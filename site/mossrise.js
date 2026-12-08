// Area 10, Bourbon's entrance "The Floor Is His" (Nov 26). Adrian's: your trap on Area 9's last plate starts it (the plate is his bait);
// the hall's floor breaks, its rock falls away and its top stays up, floating, set to his battlefield; the gate and the floors to the left go
// too; the lamps stay, one left and one right. Nov 26, second pass (Adrian): no wait before it moves (it was 6 s), an earthquake, every slab
// moving at once and at random, none first; bats off the roof; some slabs flip (the film only); then he drops from the roof as a boulder onto
// a slab bigger than the rest, part of that slab breaks off and falls, a beat, the boulder bursts, stones flying every way, and he's inside
// it; then his card. Every shot, timing, number and effect mine, unseen.
//   0-0.5 s   the plate punches down, the jaws bite, bats burst off the roof.
//   0.5-1.5 s the quake: grit in sheets, cracks web the floor, it heaves.
//   1.5 s     it breaks (a hit-stop, short slow motion): the rock drops into the dark, the turf stays up in slabs, you hop onto yours;
//             more slabs come up out of the dark behind; every one jolts on its own clock; three flip over.
//   2.5-4.8 s every slab swings to its place at once, on its own curve, overshooting and settling; yours carries you.
//   4.8-6 s   the roof over his slab cracks; a boulder drops onto it; its ends break off and fall.
//   6-7.2 s   the boulder shudders, cracks; it bursts, and he stands in it.
//   7.2-9 s   the push in, the card (Ken's and Emman's "Silhouette"), the wide for the face-off.
// Dec 6 revamp (Adrian: audio, better animation and movement, more real; he picked "The Unfolding" and the song "Bedrock" of my pitches;
// his face-off lines kept). Mine, unseen: no burst any more. The boulder lands and lies still (drips only, the song cut), rocks once, its
// shell parts into eight plates that slide off his back as he pushes up out of a crouch in three heavy heaves, his slab sinking under each;
// the lamps gutter on the last and come back up on him stood; he looks up at the hole he came through (the one upstairs threw him), then
// down at you; the card; the face-off as subtitles on fixed shots, him then you. Music (audio.js, docs/music.md): silence from the plate,
// "Bedrock: The Quake" from the break, cut on the landing, "Bedrock: The Waking" (a flute alone) as he stirs, "Bedrock: The Rise" on his
// stand, 0.8 under the talk; the fight's "Bedrock" picks up on the same beat on FIGHT! (`goSong`).
import { play as sound, setSong, setSongLevel } from './audio.js';
import { BOURBON, PISTOL } from './sim.js';
import { sprite, stamp, stampHero } from './heroes.js';
import { stand, airPose } from './sniper.js';
import { hero } from './climb.js';
import { mixPose, ST, KIT } from './lastcall.js';
import { mossBody } from './moss.js';
import { LIST, listNo } from './scene.js';
import { setRig } from './sniper.js';
import { trapSprite } from './fx.js';
import { canvas, clamp01, glow, light, seeded, TAU, PHONE } from './paint.js';
import { DZ, VY, onPlane, sOf } from './depth.js';
import { HALL_DX, SLOTS, bitArt, drawAbyss, drawAbyssMist, drawLampCores, drawPlate, hallQ, hallQFor, ribLamps, slotArt } from './mosshall.js';
import { CAVE_MOSS, RC, bakePiece, ceilAt, cushion, drawMossWorld, drawPieceAt, gateArt, hallOpen, lockSharp, openHall, pieceAt, plateArt, postSprite, warmMoss } from './mossart.js';
import { birdSprite, drawMossOver, flap } from './mosslife.js';
import { PLATES, GATES } from './mossmap.js';

// Dev: `?campaign=1&moss10=1&at=ms&hold=1` (`&hx=` where you stood, fight numbers; `&card=1` with hold shows the card).
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.has('moss10') ? { at: Number(p.get('at')) || 0, hold: p.has('hold'), card: p.has('card'), hx: p.has('hx') ? Number(p.get('hx')) : null } : null;
  } catch {
    return null;
  }
})();
let quiet = false;
const play = (n) => quiet || sound(n);

const PI = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
// Past its mark and back: the slabs' swing home.
const backOut = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const DX = HALL_DX;

// ---------- Where things are (the fight's numbers; the hall's floor is 0-960 at FY) ----------
const FY = 420;
const LAST = PLATES[PLATES.length - 1];
const PP = LAST.x - DX;
const HOLE = [PP - LAST.w / 2 - 6, PP + LAST.w / 2 + 6];
const HEAVE = 12;
const GAP = 12;
const HIM = [820, 270];
// Your slab (slot 3, the fight's far left) and his (slot 6, far right). His starts bigger; its ends break off under the boulder.
const MY_SLOT = 3;
const HIS_SLOT = 6;
const BIG = { x: 716, w: 208 };
const BIG_BITS = [
  { n: 61, x: 716, w: 64, d: 30, vx: -0.035, spin: -0.0013 },
  { n: 62, x: 860, w: 64, d: 90, vx: 0.03, spin: 0.0015 },
];
// The slabs that come up out of the dark behind (the rest are the floor's own), and the empty ones that flip.
const DEEPS = [4, 5, 7, 8, 9, HIS_SLOT];
const FLIPS = [1, 4, 8];
const ROCK_FOOT = 700;
// The boulder: his size curled up; it falls from inside the roof and sits into the moss.
const BR = 34;
const BG = 0.0016;
const B_Y0 = -70;
const B_REST = HIM[1] - BR * 0.82 + 2;
const B_FALL = Math.sqrt((2 * (B_REST - B_Y0)) / BG);

// From the road: where you stood and the camera you were seen with (client.js at Area 9's end). Read once.
let FROM = null;
export const setRiseFrom = (h) => (FROM = h);

// ---------- The clock (story ms) ----------
const T = { SINK: 0, SNAP: 200, BATS: 330, QUAKE: 450, CRACK: 520, HEAVE: 1050, BREAK: 1450 };
Object.assign(T, {
  JUMP: T.BREAK + 40,
  LAND: T.BREAK + 560,
  ROOF: T.BREAK + 260,
  TUNNEL: T.BREAK + 330,
  LEFT: T.BREAK + 700,
  FLY: T.BREAK + 1000,
});
// Every slab is home by SET (the latest starts 350 in and takes at most 1700).
Object.assign(T, { SET: T.FLY + 2300 });
Object.assign(T, { CRUMB: T.SET + 100, DROP: T.SET + 650 });
Object.assign(T, { IMPACT: T.DROP + B_FALL });
// Still, then a stir; the shell opens; three heaves up; a look at the roof, a look at you.
Object.assign(T, { STIR: T.IMPACT + 1900 });
Object.assign(T, { OPEN: T.STIR + 1200 });
Object.assign(T, { H1: T.OPEN + 450 });
Object.assign(T, { H2: T.H1 + 1000 });
Object.assign(T, { H3: T.H2 + 1100 });
Object.assign(T, { LOOKUP: T.H3 + 650 });
Object.assign(T, { LOOKDN: T.LOOKUP + 1300 });
Object.assign(T, { CARD: T.LOOKDN + 800 });
Object.assign(T, { WIDE: T.CARD + 100, END: T.CARD + 1500 });
export const RISE_T = T;
const CARD_MS = 2700;

// Film time to story time: hit-stops (story ms, film ms held), a short slow motion over the break and your hop.
const STOPS = [[T.SNAP, 80], [T.BREAK, 120], [T.IMPACT, 150], [T.H3, 70]];
const SLOW = [T.BREAK + 60, T.BREAK + 520];
const RAMP = 160;
const RATE = 0.4;
function slowAt(s) {
  if (s < SLOW[0] || s > SLOW[1] + RAMP) return 1;
  if (s < SLOW[0] + RAMP) return mix(1, RATE, ease((s - SLOW[0]) / RAMP));
  if (s < SLOW[1]) return RATE;
  return mix(RATE, 1, ease((s - SLOW[1]) / RAMP));
}
const FILM_MS = Math.ceil(T.END + 2400);
const WARP = (() => {
  const w = new Float64Array(FILM_MS + 2);
  const left = STOPS.map(([, d]) => d);
  let s = 0;
  for (let i = 1; i < w.length; i++) {
    let rate = slowAt(s);
    for (let k = 0; k < STOPS.length; k++)
      if (s >= STOPS[k][0] && left[k] > 0) {
        rate = 0.02;
        left[k]--;
        break;
      }
    s += rate;
    w[i] = s;
  }
  return w;
})();
const story = (t) => (t <= 0 ? t : t >= FILM_MS ? WARP[FILM_MS] + (t - FILM_MS) : mix(WARP[Math.floor(t)], WARP[Math.floor(t) + 1], t - Math.floor(t)));
const filmOf = (s) => {
  let i = 0;
  while (i < FILM_MS && WARP[i] < s) i++;
  return i;
};
const END_FILM = filmOf(T.END);

