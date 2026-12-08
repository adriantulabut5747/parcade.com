// Area 13, The Cage, from the cage on. Dec 1, sixth build: "The Old Station" (Adrian's pick of my three; plan
// https://claude.ai/artifact/59mdbPqxgUeSr2jpJJsCn6). Parcademy's underground station, where the Boss's train they seized runs. Out of the
// cage (William's workshop, kept exactly as built) left through the lamp room (Greg after you since Dec 3; the dog run's hatch and its pack cut), the waiting room they sleep in (slam its
// door on the pack; two soldiers), the booking hall (a rocket man behind you blows its west wall open), down the hole onto the roofs of the
// Boss's train running through the tunnel under it all, left to right, soldiers up through the hatches; about 15 s on, room 6's window comes
// down the tunnel and you jump or dash through it. Room 6 itself is for later (his: "build til room 5 and then just the entrance of room 6").
// His calls: the station, rooms 1-4 as planned, no fire, the rocket opening the hole, the train under it (the Boss's train, all cars one
// height, a tunnel just high enough for a double jump, soldiers that knock you off), the window (a jump, not a dash alone), about 15 s,
// the train stopping once you're in, the flag in room 4. Mine, unseen: every number, every position.
//
// x from O; y is the world's. The workshop keeps the fifth build's numbers (cage.js films the cell where it was). clockrun.js runs it,
// clockart.js paints the workshop, station.js paints the rest.

export const O = 12600;
export const YS = -540;
const at = (x) => O + x;
const Y = (y) => y + YS;

// The levels: the workshop and the rooms off it, the booking hall four steps down, the roofs of the train in the tunnel under them all, room
// 6's window sill (80 over the roofs: past one jump's top, so a double jump or a jump and a dash; Adrian), the tunnel's roof.
// Dec 7 (Adrian: the train too small, a catwalk above it not too low, the tunnel taller so the rooms over it never show from the train):
// the cars 1.5x and the line 80 lower; the crown where it was (the rooms stand on it), 290 over the roofs; the catwalk along the tunnel's
// wall 240 over them (a double jump's top, 156, never reaches it); the window's head a fixed height over its sill (`WHEAD`).
export const TOP = Y(75);
export const HALL = TOP + 75;
export const ROOF = -40;
export const SILL = ROOF - 80;
export const CEIL = ROOF - 290;
export const WHEAD = SILL - 130;
export const CATWALK = ROOF - 240;
// The cars are drawn 1.5x their old picture (`CAR_S`), about the roof's front edge; the rails under them.
export const CAR_S = 1.5;
export const BED = ROOF + 162;

// ---------- The workshop (the fifth build's, unchanged) ----------
const floor = (a, b, y, kind, ramp = 0) => ({ x: at(a), y, w: b - a, kind, ...(ramp ? { ramp } : {}) });
const room = (k, a, b, y, h) => ({ k, x0: at(a), x1: at(b), y, h });
export const ROOMS = [room('cell', -560, 640, TOP, 250)];
export const roomOf = (x, y) => ROOMS.find((r) => x >= r.x0 && x < r.x1 && (y === undefined || Math.abs(y - r.y) < 60)) ?? null;
const space = (a, b, y, h, lining = 'bunker') => ({ x0: at(a), x1: at(b), y, h, lining });
export const SPACES = [space(-600, 680, TOP, 280), space(640, 1140, TOP, 320)];
export const FLOORS = [floor(-560, 640, TOP, 'boards'), floor(640, 1140, TOP, 'tile')];
export const DOOR_H = 84;
const part = (x, y, open, head) => ({ x: at(x), y, open, head: head ?? DOOR_H, gate: head !== undefined });
// The workshop's left doorway (an open doorway: Adrian, Dec 1, no swing doors) and Parker's door on its right (Chapter 2's way out, shut).
export const PARTS = [part(-575, TOP, 0), part(700, TOP, 0)];
export const DOORS = [{ id: 'parker', x: at(700), y: TOP, by: null }];

