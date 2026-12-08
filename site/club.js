// Area 1's second half, The Crown (Adrian, Nov 16; docs/club.md): The Boss's nightclub, top down on one rope, then his wine cellar, a wall
// blown open, and his gold mine behind it (mine.js, x past SECRET). This file is the rules; crown.js is the art. Adrian's: the club, the
// outside kept, top down, the rope as the spine (bounding rappel, upside-down firing, crash through glass, cut and drop), floors that never
// see each other, every floor its own and some empty, dark with blinking lights, men busy who get surprised, fumble their guns and fight,
// girls and guests who run, the Sniper cold and professional, zoom 1.3, the name, the wine cellar and the charges into the mine. Every
// layout, number, timing and line here is mine, unconfirmed.
//
// Every floor is its own band of the world, side by side and far apart, so the camera (kept inside the band you're in) can never show
// another. A band is [x0, x1]: the rope's shaft from x0 to `glass`, the room from `glass` to x1, its outer wall (windows onto the snow).
// Between floors you go down through the slab in the dark and come out of the next band's shaft roof: nobody sees the cut.
import { KEY, PH, PW, STEPS_PER_SEC, push } from './sim.js';

const secs = (s) => Math.round(s * STEPS_PER_SEC);
export const FLOOR = 345;
// The room's ceiling: 340 up. At the zoom the camera shows a little of the slab above it.
export const CEIL = 5;
// Where a band's rope comes in, high in its shaft, and how far down the shaft goes before it's the next floor's turn.
export const ROPE_TOP = -560;
export const SLAB = FLOOR + 185;
export const ZOOM = 1.3;
export const SHAFT_W = 220;
// The rope hangs this far out from the shaft's back wall; your boots bound off the wall.
export const ROPE_IN = 70;
export const WALL_IN = 22;

// The floors, top down. kind: 'rope' (cleared from the rope), 'pass' (the rope goes on through, nobody there), 'foot' (swing in, cross
// it, the hatch at `hatch` takes you down), 'cellar' (the rope ends over it, you cut it and drop). stop: where your feet hang.
// door: where the guests run to. Every room's numbers are mine.
export const BANDS = [
  { key: 'office', name: 'The office', kind: 'rope', x0: -9400, x1: -8180, stop: FLOOR, invert: true, door: -8300 },
  { key: 'casino', name: 'The casino', kind: 'foot', x0: -7700, x1: -5880, stop: FLOOR - 92, hatch: -6020, door: -6400 },
  { key: 'reno', name: 'Closed for refit', kind: 'pass', x0: -5400, x1: -4180 },
  { key: 'lounge', name: 'The lounge', kind: 'foot', x0: -3700, x1: -2080, stop: FLOOR - 92, hatch: -2250, door: -3155 },
  { key: 'dance', name: 'The floor', kind: 'foot', x0: -1600, x1: 520, stop: FLOOR - 92, hatch: 360, door: 470 },
  { key: 'cellar', name: 'The wine cellar', kind: 'cellar', x0: 900, x1: 3470, rope: 1090, stop: 120, door: null },
];
for (const b of BANDS) {
  b.glass = b.kind === 'cellar' ? b.x0 : b.x0 + SHAFT_W;
  b.rope ??= b.x0 + ROPE_IN;
  b.land = b.glass + 116;
}
export const CELLAR = BANDS.length - 1;
// The cellar's back wall, where the charges go; past it, once it's blown, the mine.
export const BLAST_X = 3420;
export const BLAST_AT = 3330;
export const MINE_FROM = 3470;
export const bandAt = (x) => BANDS.findIndex((b) => x >= b.x0 - 200 && x <= b.x1 + 200);

