// Area 20, Lantern Row rebuilt as the Lantern Basin (Adrian, Dec 7: "lets go build it", from the poster
// https://claude.ai/artifact/BBtyadZx1Gw4w2sJ7DrWoo, its generator browser-tests/lantern-poster.mjs). The layout: every floor, stair and
// roof walk, written in the poster's own numbers so the two stay one plan, moved into the game by (BX, BY): the poster's water line 480 is
// the game's LAVA_Y 492. Art in basin.js, the road in campaign.js (BASIN_ROAD).
// His: the plan (the quay as a plaza with four ways, Funaya Row on the left with the lift at its far end, Inn Hill on the right, the
// Drowned Shrine down, the switchback, the roofs and the headland up to the keep), the lift at the far left, the town high (the keep about
// twice as high as before). Mine: every number here, the stairs as ramps, the dips and boats on the decks, the broken balcony, the chests'
// places, the flags.
export const BX = 5600;
export const BY = 12;
export const W = 480;
export const gx = (x) => x + BX;
export const gy = (y) => y + BY;

// A floor: x0 to x1 at y (its top), its front down to `foot`; `mat` its look (basin.js): stone (dressed paving, coursed front), plaza (the
// quay: big flags, bays in its front), ishi (castle stone), plank (decks and galleries on posts), boat (a moored boat's gunwale), roof (a
// ridge you walk on: the roof is the house's, nothing more is drawn). `ramp`: a stair, its right end that much lower (rampY in sim.js).
// `fl`/`fr`: a castle wall's battered flanks. `cave`: an opening cut in the front ([x0, x1, top]). `bays`: the quay's boat bays.
const F = (x0, x1, y, foot, mat, o = {}) => ({ x0, x1, y, foot, mat, ...o });
// A stair from (xa, ya) to (xb, yb), solid down to `foot`.
const S = (xa, ya, xb, yb, foot, mat = 'stone', o = {}) => {
  const [l, r] = xa < xb ? [[xa, ya], [xb, yb]] : [[xb, yb], [xa, ya]];
  return F(l[0], r[0], l[1], foot, mat, { ramp: r[1] - l[1], ...o });
};

