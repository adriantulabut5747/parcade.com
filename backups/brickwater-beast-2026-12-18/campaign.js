// The campaign: the hero order, the stops on the trail, the parkour road, saved progress, and the two kinds of room a stop runs in.
// Rooms here look like a connection to client.js, the same way practice.js does, and need no server.
import { LEVELS, botKeys, newBrain } from './bot.js';
import { frameOf } from './frames.js';
import {
  ANGLER, AQUILLES, CASSIO, KEN_RISE, KILL_PIT, MOSS_HALL, DEXTAR, DUSK, EMMAN_BOY, H, HANDLER, ILLUSIONIST, KEN_BOY, KEY, LOOKOUT, MAE, MAPS, BOURBON, NET_STEPS, NINJA, PH, POACHER, PW, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SNIPER_GUN, SPRINTER, STEPS_PER_SEC, TETHER, TRAPPER, TRAP_HOLD, TRAP_LIFE, VI, W, WALL_H, WALL_W,
  LASER_OVER, addPlayer, gearOf, hasGear, skillCd, clearWorld, fireLasers, laserRows, newGame, push, snapshotOf, spawn, startRound, step, throwTurret, throwGuard, HAND_UP, HAND_FOLD, usePlatforms,
} from './sim.js';
import { BIG_WIND, RESPAWN_SAFE, startSlide, throwBigNet } from './sim.js';
import { BEAR, CAGE_WARN, DRIVE_WARN, looseBear, setSnares, startDrive } from './sim.js';
import { GROVE_END, GROVE_FORMS, LASH_WARN, LITTLE, LITTLE_WARN, dropLittles, sinkSlab, startLash, startLastStone, startShift } from './sim.js';
import { castGills, startFlood, startSwing } from './sim.js';
import { LURK_WARN, SNUFF_WARN, VEIL_WARN, cutVeils, startLurk, startProcession, startSnuff } from './sim.js';
import { GLIDE_WARN, LANTERN_WARN, PLATFORMS, TWIRL_END, TWIRL_R, dropLanterns, startGlide, startSoar, startTwirl } from './sim.js';
import { BEAM_STEPS, HEAT_BURN, HEAT_COOL, HEAT_WARN, LENS_HITS, MAGNET_STEPS, MECH_ARMOUR, SWEEP_STEPS, fireBeam, mechStage, mechStep, meltBlocks, newMech, slamWave } from './sim.js';
import { CHARGE_SPEED, DISC_HIGH, DISC_REACH, HOOK_PULL, MECH_GUN_Y, bodySize, launchRocket, lobShell, miniRound, reelIn, startCharge, startVent, swingDisc, twoWakes } from './sim.js';
import { mechKeys, newMechBrain } from './bot.js';
import { FAN_GUARD, FOE_LEVEL, MAFIA, MASKED, TUNE } from './sim.js';
import { TLOG_CUT, startHawk, startLog, startRide, startSink, startSub } from './sim.js';
import { GUNS, RIFLE, STORM_KEEP, VOW_CLIMB, giveBack, movePlayer, useMap } from './sim.js';
import { keepStorm } from './keepstorm.js';
import { BRIDGE_Y, cutSteps, cutsOf, rampY } from './sim.js';
import { SPRAY_SWEEP, SPRAY_WARN, startSpray } from './sim.js';
import { BREAK_ROW, JET_WARN, TIDE_STEPS, UNDER_ROW, UNDER_WARN, BREAK_WARN, startBlowholes, startBreaker, startSpringTide, startUndertow } from './sim.js';
import { createHooks } from './mechhook.js';
import { BRUTE_MAP, boomAt, throwNade } from './sim.js';
import { OUT_MARGIN, carrySlab } from './sim.js';
import { createBlades } from './blades.js';
import { BANDS, CLUB_CHECKS, CLUB_MEN, CLUB_PLATFORMS, ROPE_TOP, createClub } from './club.js';
import { BANK_MEN, BANK_PLATFORMS, COATS, DRAWER, FLOOR as BANK_FLOOR, ROOM as BANK_ROOM, createBank } from './bank.js';
import { CLOTHES, WEAR0 } from './heroes.js';
import { BOARD as LF_BOARD, DECKS as LF_DECKS, HOUSES as LF_HOUSES, groundAt as lfGround, FACES as LF_FACES, FLAGS as LF_FLAGS, GOAL as LF_GOAL, GROUND as LF_GROUND, LF_END, RAMPS as LF_RAMPS, RANGE_BOYS as LF_BOYS, RIVER as LF_RIVER, START as LF_START, WALKS as LF_WALKS, WAY } from './larchmap.js';
import { myLevels } from './levels.js';
import { FACES as RW_FACES, FLAGS as RW_FLAGS, GOAL as RW_GOAL, GROUND as RW_GROUND, MEN as RW_MEN, NEEDS as RW_NEEDS, RISE as RW_RISE, RW_END, START as RW_START, UPPER as RW_UPPER, WATER as RW_WATER, RX as RW_X, CAMP as RW_CAMP, CLIFF1 as RW_CLIFF1, CLIFF2 as RW_CLIFF2, CLIFF5 as RW_CLIFF5, DESCENT as RW_DESCENT, CLIFF_PLANKS as RW_PLANKS, CRAG as RW_CRAG, CLIFF_END as RW_CLIFF_END, WIDE as RW_WIDE, cliffAt as rwCliffAt, PIT_LIP as RW_PIT_LIP, PIT_FLAG as RW_PIT_FLAG, PIT_GOAL as RW_PIT_GOAL, PIT_END as RW_PIT_END } from './rootmap.js';
import { createRoot } from './rootrun.js';
import { BABIES as MS_BABIES, CAVE_X as MS_CAVE_X, BOBS as MS_BOBS, END as MS_END, FLAGS as MS_FLAGS, FLOORS as MS_FLOORS, FOX as MS_FOX, GATES as MS_GATES, GATHER, HALL_EXIT, gatherAt,LIFTS as MS_LIFTS, PLATES as MS_PLATES, PIT_STAIR } from './mossmap.js';
import { createMoss } from './mossrun.js';
import * as HM from './homemap.js';
import { blocked, createHome, hiddenAt, moverFloors } from './homerun.js';
import {
  BABIES as SK_BABIES,
  CLIMBS as SK_CLIMBS,
  FLUE as SK_FLUE,
  HIDDEN_CLIMBS as SK_HIDDEN_CLIMBS,
  HIDDEN_NEEDS as SK_HIDDEN_NEEDS,
  NEEDS as SK_NEEDS,
  END as SK_END,
  FLAGS as SK_FLAGS,
  FLOORS as SK_FLOORS,
  GOAL as SK_GOAL,
  HEAD as SK_HEAD,
  HIDDEN_BABIES as SK_HIDDEN_BABIES,
  HIDDEN_END as SK_HIDDEN_END,
  HIDDEN_FLAGS as SK_HIDDEN_FLAGS,
  HIDDEN_FLOORS as SK_HIDDEN_FLOORS,
  HIDDEN_GOAL as SK_HIDDEN_GOAL,
  HIDDEN_START as SK_HIDDEN_START,
  HIDDEN_SUNK as SK_HIDDEN_SUNK,
  HOLE as SK_HOLE,
  ROLLS as SK_ROLLS,
  SMITH as SK_SMITH,
  START as SK_START,
  SURGE as SK_SURGE,
  HALL_AT as SK_HALL,
} from './sunkmap.js';
import { createSunk } from './sunkrun.js';
import * as DR from './drainmap.js';
import { createHunt } from './huntrun.js';
import { createStore } from './storerun.js';
import { createFestival } from './festival.js';
import { CRANE_KEYS, createCrane } from './driverun.js';
import { createVolley } from './volley.js';
import { DECK_X, EXIT, HANG, HANG_CHEST, HANG_FALL, HANG_FLOORS, HANG_X, LAND, PLATE, PLAT_A, PLAT_B, SILL, SORT_FELL, SORT_STEP, SORT_X, TORN } from './drivemap.js';
import * as BS from './basinmap.js';
import { createClock } from './clockrun.js';
import { LIP as CK_LIP, CELL as CK_CELL, CHECKS as CK_CHECKS, DOOR as CK_DOOR, END as CK_END, FLOORS as CK_FLOORS, FREE as CK_FREE, GATE as CK_GATE, HALL as CK_HALL, O as CK_O, RUN_L as CK_RUN_L, SLAM as CK_SLAM, STATION_FLOORS as CK_STATION, TOP as CK_TOP, TROPHY as CK_TROPHY } from './clockmap.js';
import { CATCH as HUNT_CATCH, FISH_FLOORS as HUNT_FISH, FLOORS as HUNT_FLOORS, HALL as HUNT_HALL, START as HUNT_START } from './huntmap.js';
import { CARS as TRAIN_CARS, CRATES as TRAIN_CRATES, CRATE_H, DECK as TRAIN_DECK, HATCH_W, TRAIN_END, hatchOf, BIGS, MEET_MS, BEAT_MS, RAILED, railX, ROOM_MEN, ROOM_STAND } from './trainmap.js';

const HUMAN = 0;
const BOSS = 1;
// Area 3's last life (Dec 12): how far in from the lip the Boss is caught, and how high over the floor he can be when it happens.
// Both mine; the hand-off's dissolve hides the step.
export const LIP_IN = 12;
const LIP_CATCH_UP = 40;
// How far ahead his flight is run (2.5 s), and how fresh a hit must be to count (within the last second; sim.js LAST_HIT is 5 s).
const LIP_LOOK = Math.round(STEPS_PER_SEC * 2.5);
const HIT_FRESH = STEPS_PER_SEC * 4;
export const HOLLOW = MAPS.findIndex((m) => m.name === 'Hunter’s Hollow');
export const GROVE = MAPS.findIndex((m) => m.name === 'Bourbon’s Grove');
const RIDGE = MAPS.findIndex((m) => m.name === 'The Broken Ridge');
const GROTTO = MAPS.findIndex((m) => m.name === 'Harry’s Grotto');
const HUSH = MAPS.findIndex((m) => m.name === 'The Hush');
const WORKBENCH = MAPS.findIndex((m) => m.name === 'The Workbench');
export const MECH_BAY = MAPS.findIndex((m) => m.name === 'The Mech Bay');
// The bay as it was before Dec 7 (one screen, 9 floors): Area 20's start was laid on it, so it keeps it until Area 20's own redo.
const BAY_OLD = [
  { x: 150, y: 420, w: 660, hot: true },
  { x: 20, y: 345, w: 90 },
  { x: 850, y: 345, w: 90 },
  { x: 20, y: 270, w: 90 },
  { x: 850, y: 270, w: 90 },
  { x: 300, y: 345, w: 90, hot: true },
  { x: 570, y: 345, w: 90, hot: true },
  { x: 360, y: 270, w: 240, hot: true },
  { x: 420, y: 195, w: 120, hot: true },
];
export const EAVES = MAPS.findIndex((m) => m.name === 'The Five Eaves');
const RIG = MAPS.findIndex((m) => m.name === 'The Gorge Rig');

// Adrian's formation, region by region, every stop in order (Nov 7: Area 10 on is his list). This one list sets the campaign and the pick screen's order. He expects to change it.
// fight(hero) unlocks that hero; road(hero) locks you to them. `also` is a second boss or a second hero on a road; `name` labels a stop that isn't a plain hero fight.
const fight = (hero, more) => ({ kind: 'fight', hero, ...more });
const road = (as, more) => ({ kind: 'road', as, ...more });
// Area 4 (Adrian, Nov 18): no road of its own, only films and the parts you play in them (lastcall.js: the chase, the cable house, the
// Illusionist in the chair and the rifle). client.js `playFilms`. Its name and tip are mine.
const CABLE_FILMS = { name: 'Cable House', tip: 'Run him down.', checks: [], chests: [] };
// Area 2 (Adrian, Nov 28): films and the parts you play in them, no road: the War Room, the vent, the lift, out of the second vent onto
// the winery's top floor, the rope, the cellar, the charges, the Illusionist's side of the wall (client.js playHotel). The Counting House
// (BANK_ROAD) is dropped, its drawer and fedora with it (his call); kept unhooked. The tip is mine.
const HOTEL_FILMS = { name: 'The Grand Hotel', tip: 'In through his hotel. Down into his winery.', checks: [], chests: [] };
// Area 5, Larchfall (Nov 20, Adrian): Ken's village, straight on from The Way Down (no map between). Its own road, not one of ROADS, so
// every road after keeps its place. Laid out in larchmap.js, drawn by larchfall.js (`larch`). Stage 1 (his order): the ground, the houses,
// the water and the light, walkable from the shelf to the gate; nobody in it yet. The ground is floors with solid faces (`risers` from
// FACES) wherever it steps up or ends over a drop, so nobody walks into a cliff. No water but in its gaps (art.js `pitMix`). Tip mine.
// The blacksmith's room, far left of the road like the leather shop's (forge.js draws it; `vador`: where he sits, from its left).
// Nov 30: moved left of The Way Down (it starts at -4300 now).
export const FORGE_ROOM = { x: -9000, w: 600, vador: 470 };
// Larchfall's overheard talk: [road x it plays at, who, where he stands, the line].
const LF_TAVERN = LF_HOUSES.find((h) => h.style === 'tavern');
const LF_BAY = (LF_TAVERN.w - 20) / 4;
// Dec 8 (Adrian): the village keeps three lines, the smith's and the boy's two.
const LF_TALK = [
  [2400, 'Smith', 2514, 'Forty snares for Emman, and he wants them by the new moon.'],
  [3950, 'Village boy', 4078, 'I’m Number Eleven, and this whole valley is mine!'],
  [3950, 'Village boy', 4106, 'Then I’m coming for you next.'],
].map(([x, who, at, text]) => ({ x, chat: !!who, ...(who && { who, at: { x: at, y: (lfGround(at) ?? 395) - 84 } }), text, mine: true }));
// The Way Down (Nov 30): your three lines (Dec 6, his pick of my drafts, the Black Case pass: they were the old stairs' film's); the
// hunters' two are mine (Dec 6: the first hunter as the trail comes in sight of him, the camp as you reach its lip). `of`: his place in `foes`.
const WAY_HUNT = WAY.HUNTERS;
// Dec 8 (Adrian): one line on The Way Down.
const WAY_TALK = [{ x: WAY.L, text: 'He’ll talk, or he’ll fall.' }];
const LARCH_ROAD = {
  name: 'Larchfall',
  map: EAVES,
  larch: true,
  gate: null,
  tip: 'Ken’s village. Up to his Rise.',
  rollers: [],
  logs: [],
  // Nov 23, later (Adrian): three of Ken's boys on the range's islands, shooting at you (KENS_BOY's look; it's defined further down).
  // Dec 6 (Adrian: more people, hunters like Ken, to test the rifle on): five of Ken's hunters down The Way Down (it was two boys behind a
  // woodpile), each at a ravine's lip, holding his ground and shooting.
  foes: [
    ...LF_BOYS.map(({ x, y }) => ({ boy: true, label: 'Ken’s boy', kind: 'lookout', x, y })),
    ...WAY_HUNT.map(({ x, y }) => ({ boy: true, label: 'Hunter', kind: 'lookout', x, y })),
  ],
  // The Way Down (Nov 30): its ice and the boys' yard. The rifle is K as everywhere on a road: 5 s wait (Dec 1, Adrian: the wait is K's, not the gun's).
  way: WAY,
  // Where its world begins: a little of the mountain left of the tunnel's mouth (art.js roadCamera).
  left: WAY.L - 300,
  // Nov 30 (Adrian: teach the rifle; say why it doesn't run out). Words mine.
  lessons: [
    { x: WAY.L, title: 'Raise the rifle', text: 'K raises Parker’s rifle, J fires. It comes back 5 seconds after it runs dry.', keys: ['K', 'J'], touch: 'Tap the skill button, then the target button', show: ['skill', 'shoot'] },
    // Dec 10 (Adrian): Two skills comes with the rifle, now you have both; it was the gear lesson's page. Words as they were.
    { x: WAY.L, title: 'Two skills', text: 'K is your rifle. L is the gear you took. Each one has its own wait.', keys: ['K', 'L'], touch: 'One skill button is your rifle, the other the gear you took', show: ['skill', 'skill2'] },
    { x: -2960, title: 'It goes through', text: 'The round goes through everything on its line: ice, rock and men. Line them up.', keys: ['J'], touch: 'Tap the target button', show: ['shoot'] },
  ],
  // The river under the range: going under it is a fall (`sunk`).
  river: LF_RIVER,
  props: [],
  // Nov 30 (Adrian picked "The Valley Talks"): the village talks among itself as you pass, each line pointing at something ahead (Emman,
  // the river, King Henry's palace on the big fall, the beacons, larchvista.js). Every line mine, his to change.
  // The Way Down's lines come first: yours (Adrian's, from the old stairs), then the two boys'.
  story: [...WAY_TALK, ...LF_TALK],
  traps: [],
  chests: [],
  start: LF_START,
  goal: LF_GOAL,
  end: LF_END,
  blocks: [WAY.L - 15, LF_END - 15],
  risers: LF_FACES,
  platforms: [
    // Painted-only ground (under the mill's gangway) and banks (the tavern terrace's) aren't stood on.
    ...LF_GROUND.filter((q) => q[3] !== 'under').map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0, lf: true })),
    // Nov 21: the banks between them you walk (sim.js `ramp`).
    ...LF_RAMPS.filter((q) => q[4] !== 'bank').map(([x0, x1, y0, y1]) => ({ x: x0, y: y0, w: x1 - x0, ramp: y1 - y0, lf: true })),
    // Nov 21, later (Adrian): the mill's gangway; Nov 23 (Adrian): the Rise's switchback ramps.
    ...LF_WALKS.map(([x0, x1, y0, y1, k]) => ({ x: x0, y: y0, w: x1 - x0, ramp: y1 - y0, lf: true, ...(k && { [k]: true }) })),
    ...LF_DECKS.map((d) => ({ x: d.x, y: d.y, w: d.walk ?? d.w, lf: true })),
    // Inside the tanner's leather shop (`shop.room`): reached only through its door, drawn by den.js.
    { x: -8000, y: 420, w: 520, room: true, off: true, lf: true },
    // Inside the blacksmith's (Nov 22): reached only through its door, drawn by forge.js.
    { x: FORGE_ROOM.x, y: 420, w: FORGE_ROOM.w, room: true, off: true, lf: true },
  ],
  // Nov 21, later (Adrian): the tanner's is a leather shop you go into (den.js's room, dressed for it); the village board is read with J.
  // Nov 22 (Adrian): the blacksmith's too, Vador sitting inside (J at him levels your gear). `shop` is whichever one you're at (`pickShop`).
  shops: [
    { x: 3533, y: 195, room: { x: -8000, w: 520, y: 420 }, inside: -7940, leather: true },
    { x: 2293, y: 395, room: { x: FORGE_ROOM.x, w: FORGE_ROOM.w, y: 420 }, inside: FORGE_ROOM.x + 66, forge: true, smith: FORGE_ROOM.x + FORGE_ROOM.vador - 38 },
  ],
  notice: LF_BOARD,
  checks: LF_FLAGS.map(([x, y]) => ({ x, y })),
};
LARCH_ROAD.shop = LARCH_ROAD.shops[0];
// A road with several doors (Larchfall): `shop` is the one whose room you're in, else the nearest door. The room sets it every step;
// the page reads it (one road object for both).
export function pickShop(road, x) {
  if (!road.shops) return;
  road.shop = road.shops.find((s) => x >= s.room.x && x < s.room.x + s.room.w) ?? road.shops.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
}
export const REGIONS = [
  // Nov 16 (Adrian): Area 1 is The Drop, up to the roof; Area 2 is The Grand Hotel (docs/hotel.md), its films (warroom.js, vent.js) then
  // The Boss in his vault, which replaced The Mine (kept unhooked for later).
  // Nov 17 (Adrian): split in two. Area 2 the hotel (films, then the Counting House up to the WINERY door), Area 3 The Winery: the winery
  // (winery.js), then The Boss's fight, one area. Every area after moved up one (save v9).
  // Nov 18 (Adrian): Area 3 ends on his run out of the speakeasy; Area 4 is the chase, the cable house and the chair. Every area after moved
  // up one again (save v10): Ken is Area 5.
  // Nov 28 (Adrian): the Counting House gone; Area 2 runs from the War Room through the winery to the Illusionist's boom; Area 3 is
  // "The Boss": the wall blowing in, the talk, his fight. No area moved, so no save bump.
  // Nov 20 (Adrian): Area 5 is Larchfall, Ken's village, before his fight; every area after moved up one again (save v11): Ken is Area 6.
  { name: 'The High Pass', look: 'peak', stops: [road(SNIPER), road(SNIPER, { name: 'The Grand Hotel', hotel: true }), fight(MAFIA, { name: 'The Boss' }), road(SNIPER, { name: 'Cable House', films: CABLE_FILMS }), road(SNIPER, { name: 'Larchfall', use: LARCH_ROAD, song: 'larch' })] },
  // Dec 8 (Adrian): five areas a region, so the home page's list reads 1-5, 6-10... Only trail.js reads the grouping; play order is unchanged.
  { name: 'The Hunting Wood', look: 'wood', stops: [fight(TRAPPER), road(TRAPPER, { song: 'rootwater' }), fight(POACHER), road(POACHER, { song: 'rootwater' }), fight(BOURBON)] },
  { name: 'The Drowned Caves', look: 'cave', stops: [road(BOURBON), fight(ANGLER), road(ANGLER), road(ANGLER), fight(SHADE)] },
  { name: 'The Workshop', look: 'workshop', stops: [road(SHADE), fight(HANDLER), road(SNIPER, { own: true }), fight(HANDLER, { name: 'Mech William', phase: 2 }), road(HANDLER)] },
  { name: 'The Hidden Valley', look: 'dojo', stops: [fight(MAE), road(SNIPER, { own: true, song: 'ashes' }), fight(NINJA), fight(MAE, { also: NINJA, name: 'Mae & Kalpe' }), road(MAE, { also: NINJA })] },
  // Nov 29 (Adrian): Chapter 1 is Areas 1-30 and the map shows only those (Chapter 2 gets its own tab, later). Calli 26, three roads,
  // King Henry (Number 11) 30. Euan is Number 3, Parker's half, so out of Chapter 1; the old formation past 30 is cut.
  // shortcut: Henry has no hero id yet, so his stop borrows The Boss's (unbuilt, never playable); give him his own id when he's made.
  { name: 'The Academy', look: 'academy', stops: [fight(DUSK), road(DUSK), road(DUSK), road(DUSK), fight(MAFIA, { name: 'King Henry', who: 'King Henry' })] },
];
// The Boss (Area 2) is no hero: never on the pick screen, never gear. The heroes no Chapter 1 area hands you follow, in the old order.
export const ROSTER = [...new Set([SNIPER, ...REGIONS.flatMap((r) => r.stops.filter((s) => s.kind === 'fight' && s.hero !== MAFIA).map((s) => s.hero)), ILLUSIONIST, SHIFTER, SPRINTER, AQUILLES, SANTA, SEEDEA, RIME, TETHER, CASSIO, DEXTAR, VI])];
// What the page shows for a stop's boss who isn't one of the heroes (The Boss).
export const BOSS_INFO = { name: 'The Boss', title: '', full: 'The Boss', tone: 'boss', skill: 'The Typewriter', cd: '', text: '' };

// Asked the first time you open the campaign, and changeable on the map. Adrian's calls (Nov 6): Medium was too hard, so it took the old Easy (no buffs, slower brain), Easy is softer still, Hard is unchanged, and Very hard sits above it.
// Dec 8 (Adrian): five, scored 1 to 5 per boss for the leaderboard. A new Easy (the dumbest) below; the old Easy is Medium, the old
// Medium Hard, the old Hard Very hard, the old Very hard Extreme. New players start on Medium. Medal colours his (bronze, silver,
// green, gold, red); the names Jade and Crimson and the new Easy's brain mine.
// Dec 13 (Adrian): shown as Easy, Medium, Hard, Extreme, Legend; the keys stay (veryhard is Extreme, extreme is Legend) so saves and
// the board need no change. The top two have his buffs (`tough`). medal: what a win here earns. pts: what it's worth on the leaderboard. A later win only ever upgrades it.
export const DIFFICULTIES = {
  easy: {
    label: 'Easy',
    medal: 'Bronze',
    pts: 1,
    tough: false,
    blurb: 'Bosses barely fight back. For your first steps.',
    brain: (l) => ({ ...l, think: l.think + 12, react: l.react + 16, notice: 0, noise: l.noise + 90, fire: l.fire * 0.25, skill: l.skill * 0.15, lead: false, defend: false, dash: false, crate: 0 }),
  },
  medium: {
    label: 'Medium',
    medal: 'Silver',
    pts: 2,
    tough: false,
    blurb: 'Bosses are slow, clumsy and rarely shoot. For learning the game.',
    brain: (l) => ({ ...l, think: l.think + 7, react: l.react + 10, notice: 0, noise: l.noise + 60, fire: l.fire * 0.4, skill: l.skill * 0.3, lead: false, defend: false, dash: false, crate: 0 }),
  },
  hard: {
    label: 'Hard',
    medal: 'Jade',
    pts: 3,
    tough: false,
    blurb: 'Bosses are weaker and slower to react. The fair fight.',
    brain: (l) => ({ ...l, think: l.think + 3, react: l.react + 4, notice: Math.max(0, l.notice - 0.35), noise: l.noise + 30, fire: l.fire * 0.7, skill: l.skill * 0.6 }),
  },
  veryhard: {
    label: 'Extreme',
    medal: 'Gold',
    pts: 4,
    tough: true,
    blurb: 'Bosses hold you longer, hit harder, and dodge, counter and punish mistakes.',
    brain: (l) => ({ ...l, think: Math.max(3, l.think - 3), react: Math.max(5, l.react - 6), notice: Math.min(1, l.notice + 0.35), noise: l.noise * 0.4, fire: Math.min(1, l.fire + 0.25), skill: l.skill * 1.6, lead: true, defend: true, dash: true, rescue: true, crate: Math.max(l.crate, 200) }),
  },
  extreme: {
    label: 'Legend',
    medal: 'Crimson',
    pts: 5,
    tough: true,
    blurb: 'Instant reactions, perfect aim, and they fight from the middle to push you off.',
    brain: (l) => ({ ...l, think: 2, react: 2, notice: 1, noise: 0, fire: 1, skill: Math.min(1, l.skill * 2.5), lead: true, defend: true, dash: true, rescue: true, crate: 400, edge: true, line: true }),
  },
};
const TIERS = Object.keys(DIFFICULTIES);
// Before v12 (Dec 8) there were four: each moved up one name.
const OLD_TIER = { easy: 'medium', medium: 'hard', hard: 'veryhard', veryhard: 'extreme' };

// The leaderboard's score: each boss's best medal, 1 to 5, summed.
// Roads give medals too (Adrian, Dec 13): every built road, and The Boss (Area 3) though he gets away, kept by stop number in `roadMedals`, worth what a boss is.
// supabase/schema.sql medal_points holds the same list of stops for saves before v16: keep the two in step when stops move.
export const medalRoad = (stop) => (stop.kind === 'road' && !!stop.road) || stop.flees === 'lastcall';
export const medalOf = (save, i) => (medalRoad(STOPS[i]) ? save.roadMedals?.[i] : save.medals[STOPS[i].hero]) ?? null;
export const medalPoints = (save) => [...Object.values(save.medals ?? {}), ...Object.values(save.roadMedals ?? {})].reduce((n, t) => n + (DIFFICULTIES[t]?.pts ?? 0), 0);
// Your rank from those points (mine, Dec 8): five ranks in the medals' colours, three steps each (III to I), Crimson with none. Dec 13
// (Adrian): three times the points from Silver up, since roads score too.
export const RANKS = [
  { name: 'Bronze', from: 1, tier: 'easy' },
  { name: 'Silver', from: 30, tier: 'medium' },
  { name: 'Jade', from: 75, tier: 'hard' },
  { name: 'Gold', from: 150, tier: 'veryhard' },
  { name: 'Crimson', from: 270, tier: 'extreme' },
];
// null under 1 point. step: 3, 2 or 1 (III is the lowest), null at Crimson.
export function rankOf(points) {
  const i = RANKS.findLastIndex((r) => points >= r.from);
  if (i < 0) return null;
  const r = RANKS[i];
  const to = RANKS[i + 1]?.from;
  const step = to == null ? null : 3 - Math.min(2, Math.floor(((points - r.from) * 3) / (to - r.from)));
  return { ...r, step, label: step ? `${r.name} ${'I'.repeat(step)}` : r.name };
}

// Only what's been built can be played. A boss uses its skill far more often than a plain bot of its level, so the fight shows what you're about to win. Same rules as anyone: no stat changes.
// intro: the face-off the first time you meet them (Adrian, Nov 5: no more just landing in a fight). 4 lines, 2 each, boss first (his call: the first cut was too long). `by: 'you'` is you, anything else is the boss.
// again: one of these opens a rematch instead. last: their last words, said over the body. All of it is my wording, so Adrian may rewrite it.
// "Kid" is kept for The Boss alone, because his "Good work, kid" closes Book 1.
// Nov 21 (Adrian, line by line): across the water from crag to crag, after his "Make me." in the intro (rise.js).
const KEN_LINES = [
  { text: 'You had one shot. You wasted it.' },
  { by: 'you', text: 'I’ve got four more.' },
  { text: 'I’ve got a net with your name on it.' },
  { by: 'you', text: 'Spell it right.' },
  { text: 'First one in the river loses.' },
  { by: 'you', text: 'Then don’t fall in.' },
];
const BUILT_FIGHTS = new Map([
  [
    TRAPPER,
    {
      level: { ...LEVELS.medium, skill: 0.25 },
      // Nov 21 (Adrian): his old floors, but as the top of Ken's Rise over Larchfall, nothing floating (kenrise.js).
      map: KEN_RISE,
      // Where the two of you stand for the face-off, feet on the floor: Nov 21 (Adrian), the far left and far right crags' tops, where his
      // intro leaves you (rise.js).
      // Dec 6, later: 135 and 825 squeezed with the Rise (sim.js RISE_SQ).
      // Dec 12 (Adrian: the fight started me on the top crag, the film leaves me on the middle one): the left shelf, rise.js `Y_SPOT` on
      // `SHELF_Y`.
      start: { you: [227, 345], boss: [797, 270] },
      // Adrian, Nov 8: his rockslide and his big throw (kenKit), and these four timings. [first at, then every] in s; never two within `apart` s (mine), barks mine.
      moves: { slide: [15, 25], net: [25, 30], apart: 6 },
      barks: { slide: 'The mountain owes me.', net: 'This one’s for bears.' },
      // Nov 21 (Adrian): the same intro every time ("Second Swing", rise.js), then these six, every time (`again` is them too). No dash
      // lesson: the cable house teaches the dash now. His lines, picked and shaped line by line.
      intro: KEN_LINES,
      again: [KEN_LINES],
      // Dec 6 (Adrian: "good music, the western standoff vibe"): his film plays Dawn Standoff (rise.js), his fight Sun at His Back from the card's
      // slam on (audio.js `kenrise`, `kenfight`; notes mine, unheard).
      song: 'kenfight',
      goSong: 'kenfight',
      // Nov 30 (Adrian: "Tell my boy... I tried." no longer made sense; give me something else): mine, his village, the one he leaves.
      last: 'Leave Larchfall... out of this.',
    },
  ],
  [
    POACHER,
    {
      // Between Easy and Medium: straight Medium beat a beginner-level player 39 fights in 40.
      level: { ...LEVELS.hard, think: 9, react: 13, notice: 0.35, noise: 45, fire: 0.32, skill: 0.2 },
      // Nov 24 (Adrian): the Kill Pit, Hunter's Hollow's floors in a pit he dug past Rootwater (killpit.js), nothing floating.
      map: KILL_PIT,
      // Dec 9 (Adrian, "The Wallow"): you come up out of the croc chase onto the bottom row's left bank, he waits on the top right stand.
      start: { you: [175, 420], boss: [655, 195] },
      // Dec 9 (Adrian: "no more traps. he only throws one on the cutscene and it's on the middle one only", the very bottom middle; it stays):
      // the one he throws in his entrance, real and his, its full 70 s from the start. It doesn't count toward his 3.
      traps: [[480, 420]],
      // Dec 9: the talk is in the film now (perch.js, Adrian's lines), so no face-off after it, first time or rematch.
      intro: null,
      // Dec 13 (Adrian: Try again skips the croc chase, short bubbles before the fight): only Try again reads these (client.js retry
      // 'talk'); the film's talk stays his. My lines, unseen.
      again: [
        [{ text: 'You came back for the same fall.' }, { by: 'you', text: 'Not the same one.' }],
        [{ text: 'The crocs are still waiting for you.' }, { by: 'you', text: 'Let them wait.' }],
      ],
      // So the page still plays his film (client.js runs an entrance only inside a talk): an empty talk, FIGHT! when the film ends.
      filmTalk: true,
      // Dec 6: his film plays The Pit and The Hunt (perch.js); his own song drops on FIGHT! (client.js `endTalk`) and on a retry.
      song: 'poacher',
      goSong: 'poacher',
      // Adrian, Nov 8: these three moves (emmanKit). Timings [first at, then every] in s, `apart`, the bear and the barks are mine, unconfirmed.
      moves: { bear: [12, 30], snare: [22, 28], drive: [32, 34], apart: 6 },
      // Adrian, Nov 24: his traps hold you 1.5 s here (Area 7's road holds 2 s), at every difficulty.
      trapHold: 1.5,
      barks: { bear: 'He hasn’t eaten since spring.', snare: 'Every path here is mine.', drive: 'Run. They all run.' },
      // Pays off on the road after, at the fox with the bandaged leg.
      last: 'Feed the fox...',
    },
  ],
  [
    BOURBON,
    {
      level: { ...LEVELS.hard, skill: 0.2 },
      // Nov 26 (Adrian): Area 9's last hall, its floor torn up into the Grove's floors over a dark drop (mosshall.js); his entrance
      // "The Floor Is His" (mossrise.js) starts from your trap on its last plate.
      map: MOSS_HALL,
      // The middle row's far ends: his entrance carries you to the left one on its slab, and he rises out of the right one.
      start: { you: [140, 270], boss: [820, 270] },
      // Dec 5 (Adrian picked these four of my drafts): he's just come down through his roof, thrown by the one upstairs (Parker, never
      // named in Chapter 1). The plate was bait for that one; nothing more is said, to keep the player guessing.
      intro: [
        { text: 'That plate was set for someone else.' },
        { by: 'you', text: 'Then he’s late.' },
        { text: 'You’ll do.' },
        { by: 'you', text: 'I’m all you’re getting.' },
      ],
      // Dec 6 (Adrian picked "Bedrock"): his film plays its parts (mossrise.js). Dec 6, later (his: the fight on the big cave's theme,
      // "Mossglass"; Bedrock's film kept): "Glass and Stone" crossfades in on FIGHT!.
      song: 'mossfight',
      goSong: 'mossfight',
      goFade: 0.8,
      // His moves (mossKit). Dec 9 (Adrian): Groundswell and Standing Stone gone; Sinking Slab, Root Lash and, once on his last life, The
      // Last Stone in; the little ones stay. Timings [first at, then every] in s, `apart` and the barks are mine, unconfirmed.
      // The grove's shift (Adrian, Nov 15): every 30 s, a bubble every time. `shift` lines are by the formation it goes to (A, B, C), mine,
      // unconfirmed. Dec 6 (Adrian): the first shift at 20 s, then every 30 as before.
      moves: { sink: [15, 28], lash: [25, 30], little: [32, 40], shift: [20, 30], apart: 6, last: true },
      barks: { sink: 'Nothing here holds you up.', lash: 'The roots were here first.', little: 'Mind the little ones.', last: 'Then I’ll be the last stone.', shift: ['As it was. For now.', 'Stone remembers where it lay.', 'Fewer places to stand.'] },
      // Dec 5 (Adrian picked both, and the last words, of my drafts): the fight upstairs before he fell.
      again: ['I’ve been fighting all night, and you’re still the easy one.', 'He put me through stone, and you can’t even move me.'],
      last: 'You’re not... the only one.',
    },
  ],
  [
    ANGLER,
    {
      // Rods' hook is the deadliest skill near a ledge, so his brain is Medium's with the skill a little less eager than Bourbon's.
      level: { ...LEVELS.hard, skill: 0.16 },
      map: GROTTO,
      // Nov 28 (Adrian): you drop onto the water onto the left boat, he's in the right one; the water sinks and they settle (fishery.js).
      start: { you: [220, 420], boss: [770, 420] },
      // Adrian, Nov 8: these three moves (rodsKit), and the flood's timings: first at 30 s, then every 40 s, the water up 7 s.
      // The swing's and the net's timings, `apart` and the barks are mine, unconfirmed.
      moves: { swing: [12, 28], gill: [20, 32], flood: [30, 40], apart: 6 },
      barks: { swing: 'Hold still.', gill: 'Nothing swims past these.', flood: 'The water was here first.' },
      // Dec 6 (Adrian: his own two songs, "oceany"): his film plays Low Tide, muffled under the water, and Riptide from your coming up
      // (fishfilm.js); FIGHT! brings Riptide in if a Skip went past that, and a retry (audio.js `rodscalm`, `rodsfight`; notes mine).
      song: 'rodsfight',
      goSong: 'rodsfight',
      goFade: 1.5,
      // Dec 6 (Adrian: "a door pops up on the top right ... outdated, remove it"): no way out drawn after the absorb (was the drain mouth's
      // gate over the lamp gantry, Nov 28); Area 13 starts in the Fishery itself.
      intro: [
        { text: 'Mind the floor. Oh. Too late.' },
        { by: 'you', text: 'You dug that hole.' },
        { text: 'Down here, everything that falls is bait.' },
        { by: 'you', text: 'Then you hooked the wrong fish.' },
      ],
      again: ['Back down the hole?', 'The floor remembers you.', 'Fresh bait. My favourite.'],
      // Points at William the Mechanic, the next name on the list.
      last: 'William... was right about you.',
    },
  ],
  [
    SHADE,
    {
      level: { ...LEVELS.hard, skill: 0.2 },
      map: HUSH,
      // Dec 9 (Adrian: the spookiest but calmest): the Drowned Way's "Lanterns Out" carries on under her face-off, "The Shroud" fades in
      // on FIGHT! (audio.js). shroud.js takes it all but away while she's unseen.
      song: 'shadeway',
      goSong: 'shadefight',
      goFade: 2.5,
      // Adrian, Nov 7: you on the far left ledge, her up on the high shelf in the middle.
      start: { you: [82, 270], boss: [480, 200] },
      // Adrian, Nov 7: she vanishes the moment the fight starts and holds her fire 5 s, so you don't know where she is.
      // Every vanish after that, she waits 3-5 s before her first shot.
      ghost: { first: 5, after: [3, 5] },
      // Adrian, Nov 8: these three moves (shadeKit). Timings [first at, then every] in s, `apart`, her showing through each wind-up and the barks
      // are mine, unconfirmed.
      moves: { lurk: [12, 25], veil: [20, 35], snuff: [30, 45], apart: 6 },
      barks: { lurk: 'You never look behind you.', veil: 'Closer. I want to see his eyes.', snuff: 'Parker hated the dark too.', proc: 'Find me among them.' },
      // Her ultimate, The Procession (Adrian picked it, Nov 30): once, on the respawn that leaves her one heart. The figures stand where
      // the Shroud Hall's near shrouds hang (shroud.js NEAR), never one right by you. Its bark mine.
      proc: { spots: [[92, 270], [196, 420], [290, 345], [480, 200], [670, 345], [772, 420], [872, 270]] },
      // Adrian picked this set (Nov 7): she knew Parker, and she doubts the list.
      intro: [
        { text: 'You walk like him. Parker.' },
        { by: 'you', text: 'You knew him.' },
        { text: 'Better than whoever gave you that list.' },
        { by: 'you', text: 'Then come out and tell me.' },
      ],
      // Mine, unconfirmed.
      again: ['Back again. I heard you this time.', 'The bats left. Smart bats.', 'Still looking in the wrong place.'],
      // Mine, unconfirmed: the closest anyone gets to the truth before the end of Book 1.
      last: 'Ask who wanted us gone...',
    },
  ],
  [
    HANDLER,
    {
      level: { ...LEVELS.hard, skill: 0.2 },
      map: WORKBENCH,
      // You come up in his lift onto the high left landing. Dec 6 ("The Smoke"): he ends his entrance stepping down off the walkway onto
      // the flask stack under it (the walkway rides away once the fight starts).
      start: { you: [191, 270], boss: [790, 345] },
      // Adrian, Nov 7: on top of Greg (his normal skill) he has a turret and a laser. Same on every difficulty.
      // turret: thrown at his feet every 30 s. first: when the first one comes (mine). laser: three beams every 50 s; laserFirst: the first (Adrian, Dec 6: at 0:30, it came too late at 0:50); the clock runs on through lost lives.
      // greg: he calls Greg the moment the fight starts, so the dog from his entrance is in it (mine).
      // shield (Adrian, Dec 9): his shield from Areas 2 and 4 thrown just in front of him, facing you, every 16 s (sim.js throwGuard);
      // shieldFirst and the 16 s mine.
      kit: { turret: 30, first: 10, laser: 50, laserFirst: 30, beams: 3, shield: 16, shieldFirst: 6 },
      greg: true,
      // Dec 9 (Adrian: "a techy genius vibe", the music changing with his kit): "Proof of Concept" (audio.js), from his turn in "The Smoke".
      song: 'williamfight',
      // Adrian, Nov 7: beaten here, he gets away ("The Shutter", escape.js). No absorb, no unlock, no medal: Area 14 has those.
      flees: true,
      // Mine, unconfirmed: he watched you through Area 12 on his cameras.
      intro: [
        { text: 'Forty minutes through my house. Greg does it in four.' },
        { by: 'you', text: 'Greg has a key.' },
        { text: 'Greg has sense. You have a list.' },
        { by: 'you', text: 'And you’re next on it.' },
      ],
      again: ['Back for the tour?', 'Greg kept your spot warm.', 'I fixed what you broke. Twice.'],
      last: 'Greg... go home.',
    },
  ],
  [
    MAE,
    {
      level: { ...LEVELS.hard, skill: 0.22 },
      map: EAVES,
      // Adrian, Nov 7: she's at the top of the pagoda on the right. Nov 8: the bridge moved to the middle, you stand on its near end; her
      // entrance is "The Reflection". Her three fan guards stand in a line down the roofs below her (Adrian's idea; the spots are mine).
      start: { you: [300, 420], boss: [830, 195] },
      guards: [[800, 270], [776, 345], [752, 420]],
      // Adrian, Nov 8: Lantern Fall (its fire 5 s), The Twirl, Umbrella Glide (maeKit), and the Long Glide once at 3 hearts (`soar`).
      // Timings [first at, then every] in s, `apart` and the barks are mine, unconfirmed.
      moves: { lantern: [12, 30], twirl: [20, 28], glide: [27, 24], apart: 5 },
      soar: 3,
      // Adrian, Nov 8: at her last heart all three guards come back, dropping in with her as she respawns on the crane (`rally`).
      rally: 1,
      // Adrian, Nov 8: she doesn't die here. Kalpe swings in and takes her, his six pin you down, you blow up the crane (rescue.js,
      // docs/mae-escape.md). Like Area 13: no absorb, no unlock, no medal here.
      flees: 'rescue',
      barks: { lantern: 'We hung these for the wedding.', twirl: 'Come closer.', glide: 'Off our bridge.', soar: 'Keep up.', rally: 'Again. All of you.' },
      // Her fight's song (Dec 11, mine): the rite in yo, her 3+3+2 twirl, the glide, the lanterns (audio.js "Lantern Row's four").
      song: 'maefight',
      // Mine, unconfirmed: their home, Kalpe out, and she asked to go first.
      intro: [
        { text: 'Kalpe built that bridge. Mind the rail.' },
        { by: 'you', text: 'Where is he?' },
        { text: 'Waiting his turn. I asked to go first.' },
        { by: 'you', text: 'Then come down.' },
        // Adrian, Nov 13: her answer starts the round.
        { text: 'Fire!' },
      ],
      again: ['Back on our bridge.', 'The tea went cold. Twice.', 'Kalpe asked about you. I said soon.'],
      last: 'Don’t let him... find me like this.',
    },
  ],
  [
    NINJA,
    {
      // Area 19, Kalpe on his Gorge Rig at sunrise (Adrian, Nov 14: fight first, the entrance later). No kit yet, so his log swap does the work.
      level: { ...LEVELS.hard, skill: 0.22 },
      map: RIG,
      // The map's own slots: you on the short tower, him on the bell frame.
      start: { you: [220, 270], boss: [585, 270] },
      // Adrian, Nov 14: a duel. His masked men are gone from this fight (he called one per lost life); how they come back is to talk about.
      // Adrian, Nov 14: Swing Log, Zipline, Substitution, Falling Hawk (kalpeKit). Timings [first at, then every] in s, `apart` and the barks are mine.
      // Adrian, Nov 14: the Zipline first, 4 s in.
      // Adrian, Nov 15: Shadow Step (`sink`). Its timing and bark are mine.
      moves: { ride: [4, 26], log: [10, 24], sink: [17, 26], sub: [24, 28], hawk: [32, 30], apart: 5 },
      barks: { log: 'Low.', ride: 'Hold still.', sub: 'Which one?', hawk: 'Look up.', sink: 'Under you.' },
      song: 'kalpefight',
      // His entrance, "The Duel" (duel.js, Adrian, Nov 14), holds the whole talk as subtitles, so the face-off after its card is one word.
      // Mine, unconfirmed, all of it.
      intro: [{ text: 'Draw.' }],
      again: ['The bell’s still ringing.', 'Back on my rig.', 'Mind the ropes.'],
      last: 'Mae... run.',
      // Adrian, Nov 14: beaten, he runs off (runoff.js), no line, and it's straight into Area 20. No absorb, unlock or medal here.
      flees: 'run',
    },
  ],
]);

// Area 14, Mech William (docs/mech.md). William's own fight is Area 13, so this one is found by its stop's `name`.
// meet: its own key in the save's `met` list, so meeting William in Area 13 doesn't turn this first face-off into a rematch line.
const MECH_MEET = 1000 + HANDLER;
const VAULT = MAPS.findIndex((m) => m.name === 'The Vault');
const SPEAK = MAPS.findIndex((m) => m.name === 'The Speakeasy');
// Area 2's room between the vent and The Boss (Adrian, Nov 17; docs/hotel.md, rules bank.js, art counting.js): his counting house under
// the hotel. You come out of the second vent bottom left by a locked door marked WINERY; four of his men at work past it; the last one
// drops the key; J at the door. The hotel stop plays it as its part 1 (client.js startStop), the fight as part 2. Pistol and dash only.
// Optional: the teller's drawer (coins) and the coat check's fedora (`cap5`), both drawn by the room (`own`). Layout, numbers, lines mine.
export const BANK_ROAD = {
  name: 'The Counting House',
  map: VAULT,
  bank: true,
  gate: null,
  noSkill: true,
  tip: 'His men keep the money downstairs.',
  dashCool: 2,
  logs: [],
  rollers: [],
  traps: [],
  props: [],
  checks: [],
  foes: BANK_MEN,
  platforms: BANK_PLATFORMS,
  // The way on is the door, not a goal you walk to (bank.js `use`).
  goal: { x: -99999, y: -99999 },
  start: { x: 120, y: BANK_FLOOR },
  end: BANK_ROOM.R,
  chests: [
    { x: DRAWER, y: BANK_FLOOR, coins: 100, id: 'coins2drawer', own: true, what: 'open the drawer' },
    { x: COATS, y: BANK_FLOOR, soon: true, own: true, what: 'take the hat' },
  ],
  story: [],
  // The first shot or the first man to see you: a word from them. Mine.
  events: [
    { on: 'hm', at: 1, lines: [{ who: 'Mafia man', foe: true, text: 'It’s the one from the roof! He’s down here!', mine: true }] },
  ],
};
const NAMED_FIGHTS = new Map([
  [
    // Area 3, The Boss (Adrian, Nov 28: the winery is Area 2's now; Area 3 opens on the wall blowing in, every time, `through`, client.js
    // playThrough). Before (Nov 17, "Last Call", docs/hotel.md): after the winery (winery.js), through the wall into The Boss's speakeasy. The Illusionist has just taken his crown and killed his men (lastcall.js createBehind, cut to from the
    // cellar), the wall blows in, two of his men from upstairs go off the bridge, "Who are you?" / "Parker's brother." (createThrough,
    // which plays the card), then this fight. A real 1v1, so a new player learns the rules on the first boss: no kit, no crates (Adrian,
    // Nov 17, later; `bossKit` is unused here now). Beaten, he runs
    // (`flees: 'lastcall'`): out of the drain and through his door, and you kick it in (lastcall.js createRunOut). Since Nov 18 (Adrian)
    // the chase, the cable house, the Illusionist in his chair and the rifle in its hidden chest are Area 4, played straight after.
    // No absorb, but a medal (Adrian, Dec 13; `medalRoad`); the rifle (your K) is yours from the chest. No rifle before that (`noSkill`). No face-off lines here: the
    // film is the face-off. Adrian's: the speakeasy, his layout, the men killed by the Illusionist, the two off the bridge, the lines
    // before the card, the chase, the ledge, the chair, the chest. Mine: numbers, barks.
    'The Boss',
    {
      level: { ...LEVELS.medium, skill: 0, fire: 0.42 },
      map: SPEAK,
      meet: 3000,
      vault: true,
      through: true,
      lastCall: true,
      noSkill: true,
      // Dec 6 (Adrian): beats like Areas 1 and 2, not Arena (audio.js 'bossfight').
      song: 'bossfight',
      // Where the film leaves you both, 135 either side of the floor's middle (Adrian, Nov 18: equal spawns): you by the Illusionist's
      // chair, him by his hat past his own (lastcall.js YOU_END, BOSS_END).
      start: { you: [380, 420], boss: [650, 420] },
      // Nov 17, later (Adrian: the tutorial for bosses): no kit at all (the Typewriter is gone), no crates, the rules card after the
      // first life lost (client.js `RULE_PAGES`), and a loss starts the fight again on his card (client.js `retry`).
      noCrates: true,
      intro: null,
      again: [],
      last: '',
      flees: 'lastcall',
    },
  ],
  [
    'Mech William',
    {
      level: { ...LEVELS.hard },
      map: MECH_BAY,
      meet: MECH_MEET,
      // Dec 17 (Adrian: "really epic battlefight", the chorus on his reveal): 'mechfight' starts on its chorus as he lands in his entrance
      // (hoistfilm.js 'hland'), its layers by stage (audio.js setMechTier, mech.js mechMusic). goSong puts it back to full on FIGHT!.
      song: 'mechfight',
      goSong: 'mechfight',
      // Dec 10, "Freight" rebuilt (hoistfilm.js FREIGHT_START, kept the same by hand: this file runs in node too): you swing off the
      // yellow hook onto the welding loft, he comes down on his jets onto the floor piece between the scaffold and the planks. Mine.
      start: { you: [1310, 270], boss: [665, 420] },
      // Dec 10 (Adrian): the turrets gone. furnaceFirst: the first Furnace Floor this long after stage 2 starts, then about every 45 s (mine).
      // spot: the docking cradle he plants his feet in for Furnace Floor.
      // Dec 9 (Adrian's picks; places mine): barrels [x, bottom, hung from a crane hook]; the sockets his cables run to on the hoist,
      // two into stage 2, three into stage 3 [x, ledge top].
      mech: {
        furnaceFirst: 6, spot: { x: 1078, y: 420 },
        // Dec 10 (Adrian): the two hung ones gone; their hooks are for swinging now (mechhook.js).
        barrels: [[240, 420], [740, 345], [1145, 420], [1470, 345]],
        sockets: { 2: [[530, 270], [1360, 270]], 3: [[65, 270], [945, 195], [1695, 270]] },
      },
      // Dec 10: after "Freight" (his old four began "You walked right past her.", which no longer fits: Adrian had me draft new ones).
      // Mine, for Adrian to change. His `again` lines stay. "Suit Up" and its `suit` talk are gone.
      intro: [
        { text: 'That was my lift.' },
        { by: 'you', text: 'You cut the floor out of it.' },
        { text: 'Six years of nights on her. Greg held the bolts.' },
        { by: 'you', text: 'Then I’ll take her apart.' },
      ],
      again: ['She’s patched. Are you?', 'Greg tightened everything.', 'She remembers you.'],
      // Said by William during the fight.
      // Dec 7: his new kit and what he does to your gear, each said the first time. Mine, for Adrian to change (the first six are his).
      lines: {
        stage2: 'That was paint.',
        stage3: 'Running hot. Don’t care.',
        furnace: 'Mind your feet.',
        magnet: 'Come here.',
        life: 'Again.',
        charge: 'Clear the floor.',
        mortar: 'Incoming.',
        rockets: 'Four. Count them.',
        vent: 'Step back.',
        disc: 'Too close.',
        two: 'Two. Get up.',
        scan: 'She sees heat.',
        hook: 'Mine now.',
        net: 'Rope.',
        trap: 'Tin.',
        swat: 'Keep it.',
        wall: 'Dirt.',
        // Dec 9, mine: the hoist, the lens, the heal, Meltdown.
        hoist: 'Hold still. Rewiring.',
        unplug: 'Leave those.',
        lens: 'Not the glass.',
        mend: 'Patched.',
        melt: 'Find something thick.',
      },
      last: 'Should’ve... built two.',
    },
  ],
  [
    // Area 20, Mae and Kalpe together (Adrian, Nov 14): 4 lives each, just the two of them; it opens on his rig and you walk right to it
    // (`climb`, VOW_CLIMB). Their joint moves, the entrance, the face-off and the ending (they both die here) are to talk about, so for now
    // they fight with their own skills and the stop just ends when both are out. Dec 15 (the user): their arena is The Storm Keep, their
    // clan's castle in the game's first rain, not the cherry shrine; `keep` runs its lightning and the crown's fall (keepstorm.js).
    'Mae & Kalpe',
    {
      level: { ...LEVELS.hard, skill: 0.22 },
      alsoLevel: { ...LEVELS.hard, skill: 0.22 },
      map: STORM_KEEP,
      meet: 2000 + MAE,
      lives: 4,
      climb: true,
      keep: true,
      // Mine: you on the west turret walk, where the walk in lands; the two of them on the terrace below the keep, facing you.
      start: { you: [150, 345], boss: [506, 420], also: [556, 420] },
      // The entrance, "The Tea's Hot" (tea.js, Adrian picked it Nov 15), held the whole talk as subtitles; it is The Vow's (the cherry,
      // the dawn, the hall that burns), so on the keep (Dec 15) it doesn't play yet: their card when you land, then these two words.
      // `by: 'also'` is Kalpe. Mine, unconfirmed.
      intro: [{ text: 'Kalpe.' }, { by: 'also', text: 'I know.' }],
      again: [[{ text: 'Kalpe.' }, { by: 'also', text: 'I know.' }]],
      // Dec 11, mine: their own, the most epic of Lantern Row's four, up a step at the end to the highest note.
      song: 'vowfight',
      // Placeholder until the ending is built: no absorb, no unlock, no medal.
      flees: 'vow',
    },
  ],
]);

// Parker's note in the box (Adrian, Nov 6: labelled as his letter, not as him talking). Everything else on Area 1 is you, talking to yourself.
const LETTER = 'Brother’s letter';
// Ken's own men, dressed like him, with trapper's gear. Everyone on Area 1 (Adrian, Nov 6) and everyone in his village.
const KENS_BOY = { boy: true, label: 'Ken’s boy' };

// The Boss's men in his mine (Area 1, Nov 15): suits, hats, pistols (boss.js on the reworked body).
// `crew` (Dec 14, Adrian: the two at the depot's gate shot each other): the Boss's men never hit their own (sim.js moveBullets).
const MAFIA_MAN = { mafia: true, label: 'Mafia man', crew: 2 };
// Area 1's firewood: how long the carrier stoops at the stump or the pile, in steps (1.2 s; mine).
export const BUSY_STOOP = 36;
// The old hoist tower's numbers (Nov 16), kept for mine.js and factory.js, which still read them. The rope no longer uses them.
export const TOWER = { wall: -1180, glass: -330, x: -755, top: -40, floors: [90, 200, 310], bottom: 398, from: 10 };
// Area 1's second half (Adrian, Nov 16; docs/club.md): THE CROWN, The Boss's nightclub, top down on one rope (club.js, art crown.js):
// his office from the rope upside down, the casino through the glass, a floor closed for refit, the lounge, the dance floor, a hatch down
// each; then the rope ends over his wine cellar, you cut it and drop, set charges in its back wall, and it opens into his gold mine (the
// old Mine's real business, mine.js past SECRET), up to the lift to his lodge. Nobody knows what "Let him come." means. Pistol and dash
// only. The last test is five men at the lift, knocked into its shaft with the pistol (`mine`: they fall screaming, `flights`).
// Adrian's: the club, top down, the rope, the floors, the cellar and the charges, the mine after, the running joke, the five's jokes, the
// test at the lift, him saying almost nothing in here. Layout, lines (but the flights) and every number mine, unconfirmed.
export const FIRST_ROAD = {
  name: 'The Crown',
  // Unhooked since Nov 16 (the hotel), so no stop gives it chests.
  chests: [],
  map: 0,
  mine: true,
  club: true,
  gate: null,
  tip: 'The way up to his lodge.',
  // The camera may look back over the first floor's shaft.
  left: BANDS[0].x0 - 40,
  // The dash recharges twice as fast here (Adrian, Nov 6, The Pass): 3.5 s instead of 7.
  dashCool: 2,
  logs: [],
  // Casks rolling down the cellar at you until two are shot to bits (they burst in wine, crown.js).
  rollers: [{ x: 3000, y: 345, dir: -1, every: 40, near: 610, until: 2 }],
  foes: [
    ...CLUB_MEN,
    // The gold seam: on lookout up the scaffold.
    { ...MAFIA_MAN, kind: 'lookout', x: 4470, y: 270 },
  ],
  // The lift's call bell. Pressing it brings the five out of the cellar.
  box: { x: 6020, y: 345 },
  // Two places the roof has come down over a crack, too low to jump: dash under. Each is a stack of walls in the room.
  roofs: [
    { x: 4800, y: 345, w: 300 },
    { x: 5430, y: 345, w: 300 },
  ],
  range: [
    { ...MAFIA_MAN, kind: 'guard', x: 6500, y: 345, see: Infinity },
    { ...MAFIA_MAN, kind: 'guard', x: 6590, y: 345, see: Infinity },
    { ...MAFIA_MAN, kind: 'guard', x: 6680, y: 345, see: Infinity },
    { ...MAFIA_MAN, kind: 'guard', x: 6770, y: 345, see: Infinity },
    { ...MAFIA_MAN, kind: 'guard', x: 6860, y: 345, see: Infinity },
  ],
  // Drawn by crown.js and mine.js, not PROPS.
  props: [],
  // `of`: the man's id (his place in `foes`, plus one). Nov 16 (Adrian): he says almost nothing in here; his men talk.
  story: [
    { x: -9600, who: 'Telephone', at: { x: -8900, y: 285 }, text: 'Brrring. Brrring.' },
    { x: -9600, of: 1, who: 'Mafia man', at: { x: -8930, y: 262 }, text: 'Crown. Yeah?' },
    { x: -9600, of: 1, who: 'Mafia man', at: { x: -8930, y: 262 }, text: '“Let him come.” Come where?' },
    { x: -9600, of: 2, who: 'Mafia man', at: { x: -8640, y: 262 }, text: 'Who’s coming?' },
    { x: -9600, of: 1, who: 'Mafia man', at: { x: -8930, y: 262 }, text: 'He hung up.' },
    { x: -7370, of: 5, who: 'Mafia man', at: { x: -6810, y: 262 }, text: 'It’s him.' },
    { x: -7370, of: 4, who: 'Mafia man', at: { x: -7030, y: 262 }, text: 'Who?' },
    { x: -7370, of: 5, who: 'Mafia man', at: { x: -6810, y: 262 }, text: 'The one we let come.' },
    { x: -6420, of: 7, who: 'Mafia man', at: { x: -6150, y: 134 }, text: 'Nobody comes up here.' },
    { x: -3370, of: 8, who: 'Mafia man', at: { x: -3080, y: 262 }, text: 'Zzz.' },
    { x: -3200, of: 9, who: 'Mafia man', at: { x: -3330, y: 262 }, text: 'That’s him. That’s the one.' },
    { x: -3200, of: 10, who: 'Mafia man', at: { x: -2300, y: 262 }, text: 'Boss said let him.' },
    { x: -3200, of: 11, who: 'Mafia man', at: { x: -2540, y: 262 }, text: 'Let him what?' },
    { x: -1270, of: 12, who: 'Mafia man', at: { x: -1200, y: 262 }, text: 'Is this the guy?' },
    { x: -600, of: 14, who: 'Mafia man', at: { x: -150, y: 262 }, text: 'I just mopped that.' },
    { x: -300, of: 15, who: 'Mafia man', at: { x: 150, y: 262 }, text: 'Somebody stop the band.' },
    { x: 1100, of: 17, who: 'Mafia man', at: { x: 1720, y: 262 }, text: 'Nobody comes down here.' },
    { x: 2400, of: 18, who: 'Mafia man', at: { x: 2700, y: 262 }, text: 'Zzz.' },
    { x: 2800, of: 19, who: 'Mafia man', at: { x: 3150, y: 262 }, text: 'Don’t touch that wall.' },
    { x: 3830, of: 20, who: 'Mafia man', at: { x: 4470, y: 190 }, text: 'Boss wants him alive!' },
    { x: 3830, who: 'Someone', at: { x: 4120, y: 240 }, text: 'Then why are we shooting?' },
  ],
  events: [
    { on: 'bx', at: 1, lines: [{ who: 'Lift', at: { x: 7095, y: 160 }, text: 'Ding.' }] },
    {
      on: 'go',
      at: 1,
      lines: [
        { who: 'Glen', foe: true, text: 'That’s the boss’s lift.' },
        { who: 'Dale', foe: true, text: 'Boss said let him come.' },
        { who: 'Sam', foe: true, text: 'Come where?' },
        { who: 'Glen', foe: true, text: 'Get him!' },
      ],
    },
  ],
  // The Pass's five, kept (Adrian, Nov 15); Vic is upstairs in the intro, so the fourth is Lou now.
  flights: [
    { who: 'Glen', scream: 'AAAAAAAAAA', then: [{ who: 'Dale', foe: true, text: 'Wait, what?' }] },
    { who: 'Dale', scream: 'NOOOOOOOOOOOO', early: 'AAAAAAAAAA', then: [{ who: 'Sam', foe: true, text: 'It’s my first day.' }] },
    { who: 'Sam', scream: 'I QUIIIIT', early: 'AAAAAAAAAA', then: [{ who: 'Lou', foe: true, text: 'Let’s talk about this.' }] },
    { who: 'Lou', scream: 'I WANNA TAAAAALK', early: 'WAIT WAIT WAIT', then: [{ who: 'Ron', foe: true, now: true, text: 'I’m a rock.' }] },
    { who: 'Ron', scream: 'I SAID I’M A ROOOOCK', then: [] },
  ],
  lessons: [
    // Nov 16: the rope, the glass, the gallery, the hatch, the lounge, the casks, the wall; then the mine's dash and the lift. Mine, unconfirmed.
    { x: -9700, title: 'The rope', text: 'You go down on your own and stop where there’s work. Turn with A and D. Hold J to fire.', keys: ['A', 'D', 'J'], touch: 'Left control turns you. Hold the target button to fire.', show: ['stick', 'pad', 'shoot'] },
    { x: -9700, on: 'hit', title: 'Hits shove', text: 'Your shots shove them, and theirs shove you. Push them into the shaft, out a window or down a hole, or hit them until they drop.' },
    { x: -7700, on: 'crash', title: 'Go in', text: 'Push toward the glass and go through it.', keys: ['D'], touch: 'Push the left control right.', show: ['stick', 'pad'] },
    { x: -6900, title: 'Double jump', text: 'Jump again in mid-air.', keys: ['W', 'W'], touch: 'Push up twice on the left control', show: ['stick', 'pad'] },
    { x: -6340, title: 'The hatch', text: 'Clear the room. Then J at the hatch takes you down to the next floor.', keys: ['J'], touch: 'Tap the target button', show: ['shoot'] },
    { x: -3300, title: 'How you win', text: 'Knock them off or knock them out. 5 lives each.' },
    { x: 2300, title: 'Casks', text: 'Hold J to fire. Break 2 casks.', keys: ['J'], touch: 'Hold the target button', show: ['shoot'] },
    { x: 3150, title: 'The wall', text: 'Clear the cellar. Then J at the wall sets the charges.', keys: ['J'], touch: 'Tap the target button', show: ['shoot'] },
    { x: 4660, title: 'Dash', text: 'A quick burst. It also cancels a shove. 3.5 second wait here.', keys: ['Shift'], touch: 'Tap the dash button', show: ['dash'], reveal: 'dash' },
    { x: 6020, on: 'box', title: 'The last test', text: 'Five of his men want that lift. Knock all 5 into the shaft. It comes down when they’re gone.' },
  ],
  start: { x: BANDS[0].rope, y: ROPE_TOP },
  goal: { x: 7095, y: 345 },
  end: 7320,
  platforms: [
    ...CLUB_PLATFORMS,
    { x: 3505, y: 215, w: 400 },
    { x: 3960, y: 345, w: 330 },
    { x: 4350, y: 270, w: 210, scaffold: true },
    { x: 4630, y: 345, w: 340 },
    { x: 5050, y: 345, w: 560, dash: true },
    { x: 5690, y: 345, w: 1250, dash: true, boards: true },
    // The lift's cage, which comes up the shaft once the five are gone.
    { x: 7010, y: 345, w: 170, rise: true, cage: true },
  ],
  checks: [...CLUB_CHECKS, { x: 3535, y: 215 }, { x: 3990, y: 345 }, { x: 4380, y: 270 }, { x: 4660, y: 345 }, { x: 5090, y: 345 }, { x: 5720, y: 345 }],
  traps: [],
};

// Area 1, The Drop (Adrian, Nov 15): after the film (drop.js) you're standing in the snow where you landed, on the mountain's shoulder at
// night over the cloud sea, and the road runs down through a snowed-in pine forest to the back of The Boss's factory. Its lessons are
// Move, Jump and Shoot, and (Nov 16, Adrian) the double jump at the factory's yard, a row up past a hole and walled; not the dash. One of his men in a winter coat on the way (MAFIA,
// `setMafiaCold`), alone at his tent with his back to you. Nov 16 (Adrian): the forest (pines with jungle touches: trees, saplings, ice
// spikes, frozen grass, all in snow), the tent instead of the hut (Area 4's trappers' tent), nobody at the back of the building, and no
// blast at the door: at the corner he fires a grapnel up to the roof, climbs the wall, blows the roof on your J (climb.js), the lodge
// hears it, and he goes down the rope into the hoist tower (`then`: the second half, The Mine, the same area). No rifle yet (`noSkill`).
// Falls go into the clouds. Art site/snow.js and site/factory.js. Layout, numbers, lines mine.
// Nov 26 (Adrian: "the first place we play should be the most epic one"): past the fire a snow bridge, his brute (a big man of The Boss's,
// 5 hearts, his Leap and his Throw, the coat off at 2) in "The Floor Goes" (brutefilm.js): his landing breaks its middle out, and the fight
// is on the two halves, sim.js 'The Broken Bridge', whose x 0 is the road's BRUTE_DX. Then the half you're on slides and an avalanche
// chases you to the yard (the second half, `then`); caught or down a gap, it starts again from the slab. The double jump is taught before
// it, and the yard moved on past the run. His: the brute, the bridge, 5 hearts, the coat at 2, the leap, the throw, the avalanche and its
// restart. Mine: every number, the run's floors, the brazier and the rock he waits on.
// Nov 27 (Adrian): the brute is Big Juno now, one of The Boss's men like the rest but bossier, 3 hearts, his shirt off at 1, two of his men
// fighting with him (one shot sends them flying); his one move the jump on his own spot and its shockwave (no logs, no leap across); the
// arena his sketch: two floors at the bottom, one in the middle a row up. The avalanche is gone: a power line runs the whole road (poles
// and wires, `line`), and when Juno goes over he takes its cable with him: the tower goes, the arena's floors after it, then three slabs,
// each tipping 1 s after you land on it with its pole; a fall puts you back on the first. Then plain floors and the yard. His: all that
// and the cards. Mine: the tower and its service deck as the top floor, every pole's spot, every number.
// Nov 28 (Adrian: "too unrealistic", fix it all, flowing and realistic; the bridge raised so a shot man falls into the gap): nothing heavy
// stands on snow and no snow floats. The bridge is a snow bridge between two rock knobs (`ROCK_W` each end), so his landing breaking its
// middle out is how snow bridges fail; the arena's halves are rock with a snow stub (`root`: the side its rock is on). The run is rock
// knobs with snow hanging off them: a snow bridge that sags and drops its middle, then its stubs (`split`); an overhang you land on whose
// whumpf shakes loose boulders resting up the rock ramp, rolling down it at you (`rocks`: [x, wait]); an overhang down a slope that breaks
// at its root behind you; and an overhang whose break rips out the guy wire of the crossing mast leaning over the last gap, so the mast
// goes over the way it leans and lies across it for good (`mast`, `zone`: standing anywhere on that knob counts). Every overhang goes
// whole at its root (sim.js `cutSteps`). Poles, the crew's kit and the generator stand on rock. His: realistic, the raise. Mine: all of it.
export const BRUTE_DX = 4200;
// Nov 30 (Adrian): the crate of shells on the derrick's rope is gone, the derrick with it.
const [LEFT, RIGHT, TOP] = MAPS[BRUTE_MAP].platforms;
const ROCK_W = 130;
const SLABS = [LEFT, RIGHT].map((p) => ({ ...p, x: p.x + BRUTE_DX }));
// Each half: its rock (outer end) and its snow stub (over the hole).
const HALVES = [
  [{ x: SLABS[0].x, y: BRIDGE_Y, w: ROCK_W, arena: true }, { x: SLABS[0].x + ROCK_W, y: BRIDGE_Y, w: SLABS[0].w - ROCK_W, root: 'l', arena: true }],
  [{ x: SLABS[1].x + SLABS[1].w - ROCK_W, y: BRIDGE_Y, w: ROCK_W, arena: true }, { x: SLABS[1].x, y: BRIDGE_Y, w: SLABS[1].w - ROCK_W, root: 'r', arena: true }],
];
// The power line's service deck round its tower, over the hole. It stands from the start (you see it from the road) and stays: its tower
// rises from rock below.
// Nov 29 (Adrian: the wooden deck "so bad", make it a cliff): a rock stack, a slate pillar out of the clouds behind the bridge, its top
// the third floor, Juno's lookout (snow.js draws it like any floor); the tower's gone. Still `DECK` here, `stack` on it.
const DECK = { ...TOP, x: TOP.x + BRUTE_DX, arena: true, stack: true };
// Whole until his landing, so you walk onto it (the first half's floor; snow.js draws it as rock, snow span, rock, and its break).
const BRIDGE = { x: SLABS[0].x, y: BRIDGE_Y, w: SLABS[1].x + SLABS[1].w - SLABS[0].x, bridge: true };
// An overhang: wind-packed snow off a rock, nothing under it (snow.js `drawCornice`). It goes `wait` steps after anyone stands on it.
const TIP = { crumble: true, wait: 30, tip: true, cornice: true };
// After the fight the two stubs go by themselves (`auto`, once only), the left at once, the right a beat later; the rocks stay.
const GOING = [
  HALVES[0][0],
  { ...HALVES[0][1], ...TIP, auto: true, once: true, wait: 8 },
  { ...HALVES[1][1], ...TIP, auto: true, once: true, wait: 40 },
  HALVES[1][0],
];
// The yard, its wall and the hotel's corner moved on past the run (Nov 26: everything there was 2070 further left; Nov 27 3640).
// Dec 6 (Adrian: he lands running out of "The Rocket" and keeps running into play): `RUN_DX` more rock where he lands, the run
// and everything past it moved on.
// 611, not 600: sim.js `cutsOf` jitters its seams by sin(x * 0.37), and 611 is a whole number of those turns, so every crater and
// tipping slab cuts exactly as before the shift.
const RUN_DX = 611;
const YARD_DX = 3640 + RUN_DX;
// Nov 27: the yard runs on under the hotel's back to its kitchen end (factory.js `YARD_END`, 880 past the corner); past it the drop.
const YARD = { x: 4290 + YARD_DX, y: 320, w: 1230 };
const YARD_RISERS = [342, 266].flatMap((y) => [4370, 4400].map((x) => ({ x: x + YARD_DX, y })));
// split: the bridge's two halves once it breaks; bare: nothing grows there (snow.js). brazier: his fire. tower: the line's tower in the
// middle of the bridge. line: every pole's x along the road (each on the floor under it), the hotel's wall its last stop.
// Area 1 after the sewer (Nov 28, Adrian: "the truck depot", his sketch): the manhole comes up in the middle of the Boss's truck depot at
// night, in the snow, and nobody knows you're there. On the left the truck garage, the one building you see inside (a truck, two of his
// men at cards round a burning drum); behind the yard a plain brick store, windows only along its top; on the right the guards' hut, one
// storey, two small high windows; two crates against it are the way out: the small one, the big one, then a double jump onto the hut's
// roof, and off its far end a short walk to Juno's bridge. The lamp post lights the garage's apron, never the manhole. No fight, nobody
// sees you. The camera follows you (Nov 28, later, Adrian; it held still on the yard till the crates before). His: the depot, its
// layout, the garage's inside and second storey, the store as a plain wall, the hut, the crates as the exit, the double jump taught there,
// the lamp kept off the manhole, the snow, the camera; of my extras the card players' talk, the cat, the steam off the cover, the yard's
// clutter and the view of Juno's floodlights from the roof. Mine, unseen: every number, the talk's words, the cat, every look
// (depot.js). The tower (girders.js), the landing field and the first half's beats are gone from the road (kept in their files).
export const DEPOT = {
  // Nov 28, later (Adrian: "widen stuffs", bigger buildings, a bigger empty yard): everything left of the hut moved left; the hut's far
  // wall, the walk and the bridge stay. The garage: its left end (the camera never looks past it, `left`), the bay you see into, its
  // right wall's outer face.
  x0: 1760,
  cut: 2040,
  wall: 2600,
  // The roof's height (the second storey, decoration, over its left half).
  roof: 232,
  man: 2860,
  lamp: 2668,
  // [x, w, height]: the small crate, then the big one against the hut.
  crates: [[3190, 60, 38], [3250, 80, 76]],
  hut: { x: 3330, w: 310, top: 244 },
  // The warehouse behind the yard.
  store: [2600, 3800],
  // The cat on the big crate; it goes when you're this close.
  cat: 3292,
  near: 3150,
  // The card players, [x, facing].
  men: [[2424, 1], [2488, -1]],
};
const [D_SMALL, D_BIG] = DEPOT.crates;
const D_HUT = DEPOT.hut;
// `solid`: Down never drops you into a crate or the hut. Their faces are `risers` (DEPOT_FACES), so you climb them and never walk in.
const DROP_BEFORE = [
  { x: DEPOT.x0, y: 420, w: D_HUT.x + D_HUT.w - DEPOT.x0, depot: 'yard' },
  ...DEPOT.crates.map(([x, w, h]) => ({ x, y: 420 - h, w, depot: 'crate', solid: true })),
  { x: D_HUT.x, y: D_HUT.top, w: D_HUT.w, depot: 'hut', solid: true },
  // The walk to the bridge (it was the fire's floor), flush with the hut's far wall.
  { x: D_HUT.x + D_HUT.w, y: 420, w: 4200 - D_HUT.x - D_HUT.w },
];
// Each face from its top down: a riser stops feet above its top and below its foot (sim.js `wallAt`).
const faceOf = (x, top, low = 420) => {
  const out = [];
  for (let y = top + WALL_H; y - WALL_H < low; y += WALL_H) out.push({ x, y });
  return out;
};
// The run (a jump is ~130 across, a double ~210, a dash ~110 more; you run 6.5 a step).
// Nov 30 (Adrian): a straight road from the right rock to the mast's knob, no gaps until the Boss's man on the depot hut's roof shoots
// them, faster than his first, and they burn. `blast` on a rock, each [z0, z1, x0, x1, fly]: once you stand between z0 and z1 he fires;
// it lands `fly` steps later and the rock between x0 and x1 goes (the chunks sim.js `cutsOf` cuts; campaign.js moveBlasts). The second
// takes the mast's guy anchor, so the mast goes over across the last gap (`mast`). Past the mast the far rock runs to the yard's foot, no
// hole, and the yard keeps its step up (a face, YARD_FOOT). A fall puts it all back whole and he fires again.
// Nov 30, later (Adrian: "where are the falling snows? the old ones"): the snow that goes when you step on it is back, in the same
// straight road: a snow bridge that drops its middle, then its stubs (as before), and a span that goes whole a beat after you're on it,
// each between two rocks. Gone for good: the boulders and the ramps (the road is level). His: the straight road, rockets making gaps,
// faster, on fire, the mast kept, clean past it, the step, the falling snow kept. Mine: every spot, width and timing; the poles and the
// crew's kit moved onto the rock. Later still (Adrian: too late, fire even when I'm far away): the first goes as soon as you're on the
// road, the second as soon as you're past the first crater. Dec 6, latest (Adrian): one more about a second into the run out of "The
// Rocket", landing behind your back (fired just past the hand-off at x 5233, it lands about 80 behind you; spot and timing mine). Kept
// second in the list: campaign-test reads each rock's first.
const RUN_ROAD = {
  x: HALVES[1][0].x,
  y: BRIDGE_Y,
  w: 5560 + RUN_DX - HALVES[1][0].x,
  blast: [
    [4880 + RUN_DX, 5200 + RUN_DX, 5250 + RUN_DX, 5430 + RUN_DX, 30],
    [5250, 5420, 5240, 5350, 28],
  ],
};
const RUN_ROCK_C = {
  x: 6200 + RUN_DX,
  y: BRIDGE_Y,
  w: 800,
  blast: [[5430 + RUN_DX, 6400 + RUN_DX, 6600 + RUN_DX, 6800 + RUN_DX, 36]],
  mast: { x: 6985 + RUN_DX, anchor: 6720 + RUN_DX, bridge: { x: 6995 + RUN_DX, y: BRIDGE_Y, w: 275, ramp: 405 - BRIDGE_Y } },
};
const RUN_FLOORS = [
  RUN_ROAD,
  { x: 5560 + RUN_DX, y: BRIDGE_Y, w: 230, ...TIP, split: true, root: 'lr', wait: 12 },
  { x: 5790 + RUN_DX, y: BRIDGE_Y, w: 220 },
  { x: 6010 + RUN_DX, y: BRIDGE_Y, w: 190, ...TIP, root: 'lr', wait: 33 },
  RUN_ROCK_C,
  // Dec 6 (Adrian: the edge where the post stands should go like the rest, the post with it): past the mast, rock, a snow bridge carrying
  // the pole (its middle drops first, then the stubs and the pole; `pole` lets a pole stand on snow here only), rock to the yard's step.
  // Spots and the wait mine.
  { x: 7240 + RUN_DX, y: 405, w: 279, need: true },
  { x: 7519 + RUN_DX, y: 405, w: 200, ...TIP, split: true, root: 'lr', wait: 20, pole: true },
  { x: 7719 + RUN_DX, y: 405, w: YARD.x - 7719 - RUN_DX },
];
const YARD_FOOT = faceOf(YARD.x, YARD.y, 405);
const DEPOT_FACES = [
  ...faceOf(D_SMALL[0], 420 - D_SMALL[2]),
  ...faceOf(D_BIG[0], 420 - D_BIG[2], 420 - D_SMALL[2]),
  ...faceOf(D_HUT.x, D_HUT.top),
  ...faceOf(D_HUT.x + D_HUT.w - WALL_W, D_HUT.top),
];
const DROP_SNOW = {
  // Nov 28: the truck depot after the sewer (depot.js draws it from these numbers).
  depot: DEPOT,
  wall: 4640 + YARD_DX,
  yard: 320,
  fence: 4370 + YARD_DX,
  // Nov 29: his fire on the right rock (it stood on the stub; nothing heavy on snow).
  // Dec 5 (Adrian: the crate stood in front of it, the fire came out of the crate): moved left, clear of the crate and the pole.
  brazier: BRUTE_DX + 702,
  split: SLABS.map((p) => [p.x, p.w]),
  // The bridge's rock knobs and snow stubs (Nov 28): [[rockA, stubA], [rockB, stubB]].
  halves: HALVES,
  bare: [SLABS[0].x - 20, SLABS[1].x + SLABS[1].w + 20],
  // The Powder Bridge (Nov 29, Adrian picked it: where Juno makes his grenades): [kind, x, y] (wires.js paints them, snow.js lights
  // them). Sandbags and ammo crates on the left rock; his bench, the shell sled and two lanterns on the stack with the fuse cords strung
  // between their stakes. Spots mine. (Nov 30: the derrick and its crate gone, Adrian.)
  powder: [
    // Dec 5 (Adrian: the bags hung off the rock's end, floating): everything inside its rock, the cords and their hung grenades gone.
    ['sandbags', BRUTE_DX + 188, BRIDGE_Y],
    ['ammo', BRUTE_DX + 244, BRIDGE_Y],
    // Dec 5 (Adrian: "pillars and roof only without walls", covering the table): a shelter over his bench, its lantern hung under the
    // roof (the left stake's lantern gone).
    ['shelter', BRUTE_DX + 412, BRIDGE_Y - 75],
    // Dec 5, later (Adrian: no grenades on the table, a radio playing, cozy, a swing like a hanging bed; the shell sled out for a table,
    // chairs or crates): the table moved left under the roof, the swing bed hung on the right, a crate table and a chair by the lamp.
    ['bench', BRUTE_DX + 388, BRIDGE_Y - 75],
    ['swing', BRUTE_DX + 450, BRIDGE_Y - 75],
    ['nook', BRUTE_DX + 548, BRIDGE_Y - 75],
    ['lantern', BRUTE_DX + 606, BRIDGE_Y - 75],
    // Nov 29, later: the crate he's going through when you come up (brutefilm.js `drawSearching`), its lid off.
    ['crateopen', BRUTE_DX + 764, BRIDGE_Y],
  ],
  // Every pole on rock (Nov 28): nobody plants a pole in an overhang. Nov 28, the depot: the line starts at Juno's bridge.
  // Nov 29: no pole on the bridge's span any more (it stood on the snow and hung over the hole once it broke).
  line: [BRUTE_DX + 200, BRUTE_DX + 770, 5150 + RUN_DX, 5500 + RUN_DX, 5900 + RUN_DX, 6300 + RUN_DX, 6985 + RUN_DX, 7560 + RUN_DX, YARD.x + 250],
  // The crossing mast on the last knob, leaning out over the gap, held by a guy wire to an anchor in the overhang (snow.js draws it live).
  mast: RUN_ROCK_C.mast.x,
  // Where the Boss's man's rockets come from on the run (Nov 30): his tube's mouth on the guards' hut roof.
  gun: [D_HUT.x + D_HUT.w - 15, D_HUT.top - 30],
  life: [],
  // The line's crew's leavings on the run (Nov 27, Adrian: things on the floors so they're not boring): [kind, x] (wires.js paints them).
  // Nov 28: all on rock. The walk from the depot: a sled left against a rock.
  kit: [
    ['sled', 3770],
    // Dec 6: the new rock he lands running on, a cairn and a lantern so it isn't bare. Mine.
    ['cairn', 5130], ['lantern', 5420],
    ...[['lantern', 5195], ['toolbox', 5478], ['spool', 5830], ['ladder', 5960], ['cairn', 6268], ['lantern', 6352], ['shed', 6905], ['sled', 7420], ['lantern', 7500], ['toolbox', 7830], ['cairn', 7770]].map(([k, x]) => [k, x + RUN_DX]),
  ],
};

// Area 1's start (Nov 28, Adrian): the Boss's train at night. The opening film's knife drop lands you on the open car behind the brake van
// (Nov 28, later; the van is the empty tail); you go
// forward car by car, each one teaching a control, to the open flatcar, where you get off (a short film, later; for now black, then the
// tower road, DROP_ROAD, "for now"). Its layout is trainmap.js, its art train.js. No flags you can see (Adrian: flags would be weird
// here), a checkpoint on each car where the flag rule allows one: not on the log car (its man is level with any spot on it) nor in the
// saloon (its two are), nor on car 6 (the saloon's right man is level with it; it's the end anyway). His: everything in trainmap.js's
// note. Mine: the lesson words, every man's spot and facing, the checkpoints' spots.
const [T_VAN, T_DROP, T_FLAT, T_DINING, T_PARLOUR, , , , T_SALOON, T_OPEN] = TRAIN_CARS;
// The flatcar's deck shows only where the load leaves a gap (the well); under the crates there's no floor.
const FLAT_CUTS = [T_FLAT.x, ...TRAIN_CRATES.flatMap(([x, w]) => [x, x + w]), T_FLAT.x + T_FLAT.w];
const FLAT_DECK = FLAT_CUTS.filter((_, i) => i % 2 === 0).map((x, i) => ({ x, y: TRAIN_DECK, w: FLAT_CUTS[i * 2 + 1] - x })).filter((p) => p.w > 0);
// The load's faces: walls on a stack's side where it stands over its neighbour (or the deck), from its top down past the lower floor, so
// you jump up a step and never walk into the crates. None at the car's ends (open to the gap).
const CRATE_FACES = TRAIN_CRATES.flatMap(([x, w, n]) =>
  [[x, -1], [x + w, 1]].flatMap(([e, s]) => {
    if (e <= T_FLAT.x || e >= T_FLAT.x + T_FLAT.w) return [];
    const nb = TRAIN_CRATES.find(([x2, w2]) => (s < 0 ? x2 + w2 : x2) === e);
    const top = TRAIN_DECK - CRATE_H * n;
    const low = nb ? TRAIN_DECK - CRATE_H * nb[2] : TRAIN_DECK;
    const out = [];
    for (let y = top + WALL_H; y - WALL_H < low; y += WALL_H) out.push({ x: s < 0 ? x : x + w - WALL_W, y });
    return out;
  }),
);
const TRAIN_FLOORS = [
  { x: T_VAN.x, y: TRAIN_DECK, w: T_VAN.deck },
  { x: T_VAN.x + T_VAN.deck, y: T_VAN.top, w: T_VAN.w - T_VAN.deck },
  { x: T_DROP.x, y: TRAIN_DECK, w: T_DROP.w },
  ...FLAT_DECK,
  ...TRAIN_CRATES.map(([x, w, n]) => ({ x, y: TRAIN_DECK - CRATE_H * n, w })),
  // The three rooms (Nov 28, Adrian: closed cars, the way in the hatch in the roof's middle): each roof `solid` either side of its hatch,
  // and the room's floor. The parlour's roof is a double jump up from the dining car's front door. Nov 28, latest (Adrian): the saloon's
  // roof is glass, no floor: you jump off the last big car and go through it (train.js breaks it where you went in).
  ...[T_DINING, T_PARLOUR].flatMap((c) => {
    const h = hatchOf(c);
    return [
      { x: c.x, y: c.top, w: h - c.x, solid: true },
      { x: h, y: c.top, w: HATCH_W, hatch: true },
      { x: h + HATCH_W, y: c.top, w: c.x + c.w - h - HATCH_W, solid: true },
    ];
  }),
  { x: T_DINING.x, y: TRAIN_DECK, w: T_DINING.w },
  { x: T_PARLOUR.x, y: TRAIN_DECK, w: T_PARLOUR.w },
  ...BIGS.map((c) => ({ x: c.x, y: c.top, w: c.w })),
  { x: T_SALOON.x, y: TRAIN_DECK, w: T_SALOON.w },
  { x: T_OPEN.x, y: TRAIN_DECK, w: T_OPEN.w },
].map((p) => ({ ...p, tr: true }));
export const TRAIN_ROAD = {
  name: 'Frostline',
  map: 0,
  gate: null,
  train: true,
  noSkill: true,
  // A man knocked off the tall crates onto the deck, or through the saloon's roof, stays down (as on the tower).
  fatalDrop: 90,
  rollers: [],
  tip: 'Forward, to the engine.',
  fallLine: null,
  logs: [],
  foes: [
    // Crate flatcar: one on the tall stack (a 100 drop to the deck past its front), one on the last crate, flush with the car's end.
    // Nov 28 (Adrian: "off guard", his pick of three): nobody heard the knife drop. One sits smoking on the tall stack (a 100 fall past
    // its front end); one stands on the last crate with his back to you, smoking, watching the line ahead (the gap past him). Each hears
    // you inside 260 ("!"), then holds his spot and fires (the hotel roof's smokers' rules). Spots mine.
    // Nov 28, later: the load is the floor now. Nov 28, later still (Adrian: shot from the left they must fall off, the smoker stuck in
    // the well): both on the three rows at the front end, the smoker 130 back from the gap, the watcher 45.
    { ...MAFIA_MAN, kind: 'guard', x: TRAIN_CRATES[2][0] + TRAIN_CRATES[2][1] - 130, y: TRAIN_DECK - CRATE_H * TRAIN_CRATES[2][2], see: 260, f: -1, hold: true, busy: 'smoke' },
    { ...MAFIA_MAN, kind: 'guard', x: TRAIN_CRATES[2][0] + TRAIN_CRATES[2][1] - 45, y: TRAIN_DECK - CRATE_H * TRAIN_CRATES[2][2], see: 260, f: 1, hold: true, busy: 'smoke' },
    // Dining car: three at the card table, between you and its open front door.
    // Nov 28, latest (Adrian: they shot him through the walls): a room's men (`room`) see you only inside their room; when you drop in
    // they're caught out ("!") a moment before they fire (SHOCK).
    // Nov 29 (Adrian): busy until you drop in (trainmap.js ROOM_MEN): two at cards and a smoker; the parlour's piano, sofa and bar.
    ...[T_DINING, T_PARLOUR].flatMap((c) =>
      ROOM_MEN[c.k].map(([dx, f, act]) => ({ ...MAFIA_MAN, kind: 'guard', x: c.x + dx, y: TRAIN_DECK, see: 380, f, hold: true, room: c.k, act })),
    ),
    // Nov 28, later: the log car's man is gone with it; the big crate cars are the walk under Parcademy's fight, nobody on them.
    // The saloon: one at each end door (the left one hard against his), facing in.
    { ...MAFIA_MAN, kind: 'guard', x: T_SALOON.x + 14, y: TRAIN_DECK, see: 600, f: 1, hold: true, room: 'saloon' },
    { ...MAFIA_MAN, kind: 'guard', x: T_SALOON.x + T_SALOON.w - 18, y: TRAIN_DECK, see: 600, f: -1, hold: true, room: 'saloon' },
  ],
  props: [],
  // Side by side: Parcademy's train beside the big crate cars (moveSide). Nov 28, latest: its jumper is gone (Adrian).
  side: {},
  story: [],
  events: [],
  lessons: [
    { x: T_DROP.x, title: 'Move', text: 'Go forward, car by car, to the engine.', keys: ['A', 'D'], touch: 'Left control: left and right', show: ['stick', 'pad'] },
    { x: T_DROP.x + 330, title: 'Jump', text: 'Jump the gap. Fall and you start the car again.', keys: ['W', 'Space'], touch: 'Push up on the left control', show: ['stick', 'pad'] },
    { x: T_FLAT.x + 20, title: 'Shoot', text: 'Hold to fire. Hits shove, there is no health. Knock them off the train.', keys: ['J'], touch: 'Hold the target button', show: ['shoot'], reveal: 'shoot' },
    { x: T_DINING.x + 30, title: 'Down', text: 'Stand on the hatch and press Down.', keys: ['S'], touch: 'Push down on the left control', show: ['stick', 'pad'] },
    // Dec 14 (Adrian: too repetitive): no Double jump tip on the train.
    // Dec 11 (Adrian): no Dash tip on the train for now; he'll say where it goes. It was:
    // { x: T_SALOON.x + 120, title: 'Dash', text: 'A quick burst. It also cancels a shove.', keys: ['Shift'], touch: 'Tap the dash button', show: ['dash'], reveal: 'dash', ground: true },
  ],
  // Where the knife drop's film leaves you: risen just behind the lookout (drop.js), on the open car behind the van (Nov 28, later).
  start: { x: T_DROP.x + 255, y: TRAIN_DECK },
  left: -160,
  end: TRAIN_END - 300,
  // Nothing walks off the back of the van; car 6 is as far as you go.
  blocks: [-16, T_OPEN.x + T_OPEN.w + 30],
  // The royal cars' back walls: you go in through their roofs, not round the end. Nov 28: two risers each (a riser is WALL_H tall), floor
  // to roof, now the rooms are taller; they also stop a man shot out of the dining car landing in the parlour. Nov 28, later (the back
  // doors, Adrian: a man pushed into one bursts it open): `out` -1, so they let bodies out leftward and stop anyone coming in.
  risers: [
    ...CRATE_FACES,
    ...[T_DINING, T_PARLOUR].flatMap((c) => [{ x: c.x, y: TRAIN_DECK, out: -1 }, { x: c.x, y: c.top + 76, out: -1 }]),
    // Nov 28, latest (Adrian: shot off the crates they landed on the dining car's roof; "make em fall, dont let them touch that train
    // platform, its like they cant step there, but i can"): two rows over its back end that stop only his men (`foe`), so they drop
    // into the gap. You and your rounds go through.
    { x: T_DINING.x, y: T_DINING.top, foe: 1 },
    { x: T_DINING.x, y: T_DINING.top - 76, foe: 1 },
    // Nov 29 (Adrian: the saloon's right man, shot, landed on car 6; "it should be fallen"): the same two rows at car 6's back end.
    { x: T_OPEN.x, y: TRAIN_DECK, foe: 1 },
    { x: T_OPEN.x, y: TRAIN_DECK - 76, foe: 1 },
  ],
  goal: { x: T_OPEN.x + T_OPEN.w - 60, y: TRAIN_DECK },
  platforms: TRAIN_FLOORS,
  checks: [
    { x: T_FLAT.x + 24, y: TRAIN_DECK - CRATE_H * TRAIN_CRATES[0][2] },
    { x: T_DINING.x + 30, y: T_DINING.top },
    { x: T_PARLOUR.x + 40, y: T_PARLOUR.top },
  ],
  traps: [],
  // Nov 28, latest (Adrian): a chest in the second room with the airdrop's rifle in it, yours till it's empty. Every run (not saved).
  // Mine: its spot, by the parlour's back wall, left of where you drop in.
  chests: [{ x: T_PARLOUR.x + 70, y: TRAIN_DECK, gun: 'rifle', id: 'train-rifle', what: 'take the rifle' }],
};
// Area 1, The Old Drain (Dec 11, Adrian; drainmap.js, olddrain.js; plan https://claude.ai/artifact/QbdHtFxCj6QGyDAPzu7zDZ): the get-off's
// film into the mouth (sewer.js 'in'), this road right to left, then the ladder film (sewer.js 'ladder'), the manhole, the depot. Part
// 'drain' of Area 1 (client.js startStop). His: played, right to left, the jump and the dash, Harrow on the radio as you walk, every line
// as I drafted them, the smuggler (pick B), the chest, the name. Mine, unseen: the layout, where each line comes, the smuggler's spot.
// This pass is the picture; the smuggler's volleys, the held first dash, the collapse's slow jump and its crumbling edge come next.
const DR_FLOOR = (f, k = {}) => ({ x: f[0], y: f[2], w: f[1] - f[0], dr: f[3], ...k });
const DR_CRATES = DR.STACK.map(([x, w, n]) => ({ x, y: 420 - DR.CH * n, w, dr: 'crate', solid: true }));
const HARROW = 'General Harrow';
export const DRAIN_ROAD = {
  name: 'The Old Drain',
  map: 0,
  drain: true,
  gate: null,
  noSkill: true,
  // Going left: you stand right of the middle, seeing what's ahead.
  lookAhead: 0.62,
  left: DR.LEFT,
  end: DR.END,
  tip: 'Through the drain to the shaft.',
  fallLine: null,
  logs: [],
  rollers: [],
  // Dec 12 (Adrian): no smuggler and no dash lesson. Twice: first for lag, then (after it came back as a held-time dash lesson, man at his
  // crates) "i dont want the dash tutorial anymore". His old volleys and sim.js `cover` stay unused.
  foes: [],
  props: [],
  story: [
    // Dec 12, later: you start on the bank outside; the grate lies by the mouth, Harrow comes in just inside it.
    { x: DR.MOUTH + 70, l: true, text: 'The grate’s been cut.', mine: true },
    { x: DR.MOUTH - 60, l: true, who: HARROW, radio: true, text: 'The Boss’s men use these drains.', mine: true },
    { x: 3000, l: true, who: HARROW, radio: true, text: 'This drain comes up by his truck depot.', mine: true },
    { x: 2960, l: true, text: 'And then?', mine: true },
    { x: 2930, l: true, who: HARROW, radio: true, text: 'Call me when you’re out.', mine: true },
    { x: 2440, l: true, text: 'His crates, down here.', mine: true },
    { x: 2420, l: true, who: HARROW, radio: true, text: 'Don’t touch them.', mine: true },
    // Dec 12: with the smuggler gone, "There’s a man ahead of you." and "How do you know that?" (the radio's hiss) went too.
  ],
  // Dec 11 (his pick of my extra line): shoot the Boss's crates and Harrow hears it.
  events: [{ on: 'dt', at: 1, lines: [{ who: HARROW, radio: true, text: 'I said don’t touch them.', mine: true }] }],
  // Dec 14 (Adrian: too repetitive): no tips in the drain.
  lessons: [],
  start: DR.START,
  goal: DR.GOAL,
  // The shaft's back wall and the rock pile at the bank's end: nothing past either.
  blocks: [DR.SHAFT[0] - 10, DR.ROCKS - 40],
  platforms: [
    ...[DR.BANK, DR.SILL, DR.WALK_A, ...DR.STONES, DR.WALK_B, DR.BRINK, DR.CULVERT, DR.STEP, DR.SHAFT].map((f) => DR_FLOOR(f)),
    ...DR_CRATES,
    DR_FLOOR(DR.GALLERY),
    DR_FLOOR(DR.BOX, { solid: true }),
    DR_FLOOR(DR.MAIN),
    DR_FLOOR(DR.LEDGE),
  ],
  // The crates' faces (you climb them, never walk in), the box's on the gallery, the culvert's cover.
  risers: [
    ...faceOf(DR.STACK[1][0] + DR.STACK[1][1] - WALL_W, 420 - DR.CH),
    ...faceOf(DR.STACK[0][0] + DR.STACK[0][1] - WALL_W, 420 - 2 * DR.CH, 420 - DR.CH),
    // Dec 12 (Adrian: on the first jump he bumped his head): the box's face stops only someone up on the gallery (`on`), not a jump
    // from the walk under it.
    ...faceOf(DR.BOX[0], DR.BOX[2], DR.GALLERY[2]).map((r) => ({ ...r, on: DR.GALLERY[2] })),
    // The entry tunnel's crown (Dec 12): a jump clears it, a second bumps it, as drawn (olddrain.js `roof`).
    ...Array.from({ length: Math.ceil((DR.MOUTH - DR.HEAD) / WALL_W) }, (_, i) => ({ x: DR.HEAD - 10 + i * WALL_W, y: DR.TUNNEL_TOP + 4, h: 300 })),
  ],
  checks: DR.FLAGS,
  traps: [],
  // Dec 12 (Adrian: mafia themed): the Boss's cash box (art.js `mobChestSprite`).
  chests: [{ x: DR.ALCOVE, y: 420, coins: 30, mob: true, id: 'coins1drain', what: 'open the chest' }],
};
export const DROP_ROAD = {
  name: 'Frostline',
  map: 0,
  gate: null,
  // `snow`: snow.js draws it; chute, tent, fire: where those stand; wall: the factory's back corner, where he climbs.
  // yard: the factory's yard floor, a row up past a hole (Adrian, Nov 16), where the factory stands; fence: its wall's left end.
  snow: DROP_SNOW,
  // Reaching the goal (the bridge, his men out) plays his film and his fight (client.js), then the second half.
  brute: true,
  // Nov 16: no second half any more. The climb ends Area 1 and the hotel (Area 2) opens on the War Room (warroom.js). FIRST_ROAD (the
  // club and the mine) is unhooked, kept for later.
  // The goal only once every one of his men is out.
  clear: true,
  noSkill: true,
  // A foe who falls further than this onto a floor stays down (Nov 27, Adrian: knocked off the second storey onto the ground floor, they
  // die; you don't). A storey is 110; the logging yard's step down is 70.
  fatalDrop: 90,
  rollers: [],
  tip: 'Down to his hotel.',
  fallLine: { text: 'That’s not the way down.' },
  logs: [],
  // Nov 28, the depot (DEPOT): nobody on the road sees you. Dec 6 (Adrian): two of his men at the gate pier near the walk's end (depot.js
  // `gateOf`, 4060), smoking with their backs to you, the void a step past them: shoot them both into it (the goal waits on `clear`).
  // Spots mine.
  foes: [
    { ...MAFIA_MAN, kind: 'guard', x: 4118, y: 420, see: 260, f: 1, hold: true, busy: 'smoke' },
    { ...MAFIA_MAN, kind: 'guard', x: 4166, y: 420, see: 260, f: 1, hold: true, busy: 'smoke' },
  ],
  props: [],
  // The card players in the garage (Nov 28, Adrian picked it from my extras: their talk sets up Juno before you meet him). Over their
  // heads (`at`), once you're close to them (client.js `unheard`, `CHAT_NEAR`; Dec 14, Adrian). Words mine; Dec 6 (Adrian) picked these five.
  story: [
    ['Juno’s out on his rock again.', 0],
    ['Is he still making his grenades by hand?', 1],
    ['He does it every night with his radio all the way up.', 0],
    ['Rather him than me out in that wind.', 1],
    ['Shut up and deal.', 0],
  ].map(([text, k]) => ({ x: DEPOT.x0, chat: true, who: 'Mafia man', at: { x: DEPOT.men[k][0], y: 336 }, text, mine: true })),
  // Nov 28: the cat on the big crate bolts when you come near; one of them hears it (client.js `depotBeat` queues these). Words mine.
  catLines: [
    { who: 'Mafia man', at: { x: DEPOT.men[1][0], y: 336 }, text: 'Did you hear that?', chat: true, mine: true },
    { who: 'Mafia man', at: { x: DEPOT.men[0][0], y: 336 }, text: 'It’s just the cats again.', chat: true, mine: true },
  ],
  events: [],
  // Dec 14 (Adrian: too repetitive): the depot's Double jump tip gone (Nov 28 it was taught again on the crates).
  lessons: [],
  // Up out of the manhole, standing by its cover.
  start: { x: DEPOT.man + 26, y: 420 },
  // Nov 28, later (Adrian: the camera follows you everywhere here): it never looks past the garage's left end.
  left: DEPOT.x0 + 10,
  // Nov 28, later still: by the garage the camera leans left (you stand further right on the screen) so the warehouse's wing and the
  // tenement past it show; back to the usual framing by the cover (art.js `roadCamera`).
  // Dec 14 (Adrian: out of the manhole it panned to the card players): by the cover the picture starts at the garage's outer wall, so
  // they're out of it; it leans over to them only as you walk left (the last number, where the picture's left edge sits there).
  leanLeft: [DEPOT.wall, DEPOT.man + 26, 0.62, DEPOT.wall - 50],
  // Nov 29, later (Adrian: you should see Juno at his crate as you come up): the camera looks ahead on the walk to the bridge.
  leanAhead: [3600, 4100, 0.2],
  risers: [...YARD_RISERS, ...DEPOT_FACES],
  // One step onto the bridge's rock, and only with his men out (`clear`); nothing past it on this half (the block). Dec 6 (Adrian: the
  // film plays the moment you land on it): `r`, the whole rock, not 26 either side of its middle.
  goal: { x: 4400, y: BRIDGE_Y, r: 80 },
  // Past the corner the camera shows the factory's back wall; nobody walks into it.
  end: 5380 + YARD_DX,
  // The garage's right wall: you never walk in among them.
  blocks: [DEPOT.wall - 2, 4470, 4622 + YARD_DX],
  // The yard's wall (Adrian, Nov 16: just right for a double jump, and it says the yard is private): 60 wide, two walls high, its feet
  // sunk 22 so its top stands 130 over the yard (a jump is ~88, a double ~156). snow.js draws it.
  // The whole world, so the films (climb.js, brutefilm.js) draw it all: the bridge whole, the tower's deck, the run and the yard past
  // the block.
  // The road before the bridge, so the bridge's right rock draws over its left end (one rock in the fight; Nov 30).
  platforms: [...DROP_BEFORE, RUN_ROAD, BRIDGE, DECK, ...RUN_FLOORS.slice(1), YARD],
  // Never level with one of his men within pistol reach (flags are safe). Nov 28: one, on the walk past the hut, for the bridge's gap.
  // Dec 6: up on the hut's roof, since the gate's two stand level with the walk.
  checks: [{ x: D_HUT.x + D_HUT.w - 60, y: D_HUT.top }],
  traps: [],
};

// The second half (Nov 27; Nov 28 rock and snow): from where the film leaves you (`enter`: the right rock by default, or where you stood
// if that was rock or the deck; client.js passes it), the stubs going, the run, then the yard, its wall and the corner (the climb). No flag
// until the yard (Adrian: redo all four on a miss): a fall puts you back on the first knob (`start`), everything back whole; the stubs
// stay gone (`once`).
// Area 1 starts on the train; its goal goes on to this road's tower (client.js startStop, part 'tower').
// `first`, not `train` (Nov 28): a `train` key made every road.train check true here, and the depot was drawn as the train.
DROP_ROAD.first = TRAIN_ROAD;
// Nov 30 (Adrian): no collapse behind you any more ("the platform falling is good enough"); out of "The Rocket" (brutefilm.js) on the right
// rock, the stack shot out from under his body. Before: (Nov 29) out of "The Last Pin" with the collapse behind you (`chase`: its front `gap` behind
// where you start, still for `hold` steps, then `v` a step; every overhang behind it goes, and if it reaches you it's a fall; past the
// yard's flag it stops). Juno's grenades on L (`as`); the stubs are gone with the blast. Numbers mine.
DROP_ROAD.then = {
  name: 'Frostline',
  map: 0,
  gate: null,
  snow: DROP_SNOW,
  noSkill: true,
  as: MAFIA,
  rollers: [],
  tip: 'Down to his hotel.',
  fallLine: null,
  logs: [],
  foes: [],
  props: [],
  events: [],
  lessons: [],
  // Dec 6 (Adrian): its two lines dropped.
  story: [],
  enter: { x: HALVES[1][0].x + 60, y: BRIDGE_Y },
  start: { x: RUN_ROAD.x + 60, y: RUN_ROAD.y },
  goal: { x: 4600 + YARD_DX, y: 320 },
  end: 5380 + YARD_DX,
  blocks: [4622 + YARD_DX],
  risers: [...YARD_RISERS, ...YARD_FOOT],
  // The rocks stand; the stubs and the stack went with the rocket (Nov 30), so the left side is only scenery behind your start (`off`).
  platforms: [{ ...DROP_BEFORE[DROP_BEFORE.length - 1], off: true }, { ...GOING[0], off: true }, ...RUN_FLOORS, YARD],
  // Nov 27 (Adrian picked it): the camera looks further ahead on the run, so the next floor is always in sight.
  lookAhead: 0.24,
  checks: [{ x: YARD.x + 40, y: YARD.y }],
  traps: [],
};

// Area 1's brute (Adrian, Nov 26: "not really a boss, but it should feel like one"). A fight of its own on 'The Broken Bridge', played
// inside Area 1 (client.js `startStop(i, 'brute')`): no absorb, no gear, no medal; knocked out, he goes over and takes the line with him
// (brutefilm.js `createLineGoes`) and the road goes on. A loss starts it again on his card. The film is the face-off.
// Nov 27 (Adrian): Big Juno, 3 hearts (`lives`), his shirt off at 1 (`tear`), two of his men with him (`guards`, MAFIA, one life, light:
// knock Juno out and it's over), his jump every 6 to 15 s at random (`bruteMoves.jump`). Mine: the men's spots, the barks, the numbers.
// Nov 29 (Adrian): Big Juno is a grenade man now, alone (no men, no jump). The bridge is whole when it starts; the first grenade to go off
// breaks its middle out; his grenades, Santa's burst but much smaller (Nov 29, later: no flashbang, no shirt off); shoot one and it
// goes off where it is, on anyone near; the snow stubs lose a bite to every blast after (never the rocks or the stack); a crate of shells
// hangs over the right stub, shoot its rope and it drops and goes off. Knocked out he's absorbed like any boss: his grenades go on L,
// then (Nov 30) "The Rocket": a man on the left rock shoots the stack out, you dash right, the run (client.js, brutefilm.js `createRocket`). His: all that.
// Mine: the timings (`nadeMoves`), every number, the load's spot.
export const BRUTE_FIGHT = {
  hero: MAFIA,
  brute: true,
  who: 'Big Juno',
  tag: 'THE BOSS’S MEN',
  level: { ...LEVELS.medium, skill: 0, fire: 0.4 },
  map: BRUTE_MAP,
  lives: 3,
  start: { you: [210, BRIDGE_Y], boss: [730, BRIDGE_Y] },
  noSkill: true,
  noCrates: true,
  intro: null,
  again: [],
  last: '',
  song: 'juno',
  // His first throw `first` s in, at the bridge's middle; then at you, each gap the next in `every` (s), the last repeating (Nov 30,
  // Adrian: 20 s, he threw too much; Dec 6, Adrian: too slow, 5 then 7, 10, 12, 15 at most). `knock`: his blasts push this much of a
  // grenade's force (Dec 6, Adrian: easier for beginners; 0.6 mine). Yours on L keep the full force.
  nadeMoves: { first: 1.6, every: [5, 7, 10, 12, 15], knock: 0.6 },
};
// Seedea's fight on The Tide Steps (Dec 13; Adrian, Dec 12: her arena and her boss kit, an epic fight for the ocean's girl). No area of
// Chapter 1 holds her yet, so for now it's a test fight on its own: `&campaign=1&seedea=1` (client.js), nothing saved. The face-off
// lines, the barks, the spots and the timings are mine, from the design doc he approved; unconfirmed.
export const SEEDEA_FIGHT = {
  hero: SEEDEA,
  dev: true,
  level: { ...LEVELS.hard, skill: 0.2 },
  map: TIDE_STEPS,
  // Both on the causeway, you on the left, her on the right.
  start: { you: [340, 420], boss: [620, 420] },
  intro: [{ text: 'Nobody comes here at low water.' }, { by: 'you', text: 'Then I’m early.' }, { text: 'The tide decides that.' }],
  again: ['The sea brought you back. It does that.', 'Low water again. Still early.'],
  last: 'Go. Before it turns.',
  // Rods' fight's songs, until she has her own.
  song: 'rodsfight',
  goSong: 'rodsfight',
  // [first at, then every] in s.
  moves: { under: [15, 30], blow: [25, 35], brk: [35, 40], apart: 6 },
  barks: { under: 'The sea wants you back.', blow: 'The stone breathes for me.', brk: 'Mind the water.', last: 'The sea keeps its promises.' },
};
// A bite off a stub's free end per blast after the first (Adrian's pick C), and how long the middle sags before it drops. Mine.
const BITE = 40;
const BREAK_LAG = Math.round(0.35 * STEPS_PER_SEC);

// The Pass, Area 1 until Nov 15 (Adrian: dropped for the mine, maybe reused later). Not in REGIONS.
// Area 1: the way down off the pass, which is the tutorial. Rock from end to end, and the only way off is a narrow crack or the far edge.
// lessons: pause cards, in order, opened when you reach x. `on: 'hit'` opens one early, the first time someone's shot lands on you, and `on: 'box'` waits for the box's lines to finish. keys: what to press on a PC. touch: the same for a phone. show: controls to point at. reveal: a control that stays hidden until this card.
// box: walk to it and it opens. range: the foes who come for you once its cards close. Only the rifle moves them, it throws them off the mountain.
// The way out doesn't exist until they've all gone: then three `rise` ledges, like Ken's arena's, come up out of the clouds as steps, and the top one is the goal.
// It's a climb (Adrian, Nov 6) because Ken's entrance has you leaping up the cliff into his arena.
// events: lines that answer what you did, not where you are. They fire when camp[on] reaches `at`.
// flights: one per man, in the order they fly. scream rides with him, early replaces it if the setup for the joke never got said, and `then` is what gets said next. A line marked `now` starts at once, even over another line.
// A story line with `of` belongs to that foe (his place in `foes`, from 1): once he's gone it's never said. `keep` survives the box opening.
const PASS_ROAD = {
  name: 'The Pass',
  map: RIDGE,
  rock: true,
  gate: null,
  tip: 'The way down to Ken’s village.',
  fallLine: { text: 'That didn’t happen.' },
  // The dash recharges twice as fast here (Adrian, Nov 6): 3.5 s instead of 7.
  dashCool: 2,
  logs: [],
  rollers: [{ x: 2290, y: 420, dir: -1, every: 40, near: 610, until: 2 }],
  foes: [
    { ...KENS_BOY, kind: 'lookout', x: 2820, y: 345 },
    { ...KENS_BOY, kind: 'guard', x: 3735, y: 215 },
    { ...KENS_BOY, kind: 'lookout', x: 4085, y: 345 },
  ],
  box: { x: 5700, y: 345 },
  // Nov 6 (Adrian): the dash lesson. Two cracks under rock too low to jump in, so the only way over is a dash. Each roof is a stack of walls in the room.
  roofs: [
    { x: 4660, y: 345, w: 300 },
    { x: 5280, y: 345, w: 300 },
  ],
  range: [
    { ...KENS_BOY, kind: 'guard', x: 6400, y: 345, see: Infinity },
    { ...KENS_BOY, kind: 'guard', x: 6490, y: 345, see: Infinity },
    { ...KENS_BOY, kind: 'guard', x: 6580, y: 345, see: Infinity },
    { ...KENS_BOY, kind: 'guard', x: 6670, y: 345, see: Infinity },
    { ...KENS_BOY, kind: 'guard', x: 6760, y: 345, see: Infinity },
  ],
  props: [
    { k: 'cairn', x: -40, y: 420 },
    { k: 'bentpine', x: 70, y: 420 },
    { k: 'crag', x: 590, y: 420 },
    { k: 'bentpine', x: 860, y: 420 },
    { k: 'crag', x: 1500, y: 420 },
    { k: 'bentpine', x: 2165, y: 420 },
    { k: 'crag', x: 2455, y: 345 },
    { k: 'cairn', x: 2685, y: 345 },
    { k: 'bentpine', x: 3085, y: 345 },
    { k: 'crag', x: 3305, y: 345 },
    { k: 'cairn', x: 3585, y: 215 },
    { k: 'bentpine', x: 3965, y: 345 },
    { k: 'cairn', x: 4340, y: 270 },
    { k: 'bentpine', x: 5650, y: 345 },
    { k: 'crag', x: 6070, y: 345 },
    { k: 'bentpine', x: 6740, y: 345 },
  ],
  story: [
    // Adrian, Nov 6: no memories of the brother here any more. You talk to yourself (or to whoever's playing) the whole way down.
    { x: 150, text: 'I remember this place.' },
    { x: 500, text: 'Jump it.' },
    { x: 1010, text: 'Another one.' },
    { x: 1300, text: 'And again.' },
    { x: 1640, text: 'Rock in the way. Shoot it.' },
    { x: 2395, of: 1, who: 'Ken’s boy', at: { x: 2820, y: 265 }, text: 'Boss says nobody comes through.' },
    { x: 2395, of: 1, text: 'The boss doesn’t say much anymore.' },
    { x: 3195, text: 'Too high. Jump twice.' },
    { x: 3470, of: 2, who: 'Ken’s boy', at: { x: 3735, y: 135 }, text: 'Hey! Road’s closed!' },
    { x: 3900, of: 3, who: 'Ken’s boy', at: { x: 4085, y: 265 }, text: 'Where’s the boss?' },
    { x: 3900, of: 3, text: 'Down there. Go check.' },
    { x: 3900, text: 'Hit them hard.' },
    { x: 4560, text: 'Too low to jump. Dash it.' },
    { x: 5140, text: 'Once more. Let it charge.' },
    { x: 5590, keep: true, text: 'Brother’s box. He swore it was only socks.' },
  ],
  events: [
    { on: 'rk', at: 1, lines: [{ text: 'One.' }] },
    { on: 'rk', at: 2, lines: [{ text: 'Two. Keep moving.' }] },
    {
      on: 'bx',
      at: 1,
      lines: [
        { text: 'Those aren’t socks. That’s my brother’s rifle.' },
        { who: LETTER, at: { x: 5700, y: 145 }, text: '“If you’re reading this, I’m dead.”' },
        { who: LETTER, at: { x: 5700, y: 145 }, text: '“If I’m not, put it down. I counted the bullets.”' },
        // Adrian, Nov 6: the brother is Parker, the legendary sniper, and you're the next one.
        { who: LETTER, at: { x: 5700, y: 145 }, text: '“Signed, Parker. The legendary sniper.”' },
        { text: 'The legendary sniper. Not the last one.' },
      ],
    },
    {
      on: 'go',
      at: 1,
      lines: [
        { who: 'Ken’s boy', foe: true, text: 'That’s Ken’s box.' },
        { text: 'It’s my brother’s.' },
        { who: 'Ken’s boy', foe: true, text: 'Stoop thaat!' },
      ],
    },
    { on: 'pk', at: 1, lines: [{ who: 'Ken’s boy', foe: true, text: 'You’ve got a legendary rifle. Why the pistol?' }] },
    { on: 'op', at: 1, lines: [{ text: 'Ken. First name on the list.' }, { text: 'He’s up top. Climb.' }] },
  ],
  flights: [
    { who: 'Glen', scream: 'AAAAAAAAAA', then: [{ who: 'Dale', foe: true, text: 'Wait, what?' }] },
    { who: 'Dale', scream: 'NOOOOOOOOOOOO', early: 'AAAAAAAAAA', then: [{ who: 'Sam', foe: true, text: 'It’s my first day.' }] },
    { who: 'Sam', scream: 'I QUIIIIT', early: 'AAAAAAAAAA', then: [{ who: 'Vic', foe: true, text: 'Let’s talk about this.' }] },
    { who: 'Vic', scream: 'I WANNA TAAAAALK', early: 'WAIT WAIT WAIT', then: [{ who: 'Ron', foe: true, now: true, text: 'I’m a rock.' }, { text: 'Oh, I’m enjoying this.' }] },
    { who: 'Ron', scream: 'I SAID I’M A ROOOOCK', then: [{ text: 'It seems these strangers want me dead.' }] },
  ],
  lessons: [
    { x: 0, title: 'Move', text: 'Follow the road up.', keys: ['A', 'D'], touch: 'Left control: left and right', show: ['stick', 'pad'] },
    { x: 470, title: 'Jump', text: 'Jump the crack. Fall and you restart at the flag.', keys: ['W', 'Space'], touch: 'Push up on the left control', show: ['stick', 'pad'] },
    { x: 1700, title: 'Shoot', text: 'Hold to fire. Break 2 boulders.', keys: ['J'], touch: 'Hold the target button', show: ['shoot'], reveal: 'shoot' },
    { x: 2415, title: 'Shots shove', text: 'No health here. Hits push. Push them off an edge.' },
    { x: 2865, on: 'hit', title: 'You get shoved too', text: 'Stay away from edges.' },
    { x: 3165, title: 'Double jump', text: 'Jump again in mid-air.', keys: ['W', 'W'], touch: 'Push up twice on the left control', show: ['stick', 'pad'] },
    { x: 3945, title: 'How you win', text: 'Knock them off. 5 lives each.' },
    { x: 4640, title: 'Dash', text: 'A quick burst. It also cancels a shove. 3.5 second wait here.', keys: ['Shift'], touch: 'Tap the dash button', show: ['dash'], reveal: 'dash' },
    { x: 5700, on: 'box', title: 'Parker’s legendary rifle', text: 'Your skill. Draw it, then fire. 5 bullets, big shove, big kickback.', keys: ['K', 'J'], touch: 'Tap the skill button, then hold the target button', show: ['skill'], reveal: 'skill' },
    { x: 5700, on: 'box', title: 'Test it', text: 'Ken’s boys are coming down the road. Hit all 5 with the rifle. The way out opens when they’re gone.' },
  ],
  start: { x: 120, y: 420 },
  goal: { x: 7380, y: 120 },
  end: 7520,
  platforms: [
    { x: -500, y: 420, w: 1140 },
    { x: 720, y: 420, w: 280 },
    { x: 1070, y: 420, w: 220 },
    { x: 1365, y: 420, w: 235 },
    { x: 1675, y: 420, w: 625 },
    { x: 2360, y: 345, w: 525 },
    { x: 2950, y: 345, w: 415 },
    { x: 3425, y: 215, w: 400 },
    { x: 3815, y: 345, w: 325 },
    { x: 4205, y: 270, w: 215 },
    { x: 4490, y: 345, w: 340 },
    { x: 4910, y: 345, w: 560, dash: true },
    { x: 5550, y: 345, w: 1240, dash: true },
    { x: 6860, y: 270, w: 130, ledge: true, rise: true },
    { x: 7055, y: 195, w: 130, ledge: true, rise: true },
    { x: 7250, y: 120, w: 250, ledge: true, rise: true },
  ],
  checks: [
    { x: 455, y: 420 },
    { x: 760, y: 420 },
    { x: 1400, y: 420 },
    { x: 1710, y: 420 },
    { x: 2390, y: 345 },
    { x: 2975, y: 345 },
    { x: 3455, y: 215 },
    { x: 3875, y: 345 },
    { x: 4240, y: 270 },
    { x: 4530, y: 345 },
    { x: 4990, y: 345 },
    { x: 5605, y: 345 },
  ],
  traps: [],
};

// Rows sit where the arena's do, so one jump reaches a row 75 up. Numbers are checked by a real run in campaign-test.mjs.
// A road walks through the life of whoever you just beat, built around the skill you took from them.
// logs: swing over a floor. rollers: send barrels along a row. foes: at most 3, because player ids index the 4 team colours.
// props: scenery standing on a floor. story: lines that show once as you pass x, with `at` naming who says them (none means you).
// Area 13, The Cage. Adrian's plan (Nov 7): you're caught, wake hanging in a cage in William's workshop, hear William, Kalpe, Mae and Shade,
// swing yourself free and run from his dogs to a gate, nothing on you but the dash (`bare`); one touch and you're back at the flag.
// Nov 29 (Adrian): up to the cage rebuilt. It starts in Rods' Fishery as his fight left it, then Area 11's brick drains, "The Hunt" (his
// pick): William's pack drives you through them to a dead-end pump hall where the cage drops and his crew of two (his pick) close in
// (huntmap.js the layout, huntrun.js the rules, huntart.js the art, catch.js the film).
// Dec 1 (Adrian), from the cage on, sixth build: "The Old Station" (`clock`: clockmap.js the layout, clockrun.js the rules, clockart.js the
// workshop, station.js the rest, cage.js the cell). His picks are in clockmap.js's head; every number mine.
const CAGE_ROAD = {
  indoor: true,
  // Dec 8 (Adrian): no flags seen anywhere in Area 13; the checkpoints still work (art.js, huntart.js).
  noFlags: true,
  name: 'Kennel Line',
  map: GROTTO,
  arena: GROTTO,
  hunt: { to: HUNT_HALL.x1 + 40 },
  // Dec 7 (Adrian: "the start of area 13 should be similar to the camera lock of area 12"): the fight's frame held in the basin and on
  // his ledge, let go as you jump for the first walk (art.js `roadCamera`). Dec 8 (Adrian: "on this platform or the wooden platform below me
  // I should see the next platform"): let go from 700 to 800, so up on the net rack (730) or the lamp gantry (800) it has panned right to
  // the first walk (1210); the basin and the shed still hold the fight's frame. Dec 10: the Fishery squeezed in (sim.js), so it lets go
  // across the net rack (640 to 740) and the first walk starts at 990 (huntmap.js).
  fightFrame: [640, 740],
  // Shooting and skills are off from the cage to the chest (`stripped`); the walk out and after the chest you have them.
  bare: true,
  // Adrian, Nov 7: the dash recharges twice as fast here, since it's all you have.
  dashCool: 2,
  gate: null,
  // Dec 6: the dogs gone (Adrian), the shark shows off instead (huntmap.js BEATS); tip and lines below mine.
  tip: 'Harry’s shark came through the culvert after you. Keep to the walks.',
  // Where the cage drops on you (the pump hall's middle), the spot in the workshop it hangs over, and where you land when it crashes.
  // `at`: where the trap takes you (Dec 9, Adrian: "move it more on the left, so that I can still walk"): 300 short, and the film walks
  // you on under it (catch.js `walkX`).
  capture: { x: HUNT_CATCH.x, y: HUNT_CATCH.y, at: HUNT_CATCH.x - 300 },
  // Where the run from the cage starts and ends (clockmap.js); `station`: station.js draws it past the workshop.
  clock: { from: CK_RUN_L - 200 },
  station: true,
  cell: CK_CELL,
  free: CK_FREE,
  // The big gate at the end, then his trophy room: the chest gives you back your bag (Adrian, Nov 29), and the door past it is the goal.
  trophy: CK_TROPHY,
  door: CK_DOOR,
  slam: CK_GATE,
  logs: [],
  rollers: [],
  foes: [],
  // The Fishery and the drains are huntart.js's pictures, the run from the cage clockart.js's: no props of art.js's on either.
  props: [],
  story: [
    // Dec 8 (Adrian): one line only.
    { x: 2640, text: 'Something big is down here.' },
  ],
  events: [],
  lessons: [
    { x: CK_FREE.x, y: CK_FREE.y, l: true, on: 'free', title: 'Run', text: 'No gun. No skill. One bite and you’re back at the flag. Their rounds only knock you: jump them, dash through them, keep off the edges.' },
    { x: CK_SLAM.to, y: CK_SLAM.y, l: true, title: 'Slam It', text: 'Press J right after you go through a door to slam it on the dogs. It won’t hold them long.' },
    // Dec 9 (Adrian): The Roof tip cut, "useless".
    // (Dec 12: a "Jump in" card at the whistle was built and dropped the same day, Adrian: "so bad"; the trip over the dock plate instead.)
  ],
  start: HUNT_START,
  // Where the road ends for the page: the hall's west end, over the shaft (the end itself is clockrun.js's: through room 6's window).
  goal: { x: CK_O - 3360, y: CK_HALL },
  end: CK_END,
  platforms: [
    // Rods' Fishery, exactly as his fight left it (its picture draws them), then the drains (`ht`: huntart.js draws them).
    ...HUNT_FISH,
    ...HUNT_FLOORS.map(([x0, x1, y, k]) => ({ x: x0, y, w: x1 - x0, ht: k, off: k === 'sill' })),
    // From the cage on (`ck`: clockart.js draws the workshop's, station.js the rest; the train's cars are clockrun.js's, they move).
    ...[...CK_FLOORS, ...CK_STATION].map((f) => ({ x: f.x, y: f.y, w: f.w, ck: f.kind, ...(f.ramp ? { ramp: f.ramp } : {}) })),
    // The armoury's stone lip out over the shaft (Dec 8): you can land on it (clockrun.js plays the film when you do).
    { x: CK_LIP.x, y: CK_LIP.y, w: CK_LIP.out, ck: 'lip' },
  ],
  checks: CK_CHECKS,
  traps: [],
  // The talk you wake up to, the Kennel Block's (Dec 8, docs/kennel.md): every line Adrian's pick, one at a time, from my drafts. They have
  // The Boss in the chair for the case's code he never knew; he covers for you. `who` is the speaker (Speaker: the base's loudspeaker, a
  // radio subtitle); `do` is a beat with no line (cage.js BEAT). Dec 9 (Adrian): Shade out, Otto and Calli in; Calli's four lines and
  // Otto's second are mine. What each of them does on each line is cage.js's, by its place here (cage.js `N`: keep the two in step).
  // Dec 12 (Adrian: "too much character ... idk who's talking"; the talk was unclear): Otto silent, a guard; the open is a blink on you,
  // the pan to The Boss and Kalpe's slow walk to him before his first line (his words); Calli out of her door alone, Kalpe's "Where's
  // Mae?", her "Oh, wait." and Mae falling out of a door in the ceiling (all his). Mine, from my drafts he took: William's cable house
  // line, Mae's two after the fall, the laugh moved before "So it was you.", Kalpe's shooter line, Calli's "go and find them", Mae taking
  // Calli's case line, "Floor, this time.", The Boss's "They're personal.".
  talk: [
    { do: 'walk' },
    { who: 'Kalpe', text: 'For the last time, what is the code to the case!' },
    // Dec 12, later (Adrian's idea, my wording): he's tried to open it for years too; Kalpe's and William's from my draft A, his pick.
    { who: 'The Boss', text: 'I’ve spent half my life trying to open that case, and I never could.' },
    { who: 'Kalpe', text: 'Then I’m done asking.' },
    { who: 'William', text: 'Number One still wants him alive, Kalpe.' },
    { who: 'Kalpe', text: 'Tell me who sent the one in the cage.' },
    { who: 'The Boss', text: 'Never seen him before in my life.' },
    { who: 'William', text: 'He chased you all the way to the cable house.' },
    // Dec 12, later (Adrian: Calli starts the talk once she's out; Mae jokes with her before anything else): Calli says why Mae is
    // coming (she's been tracking the hunter), so Mae naming you means something. Mine, unseen.
    { who: 'Calli', text: 'Has he talked yet?' },
    { who: 'Kalpe', text: 'Only lies.' },
    { who: 'Calli', text: 'Mae has been tracking whoever is hunting us.' },
    { who: 'Kalpe', text: 'Where’s Mae?' },
    { who: 'Calli', text: 'Oh, wait.' },
    { do: 'fall' },
    { who: 'Mae', text: 'You forgot me again.' },
    { who: 'Calli', text: 'You were very quiet in there.' },
    { who: 'Mae', text: 'Next time, put the door on the floor.' },
    { who: 'Mae', text: 'That’s him, the one I’ve been tracking.' },
    { who: 'Mae', text: 'He beat Ken, Emman, Bourbon and Harry.' },
    // Dec 9 (Adrian: his "they never leave a job half done" was nonsense here): no line, he only laughs (cage.js BEAT).
    { do: 'laugh' },
    { who: 'Kalpe', text: 'So it was you.' },
    { who: 'Kalpe', text: 'Whoever shot our men at the cable house can’t save you now.' },
    { do: 'boom' },
    { who: 'Speaker', text: 'Fire in the furnace hall!' },
    { who: 'Speaker', text: 'Somebody’s inside!' },
    { who: 'Calli', text: 'Otto, William, go and find them.' },
    { who: 'Mae', text: 'If they came for the case, it can’t stay here.' },
    { who: 'Calli', text: 'We take it to Number One ourselves.' },
    { who: 'Mae', text: 'Floor, this time.' },
    { who: 'Kalpe', text: 'I’ll finish you when I get back.' },
    { who: 'William', text: 'Greg, stay.' },
    // Your lines have no `who`: cage.js shows your name (Adrian, Dec 9: never "Sniper").
    // Dec 9 (Adrian, his pick B): you and The Boss, two lines each, a window for Otto and William to get ahead; first a beat, no words,
    // while they run out (mine).
    { do: 'gone' },
    { who: '', text: 'Why did you cover for me?' },
    { who: 'The Boss', text: 'Because you can still hurt them, and I can’t.' },
    { who: '', text: 'You tried to kill me at the Speakeasy.' },
    { who: 'The Boss', text: 'That was business, kid. They’re personal.' },
  ],
  // Dec 9 (Adrian): nobody tells you about the swing; his tip, in play, only if the cage hasn't hit the tank 7 s after the talk (cage.js).
  swingTip: 'Swing into the tank, kid.',
  // His last, in play, as you pass his chair on your way out (cage.js).
  bossBye: 'Go on, kid, I never saw you.',
};
// Area 10, The Drowned Way (Adrian's plan, Nov 7): played as Rods, built around his hook, because Area 9 never let you use him. Out the back of William's
// workshop and down through the flooded caves to Shade. Adrian's calls: you hook foes, iron rings to swing across water too wide to jump, his catch crates
// onto plates to hold a gate open, his raft to reel in and ride, and one barricade to rip down. No aiming: whatever is in reach lights up and the skill
// hooks it (`aim` in createRoad), and the hook comes back in 2 s here (`ROAD_HOOK_CD`). Whatever you reel lands behind you, so you stand with your back
// to where you want it. rings: hang points in the roof. crates: hookable weights for `plates`. rafts: a floor that floats at `home` until reeled to `to`,
// then carries you back. bars: plank walls that one hook tears down. `grab` floors are reached only with the hook. My calls: the name, the layout, every
// line and number, and that a ring costs no wait, so swinging from one ring to the next flows.
const HOOK_ROAD = {
  name: 'Brickwater',
  map: GROTTO,
  // Its picture is drownway.js's (Nov 29, Adrian: Rods' brick like Areas 11-13, then Shade's black). It starts on the far side of the
  // door you leave Area 13 by (his pick, Nov 29; it was William's room till then): the door at the back of the first walk.
  drown: true,
  dark: true,
  caveFrom: 0,
  grab: true,
  grate: true,
  gate: 'shade',
  tip: 'You’re Harry here. Anything in reach lights up: hook it. What you reel lands behind you. Hang from a ring, jump to let go.',
  light: [
    { x: 260, y: 345 },
    { x: 1300, y: 345 },
    { x: 1760, y: 345 },
    { x: 3330, y: 345 },
    { x: 4480, y: 420 },
    { x: 5400, y: 195 },
    { x: 6000, y: 270 },
  ],
  logs: [],
  rollers: [],
  // Nov 30 (Adrian): all of them Parcademy's soldiers, some with pistols, some with rifles. Who holds which is mine.
  foes: [
    // The first one waits across the water and can't get at you: the lesson.
    { kind: 'guard', soldier: true, x: 1260, y: 345 },
    // Under the last ring, waiting for whoever lands.
    { kind: 'guard', soldier: true, gun: RIFLE, x: 3900, y: 420 },
    // On the far bank, shooting at the raft.
    { kind: 'lookout', soldier: true, label: 'Soldier', gun: RIFLE, x: 4820, y: 420 },
    { kind: 'lookout', soldier: true, label: 'Soldier', x: 4940, y: 420 },
    // Up on the high ledge.
    { kind: 'guard', soldier: true, gun: RIFLE, x: 5410, y: 195 },
  ],
  rings: [
    // Shade's dark at the end has two more, at 7760 and 8830.
    { x: 1190, y: 225 },
    { x: 3060, y: 200 },
    { x: 3340, y: 165 },
    { x: 3620, y: 200 },
    { x: 5200, y: 125 },
    { x: 7760, y: 180 },
    { x: 8830, y: 200 },
  ],
  crates: [
    { x: 1800, y: 120 },
  ],
  // Low, so it floats on the water: a step down onto it from the bank, a jump up off it at the far one.
  rafts: [{ home: 4570, to: 4150, y: 480, w: 120 }],
  // Rods' old boat, half sunk under the rings. Only scenery: it sits in the water, so nobody mistakes it for a floor.
  wrecks: [{ x: 3260, tilt: -0.22 }],
  bars: [{ x: 6400, y: 345 }],
  // Rods' powder, left at the end of the ledge above the barricade: you hook it from beside the planks, behind you on your left, and he
  // spins it and throws it at them (Adrian, Nov 29). Its spot mine.
  kegs: [{ x: 6040, y: 270, bar: 0 }],
  // Dec 18 (Adrian's pick, "Return to Sender"): the keg comes back out of the door (volley.js). Won, its blast takes the `sweep` floor and
  // the canal takes you (canal.js); you're back on the road past the door (SHORE_ROAD).
  volley: { door: 6400, hole: 306, spot: [5850, 5995, 270], pit: 6200, water: 488, near: 6275, mid: 6165 },
  // Dec 17 (Adrian: "go take 2nd and third"): one gate, the first. The two after it, their plates and crates are gone.
  gates: [{ id: 'g1', x: 2050, y: 345 }],
  plates: [{ x: 1720, y: 345, w: 90, opens: 'g1' }],
  props: [
    // Rods' things all the way down: he fished these waters. Her candles are drownway.js's.
    // Dec 18 (Adrian: "remove those fishes, like crates too"): his rack, his catch crates and his drums are gone; what the cave grew and
    // what it swallowed instead (caveprops.js), each one mine.
    { k: 'cv_caps', x: 440, y: 345 },
    { k: 'cv_log', x: 1395, y: 345 },
    { k: 'cv_leaves', x: 1832, y: 345 },
    { k: 'cv_jars', x: 1925, y: 345 },
    { k: 'cv_bell', x: 2345, y: 345 },
    { k: 'cv_face', x: 2740, y: 300 },
    { k: 'lantern', x: 3780, y: 420 },
    { k: 'cv_ribs', x: 4010, y: 420 },
    { k: 'cv_caps', x: 4955, y: 420 },
    { k: 'cv_jars', x: 5300, y: 195 },
    { k: 'cv_log', x: 5560, y: 195 },
    { k: 'smoke', x: 6520, y: 345 },
    // Shade's dark: smoke lying everywhere, thicker as you go.
    { k: 'smoke', x: 7080, y: 345 },
    { k: 'smoke', x: 7930, y: 270 },
    { k: 'smoke', x: 8340, y: 345 },
    { k: 'smoke', x: 8960, y: 270 },
    { k: 'smoke', x: 9180, y: 270 },
  ],
  // Shade's stretch (Adrian, Nov 7: "make it feel like you are being ghosted"). From `shade.from` the cave goes black but for a ring of light around
  // you, full dark by `shade.to`. `ghosts`: Shade, seen at the edge of your light from `show` on, gone in a puff of smoke when you get within reach, or,
  // for one that's `behind` you, the moment you turn to look. `eyes`: pale points in the dark that blink and go when you come close.
  // `snuff`: lanterns ahead of you that go out as you reach them. All of it is only drawn: none of it can touch you. My calls, all of it.
  shade: { from: 6500, to: 7000 },
  ghosts: [
    { x: 7270, y: 345, show: 6880 },
    { x: 8060, y: 270, show: 7720 },
    { x: 8000, y: 270, show: 8250, behind: true },
    { x: 9150, y: 270, show: 8800 },
  ],
  eyes: [
    { x: 6980, y: 150 },
    { x: 7480, y: 250 },
    { x: 7640, y: 120 },
    { x: 8420, y: 180 },
    { x: 8620, y: 290 },
    { x: 9040, y: 110 },
  ],
  snuff: [
    { x: 6960, y: 345 },
    { x: 7230, y: 345 },
    { x: 7900, y: 270 },
    { x: 8330, y: 345 },
    { x: 8980, y: 270 },
    // 9230 went with the end wall (Dec 1): it stood behind the Veiled Gate's wall.
  ],
  story: [
    { x: 520, text: 'Harry. Four names crossed off.' },
    { x: 520, text: 'His hook came with the coat.' },
    { x: 560, who: 'Guard', at: { x: 1260, y: 300 }, of: 1, text: 'Hey! That’s Harry’s coat!' },
    { x: 690, text: 'Too far to jump. Not too far to reel.' },
    { x: 1560, text: 'A loose stone. Heavy enough for a plate.' },
    { x: 2860, text: 'Rings in the roof. Don’t look down.' },
    { x: 3720, who: 'Guard', at: { x: 3900, y: 375 }, of: 2, text: 'Nobody crosses Harry’s water!' },
    { x: 4060, text: 'His raft. Tied up on the wrong side.' },
    { x: 4300, text: 'Lookouts on the far bank. Reel them in.' },
    { x: 5220, who: 'Guard', at: { x: 5410, y: 150 }, of: 5, text: 'Back in the water, fisherman!' },
    { x: 5820, text: 'Boarded up. Somebody wants to be alone.' },
    { x: 6000, text: 'His powder. That will open it.' },
    { x: 6420, text: 'Smoke. It’s getting dark in here.' },
    { x: 6560, who: 'A voice', at: { x: 6750, y: 290 }, text: 'You walk loud for a fisherman.' },
    { x: 6900, text: 'Shade. I know you’re there.' },
    { x: 6960, who: 'A voice', at: { x: 7270, y: 290 }, text: 'Then you know more than Harry did.' },
    { x: 7100, text: 'Gone again.' },
    { x: 7720, who: 'A voice', at: { x: 8060, y: 215 }, text: 'Parker never looked back either.' },
    { x: 7840, text: 'Leave him out of this.' },
    { x: 8260, who: 'A voice', at: { x: 8000, y: 215 }, text: 'Behind you.' },
    { x: 8380, text: '...Nothing.' },
    { x: 8860, who: 'A voice', at: { x: 9150, y: 215 }, text: 'Closer.' },
    { x: 9060, text: 'Gladly.' },
  ],
  // yk: foes reeled in. cw: crates lost in the water. rp: the barricade torn down.
  events: [
    { on: 'yk', at: 1, lines: [{ text: 'Down here, everything that falls is bait.' }] },
    { on: 'yk', at: 4, lines: [{ text: 'They keep biting.' }] },
    { on: 'cw', at: 1, lines: [{ text: 'Wrong way. Back to the plate, then reel.' }] },
    { on: 'rp', at: 1, lines: [{ text: 'Knock knock.' }] },
  ],
  lessons: [
    { x: 380, title: 'Hook', text: 'Foes, rings, stones: anything in reach lights up. Hook it. 2 second wait here.', keys: ['L'], touch: 'Tap the hook button', show: ['skill2'] },
    { x: 760, title: 'Swing', text: 'Hook a ring to swing up to it. Jump to let go, or hook the next ring.', keys: ['L', 'W'], touch: 'Hook button to hook, up on the left control to let go', show: ['skill2', 'stick', 'pad'] },
    { x: 1650, title: 'Reel', text: 'What you reel lands behind you. Back to the plate, then hook the stone.' },
  ],
  // On the first walk, under the shaft (Dec 10, later; it was the doorway, where Area 9 ended).
  start: { x: 520, y: 345 },
  // Dec 10, later (Adrian): you come in from its ceiling, down the shaft from the Garage's floor grate: you start this high over the start,
  // falling (drownway.js `shaftArt` draws its mouth).
  dropIn: 210,
  goal: { x: 9300, y: 270 },
  end: 9600,
  platforms: [
    // The back door of the workshop, and a rock out in the water: the guard across it is out of reach of a jump, not of the hook.
    { x: 0, y: 345, w: 600 },
    { x: 690, y: 345, w: 110 },
    { x: 1150, y: 345, w: 300, grab: true },
    // Gate 1: one plate, its crate on a shelf too high to climb.
    // Nov 29: each gate's floor runs on past its far post, so the whole gate stands on it (Adrian: they "doesnt even look connected").
    { x: 1540, y: 345, w: 590 },
    // Wider since Dec 18, so the stone and the chest don't stand in each other.
    { x: 1774, y: 120, w: 142, side: true, shelf: true },
    // Where gate 2 stood (Dec 17): two rocks under the great hole in the roof, the far one higher. Mine.
    { x: 2190, y: 345, w: 250 },
    { x: 2520, y: 300, w: 350 },
    // Three rings over the flooded hall, then the guard's floor.
    { x: 3700, y: 420, w: 440, grab: true },
    // The raft crossing, to the lookouts' bank.
    // Short, so a guard reeled off the high ledge's floor above clears it and goes in the water.
    { x: 4700, y: 420, w: 300, grab: true },
    // A ring up to the high ledge and the guard on it (gate 3 and the rock under it went, Dec 17).
    { x: 5160, y: 195, w: 560, grab: true },
    // Down past the barricade to the smoke.
    { x: 5770, y: 270, w: 300 },
    // Dec 18: the first stretch goes with the keg's blast.
    { x: 6060, y: 345, w: 270, sweep: true },
    { x: 6330, y: 345, w: 470 },
    // Shade's dark: a floor, a ring over the water, a step down, a last ring up to the way in.
    { x: 6890, y: 345, w: 440 },
    { x: 7720, y: 270, w: 380, grab: true },
    { x: 8190, y: 345, w: 300 },
    { x: 8790, y: 270, w: 700, grab: true },
  ],
  checks: [
    { x: 1200, y: 345 },
    { x: 1590, y: 345 },
    { x: 2240, y: 345 },
    { x: 3740, y: 420 },
    { x: 4750, y: 420 },
    { x: 5210, y: 195 },
    { x: 5820, y: 270 },
    { x: 6940, y: 345 },
    { x: 7800, y: 270 },
    { x: 8240, y: 345 },
    { x: 8880, y: 270 },
  ],
  traps: [],
};
// Shade's black, from where the canal leaves you (Dec 18; Adrian: the cave, then the water, then her half): her floors only, nothing of the
// cave's. HOOK_ROAD ends at its boarded door; its floors past 6330 are only what shows behind that door.
export const SHORE_ROAD = {
  ...HOOK_ROAD,
  swept: true,
  start: { x: 6500, y: 345 },
  dropIn: 0,
  platforms: HOOK_ROAD.platforms.filter((p) => p.x >= 6330),
  rings: HOOK_ROAD.rings.filter((r) => r.x > 6400),
  props: HOOK_ROAD.props.filter((p) => p.x > 6400),
  foes: [],
  bars: [],
  kegs: undefined,
  volley: undefined,
  gates: [],
  plates: [],
  crates: [],
  rafts: [],
  wrecks: [],
  checks: HOOK_ROAD.checks.filter((c) => c.x > 6400),
  story: HOOK_ROAD.story.filter((s) => s.x >= 6380),
  lessons: [],
  // The area's finds past the door (CHESTS is handed out to HOOK_ROAD after this).
  get chests() {
    return (HOOK_ROAD.chests ?? []).filter((c) => c.x > 6400);
  },
};
HOOK_ROAD.props = HOOK_ROAD.props.filter((p) => p.x < 6400);

// Area 16, Mechanic Cave (Adrian's plan and name, Nov 7; rebuilt Nov 29 from his drawing): played as Shade. Out of her Hush, through the
// candle tunnel to William's back door (the ring lock), then his secret factory under the mountain, a climb in three storeys: right along
// the ground (garage, parts store, his garden cavern, forge, machine shop), up the right stairs, back left (kitchen, drafting loft, the
// bridge over the same garden, turret bench, beam hall), up the left stairs, right again (watch room, lockdown) to his gear lock. Stealth
// with her vanish (5 s unseen, then a real 2 s wait); his machines don't care whether you've vanished. Layout homemap.js, rules
// homerun.js, art homeart.js. Adrian's: the switchback storeys, the garden in the middle with a bridge over it and a little light, stairs
// at both ends, the rooms he really uses, both locks, handmade cameras, dark with real light. Every number, room order, look and line mine.
// Dec 5 (Adrian): the start is her Shroud Hall as you left it (shroud.js), moved left by `hall` so a stretch of her stone fits before
// his vault door: two packs of his dogs to vanish past (Area 16's lesson in her skill). Adrian's: the hall, two packs (sitting and
// sleeping, three looking together; one eating, one guarding), his vault door after them, seen = back to the flag, every dog needs the
// vanish. Mine: every number, the floors' shape, the lessons' words.
const HALL_X = -1700;
const HOME_ROAD = {
  indoor: true,
  name: 'Mechanic Cave',
  map: HUSH,
  arena: HUSH,
  hall: HALL_X,
  dark: true,
  factory: true,
  caveFrom: -640,
  home: { from: 1300, to: 1700 },
  // The tunnel keeps her cave's stone; everything past it is homeart.js's.
  homeFrom: 1e9,
  stealth: true,
  gate: null,
  tip: 'You’re Shade here. Vanish past his dogs and beams. His cameras see through it: keep his things between you and the lens.',
  vaults: HM.VAULTS,
  watch: HM.WATCH,
  // His packs go after his house's dogs, so those keep their looks (the first is Greg). `pose`: sat or stood still, looking where `f`
  // says; `eat`: head in the bowl, sees only what comes close, like a sleeper.
  hounds: [
    ...HM.HOUNDS,
    // The first pack, on the shelf past the hall: two asleep, three sat looking back at the hall's door.
    { x: -170, y: 345, sleep: true, f: 1 },
    { x: -110, y: 345, sleep: true },
    { x: 0, y: 345, pose: 'sit' },
    { x: 45, y: 345, pose: 'stand' },
    { x: 90, y: 345, pose: 'sit' },
    // The second, under the drop: one on guard looking up the way you come, one at his bowl.
    { x: 1230, y: 432, pose: 'stand' },
    { x: 1300, y: 432, eat: true, f: 1 },
  ],
  beams: HM.BEAMS,
  logs: [],
  rollers: [],
  foes: [],
  props: [{ k: 'dish', x: 1334, y: 432 }],
  // Her lanterns on their posts (drownway.js), along her stone.
  lanterns: [[-330, 420], [400, 270], [40, 75], [585, 55], [955, 255], [1450, 432]],
  story: [
    { x: 520 + HALL_X, text: 'Ask who wanted us gone.' },
    { x: 600 + HALL_X, text: 'Then I’ll ask William.' },
    { x: 1560, text: 'A door. Down here. His.' },
    { x: 2160, text: 'A whole factory under the mountain.' },
    { x: 3640, text: 'A garden. Underground.' },
    { x: 6560, y: HM.L2, l: true, text: 'He lives up here.' },
  ],
  // Nov 30 (Adrian): William says nothing on the run, no watching, no remarks.
  events: [],
  lessons: [
    { x: -500, title: 'Vanish', text: 'Press L to vanish. His dogs can’t see you for 5 s, then a 2 s wait. Asleep or awake, pass them unseen.', keys: ['L'], touch: 'Tap the vanish button', show: ['skill2'] },
    { x: 870, title: 'Drop', text: 'Vanish before you drop. The one at the bowl sees only what comes close.', keys: ['L'], touch: 'Tap the vanish button', show: ['skill2'] },
    { x: 1900, title: 'Lock', text: 'Stand at his door and press J to work the lock. No skill opens this one. Only thinking.', keys: ['J'], touch: 'Tap shoot at the door' },
    { x: 2110, title: 'Cameras', text: 'His cameras see through a vanish. Get under his car while it’s up.' },
    { x: 3660, title: 'Cover', text: 'Leaves and steam hide you from his cameras too. His machines don’t care: time them.' },
    { x: 5640, title: 'Levers', text: 'Press J at a lever. This one stops his shop for a few seconds.', keys: ['J'], touch: 'Tap shoot at the lever' },
    { x: 2820, y: HM.L3, title: 'Beams', text: 'Touch a beam while you can be seen and the alarm goes. A dash passes through.', keys: ['Shift'], touch: 'Dash through', show: ['dash'] },
    // Dec 9 (Adrian): Across cut, "useless".
    // Dec 5 (Adrian: the laser run, "the hardest one"). Words mine.
    { x: 4770, y: HM.L3, title: 'Lasers', text: 'His lasers move together. Walk in a gap and keep its pace, or dash through one. A vanish won’t help.', keys: ['Shift'], touch: 'Dash through', show: ['dash'] },
  ],
  start: { x: 480 + HALL_X, y: 420 },
  goal: HM.GOAL,
  end: HM.END,
  left: -320 + HALL_X,
  platforms: [
    // Her Shroud Hall, as you left it: only the right ledge is the way, through the door in the right wall (its sill, drawn with the hall).
    ...MAPS[HUSH].platforms.map((p, n) => ({ ...p, x: p.x + HALL_X, ledge: true, off: n !== 3 })),
    { x: 935 + HALL_X, y: 270, w: 125, ledge: true, zig: true },
    // Out of the door, down; up onto the first pack's shelf; up past them and back left over their heads; up again, then right
    // across the high stones, down the steps to the drop onto the second pack's floor, which runs on into his back hall. `zig`:
    // they double back, so campaign-test walks them in this order. `ash`: her stone in the hall's grey (art.js).
    { x: -600, y: 420, w: 320, zig: true, ash: true },
    { x: -250, y: 345, w: 520, zig: true, ash: true },
    { x: 320, y: 270, w: 100, zig: true, ash: true },
    { x: -60, y: 195, w: 330, zig: true, ash: true },
    { x: -230, y: 120, w: 110, zig: true, ash: true },
    { x: -10, y: 75, w: 210, zig: true, ash: true },
    { x: 290, y: 120, w: 90, zig: true, ash: true },
    { x: 470, y: 55, w: 130, zig: true, ash: true },
    { x: 690, y: 165, w: 80, zig: true, ash: true },
    { x: 830, y: 255, w: 150, zig: true, ash: true },
    // A step under his back hall's floor, so the two don't meet on a ruled line; a hidden ramp under his floor carries you up it (his
    // garden's way, homemap.js).
    { x: 1040, y: 432, w: 460, zig: true, ash: true },
    { x: 1500, y: 432, w: 40, look: 'sill', fac: true, ramp: -12 },
    ...HM.FLOORS,
  ],
  // A flag before each pack, out of their sight.
  checks: [{ x: -540, y: 420 }, { x: 900, y: 255 }, ...HM.CHECKS],
  traps: [],
};

// Area 15, Lantern Row (Adrian's plan, Nov 7; docs/town.md): played as William, with Greg on the skill. Out of his workshop district into a long
// night town on the canals, then up onto the roofs, where masked men come in threes, then a quiet stair to the Hidden Valley's gate.
// Adrian's calls: a calm town with no holes but the canals, bridges, shops below and something else upstairs, vendors who don't trade, few foes;
// rooftops with lots of gaps and masked men (eyes only, pistol, dash, one jump, smart not buffed, at most 3 at once); Kalpe and Mae teased but
// never shown or named; a quiet stair at the end; dark lacquered wood, not red; 3 roof flags; a stack of crates for the climb.
// Adrian, Nov 8 (second pass): about 18k, the town twice as long and full of life (a market, trees, a crowd that reacts), buildings tall enough
// that you don't look like a giant, variety in the houses, all three landmarks, the street going empty at the end, a cherry tree at the end of the
// street, and a Japanese song. My calls: the name, every line, the districts and their order, the shops, the layout and gap sizes, the town's two
// watchmen (gone Dec 16, Adrian), 12 masked men in four groups, and each tease.
// A row of houses side by side: [shop, width, upstairs, storeys above the shop, kind, shut]. kind picks the building (town.js); shut ones are in the
// empty end, their shutters coming down as you come. Each row has one walkway along its first storey, `off` because the street is the way through.
const HOUSE_GAP = 6;
// The street's height along the town (Nov 9, Adrian: "add some elevation"; the heights and places are mine): [x where it starts, y].
// Each change is a stone stair of steps STEP high and WALL_W deep; going up the steps sit before x, going down after it.
// Dec 17 (Adrian: "walking straight doesn't step up, i need to jump", his pick: low steps): steps half as tall, two where there was one,
// and a slope under each stair (`townFlights`) walks you up and down it with no hop. The gate, the stair to the market, the canal stair
// and Inn Row's step moved to make room for the longer stairs (mine, unseen).
const STEP = 19;
// Dec 8 (Adrian): the stretch before the first bridge raised, with a good amount of stairs, then the bridge (stone, his pick after the mud
// was dropped). The heights and where each stair sits are mine: a step up to the Lantern Gate, two up to the market's first row, one to
// the tea row, four down to the canal street.
const TOWN_GROUND = [
  [1030, 420],
  [1626, 382],
  [2010, 306],
  [3120, 268],
  [3780, 420],
  // Inn Row's far end is up a step; the empty end down again.
  [7220, 382],
  [7850, 420],
];
// The steps between two heights: the wall-tops you stand on (x their left edge, top their tread).
const townSteps = () => {
  const steps = [];
  for (let i = 1; i < TOWN_GROUND.length; i++) {
    const [x, y] = TOWN_GROUND[i];
    const was = TOWN_GROUND[i - 1][1];
    const n = Math.abs(was - y) / STEP;
    for (let k = 0; k < n; k++) steps.push(y < was ? { x: x - (n - k) * WALL_W, top: was - STEP * (k + 1) } : { x: x + k * WALL_W, top: was + STEP * k });
  }
  return steps;
};
// The street's height at x, a step's tread on the stairs.
export const townGround = (x) => {
  const s = townSteps().find((o) => x >= o.x && x < o.x + WALL_W);
  return s ? s.top : TOWN_GROUND.findLast(([from]) => x >= from)?.[1] ?? 420;
};
const terrace = (x, list) =>
  list.map(([shop, w, up, floors = 2, kind = 'machiya', shut = false]) => {
    const h = { x, w, shop, up, floors, kind, dy: townGround(x + w / 2) - 420, ...(shut && { shut }) };
    x += w + HOUSE_GAP;
    return h;
  });
// Nov 9 (Adrian: "gaps too, empty spaces, not all buildings"): open lots between the rows. What stands in each lot is town.js's (`LOTS`).
const TOWN_HOUSES = [
  // The Night Market. Past the Lantern Gate a festival lot, then the first row.
  ...terrace(2150, [['noodle', 300, 'laundry', 3], ['fish', 300, 'nets', 2], ['lantern', 300, 'workshop', 4, 'merchant']]),
  // Up a step: sweets and tea, then a garden.
  ...terrace(3150, [['sweets', 280, 'rooms', 3], ['tea', 340, 'screens', 2, 'tea']]),
  // The canal quarter, one house between each pair of canals, back from the banks.
  ...terrace(4120, [['home', 210, 'rooms', 3]]),
  ...terrace(4720, [['blade', 270, 'shutters', 3, 'merchant']]),
  ...terrace(5340, [['fish', 300, 'nets', 2]]),
  // Inn Row: the tallest street in town, and the bathhouse; up a step past a little garden, two more.
  // Nov 15 (Adrian): the first inn and the bathhouse are gone; the outfitter stands in their place, one wide house you can walk into
  // (`shop` below; the inside isn't built yet). Same width, so the tall inn and its climb keep their place.
  // Dec 11 (Adrian): the tall inn is the swordsmith's now, a forge you go into (`SMITHY`); its balcony climb and the chest on its ridge
  // moved into the smithy's hidden loft.
  ...terrace(6050, [['armory', 666, 'armory', 4, 'armory'], ['forge', 380, 'forge', 2, 'smithy']]),
  ...terrace(7230, [['sweets', 260, 'rooms', 3], ['inn', 340, 'balcony', 4, 'inn']]),
  // The empty end: shutters coming down, an empty lot with the cherry in it.
  ...terrace(7910, [['home', 200, 'rooms', 3, 'machiya', true]]),
  ...terrace(8316, [['pottery', 188, 'kiln', 2, 'machiya', true]]),
  // The last building before the roofs is a low storehouse: its walkway is the way up.
  ...terrace(8510, [['kura', 230, 'rooms', 1, 'kura']]),
];
const TOWN_CANALS = [
  [4350, 4550],
  [5000, 5200],
  [5650, 5850],
];
// Dec 17 (Adrian's pick: humped, walk straight over): each bridge 30 past its banks, a slope up from the street, a level crest, a slope
// down (`bridgeFloors`); townground.js draws the deck on the same line. The crest is wide enough for the third bridge's gate tower.
const BRIDGE_UP = 90;
const TOWN_BRIDGES = TOWN_CANALS.map(([a, b]) => ({ x0: a - 30, x1: b + 30, y: 376, up: BRIDGE_UP }));
const bridgeFloors = () =>
  TOWN_BRIDGES.flatMap(({ x0, x1, y }) => [
    { x: x0, y: 420, w: BRIDGE_UP, ramp: y - 420, bridge: true, flight: true },
    { x: x0 + BRIDGE_UP, y, w: x1 - x0 - 2 * BRIDGE_UP, bridge: true, ease: true },
    { x: x1 - BRIDGE_UP, y, w: BRIDGE_UP, ramp: 420 - y, bridge: true, flight: true },
  ]);
// What each stretch of the street is (town.js dresses each its own way).
const TOWN_DISTRICTS = [
  { k: 'yard', from: 1030, to: 1800 },
  { k: 'market', from: 1800, to: 3990 },
  { k: 'canal', from: 3990, to: 6010 },
  { k: 'inn', from: 6010, to: 7790 },
  { k: 'empty', from: 7790, to: 8740 },
];
// The first storey's walkway is 110 over the street (a double jump), the storehouse's 75.
const WALK_Y = 310;
const LOW_WALK_Y = 345;
// One walkway per row of houses, the length of its first storey.
const townWalks = () => {
  const rows = [];
  for (const h of TOWN_HOUSES) {
    const last = rows.at(-1);
    const y = (h.kind === 'kura' ? LOW_WALK_Y : WALK_Y) + h.dy;
    if (last && last.y === y && h.x - (last.x + last.w) <= HOUSE_GAP + 24) last.w = h.x + h.w - 12 - last.x;
    else rows.push({ x: h.x + 12, y, w: h.w - 24, walk: true, off: true });
  }
  // The climb's walkway is on the way through: crates on it, the first roof just above.
  rows.at(-1).off = false;
  return rows;
};
// The street between the stairs, cut by the bridges. Going up, a stretch ends where its steps start and the next starts on the top step
// (its own height); going down, the stretch ends on its top step and the next starts past them. `ease` (sim.js): a stair's slope or a
// bridge's takes you off it with no pop.
const townStreets = () => {
  const out = [];
  const steps = (i) => (i > 0 && i < TOWN_GROUND.length ? Math.abs(TOWN_GROUND[i][1] - TOWN_GROUND[i - 1][1]) / STEP : 0);
  TOWN_GROUND.forEach(([x, y], i) => {
    const next = TOWN_GROUND[i + 1];
    let a = !i ? x : y > TOWN_GROUND[i - 1][1] ? x + steps(i) * WALL_W : x - WALL_W;
    const b = !next ? 8740 : next[1] < y ? next[0] - steps(i + 1) * WALL_W : next[0] + WALL_W;
    for (const B of TOWN_BRIDGES) {
      if (B.x0 > a && B.x1 < b) {
        out.push({ x: a, y, w: B.x0 - a, street: true, ease: true });
        a = B.x1;
      }
    }
    out.push({ x: a, y, w: b - a, street: true, ease: true });
  });
  return out;
};
// The slope under each stair: from half a tread before its foot to its top step, so your feet keep within half a step of the treads.
const townFlights = () =>
  TOWN_GROUND.slice(1).map(([x, y], j) => {
    const was = TOWN_GROUND[j][1];
    const n = Math.abs(was - y) / STEP;
    return { x: y < was ? x - (n + 0.5) * WALL_W : x + WALL_W, y: was, w: (n - 0.5) * WALL_W, ramp: y - was, flight: true };
  });
// The swordsmith's (Dec 11, Adrian: the tall inn made a blacksmith's you go into, something entertaining inside; his picks: you strike
// with the master, gear levels for it, a hidden upper floor with a wardrobe piece and coins that only explorers find, the bellows and
// chimney breathing on the street). The room is far left of the town like the outfitter's (smithy.js draws it). Spots from its left,
// floor 0: the door, the shrine shelf, the box bellows and his apprentice at them, the hearth, where you stand to strike, the anvil sunk
// low, the master on his heels beside it, the quench trough, the blade rack. Dec 11, later (Adrian: no second floor; the chest on top of a
// cabinet you jump up to): the tall iron-bound cabinet in the right corner (`cabinet`), a double jump off the floor, the chests on it.
// Every place and size mine, unseen.
export const SMITHY = {
  x: -6200, w: 800, ceil: 240, door: 70, shrine: 128, bellows: 170, boy: 236, hearth: 310, striker: 378, anvil: 420, master: 462, trough: 552,
  cabinet: { x: 680, y: 292, w: 74 },
};
// The smithy's front door on the street, in the house's right bay.
const SMITHY_HOUSE = TOWN_HOUSES.find((h) => h.kind === 'smithy');
const SMITHY_DOOR = SMITHY_HOUSE.x + Math.round(SMITHY_HOUSE.w * 0.78);
// Dec 12 (Adrian's pick, "Over the balconies"; the plan and numbers mine, unseen): the third bridge's gate is shut for the night, a cart
// jammed against it. Its watch tower is a wall from the deck to `top`, too tall for a double jump off the street or the fish house's
// walkway (310). The way over is a U-turn: up onto that walkway, back left along it to the drying deck on the house's gable (`dry`), up
// onto its roof ridge, right along it, down onto the tower's lookout and across the lantern cord to the outfitter.
// towngate.js draws all of it; the ridge is the roof town.js already draws.
export const GATE = { x: 5735, deck: 376, top: 130, w: 76, dry: { x: 5262, y: 200, w: 110 }, ridge: { x: 5372, y: 80, w: 250 }, cord: { x: 5788, w: 262 } };
const GATE_CLIMB = [
  { ...GATE.dry, off: true },
  { ...GATE.ridge, off: true },
  { x: GATE.x + 15 - GATE.w / 2, y: GATE.top, w: GATE.w, off: true },
  { x: GATE.cord.x, y: GATE.top, w: GATE.cord.w, off: true },
];
// The stair up to the valley's gate: terraces 50 apart.
const TOWN_STAIR = [
  { x: 12780, y: 420, w: 330, stair: true, ease: true },
  { x: 13110, y: 370, w: 200, stair: true, ease: true },
  { x: 13310, y: 320, w: 200, stair: true, ease: true },
  { x: 13510, y: 270, w: 560, stair: true, ease: true },
];
// Adrian, Nov 13: its steps were only painted, so you walked under a terrace into the water. Each rise is steps of STAIR_STEP, one
// wall wide, the last one the terrace's own face; townground.js draws them from the same numbers (Dec 11, in the town's stone).
// Dec 17 (Adrian: every stair walkable): three low steps a rise, not two, and a slope under them (`stairFlights`) instead of walls.
const STAIR_STEP = 50 / 3;
// Dec 12 (Adrian: "fix all of it", the roofs must not run plain left to right): the fire tower's roof. Its firewall (three risers, top 72)
// stopped the run at the roof's end; the way over was back to the fire tower, up its three landings, along the drying deck on its posts and
// over the wall. Mine, unseen. Dec 17 (Adrian: every stair walkable, the firewall too): the wall is one storey (`top`), low steps up its
// left face (`step` high, a slope under them), its top a floor; the next roof is a jump off it. The tower and the deck are the high way.
export const FIRE = { roof: 11260, x: 11360, w: 70, lands: [230, 160, 100], hoshi: { x: 11470, w: 230, y: 100 }, wall: 11720, top: 224, step: 19, bell: [11395, 62] };
const FIRE_STEPS = (300 - FIRE.top) / FIRE.step;
const FIRE_WALL = [
  { x: FIRE.wall - (FIRE_STEPS - 0.5) * WALL_W, y: 300, w: (FIRE_STEPS - 0.5) * WALL_W, ramp: FIRE.top - 300, flight: true },
  { x: FIRE.wall, y: FIRE.top, w: WALL_W, ease: true, tw: true },
];
const FIRE_CLIMB = [
  ...FIRE.lands.map((y) => ({ x: FIRE.x, y, w: FIRE.w, tw: true, tower: true })),
  { x: FIRE.hoshi.x, y: FIRE.hoshi.y, w: FIRE.hoshi.w, tw: true, hoshi: true },
];
// The slope under each rise: from half a tread before its first step to the terrace's edge.
const stairFlights = () =>
  TOWN_STAIR.slice(1).map((pl, i) => {
    const below = TOWN_STAIR[i].y;
    const n = Math.round((below - pl.y) / STAIR_STEP);
    return { x: pl.x - (n - 0.5) * WALL_W, y: below, w: (n - 0.5) * WALL_W, ramp: pl.y - below, flight: true };
  });
// Lantern Row's festival night (Dec 16, festival.js). gallery: its counter (`mark`, the stall in town.js stands there), its chalkboard of names (`names`), the stretch of
// street ahead where targets drop (`range`), their heights over the street (a standing shot, a jump, a double jump), seconds, the score
// that pays `coins` once. (The shrine down the market came out Dec 17, Adrian: "I don't want it".) cords: festival lanterns on ropes over the roofs where the masked men come (`y` the roof's top,
// the lanterns `drop` under the rope); never over a flag.
export const FEST = {
  gallery: { mark: 7480, names: 7304, range: [7600, 7780], rows: [20, 78, 140], secs: 24, prize: 30, coins: 60 },
  cords: [
    { x0: 8830, x1: 9070, y: 270, drop: 84, n: 4 },
    { x0: 9310, x1: 9530, y: 270, drop: 84, n: 3 },
    { x0: 10160, x1: 10400, y: 195, drop: 84, n: 4 },
    { x0: 12395, x1: 12545, y: 270, drop: 84, n: 3 },
  ],
};
const TOWN_ROAD = {
  name: 'Lantern Row',
  // The canals are Mae's dark pond water: the same water, and the same splash, as the Five Eaves at the end of the valley road.
  map: EAVES,
  // It opens in the Mech Bay, where you beat him: you stand where the mech went down, and leave by the shutter on the right rack.
  arena: MECH_BAY,
  exit: { x: 895, y: 345, gate: 'shutter' },
  // Adrian, Nov 9: the bay is on the summit, so there's no walking out into the town. Behind the shutter a lift cage; J takes it down (lift.js
  // plays the ride, Harrow on the radio) and you step out at its foot in the yard. `walls`: one at the bay's end, one behind the foot, so you
  // can't walk from one to the other. `left`: past the bay the camera never looks left of the cliff the lift comes down.
  lift: { x: 895, y: 345, foot: { x: 1190, y: 420 }, walls: [1000, 1130], left: 1110 },
  // Nov 15 (Adrian): the outfitter's door; J there goes inside. The inside (`room`) is far left of the town, so its lines and foes never
  // reach it: the door moves you there (`inside`) and back. `counter`: where you stand to talk to Jen (outfit.js draws the room and her).
  // tagUp (Dec 12): its J tag in the lit doorway, not on the gable's crest under the eave.
  // Dec 11: two doors now (`shops`, `pickShop`): the outfitter's, and the swordsmith's (`SMITHY`): `smith`, where J at the master opens
  // the forge panel; `anvil`, where you stand to strike with him (smithy.js plays it).
  shops: [
    { x: 6383, y: 420, tagUp: 30, room: { x: -4000, w: 1100 }, inside: -3890, counter: -3280 },
    { x: SMITHY_DOOR, y: 420, room: { x: SMITHY.x, w: SMITHY.w, y: 420 }, inside: SMITHY.x + SMITHY.door, smithy: true, smith: SMITHY.x + SMITHY.master + 52, anvil: SMITHY.x + SMITHY.striker },
  ],
  town: { from: 1030, roofs: 8740, stair: 12780, houses: TOWN_HOUSES, canals: TOWN_CANALS, bridges: TOWN_BRIDGES, districts: TOWN_DISTRICTS, steps: townSteps() },
  // The bridge gate's tower (`GATE`): one wall `h` tall. (The town's steps were walls you hopped till Dec 17; now slopes, `flight`.)
  risers: [{ x: GATE.x, y: GATE.deck, h: GATE.deck - GATE.top }],
  gate: 'valley',
  tip: 'You’re William here. The skill calls Greg. Mind the canals.',
  // Masked men on the roofs: at most 3 at once, a group of 3 let loose at each x in `groups`. Past `to` the last of them are gone.
  masked: { from: 8740, to: 12740, groups: [8750, 9730, 11080, 12220], each: 3 },
  // Dec 12 (mine): the fire tower over the roofs, its bell, its drying deck and its firewall (`FIRE`).
  fire: FIRE,
  // Dec 16 (Adrian's pick A, "Festival night"; every place and number mine, unseen): festival.js runs it, festart.js draws it.
  fest: FEST,
  // Dec 12 (Adrian's pick): the third bridge's gate and the way over it (`GATE`, towngate.js).
  bridgeGate: GATE,
  // Kalpe and Mae, never named (Adrian: mysterious, not obvious, and they keep away from you). Only drawn, except that the masked men stop and look
  // while one is showing. show: where it's first drawn. x: where it goes (or, for the moon, when it crosses). still: no reaction, it's just there.
  teases: [
    { k: 'decoy', show: 9350, x: 10010, at: { x: 10310, y: 195 } },
    { k: 'moon', x: 10770 },
    { k: 'star', still: true, show: 10850, x: 99999, at: { x: 11600, y: 300 } },
    { k: 'brolly', show: 12150, x: 12400, at: { x: 12500, y: 270 } },
  ],
  logs: [],
  rollers: [],
  // Dec 16 (Adrian): no watchmen. The street has no foes; the masked men on the roofs are the fight.
  foes: [],
  // Standing at the shop fronts, on the street. They know Greg's collar on your belt, so they talk to you as his friend (Adrian, Nov 8: you look like yourself now, they notice the gear).
  vendors: [
    { k: 'noodle', x: 2300, y: 420 },
    { k: 'fish', x: 2600, y: 420 },
    { k: 'kid', x: 2690, y: 420 },
    { k: 'lantern', x: 2920, y: 420 },
    { k: 'sweets', x: 3280, y: 420 },
    { k: 'tea', x: 3590, y: 420 },
    { k: 'lantern', x: 4130, y: 420 },
    { k: 'blade', x: 4790, y: 420 },
    { k: 'bath', x: 6560, y: 420 },
  ],
  props: [
    // The shutter you leave the bay by, standing where it rose.
    { k: 'shutter', x: 895, y: 345 },
    // The lift cage waiting in the shutter's doorway, and where it comes down: a steel tower against the cliff, in his yard.
    { k: 'liftcage', x: 895, y: 345 },
    { k: 'liftfoot', x: 1190, y: 420 },
    // His scrap yard, past the lift. Dec 12: grouped unevenly and at different depths in the back half (`z`, art.js), they stood 70
    // apart on one line, a row.
    { k: 'crates', x: 1290, y: 420, z: 13 },
    { k: 'drum', x: 1342, y: 420, z: 6 },
    { k: 'gearpile', x: 1432, y: 420, z: 9 },
    { k: 'lamp', x: 1500, y: 420, z: 12 },
    // Town things: stone lanterns, carts, barrels, the two cups.
    { k: 'toro', x: 1535, y: 420, z: 5 },
    { k: 'cart', x: 2100, y: 420 },
    { k: 'cups', x: 3700, y: 420 },
    { k: 'barrels', x: 4260, y: 420 },
    { k: 'toro', x: 5256, y: 420 },
    { k: 'barrels', x: 8450, y: 420 },
    // The climb: crates stacked on the storehouse's walkway, under the first roof.
    { k: 'climb', x: 8700, y: 345 },
    // A post on a roof, with a throwing star in it and nobody near.
    { k: 'post', x: 11600, y: 300 },
    // The stair's lanterns and pines are townroofs.js's own (Dec 11): three kinds, lit one by one as you climb.
  ],
  // `mine` marks the lines added on Nov 8 for the new districts: suggestions, Adrian writes the final ones.
  story: [
    // His last words, then the list.
    { x: 520, text: 'Go home, he said.' },
    // Said as Greg runs off out of the lift (moved Nov 9; the words are his).
    { x: 1190, text: 'Greg knows the way.' },
    { x: 1320, text: 'Five names left.' },
    { x: 1400, text: 'A town. Lit, at this hour.' },
    { x: 1820, text: 'He lit this gate too.', mine: true },
    { x: 2200, who: 'Noodle seller', at: { x: 2300, y: 340 }, text: 'That’s Greg’s collar. Where’s William?' },
    { x: 2340, text: 'They know the dog. Not me.' },
    { x: 2510, who: 'Fishmonger', at: { x: 2600, y: 340 }, text: 'One for Greg. On the house.' },
    { x: 2830, who: 'Lantern maker', at: { x: 2920, y: 340 }, text: 'His lamps still burn. Thirty years.' },
    { x: 2960, text: 'He lit this town.' },
    { x: 3490, who: 'Tea seller', at: { x: 3590, y: 340 }, text: 'His friends left an hour ago.' },
    { x: 3660, text: 'Two cups. Still warm.' },
    { x: 4030, who: 'Lantern maker', at: { x: 4130, y: 340 }, text: 'Valley road’s shut at night. Mind the water.' },
    { x: 4700, who: 'Blade polisher', at: { x: 4790, y: 340 }, text: 'Nobody goes up the valley after dark.' },
    { x: 5590, text: 'The bridge gate. Barred for the night.', mine: true },
    { x: 6470, who: 'Outfitter', at: { x: 6560, y: 340 }, text: 'Roofs are loud tonight.' },
    // Dec 16: Tora at the gallery's counter (festival.js).
    { x: 7380, who: 'Gallery keeper', at: { x: 7480, y: 340 }, text: 'Hit the gold ones and the prize is yours.', mine: true },
    { x: 7850, text: 'Shutters. All at once.', mine: true },
    { x: 8230, text: 'They knew before I did.', mine: true },
    { x: 8470, text: 'Up, then.' },
    { x: 8830, text: 'Masks.' },
    { x: 9450, text: 'Someone on the far roof.' },
    { x: 10050, text: 'Smoke. It was never there.' },
    { x: 10830, text: 'Something crossed the moon.' },
    { x: 11480, text: 'Not their kind of star.' },
    { x: 12420, text: 'Gone again.' },
    { x: 12850, text: 'They weren’t trying to stop me.' },
    { x: 13200, text: 'They were keeping me from someone.' },
    { x: 13650, text: 'The valley.' },
  ],
  // gd: times you called Greg. md: masked men down.
  events: [
    { on: 'gd', at: 1, lines: [{ text: 'Go on, Greg.' }] },
    { on: 'md', at: 3, lines: [{ text: 'They don’t scream.' }] },
    { on: 'md', at: 12, lines: [{ text: 'That’s all of them. For now.' }] },
  ],
  // bodySpot of the Mech Bay: where he went down.
  start: { x: 480, y: 420 },
  goal: { x: 13830, y: 270 },
  end: 14070,
  platforms: [
    // The Mech Bay, as you left it: the floor he went down on and the right rack with the shutter are the way out.
    ...BAY_OLD.map((p, n) => ({ ...p, ledge: true, off: n !== 0 && n !== 2 })),
    // The outfitter's floor, inside (`shop.room`): reached only through its door, drawn by outfit.js.
    { x: -4000, y: 420, w: 1100, room: true, off: true },
    // His yard and the town's street at its heights (`TOWN_GROUND`), broken only by the canals and joined by stone steps (`risers`).
    // It's drawn in tiles, so its length costs nothing.
    ...townStreets(),
    ...townFlights(),
    // The swordsmith's room (`SMITHY`): its floor, then the way up to the loft in its dark corner, all drawn by smithy.js.
    { x: SMITHY.x, y: 420, w: SMITHY.w, room: true, off: true },
    { ...SMITHY.cabinet, x: SMITHY.x + SMITHY.cabinet.x, off: true },
    ...GATE_CLIMB,
    // Three canals, three bridges, each humped: walk up onto the crest, then down the far side (Dec 17).
    ...bridgeFloors(),
    // The walkways along the first storeys. Only the last is on the way: it takes you up.
    ...townWalks(),
    // Adrian, Nov 13: the crates on the storehouse's walkway are steps (their tops, from `paintClimb`), up onto its roof (town.js `KURA_TOP`,
    // the ridge 30 over it). Not drawn as floors: the crates and the roof are already in the picture.
    { x: 8662, y: 310, w: 72, crate: true, off: true },
    { x: 8680, y: 275, w: 34, crate: true, off: true },
    { x: 8694, y: 245, w: 30, crate: true, off: true },
    { x: 8520, y: 226, w: 212, crate: true, off: true },
    // The roofs, over the lower town. Small gaps a single jump clears; the wide ones cost a masked man his dash.
    // Adrian, Nov 13: where the second and third groups drop in, the roofs ahead stand higher with wider gaps, as for the first group, so a man
    // shot off the roof you share goes under the next one and down, not onto it.
    { x: 8740, y: 270, w: 430, roof: true },
    { x: 9270, y: 270, w: 300, roof: true },
    { x: 9680, y: 195, w: 260, roof: true },
    { x: 10100, y: 195, w: 340, roof: true },
    { x: 10590, y: 120, w: 300, roof: true },
    // Dec 12 (mine): a low drying roof with the third flag, then the fire tower's roof (`FIRE`): its firewall stops you, the tower and
    // the drying deck take you over it onto the high roof past it (`tw`: walked its own way in campaign-test).
    { x: 10980, y: 345, w: 200, roof: true },
    { x: FIRE.roof, y: 300, w: FIRE.wall + WALL_W - FIRE.roof, roof: true, fire: true, ease: true },
    ...FIRE_CLIMB,
    ...FIRE_WALL,
    { x: 11850, y: 100, w: 170, roof: true, tw: true },
    { x: 12090, y: 195, w: 200, roof: true },
    { x: 12380, y: 270, w: 180, roof: true },
    { x: 12620, y: 345, w: 160, roof: true },
    // Down to the street and up the stair to the valley's gate (its steps are `risers`).
    ...TOWN_STAIR,
    ...stairFlights(),
  ],
  // One in the town before the canals, one on the storehouse before the climb (Adrian, Nov 13), then Adrian's three on the roofs.
  checks: [
    { x: 4130, y: 420 },
    { x: 8550, y: 345 },
    { x: 9730, y: 195 },
    { x: 11080, y: 345 },
    { x: 12220, y: 195 },
  ],
  traps: [],
};

// Everyone and everything on the street stands at its height there (`TOWN_GROUND`): written at 420, raised here.
TOWN_ROAD.shop = TOWN_ROAD.shops[0];
for (const o of [...TOWN_ROAD.vendors, ...TOWN_ROAD.props]) if (o.y === 420 && o.x < TOWN_ROAD.town.roofs) o.y = townGround(o.x);
for (const l of TOWN_ROAD.story) if (l.at && l.at.y === 340 && l.at.x < TOWN_ROAD.town.roofs) l.at.y = townGround(l.at.x) - 80;

// Area 20, the Lantern Basin (Dec 7, Adrian: "lets go build it", the poster's plan A). TOWN_ROAD above is the old Lantern Row, kept,
// unhooked. Layout in basinmap.js, art in basin.js. The Mech Bay and its lift as before; the lift sets you down at the town's far left,
// by the boatwright's hall. His: the plan, the lift's place, the old lines (his words, moved to where they fit). Mine: the order the lines
// come in along the way up, the two watchmen's spots, the masked men's three groups, the teases' spots.
const bs = (x, y) => ({ x: BS.gx(x), y: BS.gy(y) });
export const BASIN_ROAD = {
  name: 'Lantern Row',
  basin: true,
  hub: true,
  map: EAVES,
  arena: MECH_BAY,
  exit: { x: 895, y: 345, gate: 'shutter' },
  lift: { x: 895, y: 345, foot: BS.LIFT_FOOT, walls: [1000, BS.gx(-4330)], left: BS.LEFT },
  shop: { x: BS.gx(1186), y: BS.gy(240), room: { x: -4000, w: 1100 }, inside: -3890, counter: -3280 },
  gate: null,
  tip: TOWN_ROAD.tip,
  masked: { from: BS.MASK_ZONE.from, to: BS.MASK_ZONE.to, top: BS.MASK_ZONE.top, groups: [BS.gx(800), BS.gx(1700), BS.gx(2480)], each: 2 },
  teases: [
    { k: 'decoy', show: BS.gx(1500), x: BS.gx(2100), at: bs(2560, -180) },
    { k: 'moon', x: BS.gx(2300) },
    { k: 'star', still: true, show: BS.gx(2300), x: 99999, at: bs(3080, -188) },
    { k: 'brolly', show: BS.gx(3200), x: BS.gx(3620), at: bs(4000, -700) },
  ],
  logs: [],
  rollers: [],
  // Dec 16 (Adrian): no watchmen, here too.
  foes: [],
  vendors: [],
  props: [
    { k: 'shutter', x: 895, y: 345 },
    { k: 'liftcage', x: 895, y: 345 },
    { k: 'post', ...bs(3080, -188) },
  ],
  // The main way only (lift, Funaya Row, the plaza, the switchback, the roofs, the headland): lines come in order, and the side ways are
  // there to be found. y: on that floor (the way up passes over the ways below).
  story: [
    { x: 520, text: 'Go home, he said.' },
    { x: BS.gx(-4100), text: 'Greg knows the way.' },
    { x: BS.gx(-3700), text: 'A town. Lit, at this hour.' },
    { x: BS.gx(-2700), y: BS.gy(360), who: 'Fishmonger', at: bs(-2620, 280), text: 'One for Greg. On the house.' },
    { x: BS.gx(-1300), y: BS.gy(320), who: 'Noodle seller', at: bs(-1180, 240), text: 'That’s Greg’s collar. Where’s William?' },
    { x: BS.gx(-1100), y: BS.gy(320), text: 'They know the dog. Not me.' },
    { x: BS.gx(-800), y: BS.gy(320), who: 'Lantern maker', at: bs(-860, 240), text: 'His lamps still burn. Thirty years.' },
    { x: BS.gx(-560), y: BS.gy(280), text: 'He lit this town.' },
    { x: BS.gx(-200), y: BS.gy(280), who: 'Tea seller', at: bs(-560, 200), text: 'His friends left an hour ago.' },
    { x: BS.gx(60), y: BS.gy(280), text: 'Two cups. Still warm.' },
    { x: BS.gx(300), y: BS.gy(280), who: 'Outfitter', at: bs(430, 200), text: 'Roofs are loud tonight.' },
    { x: BS.gx(300), y: BS.gy(190), l: true, text: 'Up, then.' },
    { x: BS.gx(400), y: BS.gy(10), l: true, who: 'Monk', at: bs(330, -70), text: 'Greg. Without him. Bad sign.' },
    { x: BS.gx(830), y: BS.gy(-16), text: 'Masks.' },
    { x: BS.gx(1440), y: BS.gy(-192), text: 'Someone on the far roof.' },
    { x: BS.gx(2120), y: BS.gy(-298), text: 'Smoke. It was never there.' },
    { x: BS.gx(2540), y: BS.gy(-180), text: 'Something crossed the moon.' },
    { x: BS.gx(3000), y: BS.gy(-188), text: 'Not their kind of star.' },
    { x: BS.gx(3500), y: BS.gy(-330), text: 'Gone again.' },
    { x: BS.gx(3300), y: BS.gy(-570), l: true, text: 'They weren’t trying to stop me.' },
    { x: BS.gx(3700), y: BS.gy(-700), text: 'They were keeping me from someone.' },
    { x: BS.gx(4320), y: BS.gy(-705), text: 'The valley.' },
  ],
  events: TOWN_ROAD.events,
  start: { x: 480, y: 420 },
  goal: BS.GOAL,
  end: BS.END,
  platforms: [
    ...BAY_OLD.map((p, n) => ({ ...p, ledge: true, off: n !== 0 && n !== 2 })),
    { x: -4000, y: 420, w: 1100, room: true, off: true },
    ...BS.PLATFORMS,
  ],
  checks: BS.FLAGS,
  traps: [],
};

// Area 14, part 1 (Adrian, Nov 8; docs/search.md): the shutter is locked from outside, so out through the hatch in his workshop's end wall,
// over the roofs of his works, down to the bridge he crossed, broken behind him, then the foundry's ore cableway, over the foundry's roof
// and in through a skylight. Your own gear (no road lock: he hasn't been absorbed), machines only.
// Adrian's (Nov 8): rooftops instead of the rock, steam that launches you, sagging tin, a conveyor belt, planks that snap behind you,
// the cloud sea below instead of lava, and the skylight breaking under you before the film. Mine, unconfirmed: the layout, every
// number, line and look.
// blasts: each blows on its own clock (`every` steps, offset `at`): `warn` steps of warning, then `on` steps that throw whoever stands in it
// (`w` either side, up to 120 over the floor) by `push`. `vent`s are roof vents that throw you straight up (the way onto the high roof);
// `stack`, `chute` and `flare` throw you back the way you came.
// gusts: wind off the foundry in pulses, `warn` steps of rope flutter, then `on` steps drifting you `drift` a step back the way you came.
// Floors: `tin` and `plank` floors are `crumble` floors that give way under you and come back (`MEND_STEPS`); `belt` floors carry whoever
// stands on them `belt` a step; `glass` is the foundry's glass roof (scenery), `sky` the skylight you break.
// Kept, unhooked since Dec 7 (Adrian: a full redo of Area 18); its art is still in art.js (`search`).
export const SEARCH_OLD = {
  name: 'Hookyard',
  map: WORKBENCH,
  arena: WORKBENCH,
  // Where its floors turn from his works to the bridge's landing, to the cableway, and where the foundry begins (art.js).
  search: { quay: 3392, bridge: 5830, foundry: 7440 },
  gate: null,
  drop: true,
  // The skylight: a stamp at DROP_HOP, then it cracks under you and goes at `dropShake`.
  dropShake: 46,
  // A wall nobody sees just past the skylight, far out of reach: a dash or stacked walls can't carry you over the glass (Adrian, Nov 13).
  blocks: [9468],
  tip: 'Your own gear here. Stand on a roof vent when it blows. Tin and old planks won’t hold you long.',
  blasts: [
    { k: 'vent', x: 1180, y: 195, w: 20, every: 90, at: 0, warn: 30, on: 10, push: [0.6, -20] },
    { k: 'vent', x: 1975, y: 345, w: 20, every: 90, at: 45, warn: 30, on: 10, push: [0.8, -20] },
    { k: 'stack', x: 2480, y: 195, w: 26, every: 120, at: 60, warn: 30, on: 18, push: [-9, -11] },
    { k: 'chute', x: 6792, y: 195, w: 30, every: 96, at: 0, warn: 24, on: 18, push: [-7, -5] },
    { k: 'chute', x: 6932, y: 195, w: 30, every: 96, at: 48, warn: 24, on: 18, push: [-7, -5] },
    { k: 'flare', x: 7660, y: 120, w: 28, every: 110, at: 20, warn: 30, on: 18, push: [-9, -10] },
    { k: 'flare', x: 8120, y: 195, w: 28, every: 110, at: 75, warn: 30, on: 18, push: [-9, -10] },
    { k: 'flare', x: 8990, y: 195, w: 28, every: 110, at: 40, warn: 30, on: 18, push: [-9, -10] },
  ],
  gusts: { from: 3600, to: 5880, every: 150, warn: 30, on: 45, drift: 2.4 },
  logs: [],
  rollers: [],
  foes: [],
  props: [
    // Greg's chewed rope toy, mid-bridge, where he looked back.
    { k: 'gregtoy', x: 4700, y: 420 },
  ],
  story: [
    { x: 380, text: 'Locked from outside.' },
    { x: 860, text: 'There’s always a roof.' },
    { x: 1880, text: 'Up, then.' },
    { x: 3480, text: 'One boot drags.' },
    { x: 4560, text: 'He wrecked it behind him.' },
    { x: 5640, text: 'The rest is gone. The cable, then.' },
    { x: 7260, text: 'He locked the door.' },
    { x: 9300, text: 'Not the roof.' },
  ],
  events: [],
  start: { x: 425, y: 420 },
  goal: { x: 9420, y: 195 },
  end: 9740,
  platforms: [
    // His workshop as the fight left it: the bench, then up the crates. The crane walkway is a dead end now.
    // Dec 5: the fight's narrower layout; the flask stack that stepped up to the roof is gone, so the walkway's end is the way across.
    ...MAPS[WORKBENCH].platforms.map((p, n) => ({ ...p, ledge: true, off: ![0, 4, 6].includes(n) })),
    // His works, out through the hatch: the workshop's flat roof (a vent to learn on), the shop, then down into the light well.
    { x: 960, y: 195, w: 420 },
    { x: 1440, y: 270, w: 320 },
    { x: 1830, y: 345, w: 180 },
    // The high roof: only the well's vent throws you that high. Its tin gives way; under it, the yard, and back round to the vent.
    { x: 2010, y: 120, w: 100, tin: true, crumble: true, lift: true },
    { x: 2110, y: 120, w: 100, tin: true, crumble: true },
    { x: 2210, y: 120, w: 110, tin: true, crumble: true },
    { x: 2010, y: 420, w: 380, side: true, yard: true },
    // The boiler house (a stack on it), then his ore belts down to the bridge: one carries you on, the next runs back at you.
    { x: 2390, y: 195, w: 200 },
    { x: 2660, y: 270, w: 360, belt: 2.4 },
    { x: 3080, y: 345, w: 300, belt: -2.4 },
    // The landing outside his shutter, where the bridge is tied on. It runs under the whole bridgehouse.
    { x: 3392, y: 420, w: 428 },
    // The bridge, planks missing. Past the middle the planks are rotten and snap behind you. Its far third hangs torn into the canyon.
    { x: 3820, y: 420, w: 320, plank: true },
    { x: 4210, y: 420, w: 180, plank: true },
    { x: 4470, y: 420, w: 300, plank: true },
    { x: 4850, y: 420, w: 160, plank: true },
    ...[0, 1, 2, 3, 4, 5].map((k) => ({ x: 5080 + k * 70, y: 420, w: 70, plank: true, crumble: true })),
    { x: 5600, y: 420, w: 220, plank: true },
    // The ore buckets, hanging still, climbing to the winch house.
    { x: 5890, y: 345, w: 64, bucket: true },
    { x: 6040, y: 345, w: 64, bucket: true },
    { x: 6170, y: 270, w: 64, bucket: true },
    { x: 6310, y: 270, w: 64, bucket: true },
    { x: 6450, y: 270, w: 90, bucket: true },
    { x: 6620, y: 270, w: 64, bucket: true },
    { x: 6760, y: 195, w: 64, bucket: true },
    { x: 6900, y: 195, w: 64, bucket: true },
    { x: 7040, y: 195, w: 64, bucket: true },
    { x: 7180, y: 195, w: 240 },
    // The foundry roof: the chimneys' ridge, the long glass over the hall where you see him, the last chimney, and the skylight over the bay.
    { x: 7500, y: 120, w: 320 },
    { x: 7900, y: 195, w: 300 },
    { x: 8270, y: 270, w: 290, glass: true },
    { x: 8630, y: 195, w: 200 },
    { x: 8900, y: 195, w: 180 },
    { x: 9150, y: 195, w: 230 },
    { x: 9380, y: 195, w: 80, sky: true },
    { x: 9460, y: 195, w: 280 },
  ],
  // The light well, the landing, mid-bridge, the widest bucket, the winch house.
  checks: [
    { x: 1860, y: 345 },
    { x: 3740, y: 420 },
    { x: 4620, y: 420 },
    { x: 6495, y: 270 },
    { x: 7230, y: 195 },
  ],
  traps: [],
};

// Area 18's Drive Room (Dec 8; docs/area18.md), the store bay's part 1 (`then`): out of the coal chute film's landing (ductrun.js) on the
// deck. Adrian's: "The Crane" (no standing on gears, hands-on like the trolley); Dec 8, latest, his: one crate and two control platforms;
// hang the crate in mid-gap, jump on it and across, take the crane again from the far platform, move it on and the same to the way out,
// far right and high. No soldiers. Mine, unseen: every number, the live cable in the first gap, the loading door (driverun.js).
// Dec 9 (Adrian): the Sorting Line goes on through its torn end wall into the Hangar (drivemap.js HANG), Chapter 2's arena; no hatch.
// Three of Parcademy's soldiers there (mine: who stands where), a coin chest at the runway's end. Dec 9, later (Adrian): an arena, his
// pick "Hung freight" (drivemap.js): across it, out of the mouth onto the runway, up the crane tower, back left along the crane's bridge
// over the arena, a jump onto the raised tool loft, the way on (its elevator door to come; for now it ends the road). One flag, the way
// in. Every soldier has a fall behind him: the right drop, a hole under the engine, the arena under the bridge (`fatalDrop`). Its falls
// are a long drop (`pit`), not the grinder.
export const DRIVE_ROAD = {
  indoor: true,
  name: 'Hookyard',
  map: WORKBENCH,
  arena: WORKBENCH,
  drive: true,
  gate: null,
  left: 760,
  // Dec 8 (Adrian: the loading door isn't the end): on through the far wall into the Sorting Line (drivemap.js SORT_X).
  // Dec 9: on through its torn end wall into the Hangar, to the runway's end.
  end: HANG_X[1],
  // How far over the arena's top the camera may rise: the room's roof, no more.
  roof: 140,
  // The Sorting Line's end wall, down to the torn hole's head (Dec 9): landing 1 still runs into it; under it the step goes on out.
  blocks: [[SORT_X[1] - 16, TORN.head]],
  // Dec 9: a soldier knocked off the high gantry or the tower stays down where he lands.
  fatalDrop: HANG_FALL,
  // Dec 8, later: the Sorting Line's rows go deeper than the usual fall line, so there a fall is judged lower.
  fellAt: (x) => (x > SORT_X[0] ? SORT_FELL : FELL_AT),
  // The game's own out line under that (sim.js `outY`), so its bottom row isn't counted out.
  outY: SORT_FELL + 120,
  tip: 'Hang the crate in the gap and jump across on it.',
  logs: [],
  rollers: [],
  // Dec 9, later, the Hangar's three (mine): on the main floor's right piece by the right drop, a rifle on the engine block, on the bridge.
  foes: [
    { kind: 'guard', soldier: true, x: HANG.P3.x1 - 20, y: HANG.P3.y },
    { kind: 'guard', soldier: true, gun: RIFLE, x: HANG.ENGINE.x1 - 20, y: HANG.ENGINE.y },
    { kind: 'guard', soldier: true, x: 5560, y: HANG.HIGH.y },
  ],
  props: [],
  story: [],
  events: [],
  start: { x: 1180, y: 420 },
  // Dec 9, later (Adrian): the raised tool loft, off the high gantry; its elevator to the boss comes later.
  goal: { x: (HANG.LOFT.x0 + HANG.LOFT.x1) / 2, y: HANG.LOFT.y, r: (HANG.LOFT.x1 - HANG.LOFT.x0) / 2 },
  platforms: [
    { x: DECK_X[0], y: 420, w: DECK_X[1] - DECK_X[0], drv: 1 },
    { x: PLAT_A.x0, y: PLAT_A.y, w: PLAT_A.x1 - PLAT_A.x0, drv: 1 },
    { x: PLAT_B.x0, y: PLAT_B.y, w: PLAT_B.x1 - PLAT_B.x0, drv: 1 },
    { x: EXIT.x0, y: EXIT.y, w: EXIT.x1 - EXIT.x0, drv: 1 },
    // The Sorting Line (its belts are sortrun.js's): the sill through the wall, the two landings, the step. Down never drops through.
    ...[SILL, ...LAND, SORT_STEP].map((f) => ({ x: f.x0, y: f.y, w: f.x1 - f.x0, drv: 1, solid: 1 })),
    // Dec 9: over the plate in the torn wall, and the Hangar (drivemap.js HANG; hangart.js draws them).
    ...PLATE.map(([x, y, w, ramp]) => ({ x, y, w, ramp, drv: 1 })),
    ...HANG_FLOORS.map((f) => ({ x: f.x0, y: f.y, w: f.x1 - f.x0, drv: 1 })),
  ],
  // Dec 8, later (Adrian): none on platform A; platform B's on its left end, where you land off the crate (was its right). Then each of
  // the Sorting Line's landings (reached going left: `l`).
  // Dec 9 (Adrian): platform B's moved onto the exit ledge, past its crates; landing 2's in off its edge (at 3450 it stood over the gap).
  // Dec 9: the Hangar's way in (no soldier on its row within 720). Dec 9, later (Adrian): the only one in the Hangar, it's an arena.
  checks: [{ x: EXIT.x0 + 160, y: EXIT.y }, { x: 4470, y: LAND[0].y, l: true }, { x: 3392, y: LAND[1].y, l: true }, { x: HANG.E.x0 + 40, y: HANG.E.y }],
  chests: [{ x: HANG_CHEST.x, y: HANG_CHEST.y, coins: 50, id: 'coins18hangar' }],
  traps: [],
};

// Area 18 (Dec 7, Adrian; docs/area18.md): out of the Workbench, dark since "Lights Out", to the left into his store bay at the hall's
// end. A trolley on wheels: J takes hold of it, A and D walk it along, J lets go and it stays (storerun.js). The vent, the way out, is high
// in the back wall, out of reach from the floor: push the trolley under it, climb on, J goes in (ventin.js). The yellow arrow is over the
// vent the whole time. What comes after the vent is still to talk about; for now it ends the road and Mech William comes next.
// Adrian's: going left, the store, the wheeled trolley and its keys, the high vent as the exit, the arrow, J into the vent like Area 2's.
// Mine, unseen: the layout and every number, the dock, the trolley's look, the lines.
// store: dock [x0, x1] (its floor), the trolley's start (left end) and size, its track (left end's range), the vent's grille (centre).
export const SEARCH_ROAD = {
  indoor: true,
  name: 'Hookyard',
  map: WORKBENCH,
  arena: WORKBENCH,
  // Dec 7, later (Adrian: the box too small, the vent higher, the room a room you go into, zoomed like William's house): `door` the
  // separator's middle (homeart.js's wall, its doorway open below the head), `ceil` the room's ceiling, `zoom` the camera inside.
  // Dec 7, latest (Adrian: the wall in view of Area 17's locked camera; one building in both): the room 500 further left, its wall at
  // -540, past the left edge of the fight's widest view (-480 on a 32:9 screen). Later (Adrian: the dock not seen at 18's start, only
  // once you go left, flush with the view's edge): it ends at -148, the last x out of 18's first view on his 1920x925 screen (-147 shows a pixel; at -125 its
  // corner showed), the grinder's pit open from there to his bench as in the fight. Jump, double jump and dash reach it.
  // Dec 7, last (Adrian: the box too big, too wide): the trolley 84 x 50 (was 108 x 76), under his shoulders; the vent down the same 26 so
  // its sill stays 39 over the trolley's top, the climb's reach (ventclimb.js).
  // Dec 8 (Adrian: the vent too like Area 2's): a coal door now, 56 x 40, its sill where the vent's was (ventin.js, ductrun.js).
  // Dec 9: its track's left end -1560 (was -1568): further left its back corner went into the end wall's face.
  // Dec 9, later (Adrian: run the room on to the left for Chapter 2, Parker's been there; a blockade, seen past, never reached): the dock
  // and the room run on to -2380; a rack wedged floor to ceiling across it at `blockade` [x0, x1] (storeroom.js), the hidden wall at
  // -1667 the end of where you go now (was -1595).
  store: { dock: [-2380, -148], cart: { x: -1140, w: 84, h: 50 }, track: [-1560, -730], vent: { x: -1514, y: 322, w: 56, h: 40 }, door: -540, ceil: 120, zoom: 1.3, blockade: [-1740, -1672] },
  gate: null,
  // The camera: no further left than the room's far end wall, no further right than the arch.
  left: -2420,
  end: 1100,
  // Dec 7, later (Adrian's rule for an area that starts in a fight's arena; "Lights Out" ends on this frame): Area 17's frame held at the
  // start, let go as you walk left by 25, then centred on you (`lookAhead` 0.5, as the arena's centring had it).
  fightFrame: [425, 25],
  lookAhead: 0.5,
  // The bay's end wall: nobody walks off the dock's far end.
  blocks: [-1667],
  tip: 'J takes hold of the trolley and lets it go. Push it under the coal door and climb it.',
  logs: [],
  rollers: [],
  foes: [],
  props: [],
  story: [
    { x: 330, l: true, text: 'The shutter is dead with the rest of his lights.' },
    { x: -670, l: true, text: 'That coal door is too high to reach from the floor.' },
  ],
  events: [],
  start: { x: 425, y: 420 },
  // Under the vent; walking there does nothing: the room ends the road when you climb in (storerun.js).
  goal: { x: -1514, y: 420 },
  platforms: [
    // His hall as the fight left it, the walkway gone with him.
    ...MAPS[WORKBENCH].platforms.slice(0, 6).map((p) => ({ ...p, ledge: true })),
    // The store bay's dock: oak blocks on a plate face, from the end wall to over the grinder's feed.
    // `side`: the road check's left-to-right walk skips it; you reach it going left from his bench (its own check).
    { x: -2380, y: 420, w: 2232, ledge: true, dock: true, side: true },
  ],
  checks: [{ x: -630, y: 420, l: true }],
  traps: [],
  // Down the coal chute (ductrun.js) into the Drive Room, its part 1.
  then: DRIVE_ROAD,
};

// ---------- Area 18, Every Blade (Adrian, Nov 14; docs/crossing.md) ----------
// Out of Mae's pond over the crane you felled (rescue.js), through her garden, up the valley, over the gorge to the foot of Kalpe's rig.
// Kalpe keeps his word from the bridge ("Every blade I own will be waiting"): each stretch is one kind of his people with one trick, and
// (Nov 15, Adrian: Kalpe and Mae no longer run past; gone entirely). Adrian's calls (Nov 14): Kalpe's people instead of the mafia (the boat gone too), one
// idea per stretch, Kalpe ahead, a longer road, her girls throwing curving war fans, the valley's men hiding in smoke (no dark), the rope
// walks cut by the bell and falling, no climbing; wide gaps round his people so a hit sends them into the water, not onto the next floor;
// Kalpe and Mae running past fast, jumping, never popping up; the land going on past the rock at the start. Mine, unconfirmed: the name,
// layout, every number and line, the sinking arm and logs, the lanterns the fans cut, the log swap, which walk is cut when, the waterfall.
// sink: floors the room moves (`jam` dips and comes up, `arm` pieces go under one after another once you're on the first, `log` goes under
// a moment after you land and floats back up). blades: who waits where, out from `wake`, each on a perch with open water round it.
// walks: rope walks the bell cuts (`at`: where you stand when it tolls, `on`: only while you're on the walk); cut, one swings down on its far
// end and falls away. Two low beams under each but the last are the way round.
// The gorge's low beams (Adrian, Nov 14): anyone standing on one, you or his men, starts it going; `wait` later it drops whoever is on it,
// and it's gone for good (Adrian: no refill), until a fall puts you back at a flag before it. So nobody waits on one for long.
const LOW_BEAM = { beam: true, plank: true, crumble: true, wait: 36 };
export const CROSSING_ROAD = {
  name: 'Bladewind',
  map: EAVES,
  arena: EAVES,
  // Where its ground changes: the far bank, the valley's rock, and the gorge's lip, where the river pours off into the cloud sea.
  crossing: { bank: 1790, valley: 5630, gorge: 9850 },
  // The night turns to the rig's sunrise over this stretch (art.js): still dark, an orange band low down.
  gorge: { from: 9100, to: 10000 },
  gate: null,
  tip: 'Your own gear here. Keep moving on the wreck.',
  // Off the left of the screen, the shore you start on goes on: an unseen wall where the camera stops.
  blocks: [-300],
  blades: [
    // The garden: one girl, then two, then two at the end of the lantern walk.
    { wake: 1550, kind: 'fan', at: [[2840, 345]] },
    { wake: 2300, kind: 'fan', at: [[3580, 345], [3870, 345]] },
    { wake: 3550, kind: 'fan', at: [[4810, 345], [5100, 345]] },
    // The valley: one man and his smoke, then two, then two who leave a log where your shot lands.
    { wake: 5000, kind: 'smoke', at: [[6290, 270]] },
    { wake: 6200, kind: 'smoke', at: [[7520, 345], [7810, 270]] },
    { wake: 7300, kind: 'swap', at: [[8550, 420], [8840, 420]] },
    // Adrian, Nov 15: the two on pinnacles at the end are gone; the cliff top past the bell is quiet grass.
  ],
  // Paper lanterns over the garden's last walk. A fan through one cuts it down, and it burns where it lands, like Mae's.
  lanterns: [
    { x: 4180, y: 366, bot: 420 },
    { x: 4300, y: 366, bot: 420 },
    { x: 4420, y: 366, bot: 420 },
    { x: 4540, y: 366, bot: 420 },
  ],
  walks: [
    // Shown first: it goes in front of you while you stand on the first tower. The beams under it are the way round.
    { x: 10400, y: 195, w: 280, at: 10290, warn: 18 },
    // Then a race: the bell rings as you land, and a dash gets you over before the rope goes.
    { x: 10800, y: 195, w: 280, at: 10690, warn: 48 },
    { x: 11200, y: 195, w: 280, at: 11090, warn: 44 },
    // The long one to the cliff. Cut under you, past its middle: jump for the cliff as it goes.
    { x: 11720, y: 195, w: 420, at: 11960, warn: 8, on: true },
  ],
  logs: [],
  rollers: [],
  foes: [],
  props: [
    { k: 'toro', x: 1830, y: 420 },
    { k: 'pine', x: 2060, y: 420 },
    { k: 'toro', x: 2500, y: 420 },
    { k: 'pine', x: 3200, y: 420 },
    { k: 'toro', x: 5400, y: 420 },
    { k: 'pine', x: 5560, y: 420 },
    { k: 'pine', x: 5900, y: 345 },
    { k: 'toro', x: 7200, y: 420 },
    { k: 'pine', x: 8100, y: 345 },
    { k: 'toro', x: 9700, y: 270 },
  ],
  // Mine, every one: Adrian rewrites them.
  story: [
    { x: 300, text: 'His crane. My bridge.', mine: true },
    { x: 700, text: 'It won’t hold long.', mine: true },
    { x: 2300, text: 'Her girls.', mine: true },
    { x: 4120, text: 'Lanterns on strings.', mine: true },
    { x: 5380, text: 'Her hairpin. She’s hurt.', mine: true },
    { x: 5820, text: 'Smoke. His trick.', mine: true },
    { x: 9480, text: 'Dawn. And his rig.', mine: true },
    { x: 12160, text: 'Every blade he owns.', mine: true },
    { x: 13300, text: 'Quiet up here.', mine: true },
  ],
  // tl: tolls rung. sw: logs left where your shot landed.
  events: [
    { on: 'tl', at: 1, lines: [{ text: 'He’s ringing for me.', mine: true }] },
    { on: 'sw', at: 1, lines: [{ text: 'A log.', mine: true }] },
  ],
  // The rock the six pinned you on (rescue.js `YOU`).
  start: { x: 64, y: 420 },
  // Where the film picks you up, walking (duel.js START_X): its stone lantern just behind you, its two low steps ahead.
  goal: { x: 14000, y: 195 },
  end: 14300,
  platforms: [
    // The shore the rock stands off: it goes on out of sight, so the start is land, not an island.
    { x: -700, y: 420, w: 750, shore: true, off: true },
    // Mae's pond as the film left it: the rock, the bridge and its gate. The crane's decks and its hanging platform are in the water.
    ...MAPS[EAVES].platforms.slice(0, 3).map((p, n) => ({ ...p, ledge: true, off: n === 2 })),
    // The jam on the crane's stumps dips under you and comes back up. Then its arm, in six pieces that go under one after another,
    // starting behind you, once you're on the first. Then three logs that go under a moment after you land.
    { x: 690, y: 476, w: 110, sink: 'jam' },
    ...[0, 1, 2, 3, 4, 5].map((seg) => ({ x: 860 + seg * 80, y: 455, w: 80, sink: 'arm', seg })),
    { x: 1395, y: 468, w: 85, sink: 'log' },
    { x: 1525, y: 468, w: 85, sink: 'log' },
    { x: 1655, y: 468, w: 85, sink: 'log' },
    // Her garden: lawns over her pond, and between them the stone posts her girls stand on (`perch`), with water all round.
    // Gaps of 170 (Adrian, Nov 14: smaller): past one jump, so a girl or a man knocked off can't hop back.
    { x: 1790, y: 420, w: 330, quay: true },
    { x: 2290, y: 420, w: 320, quay: true },
    { x: 2780, y: 345, w: 120, perch: true },
    { x: 3070, y: 420, w: 280, quay: true },
    { x: 3520, y: 345, w: 120, perch: true },
    { x: 3810, y: 345, w: 120, perch: true },
    { x: 4100, y: 420, w: 480, quay: true },
    // The lanterns' frame over it: its top beam is a floor too (Adrian, Nov 14), a double jump up.
    { x: 4110, y: 306, w: 460, pergola: true, off: true },
    { x: 4750, y: 345, w: 120, perch: true },
    { x: 5040, y: 345, w: 120, perch: true },
    { x: 5330, y: 420, w: 300, quay: true },
    // The valley: rock terraces, and his men on rock pillars over the stream.
    { x: 5800, y: 345, w: 260 },
    { x: 6230, y: 270, w: 120, pillar: true },
    { x: 6520, y: 345, w: 280 },
    { x: 6970, y: 420, w: 320 },
    { x: 7460, y: 345, w: 120, pillar: true },
    { x: 7750, y: 270, w: 120, pillar: true },
    { x: 8040, y: 345, w: 280 },
    // A row under the flag before them (Adrian, Nov 14: a flag is always safe, so nobody stands level with it in range).
    { x: 8490, y: 420, w: 120, pillar: true },
    { x: 8780, y: 420, w: 120, pillar: true },
    { x: 9070, y: 345, w: 220 },
    // The dawn rock: the river runs under it and pours off its far side into the gorge.
    { x: 9460, y: 270, w: 300 },
    // The gorge: timber towers over the cloud sea, rope walks between them (`walks`, the room's), two low beams under each but the last,
    // then the cliff's ledge (`bell`: reached only over the last walk), and the grassy cliff top on to the film (`meadow`, Nov 15).
    { x: 9950, y: 270, w: 120, tower: true },
    { x: 10280, y: 195, w: 120, tower: true },
    { x: 10450, y: 345, w: 140, ...LOW_BEAM },
    { x: 10630, y: 270, w: 70, ...LOW_BEAM },
    { x: 10680, y: 195, w: 120, tower: true },
    { x: 10850, y: 345, w: 140, ...LOW_BEAM },
    { x: 11030, y: 270, w: 70, ...LOW_BEAM },
    { x: 11080, y: 195, w: 120, tower: true },
    { x: 11250, y: 345, w: 140, ...LOW_BEAM },
    { x: 11430, y: 270, w: 70, ...LOW_BEAM },
    { x: 11480, y: 195, w: 240, tower: true },
    { x: 12140, y: 195, w: 160, cliff: true, bell: true },
    { x: 12300, y: 195, w: 2000, cliff: true, meadow: true },
  ],
  // The landing, the second lawn, the path past the lanterns, the valley's middle, past the smoke, the dawn rock, the first tower, the
  // last tower, the cliff's ledge.
  checks: [
    { x: 1830, y: 420 },
    { x: 3100, y: 420 },
    { x: 5380, y: 420 },
    { x: 6550, y: 345 },
    // At the floor's far end: out of reach of the man on the pillar behind it.
    { x: 8280, y: 345 },
    { x: 9480, y: 270 },
    { x: 10300, y: 195 },
    { x: 11500, y: 195 },
    { x: 12170, y: 195 },
  ],
  traps: [],
};

// Area 9, out of the Kill Pit (Nov 25, Adrian: Area 9 starts on Area 8's battlefield). You stand where you absorbed him, on his floors, in
// his pit (killpit.js draws it, `pit`). Nov 26 (Adrian: his line and tower gone, the zip ride's idea was bad): its opening film "The
// Hush" (hush.js) plays every time it starts, and Bourbon's stair comes up out of the trench floor (`stair`, mossmap.js PIT_STAIR): with
// the middle bank, the right stage and the right pillar it climbs to the right lip, where The Watcher stands (watcher.js). Past it (Nov 25, later, Adrian: rebuilt from the plan): the green shelf on Emman's plates, then the Mosscave,
// to a last gate that looks like one more gate (mossmap.js the layout, mossrun.js the rules, mossart.js and mosslife.js the art). His
// wording rules for the lines: one full sentence each, plain, cold for the Sniper, Areas 3 and 4's voice. Every line mine, unseen, but
// "Put it down." (his).
const PIT_ROAD = {
  // Its flags are the indoor stand from the Mosscave on (art.js drawFlag).
  indoor: MS_CAVE_X,
  name: 'Mossreach',
  map: KILL_PIT,
  pit: true,
  moss: true,
  land: MS_FLOORS,
  tip: 'You’re Emman here. A trap on a plate holds his gate open, and Down picks it back up.',
  gate: null,
  logs: [],
  rollers: [],
  foes: [],
  props: [],
  babies: MS_BABIES,
  plates: MS_PLATES,
  gates: MS_GATES,
  lifts: MS_LIFTS,
  // Nov 26 (Adrian): no talk here but a few small bubbles at the moments that matter, six words at most; the notes don't speak. Dec 10
  // (Adrian: most were useless): the walk-up hints all cut; only the fox's two and his "Put it down." stay.
  story: [],
  // fd: the fox is fed. mk: the monkey has your trap. fo: it stops at the cave. rd: on the lookout (Harrow's call, a film since Nov 26:
  // mosscall.js, its lines there).
  events: [
    { on: 'fd', at: 1, lines: [{ text: 'Eat, he isn’t coming back.' }] },
    { on: 'mk', at: 1, lines: [{ text: 'Put it down.' }] },
    { on: 'fo', at: 1, lines: [{ text: 'Stay here.' }] },
  ],
  traps: [],
  start: { x: 480, y: 420 },
  // Past the last gate, which never opens for you: the trap on its plate ends the road (mossrun.js `done`).
  goal: { x: 12300, y: 420 },
  end: MS_END,
  blocks: [12500],
  platforms: [
    // His floors: the way out is the middle bank, the right stage and the right pillar, the stair's lower steps.
    ...MAPS[KILL_PIT].platforms.map((p, n) => ({ ...p, pit: true, off: n !== 0 && n !== 4 && n !== 7 })),
    // Bourbon's stair: two earth columns up out of the trench floor (watcher.js draws them, hush.js brings them up).
    ...PIT_STAIR.map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0, pit: true, stair: true })),
    // The ridge is reached only by the lift, the Garden's ledge only off the rock that falls (`need`).
    ...MS_FLOORS.map(([x0, x1, y, k, rp]) => ({ x: x0, y, w: x1 - x0, pit: true, ...(rp && { ramp: rp }), ...((x0 === 3990 || k === 'ledge') && { need: true }), ...(k === 'float' && { dip: true }), ...((k === 'hide' || k === 'lean' || k === 'gully' || x0 === 3988 || x0 === 7430) && { side: true }) })),
    // The stones that bob: the room moves its own copies.
    ...MS_BOBS.map(([x0, x1, y, i]) => ({ x: x0, y, w: x1 - x0, pit: true, bob: i, dip: true })),
  ],
  checks: MS_FLAGS,
};

// Area 9 before Nov 25 (Emman's camp: his gates, plates and lift in the pine woods, the voice in his tent, the fox). Kept for the tests
// of its plates and gates; not on the trail.
export const EMMAN_CAMP = {
  name: 'Emman’s Camp',
  // Like Area 3, it picks up where Area 4 ended (Adrian, Nov 5): you stand where you absorbed Emman, in his own hollow, and leave through the gate on its right ledge.
  // Rebuilt Nov 6 (Adrian): pine forest at the mountain's foot on solid rock, longer, and a puzzle road. His gates open while a plate is weighed down,
  // and his bear traps are the weight: Gate 1 teaches it, Gate 2's plate is down in a gully, a third plate works a lift, a guard springs whatever you set,
  // and the last gate wants three plates at once, which is every trap you carry. The moss at the end is unchanged, only moved along.
  // plates: down while anyone stands on one or a set trap sits on it. opens: the gate or lift it works; a gate or lift needs all of its plates.
  // side: a floor off the way through (a plate's gully, a dead end). shelf: a floating ledge over another floor. climb: reached only by the lift.
  map: HOLLOW,
  arena: HOLLOW,
  exit: { x: 785, y: 420, gate: 'wood' },
  // Nov 15 (Adrian: "full upgrade", like Area 3): Area 3's cliffs, turf and grass on every floor, its live layer and foreground.
  // The hideout floor is 260 wider than before and everything past it moved along by that, for room.
  meadow: true,
  rockTo: 8030,
  greenFrom: 0,
  jungle: { from: 7780, to: 8250 },
  mossFrom: 8030,
  gate: 'moss',
  tip: 'You’re Emman here. A trap on a plate holds his gate open. Down on a trap picks it back up.',
  logs: [
    { x: 1895, floor: 420, reach: 85, period: 92, phase: 0 },
    { x: 8380, floor: 270, reach: 80, period: 88, phase: 1 },
  ],
  // `stopOn`: no more once that chest is out (the hideout's trunk, Nov 15, Adrian).
  rollers: [{ x: 7950, y: 420, dir: -1, every: 140, stopOn: 2 }],
  // Emman's men, dressed like him (Adrian, Nov 6). Five, past the usual 3: ids go up to 5, which COLORS covers.
  foes: [
    { kind: 'trapper', x: 1640, y: 420 },
    // He walks over the plate to get at you, and springs whatever's on it.
    { kind: 'trapper', x: 5470, y: 270 },
    // Their hideout, at the last flag: two hold their posts and shoot, one comes for you.
    { kind: 'trapper', x: 7400, y: 420, hold: true },
    { kind: 'trapper', x: 7640, y: 420 },
    { kind: 'trapper', x: 7880, y: 420, hold: true },
  ],
  gates: [
    { id: 'g1', x: 2780, y: 345 },
    { id: 'g2', x: 3990, y: 270 },
    { id: 'g3', x: 5800, y: 270 },
    { id: 'g4', x: 6820, y: 270 },
  ],
  // A raft of logs between two floors: up to the high ledge while its plate is down.
  lifts: [{ id: 'l1', x: 4480, w: 90, low: 420, high: 195 }],
  plates: [
    { x: 2470, y: 345, w: 90, opens: 'g1' },
    { x: 3745, y: 420, w: 80, opens: 'g2' },
    { x: 4650, y: 420, w: 100, opens: 'l1' },
    { x: 5260, y: 270, w: 90, opens: 'g3' },
    { x: 6280, y: 270, w: 90, opens: 'g4' },
    { x: 6430, y: 195, w: 80, opens: 'g4' },
    { x: 6575, y: 420, w: 60, opens: 'g4' },
  ],
  props: [
    { k: 'woodgate', x: 785, y: 420 },
    // Nov 15: his own tent, where the voice comes from, with his fire out front (Adrian: a tent, not a house).
    { k: 'hides', x: 1085, y: 420 },
    { k: 'fire', x: 1205, y: 420 },
    { k: 'tent', x: 1430, y: 420 },
    { k: 'timber', x: 1650, y: 420 },
    { k: 'fence', x: 2330, y: 345 },
    { k: 'antlers', x: 3260, y: 195 },
    { k: 'fence', x: 3880, y: 270 },
    { k: 'cage', x: 4800, y: 195 },
    { k: 'stump', x: 5150, y: 270 },
    { k: 'timber', x: 5990, y: 270 },
    { k: 'cagecart', x: 7000, y: 270 },
    // The hideout: a palisade along the back, their tents, a fire, a rack of spare traps and their trophies. Nov 15: wider, three tents.
    { k: 'palisade', x: 7330, y: 420 },
    { k: 'palisade', x: 7560, y: 420 },
    { k: 'palisade', x: 7790, y: 420 },
    { k: 'tent', x: 7300, y: 420 },
    { k: 'traprack', x: 7440, y: 420 },
    { k: 'fire', x: 7545, y: 420 },
    { k: 'antlers', x: 7625, y: 420 },
    { k: 'tent', x: 7745, y: 420 },
    { k: 'hides', x: 7895, y: 420 },
    { k: 'fern', x: 8092, y: 345 },
    { k: 'boulder', x: 8136, y: 345 },
    { k: 'fern', x: 8294, y: 270 },
    { k: 'idol', x: 8330, y: 270 },
    { k: 'boulder', x: 8442, y: 270 },
    { k: 'fern', x: 8535, y: 270 },
    { k: 'fern', x: 8646, y: 270 },
    { k: 'boulder', x: 8680, y: 270 },
  ],
  story: [
    { x: 560, text: 'Emman. “He sold everything he caught.” Two names crossed off.' },
    { x: 1060, text: 'His traps came with the boots. They stop anyone who chases me.' },
    { x: 1290, who: 'A voice', at: { x: 1424, y: 370 }, text: 'Emman? You said you’d be back by dark.' },
    { x: 1290, who: 'A voice', at: { x: 1424, y: 370 }, text: '...Those are his boots. Where is he?' },
    { x: 2300, text: 'Emman’s gates. They open under weight.' },
    { x: 3300, text: 'This plate’s down in the gully. Throw one.' },
    { x: 4360, text: 'The plate past the lift runs it. I can’t stand on both.' },
    { x: 4700, text: 'A fox with a bandaged leg. Someone has been feeding it.' },
    { x: 5060, text: 'That trapper springs anything on the plate. Him first.' },
    { x: 6170, text: 'Three plates. He carried three traps. Of course.' },
    { x: 7240, text: 'Their hideout. All dressed like him.' },
    { x: 7250, who: 'Trapper', at: { x: 7880, y: 345 }, text: 'Get away from his things!' },
    { x: 7410, who: 'A voice', at: { x: 7745, y: 330 }, text: 'Whoever you are, he fed half this camp.' },
    { x: 8070, text: 'Moss over everything from here on. This is Bourbon’s land.' },
  ],
  // gc: a gate shut in front of you. le: the lift went up with nobody on it. gs: the guard sprang a trap on his plate.
  events: [
    { on: 'gc', at: 1, lines: [{ text: 'Weight that stays, then. His traps will do.' }] },
    { on: 'le', at: 1, lines: [{ text: 'It left without me. Down on a trap picks it up.' }] },
    { on: 'gs', at: 1, lines: [{ text: 'He sprang it. Should’ve listened to myself.' }] },
  ],
  start: { x: 480, y: 420 },
  goal: { x: 8590, y: 270 },
  end: 8730,
  platforms: [
    // Emman's hollow, exactly as you left it. Only the middle floor and the right ledge are on the way out. The towers are the fight's.
    ...MAPS[HOLLOW].platforms.map((p, n) => ({ ...p, ledge: true, off: n !== 0 && n !== 2, tower: n === 0 ? 1 : 0 })),
    // His camp starts across a short jump (70, the same gap since the hollow's right ledge moved in).
    { x: 910, y: 420, w: 820 },
    { x: 1820, y: 420, w: 150 },
    { x: 2070, y: 385, w: 110 },
    // Gate 1.
    { x: 2270, y: 345, w: 640 },
    { x: 3000, y: 270, w: 110 },
    // Gate 2: its plate stands down in the gully, too far below to climb back from.
    { x: 3190, y: 195, w: 440 },
    { x: 3690, y: 420, w: 100, side: true },
    { x: 3830, y: 270, w: 420 },
    // The lift, between these two floors. The second is a dead end with the plate on it.
    { x: 4340, y: 420, w: 138 },
    { x: 4572, y: 420, w: 268, side: true },
    { x: 4572, y: 195, w: 450, shelf: true, climb: true },
    // The guard's floor, then Gate 3 across a gap.
    { x: 5110, y: 270, w: 470 },
    { x: 5680, y: 270, w: 380 },
    // The three locks: a plate on the floor, one on the ledge over it, one down in the gully. Gate 4 is across the gully.
    { x: 6150, y: 270, w: 330 },
    { x: 6260, y: 195, w: 220, shelf: true, side: true },
    { x: 6540, y: 420, w: 70, side: true },
    { x: 6650, y: 270, w: 440 },
    // Down through the rest of his camp to the moss.
    { x: 7180, y: 420, w: 780 },
    { x: 8060, y: 345, w: 110 },
    { x: 8270, y: 270, w: 460 },
  ],
  checks: [
    { x: 1015, y: 420 },
    { x: 2860, y: 345 },
    { x: 4080, y: 270 },
    { x: 4640, y: 195 },
    { x: 5890, y: 270 },
    { x: 6910, y: 270 },
    { x: 7225, y: 420 },
  ],
  traps: [
    { x: 1480, y: 420 },
    { x: 8490, y: 270 },
  ],
};
EMMAN_CAMP.chests = [];

// Area 11, The Sunken Steps, rebuilt (Nov 27, Adrian: "build everything for now, the mockup version, textures later"; plan
// https://claude.ai/artifact/8SubNCNrhmdqpGgoiyeigF). sunkmap.js the layout, sunkrun.js the rules (`sunk`), sunkart.js the plain art.
// Its `then` is the hidden cave, side quest 1: J on the hole's lip above the hatchery goes in (client.js, phase `side`), and the trail's
// spur under Area 11 plays it too; it gives no progress. Lines mine, unseen (the old road's kept where they fit).
// climbs: the road's [under, top] pairs; a top is `climb` (his wall gets you there). Pockets, the hole's shelf and lip and the dry deck
// over the surge are `side`: off the way through. needs: floors reached over the little ones on the water (`need`). All only for tests.
const sunkFloors = (list, climbs, needs) => {
  const tops = new Set(climbs.map(([, b]) => b));
  return list.map(([x0, x1, y, k, rp]) => ({
    ...((k === 'shelf' || k === 'deck') && { side: true }),
    ...(needs.includes(x0) && { need: true }),
    x: x0,
    y,
    w: x1 - x0,
    sk: k,
    ...(rp && { ramp: rp }),
    ...(k === 'stone' && { crumble: true, dip: true }),
    ...(k === 'way' && { way: true }),
    ...(k === 'arch' && { pocket: true, side: true }),
    ...(k === 'hole' && { side: true }),
    ...(tops.has(x0) && { climb: true }),
  }));
};
export const HIDDEN_ROAD = {
  indoor: true,
  name: 'The Hidden Cave',
  // Dec 10 (Adrian): a line under its card saying it's a side quest. Wording mine, unseen.
  sub: 'A side quest. Turn back any time; the way on doesn’t need it.',
  map: GROVE,
  arena: GROVE,
  hidden: true,
  // Nov 27: past the water, the beat hall, the falling one and the big ones (sunkmap.js HIDDEN_SUNK). Lines mine, unseen.
  sunk: SK_HIDDEN_SUNK,
  tip: 'A side quest. The little ones walk on the water, and each one holds you once.',
  gate: null,
  logs: [],
  rollers: [],
  foes: [],
  props: [],
  traps: [],
  babies: SK_HIDDEN_BABIES,
  // Dec 8 (Adrian): no bubbles in the hidden cave.
  story: [],
  events: [],
  start: SK_HIDDEN_START,
  left: 0,
  blocks: [10],
  goal: SK_HIDDEN_GOAL,
  end: SK_HIDDEN_END,
  platforms: sunkFloors(SK_HIDDEN_FLOORS, SK_HIDDEN_CLIMBS, SK_HIDDEN_NEEDS),
  checks: SK_HIDDEN_FLAGS.map(([x, y]) => ({ x, y })),
};
export const SUNK_ROAD = {
  indoor: true,
  name: 'Sunken Steps',
  map: GROVE,
  arena: GROVE,
  sunk: { rolls: SK_ROLLS, head: SK_HEAD, surge: SK_SURGE, flue: SK_FLUE, hole: SK_HOLE, smith: SK_SMITH },
  tip: 'Raise his wall and stand on it to climb. Land on the little ones. Stones in the water sink.',
  gate: null,
  logs: [],
  rollers: [],
  foes: [],
  props: [],
  traps: [],
  babies: SK_BABIES,
  // Dec 8 (Adrian): only these two lines on the road.
  story: [
    { x: 4260, text: 'There’s light coming from up there.' },
    { x: 10040, who: 'The old smith', at: { x: SK_SMITH.x, y: SK_SMITH.y - 70 }, text: 'Mind the sparks.' },
  ],
  events: [],
  start: SK_START,
  // Out of the hidden cave, back on the hole's lip, with the hatchery's flag as yours.
  back: { start: SK_HOLE, at: SK_FLAGS.findIndex(([x]) => x === 4060) },
  // The world's left end is the hall's (`left` set below).
  left: 0,
  blocks: [SK_HALL - 10],
  goal: SK_GOAL,
  end: SK_END,
  drop: true,
  // Nov 29 (Adrian: the cave-in as cinematic as it can be): it shakes 1.8 s while the cracks run (sunkart.js drawWay). Mine.
  dropShake: 54,
  // No jump or dash on the way down, or you could hop clean over the cave-in (as the old road).
  calm: [{ x: 12900, w: 860 }],
  platforms: sunkFloors(SK_FLOORS, SK_CLIMBS, SK_NEEDS),
  checks: SK_FLAGS.map(([x, y]) => ({ x, y })),
  // A flag past the cave-in, never reached (Nov 29, Adrian: the road should look like it goes on, so the fight isn't expected).
  decoys: [{ x: 13480, y: 345 }],
  then: HIDDEN_ROAD,
};
// Nov 27, later (Adrian): Area 11 starts in Bourbon's hall on Area 9's flat floor (his absorb brings it back, lastplate.js), where his
// body lay; the way on is through the gate. The camera never looks further left than his fight did (art.js roadCamera).
SUNK_ROAD.hall = true;
SUNK_ROAD.platforms.unshift({ x: SK_HALL, y: 420, w: 960, hall: true });
SUNK_ROAD.start = { x: SK_HALL + W / 2, y: 420 };
SUNK_ROAD.left = SK_HALL;

// Area 11 before Nov 27: the old Sunken Steps (the drowned town and its drains, played as Bourbon). Unhooked since the rebuild
// (SUNK_ROAD); kept for campaign-test.mjs, whose little ones, boulders, cracked floors and cave-in checks still run on it.
export const SUNKEN_OLD = {
    // Area 7. It picks up where Area 6 ended, in Bourbon's own grove, and leaves through his gate on the right ledge.
    // Nov 26 (Adrian): Area 11, to be rebuilt as the cave past the gate of Bourbon's Hall. Until then it opens on its first floor past the
    // grove, which the camera never shows (`left`, a hidden wall behind you); Area 10 ends walking out through the hall's gate.
    // Sunken ruins over black water, crawling with his little ones, then down into a dark water cave (Adrian, Nov 6: no river, no sky, only sunlight through holes in the roof).
    // Three floors (`climb`) are too high for any jump: you raise his wall and stand on it (Adrian's call, Nov 5). In the cave the floors have holes, and `crumble` floors give way
    // a moment after you step on them. The end looks like an ordinary way down, but at `goal` the floor caves in (`drop`) and you fall into Rods' grotto for Area 8.
    name: 'Sunken Steps',
    map: GROVE,
    arena: GROVE,
    // On his right-hand slab, which is 780-860 since Nov 6. The road's first floor starts 90 past it, as before.
    slabs: true,
    boulders: true,
    // Nov 15 (Adrian picked A, "The Drains of the Drowned Town"; art in drains.js): the ruins are the town Bourbon sank, the cave is its
    // storm drains. mouth: the headwall where the drains' vault starts; wild: where the brick gives out into Rods' raw rock; pours: pipes
    // emptying into the gaps between walkways. All mine, unconfirmed.
    sewer: { mouth: 5640, wild: 8240, pours: [6215, 6830, 7210, 7700] },
    // Nov 6 (Adrian): cut from 10,000 to about 8,000, "so so boring". The nest stretch after the first climb and the long floor after the second are gone; the cave lost a floor.
    cave: { from: 5250, to: 6050 },
    caveFrom: 6050,
    // Where the sun comes through the cave roof, onto the floor at y.
    light: [
      { x: 6370, y: 345 },
      { x: 7340, y: 270 },
      { x: 7600, y: 195 },
      { x: 7930, y: 345 },
      { x: 8990, y: 345 },
      { x: 9420, y: 270 },
    ],
    drop: true,
    gate: null,
    tip: 'You’re Bourbon here. Raise a wall and stand on it to climb. Jump on the little ones. Cracked stone won’t hold you for long.',
    logs: [],
    // Boulders roll down the last climb at you. A wall breaks them.
    rollers: [{ x: 5560, y: 420, dir: -1, every: 115, near: 900 }],
    foes: [],
    // Baby Bourbons: they waddle along their floor and turn at the edge or a wall. Land on one to flatten it, or shoot it off. Walking into one shoves you.
    babies: [
      { x: 1180, y: 270 },
      { x: 1560, y: 345 },
      { x: 1720, y: 345, f: 1 },
      { x: 2020, y: 420 },
      { x: 2160, y: 420, f: 1 },
      { x: 2300, y: 420 },
      { x: 2600, y: 210 },
      { x: 2720, y: 210, f: 1 },
      { x: 3240, y: 345 },
      { x: 3360, y: 345, f: 1 },
      { x: 3460, y: 345 },
      { x: 3760, y: 345 },
      { x: 3880, y: 345, f: 1 },
      { x: 4000, y: 345 },
      { x: 4120, y: 345, f: 1 },
      { x: 4380, y: 135 },
      { x: 5150, y: 420 },
      { x: 5310, y: 420, f: 1 },
      { x: 5700, y: 210 },
      { x: 5850, y: 210, f: 1 },
      // A few strays have wandered into the cave.
      { x: 6380, y: 345 },
      { x: 6690, y: 345, f: 1 },
      { x: 7360, y: 270 },
      // Past the cave-in, never reached: only there so the way on looks real.
      { x: 9020, y: 345, f: 1 },
    ],
    // The town (Nov 15): his ruins and its streets' leftovers; the drains: pipes, valves, a ladder up to a street grate, junk, a sluice,
    // the one lamp still lit; past the break, Rods' net on a pipe and Rods himself far off with his lamp. Spots mine.
    props: [
      { k: 'mossgate', x: 820, y: 270 },
      { k: 'fern', x: 990, y: 270 },
      { k: 'dlamp', x: 1110, y: 270 },
      { k: 'dwell', x: 1265, y: 270 },
      { k: 'idol', x: 1470, y: 345 },
      { k: 'dhead', x: 1660, y: 345 },
      { k: 'fern', x: 1805, y: 345 },
      { k: 'dfront', x: 2170, y: 420 },
      { k: 'fern', x: 2300, y: 420 },
      { k: 'dbell', x: 2420, y: 420 },
      { k: 'darch', x: 2560, y: 210 },
      { k: 'dhome', x: 2770, y: 210 },
      { k: 'fern', x: 3140, y: 345 },
      { k: 'dsteps', x: 3310, y: 345 },
      { k: 'boulder', x: 3490, y: 345 },
      { k: 'nest', x: 3690, y: 345 },
      { k: 'dfront', x: 3930, y: 345 },
      { k: 'idol', x: 4210, y: 345 },
      { k: 'dlamp', x: 4330, y: 135 },
      { k: 'fern', x: 4490, y: 135 },
      { k: 'boulder', x: 5040, y: 420 },
      { k: 'darch', x: 5250, y: 420 },
      { k: 'dhome', x: 5490, y: 420 },
      { k: 'dbell', x: 5700, y: 210 },
      { k: 'dvalve', x: 5900, y: 210 },
      { k: 'dvalve', x: 6125, y: 270 },
      { k: 'djunk', x: 6440, y: 345 },
      { k: 'dpipes', x: 6630, y: 345 },
      { k: 'dlampw', x: 6740, y: 345 },
      { k: 'dladder', x: 7340, y: 270 },
      { k: 'dvalve', x: 7440, y: 270 },
      // The way down: an old marker stone, the last lamp, a sluice, then the brick gives out.
      { k: 'marker', x: 7770, y: 345 },
      { k: 'djunk', x: 7880, y: 345 },
      { k: 'dlampw', x: 8020, y: 345 },
      { k: 'dsluice', x: 8130, y: 345 },
      { k: 'dnet', x: 8310, y: 345 },
      { k: 'stalagmite', x: 8420, y: 345 },
      { k: 'glowcaps', x: 8540, y: 345 },
      { k: 'dangler', x: 8770, y: 270 },
      { k: 'glowcaps', x: 8920, y: 345 },
      { k: 'stalagmite', x: 9070, y: 345 },
      { k: 'glowcaps', x: 9460, y: 270 },
    ],
    story: [
      { x: 560, text: 'Bourbon is down, and that makes three.' },
      { x: 1440, who: 'Little one', at: { x: 1560, y: 300 }, text: 'Dad?' },
      { x: 1440, text: 'Long story.' },
      { x: 2180, text: 'Too high. His wall makes a good step.' },
      { x: 3560, text: 'Moss nests. He raised every one of these.' },
      { x: 3700, who: 'Little one', at: { x: 3880, y: 300 }, text: 'Off Dad’s steps!' },
      { x: 4930, text: 'Rocks rolling. A wall stops them.' },
      { x: 5850, text: 'A cave. Of course it’s a cave.' },
      { x: 6540, text: 'Holes in the floor. Watch your feet.' },
      { x: 6830, text: 'Cracked stone. Don’t stand still.' },
      { x: 7700, text: 'Steps going down. Must be close.' },
    ],
    // sq: how many little ones you've flattened.
    events: [
      { on: 'sq', at: 1, lines: [{ text: 'Sorry, little guy.' }] },
      { on: 'sq', at: 12, lines: [{ text: 'How many kids did he have?' }] },
    ],
    start: { x: 1040, y: 270 },
    left: 930,
    blocks: [940],
    // Nov 7 (Adrian): moved from 8320, near the start of the way down, so it caves in before the long walk gives it away.
    goal: { x: 7930, y: 345 },
    // The road is over at the goal, but the cave carries on to `end`, so you stay in the middle of the screen and it looks like there's more to find.
    end: 9600,
    // Nov 7 (Adrian): no jump or dash on the way down, or you could hop clean over the cave-in. Long enough that nothing from the ledges before it clears the goal.
    calm: [{ x: 7740, w: 860 }],
    platforms: [
      // Bourbon's grove, exactly as you left it: up the right side to his gate.
      ...MAPS[GROVE].platforms.map((p, n) => ({ ...p, ledge: true, off: n !== 0 && n !== 2 && n !== 6 })),
      { x: 950, y: 270, w: 380 },
      { x: 1420, y: 345, w: 420 },
      { x: 1930, y: 420, w: 560 },
      { x: 2400, y: 210, w: 420, climb: true },
      { x: 2910, y: 270, w: 110 },
      { x: 3110, y: 345, w: 420 },
      { x: 3620, y: 345, w: 620 },
      { x: 4140, y: 135, w: 380, climb: true },
      { x: 4610, y: 195, w: 110 },
      { x: 4810, y: 270, w: 110 },
      { x: 5010, y: 420, w: 560 },
      { x: 5470, y: 210, w: 500, climb: true },
      // Into the cave.
      { x: 6060, y: 270, w: 110 },
      { x: 6260, y: 345, w: 240 },
      { x: 6590, y: 345, w: 200 },
      { x: 6870, y: 345, w: 110, crumble: true },
      { x: 7060, y: 345, w: 110, crumble: true },
      { x: 7250, y: 270, w: 220 },
      { x: 7550, y: 195, w: 110, crumble: true },
      // The way down, which caves in under you at the goal.
      { x: 7740, y: 345, w: 860, way: true },
      // The cave going on past it. Nobody gets this far.
      { x: 8690, y: 270, w: 120 },
      { x: 8880, y: 345, w: 240 },
      { x: 9200, y: 270, w: 110 },
      { x: 9390, y: 270, w: 210 },
    ],
    checks: [
      { x: 1980, y: 420 },
      { x: 2460, y: 210 },
      { x: 3160, y: 345 },
      { x: 4190, y: 135 },
      { x: 5530, y: 210 },
      { x: 6310, y: 345 },
      { x: 7300, y: 270 },
    ],
    traps: [],
};
SUNKEN_OLD.chests = [];

export const ROADS = [
  {
    // Area 7, Rootwater (Nov 23, Adrian: rebuilt from the plan https://claude.ai/artifact/JdZBXbXbngKKai4K1aYUcE; the old Ken's Village road
    // is gone, its lodge kept on stilts): from Ken's Rise, as you left it, down beside the river into the flooded forest, the dry jungle,
    // then up out of the mist into the Grey Wood to Emman's gate. Laid out in rootmap.js, run by rootrun.js, painted by rootwater.js.
    // The old road's place in ROADS is kept, so every road after keeps its own. Tip and lines mine ("One down." his).
    name: 'Rootwater',
    map: KEN_RISE,
    root: true,
    gate: null,
    tip: 'Emman’s ground. His traps hold you. Shoot them first.',
    // The river past the Rise and the whole Mire: going under it is a fall.
    river: { x: -200, y: RW_WATER },
    // The lodge's door was J to go inside (den.js); Nov 23, third look (Adrian): shut for now, the house is moving later.
    logs: [],
    rollers: [],
    // Emman's men (his trappers' look), at their posts. Their order is rootmap.js MEN's (the swingman's id is his place + 1).
    foes: RW_MEN.map(({ x, y, after }) => ({ kind: 'trapper', hold: true, x, y, after })),
    props: [],
    // Dec 8 (Adrian): two lines only.
    story: [
      { x: 560, text: 'One down.' },
      { x: RW_X(5860), text: 'Something walked out of that cage.' },
    ],
    traps: [],
    start: RW_START,
    // Nov 29 (Adrian: it opened further right than Ken's fight left it): you stand in the middle of the view at the start, as the fight
    // framed you, easing to the usual look ahead as you walk on.
    leanLeft: [RW_START.x, RW_START.x + 700, 0.5],
    // Dec 12 (Adrian): on past the ferns along the Kill Pit's lip. Later that day (his pick, for the lag): it ends on the lip; black, the
    // pre-fight, then his film takes you down the scaffold (perch.js). A wall at the bluff's edge.
    goal: RW_PIT_GOAL,
    end: RW_PIT_END,
    blocks: [10, RW_PIT_LIP.x1 - 4],
    risers: RW_FACES,
    platforms: [
      // Ken's Rise: the way out is the bottom floor, the right ledge and the crag over it; the rest are scenery you can stand on.
      // Nov 30: the Rise and the way down (`zig`; Dec 1 no longer a zigzag): campaign-test walks them itself.
      ...RW_RISE.map((p, n) => ({ ...p, rw: true, zig: true, off: n !== 0 && n !== 2 && n !== 5 })),
      ...RW_GROUND.map(([x0, x1, y, k, rp]) => ({ x: x0, y, w: x1 - x0, rw: true, ...(x0 < RW_CLIFF_END && { zig: true }), ...(rp && { ramp: rp }), ...(k === 'rot' && { rot: true }), ...(RW_NEEDS[x0] && { need: RW_NEEDS[x0] }) })),
      // Up off the ground: off the way through (the high walk is the other way round the kapok).
      ...RW_UPPER.map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0, rw: true, side: true })),
      // Nov 30: the snapped spruce across cliff 3's split (cliffs.js draws it).
      ...RW_PLANKS.map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0, rw: true, zig: true })),
      // Dec 1, later: the crag past the fall, the way off the Rise (cliffs.js draws it).
      ...RW_CRAG.map(([x0, x1, y, rp]) => ({ x: x0, y, w: x1 - x0, rw: true, zig: true, ...(rp && { ramp: rp }) })),
      // The pit's lip, drawn in the pit's own picture (killpit.js, `pit`). Its scaffold is the film's (Dec 12, later).
      { x: RW_PIT_LIP.x0, y: RW_PIT_LIP.y, w: RW_PIT_LIP.x1 - RW_PIT_LIP.x0, pit: true },
    ],
    checks: [...RW_FLAGS, RW_PIT_FLAG].map(([x, y]) => ({ x, y })),
  },
  // Area 9 (Nov 25): from the Kill Pit to Bourbon's ground. Emman's old camp road is kept above, unhooked (`EMMAN_CAMP`).
  PIT_ROAD,
  SUNK_ROAD,
  CAGE_ROAD,
  HOOK_ROAD,
  HOME_ROAD,
  SEARCH_ROAD,
  // Dec 7, later (Adrian): the old Lantern Row back in play; the Lantern Basin (BASIN_ROAD, basin.js) kept, unhooked, for his assets.
  TOWN_ROAD,
  CROSSING_ROAD,
];

// ROADS go to the road stops in order, after Area 1's.
// Secret clothes chests, by area (Adrian, Nov 9): stand at one and press J. Each holds one piece (`closet` id). `caged`: only there once
// you've been caged, so not on the walk out.
// Area 9: the dogs make you run right, but back left past the kennels, the tunnel and the cage spot is Rods' grotto, and the chest is on its top ledge.
// `cloth` can be a list: every piece in it comes out together, under the chest's `name`.
// `soon` (Dec 14, Adrian: keep the chests, revamp what's in them): its old piece is gone and the new one isn't made, so it stands shut, J
// does nothing and it isn't counted. Give it `cloth` again when its piece is in.
// A `coins` chest (Adrian, Nov 15) holds coins instead; its `id` goes into the save's `opened` once it's opened.
const CHESTS = {
  // Area 1, The Drop (Dec 15, for wg003's four new sets): The Outlaw and The Don had chests here that day; later the same day (wg003:
  // "rewards will be unlock only if u defeat a boss with the higest difficulty") both come from their bosses instead (BOSS_SETS), so the
  // two chests are gone.
  // And inside the lodge (Nov 15), by the den's right wall: 100.
  // Keyed by area: since Nov 16 (the hotel is Area 2) every road here is one higher than its comments' old numbers, since Nov 17
  // (the hotel's fight became Area 3, The Winery) one more, and since Nov 18 (Area 4, the cable house) one more again, and since Nov 20
  // (Area 5, Larchfall) one more.
  // Area 7, Rootwater (Nov 23): the 50 at the far end of Emman's high walk (the way that skips the traps), on the nest tree's ring since
  // Nov 23's third look; the lodge's 100 gone with its door (Adrian: shut for now; he'll say where it goes).
  // Nov 30, the five cliffs (his picks of my ideas): 30 at cliff 1's far left end under the Rise's fall (1c), you land past it; 20 by the
  // hot spring at cliff 2's far end (C3); the Leather Duster in the woodcutter's cabin (his: a brown leather coat, cowboy cut; his name);
  // the cabin porch's spyglass, J to look down the valley (C1, own: cliffs.js draws it); 40 behind the ivy on cliff 4 (C2). Places mine.
  7: [
    // Dec 6 (Adrian): the old jungle chest, Area 9's (`old`).
    { x: 6735 + RW_DESCENT, y: 236, coins: 50, id: 'coins3', old: true },
    // Dec 1 (the way down left to right): the spyglass on cliff 2, the ivy on cliff 5. Dec 1, later (Adrian): the fall's 30, the
    // spring's 20 and the cabin with its Leather Duster removed; the Duster has no place now.
    // Dec 8 (Adrian): its zoom out down the valley removed, so the spyglass is a prop only now (cliffs.js `drawSpy`).
    // Dec 6 (Adrian): the ivy on cliff 5 and its 40 removed.
    // Dec 8 (Adrian): 100 in the old jungle chest on cliff 1, by the goats' stream under the fall. Its place between the goats mine.
    { x: 1330, y: rwCliffAt(RW_CLIFF1, 1330), coins: 100, id: 'coins7fall', old: true },
  ],
  // Area 5's start, The Way Down (Nov 30): under the catwalk's broken plank on the Mouth Shelf. Mine.
  5: [{ x: -3780, y: -333, coins: 50, id: 'coins5way' }],
  // Area 5: on the ledge over the gully, past where you throw a trap down. And the fox in its cage (Nov 15, Adrian): J feeds it, 40 coins.
  // And (Nov 15, Adrian) the trappers' trunk in their hideout, with the trapper's hat, the first piece you find (`trunk`: its own
  // picture). It shows only once its three trappers (`foes`: road.foes indices) are knocked out.
  // Nov 25: Area 9 is now the way out of the Kill Pit; its three (the 50, the fox, the trappers' trunk with the cap) were on Emman's old
  // camp road, and wait for a place on the new one.
  // Nov 25, later: on the new road. The 40 on the lift's dead end, the trunk in Emman's hide, the 50 at the cave's gallery's end. The fox
  // (`fed`) is fed on the right lip and gives nothing. Dec 5 (Adrian): the coin chests are old ones (`old`, art.js `oldChestSprite`).
  9: [
    { x: MS_FOX.x, y: MS_FOX.y, fox: true, fed: true, id: 'fox9' },
    { x: 4172, y: 420, coins: 40, id: 'coins9a', old: true },
    // Dec 15: the trappers' trunk held The Stalker; later that day the set is Emman's to give, on Legend (BOSS_SETS), so it stands shut.
    { x: 5424, y: 195, trunk: true, soon: true },
    { x: 9466, y: 120, coins: 50, id: 'coins9b', old: true },
  ],
  // Area 13's chest on the high ledge over the drains' last stretch: dropped (Dec 5, Adrian).
  // Dec 15, later (for wg003's next three sets; spots mine): The Plague Doctor on the Drowned Way's high side shelf over the first long
  // floor, The Raider up the Mechanic Cave's ash zig-zag at its left end, The Berserker on Every Blade's tall pillar.
  14: [{ x: 1866, y: 120, cloth: ['cap5', 'mask5', 'top6', 'bot5', 'back6'], name: 'The Plague Doctor' }],
  16: [{ x: -175, y: 120, cloth: ['cap7', 'mask7', 'top8', 'bot7', 'back8'], name: 'The Raider' }],
  22: [{ x: 7810, y: 270, cloth: ['cap6', 'mask6', 'top7', 'bot6', 'back7'], name: 'The Berserker' }],
  // Dec 15, later still (for wg003's robot and monster sets; spots mine): The Leviathan on the Sunken Steps' high deck over the surge
  // channel, up the wall climb. The Machine's chest on the store bay's dock in The Search went that evening: it's Mech William's (BOSS_SETS).
  11: [{ x: 9580, y: 220, cloth: ['cap9', 'mask9', 'top10', 'bot9', 'back10'], name: 'The Leviathan' }],
  // Area 16 (Adrian, Nov 15): on top of the tallest inn, up its balconies (`INN_CLIMB`). Kalpe's Iron Shadow armour.
  // Dec 7 (the Lantern Basin, unhooked later that day): the armour under the cherry at Inn Hill's dark end; 40 on the net loft's balcony,
  // 50 on the Drowned Shrine's ledge (BASIN_CHESTS, kept for when it's hooked again).
  // Dec 11 (Adrian: the inn became the swordsmith's, "move the secret"; later: on top of a cabinet you jump up to): both on the
  // smithy's tall cabinet under the moon's shaft: the armour in a black lacquered chest, 80 coins in the money box beside it (`own`:
  // smithy.js draws both). Spots and the sum mine.
  20: [
    // Dec 15: the lacquered chest held The Ronin; that evening the set became Kalpe's to give (BOSS_SETS), and the chest stands shut.
    { x: SMITHY.x + SMITHY.cabinet.x + 28, y: SMITHY.cabinet.y, own: true, soon: true },
    { x: SMITHY.x + SMITHY.cabinet.x + 60, y: SMITHY.cabinet.y, coins: 80, id: 'coins20loft', own: true },
  ],
};
// The Lantern Basin's chests (Dec 7, places mine), for when BASIN_ROAD is hooked in again.
export const BASIN_CHESTS = [
  { x: BS.gx(3990), y: BS.gy(250), soon: true },
  { x: BS.gx(-1430), y: BS.gy(180), coins: 40, id: 'coins20a' },
  { x: BS.gx(1430), y: BS.gy(345), coins: 50, id: 'coins20b' },
];
// The hidden cave's end (Dec 1, Adrian): a rune chest holding Quickdraw, on the last floor before the way out. Spot mine.
HIDDEN_ROAD.chests = [{ x: 6030, y: 220, rune: 'quickdraw', id: 'rune-quickdraw', what: 'open the rune chest' }];

// Runes (Dec 1, Adrian's picks): one rare slot, campaign only. Found in rune chests (`rune`; the chest's id goes into `opened`), on
// the bag's Runes side. sim.js keys each by id (`rn`). Names and lines: his picks of mine, Breaker's name mine (he wants a better one).
export const RUNES = {
  quickdraw: { name: 'Quickdraw', line: 'A dash reloads your pistol.' },
  heavy: { name: 'Heavy Round', line: 'The last round in the magazine hits twice as hard.' },
  glass: { name: 'Glass', line: 'You hit harder and fly further.' },
  stand: { name: 'Final Stand', line: 'On your last life, your dash comes back twice as fast.' },
  breaker: { name: 'Breaker', line: 'Dash through a man and he goes flying.' },
  scavenger: { name: 'Scavenger', line: 'You see where the next crate lands, and what it holds lasts longer.' },
};
// The dev name has every rune.
export const ownsRune = (save, id) => !!RUNES[id] && (isDev(save) || save.opened.includes(`rune-${id}`));
// The rune you carry into a room: the one on, if you still own it.
export const runeOf = (save) => (save.rune && ownsRune(save, save.rune) ? save.rune : null);

// The home card's counts (Dec 8, Adrian): chests found of all, coins found of all, for a stop, or with `side` for its side quest
// (the hidden cave). The rifle, the fox and the spyglass aren't finds. Area 2's two are the tally room's (tallyroom.js: its coin
// chest and the vault; their coins are client.js `wineryRoom`'s), not road chests.
export function chestsFound(stop, save, side = false) {
  const finds = !side && stop.hotel ? [{ ids: ['winery-chest'], coins: 50 }, { ids: ['winery-vault'], coins: 150 }] : [];
  for (let r = side ? stop.road?.then : stop.road; r && (side || !r.hidden); r = r.then)
    for (const c of r.chests ?? []) if (!c.fed && !c.gun && !c.spy && !c.soon) finds.push({ ids: [c.cloth ?? c.id].flat(), coins: c.coins ?? 0 });
  const have = new Set([...save.closet, ...save.opened]);
  const found = finds.filter((f) => f.ids.every((id) => have.has(id)));
  const sum = (list) => list.reduce((t, f) => t + f.coins, 0);
  return { got: found.length, all: finds.length, coins: sum(found), coinsAll: sum(finds) };
}

export const CHEST_REACH = 40;
// What Area 2's vault holds besides its coins (Dec 14, Adrian): the Storm Shell and the Courier's Pack.
export const VAULT_CLOTHES = ['top1', 'back1'];
// The outfitter's door is wide: anywhere in it. Jen's counter too.
const SHOP_REACH = 56;
const JEN_REACH = 70;

function buildStops() {
  let next = 0;
  return REGIONS.flatMap((r) => r.stops).map((s, i) => {
    const area = i + 1;
    if (s.kind === 'road') {
      // Areas 2 and 4 are films only (HOTEL_FILMS, `films`).
      const own = s.hotel ? HOTEL_FILMS : (s.films ?? s.use ?? null);
      const road = own ?? (i === 0 ? DROP_ROAD : ROADS[next++]);
      if (road && !own) road.chests = CHESTS[area] ?? [];
      // Area 1's second half (The Mine) has no chests of its own.
      if (road?.then) road.then.chests ??= [];
      return { ...s, area, open: !!road, ...(road ? { road } : {}) };
    }
    // A built fight belongs to the hero's plain fight. A second phase or a double has its own, by name, once it's built.
    const built = s.name ? NAMED_FIGHTS.get(s.name) : BUILT_FIGHTS.get(s.hero);
    return { ...s, area, open: !!built, ...built };
  });
}
export const STOPS = buildStops();

// ---------- Saved progress: this browser, and a signed-in player's account too (account.js) ----------

export const SAVE_KEY = 'parcade-campaign';
// account.js listens here to send each save up. A hook, so this file stays loadable in node tests.
let afterStore = () => {};
export const onStore = (f) => (afterStore = f);
// 13 (Dec 10): gear on K, the rifle on L. 14 (Dec 10, later, Adrian: "it should be always L"): back again, the rifle on K and your
// gear on L; a v13 save has the two the other way round.
// v17 (Dec 14, Adrian): the wardrobe started over, so pieces an older save found are gone.
const SAVE_VERSION = 17;

export function loadSave() {
  try {
    const { done: stored, hero, gear, gearK, v, fresh, diff, medals, roadMedals, met, name, bagSeen, wear, closet, coins, opened, spared, rulesSeen, lv, rune } = JSON.parse(localStorage.getItem(SAVE_KEY));
    // Saves from before Area 1 existed count every stop one too low.
    // Saves from before v3 had Area 14's road inside Mech William's stop (Adrian, Nov 8: split into 14 and 15), so past 13 they count one too low.
    // Saves from before v4 had no road between Mae and Kalpe (Area 18, The Crossing), so past 17 they count one too low.
    const was = !v && stored > 0 ? stored + 1 : v < 3 && stored >= 14 ? stored + 1 : stored;
    const was4 = !(v >= 4) && was >= 18 ? was + 1 : was;
    // Saves from before v5 had no Area 1, The Drop (Nov 15): The Mine was Area 1, so everything past it counts one too low.
    // v5 saves count The Drop and The Mine as two stops; since v6 (Nov 16) they're one, Area 1. A v5 save done with The Drop only plays Area 1
    // again; one past The Mine has Area 1 done. A save from before v5 had The Mine as its Area 1 and stays as it is.
    const was6 = v === 5 && was4 >= 1 ? was4 - 1 : was4;
    // Since v7 (Nov 16) Area 2 is The Grand Hotel, a stop of its own before Ken: past Area 1 everything counts one too low. A save with only
    // Area 1 done plays the hotel next.
    const was7 = !(v >= 7) && was6 >= 2 ? was6 + 1 : was6;
    // Since v9 (Nov 17) the hotel is two stops (Area 2 the hotel, Area 3 The Winery: the winery and The Boss): a v7 save past the old hotel
    // counts one too low. v8 (that day only) had the winery and The Boss as Areas 3 and 4: past the winery, one too high.
    const was9 = v === 8 ? (was7 >= 3 ? was7 - 1 : was7) : !(v >= 8) && was7 >= 2 ? was7 + 1 : was7;
    // Since v10 (Nov 18) Area 4 is the chase and the cable house, a stop of its own before Ken: a save past Ken counts one too low. One
    // with The Winery done plays Area 4 next.
    const was10 = !(v >= 10) && was9 >= 4 ? was9 + 1 : was9;
    // Since v11 (Nov 20) Area 5 is Larchfall, Ken's village, a stop of its own before his fight: a save past Ken counts one too low. One
    // with the cable house done plays Larchfall next.
    const done = !(v >= 11) && was10 >= 5 ? was10 + 1 : was10;
    // v12 (Dec 8): five difficulties; an older save's difficulty and medals move up one name, so the same fight keeps its worth.
    const tierOf = (t) => (v >= 12 ? t : OLD_TIER[t]);
    if (Number.isInteger(done) && done >= 0 && done <= STOPS.length) {
      const have = unlockedHeroes(done);
      // A save from before NEW tags existed counts only its latest unlock as new.
      // bagSeen: the gear lesson has been shown (after Big Juno since Dec 10, after Ken before).
      const save = { done, gearK: SNIPER, gear: null, bagSeen: bagSeen === true, fresh: Array.isArray(fresh) ? fresh.filter((h) => h !== SNIPER && have.includes(h)) : have.slice(1).slice(-1), diff: TIERS.includes(tierOf(diff)) ? tierOf(diff) : null, medals: {}, met: Array.isArray(met) ? met.filter(Number.isInteger) : [], name: cleanName(name) };
      // A boss beaten before medals existed has no medal: we don't know how it was won.
      for (const h of have) if (TIERS.includes(tierOf(medals?.[h]))) save.medals[h] = tierOf(medals[h]);
      // v15 (Dec 13, Adrian): roads cleared before road medals get the medal of the difficulty the save is set to.
      // v16 (later that day, Adrian): Areas 3 and 4 give one too, so a v15 save gets those two the same way.
      save.roadMedals = {};
      STOPS.slice(0, done).forEach((s, i) => {
        const t = roadMedals?.[i] ?? (v >= 16 ? null : save.diff ?? 'medium');
        if (medalRoad(s) && TIERS.includes(t)) save.roadMedals[i] = t;
      });
      // The dev name opens every built stop, now and later. The real progress stays in the save under it (`real`).
      if (isDev(save)) Object.assign(save, { real: done, done: STOPS.length });
      // `gear` is what sits on L, your gear (Adrian: the newest you took; null before the first). Saves from before gear kept the hero you
      // chose instead (`hero`), and that hero's gear is the one to keep. `gearK`: what sits on K (Adrian, Nov 8: K swaps too, roads
      // included), the rifle unless you chose other gear you own. L is never the same as K. A v13 save (Dec 10) had the two swapped.
      const [onK, onL] = v === 13 ? [gear, gearK] : [gearK, gear];
      const owned = unlockedHeroes(save.done);
      if (owned.includes(onK)) save.gearK = onK;
      const kept = onL !== undefined ? onL : hero === SNIPER ? null : hero;
      if (owned.includes(kept) && kept !== save.gearK) save.gear = kept;
      // A save past Area 1 from before Juno's grenades (Nov 29): they go on an empty L.
      if (save.gear === null && owned.includes(MAFIA) && save.gearK !== MAFIA) save.gear = MAFIA;
      save.closet = v >= 17 && Array.isArray(closet) ? closet.filter((id) => typeof id === 'string' && isCloth(id)) : [];
      save.wear = cleanWear(v >= 17 ? wear : { frame: wear?.frame });
      save.coins = Number.isInteger(coins) && coins > 0 ? coins : 0;
      save.opened = Array.isArray(opened) ? opened.filter((id) => typeof id === 'string') : [];
      // The vault was opened before its new pieces were in (Dec 14): they're yours.
      if (save.opened.includes('winery-vault')) save.closet = [...new Set([...save.closet, ...VAULT_CLOTHES])];
      // A boss already beaten before his pieces came from it (Dec 15; a piece a difficulty since Dec 16): your best medal there gives
      // every piece up to it. Bosses who get away keep no medal, so only the fights with one (and The Boss's road medal) can be read back.
      // A medal is kept by hero, so a boss who got away doesn't borrow the medal of his later fight (Mech William's win isn't William's).
      const best = (a, b) => (TIERS.indexOf(a) > TIERS.indexOf(b) ? a : b);
      const wins = STOPS.slice(0, save.done).flatMap((st, k) => {
        if (st.kind !== 'fight') return [];
        const t = best(st.flees ? undefined : save.medals[st.hero], save.roadMedals[k]);
        return TIERS.includes(t) ? [[st.area, t]] : [];
      });
      Object.assign(save, earnSets(save, wins));
      // Area 2's choice (Adrian, Nov 16): whether you let the Messenger go. null until you've made it. What it leads to is still to talk about.
      save.spared = typeof spared === 'boolean' ? spared : null;
      // Area 3's rules card (Nov 17): shown once a save.
      save.rulesSeen = rulesSeen === true;
      save.lv = cleanLevels(lv);
      // The rune on (Dec 1): kept only while you own it.
      save.rune = ownsRune(save, rune) ? rune : null;
      return save;
    }
  } catch {}
  return { done: 0, gearK: SNIPER, gear: null, bagSeen: false, fresh: [], diff: null, medals: {}, roadMedals: {}, met: [], name: '', wear: { ...WEAR0 }, closet: [], coins: 0, opened: [], spared: null, rulesSeen: false, lv: {}, rune: null };
}

// Gear levels bought at a blacksmith (Nov 22, Adrian): { hero: 2-5 } in the save; level 1 isn't kept. Only gear with levels (sim.js `TUNE`).
const cleanLevels = (lv) => Object.fromEntries(Object.entries(lv && typeof lv === 'object' ? lv : {}).filter(([h, n]) => TUNE[h] && Number.isInteger(n) && n >= 2 && n <= 5));
// What each level costs in coins, from level 1 to 2 up to 4 to 5 (Adrian's numbers, every gear the same).
export const FORGE_COST = [50, 100, 150, 200];
export const levelIn = (save, hero) => save.lv?.[hero] ?? 1;
export const forgeCost = (save, hero) => FORGE_COST[levelIn(save, hero) - 1] ?? null;
// What a blacksmith shows you: the gear you've unlocked that has levels, the Sniper's rifle first.
export const forgeGear = (save) => unlockedHeroes(save.done).filter((h) => TUNE[h]);
// One level up, paid: the new save, or null when it can't be (maxed, locked, or short of coins).
export function forge(save, hero) {
  const cost = forgeCost(save, hero);
  if (cost === null || !forgeGear(save).includes(hero) || save.coins < cost) return null;
  return { ...save, coins: save.coins - cost, lv: { ...save.lv, [hero]: levelIn(save, hero) + 1 } };
}
// Your levels in a room: the higher of the blacksmith's and the PARCORE panel's (levels.js), per gear.
export function yourLevels() {
  const panel = myLevels();
  const out = { ...loadSave().lv };
  for (const [h, n] of Object.entries(panel)) out[h] = Math.max(out[h] ?? 1, n);
  return out;
}

// Clothes (heroes.js `CLOTHES`): `closet` holds what you've found, as 'top2'; each slot's first piece is always yours. `wear` is what's on.
const isCloth = (id) => {
  const [, slot, n] = /^([a-z]+)([1-9]\d*)$/.exec(id) ?? [];
  return Object.hasOwn(CLOTHES, slot) && !!CLOTHES[slot][Number(n)];
};
export const ownsCloth = (closet, slot, i) => i === 0 || closet.includes(slot + i);
// Only the range is checked: the bag decides what you may put on.
// Its avatar border (frames.js) rides along as `frame`, so the server's board and cards get it.
const cleanWear = (w) => {
  const out = Object.fromEntries(Object.keys(WEAR0).map((k) => [k, Number.isInteger(w?.[k]) && w[k] >= 0 && CLOTHES[k][w[k]] ? w[k] : 0]));
  if (frameOf(w)) out.frame = w.frame;
  return out;
};

// Your name in the campaign (Adrian's call). Only ever shown as text, never as markup.
export const NAME_MAX = 12;
export const cleanName = (n) => (typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) : '');
// Developer name, any case: every area open, plus Reset on the map to meet everyone again.
export const isDev = (save) => save.name.toLowerCase() === 'parcore';

// What the face-off says: the whole thing the first time, one line on a rematch.
// Who you've met, as the save keeps it: the hero, or a fight's own key (Mech William isn't William).
export const meetKey = (stop) => stop.meet ?? stop.hero;

export function openingLines(stop, met) {
  if (!stop.intro) return [];
  // Area 14: the talk before the suit-up plays every time, then the suit-up itself (the entrance's `net`), then the face-off as usual.
  if (stop.suit) return [...stop.suit, { beat: 'suit' }, ...openingLines({ ...stop, suit: null }, met)];
  // `beat` hands the face-off to the boss's entrance for a moment (Ken's net lesson), then the lines go on.
  if (!met.includes(meetKey(stop))) return stop.dodge ? [...stop.intro, { beat: 'net' }, ...stop.dodge] : stop.intro;
  // A rematch line, or (Area 20) a short exchange.
  const again = stop.again[Math.floor(Math.random() * stop.again.length)];
  return Array.isArray(again) ? again : [{ text: again }];
}

export function storeSave(save) {
  const { real, ...rest } = save;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...rest, done: real ?? rest.done, v: SAVE_VERSION }));
  } catch {}
  afterStore();
}

// Replaying an old stop never loses your place.
// Sets a boss gives (Dec 15, wg003: "this rewards will he unlock only if u defeat a boss with the higest difficulty, the mafia for hoss,
// cowboy for ken, croc trap thingy for emman, ... william is that robot gear! Kalpe is the ronin", the Shade-style set for Shade, and later
// "let rods finish then mossback": a set for Rods, then one for Mossback; Dec 16, "they look like the boss enemythemslef, it shlhld be
// differet!!": those two are Parker's own gear, the Breacher and the Warden, with one thing taken from the boss).
// Then "Push bot those clothes alright? Cuz u made 2 clothes for shade and mossback": Shade and Bourbon each give a second set too, the
// Mourner and the Barrow King, both from one Legend win. Then a yes to the Deep Diver as Harry's second set, next to the Breacher. Then
// "lets do william next, which is a handler vibe, the one robot we did is for mech william": the Machine is Mech William's, and William
// gives the Handler, Parker's own gear with William's remote on the strap.
// Dec 16, Adrian: one set a boss (he kept the Warden, the Breacher and the Mourner; the Barrow King and the Wraith are gone, the Deep Diver
// goes somewhere else later), and a piece for each difficulty you beat the boss on instead of all five on Legend. A win gives that
// difficulty's piece and every easier one's (`PIECE_TIER`, my order, his yes: trousers on Easy up to the headgear on Legend); a boss who
// gets away counts, since the area is still won. William's fight gives the Handler and Mech William's the Machine; Kalpe's two fights
// both count. `boss` is the name the game shows (Rods is Harry, Mossback is Bourbon), since the closet lock and the card print it. Which
// areas, and that the other four sets stay in their chests, are mine. Pieces found in a chest before this keep.
export const TOP_TIER = 'extreme';
export const PIECE_TIER = { bot: 'easy', back: 'medium', top: 'hard', mask: 'veryhard', cap: 'extreme' };
export const pieceTier = (id) => PIECE_TIER[id.match(/^[a-z]+/)[0]];
export const BOSS_SETS = [
  { name: 'The Don', boss: 'The Boss', areas: [3], cloth: ['cap1', 'mask1', 'top2', 'bot1', 'back2'] },
  { name: 'The Outlaw', boss: 'Ken', areas: [6], cloth: ['cap3', 'mask3', 'top4', 'bot3', 'back4'] },
  { name: 'The Stalker', boss: 'Emman', areas: [8], cloth: ['cap4', 'mask4', 'top5', 'bot4', 'back5'] },
  { name: 'The Warden', boss: 'Bourbon', areas: [10], cloth: ['cap12', 'mask12', 'top13', 'bot12', 'back13'] },
  { name: 'The Breacher', boss: 'Harry', areas: [12], cloth: ['cap11', 'mask11', 'top12', 'bot11', 'back12'] },
  { name: 'The Mourner', boss: 'Shade', areas: [15], cloth: ['cap13', 'mask13', 'top14', 'bot13', 'back14'] },
  { name: 'The Handler', boss: 'William', areas: [17], cloth: ['cap16', 'mask16', 'top17', 'bot16', 'back17'] },
  { name: 'The Machine', boss: 'Mech William', areas: [19], cloth: ['cap8', 'mask8', 'top9', 'bot8', 'back9'] },
  { name: 'The Ronin', boss: 'Kalpe', areas: [23, 24], cloth: ['cap2', 'mask2', 'top3', 'bot2', 'back3'] },
];
// The boss set a piece belongs to, if any (the wardrobe's lock says who to beat).
export const bossSetOf = (id) => BOSS_SETS.find((b) => b.cloth.includes(id)) ?? null;
// A save with these wins counted, [area, difficulty] each: every piece of that area's set up to that difficulty in the closet.
const earnSets = (save, wins) => {
  const ids = wins.flatMap(([area, diff]) => BOSS_SETS.filter((b) => b.areas.includes(area)).flatMap((b) => b.cloth.filter((id) => TIERS.indexOf(pieceTier(id)) <= TIERS.indexOf(diff))));
  const had = save.closet ?? [];
  return ids.every((id) => had.includes(id)) ? save : { ...save, closet: [...new Set([...had, ...ids])] };
};

export function finishStop(save, i) {
  const stop = STOPS[i];
  // A boss who got away (`flees`) gives nothing yet: no hero, no medal (The Boss's medal is a road's, `medalRoad`).
  const won = stop.kind === 'fight' && !stop.flees;
  const unlocks = won && i === save.done;
  // Absorbing a boss puts their gear straight on L (Adrian; K for a few hours on Dec 10); what was there goes back in the bag.
  // A rematch with his gear already on K leaves both slots as they are.
  const next = { ...save, done: Math.max(save.done, i + 1), gear: won && save.gearK !== stop.hero ? stop.hero : save.gear, fresh: unlocks ? [...save.fresh, stop.hero] : save.fresh };
  // Area 1 done: Juno's grenades on L, if L is empty (Nov 29).
  if (stop.road?.brute && i === save.done && next.gear == null) Object.assign(next, { gear: MAFIA, fresh: [...next.fresh, MAFIA] });
  if (won) {
    const won = save.diff ?? 'medium';
    const had = save.medals[stop.hero];
    next.medals = { ...save.medals, [stop.hero]: had && TIERS.indexOf(had) > TIERS.indexOf(won) ? had : won };
  }
  if (medalRoad(stop)) {
    const won = save.diff ?? 'medium';
    const had = save.roadMedals?.[i];
    next.roadMedals = { ...save.roadMedals, [i]: had && TIERS.indexOf(had) > TIERS.indexOf(won) ? had : won };
  }
  // A boss's set, a piece a difficulty (BOSS_SETS). Fights only: a road in the same area never gives it.
  if (stop.kind === 'fight' && TIERS.includes(save.diff ?? 'medium')) return earnSets(next, [[stop.area, save.diff ?? 'medium']]);
  return next;
}

// Gear stops being NEW once you've taken it into a fight. Roads don't count: they lock L to the gear you just took, so the tag would be gone before you ever saw it.
export const foughtAs = (save, hero) => ({ ...save, fresh: save.fresh.filter((h) => h !== hero) });

// Big Juno's grenades (Nov 29, Adrian: the first gear) are yours once Area 1 is done; MAFIA's slot holds them.
export const unlockedHeroes = (done) => [...new Set([SNIPER, ...STOPS.slice(0, done).flatMap((s) => (s.kind === 'fight' && s.open && !s.flees ? [s.hero] : s.road?.brute ? [MAFIA] : []))])];
// In the campaign you always look like the Sniper. Your bag is his rifle plus the gear of every boss you've absorbed, for K and L (Adrian, Nov 8).
export const ownedGear = (done) => unlockedHeroes(done).filter((h) => h !== SNIPER);
// You, as a room sees you: the Sniper's look, `h1` on K only when it isn't his rifle, and L never the same as K (L wins: it's the road's lock).
// lockL: a road's L wins over the same gear on K.
export const loadout = (l, k, lockL = false) => {
  let h1 = k === undefined || k === null || k === SNIPER ? null : k;
  if (lockL && h1 === l) h1 = null;
  const h2 = l === undefined || l === null || l === (h1 ?? SNIPER) ? null : l;
  // Your gear levels (the blacksmith's, or the PARCORE panel's if higher); everyone else in a campaign room takes the difficulty's.
  return { hero: SNIPER, h1, h2, lv: yourLevels() };
};
// The in-fight bag (Dec 10, Adrian): gear changed mid-fight or mid-road comes in on its full cooldown.
const swapGear = (me, next) => {
  if (me.bgw) giveBack(me);
  for (const [slot, key, cd] of [[0, 'h1', 'cd'], [1, 'h2', 'cd2']]) {
    if (me[key] === next[key]) continue;
    me[key] = next[key];
    const kind = gearOf(me, slot);
    me[cd] = kind === null || kind === undefined ? 0 : skillCd(me, kind);
  }
  // A second press still waiting (the log, the bike, the mark, the umbrella) goes with its gear, so swapping it back can't skip the cooldown.
  if (!hasGear(me, NINJA)) me.st = 0;
  if (!hasGear(me, CASSIO)) me.bk = 0;
  if (!hasGear(me, DEXTAR)) Object.assign(me, { mr: 0, mk: -1 });
  if (!hasGear(me, MAE)) me.ub = 0;
};
export const canPlay = (i, done) => !!STOPS[i]?.open && i <= done;

// ---------- A boss fight ----------

export const DEATH_STEPS = 48;
// After the body lands, the hit list comes up and the name is struck through (Adrian, Nov 6). Everyone holds still meanwhile.
export const LIST_STEPS = 84;
export const ABSORB_STEPS = 84;
export const SWAP_AT = 66;
const CLAIM_X = 34;
const CLAIM_Y = 44;

// The middle of the lowest row, or as near as that row's floor gets.
// Bourbon's Hall (Adrian, Nov 26): his body lands on the middle slab of whatever layout is up, the lowest one across the middle.
export function hallSpot(floors) {
  const mid = floors.filter((p) => p.x <= W / 2 && p.x + p.w >= W / 2);
  return mid.length ? { x: W / 2, y: Math.max(...mid.map((p) => p.y)) } : bodySpot(floors);
}
// The plate's piece at the gate's foot, risen at the end of Area 10 (mossmap.js HALL_EXIT, lastplate.js).
export const HALL_PIECE = { x: HALL_EXIT.x, y: HALL_EXIT.y, w: HALL_EXIT.w };
// Area 9's flat floor in the hall, back once he's absorbed (Nov 27, later, Adrian); the film's slabs fill it one by one (mossmap.js
// gatherAt, Dec 6), and you ride yours.
export const HALL_FLAT = { x: 0, y: HALL_EXIT.y, w: W };

export function bodySpot(platforms) {
  const low = Math.max(...platforms.map((p) => p.y));
  let x = 0;
  let best = Infinity;
  for (const p of platforms) {
    if (p.y !== low) continue;
    const near = Math.max(p.x + 30, Math.min(p.x + p.w - 30, W / 2));
    if (Math.abs(near - W / 2) < best) {
      best = Math.abs(near - W / 2);
      x = near;
    }
  }
  return { x, y: low };
}

// How far you dodge through Ken's net, still on your ledge (it runs 60-210 and you stand at 135).
export const DODGE_X = 60;

// Shade's fight (Adrian, Nov 7): she vanishes on the very first step and holds her fire `first` seconds, then after every later vanish
// she waits a random `after` seconds before shooting. Only the boss's keys change, so PvP and Practice bots are untouched.
export function ghostKeys(game, brain, { first, after: [lo, hi] }) {
  let opened = false;
  let was = 0;
  let quiet = 0;
  return () => {
    const me = game.players[BOSS];
    let k = botKeys(game, brain);
    if (!opened) {
      opened = true;
      k |= KEY.SKILL;
      quiet = Math.round(first * STEPS_PER_SEC);
      // So the opening vanish itself doesn't start the shorter wait.
      was = Infinity;
    } else {
      if (me.iv > was) quiet = Math.round((lo + Math.random() * (hi - lo)) * STEPS_PER_SEC);
      was = me.iv;
    }
    if (quiet > 0) {
      quiet--;
      k &= ~KEY.SHOOT;
    }
    return k;
  };
}

// William's extras (Area 13), run once a step through the fight. The turret goes down at his feet, so only while he stands on something.
// The laser picks `beams` different rows at random; he clicks his remote as it starts.
export function williamKit(game, { kit, map }) {
  const rows = laserRows(MAPS[map].platforms);
  let fought = 0;
  let turretAt = kit.first * STEPS_PER_SEC;
  let laserAt = (kit.laserFirst ?? kit.laser) * STEPS_PER_SEC;
  let shieldAt = (kit.shieldFirst ?? kit.shield) * STEPS_PER_SEC;
  const ride =map === WORKBENCH ? walkRide(game, map) : null;
  const tick = () => {
    fought++;
    ride?.(fought);
    const boss = game.players[BOSS];
    if (!boss || boss.lives <= 0 || game.over) return;
    if (fought >= turretAt && boss.g) {
      throwTurret(game, boss);
      turretAt = fought + kit.turret * STEPS_PER_SEC;
    }
    // One shield at a time; it waits while he's in the air.
    if (kit.shield && fought >= shieldAt && boss.g && !game.guards.length) {
      const you = game.players[HUMAN];
      throwGuard(game, boss, you && you.x < boss.x ? -1 : 1);
      shieldAt = fought + kit.shield * STEPS_PER_SEC;
    }
    if (fought >= laserAt) {
      laserAt += kit.laser * STEPS_PER_SEC;
      const pick = [...rows].sort(() => Math.random() - 0.5).slice(0, kit.beams);
      game.fx.push({ k: 'remote', id: BOSS, x: boss.x + boss.f * 12, y: boss.y - 22, f: boss.f });
      fireLasers(game, BOSS, pick.map((y) => y - LASER_OVER));
    }
  };
  // The page draws the walkway from this (client.js, `wk` in the fight's camp).
  tick.wk = () => fought;
  return tick;
}

// Area 17's crane walkway, its highest floor on the right (Adrian, Dec 6: it stands about 5 s, then leaves and you can't see it). It rides
// the runway beam out right past the screen, stays out, rides back; whoever stands on it goes along, and past the arena's edge that's a
// lost life. Only his fight runs it (`williamKit`), so Area 18's road on this map keeps it still. Timings and distance mine.
const WALK_I = 6;
const WALK = { stand: 5, go: 3.5, away: 4, out: 700 };
export function walkX(t) {
  const sec = STEPS_PER_SEC;
  const a = WALK.stand * sec;
  const b = a + WALK.go * sec;
  const c = b + WALK.away * sec;
  const d = c + WALK.go * sec;
  const u = ((t % d) + d) % d;
  const e = (v) => v * v * (3 - 2 * v);
  return WALK.out * (u < a ? 0 : u < b ? e((u - a) / (b - a)) : u < c ? 1 : 1 - e((u - c) / (d - c)));
}
function walkRide(game, map) {
  const home = MAPS[map].platforms;
  const deck = { ...home[WALK_I] };
  // Two fixed lists, so the bots' paths are worked out once each: with the walkway, and without it while it's out of reach.
  const on = home.map((p, i) => (i === WALK_I ? deck : p));
  const off = home.filter((_, i) => i !== WALK_I);
  return (t) => {
    const x = Math.round(home[WALK_I].x + walkX(t));
    if (x !== deck.x) carrySlab(game, deck, x - deck.x, 0);
    deck.x = x;
    usePlatforms((game.plat = x > W + OUT_MARGIN ? off : on));
  };
}

// Ken's extras (Area 2; `moves` on his fight, all mine, unconfirmed): a rockslide down the row you're on, from its far end, and his big throw.
// Each on its own clock, but never two within `apart` s, so a beginner meets one thing at a time. Same on every difficulty.
// He yanks a rope to start the slide and stands still while he whirls the big net, so both read from across the arena. His `barks` come the first time only.
export function kenKit(game, { moves, map, barks = {} }) {
  const rows = laserRows(MAPS[map].platforms);
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  let fought = 0;
  let slideAt = moves.slide[0] * sec;
  let netAt = moves.net[0] * sec;
  let last = -Infinity;
  let still = 0;
  let slides = 0;
  let nets = 0;
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      // Busy, or in the air: the move waits for him.
      if (!boss.g || boss.n > 0 || fought - last < moves.apart * sec) return;
      if (fought >= slideAt) {
        const y = rows.find((r) => r >= you.y - 2) ?? rows.at(-1);
        const x = startSlide(game, BOSS, y, you.x < W / 2 ? -1 : 1);
        game.fx.push({ k: 'ropeyank', id: BOSS, x: boss.x + boss.f * 10, y: boss.y - 26, f: boss.f, tx: x });
        if (!slides++) say(barks.slide);
        Object.assign(boss, { f: Math.sign(x - boss.x) || boss.f });
        still = 12;
        last = fought;
        slideAt = fought + moves.slide[1] * sec;
      } else if (fought >= netAt) {
        throwBigNet(game, boss);
        if (!nets++) say(barks.net);
        last = fought;
        netAt = fought + moves.net[1] * sec;
      }
    },
    // Nothing but standing there while the rope or the whirl is in his hands.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || game.bignets.some((n) => n.o === BOSS && n.t < BIG_WIND) ? 0 : k;
    },
  };
}

// Mech William's long bay (Dec 7, Adrian: some floors permanent, some broken by his heavy moves, "slowly getting rid of" them). A piece
// with `brk` takes hits from his blasts (`smash`, called by his moves): wood cracks on the first and drops on the second, a chain snaps on
// the first and what hangs from it drops, the gas bottles go off on the first (a blast that shoves anyone near, him too: bait him into
// it). What drops sags BAY_SAG first, then leaves the room's floors for good (`game.plat`, like Juno's bridge). A blast on the bay floor
// leaves a dent that stays (`dent`, Adrian: "a permanent mark"). One move hits a piece once (`BAY_AGAIN`). Numbers mine.
export const BAY_SAG = Math.round(0.4 * STEPS_PER_SEC);
const BAY_AGAIN = Math.round(0.5 * STEPS_PER_SEC);
const GAS_R = 95;
const GAS_KNOCK = 34;
function bayFloors(game, list) {
  const pieces = list.map((pl, i) => ({ pl, i, hits: 0, at: -1, last: -Infinity }));
  const dents = [];
  let t = 0;
  const floors = () => usePlatforms((game.plat = pieces.filter((q) => q.at < 0 || t - q.at < BAY_SAG).map((q) => q.pl)));
  floors();
  // A blast at (x, y), reaching r: every breakable piece it touches takes a hit.
  function smash(x, y, r) {
    let changed = false;
    for (const q of pieces) {
      const { pl } = q;
      if (!pl.brk || q.at >= 0 || t - q.last < BAY_AGAIN) continue;
      const nx = Math.max(pl.x, Math.min(pl.x + pl.w, x));
      if (Math.hypot(nx - x, (pl.y + 8 - y) * 1.3) > r) continue;
      q.last = t;
      q.hits++;
      if (pl.brk === 'wood' && q.hits < 2) {
        game.fx.push({ k: 'baycrack', id: BOSS, x: nx, y: pl.y, f: 1, i: q.i });
        continue;
      }
      q.at = t;
      changed = true;
      game.fx.push({ k: 'baybreak', id: BOSS, x: pl.x + pl.w / 2, y: pl.y, f: 1, i: q.i, kind: pl.brk });
      if (pl.brk === 'gas') {
        const bx = pl.x + pl.w / 2;
        for (const p of game.players) {
          if (p.lives <= 0 || p.i > 0) continue;
          const dx = p.x - bx;
          if (Math.hypot(dx, p.y - 20 - pl.y) > GAS_R) continue;
          push(game, p, (Math.sign(dx) || 1) * GAS_KNOCK, -10, BOSS);
        }
        game.fx.push({ k: 'gasboom', id: BOSS, x: bx, y: pl.y - 10, f: 1 });
      }
    }
    // The bay floor keeps a dent where a blast lands on it (not over a hole).
    const fl = list.find((l) => l.big && x > l.x + 14 && x < l.x + l.w - 14);
    if (fl && Math.abs(y - fl.y) < 30 && !dents.some((d) => Math.abs(d[0] - x) < 26)) dents.push([Math.round(x), t]);
    return changed;
  }
  return {
    smash,
    step() {
      t++;
      if (pieces.some((q) => q.at >= 0 && t - q.at === BAY_SAG)) floors();
    },
    // Each piece not whole: [index, hits, steps since it went (-1 still up)]; the dents: [x, steps since].
    camp: () => ({ p: pieces.filter((q) => q.hits).map((q) => [q.i, q.hits, q.at < 0 ? -1 : t - q.at]), d: dents.map(([x, at]) => [x, t - at]) }),
  };
}

// Area 1's bridge in Big Juno's fight (Nov 29): rock, snow stub, the middle, snow stub, rock, and the stack over them, as the room's own
// floors (`usePlatforms`, a new list each change so the bots' paths follow). The first grenade to go off anywhere breaks the middle out
// (it sags BREAK_LAG, then drops); each blast after at the bridge's height near a stub's free end takes a BITE off it, down to its rock.
function bruteBridge(game) {
  const [L, R, TOP] = MAPS[BRUTE_MAP].platforms;
  const ra = { x: L.x, y: L.y, w: ROCK_W };
  const sa = { x: L.x + ROCK_W, y: L.y, w: L.w - ROCK_W };
  const mid = { x: L.x + L.w, y: L.y, w: R.x - L.x - L.w };
  const sb = { x: R.x, y: R.y, w: R.w - ROCK_W };
  const rb = { x: R.x + R.w - ROCK_W, y: R.y, w: ROCK_W };
  const top = { ...TOP };
  let broke = -1;
  let t = 0;
  const bites = [];
  // Nov 30 (Adrian: the whole bridge's middle let you fall through): on the room too, or step() put the map's floors back every step.
  const floors = () => usePlatforms((game.plat = [ra, sa, ...(broke < BREAK_LAG ? [mid] : []), sb, rb, top].filter((p) => p.w > 0)));
  floors();
  function bite(f) {
    let changed = false;
    for (const s of [sa, sb]) {
      const end = s === sa ? s.x + s.w : s.x;
      if (s.w <= 0 || Math.abs(f.x - end) > f.r * 0.8 || Math.abs(f.y - s.y) > 30) continue;
      const w = Math.min(BITE, s.w);
      bites.push([s === sa ? end - w : end, w, t]);
      if (s === sb) s.x += w;
      s.w -= w;
      game.fx.push({ k: 'tipgo', id: HUMAN, x: s === sa ? end - w / 2 : end + w / 2, y: s.y, f: 1 });
      changed = true;
    }
    return changed;
  }
  return {
    step() {
      t++;
      let changed = false;
      if (broke >= 0 && ++broke === BREAK_LAG) changed = true;
      for (const f of game.fx) {
        if (f.k !== 'nadeboom') continue;
        if (broke < 0) {
          broke = 0;
          game.fx.push({ k: 'bridgego', id: HUMAN, x: mid.x + mid.w / 2, y: mid.y, f: 1 });
        } else if (bite(f)) changed = true;
      }
      if (changed) floors();
    },
    camp: () => ({ br: broke, sw: [sa.w, sb.w], bf: bites.filter((b) => t - b[2] < 80).map(([x, w, at]) => [x, w, t - at]) }),
  };
}

// Area 1's Big Juno (BRUTE_FIGHT, Nov 29: a grenade man). Every few seconds the pin, his arm back (`wind`, the tell, standing still), and
// a lob at you (sim.js throwNade); the first at the bridge's middle. Same on every difficulty. Timings mine.
const NADE_WIND = Math.round(0.45 * STEPS_PER_SEC);
export function bruteKit(game, stop) {
  const { nadeMoves: moves } = stop;
  const sec = STEPS_PER_SEC;
  let fought = 0;
  let lives = null;
  let move = null;
  let thrown = 0;
  let throwAt = Math.round(moves.first * sec);
  const next = () => (throwAt = fought + Math.round(moves.every[Math.min(Math.max(thrown - 1, 0), moves.every.length - 1)] * sec));
  const [L, R] = MAPS[BRUTE_MAP].platforms;
  const middle = (L.x + L.w + R.x) / 2;
  return {
    keys(k) {
      // Only his feet and his gun of his own; the kit does the rest, and nothing while a move is in his hands.
      return move ? 0 : k & ~(KEY.SKILL | KEY.SKILL2 | KEY.DASH);
    },
    step() {
      fought++;
      const b = game.players[BOSS];
      if (!b || b.lives <= 0 || game.over) return;
      if (lives === null) lives = b.lives;
      // Lost a life: whatever he was doing stops, and the next throw is a while off.
      if (b.lives < lives) {
        lives = b.lives;
        move = null;
        next();
      }
      if (!move) {
        if (fought < throwAt || !b.g || b.n > 0) return;
        move = { k: 'wind', t: 0 };
        b.vx = 0;
        game.fx.push({ k: 'nadepin', id: BOSS, x: b.x, y: b.y, f: b.f });
        return;
      }
      if (++move.t < NADE_WIND) return;
      const you = game.players[HUMAN];
      const tx = thrown === 0 ? middle : you && you.lives > 0 ? you.x + (Math.random() - 0.5) * 50 : b.x - b.f * 200;
      throwNade(game, b, 'frag', tx).kf = moves.knock;
      thrown++;
      move = null;
      next();
    },
    camp: () => ({ bt: { mv: move?.k ?? '', mt: move?.t ?? 0 } }),
  };
}

// The Boss's extras (Area 2's vault; Adrian picked the two, Nov 16; `moves` on the fight). Call the Lift: he thumbs the brass bell push he
// carries (the desk's, on a cord), the lift's dial swings down, and LIFT_WARN later the doors open on two of his men. Only while none are
// left. The Typewriter: he pulls the drum gun and sweeps your row (sim.js `startSpray`), standing still through the warning and the sweep.
// Like Ken's: each on its own clock, never two within `apart` s, same on every difficulty, `barks` the first time only. Timings mine.
export const LIFT_WARN = Math.round(1.5 * STEPS_PER_SEC);
export function bossKit(game, { moves, map, barks = {} }, callLift, menLeft) {
  const rows = laserRows(MAPS[map].platforms);
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  let fought = 0;
  let liftAt = moves.lift ? moves.lift[0] * sec : Infinity;
  let gunAt = moves.gun[0] * sec;
  let last = -Infinity;
  let still = 0;
  let ding = -1;
  let lifts = 0;
  let guns = 0;
  return {
    step() {
      fought++;
      if (ding >= 0 && --ding === 0) callLift();
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (!boss.g || boss.n > 0 || ding >= 0 || fought - last < moves.apart * sec) return;
      if (fought >= gunAt) {
        const row = rows.find((r) => r >= you.y - 2) ?? rows.at(-1);
        const dir = Math.sign(you.x - boss.x) || boss.f || 1;
        boss.f = dir;
        startSpray(game, BOSS, row, dir);
        if (!guns++) say(barks.gun);
        still = SPRAY_WARN + SPRAY_SWEEP;
        last = fought;
        gunAt = fought + moves.gun[1] * sec;
      } else if (fought >= liftAt && !menLeft()) {
        ding = LIFT_WARN;
        game.fx.push({ k: 'liftbuzz', id: BOSS, x: boss.x + boss.f * 8, y: boss.y - 24, f: boss.f });
        if (!lifts++) say(barks.lift);
        still = 14;
        last = fought;
        liftAt = fought + moves.lift[1] * sec;
      }
    },
    // Standing still with the bell push or the gun in his hands. Never the rifle: he has none.
    keys(k) {
      if (still > 0) still--;
      return still > 0 ? 0 : k & ~(KEY.SKILL | KEY.SKILL2);
    },
  };
}

// Emman's extras (Area 4; `moves` on his fight): his caged bear let loose, a line of snares, and the drive. Like Ken's: each on its own clock,
// never two within `apart` s, and nothing new while the bear is out, so a beginner meets one thing at a time. Same on every difficulty.
// He stands and watches the cage come down, stands to fling the nooses, and stands to blow the horn. His `barks` come the first time only.
export function emmanKit(game, { moves, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { bear: moves.bear[0] * sec, snare: moves.snare[0] * sec, drive: moves.drive[0] * sec };
  const used = { bear: 0, snare: 0, drive: 0 };
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (!boss.g || boss.n > 0 || fought - last < moves.apart * sec || game.bears.some((b) => b.st !== BEAR.FLEE)) return;
      if (fought >= at.bear) {
        const x = looseBear(game, BOSS, you);
        boss.f = Math.sign(x - boss.x) || boss.f;
        game.fx.push({ k: 'whistle', id: BOSS, x: boss.x + boss.f * 8, y: boss.y - 30, f: boss.f });
        done('bear', CAGE_WARN);
      } else if (fought >= at.snare) {
        const to = setSnares(game, BOSS, you);
        boss.f = Math.sign(you.x - boss.x) || boss.f;
        game.fx.push({ k: 'snarethrow', id: BOSS, x: boss.x + boss.f * 10, y: boss.y - 24, f: boss.f, to });
        done('snare', 15);
      } else if (fought >= at.drive) {
        boss.f = you.x < W / 2 ? 1 : -1;
        startDrive(game, BOSS, you.x < W / 2 ? -1 : 1);
        done('drive', DRIVE_WARN);
      }
    },
    keys(k) {
      if (still > 0) still--;
      return still > 0 ? 0 : k;
    },
  };
}

// Bourbon's extras (Area 6; `moves` on his fight): the Groundswell, a Standing Stone under you, and his little ones. Like Emman's: each on its own
// clock, never two within `apart` s, and nothing new while his little ones are about. Same on every difficulty. His `barks` come the first time only.
// He stands for each: for the swell he leaps at the end of it and comes down on the heave.
export function mossKit(game, { moves, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { sink: moves.sink[0] * sec, lash: moves.lash[0] * sec, little: moves.little[0] * sec, shift: moves.shift ? moves.shift[0] * sec : Infinity };
  const used = { sink: 0, lash: 0, little: 0 };
  // Dev `&bk=sink|lash|little`: that move 2 s in and every 10 s, no shifts; `&bk=last`: his last life from the start. For stills.
  const dev = typeof location !== 'undefined' && new URLSearchParams(location.search).get('bk');
  if (dev && dev in used) {
    moves = { ...moves, [dev]: [2, 10] };
    Object.assign(at, { [dev]: 2 * sec, shift: Infinity });
  }
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  // The Last Stone: 0 not yet, 1 sending the grove home first, 2 running, 3 done.
  let ult = 0;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (dev === 'last' && boss.lives > 1) boss.lives = 1;
      const grove = game.grove;
      if (ult === 2) {
        if (!grove?.ls) ult = 3;
        return;
      }
      if (!boss.g || boss.n > 0) return;
      const moving = grove && grove.t < GROVE_END;
      // His last life: the grove home to A if it isn't there, then The Last Stone once nothing is sinking.
      if (moves.last && ult < 2 && boss.lives === 1) {
        if (moving) return;
        if (grove && grove.to !== 0 && ult === 0) {
          ult = 1;
          startShift(game, BOSS, 0);
          still = GROVE_END;
          return;
        }
        if (!game.sinks.length && startLastStone(game, BOSS)) {
          ult = 2;
          say(barks.last);
        }
        return;
      }
      // The grove moves on its own clock, ahead of everything, little ones about or not; the rest wait `apart` after it. Never while a
      // slab is sinking.
      if (fought >= at.shift && !moving && !game.sinks.length) {
        boss.f = Math.sign(you.x - boss.x) || boss.f;
        say(barks.shift?.[startShift(game, BOSS)]);
        still = GROVE_END;
        last = fought;
        at.shift = fought + moves.shift[1] * sec;
        return;
      }
      if (moving || fought - last < moves.apart * sec || game.littles.some((b) => b.st < LITTLE.FLAT)) return;
      boss.f = Math.sign(you.x - boss.x) || boss.f;
      if (fought >= at.sink && you.g) {
        // Not his own slab: he waits for you to be on another.
        if (sinkSlab(game, BOSS, you) >= 0) done('sink', 12);
      } else if (fought >= at.lash) {
        startLash(game, BOSS, you);
        done('lash', LASH_WARN);
      } else if (fought >= at.little) {
        dropLittles(game, BOSS, you);
        done('little', LITTLE_WARN);
      }
    },
    // Standing through every wind-up, and the whole of The Last Stone.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || ult === 2 ? 0 : k;
    },
  };
}

// Seedea's extras (her fight on The Tide Steps, a test fight for now: no area of Chapter 1 holds her; `moves` on SEEDEA_FIGHT): Undertow,
// Blowholes and Breaker on their own clocks, never two within `apart` s; Spring Tide once, on her last life. She stands for each move's
// warning, and through the whole of Spring Tide. Her `barks` come the first time only. Every number here is mine (the design doc).
export function seedeaKit(game, { moves, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { under: moves.under[0] * sec, blow: moves.blow[0] * sec, brk: moves.brk[0] * sec };
  const used = { under: 0, blow: 0, brk: 0 };
  // Dev `&bk=under|blow|brk`: that move 2 s in and every 10 s; `&bk=last`: her last life from the start. For stills.
  const dev = typeof location !== 'undefined' && new URLSearchParams(location.search).get('bk');
  if (dev && dev in used) {
    moves = { ...moves, [dev]: [2, 10] };
    at[dev] = 2 * sec;
  }
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  // Spring Tide: 0 not yet, 1 running, 2 done.
  let ult = 0;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (dev === 'last' && boss.lives > 1) boss.lives = 1;
      if (ult === 1) {
        if (!game.tide) ult = 2;
        return;
      }
      if (!boss.g || boss.n > 0 || boss.i > 0) return;
      if (ult === 0 && boss.lives === 1) {
        if (startSpringTide(game, BOSS)) {
          ult = 1;
          say(barks.last);
        }
        return;
      }
      if (fought - last < moves.apart * sec || game.unders.length || game.blows.length || game.breaks.length) return;
      boss.f = Math.sign(you.x - boss.x) || boss.f;
      const low = you.g && you.y >= UNDER_ROW - 1;
      const onCauseway = you.g && Math.abs(you.y - BREAK_ROW) < 2;
      if (fought >= at.under && low && startUndertow(game, BOSS)) done('under', UNDER_WARN);
      else if (fought >= at.brk && onCauseway && startBreaker(game, BOSS)) done('brk', BREAK_WARN);
      else if (fought >= at.blow && startBlowholes(game, BOSS, you).length) done('blow', JET_WARN);
    },
    // Standing through every warning, and the whole of Spring Tide.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || ult === 1 ? 0 : k;
    },
  };
}

// Rods' extras (Area 8; `moves` on his fight): the Swing, his Gill Nets, and the Flood Tide. Like Bourbon's: each on its own clock, never two
// within `apart` s, and nothing new while the water is in or he's on his line. The nets may still hang when the next move comes (a summon running,
// docs/boss-kits.md rule 5). Same on every difficulty. His `barks` come the first time only.
export function rodsKit(game, { moves, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { swing: moves.swing[0] * sec, gill: moves.gill[0] * sec, flood: moves.flood[0] * sec };
  // Dev `&flood`: a flood 1 s in and every 12 s, whatever he's doing, for stills of it.
  const devFlood = typeof location !== 'undefined' && new URLSearchParams(location.search).has('flood');
  const used = { swing: 0, gill: 0, flood: 0 };
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (devFlood && fought % (12 * sec) === 5 && !game.floods.length) startFlood(game, BOSS);
      if (!boss.g || boss.n > 0 || fought - last < moves.apart * sec || game.floods.length || game.swings.length) return;
      boss.f = Math.sign(you.x - boss.x) || boss.f;
      if (fought >= at.flood) {
        startFlood(game, BOSS);
        // He kicks the plug and is free to run for high ground with the rest of the warning.
        done('flood', 15);
      } else if (fought >= at.swing && you.g && startSwing(game, BOSS, you)) {
        // Only at you on a floor, and only with a safe far end: otherwise it waits, and the nets may go first.
        done('swing', 0);
      } else if (fought >= at.gill) {
        const to = castGills(game, BOSS, you);
        if (!to.length) return;
        game.fx.push({ k: 'gillthrow', id: BOSS, x: boss.x + boss.f * 10, y: boss.y - 26, f: boss.f, to });
        done('gill', 15);
      }
    },
    // Nothing but standing there through a wind-up, and nothing at all while he's on his line.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || game.swings.length ? 0 : k;
    },
  };
}

// Kalpe's extras (Area 19; `moves` on his fight, Adrian picked the four Nov 14): Swing Log, Zipline, Substitution, Falling Hawk. Each on its own
// clock, never two within `apart` s, and nothing new while one is out. The earliest due goes first; one with no room this time waits.
// He stands still through every move but the log, where he only stands for the cut. Barks the first time only. Same on every difficulty.
export function kalpeKit(game, { moves, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const start = { log: startLog, ride: startRide, sub: startSub, hawk: startHawk, sink: startSink };
  const at = Object.fromEntries(Object.keys(start).map((k) => [k, moves[k][0] * sec]));
  const used = {};
  let fought = 0;
  let last = -Infinity;
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (!boss.g || boss.n > 0 || fought - last < moves.apart * sec || game.kalpe.length) return;
      for (const k of Object.keys(at).filter((k) => fought >= at[k]).sort((a, b) => at[a] - at[b])) {
        if (!start[k](game, BOSS, you)) continue;
        if (!used[k]++) say(barks[k]);
        last = fought;
        at[k] = fought + moves[k][1] * sec;
        return;
      }
    },
    keys(k) {
      return game.kalpe.some((m) => m.kind !== 'log' || m.t < TLOG_CUT) ? 0 : k;
    },
  };
}

// Shade's extras (Area 11; `moves` on her fight): Behind You, the Veils, and Snuff. Like Rods': each on its own clock, never two within `apart` s,
// and nothing new while the dark is down or her curl is out. The veils may still hang when the next move comes. Same on every difficulty.
// Through every wind-up she stands still and shows, half out of hiding (`wu`, mine): that's the moment to shoot her. Barks the first time only.
export function shadeKit(game, { moves, barks = {}, proc }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { lurk: moves.lurk[0] * sec, veil: moves.veil[0] * sec, snuff: moves.snuff[0] * sec };
  const used = { lurk: 0, veil: 0, snuff: 0 };
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  let procd = false;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      // Never showing through the Procession: she's one of the figures.
      if (boss) boss.wu = !game.procs.length && (still > 0 || game.lurks.length) ? 1 : 0;
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (game.procs.length) return;
      // The Procession: once, the first time she's on a floor with one heart left, after her respawn's blink.
      if (proc && !procd && boss.lives === 1 && boss.g && boss.i <= 0 && boss.n <= 0 && !game.snuffs.length && !game.lurks.length) {
        const spots = proc.spots.filter(([x, y]) => Math.hypot(x - you.x, y - you.y) > 90);
        procd = true;
        startProcession(game, BOSS, spots, Math.floor(Math.random() * spots.length));
        say(barks.proc);
        still = 0;
        last = fought;
        return;
      }
      // Not while she's still blinking from a respawn or a dash, either: that would break her curl at once.
      if (!boss.g || boss.n > 0 || boss.i > 0 || fought - last < moves.apart * sec || game.snuffs.length || game.lurks.length) return;
      boss.f = Math.sign(you.x - boss.x) || boss.f;
      if (fought >= at.snuff) {
        startSnuff(game, BOSS);
        done('snuff', SNUFF_WARN);
      } else if (fought >= at.lurk && startLurk(game, BOSS, you)) {
        // Only at you on a floor: otherwise it waits, and the veils may go first.
        done('lurk', LURK_WARN);
      } else if (fought >= at.veil) {
        if (!cutVeils(game, BOSS, you).length) return;
        game.fx.push({ k: 'veilcut', id: BOSS, x: boss.x + boss.f * 8, y: boss.y - 30, f: boss.f });
        done('veil', VEIL_WARN);
      }
    },
    // Nothing but standing there through a wind-up, and nothing while her curl is out.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || game.lurks.length || game.procs.length ? 0 : k;
    },
  };
}

// Mae's extras (Area 17; `moves` on her fight): Lantern Fall, The Twirl and Umbrella Glide, each on its own clock, never two within `apart` s,
// and nothing new while she's twirling or gliding. Lantern fire may still burn when the next move comes (Hard stage: different ways can overlap).
// The Long Glide (`soar`, Adrian's) comes once, on her respawn after the life that leaves her `soar` hearts, as soon as she's down on the crane's
// top; until it's over she presses nothing and nothing else starts. Same on every difficulty. Barks the first time only.
export function maeKit(game, { moves, soar, barks = {} }) {
  const sec = STEPS_PER_SEC;
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  const at = { lantern: moves.lantern[0] * sec, twirl: moves.twirl[0] * sec, glide: moves.glide[0] * sec };
  const used = { lantern: 0, twirl: 0, glide: 0, soar: 0 };
  let fought = 0;
  let last = -Infinity;
  let still = 0;
  // 0: not yet, 1: waiting for her to land on the crane's top, 2: done.
  let soared = 0;
  let home = false;
  const busy = () => game.twirls.length || game.glides.length || game.soars.length || soared === 1;
  const done = (k, hold) => {
    if (!used[k]++) say(barks[k]);
    still = hold;
    last = fought;
    if (moves[k]) at[k] = fought + moves[k][1] * sec;
  };
  return {
    step() {
      fought++;
      const boss = game.players[BOSS];
      const you = game.players[HUMAN];
      if (!boss || boss.lives <= 0 || game.over || !you || you.lives <= 0) return;
      if (soar && !soared && boss.lives <= soar) soared = 1;
      if (soared === 1) {
        // Her respawn drops her on the crane's top deck (SPAWN_X); once her feet are down there, she goes.
        const top = Math.min(...PLATFORMS.filter((pl) => boss.x > pl.x && boss.x < pl.x + pl.w).map((pl) => pl.y));
        if (boss.g && boss.y === top && startSoar(game, BOSS)) {
          soared = 2;
          done('soar', 0);
        }
        return;
      }
      // Down on the rock after the Long Glide, she glides straight back along the bottom row to her tower on the right (Adrian, Nov 8).
      if (soared === 2 && !home && !game.soars.length) {
        if (startGlide(game, BOSS, you, 1)) {
          home = true;
          done('glide', GLIDE_WARN);
        }
        return;
      }
      if (!boss.g || boss.n > 0 || boss.i > 0 || fought - last < moves.apart * sec || busy()) return;
      boss.f = Math.sign(you.x - boss.x) || boss.f;
      if (fought >= at.glide && startGlide(game, BOSS, you)) {
        // Only along a row you share: otherwise it waits, and the others may go first.
        done('glide', GLIDE_WARN);
      } else if (fought >= at.twirl && Math.hypot(you.x - boss.x, you.y - boss.y) < TWIRL_R + 120) {
        // Only with you near enough to feel it.
        startTwirl(game, BOSS);
        done('twirl', TWIRL_END);
      } else if (fought >= at.lantern && dropLanterns(game, BOSS, you).length) {
        done('lantern', LANTERN_WARN);
      }
    },
    // Nothing but standing there through a wind-up, and nothing at all while she twirls, glides, or waits to.
    keys(k) {
      if (still > 0) still--;
      return still > 0 || busy() ? 0 : k;
    },
  };
}

// ---------- Mech William (Area 14, docs/mech.md) ----------
// A stage change freezes everything about 150 ms (hit-stop) before the plates burst off.
export const MECH_HOLD = 5;
// His knockout is its own little film before the hit list (Adrian's beats, my timings): the slow tip over the edge, the dome blowing off,
// the fall into the metal and the steam, then quiet while William crawls out.
export const WRECK_STEPS = STEPS_PER_SEC * 7;
const secsOf = (n) => Math.round(n * STEPS_PER_SEC);
// Mine: how long each part of each move lasts. The client reads the same numbers to animate them. Every warning at least 1 s (Area 19 is
// in docs/boss-kits.md's "hard" band).
export const MECH_TIMES = {
  crouch: secsOf(0.6),
  land: secsOf(0.45),
  charge: secsOf(1.5),
  vent: secsOf(0.7),
  hum: secsOf(1.0),
  reach: secsOf(0.55),
  recover: secsOf(0.5),
  walk: secsOf(4),
  plant: secsOf(0.7),
  unplant: secsOf(0.5),
  warn: secsOf(2),
  burn: secsOf(4),
  burn3: secsOf(5),
  cool: secsOf(1),
  bark: secsOf(0.8),
  stagger: secsOf(0.9),
  // Dec 7, the new kit.
  chargeUp: secsOf(1.0),
  crash: secsOf(1.3),
  shellGap: secsOf(0.42),
  rocketGap: secsOf(0.35),
  ventUp: secsOf(1.0),
  spinUp: secsOf(1.0),
  spin: secsOf(3),
  discUp: secsOf(1.0),
  discNear: secsOf(0.3),
  discAfter: secsOf(0.45),
  // Dec 9 (Adrian: don't get caught fast; inside the scanner's radius you're outlined, he knows and you know he knows; far off it
  // loses you; it lasts until it finds you): the mast up 1 s after you vanish, the lock filling over 4 s inside its reach.
  scanAt: secsOf(1),
  scanUp: secsOf(0.8),
  scanHold: secsOf(1.5),
  lock: secsOf(4),
  plug: secsOf(1.4),
  twoArm: secsOf(0.6),
  twoSweep: secsOf(0.8),
  twoShot: secsOf(2.4),
  // The jets (Dec 7, Adrian: no walking on air; the Charge flies): lit before he leaves the floor.
  jetUp: secsOf(0.35),
  // Dec 9 (Adrian's picks, numbers mine). Overheated after the beam, the Charge and the minigun; longer after the lens backfires, longest
  // after Meltdown.
  hot: secsOf(2.2),
  hotLens: secsOf(3),
  hotMelt: secsOf(4.5),
  // The hoist at a stage change: the hook down onto his back, then up he goes.
  hookDown: secsOf(0.8),
  lift: secsOf(1.4),
  hangShot: secsOf(4.5),
  // Meltdown: up to the bay's far end, the warning (the light shows where it can't reach), the burn, down.
  meltFly: secsOf(1.6),
  meltWarn: secsOf(3),
  meltFire: secsOf(4),
  // Stage 2's mend (Adrian: no hits for 5 s and he gets two bars back): the torch shows this long before.
  mendTell: secsOf(3.5),
  mend: secsOf(5),
};
// Dec 9: where he hangs from the crane (feet), where Meltdown holds him (feet), how far in from the floor's end; two bars of armour (the
// bar has 10); how near a socket J pulls it. Mine.
const HANG_Y = 228;
const MELT_Y = 190;
const MELT_IN = 70;
const MEND = 14;
const SOCKET_REACH = 30;
// The scanner's reach round him (Dec 9, mine): inside it a hidden foe is lit and the lock fills; outside it drains twice as fast.
export const SCAN_R = 380;
// The ring's centre: his chest, this far over his feet.
export const SCAN_Y = 60;
// His jet hop over a hole: how high its arc, how fast across, how far onto the far piece he sets down, how soon he'll hop again. And how
// close to a lip his front foot goes before he stops. The Charge flies this high over the floor. Mine.
const JET_HIGH = 70;
const JET_SPEED = 6;
const JET_LAND = 48;
const JET_GAP = secsOf(1.6);
const JET_FOOT = 34;
const CHARGE_HOVER = 30;
const CHARGE_ACC = 1.1;
const CHARGE_BRAKE = 0.9;
// Mine: the gap before a move can come again, and the first time each can come (from the fight's start, or from stage 2 for the stage 2
// moves). Never two big moves at once, a breath between; the disc is its own clock.
const MECH_GAPS = { slam: secsOf(9), beam: secsOf(12), mortar: secsOf(13), charge: secsOf(15), spin: secsOf(13), rockets: secsOf(19), magnet: secsOf(18), vent: secsOf(11), furnace: secsOf(45) };
// His hand shield (Dec 9): 3 hits inside 2.5 s raise it; it can come again 20 s after it went up (it stands 1.4 s opening + 3 s).
const HAND = { hits: 3, window: 2.5, gap: 20 };
const MECH_FIRST = { slam: secsOf(4), beam: secsOf(9), mortar: secsOf(2.5), charge: secsOf(6), spin: secsOf(12), rockets: secsOf(3), magnet: secsOf(9), vent: secsOf(6), furnace: Infinity };
const STAGE2 = ['rockets', 'magnet', 'vent', 'furnace'];
const MECH_BREATH = secsOf(1.0);
// His minigun between moves: a burst of BURST rounds, one every BURST_GAP steps, every BURST_EVERY or so while he can see you.
const BURST = 5;
const BURST_GAP = 3;
const BURST_EVERY = [secsOf(1.4), secsOf(2.3)];
// Two on his last life (Dec 7): its arm over its scaffold deck, its shot along the floor from its hip.
const TWO_ARM = { x0: 410, x1: 660, y: 270 };
const TWO_SHOT = { x: 600, y: 398, f: 1 };
// Moves that plant him: he can't walk or shoot, only swing the disc.
const PLANTED = new Set(['mortar', 'rockets', 'furnace']);
// Moves the disc may cut into: nothing, planted ones, the magnet's pull (that's the point of it).
const DISC_OK = new Set(['mortar', 'rockets', 'magnet', 'furnace']);

// His moves, his minigun, his disc and what he does to your gear, run once a step from the fight, plus the filter on his keys.
// Same moves on every difficulty (CLAUDE.md); the level only changes how often he looks for a move and how well he picks one.
export function mechKit(game, stop, level) {
  const T = MECH_TIMES;
  const cfg = stop.mech;
  const lines = stop.lines ?? {};
  const plats = MAPS[stop.map].platforms;
  // The bay floor is pieces with holes he strides over (Dec 7, later): `floor` is its whole run, end to end.
  const bigs = plats.filter((l) => l.big);
  const floor = { x: Math.min(...bigs.map((l) => l.x)), y: bigs[0].y, w: Math.max(...bigs.map((l) => l.x + l.w)) - Math.min(...bigs.map((l) => l.x)) };
  const brain = newMechBrain(level);
  const m = game.mech;
  const ready = { ...MECH_FIRST };
  const said = new Set();
  let fought = 0;
  let move = null;
  let lastEnd = 0;
  let hold = 0;
  let stage = 1;
  let lives = null;
  let burstAt = secsOf(2);
  let burst = 0;
  let near = 0;
  let rev = -1;
  let discReady = 0;
  let hidFor = 0;
  let scan = -1;
  let lock = 0;
  let lit = false;
  let unhid = 0;
  let seenX = null;
  let netWas = 0;
  let twoDone = false;
  let jet = null;
  let jetWant = 0;
  let jetReady = 0;
  // Dec 9: the stage his hoist is owed (0 none), the last step his armour went down, the mend's torch lit, J last step.
  let hoistDue = 0;
  let unplugged = false;
  let hurtAt = 0;
  let arWas = null;
  let tell = false;
  let jWas = 0;
  // His hand shield (Dec 9, Adrian: up when you hurt him, a long cooldown since it's strong): hits since, when it may come again.
  const hurts = [];
  let hurtSeen = m.hurt ?? 0;
  let handReady = 0;
  const boss = () => game.players[BOSS];
  const foe = () => game.players[HUMAN];
  // Dec 10: the crane hooks you swing on (mechhook.js).
  const hooks = createHooks(game, foe());
  const say = (text) => text && game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text });
  // A line the first time something happens, never again.
  const once = (key) => {
    if (said.has(key)) return;
    said.add(key);
    say(lines[key]);
  };
  const fx = (k, more) => {
    const b = boss();
    game.fx.push({ k, id: BOSS, x: b.x, y: b.y, f: b.f, ...more });
  };
  const start = (k, more) => {
    move = { k, t: 0, s0: 0, sub: '', ...more };
    if (k === 'slam') fx('crouch');
  };
  const sub = (name) => {
    move.sub = name;
    move.s0 = move.t;
  };
  // Ken's net on him while he stands (Dec 9, mine): whatever he was doing waits where it was (the move, the disc's spin-up, the
  // minigun) while he saws out of it (1 s) (mech.js draws that), then carries on. In the air (a Charge, the hoist) it runs on. The same
  // through the hook's tug of war (`tugStep`): both hands on the line.
  const held = (b) => (b.n > 0 && b.g) || !!m.tug;
  const end = () => {
    if (move.k in MECH_GAPS) ready[move.k] = fought + MECH_GAPS[move.k];
    move = null;
    lastEnd = fought;
  };
  const face = (b, f) => {
    if (Math.abs(f.x - b.x) > 6) b.f = Math.sign(f.x - b.x);
  };
  const dirKey = (d) => (d < 0 ? KEY.LEFT : d > 0 ? KEY.RIGHT : 0);
  const onFloor = (p) => p.g && p.y === floor.y && bigs.some((l) => p.x > l.x && p.x < l.x + l.w);
  const overFloor = (x) => bigs.some((l) => x > l.x && x < l.x + l.w);
  // A hole ahead: he stops with his front foot at the lip and asks to jet over (`jetWant`).
  function lip(b, k) {
    const d = k & KEY.LEFT ? -1 : k & KEY.RIGHT ? 1 : 0;
    if (!d || !b.g || b.y !== floor.y || k & KEY.JUMP || overFloor(b.x + d * JET_FOOT)) return k;
    jetWant = d;
    return k & ~(KEY.LEFT | KEY.RIGHT);
  }
  // Up on his jets, over the hole on an arc, down on the next piece. The room carries him; the sim's gravity is undone every step.
  function jetOver(b, d) {
    const next = bigs.filter((l) => (d > 0 ? l.x > b.x : l.x + l.w < b.x)).sort((p, q) => d * (p.x - q.x))[0];
    if (!next) return;
    const x1 = d > 0 ? next.x + JET_LAND : next.x + next.w - JET_LAND;
    jet = { t: 0, x0: b.x, x1, n: Math.max(secsOf(0.6), Math.round(Math.abs(x1 - b.x) / JET_SPEED)) };
    b.f = d;
    fx('jetup', { f: d });
  }
  function jetStep(b) {
    jet.t++;
    b.vx = 0;
    if (jet.t <= T.jetUp) return;
    const u = Math.min(1, (jet.t - T.jetUp) / jet.n);
    b.x = jet.x0 + (jet.x1 - jet.x0) * u * u * (3 - 2 * u);
    b.y = floor.y - JET_HIGH * Math.sin(Math.PI * u);
    b.vy = 0;
    b.g = u >= 1;
    if (u < 1) return;
    b.y = floor.y;
    jet = null;
    jetReady = fought + JET_GAP;
    fx('jetland');
  }
  // He can't see you: hidden, and not lit by his scanner.
  const blind = (f) => (f.iv > 0 || f.vr > 0) && !lit;
  // In the disc's reach: in front of him or just behind, up to the ledge over his head.
  const inReach = (b, f) => Math.abs(f.x - b.x) < DISC_REACH + 6 && f.y > b.y - DISC_HIGH && f.y < b.y + 10;
  // Where to drop a shell or a rocket on you: where you stand, a little either side.
  const spotOn = (f, spread) => ({ x: f.x + (Math.random() - 0.5) * spread, y: f.g ? f.y : floorUnder(f.x, f.y) });
  const floorUnder = (x, y) => plats.filter((l) => l.y >= y - 2 && x > l.x && x < l.x + l.w).reduce((lo, l) => Math.min(lo, l.y), floor.y);

  function pick(b, f) {
    if (fought - lastEnd < MECH_BREATH || fought % Math.max(2, level.think) || !b.g || b.n > 0 || b.hk > 0 || b.jw > 0 || f.lives <= 0 || rev >= 0 || m.tug || haul >= 0) return;
    // Hidden and out of the scanner's reach: he can't see you, so nothing aimed at you (Dec 9).
    if (blind(f)) return;
    const st = mechStage(b);
    const dx = f.x - b.x;
    const adx = Math.abs(dx);
    const can = (k) => fought >= ready[k] && (st >= 2 || !STAGE2.includes(k));
    const youFloor = onFloor(f);
    const opts = [];
    if (st >= 2 && can('furnace')) opts.push(['furnace', 9]);
    if (can('mortar') && (adx > 200 || f.y < b.y - 60)) opts.push(['mortar', 4]);
    if (can('rockets')) opts.push(['rockets', 4.5]);
    if (can('charge') && youFloor && adx > 260) opts.push(['charge', 4]);
    if (can('slam') && youFloor && adx < 420) opts.push(['slam', 3.5]);
    if (can('beam') && ((youFloor && adx > 180) || (st === 3 && f.y < b.y && adx > 150))) opts.push(['beam', 3]);
    if (can('spin') && adx > 160 && adx < 900) opts.push(['spin', 3]);
    if (can('magnet') && (adx > 300 || !youFloor)) opts.push(['magnet', 2.5]);
    if (can('vent') && adx < 280) opts.push(['vent', 3]);
    // Dev (stills of one move): ?mv=beam makes it his only move, ready every time.
    const only = typeof location !== 'undefined' && new URLSearchParams(location.search).get('mv');
    if (only) opts.splice(0, opts.length, [only, 1]);
    if (!opts.length) return;
    // A move kept waiting gains a point every 6 s past ready (up to 3), so the light ones (the beam) still get their turn on Very hard
    // and Extreme, where there's no noise and the heaviest ready move always won.
    const best = opts.map(([k, w]) => [k, w + Math.min(3, Math.max(0, fought - (ready[k] ?? fought)) / secsOf(6)) + (Math.random() * level.noise) / 12]).sort((a, z) => z[1] - a[1])[0][0];
    if (best !== 'furnace') face(b, f);
    // The hop lands about 80 on (one jump at his pace): straight up if that's over a hole.
    if (best === 'slam') start('slam', { dir: adx > 50 && overFloor(b.x + Math.sign(dx) * 80) && overFloor(b.x + Math.sign(dx) * 100) ? Math.sign(dx) : 0 });
    else if (best === 'beam') {
      start('beam', { sweep: st === 3 });
      m.lens = 0;
      fx('beamcharge', { sweep: st === 3 });
    } else if (best === 'magnet') {
      start('magnet');
      once('magnet');
      fx('magnethum');
    } else if (best === 'mortar') {
      start('mortar', { n: 2 + st, fired: 0 });
      sub('plant');
      once('mortar');
      fx('plant');
    } else if (best === 'rockets') {
      start('rockets', { fired: 0 });
      sub('plant');
      once('rockets');
      fx('plant');
    } else if (best === 'charge') {
      start('charge', { d: Math.sign(dx) || b.f });
      once('charge');
      fx('chargeup', { f: Math.sign(dx) || b.f });
    } else if (best === 'spin') {
      start('spin', { a: 0 });
      fx('spinup');
    } else if (best === 'vent') {
      start('vent');
      once('vent');
      fx('ventup');
    } else {
      start('furnace');
      sub('walk');
    }
  }

  // The angle from his gun to you.
  const aimAt = (b, f) => Math.atan2(f.y - 20 - (b.y - MECH_GUN_Y), (f.x - b.x) * b.f || 1);

  function advance(b, f) {
    const t = move.t;
    if (move.k === 'slam') {
      if (t > T.crouch && !b.g) move.air = true;
      if (move.air && b.g && move.landed === undefined) {
        move.landed = t;
        slamWave(game, b);
      }
      if ((move.landed !== undefined && t >= move.landed + T.land) || t > T.crouch + secsOf(2.5)) end();
    } else if (move.k === 'beam') {
      const dur = move.sweep ? SWEEP_STEPS : BEAM_STEPS;
      if (t === T.charge) fireBeam(game, b, move.sweep);
      if (t === T.charge + dur) fx('beamvent');
      // The lens (Dec 9): shots on it while it charges; enough and it blows back in his face.
      if (t < T.charge && m.lens >= LENS_HITS) {
        m.lens = -1;
        fx('backfire', { x: b.x + b.f * 90, y: b.y - 28 });
        push(game, b, -b.f * 24, -6, HUMAN, 5);
        once('lens');
        end();
        return hot(b, T.hotLens);
      }
      if (t === T.charge) m.lens = -1;
      if (t >= T.charge + dur + T.vent) {
        end();
        return hot(b, T.hot);
      }
    } else if (move.k === 'hot') {
      if (t % secsOf(0.5) === 0) fx('hotpuff');
      if (t >= move.n) {
        b.oh = 0;
        end();
      }
    } else if (move.k === 'hoist') {
      hoistStep(b, move.t - move.s0);
    } else if (move.k === 'melt') {
      meltStep(b, move.t - move.s0);
    } else if (move.k === 'magnet') {
      if (t === T.hum) {
        m.pull = MAGNET_STEPS;
        fx('magnetpull');
      }
      // Pulled in, then blown out: the vent straight after (Dec 7, was the Slam).
      if (t >= T.hum + MAGNET_STEPS) {
        end();
        start('vent');
        fx('ventup');
      }
    } else if (move.k === 'vent') {
      if (t === T.ventUp) startVent(game, b);
      if (t >= T.ventUp + T.recover + secsOf(0.3)) end();
    } else if (move.k === 'mortar') {
      const into = t - move.s0;
      if (move.sub === 'plant' && into >= T.plant) sub('fire');
      else if (move.sub === 'fire') {
        if (into % T.shellGap === 0 && move.fired < move.n) {
          const at = spotOn(f, 90);
          lobShell(game, b, at.x, at.y);
          move.fired++;
        }
        if (move.fired >= move.n && into >= move.n * T.shellGap + secsOf(0.3)) sub('unplant');
      } else if (move.sub === 'unplant' && into >= T.unplant) end();
    } else if (move.k === 'rockets') {
      const into = t - move.s0;
      if (move.sub === 'plant' && into >= T.plant) sub('fire');
      else if (move.sub === 'fire') {
        if (into % T.rocketGap === 0 && move.fired < 4) launchRocket(game, b, move.fired++);
        if (move.fired >= 4 && into >= 4 * T.rocketGap + secsOf(0.4)) sub('unplant');
      } else if (move.sub === 'unplant' && into >= T.unplant) end();
    } else if (move.k === 'charge') {
      if (t < T.chargeUp) face(b, { x: b.x + move.d * 100 });
      if (t === T.chargeUp) startCharge(game, b, move.d);
      // Dec 7 (Adrian): he flies it on his jets, low over the floor and its holes, end to end; up over 6 steps, down over the last 6.
      if (t >= T.chargeUp && !move.crashed) {
        const half = bodySize(b).w / 2;
        const stop = move.d > 0 ? floor.x + floor.w - half - 6 : floor.x + half + 6;
        // Dec 10 (Adrian: "unreal, corny"): he builds speed off the brace and brakes into the stop, no full speed in one step.
        const left = Math.max(0, (stop - b.x) * move.d);
        const was = move.v ?? 3;
        move.v = Math.min(was + CHARGE_ACC, CHARGE_SPEED * 1.25, 2 + Math.sqrt(2 * CHARGE_BRAKE * left));
        move.brake = move.v < was;
        b.x += move.d * move.v;
        b.vx = 0;
        b.vy = 0;
        const lift = Math.min(1, (t - T.chargeUp) / 6, Math.max(0, (stop - b.x) * move.d) / (CHARGE_SPEED * 6));
        b.y = floor.y - CHARGE_HOVER * lift;
        b.g = false;
        if ((b.x - stop) * move.d >= 0) {
          b.y = floor.y;
          b.g = true;
          b.x = stop;
          move.crashed = t;
          m.charge = null;
          fx('chargecrash', { f: move.d });
          game.smash?.(b.x + move.d * 60, b.y - 80, 120);
        }
      }
      if (move.crashed && t >= move.crashed + T.crash) {
        end();
        return hot(b, T.hot);
      }
    } else if (move.k === 'spin') {
      if (t === 0) move.a = aimAt(b, f);
      if (t >= T.spinUp && t < T.spinUp + T.spin) {
        // He walks the stream onto you, slowly: get out of its line, or dash through.
        const want = aimAt(b, f);
        move.a += Math.max(-0.02, Math.min(0.02, want - move.a));
        if (t % 2 === 0) miniRound(game, b, move.a + (Math.random() - 0.5) * 0.05);
      }
      if (t >= T.spinUp + T.spin + T.recover) {
        end();
        return hot(b, T.hot);
      }
    } else if (move.k === 'stagger') {
      if (t >= (move.n ?? T.stagger)) end();
    } else if (move.k === 'two') {
      if (t === T.plug) {
        twoWakes(game, b, { ...TWO_ARM, at: T.twoArm, len: T.twoSweep }, { ...TWO_SHOT, at: T.twoShot });
        fx('twowake');
      }
      if (t >= T.plug + T.twoShot + BEAM_STEPS + secsOf(0.6)) end();
    } else if (move.k === 'furnace') {
      const into = t - move.s0;
      if (move.sub === 'walk') {
        if ((Math.abs(b.x - cfg.spot.x) < 10 && b.y === cfg.spot.y && b.g) || into >= T.walk) {
          sub('plant');
          b.vx = 0;
          fx('plant');
        }
      } else if (move.sub === 'plant' && into >= T.plant) {
        sub('warn');
        m.heat = HEAT_WARN;
        say(lines.furnace);
        fx('heatwarn');
      } else if (move.sub === 'warn' && into >= T.warn) {
        sub('burn');
        move.burn = stage === 3 ? T.burn3 : T.burn;
        m.heat = HEAT_BURN;
        fx('heatburn');
      } else if (move.sub === 'burn') {
        if (into === move.burn - MAGNET_STEPS - secsOf(0.4)) {
          m.pull = MAGNET_STEPS;
          fx('magnetpull');
        }
        if (into >= move.burn) {
          sub('cool');
          m.heat = HEAT_COOL;
          fx('heatcool');
        }
      } else if (move.sub === 'cool' && into >= T.cool) {
        m.heat = 0;
        end();
      }
      if (move && move.sub !== 'walk') face(b, f);
    }
    if (move) move.t++;
  }

  // Overheated (Dec 9, Adrian's pick 1): down on a knee, his vents open, the core bare; hits wear him three times over and in stage 3
  // move him in full (sim.js `oh`).
  function hot(b, n) {
    // A stage change is waiting: the hoist comes first.
    if (hoistDue) return;
    start('hot', { n });
    b.oh = 1;
    fx('overheat');
  }

  // The hoist at a stage change (Dec 9, Adrian's picks 5 and 7): the crane's hook takes him up off the floor behind his shield, cables
  // from his back to sockets on the ledges; walk to each and pull it out with J. The last one out drops him.
  function startHoist(b, st) {
    hoistDue = 0;
    Object.assign(m, { beam: null, charge: null, disc: null, pull: 0 });
    if (m.tug) endTug(foe());
    haul = -1;
    m.lens = -1;
    rev = -1;
    burst = 0;
    b.oh = 0;
    move = null;
    start('hoist', { st, x: b.x, y0: b.y, sockets: cfg.sockets[st].map(([x, y]) => ({ x, y, out: 0 })), shot: T.hookDown + T.lift + secsOf(1.5) });
    sub('hook');
    say(lines.hoist);
    fx('hookdown');
  }
  function hoistStep(b, into) {
    b.vx = 0;
    if (move.sub === 'hook') {
      if (into >= T.hookDown) {
        sub('lift');
        fx('hooklatch');
      }
      return;
    }
    if (move.sub === 'lift' || move.sub === 'hang') {
      const u = move.sub === 'lift' ? Math.min(1, into / T.lift) : 1;
      b.x = move.x;
      b.y = move.y0 + (HANG_Y - move.y0) * u * u * (3 - 2 * u);
      b.vy = 0;
      b.g = false;
      if (move.sub === 'lift' && u >= 1) sub('hang');
      // Hung, he still fights: the minigun (bursts) and a pair of rockets now and then.
      if (move.sub === 'hang' && move.t >= move.shot) {
        move.shot = move.t + T.hangShot;
        for (let i = 0; i < 2; i++) launchRocket(game, b, i + 1);
        fx('rocketsgo');
      }
      return;
    }
    // 'drop': let go, he falls to the floor under him and lands hard; into stage 3, Meltdown straight after.
    if (b.g) {
      slamWave(game, b);
      fx('hoistcrash');
      hurtAt = fought;
      // Stage 2's moves count from here, not from the break.
      if (move.st === 2) {
        ready.furnace = fought + secsOf(cfg.furnaceFirst);
        for (const k of ['rockets', 'magnet', 'vent']) ready[k] = Math.max(ready[k], fought + MECH_FIRST[k]);
      }
      end();
      if (move?.k !== 'melt' && mechStage(b) === 3) startMelt(b);
    }
  }
  function socketNear(f) {
    if (move?.k !== 'hoist' || move.sub !== 'hang' || !f.g || f.lives <= 0) return null;
    return move.sockets.find((o) => !o.out && f.y === o.y && Math.abs(f.x - o.x) < SOCKET_REACH) ?? null;
  }
  function unplug(o) {
    o.out = 1;
    game.fx.push({ k: 'socketpull', id: HUMAN, x: o.x, y: o.y, f: 1 });
    once('unplug');
    if (move.sockets.some((q) => !q.out)) return;
    // Adrian, Dec 9: the cables are his repairs; with them all out he never mends again.
    unplugged = true;
    boss().ms = 0;
    sub('drop');
    fx('hooklet');
  }

  // Meltdown (Dec 9, Adrian's pick 6, at stage 3's start): up on his jets to the bay's far end from you, a warning while the light shows
  // where it can't reach, then a beam that fills the bay; only a solid piece between you and him keeps it off (sim.js `shaded`). Then he
  // comes down spent.
  function startMelt(b) {
    const f = foe();
    const right = f.x < floor.x + floor.w / 2;
    const hx = right ? floor.x + floor.w - MELT_IN : floor.x + MELT_IN;
    b.ms = 1;
    start('melt', { x0: b.x, y0: b.y, hx, d: right ? -1 : 1 });
    sub('fly');
    fx('jetup', { f: right ? 1 : -1 });
  }
  function meltStep(b, into) {
    b.vx = 0;
    if (move.sub === 'fly' || move.sub === 'warn' || move.sub === 'fire') {
      const u = move.sub === 'fly' ? Math.min(1, into / T.meltFly) : 1;
      const e = u * u * (3 - 2 * u);
      b.x = move.x0 + (move.hx - move.x0) * e;
      b.y = move.y0 + (MELT_Y - move.y0) * e - 60 * Math.sin(Math.PI * u);
      b.vy = 0;
      b.g = false;
      b.f = u < 0.7 ? Math.sign(move.hx - move.x0) || b.f : move.d;
    }
    if (move.sub === 'fly' && into >= T.meltFly) {
      sub('warn');
      b.f = move.d;
      // The light comes out of his chest; what stands between is fixed now.
      m.melt = { x: b.x + move.d * 20, y: MELT_Y - 64, f: move.d, on: false, hit: [], bl: meltBlocks() };
      say(lines.melt);
      fx('meltwarn');
    } else if (move.sub === 'warn' && into >= T.meltWarn) {
      sub('fire');
      m.melt.on = true;
      fx('meltfire');
    } else if (move.sub === 'fire' && into >= T.meltFire) {
      m.melt = null;
      // What burned is scarred for good: every breakable piece takes a blow.
      for (const l of plats) if (l.brk) game.smash?.(l.x + l.w / 2, l.y + 8, 20);
      b.ms = 0;
      sub('drop');
      fx('meltend');
    } else if (move.sub === 'drop' && b.g) {
      fx('jetland');
      end();
      hot(b, T.hotMelt);
    }
  }

  // Stage 2's mend (Dec 9, Adrian): leave him alone 5 s and he welds two bars back on, never past the half (stage 1 never comes back).
  function mend(b, st) {
    if (arWas !== null && b.ar < arWas) {
      hurtAt = fought;
      tell = false;
    }
    arWas = b.ar;
    if (st !== 2 || unplugged || b.ms || hoistDue || move?.k === 'hoist' || b.ar >= MECH_ARMOUR / 2 || f0().lives <= 0) {
      hurtAt = fought;
      tell = false;
      return;
    }
    const quiet = fought - hurtAt;
    if (quiet >= T.mendTell && !tell) {
      tell = true;
      fx('mendtell');
    }
    if (quiet >= T.mend) {
      b.ar = Math.min(MECH_ARMOUR / 2, b.ar + MEND);
      arWas = b.ar;
      hurtAt = fought;
      tell = false;
      fx('mend');
      once('mend');
    }
  }
  const f0 = () => foe();

  // HAND: hits inside `window` s raise it; it waits `gap` s from raising before it can come again. Numbers mine.
  function hand(b) {
    if (m.hs >= 0 && (b.ms || ++m.hs >= HAND_UP + HAND_FOLD)) m.hs = -1;
    for (; hurtSeen < (m.hurt ?? 0); hurtSeen++) hurts.push(fought);
    while (hurts.length && fought - hurts[0] > secsOf(HAND.window)) hurts.shift();
    // Not while the hook's snap has him off balance (Dec 9): that window is yours.
    if (m.hs >= 0 || b.ms || b.lives <= 0 || fought < handReady || hurts.length < HAND.hits || move?.k === 'stagger') return;
    m.hs = 0;
    handReady = fought + secsOf(HAND.gap);
    hurts.length = 0;
    fx('handup');
  }

  // The Angler's hook (Dec 9, Adrian's picks: a tug of war; hold away and tap J; win and the line snaps and he staggers 1.5 s; lose and
  // he reels you in and the disc swings at once; his pull stronger by difficulty). sim.js starts it (`m.tug`: v 0 his end, 1 yours)
  // and holds you; `you` reads your keys; here he hauls. Mine: every number. TUG_PULL: seconds his pull alone takes from the middle.
  const TUG_PULL = { 16: 3, 12: 2.4, 6: 1.9, 4: 1.5, 2: 1.2 }[level.think] ?? 1.9;
  const TUG_TAP = 0.07;
  const TUG_AWAY = 0.45;
  const TUG_MAX = secsOf(4);
  const TUG_SLIDE = 60;
  let tugTaps = 0;
  let tugAway = false;
  // Steps until a reeled-in thrower reaches his feet (-1: none).
  let haul = -1;
  function tugStep(b, f) {
    if (haul >= 0 && --haul < 0 && f.lives > 0) {
      // At his feet: the disc, all but at once.
      face(b, f);
      rev = Math.max(0, T.discUp - secsOf(0.25));
      fx('discup');
    }
    const tg = m.tug;
    if (!tg) return;
    if (f.lives <= 0 || f.id !== tg.o || b.lives <= 0) return endTug(f);
    tg.t++;
    tg.v = Math.min(1, tg.v + tugTaps * TUG_TAP - (0.5 / secsOf(TUG_PULL)) * (tugAway ? TUG_AWAY : 1));
    tg.a = tugAway ? 1 : 0;
    tugTaps = 0;
    // Losing, you're dragged toward him, heels skidding.
    Object.assign(f, { jw: 2, vx: 0, x: tg.x0 - tg.d * Math.max(0, 0.5 - tg.v) * 2 * TUG_SLIDE });
    if (tg.v >= 1) {
      // It snaps: you stumble back free, he rocks back off balance, open.
      endTug(f);
      Object.assign(f, { vx: tg.d * 4, vy: -5, g: false });
      if (move) end();
      rev = -1;
      burst = 0;
      start('stagger', { n: secsOf(1.5) });
      fx('tugsnap', { x: (b.x + f.x) / 2, y: b.y - 60 });
    } else if (tg.v <= 0 || tg.t >= TUG_MAX) {
      endTug(f);
      reelIn(game, b, f);
      haul = HOOK_PULL;
      fx('tughaul');
      once('hook');
    }
  }
  function endTug(f) {
    m.tug = null;
    tugTaps = 0;
    if (f) f.jw = 0;
  }

  // The disc (Adrian: near him means a huge push, but never at once): stay in its reach and it spins up, then he swings.
  function disc(b, f) {
    if (rev >= 0) {
      // Netted on his feet: the spin-up waits (Dec 9, `held`).
      if (held(b)) return;
      rev++;
      // He keeps turning to you while it spins up; the swing goes where you are then.
      if (rev < T.discUp) face(b, f);
      if (rev === T.discUp) {
        swingDisc(game, b);
        once('disc');
      }
      if (rev >= T.discUp + T.discAfter) {
        rev = -1;
        discReady = fought + secsOf(0.8);
      }
      return;
    }
    const busy = move && !DISC_OK.has(move.k);
    near = !busy && f.lives > 0 && !(f.i > 0) && inReach(b, f) ? near + 1 : Math.max(0, near - 2);
    if (near >= T.discNear && fought >= discReady && b.g && !(b.n > 0)) {
      rev = 0;
      near = 0;
      fx('discup');
    }
  }

  // His minigun between moves: short bursts at you when he can see you.
  function bursts(b, f) {
    if (held(b)) return;
    if (burst > 0) {
      if ((burstAt - fought) % BURST_GAP === 0) miniRound(game, b, aimAt(b, f) + (Math.random() - 0.5) * 0.07);
      if (--burst === 0) burstAt = fought + BURST_EVERY[0] + Math.floor(Math.random() * (BURST_EVERY[1] - BURST_EVERY[0]));
      return;
    }
    const hanging = move?.k === 'hoist' && move.sub === 'hang';
    if ((move && !hanging) || rev >= 0 || fought < burstAt || (!b.g && !hanging) || f.lives <= 0 || blind(f) || Math.abs(f.x - b.x) > 900) return;
    face(b, f);
    burst = BURST * BURST_GAP;
    burstAt = fought + burst;
    fx('spinburst');
  }

  // What he does to the gear you carry (Adrian, Dec 7). Shade's cloak: 2.5 s in, a scanner mast up out of his back, its red light finds you.
  // Dec 9 (Adrian): hidden, you're seen only inside the scanner's reach (`lit`); there a lock fills, out of it it drains twice as fast,
  // and full it breaks your cloak. The mast stays up as long as you're hidden, and a moment after.
  function counters(b, f) {
    const hid = f.iv > 0 || f.vr > 0;
    hidFor = hid ? hidFor + 1 : 0;
    if (scan < 0 && hidFor >= T.scanAt) {
      scan = 0;
      lock = 0;
      fx('scanup');
    }
    const was = lit;
    lit = false;
    if (scan >= 0) {
      scan++;
      unhid = hid ? 0 : unhid + 1;
      lit = hid && scan >= T.scanUp && f.lives > 0 && Math.hypot(f.x - b.x, f.y - 20 - (b.y - SCAN_Y)) < SCAN_R;
      lock = lit ? lock + 1 : Math.max(0, lock - 2);
      if (lit && !was) game.fx.push({ k: 'scanlit', id: HUMAN, x: f.x, y: f.y - 30, f: 1 });
      else if (!lit && was && hid) game.fx.push({ k: 'scanlost', id: HUMAN, x: f.x, y: f.y - 30, f: 1 });
      // Its sweep pings, faster as the lock fills.
      if (scan >= T.scanUp && hid && scan % Math.max(4, Math.round(secsOf(0.9) * (1 - 0.7 * lock / T.lock))) === 0) fx('scanflash', { lk: lock / T.lock });
      if (lock >= T.lock && hid) {
        Object.assign(f, { iv: 0, vr: 0, vb: 0, fk: 0 });
        hidFor = 0;
        lock = 0;
        lit = false;
        game.fx.push({ k: 'scanned', id: HUMAN, x: f.x, y: f.y - 30, f: 1 });
        once('scan');
      }
      if (unhid >= T.scanHold) {
        scan = -1;
        lock = 0;
        fx('scandown');
      }
    }
    if (!hid || lit) seenX = f.x;
    // Ken's net: torn off (sim.js MECH_NET); a word the first time.
    if (netWas > 0 && !(b.n > 0)) {
      fx('netrip');
      once('net');
    }
    netWas = b.n ?? 0;
    for (const e of game.fx) {
      // The hook caught (Dec 9): a beat of hit-stop so you see it, and he turns to you on the line ('Mine now.' if he wins the tug).
      if (e.k === 'hookcatch') {
        hold = Math.max(hold, 4);
        face(b, f);
      }
      else if (e.k === 'trapcrush') once('trap');
      else if (e.k === 'swat') once('swat');
      else if (e.k === 'wallsmash') once('wall');
    }
  }

  return {
    // True while the hit-stop holds the room still.
    frozen() {
      if (hold <= 0) return false;
      hold--;
      return true;
    },
    keys() {
      const b = boss();
      if (!b || jet) return 0;
      return lip(b, this.walk(b));
    },
    // Your keys (Dec 9): at a socket while he hangs, J pulls it out and never fires.
    you(k) {
      const fresh = k & KEY.SHOOT && !(jWas & KEY.SHOOT);
      jWas = k;
      // On his line (the tug): holding away from him and each J are all your keys do; no gun, no step, no skill.
      if (m.tug) {
        tugAway = !!(k & (m.tug.d > 0 ? KEY.RIGHT : KEY.LEFT));
        if (fresh) tugTaps++;
        return 0;
      }
      // A hook: J in the air near one catches it; on it, J lets go, Space jumps off. A J it took never reaches a socket.
      const mine = hooks.you(k);
      if (hooks.on() >= 0 || (k & KEY.SHOOT && !(mine & KEY.SHOOT))) return mine;
      const o = socketNear(foe());
      if (!o) return mine;
      if (fresh) unplug(o);
      return mine & ~KEY.SHOOT;
    },
    walk(b) {
      // His own gun is the kit's (bursts, the spin): never the key.
      const k = mechKeys(game, b, foe(), brain) & ~(KEY.JUMP | KEY.DASH | KEY.SKILL | KEY.SHOOT);
      // Spinning up the disc: he plants his feet.
      if (rev >= 0) return 0;
      // Blind (Dec 9): he walks to where he last saw you, the scanner up, and waits there.
      if (!move && blind(foe()) && seenX !== null) return dirKey(Math.abs(seenX - b.x) > 40 ? Math.sign(seenX - b.x) : 0);
      if (!move) return burst > 0 ? 0 : k;
      if (move.k === 'slam') {
        if (move.t < T.crouch) return 0;
        if (move.t === T.crouch) return KEY.JUMP | dirKey(move.dir);
        return move.air && !b.g ? dirKey(move.dir) : 0;
      }
      if (move.k === 'furnace' && move.sub === 'walk') {
        const dx = cfg.spot.x - b.x;
        return dirKey(Math.abs(dx) > 8 ? Math.sign(dx) : 0) | (b.y < cfg.spot.y ? KEY.DOWN : 0);
      }
      return 0;
    },
    step() {
      fought++;
      const b = boss();
      const f = foe();
      hooks.step(!b || game.over || b.lives <= 0);
      if (!b || game.over) return;
      if (lives === null) lives = b.lives;
      // Lost a life: whatever he was doing stops, and the burn goes out.
      if (b.lives < lives) {
        lives = b.lives;
        move = null;
        rev = -1;
        burst = 0;
        lastEnd = fought;
        Object.assign(m, { heat: 0, pull: 0, beam: null, charge: null, disc: null, melt: null, lens: -1, hs: -1 });
        if (m.tug) endTug(f);
        haul = -1;
        b.oh = 0;
        jet = null;
        if (b.lives > 0) say(lines.life);
      }
      const st = mechStage(b);
      if (st !== stage) {
        stage = st;
        hold = MECH_HOLD;
        say(st === 2 ? lines.stage2 : lines.stage3);
        if (st === 2) {
          ready.furnace = fought + secsOf(cfg.furnaceFirst);
          for (const k of ['rockets', 'magnet', 'vent']) ready[k] = Math.max(ready[k], fought + MECH_FIRST[k]);
        }
        // Dec 9: shielded at once, the hoist as soon as he's on his feet (a Charge or the jets finish first). Furnace Floor goes out.
        b.ms = 1;
        b.oh = 0;
        hoistDue = st;
        if (move?.k === 'furnace') m.heat = 0;
        if (!move || !['charge'].includes(move.k)) move = null;
      }
      if (hoistDue && !move && !jet && b.g && onFloor(b)) startHoist(b, hoistDue);
      // Dec 10 (Adrian: too strong): no more turrets out of his back hatch.
      if (b.lives <= 0 || b.y > H) return;
      hand(b);
      counters(b, f);
      if (jet) return jetStep(b);
      const want = jetWant;
      jetWant = 0;
      if (want && b.g && rev < 0 && burst === 0 && fought >= jetReady && (!move || move.sub === 'walk')) {
        jetOver(b, want);
        if (jet) return;
      }
      // His last life: Two wakes, once, the first time he's on his feet with nothing in hand.
      if (b.lives === 1 && !twoDone && !move && !hoistDue && b.g && rev < 0) {
        twoDone = true;
        start('two');
        say(lines.two);
        fx('plug');
      }
      mend(b, st);
      tugStep(b, f);
      if (!hoistDue) disc(b, f);
      if (move) {
        if (!held(b)) advance(b, f);
      } else if (!hoistDue) pick(b, f);
      bursts(b, f);
    },
    // What the page needs to draw him: the move and how far into it, the furnace, the waves, the beam, the shells and rockets, the
    // vent, the disc, the charge, Two, the scanner.
    camp() {
      return { mc: { ...m, mv: move?.k ?? '', mt: move?.t ?? 0, sub: move?.sub ?? '', ms: move ? move.t - move.s0 : 0, sw: !!move?.sweep, dir: move?.dir ?? move?.d ?? 0, hd: hold, cv: move?.k === 'charge' && !move.crashed ? (move.v ?? 0) / CHARGE_SPEED : 0, cb: !!move?.brake, burn: move?.burn ?? 0, pl: !!move && PLANTED.has(move.k) && move.sub !== 'walk', rv: rev, sa: move?.k === 'spin' ? move.a : 0, sc: scan, lk: Math.min(1, lock / T.lock), lt: lit ? 1 : 0, bu: burst, fr: move?.fired ?? 0, jt: jet ? (jet.t <= T.jetUp ? 1 : 2) : move?.k === 'charge' && !move.crashed ? (move.t < T.chargeUp ? 1 : 2) : move?.k === 'melt' && !boss()?.g ? 2 : 0, oh: boss()?.oh ? 1 : 0, sh: boss()?.ms ? 1 : 0, so: move?.k === 'hoist' ? move.sockets : null, hx: move?.k === 'hoist' ? move.x : 0, ht: tell ? fought - hurtAt : 0, at: !!socketNear(foe()), hk: hooks.camp() } };
    },
  };
}

// A boss's `moves` kit, whichever it is (null for none, or The Boss's, which is `hotel` in createFight).
export const movesKit = (game, stop) =>
  stop.moves && !stop.moves.gun ? (stop.moves.bear ? emmanKit : stop.moves.lash ? mossKit : stop.moves.under ? seedeaKit : stop.moves.flood ? rodsKit : stop.moves.lurk ? shadeKit : stop.moves.lantern ? maeKit : stop.moves.hawk ? kalpeKit : kenKit)(game, stop) : null;


// The home page's fight (Dec 10, Adrian; removed Dec 11 for lag, back Dec 11 later at his word: "put back the 4 free for all"): bosses on
// their own arenas with their kits, no barks. Not Mae, Kalpe or Mech William (spoilers).
export const SHOW_FIGHTS = [TRAPPER, POACHER, BOURBON, ANGLER, SHADE, HANDLER].map((hero) => ({ ...BUILT_FIGHTS.get(hero), hero, barks: {} }));

// gear: what you carry on L (null before your first absorb). k: what's on K, the rifle unless you chose otherwise. You always look like the Sniper.
// rune: the rune you carry (runeOf), or null.
export function createFight(stop, gear, receive, difficulty = 'medium', k = SNIPER, rune = null) {
  const tier = DIFFICULTIES[difficulty];
  const game = newGame();
  game.lv = FOE_LEVEL[difficulty];
  // The rifle's round goes through everyone in the campaign (Nov 18, Adrian; sim.js moveBullets). PvP keeps it stopping.
  game.pierce = true;
  if (stop.trapHold) game.trapHold = Math.round(stop.trapHold * STEPS_PER_SEC);
  Object.assign(addPlayer(game, HUMAN), loadout(gear, k), rune && { rn: rune });
  Object.assign(addPlayer(game, BOSS), { hero: stop.hero, tough: tier.tough });
  // Area 20: a second boss beside the first (`also`), on her side.
  const duo = stop.also != null;
  if (duo) Object.assign(addPlayer(game, BOSS + 1), { hero: stop.also, tough: tier.tough });
  game.choice = stop.map;
  startRound(game);
  const me = game.players[HUMAN];
  const bosses = game.players.filter((p) => p.id !== HUMAN);
  if (duo) for (const p of bosses) Object.assign(p, { crew: 1, lives: stop.lives ?? p.lives });
  // Area 1's brute has his own count of hearts (Nov 27, Adrian: 3).
  else if (stop.lives) bosses[0].lives = stop.lives;
  // A fight with its own face-off spots starts you both standing there, facing each other.
  if (stop.start) {
    const stand = (p, [x, feet]) => Object.assign(p, { x, y: feet, vx: 0, vy: 0, g: true, f: x < W / 2 ? 1 : -1 });
    stand(me, stop.start.you);
    stand(game.players[BOSS], stop.start.boss);
    // The long bay (Dec 7): both past the old middle, so they turn to face each other.
    if (stop.mech) for (const [p, o] of [[me, game.players[BOSS]], [game.players[BOSS], me]]) p.f = Math.sign(o.x - p.x) || p.f;
    if (duo) stand(game.players[BOSS + 1], stop.start.also);
  }
  // Area 20 opens on Kalpe's rig (VOW_CLIMB): you walk to them while they wait. `safe` is the last floor you stood on.
  let safe = null;
  if (stop.climb) {
    Object.assign(me, { ...VOW_CLIMB.start, vx: 0, vy: 0, g: true, f: 1 });
    safe = VOW_CLIMB.platforms.find((pl) => pl.y === me.y && me.x >= pl.x && me.x <= pl.x + pl.w);
  }
  // Mech William: twice your size, armour on top of his 5 lives, and his own moves.
  if (stop.mech) {
    // Dev (Dec 9): `&ar=N` starts him with N armour (35 is straight to the first hoist, 0 the second and Meltdown).
    const devAr = typeof location !== 'undefined' && new URLSearchParams(location.search).get('ar');
    Object.assign(game.players[BOSS], { mech: true, ar: devAr ? Math.max(0, Math.min(MECH_ARMOUR, +devAr)) : MECH_ARMOUR });
    game.mech = newMech();
    game.mech.barrels = (stop.mech.barrels ?? []).map(([x, y, h], i) => ({ i, x, y, h: h ? 1 : 0 }));
  }
  // The long bay's breakable pieces (Dec 7): his moves call `game.smash`.
  const bay = stop.mech && bayFloors(game, MAPS[stop.map].platforms);
  if (bay) game.smash = bay.smash;
  const mk = stop.mech && mechKit(game, stop, tier.brain(stop.level));
  const brain = newBrain(BOSS, tier.brain(stop.level), HUMAN);
  let bossKeys = mk ? () => mk.keys() : stop.ghost ? ghostKeys(game, brain, stop.ghost) : () => botKeys(game, brain);
  if (stop.greg) {
    const plain = bossKeys;
    let first = true;
    bossKeys = () => {
      const k = plain();
      if (!first) return k;
      first = false;
      return k | KEY.SKILL;
    };
  }
  const kit = stop.kit && williamKit(game, stop);
  // The Boss's kit (Area 2) is `hotel` below.
  const ken = movesKit(game, stop);
  if (ken) {
    const plain = bossKeys;
    bossKeys = () => ken.keys(plain());
  }
  // Area 1's brute: his size (`br`, sim.js bodySize), his kit and his bridge.
  const bk = stop.brute && bruteKit(game, stop);
  const bridge = stop.brute && bruteBridge(game);
  // Area 20's Storm Keep (Dec 15): the lightning on its masts and the crown's fall, by the hearts they've lost (keepstorm.js).
  const keep = stop.keep && keepStorm(game, () => bosses.reduce((n, p) => n + Math.max(0, (stop.lives ?? 0) - p.lives), 0));
  if (bk) {
    game.players[BOSS].br = 1;
    const plain = bossKeys;
    bossKeys = () => bk.keys(plain());
  }
  // Mae's fan guards (Adrian, Nov 8): in formation from the start, one life each, light, on her side (`crew`: no shots between them), an Easy
  // brain on every difficulty, no skill. Not through addPlayer, which would reopen the pick screen.
  // `drop`: how far above her spot she comes in, still blinking from the spawn, the way Mae falls onto the crane's top.
  const guardAt = ([x, feet], i, drop = 0) => {
    const p = { id: BOSS + 1 + i, f: -1, b: 0, lives: 1, wins: 0, hero: stop.guardHero ?? FAN_GUARD, h2: null, ready: true, cd: 0, cd2: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
    spawn(p);
    Object.assign(p, { kind: 'guard', crew: 1, light: stop.guardLight ?? 1, x, y: feet - drop, vx: 0, vy: 0, g: !drop, j: 2 }, !drop && { i: 0 });
    return p;
  };
  const guards = (stop.guards ?? []).map((at, i) => {
    game.players.push(guardAt(at, i));
    return newBrain(BOSS + 1 + i, DIFFICULTIES.medium.brain(LEVELS.medium), HUMAN);
  });
  // Her last heart (`rally`, Adrian, Nov 8): all three come back, fresh, in formation down the crane, on the same step she respawns on its top.
  // Nov 13 (Adrian: they appeared at once): a smoke bomb goes off on each spot first, and they step out of it RALLY_SMOKE later.
  const RALLY_SMOKE = Math.round(0.6 * STEPS_PER_SEC);
  let rallied = false;
  let rallyAt = -1;
  function rally() {
    rallied = true;
    rallyAt = t + RALLY_SMOKE;
    game.players = game.players.filter((p) => p.kind !== 'guard');
    for (const [x, feet] of stop.guards) game.fx.push({ k: 'vanish', id: BOSS, x, y: feet - 18, f: -1 });
    if (stop.barks?.rally) game.fx.push({ k: 'mechsay', id: BOSS, x: 0, y: 0, f: 1, text: stop.barks.rally });
  }
  function rallyIn() {
    rallyAt = -1;
    stop.guards.forEach((at, i) => {
      const p = guardAt(at, i);
      game.players.push(p);
      game.fx.push({ k: 'rally', id: p.id, x: p.x, y: at[1], f: -1 });
    });
  }
  if (guards.length) game.players[BOSS].crew = 1;
  // Area 2 (Adrian, Nov 16): The Boss calls the lift and two of his men step out of it; one life each, light, on his side, an Easy brain.
  const hotel = stop.moves?.gun && bossKit(game, stop, () => {
    for (let k = 0; k < 2; k++) {
      const p = guardAt([stop.lift[0] + 18 * k, stop.lift[1]], guards.length);
      Object.assign(p, { hero: MAFIA, f: 1 });
      game.players.push(p);
      game.fx.push({ k: 'liftout', id: p.id, x: p.x, y: p.y, f: 1 });
      guards.push(newBrain(p.id, DIFFICULTIES.medium.brain(LEVELS.medium), HUMAN));
    }
  }, () => game.players.some((p) => p.kind === 'guard'));
  if (hotel) {
    game.players[BOSS].crew = 1;
    const plain = bossKeys;
    bossKeys = () => hotel.keys(plain());
  }
  const also = duo && newBrain(BOSS + 1, tier.brain(stop.alsoLevel ?? stop.level), HUMAN);
  const keysFor = (id) => (id === BOSS ? bossKeys() : also ? botKeys(game, also) : botKeys(game, guards[id - BOSS - 1]) & ~(KEY.SKILL | KEY.SKILL2));
  // Big Juno's body lands on the stack over the bridge, which never goes (Nov 29).
  // Harry (Dec 5, Adrian): his body on the jetty's middle, where Area 13 starts you, so the walk out picks up from it.
  // Mech William: where his mech went down (`wrecked` moves it there).
  let spot = stop.hero === ANGLER ? { x: HUNT_START.x, y: HUNT_START.y } : stop.brute ? { x: MAPS[stop.map].platforms[2].x + MAPS[stop.map].platforms[2].w / 2, y: MAPS[stop.map].platforms[2].y } : bodySpot(MAPS[stop.map].platforms);
  const hall = stop.map === MOSS_HALL;
  let keys = 0;
  let ack = 0;
  // Both stand and talk until the page says the lines are done. Nothing falls from the sky meanwhile.
  let phase = stop.climb ? 'climb' : 'intro';
  const drop = game.drop;
  game.drop = Infinity;
  let t = 0;
  let from = null;
  // Area 3's last hit (Dec 13): where he was and how fast when it landed, for the film to fly him on from.
  let fling = null;
  // The page can say the talk is done while you're still climbing: the fight then starts when you get there.
  let told = false;

  const go = (next) => {
    phase = next;
    t = 0;
  };
  function begin() {
    // `noCrates`: nothing falls from the sky the whole fight (Area 3, the first boss).
    game.drop = stop.noCrates ? Infinity : drop;
    // The traps the boss set in his entrance become real the moment the fight starts.
    for (const [x, y] of stop.traps ?? []) game.traps.push({ id: game.nextId++, x, y, vx: 0, vy: 0, o: BOSS, t: TRAP_LIFE, g: true, pre: true });
    // Dec 10, Adrian (Juno's start the model): everyone starts the fight in the respawn's ward, so nobody is shot on the first frame.
    // The face-off steps the room, so the ward spawn() gave ran out under it.
    for (const p of game.players) if (p.lives > 0) p.i = RESPAWN_SAFE;
    go('fight');
  }
  // Only your feet work on the way in, and nothing else in the room moves.
  const CLIMB_KEYS = KEY.LEFT | KEY.RIGHT | KEY.JUMP | KEY.DOWN | KEY.DASH;
  function climbStep() {
    usePlatforms(VOW_CLIMB.platforms);
    movePlayer(me, keys & CLIMB_KEYS, [], []);
    const on = me.g ? PLATFORMS.find((pl) => pl.y === me.y && me.x >= pl.x && me.x <= pl.x + pl.w) : null;
    if (on) safe = on;
    // A missed hop puts you back on the last floor you stood on.
    if (me.y > VOW_CLIMB.fall) Object.assign(me, { x: safe.x + safe.w / 2, y: safe.y, vx: 0, vy: 0, g: true, j: 2, ds: 0 });
    // On any of the arena's own floors you've arrived.
    if (on && MAPS[stop.map].platforms.includes(on)) {
      useMap(stop.map);
      if (told) begin();
      else go('intro');
    }
  }

  function bossDown(boss) {
    // Going out on the same step still counts as a win.
    if (me.lives <= 0) {
      me.lives = 1;
      spawn(me);
    }
    from = { x: boss.x, y: Math.min(H, boss.y) };
    // With the boss gone nothing can score, so a fall from here on costs nothing.
    Object.assign(game, { over: 0, win: null, players: [me], drop: Infinity });
    clearWorld(game);
    Object.assign(me, { mk: -1, mr: 0 });
    // Bourbon's Hall (Adrian, Nov 26): no outro and no going home; a shift under way finishes first (`settle`), then his body lands on
    // the middle slab of the layout it ends in.
    if (hall) Object.assign(spot, hallSpot(GROVE_FORMS[game.grove?.to ?? 0].filter(Boolean)));
    const settle = hall && game.grove && game.grove.t < GROVE_END;
    // A boss who gets away: the page plays the escape over a frozen room, and moves on itself when it ends.
    go(stop.flees ? 'flee' : settle ? 'settle' : 'death');
  }

  // His last life: the room holds still while the page plays the wreck, then it's the hit list (William is already lying at the spot, so no body flies).
  let wreck = null;
  let opened = false;
  // Where you stood as the film began, and the slab under you (-1: none found, you only sink).
  let plateX = 0;
  let plateY = 0;
  let plateForm = null;
  let plateSlot = -1;
  // Dec 10 (Adrian: the old ending deleted, a new one to pitch): no wreck film for now. His beams, heat and waves stop, and it's the
  // usual knockout: William thrown onto the bay floor piece nearest where the mech went down, then the hit list and the absorb.
  function wrecked(boss) {
    const bigs = MAPS[stop.map].platforms.filter((l) => l.big);
    const off = (l) => Math.max(0, l.x - boss.x, boss.x - l.x - l.w);
    const on = bigs.reduce((a, l) => (off(l) < off(a) ? l : a));
    spot = { x: Math.max(on.x + 40, Math.min(on.x + on.w - 40, boss.x)), y: on.y };
    Object.assign(game, { bullets: [], turrets: [], lasers: [] });
    Object.assign(game.mech, { heat: 0, pull: 0, beam: null, waves: [], gears: [] });
    bossDown(boss);
  }

  function become() {
    const { x, y, f, g } = me;
    spawn(me);
    // Absorbing gives the boss's gear on L, not their look. Already on K (a rematch), it stays there.
    Object.assign(me, { x, y, f, g, vy: 0, i: 0, cd: 0, cd2: 0, j: 2 });
    if (gearOf(me, 0) !== stop.hero) me.h2 = stop.hero;
  }

  return {
    readyState: 1,
    game,
    send(text) {
      const m = JSON.parse(text);
      if ('b' in m) {
        keys = m.b;
        ack = m.s;
      }
      // Ken's net lesson: your dodge carries you this far forward, and the room keeps you there.
      if (m.dodge && phase === 'intro') me.x += DODGE_X * Math.sign(me.f || 1);
      // Dev (Dec 7, the long bay's stills): `&tp=x,y` puts you there.
      if (m.tp && phase === 'fight') Object.assign(me, { x: m.tp[0], y: m.tp[1], vx: 0, vy: 0, g: false });
      if (m.gear) swapGear(me, loadout(m.gear.l, m.gear.k));
      if (m.go && phase === 'climb') told = true;
      // Dev (client.js `&rocket=1`): the boss down at once, you on his spot.
      if (m.devWin && phase === 'fight') {
        // Dev `&form=N`: Bourbon's slabs locked in layout N first, to watch "The Last Plate" from each.
        if (hall && GROVE_FORMS[m.form]) {
          startShift(game, BOSS, m.form);
          game.grove.t = GROVE_END - 1;
        }
        bossDown(game.players[BOSS]);
        Object.assign(me, { x: spot.x, y: spot.y - 2, vx: 0, vy: 0, g: true });
      }
      if (m.go && phase === 'intro') begin();
      // Area 10's end: the page's film has brought the floor back and raised the gate. Nov 27 (Adrian): no walk out any more; the panel,
      // then Area 11 starts in this hall.
      if (m.opened && phase === 'plate') opened = true;
    },
    tick() {
      // Waits here for the buttons on the end screen.
      if (phase === 'lost' || phase === 'done') return;
      if (phase === 'climb') {
        climbStep();
        t++;
        receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game), camp: { ph: phase, t } })));
        game.fx = [];
        return;
      }
      const talking = phase === 'intro';
      const held = phase === 'absorb' || phase === 'list' || phase === 'flee' || phase === 'settle' || phase === 'plate' || talking ? 0 : keys;
      // The mech's hit-stop and his wreck film hold the whole room still.
      const still = phase === 'wreck' || (mk && phase === 'fight' && mk.frozen());
      // Mech William (Dec 9): J at a socket pulls it instead of firing.
      const mine = mk && phase === 'fight' && !still ? mk.you(held) : held;
      if (!still) step(game, (id) => (id === HUMAN ? mine : talking ? 0 : keysFor(id)));
      // Area 3 (Dec 12-13, Adrian's pick "B"): his last life never goes over. The hit that would carry him over is seen the moment it
      // lands (his flight run ahead with no keys, LIP_LOOK steps): the fight ends there and the film takes his real flight on, in slow
      // motion, onto the lip (`fling`, camp `bf`). Gone over without one (a walk off), he's put on the lip as he passes it.
      if (stop.lastCall && phase === 'fight') {
        const b = game.players[BOSS];
        const fl = MAPS[stop.map].platforms[0];
        const off = (p) => p.x < fl.x || p.x > fl.x + fl.w;
        if (b?.lives === 1 && !b.g) {
          let over = false;
          if (b.lt > HIT_FRESH && !off(b)) {
            const c = { ...b };
            for (let n = 0; n < LIP_LOOK && !over && !c.g; n++) {
              movePlayer(c, 0, game.walls, game.falls);
              over = c.y > fl.y + 50 && off(c);
            }
          }
          if (over) {
            fling = { x: b.x, y: b.y, vx: b.vx, vy: b.vy };
            b.lives = 0;
            bossDown(b);
          } else if (b.vy >= 0 && b.y > fl.y - LIP_CATCH_UP && off(b)) {
            Object.assign(b, { x: b.x < fl.x ? fl.x + LIP_IN : fl.x + fl.w - LIP_IN, y: fl.y, vx: 0, vy: 0, g: true, lives: 0 });
            bossDown(b);
          }
        }
      }
      // A guard who's out is gone for good. With guards up, the fight ends on you or her, not on who's left standing.
      if (guards.length) game.players = game.players.filter((p) => p.kind !== 'guard' || p.lives > 0);
      // Two bosses: both have to go, and the room's own count would carry on with the pair of them left.
      const out = (p) => !p || p.lives <= 0;
      const bossOut = duo ? bosses.every(out) : out(game.players[BOSS]);
      const settled = (guards.length || duo) && phase === 'fight' && (me.lives <= 0 || bossOut);
      if (kit && phase === 'fight') kit();
      if (ken && phase === 'fight') ken.step();
      if (hotel && phase === 'fight') hotel.step();
      if (stop.rally && !rallied && phase === 'fight' && game.players[BOSS]?.lives === stop.rally) rally();
      if (rallyAt >= 0 && t >= rallyAt && phase === 'fight') rallyIn();
      if (mk && phase === 'fight' && !still) {
        mechStep(game);
        mk.step();
      }
      if (bk && phase === 'fight' && !still) bk.step();
      if (bridge && !still) bridge.step();
      if (bay && !still) bay.step();
      if (keep && phase === 'fight' && !still) keep.step();
      t++;
      if (phase === 'wreck' && t >= WRECK_STEPS) {
        bossDown(game.players[BOSS]);
        go('list');
      } else if (phase === 'fight' && (game.over > 0 || settled)) {
        const boss = game.players[BOSS];
        if (boss.lives <= 0 && mk) wrecked(boss);
        else if (duo && me.lives > 0 && bossOut) bossDown(boss);
        else if (!duo && boss.lives <= 0) bossDown(boss);
        else {
          game.over = 0;
          go('lost');
        }
      } else if (phase === 'settle') {
        if (game.grove.t >= GROVE_END) go('death');
      } else if (phase === 'death' && t >= DEATH_STEPS) go('list');
      // Big Juno isn't on the list (one of The Boss's men): his body lands, and it's straight to the claim.
      else if (phase === 'list' && t >= (stop.brute ? 15 : LIST_STEPS)) go('claim');
      else if (phase === 'claim' && Math.abs(me.x - spot.x) < CLAIM_X && Math.abs(me.y - spot.y) < CLAIM_Y) {
        Object.assign(me, { vx: 0 });
        go('absorb');
      } else if (phase === 'absorb') {
        if (t === SWAP_AT) become();
        if (t >= ABSORB_STEPS) {
          // Area 10 (Nov 27, later, Adrian): the film brings back Area 9's flat floor; the room's floor is that one from now on.
          if (hall) {
            plateX = me.x;
            plateY = me.y;
            plateForm = GROVE_FORMS[game.grove?.to ?? 0];
            plateSlot = plateForm.findIndex((p) => p && me.x >= p.x - 6 && me.x <= p.x + p.w + 6 && Math.abs(me.y - p.y) < 10);
            game.floors = [HALL_FLAT];
            if (game.grove) game.grove.floors = [HALL_FLAT];
          }
          go(hall ? 'plate' : 'done');
        }
      } else if (phase === 'plate' && opened) {
        me.y = HALL_FLAT.y;
        go('done');
      }
      // You ride your slab into the row, on the film's clock (mossmap.js gatherAt).
      if (phase === 'plate') {
        const s = (t * 1000) / STEPS_PER_SEC;
        const a = plateSlot >= 0 && gatherAt(plateForm, plateSlot, s);
        const u = Math.max(0, Math.min(1, (s - GATHER.RISE) / (GATHER.LAND - GATHER.RISE)));
        const at = a ? { x: a.x + (plateX - plateForm[plateSlot].x) * a.k, y: a.y } : { y: plateY + (HALL_FLAT.y - plateY) * u * u * (3 - 2 * u) };
        Object.assign(me, at, { vx: 0, vy: 0, g: true });
      }
      // br: Big Juno, drawn as himself lying there (Dec 6, Adrian: his body came out white).
      const body = from && { h: stop.hero, ...(stop.brute && { br: 1 }), x: spot.x, y: spot.y, fx: from.x, fy: from.y, deathSteps: DEATH_STEPS, swapAt: SWAP_AT };
      receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game), camp: { ph: phase, t, ...body, ...(fling && { bf: fling }), ...(kit?.wk && { wk: kit.wk() }), ...(mk && !from && mk.camp()), ...(bk && !from && bk.camp()), ...(bridge && { bb: bridge.camp() }), ...(bay && { by: bay.camp() }), ...(keep && { ks: keep.camp() }), ...wreck } })));
      game.fx = [];
    },
  };
}

// ---------- A parkour road ----------

const FELL_AT = H + 40;
const TRAP_X = 22;
const GOAL_X = 26;
// Area 18 (Dec 8): how long a fall into the grinder bed holds you before the flag: the take's body flung up and back into the teeth.
// Dec 8, later (Adrian: "the delay of respawning is too much"): 0.6 s (was 2.1).
const GRIND_HOLD = Math.round(STEPS_PER_SEC * 0.6);
const RETURN_SAFE = 30;
const LOG_PIVOT = -120;
const LOG_ABOVE = 20;
const LOG_W = 32;
const LOG_H = 14;
const LOG_KNOCK = 15;
const LOG_AGAIN = 30;
const LOG_HOLD = STEPS_PER_SEC * 5;
const BARREL_R = 16;
const BARREL_SPEED = 5;
// Area 1's boulders (Nov 28): speed gained a step downhill, the most. Mine.
const ROLL_GAIN = 0.3;
const ROLL_MAX = 7;
const BARREL_KNOCK = 13;
const BARREL_NEAR = 1100;
const FOE_TIED = STEPS_PER_SEC * 4;
const FOE_KNOCK = 13;
const FIRE_EVERY = 55;
// Area 1's tower men fire a little faster (Nov 16, mine): they're the first real fight.
const TOWER_FIRE = 44;
// Emman's men (Area 5) shoot twice as often as a lookout, and the ones who chase you shoot on the run (Adrian, Nov 6: more challenge on a long road).
const TRAPPER_FIRE = 33;
// The Old Drain's smuggler (Dec 11): each volley held this many steps (his carbine's three rounds, 5 apart), then this long a pause.
export const VOLLEY_ON = 11;
export const VOLLEY_OFF = 48;
const FIRE_REACH = 560;
const RUN_SEE = 380;
const SPRINT_AT = 140;
const BUMP_X = 26;
const BUMP_KNOCK = 14;
const BUMP_AGAIN = 30;
// Skills come back five times as fast on a road, or you'd spend it waiting.
export const ROAD_COOL = 4;
// Room under a roof: a body is 36 tall, so 38 lets you walk under but a jump hits it at once and lifts you only 2 px (with 8, two bonked hops floated over a crack). 3 rows put the top far above any double jump.
export const ROOF_GAP = 38;
// No jumping under a roof, not even out of the crack: a fall then a second jump floated over 80 px, so only the dash would have been optional.
// Keys a road takes away at x: jump under a roof, and jump and dash on a `calm` span (Area 7's way down, so nobody hops over the cave-in).
const within = (r, x) => x > r.x - PW / 2 && x < r.x + r.w + PW / 2;
// Area 9 (`bare`): no shooting and no skill (either slot) from the cage until the chest gives it all back. Adrian, Nov 8: you have
// everything on the walk out, except no skill on the `calm` span up to the cage (Adrian, Nov 8), or one could carry you past it. `camp` is the room's `{ ph, lt }`; with none yet, you're stripped.
export const stripped = (road, camp) => !!road?.bare && camp?.ph !== 'walk' && !camp?.lt;
export const lockedKeys = (road, x, camp) =>
  // The calm stretch is only for the walk to the cage: back that way after it, you have to jump the tunnel's gap to reach the grotto.
  ((road?.roofs ?? []).some((r) => within(r, x)) ? KEY.JUMP : 0) | (!(road?.capture && camp?.ph === 'road') && (road?.calm ?? []).some((r) => within(r, x)) ? KEY.JUMP | KEY.DASH | (road.capture ? KEY.SKILL | KEY.SKILL2 : 0) : 0) | (stripped(road, camp) ? KEY.SHOOT | KEY.SKILL | KEY.SKILL2 : 0);
const ROOF_ROWS = 3;
// Emman's traps come back in a second on a road (Adrian, Nov 6), because Area 5's last gate wants three of them down at once.
const ROAD_TRAP_CD = STEPS_PER_SEC;
// Area 5's gates: tall enough that no jump clears one, open in 0.3 s, shut in 0.2 s, and solid while at least this far down.
export const GATE_H = 228;
// Area 12's doors: 10 walls, 760 tall, far past any jump off stacked walls.
const VAULT_ROWS = 10;
const GATE_OPEN = 1 / 9;
const GATE_SHUT = 1 / 6;
const GATE_SOLID = 0.8;
const LIFT_SPEED = 3;
// Down while standing on one of your set traps picks it back up.
const PICK_X = 30;
const onPlate = (p, x, y) => y === p.y && Math.abs(x - p.x) < p.w / 2 + 4;
const BOX_X = 34;
export const FLY_STEPS = 75;
// Bourbon's little ones on Area 7. They waddle, turn at an edge or a wall, flatten when you land on one, and fly off when shot or hit by a boulder.
const BABY_W = 26;
export const BABY_H = 24;
export const BABY_SPEED = 1.1;
const BABY_KNOCK = 13;
// Only the ones this close wake up, so the rest are still where they started when you get there.
const BABY_WAKE = 720;
// They turn back this far from an edge, so there's always room to land at either end of their floor.
const BABY_EDGE = 40;
// A bounce off a flattened one, higher if Jump is held, and the second jump comes back.
const STOMP_BOUNCE = -11;
const STOMP_HIGH = -15;
export const BABY_FLAT = 1;
export const BABY_FLOWN = 2;
// Rods' cave on Area 7 (Nov 6, Adrian): a `crumble` floor holds for 0.6 s once you're on it, then drops into the water. A fall puts every one back.
export const CRUMBLE_STEPS = 18;
// Floating stones (`dip`, Areas 9 and 11) give under you when you land (Nov 29, Adrian: a tiny move, as if they carried your weight,
// then they float on): a kick down, then a damped spring back, about 4 px at most. Mine.
const DIP_KICK = 3.4;
const DIP_K = 0.1;
const DIP_C = 0.32;
// Area 1's crossing mast (Nov 27): steps from its guy anchor going to the mast landing across the gap. Mine.
export const MAST_FALL = 14;
// The end of Area 7: the floor shakes under you this long, then caves in and you fall into his grotto. No keys reach you meanwhile.
export const DROP_SHAKE = 26;
// Area 14's skylight: you stand still a moment, then stamp (a hop of STAMP_VY at DROP_HOP), and it cracks when you land.
export const DROP_HOP = 12;
const STAMP_VY = -13;
// Area 14's tin and planks come back this long after they go, so a drop into the yard under the tin isn't a dead end.
export const MEND_STEPS = 120;

// Area 13: the gate slamming, and the chest, are short scenes with no keys.
export const GATE_STEPS = 70;
// The chest opens, the bag comes to you (`BAG_AT`), a beat, then it's yours.
export const BAG_AT = 36;
export const TROPHY_STEPS = 96;
// How wide a house dog's bump is (Area 12).
const DOG_W = 23;
// Which coat each dog wears. Greg is always 0.
export const DOG_LOOKS = 5;

// Area 10, Rods' hook (Adrian, Nov 7: 2 s wait, and whatever's in reach lights up instead of aiming). The rest are my numbers.
export const ROAD_HOOK_CD = STEPS_PER_SEC * 2;
export const GRAB_REACH = 520;
// The line flies this far a step, then reels its catch in over REEL_STEPS. A ring pulls you at RING_PULL a step and you hang with your feet RING_HANG under it.
const LINE_SPEED = 52;
const REEL_STEPS = 9;
const RING_PULL = 17;
export const RING_HANG = 50;
const RING_NEAR = 90;
// Movement does nothing while this is above 0, so the room can fly you along the line. Kept topped up every step.
const HOLD_ZP = 4;
// A foe flies past your shoulder and on behind you, stunned long enough to land wherever that is.
const TOSS_VX = 9;
const TOSS_VY = -9;
const FOE_STUN = STEPS_PER_SEC;
export const CRATE = 30;
const CRATE_BEHIND = 40;
const RAFT_REEL = 10;
export const RAFT_SPEED = 3.2;
// A barricade is as tall as a gate, so nothing gets over it.
export const BAR_H = 228;
// Area 14's barricade (Nov 29, Adrian: "instead of ripping that gate lets get a barrel ... he will hook the barrel on his left then throw
// it on the door, explodes, doors open", like Rods' keg on Area 1's train). A keg (`road.kegs`) is hooked like a crate; it's hauled in
// (`haul` steps), hammer-spun twice round him (`spin`), let go and flies at its barricade (`fly`), and blows it in. Steps mine.
export const KEG = { haul: 12, spin: 26, fly: 13 };
const KEG_TURN = 3 * Math.PI;
// Where a keg is (its middle), `st` 1 haul, 2 spin, 3 fly, at step t (a fraction is fine: the page draws between steps), Rods' feet at
// (mx, my), the keg's own spot k and its barricade b. Also his facing while it spins. The room and the page both use it.
export function kegAt(k, st, t, mx, my, b) {
  const e = (u) => u * u * (3 - 2 * u);
  const cx = mx;
  const cy = my - 30;
  const a0 = k.x < mx ? Math.PI : 0;
  const dir = b.x > mx ? 1 : -1;
  // Round him level, seen a little from above, wider as the line runs out; it ends on the barricade's side.
  const orbit = (a, u) => {
    const r = 34 + 30 * u;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.22 - Math.cos(a) * 4];
  };
  // One and a half turns or two, so it's let go on the barricade's side, faster each turn.
  const turns = (a0 === Math.PI) === dir > 0 ? KEG_TURN : KEG_TURN + Math.PI;
  const turn = (u) => a0 + turns * Math.pow(u, 1.6);
  if (st === 1) {
    const u = e(Math.min(1, t / KEG.haul));
    const [ox, oy] = orbit(a0, 0);
    return { x: k.x + (ox - k.x) * u, y: k.y - 14 + (oy - k.y + 14) * u - Math.sin(u * Math.PI) * 34, f: dir };
  }
  if (st === 2) {
    const u = Math.min(1, t / KEG.spin);
    const a = turn(u);
    const [x, y] = orbit(a, u);
    return { x, y, f: Math.cos(a) >= 0 ? 1 : -1, a };
  }
  const [x0, y0] = orbit(turn(1), 1);
  const u = Math.min(1, t / KEG.fly);
  const tx = b.x - dir * 10;
  const ty = b.y - 90;
  return { x: x0 + (tx - x0) * u, y: y0 + (ty - y0) * u - Math.sin(u * Math.PI) * 46, f: dir };
}

// Area 12: Shade's vanish here is 5 s unseen, then a real 2 s wait that only starts once you can be seen again (Adrian, Nov 7; the wait was 4 s).
export const ROAD_VANISH = STEPS_PER_SEC * 5;
export const ROAD_VANISH_CD = STEPS_PER_SEC * 2;
// Half the width of a watcher's cone, and how fast the eye at his door turns to follow you.
export const WATCH_HALF = 0.32;
// What a dog that isn't after you is doing, sent as its ninth field (client.js dogFrame): 1 asleep, else dog.js's frame (5 sat, 2 stood,
// 8 nose down in his bowl); 0 walking his beat.
const houndPose = (d) => (d.sleep ? 1 : d.eat ? 8 : d.pose === 'sit' ? 5 : d.pose === 'stand' ? 2 : 0);
// Asleep, a dog sees you only this close; awake, this far ahead of it.
const HOUND_NEAR = 90;
export const HOUND_SEE = 240;
const HOUND_WALK = 1.6;
// From the alarm to back at the flag.
export const ALARM_STEPS = 30;
// Area 16: steps a camera needs you in its cone before the alarm (Nov 30).
export const CAM_SEE = 16;
// How much faster a dash in a camera's light fills it (Dec 1).
export const CAM_DASH = 4;
// A beam runs from the floor this high up, so no jump clears it.
export const BEAM_H = 200;
// How close to his door you have to stand to work the lock, and how long its door takes to roll away.
export const LOCK_REACH = 140;
export const VAULT_STEPS = 40;
// Whatever's in front of you wins over what's behind, and a foe wins over anything else: he's the one shooting.
const BEHIND_COST = 600;
const FOE_FIRST = 400;
// Only a foe about your height jumps the queue: one far above or below can't shoot you, and the ring you need wins.
const LEVEL_Y = 70;

// Thrown off the mountain: up, away and shrinking into the sky, so it never meets a floor and stays on screen long enough to enjoy. Only the room's clock is needed to draw it.
export function flyerAt(f, mix = 0) {
  const u = Math.min(1, (f.t + mix) / FLY_STEPS);
  const far = 1 - (1 - u) ** 3;
  // Area 1: down the lift shaft, shrinking into the dark.
  if (f.dn) return { x: f.x + f.d * far * 60, y: f.y + far * 330, size: 1 - u * u * 0.75, spin: f.d * (f.t + mix) * 0.2, far };
  // He shoots away fast but stays big for a while, so you can see who it was.
  return { x: f.x + f.d * far * 240, y: f.y - far * 265, size: 1 - u * u * 0.92, spin: f.d * (f.t + mix) * 0.35, far };
}

// Whether you've reached a line, a lesson or a flag's x. Area 16 (Nov 29) walks back left on its storeys: `y` keeps it to that storey,
// `l` is reached walking left.
export const passed = (o, me) => (o.y === undefined || Math.abs(me.y - o.y) < 40) && (o.l ? me.x <= o.x : me.x >= o.x);

// The next story line to say: a line from a foe who's already gone is skipped.
export function nextLine(story, said, players) {
  while (story[said]?.of && !players.some((p) => p.id === story[said].of)) said++;
  return said;
}

// Where a swinging log is at its own clock t, and which way it's moving.
export function logAt(log, t) {
  const len = log.floor - LOG_ABOVE - LOG_PIVOT;
  const wave = (t / log.period) * Math.PI * 2 + log.phase;
  const a = Math.asin(log.reach / len) * Math.sin(wave);
  return { x: log.x + Math.sin(a) * len, y: LOG_PIVOT + Math.cos(a) * len, a, dir: Math.cos(wave) >= 0 ? 1 : -1, pivotX: log.x, pivotY: LOG_PIVOT };
}


// Area 15: how long the masked men stop and look while Kalpe or Mae shows, the wait between two of them dropping in, and how high above a roof they drop from.
export const TEASE_STEPS = STEPS_PER_SEC * 1.5;
const MASK_GAP = 40;
const MASK_DROP = 230;
// How far from you a masked man lands: off the screen's edge, never on top of you.
const MASK_NEAR = 420;
const MASK_FAR = 760;

// gear: the boss you just beat, locked on L for the whole road (Adrian, Nov 8). k: your own choice on K, which a road keeps.
export function createRoad(stop, gear, receive, difficulty = 'medium', k = SNIPER, closet = [], rune = null) {
  const { road } = stop;
  // A chest whose piece you already own stands open. `closet` carries opened coin chests' ids too.
  const chests = (road.chests ?? []).map((c) => [c.cloth ?? c.id].flat().every((id) => closet.includes(id)));
  // A chest with `foes` (Area 5's hideout, Nov 15) shows only once those foes (road.foes indices, ids n + 1) are knocked out.
  const foesOut = (c) => !c.foes || !c.foes.some((n) => game.players.some((p) => p.id === n + 1));
  const shown = (road.chests ?? []).map((c, i) => chests[i] || !c.foes);
  const game = newGame();
  game.lv = FOE_LEVEL[difficulty];
  if (road.outY) game.outY = road.outY;
  // The rifle's round goes through everyone in the campaign (Nov 18, Adrian; sim.js moveBullets). PvP keeps it stopping.
  game.pierce = true;
  game.map = road.map ?? HOLLOW;
  const me = addPlayer(game, HUMAN);
  // The Pass (`as` the Sniper) teaches the rifle on K, so it keeps him plain.
  Object.assign(me, gear === SNIPER ? loadout(null, SNIPER) : loadout(gear, k, true), rune && { rn: rune });
  // base: ids already taken (Area 1's man off Parcademy's train joins after the road's own).
  const addFoes = (list, base = 0) => {
    for (const [n, foe] of list.entries()) {
      const p = addPlayer(game, base + n + 1);
      Object.assign(p, { hero: foe.mafia ? MAFIA : foe.boy ? KEN_BOY : foe.kind === 'trapper' ? EMMAN_BOY : LOOKOUT, kind: foe.kind, hold: !!foe.hold, tower: foe.tower ?? null, home: foe.x, homeY: foe.y, see: foe.see ?? RUN_SEE, after: foe.after ?? 0, x: foe.x, y: foe.y, vy: 0, g: true, j: 2, i: 0, f: foe.f ?? -1, bump: 0 });
      // Area 1's club: which floor he's on, what he's busy with, and whether he's afraid of you.
      // Area 2's counting house too (bank.js): busy until they see you.
      if (foe.club !== undefined || foe.kind === 'bank') Object.assign(p, { club: foe.club, act: foe.act, fear: foe.fear ?? 0, al: -1, f: foe.f ?? -1 });
      // Area 1's firewood: what he's busy with (bz), where the pile is (bt), which way he's carrying (bd: 1 to the pile), his wait (bw).
      if (foe.busy) Object.assign(p, { bz: foe.busy, bt: foe.to ?? foe.x, bd: 0, bw: 0 });
      // Area 1's train: the room he's in (rm), and whether he's seen you in it yet (rs).
      if (foe.room) Object.assign(p, { rm: foe.room, rs: 0, act: foe.act ?? null });
      // Area 1's smokers (Nov 27): one shot and they go over.
      if (foe.light) p.light = foe.light;
      // Area 1's tower (Nov 27): their hits don't count as the tent's first shot.
      // Nov 28: the hoist's two stand in line on the cage, so the back one's shots pass his partner (sim.js `crew`).
      if (foe.site) Object.assign(p, { onSite: 1, crew: 2 });
      if (foe.crew) p.crew = foe.crew;
      // Area 14 (Nov 30, Adrian): Parcademy's soldiers (`so`, soldier.js's look), some with a rifle that never runs dry.
      if (foe.soldier) p.so = 1;
      if (foe.gun) Object.assign(p, { gun: foe.gun, ammo: 1e6 });
      // Area 1's Old Drain (Dec 11): the smuggler fires in volleys (`volley`), and from behind his trolley a far shot glances (sim.js `cover`).
      if (foe.volley) Object.assign(p, { volley: 1, vs: 0, vt: 0, rq: 0 });
      if (foe.cover) p.cover = foe.cover;
      // The Way Down's two (Nov 30): out of sight and out of reach behind the woodpile until they stand up (`wayStep`).
      if (foe.hid) Object.assign(p, { hid: 1, i: 1e9 });
    }
  };
  addFoes(road.foes);
  // A lift moves, so the room gets its own copy of the floors, with the lifts added at the bottom.
  const lifts = (road.lifts ?? []).map((l) => ({ x: l.x, y: l.low, w: l.w, lift: true }));
  // Area 10's rafts are floors that float sideways, the same way.
  const rafts = (road.rafts ?? []).map((r) => ({ x: r.home, y: r.y, w: r.w, raft: true }));
  // `rise` floors aren't there until the way out opens.
  // Area 18's wreck moves too: its floors are copies as well.
  const floors = [...road.platforms.filter((p) => !p.rise).map((p) => (p.sink || p.bob !== undefined || p.dip ? { ...p } : p)), ...lifts, ...rafts, ...(road.factory ? moverFloors() : [])];
  // The floating stones that give under you: where each rests (`base`), how far it's down (`dy`) and going (`dv`).
  const dips = floors.filter((p) => p.dip);
  const restDips = () => dips.forEach((p) => Object.assign(p, { y: p.base ?? p.y, base: p.base ?? p.y, dy: 0, dv: 0, on: false }));
  restDips();
  // A second player would open the pick screen, and nothing should fall from the sky here.
  Object.assign(game, { pick: 0, over: 0, win: null, drop: Infinity, floors });
  usePlatforms(floors);
  // A roof is walls: blocked from below, so a jump under it only bumps your head, and tall enough that no double jump lands on top. The page predicts them like any wall and draws rock instead.
  for (const roof of road.roofs ?? []) {
    for (let x = roof.x + WALL_W / 2; x < roof.x + roof.w; x += WALL_W) {
      for (let k = 0; k < ROOF_ROWS; k++) game.walls.push({ id: -1000 - game.walls.length, o: -1, x, y: roof.y - ROOF_GAP - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, roof: 1 });
    }
  }
  // Area 12's rock faces at the top of a stair: one wall each, drawn as the rock it stands for.
  for (const r of road.risers ?? []) game.walls.push({ id: -4000 - game.walls.length, o: -1, x: r.x + WALL_W / 2, y: r.y, hp: 1e9, t: 1e9, full: 1e9, riser: 1, ...(r.h && { h: r.h }), ...(r.out && { out: r.out }), ...(r.foe && { foe: 1 }), ...(r.on && { on: r.on }) });
  // Area 1's train (Nov 28, latest, Adrian): a brass rail right of each royal car's hatch, three rows high so no jump clears it, until
  // that room's men are out (moveRails). No top to stand on (sim.js `rail`).
  if (road.train) for (const [i, c] of RAILED.entries()) for (let k = 0; k < 3; k++) game.walls.push({ id: -9000 - i * 4 - k, o: -1, x: railX(c), y: c.top - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1, rail: i + 1 });
  // Dec 15 (Adrian: he walked out the front door with the men alive, climbed past the rail and couldn't get back down): the front door
  // holds you in too (sim.js `you`: the men still go out through it), floor to roof, and opens with the rail.
  if (road.train) for (const [i, c] of RAILED.entries()) for (const [k, y] of [TRAIN_DECK, c.top + WALL_H].entries()) game.walls.push({ id: -9100 - i * 2 - k, o: -1, x: c.x + c.w - WALL_W / 2, y, hp: 1e9, t: 1e9, full: 1e9, riser: 1, rail: i + 1, you: 1 });
  const railsDown = RAILED.map(() => 0);
  // Area 10's barricade: a stack of walls like a gate, until one hook tears it down.
  const barWalls = (i) => {
    const b = road.bars[i];
    for (let k = 0; k * WALL_H < BAR_H; k++) game.walls.push({ id: -2000 - i * 8 - k, o: -1, x: b.x, y: b.y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, bar: i + 1 });
  };
  (road.bars ?? []).forEach((_, i) => barWalls(i));
  // Area 16: the bay and the lift's foot are walled off from each other, from under the street to out of reach. Nothing draws them.
  (road.lift?.walls ?? []).forEach((x, i) => {
    for (let k = 0; k < 8; k++) game.walls.push({ id: -6000 - i * 8 - k, o: -1, x, y: 440 - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, lift: 1 });
  });
  // Hidden walls that end a stretch, from under the floors to far out of reach. Nothing draws them.
  // Nov 30: 20 high, since The Way Down's top row is at -405.
  // Dec 8, later: a block may be [x, its bottom] where the floors go deeper than 440 (the Sorting Line's rows).
  (road.blocks ?? []).forEach((b, i) => {
    const [x, y0] = Array.isArray(b) ? b : [b, 440];
    for (let k = 0; k < 20; k++) game.walls.push({ id: -7000 - i * 16 - k, o: -1, x, y: y0 - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, lift: 1 });
  });
  // The Way Down's ice (Nov 30): each fall a stack of one-shot walls (`ice`: which fall); one round through any of it brings it all down.
  (road.way?.ICE ?? []).forEach(([x, y, n], i) => {
    for (let k = 0; k < n; k++) game.walls.push({ id: -11000 - i * 8 - k, o: -1, x, y: y - k * WALL_H, hp: 1, mh: 1, t: 1e9, full: 1e9, ice: i + 1 });
  });
  // Area 16: in the outfitter's room, walled at both ends (nothing draws the walls; outfit.js draws the room).
  let inShop = false;
  (road.shops ?? (road.shop ? [road.shop] : [])).forEach(({ room: { x, w } }, j) => {
    [x + 24, x + w - 40].forEach((wx, i) => {
      for (let k = 0; k < 12; k++) game.walls.push({ id: -8000 - j * 40 - i * 16 - k, o: -1, x: wx, y: 440 - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, lift: 1 });
    });
  });
  pickShop(road, road.start.x);
  // Area 5: at Vador's stool in the blacksmith's.
  let atSmith = false;
  // Lantern Row: by the swordsmith's anvil.
  let atAnvil = false;
  // Area 11: standing on the hole's lip (J goes into the hidden cave).
  let atHole = false;
  // Area 16: down the lift yet. From then on a fall puts you back at its foot.
  let rode = false;
  // Area 5: standing at the village board.
  let atBoard = false;
  const home = () => (rode ? road.lift.foot : road.start);
  const plates = road.plates ?? [];
  const gates = (road.gates ?? []).map(() => 1);
  let down = plates.map(() => 0);
  let held = 0;
  // A J spent on a prompt (the fox, a chest, a door, the board, a panel's close) never fires: J stays dead until it's let go (Adrian, Nov 26).
  let eatJ = false;
  let shutOnYou = 0;
  let wentEmpty = 0;
  let sprang = 0;
  const logs = road.logs.map(() => ({ t: 0, h: 0, c: 0 }));
  let barrels = [];
  let keys = 0;
  let ack = 0;
  let phase = 'road';
  // Area 11's way back out of the hidden cave starts with a flag already yours (`startAt`).
  let at = road.startAt ?? -1;
  let falls = 0;
  let rocks = 0;
  let boxed = false;
  let armed = false;
  let flown = 0;
  let poked = 0;
  // Any of the road's men hit at all (Area 1's two at the tent stop talking).
  let hitMen = 0;
  // Area 1's Old Drain (Dec 11): his first volley close to you (dv, the page holds time there with the Dash card), when he dropped his
  // lantern (dl, the step), rounds of yours into the Boss's crates (dt), when the brink's broken end went (dk, the step).
  const drn = road.drain ? { dv: 0, dl: 0, dt: 0, dk: 0 } : null;
  function drainBefore() {
    // A round of yours that goes into his stack this step.
    for (const b of game.bullets) {
      if (b.o !== HUMAN || b.dr) continue;
      const nx = b.x + b.vx;
      if (DR.STACK.some(([x, w, n]) => nx > x && nx < x + w && b.y > 420 - DR.CH * n && b.y < 420)) {
        b.dr = 1;
        drn.dt++;
      }
    }
  }
  function drainStep() {
    const sm = game.players.find((p) => p.volley);
    if (sm?.vs && !drn.dl) drn.dl = game.tick;
    if (!drn.dv && sm && me.i === 0 && game.bullets.some((b) => b.o === sm.id && Math.abs(b.x - me.x) < 150 && Math.abs(b.y - me.y) < 80)) drn.dv = 1;
    // Landed past the gap: the end you jumped from goes into the channel.
    if (!drn.dk && me.g && me.y === DR.CULVERT[2] && me.x < DR.GAP[0]) drn.dk = game.tick;
  }
  // Area 1's tower: where the men who fell a storey lie, [x, y, facing, id].
  const bodies = [];
  // Area 1's accident board: men knocked off so far.
  let downs = 0;
  let risen = 0;
  let flyers = [];
  // Area 11: `wade` ones walk on the water between its two ends instead of a floor (sunkrun.js brings flat ones back).
  let babies = (road.babies ?? []).map((b) => ({ x: b.x, y: b.y, home: b.x, start: b.f ?? -1, f: b.f ?? -1, st: 0, vx: 0, vy: 0, bump: 0, ...(b.wade && { wade: b.wade, gone: 0 }), ...(b.sp && { sp: b.sp }) }));
  let squashed = 0;
  // Each cracked floor's clock: 0 whole, counting up once you're on it, -1 gone.
  const crumbles = floors.filter((p) => p.crumble);
  const belts = floors.filter((p) => p.belt);
  let cracks = crumbles.map(() => 0);
  let dropAt = 0;
  let dropFloor = null;
  let stamped = false;
  // Area 9. The phases: `walk` out of the grotto as Rods, `caught` under the cage, `cell` hanging in William's workshop while the page plays the talk
  // and the swing, then `road` for the jailbreak, `gate` while it slams, `trophy` at the wall, and `goal`.
  const cage = !!road.capture;
  if (cage) phase = 'walk';
  let phaseT = 0;
  // Area 9: everything's back, and the door at the end of the room is open.
  let looted = false;
  // What the cell took off you (Area 13), for the Garage's chest.
  let kitTaken = null;
  // Area 10. line: the hook in flight or reeling (`out` while flying, `hold` once you hang from a ring). aimed: what's lit up right now.
  const grab = !!road.grab;
  const rings = road.rings ?? [];
  let crates = (road.crates ?? []).map((c) => ({ x: c.x, y: c.y, home: c.x, homeY: c.y, vy: 0, g: true, reel: false }));
  let raftAt = rafts.map(() => 'home');
  const ripped = (road.bars ?? []).map(() => 0);
  // st: 0 where it was left, 1-3 in Rods' hands and the air (`kegAt`), 4 gone off. t: steps into st.
  const kegs = (road.kegs ?? []).map(() => ({ st: 0, t: 0, mx: 0, my: 0 }));
  // Area 14: the keg coming back (volley.js).
  let swept = 0;
  const volley = road.volley ? createVolley({ game, me, human: HUMAN, v: road.volley }) : null;
  let line = null;
  let aimed = null;
  let yanked = 0;
  let soaked = 0;
  // Area 12. A cracked lock (`vaultT` counts up from the moment it opened) stays open after a fall.
  const stealth = !!road.stealth;
  const vaults = road.vaults ?? [];
  const vaultT = vaults.map(() => 0);
  const watchers = (road.watch ?? []).map((w) => ({ x: w.x, a: w.a, sees: false, heat: 0 }));
  const beams = (road.beams ?? []).map((b) => ({ x: b.x, on: true }));
  const homeHounds = () => (road.hounds ?? []).map((h, i) => ({ id: 900 + i, x: h.x, y: h.y, f: h.f ?? -1, awake: false, look: i === 0 ? 0 : 1 + (i % (DOG_LOOKS - 1)) }));
  let hounds = homeHounds();
  let alarms = 0;
  let spotter = null;
  // Area 16's factory (Nov 29): its moving floors, machines, levers and lockdown (homerun.js).
  const fac = road.factory ? createHome({ game, me, floors }) : null;
  (road.vaults ?? []).forEach((_, i) => vaultWalls(i));
  // A fall past here is into the gorge's mist (Area 18) or the cloud sea (Area 14), not water.
  const misty = (x) => !!road.snow || (!!road.search && x > 1100) || (!!road.crossing && x > road.crossing.gorge);
  // Area 14: the clock each blast last threw you on, so one blast throws you once.
  const blastHit = (road.blasts ?? []).map(() => -1);

  // The road's own foes are behind you by now.
  function arm() {
    if (armed || !boxed) return;
    armed = true;
    game.players = [me];
    addFoes(road.range);
    usePlatforms(floors);
    game.pick = 0;
  }

  // `safe`: the respawn's ward (its glow and grace). Dec 5 (Adrian: the Sniper glowed coming in): none at a road's start or a dev jump.
  function place(spot, safe = RETURN_SAFE) {
    spawn(me);
    // `vx`: already running (Dec 6: out of "The Rocket" at full speed, so play picks up mid-stride).
    Object.assign(me, { x: spot.x, y: spot.y - 2, vy: 0, g: true, j: 2, i: safe, ...(spot.f && { f: spot.f }), ...(spot.vx && { vx: spot.vx, f: Math.sign(spot.vx) }) });
  }
  // Area 1's second half (Nov 27) puts you on the arena's floor first; a fall goes back to `start`, its first slab.
  place(road.enter ?? road.start, 0);
  if (road.dropIn) Object.assign(me, { y: me.y - road.dropIn, g: false, vy: 2 });
  // Area 1's collapse behind you (Nov 29, `road.chase`): its front, and how long it's been coming. null once you've reached the flag.
  const chase = road.chase;
  let front = null;
  let frontT = 0;
  const startFront = (x) => {
    front = x - chase.gap;
    frontT = 0;
  };
  if (chase) startFront((road.enter ?? road.start).x);
  // Area 1's rope (Nov 16): `hang` while you're on it. len: anchor to feet; th, w: the swing's angle and speed; at: the floor it stops at
  // next; low: at the rope's end, where A and D swing you and a jump lets go. Gone once you've let go.
  const rope = road.rope;
  let hang = null;
  let towerOut = 0;
  const hangOn = (low = false) => {
    hang = { len: (low ? rope.bottom : rope.top + rope.from) - rope.top, th: 0, w: 0, at: low ? rope.floors.length : 0, low };
    Object.assign(me, { ro: 1, x: rope.x, y: rope.top + hang.len, vx: 0, vy: 0, g: false });
  };
  if (rope) hangOn();
  // Area 1's club (Nov 16, club.js): the rope, the crashes, the hatches, his men busy until they see you, the cellar's wall.
  const club = road.club ? createClub({ game, me, fly: (f) => flyers.push(f) }) : null;
  // Area 2's counting house (Nov 17, bank.js): his four at work, the key, the door, the tube, the card.
  const bank = road.bank ? createBank({ game, me, fly: (f) => flyers.push(f) }) : null;

  // Falling sends the living foes home too, so a retry starts the same way. One you knocked off stays gone.
  // Area 15. maskOut: let loose so far. A fall takes the living ones away and gives them back, so the group at your flag starts again.
  const masked = road.masked;
  const teases = road.teases ?? [];
  // Smart, not buffed (Adrian): the practice bots' own brain at a hard level, moved by your difficulty like a boss's, and the same rules as you.
  const maskLevel = { ...DIFFICULTIES[difficulty].brain({ ...LEVELS.veryhard }), skill: 0, crate: 0, edge: false, predict: false };
  const maskBrain = new Map();
  // Area 18: the wreck, Kalpe's people, the bell's walks (blades.js).
  const blades = road.blades ? createBlades({ game, road, me, floors, unfloor: (pl) => unfloor(pl), maskLevel }) : null;
  // Area 7, Rootwater: its logs, pads, traps, weir and animals (rootrun.js).
  const root = road.root ? createRoot({ game, road, me, floors, unfloor: (pl) => unfloor(pl), input: () => keys }) : null;
  // Area 9 past the pit: its bobbing stones, the rock that falls, the monkey (mossrun.js).
  const moss = road.moss ? createMoss({ game, road, me, floors, gateOf: (id) => gates[(road.gates ?? []).findIndex((q) => q.id === id)] ?? 1, babies: () => babies, fed: () => chests.some((c, i) => c && road.chests[i].fed), got: closet.filter((id) => id.startsWith('tort9-')).length }) : null;
  // Area 11: its boulders, the statue's head, the surge, the water, the hole and the smith (sunkrun.js).
  const sk = road.sunk ? createSunk({ game, me, floors, babies: () => babies, cfg: road.sunk }) : null;
  // Area 13 up to the cage (Nov 29): the dogs, the sluice and the hunt's own flags (huntrun.js), only while you walk.
  const hunt = road.hunt ? createHunt({ game, me, floors, place, cfg: road.hunt }) : null;
  // Area 18's store bay (Dec 7): the trolley and the vent (storerun.js).
  const store = road.store ? createStore({ game, me, cfg: road.store, floors, PW }) : null;
  // Lantern Row's festival night (Dec 16): the gallery, the roof cords (festival.js).
  const fest = road.fest ? createFestival({ game, me, cfg: road.fest, ground: townGround, HUMAN }) : null;
  // Its Drive Room (Dec 8, later): the crane, its castings, the live cable (driverun.js).
  // Its Sorting Line past the exit ledge (Dec 8): a press that lands on you is back to the flag (sortrun.js).
  // Steps held in the grinder bed before the flag (the take's body is back down in the teeth by then).
  let grinding = 0;
  let grindY = 0;
  // Under a press (Dec 8, later): where you're held, hidden, while the page plays the squash; null in the grinder.
  let pressedAt = null;
  const drive = road.drive
    ? createCrane({
        game,
        me,
        floors,
        stepMs: 1000 / STEPS_PER_SEC,
        crushed: (kind, at) => {
          if (grinding) return;
          // A press (Dec 8, later, Adrian): the grinder's hold and take, squashed flat where it came down; you're hidden till the flag.
          // The grinder under belt 2's gap (Dec 9): its take, as a fall into any grinder; held hidden there the same.
          if (kind === 'press' || kind === 'grind') {
            game.fx.push(kind === 'press' ? { k: 'squish', id: HUMAN, x: Math.round(at[0]), y: at[1], f: me.f } : { k: 'grind', id: HUMAN, x: Math.round(at[0]), y: at[1], f: me.f });
            grinding = GRIND_HOLD;
            pressedAt = [me.x, me.y];
            me.hid = 1;
            return;
          }
          game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: me.f });
          fell('caught');
        },
      })
    : null;
  const clock = road.clock ? createClock({ game, me, floors, keys: () => keys }) : null;
  let maskOut = 0;
  let maskDown = 0;
  let maskWait = 0;
  let maskNo = 0;
  let roofed = false;
  const teased = teases.map(() => 0);
  let teaseT = 0;
  let teaseX = 0;
  const seenDogs = new Set();
  let gregCalls = 0;

  // A roof point off the screen's edge, ahead of you or behind.
  function dropSpot(behind) {
    const want = me.x + (behind ? -1 : 1) * (MASK_NEAR + MASK_FAR) / 2;
    let best = null;
    for (const pl of floors) {
      if (!pl.roof) continue;
      const x = Math.max(pl.x + 30, Math.min(pl.x + pl.w - 30, want));
      const off = (x - me.x) * (behind ? -1 : 1);
      if (off < MASK_NEAR || off > MASK_FAR || x > masked.to) continue;
      if (!best || Math.abs(x - want) < Math.abs(best.x - want)) best = { x, y: pl.y };
    }
    return best;
  }

  function moveMasked() {
    if (teaseT > 0) teaseT--;
    ringBell();
    teases.forEach((t, i) => {
      if (teased[i] || t.still || me.x < t.x) return;
      teased[i] = 1;
      teaseT = TEASE_STEPS;
      teaseX = t.at?.x ?? me.x;
    });
    if (!masked || me.x < masked.from) return;
    // Area 20 (Dec 7): only over the roofs (`top`); down in a lane they go the way they came, and come back when you're up again.
    if (masked.top !== undefined && me.y > masked.top) {
      for (const p of game.players) if (p.kind === 'masked') game.fx.push({ k: 'vanish', id: p.id, x: p.x, y: p.y - 18, f: p.f, ...(road.town && { town: 1 }) });
      maskOut -= game.players.filter((p) => p.kind === 'masked').length;
      game.players = game.players.filter((p) => p.kind !== 'masked');
      return;
    }
    // The town's watch is behind you for good.
    if (!roofed) {
      roofed = true;
      game.players = game.players.filter((p) => p === me || p.kind === 'masked');
    }
    // Past the roofs they're gone, the way they came: they keep away from the valley road.
    if (me.x >= masked.to) {
      for (const p of game.players) if (p.kind === 'masked') game.fx.push({ k: 'vanish', id: p.id, x: p.x, y: p.y - 18, f: p.f, ...(road.town && { town: 1 }) });
      game.players = game.players.filter((p) => p.kind !== 'masked');
      return;
    }
    if (maskWait > 0 && --maskWait > 0) return;
    const alive = game.players.filter((p) => p.kind === 'masked').length;
    const allowed = masked.groups.filter((x) => me.x >= x).length * masked.each;
    const id = [1, 2, 3].find((n) => !game.players.some((p) => p.id === n));
    if (alive >= 3 || maskOut >= allowed || id === undefined) return;
    // Every third one comes from behind you. Dec 12 (mine): each group its own way in, so no wave reads like the last: the first drops
    // from the sky, the second leaps up out of the lanes beside the roofs, the third all come from behind, the fourth drops again.
    const wave = Math.max(0, masked.groups.filter((x) => me.x >= x).length - 1);
    const behind = wave === 2 || maskNo % 3 === 2;
    const spot = dropSpot(behind) ?? dropSpot(!behind);
    if (!spot) return;
    // Not through addPlayer: a second player there would open the pick screen and clear the world, Greg included.
    const p = { id, f: Math.sign(me.x - spot.x) || -1, b: 0, lives: 1, wins: 0, hero: MASKED, ready: true, cd: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
    spawn(p);
    const rise = wave === 1 && road.town ? riseSpot(spot) : null;
    Object.assign(p, { kind: 'masked', crew: 1, oj: 1, x: spot.x, y: spot.y - MASK_DROP, vx: 0, vy: 0, g: false, j: 1, i: 0, home: spot.x, homeY: spot.y }, rise ?? {});
    game.players.push(p);
    maskBrain.set(id, newBrain(id, maskLevel));
    maskOut++;
    maskNo++;
    maskWait = MASK_GAP;
    if (!rise) game.fx.push({ k: 'vanish', id, x: p.x, y: p.y - 18, f: p.f, ...(road.town && { town: 1 }) });
  }
  // Up out of the lane beside the roof he lands on: from under its nearer end, thrown up past its edge (a jump no one could make: he
  // climbed the wall unseen; the first you see is him in the air).
  function riseSpot(spot) {
    const pl = floors.find((o) => o.roof && spot.x >= o.x && spot.x <= o.x + o.w);
    if (!pl) return null;
    const left = Math.abs(spot.x - pl.x) < Math.abs(pl.x + pl.w - spot.x);
    const x = left ? pl.x - 14 : pl.x + pl.w + 14;
    return { x, y: pl.y + 150, vy: -23, vx: left ? 2.6 : -2.6, f: left ? 1 : -1 };
  }
  // Dec 12 (mine): the fire tower's alarm bell. A shot that rings it makes them stop and look, as the teases do.
  function ringBell() {
    if (!road.fire || teaseT > 0) return;
    const [bx, by] = road.fire.bell;
    // The whole step's path, not just where the round is now (the rifle's round is fast).
    const near = (b) => {
      const ax = b.x - b.vx;
      const t = b.vx ? Math.max(0, Math.min(1, (bx - ax) / b.vx)) : 1;
      return Math.abs(ax + b.vx * t - bx) < 14 && Math.abs(b.y - b.vy * (1 - t) - by) < 16;
    };
    if (!game.bullets.some((b) => b.o === HUMAN && near(b))) return;
    teaseT = TEASE_STEPS;
    teaseX = bx;
    game.fx.push({ k: 'bell', id: HUMAN, x: bx, y: by, f: 1 });
  }

  // Larchfall's river (Nov 23): under its surface is a fall, well before the bottom of the world.
  const sunk = (p) => (!!road.river && p.x > road.river.x && p.y > road.river.y + 12) || (moss?.sunk(p) ?? sk?.sunk(p) ?? hunt?.sunk(p) ?? root?.sunk(p) ?? null) !== null;
  const riverFx = (p) => (sunk(p) ? { sy: root?.sunk(p) ?? road.river?.y ?? moss?.sunk(p) ?? sk?.sunk(p) ?? hunt.sunk(p) } : {});
  function fell(how = 'fell') {
    falls++;
    if (masked) {
      maskOut -= game.players.filter((p) => p.kind === 'masked').length;
      game.players = game.players.filter((p) => p.kind !== 'masked');
      maskWait = MASK_GAP;
    }
    // William's cave is dry: a fall there is into the canyon, not the water.
    if (how === 'fell' && road.home && me.x > road.home.to) how = 'pit';
    // Area 14: past his workshop it's the cloud sea under you, not his pit.
    // Area 7's croc swallowed you (cliffs.js drew it): no splash.
    game.fx.push({ k: how, id: HUMAN, x: me.x, y: Math.min(H, me.y), f: me.f, ...(misty(me.x) ? { mist: 1 } : road.mine || road.bank ? { dark: 1 } : {}), ...riverFx(me), ...(root?.quiet?.(me) && { quiet: 1 }) });
    place(road.checks[at] ?? home());
    if (chase && at < 0) startFront(home().x);
    // Missed the swing: back on the rope's end.
    if (rope && at < 0) hangOn(true);
    club?.fell(road.checks[at] ?? home());
    bank?.fell();
    if (clock && phase === 'road') clock.reset(road.checks[at] ?? road.free);
    for (const p of game.players.slice(1)) Object.assign(p, { x: p.home, y: p.homeY, vx: 0, vy: 0, g: true, n: 0, jw: 0, tr: 0, ss: 0, f: -1 });
    blades?.fell(road.checks[at] ?? home());
    root?.fell();
    moss?.fell();
    sk?.fell();
    if (phase === 'walk') hunt?.fell();
    store?.fell();
    fest?.fell();
    drive?.fell();
    // The little ones still standing waddle back too. Flattened ones stay flat.
    for (const b of babies) if (b.st === 0) Object.assign(b, { x: b.home, f: b.start, bump: 0 });
    // Area 1's arena floors (`once`, Nov 27) stay gone.
    for (const { fs } of rest.values()) for (const f of fs) unfloor(f);
    rest.clear();
    if (mastOn) unfloor(mastOn);
    mastOn = null;
    mastT = -1;
    resetBlasts();
    if (road.snow || road.train) barrels = [];
    for (const pl of crumbles) if (!pl.once && !floors.includes(pl)) floors.push(pl);
    cracks = crumbles.map((pl, i) => (pl.once && cracks[i] < 0 ? cracks[i] : 0));
    restDips();
    game.bullets = game.bullets.filter((b) => b.o === HUMAN);
    // Area 10: a crate holding a plate stays put, the rest go home so none is ever stuck out of reach. The raft floats back to its mooring.
    if (grab) {
      line = null;
      me.zp = 0;
      // Area 14: the keg is back on its ledge, the door whole.
      if (volley?.on) {
        volley.reset();
        for (const k of kegs) k.st = 0;
      }
      for (const c of crates) if (!plates.some((p) => onPlate(p, c.x, c.y))) Object.assign(c, { x: c.home, y: c.homeY, vy: 0, g: true, reel: false });
      rafts.forEach((f, i) => (f.x = road.rafts[i].home));
      raftAt = rafts.map(() => 'home');
    }
    // Area 12: the dogs settle back where they were. Cracked locks stay open.
    if (stealth) {
      hounds = homeHounds();
      spotter = null;
      phase = 'road';
      fac?.reset();
    }
  }

  const open = () => !road.range || (armed && game.players.length === 1 && !flyers.length);
  const floorAt = (x, y) => floors.some((p) => p.y === y && x > p.x && x < p.x + p.w);

  // A gate or lift works while every plate wired to it is down.
  // A gate no plate works never opens (Area 9's last gate: its plate is bait).
  const works = (id) => plates.some((p) => p.opens === id) && plates.every((p, i) => p.opens !== id || down[i]);
  function pressPlates() {
    const was = down;
    down = plates.map((p) => +(game.players.some((o) => o.g && onPlate(p, o.x, o.y)) || game.traps.some((t) => t.g && onPlate(p, t.x, t.y)) || crates.some((c) => c.g && onPlate(p, c.x, c.y))));
    plates.forEach((p, i) => down[i] && !was[i] && game.fx.push({ k: 'plate', id: HUMAN, x: p.x, y: p.y, f: 1 }));
  }

  function moveGates() {
    (road.gates ?? []).forEach((gate, i) => {
      const was = gates[i];
      if (works(gate.id)) gates[i] = Math.max(0, was - GATE_OPEN);
      // It never comes down on someone standing under it.
      else if (!game.players.some((o) => Math.abs(o.x - gate.x) < WALL_W / 2 + PW / 2 && o.y > gate.y - GATE_H && o.y - PH < gate.y)) gates[i] = Math.min(1, was + GATE_SHUT);
      if (was === 1 && gates[i] < 1) game.fx.push({ k: 'gateup', id: HUMAN, x: gate.x, y: gate.y, f: 1 });
      if (was < 1 && gates[i] === 1) game.fx.push({ k: 'gateshut', id: HUMAN, x: gate.x, y: gate.y, f: 1 });
      if (was < GATE_SOLID && gates[i] >= GATE_SOLID && me.x < gate.x && gate.x - me.x < 700 && !moss?.robbed()) shutOnYou++;
    });
  }

  // A shut gate is a stack of walls, so bodies, bullets and thrown traps all stop at it, and the page predicts it like any wall.
  function gateWalls() {
    game.walls = game.walls.filter((w) => !w.gate);
    (road.gates ?? []).forEach((gate, i) => {
      if (gates[i] < GATE_SOLID) return;
      for (let k = 0; k * WALL_H < GATE_H; k++) game.walls.push({ id: -1 - i * 8 - k, o: -1, x: gate.x, y: gate.y - k * WALL_H, hp: 99, t: 1e9, full: 1e9, gate: 1 });
    });
  }

  // A lift carries whoever is standing on it, and any trap sitting on it. A `shuttle` (Area 9's, Adrian, Nov 26) runs up and down by itself
  // while its plate is held, waiting `wait` steps at each end, and stays up while anyone stands on it.
  const shuttles = (road.lifts ?? []).map(() => ({ up: true, t: 0 }));
  // Area 1's builder's hoist (Nov 28, Adrian): `wait` steps after you first step off the start (or `late` steps whatever you do) it brings
  // its men up to the roof; once they're gone it takes you down when you've stood on it `wait` steps, and comes back up for you whenever
  // you're on the roof (after a fall puts you back there). Otherwise it stays where it is.
  const hoist = { t: 0, moved: null, on: 0 };
  const hoistWant = (def, f, on) => {
    hoist.t++;
    if (hoist.moved === null && Math.abs(me.x - road.start.x) > 30) hoist.moved = hoist.t;
    if (game.players.some((o) => o.onSite)) return hoist.t >= Math.min(def.late, (hoist.moved ?? Infinity) + def.wait) ? def.high : def.low;
    hoist.on = me.g && on(me.x, me.y) ? hoist.on + 1 : 0;
    if (hoist.on >= def.wait) return def.low;
    if (hoist.on === 0 && me.g && me.y === def.high) return def.high;
    return f.y;
  };
  function moveLifts() {
    (road.lifts ?? []).forEach((def, i) => {
      const f = lifts[i];
      const on = (x, at) => at === f.y && x > f.x - PW / 2 && x < f.x + f.w + PW / 2;
      let want = def.hoist ? hoistWant(def, f, on) : works(def.id) ? def.high : def.low;
      if (def.shuttle) {
        const sh = shuttles[i];
        if (!works(def.id)) Object.assign(sh, { up: true, t: 0 });
        else {
          const end = sh.up ? def.high : def.low;
          const ridden = game.players.some((o) => o.g && on(o.x, o.y));
          if (f.y === end && !(sh.up && ridden) && ++sh.t >= def.wait) Object.assign(sh, { up: !sh.up, t: 0 });
          want = sh.up ? def.high : def.low;
        }
      }
      if (f.y === want) return;
      if (f.y === def.low || f.y === def.high) game.fx.push({ k: 'liftgo', id: HUMAN, x: f.x + f.w / 2, y: f.y, f: 1 });
      const sp = def.speed ?? LIFT_SPEED;
      const y = f.y + Math.max(-sp, Math.min(sp, want - f.y));
      let riders = 0;
      for (const o of game.players) {
        if (o.g && on(o.x, o.y)) {
          o.y = y;
          riders++;
        }
      }
      for (const t of game.traps) if (t.g && on(t.x, t.y)) t.y = y;
      f.y = y;
      if (y === def.high && !riders) wentEmpty++;
    });
  }

  // ---------- Area 1's rope (Nov 16). Numbers mine, unconfirmed ----------
  // The swing: a pendulum from the roof's hole. Hits and your own recoil push it; at the rope's end A and D pump it.
  const SWING_G = 3.3;
  const SWING_DAMP = 0.994;
  const SWING_MAX = 0.62;
  const SWING_HIT = 0.45;
  const SWING_PUMP = 0.0016;
  // Sliding down (px a step): on its own, with Down held. Up holds you where you are.
  const SLIDE = 2.6;
  const SLIDE_FAST = 7;
  // Letting go: the swing's own speed, at most this, and a small hop; the double jump is still yours (it's how a bad swing is saved).
  const LET_GO_MAX = 15;
  const LET_GO_HOP = -6;
  const towerLeft = (y) => game.players.filter((p) => p.tower && p.homeY === y).length;
  // On the rope only the gun and the turn work; the room reads Up, Down and the jump itself.
  function ropeKeys(mine) {
    const pressed = keys & ~held;
    if (hang.low && pressed & KEY.JUMP) {
      // Let go: the swing's speed along the arc and a small hop, with the second jump left.
      const v = hang.w * hang.len;
      const vx = Math.max(-LET_GO_MAX, Math.min(LET_GO_MAX, v * Math.cos(hang.th)));
      hang = null;
      Object.assign(me, { ro: 0, vx, vy: LET_GO_HOP, g: false, j: 1 });
      game.fx.push({ k: 'letgo', id: HUMAN, x: me.x, y: me.y, f: me.f });
      return mine & ~KEY.JUMP;
    }
    return mine & (KEY.SHOOT | KEY.LEFT | KEY.RIGHT);
  }
  function moveRope() {
    const L = hang.len;
    // What hit you this step (and your own recoil), as a push on the swing.
    hang.w += (me.vx / L) * SWING_HIT;
    const dir = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
    if (hang.low && dir && (Math.sign(hang.w) === dir || Math.abs(hang.w) < 0.004)) hang.w += SWING_PUMP * dir;
    hang.w -= (SWING_G / L) * Math.sin(hang.th);
    hang.w *= SWING_DAMP;
    hang.th += hang.w;
    if (Math.abs(hang.th) > SWING_MAX) {
      hang.th = Math.sign(hang.th) * SWING_MAX;
      hang.w *= -0.3;
    }
    // Down the rope, stopping at each floor until nobody is left on it.
    if (!hang.low) {
      const speed = keys & KEY.UP ? 0 : keys & KEY.DOWN ? SLIDE_FAST : SLIDE;
      let feet = rope.top + hang.len + speed;
      const stop = rope.floors[hang.at];
      if (stop !== undefined && feet >= stop) {
        if (towerLeft(stop) > 0) feet = stop;
        else {
          hang.at++;
          game.fx.push({ k: 'clear', id: HUMAN, x: me.x, y: stop, f: me.f });
        }
      }
      if (feet >= rope.bottom) {
        feet = rope.bottom;
        hang.low = true;
      }
      hang.len = feet - rope.top;
    }
    Object.assign(me, { x: rope.x + Math.sin(hang.th) * hang.len, y: rope.top + Math.cos(hang.th) * hang.len, vx: 0, vy: 0, g: false });
  }
  // The tower's men are out once they're through the glass on either side, or off their landing.
  const TOWER_SCREAMS = ['AAAAAAAAAA', 'NOT THE WINDOW', 'I JUST CLEANED THAT', 'WAAAAAIT', 'MY HAAAT', 'TELL MY MOTHER', 'AAAAAAAAAA', 'NOOOOOO'];
  function towerFall(p) {
    const out = p.x < rope.wall || p.x > rope.glass;
    if (!out && !(p.y > p.homeY + 40)) return false;
    const d = out ? (p.x < rope.wall ? -1 : 1) : Math.sign(p.vx) || 1;
    flyers.push({ id: p.id, h: p.hero, n: -1, s: TOWER_SCREAMS[towerOut++ % TOWER_SCREAMS.length], x: p.x, y: p.y, d, t: 0, dn: 1 });
    if (out) game.fx.push({ k: 'glass', id: p.id, x: d < 0 ? rope.wall : rope.glass, y: p.y - PH / 2, f: d });
    game.players = game.players.filter((o) => o !== p);
    return true;
  }

  function foeKeys(p) {
    // The Way Down's two, still behind the woodpile.
    if (p.hid) return 0;
    const dx = me.x - p.x;
    const far = Math.abs(dx);
    const level = Math.abs(me.y - p.y) < 30;
    // Area 18: Kalpe's people (blades.js).
    if (p.blade) return blades.keys(p);
    // Area 1's club: busy until they see you, surprised, then they fight (club.js).
    if (p.kind === 'club') return club.manKeys(p, floorAt);
    if (p.kind === 'bank') return bank.manKeys(p, floorAt);
    // Area 1's tower: they walk back to their spot after a shove and fire across the shaft whenever you're level, each on his own beat.
    if (p.tower) {
      const back = p.home - p.x;
      if (Math.abs(back) > 6) return back < 0 ? KEY.LEFT : KEY.RIGHT;
      p.f = Math.sign(dx) || p.f;
      return level && hang && game.tick % TOWER_FIRE === (p.id * 17) % TOWER_FIRE ? KEY.SHOOT : 0;
    }
    // A masked man thinks in the air too: his one jump is what saves him after a shove.
    if (p.kind === 'masked') {
      // They stop and look while Kalpe or Mae shows: the one moment they forget you.
      if (teaseT > 0 && p.g) {
        p.f = Math.sign(teaseX - p.x) || p.f;
        return 0;
      }
      return botKeys(game, maskBrain.get(p.id));
    }
    // Netted or in a jaw: out of action, but a shot can still knock them off.
    if (!p.g || p.n > 0 || p.jw > 0) return 0;
    if (p.kind === 'trapper') {
      // `after`: he holds his fire while that man is still up (Area 7's cliff 3, Dec 8).
      const waits = p.after && game.players.some((o) => o.id === p.after);
      // Dec 8, later (Adrian): once that man's gone (the croc took him), he turns on the croc and fires on him, not you, till it has him.
      const croc = p.after && !waits ? root?.crocAt?.(p) ?? null : null;
      if (croc !== null) {
        p.f = Math.sign(croc - p.x) || p.f;
        return game.tick % TRAPPER_FIRE === (p.id * 7) % TRAPPER_FIRE ? KEY.SHOOT : 0;
      }
      const fire = !waits && level && far < FIRE_REACH && game.tick % TRAPPER_FIRE === (p.id * 7) % TRAPPER_FIRE ? KEY.SHOOT : 0;
      if (!level || far > p.see) {
        const back = p.home - p.x;
        return p.hold && Math.abs(back) > 6 ? (back < 0 ? KEY.LEFT : KEY.RIGHT) : 0;
      }
      p.f = Math.sign(dx) || p.f;
      // `hold` ones keep their post and shoot. The rest come for you like a guard, shooting as they come.
      if (p.hold || far < 8) return fire;
      const dir = Math.sign(dx);
      if (!floorAt(p.x + dir * 22, p.y)) return fire;
      if (far > SPRINT_AT) p.ss = 2;
      return (dir < 0 ? KEY.LEFT : KEY.RIGHT) | fire;
    }
    if (p.kind === 'guard' && p.bz) {
      // Area 1's smokers hear you coming even from a step up or down (Nov 27, Adrian: near them, "!" and they shoot).
      if (far <= p.see && (level || (p.bz === 'smoke' && Math.abs(me.y - p.y) < 100))) wake(p);
      else return busyKeys(p);
    }
    // Area 1's Old Drain (Dec 11, Adrian's pick B): the smuggler. He hears you on his row ("!"), drops his lantern, then fires down the
    // culvert in volleys of three with a pause between (a dash, 0.27 s, goes through one volley). Holds his spot by the sump.
    if (p.kind === 'guard' && p.volley) {
      if (!p.vs) {
        if (!level || far > p.see) return 0;
        p.vs = 1;
        p.rq = SHOCK;
        game.fx.push({ k: 'heard', id: p.id, x: p.x, y: p.y, f: p.f });
      }
      p.f = Math.sign(dx) || p.f;
      if (p.rq > 0) {
        p.rq--;
        return 0;
      }
      const t = p.vt++ % (VOLLEY_ON + VOLLEY_OFF);
      return level && t < VOLLEY_ON ? KEY.SHOOT : 0;
    }
    // They hold their spot at the edge and fire whenever you're level (Adrian: "they won't move that much").
    if (p.kind === 'guard' && p.hold) {
      // Area 1's train (Nov 28, latest): a room's men see only their room; you dropping in catches them out a moment ("!").
      if (p.rm) {
        if (!inRoom(p.rm)) return 0;
        if (!p.rs) {
          p.rs = 1;
          // Nov 29 (Adrian): a busy one gets up first, then the "!"; r0 lets the page time his getting up.
          p.rq = p.r0 = SHOCK + (p.id % 3) * 4 + (p.act ? STAND : 0);
          if (!p.act) game.fx.push({ k: 'heard', id: p.id, x: p.x, y: p.y, f: p.f });
        }
      }
      if (p.rq > 0) {
        p.rq--;
        if (p.act && p.r0 - p.rq === STAND) game.fx.push({ k: 'heard', id: p.id, x: p.x, y: p.y, f: p.f });
        p.f = Math.sign(dx) || p.f;
        return 0;
      }
      if (!level || far > FIRE_REACH) return 0;
      p.f = Math.sign(dx) || p.f;
      return game.tick % TRAPPER_FIRE === (p.id * 7) % TRAPPER_FIRE ? KEY.SHOOT : 0;
    }
    if (p.kind === 'guard') {
      // The last man on the range has decided he's a rock.
      if (armed && flown === road.range.length - 1) return 0;
      if (!level || far > p.see || far < 8) return 0;
      const dir = Math.sign(dx);
      if (!floorAt(p.x + dir * 22, p.y)) return 0;
      // Plods up, then rushes the last stretch.
      if (far > SPRINT_AT) p.ss = 2;
      return dir < 0 ? KEY.LEFT : KEY.RIGHT;
    }
    // A lookout walks back to their post after a shove, then fires when you're in line.
    const back = p.home - p.x;
    if (Math.abs(back) > 6) return back < 0 ? KEY.LEFT : KEY.RIGHT;
    p.f = Math.sign(dx) || p.f;
    return level && far < FIRE_REACH && game.tick % FIRE_EVERY === p.id * 9 ? KEY.SHOOT : 0;
  }

  function moveLogs() {
    road.logs.forEach((log, i) => {
      const s = logs[i];
      if (s.c > 0) s.c--;
      if (s.h > 0) s.h--;
      else s.t++;
      const { x, y, dir } = logAt(log, s.t);
      game.nets = game.nets.filter((n) => {
        if (s.h > 0 || Math.abs(n.x - x) > LOG_W + 20 || Math.abs(n.y - y) > LOG_H + 20) return true;
        s.h = LOG_HOLD;
        game.fx.push({ k: 'snare', id: HUMAN, x, y, f: Math.sign(n.vx) });
        return false;
      });
      if (s.c > 0 || me.i > 0 || Math.abs(me.x - x) > LOG_W + PW / 2 || Math.abs(me.y - PH / 2 - y) > LOG_H + PH / 2) return;
      s.c = LOG_AGAIN;
      // A held log is only in the way.
      if (s.h > 0) return;
      push(game, me, dir * LOG_KNOCK, -6);
      game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: dir });
    });
  }

  // Area 1's train (Nov 28, later, Adrian): Parcademy's train beside the big crate cars. at: the tick each part began, -1 till then: the
  // meeting (you land on the first big car; the page plays the arrival film), Rods' beat, Kalpe's, Euan's, the split. A beat starts once
  // the last has ended and you've reached its car. Nov 28, latest (Adrian): nothing off their train lands on yours, nobody jumps down.
  const side = road.side ? { at: [-1, -1, -1, -1, -1] } : null;
  const ticksOf = (ms) => Math.round((ms * STEPS_PER_SEC) / 1000);
  // Area 1's train: how long a man stands caught out before he fires (mine), and whether you're inside a room.
  const SHOCK = ticksOf(850);
  const STAND = ticksOf(ROOM_STAND);
  const inRoom = (k, p = me) => {
    const c = TRAIN_CARS.find((q) => q.k === k);
    return p.x > c.x && p.x < c.x + c.w && p.y > c.top + 2 && p.y <= TRAIN_DECK + 2;
  };
  // A royal car's rail goes down once its room's men are all out of it. Dec 5 (Adrian: the rail stayed up after he cleared the room): out
  // of the room, not dead, since a man thrown onto a roof or a ledge outside lived on and held it shut.
  function moveRails() {
    RAILED.forEach((c, i) => {
      if (railsDown[i] || game.players.some((p) => p.rm === c.k && inRoom(c.k, p))) return;
      railsDown[i] = 1;
      game.walls = game.walls.filter((w) => w.rail !== i + 1);
    });
  }
  function moveSide() {
    const A = side.at;
    const t = game.tick;
    const [b1] = BIGS;
    if (A[0] < 0) {
      if (me.g && me.y === b1.top && me.x >= b1.x && me.x <= b1.x + b1.w) A[0] = t;
      return;
    }
    if (A[1] < 0 && t >= A[0] + ticksOf(MEET_MS)) A[1] = t;
    for (const i of [1, 2]) if (A[i] >= 0 && A[i + 1] < 0 && t >= A[i] + ticksOf(BEAT_MS[i - 1]) && me.x >= BIGS[i].x - 300) A[i + 1] = t;
    if (A[3] >= 0 && A[4] < 0 && t >= A[3] + ticksOf(BEAT_MS[2])) A[4] = t;
  }

  function moveBarrels() {
    for (const r of road.rollers) {
      // `near` rolls only while you're coming up to it: once you're past, it stops.
      const far = r.near ? r.x - me.x : Math.abs(me.x - r.x);
      if (rocks < (r.until ?? Infinity) && !(r.stopOn !== undefined && shown[r.stopOn]) && game.tick % r.every === 0 && far >= 0 && far < (r.near ?? BARREL_NEAR)) barrels.push({ id: game.nextId++, x: r.x, y: r.y, vx: r.dir * BARREL_SPEED, vy: 0 });
    }
    barrels = barrels.filter((b) => {
      // Area 1's boulders (Nov 28): fall in, bounce once, roll down a ramp gathering speed, keep rolling on the flat, drop off an edge.
      if (road.snow) {
        if (b.wait > 0) {
          b.wait--;
          return true;
        }
        b.x += b.vx;
        b.vy += 1.6;
        b.y += b.vy;
        const q = b.vy >= 0 && floors.find((f) => b.x > f.x && b.x < f.x + f.w && b.y >= yOn(f, b.x) && b.y - b.vy <= yOn(f, b.x) + 3);
        if (q) {
          b.y = yOn(q, b.x);
          b.vy = b.vy > 8 ? -b.vy * 0.3 : 0;
          if (q.ramp) b.vx = Math.max(-ROLL_MAX, Math.min(ROLL_MAX, b.vx + Math.sign(q.ramp) * ROLL_GAIN));
        }
      } else b.x += b.vx;
      // Bourbon's wall breaks a boulder, at the cost of one shot's worth of wall.
      const wall = game.walls.find((w) => w.y === b.y && Math.abs(b.x - w.x) < WALL_W / 2 + BARREL_R);
      if (wall) {
        wall.hp--;
        game.fx.push({ k: 'wallhit', id: HUMAN, x: wall.x - (Math.sign(b.vx) * WALL_W) / 2, y: b.y - BARREL_R, f: Math.sign(b.vx) });
        return false;
      }
      if (!road.snow && (b.vy > 0 || !floorAt(b.x, b.y))) {
        b.vy += 1.6;
        b.y += b.vy;
      }
      // The whole path this step: a sniper bullet moves far further than a boulder is wide.
      const shot = game.bullets.find((n) => n.o === HUMAN && b.x > Math.min(n.x, n.x - n.vx) - BARREL_R - 12 && b.x < Math.max(n.x, n.x - n.vx) + BARREL_R + 12 && Math.abs(n.y - (b.y - BARREL_R)) < BARREL_R + 6);
      if (shot) {
        rocks++;
        game.bullets = game.bullets.filter((n) => n !== shot);
        game.fx.push({ k: 'hit', id: HUMAN, x: b.x, y: b.y - BARREL_R, f: Math.sign(shot.vx) });
        return false;
      }
      if (me.i === 0 && Math.abs(me.x - b.x) < BARREL_R + PW / 2 && me.y > b.y - BARREL_R * 2 && me.y - PH < b.y) {
        push(game, me, Math.sign(b.vx) * BARREL_KNOCK, -6);
        game.fx.push({ k: 'hit', id: HUMAN, x: b.x, y: b.y - BARREL_R, f: Math.sign(b.vx) });
        return false;
      }
      return b.y < H + 40 && b.x > -600;
    });
  }

  // The Way Down (Nov 30). A column whose walls are partly shot goes all at once.
  function wayStep() {
    const W = road.way;
    for (const w of game.walls) if (w.ice && w.hp > 0 && game.walls.filter((o) => o.ice === w.ice).length < W.ICE[w.ice - 1][2]) w.hp = 0;
  }
  // Area 1's firewood: seeing you or a hit ends it for him and anyone busy near him (they work together). Mine.
  function wake(p) {
    for (const o of game.players) {
      if (!o.bz || Math.abs(o.x - p.x) >= 400) continue;
      if (o.bz === 'smoke') game.fx.push({ k: 'heard', id: o.id, x: o.x, y: o.y, f: o.f });
      // Nov 28, latest (Adrian: "dont let them shoot me instantly ... do this for all"): caught out a moment first.
      if (o.bz === 'smoke') o.rq = SHOCK;
      o.bz = null;
    }
  }
  // The chopper keeps his place. The carrier walks (a press every other step, about a walk's pace) to the pile and back, stooping a
  // while at each end. Mine.
  function busyKeys(p) {
    if (p.bz !== 'carry') return 0;
    const to = p.bd ? p.bt : p.home;
    if (Math.abs(to - p.x) > 5) return game.tick % 2 ? 0 : to < p.x ? KEY.LEFT : KEY.RIGHT;
    if (Math.abs(p.vx) > 0.3 || ++p.bw < BUSY_STOOP) return 0;
    p.bw = 0;
    p.bd = 1 - p.bd;
    return 0;
  }

  function moveFoes() {
    for (const p of game.players.slice(1)) {
      if (!hitMen && !p.onSite && game.fx.some((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig'))) hitMen = 1;
      if (p.bz && game.fx.some((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig'))) {
        // A shot smoker goes over on his own; his partner smokes on.
        if (p.bz === 'smoke') p.bz = null;
        else wake(p);
      }
      if (p.tower && towerFall(p)) continue;
      // The club's men fall, fly and drop out cold by club.js's rules.
      if (p.kind === 'club' || p.kind === 'bank') continue;
      // Area 1's mine: the pistol shoves the five like anyone, and one knocked into the shaft falls screaming (a flight going down).
      if (armed && road.mine) {
        if (!p.g && p.y > p.homeY + 40) {
          flown++;
          downs++;
          flyers.push({ id: p.id, h: p.hero, n: flown - 1, x: p.x, y: p.y, d: Math.sign(p.vx) || 1, t: 0, dn: 1 });
          game.players = game.players.filter((o) => o !== p);
          continue;
        }
      } else if (armed) {
        const hit = game.fx.find((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig'));
        if (hit?.k === 'hitbig') {
          flown++;
          flyers.push({ id: p.id, h: p.hero, n: flown - 1, x: p.x, y: p.y, d: hit.f, t: 0 });
          game.fx.push({ k: 'launch', id: p.id, x: p.x, y: p.y, f: hit.f });
          game.players = game.players.filter((o) => o !== p);
          continue;
        }
        // Only the rifle moves them.
        if (hit) {
          poked = 1;
          Object.assign(p, { vx: 0, vy: 0 });
        }
      }
      if (p.bump > 0) p.bump--;
      // Caught this very step: a road's net or jaw holds far longer than a fight's, since there's only one of you.
      if (p.n > 0 && p.n === p.nf && p.nf !== FOE_TIED) Object.assign(p, { n: FOE_TIED, nf: FOE_TIED });
      if (p.jw === TRAP_HOLD) Object.assign(p, { jw: FOE_TIED, tr: FOE_TIED });
      // Area 1's tower (Nov 27): a storey's fall onto a floor and he stays down where he landed (`ly`: the last floor he stood on).
      if (road.fatalDrop && p.g) {
        if (p.ly != null && p.y - p.ly > road.fatalDrop) {
          downs++;
          bodies.push([Math.round(p.x), p.y, p.f, p.id]);
          game.fx.push({ k: 'thud', id: p.id, x: p.x, y: p.y, f: p.f });
          game.players = game.players.filter((o) => o !== p);
          continue;
        }
        p.ly = p.y;
      }
      // Dec 9: a road with its own fall line (Area 18's Sorting Line and Hangar, floors at 740) judges its men by it too.
      if (p.y > (road.fellAt ? road.fellAt(p.x) : FELL_AT) || sunk(p)) {
        downs++;
        if (p.kind === 'masked') maskDown++;
        game.fx.push({ k: 'fell', id: p.id, x: p.x, y: Math.min(H, p.y), f: p.f, ...(misty(p.x) ? { mist: 1 } : road.mine || road.bank ? { dark: 1 } : {}), ...riverFx(p), ...(root?.quiet?.(p) && { quiet: 1 }) });
        game.players = game.players.filter((o) => o !== p);
        continue;
      }
      if ((p.kind === 'guard' || (p.kind === 'trapper' && !p.hold)) && p.n === 0 && p.jw === 0 && p.bump === 0 && me.i === 0 && Math.abs(me.x - p.x) < BUMP_X && Math.abs(me.y - p.y) < PH) {
        p.bump = BUMP_AGAIN;
        const dir = Math.sign(me.x - p.x) || p.f;
        push(game, me, dir * BUMP_KNOCK, -6, p.id);
        game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: dir });
      }
    }
    for (const b of game.bullets) if (b.o !== HUMAN) b.k = FOE_KNOCK;
  }

  // wasY: where your feet were before this step, so a landing on one counts even when the floor stopped you at the same moment.
  function moveBabies(wasY) {
    const wallIn = (x, y) => game.walls.some((w) => w.y === y && Math.abs(x - w.x) < WALL_W / 2);
    for (const b of babies) {
      if (b.bump > 0) b.bump--;
      if (b.st === BABY_FLOWN) {
        b.x += b.vx;
        b.vy += 1.6;
        b.y += b.vy;
        continue;
      }
      if (b.st === BABY_FLAT) continue;
      if (!(b.hold > 0) && Math.abs(b.x - me.x) < BABY_WAKE) {
        const ahead = b.x + b.f * (BABY_W / 2 + 2);
        const edge = b.wade ? ahead < b.wade[0] || ahead > b.wade[1] : !floorAt(ahead + b.f * BABY_EDGE, b.y);
        if (edge || wallIn(ahead, b.y)) b.f = -b.f;
        else b.x += b.f * (b.sp ?? BABY_SPEED);
      }
      // The whole path of a bullet this step, as with boulders.
      const shot = game.bullets.find((n) => n.o === HUMAN && b.x > Math.min(n.x, n.x - n.vx) - BABY_W / 2 - 6 && b.x < Math.max(n.x, n.x - n.vx) + BABY_W / 2 + 6 && n.y > b.y - BABY_H - 6 && n.y < b.y + 2);
      const rolled = !shot && barrels.find((r) => r.y === b.y && Math.abs(r.x - b.x) < BARREL_R + BABY_W / 2);
      if (shot || rolled) {
        const dir = Math.sign((shot ?? rolled).vx) || 1;
        if (shot) game.bullets = game.bullets.filter((n) => n !== shot);
        Object.assign(b, { st: BABY_FLOWN, vx: dir * 4.5, vy: -10 });
        game.fx.push({ k: 'hit', id: HUMAN, x: b.x, y: b.y - BABY_H / 2, f: dir });
        continue;
      }
      if (me.i > 0 || Math.abs(me.x - b.x) > BABY_W / 2 + PW / 2 - 3) continue;
      const top = b.y - BABY_H;
      if (wasY <= top + 6 && me.y >= top && me.y >= wasY) {
        b.st = BABY_FLAT;
        squashed++;
        Object.assign(me, { y: Math.min(me.y, top), vy: keys & KEY.JUMP ? STOMP_HIGH : STOMP_BOUNCE, g: false, j: 1 });
        game.fx.push({ k: 'stomp', id: HUMAN, x: b.x, y: b.y, f: me.f });
      } else if (b.bump === 0 && me.y > top && me.y - PH < b.y) {
        b.bump = BUMP_AGAIN;
        const dir = Math.sign(me.x - b.x) || -b.f;
        push(game, me, dir * BABY_KNOCK, -6);
        game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: dir });
      }
    }
    babies = babies.filter((b) => b.y < FELL_AT || b.wade);
  }

  // A floor is taken out of the room's own list, which is the one movement reads, so you fall the moment it goes.
  const unfloor = (pl) => floors.includes(pl) && floors.splice(floors.indexOf(pl), 1);
  // Area 1's slabs (Nov 27, Adrian: small cuts; Nov 28 realistic): its chunks (sim.js `cutsOf`) go at sim.js `cutSteps` (an overhang
  // whole at its root, a snow bridge its middle first); what's still standing is floors of its own in the room's list (`rest`, a ramp's
  // pieces keeping its slope).
  const yOn = (pl, x) => (pl.ramp ? rampY(pl, x) : pl.y);
  const rest = new Map();
  function cutFloor(pl, i) {
    const xs = cutsOf(pl);
    const at = cutSteps(pl);
    const e = -cracks[i] - 1;
    const m = at.filter((s) => s <= e).length;
    const was = rest.get(pl);
    if (was?.m === m) return;
    for (const f of was ? was.fs : [pl]) unfloor(f);
    const gone = new Set(at.map((s, k) => (s <= e ? k : -1)));
    const fs = [];
    for (let a = 0; a < at.length; a++) {
      if (gone.has(a)) continue;
      let b = a;
      while (b + 1 < at.length && !gone.has(b + 1)) b++;
      const y0 = yOn(pl, xs[a]);
      const f = { x: xs[a], y: y0, w: xs[b + 1] - xs[a], ...(pl.ramp && { ramp: yOn(pl, xs[b + 1]) - y0 }) };
      floors.push(f);
      fs.push(f);
      a = b;
    }
    rest.set(pl, { m, fs, gone });
    if (was) for (const k of at.keys()) if (at[k] <= e && !was.gone.has(k)) game.fx.push({ k: 'tipcut', id: HUMAN, x: (xs[k] + xs[k + 1]) / 2, y: yOn(pl, xs[k]), f: 1 });
  }
  // Area 1's crossing mast (Nov 27; Nov 28: it stays down, a fallen mast doesn't get up and leave): when the overhang holding its guy
  // anchor goes, it falls the way it leans and lands across the gap, a floor (`mast.bridge`, a ramp). mastT: steps since it started over,
  // -1 standing.
  const mastFloor = floors.find((p) => p.mast);
  let mastT = -1;
  let mastOn = null;
  function moveMast() {
    if (!mastFloor || mastT < 0) return;
    mastT++;
    if (mastT === MAST_FALL) {
      mastOn = { ...mastFloor.mast.bridge };
      floors.push(mastOn);
      game.fx.push({ k: 'mastland', id: HUMAN, x: mastOn.x + mastOn.w, y: mastOn.y + mastOn.ramp, f: 1 });
    }
  }
  // Area 1's run (Nov 30, Adrian): the rocks the Boss's man shoots holes in (`blast`, campaign.js RUN_FLOORS). Per rock: bt, steps since
  // each of its rockets was fired (-1 not yet); once one lands, the rock is what's left between its craters (`fs`, chunk by chunk as sim.js
  // `cutsOf` cuts it). The one that takes the mast's anchor brings the mast down.
  const blasts = floors.filter((p) => p.blast).map((pl) => ({ pl, bt: pl.blast.map(() => -1), fs: [] }));
  function rebuildBlasted(B) {
    const { pl, bt } = B;
    for (const f of B.fs) unfloor(f);
    unfloor(pl);
    const xs = cutsOf(pl);
    const gone = (k) => pl.blast.some(([, , x0, x1, fly], i) => bt[i] >= fly && (xs[k] + xs[k + 1]) / 2 > x0 && (xs[k] + xs[k + 1]) / 2 < x1);
    B.fs = [];
    for (let a = 0; a < xs.length - 1; a++) {
      if (gone(a)) continue;
      let b = a;
      while (b + 1 < xs.length - 1 && !gone(b + 1)) b++;
      B.fs.push({ x: xs[a], y: pl.y, w: xs[b + 1] - xs[a] });
      a = b;
    }
    floors.push(...B.fs);
  }
  function moveBlasts() {
    for (const B of blasts) {
      const { pl, bt } = B;
      let hit = false;
      pl.blast.forEach(([z0, z1, x0, x1, fly], i) => {
        if (bt[i] < 0) {
          if (!me.g || me.y !== pl.y || me.x < z0 || me.x > z1) return;
          game.fx.push({ k: 'rocketfire', id: HUMAN, x: (x0 + x1) / 2, y: pl.y, f: 1 });
        }
        if (bt[i] < 9999) bt[i]++;
        if (bt[i] !== fly) return;
        hit = true;
        game.fx.push({ k: 'rockethit', id: HUMAN, x: (x0 + x1) / 2, y: pl.y, f: 1 });
        if (pl.mast && pl.mast.anchor > x0 && pl.mast.anchor < x1) mastT = 0;
      });
      if (hit) rebuildBlasted(B);
    }
  }
  function resetBlasts() {
    for (const B of blasts) {
      for (const f of B.fs) unfloor(f);
      B.fs = [];
      if (!floors.includes(B.pl)) floors.push(B.pl);
      B.bt = B.bt.map(() => -1);
    }
  }
  // A landing kicks a floating stone down; it springs back and carries whoever stands on it. Area 9's bobbing ones take the dip on
  // top of their bob (mossrun.js).
  function moveDips() {
    for (const pl of dips) {
      const on = floors.includes(pl) && game.players.some((o) => o.g && Math.abs(o.y - pl.y) < 1 && o.x + PW / 2 > pl.x && o.x - PW / 2 < pl.x + pl.w);
      if (on && !pl.on) pl.dv += DIP_KICK;
      pl.on = on;
      pl.dv += -DIP_K * pl.dy - DIP_C * pl.dv;
      pl.dy += pl.dv;
      if (pl.bob !== undefined) continue;
      const y = pl.base + Math.round(pl.dy);
      if (y === pl.y) continue;
      for (const o of game.players) if (o.g && o.y === pl.y && o.x + PW / 2 > pl.x && o.x - PW / 2 < pl.x + pl.w) o.y = y;
      for (const t of game.traps) if (t.g && t.y === pl.y && t.x > pl.x && t.x < pl.x + pl.w) t.y = y;
      pl.y = y;
    }
  }
  function moveCrumbles() {
    crumbles.forEach((pl, i) => {
      // Gone: counting down how long ago (Area 1's slabs draw their fall by it), and on Area 14 back after MEND_STEPS.
      if (cracks[i] < 0) {
        if (cracks[i] > -999) cracks[i]--;
        if (pl.tip) cutFloor(pl, i);
        if (!road.search || cracks[i] > -MEND_STEPS) return;
        cracks[i] = 0;
        floors.push(pl);
        return;
      }
      const [creak, gone] = pl.tin ? ['tinbend', 'tindrop'] : pl.plank ? ['plankcrack', 'plankdrop'] : pl.tip ? ['tipcreak', 'tipgo'] : ['crack', 'crumble'];
      if (cracks[i] === 0) {
        // Anyone on it starts it going (Area 18's men too); Area 14 has nobody else on its roofs. Area 1's arena floors go by themselves.
        // `zone` (Area 1's last overhang, Nov 28): standing on its knob counts too, so the mast can't be skipped.
        const [z0, z1] = pl.zone ?? [pl.x, pl.x + pl.w];
        if (!pl.auto && !game.players.some((o) => o.g && o.x + PW / 2 > z0 && o.x - PW / 2 < z1 && floors.some((f) => Math.abs(o.y - yOn(f, o.x)) < 1 && o.x > f.x - PW / 2 && o.x < f.x + f.w + PW / 2 && f.x < z1 && f.x + f.w > z0))) return;
        game.fx.push({ k: creak, id: HUMAN, x: pl.x + pl.w / 2, y: pl.y, f: 1 });
        // Area 1's rockfall (Nov 27; Nov 28): loose boulders resting up the rock ramp; the overhang's whumpf shakes them free, `wait` steps
        // apart, and they roll down it gathering speed (moveBarrels).
        for (const [x, wait] of pl.rocks ?? []) {
          const q = floors.find((f) => x > f.x && x < f.x + f.w);
          barrels.push({ id: game.nextId++, x, y: q ? yOn(q, x) : pl.y, vx: 0, vy: 0, wait });
        }
      }
      if (++cracks[i] < (pl.wait ?? CRUMBLE_STEPS)) return;
      cracks[i] = -1;
      if (pl.tip) cutFloor(pl, i);
      else unfloor(pl);
      if (pl.mast) mastT = 0;
      const k0 = pl.tip ? cutSteps(pl).indexOf(0) : 0;
      game.fx.push({ k: gone, id: HUMAN, x: pl.tip ? (cutsOf(pl)[k0] + cutsOf(pl)[k0 + 1]) / 2 : pl.x + pl.w / 2, y: pl.y, f: 1 });
    });
    if (phase !== 'drop') return;
    ++dropAt;
    // Area 14: the stamp, and the glass cracking when you come down on it.
    if (road.search && dropAt === DROP_HOP) Object.assign(me, { vy: STAMP_VY, g: false });
    if (road.search && dropAt > DROP_HOP && me.g && !stamped) {
      stamped = true;
      game.fx.push({ k: 'glasscrack', id: HUMAN, x: me.x, y: me.y, f: 1 });
    }
    if (dropAt !== (road.dropShake ?? DROP_SHAKE)) return;
    unfloor(dropFloor);
    game.fx.push({ k: road.search ? 'glassbreak' : 'cavein', id: HUMAN, x: me.x, y: me.y, f: 1 });
  }

  // The goal of a `drop` road: you stop, the floor shakes, and it caves in.
  let fromY = 0;
  function startDrop() {
    phase = 'drop';
    keys = 0;
    // Area 14: square over the skylight's middle.
    if (road.search) me.x = road.goal.x;
    dropFloor = floors.find((p) => p.y === me.y && me.x > p.x && me.x < p.x + p.w);
    Object.assign(me, { vx: 0 });
    game.fx.push({ k: 'crack', id: HUMAN, x: me.x, y: me.y, f: 1 });
  }

  // ---------- Area 10: Rods' hook ----------

  // Nothing solid between you and it: a shut gate or the barricade stops the line.
  const clear = (ax, ay, bx, by) =>
    !game.walls.some((w) => {
      const u = (w.x - ax) / (bx - ax);
      if (!(u > 0.02 && u < 0.98)) return false;
      const y = ay + (by - ay) * u;
      return y > w.y - WALL_H && y < w.y;
    });

  // Every hookable thing and the point the line goes to. A crate already holding a plate isn't offered, so a stray press never shuts a gate on you.
  function hookables() {
    const list = [];
    // A ring you're already at isn't offered: standing under it, or hanging from it.
    rings.forEach((r, i) => (line?.hold && line.i === i) || Math.hypot(r.x - me.x, r.y + RING_HANG - me.y) < RING_NEAR || list.push({ k: 'ring', i, x: r.x, y: r.y }));
    crates.forEach((c, i) => !c.reel && !(c.g && plates.some((p) => onPlate(p, c.x, c.y))) && list.push({ k: 'crate', i, x: c.x, y: c.y - CRATE / 2 }));
    rafts.forEach((f, i) => raftAt[i] === 'home' && list.push({ k: 'raft', i, x: f.x + f.w / 2, y: f.y - 6 }));
    // A barricade with a keg for it isn't hooked itself (Area 14): the keg is.
    (road.bars ?? []).forEach((b, i) => !ripped[i] && !(road.kegs ?? []).some((k) => k.bar === i) && list.push({ k: 'bar', i, x: b.x, y: b.y - 90 }));
    (road.kegs ?? []).forEach((k, i) => !kegs[i].st && list.push({ k: 'keg', i, x: k.x, y: k.y - 14 }));
    for (const p of game.players.slice(1)) if (p.hk === 0 && p.y < H) list.push({ k: 'foe', i: p.id, x: p.x, y: p.y - PH / 2 });
    return list;
  }

  // What lights up: the best thing in reach and in sight, nothing while the line is out.
  function aim() {
    if (line && !line.hold) return null;
    const hx = me.x;
    const hy = me.y - PH / 2;
    let best = null;
    let score = Infinity;
    for (const t of hookables()) {
      const dx = t.x - hx;
      const d = Math.hypot(dx, t.y - hy);
      if (d > GRAB_REACH || d < 24 || !clear(hx, hy, t.x, t.y)) continue;
      const s = d + (Math.sign(dx) === me.f || Math.abs(dx) < 40 ? 0 : BEHIND_COST) - (t.k === 'foe' && Math.abs(t.y - hy) < LEVEL_Y ? FOE_FIRST : 0);
      if (s < score) [score, best] = [s, t];
    }
    return best;
  }

  // Where the line is headed right now: a foe or a crate can move.
  function tipOf(l) {
    if (l.k === 'ring') return rings[l.i];
    if (l.k === 'crate') return { x: crates[l.i].x, y: crates[l.i].y - CRATE / 2 };
    if (l.k === 'raft') return { x: rafts[l.i].x + rafts[l.i].w / 2, y: rafts[l.i].y - 6 };
    if (l.k === 'bar') return { x: road.bars[l.i].x, y: road.bars[l.i].y - 90 };
    if (l.k === 'keg') return kegNow(l.i);
    const p = game.players.find((o) => o.id === l.i);
    return p && { x: p.x, y: p.y - PH / 2 };
  }

  function kegNow(i) {
    const k = road.kegs[i];
    const s = kegs[i];
    return s.st ? kegAt(k, s.st, s.t, s.mx, s.my, road.bars[k.bar]) : { x: k.x, y: k.y - 14 };
  }

  function cast(t) {
    me.f = Math.sign(t.x - me.x) || me.f;
    // A ring is free, so one swing flows into the next.
    if (t.k !== 'ring') me.cd2 = ROAD_HOOK_CD;
    // Hooked from a ring, you're still hanging from it once the catch is in.
    const from = line?.hold ? line.i : undefined;
    line = { k: t.k, i: t.i, x: me.x + me.f * 12, y: me.y - 26, out: true, t: 0, n: 0, from };
    game.fx.push({ k: 'cast', id: HUMAN, x: me.x, y: me.y, f: me.f });
  }

  const freeze = () => Object.assign(me, { zp: HOLD_ZP, vx: 0, vy: 0 });
  // Let go: movement is yours again, with a jump in hand, so letting go of a ring mid-air can still reach a floor.
  function letGo() {
    line = null;
    Object.assign(me, { zp: 0, g: false, j: Math.max(me.j, 1) });
  }

  // Done with the catch: back to the ring you threw from, or free.
  function done() {
    const from = line.from;
    if (from === undefined) return letGo();
    line = { k: 'ring', i: from, x: rings[from].x, y: rings[from].y, out: false, hold: true, t: 0, n: 0 };
  }

  // The line reached what it was thrown at.
  function snag(at) {
    const l = line;
    if (l.k === 'ring') {
      Object.assign(l, { sx: me.x, sy: me.y, n: Math.max(6, Math.ceil(Math.hypot(at.x - me.x, at.y + RING_HANG - me.y) / RING_PULL)) });
      game.fx.push({ k: 'snag', id: HUMAN, x: at.x, y: at.y, f: me.f });
    } else if (l.k === 'crate') {
      const c = crates[l.i];
      Object.assign(c, { reel: true, g: false });
      Object.assign(l, { sx: c.x, sy: c.y, ex: me.x - me.f * CRATE_BEHIND, ey: me.y, n: REEL_STEPS });
      game.fx.push({ k: 'snag', id: HUMAN, x: at.x, y: at.y, f: me.f });
    } else if (l.k === 'raft') {
      raftAt[l.i] = 'reel';
      // It comes on its own; from a ring you just stay hanging.
      if (l.from !== undefined) done();
      else Object.assign(me, { zp: 0 });
      game.fx.push({ k: 'snag', id: HUMAN, x: at.x, y: at.y, f: me.f });
    } else if (l.k === 'keg') {
      // Hauled in off its spot, to be spun round him where he stands.
      Object.assign(kegs[l.i], { st: 1, t: 0, mx: me.x, my: me.y });
      game.fx.push({ k: 'snag', id: HUMAN, x: at.x, y: at.y, f: me.f });
    } else if (l.k === 'bar') {
      ripped[l.i] = 1;
      game.walls = game.walls.filter((w) => w.bar !== l.i + 1);
      l.n = REEL_STEPS;
      game.fx.push({ k: 'rip', id: HUMAN, x: at.x, y: road.bars[l.i].y, f: -me.f });
    } else {
      const p = game.players.find((o) => o.id === l.i);
      Object.assign(p, { hk: REEL_STEPS + FOE_STUN, n: 0, jw: 0, g: false });
      Object.assign(l, { sx: p.x, sy: p.y, n: REEL_STEPS });
      game.fx.push({ k: 'hooked', id: p.id, x: p.x, y: p.y - PH / 2, f: me.f });
    }
  }

  // Runs after the step, so it has the last word on where you, a crate or a foe are.
  function moveLine() {
    if (!line) return;
    const at = tipOf(line);
    if (!at) return letGo();
    if (line.out) {
      const dx = at.x - line.x;
      const dy = at.y - line.y;
      const d = Math.hypot(dx, dy);
      if (d > LINE_SPEED) {
        line.x += (dx / d) * LINE_SPEED;
        line.y += (dy / d) * LINE_SPEED;
        return freeze();
      }
      Object.assign(line, { x: at.x, y: at.y, out: false });
      snag(at);
    }
    const l = line;
    const u = l.n ? Math.min(1, ++l.t / l.n) : 1;
    const ease = u * u * (3 - 2 * u);
    if (l.k === 'ring') {
      if (l.hold) return freeze();
      // A swing, not a straight pull: it dips a little on the way.
      const hx = at.x;
      const hy = at.y + RING_HANG;
      const sag = Math.min(50, Math.hypot(hx - l.sx, hy - l.sy) * 0.12);
      Object.assign(me, { x: l.sx + (hx - l.sx) * ease, y: l.sy + (hy - l.sy) * ease + Math.sin(Math.PI * u) * sag, g: false });
      freeze();
      if (u === 1) {
        l.hold = true;
        game.fx.push({ k: 'clang', id: HUMAN, x: at.x, y: at.y, f: me.f });
      }
    } else if (l.k === 'crate') {
      const c = crates[l.i];
      // Up over your shoulder and down behind you.
      Object.assign(c, { x: l.sx + (l.ex - l.sx) * ease, y: l.sy + (l.ey - l.sy) * ease - Math.sin(Math.PI * u) * 60 });
      Object.assign(l, { x: c.x, y: c.y - CRATE / 2 });
      freeze();
      if (u === 1) {
        Object.assign(c, { reel: false, vy: -2 });
        done();
      }
    } else if (l.k === 'raft') {
      Object.assign(l, at);
      if (raftAt[l.i] !== 'reel') line = null;
    } else if (l.k === 'bar') {
      freeze();
      if (u === 1) done();
    } else if (l.k === 'keg') {
      const s = kegs[l.i];
      const k = road.kegs[l.i];
      freeze();
      s.t++;
      if (s.st === 1 && s.t >= KEG.haul) {
        Object.assign(s, { st: 2, t: 0 });
        game.fx.push({ k: 'kegspin', id: HUMAN, x: me.x, y: me.y, f: me.f });
      } else if (s.st === 2 && s.t >= KEG.spin) {
        Object.assign(s, { st: 3, t: 0 });
        game.fx.push({ k: 'keglet', id: HUMAN, x: me.x, y: me.y - 30, f: me.f });
      } else if (s.st === 3 && s.t >= KEG.fly) {
        // It meets the planks and goes off: the barricade is blown in and nothing of it stops you.
        const b = road.bars[k.bar];
        // Area 14 (Dec 18): it goes through them instead, and somebody's there.
        if (volley) {
          Object.assign(s, { st: 4, t: 0 });
          volley.start();
          return done();
        }
        Object.assign(s, { st: 4, t: 0 });
        ripped[k.bar] = 1;
        game.walls = game.walls.filter((w) => w.bar !== k.bar + 1);
        game.fx.push({ k: 'kegboom', id: HUMAN, x: b.x, y: b.y, f: me.x < b.x ? 1 : -1 });
        return done();
      }
      const at = kegNow(l.i);
      me.f = at.f;
      Object.assign(l, { x: at.x, y: at.y });
    } else {
      const p = game.players.find((o) => o.id === l.i);
      Object.assign(p, { x: l.sx + (me.x - me.f * 28 - l.sx) * ease, y: l.sy + (me.y - 4 - l.sy) * ease - Math.sin(Math.PI * u) * 44, vx: 0, vy: 0, g: false });
      Object.assign(l, { x: p.x, y: p.y - PH / 2 });
      freeze();
      if (u === 1) {
        // Past your shoulder and on: into the water if that's what's behind you.
        Object.assign(p, { vx: -me.f * TOSS_VX, vy: TOSS_VY });
        yanked++;
        done();
      }
    }
  }

  // Your keys, with the hook taken out of them while something is lit: the skill hooks that instead of throwing a plain hook.
  function hookKeys(mine) {
    const tap = (k) => keys & k && !(held & k);
    if (volley?.on) return volley.keys(mine, tap(KEY.SKILL2), KEY.SKILL2);
    if (line?.hold) {
      if (keys & KEY.LEFT) me.f = -1;
      if (keys & KEY.RIGHT) me.f = 1;
      if (tap(KEY.JUMP) || tap(KEY.DOWN)) {
        letGo();
        // Down just lets go; Jump lets go and jumps, both from this same step, carrying on the way you face.
        if (!(keys & KEY.JUMP)) mine &= ~KEY.DOWN;
        Object.assign(me, { j: 2, vx: me.f * 3 });
      }
    }
    aimed = aim();
    if (aimed) {
      // Rods' hook is your L gear on his road (the road's lock).
      if (tap(KEY.SKILL2) && (aimed.k === 'ring' || me.cd2 === 0)) cast(aimed);
      mine &= ~KEY.SKILL2;
    }
    if (line && !line.hold) mine &= ~KEY.SKILL2;
    return mine;
  }

  function moveCrates() {
    for (const c of crates) {
      if (c.reel || (c.g && floorAt(c.x, c.y))) continue;
      const was = c.y;
      c.vy = Math.min(c.vy + 1.6, 20);
      c.y += c.vy;
      const pl = floors.find((p) => was <= p.y && c.y >= p.y && c.x > p.x && c.x < p.x + p.w);
      if (pl) {
        Object.assign(c, { y: pl.y, vy: 0, g: true });
        game.fx.push({ k: 'crateland', id: HUMAN, x: c.x, y: c.y, f: 1 });
      } else c.g = false;
      if (c.y > FELL_AT) {
        soaked++;
        game.fx.push({ k: 'soak', id: HUMAN, x: c.x, y: H, f: 1 });
        Object.assign(c, { x: c.home, y: c.homeY, vy: 0, g: true });
      }
    }
  }

  // Reeled in to its `to` side, then it carries you back across once you're on it.
  function moveRafts() {
    (road.rafts ?? []).forEach((def, i) => {
      const f = rafts[i];
      const on = (o) => o.g && o.y === f.y && o.x > f.x - PW / 2 && o.x < f.x + f.w + PW / 2;
      if (raftAt[i] === 'near' && on(me)) raftAt[i] = 'ride';
      const to = raftAt[i] === 'reel' ? def.to : raftAt[i] === 'ride' ? def.home : null;
      if (to === null) return;
      const dx = Math.max(-(raftAt[i] === 'reel' ? RAFT_REEL : RAFT_SPEED), Math.min(raftAt[i] === 'reel' ? RAFT_REEL : RAFT_SPEED, to - f.x));
      for (const o of game.players) if (on(o)) o.x += dx;
      f.x += dx;
      if (f.x === to) raftAt[i] = raftAt[i] === 'reel' ? 'near' : 'home';
    });
  }

  // ---------- Area 12: William's house, as Shade ----------

  // A shut door is a stack of walls, like a gate, so nothing gets past it and the page predicts it. It runs far above the door, unseen,
  // so stacked moss walls can't lift you over it (Adrian, Nov 13).
  function vaultWalls(i) {
    game.walls = game.walls.filter((w) => w.vault !== i + 1);
    if (vaultT[i]) return;
    // `rows`: Area 16's back door stops under the storey over it.
    for (let k = 0; k < (vaults[i].rows ?? VAULT_ROWS); k++) game.walls.push({ id: -3000 - i * 16 - k, o: -1, x: vaults[i].x, y: vaults[i].y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, vault: i + 1 });
  }

  // The page solves the lock in its panel and says so. Only from the door itself, and only while nothing else is going on.
  function unlock(i) {
    const v = vaults[i];
    if (!v || vaultT[i] || phase !== 'road' || Math.abs(me.x - v.x) > LOCK_REACH || Math.abs(me.y - v.y) > 40) return;
    vaultT[i] = 1;
    vaultWalls(i);
    game.fx.push({ k: 'vault', id: HUMAN, x: v.x, y: v.y, f: 1 });
  }

  // You can be seen unless a dash or a fresh return is passing everything through you; Area 16: or you're in his garden's leaves or the
  // quench steam. `seen` also needs you not vanished: dogs and beams. His cameras see through a vanish (Adrian, Nov 30: Shade's vanish
  // gets you past his dogs, never his cameras; get something of his between you and the lens).
  const bare = () => phase === 'road' && me.i === 0 && !(fac && hiddenAt(me.x, me.y, game.tick));
  const seen = () => bare() && me.iv === 0;
  // Area 16's cameras (Dec 1, Adrian: "I can just dash on cameras"): a dash no longer hides you from them, only a fresh return's
  // grace, his leaves and steam do. Elsewhere a camera sees what anything sees.
  const lens = () => (fac ? phase === 'road' && (me.i === 0 || me.ds > 0) && !hiddenAt(me.x, me.y, game.tick) : seen());
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function inCone(x, y, a, reach) {
    const dx = me.x - x;
    const dy = me.y - PH / 2 - y;
    return Math.hypot(dx, dy) < reach && Math.abs(wrap(Math.atan2(dy, dx) - a)) < WATCH_HALF;
  }

  function alarm(by) {
    if (phase !== 'road') return;
    phase = 'alarm';
    phaseT = 0;
    alarms++;
    keys = 0;
    spotter = by;
    for (const w of watchers) w.heat = 0;
    game.fx.push({ k: 'spotted', id: HUMAN, x: by.x, y: by.y, f: 1 });
    game.fx.push({ k: 'seen', id: HUMAN, x: me.x, y: me.y, f: me.f });
  }

  // Everything that moves on its own clock: cameras sweep, searchlights ride their rails, beams blink and slide.
  function moveWatchers() {
    const t = game.tick;
    (road.watch ?? []).forEach((w, i) => {
      const s = watchers[i];
      if (w.rail) {
        const len = w.rail.to - w.x;
        const u = (t * w.rail.speed) % (len * 2);
        s.x = w.x + (u < len ? u : len * 2 - u);
      }
      s.a = w.spin ? w.a + t * w.spin : w.a + w.sweep * Math.sin(t * w.speed + i * 1.7);
      // Area 16: the master switch puts them all out, and none sees through a storey.
      s.sees = lens() && inCone(s.x, w.y, s.a, w.reach) && !(fac && (fac.master() || blocked(floors, s.x, w.y, me.x, me.y - PH / 2) || fac.covered(s.x, w.y, me.x, me.y - PH / 2)));
      // Area 16 (Nov 30, Adrian: cameras felt weird and unfair): a camera takes CAM_SEE steps of you in its cone to be sure, its lamp
      // going amber then red; step out and it cools. Elsewhere it's at once.
      if (!fac) {
        if (s.sees) alarm({ x: s.x, y: w.y });
        return;
      }
      if (s.sees && s.heat === 0) game.fx.push({ k: 'eye', id: HUMAN, x: s.x, y: w.y, f: 1 });
      // A dash in its light catches its eye: CAM_DASH times as fast, so four steps of one and it has you.
      s.heat = s.sees ? Math.min(CAM_SEE, s.heat + (me.ds > 0 ? CAM_DASH : 1)) : Math.max(0, s.heat - 1);
      if (s.heat >= CAM_SEE) alarm({ x: s.x, y: w.y });
    });
    (road.beams ?? []).forEach((b, i) => {
      const s = beams[i];
      s.on = !b.on || (t + b.at) % (b.on + b.off) < b.on;
      if (b.to !== undefined) {
        const len = b.to - b.x;
        const u = (t * b.speed) % (len * 2);
        s.x = b.x + (u < len ? u : len * 2 - u);
      }
      if (s.on && seen() && Math.abs(me.x - s.x) < PW / 2 + 2 && me.y > b.y - BEAM_H && me.y - PH < b.y) alarm({ x: s.x, y: b.y - BEAM_H });
    });
  }

  // His dogs: asleep, or walking their beat. They see you while you can be seen, and feel you bump them. (They heard your dust too, until
  // Adrian, Nov 7: "so hard".)
  function moveHounds() {
    (road.hounds ?? []).forEach((def, i) => {
      const h = hounds[i];
      if (h.awake) return;
      // Sat, stood or eating: they stay put.
      if (def.from !== undefined) {
        h.x += h.f * HOUND_WALK;
        if (h.x <= def.from) h.f = 1;
        if (h.x >= def.to) h.f = -1;
      }
      const dx = me.x - h.x;
      const dy = Math.abs(me.y - h.y);
      const eyes = seen() && dy < 90 && (def.sleep || def.eat ? Math.abs(dx) < HOUND_NEAR : Math.abs(dx) < HOUND_SEE && Math.sign(dx) === h.f);
      // A sleeping dog can be stepped over unseen. One on his beat feels you walk into him, unless you're vanished (Dec 5, Adrian:
      // nothing but his thermal cameras finds you vanished, however close).
      const bump = !def.sleep && !def.eat && phase === 'road' && me.i === 0 && me.iv === 0 && Math.abs(dx) < (PW + DOG_W) / 2 - 4 && dy < 30;
      if (!eyes && !bump) return;
      Object.assign(h, { awake: true, f: Math.sign(dx) || h.f });
      game.fx.push({ k: 'bark', id: HUMAN, x: h.x, y: h.y, f: h.f });
      alarm({ x: h.x, y: h.y - 30 });
    });
  }

  function moveHouse() {
    if (phase === 'alarm') {
      if (++phaseT >= ALARM_STEPS) {
        phase = 'road';
        fell('gone');
      }
      return;
    }
    vaults.forEach((_, i) => vaultT[i] && vaultT[i] < VAULT_STEPS && vaultT[i]++);
    moveWatchers();
    moveHounds();
  }

  // ---------- Area 14: the way in, machines and wind ----------

  // Everything runs on the room's clock, so the page draws each warning and blast from the tick alone.
  function moveWeather() {
    const t = game.tick;
    // His ore belts carry whoever stands on them.
    for (const pl of belts) if (me.g && me.y === pl.y && me.x > pl.x && me.x < pl.x + pl.w) me.x += pl.belt;
    (road.blasts ?? []).forEach((b, i) => {
      const u = (t + b.at) % b.every;
      if (u === b.warn && Math.abs(me.x - b.x) < 900) game.fx.push({ k: `${b.k}blow`, id: HUMAN, x: b.x, y: b.y, f: 1 });
      if (u < b.warn || u >= b.warn + b.on || blastHit[i] === t - u || me.i > 0) return;
      // `h`: how high over its floor it reaches (Area 1's guard windows only along the catwalk, Nov 27).
      if (Math.abs(me.x - b.x) > b.w + PW / 2 || me.y > b.y || me.y < b.y - (b.h ?? 120)) return;
      blastHit[i] = t - u;
      push(game, me, b.push[0], b.push[1]);
      game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: -1 });
    });
    const gust = road.gusts;
    if (!gust || me.x < gust.from || me.x > gust.to) return;
    const u = t % gust.every;
    if (u === 0) game.fx.push({ k: 'gust', id: HUMAN, x: me.x, y: me.y, f: -1 });
    // A dash passes through it.
    if (u >= gust.warn && u < gust.warn + gust.on && me.i === 0) me.x -= gust.drift;
  }

  // ---------- Area 9: the jailbreak ----------


  function caught() {
    fell('caught');
  }

  // Area 9's scenes with no keys: the gate slamming, and the trophy wall.
  function moveScenes() {
    if (phase === 'gate' && ++phaseT >= GATE_STEPS) phase = 'road';
    else if (phase === 'trophy') {
      ++phaseT;
      // Adrian, Nov 29: the chest gives back your bag, nothing else to watch.
      if (phaseT === BAG_AT) game.fx.push({ k: 'become', id: HUMAN, x: me.x, y: me.y });
      if (phaseT >= TROPHY_STEPS) {
        if (me.bgw) giveBack(me);
        me.h2 = ANGLER;
        // Yours again. The door at the end of the room opens, and the way on is through it.
        phase = 'road';
        looted = true;
        game.fx.push({ k: 'dooropen', id: HUMAN, x: road.door.x, y: road.door.y, f: 1 });
      }
    }
    else if (phase === 'road' && looted && me.g && me.y === road.door.y && me.x >= road.door.x - GOAL_X) {
      phase = 'goal';
      keys = 0;
      Object.assign(me, { vx: 0 });
    }
    else if (phase === 'road' && !looted && me.g && me.y === road.trophy.y && me.x >= road.trophy.x - GOAL_X) {
      phase = 'trophy';
      phaseT = 0;
      keys = 0;
      Object.assign(me, { vx: 0 });
      game.fx.push({ k: 'trophy', id: HUMAN, x: road.trophy.x, y: road.trophy.y, f: 1 });
    } else if (phase === 'walk' && me.g && me.y === road.capture.y && me.x >= (road.capture.at ?? road.capture.x)) {
      phase = 'caught';
      keys = 0;
      Object.assign(me, { vx: 0 });
      hunt?.caught();
      // Nov 29: the film (catch.js) makes the cage's noise when it falls.
    }
  }

  // The page tells the room when the black has come down (`cell`) and when the cage has burst open (`free`).
  function cageMessage(m) {
    if (m.cell && phase === 'caught') {
      phase = 'cell';
      place(road.cell);
      // Stripped of the gear you took, on both slots (kept for the Garage's chest, Dec 10, later).
      if (me.bgw) giveBack(me);
      kitTaken = { h1: me.h1, h2: me.h2 };
      Object.assign(me, { h1: null, h2: null });
      at = -1;
    }
    if (m.free && phase === 'cell') {
      phase = 'road';
      place(road.free);
      at = 0;
      clock.start(road.free);
    }
  }

  return {
    readyState: 1,
    game,
    send(text) {
      const m = JSON.parse(text);
      if ('b' in m) {
        keys = phase === 'road' || phase === 'walk' ? m.b : 0;
        ack = m.s;
      }
      if (m.go) arm();
      // K stays locked to the road's gear unless the stop lets you bring your own; The Pass keeps him plain.
      if (m.gear && gear !== SNIPER) swapGear(me, loadout(stop.own ? m.gear.l : gear, m.gear.k, true));
      // The dev name (PARCORE) clicks anywhere to be there: you drop onto whatever is under the point.
      if (Array.isArray(m.tp) && m.tp.every(Number.isFinite) && (phase === 'road' || phase === 'walk')) {
        place({ x: m.tp[0], y: m.tp[1] }, 0);
        // A teleport is no drop (Area 18's cracked deck counts only a fall from the high gantry).
        fromY = m.tp[1];
        // Past the lift's foot counts as having ridden it: a fall then puts you at its foot, and its tag goes.
        if (road.lift && m.tp[0] > road.lift.walls[1]) rode = true;
        pickShop(road, m.tp[0]);
        if (road.shop) inShop = m.tp[0] < road.shop.room.x + road.shop.room.w;
        // Area 1's club: off the rope, on your feet in whichever room that is.
        club?.fell({ x: m.tp[0], y: m.tp[1] });
      }
      // Dev (`&cage=run`): straight out of the cage onto the run.
      if (m.run && clock && phase === 'walk') {
        phase = 'caught';
        cageMessage({ cell: 1 });
        cageMessage({ free: 1 });
        // `&flag=n`: at that flag of the run, as if you'd reached it.
        if (road.checks[m.flag]) {
          at = m.flag;
          place(road.checks[at]);
          clock.reset(road.checks[at]);
        }
      }
      // Dev (`&cage=garage`): in room 6, the Garage.
      if (m.garage && clock) place(clock.toGarage());
      // Dev (`&cage=train&car=k`, Dec 9): landed, stood on car k, nobody after you (`&calm=0` keeps them).
      if (Number.isFinite(m.train) && clock) place(clock.toTrain(m.train, m.calm));
      // Dev (`&cage=catch`): stood where the cage drops.
      if (m.catch && cage && phase === 'walk') place({ x: road.capture.at ?? road.capture.x, y: road.capture.y });
      if (cage) cageMessage(m);
      if (stealth && Number.isInteger(m.unlock)) unlock(m.unlock);
      // Area 16: the page played the ride down; you step out at the bottom.
      // Area 16: the page went black at the outfitter's door: out the other side. Or the talk with Jen is over.
      if (m.door && phase === 'shop') {
        inShop = !inShop;
        place({ x: inShop ? road.shop.inside : road.shop.x, y: inShop ? road.shop.room.y ?? road.shop.y : road.shop.y });
        phase = 'road';
      }
      // Area 5: the village board's been read.
      if (m.read && phase === 'board') phase = 'road';
      // Area 5: up from Vador's panel; whatever he forged counts from now (the page saved it first).
      if (m.forged && phase === 'forge') {
        phase = 'road';
        if (me) me.lv = yourLevels();
      }
      if (m.bye && phase === 'jen') phase = 'road';
      // Lantern Row: the strike with the master is over (the page saved whatever it gave).
      if (m.struck && phase === 'strike') {
        phase = 'road';
        if (me) me.lv = yourLevels();
      }
      // Area 1: the page played the cellar's blast; the wall's a hole now.
      if (m.blasted && phase === 'blast') {
        club.blast();
        phase = 'road';
      }
      if (m.landed && phase === 'lift') {
        phase = 'road';
        rode = true;
        place(road.lift.foot);
      }
    },
    tick() {
      if (phase === 'goal' || (phase === 'swept' && swept++)) return;
      if (phase !== 'road' && phase !== 'walk') (keys = 0), (eatJ = true);
      else if (!(keys & KEY.SHOOT)) eatJ = false;
      const wasY = me.y;
      let mine = keys & ~lockedKeys(road, me.x, { ph: phase, lt: looted });
      // Down on your own set trap picks it back up, and doesn't also drop you through the floor.
      if (keys & KEY.DOWN && !(held & KEY.DOWN) && me.g) {
        const t = game.traps.find((n) => n.o === HUMAN && n.g && n.y === me.y && Math.abs(n.x - me.x) < PICK_X);
        if (t) {
          game.traps = game.traps.filter((n) => n !== t);
          game.fx.push({ k: 'trapback', id: HUMAN, x: t.x, y: t.y - 6, f: 1 });
          mine &= ~KEY.DOWN;
        }
      }
      if (grab) mine = hookKeys(mine);
      // A hidden chest comes out with a burst once its foes are gone.
      road.chests.forEach((c, i) => {
        if (shown[i] || !foesOut(c)) return;
        shown[i] = true;
        game.fx.push({ k: 'trophy', id: HUMAN, x: c.x - 80, y: c.y, f: 1 });
      });
      // Standing at a shut chest, J opens it instead of shooting.
      const chest = phase === 'road' && me.g ? road.chests.findIndex((c, i) => shown[i] && !chests[i] && !c.soon && Math.abs(c.y - me.y) < 3 && Math.abs(c.x - me.x) < CHEST_REACH) : -1;
      if (chest >= 0) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          chests[chest] = true;
          const c = road.chests[chest];
          // The trophy burst sits 80 right of its x. Feeding the fox is quieter.
          if (!c.fox && !c.spy) game.fx.push({ k: 'trophy', id: HUMAN, x: c.x - 80, y: c.y, f: 1 });
          // Area 1's train (Nov 28, latest): the airdrop's rifle, held till it's empty (sim.js puts the pistol back).
          if (c.gun) Object.assign(me, { gun: RIFLE, ammo: GUNS[RIFLE].ammo, c: 0 });
          // A rune goes straight on (the page saves it on too).
          if (c.rune) me.rn = c.rune;
        }
      }
      // Area 16: standing in the lift cage, J takes it down instead of shooting.
      const lift = road.lift;
      const atLift = !!lift && !rode && phase === 'road' && me.g && me.y === lift.y && Math.abs(me.x - lift.x) < CHEST_REACH;
      if (atLift) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'lift';
          mine = 0;
          me.vx = 0;
        }
      }
      // Area 16's factory: J at one of his levers pulls it instead of shooting.
      const lever = fac && phase === 'road' ? fac.at() : -1;
      if (lever >= 0) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) fac.pull(lever);
      }
      // Area 16's lift (Dec 5): J in it, standing still and done waiting, takes it to the other floor instead of shooting.
      const liftJ = !!fac && phase === 'road' && fac.liftReady();
      if (liftJ) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) fac.ride();
      }
      // Area 16's end (Dec 6, Adrian): J in his lift at the balcony's end is the goal (client.js plays the ride up, then Area 17).
      // Area 18's store bay (Dec 7): J at the trolley's end takes hold or lets go; on it under the vent, J goes in (the goal).
      const storeJ = store && phase === 'road' ? store.what() : '';
      if (storeJ) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT) && store.press() === 'vent') {
          phase = 'goal';
          mine = 0;
          me.vx = 0;
        }
      }
      // Area 18's Drive Room (Dec 8, later): J at the pendant, at the hook, or letting go; holding either, the crane has your keys.
      if (grinding) mine = 0;
      const craneJ = drive && phase === 'road' && !grinding ? drive.what() : '';
      if (craneJ) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) drive.press();
      }
      if (drive?.holding()) {
        drive.drive(keys);
        mine &= ~CRANE_KEYS;
      }
      const topJ = !!fac && phase === 'road' && open() && fac.topReady();
      if (topJ) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'goal';
          mine = 0;
          me.vx = 0;
        }
      }
      // Area 16: at the outfitter's door (either side), J goes through it; at the counter, J talks to Jen. Not a shot, either way.
      pickShop(road, me.x);
      const shop = road.shop;
      const atShop = !!shop && phase === 'road' && me.g && me.y === (inShop ? shop.room.y ?? shop.y : shop.y) && Math.abs(me.x - (inShop ? shop.inside : shop.x)) < SHOP_REACH;
      const atJen = !!shop && inShop && phase === 'road' && me.g && me.y === shop.y && Math.abs(me.x - shop.counter) < JEN_REACH;
      if (atShop || atJen) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = atJen ? 'jen' : 'shop';
          mine = 0;
          me.vx = 0;
        }
      }
      // Lantern Row's gallery (Dec 16): at its counter with no round on, J starts one instead of a shot.
      const galleryJ = !!fest && phase === 'road' && fest.what() === 'gallery';
      if (galleryJ) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) fest.press();
      }
      // Lantern Row's swordsmith (Dec 11): where you stand by the anvil, J strikes with the master (the page plays it, then sends `struck`).
      atAnvil = !!shop?.anvil && inShop && phase === 'road' && me.g && me.y === shop.room.y && Math.abs(me.x - shop.anvil) < 30;
      if (atAnvil) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'strike';
          mine = 0;
          me.vx = 0;
        }
      }
      // Area 5: at Vador in the blacksmith's, J opens his panel (the page opens it, then sends `forged`).
      atSmith = !!shop?.smith && inShop && phase === 'road' && me.g && me.y === shop.room.y && Math.abs(me.x - shop.smith) < JEN_REACH;
      // Area 11: the old smith on the drains' walkway, out in the open (Adrian, Nov 26: no house); the same panel as Vador's.
      if (sk?.atSmith() && phase === 'road') atSmith = true;
      // Area 11: J on the hole's lip, and the page fades into the hidden cave (its road is this one's `then`).
      atHole = !!sk?.atHole() && phase === 'road';
      if (atHole) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'side';
          mine = 0;
          me.vx = 0;
        }
      }
      if (atSmith) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'forge';
          mine = 0;
          me.vx = 0;
        }
      }
      // Area 5: at the village board, J reads it (the page opens it, then sends `read`).
      const nb = road.notice;
      atBoard = !!nb && phase === 'road' && me.g && me.y === nb.y && Math.abs(me.x - nb.x) < SHOP_REACH + 20;
      if (atBoard) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          phase = 'board';
          mine = 0;
          me.vx = 0;
        }
      }
      // Put somewhere else (a respawn past the swing, a test), you're off the rope.
      if (hang && !me.ro) hang = null;
      if (hang) mine = ropeKeys(mine);
      // Area 13's garage (Dec 9): on a cable the game gets no keys; J lets go (garagerun.js).
      if (clock) mine = clock.keys(mine);
      // Area 1's cellar: at its back wall with the cellar clear, J sets the charges and the page plays the blast.
      if (club?.atCharge() && phase === 'road') {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT)) {
          club.plant();
          phase = 'blast';
          mine = 0;
        }
      }
      if (club && phase === 'road') mine = club.keys(mine, held);
      // Area 2's counting house: J at the door, the tube or the card instead of a shot. With the key, the door is the way on.
      const bankAt = bank && phase === 'road' ? bank.spot() : '';
      if (bankAt) {
        mine &= ~KEY.SHOOT;
        if (keys & KEY.SHOOT && !(held & KEY.SHOOT) && bank.use(bankAt)) {
          phase = 'goal';
          mine = 0;
          me.vx = 0;
        }
      }
      // A fresh J that a spot took instead of a shot stays dead, so walking off or the spot going (a fed fox) doesn't fire it.
      if (keys & KEY.SHOOT && !(held & KEY.SHOOT) && !(mine & KEY.SHOOT)) eatJ = true;
      if (eatJ) mine &= ~KEY.SHOOT;
      held = keys;
      moveLifts();
      if (fac) {
        fac.before();
        // The page may have put the road's own floors back; the room's include what moves.
        usePlatforms(floors);
      }
      // Area 18's trolley is one of the room's floors too.
      if (store || drive) usePlatforms(floors);
      drive?.before();
      blades?.before();
      root?.before();
      moss?.before();
      if (phase === 'road' || phase === 'gate') clock?.before();
      moveRafts();
      gateWalls();
      const onPlates = game.traps.filter((t) => t.g && plates.some((p) => onPlate(p, t.x, t.y)));
      if (phase === 'road') club?.before();
      if (phase === 'road') bank?.before();
      if (drn) drainBefore();
      step(game, (id) => {
        if (id === HUMAN) return mine;
        return foeKeys(game.players.find((p) => p.id === id));
      });
      // A foe walked into a trap that was holding a plate down.
      if (onPlates.some((t) => !game.traps.includes(t)) && game.fx.some((f) => f.k === 'trapped' && f.id !== HUMAN)) sprang++;
      if (grab) {
        moveLine();
        moveCrates();
        aimed = aim();
        const was = volley?.step();
        if (volley?.on) aimed = volley.aimed();
        if (was === 'dead') fell('kegged');
        else if (was === 'swept') {
          phase = 'swept';
          keys = 0;
        }
      }
      if (hang) moveRope();
      if (drn) drainStep();
      club?.after();
      bank?.after();
      // Each slot by the gear in it: K is the Sniper's, L the boss you beat.
      for (const [kind, cd] of [[gearOf(me, 0), 'cd'], [me.h2, 'cd2']]) {
        if (kind === POACHER) me[cd] = Math.min(me[cd], ROAD_TRAP_CD);
        // Rods' hook waits a real 2 s on a road (Adrian, Nov 7), not a fifth of its fight wait.
        else if (kind === ANGLER) me[cd] = Math.min(me[cd], ROAD_HOOK_CD);
        // Area 12: 5 s unseen, and the 4 s wait only runs once you can be seen again, so you can never chain them.
        else if (stealth && kind === SHADE) {
          me.iv = Math.min(me.iv, ROAD_VANISH);
          me[cd] = me.iv > 0 ? ROAD_VANISH_CD : Math.min(me[cd], ROAD_VANISH_CD);
        } else if (me[cd] > 0) me[cd] = Math.max(0, me[cd] - ROAD_COOL);
      }
      if (road.dashCool) me.dc = Math.max(0, me.dc - (road.dashCool - 1));
      if (road.way) wayStep();
      if (plates.length) {
        pressPlates();
        moveGates();
      }
      // On the range an empty rifle comes straight back, because missing shouldn't mean standing around for 8 seconds.
      if (armed && me.gun !== SNIPER_GUN) me.cd = 0;
      moveLogs();
      if (side) moveSide();
      if (road.train) moveRails();
      moveBarrels();
      moveBabies(wasY);
      moveCrumbles();
      if (blasts.length) moveBlasts();
      if (dips.length) moveDips();
      // The collapse: every overhang it reaches goes a moment later; it stops at the yard's flag.
      if (chase && front !== null) {
        if (at >= 0) front = null;
        else if (++frontT > chase.hold) {
          front += chase.v;
          crumbles.forEach((pl, i) => {
            if (cracks[i] === 0 && pl.x + pl.w / 2 < front) cracks[i] = Math.max(1, (pl.wait ?? CRUMBLE_STEPS) - 8);
          });
        }
      }
      moveMast();
      moveFoes();
      moveMasked();
      blades?.after();
      root?.after();
      moss?.after();
      sk?.after();
      if (phase === 'walk') hunt?.after();
      store?.after();
      fest?.after();
      drive?.after();
      if (moss?.ending() && phase === 'road') {
        // The last plate is down: nothing you press matters now.
        keys = 0;
        if (moss.done()) phase = 'goal';
      }
      for (const d of game.dogs) if (d.o === HUMAN && !seenDogs.has(d.id) && seenDogs.add(d.id)) gregCalls++;
      if (cage) {
        const did = phase === 'road' ? clock?.after() : null;
        if (did === 'caught') caught();
        // The garage's forklift had you (Dec 9): a fall, and you're back on its office's roof (the room's own checkpoint, garagerun.js).
        // Caught on the train, the same (Dec 9, Adrian): back on the car you last landed on, the ride going on (clockrun.js `trainCatch`).
        if (did === 'fall6') falls++;
        // The reward room's chest (Dec 10, later, Adrian): your gear back, the rifle and K again.
        if (did === 'loot') {
          looted = true;
          if (kitTaken) Object.assign(me, kitTaken);
          game.fx.push({ k: 'become', id: HUMAN, x: me.x, y: me.y });
        }
        // Down the reward room's grate (Dec 10, later, Adrian; till then the garage door ended the road): into Area 14.
        if (did === 'done') {
          phase = 'goal';
          keys = 0;
          Object.assign(me, { vx: 0 });
        }
        // Otto's beat off the armoury's lip is played since Dec 12 (clockrun.js): no phase of its own.
        if (did === 'gate') {
          phase = 'gate';
          phaseT = 0;
          keys = 0;
        }
        moveScenes();
      }
      if (stealth) moveHouse();
      // Area 16: shut out by the lockdown is being seen; a saw, the pot or the turret puts you back at once.
      if (fac && phase === 'road') {
        const hit = fac.after();
        if (hit === 'gone') alarm({ x: me.x, y: me.y - 60 });
        else if (hit) {
          game.fx.push({ k: 'hitbig', id: HUMAN, x: me.x, y: me.y - PH / 2, f: -1 });
          fell(hit === 'fell' ? 'fell' : 'caught');
        }
      }
      if (phase === 'road' && (road.blasts || road.gusts)) moveWeather();
      flyers = flyers.filter((f) => ++f.t < FLY_STEPS);
      if (road.box && !boxed && me.g && me.y === road.box.y && me.x > road.box.x - BOX_X) {
        boxed = true;
        if (!road.mine) game.fx.push({ k: 'become', id: HUMAN, x: road.box.x, y: road.box.y });
      }
      if (road.range && open() && ++risen === 1) {
        floors.push(...road.platforms.filter((p) => p.rise));
        game.fx.push({ k: 'thud', id: HUMAN, x: road.goal.x, y: road.goal.y });
      }
      // A hub (Area 20's basin, Dec 7): its ways go off every side, so any flag you stand at is yours, back or forth.
      const next = road.checks.findIndex((c, i) => (road.hub ? i !== at && Math.abs(me.x - c.x) < 60 : i > at && (c.l ? me.x <= c.x : me.x >= c.x)) && me.g && me.y === c.y);
      if (next >= 0) {
        at = next;
        game.fx.push({ k: 'flag', id: HUMAN, x: road.checks[at].x, y: road.checks[at].y, f: 1 });
      }
      const fellY = road.fellAt ? road.fellAt(me.x) : FELL_AT;
      // The last floor you stood on off the goal: a goal with `fall` (Area 18's cracked deck, Dec 9) counts only a drop from that high.
      const atGoal = me.g && me.y === road.goal.y && Math.abs(me.x - road.goal.x) < (road.goal.r ?? GOAL_X);
      if (me.g && !atGoal) fromY = me.y;
      // Area 18's Drive Room and Sorting Line (Dec 8, Adrian: "I wanna see my body and blood before I get respawned"): into the grinder
      // bed; you're held under its guard while the page plays Area 17's take (driveroad.js), then back to the flag. Dec 8, later (Adrian:
      // after a death he couldn't move): the hold counts down every step wherever you are; it used to count only while you were under the
      // fall line, so anything that moved you (the game's own out line) left it counting forever and your keys off.
      // Its start in his hall (Dec 8, Adrian: grinder only, no orange liquid) the same, in the fight's own bed.
      if ((drive || store) && grinding) {
        Object.assign(me, pressedAt ? { x: pressedAt[0], y: pressedAt[1], vx: 0, vy: 0 } : { y: grindY + 60, vx: 0, vy: 0 });
        if (--grinding === 0) {
          me.hid = 0;
          pressedAt = null;
          fell('grinddone');
        }
      } else if (volley?.on) {
        // Thrown by its blast, never a fall.
      } else if (me.y > fellY || sunk(me)) {
        // Falling through the caved-in floor is the way on, not a fall.
        if (phase === 'drop') phase = 'goal';
        // Dec 9: past the Sorting Line's end wall it's the Hangar: no grinder, a long fall.
        else if (drive && me.x > SORT_X[1]) fell('pit');
        else if (drive || store) {
          grinding = GRIND_HOLD;
          grindY = fellY;
          game.fx.push({ k: 'grind', id: HUMAN, x: Math.round(me.x), y: fellY, f: me.f });
          Object.assign(me, { y: fellY + 60, vx: 0, vy: 0 });
        } else fell();
      } else if (front !== null && me.x < front) {
        // Caught by the collapse.
        game.fx.push({ k: 'caught', id: HUMAN, x: me.x, y: me.y, f: 1 });
        fell();
      } else if (phase === 'drop') {
        // Nothing else happens while the floor gives way.
      } else if (me.g && me.i === 0 && road.traps.some((c) => c.y === me.y && Math.abs(c.x - me.x) < TRAP_X)) {
        game.fx.push({ k: 'snap', id: HUMAN, x: me.x, y: me.y, f: me.f });
        fell();
      } else if (sk?.crushed()) {
        // The hidden cave's big ones: flattened is back to the flag.
        fell();
      } else if (!cage && !fac && !store && open() && (!road.clear || game.players.length === 1) && atGoal && (!road.goal.fall || me.y - fromY >= road.goal.fall)) {
        if (road.drop) startDrop();
        else phase = 'goal';
      }
      receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game), camp: { ph: phase, at, lg: logs, br: barrels, ...(side ? { sd: side.at.map((v) => +(v >= 0)) } : {}), ...(road.train ? { rl: railsDown } : {}), op: open(), fl: falls, rk: rocks, bx: +boxed, go: +armed, fn: flown, fy: flyers, ...(rope ? { hw: hang ? [hang.low ? 2 : 1, Math.round(hang.len), Math.round(hang.th * 1000), hang.at] : [0] } : {}), pk: poked, hm: hitMen, kd: downs, ...(bodies.length ? { kb: bodies } : {}), oa: risen, cs: chests, cv: shown, cn: chest, ...(lift ? { lv: +atLift, dn: +rode } : {}), ...(road.shop ? { sh: +atShop, jn: +atJen, in: +inShop } : {}), ...(road.notice ? { nb: +atBoard } : {}), ...(road.shops ? { vd: +atSmith, an: +atAnvil } : {}), ...(fest ? { ...fest.camp(), gj: +(fest.what() === 'gallery' && phase === 'road') } : {}), ...(sk ? { vd: +atSmith, ho: +atHole, ...sk.camp() } : {}), ...(hunt ? hunt.camp() : {}), ...(store ? { ...store.camp(), cj: storeJ } : {}), ...(drive ? drive.camp() : {}), bb: babies.map((b) => [Math.round(b.x), Math.round(b.y), b.f, b.st]), sq: squashed, ...(masked ? { md: maskDown, mo: maskOut, gd: gregCalls, tz: teaseT } : {}), ...(blades ? blades.camp() : {}), ...(root ? root.camp() : {}), ...(moss ? moss.camp() : {}), ...(club ? club.camp() : {}), ...(bank ? bank.camp() : {}), ...(road.lifts?.some((l) => l.hoist) ? { hs: lifts.map((f) => f.y) } : {}), ...(plates.length ? { pz: { p: down, g: gates.map((v) => Math.round(v * 100) / 100), l: lifts.map((f) => f.y) }, gc: shutOnYou, le: wentEmpty, gs: sprang } : {}), ...(crumbles.length || road.drop ? { cr: cracks, dp: dropAt, ms: mastT } : {}), ...(blasts.length ? { bl: blasts.map((B) => B.bt), ms: mastT } : {}), ...(dips.length ? { dq: dips.filter((p) => Math.round(p.dy)).map((p) => [p.x, Math.round(p.dy)]) } : {}), ...(chase ? { fr: front === null ? null : Math.round(front) } : {}), ...(grab ? { hc: crates.map((c) => [Math.round(c.x), Math.round(c.y)]), hr: rafts.map((f) => Math.round(f.x)), hb: ripped, ...(kegs.length ? { kg: kegs.map((s) => [s.st, s.t, Math.round(s.mx), Math.round(s.my)]) } : {}), ln: line && [line.k, Math.round(line.x), Math.round(line.y), +!!line.hold], ht: aimed && [aimed.k, Math.round(aimed.x), Math.round(aimed.y), ...(aimed.ready === undefined ? [] : [aimed.ready])], ...(volley?.on ? { vo: volley.camp() } : {}), yk: yanked, cw: soaked, rp: ripped.filter(Boolean).length } : {}), ...(cage ? { ...clock?.camp(), pt: phaseT, lt: +looted } : {}), ...(stealth ? { sv: { w: watchers.map((s) => [Math.round(s.x), Math.round(s.a * 100) / 100, Math.round((s.heat / CAM_SEE) * 100) / 100, +s.sees]), b: beams.map((s) => [Math.round(s.x), +s.on]), v: vaultT, by: spotter && [Math.round(spotter.x), Math.round(spotter.y)] }, dg: hounds.map((h, i) => [Math.round(h.x), h.y, h.f, h.look, 0, 0, +(!h.awake && road.hounds[i].from !== undefined), h.id, h.awake ? 0 : houndPose(road.hounds[i])]), al: alarms, lk: vaultT.filter(Boolean).length, pt: phaseT } : {}), ...(fac ? { ...fac.camp(), hl: lever, lj: +liftJ, tj: +topJ } : {}), ...(drn ?? {}) } })));
      game.fx = [];
    },
  };
}