// ---------- The station ----------
// Each room: its span, floor, height inside and its walls' look (station.js).
const sroom = (k, a, b, y, h) => ({ k, x0: at(a), x1: at(b), y, h });
export const STATION = [
  sroom('lamp', -1300, -575, TOP, 300),
  sroom('wait', -2200, -1300, TOP, 330),
  sroom('hall', -3420, -2200, HALL, 400),
  // Across the shaft (Dec 7, Adrian): the armoury (his pick of my three), its gallery joined to the hall's by a footbridge.
  sroom('arms', -4220, -3660, HALL, 400),
];
export const STATION_FLOORS = [
  // Up to the workshop's boards (its doorway stands over this floor's end).
  floor(-1300, -560, TOP, 'stone'),
  // The lamp-man's wick bench: 40 up, the step to jump the dogs from.
  floor(-960, -860, TOP - 40, 'wick'),
  floor(-2200, -1300, TOP, 'boards'),
  // The top of the double bunk: 70 up, over the soldiers' line of fire (they only hit you level with them).
  floor(-1770, -1650, TOP - 70, 'bunk'),
  // The bench they kicked over for cover: 40 up; their rounds stop in it.
  floor(-1990, -1910, TOP - 40, 'bench'),
  // The landing at the waiting room's door, then four steps down into the hall.
  floor(-2290, -2200, TOP, 'tile'),
  floor(-2370, -2290, HALL, 'steps', -75),
  floor(-3420, -2370, HALL, 'tile'),
  floor(-2760, -2560, HALL - 36, 'table'),
  floor(-3060, -2860, HALL - 36, 'table'),
  // The armoury's floor, across the shaft: drawn, never reached (the film takes you from the hole, `KNOCK`).
  floor(-4220, -3660, HALL, 'arms'),
];
export const PARTS2 = [
  { x: at(-1300), y: TOP, slam: true },
  { x: at(-2200), y: TOP },
];
// The lamp racks come down (Dec 3, Adrian's pick of my three: "the racks come down"). Each shelf's right bracket gives and it drops its right
// end (`TILT`), then its lamps go over one by one, right to left, `LAMP_EVERY` steps apart, after a creak of `CREAK` steps. The near rack
// (by the workshop's door) goes as you come in under it, behind you; the far one shelf by shelf as you near it (`lead` past its right end),
// ahead of you. A lamp that falls on you knocks you back toward Greg; one on Greg puts him down. Laid out once here: the rules and the page
// share every lamp. Mine, unseen: every number.
export const TILT = 0.12;
export const CREAK = 8;
export const LAMP_EVERY = 3;
export const RACK_GO = at(-700);
const rackRows = [
  // [x0, x1, row, lead]: row 0 the lowest (112 up), each row 46 over the last. lead null: the near rack, all at once as you come in.
  [-1285, -1090, 0, 230], [-1285, -1090, 1, 300], [-1285, -1090, 2, 170],
  [-860, -650, 1, null], [-860, -650, 2, null],
];
export const SHELVES = rackRows.map(([a, b, row, lead]) => ({ x0: at(a), x1: at(b), y: TOP - 112 - row * 46, row, lead }));
// Lamps: x, their shelf, a kind (station.js `rackLamp`), a seed for their look; soot rings where one's out.
export const LAMPS = [];
export const SOOT = [];
{
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  SHELVES.forEach((sh, si) => {
    for (let x = sh.x0 + 12 + rnd() * 8; x < sh.x1 - 14; ) {
      const kind = Math.floor(rnd() * 6);
      // Dec 7 (Adrian: everything in these rooms too big): lamps 0.65 their old size (station.js `LAMP_S`).
      const wide = kind === 4 || kind === 5 ? 17 : 12;
      if (x + wide / 2 > sh.x1 - 8) break;
      if (rnd() < 0.14) {
        SOOT.push({ x, shelf: si });
        x += 16 + rnd() * 10;
        continue;
      }
      LAMPS.push({ x, shelf: si, kind, seed: 1 + Math.floor(rnd() * 9000), w: wide });
      x += wide + 4 + rnd() * 6;
    }
  });
}
// Where a lamp's foot is once its shelf has dropped (the shelf turns about its left bracket).
export const lampFoot = (l) => SHELVES[l.shelf].y + (l.x - SHELVES[l.shelf].x0) * Math.sin(TILT);
// The door you can slam on them (J once you're through it): held this long, then it bursts.
export const SLAM = { x: at(-1300), y: TOP, from: at(-1440), to: at(-1306), hold: 90 };
// The cover the rounds stop in.
export const BENCH = { x0: at(-1990), x1: at(-1910), y: TOP, h: 40 };
// The booking hall's west wall: solid until the rocket. Past it, the shaft down to the line.
// Dec 7, later: the hole under the footbridge's doorway (it went up to 187; the bridge comes through the wall at the gallery's height).
export const WALL = { x: at(-3420), y: HALL, hole: [HALL - 128, HALL] };
export const SHAFT = { x0: at(-3660), x1: at(-3420) };
// ---------- Across the shaft (Dec 7, Adrian) ----------
// Past the blown hole another room, the armoury (his pick of my three), its gallery joined to the hall's by a footbridge over the shaft,
// so it reads as the way on. It isn't: go out through the hole and a film plays, every time (his pick): you leap for the armoury's lip,
// a soldier there holds you and knocks you off with his sword, you land on the train on one knee; then he and two more jump down after
// you (two katanas, one pistol). Mine: every number.
// ARMS: the room. LIP: its floor's stone lip, out over the shaft (`out` past its wall). BRIDGE: the footbridge at the galleries' height.
// KNOCK: the film starts once you're this far left in the hole; LAND: where he knocks you from (you fall from there, the rules' own).
export const ARMS = { x0: at(-4220), x1: at(-3660), y: HALL, h: 400 };
export const LIP = { x: at(-3660), out: 28, y: HALL };
export const BRIDGE = { y: HALL - 140, x0: at(-3660), x1: at(-3420) };
export const KNOCK = { trig: at(-3420) + 22, from: at(-3660) + 20, vx: 5, vy: -5 };
// The three who jump after you: from the shaft's mouth as the tunnel carries it off, a beat apart, drifting back with it (`vx`).
// kind 1 a katana, 2 the pistol. dt: steps after the film hands you back.
export const RIDERS = [{ kind: 1, dt: 0, dx: 10 }, { kind: 2, dt: 7, dx: -24 }, { kind: 1, dt: 14, dx: 36 }];
export const RIDER_VX = -7;
// The hall's gallery (Dec 7, Adrian: the stone wall over the tiles a balcony with railings and doors, the way on toward Parker, where the
// rocket man comes from; later: lower): scenery, out of reach, its deck 140 over the hall floor; it stops short of the stair so you never
// stand level with it on the landing. The booking office is built in under it. Doors on its back wall at `doors` (the last one his).
// Mine: every number.
// Dec 7, later (Adrian: the doors all the same; the officers' club, his pick): five, each its own kind, never evenly spaced (station.js
// `DOOR_KINDS`), the last the rocket man's.
export const BALC = { y: HALL - 140, x0: at(-3398), x1: at(-2420), doors: [at(-3262), at(-3046), at(-2878), at(-2668), at(-2470)] };
// The rocket man: out of his door onto the gallery once you're well into the hall; kneels at the rail, fires at the west wall over your
// head, then down at you until you're gone.
export const ROCKET = { x: at(-2520), y: BALC.y, trig: at(-2600), kneel: 24, every: 90, v: 30, v2: 24, tube: 32 };