// ---------- How the floor parts ----------
// Your slab is the piece under your feet (never the plate's hole); the bottom floor's and the two near ones' pieces are packed round it.
function layout(hx, hy) {
  const onFloor = Math.abs(hy - FY) < 2 && hx > -12 && hx < 972;
  let his = Math.max(0, Math.min(880, (onFloor ? hx : 40) - 40));
  if (his + 80 > HOLE[0] && his < HOLE[1]) his = his + 40 < PP ? HOLE[0] - 82 : HOLE[1] + 2;
  const items = [
    { i: 1, w: SLOTS[1].w, x: 190 },
    { i: 0, w: SLOTS[0].w, x: 350 },
    { i: 2, w: SLOTS[2].w, x: HOLE[1] + GAP },
    { i: MY_SLOT, w: SLOTS[MY_SLOT].w, x: his, fixed: true },
  ];
  for (let pass = 0; pass < 60; pass++) {
    items.sort((a, b) => a.x - b.x);
    for (let k = 0; k + 1 < items.length; k++) {
      const a = items[k];
      const b = items[k + 1];
      const o = a.x + a.w + GAP - b.x;
      if (o <= 0) continue;
      if (a.fixed) b.x += o;
      else if (b.fixed) a.x -= o;
      else {
        a.x -= o / 2;
        b.x += o / 2;
      }
    }
    const mine = items.find((it) => it.fixed);
    const clear = (x, w) => x >= 0 && x + w <= 960 && (x + w + GAP <= mine.x || x >= mine.x + mine.w + GAP);
    for (const it of items) {
      if (it.fixed) continue;
      it.x = Math.max(0, Math.min(960 - it.w, it.x));
      if (it.x + it.w > HOLE[0] && it.x < HOLE[1]) {
        // Out of the plate's hole, to whichever side has room beside your slab.
        const sides = [HOLE[0] - it.w - 1, HOLE[1] + 1].filter((x) => clear(x, it.w)).sort((a, b) => Math.abs(a - it.x) - Math.abs(b - it.x));
        it.x = sides[0] ?? (it.x + it.w / 2 < PP ? HOLE[0] - it.w - 1 : HOLE[1] + 1);
      }
    }
  }
  return items.map((it) => ({ ...it, x: Math.round(it.x) }));
}
// What's left of the floor's top between the slabs: loose pieces that fall. The plate's own piece carries it and your trap.
function rubble(items) {
  const cover = [...items.map((it) => [it.x, it.x + it.w]), HOLE].sort((a, b) => a[0] - b[0]);
  const out = [];
  let x = 0;
  const add = (a, b) => {
    for (let s = a; s < b - 6; ) {
      const w = Math.min(b - s, 60 + ((s * 7) % 50));
      if (w >= 8) out.push({ x: s, w: Math.round(w) });
      s += w;
    }
  };
  for (const [a, b] of cover) {
    if (a > x + 1) add(x + 1, a - 1);
    x = Math.max(x, b);
  }
  if (x < 959) add(x + 1, 960);
  out.push({ x: Math.round(HOLE[0]), w: Math.round(HOLE[1] - HOLE[0]), plate: true });
  return out.map((b, n) => ({ ...b, n, t0: T.BREAK + 20 + ((n * 97) % 260), vx: (((n * 53) % 9) - 4) * 0.012, spin: (((n * 37) % 11) - 5) * 0.0011 }));
}
// The rock under the floor, in leaning blocks, each dropping on its own clock.
function chunks(items) {
  const xs = [...new Set([0, 960, ...items.flatMap((it) => [it.x, it.x + it.w]), HOLE[0], HOLE[1]])].sort((a, b) => a - b);
  const r = seeded(4040);
  const out = [];
  for (let k = 0; k + 1 < xs.length; k++) {
    const a = xs[k];
    const b = xs[k + 1];
    if (b - a < 4) continue;
    const cuts = [FY + 26, FY + 90 + r() * 70, FY + 200 + r() * 80, ROCK_FOOT + 4];
    for (let j = 0; j + 1 < cuts.length; j++) {
      const top = cuts[j];
      const bot = cuts[j + 1];
      const lean = (r() - 0.5) * 14;
      const pts = [[a - 1, top + (r() - 0.5) * 8], [mix(a, b, 0.5), top + (r() - 0.5) * 10], [b + 1, top + (r() - 0.5) * 8], [b + 1 + lean * 0.3, mix(top, bot, 0.5)], [b + 1 + lean, bot], [mix(a, b, 0.5), bot + (r() - 0.5) * 12], [a - 1 + lean, bot], [a - 1, mix(top, bot, 0.5)]];
      out.push({ pts, cx: (a + b) / 2, cy: (top + bot) / 2, t0: T.BREAK + 10 + j * 70 + r() * 220, vx: (r() - 0.5) * 0.05, spin: (r() - 0.5) * 0.0016 });
    }
  }
  return out;
}
const G = 0.0011;
const fallY = (s, t0) => (s > t0 ? 0.5 * G * (s - t0) ** 2 : 0);

// The roof's low rock that comes down with the gate.
const ROOF_BITS = (() => {
  const r = seeded(777);
  return Array.from({ length: 34 }, (_, n) => {
    const x = 11460 + r() * 740;
    const w = n % 5 === 0 ? 12 + r() * 10 : 3 + r() * 7;
    // Each its own outline: 7 points round, pulled in and out.
    const pts = Array.from({ length: 7 }, (_, k) => {
      const a = (k / 7) * TAU + r() * 0.5;
      const rr = w * (0.62 + r() * 0.5);
      return [Math.cos(a) * rr, Math.sin(a) * rr * 0.8];
    });
    return { x, y: ceilAt(x) + 10 + r() * 34, w, pts, moss: r() < 0.3, t0: T.ROOF + r() * 320, spin: (r() - 0.5) * 0.007, vx: (r() - 0.5) * 0.05, n };
  });
})();
// His boulder: his own stone (moss.js's colours), plates and cracks, his moss crown with its red mushroom on top, inked like a fighter.
const BROCK = { lit: '#b3a088', mid: '#8d7a62', dark: '#5a4a36', crack: '#3a2e20' };
const BMOSS = [[63, 122, 46], [95, 154, 62], [142, 212, 94]];
const BPTS = (() => {
  const r = seeded(3434);
  return Array.from({ length: 16 }, (_, k) => {
    const a = (k / 16) * TAU;
    const rr = BR * (0.9 + r() * 0.18);
    return [Math.cos(a) * rr, Math.sin(a) * rr * 0.86];
  });
})();
const boulderSprite = () =>
  sprite('mossboulder', [-48, -48, 96, 96], (g) => {
    const r = seeded(3535);
    const path = () => {
      g.beginPath();
      BPTS.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    path();
    const f = g.createLinearGradient(-BR, -BR, BR, BR);
    f.addColorStop(0, BROCK.lit);
    f.addColorStop(0.45, BROCK.mid);
    f.addColorStop(1, BROCK.dark);
    g.fillStyle = f;
    g.fill();
    g.save();
    path();
    g.clip();
    // Plates: big flat planes, a lit one and a shaded one each.
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU + r() * 0.5;
      const cx = Math.cos(a) * BR * 0.55;
      const cy = Math.sin(a) * BR * 0.5;
      const s = 9 + r() * 7;
      const pts = Array.from({ length: 5 }, (_, n) => {
        const b = (n / 5) * TAU + r() * 0.4;
        return [cx + Math.cos(b) * s, cy + Math.sin(b) * s * 0.8];
      });
      g.fillStyle = k % 2 ? 'rgba(255,236,200,.12)' : 'rgba(40,28,16,.2)';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(58,46,32,.45)';
      g.lineWidth = 0.8;
      g.stroke();
    }
    // Shade under, light off the lamps over the top.
    g.fillStyle = 'rgba(20,14,8,.35)';
    g.beginPath();
    g.ellipse(4, BR * 0.55, BR * 1.1, BR * 0.5, 0, 0, TAU);
    g.fill();
    g.restore();
    // The moss crown over the top and down one side.
    const top = BPTS.filter(([, y]) => y < -BR * 0.25).sort((a, b) => a[0] - b[0]).map(([x, y]) => [x, y + 3]);
    cushion(g, top, 77, BMOSS, 1.15, 0.3);
    // His red mushroom and a white one in it, so it's him.
    const cap = (x, y, s, col) => {
      g.fillStyle = '#e8dcc0';
      g.fillRect(x - s * 0.15, y - s * 0.7, s * 0.3, s * 0.7);
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y - s * 0.7, s * 0.6, s * 0.45, 0, PI, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,248,230,.8)';
      g.fillRect(x - s * 0.2, y - s * 1.0, s * 0.18, s * 0.12);
    };
    cap(-6, -BR * 0.78, 7, '#c8402e');
    cap(5, -BR * 0.8, 5, '#efe6d0');
    // The ink round it.
    path();
    g.strokeStyle = '#1a140e';
    g.lineWidth = 1.6;
    g.stroke();
  });
// Baked ahead on Area 9's road while you cross the last hall (client.js), one piece every third frame, so the trap's frame doesn't freeze
// (Adrian, Nov 26: the cut into the film lagged; it baked about a second's worth at once). The open hall at the road's sharpness (the
// film's first frames) and at the arena's (the fight's bake, made as the film starts), the slabs, his big slab and its ends, the drop's
// picture, his boulder. A change of quality starts the list again.
let warmQ = null;
let warmList = null;
let warmN = 0;
export function warmRise(quality, camp, now) {
  if (warmQ !== quality) {
    warmQ = quality;
    warmList = null;
  }
  if (!warmList) {
    const hq = hallQFor(quality);
    const L = [];
    const open = (fn) => () => {
      const was = hallOpen();
      openHall(true);
      try {
        fn();
      } finally {
        openHall(was);
      }
    };
    for (const at of [0, quality]) for (let x = 10900; x < 12600; x += 120) L.push(open(() => warmMoss({ l: x, t: -340, w: 130, h: 1000 }, camp, now, at)));
    for (let i = 0; i < SLOTS.length; i++) L.push(() => slotArt(i, hq));
    L.push(() => bitArt(60, BIG.w, hq));
    for (const b of BIG_BITS) L.push(() => bitArt(b.n, b.w, hq));
    L.push(() => drawAbyss(canvas(2, 2).getContext('2d')));
    L.push(() => boulderSprite());
    warmList = L;
  }
  if (!warmList.length || ++warmN % 3) return;
  warmList.shift()();
}
// Cracks through the boulder, from its middle out, opening before it bursts.
const BCRACKS = (() => {
  const r = seeded(3636);
  return Array.from({ length: 7 }, (_, k) => {
    const a = (k / 7) * TAU + r() * 0.6;
    const pts = [[(r() - 0.5) * 6, (r() - 0.5) * 6]];
    for (let n = 1; n <= 4; n++) pts.push([Math.cos(a + (r() - 0.5) * 0.5) * BR * (n / 4), Math.sin(a + (r() - 0.5) * 0.5) * BR * 0.86 * (n / 4)]);
    return pts;
  });
})();
// The shell (Dec 6): the boulder breaks along six jagged cracks into chunks that drop off him on their own clocks: the top ones as it
// opens, the sides on his first push, the ones under him on his second. Ones that land past the slab's end go on down into the dark.
const SHELL = (() => {
  const r = seeded(3838);
  const N = 6;
  const cuts = Array.from({ length: N }, (_, k) => (k / N) * TAU - PI / 2 - PI / N + (r() - 0.5) * 0.35);
  // Each crack from near the middle out past the rim, wandering.
  const cracks = cuts.map((a) =>
    Array.from({ length: 5 }, (_, j) => {
      const rr = mix(6, BR * 1.15, j / 4);
      const aa = a + (j > 0 && j < 4 ? (r() - 0.5) * 0.5 : 0);
      return [Math.cos(aa) * rr, Math.sin(aa) * rr * 0.86];
    }),
  );
  const n = [0, 0, 0];
  return cuts.map((a0, k) => {
    const a1 = k + 1 < N ? cuts[k + 1] : cuts[0] + TAU;
    const L0 = cracks[k];
    const L1 = cracks[(k + 1) % N];
    const rim = Array.from({ length: 5 }, (_, j) => {
      const aa = mix(a0, a1, (j + 1) / 6);
      return [Math.cos(aa) * BR * 1.15, Math.sin(aa) * BR];
    });
    const pts = [...L0, ...rim, ...[...L1].reverse()];
    // Its middle: the stone part of it (inside the rim).
    const mid = (a0 + a1) / 2;
    const c = [Math.cos(mid) * BR * 0.52, Math.sin(mid) * BR * 0.46];
    const sy = Math.sin(mid);
    const kind = sy < -0.4 ? 0 : sy > 0.4 ? 2 : 1;
    const at = [T.OPEN, T.H1 + 40, T.H2 + 60][kind] + n[kind]++ * 140;
    const side = Math.sign(Math.cos(mid) || (k % 2 ? 1 : -1));
    const dx = side * (kind === 2 ? 24 + r() * 10 : 14 + r() * 16) + (Math.cos(mid) < -0.5 ? -26 : 0);
    // Past the slab's end (it's 80 wide round him): it doesn't stop on the stone.
    const off = Math.abs(c[0] + dx) > 28;
    return { pts, cracks: [L0, L1], c, at, ms: 520 + r() * 200, dx, rot: side * (0.4 + r() * 0.7), off, hop: kind === 0 ? 6 : 2, shed: T.H3 + 60 + k * 50 };
  });
})();
// His crouch, 1 deep to 0 stood: three pushes, each a short drive up and a sag back under his own weight.
const HEAVES = [[T.H1, 0.64], [T.H2, 0.32], [T.H3, 0]];
function crouchOf(s) {
  let c = 1;
  for (const [at, to] of HEAVES) {
    if (s <= at) break;
    c = mix(c, to, easeOut(span(s, at, at + 420)));
  }
  for (const [at, to] of HEAVES) if (s > at + 300) c += (to > 0 ? 0.07 : 0.04) * Math.sin(PI * span(s, at + 300, at + 800));
  return clamp01(c);
}
// Stalactites snapping off the roof (fight x, when): two go down into the dark; the last breaks on the top slab once it's home.
const SPIKES = [
  { x: 290, at: T.BREAK + 200, h: 34, w: 7 },
  { x: 655, at: T.BREAK + 520, h: 44, w: 9 },
  { x: 488, at: T.FLY + 1300 - 430, h: 30, w: 7, hits: 9 },
];

