// The Winery, Area 2's second half since Nov 28 (Adrian: out of the vent onto its top floor, the Counting House gone; Area 3 is The
// Boss from the wall blowing in). Before (Area 3, Nov 17; docs/hotel.md, the winery section; art cellar.js): through the WINERY door at the end of the
// Counting House, and it's the winery at once: its stair down to the cellar on a rope past his men, then The Boss's wine cellar (played),
// the charges on its end wall, and the blast through into his side; then The Boss (the stop's part 1). Adrian's: the door, the rope down
// the stairwell past his men, stealth, you play the cellar, THE CROWN's cellar kept and made better, "a mastery": smooth, realistic in our
// style; and (Nov 17, second pass) the stair dressed as the winery, its door the same as the Counting House's, the rope played (hold S),
// the two on B2 further right playing chess (no smoking), the reader with his back to you, the cart pushed right to left under you near
// the bottom, the rope cut, no door at the bottom. Everything else is mine, unconfirmed: the shots, lines, timings, poses, numbers, the
// cart, the rat. Third pass (Adrian, Nov 17): the rope just long enough that the men under it never see it; a slow, real push; they
// walk out of the shot instead of fading; no door opening at you (the door is in the end wall, he walks in from the left); a slower walk;
// the rope thrown down the well.
//
//  THE TOP FLOOR (played, Adrian, Nov 28: the Counting House gone, this is Area 2's now): out of the hotel's second vent (vent.js) onto
//   the top landing. Nov 30 (Adrian): B (the crane down the well, the chess, the reader, the lines) plays first, from where you landed
//   ('look'); then the floor is yours: walk to the rail, J there and it goes straight to C, the tie.
//  THE STAIR (a film, ~20 s; K asks to skip, it lands on the rope)
//   A  he walks in from the left through the side door (only its light shows), slow and careful, to the rail.
//   B  voices from below. The camera cranes down the well: two of his men at chess on B2, one reading on B3 with his back to the well,
//      the hoist's shaft going on down. Lines over it; a still close-up of him listening between.
//   C  inserts: the rope's end clipped to the rail's post; the coil off his shoulder; the wind-up and the throw; down the well after the
//      coil as it pays out past his men to its end, swinging high over the cellar floor; the rope through his descender, a tug; over the
//      rail and onto the rope.
//  THE ROPE (played): hold S (down on a phone's left control) and he lets himself down slowly; let go and he hangs. Past B2, past B3,
//   down the shaft through the cellar's vault.
//  THE CART (a film): near the bottom he stops, the rope's end just under his boots. One wide shot, held: two of his men push a cask
//   cart in at its right edge, slowly, under him, and out of its left. Then he unclips, lets go, backflips down and lands on three points.
//  THE CELLAR (played): the game's run and jumps (film.js gameYou), bars on (CLAUDE.md, Interiors). Walk to the far wall; J there sets
//   three charges (three inserts, cut on each slap); get clear behind the bottle bin (you can't go further back than COVER_L); J fires.
//  THE BLAST (a film): his face in the dark with the red lights on it, the detonator, a wide still on the beeps, the boom (a held white
//   frame, slow motion, bricks and bottles and wine), the bulbs swinging, dust hanging in the light through the hole, he walks into it.
// Coordinates: the stair, the rope, the cart and the cut are in the stair's picture with the cellar drawn under it (cellar.js SHAFT); from
// the landing on, everything is in the cellar's.
import { ffRate } from './paint.js';
import { audioReady, play, setSong, setSongLevel } from './audio.js';
import { KEY, DID, DASH_CD } from './sim.js';
import { stand, O, STATES, airPose, rot, add } from './sniper.js';
import { hero } from './climb.js';
import { mafiaBody } from './boss.js';
import { LR, drawChest, tallyFloors } from './tally.js';
import { createTallyRoom } from './tallyroom.js';
import { lampBeam, footShadow } from './hotel.js';
import { relightCellar } from './cellar.js';
import { createInkWatch } from './inkwatch.js';
import { drawGrille } from './counting.js';
import { SW, CE, SHAFT, bakeStair, bakeStairFront, drawStairLive, bakeCellar, drawHangBulb, drawFlame, drawHole, drawBeams } from './cellar.js';
import { PHONE, TAU, clamp01, ease, easeIn, easeIO, easeOut, filmKit, GRAIN, gameYou, glow, ink, light, line, lerpP, makeBits, mix, oval, prompt, readMs, span, subtitle, bump, yellowArrow, INK } from './film.js';

// ---------- The stair's timeline (story ms). A taken name throws (docs/cutscenes.md) ----------
const T = {};
const at = (k, v) => {
  if (k in T) throw new Error(`winery.js: ${k} is taken`);
  T[k] = v;
  return v;
};
// He walks in from the left (the door is in the end wall, off the picture), slow, to the rail.
at('RAIL', 5200);
// The look down the well (Dec 1, Adrian: too fast and boring; mine): over his shoulder, one slow crane down and across to the chess
// (CRANE to MEN), a held two-shot for two lines, one slow move in on the board (PUSH) held for two more, a slow glide down to the reader
// (REACT to READ) who turns a page on the hold, then down the shaft into the dark (CRANE2). No moves while anyone talks.
at('CRANE', 6400);
at('MEN', 9000);
at('PUSH', 14300);
at('REACT', 19350);
at('READ', 21450);
at('CRANE2', 22600);
// The tie (Nov 28, Adrian picked "Fast pro" of three): a sling off his shoulder flicked round the post (CLIP_A), a carabiner snapped
// through it on the rope's knot (SNAP), the coil off his shoulder (LIFT), a short wind-up (WIND) and one whip out over the well (THROW);
// the line just under the post fed into his descender (CLIP_B), a tug (TUG), a vault over the rail (OVER), and he drops (DROP) till the
// brake bites and he bobs on the stretch (END). Every pose, timing and shot mine.
at('CLIP_A', 25100);
at('SNAP', 25750);
at('LIFT', 26000);
at('WIND', 26200);
at('THROW', 26550);
at('CLIP_B', 27200);
at('TUG', 27650);
at('OVER', 27900);
at('DROP', 28550);
at('END', 29950);
// The look down the well after the vent (Nov 30). Dec 6 (Adrian: it zoomed out and took too long before anything happened): it starts
// on the crane, straight from the vent's framing to the chess, and ends on the reader's page; no dive down the shaft, the floor's yours
// as the camera glides back up to you.
const LOOK_END = T.CRANE2;
// Dec 6 (Adrian: the hand-off from the vent blinked and the camera jumped off): the look holds the vent's last framing until the page's
// dissolve (client.js HANDOFF_MS) is over, then eases over his shoulder, slower than the crane's moves.
// Dec 12 (Adrian: a long wait before the chess): 600, the dissolve mostly gone by then.
const LOOK_HOLD = 600;
// Dec 6 (Adrian: the chess, one of them cheating, "that wasn't there before" / "it was there all the time"): each line fits its beat
// (readMs) so the camera's moves stay off the talk; the third lands on the push in to the board. Wording mine from his.
const LINES = [
  ['Mafia man', 'That rook wasn’t there before.', 9200],
  ['His friend', 'It was there all game.', 12000],
  ['Mafia man', 'You’re cheating.', 15300],
  ['His friend', 'No, you’re just bad.', 17150],
];
// The rope's line down the well (his feet), its top where the film hands it to you, the cellar's floor in the stair's picture.
const HANG_X = -8;
const ROPE_TOP = 44;
const FLOOR_Y = SHAFT.dy;
// The rope's end (Adrian, Nov 17: just long enough, so his men under it never see it): up in the vault, well over their heads.
const ROPE_END = FLOOR_Y - 128;
// Where he comes in from (past the picture's left edge, through the side door) and how fast he walks: slow, careful.
const IN_X = -336;
// Feet this far down (in the vault, over the cellar) and the cart comes. How fast he lets himself down while S is held (px/s).
const CART_Y = FLOOR_Y - 172;
// Where the rope comes down, in the cellar's picture.
const HX = HANG_X - SHAFT.dx;
const toStair = (c) => ({ ...c, x: c.x + SHAFT.dx, y: c.y + SHAFT.dy });
const MEN_LOOK = { color: '#c8423a', warm: false };
// B2's chess: an upturned cask between two men on crates. B3's reader, his back to the well.
// Nov 30 (Adrian): moved 40 left so both are seen whole from the rope.
const CHESS_X = 186;
const WHITE = { x: 165, y: SW.LV[1], f: 1, id: 1 };
const BLACK = { x: 207, y: SW.LV[1], f: -1, id: 2 };
const READER = { x: -112, y: SW.LV[2], f: -1, id: 4 };
const RAIL_X = -56;
// The cart (cellar's picture): one held wide shot under him; in at its right edge, out of its left. px/s; its two men behind it.
// The cellar's own play framing (floor to ceiling between the bars; CLAUDE.md, Interiors), so the men are seen whole.
const CART_SHOT = { x: HANG_X - SHAFT.dx, y: -110, z: 1.45 };
const CART_HALF = 480 / CART_SHOT.z;
const CART_FROM = CART_SHOT.x + CART_HALF + 60;
// A slow, heavy push (Adrian, Nov 17: they were too fast).
const CART_V = 72;
const PUSH_A = 58;
const PUSH_B = 22;
// They're gone when the last man's back is past the shot's left edge: they walk out of it, the camera stays (Adrian: no fading).
const CART_END = ((CART_FROM - (CART_SHOT.x - CART_HALF - PUSH_A - 24)) / CART_V) * 1000;
const CART_LINES = [
  ['Mafia man', 'Your end’s dragging.', 2200],
  ['His friend', 'My end is fine.', 4200],
];
// The flip (Dec 6, Adrian: down the rope past B2 the left one, the Mafia man who called it cheating, stands and throws the board, the
// pieces onto the floor to the right, then two lines; later "more epic and funnier"). Mine: he stands, takes the board in both hands
// and stares a beat; one heave over his head and it goes up in slow motion (the camera pushing in), the cask rocking, Black ducking;
// it all rains down past Black, the board last. (A king that dropped late onto Black's hat: Adrian, Dec 6, removed.) Timings, shots,
// pieces, lines mine.
// Real ms from when his feet pass FLIP_Y: the glide to the two, he rises, takes the board, the heave (FLY), the lines, back to you.
const FLIP_Y = 112;
// Dec 6 (Adrian picked "asleep, woken" of my five, rated): after the Mafia man's line the camera goes down to B3's reader, asleep
// under his paper through all of it; the shouting wakes him (WAKE), the paper flies, he's up, catches it, shouts at the ceiling
// (SHOUT), sits, lays it over his face again (SIT); back up to B2 (UP) for Black's line, then he kneels for the pieces (KNEEL).
// Adrian, Dec 6: he wakes looking right, where the noise came from (he turns as he stands, back as he sits).
const FL = { RISE: 1300, GRAB: 1800, FLY: 2900, DOWN: 8600, WAKE: 10000, SHOUT: 11000, SIT: 14000, UP: 15200, KNEEL: 18700, BACK: 19700, END: 20700 };
FL.CATCH = FL.WAKE + 850;
const FLIP_LINES = [
  ['Mafia man', 'I’m not playing with you anymore.', 5400],
  ['The reader', 'Some of us are trying to read!', FL.SHOUT],
  ['His friend', 'Same time tomorrow?', 16500],
];
const READ_SHOT = { x: READER.x + 8, y: 262, z: 2.8 };
const FLIP_SHOT = { x: CHESS_X + 26, y: 116, z: 2.6 };
const FLIP_PUSH = { x: CHESS_X + 20, y: 98, z: 3.0 };
// The throw's own clock (ms after FLY): full speed for 150, a quarter speed for the next 1200 (the slow motion), then full again.
const SLOW = [150, 1350, 0.25];
const flipWarp = (r) => (r < SLOW[0] ? r : r < SLOW[1] ? SLOW[0] + (r - SLOW[0]) * SLOW[2] : SLOW[0] + (SLOW[1] - SLOW[0]) * SLOW[2] + r - SLOW[1]);
const flipReal = (w) => {
  const w1 = flipWarp(SLOW[1]);
  return w < SLOW[0] ? w : w < w1 ? SLOW[0] + (w - SLOW[0]) / SLOW[2] : SLOW[1] + w - w1;
};
const TOSS_G = 700;
// Thrown from (x0, y0) up at vy to come down at lx on B2's floor (lift: its centre over the floor when it lies): where it is t s on,
// one small bounce, then it lies. u: 0-1 through the first flight (for the spin). t1: when it first lands.
const tossT1 = (y0, vy, fy) => (-vy + Math.sqrt(vy * vy + 2 * TOSS_G * (fy - y0))) / TOSS_G;
function toss(x0, y0, lx, vy, t, lift = 0) {
  const fy = SW.LV[1] - lift;
  const t1 = tossT1(y0, vy, fy);
  const vx = (lx - x0) / t1;
  if (t < t1) return { x: x0 + vx * t, y: y0 + vy * t + 0.5 * TOSS_G * t * t, u: t / t1 };
  const vy2 = -0.28 * (vy + TOSS_G * t1);
  const b = Math.min(t - t1, (2 * -vy2) / TOSS_G);
  return { x: lx + vx * 0.35 * b, y: fy + vy2 * b + 0.5 * TOSS_G * b * b, u: 1 };
}
// The board (centre, its strip's top 29 over the floor) and each piece: [where it lands, up speed, turns (lying on its side at the end)].
// Each comes down between Black's crate and the end wall (W 290).
const BOARD_Y0 = SW.LV[1] - 27.5;
const BOARD_T = [250, -380, 2];
const PIECE_T = [[240, -300, 3], [246, -360, -4], [232, -260, 3], [262, -330, -3], [255, -400, 4], [274, -280, 4]];
// When the first piece lands and the board (real ms after FLY), for the sounds.
const RAIN_AT = flipReal(Math.min(...PIECE_T.map(([, vy]) => tossT1(SW.LV[1] - 31, vy, SW.LV[1] - 1.1))) * 1000);
const BOARD_AT = flipReal(tossT1(BOARD_Y0, BOARD_T[1], SW.LV[1] - 1.5) * 1000);

// Off the rope (Adrian, Nov 17: no knife, he lets go, a backflip, a cool landing): the pistol away (HOLSTER), the near hand flips the
// line out of his descender (UNCLIP), a dip and he lets go (GO), kicking up and back into a tucked backflip, LAND_DX back from the line;
// a three-point landing, the far hand slapped down, held a beat (HOLD), then up (UP).
const FALL_G = 900;
const FLIP_V = 190;
const LAND_DX = 24;
const FLIGHT = (FLIP_V + Math.sqrt(FLIP_V * FLIP_V + 2 * FALL_G * (FLOOR_Y - CART_Y))) / FALL_G;
const C = { HOLSTER: 380, UNCLIP: 650, GO: 900 };
C.LAND = C.GO + FLIGHT * 1000;
C.HOLD = C.LAND + 650;
C.UP = C.HOLD + 650;
// Going over: his hands' spots on the rail's top bar by its end post; where he sits on the end post, legs out over the well.
const RAIL_HANDS = [[RAIL_X + 11, -26], [RAIL_X + 13, -27]];
// Where the vault leaves him: just past the post, over the well's edge, about to drop.
const VAULT_TO = [-28, -10];
// Between two poses (the hips, lean, head and feet; arms come from the film's reach).
const lerpPose = (A, B, k) => ({
  ...B,
  hx: mix(A.hx, B.hx, k),
  hy: mix(A.hy, B.hy, k),
  lean: mix(A.lean, B.lean, k),
  tilt: mix(A.tilt ?? 0, B.tilt ?? 0, k),
  feet: B.feet.map((f, i) => ({ ...f, x: mix(A.feet[i].x, f.x, k), y: mix(A.feet[i].y, f.y, k), ang: mix(A.feet[i].ang, f.ang, k) })),
});
const ST = (name, i) => STATES[name][1](i);

// ---------- The cellar you play ----------
// The cellar's floor runs on through the arch into the tally room (tally.js, Nov 22) to the cistern's broken edge; its crates and gallery.
const FLOORS = [[LR.GAP, CE.WALL, 0], [CE.stillage[0] - 6, CE.stillage[1] + 6, CE.stillage[2]], ...tallyFloors()];
const NEAR_WALL = 84;
const KNEEL_X = CE.WALL - 15;
const CHARGE_SPOTS = [[14, -12], [14, -24], [13, -35]];
const CHARGES = CHARGE_SPOTS.map(([, y]) => [CE.WALL - 1, y]);
// Behind the bottle bin: get here and J fires; you can't go further back once they're set.
const CLEAR_X = CE.bins[1][0] - 8;
const COVER_L = 1130;
const PLAY_Y = -110;
const PLAY_Z = 1.45;
const playCamX = (x) => Math.max(LR.L - 26 + 331, Math.min(CE.R + 26 - 331, x));
// The set's beats (ms in it): each charge's slap.
const SET_AT = [620, 1320, 2020];
const SET_END = 3000;
// The blast's beats (ms in it).
const B = { DET: 1400, COVER: 1600, PRESS: 2000, WIDE: 2200, BOOM: 3300, HOLD: 3440, SLOW: 4500, FULL: 5100, SETTLE: 6200, RISE: 6400, WALK: 7000 };
const BEEPS = [0, 330, 590, 790, 930, 1010];

