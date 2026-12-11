// Area 18's Drive Room: its layout and how its machines move (Dec 8, out of driveroom.js so the road's rules (driverun.js, campaign.js)
// can use it without the art). Film units, y down; the road is DY lower.
const TAU = Math.PI * 2;

export const DECK = 330;
export const OPEN = 780;
export const ROOF = -250;
// Dec 8, latest: the hall goes on past the boiler to the loading door (was 1900).
export const ROOM = [230, 3300];
// The deck you land on, and the pit's near lip left of it.
export const DECK_X = [1010, 1590];
// Gears: [x, y, r, teeth]; each turns against the one before (G1 under the grate, G2 its mate, G3 the pinion off G2).
export const GEARS = [
  [475, 215, 140, 28],
  [682, 290, 88, 18],
  [783, 205, 50, 10],
];
// The flywheel in its slot behind the deck, the beam engine's pivot, its cylinder and the boiler's firebox.
export const FLY = { x: 1300, y: 192, r: 150, crank: 64 };
// Dec 8 (Adrian: the cylinder didn't land on the platform): the engine moved right so the cylinder's plinth stands on platform A, the
// boiler with it.
export const BEAM = { x: 1545, y: 18, half: 200 };
export const CYL = { x: 1745, top: 128, bot: 300 };
export const FIRE = { x: 1872, y: 292 };
// Gear 1 turns once every G_T ms; the flywheel once every FLY_T.
export const G_T = 9000;
export const FLY_T = 3400;
// The line shaft overhead, its pulleys.
export const SHAFT_Y = -150;
// The cut cables from his dead lights: [x, length].
// Dec 8: the third hangs over the chute, its end at head height (the film's duck).
// Dec 8, last (Adrian): the live cable that shorted the crane is gone. An entry may carry [x, length, sway in radians, its period].
export const CABLES = [[1150, 300], [1415, 230], [600, 194]];
// The coal chute (Dec 8): out of the end wall at (x0, y0), steep, easing flat at (x1, y1) and flat on from there; inside the wall it
// carries on up at its mouth's grade.
export const CHUTE = { x0: 230, y0: -120, x1: 880, y1: 44 };
export function chuteY(x) {
  const { x0, y0, x1, y1 } = CHUTE;
  if (x < x0) return y0 + ((2 * (y1 - y0)) / (x1 - x0)) * (x - x0);
  const u = Math.min(1, (x - x0) / (x1 - x0));
  return y1 - (y1 - y0) * (1 - u) * (1 - u);
}

// Where the machines are at `now` (ms): gear 1's turn, the flywheel's, the beam's rock.
export const gearAngle = (i, now) => {
  let a = (now / G_T) * TAU;
  for (let k = 1; k <= i; k++) a = -a * (GEARS[k - 1][3] / GEARS[k][3]);
  return a + [0, 0.11, 0.3][i];
};
export const flyAngle = (now) => (now / FLY_T) * TAU;
export const beamAngle = (now) => Math.sin(flyAngle(now)) * 0.17;

// Where a cable's end is now: a short sway, or a live one's full swing.
export function cableEnd([cx, len, amp, per], now) {
  if (!amp) return [cx + Math.sin(now / 1300 + cx) * 8, ROOF + 32 + len];
  const a = amp * Math.sin((now / per) * TAU + cx);
  return [cx + Math.sin(a) * len, ROOF + 30 + Math.cos(a) * len];
}

