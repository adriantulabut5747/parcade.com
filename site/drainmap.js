// Area 1, The Old Drain (Dec 11, Adrian): the sewer between the get-off and the depot, played. Right to left: in at the mouth under the
// cliff, the channel, up the Boss's crates, back right along the gallery, up onto the old iron main and left again high under the vault,
// down to the collapse (the jump), the long culvert (the smuggler, the dash), the sump and the shaft (the ladder film). His: played, short,
// right to left, up to the sewer's shaft, the jump and the dash taught, Harrow on the radio as you walk, the plan's beats (pick B), cold and
// blue like the hidden cave, Area 14's water, snow at the mouth and drifted in. Mine, unseen: every number here.
// Plain data, shared by campaign.js (the road) and olddrain.js (its picture).

// The water stands where Area 14's does (drownway.js WATER), so its painters line up the same.
export const WATER = 490;
// A crate on the stack: its height (the train's and the depot's are this size).
export const CH = 52;

// The floors, [x0, x1, y, kind]. Kinds: sill (the mouth's old stone), walk (the channel's brick walks), stone (stepping stones in the
// channel), crate, gallery (the iron gallery's grating), box (the valve housing on it), main (the old iron main you walk along on top),
// ledge (a broken pier's head), culvert (the long pipe's floor), step (the sump's broken step), shaft (the ladder's landing).
// Dec 12 (Adrian: the film's mouth is small and the vault so tall): the sill runs on out as the floor of a low entry tunnel, film-sized,
// from the portal (MOUTH) to where it opens into the vault (HEAD).
export const SILL = [3240, 4000, 360, 'sill'];
export const WALK_A = [2780, 3240, 420, 'walk'];
export const STONES = [[2662, 2712, 428, 'stone'], [2532, 2582, 434, 'stone']];
export const WALK_B = [2120, 2452, 420, 'walk'];
// The Boss's stack at the walk's left end: [x, w, crates high]. You climb it going left.
export const STACK = [[2124, 62, 2], [2186, 62, 1]];
export const GALLERY = [2150, 2780, 250, 'gallery'];
export const BOX = [2716, 2776, 170, 'box'];
export const MAIN = [1560, 2810, 80, 'main'];
export const LEDGE = [1540, 1640, 260, 'ledge'];
export const BRINK = [1280, 1600, 420, 'walk'];
export const CULVERT = [210, 1170, 420, 'culvert'];
export const STEP = [30, 120, 404, 'step'];
export const SHAFT = [-70, 44, 274, 'shaft'];
// The shaft's ladder (Dec 12, later, Adrian: the ladder film's set and the drain one place, "add a ladder on the sewer area"): side on
// against the drain's left end wall, from the landing up the slot in the vault to the manhole's cover, 560 over the landing (the film's
// own height); the cover's four holes over it, their light down onto the landing. x the rail; hx where he stands on it, 15 off.
export const LADDER = { x: -62, hx: -47, foot: SHAFT[2], cover: SHAFT[2] - 560, holes: [-54, -44, -34, -24] };

// The fallen arch between the two walks (no low way on): rubble standing in the water, [x0, x1].
export const FALLEN = [1610, 2110];
// The collapse: where the brink's broken end is, and the far side.
export const GAP = [1170, 1280];
// The smuggler at the culvert's far end, his trolley on its rail behind him, the sump past it.
export const SMUGGLER = { x: 232, y: 420 };
// His trolley stands in front of him (toward you): he fires from behind it.
export const TROLLEY = 292;
// Further off than this a shot of yours glances off his trolley (sim.js `cover`): you have to close in.
export const COVER_REACH = 300;
export const SUMP = [120, 210];
// The culvert: the pipe proper, where its rings start and stop.
export const PIPE = [180, 1200];
// The chest in the alcove behind the side pipe's water, on the second walk.
export const ALCOVE = 2400;
// The mouth: the portal's inner face (where the outside begins), the cut grate on its hinge.
export const MOUTH = 4000;
// The entry tunnel (Dec 12): its crown TUNNEL_TOP (160 over the sill: a jump clears, a second jump bumps), and HEAD, where the vault's
// end curves down into it (`ceilAt`).
export const HEAD = 3440;
export const TUNNEL_TOP = 200;
// Where the vault's end comes down to the tunnel's crown: from `vault` (its own line) at HEAD - 140 to the crown at HEAD + 20.
export const ceilAt = (x, vault) => {
  const u = Math.max(0, Math.min(1, (x - HEAD + 140) / 160));
  return vault + (TUNNEL_TOP - vault) * u * u * (3 - 2 * u);
};
// Street grates in the vault, the moon down them: [x, width].
export const GRATES = [[3010, 60], [2560, 48], [1900, 70], [1420, 48], [760, 40]];
// Lanterns: the Boss's on the crate stack, the smuggler's on his trolley. [x, y]
export const LANTERNS = [[2210, 236], [TROLLEY - 2, 392]];
// Piers at the middle depth (the vault's ribs), clear of the mouth and the shaft.
export const RIBS = [3080, 2620, 2240, 1830, 1460, 1060, 680, 330];
// Snow blown in from the mouth: full at MOUTH, gone by SNOW_TO. Under each grate a little drift too (`GRATES`).
export const SNOW_TO = 2700;
// Outside (Dec 12, Adrian: the film and the road one place; the mouth a turned headwall set in the cliff, like Larchfall's and Shade's
// doors): the snow bank under the cliff you come along, played, from the rock pile that ends it (ROCKS, the block a little left of it)
// to the mouth. The headwall stands on a plane turned from the front line at its left (x, z) to the cliff's foot at its right, where the
// far cliff (olddrain.js OUT_Z) carries on; ARCH the opening on it (half width, the jambs' height), U its middle along the plane.
export const BANK = [4000, 5300, 360, 'bank'];
export const ROCKS = 5180;
// Dec 12, later (Adrian: "it should look like im really entering the sewer"): the arch's middle (U) is where your path (z 0) crosses the
// turned plane, at MOUTH, so you walk through it; its opening spans the floor's whole depth and its crown is the tunnel's (ARCH [half
// width, jambs], 50 + 106 = 156 over the floor, TUNNEL_TOP 160). Left of U the plane is in front of you (drawn over you, it goes with
// the closed front once you're in, olddrain.js `openK`); right of U it's behind you. FRONT_Z: the closed front over the tunnel, the
// plane the turned one starts from.
const PW = 340;
const PU = 80;
export const PORTAL = { xa: MOUTH - Math.round((PW * PU) / 360), za: -40, xb: MOUTH - Math.round((PW * PU) / 360) + PW, zb: 140, FW: 360, FH: 700, U: PU, ARCH: [50, 106], HEAD: 236 };
export const FRONT_Z = PORTAL.za;

export const FLOORS = [BANK, SILL, WALK_A, ...STONES, WALK_B, GALLERY, BOX, MAIN, LEDGE, BRINK, CULVERT, STEP, SHAFT];
// Where the film leaves you on the bank (sewer.js 'in' ends here, on the road's own camera).
// Dec 12, later: just short of the arch (Adrian: near the gate, not too near).
// Dec 14 (Adrian: too near the gate when play starts): 70 further out, was 130.
export const START = { x: MOUTH + 200, y: 360, f: -1 };
export const GOAL = { x: -20, y: 274, r: 40 };
// The flag past the collapse, going left (`l`). More than 720 from the smuggler on his row (the safe-flag rule).
export const FLAGS = [{ x: 1130, y: 420, l: true }];
// The camera: from the shaft's wall to past the rock pile at the bank's end.
export const LEFT = -260;
export const END = ROCKS + 220;