export const FLOORS = [
  // ---- Left: the lift's quay, the boatwright's hall, Funaya Row's decks (low) and balconies (high), the lower quay ----
  F(-4320, -3940, 370, W, 'stone', { fr: 28 }),
  F(-3940, -3110, 370, W, 'plank', { posts: true }),
  // The hall's scaffold: two floors up its ladder, the upper one along to its far wall, then the plank bridge on posts.
  F(-3930, -3800, 270, 290, 'plank'),
  F(-3930, -3362, 170, 190, 'plank'),
  F(-3346, -3118, 180, W, 'plank', { posts: true }),
  // The decks through the boathouses: the hall runs on into the first; a skiff to hop, a step up, the festival boat to drop onto, the
  // dark one's deck half gone.
  F(-3110, -2930, 370, W, 'plank', { posts: true }),
  F(-2894, -2846, 446, 470, 'boat'),
  F(-2820, -2592, 360, W, 'plank', { posts: true }),
  S(-2592, 360, -2560, 372, W, 'plank'),
  F(-2560, -2362, 372, W, 'plank', { posts: true }),
  F(-2310, -2196, 382, W, 'plank', { posts: true }),
  F(-2196, -2036, 440, 470, 'boat', { festival: true }),
  F(-1960, -1866, 370, W, 'plank', { posts: true }),
  F(-1800, -1602, 364, W, 'plank', { posts: true }),
  F(-1560, -1392, 370, W, 'plank', { posts: true }),
  // The balconies over the water, each house its own height; planks where the gap is wide; the dark house's balcony broken.
  F(-3118, -2912, 180, 198, 'plank'),
  S(-2912, 180, -2828, 164, W, 'plank'),
  F(-2828, -2582, 164, 182, 'plank'),
  F(-2568, -2352, 186, 204, 'plank'),
  F(-2318, -2042, 172, 190, 'plank'),
  S(-2042, 172, -1998, 204, W, 'plank'),
  F(-1998, -1952, 204, 222, 'plank'),
  F(-1902, -1832, 204, 222, 'plank'),
  F(-1808, -1582, 156, 174, 'plank'),
  F(-1568, -1372, 180, 198, 'plank'),
  // The lower quay and its market, then up its stair to the plaza.
  F(-1360, -640, 320, W, 'stone'),
  S(-760, 320, -650, 280, 320, 'stone'),
  // ---- The quay: the plaza, its front down to the water with the drain and three boat bays ----
  F(-650, 770, 280, W, 'plaza', { bays: [[-20, 180], [200, 250], [490, 150]] }),
  // ---- Down: the water stair on its own stone, the walk along the quay's foot, two boats, the Drowned Shrine in the lane's rock ----
  S(-340, 280, -60, 420, W, 'stone', { parapet: true }),
  F(-60, 650, 420, W, 'stone'),
  F(650, 1150, 430, W, 'stone'),
  F(1160, 1230, 452, 474, 'boat'),
  F(1250, 1322, 458, 478, 'boat'),
  F(1370, 1560, 440, W, 'stone', { wet: true }),
  F(1620, 1800, 432, W, 'stone', { wet: true }),
  F(1860, 2150, 440, W, 'stone', { wet: true }),
  S(2150, 440, 2040, 345, W, 'stone', { wet: true }),
  F(1530, 2040, 345, W, 'plank', { posts: true }),
  F(1370, 1530, 345, 400, 'stone', { wet: true }),
  // ---- Up: the switchback behind the plaza, four terraces, each stair a U-turn off the end of the one below ----
  S(470, 280, 380, 190, 280),
  F(150, 600, 190, 280, 'ishi'),
  S(150, 190, 240, 100, 190),
  F(150, 720, 100, 190, 'ishi'),
  S(720, 100, 630, 10, 100),
  F(120, 720, 10, 100, 'ishi'),
  S(120, 10, 210, -80, 10),
  F(120, 740, -80, 10, 'ishi'),
  // ---- Right: Inn Hill. Two lanes up, the Tall Inn's galleries, the covered bridge, the long stair down to the dark end ----
  S(770, 280, 860, 240, W),
  F(860, 1300, 240, W, 'ishi'),
  S(1300, 240, 1390, 150, W),
  F(1390, 2410, 150, W, 'ishi', { cave: [1360, 2160, 276], fr: 40 }),
  S(2410, 150, 2320, 40, 150, 'plank'),
  F(1890, 2410, 40, 56, 'plank'),
  S(1890, 40, 1980, -46, 40, 'plank'),
  F(1890, 2400, -46, -30, 'plank'),
  F(2400, 2960, -46, -20, 'plank', { bridge: true }),
  S(2960, -46, 3280, 250, W),
  F(2850, 3280, 250, W, 'ishi', { fl: 40 }),
  F(3280, 4080, 250, W, 'ishi'),
  // ---- The roofs (ridges, drawn by their houses): lane one's two, lane two's three, the Tall Inn, the bridge, the bathhouse ----
  F(827, 942, -16, -16, 'roof'),
  F(1088, 1222, -102, -102, 'roof'),
  F(1439, 1521, -192, -192, 'roof'),
  F(1610, 1680, -106, -106, 'roof'),
  F(1769, 1851, -192, -192, 'roof'),
  F(2035, 2265, -298, -298, 'roof'),
  F(2521, 2728, -180, -180, 'roof'),
  F(2973, 3167, -188, -188, 'roof'),
  // ---- The headland: four castle-wall landings staggered left and right, the gate, the grand stair, the keep's shelf, the bridge
  // over the fall's lip, the valley gate ----
  F(3180, 3420, -220, 80, 'ishi', { fl: 50, fr: 40 }),
  S(3320, -220, 3440, -330, -200),
  F(3400, 3660, -330, 80, 'ishi', { fl: 16, fr: 50 }),
  S(3620, -330, 3500, -450, -310),
  F(3300, 3560, -450, 80, 'ishi', { fl: 44, fr: 30 }),
  S(3340, -450, 3240, -570, -430),
  F(3170, 3400, -570, 80, 'ishi', { fl: 30, fr: 20 }),
  S(3380, -570, 3690, -700, 80, 'ishi', { grand: true }),
  F(3690, 4125, -700, 80, 'ishi', { fr: 30 }),
  F(4110, 4310, -705, -686, 'plank'),
  F(4300, 4600, -705, W, 'rock'),
];

// The game's floors. Roofs are only walked on (their houses draw them); a boat is drawn as a boat.
export const PLATFORMS = FLOORS.map((f) => ({
  x: gx(f.x0),
  y: gy(f.y),
  w: f.x1 - f.x0,
  bs: true,
  ...(f.ramp ? { ramp: f.ramp } : {}),
  ...(f.mat === 'roof' ? { roof: true, off: true } : {}),
}));

// Flags: one on each way, each where you stand (`hub`: any flag you reach, back or forth, campaign.js).
export const FLAGS = [
  [-3500, 370],
  [-2160, 172],
  [-1000, 320],
  [230, 280],
  [40, 420],
  [1100, 240],
  [2150, 40],
  [3600, 250],
  [470, 10],
  [1490, -192],
  [2620, -180],
  [3600, -330],
  [3900, -700],
].map(([x, y]) => ({ x: gx(x), y: gy(y) }));

// The lift: its rails down the cliff to the lift house on its quay; you step out at the foot.
export const LIFT_FOOT = { x: gx(-4170), y: gy(370) };
// Where the masked men are: over the town's roofs, never down in its lanes.
export const MASK_ZONE = { from: gx(760), to: gx(3180), top: gy(-60) };
export const GOAL = { x: gx(4470), y: gy(-705) };
export const END = gx(4600);
// The town's edges: the cliff the lift comes down, the rock past the valley gate.
export const LEFT = gx(-4520);
export const ON_ROOFS = (x, y) => x > MASK_ZONE.from && x < MASK_ZONE.to && y < MASK_ZONE.top;
