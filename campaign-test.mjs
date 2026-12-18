// Campaign test: node campaign-test.mjs
// The order, the stops, whether the road can really be crossed under the real movement rules, and every step of a fight from first hit to becoming the boss.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ALARM_STEPS, CAM_DASH, CAM_SEE, HOUND_SEE, BABY_FLAT, BABY_FLOWN, CRUMBLE_STEPS, DROP_SHAKE, MEND_STEPS, GRAB_REACH, RING_HANG, ROAD_HOOK_CD, ROAD_VANISH, ROAD_VANISH_CD, WATCH_HALF, LIP_IN } from './site/campaign.js';
import { CRAG as RW_CRAG, DESCENT as RW_DESCENT, CLIFF2 as RW_CLIFF2, CLIFF3 as RW_CLIFF3, CLIFF4 as RW_CLIFF4, CLIFF5 as RW_CLIFF5, CROC5 as RW_CROC5, GREEN_CROC as RW_GREEN_CROC, cliffAt as rwCliffAt, BEASTS as BEASTS_RW, CLIFF1 as RW_CLIFF1, FLAGS as RW_FLAGS, HOLE as RW_HOLE, MEN as RW_MEN, RISE_LIFT, RISE_LIP, RISE_WATER, RX, RY, SNARES as RW_SNARES, TRAPS as RW_TRAPS, TRAP_CLEAR, WATER as RW_WATER } from './site/rootmap.js';
import { GEAR_ANSWER, GEAR_PEGS, GEAR_STOCK, NOTCHES, RING_START, fits, judgeGears, ringsOpen, turnRings } from './site/lock.js';
import { CLOTHES } from './site/heroes.js';
import { chestsFound } from './site/campaign.js';
import * as HM from './site/homemap.js';
import * as MH from './site/mechhook.js';
import { prog as ckProg } from './site/clockmap.js';
import { behindCab, blocked, hiddenAt, moverAt, underLine } from './site/homerun.js';
import { PH, PW, RIFLE, push, RESPAWN_SAFE, DASH_CD, EMMAN_BOY, MASKED, WALL_H, WALL_W, MAFIA as MAFIA_ID, rampY, BRIDGE_Y, SPLIT_LAG, GROVE_FORMS, GROVE_WARN, GROVE_END, startShift, RISE_SQ } from './site/sim.js';
import { PIT_STAIR, PIT_STEP, PIT_LIP } from './site/mossmap.js';
import { CARS as TRAIN_CARS, CRATES as TRAIN_CRATES, HATCH_W, hatchOf, BIGS, MEET_MS, BEAT_MS } from './site/trainmap.js';
import { CLIMBS as SK_CLIMBS, FLUE as SK_FLUE, HEAD as SK_HEAD, HIDDEN_CLIMBS as SK_HIDDEN_CLIMBS, HOLE as SK_HOLE, SMITH as SK_SMITH, SURGE as SK_SURGE, WATER_Y as SK_WATER_Y, HALL_AT as SK_HALL } from './site/sunkmap.js';
import { RESPAWN as SK_RESPAWN } from './site/sunkrun.js';
import { HOLD_GAP } from './site/storerun.js';
import * as BS from './site/basinmap.js';
import { SHORE_ROAD, TRAIN_ROAD, HALL_FLAT, MAST_FALL, SUNKEN_OLD, SUNK_ROAD, HIDDEN_ROAD, BANK_ROAD, BRUTE_FIGHT, DROP_ROAD, EMMAN_CAMP, GATE_STEPS, SEARCH_ROAD, BASIN_ROAD, TROPHY_STEPS, lockedKeys, ABSORB_STEPS, DIFFICULTIES, medalPoints, medalRoad, rankOf, DODGE_X, FIRST_ROAD, GATE_H, ROADS, ROSTER, STOPS, SWAP_AT, bodySpot, hallSpot, HALL_PIECE, DEATH_STEPS, LIST_STEPS, canPlay, cleanName, createFight, createRoad, finishStop, foughtAs, loadSave, logAt, nextLine, openingLines, storeSave, unlockedHeroes } from './site/campaign.js';
import { BANDS, STATES as CLUB_STATES, CRASH as CLUB_CRASH, CLIP as CLUB_CLIP, FLOOR as CLUB_FLOOR, CELLAR as CLUB_CELLAR, BLAST_AT as CLUB_BLAST_AT, FLAG_GRACE as CLUB_GRACE, KO_HITS, SURPRISE as CLUB_SURPRISE, CLUB_CHECKS, BANDS as CLUB_BANDS } from './site/club.js';
import { ANGLER, AQUILLES, CASSIO, DEXTAR, DUSK, H, HANDLER, HERO_COUNT, ILLUSIONIST, KEN_BOY, KEY, LOOKOUT, MAE, MAPS, BOURBON, NET_STEPS, NINJA, POACHER, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SNIPER_GUN, SPRINTER, STEPS_PER_SEC, TETHER, TRAPPER, TRAP_HOLD, VI, W, movePlayer, newGame, addPlayer, gearOf, step, usePlatforms, useMap, PLATFORMS } from './site/sim.js';

// ---------- The order Adrian gave: Shade after William (Nov 7), Santa after Aquilles ----------
assert.deepEqual(ROSTER, [SNIPER, TRAPPER, POACHER, BOURBON, ANGLER, SHADE, HANDLER, MAE, NINJA, DUSK, ILLUSIONIST, SHIFTER, SPRINTER, AQUILLES, SANTA, SEEDEA, RIME, TETHER, CASSIO, DEXTAR, VI]);
// Adrian's list (Nov 7): Area 10 is a road as Rods, 11 Shade, then William twice, the couple one by one and together.
// Nov 10: Area 18 is the road over the fallen crane, between Mae and Kalpe; everything after moved up one.
assert.deepEqual(STOPS.slice(13, 25).map((s) => [s.kind, s.hero ?? s.as]), [['road', ANGLER], ['fight', SHADE], ['road', SHADE], ['fight', HANDLER], ['road', SNIPER], ['fight', HANDLER], ['road', HANDLER], ['fight', MAE], ['road', SNIPER], ['fight', NINJA], ['fight', MAE], ['road', MAE]]);
assert.equal(STOPS[23].also, NINJA, 'Area 21 is both of them');
assert.deepEqual(STOPS.slice(25, 30).map((s) => [s.kind, s.hero ?? s.as, s.name]), [['fight', DUSK, undefined], ['road', DUSK, undefined], ['road', DUSK, undefined], ['road', DUSK, undefined], ['fight', MAFIA_ID, 'King Henry']], 'Chapter 1 ends at Area 30: Calli, three roads, King Henry');
assert.ok(STOPS.length === 30 && !STOPS.some((s) => s.hero === ILLUSIONIST) && !STOPS[29].open, 'the map is Chapter 1 only, Euan is out of it, and Henry is not playable yet');
// Nov 29: Big Juno's grenades (MAFIA's slot) come with Area 1, second.
assert.deepEqual(unlockedHeroes(STOPS.length), [SNIPER, MAFIA_ID, ...ROSTER.filter((h) => h !== SNIPER && STOPS.some((s) => s.hero === h && s.open && !s.flees))], 'every built hero once, a second fight unlocks nobody new, an unbuilt one nobody');
assert.deepEqual(unlockedHeroes(1), [SNIPER, MAFIA_ID], 'Area 1 done: his grenades');
{
  const fresh = finishStop({ ...loadSave(), done: 0, gear: null, gearK: SNIPER, fresh: [], medals: {} }, 0);
  assert.ok(fresh.done === 1 && fresh.gear === MAFIA_ID && fresh.fresh.includes(MAFIA_ID), 'and they go on an empty L');
}
assert.equal(new Set(ROSTER).size, HERO_COUNT, 'every hero once');

// ---------- The stops ----------
// Nov 17 (Adrian): Area 1 The Drop, Area 2 The Grand Hotel (films, the Counting House), Area 3 The Winery (the winery, then The Boss).
// Nov 18 (Adrian): Area 4 the chase and the cable house (films only). Nov 20: Area 5 Larchfall, Ken's village; Ken Area 6.
assert.deepEqual(STOPS.slice(0, 10).map((s) => [s.area, s.kind, s.open]), [[1, 'road', true], [2, 'road', true], [3, 'fight', true], [4, 'road', true], [5, 'road', true], [6, 'fight', true], [7, 'road', true], [8, 'fight', true], [9, 'road', true], [10, 'fight', true]]);
assert.ok(STOPS[4].road?.larch && STOPS[4].name === 'Larchfall' && STOPS[4].as === SNIPER, 'Area 5 is Larchfall, its own road, as the Sniper');
assert.ok(!ROADS.includes(STOPS[4].road), 'Larchfall is no road from ROADS');
assert.ok(STOPS[3].films && STOPS[3].road === STOPS[3].films && STOPS[3].name === 'Cable House' && !STOPS[3].road.chests.length, 'Area 4 is films only: the chase, the cable house, the chair');
assert.equal(STOPS[5].road, undefined, 'and takes no road from ROADS');
assert.equal(STOPS[6].road.name, ROADS[0].name, 'Ken’s road is still the first of ROADS');
assert.equal(STOPS[0].road, DROP_ROAD, 'Area 1 is The Drop');
assert.ok(STOPS[0].road.then?.enter && !STOPS[0].road.then.avalanche && !STOPS[0].road.then.mine, 'The Mine is unhooked: Area 1’s second half is the slab run (Nov 27)');
assert.ok(STOPS[1].hotel && STOPS[1].open && STOPS[1].road !== BANK_ROAD && !STOPS[1].road.chests.length && STOPS[1].name === 'The Grand Hotel', 'Area 2 is the hotel and the winery, films only: no Counting House');
assert.ok(STOPS[2].vault && STOPS[2].through && STOPS[2].lastCall && STOPS[2].name === 'The Boss' && STOPS[2].flees === 'lastcall' && STOPS[2].noSkill, 'Area 3 is The Boss: through the wall, then his fight, no rifle until the chest');
assert.equal(MAPS[STOPS[2].map].name, 'The Speakeasy');
// Nov 17 (Adrian, "Last Call"): the film is the face-off, so no lines. No men called down in the fight (Adrian, Nov 17), and one floor
// with the table and the beam on it, nothing else.
assert.ok(!openingLines(STOPS[2], []).length, 'no face-off lines after the film');
assert.ok(!STOPS[2].lift && !STOPS[2].moves, 'The Boss has no kit (Adrian, Nov 17, later: the first boss is the tutorial)');
assert.equal(MAPS[STOPS[2].map].platforms.filter((pl) => pl.y === 420).length, 1, 'the speakeasy has one floor');
for (const [x, y] of [STOPS[2].start.you, STOPS[2].start.boss]) assert.ok(MAPS[STOPS[2].map].platforms.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Area 3 spot ${x},${y} has a floor`);
assert.equal(STOPS[0].as, SNIPER);
assert.equal(STOPS[9].open, true, 'Area 7 is Bourbon');
assert.equal(STOPS[9].hero, BOURBON);
// Nov 26 (Adrian): he fights in Area 9's last hall, its floor torn up into the Grove's floors (mosshall.js).
assert.equal(MAPS[STOPS[9].map].name, 'Bourbon’s Hall');
assert.equal(STOPS[5].hero, TRAPPER);
// Nov 21 (Adrian): Ken's Rise, the Broken Ridge's floors exactly, drawn as the top of the Rise (kenrise.js).
assert.equal(MAPS[STOPS[5].map].name, 'Ken’s Rise', 'Ken fights on his Rise');
// Dec 6, later (Adrian): squeezed toward the middle by RISE_SQ, a little thinner, more gap to the cliffs.
assert.deepEqual(MAPS[STOPS[5].map].platforms, MAPS.find((m) => m.name === 'The Broken Ridge').platforms.map((pl) => ({ ...pl, x: 480 + (pl.x - 480) * RISE_SQ, w: pl.w * RISE_SQ })), 'on his old floors, squeezed');
for (const [x, y] of [STOPS[5].start.you, STOPS[5].start.boss]) assert.ok(MAPS[STOPS[5].map].platforms.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Ken's spot ${x},${y} has a floor`);
assert.equal(STOPS[7].hero, POACHER);
// Nov 24 (Adrian): the Kill Pit, Hunter's Hollow's floors exactly (killpit.js); his traps hold 1.5 s there.
assert.equal(MAPS[STOPS[7].map].name, 'The Kill Pit', 'Emman fights in his pit');
assert.deepEqual(MAPS[STOPS[7].map].platforms, MAPS.find((m) => m.name === 'Hunter’s Hollow').platforms, 'on the Hollow’s floors exactly');
for (const [x, y] of [STOPS[7].start.you, STOPS[7].start.boss, ...STOPS[7].traps]) assert.ok(MAPS[STOPS[7].map].platforms.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Emman's spot ${x},${y} has a floor`);
assert.equal(STOPS[10].open, true, 'Area 8 is the road out of the grove');
assert.equal(STOPS[11].open, true, 'Area 9 is Rods, in his grotto');
assert.equal(MAPS[STOPS[11].map].name, 'Harry’s Grotto');
assert.equal(STOPS[12].open, true, 'Area 10 is The Cage');
assert.equal(STOPS[12].road.name, 'Kennel Line');
assert.equal(STOPS[13].open, true, 'Area 11 is The Drowned Way');
assert.equal(STOPS[13].road.name, 'Brickwater');
assert.equal(STOPS[14].open, true, 'Area 12 is Shade, in The Hush');
assert.equal(MAPS[STOPS[14].map].name, 'The Hush');
assert.equal(STOPS[15].open, true, 'Area 13 is the Mechanic Cave');
assert.equal(STOPS[15].road.name, 'Mechanic Cave');
assert.equal(STOPS[16].open, true, 'Area 14 is William, in his workshop');
assert.equal(STOPS[16].hero, HANDLER);
assert.equal(MAPS[STOPS[16].map].name, 'The Workbench');
{
  // Area 17's walkway (Adrian, Dec 6): stands about 5 s, rides out along the beam past the arena, comes back; whoever stands on it goes too.
  const { walkX, williamKit } = await import('./site/campaign.js');
  const sec = STEPS_PER_SEC;
  const home = MAPS[STOPS[16].map].platforms[6];
  assert.ok(STOPS[16].kit && walkX(1) === 0 && walkX(5 * sec) === 0, 'it stands first');
  assert.ok(home.x + walkX(9 * sec) > W + 160, 'then it is out past the arena, off the screen');
  const rider = { id: 0, x: home.x + 60, y: home.y, g: true, lives: 5 };
  const game = { players: [rider], fx: [], over: 0 };
  const tick = williamKit(game, STOPS[16]);
  for (let t = 0; t < 5 * sec; t++) tick();
  assert.equal(rider.x, home.x + 60, 'nothing moves for 5 s');
  for (let t = 0; t < 2 * sec; t++) tick();
  const deck = game.plat.find((p) => p.y === home.y && p.w === home.w);
  assert.ok(deck.x > home.x + 100 && rider.x - deck.x === 60, 'it carries whoever stands on it');
  for (let t = 0; t < 3 * sec; t++) tick();
  assert.ok(game.plat.length === MAPS[STOPS[16].map].platforms.length - 1 && tick.wk() === 10 * sec, 'out of reach, the floor is gone');
  for (let t = 0; t < 6 * sec; t++) tick();
  assert.ok(game.plat.includes(deck) && deck.x === home.x, 'and back home');
  useMap(0);
}
assert.equal(MAPS[(await import('./site/campaign.js')).MECH_BAY].name, 'The Mech Bay');
// Adrian, Nov 8: Area 14 is the road in on its own, 15 Mech William's fight on its own, 16 the town.
assert.ok(STOPS[17].open && STOPS[17].road === SEARCH_ROAD && STOPS[17].own, 'Area 15 is The Search, with your own gear');
assert.equal(STOPS[18].name, 'Mech William', 'Area 16 is Mech William');
assert.ok(!STOPS[18].road, 'and only his fight');
assert.equal(STOPS[19].open, true, 'Area 17 is the town road after Mech William');
assert.equal(STOPS[19].road.name, 'Lantern Row');
assert.equal(STOPS[19].as, HANDLER, 'played as William');
assert.equal(STOPS[20].open, true, 'Area 18 is Mae, at home');
assert.equal(STOPS[20].hero, MAE);
assert.equal(MAPS[STOPS[20].map].name, 'The Five Eaves');
assert.ok(canPlay(19, 19), 'Area 18 is open');
// Her face-off spots stand on floors: you on the bridge, her on the top roof.
for (const [x, y] of [STOPS[20].start.you, STOPS[20].start.boss]) assert.ok(MAPS[STOPS[20].map].platforms.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Area 17 spot ${x},${y} has a floor`);
assert.ok(STOPS[21].open && STOPS[21].road.name === 'Bladewind' && STOPS[21].own, 'Area 19 is Every Blade, with your own gear');
assert.ok(STOPS[22].open && STOPS[22].hero === NINJA, 'Area 20 is Kalpe');
assert.equal(STOPS[22].flees, 'run', 'Kalpe runs off at the end of Area 20');
for (const [x, y] of [STOPS[22].start.you, STOPS[22].start.boss]) assert.ok(MAPS[STOPS[22].map].platforms.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Area 19 spot ${x},${y} has a floor`);
assert.equal(STOPS[24].open, false, 'later stops wait');
assert.equal(STOPS[6].as, TRAPPER, 'a road locks you to the hero just before it');
assert.equal(STOPS[8].as, POACHER, 'Area 6 is Emman only');
assert.deepEqual(STOPS.filter((s) => s.kind === 'fight' && !s.name).map((s) => s.hero), [TRAPPER, POACHER, BOURBON, ANGLER, SHADE, HANDLER, MAE, NINJA, DUSK], 'Chapter 1: Ken to Calli, plus the named fights (The Boss, Mech William, the couple, Henry)');
STOPS.forEach((s, i) => assert.equal(s.area, i + 1));

assert.ok(canPlay(0, 0));
assert.ok(!canPlay(2, 0), 'one at a time');
assert.ok(canPlay(7, 7), 'Area 6 is open');
assert.ok(canPlay(8, 8), 'Area 7 is open');
assert.ok(canPlay(9, 9), 'Area 8 is open');
assert.ok(canPlay(10, 10), 'Area 9 is open');
assert.ok(canPlay(11, 11), 'Area 10 is open');
assert.ok(canPlay(12, 12), 'Area 11 is open');
assert.ok(canPlay(13, 13), 'Area 12 is open');
assert.ok(canPlay(14, 14), 'Area 13 is open');
assert.ok(canPlay(15, 15), 'Area 14 is open');
assert.ok(canPlay(16, 16), 'Area 15 is open');
assert.ok(canPlay(17, 17), 'Area 16 is open');
assert.ok(canPlay(18, 18), 'Area 17 is open');
assert.ok(canPlay(19, 19), 'Area 18 is open');
assert.ok(canPlay(20, 20), 'Area 19 is open');
assert.ok(canPlay(21, 21), 'Area 20 is open');
assert.ok(canPlay(22, 22), 'Area 21 is open');
assert.ok(canPlay(23, 23), 'Area 22 is open');
assert.ok(!canPlay(24, 24), 'not built yet');
assert.deepEqual(unlockedHeroes(1), [SNIPER, MAFIA_ID], 'Area 1 gives Big Juno’s grenades (Nov 29)');
assert.deepEqual(unlockedHeroes(5), [SNIPER, MAFIA_ID], 'Larchfall unlocks nobody');
assert.deepEqual(unlockedHeroes(6), [SNIPER, MAFIA_ID, TRAPPER]);
assert.deepEqual(unlockedHeroes(9), [SNIPER, MAFIA_ID, TRAPPER, POACHER]);
// `gear` is what sits on L (Adrian, Nov 8): you're always the Sniper, and a beaten boss gives their gear, not their look.
const at = (done, gear, more = {}) => ({ done, gearK: SNIPER, gear, bagSeen: false, fresh: [], diff: 'medium', medals: {}, roadMedals: {}, met: [], name: '', wear: { cap: 0, mask: 0, top: 0, bot: 0, back: 0, gun: 0 }, closet: [], coins: 0, opened: [], spared: null, rulesSeen: false, lv: {}, rune: null, ...more });
assert.deepEqual(finishStop(at(0, null), 0), at(1, MAFIA_ID, { fresh: [MAFIA_ID], roadMedals: { 0: 'medium' } }), 'Area 1 gives Big Juno’s grenades on L (Nov 29)');
assert.deepEqual(finishStop(at(1, null), 1), at(2, null, { roadMedals: { 1: 'medium' } }), 'the hotel gives no gear, only its medal (Dec 13: roads give medals)');
assert.deepEqual(finishStop(at(2, null), 2), at(3, null, { roadMedals: { 2: 'medium' }, closet: ['bot1', 'back2'] }), 'The Boss gives no gear (the Illusionist takes the body), but his medal (Dec 13), kept like a road’s, and on Medium the Don’s trousers and pack (Dec 16)');
assert.deepEqual(finishStop(at(3, null), 3), at(4, null, { roadMedals: { 3: 'medium' } }), 'Area 4, the cable house, gives no gear, but a medal (Dec 13)');
assert.deepEqual(finishStop(at(4, null), 4), at(5, null, { roadMedals: { 4: 'medium' } }), 'Area 5, Larchfall, gives no gear');
assert.deepEqual(finishStop(at(5, null), 5), at(6, TRAPPER, { fresh: [TRAPPER], medals: { [TRAPPER]: 'medium' }, closet: ['bot3', 'back4'] }), 'the boss’s gear goes on L, it is new, and you earn the medal and his set’s Easy and Medium pieces');
assert.deepEqual(finishStop(at(9, POACHER, { roadMedals: { 6: 'hard' } }), 6), at(9, POACHER, { roadMedals: { 6: 'hard' } }), 'replaying a road on a lower difficulty changes nothing');
assert.deepEqual(finishStop(at(9, POACHER, { roadMedals: { 6: 'easy' } }), 6).roadMedals, { 6: 'medium' }, 'a road medal only goes up');
assert.deepEqual(finishStop(at(8, SNIPER, { gearK: TRAPPER }), 5), at(8, SNIPER, { gearK: TRAPPER, medals: { [TRAPPER]: 'medium' }, closet: ['bot3', 'back4'] }), 'a rematch with his gear already on K leaves both slots alone');
assert.deepEqual(finishStop(at(9, POACHER), 5), at(9, TRAPPER, { medals: { [TRAPPER]: 'medium' }, closet: ['bot3', 'back4'] }), 'replaying a fight never loses your place or makes an old hero new');
assert.equal(finishStop(at(9, POACHER, { diff: 'hard', medals: { [TRAPPER]: 'medium' } }), 5).medals[TRAPPER], 'hard', 'a harder win upgrades the medal');
assert.equal(finishStop(at(9, POACHER, { diff: 'easy', medals: { [TRAPPER]: 'hard' } }), 5).medals[TRAPPER], 'hard', 'an easier win never downgrades it');
assert.deepEqual(foughtAs(at(7, POACHER, { fresh: [TRAPPER, POACHER] }), POACHER).fresh, [TRAPPER], 'fighting with gear clears only its tag');
assert.deepEqual(loadSave(), { done: 0, gearK: SNIPER, gear: null, bagSeen: false, fresh: [], diff: null, medals: {}, roadMedals: {}, met: [], name: '', wear: { cap: 0, mask: 0, top: 0, bot: 0, back: 0, gun: 0 }, closet: [], coins: 0, opened: [], spared: null, rulesSeen: false, lv: {}, rune: null }, 'no storage means a fresh start, and asks for a difficulty');
{
  // Old saves counted from Ken, so they move up one and nobody replays the tutorial or loses a stop.
  const stored = new Map();
  globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) };
  stored.set('parcade-campaign', JSON.stringify({ done: 3, hero: POACHER }));
  assert.deepEqual(loadSave(), { done: 8, gearK: SNIPER, gear: POACHER, bagSeen: false, fresh: [POACHER], diff: null, medals: {}, roadMedals: { 0: 'medium', 1: 'medium', 2: 'medium', 3: 'medium', 4: 'medium', 6: 'medium' }, met: [], name: '', wear: { cap: 0, mask: 0, top: 0, bot: 0, back: 0, gun: 0 }, closet: ['bot1', 'back2'], coins: 0, opened: [], spared: null, rulesSeen: false, lv: {}, rune: null }, 'an old save moves up one, its latest unlock counts as new, it has no medals, and the hero it chose becomes the gear on L; The Boss’s road medal gives the Don’s Medium pieces (Dec 16)');
  stored.set('parcade-campaign', JSON.stringify({ done: 0, hero: SNIPER }));
  assert.deepEqual(loadSave(), { done: 0, gearK: SNIPER, gear: null, bagSeen: false, fresh: [], diff: null, medals: {}, roadMedals: {}, met: [], name: '', wear: { cap: 0, mask: 0, top: 0, bot: 0, back: 0, gun: 0 }, closet: [], coins: 0, opened: [], spared: null, rulesSeen: false, lv: {}, rune: null }, 'an old save with nothing done starts at the tutorial, with no gear');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, coins: 50, opened: ['coins3', 7] }));
  assert.deepEqual([loadSave().coins, loadSave().opened], [50, ['coins3']], 'coins and opened coin chests are kept');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, gear: BOURBON, bagSeen: true }));
  assert.deepEqual([loadSave().gear, loadSave().bagSeen], [MAFIA_ID, true], 'gear you don’t have never goes on L (Big Juno’s grenades take the empty slot, Nov 29), and the lesson stays seen');
  // A v13 save (Dec 10, gear on K and the rifle on L for a few hours) swaps back: the rifle on K, its gear on L.
  stored.set('parcade-campaign', JSON.stringify({ done: 9, v: 13, gearK: POACHER, gear: SNIPER }));
  assert.deepEqual([loadSave().gearK, loadSave().gear], [SNIPER, POACHER], 'a v13 save: its gear back on L, the rifle on K');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, gearK: POACHER, gear: SNIPER }));
  assert.deepEqual([loadSave().gearK, loadSave().gear], [POACHER, SNIPER], 'K can hold other gear and L the rifle');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, gearK: TRAPPER, gear: TRAPPER }));
  assert.deepEqual([loadSave().gearK, loadSave().gear], [TRAPPER, MAFIA_ID], 'never the same gear in both (the empty L takes his grenades)');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, gearK: BOURBON }));
  assert.equal(loadSave().gearK, SNIPER, 'gear you don’t have never goes on K');
  storeSave(at(8, POACHER, { medals: { [TRAPPER]: 'hard', [BOURBON]: 'hard', [POACHER]: 'nonsense' } }));
  assert.deepEqual(loadSave(), at(8, POACHER, { medals: { [TRAPPER]: 'hard' }, closet: ['top4', 'bot3', 'back4'] }), 'a new save stays where it is, and a medal needs a real tier and a hero you have (Ken’s on Hard gives the Outlaw’s pieces up to Hard)');
  stored.set('parcade-campaign', JSON.stringify({ v: 14, done: 8, diff: 'hard' }));
  assert.deepEqual(loadSave().roadMedals, { 0: 'hard', 1: 'hard', 2: 'hard', 3: 'hard', 4: 'hard', 6: 'hard' }, 'a v14 save (Dec 13): every road it cleared, and The Boss, gets its difficulty’s medal');
  stored.set('parcade-campaign', JSON.stringify({ v: 15, done: 5, diff: 'hard', roadMedals: { 0: 'easy', 1: 'extreme', 4: 'medium' } }));
  assert.deepEqual(loadSave().roadMedals, { 0: 'easy', 1: 'extreme', 2: 'hard', 3: 'hard', 4: 'medium' }, 'a v15 save keeps its medals and gets Areas 3 and 4’s');
  storeSave(at(8, POACHER, { roadMedals: { 0: 'easy', 5: 'hard', 9: 'hard', 6: 'nonsense' } }));
  assert.deepEqual(loadSave().roadMedals, { 0: 'easy' }, 'a v16 road medal needs a real tier and a cleared road');
  stored.set('parcade-campaign', JSON.stringify({ v: 11, done: 8, diff: 'easy', medals: { [TRAPPER]: 'veryhard', [POACHER]: 'medium' } }));
  assert.deepEqual([loadSave().diff, loadSave().medals], ['medium', { [TRAPPER]: 'extreme', [POACHER]: 'hard' }], 'a v11 save moves up one name (Dec 8): the same fights keep their worth');
  storeSave(at(8, POACHER, { fresh: [SNIPER, TRAPPER, 99] }));
  assert.deepEqual(loadSave().fresh, [TRAPPER], 'a tag only stays on a hero you have, and never on the Sniper');
  storeSave(at(8, POACHER, { met: [TRAPPER, 'x'], name: '  Rook  ' }));
  assert.deepEqual([loadSave().met, loadSave().name], [[TRAPPER], 'Rook'], 'who you have met and your name survive a reload, cleaned');
  storeSave(at(8, POACHER, { wear: { cap: 99, eyes: 9, top: -1, bot: 1.5, frame: 'laurel' }, closet: ['cap99', 'top0', 'eyes7', 'constructor1', 4] }));
  assert.deepEqual([loadSave().wear, loadSave().closet], [{ cap: 0, mask: 0, top: 0, bot: 0, back: 0, gun: 0, frame: 'laurel' }, []], 'a piece or slot that doesn’t exist falls back to his own');
  // Dec 14: the wardrobe started over; a piece an older save found never comes back as a new one with its id.
  CLOTHES.cap.push({ name: 'New', line: '' });
  const nu = CLOTHES.cap.length - 1;
  stored.set('parcade-campaign', JSON.stringify({ v: 16, done: 8, closet: [`cap${nu}`], wear: { cap: nu } }));
  assert.deepEqual([loadSave().wear.cap, loadSave().closet], [0, []], 'a v16 save: its old clothes are gone');
  storeSave(at(8, POACHER, { closet: [`cap${nu}`], wear: { cap: nu } }));
  assert.deepEqual([loadSave().wear.cap, loadSave().closet], [nu, [`cap${nu}`]], 'a piece found since is kept and worn');
  CLOTHES.cap.pop();
  // Dec 16 (Adrian): a boss's set comes a piece a difficulty, each win giving its own and every easier one's; the Wraith and the Barrow
  // King are taken out (null), so an old save loses them and every other id stays put.
  {
    const ken = STOPS.findIndex((st) => st.kind === 'fight' && st.area === 6 && !st.flees);
    const won = (diff, closet = []) => finishStop(at(ken, POACHER, { diff, closet }), ken).closet.sort();
    assert.deepEqual(won('easy'), ['bot3'], 'Ken beaten on Easy gives the Outlaw’s trousers');
    assert.deepEqual(won('hard'), ['back4', 'bot3', 'top4'], 'on Hard the trousers, pack and jacket');
    assert.deepEqual(won('extreme'), ['back4', 'bot3', 'cap3', 'mask3', 'top4'], 'on Legend the whole set');
    assert.deepEqual(won('medium', ['bot3', 'top4']), ['back4', 'bot3', 'top4'], 'a lower win never takes anything away');
    storeSave(at(ken + 1, POACHER, { medals: { [STOPS[ken].hero]: 'veryhard' } }));
    assert.deepEqual(loadSave().closet.sort(), ['back4', 'bot3', 'mask3', 'top4'], 'a save beaten before gets every piece up to its medal');
    storeSave(at(8, POACHER, { closet: ['cap10', 'top15', 'cap11'], wear: { cap: 10 } }));
    assert.deepEqual([loadSave().wear.cap, loadSave().closet], [0, ['cap11']], 'a taken-out piece is dropped and the Breacher keeps its id');
  }
  storeSave(at(8, POACHER, { name: 'Parcore' }));
  const dev = loadSave();
  assert.ok(dev.done === STOPS.length && canPlay(STOPS.findLastIndex((s) => s.open), dev.done), 'the dev name opens every built stop');
  storeSave(finishStop(dev, 2));
  storeSave({ ...loadSave(), name: 'Rook' });
  assert.equal(loadSave().done, 8, 'the real progress is kept under the dev name and comes back with a real one');
  // Area 14 was split into road and fight (Adrian, Nov 8): a v2 save past 13 moves up one, one at 13 stays.
  stored.set('parcade-campaign', JSON.stringify({ done: 14, v: 2 }));
  assert.equal(loadSave().done, 19, 'Mech William beaten stays beaten');
  stored.set('parcade-campaign', JSON.stringify({ done: 13, v: 2 }));
  assert.equal(loadSave().done, 17, 'William on foot beaten: on to the road');
  // Area 18's road went in between Mae and Kalpe (Nov 10): a save from before it that's past 17 moves up one, one at 17 stays and plays it.
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 3 }));
  assert.equal(loadSave().done, 23, 'past Kalpe stays past Kalpe');
  stored.set('parcade-campaign', JSON.stringify({ done: 17, v: 3 }));
  assert.equal(loadSave().done, 21, 'Mae beaten: on to the new road');
  stored.set('parcade-campaign', JSON.stringify({ done: 17, v: 2 }));
  assert.equal(loadSave().done, 23, 'an older save moves up for both');
  // Area 1 is The Drop and The Mine as one stop (Nov 16): a v4 save (The Mine its Area 1) stays where it is; a v5 save (two stops) moves
  // down one, and one with only The Drop done plays Area 1 again.
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 4 }));
  assert.equal(loadSave().done, 22, 'a v4 save stays where it is');
  stored.set('parcade-campaign', JSON.stringify({ done: 0, v: 4 }));
  assert.equal(loadSave().done, 0, 'a v4 save at the start starts at Area 1');
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 5 }));
  assert.equal(loadSave().done, 21, 'a v5 save moves down one');
  stored.set('parcade-campaign', JSON.stringify({ done: 1, v: 5 }));
  assert.equal(loadSave().done, 0, 'a v5 save with only The Drop done plays Area 1 again');
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 6 }));
  assert.equal(loadSave().done, 22, 'a v6 save moves up');
  // Nov 17: the hotel became two stops (the hotel; The Winery with The Boss): a v7 save past it moves up one, one at the hotel stays.
  stored.set('parcade-campaign', JSON.stringify({ done: 2, v: 7 }));
  assert.equal(loadSave().done, 3, 'The Boss beaten stays beaten');
  stored.set('parcade-campaign', JSON.stringify({ done: 1, v: 7 }));
  assert.equal(loadSave().done, 1, 'Area 1 done: the hotel next');
  // v8 (that afternoon) had the winery and The Boss as two areas.
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 8 }));
  assert.equal(loadSave().done, 19, 'a v8 save past them moves down one');
  stored.set('parcade-campaign', JSON.stringify({ done: 2, v: 8 }));
  assert.equal(loadSave().done, 2, 'a v8 save at its winery plays Area 3');
  // Nov 18: Area 4 (the chase, the cable house) went in before Ken: a v9 save past Ken moves up one, one with The Winery done plays it.
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 9 }));
  assert.equal(loadSave().done, 20, 'a v9 save past Ken moves up one');
  stored.set('parcade-campaign', JSON.stringify({ done: 3, v: 9 }));
  assert.equal(loadSave().done, 3, 'The Winery done: Area 4 next');
  // Nov 20: Area 5 (Larchfall) went in before Ken: a v10 save past Ken moves up one, one with the cable house done plays it.
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 10 }));
  assert.equal(loadSave().done, 19, 'a v10 save past Ken moves up one');
  stored.set('parcade-campaign', JSON.stringify({ done: 4, v: 10 }));
  assert.equal(loadSave().done, 4, 'the cable house done: Larchfall next');
  stored.set('parcade-campaign', JSON.stringify({ done: 18, v: 11 }));
  assert.equal(loadSave().done, 18, 'a new save stays where it is');
  delete globalThis.localStorage;
}

// Area 1's second half (Nov 16): The Mine, played as the same stop.
const MINE_STOP = { ...STOPS[0], road: FIRST_ROAD };

// ---------- What you carry into a room (Adrian, Nov 8): the Sniper's look, your pick on K, L as chosen or locked by the road ----------
{
  const you = (room) => room.game.players[0];
  const pick = (p) => [p.hero, gearOf(p, 0), p.h2];
  assert.deepEqual(pick(you(createFight(STOPS[7], TRAPPER, () => {}, 'medium', BOURBON))), [SNIPER, BOURBON, TRAPPER], 'a fight takes both slots as chosen');
  assert.deepEqual(pick(you(createFight(STOPS[7], SNIPER, () => {}, 'medium', TRAPPER))), [SNIPER, TRAPPER, SNIPER], 'the rifle can sit on L');
  assert.deepEqual(pick(you(createFight(STOPS[7], null, () => {}))), [SNIPER, SNIPER, null], 'nothing chosen: the rifle on K, L empty');
  assert.deepEqual(pick(you(createRoad(STOPS[6], TRAPPER, () => {}, 'medium', POACHER))), [SNIPER, POACHER, TRAPPER], 'a road keeps your K and locks L');
  assert.deepEqual(pick(you(createRoad(STOPS[6], TRAPPER, () => {}, 'medium', TRAPPER))), [SNIPER, SNIPER, TRAPPER], 'the lock wins: his gear on K goes back to the rifle');
  assert.deepEqual(pick(you(createRoad(MINE_STOP, SNIPER, () => {}, 'medium', TRAPPER))), [SNIPER, SNIPER, null], 'The Mine teaches the plain rifle');
  // The in-fight bag (Dec 10): a swapped slot comes back on its full cooldown, an unchanged one keeps its clock; a road's L stays locked.
  const bagFight = createFight(STOPS[7], TRAPPER, () => {}, 'medium', BOURBON);
  Object.assign(you(bagFight), { cd: 0, cd2: 0 });
  bagFight.send(JSON.stringify({ gear: { k: BOURBON, l: POACHER } }));
  assert.deepEqual([...pick(you(bagFight)), you(bagFight).cd, you(bagFight).cd2 > 0], [SNIPER, BOURBON, POACHER, 0, true], 'gear swapped mid-fight starts cooling');
  const bagRoad = createRoad(STOPS[6], TRAPPER, () => {}, 'medium', POACHER);
  bagRoad.send(JSON.stringify({ gear: { k: BOURBON, l: SHADE } }));
  assert.deepEqual([...pick(you(bagRoad)), you(bagRoad).cd > 0], [SNIPER, BOURBON, TRAPPER, true], 'a road takes a new K but keeps its L');
  // Dec 10 (Adrian, Juno's start the model): the face-off burns the spawn's ward, so the fight's start gives everyone a fresh one.
  const opening = createFight(STOPS[7], TRAPPER, () => {}, 'medium', BOURBON);
  for (let k = 0; k < 120; k++) opening.tick();
  opening.send(JSON.stringify({ go: 1 }));
  assert.ok(opening.game.players.every((p) => p.i === RESPAWN_SAFE), 'every boss fight starts with both of you warded');
}

// Seedea's test fight (Dec 13, SEEDEA_FIGHT): her kit runs in the room. Undertow, Blowholes and Breaker each come with its bark the first
// time, and Spring Tide on her last life; nothing is saved (client.js `&seedea=1`).
{
  const C = await import('./site/campaign.js');
  const S = await import('./site/sim.js');
  assert.ok(C.SEEDEA_FIGHT.dev && C.SEEDEA_FIGHT.map === S.TIDE_STEPS && C.SEEDEA_FIGHT.hero === S.SEEDEA);
  const said = new Set();
  const room = C.createFight({ ...C.STOPS[5], ...C.SEEDEA_FIGHT, kind: 'fight', road: undefined }, S.SNIPER, (m) => {
    for (const f of (typeof m === 'string' ? JSON.parse(m) : m).x ?? []) said.add(f.k);
  });
  for (let k = 0; k < 120; k++) room.tick();
  room.send(JSON.stringify({ go: 1 }));
  // You stand still on the causeway: a respawn drops you onto the throne bridge, out of Undertow's and Breaker's reach, so you're put back.
  const low = () => {
    const you = room.game.players[0];
    you.lives = 5;
    if (you.g && you.y < S.BREAK_ROW - 1) Object.assign(you, { x: 340, y: S.BREAK_ROW, vx: 0, vy: 0 });
  };
  for (let k = 0; k < 50 * S.STEPS_PER_SEC; k++) {
    room.tick();
    low();
  }
  for (const k of ['undercall', 'blowcall', 'breakcall', 'mechsay']) assert.ok(said.has(k), `her ${k} in the first 50 s`);
  assert.ok(!said.has('springcall'), 'no Spring Tide before her last life');
  room.game.players[1].lives = 1;
  for (let k = 0; k < 20 * S.STEPS_PER_SEC && !said.has('springcall'); k++) {
    room.tick();
    low();
  }
  assert.ok(said.has('springcall'), 'Spring Tide on her last life');
}

// Runes (Dec 1): the hidden cave's chest holds Quickdraw; the rune you carry is on you in a road or a fight, and nobody else.
{
  const you = (room) => room.game.players[0];
  assert.equal(HIDDEN_ROAD.chests.find((c) => c.rune)?.rune, 'quickdraw', 'the rune chest is in the hidden cave');
  assert.equal(you(createRoad(STOPS[6], TRAPPER, () => {}, 'medium', SNIPER, [], 'glass')).rn, 'glass');
  assert.equal(you(createFight(STOPS[7], TRAPPER, () => {}, 'medium', SNIPER, 'heavy')).rn, 'heavy');
  assert.equal(you(createFight(STOPS[7], TRAPPER, () => {})).rn, undefined, 'no rune, none on you');
}

// ---------- The body always lands on a floor ----------
for (const m of MAPS) {
  const { x, y } = bodySpot(m.platforms);
  assert.ok(m.platforms.some((p) => p.y === y && x > p.x && x < p.x + p.w), `${m.name}: body on a floor`);
}
assert.deepEqual(bodySpot(MAPS[STOPS[5].map].platforms), { x: W / 2, y: 420 }, 'dead centre of the first row on the ridge');

// ---------- The road can be crossed, one hop at a time, without a dash and without a perfect jump ----------
const fresh = (hero, pl, platforms) => {
  const s = newGame();
  const p = addPlayer(s, 0);
  p.hero = hero;
  // addPlayer puts the arena's floors back.
  usePlatforms(platforms);
  Object.assign(p, { x: pl.x + pl.w - 26, y: pl.ramp ? rampY(pl, pl.x + pl.w - 26) : pl.y, vx: 6.5, vy: 0, g: true, j: 2, i: 0, f: 1, b: 0 });
  return p;
};

// Takes off from 14 px short of the edge at full run, and tries the second jump at every moment.
function hop(hero, a, b, platforms = ROADS[0].platforms) {
  for (let second = -1; second < 26; second++) {
    const p = fresh(hero, a, platforms);
    // From the end of the floor, or from just short of the next one when it starts above this floor (a step over Ken's wide main floor).
    p.x = Math.min(a.x + a.w - 14, b.x - 20);
    for (let t = 0; t < 70; t++) {
      const jump = t === 0 || t === second + 2;
      movePlayer(p, KEY.RIGHT | (jump ? KEY.JUMP : 0));
      // On a ramp (Area 11 lands on its fallen columns' slopes), its height where you stand.
      if (p.g && p.x > b.x && p.x < b.x + b.w && Math.abs(p.y - (b.ramp ? rampY(b, p.x) : b.y)) < 0.5) return second;
      if (p.y > H) break;
    }
  }
  return null;
}

// What each difficulty does to a boss. Your side of the fight never changes.
{
  const fightOn = (stop, diff) => createFight(stop, stop.hero === TRAPPER ? SNIPER : TRAPPER, () => {}, diff);
  // Dec 8: five difficulties; the buffs stay on the old Hard and Very hard, now Very hard and Extreme.
  for (const d of ['easy', 'medium', 'hard']) assert.equal(fightOn(STOPS[5], d).game.players[1].tough, false, `${d} has no buffs`);
  for (const d of ['veryhard', 'extreme']) assert.equal(fightOn(STOPS[5], d).game.players[1].tough, true, `${d} has them`);
  assert.equal(fightOn(STOPS[5], 'veryhard').game.players[0].tough, undefined, 'never the player');
  // Nov 24 (Adrian): Emman's traps hold 1.5 s in Area 8 whatever the difficulty (45 steps); no other fight changes the hold.
  for (const d of ['easy', 'medium', 'hard', 'veryhard', 'extreme']) assert.equal(fightOn(STOPS[7], d).game.trapHold, 45, `${d}: Area 8's traps hold 1.5 s`);
  assert.equal(fightOn(STOPS[5], 'hard').game.trapHold, undefined, 'only his fight');
  const [e, m, h, v, x] = ['easy', 'medium', 'hard', 'veryhard', 'extreme'].map((d) => DIFFICULTIES[d].brain(STOPS[9].level));
  assert.ok(e.react > m.react && m.react > h.react && h.react > v.react && v.react >= x.react && e.noise > m.noise && m.noise > h.noise && h.noise > v.noise && v.noise >= x.noise, 'each tier slower and sloppier than the one above');
  assert.ok(e.fire < m.fire && m.fire < h.fire && h.fire <= v.fire && v.fire <= x.fire, 'and shoots less');
  // Points: 1 to 5, each boss's best medal summed; ranks from those points.
  assert.deepEqual(Object.values(DIFFICULTIES).map((d) => d.pts), [1, 2, 3, 4, 5]);
  assert.equal(medalPoints({ medals: { [TRAPPER]: 'extreme', [POACHER]: 'easy' } }), 6, 'Adrian’s example: Emman on Extreme and Ken on Easy make 6');
  assert.equal(rankOf(0), null, 'no rank under a point');
  assert.equal(rankOf(1).label, 'Bronze III');
  assert.equal(rankOf(29).label, 'Bronze I');
  assert.equal(rankOf(30).label, 'Silver III', 'Dec 13: three times the points, roads score too');
  assert.equal(rankOf(149).label, 'Jade I');
  assert.equal(rankOf(270).label, 'Crimson', 'Crimson has no steps');
  assert.equal(medalPoints({ medals: { [TRAPPER]: 'easy' }, roadMedals: { 0: 'extreme' } }), 6, 'a road medal counts what a boss medal does');
  const sqlRoads = fs.readFileSync('supabase/schema.sql', 'utf8').match(/unnest\(array\[([\d, ]+)\]\)/)[1].split(',').map(Number);
  assert.deepEqual(STOPS.flatMap((s, i) => (medalRoad(s) ? [i] : [])), sqlRoads, 'schema.sql medal_points has the same road stops as medalRoad');
  useMap(0);
}

// Area 7, Rootwater (Nov 23) picks up exactly where Ken's fight ends, on his own floors.
{
  const road = ROADS[0];
  const ridge = MAPS[STOPS[5].map];
  assert.equal(STOPS[6].road, road, 'Area 7 follows Ken');
  assert.ok(road.root, 'it is Rootwater');
  // Nov 30 (Adrian: the Rise is on a mountaintop): the Rise and everything of it lifted by RISE_LIFT over Rootwater, x unchanged.
  const spot = bodySpot(ridge.platforms);
  assert.deepEqual(road.start, { ...spot, y: spot.y - RISE_LIFT }, 'you start where you absorbed him, lifted');
  assert.deepEqual(MAPS[road.map].platforms, ridge.platforms, 'on his own floors');
  for (const p of ridge.platforms) assert.ok(road.platforms.some((f) => f.x === p.x && f.y === p.y - RISE_LIFT && f.w === p.w), `his floor at ${p.x},${p.y} is still there, lifted`);
  // Cliff 1 under the Rise's lip, its slope going down, over the Spill's first rock.
  const c1 = road.platforms.filter((f) => f.x >= RISE_LIP && f.x < RW_CLIFF1.x1 && f.y === RW_CLIFF1.y);
  assert.equal(c1.length, 1, 'cliff 1: one block');
  assert.ok(c1.some((f) => f.ramp > 0), 'its slope goes down');
  assert.ok(RW_CLIFF1.y > RISE_WATER + 100, 'cliff 1 is well under the Rise river');
  // Nov 30, later: the way down, each hop, every hero.
  {
    const P = road.platforms;
    const on = (x, y) => P.find((p) => x >= p.x && x <= p.x + p.w && Math.abs((p.ramp ? rampY(p, x) : p.y) - y) < 1);
    const dirHop = (hero, a, b, dir) => {
      // -2: just walk off the edge (a jump can carry you past a short cliff).
      for (let second = -2; second < 26; second++) {
        const p = fresh(hero, a, P);
        p.x = dir > 0 ? a.x + a.w - 14 : a.x + 14;
        p.y = a.ramp ? rampY(a, p.x) : a.y;
        Object.assign(p, { vx: dir * 6.5, f: dir });
        for (let t = 0; t < 90; t++) {
          movePlayer(p, (dir > 0 ? KEY.RIGHT : KEY.LEFT) | (second > -2 && (t === 0 || t === second + 2) ? KEY.JUMP : 0));
          if (p.g && p.x > b.x && p.x < b.x + b.w && Math.abs(p.y - (b.ramp ? rampY(b, p.x) : b.y)) < 0.5) return second;
          if (p.y > H) break;
        }
      }
      return null;
    };
    const crag = on(800, 270 - RISE_LIFT);
    // Dec 1 (Adrian: no more zigzag): every hop goes right, each cliff lower than the last.
    const C = [on(1000, RW_CLIFF1.y), on(RW_CLIFF2.x0 + 100, RW_CLIFF2.y), on(RW_CLIFF3.x0 + 140, RW_CLIFF3.y), on(RW_CLIFF3.gap[1] + 80, RW_CLIFF3.y), on(RW_CLIFF4.x0 + 80, rwCliffAt(RW_CLIFF4, RW_CLIFF4.x0 + 80)), on(RW_CLIFF5.x0 + 80, rwCliffAt(RW_CLIFF5, RW_CLIFF5.x0 + 80)), on(RW_CLIFF5.x1 + 20, RW_CLIFF5.low)];
    assert.ok(crag && C.every(Boolean), 'every cliff is there');
    // Dec 1, later (Adrian: from the Rise's highest right ledge, a step at the same height, then down): the eagle's ledge to the crag's
    // top over the fall takes a jump. Dec 5 (his pick): the crag is one shoulder you walk down (three ramps meeting flush, steeper going
    // down), then off its end onto cliff 1.
    const parts = RW_CRAG.map(([a, , y]) => on(a + 1, y));
    assert.ok(parts.every((p) => p?.ramp > 0 && p.ramp / p.w <= 0.8), 'the shoulder slopes down, nowhere steeper than 0.8');
    RW_CRAG.slice(1).forEach(([a, , y], i) => assert.ok(a === RW_CRAG[i][1] && y === RW_CRAG[i][2] + RW_CRAG[i][3], 'its ramps meet flush'));
    assert.equal(RW_CRAG[0][2], crag.y, 'its top is level with the eagle ledge');
    const last = RW_CRAG[RW_CRAG.length - 1];
    for (const hero of [SNIPER, TRAPPER, POACHER]) {
      const n = dirHop(hero, crag, parts[0], 1);
      assert.ok(n !== null && n !== -2, 'the eagle ledge to the shoulder: a jump');
      for (let i = 1; i < parts.length; i++) assert.equal(dirHop(hero, parts[i - 1], parts[i], 1), -2, `down the shoulder, ramp ${i + 1}, walking`);
      assert.equal(dirHop(hero, parts[parts.length - 1], on(last[1] + 40, rwCliffAt(RW_CLIFF1, last[1] + 40)), 1), -2, 'off the shoulder onto cliff 1, walking');
    }
    for (const [a, b] of [[RW_CLIFF1, RW_CLIFF2], [RW_CLIFF2, RW_CLIFF3], [RW_CLIFF3, RW_CLIFF4], [RW_CLIFF4, RW_CLIFF5]]) {
      // Dec 1, later (Adrian): cliffs 4 and 5 start past a gap, the holes the two trappers get shot into.
      const gap = a === RW_CLIFF3 || a === RW_CLIFF4;
      if (gap) {
        assert.ok(b.x0 - a.x1 >= 80 && b.x1 > b.x0, 'a gap after cliffs 3 and 4 a shoved man falls through');
        // Dec 6 (Adrian): cliff 4's man removed; cliff 3's still stands by his.
        if (a === RW_CLIFF3) assert.ok(RW_MEN.some((m) => m.y === rwCliffAt(a, m.x) && m.x > a.x1 - 60 && m.x < a.x1), 'a trapper stands by it');
      } else assert.ok(b.x0 < a.x1 && a.x1 - b.x0 < 60 && b.x1 > a.x1, 'each cliff starts just under the end of the last: no zigzag');
      assert.ok(b.y > a.y + (a.ramp ?? 0), 'and lower');
    }
    for (const [a, b, dir, what] of [[crag, C[0], 1, 'off the Rise onto cliff 1'], [C[0], C[1], 1, 'cliff 1 to 2'], [C[1], C[2], 1, 'cliff 2 to 3'], [C[3], C[4], 1, 'cliff 3 to 4'], [C[4], C[5], 1, 'cliff 4 to 5'], [C[5], { x: RW_CLIFF5.x1, y: C[6].y, w: 400 }, 1, "off cliff 5 down onto the croc's bank"]]) {
      for (const hero of [SNIPER, TRAPPER, POACHER]) assert.ok(dirHop(hero, a, b, dir) !== null, `Rootwater's cliffs: ${what}`);
    }
    // Dec 8 (Adrian): the split and its log gone, cliff 3 is one floor, the croc's.
    assert.ok(P.some((p) => p.x <= RW_CLIFF3.x0 + 1 && p.x + p.w >= RW_CLIFF3.x1 - 1 && p.y === RW_CLIFF3.y) && P.filter((p) => p.y === RW_CLIFF3.y && p.x < RW_CLIFF3.x1 && p.x + p.w > RW_CLIFF3.x0).length === 1, 'cliff 3 is one floor, no log');
  }
  // Dec 8, later (Adrian: the pond's croc replaced by a smaller copy of cliff 3's, roaming the bank past the pond; its flag up on cliff 5):
  // on the bank in front of him you're taken and held in his jaws; the flag is off his ground.
  {
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
    const me = r.game.players[0];
    r.send(JSON.stringify({ s: 1, b: 0 }));
    r.tick();
    for (let k = 2; k < 14; k++) {
      Object.assign(me, { x: last.camp.rw.cq[0] - 16, y: RW_CROC5.y, vx: 0, vy: 0, g: true, i: 0, f: 1 });
      r.send(JSON.stringify({ s: k, b: 0 }));
      r.tick();
    }
    assert.ok(last.camp.rw.cq[2] === 4 && last.camp.rw.cq[5] === me.id, 'the bank croc takes you');
    assert.ok(RW_FLAGS.every(([x, y]) => !(x > RW_CROC5.x0 - 10 && x < RW_CROC5.x1 + 10 && Math.abs(y - RW_CROC5.y) < 70)), 'no flag on his ground');
  }
  // Dec 6, later (Adrian): the trapper at cliff 2's end, shot off, is eaten. Dec 8: he lands on cliff 3, the croc's ground, and the croc
  // comes for him and takes him.
  {
    const man = RW_MEN.find((m) => m.y === RW_CLIFF2.y && m.x > RW_CLIFF2.x1 - 140);
    assert.ok(man && RW_CLIFF2.x1 - man.x < 140 && RW_CLIFF3.x0 < RW_CLIFF2.x1, 'a trapper stands at cliff 2 end, cliff 3 under it');
    assert.ok(!RW_FLAGS.some(([x, y]) => Math.abs(y - man.y) < 60 && Math.abs(x - man.x) < 720), 'no flag level with him');
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
    const me = r.game.players[0];
    const foe = r.game.players.find((p) => p !== me && Math.abs(p.x - man.x) < 30 && Math.abs(p.y - man.y) < 30);
    assert.ok(foe, 'he is in the room');
    // Dec 8, later (Adrian): the man on cliff 3's right is spared until the croc has this one, then he shoots at the croc and is taken too.
    const ri = RW_MEN.findIndex((m) => m.after);
    const right = r.game.players.find((p) => p.id === ri + 1);
    assert.ok(ri >= 0 && right && RW_MEN[ri].after === foe.id, 'the right man waits on this one');
    let ate = false;
    let early = false;
    let fired = false;
    let ate2 = false;
    let run0 = 0;
    let run1 = 0;
    for (let t = 0; t < 4000 && r.game.players.includes(right); t++) {
      Object.assign(me, { x: man.x - 150, y: RW_CLIFF2.y, vx: 0, vy: 0, g: true, i: 0, f: 1 });
      r.send(JSON.stringify({ s: t + 1, b: t > 3 && t < 6 ? KEY.SHOOT : 0 }));
      r.tick();
      const cp = last?.camp?.rw?.cp;
      if (cp?.[2] === 4 && cp[5] === foe.id) ate = true;
      if (cp?.[2] === 4 && cp[5] === right.id) (r.game.players.includes(foe) ? (early = true) : (ate2 = true));
      if (!r.game.players.includes(foe) && r.game.bullets.some((b) => b.o === right.id)) fired = true;
      if (fired && !run0 && cp?.[2] === 1) run0 = t;
      if (run0 && !run1 && cp?.[2] === 4 && cp[5] === right.id) run1 = t;
    }
    // Dec 8, later (Adrian): shot, he runs at the man fast.
    assert.ok(run1 - run0 < 75, `shot, the croc charges the right man fast (${run1 - run0} steps)`);
    assert.ok(ate && !early, 'shot off onto cliff 3, the croc takes him first');
    assert.ok(fired && ate2, 'then the right man shoots at the croc and is taken');
  }
  // Dec 8 (Adrian: the croc roams all of cliff 3, kills even you, you must dodge him): on the ground in front of him you're taken; in the
  // air over him, or dashing through, you're not.
  {
    for (const [dy, dash, down, what] of [[0, 0, 1, 'the croc takes you on his ground'], [-60, 0, 0, 'a jump over him clears his reach'], [0, 1, 0, 'a dash through him is a dodge']]) {
      let last = null;
      const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
      const me = r.game.players[0];
      r.game.players = r.game.players.filter((p) => p === me || Math.abs(p.y - RW_CLIFF3.y) > 80);
      const cx = () => last?.camp?.rw?.cp?.[0] ?? (RW_CLIFF3.x0 + RW_CLIFF3.x1) / 2;
      for (let k = 1; k < 12; k++) {
        Object.assign(me, { x: cx() - 20, y: RW_CLIFF3.y + dy, vx: 0, vy: 0, g: !dy, i: dash ? 5 : 0, f: 1 });
        r.send(JSON.stringify({ s: k, b: 0 }));
        r.tick();
      }
      // Dec 8, later (Adrian: "make it look like he ate me"): taken, you're held in his jaws while he eats you, then back at your flag.
      const held = last?.camp?.rw?.cp?.[2] === 4 && last.camp.rw.cp[5] === me.id;
      if (down) assert.ok(held && !(last?.camp?.fl > 0), 'taken, he eats you first');
      for (let k = 12; held && k < 200 && !(last?.camp?.fl > 0); k++) {
        r.send(JSON.stringify({ s: k, b: KEY.RIGHT | KEY.SHOOT }));
        r.tick();
        if (!(last?.camp?.fl > 0)) assert.ok(Math.abs(me.x - last.camp.rw.cp[4]) < 1 && !r.game.bullets.some((n) => n.o === me.id), 'held where he took you, nothing works');
      }
      assert.equal(Math.min(1, last?.camp?.fl ?? 0), down, what);
    }
  }
  // Dec 8, later (Adrian: "bullet bounces on his skin"): a round through him is gone in a glance; one over his back flies on.
  {
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
    const me = r.game.players[0];
    r.send(JSON.stringify({ s: 1, b: 0 }));
    r.tick();
    const cx = last.camp.rw.cp[0];
    Object.assign(me, { x: 9000, y: 0 });
    r.game.bullets.push({ id: 900, x: cx - 30, y: RW_CLIFF3.y - 18, vx: 20, vy: 0, o: 99, t: 30, k: 1, g: 0 }, { id: 901, x: cx - 30, y: RW_CLIFF3.y - 60, vx: 20, vy: 0, o: 99, t: 30, k: 1, g: 0 });
    r.send(JSON.stringify({ s: 2, b: 0 }));
    r.tick();
    assert.ok(!r.game.bullets.some((n) => n.id === 900), 'a round through the croc glances off his hide');
    assert.ok(r.game.bullets.some((n) => n.id === 901), 'a round over his back flies on');
  }
  // Dec 8 (Adrian asked for a netted croc; the rule is mine): Ken's net on him holds him 3 s; in it he takes no one.
  {
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
    const me = r.game.players[0];
    r.game.players = r.game.players.filter((p) => p === me || Math.abs(p.y - RW_CLIFF3.y) > 80);
    r.send(JSON.stringify({ s: 1, b: 0 }));
    r.tick();
    const cx = last.camp.rw.cp[0];
    r.game.nets.push({ id: 950, x: cx, y: RW_CLIFF3.y - 14, vx: 0, vy: 0, o: me.id, t: 6 });
    Object.assign(me, { x: 9000, y: 0 });
    r.send(JSON.stringify({ s: 2, b: 0 }));
    r.tick();
    assert.equal(last.camp.rw.cp[2], 6, 'Ken’s net holds the croc');
    for (let k = 3; k < 40; k++) {
      Object.assign(me, { x: cx - 20, y: RW_CLIFF3.y, vx: 0, vy: 0, g: true, i: 0, f: 1 });
      r.send(JSON.stringify({ s: k, b: 0 }));
      r.tick();
    }
    assert.ok(last.camp.rw.cp[2] === 6 && !(last.camp.fl > 0), 'netted, he takes no one');
  }
  // Dec 8, later (Adrian): the trapper at cliff 3's end holds his fire while the one at cliff 2's end is up.
  {
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (m) => (last = m));
    const me = r.game.players[0];
    const man = RW_MEN.find((m) => m.after);
    const foe = r.game.players.find((p) => p !== me && Math.abs(p.x - man.x) < 30 && Math.abs(p.y - man.y) < 30);
    let s = 0;
    const shots = (n) => {
      let fired = 0;
      for (let t = 0; t < n; t++) {
        Object.assign(me, { x: man.x - 200, y: man.y, vx: 0, vy: 0, g: true, i: 30, f: 1 });
        r.send(JSON.stringify({ s: ++s, b: 0 }));
        r.tick();
        // His shots, not his rounds: the croc between you takes them the step they're fired.
        fired += (last?.x ?? []).filter((f) => f.k === 'shot' && f.id === foe.id).length;
      }
      return fired;
    };
    assert.ok(foe && r.game.players.some((p) => p.id === man.after), 'both trappers are in the room');
    assert.equal(shots(150), 0, 'he waits while the other is up');
    r.game.players = r.game.players.filter((p) => p.id !== man.after);
    assert.ok(shots(150) > 0, 'he fires once the other is down');
  }
  // The Rise's river, lifted, is a fall; cliff 1 under it is not.
  {
    let last = null;
    const r = createRoad(STOPS[6], SNIPER, (x) => (last = x));
    const me = r.game.players[0];
    let k = 0;
    const fall = (x, y) => {
      Object.assign(me, { x, y, vx: 0, vy: 0, g: false, i: 0, f: 1 });
      r.send(JSON.stringify({ s: ++k, b: 0 }));
      r.tick();
      return last?.camp?.fl ?? 0;
    };
    assert.equal(fall(600, RISE_WATER + 20), 1, 'the Rise river is a fall');
    const r2 = createRoad(STOPS[6], SNIPER, (x) => (last = x));
    last = null;
    const me2 = r2.game.players[0];
    Object.assign(me2, { x: RW_CLIFF1.x0 + 100, y: RISE_WATER + 20, vx: 0, vy: 0, g: false, i: 0, f: 1 });
    r2.send(JSON.stringify({ s: 1, b: 0 }));
    r2.tick();
    assert.equal(last?.camp?.fl ?? 0, 0, 'past its lip you drop to cliff 1');
  }
  // Nov 23, third look (Adrian): the lodge is shut for now; water always kills (no floor in the Mire at or under the waterline but the
  // pads and the causeway, which come and go); nothing spans the camp's pit.
  assert.ok(!road.shop, 'the lodge is shut');
  assert.ok(!road.platforms.some((f) => f.y >= RW_WATER - 8 && !f.room), 'no wading: every floor is over the water');
  assert.ok(!road.platforms.some((f) => f.x < RW_HOLE[1] && f.x + f.w > RW_HOLE[0] && f.y >= 300), 'nothing low across the pit');
  // Dec 12: on past the ferns along the Kill Pit's lip; later that day (Adrian, for the lag) it ends on the lip, the scaffold filmed.
  {
    const lip = road.platforms.find((p) => p.pit);
    assert.ok(lip && !road.platforms.some((p) => p.wd), 'the lip, no scaffold to walk');
    assert.ok(road.goal.y === lip.y && road.goal.x > lip.x && road.goal.x < lip.x + lip.w, 'the goal is on the lip');
    assert.ok(road.blocks[1] <= lip.x + lip.w && road.blocks[1] > road.goal.x, 'a wall at the bluff, past the goal');
  }
}
{
  // Area 9 (Nov 25, Adrian): it starts on Area 8's battlefield, the Kill Pit. Nov 26 (Adrian): Bourbon's stair takes you out of it, up
  // the battlefield's own floors and two columns he pushes up, to the land on the right. Nov 26, later (Adrian): one step, always there.
  const road = ROADS[1];
  const pit = MAPS[STOPS[7].map];
  assert.equal(STOPS[8].road, road, 'Area 9 follows Emman');
  assert.ok(road.pit && road.map === STOPS[7].map, 'in his pit');
  assert.deepEqual(road.start, bodySpot(pit.platforms), 'you start where you absorbed him');
  for (const p of pit.platforms) assert.ok(road.platforms.some((f) => f.x === p.x && f.y === p.y && f.w === p.w), `his floor at ${p.x},${p.y} is still there`);
  assert.ok(!road.exit && !STOPS[7].exit && !road.lift, 'no gate in the fight, no line, no lift: the stair is the way out');
  const land = road.platforms.filter((f) => f.x >= 1000 && f.bob === undefined && !f.stair);
  assert.deepEqual(land.map((f) => [f.x, f.x + f.w, f.y, f.ramp]), road.land.map(([a, b, y, , rp]) => [a, b, y, rp]), 'the land’s floors are the drawn land');
  // Nov 26, later (Adrian): one step, Emman's hideout's roof (killpit.js draws it).
  const stair = road.platforms.filter((f) => f.stair);
  assert.deepEqual(stair.map((f) => [f.x, f.x + f.w, f.y]), PIT_STAIR, 'the step is the drawn hideout');
  assert.deepEqual(PIT_STAIR, [PIT_STEP]);
  // Up from where you stand: the middle bank, the right stage, the right pillar, the hideout's roof, the lip.
  const steps = [pit.platforms[0], pit.platforms[4], pit.platforms[7], ...stair, land[0]];
  for (let i = 1; i < steps.length; i++) assert.ok(hop(SNIPER, steps[i - 1], steps[i], road.platforms) !== null, `out of the pit: up to ${steps[i].x},${steps[i].y}`);
  const noStair = road.platforms.filter((f) => !f.stair);
  for (const from of noStair.filter((f) => f.x < 1000)) for (const to of land) assert.equal(hop(SNIPER, from, to, noStair), null, `without the step no jump from ${from.x},${from.y} gets out of the pit`);
  assert.ok(land[0].y === PIT_LIP.y && PIT_LIP.x > land[0].x + 30 && PIT_LIP.x < land[0].x + land[0].w, 'the lip is on the land, back from its edge');
}

// Area 9 past the pit (Nov 25, later): Emman's plates over the green shelf, then the Mosscave (mossmap.js, mossrun.js).
{
  const road = ROADS[1];
  const floorOf = (o) => road.platforms.find((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w && !p.off);
  for (const p of road.plates) assert.ok(floorOf(p) && p.x - p.w / 2 >= floorOf(p).x - 1 && p.x + p.w / 2 <= floorOf(p).x + floorOf(p).w + 1, `the plate at ${p.x} lies on its floor`);
  for (const g of [...road.gates.slice(0, -1), ...road.lifts]) assert.ok(road.plates.some((p) => p.opens === g.id), `${g.id} has a plate`);
  assert.deepEqual(road.gates.map((g) => road.plates.filter((p) => p.opens === g.id).length), [1, 2, 1, 1, 0], 'his order: one, (the lift,) two, one, one, and the last');
  // Nov 26 (Adrian): the last plate is Bourbon's bait. It works nothing, though its chain runs to the last gate.
  assert.equal(road.plates[road.plates.length - 1].opens, 'bait');
  assert.equal(road.plates[road.plates.length - 1].looks, road.gates[road.gates.length - 1].id);
  road.gates.slice(0, -1).forEach((g, i) => assert.ok(road.checks.some((c) => c.x > g.x + 40 && c.x < road.gates[i + 1].x), `a flag past ${g.id}`));
  for (const c of road.checks) for (const b of road.babies) assert.ok(b.y !== c.y || Math.abs(b.x - c.x) > 720 || road.gates.some((g) => g.y === c.y && (g.x - c.x) * (g.x - b.x) < 0), `the flag at ${c.x} is safe from the little one at ${b.x}`);
  for (const c of road.chests) assert.ok(floorOf(c), `the chest at ${c.x} stands on a floor`);
  for (const b of road.babies) assert.ok(floorOf(b), `the little one at ${b.x} stands on a floor`);
  for (const l of road.story) assert.ok(!/[.!?]\s+\S/.test(l.text), `one sentence a bubble: ${l.text}`);
  // Nothing higher than a gate's own floor lets you over it.
  for (const g of road.gates) for (const f of road.platforms) if (f.x < g.x && f.x + f.w > g.x - 260 && f.y < g.y && f.bob === undefined) assert.ok(f.y - 157 > g.y - GATE_H, `no way over ${g.id} off the floor at ${f.x}`);
  const open = () => {
    let last = null;
    const r = createRoad(STOPS[8], POACHER, (x) => (last = x));
    const me = r.game.players[0];
    let k = 0;
    r.send('{"tp":[1500,118]}');
    return { r, me, game: r.game, last: () => last, press: (b = 0) => (r.send(JSON.stringify({ s: ++k, b })), r.tick()) };
  };
  const at = (q, x, y) => Object.assign(q.me, { x, y, vx: 0, vy: 0, g: true, i: 0, f: 1 });
  const set = (q, i) => q.game.traps.push({ id: 5000 + i, x: road.plates[i].x, y: road.plates[i].y, vx: 0, vy: 0, o: 0, t: 2000, g: true });
  // A stone that bobs carries you.
  let q = open();
  const b = road.platforms.find((p) => p.bob === 1);
  at(q, b.x + 50, b.y);
  q.press();
  let low = 1e9;
  let high = 0;
  for (let i = 0; i < 160; i++) {
    const pl = q.game.floors.find((p) => p.bob === 1);
    if (i === 0) q.me.y = pl.y;
    q.press();
    assert.ok(q.me.g && Math.abs(q.me.y - pl.y) < 0.01, `still on the stone at step ${i}`);
    low = Math.min(low, pl.y);
    high = Math.max(high, pl.y);
  }
  assert.deepEqual([low, high], [b.y - 16, b.y + 16], 'it rises and sinks 16');
  // The rock: the ledge is out of reach without it; it falls once you're near, stays, and holds you.
  const pf = (y, x) => road.platforms.find((p) => p.y === y && p.x === x);
  assert.equal(hop(SNIPER, pf(420, 7960), pf(205, 8480), road.platforms), null, 'no jump gets up to the ledge without the rock');
  q = open();
  at(q, 8240, 420);
  for (let i = 0; i < 90; i++) q.press();
  assert.equal(q.last().camp.sd, 1, 'the rock has landed');
  at(q, 8410, 420 - WALL_H);
  q.press();
  q.press();
  assert.ok(q.me.g && q.me.y === 420 - WALL_H, 'and you can stand on it');
  let up = false;
  for (let second = 6; second < 16 && !up; second++) {
    at(q, 8440, 420 - WALL_H);
    Object.assign(q.me, { j: 2, b: 0 });
    for (let t = 0; t < 40 && !up; t++) {
      q.press((t > 4 ? KEY.RIGHT : 0) | (t === 0 || t === second ? KEY.JUMP : 0));
      up = q.me.g && q.me.y === 205;
    }
  }
  assert.ok(up, 'a double jump off it makes the ledge');
  // Under it you're knocked clear, not out.
  q = open();
  at(q, 8410, 420);
  for (let i = 0; i < 90; i++) q.press();
  assert.equal(q.last().camp.fl, 0, 'nobody is crushed');
  assert.ok(q.me.x < 8370 || q.me.x > 8450, 'and nobody is stuck inside it');
  // The gold tortoise: a coin a hit, ten hits, each coin 10 (Adrian, Nov 25); coins already saved leave it bare.
  q = open();
  at(q, 7985, 420);
  let tg = 0;
  for (let i = 0; i < 400; i++) {
    const [tx] = q.last()?.camp.ms.to ?? [8155];
    if (i % 6 === 0) Object.assign(q.me, { x: tx - 150, y: 420, vx: 0, vy: 0, g: true, f: 1 });
    q.press(i % 6 === 1 ? KEY.SHOOT : 0);
    for (const [cx] of q.last().camp.ms.co) if (i % 6 === 3) Object.assign(q.me, { x: cx, y: 420, vx: 0, vy: 0, g: true });
    tg = q.last().camp.tg;
  }
  assert.equal(q.last().camp.ms.to[2], 0, 'ten hits take all its gold');
  assert.equal(tg, 10, 'ten coins, no more');
  {
    let last = null;
    const r = createRoad(STOPS[8], POACHER, (x) => (last = x), 'medium', undefined, ['tort9-1', 'tort9-2', 'tort9-3']);
    r.send('{"tp":[1500,118]}');
    r.send('{"s":1,"b":0}');
    r.tick();
    assert.equal(last.camp.ms.to[2], 7, 'three coins saved, seven hits left');
    assert.equal(last.camp.tg, 3, 'and the saved ones count');
  }
  // Gate 2 wants both its plates; the raft goes up on its one.
  q = open();
  at(q, 5300, 270);
  set(q, 2);
  for (let i = 0; i < 20; i++) q.press();
  assert.equal(q.last().camp.pz.g[1], 1, 'one plate is not enough');
  set(q, 3);
  for (let i = 0; i < 20; i++) q.press();
  assert.equal(q.last().camp.pz.g[1], 0, 'two open it');
  q = open();
  at(q, 3945, 420);
  q.press(KEY.SKILL2);
  for (let i = 0; i < 170; i++) q.press();
  assert.ok(q.me.g && q.me.y === 120, 'a trap lobbed from the raft lands on its plate and the raft takes you up');
  // With the trap on its plate and you down below, the raft runs up and down by itself (Adrian, Nov 26), and holds at the top under you.
  q = open();
  at(q, 3700, 420);
  set(q, 1);
  const ly = () => q.last().camp.pz.l[0];
  let seen = [];
  for (let i = 0; i < 520; i++) {
    q.press();
    if (seen.at(-1) !== ly() && (ly() === 120 || ly() === 420)) seen.push(ly());
  }
  assert.deepEqual(seen.slice(0, 4), [420, 120, 420, 120], `it goes up, comes back for you, goes up again: ${seen}`);
  for (let i = 0; i < 300 && ly() !== 420; i++) q.press();
  at(q, 3945, 420);
  for (let i = 0; i < 260; i++) q.press();
  assert.ok(q.me.g && q.me.y === 120 && ly() === 120, 'it takes you up and stays while you stand on it');
  // The monkey (Adrian, Nov 26, second pass): your first trap on gate 1's plate is his within 0.4 s, and you can't get through the gate
  // even running at it; a shot near him and he drops it; then a trap holds the gate.
  q = open();
  at(q, 3250, 345);
  set(q, 0);
  let past = false;
  for (let i = 0; i < 12; i++) {
    q.press(KEY.RIGHT);
    past ||= q.me.x > road.gates[0].x;
  }
  assert.equal(q.game.traps.length, 0, 'the monkey has it within 0.4 s');
  assert.ok(!past, 'and nobody gets through gate 1 while he takes it');
  for (let i = 0; i < 30; i++) q.press(KEY.RIGHT);
  assert.ok(q.me.x < road.gates[0].x && q.last().camp.pz.g[0] === 1, 'the gate stays shut');
  {
    // Or a second trap on the plate, and you walk through (Adrian, Nov 26: the hidden wall came back as the gate rose).
    const r = open();
    at(r, 3250, 345);
    set(r, 0);
    for (let i = 0; i < 60; i++) r.press();
    set(r, 0);
    for (let i = 0; i < 90 && r.me.x < road.gates[0].x + 40; i++) r.press(KEY.RIGHT);
    assert.ok(r.me.x > road.gates[0].x + 40, `a second trap on the plate lets you through (at ${r.me.x})`);
  }
  at(q, 3180, 345);
  q.me.f = -1;
  for (let i = 0; i < 14; i++) q.press(i % 4 ? 0 : KEY.SHOOT);
  for (let i = 0; i < 40; i++) q.press();
  assert.equal(q.game.traps.length, 1, 'a shot near it and it drops the trap');
  set(q, 0);
  for (let i = 0; i < 80; i++) q.press();
  assert.equal(q.last().camp.pz.g[0], 0, 'it only ever does it once');
  // A little one springs a trap it walks into, and the gate drops.
  q = open();
  at(q, 10400, 270);
  set(q, 5);
  for (let i = 0; i < 400 && !q.last()?.camp.sp; i++) q.press();
  assert.equal(q.last().camp.sp, 1, 'a little one sprang the trap');
  // The river and the falls' pool are a fall.
  q = open();
  at(q, 9530, 400);
  Object.assign(q.me, { g: false });
  q.press();
  assert.equal(q.last().camp.fl, 1, 'the river is a fall');
  // The last plate ends the road.
  q = open();
  at(q, 11600, 420);
  set(q, 6);
  for (let i = 0; i < 60; i++) q.press();
  assert.equal(q.last().camp.ph, 'goal', 'a trap on the last plate ends Area 9');
  assert.equal(q.last().camp.pz.g[4], 1, 'and the last gate never moved: its plate is bait');
  useMap(0);
}

for (const road of [DROP_ROAD, DROP_ROAD.then, FIRST_ROAD, EMMAN_CAMP, ...ROADS]) {
  usePlatforms(road.platforms);
  // `side` floors are off the way through: a plate's gully, a dead end.
  // Area 1's tower (Nov 27): its storeys are dropped down, over the field's start; its own checks are with The Drop's below.
  // Area 7's Rise and five cliffs zigzag (`zig`, Nov 30): walked their own way below.
  // Area 7's way down Emman's scaffold (Dec 12) doubles back: walked in its own order below.
  // Lantern Row's stairs and bridges (Dec 17) are slopes (`flight`) you walk: walked end to end in its own check.
  const ordered = road.platforms.filter((p) => !p.off && !p.side && !p.site && !p.ck && !p.zig && !p.wd && !p.flight).sort((a, b) => a.x - b.x);
  for (let i = 1; i < ordered.length; i++) {
    // A `climb` floor needs Bourbon's wall, so no plain jump reaches it. Area 7 checks that both ways below.
    // A `grab` floor (Area 10) is reached only with Rods' hook; its own checks below make sure no jump does it.
    // A `lift` floor (Area 14) is reached only off a roof vent; its own checks below do the same.
    // A `bell` floor (Area 18) is reached only over the last of the bell's walks; its own checks below jump it.
    // A `need` floor (Area 7) is reached by a log, the drained weir or the pads; its own checks below.
    // Area 1's depot (Nov 28): its crates and the hut's roof have faces (risers) this wall-less hop can't see; The Drop's own checks climb them in the room.
    // Area 16's factory (Nov 29) doubles back on its storeys, so left to right means nothing there; its own checks walk the way.
    // Area 20's basin (Dec 7) is a hub: its own check below reaches every floor from the lift.
    if (ordered[i].climb || ordered[i].dash || ordered[i].grab || ordered[i].lift || ordered[i].bell || ordered[i].need || ordered[i].depot || ordered[i].fac || ordered[i].bs || ordered[i].tw) continue;
    // Flush against the last at the same height: you walk on, no hop. A ramp meets its floors at their heights (Area 7's slopes).
    if (ordered[i].y === ordered[i - 1].y + (ordered[i - 1].ramp ?? 0) && ordered[i].x === ordered[i - 1].x + ordered[i - 1].w) continue;
    // Area 1's club (Nov 16): each floor is its own band of the world, reached by the rope or a hatch; within one, from the floor before it.
    const club = ordered[i].club;
    const from = club === undefined ? ordered[i - 1] : road.platforms.filter((p) => p.club === club && p.x < ordered[i].x).sort((a, b) => b.x - a.x)[0];
    if (!from) continue;
    // A stair or a bridge between them (Lantern Row's slopes, Dec 17) is walked in its own check.
    if (road.town && road.platforms.some((o) => o.flight && o.x < ordered[i].x && o.x + o.w > from.x + from.w - 31)) continue;
    for (const hero of [SNIPER, TRAPPER, POACHER]) assert.ok(hop(hero, from, ordered[i], road.platforms) !== null, `${road.name}: hop to ${ordered[i].x},${ordered[i].y}`);
  }
  // A lift counts where it starts (Area 1's hoist, Nov 28: its men ride up on it). On a slope, its height there (Area 7's cliffs, Nov 30).
  const floor = (o) => [...road.platforms, ...(road.lifts ?? []).map((l) => ({ x: l.x, y: l.low, w: l.w }))].some((p) => (p.ramp ? Math.abs(rampY(p, o.x) - o.y) < 0.5 : p.y === o.y) && o.x > p.x && o.x < p.x + p.w);
  // Area 1's Mine starts on the rope (Nov 16), over nothing. Area 14's cave ends on Harry's pet, never at its goal (Dec 18).
  for (const o of [...(road.rope || road.club ? [] : [road.start]), ...(road.pet ? [] : [road.goal]), ...road.checks, ...road.traps, ...road.foes, ...road.props, ...road.rollers.map((r) => ({ x: r.x - r.dir * -4, y: r.y }))]) assert.ok(floor(o), `${road.name}: ${o.x},${o.y} has a floor`);
  for (const l of road.logs) assert.ok(floor({ x: l.x, y: l.floor }), `${road.name}: the log at ${l.x} swings over a floor`);
  // Ids index the page's colours: 4 for players, 2 more for Area 1's range, which Emman's five men use too.
  // Area 1's tower men (Nov 16) wear the guards' colour, so they don't count.
  // Area 1's club men (Nov 16) wear the guards' colour too.
  // Area 1's snow (Nov 16) has four guards: still inside the colours.
  // Area 1's tower (Nov 27): its two are guards too, in the guards' colour.
  assert.ok(road.foes.filter((f) => !f.tower && !f.site && f.kind !== 'club').length <= (road.foes.some((f) => f.kind === 'trapper') ? 7 : road.grab || road.snow ? 5 : 3), 'ids index the team colours');
  // Area 16's storeys: each one up comes after everything below it, and a storey walked left (`l`) counts down its x.
  // Area 13's base (Nov 30) goes left, down, right and up: past the drains its lines count along its route (clockmap.js `prog`).
  // Area 7 (Nov 30) goes down its cliffs, and its lines still come in x order.
  // Area 20's basin (Dec 7) goes up and down over the roofs: its lines come in the list's order, on the main way only.
  const walk = road.hub ? (s, i) => i : road.root ? (s) => s.x : road.clock ? (s) => (s.x < road.clock.from ? s.x : 1e6 + ckProg(s.x, s.y ?? 0)) : (s) => (s.y === undefined ? 0 : (420 - s.y) * 1000) + (s.l ? -s.x : s.x);
  for (const list of [road.story, road.lessons ?? []]) assert.deepEqual(list.map(walk), list.map(walk).sort((a, b) => a - b), `${road.name}: lines and lessons are in the order you reach them`);
  for (const c of road.traps) {
    const pl = road.platforms.find((p) => p.y === c.y && c.x > p.x && c.x < p.x + p.w);
    assert.ok(c.x - pl.x > 90 && pl.x + pl.w - c.x > 90, `${road.name}: room to land either side of the trap at ${c.x}`);
  }
}

// Area 20, the Lantern Basin (Dec 7): a hub, so no left to right. From the lift's quay, run, jump, double jump or drop (Down) either
// way off every floor: every floor and the goal must be reachable, the roofs included.
{
  // Unhooked since Dec 7 (the old Lantern Row is back in play); checked anyway so it stays sound for his assets.
  const road = BASIN_ROAD;
  usePlatforms(road.platforms);
  const fl = road.platforms.filter((p) => p.bs);
  const on = (p) => fl.findIndex((f) => p.x > f.x && p.x < f.x + f.w && Math.abs(p.y - (f.ramp ? rampY(f, p.x) : f.y)) < 0.5);
  const start = fl.findIndex((f) => BS.LIFT_FOOT.x > f.x && BS.LIFT_FOOT.x < f.x + f.w && f.y === BS.LIFT_FOOT.y);
  const seen = new Set([start]);
  const todo = [start];
  while (todo.length) {
    const a = fl[todo.pop()];
    for (const x of [a.x + 14, a.x + a.w / 2, a.x + a.w - 14])
      for (const dir of [-1, 1])
        for (let second = -3; second < 26; second++) {
          const p = fresh(SNIPER, a, road.platforms);
          Object.assign(p, { x, y: a.ramp ? rampY(a, x) : a.y, vx: dir * 6.5, f: dir });
          for (let t = 0; t < 90; t++) {
            // -3 walks off, -2 drops through with Down, -1 one jump, else the second jump at that step.
            const keys = (dir < 0 ? KEY.LEFT : KEY.RIGHT) | (second === -2 && t < 3 ? KEY.DOWN : 0) | (second >= -1 && (t === 0 || t === second + 2) ? KEY.JUMP : 0);
            movePlayer(p, keys);
            if (p.y > H) break;
            const n = p.g && t > 1 ? on(p) : -1;
            if (n >= 0 && fl[n] !== a) {
              if (!seen.has(n)) seen.add(n), todo.push(n);
              break;
            }
          }
        }
  }
  const missed = fl.filter((f, n) => !seen.has(n)).map((f) => `${f.x - BS.BX},${f.y - BS.BY}`);
  assert.deepEqual(missed, [], 'Lantern Basin: every floor is reachable from the lift (poster numbers)');
  assert.ok(seen.has(on({ ...BS.GOAL, x: BS.GOAL.x })), 'and the goal');
  // Flags are safe: no foe within 720 of one on its height (Adrian's rule).
  for (const c of road.checks) for (const f of road.foes) assert.ok(Math.abs(f.x - c.x) > 720 || Math.abs(f.y - c.y) > 40, `Lantern Basin: flag ${c.x - BS.BX},${c.y - BS.BY} near the watchman`);
  useMap(0);
}

// Plays each whole road in the real room with every hazard on, using only run, jump and the second jump, so no road can be impassable without the skill.
// Deterministic: nothing on a road is random. Falls are expected, because they cost only time.
for (const [n, road] of ROADS.entries()) {
  // Area 7 is meant to need the wall and Area 5 the traps (Adrian's calls), so their own runs below use them.
  // Area 9 (`capture`) has its own run below: it needs the page to say the cage scene is over.
  // Area 12 (`stealth`) is meant to need Shade's vanish, so its own checks below use it.
  // Area 14 (`search`) needs a vent's lift to the high roof, which this walker can't time; its own checks below do the vent and the skylight.
  // Area 7 (`root`) needs the weir's pins shot and the logs ridden; its own checks below.
  // Area 9 (`pit`) needs J at his ladder; its own checks above.
  if (road.platforms.some((p) => p.climb) || road.plates || road.capture || road.stealth || road.masked || road.search || road.store || road.blades || road.root || road.pit) continue;
  usePlatforms(road.platforms);
  const ordered = road.platforms.filter((p) => !p.off).sort((a, b) => a.x - b.x);
  const hops = ordered.map((pl, i) => (i ? hop(SNIPER, ordered[i - 1], pl, road.platforms) : null));
  let last = null;
  const room = createRoad({ kind: 'road', road }, n ? POACHER : TRAPPER, (m) => (last = m));
  const me = room.game.players[0];
  let seq = 0;
  let airborne = 0;
  let plan = null;
  let falls = 0;
  let pause = 0;
  let t = 0;
  for (; t < 30 * 600 && last?.camp.ph !== 'goal'; t++) {
    // After a fall it waits a different moment each time, as a person would. Without it, one badly timed log or guard repeats forever.
    if (pause > 0) {
      pause--;
      room.send(JSON.stringify({ s: ++seq, b: 0 }));
      room.tick();
      continue;
    }
    const at = ordered.findIndex((pl) => me.y === pl.y && me.x >= pl.x && me.x < pl.x + pl.w);
    let keys = KEY.RIGHT;
    if (me.g) airborne = 0;
    const trap = road.traps.find((c) => c.y === me.y && c.x - me.x < 70 && c.x - me.x > 0);
    const barrel = (last?.camp.br ?? []).find((b) => b.y === me.y && b.x > me.x && b.x - me.x < 70);
    if (me.g && at >= 0 && at < ordered.length - 1 && me.x >= Math.min(ordered[at].x + ordered[at].w - 14, ordered[at + 1].x - 20)) {
      plan = hops[at + 1];
      keys |= KEY.JUMP;
      airborne = 1;
    } else if (me.g && (trap || barrel)) {
      plan = -1;
      keys |= KEY.JUMP;
      airborne = 1;
    } else if (airborne) {
      airborne++;
      if (plan >= 0 && airborne === plan + 3) keys |= KEY.JUMP;
    }
    room.send(JSON.stringify({ s: ++seq, b: keys }));
    room.tick();
    if (last.x.some((f) => f.k === 'fell' && f.id === 0)) pause = (++falls * 23) % 70;
  }
  assert.equal(last.camp.ph, 'goal', `reached the end of ${road.name}, stopped at x ${me.x} after ${falls} falls`);
  assert.equal(last.camp.at, road.checks.length - 1, 'passed every flag');
  console.log(`${road.name}: a bot with no skill and no dash crossed in ${Math.round(t / 30)} s with ${falls} falls`);
}

// Area 1's train (Nov 28, Adrian): Area 1 starts on the Boss's train; each car teaches one control; every man stands with a drop behind
// him (shots push away from you); no flags you can see, a checkpoint per car where the flag rule allows; the saloon's gap to car 6 is
// the same 100 as the rest (Nov 28, Adrian).
{
  const road = TRAIN_ROAD;
  assert.equal(STOPS[0].road.first, road, 'Area 1 starts on the train');
  assert.ok(road.train && road.noSkill && !road.snow, 'the train, no rifle yet');
  assert.deepEqual(road.lessons.map((l) => l.title), ['Move', 'Jump', 'Shoot', 'Down'], 'a control a car (no Dash or Double jump tip, Adrian Dec 11, Dec 14)');
  const P = road.platforms;
  const at = (x, y) => P.find((p) => p.y === y && x >= p.x && x <= p.x + p.w);
  assert.ok(at(road.start.x, road.start.y) && road.start.y === 420 && road.start.x > TRAIN_CARS[1].x && road.start.x < TRAIN_CARS[1].x + TRAIN_CARS[1].w, 'you start on the open car behind the van');
  assert.ok(road.foes.every((f) => f.x > TRAIN_CARS[2].x), 'nobody on the van or the open car you land on');
  // Every man: a drop on the side away from you (he faces you), with no floor close under it. A busy one (Nov 28, the crate car's
  // smokers) hasn't seen you; you come at him from the left, so his drop is on the right whichever way he faces.
  for (const f of road.foes) {
    const fl = at(f.x, f.y);
    assert.ok(fl, `the man at ${f.x} stands on a floor`);
    // A room's man (Nov 29: busy at his act) sees you come in through the room's middle (the hatch, the saloon's glass), so his drop is
    // the end on his side of it.
    const rc = f.room && TRAIN_CARS.find((c) => c.k === f.room);
    const away = f.busy ? 1 : rc ? Math.sign(f.x - (rc.x + rc.w / 2)) : -f.f;
    const edge = away > 0 ? fl.x + fl.w : fl.x;
    assert.ok(Math.abs(edge - f.x) < 140, `the man at ${f.x} stands near his drop`);
    const under = P.filter((p) => p !== fl && p.y > f.y && p.y <= f.y + road.fatalDrop && (away > 0 ? p.x < edge + 90 && p.x + p.w > edge : p.x + p.w > edge - 90 && p.x < edge));
    assert.equal(under.length, 0, `the man at ${f.x} has nothing to land on: he goes down`);
    for (const c of road.checks) assert.ok(c.y !== f.y || Math.abs(c.x - f.x) > 720, `the checkpoint at ${c.x} is safe from the man at ${f.x}`);
  }
  // Reach through the real movePlayer: off `a`'s right end, at full run, with only the jump, both jumps, or both and a dash.
  const reach = (a, b, mode) => {
    for (let second = 1; second < 32; second++)
      for (let dash = mode === 'dash' ? 0 : 999; dash < (mode === 'dash' ? 45 : 1000); dash++) {
        usePlatforms(P);
        const s = newGame();
        const p = addPlayer(s, 0);
        p.hero = SNIPER;
        usePlatforms(P);
        Object.assign(p, { x: a.x + a.w - 1, y: a.y, vx: 6.5, vy: 0, g: true, j: 2, i: 0, f: 1, b: 0, dc: 0, ds: 0 });
        for (let t = 0; t < 140 && p.y < 700; t++) {
          movePlayer(p, KEY.RIGHT | (t === 0 || (mode !== 'one' && t === second) ? KEY.JUMP : 0) | (t === dash ? KEY.DASH : 0));
          if (t > 1 && p.g) {
            if (p.y === b.y && p.x >= b.x && p.x <= b.x + b.w) return true;
            break;
          }
        }
        if (mode === 'one') return false;
      }
    return false;
  };
  const [van, drop, flat, dining, parlour, big1, big2, big3, saloon, open] = TRAIN_CARS;
  const dropDeck = at(drop.x + 10, 420);
  assert.ok(flat.w <= 520, 'the crate car is no longer than the others');
  assert.ok(at(van.x + van.deck + 10, van.top), 'the van roof stays');
  const crateTop = ([x, w, n]) => P.find((p) => p.x === x && p.w === w && p.y === 420 - 50 * n);
  const crate1 = crateTop(TRAIN_CRATES[0]);
  const crate3 = crateTop(TRAIN_CRATES.at(-1));
  const dRoof = at(dining.x + 10, dining.top);
  const bigTops = BIGS.map((c) => at(c.x + 10, c.top));
  const dFloor = at(dining.x + 10, 420);
  const pRoof = at(parlour.x + 10, parlour.top);
  const sFloor = at(saloon.x + 10, 420);
  const oDeck = at(open.x + 10, 420);
  assert.ok(reach(dropDeck, crate1, 'one'), 'the first gap is one jump');
  assert.ok(reach(crate3, dRoof, 'one'), 'the crates to the dining car’s roof is one jump');
  // Nov 28, later (Adrian: the crates are the new floor): the load runs end to end, the deck only in its gaps; each step up between
  // stacks is one row (one jump) with a wall on the higher side's face, so nobody walks into the crates; out of a gap is one row up.
  assert.ok(TRAIN_CRATES[0][0] === flat.x && TRAIN_CRATES.at(-1)[0] + TRAIN_CRATES.at(-1)[1] === flat.x + flat.w, 'the load fills the car end to end');
  assert.ok(!P.some((p) => p.y === 420 && TRAIN_CRATES.some(([x, w]) => p.x < x + w && p.x + p.w > x)), 'no deck under the crates');
  for (const [i, [x, w, n]] of TRAIN_CRATES.entries()) {
    const nx = TRAIN_CRATES[i + 1];
    const low = nx && nx[0] === x + w ? nx[2] : 0;
    if (nx && nx[0] === x + w) assert.ok(Math.abs(nx[2] - n) <= 1, `the step at ${x + w} is one row`);
    if (nx && nx[0] > x + w) assert.ok(nx[2] === 1, `out of the gap at ${x + w} is one row up`);
    const hi = nx && nx[0] === x + w && nx[2] > n ? nx : n > low && nx ? [x, w, n] : null;
    if (hi) assert.ok(road.risers.some((r) => r.y - 76 === 420 - 50 * hi[2] && (r.x === nx[0] || r.x + 30 === x + w)), `a wall on the step at ${x + w}`);
  }
  // Nov 28 (Adrian: the royal cars taller, and two of them): rooms at least 120 tall; walled at the back, floor to roof.
  assert.ok([dining, parlour].every((c) => 420 - c.top >= 120), 'the royal cars are tall rooms');
  assert.ok([dining, parlour].every((c) => road.risers.some((r) => r.x === c.x && r.y === 420) && road.risers.some((r) => r.x === c.x && r.y - 76 <= c.top)), 'their back walls reach the roof');
  assert.ok(!reach(dFloor, pRoof, 'one') && reach(dFloor, pRoof, 'two'), 'the parlour’s roof needs the double jump');
  assert.ok(reach(at(parlour.x + parlour.w - 10, parlour.top), bigTops[0], 'two'), 'the parlour’s roof reaches the first big crate car');
  // Nov 28, later (Adrian: three big crate cars for the logs, the walk under Parcademy's fight): one jump between them, a step down off
  // the last onto the saloon's roof. Nov 28, latest (Adrian): the size of the other cars.
  // Nov 28, latest (Adrian): a tiny height difference, the first medium, the middle smallest, the last tallest.
  assert.ok([big1, big2, big3].every((c, i) => c === BIGS[i] && c.w <= 520 && Math.abs(420 - c.top - 150) <= 10), 'three big cars, the size of the others');
  assert.ok(big2.top > big1.top && big1.top > big3.top, 'medium, smallest, tallest');
  for (let i = 0; i < 2; i++) assert.ok(reach(bigTops[i], bigTops[i + 1], 'one'), `big car ${i + 1} to ${i + 2} is one jump`);
  // Nov 28, latest (Adrian): the saloon's roof is glass: no floor, the jump off the last big car takes you through it onto its floor.
  assert.ok(!at(saloon.x + 10, saloon.top) && !at(saloon.x + saloon.w / 2, saloon.top), 'the saloon’s roof is no floor');
  assert.ok(reach(bigTops[2], sFloor, 'one'), 'off the last big car, through the glass, into the saloon');
  assert.ok(oDeck.x - (sFloor.x + sFloor.w) === 100 && reach(sFloor, oDeck, 'one'), 'out of the saloon is the same gap as the rest, one jump');
  // Nov 28, later (Adrian: closed rooms, the hatch in the roof's middle the only way down): Down on the roof either side of the hatch
  // keeps you up; Down on the hatch drops you onto the room's floor. Through the real movePlayer.
  const down = (x, c) => {
    usePlatforms(P);
    const s = newGame();
    const p = addPlayer(s, 0);
    p.hero = SNIPER;
    usePlatforms(P);
    Object.assign(p, { x, y: c.top, vx: 0, vy: 0, g: true, j: 0, i: 0, f: 1, b: 0 });
    for (let t = 0; t < 60; t++) movePlayer(p, t < 3 ? KEY.DOWN : 0);
    return p.y;
  };
  for (const c of [dining, parlour]) {
    const h = hatchOf(c);
    assert.equal(down(c.x + 40, c), c.top, `${c.k}: Down beside the hatch keeps you on the roof`);
    assert.equal(down(h + HATCH_W - 4, c), c.top, `${c.k}: Down half over the hatch keeps you on the roof`);
    assert.equal(down(h + HATCH_W / 2, c), 420, `${c.k}: Down on the hatch drops you in`);
  }
  // The back doors let bodies out and nobody in (one-way walls, \`out\`).
  assert.ok([dining, parlour].every((c) => road.risers.filter((r) => r.x === c.x && !r.foe).every((r) => r.out === -1)), 'the back doors open outward only');
  assert.ok(road.goal.y === 420 && road.goal.x > open.x && road.goal.x < open.x + open.w, 'you get off on car 6');
  assert.ok(!P.some((p) => p.x >= open.x + open.w), 'nothing to stand on past car 6');
  // Side by side (Nov 28, later): land on the first big car and the meeting starts; the beats follow you car by car. Nov 28, latest
  // (Adrian): nothing falls off their train onto yours and nobody jumps down.
  {
    const room = createRoad({ kind: 'road', road }, null, (m) => (last = m));
    const me = room.game.players[0];
    room.game.players.length = 1;
    const tk = (ms) => Math.round((ms * 30) / 1000);
    const run = (n) => {
      for (let t = 0; t < n; t++) room.tick();
    };
    let last = null;
    Object.assign(me, { x: big1.x + 200, y: big1.top - 60, vx: 0, vy: 0, g: false });
    run(3);
    assert.deepEqual(last.camp.sd, [0, 0, 0, 0, 0], 'nothing in the air');
    run(30);
    assert.equal(last.camp.sd[0], 1, 'landing on the first big car is the meeting');
    run(tk(MEET_MS) + 2);
    assert.equal(last.camp.sd[1], 1, 'Rods’ beat after the film');
    run(tk(BEAT_MS[0]) + 2);
    assert.equal(last.camp.sd[2], 0, 'Kalpe’s beat waits for you');
    Object.assign(me, { x: big2.x + 20, y: big2.top, vx: 0, vy: 0, g: true });
    run(2);
    assert.equal(last.camp.sd[2], 1, 'and starts on his car');
    Object.assign(me, { x: big3.x + 20, y: big3.top, vx: 0, vy: 0, g: true });
    run(tk(BEAT_MS[1]) + 2);
    assert.equal(last.camp.sd[3], 1, 'Euan’s beat on the last car');
    run(tk(BEAT_MS[2]) + 2);
    assert.equal(last.camp.sd[4], 1, 'then their line splits off');
    assert.ok(!last.camp.br?.length && room.game.players.length === 1, 'nothing fell onto your train and nobody came down');
  }
  // Nov 28, latest (Adrian): the rooms are a must (a rail right of each royal car's hatch until its men are out); its men see you only
  // inside their room, caught out a moment ("!") when you drop in; shot off the crates, a man can't land on the dining car's roof; the
  // parlour's chest holds the airdrop's rifle.
  {
    let last = null;
    const room = createRoad({ kind: 'road', road }, null, (m) => (last = m));
    const me = room.game.players[0];
    let seq = 0;
    const run = (n, keys = 0) => {
      for (let t = 0; t < n; t++) {
        room.send(JSON.stringify({ s: ++seq, b: keys }));
        room.tick();
      }
    };
    const men = (k) => room.game.players.filter((p) => p.rm === k);
    // Walk right along the dining roof: the rail stops you short of its front end.
    Object.assign(me, { x: dining.x + 30, y: dining.top, vx: 0, vy: 0, g: true });
    run(90, KEY.RIGHT);
    assert.ok(me.y === dining.top && me.x < dining.x + dining.w - 100, 'the rail stops you on the dining roof');
    run(40, KEY.RIGHT | KEY.JUMP);
    assert.ok(me.x < dining.x + dining.w - 100, 'no jump clears the rail');
    // Level with the parlour's men but outside their room: they hold fire.
    const fired = () => room.game.bullets.filter((b) => b.o !== me.id).length;
    Object.assign(me, { x: dining.x + dining.w - 30, y: 420, vx: 0, vy: 0, g: true });
    for (const p of men('dining')) room.game.players.splice(room.game.players.indexOf(p), 1);
    run(60);
    assert.equal(fired(), 0, 'the parlour’s men don’t shoot you through its wall');
    // The dining car's men out: its rail goes down and the roof is open.
    assert.equal(last.camp.rl[0], 1, 'the dining rail is down once its men are out');
    Object.assign(me, { x: dining.x + 30, y: dining.top, vx: 0, vy: 0, g: true });
    run(90, KEY.RIGHT);
    assert.ok(me.x > dining.x + dining.w - 100 || me.y !== dining.top, 'then the roof is open');
    // Dec 5 (Adrian: the rail stayed up after he cleared the room): a man out of his room but alive no longer holds it.
    {
      let l2 = null;
      const r2 = createRoad({ kind: 'road', road }, null, (m) => (l2 = m));
      const out = r2.game.players.filter((p) => p.rm === 'dining');
      Object.assign(r2.game.players[0], { x: 300, y: 356, vx: 0, vy: 0, g: true });
      Object.assign(out[0], { x: dining.x - 300, y: 420, vx: 0, vy: 0, g: true });
      for (const p of out.slice(1)) r2.game.players.splice(r2.game.players.indexOf(p), 1);
      for (let t = 0; t < 4; t++) r2.tick();
      assert.equal(l2.camp.rl[0], 1, 'a man thrown out of his room alive lets the rail down');
    }
    // Into the parlour: caught out a moment, then they fire.
    Object.assign(me, { x: parlour.x + 60, y: 420, vx: 0, vy: 0, g: true });
    run(4);
    assert.ok(men('parlour').every((p) => p.rq > 0) && fired() === 0, 'dropped in on, they’re caught out first');
    let shots = 0;
    for (let t = 0; t < 90; t++) {
      run(1);
      shots += fired();
      Object.assign(me, { x: parlour.x + 60, y: 420, vx: 0, vy: 0, g: true });
    }
    assert.ok(shots > 0, 'then they fire');
    // The rifle chest.
    Object.assign(me, { x: road.chests[0].x, y: 420, vx: 0, vy: 0, g: true, gun: 0 });
    run(1);
    run(1, KEY.SHOOT);
    assert.ok(me.gun === RIFLE && me.ammo > 0, 'the parlour’s chest gives the rifle');
  }
  // The `foe` wall over the dining car's back: it stops his men, not you.
  {
    const all = road.risers.filter((r) => r.foe);
    const w = all.filter((r) => r.x === dining.x);
    assert.ok(w.length && w.every((r) => r.y - 76 < dining.top), 'foe walls over the dining car’s back end');
    const walls = w.map((r) => ({ x: r.x + 15, y: r.y, foe: 1 }));
    const fly = (kind) => {
      usePlatforms(P);
      const s = newGame();
      const p = addPlayer(s, 0);
      p.hero = SNIPER;
      Object.assign(p, { x: dining.x - 40, y: dining.top - 10, vx: 8, vy: -2, g: false, j: 2, i: 0, f: 1, b: 0, kind });
      for (let t = 0; t < 30; t++) movePlayer(p, 0, walls);
      return p;
    };
    assert.ok(fly('guard').x < dining.x, 'a man shot off the crates can’t reach the dining roof');
    assert.ok(fly(undefined).x > dining.x, 'you can');
    // Nov 29 (Adrian): the same at car 6's back end, so the saloon's right man, shot out of its front door, drops into the gap.
    const car6 = TRAIN_CARS.find((c) => c.k === 'open');
    const w6 = all.filter((r) => r.x === car6.x).map((r) => ({ x: r.x + 15, y: r.y, foe: 1 }));
    assert.equal(w6.length + w.length, all.length, 'foe walls only at the dining car and car 6');
    // Shoved right out of its front door at deck height; without the wall he'd land on car 6.
    const out = (kind, walls) => {
      const s = newGame();
      const p = addPlayer(s, 0);
      // After addPlayer: spawning puts the arena's own floors back.
      usePlatforms(P);
      p.hero = SNIPER;
      Object.assign(p, { x: car6.x - 110, y: 420, vx: 18, vy: -8, g: false, j: 2, i: 0, f: 1, b: 0, kind });
      for (let t = 0; t < 60; t++) movePlayer(p, 0, walls);
      return p;
    };
    const on6 = (p) => p.y === 420 && p.x > car6.x;
    assert.ok(on6(out('guard', [])), 'the test shove would land him on car 6 with no wall');
    assert.ok(!on6(out('guard', w6)) && out('guard', w6).y > 420, 'a man shot out of the saloon falls into the gap');
    assert.ok(on6(out(undefined, w6)), 'you cross to car 6');
  }
  useMap(0);
}

// Area 1, The Drop (Nov 28, the truck depot): up out of the manhole in the Boss's depot, nobody on the road; the garage's wall stops you
// on the left; the small crate, the big crate, then a double jump onto the hut's roof (taught there), off its far end the walk to Juno's
// bridge; Down never drops you into a crate or the hut; the goal is the bridge.
{
  const road = DROP_ROAD;
  const d = road.snow.depot;
  const [small, big] = d.crates;
  assert.ok(road.noSkill && road.snow && road.clear, 'no rifle, snow, and the goal waits for his men');
  // Dec 6 (Adrian): two smokers at the gate, backs to you, the void a step past them.
  assert.ok(road.foes.length === 2 && road.foes.every((f) => f.busy === 'smoke' && f.f === 1 && f.y === 420), 'two at the gate, smoking, backs to you');
  assert.equal(road.lessons.length, 0, 'no tips at the depot (Adrian, Dec 14)');
  const yard = road.platforms.find((p) => p.depot === 'yard');
  const hut = road.platforms.find((p) => p.depot === 'hut');
  const crates = road.platforms.filter((p) => p.depot === 'crate');
  assert.ok(yard && road.start.y === yard.y && Math.abs(road.start.x - d.man) < 40, 'you start by the manhole, on the yard');
  assert.ok(road.start.x > d.wall + 30 && road.start.x < small[0], 'between the garage and the crates');
  assert.ok(hut && crates.length === 2 && hut.solid && crates.every((p) => p.solid), 'Down never drops you into a crate or the hut');
  assert.ok(small[2] < 88 && big[2] - small[2] < 88, 'a jump up each crate');
  assert.ok(420 - big[2] - hut.y > 88 && 420 - big[2] - hut.y < 150, `the hut's roof needs the double jump from the big crate (${420 - big[2] - hut.y})`);
  assert.ok(420 - hut.y > 156, 'and no double jump reaches it from the yard');
  const walk = road.platforms.find((p) => p.y === 420 && p.x === hut.x + hut.w);
  assert.ok(walk && road.then.platforms[0].x === walk.x && road.then.platforms[0].off, 'the walk off the hut is the second half’s first floor (scenery behind the run since Nov 30)');
  const bridge = road.platforms.find((p) => p.bridge);
  assert.ok(bridge.x - (walk.x + walk.w) < 160 && walk.y - bridge.y < 88, 'a jump from the walk onto the bridge');
  assert.ok(road.foes.every((f) => f.x > walk.x && walk.x + walk.w - f.x < 100), 'they stand near the walk’s end, the hole behind them');
  for (const c of road.checks) assert.ok(c.y === hut.y && c.x > hut.x && c.x < hut.x + hut.w, `the flag at ${c.x} is on the hut's roof`);
  assert.ok(road.brute && road.goal.y === bridge.y && road.goal.x > bridge.x && road.goal.x < bridge.x + bridge.w, 'the road ends on the bridge, where the brute comes');
  assert.ok(road.story.length >= 3 && road.story.every((l) => l.chat && l.at && l.x <= road.start.x), 'the card players talk wherever you come close to them');
  assert.ok(road.catLines.length === 2, 'and one of them hears the cat');
  assert.ok(road.foes.every((f) => f.crew && f.crew === road.foes[0].crew), 'the Boss’s men never shoot each other (Dec 14)');
  {
    const men = createRoad({ kind: 'road', road }, null, () => {}).game.players.slice(1);
    assert.ok(men.length === road.foes.length && men.every((p) => p.crew), 'and the room gives them their crew');
  }
  // The yard (Nov 16): a row up past a hole, out of a single jump's reach, and a wall on it that only a double jump clears.
  const hotel = road.then.platforms.find((p) => p.y === road.snow.yard && p.x < road.snow.fence && p.x + p.w > road.snow.wall);
  assert.ok(hotel && hotel.x > walk.x + walk.w && walk.y - hotel.y > 90, 'a hole, then the yard higher than a jump');
  const top = Math.min(...road.risers.filter((r) => r.x > hotel.x).map((r) => r.y)) - 76;
  assert.ok(hotel.y - top > 90 && hotel.y - top < 150, `the wall needs the double jump and the double jump clears it (${hotel.y - top})`);
  assert.ok(road.then.goal.x < road.snow.wall && road.snow.wall - road.then.goal.x < 60, 'the second half’s goal is at the factory corner');
  // In the room: the garage's wall on the left, the small crate's face on the right, Down on a crate does nothing, the roof from the big
  // crate takes the second jump.
  usePlatforms(road.platforms);
  let last = null;
  const room = createRoad({ kind: 'road', road }, null, (m) => (last = m));
  const me = room.game.players[0];
  let s = 0;
  const hold = (b, n) => {
    for (let t = 0; t < n; t++) {
      room.send(JSON.stringify({ s: ++s, b }));
      room.tick();
    }
  };
  hold(KEY.LEFT, 200);
  assert.ok(me.x > d.wall - 4 && me.x < d.wall + 40 && me.y === 420, `the garage's wall stops you (${Math.round(me.x)})`);
  hold(KEY.RIGHT, 260);
  assert.ok(me.x < small[0] && me.y === 420, `the small crate's face stops you (${Math.round(me.x)}, ${me.y})`);
  Object.assign(me, { x: small[0] + small[1] / 2, y: 420 - small[2], vx: 0, vy: 0, g: true });
  hold(0, 2);
  hold(KEY.DOWN, 20);
  assert.equal(me.y, 420 - small[2], 'Down on a crate does nothing');
  Object.assign(me, { x: big[0] + big[1] - 12, y: 420 - big[2], vx: 0, vy: 0, g: true });
  hold(0, 2);
  hold(KEY.RIGHT | KEY.JUMP, 1);
  hold(KEY.RIGHT, 40);
  assert.ok(me.y !== hut.y, `one jump doesn't make the roof (${Math.round(me.x)}, ${me.y})`);
  Object.assign(me, { x: big[0] + big[1] - 12, y: 420 - big[2], vx: 0, vy: 0, g: true });
  hold(0, 2);
  hold(KEY.RIGHT | KEY.JUMP, 1);
  hold(KEY.RIGHT, 7);
  hold(KEY.RIGHT | KEY.JUMP, 1);
  hold(KEY.RIGHT, 30);
  assert.ok(me.y === hut.y && me.x > hut.x, `the second jump does (${Math.round(me.x)}, ${me.y})`);
  room.game.players.length = 1;
  Object.assign(me, { x: road.goal.x, y: road.goal.y, vx: 0, vy: 0, g: true });
  for (let t = 0; t < 10 && last.camp.ph !== 'goal'; t++) room.tick();
  assert.equal(last.camp.ph, 'goal', 'the bridge is the end');
  console.log('The Drop: the depot, its crates, the hut and the bridge');
}

// Area 1's Big Juno (Nov 29, Adrian: a grenade man, alone): 3 hearts to your 5; the bridge whole until the first grenade goes off, then
// its middle drops; a blast near a stub's free end bites it, never the rocks or the stack; a shot sets a grenade off where it is, on
// anyone near; the rope shot through drops the crate of shells; knocked out, his body on the stack.
{
  const stop = { ...STOPS[0], ...BRUTE_FIGHT, kind: 'fight' };
  assert.equal(MAPS[stop.map].name, 'The Broken Bridge');
  let last = null;
  const seen = new Set();
  const fxs = [];
  const room = createFight(stop, null, (m) => {
    last = m;
    for (const f of m.x) {
      seen.add(f.k);
      fxs.push(f);
    }
  });
  room.send('{"go":1}');
  const G = room.game;
  const [me, b] = G.players;
  assert.ok(b.br && b.lives === 3 && me.lives === 5 && G.players.length === 2, 'a big man, alone, 3 hearts to your 5');
  const [L, R, TOP] = MAPS[stop.map].platforms;
  const midX = (L.x + L.w + R.x) / 2;
  const solid = (x, y) => PLATFORMS.some((f) => x > f.x && x < f.x + f.w && f.y === y);
  assert.ok(solid(midX, BRIDGE_Y), 'the bridge whole at the start');
  let s = 0;
  const hold = () => Object.assign(me, { x: 200, y: BRIDGE_Y, vx: 0, vy: 0, g: true, lives: 5, i: 30 });
  const tick = (n = 1) => {
    for (let k = 0; k < n; k++) {
      hold();
      room.send(JSON.stringify({ s: ++s, b: 0 }));
      room.tick();
    }
  };
  for (let t = 0; t < 30 * 6 && !seen.has('nadeboom'); t++) tick();
  assert.ok(seen.has('nadepin') && seen.has('nadeboom') && seen.has('bridgego'), 'the pin, the throw, the blast breaks the bridge');
  const first = fxs.find((f) => f.k === 'nadeboom');
  assert.ok(Math.abs(first.x - midX) < 60, `his first lands on the middle (${Math.round(first.x)})`);
  tick(12);
  assert.ok(!solid(midX, BRIDGE_Y) && solid(L.x + 20, BRIDGE_Y) && solid(R.x + R.w - 20, BRIDGE_Y) && solid(TOP.x + 20, TOP.y), 'its middle gone, the rocks and the stack stand');
  // A grenade shot where it lies: it goes off at once, and its thrower isn't spared.
  G.gifts = [{ id: 999, x: 600, y: BRIDGE_Y, vx: 0, vy: 0, o: 1, t: 40, nd: 'frag' }];
  Object.assign(b, { x: 640, y: BRIDGE_Y, vx: 0, vy: 0, g: true, i: 0 });
  G.bullets = [{ id: 998, x: 585, y: BRIDGE_Y - 18, vx: 18, vy: 0, o: 0, g: 0, k: 21, t: 30 }];
  fxs.length = 0;
  tick();
  assert.ok(!G.gifts.some((n) => n.id === 999) && fxs.some((f) => f.k === 'nadeboom'), 'a shot sets it off');
  assert.ok(b.vx > 3, `and it throws him too (${b.vx.toFixed(1)})`);
  // Dec 6: one of his (kf) pushes less than a full one.
  const full = b.vx;
  G.gifts = [{ id: 997, x: 600, y: BRIDGE_Y, vx: 0, vy: 0, o: 1, t: 40, nd: 'frag', kf: stop.nadeMoves.knock }];
  Object.assign(b, { x: 640, y: BRIDGE_Y, vx: 0, vy: 0, g: true, i: 0 });
  G.bullets = [{ id: 996, x: 585, y: BRIDGE_Y - 18, vx: 18, vy: 0, o: 0, g: 0, k: 21, t: 30 }];
  tick();
  assert.ok(b.vx > 0 && b.vx < full, `his softer grenade pushes less (${b.vx.toFixed(1)} < ${full.toFixed(1)})`);
  const right = PLATFORMS.find((p) => p.y === BRIDGE_Y && p.x > midX && p.x < R.x + R.w - 130);
  assert.ok(!right || right.x > R.x, 'the blast by the right stub took a bite off it');
  // Nov 30 (Adrian): the crate on the derrick's rope is gone. Dec 6 (Adrian): gaps of 5, 7, 10, 12, then 15 s; his blasts softer.
  assert.ok(!('ld' in last.camp.bb) && !DROP_ROAD.snow.powder.some(([k]) => k === 'derrick'), 'no hanging crate, no derrick');
  assert.deepEqual(stop.nadeMoves.every, [5, 7, 10, 12, 15], 'gaps 5, 7, 10, 12, then 15 s');
  assert.ok(stop.nadeMoves.knock > 0 && stop.nadeMoves.knock < 1, 'his grenades push less than yours');
  // Nov 29, later (Adrian): no flashbang, no shirt off. His last heart is like the others: frags only, no hold.
  Object.assign(b, { lives: 1, x: 760, y: BRIDGE_Y, vx: 0, vy: 0, g: true });
  G.gifts = [];
  for (let t = 0; t < 30 * 22 && !G.gifts.length; t++) tick();
  assert.ok(G.gifts[0]?.nd === 'frag' && !seen.has('brutetear') && !seen.has('blind'), 'at 1 heart: still frags, no shirt off, no flash');
  // Out: his body on the stack, then the claim.
  Object.assign(b, { lives: 1, x: 760, y: H + 100, vx: 0, vy: 9, g: false });
  for (let t = 0; t < 30 * 8 && last.camp.ph !== 'claim'; t++) tick();
  assert.ok(last.camp.ph === 'claim' && last.camp.y === TOP.y && Math.abs(last.camp.x - (TOP.x + TOP.w / 2)) < 1, 'his body lands on the stack, straight to the claim');
  console.log('The Drop: Big Juno');
}

// Area 1's run (Nov 30, Adrian): no collapse behind you, no stack (the rocket took it); his grenades on L.
{
  const road = DROP_ROAD.then;
  assert.ok(!road.chase && !road.platforms.some((p) => p.stack), 'no collapse, no stack on the run');
  assert.equal(road.as, MAFIA_ID, 'his grenades on L (client.js passes road.as)');
  console.log('The Drop: the run');
}

// Area 1's second half (Nov 27; Nov 28 realistic): you start on rock; the snow stubs go by themselves and the rocks stay; a fall puts you
// on the first knob; the yard's flag at the end. (Nov 29: the collapse off, so the floors can be tried one by one.)
{
  const road = { ...DROP_ROAD.then, chase: null };
  let last = null;
  const seen = new Set();
  const room = createRoad({ kind: 'road', road }, null, (m) => {
    last = m;
    for (const f of m.x) seen.add(f.k);
  });
  const me = room.game.players[0];
  const floors = room.game.floors;
  let s = 0;
  const press = (b, n = 1) => {
    for (let k = 0; k < n; k++) {
      room.send(JSON.stringify({ s: ++s, b }));
      room.tick();
    }
  };
  const solid = (x, y) => floors.some((f) => x > f.x && x < f.x + f.w && Math.abs((f.ramp ? rampY(f, x) : f.y) - y) < 1);
  assert.ok(Math.abs(me.x - road.enter.x) < 2 && !road.platforms.find((p) => road.enter.x > p.x && road.enter.x < p.x + p.w && p.y === road.enter.y).cornice, 'you start on rock');
  // Nothing heavy on snow, no pole in snow, no snow without its rock (Adrian, Nov 28: realistic).
  const snowAt = (x) => road.platforms.some((p) => p.cornice && x > p.x && x < p.x + p.w);
  // Dec 6 (Adrian): one pole rides a snow bridge down by the yard (`pole`).
  const poleSnow = (x) => road.platforms.some((p) => p.pole && x > p.x && x < p.x + p.w);
  for (const x of road.snow.line) assert.ok(!snowAt(x) || poleSnow(x), `the pole at ${x} stands on rock`);
  assert.ok(road.snow.line.some(poleSnow), 'the pole by the yard stands on snow that goes');
  for (const [k, x] of road.snow.kit) assert.ok(!snowAt(x), `the ${k} at ${x} stands on rock`);
  for (const c of road.platforms.filter((p) => p.cornice)) {
    const rock = road.platforms.filter((p) => !p.cornice && p.y === c.y);
    assert.ok(c.root, `the snow at ${c.x} grows off a rock`);
    if (c.root.includes('l')) assert.ok(rock.some((p) => p.x + p.w === c.x), `the rock left of the snow at ${c.x}`);
    if (c.root.includes('r')) assert.ok(rock.some((p) => p.x === c.x + c.w), `the rock right of the snow at ${c.x}`);
  }
  // Nov 29: the stubs went up with him.
  press(0, 2);
  assert.ok(!road.platforms.some((p) => p.once) && me.g && last.camp.fl === 0, 'no stubs, the rock holds you');
  // A fall (into the last gap, the mast still up) puts you back at the start, on rock.
  Object.assign(me, { x: 7120, y: 380, vx: 0, vy: 0, g: false, i: 0 });
  for (let t = 0; t < 120 && !last.camp.fl; t++) press(0);
  assert.ok(last.camp.fl === 1 && Math.abs(me.x - road.start.x) < 2 && !road.platforms.find((p) => road.start.x > p.x && road.start.x < p.x + p.w && p.y === road.start.y).cornice, 'a fall puts you back at the start, rock');
  const yard = road.platforms.find((p) => !p.back && p.y === road.checks[0].y && road.checks[0].x > p.x && road.checks[0].x < p.x + p.w);
  Object.assign(me, { x: road.checks[0].x + 30, y: yard.y, vx: 0, vy: 0, g: true });
  press(0, 2);
  assert.equal(last.camp.at, 0, 'the yard’s flag');
  console.log('The Drop: the second half');
}

// Area 1's run (Nov 30, Adrian): a straight road with no gaps till the Boss's man shoots them. Each rocket fires once you stand in its
// stretch and lands `fly` steps later: the rock there gone, a double jump across, the rock either side standing. The second takes the
// mast's anchor, so the mast lies across the last gap and stays. Between the rocks, snow that goes when you're on it (later the same day,
// Adrian: "the old ones"): a snow bridge drops its middle then its stubs; a span goes whole. A fall puts it all back and he fires again.
// Past the mast the far rock runs to the yard's foot, no hole, its step a face.
{
  const road = { ...DROP_ROAD.then, chase: null };
  const rocks = road.platforms.filter((p) => p.blast);
  const RY = rocks[0].y;
  const run = road.platforms.filter((p) => p.y === RY && p.x >= rocks[0].x && p.x < rocks.at(-1).x + rocks.at(-1).w).sort((a, b) => a.x - b.x);
  assert.ok(run.every((p, i) => !i || run[i - 1].x + run[i - 1].w === p.x), 'one straight road, no gap anywhere at first');
  const snows = run.filter((p) => p.tip);
  assert.ok(rocks.length === 2 && snows.length === 2 && snows[0].split && snows.every((p) => p.cornice && p.root === 'lr'), 'two rocks he shoots, two stretches of snow between rocks');
  assert.ok([road.start.x, road.enter.x].every((x) => x > rocks[0].x && x < rocks[0].x + rocks[0].w && RY === road.start.y), 'you start on rock');
  const far = road.platforms.find((p) => p.need);
  const tail = road.platforms.filter((p) => p.y === far.y && p.x >= far.x).sort((a, b) => b.x - a.x)[0];
  const yard = road.platforms.find((p) => p.x === tail.x + tail.w);
  assert.ok(yard && yard.y < far.y && road.risers.some((r) => r.x === yard.x && r.y > yard.y), 'no hole before the yard, its step a face');
  let last = null;
  const seen = new Set();
  const room = createRoad({ kind: 'road', road }, null, (m) => {
    last = m;
    for (const f of m.x) seen.add(f.k);
  });
  const me = room.game.players[0];
  const floors = room.game.floors;
  let s = 0;
  const press = (b, n = 1) => {
    for (let k = 0; k < n; k++) {
      room.send(JSON.stringify({ s: ++s, b }));
      room.tick();
    }
  };
  const at = (x) => Object.assign(me, { x, y: RY, vx: 0, vy: 0, g: true, i: 0 });
  const pieceAt = (x, y = RY) => floors.find((f) => x > f.x && x < f.x + f.w && Math.abs((f.ramp ? rampY(f, x) : f.y) - y) < 1);
  press(0, 2);
  // The snow: the bridge's middle first, both stubs still there, then the stubs; the span whole, under you.
  const [bridge, span] = snows;
  at(bridge.x - 4);
  press(0, 1);
  at(bridge.x + 12);
  press(0, bridge.wait + 2);
  assert.ok(!pieceAt(bridge.x + bridge.w / 2) && pieceAt(bridge.x + 12) && pieceAt(bridge.x + bridge.w - 12), 'the snow bridge drops its middle first');
  at(bridge.x - 30);
  press(0, SPLIT_LAG + 2);
  assert.ok(!pieceAt(bridge.x + 12) && !pieceAt(bridge.x + bridge.w - 12), 'then its stubs');
  const fell0 = last.camp.fl;
  at(span.x + span.w - 20);
  for (let t = 0; t < span.wait + 4; t++) press(0);
  assert.ok(!pieceAt(span.x + span.w - 20), 'the span goes whole a beat after you step on');
  for (let t = 0; t < 60 && last.camp.fl === fell0; t++) press(0);
  assert.ok(last.camp.fl === fell0 + 1 && pieceAt(bridge.x + bridge.w / 2) && pieceAt(span.x + 20), 'you go with it; back at the start, the snow whole again');
  // The rockets.
  for (const [, , x0, x1] of rocks.flatMap((p) => p.blast)) assert.ok(pieceAt((x0 + x1) / 2), 'whole before he fires');
  rocks.forEach((R, j) => {
    const [z0, , x0, x1, fly] = R.blast[0];
    // On rock in its stretch (standing on snow would drop you).
    let x = z0 + 20;
    while (road.platforms.some((p) => p.tip && x > p.x - 20 && x < p.x + p.w + 20)) x += 10;
    at(x);
    press(0, 1);
    assert.ok(last.camp.bl[j][0] >= 0 && seen.has('rocketfire'), `rocket ${j + 2}: he fires once you're in its stretch`);
    assert.ok(pieceAt((x0 + x1) / 2), 'still whole while it flies');
    press(0, fly);
    const l = pieceAt(x0 - 30);
    const r = pieceAt(x1 + 30);
    const gap = r && l && r.x - (l.x + l.w);
    assert.ok(!pieceAt((x0 + x1) / 2) && seen.has('rockethit') && gap > 140 && gap < 205, `it lands: a hole a double jump wide (${gap}), the rock either side`);
  });
  const M = rocks[1];
  const b = M.mast.bridge;
  const [, , bx0, bx1] = M.blast[0];
  assert.ok(M.mast.anchor > bx0 && M.mast.anchor < bx1 && last.camp.ms >= 0, 'the second takes the anchor and the mast goes over');
  assert.ok(Math.abs(b.y + b.ramp - far.y) < 1 && b.x + b.w > far.x && b.x <= M.x + M.w, 'down, it runs onto the far rock');
  press(0, MAST_FALL + 2);
  assert.ok(pieceAt(b.x + b.w / 2, rampY(b, b.x + b.w / 2)), 'it lands: a floor across the gap');
  press(0, 150);
  assert.ok(pieceAt(b.x + b.w / 2, rampY(b, b.x + b.w / 2)), 'and it stays');
  // Down a crater: back at the start, the road whole, nothing fired.
  const fell = last.camp.fl;
  Object.assign(me, { x: (bx0 + bx1) / 2, y: RY - 4, vx: 0, vy: 0, g: false });
  for (let t = 0; t < 120 && last.camp.fl === fell; t++) press(0);
  assert.ok(last.camp.fl === fell + 1 && rocks.every((R, j) => R.blast.every(([, , x0, x1], i) => pieceAt((x0 + x1) / 2) && last.camp.bl[j][i] < 0)) && last.camp.ms < 0, 'a fall: the road whole again, he fires again');
  console.log('The Drop: the run');
}

// Area 1, The Mine (Nov 15): a beginner's run. Two carts, the lift's bell, then the pistol shoves five of his men into the lift shaft. Only
// then does the cage come up. The road itself never needs the dash.
{
  const road = FIRST_ROAD;
  usePlatforms(road.platforms);
  // The tower's landings are reached on the rope.
  const walked = road.platforms.filter((p) => !p.tower);
  const ordered = [...walked].sort((a, b) => a.x - b.x);
  assert.deepEqual(ordered, walked, 'floors listed in the order you reach them');
  // The run below starts in the cellar, past the club's floors (each its own band, checked on their own).
  const runs = ordered.filter((pl) => pl.x >= CLUB_BANDS[CLUB_CELLAR].x0);
  const hops = runs.map((pl, i) => (i ? hop(SNIPER, runs[i - 1], pl, road.platforms) : null));
  assert.deepEqual(road.lessons.map((l) => l.x), road.lessons.map((l) => l.x).sort((a, b) => a - b), 'lessons come in order');
  assert.equal(road.range.length, 5, 'five at the lift');
  assert.equal(road.flights.length, road.range.length, 'and a scream for each');
  const floor = (o) => road.platforms.some((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  for (const o of [road.box, ...road.range, ...road.foes]) assert.ok(floor(o), `${o.x},${o.y} has a floor`);
  // The way out is the lift's cage, past where the men stand, which only comes up once they're gone.
  const steps = road.platforms.filter((p) => p.rise);
  assert.equal(steps.length, 1, 'one cage');
  assert.ok(road.range.every((f) => f.x < steps[0].x) && road.goal.y === steps[0].y && road.goal.x > steps[0].x && road.goal.x < steps[0].x + steps[0].w, 'the men, then the cage, with the goal in it');
  assert.equal(road.rollers[0].until, 2, 'two carts');
  // A line from someone you've already knocked off is never said.
  const lines = [{ x: 0 }, { x: 1, of: 2 }, { x: 2, of: 2 }, { x: 3 }];
  assert.equal(nextLine(lines, 1, [{ id: 2 }]), 1, 'he is still there, so he talks');
  assert.equal(nextLine(lines, 1, [{ id: 3 }]), 3, 'he is gone, and so are his lines');
  assert.equal(nextLine(lines, 4, []), 4, 'nothing left to say');
  for (const f of [...road.range, ...road.foes]) assert.ok(f.mafia, 'everyone down here is his');

  // Nov 16 (docs/club.md): the club, top down on one rope. You start on it bounding down the office's shaft; it stops level with the
  // office, turns you over, and his men come to; cleared, on down through the floor (the refit floor passes); at the casino it holds until
  // you push in, and the crash lands you on the flag; his men are busy until they see you, surprised, then they shoot; five hits put one
  // out cold; one past the outer wall is out of the window; a hatch takes you down only once the room is clear; over the cellar you cut
  // the rope and drop; the charges at its wall start the blast, and the wall is gone after it. And after a fall his men hold their fire.
  {
    let snap = null;
    const r = createRoad(MINE_STOP, SNIPER, (m) => (snap = m));
    const p = r.game.players[0];
    let s = 0;
    const press = (b, n = 1) => {
      for (let k = 0; k < n; k++) {
        r.send(JSON.stringify({ s: ++s, b }));
        r.tick();
      }
    };
    const cb = () => snap.camp.cb;
    const state = () => CLUB_STATES[cb().s];
    const until = (fn, n = 400, b = 0) => {
      for (let k = 0; k < n && !fn(); k++) press(b);
      return fn();
    };
    press(0);
    assert.ok(p.ro === 1 && Math.abs(p.x - BANDS[0].rope) < 40, 'you start on the rope');
    assert.ok(until(() => state() === 'hold'), 'down to the office');
    assert.ok(cb().b === 0 && cb().inv === 1 && p.y === BANDS[0].stop, `it stops level with the office, upside down (${state()} at ${p.y})`);
    const office = r.game.players.filter((q) => q.club === 0);
    assert.ok(office.length === 3 && office.every((q) => q.al >= 0), 'the office comes to');
    press(KEY.SHOOT, 6);
    assert.ok(snap.u.some((u) => u.o === 0), 'you shoot from the rope');
    r.game.players = r.game.players.filter((q) => q.club !== 0);
    assert.ok(until(() => cb().b === 1 && state() === 'hold'), `the office clear: on down to the casino (${cb().b}, ${state()})`);
    const casino = r.game.players.filter((q) => q.club === 1);
    assert.ok(casino.every((q) => !(q.al >= 0)), 'his men there are still busy');
    press(0, 30);
    assert.equal(state(), 'hold', 'it waits for you');
    press(KEY.RIGHT);
    press(0, CLUB_CRASH.rise + 2);
    assert.ok(state() === 'foot' && p.g && p.x === BANDS[1].land && p.y === CLUB_FLOOR && !p.ro, 'through the glass and on your feet');
    assert.equal(snap.camp.at, 0, 'on the casino’s flag');
    assert.equal(cb().gb[1], 1, 'the glass is broken');
    assert.ok(casino.some((q) => q.al >= 0), 'the crash brings the nearest round');
    // One who's only now seen you: surprised (no shots) for the jump and the fumble, then he shoots.
    const late = casino.find((q) => !(q.al >= 0) && q.y === CLUB_FLOOR) ?? casino[0];
    Object.assign(late, { al: 0, x: p.x + 300, home: p.x + 300 });
    let early = false;
    for (let k = 0; k < CLUB_SURPRISE - 2; k++) {
      press(0);
      early ||= r.game.bullets.some((u) => u.o === late.id);
    }
    assert.ok(!early, 'nobody fires while surprised');
    assert.ok(until(() => r.game.bullets.some((u) => u.o === late.id), 160), 'then he shoots');
    // Out cold: five hits.
    const man = r.game.players.find((q) => q.club === 1 && q.g);
    man.kh = KO_HITS;
    press(0);
    assert.ok(!r.game.players.includes(man) && cb().ko.length === 1, 'five hits put him out cold');
    // Past the outer wall: out of the window.
    const other = r.game.players.find((q) => q.club === 1);
    Object.assign(other, { x: BANDS[1].x1 + 10 });
    press(0);
    assert.ok(!r.game.players.includes(other) && snap.x.some((f) => f.k === 'clwindow'), 'out through the window');
    // The hatch, up on the gallery: not while anyone's left.
    const gallery = CLUB_FLOOR - 128;
    const left = r.game.players.filter((q) => q.club === 1).length;
    Object.assign(p, { x: BANDS[1].hatch, y: gallery, vx: 0, vy: 0, g: true });
    press(0);
    press(KEY.SHOOT);
    if (left) assert.equal(state(), 'foot', 'the hatch waits for the room to be clear');
    r.game.players = r.game.players.filter((q) => q.club !== 1);
    Object.assign(p, { x: BANDS[1].hatch, y: gallery, vx: 0, vy: 0, g: true });
    press(0);
    press(KEY.SHOOT);
    assert.equal(state(), 'clip', 'J at the hatch clips you on');
    assert.ok(until(() => cb().b === 2), 'down through the floor to the refit');
    assert.ok(until(() => cb().b === 3 && state() === 'hold'), `the refit floor passes, on to the lounge (${cb().b}, ${state()})`);
    press(KEY.RIGHT);
    press(0, CLUB_CRASH.rise + 2);
    // A fall: back on the lounge's flag, on your feet, and his men hold their fire a moment.
    for (const q of r.game.players.filter((q) => q.club === 3)) q.al = 999;
    Object.assign(p, { y: 600, g: false });
    press(0);
    assert.ok(state() === 'foot' && p.x === road.checks[snap.camp.at].x, 'back at the lounge’s flag on your feet');
    press(0, CLUB_GRACE - 4);
    assert.ok(!r.game.bullets.some((u) => u.o !== 0), 'nobody fires during the grace after a fall');
    // Down to the cellar: over it you cut the rope and drop.
    r.game.players = r.game.players.filter((q) => q.club !== 3 && q.club !== 4);
    r.send(JSON.stringify({ tp: [BANDS[3].hatch, CLUB_FLOOR] }));
    press(0, 4);
    press(KEY.SHOOT);
    assert.equal(state(), 'clip', 'the lounge’s hatch');
    assert.ok(until(() => cb().b === 4 && state() === 'hold'), 'down to the dance floor');
    press(KEY.RIGHT);
    press(0, CLUB_CRASH.rise + 2);
    r.send(JSON.stringify({ tp: [BANDS[4].hatch, CLUB_FLOOR] }));
    press(0, 4);
    press(KEY.SHOOT);
    assert.equal(state(), 'clip', 'the hatch behind the bar');
    assert.ok(until(() => cb().b === CLUB_CELLAR && state() === 'foot' && p.g), `cut and dropped into the cellar (${state()} at ${p.x},${p.y})`);
    assert.equal(p.y, CLUB_FLOOR, 'on the cellar floor');
    // The wall: J with the cellar clear sets the charges, the room waits for the film, then the wall is gone.
    r.game.players = r.game.players.filter((q) => q.club !== CLUB_CELLAR);
    r.send(JSON.stringify({ tp: [CLUB_BLAST_AT, CLUB_FLOOR] }));
    press(0, 3);
    press(KEY.SHOOT);
    assert.equal(snap.camp.ph, 'blast', 'the charges, and the film');
    r.send('{"blasted":1}');
    press(0);
    assert.ok(snap.camp.ph === 'road' && cb().bl === 1, 'the wall is blown');
    assert.ok(until(() => p.x > 3470 || p.y > 500, 200, KEY.RIGHT), 'and on into the mine');
    console.log('The Crown: the rope, the office upside down, the crash, his men surprised, out cold and out the window, the hatches, the cut, the wall');
    usePlatforms(road.platforms);
  }
  assert.ok(road.flights.every((f, i) => f.scream && (i === 0 || i === 4 || f.early)), 'a scream for everyone, and a spare if the joke got skipped');

  // Two cracks under a low roof teach the dash. A jump only bumps your head, a dash crosses.
  {
    assert.equal(road.roofs.length, 2, 'two dash cracks');
    for (const roof of road.roofs) {
      const i = ordered.findIndex((pl) => pl.dash && pl.x > roof.x && pl.x < roof.x + roof.w);
      assert.ok(i > 0, `a crack under the roof at ${roof.x}`);
      const [a, b] = [ordered[i - 1], ordered[i]];
      const tryIt = (keysAt) => {
        const r = createRoad(MINE_STOP, SNIPER, () => {});
        const p = r.game.players[0];
        // Off the club's rope (it starts you there): straight to the mine.
        r.send(JSON.stringify({ tp: [a.x + a.w - 20, a.y] }));
        Object.assign(p, { x: a.x + a.w - 20, y: a.y, vx: 6.5, vy: 0, g: true, j: 2, f: 1, dc: 0, ro: 0 });
        for (let t = 0; t < 60; t++) {
          r.send(JSON.stringify({ s: t + 1, b: keysAt(t) }));
          r.tick();
          if (p.g && p.y === b.y && p.x > b.x) return true;
          if (p.y > b.y + 40) return false;
        }
        return false;
      };
      for (let second = -1; second < 20; second++) assert.equal(tryIt((t) => KEY.RIGHT | (t === 0 || t === second + 2 ? KEY.JUMP : 0)), false, `no jump crosses the crack at ${b.x}`);
      assert.equal(tryIt(() => KEY.RIGHT), false, 'nor walking');
      assert.equal(tryIt((t) => KEY.RIGHT | (t === 0 ? KEY.DASH : 0)), true, `a dash crosses the crack at ${b.x}`);
    }
    usePlatforms(road.platforms);
  }

  let last = null;
  const room = createRoad(MINE_STOP, SNIPER, (m) => (last = m));
  const me = room.game.players[0];
  // The club's floors are checked above: this run starts on the cellar's floor under the rope, the cellar's men gone.
  room.game.players = room.game.players.filter((p) => p.kind !== 'club');
  const cellarFlag = CLUB_CHECKS.find((c) => c.x > CLUB_BANDS[CLUB_CELLAR].x0);
  room.send(JSON.stringify({ tp: [cellarFlag.x + 10, cellarFlag.y] }));
  Object.assign(me, { ro: 0, x: cellarFlag.x + 10, y: cellarFlag.y, vx: 0, vy: 0, g: true, j: 2 });
  let seq = 0;
  let airborne = 0;
  let plan = null;
  let falls = 0;
  let t = 0;
  for (; t < 30 * 900 && last?.camp.ph !== 'goal'; t++) {
    const at = runs.findIndex((pl) => me.y === pl.y && me.x >= pl.x && me.x < pl.x + pl.w);
    const c = last?.camp;
    let keys = 0;
    const yard = at === runs.length - 2;
    const top = at === runs.length - 1;
    // At the bell until the men are gone, shooting right; then on into the cage like any other floor.
    const final = top || (yard && !c.op);
    if (yard && c.bx && !c.go) room.send(JSON.stringify({ go: 1 }));
    if (top) keys = me.x > road.goal.x ? KEY.LEFT : KEY.RIGHT;
    else if (final && c.go) {
      // Walk up to the nearest man (the last one stands still out of reach), then shoot him toward the shaft.
      const foe = room.game.players.slice(1).sort((p, q) => p.x - q.x)[0];
      keys = me.x < road.box.x || me.f < 0 || (foe && foe.x - me.x > 260) ? KEY.RIGHT : KEY.SHOOT;
    }
    else if (final) keys = KEY.RIGHT;
    else keys = KEY.RIGHT | ((c?.br ?? []).length ? KEY.SHOOT : 0);
    // At the cellar's wall: J sets the charges, the page's film plays, the wall is gone.
    if (c?.cb && !c.cb.bl && me.g && me.x >= CLUB_BLAST_AT - 40) keys = t % 2 ? KEY.SHOOT : 0;
    if (c?.ph === 'blast') room.send('{"blasted":1}');
    if (me.g) airborne = 0;
    const barrel = (c?.br ?? []).find((b) => b.y === me.y && b.x > me.x && b.x - me.x < 70);
    // Under a roof: wait for the dash, then dash from near the edge.
    if (!final && me.g && at >= 0 && runs[at + 1]?.dash) {
      if (me.x >= runs[at].x + runs[at].w - 30) keys = me.dc ? 0 : KEY.RIGHT | KEY.DASH;
    } else if (!final && me.g && at >= 0 && me.x >= runs[at].x + runs[at].w - 14) {
      plan = hops[at + 1];
      keys |= KEY.JUMP;
      airborne = 1;
    } else if (!final && me.g && barrel) {
      plan = -1;
      keys |= KEY.JUMP;
      airborne = 1;
    } else if (airborne) {
      airborne++;
      if (plan >= 0 && airborne === plan + 3) keys |= KEY.JUMP;
    }
    room.send(JSON.stringify({ s: ++seq, b: keys }));
    room.tick();
    if (last.x.some((f) => f.k === 'fell' && f.id === 0)) falls++;
  }
  assert.equal(last.camp.ph, 'goal', `reached the end of ${road.name}, stopped at ${me.x},${me.y} after ${falls} falls, ${last.camp.fn} down the shaft`);
  assert.equal(last.camp.at, road.checks.length - 1, 'passed every flag');
  assert.equal(last.camp.op, true);
  assert.equal(last.camp.fn, 5, 'all five went down the shaft');
  assert.equal(last.camp.rk, 2, 'and exactly two carts broke');
  assert.equal(last.camp.fl, falls, 'the room counts your falls');
  assert.ok(last.camp.kd >= 5, 'the accident board counts everyone knocked off');
  console.log(`${road.name}: a bot crossed in ${Math.round(t / 30)} s with ${falls} falls`);

  // The rules at the lift, one at a time.
  let snap = null;
  const r = createRoad(MINE_STOP, SNIPER, (m) => (snap = m));
  const p0 = r.game.players[0];
  // Off the club's rope (it starts you there), into the mine.
  r.send(JSON.stringify({ tp: [road.box.x - 300, road.box.y] }));
  const standAt = (x, y = road.range[0].y) => Object.assign(p0, { x, y, vx: 0, vy: 0, g: true, i: 0, f: 1, ro: 0 });
  const press = (b) => {
    r.send(JSON.stringify({ s: 1, b }));
    r.tick();
  };
  // The dash recharges twice as fast here (Adrian, Nov 6, kept from The Pass).
  p0.dc = DASH_CD;
  standAt(road.range[0].x);
  press(0);
  assert.equal(p0.dc, DASH_CD - 2, 'the dash cools 2 steps a step');
  p0.dc = 0;
  standAt(road.goal.x, road.goal.y);
  press(0);
  assert.equal(snap.camp.ph, 'road', 'there is no cage to ride before the men are gone');
  assert.ok(p0.vy > 0 || !p0.g, 'and nothing to stand on yet');
  standAt(road.box.x + 20);
  press(0);
  assert.equal(snap.camp.op, false);
  assert.equal(snap.camp.bx, 1, 'walking past the bell rings it');
  assert.ok(!snap.x.some((f) => f.k === 'become'), 'no rifle here');

  r.send(JSON.stringify({ go: 1 }));
  assert.equal(r.game.pick, 0, 'the new men do not open the pick screen');
  assert.deepEqual(r.game.players.map((p) => p.id), [0, 1, 2, 3, 4, 5], 'one colour each');
  assert.ok(r.game.players.slice(1).every((p) => p.home === road.range[p.id - 1].x), 'the old foes are replaced');

  // The pistol shoves them, and one shoved into the shaft goes down it screaming.
  const shove = () => {
    const before = snap.camp.fn;
    const target = r.game.players[1];
    const x0 = target.x;
    standAt(target.x - 120);
    let moved = false;
    for (let i = 0; i < 600 && snap.camp.fn === before; i++) {
      if (p0.x < target.x - 160 || !p0.g) standAt(target.x - 120);
      press(i % 2 ? 0 : KEY.SHOOT);
      if (target.x > x0 + 20) moved = true;
    }
    assert.ok(moved, 'the pistol shoved him');
    assert.ok(snap.camp.fn > before, 'down the shaft');
    assert.equal(snap.camp.fy.at(-1).dn, 1, 'falling, not flying');
  };
  shove();
  assert.equal(r.game.players.length, 5, 'and no longer on the road');

  // A fall sends the men home and keeps the bell rung and the score.
  Object.assign(p0, { y: H + 100 });
  press(0);
  assert.equal(snap.camp.fn, 1);
  assert.ok(r.game.players.slice(1).every((p) => p.x === p.home), 'the rest went home');
  assert.equal(snap.camp.bx, 1);

  // The next three go the same way, and then the last man stands still and calls himself a rock.
  // Shots carry on into the next man, so two can go down together.
  while (r.game.players.length > 2) shove();
  for (let i = 0; i < 80; i++) press(0);
  // If the last two didn't go down together, the last one stands very still.
  const rock = r.game.players[1];
  if (rock) {
    standAt(rock.x - 300);
    for (let i = 0; i < 15; i++) press(0);
    const stood = rock.x;
    for (let i = 0; i < 30; i++) press(0);
    assert.ok(Math.abs(rock.x - stood) < 2, 'he stands very still');
    assert.equal(snap.camp.op, false, 'one man still on the road means no cage');
    shove();
    assert.equal(snap.camp.op, false, 'nor while the last one is still falling');
  }
  for (let i = 0; i < 80; i++) press(0);
  assert.equal(snap.camp.fn, 5, 'all five down the shaft');
  assert.equal(snap.camp.op, true, 'the cage comes once the shaft is clear too');
  assert.ok(snap.camp.oa > 0, 'and rises');
  standAt(road.goal.x, road.goal.y);
  press(0);
  assert.equal(snap.camp.ph, 'goal', 'and it works');
  useMap(0);
}

// The old Area 7 road (Ken's Village), replaced by Rootwater on Nov 23, kept here only as a fixture: the checks below are about logs,
// lookouts, barrels and send-back traps, which other roads still use. Its layout as it was.
const OLD_KEN = (() => {
  const ridge = MAPS[STOPS[5].map].platforms;
  const boy = (x, y) => ({ boy: true, label: 'Ken’s boy', kind: 'lookout', x, y });
  return {
    name: 'Ken’s Village (old)', map: STOPS[5].map, tip: '', gate: null, end: 7500, start: { x: 480, y: 420 }, goal: { x: 7360, y: 270 },
    logs: [{ x: 4220, floor: 420, reach: 90, period: 96, phase: 0 }, { x: 4445, floor: 420, reach: 75, period: 84, phase: 2.2 }],
    rollers: [{ x: 7490, y: 270, dir: -1, every: 120 }, { x: 1670, y: 345, dir: -1, every: 110 }],
    foes: [boy(4040, 420), boy(6095, 420), boy(7460, 270)],
    props: [], story: [], chests: [],
    platforms: [
      ...[4, 0, 1, 2, 3, 5, 6, 7].map((n) => ({ ...ridge[n], ledge: true, off: n !== 0 && n !== 2 && n !== 5 })),
      ...[[990, 420, 330], [1385, 345, 300], [1750, 270, 260], [2075, 195, 420], [2555, 270, 300], [2925, 345, 280], [3270, 420, 300], [3640, 420, 420], [4140, 420, 160], [4380, 420, 130], [4590, 385, 130], [4790, 345, 120], [4970, 270, 110], [5150, 195, 200], [5460, 270, 100], [5660, 345, 100], [5870, 420, 260], [6240, 420, 80], [6460, 420, 80], [6680, 345, 80], [6900, 270, 80], [7100, 270, 400]].map(([x, y, w]) => ({ x, y, w })),
    ],
    checks: [{ x: 1040, y: 420 }, { x: 2120, y: 195 }, { x: 3310, y: 420 }, { x: 5250, y: 195 }, { x: 5915, y: 420 }],
    traps: [{ x: 6020, y: 420 }, { x: 7220, y: 270 }],
  };
})();

// What a road does: the hero, the skill, every hazard, and the fall.
{
  const road = OLD_KEN;
  const room = (hero = TRAPPER, r = road) => {
    let last = null;
    const made = createRoad({ kind: 'road', road: r }, hero, (m) => (last = m));
    return { made, game: made.game, me: made.game.players[0], last: () => last, press: (b) => { made.send(JSON.stringify({ s: 1, b })); made.tick(); } };
  };
  const stand = (me, x, y) => Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 0, f: 1 });

  let r = room();
  assert.deepEqual([r.me.hero, r.me.h2], [SNIPER, TRAPPER], 'the Sniper, with the boss’s gear locked on L');
  assert.equal(r.last(), null);
  assert.equal(r.game.pick, 0, 'no pick screen, though foes count as players');
  assert.ok(r.game.players.slice(1).every((p) => p.hero === KEN_BOY), 'Ken’s village is full of his boys');
  r.press(KEY.SKILL2);
  assert.ok(r.me.cd2 > 0, 'the skill works on a road');
  const full = r.me.cd2;
  r.press(0);
  assert.equal(r.me.cd2, full - 5, 'and comes back five times as fast');
  assert.equal(r.game.nets.length, 1, 'the net is really in the air');
  r = room();
  r.press(KEY.SHOOT);
  assert.equal(r.game.bullets.length, 1, 'the gun works too');
  // J at the fox feeds it; held on, it doesn't fire once the fox is fed. Let go and press again, and it does.
  r = room(TRAPPER, { ...road, chests: [{ x: road.start.x, y: road.start.y, fox: true }] });
  stand(r.me, road.start.x, road.start.y);
  for (let i = 0; i < 4; i++) r.press(KEY.SHOOT);
  assert.equal(r.game.bullets.length, 0, 'the J that fed the fox never fires');
  r.press(0);
  r.press(KEY.SHOOT);
  assert.equal(r.game.bullets.length, 1, 'a new J fires');

  // Dec 14: a `soon` chest (its new piece isn't made) stays shut under J, which still shoots, and isn't counted as a find.
  r = room(TRAPPER, { ...road, chests: [{ x: road.start.x, y: road.start.y, soon: true }] });
  stand(r.me, road.start.x, road.start.y);
  r.press(0);
  r.press(KEY.SHOOT);
  assert.equal(r.game.bullets.length, 1, 'J at a shut chest only shoots');
  assert.equal(chestsFound({ road: { chests: [{ soon: true }, { id: 'a', coins: 5 }] } }, { closet: [], opened: ['a'] }).all, 1, 'a shut chest isn’t counted');

  // A log shoves you the way it's swinging, unless a net is holding it.
  r = room();
  const log = road.logs[0];
  r.press(0);
  for (let i = 0; i < 400 && Math.abs(logAt(log, r.last().camp.lg[0].t).x - log.x) > 5; i++) r.press(0);
  const swing = logAt(log, r.last().camp.lg[0].t + 1);
  stand(r.me, swing.x, log.floor);
  r.press(0);
  assert.ok(Math.abs(r.me.vx) > 10, `a log shoves you, vx ${r.me.vx}`);
  assert.equal(Math.sign(r.me.vx), swing.dir, 'the way it was swinging');
  assert.ok(r.last().x.some((f) => f.k === 'hitbig'));

  r = room();
  stand(r.me, log.x - 200, log.floor);
  r.press(KEY.SKILL2);
  for (let i = 0; i < 30 && !r.last().camp.lg[0].h; i++) r.press(0);
  assert.ok(r.last().camp.lg[0].h > 0, 'the net catches the log');
  const heldAt = r.last().camp.lg[0].t;
  r.press(0);
  assert.equal(r.last().camp.lg[0].t, heldAt, 'and it stops swinging');
  stand(r.me, logAt(log, heldAt).x, log.floor);
  r.press(0);
  assert.ok(Math.abs(r.me.vx) < 7, 'a held log doesn’t shove');
  for (let i = 0; i < 160; i++) r.press(0);
  assert.equal(r.last().camp.lg[0].h, 0, 'it swings again in the end');
  assert.ok(r.last().camp.lg[0].t > heldAt);

  // A lookout fires when you're level and in range, gently, and a net stops it.
  r = room();
  const lookout = r.game.players[1];
  stand(r.me, lookout.x - 300, lookout.y);
  r.game.tick = 0;
  let shots = 0;
  for (let i = 0; i < 60; i++) {
    stand(r.me, lookout.x - 300, lookout.y);
    r.press(0);
    if (r.game.bullets.length) shots++;
  }
  assert.ok(shots > 0, 'a lookout fires');
  assert.ok(r.game.bullets.every((b) => b.k === 13), 'with a road’s softer shot');
  assert.equal(lookout.f, -1, 'facing you');
  stand(r.me, lookout.x - 300, lookout.y);
  r.game.bullets = [];
  r.press(KEY.SKILL2);
  for (let i = 0; i < 30 && !(lookout.n > 0); i++) r.press(0);
  assert.ok(lookout.n > NET_STEPS, `a road's net holds longer, ${lookout.n}`);
  r.game.bullets = [];
  for (let i = 0; i < 60; i++) {
    stand(r.me, lookout.x - 300, lookout.y);
    r.press(0);
  }
  assert.equal(r.game.bullets.length, 0, 'tied up: no more shots');

  // Knock a foe off and they're gone, even after you fall. A foe still standing goes home.
  r = room();
  Object.assign(r.game.players[1], { y: H + 100, g: false });
  r.press(0);
  assert.equal(r.game.players.length, road.foes.length, 'one off the road');
  Object.assign(r.game.players[1], { x: 3000 });
  Object.assign(r.me, { x: 620, y: H + 100 });
  r.press(0);
  assert.equal(r.me.x, road.start.x, 'back to the start before any flag');
  assert.ok(r.last().x.some((f) => f.k === 'fell'));
  assert.equal(r.game.players.length, road.foes.length, 'stays gone');
  assert.equal(r.game.players[1].x, road.foes[1].x, 'the other went home');

  // Flags and bear traps work as before.
  r = room();
  stand(r.me, road.checks[0].x + 4, road.checks[0].y);
  r.press(0);
  assert.equal(r.last().camp.at, 0, 'flag taken');
  assert.ok(r.last().x.some((f) => f.k === 'flag'));
  const flagsBefore = road.checks.filter((c) => c.x < road.traps[0].x);
  for (const c of flagsBefore.slice(1)) {
    stand(r.me, c.x + 4, c.y);
    r.press(0);
  }
  stand(r.me, road.traps[0].x, road.traps[0].y);
  r.press(0);
  assert.equal(r.me.x, flagsBefore.at(-1).x, 'a trap sends you back to the last flag you reached');
  assert.ok(r.last().x.some((f) => f.k === 'snap'));

  // A sniper bullet moves much further in a step than a barrel is wide, and it still can't pass through one.
  r = room();
  {
    const roll = road.rollers[1]; // The mountain's: no lookout standing beside it to take the bullet first.
    for (let i = 0; i < 400 && !r.last()?.camp.br.length; i++) {
      stand(r.me, roll.x - 300, roll.y);
      r.press(0);
    }
    const [b] = r.last().camp.br;
    r.game.bullets.push({ id: 900, o: 0, x: b.x - 90, y: b.y - 16, vx: 180, vy: 0, k: 34, t: 6, g: SNIPER_GUN });
    // Barrels move before bullets in a step, so it connects on the second one, having jumped from one side to the other.
    for (let i = 0; i < 2; i++) {
      stand(r.me, roll.x - 300, roll.y);
      r.press(0);
    }
    assert.equal(r.last().camp.br.length, 0, 'the fast bullet broke it');
    assert.equal(r.last().camp.rk, 1);
  }

  // Barrels roll at you, shove you and break, and a shot breaks them first.
  r = room();
  const roll = road.rollers[0];
  stand(r.me, roll.x - 300, roll.y);
  for (let i = 0; i < 400 && !r.last()?.camp.br.length; i++) {
    stand(r.me, roll.x - 300, roll.y);
    r.press(0);
  }
  assert.equal(r.last().camp.br.length, 1, 'a barrel comes');
  const barrel = r.last().camp.br[0];
  stand(r.me, barrel.x - 20, roll.y);
  r.press(0);
  assert.ok(r.me.vx < -5, `a barrel shoves you, vx ${r.me.vx}`);
  assert.equal(r.last().camp.br.length, 0, 'and breaks');
  r = room();
  for (let i = 0; i < 400 && !r.last()?.camp.br.length; i++) {
    stand(r.me, roll.x - 300, roll.y);
    r.press(0);
  }
  stand(r.me, r.last().camp.br[0].x - 60, roll.y);
  r.press(KEY.SHOOT);
  for (let i = 0; i < 8 && r.last().camp.br.length; i++) r.press(0);
  assert.equal(r.last().camp.br.length, 0, 'a shot breaks a barrel');

  // Area 4: a guard runs at you and shoves you, and Emman's trap stops him (on Emman's old camp road, kept for these).
  const camp = EMMAN_CAMP;
  r = room(POACHER, camp);
  assert.equal(r.me.h2, POACHER);
  const guard = r.game.players[1];
  assert.equal(guard.kind, 'trapper', 'Emman’s men, not guards (Adrian, Nov 6)');
  assert.equal(guard.hero, EMMAN_BOY, 'dressed like him');
  stand(r.me, guard.x - 300, guard.y);
  const before = guard.x;
  for (let i = 0; i < 20; i++) {
    stand(r.me, before - 300, guard.y);
    r.press(0);
  }
  assert.ok(guard.x < before - 10, `a guard comes for you, from ${before} to ${guard.x}`);
  stand(r.me, guard.x - 20, guard.y);
  r.press(0);
  assert.ok(r.me.vx < -5, `and shoves you, vx ${r.me.vx}`);
  r = room(POACHER, camp);
  const caught = r.game.players[1];
  stand(r.me, caught.x - 90, caught.y);
  r.press(KEY.SKILL2);
  for (let i = 0; i < 40 && !(caught.jw > 0); i++) {
    stand(r.me, caught.x - 90, caught.y);
    r.press(0);
  }
  assert.ok(caught.jw > TRAP_HOLD, `a road's trap holds longer, ${caught.jw}`);
  // He skids a little first, from running speed.
  for (let i = 0; i < 12; i++) {
    stand(r.me, caught.x - 90, caught.y);
    r.press(0);
  }
  const held = caught.x;
  for (let i = 0; i < 20; i++) {
    stand(r.me, held - 90, caught.y);
    r.press(0);
  }
  assert.ok(Math.abs(caught.x - held) < 3, 'and he stays put');
  useMap(0);
}

// ---------- Area 5: Emman's gates, plates and lift (Adrian, Nov 6; his old camp road, off the trail since Nov 25) ----------
{
  const road = EMMAN_CAMP;
  const floorOf = (o) => road.platforms.find((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  const works = [...road.gates, ...road.lifts];
  for (const p of road.plates) {
    const f = floorOf(p);
    assert.ok(f && p.x - p.w / 2 >= f.x && p.x + p.w / 2 <= f.x + f.w, `the plate at ${p.x} lies on its floor`);
    assert.ok(works.some((g) => g.id === p.opens), `the plate at ${p.x} works something`);
  }
  for (const g of works) assert.ok(road.plates.some((p) => p.opens === g.id), `${g.id} has a plate`);
  assert.ok(GATE_H > 160, 'no double jump clears a gate');
  for (const g of road.gates) {
    assert.ok(floorOf(g) && !floorOf(g).side, `gate ${g.id} stands on the way through`);
    // A flag just past every gate, so a fall never puts you back behind one you'd opened.
    const next = road.gates.find((o) => o.x > g.x)?.x ?? road.end;
    assert.ok(road.checks.some((c) => c.x > g.x + 40 && c.x < next), `a flag past ${g.id}`);
  }
  assert.equal(road.plates.filter((p) => p.opens === 'g4').length, 3, 'the last gate wants every trap you carry');
  // The gully plates are out of reach: nothing climbs back up from them to where you throw.
  for (const i of [1, 6]) {
    const gully = floorOf(road.plates[i]);
    assert.ok(gully.side, 'a gully floor is off the way through');
    assert.ok(hop(POACHER, gully, road.platforms.find((p) => !p.side && p.x > gully.x)) === null || gully.y - floorOf(road.gates[i === 1 ? 1 : 3]).y >= 150, 'a long way down');
  }

  const room = () => {
    let last = null;
    const made = createRoad({ kind: 'road', road }, POACHER, (m) => (last = m));
    const me = made.game.players[0];
    return { made, game: made.game, me, last: () => last, press: (b) => (made.send(JSON.stringify({ s: 1, b })), made.tick()) };
  };
  const stand = (me, x, y) => Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 0, f: 1 });
  const gateWalls = (r, x = road.gates[0].x) => r.game.walls.filter((w) => w.gate && w.x === x).length;
  const [p1] = road.plates;
  const g1 = road.gates[0];

  // Emman's trap comes back in a second on a road.
  let r = room();
  stand(r.me, 1100, 420);
  r.press(KEY.SKILL2);
  assert.equal(r.game.traps.length, 1);
  for (let i = 0; i < 29; i++) r.press(0);
  assert.ok(r.me.cd2 > 0, `still cooling after 29 steps: ${r.me.cd2}`);
  r.press(0);
  assert.equal(r.me.cd2, 0, 'ready after one second');

  // Standing on the plate lifts the gate; stepping off drops it; a shut gate stops you.
  r = room();
  stand(r.me, p1.x, p1.y);
  for (let i = 0; i < 12; i++) r.press(0);
  assert.equal(r.last().camp.pz.p[0], 1, 'the plate is down under you');
  assert.ok(r.last().camp.pz.g[0] < 0.1, `and the gate is up: ${r.last().camp.pz.g[0]}`);
  assert.equal(gateWalls(r), 0, 'nothing in the way');
  stand(r.me, g1.x - 120, g1.y);
  for (let i = 0; i < 10; i++) r.press(0);
  assert.equal(r.last().camp.pz.g[0], 1, 'off the plate, it drops');
  assert.equal(r.last().camp.gc, 1, 'right in front of you');
  for (let i = 0; i < 40; i++) r.press(KEY.RIGHT);
  assert.ok(r.me.x < g1.x - 20, `a shut gate stops you: ${r.me.x}`);
  stand(r.me, g1.x - 60, g1.y);
  for (let i = 0; i < 20; i++) r.press(KEY.RIGHT | (i === 0 ? KEY.JUMP : 0) | (i === 9 ? KEY.JUMP : 0));
  assert.ok(r.me.x < g1.x, 'and no jump clears it');

  // It never comes down on you.
  r = room();
  stand(r.me, p1.x, p1.y);
  for (let i = 0; i < 12; i++) r.press(0);
  stand(r.me, g1.x, g1.y);
  for (let i = 0; i < 12; i++) r.press(0);
  assert.ok(r.last().camp.pz.g[0] < 0.8, 'it waits while you stand under it');

  // A trap thrown onto the plate holds it down for you, and Down picks it back up.
  r = room();
  stand(r.me, p1.x - 124, p1.y);
  r.press(KEY.SKILL2);
  for (let i = 0; i < 30; i++) r.press(0);
  assert.equal(r.last().camp.pz.p[0], 1, `the trap holds the plate: trap at ${r.game.traps[0]?.x}`);
  stand(r.me, g1.x - 60, g1.y);
  for (let i = 0; i < 30; i++) r.press(KEY.RIGHT);
  assert.ok(r.me.x > g1.x + 20, 'and the way is open');
  const t = r.game.traps[0];
  stand(r.me, t.x, t.y);
  r.press(KEY.DOWN);
  assert.equal(r.game.traps.length, 0, 'Down on it takes it back');
  assert.equal(r.me.y, t.y, 'without dropping you anywhere');
  stand(r.me, p1.x - 150, p1.y);
  for (let i = 0; i < 10; i++) r.press(0);
  assert.equal(r.last().camp.pz.g[0], 1, 'and the gate drops again');

  // A trap thrown at a shut gate bounces off it.
  r = room();
  stand(r.me, g1.x - 60, g1.y);
  r.press(KEY.SKILL2);
  for (let i = 0; i < 40; i++) r.press(0);
  assert.ok(r.game.traps.every((n) => n.x < g1.x), 'it stays on your side');

  // The lift: a trap on its plate sends it up, carrying you; with nobody on it, it goes alone.
  const [lift] = road.lifts;
  const lp = road.plates[2];
  r = room();
  stand(r.me, lift.x + lift.w / 2, lift.low);
  r.press(KEY.SKILL2);
  for (let i = 0; i < 120; i++) r.press(0);
  assert.equal(r.last().camp.pz.p[2], 1, `thrown from the lift, the trap lands on its plate: ${r.game.traps[0]?.x} for ${lp.x}`);
  assert.equal(r.me.y, lift.high, 'and you ride it to the top');
  assert.equal(r.last().camp.le, 0);
  for (let i = 0; i < 20; i++) r.press(KEY.RIGHT);
  assert.equal(r.me.y, lift.high, 'and step off onto the high ledge');
  r = room();
  stand(r.me, lp.x, lp.y);
  for (let i = 0; i < 120; i++) r.press(0);
  assert.equal(r.last().camp.pz.l[0], lift.high, 'standing on its plate sends it up empty');
  assert.equal(r.last().camp.le, 1, 'which gets a line');

  // The guard walks over his plate and springs the trap on it.
  r = room();
  const guard = r.game.players.find((p) => p.home === 5470);
  const gp = road.plates[3];
  r.game.traps.push({ id: 999, x: gp.x, y: gp.y, vx: 0, vy: 0, o: 0, t: 2000, g: true });
  for (let i = 0; i < 200 && !r.last()?.camp.gs; i++) {
    stand(r.me, 5125, 270);
    r.press(0);
  }
  assert.equal(r.last().camp.gs, 1, `he sprang it: guard at ${guard.x}`);
  assert.equal(r.last().camp.pz.p[3], 0, 'and the plate is up again');
}

// The whole of Area 5 in the real room, solved with traps by a bot that runs, jumps, throws and shoots. Nothing on the road is random.
{
  const road = EMMAN_CAMP;
  usePlatforms(road.platforms);
  const ordered = road.platforms.filter((p) => !p.off && !p.side).sort((a, b) => a.x - b.x);
  const hops = ordered.map((pl, i) => (i && !pl.climb ? hop(POACHER, ordered[i - 1], pl, road.platforms) : null));
  let last = null;
  const room = createRoad({ kind: 'road', road }, POACHER, (m) => (last = m));
  const me = room.game.players[0];
  // Where to stop, facing right, and what to do there. `plate` is the one that job puts a trap on.
  const tasks = [
    { x: 2346, y: 345, do: 'throw', plate: 0 },
    { x: 3545, y: 195, do: 'throw', plate: 1 },
    { x: 4525, y: 420, do: 'ride', plate: 2 },
    { x: 5140, y: 270, do: 'guard' },
    { x: 5140, y: 270, do: 'throw', plate: 3 },
    { x: 6160, y: 270, do: 'throw', plate: 4 },
    { x: 6300, y: 270, do: 'shelf', plate: 5 },
    { x: 6396, y: 270, do: 'throw', plate: 6 },
  ];
  let task = 0;
  let wait = 0;
  let thrown = -1;
  let seq = 0;
  let airborne = 0;
  let plan = null;
  let falls = 0;
  let pause = 0;
  let t = 0;
  const guardAlive = () => room.game.players.some((p) => p.home === 5470);
  const down = (i) => !!last?.camp.pz?.p[i];
  for (; t < 30 * 600 && last?.camp.ph !== 'goal'; t++) {
    if (pause > 0) {
      pause--;
      room.send(JSON.stringify({ s: ++seq, b: 0 }));
      room.tick();
      continue;
    }
    let keys = KEY.RIGHT;
    const job = tasks[task];
    const there = job && me.y === job.y && me.g && me.x >= job.x - 4 && me.x < job.x + 120;
    if (job && (there || wait)) {
      keys = 0;
      wait++;
      const still = Math.abs(me.vx) < 0.6;
      // Landing from a jump can carry it past the spot: walk back, then turn to face right again.
      const off = job.x - me.x;
      const placed = job.do === 'guard' || me.y !== job.y || (Math.abs(off) <= 12 && me.f === 1);
      if (!placed) keys = Math.abs(off) > 12 ? (off > 0 ? KEY.RIGHT : KEY.LEFT) : KEY.RIGHT;
      else if (job.do === 'guard') {
        if (!guardAlive()) [task, wait] = [task + 1, 0];
        else keys = me.cd2 === 0 && room.game.players.some((p) => p.home === 5470 && p.x - me.x < 150) ? KEY.SKILL2 : KEY.SHOOT;
      } else if (job.do === 'shelf' && me.y !== 195 && !down(job.plate)) {
        if (me.g && still) keys = KEY.JUMP;
      } else if (down(job.plate)) {
        if (job.do === 'ride' && me.y !== road.lifts[0].high) keys = 0;
        else if (job.do === 'shelf' && me.y !== 270) keys = me.g && wait % 4 === 0 ? KEY.DOWN : 0;
        else [task, wait, thrown] = [task + 1, 0, -1];
      } else if (still && me.g && me.cd2 === 0 && (thrown < 0 || t - thrown > 45)) {
        keys = KEY.SKILL2;
        thrown = t;
      }
      if (wait > 30 * 20) assert.fail(`stuck on the ${job.do} at ${job.x} for 20 s, standing at ${me.x},${me.y}`);
    } else {
      const at = ordered.findIndex((pl) => me.y === pl.y && me.x >= pl.x && me.x < pl.x + pl.w);
      if (me.g) airborne = 0;
      const trap = road.traps.find((c) => c.y === me.y && c.x - me.x < 70 && c.x - me.x > 0);
      const barrel = (last?.camp.br ?? []).find((b) => b.y === me.y && b.x > me.x && b.x - me.x < 70);
      if (me.g && at >= 0 && at < ordered.length - 1 && !ordered[at + 1].climb && me.x >= ordered[at].x + ordered[at].w - 14) {
        plan = hops[at + 1];
        keys |= KEY.JUMP;
        airborne = 1;
      } else if (me.g && (trap || barrel)) {
        plan = -1;
        keys |= KEY.JUMP;
        airborne = 1;
      } else if (airborne) {
        airborne++;
        if (plan >= 0 && airborne === plan + 3) keys |= KEY.JUMP;
      }
    }
    room.send(JSON.stringify({ s: ++seq, b: keys }));
    room.tick();
    if (last.x.some((f) => f.k === 'fell' && f.id === 0)) {
      pause = (++falls * 23) % 70;
      wait = 0;
    }
  }
  assert.equal(last.camp.ph, 'goal', `reached the end of ${road.name}, stopped at ${me.x},${me.y} on task ${task} after ${falls} falls`);
  assert.equal(task, tasks.length, 'every puzzle solved on the way');
  assert.equal(last.camp.at, road.checks.length - 1, 'passed every flag');
  console.log(`${road.name}: a bot using the traps crossed in ${Math.round(t / 30)} s with ${falls} falls`);
}

// Emman's fight starts with the one trap his entrance threw onto the bottom middle (Adrian, Dec 9; three until then), 70 s, and his own
// throws never take it away.
{
  const stop = STOPS[7];
  const room = createFight(stop, SNIPER, () => {}, 'medium');
  const g = room.game;
  assert.equal(g.traps.length, 0, 'nothing set while you talk');
  room.send(JSON.stringify({ go: 1 }));
  assert.deepEqual(g.traps.map((t) => [t.x, t.y]), [[480, 420]], 'one, on the bottom middle, where his entrance threw it');
  assert.ok(g.traps.every((t) => t.o === 1 && t.g && t.pre && t.t === 30 * 70), 'his, set, 70 s each');
  const boss = g.players[1];
  Object.assign(g.players[0], { x: 200, y: 195, vx: 0, vy: 0, g: true });
  Object.assign(boss, { x: 470, y: 420, vx: 0, vy: 0, g: true, f: 1 });
  for (let i = 0; i < 4; i++) {
    boss.cd = 0;
    step(g, (id) => (id === 1 ? KEY.SKILL : 0));
    step(g, () => 0);
  }
  assert.equal(g.traps.filter((t) => t.pre).length, 1, 'his own throws leave it alone');
  assert.equal(g.traps.filter((t) => !t.pre && t.o === 1).length, 3, 'and his thrown ones still stop at 3');
  useMap(0);
}

// William's fight (Adrian, Nov 7): Greg from the first step, a turret at his feet every 30 s (the first at 10 s), and three laser beams on
// three different rows every 50 s, the first at 0:30 (Adrian, Dec 6; it was 0:50).
{
  const stop = STOPS[16];
  const seen = [];
  const room = createFight(stop, SNIPER, (m) => seen.push(...m.x.map((f) => ({ ...f, at: m.camp.t }))), 'medium');
  const g = room.game;
  const [me, boss] = g.players;
  room.send(JSON.stringify({ go: 1 }));
  const safe = () => Object.assign(me, { x: 96, y: 270, vx: 0, vy: 0, g: true, i: 1e9, lives: 5 });
  safe();
  room.tick();
  assert.equal(g.dogs.length, 1, 'Greg joins on the first step');
  const throws = [];
  const warned = [];
  for (let i = 0; i < 70 * 30; i++) {
    safe();
    Object.assign(boss, { lives: 5 });
    room.tick();
  }
  for (const f of seen) {
    if (f.k === 'turretthrow') throws.push(f.at);
    if (f.k === 'laserwarn') warned.push(f);
  }
  assert.ok(throws[0] >= 10 * 30 && throws[0] < 14 * 30, `first turret about 10 s in, got ${throws[0]}`);
  assert.ok(throws[1] - throws[0] >= 30 * 30, 'then 30 s apart');
  assert.equal(warned.length, 3, 'three beams by 70 s');
  assert.equal(new Set(warned.map((f) => f.y)).size, 3, 'on three different rows');
  assert.ok(warned[0].at >= 30 * 30 && warned[0].at < 31 * 30, `the first at 0:30, got ${warned[0].at}`);
  assert.ok(seen.some((f) => f.k === 'remote'), 'he clicks his remote');
  useMap(0);
}

// Shade's fight (Adrian, Nov 7): she vanishes on the first step and holds her fire 5 s; after any later vanish she waits at least 3 s.
{
  const stop = STOPS[14];
  const room = createFight(stop, SNIPER, () => {}, 'veryhard');
  const g = room.game;
  const boss = g.players[1];
  room.send(JSON.stringify({ go: 1 }));
  room.tick();
  assert.ok(boss.iv > 0, 'invisible from the first step');
  const quiet = (steps, why) => {
    for (let i = 0; i < steps; i++) {
      room.tick();
      assert.ok(!g.bullets.some((u) => u.o === 1), why);
    }
  };
  quiet(5 * 30 - 2, 'no shot for the first 5 s');
  boss.iv = 0;
  room.tick();
  boss.iv = 6 * 30;
  quiet(3 * 30 - 2, 'no shot for 3 s after a later vanish');
  useMap(0);
}

// Shade's kit (Adrian picked the moves, Nov 8): Behind You, the Veils and Snuff all come in a 70 s fight, never two within 6 s, the curl first.
{
  const stop = STOPS[14];
  const seen = [];
  const room = createFight(stop, SNIPER, (m) => seen.push(...m.x.map((f) => ({ ...f, at: m.camp.t }))), 'medium');
  const g = room.game;
  const [me, boss] = g.players;
  room.send(JSON.stringify({ go: 1 }));
  for (let i = 0; i < 70 * 30; i++) {
    Object.assign(me, { x: 82, y: 270, vx: 0, vy: 0, g: true, i: 1e9, lives: 5 });
    Object.assign(boss, { lives: 5 });
    room.tick();
  }
  const starts = seen.filter((f) => ['lurkmark', 'veilcut', 'snuffcall'].includes(f.k));
  for (const k of ['lurkmark', 'veilcut', 'snuffcall']) assert.ok(starts.some((f) => f.k === k), `${k} by 70 s`);
  assert.equal(starts[0].k, 'lurkmark', 'the curl first');
  assert.ok(starts.every((f, i) => !i || f.at - starts[i - 1].at >= 6 * 30), 'never two within 6 s');
  useMap(0);
}

// ---------- A fight, from the first step to becoming the boss ----------
function fight(hero = SNIPER, talk = false) {
  let last = null;
  const room = createFight(STOPS[5], hero, (m) => (last = m));
  room.send(JSON.stringify({ s: 1, b: 0 }));
  // The face-off is the page's to end; most checks start once it has.
  if (!talk) room.send('{"go":1}');
  return { room, game: room.game, me: room.game.players[0], boss: room.game.players[1], last: () => last, run: (n = 1) => { for (let i = 0; i < n; i++) room.tick(); } };
}

// The face-off: both stand and talk, nobody moves or shoots, nothing falls, until the page says go.
{
  const f = fight(SNIPER, true);
  f.room.send(JSON.stringify({ s: 2, b: KEY.RIGHT | KEY.SHOOT }));
  f.run(30 * 20);
  assert.equal(f.last().camp.ph, 'intro');
  assert.ok(f.me.g && f.boss.g, 'both landed and standing');
  assert.equal(f.last().u.length, 0, 'no shots');
  assert.equal(f.last().c.length, 0, 'no crates in 20 s of talking');
  assert.equal(f.boss.cd, 0, 'no skill');
  // Ken's net lesson: the dodge carries you forward and you're still standing on your ledge.
  const x0 = f.me.x;
  f.room.send('{"dodge":1}');
  f.run(30);
  assert.equal(f.me.x, x0 + DODGE_X, 'the dodge moves you');
  assert.ok(f.me.g, 'and you land on the ledge, not in the clouds');
  f.room.send('{"go":1}');
  f.run();
  assert.equal(f.last().camp.ph, 'fight');
  // Area 20's face-off is still to talk about (Adrian, Nov 14), so it has no lines yet.
  for (const [hero, stop] of STOPS.filter((s) => s.kind === 'fight' && s.open && !s.climb && !s.lastCall).map((s) => [s.hero, s])) {
    // Mae answers with a fifth that starts the round (Adrian, Nov 13). Kalpe's talk is in his entrance (duel.js), so his face-off is one word.
    // The hotel (Area 2): your "Jackpot." as the doors open, then him twice.
    const turns = hero === NINJA ? ['boss'] : hero === TRAPPER ? ['boss', 'you', 'boss', 'you', 'boss', 'you'] : stop.vault ? ['you', 'boss', 'boss'] : ['boss', 'you', 'boss', 'you', ...(hero === MAE ? ['boss'] : [])];
    assert.deepEqual(stop.intro.map((l) => l.by ?? 'boss'), turns, `hero ${hero}: ${turns.length} lines, taking turns`);
    // The Boss has no last words: the Illusionist's cards take him first.
    assert.ok(stop.again.length && (stop.last || stop.flees === 'cards'), `hero ${hero} has rematch lines and last words`);
    for (const l of [...stop.intro, ...stop.again.flatMap((a) => (Array.isArray(a) ? a : [{ text: a }])), { text: stop.last }]) assert.ok(l.text.length <= 60, `short enough for one bubble: ${l.text}`);
    // Mech William's suit-up talk and its beat come first; checked in his own block.
    const pre = stop.suit ? stop.suit.length + 1 : 0;
    for (const l of stop.suit ?? []) assert.ok(l.text.length <= 60, `short enough for one bubble: ${l.text}`);
    const first = openingLines(stop, []).slice(pre);
    const n = stop.intro.length;
    assert.deepEqual(first.slice(0, n), stop.intro, 'the whole thing the first time');
    if (stop.dodge) {
      assert.equal(first[n].beat, 'net', 'then the net lesson');
      assert.deepEqual(first.slice(n + 1), stop.dodge, 'then the lines after it');
      assert.deepEqual(stop.dodge.map((l) => l.by ?? 'boss'), ['boss', 'you', 'boss', 'you', 'boss'], 'he’s impressed, then two more each');
      for (const l of stop.dodge) assert.ok(l.text.length <= 60, `short enough for one bubble: ${l.text}`);
    } else assert.equal(first.length, n);
    const again = openingLines(stop, [stop.meet ?? hero]).slice(pre);
    // Ken (Nov 21, Adrian): no rematch, the same three every time.
    if (Array.isArray(stop.again[0])) assert.deepEqual(again, stop.again[0], 'the same lines every time');
    else assert.ok(again.length === 1 && stop.again.includes(again[0].text), 'one line on a rematch');
  }
  assert.equal(cleanName('  Ada   <b>Lovelace the third '), 'Ada <b>Lovel', 'a name is trimmed to 12 and kept as plain text');
  assert.equal(cleanName(42), '');
  useMap(0);
}

{
  const f = fight();
  f.run();
  assert.equal(f.last().camp.ph, 'fight');
  assert.equal(f.last().pk, 0, 'no pick screen in the campaign');
  assert.equal(f.game.map, STOPS[5].map, 'the stop chooses the arena');
  assert.equal(f.me.hero, SNIPER);
  assert.equal(f.boss.hero, TRAPPER);

  // Knock the boss out for good.
  f.boss.lives = 1;
  Object.assign(f.boss, { x: 700, y: H + 200 });
  f.run();
  assert.equal(f.last().camp.ph, 'death');
  assert.equal(f.last().o, 0, 'no results screen');
  assert.equal(f.game.players.length, 1, 'the boss is gone');
  assert.ok(Math.abs(f.last().camp.fx - 700) < 30, 'the body starts where the boss went in');
  assert.ok(f.last().x.some((x) => x.k === 'ko'), 'the last KO still shows');

  // Falling from here costs nothing.
  const lives = f.me.lives;
  Object.assign(f.me, { y: H + 200 });
  f.run();
  assert.equal(f.me.lives, lives, 'no life lost after the win');
  assert.equal(f.last().camp.ph, 'death', 'and the boss stays beaten');

  f.run(60);
  assert.equal(f.last().camp.ph, 'list', 'the hit list comes up, name struck');
  f.run(90);
  assert.equal(f.last().camp.ph, 'claim');
  assert.deepEqual([f.last().camp.x, f.last().camp.y], [W / 2, 420], 'the body lies at the centre of the first row');
  f.run(200);
  assert.equal(f.last().camp.ph, 'claim', 'it waits for you');

  // Walk there. Keys are locked while the power comes across.
  Object.assign(f.me, { x: W / 2 + 20, y: 420, vx: 0, vy: 0, g: true, i: 0 });
  f.run();
  assert.equal(f.last().camp.ph, 'absorb');
  f.room.send(JSON.stringify({ s: 2, b: KEY.LEFT | KEY.JUMP }));
  const x = f.me.x;
  f.run(SWAP_AT - 1);
  assert.equal(f.me.x, x, 'held still');
  assert.deepEqual([f.me.hero, f.me.h2], [SNIPER, null], 'not yet');
  f.run();
  assert.deepEqual([f.me.hero, f.me.h2], [SNIPER, TRAPPER], 'you keep your look and take his gear on L');
  assert.equal(f.me.cd2, 0, 'with the new skill ready');
  assert.equal(f.last().p[0].h2, TRAPPER, 'and the screen hears about it');
  f.run(ABSORB_STEPS - SWAP_AT);
  assert.equal(f.last().camp.ph, 'done');
  const k = f.last().k;
  f.run(5);
  assert.equal(f.last().k, k, 'waits for the end screen');
  useMap(0);
}

// Losing all your lives ends the fight, without a next round.
{
  const f = fight();
  f.run();
  f.me.lives = 1;
  Object.assign(f.me, { y: H + 200, i: 0 });
  f.run();
  assert.equal(f.last().camp.ph, 'lost');
  assert.equal(f.last().o, 0);
  useMap(0);
}

// Both out on the same step: you still win, alive.
{
  const f = fight();
  f.run();
  f.me.lives = 1;
  f.boss.lives = 1;
  Object.assign(f.me, { y: H + 200, i: 0 });
  Object.assign(f.boss, { y: H + 200, i: 0 });
  f.run();
  assert.equal(f.last().camp.ph, 'death');
  assert.equal(f.me.lives, 1);
  assert.ok(f.me.y < H, 'back on the map');
  useMap(0);
}

// A boss high up never parks there: the way to you can start with a drop that lands far from the next hop.
{
  const f = fight();
  Object.assign(f.me, { x: 701, y: 345, vx: 0, vy: 0, g: true, i: 0 });
  Object.assign(f.boss, { x: 325, y: 195, vx: 0, vy: 0, g: true, i: 0 });
  // Any time in 8 s, because by the end it may have knocked you out and climbed back.
  let left = false;
  for (let t = 0; t < 30 * 8; t++) {
    f.run();
    left ||= f.boss.y > 200;
  }
  assert.ok(left, 'the boss comes down off its ledge');
  useMap(0);
}

// A boss really fights, and a whole round against it ends one way or the other, under the same rules as anyone.
{
  const f = fight();
  // Its cooldown, not a net in the air: thrown point blank, a net lands within the step it was thrown.
  let used = false;
  for (let t = 0; t < 30 * 240 && f.last()?.camp?.ph !== 'lost' && f.last()?.camp?.ph !== 'death'; t++) {
    f.run();
    used ||= f.boss.cd > 0;
  }
  assert.ok(used, 'the Trapper uses its skill');
  assert.ok(['lost', 'death'].includes(f.last().camp.ph), `the fight ended, ${f.last().camp.ph}`);
  useMap(0);
}

// ---------- Area 10's end (Nov 26, "The Last Plate"): his body on the middle slab, the film, the walk out through the gate ----------
{
  const hall = MAPS[STOPS[9].map].platforms;
  assert.deepEqual(hallSpot(hall), { x: W / 2, y: 420 }, 'layout A: the bottom slab');
  assert.deepEqual(hallSpot(GROVE_FORMS[1].filter(Boolean)), { x: W / 2, y: 345 }, 'layout B: the middle one (the lowest are out at the sides)');
  assert.deepEqual(hallSpot(GROVE_FORMS[2].filter(Boolean)), { x: W / 2, y: 420 }, 'layout C: the bottom slab');
  // The plate's piece: flush with every layout's slabs or under them, never across one at its height.
  for (const form of GROVE_FORMS) for (const p of form.filter(Boolean)) {
    if (p.y === HALL_PIECE.y) assert.ok(p.x + p.w <= HALL_PIECE.x, `the piece clears the slab at ${p.x},${p.y}`);
  }
  // In every layout the slab nearest it is a walk or a drop away.
  for (const form of GROVE_FORMS) {
    const near = form.filter((p) => p && p.y >= HALL_PIECE.y - 150).sort((a, b) => b.x + b.w - (a.x + a.w))[0];
    assert.ok(HALL_PIECE.x - (near.x + near.w) <= 40 && near.y <= HALL_PIECE.y, `from the slab at ${near.x},${near.y}`);
  }
  // The room: knocked out mid-shift, the shift finishes first; then the body, the absorb, the film, the walk, the end.
  let last = null;
  const room = createFight(STOPS[9], SNIPER, (m) => (last = m));
  room.send('{"s":1,"b":0}');
  room.send('{"go":1}');
  const me = room.game.players[0];
  const boss = room.game.players[1];
  const run = (n = 1) => { for (let i = 0; i < n; i++) room.tick(); };
  run();
  // Owned by nobody, so he isn't carried over the slabs and can fall mid-move.
  startShift(room.game, 99, 1);
  run(GROVE_WARN + 5);
  boss.lives = 1;
  Object.assign(boss, { x: 700, y: H + 200 });
  run();
  assert.equal(last.camp.ph, 'settle', 'the shift finishes');
  let w = 0;
  while (last.camp.ph === 'settle' && w++ < GROVE_END) run();
  assert.equal(last.camp.ph, 'death', 'then the body flies');
  assert.ok(room.game.grove.t >= GROVE_END, 'once every slab has locked');
  run(DEATH_STEPS + LIST_STEPS + 2);
  assert.equal(last.camp.ph, 'claim');
  assert.deepEqual([last.camp.x, last.camp.y], [W / 2, 345], 'onto the middle slab of layout B');
  Object.assign(me, { x: W / 2, y: 345, vx: 0, vy: 0, g: true, i: 0 });
  run(ABSORB_STEPS + 2);
  assert.equal(last.camp.ph, 'plate', 'no panel: the film plays');
  run(60);
  assert.equal(last.camp.ph, 'plate', 'and the room waits for it');
  room.send('{"opened":1}');
  run();
  // Nov 27 (Adrian): no walk out; the panel, then Area 11 in this hall. Nov 27, later: on Area 9's flat floor, which you rode down to.
  assert.equal(last.camp.ph, 'done', 'the film done, the fight is');
  assert.ok(me.y === HALL_FLAT.y && room.game.grove.floors.length === 1 && room.game.grove.floors[0] === HALL_FLAT, 'on the flat floor');
  useMap(0);
}
// Area 11 starts in Bourbon's hall on Area 9's flat floor and walks out through the gate into its cave (Nov 27, later, Adrian).
{
  const flat = SUNK_ROAD.platforms.filter((p) => p.hall);
  assert.ok(flat.length === 1 && flat[0].w === W && flat[0].y === HALL_FLAT.y, 'one flat floor, the hall wide');
  const room = createRoad(STOPS[10], BOURBON, () => {}, 'medium', SNIPER, []);
  const me = room.game.players[0];
  assert.ok(me.x === SK_HALL + W / 2 && Math.abs(me.y - 420) < 4, 'you start where his body lay');
  for (let t = 0; t < 400 && me.x < 100; t++) {
    room.send(JSON.stringify({ s: t + 1, b: KEY.RIGHT }));
    room.tick();
  }
  assert.ok(me.g && me.x >= 100 && me.y === 270, `through the gate and up the tunnel onto the cave's first floor (${Math.round(me.x)},${Math.round(me.y)})`);
}

// ---------- Area 7, The Sunken Steps: out of Bourbon's grove, up his wall, over his little ones, down into Rods' cave ----------
{
  // Nov 27: the rebuilt road (SUNK_ROAD) is checked after this block; these checks run on the old one, unhooked (SUNKEN_OLD).
  const road = SUNKEN_OLD;
  const grove = MAPS[STOPS[9].map];
  assert.equal(STOPS[9].hero, BOURBON);
  assert.equal(STOPS[10].road, SUNK_ROAD, 'Area 11 follows Bourbon: the rebuilt Sunken Steps');
  assert.equal(STOPS[10].as, BOURBON, 'played as Bourbon');
  assert.equal(STOPS[11].hero, ANGLER, 'and leads to Angler');
  // Nov 26: the fight is in Bourbon's Hall now and ends through its gate; Area 11 (to be rebuilt) opens past the old Grove, unseen.
  assert.equal(road.exit, undefined, 'no Grove gate drawn in the hall');
  assert.ok(road.platforms.some((f) => !f.off && f.y === road.start.y && road.start.x > f.x && road.start.x < f.x + f.w), 'you start on a floor');
  assert.ok(road.start.x > W && road.left > 900 && road.blocks[0] < road.start.x, 'past the Grove, which the camera never shows, walled off behind you');
  const floor = (o) => road.platforms.some((p) => !p.off && p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  for (const b of road.babies) assert.ok(floor(b), `the little one at ${b.x},${b.y} has a floor`);
  assert.ok(road.babies.length >= 20, `a lot of them: ${road.babies.length}`);

  // Every climb is out of reach for a plain jump, from the floor under it.
  usePlatforms(road.platforms);
  const ordered = road.platforms.filter((p) => !p.off).sort((a, b) => a.x - b.x);
  const climbs = ordered.filter((p) => p.climb);
  assert.equal(climbs.length, 3, 'three climbs');
  for (const c of climbs) {
    const under = ordered[ordered.indexOf(c) - 1];
    assert.ok(under.x + under.w > c.x + 60, `room to stand under the climb at ${c.x}`);
    for (const hero of [SNIPER, BOURBON]) assert.equal(hop(hero, under, c, road.platforms), null, `no plain jump reaches ${c.x},${c.y}`);
    const p = fresh(BOURBON, under, road.platforms);
    let best = Infinity;
    for (let second = 0; second < 30; second++) {
      Object.assign(p, { x: c.x + 20, y: under.y, vx: 0, vy: 0, g: true, j: 2 });
      for (let t = 0; t < 60; t++) {
        movePlayer(p, t === 0 || t === second ? KEY.JUMP : 0);
        best = Math.min(best, p.y);
      }
    }
    assert.ok(under.y - best < under.y - c.y, `${c.x}: even the best double jump stays under it`);
  }

  // A room on this road, with you standing wherever the check wants.
  const room = () => {
    let last = null;
    const made = createRoad({ kind: 'road', road }, BOURBON, (m) => (last = m));
    const me = made.game.players[0];
    let seq = 0;
    const run = (keys = 0) => {
      made.send(JSON.stringify({ s: ++seq, b: keys }));
      made.tick();
      return last;
    };
    return { made, me, run, last: () => last };
  };
  const baby = (snap, x) => snap.camp.bb.find((b) => Math.abs(b[0] - x) < 40);

  // Landing on one flattens it and bounces you.
  {
    const r = room();
    const b = road.babies[0];
    let snap = r.run();
    const at = baby(snap, b.x);
    Object.assign(r.me, { x: at[0], y: b.y - 90, vy: 4, g: false, i: 0 });
    let bounced = false;
    for (let t = 0; t < 12 && !bounced; t++) {
      snap = r.run();
      bounced = snap.camp.sq === 1;
    }
    assert.ok(bounced, 'flattened');
    assert.equal(baby(snap, b.x)[3], BABY_FLAT);
    assert.ok(r.me.vy < 0 && !r.me.g, 'and you bounce off it');
    assert.equal(r.me.j, 1, 'with your second jump back');
    // Walking past a flat one does nothing.
    Object.assign(r.me, { x: baby(snap, b.x)[0] - 30, y: b.y, vy: 0, vx: 0, g: true });
    for (let t = 0; t < 20; t++) r.run(KEY.RIGHT);
    assert.ok(r.me.vx > 0, 'a flat one is only scenery');
  }

  // Walking into one shoves you back.
  {
    const r = room();
    const b = road.babies[0];
    const snap = r.run();
    const at = baby(snap, b.x);
    Object.assign(r.me, { x: at[0] - 40, y: b.y, vy: 0, vx: 0, g: true, i: 0 });
    let pushed = false;
    for (let t = 0; t < 30 && !pushed; t++) pushed = r.run(KEY.RIGHT).x.some((f) => f.k === 'hit' && f.id === 0) && r.me.vx < 0;
    assert.ok(pushed, 'shoved back');
  }

  // A shot sends one flying into the water, gone for good.
  {
    const r = room();
    const b = road.babies[1];
    Object.assign(r.me, { x: b.x - 160, y: b.y, vy: 0, vx: 0, g: true, f: 1, i: 0 });
    let snap = r.run(KEY.SHOOT);
    for (let t = 0; t < 40 && baby(snap, b.x)?.[3] !== BABY_FLOWN; t++) snap = r.run();
    assert.equal(baby(snap, b.x)?.[3], BABY_FLOWN, 'knocked off');
    const left = snap.camp.bb.length;
    for (let t = 0; t < 60; t++) snap = r.run();
    assert.equal(snap.camp.bb.length, left - 1, 'and gone');
  }

  // They turn at a wall, and a boulder breaks on one.
  {
    const r = room();
    const b = road.babies[3];
    Object.assign(r.me, { x: b.x - 140, y: b.y, vy: 0, vx: 0, g: true, f: 1, i: 0, cd2: 0 });
    r.run(KEY.SKILL2);
    // The road's hidden walls (o -1) come first.
    const wall = r.made.game.walls.find((k) => k.o >= 0);
    assert.ok(wall, 'the wall goes up');
    let snap;
    for (let t = 0; t < 120; t++) snap = r.run();
    const same = snap.camp.bb.filter((k) => k[1] === b.y && k[0] > 1930 && k[0] < 2490);
    assert.equal(same.length, 3, 'all three on that floor');
    assert.ok(same.every((k) => k[0] > wall.x + 13), 'and none got through it');
    assert.ok(same.some((k) => k[2] === 1), 'one has turned back from it');

    const roller = road.rollers[0];
    const s = room();
    Object.assign(s.me, { x: roller.x - 420, y: roller.y, vy: 0, vx: 0, g: true, f: 1, i: 0, cd2: 0 });
    s.run(KEY.SKILL2);
    const w = s.made.game.walls.find((k) => k.o >= 0);
    const hp = w.hp;
    for (let t = 0; t < 240; t++) {
      snap = s.run();
      assert.ok(snap.camp.br.every((n) => n.x > w.x), 'no boulder gets past the wall');
    }
    assert.ok(w.hp < hp || !s.made.game.walls.includes(w), 'and each one costs it a little');
  }

  // A fall sends the little ones still standing home. Flat ones stay flat.
  {
    const r = room();
    const b = road.babies[0];
    let snap = r.run();
    Object.assign(r.me, { x: baby(snap, b.x)[0], y: b.y - 90, vy: 4, g: false, i: 0 });
    for (let t = 0; t < 12; t++) snap = r.run();
    Object.assign(r.me, { x: road.babies[1].x + 30, y: road.babies[1].y, g: true, vx: 0, vy: 0 });
    for (let t = 0; t < 40; t++) r.run();
    Object.assign(r.me, { y: H + 100, g: false });
    snap = r.run();
    assert.equal(baby(snap, b.x)[3], BABY_FLAT, 'still flat');
    assert.equal(snap.camp.bb.find((k) => k[1] === road.babies[1].y && Math.abs(k[0] - road.babies[1].x) < 60)?.[0], road.babies[1].x, 'back where it started');
  }

  // Rods' cave (Nov 6): cracked floors hold for a moment, then go. A fall puts them back.
  {
    const cracked = road.platforms.filter((p) => p.crumble);
    assert.ok(cracked.length >= 3, 'cracked floors in the cave');
    for (const c of cracked) {
      assert.ok(c.x >= road.caveFrom, `the cracked floor at ${c.x} is in the cave`);
      assert.ok(!road.checks.some((k) => k.y === c.y && k.x > c.x && k.x < c.x + c.w), 'no flag on a floor that goes');
      assert.ok(!road.babies.some((k) => k.y === c.y && k.x > c.x && k.x < c.x + c.w), 'no little one on one either');
    }
    const r = room();
    const c = cracked[0];
    Object.assign(r.me, { x: c.x + c.w / 2, y: c.y, vy: 0, vx: 0, g: true, i: 0 });
    let snap = r.run();
    assert.ok(snap.x.some((f) => f.k === 'crack'), 'it cracks as you land');
    for (let t = 1; t < CRUMBLE_STEPS - 1; t++) snap = r.run();
    assert.ok(r.me.g && r.me.y === c.y, 'and holds a moment');
    for (let t = 0; t < 3; t++) snap = r.run();
    assert.ok(snap.x.some((f) => f.k === 'crumble') || snap.camp.cr[0] < 0, 'then goes');
    for (let t = 0; t < 60 && snap.camp.fl === 0; t++) snap = r.run();
    assert.equal(snap.camp.fl, 1, 'you go with it, into the water: a fall');
    assert.equal(snap.camp.cr[0], 0, 'and the floor is back');
    assert.ok(r.made.game.floors.includes(c), 'solid again');
  }

  // The end looks like a path, and caves in under you at the goal.
  {
    assert.equal(road.drop, true);
    assert.equal(road.gate, null, 'no gate waiting at the end');
    const way = road.platforms.find((p) => p.way);
    assert.ok(way && road.goal.y === way.y && road.goal.x > way.x + 120 && road.goal.x < way.x + way.w - 60, 'the goal is the middle of the way down');
    const r = room();
    Object.assign(r.me, { x: road.goal.x - 60, y: road.goal.y, vy: 0, vx: 0, g: true, i: 0 });
    let snap;
    for (let t = 0; t < 30 && snap?.camp.ph !== 'drop'; t++) snap = r.run(KEY.RIGHT);
    assert.equal(snap.camp.ph, 'drop', 'it starts');
    const x = r.me.x;
    for (let t = 0; t < DROP_SHAKE - 2; t++) snap = r.run(KEY.RIGHT | KEY.JUMP);
    assert.ok(r.me.g && Math.abs(r.me.x - x) < 8, 'no keys while the floor shakes');
    for (let t = 0; t < 90 && snap.camp.ph !== 'goal'; t++) snap = r.run(KEY.RIGHT);
    assert.equal(snap.camp.ph, 'goal', 'you fall through, and that is the end of the road');
    assert.equal(snap.camp.fl, 0, 'which is not a fall');
  }

  // Nobody hops over the cave-in (Nov 7, Adrian did): the best jump, second jump and dash off the ledges before it still lands short, and on the way down jump and dash do nothing.
  {
    const way = road.platforms.find((p) => p.way);
    const before = road.platforms.filter((p) => p.x + p.w <= way.x && p.x + p.w > way.x - 400);
    for (const p of before) {
      for (let t2 = 2; t2 < 24; t2 += 2) {
        for (let t3 = 0; t3 < 30; t3 += 3) {
          const r = room();
          Object.assign(r.me, { x: p.x + p.w - 6, y: p.y, vy: 0, vx: 0, g: true, i: 0 });
          let snap;
          for (let t = 0; t < 150 && snap?.camp.ph !== 'drop' && snap?.camp.fl !== 1; t++) {
            snap = r.run(KEY.RIGHT | (t === 0 || t === t2 ? KEY.JUMP : 0) | (t === t3 ? KEY.DASH : 0));
          }
          if (snap.camp.fl === 1) continue;
          assert.equal(snap.camp.ph, 'drop', `off ${p.x},${p.y} with a second jump at ${t2} and a dash at ${t3}, you still walk into the cave-in`);
        }
      }
    }
    for (let x = way.x + 10; x < road.goal.x - 40; x += 37) {
      const r = room();
      Object.assign(r.me, { x, y: way.y, vy: 0, vx: 0, g: true, i: 0 });
      let snap;
      for (let t = 0; t < 150 && snap?.camp.ph !== 'drop'; t++) snap = r.run(KEY.RIGHT | (t % 2 ? 0 : KEY.JUMP | KEY.DASH));
      assert.equal(snap.camp.ph, 'drop', `hopping and dashing from ${x} on the way down still walks into the cave-in`);
    }
  }

  // Area 8 is waiting at the bottom: Rods in his grotto.
  {
    const fight = STOPS[11];
    assert.equal(fight.hero, ANGLER);
    const grotto = MAPS[fight.map].platforms;
    const on = ([x, y]) => grotto.some((p) => p.y === y && x > p.x && x < p.x + p.w);
    assert.ok(on(fight.start.you) && on(fight.start.boss), 'both face-off spots stand on a floor');
    // Dec 6 (Adrian: the door that popped up top right when he's beaten is outdated): no way out rises in his fight, nor on the road after.
    assert.equal(fight.exit, undefined, 'no door rises when he falls');
    assert.ok(fight.intro.length === 4 && fight.again.length && fight.last, 'a face-off, rematch lines and last words');
  }

  // The whole road, with every little one on it: run, jump the ones in the way, and raise the wall under each climb.
  {
    const hops = ordered.map((pl, i) => (i && !pl.climb ? hop(BOURBON, ordered[i - 1], pl, road.platforms) : null));
    const r = room();
    const me = r.me;
    let snap = r.run();
    let airborne = 0;
    let plan = null;
    let falls = 0;
    let walls = 0;
    let pause = 0;
    let t = 0;
    let press = 0;
    let up = null;
    for (; t < 30 * 600 && snap.camp.ph !== 'goal'; t++) {
      if (pause > 0) {
        pause--;
        snap = r.run();
        continue;
      }
      const at = ordered.findIndex((pl) => me.y === pl.y && me.x >= pl.x && me.x < pl.x + pl.w);
      const next = ordered[at + 1];
      const mine = r.made.game.walls.find((w) => w.o === 0 && Math.abs(w.x - me.x) < 90);
      const onWall = me.g && mine && me.y === mine.y - WALL_H;
      let keys = KEY.RIGHT;
      if (me.g) {
        airborne = 0;
        up = null;
      }
      // Too close to the edge to hop over one: the edge's own jump is coming.
      const spare = at >= 0 ? ordered[at].x + ordered[at].w - me.x : 0;
      const kid = spare > 110 && snap.camp.bb.find((b) => b[3] === 0 && b[1] === me.y && b[0] > me.x && b[0] - me.x < 64);
      const rock = snap.camp.br.find((b) => b.y === me.y && b.x > me.x && b.x - me.x < 70);
      if (onWall) {
        plan = 7;
        keys |= KEY.JUMP;
        airborne = 1;
      } else if (up) {
        // Straight up beside it, then over onto its top once clear of it.
        keys = me.y < up.y - WALL_H - 2 ? KEY.RIGHT : 0;
      } else if (me.g && next?.climb && me.x >= next.x + 14) {
        if (!mine) {
          // Stand still and raise it. A press needs a release first.
          keys = press++ % 2 ? 0 : KEY.SKILL2;
          if (keys) walls++;
        } else {
          keys = KEY.JUMP;
          up = mine;
        }
      } else if (me.g && at >= 0 && next && me.x >= ordered[at].x + ordered[at].w - 14) {
        plan = hops[at + 1];
        keys |= KEY.JUMP;
        airborne = 1;
      } else if (me.g && (kid || rock)) {
        plan = -1;
        keys |= KEY.JUMP;
        airborne = 1;
      } else if (airborne) {
        airborne++;
        if (plan >= 0 && airborne === plan + 3) keys |= KEY.JUMP;
      }
      snap = r.run(keys);
      if (snap.x.some((f) => f.k === 'fell' && f.id === 0)) {
        falls++;
        pause = (falls * 7) % 23;
      }
    }
    assert.equal(snap.camp.ph, 'goal', `reached the end of ${road.name}, stopped at ${me.x},${me.y} after ${falls} falls`);
    assert.equal(snap.camp.at, road.checks.length - 1, 'passed every flag');
    assert.ok(walls >= climbs.length, 'it took the wall to get there');
    console.log(`${road.name}: a bot using the wall crossed in ${Math.round(t / 30)} s with ${falls} falls, ${snap.camp.sq} little ones flattened`);
  }
  useMap(0);
}

// ---------- Area 11, The Sunken Steps rebuilt (Nov 27, mockup): the Mosscave, the drains, the hidden cave off the hatchery ----------
{
  const road = SUNK_ROAD;
  const hidden = HIDDEN_ROAD;
  assert.equal(STOPS[10].road.then, hidden, 'the hidden cave is its part 1');
  assert.equal(STOPS[10].as, BOURBON, 'his wall on L');
  assert.ok(road.end > 12620, `longer than Area 9: ${road.end}`);
  const flatOn = (r, o) => r.platforms.some((p) => !p.crumble && !p.ramp && p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  assert.ok(flatOn(road, road.start) && flatOn(hidden, hidden.start), 'both start on a floor');
  assert.ok(flatOn(road, road.back.start) && road.checks[road.back.at].x === 4060, 'out of the hole: on its lip, with the hatchery flag');
  for (const r of [road, hidden]) {
    for (const c of r.checks) assert.ok(flatOn(r, c), `${r.name}: the flag at ${c.x} is on a flat floor`);
    for (let i = 1; i < r.checks.length; i++) assert.ok(r.checks[i].x > r.checks[i - 1].x, `${r.name}: flags in order`);
    for (const b of r.babies) {
      if (!b.wade) assert.ok(flatOn(r, b), `${r.name}: the little one at ${b.x} has a floor`);
      else assert.ok(b.y === SK_WATER_Y && !r.platforms.some((p) => b.wade[1] > p.x && b.wade[0] < p.x + p.w && p.y > b.y - 60), `${r.name}: the one wading at ${b.x} is out on open water`);
    }
  }
  // Ramps meet the floors at their ends.
  for (const p of road.platforms.filter((q) => q.ramp)) {
    const next = road.platforms.find((o) => o !== p && o.x === p.x + p.w && !o.pocket);
    if (next) assert.equal(next.y, p.y + p.ramp, `the ramp at ${p.x} meets the floor at ${next.x}`);
  }
  // Every climb: the best double jump stays under it, and off his wall it's in reach.
  const peak = (r, x, y) => {
    let best = Infinity;
    for (let second = 0; second < 26; second++) {
      usePlatforms([...r.platforms, { x: x - 15, y, w: 30 }]);
      const p = fresh(BOURBON, { x: x - 15, y, w: 30 }, r.platforms);
      usePlatforms([...r.platforms, { x: x - 15, y, w: 30 }]);
      Object.assign(p, { x, y, vx: 0, vy: 0, g: true, j: 2 });
      for (let t = 0; t < 60; t++) {
        movePlayer(p, t === 0 || t === second ? KEY.JUMP : 0);
        best = Math.min(best, p.y);
      }
    }
    return best;
  };
  for (const [r, list] of [[road, SK_CLIMBS], [hidden, SK_HIDDEN_CLIMBS]]) {
    for (const [a, b] of list) {
      const under = r.platforms.find((p) => p.x === a);
      const top = r.platforms.find((p) => p.x === b);
      const x = Math.max(under.x + 12, Math.min(under.x + under.w - 12, top.x + 20));
      assert.ok(peak(r, x, under.y) > top.y + 4, `${r.name}: no plain jump reaches ${b},${top.y}`);
      assert.ok(peak(r, x, under.y - WALL_H) < top.y - 6, `${r.name}: off his wall it does (${b})`);
    }
  }
  usePlatforms(road.platforms);
  // Nov 27 (Adrian): nothing off the raised walkway reaches the dry deck, and the water after the hatchery is past any jump, dash and all
  // (a run-up, both jumps and the longer dash carry about 446): only the two little ones get you over.
  // Every timing of a run-up off `from`'s right end, both jumps and a dash, through the real movePlayer: does any land on `to`?
  const dashHop = (r, from, to) => {
    for (let second = 1; second < 30; second++)
      for (let dash = 0; dash < 45; dash++) {
        usePlatforms(r.platforms);
        const p = fresh(SNIPER, from, r.platforms);
        usePlatforms(r.platforms);
        Object.assign(p, { x: from.x + from.w - 1, y: from.y, vx: 6.5, vy: 0, g: true, j: 2, f: 1, dc: 0, ds: 0 });
        for (let t = 0; t < 120 && p.y < 600; t++) {
          movePlayer(p, KEY.RIGHT | (t === 0 || t === second ? KEY.JUMP : 0) | (t === dash ? KEY.DASH : 0));
          if (t > 1 && p.g) {
            if (p.y === to.y && p.x >= to.x && p.x <= to.x + to.w) return true;
            break;
          }
        }
      }
    return false;
  };
  {
    const raised = road.platforms.find((p) => p.x === 8220);
    const deck = road.platforms.find((p) => p.sk === 'deck');
    assert.ok(deck.x - (raised.x + raised.w) > 370 && hop(SNIPER, raised, deck, road.platforms) === null && !dashHop(road, raised, deck), 'the dry deck only by his wall');
    const hatch = road.platforms.find((p) => p.x === 4020);
    const far = road.platforms.find((p) => p.need);
    assert.ok(hop(SNIPER, hatch, far, road.platforms) === null && !dashHop(road, hatch, far), 'no jump over the water, dash and all');
    assert.equal(road.babies.filter((b) => b.wade).length, 4, 'four on the water');
    for (const b of road.babies.filter((k) => k.wade)) assert.ok(b.wade[0] - (hatch.x + hatch.w) < 30 && far.x - b.wade[1] < 30, 'each walks it bank to bank');
  }

  const roomOf = (r) => {
    let last = null;
    const made = createRoad({ kind: 'road', road: r }, BOURBON, (m) => (last = m));
    const me = made.game.players[0];
    let seq = 0;
    const run = (keys = 0) => {
      made.send(JSON.stringify({ s: ++seq, b: keys }));
      made.tick();
      return last;
    };
    return { made, me, run };
  };
  const stand = (r, x, y) => Object.assign(r.me, { x, y, vx: 0, vy: 0, g: true, i: 0 });

  // J on the hole's lip goes into the hidden cave; it's no spot from the hatchery floor under it.
  {
    const r = roomOf(road);
    stand(r, SK_HOLE.x, 420);
    assert.equal(r.run().camp.ho, 0, 'not from the floor below');
    stand(r, SK_HOLE.x, SK_HOLE.y);
    assert.equal(r.run().camp.ho, 1, 'on the lip');
    assert.equal(r.run(KEY.SHOOT).camp.ph, 'side', 'J goes in');
  }
  // The old smith: J opens the gear levels, and you're back on the road once it's closed.
  {
    const r = roomOf(road);
    stand(r, SK_SMITH.x, SK_SMITH.y);
    r.run();
    assert.equal(r.run(KEY.SHOOT).camp.ph, 'forge', 'J at the smith');
    r.made.send('{"forged":1}');
    r.made.tick();
    assert.equal(r.run().camp.ph, 'road', 'and back');
  }
  // A boulder rolls down the run's floors at you; his wall stops it.
  {
    const r = roomOf(road);
    const ramp = road.platforms.find((p) => p.x === 2900);
    stand(r, 3000, rampY(ramp, 3000));
    let low = Infinity;
    let hit = false;
    for (let t = 0; t < 420; t++) {
      const snap = r.run();
      for (const [x] of snap.camp.sk.r) low = Math.min(low, x);
      hit ||= snap.x.some((f) => f.k === 'hit' && f.id === 0);
      if (r.me.x < 2950) stand(r, 3000, rampY(ramp, 3000));
    }
    assert.ok(low < 3300 && hit, `it rolled down to you (${low}) and knocked you`);
    const s = roomOf(road);
    stand(s, 3000, rampY(ramp, 3000));
    s.me.cd2 = 0;
    s.run(KEY.SKILL2);
    const w = s.made.game.walls.find((k) => k.o >= 0);
    assert.ok(w, 'the wall goes up');
    let broke = 0;
    for (let t = 0; t < 420 && s.made.game.walls.includes(w); t++) {
      const hp = w.hp;
      const snap = s.run();
      if (w.hp < hp) broke++;
      assert.ok(snap.camp.sk.r.every(([x]) => x > w.x), 'none gets past it while it stands');
    }
    assert.ok(broke > 0, 'and it broke at least one');
  }
  // The statue's head: it sits on the statue's shoulders, cracks off once you're past, drops onto the floor, rolls after you, and ends
  // in the gap as a bridge (Nov 29: from above, not off its plinth).
  {
    const r = roomOf(road);
    let snap = r.run();
    assert.ok(snap.camp.sk.h[1] === SK_HEAD.perch && snap.camp.sk.h[3] === 0, 'up on the statue');
    const slope = road.platforms.find((p) => p.x === 5760);
    stand(r, 5800, rampY(slope, 5800));
    snap = r.run();
    assert.equal(snap.camp.sk.h[3], 4, 'it cracks off');
    for (let t = 0; t < 60 && snap.camp.sk.h[1] < SK_HEAD.y; t++) snap = r.run();
    assert.ok(snap.camp.sk.h[3] === 1 && snap.camp.sk.h[1] === SK_HEAD.y, 'and drops onto the floor');
    stand(r, 6700, 420);
    for (let t = 0; t < 240 && snap.camp.sk.h[3] !== 2; t++) snap = r.run();
    assert.equal(snap.camp.sk.h[3], 2, 'it lands in the gap');
    const bridge = r.made.game.floors.find((p) => p.bridge);
    assert.ok(bridge && bridge.y === 420 && bridge.x > SK_HEAD.gap[0] - 20 && bridge.x + bridge.w < SK_HEAD.gap[1] + 20, 'a bridge over it');
  }
  // His wall stops the head dead while it stands (Nov 29, Adrian).
  {
    const r = roomOf(road);
    const slope = road.platforms.find((p) => p.x === 5760);
    stand(r, 5800, rampY(slope, 5800));
    let snap = r.run();
    stand(r, 5900, rampY(slope, 5900));
    Object.assign(r.me, { f: -1, cd2: 0 });
    snap = r.run(KEY.SKILL2);
    const w = r.made.game.walls.find((k) => k.o >= 0);
    assert.ok(w && w.x < 5900, 'the wall goes up behind you');
    stand(r, 6000, rampY(road.platforms.find((p) => p.x === 5980), 6000));
    for (let t = 0; t < 120 && r.made.game.walls.includes(w); t++) {
      snap = r.run();
      assert.ok(snap.camp.sk.h[0] < w.x, 'it never gets past the wall');
    }
    assert.equal(snap.camp.sk.h[4], 1, 'it stops against it');
  }
  // The surge knocks you on the low walkway; up on the dry one it never reaches you.
  {
    const r = roomOf(road);
    stand(r, 9200, 420);
    let knocked = false;
    for (let t = 0; t < SK_SURGE.every * 2 && !knocked; t++) {
      knocked = r.run().x.some((f) => f.k === 'hit' && f.id === 0);
      if (!knocked && r.me.g) stand(r, 9200, 420);
    }
    assert.ok(knocked, 'the wave hits you down there');
    // Each of the pair hits on its own (Nov 29, Adrian: pushed twice).
    {
      const q = roomOf(road);
      let hits = 0;
      for (let t = 0; t < SK_SURGE.every && hits < 2; t++) {
        if (q.run().x.some((f) => f.k === 'hit' && f.id === 0)) hits++;
        stand(q, 8760, 420);
      }
      assert.equal(hits, 2, 'two waves, two pushes');
    }
    // Thrown into the far walkway's face, it kills you.
    {
      const q = roomOf(road);
      let fell = false;
      for (let t = 0; t < SK_SURGE.every * 2 && !fell; t++) {
        if (q.me.g && q.me.x < 9500) stand(q, 9540, 420);
        fell = q.run().camp.fl > 0;
      }
      assert.ok(fell, 'slammed into the wall');
    }
    const s = roomOf(road);
    stand(s, 9200, 220);
    for (let t = 0; t < SK_SURGE.every * 2; t++) assert.ok(!s.run().x.some((f) => f.k === 'hit' && f.id === 0), 'dry up top');
  }
  // Nov 27 (Adrian): the flue fills once you drop into its sump; stand still and it takes you, and the fall drains it.
  {
    const r = roomOf(road);
    stand(r, 10780, 420);
    let snap = r.run();
    assert.ok(snap.camp.sk.w !== undefined, 'it starts filling');
    for (let t = 0; t < 400 && snap.camp.fl === 0; t++) {
      snap = r.run();
      if (snap.camp.fl === 0) stand(r, 10780, 420);
    }
    assert.equal(snap.camp.fl, 1, 'stand in the sump and it takes you');
    assert.equal(r.run().camp.sk.w, undefined, 'and the fall drains it');
    const s = roomOf(road);
    stand(s, 10780, 420);
    s.run();
    stand(s, 11400, 70);
    for (let t = 0; t < 400; t++) snap = s.run();
    assert.ok(snap.camp.fl === 0 && snap.camp.sk.w === SK_FLUE.top, 'up top it never reaches you');
    // Nov 29 (Adrian): it stops just under the 345 floors, and runs on to the end: on any of them you're safe.
    for (const [x, y] of [[11080, 345], [11800, 345], [13100, 345]]) {
      const q = roomOf(road);
      stand(q, x, y);
      for (let t = 0; t < 300; t++) {
        snap = q.run();
        stand(q, x, y);
      }
      assert.ok(snap.camp.fl === 0 && snap.camp.sk.w === SK_FLUE.top && SK_FLUE.top > 345, `dry at ${x}`);
    }
  }
  // A floating stone gives a little under you when you land and carries you with it, then rests where it was (Nov 29, Adrian).
  {
    const r = roomOf(road);
    const st = road.platforms.find((p) => p.dip);
    Object.assign(r.me, { x: st.x + st.w / 2, y: st.y - 30, vy: 4, vx: 0, g: false, i: 0 });
    let deep = 0;
    let carried = true;
    for (let t = 0; t < 30; t++) {
      const snap = r.run();
      const d = snap.camp.dq?.find((q) => q[0] === st.x)?.[1] ?? 0;
      deep = Math.max(deep, d);
      if (r.me.g && d && r.me.y !== st.y + d) carried = false;
    }
    assert.ok(deep >= 2 && deep <= 6 && carried, `it dipped ${deep} and you rode it`);
  }
  // On the water a little one holds one step, sinks, and another comes up in its place.
  {
    const r = roomOf(hidden);
    const b = hidden.babies[0];
    let snap = r.run();
    const at = snap.camp.bb.find((k) => Math.abs(k[0] - b.x) < 40);
    Object.assign(r.me, { x: at[0], y: b.y - 90, vy: 4, g: false, i: 0 });
    for (let t = 0; t < 14 && snap.camp.sq === 0; t++) snap = r.run();
    assert.equal(snap.camp.sq, 1, 'stepped on');
    assert.ok(r.me.vy < 0, 'and it bounced you');
    stand(r, 1000, 420);
    snap = r.run();
    assert.equal(snap.camp.bb[0][3], BABY_FLAT, 'gone under');
    for (let t = 0; t < SK_RESPAWN + 2; t++) snap = r.run();
    assert.equal(snap.camp.bb[0][3], 0, 'and back');
  }
  // Under the water is a fall.
  {
    const r = roomOf(road);
    stand(r, 4800, 420);
    Object.assign(r.me, { y: SK_WATER_Y + 30, g: false, vy: 2 });
    assert.equal(r.run().camp.fl, 1, 'in the water is a fall');
  }
  // The way back out of the hidden cave starts on the lip with the hatchery's flag already yours.
  {
    let last = null;
    const made = createRoad({ kind: 'road', road: { ...road, start: road.back.start, startAt: road.back.at } }, BOURBON, (m) => (last = m));
    made.send(JSON.stringify({ s: 1, b: 0 }));
    made.tick();
    assert.equal(last.camp.at, road.back.at, 'the flag is yours');
    assert.ok(Math.abs(made.game.players[0].x - SK_HOLE.x) < 2, 'on the lip');
  }
  // The end is the same cave-in.
  {
    assert.ok(road.drop && road.goal.y === road.platforms.find((p) => p.way).y, 'the way down caves in');
    const r = roomOf(road);
    stand(r, road.goal.x - 60, road.goal.y);
    let snap;
    for (let t = 0; t < 30 && snap?.camp.ph !== 'drop'; t++) snap = r.run(KEY.RIGHT);
    assert.equal(snap.camp.ph, 'drop', 'it starts');
    for (let t = 0; t < 120 && snap.camp.ph !== 'goal'; t++) snap = r.run(KEY.RIGHT);
    assert.equal(snap.camp.ph, 'goal', 'and drops you into Rods’ grotto');
  }
  // Nov 27, the hidden cave past the water: the beat hall, the falling one, the big ones (sunkmap.js HIDDEN_SUNK).
  {
    const hs = hidden.sunk;
    const at = (x, y) => hidden.platforms.find((p) => p.x === x && p.y === y);
    const lip = at(4560, 220);
    usePlatforms(hidden.platforms);
    assert.ok(lip.need, 'the lip is reached over a falling one');
    for (const from of [at(3780, 220), at(4060, 320), at(4240, 420)]) assert.equal(hop(SNIPER, from, lip, hidden.platforms), null, `no jump reaches the lip from ${from.x}`);
    for (const [a, b] of [[at(3540, 220), at(3780, 220)], [at(3780, 220), at(4060, 320)], [at(4060, 320), at(4240, 420)], [lip, at(4860, 220)], [at(4860, 220), at(5600, 145)], [at(5600, 145), at(5960, 220)]]) assert.ok(hop(SNIPER, a, b, hidden.platforms) !== null, `hidden cave: hop to ${b.x}`);
    usePlatforms(road.platforms);
    // His wall crumbles on the shale, and stands off it.
    {
      const r = roomOf(hidden);
      stand(r, 4300, 420);
      r.me.cd2 = 0;
      r.run(KEY.SKILL2);
      r.run();
      assert.ok(!r.made.game.walls.some((w) => w.o >= 0), 'no wall stands on the shale');
      stand(r, 2860, 220);
      r.me.cd2 = 0;
      r.run(KEY.SKILL2);
      r.run();
      assert.ok(r.made.game.walls.some((w) => w.o >= 0), 'off it, it does');
    }
    // A little one drops from the crack; land on it in the air, and its bounce and your second jump put you on the lip.
    {
      const r = roomOf(hidden);
      let b;
      for (let t = 0; t < 200 && !b; t++) {
        stand(r, 4300, 420);
        b = r.run().camp.bb.find((k) => k[0] === hs.fall.x && k[3] === 0 && k[1] - 24 >= 330 && k[1] - 24 < 334);
      }
      assert.ok(b, 'one comes down the crack');
      Object.assign(r.me, { x: hs.fall.x, y: b[1] - 24 - 6, vx: 0, vy: 6, g: false, j: 0, i: 0, f: 1 });
      let snap = r.run(KEY.JUMP | KEY.RIGHT);
      assert.ok(snap.camp.bb.some((k) => k[0] === hs.fall.x && k[3] === BABY_FLAT) && r.me.vy < 0, 'landed on it in the air');
      let second = false;
      for (let t = 0; t < 80 && !r.me.g; t++) {
        const now = !second && r.me.vy >= 0;
        second ||= now;
        r.run(KEY.RIGHT | (now ? KEY.JUMP : 0));
      }
      assert.ok(r.me.y === 220 && r.me.x > lip.x, `up on the lip (${Math.round(r.me.x)}, ${r.me.y})`);
    }
    // The beat hall: a stone from the roof throws you back.
    {
      const r = roomOf(hidden);
      const [x] = hs.drops.holes[1];
      let hit = false;
      for (let t = 0; t < hs.drops.every + 30 && !hit; t++) {
        stand(r, x + 20, 220);
        hit = r.run().x.some((f) => f.k === 'hit' && f.id === 0) && r.me.vx < 0;
      }
      assert.ok(hit, 'a stone from the roof throws you back');
    }
    // Under the low roof a jump stops above the small ones and under the big ones; a big one flattens you unless you're dashing, and it
    // goes through his wall.
    {
      const r = roomOf(hidden);
      stand(r, 5100, 220);
      let top = 220;
      for (let t = 0; t < 30; t++) {
        r.run(t === 0 || t === 8 ? KEY.JUMP : 0);
        top = Math.min(top, r.me.y);
      }
      assert.ok(220 - top > 28 && 220 - top <= 52, `the roof stops a jump at ${220 - top}`);
      let crushed = false;
      for (let t = 0; t < 400 && !crushed; t++) {
        stand(r, 5100, 220);
        const snap = r.run();
        crushed = snap.camp.fl > 0 && snap.x.some((f) => f.k === 'hitbig');
      }
      assert.ok(crushed, 'a big one flattens you');
      const d = roomOf(hidden);
      for (let t = 0; t < 400; t++) {
        stand(d, 5100, 220);
        d.me.i = 5;
        d.run();
      }
      assert.equal(d.run().camp.fl, 0, 'dashing, they pass through you');
      const w = roomOf(hidden);
      stand(w, 5300, 220);
      Object.assign(w.me, { f: 1, cd2: 0 });
      w.run(KEY.SKILL2);
      const wall = w.made.game.walls.find((k) => k.o >= 0);
      assert.ok(wall, 'his wall goes up under the roof');
      let past = false;
      for (let t = 0; t < 300 && !past; t++) {
        stand(w, 5240, 220);
        past = w.run().camp.sk.r.some(([x, , , R]) => R === 22 && x < wall.x - 30);
      }
      assert.ok(past && !w.made.game.walls.includes(wall), 'a big one goes through his wall');
    }
  }
  useMap(0);
}

// ---------- Area 9, The Cage: caught walking out, the cell, then the jailbreak with William's dogs ----------
{
  const stop = STOPS[12];
  const road = stop.road;
  assert.equal(stop.as, ANGLER, 'you walk out of the grotto as Rods');
  assert.equal(road.arena, STOPS[11].map, 'it starts in his grotto');
  assert.equal(road.exit, undefined, 'and no door on the road out of his fight');
  const gun = KEY.SHOOT | KEY.SKILL | KEY.SKILL2;
  assert.equal(lockedKeys(road, 3000, { ph: 'road' }) & gun, gun, 'no gun and no skill in either slot after the cage');
  assert.equal(lockedKeys(road, 3000, { ph: 'road' }) & (KEY.JUMP | KEY.DASH), 0, 'but jump and dash');
  assert.equal(lockedKeys(road, 600, { ph: 'walk' }) & gun, 0, 'everything on the walk out (Adrian, Nov 8)');
  assert.equal(lockedKeys(road, road.capture.x - 100, { ph: 'walk' }) & gun, 0, 'the drains too: the pump hall can’t be jumped past (Nov 29)');
  assert.equal(lockedKeys(road, 8000, { ph: 'road', lt: 1 }) & gun, 0, 'and everything back after the chest');
  // Dec 8 (Adrian's Kennel Block talk, picked line by line, docs/kennel.md): who speaks, in order, the boom, and his last line in play.
  // Dec 9 (Adrian): Shade out, Otto and Calli in.
  // Dec 12 (Adrian): Otto silent, Calli alone first, Mae out of the ceiling; the beats sit where cage.js's `N` expects them.
  assert.deepEqual(road.talk.filter((l) => l.who).map((l) => l.who), ['Kalpe', 'The Boss', 'Kalpe', 'William', 'Kalpe', 'The Boss', 'William', 'Calli', 'Kalpe', 'Calli', 'Kalpe', 'Calli', 'Mae', 'Calli', 'Mae', 'Mae', 'Mae', 'Kalpe', 'Kalpe', 'Speaker', 'Speaker', 'Calli', 'Mae', 'Calli', 'Mae', 'Kalpe', 'William', 'The Boss', 'The Boss'], 'the talk, in order (Dec 12)');
  assert.ok(!road.talk.some((l) => l.who === 'Otto'), 'Otto says nothing');
  assert.deepEqual(['walk', 'fall', 'laugh', 'boom', 'gone'].map((d) => road.talk.findIndex((l) => l.do === d)), [0, 13, 19, 22, 31], 'the beats where cage.js stages them');
  assert.equal(road.talk.length, 36, 'as many places as cage.js ORDER names');
  assert.ok(road.talk[1].text === 'For the last time, what is the code to the case!' && road.talk[12].text === 'Oh, wait.' && road.swingTip === 'Swing into the tank, kid.', 'his lines as he gave them');
  assert.equal(road.bossBye, 'Go on, kid, I never saw you.', 'and The Boss’s last, in play');
  // Every hop of the walk out and of the jailbreak is a real jump: Rods for the walk out, the Sniper after.
  // The run from the cage (`ck`) is clockrun.js's to check, as the generic road check above leaves it.
  const route = road.platforms.filter((p) => !p.off && !p.ck).sort((a, b) => a.x - b.x);
  for (let i = 0; i + 1 < route.length; i++) {
    const [a, b] = [route[i], route[i + 1]];
    if (b.x - (a.x + a.w) > 400) continue;
    assert.notEqual(hop(a.x < road.capture.x ? ANGLER : SNIPER, a, b, road.platforms), null, `hop ${a.x},${a.y} to ${b.x},${b.y}`);
  }

  let snap;
  const make = () => {
    const r = createRoad(stop, stop.as, (m) => (snap = m));
    let s = 0;
    r.run = (b) => {
      r.send(JSON.stringify({ s: ++s, b }));
      r.tick();
      return snap;
    };
    return r;
  };
  const me = () => snap.p[0];
  const floorAt = (x, y) => road.platforms.some((p) => p.y === y && x > p.x && x < p.x + p.w);
  // Runs right, jumps every edge and any dog in front of it, dashes through one that's close.
  let held = 0;
  const step9 = (r) => {
    const p = me();
    let k = KEY.RIGHT;
    const near = (snap.camp.dg ?? []).filter((d) => d[4] === 0 && d[0] > p.x - 10 && d[0] - p.x < 110 && Math.abs(d[1] - p.y) < 40);
    if (p.g && (!floorAt(p.x + 30, p.y) || near.length)) k |= KEY.JUMP;
    if (!p.g && p.vy > 0 && p.j > 0) k |= KEY.JUMP;
    if (near.some((d) => d[0] - p.x < 45) && p.dc === 0) k |= KEY.DASH;
    if (k & KEY.JUMP && held) k &= ~KEY.JUMP;
    held = k & KEY.JUMP;
    r.run(k);
  };
  const bot = (r, until, steps) => {
    for (let t = 0; t < steps && !until(); t++) step9(r);
  };
  const caughtNow = () => snap.x.some((f) => f.k === 'caught');
  // Nov 29: the drains are long (browser-tests/hunt-run.mjs plays them), so straight to the pump hall.
  const toHall = (r) => {
    r.send(JSON.stringify({ tp: [road.capture.at - 60, road.capture.y] }));
    r.run(0);
    r.run(0);
  };
  const toCell = (r) => {
    r.run(0);
    toHall(r);
    bot(r, () => snap.camp.ph === 'caught', 900);
    r.send('{"cell":1}');
    r.run(0);
  };

  const r = make();
  r.run(0);
  assert.equal(snap.camp.ph, 'walk');
  toHall(r);
  bot(r, () => snap.camp.ph === 'caught', 900);
  assert.equal(snap.camp.ph, 'caught', 'the cage drops on you on the way out');
  assert.ok(Math.abs(me().x - road.capture.at) < 20, 'where it was set (the trap takes you 300 short; the film walks you on)');
  r.run(KEY.RIGHT);
  const stuck = me().x;
  for (let i = 0; i < 30; i++) r.run(KEY.RIGHT | KEY.JUMP);
  assert.equal(Math.round(me().x), Math.round(stuck), 'no keys reach you in the cage');
  r.send('{"cell":1}');
  r.run(0);
  r.run(0);
  assert.equal(snap.camp.ph, 'cell');
  assert.deepEqual([me().x, me().y, me().hero], [road.cell.x, road.cell.y, SNIPER], 'moved to the workshop, stripped back to yourself');
  r.send('{"free":1}');
  r.run(0);
  assert.equal(snap.camp.ph, 'road');
  assert.deepEqual([me().x, snap.camp.at], [road.free.x, 0], 'out of the cage, at the first flag');
  // Dec 3 (Adrian): Greg is on your right as you come out, and comes after you.
  {
    const greg = () => snap.camp.dg.find((d) => d[9] === -1);
    assert.ok(greg() && greg()[0] > road.free.x + 200, 'Greg is on your right');
    const gx = greg()[0];
    for (let i = 0; i < 50; i++) r.run(0);
    assert.ok(greg()[0] < gx - 60, 'and coming at you');
  }

  // ---------- From the cage on (Dec 1, sixth build: "The Old Station"; clockmap.js / clockrun.js) ----------
  const K = await import('./site/clockmap.js');
  const { roomTop } = await import('./site/garagerun.js');
  const { topAt } = await import('./site/clockrun.js');
  usePlatforms(road.platforms);
  const ALL = [...K.FLOORS, ...K.STATION_FLOORS];
  const onFloor = (x, y) => ALL.some((p) => x > p.x && x < p.x + p.w && Math.abs(topAt(p, x) - y) < 1);
  {
    // Every flag on a floor, in route order; the second in room 4 (Adrian); no soldier level with a flag within 720.
    for (const c of K.CHECKS) assert.ok(onFloor(c.x, c.y), `the flag at ${c.x - K.O},${c.y} stands on a floor`);
    for (let i = 1; i < K.CHECKS.length; i++) assert.ok(K.prog(K.CHECKS[i].x, K.CHECKS[i].y) > K.prog(K.CHECKS[i - 1].x, K.CHECKS[i - 1].y), `flag ${i} comes after flag ${i - 1}`);
    const hall = K.STATION.find((r) => r.k === 'hall');
    assert.ok(K.CHECKS[1].x > hall.x0 && K.CHECKS[1].x < hall.x1 && K.CHECKS[1].y === hall.y, 'the last flag is in room 4');
    const men = [K.SLAM.x - 400, K.SLAM.x - 830].map((x) => ({ x, y: K.TOP }));
    for (const c of K.CHECKS) for (const m of [...men, { x: K.ROCKET.x, y: K.ROCKET.y }]) assert.ok(Math.abs(m.x - c.x) >= 720 || Math.abs(m.y - c.y) > 50, `the man at ${m.x - K.O} isn't level with the flag at ${c.x - K.O}`);
    // Rooms at least the cell's height (Adrian, Nov 30); the steps no steeper than 1 in 1; what you jump onto within one jump (about 88).
    for (const r of K.STATION) assert.ok(r.h >= 280, `${r.k} is at least the cell's height (${r.h})`);
    for (const f of K.STATION_FLOORS.filter((q) => q.ramp)) assert.ok(Math.abs(f.ramp) <= f.w, 'the steps are a walk');
    for (const f of K.STATION_FLOORS.filter((q) => ['wick', 'bunk', 'bench', 'table'].includes(q.kind))) {
      const under = f.kind === 'table' ? K.HALL : K.TOP;
      assert.ok(under - f.y > 0 && under - f.y <= 75, `the ${f.kind} is one jump up (${under - f.y})`);
    }
    // Every room floor to the next touches it (no gap anywhere along the top).
    // (The armoury across the shaft is drawn, never reached: the film takes you from the hole.)
    const run = ALL.filter((q) => !['wick', 'bunk', 'bench', 'table', 'arms'].includes(q.kind)).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < run.length; i++) assert.ok(Math.abs(run[i + 1].x - (run[i].x + run[i].w)) < 1, `the floor at ${run[i].x - K.O} meets the next`);
    // The train: one height, every gap one easy jump (one jump carries about 135), the tunnel tall enough for a double jump (156) and you.
    assert.ok(K.TRAIN.gap <= 90, 'the gaps between cars are a hop');
    assert.ok(K.ROOF - K.CEIL >= 156 + 36, 'room for a double jump under the tunnel roof');
    assert.ok(K.ROOF - K.SILL > 60 && K.ROOF - K.SILL <= 88, 'the window sill: a jump at its top, easier with two or a dash');
    // Dec 9: the consist (coaches, then freight, then the engine); the window comes once you're on the front cars, before the engine's nose.
    assert.equal(K.CONSIST.length, K.TRAIN.n, 'a kind for every car');
    assert.equal(K.CONSIST.at(-1), 'engine', 'the engine at the front');
    assert.ok(K.CONSIST.slice(0, K.COACHES).every((c) => c === 'coach'), 'coaches behind, the ones you land on');
    for (const c of K.CONSIST) assert.ok(K.CAR_TOPS[c] || c === 'coach', `${c} has its tops`);
    assert.ok(K.FRONT_K < K.TRAIN.n - 1 && K.FRONT_K > K.ONCOMING.k && K.ONCOMING.k > K.LOOSE.k, 'loose car, the oncoming train, then the window at the front');
    assert.ok(K.WINDOW.after / 30 >= 25 && K.WINDOW.after / 30 <= 40, 'about 30 s at most (Adrian)');
    for (const h of K.HATCHES) {
      const u = (h.x - K.TRAIN.x0) % K.PITCH;
      assert.ok(u > 40 && u < K.TRAIN.car - 40, `the hatch at ${h.x - K.O} is on a car, clear of its ends`);
    }
  }

  const p0 = (rr) => rr.game.players[0];
  const put = (rr, x, y, g = true) => Object.assign(p0(rr), { x, y, vx: 0, vy: 0, g, j: 2, zp: 0, i: 0 });
  const at = (x, y, g = true) => {
    const rr = make();
    rr.run(0);
    Object.assign(p0(rr), { x: road.capture.x, y: road.capture.y, g: true });
    rr.run(0);
    assert.equal(snap.camp.ph, 'caught');
    rr.send('{"cell":1}');
    rr.send('{"free":1}');
    rr.run(0);
    if (x !== undefined) put(rr, x, y, g);
    return rr;
  };
  const until = (rr, keys, done, steps) => {
    for (let i = 0; i < steps; i++) {
      rr.run(typeof keys === 'function' ? keys(i) : keys);
      if (done()) return i;
    }
    return -1;
  };
  {
    // Out of the cage: Greg is on your right and the alarm goes up; standing by the waiting room's guard, he comes and cuts, and you're
    // only knocked (Dec 7: katanas, no rounds).
    const rr = at();
    rr.run(0);
    assert.ok(snap.camp.dg.some((d) => d[9] === -1 && d[0] > K.FREE.x), 'Greg is on your right');
    assert.equal(snap.camp.ck.al, 1, 'the alarm is up');
    put(rr, K.SLAM.x - 830 + 300, K.TOP);
    let caught = false;
    assert.ok(until(rr, 0, () => ((caught ||= caughtNow()), snap.x.some((f) => f.k === 'swish' && f.id === -1)), 240) >= 0, 'the guard cuts at you when you stand');
    assert.ok(!caught, 'not back at the flag');
  }
  // Dec 13: a Garage hook on the real road, where you're unarmed and J is taken from the game: J, W, Down and dash still let go.
  for (const key of [KEY.SHOOT, KEY.JUMP, KEY.DOWN, KEY.DASH]) {
    const rr = at();
    rr.send('{"garage":1}');
    rr.run(0);
    const [x, top, L] = K.GARAGE_HOOKS[1];
    put(rr, snap.camp.ck.rn[3] + K.MOUTH + x, K.SILL + top + L + 46, false);
    until(rr, 0, () => snap.camp.ck.gr.o === 1, 5);
    assert.ok(snap.camp.ck.gr.o === 1 && p0(rr).ro === 2, 'on the hook by touch');
    rr.run(0);
    rr.run(key);
    assert.ok(snap.camp.ck.gr.o === -1 && !p0(rr).ro, `key ${key} lets go on the road`);
  }
  // Dec 18 (Adrian: slower, three only, wider, "so I perfectly swing from one to the other"): off the stair's head, one press at the front
  // of each swing takes you hook to hook, never faster than 14 a step (it was 25), and the forklift never has you.
  assert.equal(K.GARAGE_HOOKS.length, 3, 'three hooks');
  assert.ok(K.GARAGE_HOOKS.every(([x], i) => !i || x - K.GARAGE_HOOKS[i - 1][0] >= 560), 'wide gaps');
  for (const off of [KEY.SHOOT, KEY.JUMP]) {
    const rr = at();
    rr.send('{"garage":1}');
    rr.run(0);
    const px = snap.camp.ck.rn[3] + K.MOUTH;
    const gr = () => snap.camp.ck.gr;
    put(rr, px + K.BAY.office[0] + 60, K.SILL + K.BAY.landing, true);
    const seen = [];
    let was = [p0(rr).x, p0(rr).y, -1];
    let top = 0;
    for (let i = 0; i < 400 && !(seen.length === 3 && p0(rr).g); i++) {
      const o = gr().o;
      const th = o < 0 ? 0 : gr().hk.th[o];
      if (o >= 0 && seen.at(-1) !== o) seen.push(o);
      const { x, y, g, vy } = p0(rr);
      if (o >= 0 && was[2] === o) top = Math.max(top, Math.hypot(x - was[0], y - was[1]));
      // At the front of the swing: past 0.6 rad. On the stair's head: a jump at its edge, the second as you fall.
      const go = o >= 0 ? (th > 600 ? off : 0) : !seen.length && (g ? x > px + K.BAY.office[1] - 15 : vy > 0) ? KEY.JUMP : 0;
      was = [x, y, o];
      rr.run(KEY.RIGHT | go);
      assert.ok(!gr().dn, 'nothing has you on the way');
    }
    assert.deepEqual(seen, [0, 1, 2], `key ${off}: hook to hook to hook (${seen})`);
    assert.ok(top < 14, `slow enough (${top.toFixed(1)} a step)`);
    assert.ok(p0(rr).g && p0(rr).x > px + 2900 && p0(rr).x < px + K.BAY.dock.x0, `and down short of the dock (${Math.round(p0(rr).x - px)})`);
  }

  // The rules on their own (clockrun.js), on a copy of the floors, with a body that only stands where it's put.
  const { createClock, AIM_STEPS, FIRE_EVERY, UP_STEPS, OUT_STEPS } = await import('./site/clockrun.js');
  const unit = (x, y, fx = x, fy = y) => {
    const game = { fx: [], walls: [], bullets: [], players: [], nextId: 1 };
    const me = { x, y, g: true, vx: 0, vy: 0, i: 0, zp: 0, j: 0, f: 1 };
    const floors = road.platforms.filter((p) => p.ck).map((p) => ({ ...p }));
    let k = 0;
    const c = createClock({ game, me, floors, keys: () => k });
    c.reset({ x: fx, y: fy });
    const steps = (n, keys = 0) => {
      let did = null;
      for (let i = 0; i < n && !did; i++) {
        k = typeof keys === 'function' ? keys(i) : keys;
        // As the road does each step (Dec 10: the Garage's hooks catch on it).
        c.keys(k);
        c.before();
        did = c.after();
      }
      return did;
    };
    const fxs = (kind) => game.fx.filter((f) => f.k === kind);
    return { c, game, me, floors, steps, fxs, S: () => c.state() };
  };
  // Dec 12 (Adrian: Greg, the pack and the katanas stopped at the head of the hall's stair): back at the hall's flag, out on its floor,
  // they come down the stair after you and have you.
  {
    const u = unit(K.CHECKS[1].x - 240, K.HALL, K.CHECKS[1].x, K.HALL);
    let did = null;
    for (let i = 0; i < 400 && !did; i++) did = u.steps(1);
    assert.ok(did === 'caught' && u.S().dogs.some((d) => d.y === K.HALL), `down the stair after you (${did})`);
  }

  // Dec 3 (Adrian): Greg starts on your right, gets up after a beat, and comes after you; standing still, he has you. No hatch, no pack.
  {
    const u = unit(K.FREE.x, K.TOP);
    u.steps(10);
    const greg = u.S().dogs.find((d) => d.kind === -1);
    assert.ok(greg && greg.x === K.GREG_AT.x, 'Greg still on his feet at the start');
    assert.equal(u.steps(200), 'caught', 'then he runs you down');
  }
  // Dec 3 (Adrian): more dogs after you, and Greg always near: fast when far, no faster than you when close.
  {
    const u = unit(K.FREE.x - 1500, K.TOP, K.FREE.x, K.TOP);
    u.steps(120);
    assert.ok(u.S().dogs.filter((d) => d.kind >= 0).length >= 3, 'the pack is in');
    const v = unit(K.FREE.x - 1200, K.TOP, K.FREE.x, K.TOP);
    v.steps(31);
    const g = () => v.S().dogs.find((d) => d.kind === -1);
    const x0 = g().x;
    v.steps(1);
    assert.ok(x0 - g().x > 8, 'far off, Greg runs faster than you');
    v.me.x = g().x - 60;
    v.steps(1);
    assert.ok(Math.abs(g().vx) < 6.5, 'close up, slower than you');
  }
  // Dec 3 (Adrian's pick): the lamp racks come down. Flat out through the lamp room, only close calls; stop under the far rack and a lamp
  // knocks you back toward Greg.
  {
    const through = (stopAt) => {
      const u = unit(K.FREE.x, K.TOP);
      u.steps(31);
      u.me.x = K.O - 600;
      let hits = 0;
      let wait = 0;
      for (let i = 0; i < 400 && u.me.x > K.O - 1320; i++) {
        u.game.fx.length = 0;
        u.steps(1);
        hits += u.fxs('hit').length;
        if (stopAt !== undefined && u.me.x <= K.O + stopAt && wait < 40) wait++;
        else u.me.x -= 6.5;
      }
      return { hits, closes: u.c.camp().ck.c };
    };
    const run = through();
    assert.ok(run.hits === 0 && run.closes >= 5, `flat out: no lamp on you, close calls (${run.hits} hits, ${run.closes} close)`);
    assert.ok(through(-1180).hits > 0, 'stop under the far rack and one has you');
    assert.ok(through(-760).hits > 0, 'and under the near one');
  }
  // J just through the waiting room's door slams it: the pack is held behind it, then it bursts.
  {
    const u = unit(K.SLAM.to - 6, K.TOP, K.FREE.x, K.TOP);
    u.S().dogs.push({ id: 9, x: K.SLAM.x + 200, y: K.TOP, vx: 0, vy: 0, f: -1, g: true, kind: 0, look: 1, t: 0, near: 0, wake: 0, out: 0, spill: 0 });
    u.steps(1);
    assert.equal(u.c.camp().ck.j, 'slam', 'J shows at the door');
    u.steps(1, KEY.SHOOT);
    assert.equal(u.S().slamT !== null, true, 'slammed');
    assert.ok(u.game.walls.some((w) => w.x === K.SLAM.x), 'it is a wall now');
    u.me.x = K.SLAM.x - 600;
    u.steps(K.SLAM.hold - 10);
    assert.ok(u.S().dogs[0].x > K.SLAM.x, 'the dog is held behind it');
    u.steps(60);
    assert.ok(u.S().dogs[0].x < K.SLAM.x, 'then it bursts and the dog comes through');
  }
  // Dec 7 (Adrian): the waiting room's two carry katanas (sticks first) and come at you: fast when far, slow when close, slowest with you in the air over
  // one; never a round; the stick knocks you back. The bench still stops a round (the roof men's); a round that meets a dog knocks it down.
  {
    const ax = K.SLAM.x - 400;
    const u = unit(ax + 900, K.TOP, K.FREE.x, K.TOP);
    u.steps(35);
    u.me.x = ax + 400;
    u.steps(UP_STEPS + 2);
    const m = () => u.S().sols.find((q) => !q.roof && q.sit);
    let x0 = m().x;
    u.steps(1);
    assert.ok(m().x - x0 > 6.5, `far off, he comes at you faster than you run (${m().x - x0})`);
    u.me.x = m().x + 60;
    x0 = m().x;
    u.steps(1);
    // Dec 9 (Adrian: too slow close up): a little under your 6.5.
    assert.ok(m().x - x0 > 4 && m().x - x0 < 6.5, `close, he slows, still a little under your run (${m().x - x0})`);
    Object.assign(u.me, { x: m().x + 20, y: K.TOP - 60, g: false });
    x0 = m().x;
    u.steps(1);
    assert.ok(Math.abs(m().x - x0) < 2, 'with you over him, slowest');
    Object.assign(u.me, { x: m().x + 15, y: K.TOP, g: true });
    u.game.fx.length = 0;
    u.steps(2);
    assert.equal(u.fxs('hit').length, 0, 'in reach, he winds up first');
    u.steps(5);
    assert.ok(u.fxs('hit').length >= 1, 'then the katana knocks you');
    assert.equal(u.fxs('shot').length, 0, 'never a round');
    const v = unit(K.FREE.x, K.TOP);
    v.game.bullets.push({ x: K.BENCH.x0 + 20, y: K.TOP - 26, vx: 40, vy: 0, o: -1, t: 30 });
    v.steps(1);
    assert.equal(v.game.bullets[0].t, 0, 'the bench stops the round');
    const w = unit(K.FREE.x, K.TOP);
    w.S().dogs.push({ id: 9, x: K.FREE.x - 400, y: K.TOP, vx: 0, vy: 0, f: 1, g: true, kind: 0, look: 1, t: 0, near: 0, wake: 0, out: 0, spill: 0 });
    // The room moves rounds before `after` (sim.js), so this one has just come 40 through the dog.
    w.game.bullets.push({ x: K.FREE.x - 390, y: K.TOP - 10, vx: 40, vy: 0, o: -1, t: 30 });
    w.steps(1);
    assert.ok(w.S().dogs[0].out > 0, 'a round knocks a dog down');
  }
  // The rocket man: through the door once you're well into the hall; his first rocket blows the west wall in; the dogs stop at the hole.
  // Dec 12 (Adrian: "delay it, I should see the wall go"; "aim at the floor"): not till you're near it, low over your head, into the floor
  // at the wall's foot.
  {
    const u = unit(K.ROCKET.trig - 20, K.HALL, K.CHECKS[1].x, K.HALL);
    u.steps(80);
    assert.ok(!u.fxs('rocketfire').length && u.S().wallT === null, 'he holds his first till you are near the wall');
    u.me.x = K.WALL.x + K.ROCKET.first - 10;
    let blown = -1;
    for (let i = 0; i < 160 && blown < 0; i++) {
      u.steps(1);
      if (u.S().wallT !== null) blown = i;
    }
    assert.ok(blown > 0, 'the wall is blown');
    assert.ok(u.fxs('rocketfire').length === 1 && u.fxs('wallblow').length === 1, 'one rocket, one hole');
    assert.ok(u.fxs('rockethit')[0].y > K.HALL - 20, 'it went off at the floor');
    assert.ok(!u.fxs('hitbig').length, 'over your head, not into you');
    assert.ok(!u.game.walls.some((w) => w.x === K.WALL.x), 'the way into the shaft is open');
    const d = { id: 9, x: K.WALL.x + 60, y: K.HALL, vx: 0, vy: 0, f: -1, g: true, kind: 1, look: 1, t: 0, near: 0, wake: 0, out: 0, spill: 0 };
    u.S().dogs.push(d);
    u.me.x = K.WALL.x - 100;
    u.me.y = K.HALL + 100;
    u.me.g = false;
    u.steps(40);
    assert.ok(d.x >= K.WALL.x + 6 && d.y === K.HALL, 'the dog stops at the hole');
  }
  // Down the shaft onto the train: the cars stop under you (never a gap), then the tunnel runs past; down a gap and the line has you.
  {
    const u = unit(K.SHAFT.x0 + 120, K.ROOF - 40, K.CHECKS[1].x, K.HALL);
    Object.assign(u.me, { g: false, vy: 12 });
    u.steps(1);
    u.me.y = K.ROOF - 12;
    u.steps(1);
    assert.equal(u.S().rideT !== null, true, 'on the train');
    const car = u.S().cars.find((c) => u.me.x >= c.x + 10 && u.me.x <= c.x + c.w - 10);
    assert.ok(car, 'on a car, not a gap');
    const xs = u.S().cars.map((c) => c.x);
    u.me.y = K.ROOF;
    u.me.g = true;
    u.steps(20);
    assert.deepEqual(u.S().cars.map((c) => c.x), xs, 'the cars stand still now');
    u.me.y = K.BED - 6; // Dec 9: the cars' tops stand at many heights now, so down a gap means down to the line.
    // Dec 9 (Adrian): not back to the flag; back on the car you last landed on, the ride going on.
    const k = u.S().landK;
    assert.ok(k !== null, 'it knows the car you landed on');
    assert.equal(u.steps(1), 'fall6', 'down between two cars');
    assert.ok(u.S().pieces[k].some((q) => u.me.x >= q.x && u.me.x <= q.x + q.w) && u.me.g, 'back on that car');
    assert.equal(u.S().rideT !== null, true, 'still riding');
  }
  // Dec 9 (Adrian: loose cargo, the rocket man ahead misses you and hits the coupling behind you; the oncoming train): past the loose car
  // the gunner on the catwalk fires once; his rocket parts the coupling, and the cars behind drift off; left on them, the line has you.
  {
    const u = unit(K.SHAFT.x0 + 120, K.ROOF - 12, K.CHECKS[1].x, K.HALL);
    const on = (k) => Object.assign(u.me, { ...u.c.toTrain(k, false), g: true, vx: 0, vy: 0 });
    on(K.LOOSE.k + 1);
    for (let i = 0; i < 400 && u.S().looseT === null; i++) u.steps(1);
    assert.ok(u.S().gun.fired >= 1, 'the gunner fires');
    assert.ok(u.S().looseT !== null && u.fxs('coupling').length === 1, 'and the coupling behind you parts');
    const v = unit(K.SHAFT.x0 + 120, K.ROOF - 12, K.CHECKS[1].x, K.HALL);
    Object.assign(v.me, { ...v.c.toTrain(K.LOOSE.k + 1, false), g: true });
    for (let i = 0; i < 400 && v.S().looseT === null; i++) v.steps(1);
    Object.assign(v.me, { ...v.c.toTrain(K.LOOSE.k, false), g: true });
    v.S().gun.calm = true;
    assert.equal(v.steps(900, () => (v.me.g = true, 0)), 'fall6', 'left on the loose cars, the line has you');
    const p = v.S().pieces[K.LOOSE.k + 1];
    assert.ok(p.some((q) => v.me.x >= q.x && v.me.x <= q.x + q.w), 'back on the first car still on the engine');
  }
  {
    // On the front cars the window comes at once (the ride's end in space, not only in time), and the oncoming train passes before it.
    const u = unit(K.SHAFT.x0 + 120, K.ROOF - 12, K.CHECKS[1].x, K.HALL);
    Object.assign(u.me, { ...u.c.toTrain(K.FRONT_K, false), g: true });
    u.S().gun.calm = true;
    u.steps(3, () => (u.me.g = true, 0));
    assert.ok(u.S().portal !== null, 'on the front cars, the window comes');
    assert.ok(u.fxs('trainhorn').length === 1, 'with the whistle');
  }
  // The window: it comes this long after you land; on the roof when it reaches you, you're swept off; in the air over the sill, you're
  // through the glass, and landing inside ends it.
  {
    const ride = () => {
      const u = unit(K.SHAFT.x0 + 120, K.ROOF - 12, K.CHECKS[1].x, K.HALL);
      Object.assign(u.me, { g: false, vy: 12 });
      u.steps(1);
      Object.assign(u.me, { y: K.ROOF, g: true, vy: 0 });
      // (Dec 9: the dogs that drop after you would have you standing here first; this is the window's test.)
      const steps = u.steps;
      u.steps = (n, keys = 0) => steps(n, (i) => ((u.S().dogs.length = 0), typeof keys === 'function' ? keys(i) : keys));
      return u;
    };
    // Dec 12 (Adrian: "flatten the area, even if I didn't jump, I tripped and still got in"): standing on the roof, the dock plate's lip
    // takes your feet: thrown in face down, flat a beat, up, and you play on.
    const u = ride();
    for (let n = 0; n < K.WINDOW.after + 300 && !u.S().done; n++) assert.equal(u.steps(1), null, 'no fall at the mouth');
    assert.ok(u.fxs('trainhorn').length === 1, 'the train whistles first');
    assert.ok(u.S().done && u.me.g && u.me.y === K.SILL && u.me.ro === 3, `tripped in, face down on the floor (${u.me.y}, ${u.me.ro})`);
    u.steps(K.TRIP.lie + K.TRIP.rise + 2);
    assert.ok(u.me.ro === 0 && u.me.y === K.SILL, 'and up again inside');
    const v = ride();
    v.steps(K.WINDOW.after - 1);
    let did = null;
    for (let i = 0; i < 300 && !did && !v.S().done; i++) {
      const p = v.S().portal;
      if (p !== null && p - v.me.x < 40) Object.assign(v.me, { y: K.SILL - 10, g: false });
      if (p !== null && v.me.x + 12 > p && v.S().room6.x <= v.me.x) Object.assign(v.me, { y: K.SILL, g: true });
      did = v.steps(1);
    }
    assert.ok(did === null && v.S().done, 'through the window and in: the train stops and you play on');
    // Dec 12 (Adrian): an open loading mouth, no glass; the Garage MOUTH on from it, its floor back to the window.
    assert.ok(v.fxs('glass').length === 0 && v.S().room === v.S().portal + K.MOUTH, 'no glass; the room MOUTH in from the mouth');
    // Dec 9, room 6 (the Garage, Adrian's drawing): the room stands, its walls go up. Jump into a hook and you hold on; A/D swings it, never
    // past its top; J lets go with one jump left. The forklift on you is a fall, back on the
    // office's roof. The guards fire once it's woken and you're on the floor. Down the slope outside is the end.
    const px = v.S().room;
    v.steps(5);
    assert.equal(v.S().room, px, "the room stands once you're in");
    assert.ok(v.game.walls.some((w) => w.bay9), 'its walls are up');
    // Dec 12 (Adrian: running on he went along under the stair): held right from the floor, you go up the stair onto its head.
    {
      const s = newGame();
      const p = addPlayer(s, 0);
      usePlatforms(K.BAY_FLOORS.filter((f) => f.deck === undefined).map((f) => ({ x: px + f.x0, y: K.SILL + f.y, w: f.x1 - f.x0, ...(f.ramp ? { ramp: f.ramp } : {}), solid: true })));
      Object.assign(p, { hero: SNIPER, x: px + K.BAY.stair[0] - 150, y: K.SILL, vx: 0, vy: 0, g: true, j: 2, i: 0, f: 1, b: 0 });
      for (let t = 0; t < 110; t++) movePlayer(p, KEY.RIGHT);
      assert.ok(p.g && p.y === K.SILL + K.BAY.landing && p.x > px + K.BAY.office[0], `up the stair, not under it (${Math.round(p.x - px)}, ${Math.round(p.y - K.SILL)})`);
      useMap(0);
    }
    // Dec 9 (Adrian: "I can step on the air"): the station's floors over the room are out of play while you're in it.
    assert.ok(!v.floors.some((p) => p.ck !== true && p.x < px + K.BAY.door.x + K.BAY.beyond && p.x + p.w > px), 'no station floor over the Garage');
    // (Adrian: Parcademy follows you through the window) the men still up on the train come in after you.
    const riders = v.S().sols.filter((m) => m.follow);
    assert.ok(riders.length >= 1, `the men on the train follow you (${riders.length})`);
    const inside = () => riders.some((m) => m.bay && m.x > v.S().portal && m.y <= K.SILL);
    for (let i = 0; i < 300 && !inside(); i++) v.steps(1);
    assert.ok(inside(), 'and come in through the window');
    const G = () => v.S().garage;
    // Dec 13 (Adrian: "just use those instead"): Mech William's hooks (mechhook.js). In the air touching one you hold on by yourself, A/D
    // swings, J lets go; on one the game gets no keys.
    // (d down the chain, wherever it's swinging.)
    const hands = (k, d) => {
      const th = (G().hk?.th[k] ?? 0) / 1000;
      Object.assign(v.me, { x: px + K.GARAGE_HOOKS[k][0] + Math.sin(th) * d, y: K.SILL + K.GARAGE_HOOKS[k][1] + Math.cos(th) * d + 46, g: false, ro: 0, vx: 0, vy: 0 });
    };
    hands(0, 200);
    v.steps(1);
    assert.ok(G().on === 0 && v.me.ro === 2 && G().awake, 'into the first hook: you hang on by yourself, and the room wakes');
    assert.equal(v.c.keys(KEY.RIGHT), 0, 'on a hook the game gets no keys');
    v.game.fx.length = 0;
    let top = 0;
    for (let i = 0; i < 60; i++) {
      v.steps(1, KEY.RIGHT);
      top = Math.max(top, Math.abs(G().hk.th[0]) / 1000);
    }
    assert.ok(top > 0.4 && top <= MH.SW.cap + 1e-3, `A/D swing it, never past its top (${top.toFixed(2)})`);
    // Dec 18: it froze at its top with D held; it swings back.
    let least = 9;
    for (let i = 0; i < 90; i++) {
      v.steps(1, KEY.RIGHT);
      least = Math.min(least, G().hk.th[0] / 1000);
    }
    assert.ok(least < 0.2, `it never sticks at its top (${least.toFixed(2)})`);
    assert.ok(!v.fxs('shot').some((f) => f.x > px), 'nobody fires at you on a hook');
    v.steps(1);
    v.steps(1, KEY.SHOOT);
    assert.ok(G().on === -1 && v.me.ro === 0, 'J lets go');
    assert.equal(v.c.keys(KEY.SHOOT), 0, "the J that let go is kept from the game till it's let go");
    // Dec 12 (Adrian: he couldn't let go): falling along the hook you dropped from, it never takes you again till you land.
    hands(0, 200);
    v.steps(30);
    assert.equal(G().on, -1, 'the hook you dropped from lets you fall');
    hands(1, 200);
    v.steps(1);
    assert.equal(G().on, 1, 'onto the second hook');
    v.steps(1);
    // Dec 12 (Adrian: W dropped him): Space or W jumps off, up.
    v.steps(1, KEY.JUMP);
    assert.ok(G().on === -1 && v.me.vy < -8, `Space or W jumps off it (vy ${v.me.vy.toFixed(1)})`);
    // Down and dash let go too (Dec 12, Adrian).
    for (const [k, key] of [[2, KEY.DOWN], [0, KEY.DASH]]) {
      v.steps(1);
      hands(k, 200);
      v.steps(1);
      assert.equal(G().on, k, 'onto the next hook');
      v.steps(1, key);
      assert.equal(G().on, -1, 'Down and dash let go');
      if (key === KEY.DOWN) assert.ok(v.me.vy > -2, `Down only drops you (vy ${v.me.vy.toFixed(1)})`);
    }
    // Dec 10 (Adrian): caught, its animation, Game Over, then a free try from the stairs ('retry6', not counted as a fall).
    const OVER = K.BAY_DOWN.down + K.BAY_DOWN.over;
    // The room put back the way play does it: caught, then the free retry.
    const retryRoom = () => {
      Object.assign(v.me, { x: px + G().fork.x, y: K.SILL, g: true, ro: 0 });
      for (let i = 0; i < OVER + 60; i++) if (v.steps(1) === 'retry6') return;
      throw new Error('retryRoom: no retry');
    };
    Object.assign(v.me, { x: px + G().fork.x, y: K.SILL, g: true, ro: 0 });
    assert.equal(v.steps(1), null, 'the forklift has you');
    assert.ok(G().down?.k === 'fork' && v.me.ro === 3 && v.c.keys(KEY.RIGHT) === 0, 'knocked flat, no keys');
    assert.equal(v.steps(OVER - 2), null, 'held through the animation and the card');
    assert.equal(v.steps(4), 'retry6', 'then the retry');
    assert.ok(v.me.y === K.SILL + K.BAY.landing && Math.abs(v.me.x - px - (K.BAY.office[0] + K.BAY.office[1]) / 2) < 1, "back on the office's roof");
    assert.ok(!G().awake && G().on === -1, 'the room as it was');
    // Dec 10 (Adrian): the hooks hang lower one after another; the lowest still over the forks' top.
    const feet = K.GARAGE_HOOKS.map(([, t, L]) => -t - L - 46);
    assert.ok(feet.every((f, i) => !i || f < feet[i - 1]), `each hook lower than the last (${feet})`);
    assert.ok(feet.at(-1) > K.GFORK.lift + 12 + 20, `the forks fall short of you on the lowest (${feet.at(-1)})`);
    // Dec 9, later (Adrian): the stair a solid block, so Down never drops you through it or its head.
    assert.ok(K.BAY_FLOORS.filter((f) => f.x0 === K.BAY.stair[0] || f.x0 === K.BAY.office[0]).every((f) => f.solid), 'the stair and its head are solid');
    // (The pack after you away for this one: standing still they'd have you first.)
    v.S().dogs.length = 0;
    v.S().sols.forEach((m) => m.bay && (m.gone = true));
    // Dec 10: the door's man is by the man in the forklift's way.
    Object.assign(v.me, { x: px + 6720, y: K.SILL, g: true });
    // (The forklift held back for this one: it's fast enough now to have you inside 120 steps.)
    G().fork.wait = 999;
    v.steps(120);
    assert.ok(G().awake && v.fxs('halt').length >= 1 && v.fxs('shot').some((f) => f.x > px + 6500), 'on the floor past the office: they turn and fire');
    // Dec 9, latest (Adrian): the long run. Off the cables the forklift comes in and then holds just behind you; stop and it has you. It
    // goes through what's in the way. (No movement here: you're moved by hand, 6.5 a step, sim.js MAX_RUN; the dive 22.)
    // Dec 10, later (Adrian: it started slow and was on you in a few seconds): it pulls like an engine, slow off the mark, building.
    G().men.length = 0;
    Object.assign(v.me, { x: px + 4700, y: K.SILL, g: true, vx: 0, vy: 0 });
    Object.assign(G().fork, { x: 4000, v: 0, wait: 0 });
    let fast = 0;
    let gap = 0;
    let at30 = 0;
    did = null;
    for (let i = 0; i < 330 && !did; i++) {
      did = v.steps(1, () => ((v.me.x += 6.5), (v.me.y = K.SILL + roomTop(v.me.x - px, G().decks, G().junk.map((o) => o.dead === null))), (v.me.g = true), (v.me.vx = 0), 0));
      if (i === 30) at30 = G().fork.v;
      fast = Math.max(fast, G().fork.v);
      gap = v.me.x - px - 12 - (G().fork.x + K.GFORK.forks[1]);
    }
    assert.equal(did, null, 'running, it never has you');
    assert.ok(at30 > 2 && at30 < 6, `slow off the mark (${at30.toFixed(1)} after 1 s)`);
    assert.ok(fast > 8 && fast <= K.GFORK.top + 0.01, `far back it's faster than you, never past its top (${fast.toFixed(1)})`);
    assert.ok(gap > 30 && gap < 200, `then just behind you (${Math.round(gap)})`);
    assert.ok(G().junk.filter((o) => o.dead !== null).length >= 3 && v.fxs('gsmash').length >= 1 && v.fxs('boom').length >= 1, 'through the crates and the drum');
    assert.ok(!v.game.walls.some((w) => w.junk9 && w.x < v.me.x - 100), 'what it went through stops nobody');
    // Dec 10, later: the racks a bay at a time behind you; up on one its top shrinks from the left as each bay breaks loose.
    assert.ok(G().decks.every((d) => d.s.every((b) => b.cut !== null)), 'every bay of every rack came down');
    let how = null;
    did = null;
    for (let i = 0; i < 60 + OVER + 4 && !did; i++) {
      did = v.steps(1);
      how ??= G().down?.k;
    }
    assert.ok(did === 'retry6' && how === 'fork', `stop, and it has you (${how}, ${did})`);
    assert.ok(v.game.walls.some((w) => w.junk9 && w.x < px + 4400) && G().decks.every((d) => d.gone === 0 && d.s.every((b) => b.cut === null && b.sag === null)), 'the room as it was, the junk back, the racks up');
    // Dec 10 (Adrian's dock): off the lip it comes down after you, in sparks, onto the dock's floor; up its ramp it drives.
    // Dec 10, later: nose down off the lip (no further than its fork tips let it), level again after the landing.
    v.game.fx.length = 0;
    Object.assign(v.me, { x: px + K.BAY.dock.ramp + 200, y: K.SILL, g: true });
    Object.assign(G().fork, { x: K.BAY.dock.x0 - 60, v: 6, wait: 0 });
    G().men.length = 0;
    // (The retry put the room to sleep: a step on its floor wakes it, then you're back past the dock.)
    v.steps(1, () => ((v.me.x = px + 1000), (v.me.y = K.SILL), 0));
    Object.assign(v.me, { x: px + K.BAY.dock.ramp + 200, y: K.SILL, g: true });
    Object.assign(G().fork, { x: K.BAY.dock.x0 - 60, v: 6, wait: 0 });
    let low = 0;
    let nose = 0;
    for (let i = 0; i < 30; i++) {
      v.steps(1, () => ((v.me.x += 6.5), KEY.RIGHT));
      low = Math.max(low, G().fork.y);
      nose = Math.max(nose, G().fork.p);
    }
    assert.ok(low === K.BAY.dock.d && v.fxs('gland').length === 1, `the forklift drops into the dock in sparks (${low})`);
    assert.ok(nose > 0.1 && nose <= 0.42, `nose down off the lip (${nose.toFixed(2)})`);
    for (let i = 0; i < 90; i++) v.steps(1, () => ((v.me.x += 6.5), KEY.RIGHT));
    assert.ok(G().fork.x > K.BAY.dock.ramp && G().fork.y === 0 && Math.abs(G().fork.p) < 0.05, `and drives out up its ramp, level (${Math.round(G().fork.x)}, ${G().fork.y}, ${G().fork.p.toFixed(3)})`);
    // The stacks: the boxes up a jump each, then the racks; its forks through a post and the bay left of it sags, through the next and it
    // goes, the next one sagging: one at a time, left to right.
    const tops = K.BAY_JUNK.filter((o) => o.k.startsWith('step')).map((o) => K.JUNK[o.k].h);
    assert.ok(tops.every((h, i) => h - (tops[i - 1] ?? 0) <= 60), `the boxes a single jump each (${tops})`);
    assert.ok(-K.BAY_DECKS[0].y - tops.at(-1) <= 60 && K.BAY_DECKS.every((d, i) => !i || d.x0 - K.BAY_DECKS[i - 1].x1 <= 110), 'onto the first deck, each gap a jump');
    assert.equal(roomTop(K.BAY_DECKS[1].x0 + 20, G().decks), K.BAY_DECKS[1].y, 'the pack runs the decks too');
    v.game.fx.length = 0;
    const deck = K.BAY_DECKS[0];
    Object.assign(v.me, { x: px + deck.x1 + 200, y: K.SILL + K.BAY_DECKS[1].y, g: true });
    Object.assign(G().fork, { x: deck.x0 - 200, v: 6.5, wait: 0 });
    const order = [];
    for (let i = 0; i < 70; i++) {
      v.steps(1, () => ((v.me.x += 6.5), KEY.RIGHT));
      G().decks[0].s.forEach((b, n) => b.cut === 0 && order.push(n));
    }
    assert.deepEqual(order, deck.posts.slice(1).map((_, n) => n), `its bays go one at a time, left to right (${order})`);
    assert.ok(G().decks[0].s.every((b) => b.sag >= b.cut + K.DECK_CREAK), 'each sagged a beat before it went');
    assert.ok(v.fxs('gpost').length >= deck.posts.length && v.fxs('gdeck').length >= deck.posts.length - 1, `a post knocked out each, a bay down each (${v.fxs('gpost').length}, ${v.fxs('gdeck').length})`);
    assert.ok(!v.floors.some((f) => f.f?.deck === 0 && f.x < 1e5) && v.floors.some((f) => f.f?.deck === 2 && f.x < 1e5), 'its floor out of play, the others still up');
    // Dec 10, later (Adrian): the men run when it nears and it has them: the worker thrown on and run over, the guard onto its forks. One
    // run as play goes: you on at full pace, J at the door's panel (the throw), the film to the door, the crash.
    retryRoom();
    Object.assign(v.me, { x: px + 5900, y: K.SILL, g: true });
    v.steps(1, () => 0);
    Object.assign(v.me, { x: px + 5900, y: K.SILL, g: true });
    Object.assign(G().fork, { x: 5720, v: 6.5, wait: 0 });
    v.game.fx.length = 0;
    const ran = new Set();
    const door = px + K.BAY.door.x;
    let under = null;
    let threw = false;
    for (let i = 0; i < 600 && !G().end?.over; i++) {
      const zone = !G().end && v.me.x >= px + K.BAY.throwFrom + 20;
      if (zone && !threw) {
        assert.equal(v.c.keys(KEY.SHOOT), 0, "at the door's panel J is the throw, not a shot");
        threw = true;
        v.steps(1, KEY.SHOOT);
        assert.ok(G().end && v.fxs('gthrow').length === 1, 'J throws: the end');
        assert.equal(v.c.keys(0) & KEY.RIGHT, KEY.RIGHT, 'the film runs you at the door');
        continue;
      }
      v.steps(1, () => {
        const was = v.me.x;
        if (v.me.ds > 0) (v.me.x += 22), v.me.ds--;
        else if (!G().end || v.c.keys(0) & KEY.RIGHT) v.me.x += 6.5;
        Object.assign(v.me, { y: K.SILL, g: true, vx: 0 });
        if (was < door + 20 && v.me.x >= door + 20) under = G().end?.bot ?? null;
        return 0;
      });
      G().men.forEach((m) => m.st === 'run' && ran.add(m.k));
    }
    const worker = G().men.find((m) => m.k === 'worker');
    assert.ok(ran.has('worker') && ran.has('guard'), 'the worker and the door guard run for it');
    assert.ok(worker.st === 'fly' && worker.crushed === 2 && v.fxs('gcrush').length === 1, `the worker thrown on and run over, both wheels (${worker.st}, ${worker.crushed})`);
    const guard = G().men.find((m) => m.k === 'guard' && m.x > 6000);
    assert.ok(guard.st === 'fly' && v.fxs('gscoop').length === 0, 'the door guard thrown on too, nobody carried on its forks (Adrian, Dec 10, latest)');
    assert.ok(G().end.dived && under !== null && under <= -30, `you dive under it, a gap over the floor (${under})`);
    assert.ok(G().end.bot === 0 && v.fxs('doorslam').length >= 1 && v.game.walls.some((w) => w.door9), 'it shuts behind you, a wall');
    assert.ok(v.fxs('wreck').length === 1 && G().fork.x + K.GFORK.forks[1] < K.BAY.door.x, 'the forklift into the shut door');
    assert.ok(G().end.over, 'the room is yours');
    // Dec 10, latest (Adrian: the folks and dogs got into the end garage): the pack stops at the shut door.
    for (let i = 0; i < 120; i++) v.steps(1);
    assert.ok(![...v.S().dogs, ...v.S().sols].some((m) => m.bay && !m.gone && m.x > px + K.BAY.door.x - 20), 'nobody after you gets past the door');
    Object.assign(v.me, { x: px + K.BAY.grate, y: K.SILL, g: true });
    assert.equal(v.steps(1, KEY.SHOOT), null, 'J at the grate before the chest: nothing');
    v.steps(1);
    Object.assign(v.me, { x: px + K.BAY.chest, y: K.SILL, g: true });
    assert.equal(v.c.keys(KEY.SHOOT) & KEY.SHOOT, 0, 'at the chest J is the chest, not a shot');
    assert.equal(v.steps(1, KEY.SHOOT), 'loot', 'J at the chest: your gear back');
    v.steps(1);
    Object.assign(v.me, { x: px + K.BAY.grate, y: K.SILL, g: true });
    v.steps(1, KEY.SHOOT);
    assert.ok(G().grate !== null && v.me.hid, 'J at the grate: the drop, the film draws you');
    did = null;
    for (let i = 0; i < 80 && !did; i++) did = v.steps(1);
    assert.equal(did, 'done', 'down it, the road ends');
  }
  // Dec 9 (Adrian: "they should never stop following me"): dogs and katanas through the window after you; they run your way, up the stair
  // to its head; standing still, a dog has you (a fall, back on the office's roof) and the pack goes back out to the window.
  {
    const u = unit(K.FREE.x, K.TOP);
    u.c.toGarage();
    const px = u.S().room;
    const head = { x: px + (K.BAY.office[0] + K.BAY.office[1]) / 2, y: K.SILL + K.BAY.landing, g: true };
    Object.assign(u.me, head);
    u.steps(K.BAY_PACK.at(-1).at + 2);
    const pack = () => [...u.S().dogs, ...u.S().sols].filter((m) => m.bay && !m.gone);
    assert.equal(pack().length, K.BAY_PACK.length, 'the pack comes through the window');
    let did = null;
    let how = null;
    for (let i = 0; i < 600 && !did; i++) {
      did = u.steps(1);
      how ??= u.S().garage.down?.k;
    }
    assert.ok(did === 'retry6' && how === 'dog', `up the stair after you: standing still, a dog has you (${how}, ${did})`);
    assert.ok(u.me.y === head.y, "back on the office's roof");
    assert.ok(pack().every((m) => m.x < px && m.wake > 0), 'the pack back out at the window');
  }
  // Dec 9 (Adrian: the train's gunmen "useless, I don't want 'em"): no hatch men, no pistol man; nobody on the train fires.
  {
    assert.equal(K.HATCHES.length, 0, 'no hatch men');
    assert.ok(!K.RIDERS.some((r) => r.kind === 2), 'no pistol man');
    assert.deepEqual(K.RIDERS.filter((r) => r.dog).map((r) => r.dog), ['greg', 'hound', 'yapper'], 'Greg and two dogs drop after the katanas');
    assert.ok(Math.min(...K.RIDERS.filter((r) => r.dog).map((r) => r.dt)) > Math.max(...K.RIDERS.filter((r) => r.kind === 1).map((r) => r.dt)), 'just behind them');
  }
  // Dec 9 (Adrian: five room cars in a row, boring): crate loads among the coaches, each load end to end (no gap to fall through), never
  // higher than the roofs, every step up a jump, and never three rooms in a row.
  {
    for (const l of K.LOOP) {
      const t = K.CAR_TOPS[l];
      if (!t) continue;
      let x = 0;
      for (const [x0, w, dy] of t) {
        assert.equal(x0, x, `${l}: its tops run on with no gap`);
        assert.ok(dy >= 0 && dy < 100, `${l}: never over the roofs`);
        x = x0 + w;
      }
      assert.equal(x, K.TRAIN.car, `${l}: the whole car`);
      for (let i = 1; i < t.length; i++) assert.ok(t[i - 1][2] - t[i][2] <= 60, `${l}: a step up is a jump`);
    }
    const rooms = K.LOOP.map((l) => !K.CAR_TOPS[l]);
    assert.ok(K.LOOP.some((l) => K.CAR_TOPS[l]), 'crate loads in the loop');
    assert.ok(rooms.every((r, i) => !(r && rooms[(i + 1) % rooms.length] && rooms[(i + 2) % rooms.length])), 'never three rooms in a row');
  }
  // Dec 12 (Adrian: "it won't trigger a cutscene, it's playable all the way"): out through the blown hole nothing happens; landing in the
  // armoury starts Otto's beat, played: you walk on with no jump and no dash, he comes down in front of you 1.5 s in, his blow always
  // lands and throws you right, down the shaft; whoever came over after you goes down with you. (Dec 7-9 a film held you on the lip.)
  {
    assert.ok(K.HATCHES.every((h) => h.x > K.SHAFT.x1), 'no hatch man behind you any more');
    const u = unit(K.WALL.x + K.ROCKET.first - 10, K.HALL, K.CHECKS[1].x, K.HALL);
    u.S().dogs.length = 0;
    u.steps(160);
    assert.ok(u.S().wallT !== null, 'the rocket blows the west wall');
    Object.assign(u.me, { x: K.WALL.x + 10, y: K.HALL - 30, g: false, vx: -6, vy: -2 });
    u.steps(1);
    assert.equal(u.S().knockT, null, 'out over the hole: nothing yet');
    assert.ok(u.game.walls.filter((w) => w.ck9 && w.x === K.SHAFT.x0 && w.id > -630 && w.id <= -620).every((w) => w.y - WALL_H >= K.HALL - 8), 'the shaft wall stops under the lip');
    u.S().dogs.length = 0;
    Object.assign(u.me, { x: K.LIP.x + 12, y: K.HALL, g: true, vx: 0, vy: 0 });
    assert.equal(u.steps(1), null, 'landed on the lip: no film');
    assert.equal(u.S().knockT, 1, "Otto's beat is on");
    assert.equal(u.c.keys(KEY.LEFT | KEY.JUMP | KEY.DASH), KEY.LEFT, 'you walk on, no jump, no dash');
    // (This harness has no physics for you: walked left a run's step at a time.)
    const walk = (n) => {
      for (let i = 0; i < n; i++) {
        u.me.x -= 6.5;
        u.steps(1);
      }
    };
    // Dec 12, later (Adrian): he leaps as you pass under him, a second after you landed at the latest.
    for (let i = 0; i < 60 && u.S().leapT === null; i++) walk(1);
    assert.ok(u.S().leapT < K.OTTO_BEAT.leap && u.me.x <= K.LIP.x + K.OTTO_BEAT.gal && u.me.x > K.LIP.x + K.OTTO_BEAT.gal - 7, 'he leaps as you pass under him');
    walk(u.S().leapT + K.OTTO_BEAT.air - 1 - u.S().knockT);
    assert.ok(u.me.i === 0 && u.S().ottoX !== null, 'in the air at you; you can still be had');
    walk(1);
    const ox = u.S().ottoX;
    assert.ok(Math.abs(u.me.x - K.OTTO_BEAT.ahead - ox) < 0.01 && ox >= K.ARMS.x0, 'he comes down in front of you, in the room');
    assert.ok(u.game.walls.some((w) => w.id === -680 && w.x === ox + 30), 'you do not walk past him');
    assert.ok(u.me.i > 0, 'untouchable from his landing');
    u.steps(K.OTTO_BEAT.tell);
    assert.ok(u.S().knocked && u.S().struck && u.me.vx > 0 && u.me.vy < 0 && !u.me.g, 'his blow throws you right');
    assert.ok(!u.game.walls.some((w) => w.id === -680), 'he is no wall any more');
    assert.equal(u.c.keys(KEY.LEFT), 0, 'no keys on the way down');
    // Your fall as sim.js has it (1.6 a step down, the air takes 4% across, no keys), the rules braking you short of the shaft's far side.
    let past = null;
    for (let i = 0; i < 160 && u.S().rideT === null; i++) {
      u.me.vy = Math.min(u.me.vy + 1.6, 20);
      u.me.vx *= 0.96;
      u.me.x += u.me.vx;
      u.me.y += u.me.vy;
      if (past === null && u.me.y >= K.HALL) past = u.me.x;
      if (u.me.y + u.me.vy >= K.ROOF - 2) Object.assign(u.me, { y: K.ROOF - 12, vy: 12 });
      u.steps(1);
    }
    assert.ok(past > K.LIP.x + K.LIP.out + 10, `thrown clear of the lip from ${Math.round(K.LIP.x - ox)} in (${Math.round(past - K.LIP.x - K.LIP.out)} past it)`);
    assert.ok(u.S().rideT !== null && u.me.x < K.SHAFT.x1, `down the shaft onto the train (${Math.round(u.me.x - K.SHAFT.x0)})`);
    Object.assign(u.me, { y: K.ROOF, g: true, vy: 0, vx: 0 });
    u.steps(1);
    assert.equal(u.S().knockT, null, 'yours again the moment you land');
    // Those after you: the men and Greg at the hole jump the shaft at you (a katana in two hops), come on at you in there, and his blow
    // throws the one in its reach down with you; the others jump down after you. On the train only the rest drop in from the shaft.
    {
      const v = unit(K.WALL.x + K.ROCKET.first - 10, K.HALL, K.CHECKS[1].x, K.HALL);
      v.S().dogs.length = 0;
      v.steps(160);
      v.S().dogs.length = 0;
      Object.assign(v.me, { x: K.LIP.x + 12, y: K.HALL, g: true, vx: 0, vy: 0 });
      v.steps(1);
      const men = v.S().sols.filter((m) => !m.roof && !m.gone).slice(0, 2);
      assert.equal(men.length, 2, 'two men after you in the hall');
      men.forEach((m, k) => Object.assign(m, { x: K.WALL.x + 16 + k * 30, y: K.HALL, g: true, vx: 0, t: UP_STEPS, shot: 99 }));
      v.S().dogs.push({ id: 99, x: K.WALL.x + 20, y: K.HALL, vx: 0, vy: 0, f: -1, g: true, kind: -1, look: 0, t: 0, near: 0, wake: 0, out: 0 });
      const greg = v.S().dogs.find((d) => d.id === 99);
      v.me.x = K.LIP.x + K.OTTO_BEAT.gal + 10; // short of his spot on the gallery: he waits the second
      assert.equal(v.steps(6), null);
      assert.ok(men.every((m) => m.fly) && greg.fly, 'they jump the shaft at you');
      assert.equal(v.steps(24), null);
      assert.ok(men.every((m) => m.cross && m.g && m.y === K.HALL && m.x < K.LIP.x + K.LIP.out) && greg.cross && greg.g, `over on the lip (${men.map((m) => [Math.round(m.x - K.LIP.x), m.y - K.HALL, m.g])})`);
      assert.ok(v.fxs('swish').length >= 5, 'each man kicks off twice');
      const x0 = greg.x;
      v.steps(3);
      assert.ok(greg.x < x0, 'and come on at you in there');
      v.steps(v.S().leapT + K.OTTO_BEAT.air + K.OTTO_BEAT.tell - 1 - v.S().knockT);
      Object.assign(men[0], { x: v.me.x + 40, g: true });
      Object.assign(men[1], { x: v.me.x + K.KNOCK.aoe + 60, g: true });
      Object.assign(greg, { x: v.me.x + 30, g: true });
      v.steps(1);
      assert.ok(v.S().struck, 'the blow');
      assert.ok(men[0].rider === 1 && men[0].thrown && men[0].vx > 0, 'his blast throws the one in reach down with you');
      assert.ok(men[1].rider === 1 && men[1].jumped && !men[1].thrown, 'the one out of it jumps down after you');
      assert.ok(greg.rider && greg.thrown && greg.wake === K.RIDER_DOWN, 'Greg too, and he lies there a second when he lands');
      Object.assign(v.me, { x: K.SHAFT.x0 + 150, y: K.ROOF - 12, vy: 12, vx: 0, g: false });
      v.steps(1);
      assert.ok(v.S().dogs.includes(greg), 'Greg comes on down with you');
      Object.assign(v.me, { y: K.ROOF, g: true, vy: 0 });
      v.steps(1);
      const q = v.S().riderQ;
      assert.ok(!q.some((r) => r.dog === 'greg' || r.kind === 1), `only those who never came drop in from the shaft (${q.map((r) => r.dog ?? r.kind)})`);
    }
    // Off the lip yourself before his blow: down the shaft all the same, no blow, no keys.
    {
      const w = unit(K.WALL.x + K.ROCKET.first - 10, K.HALL, K.CHECKS[1].x, K.HALL);
      w.S().dogs.length = 0;
      w.steps(160);
      Object.assign(w.me, { x: K.LIP.x + 12, y: K.HALL, g: true, vx: 0, vy: 0 });
      w.steps(5);
      // Stood still on the lip: he leaps at the second all the same.
      w.steps(K.OTTO_BEAT.leap - 1 - w.S().knockT);
      assert.equal(w.S().leapT, null, 'not under him: he waits');
      w.steps(1);
      assert.equal(w.S().leapT, K.OTTO_BEAT.leap, 'a second in: he leaps');
      Object.assign(w.me, { x: K.LIP.x + 40, y: K.HALL + 40, g: false, vy: 4 });
      w.steps(1);
      assert.ok(w.S().knocked && !w.S().struck && w.c.keys(KEY.LEFT) === 0, 'off the lip: down, no blow, no keys');
      // Down on the stone again (the lip, the shaft wall's top): thrown again.
      Object.assign(w.me, { x: K.LIP.x + 20, y: K.HALL, g: true, vx: 0, vy: 0 });
      w.steps(1);
      assert.ok(!w.me.g && w.me.vx === K.KNOCK.vx, 'come down short on the lip: thrown again');
    }
    u.steps(40);
    const riders = u.S().sols.filter((m) => m.rider && !m.gone);
    assert.deepEqual(riders.map((m) => m.rider).sort(), [1, 1], 'two katanas jump down');
    assert.ok(riders.every((m) => m.x < u.me.x), 'behind you');
    // (A katana leaps the gaps after you, so one may be in the air: wait for both on a car's top at once.)
    const onTop = (m) => m.g && u.S().pieces.flat().some((p) => m.x >= p.x - 4 && m.x <= p.x + p.w + 4 && Math.abs(p.y - m.y) < 3);
    for (let i = 0; i < 40 && !riders.every(onTop); i++) u.steps(1);
    assert.ok(riders.every((m) => !m.gone && onTop(m)), `on the cars (${riders.map((m) => [Math.round(m.x - u.me.x), m.y, m.g, m.gone])})`);
    // Dec 9 (Adrian: they chased him the moment they dropped): down on the cars, each lies there a second first.
    assert.ok(riders.every((m) => m.down !== undefined), 'each went down when he landed');
    const lying = riders.find((m) => m.down > 0);
    if (lying) {
      const lx = lying.x;
      u.steps(Math.min(lying.down, 5));
      assert.equal(lying.x, lx, 'lying there, not after you yet');
    }
    u.steps(K.RIDER_DOWN);
    const gap = Math.min(...riders.map((m) => u.me.x - m.x));
    u.steps(30);
    // (Dec 8, final: the two thrown with you come down a little behind you, to your left.)
    assert.ok(Math.min(...riders.map((m) => Math.abs(u.me.x - m.x))) < Math.max(gap, 150), 'the katanas are after you, close behind');
    assert.ok(!u.game.bullets.some((b) => b.o === -1), 'nobody fires');
    // The dogs come down after them, Greg among them, and come for you.
    u.steps(60);
    const dogs = u.S().dogs.filter((d) => d.rider);
    assert.ok(dogs.length === 3 && dogs.some((d) => d.kind === -1), `Greg and two dogs on the train (${dogs.length})`);
    // A dog on you there: caught, back on your car, everyone after you put back behind you.
    // (This harness stands you at the roofs' height, which on a crate load isn't one of its tops: then it's the car you're over.)
    const k = u.S().landK ?? u.S().pieces.findIndex((ps) => ps.some((q) => u.me.x >= q.x && u.me.x <= q.x + q.w));
    Object.assign(dogs[0], { x: u.me.x, y: u.me.y, g: true, out: 0 });
    u.me.i = 0;
    // (Dec 11: held flat under it first, no keys, then back.)
    assert.equal(u.steps(1), null, 'a bite on the train holds you first');
    assert.ok(u.me.ro === 3 && u.c.keys(KEY.RIGHT) === 0 && u.fxs('mauled').length === 1, 'flat, no keys, and it says so');
    assert.equal(u.steps(K.BITE_T), 'fall6', 'then caught');
    assert.equal(u.me.ro, 0, 'up again');
    assert.ok(u.S().pieces[k].some((q) => u.me.x >= q.x && u.me.x <= q.x + q.w), 'back on your car');
    assert.ok([...dogs, ...riders].every((m) => m.x < u.me.x - 300), 'those after you put back behind you');
  }
  // Dec 9 (Adrian: they all jumped and died; they should chase you all the time, and one that falls comes back behind you off the
  // screen): on the cars every chaser's jump is aimed at a top, and one that does fall is back behind you, out of sight.
  {
    const u = unit(K.SHAFT.x0 + 120, K.ROOF - 12, K.CHECKS[1].x, K.HALL);
    Object.assign(u.me, { ...u.c.toTrain(6, false), g: true, vx: 0, vy: 0 });
    const tops = u.S().pieces.flat();
    const topAtX = (x) => tops.filter((p) => x >= p.x && x <= p.x + p.w).sort((a, b) => a.y - b.y)[0];
    for (const [kind, back] of [[0, 3], [1, 2], [-1, 3]]) {
      const x = u.me.x - back * K.PITCH;
      const d = { id: 900 + back + kind, x, y: topAtX(x).y, vx: 0, vy: 0, f: 1, g: true, kind, look: 1, t: 0, near: 0, wake: 0, out: 0, rider: true };
      u.S().dogs.push(d);
      let fell = false;
      for (let i = 0; i < 260 && Math.abs(u.me.x - d.x) > 60; i++) {
        u.steps(1);
        fell ||= d.lost || d.y > K.BED - 12;
      }
      assert.ok(!fell && Math.abs(u.me.x - d.x) <= 60, `a dog (${kind}) ${back} cars back runs the cars to you without falling (${Math.round(u.me.x - d.x)} short)`);
      u.S().dogs.length = 0;
    }
    const d = { id: 990, x: u.me.x - 200, y: K.BED, vx: 0, vy: 4, f: 1, g: false, kind: 0, look: 1, t: 0, near: 0, wake: 0, out: 0, rider: true };
    u.S().dogs.push(d);
    u.steps(1);
    assert.ok(!d.lost && u.me.x - d.x >= 750, `fallen, it's back behind you, off the screen (${Math.round(u.me.x - d.x)} behind)`);
    // Dec 10: up out of the gap onto the car, not out of nowhere.
    assert.ok(!d.g && d.vy < 0, 'jumping up');
    for (let i = 0; i < 40 && !d.g; i++) u.steps(1);
    assert.ok(tops.some((p) => d.x >= p.x && d.x <= p.x + p.w && Math.abs(p.y - d.y) < 1), 'and onto a top');
  }
  // Dec 8 (Adrian): the lip is a jump you make (double jump and dash from the hall's edge), and a plain drop just plays on, the three
  // jumping down after you.
  {
    assert.ok(road.platforms.some((p) => p.ck === 'lip' && p.x === K.LIP.x && p.y === K.HALL), 'the lip is a floor');
    const reach = (useDash) => {
      for (let second = 1; second < 30; second++)
        for (let dash = useDash ? 0 : 99; dash < (useDash ? 45 : 100); dash++) {
          usePlatforms(road.platforms);
          const p = fresh(SNIPER, { x: K.WALL.x, y: K.HALL, w: 10 }, road.platforms);
          Object.assign(p, { x: K.WALL.x + 4, y: K.HALL, vx: -6.5, vy: 0, g: true, j: 2, f: -1, dc: 0, ds: 0 });
          for (let t = 0; t < 120 && p.y < 600; t++) {
            movePlayer(p, KEY.LEFT | (t === 0 || t === second ? KEY.JUMP : 0) | (t === dash ? KEY.DASH : 0));
            if (t > 1 && p.g) {
              if (p.y === K.HALL && p.x <= K.LIP.x + K.LIP.out) return true;
              break;
            }
          }
        }
      return false;
    };
    assert.ok(reach(true), 'the lip is in reach with a double jump and a dash');
    const u = unit(K.O - 2700, K.HALL, K.CHECKS[1].x, K.HALL);
    u.S().dogs.length = 0;
    u.steps(160);
    Object.assign(u.me, { x: (K.SHAFT.x0 + K.SHAFT.x1) / 2, y: K.ROOF - 12, vy: 12, g: false });
    assert.notEqual(u.steps(1), 'knock', 'no film on a drop');
    assert.ok(u.S().rideT !== null && u.S().knockT === null, 'down on the train, playing');
    Object.assign(u.me, { y: K.ROOF, g: true, vy: 0 });
    u.steps(80);
    u.steps(40);
    assert.equal(u.S().sols.filter((m) => m.rider && !m.gone).length + u.S().dogs.filter((d) => d.rider).length, 5, 'and the two katanas and three dogs come down after you');
  }
  // Dec 7: the checked run's fixes. A dog knocked down gets up; the slammed door's hold runs from the first dog at it; nobody fires
  // point-blank or through his own man; the dogs stay up top once you're on the train; you land planted.
  {
    const dog = (x, kind = 0) => ({ id: 9 + x, x, y: K.TOP, vx: 0, vy: 0, f: -1, g: true, kind, look: 1, t: 0, near: 0, wake: 0, out: 0 });
    const u = unit(K.FREE.x - 1500, K.TOP, K.FREE.x, K.TOP);
    u.S().dogs.length = 0;
    const d = dog(K.FREE.x - 600, -1);
    u.S().dogs.push(d);
    Object.assign(d, { out: 1, floor: K.TOP });
    u.steps(OUT_STEPS + 2);
    assert.ok(u.S().dogs.includes(d) && !d.out, 'a knocked-down Greg gets back up');
    const v = unit(K.SLAM.to - 6, K.TOP, K.FREE.x, K.TOP);
    v.S().dogs.length = 0;
    v.S().dogs.push(dog(K.SLAM.x + 900));
    v.steps(1, KEY.SHOOT);
    v.me.x = K.SLAM.x - 600;
    v.steps(60);
    assert.ok(v.S().slamT === 0, 'the door\'s hold waits for a dog to reach it');
    const w = unit(K.SLAM.x - 830 - 40, K.TOP, K.FREE.x, K.TOP);
    w.S().dogs.length = 0;
    w.steps(UP_STEPS + AIM_STEPS + FIRE_EVERY + 20);
    assert.equal(w.fxs('shot').filter((f) => Math.abs(f.x - (K.SLAM.x - 830)) < 5).length, 0, 'no round point-blank');
    const x = unit(K.SLAM.x - 400 + 200, K.TOP, K.FREE.x, K.TOP);
    x.S().dogs.length = 0;
    x.steps(UP_STEPS + AIM_STEPS + FIRE_EVERY * 3);
    assert.equal(x.fxs('shot').filter((f) => Math.abs(f.x - (K.SLAM.x - 830)) < 5).length, 0, 'not through his own man');
    for (let wait = 0; wait < 30; wait++) {
      const r = unit(K.SHAFT.x0 + 120, K.ROOF - 40, K.CHECKS[1].x, K.HALL);
      r.S().dogs.push(dog(K.SLAM.x - 900));
      r.steps(wait);
      Object.assign(r.me, { x: K.SHAFT.x0 + 120, y: K.ROOF - 12, g: false, vy: 12, vx: -6 });
      r.steps(1);
      assert.equal(r.me.vx, 0, 'planted as you land: the run down the hall stops');
      Object.assign(r.me, { y: K.ROOF, g: true, vy: 0 });
      r.steps(10);
      assert.equal(r.S().dogs.length, 0, 'the dogs stay up top');
    }
  }
  useMap(0);
}

// ---------- Area 10, The Drowned Way: Rods' hook (Adrian, Nov 7) ----------
{
  const stop = STOPS[13];
  const road = stop.road;
  assert.equal(stop.as, ANGLER, 'played as Rods');
  assert.equal(STOPS[14].hero, SHADE, 'and it leads to Shade');
  usePlatforms(road.platforms);
  const floor = (o) => road.platforms.some((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  for (const c of road.crates) assert.ok(floor(c), `the crate at ${c.x},${c.y} sits on a floor`);
  for (const p of road.plates) assert.ok(floor(p), `the plate at ${p.x} is on a floor`);
  for (const g of road.gates) assert.ok(floor(g) && road.plates.some((p) => p.opens === g.id), `${g.id} stands on a floor and has a plate`);
  // Each hook-only floor really is out of reach of every jump from the floor before it.
  const ordered = road.platforms.filter((p) => !p.off && !p.side).sort((a, b) => a.x - b.x);
  for (const [i, pl] of ordered.entries()) if (pl.grab) for (const hero of [SNIPER, ANGLER]) assert.equal(hop(hero, ordered[i - 1], pl, road.platforms), null, `no jump reaches ${pl.x},${pl.y}`);

  let snap = null;
  let r = createRoad(stop, ANGLER, (m) => (snap = m));
  let me = r.game.players[0];
  let seq = 0;
  let falls = 0;
  const press = (b) => {
    r.send(JSON.stringify({ s: ++seq, b }));
    r.tick();
    if (snap.x.some((f) => f.k === 'fell' && f.id === 0)) falls++;
  };
  const idle = (n) => {
    for (let i = 0; i < n; i++) press(0);
  };
  // Stand at a spot, facing a way, as if you'd walked there and stopped.
  const stand = (x, y, f) => {
    Object.assign(me, { x, y, vx: 0, vy: 0, g: true, j: 2, f, zp: 0 });
    idle(2);
  };
  const lit = () => snap.camp.ht;
  // One press of the skill, then wait until the line has done its work: caught and reeled, or hanging from a ring.
  const hook = () => {
    // A ring never waits; anything else waits for the hook to come back, as you would.
    for (let i = 0; i < ROAD_HOOK_CD && lit()?.[0] !== 'ring' && me.cd2 > 0; i++) press(0);
    press(KEY.SKILL2);
    for (let i = 0; i < 90 && snap.camp.ln && !snap.camp.ln[3]; i++) press(0);
  };
  // Jump off whatever you're on and hold right until you land.
  const leapRight = () => {
    press(KEY.RIGHT | KEY.JUMP);
    for (let i = 0; i < 12; i++) press(KEY.RIGHT);
    press(KEY.RIGHT | KEY.JUMP);
    for (let i = 0; i < 80 && !me.g; i++) press(KEY.RIGHT);
  };
  const foes = () => r.game.players.slice(1).map((p) => p.id);

  // The wait is a real 2 s here, and whatever is in reach lights up.
  stand(780, 345, 1);
  assert.deepEqual(lit().slice(0, 1), ['foe'], 'the guard across the water lights up first');
  hook();
  idle(40);
  assert.equal(snap.camp.yk, 1, 'reeled him in');
  assert.ok(!foes().includes(1), 'and he went over your shoulder into the water');
  assert.ok(me.cd2 > 0 && me.cd2 <= ROAD_HOOK_CD, 'the hook is coming back');
  idle(ROAD_HOOK_CD);
  assert.equal(me.cd2, 0, 'back in 2 s');

  // A ring: swing up to it, hang, then jump off onto the floor beyond.
  assert.equal(lit()[0], 'ring');
  hook();
  assert.ok(snap.camp.ln?.[3], 'hanging');
  assert.equal(Math.round(me.x), road.rings[0].x);
  assert.equal(Math.round(me.y), road.rings[0].y + RING_HANG);
  idle(20);
  assert.equal(Math.round(me.y), road.rings[0].y + RING_HANG, 'a ring holds you as long as you like');
  leapRight();
  assert.ok(me.g && me.y === 345 && me.x > 1150 && me.x < 1450, `jumped off onto the guard's floor, at ${me.x},${me.y}`);
  assert.equal(falls, 0);

  // Gate 1: back to the plate, hook the crate on the shelf, it lands behind you on the plate and the grate lifts.
  stand(1760, 345, 1);
  assert.deepEqual(lit().slice(0, 1), ['crate']);
  hook();
  idle(40);
  assert.equal(snap.camp.pz.p[0], 1, `the crate holds the plate down, at ${snap.camp.hc[0]}`);
  assert.equal(snap.camp.pz.g[0], 0, 'and the grate is up');

  assert.equal(road.gates.length, 1, 'one gate (Dec 17, Adrian)');

  // Three rings over the flooded hall, the guard under the last one, then a jump down to his floor.
  stand(2800, 300, 1);
  for (const n of [1, 2, 3]) {
    assert.equal(lit()[0], 'ring', `ring ${n} is lit`);
    hook();
    assert.equal(Math.round(me.x), road.rings[n].x, `hanging from ring ${n}`);
  }
  assert.equal(lit()[0], 'foe', 'from the last ring, the guard below');
  hook();
  idle(40);
  assert.ok(!foes().includes(2), `reeled off his floor: yk ${snap.camp.yk}, ${JSON.stringify(r.game.players.slice(1).map((p) => [p.id, Math.round(p.x), Math.round(p.y), p.hk]))}, lit ${JSON.stringify(lit())}, cd ${me.cd2}`);
  assert.ok(snap.camp.ln?.[3], 'still hanging');
  leapRight();
  assert.ok(me.g && me.y === 420 && me.x > 3700, `down on his floor, at ${me.x},${me.y}`);
  assert.equal(falls, 0);

  // The raft: reel it over, step on, and it carries you to the lookouts' bank. Reel them in on the way.
  stand(4130, 420, 1);
  assert.equal(lit()[0], 'raft', 'the raft is in reach from the end of the floor');
  hook();
  idle(80);
  assert.equal(snap.camp.hr[0], road.rafts[0].to, 'reeled in to your side');
  for (let i = 0; i < 20; i++) press(KEY.RIGHT);
  idle(4);
  let yanks = snap.camp.yk;
  for (let i = 0; i < 400 && snap.camp.hr[0] !== road.rafts[0].home; i++) {
    if (lit()?.[0] === 'foe' && me.cd2 === 0) hook();
    else press(0);
  }
  assert.equal(snap.camp.hr[0], road.rafts[0].home, 'carried across');
  assert.equal(falls, 0, 'nobody knocked you off the raft');
  assert.ok(snap.camp.yk > yanks, 'reeled in a lookout from the raft');
  yanks = snap.camp.yk;
  for (let i = 0; i < 60 && foes().some((id) => id === 3 || id === 4); i++) {
    if (lit()?.[0] === 'foe' && me.cd2 === 0) hook();
    else press(0);
  }

  // Up a ring to the high ledge, the guard on it reeled in.
  stand(4990, 420, 1);
  assert.equal(lit()[0], 'ring');
  hook();
  press(KEY.DOWN);
  idle(20);
  assert.ok(me.g && me.y === 195, `let go onto the high ledge, at ${me.x},${me.y}`);
  for (let i = 0; i < 90 && snap.camp.yk < 5; i++) {
    if (lit()?.[0] === 'foe' && me.cd === 0) hook();
    else press(KEY.RIGHT);
  }
  idle(40);
  assert.ok(!foes().includes(5), 'the guard up top went over your shoulder into the water');
  // Harry's pet (Dec 18): a hill in the water with one more ring in it, in reach only from its top. It's on a collar: hooked, the road is over
  // (beast.js takes it from there), never a fall.
  idle(ROAD_HOOK_CD);
  const pet = road.rings.findIndex((q) => q.pet);
  stand(road.checks.at(-1).x, road.checks.at(-1).y, 1);
  assert.ok(lit()?.[0] !== 'ring' || lit()[1] !== road.rings[pet].x, 'not from the ledge');
  for (let i = 0; i < 160 && me.x < 6040; i++) press(KEY.RIGHT);
  leapRight();
  assert.ok(me.g && me.x > 6190, `one jump onto the hill, at ${me.x},${me.y}`);
  for (let i = 0; i < 90 && !(lit()?.[0] === 'ring' && lit()[1] === road.rings[pet].x); i++) press(KEY.RIGHT);
  assert.ok(me.g && me.x >= road.rings[pet].x - 420 && me.x < road.pet.x + 190, `the ring in reach from its top, at ${me.x},${me.y}`);
  hook();
  assert.equal(snap.camp.ph, 'pet', 'it wakes');
  assert.equal(snap.camp.ln?.[0], 'ring', 'his line still on it');
  const held = [me.x, me.y];
  for (let i = 0; i < 30; i++) press(KEY.RIGHT);
  assert.deepEqual([me.x, me.y], held, 'and the road stands still');
  assert.equal(falls, 0);

  // The far shore (SHORE_ROAD), past the canal: nothing to hook where you climb out.
  useMap(0);
  r = createRoad({ ...stop, road: SHORE_ROAD }, ANGLER, (m) => (snap = m));
  seq = 0;
  me = r.game.players[0];
  idle(4);
  assert.ok(me.x === 6500 && me.g && me.y === 345, 'on her stone past the water');
  assert.equal(lit(), null, 'nothing to hook there');
  // Shade's dark: a ring over the water, a step down, a last ring up, and the way in.
  for (let i = 0; i < 160 && me.x < 6780; i++) press(KEY.RIGHT);
  leapRight();
  assert.ok(me.g && me.y === 345 && me.x > 6890, `over the gap into the dark, at ${me.x},${me.y}`);
  for (const [x, y, ring] of [[7300, 345, 0], [8470, 345, 1]]) {
    stand(x, y, 1);
    assert.deepEqual(lit().slice(0, 1), ['ring'], `ring ${ring} is lit in the dark`);
    hook();
    assert.equal(Math.round(me.x), SHORE_ROAD.rings[ring].x);
    press(KEY.DOWN);
    idle(20);
    assert.ok(me.g && me.y === 270, `let go onto the floor under ring ${ring}, at ${me.x},${me.y}`);
  }
  for (let i = 0; i < 160 && snap.camp.ph !== 'goal'; i++) press(KEY.RIGHT);
  assert.equal(snap.camp.ph, 'goal', `walked into Shade’s smoke, at ${me.x}`);
  assert.equal(falls, 0, 'not one fall the whole way');

  // Nothing out of reach ever lights up.
  assert.ok(GRAB_REACH < 600);
  console.log('The Drowned Way: every hook beat works in the real room');
  useMap(0);
}

// ---------- Area 16, the Mechanic Cave: William's factory as Shade (Adrian, Nov 7; rebuilt Nov 29 from his drawing) ----------
{
  // The ring lock: every position can be opened, and his door starts 5 turns from open.
  const key = (s) => s.join();
  const far = new Map([[key([0, 0, 0]), 0]]);
  for (let q = [[0, 0, 0]]; q.length; ) {
    const next = [];
    for (const s of q) for (let ring = 0; ring < 3; ring++) for (const d of [1, -1]) {
      const t = turnRings(s, ring, d);
      if (!far.has(key(t))) {
        far.set(key(t), far.get(key(s)) + 1);
        next.push(t);
      }
    }
    q = next;
  }
  assert.equal(far.size, NOTCHES ** 3, 'every position of the rings can be reached');
  assert.equal(far.get(key(RING_START)), 5, 'his back door is 5 turns from open');
  assert.ok(ringsOpen([0, 0, 0]) && !ringsOpen(RING_START));

  // The gear lock: one or two ways to open it, each using five of the tray's six gears; the empty board is shut.
  const free = GEAR_PEGS.map((p, i) => (p.fixed ? -1 : i)).filter((i) => i >= 0);
  const opens = [];
  const put = GEAR_PEGS.map(() => 0);
  const used = [0, 0, 0, 0];
  (function rec(k) {
    if (k === free.length) {
      if (judgeGears(GEAR_PEGS, put).state === 'open') opens.push(put.slice());
      return;
    }
    for (let r = 0; r <= 3; r++) {
      if (r && (used[r] >= GEAR_STOCK[r] || !fits(GEAR_PEGS, put, free[k], r))) continue;
      put[free[k]] = r;
      used[r]++;
      rec(k + 1);
      used[r]--;
      put[free[k]] = 0;
    }
  })(0);
  assert.ok(opens.length >= 1 && opens.length <= 2, `the gear lock opens ${opens.length} ways`);
  for (const s of opens) assert.equal(s.filter(Boolean).length, 5, 'every way uses five gears');
  assert.equal(judgeGears(GEAR_PEGS, GEAR_PEGS.map(() => 0)).state, 'shut');
  const bellAt = GEAR_PEGS.findIndex((p) => p.role === 'bell');
  assert.ok(GEAR_PEGS.some((p, i) => !p.fixed && [1, 2, 3].some((r) => fits(GEAR_PEGS, GEAR_PEGS.map(() => 0), i, r) && Math.abs(Math.hypot(p.x - GEAR_PEGS[bellAt].x, p.y - GEAR_PEGS[bellAt].y) - r - 1) < 1e-6)), 'the bell can be rung, so it is a real trap');
  // The hint's answer (Dec 12): it opens, and no part of it, in any order, rings the bell or jams.
  const answer = GEAR_PEGS.map(() => 0);
  for (const [i, r] of GEAR_ANSWER) answer[i] = r;
  assert.equal(judgeGears(GEAR_PEGS, answer).state, 'open', 'the hints finish the door');
  for (let m = 0; m < 1 << GEAR_ANSWER.length; m++) {
    const part = GEAR_PEGS.map(() => 0);
    GEAR_ANSWER.forEach(([i, r], k) => (m >> k) & 1 && (part[i] = r));
    assert.ok(!['bell', 'jam'].includes(judgeGears(GEAR_PEGS, part).state), `hint gears ${m} ring or jam`);
  }

  const stop = STOPS[15];
  const road = stop.road;
  assert.equal(stop.as, SHADE, 'played as Shade');
  assert.equal(STOPS[14].hero, SHADE, 'straight after her fight');
  assert.equal(road.exit, undefined, 'no arch rises on her ledge');
  assert.ok(road.factory, 'his factory');
  assert.equal(road.checks.length, 9, 'nine flags');
  usePlatforms(road.platforms);
  const floor = (o) => road.platforms.some((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  for (const v of road.vaults) assert.ok(floor(v), `his door at ${v.x} stands on a floor`);
  for (const h of road.hounds) assert.ok(floor(h), `the dog at ${h.x} lies on a floor`);
  for (const c of road.checks) assert.ok(floor(c), `the flag at ${c.x},${c.y} stands on a floor`);
  // No double jump from anything under a storey reaches the storey over it (the stairs are the only way up).
  const all = [...road.platforms, ...HM.MOVERS.flatMap((m) => [{ x: m.x, y: m.y, w: m.w }, { ...moverAt(m, 1e9), w: m.w }, { x: m.ax === 'x' ? m.to : m.x, y: m.ax === 'y' ? m.to : m.y, w: m.w }])];
  for (const c of road.platforms.filter((p) => p.ceil)) for (const p of all) {
    // A doorway's head (Nov 30) is a ceiling only so you can't jump into the wall; the floor under it is the doorway's.
    if (c.look === 'lintel' || p.ramp || p.y <= c.y || p.x + p.w <= c.x || p.x >= c.x + c.w) continue;
    assert.ok(p.y - c.y > 170, `the floor at ${p.x},${p.y} can't jump up into the storey at ${c.y}`);
  }
  // No flag where a watcher, a dog, a beam or a machine is.
  for (const c of road.checks) for (const w of road.watch) {
    const reach = w.rail ? [w.x, w.rail.to] : [w.x, w.x];
    const dx = Math.max(reach[0] - c.x, 0, c.x - reach[1]);
    const a = Math.atan2(c.y - 22 - w.y, c.x - w.x);
    // A rail's light is a cone like the game's (campaign.js inCone): it looks down, it doesn't see up (Dec 1: the storeys came closer).
    // One that spins (Dec 5) sees every way.
    const inside = Math.hypot(dx, c.y - 22 - w.y) < w.reach && (w.spin || Math.abs(a - w.a) < w.sweep + WATCH_HALF);
    assert.ok(!inside, `the flag at ${c.x} is out of sight of the watcher at ${w.x}`);
  }
  for (const c of road.checks) for (const h of road.hounds.filter((o) => !o.sleep && !o.eat)) {
    // Dec 5: the packs sit or stand still (no beat), looking one way.
    const near = h.from === undefined ? ((c.x - h.x) * (h.f ?? -1) > 0 ? Math.abs(c.x - h.x) : Infinity) : Math.max(h.from - c.x, 0, c.x - h.to);
    assert.ok(Math.abs(c.y - h.y) >= 90 || near > HOUND_SEE + 20, `the flag at ${c.x} is out of sight of the dog at ${h.x}`);
  }
  for (const c of road.checks) for (const h of road.hounds.filter((o) => o.sleep || o.eat)) assert.ok(Math.abs(c.y - h.y) >= 90 || Math.abs(c.x - h.x) > 120, `the flag at ${c.x} is clear of the dog at ${h.x}`);
  // Dec 5: the Shroud Hall at the start; you leave it by its right ledge and the door's sill.
  assert.ok(road.hall < 0 && road.start.x < road.hall + 946 && floor(road.start), 'you start in her hall');
  const sill = road.platforms.find((p) => p.ledge && p.x === 935 + road.hall);
  assert.ok(sill && sill.y === 270, 'the sill through the door out');
  // Its stretch doubles back (`zig`): walked in its own order, from her ledge to his back hall's floor.
  const way = [road.platforms.find((p) => p.ledge && !p.off && !p.zig), ...road.platforms.filter((p) => p.zig), road.platforms.find((p) => p.fac && p.x === 1500)];
  for (let i = 1; i < way.length; i++) if (way[i].y !== way[i - 1].y || way[i].x !== way[i - 1].x + way[i - 1].w) assert.ok(hop(SNIPER, way[i - 1], way[i], road.platforms) !== null, `Mechanic Cave: hop from ${way[i - 1].x},${way[i - 1].y} to ${way[i].x},${way[i].y}`);
  for (const c of road.checks) for (const b of road.beams) assert.ok(c.y !== b.y || Math.abs(c.x - b.x) > 60 && (b.to === undefined || c.x < b.x - 60 || c.x > b.to + 60), `no beam on the flag at ${c.x}`);
  for (const c of road.checks) for (const m of [...HM.SAWS, ...HM.LADLE.crane.moulds.map((x) => ({ x, y: HM.L1 }))]) assert.ok(c.y !== m.y || Math.abs(c.x - m.x) > 80, `no machine on the flag at ${c.x}`);
  // His cameras don't see through a storey, nor through his car or trolley; the garden's leaves hide you, the steam only while it blows.
  const kit = road.watch.find((w) => w.x === 6090);
  assert.ok(blocked(road.platforms, kit.x, kit.y, kit.x, HM.L1 - 20) && !blocked(road.platforms, 2400, road.watch[0].y, 2400, HM.L1 - 20), 'a storey blocks a camera');
  for (const id of ['car', 'ladder']) {
    const m = HM.MOVERS.find((o) => o.id === id);
    const at = moverAt(m, 0);
    const under = [{ x: at.x, y: at.y, w: m.w, mover: m }];
    assert.ok(m.cover && blocked(under, at.x + m.w / 2, at.y - 150, at.x + m.w / 2, at.y + 60), `under his ${id}, his cameras can't see you`);
  }
  assert.ok(hiddenAt(3740, HM.LAWN, 0) && !hiddenAt(3640, HM.LAWN, 0));
  const steam = HM.HIDES.find((h) => h.kind === 'steam');
  assert.ok(hiddenAt(steam.x + 20, steam.y, 0) && !hiddenAt(steam.x + 20, steam.y, steam.on + 1), 'the steam hides you only while it blows');

  let snap = null;
  const r = createRoad(stop, SHADE, (m) => (snap = m));
  const me = r.game.players[0];
  let seq = 0;
  const press = (b) => {
    r.send(JSON.stringify({ s: ++seq, b }));
    r.tick();
  };
  const idle = (n) => {
    for (let i = 0; i < n; i++) press(0);
  };
  const stand = (x, y, f = 1) => Object.assign(me, { x, y, vx: 0, vy: 0, g: true, j: 2, f, i: 0, iv: 0, cd: 0, cd2: 0 });
  const vanish = () => {
    press(KEY.SKILL2);
    assert.ok(me.iv > 0, 'vanished');
  };
  const after = (n) => idle(ALARM_STEPS + 2 + n);

  // Her vanish: 5 s unseen, then a 2 s wait that only starts once she can be seen again.
  stand(1450, 432);
  vanish();
  let unseen = 1;
  for (; me.iv > 0 && unseen < 400; unseen++) {
    assert.equal(me.cd2, ROAD_VANISH_CD, 'no wait runs while you are unseen');
    press(0);
  }
  assert.ok(Math.abs(unseen - ROAD_VANISH) <= 2, `unseen for 5 s: ${unseen} steps`);
  let wait = 0;
  for (; me.cd2 > 0 && wait < 400; wait++) press(0);
  assert.ok(Math.abs(wait - ROAD_VANISH_CD) <= 2, `then a real 2 s wait: ${wait} steps`);

  // His back door: shut until the lock is cracked, and only from the door; its walls stop under the storey over it.
  const [back, last] = road.vaults;
  assert.ok(Math.min(...r.game.walls.filter((w) => w.vault === 1).map((w) => w.y - WALL_H)) > HM.L2 + HM.SLAB, 'the back door stops under the beam hall');
  assert.ok(Math.min(...r.game.walls.filter((w) => w.vault === 2).map((w) => w.y - WALL_H)) < last.y - 600, 'the last door can’t be climbed over');
  stand(back.x - 200, HM.L1);
  for (let i = 0; i < 60; i++) press(KEY.RIGHT);
  assert.ok(me.x < back.x, `the shut door stops you, at ${me.x}`);
  stand(back.x - 60, HM.L1);
  r.send(JSON.stringify({ unlock: 0 }));
  idle(2);
  assert.equal(snap.camp.lk, 1, 'cracked at the door');
  for (let i = 0; i < 30; i++) press(KEY.RIGHT);
  const flagIn = road.checks.findIndex((c) => c.x > back.x);
  assert.ok(me.x > back.x + 60 && snap.camp.at === flagIn, 'walked through to the flag past his door');

  // A camera sees you while you can be seen: the alarm, then back to the flag. Unseen, it never does.
  const cam = road.watch[1];
  stand(cam.x, HM.L1);
  // Vanished: his parts-store dog (Nov 30) can't see you, the camera can.
  vanish();
  let seenAt = -1;
  for (let i = 0; i < 400 && seenAt < 0; i++) {
    press(0);
    if (snap.camp.ph === 'alarm') seenAt = i;
  }
  assert.ok(seenAt >= 0, 'the camera found you');
  after(0);
  assert.equal(Math.round(me.x), road.checks[flagIn].x, 'back at the flag past his door');
  assert.equal(snap.camp.lk, 1, 'and the door you cracked stays open');
  // Nov 30: a camera takes CAM_SEE steps to be sure; a moment in its cone and out again doesn't set it off.
  assert.ok(seenAt >= CAM_SEE - 2, `the camera took ${seenAt} steps to be sure`);
  // Under his overhead line's items, the camera over them can't see you; between two items it can.
  for (const L of HM.LINES) {
    const floorY = L.y > HM.L2 ? HM.L1 : HM.L2;
    // The camera in the line's own room (Dec 1: the storeys came closer, the one below is no longer far).
    const mine = road.watch.filter((w) => w.y < floorY && w.y > floorY - HM.ROOM);
    const cam = mine.reduce((a, w) => (Math.abs(w.x - (L.x0 + L.x1) / 2) < Math.abs(a.x - (L.x0 + L.x1) / 2) ? w : a));
    const items = HM.lineItems(L, 0);
    const ix = items.find((x) => x >= L.x0 && x + L.w <= L.x1);
    assert.ok(ix !== undefined && underLine(ix + L.w / 2, cam.y, ix + L.w / 2, floorY - 18, 0, 0), `under a ${L.look} on its line, hidden`);
    assert.ok(!underLine(ix + L.w + 10, cam.y, ix + L.w + 10 + Math.min(40, (L.gap - L.w) / 4), floorY - 18, 0, 0), `between two ${L.look}s, seen`);
  }
  // Vanished, his camera still finds you (Adrian, Nov 30: the vanish is for his dogs).
  stand(cam.x, HM.L1);
  vanish();
  for (let i = 0; i < 400 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'a vanish doesn’t hide you from a camera');
  after(0);
  // Dec 1 (Adrian: "I can just dash on cameras"): a dash doesn't hide you from one, and in its light it has you in a few steps.
  stand(cam.x, HM.L1);
  let lit = -1;
  let k = 0;
  for (; k < 400 && snap.camp.ph !== 'alarm'; k++) {
    Object.assign(me, { x: cam.x, y: HM.L1, g: true, dc: 0, b: 0 });
    press(KEY.DASH);
    if (lit < 0 && snap.camp.sv.w[1][3]) lit = k;
  }
  assert.ok(lit >= 0 && snap.camp.ph === 'alarm' && k - lit <= Math.ceil(CAM_SEE / CAM_DASH) + 1, `dashing in its light, found ${k - lit} steps after it saw you`);
  after(0);
  // Dec 5 (Adrian): the bridge's rail camera turns the whole way round, up at his lamps and tank too.
  const spinner = road.watch.findIndex((w) => w.spin);
  let up = 0;
  for (let i = 0; i < 300; i++) {
    press(0);
    up = Math.min(up, Math.sin(snap.camp.sv.w[spinner][1]));
  }
  assert.ok(spinner >= 0 && up < -0.95, `the rail camera looks straight up at some point (${up.toFixed(2)})`);
  const al = snap.camp.al;

  // A sleeping dog: vanished, you walk right over him; seen up close, he wakes.
  const greg = road.hounds[0];
  stand(greg.x - 150, HM.L1);
  vanish();
  for (let i = 0; i < 50; i++) press(KEY.RIGHT);
  assert.ok(me.x > greg.x + 100 && snap.camp.al === al, `walked over him, at ${me.x}`);
  stand(greg.x - 60, HM.L1);
  for (let i = 0; i < 3 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'seen up close, he wakes');
  after(0);

  // Dec 5, the packs before his door. Sat or stood, a dog sees ahead the way it looks, not behind; at his bowl, only up close.
  const pack = road.hounds.filter((h) => h.pose);
  assert.ok(pack.length >= 4 && road.hounds.some((h) => h.eat) && road.hounds.filter((h) => h.sleep && h.x < 1500).length >= 2, 'two packs: sleepers, lookers, an eater');
  // Behind the first pack's lookers (they look back at the hall), nobody sees you.
  const first = pack.filter((h) => h.x < 500);
  stand(Math.max(...first.map((h) => h.x)) + 60, first[0].y);
  idle(3);
  assert.notEqual(snap.camp.ph, 'alarm', 'behind the lookers, unseen');
  // In front of the guard, seen.
  const guard = pack.find((h) => h.x > 1000);
  stand(guard.x + (guard.f ?? -1) * 180, guard.y);
  for (let i = 0; i < 3 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'in front of the guard, seen');
  after(0);
  const eater = road.hounds.find((h) => h.eat);
  // Out of the guard's sight (behind him), the eater sees you only up close.
  stand(eater.x + 140, eater.y);
  idle(3);
  assert.notEqual(snap.camp.ph, 'alarm', 'at his bowl he doesn’t see you from 140 off');
  stand(eater.x + 60, eater.y);
  for (let i = 0; i < 3 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'up close, the eater sees you');
  after(0);
  // Vanished, the whole first pack lets you walk through.
  const alPack = snap.camp.al;
  stand(road.checks[0].x + 250, road.checks[0].y);
  vanish();
  for (let i = 0; i < 90; i++) press(KEY.RIGHT);
  assert.ok(me.x > Math.max(...pack.filter((h) => h.x < 500).map((h) => h.x)) && snap.camp.al === alPack, `walked through the first pack unseen, at ${me.x}`);
  const poses = snap.camp.dg.filter((d) => d[7] >= 900 + HM.HOUNDS.length).map((d) => d[8]);
  assert.ok(poses.includes(1) && poses.includes(5) && poses.includes(2) && poses.includes(8), `the packs send their poses: ${poses}`);

  // The rolling ladder carries you.
  const lad = HM.MOVERS.find((m) => m.id === 'ladder');
  stand(moverAt(lad, r.game.tick + 1).x + lad.w / 2, lad.y);
  // On top of it his camera sees you, vanished or not: a fresh return's grace for the ride.
  me.i = 60;
  idle(1);
  const at0 = moverAt(lad, r.game.tick);
  const x0 = me.x;
  idle(40);
  const moved = moverAt(lad, r.game.tick).x - at0.x;
  assert.ok(me.y === lad.y && Math.abs(me.x - x0 - moved) < 2, `rode the ladder: ${me.x - x0} vs ${moved}`);

  // The garden pond is a fall.
  const fl = snap.camp.fl;
  stand((HM.POND[0] + 4105) / 2, HM.L1 - 40);
  me.g = false;
  for (let i = 0; i < 30 && snap.camp.fl === fl; i++) press(0);
  assert.equal(snap.camp.fl, fl + 1, 'into the pond');

  // The forge's pot and the shop's saws don't care that you've vanished; the brake lever stops the saws.
  const saw = HM.SAWS[0];
  let fl2 = snap.camp.fl;
  stand(saw.x, saw.y);
  for (let i = 0; i < 120 && snap.camp.fl === fl2; i++) press(0);
  assert.equal(snap.camp.fl, fl2 + 1, 'the saw got you');
  const brake = HM.LEVERS.find((l) => l.kind === 'brake');
  stand(brake.x, brake.y);
  idle(1);
  assert.equal(snap.camp.hl, HM.LEVERS.indexOf(brake), 'at the lever');
  press(KEY.SHOOT);
  assert.ok(snap.camp.hm.br > 0 && !r.game.bullets.some((b) => b.o === me.id), 'pulled, not fired');
  const st = snap.camp.hm.st;
  idle(10);
  assert.equal(snap.camp.hm.st, st, 'the shop stands still');
  fl2 = snap.camp.fl;
  // Dec 5: the forge's ladle pours on its moulds (was two pots), and drips off its back lip, never under its middle.
  stand(HM.LADLE.crane.moulds[0], HM.L1);
  vanish();
  for (let i = 0; i < 900 && snap.camp.fl === fl2; i++) press(0);
  assert.equal(snap.camp.fl, fl2 + 1, 'the ladle poured on you, vanished or not');
  let drips = 0;
  for (let t = 0; t < 900; t++) for (const [x, y] of HM.ladleDrips(HM.LADLE, t)) {
    drips++;
    if (y > HM.L1 - PH - 4) assert.ok(Math.abs(x - HM.craneAt(HM.LADLE, t).x) > PW / 2 + 2, `a drop off the ladle lands on whoever rides under it at ${t}`);
  }
  assert.ok(drips > 0, 'the ladle drips on its full runs');

  // Dec 5 (Adrian): the right stairwell is his lift. In it, J takes you up (not a shot); it holds 3 s, then J shows again to go down;
  // its gates keep you out of the shaft where the car isn't, and in the car while it moves.
  stand(6560, HM.L1);
  me.i = 999; // the hall is in his cameras' sight, vanished or not
  idle(1);
  assert.equal(snap.camp.lj, 0, 'no J outside the lift');
  for (let i = 0; i < 60 && me.x < HM.LIFT_X + 60; i++) press(KEY.RIGHT);
  idle(1);
  assert.equal(snap.camp.lj, 1, `J shows in the lift, at ${me.x}`);
  press(KEY.SHOOT);
  assert.ok(!r.game.bullets.some((b) => b.o === me.id), 'J works the lift, not the gun');
  for (let i = 0; i < 20; i++) press(KEY.LEFT);
  assert.ok(me.x > HM.LIFT_X, `its gate keeps you in while it goes, at ${me.x}`);
  for (let i = 0; i < 200 && me.y !== HM.L2; i++) press(0);
  assert.ok(me.g && me.y === HM.L2, `the lift took you up, at ${me.x},${me.y}`);
  idle(1);
  assert.equal(snap.camp.lj, 0, 'no J while it holds');
  idle(HM.LIFT_WAIT);
  assert.equal(snap.camp.lj, 1, 'J again after 3 s, to go down');
  for (let i = 0; i < 120 && !(me.g && me.y === HM.L2 && me.x < 6590); i++) press(KEY.LEFT);
  assert.ok(me.g && me.y === HM.L2 && me.x < 6590, `out onto the kitchen floor, at ${me.x},${me.y}`);
  // Down on a storey never drops you.
  press(KEY.DOWN);
  idle(4);
  assert.equal(me.y, HM.L2, 'Down keeps you on the storey');
  // With the car up, the hall's gate keeps you out of the empty shaft.
  stand(6560, HM.L1);
  for (let i = 0; i < 40; i++) press(KEY.RIGHT);
  assert.ok(me.x < HM.LIFT_X && me.y === HM.L1, `the gate stops you, at ${me.x}`);

  // His control room's camera (Dec 5, where the turret was): out in the open it finds you, behind a relay cabinet it never does.
  const cctv = road.watch.at(-1);
  const hide = HM.BAGS[0] + HM.CAB.w / 2 + 12;
  assert.ok(behindCab(cctv.x, cctv.y, hide, HM.L2 - 18) && !behindCab(cctv.x, cctv.y, 3060, HM.L2 - 18), 'a relay cabinet blocks the control room camera');
  stand(3060, HM.L2, -1);
  for (let i = 0; i < 400 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'the control room camera found you in the open');
  after(0);
  stand(hide, HM.L2, -1);
  for (let i = 0; i < 400 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.ok(snap.camp.ph !== 'alarm' && Math.abs(me.x - hide) < 1, `hidden behind his relay cabinet, at ${me.x}`);

  // Up the stairs left of the turret bench and right into the beam hall over it (Nov 30); past them, his rock.
  stand(2790, HM.L2, -1);
  me.i = 999;
  const mid2 = (HM.L2 + HM.L3) / 2;
  for (let i = 0; i < 120 && !(me.g && me.y === mid2); i++) press(KEY.LEFT);
  assert.ok(me.g && me.y === mid2, `up to the left landing, at ${me.x},${me.y}`);
  for (let i = 0; i < 120 && !(me.g && me.y === HM.L3 && me.x > 2760); i++) press(KEY.RIGHT);
  assert.ok(me.g && me.y === HM.L3 && me.x > 2760, `into the beam hall, at ${me.x},${me.y}`);
  stand(2420, HM.L2, -1);
  me.i = 999;
  for (let i = 0; i < 60; i++) press(KEY.LEFT);
  assert.ok(me.x > HM.ROCK_WALLS[0].x - 40 && me.y === HM.L2, `his rock stops you, at ${me.x}`);

  // His beams on the way right: seen, the first one sets it off; vanished, you pass all of them.
  const beam = road.beams[0];
  stand(beam.x - 60, HM.L3);
  for (let i = 0; i < 30 && snap.camp.ph !== 'alarm'; i++) press(KEY.RIGHT);
  assert.equal(snap.camp.ph, 'alarm', 'walked into a beam');
  after(0);
  const before = snap.camp.al;
  stand(beam.x - 60, HM.L3);
  vanish();
  for (let i = 0; i < 100; i++) press(KEY.RIGHT);
  assert.ok(me.x > road.beams[4].x + 20 && snap.camp.al === before, `through all five, unseen, at ${me.x}`);

  // Across the cavern (Adrian, Nov 30): a double jump does the tank. Dec 5 (Adrian): a small lamp frame in the gap to his lamps,
  // which took a double jump and a dash, so each side is a jump.
  const hall = road.platforms.find((p) => p.ceil && p.y === HM.L3 && p.x === 2750);
  const [mid, rig] = road.platforms.filter((p) => p.look === 'rig').sort((p, q) => p.x - q.x);
  const tank = road.platforms.find((p) => p.look === 'tank');
  assert.ok(hop(SHADE, hall, mid, road.platforms) !== null && hop(SHADE, mid, rig, road.platforms) !== null, 'the small lamp frame halves the gap');
  assert.ok(hop(SHADE, rig, tank, road.platforms) !== null, 'the tank takes a double jump: no second dash to wait for');
  usePlatforms(road.platforms);

  // The laser run (Dec 5, Adrian: "the hardest one"): stand in it or run straight through and a laser has you, vanished or not;
  // keep a gap's pace, or dash through one (Dec 12, Adrian, as with his beams), and you're through. No flag in it.
  const LZ = HM.LASERS;
  for (const c of road.checks) assert.ok(c.y !== LZ.y || c.x < LZ.x0 - 40 || c.x > LZ.x1 + 40, `no laser on the flag at ${c.x}`);
  let fl3 = snap.camp.fl;
  stand((LZ.x0 + LZ.x1) / 2, LZ.y);
  vanish();
  for (let i = 0; i < 200 && snap.camp.fl === fl3; i++) press(0);
  assert.equal(snap.camp.fl, fl3 + 1, 'stood still in the lasers, vanished');
  fl3 = snap.camp.fl;
  stand(LZ.x0 - 20, LZ.y);
  for (let i = 0; i < 200 && snap.camp.fl === fl3; i++) press(KEY.RIGHT);
  assert.equal(snap.camp.fl, fl3 + 1, 'ran straight through the lasers');
  // A dash from the middle of the run crosses lasers and nothing has you while it lasts (stopped a step before it ends).
  fl3 = snap.camp.fl;
  stand((LZ.x0 + LZ.x1) / 2 - 100, LZ.y);
  let crossed = 0;
  press(KEY.DASH);
  while (me.i > 1) {
    if (HM.lasersAt(r.game.tick, HM.laserGap(snap.camp.hm.lz)).some((x) => Math.abs(me.x - x) < PW / 2 + 2)) crossed++;
    press(0);
  }
  assert.ok(crossed > 0 && snap.camp.fl === fl3, `dashed through the lasers unseen (${crossed} steps in one)`);
  // Keeping pace: wait at the housing for one to come out, then hold the middle of the gap behind it.
  fl3 = snap.camp.fl;
  stand(LZ.x0 - 20, LZ.y);
  while (!HM.lasersAt(r.game.tick).some((x) => x > LZ.x0 + 24 && x < LZ.x0 + 30)) press(0);
  for (let i = 0; i < 900 && me.x < LZ.x1 + 30 && snap.camp.fl === fl3; i++) {
    const gap = HM.laserGap(snap.camp.hm.lz);
    const ahead = HM.lasersAt(r.game.tick + 1, gap).find((x) => x > me.x);
    const to = ahead === undefined ? Infinity : ahead - gap / 2;
    press(me.x < to - 3 ? KEY.RIGHT : me.x > to + 3 ? KEY.LEFT : 0);
  }
  assert.ok(snap.camp.fl === fl3 && me.x > LZ.x1 + 30, `kept the lasers' pace and came out, at ${me.x}`);
  // Adrian, Dec 5: every 7 losses to them the gaps get bigger, twice.
  assert.equal(snap.camp.hm.lz, 2, 'both losses to the lasers counted');
  assert.deepEqual([0, 6, 7, 13, 14, 99].map(HM.laserGap), [72, 72, 84, 84, 100, 100], 'the gaps widen after 7 and 14 losses');
  for (let k = 0; k < 12; k++) {
    stand((LZ.x0 + LZ.x1) / 2, LZ.y);
    for (let i = 0; i < 200 && snap.camp.ph !== 'alarm'; i++) press(0);
    after(0);
  }
  assert.equal(snap.camp.hm.lz, 14, 'fourteen losses counted');
  assert.equal(HM.lasersAt(r.game.tick, HM.laserGap(snap.camp.hm.lz)).reduce((d, x, i, xs) => (i ? x - xs[i - 1] : d), 0), 100, 'the widest gaps now');

  // The lockdown: past its line the shutters drop behind one another; shut out, the house has you, and it lifts again at the flag.
  stand(HM.LOCKDOWN.from + 20, HM.L3);
  idle(1);
  assert.ok(snap.camp.hm.sh >= 0, 'the lockdown starts');
  for (let i = 0; i < 200 && snap.camp.ph !== 'alarm'; i++) press(0);
  assert.equal(snap.camp.ph, 'alarm', 'shut out');
  after(0);
  assert.equal(snap.camp.hm.sh, -1, 'lifted again');
  // Run it with a dash and you're through before the last one drops.
  stand(HM.LOCKDOWN.from + 20, HM.L3);
  for (let i = 0; i < 90; i++) press(KEY.RIGHT | (i === 20 ? KEY.DASH : 0));
  assert.ok(me.x > HM.LOCKDOWN.shutters.at(-1).x + 10 && snap.camp.ph === 'road', `ran the lockdown, at ${me.x}`);

  // His last lock: nothing watches it, then the way out.
  const alarmsThen = snap.camp.al;
  stand(last.x - 60, HM.L3);
  idle(200);
  assert.equal(snap.camp.al, alarmsThen, 'nothing sees you work the last lock');
  r.send(JSON.stringify({ unlock: 1 }));
  idle(2);
  assert.equal(snap.camp.lk, 2, 'his door is open');
  // Dec 6: his door is a lift at the balcony's end; walking into it isn't the goal, J in it is.
  for (let i = 0; i < 120; i++) press(KEY.RIGHT);
  assert.ok(snap.camp.tj && snap.camp.ph === 'road', `stood in his lift, not gone up yet, at ${me.x}`);
  assert.ok(me.x < HM.TOP_LIFT.x + HM.TOP_LIFT.w, 'the car’s far side stops you');
  press(KEY.SHOOT);
  assert.equal(snap.camp.ph, 'goal', `J in his lift takes you up, at ${me.x}`);
  console.log('Mechanic Cave: the locks, the storeys and stairs, every camera, dog, beam, machine, lever and the lockdown work in the real room');
  useMap(0);
}

// Area 3's end (Dec 12, Adrian's "B"): the Boss's last life never goes over. Past a lip and on his way down, he's caught on its edge and
// the fight ends there for the page's film; his other lives fall as usual.
{
  const fight = () => {
    let last = null;
    const room = createFight(STOPS[2], SNIPER, (m) => (last = m));
    room.send(JSON.stringify({ s: 1, b: 0 }));
    room.send('{"go":1}');
    for (let n = 0; n < 60; n++) room.tick();
    return { room, boss: room.game.players[1], get last() { return last; } };
  };
  const fl = MAPS[STOPS[2].map].platforms[0];
  for (const [x, lip] of [[fl.x + fl.w + 10, fl.x + fl.w - LIP_IN], [fl.x - 10, fl.x + LIP_IN]]) {
    const f = fight();
    f.boss.lives = 1;
    Object.assign(f.boss, { x, y: fl.y + 3, vx: 0, vy: 1, g: false });
    f.room.tick();
    assert.equal(f.last.camp.ph, 'flee', 'caught on the lip, the fight ends');
    assert.equal(f.last.camp.fx, lip, 'on the lip he went over');
    assert.equal(f.room.game.players.length, 1);
    useMap(0);
  }
  const f = fight();
  f.boss.lives = 2;
  Object.assign(f.boss, { x: fl.x + fl.w + 10, y: fl.y + 3, vx: 0, vy: 1, g: false });
  f.room.tick();
  assert.equal(f.last.camp.ph, 'fight', 'not on his other lives');
  useMap(0);
  // Dec 13: the hit that would carry him over ends it the moment it lands, still over the floor, his flight handed to the film.
  const h = fight();
  h.boss.lives = 1;
  Object.assign(h.boss, { x: fl.x + fl.w - 30, y: fl.y - 30, vx: 9, vy: -4, g: false, lt: STEPS_PER_SEC * 5 });
  h.room.tick();
  assert.equal(h.last.camp.ph, 'flee', 'the knock that would take him over ends the fight');
  assert.ok(h.last.camp.bf && h.last.camp.bf.vx > 0 && h.last.camp.bf.x < fl.x + fl.w, 'his flight goes to the film, from over the floor');
  useMap(0);
  const n = fight();
  n.boss.lives = 1;
  Object.assign(n.boss, { x: fl.x + 200, y: fl.y - 30, vx: 2, vy: -4, g: false, lt: STEPS_PER_SEC * 5 });
  n.room.tick();
  assert.equal(n.last.camp.ph, 'fight', 'a knock that lands him on the floor goes on');
  useMap(0);
}

// Area 13's end, "The Shutter" (Adrian, Nov 7): William gets away. No absorb, no unlock, no medal; Area 15 gives those.
{
  const i = STOPS.findIndex((s) => s.flees && s.hero === HANDLER);
  assert.equal(i, 16, 'Area 14 is the one he escapes from');
  assert.equal(STOPS[i].hero, HANDLER);
  assert.ok(!STOPS[i + 1].flees, 'Area 15 is not');
  assert.ok(!unlockedHeroes(i + 1).includes(HANDLER), 'clearing Area 14 does not unlock him');
  assert.ok(unlockedHeroes(STOPS.length).includes(HANDLER), 'Area 16 still does');
  const before = { done: i, gearK: SNIPER, gear: SHADE, bagSeen: true, fresh: [], diff: 'hard', medals: { [SHADE]: 'hard' }, met: [], name: '' };
  assert.deepEqual(finishStop(before, i), { ...before, done: i + 1, closet: ['top17', 'bot16', 'back17'] }, 'the area counts as cleared, and gives only the Handler’s pieces up to Hard (a boss who gets away counts)');

  let last = null;
  const room = createFight(STOPS[i], SNIPER, (m) => (last = m));
  room.send(JSON.stringify({ s: 1, b: 0 }));
  room.send('{"go":1}');
  for (let n = 0; n < 60; n++) room.tick();
  const me = room.game.players[0];
  const boss = room.game.players[1];
  boss.lives = 1;
  // Standing still on your floor, so a shot's knockback isn't still carrying you when it starts.
  Object.assign(me, { x: STOPS[i].start.you[0], y: STOPS[i].start.you[1], vx: 0, vy: 0 });
  Object.assign(boss, { x: 700, y: H + 200 });
  room.tick();
  assert.equal(last.camp.ph, 'flee', 'he gets away instead of falling');
  assert.equal(room.game.players.length, 1);
  assert.ok(Math.abs(last.camp.fx - 700) < 30, 'the escape knows where he went in');
  const x0 = me.x;
  room.send(JSON.stringify({ s: 2, b: KEY.RIGHT | KEY.SHOOT }));
  for (let n = 0; n < 30 * 20; n++) room.tick();
  assert.equal(last.camp.ph, 'flee', 'it waits for the page');
  assert.equal(me.x, x0, 'your keys do nothing while it plays');
  assert.equal(last.u.length, 0, 'no shots');
  useMap(0);
}

// Area 17's end (Adrian, Nov 8; rescue.js): Mae doesn't die. Kalpe takes her back, so no unlock or medal, and the room plays the escape.
{
  const i = STOPS.findIndex((s) => s.kind === 'fight' && s.hero === MAE);
  assert.equal(STOPS[i].flees, 'rescue');
  assert.ok(!unlockedHeroes(i + 1).includes(MAE), 'beating her unlocks nothing yet');
  let last = null;
  const room = createFight(STOPS[i], SNIPER, (m) => (last = m));
  room.send(JSON.stringify({ s: 1, b: 0 }));
  room.send('{"go":1}');
  for (let n = 0; n < 30; n++) room.tick();
  const boss = room.game.players[1];
  boss.lives = 1;
  Object.assign(boss, { x: 680, y: H + 200 });
  room.tick();
  assert.equal(last.camp.ph, 'flee', 'Kalpe takes her instead of her falling');
  assert.equal(room.game.players.length, 1, 'her guards go with her');
  useMap(0);
}

// Area 15, Mech William (docs/mech.md): open, on the Mech Bay, as William; beating him unlocks William, and his own face-off key.
{
  const C = await import('./site/campaign.js');
  const S = await import('./site/sim.js');
  const i = STOPS.findIndex((s) => s.name === 'Mech William');
  const stop = STOPS[i];
  assert.equal(stop.area, 19);
  assert.ok(stop.open && stop.map === C.MECH_BAY && stop.hero === HANDLER, 'Area 16 is open, on the Mech Bay, as William');
  assert.equal(STOPS[i - 2].hero, HANDLER, 'Area 14 is still William on foot');
  assert.ok(stop.intro.length === 4 && stop.again.length === 3 && stop.last && stop.lines.stage2, 'his lines are on the stop');
  // Meeting William in 13 doesn't make this a rematch. The suit-up's talk and its beat come first, every time (Adrian, Nov 8).
  const suit = stop.suit.length + 1;
  assert.equal(openingLines(stop, [HANDLER]).length, suit + 4);
  assert.equal(openingLines(stop, [C.meetKey(stop)]).length, suit + 1);
  assert.deepEqual(openingLines(stop, [])[stop.suit.length], { beat: 'suit' }, 'the suit-up after the talk');
  const won = finishStop({ ...loadSave(), done: i, diff: 'hard' }, i);
  assert.ok(unlockedHeroes(won.done).includes(HANDLER) && won.fresh.includes(HANDLER) && won.medals[HANDLER] === 'hard', 'beating him unlocks William, with a medal');

  // The room: he's the mech with full armour, no turrets (Dec 10, Adrian: too strong), and he does something big inside the first 12 s.
  const seen = [];
  let last = null;
  const room = createFight(stop, SNIPER, (m) => {
    last = m;
    seen.push(...m.x.map((f) => f.k));
  }, 'veryhard');
  const g = room.game;
  const boss = g.players[1];
  assert.ok(boss.mech && boss.ar === S.MECH_ARMOUR && g.mech, 'the mech, armoured');
  room.send(JSON.stringify({ go: 1 }));
  for (let t = 0; t < 30 * 12; t++) {
    Object.assign(g.players[0], { lives: 5 });
    room.tick();
  }
  assert.ok(!seen.includes('hatch') && g.turrets.length === 0, 'no turret out of his back (Dec 10)');
  assert.ok(['crouch', 'beamcharge', 'plant', 'chargeup', 'spinup', 'ventup'].some((k) => seen.includes(k)), 'a big move by 12 s');
  assert.ok(last.camp.mc && 'heat' in last.camp.mc, 'the page gets his state');
  assert.equal(boss.ar, S.MECH_ARMOUR, 'nobody shot him');
  // Dec 10 (Adrian): the hung barrels gone; J in the air by a crane hook catches it, A/D swing it, J lets go without firing, Space
  // jumps off; a hit knocks you off.
  {
    let lh = null;
    const rh = createFight(stop, SNIPER, (m) => (lh = m), 'easy');
    const gh = rh.game;
    const yh = gh.players[0];
    rh.send(JSON.stringify({ go: 1 }));
    for (let t = 0; t < 30 && lh?.camp?.ph !== 'fight'; t++) rh.tick();
    assert.ok(!gh.mech.barrels.some((o) => o.h), 'no barrel hangs');
    let n = 1;
    const key = (b) => {
      rh.send(JSON.stringify({ b, s: n++ }));
      rh.tick();
    };
    const [hx, ht, hl] = MH.HOOKS[1];
    const catchIt = () => {
      key(0);
      Object.assign(yh, { lives: 5, x: hx + 10, y: ht + hl + 46, vx: 0, vy: 0, g: false, ro: 0 });
      key(KEY.SHOOT);
    };
    const shots = () => gh.bullets.filter((q) => q.o === 0).length;
    const before = shots();
    catchIt();
    assert.ok(yh.ro === 2 && lh.camp.mc.hk.on === 1 && shots() === before, 'J by the hook catches it and never fires');
    let wide = 0;
    for (let t = 0; t < 40; t++) {
      key(KEY.RIGHT);
      wide = Math.max(wide, Math.abs(lh.camp.mc.hk.th[1]));
    }
    assert.ok(yh.ro === 2 && wide > 300, 'A/D swing it, hard (Dec 10, later: from a standstill too)');
    key(0);
    key(KEY.SHOOT);
    assert.ok(!yh.ro && lh.camp.mc.hk.on === -1 && shots() === before, 'J lets go, no shot');
    for (let t = 0; t < 20; t++) key(0);
    catchIt();
    key(0);
    key(KEY.JUMP);
    assert.ok(!yh.ro && yh.vy < -10, 'Space jumps off');
    for (let t = 0; t < 20; t++) key(0);
    catchIt();
    key(0);
    yh.i = 0;
    gh.bullets.push({ id: gh.nextId++, x: yh.x - 20, y: yh.y - 18, vx: 30, vy: 0, o: 1, t: 20, k: 8, g: S.PISTOL, red: 1, dmg: 1 });
    rh.tick();
    assert.ok(!yh.ro && lh.camp.mc.hk.on === -1, 'a hit knocks you off');
  }
  // Dec 7 (Adrian: he walked on the holes): standing, he's always over a floor piece; to reach you across a hole he jets over it; he
  // never falls in by himself (nothing moves him before stage 3).
  {
    const ev = [];
    const r3 = createFight(stop, SNIPER, (m) => ev.push(...m.x.map((f) => f.k)), 'hard');
    const g3 = r3.game;
    const b3 = g3.players[1];
    const bigs = S.MAPS[stop.map].platforms.filter((l) => l.big);
    r3.send(JSON.stringify({ go: 1 }));
    const spots = bigs.map((l) => l.x + l.w / 2);
    for (let t = 0; t < 30 * 100; t++) {
      if (t % 300 === 0) Object.assign(g3.players[0], { x: spots[(t / 300) % spots.length], y: 420, vx: 0, vy: 0, g: true });
      Object.assign(g3.players[0], { lives: 5 });
      r3.tick();
      if (b3.g && b3.y === 420) assert.ok(bigs.some((l) => b3.x > l.x && b3.x < l.x + l.w), `standing at ${b3.x.toFixed(0)}: over a floor piece`);
    }
    assert.ok(ev.includes('jetup') && ev.includes('jetland'), 'he jets over a hole');
    assert.equal(b3.lives, 5, 'never into a hole by himself');
  }
  // Dec 9: Ken's net on him while he stands pauses whatever he's doing; it carries on once he's cut out.
  {
    let mc = null;
    const rn = createFight(stop, SNIPER, (m) => (mc = m.camp?.mc ?? mc), 'hard');
    const bn = rn.game.players[1];
    rn.send(JSON.stringify({ go: 1 }));
    for (let t = 0; t < 30 * 30 && !(mc?.mv && mc.mv !== 'charge' && bn.g); t++) {
      Object.assign(rn.game.players[0], { lives: 5 });
      rn.tick();
    }
    assert.ok(mc?.mv && bn.g, 'a move on his feet to net');
    Object.assign(bn, { n: S.MECH_NET, nf: S.MECH_NET });
    rn.tick();
    const [mv, mt] = [mc.mv, mc.mt];
    for (let t = 0; t < 20; t++) rn.tick();
    assert.ok(mc.mv === mv && mc.mt === mt, `netted, his ${mv} waits`);
    for (let t = 0; t < S.MECH_NET + 5; t++) rn.tick();
    assert.ok(mc.mv !== mv || mc.mt > mt, `cut out, his ${mv} carries on`);
  }
  // Dec 10: the Charge builds speed off the brace and brakes into its stop (cv: speed over CHARGE_SPEED, cb while braking).
  {
    let mc = null;
    const rc = createFight(stop, SNIPER, (m) => (mc = m.camp?.mc ?? mc), 'hard');
    rc.send(JSON.stringify({ go: 1 }));
    const cvs = [];
    let braked = false;
    // You stand on the floor piece furthest from him, so the Charge (you on a floor, over 260 away) is always on his list.
    const bigsC = S.MAPS[stop.map].platforms.filter((l) => l.big);
    const bc = rc.game.players[1];
    for (let t = 0; t < 30 * 200 && !(cvs.length && !(mc?.cv > 0)); t++) {
      if (t % 90 === 0 && !(mc?.mv === 'charge')) {
        const far = bigsC.reduce((a, l) => (Math.abs(l.x + l.w / 2 - bc.x) > Math.abs(a.x + a.w / 2 - bc.x) ? l : a));
        Object.assign(rc.game.players[0], { x: far.x + far.w / 2, y: far.y, vx: 0, vy: 0, g: true });
      }
      Object.assign(rc.game.players[0], { lives: 5 });
      rc.tick();
      if (mc?.cv > 0) {
        cvs.push(mc.cv);
        braked ||= mc.cb;
      }
    }
    assert.ok(cvs.length > 10, 'he charges');
    assert.ok(cvs[0] < 0.5 && Math.max(...cvs) > 1, `he builds speed: ${cvs[0].toFixed(2)} to ${Math.max(...cvs).toFixed(2)}`);
    assert.ok(braked && cvs.at(-1) < 0.6, 'he brakes into the stop');
  }
  // Dec 9: the Angler's hook on him is a tug of war. Do nothing and he wins: reeled to his feet, then the disc. Hold away and tap J
  // and the line snaps: you're free and he staggers 1.5 s.
  for (const win of [false, true]) {
    const ev = [];
    let mc = null;
    const rt = createFight(stop, SNIPER, (m) => {
      ev.push(...m.x.map((f) => f.k));
      mc = m.camp?.mc ?? mc;
    }, 'extreme');
    const gt = rt.game;
    const [me, bt] = gt.players;
    rt.send(JSON.stringify({ go: 1 }));
    rt.tick();
    Object.assign(me, { x: bt.x - 300, y: bt.y, vx: 0, vy: 0, g: true, i: 0, lives: 5 });
    bt.i = 0;
    gt.hooks.push({ id: gt.nextId++, x: bt.x - 80, y: bt.y - 30, vx: 48, f: 1, o: me.id, t: 22 });
    let t = 0;
    for (; t < 30 * 6 && !ev.includes(win ? 'tugsnap' : 'discswing'); t++) {
      const away = win ? S.KEY.LEFT | (t % 4 < 2 ? S.KEY.SHOOT : 0) : 0;
      rt.send(JSON.stringify({ b: away, s: t }));
      Object.assign(me, { lives: 5 });
      rt.tick();
      if (t === 5) assert.ok(gt.mech.tug && me.jw > 0, 'his hook caught: the tug is on');
    }
    if (win) {
      assert.ok(ev.includes('tugsnap') && !ev.includes('tughaul') && mc.mv === 'stagger', 'hold away and tap J: it snaps, he staggers');
      for (let k = 0; k < 30; k++) rt.tick();
      assert.equal(mc.mv, 'stagger', 'still open a second on');
    } else assert.ok(ev.indexOf('tughaul') >= 0 && ev.indexOf('tughaul') < ev.indexOf('discswing') && Math.abs(me.x - bt.x) < 140, 'do nothing: reeled in, then the disc');
  }
  // Dec 7: stay in his disc's reach and it spins up (a second's warning), then he swings it.
  {
    const near = [];
    const r2 = createFight(stop, SNIPER, (m) => near.push(...m.x.map((f) => f.k)), 'medium');
    r2.send(JSON.stringify({ go: 1 }));
    const b2 = r2.game.players[1];
    for (let t = 0; t < 30 * 4 && !near.includes('discswing'); t++) {
      Object.assign(r2.game.players[0], { lives: 5, x: b2.x + b2.f * 70, y: b2.y, vx: 0, vy: 0, g: true, i: 0 });
      r2.tick();
    }
    assert.ok(near.indexOf('discup') >= 0 && near.indexOf('discup') < near.indexOf('discswing'), 'the disc spins up, then swings');
    // Shade's cloak (Dec 9, Adrian): the mast goes up; far off its reach you stay hidden; inside it you're lit and a lock fills over
    // 4 s; out again it drains; full, it finds you.
    const me2 = r2.game.players[0];
    const hide = (x, steps) => {
      for (let t = 0; t < steps && me2.iv > 0; t++) {
        Object.assign(me2, { lives: 5, x: b2.x + x, y: b2.y, vx: 0, vy: 0, g: true, i: 0 });
        r2.tick();
      }
    };
    Object.assign(me2, { iv: 3000, vr: 0 });
    hide(C.SCAN_R + 200, 30 * 6);
    assert.ok(me2.iv > 0 && near.includes('scanup') && !near.includes('scanned'), 'out of the scanner’s reach you stay hidden');
    hide(C.SCAN_R - 200, 30 * 2);
    assert.ok(me2.iv > 0 && near.includes('scanlit'), 'in its reach you’re lit, not yet found');
    hide(C.SCAN_R + 200, 30 * 2);
    assert.ok(me2.iv > 0 && near.includes('scanlost'), 'out again, lost');
    hide(C.SCAN_R - 200, 30 * 5);
    assert.ok(!(me2.iv > 0) && near.includes('scanned'), 'a full lock finds you');
    // His last life: Two wakes.
    Object.assign(b2, { lives: 1 });
    for (let t = 0; t < 30 * 8 && !near.includes('twowake'); t++) {
      me2.lives = 5;
      r2.tick();
    }
    assert.ok(near.includes('plug') && near.includes('twowake'), 'Two wakes on his last life');
  }
  // Dec 9: into stage 2 he's hoisted behind his shield; a shot does nothing; at each socket J pulls its cable (and never fires); the
  // last one out drops him, and Furnace Floor comes soon after.
  const me = g.players[0];
  let n = 100;
  const press = (k) => {
    room.send(JSON.stringify({ b: k, s: n++ }));
    room.tick();
  };
  const hangUntil = (st) => {
    for (let t = 0; t < 30 * 8 && !(last.camp.mc.mv === 'hoist' && last.camp.mc.sub === 'hang'); t++) {
      me.lives = 5;
      room.tick();
    }
    assert.ok(last.camp.mc.mv === 'hoist' && last.camp.mc.sub === 'hang' && boss.ms && boss.y === 228, `hoisted into stage ${st}`);
    assert.equal(last.camp.mc.so.length, st === 2 ? 2 : 3, 'two cables, then three');
    const ar = boss.ar;
    S.push(g, boss, 30, -5, 0);
    assert.equal(boss.ar, ar, 'his shield takes it');
    for (const o of last.camp.mc.so) {
      Object.assign(me, { x: o.x, y: o.y, vx: 0, vy: 0, g: true, lives: 5 });
      const shots = g.bullets.length;
      press(S.KEY.SHOOT);
      assert.ok(g.bullets.filter((q) => q.o === 0).length <= shots, 'J at a socket never fires');
      press(0);
    }
    assert.ok(seen.includes('socketpull') && !boss.ms, 'every cable out: the shield is down');
    const crashes = () => seen.filter((k) => k === 'hoistcrash').length;
    for (let t = 0; t < 30 * 4 && crashes() < st - 1; t++) {
      me.lives = 5;
      room.tick();
    }
    assert.ok(crashes() === st - 1 && (st === 3 || (boss.g && boss.y === 420)), 'he drops to the floor');
  };
  boss.ar = 10;
  hangUntil(2);
  for (let t = 0; t < 30 * 24 && !seen.includes('heatburn'); t++) {
    Object.assign(me, { lives: 5, x: 1700, y: 270, g: true, vx: 0, vy: 0 });
    room.tick();
  }
  assert.ok(seen.includes('mechsay') && seen.includes('heatwarn') && seen.includes('heatburn'), 'stage 2 brings Furnace Floor');
  // Stage 2's mend (Adrian, Dec 9): with every cable pulled he never mends.
  {
    for (let t = 0; t < 30 * 12 && last.camp.mc.mv; t++) room.tick();
    const ar = boss.ar;
    for (let t = 0; t < 30 * 6; t++) {
      Object.assign(me, { lives: 5, x: 1700, y: 270, g: true, vx: 0, vy: 0 });
      room.tick();
    }
    assert.ok(!seen.includes('mendtell') && !seen.includes('mend') && boss.ar === ar, 'cables out: no mend');
  }
  // Into stage 3: hoisted again, three cables, then Meltdown: he flies to the far end, warns, burns. In the open you're gone; behind a
  // block from his chest you're not.
  boss.ar = 1;
  S.push(g, boss, 1, 0, 0);
  hangUntil(3);
  for (let t = 0; t < 30 * 4 && !seen.includes('meltwarn'); t++) {
    Object.assign(me, { lives: 5, x: 300, y: 420, g: true, vx: 0, vy: 0 });
    room.tick();
  }
  const ml = g.mech.melt;
  assert.ok(ml && (boss.x < 300 || boss.x > 1500) && boss.ms, 'Meltdown: at an end of the bay, shielded');
  const bl = ml.bl;
  // A spot in shade on the bay floor and one in the open.
  const floorX = [];
  for (let x = 160; x < 1600; x += 5) if (MAPS[stop.map].platforms.some((pl) => pl.big && x > pl.x + 10 && x < pl.x + pl.w - 10)) floorX.push(x);
  const shade = floorX.find((x) => S.shaded(bl, ml.x, ml.y, x, 420 - PH / 2));
  const open = floorX.find((x) => !S.shaded(bl, ml.x, ml.y, x, 420 - PH / 2));
  assert.ok(shade && open, 'the bay has shade and open floor');
  for (let t = 0; t < 30 * 4 && !ml.on; t++) {
    Object.assign(me, { lives: 5, x: shade, y: 420, g: true, vx: 0, vy: 0, i: 0 });
    room.tick();
  }
  for (let t = 0; t < 10; t++) {
    Object.assign(me, { x: shade, y: 420, g: true, vx: 0, vy: 0, i: 0 });
    room.tick();
  }
  assert.ok(!seen.includes('melted'), 'in the shade it can’t reach you');
  Object.assign(me, { x: open, y: 420, g: true, vx: 0, vy: 0, i: 0 });
  room.tick();
  room.tick();
  assert.ok(seen.includes('melted') && seen.includes('ko'), 'in its light you’re gone');
  for (let t = 0; t < 30 * 8 && !boss.oh; t++) {
    me.lives = 5;
    room.tick();
  }
  assert.ok(boss.oh && boss.g && !boss.ms, 'down spent, overheated, open to everything');
  // His last life (Dec 10: the wreck film deleted, a new ending to come): the usual knockout, then the hit list, William on the bay floor
  // piece nearest where he went down, never over a hole.
  const downX = boss.x;
  Object.assign(boss, { lives: 1, y: H + 400 });
  room.tick();
  assert.notEqual(last.camp.ph, 'wreck', 'no wreck film');
  for (let t = 0; t < 30 * 12 && last.camp.ph !== 'list'; t++) room.tick();
  assert.equal(last.camp.ph, 'list');
  const bigs = MAPS[stop.map].platforms.filter((pl) => pl.big);
  assert.ok(last.camp.y === 420 && bigs.some((pl) => last.camp.x >= pl.x + 40 && last.camp.x <= pl.x + pl.w - 40), `William on a bay floor piece (${last.camp.x}, from ${downX})`);
  // Dec 10, "Freight": the face-off spots are where the film leaves you both: you on the loft under hook 3, him on a floor piece.
  assert.ok(MAPS[stop.map].platforms.some((pl) => pl.y === stop.start.you[1] && stop.start.you[0] > pl.x && stop.start.you[0] < pl.x + pl.w), 'your spot on a floor');
  assert.ok(bigs.some((pl) => pl.y === stop.start.boss[1] && stop.start.boss[0] - 40 > pl.x && stop.start.boss[0] + 40 < pl.x + pl.w), 'his spot well on a bay floor piece');
  // The long bay's pieces: a wood plank cracks on the first blast and drops on the second; the bay floor never goes.
  const plank = MAPS[stop.map].platforms.findIndex((pl) => pl.brk === 'wood');
  const pl = MAPS[stop.map].platforms[plank];
  useMap(0);
}

// Area 18 (Dec 7, Adrian): out of the dark Workbench to the left, into the store bay; push the trolley under the high vent, climb it, J in.
{
  const i = STOPS.findIndex((s) => s.road === SEARCH_ROAD);
  const road = STOPS[i].road;
  const S = road.store;
  assert.equal(STOPS[i].area, 18, 'Area 18 is its road');
  assert.ok(STOPS[i].own && STOPS[i + 1].name === 'Mech William', 'your own gear, then Mech William');
  assert.equal(road.arena, STOPS[i - 1].map, 'in the Workbench, where his fight ended');
  const bench = MAPS[road.arena].platforms[0];
  assert.ok(road.start.y === bench.y && Math.abs(road.start.x - 400) < 60, 'you start by the shutter, on his bench');
  assert.ok(!road.foes.length && road.checks.every((c) => c.l), 'no foes; the flag is passed going left');
  const dock = road.platforms.find((p) => p.dock);
  // Off the bench's left end onto the dock over the grinder (Dec 7, its end out of the fight's view): jump, double jump and dash; the
  // jumps alone fall short; the dock's end left of 18's first view on a 1920x925 screen.
  assert.ok(dock.x + dock.w < -140, 'the dock is out of the first view');
  const cross = (dash) => {
    usePlatforms(road.platforms);
    const p = fresh(SNIPER, bench, road.platforms);
    Object.assign(p, { x: bench.x + 2, y: bench.y, f: -1, vx: -6.5 });
    let on = false;
    for (let t = 0; t < 90 && !on && p.y < H; t++) {
      movePlayer(p, KEY.LEFT | (t === 0 || t === 14 ? KEY.JUMP : 0) | (dash && t === 20 ? KEY.DASH : 0), [], []);
      on = p.g && p.y === dock.y && p.x < dock.x + dock.w;
    }
    return on;
  };
  assert.ok(!cross(false), 'two jumps fall short of the dock');
  assert.ok(cross(true), 'jump, double jump and dash reach it');
  // From the floor the vent is out of reach: no floor anywhere near its height, and J under it does nothing.
  assert.ok(!road.platforms.some((p) => p.y < dock.y && p.y > S.vent.y - 120 && p.x < S.vent.x + 200 && p.x + p.w > S.vent.x - 200), 'nothing to stand on near the vent');
  let last = null;
  const room = createRoad({ ...STOPS[i], road }, null, (m) => (last = m));
  const me = room.game.players[0];
  let t = 0;
  const press = (b, n = 1) => {
    for (let k = 0; k < n; k++) room.send(JSON.stringify({ s: ++t, b })), room.tick();
  };
  Object.assign(me, { x: S.vent.x, y: dock.y, vx: 0, vy: 0, g: true, i: 99 });
  press(0);
  press(KEY.SHOOT);
  assert.equal(last.camp.cj, '', 'J under the vent from the floor does nothing');
  // Walking into the trolley on the floor stops you at its end.
  const cart = { x: S.cart.x, w: S.cart.w };
  Object.assign(me, { x: cart.x + cart.w + 60, y: dock.y, vx: 0, vy: 0, g: true });
  press(0);
  press(KEY.LEFT, 30);
  assert.ok(Math.abs(me.x - (cart.x + cart.w + PW / 2)) < 1, 'its end stops you');
  assert.equal(last.camp.cj, 'grab', 'J takes hold here');
  press(0);
  press(KEY.SHOOT);
  assert.ok(me.ct && last.camp.ch !== null && me.f === -1, 'held, facing it');
  assert.ok(!room.game.bullets.length, 'no shot (nor one under it)');
  // Pushing: it goes along with you, slower than a run, and Space does nothing.
  const x0 = me.x;
  press(0);
  press(KEY.LEFT | KEY.JUMP, 20);
  assert.ok(me.g && me.y === dock.y, 'no jump while you hold it');
  assert.ok(x0 - me.x > 20 && x0 - me.x < 20 * 6.5 * 0.7, 'pushed slowly');
  assert.ok(Math.abs(last.camp.cx - (me.x - PW / 2 - HOLD_GAP - cart.w)) < 0.2, 'it went with you');
  // Pulled back the other way, still facing it.
  press(KEY.RIGHT, 5);
  assert.ok(me.f === -1 && Math.abs(last.camp.cx - (me.x - PW / 2 - HOLD_GAP - cart.w)) < 0.2, 'pulled, facing it');
  // All the way: it stops at the end of its track, and you with it.
  press(KEY.LEFT, 400);
  assert.equal(last.camp.cx, S.track[0], 'it stops at the end wall');
  press(0);
  press(KEY.SHOOT);
  assert.ok(!me.ct && last.camp.ch === null, 'J lets go');
  const left = last.camp.cx;
  press(KEY.RIGHT, 10);
  assert.equal(last.camp.cx, left, 'and it stays');
  // Up onto it from beside it, then along to the vent: J goes in.
  Object.assign(me, { x: left + cart.w + 40, y: dock.y, vx: 0, vy: 0, g: true });
  press(0);
  // Taller than a jump since Dec 7, later: the second jump at the top of the first.
  press(KEY.JUMP);
  press(KEY.LEFT, 8);
  press(KEY.LEFT | KEY.JUMP);
  press(KEY.LEFT, 6);
  for (let k = 0; k < 60 && !(me.g && me.y < dock.y); k++) press(0);
  assert.equal(me.y, dock.y - S.cart.h, 'up on it');
  for (let k = 0; k < 80 && Math.abs(me.x - S.vent.x) > 8; k++) press(me.x > S.vent.x ? KEY.LEFT : KEY.RIGHT);
  press(0);
  assert.equal(last.camp.cj, 'vent', 'under the vent, on the trolley');
  press(KEY.SHOOT);
  assert.equal(last.camp.ph, 'goal', 'J goes in: the road ends');
  useMap(0);
}

// Area 18's Drive Room (Dec 8, The Crane; latest, Adrian's: one crate, two control platforms): land on the deck, jump the gap to platform
// A, hang the crate in the middle of the next gap, jump across on it to platform B, drive it on from there (high over B), hang
// it in the last gap, jump across to the loading door. No live cable (Adrian, Dec 8: nothing shorts the crane).
{
  const { CRANE, PENDANTS, PLAT_A, PLAT_B, EXIT, LOAD, SORT_X: [, SORT_X_END] } = await import('./site/drivemap.js');
  const i = STOPS.findIndex((s) => s.road === SEARCH_ROAD);
  const road = SEARCH_ROAD.then;
  assert.ok(road?.drive && road.foes.every((f) => f.x > SORT_X_END), 'the Drive Room follows the store bay, no soldiers but in the Hangar');
  assert.ok(Math.abs(road.start.x - PENDANTS[0].x) > 400, 'you land away from the controls');
  // Each gap rises 80 and is wider than a jump, double jump and dash rising 80 (400, measured with movePlayer).
  assert.ok(PLAT_B.x0 - PLAT_A.x1 > 420 && PLAT_A.y - PLAT_B.y >= 80 && EXIT.x0 - PLAT_B.x1 > 420 && PLAT_B.y - EXIT.y >= 80, 'no crossing without the crate');
  let last = null;
  const room = createRoad({ ...STOPS[i], road }, null, (m) => (last = m));
  const me = room.game.players[0];
  let t = 0;
  const press = (b, n = 1) => {
    for (let k = 0; k < n; k++) room.send(JSON.stringify({ s: ++t, b })), room.tick();
  };
  const kr = () => last.camp.kr;
  const crate = () => last.camp.kl[0];
  // Off the deck's right end and over the gap onto platform A, at a run.
  Object.assign(me, { x: road.platforms[0].x + road.platforms[0].w - 40, y: 420, vx: 0, vy: 0, g: true, i: 99 });
  press(KEY.RIGHT, 4);
  press(KEY.RIGHT | KEY.JUMP);
  for (let k = 0; k < 40 && !(me.g && me.x > PLAT_A.x0); k++) press(KEY.RIGHT);
  assert.ok(me.g && me.y === PLAT_A.y && me.x > PLAT_A.x0, 'a running jump over the gap');
  assert.ok(crate()[0] > PLAT_A.x0 && crate()[0] < PLAT_A.x1 && crate()[1] === PLAT_A.y, 'the crate on your platform');
  const steer = (want) => {
    for (let k = 0; k < 900 && Math.abs(kr()[0] - want) > 2; k++) press(kr()[0] > want ? KEY.LEFT : KEY.RIGHT);
  };
  const lift = (y) => {
    for (let k = 0; k < 300 && Math.abs(kr()[1] - y) > 3; k++) press(kr()[1] > y ? KEY.JUMP : KEY.DOWN);
  };
  const toPendant = (n) => {
    for (let k = 0; k < 120 && Math.abs(me.x - PENDANTS[n].x) > 6; k++) press(me.x > PENDANTS[n].x ? KEY.LEFT : KEY.RIGHT);
    press(0, 6);
    assert.equal(last.camp.kj, 'pend', `J at pendant ${n}`);
    press(KEY.SHOOT);
    press(0);
  };
  // Jumps right from where you stand onto a floor at y: run, jump, the second jump near the top.
  const jumpTo = (y, x0) => {
    press(KEY.RIGHT, 2);
    press(KEY.RIGHT | KEY.JUMP);
    press(KEY.RIGHT, 9);
    press(KEY.RIGHT | KEY.JUMP);
    for (let k = 0; k < 60 && !(me.g && me.y === y && me.x > x0); k++) press(KEY.RIGHT);
    return me.g && me.y === y && me.x > x0;
  };
  const runTo = (x) => {
    for (let k = 0; k < 120 && me.x < x; k++) press(KEY.RIGHT);
  };
  toPendant(0);
  for (let k = 0; k < 200 && kr()[5] < 0; k++) press(KEY.DOWN);
  assert.equal(kr()[5], 0, 'the hook takes the crate');
  press(KEY.DOWN, 10);
  assert.equal(kr()[5], 0, 'holding S keeps it on the hook');
  // Up off the platform, out over the middle of the gap, down to just under the platform's height, left hanging.
  const mid1 = (PLAT_A.x1 + PLAT_B.x0) / 2;
  lift(300);
  steer(mid1);
  lift(PLAT_A.y - 20 - LOAD.chain);
  assert.equal(kr()[5], 0, 'still on the hook over the gap');
  press(KEY.SHOOT);
  press(0);
  assert.ok(!kr()[2], 'J lets go of the pendant');
  const top1 = crate()[1] - LOAD.h;
  runTo(PLAT_A.x1 - 30);
  assert.ok(jumpTo(top1, mid1 - LOAD.w / 2), 'onto the hanging crate');
  for (let k = 0; k < 20; k++) press(me.x < crate()[0] - 20 ? KEY.RIGHT : 0);
  assert.ok(jumpTo(PLAT_B.y, PLAT_B.x0), 'from it onto platform B');
  // From B: up over platform B, out to the middle of the last gap.
  toPendant(1);
  assert.equal(kr()[3], 1, 'the second pendant');
  const mid2 = (PLAT_B.x1 + EXIT.x0) / 2;
  lift(CRANE.top);
  steer(mid2);
  lift(PLAT_B.y - 20 - LOAD.chain);
  assert.ok(Math.abs(crate()[0] - mid2) < 4 && kr()[5] === 0, 'hanging in the last gap');
  press(KEY.SHOOT);
  press(0);
  const top2 = crate()[1] - LOAD.h;
  runTo(PLAT_B.x1 - 20);
  assert.ok(jumpTo(top2, mid2 - LOAD.w / 2), 'onto it again');
  for (let k = 0; k < 20; k++) press(me.x < crate()[0] - 20 ? KEY.RIGHT : 0);
  assert.ok(jumpTo(EXIT.y, EXIT.x0), 'onto the exit ledge');
  // Dec 8 (Adrian: not the end): on through the far wall into the Sorting Line (drivemap.js, sortrun.js).
  const SL = await import('./site/drivemap.js');
  for (let k = 0; k < 80 && me.x < SL.BELTS[0][0] + 30; k++) press(KEY.RIGHT);
  assert.ok(me.g && me.y === SL.BELTS[0][2] && last.camp.ph === 'road', 'through the wall onto belt 1, the road goes on');
  const put = (x, y) => Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 0, dc: 0 });
  // Dec 8, later (Adrian): from landing 1 there's no way down to the hatch but back along belt 2.
  put(SL.LAND[0].x1 - 20, SL.LAND[0].y);
  press(KEY.DOWN, 6);
  press(KEY.RIGHT, 40);
  assert.ok(me.y === SL.LAND[0].y && me.g, 'landing 1 runs to the end wall: no dropping to the hatch');
  // Belt 3 always runs at you (no lever), with crates on it.
  assert.equal(SL.LEVERS.length, 1, 'one lever');
  put(3700, SL.ROW[2]);
  press(0, 10);
  assert.ok(me.x < 3700 - 30, 'belt 3 carries you left');
  // Dec 8, later (Adrian: he double-jumped from the last row onto the middle one): the rows are past any double jump.
  for (const [x, from, to] of [[3700, SL.ROW[2], SL.ROW[1]], [3700, SL.ROW[1], SL.ROW[0]]]) {
    put(x, from);
    let up = false;
    for (let k = 0; k < 60; k++) {
      press(k < 2 || (k >= 12 && k < 14) ? KEY.JUMP : 0);
      if (me.g && me.y === to) up = true;
    }
    assert.ok(!up, `no double jump from ${from} up to ${to}`);
  }
  // A fall through belt 2's gap is the shredder's, never onto belt 3.
  const before = last.camp.fl;
  put((SL.GAP_SHRED.x0 + SL.GAP_SHRED.x1) / 2, SL.ROW[1] + 2);
  Object.assign(me, { g: false });
  for (let k = 0; k < 40 && last.camp.fl === before; k++) press(0);
  assert.equal(last.camp.fl, before + 1, 'into the shredder under the gap: back to the flag');
  for (let k = 0; k < 200 && !(last.camp.dc ?? []).some(([x]) => x < 4100); k++) put(3400, SL.LAND[1].y), press(0);
  const cr = last.camp.dc.find(([x, b]) => x < 4100 && b === SL.ROW[2]);
  assert.ok(cr && cr[1] === SL.ROW[2], 'a crate rides belt 3 toward landing 2');
  // A crate that runs into you is back to the flag; one you jump comes on under you.
  const falls = last.camp.fl;
  for (let k = 0; k < 120 && last.camp.fl === falls; k++) {
    const c = last.camp.dc.find(([x, b]) => b === SL.ROW[2] && x < 4200);
    put(c ? c[0] - 26 : 3900, SL.ROW[2]);
    press(0);
  }
  assert.equal(last.camp.fl, falls + 1, 'a crate knocks you off: back to the flag');
  // Dec 8, later (Adrian): a press squashes you where it lands: hidden there 0.6 s (the page plays the take), then the flag, and you move.
  {
    const [px, py] = SL.PRESSES[2];
    const was = last.camp.fl;
    let hidAt = null;
    for (let k = 0; k < 80 && !hidAt; k++) {
      put(px, py);
      press(0);
      if (me.hid) hidAt = [me.x, me.y];
    }
    assert.ok(hidAt && Math.abs(hidAt[0] - px) < 20, 'squashed under the press, hidden');
    assert.equal(last.camp.fl, was, 'not back at the flag yet');
    let k = 0;
    for (; k < 40 && me.hid; k++) {
      press(KEY.RIGHT);
      if (me.hid) assert.ok(Math.abs(me.x - hidAt[0]) < 0.5, 'held where it landed');
    }
    assert.ok(!me.hid && k < 25 && last.camp.fl === was + 1, `back at the flag in ${k} steps`);
    const x1 = me.x;
    press(KEY.LEFT, 10);
    assert.ok(me.x < x1 - 20, 'and you move');
  }
  // Dec 8, later (Adrian: after a death he couldn't move, and the respawn was too slow): into the grinder through the crates' gap, back
  // at the flag within a second, and you move.
  put(3480, SL.ROW[2] + 10);
  Object.assign(me, { g: false });
  let back = -1;
  for (let k = 0; k < 90 && back < 0; k++) {
    press(0);
    if (me.g && me.y < SL.ROW[2] + 1) back = k;
  }
  assert.ok(back >= 0 && back < 30, `back at the flag in ${back} steps`);
  const x0 = me.x;
  press(KEY.LEFT, 10);
  assert.ok(me.x < x0 - 20, 'and you move');
  // Dec 9 (Adrian): no hatch; along the step and out through the torn end wall, over the plate, onto the Hangar's ledge.
  const { HANG, HOLES } = SL;
  assert.equal(room.game.players.filter((p) => p.soldier || p.kind === 'guard').length, road.foes.length, 'the Hangar soldiers stand on its floors');
  put(SL.SORT_STEP.x0 + 10, SL.SORT_STEP.y);
  for (let k = 0; k < 120 && !(me.g && me.x > HANG.E.x0 + 20); k++) press(KEY.RIGHT);
  assert.ok(me.g && me.y === HANG.E.y && me.x > HANG.E.x0 && last.camp.ph === 'road', 'through the torn wall onto the Hangar ledge');
  // Dec 9, later (Adrian): an arena. A big drop either side of the main floor, two holes in it, one flag (the way in).
  assert.equal(road.checks.filter((c) => c.x > SL.TORN.x).length, 1, 'one flag in the Hangar, the way in');
  const wid = HOLES.map(([a, b]) => b - a);
  assert.ok(wid[0] > 250 && wid[3] > 170 && wid[1] >= 80 && wid[2] >= 80 && wid[1] < 150 && wid[2] < 150, `big side drops, two holes: ${wid}`);
  // hop() stops under the arena's height (H), so the Hangar's floors are lifted 400 for it; leftward hops are the same jump in a mirror.
  const UP = 400;
  const pl = (f) => ({ x: f.x0, y: f.y - UP, w: f.x1 - f.x0 });
  const mir = (f) => ({ x: -f.x1, y: f.y - UP, w: f.x1 - f.x0 });
  const upAll = road.platforms.map((p) => ({ ...p, y: p.y - UP }));
  const mirAll = upAll.map((p) => ({ ...p, x: -(p.x + p.w) }));
  const can1 = (a, b) => (b.x0 >= a.x1 - 20 ? hop(SNIPER, pl(a), pl(b), upAll) : hop(SNIPER, mir(a), mir(b), mirAll)) !== null;
  // A floor right over the one you're on (the tower's landings over the runway): take off from anywhere short of it.
  const can = (a, b) => can1(a, b) || (b.x0 > a.x0 && b.x0 < a.x1 && [30, 50, 70, 90, 110].some((k) => b.x0 - k > a.x0 && can1({ ...a, x1: b.x0 - k + 14 }, b)));
  // The way: up off the ledge onto the pallet, down onto the main floor, over both holes, onto the beam, down onto the runway, up the
  // tower's landings, onto the bridge, back left to its end and a jump onto the loft.
  const way = [HANG.E, HANG.PALLET, HANG.P1, HANG.P2, HANG.P3, HANG.BEAM, HANG.RUN[0], ...HANG.TOWER];
  for (let i = 1; i < way.length; i++) assert.ok(can(way[i - 1], way[i]), `Hangar: hop to ${way[i].x0},${way[i].y}`);
  assert.ok(HANG.TOWER[4].y - HANG.HIGH.y <= 75 && HANG.TOWER[4].x0 >= HANG.HIGH.x0 && HANG.TOWER[4].x1 <= HANG.HIGH.x1, 'up off the last landing through onto the bridge');
  assert.ok(can({ x0: HANG.HIGH.x0, x1: HANG.HIGH.x0 + 60, y: HANG.HIGH.y }, HANG.LOFT), 'a jump off the bridge onto the loft');
  // The rows up from the main floor: the drums and the plate off the floor or the side loads, the engine off either.
  for (const [a, b] of [[HANG.PALLET, HANG.DRUMS], [HANG.DRUMS, HANG.ENGINE], [HANG.BEAM, HANG.SHEET], [HANG.SHEET, HANG.ENGINE], [HANG.P3, HANG.BEAM]]) assert.ok(can(a, b), `Hangar: ${a.x0},${a.y} to ${b.x0},${b.y}`);
  // Nothing in the arena reaches the bridge or the loft: 180 over the engine, the highest load (a double jump climbs about 156).
  for (const f of [HANG.ENGINE, HANG.DRUMS, HANG.SHEET, HANG.PALLET, HANG.E]) {
    const [cx] = [(f.x0 + f.x1) / 2];
    put(cx, f.y);
    let up = false;
    for (let k = 0; k < 60; k++) {
      press(k < 2 || (k >= 12 && k < 14) ? KEY.JUMP : 0);
      if (me.g && me.y === HANG.HIGH.y) up = true;
    }
    assert.ok(!up && last.camp.ph === 'road', `no way up to the bridge from ${cx},${f.y}`);
  }
  assert.ok(HANG.ENGINE.y - HANG.HIGH.y >= 170, 'the bridge out of reach');
  // Every soldier has his fall behind him (the side away from you).
  const [s1, s2, s3] = road.foes;
  assert.ok(s1.y === HANG.P3.y && HANG.P3.x1 - s1.x < 40, 'the floor man: the right drop at his back');
  assert.ok(s2.y === HANG.ENGINE.y && HANG.ENGINE.x1 - s2.x < 40 && road.fatalDrop <= HANG.P2.y - HANG.ENGINE.y, 'the engine man: the drop at his back');
  assert.ok(s3.y === HANG.HIGH.y && road.fatalDrop <= HANG.P2.y - HANG.HIGH.y, 'the bridge man: the arena under him');
  assert.ok(Math.abs(s1.x - road.checks.at(-1).x) > 720, 'the flag safe');
  // A fall in the Hangar is a long drop back to the flag, not the grinder.
  const fallsWas = last.camp.fl;
  put((HOLES[1][0] + HOLES[1][1]) / 2, HANG.P1.y + 4);
  Object.assign(me, { g: false });
  for (let k = 0; k < 60 && last.camp.fl === fallsWas; k++) press(0);
  assert.ok(last.camp.fl === fallsWas + 1 && !me.hid, 'into a hole: back to the flag, no grinder hold');
  // Off the bridge's left end, a running double jump left onto the raised loft ends the road (its elevator to come).
  room.game.players.filter((p) => p.soldier || p.kind === 'guard').forEach((p) => (p.y = 5000));
  put(HANG.HIGH.x0 + 60, HANG.HIGH.y);
  for (let k = 0; k < 30 && me.x > HANG.HIGH.x0 + 8; k++) press(KEY.LEFT);
  press(KEY.LEFT | KEY.JUMP);
  press(KEY.LEFT, 9);
  press(KEY.LEFT | KEY.JUMP);
  for (let k = 0; k < 60 && last.camp.ph !== 'goal'; k++) press(KEY.LEFT);
  assert.equal(last.camp.ph, 'goal', 'onto the raised loft: the way on');
  useMap(0);
}

console.log('campaign tests passed');

// Area 16, Lantern Row (docs/town.md): out of the Mech Bay, through the town and its canals, over the roofs, up the stair.
{
  const C = await import('./site/campaign.js');
  const S = await import('./site/sim.js');
  const stop = STOPS[19];
  const road = stop.road;
  assert.equal(stop.as, HANDLER, 'played as William');
  assert.equal(road.arena, STOPS[18].map, 'it starts in the Mech Bay');
  // Dec 7: Area 20's start keeps the old one-screen bay (campaign.js BAY_OLD), so its old body spot.
  assert.deepEqual(road.start, { x: 480, y: 420 }, 'where he went down');
  // Dec 7: the bay is long now; Area 20's start keeps the old one-screen bay (campaign.js BAY_OLD) until its own redo.
  for (const [x, y, w] of [[150, 420, 660], [850, 345, 90]]) assert.ok(road.platforms.some((f) => f.x === x && f.y === y && f.w === w), `the old bay's floor at ${x},${y} is still there`);
  assert.ok(road.platforms.some((f) => !f.off && f.y === road.exit.y && road.exit.x > f.x && road.exit.x < f.x + f.w), 'the shutter stands on the way out');
  assert.ok(road.props.some((p) => p.k === road.exit.gate && p.x === road.exit.x && p.y === road.exit.y), 'the same shutter that rose in the fight');
  assert.equal(road.end, 14070, 'about 14k long (Adrian, Dec 7: the square and the temple lane cut)');
  assert.deepEqual(road.checks.filter((c) => c.x > road.town.roofs).map((c) => Math.round((c.x - road.town.roofs) / 100) / 10), [1, 2.3, 3.5], 'his three roof flags, as far into the roofs as before');
  // Dec 16 (Adrian): no watchmen; the masked men on the roofs are the only foes.
  assert.equal(road.foes.length, 0, 'Lantern Row has no watchmen');
  // Dec 16, the festival night (festival.js): its places fit the road, and its rules work on the road's own numbers.
  {
    const { createFestival, maxScore } = await import('./site/festival.js');
    const { townGround } = await import('./site/campaign.js');
    const F = road.fest;
    const G = F.gallery;
    const level = townGround(G.mark);
    for (const x of [G.range[0], G.range[1]]) assert.equal(townGround(x), level, `the gallery's targets at ${x} hang over the counter's level street`);
    assert.ok(G.rows.at(-1) < 156 && G.rows.every((h, i) => !i || h > G.rows[i - 1]), 'its rows: a stand, a jump, a double jump, all in reach');
    for (const c of F.cords) {
      assert.ok(road.platforms.some((p) => p.roof && p.y === c.y && c.x0 >= p.x && c.x1 <= p.x + p.w), `the cord at ${c.x0} stands on one roof`);
      assert.ok(road.checks.every((k) => k.y !== c.y || k.x < c.x0 - 120 || k.x > c.x1 + 120), `the cord at ${c.x0} hangs clear of every flag`);
    }
    const me = { x: G.mark, y: level, g: true, vx: 0, f: 1, lives: 5 };
    const game = { bullets: [], fx: [], lanterns: [], nextId: 1 };
    const fest = createFestival({ game, me, cfg: F, ground: townGround, HUMAN: 0 });
    assert.equal(fest.what(), 'gallery', 'J at the counter starts a round');
    fest.press();
    fest.after();
    fest.after();
    const [, tx, row] = fest.camp().fv.gt[0];
    game.bullets.push({ o: 0, x: tx + 5, y: level - G.rows[row], vx: 18, vy: 0 });
    fest.after();
    assert.ok(fest.camp().fv.g[1] >= 1, 'a shot through a target scores');
    me.x = G.mark + 80;
    fest.after();
    assert.equal(fest.camp().fv.g[4], 0, 'walking off the counter ends the round');
    // A perfect round (Dec 17): the hits climb to 4 each, it scores exactly the most there is, and the database takes that and little more.
    me.x = G.mark;
    fest.press();
    assert.equal(fest.camp().fv.g[4], 0, 'a moment between rounds');
    for (let i = 0; i < 45; i++) fest.after();
    fest.press();
    while (fest.camp().fv.g[4]) {
      for (const [, x, r] of fest.camp().fv.gt) game.bullets.push({ o: 0, x, y: level - G.rows[r], vx: 18, vy: 0 });
      fest.after();
      game.bullets = [];
    }
    assert.equal(fest.camp().fv.g[1], maxScore(G), 'a perfect round scores the most there is');
    const { readFileSync } = await import('node:fs');
    const cap = +/score between 1 and (\d+)/.exec(readFileSync('supabase/schema.sql', 'utf8'))[1];
    assert.ok(maxScore(G) <= cap && cap < maxScore(G) * 1.1, `the database's cap (${cap}) fits the most a round can score (${maxScore(G)})`);
    // Let one get away and the count starts again; the pistol's kick never walks you off the counter.
    for (let i = 0; i < 45; i++) fest.after();
    fest.press();
    me.x -= 40;
    fest.after();
    assert.ok(me.x > G.mark - 40, 'you come back to the counter');
    for (let i = 0; i < 400; i++) fest.after();
    assert.equal(fest.camp().fv.g[5], 1, 'a target that gets away starts the count again');
    me.x = G.mark + 80;
    fest.after();
    const c = F.cords[0];
    game.bullets.push({ o: 0, x: c.x0 + 30, y: c.y - c.drop, vx: 18, vy: 0 });
    fest.after();
    assert.equal(game.lanterns.length, c.n, 'a shot through a lantern drops its whole string');
    fest.fell();
    assert.equal(fest.camp().fv.c[0], 0, 'the cord is up again after a fall');
  }
  // Every house stands on the street, clear of the canals, and in a district.
  for (const h of road.town.houses) {
    assert.ok(!road.town.canals.some(([a, b]) => h.x < b && h.x + h.w > a), `the house at ${h.x} is clear of the canals`);
    assert.ok(road.town.districts.some((d) => h.x >= d.from && h.x < d.to), `the house at ${h.x} is in a district`);
  }
  for (let i = 1; i < road.town.districts.length; i++) assert.equal(road.town.districts[i].from, road.town.districts[i - 1].to, 'the districts run end to end');
  assert.equal(road.town.districts.at(-1).to, road.town.roofs, 'the town ends where the roofs begin');
  for (const v of road.vendors) assert.ok(road.platforms.some((p) => p.y === v.y && v.x > p.x && v.x < p.x + p.w), `the vendor at ${v.x} stands on the street`);
  for (let i = 1; i < road.story.length; i++) assert.ok(road.story[i].x >= road.story[i - 1].x, `the lines are in order at ${road.story[i].x}`);
  // The town has no holes but the canals: elsewhere the street only changes height (Nov 9), over stairs of low steps (Dec 17: 19 each,
  // half the old hop) with a slope under them that meets each stretch at its height; every canal has a humped bridge over it.
  const street = road.platforms.filter((p) => p.street).sort((a, b) => a.x - b.x);
  const flights = road.platforms.filter((p) => p.flight);
  for (let i = 1; i < street.length; i++) {
    const [p, q] = [street[i - 1], street[i]];
    const way = flights.filter((o) => o.x >= p.x + p.w - 31 && o.x + o.w <= q.x + 31).sort((a, b) => a.x - b.x);
    assert.ok(way.length > 0, `a stair or a bridge between ${p.x + p.w} and ${q.x}`);
    assert.ok(way.every((o) => o.ramp && Math.abs(o.ramp / o.w) < 0.9), `slopes you can walk between ${p.x + p.w} and ${q.x}`);
    assert.ok(Math.abs(way[0].y - p.y) < 0.5 && Math.abs(way.at(-1).y + way.at(-1).ramp - q.y) < 0.5, `they meet the street's heights at ${q.x}`);
  }
  assert.ok(road.town.steps.every((o, i, a) => i === 0 || a[i - 1].x + WALL_W !== o.x || Math.abs(o.top - a[i - 1].top) === 19), 'each step 19 up from the last');
  // Dec 8 (Adrian): the stretch before the first bridge is raised with a good amount of stairs.
  assert.ok(new Set(street.filter((p) => p.x < road.town.canals[0][0]).map((p) => p.y)).size >= 4, 'four heights before the first bridge');
  // (A canal house's corner may stand over the foot of its bridge's slope, Dec 17: the bridges begin 30 short of the banks.)
  const foot = (p) => (road.town.bridges.some((b) => b.x0 === p.x + p.w) ? 30 : 6);
  for (const h of road.town.houses) assert.ok(street.some((p) => p.y === 420 + h.dy && h.x >= p.x - 6 && h.x + h.w <= p.x + p.w + foot(p)), `the house at ${h.x} stands on one height`);
  for (const [a, b] of road.town.canals) {
    const parts = road.platforms.filter((p) => p.bridge && p.x < b + 60 && p.x + p.w > a - 60).sort((p, q) => p.x - q.x);
    assert.ok(parts.length === 3 && parts[0].x < a && parts[2].x + parts[2].w > b && parts.every((p, k) => !k || p.x === parts[k - 1].x + parts[k - 1].w), `a bridge over ${a}, end to end`);
    assert.ok(parts[0].y === 420 && parts[2].y + parts[2].ramp === 420, `the bridge over ${a} meets the street at both ends`);
  }

  // The masked men, in the real room. You can't be hit here (i), so this only watches how they come and go.
  let last = null;
  const room = createRoad(stop, HANDLER, (m) => (last = m), 'hard');
  const me = room.game.players[0];
  // Dec 17 (Adrian: "walking straight doesn't step up, i need to jump"): holding right with no jump walks you from the yard up every stair,
  // over every bridge (the third's gate tower stops you on its crest) and back, never off the ground; the same for the valley stair.
  {
    const walk = (from, to, y) => {
      usePlatforms(road.platforms);
      const p = fresh(HANDLER, road.platforms.find((f) => f.street && f.y === y && from > f.x && from < f.x + f.w), road.platforms);
      Object.assign(p, { x: from, y, vx: 0, vy: 0, g: true });
      const key = to > from ? KEY.RIGHT : KEY.LEFT;
      let air = 0;
      for (let t = 0; t < 3000 && (to > from ? p.x < to : p.x > to); t++) {
        movePlayer(p, key);
        if (!p.g) air++;
      }
      return { p, air };
    };
    const G = C.GATE;
    // (A bare body has no walls: the gate tower's own check, in the room below, stops you at it.)
    let { p, air } = walk(1300, G.x - 25, 420);
    assert.ok(air === 0 && p.y === G.deck, `walked up onto the third bridge's crest: ${Math.round(p.x)},${Math.round(p.y)}, ${air} in the air`);
    for (const [from, to] of [[5500, 1300], [5900, 8700], [8700, 5900]]) {
      ({ p, air } = walk(from, to, 420));
      assert.ok(air === 0 && Math.abs(p.x - to) < 8 && p.y === 420, `walked from ${from} to ${to}: ${Math.round(p.x)},${p.y}, ${air} in the air`);
    }
    const terraces = road.platforms.filter((f) => f.stair);
    usePlatforms(road.platforms);
    const q = fresh(HANDLER, terraces[0], road.platforms);
    Object.assign(q, { x: terraces[0].x + 40, y: 420, vx: 0, vy: 0, g: true });
    air = 0;
    for (let t = 0; t < 600 && q.x < 13700; t++) {
      movePlayer(q, KEY.RIGHT);
      if (!q.g) air++;
    }
    assert.ok(air === 0 && q.y === terraces.at(-1).y, `walked up the valley stair: ${Math.round(q.x)},${q.y}, ${air} in the air`);
  }
  // Dec 12 (Adrian's pick, "Over the balconies"): the third bridge's gate tower stops you on the deck, and no double jump off the deck or the
  // fish house's walkway clears it; the way over climbs the drying deck, the ridge, the lookout and the cord, each one jump from the last.
  {
    const G = C.GATE;
    assert.ok(road.risers.some((o) => o.x === G.x && o.y === G.deck && o.h === G.deck - G.top), 'the gate tower is one tall wall');
    assert.ok(310 - G.top > 170 && G.deck - G.top > 170, 'no jump off the walkway or the deck reaches the lookout');
    assert.ok(310 - G.dry.y <= 120 && G.dry.y - G.ridge.y <= 125 && G.top > G.ridge.y, 'walkway, drying deck, ridge: each a double jump up, then down to the lookout');
    Object.assign(me, { x: G.x - 50, y: G.deck, vx: 0, vy: 0, g: true, i: 99 });
    for (let t = 0; t < 60; t++) {
      room.send(JSON.stringify({ s: 500 + t, b: KEY.RIGHT | (t === 20 || t === 30 ? KEY.JUMP : 0) }));
      room.tick();
    }
    assert.ok(me.x < G.x, `the gate tower stops you on the deck: ${me.x},${me.y}`);
  }
  // Nov 13 (Adrian): the storehouse's crates are steps, up onto its roof.
  {
    const top = road.platforms.filter((p) => p.crate).sort((a, b) => a.y - b.y)[0];
    const p = fresh(HANDLER, road.platforms.find((f) => f.walk && !f.off), road.platforms);
    for (const x of [8726, 8710, 8700]) {
      Object.assign(p, { x, vx: 0 });
      for (let t = 0; t < 60; t++) movePlayer(p, t === 0 ? KEY.JUMP : 0);
    }
    assert.ok(p.g && p.y === top.y, `up the crates onto the storehouse roof: ${p.y}`);
    usePlatforms(road.platforms);
  }
  // Nov 13 (Adrian): where the second and third groups drop in, the roof ahead stands higher than the one before it.
  const roofs = road.platforms.filter((p) => p.roof).sort((a, b) => a.x - b.x);
  for (const c of road.checks.filter((o) => o.x > road.town.roofs).slice(0, 2)) {
    const i = roofs.findIndex((p) => c.x >= p.x && c.x < p.x + p.w);
    assert.ok(roofs.slice(i + 1).find((p) => p.y !== roofs[i].y).y < roofs[i].y, `higher ground ahead of the flag at ${c.x}`);
  }
  // Dec 11 (mine, unseen): the fire roof's firewall turned you back to its tower; up the tower, over the drying deck, over the wall.
  // Dec 17 (Adrian: walkable): the wall is one storey with low steps up it, walked; a jump off its top takes the next roof. The tower
  // and the deck still take you over too.
  {
    const F = road.fire;
    const at = (x, y) => road.platforms.find((p) => p.y === y && x >= p.x && x < p.x + p.w);
    const fireRoof = road.platforms.find((p) => p.fire);
    const lands = F.lands.map((y) => at(F.x + 1, y));
    const hoshi = at(F.hoshi.x + 1, F.hoshi.y);
    const r7 = road.platforms.find((p) => p.roof && p.x > F.wall);
    const climbs = (a, b) => [SNIPER, TRAPPER, POACHER].every((h) => hop(h, a, b, road.platforms) !== null);
    usePlatforms(road.platforms);
    // Straight up through each landing from under it (they're one-way).
    const up = (a, b) => [SNIPER, TRAPPER, POACHER].every((h) => {
      const p = fresh(h, a, road.platforms);
      Object.assign(p, { x: b.x + b.w / 2, y: a.y, vx: 0, vy: 0, g: true });
      for (let t = 0; t < 60; t++) movePlayer(p, t === 0 ? KEY.JUMP : 0);
      return p.g && p.y === b.y;
    });
    assert.ok(up(fireRoof, lands[0]), 'onto the tower off the fire roof');
    assert.ok(up(lands[0], lands[1]) && up(lands[1], lands[2]), 'up the tower landing by landing');
    assert.ok(climbs(lands[2], hoshi), 'across to the drying deck');
    assert.ok(climbs(hoshi, r7), 'over the firewall onto the next roof');
    const top = road.platforms.find((p) => p.x === F.wall && p.y === F.top);
    const p = fresh(HANDLER, fireRoof, road.platforms);
    Object.assign(p, { x: F.roof + 200, y: 300, vx: 0, vy: 0, g: true });
    let air = 0;
    for (let t = 0; t < 200 && p.x < F.wall + 10; t++) {
      movePlayer(p, KEY.RIGHT);
      if (!p.g) air++;
    }
    assert.ok(top && air === 0 && p.y === F.top && p.g, `walked up the firewall's steps onto its top: ${Math.round(p.x)},${p.y}, ${air} in the air`);
    assert.ok(climbs(top, r7), 'a jump off the firewall takes the next roof');
    usePlatforms(road.platforms);
  }
  const masked = () => room.game.players.filter((p) => p.kind === 'masked');
  const run = (steps, x, y) => {
    for (let t = 0; t < steps; t++) {
      Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 99 });
      room.send(JSON.stringify({ s: t, b: 0 }));
      room.tick();
      assert.ok(masked().length <= 3, 'never more than 3 at once');
    }
  };
  run(30 * 8, road.town.roofs + 110, 270);
  assert.ok(masked().length > 0, 'they come on the first roof');
  assert.ok(last.camp.mo <= 3, 'only the first group of 3 so far');
  for (const p of masked()) assert.ok(p.hero === S.MASKED && p.oj && p.crew && p.gun === S.PISTOL, 'masked, one jump, a crew, a pistol');
  assert.ok(!room.game.players.some((p) => p.kind === 'lookout'), 'the town watch is behind you');
  // A fall takes the living ones away and gives them back to the group.
  const before = last.camp.mo;
  const alive = masked().length;
  Object.assign(me, { y: H + 50, vy: 0, g: false, i: 0 });
  room.send(JSON.stringify({ s: 1e5, b: 0 }));
  room.tick();
  assert.equal(masked().length, 0, 'gone when you fall');
  assert.equal(last.camp.mo, before - alive, 'and given back');
  // Past the roofs they keep away from you: none on the stair.
  run(30 * 4, road.town.roofs + 1410, 195);
  run(2, road.town.stair + 70, 420);
  assert.equal(masked().length, 0, 'none past the roofs');
  // A tease stops them for a moment.
  assert.equal(C.TEASE_STEPS, 45);

  // The lift (Adrian, Nov 9): J in the cage takes it down, the page says when you're at the bottom, and from then on a fall puts you back at
  // its foot. The bay and the foot are walled off from each other.
  {
    let m = null;
    const lr = createRoad(stop, HANDLER, (x) => (m = x), 'hard');
    const you = lr.game.players[0];
    let s = 0;
    const press = (b) => {
      lr.send(JSON.stringify({ s: ++s, b }));
      lr.tick();
    };
    const lift = road.lift;
    assert.ok(road.props.some((p) => p.k === 'liftcage' && p.x === lift.x && p.y === lift.y), 'the cage stands in the shutter');
    assert.ok(road.platforms.some((f) => f.y === lift.foot.y && lift.foot.x > f.x && lift.foot.x < f.x + f.w), 'its foot is on the street');
    assert.ok(lift.walls[1] < lift.foot.x && lift.walls[0] > lift.x, 'the walls are between the bay and the foot');
    Object.assign(you, { x: lift.x, y: lift.y, vx: 0, vy: 0, g: true });
    press(0);
    assert.equal(m.camp.lv, 1, 'J is offered in the cage');
    assert.equal(m.camp.dn, 0);
    press(S.KEY.SHOOT);
    assert.equal(m.camp.ph, 'lift', 'J takes it down');
    assert.equal(lr.game.bullets.length, 0, 'and fires nothing');
    for (let i = 0; i < 30; i++) press(S.KEY.RIGHT);
    assert.equal(you.x, lift.x, 'you stand still on the way down');
    lr.send('{"landed":1}');
    press(0);
    assert.equal(m.camp.ph, 'road');
    assert.equal(m.camp.dn, 1, 'down');
    assert.equal(you.x, lift.foot.x, 'out at its foot');
    for (let i = 0; i < 60; i++) press(S.KEY.LEFT);
    assert.ok(you.x > lift.walls[1], 'the wall behind the foot holds');
    Object.assign(you, { y: H + 50, vy: 0, g: false, i: 0 });
    press(0);
    assert.equal(you.x, lift.foot.x, 'a fall puts you back at the foot');
    // The outfitter (Adrian, Nov 15): J at its door goes in instead of shooting; the page goes black and says so, and you're inside its room,
    // walled in, Jen's counter at one end; J there talks to her; J at its door takes you back out onto the street.
    const shop = road.shop;
    assert.ok(road.platforms.some((f) => f.street && f.y === shop.y && shop.x > f.x && shop.x < f.x + f.w), 'its door is on the street');
    const house = road.town.houses.find((h) => h.kind === 'armory');
    assert.ok(house && shop.x > house.x && shop.x < house.x + house.w, 'in the outfitter');
    const { room } = shop;
    assert.ok(road.platforms.some((f) => f.room && f.y === shop.y && f.x === room.x && f.w === room.w), 'the room has its floor');
    assert.ok(room.x + room.w < Math.min(...road.story.map((l) => l.x)), 'left of every line on the road');
    Object.assign(you, { x: shop.x + 20, y: shop.y, vx: 0, vy: 0, g: true });
    press(0);
    assert.equal(m.camp.sh, 1, 'J is offered at the door');
    press(S.KEY.SHOOT);
    assert.equal(m.camp.ph, 'shop', 'J goes in');
    assert.equal(lr.game.bullets.length, 0, 'and fires nothing');
    lr.send('{"door":1}');
    for (let i = 0; i < 10; i++) press(0);
    assert.equal(m.camp.ph, 'road');
    assert.equal(m.camp.in, 1, 'inside');
    assert.ok(you.g && you.y === shop.y && Math.abs(you.x - shop.inside) < 2, `standing in the room: ${you.x},${you.y}`);
    for (let i = 0; i < 80; i++) press(S.KEY.LEFT);
    assert.ok(you.x > room.x + 20, 'its wall holds');
    for (let i = 0; i < 200; i++) press(S.KEY.RIGHT);
    assert.ok(you.x < room.x + room.w - 20, 'at both ends');
    Object.assign(you, { x: shop.counter, vx: 0 });
    press(0);
    assert.equal(m.camp.jn, 1, 'J is offered at the counter');
    press(S.KEY.SHOOT);
    assert.equal(m.camp.ph, 'jen', 'J talks to her');
    assert.equal(lr.game.bullets.length, 0, 'and fires nothing');
    lr.send('{"bye":1}');
    press(0);
    assert.equal(m.camp.ph, 'road');
    Object.assign(you, { x: shop.inside, vx: 0 });
    press(0);
    assert.equal(m.camp.sh, 1, 'J is offered at its door');
    press(S.KEY.SHOOT);
    assert.equal(m.camp.ph, 'shop');
    lr.send('{"door":1}');
    for (let i = 0; i < 10; i++) press(0);
    assert.equal(m.camp.in, 0, 'out');
    assert.ok(Math.abs(you.x - shop.x) < 2 && you.y === shop.y, 'on the street at its door');
    // The dev name's teleport: you drop onto the floor under the point, inside the room too.
    lr.send(JSON.stringify({ tp: [5000, 200] }));
    for (let i = 0; i < 60; i++) press(0);
    assert.ok(Math.abs(you.x - 5000) < 2 && you.g, `teleported: ${you.x},${you.y}`);
    lr.send(JSON.stringify({ tp: [shop.counter, 300] }));
    for (let i = 0; i < 60; i++) press(0);
    assert.equal(m.camp.in, 1, 'into the room');
    assert.equal(you.y, shop.y);
  }
  // Dec 11: the swordsmith's (campaign.js SMITHY): a second door, its room walled, its tall cabinet a double jump off the floor (not a
  // single), the armour and the coins on it.
  {
    const SM = C.SMITHY;
    const smithy = road.shops.find((o) => o.smithy);
    assert.ok(smithy && road.shops[0].counter, 'two doors: the outfitter first, then the swordsmith');
    const cab = road.platforms.find((f) => f.x === SM.x + SM.cabinet.x && f.y === SM.cabinet.y);
    assert.ok(cab, 'the cabinet is a floor');
    assert.ok(420 - cab.y > 88 && 420 - cab.y < 150, 'a double jump up, not a single');
    assert.ok(cab.x + cab.w <= SM.x + SM.w - 40, 'inside the room’s right wall');
    for (const ch of road.chests) assert.ok(ch.y === cab.y && ch.x > cab.x && ch.x < cab.x + cab.w, 'the cabinet holds its chests');
    assert.ok(Math.abs(smithy.anvil - smithy.smith) > 2 * 30 + 10, 'the anvil and the master are two places');
  }
}

console.log('Lantern Row ok');

// Area 18, Every Blade (Adrian, Nov 14; docs/crossing.md): out of Mae's pond over the fallen crane to the foot of Kalpe's rig, through
// Kalpe's people, one kind and one trick a stretch.
{
  const C = await import('./site/campaign.js');
  const S = await import('./site/sim.js');
  const B = await import('./site/blades.js');
  const road = C.CROSSING_ROAD;
  const i = STOPS.findIndex((s) => s.road === road);
  const stop = STOPS[i];
  assert.equal(stop.area, 22, 'Area 19');
  assert.ok(stop.own, 'your own gear, as on The Search');
  assert.ok(STOPS[i - 1].hero === MAE && STOPS[i - 1].flees === 'rescue', 'after Mae gets away');
  assert.equal(STOPS[i + 1].hero, NINJA, 'and before Kalpe');
  assert.equal(road.arena, STOPS[i - 1].map, 'it starts in her arena');
  const same = (p) => (f) => f.x === p.x && f.y === p.y && f.w === p.w;
  const eaves = MAPS[road.arena].platforms;
  for (const p of eaves.slice(0, 3)) assert.ok(road.platforms.some((f) => f.ledge && same(p)(f)), `her floor at ${p.x},${p.y} is still there`);
  for (const p of eaves.slice(3)) assert.ok(!road.platforms.some(same(p)), `the crane's floor at ${p.x},${p.y} is in the water`);
  assert.ok(road.start.x > eaves[0].x && road.start.x < eaves[0].x + eaves[0].w && road.start.y === eaves[0].y, 'you start on the rock the film left you on');
  assert.ok(road.end > 13000 && road.end < 15000, 'longer than the old 9,000');
  // Adrian, Nov 14: no mafia, no boat.
  assert.ok(!road.battles && !road.boat && !road.blasts, 'the mafia and the boat are gone');
  const floorAt = (o) => road.platforms.find((p) => p.y === o.y && o.x > p.x && o.x < p.x + p.w);
  for (const grp of road.blades) for (const [x, y] of grp.at) assert.ok(floorAt({ x, y }), `the ${grp.kind} at ${x},${y} has a floor`);
  // Adrian, Nov 14: a hit sends them into the water, not onto the next floor. Each stands alone, with at least 170 of open water either
  // side (past a single jump, so they can't hop back) and nothing under.
  for (const grp of road.blades) {
    for (const [x, y] of grp.at) {
      const own = floorAt({ x, y });
      const others = road.platforms.filter((p) => p !== own && !p.off);
      assert.ok(!others.some((p) => p.x < own.x + own.w + 170 && p.x + p.w > own.x - 170 && p.y >= own.y - 75), `open water round the ${grp.kind} at ${x}`);
    }
  }

  let last = null;
  const open = (diff = 'hard') => {
    last = null;
    const room = createRoad(stop, null, (m) => (last = m), diff);
    return [room, room.game.players[0]];
  };
  let s = 0;
  const tick = (room, b = 0) => {
    room.send(JSON.stringify({ s: ++s, b }));
    room.tick();
  };
  const put = (me, x, y) => Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 0 });
  // Stands you somewhere for a while, out of harm's way.
  const hold = (room, me, steps, x, y, b = 0) => {
    for (let t = 0; t < steps; t++) {
      Object.assign(me, { x, y, vx: 0, vy: 0, g: true, i: 99 });
      tick(room, b);
    }
  };
  const fell = () => !!last?.x.some((f) => f.k === 'fell' && f.id === 0);
  const sinks = road.platforms.filter((p) => p.sink);
  const armAt = (seg) => sinks.findIndex((p) => p.sink === 'arm' && p.seg === seg);

  // The wreck: the jam dips and comes back, the arm goes under behind you once you're on it, a log a moment after you land.
  {
    const [room, me] = open();
    put(me, 745, 476);
    for (let t = 0; t < 40; t++) tick(room);
    assert.ok(last.camp.sn[0] === B.JAM_DIP && me.y === 476 + B.JAM_DIP && me.g, 'stood on, the jam dips and you ride it');
    put(me, 900, 455);
    let t = 0;
    for (; t < 90 && !fell(); t++) tick(room);
    assert.ok(fell() && t > B.ARM_LEAD && t < B.ARM_LEAD + B.UNDER, `stand on the arm and it takes you under (${t} steps)`);
    // Run it from the jam and you're ahead of it the whole way.
    const [room2, me2] = open();
    put(me2, 770, 476 + 0);
    let ran = 0;
    for (; ran < 150 && me2.x < 1360 && !fell(); ran++) {
      const jump = me2.g && me2.x > 776 && me2.x < 800 ? KEY.JUMP : 0;
      tick(room2, KEY.RIGHT | jump);
    }
    assert.ok(!fell() && me2.x >= 1360, `running, the arm never catches you (x ${me2.x})`);
    assert.ok(last.camp.sn[armAt(0)] !== 0, 'though it went under behind you');
    const log = sinks.findIndex((p) => p.sink === 'log');
    const l = sinks[log];
    put(me2, l.x + l.w / 2, l.y);
    for (t = 0; t < 60 && !fell(); t++) tick(room2);
    assert.ok(fell() && t > B.LOG_WAIT, 'a log goes under a moment after you land');
    hold(room2, me2, 30 * 5, 1830, 420);
    assert.equal(last.camp.sn[log], 0, 'and floats back up');
  }

  // Her girls: a war fan out to you and back to her hand, dipping to your chest out and passing over your head back.
  {
    const [room, me] = open();
    const [gx, gy] = road.blades[0].at[0];
    hold(room, me, 1, 2100, 420);
    const girl = room.game.players.find((p) => p.blade === 'fan');
    assert.ok(girl && girl.hero === S.FAN_GUARD && girl.light && girl.crew, 'one of her girls, light, on Kalpe’s side');
    let fan = null;
    // Kalpe passes first, and she watches him.
    for (let t = 0; t < 300 && !fan; t++) {
      put(me, 2400, 420);
      tick(room);
      fan = room.game.fans[0];
    }
    assert.ok(fan && fan.cv === -1, 'she throws at you');
    const id = fan.id;
    let near = Infinity;
    let far = 0;
    let n = null;
    for (let t = 0; t < 200 && (n = room.game.fans.find((f) => f.id === id)); t++) {
      far = Math.max(far, gx - n.x);
      near = n.x;
      hold(room, me, 1, 1800, 420);
    }
    assert.ok(far > 200 && Math.abs(near - gx) < 45, `it goes out ${Math.round(far)} and comes back to her (${Math.round(near - gx)})`);
    // In its way, standing still: thrown.
    const [room2, me2] = open();
    hold(room2, me2, 1, 2100, 420);
    let hit = false;
    for (let t = 0; t < 400 && !hit; t++) {
      put(me2, 2560, 420);
      tick(room2);
      hit = last.x.some((f) => f.k === 'fanhit' && f.id === 0);
    }
    assert.ok(hit, 'a fan that reaches you throws you');
    // The lanterns: a fan through one cuts it down, and it burns where it lands.
    const [room3, me3] = open();
    const ln = road.lanterns[1];
    hold(room3, me3, 1, 3300, 420);
    room3.game.fans.push({ id: 999, o: room3.game.players.find((p) => p.blade === 'fan').id, x: ln.x + 40, y: ln.y, vx: -1, vy: 0, t: 0, cv: -1, x0: ln.x + 40, y0: ln.y, R: 200, dy: 0, up: 0, T: 80 });
    hold(room3, me3, 20, 3300, 420);
    assert.equal(last.camp.lu[1], 0, 'the fan cuts the lantern down');
    let burning = false;
    for (let t = 0; t < 60 && !burning; t++) {
      hold(room3, me3, 1, 3300, 420);
      burning = room3.game.fires.some((f) => Math.abs(f.x - ln.x) < 2 && f.y === ln.bot);
    }
    assert.ok(burning, 'and it burns on the walk under it');
  }

  // His men: close in, one drops his smoke and steps out of a new cloud off to one side of you.
  {
    const [room, me] = open();
    const [mx, my] = road.blades[3].at[0];
    hold(room, me, 1, 5400, 420);
    const man = room.game.players.find((p) => p.blade === 'smoke');
    assert.ok(man && man.hero === S.MASKED && man.oj && man.bombs === 2, 'a masked man with two smoke bombs');
    let gone = false;
    // Not while Kalpe passes: they watch him.
    for (let t = 0; t < 400 && !gone; t++) {
      hold(room, me, 1, mx - 250, my);
      gone = !room.game.players.includes(man);
    }
    assert.ok(gone && last.camp.sm.length === 1, 'he drops his smoke and is gone');
    let back = false;
    for (let t = 0; t < B.SMOKE_GONE + 5 && !back; t++) {
      hold(room, me, 1, mx - 250, my);
      back = room.game.players.includes(man);
    }
    const off = Math.abs(man.x - me.x);
    assert.ok(back && off >= 200 && off <= 420 && last.camp.sm.length === 2, `and steps out of a new cloud ${Math.round(off)} from you`);
    assert.ok(room.game.floors.some((pl) => pl.y === man.y && man.x > pl.x && man.x < pl.x + pl.w), 'on a floor');
    // A swap man: your hit lands on a log, and he's behind you.
    const [room2, me2] = open();
    const [wx, wy] = road.blades[5].at[0];
    hold(room2, me2, 1, 8100, 345);
    const sw = room2.game.players.find((p) => p.blade === 'swap');
    sw.bombs = 0;
    // On your terrace in front of you, so the place behind you is floor.
    Object.assign(sw, { x: 8300, y: 345, vx: 0, vy: 0, g: true, i: 0 });
    me2.f = 1;
    let swapped = false;
    for (let t = 0; t < 40 && !swapped; t++) {
      hold(room2, me2, 1, 8180, 345, t % 12 ? 0 : KEY.SHOOT);
      swapped = last.camp.sw === 1;
    }
    assert.ok(swapped && last.camp.sl.length === 1, 'shot, he leaves a log');
    assert.ok(sw.x < me2.x && sw.y === me2.y && sw.f === 1 && !sw.swp, 'and is behind you, facing you, once only');
  }

  // The bell: landing on the tower before a walk rings it, and the walk goes after `warn`. On it, you go down with it and fall: no climbing
  // (Adrian, Nov 14). Back at a flag, it's whole again.
  {
    const [room, me] = open();
    const w = road.walks[1];
    hold(room, me, 1, w.at + 20, w.y);
    assert.equal(last.camp.tl, 1, 'it tolls');
    assert.equal(last.camp.wk[1][1], w.warn, 'and the rope goes after the warning');
    put(me, w.x + w.w - 60, w.y);
    let t = 0;
    for (; t < w.warn + 60 && !(last.camp.wk[1][2] > 0); t++) {
      me.i = 99;
      tick(room);
    }
    assert.ok(t > w.warn && t < w.warn + 40, `it swings down in under a second and a half (${t - w.warn} steps)`);
    assert.ok(!room.game.floors.some((pl) => pl.walk === 1), 'then it tears off: nothing of it to stand on');
    for (t = 0; t < 60 && !fell(); t++) tick(room);
    assert.ok(fell(), 'and you go down with it');
    assert.ok(last.camp.wk[1][0] === 0 && room.game.floors.filter((pl) => pl.walk === 1).every((pl) => pl.y === w.y), 'back at the flag, the walk is whole again');
    // The last walk goes only once you're on it, past its middle.
    const n = road.walks.length - 1;
    const end = road.walks[n];
    hold(room, me, 5, end.x - 30, end.y);
    assert.equal(last.camp.wk[n][1] + last.camp.wk[n][0], 0, 'not from the tower');
    hold(room, me, 1, end.at + 10, end.y);
    assert.ok(last.camp.wk[n][1] > 0, 'but under you, it goes');
    // Jump for the cliff as it goes, and you make it.
    const cliff = road.platforms.find((p) => p.cliff);
    for (const kick of [0, 4]) {
      const [room2, me2] = open();
      hold(room2, me2, 1, end.at + 10, end.y);
      let k = -1;
      for (t = 0; t < 120 && !(me2.g && me2.y === cliff.y && me2.x > cliff.x) && !fell(); t++) {
        if (k < 0 && last.camp.wk[n][0] > 0) k = 0;
        const keys = KEY.RIGHT | (k === kick || k === kick + 9 ? KEY.JUMP : 0);
        if (k >= 0) k++;
        me2.i = 99;
        tick(room2, keys);
      }
      assert.ok(me2.g && me2.y === cliff.y && me2.x > cliff.x, `jumping ${kick} steps after it goes, you reach the cliff (x ${Math.round(me2.x)}, y ${Math.round(me2.y)})`);
    }
  }

  // Nov 15 (Adrian): Kalpe and Mae no longer run past, and the two at the end are gone: the cliff top is clear to the goal.
  assert.ok(!road.glimpses, 'no run-past');
  assert.ok(road.blades.every((grp) => grp.at.every(([x]) => x < road.crossing.gorge)), 'nobody of his past the valley');
  assert.ok(road.platforms.some((pl) => pl.meadow && road.goal.x > pl.x && road.goal.x < pl.x + pl.w && pl.y === road.goal.y), 'the goal is on the grass');

  // His men don't dash, not even to save themselves (Adrian, Nov 15); his girls are left as they were.
  {
    const [room, me] = open();
    const grp = road.blades.find((g) => g.kind === 'smoke');
    hold(room, me, 1, grp.wake + 1, 420);
    const man = room.game.players.find((p) => p.blade === 'smoke');
    assert.ok(man, 'a man is out');
    let dashed = false;
    for (let t = 0; t < 60 && room.game.players.includes(man); t++) {
      Object.assign(man, { x: grp.at[0][0] + 100, vx: 3, g: false, vy: 2, dc: 0 });
      hold(room, me, 1, grp.wake + 1, 420);
      if (man.dc > 0) dashed = true;
    }
    assert.ok(!dashed, 'off his pillar, he falls without a dash');
  }

  // A flag is always safe (Adrian, Nov 14): nobody of his stands level with one within a pistol's reach, and back at one, nobody shoots,
  // throws or smokes for FLAG_SAFE.
  const reach = S.GUNS[S.PISTOL].speed * S.GUNS[S.PISTOL].life;
  for (const flag of road.checks) {
    for (const grp of road.blades) for (const [x, y] of grp.at) assert.ok(Math.abs(y - flag.y) > 30 || Math.abs(x - flag.x) > reach, `the ${grp.kind} at ${x},${y} is level with the flag at ${flag.x}`);
  }
  {
    const [room, me] = open();
    const flag = road.checks[4];
    // Two steps: dropped straight here, the garden's people take a step to leave and free their places.
    hold(room, me, 2, flag.x + 10, flag.y);
    assert.ok(room.game.players.some((p) => p.blade === 'swap'), 'his men are out');
    Object.assign(me, { y: H + 50, vy: 0, g: false, i: 0 });
    tick(room);
    assert.ok(fell() && me.x === flag.x, 'back at the flag');
    for (let t = 0; t < B.FLAG_SAFE - 2; t++) {
      tick(room);
      assert.ok(!room.game.bullets.some((b) => b.o !== 0) && !room.game.fans.length && !last.camp.sm.length, `nothing comes at you ${t} steps after`);
    }
  }

  // The gorge's low beams: anyone on one starts it going; it lets go of whoever is on it, and it's back a while later.
  {
    const [room, me] = open();
    const beam = road.platforms.find((p) => p.crumble);
    const on = () => room.game.floors.includes(beam);
    hold(room, me, 1, beam.x + beam.w / 2, beam.y);
    for (let t = 0; t < beam.wait - 2; t++) tick(room);
    assert.ok(on(), 'it holds a moment');
    for (let t = 0; t < 6 && on(); t++) tick(room);
    assert.ok(!on(), 'then lets go');
    for (let t = 0; t < 30 * 8; t++) hold(room, me, 1, 9480, 270);
    assert.ok(!on(), 'and stays gone (Adrian: no refill)');
    // One of his men on another, alone: it goes under him too.
    const other = road.platforms.filter((p) => p.crumble)[2];
    const man = room.game.players.find((p) => p.blade) ?? null;
    if (man) {
      Object.assign(man, { x: other.x + other.w / 2, y: other.y, vx: 0, vy: 0, g: true });
      for (let t = 0; t < other.wait + 4 && room.game.floors.includes(other); t++) hold(room, me, 1, 9480, 270);
      assert.ok(!room.game.floors.includes(other), 'under one of his men too');
    }
  }

  // Every hop on the way, and the road's floors hold their props, flags and people.
  for (const o of [road.start, road.goal, ...road.checks, ...road.props]) assert.ok(floorAt(o), `${o.x},${o.y} has a floor`);

  // From her rock to the dawn rock in the real room on Easy: run, jump, second jump, and a shot straight ahead now and then, as anyone would
  // (her girls stand where only a shot moves them). The wreck goes under, her girls throw, his
  // men smoke and shoot, and it can still be crossed. Their brains roll dice, so this run isn't the same twice; a fall only costs time.
  // The gorge is the bell's: its own checks above.
  {
    const dawn = road.platforms.filter((p) => p.x + p.w <= road.crossing.gorge).sort((p, q) => p.x - q.x).pop();
    const ordered = road.platforms.filter((p) => !p.off && p.x <= dawn.x).sort((a, b) => a.x - b.x);
    const hops = ordered.map((pl, k) => (k ? hop(SNIPER, ordered[k - 1], pl, road.platforms) : null));
    // On Easy: a bot that never shoots back is no match for Hard men, and needn't be.
    const [room, me] = open('easy');
    // Where you stand, on the room's own floors: the wreck's are moving copies.
    const live = ordered.map((pl) => room.game.floors.find((f) => f.x === pl.x && f.w === pl.w && (f.sink ? true : f.y === pl.y)));
    let airborne = 0;
    let plan = null;
    let falls = 0;
    let pause = 0;
    let t = 0;
    for (; t < 30 * 600 && !(me.g && me.y === dawn.y && me.x > dawn.x + 40); t++) {
      let keys = 0;
      if (pause > 0) pause--;
      else {
        keys = KEY.RIGHT;
        const at = live.findIndex((pl) => pl && me.y === pl.y && me.x + 12 > pl.x && me.x - 12 < pl.x + pl.w);
        if (me.g) airborne = 0;
        if (me.g && at >= 0 && at < ordered.length - 1 && me.x >= Math.min(ordered[at].x + ordered[at].w - 14, ordered[at + 1].x - 20)) {
          plan = hops[at + 1];
          keys |= KEY.JUMP;
          airborne = 1;
        } else if (airborne) {
          airborne++;
          if (plan >= 0 && airborne === plan + 3) keys |= KEY.JUMP;
        }
      }
      tick(room, keys | (t % 12 === 0 ? KEY.SHOOT : 0));
      if (fell()) pause = (++falls * 23) % 70;
    }
    assert.ok(me.x > dawn.x + 40, `reached the dawn rock, stopped at x ${Math.round(me.x)} after ${falls} falls`);
    console.log(`Every Blade: a bot firing straight ahead got from her rock to the dawn in ${Math.round(t / 30)} s with ${falls} falls`);
  }
  useMap(0);
  console.log('Every Blade ok');
}


// Mae's fight (Area 17): after the Long Glide she glides straight home to her tower; at her last heart all three guards drop back in with her.
{
  const stop = STOPS.find((s) => s.kind === 'fight' && s.hero === MAE && !s.also);
  const room = createFight(stop, SNIPER, () => {}, 'medium');
  room.send(JSON.stringify({ go: 1 }));
  const g = room.game;
  const [me, boss] = g.players;
  const tick = (n) => {
    for (let i = 0; i < n; i++) {
      me.lives = 5;
      Object.assign(me, { x: 300, y: 345, vx: 0, vy: 0, g: true });
      room.tick();
    }
  };
  tick(2);
  boss.lives = 4;
  Object.assign(boss, { y: H + 300, i: 0 });
  let home = null;
  for (let i = 0; i < 400 && !home; i++) {
    tick(1);
    if (!g.soars.length && g.glides.length) home = g.glides[0];
  }
  assert.ok(home && home.f === 1 && home.y === 420 && boss.x < 130, 'off the rock and home along the bottom row');
  for (let i = 0; i < 120 && g.glides.length; i++) tick(1);
  assert.ok(boss.x === 916, `back at her tower, got ${boss.x}`);
  for (const p of g.players.filter((p) => p.kind === 'guard')) p.lives = 0;
  tick(1);
  assert.equal(g.players.filter((p) => p.kind === 'guard').length, 0, 'guards gone');
  boss.lives = 2;
  Object.assign(boss, { y: H + 300, i: 0, gl: undefined });
  tick(1);
  // Nov 13 (Adrian): smoke on their spots first, then they step out of it, standing in formation down the crane.
  assert.ok(boss.lives === 1 && g.players.every((p) => p.kind !== 'guard'), 'not yet: smoke first');
  tick(20);
  const back = g.players.filter((p) => p.kind === 'guard');
  assert.ok(back.length === 3 && back.every((p) => p.lives === 1), 'all three back with her');
  assert.ok(back.every((p, k) => p.y === stop.guards[k][1] && Math.abs(p.x - stop.guards[k][0]) < 12), 'in formation down the crane');
  useMap(0);
  console.log('Mae ok');
}



// Kalpe's fight (Area 19): a duel, and in the real room his clock brings out all four of his moves.
{
  const stop = STOPS.find((s) => s.kind === 'fight' && s.hero === NINJA && !s.also);
  const room = createFight(stop, SNIPER, () => {}, 'medium');
  room.send(JSON.stringify({ go: 1 }));
  const g = room.game;
  const seen = new Set();
  for (let i = 0; i < 60 * 40; i++) {
    for (const p of g.players) if (p.lives < 3) p.lives = 5;
    room.tick();
    for (const m of g.kalpe) seen.add(m.kind);
  }
  assert.equal(g.players.length, 2, 'a duel: nobody else comes in');
  assert.deepEqual([...seen].sort(), ['hawk', 'log', 'ride', 'sink', 'sub'], `all five in 40 s, got ${[...seen]}`);
  useMap(0);
  console.log('Kalpe ok');
}


// ---------- Area 20, Mae and Kalpe (Adrian, Nov 14): both of them, 4 lives each, and it opens on Kalpe's rig with a climb up to it.
// Since Dec 15 on the Storm Keep (the user's pick) in place of The Vow; the climb, the lives and the face-off are as they were. ----------
{
  const { VOW_CLIMB } = await import('./site/sim.js');
  const i = 23;
  const stop = STOPS[i];
  assert.ok(stop.open && stop.name === 'Mae & Kalpe' && stop.hero === MAE && stop.also === NINJA, 'Area 21 is Mae and Kalpe together');
  assert.equal(MAPS[stop.map].name, 'The Storm Keep');
  assert.equal(stop.lives, 4);
  assert.ok(!unlockedHeroes(i + 1).includes(MAE) && !unlockedHeroes(i + 1).includes(NINJA), 'nothing unlocks until the ending is built');
  const arena = MAPS[stop.map].platforms;
  for (const [x, y] of [stop.start.you, stop.start.boss, stop.start.also]) assert.ok(arena.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w), `Area 20 spot ${x},${y} has a floor`);
  // Real air to fall into (Dec 16, the user: "theres no gap, where could they possible fall?"): open sky at both sides, Ken's Rise
  // wide, and a breach in the middle that no floor covers at any height.
  const covered = (x) => arena.some((p) => x >= p.x && x <= p.x + p.w);
  const left = Math.min(...arena.map((p) => p.x)), right = 960 - Math.max(...arena.map((p) => p.x + p.w));
  assert.ok(left >= 94 && left <= 145 && right >= 94 && right <= 145, `side air like Ken's Rise, got ${left} and ${right}`);
  let open = 0;
  for (let x = left + 1; x < 960 - right; x++) open = covered(x) ? open : open + 1;
  assert.ok(open >= 40, `a drop in the middle, got ${open}`);
  // The rig's floors are all there, moved as one; the start is the middle of its long bridge, where Area 19 left you.
  const rig = MAPS[STOPS[22].map].platforms;
  for (const p of rig) assert.ok(VOW_CLIMB.platforms.some((f) => f.x === p.x + VOW_CLIMB.dx && f.y === p.y + VOW_CLIMB.dy && f.w === p.w), `the rig's floor at ${p.x},${p.y} is on the climb`);
  assert.deepEqual(VOW_CLIMB.start, { x: bodySpot(rig).x + VOW_CLIMB.dx, y: bodySpot(rig).y + VOW_CLIMB.dy });
  // Of the arena's floors only the stair head is on the walk (Adrian, Nov 15): no landing on the veranda or the court before the fight.
  assert.deepEqual(arena.filter((p) => VOW_CLIMB.platforms.includes(p)), [arena[1]], 'only the stair head, unmoved');
  // Every gap is a running jump, at most a double: off the rig's far ledge, along the mountain, the last leap onto the stair head.
  const route = [VOW_CLIMB.platforms.find((p) => p.x === rig[1].x + VOW_CLIMB.dx && p.y === rig[1].y + VOW_CLIMB.dy), ...VOW_CLIMB.flights, arena[1]];
  assert.ok(route.every((p) => p.y <= 420), 'all at the rig’s own height or above');
  usePlatforms(VOW_CLIMB.platforms);
  const hops = (a, b, second, stopAt) => {
    const p = { id: 0, x: a.x + a.w - 20, y: a.y, vx: 6.5, vy: 0, g: true, j: 2, i: 0, f: 1, b: 0, c: 0, n: 0, hero: SNIPER, gun: 0 };
    for (let n = 0; n < 90; n++) {
      const run = p.x < b.x + stopAt ? KEY.RIGHT : 0;
      movePlayer(p, run | (n === 0 || n === second ? KEY.JUMP : 0));
      if (n > 2 && p.g) return p.y === b.y && p.x >= b.x && p.x <= b.x + b.w;
    }
    return false;
  };
  for (let k = 1; k < route.length; k++) {
    const [a, b] = [route[k - 1], route[k]];
    const ok = [-1, 6, 9, 12].some((second) => [10, b.w / 2, b.w].some((stopAt) => hops(a, b, second, stopAt)));
    assert.ok(ok, `gap ${k}: from ${a.x},${a.y} to ${b.x},${b.y} with at most a double jump`);
  }
  useMap(0);

  // The room: you climb while they wait, a missed hop puts you back, and their fight starts when you reach their floors.
  let last = null;
  const room = createFight(stop, SNIPER, (m) => (last = m));
  const me = room.game.players[0];
  const [mae, kalpe] = [room.game.players[1], room.game.players[2]];
  assert.deepEqual([mae.hero, kalpe.hero, mae.lives, kalpe.lives, mae.crew, kalpe.crew], [MAE, NINJA, 4, 4, 1, 1], 'two of them, 4 lives each, on one side');
  room.send('{"go":1}');
  room.tick();
  assert.equal(last.camp.ph, 'climb', 'it opens on the climb');
  assert.deepEqual([me.x, me.y], [VOW_CLIMB.start.x, VOW_CLIMB.start.y]);
  const at = [mae.x, kalpe.x];
  room.send(JSON.stringify({ s: 1, b: KEY.SHOOT | KEY.SKILL }));
  for (let n = 0; n < 20; n++) room.tick();
  assert.equal(last.u.length, 0, 'no shots on the way up');
  assert.deepEqual([mae.x, kalpe.x], at, 'they wait');
  room.send(JSON.stringify({ s: 2, b: 0 }));
  Object.assign(me, { x: route[3].x + 20, y: route[3].y, vx: 0, vy: 0, g: true });
  room.tick();
  Object.assign(me, { y: VOW_CLIMB.fall + 10, g: false });
  room.tick();
  assert.deepEqual([me.x, me.y, me.lives], [route[3].x + route[3].w / 2, route[3].y, 5], 'a miss puts you back on the last floor you stood on, for nothing');
  Object.assign(me, { x: arena[1].x + 40, y: arena[1].y, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.ph, 'fight', 'on the stair head it starts (the talk was already done)');

  // Out of the fight only when both are out; you going out first is a loss.
  mae.lives = 1;
  Object.assign(mae, { y: H + 200 });
  for (let n = 0; n < 3; n++) room.tick();
  assert.equal(mae.lives, 0);
  assert.equal(last.camp.ph, 'fight', 'Kalpe fights on alone');
  kalpe.lives = 1;
  Object.assign(kalpe, { y: H + 200 });
  for (let n = 0; n < 3; n++) room.tick();
  assert.equal(last.camp.ph, 'flee', 'both out: the stop ends (its ending is to come)');

  const lose = createFight(stop, SNIPER, (m) => (last = m));
  lose.send('{"go":1}');
  lose.tick();
  Object.assign(lose.game.players[0], { x: arena[1].x + 40, y: arena[1].y, vx: 0, vy: 0, g: true });
  lose.tick();
  Object.assign(lose.game.players[0], { lives: 1, y: H + 200 });
  for (let n = 0; n < 3; n++) lose.tick();
  assert.equal(last.camp.ph, 'lost', 'with both of them still up, you going out loses');

  // The entrance (tea.js, Nov 15): the page doesn't say go during the walk, so landing stops in the face-off for its second half; the
  // face-off is Mae then Kalpe, both times.
  const wait = createFight(stop, SNIPER, (m) => (last = m));
  wait.tick();
  Object.assign(wait.game.players[0], { x: arena[1].x + 40, y: arena[1].y, vx: 0, vy: 0, g: true });
  wait.tick();
  assert.equal(last.camp.ph, 'intro', 'landing waits for the entrance');
  wait.send('{"go":1}');
  wait.tick();
  assert.equal(last.camp.ph, 'fight', 'then it starts');
  for (const met of [[], [stop.meet]]) assert.deepEqual(openingLines(stop, met).map((l) => [l.by ?? 'boss', l.text]), [['boss', 'Kalpe.'], ['also', 'I know.']], 'Mae, then Kalpe');
  const flat = MAPS[stop.map].platforms;
  for (const x of [stop.start.boss[0], stop.start.also[0]]) assert.ok(x > W / 2, `the spot at ${x} faces you`);
  assert.ok(flat[0].x < stop.start.boss[0] && stop.start.also[0] < flat[0].x + flat[0].w, 'both on the court');
  useMap(0);
  console.log('The Vow ok');
}

// ---------- The Storm Keep's lightning (Dec 15): a gold crackle on a mast, then the bolt throws whoever is on that roof; once they've
// lost half their hearts the crown is struck off and stays gone. Campaign only. ----------
{
  const S = await import('./site/sim.js');
  const KS = await import('./site/keepstorm.js');
  const stop = STOPS.find((s) => s.name === 'Mae & Kalpe');
  const floors = MAPS[S.STORM_KEEP].platforms;
  const crown = floors[S.STORM_CROWN];
  assert.equal(S.STORM_CROWN, floors.length - 1, 'the crown is the last floor');
  assert.ok(floors.every((p) => p === crown || p.y > crown.y), 'and the highest');
  let last = null;
  const seen = [];
  const room = createFight(stop, SNIPER, (m) => {
    last = m;
    for (const f of m.x ?? []) seen.push({ ...f, at: m.camp.t });
  });
  room.send('{"go":1}');
  room.tick();
  const me = room.game.players[0];
  const [mae, kalpe] = room.game.players.slice(1);
  Object.assign(me, { x: floors[1].x + 40, y: floors[1].y, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.ph, 'fight');
  // Stand on the crown until the first bolt (put back every step: they come for you meanwhile).
  let thrown = null;
  for (let n = 0; n < 12 * 30 && !thrown; n++) {
    Object.assign(me, { x: crown.x + 30, y: crown.y, vx: 0, vy: 0, g: true, lives: 5, i: 0 });
    room.tick();
    if (seen.some((f) => f.k === 'keepbolt')) thrown = { vx: me.vx, vy: me.vy };
  }
  const spark = seen.find((f) => f.k === 'keepspark');
  const bolt = seen.find((f) => f.k === 'keepbolt');
  assert.ok(spark && bolt, 'a crackle, then a bolt');
  assert.ok(spark.at >= 5 * 30 && spark.at <= 7 * 30, `the first crackle about 6 s in, got ${spark.at}`);
  assert.equal(bolt.at - spark.at, KS.SPARK, 'the bolt a crackle-length later');
  assert.ok(thrown && thrown.vy < 0 && Math.abs(thrown.vx) > 5, 'whoever is on the struck roof is thrown');
  assert.ok(!room.game.plat || room.game.plat.includes(crown), 'the crown stands while they have their hearts');
  // Half their hearts gone: the next bolt takes the crown, and it stays gone.
  mae.lives = 2;
  kalpe.lives = 2;
  for (let n = 0; n < 12 * 30 && !seen.some((f) => f.k === 'keepbreak'); n++) {
    Object.assign(me, { lives: 5, x: floors[0].x + 40, y: floors[0].y, vx: 0, vy: 0, g: true });
    room.tick();
  }
  assert.ok(seen.some((f) => f.k === 'keepbolt' && f.f === 2), 'the crown bolt is the big one');
  assert.ok(seen.some((f) => f.k === 'keepbreak'), 'the crown breaks off');
  assert.ok(!room.game.plat.includes(crown) && room.game.plat.length === floors.length - 1, 'and is no floor any more');
  assert.ok(last.camp.ks.br >= 0, 'the page hears it broke');
  for (let n = 0; n < 20 * 30; n++) {
    Object.assign(me, { lives: 5 });
    room.tick();
  }
  assert.ok(!room.game.plat.includes(crown), 'it stays gone');
  assert.ok(seen.filter((f) => f.k === 'keepbreak').length === 1, 'it breaks once');
  useMap(0);
  console.log('The Storm Keep ok');
}

// ---------- Area 3, the first boss (Adrian, Nov 17, later: the tutorial): no kit, no crates, 5 lives that run out ----------
{
  const stop = STOPS[2];
  const seen = [];
  const room = createFight(stop, null, (m) => seen.push(...m.x.map((f) => f.k)), 'medium', SNIPER);
  const g = room.game;
  room.send(JSON.stringify({ go: 1 }));
  for (let t = 0; t < 30 * 40; t++) {
    Object.assign(g.players[0], { lives: 5 });
    if (g.players[1]) g.players[1].lives = 5;
    room.tick();
  }
  assert.ok(!seen.includes('spraywarn') && !seen.includes('sprayfire'), 'no Typewriter');
  assert.ok(!seen.includes('liftbuzz') && !g.players.some((p) => p.kind === 'guard'), 'he calls no men');
  assert.ok(!g.crates.length && g.drop === Infinity, 'nothing falls from the sky');
  // Out of lives, the room waits on 'lost' (the page starts it again on his card).
  let last = null;
  const lose = createFight(stop, null, (m) => (last = m), 'medium', SNIPER);
  lose.send(JSON.stringify({ go: 1 }));
  lose.game.players[0].lives = 1;
  lose.game.players[0].y = 2000;
  for (let t = 0; t < 30 * 3 && last?.camp?.ph !== 'lost'; t++) lose.tick();
  assert.equal(last.camp.ph, 'lost', 'your 5 lives run out');
  console.log('The Boss: no kit, no crates, 5 lives');
}

// ---------- Area 2, the Counting House (Nov 17, bank.js): busy until they see you, the key from the last of the four, the door ----------
{
  const B = await import('./site/bank.js');
  // Dropped Nov 28 and kept unhooked (BANK_ROAD): no stop holds it any more, so it's checked on a stop of its own.
  const stop = { ...STOPS[1], road: BANK_ROAD, use: undefined, films: undefined };
  let last = null;
  const room = createRoad(stop, SNIPER, (m) => (last = m));
  const g = room.game;
  const me = g.players[0];
  const men = () => g.players.filter((p) => p.kind === 'bank');
  const press = (b) => {
    room.send(JSON.stringify({ s: 1, b }));
    room.tick();
    room.send(JSON.stringify({ s: 1, b: 0 }));
    room.tick();
  };
  // Flags are always safe (Adrian, Nov 14): nobody level with where you come in is within pistol reach.
  for (const m of B.BANK_MEN) if (m.y === BANK_ROAD.start.y) assert.ok(Math.abs(m.x - BANK_ROAD.start.x) > 720, `the man at ${m.x} is out of reach of the start`);
  for (let t = 0; t < 60; t++) room.tick();
  assert.ok(men().every((p) => p.al === -1 && Math.abs(p.x - p.home) < 1), 'his four stay busy while you are out of sight');
  // The door without the key: locked, and J doesn't end the room.
  Object.assign(me, { x: B.DOOR_X, y: B.FLOOR, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.bk.at, 'locked', 'J at the door tries it');
  press(KEY.SHOOT);
  assert.equal(last.camp.ph, 'road', 'locked without the key');
  // Walking along the counter, the canister comes; J at the basket reads it.
  Object.assign(me, { x: B.TUBE, y: B.FLOOR, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.bk.tb, 1, 'the canister is in the basket');
  press(KEY.SHOOT);
  assert.equal(last.camp.bk.tb, 2, 'and read');
  // Seen: he startles, then fights.
  const near = men()[0];
  Object.assign(me, { x: near.x - 200, y: near.y, vx: 0, vy: 0, g: true });
  room.tick();
  assert.ok(near.al >= 0, 'close enough and he sees you');
  // Three out cold, the fourth down a chute: the key drops at the chute's lip, on a floor.
  const four = men();
  for (const p of four.slice(0, 3)) p.kh = KO_HITS;
  room.tick();
  assert.equal(last.camp.bk.ko.length, 3, 'three out cold');
  assert.equal(last.camp.bk.key, null, 'no key while one is left');
  Object.assign(four[3], { x: (B.PITS[1][0] + B.PITS[1][1]) / 2, y: B.FLOOR + 30, vy: 4, g: false });
  room.tick();
  room.tick();
  assert.equal(men().length, 0, 'the last one is gone down the chute');
  const [kx, ky] = last.camp.bk.key;
  assert.ok(B.BANK_PLATFORMS.some((pl) => pl.y === ky && kx >= pl.x && kx <= pl.x + pl.w), 'the key lies on a floor, not over the chute');
  for (let t = 0; t < 20; t++) room.tick();
  Object.assign(me, { x: kx, y: ky, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.bk.hk, 1, 'you take the key');
  Object.assign(me, { x: B.DOOR_X, y: B.FLOOR, vx: 0, vy: 0, g: true });
  room.tick();
  assert.equal(last.camp.bk.at, 'door', 'with it, J unlocks the door');
  press(KEY.SHOOT);
  assert.equal(last.camp.ph, 'goal', 'and the room ends there');
  // The chutes (Adrian, Nov 17: much bigger gaps): a running single jump falls in, a running double jump clears each.
  for (const [pa, pb] of B.PITS) {
    for (const second of [0, 12]) {
      const r = createRoad(stop, SNIPER, () => {});
      r.game.players = r.game.players.slice(0, 1);
      const p = r.game.players[0];
      Object.assign(p, { x: pa - 400, y: B.FLOOR, g: true, vx: 0, vy: 0 });
      let at = -1;
      let n = 0;
      for (let t = 0; t < 300; t++) {
        let k = KEY.RIGHT;
        if (at < 0 && p.x >= pa - 2) (at = t), (k |= KEY.JUMP);
        if (second && at >= 0 && t === at + second) k |= KEY.JUMP;
        r.send(JSON.stringify({ s: ++n, b: k }));
        r.tick();
        if (at >= 0 && t > at + 2 && (p.g || p.y > B.FLOOR + 20)) break;
      }
      const over = p.g && p.y === B.FLOOR && p.x > pb;
      assert.equal(over, !!second, `${second ? 'a double' : 'a single'} jump ${second ? 'clears' : 'does not clear'} the chute at ${pa}`);
    }
  }
  console.log('The Counting House ok');
}

// ---------- Area 5, Larchfall (Nov 20): its own road; the ground with solid faces, flags on floors, every step and gap crossable ----------
{
  const stop = STOPS[4];
  const road = stop.road;
  const on = (x, y) => road.platforms.some((pl) => pl.y === y && x >= pl.x && x < pl.x + pl.w);
  assert.ok(on(road.start.x, road.start.y) && on(road.goal.x, road.goal.y), 'Larchfall starts and ends on a floor');
  for (const c of road.checks) assert.ok(on(c.x, c.y), `Larchfall flag ${c.x} stands on a floor`);
  // A face's top is the floor's own top, or the bottom of the face over it: no ledge to stand on halfway up a cliff.
  for (const f of road.risers) {
    const top = f.y - WALL_H;
    assert.ok(on(f.x + 1, top) || on(f.x + WALL_W - 1, top) || road.risers.some((o) => o.x === f.x && o.y === top), `Larchfall face at ${f.x},${top} is under a floor`);
  }
  const r = createRoad(stop, SNIPER, () => {});
  const p = r.game.players[0];
  let s = 0;
  const press = (b, n = 1) => {
    for (let k = 0; k < n; k++) {
      r.send(JSON.stringify({ s: ++s, b }));
      r.tick();
    }
  };
  const put = (x, y) => Object.assign(p, { x, y: y - 1, vx: 0, vy: 0, g: false });
  press(0, 5);
  // The Way Down's ice stands on a floor's middle (it's shot, not walked through), and the boys' and hunters' shots knock: out of the way
  // for the walking checks.
  r.game.walls = r.game.walls.filter((w) => !w.ice);
  r.game.players.length = 1;
  // Put on any floor, you stay on it: no face pushes you off.
  for (const pl of road.platforms) {
    const y = pl.ramp ? pl.y + pl.ramp / 2 : pl.y;
    put(pl.x + pl.w / 2, y);
    press(0, 4);
    assert.ok(Math.abs(p.y - y) < 0.01 && Math.abs(p.x - (pl.x + pl.w / 2)) < 2, `Larchfall: you stand on the floor at ${pl.x},${pl.y} (at ${Math.round(p.x)},${p.y})`);
  }
  // Nov 21: every bank is walked, up and back down, without leaving the ground.
  for (const pl of road.platforms.filter((q) => q.ramp && !q.hop && !q.fork)) {
    const upRight = pl.ramp < 0;
    const low = [upRight ? pl.x - 24 : pl.x + pl.w + 24, upRight ? pl.y : pl.y + pl.ramp];
    const high = upRight ? pl.y + pl.ramp : pl.y;
    put(low[0], low[1]);
    press(0, 3);
    let air = 0;
    const past = (x) => (upRight ? p.x > x : p.x < x);
    const highEnd = upRight ? pl.x + pl.w + 20 : pl.x - 20;
    for (let k = 0; k < 200 && !past(highEnd); k++) {
      press(upRight ? KEY.RIGHT : KEY.LEFT);
      if (!p.g) air++;
    }
    assert.ok(p.g && p.y === high && !air, `Larchfall: walk up the bank at ${pl.x} (at ${Math.round(p.x)},${p.y}, ${air} steps in the air)`);
    const lowEnd = upRight ? pl.x - 20 : pl.x + pl.w + 20;
    for (let k = 0; k < 200 && !(upRight ? p.x < lowEnd : p.x > lowEnd); k++) {
      press(upRight ? KEY.LEFT : KEY.RIGHT);
      if (!p.g) air++;
    }
    assert.ok(p.g && p.y === low[1] && !air, `Larchfall: walk down the bank at ${pl.x} (at ${Math.round(p.x)},${p.y}, ${air} steps in the air)`);
  }
  // Nov 23 (Adrian): the Rise's switchback. Walk up it without leaving the ground; Down takes you back down.
  {
    put(6480, 270);
    press(0, 3);
    let air = 0;
    const walk = (b, done) => {
      for (let k = 0; k < 300 && !done(); k++) {
        press(b);
        if (!p.g) air++;
      }
    };
    walk(KEY.RIGHT, () => p.x > 6862);
    assert.ok(p.g && p.y === 158 && !air, `Larchfall: up the first ramp to the landing (at ${Math.round(p.x)},${p.y})`);
    walk(KEY.LEFT, () => p.x < 6580);
    assert.ok(p.g && p.y === 45 && !air, `Larchfall: back up the second ramp to the top walk (at ${Math.round(p.x)},${p.y})`);
    walk(KEY.RIGHT, () => p.x > 6950);
    assert.ok(p.g && p.y === 45 && !air, `Larchfall: along the top walk onto the Rise (at ${Math.round(p.x)},${p.y}, ${air} steps in the air)`);
    put(6700, 45);
    press(0, 3);
    press(KEY.DOWN, 20);
    walk(KEY.RIGHT, () => p.x > 6862);
    assert.ok(p.g && p.y === 158, `Larchfall: Down off the top walk, then down to the landing (at ${Math.round(p.x)},${p.y})`);
    air = 0;
    walk(KEY.LEFT | KEY.DOWN, () => p.x < 6560);
    assert.ok(p.g && p.y === 270 && !air, `Larchfall: Down at the landing takes the first ramp down to the yard (at ${Math.round(p.x)},${p.y}, ${air} steps in the air)`);
  }
  // Nov 22 (Adrian): the ground in front of the blacksmith's (the tavern's old place) is flat: walk it end to end without leaving it.
  {
    put(1960, 395);
    press(0, 3);
    let air = 0;
    for (let k = 0; k < 400 && p.x < 2650; k++) {
      press(KEY.RIGHT);
      if (!p.g) air++;
    }
    assert.ok(p.g && p.y === 395 && p.x >= 2650 && !air, `Larchfall: the road past the blacksmith's is flat (at ${Math.round(p.x)},${p.y}, ${air} steps in the air)`);
  }
  const { GROUND, DECKS, RAMPS, groundAt } = await import('./site/larchmap.js');
  const ramped = (a1, b0) => RAMPS.some(([x0, x1]) => x0 <= a1 && x1 >= b0);
  // Every step up along the ground (25 to 50) is one jump; walking on, you land on the higher side.
  for (let i = 1; i < GROUND.length; i++) {
    const [a0, a1, ay] = GROUND[i - 1];
    const [b0, b1, by] = GROUND[i];
    // The Rise is the Long Stair's, not a jump.
    if (a1 !== b0 || by >= ay || ay - by > 50) continue;
    put(a1 - 34, ay);
    press(0, 2);
    press(KEY.RIGHT | KEY.JUMP, 1);
    press(KEY.RIGHT, 26);
    assert.ok(p.g && p.y <= by && p.x > b0, `Larchfall: one jump up the step at ${b0} (${ay} to ${by}; at ${Math.round(p.x)},${p.y})`);
  }
  // The range's gaps: a double jump from a running start crosses each (the boys there taken off first; their shots knock you).
  r.game.players.length = 1;
  for (let i = 1; i < GROUND.length; i++) {
    const [, a1, ay] = GROUND[i - 1];
    const [b0, , by] = GROUND[i];
    if (b0 - a1 < 100 || a1 < 8900) continue;
    put(a1 - 90, ay);
    press(0, 2);
    press(KEY.RIGHT, 12);
    press(KEY.RIGHT | KEY.JUMP, 1);
    press(KEY.RIGHT, 9);
    press(KEY.RIGHT | KEY.JUMP, 1);
    press(KEY.RIGHT, 30);
    assert.ok(p.y === by && p.x > b0, `Larchfall: a double jump clears the gap at ${a1} (at ${Math.round(p.x)},${p.y})`);
  }
  // Dec 5 (Adrian): a hole after each of the Way Down's drops; one running jump clears each.
  for (let i = 1; i < GROUND.length; i++) {
    const [, a1, ay] = GROUND[i - 1];
    const [b0, , by] = GROUND[i];
    // The footbridge spans its own ravine.
    if (b0 - a1 < 60 || a1 > -480 || by < ay - 20 || ramped(a1, b0) || DECKS.some((d) => d.k === 'walk' && d.x <= a1 && d.x + d.w >= b0)) continue;
    put(a1 - 60, ay);
    press(0, 2);
    press(KEY.RIGHT, 8);
    press(KEY.RIGHT | KEY.JUMP, 1);
    // Held until you're over the far side (some are narrow rocks), then let go.
    for (let k = 0; k < 24; k++) press(p.x < b0 + 30 ? KEY.RIGHT : 0);
    press(0, 30);
    assert.ok(p.y === by && p.x > b0, `Larchfall: one jump clears the Way Down's hole at ${a1} (at ${Math.round(p.x)},${p.y})`);
  }
  // Dec 6 (Adrian's "Hunting grounds"): past each hunter the far side is higher; a running double jump from the lip (the tree stand's,
  // where there is one) climbs onto it. And the stand itself is one double jump up from the ground under it.
  {
    const stand = DECKS.find((d) => d.k === 'stand');
    const climb = (x, y, to, ty) => {
      put(x, y);
      press(0, 2);
      press(KEY.RIGHT, 6);
      press(KEY.RIGHT | KEY.JUMP, 1);
      press(KEY.RIGHT, 7);
      press(KEY.RIGHT | KEY.JUMP, 1);
      for (let k = 0; k < 30; k++) press(p.x < to + 30 ? KEY.RIGHT : 0);
      press(0, 20);
      assert.ok(p.g && p.y === ty && p.x > to, `Larchfall: a double jump climbs to ${to},${ty} (at ${Math.round(p.x)},${p.y})`);
    };
    for (let i = 1; i < GROUND.length; i++) {
      const [, a1, ay] = GROUND[i - 1];
      const [b0, , by] = GROUND[i];
      if (b0 - a1 < 60 || a1 > -480 || by >= ay - 20 || ramped(a1, b0)) continue;
      const fromStand = stand.x + stand.w === a1;
      climb(a1 - 50, fromStand ? stand.y : ay, b0, by);
    }
    // Up through the stand from under it: a double jump lands you on it.
    put(stand.x + 25, groundAt(stand.x + 25));
    press(0, 3);
    press(KEY.JUMP, 1);
    press(0, 9);
    press(KEY.JUMP, 1);
    press(0, 40);
    assert.ok(p.g && p.y === stand.y, `Larchfall: a double jump up onto the tree stand (at ${Math.round(p.x)},${p.y})`);
  }
  // Nov 23, later (Adrian): a river under the range, three of Ken's boys on its islands; going under the water is a fall, splashed on it.
  {
    let snap = null;
    const rv = createRoad(stop, SNIPER, (m) => (snap = m));
    const me = rv.game.players[0];
    let t = 0;
    const step = (b = 0) => {
      rv.send(JSON.stringify({ s: ++t, b }));
      rv.tick();
    };
    for (let k = 0; k < 5; k++) step();
    assert.equal(rv.game.players.filter((o) => o.kind === 'lookout' && o.x > road.river.x).length, 3, 'Larchfall: three boys on the range');
    Object.assign(me, { x: 8740, y: road.river.y + 14, vx: 0, vy: 0, g: false });
    step();
    assert.ok(snap?.x.some((f) => f.k === 'fell' && f.id === 0 && f.sy === road.river.y), 'Larchfall: under the river is a fall, splashed on its surface');
    assert.equal(me.x, road.start.x, 'Larchfall: back at the start after the river (no flag yet)');
  }
  // Nov 30 (Adrian): The Way Down at its left end: the rifle fires at its own rate (Dec 1, Adrian: the 5 s wait is K's); one round brings
  // the whole ice column down and the hunter behind it (Dec 6: one column, five hunters).
  {
    const W = road.way;
    const rv = createRoad(stop, SNIPER, () => {});
    const g = rv.game;
    const me = g.players[0];
    let t = 0;
    const step = (b = 0) => {
      rv.send(JSON.stringify({ s: ++t, b }));
      rv.tick();
    };
    for (let k = 0; k < 5; k++) step();
    assert.equal(me.x, road.start.x, 'The Way Down: you start at the tunnel’s mouth');
    const ice = () => g.walls.filter((w) => w.ice === 1).length;
    assert.equal(W.ICE.length, 1, 'The Way Down: one ice column (Adrian, Dec 6: fewer)');
    assert.equal(ice(), W.ICE[0][2], 'The Way Down: the column stands');
    const hunters = () => g.players.filter((p) => W.HUNTERS.some((h) => h.x === p.home));
    assert.equal(hunters().length, 5, 'The Way Down: five hunters');
    // The second hunter behind the ice: one round through the column takes him too.
    Object.assign(me, { x: W.ICE[0][0] - 70, y: W.ICE[0][1], vx: 0, vy: 0, g: true, f: 1, gun: SNIPER_GUN, ammo: 5, c: 0, i: 0 });
    step(KEY.SHOOT);
    assert.equal(me.ammo, 4, 'The Way Down: a round spent, as anywhere');
    assert.ok(me.c > 0 && me.c < STEPS_PER_SEC, 'The Way Down: the gun waits its own short wait, not 5 s');
    for (let k = 0; k < 8; k++) step();
    assert.equal(ice(), 0, 'The Way Down: one round, the whole column');
    for (let k = 0; k < 90; k++) step();
    assert.ok(!g.players.some((p) => p.home === W.HUNTERS[1].x), 'The Way Down: the hunter behind the ice went into the ravine');
  }
  // Dec 6: every hunter, shot from the left at his own height, goes into the ravine behind him (memory: foes need a drop).
  for (const [n, h] of road.way.HUNTERS.entries()) {
    const rv = createRoad(stop, SNIPER, () => {});
    const g = rv.game;
    const me = g.players[0];
    let t = 0;
    const step = (b = 0) => {
      rv.send(JSON.stringify({ s: ++t, b }));
      rv.tick();
    };
    for (let k = 0; k < 3; k++) step();
    // The others out of the way, so only he is on the line.
    g.players = g.players.filter((p) => p === me || p.home === h.x);
    g.walls = g.walls.filter((w) => !w.ice);
    // You on ground to his left (a fall of your own would put everyone back).
    const off = [120, 160, 200, 80, 60].find((o) => groundAt(h.x - o) != null && Math.abs(groundAt(h.x - o) - h.y) < 40) ?? [120, 160, 200].find((o) => groundAt(h.x - o) != null);
    Object.assign(me, { x: h.x - off, y: h.y, vx: 0, vy: 0, g: true, f: 1, gun: SNIPER_GUN, ammo: 5, c: 0, i: 1e6 });
    step(KEY.SHOOT);
    for (let k = 0; k < 120; k++) step();
    assert.ok(!g.players.some((p) => p.home === h.x), `The Way Down: hunter ${n + 1} at ${h.x} goes into the ravine`);
  }
  console.log('Larchfall ok');
}

// ---------- Area 5's blacksmith (Nov 22, Adrian): coins level your unlocked gear, 50 / 100 / 150 / 200, all five levels; Vador inside ----------
{
  const C = await import('./site/campaign.js');
  const S = await import('./site/sim.js');
  const base = { ...C.loadSave(), done: 0, coins: 500, lv: {} };
  assert.deepEqual(C.FORGE_COST, [50, 100, 150, 200], 'his prices, every gear the same');
  assert.deepEqual(C.forgeGear(base), [SNIPER], 'only what you have unlocked: the rifle at first');
  assert.ok(C.forgeGear({ ...base, done: STOPS.length }).includes(TRAPPER), 'Ken’s net once he’s beaten');
  let sv = base;
  for (const [lv, coins] of [[2, 450], [3, 350], [4, 200], [5, 0]]) {
    sv = C.forge(sv, SNIPER);
    assert.ok(sv && C.levelIn(sv, SNIPER) === lv && sv.coins === coins, `level ${lv} for ${500 - coins} in all`);
  }
  assert.equal(C.forge({ ...sv, coins: 999 }, SNIPER), null, 'nothing past level 5');
  assert.equal(C.forge({ ...base, coins: 49 }, SNIPER), null, 'short of coins: nothing');
  assert.equal(C.forge(base, TRAPPER), null, 'locked gear: nothing');
  // The levels live in the save and come back clean.
  const stored = new Map();
  globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) };
  C.storeSave({ ...base, lv: { [SNIPER]: 3, [TRAPPER]: 9, 999: 2, [MAE]: 1 } });
  assert.deepEqual(C.loadSave().lv, { [SNIPER]: 3 }, 'a bad level or gear without levels is dropped');
  assert.equal(C.yourLevels()[SNIPER], 3, 'a room takes the blacksmith’s level');
  // In the room: through the blacksmith's door, J at Vador opens his forge and fires nothing; after it, your level counts at once.
  const stop = STOPS[4];
  const road = stop.road;
  const forgeShop = road.shops.find((x) => x.forge);
  let m = null;
  const r = C.createRoad(stop, SNIPER, (x) => (m = x));
  const you = r.game.players[0];
  let s = 0;
  const press = (b) => {
    r.send(JSON.stringify({ s: ++s, b }));
    r.tick();
  };
  for (let i = 0; i < 5; i++) press(0);
  assert.equal(S.levelOf(you, SNIPER), 3, 'you start the road at your level');
  Object.assign(you, { x: forgeShop.x, y: forgeShop.y, vx: 0, vy: 0, g: true });
  press(0);
  assert.ok(road.shop === forgeShop && m.camp.sh === 1, 'J is offered at the blacksmith’s door, not the leather shop’s');
  press(S.KEY.SHOOT);
  press(0);
  assert.equal(m.camp.ph, 'shop');
  r.send('{"door":1}');
  for (let i = 0; i < 10; i++) press(0);
  assert.equal(m.camp.in, 1, 'inside');
  assert.ok(you.x >= forgeShop.room.x && you.x < forgeShop.room.x + forgeShop.room.w && you.y === forgeShop.room.y, `in his room (${you.x},${you.y})`);
  Object.assign(you, { x: forgeShop.smith, vx: 0 });
  press(0);
  assert.equal(m.camp.vd, 1, 'J is offered at Vador');
  press(S.KEY.SHOOT);
  assert.equal(m.camp.ph, 'forge', 'J opens his forge');
  assert.equal(r.game.bullets.length, 0, 'and fires nothing');
  C.storeSave({ ...C.loadSave(), lv: { [SNIPER]: 4 } });
  r.send('{"forged":1}');
  press(0);
  assert.equal(m.camp.ph, 'road');
  assert.equal(S.levelOf(you, SNIPER), 4, 'what he forged counts at once');
  // The leather shop's door still works further on.
  Object.assign(you, { x: forgeShop.inside, vx: 0 });
  press(S.KEY.SHOOT);
  r.send('{"door":1}');
  for (let i = 0; i < 10; i++) press(0);
  const leather = road.shops.find((x) => x.leather);
  Object.assign(you, { x: leather.x, y: leather.y, vx: 0, g: true });
  press(0);
  assert.ok(road.shop === leather && m.camp.sh === 1, 'the leather shop’s door is its own');
  delete globalThis.localStorage;
  console.log('Blacksmith ok');
}

// ---------- Area 7, Rootwater (Nov 23, Adrian): a trap holds you 2 s and doesn't restart you; the weir's pins; the tripwire log ----------
{
  let last = null;
  const room = createRoad(STOPS[6], TRAPPER, (m) => (last = m));
  const me = room.game.players[0];
  let seq = 0;
  const tick = (b = 0) => {
    room.send(JSON.stringify({ s: ++seq, b }));
    room.tick();
  };
  tick();
  // Dec 8, later: this bank is the second croc's; Ken's net holds him (3 s) while the trap is tested.
  room.game.nets.push({ id: 951, x: last.camp.rw.cq[0], y: RW_CROC5.y - 12, vx: 0, vy: 0, o: me.id, t: 6 });
  tick();
  Object.assign(me, { x: RX(1440), y: RY(445), g: true, vx: 0, vy: 0, i: 0 });
  for (let t = 0; t < 8; t++) tick(KEY.RIGHT);
  assert.ok(me.jw > 0, 'Rootwater: a trap holds you');
  const at = me.x;
  for (let t = 0; t < 30; t++) tick(KEY.RIGHT);
  assert.ok(Math.abs(me.x - at) < 1, 'held, you go nowhere');
  tick(KEY.LEFT);
  assert.equal(me.f, -1, 'but you can turn to shoot');
  for (let t = 0; t < 40; t++) tick(KEY.RIGHT);
  assert.ok(me.x > at + 20, 'then you walk on');
  assert.equal(last.camp.fl, 0, 'no restart');
  assert.equal(last.camp.rw.tp[0], 1, 'the trap is spent');
  // The tripwire lets its log go.
  assert.equal(last.camp.rw.lg[0][2], 0, 'the log is held back');
  Object.assign(me, { x: RX(2320), y: RY(445), g: true, vx: 0, vy: 0, i: 0, jw: 0 });
  for (let t = 0; t < 6; t++) tick(KEY.RIGHT);
  assert.equal(last.camp.rw.lg[0][2], 1, 'the wire lets it go');
  // The weir: one pin at standing height, one off a jump, and the basin drains to the causeway.
  Object.assign(me, { x: RX(2650), y: RY(445), g: true, vx: 0, vy: 0, i: 0, jw: 0, f: 1 });
  for (let t = 0; t < 40 && last.camp.rw.wr[0]; t++) tick(t % 8 === 0 ? KEY.SHOOT : 0);
  assert.equal(last.camp.rw.wr[0], 0, 'a standing shot takes the low pin');
  for (let t = 0; t < 400 && last.camp.rw.wr[1]; t++) {
    if (me.g) Object.assign(me, { x: RX(2650), f: 1 });
    tick((me.g ? KEY.JUMP : 0) | (t % 3 === 0 ? KEY.SHOOT : 0));
  }
  assert.equal(last.camp.rw.wr[1], 0, 'a shot off a jump takes the high one');
  for (let t = 0; t < 120; t++) tick();
  assert.ok(room.game.floors.some((f) => f.causeway), 'drained: the causeway is a floor');
  // Dec 8, later (Adrian): the Green's jaguar, boar, herd and traps gone, five crocs on its low floor instead, the two earlier crocs' rules.
  assert.ok(!BEASTS_RW.some((b) => b.k === 'jaguar' || b.k === 'boar') && !RW_TRAPS.some(([x, y]) => y === RW_GREEN_CROC.y && x > RW_GREEN_CROC.x0 && x < RW_GREEN_CROC.x1), 'no jaguar, boar or trap on the Green');
  assert.equal(last.camp.rw.cg.length, 5, 'five crocs on the Green');
  Object.assign(me, { x: 6700 + RW_DESCENT, y: 236, g: true, vx: 0, vy: 0 });
  let packed = true;
  for (let t = 0; t < 900; t++) {
    tick();
    const xs = last.camp.rw.cg.map((c) => c[0]).sort((a, b) => a - b);
    if (xs.some((x, i) => i && x - xs[i - 1] < 60)) packed = false;
  }
  assert.ok(packed && last.camp.rw.hd.length === 1, 'they never walk through each other; no herd');
  {
    const c = last.camp.rw.cg[2];
    for (let t = 0; t < 14 && !(last.camp.rw.cg[2][2] === 4 && last.camp.rw.cg[2][5] === me.id); t++) {
      Object.assign(me, { x: last.camp.rw.cg[2][0] + (last.camp.rw.cg[2][1] > 0 ? 16 : -16), y: RW_GREEN_CROC.y, g: true, vx: 0, vy: 0, i: 0 });
      tick();
    }
    assert.ok(c && last.camp.rw.cg[2][2] === 4 && last.camp.rw.cg[2][5] === me.id, 'a Green croc takes you');
  }
  // Nov 23, later (Adrian): no trap or snare on a flag.
  for (const [x, y] of [...RW_TRAPS, ...RW_SNARES]) for (const [fx] of RW_FLAGS) assert.ok(Math.abs(x - fx) >= TRAP_CLEAR, `Rootwater: the trap at ${x},${y} is clear of the flag at ${fx}`);
}

// Area 1, The Old Drain (Dec 11): right to left, every way off every floor (walk off, Down, a jump, the second jump, a dash): the shaft
// is reached from the mouth, only through the crates and the box (the gallery's U-turn); the main is out of reach from the gallery and
// the walks, the brink out of reach from the crate bay.
{
  const { DRAIN_ROAD: road } = await import('./site/campaign.js');
  const fl = road.platforms;
  const reach = (list) => {
    usePlatforms(list);
    const on = (p) => list.findIndex((f) => p.x > f.x && p.x < f.x + f.w && Math.abs(p.y - f.y) < 0.5);
    const edges = list.map(() => new Set());
    list.forEach((a, ai) => {
      for (const x of [a.x + 6, a.x + a.w / 2, a.x + a.w - 6])
        for (const dir of [-1, 1])
          for (let second = -3; second < 26; second++)
            for (const dash of [-1, 0, 6, 14, 22]) {
              const p = fresh(SNIPER, a, list);
              usePlatforms(list);
              Object.assign(p, { x, y: a.y, vx: dir * 6.5, f: dir, dc: 0, ds: 0 });
              for (let t = 0; t < 110; t++) {
                const keys = (dir < 0 ? KEY.LEFT : KEY.RIGHT) | (second === -2 && t < 3 ? KEY.DOWN : 0) | (second >= -1 && (t === 0 || t === second + 2) ? KEY.JUMP : 0) | (t === dash ? KEY.DASH : 0);
                movePlayer(p, keys);
                if (p.y > H) break;
                const n = p.g && t > 1 ? on(p) : -1;
                if (n >= 0 && n !== ai) {
                  edges[ai].add(n);
                  break;
                }
              }
            }
    });
    return edges;
  };
  const kind = (k) => fl.filter((f) => f.dr === k);
  const idx = (f) => fl.indexOf(f);
  const edges = reach(fl);
  const from = (set) => {
    const seen = new Set(set);
    const todo = [...set];
    while (todo.length) for (const n of edges[todo.pop()]) if (!seen.has(n)) seen.add(n), todo.push(n);
    return seen;
  };
  const startF = fl.findIndex((f) => road.start.x > f.x && road.start.x < f.x + f.w && f.y === road.start.y);
  const goalF = fl.findIndex((f) => road.goal.x > f.x && road.goal.x < f.x + f.w && f.y === road.goal.y);
  assert.ok(from([startF]).has(goalF), 'The Old Drain: the shaft is reached from the mouth');
  const lowWay = [startF, ...fl.flatMap((f, i) => (f.y >= 420 && f.x > 2000 ? [i] : []))];
  const [gallery] = kind('gallery');
  const [main] = kind('main');
  const [box] = kind('box');
  const bay = [...kind('crate'), gallery, box].map(idx);
  for (const i of lowWay) assert.ok(!edges[i].has(idx(gallery)) && !edges[i].has(idx(main)), `The Old Drain: no way up to the gallery from ${fl[i].x},${fl[i].y}`);
  assert.ok(!edges[idx(gallery)].has(idx(main)), 'The Old Drain: the main only off the box');
  assert.ok(edges[idx(box)].has(idx(main)), 'The Old Drain: the box reaches the main');
  const brink = fl.find((f) => f.dr === 'walk' && f.x === 1280);
  const ledge = kind('ledge')[0];
  for (const i of bay) assert.ok(!edges[i].has(idx(brink)) && !edges[i].has(idx(ledge)), `The Old Drain: the crate bay never skips the main (${fl[i].x},${fl[i].y})`);
  for (const i of lowWay) assert.ok(!edges[i].has(idx(brink)), `The Old Drain: the fallen arch can't be jumped (${fl[i].x},${fl[i].y})`);
  // Without the crates, or without the box, there's no way through.
  const without = (k) => {
    const list = fl.filter((f) => f.dr !== k);
    const e = reach(list);
    const s = list.findIndex((f) => f === fl[startF]);
    const seen = new Set([s]);
    const todo = [s];
    while (todo.length) for (const n of e[todo.pop()]) if (!seen.has(n)) seen.add(n), todo.push(n);
    return seen.has(list.indexOf(fl[goalF]));
  };
  assert.ok(!without('crate') && !without('box'), 'The Old Drain: the way is the crates, the gallery, the box and the main');
  for (const c of road.checks) for (const f of road.foes) assert.ok(Math.abs(f.x - c.x) > 720 || Math.abs(f.y - c.y) > 40, 'The Old Drain: the flag is clear of the smuggler');
  useMap(0);
}

// The Old Drain's smuggler (Dec 11) went Dec 12 (Adrian): his volley checks with him.
