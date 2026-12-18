// Area 17's end: Mae escapes (Adrian, Nov 8; docs/mae-escape.md). You beat Mae and Kalpe takes her back; then you bring his crane down.
// 1 The Fall: her last life goes, she drops toward the water in slow motion, her umbrella and petals ahead of her.
// 2 The Grapple: a hook bites the crane's arm overhead, the line snaps taut, Kalpe swings in low over the water, catches her and lands on the bridge.
// 3 The Six: three masked men and three fan girls swing in on grapple lines onto the crane (Adrian, Nov 15); the wide shot: you on the rock, them on the bridge, the six.
// 4 The Talk (Adrian picked set A): "Look at her." ... "No. I'll leave him to them." Then "Fire."
// 5 Gone (Dec 17, Adrian's pick "Over the roof"): "Fire.", and he's away with her over his shoulder, off the bridge, a hook into the great
//    hall's roof, one look back from the ridge; his guard out ahead of him on their lines. Six guns stay on you until he's gone.
// 6 The Wall: the volley; you throw up Bourbon's wall (always, whatever your slots hold). It cracks but stays whole (Adrian, Nov 14: no hole).
// 7 The Idea: no words. You lean out past the wall, the camera whips across the water to the oil cask, a round by your head sends you back.
// 8 The Rifle: back to the wall, the camera right on your hands in the scene: bolt up, back, a round from your belt pressed in, bolt home.
// 9 The Aim: you lean out round the wall again, the laser is on the cask at once. They see the dot and stop. A breath, side on, and the
//    shot (Dec 17, Adrian: no scope and no J; it was a scope view that waited for J).
// 10 The Blast: the cask goes, then the lantern oil deck by deck; all six are thrown into the water.
// 11 The Fall: the crane tips away from you, its arm's stays snap and the hoist drops, the tower breaks into sections and logs, and it all comes
//    down across the water to the right: the arm lies flat over the wreck, a rough bridge for the road on (Adrian: parts of the crane still show).
// 12 Quiet: fire on the water, your wall crumbles, the new bridge. Fade.
// Plays every time (Adrian), K or Skip asks first, J moves the talk on. It runs only on the `now` it's given (`cineNow`). The room is frozen
// underneath (`flee`); the scene draws its own wider arena with no crane (`bakeArena(..., true)`), and the crane, live, so it can fall.
// Adrian's: the whole shot list above and the talk; Nov 14: no hole (you lean out), a laser that's there at once, the reload on you in the
// scene, not a separate picture, and real camera work all through. Mine, unconfirmed: every timing, position, picture, sound and camera move.
import { CREAM, GOLD, INK, KALPE_RED, nameInk, brollySprite, doubled, drawHero, outlined, sniperReach, sprite, stamp, stampHero, stampPose, stampTyped, star, typedMs, typedRows } from './heroes.js';
import { BOURBON, DID, FAN_GUARD, KEY, MAE, MAPS, MASKED, NINJA, PISTOL, SNIPER, SNIPER_GUN, STEPS_PER_SEC, WALL_STEPS, movePlayer, useMap } from './sim.js';
import { O as RIG, airPose, runPose, stand, walkPose } from './sniper.js';
import { EAVES_BARREL, EAVES_LANTERNS, LAVA_Y, SHAKE_ROOM, bakeArena, eavesSun, setEavesCrane } from './art.js';
// The crane as the rebuilt Five Eaves paints it (Dec 11), so the falling one matches the fight's.
import { arm as eavesArmArt, barrel as eavesBarrel, drawHoist, hoist as eavesHoistArt, hoistLast, lantern as stampEavesLantern, tower as eavesTowerArt } from './eaves.js';
import { drawBars } from './entrance.js';
import { drawLens } from './filmfx.js';
import { PHONE, sawLine, typedWhole } from './paint.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';
import { kalpeArm } from './kalpe.js';
import { litHero } from './larchfall.js';

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

// A simple seeded random, so the volley and the wreck are the same every time. The seed stays positive.
function seededRand(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const EAVES = MAPS.findIndex((m) => m.name === 'The Five Eaves');
// How much further right than the arena the scene can look: the crane comes down past the arena's edge.
const EXTRA = 560;
// And further left, so you can stand in the middle of your own close shots (Dec 17; they were pinned to the arena's edge).
const WEST = 260;
const FLOOR = 420;
const WATER = LAVA_Y;
// You on the rock, your wall in front of you, Kalpe's spot on the bridge.
const YOU = { x: 64, y: FLOOR };
const WALL_X = 98;
const KX = 440;
// The hook bites the crane arm's lower chord over the gap right of the bridge. Hand to feet, hanging.
const ANCHOR = { x: 680, y: 95 };
const ROPE = 347;
const HANG = 52;
const TH0 = (70 * Math.PI) / 180;
const TH1 = (-42 * Math.PI) / 180;
const BAR = EAVES_BARREL;
// Leaning out past the wall's edge: where your feet go and how far you lean (turned about your feet). Back to the wall to load.
const PEEK_X = 76;
const LEAN = 0.3;
const BACK_X = 70;
// The rifle in your hands, in your own units facing right: its middle and its tilt while you load it, and while you aim (kept level).
// It's drawn at half the size of its own picture (drawRifle), so its muzzle is 25 in front of its middle.
const REL = { x: 12, y: -19, a: -0.18 };
const AIMED = { x: 14, y: -18 };
// Where your hand goes for the round: the belt.
const POUCH = { x: 5, y: -11 };
// px per ms, and px per ms².
const BULLET = 2;
const G = 0.0012;
const PETAL = '#c43a3a';
// From your shoulder to the rifle's muzzle, held up at the shoulder (the game's hold).
const MUZ = 40;

// The talk, Adrian's pick (set A), rewritten Nov 13 (Adrian: "She came at me first" read like a schoolyard). Mine, unconfirmed: the new
// wording of lines 2, 4, 6 and 7. Shown as film subtitles in the bottom bar, not bubbles. Each line keeps its full reading time, then a beat.
const READ = (s) => 1100 + s.length * 65;
const TALK = [
  ['k', 'Look at her.'],
  ['you', 'She stood in front of you. Her choice.'],
  ['k', 'In our home. On my bridge. Over our water.'],
  ['you', 'Your name is on the same list.'],
  ['k', 'Then come and cross it out. Every blade I own will be waiting.'],
  ['mae', 'Kalpe. Leave him.'],
  ['k', 'I won’t touch him. They will.'],
  ['k', 'Fire.'],
];
const TALK_AT = 7300;
const LINES = [];
{
  let at = TALK_AT;
  for (const [who, text] of TALK) {
    LINES.push({ who, text, at, show: READ(text) + 300 });
    at += READ(text) + 550;
  }
}

// Ms from the start.
const T = {
  BARS: 500,
  UMBRELLA: 1000,
  HOOK: [1350, 1650],
  BITE: 1650,
  TAUT: 1950,
  SWING: [1950, 3650],
  LAND: 4100,
  RISE: [4250, 4900],
  SONG: 4700,
  TALK: TALK_AT,
  FIRE: LINES[7].at,
};
// ---------- Your way back to the rock ----------
// Dec 17 (Adrian: "I'm standing on an isolated rock on the cutscene but not on the gameplay"): the film starts from wherever you stood
// when she went down, and you run, jump and dash back to the rock by the game's own rules (sim.js movePlayer) on the arena's floors, keys
// pressed by where you are as a bot would; one row a game step. null if there's no way (then you start on the rock, as before).
export function planHome(from) {
  useMap(EAVES);
  const F = MAPS[EAVES].platforms;
  const ok = from && Number.isFinite(from.x) && Number.isFinite(from.y) && from.y < WATER - 20 && from.x > 30 && from.x < 1000;
  const p = { id: 0, hero: SNIPER, h2: null, gun: PISTOL, x: ok ? from.x : 300, y: ok ? from.y : FLOOR, f: from?.f || 1, vx: 0, vy: 0, g: false, j: 2, b: 0, dc: 0, ds: 0, i: 0, n: 0 };
  const rows = [];
  let dashed = false;
  // Too near an edge to clear the gap from a standstill: back off a few steps for a run at it, as anyone would.
  let backup = 0;
  let backed = false;
  for (let k = 0; k < STEPS_PER_SEC * 10; k++) {
    const pl = p.g ? F.find((q) => Math.abs(q.y - p.y) < 0.5 && p.x + 12 > q.x && p.x - 12 < q.x + q.w) : null;
    const home = pl === F[0];
    const dir = Math.sign(YOU.x - p.x) || 1;
    let keys = home && Math.abs(p.x - YOU.x) < 3 + Math.abs(p.vx) * 2.5 ? 0 : dir < 0 ? KEY.LEFT : KEY.RIGHT;
    const ahead = p.x + dir * 26;
    const under = (y) => F.some((q) => q.y > y && ahead > q.x - 6 && ahead < q.x + q.w + 6);
    if (pl && !home) {
      const edge = dir < 0 ? p.x - pl.x : pl.x + pl.w - p.x;
      if (!backed && edge < 50 && Math.abs(p.vx) < 3 && !under(pl.y) && pl.w > 100) {
        backed = true;
        backup = Math.round((70 - edge) / 4);
      }
      if (backup > 0) {
        backup--;
        keys = dir < 0 ? KEY.RIGHT : KEY.LEFT;
      } else if (edge < 14 && !under(pl.y)) keys |= KEY.JUMP;
      // One dash down a long clear run, the way you'd cover it in a fight.
      if (!dashed && edge > 210 && Math.abs(p.x - YOU.x) > 260 && Math.abs(p.vx) > 5) {
        keys |= KEY.DASH;
        dashed = true;
      }
    }
    // In the air: the second jump (or the dash) only once going on as you are would put you in the water: tried ahead by the same rules.
    if (!p.g && p.vy > 0 && !(p.b & KEY.JUMP)) {
      const q = { ...p };
      let wet = true;
      for (let n = 0; n < 60; n++) {
        movePlayer(q, keys & ~KEY.JUMP);
        if (q.g) {
          wet = false;
          break;
        }
        if (q.y > WATER) break;
      }
      if (wet && p.j > 0) keys |= KEY.JUMP;
      else if (wet && p.dc === 0 && !p.ds) keys |= KEY.DASH;
    }
    const did = movePlayer(p, keys);
    rows.push({ x: p.x, y: p.y, f: p.f, vx: p.vx, vy: p.vy, g: p.g, j: p.j, ds: p.ds, did });
    if (p.y > WATER) return null;
    if (home && p.g && Math.abs(p.vx) < 0.15 && Math.abs(p.x - YOU.x) < 30) return rows;
  }
  return null;
}

// ---------- Ropes ----------
// A grapple line that sags, swings, goes taut and falls as a rope does (Dec 17, Adrian: "grapple hook physics"): its points stepped by
// Verlet, its length held by a few passes, each end pinned to whatever holds it (a hook, a hand) or left to fall. Mine.
function makeRope(len, a, b = a, n = 18) {
  const p = Array.from({ length: n }, (_, i) => {
    const x = mix(a.x, b.x, i / (n - 1));
    const y = mix(a.y, b.y, i / (n - 1));
    return { x, y, px: x, py: y };
  });
  return { p, seg: len / (n - 1), len };
}
function stepRope(r, dt, a, b) {
  for (let left = dt; left > 0; left -= 16) {
    const h = Math.min(16, left);
    for (const q of r.p) {
      const vx = (q.x - q.px) * 0.985;
      const vy = (q.y - q.py) * 0.985;
      q.px = q.x;
      q.py = q.y;
      q.x += vx;
      q.y += vy + G * h * h;
    }
    const n = r.p.length;
    for (let it = 0; it < 12; it++) {
      if (a) Object.assign(r.p[0], { x: a.x, y: a.y });
      if (b) Object.assign(r.p[n - 1], { x: b.x, y: b.y });
      for (let i = 0; i < n - 1; i++) {
        const p = r.p[i];
        const q = r.p[i + 1];
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const c = (d - r.seg) / d / 2;
        const pa = i === 0 && a ? 0 : 1;
        const qb = i === n - 2 && b ? 0 : 1;
        const w = pa + qb || 1;
        p.x += (dx * c * 2 * pa) / w;
        p.y += (dy * c * 2 * pa) / w;
        q.x -= (dx * c * 2 * qb) / w;
        q.y -= (dy * c * 2 * qb) / w;
      }
    }
  }
}
function drawLine(g, r, alpha = 1, light = '#3a3f4a', w = 1) {
  if (alpha <= 0) return;
  g.globalAlpha = alpha;
  g.lineJoin = 'round';
  for (const [c, lw] of [[INK, 2.8 * w], [light, 1.2 * w]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(r.p[0].x, r.p[0].y);
    for (let i = 1; i < r.p.length - 1; i++) g.quadraticCurveTo(r.p[i].x, r.p[i].y, (r.p[i].x + r.p[i + 1].x) / 2, (r.p[i].y + r.p[i + 1].y) / 2);
    g.lineTo(r.p.at(-1).x, r.p.at(-1).y);
    g.stroke();
  }
  g.globalAlpha = 1;
}
// A grapnel: three iron prongs, turned to a, lit on their outside curve.
function drawHook(g, x, y, a, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 3.4], ['#8a8f99', 1.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (const k of [-1, 0, 1]) {
      g.moveTo(0, 0);
      g.quadraticCurveTo(k * 6, -2, k * 7, -8);
    }
    g.moveTo(0, 0);
    g.lineTo(0, 5);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.restore();
}

// Where the swing passes the bottom of its arc, which is where he takes her.
T.CATCH = T.SWING[0] + (Math.acos(1 - 2 * (TH0 / (TH0 - TH1))) / Math.PI) * (T.SWING[1] - T.SWING[0]);
// Dec 17 (Adrian): he lays her on the deck as he lands and stays by her; up on his feet for "In our home ...".
T.LAY = [T.LAND + 450, T.LAND + 1250];
T.STAND = LINES[2].at - 600;
// "Fire." over his shoulder as he turns to go (Dec 17: no smoke bomb; Adrian's pick "Over the roof"). Over his shoulder with her, along the
// bridge, off its end, a hook into the great hall's roof, reeled up onto it, one look back from the ridge, gone over it. His guard goes
// first, off the bridge's end on their own lines. The six hold their guns on you until he's gone. Every time and place mine.
// Dec 17 (Adrian: "bring back the smokes"): a smoke bomb at his feet on "Fire."; in it he takes her up, turns and runs out of it.
T.SMOKE = T.FIRE + 650;
T.PICK = [T.SMOKE + 200, T.SMOKE + 420];
T.TURN = T.SMOKE + 300;
T.GUNS = T.FIRE + 450;
T.RUN = [T.SMOKE + 520, T.SMOKE + 1570];
T.LEAP = T.RUN[1];
T.THROW = T.LEAP + 50;
T.BITE2 = T.LEAP + 300;
T.REEL = [T.BITE2, T.BITE2 + 950];
T.ROOF = T.REEL[1];
// Dec 17 (Adrian: "the crane blocks their faces"): the look back is on the slope where he lands, clear of the tower and the arm; only then
// up to the ridge and away behind the tower.
T.LOOK = [T.ROOF + 250, T.ROOF + 1250];
T.UP = [T.ROOF + 1350, T.ROOF + 1850];
T.OVER = [T.ROOF + 1850, T.ROOF + 2450];
const V = T.OVER[1] + 700;
// Two moments with one name would quietly overwrite each other (it froze the camera once), so a taken name throws.
const moreT = (o) => {
  for (const k in o) if (k in T) throw new Error(`rescue.js: T.${k} is taken`);
  Object.assign(T, o);
};
moreT({
  V,
  WALL: V + 420,
  PEEK: [V + 4500, V + 4750],
  PUSH: [V + 4950, V + 5350],
  DUCK: V + 6400,
  EYE: V + 7200,
  SPIN: [V + 7700, V + 8100],
  INSERT: [V + 8200, V + 12400],
  AIM: [V + 12400, V + 12700],
  // Adrian, Nov 14: a laser is there at once.
  LASER: [V + 12950, V + 13010],
  DOT: V + 13600,
  NOTICE: V + 14100,
  STOP: V + 14700,
  CLOSE: V + 15300,
  SHOT: V + 16500,
});
const S = T.SHOT;
moreT({
  // Dec 17 (Adrian: no J, no scope): it fires by itself, side on, and the round crosses the water before the cask goes.
  BOOM: S + 340,
  CHAIN: [S + 650, S + 1000, S + 1300],
  LEAN: [S + 500, S + 1700],
  TIP: [S + 1600, S + 3300],
  SNAP: S + 2700,
  BREAK: S + 3300,
  ASHES: S + 6500,
  // Dec 17: everything from here on 1.2 s sooner, the wreck held too long.
  QUIET: S + 7800,
  // Adrian, Nov 14: you punch your wall and it bursts. The rifle goes, you square up, wind back, hit (CRUMBLE).
  STOW: S + 7950,
  WIND: [S + 8180, S + 8320],
  CRUMBLE: S + 8400,
  FINAL: S + 11100,
  FADE: [S + 13400, S + 15400],
  DONE: S + 15700,
});
// Time runs slow round the punch: stopped dead for a beat as it lands, then a slow burst, back to full speed.
const slowmo = (t) => (t < T.CRUMBLE ? 1 : t < T.CRUMBLE + 130 ? 0 : mix(0.18, 1, ease(span(t, T.CRUMBLE + 130, T.CRUMBLE + 1500))));
// Where your fist lands on the wall's near face.
const FIST = { x: WALL_X - 15, y: FLOOR - 28 };
// Floors pieces can land on and stay (the rock you stand on, the bridge); the rest go in the water.
const LAND = [[50, 120], [250, 630]];
// The wall's pieces: a jittered grid over its picture (wall units, feet at 0), some cells split corner to corner. Seeded, so they tile.
// edges: which sides are breaks (drawn dark), not the wall's own outline.
const WALL_BITS = (() => {
  const r = seededRand(5521);
  const xs = [-18, -6, 6, 18];
  const ys = [-86, -68, -50, -33, -16, 0];
  const grid = xs.map((x, i) => ys.map((y, j) => ({ x: x + (i % 3 ? (r() - 0.5) * 8 : 0), y: y + (j % 5 ? (r() - 0.5) * 9 : 0) })));
  const rim = (p, q) => (p.x === q.x && Math.abs(p.x) === 18) || (p.y === q.y && (p.y === -86 || p.y === 0));
  const out = [];
  const bit = (pts, row) => {
    const c = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
    out.push({ poly: pts.map((p) => ({ x: p.x - c.x, y: p.y - c.y })), edges: pts.map((p, k) => !rim(p, pts[(k + 1) % pts.length])), c, row, r: r() });
  };
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 5; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      if (r() < 0.55) {
        bit([a, b, c], j);
        bit([a, c, d], j);
      } else bit([a, b, c, d], j);
    }
  return out;
})();
// Cracks racing out from your fist in the beat before it goes: angle, length.
const CRACKS = [[-1.1, 16], [-0.6, 24], [-0.2, 28], [0.25, 26], [0.7, 22], [1.15, 15], [-1.5, 12]];
// The reload's beats, from its start: bolt up, back, hand to the belt, the round in, hand to the bolt, home, down, a sheen down the barrel.
const R = { UP: [600, 740], BACK: [800, 1050], POUCH: [1050, 1350], ROUND: [1400, 2000], HAND_OUT: [2050, 2300], FWD: [2300, 2520], DOWN: [2540, 2660], SHEEN: [2900, 3500] };

// The six: [hero, x, feet, when their hook bites]. All swing in on grapple lines (swinger); one lands on the hanging platform.
// fly: where the blast throws them into the water, how high, how long, how much they turn. pose: how each stands until the guns come up.
const AG = [
  { hero: MASKED, x: 778, y: 345, at: 5000, pose: 'crouch', fly: { at: T.BOOM + 60, x: 670, h: 90, d: 1300, spin: -9 } },
  { hero: MASKED, x: 792, y: 270, at: 5220, pose: 'blade', fly: { at: T.CHAIN[1] + 40, x: 705, h: 130, d: 1500, spin: -8 } },
  { hero: MASKED, x: 828, y: 195, at: 5440, pose: 'star', fly: { at: T.CHAIN[2] + 40, x: 1210, h: 200, d: 1800, spin: 10 } },
  { hero: FAN_GUARD, x: 880, y: 345, at: 5750, pose: 'fanup', fly: { at: T.BOOM + 90, x: 1000, h: 150, d: 1500, spin: 11 } },
  { hero: FAN_GUARD, x: 862, y: 270, at: 5950, pose: 'fanfront', fly: { at: T.CHAIN[1] + 70, x: 1090, h: 170, d: 1700, spin: 9 } },
  { hero: FAN_GUARD, x: 440, y: 205, at: 6150, pose: 'fanlow', fly: { at: T.SNAP, x: 655, h: 60, d: 1150, spin: -7 } },
];
// Adrian, Nov 13: his guard on the bridge while they talk, so he looks defended: one left of him, two right, one crouched on the gate's beam
// over him. They come in as he lands and go in the same smoke as him and Mae. Mine, unconfirmed: spots, entries, poses.
// Dec 17: all of them right of him, out of your line (one stood in the laser's path), the fourth crouched on the gate's roof.
const BRIDGE = [
  { x: 600, y: FLOOR, at: T.LAND + 250 },
  { x: 520, y: FLOOR, at: T.LAND + 420 },
  { x: 560, y: FLOOR, at: T.LAND + 600 },
  { x: 488, y: 345, at: T.LAND + 800 },
];

// Adrian, Nov 15: his people come in on grapple lines like he does (duel.js `swingOf`), not out of thin air. Ms on the line; mine.
const SWING_IN = 700;
const landOf = (a) => a.at + SWING_IN;

// ---------- The crane, coming down ----------
// The tower turns about its right foot as the shattered base sinks under it: a slow lean, then faster and faster.
const P0 = { x: 905, y: 392 };
function towerPose(t) {
  const u = span(t, ...T.TIP);
  return { a: 0.08 * ease(span(t, ...T.LEAN)) + 0.67 * u * u, py: P0.y + 70 * ease(span(t, T.BOOM, T.BREAK)) };
}
function towerPt(pose, x, y) {
  const dx = x - P0.x;
  const dy = y - P0.y;
  const c = Math.cos(pose.a);
  const s = Math.sin(pose.a);
  return { x: P0.x + dx * c - dy * s, y: pose.py + dx * s + dy * c };
}

// The tower's sprite, cut into sections by height. The base section (with the bottom deck) is blown apart, so it only draws until the blast.
const TOWER_BOX = [700, 76, 262, 456];
const BASE = [390, 532];
const BANDS = [
  [318, 390],
  [243, 318],
  [168, 243],
  [76, 168],
];
// How each section lies once it settles, partly under the water: its centre's x from where it lands, its depth, its angle.
const BAND_REST = [
  { dx: -6, y: WATER + 22, a: 1.52 },
  { dx: 0, y: WATER + 16, a: 1.63 },
  { dx: 6, y: WATER + 12, a: 1.44 },
  { dx: 10, y: WATER + 4, a: 1.33 },
];
// Where fire catches on each section, and when (the oil in each deck's lanterns).
const BAND_FIRE = [
  [[760, 349], [900, 349]],
  [[780, 274], [878, 274]],
  [[800, 199], [858, 199]],
  [[812, 177]],
];
const BAND_LIT = [T.CHAIN[0], T.CHAIN[1], T.CHAIN[2], T.CHAIN[2] + 200];
const ARM_C = { x: 683, y: 92 };
const HOIST_C = { x: 440, y: 160 };

// Precomputed flights: where each piece is when it lets go, how fast, when it lands and where it settles.
function flight(lc, tr, kick, settle) {
  const p1 = towerPt(towerPose(tr), lc.x, lc.y);
  const p0 = towerPt(towerPose(tr - 10), lc.x, lc.y);
  const a0 = towerPose(tr).a;
  // It keeps the tower's turn, plus its own.
  const aw = (a0 - towerPose(tr - 10).a) / 10;
  const vx = (p1.x - p0.x) / 10 + kick.x;
  const vy = (p1.y - p0.y) / 10 + kick.y;
  const ty = settle.y;
  const land = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, ty - p1.y))) / G;
  const landX = p1.x + vx * land;
  const w = aw + (kick.w ?? 0);
  return { tr, x0: p1.x, y0: p1.y, vx, vy, a0, land, landX, landY: ty, w, rest: { x: landX + (settle.dx ?? 0), y: settle.y, a: settle.a ?? a0 + w * land + 0.25 } };
}
const PIECES = [
  ...BANDS.map(([y0, y1], i) => ({ k: 'band', i, y0, y1, lc: { x: 830, y: (y0 + y1) / 2 }, f: flight({ x: 830, y: (y0 + y1) / 2 }, T.BREAK, { x: 0.012 * i, y: -0.03 * i, w: [0.0003, -0.0002, 0.0004, 0.0006][i] }, BAND_REST[i]) })),
];
// The arm lands last, flat across the wreck, right side up: the bridge. Its turn is set so it comes down nearly level.
{
  const f = flight(ARM_C, T.SNAP, { x: 0.1, y: -0.22 }, { y: WATER - 22, dx: 10, a: 0.04 });
  f.w = (0.12 - f.a0) / f.land;
  PIECES.push({ k: 'arm', lc: ARM_C, f });
}
// The hoist drops when the stays go, and sinks by the stumps.
PIECES.push({ k: 'hoist', lc: HOIST_C, f: flight(HOIST_C, T.SNAP, { x: 0, y: -0.05, w: 0.0025 }, { y: WATER + 34 }) });
const ARM_FIRE = [[560, 90], [720, 90], [905, 120]];
const SETTLE = 700;

