// The Drop (Adrian, Nov 15): the first thing a new player sees, before "Let Him Come" (intro.js) and Area 1. The Sniper alone in an empty
// military transport at night, Harrow on the radio, a gear-up montage cut to a hip-hop beat, the red light, the ramp, the green light, a
// front flip out, the fall past the academy's castle (a bare black outline), the canopy, and a landing in the snow nobody notices. Then play.
// Adrian's: the plane moving, his face in the first second, the lighting, Harrow telling him he can drop, the red flashing light, him standing
// and kitting up, the explosives, the mission (the rifle, The Boss), "one way only, no turning back", "one-man army, no backup", the
// hip-hop gear-up music for this film only, the castle as a shadow, night, the snow landing unnoticed, the Sniper saying nothing, one clear
// full sentence per line, Harrow professional. Nov 16 (Adrian, second pass): smooth, long camera moves and few cuts, never an instant cut;
// Harrow as radio subtitles over the picture (line set A); the gear-up a real montage (hybrid: seated, then he stands on the drop), cuts on
// the beat, a pistol lying in the case a hand picks up, then third person holstering it, and it stays visible (a thigh holster); the jump
// panel by the seats with a hand pressing it, him walking to the door as it opens, a front flip out on the green. Mine, unconfirmed: every
// shot, timing, picture, colour, sound, and the montage's order.
//  1 Black. The engines come up.
//  2 Eyes: tight on his eyes in the dark. They open. A band of moonlight; the camera follows it up to its porthole and through the glass.
//  3 Flyby: outside, the transport crossing the moon over the cloud sea. "Two minutes to the drop zone." The camera closes on a porthole
//    and goes back in through it.
//  4 Reveal: through the glass, from his face back to the whole hold: sixty empty seats and one man. A bump shakes everything.
//  5 Gear-up, one shot a bar, every cut a hard cut on the downbeat (Adrian, Nov 16: cuts here, no whips, no swoosh). Seated, the build: his brother's tags; the pistol lying in the case, a hand
//    takes it; low, the magazine slapped in, the slide racked. The drop: he stands, the camera craning up with him. Then on his feet:
//    the pistol twirled and into the thigh holster (third person), three charges into the pouch, the harness yanked tight, the pack swung
//    on and buckled, then Parker's coin (Adrian, Nov 16): flicked up turning slowly, caught without a look, slapped on his other hand,
//    pocketed unread.
//  6 Quiet: the beat drops out. A still close-up. "Did you hear me?" The mask comes up.
//  7 Red light: the hold floods red on his face; the camera pans with the beacon to the jump panel. A hand comes in, flips the guard, presses.
//  8 The walk (cut on the press): he walks the hold to the door while the ramp lowers; wind, moonlight, lightning; he stops in its light,
//    going dark against the moon. "Ramp is down. Ready when you are."
//  9 Green: the lamp turns, his goggles come down. "Good hunting." He runs and front flips off the lip, the camera chasing him out.
// 10 Outside, under the tail: he comes out of the flip into a dive as the plane pulls away. One breath of silence.
// 11 The fall: the music comes back bigger; PARCADE. Through the clouds; the castle far off, black against a faint band. His head turns.
//    Nov 16 (Adrian): a long fall in three views, a credit on the right in two of them: past the academy, "PARCHROME STUDIOS"; close
//    beside him, "DIRECTED BY PARCORE"; then wide, tilting down with him as the mountain comes up, so the fall reads top to bottom.
// 12 The canopy: the altimeter, the pull, the whump. The glide down over Area 1's own night toward the slate shoulders over the clouds.
// 13 The landing, in Area 1 itself (Nov 16, Adrian: the old snowfield and the guard's hut didn't fit): the game's own art at world scale,
//    down onto the start's floor, a run out of it, the canopy settling where the road's chute lies, rig and mask off, pistol out; the music
//    ends on the touch, and the camera, bars and vignette end exactly on the game's first frame, so the fade into play doesn't move.
// Shots change by camera moves, a porthole's glass, whip pans on the beat or dissolves (`scene`, `TRANS`), never an instant cut.
// Everything is painted in a 960 x 540 frame scaled to cover the screen (like intro.js); stills are baked once while it's black at the
// start; figures, light, weather and effects are live. It runs only on the `now` it's given (cineNow); J moves a radio line on, K asks to
// skip (client.js). No canvas filter or shadowBlur; no gradient made per frame.
import { ffRate, takeSkip } from './paint.js';
import { audioReady, play, setSong } from './audio.js';
import { drawBars } from './entrance.js';
import { drawSubtitle } from './rescue.js';
import { GOLD, drawGun, wornLook } from './heroes.js';
import { KEY, PISTOL } from './sim.js';
import { O, INK, SNIPER_C, backpack, sniperBody, stand, hand, inked, angOf, limb, airPose, STRIDE, walkPose, STATES } from './sniper.js';
import { SHAKE_ROOM, bakeRoad, drawLavaBack, drawLavaFront, drawRoad, drawRoadBack, roadCamera } from './art.js';
import { drawSnowOver, range, snowBackdrop } from './snow.js';
import { TRAIN_ROAD } from './campaign.js';
import { drawTrainOver, trainState, trainDev, LAND_S } from './train.js';
import { carOf } from './trainmap.js';
import { MAFIA } from './sim.js';
import { stampHero } from './heroes.js';

const DW = 960;
const DH = 540;
// Stills are painted this far past the frame on every side, so the camera can move, shake and tilt without showing an edge.
const M = 110;
const TAU = Math.PI * 2;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const easeIn = (u) => u * u * u;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
const READ = (s) => 1100 + s.length * 65;
const PHONE = !!document.documentElement?.classList.contains('touch');
function seeded(seed) {
  let s = Math.max(1, seed % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
const vfade = (g, y0, y1, stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
};
function pts(g, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
}
function fillPts(g, color, list) {
  pts(g, list);
  g.fillStyle = color;
  g.fill();
}
function line(g, color, w, list) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
function oval(g, color, x, y, rx, ry, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU);
  g.fill();
}
// Ink-edged shape, the game's look.
function ink(g, fill, draw, w = 2) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}

