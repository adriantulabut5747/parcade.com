// Mech William's entrance, "Freight" (Dec 10, rebuilt the same night). Adrian's, the rebuild: the same elevator, made a movie with real
// danger and real weight: he never flies with you or holds steady in the air; he jumps down onto the roof from above, cuts a hole in it
// and swings his disc in at you; the asks S (duck, under the roof that's left, he follows you down), Dash (his swing), W (another
// attack: mine, a sweep along the floor), a fast-tap ask (mine: J into his arm's ram while the disc is jammed); he breaks the cables,
// the lift falls; before it hits, his boosters fire, the flames scorch and smoke the cage and he's gone, nobody sees where; slow motion,
// L: Rods' angler hook onto a short yellow hook only this film uses (you can't reach it in the fight), one swing, you drop onto the
// loft and land, the lift goes down, a small explosion; it stays in the bay, its roof a new floor (sim.js 'cage', longbay.js). Every miss
// its own death (cut, cut, cut and fallen, thrown, blown up), 3 s at most; each ask 0.8 s; 25-35 s. Kept from the first "Freight": the
// shaft, the tower, the cage, the music from the disc on, a retry's Skip straight to the fight. Everything else (staging, numbers,
// looks, sounds, the deaths, the W and fast-tap attacks) is mine, unseen by him.
//
//  RIDE   the cage going down the steel tower through the rock, the bulb swinging; you look down past the floor at the drop. Grit sifts.
//  THUD   he drops onto the roof from above: it caves, the cage lurches on its cable and the brake slips.
//  CUT    up on his feet, the disc spun up; he kneels and cuts a ring out of the roof. Sparks rain on you; the plate falls in.
//  ASK 1  S: the disc comes down through the hole at you; you duck into the corner under the roof that's left and he follows you down
//         till his boom is at full stretch, the disc ringing just over your back (Dec 10: arcs, wind-ups, recoil; one knee).
//  ASK 2  Shift: he swings it flat across the cage into your corner; you dive through under it.
//  ASK 3  W: he sweeps it along the floor at your shins; you jump it; it bites into the corner post and jams.
//  ASK 4  J, fast: shoot the ram of his arm while he wrenches the disc free; it bursts, the arm goes dead.
//  BREAK  he tears the dead arm out, stamps on the crosshead: the cables go one by one and the cage falls, its safeties sparking.
//  BOOST  out of the throat into the bay he kicks off on his jets: the flames scorch the roof, smoke wisps in, he's gone.
//  ASK 5  slow motion: L, Rods' hook out of the hole onto the yellow hook; it yanks you out as the cage drops away.
//  SWING  one swing, let go, down onto the loft. The cage hits the bay floor below: a small explosion, and it stays.
//  END    his jets in the dark up the bay; he drops, braking hard, and lands; his card; the face-off.
import { drawHero, stampHero } from './heroes.js';
import { STATES } from './sniper.js';
import { KEY, MECH_ARMOUR } from './sim.js';
import * as Mech from './mech.js';
import { paintDisc } from './mechbody.js';
import * as Fx from './fx.js';
import { BAY_L, BAY_R, drawBayLens, hallShock, setCageDown } from './longbay.js';
import { play, setSong, setSongLevel, setMechTier, cueSong, musicRise, LIFT_CUE } from './audio.js';
import { PHONE, canvas, clamp01, ease, easeOut, glow, light, mix, missCard, promptSeen, ringPrompt, span } from './paint.js';

const TAU = Math.PI * 2;
const R = Math.random;
const DEV = new URLSearchParams(globalThis.location?.search);
// Dev: `&fr=ms` starts that far into the film (asks before it passed), `&hold` freezes it there (stills).
const DEV_AT = DEV.has('fr') ? Number(DEV.get('fr')) || 0 : null;
const DEV_HOLD = DEV.has('hold');

// ---------- The place (world units) ----------
// The cage's middle (over the floor piece the crates stood on: it lands there), its half width inside and height; the floor plate.
const CX = 1068;
const CW = 84;
const CH = 138;
const PLATE = 7;
// Where your dive ends (Dec 17: in from the wall, where the shortened ram's sweep still reaches your shins).
const YR = CX + 36;
// Where you brace on the back rail when the cables go.
const YF = CX + 50;
// The ring he cuts out of the roof (half width).
const HOLE = 42;
// After his kick you're up through the hole to the chest, an arm hooked over its right edge: your feet this far over the floor, your
// middle this far off the car's, and (from your feet) the hand on the edge and the one that throws the line and then holds it.
const HANG = CH - 26;
const RX = 26;
const EDGE = [HOLE - RX + 1, -33];
const GRIP = [11, -44];
// The tower's columns (the rails on their inner faces).
const COL = 102;
// The roof's throat: the rails end at its foot.
const THROAT = -40;
// The ride: where the floor starts and how fast it goes down (units per ms).
const RIDE0 = -1500;
const RIDE_V = 0.02;
// Gravity (units per ms²): Dec 11, the game's own (sim.js GRAVITY 1.6 a step at 30 steps a second), the one you, every piece and every
// body in the film fall by; the car fell at a fifth of it and sank like it was under water while you stood on its floor. The bay floor,
// how much the cage crushes on it.
const G = 0.00144;
const FLOOR_Y = 420;
const CRUSH = 70;
// The short yellow hook (this film's only: you can't reach it in the fight): beside the throat, off the crane runway on a short chain.
// Dec 11: nearer the throat, so the swing off it lands you on the loft by its own physics (the line's length and angle decide it).
const YHX = CX + 110;
const YHTOP = -10;
const YHY = YHTOP + 44;
// Where the fight starts: you on the welding loft, him on the floor piece between the scaffold and the planks (campaign.js stop `start`).
export const FREIGHT_START = { you: [1310, 270], boss: [665, 420] };
const [YX, YY] = FREIGHT_START.you;
const [BX, BY] = FREIGHT_START.boss;

// ---------- Times (film ms) ----------
// Dec 11 (Adrian's pick B): he's on the roof from the start of the ride, unseen; GRIT he shifts his weight, two heavy steps across the
// roof (STEP1, STEP2) bend it over your head, THUD he drops onto one knee over the left. No jump.
const T = { GRIT: 2700, STEP1: 2950, STEP2: 3280, THUD: 3600, UP: 4300, REV: 4750, CUT: 5300, CUT_END: 6750, PLATE: 6800, LOOK: 7150, ASK1: 7700 };
// After each pass: when the next ask starts; after the fast taps, the burst, the dead arm out, his roar, the stamps, the cables, the fall.
const NEXT = [1250, 1200, 700];
const BRK = { SAG: 300, PULL: 900, OUT: 1300, ROAR: 1500, STAMP1: 2050, STAMP2: 2500, SNAP: [2080, 2330, 2560], FALL: 2620 };
// After the hook (story ms): the line flies, bites; the world's speed comes back over RAMP (the swing, the let-go and the landing are
// worked out by the pendulum, `lineOf`).
const H = { BITE: 130, SWING: 160, RAMP: 450 };
// After you're down on the loft and the cage is down (story ms): his jets up the bay, he lets himself fall, brakes on them (the landing
// time is the descent's own, `DESC`), stands, his card.
const E = { JETS: 700, DROP: 1000, STAND: 900, CARD: 1300, OFF: 2800, DONE: 3500 };

// The asks: each 0.8 s (Adrian: "hard enough"); the fast taps 12 in 3 s. The film slows while one asks; a miss plays its death (3 s at
// most), then goes back to try again.
const SAY = [
  { key: 'S', word: 'DUCK', miss: 'Cut', hint: 'to duck under the roof', slow: 0.25, side: 0.72, ms: 800 },
  { key: 'Shift', word: 'DIVE', miss: 'Cut', hint: 'to dive through the swing', slow: 0.25, side: 0.28, ms: 800 },
  { key: 'W', word: 'JUMP', miss: 'Cut down', hint: 'to jump the blade', slow: 0.25, side: 0.72, ms: 800 },
  { key: 'J', word: 'SHOOT', miss: 'Too slow', hint: 'fast, into the ram of his arm', slow: 0.35, side: 0.28, ms: 3000, need: 12 },
  { key: 'L', word: 'HOOK', miss: 'Fell', hint: 'for the yellow hook', slow: 0.35, side: 0.28, ms: 800 },
];
const PRESS = PHONE ? { S: 'Hold down', Shift: 'Tap Dash', W: 'Tap Jump', J: 'Tap Shoot', L: 'Tap Skill 2' } : { S: 'Press S', Shift: 'Press Shift', W: 'Press W', J: 'Tap J', L: 'Press L' };
const DEATH_MS = 2600;
const DIP_MS = 380;

// ---------- What stays for the fight ----------
// Once the film's done (or skipped), the tower's foot in the roof and the yellow hook (client.js draws them, drawJam).
let LANDED = false;
export const jammed = () => LANDED;
export const clearJam = () => (LANDED = false);

// Small helpers.
const sm = (t, a, b) => ease(span(t, a, b));
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// A drop of `amp` over 120 ms with a little overshoot (the cage slipping on its brake).
const jolt = (t, at, amp) => (t < at ? 0 : amp * (ease(clamp01((t - at) / 120)) + 0.25 * Math.exp(-(t - at) / 160) * Math.sin((t - at) / 28)));
// The rate of a piecewise linear speed (knots [s, rate]) integrated up to s.
function integrate(knots, s) {
  let w = 0;
  for (let i = 0; i < knots.length; i++) {
    const [s0, r0] = knots[i];
    if (s <= s0) break;
    const [s1, r1] = knots[i + 1] ?? [Infinity, r0];
    const e = Math.min(s, s1);
    const re = r1 === Infinity ? r0 : mix(r0, r1, (e - s0) / (s1 - s0));
    w += ((r0 + re) / 2) * (e - s0);
  }
  return w;
}

// A table sampled every `dt` ms: the value at `ms`, straight between samples, held past either end.
function sample(arr, dt, ms) {
  const i = Math.max(0, Math.min(arr.length - 1.0001, ms / dt));
  const k = Math.floor(i);
  return mix(arr[k], arr[Math.min(arr.length - 1, k + 1)], i - k);
}

// ---------- His descent up the bay (Dec 11, Adrian: "he jumped like a kid") ----------
// From his jets in the dark he lets himself fall on low thrust (0.6 g down) till he's coming fast, then brakes on full thrust (0.9 g up)
// so he meets the floor still moving, a quarter unit a ms, and his knees take the rest. Across, his way over the bay bleeds off evenly to
// nothing at the floor. Worked out once (the numbers are fixed).
const DESC = (() => {
  const top = [560, -170];
  const v0 = 0.05;
  const vT = 0.25;
  const a1 = 0.6 * G;
  const a2 = 0.9 * G;
  const span0 = BY - top[1];
  // The switch speed: the low-thrust fall and the braking add up to the whole height.
  const v1 = Math.sqrt((span0 + (v0 * v0) / (2 * a1) + (vT * vT) / (2 * a2)) / (1 / (2 * a1) + 1 / (2 * a2)));
  const t1 = (v1 - v0) / a1;
  const t2 = (v1 - vT) / a2;
  const ys = [];
  const brake = [];
  const dur = t1 + t2;
  for (let s = 0; s <= dur + 4; s += 4) {
    const t = Math.min(s, dur);
    ys.push(t < t1 ? top[1] + v0 * t + 0.5 * a1 * t * t : top[1] + v0 * t1 + 0.5 * a1 * t1 * t1 + v1 * (t - t1) - 0.5 * a2 * (t - t1) * (t - t1));
    brake.push(t < t1 ? 0 : 1);
  }
  return { top, dur, t1, ys, brake };
})();

// ---------- The cut plate (Dec 11: it vanished in one frame) ----------
// Still held by the last tab at the cut's right end, it swings down on it (a plank on a hinge: its angle's acceleration 3g/2L cos θ),
// the tab tears at 66°, and it drops free, turning as it went, lands on its edge, slaps flat with a bounce or two and lies at the back.
// Story ms from T.PLATE; x, y (its middle, from the car's middle and the roof's underside), and its turn.
const PLATE_PATH = (() => {
  const Lp = HOLE * 2;
  const out = [];
  let th = 0;
  let w = 0;
  let free = null;
  let tearAt = null;
  let landAt = null;
  for (let s = 0; s <= 2200; s += 2) {
    if (!free) {
      w += ((3 * G) / (2 * Lp)) * Math.cos(th) * 2;
      th += w * 2;
      // The hinge at the right end (x HOLE), the plate hanging down-left from it.
      const cx = HOLE - (Lp / 2) * Math.cos(th);
      const cy = (Lp / 2) * Math.sin(th);
      if (th >= 1.15) {
        tearAt = s;
        // Torn free: the tab drags as it gives, so it keeps a third of the swing's speed and turn.
        free = { x: cx, y: cy, vx: 0.33 * (Lp / 2) * Math.sin(th) * w, vy: 0.33 * (Lp / 2) * Math.cos(th) * w, a: th, va: 0.33 * w };
      }
      out.push([cx, cy, th]);
      continue;
    }
    const f = free;
    f.vy += G * 2;
    f.x += f.vx * 2;
    f.y += f.vy * 2;
    f.a += f.va * 2;
    // The car's walls (it's as long as the car is half wide).
    const reach = (Lp / 2) * Math.abs(Math.cos(f.a)) + 2;
    if (Math.abs(f.x) > CW - reach) (f.x = Math.sign(f.x) * (CW - reach)), (f.vx *= -0.3);
    // Its lowest point against the floor's tread (CH below the roof's underside).
    const half = (Lp / 2) * Math.abs(Math.sin(f.a)) + 3;
    const floor = CH - 3;
    if (f.y + half > floor) {
      f.y = floor - half;
      if (f.vy > 0.15) {
        landAt ??= s;
        f.vy *= -0.22;
        f.vx *= 0.55;
        // The edge that strikes first throws it toward flat.
        f.va = -Math.sign(Math.sin(f.a) * Math.cos(f.a)) * 0.006 * (1 + Math.abs(f.va) * 50);
      } else {
        f.vy = 0;
        f.vx *= 0.9;
        // Lying: it settles toward flat (a turn of π is flat too), a little proud on the debris.
        const flat = Math.round(f.a / Math.PI) * Math.PI + 0.06;
        f.va = (f.va + (flat - f.a) * 0.03) * 0.72;
      }
    }
    out.push([f.x, f.y, f.a]);
  }
  return { out, tearAt, landAt };
})();
const plateAt = (ms) => {
  const o = PLATE_PATH.out;
  const i = Math.max(0, Math.min(o.length - 1, Math.floor(ms / 2)));
  return o[i];
};

// ---------- Baked pieces (fixed size, small) ----------
let BAKED = null;
function bake() {
  if (BAKED) return BAKED;
  // The cage's mesh: expanded metal, diamonds on a dark ground with gaps.
  const mesh = canvas(28, 18);
  const m = mesh.getContext('2d');
  m.strokeStyle = '#6d6e6c';
  m.lineWidth = 1.6;
  for (let k = -1; k < 3; k++) {
    m.beginPath();
    m.moveTo(-14 + k * 14, 0);
    m.lineTo(k * 14, 9);
    m.lineTo(-14 + k * 14, 18);
    m.stroke();
    m.beginPath();
    m.moveTo(k * 14, 0);
    m.lineTo(k * 14 - 14, 9);
    m.stroke();
  }
  m.strokeStyle = 'rgba(210,208,196,.35)';
  m.lineWidth = 0.6;
  m.beginPath();
  m.moveTo(0, 0);
  m.lineTo(14, 9);
  m.lineTo(28, 0);
  m.stroke();
  // The rock behind the tower: flat painted, strata and cracks, a few wet streaks (one tile, 320 world tall).
  const rock = canvas(320, 320);
  const r = rock.getContext('2d');
  r.fillStyle = '#3a3b40';
  r.fillRect(0, 0, 320, 320);
  for (let i = 0; i < 9; i++) {
    const y = i * 36 + hash(i) * 14;
    r.fillStyle = i % 2 ? '#34353a' : '#414247';
    r.beginPath();
    r.moveTo(0, y);
    for (let x = 0; x <= 320; x += 40) r.lineTo(x, y + Math.sin(x / 50 + i) * 5 + hash(i * 9 + x) * 4);
    r.lineTo(320, y + 30);
    for (let x = 320; x >= 0; x -= 40) r.lineTo(x, y + 30 + Math.sin(x / 60 + i * 2) * 4);
    r.closePath();
    r.fill();
  }
  r.strokeStyle = 'rgba(20,20,24,.55)';
  r.lineWidth = 1.2;
  for (let i = 0; i < 14; i++) {
    let x = hash(i * 3) * 320;
    let y = hash(i * 5) * 320;
    r.beginPath();
    r.moveTo(x, y);
    for (let k = 0; k < 4; k++) r.lineTo((x += (hash(i * 7 + k) - 0.5) * 30), (y += 10 + hash(i + k) * 16));
    r.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = hash(i * 11) * 300;
    r.fillStyle = 'rgba(22,24,30,.35)';
    r.fillRect(x, 0, 5 + hash(i) * 6, 320);
  }
  // The shaft going black under the bay's roof: one soft ramp, top clear to bottom black.
  const fade = canvas(1, 64);
  const f = fade.getContext('2d');
  for (let y = 0; y < 64; y++) {
    f.fillStyle = `rgba(7,8,11,${ease(y / 63).toFixed(3)})`;
    f.fillRect(0, y, 1, 1);
  }
  // Dec 10, the dark (Adrian: "a deep deep vignette on that elevator"): the light's soft hole, cut out of a black buffer (clear in the
  // middle, gone by the rim); and the shade's rise over the roof (clear at the bottom, black at the top).
  const hole = canvas(64, 64);
  const ho = hole.getContext('2d');
  const hg = ho.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 8; i++) hg.addColorStop(i / 8, `rgba(0,0,0,${(1 - ease(clamp01((i / 8 - 0.3) / 0.7))).toFixed(3)})`);
  ho.fillStyle = hg;
  ho.fillRect(0, 0, 64, 64);
  const rise = canvas(1, 64);
  const ri = rise.getContext('2d');
  for (let y = 0; y < 64; y++) {
    ri.fillStyle = `rgba(3,4,7,${(1 - ease(y / 63)).toFixed(3)})`;
    ri.fillRect(0, y, 1, 1);
  }
  // His jets' heat on the back mesh through the hole: strongest under the roof, gone by the middle (Dec 17: a flat fill left a ruled edge).
  const heat = canvas(1, 64);
  const he = heat.getContext('2d');
  for (let y = 0; y < 64; y++) {
    he.fillStyle = `rgba(255,120,40,${(1 - ease(y / 63)).toFixed(3)})`;
    he.fillRect(0, y, 1, 1);
  }
  BAKED = { mesh, rock, fade, hole, rise, heat, pat: null, rockPat: null, nearPat: null };
  return BAKED;
}

