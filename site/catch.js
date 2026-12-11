// Area 13's catch (Nov 29, Adrian: "a cage just dropped and William walks almost alone" was boring: his crew of two with him, "The Hunt",
// "make it really entertaining... like a movie scene"). You walk into the pump hall; a creak; the crewman on the gallery throws the lever;
// the cage comes down off its rope and slams over you; the hall's lamps snap on one by one: the other crewman with his net launcher in
// the arch behind you, William's iron door opening, Greg out first. You shoot the padlock; it holds. The net through the bars, then
// William's dart. cage.js plays this up to the black and then carries on into the cell (cage.js's own). Every shot, timing, pose and line
// mine, unseen (the lines are Adrian's, Dec 8).
import { drawGun, stamp } from './heroes.js';
import { PISTOL, RIFLE } from './sim.js';
import { STATES, stand } from './sniper.js';
import { hero as you } from './climb.js';
import { williamBody, BUFF as WB } from './william.js';
import { soldierBody, BUFF as SB } from './soldier.js';
import { aimReach, mixPose, rifleHold } from './lastcall.js';
import { drawHound } from './fx.js';
import { onPlane, DZ } from './depth.js';
import { PHONE, TAU, clamp01, ease, easeOut, glow, light, mix, ringPrompt, seeded, span } from './paint.js';
import { drawSubtitle } from './rescue.js';
import { play, setSong, setSongLevel } from './audio.js';
import { CATCH, CRATES, HALL, HALL_LAMPS } from './huntmap.js';
import { CAGE_H, CAGE_W, CLEAT, FILM, GREG_HERE, PARKED, PIVOT, RING_TOP, drawCage, drawCrates, hangAt, lever, resetFilm, rope } from './huntart.js';

const PARCADEMY = { color: '#8a1c1c', warm: false };
const ST = (k, i = 0) => STATES[k][1](i);
const readMs = (s) => Math.max(1600, 900 + s.length * 62);
const LINES = [
  // Dec 8 (Adrian): his lines.
  ['L1', 'William', 'Four of us, and you wander into my drains like a beggar.'],
  ['L2', 'William', 'We ran you all night, and you ran exactly where I wanted.'],
  ['L3', null, 'You needed a whole pack for one man.'],
  ['L4', 'William', 'I needed one dog. The rest came to watch.'],
  ['L5', 'William', 'Get comfortable. Kalpe’s on his way with his knife.'],
];

// Nov 29, later (Adrian: "hide the cage, don't show it in the middle ... it swings slantedly from the top right, then the rope cuts, it
// falls"; "they run so fast ... it should be a normal walk"; "you may add more Parcademy soldiers"): the cage, hauled up out of sight,
// swings down at you from the top right on its rope, over your head and back, and the crewman on the gallery cuts the rope; everyone
// walks (WALK), Greg trots (TROT); two riflemen come in with the netman, two more out of the door after William.
const WALK = 0.072;
const TROT = 0.11;
// The swing (Adrian, later: "one swing only, not past left and right, just one swing and I'm caged"): down from the top right, and the
// rope cut as it comes over you (CUT_A), so it drops on you on its first pass. A quarter swing is QS ms.
const QS = 950;
const swingA = (tau) => PARKED * Math.cos((Math.PI / 2) * (tau / QS)) * Math.exp(-tau / 6000);
const CUT_A = 0.18;
let tauCut = 0;
while (swingA(tauCut) > CUT_A) tauCut += 5;
// William and his men come in from the right, round the end wall's corner (Adrian, later: not out of the door), from FROM.
const FROM = HALL.x1 + 30;
// Film times (ms on the film's own clock).
const T = { CREAK: 400, LEVER: 1350, SWING: 1450 };
T.CUT = T.SWING + tauCut;
// Dec 5 (Adrian: "make the cage fall faster"): 250 ms from the cut to the floor (was 420).
T.HIT = T.CUT + 250;
// Dec 5 (Adrian: "he just stops there waiting to be caged... Sniper is a pro and he should react"): as the cage swings into view the
// film slows to ASK_K and DASH pops for ASK_MS of real time (his number), its ring filling. A dash dives you DASH_DX on and the crewman
// cuts it over you there anyway; no dash and it lands where you stand. Caged either way. The slow-down, the distance and the brace mine.
const ASK_MS = 600;
const ASK_K = 0.3;
const DASH_MS = 340;
// Dec 9 (Adrian: "if I dashed, somewhere middle right ish"): 110 on from the middle (was 90).
const DASH_DX = 110;
// Dec 9 (Adrian: "I'm still walking ... not just standing there"): the trap takes you short of the spot (campaign.js `capture.at`) and
// you walk on under it at the pace you came in, slowing to a stop on the spot as DASH comes up (`walkX`). Run speed, px a film ms.
const COME_IN = 0.195;
T.ASK = T.CUT - 330;
T.CALL = T.HIT + 500;
// The lamps snap on and the ambush is up behind its crates, rifles on you.
T.LAMPS = T.HIT + 700;
T.RISE = T.HIT + 900;
T.GREG = T.HIT + 1800;
T.WILL = T.HIT + 2300;
const WILL_STOP = CATCH.x + 5 + 158;
const WILL_IN = T.WILL + (FROM - WILL_STOP) / WALK;
const readEnd = (k, at) => at + readMs(LINES.find((l) => l[0] === k)[2]);
// He says it on his way over; he's at the bars before you take hold of them.
T.L1 = T.WILL + 3400;
T.RATTLE = Math.max(readEnd('L1', T.L1) - 200, WILL_IN + 300);
T.DRAW = T.RATTLE + 900;
T.SHOT = T.DRAW + 650;
T.L2 = T.SHOT + 800;
T.L3 = readEnd('L2', T.L2) + 150;
T.L4 = readEnd('L3', T.L3) + 100;
T.NOD = readEnd('L4', T.L4) - 200;
// Dec 7 (Adrian: the camera whipped out for the net and straight back): the pull-out starts on William's nod, so the net flies once
// the frame is nearly wide, and L5 waits for the slow push back in.
T.NET = T.NOD + 1000;
T.NETHIT = T.NET + 260;
T.CROUCH = T.NETHIT + 500;
T.L5 = T.CROUCH + 1100;
T.DART = readEnd('L5', T.L5) - 300;
T.ZAP = T.DART + 160;
T.END = T.ZAP + 1600;
// The drop's slow beat: from just before the hit the film runs at WARP_K for WARP_MS of film, so the real clock runs longer.
const WARP_AT = T.HIT - 130;
const WARP_MS = 300;
const WARP_K = 0.42;
const WARP_ADD = WARP_MS / WARP_K - WARP_MS;
const filmT = (t) => (t < WARP_AT ? t : t < WARP_AT + WARP_MS / WARP_K ? WARP_AT + (t - WARP_AT) * WARP_K : t - WARP_ADD);
// The whole of it on the real clock: cage.js's black comes down over its last 750 ms and it sends you to the cell at the end.
// The ask's slow beat runs longest when you don't dash; dash early and the film just holds a little longer in the dark at its end.
export const CATCH_MS = Math.round(T.END + WARP_ADD + ASK_MS * (1 - ASK_K));