// ---------- Poses (body units, facing right, feet at 0) ----------
function crouchP(depth = 1) {
  const P = stand();
  P.hy = -O.hipH + 7 * depth;
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.5 * depth, st: true }];
  P.lean = 0.22 * depth;
  P.face = 'focus';
  return P;
}
function kneelP() {
  const P = stand();
  P.hy = -10.5;
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -9, y: -1.5, ang: 1.25, st: false }];
  P.lean = 0.18;
  P.face = 'focus';
  return P;
}
// Sat in his harness on the rope: hips under the line, legs out in front, boots together, a slow sway.
function hangP(t, spin = 0) {
  const P = stand();
  const sw = Math.sin(t / 900);
  P.hy = -O.hipH + 3;
  P.lean = -0.1 + sw * 0.02;
  P.feet = [{ x: 9 + sw * 0.6, y: -5, ang: -0.5, st: false }, { x: 6.5 - sw * 0.6, y: -2, ang: -0.25, st: false }];
  P.face = 'focus';
  P.free = true;
  P.tilt = 0.12 + spin;
  return P;
}
const HANG_REACH = (t) => [[3, -41 + Math.sin(t / 900) * 0.5], [-4, -11]];
// Leaning on the rail, looking down the well.
function railP(t, look = 1) {
  const P = stand(Math.sin(t / 800));
  P.lean = 0.28 * look;
  P.tilt = 0.32 * look;
  P.face = 'focus';
  return P;
}
// Pushing a heavy cart (Adrian, Nov 17: their walk didn't look like pushing): bent well forward into the handle, knees bent, short
// planted steps, the back foot pushing off on its toe. d: distance pushed (the feet plant by it, so slow is slow).
const PUSH_STRIDE = 30;
function pushP(d, off = 0) {
  const P = stand();
  P.lean = 0.48;
  P.hy = -O.hipH + 5;
  P.face = 'focus';
  P.feet = [0, 0.5].map((o) => {
    const ph = ((((d / PUSH_STRIDE + o + off) % 1) + 1) % 1);
    if (ph < 0.68) {
      const x = mix(8, -17, ph / 0.68);
      return { x, y: 0, ang: x < -9 ? 0.5 : 0, st: true };
    }
    const u = (ph - 0.68) / 0.32;
    return { x: mix(-17, 8, easeIO(u)), y: -Math.sin(u * Math.PI) * 4, ang: 0.2 * (1 - u), st: false };
  });
  return P;
}
// Sat on a crate: hips low, knees forward.
function seatP(lean = 0, t = 0) {
  return { ...stand(Math.sin(t / 1000)), hy: -11, lean, feet: [{ x: 9, y: -1, ang: 0, st: true }, { x: 5, y: 0, ang: 0, st: true }] };
}

