// Browser side of the game: send keys, predict your own moves right away, then correct
// them against the server. Other players are drawn slightly in the past so they move smoothly.
import * as Art from './art.js';
import { cues, ffRate, finishTyping, glow, promptSeen, stopFF, takeSkip } from './paint.js';
import { isMusicOn, isMuted, play, setMusicOn, setMuted, setQuiet, setSong, setSongLevel, setUnderwater, sting, unlockAudio, pauseAudio, musicAhead, cueSong, CAGE_CUE, musicHit, musicRise, setSongLayers, songNow, lobbySong, LOBBY_SONGS } from './audio.js';
import { LEVELS, botKeys as brainKeys, newBrain } from './bot.js';
import { BAG_AT, BOSS_INFO, ABSORB_STEPS, ROAD_HOOK_CD, ROAD_VANISH_CD, LOCK_REACH, DIFFICULTIES, DROP_SHAKE, LIST_STEPS, FLY_STEPS, GROVE, HOLLOW, ROAD_COOL, ROSTER, STOPS, canPlay, cleanName, isDev, createFight, createRoad, finishStop, flyerAt, forge, forgeCost, foughtAs, loadSave, nextLine, passed, openingLines, ownedGear, storeSave, lockedKeys, stripped, unlockedHeroes } from './campaign.js';
import * as Fx from './fx.js';
import * as Casts from './casts.js';
import { CLONE_STEPS, DAZZLE_STEPS, RIME, SANTA, TETHER, VI, secondOf, isSecond } from './sim.js';
import * as Mech from './mech.js';
import * as HookArt from './hookart.js';
import * as Town from './town.js';
import * as Fest from './festart.js';
import { drawCrossingOver } from './crossing.js';
import { meetKey, BUSY_STOOP, SHOW_FIGHTS, movesKit, williamKit } from './campaign.js';
import { RUNES, VAULT_CLOTHES, bossSetOf, pieceTier, runeOf } from './campaign.js';
import { walkX } from './campaign.js';
// Controllers and remapping (pad.js, through settings.js): a pad sends the keys below, a remapped key is turned back into its default first.
import { closeSettings, settingsOpen } from './settings.js';
import { runeIcon } from './runes.js';
import { drawClubMan, drawWoodGuard, drawRoomMan } from './clubfolk.js';
import { CLOTHES, KALPE_RED, clothesIcon, drawHero, drawItemIcon, dropOldSprites, dropSprites, setSpriteScale, setWear, stampHero, stampLabel, hidePack } from './heroes.js';
import { brollySprite, stamp as stampSprite, typedMs } from './heroes.js';
import { drawPoster, posterTop } from './poster.js';
import { MAE_THROW_FRAMES, stampMaeAir } from './heroes.js';
import { BEAR, BIG_WIND, CAGE_WARN, DRIVE_WARN, FAN_GUARD, LANTERN_WARN, LASER_WARN, FAN_EVERY, FLOOD_WARN, GILL_WARN, GL_HOLD, LITTLE_WARN, LURK_WARN, SLIDE_WARN, SNUFF_WARN, VEIL_WARN, LASH_WARN, LAST_RISE, SWING_CAST, SWING_TIME, SWING_WARN, TLOG_CUT, SUB_SEAL, SINK_DOWN, HAWK_UP, MASKED, GROVE_WARN, GROVE_END } from './sim.js';
import { createPractice, isLevel } from './practice.js';
import { createLocal } from './localroom.js';
import { bitsOf as localBits, padPause } from './local.js';
import { createPvpHub, FIRST_TO, LIVES_OF } from './pvphub.js';
import { createLocalPick, seatArt, seatMarkup, unknownMarkup } from './lpick.js';
import { runBackRoom } from './backroom.js';
import { countTime, galleryBoard, galleryShot, renameAccount, renameWait, renameWaitWords, signedIn as accountIn, startAccount } from './account.js';
import { createEntrance, drawBars, drawJam, hasEntrance, setNoBars } from './entrance.js';
import { createCage } from './cage.js';
import { createEscape } from './escape.js';
import { createRescue } from './rescue.js';
import { createRunoff } from './runoff.js';
import { createMossCall } from './mosscall.js';
import { createSideFilm } from './sidefilm.js';
import { createDepotCall } from './depotcall.js';
import { createOffTrain } from './offtrain.js';
import { createSewer } from './sewer.js';
import { createManhole } from './manhole.js';
import * as Side from './sidetrain.js';
import { BIGS, ROOM_STAND } from './trainmap.js';
import { createLastPlate, drawHallExit, warmLastPlate } from './lastplate.js';
// Area 1's brute (Nov 26): his entrance and his fall, his fight's settings, where his bridge is on the road.
import { BRUTE_NAME, createFaceOff, createRocket, drawSearching } from './brutefilm.js';
import { RADIO_AT } from './powder.js';
import { BRUTE_DX, BRUTE_FIGHT, DROP_ROAD, DRAIN_ROAD, SHORE_ROAD, SEEDEA_FIGHT } from './campaign.js';
import * as Drain from './olddrain.js';
import { GAP as DR_GAP, HEAD as DR_HEAD } from './drainmap.js';
import { GUARD_BULGE, GUARD_FOLD, GUARD_H, GUARD_LIFE, GUARD_SHOTS, guardLeft, guardStage } from './sim.js';
import { drawPuck, drawShield, lensAt } from './shield.js';
import { BRIDGE_Y, BRUTE_MAP, MAFIA, RESPAWN_SAFE, warded } from './sim.js';
import { setRiseFrom, warmRise } from './mossrise.js';
import { setKenFrom } from './rise.js';
import { GOAL as LF_GOAL, RISE_DX, RISE_DY } from './larchmap.js';
import { createLift } from './lift.js';
import { createLiftUp } from './liftup.js';
import { createVentIn } from './ventin.js';
import { createCanal } from './canal.js';
import { createBeast, drawAsleep } from './beast.js';
import { createDuctRun } from './ductrun.js';
import * as Store from './storeroom.js';
import * as DriveRoad from './driveroad.js';
import * as Outfit from './outfit.js';
import * as Mine from './mine.js';
import * as Snow from './snow.js';
import * as Girders from './girders.js';
import * as Root from './rootwater.js';
import { setCrocHero } from './cliffs.js';
import * as Basin from './basin.js';
import { ON_ROOFS } from './basinmap.js';
import * as Larch from './larchfall.js';
import * as Way from './waydown.js';
import * as LarchFolk from './larchfolk.js';
import { setMafiaCold } from './boss.js';
import { drawDenRoom, LEATHER_ROOM, LEATHER_ZOOM } from './den.js';
import { drawForgeOver, drawForgeRoom, FORGE_CEIL, FORGE_ZOOM } from './forge.js';
import { openForgePanel } from './forgepanel.js';
import { drawSmithyRoom, drawSmithyOver, smithyCam, createStrike, MASTER } from './smithy.js';
import { openNoticeBoard } from './noticeboard.js';
import * as Vow from './vow.js';
import * as Hotel from './hotel.js';
const VAULT_MAP = MAPS.findIndex((m) => m.name === 'The Vault');
const SPEAK_MAP = MAPS.findIndex((m) => m.name === 'The Speakeasy');
import { createTeaOpen, teaEntrance } from './tea.js';
import { RIG_MAP } from './rig.js';
import { rigSun } from './rigart.js';
import { VOW_CLIMB, KEN_RISE, KILL_PIT, MOSS_HALL, PVP_LIST, TIDE_STEPS, UNDER_WARN, JET_WARN, BREAK_WARN, TIDE_RISE, ROSE_WINDOW, STORM_KEEP, H as SIM_H } from './sim.js';
// Area 20's fight and a PvP map, The Storm Keep (Dec 15, stormkeep.js): Kalpe and Mae's castle in the game's first storm; the crown
// breaks off in the campaign fight (keepstorm.js).
import * as Keep from './stormkeep.js';
import * as Tide from './tidesteps.js';
// The event under the shop (Dec 14): Vesper, the Moth Queen, on the Rose Window (vesper.js her fight, rosewindow.js the arena,
// vesperart.js her).
import * as Rose from './rosewindow.js';
import { drawVesper } from './vesperart.js';
import { EVENT_STOP, LIFE_NAMES as VESPER_LIVES, createVesperFight, songOf as vesperSong } from './vesper.js';
Art.setArenaBake(ROSE_WINDOW, Rose.bakeRoseWindow);
import * as Hall from './mosshall.js';
import * as Fish from './fishery.js';
import { HALL_AT, HALL_SEAM, SEAM as SUNK_DRAINS } from './sunkmap.js';
import { CAVE_X, DECK, LIFTS } from './mossmap.js';
Art.setArenaBake(MOSS_HALL, Hall.bakeMossHall);
Art.setArenaBake(STORM_KEEP, Keep.bakeStormKeep);
// Seedea's sea palace (Dec 13, tidesteps.js).
Art.setArenaBake(TIDE_STEPS, Tide.bakeTideSteps);
// Rods' fight, the Fishery (Nov 28, fishery.js): its boats float on his flood (`bt`), drawn where the view's snapshots have them, or where
// his entrance has them (`fishYs`) while it plays.
const FISH_MAP = MAPS.findIndex((m) => m.name === 'Harry’s Grotto');
Art.setArenaBake(FISH_MAP, Fish.bakeFishery);
// Shade's fight, the Shroud Hall (Nov 30, shroud.js): near shrouds part for whoever walks through them, hidden or not.
import * as Shroud from './shroud.js';
Art.setArenaBake(Shroud.HUSH_MAP, Shroud.bakeShroud);
// William's fight, the Workbench in 2.5D (Dec 5, workbench.js): his foundry hall under the factory, lit by his four lamps; the grinder bed.
import * as Bench from './workbench.js';
// His sounds that follow the screen: the house's ambience, his fight's music layers (Dec 9).
import { listenHome, noteBench } from './williamsound.js';
import * as Bay from './longbay.js';
Art.setArenaBake(Bench.WORK_MAP, Bench.bakeWorkbench);
// Tether's PvP map, The Bell Loft in 2.5D (Dec 14, belloft.js): Greenwood's floors in her burnt bell tower, a web over the coals.
import * as Loft from './belloft.js';
Art.setArenaBake(Loft.LOFT_MAP, Loft.bakeBellLoft);
Art.setArenaThumb(Loft.LOFT_MAP, Loft.drawLoftStill);
import * as Eaves from './eaves.js';
Art.setEavesArt(Eaves);
// Area 14's Shade stretch: [x, floor y, width] (campaign.js SHORE_ROAD's floors), each 70+ from drownway.js's
// CANDLES and lantern posts: their flames are drawn over everyone, so a curtain over one would have it burning through the cloth.
let gate14 = null;
const DROWN_SHROUDS = Shroud.hangShrouds([[6620, 345, 34], [7160, 345, 30], [7990, 270, 36], [9145, 270, 34]], 'drown');
// His flood as the view has it, for the streams the arena pours behind its floors (fishery.js).
function fishFloods(now) {
  const { b, mix } = viewAt((now - clockOffset - viewDelay) / STEP_MS);
  return b?.fd ? { list: b.fd, mix } : null;
}
function fishYs(now, ent, cn) {
  const film = ent?.fishYs?.(cn);
  if (film) return film;
  const { a, b, mix } = viewAt((now - clockOffset - viewDelay) / STEP_MS);
  if (!a?.bt && !b?.bt) return Fish.boatYs();
  return Fish.BOATS.map((p, i) => (a?.bt?.[i] ?? p.y) + ((b?.bt?.[i] ?? p.y) - (a?.bt?.[i] ?? p.y)) * mix);
}
import * as Rise from './kenrise.js';
import * as Pit from './killpit.js';
import { perchEntrance, setPerchFrom } from './perch.js';
import { PIT_DX as RW_PIT_DX, PIT_DY as RW_PIT_DY, PIT_SEAM as RW_PIT_SEAM, PIT_FADE as RW_PIT_FADE, PIT_FLAG as RW_PIT_FLAG } from './rootmap.js';
import * as Moss from './mosslife.js';
import { keepMoss } from './mossart.js';
import * as Sunk from './sunkart.js';
import * as Hunt from './huntart.js';
// After art.js (an import order the old clockart.js needed; kept).
import { drawClockBack, drawClockOver } from './clockart.js';
import { drawStationBack, drawStationOver, drawGarageHud, riding as stationRiding } from './station.js';
import { WALL as CK_WALL, SHAFT as CK_SHAFT, SILL as CK_SILL } from './clockmap.js';
import * as Drown from './drownway.js';
import * as Home from './homeart.js';
import { DZ, onPlane } from './depth.js';
import * as Train from './train.js';
import { drawHiddenLive } from './hiddenart.js';
import { subtitle as radioLine } from './film.js';
import { createLock } from './lock.js';
import { LIST, drawPaper, listNo } from './scene.js';
import { createDrop } from './drop.js';
import { createClimb, dodgeAt } from './climb.js';
import { createWarRoom } from './warroom.js';
import { createVent } from './vent.js';
import { createWinery } from './winery.js';
import { createBehind, createThrough, createRunOut, warmRunOut, createChase, createLedge, createDinner, drawBodies } from './lastcall.js';
import { createStandoff } from './standoff.js';
import { createRaid } from './raid.js';
import { createDescent } from './descent.js';
import { drawSpeakLive, drawSpeakOver, speakJolt } from './speakeasy.js';
import * as Factory from './factory.js';
import { HOUSE } from './homemap.js';
import * as Crown from './crown.js';
import * as Counting from './counting.js';
import { createBlast } from './crownblast.js';
import { AIM_LIFT, setPack, setRig } from './sniper.js';
import { BANDS as CLUB_BANDS, FLOOR as CLUB_FLOOR, BLAST_AT } from './club.js';
import { createTrail } from './trail.js';
import { GEAR, chainIcon, gearIcon, installGear, lockIcon } from './gear.js';
import { tuneSteps, BIKE_STEPS, BLIND_STEPS, GHOST_STEPS, AQUILLES, CASSIO, DASH_CD, DECOY_STEPS, DEXTAR, DID, DUSK, GUNS, GUN_SHIFT, hangFloors, HANDLER, HERO_COUNT, ILLUSIONIST, KEY, ALL_KEYS, LIVES, MAPS, MARK_STEPS, BOURBON, NINJA, PH, PICK_STEPS, PISTOL, PLATFORMS, SEEDEA, SHADE, SHIFTER, SKILL_CD, SNIPER, TRAPPER, SNIPER_GUN, SPEED_STEPS, SPRINTER, STEPS_PER_SEC, W, ANGLER, addPlayer, gearOf, movePlayer, newGame, padKeys, snapshotOf, startRound, step, stickKeys, useMap, usePlatforms, MAE, POACHER, SPIN_STEPS, BROLLY_STEPS, skillCd, tune, EMMAN_BOY, randomGear } from './sim.js';
import { BRUTE_K, BUBBLE_STEPS, FREEZE_STEPS, ITEMS, muzzleY } from './sim.js';
import { levelsOpen, openLevels } from './levels.js';
// Every hero's own second skill in a fight (Dec 16).
import * as Second from './second.js';
// Last, so it can't change the order the art and film modules load in (it reaches scene.js and mech.js).
import { VESPER_CARD, fillBossCard } from './bosscard.js';

const SERVER = location.port === '8766' ? `ws://${location.hostname}:8787` : 'wss://parcade.adriantulabut5747.workers.dev';
const STEP_MS = 1000 / STEPS_PER_SEC;
// Area 18's crane (Dec 8): you hold its pendant or hang from its hook (driverun.js camp `kr`).
const craneHeld = (c) => !!(c?.kr && (c.kr[2] || c.kr[3]));
const VIEW_DELAY_MS = 100;
const ARENA_H = 540;
// The boss is always the second player in a campaign fight.
const BOSS_ID = 1;
// The whole arena is always on screen, with at least this much world across. Wider screens just see more forge.
const MIN_VIEW_W = 1100;
// Rooms hold 4. The last two are only for the men on Area 1's range.
// Nov 30: two more for Area 7's seven trappers (the cliffs' two), no purple.
const COLORS = ['#ff5a4d', '#4da3ff', '#5ad16a', '#ffc94d', '#ff9a4d', '#9fd8d0', '#c9a06a', '#7ad0ff'];
const KEYS = {
  KeyA: KEY.LEFT,
  ArrowLeft: KEY.LEFT,
  KeyD: KEY.RIGHT,
  ArrowRight: KEY.RIGHT,
  KeyW: KEY.JUMP,
  ArrowUp: KEY.JUMP,
  Space: KEY.JUMP,
  KeyS: KEY.DOWN,
  ArrowDown: KEY.DOWN,
  KeyJ: KEY.SHOOT,
  KeyX: KEY.SHOOT,
  // Two gear slots (Adrian, Nov 8): K your hero's skill, L the gear you added. Dash is left Shift, I second (Adrian, Nov 8).
  KeyK: KEY.SKILL,
  KeyC: KEY.SKILL,
  KeyL: KEY.SKILL2,
  KeyV: KEY.SKILL2,
  ShiftLeft: KEY.DASH,
  KeyI: KEY.DASH,
  KeyB: KEY.DASH,
};
// K backs out of menus, as it did when it was dash's key.
const BACK = KEY.SKILL;
// Esc asks to skip a film (Adrian, Dec 12: K never pauses or skips one now), or opens the menu where the film can't be skipped.
// SKIP is a client-only bit past ALL_KEYS; the phone's talk Skip sends it too. escTap holds Esc's press for one frame (frame()).
const SKIP = 256;
let escTap = 0;
let escWait = false;

// Text is in hero order; the gear icons are in gear.js.
const svg = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;
const DASH_ICON = svg('<path d="M4 17h24a6 6 0 1 0-6-6M4 26h34a6 6 0 1 1-6 6M4 35h16a5 5 0 1 1-5 5" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>');
const HEROES = [
  { name: 'Sniper', skill: 'Long Shot', cd: '25 s cooldown', text: 'Equip a rifle with 5 heavy bullets. Each one shoves enemies twice as far and kicks you back hard. You fade almost out of sight for up to 13 seconds while you hold it.' },
  { name: 'Ken', title: 'the Trapper', tone: 'trapper', skill: 'Snare Net', cd: '15 s cooldown', text: 'Throw a long-range net. The first enemy it catches can’t run or jump for 1.5 seconds, but can still be pushed.' },
  { name: 'Kalpe', title: 'the Ninja', tone: 'ninja', skill: 'Smoke Step', cd: '20 s after the log is gone', text: 'Leave a log in a puff of smoke, then press again within 7 seconds to swap back to it, from inside its circle. That breaks a net and arms you with 3 big shurikens that are easy to land and hit hard.' },
  { name: 'Sprinter', skill: 'Overdrive', cd: '25 s cooldown', text: 'Run half as fast again for 6 seconds and draw an arc gun with 5 shots that hits harder than your pistol and reaches right across the map.' },
  { name: 'Shifter', skill: 'Shrink', cd: '20 s cooldown', text: 'Shrink and run a little faster for 5 seconds. Bullets fired from your own floor fly right over your head.' },
  { name: 'Santa', skill: 'Gift Bomb', cd: '15 s cooldown', text: 'Toss a gift just in front of you. After 1.1 seconds it bursts with a huge sideways shove on every enemy in a wide circle.' },
  { name: 'Calli', skill: 'Ink Tide', cd: '25 s cooldown', text: 'Send a tall wave of ink across the arena. Enemies it touches are slowed and can barely see for 3 seconds. Landing it turns you into a fast shadow for 3 seconds.' },
  { name: 'Aquilles', skill: 'Bronze Guard', cd: '20 s cooldown', text: 'Slam your great shield down for 4 seconds: anyone in front is thrown back. Bullets, blasts, nets and hooks all stop, shots into its face glance back at the shooter, nothing shoves you, and you advance at a walk.' },
  { name: 'Illusionist', skill: 'Double Trouble', cd: '20 s cooldown', text: 'Summon 2 copies of yourself that run around and fire weak shots for 5 seconds. One hit from anything and a copy vanishes.' },
  { name: 'Emman', title: 'the Poacher', tone: 'poacher', skill: 'Bear Trap', cd: '15 s cooldown', text: 'Toss a wide trap onto a platform. The first enemy near it is held still for 0.8 seconds, then slowed for 1 more. Up to 3 stay out, each for 70 seconds.' },
  { name: 'Harry', title: 'the Angler', tone: 'angler', skill: 'Reel In', cd: '20 s cooldown', text: 'Cast a fast hook a long way across the map. It drags the first enemy to just behind you and stuns them for 0.8 seconds. Deadly at a ledge.' },
  { name: 'William', title: 'the Mechanic', tone: 'handler', skill: 'Good Dog', cd: '25 s cooldown', text: 'Send Greg, your dog, at the nearest enemy for 15 seconds. He shoves them every 1.5 seconds, and 5 shots bring him down.' },
  { name: 'Bourbon', skill: 'Earth Wall', cd: '15 s cooldown', text: 'Raise a wall of earth for 10 seconds. It stops players and bullets, you can stand on it, and it takes 10 shots. Blasts still go through.' },
  { name: 'Rime', skill: 'Whiteout', cd: '25 s cooldown', text: 'Send a slow blizzard rolling forward for 4 seconds. Anyone it reaches is thrown back and slowed to a crawl, again and again, while you keep fighting.' },
  { name: 'Tether', skill: 'Zip Line', cd: '20 s cooldown', text: 'Shoot a web at the nearest enemy, wherever they are, and zip straight to them. They are webbed and slowed for 1 second when you land.' },
  { name: 'Shade', skill: 'Vanish', cd: '25 s cooldown', text: 'Drop a smoke cloud and turn invisible for 6 seconds. Your shot from hiding is a slow candle-snuff bolt that hits harder than a sniper bullet, and it shows you again.' },
  { name: 'Seedea', title: 'the Ocean Princess', skill: 'Bubble Lift', cd: '20 s cooldown', text: 'Set a tide pool on the floor ahead for 7 seconds. Step in and it carries you up to the floor above. An enemy who steps in is sealed in a floating bubble for 1.4 seconds, helpless, and every shot still moves them.' },
  { name: 'Cassio', skill: 'Road King', cd: '25 s cooldown', text: 'Summon your motorcycle and ride almost twice as fast for 8 seconds. Press again to hurl it sideways: whoever it hits is stunned for 1.5 seconds, then slowed for 1 more.' },
  { name: 'Dextar', skill: 'Marked Blade', cd: '20 s cooldown', text: 'Throw a huge knife that crosses nearly the whole map and marks the first enemy it hits. Press again within 5 seconds to appear behind them and stun them for 1.5 seconds.' },
  { name: 'VI', skill: 'Mind Vortex', cd: '20 s cooldown', text: 'Throw a grenade. When it hits a floor it opens a huge vortex that drags every enemy nearby into the middle and slows them for 2 seconds. A dash can break free.' },
  { name: 'Mae', title: 'the Canopy', tone: 'mae', skill: 'Canopy Step', cd: '20 s cooldown', text: 'Throw your umbrella into the floor for 7 seconds. Any enemy who walks into it is shoved away. Press again inside its circle to land on it, even from a fall: you spin for 0.8 seconds, stuck, then run fast for 2.' },
];
// A hero's name is who they are; their title is what they do. A hero Adrian hasn't named yet has only the one word, and the CSS tones stay keyed to the old word.
const toneOf = (hero) => hero.tone ?? hero.name.toLowerCase();
for (const h of HEROES) h.full = h.title ? `${h.name} ${h.title}` : h.name;
// Big Juno's grenades (Nov 29): the first gear, on L, campaign only; MAFIA's slot holds them. Wording mine.
HEROES[MAFIA] = { name: 'Big Juno', full: 'Big Juno', tone: 'juno', skill: 'Frag Grenade', cd: '12 s cooldown', text: 'Lob a grenade in front of you. It bounces, then bursts and throws everyone near it, you too. A shot sets one off where it is.' };
// A stop's boss who isn't one of the heroes (The Boss, Area 2) reads as BOSS_INFO.
// MAFIA's slot is Big Juno's grenades in the bag; a stop with MAFIA as its boss is The Boss.
const heroOf = (h) => (h !== MAFIA && HEROES[h]) || BOSS_INFO;
// The host's maps: Random and PVP_LIST (Dec 15, Adrian: every 2.5D arena but William's; the flat ones gone). Nov 29 to Dec 14 it was every
// map but an event's.
const MAP_CARDS = [null, ...PVP_LIST];
// A line under each map's name. Mine, unseen (Dec 15), but The Bell Loft's (Dec 14).
const MAP_BLURB = [];
for (const [name, line] of [
  ['Harry’s Grotto', 'Harry’s flooded fishery: two boats, a jetty, a shark under them'],
  ['The Hush', 'Shade’s hall of shrouds, lit by candles'],
  ['The Five Eaves', 'Mae’s bridge over a dark pond, a crane on the right'],
  ['The Gorge Rig', 'Kalpe’s training rig over a misty gorge at dawn'],
  ['The Vault', 'The Boss’s gold vault under the Grand Hotel'],
  ['The Speakeasy', 'The Boss’s speakeasy: one floor, a long drop either side'],
  ['Ken’s Rise', 'The top of Ken’s crag over Larchfall at sunrise'],
  ['The Kill Pit', 'Emman’s game pit, crocs waiting in the wallow'],
  ['Bourbon’s Hall', 'Bourbon’s torn floor, held up over the dark'],
  ['The Bell Loft', 'Tether’s burnt bell tower: a web over the coals'],
  ['The Tide Steps', 'Seedea’s sea palace at sunset'],
])
  MAP_BLURB[MAPS.findIndex((m) => m.name === name)] = line;
// Kalpe is red in the Campaign (Adrian, Nov 13); his men keep his side's blue, so they don't read as The Boss's red men.
// Area 1's tower men (ids past the six colours) wear the guards' colour.
const heroColor = (p) => (run && p.hero === NINJA && !p.kind ? KALPE_RED : COLORS[p.kind === 'guard' || p.kind === 'club' || p.blade || p.tower ? 1 : p.id]);
// Area 7's croc (Dec 8): whoever he takes is their own sprite as he strikes (you as you are, his men as Emman's), then cliffs.js's body.
setCrocHero((g, id, x, y, f, alpha) => {
  const hero = snaps.at(-1)?.p.find((p) => p.id === id)?.hero ?? (id === myId ? SNIPER : EMMAN_BOY);
  stampHero(g, { hero, color: heroColor({ id, hero, kind: id === myId ? undefined : 'trapper' }), x, y, f, vx: 0, ground: true, t: performance.now(), gun: 0, alpha, label: '' });
});
const gunFor = (hero) => (hero === SNIPER ? SNIPER_GUN : PISTOL);

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d', { alpha: false });
// A GPU reset (a weak card under load; Dec 13, Adrian's brother's PC: Area 1's climb went white, the War Room black and green) blanks every
// baked canvas, and every area keeps bakes of its own that nothing can redo in place. In a campaign stop the page reloads into the same
// stop (shortcut: from where it last started, not the moment; a second reset within a minute goes to the map instead). Dec 13: anywhere on
// the campaign page, the map too (its stops' bakes were blank after), but never twice in 15 s, so a device that keeps losing them can't
// reload in a loop. PvP and Practice reload too off a fight (the hero select's pictures were blank after); in a fight they drop the sprites,
// and a nudged quality rebakes the arena.
let resumeAt = null;
function gpuReset() {
  const last = Number(sessionStorage.getItem('parcade-reset')) || 0;
  if ((campaignPage || screen !== 'play') && Date.now() - last > 15000) {
    sessionStorage.setItem('parcade-reset', String(Date.now()));
    if (resumeAt && (screen === 'play' || screen === 'scene') && Date.now() - last > 60000) sessionStorage.setItem('parcade-resume', JSON.stringify(resumeAt));
    return location.reload();
  }
  dropSprites();
  arenaQ = 0;
  nextQuality = quality * 0.999;
}
// Chrome, Edge and Firefox say so.
canvas.addEventListener('contextrestored', gpuReset);
// Safari, every browser on an iPad or iPhone, never does (Dec 13, Adrian's iPad in Area 2: the bodies black, then his clothes blinking,
// the frames baked before blank and the ones baked after fine). So a white canvas of our own is read once a second: blank means a reset.
// 300 x 300, so it lives on the GPU like the bakes do (a small one is kept in plain memory and never goes).
// Dec 18: only there (GestureEvent is WebKit's alone). Reading it waits for all the graphics card has queued: everywhere else that was a
// freeze a second after a stop loaded (1.1 s on a slow PC) and short ones in play, for a reset the browser tells us about anyway.
if ('GestureEvent' in window) {
  const canary = Object.assign(document.createElement('canvas'), { width: 300, height: 300 });
  const cg = canary.getContext('2d');
  const probe = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const paint = () => ((cg.fillStyle = '#fff'), cg.fillRect(0, 0, 300, 300));
  // Seen white at least once since it was painted: a browser that never hands it back isn't a reset.
  let fine = false;
  if (cg && probe) {
    paint();
    setInterval(() => {
      if (document.hidden) return;
      probe.clearRect(0, 0, 1, 1);
      probe.drawImage(canary, 150, 150, 1, 1, 0, 0, 1, 1);
      if (probe.getImageData(0, 0, 1, 1).data[3]) return void (fine = true);
      if (!fine) return;
      fine = false;
      paint();
      gpuReset();
    }, 1000);
  }
}
const params = new URLSearchParams(location.search);
// "The Rocket" from a time, or held there (dev stills, `&rocket=1&at=ms&hold`).
const rocketDev = params.has('rocket') ? { from: Number(params.get('at')) || 0, hold: params.has('hold') } : {};
// The opening film, "The Drop" (drop.js, Nov 15; Adrian: it replaces the old opening). ?campaign=1&drop=1 (or intro=1) plays it on every
// load to preview it; &at=ms&hold=1 freezes one moment (dev).
const DROP_FILM = params.has('drop') || params.has('intro');
// ?lag=120 adds 120 ms each way, to try bad connections without leaving this PC.
const lag = Math.min(Number(params.get('lag')) || 0, 1000);
const delayed = (fn) => (lag ? setTimeout(fn, lag) : fn());
const isTouch = !!document.documentElement?.classList.contains('touch');

const room = (params.get('room') || '').toUpperCase();
const hasRoom = /^[A-Z2-9]{5}$/.test(room);
const botCount = Number(params.get('bots'));
let practice = !hasRoom && [1, 2, 3].includes(botCount) && isLevel(params.get('level')) ? { bots: botCount, level: params.get('level') } : null;
// ?map=11 on Practice: play on any map, campaign ones too, to look at an arena before its fight is built.
const mapParam = params.has('map') ? Number(params.get('map')) : NaN;
if (practice && Number.isInteger(mapParam) && mapParam >= 0 && mapParam < MAPS.length) practice.map = mapParam;
// Same screen PvP (Dec 13, Adrian): `?local=1&first=3&lives=5&lbots=0&level=medium&lmap=r`, from PvP's setup (pvphub.js). The seats are
// taken on the hero select (lpick.js); `local.room` is the in-page room (localroom.js) once the fight starts.
const local = !hasRoom && !practice && params.get('local') === '1' && !isTouch
  ? {
      first: FIRST_TO.includes(Number(params.get('first'))) ? Number(params.get('first')) : 3,
      lives: LIVES_OF.includes(Number(params.get('lives'))) ? Number(params.get('lives')) : LIVES,
      bots: Math.max(0, Math.min(3, Number(params.get('lbots')) | 0)),
      level: isLevel(params.get('level')) ? params.get('level') : 'medium',
      // Any PvP map (Dec 15: was one digit only, so The Bell Loft came out as Random).
      map: /^\d+$/.test(params.get('lmap') ?? '') && PVP_LIST.includes(Number(params.get('lmap'))) ? Number(params.get('lmap')) : null,
      room: null,
      pick: null,
      picking: true,
    }
  : null;
// Dec 7 (Adrian): the campaign map is the home page, so a plain visit lands on it too (`?campaign=1` still works).
const campaignPage = !hasRoom && !practice && !local;
let inGame = hasRoom || !!practice || !!local;
// The campaign stop being played, if any. Stops run inside this page, so a phone stays fullscreen from one to the next.
let run = null;
// Area 1 (Dec 6, Adrian): the plane's beat plays from Parcademy's train arriving to the depot's title (depotTitle).
let dropBeat = false;
// 'low' from the sewer to the depot's title (Dec 6, later, Adrian): the beat bare and quieter.
const rideSong = () => (dropBeat === 'low' ? 'ridelow' : 'dropride');
// Area 11's floors colour the dust kicked up off them (sunkart.js `dustAt`).
Fx.setDustAt((x, y) => (run?.road?.sunk ? Sunk.dustAt(run.road, x, y) : null));
let trail = null;
let save = loadSave();
// The Sniper's clothes show on the campaign page only (Adrian, Nov 8).
if (campaignPage) setWear(save.wear);
// Online, other players are drawn in the past to hide the connection. Practice has no connection to hide, so what you see is what can hit you.
const viewDelay = practice || local || campaignPage ? STEP_MS * 1.5 : VIEW_DELAY_MS;

const held = new Set();
// Each hero's last gear cast, its move drawn by casts.js (Dec 12): { g: whose gear, at, u 0-1 through it }. Which gear comes from the
// skill's own effect; a lob is shared, so the room's `cs` (the gear last pressed) says whose, and a lob with none is Juno's grenade.
const lastCast = new Map();
const CAST_FX = { equip: SNIPER, throw: TRAPPER, decoy: NINJA, speed: SPRINTER, shrink: SHIFTER, wave: DUSK, guard: AQUILLES, clones: ILLUSIONIST, cast: ANGLER, dogcall: HANDLER, wallup: BOURBON, storm: RIME, zip: TETHER, vanish: SHADE, fallup: SEEDEA, mount: CASSIO, bikethrow: CASSIO, knife: DEXTAR, lob: -1 };
const LOBS = [SANTA, POACHER, MAE, VI, MAFIA];
function noteCast(f, now) {
  let g = CAST_FX[f.k] ?? (Second.FX.has(f.k) ? Second.castOf(f) : undefined);
  if (g === undefined || f.town) return;
  if (g === -1) {
    const cs = snaps[snaps.length - 1]?.p.find((p) => p.id === f.id)?.cs;
    g = LOBS.includes(cs) ? cs : MAFIA;
  }
  lastCast.set(f.id, { g, at: now, u: 0 });
}
// Mae's Long Glide: when each fan left her hand. Her throws come every FAN_EVERY steps, so one throw's frames run from one release to the next:
// the release and follow-through, the fan held, drawn back, cocked, then the whip that ends in the next release.
const maeThrows = new Map();
const THROW_AT = [[0.12, 4], [0.3, 5], [0.45, 0], [0.65, 1], [0.85, 2], [1, 3]];
function maeFrame(id, now) {
  const at = maeThrows.get(id);
  const u = at === undefined ? 1 : (now - at) / ((FAN_EVERY / STEPS_PER_SEC) * 1000);
  return u >= 1 ? 0 : (THROW_AT.find(([end]) => u < end)?.[1] ?? 0) % MAE_THROW_FRAMES;
}
const wasNetted = new Map();
const wasFrozen = new Map();
const wasBubbled = new Map();
const wasMounted = new Map();
const tileArt = [];
const detailArt = $('op-art').getContext('2d');
const view = { l: 0, t: 0, w: W, h: ARENA_H };
// Where the fight left you both for the run-out (Dec 12), set by the flee and read once.
let outFrom = null;
let runOutWarm = false;
// What's on the screen: `view`, or (a road's camera, `roadCam`) the same width further up.
let seen = view;
// The fake loading screen's state (startLoading): declared up here, as the dev links start a stop while the page is still loading.
let loading = null;
// The loading card's fade timer (`dropCard`). Up here: the dev starts call `startLoading` during the module's first run.
let cardOff = 0;
// Back from a GPU reset's reload: the mark stays up asking for a tap (the resume below).
let askTap = false;
// Bourbon's Hall: where its slabs were drawn this frame while the grove shifts, for its light.
let hallSlabs = null;
// Area 10: the plate's piece and the gate are up once its film has played (then the panel, then Area 11 on the same floor).
const hallOut = () => {
  const ph = !run?.road && snaps[snaps.length - 1]?.camp?.ph;
  // 'plate' with no film: the step between its end and the room opening the way.
  return ph === 'done' || (ph === 'plate' && !run.entrance);
};
let keys = 0;
const keysNow = () => keys;
let touchKeys = 0;
// The phone's round buttons, kept apart from the stick so moving the stick never lets go of a held jump.
let buttonKeys = 0;
let ws = null;
let myId = null;
let me = null;
let myPrev = null;
let errX = 0;
let errY = 0;
let seq = 0;
let pending = [];
let snaps = [];
let clockOffset = null;
let ping = null;
let flash = 0;
let flashGun = PISTOL;
let stepClock = 0;
let lastTime = performance.now();
let inputChanged = false;
let scale = 1;
let quality = 0;
let qualityFloor = 0;
let arena = null;
// The arena baked without its slabs, for an entrance that draws its own (`of`: the arena it was baked with).
let arenaBare = null;
let changingHero = false;
let lastPk = null;
let lastOver = 0;
let fxQueue = [];
let screen = '';
// setScreen leaves the song alone (a film that carries the fight's music in).
let holdSong = false;
// Area 7's end into Emman's film (Dec 7): the song carries through every screen until the film's 'play'.
let keepSong = false;
// Dec 6 (Adrian: Bourbon's fight into Area 11, Ken's and Emman's too, "the bg music continues without cut"): the next area's song comes
// in under the boss's over a long crossfade instead of a cut. Set right before startStop; the next 'play' uses it once (docs/mix.md).
let carrySong = false;
// Set on leaving the map or the Lobby: the next stop's song fades in over the one playing there (setScreen, Dec 11).
let leftLobby = false;
const CARRY_FADE = 8;
// Dec 6 (Adrian): the music stops as Area 11's floor caves in; the gear chooser between keeps that silence into Rods' film.
let seaCarry = false;
let plateSig = '';
// Area 3's speakeasy: everyone's lives together on the last snapshot, to see one go.
let speakLives = Infinity;
let dashSig = '';
let pickSig = '';
let buffSig = '';
let bannerTimer = 0;
let browsing = 0;
// The gear on L while choosing (null: none yet).
let browsingGear = null;
// The gear you chose for L yourself, kept while you walk past the hero it belongs to.
let wantGear = null;
let browsed = false;
let sentAtClock = false;
let tilesDirty = true;
let drewOverlay = 0;
let lastFrame = 0;
let slowSum = 0;
let slowFrames = 0;
let slowStrikes = 0;
let nextQuality = 0;
// The screen's own beat, the shortest gap between animation frames lately (16.7 ms at 60 Hz, 6.9 at 144 Hz), and the sharpest quality for this size.
let rafLast = 0;
let rafBeat = 16.7;
let bestQuality = 0;
// Steps back up after a run of smooth frames (Dec 8: it only ever stepped down, so one slow patch blurred the whole session).
let fastWindows = 0;
let steppedUpAt = -1e9;
let noStepUp = false;
let currentMap = 0;
let attract = null;
let attractAt = 0;
let attractDrawn = 0;
let pickTab = 'heroes';
let thumbsDrawn = false;
let resultsSig = '';
const lastKo = new Map();
// The opening scene while it plays, a phone tap waiting to be read, and what its prompt says.
let scene = null;
let sceneTap = 0;
let sceneSig = '';
let sceneHeld = 0;
let sceneHold = false;
// Where the held finger is: a scene with `holdDir` walks you toward that side (Area 2's War Room).
let sceneHoldLeft = false;
// Skipping a cutscene asks first (Adrian, Nov 6). While the box or the menu is up (pause, Nov 17), every cutscene's clock stops: they all
// run on cineNow. In the campaign the sound stops with it.
let askSkip = null;
let frozeAt = null;
let cineOff = 0;
const cineNow = (now) => (frozeAt ?? now) - cineOff;
function syncFreeze() {
  // The in-fight bag waits like the menu (Dec 10).
  const on = !!askSkip || !$('menu').hidden || (inGame && !$('squad').hidden);
  if (on === (frozeAt !== null)) return;
  if (on) frozeAt = performance.now();
  else {
    cineOff += performance.now() - frozeAt;
    frozeAt = null;
  }
  if (campaignPage) pauseAudio(on);
}

function say(text, ...extras) {
  $('status').replaceChildren(text, ...extras);
  $('status').hidden = !text;
}

function button(label, onClick, className = 'key key-small') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

function randomRoom() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => letters[n % letters.length]).join('');
}

async function copyInvite(e) {
  const b = e.currentTarget;
  const old = b.textContent;
  try {
    await navigator.clipboard.writeText(location.href);
    b.textContent = 'Copied';
  } catch {
    b.textContent = 'Copy failed: use the address bar';
  }
  setTimeout(() => (b.textContent = old), 2000);
}

function connect() {
  say('Connecting...');
  // The first one into a room says whether it's listed in Open rooms (Dec 13), and everyone gives a name for the list.
  const q = new URLSearchParams({ name: save?.name || 'Player', ...(params.get('pub') === '1' && { pub: '1' }) });
  ws = new WebSocket(`${SERVER}/room/${room}?${q}`);
  ws.addEventListener('message', (e) => delayed(() => onMessage(JSON.parse(e.data))));
  ws.addEventListener('close', (e) => {
    const why = { 4000: 'This room is full (4 players).', 4001: 'Disconnected: too many messages.', 4002: 'Disconnected for being idle.' };
    say(
      why[e.code] || 'Connection lost.',
      button('Reconnect', () => location.reload()),
    );
    me = null;
    setScreen('lost');
  });
}

function onMessage(m) {
  if (m.t === 'hi') {
    myId = m.id;
    tilesDirty = true;
    say('');
  } else if (m.t === 's') {
    onSnapshot(m);
  }
}

// Everything that depends on the map changes together. Baking costs a moment, so it happens only when the map really changes.
function syncMap(map) {
  // Before the same-map return: a fight and the road after it can share a map (Rods' Fishery and Area 13).
  Fx.setFxMap(map, !!run?.road);
  if (map === currentMap) return;
  currentMap = map;
  if (map === Loft.LOFT_MAP) Loft.resetLoft();
  useMap(map);
  if (run?.road) usePlatforms(run.road.platforms);
  Art.setArtMap(map);
  rebakeArena();
}

// The arena's picture, and what it was baked for. A quality step keeps one at least as sharp and draws it scaled (Dec 18: every step down
// painted the whole arena again in that frame, five full canvases in Harry's Fishery, so one busy moment made the next).
let arenaQ = 0;
let arenaBox = '';
const viewBox = () => [view.l, view.t, view.w, view.h].join();
function rebakeArena() {
  arena = bakeWorld();
  arenaQ = quality;
  arenaBox = viewBox();
}
// No map while a film plays (currentMap -1): nothing to bake, syncMap bakes when one comes.
// Area 1's backdrop is one picture for the depot road, Juno's fight and the run (the bake reads only fields they share), so the switch out
// of his film reuses it instead of baking it again under the dissolve (Nov 30, Adrian: it stuttered).
let snowBake = null;
function roadBake(road) {
  const key = road.snow ? [road.end, road.goal?.x, view.w, view.h, view.t, quality].join() : null;
  if (key && snowBake?.key === key) return snowBake.c;
  const c = Art.bakeRoad(view, quality, road);
  if (key) snowBake = { key, c };
  return c;
}
// Emman's campaign fight draws Area 9's picture instead of its arena (`pitRoad`), so its arena isn't baked (Dec 12: 0.7 s at the hand-off
// from Area 7's road): a stand-in, only ever tested for being there.
let noArena = null;
const bakeWorld = () => (run?.road ? roadBake(run.road) : currentMap < 0 ? null : currentMap === KILL_PIT && run?.pitRoad ? (noArena ??= Object.assign(document.createElement('canvas'), { width: 2, height: 2 })) : currentMap === BRUTE_MAP ? roadBake(bruteRoad()) : currentMap === Bay.BAY_MAP ? Bay.bakeBay(view, quality) : Art.bakeArena(view, quality, currentMap));
// Area 1's brute (Nov 26): his fight is drawn as Area 1's road itself, its x 0 at the road's BRUTE_DX: only the bridge's two halves (the
// arena's own floors), his brazier and rock, the night, the forest rows, the hotel far off.
let bruteRoadC = null;
// Nov 29: the bridge itself (whole, then broken and bitten by his grenades: snow.js setBridge, setBites) and the stack.
// Nov 30, later: and everything left of it back to the depot, drawn only (the room's floors are the fight's), for the rocket's long pan.
const bruteRoad = () => (bruteRoadC ??= { ...DROP_ROAD.then, chase: null, checks: [], story: [], platforms: DROP_ROAD.platforms.filter((p) => p.bridge || p.stack || p.x + p.w <= DROP_ROAD.platforms.find((q) => q.bridge).x) });
// While "The Rocket" plays (`wholeWorld`), the whole road: the run's floors too, so they're already there when play starts (Nov 30,
// later: they popped in under the dissolve). Never in the fight itself, where a floor past the right rock would look jumpable.
let bruteAllC = null;
const bruteWorld = () => (run?.entrance?.wholeWorld ? (bruteAllC ??= { ...bruteRoad(), platforms: DROP_ROAD.platforms }) : bruteRoad());
function drawBruteWorld(now) {
  const R = bruteWorld();
  const v = { ...view, l: view.l + BRUTE_DX };
  const sn = { ...seen, l: seen.l + BRUTE_DX };
  ctx.save();
  ctx.translate(-BRUTE_DX, 0);
  // The night slides from the lens, as the road slides it from its camera (Dec 6, Adrian: the far peaks jumped where "The Rocket" hands
  // over to play; it slid from the fight's still view).
  Art.drawRoadBack(ctx, arena, lastLens ? { ...v, l: lastLens.l + BRUTE_DX } : v, R);
  if (sn.t < view.t) ctx.drawImage(arena, 0, 0, arena.width, 1, v.l - 100, sn.t - 10, view.w + 200, view.t - Art.SHAKE_ROOM - sn.t + 11);
  Art.drawRoad(ctx, R, sn, null, 0, 0, now);
  ctx.restore();
}
function drawBruteOver(now) {
  ctx.save();
  ctx.translate(-BRUTE_DX, 0);
  Snow.drawSnowOver(ctx, bruteWorld(), { ...seen, l: seen.l + BRUTE_DX }, now, me && { ...me, x: me.x + BRUTE_DX });
  ctx.restore();
}

// A full plate of hearts: Area 1's brute has his own count (Nov 27, Adrian: 3).
const fullLives = (p) => (run?.stop?.brute && p.id === BOSS_ID ? run.stop.lives : local ? local.lives : LIVES);

function nameOf(id) {
  // Same screen: everyone by their seat, the bots too (Dec 13).
  if (local) return snaps[snaps.length - 1]?.p.find((o) => o.id === id)?.bot ? `CPU ${id + 1}` : `P${id + 1}`;
  if (id === myId) return run && save.name ? save.name.toUpperCase() : 'YOU';
  // Mae's fan guards have no name either.
  if (snaps[snaps.length - 1]?.p.find((o) => o.id === id)?.kind === 'guard') return '';
  if (run?.road) {
    // Area 15's masked men have no name.
    if (snaps[snaps.length - 1]?.p.find((o) => o.id === id)?.kind === 'masked') return '';
    const foe = (snaps[snaps.length - 1]?.camp.go ? run.road.range : run.road.foes)[id - 1];
    // A masked man already gone from the newest snapshot, still drawn from the one before it.
    if (!foe) return '';
    return (foe.label ?? foe.kind).toUpperCase();
  }
  return run ? (run.stop.who ?? heroOf(run.stop.hero).name).toUpperCase() : `P${id + 1}`;
}

function addFeed(f, s) {
  const row = document.createElement('div');
  row.className = 'feed-row';
  const who = (id) => {
    const tag = document.createElement('b');
    tag.textContent = nameOf(id);
    tag.style.color = COLORS[id];
    return tag;
  };
  if (f.by === null) row.append(who(f.id), ' fell');
  else row.append(who(f.by), ' knocked out ', who(f.id));
  $('feed').prepend(row);
  while ($('feed').children.length > 4) $('feed').lastChild.remove();
  setTimeout(() => row.remove(), 4000);

  const victim = s.p.find((p) => p.id === f.id);
  const now = performance.now();
  if (f.by !== null) {
    if (now - (lastKo.get(f.by) ?? -1e9) < 5000) showBanner(`${nameOf(f.by)} · Double KO`, 'call');
    lastKo.set(f.by, now);
  }
  if (victim?.lives === 1) showBanner(f.id === myId && !local ? 'Last life' : `${nameOf(f.id)} · Last life`, 'call');
}

function showResults(s) {
  const iWon = s.w === myId;
  $('results-title').textContent = s.w === null ? 'Draw' : local ? `${nameOf(s.w)} takes the round` : iWon ? 'You win' : `P${s.w + 1} wins`;
  const order = [...s.p].filter((p) => p.hero !== null).sort((a, b) => (b.id === s.w) - (a.id === s.w) || b.kos - a.kos || a.falls - b.falls);
  $('results-cards').replaceChildren(
    ...order.map((p) => {
      const card = document.createElement('div');
      card.className = `result-card box${p.id === s.w ? ' winner' : ''}`;
      const face = document.createElement('canvas');
      face.width = face.height = 120;
      face.style.setProperty('--team', COLORS[p.id]);
      portrait(face.getContext('2d'), p.hero, COLORS[p.id], 0, gunFor(p.hero));
      const name = document.createElement('p');
      name.className = 'result-name';
      name.textContent = `${nameOf(p.id)} · ${HEROES[p.hero].name}`;
      const stats = document.createElement('div');
      stats.className = 'result-stats';
      for (const [label, value] of [
        ['KOs', p.kos],
        ['Hits', p.hits],
        ['Falls', p.falls],
      ]) {
        const cell = document.createElement('span');
        cell.className = 'well';
        cell.append(Object.assign(document.createElement('b'), { textContent: value }), label);
        stats.append(cell);
      }
      card.append(face, name, stats);
      if (p.wins) card.append(Object.assign(document.createElement('p'), { className: 'result-wins', textContent: `★ ${p.wins} ${p.wins === 1 ? 'round' : 'rounds'} won${local ? ` of ${local.first}` : ''}` }));
      return card;
    }),
  );
  $('results').hidden = false;
  resultsSig = '';
}

function onSnapshot(s) {
  syncMap(s.m);
  snaps.push(s);
  if (snaps.length > 12) snaps.shift();
  const now = performance.now();
  const sample = now - s.k * STEP_MS;
  clockOffset = clockOffset === null ? sample : clockOffset + (sample - clockOffset) * 0.05;

  const acked = pending.find((i) => i.s === s.a);
  if (acked) ping = now - acked.sent;
  pending = pending.filter((i) => i.s > s.a);

  // Other players are shown a little in the past, so their effects wait for them.
  for (const f of s.x) {
    // Your own jumps were already shown the moment you pressed.
    if (f.id === myId && (f.k === 'jump' || f.k === 'jump2' || f.k === 'land')) continue;
    fxQueue.push({ f, at: f.id === myId ? now : now + viewDelay });
    if (f.k === 'ko' && s.p.length > 1) addFeed(f, s);
  }

  if (lastPk > 0 && s.pk === 0) {
    Fx.clearEffects();
    showBanner('FIGHT!', 'fight');
    play('fight');
    sentAtClock = false;
  }
  lastPk = s.pk;
  if (s.o > 0 && lastOver === 0) {
    hideBanner();
    showResults(s);
    play(s.w === myId || local ? 'win' : 'lose');
    // Same screen: the round that decides the match shows its card a moment later, over the results (lpick.js).
    if (local?.room?.champ !== null && local?.room) local.pick.matchOver(s);
  } else if (s.o === 0 && lastOver > 0) {
    $('results').hidden = true;
  }
  lastOver = s.o;
  if (s.o > 0) {
    const left = Math.ceil(s.o / STEPS_PER_SEC);
    if (left !== resultsSig) {
      resultsSig = left;
      $('results-next').textContent = local?.room?.champ !== null && local?.room ? 'Match over' : `Next round in ${left}`;
    }
  }

  const server = s.p.find((p) => p.id === myId);
  if (!server) return;
  if (run) onCamp(s.camp, server);
  // Area 9: the phone's shoot and skill buttons go with your gear at the cage and come back at the chest.
  // At a shut chest the shoot button comes back to open it (1); 2 is stripped, 0 is everything back.
  const bare = run?.road?.bare && s.camp && stripped(run.road, s.camp) ? (s.camp.cn >= 0 || s.camp.ck?.b || s.camp.ck?.j ? 1 : 2) : 0;
  if (run?.road?.bare && s.camp && bare !== run.bare) {
    run.bare = bare;
    document.body.classList.toggle('no-shoot', bare === 2);
    document.body.classList.toggle('no-skill', bare > 0);
  }
  // Mech William: his music builds by stage, and his knockout plays as a film with the controls hidden.
  // Area 20's walk in: your feet run on its floors until you reach the arena's (VOW_CLIMB), and the camera walks with you.
  if (run?.stop?.climb && s.camp) {
    if (s.camp.ph === 'climb') usePlatforms(VOW_CLIMB.platforms);
    else if (run.climb) useMap(currentMap);
    run.climb = s.camp.ph === 'climb';
    // The Vow's hall burned as they lost hearts; the Storm Keep (Dec 15) has its storm instead (keepstorm.js), so only a stop still on
    // The Vow burns it.
    if (!run.stop.keep) {
      const lost = s.p.reduce((n, p) => n + (p.id !== myId ? Math.max(0, run.stop.lives - p.lives) : 0), 0);
      run.burnt = Math.max(run.burnt ?? 0, Vow.burnOf(lost));
      Vow.setVowBurn(run.burnt);
    }
  }
  // Area 3's speakeasy: every life lost shakes the room (speakeasy.js speakJolt).
  if (currentMap === SPEAK_MAP && !run?.road) {
    const left = s.p.reduce((n, p) => n + p.lives, 0);
    if (left < speakLives) speakJolt(performance.now());
    // Dec 13: the run-out's pictures (the room, the tunnel behind his door) built in a quiet moment of the fight, so its first frame
    // doesn't hitch.
    if (left < speakLives && speakLives !== Infinity && !runOutWarm) {
      runOutWarm = true;
      // requestIdleCallback takes an options object, not ms (a bare 500 threw mid-snapshot).
      if (window.requestIdleCallback) requestIdleCallback(() => warmRunOut(), { timeout: 2000 });
      else setTimeout(() => warmRunOut(), 500);
    }
    speakLives = left;
  } else speakLives = Infinity;
  // Area 3, the first boss: the first life lost on either side stops the fight on the rules card, once a save (every time for the dev name).
  // Nov 26: Area 1's brute is the first fight with hearts now, so the card comes there (once a save, so not again at The Boss).
  if ((run?.stop?.lastCall || run?.stop?.brute) && !run.ruled && s.camp?.ph === 'fight' && s.p.some((p) => p.kind !== 'guard' && p.lives < fullLives(p)) && (!save.rulesSeen || isDev(save))) {
    run.ruled = true;
    openLesson(rulePages(campaignName(), run.stop.brute ? run.stop.lives : LIVES), () => {
      save = { ...save, rulesSeen: true };
      storeSave(save);
    });
  }
  if (run?.stop?.mech && s.camp) {
    Mech.mechMusic(s.camp, s.p.find((p) => p.mech));
    const film = s.camp.ph === 'wreck';
    if (film !== !!run.film) {
      run.film = film;
      document.body.classList.toggle('cinema', film);
      if (!film) document.body.classList.remove('hud-out');
      if (film) hideBanner();
    }
  }
  const old = me;
  me = { ...server };
  // The Five Eaves' platform on its ropes (Dec 17): you're predicted on it where the room has it.
  if (s.hg) hangFloors(s.m, s.hg);
  // Area 18's crane (Dec 8): at its pendant or on its hook the room moves you, nothing to predict.
  if (!s.o && !s.pk && me.lives > 0 && me.hero !== null && !craneHeld(s.camp)) for (const i of pending) movePlayer(me, i.b, s.wl, s.fl);
  // Hide small corrections by easing into them; a respawn should just jump.
  if (old) {
    const dx = old.x - me.x;
    const dy = old.y - me.y;
    if (Math.hypot(dx, dy) < 150) {
      errX += dx;
      errY += dy;
    } else {
      errX = errY = 0;
      myPrev = null;
    }
  }
  // Touching the page 10 times a second is plenty; every frame is what makes phones stutter.
  if (s.k % 3 === 0) updateHud(s);
}

function predictStep() {
  if (!ws || ws.readyState !== WebSocket.OPEN || myId === null) return;
  // Same screen: P1 moves on their own device's keys, not every key on the keyboard (the arrows are P2's).
  const keys = local ? localBits(local.room?.game?.players.find((p) => p.id === myId)?.dev ?? '') : keysNow();
  seq++;
  const last = snaps[snaps.length - 1];
  // Adrian, Nov 6: from the box opening until the men walk in, you stand still and read your brother's letter.
  const reading = run?.road?.box && last?.camp.bx && !last.camp.go;
  // Before the skill's card the key does nothing, or a PC could draw the rifle before finding the box.
  // Area 9: nothing moves you while the cage, the gate or the trophy wall plays.
  const still = (run?.road?.capture || run?.road?.stealth) && last && last.camp.ph !== 'road' && last.camp.ph !== 'walk';
  // Area 12: working a lock holds you still, and J at the door works the lock instead of firing.
  // On Area 20's walk in only your feet work.
  // A film over the room (Area 20's opening, the escapes) holds you still too.
  const free = (run?.talk || reading || still || run?.lock || run?.entrance?.escape || run?.entrance?.still ? 0 : document.body.classList.contains('no-skill') ? keys & ~(KEY.SKILL | KEY.SKILL2) : document.body.classList.contains('no-k') ? keys & ~KEY.SKILL : keys) & (run?.climb ? KEY.LEFT | KEY.RIGHT | KEY.JUMP | KEY.DOWN | KEY.DASH : ALL_KEYS);
  // At a shut chest J opens it, even where the gun is gone (Area 9): the room keeps it from firing.
  // (and Greg on your boot in Area 13: you mash it free; and its feed bucket and sluice lever)
  // (and the Garage: J lets go of a cable, throws at the door's panel, opens the reward chest, takes the grate)
  const gr = last?.camp?.ck?.gr;
  const atChest = last?.camp?.cn >= 0 || last?.camp?.ck?.b || last?.camp?.ck?.j || gr?.o >= 0 || gr?.z || gr?.rw?.[0] || gr?.rw?.[2] ? KEY.SHOOT : 0;
  // Out of "The Rocket" (Dec 6, Adrian): you keep running on your own until you press anything.
  if (autoRun && keys) autoRun = false;
  const go = free | (autoRun ? KEY.RIGHT : 0);
  const pressed = me ? go & ~(lockedKeys(run?.road, me.x, last?.camp) & ~atChest) & ~(lockAt() >= 0 ? KEY.SHOOT : 0) : go;
  const msg = JSON.stringify({ s: seq, b: pressed });
  delayed(() => ws.readyState === WebSocket.OPEN && ws.send(msg));
  pending.push({ s: seq, b: pressed, sent: performance.now() });
  // shortcut: a stalled connection stops growing this at 2 s of inputs; a longer stall just snaps back on the next snapshot.
  if (pending.length > STEPS_PER_SEC * 2) pending.shift();

  if (me && last && !last.o && !last.pk && me.lives > 0 && me.hero !== null && !craneHeld(last.camp)) {
    myPrev = { x: me.x, y: me.y };
    const fell = me.vy;
    // Area 18's trolley: a J the room takes (hold, let go, the vent) is no shot here either, or the gun flashed (Dec 7). The same at the
    // crane's pendants and the Sorting Line's levers (`kj`, Dec 8: letting go of the crane flashed the gun, Adrian).
    const did = movePlayer(me, last.camp?.cj || last.camp?.kj || atChest ? pressed & ~KEY.SHOOT : pressed, last.wl, last.fl);
    if (did & DID.SHOT) {
      flashGun = did >> GUN_SHIFT;
      flash = GUNS[flashGun].cool > 12 ? 5 : 3;
    }
    if (did & DID.JUMP) Fx.trigger({ k: 'jump', x: me.x, y: me.y - 18, f: me.f });
    if (did & DID.JUMP2) Fx.trigger({ k: 'jump2', x: me.x, y: me.y - 18, f: me.f });
    if (did & DID.LAND) Fx.trigger({ k: 'land', x: me.x, y: me.y - 18, f: me.f, v: Math.round(fell + 1.6) });
    // A teleport or a respawn is a jump, not movement.
    if (Math.abs(me.x - myPrev.x) > 60 || Math.abs(me.y - myPrev.y) > 60) myPrev = null;
  }
}

// The collapse's slow jump: once you're over the gap near the top of the jump, about 0.8 s eased down to 40% and back.
function drainSlow(now) {
  const r = run;
  if (!r?.road?.drain || !me || !r.lessons.length) return 1;
  if (r.slowAt === undefined && !me.g && me.x > DRAIN_ROAD.goal.x && me.x < DR_GAP[1] + 30 && me.x > DR_GAP[0] - 10 && Math.abs(me.vy) < 2.5) r.slowAt = now;
  if (r.slowAt === undefined) return 1;
  const u = (now - r.slowAt) / 800;
  return u >= 1 ? 1 : 1 - 0.6 * Math.sin(Math.PI * u);
}
function runSteps() {
  const now = performance.now();
  nextLesson(now);
  // Practice runs on this device, so it can wait for you: the menu, a lesson card or another app pauses it.
  if ((practice || local) && (document.hidden || !$('menu').hidden || !$('stop-end').hidden || !$('bag-lesson').hidden || !$('squad').hidden || run?.card || local?.picking || (local && !$('lmatch').hidden))) {
    lastTime = now;
    stepClock = 0;
    clockOffset = null;
    return;
  }
  // Area 13's close-call slow-mo removed Dec 9 (Adrian: disliked it at the bottles and the rockets).
  // Area 1's Old Drain (Dec 11, Adrian: yes): the jump over the collapse slows at its top, the first time through.
  stepClock += (now - lastTime) * drainSlow(now);
  lastTime = now;
  // A new press doesn't wait for the next regular step, so it shows on the very next frame.
  if (inputChanged && stepClock > STEP_MS * 0.4) stepClock = STEP_MS;
  inputChanged = false;
  let steps = 0;
  while (stepClock >= STEP_MS && steps < 5) {
    predictStep();
    ws?.tick?.();
    stepClock -= STEP_MS;
    steps++;
  }
  // Waking from a throttled background tab shouldn't replay the whole gap.
  if (stepClock >= STEP_MS) stepClock = 0;
}

// h2: the gear for L. Since Dec 16 the room always gives L the hero's own second skill, so it's only sent for old rooms.
function sendHero(h, h2 = browsingGear) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  unlockAudio();
  play('pick');
  changingHero = false;
  document.activeElement?.blur?.();
  const msg = JSON.stringify({ h, h2: h2 === h ? null : h2 });
  delayed(() => ws.readyState === WebSocket.OPEN && ws.send(msg));
}

// ---------- Drawing the arena ----------

// The two snapshots either side of the moment we're showing, and how far between them it is.
function viewAt(renderTick) {
  for (let i = snaps.length - 1; i > 0; i--) {
    if (snaps[i - 1].k <= renderTick) {
      const a = snaps[i - 1];
      const b = snaps[i];
      return { a, b, mix: Math.min(1, (renderTick - a.k) / (b.k - a.k)) };
    }
  }
  return { a: snaps[0], b: snaps[0], mix: 0 };
}

function between(from, to, mix) {
  // A big jump is a respawn, not movement, so don't slide across the arena.
  return Math.abs(from - to) > 150 ? to : from + (to - from) * mix;
}

const heroLook = {};
// Dusk's float, by player: when her shadow began and its steps left last frame.
const duskFloat = new Map();
// When each player was last hit, and where, for the Sniper's flinch and flash.
const lastHit = new Map();
// When a round last struck a raised guard (Dec 14): the shield jolts back a moment (aquilles.js, heroes.js `guardUp`).
const guardHitAt = new Map();
// When a shot last glanced off each player's respawn ward (drawWard's white flash).
const lastWard = new Map();
// When Tether's line last caught each player (the 'zipped' effect), so their slow is drawn as silk. ZIP_SLOW in sim.js is 1 s.
const zippedAt = new Map();
const ZIP_SLOW_MS = 1000;
// Standing at the end of a floor, facing out over nothing (the Sniper teeters there).
function atEdge(p) {
  for (const pl of PLATFORMS) {
    if (Math.abs(pl.y - p.y) > 1 || p.x < pl.x - 4 || p.x > pl.x + pl.w + 4) continue;
    const end = p.f > 0 ? pl.x + pl.w : pl.x;
    if (Math.abs(end - p.x) > 7) return false;
    return !PLATFORMS.some((q) => q !== pl && Math.abs(q.y - pl.y) < 1 && Math.abs((p.f > 0 ? q.x : q.x + q.w) - end) < 8);
  }
  return false;
}

// Whether a hero's skill is on show right now, which changes their picture slightly.
function skillShowing(p, snap) {
  if (p.hero === NINJA) return p.st > 0;
  if (p.hero === SNIPER) return p.sc > 0 && p.gun === SNIPER_GUN;
  if (p.hero === DUSK) return p.gh > 0;
  if (p.hero === SPRINTER) return p.sp > 0;
  if (p.hero === SHIFTER) return p.sm > 0;
  // A shield that broke (Dec 14) stays off his back until the skill is ready again.
  if (p.hero === AQUILLES) return p.gd > 0 || (p.gk >= GUARD_SHOTS && p.cd > 0);
  if (p.hero === SHADE) return p.iv > 0;
  if (p.hero === SEEDEA) return snap.fl.some((f) => f.o === p.id);
  if (p.hero === CASSIO) return p.bk > 0;
  if (p.hero === DEXTAR) return p.mr > 0;
  if (p.hero === MAE) return p.ub > 0;
  if (p.hero === ILLUSIONIST) return snap.cl.some((c) => c.o === p.id);
  if (p.hero === HANDLER) return snap.dg.some((d) => d.o === p.id);
  if (p.hero === BOURBON) return snap.wl.some((w) => w.o === p.id && !w.stone);
  return p.sk > 0;
}

// Area 14: name tags held back by heroFrame until the gates' front piers are drawn.
const lateTags = [];
// His barrel (held at the shoulder, about 29 up at full size) over the line his rounds fly on (sim.js `muzzleY`).
const barrelLift = (p) => (p.mech || p.vq ? 0 : (18 + AIM_LIFT) * (p.gi > 0 ? 2 : p.br ? BRUTE_K : p.sm > 0 ? 0.5 : 1) - (p.y - muzzleY(p)));
function heroFrame(p, x, y, now, snap) {
  // The Way Down's two boys, still down behind their woodpile (campaign.js `wayStep`).
  // &empty (the arena card stills, Adrian, Dec 16: the arena alone, no one in it).
  if (p.hid || params.has('empty')) return;
  const isMe = p.id === myId;
  Fx.noteHero(p.id, x, y, p.f, p.hero, barrelLift(p));
  // Vesper (the event, Dec 14): her own body, not a hero's (vesperart.js).
  if (p.vq) return drawVesper(ctx, x, y, now, p.f, snap.camp);
  const cast = lastCast.get(p.id);
  if (cast) cast.u = (now - cast.at) / Casts.castMs(cast.g);
  if (p.sp > 0) Fx.speedTrail(x, y, p.vx, '#ffd92e');
  // Dusk's shadow leaves black ink behind her now (Dec 14, no cyan).
  if (p.gh > 0) Fx.speedTrail(x, y, p.vx, '#0b0b0d');
  if (p.bk > 0) Fx.speedTrail(x, y + 26, p.vx, '#c6ccd6');
  // One reused object: this runs for every hero on every frame.
  const o = heroLook;
  o.hero = p.hero;
  // Mae's guards wear her colour. Area 18's two sides wear one each (`fd`): Kalpe's men his, The Boss's men their red.
  o.color = heroColor(p);
  o.x = x;
  o.y = y;
  o.f = p.f;
  o.vx = p.vx;
  o.ground = p.g;
  // Dusk's shadow form (Dec 14, Adrian: "looks only"; like Calli in the winery cellar): for her 3 s ghost she seems to float, lifting
  // off over 0.6 s, bobbing, settling back over the last 0.3 s. Only the drawing moves: the rules, her hitbox and where she lands don't.
  o.float = false;
  o.lift = 0;
  if (p.hero === DUSK && p.gh > 0) {
    let e = duskFloat.get(p.id);
    if (!e || p.gh > e.gh) duskFloat.set(p.id, (e = { at: now - ((GHOST_STEPS - p.gh) * 1000) / STEPS_PER_SEC, gh: p.gh }));
    e.gh = p.gh;
    const s = now - e.at;
    const end = (GHOST_STEPS * 1000) / STEPS_PER_SEC - s;
    const k = (1 - (1 - Math.min(1, s / 600)) ** 3) * Math.min(1, Math.max(0, end / 300));
    o.lift = k * (14 + Math.sin(s / 520) * 2.2);
    o.float = o.lift > 3;
    o.y = y - o.lift;
  } else if (p.hero === DUSK) duskFloat.delete(p.id);
  o.t = now + p.id * 300;
  o.gun = p.gun;
  o.netted = p.n > 0 || p.jw > 0;
  // Sealed in Seedea's bubble (Dec 13): the helpless float (sniper.js 'float').
  o.bubble = p.bb > 0;
  // What the reworked Sniper reacts to (sniper.js): his jumps for the flip, the dash, a stun, the last hit, a ledge's edge, the lava's glow.
  o.id = p.id;
  o.vy = p.vy;
  o.j = p.j;
  o.dash = p.ds > 0;
  o.stun = p.hk > 0;
  o.hung = false;
  // Area 1's rope (Nov 16): sat in the harness, a hand on the line.
  o.rope = p.ro === 1;
  // Area 13's Garage (Dec 9): on a hook (garagerun.js), hands up on it.
  o.swing = p.ro === 2;
  o.kit = null;
  if (p.hero === TRAPPER) {
    // Ken's boss kit (ken.js): the trip line heaved through the rockslide's warning, then the slack; the bear net whirled, then the heave.
    const sl = snap.sl?.find((r) => r.o === p.id);
    const bn = snap.bn?.find((r) => r.o === p.id);
    if (sl && sl.t < SLIDE_WARN) o.kit = { k: 'tug', u: sl.t / SLIDE_WARN };
    else if (sl && sl.t < SLIDE_WARN + 18) o.kit = { k: 'slack', u: (sl.t - SLIDE_WARN) / 18 };
    else if (bn && bn.t < BIG_WIND) o.kit = { k: 'whirl', u: bn.t / BIG_WIND };
    else if (bn && bn.t < BIG_WIND + 15) o.kit = { k: 'heave', u: (bn.t - BIG_WIND) / 15 };
  } else if (p.hero === POACHER) {
    // Emman's boss kit (emman.js): the whistle and the hatchet while the cage hangs, the nooses flung, the horn before the drive.
    const be = snap.be?.find((r) => r.o === p.id && r.st === BEAR.HANG);
    const sr = snap.sr?.find((r) => r.o === p.id && r.t >= 0 && r.t < Fx.SNARE_FLING);
    const dv = snap.dv?.find((r) => r.o === p.id && r.t < DRIVE_WARN);
    if (be) o.kit = { k: 'whistle', u: be.t / CAGE_WARN };
    else if (sr) o.kit = { k: 'fling', u: sr.t / Fx.SNARE_FLING };
    else if (dv) o.kit = { k: 'horn', u: dv.t / DRIVE_WARN };
  } else if (p.hero === BOURBON) {
    // Bourbon's boss kit (moss.js; Dec 9 poses mine): a stamp as a slab starts to sink, a crouch with his fists back as the roots come and
    // both fists into the floor as they go, the call while his little ones drop, palms lifting all through The Last Stone. And his wall:
    // both fists slammed down as it rises.
    const ls = snap.gv?.o === p.id ? snap.gv.ls : undefined;
    const sk = snap.gv?.o === p.id && snap.gv.sk?.find(([, t, up]) => up && t < 12);
    const rl = snap.rl?.find((r) => r.o === p.id && r.t < LASH_WARN + 10);
    const lo = snap.lo?.find((r) => r.o === p.id && r.t >= 0 && r.t < LITTLE_WARN);
    // The grove's shift: palms lifting through the wind-up, then a fist thrown up as he rises and the slabs fly.
    const gv = snap.gv?.o === p.id && snap.gv.t < GROVE_END ? snap.gv : null;
    if (ls !== undefined) o.kit = { k: 'lift', u: Math.min(1, ls / LAST_RISE) };
    else if (gv && gv.t < GROVE_WARN) o.kit = { k: 'lift', u: gv.t / GROVE_WARN };
    else if (gv) o.kit = { k: 'heave', u: Math.min(1, (gv.t - GROVE_WARN) / 8) };
    else if (sk) o.kit = { k: 'pound', u: sk[1] / 12 };
    else if (rl && rl.t < LASH_WARN) o.kit = { k: 'gather', u: rl.t / LASH_WARN };
    else if (rl) o.kit = { k: 'pound', u: (rl.t - LASH_WARN) / 10 };
    else if (lo) o.kit = { k: 'call', u: lo.t / LITTLE_WARN };
  } else if (p.hero === ANGLER) {
    // Rods' boss kit (rods.js): the stamp and raised arms of the Flood Tide, the line whipped up and hung off for The Swing, the Gill Net thrown.
    // And his own hook: the rod held out while it's out.
    const fd = snap.fd?.find((r) => r.o === p.id && r.t < FLOOD_WARN);
    const sw = snap.rs?.find((r) => r.o === p.id && r.t < SWING_WARN + SWING_TIME);
    const gn = snap.gn?.find((r) => r.o === p.id && r.t >= 0 && r.t < GILL_WARN / 2);
    if (sw) o.kit = sw.t < SWING_CAST ? { k: 'whip', u: sw.t / SWING_CAST } : { k: sw.t <= SWING_WARN ? 'hang' : 'swing', u: 0 };
    else if (fd) o.kit = { k: 'flood', u: fd.t / FLOOD_WARN };
    else if (gn) o.kit = { k: 'gill', u: gn.t / (GILL_WARN / 2) };
    o.reeling = snap.hk.some((k) => k.o === p.id);
  } else if (p.hero === SHADE) {
    // Shade's boss kit (shade.js): coiled low while her curl waits, the veils cut down, the hand pinching shut as the candles gutter.
    const lk = snap.lk?.find((r) => r.o === p.id);
    const vl = snap.vl?.find((r) => r.o === p.id && r.t >= 0 && r.t < VEIL_WARN);
    const sf = snap.sf?.find((r) => r.o === p.id && r.t < SNUFF_WARN);
    if (lk) o.kit = { k: 'lurk', u: lk.t / LURK_WARN };
    else if (vl) o.kit = { k: 'cut', u: vl.t / VEIL_WARN };
    else if (sf) o.kit = { k: 'snuff', u: sf.t / SNUFF_WARN };
  } else if (p.hero === HANDLER) {
    // William's boss kit (william.js): the turret tossed underhand while it flies, the remote held up while a laser warns.
    const tu = snap.tu?.find((u) => u.o === p.id && !u.g);
    const lz = snap.lz?.find((m) => m.o === p.id && m.t >= 0 && m.t < LASER_WARN);
    if (tu) o.kit = { k: 'toss', u: Math.min(1, (tu.vy + 7) / 8) };
    else if (lz) o.kit = { k: 'remote', u: lz.t / LASER_WARN };
  } else if (p.hero === NINJA) {
    // Kalpe's boss kit (kalpe.js): the near hand cutting the log's rope, up on his grapple line (Zipline, the Hawk's haul), the sign before
    // Substitution and Shadow Step.
    const m = snap.kp?.find((r) => r.o === p.id && ((r.kind === 'log' && r.t < TLOG_CUT) || r.kind === 'ride' || (r.kind === 'hawk' && r.t <= HAWK_UP) || (r.kind === 'sub' && r.t < SUB_SEAL) || (r.kind === 'sink' && r.t < SINK_DOWN)));
    if (m?.kind === 'log') o.kit = { k: 'cut', u: m.t / TLOG_CUT };
    else if (m?.kind === 'ride' || m?.kind === 'hawk') o.kit = { k: 'line', u: 0 };
    else if (m) o.kit = { k: 'seal', u: m.t / (m.kind === 'sub' ? SUB_SEAL : SINK_DOWN) };
  } else if (p.hero === SEEDEA) {
    // Seedea's boss kit (seedea.js, Dec 13): the Tide Shell to her lips for the Undertow's call and the whole Spring Tide, the Tidecaller
    // struck down on the stone for the Blowholes, both arms swept up and over for the Breaker.
    const uw = snap.uw?.find((r) => r.o === p.id && r.t < UNDER_WARN);
    const jh = snap.jh?.find((r) => r.o === p.id && r.t < JET_WARN);
    const bw = snap.bw?.find((r) => r.o === p.id && r.t < BREAK_WARN + 8);
    if (snap.tx?.o === p.id) o.kit = { k: 'tide', u: snap.tx.t < TIDE_RISE ? snap.tx.t / TIDE_RISE : 1 };
    else if (uw) o.kit = { k: 'under', u: uw.t / UNDER_WARN };
    else if (jh) o.kit = { k: 'blow', u: jh.t / JET_WARN };
    else if (bw) o.kit = { k: 'brk', u: Math.min(1, bw.t / BREAK_WARN) };
  } else if (p.hero === MAE) {
    // Mae's Lantern Fall (mae.js): the hand flicked up at the sky while the lanterns are let down.
    const la = snap.la?.find((r) => r.o === p.id && r.t < LANTERN_WARN);
    if (la) o.kit = { k: 'call', u: la.t / LANTERN_WARN };
  }
  if (p.hero === SNIPER || p.hero === TRAPPER || p.hero === POACHER || p.hero === BOURBON || p.hero === ANGLER || p.hero === SHADE || p.hero === HANDLER || p.hero === MAE || p.hero === FAN_GUARD || p.hero === NINJA || p.hero === MASKED) {
    const h = lastHit.get(p.id);
    o.hitAgo = h && Math.abs(h.x - x) < 80 ? now - h.at : 1e9;
    o.warm = Art.lavaLit();
    o.teeter = p.g && Math.abs(p.vx) < 0.5 && atEdge(p);
    o.absorb = isMe && snap.camp?.ph === 'absorb';
  }
  // Tether and Cassio on the shared body (Dec 12): flinches, the lava's warmth, the edge; Tether flat out while his line pulls him.
  if (p.hero === TETHER || p.hero === CASSIO) {
    const h = lastHit.get(p.id);
    o.hitAgo = h && Math.abs(h.x - x) < 80 ? now - h.at : 1e9;
    o.warm = Art.lavaLit();
    o.teeter = p.g && Math.abs(p.vx) < 0.5 && atEdge(p);
    o.zip = p.hero === TETHER && !!snap.zs?.some((z) => z.o === p.id);
  }
  // William in his own fights and films (Areas 13 and 14): Greg is always out beside him, so never also under his arm (Adrian, Nov 8).
  o.skin = skillShowing(p, snap) || (p.hero === HANDLER && p.id !== myId && run?.stop?.hero === HANDLER);
  // The Sprinter's coil drains as Overdrive runs out, and his arc gun's coils show his shots left (sprinter.js, heroes.js).
  o.od = p.sp > 0 ? Math.min(1, p.sp / SPEED_STEPS) : 0;
  o.ammo = p.ammo;
  // The blind's share left, 1 to 0: its slashed-eye icon drains with it (heroes.js `blindIcon`).
  o.blind = p.bl > 0 ? Math.min(1, p.bl / (p.bn || BLIND_STEPS)) : 0;
  o.small = p.sm > 0;
  o.giant = p.gi > 0;
  o.shield = p.sh;
  o.guard = p.gd > 0;
  // How worn the raised guard is (Dec 14): 0 whole, 1 damaged, 2 about to go (aquilles.js `aspisWear`).
  o.gw = p.gd > 0 ? guardStage(p) : 0;
  const struck = guardHitAt.get(p.id);
  o.gj = p.gd > 0 && struck !== undefined ? Math.max(0, 1 - (now - struck) / 140) : 0;
  o.boots = p.rb > 0;
  o.heavy = p.hv > 0;
  o.golden = p.gb > 0;
  o.spin = p.sw > 0 ? p.sw / SPIN_STEPS : 0;
  // Only you can see yourself while you're invisible.
  // On the home's fight she only thins a little: at 0.42 she was lost against her own dark hall (Dec 17).
  o.alpha = p.iv > 0 ? (attract ? 0.75 : 0.42) : p.i > 0 && !(p.ds > 0) && !p.gl ? (warded(p) ? 0.75 : Math.floor(now / 80) % 2 ? 0.4 : 1) : p.sc > 0 && p.gun === SNIPER_GUN ? 0.4 : p.gh > 0 ? (p.hero === DUSK ? 1 : 0.6) : 1;
  o.flash = isMe ? flash : Fx.flashOf(p.id, now);
  o.flashGun = isMe ? flashGun : Fx.flashGunOf(p.id);
  o.cast = cast && cast.u < 1 ? cast : null;
  o.throwing = 0;
  // No name over you while Area 11's floor goes: it would show through it as you drop behind the lip.
  // Out of "The Rocket" (Dec 6), none over you while the run holds Right for you: it popped in on the first frame of play.
  // ?still=1 (browser-tests/area-cards.mjs): the home page's card photos carry no name labels.
  // No labels on the fight behind the Lobby (Dec 12, the /rate's flaw 8).
  o.label = (run?.dropAt && run.road?.sunk) || (isMe && autoRun) || params.has('still') || attract ? '' : nameOf(p.id);
  o.isMe = isMe;
  // Foes' name tags are red like Kalpe's in the campaign and Practice (Adrian, Nov 15); PvP keeps team colours.
  o.tag = !isMe && (run || practice) ? KALPE_RED : null;
  // Area 9 strips you to nothing from the cage until the trophy wall gives it all back.
  o.noGun = (stripped(run?.road, snap.camp) && !['trophy', 'goal'].includes(snap.camp?.ph)) || (!!o.kit && o.kit.k !== 'fling') || Fx.gunRising(p.id);
  // Area 2's vault: The Boss in his own look; with the Typewriter in his hands (fx.js draws it) his pistol is away.
  // Set every frame: `o` is reused, so a leftover true put The Boss's look on his men (Area 1, Nov 18).
  o.boss = !!(run?.stop?.vault && p.id === BOSS_ID);
  o.soldier = !!p.so;
  // Area 1's brute (Nov 26): his size and look; the coat off once the room says so.
  o.brute = !!(run?.stop?.brute && p.id === BOSS_ID);
  // His tell (Dec 5): the wind-up 0-1 is his own pose now (boss.js `juwind`), the throw follows when it ends.
  o.wind = o.brute && snap.camp?.bt?.mv === 'wind' ? Math.min(1, snap.camp.bt.mt / 8) : 0;
  if (o.boss && snap.ty?.some((m) => m.o === p.id)) o.noGun = true;
  // A second skill's pose (slid, tripped, bound) or Mae's empty hand (second.js).
  Second.look(o, p, snap, now);
  if (run?.entrance?.hero(ctx, o, p.id, cineNow(now))) return;
  // Area 18's crane (Dec 8): you at its pendant, or hanging from its hook (driveroad.js).
  if (run?.road?.drive && p.id === myId && craneHeld(snap.camp)) return DriveRoad.drawYou(ctx, o, x, y, now, snap.camp.kr);
  // Area 18's trolley (Dec 7): you, both hands on it, walking it along (storeroom.js).
  if (run?.road?.store && p.id === myId) {
    if (p.ct > 0) return Store.drawTowing(ctx, o, x, y, now);
    Store.stopTowing();
  }
  // Area 7's croc has you (Dec 8): cliffs.js draws you in his jaws until you're swallowed.
  // Either croc (Dec 8, later: a second on the bank past cliff 5's pond, `cq`).
  if (run?.road?.root && [snap.camp?.rw?.cp, snap.camp?.rw?.cq, ...(snap.camp?.rw?.cg ?? [])].some((c) => c && c[2] === 4 && c[9] && c[5] === p.id)) return;
  // Area 3: a soft shadow under whoever stands on its ground (Nov 15).
  // Area 4's hollow too (Nov 15), in its fight, and Area 6's cave.
  if ((run?.road?.meadow || run?.road?.sewer || run?.road?.mine || run?.road?.snow || run?.road?.bank || run?.road?.larch || run?.road?.root || run?.road?.pit || run?.road?.hunt || run?.road?.store || run?.road?.drive || run?.road?.drain || ((currentMap === HOLLOW || currentMap === GROVE || currentMap === SPEAK_MAP || currentMap === KEN_RISE || currentMap === KILL_PIT || currentMap === MOSS_HALL || currentMap === TIDE_STEPS || currentMap === BRUTE_MAP || currentMap === FISH_MAP || (currentMap === Bay.BAY_MAP && !p.mech)) && !run?.road)) && p.g) Art.drawFootShadow(ctx, x, y);
  // Area 1's snow: the two at the fire splitting and carrying wood until they see you (clubfolk.js).
  if (p.bz && run?.road) {
    drawWoodGuard(ctx, p, x, y, now, o.color, BUSY_STOOP);
    markOffscreen(p, x, y);
    return;
  }
  // Area 1's train rooms (Nov 29): his men at their acts until you drop in, then up, "!" and the gun (clubfolk.js).
  if (p.act && run?.road?.train && (!p.rs || p.rq > 0)) {
    drawRoomMan(ctx, p, x, y, now, p.rs ? (p.r0 - p.rq) * STEP_MS : -1, o.color, ROOM_STAND);
    markOffscreen(p, x, y);
    return;
  }
  // Area 2's counting house: his four at work until they see you (bank.js; clubfolk.js draws them).
  if (run?.road?.bank && p.kind === 'bank') {
    const m = snap.camp?.bk?.men.find((n) => n[0] === p.id);
    if (m && drawClubMan(ctx, m, x, y, o.f, now)) {
      markOffscreen(p, x, y);
      return;
    }
  }
  // Area 1's club: you on the rope and in its moves, his men while they're busy (crown.js).
  if (run?.road?.club && !run.entrance && Crown.drawHero(ctx, o, p, snap, now, Math.min(1, stepClock / STEP_MS), myId)) {
    markOffscreen(p, x, y);
    return;
  }
  // Mech William's tug of war (Dec 9): you lean back on his line, tilted about your feet (mechfx.js `tugLean`).
  const tug = !p.mech && snap.camp?.mc?.tug;
  const lean = tug && tug.o === p.id ? Mech.tugLean(tug, x, y, now) : 0;
  if (lean) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.translate(-x, -y);
  }
  // Mech William is his own picture (mech.js).
  if (p.mech) Mech.drawMech(ctx, p, x, y, now, snap.camp?.mc, o.color);
  // Mae under her open umbrella (her kit, Area 17).
  else if (p.gl && p.gl < GL_HOLD) stampMaeAir(ctx, o, p.gl, maeFrame(p.id, now), now);
  else if (o.swing && (snap.camp?.mc?.hk?.on >= 0 || snap.camp?.ck?.gr?.o >= 0) && HookArt.heldAt()) {
    // On Mech William's crane hook (Dec 10): hands in its bend, the body trailing the chain (hookart.js). Area 13's Garage hangs
    // the same ones (Dec 13).
    const ng = o.noGun;
    o.noGun = true;
    o.label = '';
    HookArt.drawHanging(ctx, o, stampHero);
    o.noGun = ng;
  } else if (p.ro === 3 && (snap.camp?.ck?.gr?.dn || snap.camp?.ck?.bt || snap.camp?.ck?.tr)) {
    // Caught in the Garage (Dec 10): knocked flat where the pack had you, eyes spinning; later the same day the forklift's catch tumbles
    // you (garagerun.js `moveDown`): the rules' turn, eased between steps, about your middle.
    // (Dec 11: a dog's bite in rooms 1-3 and on the train, clockrun.js `bt`, the same as the pack's.)
    // (Dec 12: the trip in over room 6's dock plate, clockrun.js `tr`: the rules' turn eased between steps, about your feet.)
    const ck = snap.camp.ck;
    const dn = ck.gr?.dn ?? (ck.bt ? ['dog', ...ck.bt] : ['trip', ...ck.tr]);
    const was = dn[0] === 'trip' ? ['trip', ...(snaps.at(-2)?.camp?.ck?.tr ?? ck.tr)] : snaps.at(-2)?.camp?.ck?.gr?.dn;
    const u = Math.min(1, stepClock / STEP_MS);
    const a = dn[0] === 'fork' || dn[0] === 'trip' ? ((was?.[2] ?? dn[2]) + (dn[2] - (was?.[2] ?? dn[2])) * u) / 100 : (dn[2] / 100) * Math.min(1, dn[1] / 8);
    // (The pack's: about your feet, flat on the floor as before.)
    const pivot = dn[0] === 'fork' ? y - PH / 2 : y;
    ctx.save();
    ctx.translate(x, pivot);
    ctx.rotate(a);
    ctx.translate(-x, -pivot);
    o.label = '';
    stampHero(ctx, o);
    ctx.restore();
  } else if (snap.sr?.some((r) => r.c === p.id)) {
    // Hung by the ankles from Emman's snare: upside down, swinging on the line.
    ctx.save();
    ctx.translate(x, y - PH / 2);
    ctx.rotate(Math.PI + Fx.hangSway(now, p.id));
    ctx.translate(-x, -(y - PH / 2));
    o.label = '';
    o.hung = true;
    stampHero(ctx, o);
    ctx.restore();
  } else if (run?.road && !run.entrance && (x < seen.l - 300 || x > seen.l + seen.w + 300)) {
    // Dec 9 (Larchfall "so laggy"): nobody's drawn well off the screen. Every road foe was drawn and lit each frame wherever he stood: the
    // lit layer per person was up to a third of a frame at 4x CPU with Ken's boys and the hunters far away.
  } else if (((run?.road?.larch && !Outfit.inShop(run.road, view)) || (run?.road?.pit && !(run.road.moss && o.x > 1050)) || (run?.road?.root && (o.x < 945 || o.x > RW_PIT_SEAM)) || ((currentMap === KEN_RISE || currentMap === KILL_PIT || currentMap === RIG_MAP || Art.isEavesMap(currentMap)) && !run?.road)) && o.gun !== SNIPER_GUN && !o.giant) {
    // Area 5 (Nov 21, Adrian: the War Room's light on everyone): lit by where you stand, darker and cooler in the shadows, a warm rim in
    // the sun (larchfall.js). The rifle's laser runs too far for the layer, so not while it's up. The name tag goes on after, unlit.
    const tag = o.label;
    o.label = '';
    // Ken's Rise (Nov 21): the same light, from its own sun and shadows (kenrise.js).
    // Area 8's Kill Pit (Nov 24): its shafts and the pit's shade (killpit.js).
    // Area 9 (Nov 25) opens in the pit: the same light on its road.
    // Area 7 (Nov 29) opens on the Rise: its light on you there as in Ken's fight, to the water past its last floor (rootwater.js clears its
    // own light map over the Rise).
    const pit = currentMap === KILL_PIT && (!run?.road || !!run.road.pit);
    // Area 7's end (Dec 12): on the Kill Pit's lip and down Emman's scaffold, the pit's own light, as his film's first frame has it.
    const rpit = !!run?.road?.root && o.x > RW_PIT_SEAM;
    // Area 17's Five Eaves (Nov 28, its 2.5D pass): the moon and the crane's lanterns (art.js `eavesSun`).
    const eaves = !run?.road && Art.isEavesMap(currentMap);
    // Kalpe's rig (Dec 11, rebuilt): the dawn high in the rig, the gorge's blue low, the lanterns (rigart.js).
    const rig = !run?.road && currentMap === RIG_MAP;
    // The Storm Keep (Dec 15): the storm's cool light, the lanterns, the flash of a strike (stormkeep.js `keepSun`).
    const keep = !run?.road && currentMap === STORM_KEEP;
    const dip = Larch.litHero(ctx, o, (g) => stampHero(g, o), rpit ? Pit.pitSun(o.x - RW_PIT_DX, o.y - RW_PIT_DY - 26) : pit ? Pit.pitSun(o.x, o.y - 26) : run?.road && !run.road.root ? null : eaves ? Art.eavesSun(o.x, o.y - 26) : rig ? rigSun(o.x, o.y - 26) : keep ? Keep.keepSun(o.x, o.y - 26) : Rise.riseSun(o.x, o.y - 26 + (run?.road?.root ? Root.riseLift : 0)), pit || rpit ? Pit.PIT_SHADE : run?.road && !run.road.root ? 0.4 : eaves || rig ? 0.32 : keep ? Keep.KEEP_SHADE : Rise.RISE_SHADE);
    o.label = tag;
    o.y += dip;
    // Area 7's end: your name fades as you near the low crib, so Emman's film (no tags) doesn't drop it in one frame.
    const fade = rpit && tag ? Math.max(0, Math.min(1, (Math.hypot(o.x - run.road.goal.x, o.y - run.road.goal.y) - 30) / 150)) : 1;
    if (fade > 0.01) {
      const was = ctx.globalAlpha;
      ctx.globalAlpha = was * fade;
      stampLabel(ctx, o);
      ctx.globalAlpha = was;
    }
    o.y -= dip;
  } else if (run?.road?.drown && run.road.gates?.some((gt) => Math.abs(gt.x - x) < 110)) {
    // Area 14: by a gate, the name tag waits until the gate's front pier is drawn over the body, so the pier never cuts it.
    const tag = o.label;
    o.label = '';
    stampHero(ctx, o);
    o.label = tag;
    lateTags.push({ ...o });
  } else if (!Second.drawHero(ctx, o, p, x, y, now, stampHero)) stampHero(ctx, o);
  if (lean) ctx.restore();
  Second.drawOver(ctx, o, p, x, y, now, snap);
  // Mech William's scanner (Dec 9): you, cloaked, kept as a mask for your red outline over the bay's light (mech.js drawScanGlow).
  if (isMe && p.iv > 0 && snap.camp?.mc?.sc >= 0) Mech.scanGrab(o, (g) => stampHero(g, { ...o, alpha: 1, label: '' }));
  // Adrenaline (Dec 14): its beat round you while it lasts.
  if (p.adr > 0) Fx.drawAdrenaline(ctx, x, y, now);
  if (warded(p)) Fx.drawWard(ctx, x, y, p.i / RESPAWN_SAFE, now, now - (lastWard.get(p.id) ?? -1e9), p.gi > 0 ? 140 / 84 : p.sm > 0 ? 56 / 84 : 1);
  const shots = isMe && shotsLeft(p);
  if (shots) Fx.drawAmmoMarks(ctx, x, y - (p.gi > 0 ? 140 : p.sm > 0 ? 56 : 84), shots[0], shots[1]);
  // Mech William's net is his own (mechnet.js).
  if (p.n > 0 && !p.mech && !snap.sr?.some((r) => r.c === p.id)) Fx.drawSnare(ctx, x, y, p.n, now, p.nf);
  // Slowed by Tether's line: silk round the legs, not the trapper's clamp (Dec 12).
  if (p.tr > 0) {
    const z = zippedAt.get(p.id);
    if (z != null && now - z < ZIP_SLOW_MS + 300) Fx.drawWebbed(ctx, x, y, now - z, 1 - (now - z) / ZIP_SLOW_MS);
    else Fx.drawClamp(ctx, x, y);
  }
  if (p.fz > 0) Fx.drawFrost(ctx, x, y, p.fz / FREEZE_STEPS, p.f, now);
  // Rime's ice boots snap on and, when the slow ends, break off (Dec 13).
  const fz = wasFrozen.get(p.id) ?? 0;
  if (!fz && p.fz > 0) Fx.iceLock(x, y);
  else if (fz && !(p.fz > 0)) Fx.iceShatter(x, y);
  wasFrozen.set(p.id, p.fz > 0 ? 1 : 0);
  // Seedea's bubble (Dec 13): sealed, floating, popped.
  if (p.bb > 0) Fx.drawBubbleTrap(ctx, x, y, Math.min(1, p.bb / BUBBLE_STEPS), p.vx, now);
  const bb = wasBubbled.get(p.id) ?? 0;
  if (!bb && p.bb > 0) Fx.bubbleSeal(x, y);
  else if (bb && !(p.bb > 0)) Fx.bubblePop(x, y);
  wasBubbled.set(p.id, p.bb > 0 ? 1 : 0);
  if (p.hk > 0) Fx.drawStun(ctx, x, y, now);
  if (p.sw > 0) Fx.drawSpin(ctx, x, y, p.sw / SPIN_STEPS);
  // A road guard plods by using the slow effect, which isn't something to show.
  if ((p.ss > 0 || p.ls > 0) && !p.kind) Fx.drawSoftSlow(ctx, x, y);
  for (const o of snap.p) if (o.mk === p.id && o.mr > 0) Fx.drawMark(ctx, x, y, now, o.mr);
  if (wasMounted.get(p.id) && !p.bk) Fx.trigger({ k: 'land', x, y: y - 18, f: p.f });
  wasMounted.set(p.id, p.bk > 0);
  if (wasNetted.get(p.id) && !p.n) Fx.snapNet(x, y);
  wasNetted.set(p.id, p.n > 0);
  markOffscreen(p, x, y);
}

const cloneCast = { g: 0, at: 0, u: 1 };
const cloneLook = { blind: false, netted: false, small: false, giant: false, shield: 0, guard: false, boots: false, heavy: false, golden: false, flash: 0, flashGun: PISTOL, throwing: 0 };

// To enemies a clone is the real thing, name tag and all. Its owner sees it faded, to keep track of who's who.
function cloneFrame(c, x, y, now) {
  const mine = c.o === myId;
  const o = cloneLook;
  o.hero = c.h;
  // Copies lose the hat too, or the real one would be obvious. Each copy its own id (Dec 12), so its springs and the body's watch
  // (sniper.js) are its own, not one shared by every copy.
  o.skin = c.h === ILLUSIONIST;
  o.id = `c${c.id}`;
  o.color = COLORS[c.o];
  o.x = x;
  o.y = y;
  o.f = c.f;
  o.vx = c.vx;
  o.ground = c.g;
  o.t = now + c.id * 137;
  o.gun = c.gun;
  // Peeling off the caster (Dec 12): faint for their first few steps, then solid.
  // Dec 14 revamp: to enemies a copy is solid from its first step, as he is (the shuffle's flash covers all three alike); its name is his
  // name, as nameOf gives it (`P1`, or `CPU 2` on a shared screen), so the tag tells nothing. Its owner still sees it faint.
  o.alpha = mine ? 0.55 * Math.min(1, 0.3 + (((c.n ?? CLONE_STEPS) - c.t) / 9) * 0.7) : 1;
  o.label = mine ? '' : nameOf(c.o);
  // His cast move plays on the copies too, in step with his, so the one casting isn't the real one.
  const cast = lastCast.get(c.o);
  const u = cast ? (now - cast.at) / Casts.castMs(cast.g) : 1;
  o.cast = u < 1 ? ((cloneCast.g = cast.g), (cloneCast.at = cast.at), (cloneCast.u = u), cloneCast) : null;
  o.isMe = false;
  o.tag = run || practice ? KALPE_RED : null;
  stampHero(ctx, o);
}

// Someone flung past the top or the sides still has an arrow on the screen's edge.
function markOffscreen(p, x, y) {
  // A road's guards wait up ahead; only you need finding.
  if (run?.road && p.id !== myId) return;
  // The map card stills (?still=1, Adrian, Dec 16): no ring for anyone flung off screen.
  if (params.has('still')) return;
  // Area 20's walk in: the camera follows you, so the arena's edges mean nothing yet. Nor does the top while it follows you up (Area 16).
  if ((run?.stop?.climb && !run.settled) || seen !== view) return;
  const left = view.l + 16;
  const right = view.l + view.w - 16;
  const top = view.t + 14;
  if (x > left - 12 && x < right + 12 && y > top) return;
  const ax = Math.max(left, Math.min(right, x));
  const ay = y < top ? top : Math.min(y - 20, 480);
  const a = x < left - 12 ? Math.PI : x > right + 12 ? 0 : -Math.PI / 2;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-8, -10);
  ctx.lineTo(-8, 10);
  ctx.closePath();
  ctx.fillStyle = COLORS[p.id];
  ctx.fill();
  ctx.strokeStyle = '#060708';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function ownPosition(t) {
  const x = me.x;
  const y = me.y;
  if (!myPrev) return [x + errX, y + errY];
  // Drawn at where you're heading, not one step behind, so a press shows at once.
  const dx = x - myPrev.x;
  const dy = y - myPrev.y;
  return [x + dx * t + errX, (dy < 0 ? y + dy * t : myPrev.y + dy * t) + errY];
}

function drawMatch(now) {
  const { a, b, mix } = viewAt((now - clockOffset - viewDelay) / STEP_MS);
  errX *= 0.8;
  errY *= 0.8;
  if (Math.abs(errX) < 0.05) errX = 0;
  if (Math.abs(errY) < 0.05) errY = 0;
  if (flash > 0) flash--;

  if (fxQueue.length) {
    const clock = performance.now();
    let kept = 0;
    for (let i = 0; i < fxQueue.length; i++) {
      const q = fxQueue[i];
      if (q.at > clock) {
        fxQueue[kept++] = q;
        continue;
      }
      noteCast(q.f, now);
      if (q.f.k === 'maethrow') maeThrows.set(q.f.id, now);
      if (q.f.k === 'hit' || q.f.k === 'hitbig') lastHit.set(q.f.id, { at: now, x: q.f.x });
      // Struck by Dusk's ink (Dec 14): a flinch, without a hit's white flash.
      if (q.f.k === 'blinded') lastHit.set(q.f.id, { at: now - 70, x: q.f.x });
      if (q.f.k === 'ward') lastWard.set(q.f.id, now);
      if (q.f.k === 'zipped') zippedAt.set(q.f.id, now);
      if (q.f.k === 'glance' || (q.f.k === 'block' && q.f.gd) || q.f.k === 'guardcrack') guardHitAt.set(q.f.id, now);
      // The guard's pieces in its holder's colour (Dec 14).
      // A copy's shards (Dec 14) carry its owner's colour.
      if (q.f.k === 'guardbreak' || q.f.k === 'guardcrack' || q.f.k === 'shatter' || q.f.k === 'clones') {
        const who = snaps[snaps.length - 1]?.p.find((p) => p.id === q.f.id);
        if (who) q.f.c = heroColor(who);
      }
      // Gunfire in Emman's hollow sends the crows up and the rabbit down its hole.
      if (q.f.k === 'shot' || q.f.k === 'hit' || q.f.k === 'hitbig' || q.f.k === 'blast') Art.startle(now);
      // Mech William's lines go in a bubble over him; his own effects are mech.js's.
      if (q.f.k === 'mechsay') run.bark = { text: q.f.text, at: now };
      else if (Crown.FX.has(q.f.k)) Crown.trigger(q.f, now);
      else if (Counting.FX.has(q.f.k)) Counting.trigger(q.f, now);
      else if (Second.FX.has(q.f.k)) Second.trigger(q.f, now);
      else if (!(mechOn() && Mech.mechTrigger(q.f, now, BOSS_ID))) Fx.trigger(q.f);
      // A fall in William's fight goes into the grinder bed: the take (workbench.js; his fight only, Adrian, Dec 5).
      if (q.f.k === 'ko' && currentMap === Bench.WORK_MAP && !run?.road && q.f.y >= SIM_H - 2) {
        const who = snaps[snaps.length - 1]?.p.find((p) => p.id === q.f.id);
        // His last fall isn't a take: his remote stops the bed and he gets away (escape.js, Dec 6).
        const away = run?.stop?.flees === true && q.f.id === BOSS_ID && who && who.lives <= 0;
        if (!away) Bench.grindKo(q.f, now, who ? heroColor(who) : undefined);
      }
      // Area 18's Drive Room and Sorting Line (Dec 8, Adrian): the same take in the bed under you (driveroad.js); its start, in his hall,
      // the fight's own bed.
      if (q.f.k === 'grind' && (run?.road?.drive || run?.road?.store)) {
        const who = snaps[snaps.length - 1]?.p.find((p) => p.id === q.f.id);
        (run.road.store ? Bench.grindKo : DriveRoad.grindAt)(q.f, now, who ? heroColor(who) : undefined);
      }
      // A press on the Sorting Line (Dec 8, later): the same body and blood, squashed flat under it (sortart.js).
      if (q.f.k === 'squish' && run?.road?.drive) {
        const who = snaps[snaps.length - 1]?.p.find((p) => p.id === q.f.id);
        DriveRoad.squishAt(q.f, who ? heroColor(who) : undefined);
      }
    }
    fxQueue.length = kept;
  }
  if (b.pk) return;
  if (mechOn()) Mech.drawMechBack(ctx, b, a, mix, now, view, quality);

  if (b.camp?.deathSteps) {
    const exit = STOPS[run.i + 1]?.road?.exit ?? run.stop.exit;
    if (exit && b.camp.ph === 'absorb') Art.drawArenaExit(ctx, exit, Math.max(0, (b.camp.t - b.camp.swapAt) / (ABSORB_STEPS - b.camp.swapAt)));
    else if (exit && b.camp.ph === 'done') Art.drawArenaExit(ctx, exit, 1);
    Fx.drawBody(ctx, b.camp, Math.max(0, b.camp.t - 1 + mix), Fx.positionOf(myId), now);
    if (mechOn()) Mech.drawGregBeside(ctx, b.camp, now);
  }
  // Scavenger (Dec 1): where the next crate will land.
  if (b.nc) Fx.drawCrateMark(ctx, b.nc, now);
  for (const c of b.c) Fx.drawCrate(ctx, c, now);
  for (const f of b.fl) Fx.drawFall(ctx, f, view.t - Art.SHAKE_ROOM, now);
  Art.drawScreens(ctx, currentMap, b.sn);
  // A road's shut gate is walls too, but it draws itself.
  for (const w of b.wl) if (w.ice) Way.drawIce(ctx, w, now, b.wl);
  else if (!w.gate && !w.roof && !w.big && !w.bar && !w.vault && !w.riser && !w.lift) (currentMap === KEN_RISE && !run?.road && !w.stone ? Rise.drawRiseWall : Fx.drawWall)(ctx, w, w.x, w.y, now);
  // Area 9's dogs, and the pack on a straight, Greg in front.
  if (b.camp?.dg) drawPack(a.camp, b.camp, mix, now);
  for (const nb of b.tp) {
    const na = a.tp.find((old) => old.id === nb.id) || nb;
    Fx.drawTrap(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), nb.o === myId, now);
  }
  // An older server sends no umbrellas.
  for (const nb of b.ub ?? []) {
    const na = a.ub?.find((old) => old.id === nb.id) || nb;
    Fx.drawUmbrella(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), COLORS[nb.o], now);
  }
  for (const p of b.p) {
    const q = p.id === myId && me ? me : p;
    // Only the swap log sets `st`, on whichever slot holds it.
    if (q.st > 0) Fx.drawDecoy(ctx, { x: q.sx, y: q.sy, st: q.st, full: Math.round(tune(q, NINJA, 'log') * STEPS_PER_SEC), r: tune(q, NINJA, 'reach'), hero: q.hero, f: Math.sign(q.x - q.sx) || 1 }, now);
  }
  for (const nb of b.u) {
    const na = a.u.find((old) => old.id === nb.id);
    // A slanted round (the mech's minigun) slides in y too.
    Fx.drawBullet(ctx, na && nb.vy ? { ...nb, y: between(na.y, nb.y, mix) } : nb, na ? between(na.x, nb.x, mix) : nb.x);
  }
  for (const nb of b.n) {
    const na = a.n.find((old) => old.id === nb.id) || nb;
    Fx.drawNet(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), Fx.positionOf(nb.o), now);
  }
  for (const nb of b.gr) {
    const na = a.gr.find((old) => old.id === nb.id) || nb;
    Fx.drawGift(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  for (const nb of b.vg) {
    const na = a.vg.find((old) => old.id === nb.id) || nb;
    Fx.drawVac(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  for (const nb of b.dg) {
    const na = a.dg.find((old) => old.id === nb.id) || nb;
    Fx.drawDog(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  for (const nb of b.cl) {
    const na = a.cl.find((old) => old.id === nb.id) || nb;
    cloneFrame(nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  // Mae's lantern fire burns on the boards under everyone's feet.
  for (const f of b.fe ?? []) Fx.drawFire(ctx, f, now, mix);
  for (const k of b.camp?.kb ?? []) drawDowned(k);
  // The second skills on the floor (caltrops, spikes, black ice) and Tether's line.
  Second.drawBack(ctx, a, b, mix, now);
  // Seedea's fight (Dec 13): Spring Tide's sea, the Undertow, the Breaker, the Blowholes' jets, all behind the fighters so you see who goes
  // with the water (tidesteps.js). Only sent while something is out.
  if (b.tx) Tide.drawTide(ctx, b.tx, mix, now);
  for (const u of b.uw ?? []) Tide.drawUndertow(ctx, u, now, mix);
  for (const w of b.bw ?? []) Tide.drawBreaker(ctx, w, now, mix);
  for (const j of b.jh ?? []) Tide.drawBlows(ctx, j, now, mix);
  for (const pb of b.p) {
    // Shade shows, faint, through each wind-up of her kit (`wu`), hidden or not.
    // Kalpe out of sight in his kit (`hid`) is not drawn at all.
    // On the home's fight nobody is you, so a vanished Shade shows faint, as your own does, instead of leaving the show (Dec 17).
    if (pb.id === myId || pb.lives <= 0 || pb.hero === null || pb.hid || (pb.iv > 0 && !(pb.wu > 0) && !attract)) continue;
    const pa = a.p.find((old) => old.id === pb.id) || pb;
    // The Illusionist's shuffle (`shf`, Dec 14): he lands on his spot at once, as his copies appear on theirs, never sliding over to it.
    heroFrame(pb, pb.shf > 0 ? pb.x : between(pa.x, pb.x, mix), between(pa.y, pb.y, mix), now, b);
  }
  if (me && me.lives > 0 && me.hero !== null) {
    const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
    heroFrame(me, x, y, now, b);
  }
  // What the second skills throw: spool, spear, card, fish, Mae's parasol.
  Second.drawFront(ctx, a, b, mix, now);
  // Area 14: the gates' front piers stand in front of whoever is passing through.
  if (run?.road?.drown && run.road.gates) Art.drawGateFronts(ctx, run.road, seen.l, seen.l + seen.w);
  for (const o of lateTags.splice(0)) stampLabel(ctx, o);
  if (b.camp?.fy?.length) for (const f of b.camp.fy) drawFlyer(f, mix, now);
  // Area 10: Rods' line, and whatever the hook would take if you pressed now.
  if (b.camp?.ln && me) {
    const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
    Fx.drawHookLine(ctx, b.camp.ln, { x, y });
  }
  for (const nb of b.hk) {
    const na = a.hk.find((old) => old.id === nb.id) || nb;
    Fx.drawHook(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), Fx.positionOf(nb.o));
  }
  for (const z of b.zs) {
    const from = Fx.positionOf(z.o);
    const to = z.cl >= 0 ? b.cl.find((c) => c.id === z.cl) : Fx.positionOf(z.c);
    if (from && to) Fx.drawZip(ctx, from, to);
  }
  for (const nb of b.sm) {
    const na = a.sm.find((old) => old.id === nb.id) || nb;
    Fx.drawStorm(ctx, nb, between(na.x, nb.x, mix), nb.y, now);
  }
  for (const nb of b.v) {
    const na = a.v.find((old) => old.id === nb.id);
    Fx.drawWave(ctx, nb, na ? between(na.x, nb.x, mix) : nb.x, now);
  }
  for (const nb of b.bi) {
    const na = a.bi.find((old) => old.id === nb.id) || nb;
    Fx.drawThrownBike(ctx, nb, between(na.x, nb.x, mix), nb.y, now);
  }
  for (const nb of b.kn) {
    const na = a.kn.find((old) => old.id === nb.id) || nb;
    Fx.drawFlyingKnife(ctx, nb, between(na.x, nb.x, mix), nb.y);
  }
  for (const r of b.r) Fx.drawRock(ctx, r);
  // William's fight. An older server sends neither.
  for (const nb of b.tu ?? []) {
    const na = a.tu?.find((old) => old.id === nb.id) || nb;
    Fx.drawTurret(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  // His shield (Dec 9): shield.js, the drawer Areas 2 and 4 use. A round off it flashes the dome and ripples its cells for half a second.
  for (const u of b.sd ?? []) {
    if (!u.g) {
      const na = a.sd?.find((old) => old.id === u.id) || u;
      drawPuck(ctx, between(na.x, u.x, mix), between(na.y, u.y, mix) - 2.6, now / 60);
      continue;
    }
    const ping = u.hk === undefined ? 0 : Math.max(0, 1 - (b.k - u.hk + mix) / 14);
    const fold = Math.min(1, Math.max(0, (u.t - GUARD_LIFE) / GUARD_FOLD));
    drawShield(ctx, { x: u.x, z: u.y, h: GUARD_H, bulge: GUARD_BULGE, face: u.f, tl: (u.t + mix) * STEP_MS, fold, hit: ping ? lensAt(u.x, u.y, GUARD_H, u.f, u.hy, GUARD_BULGE) : null, ping, clock: now });
  }
  for (const m of b.lz ?? []) Fx.drawLaser(ctx, m, now);
  // Area 2's vault: The Boss's Typewriter.
  for (const m of b.ty ?? []) Fx.drawSpray(ctx, m, now);
  // Ken's fight: only sent while something is out.
  for (const sl of b.sl ?? []) Fx.drawSlide(ctx, sl, now, Fx.positionOf(sl.o));
  for (const nb of b.bo ?? []) {
    const na = a.bo?.find((old) => old.id === nb.id) || nb;
    Fx.drawBoulder(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix));
  }
  for (const nb of b.bn ?? []) {
    const na = a.bn?.find((old) => old.id === nb.id) || nb;
    Fx.drawBigNet(ctx, nb, between(na.x, nb.x, mix), now, Fx.positionOf(nb.o));
  }
  // Emman's fight: his bear (and its cage), his snares, his drive. Only sent while something is out.
  for (const nb of b.be ?? []) {
    const na = a.be?.find((old) => old.id === nb.id) || nb;
    Fx.drawBear(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), between(na.cy, nb.cy, mix), now);
  }
  for (const r of b.sr ?? []) Fx.drawSnareLine(ctx, r, now, r.c >= 0 && Fx.positionOf(r.c), Fx.positionOf(r.o));
  for (const d of b.dv ?? []) Fx.drawDrive(ctx, d, now, Fx.positionOf(d.o));
  // Bourbon's fight: his roots, The Last Stone round him, his little ones. Only sent while something is out.
  for (const l of b.rl ?? []) Fx.drawLash(ctx, l, now, mix);
  if (b.gv?.ls !== undefined) Fx.drawLastStone(ctx, b.gv.ls - 1 + mix, now, Fx.positionOf(b.gv.o));
  for (const nb of b.lo ?? []) {
    const na = a.lo?.find((old) => old.id === nb.id) || nb;
    Fx.drawLittle(ctx, nb, between(na.x, nb.x, mix), between(na.cy, nb.cy, mix), now);
  }
  // Rods' fight: his line and his nets. The flood is drawn over the pool, after it (drawWorld). Only sent while something is out.
  for (const n of b.gn ?? []) Fx.drawGill(ctx, n, now, mix, Fx.positionOf(n.o));
  for (const sw of b.rs ?? []) Fx.drawSwing(ctx, sw, now, mix, Fx.positionOf(sw.o));
  floods = b.fd ? { list: b.fd, mix } : null;
  // Shade's fight: her curl, her veils over the fighters, and the dark, drawn over everything after drawWorld. Only sent while something is out.
  for (const lk of b.lk ?? []) Fx.drawLurk(ctx, lk, now, mix);
  for (const v of b.vl ?? []) Fx.drawVeil(ctx, v, now, mix);
  Fx.snuffCandles(b.sf?.[0], mix);
  // Her fight: who walks through which shroud, her steps and landings while hidden, your heart as she nears, candles out for good.
  if (currentMap === Shroud.HUSH_MAP && !run?.road) {
    Shroud.note(b, a, mix, myId, now);
    // Her Procession's figures (one of them is her).
    Shroud.drawProcession(ctx, now);
  }
  // Tether's Bell Loft (Dec 14): a knockout tolls the bell, the web takes landings and drops, pigeons go up as a round starts.
  if (currentMap === Loft.LOFT_MAP && !run?.road) Loft.note(b, a, mix, now, Fx.positionOf);
  snuffs = b.sf ? { d: b.sf[0], mix, a, b } : null;
  // William's fight (Dec 9): his kit drives his song's layers, his turret's lock beep (williamsound.js).
  if (currentMap === Bench.WORK_MAP && !run?.road) noteBench(b, myId);
  // Mae's fight: her lanterns, the Twirl's rings, a row glide's line, and her fans. Only sent while something is out.
  for (const l of b.la ?? []) Fx.drawLantern(ctx, l, now, mix);
  for (const tw of b.tw ?? []) Fx.drawTwirl(ctx, tw, now, mix, Fx.positionOf(tw.o));
  for (const gd of b.gw ?? []) Fx.drawGlideLine(ctx, gd, now, mix, Fx.positionOf(gd.o));
  for (const nb of b.fa ?? []) {
    const na = a.fa?.find((old) => old.id === nb.id) || nb;
    Fx.drawFan(ctx, nb, between(na.x, nb.x, mix), between(na.y, nb.y, mix), now);
  }
  // Kalpe's fight: his logs, the swinging log, his zip line, the hawk's ring. Only sent while something is out.
  for (const m of b.kp ?? []) Fx.drawKalpe(ctx, m, now, mix, Fx.positionOf(m.o), heroColor(b.p.find((p) => p.id === m.o) ?? {}));
  if (mechOn()) {
    if (b.camp?.ph === 'wreck') Mech.drawWreck(ctx, b.camp, mix, now, COLORS[BOSS_ID]);
    Mech.drawMechFront(ctx, b, a, mix, now, Fx.positionOf(myId));
  }
  Fx.drawEffects(ctx, now);
}

// Area 14: the room is Mech William's fight.
const mechOn = () => !!run?.stop?.mech;
// Rods' flood this frame, kept from drawMatch so it can go over the pool.
let floods = null;
// Shade's Snuff this frame, kept so the dark goes over everything.
let snuffs = null;

// His lines during the fight (mech.js sends them), over him, each with its full reading time.
function drawBark(now) {
  const age = now - run.bark.at;
  const life = readMs(run.bark) + LINGER_MS;
  const w = Fx.positionOf(BOSS_ID);
  // Dec 9: through the bay's own camera (it pans and zooms), as drawTalk does; it was laid in world units, so off him once it followed you.
  const z = lastLens?.z ?? 1;
  const at = w && lastLens ? { x: view.l + (w.x - lastLens.l) * z, y: view.t + (w.y - lastLens.t) * z } : w;
  if (age > life) run.bark = null;
  else if (at) Art.drawBubble(ctx, run.bark.text, bossName(), at.x, at.y - 116 * z, view, Math.min(1, age / 120, (life - age) / 240), age);
}

// A foe leaving the mountain, spinning and shrinking, with a glint as he's gone.
function drawFlyer(f, mix, now) {
  const at = flyerAt(f, mix);
  ctx.save();
  ctx.translate(at.x, at.y - 24 * at.size);
  ctx.rotate(at.spin);
  ctx.scale(at.size, at.size);
  stampHero(ctx, { hero: f.h, color: COLORS[f.s ? 1 : f.id], x: 0, y: 24, f: -f.d, vx: 0, ground: false, t: now, gun: 0, alpha: 1 });
  ctx.restore();
  if (at.far < 0.985) return;
  const r = (at.far - 0.985) * 600;
  ctx.fillStyle = '#fff4dc';
  ctx.beginPath();
  for (const [dx, dy] of [[r, 0], [r / 5, r / 5], [0, r], [-r / 5, r / 5], [-r, 0], [-r / 5, -r / 5], [0, -r], [r / 5, -r / 5]]) ctx.lineTo(at.x + dx, at.y + dy);
  ctx.fill();
}

const ROAD_TRAP = { t: 999, g: false };
// A line you can see always gets its full reading time, longer for longer text, before anything replaces it. Then it lingers a moment if nothing is waiting.
const READ_BASE_MS = 1100;
const READ_CHAR_MS = 65;
const LINGER_MS = 900;
const BOX_BEAT_MS = 1500;
const readMs = (line) => READ_BASE_MS + line.text.length * READ_CHAR_MS;

const GREG_OFF_MS = 1800;
const GREG_OFF_RUN = 900;

// Area 10, over the world: Shade's dark at the end of the road, then what the hook would take, so it shows through the dark.
function drawHookOver(road, now) {
  const camp = snaps[snaps.length - 1]?.camp;
  // Area 3: smoke, lamplight, sun shafts, dust, needles and the dark foreground, over everyone.
  if (road.meadow && !Outfit.inShop(road, view)) Art.drawWoodsOver(ctx, road, view, now);
  const band = clubBand();
  if (road.mine && band < 0) Mine.drawMineOver(ctx, road, view, now, snaps[snaps.length - 1]?.camp);
  // Area 1's club: dust in the light, shards, its foreground, a faint vignette.
  if (band >= 0) Crown.drawOver(ctx, road, band, camp?.cb, view, lastLens, now);
  // Area 2's counting house: dust in the lamplight, smoke, the foreground columns, a vignette.
  if (road.bank) Counting.drawOver(ctx, view, lastLens, now);
  // Area 1's hoist tower: snow and moonlight down the hole, smoke, dust in the light.
  if (road.rope) Factory.drawTowerOver(ctx, road.rope, seen, now, camp);
  // Area 1, The Drop: snow falling, powder off the edges, your breath and footprints, the dark foreground.
  if (road.snow) Snow.drawSnowOver(ctx, road, seen, now, me);
  // Area 1's train (Nov 28): its light over the cars and everyone on them, steam, sparks, snow streaming back, the near world rushing by.
  if (road.train) {
    Train.drawTrainOver(ctx, sunkEye(), camp, now);
    // Side by side (Nov 28, later, Adrian's G): the fight's theme from the meeting till a while after they've gone, down to the wind for
    // Kalpe's dark; Kalpe's strikes shake the frame.
    // Dec 6 (Adrian): from their train coming up, the plane's beat instead (dropBeat), low under Harrow's call.
    const m = Side.sideMusic(now);
    if (screen === 'play') {
      setSong(dropBeat ? 'dropride' : m ? 'sides' : playSong());
      setSongLevel(dropBeat ? (run.entrance?.calling?.() ? 0.15 : 1) : m?.level ?? 1);
    }
    const k = Side.sideShake();
    if (k) Fx.addShake(k);
  }
  // Area 13 up to the cage: the Fishery's light, then the drains' near water, light, drips and corners (huntart.js).
  if (road.hunt && sunkEye().l < road.hunt.to) Hunt.drawHuntOver(ctx, road, sunkEye(), camp, now);
  // Area 14: the near water, its light over everyone, the flames, the dark at the edges (drownway.js); Shade's dark goes over it.
  if (road.drown) Drown.drawDrownOver(ctx, road, sunkEye(), now);
  // Area 1's Old Drain: its near water, the cold light over everyone, the snow in the grates' light, the corners (olddrain.js).
  if (road.drain) Drain.drawDrainOver(ctx, road, sunkEye(), now, camp);
  // Area 16: William's factory, its hedges and steam, the light over everyone, his cameras' cones (homeart.js).
  // Dec 5: her hall and stone before it, lit the hall's way (shroud.js).
  if (road.hall !== undefined) Shroud.drawHallOver(ctx, road, sunkEye(), now);
  if (road.store) Store.drawStoreOver(ctx, sunkEye(), camp, now, !!run.entrance);
  if (road.drive) DriveRoad.drawDriveOver(ctx, sunkEye(), camp, stepClock / STEP_MS, now, me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null);
  if (road.factory) {
    Home.drawHomeOver(ctx, road, sunkEye(), camp, now, me ? (([x, y]) => ({ x, y }))(ownPosition(Math.min(1, stepClock / STEP_MS))) : null);
    // Dec 7 (Adrian): the Workbench's grain and vignette on Area 16 too (its lift ride with it), one look from 16 to 18.
    Bench.benchLens(ctx, sunkEye(), now);
  }
  // Area 11: the near water, the light, spores and drips, the dark at the edges (sunkart.js).
  if (road.sunk) {
    const eye = sunkEye();
    const hall = sunkHall(eye, now, true);
    if (sunkClip(eye, hall)) Sunk.drawSunkOver(ctx, road, eye, camp, now);
    if (hall) ctx.restore();
    // The tunnel's dark reaches SEAM_OUT into the cave: drawn while any of it shows, not only the hall (Nov 27, Adrian: it vanished at once).
    if (road.hall && eye.l < HALL_SEAM + SEAM_OUT) drawSeamDark(eye);
  }
  // Area 7, Rootwater: its light over the world and everyone in it, mist, motes, fireflies, drips, the canopy, the near leaves.
  if (road.root && !Outfit.inShop(road, view)) {
    const eye = lastLens ? { l: lastLens.l, t: lastLens.t, w: view.w / lastLens.z, h: view.h / lastLens.z } : view;
    // Dec 12: past its end, what lies in front in the wallow, and the pit's shafts and leaves over it all (Emman's film's first frame).
    drawRootPit(ctx, eye, 'front', now);
    Root.drawRootOver(ctx, road, eye, now, me, camp);
    const k = Root.pitK(eye.l + eye.w / 2);
    if (k > 0.01) {
      ctx.save();
      ctx.translate(RW_PIT_DX, RW_PIT_DY);
      Pit.drawPitOver(ctx, { l: eye.l - RW_PIT_DX, t: eye.t - RW_PIT_DY, w: eye.w, h: eye.h }, now, k);
      ctx.restore();
    }
  }
  // Area 5, Larchfall: its light over the world and everyone in it, the lamps, motes, breath, the near ground, the vignette.
  if (road.larch && !Outfit.inShop(road, view)) {
    Larch.drawLarchOver(ctx, seen, now, me);
    larchFolk(now);
  }
  // Area 5's blacksmith's (Nov 22, later): its light map over the room and everyone in it, then the fire, the lantern, the near dark.
  else if (road.larch && road.shop?.forge) drawForgeOver(ctx, road, view, now);
  // Lantern Row's swordsmith's: its light over the room and everyone in it, the fire, the near dark.
  if (road.town && road.shop?.smithy && Outfit.inShop(road, view)) drawSmithyOver(ctx, road, view, now);
  // Area 13 from the cage on: its light over the world and everyone in it, sleeping dogs, Greg on your boot.
  if (road.clock && seen.l + seen.w > road.clock.from) {
    const cc = snaps[snaps.length - 1]?.camp;
    if (!stationRiding(cc)) drawClockOver(ctx, seen, cc, now);
    if (road.station) drawStationOver(ctx, seen, cc, now);
  }
  // Area 7 (Nov 15): spores in the drowned town, then drips, rats, mist, lamp glow and the drains' foreground.
  if (road.sewer) Art.drawDrainsOver(ctx, road, view, now);
  if (road.town && me && !Outfit.inShop(road, view)) drawTownOver(road, now);
  // Area 20, the Lantern Basin: its light over the world and everyone in it, petals and leaves; the roofs' song; the teases.
  if (road.basin && me && !Outfit.inShop(road, view) && (camp?.dn || seen.l > road.lift.walls[1])) {
    Basin.drawBasinOver(ctx, lastLens ? { l: lastLens.l, t: lastLens.t, w: view.w / lastLens.z, h: view.h / lastLens.z } : seen, now);
    const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
    if (screen === 'play') setSong(ON_ROOFS(x, y) ? 'roofs' : 'lantern', 0, 3);
    run.town ??= { gone: road.teases.map(() => 0) };
    drawTeases(road, now, x, Basin.basinMoon(seen));
  }
  // Area 18: the smoke, over whoever is in it.
  if (road.crossing) drawCrossingOver(ctx, road, camp, now);
  // Area 16: from the bay, past its end wall, it's the summit over the clouds; the town is far below until the lift takes you down.
  if (road.lift && !camp?.dn && !camp?.in) Art.drawSummitOut(ctx, view);
  // Out of the lift, Greg runs on ahead.
  const gregU = road.lift && camp?.dn && run.liftAt ? (now - run.liftAt) / GREG_OFF_MS : 1;
  if (gregU < 1) Fx.drawHound(ctx, road.lift.foot.x + 24 + gregU * GREG_OFF_RUN, road.lift.foot.y, 1, Math.floor(now / 90) % 2, 0, Fx.GREG_SIZE);
  if (road.shade && me) drawShade(road, now);
  // Harry's pet's ring isn't one you swing on.
  if (camp?.ht && me) Fx.drawGrabTag(ctx, road.pet && camp.ht[1] > road.pet.x ? ['foe', ...camp.ht.slice(1)] : camp.ht, grabReady(camp.ht), 'L', now);
  // Area 1's club: the glass to go through, each floor's hatch, the cellar's wall.
  const cb = camp?.cb;
  if (cb && me && camp.ph === 'road') {
    const b = CLUB_BANDS[cb.b];
    if (cb.s === 1 && b.kind === 'foot') Fx.drawGrabTag(ctx, ['glass', b.glass + 4, b.stop - 30], true, 'D', now);
    if (cb.s === 4 && b.hatch !== undefined && Math.abs(me.x - b.hatch) < 600) Fx.drawGrabTag(ctx, ['hatch', b.hatch, (cb.b === 1 ? CLUB_FLOOR - 128 : CLUB_FLOOR) - 40], !!(cb.ht && cb.clear), 'J', now);
    if (cb.s === 4 && b.kind === 'cellar' && !cb.pl && Math.abs(me.x - BLAST_AT) < 700) Fx.drawGrabTag(ctx, ['charge', BLAST_AT + 50, CLUB_FLOOR - 70], !!cb.ac, 'J', now);
  }
  // His locks: marked faint once near, bright at the door (Dec 12, Adrian: the last door's gear lock showed no J till you stood in reach).
  const at = lockAt();
  if (me && !run.lock && camp?.sv && camp.ph === 'road') road.vaults?.forEach((v, i) => !camp.sv.v[i] && Math.abs(me.x - v.x) < 600 && Math.abs(me.y - v.y) < 160 && Fx.drawGrabTag(ctx, ['lock', v.x, v.y - 120], i === at, 'J', now));
  // Area 16: the lift is the way on, so it's marked from the start, faint until you stand in it (Adrian, Nov 13: nobody saw it).
  // Area 9: the foot of his ladder, the same way.
  if (road.lift && camp?.ph === 'road' && !camp.dn && !camp.in) Fx.drawGrabTag(ctx, ['lift', road.lift.x, road.lift.y - 64], !!camp.lv, 'J', now);
  // The outfitter's door: marked once it's near, bright when you stand in it. Inside, its door out and Jen at the counter.
  if (road.shop && camp?.ph === 'road' && me) {
    const key = 'J';
    const spots = Outfit.shopSpots(road);
    if (camp.in) {
      // Area 3's den (`den`) has no counter, and its door is where you come in.
      Fx.drawGrabTag(ctx, ['out', road.shop.den || road.shop.leather || road.shop.forge || road.shop.smithy ? road.shop.inside : spots.door, (road.shop.room.y ?? road.shop.y) - 62], !!camp.sh, key, now);
      if (road.shop.counter) Fx.drawGrabTag(ctx, ['talk', spots.jen, road.shop.y - 74], !!camp.jn, key, now);
      // Area 5: Vador on his stool.
      if (road.shop.smith) Fx.drawGrabTag(ctx, ['forge', road.shop.smith, road.shop.room.y - 70], !!camp.vd, key, now);
      // Lantern Row: the striker's place by the anvil.
      if (road.shop.anvil) Fx.drawGrabTag(ctx, ['strike', road.shop.anvil, road.shop.room.y - 74], !!camp.an, key, now);
    } else if (Math.abs(me.x - road.shop.x) < 520) Fx.drawGrabTag(ctx, ['door', road.shop.x, road.shop.y - (road.shop.tagUp ?? 62)], !!camp.sh, key, now);
  }
  // Area 5: the village board, marked once it's near.
  if (road.notice && camp?.ph === 'road' && me && !camp.in && Math.abs(me.x - road.notice.x) < 420) Fx.drawGrabTag(ctx, ['read', road.notice.x, road.notice.y - 92], !!camp.nb, 'J', now);
  // Area 11: the old smith, marked once he's near; the hole, only once you're up beside it (it stays hidden from the floor below).
  const sk = road.sunk;
  if (sk && camp?.ph === 'road' && me) {
    if (sk.smith && Math.abs(me.x - sk.smith.x) < 420) Fx.drawGrabTag(ctx, ['forge', sk.smith.x, sk.smith.y - 84], !!camp.vd, 'J', now);
    if (sk.hole && Math.abs(me.x - sk.hole.x) < 160 && me.y < sk.hole.y + 100) Fx.drawGrabTag(ctx, ['door', sk.hole.x, sk.hole.y - 84], !!camp.ho, 'J', now);
  }
}

// What the camera shows (a phone's zoom included), for Area 11's layers.
// Area 11 (Nov 27, Adrian): Bourbon's hall at its left end on Area 9's flat floor, drawn as his fight's end drew it (mosshall.js,
// lastplate.js), up to the gate's dark (sunkmap.js HALL_SEAM), where the road's own art takes over under a band of dark. over: the roof
// and light, not the hall itself. Whether the hall is on screen. While it is, mossart.js keeps both its pictures and the road's cached
// (`keepMoss`): each side's eviction threw out the other's every frame, and everything rebaked (Nov 27: 1.3 fps).
function sunkHall(eye, now, over) {
  const road = run.road;
  if (!road.hall || eye.l >= HALL_SEAM) {
    // Until the first flag a fall puts you back in the hall, so its pictures stay baked (Nov 27: each such respawn rebaked them all in
    // one frame, a half-second freeze).
    if (road.hall) keepMoss(snaps[snaps.length - 1]?.camp?.at >= 0 ? null : HALL_KEEP);
    return false;
  }
  // Both ways: the hall's own draw would otherwise throw out the road's floors by the gate, and they rebaked every frame (Nov 27).
  keepMoss([HALL_KEEP, [eye.l, eye.l + eye.w]]);
  const he = { l: eye.l - HALL_AT, t: eye.t, w: eye.w, h: eye.h };
  const vx = he.l + he.w / 2;
  const lamps = Hall.ribLamps(vx, now);
  ctx.save();
  ctx.beginPath();
  ctx.rect(eye.l - 20, eye.t - 20, HALL_SEAM - eye.l + 20, eye.h + 40);
  ctx.clip();
  ctx.translate(HALL_AT, 0);
  if (over) Hall.drawHallOver(ctx, he, now, Hall.FLAT, lamps, HALL_SEAM - HALL_AT + 20);
  else {
    Hall.drawHallBack(ctx, he, now, Hall.hideFlat);
    Hall.drawLampCores(ctx, lamps);
    drawHallExit(ctx, vx, now);
  }
  ctx.restore();
  return true;
}
const HALL_KEEP = [Hall.HALL_DX - 300, Hall.HALL_DX + 1800];
// With the hall on screen, the road's own art right of the seam only (the caller restores); whether any of it shows.
function sunkClip(eye, hall) {
  if (!hall) return true;
  ctx.save();
  ctx.beginPath();
  ctx.rect(HALL_SEAM, eye.t - 20, Math.max(0, eye.l + eye.w - HALL_SEAM + 20), eye.h + 40);
  ctx.clip();
  return eye.l + eye.w > HALL_SEAM - 20;
}
// The gate's dark over the seam: the two pictures meet where nothing shows.
let seamDark = null;
function drawSeamDark(eye) {
  if (!seamDark) {
    seamDark = document.createElement('canvas');
    seamDark.width = 64;
    seamDark.height = 1;
    const g = seamDark.getContext('2d');
    const f = g.createLinearGradient(0, 0, 64, 0);
    // Short on the hall's side (its gate is dark already), long on the cave's: the tunnel's dark spilling out and thinning.
    const k = SEAM_IN / (SEAM_IN + SEAM_OUT);
    for (const [at, a] of [[0, 0], [k * 0.6, 0.8], [k, 1], [k + (1 - k) * 0.15, 0.96], [k + (1 - k) * 0.45, 0.6], [k + (1 - k) * 0.75, 0.22], [1, 0]]) f.addColorStop(at, `rgba(2,4,4,${a})`);
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 1);
  }
  ctx.drawImage(seamDark, HALL_SEAM - SEAM_IN, eye.t - 20, SEAM_IN + SEAM_OUT, eye.h + 40);
}
const SEAM_IN = 70;
const SEAM_OUT = 420;
const sunkEye = () => (lastLens ? { l: lastLens.l, t: lastLens.t, w: view.w / lastLens.z, h: view.h / lastLens.z } : seen);

// Area 15: Kalpe and Mae on the roofs (Adrian, Nov 7: mysterious, never named, and they keep away from you). Only drawn: all the room does is
// make the masked men stop and look. decoy: his shape on a far roof, gone in smoke as you near it. brolly: her umbrella planted ahead, gone the
// same way. moon: a shape crossing it, once. My calls, all of it.
const MOON_CROSS_MS = 2600;
// Area 5, Larchfall's people (larchfolk.js): a new run wakes the village again; they learn where you are; Pip's words in a bubble.
// Nov 22 (Adrian): the lament ('larch', the road's song) out of the tunnel, the tavern's march only near the tavern (larchmap.js; moved the
// same day up onto Ken's Rise, x 7265-7635 since Dec 9). Mine: where it starts and stops, and the dip to silence over 220 px either side of each edge
// so the swap is never heard.
const TAVERN_SONG = [6900, 8000];
function larchFolk(now) {
  if (!run.lfFolk) {
    run.lfFolk = true;
    LarchFolk.resetLarchFolk();
  }
  if (screen === 'play' && me) {
    const [a, b] = TAVERN_SONG;
    setSong(me.x > a && me.x < b ? 'tavern' : 'larch');
    setSongLevel(Math.min(1, Math.abs(me.x - a) / 220, Math.abs(me.x - b) / 220));
  }
  LarchFolk.larchYou(me);
  const say = LarchFolk.larchLine();
  if (say) {
    const age = now - say.at;
    const life = Math.max(1600, 900 + say.text.length * 62);
    if (age < life && !params.has('empty')) Art.drawBubble(ctx, say.text, say.who, say.x, say.y, view, Math.min(1, age / 120, (life - age) / 240), age);
  }
}
// The names over Tora's gallery (Dec 17, Adrian): read as the road starts and after each round. A round goes up first; a better place than
// before is called out.
const myPlace = (rows) => rows?.find((r) => r.me)?.place ?? Infinity;
let galleryRows = null;
async function galleryNames(score = 0) {
  try {
    if (score) await galleryShot(score);
    const rows = await galleryBoard();
    if (score && myPlace(rows) < myPlace(galleryRows) && screen === 'play') showBanner(`No. ${myPlace(rows)} on the list`, 'call', false, 1800);
    // No answer (offline): what was up stays up.
    if (rows) galleryRows = rows;
  } catch {
    // The road plays on without the list.
  }
  Fest.setGalleryNames(galleryRows);
}
function drawTownOver(road, now) {
  const [x] = ownPosition(Math.min(1, stepClock / STEP_MS));
  // A new run of the road: the town's shutters back up, its cats and pigeons home.
  if (!run.town) {
    Town.resetTown(road);
    if (road.fest) galleryNames();
  }
  run.town ??= { gone: road.teases.map(() => 0) };
  // The festival (Dec 16, festart.js): the gallery's targets and board; under the night's light.
  if (road.fest) Fest.drawFestival(ctx, road, seen, snaps[snaps.length - 1]?.camp, now);
  Town.drawTownFront(ctx, road, seen, now);
  // What gives light, over the night's light map (as the stair's lanterns): the roof cords.
  if (road.fest) Fest.drawFestLight(ctx, road, seen, snaps[snaps.length - 1]?.camp, now);
  // The town and the stair walk to its own song (Nov 8, Adrian asked for a Japanese one); the roofs get the same song driven by drums.
  if (screen === 'play') setSong(x >= road.town.roofs && x < road.town.stair ? 'roofs' : 'lantern', 0, 3);
  drawTeases(road, now, x, Art.townMoon(view));
}
// Kalpe and Mae glimpsed on the roofs (Area 15's old town, Area 20's basin since Dec 7). `moon`: where the sky's moon is.
function drawTeases(road, now, x, moon) {
  const t = run.town;
  road.teases.forEach((e, i) => {
    if (e.still || x < (e.show ?? e.x)) return;
    if (e.k === 'moon') {
      t.gone[i] ||= now;
      const u = (now - t.gone[i]) / MOON_CROSS_MS;
      if (u >= 1) return;
      const m = moon;
      Art.drawTownShadow(ctx, MAE, m.x - m.r * 1.8 + u * m.r * 3.6, m.y + 16 - Math.sin(u * Math.PI) * 12, 1, 1, 0.62);
      return;
    }
    if (t.gone[i]) return;
    if (x >= e.x) {
      t.gone[i] = now;
      Fx.trigger({ k: 'vanish', x: e.at.x, y: e.at.y - 18, ...(road.town && { town: 1, petal: e.k === 'brolly' ? 1 : 0 }) });
      return;
    }
    // A breath of moonlight behind each, so the shape reads against the night (Dec 11; Dec 17 one soft glow, it was three rings).
    if (road.town && (e.k === 'decoy' || e.k === 'brolly')) glow(ctx, '150,170,210', e.at.x, e.at.y - 30, 80, 0.16);
    if (e.k === 'decoy') Art.drawTownShadow(ctx, NINJA, e.at.x, e.at.y, -1, 1);
    else if (e.k === 'brolly') {
      stampSprite(ctx, brollySprite('#2a2622', true), e.at.x, e.at.y);
      // Petals off its rim, drifting down.
      ctx.fillStyle = 'rgba(242,196,204,.85)';
      for (let k = 0; k < 6; k++) {
        const u = (now / 2600 + k / 6) % 1;
        ctx.fillRect(e.at.x - 30 + k * 11 + Math.sin(now * 0.002 + k) * 8, e.at.y - 60 + u * 70, 3, 2);
      }
    }
  });
}

// Shade ghosting you (Adrian, Nov 7). Only drawn: the room knows nothing of it. She shows at the edge of your light and is gone in smoke when you come
// close; the one behind you goes the moment you turn round. Lanterns ahead go out as you reach them, and pale eyes watch from the walls.
const GHOST_NEAR = 230;
const EYES_NEAR = 260;
const EYES_FAR = 900;
const SNUFF_AT = 170;
function drawShade(road, now) {
  const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
  // ghosts: 0 not yet, 1 there, 2 gone.
  const sh = (run.shade ??= { ghosts: road.ghosts.map(() => 0), since: road.ghosts.map(() => 0), out: road.snuff.map(() => 0) });
  const there = [];
  const at = (z, fn) => (road.drown ? onPlane(ctx, view.l + view.w / 2, z, fn) : fn());
  road.ghosts.forEach((gh, i) => {
    if (sh.ghosts[i] === 0 && x >= gh.show) {
      sh.ghosts[i] = 1;
      sh.since[i] = now;
      // Footsteps behind you, then nothing.
      if (gh.behind) {
        play('step');
        setTimeout(() => play('step'), 280);
      }
    }
    if (sh.ghosts[i] !== 1) return;
    const gone = gh.behind ? me.f < 0 || x - gh.x > 700 || now - sh.since[i] > 4500 : Math.abs(x - gh.x) < GHOST_NEAR || x > gh.x;
    if (gone) {
      sh.ghosts[i] = 2;
      Fx.trigger({ k: 'vanish', x: gh.x, y: gh.y - 18 });
      return;
    }
    const f = Math.sign(x - gh.x) || -1;
    stampHero(ctx, { hero: SHADE, color: COLORS[1], x: gh.x, y: gh.y, f, vx: 0, ground: true, t: now, gun: 0, alpha: 0.55 });
    there.push([gh.x, gh.y, f]);
  });
  road.snuff.forEach((l, i) => {
    if (!sh.out[i] && x > l.x - SNUFF_AT) {
      sh.out[i] = 1;
      Fx.trigger({ k: 'snuff', x: l.x + 12, y: l.y - 90 });
    }
  });
  const dark = Math.min(1, Math.max(0, (x - road.shade.from) / (road.shade.to - road.shade.from)));
  Art.drawShadeDark(ctx, view, x, y - 24, dark, now);
  // Through the dark: lanterns still burning ahead, her eyes, and the eyes on the walls, blinking now and then.
  // The posts themselves stand behind everyone (drownway.js drawDrownBack); only a lit lantern's flame comes through the dark.
  road.snuff.forEach((l, i) => !sh.out[i] && Math.abs(l.x - x) < view.w && Drown.snuffLight(ctx, view.l + view.w / 2, l.x, l.y, now));
  // Area 14's end: the Veiled Gate's candles through the dark, its stone faint by their light until yours reaches it, her mask's eyes.
  if (road.drown && gate14) {
    const k = Math.min(1, Math.max(0, (Math.hypot(x - gate14.x, y - gate14.foot) - 160) / 240)) * 0.38 * dark;
    if (k > 0.01) {
      ctx.globalAlpha = k;
      stampSprite(ctx, Drown.gateArt(), gate14.x, gate14.foot);
      ctx.globalAlpha = 1;
    }
    Shroud.drawGateGlow(ctx, gate14, [{ x, y }], now);
  }
  for (const [gx, gy, f] of there) Art.drawEyes(ctx, gx, gy - 52, 1, f);
  road.eyes.forEach((e, i) => {
    const far = Math.abs(e.x - x);
    if (far < EYES_NEAR || far > EYES_FAR || x < road.shade.from) return;
    const blink = (now + i * 977) % 2600 < 150 ? 0.15 : 1;
    at(70, () => Art.drawEyes(ctx, e.x, e.y, blink * Math.min(1, (far - EYES_NEAR) / 120)));
  });
}

// The dev name (PARCORE): a mouse click on a road teleports you to that point. lastLens: the camera's zoom on the last frame, if any.
let lastLens = null;
canvas.addEventListener('pointerdown', (e) => {
  // Area 13's cage film is the road's entrance the whole way; the room only takes the click while you walk.
  if (e.pointerType !== 'mouse' || e.button !== 0 || !isDev(save) || !run?.road || screen !== 'play' || (run.entrance && !run.road.capture)) return;
  const r = canvas.getBoundingClientRect();
  const sx = (e.clientX - r.left) / scale;
  const sy = (e.clientY - r.top) / scale;
  const at = lastLens ? [lastLens.l + sx / lastLens.z, lastLens.t + sy / lastLens.z] : [view.l + sx, view.t + sy];
  // A click past the first half's end (Area 1's bridge block) starts the second half, whose goal plays the climb; click again to be there.
  // Past the goal (the bridge), not blocks[0]: since Nov 28 that's the depot's left wall, so every click started the run.
  if (run.road.brute && run.road.then && at[0] > run.road.goal.x + 70) return startStop(run.i, 1);
  // Area 14: past its last hill is Shade's half, the canal's other side.
  if (run.road.pet && at[0] > run.road.pet.x + 300) return startStop(run.i, 'shore');
  ws.send(JSON.stringify({ tp: at.map(Math.round) }));
});

// Area 16: inside the outfitter the camera is in close and follows you.
// Area 3's fight (Adrian, Nov 17): zoomed in on the one floor, THE CROWN and the table in the middle; the cistern's far side out of frame.
// Later the same day (Adrian: zoom out a bit): 920 wide, the whole floor (240-790) and a little of both gaps.
const SPEAK_FRAME = { x: 515, y: 330, w: 920 };
const speakCam = () => (!run?.road && currentMap === SPEAK_MAP && arena ? { x: SPEAK_FRAME.x, y: SPEAK_FRAME.y, z: Math.max(1, view.w / SPEAK_FRAME.w) } : null);
const shopCam = () => (run?.road && me && Outfit.inShop(run.road, view) ? (run.road.shop.leather ? leatherCam(run.road) : run.road.shop.forge ? forgeCam(run.road) : run.road.shop.smithy ? smithyCam(run.road) : Outfit.shopCam(run.road, view, ownPosition(Math.min(1, stepClock / STEP_MS))[0])) : null);
// Area 5's leather shop (an interior: the bars on, CLAUDE.md): held still on the whole room, floor to ceiling between the bars.
const leatherCam = (road) => ({ x: road.shop.room.x + road.shop.room.w / 2, y: (road.shop.room.y ?? road.shop.y) - LEATHER_ROOM.ceil / 2 + 4, z: LEATHER_ZOOM });
// Area 5's blacksmith's (Nov 22), the same way.
// Lantern Row's swordsmith (Dec 11): his panel's name and lines, and the free level a clean blade earns (`SMITH_FREE` in the save's
// `opened`). A level bought free costs nothing: forge() is handed its price first.
const SMITH_FREE = 'smith20free';
const IKKAN_PANEL = { title: `${MASTER}’s Forge`, lines: { hello: 'Lay it on the anvil. Let me see it.', max: 'That one is finished. Leave it be.', poor: 'Steel is not free. Bring coin.' } };
function smithBuy(hero, free) {
  const next = forge(free ? { ...save, coins: save.coins + (forgeCost(save, hero) ?? 0) } : save, hero);
  if (next) {
    save = next;
    storeSave(save);
  }
  return next;
}
const forgeCam = (road) => ({ x: road.shop.room.x + road.shop.room.w / 2, y: road.shop.room.y - FORGE_CEIL / 2 + 4, z: FORGE_ZOOM });

function drawRoadWorld(road, now) {
  const last = snaps[snaps.length - 1];
  // Area 15's crowd reacts to you, Greg and shots: it's only drawn, so the client tells it what's there.
  if (road.town && me && last) {
    const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
    const greg = last.dg?.find((d) => d.o === me.id);
    // Lantern Row's gallery (Dec 16): nobody ducks at shots fired at its targets.
    Town.townSees(x, y, me.ds > 0, greg ? greg.x : null, last.camp?.fv?.g[4] ? [] : last.u ?? []);
  }
  // Area 16: inside the outfitter the room is the whole picture.
  if (Outfit.inShop(road, view)) {
    // Area 3: inside the lodge, a den in the dark (den.js).
    if (road.shop.den || road.shop.leather) return drawDenRoom(ctx, road, view, now, quality, last?.camp);
    // Area 5: the blacksmith's, Vador on his stool (forge.js).
    if (road.shop.forge) return drawForgeRoom(ctx, road, view, now, quality, !!last?.camp?.vd, me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null);
    // Lantern Row: the swordsmith's (smithy.js).
    if (road.shop.smithy) return drawSmithyRoom(ctx, road, view, now, quality, last?.camp, me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null);
    Outfit.drawShopRoom(ctx, road, view, now, me ? ownPosition(Math.min(1, stepClock / STEP_MS))[0] : 0, quality);
    return;
  }
  // Area 1's tower (Nov 28): up the building the far night stays where it was on the screen (it's far off), as the opening film draws it
  // (drop.js), so play picks up its last frame; the hotel's back keeps the night still, as before.
  // Dec 5: a film that pans far along the road (depotcall.js `pans`) slides the night from its own lens, or the pan runs off its edge.
  let panL = road === DROP_ROAD && run?.entrance?.pans && lastLens ? lastLens.l : null;
  // Out by the hotel the lens sees past the picture's right end (it's only as long as play's camera goes): there it slides no further.
  if (panL !== null && arena?.wide) {
    const right = lastLens.l + view.w / lastLens.z;
    const end = (L) => L - Art.SHAKE_ROOM - (L + Art.ROAD_LEFT) * Art.ROAD_DRIFT + arena.wide;
    if (end(panL) < right) panL = (right - arena.wide + Art.SHAKE_ROOM + Art.ROAD_LEFT * Art.ROAD_DRIFT) / (1 - Art.ROAD_DRIFT);
  }
  // Pulled back past 1, the picture (a screen tall) sits on the lens's bottom edge and the high sky fills over it.
  const panT = panL !== null ? Math.max(Math.min(view.t, lastLens.t), lastLens.t + view.h / lastLens.z - view.h) : null;
  const back = panL !== null ? { ...view, l: panL, t: panT } : road === DROP_ROAD && seen.t < view.t ? { ...view, t: seen.t } : view;
  // Area 1's club: the floor you're on, baked at the zoom, instead of the road's backdrop.
  const band = clubBand();
  if (band >= 0) Crown.drawBack(ctx, band, last?.camp?.cb, lastLens, view, quality);
  // Area 2's counting house (counting.js): the room baked at the zoom.
  else if (road.bank) Counting.drawBack(ctx, lastLens, view, quality);
  // Area 5, Larchfall: its own sky and ranges at their depths, which climb with the camera (larchfall.js).
  else if (road.larch) {
    Art.drawRoadBack(ctx, arena, view, road);
    Larch.drawLarchBack(ctx, seen, now, true);
  }
  // Area 20, the Lantern Basin (Dec 7): its night, the town at its depths, the floors in 2.5D (basin.js). Down the lift only: in the
  // bay the summit shows past its end wall, as before.
  else if (road.basin) {
    Art.drawRoadBack(ctx, arena, view, road);
    if (last?.camp?.dn || seen.l > road.lift.walls[1]) Basin.drawBasinBack(ctx, road, seen, now);
  }
  // Area 7, Rootwater: its own sky and parallax layers (rootwater.js).
  else if (road.root) {
    Art.drawRoadBack(ctx, arena, view, road);
    Root.drawRootBack(ctx, seen, now, true);
  }
  // Area 9 (Nov 25): the Kill Pit's own picture under Rootwater's back, Bourbon's stair, the land past the pit
  // (killpit.js, watcher.js). What the camera shows, as the film's camera can look past the road's view.
  else if (road.pit) {
    Art.drawRoadBack(ctx, arena, view, road);
    const eye = lastLens ? { l: lastLens.l, t: lastLens.t, w: view.w / lastLens.z, h: view.h / lastLens.z } : seen;
    Pit.drawPitRoad(ctx, road, eye, view, quality, now);
  } else if (road.hunt && seen.l < road.hunt.to) {
    // Area 13 up to the cage (Nov 29): Rods' Fishery, the brick drains, the pump hall (huntart.js).
    Art.drawRoadBack(ctx, arena, view, road);
    Hunt.drawHuntBack(ctx, road, seen, last?.camp, now, Math.min(1, stepClock / STEP_MS));
  } else if (road.drain) {
    // Dec 14: the HUD fades out on the shaft's landing (Area 13's `hud-out`), so the ladder film doesn't drop it in one frame.
    if (me && screen === 'play') document.body.classList.toggle('hud-out', me.y < 300 && me.x < 110);
    // Area 1's Old Drain (Dec 11): the sewer played, cold, Area 14's water (olddrain.js).
    Art.drawRoadBack(ctx, arena, view, road);
    // Zoomed in (the entry tunnel), its depth is seen from the lens's middle, as the walk in's film sees it, so the hand-off doesn't shift.
    const eye = lastLens ? { l: lastLens.l - 60, t: lastLens.t - 60, w: view.w / lastLens.z + 120, h: view.h / lastLens.z + 120 } : seen;
    // Where you are, for its closed front over the tunnel (Dec 12, later: like the train's cars).
    Drain.setDrainYou(...(me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [null]));
    Drain.drawDrainBack(ctx, road, eye, now, last?.camp);
  } else if (road.drown) {
    // Area 14 (Nov 29): Rods' brick drains, then Shade's black stone (drownway.js).
    Art.drawRoadBack(ctx, arena, view, road);
    Drown.drawDrownBack(ctx, road, seen, now);
    if (road.pet) drawAsleep(ctx, seen, now);
    // Her stretch: the Shroud Hall's cloth, parted by whoever walks through (Dec 1, Adrian; places mine, clear of flags and posts).
    const who = (snaps[snaps.length - 1]?.p ?? []).filter((p) => p.lives > 0 && p.hero !== null).map((p) => Fx.positionOf(p.id) || p);
    if (road.swept) Shroud.drawShrouds(ctx, DROWN_SHROUDS, seen, who, now);
    if (road.swept) {
      // Its end: the Veiled Gate's shroud (Dec 1, the same gate you step out of in her fight).
      gate14 ??= Shroud.gateCloth('drown', road.goal.x, road.goal.y);
      Shroud.drawGateCloth(ctx, gate14, who, now);
    }
  } else if (road.sunk) {
    // Area 11 and its hidden cave (Nov 27, mockup): the cave or the drains, the water, the floors and what moves on them (sunkart.js).
    Art.drawRoadBack(ctx, arena, view, road);
    const [x, y] = me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [0, 0];
    const eye = sunkEye();
    const hall = sunkHall(eye, now, false);
    if (sunkClip(eye, hall)) Sunk.drawSunkBack(ctx, road, eye, last?.camp, now, me ? { x, y } : null);
    if (hall) ctx.restore();
    // The hidden cave past the water (Nov 27, mockup): its roofs, the crack, the falling and rolling stones (hiddenart.js).
    if (road.sunk.hidden) drawHiddenLive(ctx, sunkEye(), last?.camp, now);
  } else if (road.factory) {
    // Area 16 (Nov 29): William's factory under the mountain, past Shade's cave (homeart.js). Dec 5: her Shroud Hall first, then her
    // stone to his vault door (shroud.js).
    Art.drawRoadBack(ctx, arena, back, road);
    if (road.hall !== undefined) Shroud.drawHallRoad(ctx, road, seen, (snaps[snaps.length - 1]?.p ?? []).filter((p) => p.lives > 0 && p.hero !== null).map((p) => Fx.positionOf(p.id) || p), now);
    Home.drawHomeBack(ctx, road, seen, last?.camp, now, me ? (([x, y]) => ({ x, y }))(ownPosition(Math.min(1, stepClock / STEP_MS))) : null);
    if (screen === 'play') listenHome(seen, last?.camp, now);
  } else if (road.store) {
    // Area 18 (Dec 7): the Workbench and its store bay, the trolley (with you while you hold it), the vent's grille (storeroom.js).
    Art.drawRoadBack(ctx, arena, back, road);
    Store.drawWorks(ctx, seen, quality, now);
    Store.drawStoreLive(ctx, last?.camp, me?.ct > 0 ? ownPosition(Math.min(1, stepClock / STEP_MS))[0] : null, quality);
  } else if (road.drive) {
    // Its Drive Room (Dec 8, route B): the room, its chute and machines on the room's clock (driveroad.js).
    Art.drawRoadBack(ctx, arena, back, road);
    DriveRoad.drawDriveRoad(ctx, seen, last?.camp, quality, stepClock / STEP_MS, me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null, me?.f ?? 1);
  } else if (arena) Art.drawRoadBack(ctx, arena, back, road);
  // Over its top, the sky's top row carried on up.
  // Area 1 (Nov 27, the camera rises up the hotel's back): its night sky's top colour with stars of its own; its top row stretched up
  // turned each star in it into a streak. Lantern Row the same (Dec 11: streaks hung from the sky's top over the roofs).
  if (band < 0 && arena && (road.snow || road.town) && seen.t < back.t) drawHighSky((panL !== null ? lastLens.l : view.l) - 100, seen.t - 10, (panL !== null ? view.w / lastLens.z : view.w) + 200, back.t - Art.SHAKE_ROOM - seen.t + 11);
  else if (band < 0 && arena && !road.bank && !road.larch && !road.basin && !road.root && !road.pit && !road.sunk && !road.drown && !road.drain && !road.factory && !road.store && !road.drive && !(road.hunt && seen.l < road.hunt.to) && seen.t < back.t) ctx.drawImage(arena, 0, 0, arena.width, 1, view.l - 100, seen.t - 10, view.w + 200, back.t - Art.SHAKE_ROOM - seen.t + 11);

  // Area 13 from the cage on (Nov 29): its mountain and water hall over the baked backdrop (clockart.js).
  if (road.clock && seen.l + seen.w > road.clock.from) {
    const cc = snaps[snaps.length - 1]?.camp;
    // Dec 1: the station past the workshop's door (station.js); on the train only the tunnel shows.
    if (!stationRiding(cc)) drawClockBack(ctx, seen, now);
    if (road.station) drawStationBack(ctx, seen, cc, now);
  }

  // Area 7: where you are, for what reacts to you (the rope bridge's give, ripples, traps' glint, the jaws on your boot).
  if (road.root) {
    const [x, y] = me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [0, 0];
    Root.rootYou(me ? { x, y, g: me.g } : null);
    // Dec 12: on the Kill Pit's lip The Pit comes in over Rootwater's song (Emman's film carries it on); back off it, Rootwater again.
    if (me && screen === 'play') {
      const want = x > RW_PIT_SEAM + 60 ? 'pitstalk' : x < RW_PIT_SEAM - 200 ? 'rootwater' : songNow();
      if (want !== songNow() && (want === 'pitstalk' || songNow() === 'pitstalk')) setSong(want, 0, 3);
    }
    // Dec 12: the HUD fades out over your last steps to the goal on the lip (Area 13's `hud-out`), so the black doesn't drop it in one frame.
    if (me && screen === 'play') {
      const g0 = run.road.goal;
      const near = x > g0.x - 170 && Math.abs(y - g0.y) < 60;
      if (near !== document.body.classList.contains('hud-out')) document.body.classList.toggle('hud-out', near);
    }
    // The pit's pictures baked at the road's start, one a frame under its Loading hold (about a second cold: mid-walk it froze you).
    if (me) warmRootPit();
  }
  // Area 1's train: where you and everyone are, for the saloon's glass and doors (train.js).
  if (road.train) Train.trainSees(me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null, last?.p ?? []);
  Art.drawRoad(ctx, road, seen, last?.camp, last?.k ?? 0, Math.min(1, stepClock / STEP_MS), now);
  // Area 16: the storeys over his doors, and his rock at Shade's side (homeart.js).
  if (road.factory) Home.drawHomeLids(ctx, road, seen.l - 60, seen.l + seen.w + 60);
  if (band >= 0) Crown.drawLive(ctx, road, band, last?.camp?.cb, last, now, Math.min(1, stepClock / STEP_MS));
  if (road.bank) Counting.drawLive(ctx, last?.camp, view, now);
  // Area 1's rope, behind you, so your hand is over it.
  if (road.rope) Factory.drawRope(ctx, road.rope, last?.camp?.hw, me && me.lives > 0 ? ownPosition(Math.min(1, stepClock / STEP_MS)) : null, me?.f ?? 1, now);
  for (const c of road.traps) if (c.x > view.l - 60 && c.x < view.l + view.w + 60) Fx.drawTrap(ctx, ROAD_TRAP, c.x, c.y, false, now);
  // Area 1 (Nov 29, later, Adrian): Big Juno on the far rock going through his crate as you come up, till his film takes him.
  if (road.brute && !run?.entrance && Math.abs(BRUTE_DX + BRUTE_FIGHT.start.boss[0] - view.l - view.w / 2) < view.w) drawSearching(ctx, BRUTE_DX + BRUTE_FIGHT.start.boss[0], BRUTE_FIGHT.start.boss[1], COLORS[BOSS_ID], now);
}

// Area 9's land past the pit (mosslife.js), with where you are and how many shots you've fired, for what notices you.
let mossShots = 0;
const mossSeen = new Set();
function drawMossLand(g, road, eye, now) {
  const last = snaps[snaps.length - 1];
  for (const u of last?.u ?? []) if (u.o === myId && !mossSeen.has(u.id)) {
    mossSeen.add(u.id);
    mossShots++;
  }
  if (mossSeen.size > 400) mossSeen.clear();
  const [x, y] = me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [0, 0];
  Moss.drawMoss(g, road, eye, last?.camp, now, me ? { x, y, g: me.g, vx: me.vx, ds: me.ds > 0, label: run?.entrance || autoRun ? '' : nameOf(myId) } : null, mossShots);
  // Walking up to the lookout, the stretch its film swings over is baked ahead, a little at a time, so the film never waits on a bake.
  if (me && !run.calledMoss && x > 3600 && x < 4700) Moss.warmFilm(g, eye, last?.camp, now, false);
  // In the last hall, Bourbon's entrance and his arena are baked ahead the same way, so the trap's frame doesn't freeze (mossrise.js).
  if (me && x > 10200) warmRise(quality, last?.camp, now);
}

// Area 7's lip: how far the black is on at road x (none till 40 past the flag, 0.85 at the goal).
const rootFade = (x) => 0.85 * Math.max(0, Math.min(1, (x - (RW_PIT_FLAG[0] + 40)) / (run.road.goal.x - RW_PIT_FLAG[0] - 40)));
// Area 7's end (Dec 12, Adrian: "i walk to [Emman] and cutscene triggers, smoothly"): past rootmap.js PIT_SEAM the Kill Pit's own picture
// in its numbers, as Emman's film and fight draw it (killpit.js `drawPitRoad`, without its sky: Rootwater's back eases into the pit's,
// rootwater.js `drawRootBack`), the film's west stretch over it, and the wallow as it lies (perch.js `idle`), so the film's first frame
// changes nothing. 'back' from art.js (after Rootwater's world, before its floors), 'front' over everyone.
let rootWallow = null;
const WALLOW_LAND = { land: [] };
function drawRootPit(g, eye, layer, now) {
  if (eye.l + eye.w < RW_PIT_SEAM - RW_PIT_FADE) return;
  rootWallow ??= perchEntrance(STOPS.find((s) => s.kind === 'fight' && s.hero === POACHER), -1, -2, null, null, '');
  const e = { l: eye.l - RW_PIT_DX, t: eye.t - RW_PIT_DY, w: eye.w, h: eye.h };
  g.save();
  g.translate(RW_PIT_DX, RW_PIT_DY);
  if (layer === 'back') {
    Pit.drawPitRoad(g, WALLOW_LAND, e, view, quality, now, false);
    const w = Pit.bakePitWest(isTouch ? 1 : 1.6);
    if (e.l < Pit.WEST_END) g.drawImage(w.c, w.l, w.t, w.w, w.h);
  }
  rootWallow.idle(g, now, e.l, e.l + e.w, layer);
  g.restore();
}
Art.hooks.rootPit = (g, eye, now) => drawRootPit(g, eye, 'back', now);
// Baked at the road's start, one a frame: the film's west stretch and tree, the pit's road picture (keyed on the view and the quality).
let rootPitWarm = null;
function warmRootPit() {
  const key = `${Math.round(view.w)},${Math.round(view.h)},${quality}`;
  if (rootPitWarm?.key !== key) rootPitWarm = { key, list: [() => Pit.bakePitWest(isTouch ? 1 : 1.6), () => Pit.bakeTree(isTouch ? 1 : 1.6), () => Pit.warmPitRoad(view, quality)] };
  const b = rootPitWarm.list.shift()?.();
  // The GPU paints a bake only when it's first drawn: one faint pixel of it now, under the hold, not 500 ms of stall mid-walk (Dec 12).
  if (b?.c) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.02;
    ctx.drawImage(b.c, 0, 0, 1, 1, 0, 0, 1, 1);
    ctx.restore();
  }
}

// Area 1's truck depot (Nov 28): the cat on the big crate bolts when you come near, and one of the card players hears it (depot.js).
// The tower's plane pass and glint (girders.js) went with the tower.
// The Way Down (Nov 30): Larchfall's card and corner name once you reach the shelf at the mountain's foot.
function wayBeat(road) {
  if (!run.titleAfter || !me || me.x < road.way.END) return;
  run.titleAfter = false;
  showAreaTitle(run.stop.area, road.name);
  $('area-tag').textContent = `Area ${run.stop.area} · ${road.name}`;
}
function depotBeat(road, now) {
  if (road !== DROP_ROAD || !me) return;
  const d = road.snow.depot;
  // Dec 5 (Adrian): landing on the hut's roof, you call Harrow and the camera goes to the hotel (depotcall.js), once a run.
  if (!run.hutCall && !run.entrance && me.g && me.y === d.hut.top && me.x > d.hut.x && me.x < d.hut.x + d.hut.w) {
    run.hutCall = true;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    run.entrance = createDepotCall(myId, youName(), road);
    document.body.classList.add('cinema', 'escape');
    return;
  }
  if (run.cat) return;
  if (me.x < d.near || me.x > d.hut.x + d.hut.w) return;
  run.cat = true;
  Snow.startleCat(now);
  run.queue.push(...road.catLines);
}
// Area 1's tower (Nov 28): the camera rises with you up the building (the roof is 550 over the ground) and holds as everywhere (holdY);
// down on the snow it sits where the road's always did. drop.js ends its landing on the same frame (`SITE_HIGH`, `siteTop`).
function siteCam() {
  if (run?.road !== DROP_ROAD || !me) return null;
  const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
  const z = isTouch && !handoff ? PHONE_ZOOM : 1;
  const cy = holdY('siteY', y, z, { high: Girders.SITE_HIGH });
  return { x: z > 1 ? (x + view.l + view.w / 2) / 2 : view.l + view.w / 2, y: cy, z, high: Girders.SITE_HIGH, up: true };
}

// Area 1's tower: a man who fell a storey onto the ground floor, lying where he landed, head away from where he faced.
function drawDowned([x, y, f]) {
  const d = -(f || 1);
  ctx.save();
  ctx.translate(x - d * 16, y - 7);
  ctx.rotate((d * Math.PI) / 2);
  stampHero(ctx, { hero: MAFIA, color: COLORS[1], x: 0, y: 0, f: f || 1, vx: 0, ground: true, t: 0, gun: 0, alpha: 1 });
  ctx.restore();
}

// How close you must be to overhear men talking (`chat` lines).
const CHAT_NEAR = 240;
// Lines show once each as you reach them, in order. Replaying a road tells them again.
function drawStory(road, now) {
  // Dec 16 (card stills, `&empty`): no speech bubbles, radio lines or subtitles in the picture.
  if (params.has('empty')) return;
  // A card has your full attention. closeCard gives a showing line back the time it waited. Nobody talks while the floor caves in.
  if (run.card || run.dropAt || run.entrance?.lift) return;
  // Area 13: once the cage has you, the drains' lines are done with (any not reached yet are skipped).
  const ph = snaps[snaps.length - 1]?.camp?.ph;
  // The dev link (`&cage=run`) never passes through them, so the run itself counts too.
  if (road.hunt && (ph === 'caught' || ph === 'cell' || (road.clock && snaps[snaps.length - 1]?.p?.[0]?.x > road.clock.from && run.said < road.story.findIndex((l) => l.x > road.capture.x)))) {
    run.line = null;
    run.said = Math.max(run.said, road.story.findIndex((l) => l.x > road.capture.x));
    return;
  }
  const queued = run.queue[0];
  const snap = snaps[snaps.length - 1];
  if (snap) run.said = nextLine(road.story, run.said, snap.p);
  // A foe's line with no foe on screen to say it is dropped (a far group mustn't answer for the men you just dropped).
  const seen = (p) => p.id !== myId && p.x > view.l && p.x < view.l + view.w;
  if (queued?.foe && snap && !snap.p.some(seen)) {
    run.queue.shift();
    return;
  }
  const next = queued ?? road.story[run.said];
  // Kept on screen against what the camera really shows (Nov 26: under a zoomed or raised camera it was pushed down over you).
  const bv = lastLens && !run.entrance ? { l: lastLens.l, t: lastLens.t, w: view.w / lastLens.z, h: view.h / lastLens.z } : view;
  // Overheard talk (`chat`) is only heard near them: it waits until they're on screen, and hides while they're off it (Dec 6, Adrian:
  // the depot's card players' bubbles were pinned to the screen's edge from far away). Dec 14 (Adrian: only when really close): and you're
  // within CHAT_NEAR of him; it fades over the last of it.
  const heard = (l) => {
    if (!l.chat) return 1;
    const [x] = linePosition(l);
    return !me || x < bv.l || x > bv.l + bv.w ? 0 : Math.max(0, Math.min(1, (CHAT_NEAR - Math.abs(me.x - x)) / 50));
  };
  const unheard = (l) => !heard(l);
  // Talk set off by something you did (the depot's cat) is lost if you're too far off to hear it.
  if (queued?.chat && unheard(queued)) return void run.queue.shift();
  if (next && me && now > run.beatTo && (queued || passed(next, me)) && !unheard(next) && (!run.line || now - run.lineAt > readMs(run.line))) {
    run.line = next;
    // A sound with the line (the Old Drain's radio hiss after "How do you know that?"), `soundAt` ms in.
    if (next.sound) {
      const at = run;
      setTimeout(() => run === at && play(next.sound), next.soundAt ?? 0);
    }
    run.lineAt = now;
    // Picked once, so the bubble stays on him even when the man in front of him flies.
    run.speaker = next.foe ? (snap?.p.filter(seen).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0]?.id ?? null) : null;
    run.spokeAt = null;
    // Whose line it is (a foe's, or a story line's `of`), and where he stood, so his bubble can go when he's knocked off.
    run.owner = next.foe ? run.speaker : next.of ?? null;
    run.ownerY = snap?.p.find((p) => p.id === run.owner)?.y ?? null;
    run.goneAt = 0;
    if (queued) run.queue.shift();
    else run.said++;
  }
  drawScreams(road);
  if (!run.line) return;
  const age = now - run.lineAt;
  const life = readMs(run.line) + LINGER_MS;
  // Knocked off (gone, or fallen well below where he spoke): his bubble fades out at once (Adrian, Nov 16).
  if (run.ownerY != null && !run.goneAt) {
    const p = snap?.p.find((o) => o.id === run.owner);
    if (!p || p.y > run.ownerY + 90) run.goneAt = now;
  }
  const gone = run.goneAt ? 1 - (now - run.goneAt) / 240 : 1;
  if (age > life || gone <= 0) {
    run.line = null;
    return;
  }
  // The radio is an italic subtitle, also in play (Area 9's lookout).
  if (run.line.radio) {
    ctx.setTransform(quality, 0, 0, quality, -view.l * quality, -view.t * quality);
    // Over the gear circles.
    radioLine(ctx, { ...view, h: view.h - (isTouch ? 0 : 70) }, run.line.who, run.line.text, age, life, true);
    return;
  }
  const near = heard(run.line);
  if (!near) return;
  const [x, y] = linePosition(run.line);
  // Area 9 (Adrian, Nov 26): small bubbles only; since Dec 5 every bubble is that small (art.js SAY_K).
  Art.drawBubble(ctx, run.line.text, run.line.who ?? youName(), x, y, bv, Math.min(1, age / 120, (life - age) / 240, gone, near), age);
}

// The cave-in at the end of Area 7: movie bars while the floor shakes, then black as you fall through it.
const FALL_BLACK_MS = 700;
// Through a door into the next road: black in, then the next road comes up out of it.
const DOOR_BLACK_MS = 650;
// Area 13: how long you stand in room 6 before it goes black.
// Dec 9: you walk out through room 6's garage door now, so only a beat before black (it was 1.6 s standing in room 6).
const ROOM6_HOLD_MS = 400;
// Black this long behind the outfitter's door.
const SHOP_HOLD_MS = 250;
const DOOR_UP_MS = 700;
function drawBlack(alpha) {
  if (alpha <= 0) return;
  ctx.setTransform(quality, 0, 0, quality, -view.l * quality, -view.t * quality);
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = '#000';
  ctx.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
  ctx.globalAlpha = 1;
}
// Area 20's walk in (Adrian, Nov 14): the camera is on you from the first frame (`west`: the rig is left of the arena), held only
// inside the walk's picture, and once you've landed eases into the arena's own framing, then hands the camera back.
function climbCam() {
  if (!run?.stop?.climb || run.settled || !me) return null;
  const { dx } = VOW_CLIMB;
  const home = view.l + view.w / 2;
  const want = run.climb ? Math.max(dx + home, Math.min(home, me.x + errX)) : home;
  run.camX = run.camX === undefined ? want : run.camX + (want - run.camX) * 0.2;
  if (!run.climb && Math.abs(run.camX - home) < 0.5) {
    run.settled = true;
    return null;
  }
  return { x: run.camX, y: view.t + view.h / 2, z: 1, west: -dx };
}
// Area 1's club (Nov 16, crown.js): tight on the shaft while you bound down it, opening out on each floor, ahead of you on foot.
// Area 2's counting house (Nov 17, counting.js): in close like the War Room, the room's height held between the bars.
function bankCam() {
  if (!run?.road?.bank || !me) return null;
  return Counting.camera(ownPosition(Math.min(1, stepClock / STEP_MS)), me.f || 1, view);
}
function clubCam(now) {
  if (!run?.road?.club || !me) return null;
  const mix = Math.min(1, stepClock / STEP_MS);
  return Crown.camera(run.road, snaps[snaps.length - 1]?.camp?.cb, ownPosition(mix), me.f || 1, view, now, mix);
}
// Which of the club's floors is on screen (-1 off them: the mine, or another road).
function clubBand() {
  if (!run?.road?.club || !me) return -1;
  return Crown.bandOfView(run.road, snaps[snaps.length - 1]?.camp?.cb, ownPosition(Math.min(1, stepClock / STEP_MS))[0]);
}
// Area 1's hoist tower (Nov 16): the camera rides the rope down with you, from the roof's hole to floor 2, and stays down after.
function ropeCam() {
  const T = run?.road?.rope;
  if (!T || !me || me.x > T.glass + 300) return null;
  const home = view.t + view.h / 2;
  const want = Math.min(home, ownPosition(Math.min(1, stepClock / STEP_MS))[1] + view.h * 0.06);
  run.upY = run.upY === undefined ? want : run.upY + (want - run.upY) * 0.1;
  if (want === home && home - run.upY < 0.5) run.upY = home;
  return run.upY < home ? { x: view.l + view.w / 2, y: run.upY, z: 1, high: home - run.upY, up: true } : null;
}
// Phones on roads (Adrian, Nov 16: you were too small to see): a little closer, following you up and down. Eases in, not during The Drop's handoff.
const PHONE_ZOOM = 1.25;
// The Way Down's road camera (Dec 6): a little closer than a road's, PC too.
const WAY_ZOOM = 1.15;
// Area 5, Larchfall (Nov 20): the valley climbs from the river up to Ken's Rise, so the camera rises with the floor you stand on (eased; a
// jump never moves it), that floor about two thirds down the screen. On a phone a little closer, as on every road.
// Every road's height (Adrian, Nov 27: a camera that moves with every small climb or drop is tiring): it holds still while you're well
// inside the screen, and moves only once you near its top or bottom edge. Then it glides (a critically damped spring, the films' follower)
// to put that floor back two thirds down, so it eases in and out and you don't stay parked on the edge tripping it again. Nov 27, later
// (Adrian: "feels weird"): the first cut pinned you at the edge with no easing, so it started and stopped at your full speed, and every
// jump near the edge yanked it. Now only a floor you land on near the edge moves it; mid-air only nearly off screen (a long fall, a big
// climb), and a hard stop keeps your feet on screen if the glide lags. `key` keeps the state on `run` (undefined: framed fresh);
// `off` lowers the picture (Rootwater's mire, Area 9's river); `high`/`low` are the lens' own limits.
const V_EDGE = 0.24; // a landed floor this close to the top or bottom (share of the screen) moves the camera
const V_AIR = 0.1; // mid-air, only this close
const V_UP = 0.5; // going up, a floor you land on above the middle already moves it (Larchfall's, every road since Nov 29)
const V_STOP = 0.05; // feet never closer than this
const V_TAU = 520; // the glide's settle time, ms
function holdY(key, y, z, { high = 0, low = 0, off = 0 } = {}) {
  const vh = view.h / z;
  const now = performance.now();
  const frame = (fy) => fy - vh * 0.16 - off;
  let s = run[key];
  if (!s || Math.abs(y - (s.c + off)) > vh) s = run[key] = { c: frame(y), t: frame(y), v: 0, at: now };
  const dt = Math.min(0.05, (now - s.at) / 1000);
  s.at = now;
  // Where your feet sit in the picture the camera is heading for: 0 top, 1 bottom.
  const at = (y - (s.t + off)) / vh + 0.5;
  if (at < (me.g ? V_UP : V_AIR) || at > 1 - (me.g ? V_EDGE : V_AIR)) s.t = frame(y);
  const lo = view.t - high + vh / 2 - off;
  const hi = view.t + view.h - vh / 2 + low - off;
  s.t = Math.max(lo, Math.min(hi, s.t));
  const w = Math.min(4.6 / (V_TAU / 1000), 0.6 / Math.max(dt, 1e-4));
  s.v += (w * w * (s.t - s.c) - 2 * w * s.v) * dt;
  s.c += s.v * dt;
  const m = vh * (0.5 - V_STOP);
  const c = Math.max(lo, Math.min(hi, Math.max(y - off - m, Math.min(y - off + m, s.c))));
  if (c !== s.c) s.v = 0;
  s.c = c;
  return c + off;
}
// Area 1's train over the big crate cars: Nov 28, latest (Adrian: the zoom out "so bad", keep it zoomed in): no camera of its own, the
// road's frame holds (sidetrain.js lays their train out to fit it).
// Mech William's long bay (Dec 7, Adrian: big, and the camera follows you; the first fight that does). It follows you along the bay;
// with him near enough it pulls back (down to BAY_ZMIN) to keep you both in, the floor kept where an arena keeps it and the roof showing;
// while he winds up a big move it leans toward him. A critically damped spring on both, never a cut. Numbers mine.
const BAY_ZMIN = 0.8;
const BAY_MARGIN = 150;
const BAY_TAU = 600;
// Dec 9 (Adrian: the lava a surface you see the whole of, as the Drowned Way's water): the frame sits this much lower, so the pit shows.
const BAY_DROP = 40;
function bayCam(now) {
  if (!arena?.bay || run?.road || !me) return null;
  const [x] = ownPosition(Math.min(1, stepClock / STEP_MS));
  const last = snaps[snaps.length - 1];
  const boss = last?.p.find((p) => p.mech && p.lives > 0);
  // &camx (the card stills, Dec 16): held on that x, the freight cage in the middle.
  // Dec 17: it wins over framing him too (he's in the bay, only not drawn), or every x gave the same frame.
  const camx = Number(params.get('camx'));
  let want = camx || x;
  let z = 1;
  // His knockout film: held on the edge he goes over, and the floor William crawls out onto.
  if (camx) z = 1;
  else if (last?.camp?.ph === 'wreck') want = last.camp.wx - last.camp.wf * 160;
  else if (boss) {
    const span = Math.abs(boss.x - x) + BAY_MARGIN * 2;
    // Meltdown (Dec 9): further back, so the light and its shade read from his end to yours.
    z = Math.max(last.camp?.mc?.mv === 'melt' ? 0.62 : BAY_ZMIN, Math.min(1, view.w / span));
    // Both in: the middle between you. Too far apart (Dec 7, later, Adrian): you, and only you; the marker shows where he is.
    want = span * z <= view.w + 1 ? (x + boss.x) / 2 : x;
  }
  if (isTouch) z = Math.min(1.12, z * 1.12);
  const c = (run.bayC ??= { x: want, z, vx: 0, vz: 0, at: now });
  const dt = Math.min(0.05, (now - c.at) / 1000);
  c.at = now;
  const w = 4.6 / (BAY_TAU / 1000);
  c.vx += (w * w * (want - c.x) - 2 * w * c.vx) * dt;
  c.x += c.vx * dt;
  c.vz += (w * w * (z - c.z) - 2 * w * c.vz) * dt;
  c.z += c.vz * dt;
  const vh = view.h / c.z;
  // The floor stays where the arena keeps it: pulled back, the picture grows upward.
  return { x: c.x, y: view.t + view.h - vh / 2 + BAY_DROP, low: BAY_DROP, z: c.z, west: view.l - Bay.BAY_L, wide: Bay.BAY_R - view.l - view.w, high: Math.max(0, vh - view.h) + 2 };
}
// Where he is when he's off the screen (Dec 7): a red chevron on the edge at his height, beating faster while he winds up a move.
function drawBayMarker(now) {
  const last = snaps[snaps.length - 1];
  const boss = last?.p.find((p) => p.mech && p.lives > 0);
  if (!boss || !lastLens || last.camp?.ph !== 'fight') return;
  const z = lastLens.z;
  const sx = view.l + (boss.x - lastLens.l) * z;
  const sy = view.t + (boss.y - 54 - lastLens.t) * z;
  const pad = 26;
  if (sx > view.l + pad - 40 && sx < view.l + view.w - pad + 40) return;
  const right = sx > view.l + view.w / 2;
  const x = right ? view.l + view.w - pad : view.l + pad;
  const y = Math.max(view.t + 60, Math.min(view.t + view.h - 60, sy));
  const busy = !!last.camp?.mc?.mv;
  const beat = 0.65 + 0.35 * Math.sin(now / (busy ? 70 : 260));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(right ? 1 : -1, 1);
  ctx.globalAlpha = beat;
  ctx.fillStyle = '#0b0a0a';
  ctx.beginPath();
  ctx.moveTo(-14, -16);
  ctx.lineTo(6, 0);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0b0a0a';
  ctx.stroke();
  ctx.fillStyle = '#d8382a';
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
}
// Every road's camera (Larchfall's; Adrian, Nov 29: use it in every area): it rises with the floor you stand on (holdY), as far above the
// arena as the road climbs. A phone eases in a little closer and follows you.
function roadCam() {
  if (!run?.road || !me) return null;
  // Area 16 (Dec 5, later, Adrian): no zoom, the same frame as Shade's fight; only William's house, still to come, will zoom in.
  const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
  // The Way Down (Dec 6, Adrian: the camera showed a lot of ground): a little closer on a PC too, eased in and out at its end.
  // Area 18's store room (Dec 7, later, Adrian: like William's house, zoomed in once you're through its wall), eased like the rest.
  const st = run.road.store;
  // Area 13's station (Dec 7, Adrian: like William's house, in close inside, out again outside): the rooms 1.3x; at the blown hole and
  // on the train, the road's own frame.
  const ck = run.road.station && snaps[snaps.length - 1]?.camp?.ck;
  // Dec 8 (Adrian: it panned down near the hole; it should just centre you as in the rooms): only once you're down in the shaft, under the
  // hall's floor, does it lean down to show the roofs coming; up at the hole and over to the armoury's lip it's the rooms' camera.
  const hole = ck && ck.wl !== null && ck.wl !== undefined && ck.rn?.[2] === null && x > CK_SHAFT.x0 - 60 && x < CK_WALL.x + 460 && y > CK_WALL.y + 40;
  const ride = ck && ck.rn && ck.rn[2] !== null;
  // Room 6, the Garage (Dec 9): through the window its height is held, the floor just over the bottom bar, so you see the men and the
  // forklift under you while you swing (a swing's top stays in the frame, mechhook.js `SW.amax`).
  const garage = ck?.dn && ck.gr;
  // Dec 9 (Adrian: on the cables he couldn't see where he was swinging): on a cable, or up on the stair's head or higher, it pulls back a
  // little and rises, so the next cable shows over you and the floor still under you.
  // Dec 10 (Adrian: "when I start tarzaning it should zoom out, feel like outside, less camera panning"): there it's the outside's zoom
  // (1) and one height for the whole run of hooks, not each hook's.
  const swingCam = garage && (ck.gr.o >= 0 || y < CK_SILL - 170);
  // In the rooms the camera rises 60 too (`rooms` below), so floor to ceiling fits, your feet low, as in an interior.
  const rooms = ck && !hole && !ride && (x > CK_WALL.x || y < CK_WALL.y + 40);
  // Area 18's crane (Dec 8): pulled back a little while you work it, so the crane and you both show.
  const working = run.road.drive && snaps[snaps.length - 1]?.camp?.kr?.[2];
  // Room 6 (Dec 9, later, Adrian: an interior, zoomed like rooms 1 to 3).
  // Area 1's Old Drain (Dec 12, Adrian: the film's mouth small, the vault tall): in close in the low entry tunnel, like the film, and
  // eased back out (this spring) as you come into the vault.
  const way = working ? 0.85 : run.road.drain && x > DR_HEAD - 40 ? 1.45 : run.road.way && x < run.road.way.END ? WAY_ZOOM : st && x < st.door ? st.zoom : rooms || garage ? (swingCam ? 1 : 1.3) : 1;
  // The Old Drain starts already at its bank's zoom (Dec 12), so the walk in's last frame and the road's first are the same.
  run.pz ??= run.road.drain ? way : 1;
  const pzTo = isTouch && !handoff && !working ? Math.max(PHONE_ZOOM, way) : way;
  run.pz += (pzTo - run.pz) * 0.06;
  // Dec 13: lands once within a thousandth (unseen). Easing on by slivers for hundreds of frames, it kept every bake keyed on the camera's
  // scale rebaking each frame (Larchfall: 20 fps on a laptop screen, 5 on a slow one).
  if (Math.abs(pzTo - run.pz) < 1e-3) run.pz = pzTo;
  const z = Math.abs(run.pz - 1) < 0.005 ? 1 : run.pz;
  // Area 16 (Nov 30): its ground floor sits low in the arena, so the camera may go a little under the arena's foot to keep your feet two
  // thirds down like every road; held to the arena's foot, it showed the storey above (Adrian: you mustn't see it from below).
  // Area 16's second flag (Dec 5, Adrian: from there he couldn't see the second pack below): the camera leans down, eased, on the steps
  // over it. (The Way Down's lean off its Mouth Shelf went Dec 6 with the shelf: it showed half a screen of rock.)
  // A number: Area 16's hall. Area 11's `hall: true` (Bourbon's) must not lean: its ledge at 720-980 sits at 345 and every jump tripped it.
  // Area 11's flue top (Dec 6, Adrian: up there you couldn't see the shaft's floor below, where to jump next): leans down 190 too.
  // Area 13's blown west wall (Dec 7, mine: the train under the hole never showed, and you landed on it at the screen's foot): once it's
  // open, near it and all the way down the drop, so the roofs going by show under the hole and you land mid-screen.
  // On the train (Dec 7, its cars 1.5x): leaning down a little (`ride`), so the cars show to their wheels under you.
  const peek = typeof run.road.hall === 'number' && x > 680 && x < 1000 && y < 300 ? 160 : run.road.sunk && x > 11000 && x < 11680 && y < 120 ? 190 : hole ? 300 : ride ? 80 : rooms ? -60 : 0;
  run.wayPeek = (run.wayPeek ?? 0) + (peek - (run.wayPeek ?? 0)) * 0.04;
  // Lantern Row past the bay (Dec 8, mine, for his "give width on the water"): the same, so your feet sit two thirds down on the quay and the
  // water shows below it (townwater.js), not a strip under the HUD.
  // Area 18's Sorting Line (Dec 8): its belts go down to the grinder, under the arena's foot; the camera follows them down.
  // Dec 11: the Old Drain a little lower, so its water shows under the walks.
  const low = (run.road.factory ? 110 : run.road.town && x > 1500 ? 90 : run.road.drive && x > 3300 ? 430 : run.road.drain ? 60 : 0) + run.wayPeek;
  // Area 13's start (Dec 7, Adrian): the height held at the fight's too while the frame is (art.js `fightHold`), let go as it is.
  const hold = Art.fightHold(run.road, x);
  // Area 18's Drive Room (Dec 8): no higher than its roof (`roof`). Working the crane, the camera eases over to halfway between you and it.
  const high = run.road.roof ?? 1200;
  let lx = z > 1 ? (x + view.l + view.w / 2) / 2 : view.l + view.w / 2;
  if (run.road.drive) {
    const k = snaps[snaps.length - 1]?.camp?.kr;
    const half = view.w / z / 2;
    const want = k?.[2] ? Math.max(run.road.left + half, Math.min(run.road.end - half, (x + k[0]) / 2)) : lx;
    run.crL = run.crL === undefined ? want : run.crL + (want - run.crL) * 0.06;
    lx = run.crL;
  }
  let ly = holdY('rdY', y, z, { high: high * hold, low: (low - run.wayPeek) * hold }) + run.wayPeek;
  if (garage) {
    // 240 at zoom 1, scaled so the floor keeps its place on screen as the zoom eases in; on the hooks 300, held the whole run.
    // Dec 10: down in the dock it goes down with you (`y` the floor's depth under you), so its floor shows.
    // Back at the stairs after a Game Over: set straight there while the screen's still black (`bk`, the fade back in).
    // Dec 10, latest (Adrian: on the ground the HUD at the screen's foot hid what's in the way): on the floor 190, the floor and the junk
    // on it higher on the screen.
    const want = CK_SILL + (ck.gr.y ?? 0) - (swingCam ? 300 : 190) / z;
    run.grY = run.grY === undefined ? ly : ck.gr.bk > 18 ? want : run.grY + (want - run.grY) * 0.05;
    ly = run.grY;
  } else run.grY = undefined;
  // Working the crane, it rises to the roof, so the crane shows.
  if (run.road.drive) {
    run.crU = (run.crU ?? 0) + ((working ? 1 : 0) - (run.crU ?? 0)) * 0.05;
    ly += (view.t - high + view.h / z / 2 - ly) * run.crU;
  }
  // The Drive Room's x is held inside the room above, so its lens may go past the road's view either side (`west`, `wide`).
  return { x: lx, y: ly, z, high, low, up: true, ...(run.road.drive ? { west: 2000, wide: 2000 } : {}) };
}
// Area 7, Rootwater (Nov 23, later, Adrian: the water and the pads must show): over the Mire the camera may sit lower than the road's
// (`low`, rootwater.js `rootLow`), easing in and out. Nov 23, third look (Adrian: follow me up, like Larchfall): it rises with the floor you
// stand on, eased, a jump never moves it (roadCam's way); on a phone a little closer, as on every road.
function rootCam() {
  if (!run?.road?.root) return null;
  const low = Root.rootLow(view.l + view.w / 2);
  run.rwLow = run.rwLow === undefined ? low : run.rwLow + (low - run.rwLow) * 0.05;
  // Dec 10 (Adrian: entering it showed stone for a split second): until you're in, the camera sits on the start, not the arena's default
  // height, which looked at the mountain's face under the lifted Rise.
  const [x, y] = me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [run.road.start.x, run.road.start.y];
  // A phone's closer look eases in (roadCam's way): out of Ken's fight it was a jump.
  const pzTo = isTouch && !handoff ? PHONE_ZOOM : 1;
  run.pz = (run.pz ?? 1) + (pzTo - (run.pz ?? 1)) * 0.06;
  if (Math.abs(pzTo - run.pz) < 1e-3) run.pz = pzTo;
  const z = run.pz < 1.005 ? 1 : run.pz;
  // Nov 30: over the lifted Rise it goes no lower than the fight's frame, lifted, so the step out of Ken's fight is still unseen.
  const floor = run.rwLow + Root.riseHold(x);
  const cy = holdY('rwY', y, z, { high: 1200, low: floor, off: run.rwLow });
  // Dec 1, later (Adrian: I can't see the next step leaving Ken's Rise): on the Rise past its middle the camera leans down, eased, to show
  // the crag past the fall, its steps and cliff 1 under it; it lets go once you're off the Rise.
  // Dec 8 (Adrian: standing on the right crag the camera should sit higher, the floor and chest below hidden): no lean; the next step is
  // the shoulder now, level with the Rise.
  const peek = 0;
  run.rwPeek = (run.rwPeek ?? 0) + (peek - (run.rwPeek ?? 0)) * 0.04;
  // Dec 5 (Adrian): the zoom out on stepping onto cliff 1 removed. Dec 8 (Adrian): the spyglass's look down the valley removed too.
  const lx = z > 1 ? (x + view.l + view.w / 2) / 2 : view.l + view.w / 2;
  return { x: lx, y: cy + run.rwPeek, z, high: 1200, low: floor + run.rwPeek, up: true };
}
// Area 9: it follows you like any road from its first frame (Nov 26, later, Adrian: after Emman's absorb the camera follows you, not the
// fight's frame, so the step out of the pit shows at once); it rises with the floor you stand on (rootCam's way). On a phone a little
// closer, as on every road.
function pitCam() {
  if (!run?.road?.pit || !me) return null;
  const [x, y] = ownPosition(Math.min(1, stepClock / STEP_MS));
  const phone = isTouch && !handoff;
  const z = phone ? PHONE_ZOOM : 1;
  // Lower over the cave's river, so the water shows.
  const low = run.road.moss ? 46 * Moss.riverAt(x) : 0;
  // Out of the absorb (Nov 29): the fight's frame holds until you move, then the road's rules take over from it.
  const e = run.road.enter;
  if (e?.cy !== undefined && !run.ptGo) run.ptGo = Math.abs(x - e.x) > 6 || Math.abs(y - e.y) > 6;
  const cy = e?.cy !== undefined && !run.ptGo ? e.cy : holdY('ptY', y, z, { high: 1200, off: low });
  return { x: phone ? (x + view.l + view.w / 2) / 2 : view.l + view.w / 2, y: cy, z, high: 1200, up: true };
}
// The whole way in as one picture (vow.js), the rig's own at its start. Baked again only if the screen changes.
function drawClimbPic() {
  const key = `${view.w},${view.h},${quality}`;
  // Dec 15: the Storm Keep's own way in (stormkeep.js), the rig at its start the same way.
  const Pic = run.stop.keep ? { bake: Keep.bakeKeepClimb, draw: Keep.drawKeepClimb } : { bake: Vow.bakeClimb, draw: Vow.drawClimb };
  if (run.climbPic?.key !== key) run.climbPic = Object.assign(Pic.bake(view, quality, Art.bakeArena(view, quality, RIG_MAP)), { key });
  Pic.draw(ctx, run.climbPic);
}

// Area 14's skylight: the camera settles in on you as you stamp on the glass, and goes down a little way with you when it breaks.
function skyCam(now) {
  if (!run?.dropAt || !run.road?.search || !me) return null;
  const k = Math.min(1, (now - run.dropAt) / 900);
  return { x: me.x, y: Math.min(me.y, 360) - 40, z: 1 + 0.5 * k * k * (3 - 2 * k) };
}
// Area 11's cave-in (Nov 29, Adrian: as cinematic as it can be; the moves mine): from the frame you had, the camera settles in low and close
// on you while the floor shakes, a knock and a small tilt when it goes, then down a little way after you into the hole.
function caveCam(now) {
  if (!run?.dropAt || !run.road?.sunk || !me) return null;
  run.caveFrom ??= lastLens ? { x: lastLens.l + view.w / lastLens.z / 2, y: lastLens.t + view.h / lastLens.z / 2, z: lastLens.z } : { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
  const from = run.caveFrom;
  const age = now - run.dropAt;
  const after = Math.max(0, age - (run.road.dropShake ?? DROP_SHAKE) * STEP_MS);
  const u = Math.min(1, age / 1700);
  const k = u * u * (3 - 2 * u);
  const [px, py] = ownPosition(Math.min(1, stepClock / STEP_MS));
  const gy = run.road.goal.y;
  const y = gy - 30 + Math.min(70, Math.max(0, py - gy)) * 0.8;
  const z = 2.4 + 0.14 * Math.min(1, after / 300);
  const roll = after > 0 ? 0.03 * Math.exp(-after / 700) * Math.sin(Math.min(Math.PI / 2, after / 120)) : 0;
  return { x: from.x + (px + 6 - from.x) * k, y: from.y + (y - from.y) * k, z: from.z + (z - from.z) * k, roll };
}
const CAVE_SOUNDS = [[0, 'stonegroan'], [0.18, 'pebbles'], [0.3, 'stonesplit'], [0.46, 'pebbles', 'crack'], [0.58, 'stonesplit', 'crumble'], [0.72, 'stonegroan', 'pebbles'], [0.86, 'stonesplit'], [1, 'cavein'], [1.25, 'pebbles']];
function drawDrop(now) {
  const age = now - run.dropAt;
  ctx.setTransform(quality, 0, 0, quality, -view.l * quality, -view.t * quality);
  drawBars(ctx, view, Math.min(1, age / 400));
  const shakeMs = (run.road.dropShake ?? DROP_SHAKE) * STEP_MS;
  // Area 11's: the stone giving, crack by crack (Dec 6, Adrian: better cracking): it strains, grit runs, it splits, splits again, goes.
  if (run.road.sunk) {
    run.caveSnd ??= new Set();
    for (const [at, ...names] of CAVE_SOUNDS) if (age > shakeMs * at && !run.caveSnd.has(at)) (run.caveSnd.add(at), names.forEach((n) => play(n)));
  }
  // Area 14 holds the black a moment longer, so you see yourself go through the glass; Area 11 so you see yourself drop behind the lip.
  const dark = Math.max(0, Math.min(1, (age - shakeMs - (run.road.search ? 300 : run.road.sunk ? 500 : 120)) / 420));
  if (!dark) return;
  ctx.globalAlpha = dark;
  ctx.fillStyle = '#000';
  ctx.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
  ctx.globalAlpha = 1;
}

// ---------- Area 12: William's locks, and being seen ----------

// The shut door you're standing at, if any.
function lockAt() {
  const road = run?.road;
  const sv = snaps[snaps.length - 1]?.camp?.sv;
  if (!road?.vaults || !me || !sv) return -1;
  return road.vaults.findIndex((v, i) => !sv.v[i] && Math.abs(me.x - v.x) < LOCK_REACH && Math.abs(me.y - v.y) < 40 && me.g);
}

// The panel takes the keys while it's open: J at the door opens it, K steps back out, and the lock keeps how you left it.
let lockHeld = 0;
function lockInput(now) {
  const pressed = keys & ~lockHeld;
  lockHeld = keys;
  if (!run?.road?.stealth || screen !== 'play' || run.card || askSkip) return;
  if (run.lock) {
    const lock = run.locks[run.lock.i];
    // Seen while you worked it: the alarm takes you away from the door.
    if (snaps[snaps.length - 1]?.camp.ph !== 'road') run.lock = null;
    else if (lock.press(pressed, now) === 'back') run.lock = null;
    else if (lock.done(now)) run.lock = null;
    if (!run.lock) releaseControls();
    return;
  }
  const i = lockAt();
  if (i < 0 || !(pressed & KEY.SHOOT) || snaps[snaps.length - 1]?.camp.ph !== 'road') return;
  const v = run.road.vaults[i];
  run.locks ??= [];
  run.locks[i] ??= createLock(v.kind, {
    solved: () => ws?.send(JSON.stringify({ unlock: i })),
    sound: (s) => play(s === 'turn' ? 'tick' : s),
    bell: () => {
      play('bell');
      run.queue.push({ who: 'William', at: { x: v.x, y: v.y - 220 }, text: 'Wrong gear. The bell always knows.' });
    },
  });
  run.lock = { i };
  play('clank');
}

function drawLock(now) {
  const lock = run.locks[run.lock.i];
  lock.draw(ctx, view, quality, now, isTouch);
}

// Seen: the house goes red for a beat, then black, and you're back at the flag.
function drawAlarm(now) {
  const c = snaps[snaps.length - 1]?.camp;
  if (c?.ph !== 'alarm') return;
  ctx.setTransform(quality, 0, 0, quality, 0, 0);
  const pulse = 0.5 + Math.sin(now / 70) * 0.5;
  ctx.fillStyle = `rgba(170,24,16,${(0.16 + pulse * 0.14).toFixed(3)})`;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0, (c.pt - 18) / 12).toFixed(3)})`;
  ctx.fillRect(0, 0, view.w, view.h);
}

// ---------- Area 9: the cage, and William's dogs ----------

// What cage.js needs from the page: tell the room you're in the cell or out of it, the film look, the keys, who you are and where.
let cageHudT = 0;
const cageHooks = {
  // Your name on your own line in the catch (catch.js).
  name: () => youName(),
  cell: () => ws?.send('{"cell":1}'),
  free: () => ws?.send('{"free":1}'),
  // Dec 9 (Adrian: the cage's start "feels like a cut"): the HUD fades out while the bars come in (450 ms, cage.js), then the film look.
  cinema: (on) => {
    clearTimeout(cageHudT);
    document.body.classList.toggle('hud-out', on);
    if (on) cageHudT = setTimeout(() => document.body.classList.contains('hud-out') && document.body.classList.add('cinema'), 450);
    else document.body.classList.remove('cinema');
  },
  keys: () => (askSkip ? 0 : keys),
  you: () => myId,
  me: () => me,
};

// The talk in the cage moves on with J (or Next on a phone) and asks before a skip with Esc, like a boss's face-off.
let cageHeld = 0;
function cageInput(ent, now) {
  const k = askSkip ? 0 : keys | talkTap | escTap;
  const pressed = k & ~cageHeld;
  cageHeld = keys;
  const talking = ent.need(now) === 'talk' || ent.need(now) === 'catch';
  talkTap = 0;
  if (pressed & KEY.DASH) ent.catchDash?.(now);
  if (!talking) return;
  // Dec 10 (Adrian): the first J fills in a line still typing, the next moves on.
  if (pressed & KEY.SHOOT && !finishTyping()) ent.next(now);
  if (pressed & SKIP && ent.canSkip(now)) {
    escTap = 0;
    const at = run;
    confirmSkip(() => run === at && run.entrance?.skip(cineNow(performance.now())));
  }
}

// Area 13's escape (Adrian, Nov 7): Esc, or the Skip button on a phone, asks first, then jumps to the black at its end.
let escapeHeld = 0;
function escapeInput() {
  const pressed = (askSkip ? 0 : keys | escTap) & ~escapeHeld;
  escapeHeld = keys;
  // A talk at a counter just ends on Esc; a film asks first.
  if (pressed & SKIP) {
    escTap = 0;
    run.entrance?.quick ? run.entrance.skip(cineNow(performance.now())) : skipEscape();
  }
  // Area 17's escape has a talk in it: J moves it on. A played one (`takesJ`, the smithy's strike) gets every J, typing or not.
  else if (pressed & KEY.SHOOT) run.entrance?.takesJ ? run.entrance.next(cineNow(performance.now())) : skipLineJ(run.entrance, cineNow(performance.now()));
}
// J in a film skips the line on screen (Adrian, Nov 20): the film's own way if it has one (next), else its clock (cineNow) moves on past it.
function skipLineJ(ent, now) {
  // Dec 10 (Adrian, every film): the first J fills in a line still typing; only the next goes to the film's own skip.
  if (finishTyping()) return;
  if (ent?.next) return ent.next(now);
  // Nov 23 (Adrian): a typed line ends and the film fast-forwards to the next (paint.js takeSkip).
  const left = takeSkip();
  if (left > 0) cineOff -= left;
}
function skipEscape() {
  const at = run;
  confirmSkip(() => run === at && run.entrance?.skip(cineNow(performance.now())));
}

// When it ends: the stop counts as cleared (no unlock, he got away), then on to Area 14's road, like after Area 7's cave-in.
function fled() {
  finish();
  document.body.classList.remove('cinema', 'escape', 'hud-out');
  const next = nextAfter(run.i);
  if (next === null) return toMap();
  // Area 19 into 20 (Adrian, Nov 14): no map, no road, straight into the fight.
  if (run.stop.flees === 'run' || ownedGear(save.done).length < 2) return startStop(next);
  // Area 17 into 18 (Dec 7, Adrian: everything should flow): "Lights Out" ends with you on Area 18's spot, so no map; a short dissolve
  // from its last picture covers the road's camera taking over.
  if (run.stop.flees === true) {
    keepFrame();
    return startStop(next);
  }
  toMap(next);
  trail.play();
}

// Area 12's dogs send a ninth field: asleep. In Area 12 a dog on his beat walks, and one that's seen you stands and barks.
// Area 16's packs (Dec 5) send their pose there instead: 1 asleep, else dog.js's frame (sat, stood, nose in the bowl).
const dogFrame = (d) => (d[8] > 1 ? d[8] : d[8] ? 4 : d[5] ? 3 : d[6] ? (run?.road?.stealth ? 10 : 0) : run?.road?.stealth ? 6 : 2);
const onFloor = (x, y) => run.road.platforms.some((p) => p.y === y && x > p.x && x < p.x + p.w);
function drawPack(a, b, mix, now) {
  for (const d of b.dg) {
    const p = a?.dg?.find((o) => o[7] === d[7]) ?? d;
    const x = between(p[0], d[0], mix);
    const y = between(p[1], d[1], mix);
    // Area 13's dogs send a tenth field: their kind (clockrun.js), yappers small, brutes big.
    const size = d[3] === 0 ? Fx.GREG_SIZE : Fx.DOG_SIZE * (d[9] === 1 ? 0.72 : d[9] === 2 ? 1.36 : 1);
    if (d[4]) {
      // Knocked off by a machine: tumbling into the water.
      ctx.save();
      ctx.translate(x, y - 12);
      ctx.rotate((now / 70) * d[2]);
      Fx.drawHound(ctx, 0, 12, d[2], 3, d[3], size);
      ctx.restore();
      continue;
    }
    // Area 13's sump (eleventh field): only its head and back over the water, a ripple round it.
    if (d[10]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 60, y - 90, 120, 86);
      ctx.clip();
      Fx.drawHound(ctx, x, y + 6 + Math.sin(now / 160 + d[7]) * 1.6, d[2], 11, d[3], size);
      ctx.restore();
      ctx.strokeStyle = 'rgba(206,228,214,.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x, y - 3, size * 20 + Math.sin(now / 190 + d[7]) * 3, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    // Area 13's knocked-out dogs (thirteenth field): flat, stars going round.
    if (d[12]) {
      Fx.drawHound(ctx, x, y, d[2], 4, d[3], size);
      ctx.fillStyle = '#ffe08a';
      for (let k = 0; k < 3; k++) {
        const q = now / 220 + (k * Math.PI * 2) / 3;
        ctx.fillRect(x + d[2] * 10 * size + Math.cos(q) * 11 - 1.5, y - 20 * size + Math.sin(q) * 4 - 1.5, 3, 3);
      }
      continue;
    }
    Fx.drawHound(ctx, x, y, d[2], dogFrame(d), d[3], size);
  }
  // Area 13's pup, at your heels: [x, y, facing, yapping, steps since it caught up].
  const pp = b.ck?.pp;
  if (pp) {
    const was = a?.ck?.pp ?? pp;
    const px = Math.abs(pp[0] - was[0]) > 200 ? pp[0] : between(was[0], pp[0], mix);
    const moving = Math.abs(pp[0] - was[0]) > 0.5;
    ctx.globalAlpha = Math.min(1, pp[4] / 12);
    Fx.drawHound(ctx, px, pp[1] - (pp[3] ? 4 : 0), pp[2], moving ? Math.floor(now / 80) % 2 : 2, 2, Fx.DOG_SIZE * 0.46);
    ctx.globalAlpha = 1;
  }
  if (!b.ru) return;
  // The whole pack: Greg in front, four behind him, hopping any gap in the floor, kicking up dust.
  const x0 = between(a?.ru?.[0] ?? b.ru[0], b.ru[0], mix);
  for (let k = 4; k >= 0; k--) {
    const x = x0 - k * 36 - (k % 2) * 8;
    const hop = Math.abs(Math.sin(now / 95 + k * 1.3)) * 5 + (onFloor(x, b.ru[1]) ? 0 : 26);
    Fx.drawHound(ctx, x, b.ru[1] - hop, 1, onFloor(x, b.ru[1]) ? Math.floor((now + k * 45) / 90) % 2 : 3, k === 0 ? 0 : k, k === 0 ? Fx.GREG_SIZE : Fx.DOG_SIZE);
    ctx.fillStyle = 'rgba(160,140,110,.25)';
    ctx.beginPath();
    ctx.arc(x - 24, b.ru[1] - 4 - ((now / 6 + k * 13) % 10), 5 + ((now / 30 + k) % 5), 0, Math.PI * 2);
    ctx.fill();
  }
}

// In the campaign the story calls you by your name.
const youName = () => save.name || 'You';
// Who speaks for the other side: the boss, the second boss (`also`, Area 20), or an event's foe by her own name (Vesper isn't a hero).
const bossName = (also = false) => (run.stop.event ? run.stop.who : heroOf(also ? run.stop.also : run.stop.hero).name);

// ---------- A boss face-off: both of you stand and talk before the fight starts ----------

// After the boss's name has had its moment and both of you have landed.
const TALK_START_MS = 1400;
const TALK_SKIP_AFTER_MS = 300;

let talkTap = 0;
$('talk-next').addEventListener('click', () => (talkTap |= KEY.SHOOT));
$('talk-skip').addEventListener('click', () => (talkTap |= SKIP));

function endTalk() {
  run.talk = null;
  run.entrance?.leave(cineNow(performance.now()));
  document.body.classList.remove('cinema', 'hud-out');
  ws.send('{"go":1}');
  if (!save.met.includes(meetKey(run.stop))) {
    save = { ...save, met: [...save.met, meetKey(run.stop)] };
    storeSave(save);
  }
  // J held to skip the last line shouldn't open fire the moment the fight starts.
  releaseControls();
  showBanner('FIGHT!', 'fight');
  play('fight');
  // A fight whose film plays its own build (Emman's, Dec 6) drops its song on FIGHT!.
  if (run.stop?.goSong) (setSongLevel(1, 0.3), setSong(run.stop.goSong, 0, run.stop.goFade ?? 0));
}

// Each line gets its full reading time. J (or the shoot button) moves on, Esc (or Skip on a phone) asks to skip the rest.
function drawTalk(real) {
  const talk = run.talk;
  const now = cineNow(real);
  const dt = Math.min(100, now - (talk.last || now));
  talk.last = now;
  if (!$('menu').hidden) return;
  const held = askSkip ? 0 : keys;
  // The touch buttons count as a press of J (next) or Skip; Esc is Skip on a keyboard or pad.
  const tapSkip = talkTap & SKIP;
  const pressed = (held & ~talk.held) | (askSkip ? 0 : talkTap | escTap);
  talkTap = 0;
  talk.held = held;
  // Ken's net lesson: the entrance plays it, and a dash (Shift or I, or Skip on a phone) is the dodge here, not a skip.
  const beat = talk.lines[talk.i]?.beat && run.entrance?.net ? run.entrance : null;
  if (beat) {
    // Esc here pauses (frame()), never dodges.
    if (beat.dodge && (pressed & KEY.DASH || tapSkip) && beat.dodge(now)) {
      ws.send('{"dodge":1}');
      releaseControls();
    }
    // A beat with nothing to press (Mech William's suit-up): Esc asks to skip, like the lines.
    if (!beat.dodge && pressed & SKIP) {
      escTap = 0;
      const at = run;
      confirmSkip(() => {
        if (run !== at || !run.talk) return;
        run.entrance?.skip(cineNow(performance.now()));
        endTalk();
      });
    }
    if (!beat.netDone(now)) return;
    talk.i++;
    talk.age = 0;
    talk.held = keys;
    return;
  }
  // Rods' hooks (Nov 30, fishfilm.js): played inside his entrance; Shift (the dash button on a phone) dodges, and there's no Skip while
  // you play them. A Skip before them lands on them ('held': the film goes on).
  // Dec 5 (Adrian): the dev name, and anyone replaying a stop they've already beaten, can skip the whole film, played parts too.
  // Dec 13 (Adrian): Emman's, once you've met him (perch.js `seen`).
  const whole = !!run.entrance?.wholeSkip && (isDev(save) || run.i < save.done || !!run.entrance.seen);
  const plays = !!run.entrance?.playing?.(now) && !whole;
  // Rods' (Dec 4): what you hold, every frame: Down keeps you flat in the silt, Left swims you clear of the anchor.
  run.entrance?.hold?.(now, held & KEY.DOWN, held & KEY.LEFT, held & KEY.JUMP);
  if (pressed & KEY.DASH && run.entrance?.dash?.(now)) releaseControls();
  // Dec 10 (Mech William's "Freight"): S, W and L asks inside a film.
  if (pressed & (KEY.DOWN | KEY.JUMP | KEY.SKILL2) && run.entrance?.key?.(now, pressed)) releaseControls();
  if (pressed & SKIP && !plays) {
    escTap = 0;
    const at = run;
    confirmSkip(() => {
      if (run !== at || !run.talk) return;
      if (run.entrance?.skip(cineNow(performance.now()), whole) === 'held') return;
      endTalk();
    });
  }
  // J during the entrance skips the line on screen (Adrian, Nov 20), never the film; in Rods' it also takes his line when it asks.
  if (pressed & KEY.SHOOT && run.entrance?.grab?.(now)) releaseControls();
  else if (pressed & KEY.SHOOT && run.entrance && !run.entrance.done(now)) skipLineJ(run.entrance, now);
  if (run.entrance ? !run.entrance.done(now) : real - run.began < TALK_START_MS) return;
  talk.age += dt;
  const shown = talk.lines[talk.i];
  // J while a line is still typing finishes it first, like a novel (Nov 17).
  if (shown?.text && pressed & KEY.SHOOT && talk.age < typedMs(shown.text)) talk.age = typedMs(shown.text);
  else if (!shown || talk.age > readMs(shown) || (pressed & KEY.SHOOT && talk.age > TALK_SKIP_AFTER_MS)) {
    if (++talk.i >= talk.lines.length) return endTalk();
    talk.age = 0;
  }
  const line = talk.lines[talk.i];
  if (line.beat) {
    // No entrance to play it (it was skipped, or this boss has none): just go on.
    if (!run.entrance?.net) talk.i++;
    else run.entrance.net(now);
    return;
  }
  const mine = line.by === 'you';
  // Area 20: `also` is the second boss (Kalpe).
  const also = line.by === 'also';
  // A film that frames each speaker itself (Bourbon's, Dec 6) takes the face-off as subtitles.
  if (run.entrance?.subs) {
    run.entrance.speaking(line.by);
    radioLine(ctx, view, mine ? youName() : bossName(also), line.text, talk.age, readMs(line) + 600);
    return;
  }
  const at0 = Fx.positionOf(mine ? myId : also ? BOSS_ID + 1 : BOSS_ID);
  // Drawn unzoomed after the world, so a film still holding its camera (Ken's wide) moves the speaker to where it shows him (Nov 23).
  const at = at0 && lastLens ? { x: view.l + (at0.x - lastLens.l) * lastLens.z, y: view.t + (at0.y - lastLens.t) * lastLens.z } : at0;
  // Over Mech William both bubbles sit above her stacks, or they cover her and him (Adrian, Nov 8).
  if (at) Art.drawBubble(ctx, line.text, mine ? youName() : bossName(also), at.x, at.y - (run.stop.mech || run.stop.event ? 116 : 74) * (lastLens?.z ?? 1), view, Math.min(1, talk.age / 120), talk.age);
}

// A boss's last words, over the body, once it has landed.
function drawLastWords(now) {
  const age = now - run.lastAt;
  const text = run.stop.last;
  const life = readMs({ text }) + LINGER_MS;
  const camp = snaps[snaps.length - 1]?.camp;
  // Vesper's: over where she was when her last life went (`vf`), as she spirals down.
  const c = camp?.vf ?? camp;
  if (age < life && c?.x !== undefined) Art.drawBubble(ctx, text, bossName(), c.x, c.y - (camp?.vf ? 110 : 44), view, Math.min(1, age / 120, (life - age) / 240), age);
}

function linePosition(line) {
  // A line with its speaker (`of`) sits over him wherever he really stands; `at` is only the fallback.
  const owner = line.of != null && snaps[snaps.length - 1]?.p.find((o) => o.id === line.of);
  if (owner) return [owner.x, owner.y - 80];
  if (line.at) return [line.at.x, line.at.y];
  if (line.foe) {
    const p = snaps[snaps.length - 1]?.p.find((o) => o.id === run.speaker);
    if (p) run.spokeAt = [p.x, p.y - 80];
    if (run.spokeAt) return run.spokeAt;
  }
  // No speaker named means it's you, so it follows you along the road.
  return me ? [ownPosition(Math.min(1, stepClock / STEP_MS))[0], me.y - 74] : [0, 0];
}

// Each man's scream is his own bubble and rides with him, so it never interrupts anyone else's line.
function drawScreams(road) {
  for (const f of snaps[snaps.length - 1]?.camp.fy ?? []) {
    const at = flyerAt(f, Math.min(1, stepClock / STEP_MS));
    // Area 1's tower men bring their own (`s`).
    const text = f.s ?? run.screams[f.n];
    if (text) Art.drawBubble(ctx, text, f.s ? 'Mafia man' : road.flights[f.n].who, at.x, at.y - 50 * at.size, view, Math.min(1, f.t / 3, (FLY_STEPS - f.t) / 10), f.t * STEP_MS);
  }
}

// Lines that answer what you did. Nothing on screen gets cut: only lines nobody has seen yet can be dropped.
function readEvents(road, c) {
  for (const e of road.events) {
    if (run.fired.has(e) || !(c[e.on] >= e.at)) continue;
    run.fired.add(e);
    // The box ends the walk, so what was left of it goes, except the setup for the box itself.
    if (e.on === 'bx') {
      run.queue.push(...road.story.slice(run.said).filter((l) => l.keep));
      run.said = road.story.length;
      // A moment with the rifle before anyone speaks.
      run.beatTo = performance.now() + BOX_BEAT_MS;
    }
    // Area 1's two at the tent: a shot ends their talk at once, the line on screen too, and they react.
    if (e.cut) {
      while (road.story[run.said]?.chat) run.said++;
      run.queue = run.queue.filter((l) => !l.chat);
      if (run.line?.chat) run.line = null;
    }
    run.queue.push(...e.lines);
  }
  for (; road.flights && run.flew < c.fn; run.flew++) {
    const flight = road.flights[run.flew];
    // Anything still waiting is the setup he didn't stay for, so the punchline would make no sense.
    run.screams[run.flew] = run.queue.length && flight.early ? flight.early : flight.scream;
    run.queue = [...flight.then];
    if (flight.then[0].now) run.line = null;
  }
}

// The box's lines and cards come first. Then the men on the range start walking.
const lineDone = (now) => !run.queue.length && (!run.line || now - run.lineAt > readMs(run.line));

// While the box's lines play (Adrian, Nov 6): each tap of Skip, or J, ends the line on screen and the next comes at once, so you can get to the rifle sooner.
const boxReading = () => !!(run?.road?.box && snaps[snaps.length - 1]?.camp.bx && !snaps[snaps.length - 1].camp.go);
function skipLine() {
  if (!boxReading() || run.card || finishTyping()) return;
  run.beatTo = 0;
  if (run.line) run.lineAt = performance.now() - readMs(run.line) - LINGER_MS - 1;
}
$('line-skip').addEventListener('click', skipLine);

function armRange(c) {
  $('line-skip').hidden = !(c.bx && !c.go);
  // Area 1's mine has no rifle: the skill stays hidden all the way.
  if (c.go && !run.road.mine) document.body.classList.remove('no-skill');
  else if (c.bx && !run.card && run.lessons[run.taught]?.on !== 'box' && lineDone(performance.now())) ws.send('{"go":1}');
}

// What a camera shows: its view held inside the picture (`lv`, wider for a camera that may look past it).
function lensOf(cam, lv = view) {
  const vw = view.w / cam.z;
  const vh = view.h / cam.z;
  return {
    l: Math.max(lv.l, Math.min(lv.l + lv.w - vw, cam.x - vw / 2)),
    t: Math.max(view.t - (cam.high ?? 0), Math.min(view.t + view.h - vh + (cam.low ?? 0), cam.y - vh / 2)),
    z: cam.z,
  };
}
// A road's lens as a film's camera: its middle, its zoom in the film's 960 x 540 frame.
const filmCam = (ln) => ({ x: ln.l + view.w / ln.z / 2, y: ln.t + view.h / ln.z / 2, z: ln.z / Math.max(view.w / 960, view.h / 540) });
// How fast the camera is moving, a second (z on a log scale), smoothed over a few frames: a film that takes over from play goes on at it.
const lensBy = { x: 0, y: 0, z: 0, c: null, at: 0 };
function lensMoves(lens, now) {
  const c = filmCam(lens);
  const s = (now - lensBy.at) / 1000;
  // A jump (a respawn, the dev teleport) is no speed.
  const still = !lensBy.c || s > 0.1 || s <= 0 || Math.hypot(c.x - lensBy.c.x, c.y - lensBy.c.y) > 60;
  for (const k of ['x', 'y', 'z']) {
    const v = still ? 0 : (k === 'z' ? Math.log(c.z / lensBy.c.z) : c[k] - lensBy.c[k]) / s;
    lensBy[k] += (v - lensBy[k]) * 0.35;
  }
  lensBy.c = c;
  lensBy.at = now;
}
// The first frame a road will show, before it's running (Dec 14): its own camera (`roadCam`) asked with you standing on its start, so a film
// can end exactly there on any screen.
function roadStartCam(road) {
  const was = [run, me, myPrev, errX, errY, view.l];
  run = { road };
  me = { ...road.start, g: true };
  myPrev = null;
  errX = errY = 0;
  view.l = Art.roadCamera(road, me.x, view);
  const cam = filmCam(lensOf(roadCam()));
  [run, me, myPrev, errX, errY, view.l] = was;
  return cam;
}

function drawWorld(now) {
  const road = run?.road;
  // Emman's pit (Dec 9): its crocs watch whoever is on the bottom row (killpit.js `drawPitCrocs`).
  if (currentMap === KILL_PIT || road?.pit) Pit.setPitWatch((snaps[snaps.length - 1]?.p ?? []).filter((p) => p.lives > 0 && p.hero !== null).map((p) => Fx.positionOf(p.id) || p));
  if (road && me) {
    // The camera eases along behind you, and jumps straight back after a fall.
    // Area 1's club: the camera's view stays inside the floor you're on, so no other floor is ever drawn.
    let want = (road.club ? Crown.roadView(road, snaps[snaps.length - 1]?.camp?.cb, me.x + errX, view) : null) ?? (road.bank ? Counting.roadView(view) : null) ?? Art.roadCamera(road, me.x + errX, view);
    // Area 9's straights: the camera keeps the pack in view at the left edge, so it pushes you along with it.
    const ru = snaps[snaps.length - 1]?.camp.ru;
    if (ru) want = Math.min(want, ru[0] - 80);
    // Under The Drop's fade into play the camera sits on its spot: the film's last frame ends exactly there.
    // Area 9 out of Emman's absorb: under the dissolve it glides from the fight's frame over to you, not a jump.
    view.l = (handoff && !road.pit) || road.bank || Math.abs(want - view.l) > 300 ? want : view.l + (want - view.l) * (handoff ? 0.05 : 0.18);
    // Into or out of the big cave (caveSong): a slow crossfade, only on the crossing, so films keep their own songs.
    if (screen === 'play' && (road.pit || road.sunk || road.drown || road.factory) && !run.entrance) {
      const song = playSong();
      if (run.caveWant !== undefined && song !== run.caveWant) setSong(song, 0, 3);
      run.caveWant = song;
    }
  }
  const [sx, sy] = Fx.takeShake();
  const q = quality;
  const ent = screen === 'play' ? run?.entrance : null;
  const cn = cineNow(now);
  if (ent?.need) cageInput(ent, cn);
  else if (ent?.escape) escapeInput();
  lockInput(now);
  ent?.tick(cn);
  // An entrance moves its own camera: closer in, following the action, then back to the normal view.
  const cam = cardCam(ent?.camera(cn, view, lastLens) ?? skyCam(now) ?? caveCam(now) ?? climbCam() ?? clubCam(now) ?? bankCam() ?? ropeCam() ?? shopCam() ?? speakCam() ?? siteCam() ?? rootCam() ?? pitCam() ?? bayCam(now) ?? roadCam(), cn);
  // A scene can look further right than the arena (`wide`): Area 17's crane comes down past its edge. The water goes on with it.
  // Or further left and up (`west`, `high`): Area 19's cliff top above his rig. The scene draws what's out there itself.
  const lv = cam?.wide || cam?.west ? { ...view, l: view.l - (cam.west ?? 0), w: view.w + (cam.wide ?? 0) + (cam.west ?? 0) } : view;
  let lens = null;
  lastLens = null;
  if (cam) {
    const vw = view.w / cam.z;
    const vh = view.h / cam.z;
    lens = lensOf(cam, lv);
    const { l, t } = lens;
    lastLens = lens;
    lensMoves(lens, now);
    ctx.setTransform(q * cam.z, 0, 0, q * cam.z, (sx - l) * q * cam.z, (sy - t) * q * cam.z);
    // A tilted frame (Area 17's ending): turned about the middle of the screen. Keep it small; the corners show past the arena's edge.
    if (cam.roll) {
      ctx.translate(l + vw / 2, t + vh / 2);
      ctx.rotate(cam.roll);
      ctx.translate(-l - vw / 2, -t - vh / 2);
    }
  } else ctx.setTransform(q, 0, 0, q, (sx - view.l) * q, (sy - view.t) * q);
  // Looking up, the town draws what's on the screen, not what's under it.
  // Area 9's lookout shows more than the screen usually holds.
  // A film looking past the road's view (`wide`, `west`: Area 1's brute's) draws what's out there too.
  // Closer in but looking past the road's view (Area 1's side by side, Nov 28, latest): the road's view widened to take the lens in too.
  const ul = cam?.up && cam.z >= 1 ? Math.min(view.l, lens.l) : 0;
  seen = cam?.up ? { ...view, t: lens.t, ...(cam.z < 1 ? { l: lens.l, w: view.w / cam.z, h: view.h / cam.z } : { l: ul, w: Math.max(view.l + view.w, lens.l + view.w / cam.z) - ul }) } : lv;
  Art.setLongBay(!!arena?.bay && !road);
  if (road) {
    drawRoadWorld(road, now);
    // Area 7's start (Nov 29): the Rise's pennants, fire, cut rope, net and spring, as Ken's fight left them (it only drew them in the fight).
    // Nov 30: lifted with the Rise over Rootwater (rootmap.js RISE_LIFT).
    if (road.root && seen.l < 1150) {
      ctx.save();
      ctx.translate(0, -Root.riseLift);
      Rise.drawRiseLiveAt(ctx, now, Root.rootVX());
      ctx.restore();
    }
  } else if (arena && currentMap === BRUTE_MAP) drawBruteWorld(now);
  // Mech William's long bay (Dec 7): its own world, drawn with the camera's vanishing point (longbay.js).
  // Dec 10: not while his entrance is up in its own shaft (hoistfilm.js); once it's gone, the tower's foot in the roof and the yellow hook.
  else if (arena?.bay) {
    if (!ent?.ownWorld?.(cn)) Bay.drawBay(ctx, arena, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now, (g, lamps) => Mech.drawMechWallShadow(g, lamps, now));
    if (!ent && !road) drawJam(ctx);
  } else if (arena) {
    // Bourbon's entrance takes the slabs away and draws its own until the grove is rebuilt. Once he has shifted the grove (`gv`), they're
    // drawn live, half a step behind the room so they sit under your own drawn feet as they carry you.
    const hall = currentMap === MOSS_HALL;
    // Area 10's end (Nov 27, later): from the lock in its film on, Area 9's flat floor, whole, over the bake; no slabs.
    const flat = hall && (hallOut() || ent?.floorDown?.(cn));
    const gv = (currentMap === GROVE || hall) && !ent?.bare?.(cn) && !flat && snaps[snaps.length - 1]?.gv;
    const bare = ent?.bare?.(cn) || gv;
    if (bare && arenaBare?.of !== arena) arenaBare = Object.assign(Art.bakeArena(view, quality, currentMap, true), { of: arena });
    // Area 10's film draws the whole hall itself, from its own camera (mossrise.js).
    if (flat) Hall.drawHallBack(ctx, view, now, Hall.hideFlat);
    // Emman's campaign fight: Area 9's picture of the pit, exactly as Area 9 draws it (startStop `pitRoad`).
    else if (run?.pitRoad && !road) Pit.drawPitRoad(ctx, run.pitRoad, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, view, q, now);
    else if (!ent?.ownWorld?.(cn)) {
      // William's fight (Dec 6): the night outside is live, behind the hall's bake, and the walkway rides the beam over it (workbench.js).
      const bench = currentMap === Bench.WORK_MAP;
      if (bench) Bench.drawBenchSky(ctx, view, now);
      if (currentMap === ROSE_WINDOW) Rose.drawRoseSky(ctx, view, now, snaps.at(-1)?.camp);
      ctx.drawImage(bare ? arenaBare : arena, view.l - Art.SHAKE_ROOM, view.t - Art.SHAKE_ROOM, view.w + Art.SHAKE_ROOM * 2, view.h + Art.SHAKE_ROOM * 2);
      if (bench) Bench.drawDeadBulbs(ctx);
      // The Five Eaves' hanging platform, as far between the last two steps as your own feet are drawn.
      if (Art.isEavesMap(currentMap) && !bare) {
        const b = snaps.at(-1)?.hg ?? [0, 0];
        const a = snaps.at(-2)?.hg ?? b;
        const u = Math.min(1, stepClock / STEP_MS);
        Eaves.drawHoist(ctx, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
      }
      // Half a step behind the room, like the grove's slabs, so it sits under your own drawn feet as it carries you.
      const wk = snaps[snaps.length - 1]?.camp?.wk;
      // His outro (escape.js) calls the walkway home and rides it out with him on it.
      if (bench) Bench.drawWalkway(ctx, ent?.walkDx?.(cn) ?? (wk ? walkX(wk - 0.5 + Math.min(1, stepClock / STEP_MS)) : 0));
    }
    // Bourbon's Hall (Nov 26): the lamps' flames over the baked hall; its slabs live while the grove shifts (mosshall.js).
    if (hall && !ent?.ownWorld?.(cn)) Hall.drawHallLive(ctx, view, now);
    hallSlabs = null;
    if (gv && hall) hallSlabs = Hall.drawHallSlabs(ctx, view, gv, Math.max(0, gv.t - 0.5 + Math.min(1, stepClock / STEP_MS)), now).map(([i, x, y]) => [x, y, Hall.SLOTS[i].w]);
    else if (gv) Fx.drawGroveSlabs(ctx, gv, Math.max(0, gv.t - 0.5 + Math.min(1, stepClock / STEP_MS)), now);
    // Area 10's way out, risen (lastplate.js draws it while its film plays).
    if (hall && hallOut()) drawHallExit(ctx, view.l + view.w / 2, now);
    // Area 2's vault: the lamp, the motes, the lift's dial and doors.
    if (currentMap === VAULT_MAP) Hotel.drawVaultLive(ctx, now, Fx.liftNow(now));
    // Area 3's speakeasy: the men the Illusionist left, the lamps, his door opening on more of them (lastcall.js, speakeasy.js).
    if (currentMap === SPEAK_MAP) {
      drawBodies(ctx, 2);
      // The chairs are baked into the room now (art.js, Nov 22).
      drawSpeakLive(ctx, now, { door: Fx.liftNow(now).open });
    }
    // Area 6, Ken's Rise: the fire, its smoke, the pennants, the cut rope and the net his intro left (kenrise.js).
    if (currentMap === KEN_RISE && !ent?.ownWorld?.(cn)) Rise.drawRiseLive(ctx, now);
    // Area 8, the Kill Pit: the fire, the lanterns, the sapling over the left lip (killpit.js).
    if (currentMap === KILL_PIT && !run?.pitRoad) Pit.drawPitLive(ctx, now);
    // Seedea's Tide Steps (Dec 13): the urns' water, the lanterns, the moon's path (tidesteps.js).
    if (currentMap === TIDE_STEPS && !road) Tide.drawTideLive(ctx, now);
    // The event's Rose Window: the night over the stone, her lanterns, her light bridges (rosewindow.js).
    if (currentMap === ROSE_WINDOW) Rose.drawRoseLive(ctx, view, now, snaps.at(-1)?.camp);
    // Rods' fight: the boats (settled, afloat, or where his entrance has them), the piles in front of them, the lamps' flames.
    if (currentMap === FISH_MAP && !road) Fish.drawFisheryLive(ctx, view, now, fishYs(now, ent, cn), fishFloods(now));
    // Shade's fight: the near shrouds, the dents, grit and smoke, the hall's front arch (shroud.js).
    if (currentMap === Shroud.HUSH_MAP && !road) Shroud.drawShroudLive(ctx, view, now);
    // Tether's Bell Loft: embers, the bell on its headstock, the cocoons, the web, dust off a toll, the pigeons (belloft.js).
    if (currentMap === Loft.LOFT_MAP && !road) Loft.drawLoftLive(ctx, view, now);
  }
  if (run?.stop?.climb && !run.settled) drawClimbPic();
  // The Storm Keep: its crown (whole, falling or broken), the lanterns, the far lightning, the rain, the mist; over the walk in's picture
  // too, which is in the same world (stormkeep.js).
  if (currentMap === STORM_KEEP && !road) Keep.drawKeepLive(ctx, view, now, snaps.at(-1)?.camp?.ks, quality < 1);
  ent?.back?.(ctx, cn);
  // A film with its own water up over the map's (Rods' flood, fishfilm.js `noLava`) hides the map's band under it.
  // Area 18's Drive Room (Dec 8): its pit is dark, no lava.
  const indoors = (!!road && (Outfit.inShop(road, view) || !!road.bank || !!road.drive)) || !!ent?.noLava?.(cn);
  // Mech William's long bay (Dec 9): its own molten pit, in front of the fighters (longbay.js drawPit), not the generic band.
  const bayPit = !!arena?.bay && !road && !ent?.ownWorld?.(cn);
  if (!indoors && !bayPit) Art.drawLavaBack(ctx, lv, now);
  // William's fight (Dec 5): the grinder bed under the floors, the arch's smoke; its guard over everyone below (workbench.js).
  const grind = currentMap === Bench.WORK_MAP && !road && !ent?.ownWorld?.(cn);
  if (grind) Bench.drawGrindBack(ctx, lv, now);
  if (road?.store) Store.drawGrind(ctx, lv, now, false);
  if (road?.drive) DriveRoad.drawBeds(ctx, lv, now, false);
  if (road?.hunt && !indoors) Hunt.upToSeam(ctx, seen, (c) => Art.drawFishWater(c, lv, now, false));
  floods = null;
  snuffs = null;
  if (snaps.length) drawMatch(now);
  // Mae's gate (Dec 15): under its roof the world past its posts dims a little and its lantern warms you; the front posts stay solid (eaves.js).
  Eaves.setYou(me);
  if (bayPit) Bay.drawPit(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  else if (!indoors) Art.drawLavaFront(ctx, lv, now);
  if (grind) Bench.drawGrindFront(ctx, lv, now);
  if (road?.store) Store.drawGrind(ctx, lv, now, true);
  if (road?.drive) DriveRoad.drawBeds(ctx, lv, now, true);
  if (road?.hunt && !indoors) Hunt.upToSeam(ctx, seen, (c) => Art.drawFishWater(c, lv, now, true));
  if (floods) for (const fd of floods.list) Fx.drawFlood(ctx, fd, now, floods.mix, currentMap !== FISH_MAP);
  // Shade's fight (Nov 30): the War Room's light over everyone, darker for every life she's lost, her eyes at your back over it; under
  // her Snuff's dark. Off anywhere else (Area 16's road is on her map too).
  if (currentMap === Shroud.HUSH_MAP && !road && snaps.length) Shroud.drawShroudOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  else Shroud.off();
  // The Bell Loft's moonlight, coal glow and Tether's lamp over everyone, then the near embers and silk.
  if (currentMap === Loft.LOFT_MAP && !road && snaps.length) Loft.drawLoftOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  if (snuffs) Fx.drawSnuff(ctx, snuffs.d, snuffs.mix, snuffs.b, snuffs.a, myId);
  // Mech William's knockout film: the steam filling the screen, and the movie bars.
  const wreckCamp = mechOn() && snaps[snaps.length - 1]?.camp;
  if (wreckCamp?.ph === 'wreck') {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    Mech.wreckFog(ctx, wreckCamp, Math.min(1, stepClock / STEP_MS));
    drawBars(ctx, view, Mech.wreckBars(wreckCamp, 0));
  }
  // Area 11's light from the first frame (Nov 30, Adrian: its world drew unlit, bright, until the room's first snapshot came).
  if (road && (snaps.length || road.sunk)) drawHookOver(road, now);
  // Area 13's Garage end (Dec 9, latest): the dive under its door is a film, the bars eased in from the throw (garagerun.js `startEnd`).
  const grNow = road?.station && snaps[snaps.length - 1]?.camp?.ck?.gr;
  const grEnd = grNow?.e;
  if (grEnd) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawBars(ctx, view, Math.min(1, grEnd[0] / 12));
  }
  // Dec 10: a catch's Game Over and the fade back in at the stairs.
  if (grNow && (grNow.dn || grNow.bk)) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawGarageHud(ctx, view, grNow, now);
  }
  // Area 2's counting house is an interior: the bars stay on (CLAUDE.md, Interiors), its close-ups over them.
  if (road?.bank) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawBars(ctx, view, 1);
    Counting.drawUi(ctx, view, now);
  }
  // Area 5's leather shop and blacksmith's are interiors too: the bars on.
  else if (road?.larch && Outfit.inShop(road, view)) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawBars(ctx, view, 1);
  }
  // Area 1's brute (Nov 26): the road's night light, snow, mist and foreground over his fight.
  else if (currentMap === BRUTE_MAP && !road && snaps.length) drawBruteOver(now);
  // Mech William's long bay (Dec 7): the hall's light over everyone.
  else if (arena?.bay && !road && snaps.length && !ent?.ownWorld?.(cn)) {
    Bay.drawBayOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now, ent?.bayLight ? (c) => ent.bayLight(c, cn) : undefined);
    Mech.drawMechGlow(ctx);
    Bay.drawBayLens(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  }
  // Area 4, Emman's hollow (Nov 15): Area 3's smoke, lamplight, dust, needles and dark foreground over the fight.
  else if (currentMap === HOLLOW && snaps.length) Art.drawWoodsOver(ctx, { arena: HOLLOW, props: [] }, view, now);
  // Area 6, Bourbon's cave (Nov 15): spores and the dark foreground over the fight.
  else if (currentMap === GROVE && snaps.length) Art.drawMossOver(ctx, view, now, !road?.sunk);
  // Area 3's speakeasy (Nov 17, later): dust off the vault, smoke, the near chair and table, the corners down; over what the camera shows.
  else if (currentMap === SPEAK_MAP && snaps.length) drawSpeakOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  // Area 6, Ken's Rise (Nov 21): the river, mist, motes, the near ground and the corners down, over what the camera shows.
  // Not on Area 7's road (its map is KEN_RISE too): the Rise's opaque river band and near ground covered all of Rootwater.
  else if (currentMap === KEN_RISE && !road?.root && snaps.length) Rise.drawRiseOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  // Seedea's Tide Steps (Dec 15): Ken's Rise's water at the palace's foot, its reflection, the sun's motes and the corners down.
  else if (currentMap === TIDE_STEPS && !road && snaps.length) Tide.drawTideOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  // Area 8, the Kill Pit (Nov 24): the shafts, motes, fireflies, leaves, the canopy and the near bank, over what the camera shows.
  // Area 9 past the pit (Nov 25): its gates' near posts, the cave's roof, the light, the air (mosslife.js). Nov 26: in the pit too, with
  // the pit's own over it, fading out as the camera leaves the pit for the land (no swap to hide any more).
  else if ((road?.moss || (run?.pitRoad?.moss && !road)) && snaps.length) {
    // (Emman's campaign fight too, so the absorb into Area 9 changes nothing.)
    const eye = lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view;
    Moss.drawMossOver(ctx, eye, snaps[snaps.length - 1].camp, now);
    Pit.drawPitOver(ctx, eye, now, Math.max(0, Math.min(1, (1250 - (eye.l + eye.w / 2)) / 350)));
  }
  // Area 10, Bourbon's Hall (Nov 26): the roof, the light over everyone, the lamps' halos, spores; its film says where things are.
  else if (currentMap === MOSS_HALL && !road && snaps.length) {
    const eye = lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view;
    if (!ent?.hallOver?.(ctx, eye, cn)) {
      const lit = ent?.hallLight?.(cn, eye);
      const flat = hallOut() || ent?.floorDown?.(cn);
      Hall.drawHallOver(ctx, eye, now, flat ? Hall.FLAT : lit?.slabs ?? hallSlabs ?? Hall.formSlabs(), lit?.lamps ?? Hall.ribLamps(eye.l + eye.w / 2, now));
    }
  } else if (currentMap === FISH_MAP && !road && snaps.length) {
    // Rods' fight (Nov 28): the vault's near ring, the War Room's light over everyone, the grate's shaft, motes, drips (fishery.js).
    const eye = lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view;
    // While Rods' entrance has the basin flooded, the lamps under its water are out.
    const wet = ent?.fishLevel?.(cn) ?? Infinity;
    if (ent?.fishOver?.(ctx, eye, cn)) Fish.warmFisheryOver(view);
    else Fish.drawFisheryOver(ctx, eye, view, now, Fish.lampsOf(view.l + view.w / 2, now, fishYs(now, ent, cn)).filter(([, y]) => y < wet), { flooded: wet < Fish.WATER_Y - 1 });
  } else if (currentMap === Bench.WORK_MAP && !road && snaps.length) {
    // William's fight (Dec 5): his lamps and the pit's glow over everyone (workbench.js).
    Bench.drawWorkbenchOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  } else if (currentMap === KILL_PIT && snaps.length) Pit.drawPitOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now);
  else if (currentMap === ROSE_WINDOW && snaps.length) Rose.drawRoseOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now, snaps.at(-1).camp);
  // The Storm Keep: the near rain, the splashes, the eaves' drips, a strike's crackle and bolt (stormkeep.js).
  else if (currentMap === STORM_KEEP && !road && snaps.length) Keep.drawKeepOver(ctx, lens ? { l: lens.l, t: lens.t, w: view.w / lens.z, h: view.h / lens.z } : view, now, snaps.at(-1).camp?.ks, quality < 1);
  // Indoor flags' lit lanterns through the room's dark (art.js).
  if (road) Art.drawFlagLamps(ctx, now);
  ent?.front?.(ctx, cn);
  // Area 9's call ringing before the film has you: the ring, and the red blink on your pack.
  if (!ent && run?.mossRing && !run.calledMoss && screen === 'play') {
    run.mossRing.tick(cn);
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    const [px, py] = me ? ownPosition(Math.min(1, stepClock / STEP_MS)) : [];
    run.mossRing.over(ctx, cn, view, me && { x: px, y: py, f: me.f });
  }
  if (ent) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawBars(ctx, view, ent.bars(cn));
    // Screen-space things a scene draws over everything: Area 9's black, blinks and bubbles. at() puts a world point where the zoomed camera shows it.
    ent.over?.(ctx, cn, view, lens ? (x, y) => [view.l + (x - lens.l) * lens.z, view.t + (y - lens.t) * lens.z] : (x, y) => [x, y]);
    if (ent.gone(cn)) {
      // A film that stood in for another hands it back (Area 13's knock, the cage's).
      run.entrance = ent.resume ?? null;
      // A film over a road that hands it back to you (Area 1's manhole): the film look off.
      // Any road film that ends with nothing after it hands the road back too (Dec 12: the depot roof's call left a phone with no controls).
      if (ent.clears || (run.road && !run.entrance && !run.talk)) document.body.classList.remove('cinema', 'escape', 'hud-out');
      if (ent.clears && run.road === DROP_ROAD && run.part === 'tower') depotTitle();
      // Area 9's ride ends in play: the HUD back (nothing gave it back before, Nov 25). The road's camera picks up exactly where the film
      // left it (its height is worked out fresh, not eased from where it was before the film).
      if (run.road?.train) document.body.classList.remove('cinema', 'escape', 'hud-out');
      if (run.road?.moss) {
        document.body.classList.remove('cinema', 'escape', 'hud-out');
        run.ptY = undefined;
        Moss.lockSharp(0);
        // Area 9's name comes up when its opening film hands you the road.
        if (run.titleAfter) {
          run.titleAfter = false;
          showAreaTitle(run.stop.area, run.road.name);
        }
      }
    }
  }
  // Mech William off the screen in the long bay: a marker on the edge (screen space).
  // Dec 9: not under the face-off talk either (it pointed at him through the whole exchange).
  if (arena?.bay && !road && snaps.length && !ent && !run?.talk) {
    ctx.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
    drawBayMarker(now);
  }
  if (run?.listAt && screen === 'play') drawStruckList(now);
  if (road && screen === 'play') depotBeat(road, now);
  if (road?.way && screen === 'play') wayBeat(road);
  if (road && screen === 'play') drawStory(road, now);
  if (run?.dropAt && screen === 'play') drawDrop(now);
  if (road?.stealth && screen === 'play') drawAlarm(now);
  if (run?.lock && screen === 'play') drawLock(now);
  if (run?.doorAt) drawBlack((now - run.doorAt) / DOOR_BLACK_MS);
  // Area 7's lip (Dec 12, latest, Adrian: "the fade is late"): the black comes on as you walk out past the flag, most of the way by the goal.
  else if (road?.root && me && screen === 'play') drawBlack(rootFade(ownPosition(Math.min(1, stepClock / STEP_MS))[0]));
  if (run?.fadeIn) {
    drawBlack(1 - (now - run.fadeIn) / DOOR_UP_MS);
    if (now - run.fadeIn > DOOR_UP_MS) run.fadeIn = 0;
  }
  if (run?.talk && screen === 'play') drawTalk(now);
  if (run?.lastAt && run.stop.last && screen === 'play') drawLastWords(now);
  if (run?.bark && screen === 'play') drawBark(now);
  // Shade's darkness (her second skill): every screen but hers goes black but for eyes.
  if (me && me.lives > 0 && screen === 'play' && snaps.length) Second.drawDark(ctx, snaps[snaps.length - 1], myId, Fx.positionOf(myId), Math.min(1, stepClock / STEP_MS), now);
  // Blindness comes last, so nothing shows through it. Only the blinded player's screen is dark.
  if (me && me.bl > 0 && me.lives > 0 && screen === 'play') {
    const at = Fx.positionOf(myId);
    if (at) Fx.drawBlindness(ctx, at.x, at.y, me.bl, me.bn ?? BLIND_STEPS);
  }
  // Dazzled by a copy's mirror shards (Dec 14): a white glare over the whole screen that clears.
  if (me && me.dz > 0 && me.lives > 0 && screen === 'play') {
    const at = Fx.positionOf(myId);
    if (at) Fx.drawDazzle(ctx, at.x, at.y, me.dz, DAZZLE_STEPS);
  }
}

// Area 13's run (Dec 9, Adrian: "when the rocket fires, try syncing music to it ... the hammer guy too, when you fall on the train"; later:
// "enemies are mad I escaped ... I really need to get out"): No Way Out's layers follow how close they are and whether anyone's firing
// (`cageHeat`); the first rocket's launch rolls the snare over its flight, the wall's blast lifts it a half step on a hit, onto the roof the
// chase line on a hit, the horn queues the build, through the window lifted again. Otto's are knock.js's. Mine, unheard.
let cueWas = null;
let heat = { near: 1, fire: false, nearAt: 0, fireAt: 0 };
// How hot the chase is: `near` 2 a dog or a man within 280 (or the forklift), 1 within 760, on the train or the rocket man up, else 0;
// it rises at once and falls only after 2 s, so the drums don't flicker on the line. `fire`: a rocket out or a round in the last half second.
function cageHeat(ck, dg, now) {
  const [mx, my] = ck.me;
  let d = Infinity;
  for (const g of dg ?? []) if (!g[11] && !g[12]) d = Math.min(d, Math.hypot(g[0] - mx, g[1] - my));
  for (const m of ck.so) if (m[2] >= 1) d = Math.min(d, Math.hypot(m[0] - mx, m[1] - my));
  if (ck.gr?.a) d = Math.min(d, Math.abs(ck.gr.f[0] - mx));
  const ride = ck.rn[2] !== null && !ck.dn;
  const near = d < 280 ? 2 : d < 760 || ride || ck.rk >= 0 || ck.gr?.a ? 1 : 0;
  const fire = ck.rr.length > 0 || ck.so.some((m) => m[2] >= 1 && m[5] < 15) || !!ck.gr?.m?.some((m) => m[2] < 15);
  if (near >= heat.near || now - heat.nearAt > 2000) (heat.near = near), (heat.nearAt = now);
  if (fire) (heat.fire = true), (heat.fireAt = now);
  else if (now - heat.fireAt > 1500) heat.fire = false;
  return { near: heat.near, fire: heat.fire };
}
function cageCues(cc, now) {
  const ck = cc.ck;
  if (!ck?.rn || !ck.me) return;
  // The dogs are the camp's (`dg`), beside `ck`, not in it (Dec 9: read from `ck` it threw every frame and froze the screen).
  setSongLayers(cageHeat(ck, cc.dg, now));
  const was = cueWas;
  const ride = ck.rn[2];
  cueWas = { fire: ck.rr.some((r) => r[5] === 0), wl: ck.wl, ride, dn: ck.dn, horn: ck.rn[7] };
  if (!was) return;
  if (ck.wl === null && cueWas.fire && !was.fire) musicRise(0.97);
  if (was.wl === null && ck.wl !== null) (cueSong(CAGE_CUE.lift, true), musicHit());
  if (was.ride === null && ride !== null) (cueSong(CAGE_CUE.chase, true), musicHit());
  // Dec 9: the whistle (a car before the front coaches, or on the clock) builds it for the window.
  if (was.ride !== null && ride !== null && !was.horn && ck.rn[7]) cueSong(CAGE_CUE.build);
  if (!was.dn && ck.dn) (cueSong(CAGE_CUE.lift, true), musicHit());
}

function frame(now) {
  requestAnimationFrame(frame);
  // Esc in a film gets one frame for a skip to take it (escTap); left over, nothing could be skipped, so it pauses.
  if (escTap && escWait) {
    escTap = 0;
    if (!askSkip && $('menu').hidden) setMenu(true);
  }
  escWait = !!escTap;
  const cc = run?.road?.clock && snaps[snaps.length - 1]?.camp;
  hidePack(bagGone());
  // Its chase music (Dec 9: Cage Run, cued by the run's moments), louder with the pack on your heels, cut dead at the gate. Otto's beat
  // in the armoury (`ck.kn`) sets its own level (knock.js).
  if (cc && screen === 'play' && (cc.ph === 'road' || cc.ph === 'gate')) {
    setSong(cc.ph === 'gate' ? 'none' : 'cagerun');
    if (!cc.ck?.kn) setSongLevel(cc.ru ? 1.3 : 1);
    cageCues(cc, now);
  } else cueWas = null;
  const raw = now - rafLast;
  rafLast = now;
  if (raw > 3 && raw < 60) rafBeat = raw < rafBeat ? raw : rafBeat + (raw - rafBeat) * 0.002;
  // A 120 Hz phone doesn't need twice the work: 60 frames a second is the target everywhere.
  if (now - lastFrame < 14) return;
  const gap = now - lastFrame;
  lastFrame = now;
  // A step down resizes the canvas, which clears it: done here, before this frame draws, so a cleared canvas is never shown (Nov 27: Area
  // 11 blinked black for half a second after each step down).
  if (nextQuality) applyQuality(nextQuality), (nextQuality = 0);
  if (inGame) runSteps();
  // The home page's fight (Dec 10; back Dec 11 at Adrian's word) runs only while the home page shows; anything else stops it.
  else if (!campaignPage || screen === 'map') runAttract(now);
  updateScreen();
  // On a phone, the moments you play inside a film get the controls back: the scene's own `pad`, or Area 9's cage swing.
  // A scene's pad may name its own set ('game': the War Room you play, with dash too).
  const scenePad = screen === 'scene' && scene?.pad?.();
  // 'shoot': only the fire button, while a film waits on J (a tap is never J there, Nov 23).
  setAct(!isTouch ? '' : screen === 'scene' ? (scenePad ? (scenePad === true ? 'all' : scenePad) : filmWantsJ() ? 'shoot' : '') : screen === 'play' && /^(swing|swimleft|hide|up$)/.test(promptSig) ? 'move' : screen === 'play' && run?.entrance?.takesJ ? 'shoot' : '');
  if (cues.size) markCues(now);
  // No bars over a phone's films (Adrian, Nov 23); a part you play keeps them (interiors fit between them, CLAUDE.md).
  const film = filmOn();
  setNoBars(isTouch && film && !(screen === 'scene' && scene.playing?.()));
  // A skipped line fast-forwards the film's clock to the next line (paint.js takeSkip), never while it waits on you or is paused.
  const ff = ffRate();
  if (ff > 1) {
    if (frozeAt !== null || askSkip || !film || filmWantsJ()) stopFF();
    else cineOff -= gap * (ff - 1);
  }
  // A scene you play in like an area has no Skip (Adrian, Nov 16: the War Room), except for the dev name (Nov 18: skip the chase).
  document.body.classList.toggle('scene-play', screen === 'scene' && !!scene?.playing?.() && !isDev(save));
  // The home page is see-through over its fight; nothing else is drawn under it. Dec 11 (Adrian had it removed as "so laggy", then
  // asked for it back): it's drawn at 30 frames a second, its steps still run every frame's worth, so it moves the same.
  if (screen === 'map' && !attract) return;
  if (screen === 'map') {
    if (now - attractDrawn < 32) return;
    attractDrawn = now;
  }
  // A fight before its room's first snapshot brings the map has nothing to draw: the canvas showed the stage's bare colour with only the
  // menu keys, as those empty frames were quick enough to end the hold, then the map's first frame froze on it (Dec 11, Adrian's screenshot).
  const empty = screen === 'play' && !!run && !run.road && !arena;
  if (empty && !loading) startLoading();
  if (loading && holdForLoad(now, gap, empty)) return;
  if (screen === 'scene') {
    drawScene(now);
    Art.bubblesDone();
    if (handoff) drawHandoff(now);
    // Films step down too on a slow device (Nov 18: they never did, so a weak PC lagged only in films).
    watchSpeed(gap);
    return;
  }
  if (screen === 'play') {
    drawWorld(now);
    Art.bubblesDone();
    if (handoff) drawHandoff(now);
    if (melt) drawMelt(now);
    watchSpeed(gap);
    return;
  }
  // Menus cover the arena, so it only needs to tick over slowly behind them. The title screen's fight is on show, so a PC draws it more often.
  // The home page's fight is the show: every frame on a PC, 30 a second on a phone.
  if (now - drewOverlay < (screen === 'map' ? (isTouch ? 30 : 0) : screen === 'home' && !isTouch ? 30 : 66)) return;
  drewOverlay = now;
  // The pick has its own room behind it: the fight's leftovers would otherwise burst out when it closes.
  if (screen === 'pick') fxQueue.length = 0;
  else drawWorld(now);
  Art.bubblesDone();
  drawPortraits(now);
  const last = snaps[snaps.length - 1];
  if (screen === 'pick' && last) updatePick(last);
}

// If this device can't keep up, draw fewer pixels rather than drop frames. It only ever steps down, so it can't flicker.
function watchSpeed(gap) {
  // Dec 13: a frame up to 600 ms counts (only a pause, a hidden tab, is skipped), as at most 100 (one bake's hitch can't step a fast PC
  // down), and a window closes after 60 frames or 1000 counted, whichever comes first. With 200 ms and 60 frames, a device at 5 fps never
  // counted a frame and never stepped down (Larchfall on a slow laptop).
  if (gap > 600) return;
  slowSum += Math.min(gap, 100);
  if (++slowFrames < 60 && slowSum < 1000) return;
  const average = slowSum / slowFrames;
  slowSum = slowFrames = 0;
  // What a frame should take on this screen under the 14 ms cap: one beat at 60 Hz, two at 75 or 120, three at 144. Measured against a
  // flat 20 ms, a 75 or 144 Hz screen read as slow every time and stepped down to the floor.
  const due = rafBeat * Math.max(1, Math.ceil(14 / rafBeat - 0.1));
  const now = performance.now();
  slowStrikes = average > due * 1.2 ? slowStrikes + 1 : 0;
  fastWindows = average < due * 1.06 ? fastWindows + 1 : 0;
  if (slowStrikes >= 2 && quality > qualityFloor) {
    slowStrikes = fastWindows = 0;
    // Slow again soon after a step up: this device has found its level, so it stays there.
    if (now - steppedUpAt < 30000) noStepUp = true;
    nextQuality = Math.max(qualityFloor, quality * 0.8);
  } else if (fastWindows >= 5 && quality < bestQuality && !noStepUp) {
    fastWindows = 0;
    steppedUpAt = now;
    nextQuality = Math.min(bestQuality, quality / 0.8);
  }
}

function applyQuality(q) {
  quality = q;
  canvas.width = Math.round(view.w * q);
  canvas.height = Math.round(view.h * q);
  setSpriteScale(Math.min(2, Math.max(1, q)));
  Mech.setMechScale(q);
  if (!arena || arenaQ < q || arenaBox !== viewBox()) rebakeArena();
}

// ---------- The title screen: bots really play, in the page, with the real rules ----------
// Dec 10 (Adrian): behind the home page and its login card for everyone, a free-for-all of Extreme bots on a boss's own arena, the boss among
// them with their kit (campaign.js SHOW_FIGHTS), no sound, no titles; a new arena every minute or when the round ends. Phones run 2, not 4.
// Mine: the minute, the fade between arenas, the order (shuffled, never the same arena twice running).
const SHOW_MS = 60000;
let showKit = null;
let showBrains = null;
let showAt = 0;
let showNext = 0;

function newAttract() {
  const fights = SHOW_FIGHTS;
  showNext = (showNext + 1 + Math.floor(Math.random() * (fights.length - 1))) % fights.length;
  const stop = fights[showNext];
  attract = newGame();
  attract.pierce = true;
  attract.choice = stop.map;
  const others = Array.from({ length: HERO_COUNT }, (_, i) => i).filter((h) => h !== stop.hero && h !== MAE && h !== NINJA).sort(() => Math.random() - 0.5);
  const count = isTouch ? 2 : 4;
  // Slot 1 is the boss: the kits read game.players[1] as him and game.players[0] as whoever he's after.
  for (let id = 0; id < count; id++) {
    const hero = id === 1 ? stop.hero : others.pop();
    Object.assign(addPlayer(attract, id), { hero, h2: randomGear(hero), ready: true });
  }
  startRound(attract);
  showBrains = attract.players.map((p) => newBrain(p.id, LEVELS.extreme, -1));
  // shortcut: the kits aim at slot 0 only, not whoever's nearest; fine for a show, rework the kits if it reads wrong.
  const moves = movesKit(attract, stop);
  const wk = stop.kit && williamKit(attract, stop);
  showKit = { moves, wk };
  showAt = performance.now();
  snaps = [];
  clockOffset = null;
  syncMap(attract.map);
}

function showKeys(id) {
  const k = brainKeys(attract, showBrains[id]);
  return id === 1 && showKit.moves ? showKit.moves.keys(k) : k;
}

// Off the home page: the show stops, and the stop or film about to start gets its sound, shake and map back.
function stopAttract() {
  if (!attract) return;
  attract = showKit = showBrains = null;
  setQuiet(false);
  Fx.setNoShake(false);
  snaps = [];
  fxQueue = [];
  clockOffset = null;
  currentMap = -1;
  canvas.classList.remove('show-out');
}

function runAttract(now) {
  if (!attract) {
    setQuiet(true);
    Fx.setNoShake(true);
    newAttract();
    attractAt = now;
  }
  // A minute up, or the round over: fade out, the next arena under the black, fade in (the canvas's opacity, style.css).
  if (!canvas.classList.contains('show-out') && (attract.over > 0 || now - showAt > SHOW_MS)) {
    canvas.classList.add('show-out');
    setTimeout(() => {
      if (!attract) return;
      newAttract();
      canvas.classList.remove('show-out');
    }, 700);
  }
  let steps = 0;
  while (now - attractAt >= STEP_MS && steps < 3) {
    attractAt += STEP_MS;
    step(attract, showKeys);
    showKit.moves?.step();
    showKit.wk?.();
    steps++;
  }
  if (now - attractAt > 1000) attractAt = now;
  if (!steps) return;
  // The same copy of the world a real room would send.
  const s = JSON.parse(JSON.stringify({ ...snapshotOf(attract), ...(showKit.wk && { camp: { wk: showKit.wk.wk() } }) }));
  attract.fx = [];
  snaps.push(s);
  if (snaps.length > 12) snaps.shift();
  const sample = now - s.k * STEP_MS;
  clockOffset = clockOffset === null ? sample : clockOffset + (sample - clockOffset) * 0.05;
  for (const f of s.x) fxQueue.push({ f, at: now + VIEW_DELAY_MS });
}

function fit() {
  const cssW = innerWidth;
  const cssH = innerHeight;
  if (!cssW || !cssH) return;
  scale = Math.min(cssW / MIN_VIEW_W, cssH / ARENA_H);
  view.w = cssW / scale;
  view.h = cssH / scale;
  view.l = (W - view.w) / 2;
  // The floor stays at the bottom of the screen; any extra height is open air above.
  view.t = ARENA_H - view.h;
  Fx.setFxView(view);
  const dpr = devicePixelRatio || 1;
  // Phones start at 1.5 backing pixels per CSS pixel, not near-native 3x: a third of the pixels to fill (Adrian, Nov 23: speed over
  // sharpness, reversing Nov 16's "sharp over cheap"). A slow phone still steps down to qualityFloor.
  const best = Math.min(2, dpr * scale, isTouch ? 1.5 * scale : Infinity);
  qualityFloor = isTouch ? Math.min(best, 0.7) : Math.min(best, 1);
  bestQuality = best;
  applyQuality(quality && quality < best ? Math.max(quality, qualityFloor) : best);
  tilesDirty = true;
  trail?.fit();
}

// ---------- Screens and interface ----------

function setScreen(name) {
  if (screen === name) return;
  const from = screen;
  screen = name;
  document.body.dataset.screen = name;
  // Back to the map or the home mid-load: the frame loop stops holding there, so the card would stay.
  if ((name === 'map' || name === 'home') && loading?.card) $('loading-card').hidden = true;
  // A film's first frames build its pictures: the last picture held under the mark (Dec 11: the run's end into the climb froze 0.6 s bare).
  if (name === 'scene' && !loading) startLoading(true);
  // A fight can bring its own music (Mae's night).
  if (name === 'map' || name === 'home') dropBeat = false;
  const ride = dropBeat && name !== 'pick' && name !== 'lost';
  setSongLevel(ride && dropBeat === 'low' ? 0.45 : 1);
  // Rods' film leaves the water itself; anything else that takes the screen mid-dive mustn't stay muffled.
  setUnderwater(false);
  const sea = seaCarry && (name === 'map' || name === 'pick');
  if (!sea && name !== 'wait' && name !== 'play') seaCarry = false;
  // The blink of 'wait' between two parts of a campaign run keeps the music (Dec 6: it cut Juno's record into the old song).
  // Area 7 into 8 (Dec 7): Rootwater's song rides the black, the bag and the hand-off; the film takes it from there (perch.js).
  const keep = keepSong && name !== 'home';
  if (name === 'play' || name === 'home') keepSong = false;
  // Dec 11, later (Adrian): the Lobby has its own three songs (audio.js `lobbySong`), not the area's: back on it, one of them crossfades in
  // over 4 s; the menus off it (pick, practice) keep it; the next stop fades in over it, never a cut.
  const lobby = name === 'map' || name === 'home';
  // Through the blink of 'wait' too (a road: map, wait, play).
  if (from === 'map' || from === 'home') leftLobby = true;
  if (lobby && !ride && !sea && !holdSong && !keep) {
    setSong(lobbySong(), 0, 4);
  } else if (!(name === 'wait' && run) && !holdSong && !keep) {
    // Dec 11: a fight with an entrance leaves the music to it (its first frame picks the song): starting the fight's song here played a
    // split second of it before the entrance's (Ken's, Bourbon's). A film fades the last song out rather than cutting it.
    const ent = name === 'play' && run?.entrance && !run.road;
    setSong(ride ? rideSong() : sea ? 'none' : ent ? 'none' : name === 'play' ? playSong() : name === 'scene' ? 'none' : songNow(), 0, carrySong && name === 'play' ? CARRY_FADE : leftLobby ? 2 : ent || name === 'scene' ? 1.5 : 0);
  }
  if (name !== 'wait') leftLobby = false;
  if (name !== 'wait') carrySong = false;
  pickSig = '';
  releaseControls();
  if (name === 'pick') {
    browsed = false;
    tilesDirty = true;
    wantGear = me?.h2 ?? wantGear;
    setPickTab('heroes');
    browse(me?.hero ?? browsing, false);
  }
  if (name === 'home') tilesDirty = true;
}

function updateScreen() {
  if (!inGame) return setScreen(campaignPage ? (scene ? 'scene' : 'map') : 'home');
  if (screen === 'lost') return;
  const last = snaps[snaps.length - 1];
  // Same screen: the hero select until it starts, then the fight (a round's one-step pick between rounds never shows).
  if (local) return setScreen(local.picking ? 'lpick' : !last || !me ? 'wait' : 'play');
  if (!last || !me) return setScreen('wait');
  setScreen(last.pk > 0 || me.hero === null || changingHero ? 'pick' : 'play');
}

function showBanner(text, kind, stay = false, ms = 1100) {
  const b = $('banner');
  b.textContent = text;
  b.className = '';
  b.hidden = false;
  b.style.setProperty('--life', `${ms}ms`);
  void b.offsetWidth;
  b.className = `show ${kind}${stay ? ' stay' : ''}${kind === 'call' && misreads(text) ? ' ink-kv' : ''}`;
  clearTimeout(bannerTimer);
  if (!stay) bannerTimer = setTimeout(hideBanner, ms);
}

// An area's name as the War Room's card (Adrian, Nov 17): "AREA 5" over the name, a gold rule under it.
// `sub`: a line under the rule (a road's `sub`, the hidden cave's side-quest note), held long enough to read.
function showAreaTitle(area, name, sub) {
  // Held while the loading mark is up and shown once it goes (Adrian, Dec 12: the title sat on the black loading screen).
  if (loading) return void (loading.title = [area, name, sub]);
  showBanner('', 'area', false, AREA_NAME_MS + (sub ? readMs({ text: sub }) : 0));
  const el = (tag, text = '') => Object.assign(document.createElement(tag), { textContent: text });
  $('banner').replaceChildren(el('small', `AREA ${area}`), el('b', name), el('i'), ...(sub ? [el('p', sub)] : []));
}

function hideBanner() {
  $('banner').hidden = true;
}

function fitCanvas(c) {
  const r = c.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = Math.round(r.width * dpr);
  const h = Math.round(r.height * dpr);
  if (w && h && (c.width !== w || c.height !== h)) {
    c.width = w;
    c.height = h;
  }
}

function portrait(g, hero, color, t, gun = PISTOL, poster = false) {
  const c = g.canvas;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  // Room for the tallest hero: Dusk's hat.
  let size = Math.min(c.width, c.height * 1.05) / 80;
  // The Area end's poster stances (poster.js): a taller one (Ken's net overhead) shrinks to keep its top in the frame, feet where they were.
  const top = poster && posterTop(hero);
  if (top) {
    size = Math.min(size, (c.height * 0.48) / (-top - 34));
    const y = Math.min(c.height * 0.95, c.height / 2 + size * 34);
    if (drawPoster(g, { hero, color, x: c.width / 2 - size * (gun === SNIPER_GUN ? 14 : 2), y, scale: size, t })) return;
  }
  // A long gun sticks out in front, so its owner stands a little further back to stay centred.
  const x = c.width / 2 - size * (gun === SNIPER_GUN ? 16 : 3);
  // Stood in the middle of a tall frame rather than at its very bottom.
  const y = Math.min(c.height * 0.95, c.height / 2 + size * 34);
  // MAFIA's only stop is Area 3, The Boss (heroOf names him): his face, not his men's.
  drawHero(g, { hero, color, x, y, f: 1, vx: 0, ground: true, t, scale: size, preview: true, gun, boss: hero === MAFIA });
}

// Only the big picture of the hero you're reading about moves; the rest are drawn once.
function drawPortraits(now) {
  const color = COLORS[myId ?? 0];
  if (tilesDirty) {
    tilesDirty = false;
    for (const { g, hero } of tileArt) {
      if (!g.canvas.offsetParent) continue;
      fitCanvas(g.canvas);
      portrait(g, hero, '#8f8778', 0, gunFor(hero));
    }
  }
  if (screen === 'pick' && detailArt.canvas.offsetParent) {
    fitCanvas(detailArt.canvas);
    // On L's slot the picture plays that hero's second skill (Second.preview), from the top each time the slot is reached.
    const onL = onGear();
    if (!onL || lookHero !== browsing) lookAt = onL ? now : null;
    lookHero = onL ? browsing : null;
    if (!onL || !Second.preview(detailArt, browsing, lookAt, now)) portrait(detailArt, browsing, color, now, gunFor(browsing));
  }
}
let lookAt = null;
let lookHero = null;

// Browsing shows a hero's details; locking in is a separate press, so you can read them all first.
// Dec 13 (Adrian: "use the one we have on the same screen pvp area"): same screen's steps on this screen's own buttons. J on a hero goes
// to L's slot, left and right change its gear, J locks both in, K steps back (`pickNav`, `pressFocused`, `menuBack`).
// Dec 16 (Adrian): L is the hero's own second skill now, so there's only the one.
const gearsFor = (h) => [secondOf(h)];
const onGear = () => document.activeElement === $('op-l');
const heroTile = () => $('roster').querySelector('.browsing');
function browse(h, byHand = true) {
  browsing = h;
  browsingGear = secondOf(h);
  if (byHand) {
    browsed = true;
    unlockAudio();
    play('browse');
  }
  for (const tile of $('roster').children) tile.classList.toggle('browsing', Number(tile.dataset.h) === h);
  const hero = HEROES[h];
  $('op-name').textContent = hero.name;
  $('op-name').classList.toggle('ink-kv', misreads(hero.name));
  $('op-sub').textContent = hero.title ?? '';
  $('op-k-ico').innerHTML = gearIcon(h);
  $('op-k-name').textContent = GEAR[h][2];
  showLoadout();
}

// L's gear, one along.
function cycleGear(d) {
  if (gearsFor(browsing).length < 2) return;
  const all = gearsFor(browsing);
  wantGear = browsingGear = all[(all.indexOf(browsingGear) + d + all.length) % all.length];
  browsed = true;
  unlockAudio();
  play('browse');
  $('op-l').focus({ preventScroll: true });
  showLoadout();
}

// On L's slot the arrows change the gear, up goes back to your hero. True if it took the press.
function pickNav([dx, dy]) {
  if (!onGear() || dy > 0) return false;
  if (dx) cycleGear(dx);
  else focusOn(heroTile());
  return true;
}

// Tourney's K and V read as H and U: names with them go in Sora.
const misreads = (name) => /[KV]/.test(name);

function showLoadout() {
  $('op-l-ico').innerHTML = gearIcon(browsingGear);
  $('op-l-name').textContent = GEAR[browsingGear][2];
  pickSig = '';
}

// The room behind: online's Wire Room, Practice's training hall (backroom.js).
let pickRoom = null;
// The other seats. Online the room only learns a hero when it's locked in (Adrian's pick), so until then it's a "?".
function drawOther(el, p, last, invite) {
  const bot = !!practice;
  const known = p && !bot && p.hero !== null && (p.ready || !last.pk);
  const sig = p ? `${p.id}${known ? `:${p.hero}:${p.h2}:${p.ready}` : ''}` : `open${invite}`;
  if (el.dataset.sig === sig) return;
  el.dataset.sig = sig;
  // Practice has no one to wait for: a seat without a bot stays empty wall.
  el.style.visibility = !p && bot ? 'hidden' : '';
  el.dataset.state = !p ? 'empty' : bot ? 'bot' : p.ready ? 'ready' : 'hero';
  if (!p) {
    el.innerHTML = `<header class="lp-head"><span class="lp-dev">Open seat</span></header><div class="lp-join"><b>${invite ? 'Bring a friend' : 'Empty'}</b>${invite ? '<button class="key" type="button">Copy invite link</button>' : ''}</div>`;
    el.querySelector('button')?.addEventListener('click', copyInvite);
    return;
  }
  el.style.setProperty('--c', COLORS[p.id]);
  const n = p.id + 1;
  if (bot) el.innerHTML = unknownMarkup({ n, dev: `Bot · ${LEVELS[practice.level].label}`, state: 'Ready', name: 'CPU', line: 'A random hero each round' });
  else if (!known) el.innerHTML = unknownMarkup({ n, dev: 'Player', state: 'Choosing', name: 'Choosing', line: 'You see their hero once they lock in' });
  else {
    el.innerHTML = seatMarkup({ HEROES, GEAR, gearIcon }, { n, dev: 'Player', state: last.pk ? 'Ready' : 'In the fight', ready: p.ready, hero: p.hero, gear: p.h2 });
    seatArt(el, p.hero, COLORS[p.id], { portrait, gunFor });
  }
}

function updatePick(last) {
  (pickRoom ??= runBackRoom($('pick').querySelector('.lpick-room'), practice ? 'hall' : 'wire')).start();
  // Whatever you were looking at when the clock runs out is your pick.
  if (browsed && !sentAtClock && last.pk > 0 && last.pk <= 10 && me && !me.ready) {
    sentAtClock = true;
    sendHero(browsing);
  }
  const secs = Math.ceil(last.pk / STEPS_PER_SEC);
  const signature = `${secs}${last.p.map((p) => `${p.id}:${p.hero}:${p.h2}:${p.ready}`).join()}${changingHero}${browsing}:${browsingGear}${onGear()}|${last.ch}|${last.h}|${myId}|${pickTab}|${innerWidth}x${innerHeight}`;
  if (signature === pickSig) return;
  pickSig = signature;
  updateMap(last);
  const color = COLORS[myId ?? 0];
  const others = last.p.filter((p) => p.id !== myId).sort((a, b) => a.id - b.id);
  const ready = !changingHero && !!me?.ready;
  // What you're looking at is what you locked in.
  const locked = ready && me.hero === browsing && me.h2 === browsingGear;
  for (const tile of $('roster').children) {
    const h = Number(tile.dataset.h);
    const tags = last.p.filter((p) => !practice && p.id !== myId && p.ready && p.hero === h).map((p) => [p.id, `${p.id + 1}P`]);
    tile.classList.toggle('lit', h === browsing);
    tile.style.setProperty('--c', color);
    tile.querySelector('.lp-tags').innerHTML = [...(h === browsing ? [[myId ?? 0, 'You']] : []), ...tags].map(([id, text]) => `<i class="lp-tag t${id % 4}" style="--c:${COLORS[id]}">${text}</i>`).join('');
  }
  // Your card.
  const card = $('op-me');
  card.style.setProperty('--c', color);
  card.dataset.state = locked ? 'ready' : onGear() ? 'gear' : 'hero';
  $('op-pn').textContent = `P${(myId ?? 0) + 1}`;
  $('op-state').textContent = locked ? 'Ready' : onGear() ? 'Skill 2' : 'Choosing a hero';
  $('op-stamp').hidden = !locked;
  const about = GEAR[onGear() ? browsingGear : browsing];
  $('op-does').replaceChildren(Object.assign(document.createElement('b'), { textContent: about[2] }), ` ${about[5]}`);
  const firstOpen = others.length;
  for (const el of $('pick').querySelectorAll('[data-other]')) {
    const i = Number(el.dataset.other);
    drawOther(el, others[i], last, i === firstOpen);
  }
  // The line over it all, the count and who it waits for.
  const players = last.p.length;
  $('pick-rules').textContent = practice
    ? `Practice · ${practice.bots} ${LEVELS[practice.level].label} ${practice.bots === 1 ? 'bot' : 'bots'} · ${LIVES} lives each`
    : `Online · Room ${room} · ${players} of 4 players · ${LIVES} lives each`;
  const alone = players < 2;
  const waiting = last.p.filter((p) => !p.ready).map((p) => (p.id === myId ? 'you' : `P${p.id + 1}`));
  const counting = !practice && !alone && last.pk > 0;
  $('pick-count').hidden = !counting;
  $('pick-count').textContent = counting ? `Fight in ${secs}` : '';
  const status = practice
    ? 'The round starts when you lock in'
    : alone
      ? 'You’re alone here. Lock in to practise while you wait.'
      : !last.pk
        ? 'A round is on. Lock in to jump in.'
        : waiting.length
          ? `Waiting for ${waiting.join(', ')}`
          : 'Everyone’s ready';
  // Only on a change: it's read out.
  if ($('pick-status').textContent !== status) $('pick-status').textContent = status;
  $('lock').textContent = locked ? 'Locked in' : `Lock in ${HEROES[browsing].name}`;
}

// The map card under the heroes, and the host's list of maps in their place.
function updateMap(last) {
  const isHost = last.h === myId;
  const map = last.ch;
  $('pick-map').disabled = !isHost;
  $('pick-map-who').textContent = isHost ? 'Map' : `Map · ${last.h === null ? 'the host' : nameOf(last.h)} picks`;
  $('pick-map-name').textContent = map === null ? 'Random' : MAPS[map].name;
  $('pick-map-text').textContent = map === null ? 'A different map every round.' : `${MAP_BLURB[map] ?? 'From the Campaign'}.`;
  $('pick-map-any').hidden = map !== null;
  const art = $('pick-map-art');
  art.hidden = map === null;
  if (map !== null && art.offsetWidth && art.dataset.map !== String(map)) {
    art.dataset.map = map;
    Art.drawMapThumb(art, map);
  }
  for (const card of $('map-cards').children) {
    card.classList.toggle('picked', (card.dataset.map === '' ? null : Number(card.dataset.map)) === map);
    card.disabled = !isHost;
  }
  // The host left or passed on while the list was up.
  if (!isHost && pickTab === 'map') setPickTab('heroes');
}

function setPickTab(tab) {
  pickTab = tab;
  $('pick').dataset.tab = tab;
  if (tab === 'map' && !thumbsDrawn) {
    thumbsDrawn = true;
    for (const c of document.querySelectorAll('[data-thumb]')) Art.drawMapThumb(c, Number(c.dataset.thumb));
  }
}

function sendMap(map) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  unlockAudio();
  play('pick');
  const msg = JSON.stringify({ mp: map });
  delayed(() => ws.readyState === WebSocket.OPEN && ws.send(msg));
}

function closeMaps() {
  setPickTab('heroes');
  $('pick-map').focus({ focusVisible: true });
}

function buildMapCards() {
  for (const map of MAP_CARDS) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'map-card';
    card.dataset.map = map ?? '';
    const name = map === null ? 'Random' : MAPS[map].name;
    const blurb = map === null ? 'A new map every round' : MAP_BLURB[map] ?? 'From the Campaign';
    card.innerHTML = `<span class="map-art">${map === null ? '<span class="map-any">?</span>' : `<canvas data-thumb="${map}"></canvas>`}</span><span class="map-name">${name}</span><span class="map-blurb">${blurb}</span>`;
    card.addEventListener('click', () => {
      sendMap(map);
      closeMaps();
    });
    $('map-cards').append(card);
  }
  $('pick-map').addEventListener('click', () => {
    setPickTab('map');
    $('map-cards').querySelector('.picked')?.focus({ focusVisible: true });
  });
  $('pick-map-close').addEventListener('click', closeMaps);
  setPickTab('heroes');
}

function buildCards() {
  for (const i of ROSTER) {
    const h = HEROES[i];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'lp-tile otile';
    tile.dataset.h = i;
    tile.setAttribute('aria-label', `${h.full}: ${h.skill}`);
    tile.title = h.name;
    tile.innerHTML = '<canvas></canvas><span class="lp-tags"></span>';
    tile.addEventListener('click', () => browse(i));
    $('roster').append(tile);
    tileArt.push({ g: tile.querySelector('canvas').getContext('2d'), hero: i });
  }
  buildMapCards();
  $('lock').addEventListener('click', () => {
    if (isTouch) goFullscreen();
    sendHero(browsing);
  });
  $('op-l').addEventListener('click', (e) => cycleGear(e.target.id === 'op-l-prev' ? -1 : 1));
  browse(ROSTER[0], false);
}

// Corner stocks (Adrian, Dec 15; the Tale of the Tape's spine and plates before it): top left, you first, then the others, each a face
// in a ring, the name and the hearts. A road shows only its place (a phone's; a PC has it bottom right).
function hudPlate(p) {
  const mine = p.id === myId;
  const plate = document.createElement('div');
  plate.className = `plate${mine ? ' mine' : ''}`;
  plate.dataset.id = p.id;
  plate.style.setProperty('--team', COLORS[p.id]);
  plate.setAttribute('aria-label', `${mine ? 'You' : `Player ${p.id + 1}`}, ${p.hero === null ? 'choosing' : p.vq ? 'Vesper' : heroOf(p.hero).name}, ${p.lives} lives, ${p.wins} wins`);
  const name = document.createElement('span');
  name.className = 'plate-name';
  name.textContent = nameOf(p.id);
  name.classList.toggle('ink-kv', misreads(name.textContent));
  if (p.wins) name.append(Object.assign(document.createElement('span'), { className: 'wins', textContent: `★${p.wins}` }));
  const lives = document.createElement('span');
  lives.className = 'lives';
  for (let i = 0; i < Math.max(fullLives(p), p.lives); i++) lives.append(Object.assign(document.createElement('i'), { className: i < p.lives ? 'on' : '' }));
  const words = document.createElement('span');
  words.className = 'plate-words';
  words.append(name, lives);
  plate.append(hudFace(p), words);
  // Same screen (Dec 13): one screen for everyone, so each person's own dash, K and L sit under their plate, filling as they cool.
  if (local && !p.bot && p.hero !== null) {
    const cds = Object.assign(document.createElement('span'), { className: 'plate-cds' });
    cds.innerHTML = `<i data-k="dc">${DASH_ICON}</i><i data-k="cd">${gearIcon(p.hero)}</i><i data-k="cd2">${gearIcon(p.h2)}</i>`;
    plate.append(cds);
  }
  return plate;
}

// The plate's face: the hero drawn big into a round canvas, head in the middle (once per plate, on a lives change).
function hudFace(p) {
  const c = Object.assign(document.createElement('canvas'), { className: 'face', width: 128, height: 128 });
  if (p.hero === null) return c;
  const s = 128 / 40;
  drawHero(c.getContext('2d'), { hero: p.hero, color: COLORS[p.id], x: 64, y: 64 + s * HEAD_Y, f: 1, vx: 0, ground: true, t: 0, scale: s, preview: true, noGun: true, boss: p.hero === MAFIA });
  return c;
}
const HEAD_Y = 42;

// The area's number and place, as the bottom-right tag shows them ("Area 6 · Ken's Rise"); empty outside the campaign.
const areaTag = () => (run && !$('area-tag').hidden ? $('area-tag').textContent : '');
const areaParts = (tag = areaTag()) => tag.match(/^Area (\d+) · (.*)$/) ?? [];

function updateHud(last) {
  const tag = areaTag();
  const signature = last.p.map((p) => `${p.id}:${p.hero}:${p.lives}:${p.wins}`).join() + myId + tag;
  if (signature !== plateSig) {
    plateSig = signature;
    const [, , place] = areaParts(tag);
    const shown = run?.road ? [] : last.p.filter((p) => p.kind !== 'guard').sort((a, b) => (b.id === myId) - (a.id === myId));
    const plates = shown.map(hudPlate);
    if (run?.road && place) {
      const where = Object.assign(document.createElement('div'), { className: 'plate place', innerHTML: '<span class="plate-words"><span class="plate-name"></span></span>' });
      where.querySelector('.plate-name').textContent = place;
      where.querySelector('.plate-name').classList.toggle('ink-kv', misreads(place));
      plates.push(where);
    }
    $('plates').classList.toggle('many', shown.length > 2);
    $('plates').replaceChildren(...plates);
  }
  if (run?.stop?.mech) Mech.armourHud($('plates'), last.p.find((p) => p.mech), last.camp?.mc);
  if (local) for (const cell of $('plates').querySelectorAll('.plate-cds i')) {
    const p = last.p.find((o) => o.id === Number(cell.closest('.plate').dataset.id));
    if (!p) continue;
    const k = cell.dataset.k;
    const full = k === 'dc' ? DASH_CD : skillCd(p, k === 'cd' ? p.hero : p.h2);
    const left = Math.max(0, Math.min(1, (p[k] ?? 0) / full));
    cell.style.setProperty('--left', left.toFixed(2));
    cell.classList.toggle('ready', left === 0);
  }
  $('change-hero').hidden = last.p.length > 1 || !!run || !!local;
  const pingText = ping === null || practice ? '' : `${Math.round(ping / 10) * 10} ms${lag ? ` (+${lag} each way)` : ''}`;
  if ($('ping').textContent !== pingText && last.k % 30 === 0) $('ping').textContent = pingText;
  if (me) {
    updateSkill(me);
    updateDash(me);
    updateBuffs(me);
    updateRounds(me);
    updateRune(me);
  }
  // PvP and Practice. The campaign sets its own in onCamp.
  if (!run) setObjective('Last one standing');
}

// The most each crate effect has had since it was taken, for its ring; its icon as a picture, made once.
const crateFull = {};
const crateIcons = {};
function crateIcon(id) {
  if (!crateIcons[id]) {
    const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
    const g = c.getContext('2d');
    g.setTransform(3.6, 0, 0, 3.6, 48, 48);
    drawItemIcon(g, ITEMS.findIndex((it) => it.id === id));
    crateIcons[id] = c.toDataURL();
  }
  return crateIcons[id];
}

function updateBuffs(p) {
  const secs = (n) => Math.ceil(n / STEPS_PER_SEC);
  const chips = [];
  if (p.iv > 0) chips.push(['good', `Hidden ${secs(p.iv)}s`]);
  if (p.gun !== PISTOL) chips.push(['gun', `${GUNS[p.gun].name} ${p.ammo}`]);
  if (p.gd > 0) chips.push(['good', `Guard ${Math.ceil(guardLeft(p) - 1e-9)} · ${secs(p.gd)}s`]);
  if (p.sp > 0) chips.push(['good', `Speed ${secs(p.sp)}s`]);
  if (p.sm > 0) chips.push(['good', `Small ${secs(p.sm)}s`]);
  if (p.gh > 0) chips.push(['good', `Shadow ${secs(p.gh)}s`]);
  // What a crate gave you (Dec 14): its icon, a ring round it running out.
  for (const [id, n] of [['shield', p.sh], ['heavy', p.hv], ['boots', p.rb], ['golden', p.gb], ['giant', p.gi], ['lowg', p.lg], ['borrow', p.bgw === 1 ? p.bgt : 0], ['adren', p.adr]]) {
    if (!(n > 0)) {
      delete crateFull[id];
      continue;
    }
    crateFull[id] = Math.max(crateFull[id] ?? 0, n);
    chips.push(['crate', id === 'shield' ? n : secs(n), id, (secs(n) * STEPS_PER_SEC) / Math.max(crateFull[id], STEPS_PER_SEC)]);
  }
  if (p.bl > 0) chips.push(['bad', `Blinded ${secs(p.bl)}s`]);
  if (p.dz > 0) chips.push(['bad', `Dazzled ${secs(p.dz)}s`]);
  if (p.jw > 0) chips.push(['bad', `Held ${secs(p.jw)}s`]);
  if (p.tr > 0) chips.push(['bad', `Slowed ${secs(p.tr)}s`]);
  if (p.fz > 0) chips.push(['bad', `Frozen ${secs(p.fz)}s`]);
  if (p.ss > 0 || p.ls > 0) chips.push(['bad', `Slowed ${secs(Math.max(p.ss, p.ls ?? 0))}s`]);
  // Not in Area 7's croc's jaws (rootrun.js holds you with `hk` there).
  if (p.hk > 0 && !(run?.road?.root && [snaps.at(-1)?.camp?.rw?.cp, snaps.at(-1)?.camp?.rw?.cq, ...(snaps.at(-1)?.camp?.rw?.cg ?? [])].some((c) => c?.[9] && c[5] === p.id))) chips.push(['bad', `Stunned ${secs(p.hk)}s`]);
  if (p.bk > 0) chips.push(['good', `Motorcycle ${secs(p.bk)}s`]);
  const signature = chips.join();
  if (signature === buffSig) return;
  buffSig = signature;
  $('buffs').replaceChildren(
    ...chips.map(([kind, label, item, left]) => {
      const chip = document.createElement('span');
      chip.className = `buff ${kind}`;
      chip.textContent = label;
      if (item) {
        chip.title = ITEMS.find((it) => it.id === item).name;
        chip.style.setProperty('--left', item === 'shield' ? label / crateFull[item] : Math.min(1, left));
        chip.prepend(Object.assign(new Image(), { src: crateIcon(item), alt: chip.title }));
      }
      return chip;
    }),
  );
}

// Each gear's ring colour on the PC circles, in hero order, taken from its painted icon (mine, Nov 8). Purple is VI's alone.
const RING = ['#ffd35c', '#d9b77a', '#c98a4a', '#5fd4ff', '#57e3c4', '#ff5a4d', '#5b7bff', '#d79a4a', '#ff7aa8', '#b8c2cc', '#3fb8c9', '#e8463a', '#6fcf4a', '#9fe3ff', '#dfe6ee', '#8fa8c8', '#3aa8e0', '#ff9a3d', '#c6e84a', '#b07cff', '#e8505b'];
RING[MAFIA] = '#d9b44a';

// The line over your status, bottom left: what you're here to do. Written only when it changes.
function setObjective(text) {
  const el = $('objective');
  if (el.textContent === text && el.hidden === !text) return;
  el.textContent = text;
  el.hidden = !text;
}

// Campaign phases: fight, absorb, or the road's own goal. Wording mine, unconfirmed.
function campObjective(ph, c) {
  if (run.road) {
    if (ph === 'caught' || ph === 'cell') return 'Break out';
    if (ph === 'walk' || ph === 'lift') return '';
    // Only near the lift: a respawn past it never rode it, and the line stayed up the whole road (Dec 12).
    if (run.road.lift && !c?.dn && (!me || me.x < run.road.lift.x + 400)) return 'Take the lift down';
    // Area 2's counting house: the four, then the key, then the door. Wording mine.
    if (run.road.bank) return c?.bk?.hk ? 'Unlock the winery door' : c?.bk?.key ? 'Take the key' : `Knock out his men (${c?.bk?.co ?? 0}/4)`;
    // road.goal is where the road ends, not words.
    // Area 9: the last gate looks like any other.
    if (run.road.moss) return 'Open the gates';
    // Lantern Row's right side says where you are going (Dec 11, wording mine, unseen).
    if (run.road.town && me) {
      const t = run.road.town;
      if (me.x >= t.stair) return 'Climb to the valley gate';
      // (Dec 17: the firewall is walkable, so no 'Climb the fire tower' on its roof.)
      if (me.x >= t.roofs) return 'Cross the roofs';
    }
    return run.road.stealth ? 'Stay unseen' : 'Reach the end';
  }
  if (ph === 'claim') return 'Absorb the power';
  if (ph === 'climb') return run.stop.keep ? 'Reach the keep' : 'Reach the shrine';
  return ph === 'intro' || ph === 'fight' ? `Knock ${campaignName()} out` : '';
}

// The two gear buttons: K your hero's own, L the gear you added (the campaign since Dec 10: K your gear, L the rifle). Each redraws only when what it shows changes.
const SLOTS = [
  { id: 'skill', kind: (p) => gearOf(p, 0), cd: 'cd', sig: '' },
  { id: 'skill2', kind: (p) => p.h2, cd: 'cd2', sig: '' },
];
// Shots left (Adrian, Nov 13): Shade's bolts while she's hidden, the Sniper's rifle rounds while he holds it. [count, mark] or null.
const shotsLeft = (p) => ((p.iv > 0 || p.vr > 0) && p.vb > 0 ? [p.vb, 'flame'] : p.gun === SNIPER_GUN && p.ammo > 0 ? [p.ammo, 'bullet'] : null);

function updateSkill(p) {
  if (p.hero === null) return;
  for (const slot of SLOTS) {
    const kind = slot.kind(p);
    const btn = $(slot.id);
    // No gear on that slot (the campaign's K before Juno): no button.
    btn.hidden = kind === null || kind === undefined;
    if (btn.hidden) continue;
    const cd = p[slot.cd] ?? 0;
    // Four skills have a second press, with its own clock and its own name on the button.
    const second = kind === NINJA && p.st > 0 ? [p.st, Math.round(tune(p, NINJA, 'log') * STEPS_PER_SEC), 'Swap back'] : kind === CASSIO && p.bk > 0 ? [p.bk, tuneSteps(p, CASSIO, 'time'), 'Throw bike'] : kind === DEXTAR && p.mr > 0 ? [p.mr, tuneSteps(p, DEXTAR, 'time'), 'Teleport'] : kind === MAE && p.ub > 0 ? [p.ub, Math.round(tune(p, MAE, 'life') * STEPS_PER_SEC), 'Teleport'] : null;
    const armed = !!second;
    const cooling = !armed && cd > 0;
    if (armed || cooling) btn.style.setProperty('--left', (armed ? second[0] / second[1] : cd / (ownWait(kind) ?? skillCd(p, kind))).toFixed(3));
    const seconds = armed ? Math.ceil(second[0] / STEPS_PER_SEC) : skillWait(kind, cd);
    // Only on the button whose gear gave the shots.
    const shots = shotsLeft(p);
    const left = shots && (shots[1] === 'flame' ? kind === SHADE : kind === SNIPER) ? shots[0] : 0;
    const signature = [kind, armed, cooling, seconds, left].join();
    if (signature === slot.sig) continue;
    slot.sig = signature;
    if (kind !== Number(btn.dataset.hero)) {
      btn.dataset.hero = kind;
      btn.className = `skill-btn tone-${toneOf(HEROES[kind])}`;
      btn.style.setProperty('--ring', RING[kind]);
      btn.querySelector('.skill-icon').innerHTML = gearIcon(kind);
    }
    btn.classList.toggle('armed', armed);
    btn.classList.toggle('cooling', cooling);
    btn.classList.toggle('ready', !armed && !cooling);
    btn.querySelector('.skill-num').textContent = cooling && !left ? seconds : '';
    const count = btn.querySelector('.skill-count');
    count.textContent = left || '';
    count.hidden = !left;
    btn.querySelector('.skill-dots').innerHTML = '<i></i>'.repeat(Math.min(left, 9));
    btn.dataset.ammo = kind === SHADE ? 'flame' : 'bullet';
    const name = armed ? `${second[2]} ${seconds}` : HEROES[kind].skill;
    btn.querySelector('.skill-name').textContent = name;
    btn.setAttribute('aria-label', (cooling ? `${name}, ready in ${seconds} seconds` : `${name}, ready`) + (left ? `, ${left} shots left` : ''));
  }
}

// Real seconds until a skill is back. A road cools it faster (Emman's traps have their own short wait there), so the plain count would read 5x too long.
const skillWait = (kind, cd) => Math.ceil(cd / STEPS_PER_SEC / (run?.road && kind !== POACHER && !ownWait(kind) ? 1 + ROAD_COOL : 1));
// A road that gives a skill its own real wait: Rods' hook on Area 10, Shade's vanish on Area 12.
const ownWait = (kind) => (!run?.road ? null : kind === ANGLER ? ROAD_HOOK_CD : kind === SHADE && run.road.stealth ? ROAD_VANISH_CD : null);

// The pistol's magazine (Adrian, Nov 22): shown while the pistol is in your hand. Another gun has its own count in the buffs.
// A world without `pm` (a Worker not yet redeployed) shows a full magazine.
let roundsSig = '';
// The rune you carry (Dec 12, Adrian: small and quiet): its icon, dim; lit while it's doing something (Heavy Round's last round, Final
// Stand's last life). Its name on hover.
let runeSig = '';
function updateRune(p) {
  const id = RUNES[p.rn] ? p.rn : '';
  const chip = $('rune-chip');
  chip.classList.toggle('live', (id === 'heavy' && p.gun === PISTOL && p.pm === 1) || (id === 'stand' && p.lives === 1));
  if (id === runeSig) return;
  runeSig = id;
  chip.hidden = !id;
  chip.title = id ? `${RUNES[id].name}: ${RUNES[id].line}` : '';
  if (id) runeIcon(chip.querySelector('canvas'), id);
}

function updateRounds(p) {
  const { mag, reload } = GUNS[PISTOL];
  const show = p.hero !== null && p.gun === PISTOL && !(p.iv > 0 || p.vr > 0);
  const left = p.pm ?? mag;
  const rl = p.pr ?? 0;
  const signature = show ? `${left},${rl}` : '';
  if (signature === roundsSig) return;
  if (rl > 0 && !/,[1-9]/.test(roundsSig)) play('reload');
  roundsSig = signature;
  const el = $('rounds');
  el.hidden = !show;
  if (!show) return;
  const pips = $('rounds-pips');
  if (pips.childElementCount !== mag) pips.innerHTML = '<i></i>'.repeat(mag);
  [...pips.children].forEach((r, i) => r.classList.toggle('spent', i >= left));
  // A PC shows the count as a number (Tale of the Tape), a phone keeps the pips (tape.css).
  $('rounds-num').firstChild.textContent = left;
  $('rounds-num').lastChild.textContent = `/ ${mag}`;
  el.style.setProperty('--r', rl > 0 ? (1 - rl / reload).toFixed(2) : '0');
}

function updateDash(p) {
  const btn = $('dash');
  const cooling = p.dc > 0;
  if (cooling) btn.style.setProperty('--left', (p.dc / DASH_CD).toFixed(3));
  const seconds = Math.ceil(p.dc / STEPS_PER_SEC / (run?.road?.dashCool ?? 1));
  if (seconds === dashSig) return;
  dashSig = seconds;
  btn.classList.toggle('cooling', cooling);
  $('dash-num').textContent = cooling ? seconds : '';
  btn.setAttribute('aria-label', cooling ? `Dash, ready in ${seconds} seconds` : 'Dash, ready');
}

// ---------- Input ----------

function updateKeys() {
  const next = [...held].reduce((all, code) => all | KEYS[code], touchKeys | buttonKeys);
  if (next !== keys) inputChanged = true;
  keys = next;
}

function setMenu(open) {
  $('menu').hidden = !open;
  $('menu-open').setAttribute('aria-expanded', String(open));
  // A film pauses under the menu (Adrian, Nov 17: pause anywhere).
  $('menu-close').ariaLabel = scene || run?.entrance ? 'Resume' : 'Back to the fight';
  syncFreeze();
  // A key held going in shouldn't still count coming out, and focus left on a menu button would swallow Space.
  releaseControls();
  if (!open) document.activeElement?.blur?.();
}

// ---------- The keyboard in menus ----------
// W A S D or the arrows move between buttons, J or Enter presses, K goes back, Escape opens the menu. These are the keys a controller will send too.
const MENU_LAYERS = ['skip-ask', 'settings', 'account', 'found', 'bag-lesson', 'menu', 'stop-end', 'status', 'pick', 'name-box', 'diff', 'pf-pop', 'prefight', 'slot-ask', 'squad', 'pc-signin', 'pcard', 'shop-soon', 'vesper-event', 'mail', 'trail', 'home'];
const NAV_KEYS = { [KEY.LEFT]: [-1, 0], [KEY.RIGHT]: [1, 0], [KEY.JUMP]: [0, -1], [KEY.DOWN]: [0, 1] };
const CARD_KEYS = new Set(['KeyJ', 'KeyX', 'Enter', 'Space']);
const onScreen = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

// What the keys act on right now, or nothing when you're simply playing. A layer with no buttons, like the round results, doesn't count.
function menuLayer() {
  for (const id of MENU_LAYERS) {
    const el = $(id);
    if (el.hidden || !onScreen(el)) continue;
    // Not what sits asleep behind a modal (the Lobby under its views, Dec 12).
    const targets = [...el.querySelectorAll('button, a[href], input')].filter((t) => !t.disabled && onScreen(t) && !t.closest('[inert]'));
    if (targets.length) return { el, targets };
  }
  return null;
}

// The hero or stop you're on, or else the screen's main button.
const menuDefault = ({ targets }) => targets.find((t) => t.matches('.otile.browsing, .gear-tile.chosen, .picked')) ?? targets.find((t) => t.matches('.key-gold')) ?? targets[0];

// The chooser (Adrian, Nov 5): left and right only ever walk the heroes, up is Back and down is Fight.
// The bag (Adrian, Nov 8): the arrows walk only the gear grid, by rows and columns. K or L puts the gear in that slot, J fights, Esc is Back.
function squadFocus(dx, dy) {
  const tiles = [...$('squad-roster').querySelectorAll('button')];
  // Gear (Dec 12): right off the grid's right edge goes to the level row; left and right walk it, any other way goes back.
  // Dec 13 (Adrian: "fix the gear movements of wasd"): nothing wraps; a way with nothing on it stays put (menuKey's bump).
  const lvs = [...$('squad-lv').querySelectorAll('button')].filter(onScreen);
  const lv = lvs.indexOf(document.activeElement);
  const current = tiles.find((t) => t.matches('.browsing')) ?? tiles[0];
  if (lv >= 0) {
    if (dx && lvs[lv + dx]) return lvs[lv + dx].click(), lvs[lv + dx].focus({ focusVisible: true });
    // Left off its first level goes back to the grid; up, down and right off its end go nowhere.
    if (dx < 0 && current) focusOn(current);
    return;
  }
  const at = tiles.indexOf(document.activeElement);
  if (at < 0) return current && focusOn(current);
  const cols = Math.max(1, tiles.filter((t) => t.offsetTop === tiles[0].offsetTop).length);
  const col = at % cols;
  if (dx < 0 && col === 0) return;
  if (dx > 0 && (col === cols - 1 || at === tiles.length - 1)) return lvs.length && (lvs.find((b) => b.matches('.on')) ?? lvs[0]).focus({ focusVisible: true });
  if (dx) return focusOn(tiles[at + dx]);
  const to = at + dy * cols;
  if (to >= 0 && to < tiles.length) return focusOn(tiles[to]);
  // A short last row: down from above it lands on its last tile.
  if (dy > 0 && Math.floor(at / cols) < Math.floor((tiles.length - 1) / cols)) focusOn(tiles[tiles.length - 1]);
}

function moveFocus(layer, [dx, dy]) {
  // Clothes are cards of pieces, not one grid: they walk by place like any menu.
  if (layer.el.id === 'squad' && layer.el.dataset.tab !== 'clothes') return squadFocus(dx, dy);
  const from = document.activeElement;
  if (!layer.targets.includes(from)) return focusOn(menuDefault(layer));
  // Dec 13 (Adrian: "if i click left it moves to something that isn't the left of it ... nothing on the right, nothing moves"): first
  // whatever shares your lane (overlaps you across the move), the nearest edge; failing that, only what's within 45° of straight on.
  const a = from.getBoundingClientRect();
  let lane = null;
  let laneScore = Infinity;
  let cone = null;
  let coneScore = Infinity;
  for (const t of layer.targets) {
    const b = t.getBoundingClientRect();
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height / 2 - (a.top + a.height / 2);
    const along = x * dx + y * dy;
    if (t === from || along <= 4) continue;
    const perp = Math.abs(x * dy + y * dx);
    const overlap = dx ? Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) : Math.min(a.right, b.right) - Math.max(a.left, b.left);
    if (overlap > 2) {
      const gap = dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom;
      const score = Math.max(0, gap) + perp * 0.5;
      if (score < laneScore) (lane = t), (laneScore = score);
    } else if (perp < along && along + perp * 2 < coneScore) (cone = t), (coneScore = along + perp * 2);
  }
  if (lane ?? cone) focusOn(lane ?? cone);
}

function focusOn(el) {
  // preventScroll: a plain focus jumps the map there at once, and that was the teleport. A stop's click swipes it there instead.
  el.focus({ focusVisible: true, preventScroll: true });
  const onMap = el.closest('.as-browse');
  if (!onMap) el.scrollIntoView({ block: 'nearest', inline: 'center' });
  // Landing on a hero or a stop shows it, the way a click does. Choosing it is J. In the bag, landing on gear only shows it (its focus does that).
  if ((el.matches('.otile, .gear-tile') && !el.matches('.squad-hero, .squad-cloth, .pf-item')) || onMap) {
    // Only showing it: the move's tick, not a press's sound.
    browsingClick = true;
    el.click();
    browsingClick = false;
  }
}

function pressFocused(layer) {
  // The bag (Dec 12): J presses what you're on: gear goes in the picked slot, a level shows that level.
  if (layer.el.id === 'squad') return (layer.targets.includes(document.activeElement) ? document.activeElement : $('squad-close')).click();
  const el = layer.targets.includes(document.activeElement) ? document.activeElement : menuDefault(layer);
  // J on gear in the bag puts it in the picked slot. Fight is its own button.
  if (el.matches('.squad-hero, .pf-item')) el.click();
  // The pick: J on a hero goes on to L's gear, J there locks both in.
  else if (el.matches('.otile')) $('op-l').focus({ focusVisible: true }), play('pick');
  else if (el.id === 'op-l') $('lock').click();
  else if (el.closest('.as-browse')) $('trail-go').click();
  else if (el.tagName === 'INPUT') el.focus();
  else el.click();
}

// The menus' sounds (Dec 11, Adrian: tiny, subtle, every screen, in game too; audio.js `tick`, `pick`, `back`): a press on any button,
// Back and Close lower. The fight's own touch controls stay silent. After the button's own handler, so
// one that already played a sound (a gear equipped) isn't doubled (audio.js's shared gap).
let browsingClick = false;
const silentKey = (b) => /^(shoot|jump|dash|skill|skill2)$/.test(b.id) || !!b.closest('#pad, #stick');
const backKey = (b) => b.matches('.locked, .has-k, .hub-back-btn, .ink-x, #leave, #menu-close') || /-(back|close)$/.test(b.id);
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('button, a[href]');
  if (b && !b.disabled && !silentKey(b)) play(browsingClick ? 'tick' : backKey(b) ? 'back' : 'pick');
});
// No tick on mouse hover (Dec 12, Adrian): only keys and the pad tick as the highlight moves.

function menuBack(layer) {
  if (layer.el.id === 'pick') {
    if (pickTab === 'map') closeMaps();
    // Locked in: back to L's gear. On it: back to the heroes.
    else if (!onGear() && me?.ready && document.activeElement === document.body) $('op-l').focus({ focusVisible: true });
    else focusOn(heroTile());
    return play('back');
  }
  const back = { 'skip-ask': $('skip-no'), settings: $('settings-close'), account: $('account-back'), menu: campaignPage ? $('leave') : $('menu-close'), 'stop-end': $('end-map'), 'pf-pop': $('pf-pop-back'), prefight: $('pf-back'), 'name-box': [$('name-back'), $('name-close')].find(onScreen), diff: $('diff-back'), squad: $('squad-close'), 'slot-ask': $('slot-ask-close'), pcard: $('pc-back'), 'shop-soon': $('shop-back'), 'vesper-event': $('event-back'), mail: $('mail-back'), trail: [...$('trail').querySelectorAll('.hub-back-btn')].find(onScreen), home: $('practice-back') }[layer.el.id];
  if (back && onScreen(back)) back.click();
}

// True if a menu took the key, so it never reaches the game behind it.
function menuKey(e) {
  if (e.code !== 'Enter' && !(e.code in KEYS)) return false;
  const layer = menuLayer();
  if (!layer) return false;
  // Space on a focused button presses it by itself.
  if (e.code === 'Space') return true;
  e.preventDefault();
  const key = KEYS[e.code];
  if (key in NAV_KEYS) {
    if (layer.el.id === 'pick' && pickNav(NAV_KEYS[key])) return true;
    const was = document.activeElement;
    moveFocus(layer, NAV_KEYS[key]);
    if (document.activeElement !== was) play('tick');
    else if (!e.repeat) play('bump');
  }
  else if (e.repeat) return true;
  // The bag (Dec 13, Adrian: "K should always be back"): J on gear asks which slot (trail.js `askSlot`); K closes, never equips.
  else if (e.code === 'Enter' || key === KEY.SHOOT) pressFocused(layer);
  else if (key === BACK) menuBack(layer);
  return true;
}

addEventListener('keydown', (e) => {
  unlockAudio();
  // The gear levels panel takes its own keys (Escape closes it); nothing behind it moves.
  if (levelsOpen()) return;
  // Escape closes Settings, and only Settings: the fight menu under it stays open.
  if (e.code === 'Escape' && settingsOpen()) {
    if (!e.repeat) closeSettings();
    return;
  }
  // The skip box takes every key while it's up, as a menu (Adrian, Dec 13): WASD or the arrows move, J presses, K or Escape keeps watching.
  if (askSkip) {
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) answerSkip(false);
    } else if (!menuKey(e)) e.preventDefault();
    return;
  }
  if (e.target.tagName === 'INPUT') {
    if (e.code === 'Escape') e.target.blur();
    return;
  }
  // E opens your bag on the campaign map (Adrian, Nov 8). In the bag, E flips between Gear and Clothes.
  if (e.code === 'KeyE' && screen === 'map' && trail && !e.repeat) return trail.bag();
  if (e.code === 'KeyE' && screen === 'play' && !e.repeat) return openGameBag();
  // L swaps the home page's Deck and List (Dec 8).
  if (KEYS[e.code] === KEY.SKILL2 && screen === 'map' && trail && !e.repeat && trail.view()) return;
  if (!run?.card && $('menu').hidden && KEYS[e.code] === KEY.SHOOT && boxReading()) {
    if (!e.repeat) skipLine();
    return;
  }
  // A dash card (the Old Drain's, Dec 11): only the dash closes it, and the press goes on to make the dash.
  if (run?.card?.dash && $('menu').hidden) {
    if (KEYS[e.code] === KEY.DASH && !e.repeat) closeCard();
    else if (CARD_KEYS.has(e.code)) {
      e.preventDefault();
      return;
    }
  }
  if (run?.card && $('menu').hidden && CARD_KEYS.has(e.code)) {
    e.preventDefault();
    if (!e.repeat) closeCard();
    return;
  }
  if (e.code === 'Escape' && (!inGame || !$('squad').hidden)) {
    const back = [$('slot-ask-close'), $('diff-back'), $('squad-close')].find(onScreen);
    if (back) return back.click();
  }
  // I is dash now, so only Escape opens the menu mid-fight. In a film it asks to skip, or pauses where there's no skip (frame()).
  if (e.code === 'Escape' && (inGame || scene)) {
    if (e.repeat) return;
    if ($('menu').hidden && (filmOn() || run?.talk)) (escTap = SKIP), (escWait = false);
    else setMenu($('menu').hidden);
    return;
  }
  if (screen === 'pick' && /^Digit\d$/.test(e.code)) return browse(ROSTER[(Number(e.code[5]) + 9) % 10]);
  if (menuKey(e)) return;
  // Space on a focused button should press the button, not jump.
  if (!(e.code in KEYS) || (e.code === 'Space' && e.target.tagName === 'BUTTON')) return;
  e.preventDefault();
  // A key that just pressed a button or closed a card has done its job until you let go, so holding J doesn't fire.
  if (e.repeat && !held.has(e.code)) return;
  held.add(e.code);
  updateKeys();
});
addEventListener('keyup', (e) => {
  held.delete(e.code);
  updateKeys();
});
addEventListener('pointerdown', unlockAudio, { passive: true });

// Phone controls: the joystick or the 4-way pad bottom left, hold to fire and tap the skill bottom right.
const MOVE_KEYS = KEY.LEFT | KEY.RIGHT | KEY.JUMP | KEY.DOWN;
const pads = [];

// square = the pad's arrows: every point of its box counts, so a tap on the edge of an arrow is never lost.
function bindPad(el, toKeys, onMove, square) {
  let box = null;
  const pad = {
    pointer: null,
    release() {
      pad.pointer = null;
      el.classList.remove('held');
      onMove(0, 0, 0);
      touchKeys &= ~MOVE_KEYS;
      updateKeys();
    },
  };
  const move = (e) => {
    const radius = box.width / 2;
    let dx = (e.clientX - box.left - radius) / radius;
    let dy = (e.clientY - box.top - radius) / radius;
    if (!square) {
      const far = Math.hypot(dx, dy);
      if (far > 1) {
        dx /= far;
        dy /= far;
      }
    }
    const bits = toKeys(dx, dy);
    onMove(dx, dy, bits);
    const next = (touchKeys & ~MOVE_KEYS) | bits;
    if (next !== touchKeys) {
      touchKeys = next;
      updateKeys();
    }
  };
  el.addEventListener('pointerdown', (e) => {
    if (pad.pointer !== null) return;
    e.preventDefault();
    pad.pointer = e.pointerId;
    // The pad's diagonals show while a thumb is on it (style.css `held`).
    el.classList.add('held');
    box = el.getBoundingClientRect();
    el.setPointerCapture(e.pointerId);
    move(e);
  });
  el.addEventListener('pointermove', (e) => e.pointerId === pad.pointer && move(e));
  // A control that disappears mid-press loses its pointer, and must not stay held.
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    el.addEventListener(type, (e) => e.pointerId === pad.pointer && pad.release());
  }
  pads.push(pad);
}

const knob = $('knob');
bindPad($('stick'), stickKeys, (dx, dy) => {
  knob.style.transform = dx || dy ? `translate3d(${dx * 40}px, ${dy * 40}px, 0)` : '';
});
const arrows = [...$('pad').querySelectorAll('[data-key]')];
// A diagonal names two keys ('JUMP LEFT'), lit only when both are held.
for (const arrow of arrows) arrow.bits = arrow.dataset.key.split(' ').reduce((m, k) => m | KEY[k], 0);
let litArrows = 0;
bindPad(
  $('pad'),
  padKeys,
  (dx, dy, bits) => {
    if (bits === litArrows) return;
    litArrows = bits;
    for (const arrow of arrows) arrow.classList.toggle('on', (bits & arrow.bits) === arrow.bits);
  },
  true,
);

function holdButton(el, bit) {
  const set = (on) => {
    el.classList.toggle('on', on);
    buttonKeys = on ? buttonKeys | bit : buttonKeys & ~bit;
    updateKeys();
  };
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    set(true);
    // The ultimate is the one button that buzzes (Adrian, Nov 6). Nothing else vibrates.
    if (bit === KEY.SKILL) navigator.vibrate?.(30);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, () => set(false));
  return set;
}
const setShoot = holdButton($('shoot'), KEY.SHOOT);
const setSkill = holdButton($('skill'), KEY.SKILL);
const setSkill2 = holdButton($('skill2'), KEY.SKILL2);
const setDash = holdButton($('dash'), KEY.DASH);
const setJump = holdButton($('jump'), KEY.JUMP);
$('dash-icon').innerHTML = DASH_ICON;
$('bag-key').addEventListener('click', () => openGameBag());

// Your bag mid-fight or mid-road (Dec 10, Adrian): E or the Bag key. Gear and clothes change, runes stay (trail.js says so); the game
// waits while it's open, and a slot whose gear changed comes back on its full cooldown (campaign.js `swapGear`).
function openGameBag() {
  if (!run || run.card || !trail || askSkip || screen !== 'play') return;
  // Open, it closes; under any other panel (the menu, the end, Settings, a found card) it waits.
  if ($('squad').hidden && (menuLayer() || settingsOpen() || levelsOpen())) return;
  // Area 13: the bag's in the chest until you find it.
  if ($('squad').hidden && bagGone()) return showBanner('NO BAG', 'call');
  releaseControls();
  // A road locks L to the gear it teaches; The Pass (the plain rifle, `as` SNIPER) locks both. The same rule as createRoad's.
  const roadGear = run.road && !run.stop.own ? (run.road.as ?? run.stop.as ?? SNIPER) : null;
  // onGear and onWear keep `save` current, so the close only tells the room.
  trail.bagInGame(save, roadGear, () => {
    ws?.send(JSON.stringify({ gear: { k: save.gearK, l: save.gear } }));
    releaseControls();
    document.activeElement?.blur?.();
    syncFreeze();
  });
  syncFreeze();
}

// Area 13: no bag on his back from the cage until the chest gives it him.
function bagGone() {
  const cc = run?.road?.clock && snaps[snaps.length - 1]?.camp;
  return !!cc && !cc.lt && (cc.ph === 'cell' || cc.ph === 'road' || cc.ph === 'gate' || (cc.ph === 'trophy' && cc.pt < BAG_AT));
}

function releaseControls() {
  held.clear();
  for (const pad of pads) pad.release();
  setShoot(false);
  setSkill(false);
  setSkill2(false);
  setDash(false);
  setJump(false);
}

// A long press must not open the phone's menu mid-fight, nor two taps zoom the page.
// No right-click menu, and the devtools keys are blocked (Adrian, Dec 8) except for the dev name. Only a deterrent: the browser menu still opens devtools.
addEventListener('contextmenu', (e) => (isTouch || !isDev(save)) && e.preventDefault());
addEventListener('keydown', (e) => {
  const k = e.key.toUpperCase();
  if (isDev(save)) return;
  if (k === 'F12' || (e.ctrlKey && e.shiftKey && 'IJC'.includes(k)) || (e.ctrlKey && k === 'U')) e.preventDefault();
}, true);
addEventListener('dragstart', (e) => e.target.closest?.('input, textarea') || e.preventDefault());
// No vibration on a phone (Adrian, Nov 6): a held thumb is a long press to Android, which buzzes. Only pointer events drive these, so the touch default can go.
for (const el of [$('game'), $('stick'), $('pad'), $('shoot'), $('jump'), $('skill'), $('skill2'), $('dash')]) el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
addEventListener('gesturestart', (e) => e.preventDefault());
addEventListener('dblclick', (e) => e.preventDefault());
// Alt-tabbing away must not leave a key stuck down.
addEventListener('blur', releaseControls);

// The 4 arrows are the default (Adrian, Nov 16); Settings switches to the joystick.
let controls = 'arrows';
try {
  controls = localStorage.getItem('parcade-controls') || 'arrows';
} catch {}

function syncControls() {
  document.body.dataset.controls = controls;
  for (const b of document.querySelectorAll('.controls-toggle')) b.textContent = `Controls: ${controls === 'stick' ? 'Joystick' : '4 arrows'}`;
}
for (const b of document.querySelectorAll('.controls-toggle')) {
  b.addEventListener('click', () => {
    controls = controls === 'stick' ? 'arrows' : 'stick';
    try {
      localStorage.setItem('parcade-controls', controls);
    } catch {}
    releaseControls();
    syncControls();
  });
}
syncControls();

// ---------- Fullscreen ----------

const root = document.documentElement;
const canFullscreen = !!(root.requestFullscreen || root.webkitRequestFullscreen);
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

function goFullscreen() {
  if (!canFullscreen || isFull()) return;
  const asked = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen();
  // Where the browser allows it the screen turns too; where it won't, turn.js has the page drawn sideways already.
  Promise.resolve(asked)
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {});
}

function toggleFullscreen() {
  if (!isFull()) return goFullscreen();
  (document.exitFullscreen || document.webkitExitFullscreen).call(document);
}

// Phones and tablets play only fullscreen (Adrian, Dec 14): "Tap to play" covers everything until a tap. Sideways is turn.js's: an
// upright phone gets the page drawn turned, so no rotate setting or lock is needed. iPhones have no fullscreen: no gate.
function syncGate() {
  root.classList.toggle('gated', isTouch && canFullscreen && !isFull());
}

function syncFullscreen() {
  for (const b of document.querySelectorAll('.fullscreen-toggle')) {
    b.hidden = !canFullscreen;
    if (b.classList.contains('fullscreen-word')) b.textContent = isFull() ? 'Exit fullscreen' : 'Fullscreen';
  }
  syncGate();
}
// Swiped out of fullscreen mid-fight or mid-film: pause it under the gate, as Esc would.
const leftFull = () => isTouch && !isFull() && screen !== 'map' && $('menu').hidden && onScreen($('menu-open')) && setMenu(true);
for (const b of document.querySelectorAll('.fullscreen-toggle')) b.addEventListener('click', toggleFullscreen);
$('rotate').addEventListener('click', goFullscreen);
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => (syncFullscreen(), leftFull()));
syncFullscreen();

// ---------- Start ----------

// Only redraw the background once a resize has settled: rotating a phone fires several in a row.
let fitTimer = 0;
addEventListener('resize', () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(fit, 80);
});
fit();
setFxArtQuality();

function setFxArtQuality() {
  const q = isTouch ? 'low' : 'high';
  Art.setArtQuality(q);
  Fx.setFxQuality(q);
}

installGear();
buildCards();

function syncMute() {
  $('mute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  $('mute').setAttribute('aria-pressed', String(isMuted()));
  $('music').textContent = isMusicOn() ? 'Music: on' : 'Music: off';
  $('music').setAttribute('aria-pressed', String(!isMusicOn()));
}
$('mute').addEventListener('click', () => {
  setMuted(!isMuted());
  syncMute();
});
$('music').addEventListener('click', () => {
  setMusicOn(!isMusicOn());
  syncMute();
});
syncMute();
$('menu-open').addEventListener('click', () => setMenu(true));
$('menu-close').addEventListener('click', () => setMenu(false));
$('menu-continue').addEventListener('click', () => setMenu(false));
$('change-hero').addEventListener('click', () => {
  changingHero = true;
  setMenu(false);
});
for (const b of document.querySelectorAll('.copy-link')) b.addEventListener('click', copyInvite);
$('room-code').textContent = room;

// PvP's modal on the home (Dec 13): Same screen or Online, its setup, keys and the open rooms (pvphub.js). Make a room and Join live there.
const pvpHub = campaignPage
  ? createPvpHub({
      $,
      MAPS,
      PVP_LIST,
      MAP_BLURB,
      LEVELS,
      drawMapThumb: Art.drawMapThumb,
      server: SERVER.replace(/^ws/, 'http'),
      randomRoom,
      play: (n) => (unlockAudio(), play(n)),
    })
  : null;
for (const b of document.querySelectorAll(".hub-mode[data-view='pvp']")) b.addEventListener('click', () => pvpHub?.open('choose'));

// The practice setup on the home screen.
let setupBots = 1;
let setupLevel = 'medium';

function setupTabs(box, options, chosen, choose) {
  box.replaceChildren(
    ...options.map(([value, label]) => {
      const tab = button(
        label,
        () => {
          for (const other of box.children) {
            other.classList.toggle('on', other === tab);
            other.setAttribute('aria-pressed', String(other === tab));
          }
          choose(value);
        },
        `tab${value === chosen ? ' on' : ''}`,
      );
      tab.setAttribute('aria-pressed', String(value === chosen));
      return tab;
    }),
  );
}

function showSetup(open) {
  $('home-start').hidden = open;
  $('practice-setup').hidden = !open;
}
setupTabs($('bot-count'), [[1, '1'], [2, '2'], [3, '3']], setupBots, (n) => (setupBots = n));
setupTabs(
  $('bot-level'),
  Object.entries(LEVELS).map(([name, l]) => [name, l.label]),
  setupLevel,
  (name) => {
    setupLevel = name;
    $('level-blurb').textContent = LEVELS[name].blurb;
  },
);
$('level-blurb').textContent = LEVELS[setupLevel].blurb;
$('practice-open').addEventListener('click', () => showSetup(true));
$('practice-back').addEventListener('click', () => showSetup(false));
$('practice-setup').addEventListener('submit', (e) => {
  e.preventDefault();
  params.set('bots', setupBots);
  params.set('level', setupLevel);
  location.search = params.toString();
});

// ---------- The campaign ----------

// Lesson cards: the game waits on each one, and it points at the real control.
const HIDDEN_CONTROLS = ['no-shoot', 'no-dash', 'no-skill', 'no-k'];
const CARD_SETTLE_MS = 450;
// The first card waits for the area's name to finish.
const AREA_NAME_MS = 3200;
const FIRST_CARD_MS = AREA_NAME_MS + 100;

function clearTeach() {
  for (const el of document.querySelectorAll('.teach')) el.classList.remove('teach');
}

function nextLesson(now) {
  if (!run || run.card || !me || !$('menu').hidden || !$('squad').hidden) return;
  const lesson = run.lessons[run.taught];
  if (!lesson || now - run.began < FIRST_CARD_MS) return;
  // Never over a film on the road (Dec 12: the depot's Double jump came up over Harrow's call).
  if (document.body.matches('.cinema, .escape')) return;
  // ground: the card waits till you've landed (Dec 5, Adrian: the saloon's Dash came up while he was still falling through the glass).
  if (lesson.ground && !me.g) return;
  if (lesson.on === 'box') {
    if (!snaps[snaps.length - 1]?.camp.bx || !lineDone(now)) return;
  } else if (lesson.on === 'crash') {
    // Area 1's club: hanging at a floor's glass, where the push in is yours.
    const cb = snaps[snaps.length - 1]?.camp.cb;
    if (!cb || cb.s !== 1 || CLUB_BANDS[cb.b].kind !== 'foot') return;
  } else if (lesson.on === 'swing') {
    // Area 1's rope: at its end, where the swing is yours.
    if (snaps[snaps.length - 1]?.camp.hw?.[0] !== 2) return;
  } else if (lesson.on === 'free') {
    // Area 13's Run (Dec 7, Adrian): once the cage is broken and you're out, never over the black of the cell film.
    if (!run.entrance?.state?.()?.free) return;
  } else if (lesson.on === 'hoist') {
    // Area 1's tower (Nov 28): when the hoist has brought its men up to the roof.
    const h = run.road.lifts?.find((l) => l.hoist);
    if (!h || snaps[snaps.length - 1]?.camp.hs?.[0] !== h.high) return;
  } else if (lesson.on === 'volley') {
    // Area 1's Old Drain (Dec 11): when the smuggler's first round is about to hit you; time holds on the card till you dash.
    if (!snaps[snaps.length - 1]?.camp.dv) return;
  } else if (!passed(lesson, me) && !(lesson.on === 'hit' && me.lh !== null && me.lh !== undefined)) return;
  run.card = lesson;
  run.cardAt = now;
  run.taught++;
  releaseControls();
  if (lesson.reveal) document.body.classList.remove(`no-${lesson.reveal}`);
  $('card-title').textContent = lesson.title;
  $('card-text').textContent = lesson.text;
  const how = $('card-keys');
  how.hidden = !lesson.keys;
  if (lesson.keys) {
    if (isTouch) how.textContent = lesson.touch;
    else
      how.replaceChildren(
        ...lesson.keys.map((k) => {
          const key = document.createElement('kbd');
          key.textContent = k;
          return key;
        }),
      );
  }
  for (const id of lesson.show ?? []) $(id).classList.add('teach');
  // A clip shows the keys over the move itself, so the key line goes.
  if (tipClip($('card-clip'), lesson.title)) how.hidden = true;
  // The key that closes it (PC and pad; Adrian, Dec 12). A dash card closes only on the dash. A new kbd, so pad.js relabels it.
  const go = document.createElement('kbd');
  go.textContent = lesson.dash ? 'Shift' : 'J';
  $('card-go').replaceChildren(go, lesson.dash ? ' Dash' : ' Continue');
  $('card').hidden = false;
  play('pick');
}

// Tips with their move (Ink, Dec 10; Adrian left the how to me, "whichever lags least": clips recorded from the game, a video decodes
// cheaply, nothing extra runs per frame). By title; a phone gets its own clip, a controller its own (pad glyphs over the move).
const TIP_CLIP = { Move: 'move', Jump: 'jump', Shoot: 'shoot', Down: 'down', 'Double jump': 'double', Dash: 'dash', 'You lose a life by falling': 'fall', 'Knock him out to win': 'ko', 'New gear!': 'gear', 'Raise the rifle': 'rifle', 'Two skills': 'two', 'It goes through': 'pierce', Run: 'run', 'Slam It': 'slam', Hook: 'hook', Swing: 'swing', Reel: 'reel', Vanish: 'vanish', Drop: 'drop', Cameras: 'cameras', Cover: 'cover', Levers: 'levers', Beams: 'beams', Lasers: 'lasers', Lock: 'lock' };
function tipClip(video, title) {
  const id = TIP_CLIP[title];
  video.hidden = !id;
  if (!id) {
    video.pause();
    return false;
  }
  const kind = isTouch ? '-touch' : document.documentElement.dataset.input === 'pad' ? '-pad' : '';
  const src = `tips/tip-${id}${kind}.webm`;
  if (!video.src.endsWith(src)) video.src = src;
  video.currentTime = 0;
  video.play().catch(() => {});
  return true;
}

function closeCard() {
  if (!run?.card || performance.now() - run.cardAt < CARD_SETTLE_MS) return;
  // A line that was showing gets its time back.
  run.lineAt += performance.now() - run.cardAt;
  run.card = null;
  clearTeach();
  $('card-clip').pause();
  $('card').hidden = true;
  document.activeElement?.blur?.();
}

$('card-ok').addEventListener('click', closeCard);
// A tap or click outside the tip closes it too (Dec 14, Adrian).
$('card').addEventListener('click', (e) => e.target === e.currentTarget && closeCard());
// Round results: the X hides them till the next round (Dec 12, every modal has one).
$('results-close').addEventListener('click', () => ($('results').hidden = true));

function campaignName() {
  // Area 20 is both of them: 'Mae & Kalpe'.
  return run.stop.kind === 'fight' ? (run.stop.also != null ? run.stop.name : run.stop.who ?? heroOf(run.stop.hero).name) : '';
}

function clearRoom() {
  // Leaving mid-entrance takes the film look and the title card with it.
  document.body.classList.remove('cinema', 'escape', 'hud-out');
  $('boss-card').hidden = true;
  snaps = [];
  pending = [];
  fxQueue = [];
  me = null;
  myPrev = null;
  errX = errY = 0;
  clockOffset = null;
  stepClock = 0;
  lastTime = performance.now();
  lastPk = 0;
  lastOver = 0;
  plateSig = dashSig = buffSig = '';
  // A film shows the dash key too, and nothing updates it there: never the last fight's cooldown on it.
  updateDash({ dc: 0 });
  for (const slot of SLOTS) slot.sig = '';
  Fx.clearEffects();
  $('stop-end').hidden = true;
  $('card').hidden = true;
  $('prompt').hidden = true;
  $('talk-keys').hidden = true;
  $('line-skip').hidden = true;
  promptSig = '';
  document.body.classList.remove(...HIDDEN_CONTROLS);
  clearTeach();
  for (const id of ['skill', 'skill2']) $(id).removeAttribute('data-hero');
  view.l = (W - view.w) / 2;
}

// part 1: a road's second half (`then`, Area 1's Mine after The Drop), the same stop. retry: straight back into a lost fight on the card.
const RETRY_CARD_MS = 2600;
// Area 1: where "The Cornice Goes" left you, for the second half's `enter` (null: its own).
let bruteEnter = null;
// Dec 6: play holds Right for you out of "The Rocket" until you press a key (predictStep).
let autoRun = false;
let pitEnter = null;
let hallEnter = null;
// A hand-off with no cut (Area 7 into Emman's film) holds its last frame with the mark only if the build runs past 0.25 s (`late`).
let lateMark = false;
function startStop(i, part = 0, retry = false) {
  resumeAt = { i, part };
  // What the last stop used and this one doesn't goes (Dec 13; heroes.js dropOldSprites): 20 s keeps what it warmed ahead for this one.
  dropOldSprites(20000);
  startLoading(lateMark);
  lateMark = false;
  stopAttract();
  // Area 1's brute (Nov 26): `part` 'brute' is his fight, inside Area 1 between its two halves (campaign.js BRUTE_FIGHT).
  const brute = part === 'brute';
  // Seedea's test fight (Dec 13): `part` 'seedea', over Ken's stop (a plain fight, no road), nothing saved (campaign.js SEEDEA_FIGHT).
  const seedea = part === 'seedea';
  const stop = brute ? { ...STOPS[i], ...BRUTE_FIGHT, kind: 'fight', road: undefined } : seedea ? { ...STOPS[i], ...SEEDEA_FIGHT, kind: 'fight', road: undefined } : STOPS[i];
  // Area 2 (the hotel): its films and the winery, no road (Nov 28). Area 3: through the wall (lastcall.js), then part 1, The Boss.
  if (stop.hotel && !part) return playHotel(i);
  // Back from a GPU reset at the winery (Dec 13): its top floor, not the War Room again.
  if (stop.hotel && part === 'winery') return playWinery(i, 'top');
  if (stop.through && !part) return playThrough(i);
  if (stop.films) return playFilms(i);
  // Area 14: `part` 'beast' is the ride into its canal, 'canal' the swim, 'shore' the road past it.
  if (part === 'beast') return playBeast(i);
  if (part === 'canal') return playCanal(i, true);
  const shore = part === 'shore';
  // Area 11: part 1 is its hidden cave (`then`); 'back' is Area 11 again, out of the hole onto its lip. It starts in Bourbon's hall on
  // Area 9's flat floor, the roof raised as his fight left it.
  if (stop.road?.hall) Hall.openHall(true);
  const back = part === 'back' && stop.road?.back;
  // Area 1 (Nov 28): part 0 is the Boss's train (campaign.js TRAIN_ROAD); its end goes on to 'tower', the road it used to start with.
  const tower = part === 'tower';
  // Dec 11: 'drain' is the Old Drain, between the get-off and the ladder (campaign.js DRAIN_ROAD); the plane's beat carries on, low.
  const drain = part === 'drain';
  if (!tower && !drain) dropBeat = false;
  Drown.holdSharp(false);
  let road = brute ? null : shore ? SHORE_ROAD : drain ? DRAIN_ROAD : back ? { ...stop.road, start: back.start, startAt: back.at } : !part && stop.road?.first ? stop.road.first : (part && !tower && !stop.hotel ? stop.road?.then : stop.road) || null;
  // Area 1 (Nov 28): out of Big Juno's film, from where it left you.
  if (road && road === DROP_ROAD.then && bruteEnter) road = { ...road, enter: bruteEnter };
  autoRun = !!(bruteEnter?.vx > 0);
  bruteEnter = null;
  // Area 9 (Nov 29, Adrian): from where Emman's absorb left you, facing the same way; from the trail map, its own start.
  if (road?.pit && pitEnter) road = { ...road, enter: pitEnter };
  const pitFrom = road?.pit ? pitEnter : null;
  pitEnter = null;
  // Area 16 out of Shade's absorb: from where you stood.
  if (typeof road?.hall === 'number' && hallEnter) road = { ...road, enter: hallEnter };
  const hallFrom = typeof road?.hall === 'number' ? hallEnter : null;
  hallEnter = null;
  clearRoom();
  // The camera starts on the spawn, not the world's x 0: until you're in, nothing moves it (Nov 27, Adrian: Area 11 showed its cave, where
  // x 0 is, for a second, then jumped to the hall).
  if (road) view.l = Art.roadCamera(road, (road.enter ?? road.start).x, view);
  // The bridge is whole on the first half and as his fight starts (the room says when it breaks); on the run its stubs are gone, and the
  // stack with them (Nov 30).
  const run2 = STOPS[i].road?.brute && part && !tower && !brute;
  Snow.setBridge(run2 ? 2400 : null);
  Snow.setBites(run2 ? { sw: [0, 0], bf: [] } : null);
  Snow.setStack(null);
  // The line's tower (Nov 27) never falls: it rises from rock below the cornice.
  Snow.setTower(null);
  // The depot's cat back on its crate (Nov 28).
  Snow.startleCat(null);
  if (stop.kind === 'fight' && !brute && !stop.dev) {
    save = foughtAs(foughtAs(save, save.gear), save.gearK);
    storeSave(save);
  }
  // Lessons are for the first time through. Replaying the road only tells the story.
  // The dev name has every stop open, so it gets the lessons every time.
  const lessons = road?.lessons && (save.done === i || isDev(save)) ? road.lessons : [];
  grabLit = false;
  $('skill2').classList.remove('lit');
  run = { i, part, stop, road, phase: '', said: 0, line: null, lineAt: 0, lessons, taught: 0, card: null, cardAt: 0, began: performance.now(), fell: false, queue: [], fired: new Set(), flew: 0, screams: [], speaker: null, spokeAt: null, beatTo: 0, talk: null, lastAt: 0 };
  // Area 9 out of the absorb: its camera's height starts on the fight's frame and only moves by holdY's own rules (pitCam).
  if (pitFrom) run.ptY = { c: pitFrom.cy, t: pitFrom.cy, v: 0, at: performance.now() };
  if (hallFrom) run.rdY = { c: hallFrom.cy, t: hallFrom.cy, v: 0, at: performance.now() };
  if (stop.mech) {
    Mech.resetMech();
    Bay.resetBay();
    run.bayC = undefined;
  }
  // Area 1, The Drop: his men in winter coats; the warehouse door shut until you blow it.
  setMafiaCold(!!road?.snow || !!road?.train || brute);
  // Mae's escape puts the crane's lanterns out; any fight starts with them lit.
  Art.setEavesCrane(true);
  // Bottom right, quiet: where you are (Adrian, Nov 8).
  $('area-tag').textContent = stop.dev ? MAPS[stop.map].name : `Area ${stop.area} · ${road?.name ?? (brute ? STOPS[i].road.name : stop.name ?? heroOf(stop.hero).name) ?? ''}`;
  // Nov 30: Larchfall's road opens on Area 4's last stretch, The Way Down; its own name comes up where the shelf begins (wayBeat).
  if (road?.way && road.start.x < road.way.END) {
    run.titleAfter = true;
    $('area-tag').textContent = `Area ${STOPS[i - 1]?.area ?? stop.area - 1} · ${road.way.name}`;
  }
  // Dec 15, Adrian: the difficulty under it, small and quiet (ink.css `#area-tag::after`).
  $('area-tag').dataset.diff = DIFFICULTIES[save.diff ?? 'medium']?.label ?? '';
  $('area-tag').hidden = false;
  // Area 20's face-off waits for the far end of the walk, with the second half of its entrance (onCamp).
  // A 'talk' retry with no face-off of its own (Emman's: his talk is in his film) takes a rematch line.
  const talk = stop.kind === 'fight' && !road && !stop.climb ? openingLines(retry === 'talk' ? { ...stop, intro: stop.intro ?? [] } : stop, save.met) : [];
  if (talk.length || (stop.filmTalk && !road)) run.talk = { lines: talk, i: -1, age: 0, held: keys, last: 0 };
  // Mech William has his own entrance, "Suit Up", not William's "The Lights"; his card says "Mech William".
  // Area 17's ending kills the Workbench's lights for good (escape.js); a fight there starts with them on again.
  // Area 18's store bay is the same hall after "Lights Out": dark.
  Bench.setBenchDark(road?.store ? 1 : 0);
  // retry 'talk' (Emman's Try again, Dec 13, Adrian): no film, only the face-off's bubbles, then the fight.
  run.entrance = run.talk && retry !== 'talk' && (stop.mech || hasEntrance(stop.hero)) ? createEntrance(stop, 0, BOSS_ID, (show, instant) => showBossCard(stop.hero, show, instant, stop.mech ? stop.name : null), save.met.includes(meetKey(stop)), youName()) : null;
  // Area 9 plays its cage, its talk, its gate and its trophy wall over the road itself.
  if (road?.capture) run.entrance = createCage(road, cageHooks);
  // Area 20 (tea.js, Nov 15): the first half of "The Tea's Hot" over the frozen walk, then the walk, while they sit at their tea.
  // Dec 15: the film is The Vow's (the cherry, the dawn, the hall that burns), so the Storm Keep's walk starts at once under the area's
  // title; its face-off comes when you land (below).
  if (stop.climb && stop.keep) showAreaTitle(stop.area, MAPS[stop.map].name);
  else if (stop.climb) {
    Vow.lightVow(0);
    Vow.setVowTea(null);
    const at = run;
    run.entrance = createTeaOpen(0, youName(), save.met.includes(meetKey(stop)), {
      walk() {
        if (run !== at) return;
        document.body.classList.remove('cinema', 'escape', 'hud-out');
        showAreaTitle(stop.area, stop.name ?? heroOf(stop.hero).name);
      },
    });
    document.body.classList.add('escape');
  }
  // Area 13's cage film waits for the catch and turns the film look on itself then (cage.js `hooks.cinema`); the walk is a plain road
  // (Dec 5, Adrian: no dash, skills or area tag showed there).
  document.body.classList.toggle('cinema', !!run.entrance && !road?.capture);
  document.body.classList.add(...lessons.flatMap((l) => (l.reveal ? [`no-${l.reveal}`] : [])));
  // Even on a replay, the rifle is in the box until you open it.
  if (road?.box) document.body.classList.add('no-skill');
  // No rifle yet (Areas 1-3): K hidden and dead; L works once Big Juno's grenades are on it (Nov 29).
  if (road?.noSkill || (!road && stop.noSkill)) document.body.classList.add('no-k');
  // No rifle yet (Areas 1-2): a rucksack on his back instead (Adrian, Nov 17).
  setPack(!!(road?.box || road?.noSkill || (!road && stop.noSkill)));
  // Area 1's club: the Sniper in his rappel kit for the area; its floors, crowd and glass whole again.
  setRig(!!road?.club);
  if (road?.club) Crown.reset(performance.now());
  // Emman's campaign fight (Nov 29, Adrian: into Area 9 smooth and unnoticeable): his film and fight draw Area 9's own picture of the pit,
  // the hideout and the land on the right included, so the absorb changes nothing on screen.
  // (Dec 12: whether or not Area 9 is open yet: on a first run it wasn't, so the film and fight baked the pit twice over at the hand-off.)
  run.pitRoad = !road && stop.map === KILL_PIT && STOPS[i + 1]?.road?.pit ? STOPS[i + 1].road : null;
  Pit.PIT_ROAD.live = !!(road?.pit || run.pitRoad);
  if (road?.pit || run.pitRoad) {
    // Area 9 (Nov 26, later, Adrian: no stair rising, a real jump): straight into play; the step past the right pillar is always there,
    // and the camera follows you from the start (pitCam, art.js roadCamera). "The Hush" (hush.js) is unhooked. The step is Emman's hideout
    // (killpit.js `hideout`). Kept from the fight, so nothing is baked again under the dissolve.
    Pit.PIT_ROAD.stair ??= Pit.hideoutDrawer(() => quality);
    if (road) hideBanner();
    Moss.resetMoss();
    Pit.PIT_ROAD.draw = (road ?? run.pitRoad).moss ? drawMossLand : null;
    // Area 9's last hall has its low roof and its gate again (Bourbon's fight opens it, mosshall.js).
    Hall.openHall(false);
  }
  if (road?.bank) Counting.reset();
  // Area 1's train: the saloon's glass whole, its doors shut.
  if (road?.train) Train.resetTrain();
  // Area 1's tower: whole panes, the rope hanging from the hole again.
  if (road?.rope) {
    Factory.resetTower();
    Factory.resetRope();
  }
  practice = { bots: 1, level: 'medium' };
  inGame = true;
  document.body.dataset.mode = run.road ? 'road' : 'fight';
  releaseControls();
  // A stop always bakes its own picture, because a road and a fight in the same forest look different.
  currentMap = -1;
  syncMap(run.road ? (run.road.map ?? HOLLOW) : stop.map);
  // `own`: a road with your own gear on both slots (Area 14: William got away, so nothing is locked).
  ws = run.road ? createRoad(road !== stop.road ? { ...stop, road } : stop, stop.own ? save.gear : road.as ?? stop.as ?? SNIPER, onMessage, save.diff ?? 'medium', save.gearK, [...save.closet, ...save.opened], runeOf(save)) : createFight(stop, save.gear, onMessage, save.diff ?? 'medium', save.gearK, runeOf(save));
  onMessage({ t: 'hi', id: 0 });
  // A retry of Area 3's fight (Adrian, Nov 17): no films, his card, then go; you both stand still under it.
  if (retry === true) {
    const at = run;
    showBossCard(stop.hero, true, false, stop.who ?? null, stop.tag ?? null);
    setTimeout(() => {
      if (run !== at) return;
      showBossCard(stop.hero, false, true);
      ws.send('{"go":1}');
      if (brute) junoDrop();
    }, RETRY_CARD_MS);
  } else if (!run.road && !run.talk && !stop.climb) ws.send('{"go":1}');
  // Area 1's brute (Dec 6, Adrian): his record's hook drops on FIGHT! (from his film, which played the build under his card); a retry
  // plays the build under the card and drops it on go.
  if (brute) retry === true ? setSong('junobuild') : junoDrop();
  // Nov 27 (Adrian): Juno's war drums carry on through the run.
  else if (road?.enter && !road.enter.title) setSong(BRUTE_FIGHT.song);
  // Area 1's second half goes on from his fight: no title again.
  // Area 1's tower after the train: the same area, no title again.
  if (tower) return;
  // Area 18's Drive Room (Dec 8) is the same area as the store bay before it: its card already showed.
  if (run.road && !run.titleAfter && !road.swept && (!road.enter || road.enter.title) && !road.drive) showAreaTitle(stop.area, road.name, road.sub);
  // Area 20's name comes up when its opening film hands you the walk.
  // Area 3's film played the card already (lastcall.js createThrough); Area 1's brute's film played his.
  else if (!run.entrance && !run.titleAfter && !stop.lastCall && !stop.brute && !road?.enter) showBanner(`${campaignName().toUpperCase()} AWAITS`, 'fight');
  if (!run.entrance && !stop.climb && !road?.enter) play('fight');
}

// After a boss falls: the hit list, everyone already beaten crossed out, and a red line drawn through this one.
const LIST_MS = LIST_STEPS * STEP_MS;
const STRIKE_AT_MS = 700;
const STRIKE_MS = 600;
function drawStruckList(now) {
  const age = now - run.listAt;
  if (age > LIST_MS) {
    run.listAt = 0;
    return;
  }
  if (age >= STRIKE_AT_MS && !run.struck) {
    run.struck = true;
    play('strike');
  }
  const row = (hero) => LIST.findIndex((l) => l[2] === hero);
  const beaten = unlockedHeroes(save.done).map(row).filter((i) => i >= 0);
  ctx.setTransform(quality, 0, 0, quality, -view.l * quality, -view.t * quality);
  const alpha = Math.max(0, Math.min(1, age / 250, (LIST_MS - age) / 300));
  drawPaper(ctx, view, alpha, beaten, { i: row(run.stop.hero), u: Math.max(0, Math.min(1, (age - STRIKE_AT_MS) / STRIKE_MS)) });
}

// A boss's title card, slammed in by the entrance: their place on the hit list, their name, their title.
// It stays 1 s longer than the entrance asks (Adrian, Nov 6: gone before he'd read it), except on a skip.
const CARD_HOLD_MS = 1000;
// name: a card of its own instead of the hero's name and title (Mech William).
// tag: the line over the name of its own (Area 1's brute: one of The Boss's men, not Parcademy's).
// FIGHT! and the hook of Juno's record, the peak (audio.js 'juno'); it plays on through the run to the climb.
function junoDrop() {
  showBanner('FIGHT!', 'fight');
  setSong(BRUTE_FIGHT.song);
}
// focus: the world point the camera pushes in on while it shows (cardCam); null for the boss where the room has them.
function showBossCard(hero, show, instant, name = null, tag = null, focus = null) {
  const card = $('boss-card');
  cardZoom.focus = focus;
  if (!show) {
    if (card.hidden) return;
    setTimeout(() => {
      card.classList.add('leave');
      // Really hide it after the 0.3 s slide-out: with reduced motion on (Windows "Animation effects" off) the animation never runs.
      setTimeout(() => card.classList.contains('leave') && (card.hidden = true), 300);
    }, instant ? 0 : CARD_HOLD_MS);
    return;
  }
  const at = LIST.findIndex((l) => l[2] === hero);
  $('bc-tag').textContent = tag ?? (at >= 0 ? `${listNo(at)} · PARCADEMY` : 'PARCADEMY');
  $('bc-name').textContent = name ?? heroOf(hero).name;
  $('bc-title').textContent = name ? '' : heroOf(hero).title ?? '';
  card.className = '';
  card.hidden = false;
  void card.offsetWidth;
  // Mech William's card goes up top: low down it covers him (Adrian, Nov 8).
  card.className = name ? 'show high' : 'show';
  // Dec 12 (Adrian: a good sound for all of them): one sound for every boss's card, here so no film plays its own.
  play('bosscard');
}

// The card's push-in (Dec 12, Adrian: "zoom the camera to them when the card appears"): over whatever camera is up, a critically damped
// spring in to 2.2 (no further if the film is already closer) while the card shows, back out as it leaves; the boss right of middle, clear of the card on the left. Numbers mine.
const cardZoom = { x: 0, v: 0, t: 0, focus: null };
function cardCam(cam, now) {
  const card = $('boss-card');
  const on = !card.hidden && !card.classList.contains('leave');
  const dt = Math.min(0.05, (now - (cardZoom.t || now)) / 1000);
  cardZoom.t = now;
  const w = 7;
  cardZoom.v += (w * w * ((on ? 1 : 0) - cardZoom.x) - 2 * w * cardZoom.v) * dt;
  cardZoom.x += cardZoom.v * dt;
  const u = Math.max(0, Math.min(1, cardZoom.x));
  if (u < 0.002) return cam;
  // Mae and Kalpe share a card: between the two of them.
  const at = (id) => Fx.positionOf(id) ?? (id === BOSS_ID ? { x: run?.stop?.start?.boss?.[0], y: run?.stop?.start?.boss?.[1] } : null);
  const b = at(BOSS_ID);
  const b2 = run?.stop?.start?.also ? at(BOSS_ID + 1) : null;
  const p = cardZoom.focus ?? (b?.x == null ? null : b2 ? [(b.x + b2.x) / 2, (b.y + b2.y) / 2] : [b.x, b.y]);
  if (!p) return cam;
  const base = cam ?? { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
  // Close in to 2.2, never past where the film already is (Dec 12, Adrian: Ken's zoom, zoom again, zoom out read as fussy).
  const z = base.z + Math.max(0, 2.2 - base.z) * u;
  // Feet to the middle of the body; Mech William stands three times as tall.
  const up = run?.stop?.mech ? 90 : 34;
  return { ...base, x: base.x + (p[0] - (view.w / z) * 0.12 - base.x) * u, y: base.y + (p[1] - up - base.y) * u, z };
}

function toMap(at) {
  // Back to map from a paused film.
  if (scene) endScene();
  setRig(false);
  clearRoom();
  setPack(false);
  setMenu(false);
  hideBanner();
  $('area-tag').hidden = true;
  setObjective('');
  run = null;
  ws = null;
  practice = null;
  inGame = false;
  document.body.dataset.mode = '';
  // The map has to be showing, or it has no height to draw to.
  setScreen('map');
  trail.open(save, at);
  showSetEarned();
}

function finish() {
  const had = save.closet;
  save = finishStop(save, run.i);
  storeSave(save);
  // A boss's pieces, one a difficulty (Dec 16, BOSS_SETS): the card waits for the end screen or the map, never over a film.
  const got = save.closet.filter((id) => !had.includes(id));
  const set = got.length ? bossSetOf(got[0]) : null;
  if (set) setEarned = { set, got, diff: save.diff ?? 'medium' };
}
let setEarned = null;
function showSetEarned() {
  if (!setEarned) return;
  const { set, got, diff } = setEarned;
  setEarned = null;
  const part = (id) => id.match(/^([a-z]+)(\d+)$/).slice(1);
  // The card shows the hardest-won piece; the line names every new one and how much of the set you have.
  const tiers = Object.keys(DIFFICULTIES);
  const [slot, n] = part(got.reduce((a, b) => (tiers.indexOf(pieceTier(b)) > tiers.indexOf(pieceTier(a)) ? b : a)));
  const names = got.map((id) => { const [k, j] = part(id); return CLOTHES[k][j].name; });
  const have = set.cloth.filter((id) => save.closet.includes(id)).length;
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  openFound(slot, Number(n), set.name, `${set.boss} beaten on ${DIFFICULTIES[diff].label}. ${list}. ${have === set.cloth.length ? 'The whole set is yours.' : `${have} of ${set.cloth.length} of ${set.name}.`}`);
}

// A boss absorbed: the medal and the gear you took.
function showWon() {
  const hero = heroOf(run.stop.hero);
  // A test fight (Seedea's, Dec 13) leads nowhere and gives nothing.
  const next = run.stop.dev ? null : nextAfter(run.i);
  const tier = DIFFICULTIES[save.diff ?? 'medium'];
  // Absorbing gives the boss's gear, on L.
  const g = GEAR[run.stop.hero];
  showEnd({
    tone: 'won',
    // "Victory" is mine (Dec 8); "Defeated" stays the loss's word.
    verdict: 'Victory',
    line: `${hero.name} is struck from the list.`,
    them: endFoe('down'),
    tiles: fightTiles(true),
    reward: run.stop.hero,
    tipLabel: 'Absorbed',
    tip: run.stop.dev ? 'A test fight: nothing was saved.' : `<b class="gold">${g[1]}</b> · ${g[2]}. It goes on L from now on.${next === null ? ' More areas are on the way.' : ''}`,
    next,
    nextLabel: next === null ? '' : `On to Area ${STOPS[next].area}`,
  });
  // Ken (Nov 29, Adrian: smooth from Area 6 to 7): Rootwater starts on his Rise, so it dissolves from this frame.
  if (STOPS[next]?.road?.root) $('end-next').onclick = () => {
    keepFrame();
    carrySong = true;
    startStopSoon(next);
  };
  // Rods (Dec 6): Area 13 starts in his Fishery; Riptide carries and Low Tide comes in under it.
  else if (STOPS[next]?.road?.hunt) $('end-next').onclick = () => {
    carrySong = true;
    startStopSoon(next);
  };
  // The gear lesson, for a save that took its first gear before it opened at Juno (Dec 10).
  if (!save.bagSeen && !run.stop.dev) openBagLesson(run.stop.hero);
}

// Out of lives against a boss: Rematch, or change your gear for him first.
function showLost(name) {
  showEnd({
    tone: 'lost',
    verdict: 'Defeated',
    line: `${name} ${run.stop.also != null ? 'still stand' : 'still stands'}.`,
    them: endFoe('up'),
    tiles: fightTiles(false),
    tipLabel: 'Tip',
    tip: LOSS_TIPS[(lossTip = (lossTip + 1) % LOSS_TIPS.length)],
    next: run.i,
    nextLabel: 'Try again',
    gear: !run.stop.dev,
  });
  // Emman (Dec 13, Adrian): Try again skips the croc chase; from the map or Change gear it plays every time.
  const i = run.i;
  if (run.stop.hero === POACHER) $('end-next').onclick = () => startStopSoon(i, 0, 'talk');
  // Seedea's test fight (Dec 13): again on her, not on the stop it borrows.
  if (run.stop.dev) $('end-next').onclick = () => startStopSoon(i, 'seedea');
}

// A loss's tip, a different one each time (Dec 8, mine; the first is the old screen's).
const LOSS_TIPS = [
  'Fight from the middle of a floor, where one hit can’t knock you straight off.',
  'A dash passes through everything for a moment: shots, nets and blasts.',
  'After a respawn, shots can’t touch you for a moment. Use it to take the middle.',
  'Your pistol reloads by itself when it runs dry. Count your rounds before you close in.',
  'Both gear slots cool on their own. A skill held back wins nothing.',
];
let lossTip = Math.floor(Math.random() * LOSS_TIPS.length) - 1;

// The boss's side of the end screen: Mech William shows the suit, as the pre-fight does.
function endFoe(state) {
  const hero = heroOf(run.stop.hero);
  const name = campaignName() || hero.name;
  return { hero: run.stop.hero, name: run.stop.mech ? `Mech ${name}` : name, sub: hero.title ?? '', mech: !!run.stop.mech, duo: run.stop.also != null, state };
}

// The fight's numbers as three tiles (Ink, Dec 10, the mockup's): won, your lives, knockouts and the medal; lost, your lives, his lives
// left and knockouts. From the last snapshot, you against the boss.
const inkHearts = (n, of) => `<span class="ink-hearts">${'<i class="on"></i>'.repeat(Math.max(0, n))}${'<i></i>'.repeat(Math.max(0, of - n))}</span>`;
function fightTiles(won) {
  const ps = snaps.at(-1)?.p ?? [];
  const a = ps.find((p) => p.id === myId);
  const b = ps.find((p) => p.id !== myId && p.hero === run.stop.hero);
  if (!a || !b) return [];
  const big = (v, tone = '') => `<b class="num${tone ? ` ${tone}` : ''}">${v}</b>`;
  const of = (t) => `<span class="bc-of">${t}</span>`;
  const mine = fullLives(a);
  const lives = { label: 'Your lives', html: `${inkHearts(a.lives, mine)}${big(Math.max(0, a.lives), won ? 'gold' : '')}${of(`/ ${mine}`)}` };
  const kos = { label: 'Knockouts', html: `${big(a.kos, won ? 'gold' : '')}${of(`to ${b.kos}`)}` };
  if (!won) {
    const his = fullLives(b);
    return [lives, { label: 'His lives left', html: `${inkHearts(b.lives, his)}${big(Math.max(0, b.lives), 'red')}${of(`/ ${his}`)}` }, kos];
  }
  const diff = save.diff ?? 'medium';
  const tier = DIFFICULTIES[diff];
  return [lives, kos, { label: 'Medal', html: `<i class="medal medal-${diff}"></i><b class="bc-medal">${tier.medal} <span>· ${tier.pts} ${tier.pts === 1 ? 'pt' : 'pts'}</span></b>` }];
}

// The Area end (Ink, Dec 10; the mockup's one result card): the boss on his stage on the card's left (bosscard.js; them: { hero, mech,
// state: 'up' | 'down' }, no hero leaves it empty), the area line, the verdict, `line`, `tiles` ([{ label, html }]), then a box with
// `tipLabel` on its tab: the gear absorbed (`reward`, a hero id, its icon in the box) or a tip. tone: 'lost', 'won' or 'road'.
// gear: a Change gear button (to the pre-fight of this stop). Map bottom left, the main button bottom right.
function showEnd({ tone, verdict, line = '', them = {}, tiles = [], reward = null, tip = '', tipLabel = '', next, nextLabel, gear = false }) {
  const [, area, place] = areaParts();
  const end = $('stop-end');
  end.classList.remove('lost', 'won', 'road');
  end.classList.add(tone);
  $('end-verdict').textContent = verdict;
  $('end-line').textContent = line;
  $('end-area').textContent = area ?? '';
  $('end-place').textContent = place ? `· ${place} ·` : '';
  const diff = save.diff ?? 'medium';
  $('end-diff').className = `end-diff medal-${diff}`;
  $('end-diff').lastChild.textContent = tone === 'road' ? '' : DIFFICULTIES[diff].label;
  $('end-tiles').hidden = !tiles.length;
  $('end-tiles').innerHTML = tiles.map((t) => `<div class="bc-tile"><small>${t.label}</small><div>${t.html}</div></div>`).join('');
  $('end-text').hidden = !tip;
  $('end-tip').innerHTML = tip;
  $('end-reward').hidden = reward === null;
  $('end-reward').innerHTML = reward === null ? '' : gearIcon(reward);
  const label = document.querySelector('.end-tip-label');
  label.textContent = tipLabel;
  $('end-gear').hidden = !gear;
  const at = run?.i;
  $('end-gear').onclick = () => {
    toMap(at);
    trail.prefight();
  };
  $('end-next').hidden = next === null;
  $('end-next').textContent = nextLabel;
  $('end-next').onclick = () => startStopSoon(next);
  end.hidden = false;
  const card = end.querySelector('.ink-card');
  card.classList.toggle('no-boss', them.hero == null);
  if (them.hero != null) fillBossCard(card, them.hero, { dead: them.state === 'down', mech: !!them.mech, duo: !!them.duo, color: COLORS[1] });
  releaseControls();
  showSetEarned();
}

// ---------- The gear lesson (Adrian, Nov 8): once, after the first boss you absorb (Big Juno since Dec 10; Two skills is Area 5's). Plain words, one idea a page. The words are mine. ----------
// locked: chained on a road. dark: not taken yet.
const lessonTile = (g, { small = false, on = false, key = '', locked = false, dark = false } = {}) =>
  `<span class="lesson-tile${small ? ' small' : ''}${on ? ' on' : ''}${dark ? ' dark' : ''}">${gearIcon(g)}${locked ? `<span class="gear-lock">${chainIcon()}</span>` : dark ? `<span class="gear-lock">${lockIcon()}</span>` : ''}${key ? `<kbd>${key}</kbd>` : ''}</span>`;

function lessonPages(g) {
  const who = HEROES[g].name;
  return [
    { art: lessonTile(g), title: 'New gear!', text: `You beat ${who}, so this is yours now. Every boss you beat gives you their gear.` },
    {
      art: [g, ...(g === MAFIA ? [TRAPPER, POACHER] : [POACHER, BOURBON])].map((h, i) => lessonTile(h, { small: true, on: i === 0, dark: i > 0 })).join(''),
      title: 'Your loadout',
      text: isTouch ? 'All your gear goes in your loadout. On the map, tap Loadout to open it.' : 'All your gear goes in your loadout. On the map, press E to open it.',
    },
    {
      art: lessonTile(SNIPER, { small: true, key: 'K' }) + lessonTile(g, { small: true, on: true, key: 'L' }),
      title: 'Swap',
      text: isTouch ? 'In your loadout, tap a piece of gear, then tap K or L for it. You can swap both, any time.' : 'In your loadout, move to a piece of gear and press J, then pick K or L for it. You can swap both, any time.',
    },
    { art: lessonTile(g, { locked: true }), title: 'Roads', text: 'On a road, L stays on the boss you just beat. K is still yours to pick.' },
  ];
}

// A chest's piece of clothing (Nov 15): a card with the piece on him, its name and line. J, Enter or a tap closes it.
function openFound(slot, n, name, text) {
  const item = CLOTHES[slot][n];
  const art = $('found-art');
  art.getContext('2d').clearRect(0, 0, art.width, art.height);
  clothesIcon(art, slot, n);
  $('found-title').textContent = name ?? item.name;
  $('found-text').textContent = text ?? item.line;
  releaseControls();
  play('browse');
  $('found').hidden = false;
  $('found-ok').focus({ preventScroll: true });
}
// A rune found: the same card, its stone and what it does.
function openRune(id) {
  const art = $('found-art');
  art.getContext('2d').clearRect(0, 0, art.width, art.height);
  runeIcon(art, id);
  $('found-title').textContent = `Rune: ${RUNES[id].name}`;
  $('found-text').textContent = RUNES[id].line;
  releaseControls();
  play('browse');
  $('found').hidden = false;
  $('found-ok').focus({ preventScroll: true });
}
// More than one piece found at once (the vault): each gets its card, one after the other.
let foundQueue = [];
$('found-ok').addEventListener('click', () => {
  play('browse');
  $('found').hidden = true;
  document.activeElement?.blur?.();
  if (foundQueue.length) openFound(...foundQueue.shift());
});

let lesson = null;
function openBagLesson(g, after = null) {
  openLesson(lessonPages(g), () => {
    save = { ...save, bagSeen: true };
    storeSave(save);
    if (after) after();
    else $('end-next').focus({ preventScroll: true });
  });
}
// The same card for any short lesson; a fight on this device waits while it's open (runSteps).
function openLesson(pages, done) {
  lesson = { pages, i: 0, done };
  releaseControls();
  showLessonPage();
  $('bag-lesson').hidden = false;
  $('lesson-next').focus({ preventScroll: true });
}

// Area 3, the first boss (Adrian, Nov 17: a tutorial, clear and brief): the rules, the first time anyone loses a life. Words mine.
const hearts = (n, on) => `<span class="lives lesson-hearts">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span>`;
// Nov 26: named for whoever it comes up against (Area 1's brute first now, The Boss before).
// his: how many lives he has (Nov 27: Big Juno 3).
const rulePages = (who, his = LIVES) => [
  { art: hearts(5, 4), title: 'You lose a life by falling', text: `There is no health bar. Get knocked off the floor and you lose a life. ${his === LIVES ? `You and ${who} each have ${LIVES} lives` : `You have ${LIVES} lives and ${who} has ${his}`}: the hearts at the top of the screen.` },
  { art: hearts(his, 0), title: 'Knock him out to win', text: `Shoot him to push him back, then knock him off the floor. Take all ${his} of his lives and he’s knocked out: you win. Lose all ${LIVES} of yours and the fight starts again.` },
];

function showLessonPage() {
  const page = lesson.pages[lesson.i];
  $('lesson-art').innerHTML = page.art;
  $('lesson-art').hidden = tipClip($('lesson-clip'), page.title);
  $('lesson-title').textContent = page.title;
  $('lesson-text').textContent = page.text;
  $('lesson-dots').innerHTML = lesson.pages.map((_, i) => `<i class="${i === lesson.i ? 'on' : ''}"></i>`).join('');
  $('lesson-next').textContent = lesson.i === lesson.pages.length - 1 ? 'Got it' : 'Next';
}

// The X ends the lesson from any page (Dec 12).
$('lesson-close').addEventListener('click', () => ((lesson.i = lesson.pages.length - 1), $('lesson-next').click()));
$('lesson-next').addEventListener('click', () => {
  play('browse');
  if (++lesson.i < lesson.pages.length) return showLessonPage();
  $('bag-lesson').hidden = true;
  $('lesson-clip').pause();
  const { done } = lesson;
  lesson = null;
  document.activeElement?.blur?.();
  done();
});

function nextAfter(i) {
  return canPlay(i + 1, save.done) ? i + 1 : null;
}

// Area 1's men are on you and all that matters is the rifle: this says what to press, and stays until they've gone. Touching a key changes it to the next step.
let promptSig = '';
function updatePrompt(c, mine) {
  // On the range, an empty rifle means waiting for the ult, so say how long (Adrian, Nov 6).
  const range = run.road?.box && !run.road.mine && c.go && !c.op && !run.card;
  const beat = run.talk?.lines[run.talk.i]?.beat;
  const cine = run.entrance?.need?.(cineNow(performance.now())) || (run.entrance?.dodging?.(cineNow(performance.now())) ? 'dodge' : '');
  const need = cine ? cine : run.talk?.i >= 0 ? (beat ? (run.entrance?.waiting?.(cineNow(performance.now())) ? 'dodge' : '') : 'talk') : range ? (mine.gun === SNIPER_GUN ? 'fire' : mine.cd > 0 ? `wait${skillWait(mine.hero, mine.cd)}` : 'ult') : c.cn >= 0 ? 'chest' : c.lv ? 'lift' : c.sh ? (c.in ? 'leave' : 'shop') : c.jn ? 'jen' : c.an ? 'anvil' : c.gj ? 'gallery' : c.nb ? 'board' : c.bk?.at ? `bank${c.bk.at}` : c.cj ? `cart${c.cj}` : c.kj ? `crane${c.kj}` : '';
  if (need === promptSig) return;
  promptSig = need;
  const el = $('prompt');
  // A touch screen gets real Next and Skip buttons for the lines, not a line of text (Adrian, Nov 6).
  // 'catch' (Area 13's catch film): J and K work, a phone gets its buttons, no line of text over the picture.
  const buttons = isTouch && (need === 'talk' || need === 'catch');
  // Dec 12 (Adrian): no "J next line · K skip" under a face-off; the keys still work.
  el.hidden = !need || buttons || need === 'catch' || need === 'talk' || !!(cine && run.entrance?.ringPrompt);
  $('talk-keys').hidden = !buttons;
  // Dec 16 (Adrian): the crane's keys sit at the top, off the crate it carries.
  el.classList.toggle('top', need.startsWith('crane'));
  $('skill').classList.toggle('teach', need === 'ult');
  // J's other asks (a door, a chest, a lever) mark the fire button on a phone, but not what only lets go (`lets`).
  const lets = /^(cartdrop|craneoff|cranelet)$/.test(need);
  $('shoot').classList.toggle('teach', !lets && /^(fire|grab|cut|chest|lift|shop|leave|jen|board|anvil|gallery|cart|crane|bank)/.test(need));
  $('dash').classList.toggle('teach', need === 'dodge');
  // A film that draws its own rings (Harry's, Emman's) names the key in them: on a PC no button shows under its bars; a phone gets the one
  // button to tap.
  const ringed = !!(cine && run.entrance?.ringPrompt) && !isTouch;
  document.body.classList.toggle('dodge-now', need === 'dodge' && !ringed);
  document.body.classList.toggle('grab-now', (need === 'grab' || need === 'cut') && !ringed);
  // Dec 10, Mech William's "Freight": L, Rods' hook onto the yellow hook.
  document.body.classList.toggle('hook-now', need === 'hook' && !ringed);
  if (!need || need === 'catch') return;
  const kbd = (k) => Object.assign(document.createElement('kbd'), { textContent: k });
  // A phone's button swells (`teach`), so its words only say what it does.
  const press = (what, key = 'J') => {
    if (!isTouch) el.replaceChildren('Press ', kbd(key), ` to ${what}`);
    else el.textContent = lets ? `Tap the target button to ${what}` : what[0].toUpperCase() + what.slice(1);
  };
  if (need.startsWith('swing')) {
    // Area 9's cage: lean the way it's swinging.
    const again = need === 'swing2' ? ' Again!' : '';
    if (isTouch) el.textContent = `Swing the cage left and right into the tank.${again}`;
    else el.replaceChildren('Swing with ', Object.assign(document.createElement('kbd'), { textContent: 'A' }), ' and ', Object.assign(document.createElement('kbd'), { textContent: 'D' }), ` into the tank.${again}`);
    return;
  }
  if (need.startsWith('wait')) {
    const n = need.slice(4);
    el.textContent = `Ult ready in ${n} second${n === '1' ? '' : 's'}`;
    return;
  }
  if (need === 'dodge') {
    if (isTouch) el.textContent = 'A dash dodges everything';
    else el.replaceChildren('Press ', Object.assign(document.createElement('kbd'), { textContent: 'Shift' }), ' to dash! A dash dodges everything');
    return;
  }
  // Rods' entrance (Dec 4, "The Searchlight"): go for the next rock when it's clear, cut his line.
  if (need === 'swimleft' || need === 'cut' || need === 'hide') {
    const [touch, key, rest] = { swimleft: ['Hold left on the pad to reach the next rock', 'A', 'Hold %k to reach the next rock'], hide: ['Hold down on the pad to stay hidden', 'S', 'Hold %k to stay hidden'], cut: ['Tap the target button to cut his line', 'J', 'Press %k to cut his line'] }[need];
    if (isTouch) el.textContent = touch;
    else {
      const [a, b] = rest.split('%k');
      el.replaceChildren(a, Object.assign(document.createElement('kbd'), { textContent: key }), b);
    }
    return;
  }
  // Rods' entrance: his line, slack in front of you.
  if (need === 'grab') {
    return press('grab his line');
  }
  if (need === 'chest') {
    // Area 5's fox (Nov 15) is fed, not opened.
    const ch = run.road?.chests?.[c.cn];
    const what = ch?.what ?? (ch?.fox ? 'feed the fox' : 'open the chest');
    return press(what);
  }
  if (need === 'lift') {
    const what = 'take the lift down';
    return press(what);
  }
  if (need === 'gallery') return press('shoot at the gallery');
  if (need === 'shop' || need === 'leave' || need === 'jen' || need === 'board' || need === 'anvil') {
    const what = need === 'shop' ? 'go in' : need === 'leave' ? 'go out' : need === 'board' ? 'read the board' : need === 'anvil' ? 'strike with the master' : 'talk';
    return press(what);
  }
  // Area 18's trolley and vent (Dec 7).
  if (need.startsWith('cart')) {
    const what = { grab: 'take hold of the trolley', drop: 'let go of the trolley', vent: 'climb into the coal door' }[need.slice(4)];
    return press(what);
  }
  // Area 18's crane (Dec 8): the pendant, its keys while you hold it, the hook.
  if (need.startsWith('crane')) {
    const w = need.slice(5);
    if (w === 'off') {
      if (isTouch) el.textContent = 'Arrows drive the crane and work the hook · tap the target button to let go';
      else el.replaceChildren(kbd('A'), kbd('D'), ' drive · ', kbd('W'), kbd('S'), ' the hook · ', kbd('J'), ' let go');
      return;
    }
    const what = { pend: 'work the crane', hook: 'take hold of the hook', let: 'let go', lever: 'flip the belt' }[w];
    return press(what);
  }
  // Area 2's counting house: the door, the canister, the card.
  if (need.startsWith('bank')) {
    const what = { door: 'unlock the door', locked: 'try the door', tube: 'open the canister', card: 'pick up the card' }[need.slice(4)];
    return press(what);
  }
  if (need === 'talk') {
    el.replaceChildren(kbd('J'), ' next line · ', kbd('Esc'), ' skip');
    return;
  }
  if (need === 'ult') press('use your ult', 'K');
  else press('fire the rifle');
}

// A ring never waits; anything else waits for the hook to come back.
// Rods' hook is your L gear on his road.
const grabReady = (ht) => (ht[0] === 'back' ? !!ht[3] : false) || ht[0] === 'ring' || (me?.cd2 ?? 1) === 0;
let grabLit = false;

function onCamp(c, mine) {
  if (run.event) return onEventCamp(c, mine);
  run.entrance?.phase?.(c.ph, cineNow(performance.now()), c);
  updatePrompt(c, mine);
  // Area 10: the hook's button is outlined while it would hook something. Only touched when that changes.
  const lit = !!c.ht && grabReady(c.ht);
  if (lit !== grabLit) $('skill2').classList.toggle('lit', (grabLit = lit));
  if (c.fl && !run.fell && run.road?.fallLine) {
    run.fell = true;
    run.queue.unshift(run.road.fallLine);
  }
  if (run.road?.events) readEvents(run.road, c);
  // Area 9's lookout (Adrian, Nov 26): Harrow's call is a film now (mosscall.js), over the running road, once a run. Dec 10 (Adrian):
  // it starts ringing on the lift's way up, in play; you answer it on the deck.
  if (run.road?.moss && !run.calledMoss && !run.mossRing && me && me.x > LIFTS[0].x - 10 && me.x < DECK[0] && me.y < 300) {
    run.mossRing = createMossCall(myId, youName());
    run.mossRing.ring(cineNow(performance.now()));
  }
  if (run.road?.moss && c.rd && !run.calledMoss && !run.entrance) {
    run.calledMoss = true;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    run.entrance = run.mossRing ?? createMossCall(myId, youName());
    document.body.classList.add('cinema', 'escape');
  }
  // Area 1's train (Nov 28, later): landing on the first big crate car, Parcademy's train comes up beside you (sidefilm.js), once a run.
  if (run.road?.train && c.sd?.[0] && !run.sideFilm && !run.entrance) {
    run.sideFilm = true;
    dropBeat = true;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    run.entrance = createSideFilm(ownPosition(Math.min(1, stepClock / STEP_MS)), myId);
    document.body.classList.add('cinema', 'escape');
  }
  if (run.road?.box) armRange(c);
  // Lantern Row's gallery (Dec 16): a round's score when it ends, and the prize the first time a round makes it (festival.js).
  if (c.fv && run.road?.fest) {
    const [, score, , won, on] = c.fv.g;
    if (on) run.galOn = true;
    else if (run.galOn) {
      const n = score;
      run.galOn = false;
      if (n) galleryNames(n);
      // A guest's round isn't on the list: said once a run, after the score.
      if (n && !accountIn() && !run.galGuest) {
        run.galGuest = true;
        setTimeout(() => screen === 'play' && run?.galGuest && showBanner('Sign in to get on the list', 'call', false, 1800), 1300);
      }
      if (!(won && !save.opened.includes('gallery20'))) showBanner(`${n} point${n === 1 ? '' : 's'}`, 'call');
    }
    if (won && !save.opened.includes('gallery20')) {
      const coins = run.road.fest.gallery.coins;
      save = { ...save, coins: save.coins + coins, opened: [...save.opened, 'gallery20'] };
      storeSave(save);
      showBanner(`+${coins} COINS`, 'call');
    }
  }
  // Area 9's gold tortoise: each coin you pick up is 10, kept by its number so the gold stays gone (mossrun.js).
  for (let n = save.opened.filter((id) => id.startsWith('tort9-')).length; n < (c.tg ?? 0); n++) {
    save = { ...save, coins: save.coins + 10, opened: [...save.opened, `tort9-${n + 1}`] };
    storeSave(save);
    showBanner('+10 COINS', 'call');
  }
  // A chest just opened: its piece goes into the closet for good.
  run.road?.chests?.forEach((ch, i) => {
    // A rune chest (Dec 1): one slot, so what you find goes straight on.
    if (ch.rune) {
      if (!c.cs?.[i] || save.opened.includes(ch.id)) return;
      save = { ...save, opened: [...save.opened, ch.id], rune: ch.rune };
      storeSave(save);
      return openRune(ch.rune);
    }
    if (ch.coins) {
      if (!c.cs?.[i] || save.opened.includes(ch.id)) return;
      save = { ...save, coins: save.coins + ch.coins, opened: [...save.opened, ch.id] };
      storeSave(save);
      return showBanner(`+${ch.coins} COINS`, 'call');
    }
    // Area 9's fox gives nothing: feeding it is the point. Area 1's rifle chest gives the gun, in the room.
    // Area 7's spyglass (Nov 30) shows you the valley, nothing more.
    if (ch.fed || ch.gun || ch.spy || ch.soon) return;
    const found = [ch.cloth].flat().filter((id) => !save.closet.includes(id));
    if (!c.cs?.[i] || !found.length) return;
    save = { ...save, closet: [...save.closet, ...found] };
    storeSave(save);
    const [, slot, n] = found[0].match(/^([a-z]+)(\d+)$/);
    // A whole set (Dec 15): one card, the set's name and what's in it.
    const many = found.length > 1 ? found.map((id) => { const [, k, j] = id.match(/^([a-z]+)(\d+)$/); return CLOTHES[k][j].name; }) : null;
    openFound(slot, Number(n), ch.name, many && `${many.slice(0, -1).join(', ')} and ${many.at(-1)}. All in your bag.`);
  });
  if (c.ph === 'absorb' && c.t === c.swapAt) {
    // Big Juno's absorb is halfway through Area 1: the area is done (and his grenades saved on L) at its end.
    if (!run.stop.brute && !run.stop.dev) finish();
    Fx.trigger({ k: 'become', x: mine.x, y: mine.y });
    showBanner('POWER ABSORBED', 'fight');
  }
  // Area 1's Big Juno (Nov 29): the bridge as his fight has it (whole, broken, bitten), the crate of shells; the collapse on the run.
  // Not the little ones' list, which is `bb` too on their roads (an array).
  // Not under "The Rocket": its blast takes the stubs, and the frozen room's snapshots would put them back (Nov 30).
  // Mech William's long bay (Dec 7): which pieces are cracked or going, and the dents in the floor.
  if (c.by) Bay.setBayState(c.by);
  if (c.mc) Bay.setTwo(c.mc.two);
  if (run?.stop?.mech) Bay.setGregOut(['wreck', 'list', 'claim', 'absorb', 'done'].includes(c.ph));
  if (c.bb && !Array.isArray(c.bb) && !run.entrance?.wholeWorld) {
    if (c.bb.br >= 0) run.brokeAt ??= performance.now() - c.bb.br * STEP_MS;
    Snow.setBridge(c.bb.br >= 0 ? performance.now() - run.brokeAt : null);
    Snow.setBites({ sw: c.bb.sw, bf: c.bb.bf.map(([x, w, k]) => [x + BRUTE_DX, w, k]) });
    run.bb = c.bb;
  }
  // Dec 12: a road's line can follow where you are (Lantern Row's lift, roofs, stair), so it refreshes every snapshot; setObjective
  // writes only on a change.
  if (c.ph === run.phase) {
    if (run.road) setObjective(campObjective(c.ph, c));
    return;
  }
  run.phase = c.ph;
  // Dev (Dec 8): `&end=lost` or `&end=won` opens that end screen a second into the fight, to look at it.
  if (params.has('end') && c.ph === 'fight') {
    const at = run;
    setTimeout(() => run === at && (params.get('end') === 'won' ? showWon() : showLost(campaignName())), 1000);
  }
  // `&rocket=1` (dev, Dec 6): Juno's fight won the moment it starts, for "The Rocket".
  // Dev: `&win=1` wins any campaign fight at once (to watch its outro, e.g. William's "The Walkway").
  if (((params.has('rocket') && run.stop.brute) || params.has('win')) && c.ph === 'fight') ws.send(JSON.stringify({ devWin: 1, form: Number(params.get('form')) || 0 }));
  // Dev (Dec 7): `&mech=1&tp=x,y` puts you there in the long bay once the fight starts.
  if (params.has('tp') && run.stop.mech && c.ph === 'fight') ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  setObjective(campObjective(c.ph, c));
  const name = campaignName();
  // Area 20: across the gap and onto their ground. The second half of the entrance, then the face-off, then the fight.
  if (run.stop.climb && c.ph === 'intro' && !run.arrived) {
    run.arrived = true;
    // The entrance has the camera now, and hands it back already framed on the arena.
    run.settled = true;
    hideBanner();
    run.talk = { lines: openingLines(run.stop, save.met), i: -1, age: 0, held: keys, last: 0 };
    // The Storm Keep (Dec 15): no film yet; their card over the rain, then the face-off's lines, then the fight.
    if (run.stop.keep) {
      const at = run;
      showBossCard(run.stop.hero, true, false, run.stop.name);
      setTimeout(() => run === at && showBossCard(run.stop.hero, false, false), RETRY_CARD_MS);
    } else run.entrance = teaEntrance(run.stop, 0, BOSS_ID, (show, instant) => showBossCard(run.stop.hero, show, instant, run.stop.name), save.met.includes(meetKey(run.stop)), youName());
    document.body.classList.add('cinema');
  }
  if (c.ph === 'side') {
    // Area 11 (Nov 27): into the hole over the hatchery. Black, then the hidden cave, side quest 1 (the road's `then`).
    const at = run;
    run.doorAt = performance.now();
    run.line = null;
    play('door');
    setTimeout(() => {
      if (run !== at) return;
      startStop(at.i, 1);
      run.fadeIn = performance.now();
    }, DOOR_BLACK_MS);
  } else if (c.ph === 'shop') {
    // Area 16's outfitter (Adrian, Nov 15): through the door into black, and out the other side. Going in, Jen looks up.
    const at = run;
    const going = !c.in;
    run.doorAt = performance.now();
    play('door');
    setTimeout(() => {
      if (run !== at) return;
      ws.send('{"door":1}');
      run.doorAt = 0;
      run.fadeIn = performance.now();
      if (going) Outfit.enterShop(performance.now());
    }, DOOR_BLACK_MS + SHOP_HOLD_MS);
  } else if (c.ph === 'board') {
    // Area 5: the village board, up close (noticeboard.js). Closing it gives you back the road.
    const at = run;
    play('door');
    openNoticeBoard(() => {
      if (run !== at) return;
      ws.send('{"read":1}');
    });
  } else if (c.ph === 'forge') {
    // Area 5: Vador's forge (forgepanel.js). Each level is paid for and saved as it's bought; leaving gives you back the room.
    // Lantern Row's swordsmith uses it too, under his own name (Dec 11).
    const at = run;
    openForgePanel(save, smithBuy, () => run === at && ws.send('{"forged":1}'), run.road?.shop?.smithy ? IKKAN_PANEL : {});
  } else if (c.ph === 'strike') {
    // Lantern Row's swordsmith (Dec 11, smithy.js): the strike with the master. The first clean blade earns a level he forges free:
    // his panel opens with it (the save's `opened` keeps that it's been given). Then the room's yours again.
    const at = run;
    escapeHeld = keys;
    const free = !save.opened?.includes(SMITH_FREE);
    run.entrance = createStrike(run.road, myId, free, (res) => {
      if (run !== at) return;
      document.body.classList.remove('cinema', 'escape', 'hud-out');
      if (res.kind === 'clean' && free) {
        save = { ...save, opened: [...(save.opened ?? []), SMITH_FREE] };
        storeSave(save);
        openForgePanel(save, smithBuy, () => run === at && ws.send('{"struck":1}'), { ...IKKAN_PANEL, free: 1 });
      } else ws.send('{"struck":1}');
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'jen') {
    // Talking to Jen (pitch C): the camera goes in close on her, the lines as subtitles. J moves them on, K walks away.
    const at = run;
    escapeHeld = keys;
    run.entrance = Outfit.createJenTalk(run.road, mine.x, !run.metJen, () => {
      if (run !== at) return;
      ws.send('{"bye":1}');
      document.body.classList.remove('cinema', 'escape', 'hud-out');
    });
    run.metJen = true;
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'blast') {
    // Area 1's cellar (Adrian, Nov 16): the charges, the boom, the hole into the mine (crownblast.js), over the frozen room.
    const at = run;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    run.entrance = createBlast(myId, COLORS[myId], () => {
      if (run !== at) return;
      ws.send('{"blasted":1}');
      document.body.classList.remove('cinema', 'escape', 'hud-out');
      run.fadeIn = performance.now();
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'lift') {
    // Area 16 (Adrian, Nov 9): the ride down from the bay, Harrow on the radio, over the frozen room. At the bottom the room moves you.
    const at = run;
    escapeHeld = keys;
    run.entrance = createLift(myId, youName(), () => quality, () => {
      if (run !== at) return;
      ws.send('{"landed":1}');
      document.body.classList.remove('cinema', 'escape', 'hud-out');
      run.fadeIn = run.liftAt = performance.now();
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'flee' && run.stop.flees === 'lastcall') {
    // Area 3 (Adrian, Nov 17, "Last Call"): he runs out his door and you kick it in (lastcall.js). Since Nov 18 (Adrian) that ends Area 3,
    // and Area 4 (the chase, the cable house, the chair) starts straight from it, no map between.
    hideBanner();
    const at = run;
    // The fight's last frame fades into his run out the door (Adrian, Nov 17, later: pick B "One Shot").
    // Dec 12 (Adrian's "B"): the film starts where the fight left off: him on the lip he was caught on (the room's `fx`), you where
    // you stood, the fight's own lens, so the dissolve is between two of the same picture.
    outFrom = { bx: c.fx, fling: c.bf, you: me && { x: me.x, y: me.y, f: me.f || 1 }, lens: lastLens && { ...lastLens, w: view.w, h: view.h } };
    keepFrame();
    finish();
    inGame = false;
    releaseControls();
    playLastCall('out', () => {
      if (run !== at) return;
      const next = nextAfter(run.i);
      if (next === null) return toMap();
      if (STOPS[next].films) return startStop(next);
      toMap(next);
      trail.play();
    }, 'out');
  } else if (c.ph === 'flee' && run.stop.flees === 'vow') {
    // Area 20's ending isn't built (Adrian, Nov 14: to talk about): a line, then on.
    showBanner(`${name.toUpperCase()} FALL`, 'call');
    const at = run;
    setTimeout(() => run === at && fled(), 2600);
  } else if (c.ph === 'flee') {
    // Area 13 (Adrian, Nov 7): William gets away. The escape plays over the frozen room and moves on by itself.
    hideBanner();
    const at = run;
    escapeHeld = keys;
    // Area 17 (Adrian, Nov 8): Mae doesn't die; Kalpe takes her back and you bring the crane down (rescue.js).
    // Area 19 (Adrian, Nov 14): Kalpe runs off (runoff.js).
    run.entrance =
      run.stop.flees === 'rescue'
        ? createRescue(c, myId, COLORS[BOSS_ID], youName(), () => quality, () => run === at && fled())
        : run.stop.flees === 'run'
          ? createRunoff(myId, () => run === at && fled())
          : createEscape(c, myId, COLORS[BOSS_ID], () => run === at && fled());
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'plate') {
    // Area 10's end (Adrian, Nov 26): "The Last Plate" (lastplate.js) over the frozen room; when it ends the room opens the way out.
    const at = run;
    escapeHeld = keys;
    hideBanner();
    run.entrance = createLastPlate(snaps[snaps.length - 1]?.gv?.to ?? 0, () => {
      if (run !== at) return;
      ws.send('{"opened":1}');
      document.body.classList.remove('cinema', 'escape', 'hud-out');
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'settle') {
    // Dec 6 (Adrian): a boss down fades the song low (later: "not too silent") until you absorb him; the song keeps playing under it, so carrySong still works.
    setSongLevel(0.2, 0.7);
  } else if (c.ph === 'death') {
    setSongLevel(0.2, 0.7);
    document.body.classList.remove('cinema', 'hud-out');
    showBanner(`${name.toUpperCase()} FALLS`, 'call');
  }
  else if (c.ph === 'list') {
    // The body lands, and the hit list comes up with his name about to be struck; not for a boss who isn't on it
    // (Adrian, Dec 1: Big Juno, one of The Boss's men).
    Fx.trigger({ k: 'thud', x: c.x, y: c.y });
    hideBanner();
    if (LIST.some((l) => l[2] === run.stop.hero)) run.listAt = performance.now();
  } else if (c.ph === 'claim') {
    run.lastAt = performance.now();
    showBanner('ABSORB THE POWER', 'call');
  } else if (c.ph === 'absorb') {
    hideBanner();
    play('absorb');
    setSongLevel(1, 0.7);
    if (currentMap === MOSS_HALL) warmLastPlate();
  } else if (c.ph === 'lost' && run.stop.brute) {
    // Area 1's brute: out of hearts, again on his card, no film.
    play('lose');
    showBanner('DEFEATED', 'call');
    const at = run;
    setTimeout(() => run === at && startStop(run.i, 'brute', true), 1800);
  } else if (c.ph === 'lost' && run.stop.lastCall) {
    // Area 3, the first boss (Adrian, Nov 17): out of hearts, it starts again on his card, no end screen, no films.
    play('lose');
    showBanner('DEFEATED', 'call');
    const at = run;
    setTimeout(() => run === at && startStop(run.i, 1, true), 1800);
  } else if (c.ph === 'lost') {
    play('lose');
    showLost(name);
  } else if (c.ph === 'done' && run.stop.brute) {
    // Area 1 (Nov 30, Adrian): absorbed, OBTAINED, then one of the Boss's men on the left rock shoots a rocket into the stack and you
    // dash right ("The Rocket", brutefilm.js) over the frozen room; then the road's second half from where you land.
    if (run.entrance) return;
    // Dec 10 (Adrian): the first gear you take is Juno's grenades, so its lesson opens here, right after the absorb; the film waits for it.
    const rocket = () => {
      hideBanner();
      const at = run;
      escapeHeld = keys;
      const [[, stubA], [, stubB]] = DROP_ROAD.snow.halves;
      const rockB = DROP_ROAD.snow.halves[1][0];
      // Nov 30, later (Adrian): the gunner far back on the guards' hut roof by the depot.
      const hut = DROP_ROAD.platforms.find((p) => p.depot === 'hut');
      // Dec 6 (Adrian: six of them, one points, the launcher fires): five more with guns, two on the roof by him, three on the walk to the
      // bridge. Spots mine.
      const walk = DROP_ROAD.platforms.find((p) => !p.depot && p.x < BRUTE_DX && p.x + p.w >= BRUTE_DX - 20);
      const hx = hut.x + hut.w - BRUTE_DX;
      const wx = walk.x + walk.w - BRUTE_DX;
      const stack = DROP_ROAD.platforms.find((p) => p.stack);
      const nook = DROP_ROAD.snow.powder.find(([k]) => k === 'nook');
      const film = createRocket({
        body: [c.x, c.y],
        bb: run.bb,
        stubs: [[stubA.x - BRUTE_DX, stubA.w], [stubB.x - BRUTE_DX, stubB.w]],
        rock: [rockB.x - BRUTE_DX, rockB.x + rockB.w - BRUTE_DX],
        gunner: [hx - 46, hut.y],
        // The last, nearest on the walk, is the one you drop (Dec 6, later, Adrian: "he should do stuff").
        crew: [[hx - 92, hut.y], [hx - 230, hut.y], [wx - 420, walk.y], [wx - 290, walk.y], [wx - 150, walk.y], [wx - 60, walk.y]],
        // Down on a knee just right of Juno's crate table (powder.js `nook`: the table 56 to 20 left of you, its top seen).
        cover: [nook[1] - BRUTE_DX + 40, stack.y],
        stack: [stack.x - BRUTE_DX, stack.x + stack.w - BRUTE_DX],
        x0: BRUTE_DX,
        color: COLORS[BOSS_ID],
        // The run's first frame (roadCamera across, roadCam's holdY up and down), so the film comes to rest exactly there.
        endCam: ([lx, ly]) => {
          const road = { ...DROP_ROAD.then, enter: { x: Math.round(lx + BRUTE_DX), y: Math.round(ly) } };
          const l = Art.roadCamera(road, road.enter.x, view);
          const y = Math.max(view.t - 1200 + view.h / 2, Math.min(view.t + view.h / 2, road.enter.y - view.h * 0.16));
          return { x: l + view.w / 2 - BRUTE_DX, y, z: 1 };
        },
        // Built while the plaque holds still: the run's floors, props and light map, so the switch draws from what's ready.
        warm: () => {
          const w = document.createElement('canvas');
          w.width = w.height = 8;
          const g = w.getContext('2d');
          const road = DROP_ROAD.then;
          const v = { ...view, l: Art.roadCamera(road, road.enter.x, view) };
          Art.drawRoad(g, road, v, null, 0, 0, performance.now());
          Snow.drawSnowLight(g, road, v);
        },
        // Dec 6, later (Adrian: no cut, he keeps running): the film ends with you running and its camera on the road's own frame, so play
        // takes over on the next frame, running on (bruteEnter.vx, autoRun) until you press something. A dissolve only on a skip. Called
        // inside the draw, so the switch waits for the frame to finish.
        done: (skipped) => {
          if (run !== at) return;
          if (skipped) keepFrame();
          const to = film.landing();
          queueMicrotask(() => {
            if (run !== at) return;
            bruteEnter = { x: Math.round(to[0] + BRUTE_DX), y: Math.round(to[1]), vx: 6.5 };
            startStop(run.i, 1);
            // The HUD fades in instead of appearing in one frame.
            document.body.classList.add('hud-in');
            setTimeout(() => document.body.classList.remove('hud-in'), 1200);
          });
        },
        ...rocketDev,
      });
      run.entrance = film;
      document.body.classList.add('cinema', 'escape');
    };
    if (save.bagSeen) rocket();
    else {
      const at = run;
      openBagLesson(MAFIA, () => run === at && rocket());
    }
  } else if (c.ph === 'done' && currentMap === MOSS_HALL) {
    // Area 10 (Nov 27, Adrian): the panel over his hall, its flat floor back, then Area 11 starts in it, dissolving from this frame.
    showWon();
    const next = nextAfter(run.i);
    if (next !== null) $('end-next').onclick = () => {
      keepFrame();
      carrySong = true;
      startStopSoon(next);
    };
  } else if (c.ph === 'done' && STOPS[nextAfter(run.i)]?.road?.pit) {
    // Emman (Nov 26, Adrian: straight in, no panel): the absorb's last frame dissolves into Area 9's opening film in the same pit.
    if (me) {
      const [px, py] = ownPosition(1);
      // at: how far across the fight's frame you stood; cy: the frame's middle. Area 9's camera starts on exactly that frame.
      pitEnter = { x: Math.round(px), y: Math.round(py), f: me.f || 1, at: (px - view.l) / view.w, cy: view.t + view.h / 2 };
    }
    keepFrame();
    carrySong = true;
    startStop(nextAfter(run.i));
  } else if (c.ph === 'done' && typeof STOPS[nextAfter(run.i)]?.road?.hall === 'number') {
    // Shade's fight (Dec 5, Adrian: smooth into Area 16): no panel; the absorb's last frame dissolves into Area 16 in the same hall, from
    // where you stood, on the fight's frame (the road's hall sits `hall` to the left).
    const hx = STOPS[nextAfter(run.i)].road.hall;
    if (me) {
      const [px, py] = ownPosition(1);
      hallEnter = { x: Math.round(px + hx), y: Math.round(py), f: me.f || 1, l: view.l + hx, cy: view.t + view.h / 2, title: true };
    }
    keepFrame();
    // Dec 9: The Shroud carries, Lanterns Out comes in under it (caveSong).
    carrySong = true;
    startStop(nextAfter(run.i));
  } else if (c.ph === 'done') showWon();
  else if (c.ph === 'drop') {
    // The end of Area 7 (Adrian, Nov 6): it looked like an ordinary way down, and the floor caves in under you.
    run.dropAt = performance.now();
    document.body.classList.add('cinema');
    run.line = null;
    // Area 14's skylight is glass: its sounds come with the stamp and the break.
    if (!run.road.search) play('rumble');
    // Area 11 (Dec 6, Adrian: "stop the music there"): Low Tide dies as the floor starts to give; silent till you're under Rods' water.
    if (run.road.sunk) setSong('none', 0, 0.5);
  } else if (c.ph === 'goal' && run.road.hidden) {
    // Area 11's hidden cave (side quest 1, Nov 27 mockup): no progress and no prize yet (Adrian: the prize is for later). In through the
    // hole: black, then back out on its lip with the hatchery's flag. Dec 4 (Adrian): from the trail's spur too, never the map.
    play('win');
    const at = run;
    run.doorAt = performance.now();
    run.line = null;
    play('door');
    setTimeout(() => {
      if (run !== at) return;
      startStop(at.i, 'back');
      run.fadeIn = performance.now();
    }, DOOR_BLACK_MS);
  } else if (c.ph === 'goal' && run.road.train) {
    // Area 1's train (Nov 28, Adrian): on car 6 the Boss isn't aboard; plan B, you jump off, the camera goes to the hotel (offtrain.js),
    // black, the sewer (sewer.js), then the tower road (part 'tower', for now). A skip goes straight to the tower road.
    hideBanner();
    run.line = null;
    run.queue.length = 0;
    const at = run;
    escapeHeld = keys;
    run.entrance = createOffTrain(myId, youName(), (skipped) => {
      if (run !== at) return;
      keepFrame();
      // Dec 11: on into the mouth (sewer.js 'in'), then the Old Drain; a skip lands on the next part you play, the drain itself.
      if (skipped) {
        startStop(at.i, 'drain');
        run.fadeIn = performance.now();
      } else playSewer(at.i, 'in');
    }, (ms) => {
      // Over the gorge there's no bank to land on: under Harrow's line the land dissolves slowly to the slopes (Dec 11).
      if (run === at) melt = { img: snapCanvas(), ms };
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'goal' && run.road.drain) {
    // The Old Drain's shaft (Dec 11): the ladder film from its start, the climb, the manhole, the depot.
    hideBanner();
    run.line = null;
    run.queue.length = 0;
    // Dec 12, later: the film picks up where you stand on the landing, in the drain's own shaft, on the road's own camera. Dec 14: moving as
    // it was, and you at the speed you ran in with; no held picture dissolving, it would ghost against the moving one.
    const cam0 = lastLens && { ...filmCam(lastLens), by: { x: lensBy.x, y: lensBy.y, z: lensBy.z }, run: Math.abs(me?.vx ?? 0) * STEPS_PER_SEC };
    playSewer(run.i, 'ladder', me ? ownPosition(1)[0] : null, cam0);
  } else if (c.ph === 'goal' && run.road.brute) {
    faceOff();
  } else if (c.ph === 'goal' && run.road.snow) {
    // Area 1 (Adrian, Nov 16): at the factory's back corner the climb (climb.js), the roof on your J, the lodge hears it, then down the
    // rope into the second half, the same stop.
    hideBanner();
    run.line = null;
    run.queue.length = 0;
    run.said = run.road.story.length;
    // The film picks up from you (Adrian, Nov 17): where you stand, your facing and the camera you were seen with.
    const [px, py] = me ? ownPosition(1) : [0, 0];
    const L = lastLens;
    const at = me ? { x: px, y: py, f: me.f || 1, cx: L ? L.l + view.w / L.z / 2 : view.l + view.w / 2, cy: L ? L.t + view.h / L.z / 2 : view.t + view.h / 2, z: L?.z ?? 1 } : null;
    keepFrame();
    finish();
    playClimb(run.i, 0, false, at);
  } else if (c.ph === 'goal' && run.road.drop) {
    // Black, then straight on to the fight below: the chooser first if there's anyone to choose.
    finish();
    const at = run;
    const next = nextAfter(run.i);
    seaCarry = !!run.road.sunk;
    setTimeout(() => {
      if (run !== at) return;
      if (next === null) return toMap();
      if (ownedGear(save.done).length < 2) return startStop(next);
      toMap(next);
      trail.play();
    }, FALL_BLACK_MS);
  } else if (c.ph === 'goal' && run.road.factory) {
    // Area 16's end (Dec 6, Adrian: his door is a lift you ride up): the ride over the frozen room (liftup.js), and Area 17 starts in
    // its black, where "The Smoke" opens on the car arriving.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const at = run;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    run.entrance = createLiftUp(myId, () => {
      if (run !== at) return;
      document.body.classList.remove('cinema', 'escape', 'hud-out');
      startStop(next);
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'goal' && run.road.store) {
    // Area 18's store bay (Dec 7, Adrian: J at the vent goes in; Dec 8: a coal door, not Area 2's vent): the door down and in (ventin.js),
    // then the chute's ride into the Drive Room (ductrun.js) out of its black.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const at = run;
    escapeHeld = keys;
    hideBanner();
    run.line = null;
    // The room stops sending its camp at the goal, so J's line goes now.
    promptSig = '';
    $('prompt').hidden = true;
    run.entrance = createVentIn(myId, () => {
      if (run !== at) return;
      document.body.classList.remove('cinema', 'escape', 'hud-out');
      playDuct(at.i);
    });
    document.body.classList.add('cinema', 'escape');
  } else if (c.ph === 'goal' && run.road.drive) {
    // Area 18's Drive Room (Dec 8): into the culvert, black, then the next stop (Mech William, until the Torn Balcony is built).
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const at = run;
    run.doorAt = performance.now();
    run.line = null;
    keepSong = true;
    setTimeout(() => {
      if (run !== at) return;
      startStop(next);
      run.fadeIn = performance.now();
    }, DOOR_BLACK_MS);
  } else if (c.ph === 'pet') {
    // Area 14 (Dec 18): the last ring is on a collar. The film picks up from this frame: you on the hill, the line on the ring, the
    // road's own camera and cave (beast.js).
    hideBanner();
    run.line = null;
    run.queue.length = 0;
    playBeast(run.i, { x: me ? ownPosition(1)[0] : run.road.pet.x, lens: lastLens && filmCam(lastLens) });
  } else if (c.ph === 'goal' && run.road.drown) {
    // Area 14's end (Adrian, Nov 30: a smooth way into Area 15): no panel. You're in her dark already; it goes black for a moment and
    // her entrance opens with you stepping out of the Shroud Hall's door, in the same stone.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const at = run;
    run.doorAt = performance.now();
    run.line = null;
    setTimeout(() => {
      if (run !== at) return;
      startStop(next);
      run.fadeIn = performance.now();
    }, DOOR_BLACK_MS);
  } else if (c.ph === 'goal' && run.road.root) {
    // Area 7's end. Dec 12, later (Adrian: lag at the end; "similar to ken"): on the Kill Pit's lip, black, the pre-fight (with gear to
    // choose), then his film takes you down the scaffold from where you stood (perch.js `setPerchFrom`). Larchfall's way, below.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const [px, py] = me ? ownPosition(1) : [run.road.goal.x, run.road.goal.y];
    setPerchFrom({ x: px - RW_PIT_DX, y: py - RW_PIT_DY, f: me?.f || 1 });
    keepSong = true;
    // The black already most of the way on (`rootFade`): it goes on from there, not from clear.
    const k = rootFade(px);
    const at = run;
    run.doorAt = performance.now() - k * DOOR_BLACK_MS;
    run.line = null;
    setTimeout(() => {
      if (run !== at) return;
      if (ownedGear(save.done).length < 2) return startStop(next);
      document.body.classList.add('bag-dark');
      toMap(next);
      trail.play();
    }, (1 - k) * DOOR_BLACK_MS + 120);
  } else if (c.ph === 'goal' && run.road.moss) {
    // Area 9's end (Adrian, Nov 26): the last plate is Bourbon's bait. No panel, no black: his entrance picks up from this very frame,
    // where you stand and the camera you were seen with (mossrise.js), in the same hall, now his fight's.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const [px, py] = me ? ownPosition(1) : [11590, 420];
    const L = lastLens;
    setRiseFrom({ x: px - Hall.HALL_DX, y: py, f: me?.f || 1, cam: { x: (L ? L.l + view.w / L.z / 2 : view.l + view.w / 2) - Hall.HALL_DX, y: L ? L.t + view.h / L.z / 2 : view.t + view.h / 2, z: L?.z ?? 1 } });
    startStop(next);
  } else if (c.ph === 'goal' && run.road.larch) {
    // Area 5's end (Dec 9, Adrian picked "Straight on"): no panel. Ken's entrance picks up from this frame, where you stand and the road's
    // camera, in the Rise's numbers (rise.js `setKenFrom`); Larchfall's song carries into the film's. With gear to choose, the pre-fight
    // over black first, as at Area 7's end.
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const [px, py] = me ? ownPosition(1) : [LF_GOAL.x, LF_GOAL.y];
    const L = lastLens;
    const cx = L ? L.l + view.w / L.z / 2 : view.l + view.w / 2;
    const cy = L ? L.t + view.h / L.z / 2 : view.t + view.h / 2;
    setKenFrom({ x: px - RISE_DX, y: py + RISE_DY, cam: { x: cx - RISE_DX, y: cy + RISE_DY, z: L?.z ?? 1 } });
    keepSong = true;
    if (ownedGear(save.done).length < 2) return startStop(next);
    const at = run;
    run.doorAt = performance.now();
    run.line = null;
    setTimeout(() => {
      if (run !== at) return;
      document.body.classList.add('bag-dark');
      toMap(next);
      trail.play();
    }, DOOR_BLACK_MS);
  } else if (c.ph === 'goal' && run.road.station) {
    // Area 13's end: out through room 6's garage door (Dec 9; till then the window, with a breath in room 6 as the train stopped), then
    // black, and Area 14 opens.
    play('win');
    finish();
    const next = nextAfter(run.i);
    if (next === null) return toMap();
    const at = run;
    run.line = null;
    setTimeout(() => {
      if (run !== at) return;
      run.doorAt = performance.now();
      setTimeout(() => {
        if (run !== at) return;
        startStop(next);
        run.fadeIn = performance.now();
      }, DOOR_BLACK_MS);
    }, ROOM6_HOLD_MS);
  } else if (c.ph === 'goal') {
    play('win');
    finish();
    const next = nextAfter(run.i);
    // A road straight after a road (Area 9 into 10, Adrian, Nov 7): you walked through the door, so the screen goes black and the next road
    // opens on the other side of it. No panel, no choosing: you're locked to the road's own hero anyway.
    if (next !== null && STOPS[next].kind === 'road') {
      const at = run;
      run.doorAt = performance.now();
      run.line = null;
      play('door');
      setTimeout(() => {
        if (run !== at) return;
        startStop(next);
        run.fadeIn = performance.now();
      }, DOOR_BLACK_MS);
      return;
    }
    // With no other gear to choose from, the map would only be a detour.
    const choice = next !== null && ownedGear(save.done).length > 1;
    const boss = next === null ? null : heroOf(STOPS[next].hero);
    showEnd({
      tone: 'road',
      verdict: 'Road cleared',
      line: next === null ? 'More areas are on the way.' : `${boss.full} awaits in Area ${STOPS[next].area}.${choice ? ' Choose your gear.' : ''}`,
      them: boss ? { hero: STOPS[next].hero, name: boss.name, sub: boss.title ?? '', mech: !!STOPS[next].mech, duo: STOPS[next].also != null } : {},
      next,
      nextLabel: next === null ? '' : choice ? 'Open your loadout' : `Fight ${boss.name}`,
    });
    if (choice)
      $('end-next').onclick = () => {
        toMap(next);
        trail.play();
      };
  }
}

{
  const next = STOPS[save.done];
  const place = !next?.open ? 'More areas soon' : next.kind === 'fight' ? `Next: ${heroOf(next.hero).name}` : `Next: ${next.road.name}`;
  $('campaign-sub').textContent = save.done ? `${unlockedHeroes(save.done).length} / ${HEROES.filter(Boolean).length} gear · ${place}` : 'Start the story';
}
$('campaign-open').addEventListener('click', () => {
  location.search = 'campaign=1';
});

if (practice) {
  $('leave').lastChild.textContent = 'Leave practice';
  $('pick-leave').hidden = false;
  $('menu-room').hidden = true;
  for (const b of document.querySelectorAll('.copy-link')) b.hidden = true;
  ws = createPractice(practice.bots, practice.level, onMessage, practice.map ?? null);
  onMessage({ t: 'hi', id: 0 });
} else if (local) {
  // Same screen (Dec 13): the hero select first (lpick.js); its start fills the room's seats and the fight begins.
  $('leave').lastChild.textContent = 'Leave match';
  $('leave').href = './?pvp=local';
  $('menu-room').hidden = true;
  // One screen for everyone: P1's own gear row, rounds, ping and bag go; each plate carries its player's cooldowns instead.
  document.body.classList.add('local-pvp');
  for (const b of document.querySelectorAll('.copy-link')) b.hidden = true;
  ws = local.room = createLocal(local, onMessage);
  onMessage({ t: 'hi', id: 0 });
  local.pick = createLocalPick({
    $,
    cfg: local,
    HEROES,
    ROSTER,
    HERO_COUNT,
    GEAR,
    gearIcon,
    portrait,
    gunFor,
    MAPS,
    MAP_BLURB,
    drawMapThumb: Art.drawMapThumb,
    LEVELS,
    play: (n) => (unlockAudio(), play(n)),
    room: local.room,
    nameOf,
    screen: () => screen,
    menuOpen: () => !$('menu').hidden,
    toggleMenu: () => setMenu($('menu').hidden),
    leave: () => (location.search = 'pvp=local'),
    onStart(seats) {
      local.room.start(seats);
      local.picking = false;
      snaps = [];
      pending = [];
      me = null;
      Fx.clearEffects();
      updateScreen();
    },
    repick() {
      local.picking = true;
      updateScreen();
    },
  });
} else if (hasRoom) connect();
else if (campaignPage) {
  // Lobby, as the skip card has it (Dec 17), with its house.
  $('leave').lastChild.textContent = 'Lobby';
  $('leave').querySelector('svg').innerHTML = '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h4.5V15h3v4.5H18V10"/>';
  // K takes you to the map from the campaign's menu (Adrian, Nov 6). In a room K still just closes the menu, so it can't drop you out of a match.
  $('leave').classList.add('has-k');
  $('leave').addEventListener('click', (e) => {
    e.preventDefault();
    // Straight back to Play's areas on the one you left (Adrian, Dec 12), not the lobby.
    if (run?.event) return eventBack();
    toMap(run ? run.i : save.done);
  });
  $('menu-room').hidden = true;
  $('end-map').addEventListener('click', () => (run?.event ? eventBack() : toMap()));
  trail = createTrail({
    $,
    portrait,
    HEROES,
    toneOf,
    gunFor,
    DIFFICULTIES,
    // The Lobby's event card (Vesper): her fight on the level picked on her panel.
    onEvent: (diff) => {
      unlockAudio();
      startEventSoon(diff);
    },
    onDiff: (diff) => {
      unlockAudio();
      play('pick');
      save = { ...save, diff };
      storeSave(save);
      return save;
    },
    onBrowse: () => {
      unlockAudio();
      play('browse');
    },
    // A key as a menu move ([dx, dy]), remaps included; null for any other key (Play's areas walk with it, Dec 12).
    navKey: (e) => NAV_KEYS[KEYS[e.code]] ?? null,
    // part: 1 for a side quest off the trail (Area 11's hidden cave).
    onPlay: (i, part = 0) => {
      // The home page opens on the map, so your name is asked when you first set off, with the map still behind and a way back.
      if (!save.name) {
        openName(true);
        $('name-close').hidden = false;
        $('name-box').classList.remove('first');
        return;
      }
      if (isTouch) goFullscreen();
      unlockAudio();
      startStopSoon(i, part);
    },
    // Both slots at once, so a swap is one save.
    onGear: ({ gearK, gear }) => {
      unlockAudio();
      play('pick');
      save = { ...save, gearK, gear };
      storeSave(save);
      return save;
    },
    // The rune you carry (Dec 1), or null.
    onRune: (rune) => {
      unlockAudio();
      play('pick');
      save = { ...save, rune };
      storeSave(save);
      return save;
    },
    onWear: (wear) => {
      unlockAudio();
      play('pick');
      save = { ...save, wear };
      storeSave(save);
      setWear(wear);
      return save;
    },
  });
  $('trail-go').addEventListener('click', () => trail.play());
  $('trail-bag').addEventListener('click', () => trail.bag());
  $('trail-you').addEventListener('click', () => openName(false));
  $('trail-levels').addEventListener('click', openLevels);
  // Dev (Nov 28, Adrian): straight to Area 1's truck depot, past the train and the sewer.
  $('trail-depot').addEventListener('click', () => (unlockAudio(), toTower(STOPS.findIndex((s) => s.road === DROP_ROAD))));
  // Dev (Dec 9, Adrian): straight into Area 18's Hangar (`?campaign=1&drive=hangar` does the same).
  $('trail-hangar').addEventListener('click', () => (unlockAudio(), toDrive('hangar')));
  // Dev (Nov 30, Adrian): straight out of Area 13's cage onto the dog chase (`?campaign=1&cage=run` does the same).
  $('trail-cage').addEventListener('click', () => {
    unlockAudio();
    startStop(STOPS.findIndex((s) => s.road?.clock));
    ws.send(JSON.stringify({ run: 1, flag: -1 }));
  });
  // Dev (Dec 10, Adrian): Area 13's train with the chasers after you (`?campaign=1&cage=train&car=7&calm=0`), and its Garage at the
  // hooks' stair (`?campaign=1&cage=garage`).
  const toCage = (msg) => {
    unlockAudio();
    startStop(STOPS.findIndex((s) => s.road?.clock));
    ws.send(JSON.stringify({ run: 1, flag: 1, ...msg }));
  };
  $('trail-train').addEventListener('click', () => toCage({ train: 7, calm: false }));
  $('trail-garage').addEventListener('click', () => toCage({ garage: true }));
  $('trail-reset').addEventListener('click', () => {
    // Forget everyone you've met: full face-offs and entrances again.
    play('pick');
    save = { ...save, met: [] };
    storeSave(save);
    $('trail-reset').textContent = 'Reset done';
  });
  // Edit on the confirmation is back to the field; the X closes (Dec 12).
  $('name-back').addEventListener('click', () => askName(null));
  $('name-close').addEventListener('click', closeName);
  $('name-input').addEventListener('input', () => ($('name-error').textContent = ''));
  $('name-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = cleanName($('name-input').value);
    if (!name) {
      $('name-error').textContent = 'Type a name first.';
      return;
    }
    // A change (not the first name) asks first (Dec 12, Adrian: "a confirmation too"); signed in, once per 7 days.
    if (!$('name-box').classList.contains('first') && !nameAsk) {
      if (name === save.name) return closeName();
      const wait = accountIn() ? renameWait() : null;
      if (wait) {
        $('name-error').textContent = renameWaitWords(wait);
        return;
      }
      return askName(name);
    }
    // Signed in, the name is the account's, and nobody else may have it.
    try {
      await renameAccount(name);
    } catch (err) {
      // Taken, or the 7 days not up: back to the field with why.
      if (nameAsk) askName(null);
      $('name-error').textContent = err.message;
      return;
    }
    nameAsk = null;
    $('name-input').readOnly = false;
    const first = !save.name;
    unlockAudio();
    play('pick');
    save = { ...save, name };
    storeSave(save);
    // Load it back so the dev name's open map comes and goes with the name.
    save = loadSave();
    applyName();
    $('name-box').hidden = true;
    document.activeElement?.blur?.();
    // The first time, the story starts here: the cliff, then straight on to Area 1.
    if (first && save.done === 0) return playDrop();
    trail.open(save);
  });
  applyName();
  // After the page has its layout, or the map has no height to draw to.
  setScreen('map');
  // Back from a GPU reset's reload (top of file, 'contextrestored'): the stop you were in.
  const resume = JSON.parse(sessionStorage.getItem('parcade-resume') || 'null');
  sessionStorage.removeItem('parcade-resume');
  if (save.name && resume) {
    resume.climb !== undefined ? playClimb(resume.climb) : startStop(resume.i, resume.part);
    // A reload has had no tap yet, so no sound, and a film waits on black for one (Dec 13): the mark asks, and the first tap or key goes on.
    askTap = true;
    // The tap ask is the mark's: no card over it.
    $('loading-card').hidden = true;
    $('loading-mark').hidden = false;
    $('loading-mark').textContent = isTouch ? 'Tap to continue' : 'Press any key to continue';
    const tapped = () => {
      askTap = false;
      $('loading-mark').textContent = 'Loading';
      $('loading-mark').hidden = !loading;
      removeEventListener('pointerdown', tapped, true);
      removeEventListener('keydown', tapped, true);
    };
    addEventListener('pointerdown', tapped, true);
    addEventListener('keydown', tapped, true);
  }
  // The first Campaign click asks your name before anything else (Adrian's call).
  else if (save.name && DROP_FILM) playDrop();
  // Nov 16: `?campaign=1&climb=1` plays Area 1's climb, the lodge and the rope down (`&at=ms&hold=1` freezes a moment of the climb).
  else if (save.name && params.has('climb')) playClimb(0, params.get('at') === 'dodge' ? dodgeAt() : Number(params.get('at')) || 0, params.has('hold'));
  // Area 2's films on their own (Nov 16): `?campaign=1&hotel=1` the War Room on, `&vent=1` the vent and lift, `&cards=1` the ending.
  else if (save.name && params.has('hotel')) playHotel(1);
  // Nov 17: `?campaign=1&bank=1` the counting house on its own (the hotel stop's part 1).
  // Nov 20: `?campaign=1&larch=1` opens Area 5, Larchfall, on its own.
  else if (save.name && params.has('larch')) {
    startStop(STOPS.findIndex((s) => s.road?.larch));
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Dec 6: `?campaign=1&root=1` opens Area 7, Rootwater, on Ken's Rise (to see the Rise's cliffs from its road).
  else if (save.name && params.has('root')) {
    startStop(STOPS.findIndex((s) => s.road?.root));
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Nov 21: `?campaign=1&ken=1` opens Area 6, Ken's fight on his Rise, intro first (`&at=ms&hold=1` seeks and holds it, rise.js).
  else if (save.name && params.has('ken')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === TRAPPER));
  // Nov 24: `?campaign=1&emman=1` opens Area 8, Emman's fight in the Kill Pit, intro first (`&at=ms&hold=1` seeks and holds it, perch.js).
  else if (save.name && params.has('emman')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === POACHER));
  // Area 9 from its start, in Emman's pit.
  else if (save.name && params.has('pit')) {
    startStop(STOPS.findIndex((s) => s.road?.pit));
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  else if (save.name && params.has('moss10')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === BOURBON));
  // Dec 5: `?campaign=1&will=1` William's fight (Area 17) from "The Lights"; `?campaign=1&home=1&tp=x,y` Area 16 anywhere on it.
  else if (save.name && params.has('will')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === HANDLER && !s.mech));
  // Dev (Dec 7): Mech William's fight in the long bay; `&tp=x,y` once it starts.
  else if (save.name && params.has('mech')) startStop(STOPS.findIndex((s) => s.name === 'Mech William'));
  else if (save.name && params.has('home')) {
    startStop(STOPS.findIndex((s) => s.road?.factory));
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Dec 7: `?campaign=1&store=1&tp=x,y` Area 18's store bay, left out of the Workbench; `store=vent` with the trolley under the vent
  // (`tp=-1022,358` stands you on it).
  else if (save.name && params.has('store')) {
    const st = STOPS.findIndex((s) => s.road?.store);
    if (params.get('store') === 'vent') STOPS[st].road.store.cart.x = STOPS[st].road.store.track[0];
    startStop(st);
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Dev (Dec 16): Mae's fight; `&win=1&resc=ms&hold` her outro (rescue.js) that far in, held.
  else if (save.name && params.has('mae')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === MAE));
  // Dev (Dec 17): Kalpe's fight from its film; `&duel=ms&hold` starts the film (duel.js) that far in, held. `&met=1` the rematch's short cut.
  else if (save.name && params.has('kalpe')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === NINJA && !s.also));
  // Rods' fight, the Fishery, from its film (Nov 28).
  else if (save.name && params.has('rods')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.hero === ANGLER));
  // Area 11 from its start in Bourbon's hall (`&tp=x,y` somewhere else on it).
  else if (save.name && params.has('sunk')) {
    startStop(STOPS.findIndex((s) => s.road?.hall));
    // `&tp=x,y`: put you there (the dev name's click does the same).
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Nov 30: `?campaign=1&drown=1` Area 14, The Drowned Way, from its start (`&tp=x,y` anywhere on it).
  else if (save.name && params.has('drown')) {
    // Past Harry's pet is the other side of the canal (Dec 18).
    startStop(STOPS.findIndex((s) => s.road?.drown), +(params.get('tp') ?? '0').split(',')[0] > 6700 ? 'shore' : 0);
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Nov 29: `?campaign=1&cage=1` Area 13 from its start; `&cage=run` straight out of the cage (`&tp=x,y` anywhere on the run).
  else if (save.name && params.has('cage')) {
    startStop(STOPS.findIndex((s) => s.road?.clock));
    if (params.get('cage') === 'run' || params.get('cage') === 'garage') ws.send(JSON.stringify({ run: 1, flag: Number(params.get('flag') ?? (params.get('cage') === 'garage' ? 1 : -1)), garage: params.get('cage') === 'garage' }));
    if (params.get('cage') === 'catch') ws.send(JSON.stringify({ catch: 1 }));
    if (params.get('cage') === 'train') ws.send(JSON.stringify({ run: 1, flag: 1, train: Number(params.get('car') ?? 7), calm: params.get('calm') !== '0' }));
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // Nov 28: `?campaign=1&sewer=1` Area 1's sewer walk on its own; `&offtrain=1` the train put at car 6's goal (the get-off film).
  else if (save.name && params.has('sewer')) playSewer(STOPS.findIndex((s) => s.road === DROP_ROAD), ['climb', 'in', 'ladder'].includes(params.get('sewer')) ? params.get('sewer') : null);
  // Dec 11: `&drain=1` the Old Drain on its own (with `&tp=x,y`).
  else if (save.name && params.has('drain')) {
    startStop(STOPS.findIndex((s) => s.road === DROP_ROAD), 'drain');
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // `&depot=1` straight onto the truck depot road (the dev name's Depot button on the map does the same).
  else if (save.name && params.has('depot')) {
    toTower(STOPS.findIndex((s) => s.road === DROP_ROAD));
    // `&tp=3480,200` drops you somewhere on it (Dec 5: onto the hut's roof for Harrow's call).
    if (params.has('tp')) ws.send(JSON.stringify({ tp: params.get('tp').split(',').map(Number) }));
  }
  // `&brute=1` straight into Big Juno's fight (Dec 5, for stills).
  // `&rocket=1&at=ms&hold` the same, won at once, into "The Rocket" from `at` (Dec 6).
  else if (save.name && (params.has('brute') || params.has('rocket'))) startStop(STOPS.findIndex((s) => s.road === DROP_ROAD), 'brute');
  // `&seedea=1` Seedea's test fight on The Tide Steps (Dec 13), with `&bk=under|blow|brk|last` for one of her moves.
  else if (save.name && params.has('seedea')) startStop(STOPS.findIndex((s) => s.kind === 'fight' && s.map === KEN_RISE), 'seedea');
  // `&face=ms&hold` "Face-Off" over the depot road at its goal, from `ms` in, or held there (Dec 6, stills).
  else if (save.name && params.has('face')) {
    toTower(STOPS.findIndex((s) => s.road === DROP_ROAD));
    ws.send(JSON.stringify({ tp: [DROP_ROAD.goal.x - 20, DROP_ROAD.goal.y] }));
    setTimeout(() => run && faceOff({ from: Number(params.get('face')) || 0, hold: params.has('hold') }), 2500);
  }
  // `&manhole=1` the depot road from the manhole film; `&sewer=climb` the sewer from its ladder.
  else if (save.name && params.has('manhole')) toTower(STOPS.findIndex((s) => s.road === DROP_ROAD), true);
  // Dec 5: `&train=x` lands you on the first big crate car (their train arrives), then puts you at x 9 s later (stills of their train).
  else if (save.name && params.has('train')) {
    startStop(STOPS.findIndex((s) => s.road === DROP_ROAD));
    setTimeout(() => ws.send(JSON.stringify({ tp: [2900, 240] })), 3000);
    setTimeout(() => ws.send(JSON.stringify({ tp: [Number(params.get('train')) || 2900, 230] })), 12000);
  }
  else if (save.name && params.has('offtrain')) {
    startStop(STOPS.findIndex((s) => s.road === DROP_ROAD));
    const g = DROP_ROAD.first.goal;
    setTimeout(() => ws.send(JSON.stringify({ tp: [g.x + 4, g.y] })), 4500);
  }
  // `?campaign=1&winery=1` the winery on its own from the top floor (`&at=ms` the stair at that time, `&at=room` the cellar), then Area 3.
  else if (save.name && params.has('winery')) playWinery(1, params.get('at') === 'room' ? 'room' : Number(params.get('at')) || 'top', params.has('hold'));
  // Dec 17: `?campaign=1&canal=1` Area 14's canal on its own (canal.js; `canal={"x":4300}` a state, `&hold` frozen), then the ledge it comes
  // out on. Not on the road yet.
  else if (save.name && params.has('canal')) playCanal(STOPS.findIndex((s) => s.road?.drown));
  // Dec 18: `?campaign=1&beast=1` Harry's pet from its waking (beast.js; `beast={"d":3900}` on the ride, `{"dive":0.8}`, `&hold` frozen).
  else if (save.name && params.has('beast')) playBeast(STOPS.findIndex((s) => s.road?.drown), null, JSON.parse(params.get('beast') || '1'));
  // `?campaign=1&duct=1` Area 18's coal chute on its own (`duct=duck|break` starts there), then Area 18's next stop.
  else if (save.name && params.has('duct')) playDuct(STOPS.findIndex((s) => s.road?.store));
  // Dec 8: `?campaign=1&drive=1` Area 18's Drive Room, the road out of the chute's landing.
  // Dec 9: `drive=hangar` starts just inside the Hangar's torn wall, `drive=high` on its high gantry over the cracked deck.
  else if (save.name && params.has('drive')) {
    const at = { hangar: 'hangar', high: [5400, 452] }[params.get('drive')] || params.get('tp')?.split(',').map(Number);
    toDrive(at);
  }
  else if (save.name && params.has('vent')) {
    setRig(true);
    setPack(true);
    // Nov 22: `&vent=lift` starts on the car's roof at the lift film.
    scene = createVent(youName(), () => (keepFrame(), endScene(), playWinery(1, 'top')), params.get('vent'));
    setScreen('scene');
  } else if (save.name && params.has('lastcall')) {
    // Nov 17: `?campaign=1&lastcall=behind|through|out|chase|ledge|cover|raid|descent` Area 3's and 4's films on their own (through goes on
    // into the fight).
    const k = params.get('lastcall');
    // Nov 27: `lastcall=dinner` Area 1's last film, The Boss at dinner ("Let him come.").
    if (k === 'dinner') {
      scene = createDinner(youName(), () => (endScene(), toMap()));
      setScreen('scene');
    } else if (k === 'behind') {
      setPack(true);
      scene = createBehind(youName(), () => (endScene(), toMap()));
      setScreen('scene');
    } else if (k === 'through') playThrough(2); else playLastCall(['out', 'chase', 'ledge', 'cover', 'raid', 'descent'].includes(k) ? k : 'chase', () => toMap());
  }
  // The page's own first open: the start screen (Dec 11).
  else trail.open(save, undefined, true);
  // Back from Same screen's hero select or match (Dec 13): straight into PvP, on the step it names.
  const pvpAt = params.get('pvp');
  if (['choose', 'local', 'online'].includes(pvpAt) && $('name-box').hidden && !scene) {
    trail.pane('pvp');
    pvpHub.open(pvpAt);
  }
}
// Accounts (Nov 30): only on the home page and the campaign, so a save from another device never lands mid-room.
if (!practice && !hasRoom && !local) startAccount(accountName);

// Signed in, the campaign calls you by your account's name. If the map was asking for a name, that's the answer.
function accountName(name) {
  if (save.name === name) return;
  const asked = campaignPage && !$('name-box').hidden && !save.name;
  save = { ...save, name };
  storeSave(save);
  save = loadSave();
  applyName();
  if (!asked) return;
  $('name-box').hidden = true;
  if (save.done === 0) playDrop();
  else trail.open(save);
}

function applyName() {
  HEROES[SNIPER].full = save.name || 'You';
  $('trail-you').textContent = save.name || 'Name';
  $('trail-reset').hidden = !isDev(save);
  $('trail-reset').textContent = 'Reset';
  $('trail-levels').hidden = !isDev(save);
  $('trail-depot').hidden = !isDev(save);
  $('trail-cage').hidden = !isDev(save);
  $('trail-hangar').hidden = !isDev(save);
  $('trail-music').hidden = !isDev(save);
}

// Area 18's Drive Room road, put at `at` [x, y] if given (on the Hangar's first flag for the Dev button).
function toDrive(at) {
  if (at === 'hangar') at = [4760, 740];
  startStop(STOPS.findIndex((s) => s.road?.store), 1);
  if (at) ws.send(JSON.stringify({ tp: at }));
}

// The name box's confirmation: the name it asks about, or null while you type.
let nameAsk = null;
const NAME_NOTE = 'The story calls you by it. Campaign only, and you can change it on the map.';
function askName(name) {
  nameAsk = name;
  const first = $('name-box').classList.contains('first');
  $('name-title').textContent = first ? 'Your name' : name ? 'Change your name?' : 'Change your name';
  $('name-input').readOnly = !!name;
  $('name-go').textContent = first ? 'Begin' : name ? 'Confirm' : 'Save';
  $('name-back').hidden = !name;
  const wait = accountIn() ? renameWait() : null;
  $('name-note').textContent = first
    ? NAME_NOTE
    : name
      ? `You'll be ${name}.${accountIn() ? ' You can’t change it again for 7 days.' : ''}`
      : wait
        ? renameWaitWords(wait)
        : accountIn()
          ? 'Signed in, you can change it once every 7 days.'
          : 'The story calls you by it.';
  $('name-error').textContent = '';
  if (!name && !isTouch) $('name-input').focus({ preventScroll: true });
  else if (name) $('name-go').focus({ preventScroll: true });
}

function openName(first) {
  $('name-close').hidden = first;
  $('name-box').classList.toggle('first', first);
  askName(null);
  $('name-input').value = save.name;
  // The first time there's nothing behind it yet: the story hasn't started.
  $('name-box').hidden = false;
  // Not on a touch screen: the box stays centred until you tap the field (style.css moves it up for the keyboard then).
  if (!isTouch) $('name-input').focus({ preventScroll: true });
}

function closeName() {
  nameAsk = null;
  $('name-input').readOnly = false;
  $('name-box').hidden = true;
  $('trail-go').focus({ preventScroll: true });
}

// ---------- The opening film, played once after you name yourself ----------

// The Drop: the plane, the jump, the landing; then straight into Area 1, fading from the film's last picture into the road.
let handoff = null;
function playDrop() {
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  if (isTouch) goFullscreen();
  setPack(true);
  scene = createDrop(save.name, (ended) => {
    if (ended) {
      const c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      c.getContext('2d').drawImage(canvas, 0, 0);
      handoff = { img: c, at: performance.now() };
    }
    scene = null;
    $('prompt').hidden = true;
    $('scene-close').hidden = true;
    sceneSig = '';
    startStop(0);
    if (run?.road) view.l = Art.roadCamera(run.road, run.road.start.x, view);
  }, Number(params.get('at')) || 0, params.has('hold'));
  setScreen('scene');
}
const HANDOFF_MS = 1100;
function drawHandoff(now) {
  // Counted in drawn frames (each at most 50 ms), so a bake that freezes the first frames can't use the fade up (Nov 29).
  handoff.t = (handoff.t ?? 0) + Math.min(50, Math.max(0, now - (handoff.last ?? now)));
  handoff.last = now;
  const a = 1 - handoff.t / (handoff.ms ?? HANDOFF_MS);
  if (a <= 0) return void (handoff = null);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = a * a;
  ctx.drawImage(handoff.img, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
}
// A dissolve inside a film (the train's call, Dec 11): the held frame eases out over its ms; unlike handoff it moves no camera.
let melt = null;
function drawMelt(now) {
  melt.t = (melt.t ?? 0) + Math.min(50, Math.max(0, now - (melt.last ?? now)));
  melt.last = now;
  const u = Math.min(1, melt.t / melt.ms);
  if (u >= 1 || screen !== 'play') return void (melt = null);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1 - u * u * (3 - 2 * u);
  ctx.drawImage(melt.img, 0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
}

// The end of Area 1's snow (Nov 16): the climb and the roof (climb.js), The Boss hearing it at dinner in his speakeasy (lastcall.js
// createDinner, Nov 27: the vault film dropped), then Area 2, The Grand Hotel. Area 1 counts as cleared from the roof. Each film fades from the last one.
function playClimb(i, from = 0, freeze = false, at = null) {
  resumeAt = { climb: i };
  dropOldSprites(20000);
  // The climb and the way down: already in his rappel kit (Adrian, Nov 16: tactical gear here).
  setRig(true);
  setPack(true);
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  // Dec 15: the climb ends under the lantern's iron and the dinner opens on the same iron going past, so the dissolve is short.
  scene = createClimb(save.name, () => nextScene(() => createDinner(save.name, () => {
    keepFrame();
    endScene();
    startStop(i + 1);
  }), 120), from, freeze, at);
  setScreen('scene');
}
// Area 1's sky over the backdrop's top: snow.js's darkest night colour, a star tile laid on the world (so it doesn't slide with you).
const STAR_TILE = 400;
let starTile = null;
function drawHighSky(x, y, w, h) {
  ctx.fillStyle = '#02050c';
  ctx.fillRect(x, y, w, h);
  if (!starTile) {
    starTile = document.createElement('canvas');
    starTile.width = starTile.height = STAR_TILE;
    const g = starTile.getContext('2d');
    let n = 7741;
    const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) {
      const u = r();
      g.fillStyle = `rgba(${u > 0.92 ? '255,236,200' : '220,232,255'},${(0.2 + u * 0.55).toFixed(2)})`;
      g.fillRect(Math.floor(r() * STAR_TILE), Math.floor(r() * STAR_TILE), u > 0.97 ? 2 : 1, u > 0.97 ? 2 : 1);
    }
  }
  for (let tx = Math.floor(x / STAR_TILE) * STAR_TILE; tx < x + w; tx += STAR_TILE)
    for (let ty = Math.floor(y / STAR_TILE) * STAR_TILE; ty < y + h; ty += STAR_TILE) {
      const sy = Math.max(ty, y);
      const ey = Math.min(ty + STAR_TILE, y + h);
      if (ey > sy) ctx.drawImage(starTile, 0, sy - ty, STAR_TILE, ey - sy, tx, sy, STAR_TILE, ey - sy);
    }
}
// Area 1 after the train (Nov 28): the sewer's clips and its ladder (sewer.js), then the depot road from the manhole film (manhole.js);
// a skip past the climb goes straight to the road. at: 'climb' starts on the ladder.
function playSewer(i, at = null, from = null, cam0 = null) {
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  dropBeat = 'low';
  scene = createSewer(
    youName(),
    (skipped) => {
      keepFrame(at === 'in' && !skipped ? SAME_MS : undefined);
      endScene();
      // Dec 11: the walk in ends at the mouth and the Old Drain comes up; the ladder goes on to the manhole and the depot. Dec 12 (Adrian:
      // the film and the road connected): the walk in is shot in the drain's own world and ends on the road's camera, so its last frame
      // dissolves into the road (keepFrame's handoff), no black; a skip still fades up from black.
      if (at === 'in') {
        startStop(i, 'drain');
        if (skipped) run.fadeIn = performance.now();
        else {
          // Dec 14: nothing pops: the Loading mark only if it really takes a while, the HUD fading in.
          $('loading-mark').classList.add('late');
          document.body.classList.add('hud-in');
          setTimeout(() => document.body.classList.remove('hud-in'), 1200);
        }
      } else toTower(i, !skipped);
    },
    at,
    DRAIN_ROAD,
    from,
    cam0 ?? (at === 'in' ? roadStartCam(DRAIN_ROAD) : null),
  );
  setScreen('scene');
  // Dec 14: the ladder clip is drawn from what the road already built, so it goes straight on: no held frames, no mark.
  if (at === 'ladder' && cam0) {
    loading = null;
    $('loading-mark').hidden = true;
    musicAhead(0.5);
  }
}
// A stop's music in play. Area 1's train and depot (Dec 6, later, Adrian): the plane's beat bare (audio.js `ridelow`) till Juno's film.
// Dec 6 (Adrian): the big cave plays "Mossglass": Area 9 from the Mosscave on (mossmap.js CAVE_X), Area 11 and its hidden cave up to the
// drains' brick (sunkmap.js SEAM). Crossing either edge crossfades (drawWorld).
// Dec 6 (Adrian): from the drains' brick on, Rods' calm song, "Low Tide" (audio.js `rodscalm`), down into his Fishery.
function caveSong(road, x) {
  // Dec 7 (Adrian): the hidden cave its own, "The Drowned Temple" (audio.js `temple`).
  if (road?.hidden) return 'temple';
  // Dec 9 (Adrian): the Drowned Way past Shade's gate (its last, in her stone), "Lanterns Out" (audio.js `shadeway`), on into her fight.
  if (road?.drown) return road.swept ? 'shadeway' : run?.stop?.song ?? 'fight';
  // Dec 9 (Adrian): Area 16 the same in her stone, up to William's back door (homemap.js HOUSE); his house its own, "Clockwork House"
  // (audio.js `williamhouse`, Dec 9, his ask: "very very techy").
  if (road?.factory) return x < HOUSE ? 'shadeway' : 'williamhouse';
  if (road?.sunk && x >= SUNK_DRAINS[0]) return 'rodscalm';
  return (road?.pit && road.moss && x >= CAVE_X) || (road?.sunk && x < SUNK_DRAINS[0]) ? 'mossglass' : null;
}
function playSong() {
  const cave = caveSong(run?.road, me?.x ?? run?.road?.start?.x);
  if (cave) return cave;
  // Rods' film opens silent (fishfilm.js brings Low Tide in under the water); Area 13 walks to it up to the cage (catch.js cuts it).
  if (run?.stop?.kind === 'fight' && run.stop.hero === ANGLER && run.talk) return 'none';
  if (run?.road?.hunt) return ['caught', 'cell', 'trophy'].includes(snaps[snaps.length - 1]?.camp?.ph) ? 'none' : 'rodscalm';
  // Dec 6 (Adrian): Juno's record plays on through the run to the climb film.
  if (run?.road?.goal === DROP_ROAD.then.goal) return BRUTE_FIGHT.song;
  return run?.road === DROP_ROAD || run?.road?.train || run?.road?.drain ? 'ridelow' : run?.stop?.song ?? 'fight';
}
// Area 1 (Nov 29, later, Adrian): onto the bridge's rock, "Face-Off" (brutefilm.js) over the frozen road: his radio, he comes up from
// his crate, sees you, the two of you talk; then his fight from its last frame, the bridge still whole. dev: `?campaign=1&face=ms&hold`.
function faceOff(dev = {}) {
  hideBanner();
  run.line = null;
  run.queue.length = 0;
  const at = run;
  escapeHeld = keys;
  const [px] = me ? ownPosition(1) : [run.road.goal.x];
  run.entrance = createFaceOff({
    x0: BRUTE_DX,
    juno: [BRUTE_DX + BRUTE_FIGHT.start.boss[0], BRUTE_FIGHT.start.boss[1]],
    you: px,
    // His radio's speaker on the table (Dec 6, Adrian: the camera goes to it first while its record mixes in).
    radio: (([, x, y]) => [x + RADIO_AT[0], y + RADIO_AT[1]])(DROP_ROAD.snow.powder.find(([k]) => k === 'bench')),
    ...dev,
    name: youName(),
    color: COLORS[BOSS_ID],
    card: (show, instant) => {
      if (run !== at) return;
      showBossCard(MAFIA, show, instant, BRUTE_NAME, BRUTE_FIGHT.tag, [BRUTE_DX + BRUTE_FIGHT.start.boss[0], BRUTE_FIGHT.start.boss[1]]);
    },
    done: () => {
      if (run !== at) return;
      keepFrame();
      startStop(run.i, 'brute');
    },
  });
  document.body.classList.add('cinema', 'escape');
}
// The plane's beat (Dec 6, Adrian): on from Parcademy's train coming up beside you through the get-off, bare and low through the sewer and
// the manhole (later, his), lifted by the depot's "Area 1 · The Depot" card with a sting, the bare beat on (dropBeat). Its own name, a new
// level of Area 1 (Adrian, Dec 6).
function depotTitle() {
  dropBeat = false;
  setSong(playSong());
  setSongLevel(1);
  sting();
  showAreaTitle(run.stop.area, 'The Depot');
}
function toTower(i, manhole = false) {
  startStop(i, 'tower');
  run.fadeIn = performance.now();
  if (!manhole) return depotTitle();
  // Up out of the manhole (Nov 28, latest): a film over the depot road, then it's yours.
  escapeHeld = keys;
  // `&manhole=1&at=ms` seeks it, `&hold=1` holds that frame (dev stills, Dec 5).
  run.entrance = createManhole(myId, () => {}, Number(params.get('at')) || 0, params.has('hold'));
  document.body.classList.add('cinema', 'escape');
}
// Area 14: Harry's pet wakes under you and runs for the river (Dec 18, beast.js), then the canal. at: where the road left you, if it did.
function playBeast(i, at = null, from = null) {
  resumeAt = { i, part: 'beast' };
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  keepSong = !!at;
  scene = createBeast(
    youName(),
    STOPS[i].road,
    (canal) => {
      endScene();
      keepSong = true;
      playCanal(i, true, canal);
    },
    at,
    typeof from === 'object' ? from : null,
    params.has('beast') && params.has('hold'),
  );
  setScreen('scene');
}
// Area 14's canal (Dec 17, canal.js), then stop i's road past it (campaign.js SHORE_ROAD). played: not the dev link; scene1: the swim the
// ride has opened already, as it left it.
function playCanal(i, played = false, scene1 = null) {
  resumeAt = { i, part: 'canal' };
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  const from = played ? null : JSON.parse(params.get('canal') || '1');
  const out = () => {
    keepFrame();
    endScene();
    startStop(i, 'shore');
  };
  scene = scene1 ?? createCanal(youName(), out, typeof from === 'object' ? from : null, !played && params.has('hold'));
  scene1?.then(out);
  setScreen('scene');
}
// Area 18's coal chute (Dec 8, ductrun.js): out of the climb-in's black, the ride down, the fall into the Drive Room; then the Drive Room's
// road, stop i's part 1 (Dec 8, route B). The store bay's song carries on through it, low.
function playDuct(i) {
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  keepSong = true;
  scene = createDuctRun(
    youName(),
    () => {
      keepFrame();
      endScene();
      keepSong = true;
      startStop(i, 1);
      run.fadeIn = performance.now();
    },
    params.get('duct'),
  );
  setScreen('scene');
}
// One film into the next, fading from the last one's picture.
// ms: the dissolve's length (keepFrame's own when left out).
function nextScene(make, ms) {
  keepFrame(ms);
  $('prompt').hidden = true;
  $('scene-close').hidden = true;
  sceneSig = '';
  scene = make();
}
function endScene() {
  scene = null;
  $('prompt').hidden = true;
  $('scene-close').hidden = true;
  sceneSig = '';
}
// Area 2, The Grand Hotel (Adrian, Nov 16; docs/hotel.md): the War Room and the interrogation (warroom.js), your choice saved, the vent and
// the lift down (vent.js); then (Nov 28, Adrian) out of the second vent onto the winery's top floor and the winery (playWinery), to the
// Illusionist's boom. Every time you play the stop.
function playHotel(i) {
  setRig(true);
  setPack(true);
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  scene = createWarRoom(youName(), (spared) => {
    save = { ...save, spared };
    storeSave(save);
    nextScene(() => createVent(youName(), () => {
      keepFrame();
      endScene();
      playWinery(i, 'top');
    }));
  });
  setScreen('scene');
}
// Area 2's winery (Nov 17, winery.js; Area 2's since Nov 28): the top floor to the rail, down the stair's well on the rope (S), the cart,
// the cut, the cellar you play, the charges, the Illusionist's side of the wall to the boom. That ends Area 2; Area 3 goes straight on
// from it: the wall blowing in (createThrough), then The Boss. i: Area 2's stop.
function playWinery(i, from = 0, freeze = false) {
  resumeAt = { i, part: 'winery' };
  setRig(true);
  setPack(true);
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  scene = createWinery(youName(), () => {
    setRig(false);
    save = finishStop(save, i);
    storeSave(save);
    nextScene(() => throughFilm(i + 1));
    showAreaTitle(STOPS[i + 1].area, STOPS[i + 1].name);
  }, from, freeze, (back) => createBehind(youName(), back), wineryRoom());
  setScreen('scene');
}
// Area 3, The Boss (Adrian, Nov 28): every time, the wall blowing in on him, the talk and his card (lastcall.js createThrough), then his
// fight (the stop's part 1). Declarations, not consts: the dev entry `lastcall=through` runs at load, before these lines.
function throughFilm(i) {
  return createThrough(youName(), () => (keepFrame(), endScene(), startStop(i, 1)));
}
function playThrough(i) {
  setRig(false);
  setPack(true);
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  scene = throughFilm(i);
  setScreen('scene');
  showAreaTitle(STOPS[i].area, STOPS[i].name);
}
// Area 3's tally room (Nov 22, tallyroom.js): Seddy is there unless the last thing you did in the War Room was shoot him; the cart's
// chest (50 coins) and the vault (150 coins; Adrian's numbers) are yours once, kept in the save like any chest's.
// The vault (Dec 14, Adrian): its 150 coins, the Storm Shell and the Courier's Pack, each on its own found card.
function wineryRoom() {
  return {
    seddy: save.spared !== false,
    chest: save.opened.includes('winery-chest'),
    vault: save.opened.includes('winery-vault'),
    busy: () => !$('found').hidden,
    give(what) {
      if (what === 'coins') {
        if (save.opened.includes('winery-chest')) return;
        save = { ...save, coins: save.coins + 50, opened: [...save.opened, 'winery-chest'] };
        storeSave(save);
        showBanner('+50 COINS', 'call');
        return;
      }
      if (save.opened.includes('winery-vault')) return;
      const found = VAULT_CLOTHES.filter((id) => !save.closet.includes(id));
      save = { ...save, coins: save.coins + 150, opened: [...save.opened, 'winery-vault'], closet: [...save.closet, ...found] };
      storeSave(save);
      showBanner('+150 COINS', 'call');
      foundQueue = found.map((id) => [id.replace(/\d+$/, ''), Number(id.match(/\d+$/)[0])]);
      if (foundQueue.length) openFound(...foundQueue.shift());
    },
  };
}
// Area 3's end after the fight (Nov 17, lastcall.js): from `part` on, chase → ledge → chair (the rifle), each fading from the last.
// Area 4 (Adrian, Nov 18): films only, the chase down his tunnel, the cable house, the Illusionist in the chair and the rifle; then cleared
// and on to the map, the way Area 3 used to end.
function playFilms(i) {
  playLastCall('chase', () => {
    save = finishStop(save, i);
    storeSave(save);
    const next = nextAfter(i);
    if (next === null) return toMap();
    // Nov 20 (Adrian): The Way Down goes straight on into Area 5, Larchfall: no map, its card over the fade up from the film's black.
    if (STOPS[next]?.road?.larch) return startStop(next);
    toMap(next);
    trail.play();
  });
  showAreaTitle(STOPS[i].area, STOPS[i].name);
}
// last: the part it stops after (Nov 18: Area 3 ends on his run out, Area 4 plays the rest).
function playLastCall(part, done, last = 'descent') {
  setRig(false);
  setPack(true);
  clearRoom();
  inGame = false;
  currentMap = -1;
  Fx.clearEffects();
  view.l = (W - view.w) / 2;
  releaseControls();
  // cover: the lower landing under the cable house, his rifle against your pistol (standoff.js, Nov 18). raid: Parcademy, the rifle,
  // Harrow (raid.js); descent: the tunnel, the stairs, Ken's boys (descent.js). A film ended by Skip says 'skip': the next one starts
  // on its played part.
  const order = ['out', 'chase', 'ledge', 'cover', 'raid', 'descent'];
  const make = { out: createRunOut, chase: createChase, ledge: createLedge, cover: createStandoff, raid: createRaid, descent: createDescent };
  const go = (k, how) => {
    const nextK = k === last ? null : order[order.indexOf(k) + 1];
    const end = (how2) => {
      if (nextK) return nextScene(() => go(nextK, how2));
      keepFrame();
      endScene();
      setPack(false);
      done();
    };
    const from = k === 'out' ? outFrom : undefined;
    outFrom = null;
    return make[k](youName(), end, save.diff ?? 'medium', how, from);
  };
  scene = go(part);
  // Dec 6: the run-out keeps the Boss's fight record playing till his lever kills the power (lastcall.js createRunOut).
  holdSong = part === 'out';
  setScreen('scene');
  holdSong = false;
}
// The picture on the canvas now, faded out over whatever comes next.
// ---------- The fake loading screen (Dec 10, Adrian; docs/loading.md) ----------
// Every stop builds its pictures on its first frames (1-2 s on a PC, Area 7 the worst). The page can't paint while it builds, so a panel
// sat frozen and a road's first frames showed the wrong place. Now any startStop raises a small "Loading" (#loading-mark) and the loop
// draws nothing for two frames (the mark paints over the last picture, still on the canvas), and on a road until you're in (its camera
// needs you: Area 7 showed stone); then it draws, slow; the mark goes after four smooth frames. 6 s at most.
// late: a film starting (setScreen 'scene', Dec 11): the mark fades in only after 0.25 s (tape.css `.late`, an opacity animation the
// compositor runs even while the build holds the page), so a quick start never flashes it.
function startLoading(late = false) {
  // From a menu or the map the canvas holds an old picture: black instead.
  const cold = screen !== 'play' && screen !== 'scene';
  if (cold) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  loading = { at: performance.now(), held: 0, smooth: 0, card: cold };
  // Dec 17, Adrian's pick B: from a menu or the map, the loading card (index.html #loading-card) in place of black and the small mark.
  // Area to area keeps the held picture and the mark (his Dec 10 call: seamless).
  clearTimeout(cardOff);
  $('loading-card').classList.remove('out');
  $('loading-card').hidden = !cold;
  if (cold) $('loading-card').querySelector('.lc-tip').textContent = LOSS_TIPS[(lossTip = (lossTip + 1) % LOSS_TIPS.length)];
  $('loading-mark').hidden = cold;
  $('loading-mark').classList.toggle('late', late);
  // The song is booked 3 s ahead while the first frames hold the main thread (Dec 10, Adrian: it came 2 s late).
  musicAhead(3);
}
// ---------- The event (Dec 14): Vesper, the Moth Queen, under the shop ----------
// Solo: you and her, five lives each, any of the five levels, as many tries as you like. Her own room (vesper.js createVesperFight) on
// the campaign fight's pattern, so the talk, the banners and the end card are the campaign's; run.i is -1 and run.event says which.
// No rewards yet: docs/vesper.md lists the five cosmetics for a later session. `&fixed=1`: her light bridges as fixed stone (the switch).
function startEvent(diff, retry = false) {
  resumeAt = null;
  dropOldSprites(20000);
  startLoading(lateMark);
  lateMark = false;
  stopAttract();
  dropBeat = false;
  clearRoom();
  const stop = { ...EVENT_STOP, song: vesperSong(1) };
  run = { i: -1, part: 0, event: stop.event, diff, stop, road: null, phase: '', said: 0, line: null, lineAt: 0, lessons: [], taught: 0, card: null, cardAt: 0, began: performance.now(), fell: false, queue: [], fired: new Set(), flew: 0, screams: [], speaker: null, spokeAt: null, beatTo: 0, talk: null, lastAt: 0, life: 1 };
  grabLit = false;
  $('skill2').classList.remove('lit');
  setMafiaCold(false);
  setPack(false);
  setRig(false);
  Pit.PIT_ROAD.live = false;
  $('area-tag').textContent = `Event · ${MAPS[ROSE_WINDOW].name}`;
  $('area-tag').dataset.diff = DIFFICULTIES[diff]?.label ?? '';
  $('area-tag').hidden = false;
  // Her lines on a first meeting, a short one after (EVENT_STOP `again`); Try again goes straight in.
  const talk = retry ? [] : openingLines(stop, save.met);
  if (talk.length) run.talk = { lines: talk, i: -1, age: 0, held: keys, last: 0 };
  practice = { bots: 1, level: 'medium' };
  inGame = true;
  document.body.dataset.mode = 'fight';
  releaseControls();
  currentMap = -1;
  syncMap(ROSE_WINDOW);
  ws = createVesperFight(diff, save.gear, onMessage, save.gearK, runeOf(save), { fixed: params.has('fixed') });
  onMessage({ t: 'hi', id: 0 });
  if (!run.talk) ws.send('{"go":1}');
  showBanner('VESPER AWAITS', 'fight');
  play('fight');
}
function startEventSoon(diff, retry = false) {
  if (loading?.soon) return;
  stopAttract();
  startLoading();
  loading.soon = true;
  $('stop-end').hidden = true;
  if (screen === 'map' || screen === 'home') document.body.dataset.screen = 'wait';
  requestAnimationFrame(() => setTimeout(() => startEvent(diff, retry)));
}
// Out of the event: the Lobby with her panel open again.
function eventBack() {
  toMap();
  trail.event();
}
// Her snapshots (onCamp hands them all here): a banner and her song for each new life, her fall, then the end card.
function onEventCamp(c, mine) {
  updatePrompt(c, mine);
  const vq = c.vq;
  if (c.ph === 'fight' && vq) {
    const lit = vq.md === 'fly' && vq.la?.some((hp) => hp > 0);
    setObjective(lit ? 'Break her lanterns' : 'Hit her while she’s down');
    if (vq.l !== run.life) {
      run.life = vq.l;
      run.stop.song = vesperSong(vq.l);
      setSong(run.stop.song, 0, 2);
      showBanner(VESPER_LIVES[vq.l - 1].toUpperCase(), vq.l === 5 ? 'call' : 'fight', false, 1600);
    }
  }
  if (c.ph === run.phase) return;
  run.phase = c.ph;
  if (params.has('win') && c.ph === 'fight') ws.send('{"devWin":1}');
  if (c.ph === 'intro' || c.ph === 'fight') setObjective(c.ph === 'fight' ? 'Break her lanterns' : '');
  else setObjective('');
  if (c.ph === 'fall') {
    showBanner('VESPER FALLS', 'fight', false, 1800);
    run.lastAt = performance.now();
    play('ko');
  } else if (c.ph === 'done') eventEnd(true);
  else if (c.ph === 'lost') eventEnd(false);
}
function eventEnd(won) {
  const diff = run.diff;
  const tier = DIFFICULTIES[diff] ?? DIFFICULTIES.medium;
  const me0 = snaps.at(-1)?.p?.find((p) => p.id === myId);
  const vq = snaps.at(-1)?.camp?.vq;
  const big = (v, tone = '') => `<b class="num${tone ? ` ${tone}` : ''}">${v}</b>`;
  const of = (t) => `<span class="bc-of">${t}</span>`;
  const lives = me0 ? { label: 'Your lives', html: `${inkHearts(me0.lives, LIVES)}${big(Math.max(0, me0.lives), won ? 'gold' : '')}${of(`/ ${LIVES}`)}` } : null;
  const hers = won
    ? { label: 'Level', html: `<i class="medal medal-${diff}"></i><b class="bc-medal">${tier.label}</b>` }
    : { label: 'Her lives left', html: `${inkHearts(6 - (vq?.l ?? 1), 5)}${big(6 - (vq?.l ?? 1), 'red')}${of('/ 5')}` };
  showEnd({
    tone: won ? 'won' : 'lost',
    verdict: won ? 'Victory' : 'Defeated',
    line: won ? 'The Moth Queen has fallen. Her candle is out.' : 'Vesper still stands.',
    them: { hero: VESPER_CARD, name: 'Vesper', state: won ? 'down' : 'up' },
    tiles: [lives, hers].filter(Boolean),
    tipLabel: won ? '' : 'Tip',
    tip: won ? '' : 'Break all three lanterns and she comes down. Hit her then, before she rises.',
    next: -1,
    nextLabel: won ? 'Fight again' : 'Try again',
    gear: true,
  });
  $('end-area').textContent = 'Event';
  $('end-place').textContent = `· ${MAPS[ROSE_WINDOW].name} ·`;
  $('end-diff').className = `end-diff medal-${diff}`;
  $('end-diff').lastChild.textContent = tier.label;
  $('end-next').onclick = () => startEventSoon(diff, true);
  $('end-gear').onclick = () => {
    toMap();
    trail.bag();
  };
}

// From a menu (the Lobby's Fight, an Area end's Next): the panel shuts and the mark paints first, then the stop builds. Its build alone
// held the page up to 1.7 s (Dec 10, measured: Emman's), with the last menu frozen and no mark. startStop itself stays synchronous, as
// its callers use the new `run` straight after.
function startStopSoon(i, part = 0, retry = false) {
  if (loading?.soon) return;
  stopAttract();
  startLoading();
  loading.soon = true;
  $('stop-end').hidden = true;
  if (screen === 'map' || screen === 'home') document.body.dataset.screen = 'wait';
  requestAnimationFrame(() => setTimeout(() => startStop(i, part, retry)));
}
// The card stays up 1 s at least (a quick build would only flash it), then fades in 0.3 s (ink.css `.out`).
function dropCard(at, title) {
  const card = $('loading-card');
  cardOff = setTimeout(() => {
    card.classList.add('out');
    cardOff = setTimeout(() => {
      card.hidden = true;
      // The area's title waits for the card, as it waits for the mark (Dec 12).
      if (title) showAreaTitle(...title);
    }, 300);
  }, Math.max(0, 1000 - (performance.now() - at)));
}
function holdForLoad(now, gap, empty) {
  const L = loading;
  // startStop names the area just after startLoading, so the card reads it on the first held frame.
  if (L.card && !L.held) $('loading-card').querySelector('.lc-where').textContent = [$('area-tag').textContent, $('area-tag').dataset.diff].filter(Boolean).join(' · ');
  // A road holds until you're in, on 'wait' too: drawing then baked the world under the arena's camera before the song started (Dec 10).
  // A fight holds for as long as it has no map (`empty`): those frames draw nothing, so they never count as smooth.
  // A fight still waiting on its room ('wait') holds too: that screen draws the arena under the fight's own camera, which flashed between
  // Area 7's road and Emman's film for a frame (Dec 12, Adrian).
  if (L.held < 2 || empty || (screen === 'wait' && run && !run.road && now - L.at < 3000) || ((screen === 'play' || screen === 'wait') && run?.road && !me && now - L.at < 1500)) return ++L.held;
  L.smooth = gap < 40 ? L.smooth + 1 : 0;
  if (L.smooth >= 4 || now - L.at > 6000) {
    const title = L.title;
    loading = null;
    if (!askTap) $('loading-mark').hidden = true;
    musicAhead(0.5);
    if (L.card) dropCard(L.at, title);
    else if (title) showAreaTitle(...title);
  }
  return false;
}
function snapCanvas() {
  const c = document.createElement('canvas');
  c.width = canvas.width;
  c.height = canvas.height;
  c.getContext('2d').drawImage(canvas, 0, 0);
  return c;
}
// ms: shorter where both sides show the same place from the same camera, so only you dissolve and no ghost of you is left behind.
const SAME_MS = 320;
function keepFrame(ms) {
  handoff = { img: snapCanvas(), at: performance.now(), ms };
}

// 'all' shows the move control and the shoot button over a film, 'move' only the move control (style.css `data-act`).
let act = '';
function setAct(mode) {
  if (mode === act) return;
  act = mode;
  if (mode) document.body.dataset.act = mode;
  else delete document.body.dataset.act;
}

// The button a prompt wants, on a phone (paint.js `cueKey`): it swells and shrinks till you press it (ink.css `.cued`), in a ring that fills
// with the ask's time, and shows even in a film that hides the controls. With the joystick, a direction marks the stick.
const CUE_ID = { J: 'shoot', K: 'skill', L: 'skill2', Shift: 'dash', Space: 'jump' };
const CUE_ARROW = { A: 'left', D: 'right', S: 'down' };
function markCues(now) {
  for (const [key, c] of cues) {
    const el = CUE_ID[key] ? $(CUE_ID[key]) : controls === 'stick' ? $('stick') : $('pad').querySelector(`.arrow.${CUE_ARROW[key]}`);
    const on = now - c.at < 250;
    el.cue ??= el.appendChild(Object.assign(document.createElement('span'), { className: 'cue-ring', innerHTML: '<b></b>' }));
    el.classList.toggle('cued', on);
    el.classList.toggle('cue-timed', on && c.u !== undefined);
    el.classList.toggle('cue-fail', on && !!c.fail);
    if (!on) {
      cues.delete(key);
      continue;
    }
    el.cue.style.setProperty('--cue', Math.min(1, c.u ?? 0).toFixed(2));
    const tag = el.cue.firstChild;
    if (tag.textContent !== (c.tag ?? '')) tag.textContent = c.tag ?? '';
    // A film before any fight has put no gear on the key yet; K is always Parker's rifle.
    if (key === 'K' && !el.dataset.hero) el.querySelector('.skill-icon').innerHTML ||= gearIcon(SNIPER);
  }
}

function drawScene(now) {
  const back = !!scene.wantsBack?.();
  // A finger held anywhere walks where a film says so (holdMoves). It never fires (Adrian, Nov 23): the fire button does (filmWantsJ).
  const k = frozeAt !== null ? 0 : keys | sceneTap | escTap | (sceneHold && scene.holdMoves?.() ? (scene.holdDir && sceneHoldLeft ? KEY.LEFT : KEY.RIGHT) : 0);
  sceneTap = 0;
  // A skip dissolves from the last picture into wherever it lands (never an instant cut).
  // Esc asks to skip (Dec 12; K did before), not while the film wants your keys (wantsBack, usesK) or plays, except for the dev name.
  if (k & ~sceneHeld & SKIP && !back && !scene.usesK?.() && (!scene.playing?.() || isDev(save))) {
    escTap = 0;
    confirmSkip(() => (keepFrame(), scene?.skip()));
  }
  // J skips the line on screen in a film that hands it over (`skipLine`); the Last Call films do it in their own clock (lastcall.js base).
  if (k & ~sceneHeld & KEY.SHOOT && scene.skipLine && !scene.playing?.()) {
    const left = takeSkip();
    if (left > 0) scene.skipLine(left);
  } else if (k & ~sceneHeld & KEY.SHOOT && !filmWantsJ()) finishTyping();
  sceneHeld = k;
  // Films see K only when they ask for it (wantsBack, usesK), and never Esc.
  const state = scene.frame(ctx, view, quality, (back || scene.usesK?.() ? k : k & ~BACK) & ~SKIP, cineNow(now));
  // The two moments you act: the scene waits for your shot, and the hit list waits for you to close it.
  const need = state === 'aim' || state === 'close' ? state : '';
  if (need === sceneSig) return;
  sceneSig = need;
  $('scene-close').hidden = need !== 'close';
  const el = $('prompt');
  el.hidden = need !== 'aim';
  $('shoot').classList.toggle('teach', need === 'aim');
  if (need !== 'aim') return;
  if (isTouch) el.textContent = 'Fire';
  else el.replaceChildren('Press ', Object.assign(document.createElement('kbd'), { textContent: 'J' }), ' to fire');
}

// A tap or click on a film never fires (Adrian, Nov 23). The first shows Skip and pause for 3 s; one while they show is J on the line
// (finishes its typing, then on to the next line), unless the film wants J itself right now: then the fire button shows instead.
canvas.addEventListener('pointerdown', (e) => {
  if (!filmOn()) return;
  // A tap is also what lets a scene opened straight from a link make sound.
  unlockAudio();
  const shown = revealCine();
  // A fight's entrance, or Area 17's escape (its talk).
  if (!scene) return shown && skipLineJ(run.entrance, cineNow(performance.now()));
  // Area 2's choice (Dec 8): the left half of the screen is Kill (K), the right half Spare (L), as its prompt reads.
  if (scene.wantsBack?.()) sceneTap = e.clientX < innerWidth / 2 ? BACK : KEY.SKILL2;
  else if (shown && !filmWantsJ()) sceneTap = KEY.SHOOT;
  sceneHold = true;
  sceneHoldLeft = e.clientX < innerWidth / 2;
});
addEventListener('pointermove', (e) => e.pointerType === 'mouse' && filmOn() && revealCine());
// A film on screen: a scene, a fight's entrance and face-off, or an escape.
const filmOn = () => (screen === 'scene' ? !!scene : !!run?.entrance && document.body.matches('.cinema, .escape'));
// The film reads J itself right now: played, a prompt up, waiting on your shot, or the standoff's hold.
const filmWantsJ = () => !!scene && (!!scene.playing?.() || !!scene.pad?.() || sceneSig !== '' || !!scene.holdShoot?.() || performance.now() - promptSeen.at < 250);
// A film's Skip and pause, shown for 3 s (style.css `cine-ui`). True if they were already showing.
let cineUiTimer = 0;
function revealCine() {
  const shown = document.body.classList.contains('cine-ui');
  document.body.classList.add('cine-ui');
  clearTimeout(cineUiTimer);
  cineUiTimer = setTimeout(() => document.body.classList.remove('cine-ui'), 3000);
  return shown;
}
// Area 2's vent: a finger held down crawls.
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => (sceneHold = false));
// The same button skips Area 13's escape.
$('scene-skip').addEventListener('click', () => (scene ? confirmSkip(() => (keepFrame(), scene?.skip())) : run?.entrance?.escape && skipEscape()));

// onYes runs only if they choose Skip. Continue is focused and lit, so a stray Enter keeps the scene going.
function confirmSkip(onYes) {
  if (askSkip) return;
  askSkip = onYes;
  syncFreeze();
  $('skip-ask').hidden = false;
  // On Continue, the lit one (Dec 17, Adrian; Skip was first from Dec 13).
  $('skip-no').focus({ focusVisible: !isTouch, preventScroll: true });
}

function answerSkip(yes) {
  const onYes = askSkip;
  if (!onYes) return;
  askSkip = null;
  syncFreeze();
  $('skip-ask').hidden = true;
  document.activeElement?.blur?.();
  if (yes) onYes();
}
$('skip-yes').addEventListener('click', () => answerSkip(true));
$('skip-no').addEventListener('click', () => answerSkip(false));
// The campaign's menu Back to map (`leave`), from the skip box too (Dec 13).
$('skip-map').hidden = !campaignPage;
$('skip-map').addEventListener('click', () => (answerSkip(false), $('leave').click()));
$('skip-ask').querySelector('.ink-x').addEventListener('click', () => answerSkip(false));
$('scene-close').addEventListener('click', () => scene?.close());
$('scene-pause').addEventListener('click', () => setMenu(true));

// Frames drive the game; this only keeps a hidden tab connected, since browsers stop frames there.
setInterval(() => {
  if (document.hidden) runSteps();
}, 100);

// Playtime (account.js): fights, roads and films, not menus or a tab left open. A film needs no keys, so it gets 5 minutes instead of 1.
let inputAt = performance.now();
for (const ev of ['keydown', 'pointerdown', 'pointermove']) addEventListener(ev, () => (inputAt = performance.now()), { capture: true, passive: true });
setInterval(() => {
  if (document.hidden || !$('menu').hidden || (screen !== 'play' && screen !== 'scene')) return;
  if (performance.now() - inputAt < (filmOn() ? 300000 : 60000)) countTime(campaignPage ? 'campaign' : hasRoom || local ? 'pvp' : 'practice', 5);
}, 5000);
requestAnimationFrame(frame);

globalThis.__arena = { scene: () => !!scene, film: () => scene, run: () => run, cage: () => run?.entrance?.state?.() ?? null, talk: () => run?.talk?.lines[run.talk.i]?.text ?? null, line: () => run?.line?.text ?? null, screams: () => run?.screams, startStop, startStopSoon, playDrop, toMap, save: () => save, room: () => ws, me: () => me, latest: () => snaps[snaps.length - 1], ping: () => ping, setKeys: (k) => (keys = k), pick: sendHero, map: sendMap, screen: () => screen, view: () => ({ ...view, quality, scale }), lens: () => lastLens };

// The page's boot mark (index.html, Dec 11): the game started; "Loading" stays only if a stop is already building.
window.booted = true;
sessionStorage.removeItem('parcade-heal');
if (!loading && !askTap) $('loading-mark').hidden = true;