// The tower's foot through the roof and the yellow hook: in the film's bay and in the fight (drawJam).
function drawFoot(g, y0) {
  for (const side of [-1, 1]) {
    const x = CX + side * COL;
    g.fillStyle = '#2e3036';
    g.fillRect(x - 6, y0, 12, THROAT - y0);
    g.fillStyle = '#4a4d55';
    g.fillRect(side < 0 ? x + 3 : x - 6, y0, 3, THROAT - y0);
    g.fillStyle = '#5d6068';
    g.fillRect(x - side * 9 - 2, y0, 4, THROAT - y0);
    // The rail's end: a buffer block, its safeties' scars.
    g.fillStyle = '#2a2c31';
    g.fillRect(x - 10, THROAT - 10, 20, 14);
    g.fillStyle = '#55585f';
    g.fillRect(x - 10, THROAT - 10, 20, 2);
  }
  g.fillStyle = '#1c1d21';
  g.fillRect(CX - COL - 30, -372, COL * 2 + 60, 22);
  g.fillStyle = '#3d4047';
  g.fillRect(CX - COL - 30, -372, COL * 2 + 60, 3);
}
// The yellow hook on its short chain, `sw` its swing (radians), `load` a line on it.
function drawYellowHook(g, sw = 0) {
  const L = YHY - YHTOP;
  const ex = YHX + Math.sin(sw) * L;
  const ey = YHTOP + Math.cos(sw) * L;
  // The trolley on the runway.
  g.fillStyle = '#25272b';
  g.fillRect(YHX - 9, YHTOP - 7, 18, 9);
  g.fillStyle = '#c9a24a';
  g.fillRect(YHX - 9, YHTOP - 7, 18, 1.6);
  // The chain: links on alternate faces.
  for (let k = 0; k < 7; k++) {
    const u = (k + 0.5) / 7;
    const x = mix(YHX, ex, u);
    const y = mix(YHTOP + 2, ey - 8, u);
    g.strokeStyle = '#0b0a0a';
    g.lineWidth = 2.6;
    g.beginPath();
    if (k % 2) g.ellipse(x, y, 1.6, 3.6, sw, 0, TAU);
    else g.ellipse(x, y, 3, 3.8, sw, 0, TAU);
    g.stroke();
    g.strokeStyle = '#767a80';
    g.lineWidth = 1.1;
    g.stroke();
  }
  // The hook: a yellow J with an ink edge, its eye at the chain's end.
  g.save();
  g.translate(ex, ey);
  g.rotate(sw);
  g.lineCap = 'round';
  for (const [c, w] of [['#0b0a0a', 6], ['#d6b064', 3.4], ['#f0d48a', 1.1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(0, -6, 3, 0, TAU);
    g.moveTo(0, -3);
    g.lineTo(0, 6);
    g.arc(-5, 6, 5, 0, Math.PI * 0.85, false);
    g.stroke();
  }
  g.restore();
  return [ex - 2, ey + 9];
}

// ---------- The film ----------
export function freightEntrance(stop, you, boss, card, met, name) {
  LANDED = false;
  setCageDown(false);
  let start = null;
  let lag = 0;
  let lastNow = null;
  let lastT = 0;
  let lastW = 0;
  let holdUntil = 0;
  // The film's own clock as of the last tick (hit-stops and the gate's swing run on it, so a pause holds them).
  let NOW = 0;
  let barsOut = null;
  const passed = [null, null, null, null, null];
  // Where the asks began in real time (their 0.8 s is yours, not the film's), and the taps.
  const askReal = [null, null, null, null, null];
  let shots = [];
  let caught = null;
  let lastMiss = null;
  let eye = { l: 0, t: 0, w: 1600, h: 900 };
  let cam = null;
  let camAt = null;
  let trauma = 0;
  let drawnAt = null;
  let youO = null;
  let himO = null;
  let downSet = false;
  const fired = new Set();
  const bits = [];
  const tracers = [];
  const flashes = [];
  const ft = (now) => (start === null ? 0 : now - start - lag);

  // ---------- The anchors (1e9 until they happen) ----------
  const P = (k) => passed[k] ?? 1e9;
  const ASKS = () => {
    const a = [T.ASK1];
    for (let k = 1; k < 4; k++) a.push(P(k - 1) + NEXT[k - 1]);
    a.push(BK() + askS5());
    return a;
  };
  const BK = () => P(3) + BRK.FALL;
  // The first four (the rig needs them; the fifth needs the fall, which needs the rig).
  const ASK4 = () => [T.ASK1, P(0) + NEXT[0], P(1) + NEXT[1], P(2) + NEXT[2]];
  const bump = (d, w) => {
    const u = d / w;
    return u <= -1 || u >= 1 ? 0 : (1 - u * u) ** 2;
  };
  const mj = (u) => {
    u = clamp01(u);
    return u * u * u * (10 + u * (6 * u - 15));
  };
  const hitIn = (u) => {
    u = clamp01(u);
    return (u * u * (3 - u)) / 2;
  };
  const ring = (dt, amp) => (dt < 0 ? 0 : amp * Math.exp(-dt / 70) * Math.sin(dt / 16));

  // ---------- Him, before the cables go (no height: that's the roof under him, from the rig) ----------
  // Dec 11 (Adrian's pick B): on the roof from the first frame, unseen in the dark; only the car's list says something heavy rides it.
  // His lamps wake as he moves; he shifts, takes two slow steps left across the roof (the walk's own frames, the body carried over each
  // planted foot), turns and drops onto one knee over the left side, facing the middle where he'll cut.
  // Knelt at the cut's left lip (his arm's hub over the hole, so the arm can swing both ways through it); the stamps and the ride over
  // the crosshead at the roof's left end.
  const X0 = CX - 56;
  const XS = CX - 64;
  function himPose(t) {
    const glowK = sm(t, 2300, 3000);
    const p3 = P(3);
    if (t < T.GRIT + 250) return { x: CX + 24, f: -1, mc: { pose: ['idle', Math.floor(t / 420) % 4], glowK } };
    if (t < T.STEP1) {
      const u = span(t, T.GRIT + 250, T.STEP1);
      return { x: mix(CX + 24, CX - 12, mj(u)), f: -1, mc: { pose: ['pace', Math.min(2, Math.floor(u * 3))], glowK } };
    }
    if (t < T.STEP2) {
      const u = span(t, T.STEP1 + 40, T.STEP2);
      return { x: mix(CX - 12, CX - 44, mj(u)), f: -1, mc: { pose: ['pace', 3 + Math.min(2, Math.floor(u * 3))], glowK } };
    }
    if (t < T.THUD) {
      // A pivot on the planted foot: he turns to the middle as he sinks.
      const u = span(t, T.STEP2 + 60, T.THUD);
      return { x: mix(CX - 44, X0, mj(u)), f: u < 0.45 ? -1 : 1, mc: { pose: ['crouch', 0], glowK } };
    }
    // Down on the knee: the deep end of it, then easing up out of it; up on his feet, the disc spun up on his raised arm; knelt to cut.
    if (t < T.THUD + 260) return { x: X0, f: 1, mc: { pose: ['land', 1] } };
    if (t < T.THUD + 560) return { x: X0, f: 1, mc: { pose: ['land', 0] } };
    if (t < T.UP) return { x: X0, f: 1, mc: { pose: ['crouch', 0] } };
    if (t < T.REV) return { x: X0, f: 1, mc: { pose: ['idle', Math.floor(t / 420) % 4] } };
    if (t < T.CUT - 300) return { x: X0, f: 1, mc: { rv: 0 } };
    // (From here till the arm's torn out the disc rides the ram, drawBoom; his own is off his arm.)
    if (t < p3 + BRK.OUT) return { x: X0, f: 1, mc: { pose: ['crouch', 0], noDisc: true } };
    if (t < p3 + BRK.STAMP1 - 280) return { x: mix(X0, XS, mj(span(t, p3 + BRK.ROAR + 300, p3 + BRK.STAMP1 - 300))), f: 1, mc: t > p3 + BRK.ROAR && t < p3 + BRK.ROAR + 500 ? { mv: 'stagger' } : { pose: ['idle', 0] } };
    // The stamps on the crosshead: the near foot lifted high, then driven down with all his weight behind it.
    for (const at of [p3 + BRK.STAMP1, p3 + BRK.STAMP2]) {
      if (t >= at - 280 && t < at) return { x: XS, f: 1, mc: { pose: ['stamp', 0] } };
      if (t >= at && t < at + 230) return { x: XS, f: 1, mc: { pose: ['stamp', 1] } };
    }
    return { x: XS, f: 1, mc: { pose: ['crouch', 0] } };
  }
  // The arm's hub, turned with his lean the way mech.js turns his body (about a point 80 up from his feet).
  const hubOf = (h) => {
    const a = h.lean ?? 0;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [h.x + h.f * (40 * c - 52 * s), h.y + 40 * s + 52 * c - 80];
  };
  const ramPoint = (h, b) => {
    const [hx, hy] = hubOf(h);
    return [mix(hx, b[0], 0.62), mix(hy, b[1], 0.62)];
  };

  // ---------- The rig (Dec 11, Adrian: "the physics and animation are kinda cheap": the swings, the disc's extension) ----------
  // Before the cables go, everything with weight is stepped here every RS ms of story time from the start, and kept; worked out again
  // whenever an ask is passed (the anchors move, and nothing before them changes). The car hangs on cables (it bounces on them, slowly
  // damped, at every blow and brake slip) and lists in its guides under his load. The disc hangs off his arm's hub on a three-stage ram:
  // it has mass (it lags where he aims it, overshoots, carries through a blow that misses), the ram runs in and out no faster than a
  // ram, and steel stops it: the car's posts and floor plate and the cut's rim. Where it bites, its speed into the steel is lost, it rings,
  // and the blow comes back up the arm into him and into the car. It spins up, bogs in the cut and on the floor, and stalls in the jam.
  // His body leans into his reach and rocks against the arm's swings.
  const RS = 4;
  // The ram's shortest (barrel and fork, every stage in) and longest (every stage out): drawBoom's BARREL and STAGE.
  // Dec 17 (Adrian: "dont extend it so much, a subtle would do"): 140, not 190; every blow stops at head or knee height, never the floor.
  const LMIN = 52;
  const LMAX = 140;
  const RAM_V = 0.9;
  const DR = 22;
  let RIG = null;
  const roofAtS = (cy, dentK) => cy - CH - 6 + dentK;
  function slips() {
    return [[T.STEP1, 2], [T.STEP2, 3], [T.THUD, 16], [5600, 5], [T.PLATE + (PLATE_PATH.tearAt ?? 300), 4], [P(0) + 600, 6], [P(1) + 450, 6], [P(2) + NEXT[2] + 300, 4], [P(3) + BRK.STAMP1, 10], [P(3) + BRK.STAMP2, 12]].filter((s) => s[0] < 1e8);
  }
  function rigBase(t, sl) {
    let y = RIDE0 + RIDE_V * Math.min(t, T.THUD);
    for (const [at, amp] of sl) if (t > at) y += amp * ease(clamp01((t - at) / 120));
    return y;
  }
  // The roof's dents (px down) at x: under each step, deep under his knee, his live weight where he stands (dentPre: before the break,
  // all the rig may ask); and his kick off it in the fall.
  function dentPre(t, x, hx) {
    let d = 2.2 * bump(x - hx, 46);
    if (t >= T.STEP1) d += 1.5 * bump(x - (CX - 12), 30) * ease(clamp01((t - T.STEP1) / 80));
    if (t >= T.STEP2) d += 2.5 * bump(x - (CX - 44), 32) * ease(clamp01((t - T.STEP2) / 80));
    if (t >= T.THUD) d += 6 * bump(x - X0, 40) * ease(clamp01((t - T.THUD) / 90));
    return d;
  }
  function dentAt(t, x) {
    if (t < BK()) return dentPre(t, x, himPose(t).x);
    const w = wOf(t);
    if (w >= W_BOOST()) return dentPre(t, x, -1e4) + 6 * bump(x - (XS + 6), 44) * ease(clamp01((w - W_BOOST()) / 60));
    return dentPre(t, x, XS);
  }
  // From p0 to p1 round the hub at fraction u (angle and reach each mixed); `sag` draws the reach in mid-swing.
  function arcH(hub, p0, p1, u, sag = 0) {
    const [hx, hy] = hub;
    const a0 = Math.atan2(p0[0] - hx, p0[1] - hy);
    const a1 = Math.atan2(p1[0] - hx, p1[1] - hy);
    const L = mix(Math.hypot(p0[0] - hx, p0[1] - hy), Math.hypot(p1[0] - hx, p1[1] - hy), u) - sag * Math.sin(Math.PI * clamp01(u));
    const a = mix(a0, a1, u);
    return [hx + Math.sin(a) * L, hy + Math.cos(a) * L];
  }
  const STROKE1 = 420;
  const STROKE2 = 360;
  // How far through a swing he is (ask k): drawn on slowly while it asks, let go the moment you move (Dec 17: it ran from the ask, so a
  // late press that counted still had the disc through you; now every dodge clears it alike).
  const strokeU = (t, k, ms) => {
    const at = passed[k] ?? 1e9;
    const creep = 0.12 * span(Math.min(t, at), ASK4()[k], ASK4()[k] + 200);
    return t < at ? creep : mix(creep, 1, hitIn(span(t, at, at + ms)));
  };
  // Where he aims the disc at story time t (the rig's mass follows it), or null while it's on his arm. `w`, `z`: how stiff and how damped
  // the arm is about it (a hard pull, a lazy wind-up); `lock` when the steel holds it (the cut, the jam).
  function aimAt(t, cy, roof, hub, jam) {
    const A = ASK4();
    const p = passed;
    if (t < T.CUT - 300) return null;
    if (t < T.CUT) return { p: [CX - HOLE + 5, mix(roof - 30, roof + 3, hitIn(span(t, T.CUT - 300, T.CUT)))], w: 0.06, z: 0.9 };
    if (t < T.CUT_END) {
      // Bogging in the plate and surging free: its way along the cut stutters.
      const u = span(t, T.CUT, T.CUT_END);
      const v = clamp01(mj(u) + 0.03 * Math.sin(u * 37) * Math.sin(Math.PI * u));
      return { p: [mix(CX - HOLE + 5, CX + HOLE - 5, v), roof + 3], w: 0.06, z: 0.9, cut: true };
    }
    // Out of the cut and rested over the hole while the plate drops; then drawn up and back, the threat, held cocked through the ask.
    if (t < A[0] - 450) return { p: [CX + 4, roof - 12], w: 0.024, z: 0.7 };
    if (p[0] === null || t < p[0] + 40) {
      const j = t > A[0] ? Math.sin(t / 19) * 1.3 : 0;
      return { p: [CX - 6 + j, roof - 36 + j * 0.5], w: 0.026, z: 0.55 };
    }
    // Ducked: he strikes where your head was and the ram stops it there, ringing over your back.
    const p0 = p[0];
    if (t < p0 + 400) {
      const u = hitIn(span(t, p0 + 40, p0 + 240));
      return { p: [mix(CX - 6, CX - 36, u), mix(roof - 36, cy - 62, u)], w: 0.045, z: 0.7 };
    }
    // Wrenched up out of the floor, up under the roof, then wound back toward the right wall for the flat swing.
    const top = [CX + 6, cy - CH + 30];
    if (t < p0 + 700) return { p: top, w: 0.03, z: 0.75 };
    if (t < A[1]) return { p: [CX + 48, cy - 64], w: 0.022, z: 0.65 };
    // The flat swing across into your corner at head height, building speed all the way, aimed through the corner post (it stops it).
    const E1 = [CX - 104, cy - 44];
    const S1 = [CX + 48, cy - 64];
    const hold1 = P(1) + STROKE1 + 420;
    if (t < P(1) + STROKE1) return { p: arcH(hub, S1, E1, strokeU(t, 1, STROKE1), 40), w: 0.045, z: 0.7 };
    if (t < hold1) return { p: E1, w: 0.045, z: 0.7 };
    // Down low in the corner, pulled back against the post: cocked for the sweep.
    if (t < A[2]) return { p: [CX - 74, cy - 42], w: 0.024, z: 0.7 };
    // Low across the car at your shins, a hand over the plate (the ram's reach makes it an arc), aimed through the right post.
    if (!jam) {
      const u = strokeU(t, 2, STROKE2);
      return { p: arcH(hub, [CX - 62, cy - 42], [CX + 112, cy - 30], u, 28), w: 0.045, z: 0.7 };
    }
    return { p: jam, lock: true };
  }
  function rigFresh() {
    return { t: 0, sl: slips(), dy: 0, dyv: 0, tilt: 0, tiltv: 0, lean: 0, leanv: 0, d: null, rot: 0, spin: 0, jamT: null, jamP: null, last: {}, imp: [], ext: [], cy: [], tl: [], dx: [], ddy: [], rt: [], sp: [], ln: [], tc: [], L: [] };
  }
  function rigStep(R) {
    const t = R.t;
    const A = ASK4();
    const dt = RS;
    const hp = himPose(t);
    const onRoof = t < BK();
    const cyBase = rigBase(t, R.sl);
    const cy = cyBase + R.dy;
    const roof = roofAtS(cy, dentPre(t, CX, hp.x));
    const hroof = roofAtS(cy, dentPre(t, hp.x, hp.x));
    const him = { x: hp.x, y: hroof, f: hp.f, lean: R.lean };
    const hub = hubOf(him);
    // Kicks at their moments (the brake slipping: the car drops on its cables and bounces).
    for (const [at, amp] of R.sl) if (at >= t && at < t + dt) R.dyv += amp * 0.0024;
    for (const [at, k] of [[T.STEP1, 1], [T.STEP2, 1.3], [T.THUD, 2.6]]) if (at >= t && at < t + dt) R.tiltv += -0.00018 * k;
    // The car on its cables (2.5 a second, slow to settle) and in its guides (his load lists it toward him).
    const K = 0.016;
    R.dyv += (-K * K * R.dy - 2 * 0.16 * K * R.dyv) * dt;
    R.dy += R.dyv * dt;
    const tiltRest = onRoof ? Math.max(-0.016, Math.min(0.016, (hp.x - CX) * 0.00018)) : 0;
    const KT = 0.022;
    R.tiltv += (KT * KT * (tiltRest - R.tilt) - 2 * 0.3 * KT * R.tiltv) * dt;
    R.tilt = Math.max(-0.03, Math.min(0.03, R.tilt + R.tiltv * dt));
    // His wrench on the jammed disc: hauls back, again and again.
    if (t >= A[3] && t < P(3) && Math.floor(t / 140) !== Math.floor((t - dt) / 140)) {
      R.leanv -= 0.0003;
      R.tiltv -= 0.00008;
    }
    // The disc.
    const tgt = aimAt(t, cy, roof, hub, R.jamP);
    const p3 = P(3);
    let touch = '';
    if (t >= p3 + BRK.OUT) R.d = null;
    else if (tgt || (R.d && t >= p3)) {
      if (!R.d) {
        const dx = tgt.p[0] - hub[0];
        const dy = tgt.p[1] - hub[1];
        R.d = { a: Math.atan2(dx, dy), av: 0, L: Math.max(LMIN, Math.min(LMAX, Math.hypot(dx, dy))), lv: 0 };
      }
      const D = R.d;
      // Burst: stopped dead and sagging where it was jammed, then torn up out of the hole.
      let aim = tgt;
      if (t >= p3) {
        const jp = R.jamP ?? [hub[0] + Math.sin(D.a) * D.L, hub[1] + Math.cos(D.a) * D.L];
        if (t < p3 + BRK.PULL) aim = { p: [jp[0], jp[1] + 3 * mj(span(t, p3, p3 + BRK.SAG))], lock: true };
        else aim = { p: [mix(jp[0], CX, mj(span(t, p3 + BRK.PULL, p3 + BRK.OUT))), mix(jp[1] + 3, roof - 44, mj(span(t, p3 + BRK.PULL, p3 + BRK.OUT)))], w: 0.03, z: 0.8 };
      } else if (R.jamP) {
        // Jammed: the post holds it; it rings, then grinds loose toward your feet as he wrenches.
        const u = t >= A[3] ? span(t, A[3], A[3] + SAY[3].ms * SAY[3].slow) : 0;
        const r = ring(t - R.jamT, 4);
        aim = { p: [R.jamP[0] - r - 21 * u + (t >= A[3] ? Math.sin(t / 23) * 1.4 : 0), R.jamP[1] + (t >= A[3] ? Math.sin(t / 31) * 0.8 : 0)], lock: true };
      }
      const dx = aim.p[0] - hub[0];
      const dy = aim.p[1] - hub[1];
      const aT = Math.atan2(dx, dy);
      const LT = Math.max(LMIN, Math.min(LMAX, Math.hypot(dx, dy)));
      const av0 = D.av;
      if (aim.lock) {
        D.av = (aT - D.a) / dt;
        D.lv = (LT - D.L) / dt;
        D.a = aT;
        D.L = LT;
      } else {
        const w = aim.w ?? 0.028;
        const z = aim.z ?? 0.5;
        D.av += (w * w * (aT - D.a) - 2 * z * w * D.av) * dt;
        D.a += D.av * dt;
        const wl = 0.035;
        D.lv += (wl * wl * (LT - D.L) - 2 * 0.85 * wl * D.lv) * dt;
        D.lv = Math.max(-RAM_V, Math.min(RAM_V, D.lv));
        D.L = Math.max(LMIN, Math.min(LMAX, D.L + D.lv * dt));
      }
      // The ram running out hard: a hiss of oil each time it starts.
      if (D.lv > 0.32 && !(R.last.lv > 0.32)) R.ext.push(t);
      R.last.lv = D.lv;
      // Its swing's angular push comes back into his body.
      R.leanv -= ((D.av - av0) / dt) * D.L * 0.008 * dt;
      // Steel: the posts, the floor plate, the roof's underside outside the hole, and the cut's rim against the arm.
      let x = hub[0] + Math.sin(D.a) * D.L;
      let y = hub[1] + Math.cos(D.a) * D.L;
      let vx = Math.sin(D.a) * D.lv + Math.cos(D.a) * D.L * D.av;
      let vy = Math.cos(D.a) * D.lv - Math.sin(D.a) * D.L * D.av;
      const hits = [];
      if (t >= T.PLATE && y > roof + 10 && !aim.lock) {
        const lo = CX - CW + DR - 4;
        const hi = CX + CW - DR + 4;
        const fl = cy - 13;
        if (x < lo) (hits.push(['post', -vx, x, y]), (x = lo), (vx = Math.max(0, vx)));
        if (x > hi) (hits.push(['post', vx, x, y]), (x = hi), (vx = Math.min(0, vx)));
        if (y > fl) (hits.push(['floor', vy, x, y]), (y = fl), (vy = Math.min(0, vy)));
        const under = roof + 7 + DR - 6;
        if (Math.abs(x - CX) > HOLE - 6 && y < under) (hits.push(['roof', -vy, x, y]), (y = under), (vy = Math.max(0, vy)));
        // The arm through the hole: where it crosses the roof's line must stay inside the cut, or it bears on the rim.
        const xc = hub[0] + ((roof - hub[1]) * (x - hub[0])) / Math.max(1, y - hub[1]);
        const lim = HOLE - 9;
        if (Math.abs(xc - CX) > lim) {
          const side = Math.sign(xc - CX);
          const a2 = Math.atan2(CX + side * lim - hub[0], roof - hub[1]);
          const Lc = Math.hypot(x - hub[0], y - hub[1]);
          hits.push(['rim', Math.abs(D.L * D.av), CX + side * HOLE, roof + 3]);
          x = hub[0] + Math.sin(a2) * Lc;
          y = hub[1] + Math.cos(a2) * Lc;
          vx = 0;
          vy = Math.max(0, vy);
        }
        if (hits.length) {
          D.a = Math.atan2(x - hub[0], y - hub[1]);
          D.L = Math.max(LMIN, Math.min(LMAX, Math.hypot(x - hub[0], y - hub[1])));
          D.lv = vx * Math.sin(D.a) + vy * Math.cos(D.a);
          D.av = (vx * Math.cos(D.a) - vy * Math.sin(D.a)) / Math.max(1, D.L);
        }
      }
      for (const [k, v, hx2, hy2] of hits) {
        touch = touch || k;
        // A blow (not the grind that follows): kept for the film's sparks and sounds, and felt up the arm and in the car.
        const quiet = R.last[k] !== undefined && t - R.last[k] < 140;
        R.last[k] = t;
        if (v > 0.05 && !quiet) {
          R.imp.push({ t, k, x: hx2, y: hy2, v });
          R.leanv -= 0.0003 * v * Math.sign(hx2 - hub[0]);
          R.dyv += (k === 'floor' ? 0.016 : 0.006) * v;
          R.tiltv += 0.0004 * v * Math.sign(hx2 - CX);
        }
      }
      // The sweep's bite into the right post holds it: the jam.
      if (!R.jamP && passed[2] !== null && t >= A[2] && hits.some((h) => h[0] === 'post' && h[2] > CX)) {
        R.jamT = t;
        R.jamP = [x, y];
      }
      if (tgt?.cut) touch = 'cut';
    } else R.d = null;
    // The spin: up to speed on a whine, bogging in what it cuts, dead in the jam and once the ram's burst.
    const want = t < T.REV || t >= p3 || R.jamP ? 0 : touch ? 0.03 : 0.05;
    const tau = want > R.spin ? 260 : R.jamP ? 50 : touch ? 70 : 420;
    R.spin = t >= p3 ? 0 : R.spin + (want - R.spin) * Math.min(1, dt / tau);
    R.rot += R.spin * dt;
    // His lean: into his reach, against every blow, settling slowly (a heavy body on bent knees).
    const leanRest = R.d ? 0.07 * clamp01((R.d.L - 60) / 120) + (t >= T.CUT && t < T.CUT_END ? 0.05 : 0) : 0;
    const KL = 0.018;
    R.leanv += (KL * KL * (leanRest - R.lean) - 2 * 0.35 * KL * R.leanv) * dt;
    R.lean = Math.max(-0.14, Math.min(0.14, R.lean + R.leanv * dt));
    // Kept.
    R.cy.push(cy);
    R.tl.push(R.tilt);
    R.ln.push(R.lean);
    R.rt.push(R.rot);
    R.sp.push(R.spin);
    R.tc.push(touch);
    if (R.d) {
      R.dx.push(hub[0] + Math.sin(R.d.a) * R.d.L);
      R.ddy.push(hub[1] + Math.cos(R.d.a) * R.d.L);
      R.L.push(R.d.L);
    } else {
      R.dx.push(NaN);
      R.ddy.push(NaN);
      R.L.push(NaN);
    }
    R.t += dt;
  }
  function rig(t) {
    const sig = passed.slice(0, 4).join(',');
    if (!RIG || RIG.sig !== sig) {
      RIG = rigFresh();
      RIG.sig = sig;
    }
    const end = Math.min(Math.max(0, t), BK(), 200000);
    while (RIG.t <= end + RS) rigStep(RIG);
    return RIG;
  }
  // The rig at story time t (held at the break past it).
  function rigAt(t) {
    const R = rig(t);
    const i = Math.max(0, Math.min(R.cy.length - 1.0001, Math.min(t, BK()) / RS));
    const k = Math.floor(i);
    const f = i - k;
    const n = Math.min(R.cy.length - 1, k + 1);
    const lerp = (a) => mix(a[k], a[n], f);
    const has = !Number.isNaN(R.dx[k]) && !Number.isNaN(R.dx[n]);
    return { cy: lerp(R.cy), tilt: lerp(R.tl), lean: lerp(R.ln), rot: lerp(R.rt), spin: R.sp[k], touch: R.tc[k], disc: has ? [lerp(R.dx), lerp(R.ddy)] : null, L: has ? lerp(R.L) : 0 };
  }
  // When the sweep bit into the post and stuck (1e9 till then).
  const JAMT = () => {
    if (passed[2] === null) return 1e9;
    const R = rig(Math.min(BK(), passed[2] + 1500));
    return R.jamT ?? 1e9;
  };
  const preY = (t) => rigAt(Math.min(t, BK())).cy;
  const yBreak = () => preY(BK());

  // ---------- The fall (Dec 11, Adrian: "I should see [you] kinda levitating because of the gravity") ----------
  // Stepped in world time from the break. The car drops at the game's gravity; the overspeed safeties bite the rails three times, hard
  // (3 g, the car slammed to a crawl, the shoes sparking), and let go; out of the throat his kick off the roof drives it down harder
  // still. Everything loose inside (you, the cut plate, the chips) moves with the car's falling, not with the floor: in the free fall it
  // all floats where it was, drifting up off the floor with the push the snap gave it; each bite slams it back down onto the plate
  // (knees take it, it bounces a little and floats again); his kick throws it all up at the roof. You keep a hand on the mesh (an arm's
  // reach of rise) till the kick, then you're thrown up to the hole and grab its rim. The plate can't fit back through its own hole;
  // chips under the hole fly out of it.
  const BITES = [[430, 140], [950, 140], [1480, 140]];
  const KICK = 0.75;
  let FALL = null;
  function fall() {
    const yb = yBreak();
    if (FALL && FALL.yb === yb) return FALL;
    const D = 2;
    const F = { yb, D, y: [], v: [], bite: [], hy: [], hv: [], pl: [], pa: [], ch: [], slams: [], kick: null, crash: null, at225: null, sw: null };
    const pl0 = plateAt(99999);
    const mk = (h, v, e, cap, a, va, x) => ({ h, v, e, cap, a, va, x });
    const you0 = mk(0, 0.1, 0.1, HANG, 0, 0, YF);
    const plate = mk(Math.max(0, CH - 3 - pl0[1] - 3), 0.06, 0.25, CH - 18, pl0[2], 0.0012, pl0[0]);
    const chipsB = [];
    for (let i = 0; i < 9; i++) {
      const x = CX - CW + 12 + hash(i * 7.3) * (CW * 2 - 24);
      chipsB.push(mk(0, 0.05 + 0.05 * hash(i * 3.1), 0.35, Math.abs(x - CX) < HOLE - 6 ? 9999 : CH - 10, hash(i) * TAU, (hash(i * 5.7) - 0.5) * 0.02, x));
    }
    const bodies = [you0, plate, ...chipsB];
    let y = yb;
    let v = 0.05;
    for (let w = 0; w < 12000; w += D) {
      const onRails = y < THROAT + CH + 20;
      const biting = onRails && BITES.some(([a, b]) => w >= a && w < a + b);
      if (F.kick === null && y >= 20) {
        F.kick = w;
        v += KICK;
        // You go up hard (you jump with it, for the rim): hanging from it before the hook's ask.
        for (const b of bodies) b.v += KICK * (b === you0 ? 1.9 : 0.8 + 0.4 * hash(b.x));
      }
      // The bite letting go: the body that was pressed into the plate springs back off it (legs unloading), the rest jumps.
      if (!biting && F.bite.length && F.bite[F.bite.length - 1]) for (const b of bodies) if (b.h < 0.6) b.v += b === you0 ? 0.12 : 0.05 + 0.08 * hash(b.x + w);
      const acc = biting ? G - 3 * G : G;
      v += acc * D;
      y += v * D;
      if (F.sw === null && y >= -560) F.sw = w;
      if (F.at225 === null && y >= 225) F.at225 = w;
      let crashNow = false;
      if (y >= FLOOR_Y) {
        y = FLOOR_Y;
        if (F.crash === null) (F.crash = w), (crashNow = true);
        v = 0;
      }
      const arel = crashNow ? 0 : acc - G;
      for (const b of bodies) {
        b.v += arel * D;
        // Dec 17 (Adrian: the float was "cringe and unrealistic"): till his kick your hand on the rail pulls you back down to the plate,
        // so your feet only lift a few units between bites.
        if (b === you0 && F.kick === null) b.v -= (0.00025 * b.h + 0.016 * b.v) * D;
        if (crashNow) b.v -= 1.2;
        b.h += b.v * D;
        b.a += b.va * D;
        // The plate's low end on the floor as it turns (its middle no lower than half its length times the turn's sine).
        const low = b === plate ? HOLE * Math.abs(Math.sin(b.a)) : 0;
        if (b.h < low) {
          if (b === you0 && b.v < -0.05) F.slams.push([w, -b.v]);
          // A plate landing on an end tips back toward flat.
          if (b === plate) b.va -= Math.sin(2 * b.a) * 0.002;
          if (b.v < -0.05) b.va = -b.va * 0.5 + (hash(w + b.x) - 0.5) * 0.004;
          b.h = low;
          b.v = b.v < -0.05 ? -b.v * b.e : 0;
          if (b.v === 0) b.va *= 0.9;
        }
        if (b.h > b.cap) {
          b.h = b.cap;
          b.v = b === you0 ? 0 : -Math.abs(b.v) * 0.3;
        }
      }
      F.y.push(y);
      F.v.push(v);
      F.bite.push(biting ? 1 : 0);
      F.hy.push(you0.h);
      F.hv.push(you0.v);
      F.pl.push(plate.h);
      F.pa.push(plate.a);
      F.ch.push(chipsB.map((b) => [b.h, b.a]));
      if (F.crash !== null && w > F.crash + 200) break;
    }
    F.chipX = chipsB.map((b) => b.x);
    F.plX = plate.x;
    F.crash ??= 1e9;
    F.at225 ??= F.crash;
    F.sw ??= 0;
    F.kick ??= F.crash;
    FALL = F;
    return F;
  }
  function fallAt(w) {
    const F = fall();
    const i = Math.max(0, Math.min(F.y.length - 1, Math.floor(w / F.D)));
    let slam = null;
    for (const s of F.slams) if (s[0] <= w) slam = s;
    return { y: sample(F.y, F.D, w), v: F.v[i], biting: F.bite[i], h: sample(F.hy, F.D, w), hv: F.hv[i], ph: F.pl[i], pa: F.pa[i], ch: F.ch[i], slam: slam && { age: w - slam[0], v: slam[1] } };
  }
  const W_BOOST = () => fall().kick;
  const W_CRASH = () => fall().crash;
  const W_SWITCH = () => fall().sw;
  // World time after the fall starts: real until the boost, then slow; on the hook the world holds slow while the line bites, then its
  // speed comes back, you swinging in it (Dec 11: you were moving at full speed in a world at 0.06).
  const SLOW = () => W_BOOST() - 100;
  function knots() {
    const k = [[0, 1], [SLOW(), 1], [SLOW() + 200, 0.15]];
    const h = passed[4];
    if (h !== null) {
      const s = h - BK();
      k.push([s, 0.15], [s + H.BITE, 0.15], [s + H.BITE + H.RAMP, 1]);
    } else if (caught?.k === 4) {
      const s = caught.t - BK();
      k.push([s, 0.15], [s + 400, 1]);
    }
    return k;
  }
  const wOf = (t) => (t < BK() ? null : integrate(knots(), t - BK()));
  // The story time a world time is reached (a search: the knots are monotonic).
  function sOfW(w) {
    let lo = BK();
    let hi = BK() + 60000;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (integrate(knots(), m - BK()) < w) lo = m;
      else hi = m;
    }
    return hi;
  }
  // The story time of ask 5: the cage's floor at 225 (out of the throat, under the yellow hook).
  function askS5() {
    const w = fall().at225;
    // Before any hook the knots end at rate 0.15 from SLOW() + 200 (where the world stands at SLOW() + 115).
    return SLOW() + 200 + Math.max(0, w - SLOW() - 115) / 0.15;
  }
  const CRASH = () => (passed[4] === null && caught?.k !== 4 ? 1e9 : sOfW(W_CRASH()));
  const SWITCH = () => (BK() >= 1e9 ? 1e9 : sOfW(W_SWITCH()));
  // You down on the loft (story), the cage down, and the beats after them: his jets, his landing, the end.
  const LANDT = () => (passed[4] === null ? 1e9 : (lineOf(), line.landS));
  const AFTER = () => Math.max(CRASH(), LANDT() + 250);
  const HL = () => AFTER() + E.DROP + DESC.dur;
  const DONE = () => (passed[4] === null ? 1e9 : HL() + E.DONE);
  const restart = (k) => [T.ASK1 - 900, P(0) + 500, P(1) + 600, Math.max(P(2) + 300, JAMT() + 100), BK() + SLOW() + 200][k];
  const current = () => passed.findIndex((d) => d === null);
  const asking = (now, k) => {
    if (start === null || caught || DEV_HOLD || current() !== k || askReal[k] === null) return false;
    return now - askReal[k] <= SAY[k].ms;
  };

  // ---------- Where everything is at film time t ----------
  function cageY(t) {
    const w = wOf(t);
    if (w === null) return preY(t);
    return Math.min(FLOOR_Y, fallAt(w).y);
  }
  const holeOpen = (t) => t >= T.PLATE;
  const roofAt = (t, cy, x = CX) => cy - CH - 6 + dentAt(t, x);
  // The car's list in its guides: his load and every blow before the break; in the fall the safeties grip unevenly (one rail takes more),
  // a jerk at every bite; his kick tips it.
  function tiltOf(t) {
    const w = wOf(t);
    if (w === null) return rigAt(t).tilt;
    const b = W_BOOST();
    const F = fallAt(w);
    return rigAt(BK()).tilt * Math.exp(-w / 600) + (0.016 * Math.sin(w / 260) + 0.004 * Math.sin(w / 37)) * clamp01(w / 300) + (F.biting ? 0.012 * Math.sin(w / 23) : 0) + (w > b ? 0.05 * easeOut(clamp01((w - b) / 220)) : 0);
  }
  // How hot the roof is from his jets (0-1), and the bulb (lit, swing).
  const roofHot = (t) => {
    const w = wOf(t);
    return w === null || w < W_BOOST() ? 0 : Math.max(0, 1 - (w - W_BOOST()) / 900) * clamp01((w - W_BOOST()) / 60);
  };
  function bulbLit(t, now) {
    const w = wOf(t);
    // Past his jets the bulb swings wild and stutters but stays on: the car is the one light in the dark (Dec 10: it went black).
    if (w !== null && w > W_BOOST()) return 0.5 + 0.45 * hash(Math.floor(now / 60));
    if (t > T.THUD - 40 && t < T.THUD + 380) return Math.floor(now / 37) % 2 ? 0.15 : 1;
    if (t > T.CUT && t < T.CUT_END && hash(Math.floor(now / 70)) < 0.12) return 0.4;
    if (w !== null && (fallAt(w).biting || Math.floor(now / 55) % 3 === 0)) return 0.3;
    return 1;
  }
  const bulbA = (t) => {
    let a = 0.05 * Math.sin(t / 900);
    // In the fall the bulb floats up on its cord between bites and swings with every one.
    const w = wOf(t);
    if (w !== null) a += (0.35 * Math.sin(w / 170) + 0.12 * Math.sin(w / 41)) * clamp01(w / 400);
    for (const [at, amp] of [[T.STEP1, 0.18], [T.STEP2, 0.24], [T.THUD, 0.4], [T.PLATE, 0.15], [P(0) + 600, 0.2], [P(1) + 450, 0.2], [P(3) + BRK.STAMP1, 0.3], [P(3) + BRK.STAMP2, 0.35]]) if (t > at) a += amp * Math.exp(-(t - at) / 1300) * Math.sin(((t - at) / 600) * TAU);
    return a;
  };

  // The disc's middle (world), or null while it's on his arm (the rig's).
  const bladeAt = (t) => rigAt(t).disc;
  // Is it spinning (it stalls jammed and once the ram's gone)?
  const spinning = (t) => t < BK() && rigAt(t).spin > 0.008;

  // Him: x, feet, facing, his mech state for mech.js, standing or not; null while he's off the picture.
  function himAt(t, now) {
    if (t < BK()) {
      const hp = himPose(t);
      const r = rigAt(t);
      const y = roofAt(t, r.cy, hp.x);
      return { x: hp.x, y, f: hp.f, g: true, lean: r.lean, mc: { ...hp.mc, lean: r.lean } };
    }
    const cy = cageY(t);
    // Riding the falling cage, crouched, his jets coughing; loading his legs; then he kicks off it (legs and jets: up and away, slowing).
    const w = wOf(t);
    const b = W_BOOST();
    if (w < b) {
      const load = w > b - 140;
      return { x: XS, y: roofAt(t, cy, XS), f: 1, g: true, lean: 0, mc: { pose: [load ? 'land' : 'crouch', 0], jt: w > b - 300 ? 1 : 0 } };
    }
    const d = w - b;
    const by = roofAt(sOfW(b), fallAt(b).y, XS);
    if (d < 700) return { x: XS - d * 0.25, y: by - d * 0.75 + 0.5 * 0.15 * G * d * d, f: -1, g: false, lean: -0.08, mc: { pose: ['drop', 0], jt: 2, lean: -0.08 } };
    // Gone (nobody sees where) until his jets show up the bay.
    const af = AFTER();
    if (t < af + E.JETS) return null;
    const [tx, ty] = DESC.top;
    if (t < af + E.DROP) {
      const u = span(t, af + E.JETS, af + E.DROP);
      return { x: tx, y: ty - 6 * Math.sin(Math.PI * u), f: 1, g: false, lean: -0.03, mc: { pose: ['drop', 0], jt: 2, lean: -0.03 } };
    }
    const s = t - af - E.DROP;
    if (s < DESC.dur) {
      const u = s / DESC.dur;
      const brk = sample(DESC.brake, 4, s) > 0.5;
      // Braking: the jets thrown forward against his way across, so he sits back on them.
      const ln = brk ? -0.09 * Math.sin(Math.PI * clamp01((s - DESC.t1) / (DESC.dur - DESC.t1))) : 0.02;
      return { x: mix(tx, BX, 1 - (1 - u) * (1 - u)), y: sample(DESC.ys, 4, s), f: 1, g: false, lean: ln, mc: { pose: ['drop', 0], jt: brk ? 2 : 1, lean: ln } };
    }
    // Down: the knees take it to the deep end, the fist to the floor, the body's forward pitch rocking out; then up out of it.
    const a = s - DESC.dur;
    const ln = 0.08 * Math.exp(-a / 220) * Math.sin(a / 70 + 0.3);
    if (a < 300) return { x: BX, y: BY, f: 1, g: true, lean: ln, mc: { pose: ['land', 1], lean: ln } };
    if (a < 560) return { x: BX, y: BY, f: 1, g: true, lean: ln, mc: { pose: ['land', 0], lean: ln } };
    if (a < E.STAND) return { x: BX, y: BY, f: 1, g: true, lean: ln, mc: { pose: ['crouch', 0], lean: ln } };
    return { x: BX, y: BY, f: 1, g: true, lean: 0, mc: {} };
  }

  // The swing on Rods' line from the yellow hook (Dec 11: a real pendulum, worked out when the line bites). Most of your fall's speed goes
  // into the line's stretch and your arms (the bite jolts you); what's left starts the swing, gravity does the rest. You let go at the
  // moment your fall from there lands you on the loft, and fly the arc to it, turning upright.
  let line = null;
  function lineOf() {
    if (line || passed[4] === null) return line;
    const tb = passed[4] + H.BITE;
    const fy0 = fallYou(tb, 0);
    // From the hand that threw it, so the line takes you from there without a jump.
    const [hx, hy] = onBody(fy0, GRIP, fy0.tip);
    const L = Math.hypot(hx - YHX, hy - YHY);
    const th0 = Math.atan2(hx - YHX, hy - YHY);
    const Lb = L + 26;
    const Lf = L + 46;
    const wb = wOf(tb);
    const F = fallAt(wb);
    const vDown = F.v - F.hv;
    let th = th0;
    let om = (0.2 * vDown * -Math.sin(th0)) / Lb;
    const ths = [th];
    let rel = null;
    const releaseAt = (s) => {
      const fx = YHX + Math.sin(th) * Lf;
      const fy = YHY + Math.cos(th) * Lf;
      const vx = Math.cos(th) * om * Lf;
      const vy = -Math.sin(th) * om * Lf;
      const tl = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (fy - YY)))) / G;
      return { s, fx, fy, vx, vy, tl, th, Lg: L };
    };
    for (let s = 2; s < 6000; s += 2) {
      om += -(G / Lb) * Math.sin(th) * 2;
      th += om * 2;
      ths.push(th);
      if (om > 0 && th > -0.4) {
        const r = releaseAt(s);
        if (r.fx + r.vx * r.tl >= YX) {
          rel = r;
          break;
        }
      }
      if (om <= 0 && s > 120) {
        rel = releaseAt(s);
        break;
      }
    }
    rel ??= releaseAt(ths.length * 2);
    rel.dx = YX - (rel.fx + rel.vx * rel.tl);
    line = { L, th0, ths, rel, wb, Lf, letS: sOfW(wb + rel.s), landS: sOfW(wb + rel.s + rel.tl) };
    return line;
  }
  // A point of a body (from its feet) turned by `a` about them, in the world.
  const onBody = (p, [x, y], a) => [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)];
  const lineAt = (th, L) => [YHX + Math.sin(th) * L, YHY + Math.cos(th) * L];

  // You in the falling car (the fall's own stepping): hand on the mesh, floating off the floor, slammed down at each bite; after his kick
  // thrown up to the hole, hands up to its rim.
  function fallYou(t, now) {
    const cy = cageY(t);
    const w = wOf(t);
    const F = fallAt(w);
    const up = w > W_BOOST() ? clamp01(F.h / HANG) : 0;
    // In the car's own frame, so you stay in it (and in its hole) as it tips: to the hole's middle while the hat goes through, then over
    // to its edge.
    const lx = up < 0.6 ? mix(YF - CX, 10, ease(up / 0.6)) : mix(10, RX, ease((up - 0.6) / 0.4));
    const a = tiltOf(t);
    return { x: CX + lx * Math.cos(a) + F.h * Math.sin(a), y: cy + lx * Math.sin(a) - F.h * Math.cos(a), f: 1, fall: F, w, reachUp: up, tip: a };
  }

  // You: x, feet, facing, and how you're drawn.
  function youAt(t, now) {
    const cy = cageY(t);
    const p = passed;
    // Dec 17 (Adrian: the kasa's brim went through the wall): far enough off the post for a wide hat; the cage's clip takes the rest.
    const lean = CX - CW + 34;
    const you0 = CX - 36;
    const idle = (x, f) => ({ x, y: cy, f, cs: 'idle', ci: Math.floor(now / 110) % 24 });
    if (t < T.GRIT) return { x: lean, y: cy, f: 1, cs: 'idle', ci: Math.floor(now / 110) % 24, tilt: -0.04 };
    // Off the wall at the creak overhead, a step in, eyes up; the steps overhead, the knee.
    if (t < T.THUD) {
      const u = sm(t, T.GRIT, T.GRIT + 700);
      return { x: mix(lean, you0, u), y: cy, f: 1, cs: u > 0.1 && u < 0.95 ? 'walk' : 'idle', ci: u < 0.95 ? Math.floor(u * 11) % 12 : Math.floor(now / 110) % 24, tilt: -0.04 * (1 - sm(t, T.GRIT, T.GRIT + 260)) };
    }
    if (t < T.THUD + 330) return { x: you0, y: cy, f: 1, cs: 'land', ci: Math.min(11, Math.floor(((t - T.THUD) / 330) * 12)) };
    // Down low under the sparks while he cuts; up and back as the plate swings down at you.
    if (t < T.PLATE) return { x: you0, y: cy, f: 1, kneel: 0.85 * mj((t - T.THUD - 330) / 260) };
    if (t < T.PLATE + 260) return { x: you0 - 4 * sm(t, T.PLATE, T.PLATE + 260), y: cy - Math.sin(Math.PI * span(t, T.PLATE, T.PLATE + 260)) * 8, f: 1, cs: 'air', ci: 3 };
    if (p[0] === null || t < p[0]) return idle(you0 - 4, 1);
    // Ducked: a lunge into the corner under the roof that's left, onto one knee on the way, head down; flinching at the bite beside you.
    if (p[1] === null || t < p[1]) {
      const u = mj((t - p[0]) / 260);
      let fl = 0;
      for (const im of RIG?.imp ?? []) if (im.k === 'floor' && im.t > p[0] && im.t < p[0] + 500) fl = Math.max(fl, ring(t - im.t, 1));
      // Turned into the corner as you go: your back to the blow.
      return { x: mix(you0 - 4, CX - 50, u), y: cy, f: u > 0.3 ? -1 : 1, kneel: u, tuck: u, flinch: fl };
    }
    // The dive through under the swing: the game's own dash (dive, front handspring, landing), fast off the mark and slowing.
    const u1 = (t - p[1]) / 430;
    if (u1 < 1) return { x: mix(CX - 50, YR, easeOut(u1)), y: cy, f: 1, dash: true };
    if (p[2] === null || t < p[2]) return idle(YR, -1);
    // Over the blade and back, down by the wall: a push off bent legs (70 ms), then a true arc (level speed across, gravity's parabola
    // up, high enough to clear the disc where its arc meets you), a landing that sinks into the knees.
    const d2 = t - p[2];
    if (d2 < 70) return { x: YR, y: cy, f: -1, cs: 'launch', ci: Math.min(2, Math.floor((d2 / 70) * 3)) };
    const u2 = (d2 - 70) / 460;
    if (u2 < 1) return { x: mix(YR, CX - 21, u2), y: cy - 4 * 70 * u2 * (1 - u2), f: -1, cs: 'air', ci: Math.min(6, Math.floor(u2 * 7)), up: u2 < 0.5 };
    if (d2 < 830) return { x: CX - 21, y: cy, f: -1, cs: 'land', ci: 4 + Math.min(7, Math.floor(((d2 - 530) / 300) * 8)) };
    // On the ram: the gun up at it, point blank.
    if (p[3] === null || t < p[3] + 500) return { x: CX - 21, y: cy, f: 1, aimRam: true };
    const bk = BK();
    // Braced low under his stamps, then over to the mesh as the cables go.
    if (t < bk) {
      if (t > p[3] + BRK.SNAP[0]) {
        const u = span(t, p[3] + BRK.SNAP[0], bk - 60);
        return u < 1 ? { x: mix(CX - 21, YF, mj(u)), y: cy, f: 1, cs: 'walk', ci: Math.floor(u * 11) % 12 } : { x: YF, y: cy, f: 1, cs: 'idle', ci: 0 };
      }
      return t > p[3] + BRK.STAMP1 - 300 ? { x: CX - 21, y: cy, f: 1, kneel: 0.6 * mj((t - p[3] - BRK.STAMP1 + 300) / 220) } : { x: CX - 21, y: cy, f: 1, cs: 'idle', ci: Math.floor(now / 110) % 24 };
    }
    if (p[4] === null || t < p[4] + H.BITE) return fallYou(t, now);
    // On Rods' line (world time from the bite): hands up it, the body hanging under them; one swing, let go, the arc onto the loft.
    const L = lineOf();
    const tau = wOf(t) - L.wb;
    if (tau < L.rel.s) {
      const th = sample(L.ths, 2, tau);
      // The bite: the line stretches and gives you back, a jolt through your arms.
      const Lst = L.L * (1 + 0.07 * Math.exp(-tau / 110) * Math.sin(Math.min(Math.PI, tau / 45)));
      const [hx, hy] = lineAt(th, Lst);
      // Yanked out of the hole turned as you stood in it, swinging round to hang along the line.
      const turn = mix(tiltOf(passed[4] + H.BITE), -th, ease(clamp01(tau / 180)));
      const [fx, fy] = onBody({ x: hx, y: hy }, [-GRIP[0], -GRIP[1]], turn);
      return { hang: true, hx, hy, turn, x: fx, y: fy, f: 1 };
    }
    const r = L.rel;
    const u = tau - r.s;
    if (u < r.tl) {
      const k = u / r.tl;
      // (Let go where the body hung, its hips there, easing onto the arc.)
      const [gx, gy] = lineAt(r.th, r.Lg);
      const [qx, qy] = onBody({ x: gx, y: gy }, [-GRIP[0], -GRIP[1] - 22], -r.th);
      const o = (1 - k) * (1 - k);
      return { x: r.fx + r.vx * u + r.dx * k + (qx - r.fx) * o, y: r.fy + r.vy * u + 0.5 * G * u * u + (qy + 22 - r.fy) * o, f: 1, cs: 'air', ci: Math.min(6, Math.floor(k * 7)), up: r.vy + G * u < 0, rot: -r.th * (1 - ease(k)) };
    }
    const l = (u - r.tl) / 330;
    if (l < 1) return { x: YX, y: YY, f: 1, cs: 'land', ci: Math.min(11, Math.floor(l * 12)) };
    // Turned to the wreck, then to him.
    return { x: YX, y: YY, f: -1, cs: 'idle', ci: Math.floor(now / 110) % 24 };
  }

  // ---------- One-shot moments: [name, film ms, what] (times are read fresh: the anchors move them) ----------
  // Dec 11: the disc's blows, the ram's runs, the safeties' bites and your slams come from the physics (the rig and the fall), not a list.
  const EV = () => {
    const A = ASKS();
    const p3 = P(3);
    const bk = BK();
    const h = P(4);
    const cr = CRASH();
    const out = [
      ['quiet', 0, () => (setSong('mechlift', 0, 2), setSongLevel(1, 0.3), play('motor'))],
      ['joint1', 900, () => play('coupling')],
      ['cw', 1700, () => play('swoosh')],
      ['joint2', 2400, () => play('coupling')],
      ['grit', T.GRIT, () => (play('creak'), play('cranegroan'), grit(CX + 24))],
      ['step1', T.STEP1, () => (play('mechstep'), play('clank'), play('creak'), Fx.addShake(3), (trauma = Math.max(trauma, 0.3)), roofKnock(CX - 12, 0.6))],
      ['step2', T.STEP2, () => (play('mechstep'), play('clank'), play('creak'), Fx.addShake(4), (trauma = Math.max(trauma, 0.4)), roofKnock(CX - 44, 0.8))],
      ['thud', T.THUD, () => (play('roofboom'), play('heavyland'), play('cranegroan'), play('brakes'), Fx.addShake(9), (trauma = 0.85), (holdUntil = NOW + 130), thudHit())],
      ['up', T.UP, () => (play('hiss'), play('mechstep'))],
      ['rev', T.REV, () => (play('discwhine'), cueSong(LIFT_CUE.disc, true))],
      ['cut', T.CUT, () => (play('sawcut'), play('discgrind'), (trauma = Math.max(trauma, 0.3)))],
      ['slip', 5600, () => play('cranegroan')],
      ['plate', T.PLATE, () => (play('creak'), play('scrape'))],
      ['tear', T.PLATE + (PLATE_PATH.tearAt ?? 300), () => (play('tear'), play('clank'), (trauma = Math.max(trauma, 0.35)))],
      ['plateland', T.PLATE + (PLATE_PATH.landAt ?? 600), () => (play('clank'), play('debris'), Fx.addShake(3), chips(CX + plateAt(PLATE_PATH.landAt ?? 600)[0], cageY(T.PLATE + (PLATE_PATH.landAt ?? 600)) - 4, 8))],
      ['look', T.LOOK, () => play('corewhine')],
      ['in1', A[0] - 500, () => (play('sawup'), play('discgrind'))],
      ['slip2', P(0) + 600, () => play('cranegroan')],
      ['wind', P(0) + 820, () => play('discwhine')],
      ['low', P(1) + 700, () => play('discgrind')],
      ['jam', JAMT(), () => (play('slamboom'), play('scrape'), play('snap'), Fx.addShake(5), (trauma = 0.6), RIG?.jamP && sparks(RIG.jamP[0] + 8, RIG.jamP[1], 22, -1, -2, 5))],
      ['wrench', A[3], () => (play('groan'), play('creak'))],
      ['burst', p3, () => (play('presshiss'), play('steam'), play('tear'), (trauma = 0.55), (holdUntil = NOW + 120), burstRam(p3))],
      ['pull', p3 + BRK.PULL, () => play('scrape')],
      ['roar', p3 + BRK.ROAR, () => (play('chargeroar'), play('roar'))],
      ['stamp1', p3 + BRK.STAMP1, () => (play('slamboom'), play('cranegroan'), Fx.addShake(7), (trauma = 0.7), roofKnock(XS + 12, 1))],
      ['stamp2', p3 + BRK.STAMP2, () => (play('slamboom'), play('cranegroan'), Fx.addShake(9), (trauma = 0.8), roofKnock(XS + 12, 1.2))],
      ...BRK.SNAP.map((s, i) => [`snap${i}`, p3 + s, () => (play('chainsnap'), play('twang'), (trauma = Math.max(trauma, 0.5)))]),
      ['fall', bk, () => (play('gale'), play('whip'), cueSong(LIFT_CUE.fall, true))],
      ['whip', SWITCH() - 120, () => play('swoosh')],
      ['boost', sOfW(W_BOOST()), () => (play('chargeroar'), play('flame'), play('whoosh'), play('glass'), Fx.addShake(8), (trauma = 0.8), (holdUntil = NOW + 110), boostHit())],
      ['hook', h, () => play('hookfly')],
      ['bite', h + H.BITE, () => (play('hookbite'), play('ropecreak'), (trauma = Math.max(trauma, 0.4)))],
      ['let', h < 1e8 ? (lineOf(), line.letS) : 1e9, () => play('whoosh')],
      ['land', LANDT(), () => (play('gritland'), play('woodstep'))],
      ['crash', cr, () => (crashHit(cr, false), cueSong(LIFT_CUE.dark, true))],
      ['jets', AFTER() + E.JETS, () => (play('chargeroar'), musicRise((HL() - AFTER() - E.JETS) / 1000, 0.06))],
      // The chorus lands with him (Adrian, Dec 17).
      ['hland', HL(), () => (setMechTier(1), setSong('mechfight'), play('heavyland'), play('slamboom'), play('debris'), play('mechstep'), Fx.addShake(10), hallShock(BX, BY, 1), (trauma = 0.9), (holdUntil = NOW + 130), landHit())],
      ['stand', HL() + E.STAND + 200, () => (play('hiss'), play('clank'))],
      ['card', HL() + E.CARD, () => card(true)],
      ['cardoff', HL() + E.OFF, () => card(false)],
    ];
    // The disc's blows on the steel, as the rig found them: each its own ring, sparks thrown off the bite, a knock on the camera.
    for (const im of RIG?.imp ?? []) {
      if (im.t >= bk) continue;
      out.push([`imp:${im.k}:${im.t}`, im.t, () => {
        const v = Math.min(1, im.v / 0.5);
        if (im.k === 'rim') play('scrape');
        else (play('clank'), play('sawcut'));
        if (v > 0.4) play('slamboom');
        Fx.addShake(2 + 6 * v);
        trauma = Math.max(trauma, 0.25 + 0.45 * v);
        sparks(im.x, im.y, Math.round(8 + 22 * v), im.k === 'post' ? (im.x > CX ? -1.5 : 1.5) : 0, im.k === 'floor' ? -2.6 : -1.5, 4 + 3 * v);
        flashes.push({ x: im.x, y: im.y, at: im.t, ms: 120, r: 70 + 60 * v, a: 0.7, c: '255,210,140' });
        if (im.k === 'floor') chips(im.x, im.y + 10, 5, -2);
      }]);
    }
    // The ram running out: oil through its seals.
    for (const at of RIG?.ext ?? []) if (at < bk) out.push([`ext:${at}`, at, () => play('presshiss')]);
    if (bk < 1e8) {
      // The safeties biting the rails: the brake's shriek, the car slammed, a shower off the shoes.
      for (const [w0] of BITES) {
        if (w0 >= W_BOOST()) continue;
        const at = sOfW(w0);
        out.push([`bite:${w0}`, at, () => (play('brakes'), play('clank'), Fx.addShake(6), (trauma = Math.max(trauma, 0.6)))]);
      }
      // You hitting the floor plate in the fall.
      for (const [w0, v] of fall().slams) if (v > 0.12) out.push([`slam:${w0}`, sOfW(w0), () => (play('gritland'), play('clank'))]);
    }
    return out.filter((e) => e[1] < 1e8);
  };

  // ---------- Particles: sparks (streaks), chips, dust, oil, smoke, fire ----------
  function sparks(x, y, n, vx = 0, vy = -2, spread = 3, hot = 1) {
    for (let i = 0; i < n; i++) bits.push({ k: 'spark', x, y, vx: vx + (R() - 0.5) * spread, vy: vy - R() * spread * 0.8, life: 18 + R() * 22 * hot, max: 40, c: R() < 0.4 ? '255,244,212' : R() < 0.7 ? '255,190,80' : '255,120,40' });
  }
  function chips(x, y, n, vy = -1) {
    for (let i = 0; i < n; i++) bits.push({ k: 'chip', x, y, vx: (R() - 0.5) * 3, vy: vy - R() * 2, life: 60 + R() * 40, max: 100, s: 1 + R() * 2, a: R() * TAU, va: (R() - 0.5) * 0.4 });
  }
  function dust(x, y, n, spread = 40, s = 6) {
    for (let i = 0; i < n; i++) {
      const d = i % 2 ? 1 : -1;
      bits.push({ k: 'dust', x: x + d * R() * spread, y: y - R() * 6, vx: d * (0.8 + R() * 2.4), vy: -0.15 - R() * 0.4, life: 40 + R() * 40, max: 80, s: s * (0.7 + R() * 0.6) });
    }
  }
  // Grit off the roof's underside where his weight moves on it: it sifts down through the car's light.
  function grit(x, n = 10) {
    const cy = cageY(lastT);
    for (let i = 0; i < n; i++) bits.push({ k: 'chip', x: x + (R() - 0.5) * 60, y: cy - CH + 4 + R() * 4, vx: (R() - 0.5) * 0.3, vy: 0.3 + R() * 0.8, life: 80, max: 80, s: 0.6 + R() * 0.7, a: R() * TAU, va: 0.1 });
  }
  // A step on the roof, from under it: grit and a breath of dust out of the plate's seams over the foot, a fleck or two of rust. A stamp
  // (k 1 or more) strikes sparks off the crosshead under his foot, and their flash shows him for a moment.
  function roofKnock(x, k) {
    const cy = cageY(lastT);
    if (k >= 1 && lastT > T.UP) {
      const roof = roofAt(lastT, cy, x);
      sparks(x, roof - 2, 14, 0, -1.8, 4);
      flashes.push({ x, y: roof - 6, at: lastT, ms: 220, r: 150, a: 0.85, c: '255,210,150' });
    }
    grit(x, Math.round(10 * k));
    for (let i = 0; i < 6 * k; i++) bits.push({ k: 'dust', x: x + (R() - 0.5) * 50, y: cy - CH + 2, vx: (R() - 0.5) * 0.6, vy: 0.15 + R() * 0.3, life: 60 + R() * 40, max: 100, s: 4 + R() * 4 });
  }
  // Down on his knee over the left: the roof bows, the dust comes off it inside, sparks where his knee plate grinds the steel above.
  function thudHit() {
    const cy = cageY(T.THUD);
    const roof = roofAt(T.THUD, cy, X0);
    roofKnock(XS, 1.6);
    sparks(X0 + 20, roof, 10, 0, -1.2, 4, 0.6);
    flashes.push({ x: X0 + 20, y: roof, at: T.THUD, ms: 140, r: 120, a: 0.55, c: '255,214,150' });
  }
  function burstRam(at) {
    const b = bladeAt(at) ?? [CX + 40, cageY(at) - 20];
    const h = himAt(at, 0);
    const [rx, ry] = ramPoint(h, b);
    for (let i = 0; i < 26; i++) bits.push({ k: 'oil', x: rx, y: ry, vx: (R() - 0.3) * 4, vy: -1.5 - R() * 3, life: 50 + R() * 30, max: 80, s: 1 + R() * 1.6 });
    for (let i = 0; i < 6; i++) bits.push({ k: 'smoke', x: rx, y: ry, vx: (R() - 0.5) * 0.8, vy: -0.6 - R() * 0.5, life: 50 + R() * 30, max: 80, s: 4 + R() * 4 });
    sparks(rx, ry, 18, 0, -2, 5);
    flashes.push({ x: rx, y: ry, at, ms: 150, r: 120, a: 0.8, c: '255,226,170' });
  }
  function boostHit() {
    const s = sOfW(W_BOOST());
    const cy = cageY(s);
    const roof = roofAt(s, cy);
    for (let i = 0; i < 26; i++) bits.push({ k: 'fire', x: CX - 51 + (R() - 0.5) * 90, y: roof - 4, vx: (R() - 0.5) * 3, vy: (R() - 0.5) * 1.2, life: 20 + R() * 20, max: 40, s: 5 + R() * 7 });
    sparks(CX - 51, roof, 24, 0, 1.5, 6);
    flashes.push({ x: CX - 51, y: roof - 20, at: s, ms: 260, r: 260, a: 0.9, c: '255,170,80' });
  }
  function crashHit(at, death) {
    const x = CX;
    const y = FLOOR_Y;
    play('explode');
    play('slamboom');
    play('debris');
    if (death) play('gasboom');
    Fx.addShake(death ? 14 : 12);
    hallShock(x, y, 1);
    trauma = 1;
    holdUntil = NOW + 130;
    // The fireball, small (a battery and the motor's oil under the floor), sparks, chunks of mesh, a ring of dust; down for good.
    const k = death ? 1.8 : 1;
    for (let i = 0; i < 18 * k; i++) bits.push({ k: 'fire', x: x + (R() - 0.5) * 75 * k, y: y - 10 - R() * 30, vx: (R() - 0.5) * 3 * k, vy: -0.6 - R() * 2 * k, life: 24 + R() * 22, max: 46, s: 7 + R() * 9 * k });
    for (let i = 0; i < 6 * k; i++) bits.push({ k: 'smoke', x: x + (R() - 0.5) * 60, y: y - 20 - R() * 30, vx: (R() - 0.5) * 0.6, vy: -0.4 - R() * 0.5, life: 60 + R() * 40, max: 100, s: 6 + R() * 6 });
    sparks(x, y - 10, 40 * k, 0, -3, 7);
    chips(x - 45, y - 8, 12 * k, -3);
    chips(x + 45, y - 8, 12 * k, -3);
    dust(x, y - 2, 22, 70, 8);
    flashes.push({ x, y: y - 20, at, ms: 320, r: 300 * k, a: 1, c: '255,180,90' });
    if (!death && !downSet) {
      // Under the flash the bay's own piece takes over (longbay.js 'cage').
      downSet = true;
      setCageDown(true);
    }
  }
  function landHit() {
    dust(BX, BY - 2, 18, 50, 6);
    chips(BX - 40, BY - 4, 10, -2);
    chips(BX + 40, BY - 4, 10, -2);
    sparks(BX, BY - 2, 14, 0, -1.4, 5, 0.6);
  }

  // ---------- Jumps, misses, retries ----------
  // Jump the film to `to` (a dev start or a Skip): earlier moments counted as done, nothing replays.
  function jumpTo(now, to) {
    start ??= now;
    lag = now - start - to;
    for (const [k, at] of EV()) if (at < to) fired.add(k);
    lastT = to;
    bits.length = 0;
    tracers.length = 0;
    flashes.length = 0;
    cam = null;
    trauma = 0;
  }
  function miss(k, t, now) {
    caught = { k, at: now, t };
    lastMiss = { k, at: now };
    play('hitbig');
    trauma = 0.8;
    if (k < 4) play(k === 3 ? 'tear' : 'sawcut');
  }
  function retry() {
    const k = caught.k;
    const re = restart(k);
    cueSong(k === 4 ? LIFT_CUE.fall : LIFT_CUE.saw, true);
    lag += lastT - re;
    lastT = re;
    for (const [n, at] of EV()) if (at >= re) fired.delete(n);
    if (k === 3) shots = [];
    askReal[k] = null;
    caught = null;
    line = null;
    bits.length = 0;
    tracers.length = 0;
    flashes.length = 0;
    cam = null;
    if (downSet) {
      downSet = false;
      setCageDown(false);
    }
  }
  function finish(now) {
    start ??= now;
    const A = () => ASKS();
    for (let k = 0; k < 5; k++) passed[k] ??= A()[k] + (k === 3 ? 400 : 100);
    lag = now - start - DONE();
    lastT = DONE();
    for (const [k] of EV()) fired.add(k);
    caught = null;
    lastMiss = null;
    bits.length = 0;
    tracers.length = 0;
    trauma = 0;
    cam = null;
    LANDED = true;
    downSet = true;
    setCageDown(true);
    setSong('mechfight', 0, 0.4);
    setMechTier(1);
    setSongLevel(0.8, 0.5);
    card(false, true);
  }

  // ---------- Drawing: the shaft (its own world, above the bay) ----------
  function drawShaft(g, t, now) {
    const B = bake();
    const ex = eye.l + eye.w / 2;
    const ey = eye.t + eye.h / 2;
    // Far: the rock face, scrolling slower (it's further back), dark.
    const far = 0.45;
    g.fillStyle = '#0f1117';
    g.fillRect(eye.l - 40, eye.t - 40, eye.w + 80, eye.h + 80);
    B.rockPat ??= g.createPattern(B.rock, 'repeat');
    g.save();
    g.translate(ex, ey);
    g.scale(far, far);
    g.translate(-ex, -ey);
    g.fillStyle = B.rockPat;
    g.globalAlpha = 0.9;
    const pw = eye.w / far;
    const ph = eye.h / far;
    g.fillRect(ex - pw / 2 - 20, ey - ph / 2 - 20, pw + 40, ph + 40);
    g.restore();
    g.globalAlpha = 1;
    // Mid: the tower's back face, a little back: X bracing between struts every 150, the counterweight in its guides.
    const s = 0.88;
    const Pp = (x, y) => [ex + (x - ex) * s, ey + (y - ey) * s];
    g.lineCap = 'butt';
    const top = Math.floor((eye.t - 300) / 150) * 150;
    for (let y = top; y < Math.min(eye.t + eye.h + 300, THROAT); y += 150) {
      const [ax, ay] = Pp(CX - COL, y);
      const [bx, by] = Pp(CX + COL, y + 150);
      const [cx2] = Pp(CX + COL, y);
      g.strokeStyle = '#26282e';
      g.lineWidth = 5 * s;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.moveTo(cx2, ay);
      g.lineTo(ax, by);
      g.stroke();
      g.strokeStyle = '#2f3138';
      g.lineWidth = 7 * s;
      g.beginPath();
      g.moveTo(ax - 4, ay);
      g.lineTo(cx2 + 4, ay);
      g.stroke();
    }
    // The counterweight: an iron stack in its guides on the back face, going up as the cage goes down (stopped once he's on it).
    const cw = RIDE0 + 200 - RIDE_V * Math.min(t, T.THUD) - (preY(t) - RIDE0 - RIDE_V * Math.min(t, T.THUD));
    const [wx, wy] = Pp(CX + 33, cw);
    g.fillStyle = '#2b2b2e';
    g.fillRect(wx - 16 * s, wy - 70 * s, 32 * s, 70 * s);
    g.fillStyle = '#3c3c40';
    for (let k = 0; k < 6; k++) g.fillRect(wx - 16 * s, wy - 70 * s + k * 11.6 * s, 32 * s, 2 * s);
    if (t < BK()) {
      g.strokeStyle = '#1c1c20';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(wx - 6 * s, wy - 70 * s);
      g.lineTo(wx - 6 * s, eye.t - 40);
      g.moveTo(wx + 6 * s, wy - 70 * s);
      g.lineTo(wx + 6 * s, eye.t - 40);
      g.stroke();
    }
    // The loft's landing you just left, above the start: a recess cut in the rock, a steel frame and lintel, a hazard sill, its gate shut.
    {
      const ly = RIDE0 - 120;
      if (ly > eye.t - 160 && ly - 130 < eye.t + eye.h) {
        const [lx0, ly0] = Pp(CX - 90, ly - 104);
        const [lx1, ly1] = Pp(CX + 90, ly);
        g.fillStyle = '#121317';
        g.fillRect(lx0 - 10, ly0 - 12, lx1 - lx0 + 20, ly1 - ly0 + 12);
        g.fillStyle = '#26282d';
        g.fillRect(lx0, ly0, lx1 - lx0, ly1 - ly0);
        g.strokeStyle = '#3c3f46';
        g.lineWidth = 1.3;
        for (let x = lx0 + 5; x < lx1 - 2; x += 8) {
          g.beginPath();
          g.moveTo(x, ly0 + 4);
          g.lineTo(x + 4, ly1 - 4);
          g.moveTo(x + 4, ly0 + 4);
          g.lineTo(x, ly1 - 4);
          g.stroke();
        }
        g.fillStyle = '#34363c';
        g.fillRect(lx0 - 10, ly0 - 14, lx1 - lx0 + 20, 8);
        for (let x = lx0 - 10; x < lx1 + 10; x += 10) {
          g.fillStyle = (x - lx0) % 20 < 10 ? '#c9a24a' : '#16161a';
          g.fillRect(x, ly1, Math.min(10, lx1 + 10 - x), 4);
        }
      }
    }
    // The rock either side of the tower, nearer than its back: darker and bigger, its blasted lip catching the tower's lamps.
    B.nearPat ??= g.createPattern(B.rock, 'repeat');
    for (const side of [-1, 1]) {
      const x0 = CX + side * (COL + 70);
      const l = side < 0 ? eye.l - 60 : x0;
      const r = side < 0 ? x0 : eye.l + eye.w + 60;
      g.save();
      g.beginPath();
      g.moveTo(x0, eye.t - 60);
      for (let y = Math.floor((eye.t - 60) / 40) * 40; y < eye.t + eye.h + 80; y += 40) g.lineTo(x0 - side * (6 + hash(y * 0.01 + side) * 12), y);
      g.lineTo(x0, eye.t + eye.h + 80);
      g.lineTo(side < 0 ? l : r, eye.t + eye.h + 80);
      g.lineTo(side < 0 ? l : r, eye.t - 60);
      g.closePath();
      g.clip();
      g.fillStyle = '#202127';
      g.fillRect(l, eye.t - 60, r - l, eye.h + 120);
      g.globalAlpha = 0.55;
      g.fillStyle = B.nearPat;
      g.translate(side * 37, 0);
      g.fillRect(l - 40, eye.t - 60, r - l + 80, eye.h + 120);
      g.translate(-side * 37, 0);
      g.globalAlpha = 1;
      g.strokeStyle = '#4a4a50';
      g.lineWidth = 3;
      g.beginPath();
      for (let y = Math.floor((eye.t - 60) / 40) * 40; y < eye.t + eye.h + 80; y += 40) g.lineTo(x0 - side * (6 + hash(y * 0.01 + side) * 12), y);
      g.stroke();
      g.restore();
    }
    // A compressed-air pipe down the left face on brackets, a cable tray down the right.
    const pX = CX - COL - 112;
    const tX = CX + COL + 104;
    g.fillStyle = '#2f3136';
    g.fillRect(pX - 5, eye.t - 60, 10, eye.h + 120);
    g.fillStyle = '#4f535b';
    g.fillRect(pX - 4, eye.t - 60, 2.5, eye.h + 120);
    g.fillStyle = '#26282c';
    g.fillRect(tX - 9, eye.t - 60, 18, eye.h + 120);
    g.fillStyle = '#3c3f46';
    for (let y = Math.floor((eye.t - 60) / 12) * 12; y < eye.t + eye.h + 60; y += 12) g.fillRect(tX - 8, y, 16, 2);
    for (let y = Math.floor((eye.t - 80) / 220) * 220; y < eye.t + eye.h + 80; y += 220) {
      g.fillStyle = '#1a1b1f';
      g.fillRect(pX - 9, y - 3, 18, 6);
      g.fillRect(tX - 13, y - 3, 26, 6);
      g.fillStyle = '#6a6d74';
      g.fillRect(pX - 9, y - 3, 18, 1.2);
      g.fillRect(tX - 13, y - 3, 26, 1.2);
    }
    // Under the bay's roof the shaft goes black (the throat's dark is the roof's own).
    if (eye.t + eye.h > -620) {
      g.fillStyle = '#07080b';
      g.fillRect(eye.l - 40, -420, eye.w + 80, eye.t + eye.h + 60 + 420);
      g.drawImage(B.fade, eye.l - 40, -620, eye.w + 80, 200);
    }
    drawColumns(g, eye.t - 40, Math.min(eye.t + eye.h + 40, THROAT));
  }
  // The tower's front columns with the rails on their inner faces, bolt plates every 70, a lamp every 360.
  function drawColumns(g, y0, y1) {
    if (y1 <= y0) return;
    for (const side of [-1, 1]) {
      const x = CX + side * COL;
      g.fillStyle = '#2e3036';
      g.fillRect(x - 6, y0, 12, y1 - y0);
      g.fillStyle = '#4a4d55';
      g.fillRect(side < 0 ? x + 3 : x - 6, y0, 3, y1 - y0);
      g.fillStyle = '#15161a';
      g.fillRect(side < 0 ? x - 6 : x + 4, y0, 2, y1 - y0);
      const rx = x - side * 9;
      g.fillStyle = '#5d6068';
      g.fillRect(rx - 2, y0, 4, y1 - y0);
      g.fillStyle = '#8d9098';
      g.fillRect(rx - (side < 0 ? -1 : 2), y0, 1, y1 - y0);
      for (let y = Math.ceil(y0 / 70) * 70; y < y1; y += 70) {
        g.fillStyle = '#3a3c42';
        g.fillRect(rx - 5, y - 5, 10, 10);
        g.fillStyle = '#9a9ca2';
        g.fillRect(rx - 3, y - 3, 1.6, 1.6);
        g.fillRect(rx + 1.5, y + 1.5, 1.6, 1.6);
      }
      for (let y = Math.ceil(y0 / 360) * 360; y < y1; y += 360) {
        const lx = x + side * 12;
        g.fillStyle = '#25262a';
        g.fillRect(lx - 4, y - 6, 8, 12);
        g.fillStyle = '#ffd49a';
        g.beginPath();
        g.arc(lx, y + 2, 2.6, 0, TAU);
        g.fill();
      }
    }
  }

  // ---------- The cage: back (behind everyone), floor, front (over you) ----------
  function drawCageBack(g, t, now) {
    const B = bake();
    const cy = cageY(t);
    g.save();
    g.translate(CX, cy);
    g.rotate(tiltOf(t));
    B.pat ??= g.createPattern(B.mesh, 'repeat');
    g.fillStyle = 'rgba(12,13,16,.42)';
    g.fillRect(-CW, -CH, CW * 2, CH);
    g.save();
    g.translate(0, -CH);
    g.fillStyle = B.pat;
    g.globalAlpha = 0.75;
    g.fillRect(-CW, 0, CW * 2, CH);
    g.restore();
    g.globalAlpha = 1;
    // Dec 10, the freight car 1.5x (Adrian): two rails across the back, stiffeners between them, gussets in the top corners, a hazard
    // kick plate along the floor, the pendant control on its cable by the left post (its amber lamp lit while the car runs).
    g.fillStyle = '#24262b';
    g.fillRect(-CW, -CH * 0.36 - 2, CW * 2, 4);
    g.fillRect(-CW, -CH * 0.7 - 2, CW * 2, 4);
    g.fillStyle = '#3a3c42';
    g.fillRect(-CW, -CH * 0.36 - 2, CW * 2, 1.2);
    g.fillRect(-CW, -CH * 0.7 - 2, CW * 2, 1.2);
    for (const sx of [-CW * 0.34, CW * 0.34]) {
      g.fillStyle = '#202227';
      g.fillRect(sx - 2.5, -CH, 5, CH);
      g.fillStyle = '#3d4046';
      g.fillRect(sx - 2.5, -CH, 1.2, CH);
    }
    for (const side of [-1, 1]) {
      g.fillStyle = '#2a2c31';
      g.beginPath();
      g.moveTo(side * CW, -CH);
      g.lineTo(side * (CW - 18), -CH);
      g.lineTo(side * CW, -CH + 18);
      g.fill();
    }
    g.save();
    g.beginPath();
    g.rect(-CW, -16, CW * 2, 13);
    g.clip();
    for (let x = -CW; x < CW + 12; x += 12) {
      g.fillStyle = Math.floor((x + CW) / 12) % 2 ? '#8a7236' : '#17171a';
      g.beginPath();
      g.moveTo(x, -3);
      g.lineTo(x + 12, -3);
      g.lineTo(x + 6, -16);
      g.lineTo(x - 6, -16);
      g.fill();
    }
    g.restore();
    g.fillStyle = '#1b1c20';
    g.fillRect(-CW, -16, CW * 2, 1.4);
    {
      const pa = bulbA(t) * 0.6;
      const px = -CW + 16 + Math.sin(pa) * 50;
      const py = -CH + 4 + Math.cos(pa) * 50;
      g.strokeStyle = '#111';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-CW + 16, -CH + 4);
      g.lineTo(px, py);
      g.stroke();
      g.save();
      g.translate(px, py);
      g.rotate(-pa);
      g.fillStyle = '#c9a24a';
      g.fillRect(-4.5, 0, 9, 18);
      g.fillStyle = '#6b5524';
      g.fillRect(1.5, 0, 3, 18);
      g.fillStyle = '#17171a';
      g.fillRect(-2.5, 4, 5, 3.5);
      g.fillRect(-2.5, 10, 5, 3.5);
      g.fillStyle = bulbLit(t, now) > 0.5 && wOf(t) === null ? '#ffb24a' : '#4a3a22';
      g.fillRect(-1.5, 15, 3, 2);
      g.restore();
    }
    // His jets' heat through the hole: the back mesh lit orange, fading.
    const hot = roofHot(t);
    if (hot > 0.02) {
      g.globalAlpha = 0.3 * hot;
      g.drawImage(B.heat, -CW, -CH, CW * 2, CH * 0.65);
      g.globalAlpha = 1;
    }
    // The bulb on its cord from the roof (off its middle: the hole's there), in its cage.
    const lit = bulbLit(t, now);
    {
      const a = bulbA(t);
      const L = 22;
      const ax = -HOLE - 12;
      const bx = ax + Math.sin(a) * L;
      const by = -CH + 4 + Math.cos(a) * L;
      g.strokeStyle = '#111';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(ax, -CH + 4);
      g.lineTo(bx, by);
      g.stroke();
      g.fillStyle = lit > 0.05 ? `rgba(255,232,180,${0.5 + 0.5 * lit})` : '#3a3630';
      g.beginPath();
      g.arc(bx, by + 5, 4, 0, TAU);
      g.fill();
      g.strokeStyle = '#2a2a2a';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(bx, by + 5, 6, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  // The floor plate, its tread, the cut the floor sweep left; the roof plate he cut out (hinged down, torn free, fallen, lying at the
  // back; floating up off the floor in the fall) and the loose chips that float with it.
  function drawFloor(g, t) {
    const cy = cageY(t);
    g.save();
    g.translate(CX, cy);
    g.rotate(tiltOf(t));
    g.fillStyle = '#3d3f45';
    g.fillRect(-CW, 0, CW * 2, PLATE);
    g.fillStyle = '#6a6d74';
    g.fillRect(-CW, -3, CW * 2, 3);
    g.fillStyle = '#8b8e95';
    for (let k = 4; k < CW * 2 - 2; k += 6) g.fillRect(-CW + k, -2.4, 2.4, 0.9);
    g.fillStyle = '#17181b';
    g.fillRect(-CW, PLATE - 1.5, CW * 2, 1.5);
    // Where the strike bit the plate: a bright gouge, cooling.
    for (const im of RIG?.imp ?? []) {
      if (im.k !== 'floor' || t < im.t) continue;
      const k = 1 - span(t, im.t, im.t + 2400);
      g.fillStyle = `rgba(255,${Math.round(120 + 110 * k)},${Math.round(40 + 120 * k)},${(0.3 + 0.6 * k).toFixed(3)})`;
      g.fillRect(im.x - CX - 9, -2.6, 18, 1.8);
      g.fillStyle = 'rgba(12,12,14,.6)';
      g.fillRect(im.x - CX - 7, -1, 14, 1);
    }
    const w = wOf(t);
    const F = w === null ? null : fallAt(w);
    // The cut plate.
    if (t >= T.PLATE) {
      const [px, py, pa] = plateAt(t - T.PLATE);
      const lift = F ? F.ph : 0;
      const turn = F ? F.pa : pa;
      g.save();
      g.translate(px, -CH + py - lift);
      g.rotate(-turn);
      // Painted like the roof it came out of (the same plate), its face lit by the bulb so it reads against the mesh.
      g.fillStyle = '#3a3d44';
      g.fillRect(-HOLE, -3, HOLE * 2, 6);
      g.fillStyle = '#8a8e96';
      g.fillRect(-HOLE, -3, HOLE * 2, 1.6);
      g.fillStyle = '#121316';
      g.fillRect(-HOLE, 2, HOLE * 2, 1.2);
      g.fillStyle = 'rgba(10,10,12,.55)';
      for (const rx of [-HOLE + 8, 0, HOLE - 8]) g.fillRect(rx - 0.8, -1.2, 1.6, 1.6);
      // Its cut edges, red as they cool; the torn tab bright where it gave.
      const k = 1 - span(t, T.PLATE, T.PLATE + 2400);
      g.fillStyle = `rgba(255,${Math.round(140 + 90 * k)},60,${(0.8 * k).toFixed(3)})`;
      g.fillRect(-HOLE, -3, 1.6, 6);
      g.fillRect(HOLE - 1.6, -3, 1.6, 6);
      g.restore();
    }
    // In the fall: the chips and grit lying on the plate float up with everything else.
    if (F) {
      const FT = fall();
      g.fillStyle = 'rgba(40,40,44,.95)';
      for (let i = 0; i < FT.chipX.length; i++) {
        const [hh, a] = F.ch[i];
        g.save();
        g.translate(FT.chipX[i] - CX, -2 - hh);
        g.rotate(a);
        g.fillRect(-1.6 - (i % 3), -0.8, 3.2 + (i % 3) * 2, 1.6);
        g.restore();
      }
    }
    g.restore();
  }
  // Over you: the side frames and their guide shoes, the roof (dented, then cut through) with the crosshead and its cables, the gate.
  function drawCageFront(g, t, crush = 0) {
    const cy = cageY(t);
    const roofT = -CH - 6 + crush;
    g.save();
    g.translate(CX, cy);
    g.rotate(tiltOf(t));
    // The roof plate: two pieces either side of the hole once it's cut, dipped where he landed; sooted and glowing after his jets.
    // Dented where he stepped and knelt, bowed under him where he stands.
    const yAt = (x) => roofT + dentAt(t, CX + x);
    const piece = (a, b) => {
      g.beginPath();
      g.moveTo(a, yAt(a));
      for (let x = a; x <= b; x += 6) g.lineTo(x, yAt(x));
      g.lineTo(b, yAt(b));
      g.lineTo(b, yAt(b) + 7);
      for (let x = b; x >= a; x -= 6) g.lineTo(x, yAt(x) + 7);
      g.closePath();
      g.fillStyle = '#2c2e33';
      g.fill();
      g.strokeStyle = '#5a5d64';
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = a; x <= b; x += 6) g.lineTo(x, yAt(x) + 0.7);
      g.stroke();
    };
    if (holeOpen(t)) {
      piece(-CW - 6, -HOLE);
      piece(HOLE, CW + 6);
      // The cut's rim: raw steel, red as it cools.
      const k = 1 - span(t, T.PLATE, T.PLATE + 2400);
      g.fillStyle = `rgba(255,${Math.round(150 + 80 * k)},${Math.round(70 + 80 * k)},${(0.25 + 0.7 * k).toFixed(3)})`;
      g.fillRect(-HOLE - 1.5, yAt(-HOLE), 1.5, 7);
      g.fillRect(HOLE, yAt(HOLE), 1.5, 7);
    } else {
      piece(-CW - 6, CW + 6);
      // The ring being cut: a white-hot line along the plate behind the disc.
      if (t >= T.CUT) {
        const bx = Math.min(HOLE, (bladeAt(t)?.[0] ?? CX + HOLE) - CX);
        g.fillStyle = 'rgba(255,226,170,.9)';
        g.fillRect(-HOLE, yAt(0) + 2.5, bx + HOLE, 1.6);
      }
    }
    const hot = roofHot(t);
    if (hot > 0.02) {
      g.fillStyle = `rgba(255,${Math.round(120 + 80 * hot)},40,${(0.75 * hot).toFixed(3)})`;
      for (const x of [-CW - 6, HOLE]) g.fillRect(x, roofT - 1, CW + 6 - HOLE, 8);
    }
    const w = wOf(t);
    if (w !== null && w > W_BOOST()) {
      // Soot where the flames hit.
      g.fillStyle = 'rgba(10,8,6,.55)';
      for (const x of [-CW - 6, HOLE]) g.fillRect(x, roofT - 1, CW + 6 - HOLE, 3);
    }
    // The crosshead and its three cables (they go one by one at the stamps, their ends whipping up).
    g.fillStyle = '#25272b';
    g.fillRect(-CW + 6, yAt(-CW + 20) - 10, 26, 11);
    g.fillStyle = '#c9a24a';
    g.beginPath();
    g.arc(-CW + 19, yAt(-CW + 20) - 5, 3, 0, TAU);
    g.fill();
    for (let i = 0; i < 3; i++) {
      const at = P(3) + BRK.SNAP[i];
      const x = -CW + 12 + i * 7;
      const y0 = yAt(x) - 10;
      g.strokeStyle = '#1a1a1c';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, y0);
      if (t < at) g.lineTo(x, y0 - 1400);
      else {
        const u = Math.min(1, (t - at) / 500);
        g.quadraticCurveTo(x - 20 * u, y0 - 50, x + 18 * Math.sin((t - at) / 40) * (1 - u) - 8, y0 - mix(260, 30, u));
      }
      g.stroke();
    }
    // Side frames: angle iron, with the guide shoes reaching out to the rails top and bottom (they spark on the fall).
    for (const side of [-1, 1]) {
      const x = side * CW;
      g.fillStyle = '#34363c';
      g.fillRect(x - 3, roofT + 6, 6, -roofT - 6 + PLATE);
      g.fillStyle = '#62656c';
      g.fillRect(side < 0 ? x - 3 : x + 1.4, roofT + 6, 1.6, -roofT - 6 + PLATE);
      for (const sy of [roofT + 12, -6]) {
        g.fillStyle = '#2a2c30';
        g.fillRect(side < 0 ? x - (COL - CW) + 7 : x + 3, sy - 4, COL - CW - 10, 8);
        g.fillStyle = '#c9a24a';
        g.fillRect(side < 0 ? x - (COL - CW) + 6 : x + COL - CW - 9, sy - 5, 3, 10);
      }
    }
    // The gate (the right side): a scissor lattice; torn open only in a throw out of it (a death).
    const ga = caught?.k === 3 ? 1.6 * easeOut(clamp01((NOW - caught.at - 260) / 300)) : 0;
    g.save();
    g.translate(CW, roofT + 6);
    g.rotate(-ga);
    g.strokeStyle = '#5b5e64';
    g.lineWidth = 1.3;
    const cell = CH / 9;
    for (let k = 0; k < 9; k++) {
      g.beginPath();
      g.moveTo(-2, k * cell);
      g.lineTo(3, k * cell + cell);
      g.moveTo(3, k * cell);
      g.lineTo(-2, k * cell + cell);
      g.stroke();
    }
    g.fillStyle = '#2b2d31';
    g.fillRect(-1.5, 0, 3, -roofT - 6);
    g.restore();
    g.restore();
  }

  // ---------- You ----------
  // Dec 17 (Adrian: the kasa went through the wall): you're clipped to the car's inside, and up through the cut once it's open, so no
  // hat, pack or blade ever pokes out of it.
  function clipCage(g, t) {
    const cy = cageY(t);
    const a = tiltOf(t);
    g.translate(CX, cy);
    g.rotate(a);
    g.beginPath();
    g.rect(-CW + 2, -CH - 6, CW * 2 - 4, CH + 6 + PLATE);
    if (holeOpen(t)) g.rect(-CW * 2, -CH - 400, CW * 4, 394);
    g.rotate(-a);
    g.translate(-CX, -cy);
    g.clip();
  }
  // The hook thrown: from your near hand out of the hole up to the yellow hook.
  function drawThrow(g, t, now) {
    const p = youAt(t, now);
    const u = clamp01((t - passed[4]) / H.BITE);
    const [hx, hy] = onBody(p, GRIP, p.tip);
    drawLine(g, hx, hy, mix(hx, YHX - 2, u), mix(hy, YHY + 9, u), u >= 1);
  }
  const baseOf = (o) => ({ ...o, alpha: 1, label: '' });
  function drawYou(g, o, t, now) {
    if (caught && caught.k < 4) return drawDeath(g, o, t, now);
    const p = youAt(t, now);
    const base = baseOf(o);
    if (p.hang) {
      // Rods' line up to the yellow hook, taut; you hang under your hands, turned with it.
      // (Drawn whole with the near arm over the hat: the 'swing' stamp's hands are behind it, so you hung by nothing.)
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.turn);
      g.translate(-p.x, -p.y);
      drawHero(g, { ...base, x: p.x, y: p.y, f: 1, pose: { ...STATES.swing[1](0), over: true }, reach: [[GRIP[0] - 3, GRIP[1] + 5], GRIP], noGun: true });
      g.restore();
      drawLine(g, p.hx, p.hy, YHX - 2, YHY + 9, true);
      return;
    }
    if (p.kneel !== undefined) {
      // The crouch's own pose from standing (frame 7) down to one knee (0); tucked, the head and shoulders lower over the knee.
      const pose = STATES.crouch[1](7 * (1 - clamp01(p.kneel)));
      pose.lean += 0.24 * (p.tuck ?? 0) + 0.06 * (p.flinch ?? 0);
      if (p.tuck) pose.face = 'grit';
      g.save();
      g.translate(p.x, p.y);
      g.rotate(tiltOf(t));
      g.translate(-p.x, -p.y);
      drawHero(g, { ...base, x: p.x, y: p.y, f: p.f, pose, noGun: o.noGun });
      g.restore();
      return;
    }
    if (p.aimRam || p.fall) {
      // Drawn whole (the camera's close): the gun up at his ram; or in the fall, braced with a hand on the rail, then both up at the rim.
      const h = himAt(t, now) ?? { x: X0, y: p.y - 100, f: 1 };
      const b = bladeAt(t);
      const recoil = shots.some((s) => t >= s && t < s + 90) ? -0.18 : 0;
      let pose = STATES.idle[1](0);
      let aim = 0;
      let reach;
      let turn = tiltOf(t);
      if (p.aimRam && b) {
        const [rx, ry] = ramPoint(h, b);
        aim = Math.atan2(ry - (p.y - 30), rx - p.x) + recoil;
        reach = [[-6, -30], [13 + 3 * Math.cos(aim), -31 + 6 * Math.sin(aim)]];
      } else if (p.fall) {
        const F = p.fall;
        // Braced low, the near hand on the back rail, the far one out for balance; each slam drives you deeper into the knees.
        const sl = F.slam;
        const slamK = sl && sl.age < 420 && F.h < 0.6 ? clamp01(sl.v / 0.3) * 0.6 * (sl.age < 80 ? mj(sl.age / 80) : 1 - mj((sl.age - 80) / 340)) : 0;
        const up = p.reachUp;
        const rail = F.h - CH * 0.36 - 2;
        if (up > 0) {
          // His kick throws you up through the hole: hands up first, then the far arm hooked over its edge, the near one up with the line.
          pose = { ...STATES.swing[1](0), over: true };
          const k = ease(clamp01((up - 0.75) / 0.25));
          reach = [[mix(-4, EDGE[0], k), mix(-46, EDGE[1], k)], GRIP];
        } else {
          pose = STATES.crouch[1](7 * (1 - 0.25 - slamK));
          reach = [[-13, -24], [9, rail]];
        }
      }
      g.save();
      g.translate(p.x, p.y);
      g.rotate(turn);
      g.translate(-p.x, -p.y);
      drawHero(g, { ...base, x: p.x, y: p.y, f: p.f, pose, aim, reach, noGun: !p.aimRam });
      g.restore();
      return;
    }
    g.save();
    if (p.rot) {
      g.translate(p.x, p.y - 22);
      g.rotate(p.rot);
      g.translate(-p.x, -(p.y - 22));
    }
    if (p.tilt) {
      g.translate(p.x, p.y);
      g.rotate(p.tilt);
      g.translate(-p.x, -p.y);
    }
    // The dash runs itself in sniper.js off the press and the ground covered (dive, handspring, landing): no frame of ours.
    if (p.dash) stampHero(g, { ...base, x: p.x, y: p.y, f: p.f, ground: true, vx: 300, vy: 0, dash: true, t: now, cs: undefined, noGun: o.noGun });
    else stampHero(g, { ...base, x: p.x, y: p.y, f: p.f, ground: !p.rot && p.cs !== 'air', vx: 0, vy: p.cs === 'air' ? (p.up ? -4 : 4) : 0, cs: p.cs, ci: p.ci, noGun: o.noGun });
    g.restore();
  }
  // Rods' line (the Angler's, white over ink) and its barbed hook when it's still flying.
  function drawLine(g, x0, y0, x1, y1, bit) {
    for (const [c, w] of [['#0b0a0a', 3.2], ['#dfe6ee', 1.3]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    if (!bit) Fx.drawHook(g, { f: x1 >= x0 ? 1 : -1 }, x1, y1);
  }

  // ---------- Your deaths (Adrian: each its own, 3 s at most) ----------
  // Two halves of your body, cut along a line through (cx, cy) at angle a (local to the feet), each moved and turned on its own.
  function halves(g, base, x, y, f, pose, a, c, A, B, glowK) {
    // A is the half over the cut, B the one under it (Dec 17: they were swapped, so the body hung in the air and the legs fell).
    for (const [side, m] of [[1, B], [-1, A]]) {
      g.save();
      g.translate(x + m.dx, y + m.dy);
      g.translate(c[0], c[1]);
      g.rotate(m.rot);
      g.translate(-c[0], -c[1]);
      // The half plane on this side of the cut.
      const nx = -Math.sin(a) * side;
      const ny = Math.cos(a) * side;
      const ux = Math.cos(a) * 200;
      const uy = Math.sin(a) * 200;
      g.beginPath();
      g.moveTo(c[0] - ux, c[1] - uy);
      g.lineTo(c[0] + ux, c[1] + uy);
      g.lineTo(c[0] + ux + nx * 200, c[1] + uy + ny * 200);
      g.lineTo(c[0] - ux + nx * 200, c[1] - uy + ny * 200);
      g.closePath();
      g.clip();
      stampHero(g, { ...base, x: 0, y: 0, f, ground: true, vx: 0, vy: 0, cs: pose[0], ci: pose[1], noGun: true });
      if (glowK > 0) {
        g.strokeStyle = `rgba(255,190,90,${glowK.toFixed(3)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(c[0] - ux * 0.12, c[1] - uy * 0.12);
        g.lineTo(c[0] + ux * 0.12, c[1] + uy * 0.12);
        g.stroke();
      }
      g.restore();
    }
  }
  // A body piece falling under gravity from rest at `at` (ms), landing on `floor` (local dy) and lying there.
  const drop = (age, at, vx, vy, floor, spin) => {
    const s = Math.max(0, age - at) / 1000;
    const dy = Math.min(floor, vy * s * 60 + 0.5 * 1500 * s * s);
    const landed = dy >= floor;
    return { dx: vx * s * 60 * (landed ? 0.4 : 1), dy, rot: spin * Math.min(s, landed ? 0.35 : s) };
  };
  // After the cut the disc pulls back up toward the hole, so the body shows.
  function deathBlade(k, t, age) {
    const at = deathBlade0(k, t, age);
    if (k === 3) return at;
    const cy = cageY(caught.t);
    const u = ease(clamp01((age - 650) / 450));
    return [mix(at[0], CX + 6, u), mix(at[1], cy - CH, u)];
  }
  function deathBlade0(k, t, age) {
    const cy = cageY(caught.t);
    const s = bladeAt(caught.t) ?? [CX - 6, cy - CH - 30];
    // Each from where the disc was when the ask ran out, on along its blow at the speed it had.
    if (k === 0) {
      const u = hitIn(clamp01(age / 180));
      return [mix(s[0], CX - 39, u), mix(s[1], cy - 38, u)];
    }
    if (k === 1) return [mix(s[0], CX - CW + DR - 4, ease(clamp01(age / 200))), mix(s[1], cy - 44, ease(clamp01(age / 200)))];
    if (k === 2) return [mix(s[0], CX + CW - DR + 4, ease(clamp01(age / 220))), mix(s[1], cy - 34, ease(clamp01(age / 220)))];
    // Ripped free and whipped up across the cage.
    const u = ease(clamp01((age - 120) / 260));
    return [mix(s[0], CX - 15, u), mix(s[1], cy - 80, u)];
  }
  function drawDeath(g, o, t, now) {
    const k = caught.k;
    const age = now - caught.at;
    const base = baseOf(o);
    const cy = cageY(caught.t);
    const hot = Math.max(0, 1 - age / 700);
    if (k === 0) {
      // Standing, the disc comes down on you: split from the shoulder to the hip; the top slides off and falls, the legs fold.
      const x = CX - 42;
      const cutAt = 150;
      if (age < cutAt) return stampHero(g, { ...base, x, y: cy, f: 1, ground: true, vx: 0, vy: 0, cs: 'idle', ci: 0 });
      const top = drop(age, cutAt, -0.6, -0.4, 30, -1.6);
      halves(g, base, x, cy, 1, ['idle', 0], -0.5, [0, -30], top, { dx: 0, dy: Math.min(3, (age - cutAt) * 0.01), rot: 0 }, hot);
      return;
    }
    if (k === 1) {
      // Crouched in the corner, the flat swing takes you: cut across, the top thrown into the mesh, the legs slumped.
      const x = CX - 50;
      const cutAt = 120;
      if (age < cutAt) return stampHero(g, { ...base, x, y: cy, f: -1, ground: true, vx: 0, vy: 0, cs: 'crouch', ci: 0 });
      const s = (age - cutAt) / 1000;
      const hit = Math.min(1, s / 0.12);
      const top = s < 0.12 ? { dx: -14 * hit, dy: -4 * hit, rot: -0.8 * hit } : { dx: -14, dy: Math.min(22, -4 + 0.5 * 1500 * (s - 0.12) ** 2), rot: -0.8 - Math.min(0.6, (s - 0.12) * 2) };
      halves(g, base, x, cy, -1, ['crouch', 0], 0.1, [0, -24], top, { dx: 2, dy: 0, rot: Math.min(0.3, s) }, hot);
      return;
    }
    if (k === 2) {
      // Standing, the low sweep takes you at the shins: the body topples off them onto the floor plate, a bounce, and lies there.
      const x = YR;
      const cutAt = 110;
      if (age < cutAt) return stampHero(g, { ...base, x, y: cy, f: -1, ground: true, vx: 0, vy: 0, cs: 'idle', ci: 0 });
      const s = (age - cutAt) / 1000;
      const u = clamp01(s / 0.42);
      const tip = u * u;
      const bounce = u >= 1 ? 3 * Math.exp(-(s - 0.42) * 9) * Math.abs(Math.sin((s - 0.42) * 22)) : 0;
      halves(g, base, x, cy, -1, ['idle', 0], 0, [0, -13], { dx: -14 * tip, dy: 4 * tip - bounce, rot: -1.45 * tip }, { dx: 0, dy: 0, rot: 0 }, hot);
      return;
    }
    // Ripped free, the disc whips up through you: thrown out of the torn gate, cut, down the shaft.
    const x0 = CX - 21;
    const cutAt = 330;
    if (age < cutAt) return stampHero(g, { ...base, x: x0, y: cy, f: 1, ground: true, vx: 0, vy: 0, cs: 'idle', ci: 0 });
    const s = (age - cutAt) / 1000;
    const fx = 150 * s;
    const fy = -120 * s + 0.5 * 900 * s * s;
    halves(g, base, x0 + fx, cy + fy, 1, ['air', 3], 0.6, [0, -26], { dx: 12 * s, dy: -6 * s, rot: 4 * s }, { dx: -6 * s, dy: 10 * s, rot: 2.5 * s }, hot);
  }

  // The disc's boom while it works (Dec 11, Adrian: "should be clear that it's an extension"): a hydraulic ram, three stages and a barrel,
  // each a fixed length. The barrel is bolted to a housing on his arm's hub (it hides his disc at rest there); the stages run out of it
  // biggest first, each from the mouth of the one before, a gland collar at every mouth; chrome where they've come out, a film of oil on
  // it, two hoses from the housing to the barrel's head. Your rounds dent whichever stage is where they hit.
  const BARREL = [-22, 40];
  const STAGE = 46;
  const STAGES = [[13, '#9ea2a9', '#e6e8ec', '#555960'], [10, '#a9adb4', '#f0f1f3', '#5e6269'], [7, '#b3b7bd', '#f6f7f8', '#686c73']];
  function drawBoom(g, t, now) {
    const h = himAt(t, now);
    if (!h) return;
    const dying = caught && caught.k < 4;
    const b = dying ? deathBlade(caught.k, t, now - caught.at) : bladeAt(t);
    if (!b) return;
    const [hx, hy] = hubOf(h);
    const L = Math.hypot(b[0] - hx, b[1] - hy);
    const dead = t >= P(3);
    // How far each stage is out (the fork at the end takes 10).
    const ext = Math.max(0, L - BARREL[1] - 10);
    const e = [0, 1, 2].map((i) => Math.max(0, Math.min(STAGE, ext - i * STAGE)));
    g.save();
    g.translate(hx, hy);
    g.rotate(Math.atan2(b[1] - hy, b[0] - hx));
    const tube = (x0, x1, w, base, lit, dark) => {
      if (x1 <= x0) return;
      g.fillStyle = base;
      g.fillRect(x0, -w / 2, x1 - x0, w);
      g.fillStyle = lit;
      g.fillRect(x0, -w / 2 + w * 0.14, x1 - x0, w * 0.2);
      g.fillStyle = dark;
      g.fillRect(x0, w / 2 - w * 0.26, x1 - x0, w * 0.26);
    };
    // The hoses first (behind the barrel): from the housing's back to the barrel's head, sagging, lit along their tops.
    for (const [side, sag] of [[-1, 7], [1, 5]]) {
      g.strokeStyle = '#111214';
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(-6, side * 11);
      g.quadraticCurveTo(BARREL[1] * 0.45, side * (11 + sag), BARREL[1] - 5, side * 9);
      g.stroke();
      g.strokeStyle = 'rgba(150,150,156,.35)';
      g.lineWidth = 1;
      g.stroke();
    }
    // The barrel: dark steel, a brass band and the gland nut at its mouth.
    tube(BARREL[0], BARREL[1], 18, '#33363d', '#6d717a', '#1b1c20');
    // Its rear cap and the head flange, a brass band, weld seams.
    g.fillStyle = '#25272c';
    g.fillRect(BARREL[0] - 3, -8, 4, 16);
    g.fillStyle = '#c9a24a';
    g.fillRect(BARREL[1] - 15, -9, 2.5, 18);
    g.fillStyle = 'rgba(10,10,12,.5)';
    g.fillRect(BARREL[0] + 12, -9, 1, 18);
    // The stages, each from the mouth of the one before.
    let x = BARREL[1];
    for (let i = 0; i < 3; i++) {
      const [w, base, lit, dark] = STAGES[i];
      const ex = e[i];
      tube(x, x + ex + 4, w, dead && i === 2 ? '#3a3533' : base, dead && i === 2 ? '#5a5048' : lit, dark);
      // The oil film: a darker streak riding the chrome, thinner toward its tip.
      if (ex > 6) {
        g.fillStyle = 'rgba(40,34,26,.28)';
        g.fillRect(x + 2, -w / 2 + w * 0.42, ex * 0.7, w * 0.12);
      }
      // The gland nut at this mouth, wider than the stage coming out of it: dark steel, a lit top, a brass wiper ring.
      g.fillStyle = '#1f2125';
      g.fillRect(x - 4, -w / 2 - 3, 6, w + 6);
      g.fillStyle = '#7b7f87';
      g.fillRect(x - 4, -w / 2 - 3, 6, 1.4);
      g.fillStyle = '#b8913e';
      g.fillRect(x + 1.2, -w / 2 - 1.2, 1.3, w + 2.4);
      x += ex;
    }
    // Your rounds' dents, on whatever stage sits at the ram point (0.62 of the way out).
    const rp = L * 0.62;
    for (const sh of shots) {
      if (t < sh) continue;
      g.fillStyle = 'rgba(30,30,34,.8)';
      g.beginPath();
      g.arc(rp + ((sh * 7) % 9) - 4, -1 + ((sh * 3) % 4) - 2, 1.4, 0, TAU);
      g.fill();
    }
    // Burst: the last stage split, oil black down it.
    if (dead) {
      g.fillStyle = '#0d0c0b';
      g.fillRect(rp - 6, -4, 12, 8);
    }
    // The fork round the disc's axle.
    g.fillStyle = '#25272b';
    g.fillRect(L - 12, -9, 12, 3);
    g.fillRect(L - 12, 6, 12, 3);
    g.fillRect(L - 14, -6, 4, 12);
    // The trunnion on the end of his arm the barrel turns on: two cheek plates either side of it and the pin through them, a brass cap.
    g.fillStyle = '#26282d';
    g.beginPath();
    g.roundRect(-9, -13, 18, 26, 4);
    g.fill();
    g.fillStyle = '#4e525a';
    g.fillRect(-8, -12, 16, 2);
    g.fillStyle = '#17181b';
    g.beginPath();
    g.arc(0, 0, 6.5, 0, TAU);
    g.fill();
    g.fillStyle = '#c9a24a';
    g.beginPath();
    g.arc(0, 0, 4.2, 0, TAU);
    g.fill();
    g.fillStyle = '#f0d48a';
    g.beginPath();
    g.arc(-1.2, -1.2, 1.4, 0, TAU);
    g.fill();
    g.restore();
    // The disc, turned by its own spin (up on a whine, bogged in the cut, dead in the jam); fast, its teeth blur into a ring.
    const r = rigAt(dying ? caught.t : t);
    const rot = dying ? r.rot + (now - caught.at) * 0.04 : r.rot;
    const spin = dying ? 0.04 : r.spin;
    g.save();
    g.translate(b[0], b[1]);
    g.scale(1.35, 1.35);
    g.rotate(rot);
    paintDisc(g, 0.55);
    if (spin > 0.015) {
      const k = clamp01((spin - 0.015) / 0.03);
      g.globalAlpha = 0.35 * k;
      for (const dr of [0.09, 0.18]) {
        g.rotate(-dr);
        paintDisc(g, 0.55);
        g.rotate(dr);
      }
      g.globalAlpha = 0.5 * k;
      g.strokeStyle = 'rgba(205,210,216,.8)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, 0, 17.5, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
  }
  function drawHim(g, o, t, now) {
    const h = himAt(t, now);
    if (!h) return;
    // Kicked off the roof and gone: only his jets show (drawJetsLit) until he comes down the bay.
    const w = wOf(t);
    if (w !== null && w > W_BOOST() && t < AFTER() + E.JETS) return;
    Mech.drawMech(g, { id: boss, mech: true, ar: MECH_ARMOUR, lives: 5, f: h.f, g: !!h.g, vx: 0, vy: 0 }, h.x, h.y, now, h.mc, o.color);
  }

  // ---------- Light in the shaft (its own: the bay's map doesn't reach up here) ----------
  let LB = null;
  function shaftLight(g, t, now) {
    const W = 200;
    const Hh = Math.round((W * eye.h) / eye.w);
    if (!LB || LB.width !== W || LB.height !== Hh) LB = canvas(W, Hh);
    const l = LB.getContext('2d');
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = '#1a1d27';
    l.fillRect(0, 0, W, Hh);
    const k = W / eye.w;
    l.setTransform(k, 0, 0, k, -eye.l * k, -eye.t * k);
    l.globalCompositeOperation = 'lighter';
    addLights(l, t, now, false);
    l.setTransform(1, 0, 0, 1, 0, 0);
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(LB, eye.l, eye.t, eye.w, eye.h);
    g.restore();
  }
  // The film's own lights (world units, added): into the shaft's buffer, and into the bay's map once the car's out of the shaft (the
  // hall's map is black up under its roof: Dec 10, the car went dark there, a black screen till the hall's lamps reached you).
  function addLights(l, t, now, bay) {
    const tc = caught?.k === 4 && t >= CRASH() ? CRASH() : t;
    const cy = cageY(tc);
    const lit = bulbLit(tc, now);
    if (lit > 0 && !downSet) {
      const a = bulbA(tc);
      const bx = CX - HOLE - 12 + Math.sin(a) * 22;
      const by = cy - CH + 4 + Math.cos(a) * 22 + 5;
      glow(l, '255,214,160', bx, by, 250, lit);
      glow(l, '255,230,190', bx, by, 90, 0.6 * lit);
    }
    if (!bay) {
      for (let y = Math.ceil((eye.t - 200) / 360) * 360; y < Math.min(eye.t + eye.h + 200, THROAT); y += 360) for (const side of [-1, 1]) glow(l, '255,184,110', CX + side * (COL + 12), y + 2, 160, 0.35);
      // The pit's orange from far below, stronger the lower you are.
      const depth = clamp01((cy + 1500) / 1100);
      glow(l, '255,120,50', CX, eye.t + eye.h + 260, 520, 0.1 + 0.25 * depth, 420);
    }
    // The safeties biting the rails: a hot glow at each shoe while they drag.
    const w = wOf(tc);
    if (w !== null && cy < THROAT + CH + 20 && !downSet) {
      const bite = fallAt(w).biting;
      for (const sx of [-COL + 9, COL - 9]) glow(l, '255,170,90', CX + sx, cy - 6, bite ? 110 : 50, (bite ? 0.6 : 0.15) + 0.25 * hash(Math.floor(now / 40) + sx));
    }
    // The roof burning after his jets.
    const hot = roofHot(tc);
    if (hot > 0.02 && !downSet) glow(l, '255,140,60', CX, roofAt(tc, cy) - 4, 160, 0.6 * hot);
    // Him: his core and visor, his jets.
    const h = himAt(t, now);
    if (h) {
      glow(l, '255,170,90', h.x + 6 * h.f, h.y - 50, 110, 0.55);
      if (h.mc?.jt) glow(l, '255,170,80', h.x, h.y + 26, 150, h.mc.jt === 2 ? 0.7 : 0.35);
    }
    for (const f of flashes) if (t - f.at < f.ms && t >= f.at) glow(l, f.c, f.x, f.y, f.r, f.a * (1 - (t - f.at) / f.ms));
    const b = caught && caught.k < 4 ? null : bladeAt(t, cy);
    if (b && spinning(t)) glow(l, '255,190,110', b[0], b[1], 120, 0.6);
  }
  // What burns, over the light: the bulb's bloom, tracers, sparks, fire, flashes; oil, smoke, dust and chips over them.
  function drawBurning(g, t, now, part) {
    // "matter" (dust, smoke, oil, chips: under the dark) or "glow" (what burns: over it).
    if (part !== 'matter') {
      const cy = cageY(t);
      const lit = bulbLit(t, now);
      if (lit > 0.05 && !downSet) {
        const a = bulbA(t);
        light(g, '255,226,180', CX - HOLE - 12 + Math.sin(a) * 22, cy - CH + 9 + Math.cos(a) * 22, 14, 0.55 * lit);
      }
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      for (const tr of tracers) {
        const u = (t - tr.at) / 70;
        if (u < 0 || u > 1) continue;
        g.strokeStyle = `rgba(255,224,160,${(1 - u).toFixed(3)})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(mix(tr.x0, tr.x1, u * 0.6), mix(tr.y0, tr.y1, u * 0.6));
        g.lineTo(tr.x1, tr.y1);
        g.stroke();
      }
      for (const b of bits) {
        if (b.k === 'spark') {
          const a = Math.min(1, b.life / 14);
          g.strokeStyle = `rgba(${b.c},${a.toFixed(3)})`;
          g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(b.x, b.y);
          g.lineTo(b.x - b.vx * 2.2, b.y - b.vy * 2.2);
          g.stroke();
        } else if (b.k === 'fire') {
          const u = 1 - b.life / b.max;
          glow(g, u < 0.4 ? '255,214,140' : '255,130,50', b.x, b.y, b.s * (1 + u * 1.4), 0.7 * (1 - u));
        }
      }
      for (const f of flashes) {
        const u = (t - f.at) / f.ms;
        if (u < 0 || u > 1) continue;
        glow(g, f.c, f.x, f.y, f.r * 0.22, f.a * (1 - u));
      }
      // The blade's edge while it spins.
      const bl = caught && caught.k < 4 ? null : bladeAt(t, cy);
      if (bl && spinning(t)) glow(g, '255,200,120', bl[0], bl[1], 26, 0.35);
      g.restore();
    }
    if (part === 'matter') for (const b of bits) {
      const u = 1 - b.life / b.max;
      if (b.k === 'dust') {
        g.fillStyle = `rgba(92,84,76,${(0.32 * (1 - u)).toFixed(3)})`;
        g.beginPath();
        g.ellipse(b.x, b.y, b.s * (1 + u * 1.6), b.s * (0.6 + u * 0.7), 0, 0, TAU);
        g.fill();
      } else if (b.k === 'smoke') {
        g.fillStyle = `rgba(34,32,32,${(0.3 * (1 - u)).toFixed(3)})`;
        g.beginPath();
        g.arc(b.x, b.y, b.s * (1 + u * 1.2), 0, TAU);
        g.fill();
      } else if (b.k === 'oil') {
        g.fillStyle = `rgba(14,12,10,${Math.min(1, b.life / 20).toFixed(3)})`;
        g.beginPath();
        g.arc(b.x, b.y, b.s, 0, TAU);
        g.fill();
      } else if (b.k === 'chip') {
        g.fillStyle = `rgba(40,40,44,${Math.min(1, b.life / 30).toFixed(3)})`;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.fillRect(-b.s, -b.s * 0.5, b.s * 2, b.s);
        g.restore();
      }
    }
    if (part === 'matter') return;
    // The whip as the cage leaves the shaft: streaks down the picture, the world changed under them.
    const sw = SWITCH();
    const wk = t > sw - 160 && t < sw + 200 ? Math.sin(Math.PI * span(t, sw - 160, sw + 200)) : 0;
    if (wk > 0.01) {
      g.fillStyle = `rgba(10,11,14,${(0.75 * wk).toFixed(3)})`;
      g.fillRect(eye.l, eye.t, eye.w, eye.h);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const x = eye.l + hash(i * 3.1) * eye.w;
        g.fillStyle = `rgba(255,${180 + Math.round(hash(i) * 60)},120,${(0.12 * wk * hash(i * 7)).toFixed(3)})`;
        g.fillRect(x, eye.t, 1 + hash(i * 5) * 2.5, eye.h);
      }
      g.globalCompositeOperation = 'source-over';
    }
  }

  // ---------- The dark (Dec 10, Adrian: "a deep deep vignette on that elevator ... we don't know it's a mech ... this adds curiosity") ----
  // His picks: nearly black outside the car (the tower barely there), only what light touches of him, the whole of him when he lands with
  // his card. Mine: the light follows the car, opens to the yellow hook in the slow motion, rides with you to the loft; near black for
  // his jets up the bay; the hall's light back as he lands.
  const DARK = 'rgb(3,4,7)';
  function darkAt(t) {
    const tc = caught?.k === 4 && t >= CRASH() ? CRASH() : t;
    const cy = cageY(tc);
    const roof = roofAt(tc, cy);
    // Dec 11 (pick B): till his disc comes through, the black over the roof is all but whole (only his lamps burn through it).
    let d = { k: t < T.CUT - 300 ? 0.985 : 0.94, x: CX, y: cy - CH * 0.5, rx: CW * 2.4, ry: CH * 1.4 };
    const w = wOf(tc);
    if (w === null || w <= W_BOOST()) return d;
    // He's gone: the light opens to the yellow hook as the world slows.
    const u = sm(t, sOfW(W_BOOST()), ASKS()[4]);
    const hook = { x: mix(CX, (CX + YHX) / 2, u), y: mix(d.y, (roof + YHY) / 2, u), rx: mix(d.rx, 250, u), ry: mix(d.ry, 210, u) };
    d = { ...d, ...hook };
    const h = passed[4];
    if (h === null || t < h) return d;
    // On the line and onto the loft: the light rides with you; the wreck's fire opens it.
    const yo = youAt(t, NOW);
    const v = sm(t, h, h + 500);
    d = { ...d, x: mix(d.x, yo.x, v), y: mix(d.y, yo.y - 30, v), rx: mix(d.rx, 240, v), ry: mix(d.ry, 200, v) };
    const cr = CRASH();
    if (t < cr) return d;
    const o = sm(t, cr, cr + 700);
    const af = AFTER();
    d = { ...d, x: mix(d.x, (yo.x + CX) / 2, o), y: mix(d.y, FLOOR_Y - 90, o), rx: mix(d.rx, 340, o), ry: mix(d.ry, 260, o) };
    // His jets in the near black up the bay; the hall's lights back the moment he lands.
    d.k = mix(0.94, 0.975, sm(t, af + E.JETS - 200, af + E.JETS + 200)) * (1 - ease(span(t, HL(), HL() + 350)));
    return d;
  }
  // One soft buffer (160 px wide, so every edge is blurred again as it scales up): black, the light's hole cut out of it, and over the
  // roof until he kicks off it a shade that rises from clear inside the car's ceiling to black 55 above (Dec 10, Adrian: no line between
  // the roof and him, "everything should be faded, gradient"); a soft oval of light let up out of the cut hole, dimly over what's on it.
  let DB = null;
  function drawDark(g, t) {
    const d = darkAt(t);
    if (d.k <= 0.004) return;
    const B = bake();
    const W = 160;
    const Hh = Math.max(1, Math.round((W * eye.h) / eye.w));
    if (!DB || DB.width !== W || DB.height !== Hh) DB = canvas(W, Hh);
    const c = DB.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, W, Hh);
    c.fillStyle = DARK;
    c.fillRect(0, 0, W, Hh);
    const s = W / eye.w;
    c.setTransform(s, 0, 0, s, -eye.l * s, -eye.t * s);
    c.globalCompositeOperation = 'destination-out';
    c.drawImage(B.hole, d.x - d.rx, d.y - d.ry, d.rx * 2, d.ry * 2);
    const tc = caught?.k === 4 && t >= CRASH() ? CRASH() : t;
    const w = wOf(tc);
    if (w === null || w <= W_BOOST()) {
      const cy = cageY(tc);
      const roof = roofAt(tc, cy);
      if (roof + 10 > eye.t) {
        let fk = 0;
        for (const f of flashes) if (t >= f.at && t - f.at < f.ms) fk = Math.max(fk, f.a * (1 - (t - f.at) / f.ms) * clamp01(1 - Math.abs(f.x - CX) / 260));
        const L = eye.l - 40;
        const R2 = eye.l + eye.w + 40;
        const top = roof - (t < T.CUT - 300 ? 16 : 55);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1 - 0.55 * fk;
        if (top > eye.t - 40) {
          c.fillStyle = DARK;
          c.fillRect(L, eye.t - 40, R2 - L, top - eye.t + 40);
        }
        c.drawImage(B.rise, L, top, R2 - L, roof + 10 - top);
        if (holeOpen(tc)) {
          c.globalCompositeOperation = 'destination-out';
          c.globalAlpha = 0.6;
          c.drawImage(B.hole, CX - HOLE * 1.7, roof - 70, HOLE * 3.4, 90);
        }
        c.globalAlpha = 1;
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0);
    g.save();
    g.globalAlpha = d.k;
    g.drawImage(DB, eye.l - 2, eye.t - 2, eye.w + 4, eye.h + 4);
    g.restore();
  }
  // His jets: the only light of him in the dark (his body under it until he lands).
  function drawJetsLit(g, t) {
    const h = himAt(t, NOW);
    if (!h?.mc?.jt) return;
    const r = h.mc.jt === 2 ? 1 : 0.4;
    const fl = 0.85 + 0.15 * Math.sin(NOW / 23);
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,140,50', h.x + 2 * h.f, h.y + 24 * r, 70 * r, 0.4 * fl, 50 * r);
    for (const fx of [-9, 13]) {
      glow(g, '255,190,100', h.x + fx * h.f, h.y + 18 * r, 9 * r, 0.9 * fl, 28 * r * fl);
      glow(g, '255,246,220', h.x + fx * h.f, h.y + 6 * r, 4 * r, 0.9, 10 * r);
    }
    g.restore();
  }

  // ---------- Camera ----------
  function shotAt(t, now, view) {
    const cy = cageY(t);
    const roof = roofAt(t, cy);
    const A = ASKS();
    const p = passed;
    const yo = youAt(t, now);
    // A death: in on it, then held.
    if (caught && caught.k < 4) {
      const x = [CX - 45, CX - 60, YR, CX + 45][caught.k];
      return { x, y: cy - 40 + (caught.k === 3 ? 30 * clamp01((now - caught.at) / 1200) : 0), z: 1.7, tau: 500, hand: 0.4 };
    }
    // The ride: wide on the cage coming down the tower, then low under its floor at the drop, then up to the roof as grit sifts.
    if (t < 1800) return { x: CX + 15, y: cy - CH * 0.5 - 10, z: mix(1.12, 1.26, sm(t, 0, 1800)), tau: 1400 };
    if (t < T.GRIT) return { x: CX + 24, y: cy + 60, z: 1.32, tau: 1700 };
    // Up at the roof from under it as his weight moves on it: the plate bowing at each step, the black over it, his lamps crossing it.
    if (t < T.THUD) return { x: CX - 15, y: roof - 12, z: 1.42, tau: 1300 };
    // Down on his knee into a still frame; then out to both of you, him on the roof and you under it.
    if (t < T.THUD + 120) return { x: CX - 9, y: roof - 30, z: 1.42, tau: 2000, hand: 0.3 };
    if (t < T.REV) return { x: CX - 27, y: cy - 170, z: 1.0, tau: 650, hand: 0.4 };
    if (t < T.CUT) return { x: CX - 45, y: roof - 100, z: 1.5, tau: 1400 };
    // Inside under the sparks, then up at the hole as the plate falls and his lens looks down.
    if (t < T.PLATE) return { x: CX - 15, y: cy - 46, z: 1.6, tau: 1200, hand: 0.35 };
    if (t < A[0] - 300) return { x: CX - 27, y: roof - 20, z: 1.46, tau: 1100 };
    if (p[0] === null || t < p[0] + 400) return { x: CX - 33, y: cy - 52, z: 1.6, tau: 700, hand: 0.3 };
    if (p[1] === null || t < p[1] + 500) return { x: CX - 9, y: cy - 48, z: 1.52, tau: 900, hand: 0.3 };
    if (p[2] === null || t < p[2] + 600) return { x: CX + 6, y: cy - 46, z: 1.52, tau: 900, hand: 0.3 };
    // The fast taps: in slowly on you and his ram.
    if (p[3] === null) return { x: CX + 6, y: cy - 56, z: mix(1.52, 1.72, sm(t, A[3], A[3] + 900)), tau: 1100, hand: 0.25 };
    if (t < p[3] + BRK.ROAR) return { x: CX + 9, y: cy - 60, z: 1.45, tau: 1000, hand: 0.4 };
    // Out to both: his roar, the stamps; an insert on the cables as they go.
    if (t < p[3] + BRK.STAMP1 - 200) return { x: CX - 30, y: cy - 170, z: 1.04, tau: 900 };
    if (t < BK()) return { x: CX - 45, y: roof - 30, z: 1.65, tau: 700, hand: 0.6 };
    // The fall: locked on the cage, a small roll; out of the throat it widens to show the bay under you.
    const w = wOf(t);
    if (w < W_SWITCH()) return { x: CX + 9, y: cy - 40, z: 1.22, tau: 220, roll: 0.015, fall: true };
    // (Still riding with the car: on its spring here it fell behind, and you went off the bottom of the screen.)
    if (p[4] === null) return { x: CX - 15, y: cy - mix(40, 80, sm(t, SWITCH(), A[4])), z: mix(1.22, 1.42, sm(t, sOfW(W_BOOST()) + 200, A[4])), tau: 500, hand: 0.3, fall: true };
    // The hook and the swing: wide enough for the hook, the loft and the cage dropping away.
    const h = p[4];
    // The hook and the swing: wide enough for the hook, the loft and the cage dropping away under you (it hits the floor as you swing).
    const ld = LANDT();
    if (t < ld) return { x: mix(CX + 60, (YHX + YX) / 2, sm(t, h, ld)), y: mix(cy - 40, 170, sm(t, h, ld)), z: mix(1.3, 1.08, sm(t, h, h + 800)), tau: 600 };
    // From behind you on the loft down to the wreck, then up the bay for his jets, down with him.
    const cr = CRASH();
    const af = AFTER();
    const hl = HL();
    if (t < af + E.JETS) return { x: (YX + CX) / 2 + 30, y: 300, z: 1.18, tau: 800, hand: t > cr && t < cr + 900 ? 0.5 : 0 };
    if (t < hl + E.STAND) {
      const hh = himAt(t, now);
      return { x: mix((YX + CX) / 2, (hh?.x ?? BX) + 80, sm(t, af + E.JETS, af + E.DROP)), y: hh ? Math.max(hh.y - 90, 60) : 200, z: 1.08, tau: 900, hand: t > hl && t < hl + 700 ? 0.6 : 0 };
    }
    // Settle onto the fight's own frame (client.js bayCam): the middle between you, the floor where the arena keeps it.
    const z = PHONE ? 1.12 : 1;
    const vh = view.h / z;
    return { x: (yo.x + BX) / 2, y: view.t + view.h - vh / 2 + 40, z, tau: 1900, last: true };
  }

  return {
    tick(now) {
      NOW = now;
      if (start === null && DEV_AT !== null) {
        start = now;
        // A dev start past the asks has them passed (at their own times), so the anchors land as in a quick play.
        for (let k = 0; k < 5; k++) if (DEV_AT > ASKS()[k]) passed[k] = ASKS()[k] + (k === 3 ? 500 : 100);
        jumpTo(now, DEV_AT);
      }
      start ??= now;
      const rdt = lastNow === null ? 0 : Math.max(0, Math.min(100, now - lastNow));
      lastNow = now;
      if (DEV_HOLD && lastT > 0) lag = now - start - lastT;
      // A hit-stop holds the film's clock (the camera's runs on).
      else if (NOW < holdUntil) lag += rdt;
      else if (caught) {
        // A death: held where it went wrong (the fall's goes on into the crash), then back to try again.
        if (caught.k < 4) lag += rdt;
        const long = caught.k === 4 ? Math.max(DEATH_MS, CRASH() - caught.t + 1700) : DEATH_MS;
        if (now - caught.at > long) retry();
      } else {
        const k = current();
        const t0 = ft(now);
        let speed = 1;
        if (k >= 0 && t0 >= ASKS()[k]) {
          if (askReal[k] === null) {
            askReal[k] = now;
            play('ping');
          }
          if (now - askReal[k] > SAY[k].ms) miss(k, t0, now);
          else speed *= SAY[k].slow;
        }
        lag += rdt * (1 - speed);
      }
      const t = ft(now);
      const dt = Math.max(0, Math.min(50, t - lastT));
      lastT = t;
      // The rig stepped up to now first, so its blows are known to the moments below.
      rig(t);
      if (!caught || caught.k === 4) for (const [n, at, fn] of EV()) if (t >= at && !fired.has(n)) (fired.add(n), fn());
      // The death in the fall: the crash with you in it.
      if (caught?.k === 4 && t >= CRASH() && !fired.has('deathcrash')) (fired.add('deathcrash'), crashHit(CRASH(), true));
      // Particles run on the world's clock (slowed with it in the fall).
      const w = wOf(t);
      // (A cut death holds the film's clock, not what's flying: its sparks hung in the air.)
      const wdt = caught && caught.k < 4 ? Math.min(50, rdt) : w === null ? dt : Math.max(0, Math.min(50, w - lastW));
      lastW = w ?? 0;
      const fs = wdt / 16.7;
      const cy = cageY(t);
      // Sparks where the blade bites: the roof as it cuts, the rim, the posts, the floor, the jam.
      const b = caught ? null : bladeAt(t);
      if (b && dt > 0 && spinning(t)) {
        // Wherever the rig has it against steel (the cut, the floor, a post, the rim), the spinning teeth throw a stream.
        const touch = rigAt(t).touch;
        if (touch) {
          const cut = touch === 'cut';
          const at = touch === 'floor' ? [b[0], b[1] + DR - 4] : touch === 'post' ? [b[0] + Math.sign(b[0] - CX) * (DR - 4), b[1]] : touch === 'rim' ? [b[0] < CX ? CX - HOLE : CX + HOLE, roofAt(t, cy) + 4] : [b[0], b[1]];
          if (R() < 1.6 * (dt / 16.7)) sparks(at[0], at[1], 2, (R() - 0.5) * 2 + (touch === 'post' ? -Math.sign(b[0] - CX) * 1.5 : 0), cut ? 1.5 : -2.2, 3);
          if (R() < 0.2 * (dt / 16.7)) flashes.push({ x: at[0], y: at[1], at: t, ms: 90, r: 60, a: 0.6, c: '255,210,140' });
        }
      }
      if (caught && caught.k < 4 && now - caught.at < 700 && R() < 0.6) {
        const db = deathBlade(caught.k, t, now - caught.at);
        sparks(db[0] + (R() - 0.5) * 24, db[1] + (R() - 0.5) * 24, 1, (R() - 0.5) * 3, -1.5, 4);
      }
      // The jammed disc fighting the post as he wrenches.
      if (t >= ASKS()[3] && t < P(3) && !caught && RIG?.jamP && R() < 0.4) sparks(RIG.jamP[0] + 14, RIG.jamP[1], 1, -1.5, -1.6, 3);
      // The safeties dragging down the rails in the fall.
      // The safeties on the rails in the fall: a shower off both shoes while they bite, a few as they skate between.
      if (w !== null && cy < THROAT + CH + 20 && wdt > 0) {
        const bite = fallAt(w).biting;
        for (const sx of [-COL + 9, COL - 9]) if (R() < (bite ? 1 : 0.18)) sparks(CX + sx, cy - 6, bite ? 4 : 1, 0, -3.5, bite ? 3 : 2);
      }
      // Smoke wisping in through the hole after his jets, a few.
      if (roofHot(t) > 0.2 && R() < 0.25 * fs) bits.push({ k: 'smoke', x: CX + (R() - 0.5) * 60, y: roofAt(t, cy) + 10, vx: (R() - 0.5) * 0.4, vy: 0.2 + R() * 0.3, life: 50, max: 50, s: 3 + R() * 3 });
      // Embers off the wreck.
      if (downSet && R() < 0.15) bits.push({ k: 'spark', x: CX + (R() - 0.5) * 135, y: FLOOR_Y - 20 - R() * 40, vx: (R() - 0.5) * 0.4, vy: -0.6 - R() * 0.6, life: 30, max: 40, c: '255,150,60' });
      for (const q of bits) {
        q.vy += (q.k === 'spark' ? 0.16 : q.k === 'dust' ? -0.004 : q.k === 'smoke' ? -0.01 : q.k === 'fire' ? -0.02 : 0.22) * fs;
        if (q.k === 'dust' || q.k === 'smoke') q.vx *= 0.94 ** fs;
        q.x += q.vx * fs;
        q.y += q.vy * fs;
        q.vx *= 0.99 ** fs;
        if (q.a !== undefined) q.a += q.va * fs;
        q.life -= fs;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      for (let i = tracers.length - 1; i >= 0; i--) if (t - tracers[i].at > 200 || tracers[i].at > t + 400) tracers.splice(i, 1);
      for (let i = flashes.length - 1; i >= 0; i--) if (t - flashes[i].at > flashes[i].ms || flashes[i].at > t + 400) flashes.splice(i, 1);
      trauma = Math.max(0, trauma - rdt / 900);
      if (t >= DONE()) LANDED = true;
    },
    done: (now) => start !== null && ft(now) >= DONE(),
    ringPrompt: true,
    // A retry (you've met him) or a replay of a beaten stop skips the whole film; a first time's Skip lands on the asks.
    wholeSkip: true,
    playing: (now) => !met && start !== null && current() >= 0 && ft(now) >= T.ASK1 - 900,
    dodging: (now) => asking(now, 1),
    // What a phone lights up for the ask (client.js updatePrompt).
    need: (now) => (asking(now, 0) ? 'hide' : asking(now, 1) ? 'dodge' : asking(now, 2) ? 'up' : asking(now, 3) ? 'grab' : asking(now, 4) ? 'hook' : ''),
    // Shift: the dive through his swing.
    dash(now) {
      if (!asking(now, 1)) return false;
      passed[1] = ft(now);
      play('dash');
      play('whoosh');
      return true;
    },
    // S: duck; W: jump the blade; L: Rods' hook.
    key(now, pressed) {
      const t = ft(now);
      if (pressed & KEY.DOWN && asking(now, 0)) {
        passed[0] = t;
        play('cloth');
        return true;
      }
      if (pressed & KEY.JUMP && asking(now, 2)) {
        passed[2] = t;
        play('whoosh');
        return true;
      }
      if (pressed & KEY.SKILL2 && asking(now, 4)) {
        passed[4] = t;
        line = null;
        return true;
      }
      return false;
    },
    // J, fast: a round into his arm's ram (twelve burst it).
    grab(now) {
      if (!asking(now, 3)) return false;
      const t = ft(now);
      shots.push(t);
      const yo = youAt(t, now);
      const h = himAt(t, now);
      const b = bladeAt(t, cageY(t));
      if (h && b) {
        const [rx, ry] = ramPoint(h, b);
        tracers.push({ x0: yo.x + 10, y0: yo.y - 34, x1: rx, y1: ry, at: t });
        flashes.push({ x: yo.x + 10, y: yo.y - 34, at: t, ms: 80, r: 80, a: 0.8, c: '255,214,150' });
        sparks(rx, ry, 6, -0.5, -1.2, 3);
      }
      play('shot');
      play('ricochet');
      trauma = Math.max(trauma, 0.2);
      if (shots.length >= SAY[3].need) passed[3] = t;
      return true;
    },
    skip(now, whole = false) {
      if (current() >= 0 && !whole && !met) {
        const t = start === null ? 0 : ft(now);
        if (current() === 0 && t < T.ASK1 - 900) jumpTo(now, T.ASK1 - 900);
        return 'held';
      }
      finish(now);
    },
    ownWorld: (now) => start !== null && ft(now) < SWITCH(),
    // Out of the shaft, the car's own lights go into the bay's map (longbay.js drawBayOver).
    bayLight(c, now) {
      if (start === null) return;
      const t = ft(now);
      if (t < DONE()) addLights(c, t, now, true);
    },
    noLava: (now) => start !== null && ft(now) < SWITCH(),
    back(g, now) {
      if (start === null) return;
      const t = ft(now);
      // Over the face-off after it, the tower's foot and the yellow hook as the fight keeps them.
      if (t >= DONE()) return drawJam(g);
      if (t < SWITCH()) drawShaft(g, t, now);
      else {
        // Above the bay's roof (its picture ends at y -360) the shaft goes on, as dark as its own light leaves it.
        if (eye.t < -380) {
          g.save();
          g.beginPath();
          g.rect(eye.l - 60, eye.t - 60, eye.w + 120, -380 - eye.t + 60);
          g.clip();
          drawShaft(g, t, now);
          g.fillStyle = 'rgba(6,7,10,.6)';
          g.fillRect(eye.l - 60, eye.t - 60, eye.w + 120, -380 - eye.t + 60);
          g.restore();
        }
        drawColumns(g, -460, THROAT);
        drawFoot(g, -460);
      }
      if (!downSet) drawCageBack(g, caught?.k === 4 && t >= CRASH() ? CRASH() : t, now);
    },
    // You, him and the cage drawn together the first time either is asked for in a frame, in the film's own order.
    hero(g, o, id, now) {
      if (id !== you && id !== boss) return false;
      if (start === null) return true;
      const t = ft(now);
      if (t >= DONE()) return false;
      // The client reuses one drawing object for every player (client.js drawPlayer): keep a copy of each, as it comes.
      if (id === you) youO = { ...o };
      else himO = { ...o };
      if (drawnAt === now || !youO || !himO) return true;
      drawnAt = now;
      const inBay = t >= SWITCH();
      const crashed = caught?.k === 4 ? t >= CRASH() : downSet;
      const tc = crashed && caught?.k === 4 ? CRASH() : t;
      const crush = caught?.k === 4 && t >= CRASH() ? CRUSH : 0;
      if (inBay) drawYellowHook(g, passed[4] !== null && t > passed[4] + H.BITE ? 0.12 * Math.exp(-(t - passed[4] - H.BITE) / 900) * Math.sin((t - passed[4]) / 160) : 0);
      if (!downSet) drawFloor(g, tc);
      // Out of the cage on the line, you're in front of it; inside, behind its front.
      const out = passed[4] !== null && t >= passed[4] + H.BITE;
      if (!out && !(caught?.k === 4 && t >= CRASH())) {
        g.save();
        // (Thrown out of the torn gate in that death: not clipped.)
        if (caught?.k !== 3) clipCage(g, tc);
        drawYou(g, youO, t, now);
        g.restore();
        if (passed[4] !== null && t >= passed[4] && t < passed[4] + H.SWING) drawThrow(g, t, now);
      }
      if (!downSet) drawCageFront(g, tc, crush);
      drawHim(g, himO, t, now);
      drawBoom(g, t, now);
      if (out) drawYou(g, youO, t, now);
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = ft(now);
      if (t >= DONE()) return;
      const own = t < SWITCH();
      if (own) shaftLight(g, t, now);
      // Dust, smoke, chips and oil under the dark; what burns over it.
      drawBurning(g, t, now, 'matter');
      drawDark(g, t);
      if (own) Mech.drawMechGlow(g, now);
      drawJetsLit(g, t);
      drawBurning(g, t, now, 'glow');
      if (own) drawBayLens(g, eye, now);
    },
    over(g, now, view) {
      if (start === null) return;
      const t = ft(now);
      // The asks: a ring with the key, filling as your 0.8 s runs; the fast taps count up, a thin arc for the time left.
      const k = current();
      if (k >= 0 && !caught && !DEV_HOLD && askReal[k] !== null && now - askReal[k] <= SAY[k].ms) {
        promptSeen.at = performance.now();
        const S = SAY[k];
        const u = (now - askReal[k]) / S.ms;
        const word = S.need ? `${S.word} ${shots.length}/${S.need}` : S.word;
        ringPrompt(g, view, S.key, word, S.need ? shots.length / S.need : u, { side: S.side, outer: S.need ? 1 - u : undefined, held: S.need && shots.length && t - shots[shots.length - 1] < 90 });
      }
      if (caught) {
        const S = SAY[caught.k];
        const age = now - caught.at;
        ringPrompt(g, view, S.key, S.word, 1, { side: S.side, fail: clamp01(age / 900), a: 1 - ease(span(age, 700, 1100)) });
        // The black dip before the try again.
        const long = caught.k === 4 ? Math.max(DEATH_MS, CRASH() - caught.t + 1700) : DEATH_MS;
        const dip = clamp01((age - (long - DIP_MS)) / DIP_MS);
        if (dip > 0) {
          g.fillStyle = `rgba(0,0,0,${dip.toFixed(3)})`;
          g.fillRect(view.l - 10, view.t - 10, view.w + 20, view.h + 20);
        }
      }
      if (lastMiss) missCard(g, view, SAY[lastMiss.k].miss, `${PRESS[SAY[lastMiss.k].key]} ${SAY[lastMiss.k].hint}`, now - lastMiss.at, 2400, SAY[lastMiss.k].side);
    },
    camera(now, view) {
      const t = start === null ? 0 : ft(now);
      const want = shotAt(t, now, view);
      const dt = camAt === null ? 16 : Math.min(50, now - camAt);
      camAt = now;
      if (!cam) cam = { ...want, vx: 0, vy: 0, vz: 0 };
      const s = Math.min(0.05, dt / 1000);
      const w = Math.min(4.6 / (want.tau / 1000), 0.6 / Math.max(s, 1e-4));
      for (const [k, v] of [['x', 'vx'], ['y', 'vy'], ['z', 'vz']]) {
        cam[v] += (w * w * (want[k] - cam[k]) - 2 * w * cam[v]) * s;
        cam[k] += cam[v] * s;
      }
      // In the fall the camera rides with the cage (no lag behind something dropping that fast).
      if (want.fall) [cam.x, cam.y, cam.vy] = [mix(cam.x, want.x, 0.4), want.y, 0];
      // Hand-held in the action, a knock on each blow.
      const hand = (want.hand ?? 0) * 2.2 + trauma * trauma * 9;
      const hx = hand * (Math.sin(now / 173) * 0.6 + Math.sin(now / 67) * 0.4);
      const hy = hand * (Math.cos(now / 151) * 0.6 + Math.sin(now / 83) * 0.4);
      const z = cam.z;
      const vw = view.w / z;
      const vh = view.h / z;
      const west = view.l - BAY_L;
      const wide = BAY_R - view.l - view.w;
      const high = 2600;
      const out = { x: cam.x + hx, y: cam.y + hy, z, roll: want.roll ?? 0, west, wide, high, low: 40 };
      const l = Math.max(view.l - west, Math.min(view.l + view.w + wide - vw, out.x - vw / 2));
      const tt = Math.max(view.t - high, Math.min(view.t + view.h - vh + 40, out.y - vh / 2));
      eye = { l, t: tt, w: vw, h: vh };
      return out;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start - lag, 0, 500));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 900)));
    },
    leave(now) {
      barsOut ??= now;
      if (!downSet) setCageDown(true);
      LANDED = true;
    },
    gone: (now) => barsOut !== null && now - barsOut > 900,
    probe: (t) => ({ T, asks: ASKS(), bk: BK(), crash: CRASH(), done: DONE(), you: youAt(t, 0), him: himAt(t, 0), cage: cageY(t), w: wOf(t) }),
    // Test hooks (node runs): the physics as worked out; pass an ask now as if its key came.
    debug: () => ({ rig: RIG, fall: FALL, line, jamT: JAMT(), boost: W_BOOST(), land: LANDT(), after: AFTER(), hl: HL() }),
    // pass:
    pass(k, t) {
      passed[k] = t;
    },
  };
}

// What the fight keeps of the film (client.js, behind everyone, under the bay's light): the tower's foot through the roof and the
// yellow hook beside it. The cage itself is the bay's own piece now (longbay.js 'cage').
export function drawJam(g) {
  if (!LANDED) return;
  g.save();
  for (const side of [-1, 1]) {
    const x = CX + side * COL;
    g.fillStyle = '#2e3036';
    g.fillRect(x - 6, -460, 12, 460 + THROAT);
    g.fillStyle = '#4a4d55';
    g.fillRect(side < 0 ? x + 3 : x - 6, -460, 3, 460 + THROAT);
    g.fillStyle = '#5d6068';
    g.fillRect(x - side * 9 - 2, -460, 4, 460 + THROAT);
  }
  drawFoot(g, -460);
  drawYellowHook(g);
  g.restore();
}