function piecePose(p, t) {
  const f = p.f;
  if (t < f.tr) {
    const pose = towerPose(t);
    const c = towerPt(pose, p.lc.x, p.lc.y);
    return { x: c.x, y: c.y, a: pose.a, flying: false, landed: false };
  }
  const tau = t - f.tr;
  if (tau < f.land) return { x: f.x0 + f.vx * tau, y: f.y0 + f.vy * tau + 0.5 * G * tau * tau, a: f.a0 + f.w * tau, flying: true, landed: false };
  const u = easeOut(span(tau - f.land, 0, SETTLE));
  const la = f.a0 + f.w * f.land;
  const bob = Math.sin(t / 650 + p.lc.y) * 1.2 * u;
  return { x: mix(f.landX, f.rest.x, u), y: mix(f.landY, f.rest.y, u) + bob, a: mix(la, f.rest.a, u), flying: false, landed: true };
}
// A point on a piece, in world units, from where it is in the crane's own picture.
function onPiece(pose, lc, x, y) {
  const c = Math.cos(pose.a);
  const s = Math.sin(pose.a);
  const dx = x - lc.x;
  const dy = y - lc.y;
  return { x: pose.x + dx * c - dy * s, y: pose.y + dx * s + dy * c };
}

// The logs the crane breaks into: twelve from the base in the blast, three from each section as it breaks. Seeded, so the same every time.
const LOGS = (() => {
  const r = seededRand(7717);
  const out = [];
  for (let i = 0; i < 12; i++) {
    const near = i % 2 === 0;
    out.push({ at: T.BOOM, x0: 740 + r() * 180, y0: 405 + r() * 75, vx: near ? r() * 0.12 : 0.2 + r() * 0.26, vy: near ? -0.75 - r() * 0.25 : -0.3 - r() * 0.35, w: (r() - 0.5) * 0.024 });
  }
  PIECES.filter((p) => p.k === 'band').forEach((p) => {
    for (let k = 0; k < 3; k++) out.push({ at: T.BREAK, x0: p.f.x0 + (r() - 0.5) * 40, y0: p.f.y0 + (r() - 0.5) * 30, vx: p.f.vx + (r() - 0.3) * 0.2, vy: p.f.vy - r() * 0.25, w: (r() - 0.5) * 0.02 });
  });
  for (const [i, l] of out.entries()) {
    l.len = 34 + r() * 40;
    l.kind = i % 4;
    l.fire = i % 3 === 0;
    const ty = WATER - 5 - (i % 5 === 0 ? 6 : 0);
    l.land = (-l.vy + Math.sqrt(l.vy * l.vy + 2 * G * Math.max(0, ty - l.y0))) / G;
    l.landX = l.x0 + l.vx * l.land;
    l.landY = ty;
    l.rest = { x: Math.min(1460, l.landX + (r() - 0.5) * 20), y: ty + r() * 2, a: (r() - 0.5) * 0.5 + (r() < 0.2 ? 0.25 : 0) };
  }
  return out;
})();
function logPose(l, t) {
  const tau = t - l.at;
  if (tau < l.land) return { x: l.x0 + l.vx * tau, y: l.y0 + l.vy * tau + 0.5 * G * tau * tau, a: l.w * tau, landed: false };
  const u = easeOut(span(tau - l.land, 0, 900));
  const la = l.w * l.land;
  return { x: mix(l.landX, l.rest.x, u), y: mix(l.landY, l.rest.y, u) + Math.sin(t / 540 + l.x0) * 0.9, a: mix(la, l.rest.a + Math.round((la - l.rest.a) / Math.PI) * Math.PI, u), landed: true };
}