// ---------- The road through the room (Dec 8, later: "The Crane", Adrian's pick; route B's plates, catwalk and gear tops gone) ----------
// Dec 8, latest (Adrian): one crate, two control platforms. You land on the deck; jump the gap to control platform A, the crate beside
// you. Lift it, leave it hanging in the middle of the next gap, let go of the pendant, jump onto it and on to control platform B (it was
// the coin shelf). There take the crane again, carry the crate on (high over platform B) to the middle of the last gap, and the same
// again up to the loading door, far right and high. Each gap is too wide for a jump, double jump and dash (rising 80, a dash goes 400);
// from a crate hung in the middle each half is an easy double jump. Mine, unseen: every number. All in ROAD units (film y + DY).
export const DY = 90;
// The control platforms, A (where the crate starts) and B (on a column over the pit); the exit ledge (Dec 8: on through the far wall).
export const PLAT_A = { x0: 1700, x1: 1960, y: 420 };
export const PLAT_B = { x0: 2390, x1: 2530, y: 340 };
export const EXIT = { x0: 2960, x1: 3300, y: 260 };
// The runway (y of the carriage's wheels), how far the crane goes, its speeds (px a step), the hook's reach.
export const CRANE = { rail: -110, x0: 1060, x1: 2900, v: 3, hv: 4, top: -60, start: [1890, 300] };
// The crate: [x centre, bottom y]; its size; how far the hook hangs over its top.
export const LOAD = { w: 70, h: 56, chain: 14 };
export const CASTINGS = [[1890, 420]];
// Where it may be set down: [x0, x1, top, thin].
export const SUPPORTS = [[1010, 1590, 420], [PLAT_A.x0, PLAT_A.x1, PLAT_A.y], [PLAT_B.x0, PLAT_B.x1, PLAT_B.y], [EXIT.x0, EXIT.x1, EXIT.y]];
// The two pendants: where each hangs, on which platform; how near you must stand.
export const PENDANTS = [{ x: 1770, y: PLAT_A.y }, { x: 2430, y: PLAT_B.y }];
export const REACH = 22;

// ---------- The Sorting Line (Dec 8, Adrian's pick "A" of three drawn ideas, made a little shorter, with C's low beams) ----------
// Past the exit ledge, through the far wall, a second hall: three belts stacked over the grinder, zigzagging down. Belt 1 runs at you
// under two presses and a low beam; drop to landing 1, where lever 1 flips belt 2 (both halves: left alone it runs at you, flipped it
// throws you along); belt 2 has a gap and two presses; drop to landing 2, where lever 2 flips belt 3 (it runs right toward its shredder
// roller unless flipped); belt 3 has a press and a low beam; jump off its end up onto the step, the hatch. A press that lands on you or a
// fall is back to the flag; a low beam stops you dead unless you dash through it. Mine, unseen: every number. ROAD units (y down).
export const SORT_X = [3300, 4640];
// Where the two halls' light maps meet (Dec 9, Adrian: landing 2's wall unseen, its shade "buggin"), ROAD y: the Drive Room's dark by height
// holds at the wall down to SEAM_LOW[0] and is gone by SEAM_LOW[1]; under that both maps use the Sorting Line's base, SORT_BASE, and from
// PIT_DARK[0] to PIT_DARK[1] both go down to PIT_INK, the pit's dark (sortart.js and driveroom.js paintLight).
export const SEAM_LOW = [380, 470];
export const SORT_BASE = '92,90,106';
export const PIT_DARK = [760, 870];
export const PIT_INK = '20,18,18';
// Belts: [x0, x1, y, which way it runs at first (-1 left), which lever flips it (-1 none)]. Speed in px a step (30 a second).
// Dec 8, later (Adrian: he double-jumped from the last row up onto the middle one): the rows 240 apart (were 135), past any double jump
// (about 156); belt 2's left end over landing 2, so walking off it lands there.
export const ROW = [260, 500, 740];
export const BELTS = [
  [3420, 4260, ROW[0], -1, -1],
  [3440, 3810, ROW[1], 1, 0],
  [3940, 4300, ROW[1], 1, 0],
  // Dec 8, later (Adrian: the last row different): belt 3 always runs at you, crates riding it (CRATES); no lever, no press, no beam.
  [3500, 4300, ROW[2], -1, -1],
];
export const BELT_V = 3.7;
// The sill through the far wall, the two landings, the step with the hatch (the way on).
export const SILL = { x0: 3300, x1: 3420, y: 260 };
// Dec 8, later (Adrian: from the second row he walked off landing 1 straight down to the hatch): landing 1 runs on to the end wall and
// Down can't drop through it, so the only way off it is back along belt 2; the step is under it, at belt 3's height, reached only along
// belt 3. A 40 gap between landing 2 and belt 3, where the crates fall into the grinder.
export const LAND = [{ x0: 4300, x1: 4620, y: ROW[1] }, { x0: 3310, x1: 3460, y: ROW[2] }];
export const SORT_STEP = { x0: 4300, x1: 4620, y: ROW[2] };
// Dec 9 (Adrian: no hatch, no drop; his pick A of three, "the torn wall"): the end wall over the step is torn open by the night's fight, a
// riveted plate punched through it and wedged in the hole. The wall stands down to `head` (campaign.js `blocks`); under it you walk up over
// the plate's bent back (two ramps, `PLATE`) and out onto the Hangar's low floor. Mine: the plate, its height, the hole's size.
export const TORN = { x: SORT_X[1], head: 660 };
// [x, y, w, ramp]: up from the step to the plate's crest, down onto the Hangar's floor.
export const PLATE = [[4596, ROW[2], 52, -20], [4648, ROW[2] - 20, 52, 20]];

