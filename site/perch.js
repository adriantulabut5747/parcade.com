// Area 8, Emman's entrance "Already There" (Nov 29; replaces "The Perch"). Nov 30, rebuilt to Adrian's beats: no rock, no fox, no snare;
// you walk in along the left lip, stop at the edge and scan the pit through the scope, see nothing, and drop down onto the left grassy
// pillar (third row); the camera goes back across the pit to Emman, waiting in the ferns on the right lip; your laser finds him; the
// talk; he drops onto the right grassy pillar; one pull on a cord uncovers his three traps on the three bottom floors; the card; the fight's
// face-off bubbles. A movie: smooth, slow moves, professional, not overdone. Lit by the pit's light (`pitSun`, larchfall.js `litHero`).
// Nov 30, later (Adrian: the walk too fast, the jumps unreal): a slow walk, each drop one real arc (`drop`) in a held wide.
//  0-6.6 s    in from black: you walk slowly along the left lip from the jungle, rifle low, the camera with you.
//  6.6-12 s   at the edge you raise the rifle; the camera goes out over your shoulder, down across the floors, to the far lip's ferns;
//             nothing; back to you lowering the rifle.
//  12.3-16.9  a held wide: the rifle onto your back; you drop one row onto the crib ledge, two steps, a hop and the dash's flip onto
//             the left pillar, the rifle off your back, kneel. (Nov 30, later, Adrian: the one big drop looked too high.)
//  16.9-20.5  a slow move back across the pit to him, crouched in the ferns, waiting. You aim, out of shot.
//  20.5-22.9  a red dot finds his boot and climbs to his chest; he looks down at it, then along it. Held talk (him).
//  23.3-26.9  one move along the laser across the pit to you. Held talk (you).
//  28.2-33.4  back on him: slowly up out of the ferns, to the lip's edge; a held wide: off it onto his hideout's roof
//             without stopping, a hop and a dash onto the right pillar. You stand.
//  32.7-36.4  no throws (Nov 30, later, Adrian picked "Already set"): his traps lie set under leaf mats the whole film; he takes up a
//             cord at his feet, one pull, and the camera runs along the bottom row as the mats come off, nearest first; he lets go.
//  38.4-41 s  the push in on him; the card; the wide for the face-off.
// Dec 6 (Adrian: revamp it: audio, better animation, colder lines, better movement, more realism; his beats kept): the sun glints on
// your scope as it comes up and his ferns shiver once across the pit (he saw it; you wanted him to, the talk says so); its own music
// (The Pit, a held breath from the dot, The Hunt from his rise; his fight's The Poacher on FIGHT!); a round chambered as you kneel; his
// steps panned from where he is; real hit-stops and a speed ramp on both pillar landings, dust off them, birds flushed by yours; the
// laser seen only where dust catches it, the dot trembling with your breath; leaves and dust keep moving through the talks; the mats
// dragged off toward him; a third line after the traps; filmfx.js's lens. Every one of those mine, unseen.
// The traps are the real ones the fight starts with (`traps` on the fight), drawn here until it starts. Every timing, pose, shot, sound
// and effect mine, unseen by Adrian; the lines are drafts.
import { play as sound, playAt, setSong, setSongLevel, songNow as playing } from './audio.js';
import { SNIPER_GUN, POACHER } from './sim.js';
import { stand, airPose, airDashPose, AIR_FLIP_MS, STRIDE } from './sniper.js';
import { PIT_STEP } from './mossmap.js';
import { hero } from './climb.js';
import { emmanBody } from './emman.js';
import { mixPose, rifleHold, muzzleOf, ST, KIT, MUZ_L } from './lastcall.js';
import { litHero } from './larchfall.js';
import { RIM, LIP, LIP_L, LIP_R, PLAT, LEDGE, bakePitWide, drawPitLive, drawHideFerns, pitSun, PIT_SHADE, WIDE_L, WIDE_T, WIDE_R, PIT_ROAD } from './killpit.js';
import { SHAKE_ROOM } from './art.js';
import { LIST, listNo } from './scene.js';
import { drawSubtitle } from './rescue.js';
import { readMs } from './film.js';
import { typedMs } from './heroes.js';
import * as Fx from './fx.js';
import { canvas, glow, light, seeded, TAU, PHONE } from './paint.js';
import { JUNGLE as J, drawFernClump, fernLean } from './rootwater.js';
import { drawLens } from './filmfx.js';

// Dev: `?campaign=1&emman=1&at=ms&hold=1` starts the intro at that story moment (quiet before it, the talks and card skipped if past) and
// holds it there. `&card=1` with hold shows the card frozen.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.has('emman') && p.has('at') ? { at: Number(p.get('at')) || 0, hold: p.has('hold'), card: p.has('card') } : null;
  } catch {
    return null;
  }
})();
let quiet = false;
const play = (name) => quiet || sound(name);
// A sound from where it happens on screen (pan from the camera's middle), quieter when it's far.
const playP = (name, pan, vol = 1) => quiet || playAt(name, pan, vol);

const PI = Math.PI;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

// ---------- Where things are (world units; the lips' top is RIM) ----------
// Nov 30 (Adrian): you both drop onto the third row's grassy pillars (second highest), you the left (P5), he the right (P7).
const [, , , , , P5, , P7] = PLAT;
const WALK_FROM = -440;
// Dec 7 (Adrian: Area 7 ends in ferns, "through the ferns"): you step out of the same clump the road ended in (rootwater.js), its front
// over you, parting as you come through. Its back is `lipDress`'s ferns at LIP.ferns.
const FERNS_AT = WALK_FROM + 15;
const EDGE_YOU = [LIP_L - 14, RIM];
const YOU = [P5.x + P5.w / 2, P5.y];
const E_HIDE = [LIP.hide, RIM];
const E_EDGE = [LIP_R + 6, RIM];
const E_P9 = [P7.x + P7.w / 2, P7.y];
// Nov 30, later (Adrian picked "down the bank in two short moves"): each of you drops one row onto a step, then hops and dashes to the
// pillar. Yours the crib ledge on the left bank (killpit.js `LEDGE`), his his hideout's roof (mossmap.js `PIT_STEP`).
const LEDGE_AT = [LEDGE.x + 34, LEDGE.y];
const LEDGE_GO = [LEDGE.x + LEDGE.w - 6, LEDGE.y];
const ROOF_AT = [PIT_STEP[0] + 52, PIT_STEP[2]];
const ROOF_GO = [PIT_STEP[0] + 8, PIT_STEP[2]];
// A real drop: level speed across, true gravity down (rises h, then falls to b), so it hangs and lands with weight, not a quick hop.
function drop(a, b, u, h) {
  const k = Math.sqrt(2 * h) + Math.sqrt(2 * h + 2 * (b[1] - a[1]));
  return [mix(a[0], b[0], u), a[1] - k * Math.sqrt(2 * h) * u + (k * k * u * u) / 2];
}
// Off a step and across with the game's own moves: a hop, the dash in the air (its tucked front flip, sniper.js `airDashPose`, level), then
// down onto the floor under true gravity. t ms from the takeoff. Every number mine.
const HOP_MS = 260;
const HOP_UP = 30;
const GRAV = 1.5e-3;
const fallMs = (a, b) => Math.sqrt((2 * (b[1] - a[1] + HOP_UP)) / GRAV);
const hopMs = (a, b) => HOP_MS + AIR_FLIP_MS + fallMs(a, b);
function hopDash(a, b, t) {
  const f = Math.sign(b[0] - a[0]);
  const top = a[1] - HOP_UP;
  const x1 = a[0] + f * 30;
  const x2 = b[0] - f * 22;
  if (t < HOP_MS) {
    const u = t / HOP_MS;
    return { x: mix(a[0], x1, u), y: a[1] - HOP_UP * (1 - (1 - u) ** 2), rot: 0, P: airPose(0.15 * u, 0) };
  }
  if (t < HOP_MS + AIR_FLIP_MS) {
    const u = (t - HOP_MS) / AIR_FLIP_MS;
    return { x: mix(x1, x2, u), y: top, rot: TAU * ease(u), P: airDashPose(u) };
  }
  const d = t - HOP_MS - AIR_FLIP_MS;
  const u = clamp01(d / fallMs(a, b));
  return { x: mix(x2, b[0], u), y: Math.min(b[1], top + 0.5 * GRAV * d * d), rot: 0, P: airPose(mix(0.5, 0.95, u), 0) };
}
// A slow walk: eases in over its first steps, an even pace, eases to a stop.
function walkU(u, a = 0.15, d = 0.2) {
  const v = 1 / (1 - a / 2 - d / 2);
  if (u < a) return (v * u * u) / (2 * a);
  if (u < 1 - d) return v * (a / 2 + u - a);
  return 1 - (v * (1 - u) ** 2) / (2 * d);
}

