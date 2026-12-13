// Area 1's train, side by side (Nov 28, later, Adrian: Parcademy's members on a train beside ours, fighting the mafia; "Rods hooking some
// mafias then falls off the train", Kalpe "like a ninja ... invisible or so fast and then kill 3 mafias one by one", Euan "kinda just stays
// there looking powerful"; their train elevated so you see them and they block nothing, more land under their line, ours lower; nobody
// sees you; Kalpe's hat stays on; they win; silent; the split into a tunnel; of my extras B (stray rounds on our crates), C (a tarp torn
// loose, flying, decoration only, not on your train), E (a signal gantry over both at the split), G (the theme rises under the fight, wind
// for Kalpe, back as they leave).
// Nov 28, latest (Adrian: "the whole area feels so unnatural"): no zoom out, so their line sits further back (plane SZ) and climbs: a
// slanted line from the bottom left up to the top right instead of a flat one; trees, "a lot of em", some in front of their train; lights;
// faster beats with more happening (Rods hooks a man into another and blows his car's front end up with a keg, Kalpe's three cuts come
// fast, a bomb thrown at Euan stops in his cards and goes off there; Dec 6: Kalpe plants it instead, see euanBeat); nothing falls onto our train any more and nobody jumps down; the
// War Room's light. Mine, unseen: everything drawn here, every number and timing, the beats' moves.
// Their line runs on a plane SZ behind ours: from a knee at its foot (G, hidden behind our train) it climbs at the grade K. Their train
// holds still beside ours (it runs at our speed); the land slides past. Their cars sit over our big crate cars, one hero over each:
// walking right takes you under each beat (trainmap.js BEAT_MS). The arrival (sidefilm.js plays the camera) is the knee sweeping in from
// ahead, lifting the line behind it, while their train comes up from behind.
// Nov 28, later (Adrian: they were slow, the train too tilted, the cars boring, Rods' hook "unrealistic", the trees' feet not on the ground):
// Kalpe's and Euan's beats play faster (PACE) and Rods' is new and quicker; the line runs at a gentle grade K2 past its ramp; a log car and
// an open coal car behind Rods, Kalpe's van now a flatcar of two lashed handcarts with lamps on their poles; Rods casts, hauls a man in by
// the collar and boots him into the next, then hooks his powder keg, hammer-spins it and lets it go, and a man's round sets it off; the
// firs' feet sit in snow with roots, and a snowy forest floor with brush runs between the lines. Mine, unseen.
// Everything is a pure function of its clock (no particles kept), so pause and the line skip's fast-forward can't break it.
import { sprite, stamp, stampHero, KALPE_RED } from './heroes.js';
import { canvas, clamp01, light, glow, mix, seeded, vgrad } from './paint.js';
import { onPlane, pr, sOf, FOC as FOC_, VY as VY_ } from './depth.js';
import { BIGS, BEAT_MS, MEET_MS, RAIL } from './trainmap.js';
import { V } from './trainland.js';
import { ANGLER, ILLUSIONIST, MAFIA, NINJA } from './sim.js';
import { play } from './audio.js';
import { rodTipOf } from './rods.js';

const TAU = Math.PI * 2;
const ease = (u) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
const span = (t, a, b) => clamp01((t - a) / (b - a));
export const SZ = 420;
const SS = sOf(SZ);
// The cars are baked at rest with their rails at RY; the line itself is railY.
export const RY = 250;
// The slope: its foot G (hidden behind our train), the grade K, the knee's width KW, where the knee rests (KX) and where it starts, ahead,
// at the meeting (KX0). At rest the rails are drawn at about 222 under Rods (clear over our crate tops) and climb 0.11 a pixel; at the
// foot their train is down behind our cars (/rate round 1: at 380 its men stood on our roofs' line).
const G = 765;
const K = 0.11;
const KW = 360;
const KX = -1140;
const KX0 = 4300;
// Nov 28, later (Adrian: "too tilt ... more horizontally, but still a really little bit tilted"): past the ramp up from the foot the line
// runs at the gentle grade K2 through (AX, AY), the rails under Rods' back bogie where they were; the knee rests far enough back (KX) that
// the ramp meets that line off the screen's left. A soft max rounds the meeting.
const K2 = 0.035;
const AX = 2890;
const AY = 461;
const smax = (a, b, w = 24) => (a + b + Math.hypot(a - b, w)) / 2;

// ---------- Their train (plane coordinates, at rest, rails flat at RY) ----------
// Nov 28, latest: one car over each of our big cars (500 long, as ours are now).
// Nov 28, later (Adrian: "add some car variations similar to us, some doesnt have roof, and does have carts"): a log car and an open coal
// car behind Rods' flatcar, and Kalpe's car a flatcar of handcarts.
const LOGS = { k: 'logs', x0: 1660, x1: 2160, top: RY - 30 };
const COAL = { k: 'coal', x0: 2240, x1: 2740, top: RY - 74 };
const ROD = { k: 'rods', x0: 2820, x1: 3320, top: RY - 30 };
const KAL = { k: 'kalpe', x0: 3420, x1: 3920, top: RY - 30 };
const EUA = { k: 'euan', x0: 4020, x1: 4520, top: RY - 118 };
const TEN = { k: 'tender', x0: 4590, x1: 4870, top: RY - 96 };
const ENG = { k: 'engine', x0: 4880, x1: 5430, top: RY - 150 };
const THEIR = [LOGS, COAL, ROD, KAL, EUA, TEN, ENG];
// Cars with no roof (block draws no top for them).
const OPEN = new Set(['logs', 'coal', 'rods', 'kalpe']);
// Rods' load: two rows at the back half of his flatcar, roped; he stands on it, his powder keg beside him.
const STACK = [ROD.x0 + 15, ROD.x0 + 240, ROD.top - 88];
const KEG0 = [ROD.x0 + 222, STACK[2]];
// Where everyone stands at the start.
const AT = {
  rods: [ROD.x0 + 165, STACK[2]],
  m1: [ROD.x0 + 320, ROD.top],
  m2: [ROD.x0 + 368, ROD.top],
  m3: [ROD.x0 + 430, ROD.top],
  m4: [ROD.x0 + 474, ROD.top],
  kalpe: [KAL.x0 + 45, KAL.top],
  k1: [KAL.x0 + 200, KAL.top],
  k2: [KAL.x0 + 300, KAL.top],
  k3: [KAL.x0 + 400, KAL.top],
  euan: [EUA.x1 - 50, EUA.top],
  e1: [EUA.x0 + 70, EUA.top],
  e2: [EUA.x0 + 150, EUA.top],
};
// Kalpe's handcarts: [middle, size]; a lamp on each one's pole, standing on its load (CART_H over the deck at size 1).
const CARTS = [[KAL.x0 + 122, 1], [KAL.x0 + 458, 0.78]];
const CART_H = 50;
const LAMPS = CARTS.map(([x]) => x);
const LAMPY = CARTS.map(([, k]) => KAL.top - CART_H * k);
const KEGS = [[KAL.x0 + 250, 1], [KAL.x0 + 352, 0]];
const BLUE = '#4da3ff';
const GREEN = '#5ad16a';
const GOLDT = '#ffc94d';
// The lacquer's gilt (train.js P.gold, P.goldHi).
const AU = '#a8843f';
const AU_HI = '#dcb873';

// The arrival: their train comes up from D behind; their portal reaches their engine PORTAL_MS into the split.
const D = 1500;
const ARRIVE_MS = 6400;
const PORTAL_MS = 2600;

// ---------- Clocks ----------
const S = { at: [null, null, null, null, null], film: null, rp: null, rg: null, cues: new Set(), shake: 0, piece: null };
export function resetSide() {
  S.at = [null, null, null, null, null];
  S.film = null;
  S.rp = null;
  S.rg = null;
  S.cues.clear();
  S.shake = 0;
}
// The film's own clock while it plays (paused with it); null after.
export const setMeetClock = (ms) => (S.film = ms);
// train.js hands over its crate faces' kinds, for the stray rounds (a Winery case bleeds wine).
export const usePieces = (fn) => (S.piece = fn);
export const sideMet = () => S.at[0] !== null;
// The room's parts as they start (camp.sd), stamped with the page's clock. t: the train's clock (seconds).
export function sideSees(sd, now, t) {
  if (!sd) return;
  for (let i = 0; i < 5; i++) if (sd[i] && S.at[i] === null) S.at[i] = now;
  if (S.at[4] !== null && S.rp === null) {
    // The portal is set so it reaches their engine's front PORTAL_MS from now; the gantry well before it.
    const front = ENG.x1 + 20;
    S.rp = front + (t + PORTAL_MS / 1000) * V;
    S.rg = S.rp - 1500;
  }
}
const meetT = (now) => (S.at[0] === null ? -1 : S.film ?? now - S.at[0]);
// Kalpe's three strikes each stop his beat's clock (and the snow) for HOLD ms.
const STRIKES = [1300, 1600, 1900];
const HOLD = 110;
const held = (raw) => STRIKES.reduce((s, k) => s + clamp01((raw - k) / HOLD) * HOLD, 0);
// Nov 28, later (Adrian: "they move so slow"): Kalpe's and Euan's beats run this much faster than their numbers (Rods' were rewritten).
const PACE = [1, 1.35, 1.3];
const rawT = (i, now) => (S.at[i + 1] === null ? -1 : (now - S.at[i + 1]) * PACE[i]);
function beatT(i, now) {
  const raw = rawT(i, now);
  if (raw < 0) return -1;
  return i === 1 ? raw - held(raw) : raw;
}
// Ms the snow has stood still for, to take off its clock (train.js).
export const sideHeld = (now) => (S.at[2] === null ? 0 : held(rawT(1, now)) / PACE[1] / 1000);
const splitT = (now) => (S.at[4] === null ? -1 : now - S.at[4]);
// A sound once, when its moment comes (not if it's long gone: a late start or a pause doesn't fire a burst).
function cue(key, t, at, name) {
  if (t < at || S.cues.has(key)) return;
  S.cues.add(key);
  if (t - at < 400) play(name);
}
const kick = (key, t, at, k) => {
  if (t >= at && t < at + 200 && !S.cues.has(key)) {
    S.cues.add(key);
    S.shake = Math.max(S.shake, k);
  }
};
export function sideShake() {
  const s = S.shake;
  S.shake = 0;
  return s;
}

// ---------- Where things are ----------
// Their train's lead over where it rests: behind while it comes up, ahead once it pulls away.
function offOf(now) {
  const m = meetT(now);
  let o = m < 0 ? -D : -D * (1 - ease(m / ARRIVE_MS));
  const s = splitT(now);
  if (s > 0) o += 0.5 * 260 * (s / 1000) ** 2;
  return o;
}
// The knee: ahead at the meeting, sweeping back with the land to rest.
const knee = (now) => {
  const m = meetT(now);
  return m < 0 ? KX0 : Math.max(KX, KX0 - (V * m) / 1000);
};
const bend = (d) => (d <= 0 ? 0 : d < KW ? (d * d) / (2 * KW) : d - KW / 2);
// Their rails' height at plane x: flat at G up to the knee, then the climb.
function railY(x, now) {
  if (S.at[0] === null) return G;
  return smax(G - K * bend(x - knee(now)), AY - K2 * (x - AX));
}
const portalX = (t) => (S.rp === null ? Infinity : S.rp - t * V);
// Each car's frame: its back bogie on the rail, tilted to its front bogie.
function frameOf(c, now) {
  const o = offOf(now);
  const a = c.x0 + 70 + o;
  const b = c.x1 - 70 + o;
  const ya = railY(a, now);
  const yb = railY(b, now);
  return { a, ya, ang: Math.atan2(yb - ya, b - a), base: c.x0 + 70 };
}
function inFrame(g, f, fn) {
  g.save();
  g.translate(f.a, f.ya);
  g.rotate(f.ang);
  g.translate(-f.base, -RY);
  fn();
  g.restore();
}
// A point on a car (at rest coordinates) to plane coordinates now.
function onCar(c, x, y, now) {
  const f = frameOf(c, now);
  const dx = x - f.base;
  const dy = y - RY;
  return [f.a + dx * Math.cos(f.ang) - dy * Math.sin(f.ang), f.ya + dx * Math.sin(f.ang) + dy * Math.cos(f.ang)];
}
const drawnOn = (vx, c, x, y, now) => pr(vx, ...onCar(c, x, y, now), SZ);

// ---------- The embankment: a rubble retaining course under the ballast, then the fill's snowy slope down into the dark ----------
// /rate, round 1 (mine): a tall face of dressed blocks read as a brick wall and its piers as vertical stripes. One course of rubble stone
// holds the bed, and below it the fill slopes away under snow: drifts along the slope, rocks with caps, scrub and young firs, all pressed
// dark, darkest at its foot. Every piece is drawn wrapped round the tile's ends, so nothing is cut at a seam. Nov 28, latest: drawn
// sheared along the climb.
const TW = 640;
const wallSprite = () =>
  sprite('st-wall2', [0, RY - 6, TW, G - RY + 300], (g) => {
    const r = seeded(4242);
    const wrap = (x, w, fn) => {
      for (const d of [-TW, 0, TW]) if (x + d + w > -20 && x + d - w < TW + 20) fn(x + d);
    };
    g.fillStyle = vgrad(g, RY + 10, G + 294, [[0, '#2f3a50'], [0.2, '#252f42'], [0.5, '#161d2a'], [1, '#07090f']]);
    g.fillRect(0, RY - 6, TW, G - RY + 300);
    for (let k = 0; k < 26; k++) {
      const x = r() * TW;
      const y = RY + 50 + r() * (G - RY + 60);
      const w = 60 + r() * 150;
      const h = 3 + r() * 5;
      const lit = 0.05 + Math.max(0, 1 - (y - RY) / (G - RY)) * 0.12;
      wrap(x, w, (xx) => {
        g.fillStyle = `rgba(0,0,0,${(0.12 + r() * 0.08).toFixed(2)})`;
        g.beginPath();
        g.ellipse(xx + 4, y + h * 0.9, w * 0.9, h * 0.7, 0, 0, TAU);
        g.fill();
        g.fillStyle = `rgba(170,188,222,${lit.toFixed(2)})`;
        g.beginPath();
        g.ellipse(xx, y, w, h, 0, Math.PI, TAU);
        g.fill();
      });
    }
    for (let k = 0; k < 10; k++) {
      const x = r() * TW;
      const y = RY + 70 + r() * (G - RY);
      const w = 8 + r() * 18;
      const h = 5 + r() * 9;
      wrap(x, w, (xx) => {
        g.fillStyle = '#0d1119';
        g.beginPath();
        g.ellipse(xx, y, w, h, 0, Math.PI, TAU);
        g.quadraticCurveTo(xx - w * 0.6, y + 3, xx - w, y);
        g.fill();
        g.fillStyle = 'rgba(130,148,184,.18)';
        g.beginPath();
        g.ellipse(xx - w * 0.35, y - h * 0.45, w * 0.4, h * 0.35, -0.3, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(190,206,232,.35)';
        g.beginPath();
        g.ellipse(xx + w * 0.1, y - h * 0.85, w * 0.6, 1.8, 0, Math.PI, TAU);
        g.fill();
      });
    }
    // Low evergreen scrub: dark mounds with a lit, snowy top, in clumps, never a row.
    for (let k = 0; k < 14; k++) {
      const x = r() * TW;
      const y = RY + 56 + r() * (G - RY - 40);
      const w = 10 + r() * 14;
      wrap(x, w * 2, (xx) => {
        for (let m = 0; m < 3; m++) {
          const ox = (m - 1) * w * 0.8 + r() * 4;
          const ww = w * (0.6 + r() * 0.5);
          g.fillStyle = '#0a0e16';
          g.beginPath();
          g.ellipse(xx + ox, y, ww, ww * 0.55, 0, Math.PI, TAU);
          g.fill();
          g.fillStyle = 'rgba(176,194,226,.22)';
          g.beginPath();
          g.ellipse(xx + ox - ww * 0.2, y - ww * 0.4, ww * 0.6, ww * 0.16, 0, Math.PI, TAU);
          g.fill();
        }
      });
    }
    // The edge under the bed (docs/2.5d.md "The edge"): a band of frozen scree, darkest under the shoulder, a paler seam in it, its foot
    // ragged where the slope's snow takes over; stones knuckling out of its foot.
    const foot = (x) => RY + 30 + 7 * Math.sin((x / TW) * TAU * 2 + 0.4) + 4 * Math.sin((x / TW) * TAU * 5 + 1.3) + 2 * Math.sin((x / TW) * TAU * 13);
    g.fillStyle = vgrad(g, RY + 4, RY + 44, [[0, '#07090e'], [0.35, '#141822'], [1, '#1d2330']]);
    g.beginPath();
    g.moveTo(0, RY + 2);
    for (let x = 0; x <= TW; x += 6) g.lineTo(x, foot(x));
    g.lineTo(TW, RY + 2);
    g.fill();
    g.strokeStyle = 'rgba(120,136,168,.12)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = 0; x <= TW; x += 6) g.lineTo(x, RY + 14 + (foot(x) - RY - 30) * 0.45);
    g.stroke();
    for (let k = 0; k < 16; k++) {
      const x = r() * TW;
      const w = 4 + r() * 8;
      const y = foot(x) - 1 - r() * 6;
      wrap(x, w, (xx) => {
        g.fillStyle = '#202633';
        g.beginPath();
        g.ellipse(xx, y, w, w * 0.55, (r() - 0.5) * 0.6, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(150,166,200,.16)';
        g.beginPath();
        g.ellipse(xx - w * 0.3, y - w * 0.2, w * 0.35, w * 0.2, 0, 0, TAU);
        g.fill();
      });
    }
    g.fillStyle = 'rgba(150,168,204,.14)';
    g.beginPath();
    g.moveTo(0, RY + 60);
    for (let x = 0; x <= TW; x += 6) g.lineTo(x, foot(x) - 1.5);
    g.lineTo(TW, RY + 60);
    g.fill();
  });
// The coping and the top, drawn live along the profile: a rounded stone shoulder, lit along its crown, snow on it; above it the ballast
// bed, sleepers, the two rails catching the moon.
function drawTopLine(g, a, b, yOf, t) {
  const pts = [];
  for (let x = Math.floor(a / 8) * 8; x <= b + 8; x += 8) pts.push([x, yOf(x)]);
  if (pts.length < 2) return;
  const path = (dy) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)));
  };
  g.fillStyle = '#2a2f3a';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - 16) : g.moveTo(x, y - 16)));
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + 2);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(206,218,236,.7)';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - 16 + 2.5 * Math.abs(Math.sin((x + t * V) * 0.02))) : g.moveTo(x, y - 16)));
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] - 17);
  g.closePath();
  g.fill();
  const s = t * V;
  g.fillStyle = '#3a2f24';
  for (let x = Math.floor((a + s) / 22) * 22 - s; x < b; x += 22) {
    const y = yOf(x);
    g.fillRect(x, y - 13, 9, 11);
  }
  for (const [dy, c, w] of [[-11, '#5c6474', 1.6], [-4, '#8e98ab', 2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    path(dy);
    g.stroke();
  }
  const th = (x) => 4 + 3 * Math.abs(Math.sin((x + s) * 0.011)) + 1.6 * Math.sin((x + s) * 0.047);
  const band = (top, bot, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + top(x)) : g.moveTo(x, y + top(x))));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + bot(pts[i][0]));
    g.closePath();
    g.fill();
  };
  band(() => 1, (x) => 3 + th(x) + 2.5, 'rgba(6,8,14,.55)');
  band(() => 1, (x) => 3 + th(x), '#2e384b');
  band(() => 0.6, (x) => 1.4 + th(x) * 0.45, '#66738c');
  band(() => 0.4, () => 1.6, 'rgba(206,216,234,.55)');
  for (let x = Math.floor((a + s) / 37) * 37 - s; x < b; x += 37) {
    const k = Math.round((x + s) / 37);
    if (Math.sin(k * 1.7) + Math.sin(k * 0.43) < 0.2) continue;
    x += Math.sin(k * 2.9) * 12;
    const y = yOf(x) + 3 + th(x);
    const h = 3 + Math.abs(Math.sin((x + s) * 0.13)) * 7;
    g.fillStyle = 'rgba(206,224,244,.65)';
    g.beginPath();
    g.moveTo(x - 1.5, y);
    g.lineTo(x + 1.5, y);
    g.lineTo(x, y + h);
    g.fill();
  }
  g.lineCap = 'butt';
}
// The mountain their line goes into: a shoulder of rock from the portal on, facets lit on the left, snow in its gullies; the portal a ring
// of dressed stone round the black mouth at rail height. Baked down to MTN_FOOT, where it's one flat dark (mtnFoot carries it on down).
const MTN_FOOT = RY + 290;
const MTN_DARK = '#070a12';
const mtnTop = (x) =>
  x < 0
    ? mix(G + 40, RY - 120, Math.pow(clamp01((x + 680) / 680), 1.6)) - Math.sin(x * 0.02) * 6 - Math.sin(x * 0.071) * 3
    : RY - 120 - Math.min(1, (x + 40) / 380) * 420 - Math.sin(x * 0.011) * 30 - Math.sin(x * 0.037) * 12;