// ---------- The train in the tunnel (room 5) ----------
// The Boss's cars, all one length and one height, a short gap between each (Dec 7, Adrian: 1.5x, 450 long, 80 between). Before you're
// on it the cars run right under the shaft; once you land they stand still and the tunnel runs left past them (Area 1's way: the train
// stands still in the world). It never ends: the cars come round again (`TRAIN.n` of them, `look` repeating).
export const TRAIN = { x0: at(-4760), car: 450, gap: 80, n: 14, v: 12, x1: at(2400) };
export const PITCH = TRAIN.car + TRAIN.gap;
export const carX = (k, off = 0) => TRAIN.x0 + k * PITCH + off;
// The tunnel's span (its picture runs on past both ends into the dark).
// Its left end stops short of the hunt's pump hall (huntmap.js, to 7700).
export const TUNNEL = { x0: at(-4880), x1: at(2700) };
// Roof hatches: the soldiers come up through them. `chase`: up once you're past, then after you; otherwise up as you near it, and fires.
const hatch = (k, u, chase = false) => ({ x: carX(k) + TRAIN.car * u, chase });
// Car 2 is under the shaft. Dec 7 (Adrian: keep them, fewer): three ahead, the middle one a chaser once you're past him. Dec 7, later
// (Adrian): the one behind you gone, the three who jump down after you come from behind now (`RIDERS`).
export const HATCHES = [hatch(3, 0.5), hatch(5, 0.5, true), hatch(6, 0.5)];
// Room 6's window: it comes down the tunnel this long after you land, from this far ahead of you.
export const WINDOW = { after: 360, ahead: 1500, w: 900, warn: 270 };