// ---------- The film ----------
// you, boss: the room's player ids. card: the page's title card (not used: this one draws its own).
export function mossriseEntrance(stop, you, boss, card, met, name) {
  void met;
  void name;
  void card;
  const from = FROM ?? (DEV?.hx != null ? { x: DEV.hx, y: FY, f: 1 } : null);
  FROM = null;
  const hx = from ? from.x : 470;
  const hy = from ? from.y : FY;
  const hf = from?.f ?? 1;
  const items = layout(hx, hy);
  const bits = rubble(items);
  const bitsLeft = [...bits];
  const rocks = chunks(items);
  const r = seeded(9191);
  let start = null;
  let last = 0;
  let camLast = null;
  let trauma = 0;
  let barsOut = null;
  let holdAt = null;
  let holdFrom = 0;
  let held = 0;
  let lastS = null;
  let eye = null;
  let look = { color: '#2a7d3a', warm: false };
  let opened = false;
  let warmed = false;
  let goneNow = false;
  let camInit = false;
  let talkBy = null;
  let songNow = null;
  const done = new Set();
  const fired = new Set();
  const cues = new Set();
  const fx = [];
  const cam = follower();
  const once = (k, at, s, fn) => {
    cues.add(k);
    if (s >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const ft = (now) => (start === null ? 0 : holdAt !== null ? holdAt : now - start - held);
  const cardAge = (now) => (holdAt !== null ? now - holdFrom : done.has('card') ? CARD_MS : 0);
  const heave = (s) => (s < T.HEAVE ? (s > T.CRACK ? 1.4 * Math.sin((s - T.CRACK) / 37) * span(s, T.CRACK, T.HEAVE) : 0) : HEAVE * easeOut(span(s, T.HEAVE, T.HEAVE + 380)) + Math.sin((s - T.HEAVE) / 23) * 1.2 * (1 - span(s, T.HEAVE + 300, T.BREAK)));
  const broken = (s) => s >= T.BREAK;
  const hover = (s, k) => FY - HEAVE - 6 * easeOut(span(s, T.BREAK, T.BREAK + 700)) + 1.8 * Math.sin((s - T.BREAK) / 640 + k * 1.7) * span(s, T.BREAK + 400, T.BREAK + 1200);

  // ---------- The slabs ----------
  // Each its own clock: jolts after the break, a flip for some, then the swing home on its own curve.
  const rr = seeded(5150);
  const ents = [];
  for (const it of items) ents.push({ i: it.i, w: it.w, x0: it.x, floor: true });
  for (const i of DEEPS) {
    const big = i === HIS_SLOT;
    const to = SLOTS[i];
    ents.push({ i, big, w: big ? BIG.w : to.w, x0: (big ? BIG.x : to.x) + (rr() - 0.5) * 120, y0: to.y + 30 + rr() * 60, z0: 140 + rr() * 140, riseAt: T.BREAK + 60 + rr() * 300 });
  }
  for (const e of ents) {
    const mine = e.i === MY_SLOT;
    e.tx = e.big ? BIG.x : SLOTS[e.i].x;
    e.ty = SLOTS[e.i].y;
    e.flyAt = mine ? T.FLY + 120 : e.i === 9 ? T.FLY : T.FLY + rr() * 350;
    e.flyMs = mine ? 1500 : e.i === 9 ? 1250 : 1250 + rr() * 450;
    e.arc = 20 + rr() * 40;
    e.tilt = (rr() - 0.5) * (mine ? 0.05 : 0.12);
    e.kicks = Array.from({ length: 3 }, () => [T.BREAK + rr() * 900, (mine ? 3 : 5) + rr() * (mine ? 3 : 9), (rr() - 0.5) * (mine ? 0.03 : 0.09)]);
    e.flip = FLIPS.includes(e.i) ? { at: T.BREAK + 250 + rr() * 350, n: e.i === 4 ? 2 : 1 } : null;
  }
  const mineE = ents.find((e) => e.i === MY_SLOT);
  // Knocks that dip a slab and let it spring back: the spike on the top one, the boulder on his.
  // Dec 6: and his weight on each push up out of the shell.
  const DIPS = [{ i: 9, at: SPIKES[2].at + Math.sqrt((2 * (SLOTS[9].y - 8 - (-40))) / G), A: 5 }, { i: HIS_SLOT, at: T.IMPACT, A: 10 }, { i: HIS_SLOT, at: T.OPEN, A: 3 }, ...HEAVES.map(([at], k) => ({ i: HIS_SLOT, at: at + 120, A: 4 + k * 2 }))];
  const dipOf = (e, s) => DIPS.reduce((y, d) => (d.i === e.i && s > d.at ? y + d.A * Math.exp(-(s - d.at) / 220) * Math.sin((s - d.at) / 55) : y), 0);
  const settle = (s, at) => (s > at ? -3 * Math.exp(-(s - at) / 160) * Math.sin((s - at) / 60) : 0);
  function loose(e, s) {
    let y;
    let z = 0;
    let a = 1;
    let rot = 0;
    if (e.floor) y = hover(s, e.i);
    else {
      const u = span(s, e.riseAt, e.riseAt + 650);
      if (u <= 0) return null;
      y = mix(e.y0 + 380, e.y0, easeOut(u)) + 2.2 * Math.sin((s - e.riseAt) / 520 + e.i);
      z = e.z0;
      a = span(u, 0, 0.3);
      rot = (1 - easeOut(u)) * e.tilt * 3;
    }
    for (const [tk, A, ra] of e.kicks) {
      if (s <= tk) continue;
      const d = s - tk;
      y -= A * Math.exp(-d / 160) * Math.sin(d / 45);
      rot += ra * Math.exp(-d / 220) * Math.sin(d / 60);
    }
    const x = e.x0 + 6 * Math.sin((s - T.BREAK) / 700 + e.i * 2.1) * span(s, T.BREAK, T.BREAK + 600);
    return { x, y, z, a, rot };
  }
  function slabPos(e, s) {
    if (s < T.BREAK) return null;
    const L = loose(e, s);
    if (!L) return null;
    const u = span(s, e.flyAt, e.flyAt + e.flyMs);
    if (u <= 0) return L;
    // Up (or down) to its row first, then across, so slabs pass over and under each other, never through.
    return {
      // Yours carries you, so it travels smooth, no overshoot across.
      x: mix(L.x, e.tx, (e.i === MY_SLOT ? ease : backOut)(span(u, 0.22, 1))),
      y: mix(L.y, e.ty, backOut(span(u, 0, 0.62))) - e.arc * 0.5 * Math.sin(PI * u) + settle(s, e.flyAt + e.flyMs) + dipOf(e, s),
      z: L.z * (1 - ease(u)),
      a: L.a,
      rot: L.rot * (1 - u) + e.tilt * Math.sin(PI * u),
    };
  }
  const flipAng = (e, s) => (e.flip ? TAU * e.flip.n * ease(span(s, e.flip.at, e.flip.at + 620 * e.flip.n)) : 0);
  // What to draw: { art, x, y, z, a, rot, flip, w }; his big slab is three once the boulder lands.
  const slabsAt = (s) => {
    const out = [];
    if (s < T.BREAK) return out;
    for (const e of ents) {
      const p = slabPos(e, s);
      if (!p) continue;
      if (e.big && s >= T.IMPACT) {
        const mid = SLOTS[HIS_SLOT];
        out.push({ ...p, i: HIS_SLOT, art: slotArt(HIS_SLOT, hallQ()), x: mid.x, w: mid.w, flip: 0 });
        for (const b of BIG_BITS) {
          const ds = Math.max(0, s - T.IMPACT - b.d);
          const dy = 0.5 * G * ds * ds;
          if (dy > 700) continue;
          out.push({ i: -1, art: bitArt(b.n, b.w, hallQ()), x: b.x + b.vx * ds, y: p.y + dy, z: 0, a: 1 - clamp01((p.y + dy - 470) / 180), rot: b.spin * ds, flip: 0, w: b.w });
        }
        continue;
      }
      out.push({ ...p, i: e.i, art: e.big ? bitArt(60, BIG.w, hallQ()) : slotArt(e.i, hallQ()), w: e.w, flip: flipAng(e, s) });
    }
    return out;
  };
  // A slab drawn; a flipping one turned over about its long axis (its belly up halfway round).
  function drawSlab(g, vx, p, o = {}) {
    const c = Math.cos(p.flip || 0);
    if (c > 0.999) return drawPlate(g, vx, p.art, p.x, p.y, { rot: p.rot, alpha: p.a, ...o });
    const cy = p.y + 16;
    g.save();
    g.translate(0, cy);
    g.scale(1, (c < 0 ? -1 : 1) * Math.max(0.06, Math.abs(c)));
    g.translate(0, -cy);
    drawPlate(g, vx, p.art, p.x, p.y, { rot: p.rot, alpha: p.a, noHalo: true, ...o });
    g.restore();
  }

  // ---------- You ----------
  const kitOf = () => ({ ...KIT, slung: true });
  const yo = (x, y, f, P, more = {}) => ({ x, y, f, P, st: kitOf(), ...more });
  const br = (clock) => Math.sin(clock / 800) * 0.5;
  function youAt(s, clock) {
    const b = br(clock);
    if (s < T.HEAVE) {
      // A look up at the bats, then braced as the floor shakes.
      const up = s > T.BATS ? Math.sin(span(s, T.BATS, T.HEAVE) * PI) * 0.14 : 0;
      const brace = span(s, T.QUAKE, T.QUAKE + 300) * 0.45;
      return yo(hx, hy, hf, { ...mixPose(stand(b), ST('crouch', 1), ease(brace)), face: s > T.SNAP ? 'focus' : 'cold', tilt: -up });
    }
    const lift = Math.abs(hy - FY) < 2 ? heave(s) : 0;
    if (s < T.JUMP) return yo(hx, hy - lift, hf, { ...mixPose(stand(b), ST('crouch', 1), 0.45 + 0.4 * ease(span(s, T.HEAVE, T.HEAVE + 260))), face: 'focus' });
    if (s < T.LAND) {
      const u = span(s, T.JUMP, T.LAND);
      const to = slabPos(mineE, s);
      const lx = to.x + mineE.w / 2;
      const x = mix(hx, lx, ease(u));
      const y = mix(hy - lift, to.y, u) - 40 * Math.sin(PI * u);
      return yo(x, y, Math.sign(lx - hx) || hf, { ...airPose(0.3 + 0.6 * u, 0.4 * Math.sin(PI * u)), face: 'focus' });
    }
    const p = slabPos(mineE, s);
    const x = p.x + mineE.w / 2;
    // Down on landing; low and steady while it swings you home; stood, facing him, once it's still.
    const flying = span(s, mineE.flyAt - 200, mineE.flyAt + 200) * (1 - span(s, mineE.flyAt + mineE.flyMs - 200, mineE.flyAt + mineE.flyMs + 500));
    const crouch = Math.max(1 - span(s, T.LAND, T.LAND + 500), 0.5 * (1 - span(s, T.LAND + 300, T.LAND + 600)), flying * 0.7);
    const P = mixPose(stand(b), ST('crouch', 1), ease(crouch));
    // Dec 6: arms out for balance while the slab swings him, near one forward, far one back.
    const bal = ease(flying);
    P.arms = P.arms.map((a, i) => [mix(a[0], i ? -0.55 : 0.75, bal), a[1]]);
    // His stand shakes the slabs: the back foot slides a step wider and stays there, weight on it.
    const set = ease(span(s, T.H3 + 80, T.H3 + 420));
    P.feet = P.feet.map((f, i) => ({ ...f, x: f.x + (i ? -5 : 2) * set }));
    P.lean -= 0.03 * set;
    return yo(x, p.y, 1, { ...P, face: s > T.DROP ? 'cold' : 'focus', tilt: p.rot * 0.5 - 0.06 * ease(span(s, T.LOOKUP, T.LOOKUP + 500)) * (1 - ease(span(s, T.LOOKDN, T.LOOKDN + 600))) }, { rot: p.rot });
  }
  // ---------- Him ----------
  // Dec 6: crouched in the shell once it opens, up in three heaves, a look at the roof he came through, then down at you. Drawn live
  // (pose by pose) until the wide; the fight's own sprite after, so the hand-off is the same body.
  const bigE = ents.find((e) => e.big);
  const slabDy = (s) => {
    const p = slabPos(bigE, s);
    return p ? p.y - HIM[1] : 0;
  };
  function himAt(s, clock = 0) {
    if (s < T.OPEN) return null;
    const y = HIM[1] + slabDy(s);
    if (s >= T.WIDE) return { x: HIM[0], y, f: -1 };
    const c = crouchOf(s);
    const up = 1 - c;
    // Breathing once he's up: slow and deep.
    const br = Math.sin(clock / 950) * 0.9 * span(s, T.H3 + 300, T.H3 + 900);
    const P = mixPose(stand(br), ST('crouch', 0), c);
    // Low, the near hand down on the stone; up, both hang a little out from him, heavy.
    P.arms = [[mix(0.2, 0.55, c), mix(0.86, 1, c)], [mix(-0.12, 0.3, c), 0.86]];
    P.lean = mix(0.05, 0.5, c);
    let tilt = mix(0, 0.42, c);
    tilt = mix(tilt, -0.6, ease(span(s, T.LOOKUP, T.LOOKUP + 650)));
    // Down at you, a little past and back: his neck settling.
    tilt = mix(tilt, 0.1, ease(span(s, T.LOOKDN, T.LOOKDN + 600))) + 0.05 * Math.sin(PI * span(s, T.LOOKDN + 450, T.LOOKDN + 800));
    return { x: HIM[0], y, f: -1, up, P: { ...P, face: s > T.LOOKDN ? 'cold' : 'focus', tilt } };
  }
  // The boulder: falling, landing (squashed a moment), lying still, rocking once and cracking; the shell takes over when it opens.
  function boulderAt(s) {
    if (s < T.DROP || s >= T.OPEN) return null;
    if (s < T.IMPACT) {
      const d = s - T.DROP;
      // Turning as it falls, crown up by the time it lands.
      return { x: HIM[0], y: B_Y0 + 0.5 * BG * d * d, rot: -0.9 * (1 - d / B_FALL), sq: 1, crack: 0 };
    }
    const d = s - T.IMPACT;
    const stir = span(s, T.STIR, T.OPEN);
    // One heavy rock toward you and back, then a shiver as the cracks run.
    const rock = 0.07 * Math.sin(PI * span(s, T.STIR, T.STIR + 700)) * -1;
    const shiver = span(s, T.STIR + 600, T.OPEN);
    return { x: HIM[0] + Math.sin(s / 17) * 1.2 * shiver, y: B_REST + slabDy(s), rot: rock + Math.sin(s / 23) * 0.015 * shiver, sq: 1 - 0.14 * Math.exp(-d / 90) - 0.03 * Math.sin(PI * span(s, T.STIR, T.STIR + 700)), crack: ease(stir) };
  }
  // A shell chunk: where its middle is, its turn, how faded; null once it's gone. It tips off him and drops, stopping on the slab (a hand
  // up, its middle) unless it's past the end; his stand shakes the rest off the ends.
  function plateAt(p, s) {
    if (s < p.at) return { x: HIM[0] + p.c[0], y: B_REST + p.c[1] + slabDy(s), rot: 0, a: 1 };
    const u = span(s, p.at, p.at + p.ms);
    let x = HIM[0] + p.c[0] + p.dx * easeOut(u);
    let y = B_REST + p.c[1] + fallY(s, p.at) - p.hop * Math.sin(PI * Math.min(1, u * 2));
    let rot = p.rot * easeOut(u);
    const rest = HIM[1] - 7 + slabDy(s);
    if (!p.off) {
      if (s > p.shed) {
        const d = s - p.shed;
        x += Math.sign(p.dx) * Math.min(70, 0.08 * d);
        rot += Math.sign(p.dx) * 0.004 * d;
        y = Math.min(y, rest) + fallY(s, p.shed + 420);
      } else y = Math.min(y, rest);
    }
    const sunk = y - rest;
    if (sunk > 600) return null;
    return { x, y, rot, a: 1 - clamp01((sunk - 250) / 300) };
  }
  function drawShell(g, s) {
    if (s < T.OPEN) return;
    const spr = boulderSprite();
    const path = (pts) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    };
    for (const p of SHELL) {
      const q = plateAt(p, s);
      if (!q) continue;
      g.save();
      g.globalAlpha = q.a;
      g.translate(q.x, q.y);
      g.rotate(q.rot);
      g.translate(-p.c[0], -p.c[1]);
      g.save();
      path(p.pts);
      g.closePath();
      g.clip();
      // And inside the stone, so the cracks stop at its edge.
      path(BPTS);
      g.closePath();
      g.clip();
      stamp(g, spr);
      // The broken edges: a dark band of raw stone inside each crack, the ink on it, a pale lip.
      g.lineJoin = 'round';
      g.lineCap = 'round';
      for (const L of p.cracks) {
        path(L);
        g.strokeStyle = 'rgba(58,44,30,.55)';
        g.lineWidth = 5;
        g.stroke();
        g.strokeStyle = '#1a140e';
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.restore();
      g.restore();
    }
    g.globalAlpha = 1;
  }
  // ---------- The camera ----------
  const home = () => ({ x: eyeView.l + eyeView.w / 2, y: eyeView.t + eyeView.h / 2, z: 1, roll: 0 });
  let eyeView = { l: -80, t: 0, w: 1120, h: 540 };
  const startCam = from?.cam ?? { x: hx + 60, y: FY - 140, z: PHONE ? 1.25 : 1.2 };
  function shot(s) {
    const y = youAt(s, 0);
    if (s < T.QUAKE) return [{ x: mix(hx, PP, 0.5), y: FY - 70, z: 1.7 }, 450];
    if (s < T.BREAK) return [{ x: 470, y: 290, z: 1.12 }, 700];
    if (s < T.LAND + 300) return [{ x: mix(470, y.x, 0.4), y: mix(300, y.y - 60, 0.5), z: 1.3 }, 600];
    if (s < T.SET) return [{ x: 480, y: 272, z: 1.04 }, 1200];
    if (s < T.DROP + 300) return [{ x: HIM[0] - 90, y: 205, z: 1.45 }, 900];
    // Dec 6: held on the still boulder; a slow push in, low, while it stirs and he heaves; up with him; up with his look to the roof;
    // down onto his face as he looks at you.
    if (s < T.STIR) return [{ x: HIM[0] - 70, y: HIM[1] - 48, z: 1.7 }, 800];
    if (s < T.H3) return [{ x: HIM[0] - 50, y: HIM[1] - 40, z: mix(1.8, 2.15, span(s, T.STIR, T.H3)) }, 1100];
    if (s < T.LOOKUP + 200) return [{ x: HIM[0] - 40, y: HIM[1] - 64, z: 2.2 }, 900];
    if (s < T.LOOKDN) return [{ x: HIM[0] - 34, y: HIM[1] - 92, z: 2.1 }, 1300];
    if (s < T.WIDE) return [{ x: HIM[0] - 26, y: HIM[1] - 58, z: mix(2.3, 2.6, span(s, T.LOOKDN, T.CARD)) }, 900];
    // The face-off: a fixed shot on whoever speaks, a slow glide between (client.js tells who, `speaking`).
    if (s >= T.END && talkBy === 'you') return [{ x: y.x + 70, y: y.y - 52, z: 1.75 }, 1500];
    if (s >= T.END && talkBy === 'him') return [{ x: HIM[0] - 70, y: HIM[1] - 56, z: 1.75 }, 1500];
    return [home(), 1500];
  }

  // ---------- Effects ----------
  const burst = (x, y, n, cols, v, up, life, size = 2.4, kind = 'bit') => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = v * (0.3 + Math.random() * 0.7);
      fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - up * (0.5 + Math.random() * 0.5), life: life * (0.6 + Math.random() * 0.4), max: life, s: size * (0.6 + Math.random() * 0.8), c: cols[i % cols.length], kind, spin: Math.random() * 6 });
    }
  };
  const STONE = ['#4c4e48', '#76786a', '#9a9480', '#2e302c'];
  const HIS = [BROCK.lit, BROCK.mid, BROCK.dark];
  const MOSSY = CAVE_MOSS.map((c) => `rgb(${c.join(',')})`);
  const GREENS = BMOSS.map((c) => `rgb(${c.join(',')})`);
  const DUST = ['#8a8670', '#6e6c5a', '#a8a28a'];
  const dust = (x, y, n, sz = 26, up = 0.4) => burst(x, y, n, DUST, 1, up, 90, sz, 'dust');
  // Cracks: from the plate out along where the floor will part, and a web of others, all inside half a second.
  const CRACKS = (() => {
    const lines = [...new Set([...items.flatMap((it) => [it.x, it.x + it.w]), ...Array.from({ length: 6 }, () => 40 + r() * 880)])].filter((x) => x > 4 && x < 956);
    return lines.map((x) => ({ x, d: Math.abs(x - PP), j: Array.from({ length: 13 }, () => (r() - 0.5) * 9), br: r() < 0.7 ? (r() - 0.5) * 34 : 0 }));
  })();
  const crackT = (c) => T.CRACK + c.d * 0.45;
  // Bats off the roof: where each hangs, which way it goes, how near the camera it comes.
  const BATS = (() => {
    const q = seeded(4141);
    return Array.from({ length: 34 }, (_, i) => {
      const x = 120 + q() * 760;
      return { x, y: ceilAt(x + DX) + 8, d: q() * 260, vx: (x < 480 ? -1 : 1) * (0.12 + q() * 0.22) + (q() - 0.5) * 0.1, up: 0.07 + q() * 0.08, ph: q() * TAU, near: i % 6 === 0 ? 0.9 + q() * 0.8 : 0, i };
    });
  })();
  function drawBats(g, s, now) {
    if (s < T.BATS || s > T.BATS + 3600) return;
    for (const b of BATS) {
      const t = s - T.BATS - b.d;
      if (t < 0) continue;
      const x = b.x + b.vx * t + 16 * Math.sin(t / 150 + b.ph);
      const y = b.y + 46 * Math.sin(Math.min(1, t / 380) * PI) - Math.max(0, t - 220) * b.up;
      const sc = 1 + b.near * span(t, 0, 1400);
      if (eye && (x < eye.l - 60 || x > eye.l + eye.w + 60 || y < eye.t - 60 || y > eye.t + eye.h + 60)) continue;
      g.save();
      g.translate(x, y);
      g.scale(sc * Math.sign(b.vx || 1), sc);
      stamp(g, birdSprite('bat', flap(now, b.i, 45)));
      g.restore();
    }
  }
  function drawSpikes(g, s) {
    for (const k of SPIKES) {
      if (s < k.at) continue;
      const top = -40 + fallY(s, k.at);
      const stopAt = k.hits ? SLOTS[k.hits].y - 8 : 760;
      if (top > stopAt) continue;
      const pts = [[k.x - k.w, top], [k.x - k.w * 0.5, top + k.h * 0.4], [k.x - 1, top + k.h], [k.x + k.w * 0.4, top + k.h * 0.5], [k.x + k.w, top]];
      g.fillStyle = `rgb(${RC.dark.join(',')})`;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
      g.fillStyle = `rgba(${RC.lit.join(',')},.7)`;
      g.beginPath();
      g.moveTo(k.x, top);
      g.lineTo(k.x - 1, top + k.h);
      g.lineTo(k.x + k.w * 0.4, top + k.h * 0.5);
      g.lineTo(k.x + k.w, top);
      g.fill();
    }
  }
  function drawBoulder(g, s) {
    const b = boulderAt(s);
    if (!b) return;
    g.save();
    g.translate(b.x, b.y + BR * 0.86 * (1 - b.sq));
    g.rotate(b.rot);
    g.scale(1 + (1 - b.sq) * 0.6, b.sq);
    stamp(g, boulderSprite());
    if (b.crack > 0) {
      g.lineCap = 'round';
      for (const c of BCRACKS) {
        const n = Math.max(2, Math.ceil(b.crack * c.length));
        const path = (dx, dy) => {
          g.beginPath();
          c.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
        };
        g.strokeStyle = '#140e08';
        g.lineWidth = 1.2 + b.crack * 1.8;
        path(0, 0);
        g.stroke();
        g.strokeStyle = 'rgba(232,214,176,.35)';
        g.lineWidth = 0.7;
        path(0.9, 0.5);
        g.stroke();
      }
    }
    g.restore();
  }
  // ---------- The card ----------
  const at0 = LIST.findIndex((l) => l[2] === BOURBON);
  const TAG = at0 >= 0 ? `No. ${listNo(at0)}  ·  PARCADEMY` : 'PARCADEMY';
  let sil = null;
  function silhouette(clock) {
    if (sil) return sil;
    const S = 7;
    const w = 110;
    const h = 130;
    const ox = 55;
    const oy = 118;
    const c = canvas(w * S, h * S);
    const cg = c.getContext('2d');
    cg.setTransform(S, 0, 0, S, ox * S, oy * S);
    cg.scale(-1, 1);
    mossBody(cg, { t: clock, pose: stand(), walkD: null, aim: null }, 0, 0, false, look, null, null, null);
    const tint = (col) => {
      const k = canvas(c.width, c.height);
      const kg = k.getContext('2d');
      kg.drawImage(c, 0, 0);
      kg.globalCompositeOperation = 'source-in';
      kg.fillStyle = col;
      kg.fillRect(0, 0, k.width, k.height);
      return k;
    };
    sil = { black: tint('#07070a'), gold: tint('#f0c16a'), w, h, ox, oy };
    return sil;
  }
  function drawCard(g, view, age, clock, at) {
    const a = ease(span(age, 0, 260)) * (1 - ease(span(age, CARD_MS - 450, CARD_MS - 40)));
    if (a <= 0) return;
    g.fillStyle = `rgba(5,7,6,${(0.9 * a).toFixed(3)})`;
    g.fillRect(view.l, view.t, view.w, view.h);
    const [kx, ky] = at(HIM[0], HIM[1]);
    const push = (at(1, 0)[0] - at(0, 0)[0]) * (1 + 0.05 * span(age, 0, CARD_MS));
    g.save();
    g.translate(kx, ky);
    g.scale(push, push);
    // The lamp on the pillar behind him.
    glow(g, '255,190,110', 30, -60, 130, 0.5 * a, 110);
    glow(g, '255,220,150', 22, -50, 64, 0.65 * a, 60);
    light(g, '255,244,214', 18, -46, 20, 0.5 * a);
    const sh = silhouette(clock);
    g.globalAlpha = a;
    for (const [dx, dy] of [[1.1, -0.2], [0.8, -0.8], [0.2, -1.1]]) g.drawImage(sh.gold, -sh.ox + dx, -sh.oy + dy, sh.w, sh.h);
    g.drawImage(sh.black, -sh.ox, -sh.oy, sh.w, sh.h);
    g.restore();
    const L = view.l + view.w * 0.1;
    const Y = view.t + view.h * 0.5;
    const fs = view.h * 0.18;
    const st = ease(span(age, 120, 300));
    g.textBaseline = 'alphabetic';
    g.font = `800 ${fs.toFixed(1)}px Sora, sans-serif`;
    const kw = g.measureText('BOURBON').width;
    g.save();
    g.globalAlpha = a * st;
    g.translate(L, Y);
    g.scale(1 + 0.25 * (1 - st), 1 + 0.25 * (1 - st));
    g.fillStyle = '#f1e6cc';
    g.fillText('BOURBON', 0, 0);
    g.restore();
    g.globalAlpha = a;
    g.fillStyle = '#d6b25e';
    g.fillRect(L, Y + fs * 0.16, kw * ease(span(age, 260, 600)), Math.max(0.6, fs * 0.022));
    g.globalAlpha = a * ease(span(age, 420, 760));
    g.font = `italic 600 ${(fs * 0.3).toFixed(1)}px Tourney, Sora, sans-serif`;
    g.fillText('THE TITAN', L, Y + fs * 0.52);
    g.font = `600 ${(fs * 0.11).toFixed(1)}px Sora, sans-serif`;
    g.fillStyle = 'rgba(239,229,207,.75)';
    g.fillText(TAG.split('').join(String.fromCharCode(8202)), L, Y + fs * 0.76);
    g.globalAlpha = 1;
  }
  // ---------- Drawing ----------
  const hall = pieceAt(11120, 420);
  const tunnel = pieceAt(12080, 420);
  const step = pieceAt(10960, 345);
  const ledge = pieceAt(10390, 270);
  // What Area 9's drawing leaves out while this plays: what this draws itself, and what's fallen.
  const hideAt = (s) => (k, a, b) => {
    if (k === 'piece') return a === 11120 || (a === 12080 && s >= T.TUNNEL) || ((a === 10960 || a === 10390) && s >= T.LEFT) || (broken(s) && b > 11000 && a < 12700);
    if (k === 'plate') return a > 11600 || (a > 10500 && s >= T.LEFT);
    if (k === 'gate') return a > 11900 || (a > 10700 && s >= T.LEFT);
    if (k === 'post') return (a > 12100 && s >= T.TUNNEL) || (a > 10380 && a < 11100 && s >= T.LEFT);
    if (k === 'note') return a > 10380 && s >= T.LEFT;
    return false;
  };
  // A piece of Area 9 falling: turned about its middle, dropped.
  function fallPiece(g, vxR, p, s, t0, spin, post) {
    const dy = fallY(s, t0);
    if (dy > 900) return;
    const cx = (p.x0 + p.x1) / 2;
    g.save();
    g.translate(cx, p.y + 40 + dy);
    g.rotate(spin * Math.max(0, s - t0));
    g.translate(-cx, -p.y - 40);
    drawPieceAt(g, vxR, p, 0, true);
    if (post) onPlane(g, vxR, DZ - 5, () => stamp(g, postSprite(), post[0] - 12, post[1] + 1));
    g.restore();
  }
  // The last gate in its rock: the rock comes down in two, the gate with its floor.
  function drawGate(g, vxR, s, lift) {
    const A = gateArt(GATES.length - 1);
    const q = A.at;
    const gdy = broken(s) ? fallY(s, T.BREAK + 120) : -lift;
    const grot = broken(s) ? 0.0009 * Math.max(0, s - T.BREAK - 120) : 0;
    if (gdy > 900) return;
    for (const [y0, y1, t0, spin] of [[q.y - 160, q.y + 30, T.BREAK + 160, -0.0007], [q.y - 440, q.y - 160, T.ROOF + 40, 0.0005]]) {
      const dy = broken(s) ? fallY(s, t0) : 0;
      if (dy > 900) continue;
      onPlane(g, vxR, DZ - 2, () => {
        g.save();
        g.beginPath();
        g.rect(q.x - 200, y0 + dy, 440, y1 - y0);
        g.clip();
        g.translate(q.x, (y0 + y1) / 2 + dy);
        g.rotate(spin * Math.max(0, s - t0));
        g.translate(-q.x, -(y0 + y1) / 2);
        stamp(g, A.buttress);
        g.restore();
      });
    }
    g.save();
    g.translate(q.x, q.y + gdy);
    g.rotate(grot);
    g.translate(-q.x, -q.y);
    stamp(g, A.door, q.x, q.y);
    g.save();
    g.beginPath();
    g.rect(q.x - 60, q.y - 234, 150, 270);
    g.clip();
    stamp(g, A.frame, q.x, q.y);
    g.restore();
    stamp(g, A.panel, q.x, q.y);
    g.restore();
  }
  // The rock under the floor in its blocks, cut from the floor's own picture.
  function drawRocks(g, vxR, s) {
    const e = bakePiece(hall);
    onPlane(g, vxR, -DZ, () => {
      for (const c of rocks) {
        const dy = fallY(s, c.t0) - HEAVE;
        if (dy > 760) continue;
        const ds = Math.max(0, s - c.t0);
        g.save();
        g.translate(c.cx + DX + c.vx * ds, c.cy + dy);
        g.rotate(c.spin * ds);
        g.translate(-c.cx - DX, -c.cy);
        g.beginPath();
        c.pts.forEach(([x, y], i) => (i ? g.lineTo(x + DX, y) : g.moveTo(x + DX, y)));
        g.closePath();
        g.clip();
        g.drawImage(e.front, hall.x0 - 2, e.yt, hall.w + 4, e.foot + 2 - e.yt);
        // Its broken top edge, fresh and pale.
        g.strokeStyle = 'rgba(176,164,130,.35)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(c.pts[0][0] + DX, c.pts[0][1]);
        g.lineTo(c.pts[1][0] + DX, c.pts[1][1]);
        g.lineTo(c.pts[2][0] + DX, c.pts[2][1]);
        g.stroke();
        g.restore();
      }
    });
  }
  function drawRoofBits(g, s) {
    for (const b of ROOF_BITS) {
      if (s < b.t0) continue;
      const ds = s - b.t0;
      const y = b.y + fallY(s, b.t0);
      if (y > 760) continue;
      g.save();
      g.translate(b.x + b.vx * ds, y);
      g.rotate(b.spin * ds);
      // A broken stone: its dark body, a lit face toward the lamps, a seam across it, moss on a few.
      const P = b.pts;
      const poly = (pts, c) => {
        g.fillStyle = c;
        g.beginPath();
        pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
        g.closePath();
        g.fill();
      };
      poly(P, `rgb(${RC.dark.join(',')})`);
      poly([P[4], P[5], P[6], P[0], [P[0][0] * 0.2, P[0][1] * 0.2]], `rgb(${RC.mid.join(',')})`);
      poly([P[5], P[6], [P[6][0] * 0.3, P[6][1] * 0.3]], `rgba(${RC.lit.join(',')},.8)`);
      g.strokeStyle = `rgba(${RC.seam.join(',')},.7)`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(...P[1]);
      g.lineTo(P[3][0] * 0.4, P[3][1] * 0.4);
      g.stroke();
      if (b.moss) poly([P[5], P[6], P[0], [P[0][0] * 0.6, P[0][1] * 0.6 + 1], [P[5][0] * 0.6, P[5][1] * 0.6 + 1]], `rgb(${CAVE_MOSS[1].join(',')})`);
      g.restore();
    }
  }
  // The plate (your trap on it), sinking, then gone with its piece.
  function drawPlateAndTrap(g, s, dx, dy, rot) {
    const sink = 4 * ease(span(s, T.SINK, T.SINK + 500));
    g.save();
    g.translate(PP + dx, FY + dy);
    g.rotate(rot);
    stamp(g, plateArt(LAST.w, s > T.SINK + 200 ? 1 : 0), 0, sink * 0.5);
    g.translate(0, sink + 1);
    const snap = s > T.SNAP;
    // The jaws jump as they bite on nothing.
    if (snap && s < T.SNAP + 140) g.translate(0, -3 * Math.sin(span(s, T.SNAP, T.SNAP + 140) * PI));
    stamp(g, trapSprite(snap));
    g.restore();
  }
  // Cracks running across the floor's top and down its front.
  function drawCracks(g, s, lift) {
    if (s < T.CRACK || broken(s)) return;
    const vy = (z) => VY + (FY - lift - VY) * sOf(z);
    g.lineCap = 'round';
    for (const c of CRACKS) {
      const u = span(s, crackT(c), crackT(c) + 600);
      if (u <= 0) continue;
      // Back edge to front edge across the top in a zigzag, then down the shoulder and the earth in a smaller one.
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        if (t <= 0.62) {
          const z = mix(DZ, -DZ, t / 0.62);
          pts.push([eyeVx + (c.x + c.j[k] - eyeVx) * sOf(z), vy(z)]);
        } else pts.push([c.x + c.j[k] * 0.6 + ((k % 2) - 0.5) * 3, FY - lift + ((t - 0.62) / 0.38) * 30 + 3]);
      }
      const n = Math.max(2, Math.ceil(u * pts.length));
      const path = (dx, dy) => {
        g.beginPath();
        pts.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
      };
      // Wider as it opens: a dark gap, its lit lip on the far side.
      g.strokeStyle = 'rgba(10,8,6,.92)';
      g.lineWidth = 1.4 + 1.6 * span(s, crackT(c) + 300, T.BREAK);
      path(0, 0);
      g.stroke();
      g.strokeStyle = 'rgba(214,200,160,.3)';
      g.lineWidth = 0.7;
      path(1.4, 0.6);
      g.stroke();
      // A branch off it across the top.
      if (c.br && n > 4) {
        const [bx, by] = pts[2];
        g.strokeStyle = 'rgba(10,8,6,.8)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + c.br * 0.5 * u, by + 2);
        g.lineTo(bx + c.br * u, by + 5);
        g.stroke();
      }
    }
  }
  let eyeVx = 480;
  // The lamps gutter while the quake shakes them.
  // Dec 6: and they nearly go out as he stands (the hall shaking), coming back up on him.
  const flick = (s, now) =>
    (1 - 0.32 * span(s, T.QUAKE, T.QUAKE + 300) * (1 - span(s, T.FLY, T.SET)) * (0.5 + 0.5 * Math.sin(now / 37) * Math.sin(now / 53))) *
    (1 - 0.6 * ease(span(s, T.H3 - 200, T.H3 + 60)) * (1 - ease(span(s, T.H3 + 250, T.H3 + 1300))) * (0.8 + 0.2 * Math.sin(now / 29)));

  return {
    // The whole hall is this film's to draw (client.js skips the arena's picture).
    ownWorld: () => start !== null && !goneNow,
    tick(now) {
      if (start === null) {
        start = now - (DEV?.at ? filmOf(DEV.at) : 0);
        quiet = !!DEV?.at;
        setRig(true);
        // The bakes keep the sharpness play had (no rebake mid-move); the open hall's roof and walls baked now, while nothing moves.
        lockSharp(true);
        // The road's low roof until the gate's rock comes down (the arena's bake left it open).
        opened = false;
        openHall(false);
      } else quiet = false;
      if (!warmed && eye) {
        warmed = true;
        openHall(true);
        warmMoss({ l: eye.l + DX - 200, t: eye.t - 200, w: eye.w + 400, h: eye.h + 400 }, null, now);
        warmMoss({ l: 11000, t: -300, w: 1600, h: 900 }, null, now);
        openHall(opened);
        for (let i = 0; i < SLOTS.length; i++) slotArt(i, hallQ());
        bitArt(60, BIG.w, hallQ());
        for (const b of BIG_BITS) bitArt(b.n, b.w, hallQ());
        boulderSprite();
      }
      // The loose turf depends on where you stood, so it can't be baked ahead: one piece a frame, all done long before the break.
      if (warmed && bitsLeft.length) {
        const b = bitsLeft.shift();
        bitArt(b.n, b.w, hallQ());
      }
      if (DEV?.hold) {
        start = now - filmOf(DEV.at);
        held = 0;
      }
      const dt = Math.min(50, now - (last || now));
      last = now;
      let t = ft(now);
      let s = story(t);
      if (holdAt === null && !done.has('card') && s >= T.CARD) {
        holdAt = t;
        holdFrom = now;
        play('slam');
        play('whoosh');
        trauma = Math.min(1, trauma + 0.3);
      }
      if (holdAt !== null && !DEV?.card && now - holdFrom >= CARD_MS) {
        done.add('card');
        held = now - start - holdAt;
        holdAt = null;
      }
      t = ft(now);
      s = story(t);
      const ds = lastS === null ? 0 : Math.max(0, Math.min(50, s - lastS));
      lastS = s;
      trauma = Math.max(0, trauma - dt / 900);
      // The roof's low rock is gone from here on.
      if (s >= T.ROOF && !opened) {
        opened = true;
        openHall(true);
      }
      if (s < T.ROOF && opened) {
        opened = false;
        openHall(false);
      }
      // The quake under it all from the bats to the slabs going home, easing off as they settle.
      if (s > T.QUAKE && s < T.SET) trauma = Math.max(trauma, (0.22 + 0.28 * span(s, T.QUAKE, T.BREAK)) * (1 - 0.6 * span(s, T.FLY, T.SET)));
      if (s > T.STIR + 600 && s < T.OPEN) trauma = Math.max(trauma, 0.06 + 0.12 * span(s, T.STIR + 600, T.OPEN));
      // Sound.
      once('sink', T.SINK, s, () => (play('plate'), play('thunk')));
      once('snap', T.SNAP, s, () => (play('snap'), play('clank'), (trauma = Math.min(1, trauma + 0.3)), dust(PP, FY - 2, 6, 14, 0.2)));
      once('bats', T.BATS, s, () => play('flock'));
      once('bats2', T.BATS + 260, s, () => play('flock'));
      once('quake', T.QUAKE, s, () => (play('rumble'), play('drone')));
      CRACKS.forEach((c, i) => once(`crack${i}`, crackT(c), s, () => {
        if (i % 2 === 0) play(i % 4 ? 'crack' : 'crumble');
        dust(c.x, FY - 4, 3, 18, 0.6);
        burst(c.x, FY - 2, 5, STONE, 1.6, 2.2, 50, 2);
      }));
      once('heave', T.HEAVE, s, () => (play('heave'), play('stonerise'), (trauma = Math.min(1, trauma + 0.35))));
      once('break', T.BREAK, s, () => {
        play('cavein');
        play('slamboom');
        play('crack');
        trauma = 1;
        for (let x = 20; x < 960; x += 60) {
          dust(x, FY - 6, 2, 30, 0.5);
          burst(x, FY + 10, 4, STONE, 2.2, 1, 70, 2.6);
        }
      });
      once('slowin', SLOW[0], s, () => play('slowin'));
      once('jump', T.JUMP, s, () => play('hop'));
      once('slowout', SLOW[1], s, () => play('slowout'));
      once('land', T.LAND, s, () => {
        play('heavyland');
        trauma = Math.min(1, trauma + 0.3);
        const p = slabPos(mineE, T.LAND);
        dust(p.x + mineE.w / 2, p.y - 2, 4, 16, 0.3);
      });
      once('roof', T.ROOF, s, () => {
        play('roofboom');
        play('avalanche');
        trauma = Math.min(1, trauma + 0.5);
        for (let i = 0; i < 9; i++) dust(380 + i * 70, 60 + (i % 3) * 30, 2, 50, -0.2);
      });
      once('gate', T.BREAK + 160, s, () => play('gateslam'));
      once('tunnel', T.TUNNEL, s, () => play('crumble'));
      once('left', T.LEFT, s, () => (play('crumble'), play('boulder')));
      ents.forEach((e, k) => {
        if (!e.floor) once(`deep${k}`, e.riseAt, s, () => k % 2 && play('stonerise'));
        if (e.flip) once(`flip${k}`, e.flip.at, s, () => play('whoosh'));
        once(`lock${k}`, e.flyAt + e.flyMs, s, () => {
          if (k % 2 === 0 || e.i === MY_SLOT) play('thud');
          trauma = Math.min(1, trauma + 0.1);
          burst(e.tx + e.w / 2, e.ty + 26, 6, STONE, 1.4, 0.3, 60, 2);
        });
      });
      once('fly', T.FLY, s, () => (play('stonecall'), play('stonerise')));
      SPIKES.forEach((k, n) => once(`spike${n}`, k.at, s, () => (play('crack'), burst(k.x, -30, 4, STONE, 0.6, -0.2, 60, 1.8))));
      once('spikehit', DIPS[0].at, s, () => {
        play('crumble');
        trauma = Math.min(1, trauma + 0.2);
        burst(SPIKES[2].x, SLOTS[9].y - 6, 14, STONE, 2, 1.6, 60, 2.4);
        dust(SPIKES[2].x, SLOTS[9].y - 6, 3, 16, 0.4);
      });
      once('crumb', T.CRUMB, s, () => (play('crack'), play('crumble'), burst(HIM[0], ceilAt(HIM[0] + DX) + 14, 10, STONE, 0.6, -0.3, 120, 2)));
      once('drop', T.DROP, s, () => (play('whoosh'), burst(HIM[0], -30, 14, [...STONE, ...HIS], 1, -0.4, 120, 2.6), dust(HIM[0], -20, 4, 30, -0.1)));
      once('impact', T.IMPACT, s, () => {
        play('slamboom');
        play('boulder');
        play('cavein');
        play('bedrockhit');
        trauma = 1;
        dust(HIM[0], HIM[1] - 4, 8, 34, 0.5);
        burst(HIM[0], HIM[1] - 2, 18, [...STONE, ...MOSSY], 2.4, 1.8, 70, 2.8);
        for (const b of BIG_BITS) burst(b.x + b.w / 2, HIM[1] + 8, 8, STONE, 1.2, 0.4, 70, 2.4);
      });
      once('ends', T.IMPACT + 60, s, () => play('crumble'));
      // Dec 6: lying still, nothing but drips; then it rocks, the shell grinds and parts, and he comes up in three pushes.
      [500, 1150, 1720].forEach((d, n) => once(`drip${n}`, T.IMPACT + d, s, () => play('drip')));
      once('stir', T.STIR, s, () => (play('grind'), play('stonebreath'), dust(HIM[0], HIM[1] - 2, 3, 20, 0.2)));
      once('shiver', T.STIR + 600, s, () => (play('crack'), play('heave')));
      once('open', T.OPEN, s, () => {
        play('crumble');
        play('grind');
        play('joint');
        trauma = Math.min(1, trauma + 0.25);
        burst(HIM[0], B_REST - BR * 0.6, 12, [...HIS, ...GREENS], 1.2, 1.4, 70, 2.4);
        dust(HIM[0], B_REST, 4, 26, 0.3);
      });
      HEAVES.forEach(([at], k) => once(`heave${k}`, at, s, () => {
        play('heave');
        play('bedrockhit');
        if (k < 2) play('grind');
        else (play('stonecall'), play('crumble'), play('creak'));
        trauma = Math.min(1, trauma + 0.22 + k * 0.12);
        // Stones and moss off his shoulders, grit off his feet.
        burst(HIM[0], HIM[1] - 30 - k * 12, 8 + k * 4, [...HIS, ...GREENS], 1 + k * 0.4, 1.4, 70, 2.2);
        dust(HIM[0], HIM[1] - 2, 3 + k * 2, 22 + k * 6, 0.3);
      }));
      SHELL.forEach((p, k) => once(`plate${k}`, p.at + p.ms * 0.8, s, () => !p.off && k % 2 === 0 && play('thud')));
      once('breath', T.LOOKUP + 150, s, () => play('stonebreath'));
      once('neck', T.LOOKDN + 450, s, () => play('joint'));
      once('breath2', T.LOOKDN + 900, s, () => play('stonebreath'));
      // Music (docs/music.md "Area 10"): silence from the plate; the quake's song on the break's hit; cut on his landing; the flute as he
      // stirs; the rise on his stand, 0.8 under the talk. On FIGHT! the fight's "Bedrock" picks up on the same beat (campaign.js goSong).
      const want = s < T.BREAK ? 'none' : s < T.IMPACT ? 'bedrockquake' : s < T.STIR ? 'none' : s < T.H3 ? 'bedrockwake' : 'bedrockrise';
      if (want !== songNow) {
        setSong(want, 0, songNow === null ? 0 : want === 'none' ? 0.35 : want === 'bedrockwake' ? 1.2 : 0);
        songNow = want;
      }
      setSongLevel(want === 'bedrockrise' && s >= T.END - 600 ? 0.8 : 1, 0.7);
      // Grit off the roof in sheets through the quake; off the slabs while they move; off the roof over him before he drops.
      if (ds > 0 && s > T.QUAKE && s < T.FLY + 600) for (let n = 0; n < 2; n++) if (Math.random() < 0.7) {
        const x = 40 + Math.random() * 880;
        burst(x, ceilAt(x + DX) + 30, 1, STONE, 0.3, -0.2, 120, 1.6, 'grit');
      }
      if (ds > 0 && s > T.BREAK && s < T.SET && Math.random() < 0.7) {
        const sl = slabsAt(s).filter((p) => p.z < 40);
        const p = sl[Math.floor(Math.random() * sl.length)];
        if (p) burst(p.x + Math.random() * p.w, p.y + 30, 1, STONE, 0.3, -0.1, 90, 1.6, 'grit');
      }
      if (ds > 0 && s > T.CRUMB && (s < T.DROP || (s > T.IMPACT + 200 && s < T.LOOKDN + 400)) && Math.random() < (s < T.DROP ? 0.6 : 0.25)) burst(HIM[0] + (Math.random() - 0.5) * 60, ceilAt(HIM[0] + DX) + 20, 1, STONE, 0.2, -0.2, 120, 1.8, 'grit');
      // Bits on the story clock (the slow motion slows them too).
      const k = ds / 16.7;
      for (const b of fx) {
        if (b.kind === 'dust') {
          b.x += b.vx * k * 0.4;
          b.y += b.vy * k * 0.4;
          b.s += 0.4 * k;
        } else {
          b.vy += (b.kind === 'grit' ? 0.12 : 0.2) * k;
          b.x += b.vx * k;
          b.y += b.vy * k;
          b.spin += 0.1 * k;
        }
        b.life -= k;
      }
      for (let i = fx.length - 1; i >= 0; i--) if (fx[i].life <= 0 || fx[i].y > 900) fx.splice(i, 1);
      if (quiet && DEV?.at) {
        fx.length = 0;
      }
    },
    done: (now) => start !== null && holdAt === null && done.has('card') && ft(now) >= END_FILM,
    // Dec 6: the face-off is subtitles (client.js drawTalk), each line on a fixed shot of whoever says it.
    subs: true,
    speaking(by) {
      talkBy = by === 'you' ? 'you' : 'him';
    },
    skip(now) {
      start = now - END_FILM;
      held = 0;
      holdAt = null;
      done.add('card');
      lastS = null;
      quiet = true;
      for (const k of cues) fired.add(k);
      fx.length = 0;
      opened = true;
      openHall(true);
    },
    back(g, now) {
      if (start === null || !eye) return;
      const s = story(ft(now));
      const vx = eye.l + eye.w / 2;
      eyeVx = vx;
      const vxR = vx + DX;
      const lift = heave(s);
      // Area 9's hall behind, less what this draws itself.
      g.save();
      g.translate(-DX, 0);
      drawMossWorld(g, { l: eye.l + DX, t: eye.t, w: eye.w, h: eye.h }, null, now, null, hideAt(s));
      // Falling: the floors to either side, the gate and its rock, the roof's low rock, the floor's own rock in blocks.
      if (s >= T.TUNNEL) fallPiece(g, vxR, tunnel, s, T.TUNNEL, 0.0006, [12205, 420]);
      if (s >= T.LEFT) {
        fallPiece(g, vxR, step, s, T.LEFT, -0.0009, [10982, 345]);
        fallPiece(g, vxR, ledge, s, T.LEFT + 180, -0.0003, [10520, 270]);
      }
      if (broken(s)) drawRocks(g, vxR, s);
      drawRoofBits(g, s);
      g.restore();
      // Stones still deep in the dark behind.
      const sl = slabsAt(s);
      for (const p of sl.filter((o) => o.z >= 30).sort((a, b) => b.z - a.z)) onPlane(g, vx, p.z, () => drawSlab(g, vx, p, { alpha: p.a * (1 - p.z / 520), noHalo: true }));
      drawAbyss(g);
      drawAbyssMist(g, eye, now);
      // The loose turf between the slabs, tumbling down; the plate's piece with it and your trap.
      if (broken(s)) {
        for (const b of bits) {
          const dy = fallY(s, b.t0);
          if (dy > 700) continue;
          const ds = Math.max(0, s - b.t0);
          const y = FY - HEAVE + dy;
          drawPlate(g, vx, bitArt(b.n, b.w, hallQ()), b.x + b.vx * ds, y, { rot: b.spin * ds, alpha: 1 - clamp01((y - 470) / 180) });
          if (b.plate) drawPlateAndTrap(g, s, b.vx * ds, -HEAVE + dy, b.spin * ds);
        }
      } else {
        // The floor, whole, heaving.
        g.save();
        g.translate(-DX, 0);
        drawPieceAt(g, vxR, hall, -lift, true, eye.l + DX, eye.l + eye.w + DX);
        g.restore();
        drawPlateAndTrap(g, s, 0, -lift, 0);
        drawCracks(g, s, lift);
      }
      // The gate (with its floor until the break).
      g.save();
      g.translate(-DX, 0);
      drawGate(g, vxR, s, lift);
      g.restore();
      // The slabs, higher (further back) first; the stalactites falling past them; his boulder on his.
      for (const p of sl.filter((o) => o.z < 30).sort((a, b) => a.y - b.y)) drawSlab(g, vx, p);
      drawSpikes(g, s);
      drawBoulder(g, s);
      drawLampCores(g, ribLamps(vx, now, flick(s, now)));
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      if (barsOut !== null && now - barsOut > 420) return false;
      const s = story(ft(now));
      if (id === boss) {
        look = { color: o.color, warm: false };
        const h = himAt(s, now);
        if (!h) return true;
        if (h.P) {
          // Live, pose by pose (moss.js's body, as the card's silhouette draws it).
          g.save();
          g.translate(h.x, h.y);
          g.scale(h.f, 1);
          mossBody(g, { t: now, pose: h.P, walkD: null, aim: null }, 0, 0, false, look, null, null, null);
          g.restore();
          return true;
        }
        stampHero(g, { ...o, hero: BOURBON, x: h.x, y: h.y, f: h.f, vx: 0, ground: true, t: now, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0, flashGun: PISTOL, throwing: 0, kit: null });
        return true;
      }
      if (id === you) {
        const y = youAt(s, now);
        hero(g, y.x, y.y, y, now);
        return true;
      }
      return false;
    },
    // Lamps and slabs for the hall's light (mosshall.js), once Area 9's own is gone with its floor.
    hallLight(now, e) {
      const s = story(ft(now));
      const vx = e.l + e.w / 2;
      return { slabs: slabsAt(s).filter((p) => p.z < 60).map((p) => [p.x, p.y, p.w]), lamps: ribLamps(vx, now, flick(s, now)) };
    },
    // Until the floor breaks Area 9's own light and air stay over it, as the road had them.
    hallOver(g, e, now) {
      if (start === null) return false;
      const s = story(ft(now));
      if (broken(s)) return false;
      g.save();
      g.translate(-DX, 0);
      drawMossOver(g, { l: e.l + DX, t: e.t, w: e.w, h: e.h }, null, now);
      g.restore();
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const s = story(ft(now));
      for (const b of fx) {
        const a = Math.min(1, b.life / (b.max * 0.4));
        if (b.kind === 'dust') glow(g, '120,116,96', b.x, b.y, b.s, 0.22 * a, b.s * 0.7);
        else {
          g.globalAlpha = a;
          g.fillStyle = b.c;
          g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
          g.globalAlpha = 1;
        }
      }
      // The shell's plates, over him as he's uncovered.
      drawShell(g, s);
      drawBats(g, s, now);
    },
    over(g, now, view, at = (x, y) => [x, y]) {
      if (start === null) return;
      const t = ft(now);
      const s = story(t);
      const out = barsOut === null ? 1 : 1 - clamp01((now - barsOut) / 420);
      // From the map (not straight from the road), up out of black.
      if (!from) {
        const fade = 1 - ease(span(s, 0, 600));
        if (fade > 0.01) {
          g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`;
          g.fillRect(view.l, view.t, view.w, view.h);
        }
      }
      // The break's flash and the boulder's, the slow motion's cool.
      for (const [a, k] of [[T.BREAK, 0.32], [T.IMPACT, 0.22]]) {
        const fl = 1 - span(s, a, a + 240);
        if (s > a && fl > 0) {
          g.fillStyle = `rgba(232,228,206,${(k * fl).toFixed(3)})`;
          g.fillRect(view.l, view.t, view.w, view.h);
        }
      }
      const slow = (1 - slowAt(s)) / (1 - RATE);
      if (slow > 0.01) {
        g.fillStyle = `rgba(30,52,60,${(0.08 * Math.min(1, slow)).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      // The corners are the hall's own vignette (mosshall.js drawHallOver), not a second one.
      const ca = DEV?.card && holdAt !== null ? 1200 : cardAge(now);
      if (ca > 0 && ca < CARD_MS) drawCard(g, view, ca, now, at);
      const gt = grain();
      const ox = (Math.floor(now / 40) * 37) % 128;
      const oy = (Math.floor(now / 40) * 61) % 128;
      const bar = view.h * 0.1;
      g.save();
      g.beginPath();
      g.rect(view.l, view.t + bar, view.w, view.h - bar * 2);
      g.clip();
      g.globalAlpha = 0.18 * out;
      const stp = 128 * Math.max(1, view.w / 1400);
      for (let x = view.l - ox; x < view.l + view.w; x += stp) for (let y = view.t - oy; y < view.t + view.h; y += stp) g.drawImage(gt, x, y, stp, stp);
      g.restore();
    },
    camera(now, view) {
      eyeView = view;
      const room = { west: 3000, wide: 6000, high: 800, low: 400 };
      const fit = (c) => {
        eye = { l: c.x - view.w / c.z / 2, t: c.y - view.h / c.z / 2, w: view.w / c.z, h: view.h / c.z };
        return { ...c, ...room };
      };
      if (start === null) return fit({ ...startCam, roll: 0 });
      // The first frame is the road's own camera; the spring moves off from there.
      if (!camInit) {
        camInit = true;
        cam({ ...startCam, roll: 0 }, 0, 16);
      }
      const t = ft(now);
      const s = story(t);
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      if (barsOut !== null && now - barsOut > 1300) {
        eye = null;
        return null;
      }
      const [target, tau] = barsOut !== null ? [home(), 700] : shot(s);
      const c = cam(target, tau, dt);
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
        c.roll = (c.roll ?? 0) + Math.sin(now / 31) * 0.01 * tr;
      }
      return fit(c);
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, 650));
      return barsOut === null ? Math.max(inn, 0.001) : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
      openHall(true);
    },
    gone(now) {
      const g = barsOut !== null && now - barsOut > 1300;
      if (g && !goneNow) {
        goneNow = true;
        setRig(false);
        lockSharp(0);
      }
      return g;
    },
    probe: (s) => ({ you: youAt(s, 0), him: himAt(s), boulder: boulderAt(s), shell: SHELL.map((p) => plateAt(p, s)), slabs: slabsAt(s).map(({ art, ...p }) => (void art, p)), items, bits: bits.length, rocks: rocks.length, T, END: T.END }),
  };
}


// The camera's spring (raid.js's): starts gently, travels, settles without overshoot. tau about its settle time; 0 jumps.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c || tau <= 0) {
      c = { roll: 0, ...target };
      for (const k in v) v[k] = 0;
      return { ...c };
    }
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      const goal = target[key] ?? 0;
      v[key] += (w * w * (goal - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}
const grain = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(128, 128);
    const g = c.getContext('2d');
    const d = g.createImageData(128, 128);
    for (let i = 0; i < 128 * 128; i++) {
      const v = Math.random();
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0.5 ? 255 : 0;
      d.data[i * 4 + 3] = Math.abs(v - 0.5) * 2 * 40;
    }
    g.putImageData(d, 0, 0);
    return c;
  };
})();