// Each room's floors. off: reached on the rope or a hatch, never by a jump. The gaps are holes: the casino's none, the lounge's orchestra
// pit, the floor's two stage traps and the cellar's old well.
const B = Object.fromEntries(BANDS.map((b) => [b.key, b]));
export const CLUB_PLATFORMS = [
  { x: B.office.glass, y: FLOOR, w: B.office.x1 - B.office.glass, club: 0, off: true },
  { x: B.casino.glass, y: FLOOR, w: B.casino.x1 - B.casino.glass, club: 1, off: true },
  // The high rollers' gallery over the bar: only a double jump gets you up there, and its hatch is the way down.
  { x: -6300, y: FLOOR - 128, w: B.casino.x1 + 6300, club: 1 },
  { x: B.reno.glass, y: FLOOR, w: B.reno.x1 - B.reno.glass, club: 2, off: true },
  { x: B.lounge.glass, y: FLOOR, w: -3020 - B.lounge.glass, club: 3, off: true },
  { x: -2930, y: FLOOR, w: B.lounge.x1 + 2930, club: 3 },
  { x: B.dance.glass, y: FLOOR, w: -1050 - B.dance.glass, club: 4, off: true },
  { x: -990, y: FLOOR, w: 240, club: 4 },
  { x: -690, y: FLOOR, w: B.dance.x1 + 690, club: 4 },
  { x: B.cellar.x0 + 40, y: FLOOR, w: 2050 - B.cellar.x0 - 40, club: 5, off: true },
  { x: 2140, y: FLOOR, w: 3445 - 2140, club: 5 },
];

// Checkpoints: where each crash lands you, and the cellar's floor under the rope.
export const CLUB_CHECKS = [
  { x: B.casino.land - 10, y: FLOOR },
  { x: B.lounge.land - 10, y: FLOOR },
  { x: B.dance.land - 10, y: FLOOR },
  { x: B.cellar.rope - 30, y: FLOOR },
  { x: 2450, y: FLOOR },
];

// ---------- His men in the club. act: what they're doing until they see you. see: how far they notice you. fear: "It's him." ----------
const MAN = { mafia: true, kind: 'club', label: 'Mafia man' };
const man = (band, x, y, act, extra = {}) => ({ ...MAN, club: band, x, y, act, ...extra });
export const CLUB_MEN = [
  // The office: the phone, the money, the safe.
  man(0, -8930, FLOOR, 'phone', { see: 9999, f: 1 }),
  man(0, -8640, FLOOR, 'count', { see: 9999, f: -1 }),
  man(0, -8390, FLOOR, 'safe', { see: 9999, f: 1 }),
  // The casino: cards at two tables, a drink at the bar, a smoke up on the gallery.
  man(1, -7030, FLOOR, 'cards', { see: 520, f: 1 }),
  man(1, -6810, FLOOR, 'cards', { see: 520, fear: 1, f: 1 }),
  man(1, -6240, FLOOR, 'drink', { see: 440, f: 1 }),
  man(1, -6150, FLOOR - 128, 'smoke', { see: 600, f: -1 }),
  // The lounge: a sleeper in a booth, one at the bar, one by the tables, one at the piano.
  man(3, -3080, FLOOR, 'sleep', { see: 140, f: 1 }),
  man(3, -3330, FLOOR, 'drink', { see: 460, fear: 1, f: -1 }),
  man(3, -2300, FLOOR, 'smoke', { see: 500, f: -1 }),
  man(3, -2540, FLOOR, 'piano', { see: 460, f: 1 }),
  // The floor: dancing badly, mopping, at the bar, by the coat check.
  man(4, -1200, FLOOR, 'dance', { see: 380, f: 1 }),
  man(4, -470, FLOOR, 'dance', { see: 380, f: -1 }),
  man(4, -150, FLOOR, 'mop', { see: 420, fear: 1, f: -1 }),
  man(4, 150, FLOOR, 'drink', { see: 520, f: 1 }),
  man(4, 300, FLOOR, 'smoke', { see: 520, f: -1 }),
  // The cellar: one filling his glass, one asleep on the sacks, one counting by the chute.
  man(5, 1720, FLOOR, 'wine', { see: 460, f: 1 }),
  man(5, 2700, FLOOR, 'sleep', { see: 160, fear: 1, f: -1 }),
  man(5, 3150, FLOOR, 'count', { see: 520, f: -1 }),
];