const mtnSprite = () =>
  sprite('st-mtn2', [-700, -560, 2140, MTN_FOOT + 562], (g) => {
    const r = seeded(919);
    const top = mtnTop;
    const edge = [];
    for (let x = -700; x <= 1440; x += 10) edge.push([x, top(x)]);
    g.fillStyle = '#121a28';
    g.beginPath();
    g.moveTo(-700, MTN_FOOT + 2);
    for (const [x, y] of edge) g.lineTo(x, Math.min(y, MTN_FOOT + 2));
    g.lineTo(1440, MTN_FOOT + 2);
    g.fill();
    g.save();
    g.clip();
    for (let k = 0; k < 90; k++) {
      const x = -660 + r() * 2080;
      const y = top(Math.max(-60, x)) + 20 + r() * 560;
      const w = 30 + r() * 90;
      const h = 20 + r() * 60;
      g.fillStyle = r() < 0.45 ? `rgba(120,138,176,${(0.03 + r() * 0.04).toFixed(2)})` : `rgba(0,0,0,${(0.07 + r() * 0.08).toFixed(2)})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y + h * 0.3);
      g.lineTo(x + w * 0.8, y + h);
      g.lineTo(x - w * 0.15, y + h * 0.7);
      g.fill();
    }
    for (const [a, d] of [[0.08, 44], [0.1, 26], [0.12, 13]]) {
      g.fillStyle = `rgba(176,192,220,${a})`;
      g.beginPath();
      for (const [x, y] of edge) g.lineTo(x, y + 1);
      for (let i = edge.length - 1; i >= 0; i--) g.lineTo(edge[i][0], edge[i][1] + 2 + d * (0.4 + Math.abs(Math.sin(edge[i][0] * 0.017 + d))));
      g.fill();
    }
    for (let k = 0; k < 11; k++) {
      const x = -400 + k * 170 + r() * 60;
      const y = top(Math.max(-680, x)) + 50 + r() * 160;
      const rx = 40 + r() * 70;
      const ry = 10 + r() * 16;
      const tilt = -0.35 + r() * 0.3;
      const wob = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(() => 0.6 + r() * 0.55);
      g.fillStyle = `rgba(170,186,216,${(0.05 + r() * 0.05).toFixed(2)})`;
      g.beginPath();
      wob.forEach((k2, i) => {
        const a2 = (i / wob.length) * TAU;
        const px = Math.cos(a2) * rx * k2;
        const py = Math.sin(a2) * ry * (i > 6 ? k2 : 0.7);
        g.lineTo(x + px * Math.cos(tilt) - py * Math.sin(tilt), y + px * Math.sin(tilt) + py * Math.cos(tilt));
      });
      g.closePath();
      g.fill();
    }
    g.fillStyle = vgrad(g, RY, MTN_FOOT, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,12,.8)']]);
    g.fillRect(-700, RY, 2140, MTN_FOOT - RY + 2);
    g.restore();
    const mx = 0;
    const my = RY + 2;
    g.fillStyle = '#2a3242';
    g.beginPath();
    g.moveTo(mx - 34, my);
    g.lineTo(mx - 34, my - 150);
    g.quadraticCurveTo(mx + 60, my - 230, mx + 154, my - 150);
    g.lineTo(mx + 154, my);
    g.fill();
    g.fillStyle = '#010204';
    g.beginPath();
    g.moveTo(mx - 18, my);
    g.lineTo(mx - 18, my - 138);
    g.quadraticCurveTo(mx + 60, my - 206, mx + 138, my - 138);
    g.lineTo(mx + 138, my);
    g.fill();
    for (let k = 0; k <= 12; k++) {
      const a = Math.PI + (k / 12) * Math.PI;
      g.strokeStyle = 'rgba(0,0,0,.5)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(mx + 60 + Math.cos(a) * 80, my - 140 + Math.sin(a) * 66);
      g.lineTo(mx + 60 + Math.cos(a) * 96, my - 140 + Math.sin(a) * 82);
      g.stroke();
    }
    g.fillStyle = 'rgba(160,178,212,.3)';
    g.fillRect(mx - 34, my - 150, 3, 150);
    g.fillStyle = 'rgba(206,220,240,.6)';
    g.fillRect(mx + 50, my - 214, 20, 3);
  });

// Below the baked mountain: the same flat dark on down, its left edge the scree skirt's.
function mtnFoot(g, xp, dy) {
  g.fillStyle = MTN_DARK;
  g.beginPath();
  g.moveTo(xp - 700, G + 700);
  for (let x = -700; x <= -360; x += 10) g.lineTo(xp + x, Math.max(MTN_FOOT, mtnTop(x)) + dy);
  g.lineTo(xp + 1440, MTN_FOOT + dy);
  g.lineTo(xp + 1440, G + 700);
  g.fill();
}

// ---------- The trees (Nov 28, latest, Adrian: "add trees and alot of vegetation ... some of them even blocks the other train") ----------
// A snowy fir, baked once per tone and variant at a reference height and scaled per tree: a trunk, tiers of drooping boughs narrowing to
// the tip, each tier lit on its left (the moon is high left), shaded on its right, snow lying along its top and clumped at the tips.
// Tones go from near (dark, crisp snow) to far (lifted into the haze).
// [body, lit, snow, trunk, the snow mound at its foot, the mound's lit side]
const FIR = [
  ['#05080f', '#0f1727', 'rgba(170,186,214,.55)', '#04060a', '#3c4659', '#5d6982'],
  ['#0a111e', '#162136', 'rgba(164,180,212,.55)', '#070b12', '#38425a', '#566381'],
  ['#121c2f', '#1c2a43', 'rgba(162,180,214,.62)', '#0e1522', '#2c3850', '#3f4d69'],
  ['#1a2740', '#22324d', 'rgba(150,168,204,.48)', '#162036', '#2a3752', '#38476a'],
];
const FIR_H = 300;
// Five shapes a tone (/rate round 2: three read as a repeated stamp in a row).
const FIR_V = 5;
const firSprite = (ti, v) =>
  sprite(`st-fir2-${ti}-${v}`, [-100, -FIR_H - 6, 200, FIR_H + 26], (g) => {
    const [body, lit, snow, trunk, mound, moundLit] = FIR[ti];
    const h = FIR_H;
    const r = seeded(v * 977 + ti * 17 + 5);
    const W = h * (0.24 + r() * 0.06);
    const lean = (r() - 0.5) * 10;
    g.fillStyle = trunk;
    g.beginPath();
    g.moveTo(-6, 8);
    g.lineTo(-3, -h * 0.5);
    g.lineTo(3, -h * 0.5);
    g.lineTo(6, 8);
    g.fill();
    const n = 8 + (v % 3) + (v > 2 ? 2 : 0);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const yb = -h * (0.12 + u * 0.8) + (r() - 0.5) * 4;
      const yt = Math.max(-h, yb - h * (0.24 - u * 0.1));
      const hw = W * Math.pow(1 - u, 0.92) * (0.86 + r() * 0.28) + 3;
      const cx = lean * u;
      const droop = hw * 0.2;
      const hem = [];
      const Sn = Math.max(3, Math.round(hw / 7));
      for (let k = 0; k <= Sn; k++) {
        const x = cx - hw + (2 * hw * k) / Sn;
        const e = Math.abs(x - cx) / hw;
        hem.push([x, yb + droop * e * e + (k % 2 ? -3 - r() * 4 : r() * 2)]);
      }
      const mid = yb - (yb - yt) * 0.35;
      g.fillStyle = body;
      g.beginPath();
      g.moveTo(cx, yt);
      g.quadraticCurveTo(cx - hw * 0.45, mid, hem[0][0], hem[0][1]);
      for (const [x, y] of hem) g.lineTo(x, y);
      g.quadraticCurveTo(cx + hw * 0.45, mid, cx, yt);
      g.fill();
      // The moon's side lit, a fold of shade under the tier on the right.
      g.fillStyle = lit;
      g.beginPath();
      g.moveTo(cx, yt);
      g.quadraticCurveTo(cx - hw * 0.45, mid, hem[0][0], hem[0][1]);
      for (const [x, y] of hem.slice(0, Math.ceil(Sn * 0.4))) g.lineTo(x, y);
      g.quadraticCurveTo(cx - hw * 0.2, yb - (yb - yt) * 0.45, cx, yt + 3);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.moveTo(cx + hw * 0.15, yb - 4);
      for (const [x, y] of hem.slice(Math.floor(Sn * 0.55))) g.lineTo(x, y);
      g.quadraticCurveTo(cx + hw * 0.5, yb - 6, cx + hw * 0.15, yb - 4);
      g.fill();
      // Snow lying along the bough's top, heavier on the left.
      g.fillStyle = snow;
      g.beginPath();
      g.moveTo(cx + 1, yt + 1);
      g.quadraticCurveTo(cx - hw * 0.45, yb - (yb - yt) * 0.4, cx - hw * 0.9, hem[0][1] - 2);
      g.quadraticCurveTo(cx - hw * 0.5, yb - (yb - yt) * 0.26 + 3 + hw * 0.05, cx + 1, yt + 5 + hw * 0.06);
      g.fill();
      g.globalAlpha = 0.45;
      g.beginPath();
      g.moveTo(cx, yt + 1);
      g.quadraticCurveTo(cx + hw * 0.45, yb - (yb - yt) * 0.4, cx + hw * 0.82, hem[Sn][1] - 2);
      g.quadraticCurveTo(cx + hw * 0.5, yb - (yb - yt) * 0.3 + 1.5, cx, yt + 3);
      g.fill();
      g.globalAlpha = 1;
      for (let k = 0; k < 2 + hw / 16; k++) {
        const x = cx - hw * (0.15 + r() * 0.8);
        const y = mix(yt, hem[0][1], Math.abs(x - cx) / hw) + 1;
        g.beginPath();
        g.ellipse(x, y, 3 + r() * 5, 1.6 + r() * 1.4, -0.25, 0, TAU);
        g.fill();
      }
    }
    // Its foot (Nov 28, later, Adrian: the trunks' ends didn't meet the ground): roots flaring out, then the snow drifted round them, lit
    // on the moon's side, a hollow where the trunk goes in, a soft shade on the ground beyond.
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.beginPath();
    g.ellipse(6, 12, 46, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = trunk;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(d * 3, -10);
      g.quadraticCurveTo(d * 7, 2, d * (17 + r() * 5), 8);
      g.lineTo(d * 2, 8);
      g.fill();
    }
    const bumps = [-40, -26, -12, 0, 13, 27, 41].map((x, i) => [x + (r() - 0.5) * 5, 4 - Math.sin((i / 6) * Math.PI) * (7 + r() * 3)]);
    g.fillStyle = mound;
    g.beginPath();
    g.moveTo(-44, 13);
    for (const [x, y] of bumps) g.lineTo(x, y);
    g.lineTo(44, 13);
    g.fill();
    g.fillStyle = moundLit;
    g.beginPath();
    g.moveTo(-42, 9);
    for (const [x, y] of bumps.slice(0, 4)) g.lineTo(x, y - 0.5);
    g.quadraticCurveTo(-8, 4, -36, 10);
    g.fill();
    g.fillStyle = trunk;
    g.beginPath();
    g.ellipse(0, bumps[3][1] + 1.5, 6, 2, 0, 0, TAU);
    g.fill();
  });
// A tree's spot along the land: seeded per slot, so the same tree comes round with the ground. Clusters and clearings, never a row.
function grove(a, b, s, step, seed, keep) {
  const out = [];
  for (let i = Math.floor((a + s) / step) - 1; i <= Math.ceil((b + s) / step) + 1; i++) {
    const t = slot(i, step, seed, keep);
    if (t) out.push({ ...t, x: t.u - s });
  }
  return out;
}
// Slot i's tree, or none, where it stands on the land itself (u: x with the land's slide s added back).
function slot(i, step, seed, keep) {
  const field = Math.sin(i * 0.41 + seed) + Math.sin(i * 0.137 + seed * 2.3) * 0.9;
  if (field < keep) return null;
  const r = seeded(((i % 9973) + 9973) * 13 + seed * 101);
  if (r() < 0.12) return null;
  return { i, u: i * step + (r() - 0.5) * step * 0.9, h: r(), v: Math.floor(r() * FIR_V), j: r() };
}
// Dec 13 (speed, the same picture; his "so so so laggy" train): trees and brush slide with the land, so a run of RUN slots is baked in the
// land's own coordinates and stamped as one draw, instead of a save, scale, stamp and restore a tree (about 200 a frame before; a slow
// laptop spent a third of its frame on them). Baked at the scale it's drawn, rounded up to 0.25, kept while it's as sharp; `runs` keeps
// the last RUNS_MAX used. Each is cut to its trees' own extent (`ext`: [x0, y0, x1, y1] from `growExt`), so it covers no more screen than they do.
const RUN = 12;
const RUNS_MAX = 96;
const runs = new Map();
function runAt(g, key, ext, paint) {
  const m = g.getTransform();
  const px = Math.min(3, Math.ceil(Math.hypot(m.a, m.b) * 4 - 1e-6) / 4);
  let r = runs.get(key);
  if (r) runs.delete(key);
  if (!r || r.px < px) {
    const [x0, y0, x1, y1] = ext();
    const box = [Math.floor(x0) - 2, Math.floor(y0) - 2, Math.ceil(x1 - x0) + 5, Math.ceil(y1 - y0) + 5];
    const c = canvas(Math.max(1, Math.ceil(box[2] * px)), Math.max(1, Math.ceil(box[3] * px)));
    const cg = c.getContext('2d');
    cg.scale(px, px);
    cg.translate(-box[0], -box[1]);
    paint(cg);
    r = { c, px, box };
  }
  runs.set(key, r);
  if (runs.size > RUNS_MAX) runs.delete(runs.keys().next().value);
  g.drawImage(r.c, r.box[0], r.box[1], r.box[2], r.box[3]);
}
// Grows an extent [x0, y0, x1, y1] by a sprite box [bx, by, bw, bh] stamped at (x, y) scaled (sx, sy).
function growExt(e, x, y, sx, sy, [bx, by, bw, bh]) {
  const xs = [x + bx * sx, x + (bx + bw) * sx];
  const ys = [y + by * sy, y + (by + bh) * sy];
  e[0] = Math.min(e[0], ...xs);
  e[1] = Math.min(e[1], ...ys);
  e[2] = Math.max(e[2], ...xs);
  e[3] = Math.max(e[3], ...ys);
  return e;
}
const FIR_BOX = [-100, -FIR_H - 6, 200, FIR_H + 26];
const BRUSH_BOX = [-72, -60, 144, 70];
// `fir`'s extent, the same numbers.
const firExt = (e, x, y, h, v) => growExt(e, x, y, (h / FIR_H) * (0.9 + (v % 2) * 0.16), h / FIR_H, FIR_BOX);
// A run's slots in order, as `grove` would give them.
function* runSlots(c, step, seed, keep) {
  for (let i = c * RUN; i < (c + 1) * RUN; i++) {
    const t = slot(i, step, seed, keep);
    if (t) yield t;
  }
}
const fir = (g, x, y, h, ti, v) => {
  const k = h / FIR_H;
  g.save();
  g.translate(x, y);
  g.scale(k * (0.9 + (v % 2) * 0.16), k);
  stamp(g, firSprite(ti, v));
  g.restore();
};

// ---------- Their cars, baked at rest ----------
function lac(g, x0, x1, y0, y1, seed = 3) {
  if (S.paint) S.paint.lacquer(g, x0, x1, y0, y1, seed, { panel: 76 });
  else {
    g.fillStyle = '#171a21';
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
}
function roof(g, x0, x1, y, seed) {
  g.fillStyle = vgrad(g, y - 7, y + 3, [[0, '#3a4252'], [1, '#14171d']]);
  g.beginPath();
  g.moveTo(x0 - 6, y + 3);
  g.quadraticCurveTo(x0 - 6, y - 6, x0 + 8, y - 7);
  g.lineTo(x1 - 8, y - 7);
  g.quadraticCurveTo(x1 + 6, y - 6, x1 + 6, y + 3);
  g.fill();
  if (S.paint) S.paint.snowLip(g, x0 - 4, x1 + 4, y - 6, seed, 3);
}
// Dec 5 (Adrian: "parcademy train looks cheap ... enhance everything, textures, lighting"): every car's running gear redone (mine): a wheel
// is an iron tyre lit on its upper left, its spokes blurred into rings by the speed (turning spokes at 620 a second strobe), a hub with a
// cap; a bogie an arch-bar frame, axle boxes, a leaf spring and bolster; under each body a sole bar, truss rods on queen posts, the brake
// cylinder and its reservoir; couplers and a brake hose out to the next car, a tail lamp on the last.
function wheel(g, x, y, r, gold = false) {
  g.fillStyle = '#06070a';
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = vgrad(g, y - r, y + r, [[0, '#2a303b'], [0.5, '#181c23'], [1, '#0b0d11']]);
  g.beginPath();
  g.arc(x, y, r - Math.max(1.6, r * 0.12), 0, TAU);
  g.fill();
  // The spokes at speed: soft rings, darker between them.
  for (const [u, a] of [[0.72, 0.28], [0.5, 0.18]]) {
    g.strokeStyle = `rgba(96,106,124,${a})`;
    g.lineWidth = Math.max(1, r * 0.12);
    g.beginPath();
    g.arc(x, y, r * u, 0, TAU);
    g.stroke();
  }
  g.strokeStyle = 'rgba(196,210,232,.5)';
  g.lineWidth = Math.max(0.8, r * 0.07);
  g.beginPath();
  g.arc(x, y, r - 0.6, Math.PI * 1.02, Math.PI * 1.62);
  g.stroke();
  g.strokeStyle = gold ? AU : 'rgba(120,130,148,.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y, r * 0.86, 0, TAU);
  g.stroke();
  g.fillStyle = '#2a2f38';
  g.beginPath();
  g.arc(x, y, r * 0.26, 0, TAU);
  g.fill();
  g.fillStyle = gold ? AU_HI : '#6a7384';
  g.beginPath();
  g.arc(x - r * 0.05, y - r * 0.05, r * 0.11, 0, TAU);
  g.fill();
}
function bogies(g, c) {
  for (const bx of [c.x0 + 70, c.x1 - 70]) {
    for (const dx of [-22, 22]) wheel(g, bx + dx, RY - 11, 11);
    // The arch-bar frame: a top bar bowed down to the axle boxes, a lower bar under them, the bolster across the middle.
    g.strokeStyle = '#0d0f14';
    g.lineWidth = 3.2;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(bx - 32, RY - 13);
    g.quadraticCurveTo(bx - 26, RY - 23, bx - 12, RY - 23);
    g.lineTo(bx + 12, RY - 23);
    g.quadraticCurveTo(bx + 26, RY - 23, bx + 32, RY - 13);
    g.moveTo(bx - 28, RY - 8);
    g.quadraticCurveTo(bx, RY - 2, bx + 28, RY - 8);
    g.stroke();
    g.strokeStyle = 'rgba(150,164,192,.35)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(bx - 30, RY - 15);
    g.quadraticCurveTo(bx - 25, RY - 24.4, bx - 12, RY - 24.4);
    g.lineTo(bx + 12, RY - 24.4);
    g.stroke();
    for (const dx of [-22, 22]) {
      g.fillStyle = '#1b1f27';
      g.fillRect(bx + dx - 4.5, RY - 16, 9, 9);
      g.fillStyle = 'rgba(160,174,200,.35)';
      g.fillRect(bx + dx - 4.5, RY - 16, 9, 1);
      g.fillStyle = '#0a0b0e';
      g.fillRect(bx + dx - 2, RY - 12.5, 4, 2);
    }
    // The leaf spring under the bolster, its leaves shortening down.
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? '#2c323d' : '#20252e';
      g.fillRect(bx - 9 + k * 1.5, RY - 21 + k * 2, 18 - k * 3, 2);
    }
    g.fillStyle = '#12151b';
    g.fillRect(bx - 12, RY - 25, 24, 4);
  }
}
// Under the body: the sole bar (closed cars; flats have their sill), truss rods on queen posts, the brake cylinder and reservoir.
function under(g, c) {
  if (c.top < RY - 40) {
    g.fillStyle = vgrad(g, RY - 27, RY - 19, [[0, '#2e3440'], [1, '#0c0e12']]);
    g.fillRect(c.x0 - 2, RY - 27, c.x1 - c.x0 + 4, 8);
    g.fillStyle = 'rgba(176,190,216,.35)';
    g.fillRect(c.x0 - 2, RY - 27, c.x1 - c.x0 + 4, 0.8);
    for (let x = c.x0 + 4; x < c.x1; x += 9) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x, RY - 22.4, 1.3, 1.3);
      g.fillStyle = 'rgba(170,184,210,.3)';
      g.fillRect(x, RY - 23, 1, 1);
    }
  }
  const a = c.x0 + 112;
  const b = c.x1 - 112;
  const q = [a + (b - a) * 0.3, b - (b - a) * 0.3];
  g.strokeStyle = '#0b0d11';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(a, RY - 20);
  g.lineTo(q[0], RY - 9);
  g.lineTo(q[1], RY - 9);
  g.lineTo(b, RY - 20);
  for (const x of q) {
    g.moveTo(x, RY - 20);
    g.lineTo(x, RY - 9);
  }
  g.stroke();
  g.strokeStyle = 'rgba(150,164,192,.22)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(q[0], RY - 9.8);
  g.lineTo(q[1], RY - 9.8);
  g.stroke();
  // The brake cylinder and the air reservoir hung between the queen posts.
  const m = (q[0] + q[1]) / 2;
  g.fillStyle = vgrad(g, RY - 19, RY - 11, [[0, '#2a303a'], [1, '#0b0d11']]);
  g.beginPath();
  g.roundRect(m - 34, RY - 19, 40, 8, 4);
  g.fill();
  g.beginPath();
  g.roundRect(m + 12, RY - 20, 16, 10, 2);
  g.fill();
  g.fillStyle = 'rgba(176,190,216,.3)';
  g.fillRect(m - 31, RY - 18.6, 34, 0.8);
}
// Couplers out to the next car (half the gap each, so the knuckles meet), a brake hose hanging between; the last car's tail lamp.
const gapOf = (c, side) => {
  const i = THEIR.indexOf(c);
  const n = THEIR[i + side];
  return n ? (side > 0 ? n.x0 - c.x1 : c.x0 - n.x1) : null;
};
function couplers(g, c) {
  for (const side of [-1, 1]) {
    const gap = gapOf(c, side);
    const ex = side > 0 ? c.x1 : c.x0;
    if (gap === null) {
      // The tail lamp on its bracket (its light is drawn live).
      g.fillStyle = '#0d0f14';
      g.fillRect(ex - 6, RY - 66, 3, 40);
      g.fillStyle = '#1e232c';
      g.beginPath();
      g.roundRect(ex - 13, RY - 76, 12, 12, 2);
      g.fill();
      g.fillStyle = '#c8402e';
      g.beginPath();
      g.arc(ex - 7, RY - 70, 3.4, 0, TAU);
      g.fill();
      continue;
    }
    const L = gap / 2 + 1;
    const tip = ex + side * L;
    g.fillStyle = '#0b0d11';
    g.fillRect(Math.min(ex, tip), RY - 28, Math.abs(tip - ex), 5);
    g.fillStyle = 'rgba(160,174,200,.3)';
    g.fillRect(Math.min(ex, tip), RY - 28, Math.abs(tip - ex), 0.8);
    g.fillStyle = '#1b1f27';
    g.fillRect(tip - (side > 0 ? 6 : 0), RY - 31, 6, 10);
    g.fillStyle = '#12151b';
    g.fillRect(ex - (side > 0 ? 0 : 8), RY - 34, 8, 14);
    // The brake hose, sagging to its glad hand at the middle.
    g.strokeStyle = '#0a0b0e';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(ex + side * 4, RY - 22);
    g.quadraticCurveTo(ex + side * L * 0.4, RY - 6, tip, RY - 15);
    g.stroke();
  }
}
function frameSill(g, c, top) {
  g.fillStyle = vgrad(g, top, top + 16, [[0, '#2f343e'], [1, '#0e1014']]);
  g.fillRect(c.x0, top, c.x1 - c.x0, 16);
  g.fillStyle = 'rgba(160,172,196,.4)';
  g.fillRect(c.x0, top + 1, c.x1 - c.x0, 1);
  for (let x = c.x0 + 6; x < c.x1; x += 10) {
    g.fillStyle = 'rgba(160,172,196,.35)';
    g.fillRect(x, top + 11, 1.2, 1.2);
  }
}
function crateBox(g, x, w, y, h, k) {
  if (S.paint) return S.paint.piece(g, x, w, y, h, k);
  g.fillStyle = '#5f4a31';
  g.fillRect(x, y, w, h);
}
export const usePainter = (o) => (S.paint = o);
const LOADS = ['plank', 'crown', 'academy', 'wine', 'strong', 'plank', 'keg', 'crown'];
// The body's foot sinks into shade (Nov 28, latest: the cars sat on the line like cut-outs).
function footShade(g, c, top) {
  g.fillStyle = vgrad(g, top, RY - 12, [[0, 'rgba(4,6,12,0)'], [0.55, 'rgba(4,6,12,.18)'], [1, 'rgba(4,6,12,.55)']]);
  g.fillRect(c.x0, top, c.x1 - c.x0, RY - 12 - top);
}
// A handcart on Kalpe's flatcar (k its size, at deck y d): a plank bed on two big spoked wheels, a red top rail, its shafts resting forward
// on the deck, straw bundles and a sack in it, chocks at the wheel, ropes down to the deck; the lamp's pole stands in its load.
function handcart(g, cx, d, k, seed) {
  const r = seeded(seed);
  const W = 21 * k;
  const ay = d - W;
  const b0 = ay - 3 * k;
  const b1 = b0 - 15 * k;
  const xl = cx - 46 * k;
  const xr = cx + 40 * k;
  // The shafts, forward and down to the deck (the far one a shade darker).
  g.lineCap = 'round';
  for (const [dy, c] of [[-2, '#2a1c12'], [0, '#4a3220']]) {
    g.strokeStyle = c;
    g.lineWidth = 3.2 * k;
    g.beginPath();
    g.moveTo(xl + 6 * k, b0 - 4 * k + dy);
    g.lineTo(cx - 104 * k, d - 2 + dy);
    g.stroke();
  }
  g.lineCap = 'butt';
  // The load: straw bundles tied at the waist and a sack, heaped over the bed.
  for (let i = 0; i < 4; i++) {
    const x = xl + 10 * k + i * 21 * k + r() * 4;
    const y = b1 - 4 * k - (i % 2) * 5 * k;
    g.fillStyle = i === 2 ? '#7a6a52' : '#a08452';
    g.beginPath();
    g.ellipse(x, y, 12 * k, 8 * k, -0.1 + r() * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(40,26,12,.45)';
    g.fillRect(x - 1, y - 8 * k, 2, 16 * k);
    g.fillStyle = 'rgba(206,218,236,.6)';
    g.beginPath();
    g.ellipse(x - 2, y - 6.5 * k, 7 * k, 2 * k, 0, Math.PI, TAU);
    g.fill();
  }
  // The bed: planks, the red top rail, iron corner straps.
  g.fillStyle = '#3e2a1a';
  g.fillRect(xl, b1, xr - xl, b0 - b1);
  for (let y = b1 + 5 * k; y < b0; y += 5 * k) {
    g.fillStyle = 'rgba(16,10,6,.6)';
    g.fillRect(xl, y, xr - xl, 0.8);
  }
  g.fillStyle = '#7a2a1e';
  g.fillRect(xl - 2, b1 - 2.5 * k, xr - xl + 4, 3 * k);
  g.fillStyle = 'rgba(255,200,160,.25)';
  g.fillRect(xl - 2, b1 - 2.5 * k, xr - xl + 4, 0.8);
  for (const x of [xl, xr - 3 * k]) {
    g.fillStyle = '#1c1f25';
    g.fillRect(x, b1, 3 * k, b0 - b1);
  }
  // The wheel: iron tyre, wooden felloe, ten spokes, the hub; chocks either side.
  g.fillStyle = '#1c1f25';
  g.beginPath();
  g.arc(cx, ay, W, 0, TAU);
  g.fill();
  g.fillStyle = '#5a3f26';
  g.beginPath();
  g.arc(cx, ay, W - 2 * k, 0, TAU);
  g.fill();
  g.fillStyle = '#0d0f13';
  g.beginPath();
  g.arc(cx, ay, W - 5 * k, 0, TAU);
  g.fill();
  g.strokeStyle = '#6b4a2c';
  g.lineWidth = 2 * k;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.15;
    g.moveTo(cx + Math.cos(a) * 3 * k, ay + Math.sin(a) * 3 * k);
    g.lineTo(cx + Math.cos(a) * (W - 4 * k), ay + Math.sin(a) * (W - 4 * k));
  }
  g.stroke();
  g.fillStyle = '#2a2d33';
  g.beginPath();
  g.arc(cx, ay, 4 * k, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(200,214,236,.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, ay, W - 0.5, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  for (const dx of [-1, 1]) {
    g.fillStyle = '#14171d';
    g.beginPath();
    g.moveTo(cx + dx * W * 0.55, d);
    g.lineTo(cx + dx * (W * 0.55 + 9 * k), d);
    g.lineTo(cx + dx * W * 0.55, d - 6 * k);
    g.fill();
  }
  // The lamp's pole, and ropes from the bed's corners down to the deck.
  g.fillStyle = '#7a2a1e';
  g.fillRect(cx - 1.5, d - CART_H * k - 2, 3, CART_H * k - (d - b1) + 4);
  g.strokeStyle = 'rgba(176,150,104,.7)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(xl + 2, b1);
  g.lineTo(xl - 16 * k, d);
  g.moveTo(xr - 2, b1);
  g.lineTo(xr + 16 * k, d);
  g.stroke();
}
// Coal heaped over a rim at y between x0 and x1, about h high: lumps catching the moon on their tops, snow lying in the hollows.
function coalHeap(g, x0, x1, y, h, seed) {
  const r = seeded(seed);
  const heap = [];
  for (let x = x0 + 4; x <= x1 - 4; x += 10) {
    const u = (x - x0) / (x1 - x0);
    heap.push([x, y + 3 - Math.pow(Math.sin(u * Math.PI), 0.55) * (h + 6 * Math.sin(u * 9)) - r() * 4]);
  }
  g.fillStyle = '#090b10';
  g.beginPath();
  g.moveTo(x0 + 2, y + 6);
  for (const [x, yy] of heap) g.lineTo(x, yy);
  g.lineTo(x1 - 2, y + 6);
  g.fill();
  for (let k = 0; k < (x1 - x0) / 8; k++) {
    const [x, yy] = heap[Math.floor(r() * heap.length)];
    const dy = r() * (y + 4 - yy);
    const w = 3 + r() * 5;
    g.fillStyle = r() < 0.55 ? 'rgba(130,146,180,.2)' : 'rgba(0,0,0,.5)';
    g.beginPath();
    g.moveTo(x - w, yy + dy + 2);
    g.lineTo(x - w * 0.2, yy + dy - w * 0.6);
    g.lineTo(x + w, yy + dy + 1);
    g.fill();
  }
  g.fillStyle = 'rgba(196,210,232,.6)';
  for (let i = 1; i < heap.length - 1; i++) {
    if (r() < 0.35) continue;
    const [x, yy] = heap[i];
    g.beginPath();
    g.ellipse(x - 2, yy + 1.5, 4 + r() * 6, 1.5 + r(), -0.1, 0, TAU);
    g.fill();
  }
}
// Parcademy's mark in gilt (the road flag's laurel round a cream point, art.js bannerSprite): two sprays of leaves, tied at the foot.
function laurel(g, cx, cy, R) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + s * (0.35 + i * 0.36);
      const x = cx + Math.cos(a) * R;
      const y = cy + Math.sin(a) * R;
      g.fillStyle = i % 2 ? AU : AU_HI;
      g.beginPath();
      g.ellipse(x, y, R * 0.24, R * 0.1, a + (s * Math.PI) / 2 + s * 0.5, 0, TAU);
      g.fill();
    }
  }
  g.fillStyle = AU_HI;
  g.beginPath();
  g.arc(cx, cy + R * 0.95, R * 0.12, 0, TAU);
  g.fill();
  g.fillStyle = '#f2e2b0';
  g.beginPath();
  g.moveTo(cx, cy - R * 0.5);
  g.lineTo(cx + R * 0.3, cy);
  g.lineTo(cx, cy + R * 0.5);
  g.lineTo(cx - R * 0.3, cy);
  g.fill();
  g.fillStyle = 'rgba(80,58,20,.5)';
  g.beginPath();
  g.moveTo(cx, cy - R * 0.5);
  g.lineTo(cx + R * 0.3, cy);
  g.lineTo(cx, cy + R * 0.5);
  g.fill();
}
const carSprite = (c) =>
  sprite(`st-car4-${c.k}`, [c.x0 - 50, c.top - 120, c.x1 - c.x0 + 100, RY - c.top + 130], (g) => {
    if (c.k !== 'engine') couplers(g, c);
    paintCar(g, c);
    if (c.k !== 'engine') {
      under(g, c);
      bogies(g, c);
    }
  });
function paintCar(g, c) {
  {
    if (c.k === 'rods') {
      frameSill(g, c, c.top);
      const [a, b, top] = STACK;
      let i = 0;
      for (const [y, h] of [[top + 44, 44], [top, 44]]) {
        let x = a + (i % 2 ? 18 : 0);
        if (i % 2) crateBox(g, a, 18, y, h, 'plank');
        while (x < b - 10) {
          const w = Math.min(b - x, 56 + ((x * 7) % 40));
          crateBox(g, x, w, y, h, LOADS[(i * 3 + Math.round(x / 50)) % LOADS.length]);
          x += w;
        }
        i++;
      }
      g.fillStyle = vgrad(g, top, c.top, [[0, 'rgba(4,6,12,0)'], [1, 'rgba(4,6,12,.4)']]);
      g.fillRect(a, top, b - a, c.top - top);
      for (let x = b + 30; x < c.x1 - 20; x += 64) {
        g.fillStyle = '#0c0e12';
        g.fillRect(x, c.top - 30, 5, 30);
        g.fillStyle = 'rgba(150,160,180,.3)';
        g.fillRect(x, c.top - 30, 1, 30);
      }
    } else if (c.k === 'kalpe') {
      // A flatcar of two handcarts, chocked and lashed down (Adrian: carts, "matches well on kalpe area").
      frameSill(g, c, c.top);
      for (const [x, k] of CARTS) handcart(g, x, c.top, k, Math.round(x));
    } else if (c.k === 'coal') {
      // An open coal car: plated sides with ribs and a rolled rim, the coal heaped over it, snow on the heap.
      lac(g, c.x0, c.x1, c.top, RY - 22, 31);
      for (let x = c.x0 + 34; x < c.x1 - 20; x += 72) {
        g.fillStyle = 'rgba(6,8,12,.55)';
        g.fillRect(x, c.top + 6, 6, RY - 28 - c.top);
        g.fillStyle = 'rgba(160,172,196,.22)';
        g.fillRect(x, c.top + 6, 1.2, RY - 28 - c.top);
      }
      footShade(g, c, c.top + 24);
      coalHeap(g, c.x0, c.x1, c.top, 22, 611);
      g.fillStyle = vgrad(g, c.top - 2, c.top + 6, [[0, '#4a5262'], [1, '#14171d']]);
      g.beginPath();
      g.roundRect(c.x0 - 3, c.top - 2, c.x1 - c.x0 + 6, 7, 3);
      g.fill();
      if (S.paint) S.paint.snowLip(g, c.x0, c.x1, c.top - 1, 32, 2);
    } else if (c.k === 'logs') {
      // A log car: iron stakes, three rows of logs end to end, staggered and stepping in, sawn faces at the ends, chains over, snow on top.
      frameSill(g, c, c.top);
      const r = seeded(733);
      const LH = 21;
      for (let row = 0; row < 3; row++) {
        const y1 = c.top - row * (LH - 2);
        const y0 = y1 - LH;
        const x = c.x0 + 8 + row * 14;
        const end = c.x1 - 8 - row * 8;
        const cut = x + (end - x) * (0.38 + r() * 0.24);
        for (const [a, b] of [[x, cut - 2], [cut + 2, end]]) {
          g.fillStyle = vgrad(g, y0, y1, [[0, '#6a5034'], [0.35, '#4c3824'], [1, '#1e150d']]);
          g.beginPath();
          g.roundRect(a, y0, b - a, LH, 9);
          g.fill();
          for (let k = 0; k < (b - a) / 9; k++) {
            g.fillStyle = r() < 0.5 ? 'rgba(20,12,6,.5)' : 'rgba(150,120,84,.22)';
            g.fillRect(a + 6 + r() * (b - a - 12), y0 + 3 + r() * (LH - 7), 5 + r() * 16, 1.1);
          }
          for (const ex of [a + 3.5, b - 3.5]) {
            g.fillStyle = '#b48d5e';
            g.beginPath();
            g.ellipse(ex, y0 + LH / 2, 3.6, LH / 2 - 1, 0, 0, TAU);
            g.fill();
            g.strokeStyle = 'rgba(90,62,34,.6)';
            g.lineWidth = 0.7;
            g.beginPath();
            g.ellipse(ex, y0 + LH / 2, 1.8, LH / 4, 0, 0, TAU);
            g.stroke();
          }
        }
      }
      const top = c.top - 2 * (LH - 2) - LH;
      g.fillStyle = 'rgba(204,216,236,.65)';
      g.beginPath();
      g.moveTo(c.x0 + 40, top + 5);
      for (let x = c.x0 + 40; x <= c.x1 - 34; x += 12) g.lineTo(x, top + 1 - Math.abs(Math.sin(x * 0.05)) * 3);
      g.lineTo(c.x1 - 34, top + 5);
      g.fill();
      for (const x of [c.x0 + 14, (c.x0 + c.x1) / 2, c.x1 - 14]) {
        g.fillStyle = '#0c0e12';
        g.fillRect(x - 2.5, top - 4, 5, c.top - top + 4);
        g.fillStyle = 'rgba(150,160,180,.3)';
        g.fillRect(x - 2.5, top - 4, 1, c.top - top + 4);
      }
      g.strokeStyle = 'rgba(120,128,142,.85)';
      g.lineWidth = 1.4;
      g.setLineDash([2.5, 1.5]);
      for (const x of [c.x0 + 130, c.x1 - 140]) {
        g.beginPath();
        g.moveTo(x - 8, c.top);
        g.quadraticCurveTo(x, top - 10, x + 8, c.top);
        g.stroke();
      }
      g.setLineDash([]);
    } else if (c.k === 'euan') {
      lac(g, c.x0, c.x1, c.top, RY - 22, 23);
      for (let x = c.x0 + 12; x < c.x1 - 6; x += 9)
        for (const y of [c.top + 3, RY - 27]) {
          g.fillStyle = 'rgba(170,182,206,.35)';
          g.fillRect(x, y, 1.3, 1.3);
        }
      // The ports: hooded slits in riveted frames, warm light inside (lit live in drawSideOver).
      for (const x of [c.x0 + 90, c.x1 - 160]) {
        g.fillStyle = '#20242c';
        g.beginPath();
        g.roundRect(x - 4, c.top + 22, 68, 20, 4);
        g.fill();
        g.fillStyle = '#6a4a22';
        g.fillRect(x + 6, c.top + 30, 48, 5);
        g.fillStyle = '#e8b866';
        g.fillRect(x + 10, c.top + 31, 40, 2);
        g.fillStyle = 'rgba(160,172,196,.35)';
        g.fillRect(x - 4, c.top + 22, 68, 1);
        g.fillStyle = '#2d323c';
        g.fillRect(x + 2, c.top + 26, 56, 3);
      }
      const cx = (c.x0 + c.x1) / 2;
      g.fillStyle = '#dcb873';
      g.beginPath();
      g.moveTo(cx - 14, c.top + 66);
      g.lineTo(cx - 14, c.top + 52);
      g.lineTo(cx - 7, c.top + 60);
      g.lineTo(cx, c.top + 48);
      g.lineTo(cx + 7, c.top + 60);
      g.lineTo(cx + 14, c.top + 52);
      g.lineTo(cx + 14, c.top + 66);
      g.fill();
      footShade(g, c, c.top + 30);
      roof(g, c.x0, c.x1, c.top, 24);
      g.fillStyle = '#a8843f';
      g.fillRect(c.x1 - 70, c.top - 18, 2, 14);
      g.fillRect(c.x1 - 8, c.top - 18, 2, 14);
      g.fillRect(c.x1 - 70, c.top - 18, 64, 2);
      crateBox(g, c.x0 + 8, 46, c.top - 34, 30, 'strong');
    } else if (c.k === 'tender') paintTender(g, c);
    else paintEngine(g);
  }
}
// ---------- Their engine and tender (Dec 5, Adrian: "looks cheap ... specially the car at the front, driver car"; all of it mine) ----------
// A ten-wheeler in Parcademy's black and gilt, facing right: the cab with its lit window, the driver, the open gangway with the fire low
// in it, their laurel on the cab side; a boiler lit along its crown by the moon, gilt lagging bands, a handrail on stanchions, the steam
// and sand domes, the safety valves; a graphite smokebox with its door, the stack with a gilt crown, the headlamp in its housing; the
// footplate with its valance, the cylinder and valve chest, the slide bars; the pilot of bars, the buffer beam, a pennant (live). The
// drivers' cranks, counterweights and rods turn live (engineLive); their spokes are blurred like every wheel at this speed.
const E0 = ENG.x0;
const E1 = ENG.x1;
const CAB1 = E0 + 124;
const BY = RY - 104;
const BR = 34;
const SMK = [E1 - 128, E1 - 56];
const FP = RY - 62;
const DRV = [E0 + 186, E0 + 264, E0 + 342];
const DR = 27;
const DY = RY - DR;
const LEAD = [E1 - 120, E1 - 74];
const CYL = [E1 - 152, E1 - 94, RY - 50, RY - 26];
const STK = E1 - 96;
const STK_TOP = BY - BR - 50;
const HEAD = [E1 - 58, BY - BR - 13];
const FIRE = [E0 + 140, FP + 12];
function paintEngine(g) {
  const top = ENG.top;
  // The frame between the drivers and under the boiler, dark, with the firebox's ash pan glowing low (lit live).
  g.fillStyle = '#08090c';
  g.fillRect(CAB1 - 8, BY + BR - 6, SMK[1] - CAB1, FP - (BY + BR) + 16);
  g.fillRect(E0 + 120, FP, E1 - E0 - 150, 26);
  g.fillStyle = vgrad(g, FP + 4, FP + 24, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.55)']]);
  g.fillRect(FIRE[0] - 18, FP + 4, 40, 20);
  // The trailing wheel under the cab and the leading truck's two (blurred, baked); the drivers are baked too, their cranks live.
  wheel(g, E0 + 62, RY - 15, 15);
  for (const x of LEAD) wheel(g, x, RY - 14, 14);
  for (const x of DRV) wheel(g, x, DY, DR, true);
  // The leading truck's frame and the trailing wheel's box.
  g.fillStyle = '#12151b';
  g.fillRect(LEAD[0] - 18, RY - 22, LEAD[1] - LEAD[0] + 36, 5);
  g.fillRect(E0 + 50, RY - 24, 24, 6);
  // The boiler: a drum lit along its crown, the moon's line, dark under; ground light cool on its belly.
  const bx0 = CAB1;
  const bx1 = SMK[0] + 4;
  g.fillStyle = vgrad(g, BY - BR, BY + BR, [[0, '#2a303b'], [0.1, '#56627a'], [0.2, '#2e3542'], [0.55, '#14171d'], [0.88, '#0a0b0e'], [1, '#1a2030']]);
  g.fillRect(bx0, BY - BR, bx1 - bx0, BR * 2);
  g.fillStyle = 'rgba(214,226,246,.5)';
  g.fillRect(bx0 + 4, BY - BR + 3.5, bx1 - bx0 - 8, 1.2);
  // Lagging bands in gilt, each lit where it crosses the crown.
  for (let x = bx0 + 34; x < bx1 - 10; x += 58) {
    g.fillStyle = vgrad(g, BY - BR, BY + BR, [[0, '#6a5426'], [0.14, '#f0d48c'], [0.3, AU], [0.7, '#5a4520'], [1, '#2a2010']]);
    g.fillRect(x, BY - BR, 4, BR * 2);
  }
  // Panel seams and rivet rows between the bands, faint.
  for (let x = bx0 + 8; x < bx1; x += 7) {
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x, BY + 10, 1.2, 1.2);
    g.fillStyle = 'rgba(160,174,200,.2)';
    g.fillRect(x, BY + 9.4, 1, 1);
  }
  // The handrail on its stanchions.
  for (let x = bx0 + 18; x < SMK[1] - 6; x += 52) {
    g.fillStyle = '#20252e';
    g.fillRect(x - 1, BY - 14, 2, 6);
  }
  g.fillStyle = '#9aa6ba';
  g.fillRect(bx0 + 6, BY - 15, SMK[1] - bx0 - 12, 1.6);
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(bx0 + 6, BY - 15, SMK[1] - bx0 - 12, 0.6);
  // The smokebox: graphite, a touch wider, a riveted ring at each end, its door seen nearly edge on.
  const sr = BR + 3;
  g.fillStyle = vgrad(g, BY - sr, BY + sr, [[0, '#262a31'], [0.1, '#4c525e'], [0.22, '#262a31'], [0.6, '#121418'], [1, '#08090b']]);
  g.beginPath();
  g.roundRect(SMK[0], BY - sr, SMK[1] - SMK[0], sr * 2, [6, 2, 2, 6]);
  g.fill();
  for (const x of [SMK[0] + 3, SMK[1] - 6]) {
    g.fillStyle = '#0a0b0e';
    g.fillRect(x, BY - sr, 3, sr * 2);
    for (let y = BY - sr + 4; y < BY + sr - 2; y += 6) {
      g.fillStyle = 'rgba(170,184,210,.35)';
      g.fillRect(x + 0.8, y, 1.2, 1.2);
    }
  }
  // The door: a dished disc, a gilt rim, its hinge straps and the dart in its middle.
  g.fillStyle = vgrad(g, BY - sr, BY + sr, [[0, '#3c424e'], [0.3, '#1c1f25'], [1, '#08090b']]);
  g.beginPath();
  g.ellipse(SMK[1], BY, 9, sr - 2, 0, 0, TAU);
  g.fill();
  g.strokeStyle = AU;
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(SMK[1], BY, 9, sr - 2, 0, 0, TAU);
  g.stroke();
  g.fillStyle = '#5a616e';
  for (const dy of [-16, 14]) g.fillRect(SMK[1] - 2, BY + dy, 10, 2.4);
  g.fillStyle = AU_HI;
  g.beginPath();
  g.arc(SMK[1] + 4, BY, 3, 0, TAU);
  g.fill();
  // The domes on the boiler's crown: black, a gilt foot shaped to the curve and a gilt cap; the safety valves in brass near the cab.
  for (const [x, w, h] of [[E0 + 236, 34, 24], [E0 + 330, 26, 17]]) {
    g.fillStyle = vgrad(g, BY - BR - h, BY - BR + 6, [[0, '#4a5468'], [0.35, '#1e232c'], [1, '#0b0c0f']]);
    g.beginPath();
    g.moveTo(x - w / 2 - 6, BY - BR + 4);
    g.quadraticCurveTo(x - w / 2, BY - BR, x - w / 2 + 1, BY - BR - h * 0.6);
    g.quadraticCurveTo(x - w / 2 + 2, BY - BR - h, x, BY - BR - h);
    g.quadraticCurveTo(x + w / 2 - 2, BY - BR - h, x + w / 2 - 1, BY - BR - h * 0.6);
    g.quadraticCurveTo(x + w / 2, BY - BR, x + w / 2 + 6, BY - BR + 4);
    g.fill();
    g.fillStyle = AU;
    g.fillRect(x - w / 2 - 3, BY - BR - 1, w + 6, 3);
    g.fillStyle = AU_HI;
    g.beginPath();
    g.ellipse(x, BY - BR - h + 1, w * 0.3, 2.6, 0, Math.PI, TAU);
    g.fill();
    g.fillStyle = 'rgba(220,232,250,.45)';
    g.fillRect(x - w / 2 + 3, BY - BR - h * 0.7, 2, h * 0.5);
    if (S.paint) S.paint.snowLip(g, x - w * 0.3, x + w * 0.3, BY - BR - h + 2, 900 + x, 2);
  }
  for (const dx of [0, 9]) {
    g.fillStyle = AU;
    g.fillRect(CAB1 + 20 + dx, BY - BR - 12, 5, 12);
    g.fillStyle = AU_HI;
    g.fillRect(CAB1 + 19 + dx, BY - BR - 14, 7, 2.4);
  }
  // The stack: a flared base on the smokebox, a tapered barrel, a gilt crown.
  const st = BY - sr;
  g.fillStyle = vgrad(g, STK_TOP, st, [[0, '#3a404c'], [0.5, '#17191e'], [1, '#0b0c0f']]);
  g.beginPath();
  g.moveTo(STK - 20, st + 3);
  g.quadraticCurveTo(STK - 11, st, STK - 10, st - 12);
  g.lineTo(STK - 12, STK_TOP + 8);
  g.lineTo(STK - 16, STK_TOP + 2);
  g.lineTo(STK + 16, STK_TOP + 2);
  g.lineTo(STK + 12, STK_TOP + 8);
  g.lineTo(STK + 10, st - 12);
  g.quadraticCurveTo(STK + 11, st, STK + 20, st + 3);
  g.fill();
  g.fillStyle = 'rgba(214,226,246,.35)';
  g.fillRect(STK - 8, STK_TOP + 10, 2, st - STK_TOP - 22);
  g.fillStyle = AU;
  g.fillRect(STK - 17, STK_TOP, 34, 3);
  g.fillRect(STK - 12, STK_TOP + 7, 24, 2);
  g.fillStyle = AU_HI;
  g.fillRect(STK - 17, STK_TOP, 34, 1);
  g.fillStyle = '#050608';
  g.beginPath();
  g.ellipse(STK, STK_TOP + 0.5, 15, 2.6, 0, 0, TAU);
  g.fill();
  if (S.paint) S.paint.snowLip(g, SMK[0] + 8, STK - 24, st + 2, 941, 2);
  // The headlamp: a deep housing on a bracket, its lens forward (its light is live).
  // Its saddle, down onto the smokebox's crown.
  g.fillStyle = '#0d0f13';
  g.beginPath();
  g.moveTo(HEAD[0] - 20, HEAD[1] + 9);
  g.lineTo(HEAD[0] - 4, HEAD[1] + 9);
  g.lineTo(HEAD[0] - 2, st + 4);
  g.lineTo(HEAD[0] - 22, st + 4);
  g.fill();
  g.fillStyle = vgrad(g, HEAD[1] - 10, HEAD[1] + 10, [[0, '#3a414e'], [1, '#0e1014']]);
  g.beginPath();
  g.roundRect(HEAD[0] - 24, HEAD[1] - 10, 24, 20, [5, 2, 2, 5]);
  g.fill();
  g.fillStyle = AU;
  g.fillRect(HEAD[0] - 2, HEAD[1] - 10, 3, 20);
  g.fillStyle = '#fff0c8';
  g.beginPath();
  g.ellipse(HEAD[0] + 1, HEAD[1], 2.4, 7, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#1a1d23';
  g.fillRect(HEAD[0] - 26, HEAD[1] - 13, 22, 4);
  // The cab: lacquer, a deep roof with its overhang, the window lit with the driver at it, the open gangway with the fire low inside.
  lac(g, E0, CAB1, top + 6, FP + 10, 27);
  g.fillStyle = '#060709';
  g.beginPath();
  g.roundRect(E0 + 12, top + 22, 30, FP - top - 14, [10, 10, 0, 0]);
  g.fill();
  g.fillStyle = vgrad(g, FP - 40, FP - 4, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,140,60,.75)']]);
  g.fillRect(E0 + 14, FP - 40, 26, 36);
  g.fillStyle = '#2a1408';
  g.fillRect(E0 + 14, FP - 6, 26, 6);
  for (const x of [E0 + 9, E0 + 45]) {
    g.fillStyle = AU;
    g.fillRect(x, top + 30, 2, FP - top - 24);
  }
  const wx = E0 + 60;
  const wy = top + 20;
  g.fillStyle = vgrad(g, wy, wy + 34, [[0, '#ffd890'], [1, '#c87a32']]);
  g.beginPath();
  g.roundRect(wx, wy, 46, 34, [12, 12, 2, 2]);
  g.fill();
  // The driver at the window, side on, his cap, his hand on the brake.
  g.fillStyle = '#16100a';
  g.beginPath();
  g.arc(wx + 30, wy + 17, 7.5, 0, TAU);
  g.fill();
  g.fillRect(wx + 22, wy + 22, 18, 12);
  g.fillRect(wx + 21, wy + 9, 17, 3);
  g.fillRect(wx + 33, wy + 9, 8, 1.6);
  g.fillStyle = 'rgba(80,40,10,.4)';
  g.fillRect(wx, wy + 26, 46, 8);
  g.strokeStyle = AU;
  g.lineWidth = 1.4;
  g.beginPath();
  g.roundRect(wx, wy, 46, 34, [12, 12, 2, 2]);
  g.moveTo(wx + 23, wy);
  g.lineTo(wx + 23, wy + 34);
  g.stroke();
  if (S.paint) S.paint.snowLip(g, wx - 2, wx + 48, wy + 35, 951, 1.6);
  laurel(g, wx + 23, FP - 16, 10);
  // The roof: an arched top with a long overhang both ways, a vent on it, snow lying on it.
  g.fillStyle = vgrad(g, top - 8, top + 8, [[0, '#4a5466'], [0.4, '#22262e'], [1, '#0c0e12']]);
  g.beginPath();
  g.moveTo(E0 - 12, top + 8);
  g.quadraticCurveTo(E0 - 12, top - 4, E0 + 8, top - 7);
  g.quadraticCurveTo((E0 + CAB1) / 2, top - 12, CAB1 - 2, top - 7);
  g.quadraticCurveTo(CAB1 + 14, top - 4, CAB1 + 14, top + 8);
  g.fill();
  g.fillStyle = AU;
  g.fillRect(E0 - 10, top + 6, CAB1 - E0 + 22, 1.6);
  g.fillStyle = '#1a1e26';
  g.fillRect(E0 + 50, top - 18, 30, 9);
  if (S.paint) {
    S.paint.snowLip(g, E0 + 50, E0 + 80, top - 18, 961, 2);
    S.paint.snowLip(g, E0 - 8, CAB1 + 10, top - 8, 962, 3);
  }
  // The footplate along the engine's side, its valance with a gilt edge, steps down at the cab and the front.
  g.fillStyle = vgrad(g, FP - 2, FP + 8, [[0, '#4a5262'], [0.3, '#1a1e26'], [1, '#0a0b0e']]);
  g.fillRect(CAB1 - 4, FP - 2, E1 - CAB1 - 10, 10);
  g.fillStyle = AU;
  g.fillRect(CAB1 - 4, FP + 6, E1 - CAB1 - 10, 1.2);
  if (S.paint) S.paint.snowLip(g, CAB1, E1 - 20, FP - 2, 971, 2);
  for (const x of [CAB1 + 2, E1 - 30]) {
    g.fillStyle = '#0c0e12';
    g.fillRect(x, FP + 8, 2, 16);
    g.fillRect(x - 4, FP + 22, 12, 2.4);
  }
  // The cylinder and valve chest, gilt end bands, the drain cocks under it; the slide bars back from it.
  const [cx0, cx1, cy0, cy1] = CYL;
  g.fillStyle = vgrad(g, cy0 - 10, cy1, [[0, '#3c4352'], [0.3, '#1d212a'], [1, '#090a0d']]);
  g.beginPath();
  g.roundRect(cx0 + 4, cy0 - 10, cx1 - cx0 - 8, 12, 3);
  g.fill();
  g.beginPath();
  g.roundRect(cx0, cy0, cx1 - cx0, cy1 - cy0, 6);
  g.fill();
  g.fillStyle = 'rgba(214,226,246,.4)';
  g.fillRect(cx0 + 6, cy0 + 3, cx1 - cx0 - 12, 1);
  // Its covers domed at both ends, the front one with a gilt boss.
  for (const [x, d] of [[cx0, -1], [cx1, 1]]) {
    g.fillStyle = '#16191f';
    g.beginPath();
    g.ellipse(x, (cy0 + cy1) / 2, 4, (cy1 - cy0) / 2 - 1, 0, d > 0 ? -Math.PI / 2 : Math.PI / 2, d > 0 ? Math.PI / 2 : Math.PI * 1.5);
    g.fill();
  }
  g.fillStyle = AU_HI;
  g.beginPath();
  g.arc(cx1 + 2, (cy0 + cy1) / 2, 2, 0, TAU);
  g.fill();
  for (const x of [cx0 + 2, cx1 - 6]) {
    g.fillStyle = AU;
    g.fillRect(x, cy0 + 1, 4, cy1 - cy0 - 2);
  }
  g.fillStyle = '#0a0b0e';
  for (const x of [cx0 + 14, cx1 - 18]) g.fillRect(x, cy1, 3, 5);
  const gy = (cy0 + cy1) / 2;
  g.fillStyle = '#5a6272';
  g.fillRect(SLIDE[0], gy - 5, cx0 - SLIDE[0], 2);
  g.fillRect(SLIDE[0], gy + 4, cx0 - SLIDE[0], 2);
  g.fillStyle = '#12151b';
  g.fillRect(SLIDE[0] - 4, gy - 8, 5, 16);
  // The buffer beam in black and gilt, a buffer, the coupler, and the pilot of slanted bars down to the rail.
  g.fillStyle = '#121418';
  g.fillRect(E1 - 58, FP + 4, 30, 18);
  g.fillStyle = AU;
  g.fillRect(E1 - 58, FP + 5, 30, 1.2);
  g.fillRect(E1 - 58, FP + 19, 30, 1.2);
  g.fillStyle = '#20242c';
  g.fillRect(E1 - 28, FP + 9, 10, 6);
  g.fillStyle = vgrad(g, FP + 4, FP + 20, [[0, '#6a7384'], [1, '#1a1d23']]);
  g.beginPath();
  g.roundRect(E1 - 20, FP + 4, 5, 16, 2);
  g.fill();
  g.fillStyle = '#0b0c0f';
  g.beginPath();
  g.moveTo(E1 - 58, FP + 22);
  g.lineTo(E1 - 22, FP + 22);
  g.lineTo(E1 + 8, RY - 2);
  g.lineTo(E1 - 58, RY - 2);
  g.fill();
  g.strokeStyle = '#3a414e';
  g.lineWidth = 1.4;
  g.beginPath();
  // The bars run down parallel to its slope to the rail.
  const ph = RY - 3 - (FP + 23);
  for (let x = E1 - 54; x < E1 - 22; x += 6.5) {
    g.moveTo(x, FP + 23);
    g.lineTo(x + (ph * 30) / 28, RY - 3);
  }
  g.stroke();
  g.fillStyle = 'rgba(206,218,238,.5)';
  g.fillRect(E1 - 58, RY - 4, 64, 1.4);
}
// The slide bars run from the cylinder back to here; the main rod drives the middle driver.
const SLIDE = [DRV[2] + 2];
const CRANK = 11;
const MAIN = 108;
function paintTender(g, c) {
  const top = c.top;
  // Its tank: one lacquer panel lined in gilt, a flared coping, the coal heaped over it, the tool locker and a ladder at its back end.
  lac(g, c.x0, c.x1, top + 8, RY - 22, 25);
  footShade(g, c, top + 30);
  coalHeap(g, c.x0 + 58, c.x1 - 4, top, 26, 613);
  g.fillStyle = vgrad(g, top - 2, top + 9, [[0, '#566074'], [0.4, '#1d222b'], [1, '#0c0e12']]);
  g.beginPath();
  g.moveTo(c.x0 - 4, top - 2);
  g.lineTo(c.x1 + 4, top - 2);
  g.lineTo(c.x1, top + 9);
  g.lineTo(c.x0, top + 9);
  g.fill();
  g.fillStyle = AU;
  g.fillRect(c.x0 - 2, top + 7, c.x1 - c.x0 + 4, 1.3);
  if (S.paint) S.paint.snowLip(g, c.x0 - 3, c.x0 + 60, top - 2, 614, 3);
  // The tool locker: lacquer, a gilt edge, a hasp.
  g.fillStyle = vgrad(g, top - 20, top, [[0, '#3a4252'], [1, '#14171d']]);
  g.fillRect(c.x0 + 6, top - 20, 48, 20);
  g.strokeStyle = AU;
  g.lineWidth = 1;
  g.strokeRect(c.x0 + 8.5, top - 17.5, 43, 15);
  g.fillStyle = AU_HI;
  g.fillRect(c.x0 + 28, top - 12, 4, 5);
  if (S.paint) S.paint.snowLip(g, c.x0 + 4, c.x0 + 56, top - 20, 615, 2.5);
  // The ladder up its back end and a grab rail.
  for (const x of [c.x0 + 3, c.x0 + 13]) {
    g.fillStyle = '#0c0e12';
    g.fillRect(x, top + 8, 2, RY - 34 - top);
  }
  for (let y = top + 16; y < RY - 28; y += 9) g.fillRect(c.x0 + 3, y, 12, 1.6);
  // Their laurel and name in gilt.
  const cx = (c.x0 + c.x1) / 2;
  laurel(g, cx, top + 36, 13);
  g.font = 'italic 700 9px Sora, sans-serif';
  g.textAlign = 'center';
  if ('letterSpacing' in g) g.letterSpacing = '2px';
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillText('PARCADEMY', cx + 1, top + 66);
  g.fillStyle = AU_HI;
  g.fillText('PARCADEMY', cx, top + 65);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  // The fall plate over to the engine's cab.
  g.fillStyle = '#14171d';
  g.fillRect(c.x1, FP - 2, 14, 4);
}
// Live: each driver's counterweight and crank pin, the coupling rod across them, the main rod to the crosshead in the slide bars, the
// piston rod; a puff from the drain cocks twice a turn, and the pennant on the buffer beam.
function engineLive(g, s, now) {
  const a = s / DR;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  for (const x of DRV) {
    g.fillStyle = '#0c0e12';
    g.beginPath();
    g.arc(x, DY, DR * 0.8, a + Math.PI - 0.85, a + Math.PI + 0.85);
    g.arc(x, DY, DR * 0.32, a + Math.PI + 0.85, a + Math.PI - 0.85, true);
    g.fill();
    g.fillStyle = '#7a8394';
    g.beginPath();
    g.arc(x + ca * CRANK, DY + sa * CRANK, 2.8, 0, TAU);
    g.fill();
  }
  const py = DY + sa * CRANK;
  // The coupling rod.
  g.strokeStyle = '#8a93a4';
  g.lineWidth = 3.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(DRV[0] + ca * CRANK, py);
  g.lineTo(DRV[2] + ca * CRANK, py);
  g.stroke();
  // The main rod to the crosshead, on the slide bars' line.
  const gy = (CYL[2] + CYL[3]) / 2;
  const px = DRV[1] + ca * CRANK;
  const hx = px + Math.sqrt(MAIN * MAIN - (gy - py) ** 2);
  g.strokeStyle = '#a2abbb';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(hx, gy);
  g.stroke();
  g.strokeStyle = '#c4ccd8';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(hx, gy);
  g.lineTo(CYL[0] + 2, gy);
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = '#2a2f38';
  g.fillRect(hx - 5, gy - 4, 10, 8);
  g.fillStyle = AU_HI;
  for (const x of DRV) {
    g.beginPath();
    g.arc(x + ca * CRANK, py, 1.4, 0, TAU);
    g.fill();
  }
  // A puff from the drain cocks at each end of the stroke, blown back.
  const ph = ((a / Math.PI) % 1 + 1) % 1;
  for (let k = 0; k < 3; k++) {
    const u = (ph + k / 3) % 1;
    g.globalAlpha = 0.5 * (1 - u) * Math.min(1, u * 6);
    glow(g, '206,214,230', CYL[0] + 10 - u * 90, CYL[3] + 4 - u * 10, 8 + u * 26, 0.7, 5 + u * 14);
  }
  // The safety valves' feather.
  for (let k = 0; k < 4; k++) {
    const u = (now / 1300 + k / 4) % 1;
    g.globalAlpha = 0.35 * (1 - u);
    glow(g, '214,222,238', CAB1 + 26 - u * 70, BY - BR - 16 - u * 26, 5 + u * 18, 0.8);
  }
  g.globalAlpha = 1;
  // The pennant: Parcademy's swallowtail, black and gilt, flying back off its staff.
  const fx = E1 - 34;
  const fy = FP - 30;
  g.fillStyle = '#0c0e12';
  g.fillRect(fx - 1, fy, 2, 34);
  g.fillStyle = AU_HI;
  g.beginPath();
  g.arc(fx, fy - 1, 2, 0, TAU);
  g.fill();
  const w = (k) => Math.sin(now / 90 - k * 1.3) * 2.4 * k;
  const pts = [[fx, fy + 1], [fx - 22, fy + 2 + w(1)], [fx - 16, fy + 7 + w(0.8)], [fx - 24, fy + 13 + w(1)], [fx, fy + 13]];
  g.fillStyle = '#0e0d10';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.fill();
  g.strokeStyle = AU;
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = '#f2e2b0';
  g.beginPath();
  g.arc(fx - 8, fy + 7 + w(0.4), 2, 0, TAU);
  g.fill();
}
// The tarp over Rods' load, until the blast tears it off (Adrian's C).
const tarpSprite = () =>
  sprite('st-tarp2', [STACK[0] - 6, STACK[2] - 4, STACK[1] - STACK[0] + 12, 30], (g) => {
    const [a, b, top] = STACK;
    g.fillStyle = vgrad(g, top - 2, top + 24, [[0, '#3c4655'], [1, '#232a34']]);
    g.beginPath();
    g.moveTo(a - 4, top - 2);
    g.lineTo(b + 4, top - 2);
    for (let k = 0; k <= 20; k++) {
      const u = 1 - k / 20;
      g.lineTo(a - 4 + u * (b - a + 8), top + 16 + 5 * Math.abs(Math.sin(u * Math.PI * 6)));
    }
    g.fill();
    g.fillStyle = 'rgba(226,234,246,.8)';
    g.fillRect(a - 4, top - 3, b - a + 8, 2);
  });
const lampSprite = (out = false) =>
  sprite(`st-lamp${out ? 'x' : ''}`, [-8, -46, 16, 48], (g) => {
    g.fillStyle = '#101216';
    g.fillRect(-1.5, -40, 3, 40);
    g.fillStyle = '#2b2f38';
    g.fillRect(-6, -46, 12, 10);
    g.fillStyle = out ? '#0b0c10' : '#f3c878';
    g.fillRect(-4, -44, 8, 6);
    if (out) {
      g.strokeStyle = 'rgba(200,214,236,.5)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-4, -44);
      g.lineTo(1, -40);
      g.lineTo(3, -44);
      g.stroke();
    }
  });
export const kegSprite = (powder = false) =>
  sprite(`st-keg${powder ? 'p' : ''}`, [-16, -26, 32, 27], (g) => {
    g.fillStyle = vgrad(g, -26, 0, powder ? [[0, '#6a2a1e'], [1, '#2e120c']] : [[0, '#8a6a42'], [1, '#3e2f1d']]);
    g.beginPath();
    g.roundRect(-14, -25, 28, 25, 8);
    g.fill();
    for (const y of [-21, -6]) {
      g.fillStyle = '#2a2d33';
      g.fillRect(-14, y, 28, 2.5);
    }
    if (powder) {
      // A powder keg: the Boss's black crown on a pale band, a fuse.
      g.fillStyle = '#d8cfb8';
      g.fillRect(-14, -15, 28, 6);
      g.fillStyle = '#16120e';
      g.fillRect(-4, -14, 8, 4);
      g.strokeStyle = '#c8b48a';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(4, -25);
      g.quadraticCurveTo(8, -30, 5, -33);
      g.stroke();
    }
    g.fillStyle = 'rgba(226,234,246,.7)';
    g.fillRect(-10, -26, 20, 1.6);
  });
// A lineside lamp: an iron post behind their rails, its arm over the line, a hooded lamp (its light drawn live, added).
const POST_H = 132;
const postSprite = () =>
  sprite('st-post', [-14, -POST_H - 14, 60, POST_H + 18], (g) => {
    g.fillStyle = '#0a0d13';
    g.beginPath();
    g.moveTo(-3.5, 2);
    g.lineTo(-2, -POST_H);
    g.lineTo(2, -POST_H);
    g.lineTo(3.5, 2);
    g.fill();
    g.fillStyle = 'rgba(150,166,200,.3)';
    g.fillRect(-2.6, -POST_H, 1, POST_H);
    g.strokeStyle = '#0a0d13';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -POST_H + 6);
    g.quadraticCurveTo(14, -POST_H - 10, 34, -POST_H - 6);
    g.stroke();
    g.fillStyle = '#151a24';
    g.beginPath();
    g.moveTo(26, -POST_H - 8);
    g.lineTo(42, -POST_H - 8);
    g.lineTo(38, -POST_H + 2);
    g.lineTo(30, -POST_H + 2);
    g.fill();
    g.fillStyle = '#ffd38a';
    g.fillRect(31, -POST_H + 1, 6, 3);
    g.fillStyle = 'rgba(214,226,244,.75)';
    g.fillRect(25, -POST_H - 10, 18, 2);
    g.fillStyle = '#121620';
    g.fillRect(-6, -2, 12, 4);
  });
const POST_STEP = 620;
// Kalpe's smoke shadow: his shape in black (his gear, the swap's decoy), baked once.
let decoy = null;
function decoySprite() {
  if (decoy) return decoy;
  const c = canvas(120, 120);
  const h = c.getContext('2d');
  h.translate(60, 100);
  stampHero(h, { id: 9190, hero: NINJA, color: KALPE_RED, x: 0, y: 0, f: 1, vx: 0, vy: 0, ground: true, t: 0, gun: 0, noGun: true, alpha: 1 });
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-in';
  h.fillStyle = '#050508';
  h.fillRect(0, 0, 120, 120);
  decoy = c;
  return c;
}
// The engine's headlamp beam: a soft fan, baked once, added along their climb.
const beamSprite = () =>
  sprite('st-beam', [0, -70, 420, 140], (g) => {
    for (let k = 0; k < 14; k++) {
      const u = k / 14;
      g.fillStyle = `rgba(255,230,180,${(0.05 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.moveTo(0, -3);
      g.lineTo(420, -70 * (0.3 + u * 0.7));
      g.lineTo(420, 70 * (0.3 + u * 0.7));
      g.lineTo(0, 3);
      g.fill();
    }
  });
export function warmSide() {
  for (const c of THEIR) carSprite(c);
  wallSprite();
  mtnSprite();
  tarpSprite();
  lampSprite();
  lampSprite(true);
  kegSprite();
  kegSprite(true);
  postSprite();
  beamSprite();
  for (let ti = 0; ti < FIR.length; ti++) for (let v = 0; v < FIR_V; v++) firSprite(ti, v);
  for (let v = 0; v < BRUSH_V; v++) brushSprite(v);
  for (let v = 0; v < BILLOW_V; v++) billowSprite(v);
  fogBand();
  decoySprite();
}

// ---------- The fighters: who is where, in what pose, at each beat's moment ----------
// A body: { id, hero, x, y, f, color, pose fields for stampHero, rot (tumble), far (fell off the far side: drawn behind the car) }.
const man = (id, at, f, extra = {}) => ({ id: 9110 + id, hero: MAFIA, color: BLUE, x: at[0], y: at[1], f, gun: 0, ...extra });
const isMan = (b) => b.id > 9110 && b.id < 9130;
// Off the train: thrown from p with velocity (vx, vy) at moment t0, gravity, tumbling; gone below the line. Far: off the back, behind the car.
function thrown(b, t, t0, vx, vy, spin, far) {
  const s = (t - t0) / 1000;
  if (s < 0) return b;
  const y = b.y + vy * s + 0.5 * 1100 * s * s;
  if (y > RY + 260 || (far && y > RY - 12 && vy * s + 0.5 * 1100 * s * s > 0)) return null;
  return { ...b, x: b.x + vx * s, y, ground: false, vy: 10, rot: spin * s, far, hitAgo: 260 };
}
// Shots between them: [ms into the beat, shooter's number, to point, stopped short].
const SHOTS = [];
// Rods (Nov 28, later, Adrian: the hook "looks so bad ... its unrealistic, give me cooler one, cool poses, animations"): he whips a cast out,
// the hook bites the nearest man's collar, and he heaves: the man is yanked off his feet and over the load's corner straight into Rods'
// boot, which sends him into the next man, both over the far side. The hook comes home; a short flick hooks his own powder keg off the load,
// he hauls it up and hammer-spins it round himself twice, sat back against the line, faster each turn, and lets it go at the front end;
// one of the last two shoots at it and it goes off over them. Then the rod goes back over his shoulder. Mine.
const RT = { CAST: 270, BITE1: 560, KICK: 880, HIT: 1120, C2: 1380, BITE2: 1540, SPIN: 1700, LET: 2560, SHOT: 2960, BOOM: 3000, REST: 3300 };
const R0 = AT.rods;
// Where the hauled man arrives (his feet), in front of Rods' boot; the spin's middle; where the keg goes off; how far round it's let go.
const PULL = [R0[0] + 30, R0[1] + 4];
const SPIN_C = [R0[0], R0[1] - 36];
const BLAST = [AT.m3[0] + 22, ROD.top - 44];
const LET_A = 5.75 * Math.PI;
// The keg's ring round him: level, seen a little from above, widening as the line runs out.
function orbit(a, u) {
  const rx = mix(48, 80, u);
  return [SPIN_C[0] + Math.cos(a) * rx, SPIN_C[1] + Math.sin(a) * rx * 0.2 - Math.cos(a) * 6];
}
const spinU = (t) => clamp01((t - RT.SPIN) / (RT.LET - RT.SPIN));
const spinA = (t) => LET_A * Math.pow(spinU(t), 1.7);
// The keg, live: [x, its foot's y, behind Rods].
function kegAt(t) {
  if (t < RT.BITE2) return [KEG0[0], KEG0[1], false];
  if (t < RT.SPIN) {
    const u = ease((t - RT.BITE2) / (RT.SPIN - RT.BITE2));
    const [ox, oy] = orbit(0, 0);
    return [mix(KEG0[0], ox, u), mix(KEG0[1], oy + 12, u) - Math.sin(u * Math.PI) * 30, false];
  }
  if (t < RT.LET) {
    const a = spinA(t);
    const [x, y] = orbit(a, spinU(t));
    return [x, y + 12, Math.sin(a) < 0];
  }
  const [x0, y0] = orbit(LET_A, 1);
  const u = clamp01((t - RT.LET) / (RT.BOOM - RT.LET));
  return [mix(x0, BLAST[0], u), mix(y0 + 12, BLAST[1] + 12, u) - Math.sin(u * Math.PI) * 50, false];
}
// His pose at each moment (rods.js states; the rod in his hands throughout).
function rodsPose(t) {
  const fr = (a, b, n) => Math.min(n - 1, Math.floor(((t - a) / (b - a)) * n));
  if (t < 0) return {};
  if (t < RT.CAST) return { cs: 'rocast', ci: fr(0, RT.CAST, 6) };
  if (t < RT.BITE1) return { cs: 'rocast', ci: 5 };
  if (t < RT.KICK - 40) return { cs: 'rohaul', ci: fr(RT.BITE1, RT.KICK - 40, 3) };
  if (t < RT.KICK + 220) return { cs: 'roboot', ci: t < RT.KICK ? 0 : t < RT.KICK + 140 ? 1 : 2 };
  if (t < RT.C2) return { cs: 'rocast', ci: 5 };
  if (t < RT.BITE2) return { cs: 'rocast', ci: 2 + fr(RT.C2, RT.BITE2, 4) };
  if (t < RT.SPIN) return { cs: 'rohaul', ci: fr(RT.BITE2, RT.SPIN, 3) };
  if (t < RT.LET) return { cs: 'rospin', ci: spinU(t) > 0.5 ? 1 : 0, f: Math.cos(spinA(t)) >= 0 ? 1 : -1 };
  if (t < RT.LET + 180) return { cs: 'rocast', ci: 3 + fr(RT.LET, RT.LET + 180, 3) };
  if (t < RT.REST) return { cs: 'rocast', ci: 5 };
  return { cs: 'rorest', ci: 0 };
}
// A man's collar, on his body as drawn (body: turned rot about 18 over his feet).
const collar = (b) => {
  const a = (b.rot || 0) * (b.f || 1);
  return [b.x + 8 * Math.sin(a), b.y - 18 - 8 * Math.cos(a)];
};
// After (Nov 28, latest, Adrian: they "just stand there like their waiting ... make rods search some chest there after he killed those 3"):
// he walks back along his load to the strongbox on it, kneels, throws the lid back and goes through it, tossing what he doesn't want over
// his shoulder, pockets something and stands. Mine: the spot, the timing.
const CHEST = [ROD.x0 + 70, STACK[2]];
const RA = { WALK: [3450, 3950], KNEEL: [3950, 4200], LID: 4260, TOSS: [4450, 5650], POCKET: 5800, UP: [6000, 6300] };
function rodsAfter(t) {
  const sx = CHEST[0] + 32;
  if (t < RA.WALK[0]) return {};
  if (t < RA.WALK[1]) return { x: mix(R0[0], sx, ease(span(t, ...RA.WALK))), f: -1, cs: undefined, vx: -3 };
  if (t < RA.UP[0]) return { x: sx, f: -1, cs: 'kneel', ci: Math.min(5, Math.floor(span(t, ...RA.KNEEL) * 6)) };
  if (t < RA.UP[1]) return { x: sx, f: -1, cs: 'kneel', ci: 5 - Math.min(5, Math.floor(span(t, ...RA.UP) * 6)) };
  return { x: sx, f: 1, cs: 'rorest', ci: 0 };
}
// The strongbox on his load: iron bands, the lid flung back when he opens it, a warm gleam inside; what he tosses arcs back over him.
function rodsChest(g, t) {
  const [x, y] = CHEST;
  const open = clamp01((t - RA.LID) / 220);
  g.fillStyle = '#2b2116';
  g.fillRect(x - 13, y - 13, 26, 13);
  g.fillStyle = '#5c4a32';
  g.fillRect(x - 13, y - 13, 26, 1.4);
  g.fillStyle = '#3a404a';
  for (const bx of [x - 9, x + 7]) g.fillRect(bx, y - 13, 2, 13);
  if (open > 0) light(g, '255,214,140', x, y - 14, 12 * open, 0.55 * open);
  // The lid, hinged at the back: shut it lies on top; open it stands back.
  const a = open * 1.9;
  g.save();
  g.translate(x + 13, y - 13);
  g.rotate(-a);
  g.fillStyle = '#33281b';
  g.fillRect(-26, -5, 26, 5);
  g.fillStyle = '#3a404a';
  g.fillRect(-26, -5, 26, 1.2);
  g.restore();
  // Tossed over his shoulder (he faces left, so back is right): papers, a bottle, a boot, coins.
  for (let k = 0; k < 6; k++) {
    const t0 = RA.TOSS[0] + k * 220;
    const e = (t - t0) / 1000;
    if (e < 0 || e > 0.9) continue;
    const r = seeded(k * 31 + 5);
    const px = x + 10 + (90 + r() * 70) * e;
    const py = y - 18 - (230 + r() * 80) * e + 700 * e * e;
    g.save();
    g.translate(px, py);
    g.rotate(e * (6 + k));
    if (k % 3 === 0) {
      g.fillStyle = '#e8dfc8';
      g.fillRect(-4, -3, 8, 6);
    } else if (k % 3 === 1) {
      g.fillStyle = '#2d4a2a';
      g.fillRect(-1.5, -5, 3, 10);
      g.fillRect(-0.8, -7, 1.6, 2.4);
    } else {
      g.fillStyle = GOLDT;
      g.beginPath();
      g.arc(0, 0, 1.8, 0, TAU);
      g.arc(4, 2, 1.6, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  // What he keeps: a glint in his hand as he pockets it.
  const e = t - RA.POCKET;
  if (e > 0 && e < 260) light(g, '255,226,150', CHEST[0] + 20, y - 18, 10, 0.9 * (1 - e / 260));
}
function rodsBeat(t) {
  const out = [];
  const rods = { id: 9101, hero: ANGLER, color: GREEN, x: R0[0], y: R0[1], f: 1, noGun: true, ...rodsPose(t), ...(t >= RT.REST ? rodsAfter(t) : {}) };
  out.push(rods);
  // M1: hooked, hauled in over the load's corner, booted back into M2; both go up and off the far side.
  let m1 = man(1, AT.m1, -1);
  let m2 = man(2, AT.m2, -1);
  if (t >= RT.BITE1 && t < RT.KICK) {
    const u = (t - RT.BITE1) / (RT.KICK - RT.BITE1);
    m1 = { ...m1, x: mix(AT.m1[0], PULL[0], Math.pow(u, 1.6)), y: mix(AT.m1[1], PULL[1], u) - Math.sin(u * Math.PI) * 40, ground: false, vy: -8, rot: 0.6 * ease(u), hitAgo: Math.min(300, t - RT.BITE1) };
  } else if (t >= RT.KICK && t < RT.HIT) {
    const u = (t - RT.KICK) / (RT.HIT - RT.KICK);
    m1 = { ...m1, x: mix(PULL[0], AT.m2[0] - 16, u), y: mix(PULL[1], AT.m2[1] - 8, u) - Math.sin(u * Math.PI) * 14, ground: false, vy: 8, rot: 0.6 - 5 * u, hitAgo: 60 };
  } else if (t >= RT.HIT) {
    m1 = thrown({ ...m1, x: AT.m2[0] - 16, y: AT.m2[1] - 8 }, t, RT.HIT, 240, -320, -7, true);
    m2 = thrown(m2, t, RT.HIT, 320, -380, 6, true);
  }
  out.push(m1, m2);
  // M3 and M4 at the front end: the keg goes off over them.
  for (const [k, at, vx, vy, sp] of [[3, AT.m3, 90, -520, 8], [4, AT.m4, 260, -440, 9]]) {
    let m = man(k, at, -1);
    if (t >= RT.BOOM) m = thrown(m, t, RT.BOOM, vx, vy, sp, true);
    out.push(m);
  }
  // The mafia's fire: at him before the cast and through the spin; the last, at the keg.
  for (const [k, at] of [[60, 1], [180, 2], [300, 3], [460, 4], [700, 2], [1760, 3], [1900, 4], [2050, 3], [2200, 4], [2350, 3], [2480, 4]]) SHOTS.push([k, at, [R0[0] + 6 + (k % 3) * 9, R0[1] - 24 - (k % 2) * 16]]);
  const kb = kegAt(RT.SHOT + 40);
  SHOTS.push([RT.SHOT, 3, [kb[0], kb[1] - 12]]);
  return out.filter(Boolean);
}
// The keg in flight (on the load it's in the car's own pass).
function drawKeg(g, t) {
  const [kx, ky] = kegAt(t);
  g.save();
  g.translate(kx, ky - 12);
  g.rotate(t < RT.LET ? Math.sin(t / 70) * 0.25 : (t - RT.LET) / 60);
  g.translate(0, 12);
  stamp(g, kegSprite(true));
  g.restore();
}
function hookShape(g, x, y) {
  g.strokeStyle = '#d6d9e0';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x, y - 3);
  g.lineTo(x, y + 2);
  g.arc(x - 2.6, y + 2, 2.6, 0, Math.PI * 0.9);
  g.stroke();
  light(g, '220,230,255', x, y, 5, 0.5);
}
// His line from the rod's tip: out in a slack arc behind the hook, taut and humming on a catch, slack and coming home after; the keg's ring
// smeared behind it as it whirls.
function rodsLines(g, t, bodies) {
  const rods = bodies.find((b) => b.id === 9101);
  if (!rods?.cs || rods.cs === 'rorest') return;
  const tp = rodTipOf(rods.cs, rods.ci);
  const tx = rods.x + tp[0] * (rods.f || 1);
  const ty = rods.y + tp[1];
  const m1 = bodies.find((b) => b.id === 9111);
  let hook = null;
  let sag = 0;
  let taut = false;
  if (t >= RT.CAST && t < RT.BITE1) {
    const u = (t - RT.CAST) / (RT.BITE1 - RT.CAST);
    const aim = [AT.m1[0] + 2, AT.m1[1] - 27];
    hook = [mix(tx, aim[0], u), mix(ty, aim[1], u) - Math.sin(u * Math.PI) * 46];
    sag = 6 + 16 * u;
  } else if (t >= RT.BITE1 && t < RT.KICK) {
    if (m1) hook = collar(m1);
    taut = true;
  } else if (t >= RT.KICK && t < RT.C2) {
    const u = ease((t - RT.KICK) / (RT.C2 - RT.KICK));
    hook = [mix(PULL[0] - 2, tx, u), mix(PULL[1] - 27, ty, u) - Math.sin(u * Math.PI) * 26];
    sag = 4 + 28 * (1 - u);
  } else if (t >= RT.C2 && t < RT.BITE2) {
    const u = (t - RT.C2) / (RT.BITE2 - RT.C2);
    hook = [mix(tx, KEG0[0], u), mix(ty, KEG0[1] - 26, u) - Math.sin(u * Math.PI) * 30];
    sag = 4 + 10 * u;
  } else if (t >= RT.BITE2 && t < RT.LET) {
    const [kx, ky] = kegAt(t);
    hook = [kx, ky - 26];
    taut = true;
  } else if (t >= RT.LET && t < RT.LET + 240) {
    const u = ease((t - RT.LET) / 240);
    const [x0, y0] = orbit(LET_A, 1);
    hook = [mix(x0, tx, u), mix(y0 - 14, ty, u)];
    sag = 20 * (1 - u);
  }
  if (t >= RT.SPIN + 200 && t < RT.LET) {
    const a = spinA(t);
    const u = spinU(t);
    g.lineWidth = 3;
    for (let k = 1; k <= 6; k++) {
      const [x1, y1] = orbit(a - (k - 1) * 0.18, u);
      const [x2, y2] = orbit(a - k * 0.18, u);
      g.strokeStyle = `rgba(214,224,240,${(0.22 * (1 - k / 7) * u).toFixed(3)})`;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
  }
  if (!hook) return;
  const wob = taut ? Math.sin(t / 16) * 1.2 : 0;
  g.strokeStyle = 'rgba(240,236,220,.9)';
  g.lineWidth = taut ? 1.3 : 1.1;
  g.beginPath();
  g.moveTo(tx, ty);
  g.quadraticCurveTo((tx + hook[0]) / 2 + wob, (ty + hook[1]) / 2 + sag + wob, hook[0], hook[1]);
  g.stroke();
  if (!taut) hookShape(g, hook[0], hook[1]);
}
// Kalpe (Nov 28, latest: "more faster"): the seal, smoke, gone (his shadow left where he stood, emptied into); the lamps cut by his chain;
// three cuts in the dark, fast; he's at the van's front end with his back to them, sheathing; then the three go over, off the far side.
const KT = { SEAL: [0, 300], SMOKE: 300, GUNS: [350, 950], CHAIN: [900, 1000], DARK: [950, 2600], OUT: 2600, SHEATH: [2600, 2950], TOPPLE: [3100, 3300, 3500] };
// Nov 28, latest (Adrian: their end "so bad, make it epic like rods explosion ... enemies fly on the left ... cool animations and effects";
// then "make kalpe run to the right to kinda support illusioner"): the blade clicks home and all three are thrown off to the left at once,
// a cut opening across each, a wind of the cut tearing left, pieces flying. Then he waits at his car's front end for Euan's beat (Dec 6:
// his crossing is Euan's beat now, euanBeat). Mine: every number.
const KB = { BURST: 3010, GAP: 70 };
const K_FROM = [KAL.x1 - 22, KAL.top];
function kalpeBeat(t) {
  const out = [];
  const Kp = AT.kalpe;
  const kal = { id: 9102, hero: NINJA, color: KALPE_RED, x: Kp[0], y: Kp[1], f: 1, noGun: true };
  if (t < 0) out.push(kal);
  else if (t < KT.SMOKE) out.push({ ...kal, kit: { k: 'seal', u: t / KT.SMOKE } });
  else {
    STRIKES.forEach((s, i) => {
      if (t >= s - 40 && t < s + HOLD + 60) out.push({ ...kal, x: AT[`k${i + 1}`][0] - 22, kit: { k: 'cut', u: clamp01((t - s + 40) / (HOLD + 100)) }, lit: true });
    });
    if (t >= KT.OUT) out.push({ ...kal, x: KAL.x1 - 22, kit: t < KT.SHEATH[1] ? { k: 'cut', u: mix(0.7, 1, span(t, ...KT.SHEATH)) } : undefined });
  }
  // The three: stood stock still after the cuts, then at the click thrown left off the car, tumbling, one after another.
  ['k1', 'k2', 'k3'].forEach((k, i) => {
    let m = man(5 + i, AT[k], -1);
    const t0 = KB.BURST + i * KB.GAP;
    if (t >= t0) m = thrown({ ...m, rot: 0, hitAgo: 0 }, t, t0, -(430 + i * 70), -(520 - i * 60), -(8 + i * 2), false) ?? null;
    if (m) out.push(m);
  });
  // They fire at his shadow, then blind into the dark.
  for (const [k, i] of [[380, 1], [470, 2], [560, 3], [650, 1], [740, 2], [830, 3], [1040, 2], [1120, 3], [1200, 1]]) SHOTS.push([k, 4 + i, [Kp[0] + 4, Kp[1] - 22]]);
  return out;
}
// Euan: still, his cards turning round him; the men's rounds stop short, turn into cards and join them.
// Dec 6 (Adrian: Kalpe "just teleports to euan"; his pick of three, "bomb + card shield"): Kalpe runs off his car's front end and flips up
// onto Euan's roof between the two men, drops to a knee and plants a charge, backflips away over the second man to land by Euan, and Euan's
// cards close round the two of them; the charge goes off and takes both men off the far side; the cards open back to the ring. Mine: every
// number and the shapes.
const ET = { FIRE: [250, 380, 510, 800], STOP: 60, CARD: 450, JOIN: 1000, BOOM: 2950, OUT: [2950, 2980] };
const KC = { RUN: [850, 1050], FLIP1: [1050, 1600], PLANT: [1720, 2000], FLIP2: [2080, 2560], UP: [2560, 2900], SHIELD: [2400, 2750], OPEN: [3450, 4000] };
const PLANT = [EUA.x0 + 110, EUA.top];
const BOMB = [PLANT[0] + 9, EUA.top - 6];
const K_BY = [EUA.x1 - 88, EUA.top];
// The shield's middle: between Euan and Kalpe.
const SHIELD_C = [(AT.euan[0] + K_BY[0]) / 2, EUA.top - 28];
function kalpeCross(t) {
  const kal = { id: 9102, hero: NINJA, color: KALPE_RED, x: K_FROM[0], y: K_FROM[1], f: 1, noGun: true };
  if (t < KC.RUN[0]) return kal;
  // The run to the end of his car.
  if (t < KC.RUN[1]) return { ...kal, x: mix(K_FROM[0], KAL.x1 - 4, span(t, ...KC.RUN)), cs: 'run', ci: Math.floor(t / 34) % 12 };
  // A front flip up the gap and onto Euan's roof.
  const air = (u, a, b, h, turn, f) => {
    const r = span(u, 0.12, 0.88);
    return { ...kal, f, x: mix(a[0], b[0], ease(u)), y: mix(a[1], b[1], u) - Math.sin(u * Math.PI) * h, ground: false, rot: turn * ease(r), cs: r > 0 && r < 1 ? 'tuck' : 'air', ci: r > 0 && r < 1 ? Math.min(4, Math.floor(r * 5)) : u < 0.5 ? 1 : 5 };
  };
  if (t < KC.FLIP1[1]) return air(span(t, ...KC.FLIP1), [KAL.x1 - 4, KAL.top], PLANT, 70, TAU, 1);
  // Down low between them; onto a knee, the charge set at his hand.
  if (t < KC.PLANT[0]) return { ...kal, x: PLANT[0], y: PLANT[1], cs: 'crouch', ci: 0 };
  if (t < KC.FLIP2[0]) return { ...kal, x: PLANT[0], y: PLANT[1], cs: 'kneel', ci: Math.min(5, Math.floor(span(t, ...KC.PLANT) * 6)) };
  // A backflip away, facing them, over the second man to Euan's side.
  if (t < KC.FLIP2[1]) return air(span(t, ...KC.FLIP2), PLANT, K_BY, 64, -TAU, -1);
  // Landed low; up again, watching it.
  return { ...kal, x: K_BY[0], y: K_BY[1], f: -1, cs: 'crouch', ci: Math.min(7, Math.floor(span(t, ...KC.UP) * 8)) };
}
// After (Nov 28, latest, Adrian: "after he killed those mafias on him, he will plant a flag, a checkpoint flag ... a tiny version ... he will
// throw a plate ... and then that plate kinda grows the flag and torches smoothly"): on his own train. A brass plate spun from his hand
// onto the roof in front of him; it rings, a pole grows out of it, the pennant unfurls, two small torches rise either side and catch.
// Black and gold, his diamond on it. Mine: every shape and number.
const EF = { THROW: [4150, 4530], POLE: [4610, 5210], CLOTH: [4970, 5530], TORCH: [4850, 5350], LIT: [5350, 5650] };
const FLAG = [AT.euan[0] - 72, AT.euan[1]];
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
// A little overshoot as each part arrives.
const grow = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : soft(u) + Math.sin(u * Math.PI) * 0.12 * u);
function euanFlag(g, t, now) {
  if (t < EF.THROW[0]) return;
  const [fx, fy] = FLAG;
  if (t < EF.THROW[1]) {
    const u = span(t, ...EF.THROW);
    const x = mix(AT.euan[0] - 14, fx, u);
    const y = mix(AT.euan[1] - 30, fy - 1, u) - Math.sin(u * Math.PI) * 34;
    g.save();
    g.translate(x, y);
    g.rotate(t / 40);
    g.fillStyle = GOLDT;
    g.beginPath();
    g.ellipse(0, 0, 4.5, 1.6, 0, 0, TAU);
    g.fill();
    g.restore();
    light(g, '255,220,150', x, y, 6, 0.5);
    return;
  }
  // The plate on the roof, and the ring of light when it lands.
  g.fillStyle = '#7a5a22';
  g.beginPath();
  g.ellipse(fx, fy - 0.6, 6, 1.8, 0, 0, TAU);
  g.fill();
  g.fillStyle = GOLDT;
  g.beginPath();
  g.ellipse(fx, fy - 1.2, 5, 1.3, 0, 0, TAU);
  g.fill();
  const land = t - EF.THROW[1];
  if (land < 360) {
    const u = land / 360;
    g.strokeStyle = `rgba(255,214,140,${(0.8 * (1 - u)).toFixed(2)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(fx, fy - 1, 6 + u * 22, 1.8 + u * 5, 0, 0, TAU);
    g.stroke();
  }
  // The torches: iron stems rising either side, cups, then the flames catching.
  const th = grow(span(t, ...EF.TORCH)) * 13;
  const lit = soft(span(t, ...EF.LIT));
  for (const dx of [-11, 11]) {
    if (th <= 0) break;
    const tx = fx + dx;
    g.fillStyle = '#16181d';
    g.fillRect(tx - 0.8, fy - th, 1.6, th);
    g.fillStyle = GOLDT;
    g.fillRect(tx - 2.2, fy - th - 1.6, 4.4, 1.8);
    if (lit > 0) {
      const fl = Math.sin(now / 70 + dx) * 0.6;
      g.fillStyle = '#f08a3a';
      g.beginPath();
      g.moveTo(tx - 2 * lit, fy - th - 1.6);
      g.quadraticCurveTo(tx - 2.4 * lit + fl, fy - th - 5 * lit, tx + fl, fy - th - 8 * lit);
      g.quadraticCurveTo(tx + 2.4 * lit + fl, fy - th - 5 * lit, tx + 2 * lit, fy - th - 1.6);
      g.fill();
      g.fillStyle = '#ffd08a';
      g.beginPath();
      g.ellipse(tx + fl * 0.5, fy - th - 3.6 * lit, 0.9 * lit, 2 * lit, 0, 0, TAU);
      g.fill();
    }
  }
  // The pole: out of the plate, a gilt knob on top.
  const ph = grow(span(t, ...EF.POLE)) * 34;
  if (ph <= 0) return;
  g.fillStyle = '#1a1c22';
  g.fillRect(fx - 0.9, fy - ph, 1.8, ph);
  g.fillStyle = GOLDT;
  g.beginPath();
  g.arc(fx, fy - ph - 1, 1.6, 0, TAU);
  g.fill();
  // The pennant, unfurling from the pole and lifting in the wind (it streams back, to the left).
  const cu = grow(span(t, ...EF.CLOTH));
  if (cu <= 0) return;
  const w = 15 * cu;
  const top = fy - ph + 3;
  const wave = (k) => Math.sin(now / 160 - k * 2.4) * 1.4 * cu * k;
  g.fillStyle = '#121316';
  g.beginPath();
  g.moveTo(fx, top);
  g.lineTo(fx - w * 0.5, top + wave(0.5));
  g.lineTo(fx - w, top + 1 + wave(1));
  g.lineTo(fx - w * 0.82, top + 5 + wave(0.85));
  g.lineTo(fx - w, top + 9 + wave(1));
  g.lineTo(fx - w * 0.5, top + 10 + wave(0.5));
  g.lineTo(fx, top + 10);
  g.closePath();
  g.fill();
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.7;
  g.stroke();
  // His diamond in the middle.
  const dx = fx - w * 0.45;
  const dy = top + 5 + wave(0.45);
  g.fillStyle = '#c9a24a';
  g.beginPath();
  g.moveTo(dx, dy - 2.4 * cu);
  g.lineTo(dx + 1.5 * cu, dy);
  g.lineTo(dx, dy + 2.4 * cu);
  g.lineTo(dx - 1.5 * cu, dy);
  g.closePath();
  g.fill();
}
function euanBeat(t) {
  const E = AT.euan;
  const out = [{ id: 9103, hero: ILLUSIONIST, color: GOLDT, x: E[0], y: E[1], f: -1, noGun: true }];
  if (t >= 0) out.push(kalpeCross(t));
  // The second man turns on Kalpe as he lands behind him.
  [['e1', -240, -460, -6], ['e2', 110, -540, 5]].forEach(([k, vx, vy, sp], i) => {
    let m = man(8 + i, AT[k], i && t >= KC.FLIP1[1] + 120 ? -1 : 1);
    if (t >= ET.OUT[i]) m = thrown({ ...m, hitAgo: 0 }, t, ET.OUT[i], vx, vy, sp, true);
    if (m) out.push(m);
  });
  for (const [k, i] of ET.FIRE.map((k, j) => [k, j < 3 ? 8 : 9])) SHOTS.push([k, i, [E[0] - 40, E[1] - 28], true]);
  return out;
}

// All the bodies now (at rest coordinates, per car), and the shots in flight.
function cast(now) {
  SHOTS.length = 0;
  const b0 = beatT(0, now);
  const b1 = beatT(1, now);
  const b2 = beatT(2, now);
  const rods = b0 >= 0 ? rodsBeat(Math.min(b0, BEAT_MS[0] + 4000)) : rodsBeat(-1);
  const kal = b1 >= 0 ? kalpeBeat(Math.min(b1, BEAT_MS[1] + 4000)) : kalpeBeat(-1);
  const eua = b2 >= 0 ? euanBeat(Math.min(b2, BEAT_MS[2] + 5200)) : euanBeat(-1);
  const shots = SHOTS.splice(0);
  // Kalpe: from Euan's beat on, Euan's beat moves him (his own stand-in goes); drawn with whichever car he's over, after Euan.
  const wait = kal.findIndex((b) => b.id === 9102);
  if (b2 >= 0 && wait >= 0) kal.splice(wait, 1);
  const k = eua.findIndex((b) => b.id === 9102);
  if (k >= 0 && eua[k].x <= EUA.x0 - 10) kal.push(...eua.splice(k, 1));
  return [[ROD, rods, b0, shots.filter((s) => s[1] <= 4)], [KAL, kal, b1, shots.filter((s) => s[1] >= 5 && s[1] <= 7)], [EUA, eua, b2, shots.filter((s) => s[1] >= 8)]];
}
// Rounds before a beat: each of its men fires now and then at its hero (missing), so the train is never still.
const IDLE_FIRE = [[1, ROD], [2, ROD], [3, ROD], [5, KAL], [6, KAL], [7, KAL], [8, EUA], [9, EUA]];

// ---------- Drawing ----------
// The embankment's tile, sheared to the climb (its straight part; left of the knee it's below the line, behind our train).
function tile(g, x0, x1, t, now) {
  const s = t * V;
  const kn = knee(now) + KW / 2;
  // Sheared so the tile's top lies on y = y0 - k (x - xa): the ramp's straight up to where it meets the gentle line, that line's after.
  const run = (a, b, k, xa, y0) => {
    if (b <= a) return;
    g.save();
    g.beginPath();
    g.rect(a, -4000, b - a, 9000);
    g.clip();
    g.transform(1, -k, 0, 1, 0, k * xa + y0 - RY);
    for (let x = Math.floor((a + s) / TW) * TW - s; x < b; x += TW) stamp(g, wallSprite(), x, 0);
    g.restore();
  };
  const xk = Math.max(x0, Math.min(x1, (G + K * kn - AY - K2 * AX) / (K - K2)));
  run(x0, xk, K, kn, G);
  run(xk, x1, K2, AX, AY);
}
// Behind the veil: the far forest on the hill behind their line, its haze, the embankment, the lamp posts, the gantry's far post, the
// mountain.
const FZ = 720;
const FS = sOf(FZ);
const GF = 976;
const KOFF = 973;
// The hill's height over Rods at rest, as it was before the line went gentle.
const HY = 565;
export function drawSideBack(g, view, vx, t, now) {
  if (S.at[0] === null) return;
  const s = t * V;
  const xp = portalX(t);
  // The hill behind (plane FZ): its own knee and climb, a dark slope under three rows of firs in the haze.
  {
    const l = vx + (view.l - 80 - vx) / FS;
    const right = vx + (view.l + view.w + 80 - vx) / FS;
    const kn = knee(now) - KOFF;
    const yF = (x) => smax(GF - K * bend(x - kn), HY - K2 * (x - AX));
    const stop = Math.min(right, vx + (pr(vx, xp, 0, SZ)[0] - vx) / FS);
    if (stop > l) {
      onPlane(g, vx, FZ, () => {
        g.fillStyle = '#0d1525';
        g.beginPath();
        g.moveTo(l, GF + 400);
        for (let x = Math.floor(l / 16) * 16; x <= stop + 16; x += 16) g.lineTo(x, yF(x) + 4);
        g.lineTo(stop + 16, GF + 400);
        g.fill();
        for (const [row, step, seed, keep, hi, ti] of [[-34, 52, 3, -1.2, 1, 3], [-12, 60, 7, -0.9, 0.85, 3], [8, 74, 11, -0.4, 0.75, 2]]) {
          // A run is stamped whole where the hill under it is straight (its own slope, in steps of 0.0005, within 0.3 units of the hill
          // everywhere along it) with every tree clear of the foot, and it ends before the portal cuts the row; elsewhere (the knee, the
          // tight middle of the bend between the two climbs) tree by tree.
          const iMax = stop < right ? Math.ceil((stop + s) / step) + 1 : Infinity;
          const hillRun = (c) => {
            if ((c + 1) * RUN - 1 > iMax) return false;
            const u0 = c * RUN * step;
            const xa = u0 - s;
            const xm = xa + (RUN * step) / 2;
            const ym = yF(xm);
            const n = Math.round((yF(xa - step) - yF(xa + (RUN + 1) * step)) / ((RUN + 2) * step) / 0.0005);
            const slope = n * 0.0005;
            for (let q = 0; q <= 16; q++) {
              const x = xa + ((q / 16) * (RUN + 2) - 1) * step;
              const y = yF(x);
              if (Math.abs(y - (ym - slope * (x - xm))) > 0.3 || y + row + 10 > GF - 30.5) return false;
            }
            const ya = ym + (slope * RUN * step) / 2;
            const place = (t) => [t.u - u0, -slope * (t.u - u0) + row + t.j * 10, (170 + t.h * 130) * hi];
            g.save();
            g.translate(xa, ya);
            runAt(
              g,
              `hill|${row}|${n}|${c}`,
              () => [...runSlots(c, step, seed, keep)].reduce((e, t) => firExt(e, ...place(t), t.v), [Infinity, Infinity, -Infinity, -Infinity]),
              (cg) => {
                for (const t of runSlots(c, step, seed, keep)) fir(cg, ...place(t), ti, t.v);
              },
            );
            g.restore();
            return true;
          };
          let at = null;
          let whole = false;
          for (const tr of grove(l, stop, s, step, seed, keep)) {
            const c = Math.floor(tr.i / RUN);
            if (c !== at) (at = c), (whole = hillRun(c));
            if (whole) continue;
            const y = yF(tr.x) + row + tr.j * 10;
            if (y > GF - 30) continue;
            fir(g, tr.x, y, (170 + tr.h * 130) * hi, ti, tr.v);
          }
          // The haze between the rows: the nearer row stands clear of the one behind.
          g.fillStyle = 'rgba(38,52,80,.18)';
          g.beginPath();
          g.moveTo(l, GF + 400);
          for (let x = Math.floor(l / 32) * 32; x <= stop + 32; x += 32) g.lineTo(x, yF(x) + row - 150);
          g.lineTo(stop + 32, GF + 400);
          g.fill();
        }
      });
    }
  }
  const l = vx + (view.l - 40 - vx) / SS;
  const right = vx + (view.l + view.w + 40 - vx) / SS;
  g.save();
  underLand(g, view);
  onPlane(g, vx, SZ, () => {
    const a = l;
    const b = Math.min(right, xp + 40);
    const yOf = (x) => railY(x, now);
    if (b > a) {
      g.save();
      g.beginPath();
      g.moveTo(a, G + 600);
      for (let x = Math.floor(a / 8) * 8; x <= b + 8; x += 8) g.lineTo(x, yOf(x) + 4);
      g.lineTo(b + 8, G + 600);
      g.closePath();
      g.clip();
      tile(g, a, b + 8, t, now);
      g.restore();
      // The lamp posts along the line's back edge, on the land.
      for (let x = Math.floor((a + s) / POST_STEP) * POST_STEP - s; x < b - 60; x += POST_STEP) if (yOf(x) < G - 40) stamp(g, postSprite(), x, yOf(x) - 15);
      drawTopLine(g, a, b, yOf, t);
    }
    if (S.rg !== null) gantryFar(g, S.rg - t * V, now);
    if (xp < right + 2000) {
      const dy = railY(xp, now) - RY;
      stamp(g, mtnSprite(), xp, dy);
      mtnFoot(g, xp, dy);
    }
  });
  g.restore();
}
// Their train and everyone on it, after the veil (they read clearly), before our cars; then the trees in front of it: young firs on
// their fill, then the tall firs between the two lines, which pass across their train now and then.
export function drawSideTrain(g, view, vx, t, now) {
  if (S.at[0] === null) {
    drawFog(g, view, vx, t, now);
    return;
  }
  const l = vx + (view.l - 60 - vx) / SS;
  const right = vx + (view.l + view.w + 60 - vx) / SS;
  const xp = portalX(t);
  const list = cast(now);
  const s = t * V;
  g.save();
  underLand(g, view);
  onPlane(g, vx, SZ, () => {
    g.save();
    if (xp < Infinity) {
      g.beginPath();
      g.rect(l - 200, -2000, Math.max(0, xp - 34 - (l - 200)), 4000);
      g.clip();
    }
    // Smoke off their stack, torn back over the cars.
    const st = onCar(ENG, STK, STK_TOP - 6, now);
    for (let k = 0; k < 12; k++) {
      const u = (now / 2100 + k / 12) % 1;
      const x = st[0] - u * 900;
      if (x < l - 100 || x > right + 100) continue;
      g.globalAlpha = 0.55 * (1 - u) * Math.min(1, u * 8);
      glow(g, '150,160,182', x, st[1] - u * 60 + u * u * 40, 20 + u * 70, 0.9, 14 + u * 40);
    }
    g.globalAlpha = 1;
    for (const c of THEIR) {
      const o = offOf(now);
      if (c.x1 + o < l || c.x0 + o > right) continue;
      const f = frameOf(c, now);
      const entry = list.find((e) => e[0] === c);
      block(g, c, vx, now);
      inFrame(g, f, () => {
        if (entry) for (const b of entry[1]) if (b.far) body(g, b, now, f.ang);
        stamp(g, carSprite(c));
        if (c === ENG) engineLive(g, s + offOf(now), now);
        if (c === ROD && entry[2] < RT.BOOM + 60) stamp(g, tarpSprite());
        if (c === ROD && entry[2] < RT.BITE2) stamp(g, kegSprite(true), ...KEG0);
        if (c === KAL) {
          LAMPS.forEach((x, i) => stamp(g, lampSprite(entry[2] >= KT.CHAIN[i] && entry[2] < KT.OUT + 900), x, LAMPY[i]));
          for (const [x, keep] of KEGS) if (keep || entry[2] < 700) stamp(g, kegSprite(), x, KAL.top);
        }
        if (entry) {
          // The keg whirling round Rods passes behind him half of each turn.
          const flying = c === ROD && entry[2] >= RT.BITE2 && entry[2] < RT.BOOM;
          const behind = flying && kegAt(entry[2])[2];
          if (behind) drawKeg(g, entry[2]);
          if (c === ROD) rodsChest(g, entry[2]);
          for (const b of entry[1]) if (!b.far) body(g, b, now, f.ang);
          if (c === ROD && entry[2] >= 0) {
            rodsLines(g, entry[2], entry[1]);
            if (flying && !behind) drawKeg(g, entry[2]);
          }
          if (c === KAL && entry[2] >= KT.SMOKE && entry[2] < KT.DARK[0] + 400) kalpeShadow(g, entry[2]);
          if (c === KAL) kalpeBurst(g, entry[2]);
          if (c === EUA) {
            euanCards(g, Math.max(0, entry[2]), now);
            euanFlag(g, entry[2], now);
          }
          tracers(g, entry, now);
        }
      });
    }
    g.restore();
  });
  // Young firs on their fill, down the slope under the rails: their tops over the wheels now and then.
  onPlane(g, vx, SZ - 20, () => {
    const stop = Math.min(right, xp - 80);
    for (const tr of grove(l, stop, s, 64, 17, -0.75)) {
      const ry = railY(tr.x, now);
      if (ry > G - 70) continue;
      fir(g, tr.x, ry + 36 + tr.j * 150, 100 + tr.h * 150, tr.j > 0.6 ? 1 : 2, tr.v);
    }
  });
  g.restore();
  // The tall firs between the lines (plane MZ), standing on the land below ours: a stand now and then, sweeping across their train.
  const MZ = 170;
  const ms = sOf(MZ);
  const ml = vx + (view.l - 160 - vx) / ms;
  const mr = vx + (view.l + view.w + 160 - vx) / ms;
  const kn = vx + (pr(vx, knee(now), 0, SZ)[0] - vx) / ms;
  drawFog(g, view, vx, t, now);
  drawSideLights(g, view, vx, t, now);
  const kx = pr(vx, knee(now), 0, SZ)[0];
  forestFloor(g, view, vx, s, kx, [FB, 210]);
  onPlane(g, vx, MZ, () => {
    for (const tr of grove(ml, mr, s, 70, 29, 0.55)) {
      if (tr.x < kn + 200) continue;
      fir(g, tr.x, GY + 4, 230 + tr.h * 200, tr.h > 0.6 ? 0 : 1, tr.v);
    }
  });
  forestFloor(g, view, vx, s, kx, [140, 104]);
}
// ---------- The forest floor between the lines (Nov 28, later, Adrian: "more foliage on the ground snow too ... a real natural land
// foresty vibe") ----------
// The land between their fill and our bank, at our ground's height, from FB back to FN (over our bank's back edge, so that edge is never a
// ruled line): snow in the veil's tones, drifts, and brush in bands of depth: snow-capped scrub, dead bracken, saplings, a fallen log, a stump
// and stones. The two far bands go behind the tall firs, the two near ones over their feet. Starts at their knee, tapering in.
const GY = RAIL + 8;
const FB = 270;
const FN = 100;
// Dec 5 (Adrian: glitches "on the bottom of the floor" when their train comes): their line's foot runs under the land, so nothing of it shows
// below the land's far edge, the forest floor's back (its wobble is 6). Left of the knee there's no floor, and the foot (rails, cars, men,
// lamps) showed through the gaps between our cars at our wheels' height. Now their train rises out of the ground as it climbs the knee.
const HORIZON = VY_ + (GY - VY_) * sOf(FB) + 7;
function underLand(g, view) {
  g.beginPath();
  g.rect(view.l - 400, view.t - 3000, view.w + 800, HORIZON - (view.t - 3000));
  g.clip();
}
const aboveLand = (y) => clamp01((HORIZON - y) / 40);
const BRUSH_V = 6;
const brushSprite = (v) =>
  sprite(`st-brush-${v}`, [-72, -60, 144, 70], (g) => {
    const r = seeded(v * 131 + 7);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.beginPath();
    g.ellipse(6, 5, 64, 5, 0, 0, TAU);
    g.fill();
    // The drift it sits in.
    const hump = [-66, -44, -22, 0, 22, 44, 66].map((x, i) => [x, 4 - Math.sin((i / 6) * Math.PI) * (5 + r() * 6)]);
    g.fillStyle = '#434c5f';
    g.beginPath();
    g.moveTo(-68, 6);
    for (const [x, y] of hump) g.lineTo(x, y);
    g.lineTo(68, 6);
    g.fill();
    g.fillStyle = 'rgba(140,154,184,.35)';
    g.beginPath();
    g.moveTo(-64, 4);
    for (const [x, y] of hump.slice(0, 4)) g.lineTo(x, y - 0.5);
    g.quadraticCurveTo(-20, 1, -60, 5);
    g.fill();
    if (v === 4) {
      // A fallen log, snow along its back, its broken end pale.
      g.fillStyle = '#1b130c';
      g.beginPath();
      g.roundRect(-50, -12, 92, 12, 6);
      g.fill();
      g.fillStyle = 'rgba(120,96,70,.35)';
      g.fillRect(-44, -9, 70, 1.2);
      g.fillStyle = '#7a6448';
      g.beginPath();
      g.ellipse(40, -6, 3.5, 6, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(196,210,232,.7)';
      g.beginPath();
      g.ellipse(-6, -12, 44, 3, 0, Math.PI, TAU);
      g.fill();
    } else if (v === 5) {
      // A stump and two stones.
      g.fillStyle = '#17110b';
      g.beginPath();
      g.moveTo(-14, 2);
      g.lineTo(-11, -20);
      g.lineTo(11, -22);
      g.lineTo(15, 2);
      g.fill();
      g.fillStyle = 'rgba(196,210,232,.75)';
      g.beginPath();
      g.ellipse(0, -21, 12, 3.2, -0.05, 0, TAU);
      g.fill();
      for (const [x, w] of [[30, 11], [44, 7]]) {
        g.fillStyle = '#20262f';
        g.beginPath();
        g.ellipse(x, 0, w, w * 0.6, 0, Math.PI, TAU);
        g.fill();
        g.fillStyle = 'rgba(196,210,232,.6)';
        g.beginPath();
        g.ellipse(x - 1, -w * 0.5, w * 0.7, 2, 0, Math.PI, TAU);
        g.fill();
      }
    }
    // Scrub: dark needled tufts with snow on their tops.
    const n = v === 4 || v === 5 ? 1 : 3 + (v % 2);
    for (let k = 0; k < n; k++) {
      const x = -46 + r() * 92;
      const w = 9 + r() * 12;
      const h = w * (0.9 + r() * 0.6);
      g.fillStyle = '#0a101a';
      g.beginPath();
      g.moveTo(x - w, 3);
      for (let j = 0; j <= 8; j++) {
        const u = j / 8;
        const y = 3 - Math.sin(u * Math.PI) * h * (j % 2 ? 0.8 : 1);
        g.lineTo(x - w + 2 * w * u, y);
      }
      g.fill();
      g.fillStyle = 'rgba(176,192,222,.5)';
      g.beginPath();
      g.ellipse(x - w * 0.2, 3 - h * 0.9, w * 0.55, 2.2, -0.1, 0, TAU);
      g.fill();
    }
    // Dead bracken and grass stalks out of the snow.
    g.strokeStyle = 'rgba(122,98,66,.75)';
    g.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      const x = -54 + r() * 108;
      const h = 8 + r() * 16;
      const bend = (r() - 0.3) * 10;
      g.beginPath();
      g.moveTo(x, 3);
      g.quadraticCurveTo(x + bend * 0.3, 3 - h * 0.6, x + bend, 3 - h);
      g.stroke();
    }
    // A low drift lapping over their feet.
    g.fillStyle = '#4a5468';
    g.beginPath();
    g.moveTo(-60, 7);
    for (let x = -60; x <= 60; x += 15) g.lineTo(x, 3 - Math.abs(Math.sin(x * 0.07 + v)) * 3);
    g.lineTo(60, 7);
    g.fill();
  });
function forestFloor(g, view, vx, s, kx, bands) {
  const l = view.l - 120;
  const right = view.l + view.w + 120;
  const x0 = Math.max(l, kx - 80);
  if (x0 >= right) return;
  const yAt = (z) => VY_ + (GY - VY_) * sOf(z);
  // The ground itself, once, with the far bands: wavy back and front edges, a paler swell through its middle.
  if (bands[0] === FB) {
    const yb = yAt(FB);
    const yn = yAt(FN);
    const taper = (x) => clamp01((x - kx + 80) / 320);
    const back = (x) => mix(yn, yb, taper(x)) + Math.sin((x + s * 0.8) * 0.019) * 4 + Math.sin((x + s * 0.8) * 0.053) * 2;
    const front = (x) => yn + Math.sin((x + s * 0.9) * 0.031) * 2.5 + 2;
    const pts = [];
    for (let x = Math.floor(x0 / 12) * 12; x <= right + 12; x += 12) pts.push(x);
    g.fillStyle = '#353d4e';
    g.beginPath();
    pts.forEach((x, i) => (i ? g.lineTo(x, back(x)) : g.moveTo(x, back(x))));
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i], front(pts[i]));
    g.fill();
    g.fillStyle = 'rgba(120,134,162,.22)';
    g.beginPath();
    pts.forEach((x, i) => (i ? g.lineTo(x, mix(back(x), front(x), 0.35)) : g.moveTo(x, mix(back(x), front(x), 0.35))));
    for (let i = pts.length - 1; i >= 0; i--) {
      const x = pts[i];
      g.lineTo(x, mix(back(x), front(x), 0.62) + Math.sin((x + s * 0.85) * 0.027) * 3);
    }
    g.fill();
  }
  bands.forEach((z, bi) => {
    const sz = sOf(z);
    const a = vx + (x0 - vx) / sz;
    const b = vx + (right - vx) / sz;
    const step = 60 + bi * 14;
    const one = (g, t, x, y = GY) => {
      const k = 0.6 + t.h * 0.6;
      if (z === FB && t.j > 0.82) return fir(g, x, y + 2, 50 + t.h * 60, 1, t.v);
      g.save();
      g.translate(x, y + 3);
      g.scale(k * (t.j > 0.5 ? -1 : 1), k);
      stamp(g, brushSprite(Math.floor(t.j * 97) % BRUSH_V));
      g.restore();
    };
    // Runs stamped whole (`runAt`), except one reaching left of the knee while the knee is on screen: nothing grows past it.
    const iMin = x0 > l ? Math.floor((a + s) / step) - 1 : -Infinity;
    onPlane(g, vx, z, () => {
      let at = null;
      let whole = false;
      for (const tr of grove(a, b, s, step, 41 + z, -1.6)) {
        const c = Math.floor(tr.i / RUN);
        if (c !== at) {
          at = c;
          whole = c * RUN >= iMin;
          if (whole) {
            const u0 = c * RUN * step;
            g.save();
            g.translate(u0 - s, GY);
            runAt(
              g,
              `floor|${z}|${c}`,
              () =>
                [...runSlots(c, step, 41 + z, -1.6)].reduce((e, t) => {
                  const x = t.u - u0;
                  if (z === FB && t.j > 0.82) return firExt(e, x, 2, 50 + t.h * 60, t.v);
                  const k = 0.6 + t.h * 0.6;
                  return growExt(e, x, 3, k, k, BRUSH_BOX);
                }, [Infinity, Infinity, -Infinity, -Infinity]),
              (cg) => {
                for (const t of runSlots(c, step, 41 + z, -1.6)) one(cg, t, t.u - u0, 0);
              },
            );
            g.restore();
          }
        }
        if (!whole) one(g, tr, tr.x);
      }
    });
  });
}
// A car's block behind its front: the roof's top running back toward the vanishing point, the end facing the screen's middle carried
// round, darker going back, a gold edge where it turns.
const BACK = (FOC_ + SZ - 16) / (FOC_ + SZ + 16);
function block(g, c, vx, now) {
  if (OPEN.has(c.k)) return;
  // The engine's block is its cab's: the roof and the cab's end (its front shows over the boiler).
  const eng = c === ENG;
  const [x0, x1] = eng ? [c.x0 - 6, CAB1 + 8] : [c.x0, c.x1];
  const top = eng ? c.top - 4 : c.top - 6;
  const back = ([x, y]) => [vx + (x - vx) * BACK, VY_ + (y - VY_) * BACK];
  const a = onCar(c, x0, top, now);
  const b = onCar(c, x1, top, now);
  const [ab, bb] = [back(a), back(b)];
  g.fillStyle = '#2b3240';
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.lineTo(bb[0], bb[1]);
  g.lineTo(ab[0], ab[1]);
  g.fill();
  g.fillStyle = 'rgba(206,218,238,.5)';
  g.beginPath();
  g.moveTo(ab[0], ab[1]);
  g.lineTo(bb[0], bb[1]);
  g.lineTo(mix(bb[0], b[0], 0.45), mix(bb[1], b[1], 0.45));
  g.lineTo(mix(ab[0], a[0], 0.45), mix(ab[1], a[1], 0.45));
  g.fill();
  const right = (x0 + x1) / 2 + offOf(now) < vx;
  const ex = right ? x1 : x0;
  const p = onCar(c, ex, top, now);
  const q = onCar(c, ex, eng ? FP + 10 : RY - 22, now);
  const [pb, qb] = [back(p), back(q)];
  g.fillStyle = '#161a22';
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.lineTo(q[0], q[1]);
  g.lineTo(qb[0], qb[1]);
  g.lineTo(pb[0], pb[1]);
  g.fill();
  g.strokeStyle = 'rgba(168,132,63,.7)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.lineTo(q[0], q[1]);
  g.stroke();
}
// A body, drawn upright on the tilted car (ang: the car's tilt, taken back off).
function body(g, b, now, ang) {
  const o = { vx: 0, vy: 0, ground: true, t: now, alpha: 1, gun: 0, ...b };
  g.save();
  g.translate(b.x, b.y);
  g.rotate(-ang);
  if (b.rot) {
    g.translate(0, -18);
    g.rotate(b.rot * (b.f || 1));
    stampHero(g, { ...o, x: 0, y: 18 });
  } else stampHero(g, { ...o, x: 0, y: 0 });
  g.restore();
}
// The click: a cut opens across each man as he's thrown, white at its heart and Kalpe's red at its edges; the cut's wind tears left over the
// car in streaks; splinters and straw from the carts and the men's hats go with it.
function kalpeBurst(g, t) {
  const e0 = t - KB.BURST;
  if (e0 < -20 || e0 > 1400) return;
  ['k1', 'k2', 'k3'].forEach((k, i) => {
    const e = e0 - i * KB.GAP;
    if (e < 0 || e > 420) return;
    const [mx] = AT[k];
    const my = KAL.top - 24;
    const u = e / 420;
    const len = 34 * ease(Math.min(1, e / 90));
    g.save();
    g.translate(mx, my);
    g.rotate(-0.5 + i * 0.35);
    g.strokeStyle = `rgba(255,255,255,${(1 - u).toFixed(2)})`;
    g.lineWidth = 3 * (1 - u) + 0.6;
    g.beginPath();
    g.moveTo(-len, 0);
    g.lineTo(len, 0);
    g.stroke();
    g.strokeStyle = `rgba(214,58,48,${(0.8 * (1 - u)).toFixed(2)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-len * 1.2, 2.5);
    g.lineTo(len * 1.2, 2.5);
    g.moveTo(-len * 1.1, -2.5);
    g.lineTo(len * 1.1, -2.5);
    g.stroke();
    g.restore();
  });
  // The cut's wind: long pale streaks racing left over the car, thinning out.
  if (e0 > 0 && e0 < 700) {
    const u = e0 / 700;
    for (let k = 0; k < 9; k++) {
      const r = seeded(k * 17 + 3);
      const y = KAL.top - 8 - r() * 52;
      const x1 = KAL.x1 - 40 - r() * 80 - u * (500 + r() * 300);
      const x0 = x1 + 40 + r() * 60;
      g.strokeStyle = `rgba(226,234,248,${(0.5 * (1 - u)).toFixed(2)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
    }
  }
  // Pieces: splinters and straw off the carts, a hat or two, flung left and falling.
  for (let k = 0; k < 18; k++) {
    const r = seeded(k * 29 + 11);
    const e = (e0 - (k % 3) * KB.GAP) / 1000;
    if (e < 0 || e > 1.3) continue;
    const ox = AT[`k${(k % 3) + 1}`][0] + (r() - 0.5) * 30;
    const x = ox - (260 + r() * 260) * e;
    const y = KAL.top - 20 - r() * 20 - (220 + r() * 220) * e + 900 * e * e;
    if (y > RY + 200) continue;
    g.save();
    g.translate(x, y);
    g.rotate(e * (8 + r() * 10) * (k % 2 ? 1 : -1));
    if (k < 3) {
      g.fillStyle = '#121316';
      g.fillRect(-5, -1.5, 10, 2.5);
      g.fillRect(-3, -4, 6, 3);
    } else if (k % 2) {
      g.fillStyle = '#c8a860';
      g.fillRect(-4, -0.4, 8, 0.8);
    } else {
      g.fillStyle = '#6a4a2c';
      g.fillRect(-3, -1, 6, 2);
    }
    g.restore();
  }
}
function kalpeShadow(g, t) {
  const [x, y] = AT.kalpe;
  const a = clamp01((t - KT.SMOKE) / 100) * (1 - clamp01((t - KT.DARK[0]) / 300));
  g.globalAlpha = a * 0.92;
  g.drawImage(decoySprite(), x - 60, y - 100);
  for (let k = 0; k < 7; k++) {
    const u = (t / 700 + k / 7) % 1;
    g.globalAlpha = a * 0.55 * (1 - u);
    glow(g, '8,8,12', x - 14 + k * 5, y - 20 - u * 40, 14 + u * 14, 1);
  }
  g.globalAlpha = 1;
}
function euanCards(g, t, now) {
  const [x, y] = AT.euan;
  // The ring, the men's rounds joining it once they're cards. Dec 6: for Kalpe's charge the ring opens out into a shield round the two of
  // them (more cards fanning out of it), takes the blast with a shudder, and closes back to the ring.
  const ring = 7 + ET.FIRE.filter((k) => t > k + ET.JOIN).length;
  const sh = ease(span(t, ...KC.SHIELD)) * (1 - ease(span(t, ...KC.OPEN)));
  const e = t - ET.BOOM;
  const jolt = e >= 0 && e < 320 ? Math.sin((e / 320) * Math.PI) * 0.18 : 0;
  const n = sh > 0 ? 18 : ring;
  const th = now / 700;
  const ts = now / 260;
  const back = [];
  const front = [];
  for (let k = 0; k < n; k++) {
    const a = th + (k * TAU) / ring;
    const as = ts + (k * TAU) / n;
    const r = 1 + jolt;
    // Cards past the ring's own come out of its middle and go back into it.
    const o = k < ring ? [x + Math.cos(a) * 30, y - 30 + Math.sin(a) * 9] : [x, y - 30];
    const p = [SHIELD_C[0] + Math.cos(as) * 42 * r, SHIELD_C[1] + Math.sin(as) * 34 * r];
    const cx = mix(o[0], p[0], sh);
    const cy = mix(o[1], p[1], sh);
    const ang = mix(a * 0.6, as + Math.PI / 2, sh);
    const sq = mix(Math.abs(Math.cos(a)) * 0.8 + 0.2, 1, sh);
    (sh < 0.5 && Math.sin(a) < 0 ? back : front).push([cx, cy, ang, k < ring ? sq : sq * sh]);
  }
  if (sh > 0) {
    g.strokeStyle = `rgba(201,162,74,${(0.22 * sh + jolt).toFixed(2)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(SHIELD_C[0], SHIELD_C[1], 42 * (1 + jolt), 34 * (1 + jolt), 0, 0, TAU);
    g.stroke();
  }
  for (const [cx, cy, a, sq] of [...back, ...front]) if (sq > 0.05) card(g, cx, cy, a, sq);
  if (jolt > 0) light(g, '255,226,170', SHIELD_C[0] - 30, SHIELD_C[1], 40, jolt * 3);
  ET.FIRE.forEach((k, i) => {
    const s = t - k - ET.STOP;
    if (s < 0 || s > ET.JOIN) return;
    const px = x - 42 - i * 3;
    const py = y - 28 + (i % 2 ? -4 : 3);
    if (s < ET.CARD) {
      const j = Math.sin(s * 0.08) * 0.6;
      g.fillStyle = '#ffe7a8';
      g.fillRect(px - 2 + j, py - 0.8, 4, 1.6);
      light(g, '255,220,150', px, py, 8, 0.5 * (1 - s / ET.CARD));
    } else {
      const u = ease((s - ET.CARD) / (ET.JOIN - ET.CARD));
      card(g, mix(px, x + 30, u), mix(py, y - 30, u) - Math.sin(u * Math.PI) * 14, u * 5, mix(0.2, 1, Math.min(1, u * 3)));
    }
  });
  // Kalpe's charge on the roof: a dark brick, its red lamp blinking faster to the blast.
  if (t >= KC.PLANT[0] + 140 && t < ET.BOOM) {
    const [bx] = BOMB;
    const top = EUA.top;
    g.fillStyle = '#16171b';
    g.fillRect(bx - 5, top - 5, 10, 5);
    g.fillStyle = '#5a1e18';
    g.fillRect(bx - 4, top - 4, 8, 1.2);
    const left = ET.BOOM - t;
    const per = mix(80, 320, clamp01(left / 1000));
    if (left % per < per * 0.45) {
      g.fillStyle = '#ff5a40';
      g.fillRect(bx + 1.5, top - 7, 2, 2);
      light(g, '214,58,48', bx + 2.5, top - 6, 7, 0.85);
    }
  }
}
function card(g, x, y, a, sq) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(Math.max(0.14, sq), 1);
  g.fillStyle = '#0d0d10';
  g.fillRect(-3.6, -5, 7.2, 10);
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.6;
  g.strokeRect(-2.8, -4.2, 5.6, 8.4);
  g.fillStyle = '#c9a24a';
  g.beginPath();
  g.moveTo(0, -2);
  g.lineTo(1.2, 0);
  g.lineTo(0, 2);
  g.lineTo(-1.2, 0);
  g.closePath();
  g.fill();
  g.restore();
}
// A round's tracer for 90 ms from the shooter's gun toward its mark, a flash at the gun.
function tracers(g, [c, bodies, bt, shots], now) {
  const list = bt >= 0 ? shots.map(([k, id, to, stop]) => [bt - k, id, to, stop]) : [];
  if (bt < 0)
    for (const [k, cc] of IDLE_FIRE) {
      if (cc !== c) continue;
      const ph = (now + k * 613) % 1700;
      const hero = bodies.find((b) => b.id < 9104 && b.id > 9100);
      if (hero) list.push([ph, k, [hero.x + 30 + (k % 3) * 18, hero.y - 40 - (k % 2) * 20]]);
    }
  for (const [s, id, to, stop] of list) {
    if (s < 0 || s > 90) continue;
    const m = bodies.find((b) => b.id === 9110 + id);
    if (!m || m.rot || m.noGun || !isMan(m)) continue;
    const gx = m.x + (m.f || 1) * 22;
    const gy = m.y - 19;
    const u = s / 90;
    const ex = stop ? to[0] : mix(gx, to[0], Math.min(1, u * 2.4));
    const ey = stop ? to[1] : mix(gy, to[1], Math.min(1, u * 2.4));
    g.strokeStyle = `rgba(255,226,160,${(0.9 * (1 - u)).toFixed(2)})`;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(mix(gx, ex, Math.max(0, u * 2.4 - 0.6)), mix(gy, ey, Math.max(0, u * 2.4 - 0.6)));
    g.lineTo(ex, ey);
    g.stroke();
    if (s < 50) light(g, '255,200,120', gx, gy, 14, 0.9 * (1 - s / 50));
  }
}
// The gantry (E): a lattice post behind their line, its beam running toward us over both tracks (drawn foreshortened), signals over each.
const GANT_TOP = -40;
const gantDy = (x, now) => railY(x, now) - RY;
function gantryFar(g, x, now) {
  const dy = gantDy(x, now);
  g.fillStyle = '#0d1119';
  g.fillRect(x + 40, GANT_TOP + dy, 12, RY - 16 - GANT_TOP);
  g.strokeStyle = '#1c2230';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let y = GANT_TOP + 8; y < RY - 20; y += 16) {
    g.moveTo(x + 40, y + dy);
    g.lineTo(x + 52, y + 16 + dy);
  }
  g.stroke();
  g.fillStyle = '#0b0d12';
  g.fillRect(x + 6, GANT_TOP + 6 + dy, 14, 30);
  light(g, '90,230,140', x + 13, GANT_TOP + 14 + dy, 10, 0.75);
}

// ---------- Fire and explosions (Nov 28, latest, Adrian: "add explosions on the other train ... make it cool and action!") ----------
// A blast at drawn (x, y), e ms after it goes, sc its size: the flash, a fireball of hot blobs swelling and rising, the shock ring, burning
// pieces flung out under gravity, embers, then dark smoke rolling up and torn back by the wind. Glow sprites only (no gradients per frame).
// wind: how far the smoke is torn back (1 on the moving train; a still basin passes less).
export function boom(g, x, y, e, sc, seed, wind = 1) {
  if (e < 0 || e > 3200) return;
  const r = seeded(seed);
  // Smoke first (under the fire): dark rolls rising, blown back.
  for (let k = 0; k < 9; k++) {
    const d = 120 + r() * 300;
    const q = (e - d) / 2800;
    if (q <= 0 || q >= 1) continue;
    const px = x + (r() - 0.5) * 40 * sc - q * 220 * sc * wind;
    const py = y - q * 150 * sc - r() * 20;
    g.globalAlpha = 0.6 * Math.sin(q * Math.PI) * (q < 0.1 ? q * 10 : 1);
    glow(g, '18,16,20', px, py, (24 + q * 70) * sc, 1, (20 + q * 56) * sc);
  }
  g.globalAlpha = 1;
  if (e < 140) light(g, '255,236,200', x, y, (50 + e * 0.8) * sc, 0.8 * (1 - e / 140));
  // The fireball.
  for (let k = 0; k < 10; k++) {
    const a = r() * TAU;
    const d = (12 + r() * 26) * sc * ease(e / 260);
    const life = 520 + r() * 420;
    const q = e / life;
    if (q >= 1) continue;
    const px = x + Math.cos(a) * d - q * 30 * sc;
    const py = y + Math.sin(a) * d * 0.7 - q * 44 * sc;
    const rr = (16 + r() * 18) * sc * (0.5 + ease(q * 2) * 0.8);
    // A body of orange with shape, a hot core added in it (/rate round 1: added blobs alone burned out to a white ball).
    g.globalAlpha = (1 - q) * 0.85;
    glow(g, q < 0.4 ? '236,110,34' : '170,62,26', px, py, rr, 1);
    g.globalAlpha = 1;
    if (q < 0.5) light(g, '255,206,120', px, py - rr * 0.1, rr * 0.55, (0.5 - q) * 0.9);
    if (q > 0.3) {
      g.globalAlpha = (q - 0.3) * 0.9;
      glow(g, '40,22,16', px, py - 4, rr * 0.8, 1);
      g.globalAlpha = 1;
    }
  }
  // The shock ring.
  if (e < 360) {
    g.strokeStyle = `rgba(255,236,200,${(0.7 * (1 - e / 360)).toFixed(2)})`;
    g.lineWidth = 3 * (1 - e / 360) + 0.5;
    g.beginPath();
    g.ellipse(x, y, (20 + e * 0.55) * sc, (8 + e * 0.2) * sc, 0, 0, TAU);
    g.stroke();
  }
  // Burning pieces and dark splinters.
  const s = e / 1000;
  for (let k = 0; k < 16; k++) {
    const a = -Math.PI * (0.08 + r() * 0.84);
    const v = (220 + r() * 380) * sc;
    const px = x + Math.cos(a) * v * s - s * 60;
    const py = y + Math.sin(a) * v * s + 700 * s * s;
    if (s > 1.6) break;
    g.save();
    g.translate(px, py);
    g.rotate(s * (6 + k));
    if (k % 3 === 0) {
      g.fillStyle = '#ffb35a';
      g.fillRect(-2, -1, 4, 2);
      light(g, '255,150,60', 0, 0, 8, 0.7 * (1 - s / 1.6));
    } else {
      g.fillStyle = '#1a120c';
      g.fillRect(-4 * sc, -1.2, 8 * sc, 2.4);
    }
    g.restore();
  }
  // Embers, rising.
  for (let k = 0; k < 14; k++) {
    const q = (e - r() * 300) / 1800;
    if (q <= 0 || q >= 1) continue;
    const px = x + (r() - 0.5) * 80 * sc - q * 120 + Math.sin(q * 9 + k) * 6;
    const py = y - q * (120 + r() * 120) * sc;
    light(g, '255,170,80', px, py, 3, (1 - q) * 0.9);
  }
}
// Fire left burning where the keg went off: tongues flickering on the wreck, its light, smoke torn back over the cars.
function fire(g, x, y, e, now) {
  if (e < 200) return;
  const a = Math.min(1, (e - 200) / 400);
  for (let k = 0; k < 8; k++) {
    const q = (now / 900 + k / 8) % 1;
    g.globalAlpha = a * 0.5 * Math.sin(q * Math.PI);
    glow(g, '22,18,20', x - 10 - q * 260, y - 20 - q * 110, 14 + q * 46, 1, 10 + q * 36);
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 6; k++) {
    const f = Math.sin(now / (70 + k * 13) + k * 2) * 0.5 + 0.5;
    const px = x - 18 + k * 7;
    light(g, k % 2 ? '255,150,50' : '255,200,110', px, y - 6 - f * 8, (7 + f * 6) * a, 0.85 * a);
  }
  light(g, '255,130,50', x, y - 8, 90 * a, 0.28 + Math.sin(now / 90) * 0.04);
}

// ---------- The fog bank (Nov 28, later, Adrian: their train "immidiatle pop ups and its kinda unrealistic ... the intro of it should be
// epic and kinda realistic and unexpected, you may add more fogs too ... smokey") ----------
// Our train runs into a bank of fog lying between the lines as it nears the big crate cars, thick by the first one, so nothing on their
// side shows when it all starts. Landing there, their whistle comes out of it, then their headlamp's glow swells inside it; the bank's end,
// fixed to the land, slides back past us from ahead, so their engine climbs out of it first and then each car. A thin smoky haze stays,
// its billows rolling, until a while after they've gone. Drawn after their train, before the forest floor and the tall firs (they stand
// dark in front of it). Mine, unseen: every number here.
const FOG_IN = [BIGS[0].x - 1700, BIGS[0].x - 300];
const FOG_THICK = 0.94;
const FOG_THIN = 0.24;
// The bank's end at the meeting (plane SZ): it reaches their engine about 2 s in, Rods' car about 5 s in.
const FOG_END0 = 5540;
const FOG_Y = [-170, 450];
const fogBand = () =>
  sprite('st-fogband', [0, FOG_Y[0], 4, FOG_Y[1] - FOG_Y[0]], (g) => {
    const at = (y) => (y - FOG_Y[0]) / (FOG_Y[1] - FOG_Y[0]);
    g.fillStyle = vgrad(g, FOG_Y[0], FOG_Y[1], [[0, 'rgba(74,86,110,0)'], [at(20), 'rgba(76,88,112,.6)'], [at(110), 'rgba(76,88,112,.96)'], [at(310), 'rgba(68,79,101,1)'], [at(385), 'rgba(60,70,90,.85)'], [1, 'rgba(58,68,88,0)']]);
    g.fillRect(0, FOG_Y[0], 4, FOG_Y[1] - FOG_Y[0]);
  });
// A rolling billow: soft puffs, lit on their tops by the moon, darker under.
const billowSprite = (v) =>
  sprite(`st-billow-${v}`, [-170, -84, 340, 168], (g) => {
    const r = seeded(v * 53 + 11);
    for (let k = 0; k < 18; k++) {
      const x = (r() - 0.5) * 200;
      const y = (r() - 0.5) * 36 + (Math.abs(x) / 100) * 10;
      const rr = 28 + r() * 32;
      const f = g.createRadialGradient(x - rr * 0.15, y - rr * 0.35, 0, x, y, rr);
      f.addColorStop(0, 'rgba(156,170,196,.34)');
      f.addColorStop(0.55, 'rgba(112,126,152,.18)');
      f.addColorStop(1, 'rgba(90,102,128,0)');
      g.fillStyle = f;
      g.beginPath();
      g.arc(x, y, rr, 0, TAU);
      g.fill();
    }
  });
const BILLOW_V = 4;
// How thick the fog is at screen x now.
function fogOf(vx, now) {
  const pre = ease(span(vx, ...FOG_IN));
  if (S.at[0] === null) return () => FOG_THICK * pre;
  const sp = splitT(now);
  const fade = sp > 0 ? 1 - ease(span(sp, 3000, 9000)) : 1;
  const xe = vx + (FOG_END0 - (V * meetT(now)) / 1000 - vx) * SS;
  return (x) => mix(FOG_THICK, FOG_THIN, ease(span(x, xe - 260, xe + 200))) * fade;
}
// The bank's end on screen (null before the meeting).
const fogEnd = (vx, now) => (S.at[0] === null ? null : vx + (FOG_END0 - (V * meetT(now)) / 1000 - vx) * SS);
// A light on their train shows as it clears the bank; inside it only a dim glow (none before their whistle has had its moment).
function fogLight(vx, now) {
  const d = fogOf(vx, now);
  const m = meetT(now);
  const glowIn = m < 0 ? 0 : S.film === null && m > 2000 ? 1 : ease(span(m, 600, 1600));
  return (x) => mix(0.3 * glowIn, 1, clamp01((FOG_THICK - d(x)) / (FOG_THICK - FOG_THIN)));
}
// Dec 13 (speed, the same picture; his "so so so laggy" train): the fog is all soft gradients, its billows three deep across the screen
// (about 2.5 screens of pixels a frame), so it's painted at a third of the screen's sharpness into `fogBuf` and laid on in one draw.
const FOG_RES = 1 / 3;
const FOG_SPAN = [-185, 515];
let fogBuf = null;
function drawFog(g0, view, vx, t, now) {
  const d = fogOf(vx, now);
  const l = view.l - 40;
  const right = view.l + view.w + 40;
  if (d(l) < 0.01 && d(right) < 0.01 && d((l + right) / 2) < 0.01) return;
  const m = g0.getTransform();
  const y0 = Math.max(FOG_SPAN[0], view.t - 4);
  const y1 = Math.min(FOG_SPAN[1], view.t + view.h + 4);
  if (y1 <= y0) return;
  const sc = Math.hypot(m.a, m.b) * FOG_RES;
  const bw = Math.ceil((right - l) * sc) + 2;
  const bh = Math.ceil((y1 - y0) * sc) + 2;
  if (!fogBuf || fogBuf.width < bw || fogBuf.height < bh) fogBuf = canvas(Math.max(bw, fogBuf?.width ?? 0), Math.max(bh, fogBuf?.height ?? 0));
  const g = fogBuf.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, bw, bh);
  g.setTransform(sc, 0, 0, sc, -l * sc, -y0 * sc);
  paintFog(g, d, l, right, vx, t, now);
  g0.drawImage(fogBuf, 0, 0, bw, bh, l, y0, bw / sc, bh / sc);
}
function paintFog(g, d, l, right, vx, t, now) {
  const band = fogBand();
  const H = FOG_Y[1] - FOG_Y[0];
  // The body: one stretch where it's even, fine strips through the bank's end (no step shows).
  const xe = fogEnd(vx, now);
  const a = xe === null ? right : Math.max(l, Math.min(right, xe - 270));
  const b = xe === null ? right : Math.max(l, Math.min(right, xe + 210));
  if (a > l) {
    g.globalAlpha = d(l);
    g.drawImage(band, l, FOG_Y[0], a - l, H);
  }
  for (let x = a; x < b; x += 8) {
    g.globalAlpha = d(x + 4);
    g.drawImage(band, x, FOG_Y[0], 9, H);
  }
  if (right > b) {
    g.globalAlpha = d(right);
    g.drawImage(band, b, FOG_Y[0], right - b, H);
  }
  // Billows in three rows, drifting with the land at their own pace and rolling on their own.
  const s = t * V;
  for (const [row, yy, step, sc, drift] of [[0, 20, 250, 1.35, 0.5], [1, 160, 220, 1.15, 0.62], [2, 320, 200, 1, 0.76]]) {
    const sh = s * drift + now * 0.01 * (row + 1);
    for (let i = Math.floor((l - 200 + sh) / step); i <= Math.ceil((right + 200 + sh) / step); i++) {
      const r = seeded(((i % 9973) + 9973) * 7 + row * 31);
      const x = i * step - sh + (r() - 0.5) * step * 0.6;
      const al = d(x) * (0.7 + r() * 0.5);
      if (al < 0.02) continue;
      const k = sc * (0.8 + r() * 0.5);
      g.globalAlpha = Math.min(1, al);
      g.save();
      g.translate(x, yy + (r() - 0.5) * 50 + Math.sin(now / 1900 + i) * 6);
      g.scale(k * (r() < 0.5 ? -1 : 1), k);
      stamp(g, billowSprite(Math.floor(r() * BILLOW_V)));
      g.restore();
    }
  }
  // The bank's end: a wall of churning billows, so it never reads as a ruled edge.
  if (xe !== null && xe > l - 300 && xe < right + 300) {
    const fade = d(xe - 300) / FOG_THICK;
    for (let k = 0; k < 7; k++) {
      const y = 40 + k * 52;
      const x = xe - 150 + Math.sin(now / 650 + k * 1.7) * 40 + (k % 2) * 50;
      g.globalAlpha = 0.85 * fade;
      g.save();
      g.translate(x, y);
      g.scale(1.5 + (k % 3) * 0.2, 1.4);
      stamp(g, billowSprite(k % BILLOW_V));
      g.restore();
    }
  }
  g.globalAlpha = 1;
}
// Mist drifting across the lens while the arrival film plays.
function drawLensMist(g, seen, now) {
  if (S.film === null) return;
  const m = S.film;
  const a = 0.2 * ease(span(m, 0, 900)) * (1 - ease(span(m, MEET_MS - 1500, MEET_MS)));
  if (a < 0.01) return;
  for (let k = 0; k < 5; k++) {
    const u = ((now / 5200 + k / 5) % 1 + 1) % 1;
    const x = seen.l + seen.w * (1.2 - u * 1.5);
    const y = seen.t + seen.h * (0.2 + 0.15 * k) + Math.sin(now / 1300 + k) * 12;
    g.globalAlpha = a * Math.sin(u * Math.PI);
    g.save();
    g.translate(x, y);
    g.scale(2.6, 2);
    stamp(g, billowSprite(k % BILLOW_V));
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- Over everything, after the light ----------
// The lamps' light and the engine's beam, the ports, the fire and the blasts, Kalpe's dark and his three flashes, the tarp flying at the
// camera, the gantry's near post, the sounds.
// Kalpe's dark, 0-1.
function darkOf(now) {
  const b1raw = rawT(1, now);
  const k = beatT(1, now);
  return b1raw < KT.DARK[0] - 50 || b1raw >= KT.OUT + 700 ? 0 : ease(span(k, KT.DARK[0], KT.DARK[0] + 200)) * (1 - ease(span(k, KT.OUT, KT.OUT + 600)));
}
// Every light on their side: the lineside lamps, the engine's beam, their lamps and ports, the blasts and fire, the hits, Kalpe's cuts.
// Nov 28, later (Adrian: "boxes should overlay or overlap the lightings of the other train ... the trees should too, even the fire or any
// lighting on the other train"): drawn after their fog, before the forest floor, the tall firs and our cars, so all of those stand over
// it; the light map multiplies over it after, so it's drawn about a third stronger (LIFT).
const LIFT = 1.4;
function drawSideLights(g, seen, vx, t, now) {
  // Their cars' lamps go out below the land's far edge with the cars (HORIZON).
  const lightUp = (g, rgb, x, y, r, a, ry) => light(g, rgb, x, y, r, a * aboveLand(y), ry);
  const s = t * V;
  const xp = portalX(t);
  const b0 = beatT(0, now);
  const b1raw = rawT(1, now);
  const b2 = beatT(2, now);
  const kdark = darkOf(now);
  const lit = 1 - kdark;
  const fog = fogLight(vx, now);
  const fl = (x) => Math.min(1, fog(x) * LIFT);
  const fd = fogOf(vx, now);
  // The lineside lamps: a warm head, a pool on the ballast and over whatever passes them.
  {
    const a = vx + (seen.l - 200 - vx) / SS;
    const b = Math.min(vx + (seen.l + seen.w + 200 - vx) / SS, xp - 60);
    for (let x = Math.floor((a + s) / POST_STEP) * POST_STEP - s; x < b; x += POST_STEP) {
      const ry = railY(x, now);
      if (ry > G - 40) continue;
      const [hx, hy] = pr(vx, x + 34, ry - 15 - POST_H + 3, SZ);
      const [px, py] = pr(vx, x + 34, ry - 14, SZ);
      const k = lit * fl(hx);
      light(g, '255,214,150', hx, hy, 10 + 14 * fd(hx), 0.9 * k);
      light(g, '255,190,110', hx, hy + 30, 70, 0.22 * k, 60);
      light(g, '255,190,110', px, py, 60, 0.3 * k, 14);
    }
  }
  // The engine's beam up the climb, the cab's fire, the van's lamps, the armoured car's ports.
  if (S.rp === null || splitT(now) < 6000) {
    const f = frameOf(ENG, now);
    const [hx, hy] = drawnOn(vx, ENG, HEAD[0] + 2, HEAD[1], now);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(hx, hy);
    g.rotate(f.ang);
    g.scale(SS, SS);
    // In the fog the beam stands out as a shaft and the lamp swells to a halo before the engine itself shows.
    const k = fl(hx);
    const thick = fd(hx);
    g.globalAlpha = lit * Math.min(1, k * (1 + thick * 1.6)) * aboveLand(hy);
    stamp(g, beamSprite());
    if (thick > 0.3) stamp(g, beamSprite());
    g.restore();
    lightUp(g, '255,236,200', hx, hy, 18, 0.9 * k);
    if (thick > 0.05) lightUp(g, '255,226,170', hx, hy, 70 + 110 * thick, 0.5 * thick * k, 40);
    // The fire: low in the gangway, through the cab window, and out of the ash pan onto the ballast and the drivers (flickering).
    const fk = 0.85 + Math.sin(now / 80) * 0.08 + Math.sin(now / 37) * 0.05;
    const [cx, cy] = drawnOn(vx, ENG, E0 + 27, FP - 10, now);
    lightUp(g, '255,140,60', cx, cy, 30 * SS, 0.6 * fk * fl(cx), 44 * SS);
    const [wx, wy] = drawnOn(vx, ENG, E0 + 83, ENG.top + 36, now);
    lightUp(g, '255,190,110', wx, wy, 34 * SS, 0.32 * fl(wx), 26 * SS);
    const [ax, ay] = drawnOn(vx, ENG, FIRE[0], RY - 4, now);
    lightUp(g, '255,120,40', ax, ay, 80 * SS, 0.5 * fk * fl(ax), 18 * SS);
    // The headlamp's spill back over the smokebox's crown and the pilot.
    const [sx, sy] = drawnOn(vx, ENG, SMK[1] - 4, BY - BR, now);
    lightUp(g, '255,230,180', sx, sy, 30 * SS, 0.28 * k, 10 * SS);
    // The tail lamp on the last car.
    const [tx, ty] = drawnOn(vx, LOGS, LOGS.x0 - 7, RY - 70, now);
    lightUp(g, '255,70,40', tx, ty, 7 * SS, 0.9 * fl(tx));
    lightUp(g, '255,70,40', tx, ty, 30 * SS, 0.18 * fl(tx));
  }
  const k1 = Math.max(0, beatT(1, now));
  LAMPS.forEach((x, i) => {
    if (k1 >= KT.CHAIN[i] && k1 < KT.OUT + 900) return;
    const [lx, ly] = drawnOn(vx, KAL, x, LAMPY[i] - 41, now);
    const k = fl(lx);
    lightUp(g, '255,206,130', lx, ly, 8 + 10 * fd(lx), 0.9 * k);
    lightUp(g, '255,190,110', lx, ly + 20, 46, 0.22 * k, 34);
  });
  for (const x of [EUA.x0 + 120, EUA.x1 - 130]) {
    const [px, py] = drawnOn(vx, EUA, x, EUA.top + 32, now);
    lightUp(g, '255,190,110', px, py, 30, 0.22 * lit * fl(px), 10);
  }
  // Rods' blast and the fire it leaves.
  if (b0 >= RT.BOOM - 10) {
    const [fx, fy] = drawnOn(vx, ROD, BLAST[0], ROD.top - 4, now);
    fire(g, fx, fy, b0 - RT.BOOM, now);
    const [bx, by] = drawnOn(vx, ROD, ...BLAST, now);
    boom(g, bx, by, b0 - RT.BOOM, SS * 2.1, 71);
  }
  // The bites, the boot landing and the man hitting the next one: a hard white flash and a ring each.
  for (const [at, x, y, rr] of [[RT.BITE1, AT.m1[0] + 2, AT.m1[1] - 27, 14], [RT.KICK, PULL[0] - 8, PULL[1] - 16, 30], [RT.HIT, AT.m2[0] - 6, AT.m2[1] - 20, 26], [RT.BITE2, KEG0[0], KEG0[1] - 26, 10]]) {
    const e = b0 - at;
    if (e < 0 || e > 160) continue;
    const [px, py] = drawnOn(vx, ROD, x, y, now);
    const u = e / 160;
    light(g, '240,244,255', px, py, rr * SS * (1 + u), 0.9 * (1 - u));
    g.strokeStyle = `rgba(255,250,236,${(0.8 * (1 - u)).toFixed(2)})`;
    g.lineWidth = 2 * (1 - u) + 0.5;
    g.beginPath();
    g.arc(px, py, rr * SS * (0.4 + u * 1.2), 0, TAU);
    g.stroke();
  }
  // Kalpe's click (Nov 28, latest): a hard white flash on each man as he goes, a red rim, and the light it throws round.
  {
    const k1now = beatT(1, now);
    ['k1', 'k2', 'k3'].forEach((k, i) => {
      const e = k1now - KB.BURST - i * KB.GAP;
      if (e < 0 || e > 300) return;
      const u = e / 300;
      const [px, py] = drawnOn(vx, KAL, AT[k][0], KAL.top - 24, now);
      light(g, '255,250,244', px, py, 30 * SS * (1 + u), 0.95 * (1 - u));
      light(g, '214,70,56', px, py, 90 * SS, 0.35 * (1 - u), 60 * SS);
      g.strokeStyle = `rgba(255,236,226,${(0.85 * (1 - u)).toFixed(2)})`;
      g.lineWidth = 2.2 * (1 - u) + 0.4;
      g.beginPath();
      g.arc(px, py, 50 * SS * (0.3 + u), 0, TAU);
      g.stroke();
    });
    const e = k1now - KB.BURST;
    if (e >= 0 && e < 220) {
      const [px, py] = drawnOn(vx, KAL, AT.k2[0], KAL.top - 24, now);
      light(g, '255,230,220', px, py, 420, 0.25 * (1 - e / 220), 300);
    }
  }
  // Euan's torches once they've caught.
  if (b2 >= EF.LIT[0]) {
    const lit = clamp01((b2 - EF.LIT[0]) / (EF.LIT[1] - EF.LIT[0]));
    for (const dx of [-11, 11]) {
      const [px, py] = drawnOn(vx, EUA, FLAG[0] + dx, FLAG[1] - 20, now);
      light(g, '255,170,90', px, py, 26 + Math.sin(now / 90 + dx) * 2, 0.55 * lit * fl(px), 14);
    }
  }
  // Kalpe's charge on Euan's roof (Dec 6).
  if (b2 >= ET.BOOM - 10) {
    const [bx, by] = drawnOn(vx, EUA, ...BOMB, now);
    boom(g, bx, by, b2 - ET.BOOM, SS * 1.6, 83);
  }
  // The first instant of each blast lights everything round it, falling off with distance (/rate round 1: a flat wash over the screen).
  for (const [e, c, at] of [[b0 - RT.BOOM, ROD, BLAST], [b2 - ET.BOOM, EUA, BOMB]]) {
    if (e < 0 || e > 220) continue;
    const [fx, fy] = drawnOn(vx, c, ...at, now);
    light(g, '255,214,170', fx, fy, 520, 0.3 * (1 - e / 220), 360);
  }
  if (kdark > 0) {
    LAMPS.forEach((x, i) => {
      const e = b1raw - KT.CHAIN[i];
      if (e < 0 || e > 300) return;
      const [px, py] = drawnOn(vx, KAL, x, LAMPY[i] - 42, now);
      light(g, '255,214,140', px, py, 40 * (1 - e / 300) + 6, 0.9 * (1 - e / 300));
    });
    // Their blind fire lights them for an instant.
    for (const [k, i] of [[1040, 2], [1120, 3], [1200, 1]]) {
      const e = beatT(1, now) - k;
      if (e < 0 || e > 60) continue;
      const [px, py] = drawnOn(vx, KAL, AT[`k${i}`][0] - 22, KAL.top - 20, now);
      light(g, '255,210,140', px, py, 40, 0.8 * (1 - e / 60));
    }
    STRIKES.forEach((st, i) => {
      const e = b1raw - st;
      if (e < -20 || e > HOLD + 260) return;
      const u = clamp01((e + 20) / (HOLD + 280));
      const [mx, my] = drawnOn(vx, KAL, AT[`k${i + 1}`][0], KAL.top - 22, now);
      const [fx, fy] = drawnOn(vx, KAL, i ? AT[`k${i}`][0] : AT.kalpe[0], KAL.top - 22, now);
      const nx = -(my - fy);
      const ny = mx - fx;
      const nl = Math.hypot(nx, ny) || 1;
      const wv = 3 * (1 - u);
      g.fillStyle = `rgba(220,236,255,${(0.75 * (1 - u)).toFixed(2)})`;
      g.beginPath();
      g.moveTo(mix(fx, mx, u * 0.8), mix(fy, my, u * 0.8));
      g.lineTo(mx + (nx / nl) * wv, my + (ny / nl) * wv);
      g.lineTo(mx - (nx / nl) * wv, my - (ny / nl) * wv);
      g.closePath();
      g.fill();
      g.strokeStyle = `rgba(255,255,255,${(1 - u).toFixed(2)})`;
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(mx, my, 16, -2.4 + i * 0.5, -0.6 + i * 0.5);
      g.stroke();
      light(g, '200,224,255', mx, my, 70 * (1 - u) + 10, 0.8 * (1 - u));
      // Sparks off the cut.
      if (e > 0 && e < 220)
        for (let k = 0; k < 6; k++) {
          const a = -0.4 - k * 0.45 + i;
          const q = e / 220;
          light(g, '230,240,255', mx + Math.cos(a) * 40 * q, my + Math.sin(a) * 30 * q + 30 * q * q, 3, 1 - q);
        }
      if (e < HOLD && !S.cues.has(`shk${i}`)) {
        S.cues.add(`shk${i}`);
        S.shake = Math.max(S.shake, 5);
      }
    });
  }
}
export function drawSideOver(g, seen, vx, t, now) {
  if (S.at[0] === null) return;
  const b0 = beatT(0, now);
  const b1raw = rawT(1, now);
  const b2 = beatT(2, now);
  const kdark = darkOf(now);
  // Kalpe's dark: both trains, everything; your own shape only by the snow's light.
  if (kdark > 0) {
    // Each of his cuts lifts it for an instant (their flashes are drawn behind our cars now, so they'd be lost under it).
    const flash = STRIKES.reduce((m, st) => Math.max(m, 1 - clamp01(Math.abs(b1raw - st - 40) / 140)), 0);
    g.fillStyle = `rgba(1,2,6,${(0.66 * kdark * (1 - 0.45 * flash)).toFixed(3)})`;
    g.fillRect(seen.l - 20, seen.t - 20, seen.w + 40, seen.h + 40);
  }
  // Sounds for the beats, once each.
  if (b0 >= 0) {
    cue('r-c1', b0, RT.CAST - 90, 'whip');
    cue('r-b1', b0, RT.BITE1, 'hookbite');
    cue('r-y1', b0, RT.BITE1 + 60, 'heave');
    cue('r-kick', b0, RT.KICK, 'hitbig');
    cue('r-hit', b0, RT.HIT, 'crash');
    cue('r-c2', b0, RT.C2 + 60, 'whip');
    cue('r-b2', b0, RT.BITE2, 'hookbite');
    cue('r-sw', b0, RT.SPIN, 'swingwind');
    cue('r-sw2', b0, RT.SPIN + 480, 'swingwind');
    cue('r-let', b0, RT.LET, 'throw');
    cue('r-shot', b0, RT.SHOT, 'crack');
    cue('r-boom', b0, RT.BOOM, 'blast');
    cue('r-boom2', b0, RT.BOOM + 40, 'crash');
    cue('r-tarp', b0, RT.BOOM + 120, 'tear');
    kick('r-shk', b0, RT.BOOM, 9);
    kick('r-shk0', b0, RT.KICK, 4);
    kick('r-shk1', b0, RT.HIT, 3);
    cue('r-lid', b0, RA.LID, 'creak');
    for (let k = 0; k < 6; k += 2) cue(`r-toss${k}`, b0, RA.TOSS[0] + k * 220, 'rustle');
    cue('r-coin', b0, RA.POCKET, 'coinglint');
  }
  if (b1raw >= 0) {
    cue('k-seal', b1raw, 100, 'whisper');
    cue('k-smoke', b1raw, KT.SMOKE, 'smokebomb');
    cue('k-wind', b1raw, KT.DARK[0] - 200, 'wind');
    KT.CHAIN.forEach((k, i) => cue(`k-ch${i}`, b1raw, k, 'glass'));
    STRIKES.forEach((k, i) => cue(`k-s${i}`, b1raw, k, 'knife'));
    cue('k-sh', b1raw, KT.SHEATH[1] - 100, 'clank');
    const k1 = beatT(1, now);
    cue('k-burst', k1, KB.BURST, 'hitbig');
    cue('k-burst2', k1, KB.BURST + 20, 'swoosh');
    cue('k-burst3', k1, KB.BURST + KB.GAP * 2, 'crash');
    kick('k-bshk', k1, KB.BURST, 8);
  }
  if (b2 >= 0) {
    ET.FIRE.forEach((k, i) => cue(`e-f${i}`, b2, k, 'silenced'));
    cue('x-leap', b2, KC.FLIP1[0], 'whoosh');
    cue('x-land', b2, KC.FLIP1[1], 'heavyland');
    cue('x-plant', b2, KC.PLANT[0] + 140, 'detclick');
    cue('x-flip', b2, KC.FLIP2[0], 'swoosh');
    cue('x-land2', b2, KC.FLIP2[1], 'heavyland');
    cue('e-shield', b2, KC.SHIELD[0], 'cardburst');
    cue('e-boom', b2, ET.BOOM, 'blast');
    cue('e-boom2', b2, ET.BOOM + 30, 'roofboom');
    kick('e-shk', b2, ET.BOOM, 6);
    cue('e-plate', b2, EF.THROW[0], 'coinflick');
    cue('e-ring', b2, EF.THROW[1], 'chime');
    cue('e-grow', b2, EF.POLE[0], 'unfold');
    cue('e-lit', b2, EF.LIT[0], 'relight');
  }
  {
    const m = meetT(now);
    cue('m-whistle', m, 500, 'whistle');
    cue('m-horn', m, 1300, 'horn');
    cue('m-rise', m, 2600, 'steam');
  }
  drawLensMist(g, seen, now);
  // The tarp torn off Rods' load by the blast (C): it lifts, twists, and comes at the camera over the top left.
  if (b0 >= RT.BOOM + 60 && b0 < RT.BOOM + 2460) tarpFlight(g, vx, (b0 - RT.BOOM - 60) / 2400, now);
  if (S.rg !== null) gantryNear(g, seen, vx, S.rg - t * V, now);
}
function tarpFlight(g, vx, u, now) {
  const z = mix(SZ, -520, ease(u));
  const X = mix(STACK[0] + 120, STACK[0] - 360, u);
  const Y = mix(railY(STACK[0] + 120, now) - (RY - STACK[2]) - 10, -260, u) + Math.sin(u * Math.PI) * -60;
  const [cx, cy] = pr(vx, X, Y, z);
  const s = sOf(z);
  const W = 170;
  const H = 70;
  const rot = u * 2.4 + Math.sin(now / 180) * 0.15;
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.scale(s, s);
  // A cloth: a grid of points with travelling waves through it, filled in patches, each lit by the slope of the wave through it.
  const N = 18;
  const M = 6;
  const wave = (a, b) => Math.sin(a * 6 - now / 90) * 11 * (0.3 + a) + Math.sin(b * 3 + a * 2 + now / 140) * 5;
  const p = (i, j) => {
    const a = i / N;
    const b = j / M;
    const pinch = 1 - 0.18 * Math.pow(Math.abs(b - 0.5) * 2, 3) * (0.5 + a);
    return [(a - 0.5) * W, (b - 0.5) * H * pinch + wave(a, b)];
  };
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)];
      const slope = (wave((i + 1) / N, j / M) - wave(i / N, j / M)) / (W / N);
      const lt = clamp01(0.45 - slope * 2.2 - (j / M) * 0.15);
      g.fillStyle = `rgb(${Math.round(26 + lt * 40)},${Math.round(31 + lt * 44)},${Math.round(40 + lt * 52)})`;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.lineTo(c[0], c[1]);
      g.lineTo(d[0], d[1]);
      g.closePath();
      g.fill();
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 0.9;
      g.stroke();
    }
  }
  // Scorched along its back edge (the blast took it), its torn ropes trailing.
  g.strokeStyle = 'rgba(30,18,10,.8)';
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const [x, y] = p(i, M);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.strokeStyle = 'rgba(214,224,240,.8)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const [x, y] = p(i, 0);
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.strokeStyle = '#7a6544';
  g.lineWidth = 1.5;
  for (const j of [0, M]) {
    const [x, y] = p(N, j);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 30, y + Math.sin(now / 70 + j) * 14, x + 60, y + 6);
    g.stroke();
  }
  g.restore();
}
// The cantilever: one lattice mast beyond their line, its arm reaching toward us over both tracks well above the play area, a signal hung
// over each.
function gantryNear(g, seen, vx, x, now) {
  const dy = gantDy(x, now);
  const [fx, fy] = pr(vx, x + 46, GANT_TOP + dy, SZ + 40);
  const [nx, ny] = pr(vx, x + 46, GANT_TOP, -30);
  if (Math.max(fx, nx) < seen.l - 100 || Math.min(fx, nx) > seen.l + seen.w + 100) return;
  const d1 = 12 * sOf(SZ + 40);
  const d2 = 12 * sOf(-30);
  g.fillStyle = '#080a10';
  g.beginPath();
  g.moveTo(fx, fy - d1);
  g.lineTo(nx, ny - d2 * 0.5);
  g.lineTo(nx, ny + d2 * 0.5);
  g.lineTo(fx, fy + d1);
  g.fill();
  g.strokeStyle = 'rgba(120,138,176,.3)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const u2 = (k + 0.5) / 8;
    g.moveTo(fx + (nx - fx) * u, fy + (ny - fy) * u - mix(d1, d2 * 0.5, u));
    g.lineTo(fx + (nx - fx) * u2, fy + (ny - fy) * u2 + mix(d1, d2 * 0.5, u2));
  }
  g.moveTo(fx, fy - d1);
  g.lineTo(nx, ny - d2 * 0.5);
  g.stroke();
  const [ox, oy] = pr(vx, x + 46, GANT_TOP + 8, 0);
  g.fillStyle = '#07080b';
  g.beginPath();
  g.roundRect(ox - 8, oy, 16, 30, 3);
  g.fill();
  g.fillStyle = '#ffbf62';
  g.beginPath();
  g.arc(ox, oy + 9, 3.2, 0, TAU);
  g.fill();
  light(g, '255,190,90', ox, oy + 9, 16, 0.8);
}

// ---------- Stray rounds on our crates (B): a splintered hole; on a Winery case, wine running down from it ----------
const STRAYS = [[0, 300, -60, 30], [0, 1850, 140, 70], [0, 2700, 40, 100], [1, 1040, 90, 50], [1, 1200, -120, 90], [2, 380, 170, 80], [2, 510, 60, 40]];
const strays = new Map();
export function drawStrays(g, vx, now, you) {
  for (const [i, [b, ms, dx, up]] of STRAYS.entries()) {
    const t = beatT(b, now);
    if (t < ms) continue;
    if (!strays.has(i)) {
      if (!you || t - ms > 400) {
        strays.set(i, null);
        continue;
      }
      const car = BIGS.find((c) => you[0] < c.x + c.w);
      if (!car) {
        strays.set(i, null);
        continue;
      }
      const x = Math.max(car.x + 20, Math.min(car.x + car.w - 20, you[0] + dx));
      const y = car.top + 14 + up;
      strays.set(i, { x, y, at: now, wine: S.piece?.(x, y) === 'wine', seed: i * 7 + 3 });
      play('crack');
    }
    const h = strays.get(i);
    if (!h) continue;
    const s = now - h.at;
    if (h.wine) {
      const len = 46 * ease(s / 3200);
      g.fillStyle = 'rgba(70,8,10,.85)';
      g.beginPath();
      g.moveTo(h.x - 1.4, h.y);
      g.quadraticCurveTo(h.x + 1.5, h.y + len * 0.5, h.x - 0.6, h.y + len);
      g.lineTo(h.x + 1.6, h.y + len);
      g.quadraticCurveTo(h.x + 3, h.y + len * 0.5, h.x + 1.4, h.y);
      g.fill();
      g.beginPath();
      g.ellipse(h.x + 0.5, h.y + len + 1, 2, 2.6, 0, 0, TAU);
      g.fill();
    }
    const r = seeded(h.seed);
    g.fillStyle = 'rgba(230,200,150,.55)';
    for (let k = 0; k < 6; k++) {
      const a = r() * TAU;
      g.beginPath();
      g.moveTo(h.x, h.y);
      g.lineTo(h.x + Math.cos(a) * (3 + r() * 4), h.y + Math.sin(a) * (3 + r() * 4));
      g.lineTo(h.x + Math.cos(a + 0.3) * 2, h.y + Math.sin(a + 0.3) * 2);
      g.fill();
    }
    g.fillStyle = '#060404';
    g.beginPath();
    g.arc(h.x, h.y, 2.2, 0, TAU);
    g.fill();
    if (s < 380) {
      light(g, '255,210,140', h.x, h.y, 16 * (1 - s / 380) + 4, 0.9 * (1 - s / 380));
      g.fillStyle = '#c9a777';
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI * (0.2 + r() * 0.6) - (k % 2) * 0.5;
        const v = 60 + r() * 80;
        const q = s / 1000;
        g.fillRect(h.x + Math.cos(a) * v * q, h.y + Math.sin(a) * v * q + 300 * q * q, 2, 1.2);
      }
    }
  }
}
export const resetStrays = () => strays.clear();

// ---------- The music (G) ----------
// The fight's own theme from the meeting until a while after they've gone; down to the wind while Kalpe's dark lasts.
export function sideMusic(now) {
  if (S.at[0] === null) return null;
  const sp = splitT(now);
  if (sp > 9000) return null;
  const k = rawT(1, now);
  const dark = k < 0 ? 0 : ease(span(k, KT.DARK[0] - 300, KT.DARK[0])) * (1 - ease(span(k, KT.OUT + 200, KT.OUT + 1400)));
  const out = sp > 0 ? 1 - ease(span(sp, 5000, 9000)) : 1;
  return { level: Math.max(0.06, (1 - dark * 0.94) * Math.max(0.06, out)) };
}
export { MEET_MS };
// The track-side pines stand between our line and theirs, drawn before their train: none from their knee on (the trees in front of it are
// drawn after it, drawSideTrain), fading over 400 ahead of the knee as it comes. 1: drawn whole.
export function pineFade(R, t, now) {
  if (S.at[0] === null || (S.rp !== null && R >= S.rp)) return 1;
  const x = R - t * V;
  return clamp01((knee(now) - 300 - x) / 400);
}