// ---------- The clock (story ms) ----------
// Nov 30 (Adrian: the walk too fast, the jumps unreal): a slow walk (about 50 px/s), a held wide for each drop, 1.5 s in the air.
const T = {
  // Dec 6 (Adrian: "more realism"): the sun catches your scope as it comes up (GLINT); across the pit the ferns shiver once (SHIVER):
  // he saw it. You lower the rifle as if you saw nothing; your dot finds him later because you did.
  GLINT: 7250, SHIVER: 10700,
  // Dec 6, round 2: down in a hide behind his ferns while you look (nothing to see but the shiver); his eyes come up out of them as the
  // camera reaches him, then his hand goes back to the hatchet on his belt.
  RISE0: 18200, RISE1: 20000,
  ARRIVE: 6600, RAISE: 6900, SWEEP: 7500, SWEEP2: 9100, LOWER: 11700, BACK: 11500,
  WIDE1: 12300, SLING: 12300, CROUCH: 12900, STEP: 13300, ONLEDGE: 13720, GO: 14300, LEAP: 14600,
  LANDED: 14600 + Math.round(hopMs(LEDGE_GO, YOU)), UNSLING: 16000, TO_EM: 16900, KNEEL: 16900,
  DOT: 20500, CLIMB: 21100, SAY1: 22900, LINE: 23300, YOU: 26900, SAY2: 27300,
  EUP: 28200, EDGE: 29500, ESTEP: 30200, EROOF: 30530, LEAP1: 30780, P9: 30780 + Math.round(hopMs(ROOF_GO, E_P9)),
  // Nov 30, later (Adrian picked "Already set" over the throws): he takes up a cord at his feet, one pull, the mats come off.
  PICK: 32700, TUG: 34000, REVEAL: [34450, 35100, 35750], DROP: 36400, SAY3: 36900, PUSH: 37300, CARD: 38000,
};
Object.assign(T, { YOUUP: T.P9, WIDE: T.CARD + 100, END: T.CARD + 2000 });
export const PERCH_T = T;

// Story time runs at rateS: a short hit-stop as each mat comes off; on both pillar landings a real one (~130 ms) and a speed ramp back
// up from 0.4 (Dec 6). [story ms, stop ms, ramp story ms].
const STOPS = [...T.REVEAL.map((a) => [a + 10, 60, 0]), [T.LANDED + 10, 130, 380], [T.P9 + 10, 130, 380]];
function rateS(s) {
  for (const [a, d, r] of STOPS) {
    const e = a + d * 0.02;
    if (s >= a && s < e) return 0.02;
    if (r && s >= e && s < e + r) return mix(0.4, 1, ease((s - e) / r));
  }
  return 1;
}
const WARP = (() => {
  const w = [0];
  while (w[w.length - 1] < T.END + 1400) w.push(w[w.length - 1] + rateS(w[w.length - 1]));
  return Float64Array.from(w);
})();
const FILM_MS = WARP.length - 1;
const story = (t) => (t <= 0 ? t : t >= FILM_MS ? WARP[FILM_MS] + (t - FILM_MS) : mix(WARP[Math.floor(t)], WARP[Math.floor(t) + 1], t - Math.floor(t)));
const filmOf = (s) => {
  let i = 0;
  while (i < FILM_MS && WARP[i] < s) i++;
  return i;
};
const END_FILM = filmOf(T.END);

// ---------- Lines (mine, for Adrian to change) ----------
// Dec 6: his two lines back (Adrian prefers them); the shiver is what you saw. Then his traps, the ones your look passed over.
const TALKS = {
  [T.SAY1]: [{ by: 'emman', text: 'Nobody sees me in the ferns.' }],
  [T.SAY2]: [{ by: 'you', text: 'The ferns move when you breathe.' }],
  [T.SAY3]: [{ by: 'emman', text: 'You looked right at them.' }],
};
const TALK_AT = [T.SAY1, T.SAY2, T.SAY3];
const TALK_GAP = 200;
const CARD_MS = 2700;