// A critically damped spring on the camera (raid.js `follower`): every shot change is a smooth move, never a cut (Dec 16).
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      v[key] += (w * w * ((target[key] ?? 0) - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

// ---------- Sprites, baked once ----------
const puffSprite = (key, rgb) =>
  sprite(`rsc-${key}`, [-16, -16, 32, 32], (g) => {
    const d = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    d.addColorStop(0, `rgba(${rgb},.85)`);
    d.addColorStop(0.55, `rgba(${rgb},.35)`);
    d.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = d;
    g.fillRect(-16, -16, 32, 32);
  });
const SMOKE = () => puffSprite('smoke', '58,56,60');
const BOMB = () => puffSprite('bomb', '185,188,196');
const STEAM = () => puffSprite('steam', '226,230,236');
// Dec 17: a cool grey; the old tan read as orange smoke in the night.
const DUST = () => puffSprite('dust', '104,104,116');
const FIRE = () =>
  sprite('rsc-fire', [-16, -16, 32, 32], (g) => {
    const d = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    // Dec 17: no edge to it (its .6 at two thirds out drew a ring round every puff).
    d.addColorStop(0, 'rgba(255,248,220,1)');
    d.addColorStop(0.22, 'rgba(255,206,100,.85)');
    d.addColorStop(0.5, 'rgba(240,120,30,.38)');
    d.addColorStop(0.78, 'rgba(200,80,20,.1)');
    d.addColorStop(1, 'rgba(160,50,10,0)');
    g.fillStyle = d;
    g.fillRect(-16, -16, 32, 32);
  });
const GLOW = () =>
  sprite('rsc-glow', [-120, -120, 240, 240], (g) => {
    // Dec 17: falling off smoothly to nothing (its old .22 at half radius read as a hard disc, a "sun").
    const d = g.createRadialGradient(0, 0, 0, 0, 0, 120);
    d.addColorStop(0, 'rgba(255,196,110,.62)');
    d.addColorStop(0.18, 'rgba(255,170,80,.34)');
    d.addColorStop(0.42, 'rgba(255,150,60,.11)');
    d.addColorStop(0.7, 'rgba(255,140,55,.03)');
    d.addColorStop(1, 'rgba(255,130,50,0)');
    g.fillStyle = d;
    g.fillRect(-120, -120, 240, 240);
  });
// The blast's push of air: a soft-edged band of light, no hard line (Dec 17).
const RING = () =>
  sprite('rsc-ring', [-60, -60, 120, 120], (g) => {
    const d = g.createRadialGradient(0, 0, 30, 0, 0, 60);
    d.addColorStop(0, 'rgba(255,226,170,0)');
    d.addColorStop(0.7, 'rgba(255,226,170,.5)');
    d.addColorStop(0.88, 'rgba(255,240,210,.8)');
    d.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = d;
    g.fillRect(-60, -60, 120, 120);
  });
// A flame standing on a burning thing: a dark-rimmed tongue, gold inside, cream at the heart.
const flameSprite = (i) =>
  sprite(`rsc-flame${i}`, [-9, -26, 18, 28], (g) => {
    const lean = [0, 2, -2][i];
    const tongue = (w, h) => {
      g.beginPath();
      g.moveTo(-w, 0);
      g.quadraticCurveTo(-w * 1.1, -h * 0.5, lean, -h);
      g.quadraticCurveTo(w * 1.1, -h * 0.5, w, 0);
      g.quadraticCurveTo(0, w * 0.6, -w, 0);
      g.closePath();
    };
    g.fillStyle = 'rgba(150,40,10,.55)';
    tongue(8, 25);
    g.fill();
    g.fillStyle = '#f07a1e';
    tongue(6.5, 21);
    g.fill();
    g.fillStyle = '#ffc04a';
    tongue(4.4, 15);
    g.fill();
    g.fillStyle = CREAM;
    tongue(2.2, 8);
    g.fill();
  });
// A log off the crane: squared timber, rounded by the blast, a pale cut face at one end, a charred one at the other.
const logSprite = (k, len) =>
  sprite(`rsc-log${k}-${Math.round(len)}`, [-len / 2 - 3, -7, len + 6, 14], (g) => {
    const wood = g.createLinearGradient(0, -4.5, 0, 4.5);
    wood.addColorStop(0, ['#8a6340', '#7a5636', '#6e4c2e', '#7f5a38'][k]);
    wood.addColorStop(1, '#24170c');
    outlined(g, wood, () => g.roundRect(-len / 2, -4.5, len, 9, 3.5), 2);
    g.strokeStyle = 'rgba(20,12,4,.5)';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let x = -len / 2 + 8; x < len / 2 - 6; x += 9 + ((x * 7) % 5)) {
      g.moveTo(x, -2.5);
      g.lineTo(x + 6, -2.5);
    }
    g.stroke();
    outlined(g, '#e3c48c', () => g.ellipse(len / 2 - 1, 0, 2.6, 4.2, 0, 0, TAU), 1.4);
    g.fillStyle = '#120a05';
    g.beginPath();
    g.ellipse(-len / 2 + 1, 0, 2.4, 4, 0, 0, TAU);
    g.fill();
  });
const towerSprite = () => sprite('rsc-tower', TOWER_BOX, (g) => eavesTowerArt(g, false));
const ARM_BOX = [372, 40, 600, 132];
const armSprite = () => sprite('rsc-arm', ARM_BOX, eavesArmArt);
const HOIST_BOX = [380, 70, 120, 160];
const hoistSprite = () => sprite('rsc-hoist', HOIST_BOX, eavesHoistArt);
// A line of the talk as a film subtitle: the speaker small and spaced in gold, the line under it in cream, centred, a dark edge under both
// so they read over the picture as well as the bar. Its origin is the block's middle. Mine, unconfirmed: sizes and spacing.
// A phone's subtitles are bigger (Adrian, Nov 23) and sit lower, with no bars on a phone.
const SUB_S = PHONE ? 1.45 : 1;
const SUB_FONT = `600 ${17 * SUB_S}px Sora, system-ui, sans-serif`; // 600: the Ink mockup's weight (Dec 10)
// A voice over a radio: italic, the way films set a voice that isn't in the room (Adrian, Nov 16: Harrow is "just a radio").
const SUB_RADIO = `italic 500 ${17 * SUB_S}px Sora, system-ui, sans-serif`;
// Nov 30 (Adrian: nothing said who was talking): the name up from 10 px, the box taller to fit it (NAME_Y, ROW_Y).
const SUB_NAME = `700 ${13 * SUB_S}px Sora, system-ui, sans-serif`;
const NAME_Y = 14;
const ROW_Y = 36;
const subMeasure = document.createElement('canvas').getContext('2d');
const subs = new Map();
// Two sprites, the same box: the name (always shown) and the words (typed on, stampTyped).
export const subtitleSprite = (who, text, wide, radio = false) => {
  const key = `rsc-sub|${who}|${text}|${wide}|${radio ? 'r' : ''}`;
  if (!subs.has(key)) subs.set(key, subtitleShape(key, radio ? `${who} · radio` : who, text, wide, radio ? SUB_RADIO : SUB_FONT));
  return subs.get(key);
};
// Every film's subtitles (Adrian, Nov 16): over the picture just above the bottom bar, where films put them, not in the bar.
export function drawSubtitle(g, v, who, text, age, show, radio = false) {
  // &empty (the map card stills, Dec 16, Adrian: no UI at all): no subtitles.
  if (age < 0 || age >= show || (typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty'))) return;
  sawLine(show - age, typedMs(text) - age, text);
  // A phone's stays between the move control and the buttons.
  const { name, words } = subtitleSprite(who, text, Math.round(PHONE ? v.w * 0.62 : Math.min(v.w * 0.86, 680)), radio);
  const x = v.l + v.w / 2;
  const y = v.t + v.h - v.h * (PHONE ? 0.03 : 0.1) - 14 - (name.box[3] + name.box[1]);
  g.globalAlpha = Math.min(1, age / 160, (show - age) / 240);
  stamp(g, name, x, y);
  stampTyped(g, words, x, y, typedWhole(text) ? Math.max(age, typedMs(text)) : age);
  g.globalAlpha = 1;
}
function subtitleShape(key, who, text, wide, font) {
  subMeasure.font = font;
  const rows = [];
  let row = '';
  for (const word of text.split(' ')) {
    const longer = row ? `${row} ${word}` : word;
    if (row && subMeasure.measureText(longer).width > wide - 24 * SUB_S) {
      rows.push(row);
      row = word;
    } else row = longer;
  }
  rows.push(row);
  const h = (ROW_Y - 15 + rows.length * 22) * SUB_S;
  const box = [-wide / 2, -h / 2, wide, h];
  const ys = rows.map((_, i) => -h / 2 + (ROW_Y + i * 22) * SUB_S);
  const name = sprite(`${key}|n`, box, (g) => {
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.font = SUB_NAME;
    g.letterSpacing = `${2.4 * SUB_S}px`;
    g.lineWidth = 3 * SUB_S;
    g.strokeStyle = INK;
    g.strokeText(who.toUpperCase(), 0, -h / 2 + NAME_Y * SUB_S);
    g.fillStyle = nameInk(who);
    g.fillText(who.toUpperCase(), 0, -h / 2 + NAME_Y * SUB_S);
  });
  const words = sprite(`${key}|w`, box, (g) => {
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.font = font;
    g.lineWidth = 4 * SUB_S;
    g.strokeStyle = INK;
    rows.forEach((r, i) => {
      g.strokeText(r, 0, ys[i]);
      g.fillStyle = CREAM;
      g.fillText(r, 0, ys[i]);
    });
  });
  words.rows = typedRows(subMeasure, rows, rows.map((r) => -subMeasure.measureText(r).width / 2), ys, 18 * SUB_S, 24 * SUB_S);
  words.letters = rows.join("").length;
  return { name, words };
}

// A hand-held camera's drift, in world units: two slow swells and a quicker one, never the same twice in a row.
export const handheld = (t, a) => ({ x: a * (Math.sin(t / 377) + 0.5 * Math.sin(t / 133 + 1.7)), y: a * 0.7 * (Math.sin(t / 419 + 0.6) + 0.5 * Math.sin(t / 157 + 2.3)) });

// The rifle in your hands: a point in its own picture's units, in your units (facing right, feet at 0), given where its middle is and its tilt.
const rifleTo = (at, a, rx, ry) => ({ x: at.x + 0.5 * (rx * Math.cos(a) - ry * Math.sin(a)), y: at.y + 0.5 * (rx * Math.sin(a) + ry * Math.cos(a)) });
const rifleFrom = (at, a, hx, hy) => {
  const dx = (hx - at.x) * 2;
  const dy = (hy - at.y) * 2;
  return { x: dx * Math.cos(a) + dy * Math.sin(a), y: -dx * Math.sin(a) + dy * Math.cos(a) };
};
// The bolt at u ms into the reload: how far back, the handle's turn, and its knob, in the rifle's units.
function boltAt(u) {
  const back = ease(span(u, ...R.BACK)) * (1 - ease(span(u, ...R.FWD)));
  const up = ease(span(u, ...R.UP)) * (1 - ease(span(u, ...R.DOWN)));
  const x = -14 - back * 10;
  const r = mix(1.25, -0.25, up);
  return { x, r, knob: { x: x + 1 - 7.6 * Math.sin(r), y: -2.5 + 7.6 * Math.cos(r) } };
}
// The round: out of the belt, over the open port, pressed in; then the bolt runs over it. Rifle units, or null.
function roundAt(u) {
  if (u < R.ROUND[0] || u >= R.FWD[1]) return null;
  const from = rifleFrom(REL, REL.a, POUCH.x, POUCH.y);
  const come = easeOut(span(u, R.ROUND[0], R.ROUND[0] + 350));
  const press = ease(span(u, R.ROUND[0] + 350, R.ROUND[1]));
  return { x: mix(mix(from.x, -1, come), -1, press), y: mix(mix(from.y, -12, come), -2.6, press) };
}
// Your hands while you load: the far one holds it under the receiver, the near one works the bolt and fetches the round. Your units.
function reloadHands(u) {
  const to = (rx, ry) => rifleTo(REL, REL.a, rx, ry);
  const go = (a, b, u0, u1) => {
    const k = ease(span(u, u0, u1));
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) };
  };
  const grip = to(-15, 5);
  const b = boltAt(u);
  const knob = to(b.knob.x, b.knob.y);
  const rnd = roundAt(u);
  let near;
  if (u < R.UP[0]) near = go(grip, knob, R.UP[0] - 250, R.UP[0]);
  else if (u < R.BACK[1]) near = knob;
  else if (u < R.ROUND[0]) near = go(knob, POUCH, ...R.POUCH);
  else if (u < R.HAND_OUT[0]) near = to(rnd.x, rnd.y - 2.5);
  else if (u < R.FWD[0]) near = go(to(-1, -5), knob, ...R.HAND_OUT);
  else if (u < R.DOWN[1]) near = knob;
  else near = go(knob, grip, R.DOWN[1], R.DOWN[1] + 260);
  return { far: to(-6, 5), near, round: rnd };
}

// ---------- Mae in Kalpe's arms ----------
// Dec 17, redone (Adrian: "the physics and anatomy of Kalpe carrying Mae is bad"): two real holds on her own body, and the move between.
//  k 0, one arm: his near forearm under her waist, her head and legs down either side of it, so his other hand is free for the rope.
//  k 1, both arms: across his chest on her back, her shoulders in his near arm, her knees over his far one, her head out in front of him
//    under his chin (Dec 17, Adrian: "it blocks his face"; it covered it). Facing you, she's across his chest: no shot past her.
// What hangs free (her lower legs, arms, head, hair) hangs by the world's gravity however his frame is turned (`roll`), and with `sway`, a
// pendulum the film drives from how he moves. o: t, f, k, P (his pose: the game's stand, run or air frames), up (far hand up a rope),
// roll, sway, wake (her head up at him), nod, alpha, color. His feet at 0,0. Returns her head's middle, in the caller's frame.
const HOLDS = [
  { hip: [6, -33], torso: [0.95, 0.3], thigh: [-0.8, 0.6], near: [8, -31], neck: 0.6 },
  { hip: [7, -26], torso: [0.97, -0.24], thigh: [-0.97, 0.18], near: [15, -25], far: [-5, -25], neck: 0.9 },
];
const nrm = ([x, y]) => {
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const turnV = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const lerpV = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
export function drawCarry(g, o) {
  const f = o.f;
  const k = ease(clamp01(o.k ?? 0));
  const B = 1.1; // kalpe.js BUFF: his body is drawn 1.1x
  const P = { ...(o.P ?? stand()), face: o.face ?? 'cold' };
  P.tilt = (P.tilt ?? 0) + (o.nod ?? 0) * 0.14;
  // A point held against his body, in his own units from his standing hip: turned with his lean, down with his crouch.
  const body = ([x, y]) => {
    const v = turnV([x * B, (y + RIG.hipH - 0.6) * B], P.lean);
    return [P.hx * B + v[0], P.hy * B + v[1]];
  };
  const at = (key) => lerpV(HOLDS[0][key], HOLDS[1][key], k);
  // The world's down in his frame (facing right), the caller's turn (`roll`) and the sway taken out; extra: turned on from there, + back.
  const sway = o.sway ?? 0;
  const down = (extra = 0) => {
    const w = turnV([0, 1], -(o.roll ?? 0) + sway);
    return turnV([w[0] * f, w[1]], extra);
  };
  // Laid down (Dec 17, Adrian: "put her down instead, like on the floor"): her hips go from his arm to the deck in front of him (`deck`, in
  // his frame), flat on her back; his near hand goes down with her, then back to his side as he rises (`release`).
  const lay = ease(clamp01(o.lay ?? 0));
  const deck = [o.deckX ?? 24, -4.5];
  const hip = lerpV(body(at('hip')), deck, lay);
  const ns = body([RIG.top * 0.35, -RIG.hipH + 0.6 - RIG.torso + 2]);
  const rest = [ns[0] + Math.sin(P.pist[0]) * P.pist[1] * 16.5 * B, ns[1] + Math.cos(P.pist[0]) * P.pist[1] * 16.5 * B];
  const near = lerpV(lerpV(body(at('near')), [hip[0] - 3, hip[1] - 5], lay), rest, clamp01(o.release ?? 0));
  // His far hand: up on the rope, under her knees in both arms, or swinging with his own stride.
  const fs = body([-RIG.top * 0.35, -RIG.hipH + 0.6 - RIG.torso + 1.5]);
  const free = [fs[0] + Math.sin(P.arms[1][0]) * P.arms[1][1] * 16.5 * B, fs[1] + Math.cos(P.arms[1][0]) * P.arms[1][1] * 16.5 * B];
  const far = o.up ? [3 * B, -47 * B] : lerpV(free, body(HOLDS[1].far), k);
  drawHero(g, { hero: NINJA, color: KALPE_RED, x: 0, y: 0, vx: 0, t: o.t, noGun: true, ground: true, alpha: o.alpha, f, pose: P, armOut: true, reach: [far, near] });
  // Her, in his frame, turned so her torso runs along the hold; on one arm she rocks with the sway.
  const wake = clamp01(o.wake ?? 0);
  // On the deck: flat on her back, her head away from him; awake, up on an elbow.
  const T = nrm(lerpV(nrm(lerpV(turnV(HOLDS[0].torso, -sway * f * 0.5), HOLDS[1].torso, k)), lerpV([1, 0.03], [0.82, -0.57], wake), lay));
  const th = Math.atan2(T[0], -T[1]);
  const local = (d) => turnV(d, -th);
  const thigh = local(nrm(lerpV(at('thigh'), [-0.88, -0.45], lay)));
  const shin = local(down(-0.08));
  const knee = [thigh[0] * RIG.thigh, thigh[1] * RIG.thigh];
  const ank = [knee[0] + shin[0] * RIG.shin, knee[1] + shin[1] * RIG.shin];
  // Her knees bend forward: she faces whichever way puts them there.
  const s = knee[0] * ank[1] - knee[1] * ank[0] > 0 ? 1 : -1;
  const mir = ([x, y]) => [x * s, y];
  const hy = -RIG.hipH;
  const legs = [0, 1].map((i) => {
    const q = mir([ank[0] + (i ? -1.2 : 1.2) * s, ank[1] + (i ? 0.7 : 0)]);
    return { x: q[0], y: hy + q[1] + RIG.ankleH, ang: 0.9, st: false };
  });
  const armA = (d) => {
    const v = mir(local(d));
    return Math.atan2(v[0], v[1]);
  };
  const arm0 = armA(down(0.12));
  const arm1 = armA(down(-0.18));
  // Her head: hanging back by its own weight, resting along his arm in both arms, on the deck along her body; awake, up and round to him.
  const lie = nrm(lerpV(nrm(lerpV(down(0.1), T, mix(HOLDS[0].neck, HOLDS[1].neck, k))), T, lay));
  const nv = mir(local(nrm(lerpV(lie, lerpV([0.85, -0.53], [-0.45, -0.89], lay), wake))));
  const headA = Math.max(-1.4, Math.min(1.4, Math.atan2(nv[0], -nv[1])));
  const MP = {
    hx: 0, hy, lean: 0, vx: 0, face: wake > 0.5 ? o.maeFace ?? 'worried' : 'shut', look: 0, headA, tilt: headA * 0.85,
    feet: legs, arms: [[arm1, 0.97], [arm0, 0.97]], pist: [arm0, 0.97, 0], hands: ['open', 'open'],
  };
  g.save();
  g.scale(f, 1);
  g.translate(hip[0], hip[1]);
  g.rotate(th);
  drawHero(g, { hero: MAE, color: o.color, skin: true, noGun: true, x: 0, y: -hy, vx: 0, f: s, t: o.t, alpha: o.alpha, pose: MP, hang: [0.05, 0.1, 0.15, 0.2].map((a, i) => -sway * (1 + i * 0.4) + a * f) });
  const m = g.getTransform();
  g.restore();
  g.save();
  g.scale(f, 1);
  kalpeArm(g, P, near, 0);
  g.restore();
  // Her head's middle and her chest, back in the caller's frame (what your laser stops on).
  const hx = Math.cos(headA) + 10.5 * Math.sin(headA);
  const hyy = -RIG.torso + Math.sin(headA) - 10.5 * Math.cos(headA);
  const back = g.getTransform().inverse();
  const head = back.transformPoint(m.transformPoint({ x: s * hx, y: hyy }));
  const chest = back.transformPoint(m.transformPoint({ x: 0, y: -RIG.torso * 0.6 }));
  return { x: head.x, y: head.y, cx: chest.x, cy: chest.y };
}
const KAL_LOOK = { hero: NINJA, color: KALPE_RED };
// Mae falling on her back, her middle at 0,0: arms, legs and hair all left behind above her. turn: how far over she is.
export function drawFalling(g, { t, turn, color }) {
  const loc = (x, y, n) => [-(Math.cos(turn) * x + Math.sin(turn) * y) * n, (Math.cos(turn) * y - Math.sin(turn) * x) * n];
  const w = (k) => Math.sin(t / 130 + k) * 0.12;
  const hip = [0, -16];
  const feet = [[-0.75, -0.6, 0], [-0.95, -0.15, 1]].map(([x, y, i]) => {
    const a = loc(x + w(i), y, 15);
    return { x: hip[0] + a[0], y: hip[1] + a[1] + 2.2, ang: 0.6, st: false };
  });
  const up = Math.PI - turn;
  const pose = { hx: hip[0], hy: hip[1], lean: 0.1, vx: 0, face: 'shut', look: 0, headA: -0.35, tilt: -0.25, feet, arms: [[up + 0.5 + w(2), 0.95], [up - 0.35 + w(3), 0.95]], pist: [up + 0.5 + w(2), 0.95, 0], hands: ['open', 'open'] };
  g.save();
  g.rotate(turn);
  drawHero(g, { hero: MAE, color, skin: true, noGun: true, x: 0, y: 24, vx: 0, f: -1, t, pose, hang: [0.5, 0.2, 0, -0.15].map((a, i) => up + a + w(i)) });
  g.restore();
}

// A sprite at twice the size, for the film's close shots.
const doublePic = (key, box, paint) => {
  let c;
  doubled(() => (c = sprite(key, box, paint)));
  return c;
};

// c: what the room says. you: your player id. color: Kalpe's side's colour. name: what your bubbles say. quality: the page's pixel scale.
// end: called once, from black.
export function createRescue(c, you, color, name, quality, end) {
  setEavesCrane(true);
  let start = null;
  let last = null;
  let ended = false;
  let skipped = false;
  let youO = null;
  let view = null;
  let wide = null;
  let wideQ = 0;
  const spring = follower();
  let camLast = null;
  // Hand-held drift, knocks and the rifle's kick: added after the spring, so they stay sharp.
  const shake = { x: 0, y: 0 };
  const fired = new Set();
  let seeking = false;
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      // A dev start marks what fired long before it without running it (old bursts would pile up on the still).
      if (!skipped && !(seeking && t - at > 600)) fn();
    }
  };
  const parts = [];
  const booms = [];
  const splashes = [];
  const add = (p) => parts.length < 520 && parts.push(p);
  let lastShotSound = -1e9;
  let lastThunk = -1e9;
  let lastFlinch = -1e9;
  let crackleAt = 0;
  // The wall in pieces once you hit it, and its picture to cut them from.
  let rubble = null;
  let wallImg = null;
  let lastThump = -1e9;
  let lastPlop = -1e9;

  const look = (hero, extra) => ({ hero, color, x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, gun: PISTOL, noGun: false, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0, flashGun: PISTOL, throwing: 0, ...extra });
  // How lit someone is at x, y (Dec 17): the arena's own moon and lanterns, as in the fight, then each blast's light and the fire's.
  const litAt = (x, y, t) => {
    let s = eavesSun(x, y) * 0.8;
    for (const b of booms) s += Math.max(0, 1 - (t - b.at) / 650) * Math.max(0, 1 - Math.hypot(x - b.x, y - b.y) / 1100) * (b.big ? 1.1 : 0.7);
    if (t >= T.BOOM) s += Math.max(0, 1 - Math.hypot(x - 860, y - 420) / 950) * (0.55 + 0.08 * Math.sin(t / 90));
    return clamp01(s);
  };
  // Someone with their feet at x, y, in that light (larchfall.js `litHero`, the fight's own). Off screen: not drawn at all.
  const lit = (g, t, x, y, paint, shade = 0.32) => {
    const m = g.getTransform();
    const k = Math.hypot(m.a, m.b);
    const sx = m.a * x + m.c * (y - 40) + m.e;
    const sy = m.b * x + m.d * (y - 40) + m.f;
    if (sx < -90 * k || sy < -90 * k || sx > g.canvas.width + 90 * k || sy > g.canvas.height + 90 * k) return;
    litHero(g, { x, y }, paint, litAt(x, y - 26, t), shade);
  };
  // A figure drawn turned about its middle, its feet at (x, feet).
  const fig = (g, o, x, feet, rot = 0, sy = 1, pose = null) => {
    g.save();
    g.translate(x, feet - 28);
    if (rot) g.rotate(rot);
    g.translate(0, 28);
    if (sy !== 1) g.scale(1, sy);
    if (pose) stampPose(g, o, pose);
    else stampHero(g, o);
    g.restore();
  };


  // ---------- You, and Kalpe after the swing (Dec 17) ----------
  const STEP = 1000 / STEPS_PER_SEC;
  let REACT = 350;
  let plan;
  const tm = { walk0: 0, walk1: 0, aim: 4800, lower: LINES[5].at + READ(LINES[5].text) * 0.75 };
  function setPlan(rows, from) {
    plan = rows;
    if (rows) {
      rows.from = from;
      REACT = from.ground ? 350 : 0;
      tm.walk0 = REACT + rows.length * STEP;
      tm.walk1 = tm.walk0 + Math.abs(rows.at(-1).x - YOU.x) / 0.075;
      tm.aim = Math.min(T.TALK - 500, Math.max(T.LAND + 150, tm.walk1 + (rows.at(-1).f < 0 || rows.at(-1).x > YOU.x ? 330 : 120)));
    }
  }
  // Where you are on your way back: { x, y, f, vx, vy (px a step, as the rules keep them), g, j, ds }.
  function youAt(t) {
    if (!plan) return { x: YOU.x, y: FLOOR, f: 1, vx: 0, vy: 0, g: true, j: 2, ds: 0 };
    const k = (t - REACT) / STEP;
    if (k < 0) return { x: plan.from.x, y: plan.from.y, f: plan.from.f || 1, vx: 0, vy: 0, g: !!plan.from.ground, j: 2, ds: 0 };
    if (k < plan.length) {
      const i = Math.floor(k);
      const a = i ? plan[i - 1] : { ...plan[0], x: plan.from.x, y: plan.from.y };
      const b = plan[i];
      const u = k - i;
      return { ...b, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) };
    }
    const end = plan.at(-1);
    const u = span(t, tm.walk0, tm.walk1);
    const dir = Math.sign(YOU.x - end.x);
    const walking = u > 0 && u < 1;
    return { x: mix(end.x, YOU.x, u), y: FLOOR, f: t >= tm.walk1 ? 1 : dir || end.f, vx: walking ? dir * 2.5 : 0, vy: 0, g: true, j: 2, ds: 0 };
  }
  // Down on one knee behind the rifle (k 0 standing, 1 down): the game's kneel, the rifle up at the shoulder as the fight holds it.
  const kneelAt = (k) => {
    const P = stand(0.5 + 0.5 * Math.sin((last ?? 0) / 700));
    P.hy = mix(P.hy, -RIG.hipH * 0.58, k);
    P.lean = mix(P.lean, 0.07, k);
    P.feet = [{ x: mix(4, 8, k), y: 0, ang: 0, st: true }, { x: mix(-3, -9, k), y: 0, ang: mix(0, 1.15, k), st: k < 0.5 }];
    P.face = k > 0.3 ? 'focus' : 'calm';
    return P;
  };
  const kneelK = (t) => ease(span(t, tm.aim, tm.aim + 380)) * (1 - ease(span(t, tm.lower + 250, tm.lower + 700)));
  // Kalpe past the swing: { x, y (feet), f, k (0 over his shoulder, 1 in his arms), P (his pose), rope: the reel's hand and turn }.
  const X0 = KX;
  const LEAP_X = 612;
  // The great hall's roof (eaves.js HALL): where his hook bites, where he comes up onto it, its ridge.
  // Measured on the arena's picture (Dec 17): the upper roof's hip runs from about 705,205 up to its ridge at 151; the crane's tower stands in
  // front of it from 785.
  const BITE_AT = { x: 712, y: 210 };
  const ROOF_IN = { x: 735, y: 182 };
  const RIDGE = { x: 760, y: 153 };
  const breathe = (t) => stand(0.5 + 0.5 * Math.sin(t / 640));
  // Up his line: hauled up it to the eave, swinging a little under it, then over the edge in a flip onto the slope.
  function reelAt(u) {
    const a0 = { x: LEAP_X + 0.27 * 300 + 2, y: FLOOR - 0.56 * 300 + 0.5 * G * 300 * 300 - 50 };
    const th0 = Math.atan2(a0.x - BITE_AT.x, a0.y - BITE_AT.y);
    const L0 = Math.hypot(a0.x - BITE_AT.x, a0.y - BITE_AT.y);
    const UP = 0.62;
    if (u < UP) {
      const k = ease(u / UP);
      const th = th0 * (1 - k) * Math.cos(k * 5);
      const L = mix(L0, 12, k);
      return { hand: { x: BITE_AT.x + Math.sin(th) * L, y: BITE_AT.y + Math.cos(th) * L }, rot: -th, L, on: true };
    }
    const v = ease((u - UP) / (1 - UP));
    const h0 = { x: BITE_AT.x, y: BITE_AT.y + 12 };
    const h1 = { x: ROOF_IN.x, y: ROOF_IN.y - HANG };
    const c = { x: BITE_AT.x - 4, y: BITE_AT.y - 40 };
    const q = (a, b, cc) => (1 - v) * (1 - v) * a + 2 * v * (1 - v) * cc + v * v * b;
    return { hand: { x: q(h0.x, h1.x, c.x), y: q(h0.y, h1.y, c.y) }, rot: -TAU * v, L: 12, on: v < 0.2 };
  }
  // Down on one knee (k 0 standing, 1 down), any body on the sniper rig: the game's kneel.
  const kneelOf = (k, br = 0) => {
    const P = stand(br);
    P.hy = mix(P.hy, -RIG.hipH * 0.58, k);
    P.lean = mix(P.lean, 0.16, k);
    P.feet = [{ x: mix(4, 8, k), y: 0, ang: 0, st: true }, { x: mix(-3, -9, k), y: 0, ang: mix(0, 1.15, k), st: k < 0.5 }];
    return P;
  };
  function kalAt(t) {
    if (t < T.LAND || t >= T.OVER[1]) return null;
    if (t < T.RUN[0]) {
      // Down on a knee to lay her on the deck, by her through "Look at her." and your answer, up for the rest; in the smoke, down again
      // and up with her.
      const kn = Math.max(ease(span(t, T.LAY[0] - 150, T.LAY[0] + 300)) * (1 - ease(span(t, T.STAND, T.STAND + 450))), ease(span(t, T.SMOKE, T.SMOKE + 140)) * (1 - ease(span(t, T.PICK[1], T.PICK[1] + 150))));
      const lay = ease(span(t, ...T.LAY)) * (1 - span(t, ...T.PICK));
      const release = ease(span(t, T.LAY[1], T.LAY[1] + 400)) * (1 - span(t, T.PICK[0] - 100, T.PICK[0]));
      return { x: KX, y: FLOOR, f: t < T.TURN ? -1 : 1, k: 0, P: kneelOf(kn, 0.5 + 0.5 * Math.sin(t / 640)), lay, release, kn };
    }
    if (t < T.LEAP) {
      const u = span(t, ...T.RUN);
      const x = X0 + (LEAP_X - X0) * (0.4 * u + 0.6 * u * u);
      return { x, y: FLOOR, f: 1, k: 0, P: runPose(x - X0) };
    }
    if (t < T.BITE2) {
      const u = t - T.LEAP;
      return { x: LEAP_X + 0.27 * u, y: FLOOR - 0.56 * u + 0.5 * G * u * u, f: 1, k: 0, P: airPose(Math.min(1, u / 260) * 0.35, 0), air: true, up: t >= T.THROW + 120 };
    }
    if (t < T.ROOF) {
      const r = reelAt(span(t, ...T.REEL));
      return { x: r.hand.x, y: r.hand.y + HANG, f: 1, k: 0, P: airPose(0.3, 0.35 * Math.sin(Math.PI * span(t, ...T.REEL))), air: true, up: true, rope: r };
    }
    if (t < T.UP[0]) return { x: ROOF_IN.x, y: ROOF_IN.y, f: t >= T.LOOK[0] + 100 && t < T.LOOK[1] ? -1 : 1, k: 0, P: breathe(t), nod: 0.4 * ease(span(t, T.LOOK[0] + 400, T.LOOK[0] + 800)) };
    if (t < T.OVER[0]) {
      const u = ease(span(t, ...T.UP));
      const x = mix(ROOF_IN.x, RIDGE.x, u);
      return { x, y: mix(ROOF_IN.y, RIDGE.y, u), f: 1, k: 0, P: u > 0 && u < 1 ? walkPose(x - ROOF_IN.x) : breathe(t) };
    }
    // Over the ridge and down its far side, sinking out of sight behind it before he reaches the crane's tower (Dec 17, Adrian: the crane
    // covered their faces as he went).
    const u = span(t, ...T.OVER);
    const x = RIDGE.x + 26 * (0.4 * u + 0.6 * u * u);
    return { x, y: RIDGE.y + Math.max(0, x - RIDGE.x - 3) * 3, f: 1, k: 0, P: runPose(x - RIDGE.x), over: true };
  }
  // Her sway on him: a pendulum pushed by how he speeds up and slows (Dec 17, Adrian: "human physics").
  const sway = { a: 0, v: 0, xs: [] };
  function stepSway(t, dt) {
    const k = kalAt(t);
    const x = k ? (k.rope ? k.rope.hand.x : k.x) : t < T.SWING[1] && t > T.CATCH ? handAt(theta(t)).x : null;
    sway.xs.push(x);
    if (sway.xs.length > 3) sway.xs.shift();
    let goal = 0;
    if (dt > 0 && sway.xs.length === 3 && sway.xs.every((v) => v !== null)) {
      const acc = (sway.xs[2] - 2 * sway.xs[1] + sway.xs[0]) / (dt * dt);
      goal = Math.max(-0.9, Math.min(0.9, Math.atan(acc / G) * 0.8));
    }
    const w = TAU / 750;
    for (let left = Math.min(dt, 60); left > 0; left -= 8) {
      const h = Math.min(8, left);
      sway.v += (-w * w * (sway.a - goal) - 2 * 0.22 * w * sway.v) * h;
      sway.a += sway.v * h;
    }
  }
  // The hanging platform on the crane's ropes: where the fight left it, then her landing on it, then the blast (sim.js moveHang's feel).
  const hang0 = hoistLast();
  function hangOff(t) {
    const e = (u, tau) => (u > 0 ? Math.exp(-u / tau) : 0);
    let dx = hang0[0] * Math.exp(-Math.max(0, t) / 1800) * Math.cos(t / 541);
    let dy = hang0[1] * Math.exp(-Math.max(0, t) / 700);
    const u = t - landOf(AG[5]);
    if (u > 0) {
      dy += 2 + e(u, 450) * (6 * Math.sin(u / 95) - 2 * Math.cos(u / 95));
      dx -= 9 * e(u, 2600) * Math.sin(u / 541);
    }
    const b = t - T.BOOM;
    if (b > 0) {
      dx -= 12 * e(b, 1500) * Math.sin(b / 541);
      dy += 3 * e(b, 300) * Math.sin(b / 95);
    }
    return [Math.max(-14, Math.min(14, dx)), dy];
  }
  // A body stamped as the fight stamps it, in the arena's light: the fight's idle, run, jumps, landings and cloth.
  const live = (g, t, o) => lit(g, t, o.x, o.y, (q) => stampHero(q, { j: 2, dash: false, hitAgo: 1e9, cast: null, ...o }));
  // Ropes by name, stepped as they're drawn.
  const ropes = new Map();
  function rope(key, t, len, a, b, from = a, to = b) {
    let r = ropes.get(key);
    if (!r) ropes.set(key, (r = Object.assign(makeRope(len, from, to ?? from), { at: t })));
    const dt = Math.max(0, Math.min(50, t - r.at));
    r.at = t;
    if (len !== r.len) Object.assign(r, { len, seg: len / (r.p.length - 1) });
    if (dt > 0) stepRope(r, dt, a, b);
    else {
      if (a) Object.assign(r.p[0], { x: a.x, y: a.y });
      if (b) Object.assign(r.p.at(-1), { x: b.x, y: b.y });
    }
    return r;
  }
  let maeHead = null;

  // ---------- The volley: every shot, when, from whom, at what ----------
  const shots = (() => {
    const r = seededRand(4471);
    const list = [];
    AG.forEach((a, i) => {
      const stop = T.NOTICE + i * 140;
      for (let at = T.V + 140 + i * 95; at < stop; at += 360 + r() * 320) list.push({ i, at, a: r(), b: r() });
    });
    list.sort((p, q) => p.at - q.at);
    for (const s of list) {
      const a = AG[s.i];
      s.mx = a.x - 27;
      s.my = a.y - 17;
      if (s.at < T.WALL - 160) {
        // Before the wall is up: the rock at your feet, and the water short of it.
        s.kind = s.a < 0.5 ? 'rock' : 'water';
        s.x = s.kind === 'rock' ? YOU.x + 26 + s.b * 20 : 150 + s.b * 80;
        s.y = s.kind === 'rock' ? FLOOR - 2 : WATER;
      } else {
        s.kind = 'wall';
        s.x = WALL_X + 15;
        // While you lean out, they hit high on the wall, clear of your gun.
        const out = (s.at > T.PEEK[0] - 400 && s.at < T.DUCK) || s.at > T.AIM[0] - 400;
        s.y = out ? 350 + s.b * 32 : 352 + s.b * 62;
      }
      s.hit = s.at + Math.hypot(s.x - s.mx, s.y - s.my) / BULLET;
    }
    // The one that sends you back behind the wall: the wall's edge, by your head.
    const a = AG[1];
    const near = { i: 1, a: 0, b: 0, kind: 'wall', x: WALL_X + 15, y: 378, mx: a.x - 27, my: a.y - 17, hit: T.DUCK };
    near.at = T.DUCK - Math.hypot(near.x - near.mx, near.y - near.my) / BULLET;
    list.push(near);
    list.sort((p, q) => p.at - q.at);
    return list;
  })();
  // Where your muzzle is, in the world, as last drawn: the laser and your shot go from here.
  let muzzle = { x: PEEK_X + 44, y: FLOOR - 13 };
  let shotFrom = null;
  const wallHits = (t) => {
    let n = 0;
    for (const s of shots) if (s.kind === 'wall' && s.hit <= t) n++;
    return n;
  };

  // ---------- Effects ----------
  function boom(x, y, size, big = false) {
    booms.push({ x, y, at: start === null ? 0 : last - start, size, big });
    for (let i = 0; i < size / 3; i++) {
      const a = rand(0, TAU);
      const v = rand(0.04, 0.2) * (size / 50);
      add({ k: 'fire', x: x + Math.cos(a) * size * 0.15, y: y + Math.sin(a) * size * 0.15, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.04, life: rand(450, 900), max: 900, s: rand(0.8, 1.6) * (size / 40), grow: 0.0016 });
    }
    for (let i = 0; i < size / 4; i++) add({ k: 'smoke', x: x + rand(-size, size) * 0.4, y: y + rand(-size, size) * 0.3, vx: rand(-0.03, 0.03), vy: -rand(0.02, 0.06), life: rand(1800, 3200), max: 3200, s: rand(1, 2) * (size / 45), grow: 0.0006, delay: rand(150, 500) });
    for (let i = 0; i < size * 0.6; i++) {
      const a = rand(0, TAU);
      const v = rand(0.15, 0.6);
      add({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.15, g: 0.0009, life: rand(400, 900), max: 900 });
    }
    for (let i = 0; i < size / 4; i++) {
      const a = rand(-Math.PI, 0);
      const v = rand(0.12, 0.5);
      add({ k: 'debris', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: G, life: 1800, max: 1800, s: rand(2.5, 6), rot: rand(0, TAU), vr: rand(-0.02, 0.02), c: ['#2a1c10', '#4a321c', '#120a05', '#7a5636'][i % 4] });
    }
  }
  function splash(x, big) {
    splashes.push({ x, at: last - start, big });
    for (let i = 0; i < 10 + big * 18; i++) add({ k: 'spray', x: x + rand(-14, 14) * big, y: WATER - 2, vx: rand(-0.12, 0.12) * (0.6 + big), vy: -rand(0.2, 0.55) * (0.6 + big * 0.5), g: G, life: 900, max: 900 });
  }
  function chips(x, y, n, dir = 1) {
    for (let i = 0; i < n; i++) add({ k: 'chip', x, y, vx: dir * rand(0.04, 0.28), vy: -rand(0.05, 0.3), g: G, life: rand(300, 650), max: 650, s: rand(1.5, 3), rot: rand(0, TAU), vr: rand(-0.03, 0.03), c: ['#8f6a41', '#6b4a2b', '#4f8a3a', CREAM][i % 4] });
    add({ k: 'dust', x: x + dir * 4, y, vx: dir * 0.02, vy: -0.01, life: 420, max: 420, s: rand(0.3, 0.55), grow: 0.0008 });
  }

  // ---------- Where everyone is ----------
  const theta = (t) => {
    const u = span(t, ...T.SWING);
    return TH0 - (TH0 - TH1) * ((1 - Math.cos(Math.PI * u)) / 2);
  };
  const handAt = (th) => ({ x: ANCHOR.x + ROPE * Math.sin(th), y: ANCHOR.y + ROPE * Math.cos(th) });
  // Mae falling: from beside the crane's bottom deck into his arms at the bottom of the swing.
  const maeFall = (t) => {
    const u = clamp01(t / T.CATCH);
    const h = handAt(0);
    return { x: mix(692, h.x, u), y: mix(282, h.y + HANG - 30, u ** 1.7), rot: mix(0.5, 1.35, u) };
  };
  // Kalpe's middle and turn after he lets go, until he lands.
  const flightOf = (t) => {
    const h = handAt(TH1);
    const c0 = { x: h.x + 26 * Math.sin(TH1), y: h.y + 26 * Math.cos(TH1) };
    const u = span(t, T.SWING[1], T.LAND);
    return { x: mix(c0.x, KX, u), y: mix(c0.y, FLOOR - 28, u) - Math.sin(Math.PI * u) * 38, rot: mix(-TH1, -TAU, ease(u)) };
  };

  function sounds(t) {
    once('song', 0, t, () => (setSong('none'), play('drone'), play('heartbeat')));
    once('fall', 250, t, () => play('swoosh'));
    once('umb', T.UMBRELLA, t, () => (play('splash'), splash(708, 0.4)));
    once('hook', T.HOOK[0], t, () => play('hookfly'));
    once('bite', T.BITE, t, () => {
      play('grapplebite');
      Fx.addShake(2);
      for (let i = 0; i < 10; i++) add({ k: 'chip', x: ANCHOR.x + rand(-6, 6), y: ANCHOR.y + 4, vx: rand(-0.1, 0.1), vy: rand(0, 0.1), g: G * 0.5, life: 1400, max: 1400, s: rand(1.2, 2.4), rot: rand(0, TAU), vr: rand(-0.02, 0.02), c: i % 2 ? '#c79a5e' : '#4a321c' });
    });
    once('taut', T.TAUT, t, () => (play('ropetaut'), play('swingwind')));
    once('catch', T.CATCH - 60, t, () => {
      play('splash');
      play('thud');
      splash(handAt(0).x, 0.6);
    });
    once('letgo', T.SWING[1], t, () => play('swoosh'));
    once('land', T.LAND, t, () => {
      play('heavyland');
      Fx.addShake(5);
      for (let i = 0; i < 8; i++) add({ k: 'dust', x: KX + rand(-20, 20), y: FLOOR - 3, vx: rand(-0.06, 0.06), vy: -rand(0.005, 0.02), life: 900, max: 900, s: rand(0.6, 1), grow: 0.0006 });
    });
    once('theme', T.SONG, t, () => setSong('kalpe'));
    [...AG, ...BRIDGE].forEach((a, i) => {
      once(`bite${i}`, a.at, t, () => play('grapplebite'));
      once(`in${i}`, landOf(a), t, () => {
        play('thud');
        if (a.hero === FAN_GUARD) play('fanflick');
        for (let k = 0; k < 5; k++) add({ k: 'dust', x: a.x + rand(-12, 12), y: a.y - 2, vx: rand(-0.04, 0.04), vy: -0.01, life: 600, max: 600, s: rand(0.4, 0.7), grow: 0.0005 });
      });
    });
    once('fire', T.FIRE, t, () => setSong('none'));
    once('guns', T.GUNS, t, () => play('gunsup'));
    // His way out (Dec 17): over his shoulder with her, the run, the hook into the roof, the reel, the roof under his feet.
    // The six's guns come up on you the moment your laser is on him.
    once('sixup', tm.aim + 420, t, () => play('gunsup'));
    once('lay', T.LAY[0], t, () => play('cloth'));
    once('smoke', T.SMOKE, t, () => {
      play('smokebomb');
      play('vanish');
      // A quick, thick burst round the two of them that hides the lift and is thin by the time he runs out of it.
      for (let i = 0; i < 44; i++) add({ k: 'bomb', x: KX - 6 + rand(-34, 30), y: FLOOR - rand(0, 66), vx: rand(-0.05, 0.05), vy: -rand(0.005, 0.03), life: rand(950, 1500), max: 1500, s: rand(1.3, 2.1), grow: 0.0009 });
      for (let i = 0; i < 14; i++) add({ k: 'spark', x: KX - 10, y: FLOOR - 6, vx: rand(-0.3, 0.3), vy: -rand(0.05, 0.35), g: 0.0009, life: 420, max: 420 });
      Fx.addShake(2);
    });
    once('leap', T.LEAP, t, () => (play('cloth'), play('swoosh')));
    once('throw2', T.THROW, t, () => play('hookfly'));
    once('bite2', T.BITE2, t, () => (play('grapplebite'), play('ropetaut')));
    once('reel', T.BITE2 + 120, t, () => play('swingwind'));
    once('roof', T.ROOF, t, () => {
      play('thud');
      play('crack');
      for (let i = 0; i < 7; i++) add({ k: 'dust', x: ROOF_IN.x + rand(-10, 10), y: ROOF_IN.y - 2, vx: rand(-0.04, 0.04), vy: -rand(0.005, 0.02), life: 700, max: 700, s: rand(0.3, 0.55), grow: 0.0005 });
      for (let i = 0; i < 4; i++) add({ k: 'chip', x: ROOF_IN.x + rand(-6, 6), y: ROOF_IN.y, vx: rand(-0.12, 0.04), vy: -rand(0.1, 0.25), g: G, life: 900, max: 900, s: rand(1.2, 2), rot: rand(0, TAU), vr: rand(-0.03, 0.03), c: i % 2 ? '#2a3348' : '#1a2030' });
    });
    once('over', T.OVER[0], t, () => play('swoosh'));
    BRIDGE.forEach((a, i) => {
      // Each of his guard drops a smoke at his feet as he goes.
      once(`gosmoke${i}`, manGo(i).start, t, () => {
        for (let k = 0; k < 10; k++) add({ k: 'bomb', x: a.x + rand(-12, 12), y: a.y - rand(2, 50), vx: rand(-0.04, 0.04), vy: -rand(0.005, 0.025), life: rand(600, 1000), max: 1000, s: rand(0.8, 1.2), grow: 0.0009 });
      });
      once(`go${i}`, manGo(i).leap, t, () => (play('swoosh'), play('hookfly')));
      once(`gobite${i}`, manGo(i).bite, t, () => play('grapplebite'));
    });
    // You: down on a knee, the rifle up, its laser; up again after her line.
    once('kneel', tm.aim, t, () => (play('cloth'), play('equip')));
    once('aimlaser', tm.aim + 320, t, () => play('laseron'));
    once('lower', tm.lower, t, () => play('cloth'));
    once('wall', T.WALL, t, () => {
      play('stonerise');
      play('rumble');
      Fx.addShake(6);
      chips(WALL_X, FLOOR - 4, 14, 1);
      chips(WALL_X, FLOOR - 4, 10, -1);
    });
    once('peek', T.PEEK[0], t, () => play('cloth'));
    once('push', T.PUSH[0], t, () => (play('heartbeat'), play('whip')));
    once('duck', T.DUCK, t, () => {
      play('ricochet');
      Fx.addShake(4);
      chips(WALL_X + 12, 378, 10, -1);
    });
    once('glint', T.EYE, t, () => play('glint'));
    once('equip', T.SPIN[0] + 250, t, () => (play('cloth'), play('equip')));
    once('boltup', T.INSERT[0] + R.UP[0], t, () => play('boltup'));
    once('boltback', T.INSERT[0] + R.BACK[0], t, () => play('boltback'));
    once('round', T.INSERT[0] + R.ROUND[1] - 50, t, () => play('roundin'));
    once('boltshut', T.INSERT[0] + R.FWD[0], t, () => play('boltshut'));
    once('aim', T.AIM[0], t, () => (play('cloth'), play('swoosh')));
    once('laser', T.LASER[0], t, () => play('laseron'));
    once('notice', T.NOTICE + 300, t, () => play('heartbeat'));
    once('breath', T.CLOSE, t, () => play('heartbeat'));
    once('shot', T.SHOT, t, () => (play('snipe'), Fx.addShake(6)));
    once('boom', T.BOOM, t, () => {
      play('barrelboom');
      Fx.addShake(16);
      setEavesCrane(false);
      boom(BAR.x, BAR.y - 14, 80, true);
      boom(BAR.x + 90, BAR.y + 10, 50);
    });
    T.CHAIN.forEach((at, i) =>
      once(`chain${i}`, at, t, () => {
        play('chainboom');
        Fx.addShake(9);
        const pose = towerPose(at);
        for (const k of [i * 2, i * 2 + 1]) {
          const l = EAVES_LANTERNS[k];
          if (!l) continue;
          const p = towerPt(pose, l.x, l.y + 8);
          boom(p.x, p.y, 42);
        }
      }),
    );
    once('groan', T.LEAN[0], t, () => play('cranegroan'));
    once('groan2', T.TIP[0], t, () => (play('cranegroan'), play('creak')));
    once('snap', T.SNAP, t, () => (play('chainsnap'), play('timbersplit'), Fx.addShake(5)));
    once('break', T.BREAK, t, () => (play('timbersplit'), play('crack'), Fx.addShake(7)));
    for (const [i, p] of PIECES.entries())
      once(`land${i}`, p.f.tr + p.f.land, t, () => {
        play('cranesplash');
        if (p.k !== 'hoist') play('steam');
        Fx.addShake(p.k === 'arm' ? 12 : 7);
        splash(p.f.landX, p.k === 'arm' ? 2.2 : 1.4);
        for (let k = 0; k < 3; k++) add({ k: 'steam', x: p.f.landX + rand(-40, 40), y: WATER - 4, vx: rand(-0.02, 0.02), vy: -rand(0.02, 0.04), life: 1300, max: 1300, s: rand(0.6, 1), grow: 0.0006 });
      });
    once('ashes', T.ASHES, t, () => setSong('ashes'));
    once('stow', T.STOW, t, () => play('cloth'));
    once('wind', T.WIND[0], t, () => play('swoosh'));
    once('crumble', T.CRUMBLE, t, () => {
      play('hit');
      play('crack');
      play('thud');
      Fx.addShake(10);
      shatter();
    });
    once('burst', T.CRUMBLE + 130, t, () => (play('crumble'), play('rumble')));
  }

  // Your fist goes through: the wall's picture is cut into its pieces, each thrown away from the fist, the low ones only slumping.
  function shatter() {
    wallImg = document.createElement('canvas');
    wallImg.width = 44 * 3;
    wallImg.height = 92 * 3;
    const c = wallImg.getContext('2d');
    c.setTransform(3, 0, 0, 3, 22 * 3, 89 * 3);
    doubled(() => Fx.drawWall(c, { t: WALL_STEPS - 40, hp: 2, mh: 10, full: WALL_STEPS }, 0, 0, 0));
    rubble = WALL_BITS.map((b) => {
      const x = WALL_X + b.c.x;
      const y = FLOOR + b.c.y;
      const dx = x - FIST.x;
      const dy = y - FIST.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = b.row === 4 ? 0.25 : 1;
      const v = (0.1 + 0.14 * Math.max(0, 1 - d / 70) + b.r * 0.06) * k;
      return { b, x, y, vx: (dx / d) * v + 0.04 * k, vy: (dy / d) * v - (0.12 + b.r * 0.1) * k, a: 0, w: (b.r - 0.5) * 0.03 * k, rest: false, wet: false, sunk: 0 };
    });
    // Dust and moss bursting out of it, hanging in the slow beat.
    for (let i = 0; i < 9; i++) add({ k: 'dust', x: FIST.x + rand(0, 30), y: FIST.y + rand(-34, 30), vx: rand(0.02, 0.14), vy: rand(-0.07, 0.02), life: 1800, max: 1800, s: rand(0.8, 1.7), grow: 0.0011 });
    chips(FIST.x + 12, FIST.y, 22, 1);
    for (let i = 0; i < 16; i++) {
      const a = rand(-1.3, 1.1);
      const v = rand(0.15, 0.5);
      add({ k: 'debris', x: FIST.x + 4, y: FIST.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: G, life: 1800, max: 1800, s: rand(1.5, 3.5), rot: rand(0, TAU), vr: rand(-0.02, 0.02), c: ['#6b4a2b', '#856039', '#4f8a3a', '#2a1a0c'][i % 4] });
    }
  }
  function stepRubble(dt) {
    if (!rubble) return;
    for (const p of rubble) {
      if (p.rest) continue;
      if (p.wet) {
        p.sunk += dt;
        p.y += 0.02 * dt;
        continue;
      }
      p.vy += G * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.w * dt;
      if (p.vy > 0 && p.y + 5 > FLOOR && p.y - p.vy * dt + 5 <= FLOOR + 1 && LAND.some(([a, b]) => p.x > a && p.x < b)) {
        // Down on a floor: a bounce or two, then it stays.
        p.y = FLOOR - 5;
        if (p.vy < 0.08) p.rest = true;
        else {
          if (!skipped && p.vy > 0.15 && last - lastThump > 90) {
            lastThump = last;
            play('thud');
          }
          p.vy *= -0.32;
          p.vx *= 0.55;
          p.w *= 0.5;
        }
      } else if (p.y > WATER) {
        p.wet = true;
        if (last - lastPlop > 130) {
          lastPlop = last;
          splash(p.x, 0.12 + p.b.r * 0.1);
        }
        if (!skipped && last - lastThump > 90) {
          lastThump = last;
          play('splash');
        }
      }
    }
  }

  // The fire's crackle comes and goes while anything burns.
  function crackle(t, now) {
    if (t < T.BOOM || t > T.FADE[0] || now < crackleAt) return;
    crackleAt = now + rand(380, 900);
    if (!skipped) play('crackle');
  }

  function tickVolley(t0, t) {
    for (const s of shots) {
      if (s.at > t0 && s.at <= t && last - lastShotSound > (t > T.INSERT[0] && t < T.INSERT[1] ? 260 : 120)) {
        lastShotSound = last;
        if (!skipped) play('shot');
      }
      if (s.hit > t0 && s.hit <= t) {
        if (s.kind === 'water') splash(s.x, 0.2);
        else chips(s.x, s.y, s.kind === 'wall' ? 6 : 4, 1);
        lastFlinch = t;
        if (last - lastThunk > 100) {
          lastThunk = last;
          if (!skipped) play(s.kind === 'water' ? 'splash' : 'thunk');
        }
      }
    }
  }

  function tickParts(dt, t) {
    for (const p of parts) {
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      p.vy += (p.g ?? 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.grow) p.s += p.grow * dt;
      if (p.vr) p.rot += p.vr * dt;
      if ((p.k === 'debris' || p.k === 'chip') && p.y > WATER + 4) p.life = 0;
    }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
    // Smoke and embers off everything burning.
    if (t > T.BOOM) for (const f of flames(t)) {
      if (Math.random() < 0.05 * f.s) add({ k: 'smoke', x: f.x + rand(-4, 4), y: f.y - 14, vx: -rand(0.004, 0.02), vy: -rand(0.025, 0.05), life: rand(2200, 3400), max: 3400, s: rand(0.6, 1.1), grow: 0.0007 });
      if (Math.random() < 0.06 * f.s) add({ k: 'ember', x: f.x + rand(-5, 5), y: f.y - 10, vx: rand(-0.03, 0.03), vy: -rand(0.04, 0.09), life: 1100, max: 1100 });
    }
    // Petals off her as she falls.
    if (t < T.CATCH && Math.random() < dt / 220) {
      const m = maeFall(t);
      add({ k: 'petal', x: m.x + rand(-8, 8), y: m.y - 10, vx: rand(-0.02, 0.03), vy: rand(0.01, 0.03), life: 3000, max: 3000, rot: rand(0, TAU), vr: rand(-0.004, 0.004) });
    }
  }

  // Every flame burning at t, in world units, with its size.
  function flames(t) {
    const out = [];
    if (t < T.BOOM) return out;
    for (const p of PIECES) {
      const pose = piecePose(p, t);
      const list = p.k === 'band' ? BAND_FIRE[p.i] : p.k === 'arm' ? ARM_FIRE : [];
      const lit = p.k === 'band' ? BAND_LIT[p.i] : T.CHAIN[2] + 150;
      if (t < lit) continue;
      for (const [x, y] of list) {
        const w = t < p.f.tr ? towerPt(towerPose(t), x, y) : onPiece(pose, p.lc, x, y);
        if (w.y > WATER - 3) continue;
        out.push({ x: w.x, y: w.y, s: Math.min(1, (t - lit) / 400) * (pose.landed ? 0.7 : 1) });
      }
    }
    // The stumps of the tower's legs, burning where the cask went up.
    for (const [x, y] of [[748, 458], [912, 450]]) out.push({ x, y, s: Math.min(1, (t - T.BOOM) / 300) * mix(1.1, 0.6, span(t, T.BOOM, T.FADE[0])) });
    for (const l of LOGS) {
      if (!l.fire || t < l.at) continue;
      const p = logPose(l, t);
      out.push({ x: p.x, y: p.y - 3, s: p.landed ? 0.45 : 0.6 });
    }
    return out;
  }

  return {
    // The page knows to listen for K (and J for the talk) while this plays.
    escape: true,
    tick(now) {
      // Dev stills: `&resc=ms` starts it that far in; `&hold` keeps it there.
      const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
      start ??= now - (Number(q?.get('resc')) || 0);
      if (q?.has('hold') && q.has('resc')) start = now - Number(q.get('resc'));
      const dt = Math.min(50, now - (last ?? now));
      const t0 = last === null ? -1 : last - start;
      last = now;
      const t = now - start;
      // You weren't drawn on the first frame (out of the fight): the rock, as before.
      if (plan === undefined && t > 120) setPlan(null);
      // Your steps' own sounds and dust: a jump, the double jump, the dash, a landing.
      if (plan) {
        const k0 = Math.floor((t0 - REACT) / STEP);
        const k1 = Math.floor((t - REACT) / STEP);
        for (let k = Math.max(0, k0 + 1); k <= Math.min(k1, plan.length - 1); k++) {
          const r = plan[k];
          if (skipped || seeking || t - (REACT + k * STEP) > 300) continue;
          const at = { x: r.x, y: r.y - 18, f: r.f };
          if (r.did & DID.JUMP) Fx.trigger({ k: 'jump', ...at });
          if (r.did & DID.JUMP2) Fx.trigger({ k: 'jump2', ...at });
          if (r.did & DID.DASH) Fx.trigger({ k: 'dash', ...at });
          if (r.did & DID.LAND) Fx.trigger({ k: 'land', ...at, v: 14 });
        }
      }
      stepSway(t, t0 < 0 ? 0 : t - t0);
      seeking = t0 < 0 && t > 600;
      sounds(t);
      seeking = false;
      if (t >= T.V && t < T.SHOT) tickVolley(t0, t);
      crackle(t, now);
      tickParts(dt * slowmo(t), t);
      stepRubble(dt * slowmo(t));
      if (t >= T.DONE && !ended) {
        ended = true;
        setEavesCrane(true);
        end();
      }
    },
    done: () => ended,
    // J: on to the next line of the talk.
    next(now) {
      if (start === null) return;
      const t = now - start;
      if (t < T.TALK || t >= T.FIRE) return;
      const i = LINES.findLastIndex((l) => l.at <= t);
      if (i >= 0 && i < LINES.length - 1) start -= LINES[i + 1].at - t;
    },
    skip(now) {
      skipped = true;
      start = Math.min(start ?? now, now - T.FADE[1]);
      parts.length = 0;
      setSong('none');
    },
    back(g, now) {
      if (start === null || !view) return;
      const t = now - start;
      // The arena with no crane, wider than the screen, baked once.
      // Dec 16: baked at 1.6x the screen's sharpness (the camera comes in to 2.2), held under 8192 wide; rebaked only if it gets sharper.
      const wq = Math.min(quality() * 1.6, 8192 / (view.w + WEST + EXTRA + SHAKE_ROOM * 2));
      if (!wide || wq > wideQ + 0.01) {
        wide = bakeArena({ l: view.l - WEST, t: view.t, w: view.w + WEST + EXTRA, h: view.h }, wq, EAVES, true);
        wideQ = wq;
      }
      g.drawImage(wide, view.l - WEST - SHAKE_ROOM, view.t - SHAKE_ROOM, view.w + WEST + EXTRA + SHAKE_ROOM * 2, view.h + SHAKE_ROOM * 2);
      // The moon along the great hall's hip and ridge (Dec 17, mine): at night the roof was lost in the sky, and he stood on nothing.
      g.lineCap = 'round';
      for (const [c, w] of [['rgba(214,222,240,.1)', 3.4], ['rgba(232,236,248,.42)', 1]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(701, 222);
        g.lineTo(RIDGE.x + 6, RIDGE.y);
        g.lineTo(1240, RIDGE.y);
        g.stroke();
      }
      g.lineCap = 'butt';
      // His shadow on the roof; once he heads up it, he's behind the crane.
      if (t >= T.ROOF && t < T.OVER[1]) {
        const k = kalAt(t);
        if (k && !k.rope && !k.over) {
          g.globalAlpha = 0.5 * (k.alpha ?? 1);
          g.fillStyle = '#05070e';
          g.beginPath();
          g.ellipse(k.x, k.y + 1, 15, 2.4, 0, 0, TAU);
          g.fill();
          g.globalAlpha = 1;
        }
        if (t >= T.UP[0]) {
          // Going over, the ridge hides him from the feet up.
          g.save();
          if (k?.over) {
            g.beginPath();
            g.rect(RIDGE.x - 300, RIDGE.y - 400, 600, 400 + 1.5);
            g.clip();
          }
          drawKalpe(g, t, now);
          g.restore();
        }
      }
      drawCrane(g, t, now);
    },
    // Its own arena covers the page's, so that one isn't drawn underneath as well (a screen of pixels a frame).
    ownWorld: () => !!wide,
    // You stand on the rock the whole time; the scene draws you.
    hero(g, o, id) {
      if (id !== you) return false;
      youO ??= { ...o, x: 0, y: 0, vx: 0, ground: true, label: '', alpha: 1, cast: null, cs: undefined, flash: 0, hitAgo: 1e9 };
      if (plan === undefined) setPlan(planHome({ x: o.x, y: o.y, f: o.f, ground: o.ground }), { x: o.x, y: o.y, f: o.f, ground: o.ground });
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = now - start;
      if (t >= T.FADE[1]) return;
      drawRope(g, t);
      drawBridge(g, t, now);
      maeHead = null;
      drawPair(g, t, now);
      drawSix(g, t, now);
      // Leaning out, you're past the wall's edge, in front of it.
      const st = stance(t);
      const out = st.lean > 0.02 || (st.punch && t >= T.WIND[1]);
      if (!out) drawYou(g, t, now);
      drawTheWall(g, t, now);
      if (out) drawYou(g, t, now);
      drawShots(g, t);
      drawLaser(g, t, now);
      drawParts(g, t);
      drawBooms(g, t);
      drawSplashes(g, t);
      drawGlow(g, t, now);
    },
    camera(now, v) {
      view = v;
      if (start === null) return { x: 480, y: 300, z: 1, wide: EXTRA, west: WEST };
      const t = now - start;
      // Dec 17 (Adrian: "the cutscene doesn't transition"): it opens on the fight's own frame and moves off it.
      if (camLast === null) spring({ x: v.l + v.w / 2, y: v.t + v.h / 2, z: 1, roll: 0 }, 1, 0);
      shake.x = shake.y = 0;
      const goal = shotAt(t);
      // Dec 16: the old close-ups (up to 5.8) brought into the films' range (docs/cutscenes.md: 1-1.5 while things happen, inserts
      // nearer 2): halfway to 1, never past 2.2.
      // Your eye and the reload stay closer, to 3 (Adrian, Nov 14: "the camera right on your hands").
      // Dec 17: Mae's own line and "Fire." come right in, the two closest faces in the talk; "Look at her." nearly.
      const most = t >= T.EYE && t < T.INSERT[1] ? 3 : (t >= LINES[5].at && t < LINES[6].at) || (t >= LINES[6].at + READ(LINES[6].text) * 0.6 && t < T.RUN[0] + 150) || (t >= T.CLOSE && t < T.BOOM) ? 3.3 : t >= T.ROOF && t < T.LOOK[1] ? 2.6 : t >= T.TALK && t < LINES[1].at ? 2.7 : 2.2;
      if (goal.z > 1) goal.z = Math.min(most, 1 + (goal.z - 1) * 0.5);
      const dt = camLast === null ? 0 : Math.max(0, now - camLast);
      camLast = now;
      // Quick on action, slow through the talk and the quiet.
      const tau = t < T.TALK ? 480 : t < T.FIRE ? 850 : t < T.V ? 520 : t < T.CLOSE ? 380 : t < T.SHOT ? 600 : t < T.BOOM ? 200 : t < T.QUIET ? 520 : 800;
      const c = spring(goal, tau, dt);
      // low: the bake's shake margin under the arena, so the waterline can sit clear of the bottom bar.
      return { x: c.x + shake.x, y: c.y + shake.y, z: c.z, roll: c.roll, wide: EXTRA, west: WEST, low: SHAKE_ROOM };
    },
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, T.BARS));
    },
    over(g, now, v, at) {
      view = v;
      if (start === null) return;
      const t = now - start;
      // The lens (Dec 16, as the newer films): a cool night grade, a light vignette and grain, easing in with the bars.
      const inn = ease(span(t, 0, T.BARS));
      drawLens(g, v, now, { grade: '#d6dcec', gradeA: inn * 0.5, vignette: inn * 0.2, grain: inn * 0.05 });
      // The talk, as subtitles in the bottom bar (Adrian, Nov 13: the bubbles covered them and read childish).
      for (const l of LINES) {
        const age = t - l.at;
        if (age < 0 || age >= l.show) continue;
        drawSubtitle(g, v, l.who === 'you' ? name : l.who === 'mae' ? 'Mae' : 'Kalpe', l.text, age, l.show);
      }
      // The cask's flash fills the screen for a moment.
      const flash = t >= T.BOOM ? 1 - span(t, T.BOOM, T.BOOM + 260) : 0;
      if (flash > 0) {
        g.globalAlpha = flash * 0.85;
        g.fillStyle = '#fff6dc';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      const fade = ease(span(t, ...T.FADE));
      if (fade > 0) {
        g.globalAlpha = fade;
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
        drawBars(g, v, 1);
      }
    },
    gone: () => false,
  };

  // ---------- The camera ----------
  // Shot by shot (Adrian, Nov 14: "learn how movies work"): every line of the talk gets its own kind of shot (a two-shot, a reaction, a reveal,
  // a still close-up, a push-in, an insert), cuts land on action, the fire fight is hand-held, a few frames tilt when things go wrong, and the
  // last shot is a long slow move to the new bridge. roll: the frame's tilt. Mine, unconfirmed: every shot.
  function shotAt(t) {
    const at = (x, y, z, roll = 0) => ({ x, y, z, roll });
    const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), roll: mix(a.roll, b.roll, u) });
    const held = (c, a) => {
      const h = handheld(t, a);
      shake.x += h.x;
      shake.y += h.y;
      return c;
    };
    // Each round on the wall knocks the camera.
    const jolted = (c, a) => {
      let j = 0;
      for (const s of shots) if (s.kind === 'wall' && t >= s.hit && t < s.hit + 110) j = Math.max(j, 1 - (t - s.hit) / 110);
      shake.x += j * a * Math.sin(t * 0.9);
      shake.y += j * a * Math.cos(t * 1.3);
      return c;
    };
    // 1 The fall: tight on her, the frame tilted, going down with her.
    if (t < T.HOOK[0] - 50) {
      const m = maeFall(t);
      const u = span(t, 0, T.HOOK[0]);
      return at(m.x - 6, Math.min(430, m.y - 12), mix(3.0, 2.6, u), mix(-0.07, -0.03, u));
    }
    // 2 Cut away to the hook flying in, the camera chasing it, a punch-in as it bites.
    if (t < T.TAUT) {
      if (t < T.BITE) {
        const u = span(t, ...T.HOOK);
        return at(mix(1180, ANCHOR.x, u) - 30, mix(170, 122, u), 2.0);
      }
      const k = easeOut(span(t, T.BITE, T.BITE + 140));
      return at(ANCHOR.x - 30, 122, mix(2.0, 2.6, k), 0.025 * k);
    }
    // 3 The swing, followed wide and low, the water in frame; a jolt in as he takes her.
    if (t < T.SWING[1]) {
      const h = handAt(theta(t));
      const hit = Math.max(0, 1 - Math.abs(t - T.CATCH) / 260);
      return at(h.x, Math.min(410, h.y + 30), mix(1.5, 1.75, span(t, T.TAUT, T.SWING[1])) + hit * 0.3);
    }
    // 4 The camera waits on the bridge; he flips into the frame and lands, and it gives a little.
    if (t < T.LAND + 350) return at(KX + 20, 372, mix(2.1, 2.25, easeOut(span(t, T.LAND, T.LAND + 300))));
    // 5 It eases back as his guard drops in around him.
    if (t < 5000) return blend(at(KX + 20, 372, 2.25), at(KX + 40, 360, 1.55), ease(span(t, T.LAND + 350, 4950)));
    // 6 The crane: a tilt up the tower as the masked men take the decks, then back to take in the girls dropping on.
    if (t < 5700) return at(820, mix(330, 215, ease(span(t, 5000, 5650))), 1.85);
    if (t < 6350) return blend(at(820, 215, 1.85), at(700, 260, 1.3), ease(span(t, 5700, 6250)));
    // 7 The whole of it, held: you, him, the six. A slow creep in.
    if (t < T.TALK) return at(480, 300, mix(1.0, 1.06, span(t, 6350, T.TALK)));
    // The talk.
    if (t < T.FIRE) {
      const i = LINES.findLastIndex((l) => l.at <= t);
      const l = LINES[i];
      const u = span(t, l.at, l.at + l.show);
      // "Look at her.": the two of them, close; then your face as you take it.
      if (i === 0) return u < 0.55 ? at(KX - 14, 391, 4.4) : at(YOU.x + 14, 388, 3.4);
      // You answer from across the water: you at the frame's edge, him small past you, the camera drifting.
      if (i === 1) return at(mix(236, 270, u), 374, 1.8);
      // "Our home, my bridge, our water": back and up off him, the hall and the pond opening out as he names them.
      if (i === 2) {
        const k = ease(u);
        return at(mix(KX - 10, KX + 70, k), mix(382, 330, k), mix(2.3, 1.35, k));
      }
      // The list: you, close and still, the frame a hair off level.
      if (i === 3) return at(YOU.x + 14, 386, 3.4, -0.02);
      // His threat pushes in on him; "every blade" goes up the crane over his six.
      if (i === 4) return u < 0.45 ? at(KX - 10, 384, mix(2.3, 2.9, ease(u / 0.45))) : at(822, mix(330, 220, ease((u - 0.45) / 0.55)), 1.75);
      // Mae, in his arms: the closest shot yet, and still.
      if (i === 5) return at(KX - 20, 390, 5.6);
      // "They will.": side on to the two of them; then, as he turns to you, in on his face and it stays there for "Fire." (Dec 17: the
      // camera was still over by the crane when he said it).
      const turn = LINES[6].at + READ(LINES[6].text) * 0.6;
      return t < turn ? at(mix(KX + 10, KX + 30, u), 376, 2.0) : at(KX - 4, 382, mix(4.0, 5.4, span(t, turn, T.FIRE)));
    }
    // "Fire." on his face as he turns to go; then with him along the bridge and off its end, up with him on his line, his look back from
    // the ridge (close, still), and over it he goes. Back to you, the six guns on you across the water, before they open up.
    if (t < T.RUN[0] + 150) return at(KX - 4, 382, 5.6);
    if (t < T.LEAP) return at(kalAt(t).x + 60, 382, 2.4);
    if (t < T.ROOF) {
      const u = ease(span(t, T.LEAP - 100, T.ROOF));
      return at(mix(670, 728, u), mix(350, 186, u), mix(2.0, 2.4, u));
    }
    if (t < T.LOOK[1]) return at(ROOF_IN.x - 4, ROOF_IN.y - 32, mix(3.4, 3.6, span(t, T.ROOF, T.LOOK[1])));
    if (t < T.OVER[0]) return at(RIDGE.x - 6, RIDGE.y - 30, 2.5);
    if (t < T.OVER[1]) return at(RIDGE.x + 6, RIDGE.y - 28, 2.6);
    if (t < T.V) return at(470, 330, 1.15);
    // The volley, hand-held from here: rounds kicking up the rock at your feet.
    if (t < T.WALL) return held(at(92, 390, 2.8), 2.5);
    // Cut on the wall slamming up: low, tilted, settling.
    if (t < T.V + 2200) return jolted(held(at(86, 396, mix(3.2, 2.8, span(t, T.WALL, T.V + 2200)), mix(-0.035, -0.01, easeOut(span(t, T.WALL, T.V + 2200)))), 1.5), 3);
    // Across the water: muzzle flashes down the crane, a long lens drifting.
    if (t < T.V + 3300) return held(at(mix(812, 836, span(t, T.V + 2200, T.V + 3300)), 292, 1.65), 0.8);
    // Tight on you, the wall at your shoulder taking every round.
    if (t < T.PEEK[0]) return jolted(held(at(80, 392, 3.2), 1.8), 4);
    // The idea. You lean out past the wall; the camera whips across the water to the cask (pulling back on the way, so it's one move).
    const lean = at(110, 388, 2.5);
    const cask = at(BAR.x + 4, BAR.y - 18, 3.0);
    if (t < T.PUSH[0]) return held(lean, 1.2);
    if (t < T.PUSH[1]) {
      const u = ease(span(t, ...T.PUSH));
      const c = blend(lean, cask, u);
      return { ...c, z: c.z - Math.sin(u * Math.PI) * 1.1 };
    }
    if (t < T.DUCK) return { ...cask, z: mix(3.0, 3.3, span(t, T.PUSH[1], T.DUCK)) };
    // A round on the wall by your head: hard cut back as you pull in.
    if (t < T.EYE) return jolted(held(at(84, 386, 3.0), 2.2), 5);
    // Your eye. The idea.
    if (t < T.SPIN[0]) return held(at(YOU.x + 2, 380, mix(4.4, 4.7, span(t, T.EYE, T.SPIN[0]))), 0.4);
    // Cut on the turn: your back to the wall, the rifle out.
    if (t < T.INSERT[0]) return jolted(held(at(80, 390, 2.6), 1.0), 3);
    // The reload, right on your hands in the scene: in close, a slow drift, every round on the wall a knock; the sheen carried down the
    // barrel; then up to your face.
    if (t < T.INSERT[1]) {
      const u = t - T.INSERT[0];
      const w = (rx, ry) => {
        const p = rifleTo(REL, REL.a, rx, ry);
        return { x: BACK_X - p.x, y: FLOOR + p.y };
      };
      const port = w(-6, -2);
      const muz = w(40, 0);
      if (u < R.SHEEN[0]) return jolted(held(at(port.x + 4, port.y - 2, mix(5.0, 5.4, easeOut(span(u, 0, 400))) + span(u, 400, R.SHEEN[0]) * 0.4), 0.5), 1.6);
      if (u < R.SHEEN[1] + 300) {
        const k = ease(span(u, R.SHEEN[0], R.SHEEN[1] + 300));
        return jolted(held(at(mix(port.x + 4, muz.x, k), mix(port.y - 2, muz.y - 2, k), 5.8), 0.5), 1.6);
      }
      return jolted(held(at(BACK_X - 2, 382, 4.2), 0.5), 1.6);
    }
    // You swing out round the wall, the rifle up.
    if (t < T.LASER[0]) return held(at(112, 390, mix(2.4, 2.55, span(t, ...T.AIM))), 0.8);
    // The laser: the whole line at once, you to the cask, across the water.
    // Dec 17: it starts on you, then runs down the line to the cask, pulling back on the way (you were a speck at the frame's edge).
    if (t < T.DOT) {
      const u = ease(span(t, T.LASER[1] + 60, T.DOT));
      const c = blend(at(112, 390, 2.5), at(BAR.x - 20, muzzle.y, 3.2), u);
      return { ...c, z: c.z - Math.sin(u * Math.PI) * 1.3 };
    }
    // The dot on the cask.
    if (t < T.NOTICE) return at(BAR.x - 6, muzzle.y, 3.6);
    // Up from the dot to the man over it, looking down at it.
    if (t < T.STOP) return at(772, mix(muzzle.y, 335, ease(span(t, T.NOTICE, T.NOTICE + 500))), 3.0);
    // The six, still. Their guns stop one by one.
    if (t < T.CLOSE) return at(822, 290, 1.7);
    // Dec 17 (Adrian: no scope, it's a 2D world): side on and close on you behind the rifle, a held breath; it fires, the kick, and the
    // frame goes after the round across the water.
    if (t < T.SHOT) return at(PEEK_X + 30, 384, mix(5.2, 5.6, span(t, T.CLOSE, T.SHOT)));
    if (t < T.BOOM) {
      shake.x -= 4 * (1 - easeOut(span(t, T.SHOT, T.SHOT + 160)));
      const u = easeOut(span(t, T.SHOT, T.BOOM));
      return at(mix(PEEK_X + 60, BAR.x - 40, u), mix(384, BAR.y - 20, u), mix(5.2, 3.2, u));
    }
    // The blast, wide, a punch in on each deck that goes up.
    const crane = at(800, 320, 1.2);
    const right = at(1010, 300, 1.0);
    if (t < T.SHOT + 800) return { ...crane, z: crane.z + 0.1 * (t >= T.CHAIN[0] ? 1 - span(t, T.CHAIN[0], T.CHAIN[0] + 260) : 0) };
    // Back to the whole pond in one move: you on the rock at the left, lit by it, the tower starting to lean at the right (Dec 17: it ran
    // for a close shot of you, never got there, and the crane blew up off screen).
    if (t < T.SHOT + 2000) return at(500, 300, 1.0);
    // The crane going over, the frame leaning with it.
    if (t < T.BREAK + 1100) return { ...blend(at(500, 300, 1.0), right, ease(span(t, T.SHOT + 2000, T.BREAK + 300))), roll: 0.03 * Math.sin(Math.PI * span(t, T.SHOT + 1900, T.SHOT + 4300)) };
    // Dec 17: then in on the wreck as it settles, a slow drift along it with the fire on the water (it lay small under an empty sky).
    if (t < T.QUIET) return at(mix(1010, 900, ease(span(t, T.BREAK + 1100, T.QUIET))), 408, 2.1);
    // Quiet: you, behind your wall. It crumbles and the camera backs away, then one long move over the water to the new bridge.
    if (t < T.WIND[0]) return at(88, 386, 2.8);
    // The punch: cut in low and tight on your fist and the wall, tilted; a jolt in on the hit and a held beat; then slowly back out as
    // the pieces hang in the air, the frame coming level.
    if (t < T.CRUMBLE) return at(86, 394, 3.3, -0.025);
    if (t < T.CRUMBLE + 130) return at(86, 394, 3.65, -0.035);
    if (t < T.CRUMBLE + 1700) {
      const k = easeOut(span(t, T.CRUMBLE + 130, T.CRUMBLE + 1700));
      return at(mix(86, 130, k), mix(394, 380, k), mix(3.65, 2.0, k), mix(-0.035, 0, k));
    }
    if (t < T.FINAL) return blend(at(130, 380, 2.0), at(300, 350, 1.35), ease(span(t, T.CRUMBLE + 1700, T.FINAL)));
    // Dec 16: it lands on the felled crane before the fade, so the new bridge is the last thing you see.
    return blend(at(300, 350, 1.35), at(930, 405, 1.7), ease(span(t, T.FINAL, T.FADE[0] + 900)));
  }

  function laserHead(t) {
    return mix(muzzle.x, BAR.x - 9, span(t, ...T.LASER));
  }

  // ---------- Drawing ----------
  function drawCrane(g, t, now) {
    const pose = towerPose(t);
    const tw = towerSprite();
    const k = tw.width / TOWER_BOX[2];
    // A slice of the tower's picture, placed by a pose about its own centre.
    const slice = (y0, y1, ps, lc) => {
      g.save();
      g.translate(ps.x, ps.y);
      g.rotate(ps.a);
      g.drawImage(tw, 0, (y0 - TOWER_BOX[1]) * k, tw.width, (y1 - y0) * k, TOWER_BOX[0] - lc.x, y0 - lc.y, TOWER_BOX[2], y1 - y0);
      g.restore();
    };
    if (t < T.BOOM) {
      const c = towerPt(pose, 830, (BASE[0] + BASE[1]) / 2);
      slice(BASE[0], BASE[1], { ...c, a: pose.a }, { x: 830, y: (BASE[0] + BASE[1]) / 2 });
    } else drawStumps(g, t);
    for (const p of PIECES) if (p.k === 'band') slice(p.y0, p.y1, piecePose(p, t), p.lc);
    // The arm over the tower's top, as in the fight's picture, and over the wreck once it lands.
    for (const p of PIECES) {
      if (p.k === 'band') continue;
      // Until its stays snap the platform hangs on its ropes and swings (Dec 17; eaves.js drawHoist, the fight's own), in the tower's frame.
      if (p.k === 'hoist' && t < T.SNAP) {
        const tp = towerPose(t);
        g.save();
        g.translate(P0.x, tp.py);
        g.rotate(tp.a);
        g.translate(-P0.x, -P0.y);
        drawHoist(g, ...hangOff(t), true);
        g.restore();
        continue;
      }
      const ps = piecePose(p, t);
      const sp = p.k === 'arm' ? armSprite() : hoistSprite();
      const box = p.k === 'arm' ? ARM_BOX : HOIST_BOX;
      g.save();
      g.translate(ps.x, ps.y);
      g.rotate(ps.a);
      g.drawImage(sp, box[0] - p.lc.x, box[1] - p.lc.y, box[2], box[3]);
      g.restore();
    }
    // The lanterns, live, until their deck's oil goes up. Then the cask, until the shot.
    EAVES_LANTERNS.forEach((l, i) => {
      if (t >= T.CHAIN[Math.floor(i / 2)]) return;
      const p = towerPt(pose, l.x, l.y);
      stampEavesLantern(g, { ...l, x: p.x, y: p.y });
    });
    if (t < T.BOOM) {
      eavesBarrel(g);
      // A glint off its gold band as the camera finds it.
      const gl = t >= T.PUSH[1] - 100 ? Math.sin(span(t, T.PUSH[1] - 100, T.PUSH[1] + 500) * Math.PI) : 0;
      if (gl > 0) star(g, BAR.x + 6, BAR.y - 13, 3 + gl * 5, CREAM);
    }
    for (const l of LOGS) {
      if (t < l.at) continue;
      const p = logPose(l, t);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      stamp(g, logSprite(l.kind, l.len));
      g.restore();
    }
    // Fire on everything burning.
    if (t >= T.BOOM) {
      flames(t).forEach((f, i) => {
        const flick = 0.7 + 0.3 * Math.abs(Math.sin(now * 0.012 + i * 1.9));
        g.save();
        g.translate(f.x, f.y);
        g.scale(f.s * (0.9 + 0.1 * Math.sin(now * 0.02 + i)), f.s * flick * 1.15);
        stamp(g, flameSprite(i % 3));
        g.restore();
      });
    }
  }

  // The tower's legs broken off at the waterline, charred and splintered.
  function drawStumps(g) {
    for (const [x, top, lean] of [[748, 452, -0.12], [912, 444, 0.1]]) {
      g.save();
      g.translate(x, WATER + 6);
      g.rotate(lean);
      const h = WATER + 6 - top;
      outlined(g, '#1b130d', () => {
        g.moveTo(-5, 0);
        g.lineTo(-5, -h + 6);
        g.lineTo(-2, -h);
        g.lineTo(0, -h + 7);
        g.lineTo(3, -h + 2);
        g.lineTo(5, -h + 9);
        g.lineTo(5, 0);
        g.closePath();
      }, 1.8);
      g.fillStyle = '#e3c48c';
      g.fillRect(-2.5, -h + 3, 1.2, 6);
      g.fillStyle = '#ff9a2e';
      g.fillRect(-4, -h + 10, 8, 1.4);
      g.restore();
    }
  }

  // His grapple line (Dec 17, a real rope: Verlet, rescue.js `stepRope`): thrown with slack, biting, hauled taut, his weight on it through
  // the swing; let go, it swings back and hangs; he flicks it off the arm as he lands and it falls into the pond.
  function drawRope(g, t) {
    if (t < T.HOOK[0] || t >= T.LAND + 1300) return;
    const from = { x: 1180, y: 222 };
    const pose = towerPose(t);
    const A = towerPt(pose, ANCHOR.x, ANCHOR.y);
    let a = A;
    let b = null;
    let len = ROPE;
    let hook = A;
    if (t < T.BITE) {
      const u = span(t, ...T.HOOK);
      hook = { x: mix(1180, ANCHOR.x, u), y: mix(190, ANCHOR.y, u) - Math.sin(u * Math.PI) * 30 };
      a = hook;
      b = from;
      len = 600;
    } else if (t < T.TAUT) {
      b = from;
      len = mix(600, Math.hypot(from.x - A.x, from.y - A.y) * 0.99, ease(span(t, T.BITE, T.TAUT)));
    } else if (t < T.SWING[1]) b = handAt(theta(t));
    else if (t >= T.LAND + 380) a = null;
    const r = rope('kal', t, len, a, b, hook, from);
    drawLine(g, r, 1 - span(t, T.LAND + 650, T.LAND + 1300));
    drawHook(g, r.p[0].x, r.p[0].y - 2, t < T.BITE ? -0.6 : pose.a);
  }

  // Kalpe and Mae: her fall, his swing, the flight in. After that, `drawKalpe`.
  function drawPair(g, t, now) {
    // Her umbrella, out of her hand, tumbling down ahead of her.
    if (t < T.UMBRELLA) {
      const u = span(t, 0, T.UMBRELLA);
      g.save();
      g.translate(mix(700, 708, u), mix(278, WATER + 4, u * u));
      g.rotate(u * 5);
      stamp(g, brollySprite(color, false));
      g.restore();
    }
    if (t < T.CATCH) {
      const m = maeFall(t);
      lit(g, t, m.x, m.y + 40, (h) => {
        h.translate(m.x, m.y);
        drawFalling(h, { t: now, turn: mix(0.75, 1.3, clamp01(t / T.CATCH)), color });
      });
    }
    if (t < T.TAUT) return;
    if (t < T.SWING[1]) {
      const th = theta(t);
      const h = handAt(th);
      lit(g, t, h.x, h.y + HANG, (q) => {
        q.translate(h.x, h.y);
        q.rotate(-th);
        q.translate(0, HANG);
        if (t < T.CATCH) drawHero(q, { ...look(NINJA, { noGun: true, t: now, color: KALPE_RED }), f: -1, air: true, reach: [[3, -50], [10, -22]] });
        else drawCarry(q, { t: now, color, f: -1, k: 0, up: true, P: airPose(0.45, 0.2), roll: -th, sway: sway.a });
      });
      // His toes skimming the water at the bottom of the swing.
      if (Math.abs(t - T.CATCH) < 120 && Math.random() < 0.8) add({ k: 'spray', x: h.x + rand(-8, 8), y: WATER - 2, vx: -rand(0.05, 0.25), vy: -rand(0.15, 0.4), g: G, life: 700, max: 700 });
      return;
    }
    if (t < T.LAND) {
      const c = flightOf(t);
      lit(g, t, c.x, c.y + 40, (q) => {
        q.translate(c.x, c.y);
        q.rotate(c.rot);
        q.translate(0, 28);
        drawCarry(q, { t: now, color, f: -1, k: 0, P: airPose(0.6, 0.8 * Math.sin(Math.PI * span(t, T.SWING[1], T.LAND))), roll: c.rot, sway: sway.a });
      });
      return;
    }
    if (t < T.UP[0]) drawKalpe(g, t, now);
  }

  // Kalpe from his landing on: holding her on the bridge, then his way out (`kalAt`). On the roof he's behind the crane (drawn in `back`).
  function drawKalpe(g, t, now) {
    const s = kalAt(t);
    drawExitRope(g, t, s);
    if (!s) return;
    // She comes round for her own line, her head up at him; "Look at her.": his head goes down to her.
    const wake = ease(span(t, LINES[5].at - 500, LINES[5].at + 100)) * (1 - ease(span(t, LINES[6].at + 300, LINES[6].at + 900)));
    const nod = s.nod ?? Math.max(wake, ease(span(t, LINES[0].at - 400, LINES[0].at + 100)) * (1 - ease(span(t, LINES[0].at + LINES[0].show * 0.5, LINES[0].at + LINES[0].show))));
    const o = { t: now, color, f: s.f, k: s.k, P: s.P, up: s.up && (!s.rope || s.rope.on), sway: sway.a, nod, wake: t < T.TURN ? wake : 0, alpha: s.alpha ?? 1, lay: s.lay ?? 0, release: s.release ?? 0 };
    if (s.rope) {
      const { hand, rot } = s.rope;
      lit(g, t, hand.x, hand.y + HANG, (q) => {
        q.translate(hand.x, hand.y);
        q.rotate(rot);
        q.translate(0, HANG);
        drawCarry(q, { ...o, roll: rot });
      });
      return;
    }
    // The landing gives in his knees.
    const sy = t < T.RISE[1] ? mix(0.88, 1, ease(span(t, ...T.RISE))) : 1;
    lit(g, t, s.x, s.y, (q) => {
      q.translate(s.x, s.y);
      q.scale(1, sy);
      const h = drawCarry(q, o);
      maeHead = { x: s.x + h.x, y: s.y + h.y * sy, cx: s.x + h.cx, cy: s.y + h.cy * sy };
    });
  }
  // His line into the roof: thrown from his hand, biting the eave, reeled in under him, then pulled up after him.
  function drawExitRope(g, t, s) {
    if (t < T.THROW || t >= T.ROOF + 450) return;
    const hand = s?.rope ? s.rope.hand : s ? { x: s.x + 4, y: s.y - 52 } : BITE_AT;
    let a = BITE_AT;
    if (t < T.BITE2) {
      const u = easeOut(span(t, T.THROW, T.BITE2));
      a = { x: mix(hand.x, BITE_AT.x, u), y: mix(hand.y, BITE_AT.y, u) - Math.sin(u * Math.PI) * 24 };
    }
    const len = t < T.BITE2 ? 180 : s?.rope ? s.rope.L : 30;
    const r = rope('exit', t, len, a, s?.rope?.on || t < T.BITE2 ? hand : null, hand, hand);
    drawLine(g, r, 1 - span(t, T.ROOF + 150, T.ROOF + 450));
    drawHook(g, r.p[0].x, r.p[0].y, 0.4);
  }

  // One of his people on a grapple line: bitten high over their spot, swung in from the right, let go at the bottom on their spot. The line
  // swings on, then they flick it off the arm and it falls. True while they're still on it.
  function swinger(g, o, a, t, key) {
    const land = landOf(a);
    if (t >= land + 1300) return false;
    const top = Math.min(a.y - 180, 60);
    const r = a.y - top - HANG;
    const A = { x: a.x, y: top };
    let hand = null;
    if (t < land) {
      const th = 1.3 * Math.cos((span(t, a.at, land) * Math.PI) / 2);
      hand = { x: a.x + Math.sin(th) * r, y: top + Math.cos(th) * r };
    }
    const ln = rope(key, t, r, t < land + 380 ? A : null, hand, A, hand ?? A);
    drawLine(g, ln, 1 - span(t, land + 700, land + 1300), '#cfd6de', 0.8);
    drawHook(g, ln.p[0].x, ln.p[0].y, 0, 0.6);
    if (!hand) return false;
    const th = 1.3 * Math.cos((span(t, a.at, land) * Math.PI) / 2);
    lit(g, t, hand.x, hand.y + HANG, (q) => {
      q.translate(hand.x, hand.y);
      q.rotate(-th);
      stampHero(q, { j: 2, dash: false, hitAgo: 1e9, cast: null, ...o, x: 0, y: HANG, ground: false, vx: -4, vy: 0 });
    });
    return true;
  }

  // His guard's way out, ahead of him and behind him: along the bridge (the one on the gate's roof off its end), a leap, a line onto the
  // crane's arm, out over the water on it and gone right. Times and spots mine.
  function manGo(i) {
    const a = BRIDGE[i];
    const start = T.FIRE + [100, 420, 260, 160][i];
    const edge = a.y < FLOOR ? 496 : LEAP_X - 4;
    const leap = start + Math.max(150, (Math.abs(edge - a.x) / 0.24));
    return { a, start, edge, leap, bite: leap + 260, anchor: { x: 742 + i * 18, y: 98 }, out: leap + 1700 };
  }
  function manAt(m, t) {
    const { a } = m;
    if (t < m.start) return { x: a.x, y: a.y, f: -1, vx: 0, vy: 0, g: true };
    if (t < m.leap) {
      const u = span(t, m.start, m.leap);
      return { x: mix(a.x, m.edge, u), y: a.y, f: 1, vx: 8, vy: 0, g: true };
    }
    const air = (u) => ({ x: m.edge + 0.24 * u, y: a.y - 0.5 * u + 0.5 * G * u * u });
    if (t < m.bite) {
      const u = t - m.leap;
      return { ...air(u), f: 1, vx: 7, vy: (-0.5 + G * u) * 33, g: false };
    }
    // On the line: a pendulum from where it bit, let go near the top of the swing, flying on.
    const p0 = air(m.bite - m.leap);
    const h0 = { x: p0.x + 2, y: p0.y - HANG };
    const L = Math.hypot(h0.x - m.anchor.x, h0.y - m.anchor.y);
    const th0 = Math.atan2(h0.x - m.anchor.x, h0.y - m.anchor.y);
    const SW = 820;
    const thAt = (u) => th0 * Math.cos(Math.PI * Math.min(u, 0.78));
    const u = (t - m.bite) / SW;
    if (u < 0.78) {
      const th = thAt(u);
      return { hand: { x: m.anchor.x + Math.sin(th) * L, y: m.anchor.y + Math.cos(th) * L }, th, f: 1 };
    }
    const th1 = thAt(0.78);
    const w = (-th0 * Math.PI * Math.sin(Math.PI * 0.78)) / SW;
    const v = { x: Math.cos(th1) * L * w, y: -Math.sin(th1) * L * w };
    const h1 = { x: m.anchor.x + Math.sin(th1) * L, y: m.anchor.y + Math.cos(th1) * L };
    const d = t - (m.bite + SW * 0.78);
    return { x: h1.x + v.x * d, y: h1.y + HANG + v.y * d + 0.5 * G * d * d, f: 1, vx: v.x * 33, vy: (v.y + G * d) * 33, g: false, free: true };
  }
  // His guard on the bridge: in as he lands, the fight's own idle while they talk (the one on the gate's roof crouched), then out ahead of him.
  function drawBridge(g, t, now) {
    BRIDGE.forEach((a, i) => {
      if (t < a.at) return;
      const o = look(MASKED, { f: -1, t: now + i * 410, noGun: true, v: 3 + i, id: 7200 + i });
      if (swinger(g, o, a, t, `br${i}`)) return;
      const m = manGo(i);
      if (t >= m.out) return;
      const s = manAt(m, t);
      // Their line onto the arm: thrown as they leap, their weight on it, let go, it swings and is flicked free.
      if (t >= m.leap + 40) {
        const rel = m.bite + 820 * 0.78;
        const hook = t < m.bite ? (() => {
          const u = easeOut(span(t, m.leap + 40, m.bite));
          const from = manAt(m, m.leap + 40);
          return { x: mix(from.x, m.anchor.x, u), y: mix(from.y - 50, m.anchor.y, u) };
        })() : m.anchor;
        const hand = s.hand ?? (t < m.bite ? { x: s.x + 3, y: s.y - 50 } : null);
        const hb = manAt(m, m.bite).hand;
        const ln = rope(`go${i}`, t, t < m.bite ? 260 : Math.hypot(hb.x - m.anchor.x, hb.y - m.anchor.y), t < rel + 350 ? hook : null, t < rel ? hand : null, hook, hand ?? hook);
        drawLine(g, ln, 1 - span(t, rel + 400, m.out), '#cfd6de', 0.8);
        drawHook(g, ln.p[0].x, ln.p[0].y, 0, 0.6);
      }
      if (s.hand) {
        lit(g, t, s.hand.x, s.hand.y + HANG, (q) => {
          q.translate(s.hand.x, s.hand.y);
          q.rotate(-s.th);
          stampHero(q, { j: 1, dash: false, hitAgo: 1e9, cast: null, ...o, x: 0, y: HANG, f: 1, ground: false, vx: 6, vy: 0 });
        });
        return;
      }
      const crouched = i === 3 && t < m.start;
      live(g, t, { ...o, x: s.x, y: s.y, f: s.f, vx: s.vx, vy: s.vy, ground: s.g, ...(crouched && { cs: 'crouch', ci: 1 }) });
    });
  }

  function drawSix(g, t, now) {
    const pose = towerPose(t);
    AG.forEach((a, i) => {
      if (t < a.at) return;
      const o = look(a.hero, { f: -1, t: now + i * 300, noGun: t < tm.aim + 420 + i * 110, v: i, id: 7100 + i });
      const shot = shots.find((s) => s.i === i && t >= s.at && t < s.at + 70);
      if (shot) Object.assign(o, { flash: 1, flashGun: PISTOL });
      if (t >= a.fly.at) {
        // Thrown into the pond: a real arc (up, over, down into the water), arms and legs gone loose, turning as they go.
        const p0 = towerPt(towerPose(a.fly.at), a.x, a.y);
        const vy0 = -Math.sqrt(2 * G * a.fly.h);
        const ty = WATER + 14;
        const land = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * G * (ty - p0.y))) / G;
        const vx0 = (a.fly.x - p0.x) / land;
        const u = t - a.fly.at;
        if (u >= land) {
          once(`splash${i}`, 0, 1, () => (play('splash'), splash(a.fly.x, 0.8), Fx.addShake(3)));
          return;
        }
        const x = p0.x + vx0 * u;
        const y = p0.y + vy0 * u + 0.5 * G * u * u;
        lit(g, t, x, y, (q) => fig(q, { ...o, ground: false, noGun: true, vx: vx0 * 33, vy: (vy0 + G * u) * 33, hitAgo: u * 0.6, j: 0, dash: false, cast: null }, x, y, a.fly.spin * 0.7 * (u / land)));
        return;
      }
      if (swinger(g, o, a, t, `six${i}`)) return;
      const off = i === 5 && t < T.SNAP ? hangOff(t) : [0, 0];
      const p = towerPt(pose, a.x + off[0], a.y + off[1]);
      // The blast reaching them: thrown back a step by it, then down braced against the heat until it takes them.
      const hitAt = T.BOOM + Math.hypot(p.x - BAR.x, p.y - BAR.y) / 0.6;
      const brace = t >= hitAt ? { hitAgo: t - hitAt, ...(t - hitAt > 420 && { cs: 'crouch', ci: Math.min(2, Math.floor((t - hitAt - 420) / 90)) }) } : {};
      live(g, t, { ...o, x: p.x, y: p.y, vx: 0, vy: 0, ground: true, ...brace });
      // A shot's flash lights the deck round them for a blink.
      if (shot) {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.55 * (1 - (t - shot.at) / 70);
        g.drawImage(GLOW(), shot.mx - 22, shot.my - 22, 44, 44);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
      }
    });
  }

  // You before the wall (Dec 17): your run home on the game's own body; down on a knee with the rifle on him, its laser on whatever's in
  // front of his head (her, once he has her up); up again after her line; then the game's own cast of Bourbon's wall.
  function drawEarly(g, t, now) {
    const body = (s, extra) => live(g, t, { ...youO, id: 7001, x: s.x, y: s.y, f: s.f, vx: s.vx, vy: s.g ? 0 : s.vy, ground: s.g, j: s.j, dash: s.ds > 0, t: now, gun: PISTOL, noGun: false, ...extra });
    if (t < tm.aim) return body(youAt(t));
    if (t >= T.V) {
      const u = (t - (T.WALL - 220)) / 480;
      return body({ x: YOU.x, y: FLOOR, f: 1, vx: 0, vy: 0, g: true, j: 2, ds: 0 }, u > 0 && u < 1 ? { cast: { g: BOURBON, u } } : {});
    }
    const k = kneelK(t);
    const P = kneelAt(k);
    const raise = ease(span(t, tm.aim + 60, tm.aim + 380));
    const low = ease(span(t, tm.lower, tm.lower + 450));
    const sh = { x: YOU.x + 2, y: FLOOR + P.hy - RIG.torso + 4 };
    const s = kalAt(Math.max(t, T.LAND));
    // On his head (Dec 17, with her on the deck): you have him, and the six have you.
    const tgt = s ? { x: s.x + 2 * s.f, y: s.y - 50 + 8 * (s.kn ?? 0) } : { x: KX, y: FLOOR - 50 };
    const aimTo = Math.atan2(tgt.y - sh.y, tgt.x - sh.x);
    const aim = mix(mix(0.85, aimTo, raise), 0.85, low);
    lit(g, t, YOU.x, FLOOR, (q) => drawHero(q, { ...youO, x: YOU.x, y: FLOOR, f: 1, t: now, pose: P, gun: SNIPER_GUN, aim, noGun: false, alpha: 1, reach: undefined }));
    if (raise < 0.98 || low > 0.02 || t < tm.aim + 320) return;
    // The laser: off the muzzle, level with the barrel, stopped by the first thing on its line (her head, or his).
    const m = { x: sh.x + Math.cos(aim) * MUZ, y: sh.y + Math.sin(aim) * MUZ };
    const d = { x: Math.cos(aim), y: Math.sin(aim) };
    const hitAt = (c, r) => {
      if (!c) return Infinity;
      const fx = m.x - c.x;
      const fy = m.y - c.y;
      const b = fx * d.x + fy * d.y;
      const q = b * b - (fx * fx + fy * fy - r * r);
      return q < 0 ? Infinity : -b - Math.sqrt(q);
    };
    const her = t >= T.LAND ? Math.min(hitAt(maeHead, 11.5), hitAt(maeHead && { x: maeHead.cx, y: maeHead.cy }, 9)) : Infinity;
    const him = hitAt(tgt, 12);
    const len = Math.max(0, Math.min(her, him, 900));
    g.strokeStyle = 'rgba(255,70,70,.55)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(m.x, m.y);
    g.lineTo(m.x + d.x * len, m.y + d.y * len);
    g.stroke();
    const px = m.x + d.x * len + Math.sin(now / 410) * 0.5;
    const py = m.y + d.y * len + Math.cos(now / 530) * 0.5;
    g.fillStyle = 'rgba(255,90,80,.95)';
    g.beginPath();
    g.arc(px, py, 1.6 + 0.6 * Math.sin(now / 90), 0, TAU);
    g.fill();
    g.fillStyle = '#ffe2da';
    g.fillRect(px - 0.5, py - 0.5, 1, 1);
  }

  // Where you stand and how: your feet's x, your lean out past the wall's edge (turned about your feet), which way you face, the rifle or not.
  // Adrian, Nov 14: the wall stays whole; you lean out round it to look and to shoot.
  function stance(t) {
    const go = (a, b, x0, x1, l0, l1) => {
      const u = ease(span(t, a, b));
      return { x: mix(x0, x1, u), lean: mix(l0, l1, u) };
    };
    if (t < T.SPIN[0]) {
      // The first look round the wall, pistol out; back in when a round hits by your head.
      const p = t < T.DUCK ? go(...T.PEEK, YOU.x, PEEK_X, 0, LEAN) : go(T.DUCK, T.DUCK + 200, PEEK_X, YOU.x, LEAN, 0);
      return { ...p, f: 1, rifle: false };
    }
    if (t < T.AIM[0]) {
      // Your back to the wall, turned away from it, the rifle out.
      const u = span(t, ...T.SPIN);
      return { x: mix(YOU.x, BACK_X, ease(u)), lean: 0, f: u < 0.5 ? 1 : -1, rifle: t >= T.SPIN[0] + 250 };
    }
    // The rifle away, and your fist through the wall: a lean back as you wind up, into it as you hit.
    if (t >= T.STOW) {
      const lean = t < T.WIND[1] ? mix(0, -0.06, ease(span(t, ...T.WIND))) : t < T.CRUMBLE ? mix(-0.06, 0.1, easeOut(span(t, T.WIND[1], T.CRUMBLE))) : mix(0.1, 0, ease(span(t, T.CRUMBLE + 200, T.CRUMBLE + 800)));
      return { x: YOU.x, lean, f: 1, rifle: false, punch: true };
    }
    // Round the wall again with the rifle; back in once the cask goes.
    const p = t < T.SHOT + 600 ? go(...T.AIM, BACK_X, PEEK_X + 2, 0, LEAN) : go(T.SHOT + 600, T.SHOT + 1000, PEEK_X + 2, YOU.x, LEAN, 0);
    return { ...p, f: 1, rifle: true };
  }

  // You, drawn in full (not from sprites), so you stay sharp with the camera right on your hands.
  function drawYou(g, t, now) {
    if (!youO) return;
    if (t < T.WALL + 260) return drawEarly(g, t, now);
    const st = stance(t);
    const loading = t >= T.SPIN[0] + 250 && t < T.AIM[0];
    const u = loading ? t - T.INSERT[0] : 1e9;
    const flinch = t - lastFlinch < 130 && t > T.WALL && !st.rifle && st.lean < 0.02 ? -0.06 : 0;
    const recoil = t >= T.SHOT ? (1 - easeOut(span(t, T.SHOT, T.SHOT + 260))) * 5 : 0;
    const bob = Math.sin(now / 320) * 0.8;
    // The rifle's middle and tilt in your units: tilted up while you load, held level in the world while you lean.
    const mid = loading ? REL : { x: AIMED.x - recoil, y: AIMED.y };
    const tilt = loading ? REL.a : -st.lean;
    const hands = loading ? reloadHands(u) : { far: rifleTo(mid, tilt, -4, 5), near: rifleTo(mid, tilt, -15, 5), round: null };
    const rot = st.lean + flinch;
    const reach = st.rifle ? [[hands.far.x, hands.far.y], [hands.near.x, hands.near.y]] : st.punch ? punchHands(t) : undefined;
    lit(g, t, YOU.x, YOU.y, (q) => {
      q.translate(st.x, YOU.y);
      q.rotate(rot);
      drawHero(q, { ...youO, x: 0, y: 0, f: st.f, t: now, gun: PISTOL, noGun: st.rifle || st.punch, reach });
      if (!st.rifle) return;
      q.scale(st.f, 1);
      q.translate(0, bob);
      q.save();
      q.translate(mid.x, mid.y);
      q.rotate(tilt);
      q.scale(0.5, 0.5);
      drawRifle(q, u, now, hands.round);
      q.restore();
      // The working hand over the rifle.
      sniperReach(q, [hands.near.x, hands.near.y]);
    });
    // The muzzle in the world, for the laser and the shot.
    const m = rifleTo(mid, tilt, 50, 0);
    const mx = st.f * m.x;
    const my = m.y + bob;
    muzzle = { x: st.x + mx * Math.cos(rot) - my * Math.sin(rot), y: YOU.y + mx * Math.sin(rot) + my * Math.cos(rot) };
    if (t >= T.SHOT && t < T.SHOT + 90) {
      star(g, muzzle.x + 2, muzzle.y, 16, CREAM);
      star(g, muzzle.x + 2, muzzle.y, 8, '#ff9a2e');
    }
    // The idea: a glint in your eye.
    const gl = t >= T.EYE ? Math.sin(span(t, T.EYE, T.EYE + 500) * Math.PI) : 0;
    if (gl > 0) star(g, st.x + 7, YOU.y - 45, 1.5 + gl * 3.5, CREAM);
  }

  // Your hands for the punch, your units facing right: [guard, fist]. Up into a guard, the fist back, out through the wall, back down.
  function punchHands(t) {
    const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    const rest = [7.4, -16.6];
    const guard = [6, -24];
    const back = [-3, -25];
    const hit = [20, -28];
    let near;
    if (t < T.WIND[0]) near = lerp(rest, guard, ease(span(t, T.STOW, T.STOW + 300)));
    else if (t < T.WIND[1]) near = lerp(guard, back, ease(span(t, ...T.WIND)));
    else if (t < T.CRUMBLE) near = lerp(back, hit, easeOut(span(t, T.WIND[1], T.CRUMBLE)));
    else near = lerp(hit, rest, ease(span(t, T.CRUMBLE + 250, T.CRUMBLE + 800)));
    const far = lerp(lerp([-10, -13.6], [1, -25], ease(span(t, T.STOW, T.STOW + 300))), [-10, -13.6], ease(span(t, T.CRUMBLE + 300, T.CRUMBLE + 800)));
    return [far, near];
  }

  function drawTheWall(g, t) {
    if (t < T.WALL) return;
    const age = t - T.CRUMBLE;
    if (age >= 130) {
      if (rubble) drawRubble(g, t);
    } else {
      const n = wallHits(t);
      // It cracks under the volley but stays whole (Adrian, Nov 14), until you hit it.
      const hp = n < 12 ? 10 : n < 26 ? 5 : 2;
      // Drawn exactly as a fight draws it (Dec 17, Adrian: "the Mossback wall looks so bad ... it's buggin on the film": the film had laid
      // the night's light over it, which turned its stone lilac and its grass grey). It comes up by its own rule.
      const age = Math.min(40, ((t - T.WALL) / 1000) * STEPS_PER_SEC);
      g.save();
      g.translate(WALL_X, FLOOR);
      doubled(() => Fx.drawWall(g, { t: WALL_STEPS - age, hp, mh: 10, full: WALL_STEPS }, 0, 0, 0));
      g.restore();
      // The beat it holds: cracks racing out from your fist, white-hot then dark.
      if (age >= 0) {
        const k = easeOut(age / 130);
        for (const [c, w] of [['#2a1a0c', 2.2], [CREAM, 0.9]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (const [a, len] of CRACKS) {
            g.moveTo(FIST.x + 1, FIST.y);
            g.lineTo(FIST.x + 1 + Math.cos(a) * len * k * 0.6, FIST.y + Math.sin(a) * len * k * 0.6 + 2);
            g.lineTo(FIST.x + 1 + Math.cos(a) * len * k, FIST.y + Math.sin(a) * len * k);
          }
          g.stroke();
        }
      }
    }
    // The hit: a flash and a ring of air off your knuckles.
    if (age >= 0 && age < 300) {
      const u = age / 300;
      star(g, FIST.x, FIST.y, 4 + 12 * (1 - u), CREAM);
      const r = 8 + easeOut(u) * 40;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = (1 - u) * 0.3;
      g.drawImage(RING(), FIST.x - r, FIST.y - r, r * 2, r * 2);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    }
  }

  // The pieces, each cut from the wall's picture, its broken sides dark.
  function drawRubble(g, t) {
    for (const p of rubble) {
      const alpha = p.wet ? 1 - p.sunk / 700 : 1;
      if (alpha <= 0) continue;
      g.save();
      g.globalAlpha = alpha;
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.save();
      g.beginPath();
      p.b.poly.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
      g.closePath();
      g.clip();
      g.drawImage(wallImg, -22 - p.b.c.x, -89 - p.b.c.y, 44, 92);
      g.restore();
      g.strokeStyle = '#2a1a0c';
      g.lineWidth = 1.3;
      g.beginPath();
      p.b.poly.forEach((q, i) => {
        if (!p.b.edges[i]) return;
        const n = p.b.poly[(i + 1) % p.b.poly.length];
        g.moveTo(q.x, q.y);
        g.lineTo(n.x, n.y);
      });
      g.stroke();
      g.restore();
    }
  }

  function drawShots(g, t) {
    if (t < T.V || t > T.BOOM + 200) return;
    for (const s of shots) {
      if (t < s.at || t > s.hit) continue;
      const u = (t - s.at) / (s.hit - s.at);
      const x = mix(s.mx, s.x, u);
      const y = mix(s.my, s.y, u);
      const dx = (s.x - s.mx) / Math.hypot(s.x - s.mx, s.y - s.my);
      const dy = (s.y - s.my) / Math.hypot(s.x - s.mx, s.y - s.my);
      // A thin streak of light, tapering off behind (Dec 17: they read as flying sticks up close).
      for (const [c, w, len] of [['rgba(255,176,80,.45)', 1.2, 30], ['rgba(255,241,200,.95)', 0.6, 11]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x - dx * len, y - dy * len);
        g.lineTo(x - dy * w, y + dx * w);
        g.lineTo(x + dx * 1.6, y + dy * 1.6);
        g.lineTo(x + dy * w, y - dx * w);
        g.closePath();
        g.fill();
      }
    }
    // Your shot (Dec 17): the round itself, a hot streak crossing the water to the cask, a fading trail on the air behind it.
    if (t >= T.SHOT && t < T.BOOM + 120) {
      shotFrom ??= { ...muzzle };
      const u = span(t, T.SHOT, T.BOOM);
      const to = { x: BAR.x - 4, y: BAR.y - 14 };
      const x = mix(shotFrom.x, to.x, u);
      const y = mix(shotFrom.y, to.y, u);
      g.globalAlpha = 0.35 * (1 - span(t, T.BOOM - 60, T.BOOM + 120));
      g.strokeStyle = '#e8e2d0';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(shotFrom.x, shotFrom.y);
      g.lineTo(x, y);
      g.stroke();
      g.globalAlpha = 1;
      if (u < 1) {
        const dx = (to.x - shotFrom.x) / Math.hypot(to.x - shotFrom.x, to.y - shotFrom.y);
        const dy = (to.y - shotFrom.y) / Math.hypot(to.x - shotFrom.x, to.y - shotFrom.y);
        for (const [c, w, len] of [['rgba(255,176,80,.5)', 1.8, 60], ['rgba(255,246,220,1)', 0.9, 22]]) {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x - dx * len, y - dy * len);
          g.lineTo(x - dy * w, y + dx * w);
          g.lineTo(x + dx * 2, y + dy * 2);
          g.lineTo(x + dy * w, y - dx * w);
          g.closePath();
          g.fill();
        }
      }
    }
  }

  function drawLaser(g, t, now) {
    if (t < T.LASER[0] || t >= T.SHOT) return;
    const head = laserHead(t);
    g.fillStyle = 'rgba(255,80,72,.85)';
    g.fillRect(muzzle.x, muzzle.y - 0.5, head - muzzle.x, 1);
    if (t >= T.LASER[1]) {
      const pulse = 0.5 + 0.5 * Math.sin(now / 90);
      const jx = Math.sin(now / 410) * 0.6;
      const jy = Math.cos(now / 530) * 0.6;
      g.fillStyle = 'rgba(255,90,80,.95)';
      g.beginPath();
      g.arc(head + jx, muzzle.y + jy, 1.8 + pulse * 0.9, 0, TAU);
      g.fill();
      g.fillStyle = '#ffe2da';
      g.fillRect(head + jx - 0.6, muzzle.y + jy - 0.6, 1.2, 1.2);
    }
  }

  function drawParts(g) {
    for (const p of parts) {
      if (p.delay > 0) continue;
      const f = Math.max(0, p.life / p.max);
      if (p.k === 'spark' || p.k === 'ember') {
        g.globalAlpha = Math.min(1, f * 1.6);
        g.fillStyle = p.k === 'spark' ? (f > 0.6 ? '#fff4d4' : '#ffb32e') : '#ffa040';
        g.fillRect(p.x - 1, p.y - 1, 2, 2);
      } else if (p.k === 'spray') {
        g.globalAlpha = Math.min(1, f * 1.4);
        g.fillStyle = f > 0.5 ? '#f4f0e0' : '#c8d2dc';
        g.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
      } else if (p.k === 'chip' || p.k === 'debris') {
        g.globalAlpha = Math.min(1, f * 2);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = p.c;
        g.fillRect(-p.s / 2, -p.s / 3, p.s, (p.s * 2) / 3);
        g.restore();
      } else if (p.k === 'petal') {
        g.globalAlpha = Math.min(1, f * 3);
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        g.fillStyle = PETAL;
        g.beginPath();
        g.ellipse(0, 0, 3.2, 1.7, 0, 0, TAU);
        g.fill();
        g.restore();
      } else if (p.k === 'fire') {
        g.globalAlpha = Math.min(1, f * 1.5);
        const s = 32 * p.s * (1.4 - f * 0.4);
        g.drawImage(FIRE(), p.x - s / 2, p.y - s / 2, s, s);
      } else {
        const img = p.k === 'bomb' ? BOMB() : p.k === 'steam' ? STEAM() : p.k === 'dust' ? DUST() : SMOKE();
        // A bomb's smoke is there at once (it hides them going) and thins as it spreads.
        g.globalAlpha = p.k === 'bomb' ? Math.min(1, f * 1.5) * 0.95 : Math.sin(f * Math.PI) * (p.k === 'smoke' ? 0.5 : p.k === 'steam' ? 0.3 : 0.5);
        const s = 32 * p.s;
        g.drawImage(img, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    g.globalAlpha = 1;
  }

  function drawBooms(g, t) {
    for (const b of booms) {
      const age = t - b.at;
      if (age < 0 || age > 700) continue;
      // The flash at its heart: a wide soft light, faint for the small ones, so the deck's four don't sit there as four balls (Dec 17).
      if (age < 260) {
        const r = b.size * (2.6 + (age / 260) * 1.2);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = (1 - age / 260) * (b.big ? 0.95 : 0.5);
        g.drawImage(GLOW(), b.x - r, b.y - r, r * 2, r * 2);
        g.globalCompositeOperation = 'source-over';
      }
      // The push of air: the big one only, a soft band, flattened on the water under it.
      if (!b.big) continue;
      const u = easeOut(age / 700);
      const r = b.size * (0.5 + u * 3);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = (1 - u) * 0.3;
      g.drawImage(RING(), b.x - r, b.y - r, r * 2, r * 2);
      g.drawImage(RING(), b.x - 30 - u * 280, WATER + 2 - 4 - u * 12, 60 + u * 560, 8 + u * 24);
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  }

  // A crown of water where something big goes in, and its rings across the pond.
  function drawSplashes(g, t) {
    for (const s of splashes) {
      const age = t - s.at;
      if (age < 0 || age > 1800) continue;
      const p = Math.min(1, age / 800);
      // Dec 17: jets fanning out of one foot, tapered and see-through (they were outlined ovals, like candles in a row).
      const up = Math.sin(Math.min(1, p * 1.3) * Math.PI);
      if (p < 1 && up > 0.02) {
        const n = s.big < 0.35 ? 3 : 9;
        const base = 3 + 13 * s.big * (1 + p * 0.6);
        for (const [c, a, k] of [['#6f86a8', 0.5, 1], ['#c3d0e0', 0.55, 0.6]]) {
          g.fillStyle = c;
          g.globalAlpha = a * (1 - p * p);
          g.beginPath();
          for (let i = 0; i < n; i++) {
            const u = (i / (n - 1)) * 2 - 1;
            const j = 0.35 + 0.65 * Math.abs(Math.sin(s.x * 1.7 + i * 2.4));
            const h = (10 + 34 * Math.cos(u * 1.3)) * Math.sqrt(s.big) * up * j * k + 2;
            const x0 = s.x + u * base;
            const x1 = x0 + u * (12 + 30 * p) * s.big;
            const w = (1.2 + 2.6 * s.big) * k * (1 - p * 0.4);
            g.moveTo(x0 - w, WATER + 1);
            g.quadraticCurveTo(x0 + (x1 - x0) * 0.3 - w * 0.6, WATER - h * 0.6, x1, WATER - h);
            g.quadraticCurveTo(x0 + (x1 - x0) * 0.4 + w * 0.8, WATER - h * 0.5, x0 + w, WATER + 1);
          }
          g.ellipse(s.x, WATER + 1, base * k + 2, 2.4 * k, 0, 0, TAU);
          g.fill();
        }
      }
      for (let i = 0; i < (s.big < 0.3 ? 1 : 3); i++) {
        const u = Math.max(0, age / 1800 - i * 0.12);
        if (u <= 0) continue;
        g.globalAlpha = (1 - u) ** 1.5 * 0.45;
        g.strokeStyle = '#c4d0e0';
        g.lineWidth = 1.1;
        g.beginPath();
        g.ellipse(s.x, WATER + 2, 12 + u * 120 * s.big, 3 + u * 9 * s.big, 0, 0, TAU);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  // The fire's warm light over the wreck, and its gold lying broken on the water.
  function drawGlow(g, t, now) {
    if (t < T.BOOM) return;
    const list = flames(t);
    if (!list.length) return;
    const heat = Math.min(1, (t - T.BOOM) / 300) * mix(1, 0.55, span(t, T.BREAK, T.FADE[0]));
    let cx = 0;
    let cy = 0;
    for (const f of list) {
      cx += f.x;
      cy += f.y;
    }
    cx /= list.length;
    cy /= list.length;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.32 * heat * (0.9 + 0.1 * Math.sin(now / 90));
    g.drawImage(GLOW(), cx - 240, cy - 200, 480, 400);
    g.globalCompositeOperation = 'source-over';
    for (const [i, f] of list.entries()) {
      if (f.y > WATER - 2 || i % 2) continue;
      for (let k = 0; k < 4; k++) {
        g.globalAlpha = (0.3 - k * 0.06) * f.s * (0.7 + 0.3 * Math.sin(now / 120 + i + k));
        g.fillStyle = k % 2 ? '#ffb347' : '#ffd98a';
        const w = (10 - k * 2) * f.s + Math.sin(now / 200 + k + i) * 2;
        g.fillRect(f.x - w / 2 + Math.sin(now / 300 + k) * 2, WATER + 4 + k * 5, w, 1.3);
      }
    }
    g.globalAlpha = 1;
  }

  // ---------- The rifle in your hands ----------
  // The old close-up's rifle, now drawn in the scene in your hands (Adrian, Nov 14), at half size, so the camera can come right in on it.
  // Its own units: muzzle at 50, stock at -51, barrel along y 0. u: ms into the reload (huge once loaded). round: where the round is, or null.
  function drawRifle(g, u, now, round) {
    const lw = 2.6;
    const part = (fill, path) => outlined(g, fill, path, lw);
    const b = boltAt(u);
    // Stock, grip and trigger guard.
    part('#2f3a4c', () => {
      g.moveTo(-50, -3);
      g.lineTo(-20, -5);
      g.lineTo(-16, 4);
      g.lineTo(-22, 6);
      g.lineTo(-50, 8);
      g.quadraticCurveTo(-53, 2.5, -50, -3);
      g.closePath();
    });
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(-48, -2.6, 26, 1.2);
    part('#1d2533', () => g.roundRect(-51, -3.5, 3, 12, 1));
    part('#2f3a4c', () => {
      g.moveTo(-19, 4);
      g.lineTo(-15, 13);
      g.lineTo(-11, 13);
      g.lineTo(-12, 4);
      g.closePath();
    });
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(-10, 4);
    g.quadraticCurveTo(-8, 9, -4, 9);
    g.lineTo(-2, 4);
    g.stroke();
    // Barrel and its muzzle.
    part('#59657a', () => g.roundRect(10, -2.2, 38, 4.4, 1));
    g.fillStyle = 'rgba(255,255,255,.22)';
    g.fillRect(11, -1.6, 36, 0.9);
    part('#3c4556', () => g.roundRect(45, -3, 5, 6, 1));
    // The receiver, with the ejection port open over the chamber.
    part('#2f3a4c', () => g.roundRect(-20, -5, 31, 9, 1.5));
    part('#06080c', () => g.roundRect(-6, -4.6, 12, 4, 0.8));
    if (round) {
      part(GOLD, () => g.roundRect(round.x - 3.5, round.y - 1.2, 7, 2.4, 0.6));
      part('#b8743a', () => {
        g.moveTo(round.x + 3.5, round.y - 1);
        g.quadraticCurveTo(round.x + 7, round.y, round.x + 3.5, round.y + 1);
        g.closePath();
      });
      g.fillStyle = CREAM;
      g.fillRect(round.x - 3, round.y - 1, 6, 0.6);
    }
    // The bolt: a steel body in the port, the handle with its gold knob.
    part('#7a8496', () => g.roundRect(b.x, -4, 14, 3, 1));
    g.save();
    g.translate(b.x + 1, -2.5);
    g.rotate(b.r);
    part('#59657a', () => g.roundRect(-0.9, 0, 1.8, 7, 0.8));
    part(GOLD, () => g.arc(0, 7.6, 1.8, 0, TAU));
    g.fillStyle = CREAM;
    g.fillRect(-0.8, 6.6, 0.8, 0.8);
    g.restore();
    // The scope on its rings: gold, with a lens catching light at the front.
    part('#2f3a4c', () => g.roundRect(-10, -7, 3, 3, 0.6));
    part('#2f3a4c', () => g.roundRect(6, -7, 3, 3, 0.6));
    part(GOLD, () => g.roundRect(-13, -12.5, 27, 5.5, 2));
    part('#8a6420', () => g.roundRect(12, -13.2, 3.5, 7, 1));
    part('#8a6420', () => g.roundRect(-15, -13, 3, 6.4, 1));
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fillRect(-11, -11.8, 22, 1);
    star(g, 15.5, -9.7, 1.4 + Math.max(0, Math.sin(now * 0.006)) * 1.2, CREAM);
    // A sheen running down the barrel once it's loaded.
    const sh = span(u, ...R.SHEEN);
    if (sh > 0 && sh < 1) {
      const x = mix(-50, 50, sh);
      const was = g.globalAlpha;
      g.globalAlpha = was * Math.sin(sh * Math.PI) * 0.6;
      g.fillStyle = '#fff6dc';
      g.fillRect(x - 1.5, -12.5, 3, 5.5);
      g.fillRect(x - 1, -2.2, 2, 4.4);
      g.globalAlpha = was;
    }
  }
}