// ---------- Soft light, made once and stamped ----------
const glows = new Map();
function glow(rgb, soft = false) {
  const k = rgb + soft;
  let c = glows.get(k);
  if (!c) {
    c = canvas(128, 128);
    const g = c.getContext('2d');
    const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    f.addColorStop(0, `rgba(${rgb},1)`);
    f.addColorStop(soft ? 0.5 : 0.25, `rgba(${rgb},${soft ? 0.5 : 0.35})`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, 128, 128);
    glows.set(k, c);
  }
  return c;
}
function light(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.003) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(glow(rgb), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
}
function addLight(g, rgb, x, y, r, a, ry = r) {
  g.globalCompositeOperation = 'lighter';
  light(g, rgb, x, y, r, a, ry);
  g.globalCompositeOperation = 'source-over';
}
function puff(g, rgb, x, y, r, a) {
  if (a <= 0.003) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(glow(rgb, true), x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
}
// A soft wedge of light from a point, pointing along +x, made once per colour (the beacon's beam, the moonlight slab).
const wedges = new Map();
function wedge(rgb) {
  let c = wedges.get(rgb);
  if (!c) {
    c = canvas(256, 128);
    const g = c.getContext('2d');
    const f = g.createLinearGradient(0, 0, 256, 0);
    f.addColorStop(0, `rgba(${rgb},.9)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, 64);
    g.lineTo(256, 0);
    g.lineTo(256, 128);
    g.closePath();
    g.fill();
    // Feather the sides.
    g.globalCompositeOperation = 'destination-out';
    const s = g.createLinearGradient(0, 0, 0, 128);
    s.addColorStop(0, 'rgba(0,0,0,1)');
    s.addColorStop(0.4, 'rgba(0,0,0,0)');
    s.addColorStop(0.6, 'rgba(0,0,0,0)');
    s.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 128);
    wedges.set(rgb, c);
  }
  return c;
}

// ---------- The lines (Adrian, Nov 16: set A; one clear full sentence each, Harrow professional, on the radio; the Sniper says nothing) ----------
const HARROW = 'Harrow';
// Dec 6 (Adrian): the mission is the case, not the rifle or the Boss; plain military radio; the list not yet. His picks of my drafts.
const SAY = [
  'Two minutes to the drop zone.',
  'Intel says The Boss is on that train.',
  'He is carrying a black case.',
  'Your mission is to bring back that case.',
  'First, confirm he is on the train.',
  'Whatever happens, do not open the case.',
  'Do you copy?',
  'Good hunting.',
];

// ---------- Places in the frame ----------
const FLOOR = 432;
const CEIL = 96;
const HINGE = 792;
const LAMPS = [176, 452, 708];
const PORTS = [244, 580];
const LIGHTBOX = { x: 758, y: 236 };
const BEACON = { x: 742, y: 112 };
const CASE = { x: 392, w: 104, y: 452 };
const MOON = { x: 690, y: 150, r: 56 };
// The jump panel on the wall past the case (Adrian, Nov 16: a hand presses it): its two lamps and the guarded button under them.
const PANEL = { x: 560, y: 300 };
const BUTTON = { x: PANEL.x, y: PANEL.y + 16 };
// The ramp opening's outline, and its frame.
const OPEN = [[HINGE, FLOOR + 2], [HINGE + 14, 150], [DW + M, 118], [DW + M, FLOOR + 40]];
// A point on the hero, from his units (facing right, feet at 0) to the frame.
const HERO_S = 3.1;
const hp = (x, y, ux, uy, s = HERO_S) => [x + ux * s, y + uy * s];
// Where he is: the seat (the eyes); where he stands to kit up, by the case; where he stops in the ramp's light; the jump.
const SEAT_X = 330;
const STAND_X = CASE.x - 28;
const EDGE_X = 742;
const TAKEOFF_X = 930;
// Nov 28 (Adrian: "so boring and long"): a plain walk now, not the slow stretch; units a second.
const WALK_V = 56;
// Hip heights: on the webbing, and standing. Standing lifts everything above the hips by DY, so the seated hand spots carry over.
const SEAT_HY = -12;
const DY = stand().hy - SEAT_HY;
// The pistol in this film, drawn about half the game's size so a holster for it fits his short thigh (in the case, in his hands, holstered).
const GS = 0.55;

// ---------- The timeline (ms). One table; a taken name throws (docs/cutscenes.md) ----------
// Nov 28 (Adrian: 17 of 20 players skipped it; cut A, "more entertaining and more cinematic"): ~50 s, was 80. The train hunts the sky
// with a searchlight from the first second; the lookout seen from the plane is the man the knife finds. His: the eyes, the hard-cut
// hip-hop gear-up, the front flip, a long fall with both credits, the backflips, the knife drop, no coin, Harrow's five lines as they
// were ("Ramp is down. Ready when you are." dropped). Mine, unseen: the searchlight, the ride down its beam, the kick-up, the slap on
// the panel in passing, the lightning on the train, the goggles as his answer, the slow flip under the tail, threading the beams, the
// late pull, the lookout's eyes, every number.
const BPM = 96;
const BEAT = 60000 / BPM;
const BAR = BEAT * 4;
const T = {};
const at = (k, v) => {
  if (k in T) throw new Error(`drop.js: ${k} is taken`);
  T[k] = v;
  return v;
};
// Lines: [start, end] on the film's clock.
const LINES = [];
function say(i, from) {
  LINES[i] = [from, from + READ(SAY[i])];
  return LINES[i][1];
}
// 1 The beam: a searchlight's bar slides through a porthole and across his eyes; they open on Harrow's first word.
at('EYES', 400);
say(0, 650);
at('SWEEP', 900);
at('OPEN', 1350);
// Up the beam to its porthole and out through the glass.
at('PORT1', 2700);
at('FLY', 3500);
// 2 Running dark: the beam slides under the belly; the camera rides it down to the train and back up, in through a porthole.
at('MISS', T.FLY + 700);
at('DOWN', T.FLY + 1500);
say(1, T.FLY + 1900);
at('TRAIN', T.FLY + 2500);
at('BACK', T.FLY + 4300);
at('PORT2', T.FLY + 5400);
at('HOLD', T.PORT2 + 900);
// 3 The gear-up, on his feet: [shot, beats], every change a hard cut on its downbeat (Adrian, Nov 16).
at('GEAR', T.HOLD);
const MONTAGE = [['tags', 2], ['kick', 2], ['load', 2], ['holster', 2], ['charges', 2], ['harness', 2]];
const CUTS = [];
{
  let b = 0;
  for (const [k, n] of MONTAGE) {
    CUTS.push({ k, a: T.GEAR + b * BEAT, b: T.GEAR + (b + n) * BEAT });
    b += n;
  }
}
const cutAt = (t) => CUTS.find((c) => t < c.b) ?? CUTS[CUTS.length - 1];
const cutT = (k, beat = 0) => CUTS.find((c) => c.k === k).a + beat * BEAT;
say(2, cutT('tags', 0.5));
say(3, LINES[2][1] + 200);
at('MASK', cutT('harness', 1));
// 4 The ramp: the red; he walks for the door and slaps the panel without looking as he passes; the ramp falls open; lightning shows the
// train far below; he stops at the lip; the music goes; "Did you hear me?"; the goggles down are his answer.
at('RED', CUTS[CUTS.length - 1].b);
at('WALK', T.RED + 150);
at('SLAP', T.WALK + ((PANEL.x - 8 - STAND_X) / HERO_S / WALK_V) * 1000);
at('RAMP', T.SLAP + 100);
at('EDGE', T.WALK + ((EDGE_X - STAND_X) / HERO_S / WALK_V) * 1000);
at('LIGHTNING', T.RAMP + 1500);
say(4, T.RED + 700);
say(5, LINES[4][1] + 200);
at('QUIET', LINES[5][1] + 250);
say(6, T.QUIET + 500);
at('GOGGLES', LINES[6][1] + 250);
// 5 The green, the run, the front flip; time nearly stops at the top of it, under the tail.
at('GREEN', T.GOGGLES + 650);
say(7, T.GREEN + 150);
at('DIVE', T.GREEN + 650);
at('TAKEOFF', T.DIVE + 450);
// The slow stretch, in the flip's own time: it starts SLOW_A in and lasts SLOW_LEN of the film's time at SLOW_K speed.
const SLOW_A = 0.45;
const SLOW_LEN = 900;
const SLOW_K = 0.18;
at('SLOW', T.TAKEOFF + SLOW_A * 1000);
const FLIP_EXTRA = SLOW_LEN * (1 - SLOW_K);
at('OUT', T.TAKEOFF + 330);
at('FALL', T.TAKEOFF + 1500 + FLIP_EXTRA);
// 6 The fall (Adrian: a little shorter, still long, the credits in it): the title, the academy, beside him, the beams.
at('CLOUD', T.FALL + 2300);
at('CASTLE', T.CLOUD + 500);
at('CHASE', T.CASTLE + 4300);
at('BEAMS', T.CHASE + 3800);
// 7 The late pull: the needle in the red, his hand on the handle, waiting.
at('ALTI', T.BEAMS + 4200);
at('PULL', T.ALTI + 1500);
at('CANOPY', T.PULL + 250);
// 8 The lookout's eyes: a lighter cupped in his gloves, a flap overhead snuffs it, he looks up into a black canopy across the moon.
at('LOOKUP', T.CANOPY + 1000);
// 9-10 The train (Nov 28): the canopy down onto the van (GLIDE), in close (LAND), the cut, the knife (TOUCH), three shots, the rise.
at('GLIDE', T.LOOKUP + 2100);
at('LAND', T.GLIDE + 1500);
at('CUT', T.LAND + 1150);
at('TOUCH', T.CUT + 520);
at('RISE', T.TOUCH + 2000);
at('END', T.RISE + 1700);
export const DROP_MS = T.END;
export const DROP_T = T;
// The flip's own clock, seconds since the takeoff, slowed through the stretch at its top.
function flipA(t) {
  const ms = t - T.TAKEOFF;
  const a0 = SLOW_A * 1000;
  if (ms <= a0) return ms / 1000;
  if (ms <= a0 + SLOW_LEN) return (a0 + (ms - a0) * SLOW_K) / 1000;
  return (ms - FLIP_EXTRA) / 1000;
}
// How slowed the world is right now (1 normal), for the wind and the plane in the stretch.
const slowAt = (t) => (t > T.SLOW && t < T.SLOW + SLOW_LEN ? SLOW_K + (1 - SLOW_K) * (1 - bump(span(t, T.SLOW, T.SLOW + SLOW_LEN)) ** 0.3) : 1);
// The three shots at the brazier, ms after the knife (in the hit-stop's time).
const SHOTS = [620, 860, 1100];
// The whip pans: none now (the montage cuts hard; the walk follows him).
const WHIPS = [];
const WHIP = 120;

// ---------- The stills ----------

function paintSky(g) {
  g.fillStyle = vfade(g, -M, DH + M, [[0, '#010309'], [0.45, '#07101f'], [0.72, '#0f1c35'], [0.86, '#1a2a49'], [1, '#22324f']]);
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  const r = seeded(7311);
  // A faint pale band across the stars (blue-grey, never purple).
  for (let i = 0; i < 40; i++) {
    const u = r();
    puff(g, '150,170,205', mix(-M, DW + M, u), mix(40, 260, u) + (r() - 0.5) * 70, 30 + r() * 50, 0.035);
  }
  for (let i = 0; i < 320; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = -M + r() * (DH * 0.78 + M);
    const b = r();
    g.fillStyle = `rgba(${b > 0.9 ? '255,236,200' : '220,232,255'},${(0.25 + b * 0.6).toFixed(2)})`;
    const s = b > 0.97 ? 1.8 : b > 0.8 ? 1.2 : 0.8;
    g.fillRect(x, y, s, s);
    if (b > 0.985) {
      g.fillStyle = 'rgba(220,232,255,.35)';
      g.fillRect(x - 3, y + s / 2 - 0.3, 6 + s, 0.6);
      g.fillRect(x + s / 2 - 0.3, y - 3, 0.6, 6 + s);
    }
  }
  // The moon: wide halo, a tighter one, the disc with its seas.
  light(g, '150,175,220', MOON.x, MOON.y, MOON.r * 6, 0.22);
  light(g, '210,220,240', MOON.x, MOON.y, MOON.r * 2.3, 0.4);
  const d = g.createRadialGradient(MOON.x - 14, MOON.y - 14, 4, MOON.x, MOON.y, MOON.r);
  d.addColorStop(0, '#fffaf0');
  d.addColorStop(0.75, '#efe6d2');
  d.addColorStop(1, '#d4cbb6');
  g.fillStyle = d;
  g.beginPath();
  g.arc(MOON.x, MOON.y, MOON.r, 0, TAU);
  g.fill();
  g.save();
  g.beginPath();
  g.arc(MOON.x, MOON.y, MOON.r, 0, TAU);
  g.clip();
  for (const [x, y, a, b, al] of [[-18, -12, 16, 11, 0.16], [8, -20, 10, 8, 0.12], [14, 8, 18, 13, 0.14], [-20, 18, 9, 7, 0.1], [-2, 2, 7, 6, 0.08], [26, -4, 6, 9, 0.1]]) oval(g, `rgba(120,118,112,${al})`, MOON.x + x, MOON.y + y, a, b, 0.3);
  for (const [x, y, s] of [[-30, -28, 2.6], [22, 26, 3.4], [-6, 30, 2], [34, -18, 2.2]]) {
    oval(g, 'rgba(110,108,100,.18)', MOON.x + x, MOON.y + y, s, s);
    oval(g, 'rgba(255,255,255,.25)', MOON.x + x - 0.6, MOON.y + y - 0.6, s * 0.6, s * 0.5);
  }
  g.restore();
  // Night's edge low down: not dawn, a cold faint band.
  g.globalAlpha = 0.55;
  g.fillStyle = vfade(g, 330, 450, [[0, 'rgba(70,92,128,0)'], [0.7, 'rgba(96,116,148,.5)'], [1, 'rgba(70,92,128,0)']]);
  g.fillRect(-M, 330, DW + M * 2, 120);
  g.globalAlpha = 1;
}

// The cloud sea far below, lit from above by the moon, with the range's summits standing out of it.
// A range of snowy mountains under the moon: snow.js's own, across the frame and its margin.
const mountains = (g, seed, base, peaks, rock, snow, shadow, rough = 8) => range(g, seed, -M - 30, DW + M + 30, base, peaks, rock, snow, shadow, rough);
// One row of flat painted cloud heaps (Nov 28): round lobes in three flat tones, the moon on the caps, the bellies blue. k darkens it.
function cloudHeaps(g, r, y, s, k, x0 = -M - 60, x1 = DW + M + 60) {
  const col = (rr, gg, bb) => `rgb(${Math.round(rr * k)},${Math.round(gg * k)},${Math.round(bb * k)})`;
  const lit = col(196, 210, 236);
  const body = col(112, 130, 166);
  const belly = col(52, 66, 100);
  for (let x = x0; x < x1; x += s * (0.7 + r() * 0.8)) {
    const yy = y + (r() - 0.5) * 14;
    const w = s * (0.8 + r() * 0.7);
    const lobes = [];
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) lobes.push([x + (i - (n - 1) / 2) * w * 0.42 + (r() - 0.5) * w * 0.1, yy - Math.sin((i / (n - 1)) * Math.PI) * w * 0.28, w * (0.32 + r() * 0.16)]);
    const bx0 = Math.min(...lobes.map(([lx, , lr]) => lx - lr));
    const bx1 = Math.max(...lobes.map(([lx, , lr]) => lx + lr));
    const blob = (dy) => {
      g.beginPath();
      for (const [lx, ly, lr] of lobes) {
        g.moveTo(lx + lr, ly + dy);
        g.arc(lx, ly + dy, lr, 0, TAU);
      }
      // The base spans the end lobes exactly, so its top corners meet their circles at the widest point (Dec 5: was wider, square notches).
      g.rect(bx0, yy + dy, bx1 - bx0, w * 0.9);
    };
    g.save();
    blob(0);
    g.clip();
    g.fillStyle = lit;
    g.fillRect(x - w * 1.5, yy - w, w * 3, w * 2.2);
    g.fillStyle = body;
    blob(w * 0.16);
    g.fill();
    g.fillStyle = belly;
    blob(w * 0.42);
    g.fill();
    g.restore();
  }
}
function paintSea(g) {
  const r = seeded(4411);
  // Summits first, behind the cloud tops.
  mountains(g, 61, 430, [[40, 150, 160], [130, 90, 90], [820, 190, 190], [960, 120, 120], [1040, 140, 120]], '#2b3853', '#b9c8e0', 'rgba(20,30,52,.55)', 10);
  mountains(g, 73, 432, [[300, 70, 110], [640, 60, 90]], '#24304a', '#97a8c4', 'rgba(20,30,52,.5)', 8);
  // The deck (Nov 28: flat painted heaps, was soft noise): rows back to front, far rows paler and smaller.
  for (let row = 0; row < 7; row++) cloudHeaps(g, r, 372 + row * row * 6 + row * 18, 26 + row * 18, 0.62 + row * 0.06);
  // The moon's road on the cloud tops.
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) puff(g, '170,185,215', MOON.x + (r() - 0.5) * 70, 392 + i * 13, 46 + i * 7, 0.06);
  g.globalCompositeOperation = 'source-over';
}

// The transport, side on, facing right, about 760 long, its middle at (480, 270). Dark grey-blue, the moon catching its top.
const PLANE_BODY = [[150, 222], [742, 218], [800, 220], [846, 236], [864, 268], [856, 300], [806, 318], [290, 322], [214, 312], [150, 274], [112, 236]];
function paintPlane(g) {
  const lit = '#7a879d';
  const base = '#353c48';
  const dark = '#1c2028';
  // Far tailplane, far wing tip line and far engines, darker, behind.
  fillPts(g, '#22272f', [[118, 214], [212, 220], [214, 226], [114, 224]]);
  ink(g, '#262b34', () => {
    g.roundRect(588, 196, 92, 22, 10);
  }, 2);
  // The fin.
  ink(g, '#2c323c', () => {
    pts(g, [[116, 234], [150, 222], [214, 222], [176, 90], [134, 82], [120, 94], [124, 160]]);
  }, 2.4);
  g.fillStyle = 'rgba(122,135,157,.35)';
  g.fillRect(140, 84, 4, 130);
  line(g, 'rgba(0,0,0,.35)', 1, [[150, 150], [196, 150]]);
  line(g, 'rgba(0,0,0,.35)', 1, [[140, 118], [186, 118]]);
  // The fuselage.
  ink(g, base, () => pts(g, PLANE_BODY), 2.6);
  g.save();
  pts(g, PLANE_BODY);
  g.clip();
  g.fillStyle = vfade(g, 216, 322, [[0, lit], [0.18, '#4a5262'], [0.5, base], [0.85, dark], [1, '#14171d']]);
  g.fillRect(100, 210, 780, 120);
  // Panel lines and rivets.
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  for (let x = 196; x < 820; x += 46) line(g, 'rgba(0,0,0,.3)', 1, [[x, 218], [x - 4, 322]]);
  line(g, 'rgba(0,0,0,.35)', 1, [[150, 246], [850, 246]]);
  line(g, 'rgba(0,0,0,.3)', 1, [[180, 296], [800, 298]]);
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (let x = 200; x < 800; x += 9) g.fillRect(x, 229, 1, 1);
  // The ramp's seam under the tail.
  line(g, 'rgba(0,0,0,.6)', 1.6, [[160, 284], [300, 318]]);
  line(g, 'rgba(0,0,0,.5)', 1.2, [[300, 318], [300, 282]]);
  // The crew door near the nose, its outline and a small window.
  g.strokeStyle = 'rgba(0,0,0,.55)';
  g.lineWidth = 1.2;
  g.strokeRect(700, 248, 26, 52);
  g.restore();
  // The landing-gear blister under the middle.
  ink(g, '#262b34', () => {
    g.moveTo(420, 318);
    g.quadraticCurveTo(430, 338, 470, 340);
    g.lineTo(600, 340);
    g.quadraticCurveTo(630, 338, 640, 318);
  }, 2);
  // The wing at its root, seen end on: an airfoil standing on the top.
  ink(g, '#3d4452', () => {
    g.moveTo(410, 222);
    g.quadraticCurveTo(470, 200, 560, 198);
    g.quadraticCurveTo(586, 200, 588, 210);
    g.quadraticCurveTo(580, 222, 556, 224);
    g.closePath();
  }, 2.2);
  fillPts(g, 'rgba(160,175,200,.4)', [[430, 214], [500, 202], [560, 201], [580, 205], [520, 206]]);
  // The near engines: nacelles under the wing, exhaust behind, a dark spinner in front.
  for (const [x, y, k] of [[600, 226, 0.85], [560, 238, 1]]) {
    ink(g, '#262b34', () => pts(g, [[x - 30, y - 10], [x + 4, y - 10], [x - 4, 204], [x - 34, 206]]), 1.6);
    ink(g, k === 1 ? '#3b4250' : '#30363f', () => {
      g.moveTo(x - 60, y + 4);
      g.quadraticCurveTo(x - 40, y - 14, x + 10, y - 13);
      g.lineTo(x + 34, y - 10);
      g.quadraticCurveTo(x + 44, y, x + 34, y + 10);
      g.lineTo(x - 8, y + 14);
      g.quadraticCurveTo(x - 46, y + 18, x - 60, y + 4);
    }, 2);
    fillPts(g, 'rgba(150,165,190,.35)', [[x - 40, y - 6], [x + 10, y - 11], [x + 30, y - 9], [x - 4, y - 6]]);
    oval(g, '#14171c', x - 54, y + 6, 6, 4);
    ink(g, '#1c2027', () => g.ellipse(x + 42, y, 6, 8, 0, 0, TAU), 1.6);
  }
  // The cockpit glass.
  ink(g, '#0e1420', () => pts(g, [[790, 238], [832, 236], [850, 254], [800, 258]]), 1.6);
  line(g, 'rgba(0,0,0,.8)', 1.6, [[816, 237], [820, 257]]);
  fillPts(g, 'rgba(160,190,230,.25)', [[794, 240], [812, 239], [804, 246]]);
  // Portholes down the side.
  for (let x = 330; x < 690; x += 42) {
    oval(g, INK, x, 262, 5.2, 5.2);
    oval(g, '#0b0f17', x, 262, 3.8, 3.8);
  }
  // Antennas and the wire to the fin.
  line(g, 'rgba(10,12,16,.9)', 1, [[176, 92], [600, 214]]);
  line(g, INK, 2, [[360, 219], [356, 204]]);
  line(g, INK, 2, [[720, 322], [716, 336]]);
  // Nov 18 (Adrian: the shader look in the film too): the moon is ahead and above, so the tail and belly fall into night (`source-atop`,
  // only on the plane), the hold's lamps glow faint in the portholes. Mine.
  g.save();
  g.globalCompositeOperation = 'source-atop';
  const f = g.createLinearGradient(110, 0, 870, 0);
  f.addColorStop(0, 'rgba(6,9,20,.5)');
  f.addColorStop(0.6, 'rgba(6,9,20,.18)');
  f.addColorStop(1, 'rgba(6,9,20,.05)');
  g.fillStyle = f;
  g.fillRect(100, 70, 780, 280);
  g.fillStyle = vfade(g, 250, 345, [[0, 'rgba(6,9,20,0)'], [1, 'rgba(6,9,20,.45)']]);
  g.fillRect(100, 250, 780, 100);
  g.restore();
  for (let x = 330; x < 690; x += 42) {
    oval(g, '#8ea6cf', x, 262, 3.2, 3.2);
    oval(g, 'rgba(230,240,255,.8)', x - 1, 261, 1.2, 1);
    addLight(g, '150,175,220', x, 262, 12, 0.35);
  }
  // Nov 28 (Adrian's "triple A" brief): backlit by the moon above and ahead, so every top edge catches a cold rim: the hull's spine,
  // the fin's leading edge, the wing's top, each nacelle; and a soft sheen down the upper third of the hull. Each rim is the shape's own
  // outline nudged down and clipped to the shape, so only its top edge shows.
  const rim = (shape, w, a, dy = 1.6) => {
    g.save();
    shape();
    g.clip();
    g.translate(0.6, dy);
    shape();
    g.strokeStyle = `rgba(214,226,250,${a})`;
    g.lineWidth = w;
    g.stroke();
    g.restore();
  };
  g.save();
  pts(g, PLANE_BODY);
  g.clip();
  g.fillStyle = vfade(g, 218, 300, [[0, 'rgba(170,190,225,.22)'], [0.3, 'rgba(170,190,225,.06)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(100, 210, 780, 100);
  g.restore();
  rim(() => pts(g, PLANE_BODY), 2.6, 0.75);
  rim(() => pts(g, [[116, 234], [150, 222], [214, 222], [176, 90], [134, 82], [120, 94], [124, 160]]), 2.4, 0.6, 1.2);
  rim(() => {
    g.beginPath();
    g.moveTo(410, 222);
    g.quadraticCurveTo(470, 200, 560, 198);
    g.quadraticCurveTo(586, 200, 588, 210);
    g.quadraticCurveTo(580, 222, 556, 224);
    g.closePath();
  }, 2.2, 0.8);
  for (const [x, y] of [[600, 226], [560, 238]]) {
    rim(() => {
      g.beginPath();
      g.moveTo(x - 60, y + 4);
      g.quadraticCurveTo(x - 40, y - 14, x + 10, y - 13);
      g.lineTo(x + 34, y - 10);
      g.quadraticCurveTo(x + 44, y, x + 34, y + 10);
      g.lineTo(x - 8, y + 14);
      g.quadraticCurveTo(x - 46, y + 18, x - 60, y + 4);
    }, 1.8, 0.6);
  }
}

// The hold, side on (Nov 28, rebuilt for Adrian's "triple A" brief): the hull's inside curving overhead toward you, ribs carried round
// it, padded insulation blankets between the frames (pillows, stitched, lit from above), the troop seats in depth (webbing backs with the
// wall showing through, sagging pans seen from a little above, tube frames), the floor's tread plate and cargo rollers, the aft frame.
// Painted mid-toned; the light map (holdMap) does the dark. Mine, unseen: every shape and colour.
const HOLD_VX = 480;
const RIB_XS = [];
for (let x = -60; x < HINGE; x += 112) RIB_XS.push(x);
// Where a rib leaves the top of the frame, carried round the roof toward you.
const ribTop = (x) => HOLD_VX + (x - HOLD_VX) * 1.55;
function paintHold(g) {
  const r = seeded(9021);
  const R = HINGE + 14;
  g.fillStyle = '#121418';
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  // ---- The roof: insulation bays between the ribs, converging overhead ----
  for (let i = -1; i < RIB_XS.length; i++) {
    const x0 = i < 0 ? -M - 200 : RIB_XS[i];
    const x1 = i + 1 < RIB_XS.length ? RIB_XS[i + 1] : R;
    const quad = [[x0, CEIL], [x1, CEIL], [ribTop(x1), -M], [ribTop(x0), -M]];
    g.save();
    pts(g, quad);
    g.clip();
    g.fillStyle = vfade(g, -M, CEIL, [[0, '#15170f'], [0.55, '#2a2e22'], [1, '#3a3f30']]);
    g.fillRect(-M - 400, -M, DW + M * 2 + 800, CEIL + M);
    // The blanket's quilt rows running round the roof, each one a soft bulge.
    for (const k of [0.18, 0.42, 0.7]) {
      const y = mix(CEIL, -M, k);
      const xa = mix(x0, ribTop(x0), k);
      const xb = mix(x1, ribTop(x1), k);
      line(g, 'rgba(0,0,0,.4)', 1.4, [[xa, y], [xb, y]]);
      line(g, 'rgba(255,255,230,.06)', 1, [[xa, y + 2], [xb, y + 2]]);
    }
    g.restore();
  }
  // ---- The far wall: padded blankets in bays between the frames, four pillows high ----
  const ROWS = [CEIL, 150, 206, 262, 318, 342];
  for (let i = -1; i < RIB_XS.length; i++) {
    const x0 = (i < 0 ? -M - 60 : RIB_XS[i]) + 8;
    const x1 = (i + 1 < RIB_XS.length ? RIB_XS[i + 1] : R) - 8;
    for (let j = 0; j < ROWS.length - 1; j++) {
      const y0 = ROWS[j] + 3;
      const y1 = ROWS[j + 1] - 2;
      const tone = 0.92 + r() * 0.16;
      const c = (hex, k) => {
        const v = parseInt(hex.slice(1), 16);
        return `rgb(${Math.min(255, ((v >> 16) & 255) * k) | 0},${Math.min(255, ((v >> 8) & 255) * k) | 0},${Math.min(255, (v & 255) * k) | 0})`;
      };
      g.fillStyle = vfade(g, y0, y1, [[0, c('#5d6450', tone)], [0.35, c('#4c5242', tone)], [0.8, c('#3a3f33', tone)], [1, c('#2a2e25', tone)]]);
      g.beginPath();
      g.roundRect(x0, y0, x1 - x0, y1 - y0, 7);
      g.fill();
      // Stitched seams down each pillow, and the tufts where they're tied.
      const n = Math.max(2, Math.round((x1 - x0) / 34));
      for (let k = 1; k < n; k++) {
        const x = mix(x0, x1, k / n);
        line(g, 'rgba(0,0,0,.28)', 1.2, [[x, y0 + 4], [x + 1, y1 - 4]]);
        line(g, 'rgba(255,255,235,.07)', 0.8, [[x - 1.5, y0 + 5], [x - 0.5, y1 - 5]]);
        oval(g, 'rgba(0,0,0,.35)', x, (y0 + y1) / 2, 1.6, 1.2);
      }
      // The pillow's lit top lip and its shadowed belly.
      g.fillStyle = 'rgba(255,255,235,.08)';
      g.fillRect(x0 + 6, y0 + 1, x1 - x0 - 12, 1.5);
      g.fillStyle = 'rgba(0,0,0,.18)';
      g.fillRect(x0 + 4, y1 - 3, x1 - x0 - 8, 3);
    }
  }
  // Stringers: steel hat sections along the wall, each throwing a shadow down onto the blanket.
  for (const y of ROWS.slice(1, -1)) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(-M, y + 4, R + M, 5);
    g.fillStyle = '#41474e';
    g.fillRect(-M, y - 1, R + M, 5);
    g.fillStyle = 'rgba(255,255,255,.16)';
    g.fillRect(-M, y - 1, R + M, 1);
  }
  // Wiring looms along the wall, sagging between ties.
  for (const [y, c] of [[176, '#1a1a1a'], [181, '#4a2620'], [186, '#3a3a22']]) {
    g.strokeStyle = c;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-M, y);
    for (let x = -M; x < HINGE; x += 60) g.quadraticCurveTo(x + 30, y + 5, x + 60, y);
    g.stroke();
  }
  for (let x = -M + 30; x < HINGE; x += 60) {
    g.fillStyle = '#111';
    g.fillRect(x - 1, 172, 3, 18);
  }
  // ---- The frames: a channel with a lit flange, carried round into the roof; a shadow on the blanket beside each ----
  for (const x of RIB_XS) {
    const rib = [[x - 8, FLOOR], [x - 8, CEIL], [ribTop(x) - 13, -M], [ribTop(x) + 13, -M], [x + 8, CEIL], [x + 8, FLOOR]];
    g.fillStyle = 'rgba(0,0,0,.32)';
    g.fillRect(x + 8, CEIL, 12, FLOOR - CEIL);
    fillPts(g, 'rgba(0,0,0,.3)', [[x + 8, CEIL], [ribTop(x) + 13, -M], [ribTop(x) + 30, -M], [x + 20, CEIL]]);
    fillPts(g, '#3e444c', rib);
    g.fillStyle = vfade(g, -M, CEIL, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    pts(g, rib);
    g.fill();
    line(g, 'rgba(255,255,255,.18)', 2, [[x - 7, FLOOR], [x - 7, CEIL], [ribTop(x) - 12, -M]]);
    line(g, 'rgba(0,0,0,.5)', 2, [[x + 7, FLOOR], [x + 7, CEIL], [ribTop(x) + 12, -M]]);
    for (const y of [130, 236, 292]) {
      oval(g, '#1c1f23', x, y, 4.5, 9);
      oval(g, 'rgba(255,255,255,.1)', x - 1, y - 3, 2, 4);
    }
    g.fillStyle = 'rgba(255,255,255,.3)';
    for (let y = CEIL; y < FLOOR; y += 12) g.fillRect(x - 5, y, 1.2, 1.2);
    g.fillStyle = 'rgba(205,190,140,.5)';
    g.font = '700 8px Sora, system-ui, sans-serif';
    g.fillText(`F${String(Math.round((x + 200) / 112) * 3).padStart(2, '0')}`, x - 7, 332);
  }
  // ---- Portholes, with the moonlit clouds outside ----
  for (const x of PORTS) {
    const y = 190;
    oval(g, 'rgba(0,0,0,.4)', x + 4, y + 5, 25, 25);
    oval(g, '#545b65', x, y, 21, 21);
    oval(g, '#2f343b', x + 1.5, y + 1.5, 16.5, 16.5);
    oval(g, 'rgba(255,255,255,.2)', x - 5, y - 8, 11, 6, -0.4);
    g.fillStyle = vfade(g, y - 13, y + 13, [[0, '#0d1a33'], [0.6, '#22385e'], [1, '#6d84a8']]);
    g.beginPath();
    g.arc(x, y, 13, 0, TAU);
    g.fill();
    g.save();
    g.beginPath();
    g.arc(x, y, 13, 0, TAU);
    g.clip();
    oval(g, 'rgba(200,215,235,.55)', x - 3, y + 9, 14, 3);
    oval(g, 'rgba(255,255,255,.25)', x - 5, y - 5, 5, 9, -0.6);
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, y, 13, 0, TAU);
    g.stroke();
    for (let k = 0; k < 8; k++) oval(g, '#1a1d21', x + Math.cos((k * TAU) / 8) * 18, y + Math.sin((k * TAU) / 8) * 18, 1.3, 1.3);
  }
  // ---- Overhead: cable trays, the anchor cable, the oxygen pipe, the lamp housings ----
  for (const [y, h, c] of [[58, 10, '#2a2d33'], [74, 6, '#33373e']]) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(-M, y + h, R + M + 16, 4);
    g.fillStyle = c;
    g.fillRect(-M, y, R + M + 16, h);
    g.fillStyle = 'rgba(255,255,255,.09)';
    g.fillRect(-M, y, R + M + 16, 1);
  }
  for (let x = -M; x < HINGE; x += 22) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x, 58, 1, 10);
  }
  line(g, 'rgba(0,0,0,.4)', 2, [[-M, 112], [HINGE + 20, 112]]);
  line(g, '#8f98a4', 2, [[-M, 108], [HINGE + 20, 108]]);
  line(g, 'rgba(255,255,255,.4)', 0.8, [[-M, 107.2], [HINGE + 20, 107.2]]);
  for (let x = -40; x < HINGE; x += 224) {
    g.fillStyle = '#2b2f35';
    g.fillRect(x - 3, 80, 6, 30);
    oval(g, '#2b2f35', x, 108, 5, 5);
  }
  line(g, 'rgba(0,0,0,.35)', 5, [[-M, 132], [HINGE + 10, 132]]);
  line(g, '#4b525c', 5, [[-M, 128], [HINGE + 10, 128]]);
  line(g, 'rgba(255,255,255,.2)', 1, [[-M, 126], [HINGE + 10, 126]]);
  for (const x of LAMPS) {
    line(g, '#1a1c20', 3, [[x, 58], [x, 82]]);
    ink(g, '#262a30', () => g.roundRect(x - 26, 82, 52, 14, 4), 1.6);
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.fillRect(x - 22, 84, 44, 1.5);
    oval(g, '#c9d4e6', x, 100, 18, 4);
    for (let k = -18; k <= 18; k += 6) line(g, '#3c4148', 1.4, [[x + k, 96], [x + k * 0.8, 106]]);
  }
  // ---- The troop seats in depth: webbing backs (the wall showing through), sagging pans seen from above, tube frames ----
  const RAIL = 342;
  const PAN = FLOOR - 31;
  // The shadow they throw down the wall and onto the floor.
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(24, RAIL + 4, 748, PAN - RAIL);
  g.fillStyle = vfade(g, FLOOR - 4, FLOOR + 16, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(16, FLOOR - 4, 764, 20);
  for (let x = 28; x < 768; x += 52) {
    // The back: five upright straps and two across, red webbing, each lit on its top.
    for (let k = 0; k < 5; k++) {
      const sx = x + 4 + k * 9.4;
      g.fillStyle = k % 2 ? '#3a1511' : '#421813';
      g.fillRect(sx, RAIL + 2, 6.4, PAN - RAIL - 6);
      g.fillStyle = 'rgba(255,170,150,.08)';
      g.fillRect(sx, RAIL + 2, 1.4, PAN - RAIL - 6);
      g.fillStyle = 'rgba(0,0,0,.22)';
      for (let y = RAIL + 5; y < PAN - 4; y += 3) g.fillRect(sx, y, 6.4, 1);
    }
    for (const y of [RAIL + 14, RAIL + 36]) {
      g.fillStyle = '#4a1c16';
      g.fillRect(x + 2, y, 48, 5);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(x + 2, y + 5, 48, 1.5);
    }
    // The pan: a sagging sheet of webbing seen a little from above, its front tube nearer.
    g.fillStyle = '#5e1c15';
    g.beginPath();
    g.moveTo(x + 1, PAN - 6);
    g.quadraticCurveTo(x + 26, PAN - 1, x + 51, PAN - 6);
    g.lineTo(x + 53, PAN + 5);
    g.quadraticCurveTo(x + 26, PAN + 10, x - 1, PAN + 5);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,170,150,.14)';
    g.beginPath();
    g.moveTo(x + 4, PAN - 4.5);
    g.quadraticCurveTo(x + 26, PAN, x + 48, PAN - 4.5);
    g.quadraticCurveTo(x + 26, PAN + 2, x + 4, PAN - 4.5);
    g.fill();
    // A folded lap belt on every seat, its buckle catching the light.
    g.fillStyle = '#2a2a24';
    g.fillRect(x + 14, PAN + 1, 22, 3);
    g.fillStyle = '#a49d82';
    g.fillRect(x + 23, PAN + 0.5, 5, 4);
    // The legs: a front leg down to a floor shoe, a brace back to the wall.
    line(g, 'rgba(0,0,0,.4)', 3, [[x + 3, PAN + 7], [x + 1, FLOOR + 4]]);
    line(g, '#848b94', 3, [[x + 1, PAN + 6], [x - 1, FLOOR + 2]]);
    line(g, 'rgba(255,255,255,.35)', 1, [[x + 0.2, PAN + 6], [x - 1.8, FLOOR + 2]]);
    line(g, '#5d636b', 2, [[x + 1, PAN + 16], [x + 24, FLOOR - 1]]);
    oval(g, '#2b2f35', x - 1, FLOOR + 3, 4, 1.6);
  }
  // The tube rails along the top of the backs and the front of the pans, round and lit along the top.
  for (const [y, w] of [[RAIL, 5], [PAN + 5, 5]]) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(24, y + w / 2, 748, 2);
    g.fillStyle = vfade(g, y - w / 2, y + w / 2, [[0, '#c3c9d1'], [0.4, '#8a9098'], [1, '#4c5158']]);
    g.fillRect(24, y - w / 2, 748, w);
  }
  // ---- The aft: the wall above the opening and the opening's heavy frame ----
  fillPts(g, '#1b1e23', [[HINGE + 4, CEIL - 20], [DW + M, 40], [DW + M, 118], [HINGE + 14, 150], [HINGE + 6, FLOOR]]);
  fillPts(g, '#0d0f12', [[HINGE - 6, FLOOR + 2], [HINGE + 6, 150], [HINGE + 18, 146], [HINGE + 8, FLOOR + 2]]);
  line(g, 'rgba(255,255,255,.12)', 1, [[HINGE + 9, 148], [HINGE + 2, FLOOR]]);
  g.save();
  pts(g, [[HINGE + 18, 146], [DW + M, 114], [DW + M, 124], [HINGE + 18, 156]]);
  g.clip();
  for (let x = HINGE; x < DW + M; x += 16) fillPts(g, x % 32 ? '#b58f2c' : '#15161a', [[x, 110], [x + 8, 110], [x - 4, 160], [x - 12, 160]]);
  g.restore();
  // The jump-light box by the opening.
  ink(g, '#24272c', () => g.roundRect(LIGHTBOX.x - 15, LIGHTBOX.y - 30, 30, 60, 4), 1.8);
  for (const y of [-14, 12]) oval(g, '#0b0c0e', LIGHTBOX.x, LIGHTBOX.y + y, 8, 8);
  g.fillStyle = 'rgba(205,190,140,.6)';
  g.font = '700 6px Sora, system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText('JUMP', LIGHTBOX.x, LIGHTBOX.y + 36);
  g.textAlign = 'left';
  // The jump panel: a steel box bolted to the frame, conduit up into the loom, two hooded lamps, a stencilled plate, the ramp button in a
  // striped well (its guard, the lamps' light and the slap are live).
  {
    const { x, y } = PANEL;
    line(g, '#15171a', 5, [[x - 12, y - 34], [x - 12, 186]]);
    line(g, '#3a3f46', 3, [[x - 12, y - 34], [x - 12, 186]]);
    line(g, 'rgba(255,255,255,.18)', 0.8, [[x - 13, y - 34], [x - 13, 186]]);
    for (const yy of [196, 236]) g.fillRect(x - 15, yy, 6, 3);
    oval(g, 'rgba(0,0,0,.5)', x + 4, y + 4, 30, 40);
    ink(g, '#2a2e33', () => g.roundRect(x - 22, y - 34, 44, 70, 4), 2);
    g.fillStyle = vfade(g, y - 34, y + 36, [[0, 'rgba(255,255,255,.12)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.25)']]);
    g.fillRect(x - 20, y - 32, 40, 66);
    for (const [bx, by] of [[-18, -30], [18, -30], [-18, 32], [18, 32]]) {
      oval(g, '#14161a', x + bx, y + by, 1.8, 1.8);
      oval(g, 'rgba(255,255,255,.35)', x + bx - 0.4, y + by - 0.5, 0.7, 0.6);
    }
    for (const lx of [-9, 9]) {
      oval(g, '#0b0c0e', lx + x, y - 20, 6.6, 6.6);
      fillPts(g, '#1a1c20', [[x + lx - 8, y - 28], [x + lx + 8, y - 28], [x + lx + 6, y - 25], [x + lx - 6, y - 25]]);
    }
    g.fillStyle = '#c8b27a';
    g.fillRect(x - 16, y - 9, 32, 9);
    g.fillStyle = '#1a1712';
    g.font = '800 6px Sora, system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('RAMP · JUMP', x, y - 2.6, 29);
    g.textAlign = 'left';
    g.save();
    g.beginPath();
    g.roundRect(x - 13, y + 4, 26, 25, 3);
    g.clip();
    for (let k = -40; k < 40; k += 6) fillPts(g, (k / 6) % 2 ? '#b58f2c' : '#15161a', [[x + k, y + 4], [x + k + 3, y + 4], [x + k + 13, y + 29], [x + k + 10, y + 29]]);
    g.restore();
    ink(g, '#121315', () => g.arc(BUTTON.x, BUTTON.y, 8.4, 0, TAU), 1.4);
  }
  g.fillStyle = 'rgba(205,180,110,.45)';
  g.font = '800 9px Sora, system-ui, sans-serif';
  g.fillText('CAUTION · RAMP', HINGE - 112, 304);
  g.fillText('STATIC LINE ANCHOR', 40, 102);
  // ---- The floor, coming toward you: tread plate, two cargo roller tracks, tie-down rings, a worn path down the middle ----
  g.fillStyle = vfade(g, FLOOR, DH + M, [[0, '#4a4f56'], [0.2, '#383c42'], [0.6, '#24272b'], [1, '#121316']]);
  g.fillRect(-M, FLOOR, DW + M * 2, DH + M - FLOOR);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(-M, FLOOR, DW + M * 2, 1.5);
  // Tread plate: raised lozenges in rows, spaced wider as the floor comes toward you.
  for (let y = FLOOR + 5, row = 0; y < DH + M; row++) {
    const s = 1 + (y - FLOOR) / 60;
    for (let x = -M + (row % 2) * 7 * s; x < DW + M; x += 14 * s) {
      const xx = x + (x - HOLD_VX) * ((y - FLOOR) / 400);
      g.fillStyle = 'rgba(255,255,255,.07)';
      g.fillRect(xx, y, 4 * s, 0.9 * s);
      g.fillStyle = 'rgba(0,0,0,.18)';
      g.fillRect(xx, y + 0.9 * s, 4 * s, 0.6 * s);
    }
    y += 6 * s;
  }
  for (let x = -M - 600; x < DW + M + 600; x += 70) line(g, 'rgba(0,0,0,.3)', 1, [[x, FLOOR], [x + (x - HOLD_VX) * 0.9, DH + M]]);
  // The worn path where boots go, lighter and smoother.
  g.fillStyle = vfade(g, FLOOR, FLOOR + 40, [[0, 'rgba(200,205,215,0)'], [0.5, 'rgba(200,205,215,.06)'], [1, 'rgba(200,205,215,0)']]);
  g.fillRect(-M, FLOOR, DW + M * 2, 40);
  // Roller tracks: a channel each, rollers in it, catching the light on their tops.
  for (const [y, rw] of [[452, 4], [494, 6]]) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(-M, y - rw, DW + M * 2, rw * 2.4);
    for (let x = -M; x < DW + M; x += rw * 4) {
      g.fillStyle = vfade(g, y - rw, y + rw, [[0, '#9aa1aa'], [0.45, '#5b6169'], [1, '#202327']]);
      g.fillRect(x + 1, y - rw + 1, rw * 2.6, rw * 2);
    }
    g.fillStyle = '#6f757d';
    g.fillRect(-M, y - rw - 1.5, DW + M * 2, 1.5);
    g.fillRect(-M, y + rw * 1.4, DW + M * 2, 1.5);
  }
  for (const [y, gap] of [[470, 56], [520, 84]]) {
    for (let x = -M + (y % 30); x < DW + M; x += gap) {
      oval(g, '#121417', x, y + 1, gap * 0.13, gap * 0.05);
      oval(g, 'rgba(255,255,255,.14)', x - 1, y, gap * 0.08, gap * 0.02);
    }
  }
  for (let i = 0; i < 60; i++) {
    const y = FLOOR + 4 + r() ** 1.5 * 100;
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${(0.04 + r() * 0.05).toFixed(2)})`;
    g.fillRect(-M + r() * (DW + M * 2), y, 8 + r() * 30, 1);
  }
}

// The hold's light as a map in frame units, multiplied over it and everyone in it (holdGrade), the War Room's way (Adrian, Nov 28: "the
// shaders and lighting there are so so good"): deep dark between the lamps, cones and pools under them, moonlight slanting in from the
// portholes, the work lamp's warm pool round the case and him. Low res: it's all soft. Numbers mine.
let holdLight = null;
function holdMap() {
  if (holdLight) return holdLight;
  const k = 0.25;
  holdLight = canvas((DW + M * 2) * k, (DH + M * 2) * k);
  const g = holdLight.getContext('2d');
  g.scale(k, k);
  g.translate(M, M);
  g.fillStyle = vfade(g, -M, DH + M, [[0, '#151a2a'], [0.3, '#2c3348'], [0.62, '#363e56'], [1, '#1c2234']]);
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  g.globalCompositeOperation = 'lighter';
  for (const x of LAMPS) {
    // The cone down from each lamp, the pool where it lands on the wall and the floor.
    g.save();
    g.translate(x, 100);
    g.rotate(Math.PI / 2);
    g.globalAlpha = 0.55;
    g.drawImage(wedge('120,130,155'), 0, -170, 380, 340);
    g.restore();
    light(g, '150,158,180', x, 108, 70, 0.8);
    light(g, '120,128,150', x, 300, 150, 0.55, 140);
    light(g, '140,146,165', x, FLOOR + 6, 170, 0.6, 30);
  }
  for (const x of PORTS) light(g, '80,96,135', x + 60, 290, 130, 0.5, 100);
  // The work lamp over the case: warm, and his key.
  light(g, '230,150,70', CASE.x + 52, CASE.y - 50, 190, 0.85, 150);
  light(g, '200,130,60', STAND_X + 20, FLOOR - 60, 120, 0.55, 110);
  light(g, '170,110,55', SEAT_X + 30, FLOOR - 90, 110, 0.4, 110);
  g.globalCompositeOperation = 'multiply';
  const ends = g.createLinearGradient(-M, 0, DW + M, 0);
  ends.addColorStop(0, '#4a4a58');
  ends.addColorStop(0.22, '#ffffff');
  ends.addColorStop(0.8, '#ffffff');
  ends.addColorStop(1, '#8a8a9a');
  g.fillStyle = ends;
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  return holdLight;
}
// Outside, under the moon: a key from the upper right (where the moon sits in these shots), night pooling low and to the left. Screen
// space, multiplied over the shot, the hero too. Mine.
let outLight = null;
function outMap() {
  if (outLight) return outLight;
  outLight = canvas(256, 144);
  const g = outLight.getContext('2d');
  g.fillStyle = '#94a1c0';
  g.fillRect(0, 0, 256, 144);
  g.globalCompositeOperation = 'lighter';
  light(g, '117,104,71', 200, 18, 230, 1, 170);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = vfade(g, 60, 144, [[0, '#ffffff'], [1, '#9aa2bc']]);
  g.fillRect(0, 0, 256, 144);
  return outLight;
}

function paintHoldFront(g) {
  const soft = (draw) => {
    for (const [dx, a] of [[-2, 0.25], [2, 0.25], [0, 0.9]]) {
      g.save();
      g.translate(dx, 0);
      g.globalAlpha = a;
      draw();
      g.restore();
    }
  };
  for (const x of [-40]) soft(() => fillPts(g, '#050607', [[x - 14, -M], [x + 14, -M], [x + 18, DH + M], [x - 18, DH + M]]));
  soft(() => {
    g.fillStyle = '#060708';
    g.fillRect(-M, DH - 34, DW + M * 2, M + 40);
    for (let x = -M; x < DW + M; x += 64) {
      g.fillStyle = '#0a0b0c';
      g.fillRect(x, DH - 66, 6, 40);
    }
    g.fillStyle = '#2a0c0a';
    g.fillRect(-M, DH - 70, DW + M * 2, 8);
  });
  soft(() => {
    g.strokeStyle = '#060708';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-M, -20);
    g.quadraticCurveTo(220, 46, 520, -30);
    g.stroke();
  });
  // A faint cool rim on their edges, so they read as things, not holes.
  g.fillStyle = 'rgba(120,140,170,.12)';
  g.fillRect(-M, DH - 70, DW + M * 2, 1);
}

// Under the cloud ceiling: the snowy range in moonlight, and far off on its own peak the academy, only a black outline.
const CASTLE = { x: 742, y: 292 };
function paintRange(g) {
  const r = seeded(2207);
  g.fillStyle = vfade(g, -M, DH + M, [[0, '#0c1424'], [0.3, '#16233c'], [0.5, '#24344f'], [0.62, '#33435d'], [1, '#0c1220']]);
  g.fillRect(-M, -M, DW + M * 2, DH + M * 2);
  // The cloud ceiling you came through, its underside dark, its torn edge lit.
  for (let x = -M; x < DW + M; x += 36) {
    const y = 20 + Math.sin(x * 0.02) * 16 + r() * 18;
    oval(g, '#121b2d', x, y - 20, 70, 50);
    oval(g, 'rgba(120,140,175,.22)', x + 8, y + 18, 46, 10);
  }
  // A faint band low behind the far range.
  g.fillStyle = vfade(g, 230, 330, [[0, 'rgba(88,110,140,0)'], [0.6, 'rgba(118,134,156,.42)'], [1, 'rgba(88,110,140,0)']]);
  g.fillRect(-M, 230, DW + M * 2, 100);
  mountains(g, 11, 330, [[60, 80, 140], [300, 110, 170], [520, 70, 120], [1000, 100, 160]], '#3a4864', '#8ea0bf', 'rgba(30,42,66,.45)', 7);
  // The academy on its peak: towers with spires, a long wall, the keep. Black, no lights (Adrian: a shadow foreseeing).
  {
    const { x, y } = CASTLE;
    fillPts(g, '#212a3f', [[x - 110, 372], [x - 64, y + 34], [x - 48, y + 6], [x - 30, y + 2], [x + 38, y + 2], [x + 50, y + 10], [x + 66, y + 40], [x + 120, 372]]);
    fillPts(g, 'rgba(150,166,196,.35)', [[x + 38, y + 4], [x + 50, y + 10], [x + 66, y + 40], [x + 56, y + 42], [x + 44, y + 16]]);
    const c = '#121828';
    g.fillStyle = c;
    g.fillRect(x - 46, y - 12, 92, 18);
    for (let k = -46; k < 46; k += 6) g.fillRect(x + k, y - 15, 3, 3);
    const tower = (tx, w, h, spire) => {
      g.fillStyle = c;
      g.fillRect(tx - w / 2, y - h, w, h);
      fillPts(g, c, [[tx - w / 2 - 2, y - h], [tx, y - h - spire], [tx + w / 2 + 2, y - h]]);
    };
    tower(x - 40, 8, 30, 14);
    tower(x - 18, 10, 44, 20);
    tower(x + 4, 16, 62, 28);
    tower(x + 26, 9, 38, 16);
    tower(x + 44, 7, 26, 12);
    g.fillRect(x + 3, y - 62 - 28 - 6, 1, 6);
    // The haze between, so it sits far away.
    for (const [dx, dy, rr] of [[-30, -40, 60], [20, -60, 70], [0, -10, 80]]) puff(g, '80,98,128', x + dx, y + dy, rr, 0.22);
  }
  for (let i = 0; i < 8; i++) puff(g, '90,108,140', -M + i * 170, 350, 120, 0.12);
  // Nov 28: cloud lying in the valleys between the ranges, so they stand apart in depth.
  cloudHeaps(g, r, 372, 30, 0.5);
  mountains(g, 23, 400, [[-40, 120, 180], [240, 150, 200], [560, 100, 150], [880, 140, 190]], '#283550', '#a6b6d0', 'rgba(20,30,52,.5)', 9);
  for (let i = 0; i < 8; i++) puff(g, '70,86,116', -M + i * 170, 420, 110, 0.1);
  cloudHeaps(g, r, 446, 40, 0.42);
  mountains(g, 37, 470, [[100, 140, 200], [420, 120, 170], [760, 160, 210], [1060, 110, 150]], '#1a2338', '#c3d0e4', 'rgba(16,24,44,.55)', 10);
  // Pine forests on the lower slopes.
  for (let i = 0; i < 160; i++) {
    const x = -M + r() * (DW + M * 2);
    const y = 430 + r() * 120;
    const h = 6 + r() * 8;
    fillPts(g, '#0b111c', [[x - h * 0.35, y], [x, y - h], [x + h * 0.35, y]]);
  }
}

// The glide (Nov 16, Adrian: the old snowfield and hut didn't fit Area 1): Area 1's own night (snow.js snowBackdrop: the moon, the academy,
// William's works, The Boss's peak, the cloud sea), and the mountain's slate shoulders standing out of the cloud sea, the near one his.
function paintShoulder(g) {
  snowBackdrop(g, { l: 0, t: 0, w: DW, h: DH }, -M, -M, DW + M * 2, DH + M * 2);
  const r = seeded(5531);
  for (const [x, y, w] of [[90, 470, 130], [330, 450, 200], [980, 468, 170], [700, 420, 300]]) {
    const h = w * 0.55;
    // Slate, darker under the lip, tapering down into the cloud.
    ink(g, '#252f45', () => pts(g, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.36, y + h * 0.6], [x + w * 0.08, y + h], [x - w * 0.3, y + h * 0.7]]), 2);
    fillPts(g, 'rgba(120,140,175,.22)', [[x + w * 0.1, y + 2], [x + w / 2 - 4, y + 2], [x + w * 0.34, y + h * 0.55]]);
    for (let k = 0; k < 4; k++) line(g, 'rgba(10,14,24,.55)', 1.2, [[x - w * 0.3 + k * w * 0.18, y + 6], [x - w * 0.24 + k * w * 0.16, y + h * (0.4 + r() * 0.3)]]);
    // Snow on top, lipped over the edge.
    ink(g, '#e3ebf7', () => {
      g.moveTo(x - w / 2 - 4, y + 3);
      g.quadraticCurveTo(x, y - 9, x + w / 2 + 4, y + 3);
      g.quadraticCurveTo(x, y + 7, x - w / 2 - 4, y + 3);
    }, 1.6);
    // A few snowed firs, rounded (Area 1's).
    for (let i = 0; i < Math.round(w / 45); i++) {
      const fx = x - w * 0.38 + r() * w * 0.76;
      const fh = 14 + r() * 18;
      for (let k = 0; k < 3; k++) {
        const yy = y - 1 - k * fh * 0.28;
        const fw = fh * (0.34 - k * 0.08);
        ink(g, '#16233a', () => {
          g.moveTo(fx - fw, yy);
          g.quadraticCurveTo(fx, yy - fh * 0.6, fx + fw, yy);
          g.closePath();
        }, 1);
        oval(g, 'rgba(225,235,250,.85)', fx - fw * 0.15, yy - fh * 0.2, fw * 0.5, 1.4);
      }
    }
  }
  // The cloud sea over the islands' feet.
  g.fillStyle = vfade(g, 470, DH + M, [[0, 'rgba(110,128,162,0)'], [0.35, 'rgba(110,128,162,.55)'], [1, 'rgba(70,86,118,.9)']]);
  g.fillRect(-M, 470, DW + M * 2, DH + M - 470);
}
const STILLS = {
  sky: { res: 0.75, paint: paintSky },
  sea: { res: 0.85, paint: paintSea },
  plane: { res: 1, paint: paintPlane },
  hold: { res: 1, paint: paintHold },
  holdFront: { res: 0.6, paint: paintHoldFront },
  range: { res: 0.85, paint: paintRange },
  shoulder: { res: 0.9, paint: paintShoulder },
};
// When each still has done its work and can go (memory).
const FREE = [['hold', 'FALL'], ['holdFront', 'FALL'], ['plane', 'CLOUD'], ['sky', 'CLOUD'], ['sea', 'CLOUD'], ['range', 'GLIDE'], ['shoulder', 'TOUCH']];
const ORDER = ['hold', 'holdFront', 'sky', 'sea', 'plane', 'range', 'shoulder'];

