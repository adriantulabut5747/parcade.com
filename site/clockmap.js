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
// Dec 12: 150 (was 130), the loading mouth taller than the window was (station.js `portalFront`).
export const WHEAD = SILL - 150;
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
// Dec 8: the cell's floor is the Kennel Block's wet stone (clockart.js 'kennel'), docs/kennel.md.
export const FLOORS = [floor(-560, 640, TOP, 'kennel'), floor(640, 1140, TOP, 'tile')];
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
  // Across the shaft (Dec 7, Adrian): the armoury (his pick of my three); Dec 8, Adrian: no gallery in it, no footbridge to it.
  sroom('arms', -4220, -3660, HALL, 400),
];
export const STATION_FLOORS = [
  // Up to the workshop's boards (its doorway stands over this floor's end).
  // Dec 8: the kennel stores' floor, the cell's flags (station.js).
  floor(-1300, -560, TOP, 'kennel'),
  // The lamp-man's wick bench: 40 up, the step to jump the dogs from.
  floor(-960, -860, TOP - 40, 'wick'),
  // Dec 8: the handlers' room's floor, the cell's flags (station.js).
  floor(-2200, -1300, TOP, 'kennel'),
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
// `guard`: where the armoury's guard stands (Dec 8: Otto, a giant; 56 in, so you land in front of him and his hammer comes down short
// of you, the shock running on into you).
export const LIP = { x: at(-3660), out: 28, y: HALL, guard: at(-3660) - 56 };
export const BRIDGE = { y: HALL - 140, x0: at(-3660), x1: at(-3420) };
// Dec 8 (Adrian: "he didn't push me well", you landed back on the lip and stuck): Otto's hammer throws you hard, from anywhere you can
// stand near him clear of the lip and down the shaft's middle, short of its far wall (vx 5 came down on the lip from its inner half).
// Dec 8, final (Adrian: thrown harder, further right than the two thrown with you): 12, 30 short of the far wall at the most.
// aoe (Dec 9, Adrian: his one blow throws anyone near you with you): how far either side of you its blast reaches. Mine.
export const KNOCK = { trig: at(-3420) + 22, from: at(-3660) + 20, vx: 12, vy: -8, aoe: 90 };
// Dec 12 (Adrian: "when Otto jumps at me it feels so awkward; let me land and walk a bit, it's all gameplay"): no film on the lip. You
// walk on into the armoury (no jump, no dash in there); `leap` steps after you land (his 1.5 s) Otto leaps off the gallery, `air` steps
// in the air, comes down `ahead` in front of you (on your left, his hammer's head between), raises it `tell` steps, and the blow always
// lands: its blast throws you right, down the shaft onto the train. Mine: air, tell, ahead. Dec 12, later (Adrian): he leaps the moment
// you pass under him (`gal` from the lip: where he stands on the gallery, station.js OTTO_STOP), and at the latest `leap` steps (1 s)
// after you land.
export const OTTO_BEAT = { leap: 30, gal: -150, air: 16, tell: 13, ahead: 112 };
// Who jumps after you: from the shaft's mouth as the tunnel carries it off, a beat apart, drifting back with it (`vx`). kind 1 a katana;
// `dog` a dog. dt: steps after the film hands you back.
// Dec 9 (Adrian: the pistol man gone, "useless"; dogs in his place, just behind the katanas, Greg too): Greg, a hound and the yapper (the
// station's pack coats, `look`). Mine: the beats.
export const RIDERS = [
  { kind: 1, dt: 0, dx: 10 },
  { kind: 1, dt: 14, dx: 36 },
  { dog: 'greg', dt: 30, dx: -10 },
  { dog: 'hound', dt: 40, dx: 24, look: 2 },
  { dog: 'yapper', dt: 50, dx: -30, look: 3 },
];
export const RIDER_VX = -7;
// Dec 9 (Adrian: they chased him the moment they dropped): a katana down on the cars lies there this long (1 s), then gets up after you.
export const RIDER_DOWN = 30;
// Dec 11 (Adrian: a catch felt like a bug, nothing said a dog had you): bitten, you're held flat under it this long (1.2 s) before the flag.
export const BITE_T = 36;
// The hall's gallery (Dec 7, Adrian: the stone wall over the tiles a balcony with railings and doors, the way on toward Parker, where the
// rocket man comes from; later: lower): scenery, out of reach, its deck 140 over the hall floor; it stops short of the stair so you never
// stand level with it on the landing. The booking office is built in under it. Doors on its back wall at `doors` (the last one his).
// Mine: every number.
// Dec 7, later (Adrian: the doors all the same; the officers' club, his pick): five, each its own kind, never evenly spaced (station.js
// `DOOR_KINDS`), the last the rocket man's.
export const BALC = { y: HALL - 140, x0: at(-3398), x1: at(-2420), doors: [at(-3262), at(-3046), at(-2878), at(-2668), at(-2470)] };
// The rocket man: out of his door onto the gallery once you're well into the hall; kneels at the rail, fires at the west wall over your
// head, then down at you until you're gone.
// Dec 9: he won't point the tube steeper than `steep` (at you right under him he holds his fire). Mine.
// Dec 12 (Adrian: "hit the bottom of the wall, aim at the floor, so it looks like he's aiming for me; delay it, I should see the wall
// go"): his first round waits till you're `first` from the wall (on screen), and goes low over your head into the floor at its foot.
export const ROCKET = { x: at(-2520), y: BALC.y, trig: at(-2600), kneel: 24, every: 90, v: 30, v2: 24, tube: 32, steep: 160, first: 400 };

// ---------- The train in the tunnel (room 5) ----------
// The Boss's cars, all one length and one height, a short gap between each (Dec 7, Adrian: 1.5x, 450 long, 80 between). Before you're
// on it the cars run right under the shaft; once you land they stand still and the tunnel runs left past them (Area 1's way: the train
// stands still in the world). It never ends: the cars come round again (`TRAIN.n` of them, `look` repeating).
export const TRAIN = { x0: at(-4760), car: 450, gap: 80, n: 16, v: 12, x1: at(3640) };
export const PITCH = TRAIN.car + TRAIN.gap;
export const carX = (k, off = 0) => TRAIN.x0 + k * PITCH + off;
// Dec 9 (Adrian: like Area 1's train, roofless cars, cargo, every car its own; the cars before the window at today's height; about 30 s):
// what each car is once you're on. Behind and under the shaft the Boss's coaches (they cycle their looks while the train runs round
// before you land, as before); ahead, Parcademy's freight, every car its own height; then two coaches at the roofs' height, where the
// window comes, and the engine. Mine: the order, every car.
export const CONSIST = ['coach', 'coach', 'coach', 'coach', 'coach', 'coach', 'coach', 'flat', 'box', 'well', 'hopper', 'tank', 'gondola', 'private', 'baggage', 'engine'];
// Each car's tops [x from its left end, width, y below the roofs' line, ramp]: what you stand on. The freight sits lower than the coaches
// (never higher: the window's small bore takes them all).
export const CAR_TOPS = {
  coach: [[0, 450, 0]],
  private: [[0, 450, 0]],
  baggage: [[0, 450, 0]],
  // A flat wagon: crates lashed at both ends, the deck low between; up the far stack to the boxcar.
  flat: [[14, 112, 58], [126, 186, 108], [312, 64, 62], [376, 64, 18]],
  // A boxcar, a hair under the coaches.
  box: [[0, 450, 4]],
  // A well wagon carrying the Boss's motor car: its boot, its roof, its bonnet, the well's ends.
  // Dec 10 (Adrian: walking off the well's floor at either end you fell): the ends ramp down into the well (freight.js draws the same).
  well: [[0, 46, 92], [46, 24, 92, 16], [70, 80, 108], [150, 36, 74], [186, 92, 46], [278, 52, 72], [330, 56, 108], [386, 24, 108, -16], [410, 40, 92]],
  // A covered hopper: its roof walk, the coaches' height.
  hopper: [[0, 450, 2]],
  // A tank wagon: its barrel's crown, the dome and its platform.
  tank: [[22, 168, 40], [190, 72, 18], [262, 166, 40]],
  // An open coal wagon, roofless: heaped high in the middle.
  gondola: [[10, 215, 62, -26], [225, 215, 36, 26]],
  // The engine (a tank engine): its cab's roof, the side tanks and boiler forward of it.
  engine: [[0, 132, 0], [132, 300, 36]],
  // Dec 9 (Adrian: five room cars in a row after the drop, boring; some crate loads tied together, as on Area 1's train): flat wagons in
  // among the coaches, loads end to end with no gap, each its own height. Mine: the three loads.
  // Three big crates chained into one load, the middle one standing tallest.
  lashed: [[0, 150, 34], [150, 160, 0], [310, 140, 46]],
  // Crates stacked into steps, up to the third and down to the fourth.
  stack: [[0, 120, 58], [120, 110, 30], [230, 120, 2], [350, 100, 48]],
  // Two long loads under roped tarps, a low crate in the dip between.
  bundle: [[0, 200, 14], [200, 70, 64], [270, 180, 24]],
};
// Where the cars' look comes from: the coaches behind and under the shaft cycle; the rest are their own.
export const COACHES = 7;
// The look of each of those seven as they cycle (rooms and crate loads taken in turn, never three rooms in a row). station.js draws them;
// the rules stand you on the crate loads' own tops. Dec 9: parlour, kitchen and van out for the three crate loads.
export const LOOP = ['dining', 'lashed', 'sleeper', 'stack', 'saloon', 'bundle', 'mail'];
export const loopLook = (k, shift) => LOOP[(((k - shift) % LOOP.length) + LOOP.length) % LOOP.length];
// The rocket gunner (Dec 9, Adrian: a rocket man ahead of you aims at you, misses, and blows the coupling behind you so that car runs
// loose): kneeling on the hopper's roof walk; his first round once you're on the boxcar this far along it, at its front end (it passes
// you); it blows the coupling between the boxcar and the well wagon. Then one at where you are every `every` steps while you're behind
// him; he drops off the far end once you're `near`. Mine: all of it.
// The catwalk gunner (Dec 9, off the hopper): ready this far onto the boxcar; his round's speed; how far ahead of you he comes in (out of
// sight) and fires (as the tunnel brings him near).
export const GUN = { trig: 150, v: 16, ahead: 1400, fire: 420 };
export const LOOSE = { k: 8 };
// The loose cars falling back: their pull back (px a step, squared) till they're standing in the tunnel.
export const looseDrift = (t) => {
  const a = 0.12;
  const T = TRAIN.v / a;
  return t <= 0 ? 0 : t < T ? 0.5 * a * t * t : 0.5 * a * T * T + TRAIN.v * (t - T);
};
// The oncoming train (Dec 9, Adrian's pick): on the far line, the other way, once you reach the tank wagon; it starts this far ahead of
// you and passes at this speed (both trains' runs); `n` cars behind its engine. Nothing touches you.
export const ONCOMING = { k: 11, ahead: 2200, v: 36, n: 7, car: 330, gap: 40, eng: 380 };
// The window comes once you reach this car (or `WINDOW.after` steps on, wherever you are).
export const FRONT_K = 13;
// The tunnel's span (its picture runs on past both ends into the dark).
// Its left end stops short of the hunt's pump hall (huntmap.js, to 7700).
export const TUNNEL = { x0: at(-4880), x1: at(2700) };
// Roof hatches: the soldiers came up through them (`chase`: up once you're past, then after you; otherwise up as you near it, and fired).
// Dec 9 (Adrian: the gunmen on the train "useless, I don't want 'em"): none now; the rules keep their code for a hatch put back here.
export const HATCHES = [];
// Room 6's window: it comes down the tunnel from this far ahead of you once you reach the front coaches (`FRONT_K`; the whistle a car
// before), or this long after you land wherever you are (the whistle `warn`). Dec 9: was 12 s on, wherever you were.
export const WINDOW = { after: 1050, ahead: 1500, w: 900, warn: 960 };
// Dec 12 (Adrian: "remove the popup ... flatten the area, even if I didn't jump, I just tripped and still got in"): a steel dock plate
// hinged down from the mouth's sill, its lip just over the car roofs, riding in with it (`reach` out from the window's x, the lip's y).
// Its lip takes your feet: you trip, are thrown up it face down onto the floor inside, lie a beat, get up (clockrun.js `startTrip`).
// TRIP: steps up the plate, lying, getting up; the arc's rise. Mine: all of it.
export const PLATE = { reach: 150, lip: ROOF - 6 };
export const TRIP = { up: 12, lie: 14, rise: 8, hump: 16 };
// ---------- Room 6, the Garage (Dec 9, Adrian's drawing; replaces the Crownline Bay greybox) ----------
// Adrian's: a straight stair up to a tall block; one truck; four people (the truck's driver and the forklift's are workers, the man at the
// truck's tail and the one at the door are guards who turn and fire); cables and hooks hung from the roof you swing across Tarzan-style
// (you hold on by yourself when you jump into one, A/D pumps, J lets go, you may fall); the last one just loose: it breaks and comes down
// with you; the forklift chases you from your first swing (his second pass) and catching you costs a life; a garage inside in William's
// walls; out its far side a short slope down, outside. Plan (playable): https://claude.ai/artifact/3d9nQhTw34BngT5jnRg9jo. Later (his):
// the cables higher and closer, the room longer.
// Mine: every number; the block as the parts office (its roof the landing, the room's checkpoint); the floor at the window's sill (the
// train's cars stand on in the small bore under it, so it can't be lower); the swing's top held so the floor stays on screen at zoom 1.
// x from the window's left edge (the room comes down the tunnel with it till you're in), y from the sill, up negative.
// stair: its foot and head; office: the block (landing at its top); cab, box: the truck's (roofs `cabY`, `boxY`; Dec 9 the truck is gone, the same two steps are Mech William's parts, garage.js `mechParts`); door: the open shutter
// (`x` its plane, `h` its head); crown: the roof steel.
// Dec 9, later (Adrian): 300 more floor between the window and the stair's foot (everything past it moved 300 on); the stair a solid
// block to the floor, the office's storeys gone (`office` is just the stair's flat head now, the landing).
// Dec 9, latest (Adrian): the room made far longer and all inside, no outside; the forklift chase runs its length over boxes, crates, drums
// and men, and ends at a garage door in the far wall: you throw at its panel from a way off, it comes down, and you dive under it just in
// time (garagerun.js `startEnd`). `door` the end wall's door (its plane, its head); `panel` its control box on the wall left of it; J
// throws from `throwFrom` on, and past `throwBy` you throw anyway; `beyond` the dark space past the door you end in.
// Dec 10 (Adrian: the run was long and the same all the way): the door 1,000 nearer (8,600 to 7,600); the run is now the dock, the boxes
// and the stacks, the crane's cage, the door. `dock` the sunken loading bay you leap into off the last cable's stretch (its floor `d` under
// the slab, from x0 to x1, then its ramp up to the floor at `ramp`).
// Dec 12 (Adrian: "add more space after the window jump, before the stairs"): the Garage stands MOUTH on from the window; its floor runs
// back to the window under the loading mouth. Every x in BAY and after is from the Garage's own origin, the window MOUTH left of it.
export const MOUTH = 400;
export const BAY = {
  w: 7600, crown: -760, stair: [340, 770], office: [770, 950], landing: -300,
  cab: [1000, 1086], cabY: -96, box: [1086, 1486], boxY: -150,
  door: { x: 7600, h: 170 }, panel: { x: 7524, y: -128 }, throwFrom: 6700, throwBy: 6980, beyond: 640,
  dock: { x0: 3260, x1: 3720, ramp: 4000, d: 120 },
  // Dec 10, later (Adrian): past the door the reward room, yours once the film's done: the chest (J, your gear back), then the grate in its
  // floor (J, only once the chest's open) and the drop into Area 14.
  chest: 7880, grate: 8090,
};
// The floor's height (down positive) at x along the run: the dock's floor and its ramp, else the slab. The forklift drives on it.
export const dockFloor = (x) => {
  const k = BAY.dock;
  if (x < k.x0 || x >= k.ramp) return 0;
  return x < k.x1 ? k.d : k.d * (1 - (x - k.x1) / (k.ramp - k.x1));
};
// What's in your way on the run (Dec 9, Adrian): you jump them, the forklift goes through them (crates and boxes break, drums blow, men are
// killed). x the left edge; kinds' sizes in `JUNK` (w in 30s, a wall each). Mine: the spacing and the mix, nothing regular.
// Dec 10 (Adrian): the boxes up to the stacks, one by one, the only way up (`step1`-`step4`, each a crate column a jump higher than the
// last); it goes through those too, behind you. Fewer junk pieces, bunched between the parts.
export const JUNK = {
  // Dec 10, latest (Adrian: the cartons and the tyres were so small he didn't know they were in the way): every one a good size now,
  // still a single jump (58 or less over the floor, like the boxes up to the stacks).
  crate: { w: 60, h: 58 }, stack: { w: 60, h: 112 }, boxes: { w: 90, h: 56 }, drum: { w: 30, h: 50 }, drums: { w: 60, h: 50 },
  step1: { w: 60, h: 58 }, step2: { w: 60, h: 112 }, step3: { w: 60, h: 166 }, step4: { w: 60, h: 220 },
  // Dec 10, later (Adrian: "more objects variations, not just boxes"): stacked tyres, paint tins on a pallet, a red tool chest on castors,
  // cement sacks on a pallet. Each a single jump.
  tyres: { w: 60, h: 58 }, cans: { w: 60, h: 48 }, chest: { w: 30, h: 56 }, sacks: { w: 60, h: 50 },
};
// Dec 10, later: the man in the forklift's way is a runner now (`MEN`), not junk; nothing past the door's throw mark but the sacks, which
// the end film hops (garagerun.js `keys`).
export const BAY_JUNK = [
  { x: 4130, k: 'drums' },
  { x: 4300, k: 'step1' }, { x: 4360, k: 'step2' }, { x: 4420, k: 'step3' }, { x: 4480, k: 'step4' },
  { x: 5980, k: 'boxes' }, { x: 6200, k: 'tyres' }, { x: 6450, k: 'cans' }, { x: 6640, k: 'chest' }, { x: 6900, k: 'crate' }, { x: 7150, k: 'sacks' },
];
// The stacks (Dec 10, Adrian's pick): three racks' tops, each its own height, gaps between; the forklift stays under them and rams the posts.
// x0, x1, y (up negative). Dec 10, later (Adrian: "like Area 1's snow, bit by bit, one by one"): each rack is bays between its posts
// (`posts`, each spacing its own); the forks through a post and the bay left of it, its post on that side gone, sags on the next one;
// through that one and the bay breaks loose and falls (its floor gone), the next bay sagging. So the rack comes down behind you a bay at a
// time, right at your heels, then the next rack. A bay sags at least `DECK_CREAK` steps before it goes.
export const BAY_DECKS = [
  { x0: 4600, x1: 4900, y: -260, posts: [4600, 4702, 4796, 4900] },
  { x0: 4990, x1: 5300, y: -225, posts: [4990, 5098, 5196, 5300] },
  { x0: 5400, x1: 5760, y: -275, posts: [5400, 5494, 5590, 5676, 5760] },
];
export const DECK_CREAK = 6;
// Caught in the Garage (Dec 10): its animation's steps, the Game Over card's, the fade back in after the retry.
export const BAY_DOWN = { down: 60, over: 66, back: 24 };
// (The crane man's cage, Dec 10, went the same day: Adrian, "looks so bad".)
// The cables (Dec 9; Mech William's hooks Dec 10, cables again Dec 10, latest): x, length from the runway beam (`BAY.crown`), kind.
// Spacing and lengths each their own (the rule: nothing uniform), all within one swing of the next.
// Dec 10 (Adrian: lower the hooks, the first one high, each lower than the last, not that low, so the swing shows the forklift and the
// ground): your feet at the bottom of each, up from the floor, 262, 248, 227, 215, 198, 186; the lowest still out of a double jump's
// reach from the floor and over the forks' top (GFORK.lift).
// Dec 10, latest (Adrian: "the hook swings are so bad, revert my old one"): the cables and their swing back (garagerun.js), each its kind.
export const CABLES = [
  { x: 1170, L: 452, k: 'chain' },
  { x: 1530, L: 466, k: 'wire' },
  { x: 1905, L: 487, k: 'block' },
  { x: 2250, L: 499, k: 'sling' },
  { x: 2620, L: 516, k: 'ball' },
  { x: 2975, L: 528, k: 'chain' },
];
// (Dec 10 they were Mech William's crane hooks for a few hours, `GARAGE_HOOKS`; Adrian had his cables back the same day.)
// The swing (Dec 9; back Dec 10, latest): g as the game's, the push of A/D along the arc, its highest point (rad), the hand over your feet,
// the slide down to the cable's end, the damping, how near a cable takes you.
export const SWING = { g: 1.6, pump: 0.32, amax: 0.7, hand: 46, slide: 6, damp: 0.998, grab: 16 };
// The forklift: where it waits (its middle), its top speed (you run 6.5), backing speed, how hard it speeds up, the forks' highest lift
// (your feet hang 186 up or more since Dec 10's lower cables, so 140: it reaches up at you and falls short), its body's reach each side
// of its middle, the forks' reach.
// Dec 9, latest (Adrian: "real faster", always just behind you, catches you if you stop; faster only while you're on the ground, never
// while you swing): off the cables it keeps `hold` from your back to its fork tips. On a cable it's the old `v`.
// Dec 10, later (Adrian: it started slow, then shot in and sat behind you in a few seconds): it pulls like an engine, `a0` a step at a
// stop, less the faster it goes, nothing at `vmax`; it wants your own run close up, up to `top` far off, slowing in time on the braking
// curve (`brake` a step) so it comes in to `hold` and sits there at your pace; in the air it may slow, never speed up. Stop and it has you.
// Its body (garagerun.js `body`): the pitch on a spring (`k`, `d`), off a lip it tips nose down (`tip` a step), a landing hops it
// (`hop` of its fall), the mast swings on its own spring; a smash checks it (`jolt`).
export const GFORK = { x: 1590, v: 5.8, back: 3.5, acc: 0.3, wait: 6, lift: 140, liftV: 3, body: [-58, 40], forks: [52, 98], wheels: [-34, 26], min: 1540, max: BAY.door.x - 104, hold: 80, a0: 0.2, vmax: 15, top: 11, brake: 0.45, k: 0.3, d: 0.4, tip: 0.0045, hop: 0.22, jolt: 0.82 };
// The men on the floor (Dec 10, later, Adrian): the guards turn and fire once you're down on the floor; the worker works. When the forklift
// comes near (`panic` from its fork tips) each runs for the door, slower than you (`v`), and it has him: thrown on ahead and run over
// (Dec 10, latest: nobody carried on its forks). Dec 10: the door's man moved on with the shorter room (was 3,490, now the dock).
export const MEN = [
  { x: 1536, f: 1, k: 'guard' },
  { x: 6330, f: -1, k: 'worker' },
  { x: 6780, f: 1, k: 'guard' },
];
export const RUNNER = { guard: { panic: 300, v: 4.3 }, worker: { panic: 380, v: 3.6 }, acc: 0.35 };
// Who comes through the window after you (Dec 9, Adrian: "Parcademy should follow me on the window and keep chasing me", "they should never
// stop following me", dogs and people behind the forklift). Whoever is still up on the train follows you in first; then these, each a
// dog's kind or 'katana', this many steps after you're in. They run your way through the room and never stop. Mine: who, when, the pace.
export const BAY_PACK = [{ k: 'hound', at: 24 }, { k: 'katana', at: 34 }, { k: 'yapper', at: 44 }, { k: 'brute', at: 56 }, { k: 'katana', at: 68 }];
// Their chase: slowest close up (you run 6.5, so they have you only if you stop), fastest far off; each keeps his place in the line
// behind you, `gap` apart; the highest step one can jump up.
// Dec 9, latest: `far` 9 to 14 (they keep up behind the forklift now, clockrun.js `chaseIn`).
export const BAY_CHASE = { near: 5.2, far: 14, nearAt: 100, farAt: 360, gap: 30, climb: 170, leap: -17 };
// Its floors (x0, x1, y; `ramp` the stair): the garage floor (on under the open stair to the office's side, and on past the end door), the
// stair, the office's roof, the cab's and the box's roofs. `solid`: Down never drops you through to the cars under it.
// Dec 10: the floor broken by the dock (its floor, then its ramp up).
// The stacks' tops are floors too (`deck`: the rules' index), taken away as each falls.
export const BAY_FLOORS = [
  // Dec 12 (Adrian: running on he went along under the stair, not up it): none under the stair's solid block and its landing.
  { x0: -MOUTH, x1: BAY.stair[0], y: 0, solid: true },
  { x0: BAY.office[1], x1: BAY.dock.x0, y: 0, solid: true },
  { x0: BAY.dock.x0, x1: BAY.dock.x1, y: BAY.dock.d, solid: true },
  { x0: BAY.dock.x1, x1: BAY.dock.ramp, y: BAY.dock.d, ramp: -BAY.dock.d, solid: true },
  { x0: BAY.dock.ramp, x1: BAY.door.x + BAY.beyond, y: 0, solid: true },
  ...BAY_DECKS.map((d, i) => ({ x0: d.x0, x1: d.x1, y: d.y, deck: i })),
  { x0: BAY.stair[0], x1: BAY.stair[1], y: 0, ramp: BAY.landing, solid: true },
  { x0: BAY.office[0], x1: BAY.office[1], y: BAY.landing, solid: true },
  { x0: BAY.cab[0], x1: BAY.cab[1], y: BAY.cabY },
  { x0: BAY.box[0], x1: BAY.box[1], y: BAY.boxY },
];
// Its walls (x, foot, height): the office's two faces, the cab's front, the box's ends, the room's ends over the door.
export const BAY_WALLS = [
  { x: BAY.office[0], y: 0, h: -BAY.landing - 20 },
  { x: BAY.office[1], y: 0, h: -BAY.landing },
  { x: BAY.cab[0], y: 0, h: -BAY.cabY },
  { x: BAY.box[0], y: BAY.cabY, h: BAY.cabY - BAY.boxY },
  { x: BAY.box[1], y: 0, h: -BAY.boxY },
  { x: -MOUTH - 14, y: 0, h: 420 },
  { x: BAY.door.x + 20, y: -BAY.door.h, h: 700 },
  // The reward room's far end (Dec 10, later).
  { x: BAY.door.x + BAY.beyond - 12, y: 0, h: 700 },
  // The dock's back wall (Dec 10): once in, the way on is its ramp.
  { x: BAY.dock.x0 - 15, y: BAY.dock.d, h: BAY.dock.d },
];

// ---------- Flags, start, end ----------
export const CELL = { x: O, y: TOP };
// The big gear beside the cage: the cage swings into its teeth (cage.js).
export const GEAR = { x: at(238), y: CELL.y - 158, r: 82 };
// Dec 9: left of the cage's wreck (it falls against the tank now, cage.js); was 110.
export const FREE = { x: at(-40), y: TOP };
// Greg, out past the machine on your right when you come out of the cage (Dec 3, Adrian): he comes after you from there.
export const GREG_AT = { x: at(430), y: TOP };
// l: on a stretch you run left, so you've reached it once you're at or left of it (campaign.js `passed`).
export const CHECKS = [{ x: at(110), y: TOP, l: true }, { x: at(-2460), y: HALL, l: true }];
// Dec 9: past the train's front and room 6 wherever it stops (the ride now runs you up to the front coaches).
// Dec 9, latest: the Garage made long (8,600), so further on (was at(8000)).
export const END = at(13000);
// The workshop's extent (clockart.js draws only it now) and the whole run's.
export const LEFT = at(-575);
export const RIGHT = at(1140);
export const RUN_L = TUNNEL.x0;
export const RUN_R = END;
// Way off the map: what the fifth build had and this one doesn't (clockart.js still reads them).
const FAR = 1e6;
export const TROPHY = { x: FAR, y: 0 };
export const DOOR = { x: FAR, y: 0 };

// Your route: what "behind you" means on a road that turns back on itself.
export const ROUTE = [[at(110), TOP], [at(-2290), TOP], [at(-2370), HALL], [at(-3540), HALL], [at(-3540), ROOF], [END, ROOF]];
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
