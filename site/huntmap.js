// Area 13, The Cage, up to the cage (Nov 29; Adrian: start in Rods' Fishery as his fight left it, then brick like Area 11's drains, and
// William and Greg catch you with a crew of two, "The Hunt": Greg's bark coming closer, his shadow on the walls, dogs flushing you along
// the walkways, the way back flooding shut, a dead-end pump hall with a cage on a rail trolley in the vault). The layout as plain data:
// huntrun.js runs it, huntart.js paints it, catch.js films the end. Every number mine, unseen. Rows 75 apart, gaps a plain jump.
import { MAPS } from './sim.js';

// The drains' water (Area 11's, so its brick faces' wet band lands on it). Under it is a fall.
export const WATER_Y = 466;
// Rods' Fishery, its floors exactly as his fight's (sim.js 'Harry’s Grotto'). Its picture is the fight's own (fishery.js), up to the seam.
// `off`: not on the way out (the jetty, the net rack, the lamp gantry are).
// Dec 5 (Adrian: "it should be the same as Area 12, just copy it"): his lamp ledge (index 6, [800, 940] at 195) is back as in the
// fight, the drains' first walk starts where it ends.
// Dec 10: the fight lost its lamp ledge and jib (sim.js), so the way out is the jetty and the net rack.
export const FISH_FLOORS = MAPS.find((m) => m.name === 'Harry’s Grotto').platforms.map((p, i) => ({ ...p, fish: true, off: ![2, 5].includes(i), i })).map(({ i, ...p }) => p);
// The Fishery's right wall: its picture left of here, the drains right (a band of dark between, as Area 11's hall meets its cave).
export const FISH_SEAM = 990;
// You start on his jetty, the whole basin round you, and leave off the net rack's end (740, 270).
export const START = { x: 470, y: 345, f: 1 };

// [x0, x1, y, kind]: 'culvert' the outfall tunnel out of the basin (low brick vault), 'walk' a brick walkway with its coping, 'hall' the
// pump hall's floor, 'sill' the high ledge by the hall (the chest's).
// Dec 7 (Adrian: "area 12 doesn't have that wall on the right or the extra platform"): the culvert walk that ran on from his ledge is
// gone. The first walk starts a row down, one long running double jump (270) past the ledge's end, out of the fight's frame, so from the
// basin it's the same picture as Area 12 and the way on shows only once you head right.
// Dec 10: the Fishery squeezed in and its ledge gone, so the first walk starts a running double jump (250) past the net rack's end (740).
export const FLOORS = [
  [990, 1640, 270, 'walk'],
  [1700, 2320, 345, 'walk'],
  [2400, 2760, 420, 'walk'],
  [2850, 3120, 420, 'walk'],
  [3180, 3480, 345, 'walk'],
  [3540, 4160, 345, 'walk'],
  [4230, 4460, 420, 'walk'],
  [4530, 5000, 345, 'walk'],
  [5080, 5700, 345, 'walk'],
  [5790, 6060, 420, 'walk'],
  [6130, 6380, 345, 'walk'],
  [6200, 6300, 195, 'sill'],
  [6440, 6640, 270, 'walk'],
  [6700, 7700, 420, 'hall'],
];
// The hall's ends: the arch you come in under, the wall with William's door. Nothing gets past the wall.
export const HALL = { x0: 6700, x1: 7700, y: 420, arch: 6720, door: 7600, roof: 120 };
// Where the cage comes down (the trolley's rail over the hall's middle), and the crew's places for the film.
export const CATCH = { x: 7150, y: 420, rail: [6800, 7560], railY: 150, gallery: [6760, 6960], galleryY: 250, lever: 6930 };