// ---------- The Sniper in his jump rig, drawn on the game's own body (sniper.js) ----------
// His campaign look, red scarf, no rifle (that's what he's going to get): the parachute rig on his back, the harness, a chest pouch that
// fills with three charges, the detonator on the strap, the altimeter on his wrist, goggles, and the oxygen mask.
const LOOK = { color: '#ff5a4d', cape: 'scarf', cap: 'beret', warm: false };
let rigNow = null;
const STRAP = '#3a3d44';
function rigPack(h, P, r) {
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  const x0 = -O.bot - 6.6;
  const top = -O.torso - 1.6;
  inked(h, '#2c2e33', () => h.roundRect(x0, top, 8.8, O.torso + 3.4, 2.6), 1.4);
  h.fillStyle = 'rgba(255,255,255,.1)';
  h.fillRect(x0 + 1, top + 1.2, 1.1, O.torso + 1);
  h.fillStyle = 'rgba(0,0,0,.35)';
  h.fillRect(x0 + 0.8, top + O.torso * 0.45, 7.2, 0.8);
  h.fillRect(x0 + 0.8, top + O.torso * 0.8, 7.2, 0.6);
  // The pilot chute's handle at the bottom of the rig, a cream toggle he reaches back for.
  inked(h, '#d6c48a', () => h.arc(x0 + 4.2, 2.4, 1.3, 0, TAU), 0.8);
  h.restore();
}
function rigHarness(h, P, r, st) {
  const T = O.torso;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  h.lineCap = 'round';
  for (const [a, b] of [[[1.4, -T + 0.6], [3.6, -1]], [[-3.4, -T + 0.8], [-4, -1]]]) {
    line(h, INK, 2.5, [a, b]);
    line(h, STRAP, 1.4, [a, b]);
  }
  line(h, INK, 2.3, [[-3.6, -T * 0.72], [5.4, -T * 0.72]]);
  line(h, STRAP, 1.2, [[-3.6, -T * 0.72], [5.4, -T * 0.72]]);
  inked(h, '#a59a78', () => h.rect(1.8, -T * 0.72 - 1.1, 2.2, 2.2), 0.7);
  // The chest pouch and its three slots; each charge shows its olive top and a cream band.
  inked(h, '#34363c', () => h.roundRect(0.4, -T * 0.55, 6.2, 5.4, 1), 1.1);
  h.fillStyle = 'rgba(255,255,255,.12)';
  h.fillRect(0.9, -T * 0.55 + 0.5, 5.2, 0.5);
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 1.9;
    h.fillStyle = 'rgba(0,0,0,.45)';
    h.fillRect(x, -T * 0.55 + 0.7, 1.5, 0.8);
    if (i < st.pouch) {
      inked(h, '#5a5e66', () => h.rect(x, -T * 0.55 - 1.8, 1.5, 2.6), 0.6);
      h.fillStyle = '#e3d18e';
      h.fillRect(x, -T * 0.55 - 0.9, 1.5, 0.5);
    }
  }
  if (st.det) {
    inked(h, '#15171a', () => h.roundRect(2.4, -T * 0.94, 2.6, 3.2, 0.5), 0.8);
    line(h, INK, 0.7, [[4.4, -T * 0.94], [5, -T * 0.94 - 2.2]]);
    oval(h, st.led ? '#ff4a30' : '#3a1210', 3.6, -T * 0.94 + 1, 0.55, 0.55);
  }
  h.restore();
  // Leg loops round the thighs.
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const m = [mix(r.hips[i][0], L.j[0], 0.32), mix(r.hips[i][1], L.j[1], 0.32)];
    h.save();
    h.translate(m[0], m[1]);
    h.rotate(angOf(r.hips[i], L.j));
    inked(h, i ? '#262a1c' : STRAP, () => h.rect(-0.8, -2.9, 1.6, 5.8), 0.8);
    h.restore();
  }
}
// The altimeter on his near wrist: a black bezel, a pale face, a red needle. needle 0-1 round the dial.
function rigAltimeter(h, A, needle) {
  const c = [mix(A.j[0], A.e[0], 0.72), mix(A.j[1], A.e[1], 0.72)];
  h.save();
  h.translate(c[0], c[1]);
  h.rotate(angOf(A.j, A.e));
  h.scale(1.25, 1.25);
  inked(h, '#1a1c1f', () => h.rect(-1.5, -2.5, 3, 5), 0.6);
  inked(h, '#111214', () => h.arc(0, -0.2, 2.5, 0, TAU), 0.8);
  oval(h, '#ddd6b8', 0, -0.2, 1.9, 1.9);
  h.fillStyle = 'rgba(190,40,30,.85)';
  h.beginPath();
  h.moveTo(0, -0.2);
  h.arc(0, -0.2, 1.9, -0.6, 0.3);
  h.fill();
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    h.fillStyle = INK;
    h.fillRect(Math.cos(a) * 1.55 - 0.1, -0.2 + Math.sin(a) * 1.55 - 0.1, 0.25, 0.25);
  }
  const a = -Math.PI / 2 + needle * TAU;
  line(h, '#c8261c', 0.45, [[0, -0.2], [Math.cos(a) * 1.6, -0.2 + Math.sin(a) * 1.6]]);
  h.restore();
}
// Head coords (sniper.js): the round head's middle at 0, facing right. Goggles from the beret's brim (0) down over the eyes (1).
// glass: what the lenses catch (the hold's blue, the red light, the green, the moon).
function rigHead(h, st) {
  const g = st.goggles;
  const c = [mix(4.4, 7.4, g), mix(-9.4, -1.6, g)];
  h.lineCap = 'round';
  line(h, INK, 3.4, [[c[0] - 2, c[1] + 0.2], [-12.2, c[1] + 2.2 - g * 1.4]]);
  line(h, '#3a3d44', 1.8, [[c[0] - 2, c[1] + 0.2], [-12.2, c[1] + 2.2 - g * 1.4]]);
  inked(h, '#26282d', () => h.roundRect(c[0] - 3.8, c[1] - 2.9, 7.6, 5.8, 2.2), 1.3);
  h.fillStyle = st.glass ?? '#33465f';
  h.beginPath();
  h.roundRect(c[0] - 2.9, c[1] - 2.1, 5.8, 4.2, 1.6);
  h.fill();
  h.fillStyle = 'rgba(255,255,255,.55)';
  h.beginPath();
  h.moveTo(c[0] - 2, c[1] - 1.5);
  h.lineTo(c[0] - 0.4, c[1] - 1.5);
  h.lineTo(c[0] - 1.9, c[1] + 1.2);
  h.lineTo(c[0] - 2.5, c[1] + 0.6);
  h.closePath();
  h.fill();
  if (st.mask > 0.01) {
    // Over his mouth, below the monocle (it sat at eye height and its strap ran across the monocle); the strap runs along the jaw.
    const m = [mix(7, 9.6, st.mask), mix(16, 10.2, st.mask)];
    h.lineCap = 'round';
    for (const [col, w] of [[INK, 2.6], ['#3a3d44', 1.2]]) {
      h.strokeStyle = col;
      h.lineWidth = w;
      h.beginPath();
      h.moveTo(m[0] - 2, m[1]);
      h.quadraticCurveTo(-1, 13, -9.6, 7.6);
      h.stroke();
    }
    // The hose down to the chest.
    h.strokeStyle = INK;
    h.lineWidth = 2.6;
    h.beginPath();
    h.moveTo(m[0] - 1, m[1] + 3);
    h.quadraticCurveTo(m[0] - 3, m[1] + 9, m[0] - 8, m[1] + 13);
    h.stroke();
    h.strokeStyle = '#2a2d31';
    h.lineWidth = 1.4;
    h.stroke();
    inked(h, '#1d2024', () => {
      h.moveTo(m[0] - 3, m[1] - 3.4);
      h.quadraticCurveTo(m[0] + 3.6, m[1] - 3.8, m[0] + 3.4, m[1] + 0.6);
      h.quadraticCurveTo(m[0] + 2.6, m[1] + 3.6, m[0] - 1.6, m[1] + 3.4);
      h.quadraticCurveTo(m[0] - 3.8, m[1], m[0] - 3, m[1] - 3.4);
    }, 1.2);
    oval(h, '#4a4f56', m[0] + 1.2, m[1] + 0.4, 1.2, 1.2);
    oval(h, 'rgba(255,255,255,.2)', m[0], m[1] - 1.8, 2, 0.6);
  }
}
// The drop-leg holster on his near thigh (Adrian, Nov 16: the pistol stays visible on him): a moulded shell hung from the belt on a
// strap, two bands round the thigh, the pistol's grip and the back of its slide showing above the shell once it's in. It hangs muzzle down
// along the thigh. holsterAt keeps where the grip sits and the thigh's angle, so the hand and the pistol meet it exactly on the snap.
const holsterAt = { x: 1.6, y: -15, a: 1.2 };
function rigHolster(h, r, full) {
  const A = r.hips[0];
  const K = r.legs[0].j;
  const a = angOf(A, K);
  const base = [mix(A[0], K[0], 0.06), mix(A[1], K[1], 0.06)];
  // The hanger strap from the belt.
  line(h, INK, 2.2, [[A[0] + 0.4, A[1] - 1.4], base]);
  line(h, STRAP, 1.1, [[A[0] + 0.4, A[1] - 1.4], base]);
  h.save();
  h.translate(base[0], base[1]);
  h.rotate(a);
  h.scale(GS, GS);
  // The grip at the belt, the slide down the thigh, the shell ending about the knee.
  h.translate(-7.5, 0.4);
  if (full) drawGun(h, PISTOL, 0, 0);
  // The shell over the slide, from just ahead of the grip to past the muzzle; a thumb strap over the back when it's in.
  inked(h, '#24271f', () => h.roundRect(10.5, -4.8, 16, 8.8, 2.6), 1.7);
  h.fillStyle = 'rgba(255,255,255,.1)';
  h.fillRect(12, -3.8, 13, 1.1);
  h.fillStyle = 'rgba(0,0,0,.35)';
  h.fillRect(12, 2, 13, 1.2);
  h.strokeStyle = 'rgba(200,190,150,.35)';
  h.lineWidth = 0.4;
  h.setLineDash([0.9, 0.9]);
  h.strokeRect(12, -3.4, 13.2, 6.2);
  h.setLineDash([]);
  if (full) inked(h, '#1b1d18', () => h.roundRect(5, -5, 4.8, 2.2, 0.8), 0.9);
  h.restore();
  // The thigh bands.
  for (const k of [0.42, 0.78]) {
    const p = [mix(A[0], K[0], k), mix(A[1], K[1], k)];
    h.save();
    h.translate(p[0], p[1]);
    h.rotate(a);
    inked(h, STRAP, () => h.rect(-0.9, -3.4, 1.8, 6.8), 0.8);
    inked(h, '#8a8466', () => h.rect(-0.7, 1.6, 1.4, 1.3), 0.5);
    h.restore();
  }
  // The grip point (7.4, 0.4 in the pistol's picture) under that transform.
  holsterAt.x = base[0] + Math.cos(a) * -0.1 * GS - Math.sin(a) * 0.8 * GS;
  holsterAt.y = base[1] + Math.sin(a) * -0.1 * GS + Math.cos(a) * 0.8 * GS;
  holsterAt.a = a;
}
function jumpRig(st) {
  return {
    id: 'drop',
    maxK: PHONE ? 10 : 20,
    back: (h, P, r, t, look) => {
      // His rucksack all through the plane, the chute's rig over it once it's on (Adrian, Nov 17).
      backpack(h, P, r);
      if (st.pack) rigPack(h, P, r);
      SNIPER_C.back(h, P, r, t, { ...look, slung: false, noBag: true, noGear: true, holster: false });
      rigHarness(h, P, r, st);
    },
    front: (h, r, shape) => {
      rigNow = r;
      rigHolster(h, r, st.holster);
      SNIPER_C.front(h, r, st.shape ?? shape);
      if (st.alti) rigAltimeter(h, r.nearArm, st.needle ?? 0.3);
    },
    head: (h, face, blink, lk, skin) => {
      SNIPER_C.head(h, face, blink, lk, skin);
      rigHead(h, st);
    },
  };
}