// ---------- Timings (steps) ----------
// Bounding down the rope: a kick off the wall, a drop, boots back on the wall.
export const BOUND = { steps: 13, dy: 150, out: 34, touch: 4 };
export const PASS_BOUND = { steps: 18, dy: 115, out: 26, touch: 6 };
// The upside-down turn at the office (and back).
export const FLIP = 10;
// Crash: plant against the wall, kick, hit the glass (it slows there), fly, land, rise.
export const CRASH = { plant: 9, kick: 21, slow: 31, fly: 40, rise: 52 };
// Clipping on at a hatch: kneel and clip, open it, step off and go down through the dark.
export const CLIP = { kneel: 14, open: 24, drop: 46 };
// Over the cellar: hang, the knife, the cut; then you fall on your own.
export const CUT = { draw: 10, cut: 22 };
// A man who sees you: startled, then the gun out of his jacket. A frightened one backs off first.
export const STARTLE = 9;
export const SURPRISE = 26;
export const FEAR = 20;
const MEN_FIRE = 38;
const FIRE_REACH = 760;
// After you come back at a flag, his men hold their fire this long (Adrian, Nov 14: flags are always safe).
export const FLAG_GRACE = secs(2.5);
// Hits that put a man down out cold.
export const KO_HITS = 5;
const HATCH_REACH = 34;
const CHARGE_REACH = 70;

// Smooth 0-1.
const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const lerp = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

// Where you are t steps (fractional) into a scripted move, so the page can draw it smoothly between steps. s: the state, b: the band.
// Returns { x, y, f, pose, u } with pose one of sniper.js's club states.
export function scriptAt(s, band, t, from = null) {
  const b = BANDS[band];
  if (s === 'crash') {
    const C = CRASH;
    const wall = b.x0 + WALL_IN + 14;
    if (t < C.plant) {
      const u = ease(t / C.plant);
      return { x: lerp(b.rope, wall, u), y: b.stop + 4 * u, f: 1, pose: 'plant', u: t / C.plant };
    }
    if (t < C.kick) {
      const u = (t - C.plant) / (C.kick - C.plant);
      return { x: lerp(wall, b.glass - 10, ease(u) * 0.6 + u * 0.4), y: b.stop + 4 + 26 * u * u, f: 1, pose: 'flyin', u };
    }
    if (t < C.slow) {
      // Through the glass in slow motion.
      const u = (t - C.kick) / (C.slow - C.kick);
      return { x: lerp(b.glass - 10, b.glass + 22, u), y: b.stop + 30 + 12 * u, f: 1, pose: 'flyin', u: 1 };
    }
    if (t < C.fly) {
      const u = (t - C.slow) / (C.fly - C.slow);
      return { x: lerp(b.glass + 22, b.land, ease(u) * 0.5 + u * 0.5), y: lerp(b.stop + 42, FLOOR, u * u), f: 1, pose: 'tuckin', u };
    }
    return { x: b.land, y: FLOOR, f: 1, pose: 'crouch', u: span(t, C.fly, C.rise) };
  }
  if (s === 'clip') {
    const C = CLIP;
    const x = b.hatch;
    if (t < C.open) return { x: x - 18, y: FLOOR, f: 1, pose: 'kneel', u: t / C.open };
    const u = span(t, C.open, C.drop);
    return { x: x - 4, y: FLOOR + (SLAB - FLOOR) * u * u, f: 1, pose: 'rappel', u };
  }
  if (s === 'cut') return { x: b.rope, y: b.stop, f: 1, pose: t < CUT.draw ? 'rappel' : 'cutrope', u: span(t, CUT.draw, CUT.cut) };
  if (s === 'flip') return { x: b.rope, y: b.stop, f: 1, pose: 'rappel', u: clamp01(t / FLIP) };
  return from;
}

// A bound down the rope: u 0-1 through it. Out from the wall and back, dropping as it goes.
export function boundAt(b, y0, dy, u, P = BOUND) {
  const push = Math.sin(Math.PI * clamp01(u));
  return { x: b.rope + P.out * push, y: y0 + dy * ease(clamp01(u)) };
}