// The engines' platforms: the crewman's (CATCH.gallery, the lever and the cleat) round engine one's column, and (Nov 29, later; Adrian:
// "add more soldiers, a catwalk above like this one") its twin round engine two's.
export const DECKS = [
  { x0: CATCH.gallery[0], x1: CATCH.gallery[1], col: 6894, cleat: true },
  { x0: 7340, x1: 7540, col: 7386 },
];
// The ambush (Adrian, Nov 29: "crates or boxes, so it looks like they were hiding there planning to ambush me ... then they all come out,
// pointing their guns at me"): crates on the floor and on both platforms, a soldier crouched behind each one with `at`; n crates high, one
// more beside it (`by`, which side), `out` how far he steps out from behind it once he's up.
export const CRATES = [
  { x: 6995, y: HALL.y, n: 2, by: -1, at: 1, out: 30 },
  { x: 7450, y: HALL.y, n: 2, by: 1, at: 1, out: -46 },
  { x: 6800, y: CATCH.galleryY, n: 1, at: 1 },
  { x: 7408, y: CATCH.galleryY, n: 1, by: 1, at: 1 },
  { x: 7505, y: CATCH.galleryY, n: 1, at: 1 },
];
// The hunt's flags (its own, before the workshop's): each is clear of every dog (they're sent home on a respawn, and only come again past
// their mark, ahead of the flag).
export const FLAGS = [
  { x: 1760, y: 345 },
  { x: 3580, y: 345 },
  { x: 4840, y: 345 },
  { x: 6170, y: 345 },
];
// The beats, in the order you meet them. bit: the room's `b` flags (the page plays each once and times its pictures from it).
//   bark: far off, echoing down the drains. shadow: a huge dog's shadow slides along the far wall in the lamp's light (Greg, unseen).
//   shark: Rods' shark breaches out of the channel just ahead of you, showing off, and goes back under (Dec 6, Adrian: "remove those
//   dogs, instead add the shark jumping"; the two flushes and the whistle that called them home are gone; `x` where it trips, `at` where
//   it leaps, `dir` its way). sluice: a gate slams down behind you and the water roars in past it. greg: Greg himself on the gallery across the channel, keeping
//   level with you, then gone into a pipe. hall: into the pump hall (a creak up in the vault).
export const BEATS = [
  { k: 'bark', x: 1480, bit: 1 },
  { k: 'shadow', x: 2470, bit: 2 },
  { k: 'shark', x: 3620, bit: 4, at: 3900, dir: -1 },
  { k: 'sluice', x: 4760, bit: 16 },
  { k: 'greg', x: 5160, bit: 64 },
  { k: 'shark', x: 5900, bit: 32, at: 6150, dir: 1 },
  { k: 'hall', x: 6760, bit: 128 },
];
// The sluice: its frame over the walk at x, the gate's foot when down. The flood's water stands at `high` behind it after.
export const SLUICE = { x: 4610, y: 345, high: 380 };
// A second whistle sends the second pack home once you're well into the last stretch (they've done their job: you're on the way in).
export const RECALL2 = 6150;
// Where the culverts the dogs come out of open in the walls: x, the floor's y, and how high their mouth sits over it.
export const CULVERTS = [
  { x: 3230, y: 345, h: 0 },
  { x: 5110, y: 345, h: 84 },
];
// Greg's walk on the far gallery (the beat's x to `to`), and the far gallery itself (its deck's y, its depth).
export const GALLERY = { x0: 4980, x1: 5900, y: 300, z: 70, pipe: 5820 };
// The lamp whose light throws his shadow, and the stretch of wall it lands on.
export const SHADOW = { lamp: 2560, x0: 2200, x1: 2900 };
// The drains' iron lamps: [x, floor y]. The hall's own come on in the film (catch.js), five on the back wall.
export const LAMPS = [
  [1500, 270],
  [2110, 345],
  [2560, 420],
  [3330, 345],
  [3980, 345],
  [4700, 345],
  [5480, 345],
  [6250, 345],
];
export const HALL_LAMPS = [6820, 7000, 7180, 7360, 7540];
// The vault's ribs (brick piers springing into it, at the middle depth) and its street grates with daylight down them.
export const RIBS = [1660, 2780, 3500, 4520, 5060, 5760, 6420];
export const GRATES = [2000, 3800, 5400];
// The paw prints in the silt on the walks (Greg's, big; the pack's, small): [x0, x1, y, big].
export const PRINTS = [
  [1720, 2100, 345, 1],
  [5100, 5360, 345, 1],
];