// ---------- Poses ----------
// On the troop seat: hips down on the webbing, knees up, boots on the floor.
function seated(lean = 0.04) {
  const P = stand();
  P.hy = -12;
  P.feet = [{ x: 10.5, y: 0, ang: 0, st: true }, { x: 7, y: 0, ang: 0, st: true }];
  P.lean = lean;
  P.face = 'calm';
  P.hands = ['grip', 'grip'];
  return P;
}
const mixPose = (a, b, u) => ({
  ...b,
  hx: mix(a.hx, b.hx, u),
  hy: mix(a.hy, b.hy, u),
  lean: mix(a.lean, b.lean, u),
  feet: b.feet.map((f, i) => ({ ...f, x: mix(a.feet[i].x, f.x, u), y: mix(a.feet[i].y, f.y, u) })),
  arms: b.arms.map((v, i) => [mix(a.arms[i][0], v[0], u), mix(a.arms[i][1], v[1], u)]),
});
// Belly to the air (drawn turned a quarter so his head leads): arms out and bent, knees bent, boots up.
// spread (Dec 5): the skydiver's track, legs straight back, toes pointed, arms swept to the hips (SPREAD_H): a long head-first arrow.
// It read as a ball with the knees bent; a spread box can't read side on (his round head hides raised hands).
function arch(spread = 0) {
  const P = stand();
  P.feet = [{ x: mix(-5, -1.5, spread), y: mix(-4, -0.5, spread), ang: mix(0.6, 0.9, spread), st: false }, { x: mix(-8, -3.5, spread), y: mix(-6, -1.5, spread), ang: mix(0.8, 1, spread), st: false }];
  P.lean = -0.1;
  P.face = 'focus';
  P.hands = ['open', 'open'];
  return P;
}
// Hanging under the canopy: legs together and loose, hands up on the toggles.
function hanging(flare = 0) {
  const P = stand();
  P.feet = [{ x: mix(3, 9, flare), y: mix(3, -1, flare), ang: mix(0.2, -0.3, flare), st: false }, { x: mix(-0.5, 6, flare), y: mix(4, 0, flare), ang: mix(0.3, -0.2, flare), st: false }];
  P.lean = mix(0, -0.12, flare);
  P.face = 'focus';
  P.hands = ['grip', 'grip'];
  return P;
}

// ---------- The kit on the floor: an open hard case, foam, what's left in it ----------
function kitCase(g, st) {
  const { x, w, y } = CASE;
  // The lid standing open behind.
  ink(g, '#252a1c', () => pts(g, [[x + 4, y - 18], [x + w - 4, y - 18], [x + w - 12, y - 66], [x + 12, y - 66]]), 2);
  fillPts(g, '#1a1c17', [[x + 10, y - 22], [x + w - 10, y - 22], [x + w - 16, y - 60], [x + 16, y - 60]]);
  g.fillStyle = 'rgba(0,0,0,.25)';
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) oval(g, 'rgba(255,255,255,.05)', x + 22 + k * 12, y - 52 + j * 9, 3, 2);
  // The tub.
  ink(g, '#2e3424', () => g.roundRect(x, y - 20, w, 22, 3), 2);
  g.fillStyle = 'rgba(255,255,255,.1)';
  g.fillRect(x + 3, y - 18, w - 6, 1.5);
  ink(g, '#8a8466', () => g.rect(x + w / 2 - 6, y - 8, 12, 5), 1.2);
  // What's still in it: the pistol lying on the foam in its cut-out, the magazine beside it.
  g.fillStyle = '#121410';
  g.fillRect(x + 8, y - 21, 58, 3);
  if (!st.tookPistol) {
    // Drawn at the size it has in his hand, so it doesn't change when he lifts it.
    g.save();
    g.translate(x + 2, y - 27);
    g.scale(HERO_S * GS, HERO_S * GS);
    drawGun(g, PISTOL, 0, 0);
    g.restore();
    // A glint running along the slide now and then.
    const gl = bump(((st.t ?? 0) % 3100) / 600);
    if (gl > 0) oval(g, `rgba(255,248,225,${(gl * 0.7).toFixed(2)})`, x + 14 + gl * 26, y - 32.5, 5 * gl, 1);
  }
  // Its magazine stood in the lid's foam.
  if (!st.tookMag) {
    inked(g, '#141518', () => g.roundRect(x + 30, y - 56, 6, 15, 1), 1.2);
    g.fillStyle = '#c9a34a';
    g.fillRect(x + 31, y - 57.4, 4, 1.6);
  }
  for (let i = 0; i < 3 - st.pouch; i++) {
    ink(g, '#5a5e66', () => g.rect(x + 64 + i * 10, y - 36, 8, 16), 1.4);
    g.fillStyle = '#e3d18e';
    g.fillRect(x + 64 + i * 10, y - 30, 8, 2.4);
  }
  if (!st.det) {
    ink(g, '#15171a', () => g.roundRect(x + 60, y - 56, 12, 14, 2), 1.4);
    oval(g, '#3a1210', x + 66, y - 50, 1.6, 1.6);
  }
}

// ---------- Where he is and what he's doing, at any moment ----------
// The kick-up (Nov 28, Adrian: picking a gun up off the floor was boring): he stamps on the case's lip, the pistol jumps out of the foam
// turning, and he takes it out of the air on the beat. Beats into the 'kick' cut.
const KICK_STAMP = 0.42;
const KICK_UP = 0.5;
const KICK_CATCH = 1.25;
// Where his near hand takes it, standing, in his units.
const CATCH = [10.6, -21.4];
// What's on him and in the case at t. The pack's on from the first frame (no seated build any more).
const CHARGE_AT = [0.15, 0.75, 1.35];
function gearAt(t) {
  return {
    t,
    pack: true,
    holster: t >= cutT('holster', 1.25),
    tookPistol: t >= cutT('kick', KICK_UP),
    tookMag: t >= cutT('load', 0),
    pouch: CHARGE_AT.filter((b) => t >= cutT('charges', b + 0.2)).length,
    det: true,
    led: t >= T.RED && Math.floor(t / 650) % 2 === 0,
    alti: true,
    // The goggles come down on "Did you hear me?"'s silence: his answer.
    goggles: ease(span(t, T.GOGGLES - 220, T.GOGGLES + 60)),
    mask: ease(span(t, T.MASK + 150, T.MASK + 520)),
  };
}
const lerpP = (a, c, k) => [mix(a[0], c[0], k), mix(a[1], c[1], k)];
const bez = (a, b, c, k) => lerpP(lerpP(a, b, k), lerpP(b, c, k), k);
// A seated hand spot, moved up to the same spot on him standing.
const up = (p) => [p[0], p[1] + DY];
const REST_UP = [[-1.4, -15.6], [7.6, -16.4]];
// A sharp hit at beat `at` that dies away (a slap, a yank).
const hit = (u, at, k = 5) => (u >= at ? Math.exp(-(u - at) * k) : 0);
// Keep a hand within an arm's reach of its shoulder (Adrian: no stretched arms).
function within(sh, p, L = 16) {
  const dx = p[0] - sh[0];
  const dy = p[1] - sh[1];
  const d = Math.hypot(dx, dy);
  return d <= L ? p : [sh[0] + (dx / d) * L, sh[1] + (dy / d) * L];
}
const NEAR_SH = [1.75, -28];
// The track's hands: swept back to the hips, a little to the sky side (his back).
const SPREAD_H = [[-4.5, -15.5], [-2, -14]];
// What his hands do, in his units (facing right, feet at 0): { reach, held, aim, mag, rack, face, tilt, lean }. Seated in the eyes shot,
// on his feet from the first cut of the gear-up.
function handsAt(t) {
  if (t < T.PORT2) {
    // Turning his brother's tags over in his hands.
    const turn = Math.sin(t / 700) * 0.6;
    return { reach: [[7.6, -24.8 + turn * 0.3], [9, -27.6]], held: 'tags', face: 'calm', tilt: 0.12, lean: 0.06 };
  }
  if (t < T.RED) {
    const c = cutAt(t);
    const u = (t - c.a) / BEAT;
    switch (c.k) {
      case 'tags': {
        // The tags in his fist at his chest, the chain still swinging; the fist closes and they go under his collar.
        const k = ease(clamp01((u - 1.1) / 0.6));
        return { reach: [up([7.6, -24.8]), lerpP(up([9, -27.6]), up([4.4, -25.4]), k)], held: u < 1.5 ? 'tags' : null, face: 'calm', tilt: 0.12 * (1 - k), lean: 0.05 };
      }
      case 'kick': {
        // Ready, the stamp (his weight drops into it), then the near hand comes up and takes the pistol out of the air.
        const dip = 0.8 * hit(u, KICK_STAMP, 6);
        const reachK = ease(clamp01((u - 0.75) / (KICK_CATCH - 0.75)));
        const settle = hit(u, KICK_CATCH, 7);
        const near = lerpP(REST_UP[1], [CATCH[0], CATCH[1] + settle * 1.2], reachK);
        const far = [REST_UP[0][0], REST_UP[0][1] + dip];
        const held = u >= KICK_CATCH ? 'gun' : null;
        return { reach: [far, near], held, aim: 1.05 - settle * 0.5, face: 'focus', tilt: mix(0.16, 0.02, reachK), lean: 0.06 + dip * 0.04 };
      }
      case 'load': {
        // The pistol in his far hand at the chest; the near hand slaps the magazine home on the beat, then racks the slide.
        const uu = u * 2;
        const F = up([9.6, -20.2 + hit(uu, 1, 7) * 0.8]);
        const rise = ease(clamp01(uu / 0.95));
        let near = lerpP([9.4, -10.4], [11.4, -12.6 + hit(uu, 1, 9) * 0.5], rise);
        const grab = ease(clamp01((uu - 1.6) / 0.5));
        const pull = ease(clamp01((uu - 2.6) / 0.3)) * (1 - ease(clamp01((uu - 3) / 0.25)));
        if (uu >= 1.3) near = lerpP(lerpP([11.4, -12.6], [8.4, -21.3], grab), [6.4, -21.3], pull);
        return { reach: [F, up(near)], held: 'pistol', mag: uu < 1, rack: pull, face: 'focus', tilt: 0.05 + hit(uu, 1, 6) * 0.04, lean: 0.08 };
      }
      case 'holster': {
        // Two turns round his finger, then down along an arc into the holster (the snap), and the hand comes away.
        const uu = u * 2;
        const spin = TAU * 2 * ease(clamp01((uu - 0.1) / 1.05));
        const k = ease(clamp01((uu - 1.2) / 0.8));
        const H = [holsterAt.x, holsterAt.y];
        if (uu < 2) return { reach: [REST_UP[0], bez([8.2, -16.6], [H[0] + 3, H[1] - 4], H, k)], held: 'gun', aim: mix(1.05, holsterAt.a, k) + spin, face: 'calm', tilt: 0.1 * k, lean: 0.03 + 0.04 * k };
        const off = ease(clamp01((uu - 2.5) / 0.8));
        return { reach: [REST_UP[0], lerpP(H, REST_UP[1], off)], held: null, face: 'focus', tilt: 0.1 * (1 - off), lean: 0.07 - 0.04 * off };
      }
      case 'charges': {
        // Three, one after another, from his near hand into the chest pouch.
        const i = CHARGE_AT.findLastIndex((b) => u >= b);
        const f = i < 0 ? 0 : clamp01((u - CHARGE_AT[i]) / 0.6);
        const press = f < 0.35 ? ease(f / 0.35) : 1 - ease(clamp01((f - 0.45) / 0.5));
        const j = Math.max(0, i);
        return { reach: [up([8.6, -16]), lerpP(up([9.6, -15.6]), up([2.6 + j * 1.9, -19.6]), press)], held: i >= 0 && f < 0.35 ? 'charge' : null, face: 'focus', tilt: 0.14, lean: 0.06 };
      }
      case 'harness': {
        // Both hands on the chest strap, yanked tight on the snare; then the near hand brings the mask up over his mouth.
        const pre = 0.9 * bump(clamp01((u - 0.05) / 0.4));
        const pull = 2.6 * hit(u, 0.45);
        const m = ease(clamp01((u - 0.95) / 0.35)) * (1 - ease(clamp01((u - 1.6) / 0.35)));
        const strap = [[-1.6, -26.4 - pre + pull], [5.2, -26 - pre + pull]];
        return { reach: [lerpP(strap[0], REST_UP[0], ease(clamp01((u - 0.9) / 0.4))), lerpP(strap[1], [10.4, -30 + DY], m)], held: null, face: 'focus', tilt: 0.06 + 0.03 * pull, lean: 0.05 + 0.02 * pull };
      }
    }
  }
  return { reach: null, held: null, face: 'focus', tilt: 0, lean: 0.03 };
}
// The pistol in the air between the stamp and the catch: frame point, turn, or null. From where it lies in the foam to his near hand.
function kickedPistol(t) {
  const u = (t - cutT('kick')) / BEAT;
  if (u < KICK_UP || u >= KICK_CATCH) return null;
  const k = (u - KICK_UP) / (KICK_CATCH - KICK_UP);
  const from = [CASE.x + 2 + 7.4 * HERO_S * GS, CASE.y - 27];
  const to = hp(STAND_X, FLOOR, CATCH[0], CATCH[1]);
  const p = bez(from, [mix(from[0], to[0], 0.4), to[1] - 70], to, easeOut(k));
  return { x: p[0], y: p[1], a: TAU * 1.5 * easeOut(k) + 1.05 * k };
}
// The ramp: closed 0, open 1. Its angle from the floor: straight up when shut, a few degrees down at the bottom.
const rampOpen = (t) => ease(span(t, T.RAMP + 250, T.RAMP + 2300));
const RAMP_LEN = 150;
const rampAng = (u) => mix(-1.36, 0.07, u);
const rampY = (x, u) => FLOOR + Math.max(0, x - HINGE) * Math.tan(rampAng(u));