// ---------- The room's side ----------
// Called by campaign.js's createRoad for the road with `club`. It moves you on the rope and through the scripted moves, runs his men
// (busy, surprised, fighting), takes them out (the shaft, the windows, the holes, out cold), and opens the cellar's wall.
export function createClub({ game, me, fly }) {
  // Where you are in the club. s: down (on the rope, going down), hold (stopped at the floor's stop), flip, crash, foot, clip, cut, done.
  const st = { s: 'down', b: 0, t: 0, y0: ROPE_TOP, dy: 0, bt: 0, inv: 0, grace: 0, through: 0 };
  // Men out cold, as [x, y, f, id], for the page to draw where they dropped.
  const kos = [];
  let outs = 0;
  let blasted = false;
  let planted = false;
  // Glass broken per band (the office's pane, the crash windows).
  const broke = BANDS.map(() => 0);
  const men = () => game.players.filter((p) => p.kind === 'club');
  const menIn = (band) => men().filter((p) => p.club === band);
  // The cellar's wall, until it's blown: nothing gets past it.
  const wallIds = [];
  for (let k = 0; k < 10; k++) {
    const id = -9000 - k;
    wallIds.push(id);
    game.walls.push({ id, o: -1, x: BLAST_X + 18, y: 440 - k * 76, hp: 1e9, t: 1e9, full: 1e9, lift: 1 });
  }

  function hang(band, y) {
    const b = BANDS[band];
    Object.assign(me, { ro: 1, x: b.rope, y, vx: 0, vy: 0, g: false, f: 1 });
  }
  function startBand(band) {
    st.b = band;
    st.s = 'down';
    st.t = 0;
    st.y0 = ROPE_TOP;
    st.bt = 0;
    st.inv = 0;
    st.through = 0;
    hang(band, ROPE_TOP);
    nextBound();
  }
  // The next bound: a full one, or what's left to the stop (a braking one).
  function nextBound() {
    const b = BANDS[st.b];
    const P = b.kind === 'pass' ? PASS_BOUND : BOUND;
    const end = b.kind === 'pass' || st.through ? SLAB : b.stop;
    st.y0 = me.y;
    st.dy = Math.min(P.dy, end - me.y);
    st.bt = 0;
  }
  startBand(0);

  // Anyone in the band with you who can see you, or who heard it, comes to.
  function alert(p, why = 0) {
    if (p.al >= 0) return;
    p.al = 0;
    p.why = why;
    game.fx.push({ k: 'clstartle', id: p.id, x: p.x, y: p.y - PH, f: p.f });
  }
  function alertBand(band, x, reach) {
    for (const p of menIn(band)) if (Math.abs(p.x - x) < reach) alert(p, 1);
  }

  // On the rope: only the turn and the gun (and, on a foot floor's stop, the push toward the glass).
  function keys(k, held) {
    const pressed = k & ~held;
    if (st.s === 'hold') {
      const b = BANDS[st.b];
      if (b.kind === 'foot' && pressed & KEY.RIGHT) {
        st.s = 'crash';
        st.t = 0;
        game.fx.push({ k: 'clkick', id: 0, x: me.x, y: me.y, f: 1 });
        return 0;
      }
      return k & (KEY.SHOOT | KEY.LEFT | KEY.RIGHT);
    }
    // Bounding down, his hands are on the line. Through a scripted move, nothing is yours. Falling after the cut, or past the wall, all of it.
    if (st.s === 'down' || st.s === 'flip' || st.s === 'crash' || st.s === 'clip' || st.s === 'cut') return 0;
    if (st.s !== 'foot') return k;
    // At a hatch with the room clear, J takes you down. At the cellar's wall, J sets the charges.
    const b = BANDS[st.b];
    if (b.hatch !== undefined && me.g && Math.abs(me.x - b.hatch) < HATCH_REACH && me.y === FLOOR - (st.b === 1 ? 128 : 0)) {
      if (pressed & KEY.SHOOT && !menIn(st.b).length) {
        st.s = 'clip';
        st.t = 0;
        Object.assign(me, { ro: 1, vx: 0, vy: 0 });
        game.fx.push({ k: 'clclip', id: 0, x: b.hatch, y: me.y, f: 1 });
        return 0;
      }
      return k & ~KEY.SHOOT;
    }
    return k;
  }
  // Where the hatch sits (the gallery's is up on it).
  const hatchY = (band) => (band === 1 ? FLOOR - 128 : FLOOR);

  // Before step(): the scripted moves set where you are.
  function before() {
    if (st.grace > 0) st.grace--;
    const b = BANDS[st.b];
    st.t++;
    if (st.s === 'down') {
      const P = b.kind === 'pass' ? PASS_BOUND : BOUND;
      st.bt++;
      const run = P.steps + P.touch;
      const u = Math.min(1, st.bt / P.steps);
      const at = boundAt(b, st.y0, st.dy, u, P);
      Object.assign(me, { x: at.x, y: at.y, vx: 0, vy: 0, ro: 1, g: false });
      if (st.bt >= run) {
        const end = b.kind === 'pass' || st.through ? SLAB : b.stop;
        if (me.y >= end - 0.5) arrive();
        else {
          game.fx.push({ k: 'clbound', id: 0, x: b.x0 + WALL_IN, y: me.y - 10, f: 1 });
          nextBound();
        }
      }
    } else if (st.s === 'flip') {
      Object.assign(me, { x: b.rope, y: b.stop, ro: 1, vx: 0, vy: 0, g: false });
      if (st.t >= FLIP) {
        if (st.inv) {
          st.s = 'hold';
          st.t = 0;
          // Hanging there upside down outside the glass: they all look up.
          for (const p of menIn(st.b)) alert(p, 1);
        } else {
          // Cleared: on down through the floor.
          st.s = 'down';
          st.t = 0;
          st.through = 1;
          nextBound();
        }
      }
    } else if (st.s === 'hold') {
      Object.assign(me, { x: b.rope, y: b.stop, ro: 1, vx: 0, vy: 0, g: false });
      // The office is cleared from the rope: when it's empty, turn back up and go on down.
      if (b.kind === 'rope' && !menIn(st.b).length && st.t > 6) {
        st.inv = 0;
        st.s = 'flip';
        st.t = 0;
        game.fx.push({ k: 'clclear', id: 0, x: me.x, y: me.y, f: 1 });
      }
    } else if (st.s === 'crash') {
      const at = scriptAt('crash', st.b, st.t);
      Object.assign(me, { x: at.x, y: at.y, vx: 0, vy: 0, ro: 1, g: false, f: 1 });
      if (st.t === CRASH.kick) {
        broke[st.b] = 1;
        game.fx.push({ k: 'clcrash', id: 0, x: b.glass, y: b.stop + 20, f: 1 });
        alertBand(st.b, b.glass, 900);
      }
      if (st.t === CRASH.fly) game.fx.push({ k: 'cllandhard', id: 0, x: b.land, y: FLOOR, f: 1 });
      if (st.t >= CRASH.rise) {
        st.s = 'foot';
        st.t = 0;
        Object.assign(me, { ro: 0, x: b.land, y: FLOOR, g: true, vx: 0, vy: 0, j: 2 });
      }
    } else if (st.s === 'clip') {
      const at = scriptAt('clip', st.b, st.t);
      Object.assign(me, { x: at.x, y: hatchY(st.b) + (at.y - FLOOR), vx: 0, vy: 0, ro: 1, g: false, f: 1 });
      if (st.t === CLIP.open) game.fx.push({ k: 'clhatch', id: 0, x: b.hatch, y: hatchY(st.b), f: 1 });
      if (st.t >= CLIP.drop) startBand(st.b + 1);
    } else if (st.s === 'cut') {
      Object.assign(me, { x: b.rope, y: b.stop, ro: 1, vx: 0, vy: 0, g: false, f: 1 });
      if (st.t === CUT.cut) {
        game.fx.push({ k: 'clcut', id: 0, x: b.rope, y: b.stop - PH - 10, f: 1 });
        Object.assign(me, { ro: 0, vy: 0, g: false, j: 0 });
        st.s = 'fall';
        st.t = 0;
      }
    } else if (st.s === 'fall' && me.g) {
      st.s = 'foot';
      st.t = 0;
      game.fx.push({ k: 'cllandhard', id: 0, x: me.x, y: me.y, f: 1, big: 1 });
      alertBand(st.b, me.x, 700);
    }
  }
  function arrive() {
    const b = BANDS[st.b];
    if (b.kind === 'pass' || st.through) return startBand(st.b + 1);
    st.t = 0;
    game.fx.push({ k: 'clbrake', id: 0, x: b.rope, y: b.stop - PH, f: 1 });
    if (b.kind === 'cellar') st.s = 'cut';
    else if (b.invert) {
      st.s = 'flip';
      st.inv = 1;
    } else st.s = 'hold';
  }

  // After step(): keep you inside the room's outer wall, his men's falls and windows, men out cold, the glass.
  function after() {
    const b = BANDS[st.b];
    if (st.s === 'foot' && me.x > b.x1 - 14) Object.assign(me, { x: b.x1 - 14, vx: Math.min(0, me.vx) });
    // A bullet through a pane breaks it (the office's, from either side).
    if (!broke[st.b] && game.bullets.some((u) => Math.abs(u.x - b.glass) < Math.abs(u.vx) + 6 && u.y > CEIL && u.y < FLOOR)) {
      broke[st.b] = 1;
      game.fx.push({ k: 'clpane', id: 0, x: b.glass, y: b.stop - 18, f: -1 });
    }
    for (const p of men()) {
      const pb = BANDS[p.club];
      // Hits this step: enough of them and he's out cold where he stands.
      const hits = game.fx.filter((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig')).length;
      if (hits) {
        p.kh = (p.kh ?? 0) + hits;
        alert(p, 2);
        // A shot in the room wakes the rest of it.
        alertBand(p.club, p.x, 900);
      }
      if (p.kh >= KO_HITS && p.g) {
        kos.push([Math.round(p.x), p.y, p.f, p.id, p.club]);
        out(p, 'clko');
        continue;
      }
      if (p.x > pb.x1 + 2) {
        // Out through the window into the snow.
        fly({ id: p.id, h: p.hero, n: -1, s: WINDOW_SCREAMS[outs % WINDOW_SCREAMS.length], x: p.x, y: p.y, d: 1, t: 0 });
        game.fx.push({ k: 'clwindow', id: p.id, x: pb.x1, y: p.y - PH / 2, f: 1 });
        out(p);
        continue;
      }
      if (!p.g && p.y > p.homeY + 40) {
        // Down the shaft, or a hole in the floor: gone screaming into the dark.
        fly({ id: p.id, h: p.hero, n: -1, s: DROP_SCREAMS[outs % DROP_SCREAMS.length], x: p.x, y: p.y, d: Math.sign(p.vx) || -1, t: 0, dn: 1 });
        out(p);
      }
    }
  }
  function out(p, k) {
    outs++;
    if (k) game.fx.push({ k, id: p.id, x: p.x, y: p.y, f: p.f });
    game.players = game.players.filter((o) => o !== p);
  }

  // His men's keys. Busy: nothing. Surprised: nothing (the page draws the jump and the fumble). Frightened: a few steps back. Then they
  // face you, keep their distance, and fire when you're level.
  function manKeys(p, floorAt) {
    if (p.al === undefined) p.al = -1;
    const dx = me.x - p.x;
    const far = Math.abs(dx);
    const here = bandAt(me.x) === p.club && st.s !== 'down';
    if (p.al < 0) {
      if (here && st.s === 'foot' && far < (p.see ?? 400) && Math.abs(me.y - p.y) < 160) alert(p);
      return 0;
    }
    p.al++;
    if (p.al < SURPRISE) {
      if (p.al === STARTLE) p.f = Math.sign(dx) || p.f;
      return 0;
    }
    p.f = Math.sign(dx) || p.f;
    if (!p.g || !here) return 0;
    if (p.fear && p.al < SURPRISE + FEAR) {
      const away = -Math.sign(dx) || -1;
      return floorAt(p.x + away * 24, p.y) ? (away < 0 ? KEY.LEFT : KEY.RIGHT) : 0;
    }
    const level = Math.abs(me.y - p.y) < 30;
    const fire = st.grace === 0 && level && far < FIRE_REACH && (game.tick + p.id * 13) % MEN_FIRE === 0 ? KEY.SHOOT : 0;
    // Too far: closer. Too close: a step back. Never off an edge.
    let dir = 0;
    if (far > 430) dir = Math.sign(dx);
    else if (far < 150) dir = -Math.sign(dx);
    if (dir && !floorAt(p.x + dir * 26, p.y)) dir = 0;
    // A man facing away while he backs off still faces you: the room turns him back after the step.
    return fire | (dir < 0 ? KEY.LEFT : dir > 0 ? KEY.RIGHT : 0);
  }

  // Back at a flag: on your feet in that room, his men holding fire a moment (Adrian, Nov 14).
  function fell(spot) {
    const band = bandAt(spot.x);
    me.ro = 0;
    // Past the cellar (the mine, or a test): nothing of the club's is yours any more.
    if (band < 0 || blasted) {
      st.s = 'done';
      st.b = CELLAR;
      return;
    }
    st.b = band;
    st.s = 'foot';
    st.t = 0;
    st.grace = FLAG_GRACE;
    me.ro = 0;
  }

  // The cellar's wall: J there with the cellar clear sets the charges (the room goes into its `blast` phase; the page plays the film).
  function atCharge() {
    return !planted && st.s === 'foot' && st.b === CELLAR && me.g && me.y === FLOOR && me.x > BLAST_AT - CHARGE_REACH && !menIn(CELLAR).length;
  }
  function plant() {
    planted = true;
    Object.assign(me, { x: BLAST_AT, vx: 0, f: 1 });
  }
  // The film's over: the wall is a hole, and you're standing in the dust where you took cover.
  function blast() {
    blasted = true;
    game.walls = game.walls.filter((w) => !wallIds.includes(w.id));
    Object.assign(me, { x: BLAST_AT - 40, y: FLOOR, vx: 0, vy: 0, g: true, ro: 0, f: 1 });
    st.s = 'done';
  }

  return {
    st,
    keys,
    before,
    after,
    manKeys,
    fell,
    atCharge,
    plant,
    blast,
    get planted() {
      return planted;
    },
    get blasted() {
      return blasted;
    },
    // In the club's rooms you're never on the mine's floors yet.
    inMine: () => blasted && me.x > MINE_FROM - 60,
    // Everything the page needs, under one key.
    camp: () => ({
      cb: {
        s: STATES.indexOf(st.s), b: st.b, t: st.t, inv: st.inv, bt: st.bt,
        men: men().map((p) => [p.id, ACTS.indexOf(p.act), p.al ?? -1, p.fear ? 1 : 0, p.club]),
        ko: kos, gb: broke, bl: +blasted, pl: +planted, ac: +atCharge(),
        ht: +(st.s === 'foot' && BANDS[st.b].hatch !== undefined && me.g && Math.abs(me.x - BANDS[st.b].hatch) < HATCH_REACH * 3),
        clear: +(!menIn(st.b).length), co: outs,
      },
    }),
  };
}
export const ACTS = ['phone', 'count', 'safe', 'cards', 'drink', 'smoke', 'sleep', 'piano', 'dance', 'mop', 'wine'];
export const STATES = ['down', 'hold', 'flip', 'crash', 'foot', 'clip', 'cut', 'fall', 'done'];
const WINDOW_SCREAMS = ['AAAAAAAAAA', 'NOT THE WINDOW', 'IT’S SNOWIIIING', 'MY HAAAT', 'I’M ON A BREAAAK'];
const DROP_SCREAMS = ['AAAAAAAAAA', 'WAAAAAIT', 'TELL MY MOTHER', 'NOOOOOO', 'I CAN’T SEE THE BOTTOOOM'];