// ---------- Small drawing helpers ----------
// A mat of dead leaves over a set trap, there since before you came: [x, y, colour, turn] for each leaf. Mine.
const MAT = Array.from({ length: 18 }, (_, k) => {
  const a = k * 2.39996;
  const r = 3 + (k % 6) * 3.6;
  return [Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.26 - 2, ['#3a4a26', '#4f5a2c', '#5e4c34', '#465f2a'][k % 4], k * 0.7];
});
function drawMat(g, x, y) {
  g.fillStyle = 'rgba(20,16,10,.35)';
  g.beginPath();
  g.ellipse(x, y - 1, 28, 4, 0, 0, TAU);
  g.fill();
  for (const [dx, dy, c, rot] of MAT) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x + dx, y + dy, 4.4, 1.7, rot, 0, TAU);
    g.fill();
  }
}
// Leaves close to the lens on the walk in: [world x, size, which]. Baked once, small and dark, so drawn up big they're soft, out of focus
// (no canvas filter in films). Mine.
const NEAR_LEAVES = [[-500, 0.55, 0], [-290, 0.45, 1], [-130, 0.6, 2], [60, 0.5, 0]];
const NEAR_S = 0.35;
const nearLeaves = (() => {
  let out = null;
  return () => {
    if (out) return out;
    out = [0, 1, 2].map((i) => {
      const [w, h] = [120, 64];
      const c = canvas(Math.round(w * NEAR_S), Math.round(h * NEAR_S));
      const cg = c.getContext('2d');
      cg.setTransform(NEAR_S, 0, 0, NEAR_S, (w / 2) * NEAR_S, h * NEAR_S);
      const r = seeded(7700 + i);
      if (i === 1) J.palmetto(cg, 0, 2, 52, r);
      for (let k = 0; k < 3; k++) J.fern(cg, -34 + k * 30 + r() * 10, 4, 34 + r() * 14, r);
      if (i !== 1) J.leafCluster(cg, (r() - 0.5) * 40, -6, 22, r);
      cg.setTransform(1, 0, 0, 1, 0, 0);
      cg.globalCompositeOperation = 'source-atop';
      cg.fillStyle = 'rgba(8,18,12,.9)';
      cg.fillRect(0, 0, c.width, c.height);
      return c;
    });
    return out;
  };
})();
// The camera's spring (raid.js's): starts gently, travels, settles without overshoot. tau about its settle time; 0 jumps (only under black).
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = tau <= 0 ? 0 : Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      const goal = target[key] ?? 0;
      if (tau <= 0) {
        c[key] = goal;
        v[key] = 0;
        continue;
      }
      v[key] += (w * w * (goal - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}


// you, boss: the room's player ids. card: the page's title card (not used: this one draws its own). name: what your lines say.
export function perchEntrance(stop, you, boss, card, met, name) {
  let start = null;
  let last = 0;
  let barsOut = null;
  let camLast = null;
  let eye = null;
  let trauma = 0;
  let pic = null;
  let held = 0;
  let holdAt = null;
  let holdKey = null;
  let holdFrom = 0;
  let talk = null;
  const done = new Set();
  const cam = follower();
  const fired = new Set();
  const cues = new Set();
  const bits = [];
  let look = { color: '#c8423a', warm: false };
  let lastS = null;
  let songNow = null;
  // Birds your landing flushes out of the far trees: [x, y, vx, vy, phase] at the landing, flown on the story clock.
  let birds = [];
  const spots = (stop.traps ?? [[175, 420], [480, 420], [785, 420]]).map(([x, y]) => ({ x, y }));
  // Uncovered nearest first: ORDER[k] is the spot of the k-th mat to come off.
  const ORDER = spots.map((p, i) => i).sort((a, b) => Math.abs(spots[a].x - E_P9[0]) - Math.abs(spots[b].x - E_P9[0]));
  const once = (k, at, s, fn) => {
    cues.add(k);
    if (s >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const br = (clock, p = 800) => Math.sin(clock / p) * 0.5;
  const ft = (now) => (start === null ? 0 : holdAt !== null ? holdAt : now - start - held);
  const cardAge = (now) => (holdKey === 'card' ? now - holdFrom : done.has('card') ? CARD_MS : 0);

  // ---------- Emman ----------
  const eo = (x, y, f, P, more = {}) => ({ x, y, f, P, ...more });
  const REST = [[3, -19], [6, -17]];
  // His near hand back on the hatchet's haft at his belt while he waits.
  const HAFT = [[3, -19], [-5, -17]];
  const SINK = 56;
  const sinkAt = (s) => SINK * (1 - ease(span(s, T.RISE0, T.RISE1)));
  const mixR2 = (A, B, u) => A.map((p, i) => lerpP(p, B[i], u));
  // His near hand on the cord: down to its end at his feet, up holding it, forward to gather, the pull up and back, easing, let go.
  const C_LOW = [10, -9];
  const C_HOLD = [10, -20];
  const C_GATHER = [15, -14];
  const C_YANK = [-6, -34];
  const C_AFTER = [-2, -26];
  function cordHand(s) {
    if (s < T.PICK + 450) return lerpP(REST[1], C_LOW, ease(span(s, T.PICK, T.PICK + 450)));
    if (s < T.TUG) return lerpP(C_LOW, C_HOLD, ease(span(s, T.PICK + 550, T.PICK + 1100)));
    if (s < T.TUG + 250) return lerpP(C_HOLD, C_GATHER, ease(span(s, T.TUG, T.TUG + 250)));
    if (s < T.TUG + 400) return lerpP(C_GATHER, C_YANK, ease(span(s, T.TUG + 250, T.TUG + 400)));
    if (s < T.DROP) return lerpP(C_YANK, C_AFTER, ease(span(s, T.TUG + 400, T.TUG + 1200)));
    return lerpP(C_AFTER, REST[1], ease(span(s, T.DROP, T.DROP + 500)));
  }
  // Into the pull and back from it.
  function cordLean(s) {
    if (s < T.TUG) return 0;
    if (s < T.TUG + 250) return 0.08 * ease(span(s, T.TUG, T.TUG + 250));
    if (s < T.TUG + 400) return mix(0.08, -0.14, ease(span(s, T.TUG + 250, T.TUG + 400)));
    return -0.14 * (1 - ease(span(s, T.TUG + 400, T.TUG + 1400)));
  }
  function emAt(s, clock) {
    const b = br(clock, 760);
    // In the ferns on the right lip, down on his heels, still, the whole time you come in. The dot: he looks down, then along it.
    if (s < T.EUP) {
      const tilt = s > T.CLIMB && s < T.CLIMB + 1000 ? 0.26 * ease(span(s, T.CLIMB, T.CLIMB + 300)) : s >= T.CLIMB + 1000 ? -0.04 : mix(0.06, -0.03, ease(span(s, T.SHIVER - 150, T.SHIVER + 450)));
      const hand = ease(span(s, T.RISE1 + 150, T.RISE1 + 850));
      return eo(E_HIDE[0], RIM + sinkAt(s), -1, { ...ST('crouch', 1), face: s < T.DOT ? 'calm' : 'focus', tilt }, { reach: mixR2(REST, HAFT, hand), sunk: sinkAt(s) });
    }
    // Up out of the ferns; to the lip's edge; off it onto the right pillar; up onto the right high stand.
    if (s < T.EDGE) return eo(E_HIDE[0], RIM, -1, { ...mixPose(ST('crouch', 1), stand(b), ease(span(s, T.EUP, T.EUP + 1200))), face: 'calm' }, { reach: mixR2(HAFT, REST, ease(span(s, T.EUP, T.EUP + 500))) });
    if (s < T.ESTEP) {
      const x = mix(E_HIDE[0], E_EDGE[0], walkU(span(s, T.EDGE, T.ESTEP)));
      return eo(x, RIM, -1, undefined, { walkD: E_HIDE[0] - x });
    }
    // His pit: no stop at the edge, no look down. Off the lip onto his hideout's roof, straight on across it, a hop and a dash to his pillar.
    if (s < T.EROOF) {
      const u = span(s, T.ESTEP, T.EROOF);
      const [x, y] = drop(E_EDGE, ROOF_AT, u, 4);
      return eo(x, y, -1, { ...airPose(mix(0.4, 0.95, u), 0), face: 'menace' });
    }
    if (s < T.LEAP1) {
      const x = mix(ROOF_AT[0], ROOF_GO[0], span(s, T.EROOF, T.LEAP1));
      return eo(x, ROOF_AT[1], -1, undefined, { walkD: E_HIDE[0] - x });
    }
    if (s < T.P9) {
      const h = hopDash(ROOF_GO, E_P9, s - T.LEAP1);
      return eo(h.x, h.y, -1, { ...h.P, face: 'menace' }, { rot: h.rot });
    }
    // On his pillar: the landing taken deep in the knees and slowly up. No throw: down for the end of a cord at his feet, up with it,
    // one hard pull; the mats come off his traps, set since before you came.
    const dip = 1 - ease(span(s, T.P9 + 150, T.P9 + 1100));
    const tilt = s > T.PUSH ? 0.12 : 0;
    if (s < T.PICK) return eo(E_P9[0], E_P9[1], -1, { ...mixPose(stand(b), ST('crouch', 0), dip * 0.9), face: 'menace', tilt }, { reach: REST });
    const dn = ease(span(s, T.PICK, T.PICK + 450)) * (1 - ease(span(s, T.PICK + 550, T.PICK + 1100)));
    return eo(E_P9[0], E_P9[1], -1, { ...mixPose(stand(b), ST('crouch', 0), dn * 0.9), face: s < T.DROP ? 'focus' : 'menace', tilt, lean: cordLean(s) }, { reach: [REST[0], cordHand(s)] });
  }
  // Where a drawn body's near hand (reach[1]) or far hand (reach[0]) is in the world.
  function handW(o, which = 1) {
    const f = o.f ?? 1;
    const [rx, ry] = o.reach?.[which] ?? [6, -17];
    const p = o.pivot ?? -24;
    const a = (o.rot ?? 0) * (f < 0 ? -1 : 1);
    const lx = rx * f;
    const ly = ry - p;
    return [o.x + lx * Math.cos(a) - ly * Math.sin(a), o.y + p + lx * Math.sin(a) + ly * Math.cos(a)];
  }
  // Whether trap i's mat has come off.
  const shown = (i, s) => s >= T.REVEAL[ORDER.indexOf(i)];
  // His cord: from its end lying on his pillar (his hand once he takes it up) down to each mat, nearest first. Slack, taut as the pull
  // runs down it, slack again and gone once he lets go.
  const CORD_END = [E_P9[0] - 10, E_P9[1] - 1];
  function drawCord(g, s, now) {
    const a = (s < T.PICK + 450 ? 0.4 : 0.9) * (1 - span(s, T.DROP, T.DROP + 900));
    if (a <= 0) return;
    let h = CORD_END;
    if (s >= T.PICK + 450 && s < T.DROP) h = handW(emAt(s, now));
    else if (s >= T.DROP) h = lerpP(handW(emAt(T.DROP, now)), CORD_END, ease(span(s, T.DROP, T.DROP + 300)));
    const pts = [h, ...ORDER.map((i) => [spots[i].x, spots[i].y - 2])];
    g.save();
    g.globalAlpha = a;
    g.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const [ta, tb] = j === 0 ? [T.TUG + 250, T.TUG + 400] : [T.REVEAL[j] - 250, T.REVEAL[j]];
      const slack = j === 0 ? 22 : 10;
      const sag = mix(slack, 1.5, ease(span(s, ta, tb))) + (slack - 1.5) * ease(span(s, T.DROP, T.DROP + 400));
      const [p, q] = [pts[j], pts[j + 1]];
      for (const [w, c] of [[2.2, 'rgba(20,14,8,.5)'], [1.1, '#c8b48a']]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag * 2, q[0], q[1]);
        g.stroke();
      }
    }
    g.restore();
  }

  // ---------- You ----------
  const yo = (x, y, f, P, more = {}) => ({ x, y, f, P, st: { ...KIT, pistol: false, slung: more.gun === null }, pivot: -24, gun: SNIPER_GUN, ...more });
  const LOW = 0.7;
  const SH = [YOU[0], YOU[1] - 27];
  // The rifle on and off the back: the near hand up by the shoulder, the barrel up and back. Hands at the sides while it's slung. Mine.
  const SHOULDER = [[2, -22], [-2, -35]];
  const OVER = -2;
  const HANDS_DOWN = [[3, -19], [6, -17]];
  const mixR = (A, B, u) => A.map((p, i) => lerpP(p, B[i], u));
  // Your look through the scope: from low, up and down across the floors, out to the far lip, held; then low again.
  function scanA(s) {
    if (s < T.RAISE) return LOW;
    if (s < T.SWEEP) return mix(LOW, 0.4, ease(span(s, T.RAISE, T.SWEEP)));
    if (s < T.SWEEP2) return mix(0.4, 0.2, ease(span(s, T.SWEEP, T.SWEEP2)));
    if (s < T.LOWER) return mix(0.2, 0.01, ease(span(s, T.SWEEP2, T.SWEEP2 + 1300)));
    return mix(0.01, LOW, ease(span(s, T.LOWER, T.LOWER + 600)));
  }
  const shoulder = (s) => (s < T.LOWER ? ease(span(s, T.RAISE, T.SWEEP)) : 1 - ease(span(s, T.LOWER, T.LOWER + 600)));
  // What the rifle follows once you've knelt: the ferns, the dot climbing his boot to his chest, then him.
  function dotAt(s) {
    if (s < T.EUP) return [E_HIDE[0] - 3, mix(RIM - 2, RIM - 22, ease(span(s, T.CLIMB, T.CLIMB + 1400)))];
    const e = emAt(s, 0);
    return [e.x, e.y - 30];
  }
  function youAt(s, clock) {
    const b = br(clock);
    // In along the lip, rifle low.
    if (s < T.ARRIVE) {
      const x = mix(WALK_FROM, EDGE_YOU[0], walkU(s / T.ARRIVE));
      return yo(x, RIM, 1, undefined, { walkD: x, aim: LOW, reach: rifleHold(LOW, 0.45) });
    }
    // At the edge: up to the shoulder, the look across, down again.
    if (s < T.SLING) {
      const a = scanA(s);
      return yo(EDGE_YOU[0], RIM, 1, { ...stand(b), face: 'cold', tilt: (a - LOW) * 0.3 }, { aim: a, reach: rifleHold(a, mix(0.45, 0.8, shoulder(s))) });
    }
    // Nov 30, later (Adrian: not holding the rifle on the way down): up over the shoulder onto the back; hands free for the step and the
    // dash; off the back again once you're down on the pillar.
    const free = { gun: null, reach: HANDS_DOWN };
    const up = { ...stand(b), face: 'cold' };
    if (s < T.SLING + 300) {
      const u = ease(span(s, T.SLING, T.SLING + 300));
      return yo(EDGE_YOU[0], RIM, 1, up, { aim: mix(LOW, OVER, u), reach: mixR(rifleHold(LOW, 0.45), SHOULDER, u) });
    }
    if (s < T.CROUCH) return yo(EDGE_YOU[0], RIM, 1, up, { ...free, reach: mixR(SHOULDER, HANDS_DOWN, ease(span(s, T.SLING + 300, T.CROUCH))) });
    // At the edge, down into the knees, a look down at the step.
    if (s < T.STEP) {
      const u = ease(span(s, T.CROUCH, T.STEP));
      return yo(EDGE_YOU[0], RIM, 1, { ...mixPose(stand(b), ST('crouch', 0), u * 0.6), face: 'cold', tilt: 0.15 * u }, free);
    }
    // Off the lip, one row down onto the ledge.
    if (s < T.ONLEDGE) {
      const u = span(s, T.STEP, T.ONLEDGE);
      const [x, y] = drop(EDGE_YOU, LEDGE_AT, u, 4);
      return yo(x, y, 1, { ...airPose(mix(0.4, 0.95, u), 0), face: 'cold' }, { gun: null });
    }
    // Taken in the knees, up, a look across at the pillar; two steps to the ledge's end; the hop and the dash.
    if (s < T.GO) return yo(LEDGE_AT[0], LEDGE_AT[1], 1, { ...mixPose(ST('crouch', 0), stand(b), ease(span(s, T.ONLEDGE + 150, T.GO - 100))), face: 'cold' }, free);
    if (s < T.LEAP) {
      const x = mix(LEDGE_AT[0], LEDGE_GO[0], span(s, T.GO, T.LEAP));
      return yo(x, LEDGE.y, 1, undefined, { gun: null, walkD: x });
    }
    if (s < T.LANDED) {
      const h = hopDash(LEDGE_GO, YOU, s - T.LEAP);
      return yo(h.x, h.y, 1, { ...h.P, face: 'cold' }, { gun: null, rot: h.rot });
    }
    const kneel = { ...ST('crouch', 2), face: 'cold' };
    // The landing taken deep in the knees, settling onto one knee; the rifle off the back on the way down.
    const down = { ...mixPose(ST('crouch', 0), kneel, ease(span(s, T.LANDED + 400, T.KNEEL))), face: 'cold' };
    if (s < T.UNSLING) return yo(YOU[0], YOU[1], 1, down, free);
    if (s < T.UNSLING + 300) return yo(YOU[0], YOU[1], 1, down, { ...free, reach: mixR(HANDS_DOWN, SHOULDER, ease(span(s, T.UNSLING, T.UNSLING + 300))) });
    if (s < T.KNEEL) {
      const u = ease(span(s, T.UNSLING + 300, T.KNEEL));
      return yo(YOU[0], YOU[1], 1, down, { aim: mix(OVER, LOW, u), reach: mixR(SHOULDER, rifleHold(LOW, 0.45), u) });
    }
    // Knelt, the rifle on him; the laser from the dot.
    const dot = dotAt(s);
    const aimed = Math.atan2(dot[1] - SH[1], dot[0] - SH[0]);
    if (s < T.YOUUP) {
      const u = ease(span(s, T.KNEEL, T.KNEEL + 900));
      const a = mix(LOW, aimed, u);
      return yo(YOU[0], YOU[1], 1, kneel, { aim: a, reach: rifleHold(a, mix(0.45, 0.8, u)), laser: s >= T.DOT && s < T.EDGE, dot });
    }
    const u = ease(span(s, T.YOUUP, T.YOUUP + 500));
    const a2 = mix(aimed, 0.45, u);
    return yo(YOU[0], YOU[1], 1, { ...mixPose(kneel, stand(b), u), face: 'cold' }, { aim: a2, reach: rifleHold(a2, mix(0.8, 0.45, u)) });
  }
  // How deep in his ferns' shade he sits: dark while you come in, lifting as the camera comes to him.
  const emDark = (s) => 0.7 * (1 - ease(span(s, T.TO_EM + 800, T.DOT)));

  // ---------- Bodies, lit ----------
  const youDraw = (h, o, clock) => hero(h, o.x, o.y, o, clock);
  function emDraw(h, o, clock) {
    h.save();
    h.translate(o.x, o.y);
    // The dash's flip, about his hips (climb.js `hero`'s way).
    if (o.rot) {
      h.translate(0, -24);
      h.rotate(o.rot * (o.f ?? 1));
      h.translate(0, 24);
    }
    h.scale(o.f ?? 1, 1);
    const bo = { t: clock, pose: o.P, walkD: o.walkD ?? null, skin: o.skin, aim: null };
    if (o.P === undefined && o.walkD == null) bo.pose = stand();
    emmanBody(h, bo, 0, 0, false, look, o.reach ?? null, null, null);
    h.restore();
  }
  function put(g, o, draw, clock, dark = 0) {
    litHero(g, o, (h) => draw(h, o, clock), pitSun(o.x, o.y - 26) * (1 - dark * 0.8), mix(PIT_SHADE, 0.42, dark));
    if (dark > 0.02) glow(g, '8,14,10', o.x, o.y - 22, 30, 0.62 * dark, 28);
  }
  // Soft shadows on whatever's under you: the lips, the floors.
  const FLOORS = [[-1500, LIP_L, RIM], [LIP_R, 3000, RIM], [LEDGE.x, LEDGE.x + LEDGE.w, LEDGE.y], [PIT_STEP[0], PIT_STEP[1], PIT_STEP[2]], ...PLAT.map((p) => [p.x, p.x + p.w, p.y])];
  function shadow(g, x, y, k = 1) {
    const under = FLOORS.filter(([a, b, fy]) => x > a && x < b && fy >= y - 2).sort((p, q) => p[2] - q[2])[0];
    if (!under) return;
    const h = under[2] - y;
    const a = Math.max(0, 1 - h / 220) * 0.5 * k;
    if (a > 0.02) glow(g, '8,10,8', x, under[2] + 0.5, 15 + h * 0.08, a, 4);
  }

  // ---------- The camera ----------
  // [target, tau]: slow moves, still on the talk; tau 0 only under the opening black.
  function shot(s, clock) {
    const y = youAt(s, clock);
    const e = emAt(s, clock);
    if (s < 300) return [{ x: WALK_FROM + 60, y: 82, z: 2.8 }, 0];
    if (s < T.ARRIVE) return [{ x: y.x + 50, y: 82, z: 2.8 }, 1400];
    if (s < T.SWEEP) return [{ x: EDGE_YOU[0] + 30, y: 86, z: 3.4 }, 1500];
    // Your look: out over your shoulder, down across the floors, along to the far lip's ferns. Nothing there.
    if (s < T.SWEEP2) return [{ x: 420, y: 270, z: 1.2 }, 2000];
    if (s < T.BACK) return [{ x: E_HIDE[0] - 70, y: 112, z: 2.2 }, 2000];
    if (s < T.WIDE1) return [{ x: EDGE_YOU[0] + 40, y: 96, z: 2.6 }, 1500];
    // One held wide for the drop: the lip's edge and the pillar both in frame, the camera still while you fall.
    if (s < T.LANDED + 500) return [{ x: (EDGE_YOU[0] + YOU[0]) / 2, y: 160, z: 1.55 }, 1800];
    if (s < T.TO_EM) return [{ x: YOU[0] + 10, y: YOU[1] - 34, z: 2.5 }, 1600];
    // Back across the pit to him, waiting.
    if (s < T.CLIMB) return [{ x: E_HIDE[0] - 8, y: 98, z: 4.8 }, 2600];
    // Up with the dot.
    if (s < T.LINE) return [{ x: E_HIDE[0] - 6, y: mix(112, 98, ease(span(s, T.CLIMB, T.CLIMB + 1400))), z: 4.4 }, 500];
    // Along the laser to you.
    if (s < T.YOU) {
      const u = ease(span(s, T.LINE, T.YOU - 400));
      const [x, yy] = lerpP([E_HIDE[0] - 6, 98], [YOU[0] + 34, YOU[1] - 26], u);
      return [{ x, y: yy, z: mix(4.4, 3.8, u) - 2.4 * Math.sin(u * PI) }, 450];
    }
    if (s < T.EUP) return [{ x: YOU[0] + 34, y: YOU[1] - 26, z: 3.8 }, 800];
    // Back on him; down with him to his stand.
    if (s < T.EDGE) return [{ x: E_HIDE[0] - 20, y: 84, z: 2.4 }, 1100];
    // His drop, held wide the same way: the right lip's edge and his pillar.
    if (s < T.P9 + 900) return [{ x: (E_EDGE[0] + E_P9[0]) / 2, y: 160, z: 1.55 }, 1800];
    // On him: down for the cord, up with it, the pull.
    if (s < T.TUG + 300) return [{ x: E_P9[0] - 20, y: E_P9[1] - 40, z: 2.4 }, 1400];
    // Along the bottom row with the pull, nearest mat to farthest.
    if (s < T.REVEAL[2] + 500) {
      const [a, c] = [spots[ORDER[0]], spots[ORDER[2]]];
      const u = ease(span(s, T.TUG + 100, T.REVEAL[2] + 200));
      return [{ x: mix(a.x, c.x, u), y: 396, z: 2.1 }, 700];
    }
    // Out wide: him, the cord let go, the three floors set.
    if (s < T.PUSH) return [{ x: 520, y: 300, z: 1.15 }, 1800];
    // The push in on him.
    if (s < T.WIDE) return [{ x: E_P9[0] - 10, y: E_P9[1] - 40, z: 3 }, 900];
    return [{ x: 480, y: 232, z: 1.24 }, 1400];
  }

  // ---------- Effects ----------
  const burst = (x, y, n, cols, v, up, life, size = 2.4, kind = 'bit', floor = Infinity) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = v * (0.3 + Math.random() * 0.7);
      bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - up * (0.5 + Math.random() * 0.5), life: life * (0.6 + Math.random() * 0.4), max: life, s: size * (0.6 + Math.random() * 0.8), c: cols[i % cols.length], kind, floor, spin: Math.random() * 6 });
    }
  };

  // Dust off a landing: soft puffs that grow and thin (no bright core), a few grits.
  const dust = (x, y, n, k = 1) => {
    for (let i = 0; i < n; i++) {
      const side = (i % 2 ? 1 : -1) * (0.5 + Math.random());
      bits.push({ x: x + side * 6, y: y - 3, vx: side * 0.55 * k, vy: -0.12 - Math.random() * 0.15, life: 55 + Math.random() * 25, max: 80, s: 4 + Math.random() * 3, c: '128,110,84', kind: 'puff', floor: Infinity, spin: 0 });
    }
  };

  // ---------- The card ----------
  const at0 = LIST.findIndex((l) => l[2] === POACHER);
  const TAG = at0 >= 0 ? `No. ${listNo(at0)}  ·  PARCADEMY` : 'PARCADEMY';
  let sil = null;
  function silhouette(clock) {
    if (sil) return sil;
    const S = 8;
    const w = 90;
    const h = 110;
    const ox = 45;
    const oy = 96;
    const c = canvas(w * S, h * S);
    const cg = c.getContext('2d');
    cg.setTransform(S, 0, 0, S, ox * S, oy * S);
    const o = emAt(T.CARD + 500, clock);
    emDraw(cg, { ...o, x: 0, y: 0 }, clock);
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
  // Ken's card's design (his pick, "Silhouette"): the frame dark but the light behind him, Emman in black with a gold rim, EMMAN in Sora
  // with a gold rule, THE POACHER and his place on the list.
  function drawCard(g, view, age, clock, at) {
    const a = ease(span(age, 0, 260)) * (1 - ease(span(age, CARD_MS - 450, CARD_MS - 40)));
    if (a <= 0) return;
    g.fillStyle = `rgba(5,7,5,${(0.9 * a).toFixed(3)})`;
    g.fillRect(view.l, view.t, view.w, view.h);
    const [kx, ky] = at(E_P9[0], E_P9[1]);
    const push = (at(1, 0)[0] - at(0, 0)[0]) * (1 + 0.05 * span(age, 0, CARD_MS));
    g.save();
    g.translate(kx, ky);
    g.scale(push, push);
    glow(g, '255,190,110', 18, -46, 120, 0.5 * a, 100);
    glow(g, '255,220,150', 12, -38, 60, 0.65 * a, 56);
    light(g, '255,244,214', 9, -34, 20, 0.5 * a);
    const sh = silhouette(clock);
    g.globalAlpha = a;
    for (const [dx, dy] of [[1.1, -0.2], [0.8, -0.8], [0.2, -1.1]]) g.drawImage(sh.gold, -sh.ox + dx, -sh.oy + dy, sh.w, sh.h);
    g.drawImage(sh.black, -sh.ox, -sh.oy, sh.w, sh.h);
    g.restore();
    const L = view.l + view.w * 0.1;
    const Y = view.t + view.h * 0.5;
    const fs = view.h * 0.2;
    const st = ease(span(age, 120, 300));
    g.textBaseline = 'alphabetic';
    g.font = `800 ${fs.toFixed(1)}px Sora, sans-serif`;
    const kw = g.measureText('EMMAN').width;
    g.save();
    g.globalAlpha = a * st;
    g.translate(L, Y);
    g.scale(1 + 0.25 * (1 - st), 1 + 0.25 * (1 - st));
    g.fillStyle = '#f1e6cc';
    g.fillText('EMMAN', 0, 0);
    g.restore();
    g.globalAlpha = a;
    g.fillStyle = '#d6b25e';
    g.fillRect(L, Y + fs * 0.16, kw * ease(span(age, 260, 600)), Math.max(0.6, fs * 0.022));
    g.globalAlpha = a * ease(span(age, 420, 760));
    g.font = `italic 600 ${(fs * 0.27).toFixed(1)}px Tourney, Sora, sans-serif`;
    g.fillText('THE POACHER', L, Y + fs * 0.48);
    g.font = `600 ${(fs * 0.1).toFixed(1)}px Sora, sans-serif`;
    g.fillStyle = 'rgba(239,229,207,.75)';
    g.fillText(TAG.split('').join(String.fromCharCode(8202)), L, Y + fs * 0.7);
    g.globalAlpha = 1;
  }

  return {
    tick(now) {
      if (start === null) {
        start = now - (DEV?.at ? filmOf(DEV.at) : 0);
        quiet = !!DEV?.at;
        if (DEV) {
          for (const k of TALK_AT) if (DEV.at > k) done.add(k);
          if (DEV.at > T.CARD && !DEV.card) done.add('card');
        }
      } else quiet = false;
      if (DEV?.hold) {
        start = now - filmOf(DEV.at);
        held = 0;
      }
      const dt = Math.min(50, now - (last || now));
      last = now;
      // The holds: the two talks, then the card. The film stands still while they run.
      let t = ft(now);
      let s = story(t);
      if (holdAt === null) {
        for (const k of TALK_AT) {
          if (!done.has(k) && s >= k) {
            holdAt = t;
            holdKey = k;
            holdFrom = now;
            talk = { i: 0, age: 0 };
            break;
          }
        }
        if (holdAt === null && !done.has('card') && s >= T.CARD) {
          holdAt = t;
          holdKey = 'card';
          holdFrom = now;
          play('slam');
          play('whoosh');
          trauma = Math.min(1, trauma + 0.3);
        }
      }
      if (holdAt !== null && holdKey !== 'card') {
        talk.age += dt;
        const lines = TALKS[holdKey];
        const line = lines[talk.i];
        if (talk.age > readMs(line.text) + TALK_GAP) {
          talk.i++;
          talk.age = 0;
          if (talk.i >= lines.length) {
            done.add(holdKey);
            held = now - start - holdAt;
            holdAt = null;
            holdKey = null;
          }
        }
      } else if (holdKey === 'card' && !DEV?.card && now - holdFrom >= CARD_MS) {
        done.add('card');
        held = now - start - holdAt;
        holdAt = null;
        holdKey = null;
      }
      t = ft(now);
      s = story(t);
      const ds = lastS === null ? 0 : Math.max(0, Math.min(50, s - lastS));
      lastS = s;
      trauma = Math.max(0, trauma - dt / 900);
      // Music (Dec 6, Adrian: "add audios"; docs/mix.md): The Pit under the walk and the look, cut in from black; a held breath from just
      // before your dot to his rise (silence, heartbeats); The Hunt from his rise, 0.8 under his last line and the face-off after.
      const want = s < T.DOT - 700 ? 'pitstalk' : s < T.EUP ? 'none' : 'pithunt';
      if (want !== songNow) {
        // Dec 7: out of Area 7 its song is still playing (client.js `keepSong`): The Pit crossfades in over it instead of cutting.
        setSong(want, 0, songNow === null ? (playing() === 'rootwater' ? 3 : 0) : want === 'none' ? 2.2 : 1.6);
        songNow = want;
      }
      setSongLevel(want === 'pithunt' && (holdKey === T.SAY3 || s >= T.END - 600) ? 0.8 : 1, 0.7);
      const pan = (x) => Math.max(-1, Math.min(1, (x - (eye?.x ?? x)) / 420));
      // Sound: the jungle; your steps on the lip; the look; the drop; quiet on him; the dot; his drop; the three traps.
      once('air', 0, s, () => (play('gust'), play('drone')));
      // Out through the ferns.
      once('fernsOut', 400, s, () => play('rustle'));
      // A step on each footfall of the slow walk.
      if (s < T.ARRIVE) once('st' + Math.floor((youAt(s, 0).x - WALK_FROM) / (STRIDE.walk / 2)), 0, s, () => play('step'));
      once('far1', 2600, s, () => play('chirp'));
      once('raise', T.RAISE, s, () => play('cloth'));
      once('glint', T.GLINT, s, () => play('glint'));
      // Across the pit: his ferns, once, faint.
      once('shiver', T.SHIVER, s, () => (playP('rustle', 0.2, 0.45), burst(E_HIDE[0] - 20, RIM - 50, 3, ['#3f7550', '#6f9a45'], 0.6, 0.2, 90, 2, 'leaf', RIM)));
      once('wide', T.SWEEP, s, () => play('gust'));
      once('far2', 7200, s, () => play('chirp'));
      once('lower', T.LOWER, s, () => play('cloth'));
      once('sling', T.SLING, s, () => play('cloth'));
      once('step', T.STEP, s, () => play('hop'));
      once('ledge', T.ONLEDGE, s, () => (play('step'), burst(LEDGE_AT[0], LEDGE.y, 6, ['#8a7254', '#5f8a3a'], 1.4, 1, 40, 2, 'bit', LEDGE.y)));
      // Two steps along the ledge.
      if (s >= T.GO && s < T.LEAP) once('ls' + Math.floor((youAt(s, 0).x - LEDGE_AT[0]) / (STRIDE.walk / 2)), 0, s, () => play('step'));
      once('leap', T.LEAP, s, () => play('hop'));
      once('dash', T.LEAP + HOP_MS, s, () => play('dash'));
      once('unsling', T.UNSLING, s, () => play('cloth'));
      once('landed', T.LANDED, s, () => {
        play('heavyland');
        trauma = Math.min(1, trauma + 0.35);
        burst(YOU[0], YOU[1], 12, ['#5f8a3a', '#8a7254'], 2.4, 1.6, 50, 2.2, 'bit', YOU[1]);
        dust(YOU[0], YOU[1], 6);
      });
      // The landing carries: birds go up out of the far trees.
      // Behind the held wide's right half, against the far misty trees, so they're seen leaving.
      once('birds', T.LANDED + 60, s, () => {
        play('flock');
        birds = Array.from({ length: 7 }, (_, i) => [20 + i * 46 + Math.random() * 24, 100 + Math.random() * 22, (Math.random() - 0.3) * 0.05, 0.09 + Math.random() * 0.04, Math.random() * TAU]);
      });
      once('kneel', T.KNEEL, s, () => play('cloth'));
      // A round chambered, cold, before the rifle comes onto him.
      once('bolt', T.KNEEL + 250, s, () => play('bolt'));
      once('breath', T.TO_EM + 2400, s, () => playP('exhale', 0.3, 0.7));
      once('dot', T.DOT, s, () => play('laseron'));
      once('heart', T.CLIMB, s, () => play('heartbeat'));
      once('heart2', T.CLIMB + 1100, s, () => play('heartbeat'));
      once('line', T.LINE, s, () => play('gust'));
      once('eup', T.EUP, s, () => (play('rustle'), burst(E_HIDE[0], RIM - 20, 10, ['#3f7550', '#6f9a45'], 1.4, 1, 70, 2.2, 'leaf')));
      // His steps to the edge and across his roof, from where he is.
      if (s >= T.EDGE && s < T.ESTEP) once('es' + Math.floor(Math.abs(E_HIDE[0] - emAt(s, 0).x) / (STRIDE.walk / 2)), 0, s, () => playP('step', pan(emAt(s, 0).x)));
      if (s >= T.EROOF && s < T.LEAP1) once('er' + Math.floor(Math.abs(ROOF_AT[0] - emAt(s, 0).x) / (STRIDE.walk / 2)), 0, s, () => playP('step', pan(emAt(s, 0).x)));
      once('estep', T.ESTEP, s, () => play('hop'));
      once('eroof', T.EROOF, s, () => play('step'));
      once('leap1', T.LEAP1, s, () => play('hop'));
      once('edash', T.LEAP1 + HOP_MS, s, () => play('dash'));
      once('p9', T.P9, s, () => {
        play('heavyland');
        trauma = Math.min(1, trauma + 0.35);
        burst(E_P9[0], E_P9[1], 12, ['#5f8a3a', '#8a7254'], 2.4, 1.6, 50, 2.2, 'bit', E_P9[1]);
        dust(E_P9[0], E_P9[1], 6);
      });
      once('youup', T.YOUUP + 100, s, () => play('cloth'));
      once('pick', T.PICK + 450, s, () => play('cloth'));
      once('tug', T.TUG + 250, s, () => (play('swoosh'), play('twang')));
      T.REVEAL.forEach((t0, k) => {
        const p = spots[ORDER[k]];
        once('mat' + k, t0, s, () => {
          play('rustle');
          play('chain');
          play('clank');
          trauma = Math.min(1, trauma + 0.2);
          // The mat is dragged off toward him: its leaves go his way.
          const n0 = bits.length;
          burst(p.x, p.y - 3, 16, ['#3a4a26', '#4f5a2c', '#5e4c34', '#6f7a3c'], 2.2, 2.4, 80, 2.4, 'leaf', p.y);
          for (let i = n0; i < bits.length; i++) bits[i].vx += Math.sign(E_P9[0] - p.x || 1) * 1.3;
        });
      });
      once('letgo', T.DROP, s, () => play('cloth'));
      // Bits on the story clock, or the real one through a held talk (the world doesn't freeze while they speak).
      const k = (holdAt !== null && holdKey !== 'card' ? dt : ds) / 16.7;
      for (const b of bits) {
        const g2 = b.kind === 'leaf' ? 0.05 : b.kind === 'puff' ? -0.002 : 0.22;
        if (b.kind === 'puff') (b.vx *= 0.94 ** k), (b.vy *= 0.97 ** k);
        b.vy += g2 * k;
        if (b.kind === 'leaf') b.vx = b.vx * 0.985 + Math.sin(s / 300 + b.spin) * 0.02 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.spin += 0.1 * k;
        if (b.y > b.floor) {
          b.y = b.floor;
          b.vy *= -0.3;
          b.vx *= 0.6;
        }
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (quiet && DEV?.at) bits.length = 0;
    },
    done: (now) => start !== null && holdAt === null && TALK_AT.every((k) => done.has(k)) && done.has('card') && ft(now) >= END_FILM,
    // J moves a talk on: finishes a line still typing, else the next one.
    next() {
      if (holdAt === null || holdKey === 'card' || !talk) return;
      const line = TALKS[holdKey][talk.i];
      if (talk.age < typedMs(line.text)) talk.age = typedMs(line.text);
      else talk.age = 1e9;
    },
    skip(now) {
      start = now - END_FILM;
      held = 0;
      holdAt = null;
      holdKey = null;
      for (const k of TALK_AT) done.add(k);
      done.add('card');
      lastS = null;
      quiet = true;
      for (const k of cues) fired.add(k);
      bits.length = 0;
      birds = [];
      card(false, true);
    },
    back(g, now) {
      if (pic && barsOut === null) {
        g.drawImage(pic.c, pic.l, pic.t, pic.w, pic.h);
        drawPitLive(g, now);
      }
      if (start === null) return;
      const s = story(ft(now));
      // The traps: under their mats, then open on their floors (the fight's own take over when it starts); his cord over them.
      for (let i = 0; i < spots.length; i++) {
        if (shown(i, s)) Fx.drawTrap(g, { t: 999, g: true }, spots[i].x, spots[i].y, false, now);
        else drawMat(g, spots[i].x, spots[i].y);
      }
      drawCord(g, s, now);
      // The flushed birds: small dark wings beating up and away over the far trees, gone off the top.
      if (birds.length) {
        const d = s - (T.LANDED + 60);
        g.save();
        g.strokeStyle = 'rgba(22,26,20,.8)';
        g.lineWidth = 1.3;
        g.lineCap = 'round';
        for (const [x0, y0, vx, vy, ph] of birds) {
          const x = x0 + vx * d + Math.sin(d / 420 + ph) * 8;
          const y = y0 - vy * d * (1 + d / 3000);
          if (y < -420) continue;
          const w = Math.sin(d / 55 + ph) * 3;
          g.beginPath();
          g.moveTo(x - 4.5, y - w);
          g.quadraticCurveTo(x - 2, y - w * 0.3 - 1, x, y);
          g.quadraticCurveTo(x + 2, y - w * 0.3 - 1, x + 4.5, y - w);
          g.stroke();
        }
        g.restore();
      }
      const yS = youAt(s, now);
      const eS = emAt(s, now);
      shadow(g, yS.x, yS.y);
      if (!(eS.sunk > 0.5)) shadow(g, eS.x, eS.y, 1 - emDark(s));
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      if (barsOut !== null && now - barsOut > 420) return false;
      const s = story(ft(now));
      if (id === boss) {
        look = { color: o.color, warm: false };
        const e = emAt(s, now);
        if (e.sunk > 0.5) {
          g.save();
          // Cut off along a ragged edge of leaf tips, never a straight line.
          g.beginPath();
          g.moveTo(e.x - 90, RIM - 400);
          g.lineTo(e.x + 90, RIM - 400);
          for (let k = 0; k <= 30; k++) g.lineTo(e.x + 90 - k * 6, RIM - 4 + (k % 2 ? -7 : 2) + ((k * 37) % 5));
          g.closePath();
          g.clip();
          put(g, e, emDraw, now, emDark(s));
          g.restore();
        } else put(g, e, emDraw, now, emDark(s));
        return true;
      }
      if (id === you) {
        put(g, youAt(s, now), youDraw, now);
        return true;
      }
      return false;
    },
    front(g, now) {
      if (start === null) return;
      const s = story(ft(now));
      // The ferns he waits in, in front of him.
      // The hide's shade at the ferns' foot while he's down in it: it hides where his body stops (no ruled line through the gaps).
      const sunk = Math.min(1, emAt(s, now).sunk / 12 || 0);
      if (sunk > 0.01) glow(g, '12,20,12', E_HIDE[0], RIM - 4, 70, 0.85 * sunk, 13, true);
      const sh = span(s, T.SHIVER, T.SHIVER + 900);
      drawHideFerns(g, now, sh > 0 && sh < 1 ? Math.sin(sh * PI * 3) * (1 - sh) * 0.09 : 0);
      // The ferns you step out of (Dec 7), over you on the walk in.
      if (s < T.ARRIVE) drawFernClump(g, FERNS_AT, RIM, true, fernLean(youAt(s, now).x, FERNS_AT), now, 0.38);
      // The laser: from the muzzle to the dot on him.
      const y = youAt(s, now);
      if (y.laser) {
        const m = muzzleOf(y.x, y.y, 1, y.aim, y.reach, MUZ_L);
        const dot = [y.dot[0] + Math.sin(now / 310) * 0.35 + Math.sin(now / 133) * 0.15, y.dot[1] + Math.cos(now / 270) * 0.45];
        const on = ease(span(s, T.DOT, T.DOT + 180));
        g.save();
        g.lineCap = 'round';
        g.globalAlpha = on;
        for (const [w, c] of [[2.6, 'rgba(255,60,60,.08)'], [0.7, 'rgba(255,90,90,.42)']]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(m[0], m[1]);
          g.lineTo(dot[0], dot[1]);
          g.stroke();
        }
        g.restore();
        for (let i = 0; i < 9; i++) {
          const u = (i * 0.1375 + now / (5200 + (i % 3) * 1300)) % 1;
          const tw = 0.5 + 0.5 * Math.sin(now / 170 + i * 2.3);
          light(g, '255,110,90', mix(m[0], dot[0], u), mix(m[1], dot[1], u) + Math.sin(now / 900 + i) * 0.6, 0.9, 0.55 * tw * on);
        }
        glow(g, '255,60,50', dot[0], dot[1], 6, 0.5 * on, 6);
        light(g, '255,120,100', dot[0], dot[1], 1.8, 0.95 * on);
      }
      // The sun on your scope as it comes up: a short warm flare and a thin streak, there and gone.
      const gl = span(s, T.GLINT - 120, T.GLINT + 520);
      if (gl > 0 && gl < 1) {
        const k = Math.sin(gl * PI) ** 2;
        // The scope's front lens: along the barrel from the near hand, then up off it.
        const [mx, my] = muzzleOf(y.x, y.y, 1, y.aim, y.reach, 13);
        const [sx, sy] = [mx + Math.sin(y.aim) * 10, my - Math.cos(y.aim) * 10 - 4];
        light(g, '255,236,190', sx, sy, 5 + 7 * k, 0.8 * k);
        light(g, '255,250,230', sx, sy, 32 * k, 0.55 * k, 1.1);
        light(g, '255,250,230', sx, sy, 1.1, 0.45 * k, 13 * k);
      }
      // Through the walk: dark leaves close to the lens drifting past faster than the world (Nov 30, Adrian: the lip "too cheap").
      if (eye && s < T.SWEEP) for (const [x0, k, i] of NEAR_LEAVES) {
        const m = 1.7;
        const x = eye.x + (x0 - eye.x) * m;
        const y = eye.y + (RIM + 26 - eye.y) * m;
        const c = nearLeaves()[i];
        const w = c.width / NEAR_S;
        g.drawImage(c, x - w * k * m * 0.5, y - (c.height / NEAR_S) * k * m, w * k * m, (c.height / NEAR_S) * k * m);
      }
      // Leaves drifting down through the pit the whole time.
      const lt = (start === null ? 0 : now - start) + 9000;
      for (let i = 0; i < 16; i++) {
        const sp = 0.012 + (i % 4) * 0.004;
        const lx = (((i * 211 + lt * sp * 1.6) % 1900) + 1900) % 1900 - 500 + Math.sin(lt / 700 + i) * 14;
        const ly = ((i * 137 + lt * sp * 2.2) % 640) - 160;
        g.fillStyle = i % 3 ? 'rgba(122,150,64,.8)' : 'rgba(176,138,60,.8)';
        g.beginPath();
        g.ellipse(lx, ly, 2.4 * Math.abs(Math.cos(lt / 400 + i)) + 0.5, 1.1, lt / 600 + i, 0, TAU);
        g.fill();
      }
      for (const b of bits) {
        if (b.kind === 'puff') {
          const u = 1 - b.life / b.max;
          glow(g, b.c, b.x, b.y, b.s + u * 16, 0.3 * (1 - u) * Math.min(1, u * 6), (b.s + u * 16) * 0.5);
          continue;
        }
        const a = Math.min(1, b.life / (b.max * 0.4));
        g.globalAlpha = a;
        g.fillStyle = b.c;
        if (b.kind === 'leaf') {
          g.beginPath();
          g.ellipse(b.x, b.y, 2.6 * Math.abs(Math.cos(b.spin)) + 0.5, 1.2, b.spin * 0.3, 0, TAU);
          g.fill();
        } else g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
        g.globalAlpha = 1;
      }
    },
    // at: a world point to where the zoomed camera shows it (client.js); this layer is drawn unzoomed.
    over(g, now, view, at = (x, y) => [x, y]) {
      if (start === null) return;
      const s = story(ft(now));
      const out = barsOut === null ? 1 : 1 - clamp01((now - barsOut) / 420);
      // In from black.
      const fade = 1 - ease(span(s, 0, 1100));
      if (fade > 0.01) {
        g.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      const lk = ease(span(now - start, 0, 450)) * out;
      drawLens(g, view, now, { grade: '#efe7d3', gradeA: 0.85 * lk, vignette: 0.85 * lk, grain: 0.07 * lk });
      const ca = DEV?.card && holdKey === 'card' ? 1200 : cardAge(now);
      if (ca > 0 && ca < CARD_MS) drawCard(g, view, ca, now, at);
      // The talk: subtitles over the picture, above the bottom bar.
      if (holdAt !== null && holdKey !== 'card' && talk) {
        const line = TALKS[holdKey][talk.i];
        drawSubtitle(g, view, line.by === 'you' ? name ?? 'You' : 'Emman', line.text, talk.age, readMs(line.text) + TALK_GAP);
      }
    },
    camera(now, view) {
      // In the campaign the page draws Area 9's picture of the pit under the film (PIT_ROAD.live), so the fight and Area 9 never change it.
      if (pic === null && view) pic = PIT_ROAD.live ? false : (bakePitWide(view, PHONE ? 1 : 1.6, SHAKE_ROOM) ?? false);
      // The film looks past the arena both ways: the left lip you walk in on, the right lip's ferns.
      const room = { west: Math.max(0, view.l - WIDE_L), high: Math.max(0, view.t - WIDE_T), wide: Math.max(0, WIDE_R - (view.l + view.w)) };
      if (start === null) return { x: WALK_FROM + 60, y: 82, z: 2.8, ...room };
      const s = story(ft(now));
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, roll: 0 };
      if (barsOut !== null && now - barsOut > 1300) return null;
      const [target, tau] = barsOut !== null ? [home, 700] : shot(s, now);
      const c = cam(target, tau, dt);
      eye = c;
      const tr = trauma * trauma;
      if (tr > 0.001) {
        c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * 5 * tr;
        c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * 4 * tr;
        c.roll = (c.roll ?? 0) + Math.sin(now / 31) * 0.012 * tr;
      }
      return { ...c, ...room };
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, 450));
      return barsOut === null ? Math.max(inn, 0.001) : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 1300,
    // For perch-run.mjs: where everyone is at a story moment.
    probe: (s) => ({ you: youAt(s, 0), em: emAt(s, 0), END: T.END }),
  };
}