// ---------- The Hangar (Dec 9, Adrian: straight after the Sorting Line; layout A of the Dec 5 plan, the crane tower; docs/area18.md) ----------
// William's machine hangar cut into the cliff, open on its right to the night and the cloud sea. Parker killed a Parcademy number here
// tonight; only what the fight left shows. Dec 9, later (Adrian: "that doesn't look like an arena at all ... big gaps on sides and holes
// to fall, more platforms in a creative way"; his pick of three, A "Hung freight"): laid out the way the game's arenas are (Ken's Rise,
// the Kill Pit): a main floor about 700 wide broken by two holes, a big open drop either side of it, rows 70-75 apart up from it, the small
// floors over the drops. Every floor over the deck is a load his overhead crane left hanging mid-lift: a pallet of crates over the left
// drop, a net of drums, an engine block on the crane's hook, a riveted plate on four chains, an I-beam on two slings over the right drop.
// The crane's bridge runs across the top (the high walkway, 180 over the highest load, out of any jump), from the crane tower out past
// the mouth (off the fight's frame) back left to its torn end; the raised tool loft over the way in, a jump off that end, is the way on
// (his elevator door, to build; for now it ends the road). Mine, unseen: every number. ROAD units.
export const HANG_X = [SORT_X[1], 6640];
export const HANG = {
  // The ledge in through the torn wall (off the fight's frame), the main floor's three pieces, the runway out of the mouth (torn through).
  E: { x0: 4700, x1: 4790, y: ROW[2] },
  P1: { x0: 5070, x1: 5280, y: ROW[2] },
  P2: { x0: 5370, x1: 5560, y: ROW[2] },
  P3: { x0: 5660, x1: 5770, y: ROW[2] },
  RUN: [{ x0: 5960, x1: 6300, y: ROW[2] }, { x0: 6410, x1: 6580, y: ROW[2] }],
  // The hung loads.
  PALLET: { x0: 4880, x1: 4990, y: 665 },
  DRUMS: { x0: 5150, x1: 5270, y: 595 },
  ENGINE: { x0: 5380, x1: 5510, y: 520 },
  SHEET: { x0: 5610, x1: 5730, y: 595 },
  BEAM: { x0: 5815, x1: 5930, y: 665 },
  // The tool loft (the way on) and the crane's bridge, the high walkway, out to the tower's top.
  LOFT: { x0: 4700, x1: 4860, y: 340 },
  HIGH: { x0: 5030, x1: 6260, y: 340 },
  // The crane tower's landings, either side of its mast, up from the runway.
  TOWER: [{ x0: 6040, x1: 6110, y: 670 }, { x0: 6190, x1: 6260, y: 600 }, { x0: 6040, x1: 6110, y: 530 }, { x0: 6190, x1: 6260, y: 460 }, { x0: 6040, x1: 6110, y: 400 }],
};
// Every floor in one list (campaign.js lays them; tests walk them), the loads in one.
export const LOADS = ['PALLET', 'DRUMS', 'ENGINE', 'SHEET', 'BEAM'].map((k) => HANG[k]);
export const HANG_FLOORS = [HANG.E, HANG.P1, HANG.P2, HANG.P3, ...HANG.RUN, ...LOADS, HANG.LOFT, HANG.HIGH, ...HANG.TOWER];
// The open drops in the low floor, [x0, x1], left to right: the left side, the two holes (the middle one where the cracked deck went
// through), the right side to the runway at the mouth.
export const HOLES = [[HANG.E.x1, HANG.P1.x0], [HANG.P1.x1, HANG.P2.x0], [HANG.P2.x1, HANG.P3.x0], [HANG.P3.x1, HANG.RUN[0].x0]];
// A soldier knocked off a load, the bridge or the tower from this far up stays down (campaign.js `fatalDrop`).
export const HANG_FALL = 200;
// The mouth: from here right the hangar is open to the night (its portal column), the runway going on out over the drop.
export const MOUTH = 5990;
// The side quest's hatch in the back wall (the Scrapyard, not built: shut for now), over the main floor's first piece.
export const SIDE_HATCH = { x: 5235, y: ROW[2] };
export const HANG_CHEST = { x: 6540, y: ROW[2] };
// Where a fall past the Sorting Line's bottom row is a fall (campaign.js DRIVE_ROAD `fellAt`; the Drive Room's is the game's usual 580).
export const SORT_FELL = ROW[2] + 50;
// Under belt 2's gap a shredder's rollers (Dec 8, later): a fall through the gap is caught there, never onto belt 3 (that skipped half of
// both rows). [x0, x1] the gap, y the rollers' nip.
export const GAP_SHRED = { x0: 3810, x1: 3940, y: ROW[1] + 70 };
// Levers: [x, y]; J within LEVER_R of one flips its belts.
export const LEVERS = [[4410, ROW[1]]];
export const LEVER_R = 26;
// Presses: [x, floor y, period (steps), offset, stroke]: the head rests `stroke` over the floor and slams down to it. Under a belt the
// head hangs from that belt's frame, so its stroke is short.
export const PRESSES = [
  [3640, 260, 60, 0, 100],
  [4040, 260, 44, 20, 100],
  [3650, ROW[1], 40, 6, 100],
  [4120, ROW[1], 50, 30, 100],
];
export const PRESS_W = 34;
export const PRESS_HEAD = 36;
// Where a press is in its stroke at step t: 0 up, 1 down on the floor. It trembles 8 steps (drawn only), slams in 3, holds 6, rises in 7.
export function pressDown([, , per, off], t) {
  const u = (((t + off) % per) + per) % per;
  const s = per - 16;
  if (u < s) return 0;
  if (u < s + 3) return (u - s + 1) / 3;
  if (u < s + 9) return 1;
  return 1 - (u - s - 8) / 8;
}
export const pressWarn = ([, , per, off], t) => {
  const u = (((t + off) % per) + per) % per;
  return u >= per - 24 && u < per - 16;
};
// Low beams (idea C's): [x, floor y]; a girder LOW_W either side of x hangs on its hanger (HANG_W either side) with its foot LOW_GAP over
// the floor: too low to pass standing, the hanger in the way of a jump over it. A dash goes under.
export const LOWS = [[3840, 260]];
export const LOW_GAP = 24;
export const LOW_W = 46;
export const LOW_H = 26;
export const HANG_W = 8;
// The crates on belt 3 (Dec 8, later, Adrian: "boxes getting conveyed, you jump to dodge them"): out of the feed chute at its far end, one
// every `gaps` steps in turn (never even), riding at you and off its near end into the grinder. A crate that runs into you is back to
// the flag (a dash passes through, as through anything); its top is a floor you can ride. Tall ones (two stacked) take a double jump.
// Mine, unseen: every number.
export const CRATES = { x: 4270, y: ROW[2], w: 36, h: 30, tall: 58, gaps: [54, 78, 46, 92, 60, 70, 50], kinds: [0, 0, 1, 0, 0, 1, 0, 0, 0, 1], n: 8 };
export const crateH = (k) => (k ? CRATES.tall : CRATES.h);
