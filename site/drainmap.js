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
export const SILL = [3240, 3440, 360, 'sill'];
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

// The fallen arch between the two walks (no low way on): rubble standing in the water, [x0, x1].
export const FALLEN = [1610, 2110];
// The collapse: where the brink's broken end is, and the far side.
export const GAP = [1170, 1280];
// The culvert's cover (risers, low enough to jump): the foot of a fallen rib, the crate he lost off his trolley. [x, height].
export const COVER = [[900, 56], [590, 52]];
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
export const MOUTH = 3440;
// Street grates in the vault, the moon down them: [x, width].
export const GRATES = [[3010, 60], [2560, 48], [1900, 70], [1420, 48], [760, 40]];
// Lanterns: the Boss's on the crate stack, the smuggler's on his trolley. [x, y]
export const LANTERNS = [[2210, 236], [TROLLEY - 2, 392]];
// Piers at the middle depth (the vault's ribs), clear of the mouth and the shaft.
export const RIBS = [3080, 2620, 2240, 1830, 1460, 1060, 680, 330];
// Snow blown in from the mouth: full at MOUTH, gone by SNOW_TO. Under each grate a little drift too (`GRATES`).
export const SNOW_TO = 2700;

export const FLOORS = [SILL, WALK_A, ...STONES, WALK_B, GALLERY, BOX, MAIN, LEDGE, BRINK, CULVERT, STEP, SHAFT];
export const START = { x: 3390, y: 360 };
export const GOAL = { x: -20, y: 274, r: 40 };
// The flag past the collapse, going left (`l`). More than 720 from the smuggler on his row (the safe-flag rule).
export const FLAGS = [{ x: 1130, y: 420, l: true }];
// The camera: from the shaft's wall to a little past the mouth (the snow outside).
export const LEFT = -260;
export const END = 3760;