// ---------- The scene ----------
// onDone runs once, whether it finished or was skipped.
// from: a dev seek (?at=ms) to look at one moment. onDone(true) when it ran to the end, onDone(false) when skipped.
export function createDrop(name, onDone, from = 0, freeze = false) {
  document.fonts?.load?.('italic 900 40px Tourney');
  document.fonts?.load?.('600 16px Sora');
  let t = 0;
  let last = null;
  let held = 0;
  let started = false;
  let done = false;
  let lay = {};
  let sig = '';
  let px = 1;
  let vignette = null;
  let grain = null;
  let B = null;
  // Impacts: a decaying shake, in frame pixels.
  let kick = 0;
  let stepN = -1;
  const fired = new Set();
  // Where the last Skip landed: cues before it are passed over silently, not all played at once.
  let skippedTo = 0;
  const once = (k, when, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (when >= skippedTo) fn();
    }
  };
  // Skip goes a chapter at a time (Adrian, Nov 27): in the plane, to the jump's fall; in the fall, to the landing on the tower's roof;
  // in the landing, to play. The page dissolves from the last picture into each (client.js keepFrame).
  const CHAPTERS = [T.FALL, T.LAND];
  const finish = (ended = false) => {
    if (done) return;
    done = true;
    setSong('none');
    onDone(ended);
  };

  function bake(nm) {
    const s = STILLS[nm];
    const k = px * s.res;
    const c = canvas((DW + M * 2) * k, (DH + M * 2) * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(M, M);
    s.paint(g);
    return c;
  }
  const get = (nm) => (lay[nm] ??= bake(nm));
  const put = (g, nm) => g.drawImage(get(nm), -M, -M, DW + M * 2, DH + M * 2);

  // The frame's camera: c.x, c.y is the frame point at the middle of the screen, c.z the zoom, c.roll a tilt. par < 1 moves less (far layers).
  function camera(g, c, par = 1) {
    const z = 1 + (c.z - 1) * par;
    const cx = DW / 2 + (c.x - DW / 2) * par;
    const cy = DH / 2 + (c.y - DH / 2) * par;
    g.setTransform(B.a * z, 0, 0, B.a * z, B.e + B.a * (DW / 2 - cx * z), B.f + B.a * (DH / 2 - cy * z));
    if (c.roll) {
      g.translate(cx, cy);
      g.rotate(c.roll * par);
      g.translate(-cx, -cy);
    }
  }
  const world = (g) => g.setTransform(B.q, 0, 0, B.q, -B.view.l * B.q, -B.view.t * B.q);
  // Hand-held drift, a small slow wander; and the engines' fine shiver inside the plane.
  const drift = (amp, k = 1) => [amp * (Math.sin(t / 830 * k) * 0.6 + Math.sin(t / 370 * k + 1.3) * 0.4), amp * (Math.sin(t / 970 * k + 2.1) * 0.6 + Math.cos(t / 430 * k) * 0.4)];
  // Plus the whip pans on the montage's cuts: the old shot flung left, the new one arriving from the right, smeared (blur).
  function shaken(c, hand = 0, shiver = 0) {
    const [dx, dy] = drift(hand);
    const sx = shiver * Math.sin(t * 0.019) + kick * 0.35 * (Math.sin(t * 0.043) + Math.sin(t * 0.067 + 2));
    const sy = shiver * Math.cos(t * 0.023) + kick * 0.35 * (Math.cos(t * 0.051) + Math.sin(t * 0.059 + 1));
    const w = whipAt();
    const wx = w.k * 260 * (w.side < 0 ? 1 : -1);
    blur = Math.max(blur, w.k);
    return { ...c, x: c.x + (dx + sx + wx) / c.z, y: c.y + (dy + sy) / c.z };
  }
  // The frame's sideways smear this frame, 0-1 (whips, the pan to the panel, the chase); laid on in frame().
  let blur = 0;
  // A whip pan: 0 far from a cut, 1 on it; side -1 leaving the old shot, 1 arriving in the new.
  const whipAt = () => {
    for (const w of WHIPS) {
      const d = t - w;
      if (d > -WHIP && d < WHIP) return d < 0 ? { k: easeIn(1 + d / WHIP), side: -1 } : { k: 1 - easeOut(d / WHIP), side: 1 };
    }
    return { k: 0, side: 0 };
  };

  // ---------- Sounds, each once at its moment ----------
  function sounds() {
    once('air', 0, () => setSong('dropair'));
    // The searchlight's bar going through the hold: a low electric hum that swells and passes.
    once('sweep', T.SWEEP - 200, () => play('hiss'));
    once('open', T.OPEN, () => play('cloth'));
    once('port1', T.PORT1 + 300, () => play('whoosh'));
    once('gust', T.FLY + 200, () => play('gust'));
    // The beam sliding under the belly, close.
    once('miss', T.MISS + 300, () => (play('hiss'), (kick = 2)));
    once('down', T.DOWN, () => play('whoosh'));
    once('back', T.BACK, () => play('whoosh'));
    once('port2', T.PORT2 + 400, () => play('whoosh'));
    LINES.forEach(([a, b], i) => {
      once(`sq${i}`, a, () => (play('squelch'), play('radiohiss')));
      once(`sq${i}x`, b - 120, () => play('squelch'));
    });
    // The gear-up. Songs start 50 ms after they're asked for (audio.js), so each is asked for 50 ms early to land on its bar.
    once('beat', T.GEAR - 50, () => setSong('drop'));
    once('tuck', cutT('tags', 1.3), () => play('cloth'));
    once('stamp', cutT('kick', KICK_STAMP), () => (play('thud'), play('clip'), (kick = 3)));
    once('popup', cutT('kick', KICK_UP), () => play('swoosh'));
    once('catch', cutT('kick', KICK_CATCH), () => play('grab'));
    once('slap', cutT('load', 0.5), () => play('magslap'));
    once('rack', cutT('load', 1.38), () => play('rack'));
    once('twirl', cutT('holster', 0.55), () => play('grab'));
    once('holster', cutT('holster', 1), () => play('holster'));
    CHARGE_AT.forEach((b, i) => once(`chg${i}`, cutT('charges', b + 0.2), () => play('clip')));
    once('yank', cutT('harness', 0.45), () => play('cinch'));
    once('mask', T.MASK + 400, () => (play('clip'), play('exhale')));
    // The red; the slap on the panel in passing; the ramp; the lightning.
    once('buzz', T.RED, () => play('buzz'));
    once('press', T.SLAP, () => (play('press'), play('beep')));
    once('ramp', T.RAMP, () => play('ramp'));
    once('gale', T.RAMP + 700, () => play('gale'));
    once('flash2', T.LIGHTNING, () => (flashAt = t));
    once('thunder2', T.LIGHTNING + 350, () => play('thunder'));
    // "Did you hear me?": the beat drops out; the goggles' snap is the only answer.
    once('quiet', T.QUIET, () => setSong('dropquiet'));
    once('goggles', T.GOGGLES, () => play('clip'));
    once('green', T.GREEN - 50, () => setSong('drop'));
    once('beep', T.GREEN, () => play('beep'));
    once('gale3', T.GREEN + 400, () => play('gale'));
    [0, 150, 290, 410].forEach((d, i) => once(`go${i}`, T.DIVE + d, () => play('woodstep')));
    once('leap', T.TAKEOFF, () => (setSong('none'), play('whoosh'), (kick = 3)));
    once('slow', T.SLOW, () => play('slowin'));
    once('flip', T.SLOW + SLOW_LEN, () => play('swoosh'));
    once('fall', T.FALL, () => (setSong('dropfall'), play('sting'), play('gale'), (kick = 4)));
    once('cloud', T.CLOUD - 300, () => play('whoosh'));
    for (const [k, ms] of [[0, 600], [1, 1400]]) once(`trick${k}`, T.CHASE + ms, () => play('whoosh'));
    // The beams sweeping past him.
    once('beam1', T.BEAMS + 900, () => play('hiss'));
    once('beam2', T.BEAMS + 2300, () => play('hiss'));
    // The late pull: the music drops to the wind while he waits on the needle.
    once('wait', T.ALTI + 300, () => (setSong('dropquiet'), play('gale')));
    once('pull', T.PULL, () => play('clip'));
    once('canopy', T.CANOPY, () => ((kick = 10), setSong('dropfall'), play('whump'), play('wind')));
    // The lookout: the brazier's crackle, the canopy's flap overhead.
    once('flap', T.LOOKUP + 500, () => play('cloth'));
    once('glide', T.GLIDE, () => play('wind'));
    // The knife drop (Nov 28): the cut, the drop, the knife on the touch (the music ends there), three shots, the rise.
    once('cut', T.CUT, () => (play('knife'), play('whoosh'), (kick = 4)));
    once('touch', T.TOUCH, () => ((kick = 9), setSong('none'), play('thud'), play('knife'), play('sting')));
    SHOTS.forEach((d, i) => once(`shot${i}`, T.TOUCH + d, () => (play('shot'), play('hit'), (kick = Math.max(kick, 3)))));
    once('rise', T.RISE, () => play('cloth'));
    once('wind2', T.RISE + 500, () => play('wind'));
  }
  let flashAt = -1e9;

  // ---------- Drawing him ----------
  // x, y: his feet in the frame; s: his size; o: { P, walkD, reach, st, face, tilt, rot (about his middle), f }.
  function sniper(g, x, y, s, o) {
    g.save();
    g.translate(x, y);
    // His bandanna's tail (sniper.js TAIL_AT): this spot is his feet, unturned and unscaled.
    const tail = { M0: g.getTransform(), x, y, mx: 1, my: 1, f: o.f ?? 1, s, id: 'film', t };
    if (o.rot) {
      g.translate(0, -24 * s);
      g.rotate(o.rot);
      g.translate(0, 24 * s);
    }
    g.scale(s * (o.f ?? 1), s);
    const P = o.P ? { ...o.P, face: o.face ?? o.P.face, tilt: o.tilt ?? o.P.tilt ?? 0, look: o.look ?? 0 } : undefined;
    sniperBody(g, { t, pose: P, walkD: o.walkD ?? null, run: o.run, vx: o.vx ?? 0, tail }, 0, 0, false, { ...LOOK, ...wornLook() }, o.reach ?? null, null, null, jumpRig({ ...o.st, shape: o.held ? 'grip' : undefined }));
    // What his hands hold, over them, then the near mitten again over the grip.
    const r = rigNow;
    if (r && o.held) {
      const H = r.nearArm.e;
      const F = r.farArm.e;
      const a = angOf(r.nearArm.j, H);
      if (o.held === 'tags') {
        const sw = Math.sin(t / 420) * 0.25;
        g.save();
        g.translate(H[0], H[1] + 0.6);
        g.rotate(sw);
        line(g, '#b8b8ae', 0.35, [[0, 0], [-0.6, 3], [0.2, 4.2]]);
        for (const [dx, dy, rr] of [[-0.4, 4.2, 0.2], [0.8, 3.8, -0.25]]) {
          g.save();
          g.translate(dx, dy);
          g.rotate(rr);
          inked(g, '#c9ccd0', () => g.roundRect(-1, 0, 2, 3, 0.7), 0.4);
          g.fillStyle = 'rgba(255,255,255,.7)';
          g.fillRect(-0.7, 0.4, 0.5, 2);
          g.fillStyle = 'rgba(60,60,60,.6)';
          for (const ly of [0.8, 1.4, 2]) g.fillRect(-0.2, ly, 0.9, 0.2);
          g.restore();
        }
        g.restore();
        // A glint off them now and then.
        const gl = bump(((t + 300) % 2600) / 500);
        if (gl > 0) oval(g, `rgba(255,250,230,${(gl * 0.9).toFixed(2)})`, H[0] + 0.2, H[1] + 5, 1.6 * gl, 0.3 * gl);
        hand(g, H, O.handR, 'grip', a, true);
      } else if (o.held === 'pistol') {
        // Two hands at the chest: the grip in the far hand; the slide comes back with the rack.
        g.save();
        g.translate(F[0], F[1]);
        g.rotate(-0.12);
        g.scale(GS, GS);
        g.translate(-7.4, -0.4);
        drawGun(g, PISTOL, 0, t);
        if (o.rack > 0.01) {
          // The slide pulled back off the barrel, the barrel's end showing ahead of it.
          inked(g, '#3a3f4a', () => g.rect(22, -2.2, 4, 3.6), 0.8);
          g.translate(-o.rack * 4.5, 0);
          inked(g, '#9aa1ac', () => g.roundRect(5, -3.4, 20, 6, 1.6), 1.6);
          g.fillStyle = 'rgba(20,24,32,.55)';
          for (const x of [7, 9.4, 11.8]) g.fillRect(x, -2.6, 1, 2.6);
        }
        g.restore();
        hand(g, F, O.handR * 0.94, 'grip', angOf(r.farArm.j, F), false);
        if (o.mag) inked(g, '#141518', () => g.rect(H[0] - 0.9, H[1] - 5.2, 1.8, 4.6), 0.5);
        hand(g, H, O.handR, 'grip', a, true);
      } else if (o.held === 'gun') {
        // In his near hand, turned to o.aim; its grip point in his fist (the holster's snap lines up the same point).
        g.save();
        g.translate(H[0], H[1]);
        g.rotate(o.aim ?? 0);
        g.scale(GS, GS);
        g.translate(-7.4, -0.4);
        drawGun(g, PISTOL, 0, t);
        g.restore();
        hand(g, H, O.handR, 'grip', a, true);
      } else if (o.held === 'charge') {
        g.save();
        g.translate(H[0], H[1]);
        g.rotate(-0.3);
        inked(g, '#5a5e66', () => g.rect(-1, -3.4, 2, 4.6), 0.6);
        g.fillStyle = '#e3d18e';
        g.fillRect(-1, -2.2, 2, 0.7);
        g.restore();
        hand(g, H, O.handR, 'grip', a, true);
      } else if (o.held === 'hid') {
        hand(g, H, O.handR, 'grip', a, true);
      } else if (o.held === 'det') {
        inked(g, '#15171a', () => g.roundRect(H[0] - 1.3, H[1] - 2.4, 2.6, 3.2, 0.5), 0.6);
        hand(g, H, O.handR, 'grip', a, true);
      }
    }
    g.restore();
  }
  // Him drawn through an offscreen copy so a colour can lie over him alone (a silhouette, the dark of the night) and a rim can light his edge.
  const actC = canvas(8, 8);
  const rimC = canvas(8, 8);
  // fade: how much of the tinted copy shows over what's already there (1 all of it).
  function tinted(g, draw, dark, a, rim = null, rx = 0, ry = 0, fade = 1) {
    const W = g.canvas.width;
    const H = g.canvas.height;
    for (const c of [actC, rimC]) if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const ac = actC.getContext('2d');
    ac.setTransform(1, 0, 0, 1, 0, 0);
    ac.clearRect(0, 0, W, H);
    ac.setTransform(g.getTransform());
    draw(ac);
    ac.setTransform(1, 0, 0, 1, 0, 0);
    if (rim) {
      const rc = rimC.getContext('2d');
      rc.setTransform(1, 0, 0, 1, 0, 0);
      rc.globalCompositeOperation = 'copy';
      rc.drawImage(actC, 0, 0);
      rc.globalCompositeOperation = 'source-in';
      rc.fillStyle = rim;
      rc.fillRect(0, 0, W, H);
      rc.globalCompositeOperation = 'source-over';
    }
    ac.globalCompositeOperation = 'source-atop';
    ac.globalAlpha = a;
    ac.fillStyle = dark;
    ac.fillRect(0, 0, W, H);
    ac.globalAlpha = 1;
    ac.globalCompositeOperation = 'source-over';
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = fade;
    const k = B.a;
    if (rim) g.drawImage(rimC, rx * k, ry * k);
    g.drawImage(actC, 0, 0);
    g.restore();
  }

  // ---------- Weather and light, live ----------
  // Snow: each flake from its index and the clock, so nothing is kept.
  function snowfall(g, n, speed, size, a, drift = 0.02) {
    g.fillStyle = `rgba(240,246,255,${a})`;
    for (let i = 0; i < n; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.17) % 1;
      const sp = 0.5 + ((i * 0.37) % 1);
      const W = DW + M * 2;
      const H = DH + M * 2;
      const y = -M + ((fy * H + t * speed * sp) % H);
      const x = -M + ((((fx * W + t * drift * sp + Math.sin(t / 900 + i) * 12) % W) + W) % W);
      const s = size * (0.6 + sp * 0.6);
      g.fillRect(x, y, s, s);
    }
  }
  // Streaks rushing past (wind through the ramp, ice in the fall). dx, dy: their direction and speed.
  function streaks(g, n, dx, dy, len, a, rgb = '230,238,255') {
    g.strokeStyle = `rgba(${rgb},${a})`;
    g.lineWidth = 1;
    g.beginPath();
    const W = DW + M * 2;
    const H = DH + M * 2;
    for (let i = 0; i < n; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.3) % 1;
      const sp = 0.6 + ((i * 0.53) % 1);
      const x = -M + ((((fx * W + t * dx * sp) % W) + W) % W);
      const y = -M + ((((fy * H + t * dy * sp) % H) + H) % H);
      const l = len * sp;
      const d = Math.hypot(dx, dy) || 1;
      g.moveTo(x, y);
      g.lineTo(x - (dx / d) * l, y - (dy / d) * l);
    }
    g.stroke();
  }
  // Cloud puffs rushing (the flyby's near wisps, the fall's punch through).
  function clouds(g, n, speedX, speedY, r0, a, seed = 1) {
    for (let i = 0; i < n; i++) {
      const fx = ((i + seed) * 0.618034) % 1;
      const fy = ((i + seed) * 0.414214 + 0.3) % 1;
      const W = DW + M * 2 + 400;
      const H = DH + M * 2 + 400;
      const x = -M - 200 + ((((fx * W + t * speedX) % W) + W) % W);
      const y = -M - 200 + ((((fy * H + t * speedY) % H) + H) % H);
      puff(g, '190,204,228', x, y, r0 * (0.7 + ((i * 0.37) % 1) * 0.6), a);
    }
  }

  // The hold's light: cool and dim before the red; red, pulsing, with the beacon turning after.
  function holdGrade(g, c, openU) {
    const red = t >= T.RED;
    world(g);
    g.save();
    // The opening isn't graded: the night out there keeps its own colour.
    if (openU > 0.02) {
      g.beginPath();
      g.rect(B.view.l - 50, B.view.t - 50, B.view.w + 100, B.view.h + 100);
      camera(g, c);
      g.moveTo(HINGE + 6, FLOOR + 2);
      g.lineTo(HINGE + 14, 150);
      g.lineTo(DW + M, 118);
      g.lineTo(DW + M, DH + M);
      g.lineTo(HINGE + 6, DH + M);
      g.closePath();
      world(g);
      g.clip('evenodd');
    }
    g.globalCompositeOperation = 'multiply';
    const pulse = red ? 0.82 + 0.18 * Math.sin(t / 140) : 1;
    // Nov 18 (Adrian: the shader look): the hold's own light, following the camera: dark ends and roof, cones and pools under the
    // lamps, moonlight under the portholes, the work lamp warm over the case. Under the red it stays, tinted (Nov 28: the flat red
    // wiped out every shape).
    camera(g, c);
    g.drawImage(holdMap(), -M, -M, DW + M * 2, DH + M * 2);
    if (red) {
      world(g);
      g.fillStyle = `rgb(255,${Math.round(118 * pulse)},${Math.round(100 * pulse)})`;
      g.fillRect(B.view.l - 50, B.view.t - 50, B.view.w + 100, B.view.h + 100);
      // The red lifts the dark a little: it's the only light in here now.
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(120,18,12,${(0.16 * pulse).toFixed(3)})`;
      g.fillRect(B.view.l - 50, B.view.t - 50, B.view.w + 100, B.view.h + 100);
    }
    g.restore();
    g.globalCompositeOperation = 'source-over';
    camera(g, c);
    g.globalCompositeOperation = 'lighter';
    if (!red) {
      for (const x of LAMPS) {
        light(g, '150,175,220', x, 104, 40, 0.3);
        g.save();
        g.translate(x, 100);
        g.rotate(Math.PI / 2);
        g.globalAlpha = 0.06;
        g.drawImage(wedge('150,175,220'), 0, -150, 360, 300);
        g.restore();
      }
      // Moonlight through the portholes, slanting down onto the seats.
      for (const x of PORTS) {
        g.save();
        g.translate(x, 190);
        g.rotate(1.1 + Math.sin(t / 2300) * 0.08);
        g.globalAlpha = 0.07;
        g.drawImage(wedge('190,210,240'), 0, -40, 280, 80);
        g.restore();
      }
      // The work lamp clipped over the case: the one warm thing in here, and his key light.
      light(g, '255,170,90', CASE.x + 52, CASE.y - 30, 90, 0.16, 60);
      light(g, '255,190,120', CASE.x + 52, 346, 10, 0.5);
      // His key and rim, following him off the seat.
      const sx = t < T.GEAR ? SEAT_X : STAND_X;
      const sy = t < T.GEAR ? 0 : -12;
      light(g, '255,176,110', sx + 34, FLOOR - 80 + sy, 70, 0.2, 90);
      light(g, '150,178,225', sx - 14, FLOOR - 112 + sy, 60, 0.16, 70);
      // Dust turning slowly in the work lamp's light.
      for (let i = 0; i < 26; i++) {
        const fx = (i * 0.618034) % 1;
        const fy = (i * 0.414214 + 0.2) % 1;
        const x = CASE.x - 10 + fx * 130 + Math.sin(t / 2100 + i) * 9;
        const y = 300 + ((fy * 150 + t * 0.006 * (0.5 + fx)) % 150);
        const a = 0.25 * bump(((t / 3000 + fx) % 1));
        if (a > 0.02) oval(g, `rgba(255,214,160,${a.toFixed(3)})`, x, y, 0.9, 0.9);
      }
    } else {
      const p = 0.55 + 0.45 * Math.max(0, Math.sin(t / 140));
      for (const x of LAMPS) {
        light(g, '255,60,40', x, 104, 60, 0.55 * p);
        g.save();
        g.translate(x, 100);
        g.rotate(Math.PI / 2);
        g.globalAlpha = 0.14 * p;
        g.drawImage(wedge('255,60,40'), 0, -160, 380, 320);
        g.restore();
      }
      // The beacon turning by the ramp: its beam sweeping the hold.
      const a = (t / 380) % TAU;
      g.save();
      g.translate(BEACON.x, BEACON.y);
      g.rotate(a);
      g.globalAlpha = 0.22 * Math.max(0, Math.cos(a - 2.6) * 0.5 + 0.6);
      g.drawImage(wedge('255,70,50'), 0, -90, 700, 180);
      g.restore();
      light(g, '255,90,60', BEACON.x, BEACON.y, 22, 0.9);
    }
    // The moonlight slab pouring in through the open ramp, across the floor toward us.
    if (openU > 0.02) {
      g.save();
      g.translate(HINGE + 60, 300);
      g.rotate(Math.PI - 0.32);
      g.globalAlpha = 0.16 * openU;
      g.drawImage(wedge('200,215,240'), 0, -170, 820, 340);
      g.restore();
      light(g, '190,205,235', HINGE + 40, FLOOR + 20, 260 * openU, 0.18 * openU, 60);
    }
    g.globalCompositeOperation = 'source-over';
    // Lightning under the clouds, through the portholes and the opening.
    const fl = Math.max(0, 1 - (t - flashAt) / 260) * (Math.sin((t - flashAt) / 30) > -0.3 ? 1 : 0.4);
    if (fl > 0) {
      g.globalCompositeOperation = 'lighter';
      for (const x of PORTS) light(g, '200,215,255', x, 190, 50, 0.6 * fl);
      if (openU > 0.1) light(g, '200,215,255', 900, 360, 260, 0.35 * fl);
      g.globalCompositeOperation = 'source-over';
    }
  }

  // The jump lights: red, then green.
  function jumpLights(g) {
    const red = t >= T.RED && t < T.GREEN;
    const green = t >= T.GREEN;
    oval(g, red ? '#ff3b2a' : '#3a0d0a', LIGHTBOX.x, LIGHTBOX.y - 14, 7, 7);
    oval(g, green ? '#5dff7a' : '#0c2a12', LIGHTBOX.x, LIGHTBOX.y + 12, 7, 7);
    g.globalCompositeOperation = 'lighter';
    if (red) light(g, '255,60,40', LIGHTBOX.x, LIGHTBOX.y - 14, 40, 0.8);
    if (green) light(g, '90,255,120', LIGHTBOX.x, LIGHTBOX.y + 12, 46, 0.9);
    g.globalCompositeOperation = 'source-over';
    oval(g, 'rgba(255,255,255,.5)', LIGHTBOX.x - 2, LIGHTBOX.y - 17, 2, 1.4);
    oval(g, 'rgba(255,255,255,.5)', LIGHTBOX.x - 2, LIGHTBOX.y + 9, 2, 1.4);
    // The panel by the seats: the same two lamps, the button under its flip guard, both slapped at T.SLAP as he passes.
    const { x, y } = PANEL;
    const lit = red ? 0.75 + 0.25 * Math.sin(t / 140) : 0;
    oval(g, red ? '#ff3b2a' : '#3a0d0a', x - 9, y - 20, 4.6, 4.6);
    oval(g, green ? '#5dff7a' : '#0c2a12', x + 9, y - 20, 4.6, 4.6);
    oval(g, 'rgba(255,255,255,.55)', x - 10.4, y - 21.6, 1.4, 1);
    oval(g, 'rgba(255,255,255,.55)', x + 7.6, y - 21.6, 1.4, 1);
    const pressed = bump(span(t, T.SLAP - 60, T.SLAP + 220));
    const live = t >= T.RED && t < T.SLAP + 400;
    ink(g, live ? '#d8302a' : '#6a1a16', () => g.arc(BUTTON.x, BUTTON.y + pressed * 1.4, 6.4 - pressed * 0.6, 0, TAU), 1.2);
    oval(g, 'rgba(255,255,255,.4)', BUTTON.x - 2, BUTTON.y - 2.4 + pressed * 1.4, 2.6, 1.4);
    // The guard: a clear hinged cover, down over the button, flipped up on its top hinge.
    const gu = easeOut(span(t, T.SLAP - 100, T.SLAP + 60));
    g.save();
    g.translate(BUTTON.x, BUTTON.y - 10);
    g.scale(1, Math.cos(gu * 2.6));
    g.fillStyle = 'rgba(200,220,235,.22)';
    g.strokeStyle = 'rgba(230,240,250,.65)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(-10, 0, 20, 20, 3);
    g.fill();
    g.stroke();
    g.restore();
    g.globalCompositeOperation = 'lighter';
    if (lit) light(g, '255,60,40', x - 9, y - 20, 26, 0.7 * lit);
    if (green) light(g, '90,255,120', x + 9, y - 20, 30, 0.8);
    if (live) light(g, '255,80,60', BUTTON.x, BUTTON.y, 14, 0.25 + 0.3 * pressed);
    g.globalCompositeOperation = 'source-over';
  }

  // The ramp and the door: shut, or opening on the night (drawn under the camera c).
  function aft(g, c, u) {
    if (u > 0.001) {
      g.save();
      pts(g, OPEN);
      g.clip();
      // The sky out the back, the moon placed to sit behind him at the lip.
      g.save();
      g.translate(210, 100);
      put(g, 'sky');
      g.translate(0, 40 + t * 0.0);
      put(g, 'sea');
      g.restore();
      clouds(g, 10, -0.5, 0, 70, 0.18, 3);
      // The lightning (Nov 28): for one white flash the range shows far below, the train a thread of lit windows along its foot.
      const fl = Math.max(0, 1 - (t - flashAt) / 420);
      if (fl > 0 && t > T.RED) {
        g.globalAlpha = fl;
        mountains(g, 61, 420, [[860, 40, 90], [980, 55, 120], [1080, 35, 80]], '#55658a', '#c8d4ea', 'rgba(30,42,66,.35)', 6);
        g.globalAlpha = 1;
        trainThread(g, 850 + (t - T.LIGHTNING) * 0.02, 418, 0.6);
        addLight(g, '210,222,255', 920, 240, 260, 0.5 * fl);
      }
      streaks(g, 40, -1.6, 0.05, 50, 0.12 * u);
      g.restore();
    }
    // The upper door lifting into the roof.
    const top = mix(FLOOR - 40, 118, u);
    ink(g, '#262a30', () => pts(g, [[HINGE + 14, top - 120], [DW + M, top - 150], [DW + M, top - 30], [HINGE + 14, top]]), 2.4);
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(HINGE + 20, top - 8, 260, 2);
    // The ramp on its hinge.
    g.save();
    g.translate(HINGE, FLOOR);
    g.rotate(rampAng(u));
    // Its top seen a little from above (Nov 28: it read as a stick): tread plate in the moonlight, the side under it.
    const open = clamp01((u - 0.6) / 0.4);
    if (open > 0) {
      ink(g, '#4a5058', () => pts(g, [[0, 0], [RAMP_LEN + 6, 0], [RAMP_LEN - 4, -12 * open], [-6, -12 * open]]), 2);
      g.fillStyle = 'rgba(255,255,255,.08)';
      for (let x = 4; x < RAMP_LEN; x += 9) g.fillRect(x - 6 * open, -9 * open, 4, 1.5);
      g.fillStyle = 'rgba(205,220,245,.35)';
      g.fillRect(-6, -12 * open, RAMP_LEN, 1.4);
    }
    ink(g, '#2f343b', () => g.rect(0, 0, RAMP_LEN + 6, 14), 2.4);
    g.fillStyle = '#3c4249';
    g.fillRect(2, 1, RAMP_LEN, 4);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = 10; x < RAMP_LEN; x += 14) g.fillRect(x, 1, 2, 4);
    // Hazard stripes at its lip.
    for (let x = RAMP_LEN - 26; x < RAMP_LEN + 4; x += 8) {
      g.fillStyle = (x / 8) % 2 < 1 ? '#c49a2e' : '#15161a';
      g.fillRect(x, 0.5, 4, 4);
    }
    g.restore();
  }

  // The straps jump with his stamp in the kick-up.
  const BUMP_T = cutT('kick', KICK_STAMP);
  // Straps hanging from the roof, swaying with the plane; whipped by the wind once the ramp is open.
  function straps(g, u) {
    for (const [x, len, k] of [[96, 64, 0], [262, 52, 1], [520, 70, 2], [640, 48, 3]]) {
      const bumpU = Math.max(0, 1 - (t - BUMP_T) / 1400) * Math.sin((t - BUMP_T) / 90);
      const a = Math.sin(t / 900 + k) * 0.06 + (t > BUMP_T ? bumpU * 0.3 : 0) - u * (0.5 + Math.sin(t / 60 + k) * 0.15);
      const ex = x + Math.sin(a) * len;
      const ey = 108 + Math.cos(a) * len;
      line(g, INK, 4, [[x, 108], [ex, ey]]);
      line(g, '#4a3d22', 2, [[x, 108], [ex, ey]]);
      oval(g, '#8a8466', ex, ey + 2, 3.4, 3.4);
    }
  }

  // ---------- The shots ----------
  // opts: noHero (an insert: he's out of the shot), extra(g) (drawn in the scene before the grade, like the hand in an insert).
  function holdScene(g, c, opts = {}) {
    camera(g, c);
    put(g, 'hold');
    const u = rampOpen(t);
    aft(g, c, u);
    jumpLights(g);
    straps(g, u);
    kitCase(g, gearAt(t));
    kickedDraw(g);
    if (!opts.noHero) {
      // He stands in the light: a soft contact shadow under his boots, and the work lamp throws his shadow up the wall behind him
      // (bigger, softer, fainter the further he is from it), the War Room's castBy.
      const hh = heroAt();
      if (hh.y >= FLOOR - 2 && hh.x < HINGE) {
        oval(g, 'rgba(0,0,0,.45)', hh.x + 4, FLOOR + 2, 46, 6);
        const lampX = CASE.x + 52;
        const d = clamp01(Math.abs(hh.x - lampX) / 400);
        // On the wall only, never on the open sky past the hinge (Dec 5).
        g.save();
        g.beginPath();
        g.rect(-M, -M, DW + M * 2, DH + M * 2);
        g.moveTo(OPEN[0][0], OPEN[0][1]);
        for (const [ox, oy] of OPEN.slice(1)) g.lineTo(ox, oy);
        g.closePath();
        g.clip('evenodd');
        tinted(g, (h) => sniper(h, hh.x + (hh.x - lampX) * 0.35, FLOOR - 4, HERO_S * 1.12, hh.o), '#000', 1, null, 0, 0, 0.32 * (1 - d * 0.6));
        g.restore();
      }
      heroInHold(g);
    }
    if (opts.extra) opts.extra(g);
    holdGrade(g, c, u);
    // The near side of the hold only frames the wide shots; up close it would cover him.
    if (c.z < 1.8) {
      camera(g, c, 1.3);
      put(g, 'holdFront');
      camera(g, c);
    }
    if (u > 0.05) streaks(g, 60, -2.2 * u, 0.1, 70, 0.14 * u);
  }
  // The pistol turning in the air between the stamp and the catch (the kick-up), with a few flecks of foam thrown up after it.
  function kickedDraw(g) {
    const p = kickedPistol(t);
    if (!p) return;
    const u = (t - cutT('kick')) / BEAT - KICK_UP;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.35;
      const r = u * BEAT * (0.08 + (i % 3) * 0.03);
      oval(g, 'rgba(30,32,28,.9)', CASE.x + 30 + Math.cos(a) * r, CASE.y - 24 + Math.sin(a) * r + u * u * 400, 1.6, 1.2);
    }
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    g.scale(HERO_S * GS, HERO_S * GS);
    g.translate(-7.4, -0.4);
    drawGun(g, PISTOL, 0, t);
    g.restore();
  }
  // The front flip off the lip (Adrian, Nov 16): one turn tucked, then opening out head first into the dive (the fall's rot 1.45).
  const flipRot = (a) => TAU * ease(clamp01(a / 0.72)) + 1.45 * ease(clamp01((a - 0.5) / 0.45));
  const TUCK_H = [[7.4, -15.6], [9.2, -15.2]];
  const DIVE_H = [[3.4, -37.5], [7.4, -35.5]];
  function flipBody(a, st) {
    const tuck = ease(clamp01(a / 0.12)) * (1 - ease(clamp01((a - 0.5) / 0.22)));
    const open = ease(clamp01((a - 0.55) / 0.35));
    const P = mixPose(airPose(0.35, tuck), arch(), open);
    P.face = 'focus';
    const reach = [0, 1].map((i) => lerpP(lerpP(REST_UP[i], TUCK_H[i], tuck), DIVE_H[i], open));
    return { P, rot: flipRot(a), reach, st: { ...st, goggles: 1, mask: 1 } };
  }

  // Him in the hold at this moment: seated (the eyes), on his feet from the gear-up, walking for the door, at the lip, running, flipping out.
  function heroAt() {
    const h = handsAt(t);
    const glass = t >= T.GREEN ? '#3f8a52' : t >= T.RED ? '#7a2a24' : '#33465f';
    const st = { ...gearAt(t), glass };
    const o = { reach: h.reach, held: h.held, mag: h.mag, rack: h.rack, aim: h.aim, st, tilt: h.tilt };
    if (t < T.PORT2) {
      const P = seated(h.lean);
      P.face = t < T.OPEN ? 'shut' : h.face;
      return { x: SEAT_X, y: FLOOR, o: { ...o, P } };
    }
    if (t < T.WALK) {
      const P = stand();
      P.lean = h.lean ?? 0.03;
      P.face = h.face;
      P.hands = ['fist', 'fist'];
      if (cutAt(t).k === 'kick') {
        // The near boot up onto the case's lip and stamped down; his weight drops into it; then back.
        const u = (t - cutT('kick')) / BEAT;
        const f0 = P.feet[0];
        const lip = [(CASE.x + 5 - STAND_X) / HERO_S, (CASE.y - 20 - FLOOR) / HERO_S];
        const raised = [lip[0] - 1.2, lip[1] - 3.2];
        let fp;
        if (u < KICK_STAMP) fp = lerpP([f0.x, 0], raised, ease(clamp01(u / 0.3)));
        else if (u < 0.95) fp = lerpP(raised, lip, ease(clamp01((u - KICK_STAMP) / 0.07)));
        else fp = lerpP(lip, [f0.x, 0], ease(clamp01((u - 0.95) / 0.3)));
        P.feet = [{ ...f0, x: fp[0], y: fp[1], ang: fp[1] < -0.5 ? -0.12 : 0, st: fp[1] > -0.5 }, P.feet[1]];
        P.hy += 0.7 * hit(u, KICK_STAMP, 6);
        P.lean += 0.05 * hit(u, KICK_STAMP, 4);
      }
      return { x: STAND_X, y: FLOOR, o: { ...o, P } };
    }
    if (t < T.EDGE) {
      // For the door at a plain walk; the near hand slaps the panel without a look as he passes it.
      const d = ((t - T.WALK) / 1000) * WALK_V * HERO_S;
      const x = STAND_X + d;
      const P = { ...walkPose(d / HERO_S), face: 'focus' };
      const sl = bump(span(t, T.SLAP - 260, T.SLAP + 240));
      let reach = null;
      if (sl > 0.02) {
        const btn = [(BUTTON.x - x) / HERO_S, (BUTTON.y - FLOOR) / HERO_S];
        reach = [REST_UP[0], within(NEAR_SH, lerpP([6.5, -17], btn, Math.min(1, sl * 1.5)))];
      }
      return { x, y: FLOOR, o: { P, reach, st } };
    }
    if (t < T.DIVE) {
      // At the lip in the moonlight. A settle as he stops, a breath; on the silence his hand brings the goggles down.
      const P = stand();
      P.vx = 9;
      P.face = 'focus';
      P.hy += Math.exp(-(t - T.EDGE) / 200) * 0.8 + Math.sin(t / 900) * 0.25;
      const gk = bump(span(t, T.GOGGLES - 650, T.GOGGLES + 380));
      const down = ease(span(t, T.GOGGLES - 220, T.GOGGLES + 60));
      const reach = gk > 0.02 ? [REST_UP[0], lerpP(REST_UP[1], within(NEAR_SH, [7.2, mix(-40.5, -36, down)]), Math.min(1, gk * 1.7))] : null;
      return { x: EDGE_X, y: FLOOR, o: { P, reach, st, tilt: -0.05 * (1 - down) * gk } };
    }
    // The run: from a standing start to the lip, gathering speed; then the flip, on its own (slowed) clock.
    const d = t - T.DIVE;
    if (t < T.TAKEOFF) {
      const dist = (TAKEOFF_X - EDGE_X) * (d / (T.TAKEOFF - T.DIVE)) ** 1.5;
      const x = EDGE_X + dist;
      return { x, y: rampY(x, 1), o: { walkD: dist / HERO_S + 6, run: true, vx: 1, st } };
    }
    const a = flipA(t);
    return { x: TAKEOFF_X + a * 520, y: rampY(TAKEOFF_X, 1) - a * 300 + a * a * 900, o: flipBody(a, st) };
  }
  function heroInHold(g) {
    const hh = heroAt();
    sniper(g, hh.x, hh.y, HERO_S, hh.o);
  }
  // Through a porthole: the shot through the glass drawn inside the porthole's circle (frame point p, radius r) under camera c, and its rim.
  function porthole(g, c, p, r, inner) {
    camera(g, c);
    const m = g.getTransform();
    const dx = m.a * p[0] + m.c * p[1] + m.e;
    const dy = m.b * p[0] + m.d * p[1] + m.f;
    const dr = r * Math.hypot(m.a, m.b);
    if (dr < 3) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.beginPath();
    g.arc(dx, dy, dr, 0, TAU);
    g.clip();
    inner(g);
    g.restore();
    // The glass: a cold sheen across it, fading as we pass through, and its rim.
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const big = clamp01((dr - 40) / 900);
    g.globalAlpha = 0.18 * (1 - big);
    g.fillStyle = '#c8d6ee';
    g.beginPath();
    g.ellipse(dx - dr * 0.3, dy - dr * 0.35, dr * 0.45, dr * 0.18, -0.6, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(2, dr * 0.12);
    g.beginPath();
    g.arc(dx, dy, dr + g.lineWidth / 2, 0, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(160,172,190,.6)';
    g.lineWidth = Math.max(1, dr * 0.05);
    g.beginPath();
    g.arc(dx, dy, dr + dr * 0.14, -2.6, -0.9);
    g.stroke();
    g.restore();
  }

  // ---- The train far below and its searchlights (Nov 28): the thing the whole film heads for ----
  // A small train on its line: dark cars, warm windows, the van's lamp and the lookout's brazier on its roof. x0 its tail, y its rails,
  // s its size. Returns the lamps the beams come from.
  function trainThread(g, x0, y, s, cars = 6) {
    const lamps = [];
    const L = 34 * s;
    const gap = 3 * s;
    // The rails catching the moon, under it all.
    line(g, 'rgba(170,185,215,.35)', Math.max(0.6, 0.8 * s), [[x0 - 40 * s, y + 0.6 * s], [x0 + cars * (L + gap) + 40 * s, y + 0.6 * s]]);
    for (let i = 0; i < cars; i++) {
      const x = x0 + i * (L + gap);
      const eng = i === cars - 1;
      const hgt = (eng ? 12 : 10) * s;
      const top = y - 2 * s - hgt;
      // The body: dark, its roof rounded and snowed, a lit band under the roof's eave.
      g.fillStyle = '#080a10';
      if (eng) {
        // The engine: the cab at the back, the boiler forward, the stack and the dome on it, the pilot at its nose.
        g.fillRect(x, top, L * 0.38, hgt);
        g.beginPath();
        g.roundRect(x + L * 0.34, top + hgt * 0.3, L * 0.62, hgt * 0.62, hgt * 0.3);
        g.fill();
        g.fillRect(x + L * 0.78, top - 3 * s, 3.2 * s, 6 * s);
        oval(g, '#080a10', x + L * 0.6, top + hgt * 0.3, 3 * s, 2 * s);
        fillPts(g, '#080a10', [[x + L * 0.96, y - 2 * s], [x + L * 1.08, y], [x + L * 0.96, top + hgt * 0.8]]);
        g.fillStyle = 'rgba(225,235,250,.75)';
        g.fillRect(x, top - 0.8 * s, L * 0.38, 1.2 * s);
        g.fillStyle = '#ffd08a';
        g.fillRect(x + 3 * s, top + hgt * 0.25, 4 * s, 3 * s);
      } else {
        g.beginPath();
        g.roundRect(x, top, L, hgt, [2.5 * s, 2.5 * s, 0, 0]);
        g.fill();
        g.fillStyle = 'rgba(225,235,250,.8)';
        g.beginPath();
        g.roundRect(x + 0.5 * s, top - 0.9 * s, L - s, 1.6 * s, 0.8 * s);
        g.fill();
        g.fillStyle = 'rgba(150,165,195,.25)';
        g.fillRect(x, top + 1.2 * s, L, 0.6 * s);
        for (let w = 0; w < 5; w++) {
          if ((i * 7 + w * 3) % 5 === 0) continue;
          g.fillStyle = '#ffc879';
          g.fillRect(x + (4 + w * 6) * s, top + hgt * 0.32, 3 * s, 2.4 * s);
        }
      }
      // Bogies: two wheels at each end under it.
      for (const wx of [0.16, 0.3, 0.7, 0.84]) oval(g, '#05060a', x + L * wx, y - 1.2 * s, 1.5 * s, 1.5 * s);
      if (i === 1 || i === 3) lamps.push([x + L * 0.5, top - 1.5 * s]);
    }
    // The engine's smoke, lit from under by its firebox, trailing back over the cars.
    const ex = x0 + (cars - 1) * (L + gap) + L * 0.8;
    for (let k = 0; k < 6; k++) puff(g, '120,130,150', ex - k * 10 * s - ((t / 30) % (10 * s)), y - 17 * s - k * 2.4 * s, (5 + k * 2.2) * s, 0.26 - k * 0.035);
    g.globalCompositeOperation = 'lighter';
    // Window light spilling out on the snow beside the line, the firebox's glow, the brazier, the searchlights' lamps.
    for (let i = 0; i < cars - 1; i++) light(g, '255,190,110', x0 + i * (L + gap) + L / 2, y + 2 * s, L * 0.7, 0.18, 4 * s);
    light(g, '255,170,90', ex - L * 0.5, y - 3 * s, 12 * s, 0.5);
    light(g, '255,140,60', x0 + 8 * s, y - 15 * s, 10 * s, 0.7 + 0.2 * Math.sin(t / 90));
    for (const [lx, ly] of lamps) light(g, '235,240,255', lx, ly, 6 * s, 0.9);
    g.globalCompositeOperation = 'source-over';
    // The lookout on the van's roof by his brazier.
    g.fillStyle = '#06080d';
    g.fillRect(x0 + 12 * s, y - 20 * s, 2.4 * s, 6 * s);
    oval(g, '#06080d', x0 + 13.2 * s, y - 21 * s, 1.5 * s, 1.5 * s);
    return lamps;
  }
  // A searchlight's beam from p, pointing at angle a, length len, width w at its end: two soft wedges, a core and a spread.
  function beam(g, p, a, len, w, alpha) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(p[0], p[1]);
    g.rotate(a);
    g.globalAlpha = alpha;
    g.drawImage(wedge('225,232,250'), 0, -w, len, w * 2);
    g.globalAlpha = alpha * 0.8;
    g.drawImage(wedge('255,255,255'), 0, -w * 0.35, len * 0.85, w * 0.7);
    g.restore();
    addLight(g, '240,245,255', p[0], p[1], 10, alpha);
  }
  const lerpCam = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), roll: mix(a.roll ?? 0, b.roll ?? 0, k) });

  // 1 The beam. Tight on his eyes in the dark; a searchlight's bar slides in through a porthole, over the empty seats and across his eyes,
  // and they open with it, following it. Then the camera rides it up to its porthole and through the glass.
  function shotEyes(g) {
    const u = span(t, T.EYES, T.PORT1);
    const go = span(t, T.PORT1, T.FLY);
    const k = ease(clamp01(go * 1.5));
    const eye = hp(SEAT_X, FLOOR, 8, -33);
    const z = mix(4.1, 4.4, ease(u)) * Math.pow(15, easeIn(go));
    const c = shaken({ x: mix(eye[0] - 10, PORTS[0], k), y: mix(eye[1] + 8, 190, k), z, roll: -0.03 * bump(go) }, 0.8 * (1 - go), 0.5);
    holdScene(g, c);
    camera(g, c);
    // The bar: across the frame left to right, slanting down from the porthole; crossing his eyes as they open.
    const s = span(t, T.SWEEP, T.SWEEP + 1700);
    if (s > 0 && s < 1) {
      const bx = mix(eye[0] - 150, eye[0] + 170, s);
      const a = 0.28 * Math.sin(Math.PI * s);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.translate(bx, eye[1]);
      g.rotate(0.42);
      g.globalAlpha = a;
      g.drawImage(glow('215,228,255', true), -40, -260, 80, 520);
      g.globalAlpha = a * 1.3;
      g.drawImage(glow('255,255,255'), -10, -220, 20, 440);
      g.restore();
    }
    if (go > 0) porthole(g, c, [PORTS[0], 190], 13, shotFly);
  }
  // Where the flyby's porthole is, with the plane's drift: the camera goes in through it.
  const planeAt = () => {
    const u = span(t, T.FLY, T.HOLD);
    const th = -0.02 + Math.sin(t / 1600) * 0.01;
    return { px: mix(-30, 40, u), py: Math.sin(t / 1100) * 4, th };
  };
  // The train's searchlight under the flyby: from its lamp far below, sweeping the sky; it slides under the plane's belly (MISS).
  const DROPY = 560;
  const sweepA = () => -Math.PI / 2 - 0.5 + 0.95 * ease(span(t, T.FLY - 600, T.FLY + 2200)) - 0.55 * ease(span(t, T.FLY + 2600, T.PORT2));
  // 2 Running dark: the plane with every light off; the beam slides under its belly; the camera tilts down the beam, through the cloud
  // deck, to the train on its line far below ("Your target is The Boss."); and back up, in through one of the plane's portholes.
  function shotFly(g) {
    const { px: px2, py, th } = planeAt();
    const back = ease(span(t, T.PORT1, T.FLY + 1600));
    const go = span(t, T.PORT2, T.HOLD);
    const port = [px2 + 480 - 24 * Math.cos(th), py + 262 - 24 * Math.sin(th)];
    const k = ease(clamp01(go * 1.6));
    const dn = ease(span(t, T.DOWN, T.DOWN + 1300)) * (1 - ease(span(t, T.BACK, T.BACK + 1100)));
    const c = shaken({
      x: mix(mix(470, 500, span(t, T.FLY, T.HOLD)), port[0], k),
      y: mix(268, port[1], k) + dn * DROPY,
      z: mix(1.7, 1.08, back) * Math.pow(140, easeIn(go)) * mix(1, 0.92, dn),
      roll: Math.sin(t / 1400) * 0.01,
    }, 1.2 * (1 - go));
    camera(g, c, 0.15);
    put(g, 'sky');
    camera(g, c, 0.55);
    g.save();
    g.translate(-(t - T.FLY) * 0.012, 0);
    put(g, 'sea');
    g.restore();
    // Below the cloud deck: the range, and the train winding along its foot.
    camera(g, c);
    if (dn > 0.02) {
      g.save();
      g.translate(0, DROPY - 80);
      g.globalAlpha = clamp01(dn * 1.6);
      put(g, 'range');
      g.globalAlpha = 1;
      g.restore();
    }
    const lamps = trainThread(g, 250 + (t - T.FLY) * 0.01, DROPY + 390, 1.1);
    const L0 = lamps[1];
    // The beam, from the train's lamp up past the plane.
    beam(g, L0, sweepA(), 1300, 70, 0.3);
    camera(g, c);
    clouds(g, 6, -0.18, 0, 90, 0.08, 9);
    // The plane, pulling slowly ahead of the camera, rising and settling on the air. Running dark: portholes out, no beacon, no strobe.
    g.save();
    g.translate(px2, py);
    g.translate(480, 262);
    g.rotate(th);
    g.translate(-480, -262);
    put(g, 'plane');
    for (let x = 330; x < 690; x += 42) oval(g, '#0b0f17', x, 262, 3.9, 3.9);
    for (const [x, y] of [[650, 226], [610, 238]]) {
      g.globalAlpha = 0.22;
      oval(g, '#b4bfd0', x, y, 5, 40);
      g.globalAlpha = 1;
      const a = (t / 18) % TAU;
      for (let n = 0; n < 4; n++) {
        const yy = y + Math.sin(a + (n * TAU) / 4) * 38;
        oval(g, 'rgba(200,210,225,.3)', x, yy, 2.4, 5);
      }
    }
    // The beam passing under the belly lights it from below for a moment.
    const miss = bump(span(t, T.MISS, T.MISS + 1100));
    g.globalCompositeOperation = 'lighter';
    for (const [x, y] of [[546, 232], [506, 244]]) light(g, '255,120,50', x, y, 10, 0.18);
    if (miss > 0) light(g, '210,225,255', 470, 330, 260, 0.35 * miss, 40);
    g.globalCompositeOperation = 'source-over';
    g.restore();
    clouds(g, 8, -1.4, 0, 120, 0.12 * (1 - go), 21);
    if (go > 0) porthole(g, c, port, 3.8, shotGear);
  }
  // 3 The gear-up: one shot a cut, hard cuts on the downbeats, the camera at a middle distance so the hold and its light stay in it.
  function shotGear(g) {
    const c = cutAt(t);
    const u = clamp01((t - c.a) / (c.b - c.a));
    const st = (ux, uy) => hp(STAND_X, FLOOR, ux, uy);
    let cam;
    let hand = 1.2;
    // Dec 5 (his pick from my /rate list; the framings mine): every cut changes the size hard, close, wide, close, low, close, the eyes,
    // so no two shots in a row match. Never mirrored (the hold's stencils would read backwards).
    switch (c.k) {
      case 'tags': {
        // Insert: the fist at his chest, the chain swinging under it, filling the frame.
        const p = st(8.6, -26 + DY);
        cam = { x: p[0] + u * 4, y: p[1] + 6, z: mix(5.2, 5.5, u), roll: 0.04 };
        hand = 0.8;
        break;
      }
      case 'kick': {
        // Wide and low: the whole empty hold, rows of seats, one man at the case; the pistol up out of it into his hand.
        const lift = ease(span(u, 0.3, 0.65));
        cam = { x: mix(STAND_X + 60, STAND_X + 50, u), y: mix(FLOOR - 92, FLOOR - 100, lift), z: mix(1.55, 1.62, u), roll: 0.035 };
        hand = 1.4;
        break;
      }
      case 'load': {
        // Insert: the magazine into the grip, the slide racked, tilted hard.
        const p = st(11, -14.5 + DY);
        cam = { x: p[0] - u * 4, y: p[1] - 2, z: mix(5, 5.3, u), roll: mix(-0.07, -0.05, u) };
        hand = 0.8;
        break;
      }
      case 'holster':
        // From the floor: the deck at the frame's foot, him towering over the lens, the lamp above; trucking past.
        cam = { x: STAND_X + mix(34, -6, ease(u)), y: FLOOR - 50, z: mix(2.4, 2.5, u), roll: -0.085 };
        hand = 1.6;
        break;
      case 'charges': {
        // Insert: the charges pressed into the pouch one by one.
        const p = st(4.6, -19.4 + DY);
        cam = { x: p[0] - u * 3, y: p[1] + 2, z: mix(5.2, 5.5, u), roll: 0.05 };
        hand = 0.8;
        break;
      }
      default: {
        // The harness yanked, the mask up: a slow push from his chest into his eyes, the last beat before the red.
        const p = st(6, -33);
        const k = ease(u);
        cam = { x: p[0] + mix(-10, 0, k), y: p[1] + mix(34, 4, k), z: mix(2.8, 4.8, k) };
      }
    }
    holdScene(g, shaken(cam, hand, 0.5));
  }
  // 4-5 The ramp. Beside him down the hold as he walks for the door and slaps the panel in passing, the ramp falling open, the lightning;
  // easing into the lip's framing as he stops in its light; into a still close-up for the silence and the goggles; out again on the green,
  // and chasing him as he runs and flips out.
  function shotDoor(g) {
    const hh = heroAt();
    const room = (z) => DW + M - 490 / z;
    const track = { x: Math.min(room(1.7), hh.x + 80), y: 312, z: 1.7 };
    const edgeK = ease(span(t, T.EDGE - 700, T.EDGE + 900));
    const edge = { x: Math.min(room(1.6), 780), y: 298, z: 1.6 };
    const face = hp(EDGE_X, FLOOR, 6, -33);
    const qk = ease(span(t, T.QUIET - 300, T.QUIET + 1100)) * (1 - ease(span(t, T.GREEN, T.DIVE + 150)));
    const close = { x: face[0] - 26, y: face[1] + 10, z: 3.2 };
    const chase = easeIn(span(t, T.DIVE + 100, T.TAKEOFF + 300));
    const c0 = lerpCam(lerpCam(track, edge, edgeK), close, qk);
    const z = c0.z + chase * 0.12;
    const c = { x: Math.min(room(z), c0.x + chase * 140), y: c0.y - chase * 10, z };
    const cs = shaken(c, (mix(2.2, 0.9, edgeK) + chase * 2.4) * (1 - qk), 0.7 * (1 - qk));
    holdScene(g, cs);
    // Into the moonlight: a silhouette with a cold rim, laid over the lit him (lighter in the close-up so the goggles read).
    const sil = ease(span(hh.x, 610, EDGE_X));
    if (sil > 0.01) {
      camera(g, cs);
      // Solid (Dec 5: at .94 his eyes and monocle showed through like a double exposure); the goggles read by a glint once down.
      tinted(g, (h) => sniper(h, hh.x, hh.y, HERO_S, hh.o), '#06070a', sil, 'rgba(205,220,245,.95)', 1.6, -0.8, 1);
      const down = ease(span(t, T.GOGGLES - 220, T.GOGGLES + 60)) * (t < T.TAKEOFF ? 1 : 0);
      if (down > 0.01 && sil > 0.5) {
        // The lens's front edge, on the face's rim where the moon (right) catches it; a sliver, not a glowing eye.
        const [lx, ly] = hp(hh.x, hh.y, 14.4, -35.4);
        g.globalCompositeOperation = 'lighter';
        light(g, '190,210,245', lx, ly, 9, 0.3 * down);
        g.globalCompositeOperation = 'source-over';
        g.save();
        g.translate(lx, ly);
        g.rotate(1.35);
        oval(g, `rgba(225,235,255,${(0.7 * down).toFixed(2)})`, 0, 0, 4.5, 1);
        g.restore();
      }
    }
    if (chase > 0) blur = Math.max(blur, chase * 0.7);
  }
  // Outside, under the tail (mirrored, so he keeps going right): he comes out of the flip into the dive as the plane pulls away.
  function shotOut(g) {
    const a = flipA(t);
    const u = span(t, T.OUT - 160, T.FALL);
    const hx = 700 + 90 * a;
    const hy = 240 - 100 * a + 150 * a * a;
    const f = ease(span(a, 0.25, 1.4));
    const c = shaken({ x: mix(560, hx - 20, f), y: mix(300, hy - 30, f), z: 1.1, roll: -0.02 * f }, 1.8);
    camera(g, c, 0.15);
    put(g, 'sky');
    camera(g, c, 0.4);
    put(g, 'sea');
    camera(g, c);
    clouds(g, 5, -0.4, 0.1, 80, 0.07, 41);
    g.save();
    g.translate(-243 - 320 * (a - 0.2), -110 - 110 * (a - 0.2));
    g.translate(480, 270);
    g.scale(-1.5, 1.5);
    g.translate(-480, -270);
    put(g, 'plane');
    // The open ramp under the tail, the red hold behind it, the green lamp.
    fillPts(g, '#4a120e', [[166, 286], [298, 318], [298, 300], [190, 278]]);
    ink(g, '#2a2f36', () => pts(g, [[298, 320], [178, 338], [174, 332], [294, 314]]), 1.6);
    g.globalCompositeOperation = 'lighter';
    light(g, '255,60,40', 236, 304, 70, 0.5 + 0.2 * Math.sin(t / 140));
    light(g, '90,255,120', 286, 296, 10, 0.8);
    for (const [x, y] of [[546, 232], [506, 244]]) light(g, '255,140,60', x, y, 14, 0.3);
    if (Math.floor(t / 900) % 2) light(g, '255,40,30', 470, 214, 18, 0.9);
    g.globalCompositeOperation = 'source-over';
    g.restore();
    const s = mix(1.7, 0.8, ease(u));
    const full = { ...gearAt(t), glass: '#3f5a7a' };
    const b = flipBody(a, full);
    tinted(g, (h) => sniper(h, hx, hy, s, b), '#0a0e18', 0.55, 'rgba(210,225,250,.7)', 1, -1);
    streaks(g, 30, 0.05, -3, 10, 0.16 * f);
    clouds(g, 6, 0, -1.2, 120, 0.12 * f, 47);
  }
  function fallSky(g, c, u) {
    camera(g, c, 0.12);
    g.save();
    // The moon off to the right, clear of the title (Dec 5: it sat behind the E).
    g.translate(100, -u * 60);
    put(g, 'sky');
    g.restore();
    camera(g, c, 0.5);
    g.save();
    const k = 1 + u * 0.5;
    g.translate(480, 420);
    g.scale(k, k);
    g.translate(-480, -420 + u * -60);
    put(g, 'sea');
    g.restore();
  }
  function shotFall(g) {
    const u = span(t, T.FALL, T.CLOUD);
    const c = shaken({ x: 480, y: 290, z: 1.1, roll: Math.sin(t / 900) * 0.035 }, 3, 1.4);
    fallSky(g, c, u);
    camera(g, c);
    // The plane, small now and going.
    g.save();
    g.translate(mix(740, 820, u), mix(90, 30, u));
    g.scale(0.16, 0.16);
    g.translate(-480, -270);
    put(g, 'plane');
    g.restore();
    streaks(g, 40, 0.05, -3.2, 9, 0.2);
    const st = { ...gearAt(T.QUIET + 3000), mask: 1, goggles: 1, glass: '#5a7398' };
    const wob = Math.sin(t / 300) * 0.05;
    tinted(g, (h) => sniper(h, 470 + Math.sin(t / 700) * 8, 405 + Math.cos(t / 800) * 6, 2.4, { P: arch(1), rot: 1.52 + wob, st, reach: SPREAD_H, vx: 9 }), '#0b1222', 0.35, 'rgba(210,225,250,.8)', 1, -1);
    streaks(g, 22, 0.05, -5, 14, 0.24);
    // Into the cloud deck: puffs rushing up until they fill the frame.
    const into = span(t, T.CLOUD - 700, T.CLOUD + 200);
    if (into > 0) {
      clouds(g, Math.round(10 + into * 30), 0, -2.6, mix(80, 220, into), mix(0.1, 0.55, into), 31);
      world(g);
      g.fillStyle = `rgba(150,166,196,${(into ** 2 * 0.95).toFixed(3)})`;
      g.fillRect(B.view.l - 50, B.view.t - 50, B.view.w + 100, B.view.h + 100);
    }
  }
  function shotCastle(g) {
    const u = span(t, T.CASTLE, T.CHASE);
    const c = shaken({ x: mix(500, 600, ease(u)), y: mix(300, 290, u), z: mix(1.06, 1.2, ease(u)), roll: Math.sin(t / 1100) * 0.02 }, 2.4, 1);
    camera(g, c, 0.85);
    put(g, 'range');
    camera(g, c);
    snowfall(g, 60, -0.12, 1.6, 0.4, 0.04);
    streaks(g, 30, 0.04, -3, 8, 0.15);
    clouds(g, 5, 0, -3.4, 110, 0.07, 57);
    const st = { ...gearAt(T.QUIET + 3000), mask: 1, goggles: 1, glass: '#6a84aa' };
    const look = ease(span(t, T.CASTLE + 700, T.CASTLE + 1500));
    tinted(g, (h) => sniper(h, mix(230, 330, u), mix(396, 426, u), 2.6, { P: arch(1), rot: 1.5 + Math.sin(t / 400) * 0.04, st, reach: SPREAD_H, tilt: -0.25 * look, look: look, vx: 9 }), '#0b1222', 0.4, 'rgba(210,225,250,.7)', 1, -1);
    // The cloud thinning away above as he clears it.
    const out = 1 - span(t, T.CASTLE - 100, T.CASTLE + 500);
    if (out > 0) {
      clouds(g, 26, 0, -2.6, 200, 0.5 * out, 31);
      world(g);
      g.fillStyle = `rgba(150,166,196,${(out ** 2 * 0.95).toFixed(3)})`;
      g.fillRect(B.view.l - 50, B.view.t - 50, B.view.w + 100, B.view.h + 100);
    }
  }
  // The tricks (Adrian, Nov 16: two backflips back to back in one tucked roll, then back into the dive). ms since they began.
  const FLIPS = [700, 2400];
  function stunt(ms) {
    const roll = ease(span(ms, FLIPS[0], FLIPS[1]));
    const tuck = ease(Math.min(1, span(ms, FLIPS[0] - 150, FLIPS[0] + 250), 1 - span(ms, FLIPS[1] - 300, FLIPS[1] + 150)));
    const P = tuck > 0 ? mixPose(arch(1), airPose(0.35, 1), tuck) : arch(1);
    P.face = 'focus';
    const reach = [0, 1].map((i) => lerpP(SPREAD_H[i], TUCK_H[i], tuck));
    return { P, reach, rot: 1.52 - 2 * TAU * roll + Math.sin(ms / 420) * 0.04, f: 1 };
  }
  const FALL_ST = () => ({ ...gearAt(T.QUIET + 3000), mask: 1, goggles: 1, glass: '#7a94ba' });
  // A point on him in his units under sniper()'s turn (it turns about his middle, 24 up from his feet).
  function bodyPt(x, y, sc, rot, ux, uy) {
    const px = ux * sc;
    const py = (uy + 24) * sc;
    return [x + px * Math.cos(rot) - py * Math.sin(rot), y - 24 * sc + px * Math.sin(rot) + py * Math.cos(rot)];
  }
  function shotChase(g) {
    // Close beside him (Dec 5, his pick of my list: truly beside him): he fills the frame's middle, the range rushing up past him, a
    // searchlight from the train sweeping by below that flashes on his goggles (the beams to come), his two backflips (Adrian, Nov 16).
    const ms = t - T.CHASE;
    const u = span(t, T.CHASE - 300, T.BEAMS + 300);
    const c = shaken({ x: 480, y: mix(150, 470, easeIn(u)), z: mix(1.5, 1.95, u), roll: 0.05 }, 1.2, 0.6);
    camera(g, c, 0.7);
    put(g, 'range');
    const me = shaken({ x: 480, y: 270, z: 1, roll: Math.sin(t / 900) * 0.025 }, 3.4, 1.8);
    camera(g, me);
    streaks(g, 50, 0.05, -6, 22, 0.22);
    // The sweeps: from the train far below the frame, left to right, crossing his goggles just before the flips and just after.
    const SC = 5.2;
    const act = stunt(ms);
    const hx = 440 + Math.sin(t / 700) * 10;
    const hy = 425 + Math.cos(t / 800) * 8;
    const eye = bodyPt(hx, hy, SC, act.rot, 6.5, -39);
    let flash = 0;
    for (const [a0, len, x0] of [[-200, 1100, 520], [2650, 1100, 520]]) {
      const k = span(ms, a0, a0 + len);
      if (k <= 0 || k >= 1) continue;
      const from = [x0, 760];
      const a = -Math.PI / 2 - 0.5 + 1.0 * ease(k);
      beam(g, from, a, 1100, 46, 0.16 * bump(k));
      const toEye = Math.atan2(eye[1] - from[1], eye[0] - from[0]);
      flash = Math.max(flash, 1 - Math.min(1, Math.abs(a - toEye) / 0.14));
    }
    tinted(g, (h) => sniper(h, hx, hy, SC, { ...act, st: FALL_ST(), vx: 9 }), '#0b1222', 0.35 * (1 - flash * 0.6), `rgba(${flash > 0.3 ? '245,248,255' : '210,225,250'},.85)`, 1.4, -1.4);
    streaks(g, 26, 0.05, -9, 30, 0.3);
    snowfall(g, 40, -0.6, 2.2, 0.5, 0.05);
    if (flash <= 0) return null;
    // The flash on the lens, over the grade: a bloom and a short hard streak across it.
    return (h) => {
      camera(h, me);
      addLight(h, '235,242,255', eye[0], eye[1], 70, 0.6 * flash);
      h.save();
      h.translate(eye[0], eye[1]);
      h.rotate(act.rot - 1.57);
      oval(h, `rgba(245,248,255,${(0.95 * flash).toFixed(2)})`, 0, 0, 26 * flash, 1.6);
      oval(h, `rgba(255,255,255,${flash.toFixed(2)})`, 0, 0, 5, 3);
      h.restore();
    };
  }
  // 6 The beams: from below, the train's two searchlights criss-cross the sky, hunting what they heard; he tucks into a dive and threads
  // the gap between them, one brushing his boot and sliding on; the train comes up at him out of the dark.
  function shotBeams(g) {
    const ms = t - T.BEAMS;
    const u = span(t, T.BEAMS - 300, T.ALTI + 300);
    const k = ease(u);
    const c = shaken({ x: 480, y: mix(250, 330, k), z: mix(1.25, 1.6, k), roll: Math.sin(t / 1100) * 0.02 }, 2, 1);
    camera(g, c, 0.85);
    g.save();
    g.translate(480, 420);
    g.scale(1 + k * 0.35, 1 + k * 0.35);
    g.translate(-480, -420);
    put(g, 'range');
    g.restore();
    camera(g, c);
    // The train on its line at the range's foot, growing as he comes down.
    const s = mix(1.6, 2.6, k);
    const lamps = trainThread(g, 470 - 110 * s, 430 + k * 20, s);
    // The two beams: one sweeping right, one left, crossing under him; the gap between them opens as he reaches it.
    const a1 = -Math.PI / 2 - 0.55 + 0.75 * ease(span(ms, 0, 2600));
    const a2 = -Math.PI / 2 + 0.6 - 0.55 * ease(span(ms, 300, 3200));
    beam(g, lamps[0], a1, 900, 52, 0.2);
    beam(g, lamps[1] ?? lamps[0], a2, 900, 52, 0.2);
    snowfall(g, 60, -0.2, 1.6, 0.4, 0.04);
    streaks(g, 34, 0.04, -4, 10, 0.18);
    // Him: diving head first down the frame, arms back; a sidestep in the air between the beams.
    const hx = 480 + 22 * Math.sin(Math.PI * span(ms, 900, 2400));
    const hy = mix(170, 300, k);
    const P = arch();
    P.face = 'focus';
    const brush = bump(span(ms, 2050, 2600));
    tinted(g, (h) => sniper(h, hx, hy, mix(1.9, 1.5, k), { P, rot: 1.75 + Math.sin(t / 380) * 0.05, st: FALL_ST(), reach: [[1.5, -22], [4.5, -21]], vx: 9 }), '#0b1222', 0.4 * (1 - brush * 0.7), `rgba(${brush > 0.2 ? '245,248,255' : '210,225,250'},.8)`, 1, -1);
    if (brush > 0) addLight(g, '235,240,255', hx - 20, hy + 8, 40, 0.5 * brush);
    streaks(g, 20, 0.05, -7, 18, 0.22);
    clouds(g, 4, 0, -4, 130, 0.06, 63);
  }
  function shotAlti(g) {
    // 7 The late pull. Close on his wrist: the needle runs into the red and past it; his other hand is already on the handle; he waits;
    // the camera creeps in; then he pulls.
    const X = 470;
    const Y = 330;
    const st = { ...FALL_ST(), glass: '#6a84aa', needle: mix(0.55, 0.99, ease(span(t, T.ALTI, T.PULL))) };
    const on = ease(span(t, T.ALTI + 200, T.ALTI + 650));
    const pull = ease(span(t, T.PULL - 60, T.PULL + 140));
    const reach = [[mix(mix(3.4, -9, on), -12, pull), mix(mix(-37.5, -12, on), -8, pull)], [9.2, -33]];
    const rot = 1.45;
    const c = shaken({ x: X + 40, y: Y - 60, z: mix(2.3, 2.9, ease(span(t, T.ALTI, T.PULL))) }, 2, 1.4);
    camera(g, c, 0.85);
    put(g, 'range');
    camera(g, c);
    streaks(g, 30, 0.04, -3, 8, 0.16);
    tinted(g, (h) => sniper(h, X, Y, 2.4, { P: arch(), rot, st, reach, vx: 9 }), '#0b1222', 0.3);
  }
  function canopy(g, x, y, s, open, lean = 0) {
    // A ram-air canopy, side on: a long arched wing with its cells, lines down to his shoulders.
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.rotate(lean);
    const w = mix(10, 74, open);
    const hgt = mix(30, 14, open);
    const cy = mix(-40, -84, open);
    g.strokeStyle = 'rgba(20,22,26,.85)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 0; k <= 6; k++) {
      const lx = mix(-w / 2 + 4, w / 2 - 4, k / 6);
      g.moveTo(k % 2 ? 1.5 : -1.5, -30);
      g.lineTo(lx, cy + hgt * 0.45);
    }
    g.stroke();
    ink(g, '#1f2620', () => {
      g.moveTo(-w / 2, cy + hgt * 0.4);
      g.quadraticCurveTo(-w / 2 + 2, cy - hgt * 0.7, 0, cy - hgt * 0.8);
      g.quadraticCurveTo(w / 2 - 4, cy - hgt * 0.75, w / 2, cy + hgt * 0.1);
      g.quadraticCurveTo(w / 2 - 6, cy + hgt * 0.5, 0, cy + hgt * 0.45);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(160,180,140,.18)';
    g.beginPath();
    g.moveTo(-w / 2 + 3, cy);
    g.quadraticCurveTo(0, cy - hgt * 0.75, w / 2 - 6, cy - hgt * 0.4);
    g.quadraticCurveTo(0, cy - hgt * 0.45, -w / 2 + 3, cy);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.4)';
    g.lineWidth = 0.6;
    for (let k = 1; k < 7; k++) {
      const lx = mix(-w / 2, w / 2, k / 7);
      line(g, 'rgba(0,0,0,.45)', 0.6, [[lx, cy - hgt * 0.6 + Math.abs(lx) * 0.05], [lx, cy + hgt * 0.42]]);
    }
    g.restore();
  }
  function shotCanopy(g) {
    // The jolt: it opens over him, his body swings upright, the camera jerks and follows.
    const d = t - T.CANOPY;
    const open = easeOut(clamp01(d / 520));
    const up = ease(clamp01(d / 380));
    // Starts wide enough that the canopy blooms in frame (Dec 5: at 2.4 it opened above the bars, only its lines showed).
    const c = shaken({ x: 470, y: mix(225, 150, ease(clamp01(d / 1000))), z: mix(1.9, 1.3, ease(clamp01(d / 1200))) }, 2.4, 0.6);
    camera(g, c, 0.85);
    put(g, 'range');
    camera(g, c);
    snowfall(g, 50, 0.04, 1.4, 0.35);
    const y = 330 - (1 - Math.exp(-d / 260)) * 70;
    const st = { ...gearAt(T.QUIET + 3000), mask: 1, goggles: 1, glass: '#6a84aa' };
    const P = mixPose(arch(), hanging(), up);
    tinted(g, (h) => {
      canopy(h, 470, y, 2.4, open, Math.sin(d / 500) * 0.05 * (1 - up));
      sniper(h, 470, y, 2.4, { P, rot: 1.45 * (1 - up), st, reach: up > 0.6 ? [[-1, -44], [3, -44]] : [[3.4, -37.5], [7.4, -35.5]] });
    }, '#0b1222', 0.35, 'rgba(210,225,250,.7)', 1, -1);
  }
  // 8 The lookout's eyes (Nov 28; Dec 5 the lighter): mid-car, a lighter cupped in his gloves, the brazier warm off to the left; something
  // flaps overhead and snuffs it; he looks up and a black canopy is coming down across the moon.
  function shotLookup(g) {
    const ms = t - T.LOOKUP;
    const look = ease(span(ms, 600, 1300));
    const c = { x: 480, y: mix(400, 250, look), z: mix(1.15, 1.25, look) };
    camera(g, c, 0.4);
    put(g, 'sky');
    camera(g, c);
    snowfall(g, 50, -0.1, 1.4, 0.35);
    // The canopy dropping in front of the moon, growing, black with the moon's rim on its top.
    const cu = span(ms, 700, 2100);
    if (cu > 0) {
      const cx = mix(MOON.x + 60, MOON.x - 10, cu);
      const cy = mix(MOON.y - 70, MOON.y + 40, cu);
      tinted(g, (h) => {
        canopy(h, cx, cy + 84 * mix(0.7, 1.5, cu), mix(0.7, 1.5, cu), 1, -0.05);
        sniper(h, cx, cy + 84 * mix(0.7, 1.5, cu), mix(0.7, 1.5, cu), { P: hanging(0.3), st: FALL_ST(), reach: [[-1, -44], [3, -44]] });
      }, '#05070c', 0.9, 'rgba(225,232,245,.8)', 0.8, -1);
    }
    // Dec 5 (his pick from my /rate list: the close-up was hands over the brazier, but the knife's man stands mid-car, away from it):
    // his own hands, cupping a lighter's flame against the wind; the brazier's warmth from off the frame's left, where it stands.
    // The canopy's wind snuffs the flame and he looks up into the dark.
    camera(g, { x: 480, y: 270, z: 1 });
    const off = mix(0, 210, look);
    addLight(g, '255,140,60', 60, 560 + off, 360, 0.32 + 0.05 * Math.sin(t / 70), 220);
    const hy = 392 + off;
    const gust = ease(span(ms, 420, 760));
    const live = 1 - ease(span(ms, 560, 820));
    const fx = 480 + gust * 16;
    // Close: his hands fill the frame's foot (1.5x round the lighter).
    g.save();
    g.translate(480, hy + 40);
    g.scale(1.5, 1.5);
    g.translate(-480, -(hy + 40));
    if (live > 0.02) {
      const fh = (26 + 4 * Math.sin(t / 60)) * live;
      addLight(g, '255,190,110', fx, hy - 8, 150, 0.55 * live);
      fillPts(g, '#ff9a3a', [[fx - 6, hy + 2], [fx + gust * 14 + Math.sin(t / 50) * 2, hy - fh], [fx + 6, hy + 2]]);
      fillPts(g, '#ffe7a8', [[fx - 2.5, hy + 2], [fx + gust * 7 + Math.sin(t / 50), hy - fh * 0.5], [fx + 2.5, hy + 2]]);
    } else {
      // A thread of smoke where it went out.
      for (let i = 0; i < 6; i++) {
        const u = (ms - 820) / 900 - i * 0.08;
        if (u < 0 || u > 1) continue;
        puff(g, '150,150,160', fx + 10 + u * 50 + Math.sin(u * 6 + i) * 4, hy - 10 - u * 90, 4 + u * 8, 0.25 * (1 - u));
      }
    }
    // The lighter: a brass box in the hollow of the near glove.
    ink(g, '#8a6a2c', () => g.roundRect(470, hy + 2, 20, 26, 3), 2.5);
    g.fillStyle = 'rgba(255,220,150,.35)';
    g.fillRect(472, hy + 4, 4, 22);
    // His hands cupped round it, palms in: thick gloves with a thumb each, sleeves up from the bottom corners, lit from the flame.
    for (const f of [1, -1]) {
      const hx = 480 - f * 44;
      ink(g, '#1d2028', () => {
        g.moveTo(hx - f * 150, hy + 190);
        g.quadraticCurveTo(hx - f * 80, hy + 80, hx - f * 26, hy + 26);
        g.lineTo(hx + f * 6, hy + 54);
        g.quadraticCurveTo(hx - f * 40, hy + 110, hx - f * 80, hy + 200);
        g.closePath();
      }, 3);
      ink(g, '#2c2420', () => {
        g.moveTo(hx - f * 28, hy + 22);
        g.quadraticCurveTo(hx - f * 20, hy - 18, hx + f * 6, hy - 22);
        g.quadraticCurveTo(hx + f * 22, hy - 20, hx + f * 22, hy + 4);
        g.quadraticCurveTo(hx + f * 20, hy + 34, hx + f * 2, hy + 48);
        g.quadraticCurveTo(hx - f * 22, hy + 46, hx - f * 28, hy + 22);
      }, 3);
      ink(g, '#2c2420', () => g.ellipse(hx + f * 20, hy + 26, 7, 11, f * 0.3, 0, TAU), 2.5);
      line(g, '#4a3a2c', 5, [[hx - f * 26, hy + 24], [hx - f * 2, hy + 50]]);
      g.save();
      g.globalCompositeOperation = 'lighter';
      line(g, `rgba(255,170,90,${(0.6 * live).toFixed(2)})`, 3, [[hx + f * 6, hy - 22], [hx + f * 22, hy - 4], [hx + f * 22, hy + 6]]);
      g.restore();
    }
    g.restore();
  }
  // The landing on the train (Nov 28, Adrian: the knife drop, "the most badass and coolest cutscene"), in Area 1's own world at world
  // scale (train.js), its last frame the game's first. One shot that moves: wide over the whole train running at night, the canopy coming
  // down out of the dark; in close over the open car behind the van; the chute cut and torn away; the drop onto the lookout, the knife, a hit-stop and a
  // punch-in; still crouched he turns and shoots the three at the brazier off the back of the train in a slowed beat; he rises and the
  // camera settles onto play. The lookout lies where train.js draws him after (trainState). Mine, unseen: every shot, beat and number.
  const START = TRAIN_ROAD.start;
  // Nov 28, later (Adrian): the drop lands on the open car behind the van (the van is the empty tail), so the lookout, the brazier and
  // the three are on that car's deck, and the three go off its back end into the gap before the van. Mine: the spots.
  const DROPCAR = carOf('drop').x;
  const LOOK_X = DROPCAR + 300;
  const ROOF = 420;
  const DECK_Y = 420;
  const GAP_X = DROPCAR - 50;
  // Round the brazier (+38), not in a clump (Dec 5): one leaning in on its near side, two across it a step apart.
  const MEN = [[DROPCAR + 10, 1, 0.07], [DROPCAR + 64, -1, 0], [DROPCAR + 94, -1, 0]];
  let landBack = null;
  let warmed = '';
  function landReady() {
    if (landBack?.sig !== sig) {
      landBack = { sig };
      return false;
    }
    if (warmed !== sig) {
      warmed = sig;
      const w = canvas(4, 4).getContext('2d');
      const seen = landWorld(w, landFinal(), TRAIN_ROAD, 0);
      drawTrainOver(w, seen, null, 0);
      return false;
    }
    return true;
  }
  // Where the game's camera starts: the road's own camera on the start, at the page's own height.
  const landFinal = () => ({ l: roadCamera(TRAIN_ROAD, START.x, B.view), t: B.view.t, z: 1 });
  let nowT = 0;
  function landWorld(g, lens, road, now) {
    const v = B.view;
    const q = B.q;
    g.setTransform(q * lens.z, 0, 0, q * lens.z, -lens.l * q * lens.z, -lens.t * q * lens.z);
    const seen = { ...v, l: lens.l, t: lens.t, w: v.w / lens.z, h: v.h / lens.z };
    drawRoadBack(g, landBack, seen, road);
    drawRoad(g, road, seen, null, 0, 0, now);
    return seen;
  }
  // A lens from a middle point and a zoom.
  const lensAt = (cx, cy, z) => ({ l: cx - B.view.w / z / 2, t: cy - B.view.h / z / 2, z });
  const lerpLens = (a, b, k) => ({ l: mix(a.l, b.l, k), t: mix(a.t, b.t, k), z: mix(a.z, b.z, k) });
  // A man of the Boss's, as the game stamps them (winter coat), turned `ang` about his feet.
  function man(g, x, y, f, ang = 0, alpha = 1) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    stampHero(g, { hero: MAFIA, color: '#4da3ff', x: 0, y: 0, f, vx: 0, ground: true, t: nowT, gun: 0, alpha });
    g.restore();
  }
  // A blade: short, dark grip, a bright edge.
  function blade(g, x, y, a, glint) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#16171b';
    g.fillRect(-3.2, -1, 3.4, 2);
    g.fillStyle = '#c9d0da';
    g.beginPath();
    g.moveTo(0, -1);
    g.lineTo(9, -0.2);
    g.lineTo(0, 1);
    g.fill();
    g.restore();
    if (glint > 0) addLight(g, '235,242,255', x + Math.cos(a) * 6, y + Math.sin(a) * 6, 10 * glint, 0.9 * glint);
  }
  function shotTrain(g) {
    const d = t - T.GLIDE;
    const v = B.view;
    const st0 = { ...gearAt(T.QUIET + 3000), glass: '#6a84aa' };
    const cut = T.CUT - T.GLIDE;
    const touch = T.TOUCH - T.GLIDE;
    // After the touch, his and their moves run 140 ms late: the hit-stop. The camera doesn't stop.
    const a = d - touch;
    const aa = a < 0 ? a : Math.max(0, a - 140);
    // ---- Him ----
    let hx;
    let hy;
    let o;
    let can = null;
    let knife = null;
    if (d < cut) {
      // Under the canopy, gliding down out of the dark onto the open car's back half, matching the train, flaring as he lines up.
      const u = d / cut;
      const k = 1 - (1 - u) ** 2;
      hx = mix(LOOK_X - 920, LOOK_X - 24, k);
      hy = mix(-260, ROOF - 132, 1 - (1 - u) ** 1.4);
      const flare = ease(span(d, cut - 700, cut - 150));
      const reach = d > cut - 260 ? [[-1, -44], [5, -38]] : [[-1, -44], [3, -44]];
      o = { P: hanging(flare * 0.6), st: { ...st0, mask: 1, goggles: 1 }, reach };
      can = { x: hx, y: hy, open: 1, lean: -0.05 - flare * 0.15, fade: 1, s: 1 };
      if (d > cut - 260) knife = { x: hx + 5, y: hy - 38, a: -1.2, glint: bump(span(d, cut - 260, cut + 60)) };
    } else if (d < touch) {
      // The cut: the canopy torn up and back by the wind, gone into the dark; he drops, knife down, onto the lookout.
      const u = (d - cut) / (touch - cut);
      hx = mix(LOOK_X - 24, LOOK_X - 6, u);
      hy = mix(ROOF - 132, ROOF, u * u);
      o = { P: airPose(1, 0.25), st: { ...st0, mask: 1, goggles: 1 }, reach: [[-2, -46], [8, -20]] };
      knife = { x: hx + 9, y: hy - 22, a: 1.1, glint: 0.4 };
      const w = (d - cut) / 900;
      can = { x: mix(LOOK_X - 24, LOOK_X - 520, easeOut(Math.min(1, w))), y: mix(ROOF - 132, ROOF - 420, easeOut(Math.min(1, w))), open: mix(1, 0.6, Math.min(1, w)), lean: -0.6 - w * 1.6, fade: 1 - Math.min(1, w * 0.9), s: mix(1, 0.7, Math.min(1, w)) };
    } else {
      // On the deck, crouched over the man he came down on. He turns, still low, and fires across at the brazier; then he rises.
      const rise = ease(span(aa, T.RISE - T.TOUCH - 140, T.RISE - T.TOUCH + 400));
      const turn = ease(span(aa, 260, 520));
      const crouch = STATES.crouch[1](7);
      const P = rise > 0 ? mixPose(crouch, { ...stand(), face: 'focus' }, rise) : { ...crouch, face: 'focus' };
      hx = mix(LOOK_X - 6, START.x, ease(span(aa, T.RISE - T.TOUCH, T.RISE - T.TOUCH + 900)));
      hy = ROOF;
      const aiming = aa > 380 && rise < 0.6;
      const mask = 1 - ease(span(aa, T.RISE - T.TOUCH + 500, T.RISE - T.TOUCH + 900));
      const gog = 1 - ease(span(aa, T.RISE - T.TOUCH + 800, T.RISE - T.TOUCH + 1200));
      o = { P, f: turn > 0.5 && rise < 0.9 ? -1 : 1, held: aa > 300 ? 'gun' : null, aim: aiming ? 0.04 : 0.9, reach: aa < 300 ? [[-2, -12], [9, -6]] : aiming ? [[8, -21], [14, -21]] : null, st: { ...st0, pack: true, mask, goggles: gog, holster: aa <= 300 } };
      if (aa < 300) knife = { x: hx + 10, y: hy - 7, a: 1.3, glint: 1 - span(aa, 0, 300) };
    }
    // ---- The camera: wide, in close, down with him, a punch on the touch, across to the brazier, then onto play ----
    const fin = landFinal();
    const wide0 = lensAt(DROPCAR + 820, 200, Math.max(0.55, v.w / 3000));
    const wide1 = lensAt(DROPCAR + 420, 334, 0.92);
    const close = lensAt(LOOK_X - 20, ROOF - 120, 1.75);
    let lens;
    if (d < cut - 1150) lens = lerpLens(wide0, wide1, ease(clamp01(d / (cut - 1150))));
    else if (d < cut) lens = lerpLens(wide1, close, ease(span(d, cut - 1150, cut)));
    else if (d < touch + 400) {
      const k = ease(span(d, cut, touch));
      const punch = bump(span(d, touch - 40, touch + 260)) * 0.35;
      lens = lensAt(mix(LOOK_X - 20, LOOK_X - 10, k), mix(ROOF - 120, ROOF - 50, k), 1.75 + punch);
    } else {
      const across = lensAt(DROPCAR + 170, ROOF - 40, 1.45);
      const k1 = ease(span(d, touch + 400, touch + 1300));
      const k2 = ease(span(d, T.RISE - T.GLIDE + 200, T.END - T.GLIDE - 250));
      lens = lerpLens(lerpLens(lensAt(LOOK_X - 10, ROOF - 50, 1.75), across, k1), fin, k2);
    }
    const jolt = kick * (1 - ease(span(d, T.RISE - T.GLIDE, T.END - T.GLIDE)));
    lens = { ...lens, l: lens.l + jolt * 0.3 * Math.sin(t * 0.047), t: lens.t + jolt * 0.3 * Math.sin(t * 0.061 + 1) };
    // The lookout stands until the knife; train.js draws him down from then on.
    trainState.lookoutDown = a > 320;
    const seen = landWorld(g, lens, TRAIN_ROAD, nowT);
    // ---- The lookout and the three at the brazier ----
    if (a <= 320) {
      const k = a < 0 ? 0 : easeIn(clamp01(aa / 180));
      g.save();
      g.translate(LOOK_X + 16 * k, ROOF - 7 * k);
      man(g, 0, 0, 1, (-Math.PI / 2) * k);
      g.restore();
    }
    MEN.forEach(([x, f, lean], i) => {
      const at = SHOTS[2 - i];
      const look = aa > 120 + i * 60 ? 1 : f;
      if (aa < at) return man(g, x, DECK_Y, look, look === f ? lean : 0);
      // Shot: thrown off the car's back end, turning, falling away into the gap before the van and under the train.
      const u = (aa - at) / 1000;
      if (u > 1) return;
      const sx = mix(x, GAP_X, easeOut(Math.min(1, u * 1.6)));
      const sy = DECK_Y - 34 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.6) + 520 * u * u;
      man(g, sx, sy, 1, -u * 4.2, 1 - u * 0.6);
      if (u < 0.12) addLight(g, '255,230,190', x + 4, DECK_Y - 22, 18, 0.8 * (1 - u / 0.12));
    });
    // ---- The canopy, him, the knife, the muzzle flashes ----
    if (can && can.fade > 0) {
      g.globalAlpha = can.fade;
      canopy(g, can.x, can.y, can.s, can.open, can.lean);
      g.globalAlpha = 1;
    }
    sniper(g, hx, hy, 1, o);
    if (knife) blade(g, knife.x, knife.y, knife.a, knife.glint);
    for (const at of SHOTS) {
      const u = (aa - at) / 90;
      if (u < 0 || u > 1) continue;
      const mx = hx - 26;
      const my = hy - 18;
      addLight(g, '255,214,140', mx, my, 30 * (1 - u), 0.95 * (1 - u));
      addLight(g, '255,170,90', mx, my, 90, 0.25 * (1 - u));
    }
    // Snow and frost thrown up off the roof where he lands.
    if (a >= 0) {
      for (let i = 0; i < 22; i++) {
        const sp = 0.4 + ((i * 0.37) % 1);
        const ang = -Math.PI / 2 + (((i * 0.618) % 1) - 0.5) * 2.4;
        const r2 = aa * 0.06 * sp;
        const yy = ROOF - Math.sin(-ang) * r2 + 0.0002 * aa * aa;
        if (yy > ROOF + 1) continue;
        puff(g, '232,240,250', LOOK_X + Math.cos(ang) * r2 * 1.6, yy, 2 + aa * 0.004, 0.6 * (1 - clamp01(aa / 900)));
      }
    }
    drawTrainOver(g, seen, null, nowT);
  }
  function drawTitle(g) {
    const a0 = T.FALL + 350;
    const u = span(t, a0, a0 + 900);
    const out = 1 - span(t, T.CLOUD - 900, T.CLOUD - 300);
    const a = u * out;
    if (a <= 0) return;
    camera(g, { x: DW / 2, y: DH / 2, z: 1 + (1 - easeOut(u)) * 0.05 });
    g.globalAlpha = a;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.font = 'italic 900 96px Tourney, Sora, sans-serif';
    g.lineJoin = 'round';
    if ('letterSpacing' in g) g.letterSpacing = '1px';
    g.fillStyle = INK;
    g.fillText('PARCADE', 480, 182 + 7);
    g.strokeStyle = INK;
    g.lineWidth = 9;
    g.strokeText('PARCADE', 480, 182);
    g.fillStyle = GOLD;
    g.fillText('PARCADE', 480, 182);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    for (let i = 0; i < 12; i++) {
      const d = Math.abs(i - 5.5) / 6;
      g.globalAlpha = a * (1 - d ** 2);
      g.fillStyle = GOLD;
      g.fillRect(438 + i * 7, 206, 7, 2);
    }
    g.globalAlpha = a * 0.85;
    g.font = '800 14px Sora, system-ui, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '4px';
    g.fillStyle = '#fff1b8';
    g.fillText('MISSION 1 · THE CASE', 482, 236);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.globalAlpha = 1;
    g.textAlign = 'left';
  }

  // The credits (Adrian, Nov 16: his words; plain and on the right): one in the academy's shot, one in the close one.
  const CREDITS = [[T.CASTLE + 900, '', 'PARCHROME STUDIOS'], [T.CHASE + 800, 'DIRECTED BY', 'PARCORE']];
  function drawCredits(g) {
    for (const [a0, small, big] of CREDITS) {
      const a = ease(span(t, a0, a0 + 600)) * (1 - ease(span(t, a0 + 3000, a0 + 3600)));
      if (a <= 0) continue;
      world(g);
      const v = B.view;
      const x = v.l + v.w - Math.max(40, v.w * 0.07);
      const y = v.t + v.h * 0.72;
      g.textAlign = 'right';
      g.textBaseline = 'alphabetic';
      if (small) {
        g.globalAlpha = a * 0.75;
        g.font = '500 11px Sora, system-ui, sans-serif';
        if ('letterSpacing' in g) g.letterSpacing = '4px';
        g.fillStyle = '#dfe4ec';
        g.fillText(small, x + 4, y - 24);
      }
      g.globalAlpha = a;
      g.font = '600 20px Sora, system-ui, sans-serif';
      if ('letterSpacing' in g) g.letterSpacing = '5px';
      g.fillStyle = '#f2f4f7';
      g.fillText(big, x + 5, y);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.globalAlpha = 1;
      g.textAlign = 'left';
    }
  }

  // The shots in order: [from, draw, dissolve ms]. A shot with a dissolve fades in over the one before across its start; the others
  // change inside the shots (a porthole's glass, a whip pan on the beat, the cloud's white-out). Adrian, Nov 16: never an instant cut.
  // Nov 18 (Adrian: the shader look): the outside shots under the moon's light (outMap). Not the landing: it's under the road's own.
  // k: how much of it, so a shot that goes in through a porthole lets the lit hold through.
  // A shot may return a draw for its highlights, laid on after the grade so the multiply doesn't put them out (Dec 5: the goggle flash).
  const night = (shot, k = () => 1) => (g) => {
    const post = shot(g);
    const a = k();
    if (a > 0.01) {
      world(g);
      g.globalAlpha = a;
      g.globalCompositeOperation = 'multiply';
      g.drawImage(outMap(), B.view.l, B.view.t, B.view.w, B.view.h);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    }
    if (post) post(g);
  };
  const TRANS = [
    [T.EYES, shotEyes, 0], [T.FLY, night(shotFly, () => 1 - ease(span(t, T.PORT2, T.PORT2 + 600))), 0], [T.HOLD, shotGear, 0], [T.RED, shotDoor, 0],
    [T.OUT, night(shotOut), 320], [T.FALL, night(shotFall), 500], [T.CASTLE, night(shotCastle), 0], [T.CHASE, night(shotChase), 600],
    [T.BEAMS, night(shotBeams), 600], [T.ALTI, night(shotAlti), 450], [T.CANOPY, night(shotCanopy), 220], [T.LOOKUP, night(shotLookup), 380],
    [T.GLIDE, shotTrain, 600],
  ];
  let off = null;
  function dissolve(g, from, to, k) {
    from(g);
    if (k <= 0.002) return;
    const W = g.canvas.width;
    const H = g.canvas.height;
    if (!off || off.width !== W || off.height !== H) off = canvas(W, H);
    const o = off.getContext('2d');
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalAlpha = 1;
    o.globalCompositeOperation = 'source-over';
    o.fillStyle = '#000';
    o.fillRect(0, 0, W, H);
    to(o);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = k;
    g.drawImage(off, 0, 0);
    g.restore();
  }
  function scene(g) {
    if (t < T.EYES) return;
    let i = TRANS.length - 1;
    while (i > 0 && t < TRANS[i][0]) i--;
    const next = TRANS[i + 1];
    if (next && next[2] && t > next[0] - next[2] / 2) return dissolve(g, TRANS[i][1], next[1], ease(span(t, next[0] - next[2] / 2, next[0] + next[2] / 2)));
    const cur = TRANS[i];
    if (cur[2] && t < cur[0] + cur[2] / 2) return dissolve(g, TRANS[i - 1][1], cur[1], ease(span(t, cur[0] - cur[2] / 2, cur[0] + cur[2] / 2)));
    cur[1](g);
  }
  // The smear: the frame laid over itself a few times, shifted sideways. Only while a whip or a fast move lasts.
  function smear(g) {
    if (blur < 0.03) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const d = Math.max(2, blur * 14 * B.q);
    for (let k = 1; k <= 3; k++) {
      g.globalAlpha = 0.32 * blur;
      g.drawImage(g.canvas, d * k, 0);
      g.drawImage(g.canvas, -d * k * 0.6, 0);
    }
    g.restore();
  }

  return {
    // keys: what's held right now, the game's own bits. Returns 'play'; calls onDone at the end.
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0 : Math.min(100 * ffRate(), now - last);
      last = now;
      const pressed = keys & ~held;
      held = keys;
      const s = Math.max(view.w / DW, view.h / DH);
      const ox = view.l + (view.w - DW * s) / 2;
      const oy = view.t + (view.h - DH * s) / 2;
      B = { a: q * s, e: (ox - view.l) * q, f: (oy - view.t) * q, s, ox, oy, view, q };
      const key = `${view.w},${view.h},${q}`;
      if (key !== sig) {
        sig = key;
        lay = {};
        px = Math.min(q * s * 1.1, 2200 / (DW + M * 2));
        vignette = null;
      }
      // Opened straight from a link there's been no key yet, so no sound: it waits on black for one.
      if (!started) {
        if (!audioReady() && !pressed) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          world(g);
          drawBars(g, view, 1);
          g.font = '600 13px Sora, system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillStyle = '#b9ae97';
          g.fillText(PHONE ? 'Tap to begin' : 'Press any key', view.l + view.w / 2, view.t + view.h / 2);
          g.textAlign = 'left';
          return 'play';
        }
        started = true;
      }
      // The stills, one a frame while it's black.
      if (t < T.EYES) {
        const n = ORDER.find((nm) => !lay[nm]);
        if (n) get(n);
        else if (landReady()) t = Math.max(t + dt, from);
      } else if (!(freeze && t >= from)) t += dt;
      nowT = now;
      // Till the train is on screen, aim the route so the landing comes where play starts (train.js LAND_S).
      if (t < T.GLIDE) trainDev.shift = LAND_S - (now + T.END - t) / 1000;
      // The landing's world for a new screen size (it's made while black at the start).
      if (t >= T.GLIDE && landBack?.sig !== sig) landReady();
      // J moves Harrow's line on: finishes its typing, then ends it and fast-forwards to the next (paint.js takeSkip, Adrian, Nov 23).
      if (pressed & KEY.SHOOT) t += takeSkip();
      kick *= Math.pow(0.9, dt / 16);
      for (const [nm, k] of FREE) if (t > T[k] + 300 && lay[nm]) delete lay[nm];
      sounds();
      // At the end the last picture stays on the canvas: the page fades from it into play.
      if (t >= T.END) {
        finish(true);
        return 'play';
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      blur = 0;
      scene(g);
      smear(g);
      drawTitle(g);
      drawCredits(g);
      // Footfalls on the hold's floor.
      if (t >= T.WALK && t < T.EDGE) {
        const n = Math.floor((((t - T.WALK) / 1000) * WALK_V) / (STRIDE.walk / 2));
        if (n !== stepN) play('woodstep');
        stepN = n;
      }
      world(g);
      // Lightning lighting the whole frame for an instant.
      const fl = Math.max(0, 1 - (t - flashAt) / 180);
      if (fl > 0 && (t < T.HOLD || (t > T.RED && t < T.FALL))) {
        g.fillStyle = `rgba(200,215,255,${(fl * 0.25).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      if (!vignette) {
        vignette = canvas(view.w * q * 0.5, view.h * q * 0.5);
        const vg = vignette.getContext('2d');
        const rr = Math.hypot(vignette.width, vignette.height) / 2;
        const v = vg.createRadialGradient(vignette.width / 2, vignette.height / 2, rr * 0.42, vignette.width / 2, vignette.height / 2, rr);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(0.7, 'rgba(0,0,0,.28)');
        v.addColorStop(1, 'rgba(0,0,0,.7)');
        vg.fillStyle = v;
        vg.fillRect(0, 0, vignette.width, vignette.height);
      }
      // Bars, vignette and grain go over the landing's last second, so the last frame is the game's first.
      const outro = ease(span(t, T.END - 1500, T.END - 200));
      g.globalAlpha = 1 - outro;
      g.drawImage(vignette, view.l, view.t, view.w, view.h);
      g.globalAlpha = 1;
      // Film grain, on a computer only.
      if (!PHONE) {
        if (!grain) {
          const n = canvas(160, 160);
          const ng = n.getContext('2d');
          const img = ng.createImageData(160, 160);
          for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
          }
          ng.putImageData(img, 0, 0);
          grain = g.createPattern(n, 'repeat');
        }
        g.save();
        g.globalAlpha = 0.045 * (1 - outro);
        g.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160));
        g.fillStyle = grain;
        g.fillRect(view.l - 160, view.t - 160, view.w + 160, view.h + 160);
        g.restore();
      }
      // Up from black at the start.
      const fade = t < T.EYES ? 1 : 1 - span(t, T.EYES, T.EYES + 900);
      if (fade > 0) {
        g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      drawBars(g, view, ease(clamp01(t / 700)) * (1 - outro));
      for (let i = 0; i < LINES.length; i++) {
        const [a, b] = LINES[i];
        // Harrow over the radio, as a subtitle over the picture (Adrian, Nov 16: the card covered his face).
        if (t >= a && t < b) drawSubtitle(g, view, HARROW, SAY[i], t - a, b - a, true);
      }
      return 'play';
    },
    skip: () => {
      const next = CHAPTERS.find((c) => t < c - 200);
      if (next === undefined) return finish(false);
      skippedTo = t = next;
    },
    close() {},
  };
}