// from, freeze (dev, `?campaign=1&winery=1&at=ms&hold=1`): start the stair at story time from, held there. from 'top': the top floor
// you play, out of the vent (Area 2, Nov 28).
// away(back): a film to cut to once the charges are on (Area 3, Nov 17: the other side of the wall, lastcall.js createBehind); it calls
// back when it's done and you're in the cellar again to get clear.
// room (Nov 22): the tally room off the cellar's left end (tallyroom.js): { seddy, chest, vault, give(what), busy() } from the page.
export function createWinery(name, onDone, from = 0, freeze = false, away = null, room = {}) {
  // Dev (`&at=room`): straight into the cellar you play, by the arch.
  const toRoom = from === 'room';
  if (toRoom) from = 0;
  const fromTop = from === 'top';
  if (fromTop) from = 0;
  // The top floor: you, on its own floor, the rail's post on your right. J this near it takes the film on.
  const top = { x: SW.landX, y: 0, vx: 0, vy: 0, f: 1, ground: true, dash: 0 };
  const topGame = gameYou([[-SW.W - 10, -SW.WELL, 0]], DASH_CD);
  const NEAR_RAIL = 60;
  // Where the film's walk to the rail starts (story time inAt, from inX): the side door before, where you pressed J now.
  let inX = IN_X;
  let inAt = 0;
  const K = filmKit();
  let awayFilm = null;
  // When the cut-away hands back: the cellar fades up out of its black.
  let backAt = -1e9;
  const bits = makeBits(900);
  let stair = null;
  let front = null;
  let cellar = null;
  let started = false;
  let done = false;
  let last = null;
  let clock = 0;
  let fdt = 16;
  let held = 0;
  // ph: stair (the film), rope (yours), cart, cut (films), play, set, clear, blast. s: the stair's story time. pt: ms in the phase.
  // Nov 30 (Adrian): out of the vent, the look down the well comes first (ph 'look', a film on the stair's clock from T.RAIL, him
  // standing where he landed), then the top floor is yours, and J at the rail goes straight to the tie (railAt: the jump past the look).
  let ph = fromTop ? 'look' : 'stair';
  let s = fromTop ? T.CRANE : Math.min(from, T.END);
  let railAt = T.RAIL;
  let pt = 0;
  let sub = null;
  let black = 1;
  let breathAt = 0;
  let stepD = 0;
  let placed = 0;
  let blastX = 0;
  let walkMs = 0;
  let blasted = false;
  // The rope: where his feet are, whether he's going down, since when he's been still (for the prompt), the last rappel sound.
  let ropeY = ROPE_TOP;
  let moving = false;
  let stillAt = 0;
  let ropeSnd = -9999;
  let movedOnce = false;
  // Bounds (Nov 28): how fast he's going down (px/s), when this run of drops began, whether the brake is off, and the bob on the rope's
  // stretch (px, px/s) that every bite sets going.
  let dropV = 0;
  let pulseAt = 0;
  let running = false;
  let bob = 0;
  let bobV = 0;
  // The flip: ms into it (-1 before), the move the game was on when it went.
  let flipT = -1;
  let flipM = 0;
  // When Black got down on his knees to pick the pieces up (clock; 0 not yet). He goes on after the film, as you pass.
  let gatherAt = 0;
  let snoreN = -1;
  // His aim on the rope: a world angle (0 right, up negative), eased toward the man he's on; when the gun came out.
  let aimA = 0.5;
  let gunAt = 0;
  // When he let go of the rope (the line's swing runs from it).
  let cutAt = 0;
  // The blast's own clock from the boom (held, then slow): the fireball and the ring run on it.
  let bc = 0;
  const me = { x: HX, y: 0, vx: 0, vy: 0, f: 1, ground: true, dash: 0 };
  const game = gameYou(FLOORS, DASH_CD);
  const tallyR = createTallyRoom({ seddy: true, give() {}, busy: () => false, ...room, cart: (g, x) => drawCart(g, x, false), kick: (k) => K.kick(k) });
  // The bulbs hang on cords: a pendulum each, a draft keeps them barely moving, the blast sets them swinging.
  const sway = CE.bulbs.map((b, i) => ({ a: 0.02 * Math.sin(i * 2), v: 0 }));
  const drips = CE.drips.map(([x, y], i) => ({ x, y, next: 900 + i * 1300, drop: null, rings: [] }));
  const rat = { run: false, at: 0, gone: false };
  // Calli watches you past the tun (inkwatch.js, Nov 29).
  const inkw = createInkWatch();
  // Haze: dust, smoke and breath as soft glows that drift, grow and fade (rgb, alpha a, radius r growing by grow per second).
  const haze = [];
  const addHaze = (x, y, vx, vy, r, a, life, rgb, grow = 20, drag = 1.2) => {
    haze.push({ x, y, vx, vy, r, a, life, rgb, grow, drag, t: 0 });
    if (haze.length > (PHONE ? 70 : 160)) haze.shift();
  };
  function stepHaze(dt) {
    const sec = dt / 1000;
    for (let i = haze.length - 1; i >= 0; i--) {
      const h = haze[i];
      h.t += dt;
      if (h.t > h.life) {
        haze.splice(i, 1);
        continue;
      }
      const d = Math.exp(-h.drag * sec);
      h.vx *= d;
      h.vy *= d;
      h.x += h.vx * sec;
      h.y += h.vy * sec;
      h.r += h.grow * sec;
    }
  }
  function drawHaze(g) {
    for (const h of haze) {
      const u = h.t / h.life;
      glow(g, h.rgb, h.x, h.y, h.r, h.a * Math.min(1, u * 8) * (1 - u) * (1 - u));
    }
  }
  const fired = new Set();
  const once = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const finish = () => {
    if (done) return;
    done = true;
    setSong('none');
    onDone();
  };
  // The camera eases toward each shot (never an instant cut): tau short for a whip, long for a drift.
  let vc = null;
  const easeCam = (c, tau = 160) => {
    if (!vc) vc = { roll: 0, ...c };
    const k = 1 - Math.exp(-fdt / tau);
    for (const n of ['x', 'y', 'z', 'roll']) vc[n] += ((c[n] ?? 0) - vc[n]) * k;
    return { ...vc };
  };

  // ================================================================ THE STAIR
  const kitOf = (t) => ({ pouch: 3, det: true, holster: true, launcherIn: true, bag: t < T.OVER ? 1 : mix(1, 0.25, span(t, T.OVER, T.END)), coil: t < T.LIFT + 250 });
  // A careful walk: easing up to pace, holding it, easing down to a stop (u 0-1 of the time, out 0-1 of the way).
  const pace = (u, a = 0.14, b = 0.2) => {
    const v = 1 / (1 - a / 2 - b / 2);
    if (u < a) return (v * u * u) / (2 * a);
    if (u < 1 - b) return v * (a / 2 + (u - a));
    const w = 1 - u;
    return 1 - (v * w * w) / (2 * b);
  };
  // Where he is and what he does at story time t (the film, up to the rope).
  function you(t) {
    const st = kitOf(t);
    if (t < T.RAIL) {
      // In from the left through the side door, slow and careful, to the rail.
      const x = mix(inX, RAIL_X, pace(span(t, inAt, T.RAIL)));
      return { x, y: 0, o: { f: 1, walkD: x - inX, st } };
    }
    if (t < T.CLIP_A) {
      const look = ease(span(t, railAt, railAt + 600));
      return { x: RAIL_X, y: 0, o: { f: 1, P: railP(t, look), reach: [lerpP([6, -18], [12, -27], look), lerpP([8, -16], [14, -28], look)], st } };
    }
    if (t < T.SNAP) {
      // The sling: off his shoulder and flicked round the post in one move, the near hand following it through to the post.
      const u = ease(span(t, T.CLIP_A, T.SNAP - 120));
      const near = u < 0.5 ? lerpP([3, -36], [11, -31], u * 2) : lerpP([11, -31], [17, -24], (u - 0.5) * 2);
      return { x: RAIL_X, y: 0, o: { f: 1, P: { ...railP(t, 0.5), face: 'focus' }, reach: [[10, -26], near], st }, sling: u, rope: 'shoulder' };
    }
    if (t < T.LIFT) {
      // The carabiner through both loops of the sling, snapped shut on the rope's knot; a check with a pull.
      const u = ease(span(t, T.SNAP - 120, T.SNAP + 80));
      const pull = bump(span(t, T.SNAP + 60, T.LIFT));
      return { x: RAIL_X, y: 0, o: { f: 1, P: { ...railP(t, 0.5), face: 'focus' }, reach: [[12, -25], lerpP([17, -24], [14 - pull * 2, -22], u)], st }, sling: 1, rope: 'shoulder' };
    }
    if (t < T.WIND) {
      // The coil off his shoulder into both hands, fast.
      const u = ease(span(t, T.LIFT, T.WIND));
      const hand = lerpP([2, -36], [8, -22], u);
      const P = { ...stand(Math.sin(t / 700)), face: 'focus', tilt: 0.12 };
      return { x: RAIL_X, y: 0, o: { f: 1, P, reach: [hand, [hand[0] + 1, hand[1] - 1]], st }, sling: 1, rope: 'held', held: hand };
    }
    if (t < T.THROW) {
      // A short wind-up, down and back past his hip, then whipped up and out over the well.
      const u = span(t, T.WIND, T.THROW);
      const back = bump(Math.min(1, u * 1.5));
      const fwd = easeIn(span(u, 0.6, 1));
      const P = { ...stand(), face: 'focus', lean: -0.14 * back + 0.34 * fwd, hy: -O.hipH + 3 * back };
      const hand = lerpP(lerpP([8, -22], [-4, -15], back), [19, -36], fwd);
      return { x: RAIL_X, y: 0, o: { f: 1, P, reach: [hand, [hand[0] + 1, hand[1] - 1]], st }, sling: 1, rope: 'held', held: hand };
    }
    if (t < T.CLIP_B) {
      // The follow-through, then on the rail watching it go down the well.
      const u = ease(span(t, T.THROW, T.THROW + 300));
      const P = u < 1 ? { ...stand(), face: 'focus', lean: mix(0.34, 0.22, u) } : railP(t, 1);
      return { x: RAIL_X, y: 0, o: { f: 1, P, reach: [lerpP([19, -36], [12, -27], u), lerpP([20, -35], [14, -28], u)], st }, sling: 1, rope: 'out' };
    }
    if (t < T.TUG) {
      // The line just under the post fed into the descender at his hip in one move: grab, pull, clip.
      const g1 = ease(span(t, T.CLIP_B, T.CLIP_B + 160));
      const g2 = ease(span(t, T.CLIP_B + 160, T.TUG - 60));
      const near = g1 < 1 ? lerpP([14, -28], [18, -21], g1) : lerpP([18, -21], [5, -16], g2);
      const P = { ...stand(), face: 'focus', lean: 0.2 * (1 - g2), tilt: 0.2 };
      return { x: RAIL_X, y: 0, o: { f: 1, P, reach: [[10, -26], near], st }, sling: 1, rope: 'feed', grip: near };
    }
    if (t < T.OVER) {
      // One hard tug on it.
      const tug = bump(span(t, T.TUG, T.OVER));
      return { x: RAIL_X, y: 0, o: { f: 1, P: { ...stand(), face: 'focus', lean: -0.08 * tug, tilt: 0.2 }, reach: [[6 + tug * 2, -22 - tug * 6], [4, -16]], st }, sling: 1, rope: 'run' };
    }
    const onRail = (x, y) => RAIL_HANDS.map(([hx, hy]) => [hx - x, hy - y]);
    if (t < T.DROP) {
      // The vault: a dip, hands on the rail, a spring; hips up over it in a tuck, legs swung across, and out over the well's edge.
      const u = span(t, T.OVER, T.DROP);
      if (u < 0.3) {
        const k = ease(u / 0.3);
        return { x: RAIL_X, y: 0, o: { f: 1, P: crouchP(k * 0.7), reach: onRail(RAIL_X, 0), st }, sling: 1, rope: 'run' };
      }
      const k = easeIO((u - 0.3) / 0.7);
      const x = mix(RAIL_X, VAULT_TO[0], k);
      const y = mix(0, VAULT_TO[1], k) - Math.sin(k * Math.PI) * 26;
      const P = lerpPose(crouchP(0.7), ST('tuck', 2), Math.min(1, k * 2.2));
      const hands = k < 0.55 ? onRail(x, y) : HANG_REACH(t);
      return { x, y, o: { f: 1, P, reach: hands, rot: Math.sin(k * Math.PI) * 0.55, pivot: -14, st }, sling: 1, rope: 'run', guide: k < 0.55 ? null : HANG_REACH(t)[0], gw: 1 };
    }
    // The drop: off the edge, falling free with the line running, the brake hand out; then it bites: the rope stretches, he bobs on it,
    // legs swinging, settling to hang.
    const td = (t - T.DROP) / 1000;
    const fall = Math.sqrt((2 * (ROPE_TOP - VAULT_TO[1])) / 900);
    if (td < fall) {
      const k = td / fall;
      const y = VAULT_TO[1] + 0.5 * 900 * td * td;
      const x = mix(VAULT_TO[0], HANG_X, easeOut(k));
      const P = lerpPose(ST('tuck', 2), hangP(t), ease(k));
      P.feet = P.feet.map((ft) => ({ ...ft, y: ft.y - 6 * (1 - k), x: ft.x + 4 * (1 - k) }));
      return { x, y, o: { f: 1, P, reach: [HANG_REACH(t)[0], lerpP([-4, -11], [-12, -8], Math.sin(k * Math.PI))], st }, rope: 'run', guide: HANG_REACH(t)[0], gw: 1 };
    }
    const e = td - fall;
    const bob = 10 * Math.exp(-e * 4.2) * Math.sin(e * 17);
    const P = hangP(t);
    P.lean += 0.25 * Math.exp(-e * 3) * Math.sin(e * 14 + 0.6);
    P.feet = P.feet.map((ft) => ({ ...ft, x: ft.x + 5 * Math.exp(-e * 3) * Math.sin(e * 14 + 1) }));
    return { x: HANG_X, y: ROPE_TOP + bob * (1 - span(td, fall + 1, fall + 1.4)), o: { f: 1, P, reach: HANG_REACH(t), st }, rope: 'run', guide: HANG_REACH(t)[0], gw: 1 };
  }
  // On the rope (yours), stopped for the cart, cutting, falling, landing: always at HANG_X in the stair's picture.
  // The pistol on his man: the hand up from the holster at his hip (e 0) into a locked, straight arm on him (e 1; the point is past
  // arm's length, so the elbow never bends and arm and barrel are one line), the muzzle rising from down to on him, his head dipping to
  // sight along it. P gets the head's tilt.
  function aimArm(P, f, e) {
    const sh = [P.hx + 1.8 + Math.sin(P.lean) * O.torso, P.hy - O.torso * Math.cos(P.lean) + 2];
    const bd = [f * Math.cos(aimA), Math.sin(aimA)];
    const aim = Math.atan2(bd[1], bd[0]);
    P.tilt = mix(P.tilt, Math.max(-0.25, Math.min(0.45, 0.1 + aim * 0.45)), e);
    return { hand: lerpP([3, -13], [sh[0] + bd[0] * 24, sh[1] + bd[1] * 24], e), aim: mix(1.2, aim, e) };
  }
  function onRope() {
    const st = kitOf(T.END);
    const f = Math.cos(aimA) >= 0 ? 1 : -1;
    const hf = HANG_REACH(0)[0];
    if (ph === 'rope' || ph === 'cart' || ph === 'flip') {
      // Going down with the pistol out in the near hand, on whichever of his men is nearest (Adrian, Nov 17), the far hand on the line;
      // still while the cart goes under.
      const still = ph === 'cart' || ph === 'flip';
      const P = { ...hangP(still ? 0 : clock, 0), face: 'focus' };
      // The bob: the body lags the brake (leans and the legs swing forward as it bites), and the brake hand out while the line runs.
      P.lean += bobV * 0.0022;
      P.feet = P.feet.map((ft) => ({ ...ft, x: ft.x + bob * 0.5, y: ft.y - Math.max(0, dropV) * 0.02 }));
      const a = aimArm(P, f, ease(clamp01((clock - gunAt) / 450)));
      const far = HANG_REACH(still ? 0 : clock)[0];
      return { x: HANG_X, y: ropeY + bob, o: { f, P, reach: [far, a.hand], aim: a.aim, st: { ...st, pistol: true } }, rope: 'hang', guide: far, brake: running ? [-10, -8] : [-4, -11] };
    }
    // Off the rope, facing the way he last aimed: the pistol back down into its holster, the near hand to the descender and the line
    // flipped out of it, a dip, he lets go.
    if (pt < C.GO) {
      const P = { ...hangP(0, 0), face: 'focus' };
      if (pt < C.HOLSTER) {
        const a = aimArm(P, f, 1 - ease(span(pt, 0, C.HOLSTER)));
        return { x: HANG_X, y: ropeY, o: { f, P, reach: [hf, a.hand], aim: a.aim, st: { ...st, pistol: true } }, rope: 'hang', guide: hf };
      }
      const u = ease(span(pt, C.HOLSTER, C.UNCLIP));
      const flick = bump(span(pt, C.UNCLIP - 120, C.UNCLIP + 80));
      const dip = ease(span(pt, C.UNCLIP, C.GO));
      P.feet = P.feet.map((ft) => ({ ...ft, x: ft.x - 4 * dip, y: ft.y + 3 * dip }));
      P.lean -= 0.12 * dip;
      const near = lerpP([3, -13], [6 + flick * 3, -17 - flick * 3], u);
      return { x: HANG_X, y: ropeY, o: { f, P, reach: [[hf[0], hf[1] + 3 * dip], near], st }, rope: 'hang', guide: hf, brake: pt < C.UNCLIP ? near : [-4, -11] };
    }
    // Let go: up and back into a tucked backflip, opening out for the floor.
    if (pt < C.LAND) {
      const tt = (pt - C.GO) / 1000;
      const k = tt / FLIGHT;
      const y = Math.min(FLOOR_Y, ropeY - FLIP_V * tt + 0.5 * FALL_G * tt * tt);
      const x = HANG_X - f * LAND_DX * easeOut(k);
      const spin = easeIO(span(k, 0.06, 0.82));
      const P = { ...airPose(k, Math.min(1, Math.sin(spin * Math.PI) * 1.1)), face: 'focus' };
      return { x, y, o: { f, P, rot: -TAU * spin, pivot: -22, st }, rope: 'free' };
    }
    // The landing: down hard into a three-point crouch, the far hand slapped on the floor, the near arm back, head up; held; then up.
    const x = HANG_X - f * LAND_DX;
    const P = ST('crouch', 7 * ease(span(pt, C.HOLD, C.UP)));
    const hit = Math.exp(-(pt - C.LAND) / 90);
    const P2 = { ...P, hy: P.hy + 2.5 * hit * (pt < C.HOLD ? 1 : 0), tilt: mix(-0.22, 0, ease(span(pt, C.HOLD, C.UP))), face: pt < C.HOLD ? 'grit' : 'focus' };
    const up = ease(span(pt, C.HOLD, C.UP));
    return { x, y: FLOOR_Y, o: { f, P: P2, reach: [lerpP([13, -1], [-1, -15], up), lerpP([-11, -16], [4, -15], up)], st }, rope: 'free' };
  }

  // ---------- The rope (Nov 28, second pass: a real line) ----------
  // From the throw on it's a chain of points (Verlet, 120 steps a second): the coil flies as one thing and pays the rope out behind it,
  // the line falls down the well, swings and settles; it can't go through the well's sides. From the feed on it runs through his
  // descender: taut and straight from the post to it, the rest hanging below, getting shorter as he goes down (the rope's end stays put).
  const RN = 48;
  const RLEN = ROPE_END - SW.anchor[1] + 26;
  const RSEG = RLEN / RN;
  const RDT = 1 / 120;
  const TIE = [SW.anchor[0] + 4, SW.anchor[1] + 2];
  let R = null;
  let racc = 0;
  function ropeThrow(hand) {
    const [ax, ay] = TIE;
    R = { x: [], y: [], ox: [], oy: [], free: 1, coil: { x: hand[0], y: hand[1], vx: 64, vy: -190, spin: 0 }, pin: null };
    for (let i = 0; i <= RN; i++) {
      R.x.push(ax);
      R.y.push(ay);
      R.ox.push(ax);
      R.oy.push(ay);
    }
    const out = Math.max(1, Math.round(Math.hypot(hand[0] - ax, hand[1] - ay) / RSEG));
    for (let i = 1; i <= out; i++) {
      const u = i / out;
      R.x[i] = R.ox[i] = mix(ax, hand[0], u);
      R.y[i] = R.oy[i] = mix(ay, hand[1], u) + Math.sin(u * Math.PI) * 5;
    }
    R.free = out;
  }
  // A rope already hanging still down the well (a skip, a dev start).
  function ropeHang() {
    const [ax, ay] = TIE;
    R = { x: [], y: [], ox: [], oy: [], free: RN, coil: null, pin: null };
    for (let i = 0; i <= RN; i++) {
      const x = mix(ax, HANG_X, Math.min(1, i / 3));
      const y = ay + i * RSEG * (i < 3 ? 0.8 : 1);
      R.x.push(x);
      R.y.push(y);
      R.ox.push(x);
      R.oy.push(y);
    }
  }
  // How many points sit on the taut line from the post to the descender, and what's left of the segment past it.
  const pinSplit = () => {
    const d = Math.hypot(R.pin[0] - TIE[0], R.pin[1] - TIE[1]);
    const k = Math.min(RN - 1, Math.floor(d / RSEG));
    return { d, k, rest: Math.max(0.5, (k + 1) * RSEG - d) };
  };
  function ropeStep(sec) {
    const c = R.coil;
    if (c) {
      c.vy += 900 * sec;
      c.x += c.vx * sec;
      c.y += c.vy * sec;
      c.spin += sec * 9;
      if (c.y > 0) {
        c.x = Math.max(-SW.WELL + 6, Math.min(SW.WELL - 6, c.x));
        c.vx *= 0.96;
      }
      // Paying out: the next bit of rope leaves the coil whenever the last one out is a segment behind it; that drag slows it.
      while (R.free < RN && Math.hypot(c.x - R.x[R.free], c.y - R.y[R.free]) > RSEG) {
        R.free++;
        R.x[R.free] = c.x;
        R.y[R.free] = c.y;
        R.ox[R.free] = c.x - c.vx * sec;
        R.oy[R.free] = c.y - c.vy * sec;
        c.vy *= 0.985;
      }
      if (R.free >= RN) {
        R.coil = null;
        once('paid', () => play('ropetaut'));
      } else
        for (let i = R.free + 1; i <= RN; i++) {
          R.x[i] = R.ox[i] = c.x;
          R.y[i] = R.oy[i] = c.y;
        }
    }
    const sp = R.pin ? pinSplit() : null;
    const lo = sp ? sp.k + 1 : 1;
    if (sp) {
      const dx = (R.pin[0] - TIE[0]) / sp.d;
      const dy = (R.pin[1] - TIE[1]) / sp.d;
      for (let i = 1; i <= sp.k; i++) {
        R.x[i] = R.ox[i] = TIE[0] + dx * i * RSEG;
        R.y[i] = R.oy[i] = TIE[1] + dy * i * RSEG;
      }
    }
    for (let i = lo; i <= R.free; i++) {
      const vx = (R.x[i] - R.ox[i]) * 0.992;
      const vy = (R.y[i] - R.oy[i]) * 0.992;
      R.ox[i] = R.x[i];
      R.oy[i] = R.y[i];
      R.x[i] += vx;
      R.y[i] += vy + 900 * sec * sec;
    }
    for (let it = 0; it < 6; it++) {
      for (let i = lo - 1; i < R.free; i++) {
        const fixedA = i === 0 || (sp && i <= sp.k);
        const ax = sp && i === sp.k ? R.pin[0] : R.x[i];
        const ay = sp && i === sp.k ? R.pin[1] : R.y[i];
        const rest = sp && i === sp.k ? sp.rest : RSEG;
        const dx = R.x[i + 1] - ax;
        const dy = R.y[i + 1] - ay;
        const d = Math.hypot(dx, dy) || 1e-6;
        const diff = (d - rest) / d;
        if (fixedA) {
          R.x[i + 1] -= dx * diff;
          R.y[i + 1] -= dy * diff;
        } else {
          R.x[i] += dx * diff * 0.5;
          R.y[i] += dy * diff * 0.5;
          R.x[i + 1] -= dx * diff * 0.5;
          R.y[i + 1] -= dy * diff * 0.5;
        }
      }
      // The well's sides: the line can't go into the landings or the shaft's walls.
      for (let i = lo; i <= R.free; i++) if (R.y[i] > SW.LV[0] + 2) R.x[i] = Math.max(-SW.WELL + 2, Math.min(SW.WELL - 2, R.x[i]));
    }
  }
  // Runs the rope for dt ms of the clock; pin: where his descender is while the rope runs through it, else null.
  function ropeTick(dt, pin) {
    if (!R) return;
    R.pin = pin;
    racc = Math.min(racc + dt / 1000, RDT * 30);
    while (racc >= RDT) {
      racc -= RDT;
      ropeStep(RDT);
    }
  }
  // A push on the rope at height y (the cat's paw): the nearest hanging point and its neighbours get a sideways kick.
  function ropePush(y, vx) {
    if (!R) return;
    let best = -1;
    for (let i = 1; i <= R.free; i++) if (best < 0 || Math.abs(R.y[i] - y) < Math.abs(R.y[best] - y)) best = i;
    for (let i = Math.max(1, best - 2); i <= Math.min(R.free, best + 2); i++) R.ox[i] -= vx * RDT * (1 - Math.abs(i - best) * 0.3);
  }
  // Where the hanging rope is at height y (for the cat), or null.
  function ropeXAt(y) {
    if (!R) return null;
    for (let i = 1; i <= R.free; i++) if (R.y[i] >= y) return R.x[i];
    return null;
  }
  // The line drawn with a body: a dark edge, the hemp, a lit top, and the lay of its strands as short slanted ticks along it.
  function ropeLine(g, pts) {
    if (pts.length < 2) return;
    const path = () => {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    };
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [c, w] of [[INK, 2.7], ['#7a6440', 1.9], ['#c4ad7a', 1.15]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      path();
      g.stroke();
    }
    g.save();
    g.translate(-0.35, -0.25);
    g.strokeStyle = 'rgba(255,242,206,.45)';
    g.lineWidth = 0.4;
    path();
    g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(70,50,24,.6)';
    g.lineWidth = 0.45;
    g.beginPath();
    let carry = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 0.01) continue;
      const ux = (bx - ax) / len;
      const uy = (by - ay) / len;
      for (let d = carry; d < len; d += 2.3) {
        const x = ax + ux * d;
        const y = ay + uy * d;
        g.moveTo(x - uy * 0.8 - ux * 0.5, y + ux * 0.8 - uy * 0.5);
        g.lineTo(x + uy * 0.8 + ux * 0.5, y - ux * 0.8 + uy * 0.5);
        carry = d + 2.3 - len;
      }
    }
    g.stroke();
    g.lineCap = 'butt';
    g.lineJoin = 'miter';
  }
  // A coil: neat rings of the same line, a little out of step, turning; k how much is still on it (1 all).
  function coilBundle(g, x, y, k, a = 0) {
    const n = Math.max(1, Math.ceil(4 * k));
    const r0 = 3 + 4.5 * k;
    for (let i = 0; i < n; i++) {
      const pts = [];
      const ox = Math.cos(a + i * 1.7) * 1.2;
      const oy = Math.sin(a + i * 1.7) * 0.9;
      for (let j = 0; j <= 18; j++) {
        const t = (j / 18) * TAU;
        pts.push([x + ox + Math.cos(t + a) * r0 * (1 - i * 0.05), y + oy + Math.sin(t + a) * r0 * 0.72]);
      }
      ropeLine(g, pts);
    }
  }
  // The sling round the post (Dec 1, Adrian: the red tape looked wrong): charcoal tubular nylon girth-hitched on the post, two bands
  // bowing round its front (a cylinder seen a little from above), tucked behind at its edges, the sewn bar-tack on the lower band, the
  // tail out to the carabiner's top bar and folded over it; u 0-1 as he flicks it on. Mine.
  const WEB = '#2c2d31';
  const POST_R = 2.9;
  function webbing(g, draw, w = 1.7) {
    g.lineCap = 'butt';
    for (const [c, lw] of [[INK, w + 0.9], [WEB, w]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      draw(g);
      g.stroke();
    }
    g.save();
    g.translate(-0.15, -0.45);
    g.strokeStyle = 'rgba(200,206,216,.22)';
    g.lineWidth = 0.4;
    g.beginPath();
    draw(g);
    g.stroke();
    g.restore();
    g.lineCap = 'round';
  }
  // A band round the post's front at y (left edge) to y2 (right edge), bowing down by sag in the middle.
  const band = (px, y, y2, sag) => (g) => {
    g.moveTo(px - POST_R, y);
    g.quadraticCurveTo(px, (y + y2) / 2 + sag * 2, px + POST_R, y2);
  };
  function drawSling(g, u, front) {
    const [px, py] = SW.anchor;
    if (u <= 0) return;
    const a = Math.min(1, u * 1.6);
    g.save();
    g.globalAlpha *= a;
    if (!front) {
      // The bands' backs, seen only past the post's edges as the strap turns.
      line(g, '#121215', 1.6, [[px - POST_R - 0.3, py - 1.2], [px - POST_R + 0.4, py + 1]]);
      line(g, '#121215', 1.6, [[px + POST_R + 0.3, py - 0.6], [px + POST_R - 0.4, py + 1.4]]);
    } else {
      // The girth hitch: the lower band, then the upper choking down over it and out to the tail.
      webbing(g, band(px, py + 1.4, py + 1.0, 0.5));
      webbing(g, band(px, py - 1.3, py + 0.3, 0.5));
      // The bar-tack on the lower band.
      g.fillStyle = '#b9b2a2';
      g.fillRect(px - 1.7, py + 1.1, 1.6, 0.9);
      g.fillStyle = 'rgba(0,0,0,.35)';
      for (let k = px - 1.6; k < px; k += 0.45) g.fillRect(k, py + 1.1, 0.14, 0.9);
      // The tail from the choke to the carabiner's top bar.
      webbing(g, () => {
        g.moveTo(px + POST_R - 0.4, py + 0.4);
        g.quadraticCurveTo(px + POST_R + 1, py + 0.1, CLIP_AT[0] - 0.6, CLIP_AT[1] - 2.9);
      }, 1.5);
    }
    g.restore();
  }
  // The sling's fold over the carabiner's top bar, drawn after it so the bar runs through the strap.
  function slingFold(g) {
    webbing(g, () => {
      g.moveTo(CLIP_AT[0] - 1.6, CLIP_AT[1] - 3.2);
      g.quadraticCurveTo(CLIP_AT[0] - 0.2, CLIP_AT[1] - 4.6, CLIP_AT[0] + 0.9, CLIP_AT[1] - 2.7);
    }, 1.4);
  }
  // The rope for this frame: before the throw from the knot on the post to the coil on his shoulder or in his hands; after it, the
  // simulated line (and the coil while it flies); once it runs through his descender, the post to his guide hand, the descender, the
  // brake, and the hanging rest.
  function drawRope(g, h) {
    const W = (p) => [h.x + p[0] * h.o.f, h.y + p[1]];
    if (h.rope === 'shoulder' || h.rope === 'held') {
      if (s < T.SNAP) return;
      const to = h.rope === 'held' ? W(h.held) : W([-1, -34]);
      ropeLine(g, [TIE, [TIE[0] + 1, TIE[1] + 8], [mix(TIE[0], to[0], 0.6), Math.max(TIE[1], to[1]) + 10], to]);
      coilBundle(g, ...to, 1, clock / 900);
      return;
    }
    if (!R) return;
    const pts = [TIE];
    let from = 1;
    if (R.pin) {
      // Nov 28 (Adrian: the bend at his waist looked unreal): one straight run from the post into the descender and straight on down;
      // his guide hand sits on that line, no detour through either hand.
      const sp = pinSplit();
      pts.push(R.pin);
      from = sp.k + 1;
      while (from <= R.free && R.y[from] < R.pin[1] + 2) from++;
    } else if (h.rope === 'feed' && h.grip) {
      pts.push(W(h.grip));
      from = 2;
    }
    for (let i = from; i <= R.free; i++) pts.push([R.x[i], R.y[i]]);
    ropeLine(g, pts);
    if (R.coil) coilBundle(g, R.coil.x, R.coil.y, (RN - R.free) / RN, R.coil.spin);
  }
  // A steel locking carabiner (Dec 1, mine): pear-shaped, gunmetal, the light down its spine, the gate on the right with its knurled
  // screw sleeve run down and locked.
  const CLIP_AT = [TIE[0], TIE[1] - 1];
  function carabiner(g, x, y, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(0.82, 0.82);
    g.beginPath();
    g.moveTo(-1.6, 3.4);
    g.quadraticCurveTo(-2.6, 0, -2.3, -2.2);
    g.quadraticCurveTo(-1.6, -4.2, 0.4, -4.1);
    g.quadraticCurveTo(2.6, -3.9, 2.5, -1.4);
    g.lineTo(1.4, 3.3);
    g.quadraticCurveTo(0, 4.3, -1.6, 3.4);
    g.strokeStyle = INK;
    g.lineWidth = 1.9;
    g.stroke();
    g.strokeStyle = '#6f747c';
    g.lineWidth = 0.95;
    g.stroke();
    line(g, 'rgba(225,230,236,.6)', 0.4, [[-2.1, 1.6], [-2.2, -1.8], [-1.2, -3.4]]);
    // The sleeve on the gate, its knurl.
    g.fillStyle = '#3d4046';
    g.strokeStyle = INK;
    g.lineWidth = 0.5;
    g.beginPath();
    g.rect(1.3, -0.2, 1.4, 2.4);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(210,214,220,.3)';
    for (let k = 0.1; k < 2.1; k += 0.6) g.fillRect(1.4, k, 1.2, 0.2);
    g.restore();
  }
  // The rope's end in a figure-eight on a bight, clipped in (Dec 1, mine): the bight up round the carabiner's bottom bar, then the
  // doubled rope crossing itself twice into the 8, the standing line out of its foot. One rope drawn twice side by side (ropeLine), so
  // the crossings read as rope over rope.
  function eightKnot(g, x, y) {
    const eight = (d) => [[x - 0.9 + d, y + 1.6], [x - 0.7 + d, y - 1.4], [x + 0.9 + d, y - 1.4], [x + 1.1 + d, y + 1.6], [x - 1.5 + d, y + 3.6],
      [x + 1.6 + d, y + 5.6], [x + 0.1 + d, y + 7.2], [x - 1.5 + d, y + 5.6], [x + 1.4 + d, y + 3.4]];
    ropeLine(g, eight(0.9));
    ropeLine(g, eight(0));
  }
  // flip 0-1: the right page turning over the spine (its back showing as it comes down on the left).
  function man(g, m, P, reach, now, paper = null, flip = 0) {
    g.save();
    g.translate(m.x, m.y);
    g.scale(m.f, 1);
    mafiaBody(g, { id: m.id, t: now, fedora: true, shades: m.id === 2, pose: P }, 0, 0, false, MEN_LOOK, reach, null, null);
    if (paper) {
      // The evening paper, open in both hands, up in front of his face: two pages, columns of print, the fold.
      const [px, py, h] = paper;
      const top = py - h / 2;
      const spine = px + 10;
      const print = (x0, w) => {
        g.fillStyle = 'rgba(30,24,18,.45)';
        for (let k = 0; k < Math.floor(h / 3) - 1; k++) g.fillRect(x0 + 1.2, top + 2 + k * 3, k % 4 === 0 ? w - 2.4 : (w - 2.4) * 0.6, 0.8);
      };
      ink(g, '#e6dcc6', () => g.rect(px - 1, top, 11, h), 0.9);
      print(px - 1, 11);
      const w = 11 * Math.cos(flip * Math.PI);
      if (Math.abs(w) > 0.5) {
        const lift = Math.sin(flip * Math.PI) * 1.6;
        ink(g, w < 0 ? '#cdc2aa' : '#e6dcc6', () => g.rect(Math.min(spine, spine + w), top - lift, Math.abs(w), h), 0.9);
        if (w > 0) print(spine, w);
      }
      line(g, 'rgba(0,0,0,.3)', 0.6, [[spine, top], [spine, top + h]]);
    }
    g.restore();
  }
  // A crate to sit on: its shadow, the boards, a lit top edge.
  const seat = (g, x, y) => {
    oval(g, 'rgba(0,0,0,.4)', x, y + 0.5, 11, 1.4);
    ink(g, '#4a3420', () => g.rect(x - 9, y - 11, 18, 11), 1);
    line(g, 'rgba(0,0,0,.35)', 0.6, [[x - 8, y - 5.5], [x + 8, y - 5.5]]);
    g.fillStyle = 'rgba(255,214,160,.22)';
    g.fillRect(x - 9, y - 11, 18, 0.8);
  };
  // B2's game (Nov 28, Adrian's "Living floors": the chess played out): an upturned cask for a table, the board side on, six pieces; a
  // move every 3.2 s, White then Black: the mover's hand goes out, the piece is lifted, carried a square and set down, the hand comes back.
  const MOVE_MS = 3200;
  const PIECES = [[-10, 1, 3], [-6, 1, 4], [-3, 1, 3], [3, 0, 3], [6, 0, 5], [9, 0, 3]];
  const moverOf = (m) => (m % 2 ? 3 : 0) + (Math.floor(m / 2) % 3);
  // Where piece k stands after m moves: each move takes it a square forward, the next one back (they shuffle, it's a long game).
  function pieceX(k, m) {
    let n = 0;
    for (let j = 0; j < m; j++) if (moverOf(j) === k) n++;
    return CHESS_X + PIECES[k][0] + (n % 2) * (PIECES[k][1] ? 3 : -3);
  }
  function chessState(now) {
    const m = Math.floor(now / MOVE_MS);
    const u = (now % MOVE_MS) / MOVE_MS;
    const k = moverOf(m);
    const from = pieceX(k, m);
    const to = pieceX(k, m + 1);
    const carry = ease(span(u, 0.45, 0.62));
    const reach = u < 0.25 || u > 0.8 ? 0 : u < 0.45 ? ease(span(u, 0.25, 0.45)) : u < 0.62 ? 1 : 1 - ease(span(u, 0.62, 0.8));
    return { m, k, px: u < 0.45 ? from : u < 0.62 ? mix(from, to, carry) : to, lift: Math.sin(carry * Math.PI) * 4, reach, white: m % 2 === 0 };
  }
  function drawChess(g, cs) {
    const y = SW.LV[1];
    const x0 = CHESS_X - 11;
    ink(g, '#3a2210', () => g.roundRect(x0, y - 26, 22, 26, 3), 1.2);
    for (const k of [0.25, 0.5, 0.75]) line(g, 'rgba(0,0,0,.35)', 0.6, [[x0 + 22 * k, y - 25], [x0 + 22 * k, y - 1]]);
    for (const hy of [y - 21, y - 6]) line(g, '#1e1e22', 1.6, [[x0, hy], [x0 + 22, hy]]);
    ink(g, '#2a1a0e', () => g.rect(CHESS_X - 13, y - 29, 26, 3), 0.8);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#e6dcc6' : '#1a1410';
      g.fillRect(CHESS_X - 12 + i * 3, y - 29, 3, 1);
    }
    PIECES.forEach(([, white, h], k) => {
      const x = k === cs.k ? cs.px : pieceX(k, cs.m);
      const ly = k === cs.k ? cs.lift : 0;
      ink(g, white ? '#e6dcc6' : '#141010', () => g.roundRect(x - 1, y - 29 - h - ly, 2.2, h, 0.8), 0.5);
      oval(g, white ? '#f2ead8' : '#221c18', x + 0.1, y - 29 - h - ly - 0.6, 1.2, 1);
    });
  }
  // The flip, drawn (flipT: real ms into it). White: up off his crate, both hands under the board, a stare, a dip, the heave up over his
  // head (on the throw's slow clock), arms down, a jab at Black on his line; he stays up after. Black: ducks back, hands up, as it all
  // comes over him; then sits as if nothing happened, then gathers the pieces (blackPose). The cask rocks.
  // The pieces he picks up, in the order he gets to them (left to right, all past his crate), and where each lies.
  const GATHER = [2, 0, 1, 4, 3, 5];
  const lies = (k) => toss(pieceX(k, flipM), SW.LV[1] - 29 - PIECES[k][2] / 2, PIECE_T[k][0], PIECE_T[k][1], 99, 1.1).x;
  const PICK_MS = 2600;
  // Black (f: flip ms, w: the throw's slow clock). Sat through the throw and his line; then (gatherAt) up off the crate, turned to the
  // far wall (his back to the well and the rope), down on one knee, and along the floor piece by piece: shuffle to it, reach, pick it
  // up, into his jacket pocket. Then he keeps patting the floor for one more. Poses mine.
  function blackPose(f, w, now) {
    const gt = gatherAt ? clock - gatherAt : -1;
    if (gt < 0) {
      const duck = (f < FL.FLY ? 0 : ease(clamp01(w / 220))) * (1 - ease(span(f, FL.FLY + 1700, FL.FLY + 2400)));
      const P = { ...seatP(0.08 - duck * 0.26, now + 900), face: 'calm' };
      const near = lerpP(lerpP([9, -37], [11, -45], duck), [14, -32], bump(span(f, FLIP_LINES[2][2], FLIP_LINES[2][2] + 1300)));
      return { m: BLACK, P, hands: [lerpP([7, -19], [9, -41], duck), near], picked: [] };
    }
    const kx = (i) => lies(GATHER[Math.min(i, GATHER.length - 1)]) - 15;
    if (gt < 350) {
      const u = ease(gt / 350);
      const s0 = seatP(0.08, now + 900);
      const st = stand();
      const P = { ...st, hy: mix(s0.hy, st.hy, u), lean: mix(0.08, 0.04, u), face: 'calm', feet: s0.feet.map((ft, i) => ({ ...ft, x: mix(ft.x, st.feet[i].x, u), y: mix(ft.y, 0, u) })) };
      return { m: BLACK, P, hands: [[7, -19], lerpP([9, -37], [3, -18], u)], picked: [] };
    }
    const c = gt - 900;
    const i = c < 0 ? 0 : Math.floor(c / PICK_MS);
    const u = c < 0 ? 0 : c % PICK_MS;
    const done = i >= GATHER.length;
    // Down onto the knee (from 350 to 900, stepping across to the first piece), then each piece: shuffle, reach, pick, pocket.
    const k = ease(span(gt, 350, 900));
    const x = c < 0 ? mix(BLACK.x, kx(0), ease(span(gt, 350, 900))) : done ? kx(GATHER.length - 1) : mix(kx(Math.max(0, i - 1)), kx(i), ease(span(u, 0, 600)));
    const reach = done ? 0.6 + 0.4 * Math.abs(Math.sin(gt / 520)) : bump(span(u, 600, 1500));
    const pocket = done ? 0 : bump(span(u, 1100, 2100));
    const st = stand(Math.sin(now / 1000));
    const lean = mix(0.04, 0.55, k) + 0.15 * reach - 0.25 * pocket;
    const P = { ...st, hy: mix(st.hy, -9, k), lean, face: 'calm', tilt: 0.3 * k };
    P.feet = [{ x: mix(st.feet[0].x, 7, k), y: 0, ang: 0, st: true }, { x: mix(st.feet[1].x, -9, k), y: 0, ang: 0.6 * k, st: true }];
    // Searching (done): the near hand pats along the floor ahead, back and forth.
    const floorAt = done ? [12 + Math.sin(gt / 900) * 4, -5 + Math.abs(Math.sin(gt / 260)) * 3] : [15, -5];
    let near = lerpP([4, -14], floorAt, reach);
    near = lerpP(near, [5, -21], pocket);
    const picked = GATHER.slice(0, Math.min(GATHER.length, i + (u >= 1100 ? 1 : 0)));
    return { m: { ...BLACK, x, f: 1 }, P, hands: [[6, -7], near], picked };
  }
  function drawFlip(g, now) {
    const f = flipT;
    const r = Math.max(0, f - FL.FLY);
    const w = flipWarp(r);
    const tt = w / 1000;
    const up = ease(span(f, FL.RISE, FL.GRAB));
    const grab = ease(span(f, FL.GRAB, FL.GRAB + 400));
    const dip = bump(span(f, FL.FLY - 300, FL.FLY + 60));
    const heave = f < FL.FLY ? 0 : easeOut(clamp01(w / 260));
    const down = ease(span(f, FL.FLY + 2000, FL.FLY + 2600));
    const st = stand(Math.sin(now / 1000));
    const sat = seatP(0.1, now);
    const lean = mix(0.1, 0.06, up) + 0.14 * grab * (1 - heave) - 0.16 * heave * (1 - down);
    const P = { ...st, hy: mix(sat.hy, st.hy, up) + dip * 2.5, lean, face: up > 0 ? 'focus' : 'calm' };
    P.feet = sat.feet.map((ft, i) => ({ ...ft, x: mix(ft.x, st.feet[i].x, up), y: mix(ft.y, 0, up) }));
    const say = (k, len) => bump(span(f, FLIP_LINES[k][2], FLIP_LINES[k][2] + len));
    let wN = lerpP(lerpP([7, -19], [3, -18], up), [16, -27], grab);
    let wF = lerpP(lerpP([6, -18], [1, -18], up), [14, -26], grab);
    wN = lerpP(lerpP(wN, [9, -45], heave), [3, -18], down);
    wF = lerpP(lerpP(wF, [6, -44], heave), [1, -18], down);
    wN = lerpP(wN, [19, -35], say(0, 1600));
    man(g, WHITE, P, [wF, wN], now);
    // Black: hands up and back as it comes over him, then the deadpan, his hand out on his line; then down on the floor after the pieces.
    const B = blackPose(f, w, now);
    man(g, B.m, B.P, B.hands, now);
    const picked = B.picked;
    // The cask, rocked by the heave: it tips toward Black and back, dying away, pivoting on whichever bottom corner it's on.
    const y = SW.LV[1];
    const x0 = CHESS_X - 11;
    const rock = f < FL.FLY ? 0 : 0.2 * Math.sin(tt * 13) * Math.exp(-tt * 3.5);
    g.save();
    const piv = rock > 0 ? x0 + 22 : x0;
    g.translate(piv, y);
    g.rotate(rock);
    g.translate(-piv, -y);
    ink(g, '#3a2210', () => g.roundRect(x0, y - 26, 22, 26, 3), 1.2);
    for (const k of [0.25, 0.5, 0.75]) line(g, 'rgba(0,0,0,.35)', 0.6, [[x0 + 22 * k, y - 25], [x0 + 22 * k, y - 1]]);
    for (const hy of [y - 21, y - 6]) line(g, '#1e1e22', 1.6, [[x0, hy], [x0 + 22, hy]]);
    g.restore();
    // Held in his hands up to the heave (lifted a touch on the grab), then thrown.
    const lift = f < FL.FLY ? grab * 1.5 : 0;
    const bd = toss(CHESS_X, BOARD_Y0 - lift, BOARD_T[0], BOARD_T[1], tt, 1.5);
    g.save();
    g.translate(bd.x, bd.y);
    g.rotate(bd.u * BOARD_T[2] * TAU);
    ink(g, '#2a1a0e', () => g.rect(-13, -1.5, 26, 3), 0.8);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#e6dcc6' : '#1a1410';
      g.fillRect(-12 + i * 3, -1.5, 3, 1);
    }
    g.restore();
    PIECES.forEach(([, white, h], k) => {
      const x0k = pieceX(k, flipM);
      const y0k = y - 29 - h / 2 - lift;
      let p;
      let a;
      if (picked.includes(k)) return;
      {
        const [lx, vy, turns] = PIECE_T[k];
        p = toss(x0k, y0k, lx, vy, tt, 1.1);
        a = Math.sign(turns) * (Math.abs(turns) + 0.25) * TAU * p.u;
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(a);
      ink(g, white ? '#e6dcc6' : '#141010', () => g.roundRect(-1, -h / 2, 2.2, h, 0.8), 0.5);
      oval(g, white ? '#f2ead8' : '#221c18', 0.1, -h / 2 - 0.6, 1.2, 1);
      g.restore();
    });
  }

  // B3's reader (Dec 6, Adrian picked "asleep, woken"): asleep on his crate, leant back, head back, the paper over his face, breathing
  // slow. In the flip (flipT) the shouting wakes him: a jolt, arms out, the paper flies up; he's up, catches it, head back, shouts at the
  // ceiling with it balled in his fist; sits, opens it, lies back with it over his face, asleep again. Poses mine.
  const SLEEP_FEET = [{ x: 14, y: 0, ang: 0, st: true }, { x: 10, y: 0, ang: 0, st: true }];
  const readerHead = (P) => add(add([P.hx, P.hy], rot(0, -O.torso, P.lean)), rot(1, -(O.headRy - 1.5), P.headA));
  const readerAsleep = () => flipT < FL.WAKE || flipT >= FL.SIT + 1500;
  function readerPose(now) {
    const f = readerAsleep() ? -1 : flipT;
    const seat0 = seatP(0, now);
    const breath = 0.025 * Math.sin(now / 1300);
    if (f < 0) return { P: { ...seat0, lean: -0.3 + breath, headA: -0.65, feet: SLEEP_FEET, face: 'calm' }, hands: [[6, -12], [8, -11]], paper: 'drape', face: READER.f };
    const st0 = stand(Math.sin(now / 1000));
    const j = ease(span(f, FL.WAKE, FL.WAKE + 180));
    const up = ease(span(f, FL.WAKE + 200, FL.WAKE + 650)) * (1 - ease(span(f, FL.SIT, FL.SIT + 500)));
    const look = ease(span(f, FL.WAKE + 600, FL.WAKE + 900));
    const sit = ease(span(f, FL.SIT, FL.SIT + 500));
    const open = ease(span(f, FL.SIT + 500, FL.SIT + 850));
    const lay = ease(span(f, FL.SIT + 900, FL.SIT + 1500));
    const seatFeet = f < FL.SIT ? SLEEP_FEET : seat0.feet.map((ft, i) => ({ ...ft, x: mix(ft.x, SLEEP_FEET[i].x, lay) }));
    const feet = seatFeet.map((ft, i) => ({ ...ft, x: mix(ft.x, st0.feet[i].x, up), y: mix(ft.y, 0, up) }));
    const lean = f < FL.SIT ? mix(mix(-0.3, 0.15, j), mix(0, -0.08, look), up) : mix(0.06, -0.3 + breath * lay, lay);
    const headA = f < FL.SIT ? mix(mix(-0.65, 0, j), -0.55, look) : mix(mix(-0.55, 0, sit), -0.65, lay);
    const P = { ...st0, hy: mix(seat0.hy, st0.hy, up), lean, headA, feet, face: f < FL.WAKE + 400 ? 'surprised' : 'focus' };
    // Turned to the right (where the crash came from) from when he gets up until he sits again.
    const face = f >= FL.WAKE + 200 && f < FL.SIT + 250 ? 1 : READER.f;
    // Hands: flung out, down as he stands, the near one up for the paper; the fist shaken at the ceiling on his line; to his lap as he
    // sits, up holding the paper open, back to his lap as he lies back.
    const shout = bump(span(f, FL.SHOUT - 150, FL.SHOUT + 1900));
    const shake = Math.sin(f / 45) * 1.6 * shout;
    let far = lerpP(lerpP([6, -12], [2, -34], j), [-1, -19], up);
    let near = lerpP(lerpP([8, -11], [12, -30], j), [6, -22], up);
    near = lerpP(near, [9, -38], bump(span(f, FL.CATCH - 300, FL.CATCH + 300)));
    near = lerpP(near, [6 + shake, -46 + Math.abs(shake)], shout);
    far = lerpP(lerpP(far, [6, -20], sit), [10, -31], open * (1 - lay));
    near = lerpP(lerpP(near, [8, -21], sit), [11, -29], open * (1 - lay));
    far = lerpP(far, [6, -12], lay);
    near = lerpP(near, [8, -11], lay);
    const paper = f < FL.CATCH ? 'fly' : f < FL.SIT + 500 ? 'ball' : f < FL.SIT + 1000 ? 'open' : 'drape';
    return { P, hands: [far, near], paper, face };
  }
  function drawReader(g, now) {
    const { P, hands, paper, face } = readerPose(now);
    man(g, { ...READER, f: face }, P, hands, now, paper === 'open' ? [10, -30, 24] : null, 0);
    g.save();
    g.translate(READER.x, READER.y);
    // The paper's flight is worked out in the asleep facing (it leaves his face) and lands in the hand he's turned to by then.
    g.scale(paper === 'fly' ? READER.f : face, 1);
    if (paper === 'drape') {
      // Tented over his face from the hat's brim to his chest, the fold down the middle, a few columns of print.
      const h = readerHead(P);
      g.translate(h[0], h[1]);
      g.rotate(P.headA);
      ink(g, '#e6dcc6', () => (g.moveTo(3, -13), g.lineTo(16, -7), g.lineTo(17, 9), g.lineTo(8, 15), g.lineTo(4, 6), g.closePath()), 0.9);
      line(g, 'rgba(0,0,0,.25)', 0.6, [[16, -7], [9, 14]]);
      g.fillStyle = 'rgba(30,24,18,.4)';
      for (let k = 0; k < 5; k++) g.fillRect(6 + k * 0.4, -6 + k * 3.4, 6, 0.8);
    } else if (paper === 'ball') {
      ink(g, '#e6dcc6', () => g.ellipse(hands[1][0] + 1, hands[1][1] - 1, 3.4, 2.8, 0.4, 0, TAU), 0.8);
      line(g, 'rgba(0,0,0,.3)', 0.5, [[hands[1][0] - 1, hands[1][1] - 2], [hands[1][0] + 2, hands[1][1]]]);
    } else if (paper === 'fly') {
      // Off his face, up over him fluttering, down into his reaching hand.
      const u = span(flipT, FL.WAKE, FL.CATCH);
      const s0 = add(readerHead({ ...seatP(0, now), lean: -0.3, headA: -0.65 }), [10, 0]);
      const x = mix(s0[0], 9 * face * READER.f, u) + Math.sin(u * TAU) * 5;
      const y = mix(s0[1], -38, u) - Math.sin(u * Math.PI) * 55;
      g.translate(x, y);
      g.rotate(Math.sin(u * 9) * 0.8);
      ink(g, '#e6dcc6', () => g.rect(-7.5, -5.5, 15, 11), 0.9);
      line(g, 'rgba(0,0,0,.25)', 0.6, [[0, -5.5], [0, 5.5]]);
    }
    g.restore();
  }
  // B2's rat (Nov 28): along the back of the landing by the wall, stopping to sniff and to nibble at the crate; it bolts for the end
  // wall when you come down past B2, and doesn't come back.
  const ratB2 = { x: 290, spookAt: 0 };
  function drawRatB2(g, now) {
    const y = SW.LV[1] - 4;
    let x;
    let dir;
    let moving;
    if (ratB2.spookAt) {
      x = ratB2.x + ((clock - ratB2.spookAt) / 1000) * 280;
      dir = 1;
      moving = true;
    } else {
      const c = now % 9000;
      const legs = [[0, 1500, 288, 124], [1500, 4000, 124, 124], [4000, 4600, 124, 98], [4600, 7000, 98, 98], [7000, 8400, 98, 288], [8400, 9000, 300, 300]];
      const [a, b, x0, x1] = legs.find(([a2, b2]) => c >= a2 && c < b2);
      x = mix(x0, x1, easeIO(span(c, a, b)));
      dir = x1 > x0 ? 1 : -1;
      moving = x1 !== x0;
      ratB2.x = x;
      if ((ph === 'rope' || ph === 'cart' || ph === 'flip') && ropeY > 50 && ropeY < 200 && x < 290) ratB2.spookAt = clock;
    }
    if (x > 286) return;
    g.save();
    g.beginPath();
    g.rect(SW.WELL, y - 20, SW.W - 4 - SW.WELL, 30);
    g.clip();
    g.translate(x, y);
    g.scale(dir * 0.8, 0.8);
    const leg = moving ? Math.sin(clock / 22) * 1.2 : 0;
    const sniff = moving ? 0 : Math.sin(clock / 60) * 0.5;
    oval(g, 'rgba(0,0,0,.4)', 0, 3, 7, 1.2);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-6, -1);
    g.quadraticCurveTo(-13, -4 + leg, -18, 0);
    g.stroke();
    oval(g, '#1e1a18', 0, -2, 6.5, 3.2);
    oval(g, '#24201c', 6 + sniff, -2.6, 3, 2.2);
    oval(g, '#3a302a', 4.6, -5, 1.3, 1.5);
    oval(g, '#ffe8c0', 7.5 + sniff, -3.2, 0.5, 0.5);
    line(g, '#1e1a18', 1, [[3, 0], [3 - leg, 2]]);
    line(g, '#1e1a18', 1, [[-3, 0], [-3 + leg, 2]]);
    g.restore();
  }
  function drawMen(g, t, now) {
    drawRatB2(g, now);
    // B3: the reader on a crate at the wall end, his back to the well, the paper up; a page turned every 7 s, his mug steaming by him.
    seat(g, READER.x, READER.y);
    drawReader(g, now);
    const mx = READER.x - 17;
    const my = READER.y;
    oval(g, 'rgba(0,0,0,.4)', mx, my + 0.4, 4, 0.9);
    ink(g, '#5a5c62', () => g.rect(mx - 2.4, my - 5, 4.8, 5), 0.7);
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(mx + 3, my - 2.6, 1.6, -1.4, 1.4);
    g.stroke();
    oval(g, '#2a1a10', mx, my - 4.8, 2, 0.6);
    for (let i = 0; i < 3; i++) {
      const u = (now / 1900 + i / 3) % 1;
      glow(g, '226,226,232', mx + Math.sin(now / 420 + i * 2) * 2 * u, my - 7 - u * 16, 1.6 + u * 3.5, 0.16 * (1 - u) * Math.min(1, u * 5));
    }
    // B2: the chess: White's near hand moves his pieces; Black's goes to the board for his, otherwise to his chin, or talks.
    seat(g, WHITE.x, WHITE.y);
    seat(g, BLACK.x, BLACK.y);
    if (flipT >= 0) return drawFlip(g, now);
    const cs = chessState(now);
    const wHand = cs.white && cs.reach > 0 ? lerpP([7, -19], [cs.px - WHITE.x, -31 - cs.lift], cs.reach) : [7, -19];
    man(g, WHITE, seatP(0.1 + (cs.white ? cs.reach * 0.12 : 0), now), [[6, -18], wHand], now);
    const talk = (t > LINES[1][2] && t < LINES[1][2] + 1400) || (t > LINES[3][2] && t < LINES[3][2] + 1200);
    const gest = talk ? bump(((t - LINES[1][2]) % 1400) / 1400) : 0;
    const rest = lerpP([9, -37], [14, -32], gest);
    const bHand = !cs.white && cs.reach > 0 ? lerpP(rest, [BLACK.x - cs.px, -31 - cs.lift], cs.reach) : rest;
    man(g, BLACK, seatP(0.08 + (!cs.white ? cs.reach * 0.12 : 0), now + 900), [[7, -19], bHand], now);
    drawChess(g, cs);
  }
  // B3's cat (Nov 28): sat at the well end of B3's left landing, its tail going; it bats at the hanging rope when it's in reach (the line
  // swings off its paw), and when you come down level with it, it looks up at you, ears back, tail puffed, and keeps still.
  const CAT = { x: -56, y: SW.LV[2] };
  const PAW = 30;
  const cat = { batAt: -1e9, hit: true };
  const passing = () => (ph === 'rope' || ph === 'cart' || ph === 'cut') && Math.abs(ropeY + bob - (CAT.y - 14)) < 90;
  function catStep(dt) {
    void dt;
    const rx = ropeXAt(CAT.y - 12);
    if (!passing() && rx !== null && Math.abs(rx - (CAT.x + PAW)) < 22 && clock - cat.batAt > 1900) {
      cat.batAt = clock;
      cat.hit = false;
    }
    if (!cat.hit && clock - cat.batAt > 170) {
      cat.hit = true;
      ropePush(CAT.y - 12, 60);
    }
  }
  function drawCat(g, now) {
    const { x, y } = CAT;
    const hy = ph === 'rope' || ph === 'cart' || ph === 'cut' ? ropeY + bob - 20 : y - 200;
    const look = clamp01(1 - Math.abs(hy - (y - 14)) / 150);
    const up = hy < y - 14 ? 1 : -1;
    const alarm = passing() ? 1 : 0;
    const b = clock - cat.batAt;
    const paw = b < 0 || b > 520 ? 0 : b < 170 ? ease(b / 170) : 1 - ease((b - 170) / 350);
    oval(g, 'rgba(0,0,0,.45)', x + 1, y + 0.4, 9, 1.4);
    const tw = Math.sin(now / 420) * 3 + Math.sin(now / 130) * (alarm ? 1.5 : 0.4);
    g.lineCap = 'round';
    g.strokeStyle = '#4a301a';
    g.lineWidth = alarm ? 3.2 : 2.2;
    g.beginPath();
    g.moveTo(x - 4, y - 2);
    g.quadraticCurveTo(x - 13, y - 1, x - 12 + tw * 0.3, y - 8 - tw * 0.5);
    g.stroke();
    oval(g, '#6a4a2c', x - 1, y - 5, 6, 5);
    oval(g, '#74522f', x + 2, y - 9, 4, 6);
    oval(g, '#c4a47a', x + 3.6, y - 8.5, 1.4, 3.6);
    // Tabby stripes down the haunch.
    for (const k of [-3, -0.5, 2]) line(g, 'rgba(40,24,12,.7)', 0.7, [[x - 1 + k, y - 9], [x - 2 + k, y - 4]]);
    const px = mix(x + 4, x + PAW, paw);
    const py = mix(y - 1, y - 12, paw);
    if (paw > 0.02) line(g, '#6a4a2c', 1.8, [[x + 3.5, y - 7], [px, py]]);
    else line(g, '#6a4a2c', 1.8, [[x + 3, y - 7], [x + 3.5, y - 0.6]]);
    oval(g, '#6a4a2c', paw > 0.02 ? px : x + 3.7, paw > 0.02 ? py : y - 0.6, 1.4, 1.1);
    line(g, '#6a4a2c', 1.8, [[x + 1.5, y - 7], [x + 1.8, y - 0.6]]);
    const hx = x + 4 + paw * 1.5;
    const hh = y - 15 - look * up * 1.4;
    oval(g, '#74522f', hx, hh, 3.6, 3.2);
    oval(g, '#c4a47a', hx + 2, hh + 1.4, 1.6, 1.1);
    line(g, 'rgba(40,24,12,.7)', 0.6, [[hx - 1, hh - 2.6], [hx - 0.6, hh - 1]]);
    for (const e of [-1, 1]) {
      const ex = hx + e * 2;
      g.fillStyle = '#74522f';
      g.beginPath();
      g.moveTo(ex - 1.3, hh - 1.6);
      g.lineTo(ex + 1.3, hh - 1.6);
      g.lineTo(ex + (alarm ? -1.8 : 0.2 * e), hh - 5.2 + alarm * 1.8);
      g.closePath();
      g.fill();
    }
    const ey = hh - 0.4 - look * up * 0.7;
    oval(g, '#d8b040', hx + 1.3, ey, 0.6, alarm ? 0.65 : 0.45);
    oval(g, '#d8b040', hx + 2.9, ey, 0.5, alarm ? 0.6 : 0.4);
    g.lineCap = 'butt';
  }
  // Moths at the bulbs: a flutter round each, its shadow thrown big on the wall behind.
  function drawMoths(g, now) {
    [[120, 54], [-170, 204], [-140, -96]].forEach(([bx, by], i) => {
      const x = bx + Math.sin(now / 170 + i * 2) * 8 + Math.sin(now / 47 + i) * 1.5;
      const y = by + 6 + Math.cos(now / 130 + i * 3) * 6;
      oval(g, 'rgba(0,0,0,.16)', bx + (x - bx) * 4, by + (y - by) * 4 + 4, 3.5, 2.2);
      const f = Math.abs(Math.sin(now / 22 + i));
      oval(g, 'rgba(214,200,170,.9)', x - 1, y, 1.4, 0.9 * f + 0.2);
      oval(g, 'rgba(214,200,170,.9)', x + 1, y, 1.4, 0.9 * f + 0.2);
      oval(g, '#3a3024', x, y, 0.6, 0.9);
    });
  }
  function drawLife(g, now) {
    drawMoths(g, now);
    drawCat(g, now);
  }
  // The cart and its two men, in the cellar's picture: casks on a flatbed, big spoked wheels, the handle at the back (right).
  const cartX = () => CART_FROM - (pt / 1000) * CART_V;
  // Who he's aiming at on the way down, by height: the chess on B2 (one, then the other), the reader's back on B3, then low and ready at
  // the cellar floor; under the cart, the man pushing it. Stair's picture; heads, as they move.
  function aimTarget() {
    if (ph === 'cart') return [CART_SHOT.x + SHAFT.dx + Math.min(CART_HALF, cartX() - CART_SHOT.x + PUSH_A), SHAFT.dy - 44];
    if (ropeY < 215) {
      const m = Math.floor(clock / 2300) % 2 ? BLACK : WHITE;
      return [m.x, m.y - 40 + Math.sin(clock / 700) * 1.5];
    }
    if (ropeY < 365) return [READER.x, READER.y - 38 + Math.sin(clock / 900)];
    return [HANG_X + 160, FLOOR_Y - 40];
  }
  function stepAim(dt) {
    const [tx, ty] = aimTarget();
    // From his shoulder (hips sit 13.5 over his feet on the rope, the shoulder 12 over them), so the barrel's line meets the man.
    const want = Math.atan2(ty - (ropeY - 26), tx - HANG_X);
    aimA += Math.atan2(Math.sin(want - aimA), Math.cos(want - aimA)) * Math.min(1, dt / 160);
  }
  function drawCart(g, cx, withChest = false) {
    g.save();
    oval(g, 'rgba(0,0,0,.4)', cx, -1, 40, 2);
    // Adrian, Nov 22: one cask, the strongbox on the bed beside it (the cart was too tall with two casks and the box on top).
    for (const [ox, oy] of [[-16, -36]]) {
      // A cask on its side: staves, hoops, the head's rim.
      ink(g, '#4a2c16', () => g.roundRect(cx + ox - 15, oy - 11, 30, 22, 9), 1.1);
      for (const hx of [-9, 9]) line(g, '#1e1e22', 1.6, [[cx + ox + hx, oy - 10.5], [cx + ox + hx, oy + 10.5]]);
      line(g, 'rgba(255,214,150,.2)', 0.8, [[cx + ox - 12, oy - 8], [cx + ox + 12, oy - 8]]);
    }
    ink(g, '#3a2414', () => g.rect(cx - 36, -26, 72, 6), 1.1);
    // The Boss's strongbox on the bed (Adrian, Nov 22: you see it from the rope); in the tally room the room draws its own (LR.CHEST).
    if (withChest) drawChest(g, cx + 16, -26);
    line(g, '#2a1a0e', 2.4, [[cx + 36, -24], [cx + 52, -36]]);
    line(g, '#1a1a1c', 2, [[cx + 50, -38], [cx + 54, -34]]);
    for (const wx of [cx - 22, cx + 22]) {
      ink(g, '#2a1a0e', () => g.arc(wx, -9, 9, 0, TAU), 1.2);
      const rot = -cx / 9;
      for (let k = 0; k < 3; k++) line(g, '#5a3a20', 1, [[wx + Math.cos(rot + k * 1.05) * 8, -9 + Math.sin(rot + k * 1.05) * 8], [wx - Math.cos(rot + k * 1.05) * 8, -9 - Math.sin(rot + k * 1.05) * 8]]);
      oval(g, '#1a1a1c', wx, -9, 1.6, 1.6);
    }
    g.restore();
  }
  // A man pushing (facing left, the way they go): leaning into the handle or the cask, arms out straight. The one behind the cart is
  // a touch smaller (further from us), his steps a half stride off the other's.
  function pusher(g, x, id, now, behind) {
    const d = CART_FROM - cartX();
    g.save();
    g.translate(x, 0);
    g.scale(-(behind ? 0.94 : 1), behind ? 0.94 : 1);
    mafiaBody(g, { id, t: now, fedora: true, pose: pushP(d, behind ? 0.5 : 0) }, 0, 0, false, MEN_LOOK, behind ? [[16, -30], [17, -29]] : [[17, -31], [18, -29]], null, null);
    g.restore();
  }
  function drawCartScene(g, now) {
    if (ph !== 'cart') return;
    const cx = cartX();
    pusher(g, cx + PUSH_B, 5, now, true);
    drawCart(g, cx, true);
    pusher(g, cx + PUSH_A, 3, now, false);
  }
  function drawYou(g, now) {
    if (ph === 'top' || ph === 'look') {
      footShadow(g, top.x, 0, 16, -top.y);
      topGame.draw(g, top, now);
      return;
    }
    const h = ph === 'stair' ? you(s) : onRope();
    if (!h) return;
    if (h.sling) drawSling(g, h.sling, false);
    const behind = ph === 'stair' && s < T.OVER;
    if (h.rope && behind) drawRope(g, h);
    g.save();
    if (h.alpha !== undefined) g.globalAlpha = Math.max(0, Math.min(1, h.alpha));
    hero(g, h.x, h.y, h.o, now);
    g.restore();
  }
  // Over the railings: the sling's near strand, the knot and the carabiner on the post, and the rope once he's over the rail.
  function drawOverFront(g, now) {
    if (ph === 'top' || ph === 'look') return;
    const h = ph === 'stair' ? you(s) : onRope();
    if (ph !== 'stair' || s >= T.CLIP_A) drawSling(g, ph === 'stair' ? (h?.sling ?? 1) : 1, true);
    if (h?.rope && !(ph === 'stair' && s < T.OVER)) drawRope(g, h);
    // After the rope, so the line comes out of the knot.
    if (ph !== 'stair' || s >= T.SNAP) {
      eightKnot(g, TIE[0] + 0.2, TIE[1] + 1.8);
      carabiner(g, CLIP_AT[0], CLIP_AT[1], 0.15);
      slingFold(g);
    }
    void now;
  }
  // The stair and, under it through the vault, the cellar (its own picture moved by SHAFT), then him and the stair's railings over all.
  function drawWorld(g, cam, now) {
    g.save();
    g.beginPath();
    g.rect(-1e4, SW.bottom, 2e4, 1e4);
    g.clip();
    g.translate(SHAFT.dx, SHAFT.dy);
    drawCellar(g, { ...cam, x: cam.x - SHAFT.dx, y: cam.y - SHAFT.dy }, now, (gc) => drawCartScene(gc, now), true);
    g.restore();
    // Dec 12: above the stair's picture the ceiling slab's dark carries on up (an empty band showed under the top bar), as vent.js.
    g.fillStyle = '#0c0b0a';
    g.fillRect(-SW.W - 30, SW.top - 400, SW.W * 2 + 60, 400.5);
    g.drawImage(stair.c, stair.box[0], stair.box[1], stair.box[2], stair.box[3]);
    drawStairLive(g, now);
    // The vent's grille where it fell (vent.js).
    drawGrille(g, SW.grilleX, -2);
    drawMen(g, s, now);
    drawLife(g, now);
    drawYou(g, now);
    drawHaze(g);
    g.drawImage(front.c, front.box[0], front.box[1], front.box[2], front.box[3]);
    drawOverFront(g, now);
    motes(g, now, SW.bulbs.map(([x, y]) => [x, y + 50]), cam);
    bits.draw(g);
  }
  // Dust in the light: a few specks drifting round each lamp's pool, fixed by time so a held frame holds.
  function motes(g, now, lamps, cam) {
    g.fillStyle = 'rgba(255,236,200,.5)';
    lamps.forEach(([lx, ly], j) => {
      if (Math.abs(lx - cam.x) > 700) return;
      for (let i = 0; i < 9; i++) {
        const ph2 = i * 2.39 + j * 7;
        const x = lx + Math.sin(now / 4100 + ph2) * 60 + Math.sin(now / 1700 + ph2 * 3) * 8;
        const y = ly + Math.cos(now / 5300 + ph2 * 1.7) * 50;
        const a = 0.25 + 0.25 * Math.sin(now / 900 + ph2);
        g.globalAlpha = Math.max(0, a);
        g.fillRect(x, y, 0.9, 0.9);
      }
    });
    g.globalAlpha = 1;
  }

  // The stair's camera at story time t: one shot kind per beat, never the same twice in a row.
  // lx: where he stands for the look (the rail, or where he landed in 'look').
  // c0: where the crane starts (the look after the vent starts it from the top floor's framing).
  function stairCam(t, lx = RAIL_X, c0 = { x: lx + 20, y: -30, z: 2.6 }) {
    const h = you(t);
    // His steps to the post: the top floor's own framing, so nothing jumps from the part you played.
    if (t < T.RAIL) return { c: { x: (h?.x ?? IN_X) + 50, y: SW.topY, z: SW.topZ }, tau: 500, hand: 0 };
    // At the rail after the look was already seen: over his shoulder until the tie.
    if (railAt !== T.RAIL && t < T.CLIP_A) return { c: { x: RAIL_X + 30, y: -40, z: 2.7 }, tau: 260, hand: 0.15 };
    // Over his shoulder, looking where he looks: a slow settle, no lines yet.
    if (t < T.CRANE) {
      const u = ease(span(t, T.RAIL, T.CRANE));
      return { c: { x: lx + mix(34, 20, u), y: mix(-40, -30, u), z: mix(2.7, 2.6, u) }, tau: 450, hand: 0 };
    }
    // The crane: it tilts down the well first, then tracks across to B2's chess, settling on a two-shot.
    const CHESS = [CHESS_X, 112, 2.7];
    const BOARD = [CHESS_X + 12, 116, 3.4];
    const READS = [READER.x + 14, 266, 3.1];
    if (t < T.MEN) {
      const u = span(t, T.CRANE, T.MEN);
      const ty = easeIO(u);
      const tx = easeIO(span(u, 0.2, 1));
      return { c: { x: mix(c0.x, CHESS[0], tx), y: mix(c0.y, CHESS[1], ty), z: mix(c0.z, CHESS[2], ty) }, tau: 450, hand: 0 };
    }
    // Held while they talk; one slow move in on the board between the lines, held again.
    if (t < T.PUSH) return { c: { x: CHESS[0], y: CHESS[1], z: CHESS[2] }, tau: 450, hand: 0 };
    if (t < T.REACT) {
      const u = easeIO(span(t, T.PUSH, T.PUSH + 1000));
      return { c: { x: mix(CHESS[0], BOARD[0], u), y: mix(CHESS[1], BOARD[1], u), z: mix(CHESS[2], BOARD[2], u) }, tau: 450, hand: 0 };
    }
    // A slow glide down and across the well to B3's reader, held on his paper while he turns a page.
    if (t < T.CRANE2) {
      const u = easeIO(span(t, T.REACT, T.READ));
      const arc = Math.sin(u * Math.PI) * 18;
      return { c: { x: mix(BOARD[0], READS[0], u), y: mix(BOARD[1], READS[1], u) + arc, z: mix(BOARD[2], READS[2], u) - arc * 0.02 }, tau: 450, hand: 0 };
    }
    if (t < T.CLIP_A) {
      // Then down the shaft, past the cat, into the dark it goes on down into.
      const u = easeIO(span(t, T.CRANE2, T.CLIP_A - 300));
      return { c: { x: mix(READS[0], 0, u), y: mix(READS[1], 400, u), z: mix(READS[2], 1.9, u) }, tau: 500, hand: 0 };
    }
    // The tie, fast: an insert on the sling and the snap at the post; on him for the coil and the whip; down the well after the coil;
    // a whip back up close for the feed and the tug; wider for the vault; down with him on the drop.
    if (t < T.SNAP + 250) return { c: { x: SW.anchor[0] - 4, y: SW.anchor[1] - 1, z: 4.2, roll: -0.03 }, tau: 110, hand: 0.15 };
    if (t < T.THROW + 150) return { c: { x: RAIL_X + 14, y: -32, z: 3.0 }, tau: 120, hand: 0.15 };
    if (t < T.CLIP_B) return { c: { x: -6, y: Math.min(230, (R?.coil?.y ?? 200) - 6), z: 2.2 }, tau: 120, hand: 0.25 };
    if (t < T.OVER) return { c: { x: RAIL_X + 8, y: -21, z: 3.7, roll: 0.02 }, tau: 90, hand: 0.2 };
    if (t < T.DROP) return { c: { x: -38, y: -24, z: 2.7 }, tau: 150, hand: 0.15 };
    return ropeCam(you(t).y);
  }
  // On the rope: on him, a little below him (where he's going), drifting toward whichever floor he's passing (Nov 28: the chess on B2's
  // right, the reader and the cat on B3's left), pulled back a touch.
  // Dec 1 (Adrian: zoom out on the rope): wider, him a little above the middle so the floors under him show.
  const ropeCam = (y) => ({ c: { x: -10 + 30 * bump(span(y, 50, 230)) - 30 * bump(span(y, 230, 400)), y: y + 36, z: 1.75 }, tau: 300, hand: 0 });
  // On him as the wheels are heard, a slow pull back to one wide shot that holds: they come in at its right edge, pass under him and
  // walk out of its left (Adrian: they leave, nothing fades); then back on him.
  function cartCam() {
    let c;
    let tau = 900;
    if (pt < 1300) (c = { x: HX, y: ropeY - SHAFT.dy - 34, z: 3.0 }), (tau = 200);
    else if (pt < CART_END) c = CART_SHOT;
    else (c = { x: HX, y: ropeY - SHAFT.dy - 40, z: 3.2 }), (tau = 220);
    return { c: toStair(c), tau, hand: pt < CART_END ? 0.05 : 0.15 };
  }
  // Close on him and his hands at the descender; at the let-go a pull back that rides down with the flip; low on the landing, pushed in a
  // touch on the hit; easing out to the cellar's own framing as he rises.
  function cutCam() {
    const lx = HANG_X - (Math.cos(aimA) >= 0 ? 1 : -1) * LAND_DX;
    if (pt < C.GO) return { c: { x: HANG_X, y: ropeY - 30, z: 2.6, roll: -0.02 }, tau: 300, hand: 0.1 };
    if (pt < C.LAND) return { c: { x: mix(HANG_X, lx, 0.5), y: mix(ropeY - 20, FLOOR_Y - 50, ease(span(pt, C.GO, C.LAND))), z: 2.0 }, tau: 160, hand: 0.15 };
    if (pt < C.HOLD) return { c: { x: lx, y: FLOOR_Y - 36, z: 2.5, roll: 0.015 }, tau: 120, hand: 0.1 };
    return { c: { x: HANG_X + 40, y: FLOOR_Y - 104, z: mix(1.7, 1.5, span(pt, C.HOLD, C.UP)) }, tau: 400, hand: 0.15 };
  }
  function stairSounds(t) {
    const S = [
      ['sling', T.CLIP_A + 120, () => play('cloth')],
      ['clip', T.SNAP, () => play('clip')],
      ['coil', T.LIFT, () => play('cloth')],
      ['wind', T.WIND + 150, () => play('swoosh')],
      ['throw', T.THROW - 60, () => play('whoosh')],
      ['payout', T.THROW + 80, () => play('lineout')],
      ['grab', T.CLIP_B, () => play('grab')],
      ['cinch', T.CLIP_B + 300, () => play('cinch')],
      ['tug', T.TUG + 80, () => play('ropetaut')],
      ['vault', T.OVER + 150, () => play('cloth')],
      ['drop', T.DROP, () => play('swoosh')],
      ['bite', T.DROP + Math.sqrt((2 * (ROPE_TOP - VAULT_TO[1])) / 900) * 1000, () => (play('ropetaut'), play('rappel'))],
    ];
    for (const [k, when, fn] of S) if (t >= when) once(k, fn);
    // The throw lets the coil go: the rope is simulated from here.
    if (t >= T.THROW) once('ropesim', () => {
      if (!R) ropeThrow([RAIL_X + 19, -36]);
    });
    // Dec 6 (Adrian: a rolling cart heard from the top floor): no murmur under these lines, it rumbled like the cart's wheels.
    for (const L of LINES) if (t >= L[2]) once(L[1], () => (sub = { who: L[0], text: L[1], at: clock }));
    // Footsteps on the stone as he walks.
    const h = you(t);
    if (h?.o?.walkD != null) {
      const d = h.o.walkD;
      if (Math.floor(d / 24) !== Math.floor(stepD / 24)) play('step');
      stepD = d;
    }
  }
  function breathe(x, y, f) {
    if (clock - breathAt < 3600) return;
    breathAt = clock;
    for (let i = 0; i < 2; i++) addHaze(x + f * 9, y - 41, f * (14 + i * 6), -5 - i * 3, 2.4, 0.26, 1500, '214,218,226', 9);
  }
  // From the landing on, everything is in the cellar's picture: the camera, the dust and the sparks move over to it.
  function intoCellar() {
    if (vc) Object.assign(vc, { x: vc.x - SHAFT.dx, y: vc.y - SHAFT.dy });
    for (const h of haze) Object.assign(h, { x: h.x - SHAFT.dx, y: h.y - SHAFT.dy });
    bits.clear();
  }
  // The rope he let go of, in the cellar's picture: the same simulated line, moved over.
  function cutRope(g) {
    if (!R) return;
    const pts = [];
    for (let i = 0; i <= R.free; i++) if (R.y[i] > SHAFT.dy + CE.CEIL - 80) pts.push([R.x[i] - SHAFT.dx, R.y[i] - SHAFT.dy]);
    ropeLine(g, pts);
  }

  // ================================================================ THE CELLAR
  function stepCellar(dt, scale = 1) {
    const sdt = (dt / 1000) * scale;
    // The bulbs: a pendulum each, damped; a draft keeps them barely moving.
    sway.forEach((b, i) => {
      b.v += (-b.a * 11 - b.v * 0.35 + Math.sin(clock / 2300 + i * 1.7) * 0.004) * sdt;
      b.a += b.v * sdt;
    });
    // Drips from the vault into the puddles, and their rings.
    for (const d of drips) {
      if (!d.drop && clock > d.next) d.drop = { y: d.y, vy: 0 };
      if (d.drop) {
        d.drop.vy += 900 * sdt;
        d.drop.y += d.drop.vy * sdt;
        if (d.drop.y >= -1) {
          d.drop = null;
          d.rings.push(clock);
          d.next = clock + 1900 + Math.random() * 1800;
          if (Math.abs(d.x - me.x) < 420) play('drip');
        }
      }
      d.rings = d.rings.filter((r) => clock - r < 900);
    }
  }
  function drawRat(g) {
    if (!rat.run || rat.gone) return;
    const x = CE.tun[0] + 10 - ((clock - rat.at) / 1000) * 310;
    if (x < CE.bins[0][1] - 10) {
      rat.gone = true;
      return;
    }
    const leg = Math.sin(clock / 22) * 1.2;
    oval(g, 'rgba(0,0,0,.4)', x, -1, 7, 1.2);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x + 6, -3);
    g.quadraticCurveTo(x + 13, -6 + leg, x + 18, -2);
    g.stroke();
    oval(g, '#1e1a18', x, -4, 6.5, 3.2);
    oval(g, '#24201c', x - 6, -4.6, 3, 2.2);
    oval(g, '#3a302a', x - 4.6, -7, 1.3, 1.5);
    oval(g, '#ffe8c0', x - 7.5, -5.2, 0.5, 0.5);
    line(g, '#1e1a18', 1, [[x - 3, -2], [x - 3 + leg, 0]]);
    line(g, '#1e1a18', 1, [[x + 3, -2], [x + 3 - leg, 0]]);
  }
  function drawCharges(g, n, now, solid) {
    CHARGES.slice(0, n).forEach(([x, y], i) => {
      ink(g, '#3b4128', () => g.rect(x - 6, y - 4, 6, 8), 0.8);
      g.fillStyle = '#e3d18e';
      g.fillRect(x - 6, y - 0.6, 6, 1.2);
      const lit = solid || Math.floor(now / 300 + i * 0.33) % 2 === 0;
      oval(g, lit ? '#ff3a2a' : '#4a1410', x - 3, y - 2.4, 0.9, 0.9);
      if (lit) light(g, '255,40,30', x - 3, y - 2.4, 14, 0.5);
    });
  }
  // under: drawn under the stair (its own dust and sparks are the stair's then).
  function drawCellar(g, cam, now, youDraw, under = false) {
    g.drawImage(cellar.c, cellar.box[0], cellar.box[1], cellar.box[2], cellar.box[3]);
    // The tally room past the arch, only when the camera can see it.
    const roomSeen = !under && cam.x - 480 / cam.z < LR.DIV[1] + 10;
    if (roomSeen) tallyR.drawBack(g, now, K.px);
    // His side through the hole once it's blown.
    if (blasted) drawHole(g, now);
    drawRat(g);
    if (!under) inkw.drawFloor(g, me, ph === 'play' || ph === 'clear' ? (h) => game.draw(h, me, clock, tallyR.hitAgo()) : null);
    if (cutAt && !under) cutRope(g);
    youDraw(g);
    if (roomSeen) tallyR.drawRail(g, me);
    // The light (Nov 22, Adrian: the War Room's): the maps multiplied over the rooms and everyone in them; the lamps after, untouched.
    relightCellar(g);
    if (roomSeen) tallyR.relight(g);
    CE.bulbs.forEach(([x, on0], i) => {
      const on = inkw.bulb(i, on0);
      const [bx, by] = drawHangBulb(g, x, on, sway[i].a, now, i);
      if (on) lampBeam(g, bx, by + 4, -by - 4, on === 2 ? 0.07 : 0.12, now, -sway[i].a, 1.2);
    });
    if (inkw.lit(836)) CE.candles.forEach(([x, y], i) => drawFlame(g, x, y - 4, now, i, sway[2].a * 6));
    // Drips falling, rings where they land on the floor.
    for (const d of drips) {
      if (d.drop) {
        line(g, 'rgba(200,214,230,.6)', 0.8, [[d.x, d.drop.y - 3], [d.x, d.drop.y]]);
      }
      for (const r of d.rings) {
        const u = (clock - r) / 900;
        g.strokeStyle = `rgba(220,226,236,${(0.4 * (1 - u)).toFixed(3)})`;
        g.lineWidth = 0.6;
        g.beginPath();
        g.ellipse(d.x, -1, 2 + u * 10, 0.4 + u * 1.2, 0, 0, TAU);
        g.stroke();
      }
    }
    // Light in the end wall's cracks: his side is lit.
    if (!blasted) for (let k = 0; k < 5; k++) {
      const y = -150 + k * 28;
      const tw = 0.4 + 0.6 * Math.max(0, Math.sin(now / 700 + k * 2.1));
      light(g, '255,214,120', CE.WALL + 4 + (k % 2) * 6, y, 5, 0.5 * tw);
    }
    if (!blasted) drawCharges(g, placed, now, ph === 'blast' && pt > B.WIDE + 800);
    // The yellow arrow (Adrian, Nov 30): the end wall isn't a dead end, the charges go here.
    if (ph === 'play' && !under) yellowArrow(g, CE.WALL - 14, CHARGES[2][1] - 14, now);
    if (!under) inkw.drawOver(g, me, sway);
    if (roomSeen) tallyR.drawLit(g, now, cam);
    if (blasted && bc < 1800) fireball(g, bc);
    if (ph === 'blast' && pt > B.SETTLE - 600) drawBeams(g, now, span(pt, B.SETTLE - 600, B.SETTLE + 800));
    motes(g, now, CE.bulbs.filter(([, on], i) => inkw.bulb(i, on)).map(([x]) => [x, -110]).concat(inkw.lit(836) ? [[836, -80]] : []), cam);
    if (!under) {
      bits.draw(g);
      drawHaze(g);
    }
  }
  // The floor under x at or below height y (for your shadow): the highest of FLOORS there; none over the cistern.
  function groundUnder(x, y) {
    let best = null;
    for (const [a, b, top] of FLOORS) if (x >= a && x <= b && top >= y - 2 && (best === null || top < best)) best = top;
    return best;
  }
  // You in the cellar: the game's own body while you play; the film's body for the set and the blast.
  function cellarYou(g) {
    const st = { pouch: 3 - placed, det: true, holster: true, launcherIn: true, bag: 0.2, coil: false };
    if (ph === 'set') {
      const P = { ...(pt < 300 ? crouchP(ease(pt / 300)) : pt > 2400 ? crouchP(1 - ease(span(pt, 2400, 2900))) : kneelP()), face: 'focus' };
      let near = [9, -14];
      let held = null;
      SET_AT.forEach((c, i) => {
        const p = bump(span(pt, c - 340, c + 140));
        if (p > 0) {
          near = lerpP([9, -14], CHARGE_SPOTS[i], p);
          held = pt < c ? 'charge' : null;
        }
      });
      hero(g, me.x, 0, { f: 1, P, reach: [[7, -16], near], held, st }, clock);
      return;
    }
    if (ph === 'blast') {
      const t = pt;
      if (t < B.RISE) {
        const down = ease(span(t, 0, 300));
        const detUp = ease(span(t, 200, 600));
        const press = bump(span(t, B.PRESS, B.PRESS + 260));
        const after = t > B.BOOM;
        const shield = ease(span(t, B.BOOM, B.BOOM + 200));
        const P = { ...crouchP(down), face: after ? 'grit' : 'focus', tilt: 0.25 * shield };
        const breath = Math.sin(clock / 900) * 0.4;
        const reach = after ? [lerpP([7, -18], [10, -34], shield), lerpP([10, -22], [12, -40], shield)] : [[7, -18 + breath], lerpP([8, -14], [10, -22 + breath - press * 1.2], detUp)];
        hero(g, blastX, 0, { f: 1, P, reach, held: !after && detUp > 0.2 ? 'det' : null, cover: t > B.COVER, led: Math.floor(clock / 400) % 2 === 0, st }, clock);
        return;
      }
      if (t < B.WALK) {
        const rise = ease(span(t, B.RISE, B.WALK));
        hero(g, blastX, 0, { f: 1, P: { ...(rise < 1 ? crouchP(1 - rise) : stand()), face: 'focus' }, st }, clock);
        return;
      }
      const u = span(t, B.WALK, B.WALK + walkMs);
      const x = mix(blastX, CE.WALL + 14, easeIO(u));
      hero(g, x, 0, { f: 1, walkD: x - blastX, st }, clock);
      return;
    }
    // A soft shadow under you on the floor (the War Room's footShadow), fading as you leave it.
    const base = groundUnder(me.x, me.y);
    if (base !== null) footShadow(g, me.x, base, 16, base - me.y);
    game.draw(g, me, clock, tallyR.hitAgo());
  }

  function boom() {
    blasted = true;
    play('explode');
    play('farboom');
    play('barrelboom');
    play('glass');
    play('crumble');
    K.kick(1);
    const W = CE.WALL;
    for (const c of ['#5a3a28', '#7a5238', '#3a2418']) bits.burst('chip', W + 6, -70, 16, { dir: Math.PI - 0.15, spread: 1.4, v: 620, w: 20, h: 120, s: 2.2, floor: -2, life: 9000, c, vr: 18 });
    bits.burst('chip', W + 6, -70, 18, { dir: Math.PI, spread: 1.2, v: 300, w: 20, h: 120, s: 1, floor: -2, life: 9000, c: '#8a7a64', vr: 10 });
    bits.burst('spark', W, -60, 30, { dir: Math.PI, spread: 2.2, v: 700, g: 500, life: 900 });
    // The cask by the wall goes: wine across the floor, staves.
    bits.burst('drop', 1604, -24, 60, { dir: Math.PI + 0.35, spread: 1.4, v: 480, c: '#6a0f1c', floor: -1, life: 3800 });
    bits.burst('chip', 1604, -24, 10, { dir: -Math.PI / 2 - 0.4, spread: 2, v: 420, c: '#4a2c16', s: 2, floor: -2, life: 9000, vr: 14 });
    // The cover's top rows of bottles: some glass, some wine.
    const [b0, b1] = CE.bins[1];
    bits.burst('chip', (b0 + b1) / 2, -130, 16, { dir: -Math.PI / 2 - 0.5, spread: 1.6, v: 240, w: b1 - b0, h: 30, floor: -2, life: 3000, s: 0.45, c: '#7f9690', vr: 20 });
    bits.burst('drop', (b0 + b1) / 2, -120, 26, { dir: -Math.PI / 2 - 0.7, spread: 1.6, v: 220, w: b1 - b0, h: 40, c: '#5a0c16', floor: -1, life: 3000 });
    // Dust: a rolling wall of it out of the hole, and grit off the vault the length of the room.
    for (let i = 0; i < 26; i++) addHaze(W - 10, -20 - Math.random() * 140, -120 - Math.random() * 420, (Math.random() - 0.6) * 60, 18 + Math.random() * 26, 0.34, 6500 + Math.random() * 2500, '150,132,108', 22, 0.9);
    for (let i = 0; i < 16; i++) addHaze(CE.L + 300 + Math.random() * (W - CE.L - 300), CE.SPRING - 30, 0, 18 + Math.random() * 20, 14, 0.18, 5000, '140,124,104', 14, 0.6);
    for (let i = 0; i < 36; i++) bits.add({ k: 'drop', x: CE.L + 200 + Math.random() * (W - CE.L - 200), y: CE.SPRING - 60 + Math.random() * 40, vx: 0, vy: 0, g: 500 + Math.random() * 300, life: 2600, floor: -1, c: '#8a7a64' });
    // Every bulb kicked, the nearer the harder.
    CE.bulbs.forEach(([x], i) => (sway[i].v -= 2.2 / (1 + (W - x) / 500)));
  }

  // The boom: hot light rolling out of the wall, a white core, going dull as it cools; the shockwave ring through the dust.
  function fireball(g, e) {
    const k = e < 140 ? 1 : 1 - ease(span(e, 140, 1800));
    for (let n = 0; n < 14; n++) {
      const a = Math.PI * (0.55 + ((n * 0.618) % 1) * 0.9);
      const d = easeOut(span(e, 0, 900)) * (36 + (n % 5) * 20);
      const x = CE.WALL + Math.cos(a) * d * 1.2;
      const y = -60 - ((n * 37) % 110) * 0.7 + Math.sin(a) * d * 0.4;
      light(g, n % 3 ? '255,140,50' : '255,226,160', x, y, 34 + (n % 4) * 10 + e * 0.02, 0.5 * k);
    }
    if (e < 500) light(g, '255,250,235', CE.WALL - 6, -70, 70 * (1 - e / 700), 1 - e / 500);
    const u = span(e, 0, 900);
    if (u < 1) {
      g.globalAlpha = 0.45 * (1 - u);
      g.strokeStyle = '#fff1d0';
      g.lineWidth = 5 * (1 - u) + 1;
      g.beginPath();
      g.ellipse(CE.WALL, -70, 30 + easeOut(u) * 460, (30 + easeOut(u) * 460) * 0.5, 0, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  function blastCam(t) {
    const face = { x: blastX + 9, y: -34, z: 3.6 };
    if (t < B.DET) return { c: face, tau: 200, hand: 0.1 };
    if (t < B.WIDE) return { c: { x: blastX + 11, y: -24, z: 4.6, roll: 0.05 }, tau: 90, hand: 0.15 };
    const fit = Math.max(1.15, Math.min(1.6, 900 / (CE.WALL - blastX + 260)));
    const mid = { x: (blastX + CE.WALL) / 2 + 20, y: -100, z: fit };
    if (t < B.BOOM) return { c: mid, tau: 90, hand: 0 };
    if (t < B.SETTLE) {
      const e = t - B.BOOM;
      const kick = Math.exp(-e / 420);
      return { c: { x: mid.x + Math.sin(e / 23) * kick * 9, y: mid.y + Math.cos(e / 31) * kick * 6, z: mid.z + 0.16 * kick, roll: 0.05 * kick * Math.sin(e / 90) }, tau: 30, hand: 0.4 };
    }
    // The slow push in on the hole as he walks into its light; then through it.
    const end = B.WALK + walkMs;
    if (t < end) {
      const u = ease(span(t, B.SETTLE, end));
      return { c: { x: mix(mid.x, CE.WALL - 70, u), y: mix(mid.y, -84, u), z: mix(mid.z, 1.7, u) }, tau: 200, hand: 0.25 };
    }
    const u = ease(span(t, end, end + 1200));
    return { c: { x: mix(CE.WALL - 70, CE.WALL + 24, u), y: mix(-84, -66, u), z: mix(1.7, 2.8, u) }, tau: 200, hand: 0.2 };
  }

  // Where his descender is while the rope runs through it (from the feed to the unclip), else null.
  function pinNow() {
    if (ph === 'stair' && s < T.CLIP_B + 300) return null;
    if (ph === 'cut' && pt >= C.UNCLIP) return null;
    const h = ph === 'stair' ? you(s) : onRope();
    return [h.x + 4 * h.o.f, h.y - 16];
  }

  // ================================================================ THE FRAME
  // Held inside the end wall as vent.js's last frame is (its gameCam), so the hand-off starts where the vent left off (Dec 6).
  const topCam = () => ({ c: { x: Math.max(-SW.W - 30 + 480 / SW.topZ, top.x + top.f * 50), y: SW.topY, z: SW.topZ }, tau: 420, hand: 0 });
  const onStair = () => ph === 'look' || ph === 'top' || ph === 'stair' || ph === 'rope' || ph === 'flip' || ph === 'cart' || ph === 'cut';
  function toRope() {
    ph = 'rope';
    pt = 0;
    s = T.END;
    ropeY = ROPE_TOP;
    dropV = 0;
    bob = 0;
    bobV = 0;
    if (!R || R.coil) ropeHang();
    gunAt = clock;
    aimA = 0.5;
    play('holster');
    stillAt = clock;
    black = 0;
  }
  function endFlip() {
    ph = 'rope';
    pt = 0;
    flipT = FL.END;
    stillAt = clock;
  }
  function toPlay() {
    intoCellar();
    ph = 'play';
    pt = 0;
    const f = Math.cos(aimA) >= 0 ? 1 : -1;
    Object.assign(me, { x: HX - f * LAND_DX, y: 0, vx: 0, vy: 0, f, ground: true });
  }
  if (toRoom) {
    toPlay();
    cutAt = 1;
    black = 0;
    Object.assign(me, { x: 60, f: -1 });
  }
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      if (awayFilm) {
        held = keys;
        return awayFilm.frame(g, view, q, keys, now);
      }
      const dt = last === null ? 16 : Math.min(60 * ffRate(), now - last);
      last = now;
      K.setup(g, view, q);
      if (!started) {
        if (!audioReady() && !keys) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          return 'play';
        }
        started = true;
      }
      fdt = dt;
      // Dec 6 (Adrian): Low Ride from the vent fades into the well's own (audio.js `winelook`) as the crane goes, through the top floor,
      // the tie and the rope; the cart's (`winecart`) under the two men and off the rope; the cellar as it was, silent.
      // Back to full from the vent's 45% as its own songs come in (docs/mix.md).
      setSongLevel(1, 0.7);
      setSong(ph === 'cart' || ph === 'cut' ? 'winecart' : onStair() ? 'winelook' : 'none', 0, 2.5);
      const pressed = keys & ~held;
      held = keys;
      clock += dt;
      pt += dt;
      K.decay(dt);
      if (!stair) {
        stair = bakeStair(K.px);
        front = bakeStairFront(K.px);
      }
      if (!cellar) cellar = bakeCellar(K.px);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      let cam;
      let hand = 0;
      let vig = 1;
      let grain = GRAIN;
      let flash = 0;
      let flashRgb = '255,248,232';

      if (onStair()) {
        if (readerAsleep() && vc && Math.abs(vc.x - READER.x) < 160 && Math.abs(vc.y - READER.y + 30) < 140) {
          const n = Math.floor(clock / 2900);
          if (n !== snoreN) (snoreN = n), play('snore');
        }
        // From the vent it dissolves in from the vent's last frame (client.js keepFrame), no black.
        black = from || fromTop ? 0 : Math.max(0, 1 - clock / 700);
        let sc;
        if (ph === 'top') {
          const did = topGame.step(top, dt, keys, pressed, -SW.W, RAIL_X);
          if (did & DID.LAND) play('step');
          if (did & DID.JUMP) play('cloth');
          if (did & DID.JUMP2) play('hop2');
          if (did & DID.DASH) play('dash');
          if (Math.abs(top.vx) > 20 && top.ground) {
            stepD += Math.abs(top.vx) * (dt / 1000);
            if (stepD > 30) {
              stepD = 0;
              play('step');
            }
          }
          breathe(top.x, top.y, top.f);
          // A slow glide back up from the look's last shot, then the floor's own follow.
          sc = pt < 1600 ? { ...topCam(), tau: 750 } : topCam();
          if (top.ground && RAIL_X - top.x < NEAR_RAIL && pressed & KEY.SHOOT) {
            // His steps to the post (the film's walk, from here), then the crane down the well.
            ph = 'stair';
            inX = top.x;
            inAt = T.RAIL - Math.max(300, ((RAIL_X - top.x) / 55) * 1000);
            s = inAt;
            stepD = 0;
          }
        } else if (ph === 'look') {
          // The look down the well, then a slow glide back up to him and the floor is yours.
          if (!freeze && pt >= LOOK_HOLD) s += dt;
          stairSounds(s);
          breathe(top.x, top.y, top.f);
          if (!vc) vc = { ...topCam().c, roll: 0 };
          sc = pt < LOOK_HOLD ? topCam() : stairCam(s, top.x, topCam().c);
          if (s >= LOOK_END) {
            // Back to the top floor's own clock (0, as it always was): nothing of the tie shows on the post yet.
            ph = 'top';
            pt = 0;
            s = 0;
          }
        } else if (ph === 'stair') {
          if (!freeze) s += dt;
          if (fromTop && railAt === T.RAIL && s >= T.RAIL) s = railAt = T.CLIP_A - 700;
          stairSounds(s);
          const h = you(s);
          if (h && s > 800) breathe(h.x, h.y, h.o.f);
          sc = stairCam(s);
          if (s >= T.END) toRope();
        } else if (ph === 'rope') {
          // Yours: S held lets him down slowly; let go and he hangs where he is.
          const go = !!(keys & KEY.DOWN);
          // Bounds (Nov 28, Adrian's "Living floors"): held S lets the line run in drops, the brake hand out, then it bites; let go and he
          // brakes to a stop. Each bite stretches the rope and he bobs on it.
          if (go && !moving) pulseAt = clock;
          if (go) {
            movedOnce = true;
            stillAt = clock;
          }
          const run = go && (clock - pulseAt) % 860 < 540;
          if (run && !running) {
            play('rappel');
            ropeSnd = clock;
          } else if (!run && running) {
            play('ropetaut');
            for (let i = 0; i < 3; i++) addHaze(HANG_X - 4, ropeY - 12, (i - 1) * 8, -6, 1.6, 0.22, 700, '200,190,170', 8);
          }
          running = run;
          const was = dropV;
          dropV += ((run ? 150 : 0) - dropV) * Math.min(1, dt / (run ? 130 : 55));
          ropeY = Math.min(CART_Y, ropeY + dropV * (dt / 1000));
          const acc = ((dropV - was) * 1000) / Math.max(1, dt);
          const sec = dt / 1000;
          bobV += (-bob * 190 - bobV * 8 - acc * 0.32) * sec;
          bob += bobV * sec;
          moving = go;
          breathe(HANG_X, ropeY, Math.cos(aimA) >= 0 ? 1 : -1);
          stepAim(dt);
          sc = ropeCam(ropeY);
          if (flipT < 0 && ropeY >= FLIP_Y) {
            ph = 'flip';
            pt = 0;
            flipT = 0;
            flipM = chessState(clock).m;
            if (running) play('ropetaut');
            running = moving = false;
            dropV = 0;
          } else if (ropeY >= CART_Y) {
            ph = 'cart';
            pt = 0;
            moving = false;
            play('ropetaut');
          }
        } else if (ph === 'flip') {
          bobV += (-bob * 190 - bobV * 8) * (dt / 1000);
          bob += bobV * (dt / 1000);
          flipT = pt;
          stepAim(dt);
          // The heave: the whack and a kick; the pieces raining down; the board last.
          if (pt >= FL.FLY) once('flip', () => (play('plate'), play('whoosh'), K.kick(0.3)));
          if (pt >= FL.FLY + RAIN_AT) once('rain', () => play('chessflip'));
          if (pt >= FL.FLY + BOARD_AT) once('boardland', () => (play('plate'), K.kick(0.1)));
          if (pt >= FL.KNEEL) once('kneel', () => (gatherAt = clock - (pt - FL.KNEEL)));
          if (pt >= FL.WAKE) once('snort', () => (play('snort'), play('cloth')));
          if (pt >= FL.SIT + 300) once('sit', () => play('creak'));
          if (pt >= FL.SIT + 550) once('rustle', () => play('cloth'));
          for (const L of FLIP_LINES) if (pt >= L[2]) once(L[1], () => (sub = { who: L[0], text: L[1], at: clock }));
          // On the two; pushed in on the slow motion; back out for the lines; back to you.
          const slow = pt >= FL.FLY + SLOW[0] - 100 && pt < FL.FLY + SLOW[1] + 200;
          const below = pt >= FL.DOWN && pt < FL.UP;
          sc = pt >= FL.BACK ? { ...ropeCam(ropeY), tau: 450 } : below ? { c: READ_SHOT, tau: 600, hand: 0 } : { c: slow ? FLIP_PUSH : FLIP_SHOT, tau: slow ? 350 : pt >= FL.UP ? 600 : 500, hand: 0 };
          if (pt >= FL.END) endFlip();
        } else if (ph === 'cart') {
          bobV += (-bob * 190 - bobV * 8) * (dt / 1000);
          bob += bobV * (dt / 1000);
          if (pt > 200) once('rumble', () => play('gearroll'));
          stepAim(dt);
          for (const L of CART_LINES) if (pt >= L[2]) once(L[1], () => ((sub = { who: L[0], text: L[1], at: clock }), play('murmur')));
          sc = cartCam();
          if (pt >= CART_END + 900) {
            ph = 'cut';
            pt = 0;
          }
        } else {
          // Off the rope: the pistol away, the line out of the descender, let go, the backflip, the landing, then he's yours.
          if (pt >= C.HOLSTER - 200) once('holster', () => play('holster'));
          if (pt >= C.UNCLIP) once('unclip', () => play('clip'));
          if (pt >= C.GO) once('letgo', () => ((cutAt = clock), play('swoosh')));
          if (pt >= C.LAND)
            once('land', () => {
              const lx = HANG_X - (Math.cos(aimA) >= 0 ? 1 : -1) * LAND_DX;
              play('heavyland');
              K.kick(0.7);
              for (let i = 0; i < 10; i++) addHaze(lx + (i - 4.5) * 5, FLOOR_Y - 3, (i - 4.5) * 34, -10 - Math.abs(i - 4.5) * 2, 6, 0.34, 1900, '150,140,120', 16);
            });
          sc = cutCam();
          if (pt >= C.UP) toPlay();
        }
        if (onStair()) {
          ropeTick(dt, pinNow());
          catStep(dt);
          bits.step(dt);
          stepHaze(dt);
          stepCellar(dt);
          // Inside the stair's walls, until the camera is down in the cellar.
          const hw = 480 / sc.c.z;
          if (sc.c.y < SW.bottom) sc.c.x = Math.max(-SW.W - 30 + hw, Math.min(SW.W + 30 - hw, sc.c.x));
          cam = easeCam(sc.c, sc.tau);
          hand = sc.hand;
          K.camera(g, cam, clock, hand);
          drawWorld(g, cam, clock);
          // The rope's framing through the cart and the cut, then it eases to the cellar's (Dec 6: it cut to dark on the landing).
          vig = ph === 'rope' || ph === 'flip' || ph === 'cart' || ph === 'cut' ? 0.75 : 1;
        }
      }
      if (!onStair()) {
        ropeTick(dt, null);
        stepCellar(dt, ph === 'blast' ? blastScale() : 1);
        if (ph === 'play' || ph === 'clear') {
          // The tally room (Nov 22): its fight, Seddy, the chest and the vault; it can hold you still and take J.
          const R = ph === 'play' ? tallyR.step(dt, me, game, keys, pressed) : {};
          const inkHeld = inkw.step(dt, me, ph === 'play' && !tallyR.locked());
          const keys2 = R.lock || inkHeld ? 0 : keys;
          const pressed2 = R.lock || R.used || inkHeld ? 0 : pressed;
          const turn = inkw.face();
          if (turn !== null) game.face(turn);
          const did = game.step(me, dt * (R.scale ?? 1), keys2, pressed2, ph === 'clear' ? COVER_L : LR.L + 16, CE.WALL - 22);
          if (did & DID.LAND) play('step');
          if (did & DID.JUMP) play('cloth');
          if (did & DID.JUMP2) play('hop2');
          // Adrian, Nov 28: the dash as in a fight, the game's cooldown and its sound.
          if (did & DID.DASH) play('dash');
          if (Math.abs(me.vx) > 20 && me.ground) {
            stepD += Math.abs(me.vx) * (dt / 1000);
            if (stepD > 30) {
              stepD = 0;
              play('step');
            }
          }
          breathe(me.x, me.y, me.f);
          if (ph === 'play' && !rat.run && me.x > CE.table[1] - 20) {
            rat.run = true;
            rat.at = clock;
            play('squeak');
          }
          if (ph === 'play' && me.x > CE.WALL - NEAR_WALL && me.ground && pressed2 & KEY.SHOOT) {
            ph = 'set';
            pt = 0;
            blastX = me.x;
          } else if (ph === 'clear' && me.x <= CLEAR_X && me.ground && pressed2 & KEY.SHOOT) {
            ph = 'blast';
            pt = 0;
            blastX = me.x;
            walkMs = Math.max(2200, Math.min(5200, ((CE.WALL + 14 - blastX) / 100) * 1000));
            setSong('none');
          }
          const want = { x: playCamX(me.x + me.f * 50), y: PLAY_Y, z: PLAY_Z };
          const rc = ph === 'play' ? tallyR.cam(vc ?? { ...want, roll: 0 }, dt, me) : null;
          const ic = inkw.cam(vc ?? want, { x: playCamX(990), y: PLAY_Y, z: PLAY_Z }, want, dt);
          if (rc) {
            vc = { ...rc, roll: 0 };
            cam = { ...vc };
          } else if (ic) {
            vc = { ...ic };
            cam = { ...vc };
          } else cam = easeCam(want, 420);
          vig = 0.55;
        } else if (ph === 'set') {
          // He goes the last step to the wall, kneels, and slaps them on: an insert on each, cut on the slap.
          me.x = mix(blastX, KNEEL_X, ease(span(pt, 0, 300)));
          me.f = 1;
          SET_AT.forEach((c, i) => {
            if (pt >= c) once(`set${i}`, () => ((placed = i + 1), play('magslap'), play('beep'), K.kick(0.12)));
            if (pt >= c - 420) once(`pull${i}`, () => play('velcro'));
          });
          let c;
          if (pt < 500) c = { x: mix(playCamX(blastX), CE.WALL - 10, ease(pt / 500)), y: mix(PLAY_Y, -16, ease(pt / 500)), z: mix(PLAY_Z, 3.6, ease(pt / 500)) };
          else if (pt < SET_AT[0] + 200) c = { x: CE.WALL - 8, y: CHARGES[0][1] - 2, z: 3.6 };
          else if (pt < SET_AT[1] + 200) c = { x: CE.WALL - 12, y: CHARGES[1][1], z: 4.2, roll: -0.05 };
          else if (pt < SET_AT[2] + 260) c = { x: CE.WALL - 40, y: CHARGES[2][1] - 10, z: 2.8 };
          else c = { x: playCamX(KNEEL_X - 50), y: PLAY_Y, z: PLAY_Z };
          cam = easeCam(c, pt > SET_AT[2] + 260 ? 260 : 100);
          hand = 0.2;
          vig = 0.8;
          if (pt >= SET_END) {
            ph = 'clear';
            pt = 0;
            Object.assign(me, { x: KNEEL_X, y: 0, f: -1 });
            if (away) {
              ph = 'away';
              // No cut back to you and no J (Adrian, Nov 17, third pass): his side of the wall ends on the boom (createThrough).
              awayFilm = away(() => {
                awayFilm = null;
                finish();
              });
            }
          }
        } else if (ph === 'blast') {
          const t = pt;
          BEEPS.forEach((b, i) => t >= B.WIDE + b && once(`beep${i}`, () => play(i === 5 ? 'ping' : 'beep')));
          if (t >= B.COVER) once('cover', () => play('lever'));
          if (t >= B.PRESS) once('press', () => play('detclick'));
          if (t >= B.BOOM) once('boom', boom);
          if (t >= B.SLOW) once('rain', () => (play('cratefall'), play('glass')));
          if (t >= B.SETTLE) once('settle', () => play('rumble'));
          if (t > B.WALK) {
            const u = span(t, B.WALK, B.WALK + walkMs);
            const d = (CE.WALL + 14 - blastX) * easeIO(u);
            if (Math.floor(d / 26) !== Math.floor(stepD / 26)) play('step');
            stepD = d;
          } else stepD = 0;
          if (t < B.BOOM) breathe(blastX, -10, 1);
          const sc = blastCam(t);
          cam = easeCam(sc.c, sc.tau);
          hand = sc.hand;
          const e = t - B.BOOM;
          if (e >= 0 && e < 700) {
            flash = e < 140 ? 1 : 0.35 * (1 - ease(span(e, 140, 700)));
            if (e >= 140) flashRgb = '255,184,112';
          }
          // With the other side to cut to (Area 3, Nov 17), the film hands over on the boom's white frame: you see the wall come in
          // from his side (lastcall.js createThrough).
          if (away && t >= B.BOOM + 120) {
            finish();
            return 'play';
          }
          if (t >= B.WALK + walkMs + 1200) {
            finish();
            return 'play';
          }
          black = ease(span(t, B.WALK + walkMs + 600, B.WALK + walkMs + 1200));
          vig = 1;
          grain = 0.07;
        }
        bits.step(dt * (ph === 'blast' ? blastScale() : 1));
        stepHaze(dt * (ph === 'blast' ? blastScale() : 1));
        if (blasted) bc += dt * (ph === 'blast' ? blastScale() : 1);
        K.camera(g, cam, clock, hand);
        drawCellar(g, cam, clock, cellarYou);
      }
      K.post(g, view, { black: Math.max(black, 1 - (clock - backAt) / 700), bars: 1, vig, grain, flash, flashRgb, glide: 900 });
      // What to press, at the top of the picture (out of the way of the subtitles).
      const top0 = view.t + view.h * 0.2;
      if (ph === 'top') {
        const near = RAIL_X - top.x < NEAR_RAIL;
        const items = near ? (PHONE ? [['', 'Tap to tie the rope']] : [['J', 'Tie the rope']]) : pt < 5000 ? (PHONE ? [['', 'The rail']] : [['A D', 'Move']]) : null;
        if (items) prompt(g, view, items, near ? 1 : Math.min(1, pt / 400, (5000 - pt) / 400), top0);
      } else if (ph === 'rope') {
        // Until he's moved, and again whenever he's been still a while.
        const show = !movedOnce || (!moving && clock - stillAt > 3000);
        if (show) prompt(g, view, PHONE ? [['', 'Hold down to go down']] : [['S', 'Hold to go down']], Math.min(1, pt / 400), top0);
      } else if (ph === 'play' && (tallyR.prompt(me) || tallyR.locked())) {
        const rp = tallyR.prompt(me);
        if (rp) prompt(g, view, rp, 1, top0);
      } else if (ph === 'play') {
        const near = me.x > CE.WALL - NEAR_WALL;
        const items = near ? (PHONE ? [['', 'Tap to set the charges']] : [['J', 'Set charges']]) : pt < 5000 ? (PHONE ? [['', 'The far wall']] : [['A D', 'Move'], ['Space', 'Jump']]) : null;
        if (items) prompt(g, view, items, near ? 1 : Math.min(1, pt / 400, (5000 - pt) / 400), top0);
      } else if (ph === 'clear') {
        const ok = me.x <= CLEAR_X;
        prompt(g, view, ok ? (PHONE ? [['', 'Tap to detonate']] : [['J', 'Detonate']]) : PHONE ? [['', 'Get clear']] : [['A', 'Get clear']], Math.min(1, pt / 300), top0);
      }
      if (ph === 'play' && cam) tallyR.hud(g, view, K, cam);
      if (sub) subtitle(g, view, sub.who, sub.text, clock - sub.at, readMs(sub.text));
      return 'play';
    },
    // Skip lands on the next part you play (Adrian, Nov 17): the stair onto the rope; the cart and the cut into the cellar; the set to
    // getting clear; the blast to the fight.
    skip: () => {
      if (awayFilm) return awayFilm.skip();
      if (ph === 'top') return;
      if (ph === 'look') {
        ph = 'top';
        pt = 0;
        sub = null;
        for (const L of LINES) fired.add(L[1]);
        s = 0;
        return;
      }
      if (ph === 'stair') {
        toRope();
        sub = null;
      } else if (ph === 'flip') {
        if (!gatherAt) gatherAt = clock - 900;
        for (const k of ['flip', 'rain', 'boardland', 'snort', 'sit', 'rustle', ...FLIP_LINES.map((L) => L[1])]) fired.add(k);
        sub = null;
        endFlip();
      } else if (ph === 'cart' || ph === 'cut') {
        if (!cutAt) cutAt = clock;
        sub = null;
        vc = null;
        toPlay();
      } else if (ph === 'set') {
        placed = 3;
        for (const k of ['set0', 'set1', 'set2']) fired.add(k);
        pt = SET_END;
      } else finish();
    },
    playing: () => ph === 'top' || ph === 'rope' || ph === 'play' || ph === 'clear',
    // J skips the line on screen on the stair and at the cart (Adrian, Nov 20); his side's film (awayFilm) skips its own lines.
    get skipLine() {
      if (awayFilm) return undefined;
      return (ms) => {
        if (!sub) return;
        sub.at -= ms;
        if (ph === 'stair') s = Math.min(s + ms, T.END);
        else if (ph === 'look') s = Math.min(s + ms, LOOK_END);
        else if (ph === 'cart') pt += ms;
        else if (ph === 'flip') pt = Math.min(pt + ms, FL.BACK);
      };
    },
    pad: () => ph === 'top' || ph === 'rope' || ph === 'play' || ph === 'clear',
    // For browser-tests/tally-run.mjs: where you are.
    peek: () => ({ x: me.x, y: me.y, ph, room: tallyR.debug() }),
    phase: () => (awayFilm ? 'away' : ph),
    holdMoves: () => false,
    close() {},
  };

  // The blast's own clock: stopped at the boom for a held frame, slow, then easing back to full speed.
  function blastScale() {
    const t = pt;
    if (t < B.BOOM) return 1;
    if (t < B.HOLD) return 0;
    if (t < B.SLOW) return 0.25;
    if (t < B.FULL) return mix(0.25, 1, ease(span(t, B.SLOW, B.FULL)));
    return 1;
  }
}
export const WINERY_T = T;