// ---------- Flags, start, end ----------
export const CELL = { x: O, y: TOP };
// The big gear beside the cage: the cage swings into its teeth (cage.js).
export const GEAR = { x: at(238), y: CELL.y - 158, r: 82 };
export const FREE = { x: at(110), y: TOP };
// Greg, out past the machine on your right when you come out of the cage (Dec 3, Adrian): he comes after you from there.
export const GREG_AT = { x: at(430), y: TOP };
// l: on a stretch you run left, so you've reached it once you're at or left of it (campaign.js `passed`).
export const CHECKS = [{ x: at(110), y: TOP, l: true }, { x: at(-2460), y: HALL, l: true }];
export const END = at(2700);
// The workshop's extent (clockart.js draws only it now) and the whole run's.
export const LEFT = at(-575);
export const RIGHT = at(1140);
export const RUN_L = TUNNEL.x0;
export const RUN_R = TUNNEL.x1;
// Way off the map: what the fifth build had and this one doesn't (clockart.js still reads them).
const FAR = 1e6;
export const TROPHY = { x: FAR, y: 0 };
export const DOOR = { x: FAR, y: 0 };

// Your route: what "behind you" means on a road that turns back on itself.
export const ROUTE = [[at(110), TOP], [at(-2290), TOP], [at(-2370), HALL], [at(-3540), HALL], [at(-3540), ROOF], [TUNNEL.x1, ROOF]];
const LENS = [0];
for (let i = 1; i < ROUTE.length; i++) LENS.push(LENS[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
// How far along the route (x, y) is: the nearest point on it, height counting double.
export function prog(x, y) {
  let best = Infinity;
  let s = 0;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, ay] = ROUTE[i - 1];
    const [bx, by] = ROUTE[i];
    const dx = bx - ax;
    const dy = by - ay;
    const l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    const d = Math.hypot(x - (ax + t * dx), (y - (ay + t * dy)) * 2);
    if (d < best) {
      best = d;
      s = LENS[i - 1] + t * Math.sqrt(l2);
    }
  }
  return s;
}
export function headingAt(x, y) {
  const s = prog(x, y);
  for (let i = 1; i < ROUTE.length; i++) if (LENS[i] >= s && ROUTE[i][0] !== ROUTE[i - 1][0]) return Math.sign(ROUTE[i][0] - ROUTE[i - 1][0]);
  return 1;
}

// ---------- The fifth build's, kept empty or off the map so clockart.js still loads ----------
export const BARRELS = [];
export const barrelY = (b) => b.y;
export const movingAt = () => [];
export const SUMP = { x0: FAR, x1: FAR, y: 0 };
export const TRICKS = [];
export const TRICK = {};
export const REACH = 70;
export const FORK = { x: FAR, y: 0, from: FAR, dir: -1, v: 0, stop: FAR, door: FAR, s: Infinity };
export const SOLDIERS = [];
export const SOLDIER_GAP = 26;
export const VENTS = [];
export const VENT_WARN = 20;
export const ROOF_DROP = 150;
export const HURDLES = [];
export const HURDLE_H = 46;
export const ZIP = { grab: { x: FAR, y: 0 }, from: [FAR, 0], to: [FAR + 10, 0], v: 9 };
export const CART = { grab: { x: FAR, y: 0 }, path: [[FAR, 0], [FAR + 10, 0]], base: 0, v: 7.4, pipes: [], leapers: [], lead: 120, steps: 36, walk: 520, duck: 24, hop: 40 };
export const PACKS = [];
export const SLEEPERS = [];
export const RUSHES = [];
export const GATE = { x: FAR, y: 0, from: FAR, steps: 96 };
export const DARK = { x0: FAR, x1: FAR, y0: 0, y1: 0 };
export const MESS = { hatch: FAR, y: 0, tables: [] };
export const WEST = { gate: FAR, y: 0, fade: FAR };
export const HUSH = { x0: FAR, x1: FAR, y: 0 };