export function createCatch(road, hooks) {
  resetFilm();
  let x0 = null;
  let cx = CATCH.x;
  // Where you stop under it (cx moves on DASH_DX from here if you dash), when the dash went (film ms), how long the ask ran (real ms).
  let spot = CATCH.x;
  let dashAt = null;
  let askLen = null;
  let real = 0;
  // The film's clock from the real one: the ask's beat at ASK_K, for as long as it was up.
  const clock = (t) => filmT(t - Math.max(0, Math.min(t - T.ASK, askLen ?? ASK_MS)) * (1 - ASK_K));
  const asking = (t) => askLen === null && t >= T.ASK && t < T.ASK + ASK_MS;
  let cam = null;
  let c0 = null;
  let camAt = 0;
  let trauma = 0;
  let film = 0;
  const done = new Set();
  const once = (k, at, fn, always = false) => {
    if (film >= at && !done.has(k)) {
      done.add(k);
      // Skipped well past (J, Skip): no burst of late sounds. The music's cues still land (`always`).
      if (always || film - at < 400) fn();
    }
  };
  const Y = HALL.y;
  const lens = { x: CATCH.x, y: Y - 90, z: 1 };

  function start() {
    if (x0 !== null) return;
    const me = hooks.me();
    x0 = Math.min(me?.x ?? CATCH.x, CATCH.x);
    // The middle of the floor: room to dive on and still leave William his place short of the crates.
    cx = spot = CATCH.x;
    FILM.cageGone = true;
  }

  // ---------- Where everyone is ----------
  // The cage's foot and turn: hauled up, swinging on its rope (it hangs along it), falling once the rope's cut (it rights itself as it
  // comes), then down, rattled when you shake it.
  const cutAt = hangAt(swingA(tauCut));
  // Where its foot comes down: the box is 10 deep (huntart.js CDY), so its front rail sits in front of your feet and you stand mid-floor,
  // boots behind the rail even crouched (Dec 5, Adrian: they showed under it as if you'd glitched out).
  const DOWN = Y + 6;
  // You on from where the trap took you to the spot, from your pace coming in to a stop as DASH comes up: a cubic with that slope at the
  // start and none at the end (the slope's held under 2.5, so it never runs past the spot).
  const onBy = (d, t) => {
    if (d <= 3) return d;
    const u = clamp01(t / T.ASK);
    const m = Math.min(2.5, (COME_IN * T.ASK) / d);
    return d * (m * (u * u * u - 2 * u * u + u) + 3 * u * u - 2 * u * u * u);
  };
  const walkX = (t) => x0 + onBy(spot - x0, t);
  // The camera rides on at your pace but stops sooner (60% of your way, at most 180), so you walk on into the middle of the frame as it
  // comes, and the frame never looks past the hall's end wall (the dark beyond it showed at the top right).
  const camOn = (t) => onBy(Math.min(180, (spot - x0) * 0.6), t);
  function cageAt(t) {
    if (t < T.SWING) return { ...hangAt(PARKED), hung: true };
    if (t < T.CUT) return { ...hangAt(swingA(t - T.SWING)), hung: true };
    if (t < T.HIT) {
      const u = (t - T.CUT) / (T.HIT - T.CUT);
      return { x: mix(cutAt.x, cx, easeOut(u)), y: mix(cutAt.y, DOWN, u * u), rot: cutAt.rot * (1 - ease(u)), falling: true, u };
    }
    const k = t - T.HIT;
    // Dec 5 (Adrian: his feet showed under it as it landed, as if he'd glitched out): no hop off the floor and no corner lifting; the
    // slam is the shake, the dust and the flash.
    const r = t > T.RATTLE && t < T.DRAW - 100 ? Math.sin(t / 26) * 2.2 * Math.sin(span(t, T.RATTLE, T.DRAW - 100) * Math.PI) : 0;
    const shot = t > T.SHOT && t < T.SHOT + 300 ? Math.sin((t - T.SHOT) / 18) * 2 * (1 - (t - T.SHOT) / 300) : 0;
    // A small rock as it settles.
    const rock = k < 600 ? Math.sin(k / 60) * 0.012 * (1 - k / 600) : 0;
    return { x: cx + r + shot, y: DOWN, rot: rock, falling: false };
  }
  // You: step in, look up at the creak into the dark at the top right, duck as it swings over, watch it come back, cover up as it falls,
  // up again, at the bars, the pistol, then the net and the dart.
  function youAt(t, now) {
    const br = Math.sin(now / 700) * 0.4;
    const dashU = dashAt === null ? -1 : span(t, dashAt, dashAt + DASH_MS);
    const x = dashU < 0 ? walkX(t) : mix(spot, cx, easeOut(dashU));
    const f = 1;
    let P;
    let face = 'cold';
    let extra = {};
    // The game's own rule for the gait (climb.js): running over 130 px/s, walking under it. walkD from the world x, as the road's run had it.
    if (spot - x0 > 3 && t < T.ASK) return { x, f, walkD: x, run: walkX(t + 16) - walkX(t) > 0.13 * 16, face };
    if (dashU >= 0 && dashU < 1) {
      // The game's own dash (sniper.js: the dive and the front handspring), turned about his middle and kept off the floor.
      const [n, pose] = STATES.dash;
      const D = pose(Math.min(n - 1, Math.floor(dashU * n)));
      const th = -D.capeA;
      const c = Math.cos(th);
      const low = -24 + Math.max(24 * c, -28 * c) + 10 * Math.abs(Math.sin(th));
      return { x, f, P: D, face: 'focus', rot: th, dy: -Math.max(0, low) };
    }
    if (t < T.CREAK) P = stand(br);
    else if (t < T.HIT) {
      // On it at the first creak: head up, weight down, ready. Missed the ask: too late, arms up as it comes.
      // Dec 9: you walk on through the creak and the swing; the look up comes as you stop, with DASH.
      const look = ease(span(t, T.ASK, T.ASK + 160));
      const ready = 0.35 * ease(span(t, T.ASK + 40, T.ASK + 300));
      const brace = dashAt === null ? ease(span(t, T.ASK + ASK_MS * ASK_K, T.HIT - 60)) : 0;
      P = { ...mixPose(stand(br), ST('crouch'), Math.max(ready, brace)), tilt: -0.42 * look * (1 - brace) };
      face = 'focus';
    } else if (t < T.CALL + 300) {
      const up = ease(span(t, T.HIT + 380, T.CALL + 300));
      P = mixPose(stand(br), ST('crouch'), 1 - up);
      face = t < T.HIT + 200 ? 'alarm' : 'cold';
    } else if (t < T.RATTLE) {
      // Looking round as the lamps come on: behind you, then to the door.
      const back = t > T.LAMPS + 200 && t < T.GREG + 400;
      return { x, f: back ? -1 : 1, P: { ...stand(br), tilt: -0.1 }, face: 'cold' };
    } else if (t < T.DRAW) {
      // Both hands on the bars.
      const u = ease(span(t, T.RATTLE, T.RATTLE + 250));
      const s = Math.sin(t / 26) * 1.6;
      P = { ...mixPose(stand(br), ST('crouch'), 0.22 * u), lean: 0.2 * u };
      extra = { reach: [[16 * u + s, -30], [18 * u + s, -24]] };
      face = 'focus';
    } else if (t < T.NETHIT) {
      // The pistol up on the padlock, then held on him.
      const up = ease(span(t, T.DRAW, T.DRAW + 350));
      const kick = t > T.SHOT && t < T.SHOT + 180 ? 1 - (t - T.SHOT) / 180 : 0;
      const a = t < T.SHOT + 500 ? mix(1.3, -0.22, up) - kick * 0.4 : mix(-0.22, -0.02, ease(span(t, T.SHOT + 500, T.SHOT + 1100)));
      P = stand(br);
      extra = { gun: PISTOL, aim: a, reach: aimReach(a, mix(0.25, 1, up), 0.6) };
      face = 'focus';
    } else if (t < T.ZAP) {
      // Wrapped: down onto a knee, fighting the cords.
      const u = ease(span(t, T.NETHIT, T.NETHIT + 320));
      const fight = t < T.L5 + 600 ? Math.sin(t / 55) * 0.09 : 0;
      P = { ...mixPose(ST('hit'), ST('kneel'), u), lean: fight };
      face = 'cold';
    } else {
      const u = ease(span(t, T.ZAP + 300, T.ZAP + 900));
      const shake = t < T.ZAP + 600 ? Math.sin(t / 14) * 0.14 : 0;
      P = { ...mixPose(ST('kneel'), ST('crouch'), u), lean: shake + 0.5 * u, tilt: 0.4 * u };
      face = 'ko';
    }
    return { x, f, P, face, ...extra };
  }
  // A man walking from a to b at WALK from time `at`: where he is, how far he's walked (null once he's there), how seen (out of a door).
  function walker(t, at, a, b) {
    const dur = Math.abs(b - a) / WALK;
    const u = span(t, at, at + dur);
    const x = mix(a, b, u);
    return { x, walkD: u < 1 ? Math.abs(x - a) : null, alpha: span(t, at, at + 260) };
  }
  // The netman: in under the arch as its lamp lights, at a walk; kneels to fire.
  function netmanAt(t, now) {
    if (t < T.LAMPS - 200) return null;
    const br = Math.sin(now / 640) * 0.4;
    const w = walker(t, T.LAMPS - 200, HALL.arch - 30, HALL.arch + 150);
    const kneel = ease(span(t, T.NOD, T.NET - 60));
    const kick = t > T.NET && t < T.NET + 200 ? 1 - (t - T.NET) / 200 : 0;
    const P = w.walkD !== null ? undefined : { ...mixPose(stand(br), ST('kneel'), kneel), lean: -0.12 * kick };
    return { x: w.x - kick * 4, f: 1, P, walkD: w.walkD, face: 'cold', alpha: w.alpha, kneel };
  }
  // The riflemen: two in under the arch behind the netman, two out of the door after William. Each walks to his place, then brings his
  // rifle up on you (when you go for your pistol, if not before). [from, to, start, facing, aim once up, up from].
  const RIFLES = [
    [HALL.arch - 30, HALL.arch + 60, () => T.LAMPS + 500, 1, 0.03, () => T.LAMPS + 500 + 90 / WALK + 200],
    [HALL.arch - 30, HALL.arch + 10, () => T.LAMPS + 1500, 1, 0.05, () => T.DRAW],
    [FROM, HALL.x1 - 160, () => T.WILL + 700, -1, 0.06, () => T.DRAW],
    [FROM, HALL.x1 - 96, () => T.WILL + 1300, -1, 0.08, () => T.DRAW + 150],
  ];
  function riflemanAt(i, t, now) {
    const [a, b, at, f, aim, upAt] = RIFLES[i];
    if (t < at()) return null;
    const w = walker(t, at(), a, b);
    const up = ease(span(t, upAt(), upAt() + 380));
    const A = mix(0.75, aim, up);
    return { x: w.x, f, walkD: w.walkD, P: w.walkD === null ? stand(Math.sin(now / (610 + i * 40) + i) * 0.4) : undefined, alpha: w.alpha, gun: RIFLE, aim: A, reach: rifleHold(A, mix(0.55, 0.75, up)) };
  }
  // The hoistman on the gallery: throws the lever, steps over to the cleat, takes the hatchet off his belt, chops the rope, then leans on
  // the rail to watch.
  function hoistAt(t, now) {
    const br = Math.sin(now / 590 + 2) * 0.4;
    const pull = ease(span(t, T.LEVER, T.LEVER + 170));
    const step = ease(span(t, T.LEVER + 150, T.LEVER + 150 + 28 / WALK));
    const x = CATCH.lever - 22 + step * 28;
    const lift = ease(span(t, T.CUT - 330, T.CUT - 120));
    const chop = ease(span(t, T.CUT - 120, T.CUT));
    const away = ease(span(t, T.HIT + 400, T.HIT + 900));
    let reach = null;
    let axe = null;
    if (t < T.LEVER + 150) reach = [[13 + 6 * pull, -27 + 8 * pull], [15 + 6 * pull, -25 + 8 * pull]];
    else if (t < T.HIT + 400) {
      const hand = [mix(mix(8, 9, lift), 22, chop), mix(mix(-18, -50, lift), -16, chop)];
      reach = [[17, -26], hand];
      axe = { hand, a: mix(mix(0.4, -2.3, lift), 0.5, chop) };
    }
    return { x: x + away * 10, f: 1, P: { ...stand(br), lean: 0.16 * pull * (1 - step) + 0.2 * chop * (1 - away), tilt: 0.2 * away }, walkD: step > 0 && step < 1 ? step * 28 : null, reach, axe, pull };
  }
  // William: out of his door, at a walk, the first line on his way; stops at the bars' far side; crouches for the dart.
  function williamAt(t, now) {
    if (t < T.WILL) return null;
    const br = Math.sin(now / 760 + 1) * 0.5;
    const stop = cx + 158;
    const w = walker(t, T.WILL, FROM, stop);
    if (w.walkD !== null) return { x: w.x, f: -1, walkD: w.walkD };
    const alpha = 1;
    const nod = Math.sin(span(t, T.NOD, T.NOD + 420) * Math.PI);
    const close = ease(span(t, T.CROUCH, T.CROUCH + 500));
    const xx = mix(stop, cx + 108, close);
    const P = { ...mixPose(stand(br), ST('crouch'), 0.72 * close), tilt: 0.16 * nod };
    if (t < T.CROUCH + 400) return { x: xx, f: -1, P, alpha, walkD: close > 0 && close < 1 ? stop - xx : null };
    // The dart pistol, raised on you through the bars.
    const up = ease(span(t, T.DART - 900, T.DART - 450));
    const kick = t > T.DART && t < T.DART + 200 ? 1 - (t - T.DART) / 200 : 0;
    const a = mix(1.2, 0.08, up) - kick * 0.35;
    return { x: xx, f: -1, P, alpha, gun: PISTOL, aim: a, reach: aimReach(a, mix(0.2, 0.9, up), 0.3).map(([px, py]) => [px * WB, (py + 8 * close) * WB]) };
  }
  // Greg: trots in from the right ahead of him, past the cage, and sits by it on its far side, watching you; he stays sat whatever you do
  // (Adrian, later: "Greg shouldn't react, make him sit the whole time when he reached his place").
  function gregAt(t) {
    if (t < T.GREG) return null;
    // On the near side of the floor (a little lower on the screen), so the left rifleman's aim passes behind him.
    const stop = cx - 60;
    const end = T.GREG + (FROM - stop) / TROT;
    const x = mix(FROM, stop, span(t, T.GREG, end));
    const sat = ease(span(t, end, end + 250));
    return { x, y: Y + 5 * span(t, end - 600, end), frame: t < end ? Math.floor((FROM - x) / 15) % 2 : sat < 0.5 ? 2 : 5, f: t < end ? -1 : 1 };
  }
  // The ambush: each up from behind his crate (crouched, then standing, the rifle coming up on you), the floor ones stepping out.
  const AMB = CRATES.map((c, i) => ({ ...c, i })).filter((c) => c.at);
  function ambusherAt(a, k, t, now) {
    const at = T.RISE + k * 170;
    if (t < at) return null;
    const up = ease(span(t, at, at + 380));
    const out = a.out ?? 0;
    const w = walker(t, at + 450, a.x, a.x + out);
    const f = Math.sign(cx - a.x) || 1;
    // Dec 5 (Adrian: "make it look like he is behind the boxes"): the floor ones stand on the crates' back line, 10 up (huntart.js CDY).
    const sy = a.y === Y ? Y - 10 : a.y;
    const A = Math.max(0, Math.min(0.9, Math.atan2(Y - 30 - (sy - 30), Math.abs(cx - w.x))));
    const aim = mix(0.9, A, up);
    const still = out === 0 || w.walkD === null;
    const P = still ? mixPose(ST('crouch'), stand(Math.sin(now / (600 + k * 50) + k) * 0.3), up) : undefined;
    return { x: out ? w.x : a.x, y: sy, f, walkD: still ? null : w.walkD, P, gun: RIFLE, aim, reach: rifleHold(aim, mix(0.5, 0.75, up)), deck: a.y !== Y };
  }

  // ---------- Drawing ----------
  // A man with his look (null stays null: he isn't drawn).
  const as = (o, v) => o && { ...o, v };
  function body(g, kind, o, now) {
    // Nobody off the screen is drawn (they're the dearest thing in a film).
    if (!o || Math.abs(o.x - lens.x) > 520 / lens.z + 60) return;
    g.save();
    g.translate(o.x, o.y ?? Y);
    g.scale(o.f, 1);
    g.globalAlpha = o.alpha ?? 1;
    // v: which of soldier.js's looks (Dec 9: every man his own).
    const bo = { t: now, pose: o.P ? { ...o.P, face: o.face ?? o.P.face ?? 'cold' } : undefined, walkD: o.walkD ?? null, aim: o.aim ?? null, v: o.v ?? 0 };
    if (o.P === undefined && o.walkD == null) bo.pose = stand();
    const draw = o.gun != null ? drawGun : null;
    if (kind === 'will') williamBody(g, { ...bo, skin: true }, 0, 0, false, PARCADEMY, o.reach ?? null, o.gun ?? null, draw);
    else soldierBody(g, bo, 0, 0, false, PARCADEMY, o.reach?.map(([px, py]) => [px * SB, py * SB]) ?? null, o.gun ?? null, draw);
    g.restore();
  }
  // The net launcher: a fat-mouthed tube in the netman's hands.
  function launcher(g, n, t) {
    if (!n || n.walkD != null) return;
    const y = Y - 27 + 9 * n.kneel;
    g.save();
    g.translate(n.x + 6, y);
    g.globalAlpha = n.alpha;
    g.fillStyle = '#0b0a0a';
    g.fillRect(-10, -5.6, 30, 11);
    g.fillStyle = '#3a3d44';
    g.fillRect(-9, -4.4, 27, 8.6);
    g.fillStyle = '#6a6e78';
    g.fillRect(-9, -4.4, 27, 2);
    g.fillStyle = '#0b0a0a';
    g.fillRect(16, -8.6, 9, 17);
    g.fillStyle = '#4a4d55';
    g.fillRect(17.2, -7.4, 6.6, 14.6);
    if (t < T.NET) {
      g.fillStyle = '#c9b390';
      g.fillRect(23, -5, 2.4, 10);
    }
    g.fillStyle = '#8a1c1c';
    g.fillRect(-2, -5, 3, 9.6);
    g.restore();
  }
  // A net: a lattice of cord over the box (cx, cy, rx, ry), sagged by `sag`, its weights at the corners.
  function net(g, x, y, rx, ry, sag, spin) {
    const N = 5;
    const pt = (i, j) => {
      const u = i / N - 0.5;
      const v = j / N - 0.5;
      const round = 1 - 0.28 * (4 * u * u) * (4 * v * v);
      const c = Math.cos(spin);
      const s = Math.sin(spin);
      const px = u * 2 * rx * round;
      const py = v * 2 * ry * round + sag * (1 - 4 * u * u) * (j / N);
      return [x + px * c - py * s, y + px * s + py * c];
    };
    for (const [col, w] of [['rgba(11,10,10,.85)', 1.7], ['rgba(214,195,156,.9)', 0.7]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        g.moveTo(...pt(i, 0));
        for (let j = 1; j <= N; j++) g.lineTo(...pt(i, j));
        g.moveTo(...pt(0, i));
        for (let j = 1; j <= N; j++) g.lineTo(...pt(j, i));
      }
      g.stroke();
    }
    for (const [i, j] of [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N]]) {
      const [px, py] = pt(i, j);
      g.fillStyle = '#0b0a0a';
      g.beginPath();
      g.arc(px, py, 3.4, 0, TAU);
      g.fill();
      g.fillStyle = '#8a8378';
      g.beginPath();
      g.arc(px - 0.6, py - 0.6, 2, 0, TAU);
      g.fill();
    }
  }

  // ---------- The camera ----------
  // Where it wants to be at film time t; it gets there on a critically damped spring, so no shot ever cuts.
  // Before DASH there are no shots: the camera rides along with you (`camera`). Dec 9 (Adrian: "no zooms, you can see the cage falling,
  // then the prompt shift appears, from there you can zoom"): the push in on you starts with DASH and carries the drop.
  function shot(t) {
    if (t < T.HIT + 500) return { x: cx, y: Y - 66, z: 1.6 };
    // Out wide as the lamps come on: both platforms and the floor, every crate with a rifle over it.
    if (t < T.GREG + 900) return { x: cx + 20, y: Y - 140, z: 1.02 };
    // To the right, where Greg and William come in round the end wall.
    if (t < T.L1 - 300) return { x: cx + 220, y: Y - 72, z: 1.4 };
    // Dec 7 (Adrian: "weird camera pan movements, too fast"): no more cutting between him and you on every line. One two-shot held
    // for the talk, one slow push in on you for the bars and the padlock, back to the two-shot, wide for the net, in for the dart.
    if (t < T.RATTLE) return { x: cx + 80, y: Y - 56, z: 2.05 };
    if (t < T.L2) return { x: cx + 30, y: Y - 52, z: 2.3 };
    if (t < T.NOD) return { x: cx + 80, y: Y - 56, z: 2.1 };
    // Wide: the netman kneeling in the arch on the left, you, William on the right.
    if (t < T.CROUCH + 200) return { x: cx - 70, y: Y - 74, z: 1.3 };
    if (t < T.ZAP) return { x: cx + 56, y: Y - 44, z: 2.35 };
    return { x: cx + 6, y: Y - 34, z: 3.1 };
  }
  // How fast the spring is: quick for the drop only; every move after it slow (about 1.5 s to settle).
  const omega = (t) => (t >= T.ASK && t < T.HIT + 500 ? 6 : 3);

  // ---------- The scene ----------
  function lights(t) {
    FILM.lit = HALL_LAMPS.map((_, i) => {
      const at = T.LAMPS + i * 230;
      if (t < at) return 0;
      // A bulb catches, stutters once, then holds.
      const k = t - at;
      return k < 60 ? 1 : k < 140 ? 0.25 : 1;
    });
    FILM.flash = t >= T.HIT && t < T.HIT + 420 ? (1 - (t - T.HIT) / 420) * 0.4 : t > T.SHOT && t < T.SHOT + 200 ? (1 - (t - T.SHOT) / 200) * 0.5 : t > T.ZAP && t < T.ZAP + 700 ? 0.16 + 0.12 * Math.sin(t / 22) : 0;
  }

  return {
    // Every frame of the game: the sounds on their beats, the hall's lamps and door.
    tick(now, t) {
      start();
      real = t;
      film = clock(t);
      lights(film);
      // Music (Dec 6, Adrian: "cut music, or give me better beats here"; Dec 9: "when the cage trap triggers, music should change too, bg
      // music should cut", then "feels like a cut ... no cuts or stutters"): the moment you stop, Low Tide crossfades into "Sprung"
      // (audio.js `sprung`) over 1.6 s, its climb carrying the swing; it fades out under the slam (0.8 s, the slam over its start, the bars
      // ringing on); "Iron" (`caged`) comes up with the lamps, William's cello under his walk, and goes out under the dart. No slow-down on
      // the dash beat any more: re-booking the song at half speed stumbled. Mine.
      once('m-cut', 0, () => (setSongLevel(1, 0.3), setSong('sprung', 0, 1.6)), true);
      once('m-hit', T.HIT, () => setSong('none', 0, 0.8), true);
      once('m-iron', T.LAMPS, () => setSong('caged', 0, 1.2), true);
      once('m-out', T.DART, () => setSong('none', 0, 2.4), true);
      // Sounds (Dec 9, the same ask): each its own (audio.js "Area 13"), in the brick hall's echo. Mine.
      once('creak', T.CREAK, () => play('ropecreak'));
      once('lever', T.LEVER, () => play('leverthrow'));
      once('creak2', T.SWING + 80, () => play('ropecreak'));
      once('whoosh', T.CUT - 320, () => play('cageswing'));
      AMB.forEach((_, k) => once(`rise${k}`, T.RISE + k * 170 + 200, () => play('rack')));
      once('cut', T.CUT - 20, () => play('ropecut'));
      once('hit', T.HIT, () => {
        play('slam');
        play('crash');
        play('whoomph');
        play('cagering');
        trauma = 1;
      });
      HALL_LAMPS.forEach((_, i) => once(`lamp${i}`, T.LAMPS + i * 230, () => play('lampon')));
      once('greg', T.GREG, () => play('bark'));
      for (let k = 0; k < 6; k++) once(`walk${k}`, T.WILL + 300 + k * 620, () => play('bootstep'));
      once('rattle', T.RATTLE, () => (play('barsrattle'), play('growl')));
      once('rattle2', T.RATTLE + 380, () => play('barsrattle'));
      once('draw', T.DRAW, () => play('holster'));
      once('shot', T.SHOT, () => {
        play('shot');
        play('padlockping');
        play('bark');
        trauma = Math.max(trauma, 0.5);
      });
      once('net', T.NET, () => play('netfall'));
      once('nethit', T.NETHIT, () => {
        play('thud');
        trauma = Math.max(trauma, 0.35);
      });
      once('dart', T.DART, () => play('dartfire'));
      once('zap', T.ZAP, () => {
        play('knockout');
        play('blind');
        trauma = Math.max(trauma, 0.45);
      });
    },
    // In the world, before everyone and under the hall's light: the crew, Greg, the rope, the cage, you in it, the net.
    back(g, now) {
      if (x0 === null) return;
      const t = film;
      const c = cageAt(t);
      const vx = lens.x;
      const h = hoistAt(t, now);
      onPlane(g, vx, DZ + 16, () => {
        lever(g, h.pull);
        body(g, 's', as(h && { ...h, y: CATCH.galleryY }, 4), now);
        // His hatchet, for the rope.
        if (h.axe) {
          g.save();
          g.translate(h.x + h.axe.hand[0] * SB, CATCH.galleryY + h.axe.hand[1] * SB);
          g.rotate(h.axe.a);
          g.fillStyle = '#120c08';
          g.fillRect(-4, -2.2, 19, 4.4);
          g.fillStyle = '#5a3a20';
          g.fillRect(-3, -1.2, 17, 2.4);
          g.fillStyle = '#141210';
          g.fillRect(11, -6.5, 7, 11);
          g.fillStyle = '#9a9488';
          g.fillRect(16, -6.5, 2.2, 11);
          g.restore();
        }
        AMB.forEach((a, k) => a.y !== Y && body(g, 's', as(ambusherAt(a, k, t, now), [0, 1, 5, 2][k % 4]), now));
        // The rail in front of him.
        g.strokeStyle = '#57514a';
        g.lineWidth = 1.8;
        g.beginPath();
        for (const r of [32, 17]) {
          g.moveTo(CATCH.gallery[0], CATCH.galleryY - r);
          g.lineTo(CATCH.gallery[1], CATCH.galleryY - r);
        }
        g.stroke();
      });
      // The rope: over the block, to the cage and down to the cleat till it's cut; then its cut end whips up and over the block and
      // follows the cage down, and lies across its roof.
      if (t < T.CUT) {
        rope(g, PIVOT.x, PIVOT.y, c.ax, c.ay, 0);
        rope(g, PIVOT.x, PIVOT.y, CLEAT.x, CLEAT.y, t < T.SWING ? 10 : 4);
      } else if (t < T.HIT) {
        const u = (t - T.CUT) / (T.HIT - T.CUT);
        const end = [mix(CLEAT.x, PIVOT.x, Math.min(1, u * 2.2)), mix(CLEAT.y, PIVOT.y, Math.min(1, u * 2.2))];
        const [rx, ry] = RING_TOP;
        const top = [c.x + rx * Math.cos(c.rot) - ry * Math.sin(c.rot), c.y + rx * Math.sin(c.rot) + ry * Math.cos(c.rot)];
        if (u < 0.45) rope(g, end[0], end[1], PIVOT.x, PIVOT.y, Math.sin(t / 30) * 6);
        const over = clamp01((u - 0.45) / 0.55);
        rope(g, top[0], top[1], mix(PIVOT.x, top[0] + 30, over), mix(PIVOT.y, top[1] - 40, over), 10);
      } else rope(g, c.x - 34, c.y - CAGE_H - 4, c.x + 40, c.y - CAGE_H - 1, -4);
      // The floor's ambush, then every crate over the men behind them.
      AMB.forEach((a, k) => a.y === Y && body(g, 's', as(ambusherAt(a, k, t, now), [0, 1, 5, 2][k % 4]), now));
      drawCrates(g, vx);
      for (const i of [0, 1]) body(g, 's', as(riflemanAt(i, t, now), [2, 5][i]), now);
      const n = netmanAt(t, now);
      body(g, 's', as(n, 3), now);
      launcher(g, n, t);
      const w = williamAt(t, now);
      // Those from the right come round the end wall's corner: nothing of them shows past it.
      g.save();
      g.beginPath();
      g.rect(HALL.x0 - 400, -600, HALL.x1 - 4 - HALL.x0 + 400, 1400);
      g.clip();
      for (const i of [2, 3]) body(g, 's', as(riflemanAt(i, t, now), [1, 0][i - 2]), now);
      body(g, 'will', w, now);
      g.restore();
      // His shadow and everyone's on the floor.
      for (const [px, a] of [[n?.x, n?.alpha], [w?.x, w?.alpha], [c.falling || c.hung ? undefined : c.x, 1]]) if (px !== undefined) glow(g, '0,0,0', px, Y - 1, 30, 0.5 * (a ?? 1), 5);
      if (c.falling) glow(g, '0,0,0', cx, Y - 1, 20 + 30 * c.u, 0.6 * c.u, 6);
      drawCage(g, c, 0);
      const p = youAt(t, now);
      you(g, p.x, Y + (p.dy ?? 0), { rot: p.rot, f: p.f, P: p.P, face: p.face, tilt: p.P?.tilt, walkD: p.walkD, run: p.run, gun: p.gun, aim: p.aim, reach: p.reach, st: { pouch: 0, det: false, launcherIn: false } }, now);
      if (t > T.NETHIT) {
        const u = clamp01((t - T.NETHIT) / 200);
        const sag = 4 + 3 * Math.sin(t / 90) * (1 - span(t, T.L5, T.L5 + 900));
        const down = ease(span(t, T.ZAP + 300, T.ZAP + 900));
        net(g, p.x + 2, Y - 24 + 6 * down, 23 - 3 * u, 24 - 4 * down, sag, 0.08 * (1 - u));
      }
      drawCage(g, c, 1);
      const d = gregAt(t);
      if (d && d.x < HALL.x1 + 30) {
        g.save();
        g.beginPath();
        g.rect(HALL.x0 - 400, -600, HALL.x1 - 4 - HALL.x0 + 400, 1400);
        g.clip();
        glow(g, '0,0,0', d.x, Y - 1, 22, 0.5, 5);
        drawHound(g, d.x, d.y, d.f, d.frame, 0, GREG_HERE);
        g.restore();
      }
      // The net in flight, opening.
      if (t >= T.NET && t < T.NETHIT && n) {
        const u = (t - T.NET) / (T.NETHIT - T.NET);
        // Lobbed, over the crates and Greg.
        net(g, mix(n.x + 28, cx + 2, u), mix(Y - 18, Y - 28, u) - Math.sin(u * Math.PI) * 62, mix(5, 25, easeOut(u)), mix(5, 27, easeOut(u)), 2, (1 - u) * 1.4);
      }
    },
    // Over the hall's light: the muzzles, sparks, the dart, the zap, dust and grit.
    front(g, now) {
      if (x0 === null) return;
      const t = film;
      // The slam: a ring of dust out along the floor, chips, grit sifting down from the rail after.
      const k = t - T.HIT;
      if (k >= 0 && k < 2600) {
        for (let i = 0; i < 46; i++) {
          const r = seeded(i * 97 + 5);
          const side = i % 2 ? 1 : -1;
          const speed = 30 + r() * 150;
          const life = 700 + r() * 1500;
          if (k > life) continue;
          const u = k / life;
          const d = speed * (1 - Math.exp(-k / 260)) * 0.9;
          const x = cx + side * (CAGE_W / 2 + d * (0.3 + r()));
          const y = Y - 4 - r() * 16 - u * 26 * r();
          glow(g, '170,152,128', x, y, 7 + u * 22, 0.42 * (1 - u), 5 + u * 13);
        }
        for (let i = 0; i < 22; i++) {
          const r = seeded(i * 53 + 11);
          const s = k / 1000;
          const vx = (r() - 0.5) * 260;
          const vy = -60 - r() * 200;
          const y = Y - 6 + vy * s + 520 * s * s;
          if (y > Y) continue;
          const x = cx + (r() - 0.5) * CAGE_W + vx * s;
          g.fillStyle = '#0b0807';
          g.fillRect(x - 1.8, y - 1.8, 3.6, 3.6);
          g.fillStyle = r() < 0.5 ? '#9a6a4c' : '#c9b390';
          g.fillRect(x - 1, y - 1, 2, 2);
        }
        for (let i = 0; i < 30; i++) {
          const r = seeded(i * 31 + 3);
          const u = (k - 120 - r() * 900) / 900;
          if (u <= 0 || u >= 1) continue;
          g.fillStyle = `rgba(208,190,164,${(0.6 * (1 - u)).toFixed(2)})`;
          g.fillRect(cx - 70 + r() * 140, CATCH.railY + 14 + u * u * 190, 1.4, 3);
        }
      }
      // The cage's own speed lines as it comes.
      const c = cageAt(t);
      if (c.falling) {
        g.strokeStyle = `rgba(214,206,190,${(0.4 * c.u).toFixed(2)})`;
        g.lineWidth = 1.4;
        g.beginPath();
        for (let i = 0; i < 7; i++) {
          const x = cx - CAGE_W / 2 + (i * CAGE_W) / 6;
          g.moveTo(x, c.y - CAGE_H - 8 - (i % 3) * 7);
          g.lineTo(x, c.y - CAGE_H - 8 - (i % 3) * 7 - 60 * c.u);
        }
        g.stroke();
      }
      // Your round off the padlock: the flash, the spray of sparks, the ricochet.
      const s = t - T.SHOT;
      if (s >= 0 && s < 520) {
        const lx = cx + CAGE_W / 2 - 3;
        const ly = Y - CAGE_H * 0.52 + 6;
        if (s < 90) {
          light(g, '255,214,140', cx + 22, Y - 31, 40, 0.9);
          light(g, '255,250,230', lx, ly, 34, 0.9);
        }
        for (let i = 0; i < 18; i++) {
          const r = seeded(i * 71 + 9);
          const a = Math.PI * (0.55 + r() * 0.9);
          const v = 70 + r() * 240;
          const u = s / 1000;
          const x = lx + Math.cos(a) * v * u;
          const y = ly + Math.sin(a) * v * u * 0.8 + 420 * u * u;
          g.strokeStyle = `rgba(255,${Math.round(220 - 100 * (s / 520))},120,${(1 - s / 520).toFixed(2)})`;
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x - Math.cos(a) * 6 * (1 - u), y - Math.sin(a) * 5 * (1 - u));
          g.stroke();
        }
        if (s < 140) {
          g.strokeStyle = 'rgba(255,244,214,.75)';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(lx, ly);
          g.lineTo(lx + 60 * (s / 140), ly - 52 * (s / 140));
          g.stroke();
        }
      }
      // The launcher's puff.
      const p = t - T.NET;
      const n = netmanAt(t, now);
      if (p >= 0 && p < 700 && n) for (let i = 0; i < 9; i++) glow(g, '196,190,176', n.x + 32 + i * 4 * (p / 200), Y - 18 - (i % 3) * 3 - p * 0.012, 6 + p / 60, 0.4 * (1 - p / 700));
      // The dart: a bright needle from his pistol, then the shock crawling all over you.
      const w = williamAt(t, now);
      if (t >= T.DART && t < T.ZAP && w) {
        const u = (t - T.DART) / (T.ZAP - T.DART);
        const x = mix(w.x - 22, cx + 6, u);
        g.strokeStyle = 'rgba(200,240,255,.8)';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x + 20, Y - 27);
        g.lineTo(x, Y - 27);
        g.stroke();
        light(g, '190,236,255', x, Y - 27, 16, 0.9);
      }
      const z = t - T.ZAP;
      if (z >= 0 && z < 900) {
        const fade = 1 - z / 900;
        light(g, '130,210,255', cx, Y - 26, 90, 0.5 * fade);
        g.lineJoin = 'round';
        for (let i = 0; i < 6; i++) {
          const r = seeded(i * 13 + Math.floor(z / 55) * 7 + 1);
          let x = cx + (r() - 0.5) * 30;
          let y = Y - 8 - r() * 40;
          g.beginPath();
          g.moveTo(x, y);
          for (let q = 0; q < 5; q++) {
            x += (r() - 0.5) * 22;
            y += (r() - 0.5) * 18;
            g.lineTo(x, y);
          }
          g.strokeStyle = `rgba(110,190,255,${(0.7 * fade).toFixed(2)})`;
          g.lineWidth = 3.2;
          g.stroke();
          g.strokeStyle = `rgba(255,255,255,${fade.toFixed(2)})`;
          g.lineWidth = 1;
          g.stroke();
        }
      }
    },
    // In screen space, over everything: the lens's dark corners, the white of the slam, the lines.
    over(g, now, view) {
      if (x0 === null) return;
      const t = film;
      const flash = t >= T.HIT && t < T.HIT + 120 ? 0.2 * (1 - (t - T.HIT) / 120) : t >= T.ZAP && t < T.ZAP + 110 ? 0.4 * (1 - (t - T.ZAP) / 110) : 0;
      // The vignette closes in for the drop and again at the end.
      const vig = 0.34 + 0.3 * ease(span(t, T.ZAP, T.END - 500)) + 0.22 * ease(span(t, T.CUT, T.HIT)) * (1 - ease(span(t, T.LAMPS - 200, T.LAMPS + 600)));
      g.save();
      g.translate(view.l + view.w / 2, view.t + view.h / 2);
      g.scale(view.w / 2, view.h / 2);
      glowVignette(g, vig);
      g.restore();
      if (flash > 0) {
        g.fillStyle = `rgba(255,248,232,${flash.toFixed(3)})`;
        g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
      }
      const call = t - T.CALL;
      drawSubtitle(g, view, 'Soldier', 'He’s in.', call, 900);
      for (const [k, who, text] of LINES) drawSubtitle(g, view, who ?? hooks.name?.() ?? 'You', text, t - T[k], readMs(text));
      // The ask: filling while it's up, a pop when you dash, red and shaking when it runs out.
      const r = real - T.ASK;
      const key = PHONE ? 'Dash' : 'Shift';
      if (askLen !== null) ringPrompt(g, view, key, 'DASH', 1, { pop: clamp01((r - askLen) / 300) });
      else if (r >= 0 && r < ASK_MS) ringPrompt(g, view, key, 'DASH', r / ASK_MS, { a: clamp01(r / 60) });
      else if (r >= ASK_MS && r < ASK_MS + 450) ringPrompt(g, view, key, 'DASH', 1, { fail: (r - ASK_MS) / 450, a: 1 - span(r, ASK_MS + 250, ASK_MS + 450) });
    },
    // Shift (Dash on a phone) while DASH is up: t is the real clock, as tick's.
    asking,
    dash(t) {
      if (!asking(t)) return false;
      askLen = t - T.ASK;
      dashAt = T.ASK + askLen * ASK_K;
      cx = spot + DASH_DX;
      play('dash');
      play('whoosh');
      return true;
    },
    camera(now, view) {
      if (x0 === null) return null;
      const want = shot(film);
      // Till DASH: the road's own frame as the trap took you (`c0`), carried on at your pace and easing to a stop (`camOn`), at 1x; its speed kept
      // in the spring so the push in starts from the move, not from a stop.
      if (!c0 && view) c0 = { x: view.l + view.w / 2, y: view.t + view.h / 2 };
      if (film < T.ASK || !cam) {
        const at = Math.min(film, T.ASK);
        const v = film < T.ASK ? ((camOn(at + 16) - camOn(at)) / 16) * 1000 : 0;
        cam = { x: (c0?.x ?? cx) + camOn(at), y: c0?.y ?? Y - 120, z: 1, vx: v, vy: 0, vz: 0 };
        camAt = now;
      }
      let dt = Math.min(0.1, Math.max(0, (now - camAt) / 1000));
      camAt = now;
      const w = omega(film);
      while (dt > 0) {
        const h = Math.min(dt, 0.008);
        dt -= h;
        for (const [k, v] of [['x', 'vx'], ['y', 'vy'], ['z', 'vz']]) {
          cam[v] += (w * w * (want[k] - cam[k]) - 2 * w * cam[v]) * h;
          cam[k] += cam[v] * h;
        }
      }
      // The shake: dies on its own, felt only on hits.
      trauma = Math.max(0, trauma - 0.022);
      const sh = trauma * trauma;
      lens.x = cam.x;
      lens.z = cam.z;
      // The road's view stays where the trap took you, so the lens may look past its right edge (`wide`) as you walk on.
      const wide = view ? Math.max(0, cam.x + view.w / (2 * cam.z) - view.l - view.w + 20) : 0;
      return { x: cam.x + Math.sin(now / 23) * 7 * sh, y: cam.y + Math.sin(now / 17 + 2) * 6 * sh, z: cam.z, up: true, high: 320, low: 160, wide, roll: Math.sin(now / 31) * 0.012 * sh };
    },
    // J: the rest of the line on screen (cage.js moves its clock on by what this returns).
    skipLine() {
      const t = film;
      let next = 0;
      for (const [k, , text] of LINES) if (t >= T[k] && t < T[k] + readMs(text)) next = T[k] + readMs(text) - t - 40;
      return Math.max(0, next);
    },
    leave() {
      resetFilm();
      FILM.cageGone = true;
    },
  };
}
// A dark ring round the frame, drawn once and stretched.
let ring = null;
function glowVignette(g, a) {
  if (!ring) {
    ring = document.createElement('canvas');
    ring.width = ring.height = 128;
    const c = ring.getContext('2d');
    const f = c.createRadialGradient(64, 64, 26, 64, 64, 90);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.62, 'rgba(0,0,0,.45)');
    f.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = f;
    c.fillRect(0, 0, 128, 128);
  }
  const was = g.globalAlpha;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(ring, -1.02, -1.02, 2.04, 2.04);
  g.globalAlpha = was;
}
