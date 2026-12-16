// Area 4, the lower landing (Nov 18, Adrian's design; art landing.js). After the cable house (lastcall.js `createLedge`): you kicked him off
// the lip, his rifle went over before him. It isn't a drop: there's an old freight landing under the mist.
//  THE FILM (pick B, "Playing Dead", Adrian's): up out of the mist to you at the lip, looking down; nothing; you turn away; a red dot
//   climbs your back; his scope glints below; you throw yourself clear and his round rings off the station's wheel; the camera goes down
//   the round's line through the mist and the landing shows itself: him on a knee with Parker's rifle, the bolt, up, running for his car's
//   wreck, a knee slide into cover; "Come on down, kid."; you sprint off the platform's end onto the hanging cable, swing out, his round
//   cuts it, you fly the rest and land by the rail's buffer stop, into cover.
//  THE LESSON (Dec 14, Adrian: "lots of people get stuck here"): in cover you show your head and take it back, he shoots at it; the
//   second time he shoots and has to reload, and you shoot him (Dec 15, Adrian: two peeks, was three); "You got me there, kid.", then
//   the fight, the music into its chorus. The fight's own rules with a hand on J for you (`autopilot`), so it runs
//   straight on into the fight. Every third loss (nine hearts) it plays again, once, slower, with the words (`demo.preview`).
//  THE FIGHT (Adrian's): you crouch behind the stop; hold J and you rise, aim and fire (one second in all); let go and you're down again.
//   He has the rifle and he's quicker: up while he's aiming, he fires first. Bait him: rise, see his round coming (the world slows while
//   it flies at you), let go; he works the bolt for 2 s in the open: that's your window. Six hits: two at his car, he runs for the gin
//   crates, two there, he runs for the winch house's wall, two there. You have three hearts; out of them it starts again at his car.
//   After the sixth he goes down against the winch house's wall, the rifle in the snow, and raid.js goes on from that frame (Nov 18).
// Adrian's: the lower ground, the rifle over the lip, the fall and the reveal (B), his rifle against you, cover, hold J for one second up
//   and firing (Nov 18, later: 0.6 s), letting go to duck, his reload as the window (1.5 s), he never fires until your head is up, 3 hearts, 6 hits in 2s with two moves, the whole retry from spot 1.
// Mine, unconfirmed: the landing and everything on it, the rope swing, the slow motion while his round flies, the glint and laser, his
//   holds and feints at each spot, firing on your cover when you hide, every number, every shot, his lines, the HUD in the top bar.
import { cueSong, play, setMusicRate, setSong, setSongLevel } from './audio.js';
import { KEY, SNIPER_GUN, SNIPER, MAFIA } from './sim.js';
import { stand, airPose, rot, walkPose } from './sniper.js';
import { hero } from './climb.js';
import { drawGun, drawHero } from './heroes.js';
import { CH, snowTop, drawCableFar, drawCableWorld, drawCableLive, drawCableLamps, lightOver, drawCableFront, footShade } from './cablehouse.js';
import { LD, landTop, drawLandingWorld, drawLandingCovers, coverTop, landingOver, drawLandingLive, drawLandingLamps, drawLandingRays, drawLandingMist, drawLandingFront, landShade } from './landing.js';
import { carryCamera, mixPose, aimReach, muzzleOf, timeline, base, bossStood, snowfall, rifleHold, boltAt, figLayer, prepFig, putFig, runPose, sitPose, aimFrom, ST, KIT, MUZ_L, LEDGE_END, LIST_AT, foldedList } from './lastcall.js';
import { drawPaper } from './scene.js';
import { laserRay } from './paint.js';
import { PHONE, TAU, canvas, clamp01, bump, ease, easeIn, easeOut, glow, light, line, oval, mix, prompt, readMs, span, lerpP, subtitle, titleCard, gameBody, dashRun, DASH_RUN } from './film.js';

const LY = LD.Y;
const YOU_X = LD.YOU;
// His round in the film, in units a film ms (the fight's is D `rv`, faster: Adrian, Nov 18, harder).
const FILM_RV = 1.5;
// Three hearts (Adrian, Nov 18, after trying one); the last round in you throws you off the landing, the whole fight again.
const HEARTS = 3;
// Yours: up out of cover, the aim settling, the shot (Adrian, Nov 18: 0.6 s in all). Up past EXPOSE of the way, he can see you.
const RISE_MS = 600;
const UP_MS = 270;
const EXPOSE = 0.4;
// A tap always shows your head (Dec 14): the rise runs on to here by itself. Under 100 ms it used to stop short of EXPOSE, so he never
// fired and the bait looked broken.
const PEEK_MS = 120;
// Your losses between two showings of the lesson.
const LESSON_EVERY = 3;
// One setting for everyone, the old Very hard (Adrian, Nov 18: no difficulties here): his bolt, how long his glint warns before the shot,
// how slow the world goes while his round flies at you, how long you stay up after letting go of J (real ms), his round's speed.
// Dec 15 (Adrian): the glint 325 (was 130: a hold past 0.18 s was a hit, now 0.35), so you can see it and let go in time; holding on still gets you hit.
// Dec 15, later (Adrian: easier): his reload 1650 (was 1150).
const D = { reload: 1650, tell: 325, slow: 0.55, cancel: 170, rv: 3.4 };
// His three spots: the cover, how long he stays down after a hit, the camera's zoom. (Adrian, Nov 18: he never fires on your cover; up,
// he holds his aim on it and waits for your head.)
const SPOTS = [
  { x: LD.SPOTS[0], cover: 'car', wait: [700, 1300], z: 1.5 },
  { x: LD.SPOTS[1], cover: 'crates', wait: [600, 1200], z: 1.38 },
  { x: LD.SPOTS[2], cover: 'wall', wait: [450, 1000], z: 1.26 },
];
// His bolt: down off his shoulder by BOLT_AT, then worked over the rest of the reload but its last REBOLT ms (back up and on you).
const BOLT_AT = 240;
const REBOLT = 320;
const boltMs = (reload) => reload - BOLT_AT - REBOLT;
const MOVE_LINES = ['You shoot like him, kid.', 'I’m not dying in the snow, kid.'];
const HURT_LINE = 'Stay down, kid.';
// Dec 15 (Adrian): his line once the lesson's round is in him, before the fight's yours; the music on into Cable Run's chorus with it
// (bar 12, its second hook over the open guitar: CHORUS, in steps).
const GOT_LINE = 'You got me there, kid.';
const CHORUS = 12 * 16;
const MOVE_MS = 2700;
// Nov 22 (Adrian: a long quiet after he sat): on to the raid a moment after he's down.
const FINAL_MS = 3000;
const DOWN_MS = 3400;

// ---------- The film's beats ----------
const BX0 = 650;
const PV = [CH.PULLEY[0][0] + 5, CH.PULLEY[0][1]];
const GRIP_R = 112;
const A0 = 0.12;
const A1 = 1.0;
const CUT_R = 70;
const LAND_X = 902;
const SO = (() => {
  const L = timeline();
  L.beat('EDGE', 1400);
  L.after('LOOK', 1500);
  L.after('TURN', 2200);
  // Nov 22 (Adrian): turned from the lip, the list he dropped; you read it (J closes it), then his laser finds you. Nov 28 (Adrian):
  // the list lies where it fell on your boot before the kick; his laser climbs to your head; you get clear with the game's dash.
  L.after('STOOP', 900);
  L.after('READ', 900);
  L.after('FOLD', 500);
  L.after('DOT', 700);
  L.after('GLINT', 800);
  L.after('DIVE', 260);
  L.after('FIRE1', 80);
  L.after('REVEAL', 650);
  L.after('BOLT1', 250);
  L.after('UP', 900);
  L.after('RUN', 250);
  L.after('SLIDE', 820);
  L.after('IN', 420);
  L.say('S1', 'The Boss', 'Come on down, kid.', 300);
  L.after('WHIP', 200);
  L.after('GETUP', 250);
  L.after('SPRINT', 500);
  // Nov 28: the sprint from where the dash left you. Nov 30 (Adrian): the dash is shorter, so is the sprint back.
  L.after('LEAP', 760);
  L.after('CATCH', 520);
  L.after('AIM2', 150);
  L.after('FIRE2', 550);
  L.after('SNAP', 170);
  L.after('LAND', 1000);
  // Nov 22 (Adrian: the move into cover was too quick, unreal): down on landing, a breath, a turn, a low walk in behind the stop.
  L.after('TURNIN', 700);
  L.after('INCOVER', 1700);
  // Dec 14 (Adrian): no talk and no volley here any more; the lesson goes on from this frame.
  L.after('PLAY', 300);
  return L;
})();
const T = SO.T;
// Where you stand for the list (it lies at lastcall.js LIST_AT, in front of you), and your far hand on it (body units): down to it in the
// snow, up to read, into your coat. null when it isn't in your hand.
const READ_X = LIST_AT + 8;
// Where the dash (the game's dive and handspring, film.js dashRun) leaves you. Nov 30 (Adrian: too long and far): 128 instead of 224.
// Nov 30, later (Adrian: it looked cropped, cut mid-handspring; a roll from the floor like the game's dash, shorter): the whole dive,
// handspring and landing play out on the game body, the ground it covers scaled down (SO_K); SO_DASH is how long the game body is held,
// past the roll's own end (~870 ms: dive 230, handspring ~500, landing 150), SO_LAND when its feet touch.
const SO_K = 0.57;
const SO_DASH = 1000;
const SO_LAND = 730;
const DASH_TO = READ_X - DASH_RUN * SO_K;
// The back of your head, reading, where his laser stops (and his round goes).
const HEAD_AT = [READ_X + 6, -40];
function listHand(t) {
  if (t < T.STOOP || t > T.FOLD - 80) return null;
  const pick = [READ_X - LIST_AT, -2];
  if (t < T.STOOP + 450) return lerpP([3, -15], pick, ease(span(t, T.STOOP, T.STOOP + 450)));
  if (t < T.READ) return lerpP(pick, [9, -31], ease(span(t, T.STOOP + 500, T.READ - 100)));
  return lerpP([9, -31], [3, -23], ease(span(t, T.READ + 250, T.FOLD - 80)));
}

// The grip on the hanging cable at angle a (0 straight down, + out over the drop to the right), and you under it.
const gripAt = (a) => [PV[0] + Math.sin(a) * GRIP_R, PV[1] + Math.cos(a) * GRIP_R];
const swingA = (t) => mix(A0, A1, Math.sin((span(t, T.CATCH, T.SNAP) * Math.PI) / 2));
// Your flight from letting go to the snow by the stop.
function flightAt(t) {
  const [hx, hy] = gripAt(A1);
  const from = [hx + Math.sin(A1) * 43, hy + Math.cos(A1) * 43];
  const u = span(t, T.SNAP, T.LAND);
  return { x: mix(from[0], LAND_X, u), y: mix(from[1], landTop(LAND_X), u) - 74 * 4 * u * (1 - u), u };
}
const rr = (a, b) => a + Math.random() * (b - a);
// Behind cover: down on a knee and hunched over it, the big head low (the plain crouch keeps it over a waist-high cover).
// drawGun's rifle drawn loose, at the size it has in his hands.
const RIFLE_K = 0.72;
// Nov 22 (Adrian: the laser was on my head behind cover): down lower, folded over (head top ~34 with the hat, under landing.js's covers,
// now 38 tall); up, the gun comes to eye level (GUN_UP over the shoulder) to clear them.
const HUNKER = () => ({ ...ST('crouch', 0), hy: -3.2, lean: 1.0 });
const GUN_UP = 9;
const lifted = (R, d) => [[R[0][0], R[0][1] - d], [R[1][0], R[1][1] - d]];
// His wounds: the ledge's, then each of your hits ([dx, dy] off his chest's middle). Drawn on his chest from his pose, so they ride his lean
// and crouch (Nov 22, Adrian: they stayed put when he ducked), and raid.js draws the same ones on after the fight (they vanished there).
export const BOSS_WOUNDS = [];
export function drawWounds(h, x, y, f, P = {}, list = BOSS_WOUNDS) {
  const at = (dx, dy) => {
    const c = rot(3 + dx, -7 + dy, P.lean ?? 0);
    return [x + f * ((P.hx ?? 0) + c[0]), y + (P.hy ?? -16) + c[1]];
  };
  const [lx, ly] = at(0, 0);
  oval(h, 'rgba(110,14,14,.85)', lx, ly, 2, 2.6);
  for (const [dx, dy] of list) {
    const [wx, wy] = at(dx, dy - 2);
    oval(h, 'rgba(110,14,14,.85)', wx, wy, 1.6, 2);
  }
}

// Dev (Dec 6): `?campaign=1&lastcall=cover&fin=ms&hold=1` starts on the last hit's aftermath, ms past it, held (stills of the hand-off).
const FIN = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'cover' && p.has('fin') ? { at: Number(p.get('fin')) || 0, hold: p.has('hold') } : null;
  } catch {
    return null;
  }
})();
export function createStandoff(name, onDone) {
  const S = base(onDone, false, true);
  carryCamera(S);
  const who = name || 'You';
  // Your lines carry your name like his (Adrian, Nov 30: nothing said who was talking).
  const subs = SO.subs.map((s) => ({ ...s, who: s.who || name || 'You' }));
  const figB = figLayer();
  const figY = figLayer();
  const youGame = gameBody(72);
  // Where his first round sparks off the station (set as he fires: on through where your head was).
  let rico = [412, -62];
  const barks = [];
  const prints = [];
  const breaths = [];
  const pocks = [];
  const shells = [];
  let phase = 'intro';
  let barsK = 1;
  let held = 0;
  let speed = 1;
  let hold = 0;
  let quiet = -1;
  let flashAt = -1e9;
  let flashRgb = '255,236,200';
  let fade = 0;
  let losses = 0;
  let read = false;
  let reading = false;
  let breathB = 0;
  let breathY = 0;
  let lastB = null;
  let ember = 0;
  let smoke = 0;
  // The play's state; reset() puts it back at his car (Adrian: out of hearts, the whole thing again).
  const st = {};
  const boss = {};
  const you = {};
  // The lesson: peeks (how many times you show your head, the last one for real), n (his shots so far), look (ms of his reload before you
  // rise), preview (the one after LESSON_EVERY losses: one peek, slower, with words).
  const demo = { preview: false, peeks: 2, n: 0, look: 0, saidAt: 0 };
  let round = null;
  let mine = null;
  // The cable's cut pieces, and the rifle loose at the end.
  const piece = { on: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, len: 0, at: 0 };
  const loose = { on: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, rest: false };
  // keep: the wound and the pocks of the lesson stay as the fight goes on from it.
  function reset(keep = false) {
    Object.assign(st, { hearts: HEARTS, hits: 0, base: 0, hitAt: -1e9, spot: 0, from: SPOTS[0].x, moveAt: 0, finalAt: 0, downAt: 0, inAt: S.t, yours: keep });
    if (!keep) BOSS_WOUNDS.length = pocks.length = 0;
    Object.assign(boss, { s: 'cover', t: 0, wait: 1300, aim: null, lockOn: null, hurtAt: -1e9, firedAt: -1e9, wound: BOSS_WOUNDS });
    Object.assign(you, { h: 0, r: 0, spent: false, armed: true, tap: false, firedAt: -1e9, hurtAt: -1e9, x: YOU_X, letGo: null });
    round = null;
    mine = null;
    loose.on = false;
  }
  reset();
  // The lesson, then the fight from it. yours: the "Your turn" card over its first moments.
  function startDemo(preview) {
    reset(!preview);
    phase = 'demo';
    // Dec 15 (Adrian): two peeks, not three: one he shoots at, the second he shoots and bolts, and you fire.
    Object.assign(demo, { preview, peeks: preview ? 1 : 2, n: 0, look: preview ? 2200 : 1250, saidAt: 0 });
    boss.wait = preview ? 1500 : 300;
  }
  function startPlay(yours) {
    // The lesson's hit counts: five to go.
    const hits = yours ? st.hits : 0;
    reset(yours);
    st.hits = st.base = hits;
    phase = 'play';
    if (yours) boss.wait = 1900;
  }
  // His brain and your rise run in both.
  const live = () => phase === 'play' || phase === 'demo';
  const counts = () => demo.n >= demo.peeks;
  // His bolt, ms: slower in the lesson, slowest the time you shoot him.
  const reloadMs = () => (phase !== 'demo' ? D.reload : counts() ? demo.look + RISE_MS + 500 : 1500);
  // J in the lesson: up once his laser's on your cover, down on his glint; the last time, up again into his reload.
  const autopilot = () =>
    (boss.s === 'aim' && !st.hits && boss.t > (demo.preview ? 900 : 450)) || (boss.s === 'lock' && boss.t < 230) || (boss.s === 'reload' && counts() && boss.t > demo.look && !you.spent);
  const cue = (k, at, fn) => S.once(k, at, () => at >= quiet && fn());
  const say = (text) => barks.push({ who: 'The Boss', text, at: S.t, dur: readMs(text) });
  const flash = (rgb = '255,236,200') => ((flashAt = performance.now()), (flashRgb = rgb));

  // ---------- Him ----------
  const spotX = () => SPOTS[st.spot].x;
  // His aim's mark: you when you're up, the top of your stop when you're down.
  // Dec 14: your head, over the stop (it was your chest, behind it: the laser cut through the stop).
  const youChest = () => [you.x - 4, LY - 42];
  // Nov 22 (Adrian): on the stop's front face below its top, so the laser ends on it, clear of your head behind it.
  const stopTop = () => [LD.STOP[0] + 5, LY - LD.STOP[2] + 5];
  // Dec 14 (Adrian: the dot sat on the stop): waiting, he holds the laser just over it where your head comes up; it passes on by and
  // shows its dot only on your head (headAt) as you rise.
  const overStop = () => [YOU_X - 3, LY - LD.STOP[2] - 1.5];
  const headAt = () => [you.x - 2 - 4 * ease(you.r), mix(LY - 26, LY - 43, ease(you.r))];
  const exposedB = () => (boss.s === 'rise' && boss.t > 175) || boss.s === 'aim' || boss.s === 'lock' || boss.s === 'reload';
  const exposedY = () => you.r > EXPOSE;
  // In the film: kneeling on the landing with the rifle up at you; the bolt; up; the run; the slide into cover; up to shoot the cable;
  // the bolt again; down.
  function bossFilm(t, clock) {
    const br = Math.sin(clock / 340);
    const kneel = (a, bolt = null) => ({ x: BX0, f: -1, P: { ...ST('crouch', 0), face: 'menace' }, reach: rifleHold(a, 0.75, bolt), aim: a, gun: true });
    if (t < T.UP) {
      const target = t < T.FIRE1 ? HEAD_AT : [HEAD_AT[0] - 6, -52];
      let a = aimFrom(BX0, -1, [target[0], target[1] - LY]);
      if (t > T.FIRE1) a -= 0.35 * Math.exp(-(t - T.FIRE1) / 150);
      const o = kneel(a, boltAt(t, T.BOLT1, 700));
      if (t > T.BOLT1 - 100) o.reach = rifleHold(mix(a, 0.25, ease(span(t, T.BOLT1 - 200, T.BOLT1))), 0.7, boltAt(t, T.BOLT1, 700));
      if (t > T.BOLT1 - 100) o.aim = mix(a, 0.25, ease(span(t, T.BOLT1 - 200, T.BOLT1)));
      return o;
    }
    if (t < T.RUN) {
      const u = ease(span(t, T.UP, T.RUN));
      return { x: BX0, f: -1, P: { ...mixPose(ST('crouch', 0), stand(br), u), face: 'menace' }, reach: rifleHold(mix(0.25, -0.5, u), 0.5), aim: mix(0.25, -0.5, u), gun: true };
    }
    if (t < T.SLIDE) {
      const u = span(t, T.RUN, T.SLIDE);
      const x = mix(BX0, 548, u);
      return { x, f: -1, P: { ...runPose(BX0 - x), face: 'menace' }, reach: rifleHold(-0.5, 0.45), aim: -0.5, gun: true, run: true };
    }
    if (t < T.IN) return slide(t, T.SLIDE, T.IN, 548, SPOTS[0].x, clock);
    // In behind the wreck; up for the cable over your hand; the bolt; down.
    const x = SPOTS[0].x;
    const cut = (tt) => [PV[0] + Math.sin(swingA(tt)) * CUT_R, PV[1] + Math.cos(swingA(tt)) * CUT_R];
    const aimAt = (p) => aimFrom(x, 1, [p[0], p[1] - LY]);
    const up = T.AIM2 - 350;
    if (t < up) return bossPose('cover', 0, x, 0, clock);
    if (t < T.AIM2) return bossPose('rise', t - up, x, aimAt(cut(t)), clock);
    if (t < T.FIRE2) return bossPose('lock', 0, x, aimAt(cut(t)), clock);
    const r = t - T.FIRE2;
    if (r < D.reload) return bossPose('reload', r, x, aimAt(cut(T.SNAP)), clock);
    if (r < D.reload + 250) return bossPose('duck', r - D.reload, x, aimAt(cut(T.SNAP)), clock);
    return bossPose('cover', 0, x, 0, clock);
  }
  // A knee slide into cover, turning to face you on it.
  function slide(t, t0, t1, x0, x1) {
    const u = span(t, t0, t1);
    const x = mix(x0, x1, easeOut(u));
    const f = u < 0.45 ? -1 : 1;
    const P = { ...HUNKER(), face: 'cold' };
    P.lean = mix(-0.25, 0.1, ease(u));
    return { x, f, P, reach: rifleHold(-1.2, 0.35), aim: -1.2, gun: true, slide: u < 0.85 };
  }
  // In the fight, from his state.
  function bossPlay(t, clock) {
    const br = Math.sin(clock / 340);
    const x = spotX();
    const crouchP = () => ({ ...HUNKER(), face: 'cold' });
    const tgt = boss.aim ?? stopTop();
    // The barrel, not his shoulder, on the mark: it's GUN_UP over (Dec 14: the laser ran a head over the stop).
    const aimA = aimFrom(x, 1, [tgt[0], tgt[1] - LY + GUN_UP]);
    if (phase === 'move') {
      const m = t - st.moveAt;
      const nx = spotX();
      const from = st.from;
      // Down a moment, then up and running left, the rifle across him; a slide into the next cover.
      if (m < 350) return { x: from, f: 1, P: crouchP(), reach: rifleHold(-1.2, 0.35), aim: -1.2, gun: true };
      if (m < 650) {
        const u = ease(span(m, 350, 650));
        return { x: from, f: u > 0.4 ? -1 : 1, P: { ...mixPose(HUNKER(), stand(br), u), face: 'angry' }, reach: rifleHold(-0.5, 0.45), aim: -0.5, gun: true };
      }
      const runEnd = 650 + (from - nx - 30) * 6.2;
      if (m < runEnd) {
        const xx = mix(from, nx + 30, span(m, 650, runEnd));
        return { x: xx, f: -1, P: { ...runPose(from - xx), face: 'angry' }, reach: rifleHold(-0.5, 0.45), aim: -0.5, gun: true, run: true };
      }
      return slide(m, runEnd, runEnd + 420, nx + 30, nx);
    }
    if (phase === 'final' && t >= st.finalAt) {
      const m = t - st.finalAt;
      // Thrown back by the round, against the house's front; down it to sit in the snow.
      const back = easeOut(span(m, 0, 520));
      const sat = ease(span(m, 600, 1500));
      const xx = mix(x, x - 16, back);
      const P = { ...mixPose(mixPose(stand(br), ST('hit', 3), ease(span(m, 0, 120))), sitPose(), sat), face: sat < 0.8 ? 'alarm' : 'cold' };
      const flung = easeOut(span(m, 0, 140));
      const up = [lerpP([-1, -15], [-5, -40], flung), lerpP([10, -24], [8, -42], flung)];
      const reach = [lerpP(up[0], [8, -11], sat), lerpP(up[1], [5, -19], sat)];
      return { x: xx, f: 1, P, reach, rot: -0.3 * bump(span(m, 0, 900)), wound: true };
    }
    return bossPose(boss.s, boss.t, x, aimA, clock, reloadMs());
  }
  // His pose in a state s, tt ms into it, at x, his rifle's angle aimA when it's up.
  function bossPose(s, tt, x, aimA, clock, re = D.reload) {
    const br = Math.sin(clock / 340);
    const crouchP = () => ({ ...HUNKER(), face: 'cold' });
    switch (s) {
      case 'cover':
        return { x, f: 1, P: crouchP(), reach: rifleHold(-1.2, 0.35), aim: -1.2, gun: true };
      case 'rise':
      case 'duck': {
        const u = s === 'rise' ? ease(span(tt, 0, 350)) : 1 - ease(span(tt, 0, 250));
        const a = mix(-1.2, aimA, u);
        return { x, f: 1, P: { ...mixPose(HUNKER(), stand(br), u), face: 'menace' }, reach: lifted(rifleHold(a, mix(0.35, 0.75, u)), GUN_UP * u), aim: a, gun: true };
      }
      case 'aim':
      case 'lock': {
        const P = { ...stand(br), face: s === 'lock' ? 'focus' : 'menace' };
        P.lean = 0.06;
        const tremble = [Math.sin(clock / 47) * 0.25, Math.cos(clock / 53) * 0.25];
        const R = lifted(rifleHold(aimA, 0.75), GUN_UP);
        R[1] = [R[1][0] + tremble[0], R[1][1] + tremble[1]];
        return { x, f: 1, P, reach: R, aim: aimA, gun: true };
      }
      case 'reload': {
        // The kick, the rifle down off his shoulder, the bolt worked (the case out), a round thumbed in, the rifle back up.
        const r = tt;
        const kick = 0.34 * Math.exp(-r / 140);
        const low = ease(span(r, 100, BOLT_AT)) * (1 - ease(span(r, re - REBOLT, re - 60)));
        const a = mix(aimA - kick, 0.3, low);
        const bolt = boltAt(r, BOLT_AT, boltMs(re));
        const P = { ...stand(br), face: r < 300 ? 'focus' : 'cold' };
        P.lean = 0.06 - 0.12 * bump(span(r, 0, BOLT_AT));
        return { x, f: 1, P, reach: lifted(rifleHold(a, mix(0.75, 0.6, low), bolt), GUN_UP), aim: a, gun: true };
      }
      case 'hurt': {
        const u = span(tt, 0, 650);
        const P = mixPose({ ...ST('hit', Math.min(5, Math.floor(u * 8))) }, HUNKER(), ease(span(u, 0.45, 1)));
        P.face = u < 0.5 ? 'alarm' : 'angry';
        const flung = bump(span(u, 0, 0.6));
        return { x: x - 6 * flung, f: 1, P, reach: [lerpP([-1, -15], [-4, -36], flung), lerpP([6, -24], [10, -38], flung)], aim: -1.2, gun: true, hurt: true };
      }
    }
    return { x, f: 1, P: crouchP(), reach: rifleHold(-1.2, 0.35), aim: -1.2, gun: true };
  }
  const muzzleAt = (b) => {
    const n = b.reach[1];
    return [b.x + b.f * (n[0] + Math.cos(b.aim) * MUZ_L), LY + n[1] + Math.sin(b.aim) * MUZ_L - 1.5];
  };
  const scopeAt = (b) => {
    const n = b.reach[1];
    return [b.x + b.f * (n[0] + Math.cos(b.aim) * 16 + Math.sin(b.aim) * 3.5), LY + n[1] + Math.sin(b.aim) * 16 - Math.cos(b.aim) * 3.5 - 1.5];
  };
  const chestB = (b) => [b.x + b.f * 3, LY + (b.P?.hy ?? -16) - 9];

  // ---------- You ----------
  function youFilm(t, clock) {
    const br = Math.sin(clock / 800) * 0.5;
    const o = (x, y, f, P, more = {}) => ({ x, y, f, P, aim: -1.1, reach: aimReach(-1.1, 0.25, 0.8), ...more });
    if (t < T.EDGE) return o(414, 0, 1, { ...stand(br), tilt: 0.14, face: 'cold' });
    if (t < T.LOOK) {
      const u = span(t, T.EDGE + 100, T.LOOK - 200);
      const x = mix(414, 452, ease(u));
      return o(x, 0, 1, u > 0 && u < 1 ? { ...ST('walk', Math.floor(((x - 414) / 20) * 12) % 12), face: 'cold', tilt: 0.1 } : { ...stand(br), tilt: 0.12, face: 'cold' });
    }
    if (t < T.TURN) return o(452, 0, 1, { ...stand(br), tilt: 0.24, face: 'cold' });
    if (t < T.DIVE) {
      const f = t < T.TURN + 260 ? mix(1, -1, ease(span(t, T.TURN, T.TURN + 260))) : -1;
      const u = span(t, T.TURN + 300, T.TURN + 800);
      const x = mix(452, READ_X, ease(u));
      if (u > 0 && u < 1) return o(x, 0, -1, { ...ST('walk', Math.floor(u * 12) % 12), face: 'cold' });
      // Down for the list, up reading it, then into his coat; the pistol low in the other hand all the while.
      const down = ease(span(t, T.STOOP, T.STOOP + 450)) * (1 - ease(span(t, T.STOOP + 500, T.READ - 150)));
      const hand = listHand(t);
      const P = { ...mixPose(stand(br), ST('crouch', 0), down), face: t > T.GLINT ? 'focus' : 'cold' };
      return o(x, 0, f < 0 ? -1 : 1, P, hand ? { reach: aimReach(-1.1, 0.25, 0, 1, hand) } : {});
    }
    if (t < T.DIVE + SO_DASH) {
      // Nov 28 (Adrian: the new dash, not the slide): the game's own dive and handspring to the left, on its body (film.js gameBody).
      const at = (m) => {
        const u = m - T.DIVE;
        // No held run speed: once the roll's landing ends the body slows to its stand, not a frozen run.
        return { x: READ_X - dashRun(u) * SO_K, y: 0, f: -1, ground: true, j: 2, dash: u > 0 && u < 267, t: m };
      };
      const s = at(t);
      return o(s.x, 0, -1, { ...stand(br), face: 'focus' }, { game: s, before: at(t - 16) });
    }
    if (t < T.GETUP) {
      // From the stand the roll came up in, down low behind nothing, watching him.
      const u = ease(span(t, T.DIVE + SO_DASH, T.DIVE + SO_DASH + 420));
      return o(DASH_TO, 0, -1, { ...mixPose(stand(br), ST('crouch', 0), u), face: 'cold' });
    }
    if (t < T.SPRINT) {
      const u = ease(span(t, T.GETUP, T.SPRINT));
      return o(DASH_TO, 0, u > 0.5 ? 1 : -1, { ...mixPose(ST('crouch', 0), stand(br), u), face: 'cold' });
    }
    if (t < T.LEAP) {
      const x = mix(DASH_TO, 468, span(t, T.SPRINT, T.LEAP));
      return o(x, 0, 1, { ...runPose(x - DASH_TO), face: 'focus' }, { run: true });
    }
    if (t < T.CATCH) {
      const u = span(t, T.LEAP, T.CATCH);
      const [gx, gy] = gripAt(A0);
      const x = mix(468, gx, u);
      const y = mix(0, gy + 43, easeIn(u)) - 18 * bump(span(u, 0, 0.7));
      return o(x, y, 1, { ...airPose(u, 0), face: 'focus' });
    }
    if (t < T.SNAP) {
      // Hanging off the cable by the far hand, swinging out over the drop; the near hand keeps the pistol.
      const a = swingA(t);
      const [gx, gy] = gripAt(a);
      const P = { ...airPose(0.75, 0.1), face: 'focus' };
      return o(gx, gy + 43, 1, P, { rot: -a, pivot: -43, reach: [[0.6, -43], aimReach(0.5, 0.6)[1]], aim: 0.5 });
    }
    if (t < T.LAND) {
      const fl = flightAt(t);
      const tuck = bump(span(fl.u, 0.12, 0.72));
      const rot = mix(-A1, TAU, ease(span(fl.u, 0, 0.8)));
      return o(fl.x, fl.y, 1, { ...airPose(fl.u, tuck), face: 'focus' }, { rot, pivot: -22 });
    }
    // Nov 22 (Adrian: it was a slide, too fast): down in the snow from the fall, a breath, up low and turned to him, a crouched walk in
    // behind the stop (feet from the distance walked), down onto a knee.
    const low = (P) => ({ ...P, hy: P.hy + 4, lean: (P.lean ?? 0) + 0.38 });
    const walkEnd = T.INCOVER - 400;
    if (t < T.TURNIN) {
      const u = ease(span(t, T.LAND + 350, T.TURNIN));
      return o(LAND_X, landTop(LAND_X), t < T.TURNIN - 220 ? 1 : -1, { ...mixPose(ST('crouch', 0), low(stand(br)), u), face: 'cold' });
    }
    if (t < walkEnd) {
      const x = mix(LAND_X, YOU_X, ease(span(t, T.TURNIN, walkEnd)));
      return o(x, landTop(x), -1, { ...low(walkPose(LAND_X - x)), face: 'cold' });
    }
    const P = { ...mixPose(low(walkPose(LAND_X - YOU_X)), HUNKER(), ease(span(t, walkEnd, T.INCOVER))), face: 'cold' };
    return o(YOU_X, landTop(YOU_X), -1, P);
  }
  function youPlay(t, clock, b) {
    const br = Math.sin(clock / 800) * 0.5;
    const x = you.x;
    const y = landTop(x);
    if (phase === 'down') {
      // His round lifts you clean off your feet and throws you right, spinning, over the landing's edge and down into the gorge.
      const s = Math.max(0, t - st.downAt) / 1000;
      const fx = x + 560 * s - 90 * s * s;
      const fy = y - 30 * Math.min(1, s * 12) - 230 * s + 640 * s * s;
      const P = s < 0.08 ? { ...ST('hit', 1), face: 'hurt' } : { ...ST('tumble', 0), face: 'hurt' };
      return { x: fx, y: fy, f: -1, P, rot: -(1.2 * Math.min(1, s * 8) + 9 * s), pivot: -22, aim: 1.6, reach: [[-6, -38], [12, -40]], flying: true };
    }
    const hurt = t - you.hurtAt;
    if (hurt < 700) {
      const u = span(hurt, 0, 700);
      const P = mixPose(ST('hit', Math.min(5, Math.floor(u * 7))), HUNKER(), ease(span(u, 0.5, 1)));
      P.face = u < 0.4 ? 'hurt' : 'angry';
      return { x: x + 5 * bump(span(u, 0, 0.7)), y, f: -1, P, aim: -1.1, reach: aimReach(-1.1, 0.25, 0.8) };
    }
    // Behind the stop: crouched, the pistol up by your face; rising: up, leaning over it, both hands, the aim settling on him.
    const r = you.r;
    const P = { ...mixPose(HUNKER(), stand(br), ease(r)), face: r > 0.5 ? 'focus' : 'cold' };
    P.lean += 0.12 * r;
    const c = b ? chestB(b) : [spotX(), LY - 26];
    const up = GUN_UP * ease(r);
    const at = Math.atan2(c[1] - (y + P.hy - 12.5 - up), Math.abs(c[0] - (x - 1.75)));
    let aim = mix(-1.1, at, ease(span(you.h, UP_MS * 0.5, RISE_MS * 0.82)));
    if (t - you.firedAt < 260) aim -= 0.28 * Math.exp(-(t - you.firedAt) / 80);
    return { x, y, f: -1, P, aim, reach: lifted(aimReach(aim, mix(0.25, 1, ease(r)), mix(0.8, 0.95, r)), up) };
  }

  // ---------- Rounds ----------
  function fireBoss(b, at, kind) {
    const from = muzzleAt(b);
    const dx = at[0] - from[0];
    const dy = at[1] - from[1];
    const l = Math.hypot(dx, dy) || 1;
    round = { from, d: [dx / l, dy / l], len: l, at: S.t, kind, v: kind === 'film' ? FILM_RV : D.rv };
    boss.firedAt = S.t;
    play('snipe');
    S.K.kick(0.22);
    flash();
    S.bits.burst('puff', from[0], from[1], 3, { dir: 0, spread: 0.8, v: 24, g: -10, life: 1100, s: 0.32, c: '#9a928e' });
  }
  function roundAt(r, t) {
    const s = Math.min(r.len, (t - r.at) * r.v);
    return [r.from[0] + r.d[0] * s, r.from[1] + r.d[1] * s, s >= r.len];
  }
  // A round into a cover: a pock, chips of what it's made of, sparks off steel or stone.
  function strike(key, x, y, big = 1) {
    const c = coverTop(key);
    const px = Math.max(c.x0 + 2, Math.min(c.x1 - 2, x));
    const py = Math.max(c.y + 1.5, y);
    pocks.push({ x: px, y: py, k: c.k });
    if (pocks.length > 40) pocks.shift();
    const col = c.k === 'wood' ? '#8a5a30' : c.k === 'stone' ? '#6a6a74' : '#2a3a30';
    S.bits.burst('chip', px, py, Math.round(10 * big), { dir: -Math.PI / 2 + (x > (c.x0 + c.x1) / 2 ? 0.6 : -0.6), spread: 1.6, v: 140, g: 520, life: 900, floor: LY, s: 0.7, c: col });
    S.bits.burst('snow', px, c.y - 1, Math.round(8 * big), { dir: -Math.PI / 2, spread: 1.4, v: 70, g: 240, life: 900, floor: LY, s: 0.7 });
    if (c.k !== 'wood') S.bits.burst('spark', px, py, 6, { dir: -Math.PI / 2, spread: 2.2, v: 180, g: 500, life: 260 });
    play(c.k === 'steel' ? 'ricochet' : c.k === 'stone' ? 'ping' : 'thunk');
  }
  function fireYou(y, b) {
    const m = muzzleOf(y.x, y.y, -1, y.aim, y.reach, 17);
    you.firedAt = S.t;
    play('shot');
    S.K.kick(0.1);
    if (b && exposedB() && live()) {
      const c = chestB(b);
      mine = { from: m, to: c, at: S.t, hit: true };
      // Where it went in, off the middle of his chest (drawn on his chest wherever it is).
      boss.wound.push([(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 5]);
      st.hits++;
      st.hitAt = S.t;
      if (st.hits < 6) {
        hold = 90;
        play('hitbig');
        S.K.kick(0.3);
        S.bits.burst('chip', c[0] - 2, c[1], 10, { dir: Math.PI + 0.3, spread: 0.9, v: 110, g: 520, life: 800, floor: LY, s: 0.45, c: '#8e1a16' });
        S.bits.burst('spark', c[0], c[1], 4, { dir: Math.PI, spread: 1.4, v: 160, g: 500, life: 240 });
      }
      if (st.hits >= 6) {
        // The last one: the bullet's camera rides it in; he goes when it lands.
        phase = 'final';
        st.finalAt = S.t + 300;
        mine.dur = 300;
        round = null;
        hold = 0;
        setSong('none', 0, 1.2);
        play('slowshot');
      } else {
        boss.s = 'hurt';
        boss.t = 0;
        round = null;
      }
      return;
    }
    // Into his cover.
    const c = coverTop(SPOTS[st.spot].cover);
    const to = [mix(c.x0, c.x1, 0.25), c.y + 1 + Math.random() * 3];
    mine = { from: m, to, at: S.t, hit: false };
    strike(SPOTS[st.spot].cover, to[0], to[1], 0.7);
  }
  // His round arriving.
  function arrive() {
    const kind = round.kind;
    const [x, y] = roundAt(round, S.t);
    round = null;
    if (kind === 'you' && exposedY() && phase === 'play') {
      st.hearts--;
      you.hurtAt = S.t;
      you.h = 0;
      you.r = 0.6;
      // Still holding J once you're back behind the stop, you come straight up again (into his bolt).
      you.spent = false;
      you.letGo = null;
      play('hitbig');
      play('ouch');
      if (st.hearts <= 0) {
        // The big one: a white hit-stop, the world all but stopped, you blown off your feet to the right.
        phase = 'down';
        st.downAt = S.t;
        hold = 160;
        S.K.kick(1);
        flash('255,240,225');
        play('slowshot');
        play('whoosh');
        play('lose');
        S.bits.burst('chip', x + 4, y, 26, { dir: -0.15, spread: 0.9, v: 260, g: 520, life: 1200, floor: LY, s: 0.55, c: '#8e1a16' });
        S.bits.burst('snow', LD.STOP[1], LY - LD.STOP[2], 24, { dir: -0.4, spread: 1.4, v: 220, g: 300, life: 1300, floor: LY, s: 0.9 });
        S.bits.burst('chip', LD.STOP[1] - 2, LY - LD.STOP[2] + 2, 14, { dir: -0.5, spread: 1.4, v: 200, g: 520, life: 1000, floor: LY, s: 0.7, c: '#8a5a30' });
        S.bits.burst('puff', x + 6, y, 6, { dir: 0, spread: 1, v: 90, g: -10, life: 1600, s: 0.9, c: '#cfc8d2' });
      } else {
        S.K.kick(0.5);
        flash('200,40,30');
        S.bits.burst('chip', x + 4, y, 12, { dir: -0.3, spread: 1, v: 120, g: 520, life: 900, floor: LY, s: 0.45, c: '#8e1a16' });
      }
      return;
    }
    strike('stop', x, y);
  }

  // ---------- His brain ----------
  // On you: he's quicker (Adrian: up while he's aiming, he hits you first). His glint warns for D.tell, cut short so his round reaches you
  // before your own shot could go: see it and let go, or take it.
  function lockYou() {
    const flight = Math.hypot(youChest()[0] - (spotX() + 30), 6) / D.rv;
    Object.assign(boss, { s: 'lock', t: 0, lockOn: 'you', tell: phase === 'demo' ? 420 : Math.max(70, Math.min(D.tell, RISE_MS - you.h - flight - 60)) });
    play('glint');
    play('heartbeat');
  }
  function think(dt, t) {
    boss.t += dt;
    const sp = SPOTS[st.spot];
    const seen = exposedY();
    switch (boss.s) {
      case 'cover':
        // He waits you out: never comes up into your sights.
        if (seen) boss.t = Math.min(boss.t, boss.wait - 250);
        if (boss.t >= boss.wait) Object.assign(boss, { s: 'rise', t: 0, aim: overStop() });
        break;
      case 'rise':
        if (boss.t >= 350) {
          boss.s = 'aim';
          boss.t = 0;
          play('laseron');
        }
        break;
      case 'aim': {
        // The laser rests on your stop and stays there (Adrian: he never shoots until your head comes up); then it snaps onto you.
        const want = overStop();
        boss.aim = lerpP(boss.aim ?? want, want, Math.min(1, dt / 120));
        if (seen) lockYou();
        break;
      }
      case 'lock': {
        const want = boss.lockOn === 'you' ? youChest() : stopTop();
        boss.aim = lerpP(boss.aim, want, Math.min(1, dt / 50));
        if (boss.t >= boss.tell) {
          if (phase === 'demo') demo.n++;
          const b = bossPlay(t, S.clock);
          // Where your chest was when he pulled: if you're down by then, it takes the top of your stop.
          fireBoss(b, boss.lockOn === 'you' ? youChest() : stopTop(), boss.lockOn);
          Object.assign(boss, { s: 'reload', t: 0 });
        }
        break;
      }
      case 'reload':
        cue(`bu${boss.firedAt}`, boss.firedAt + BOLT_AT, () => play('boltup'));
        cue(`bb${boss.firedAt}`, boss.firedAt + BOLT_AT + boltMs(reloadMs()) * 0.35, () => {
          play('boltback');
          const b = bossPlay(t, S.clock);
          const n = b.reach[1];
          shells.push({ x: b.x + n[0] + 6, y: LY + n[1] - 2, vx: -50 - Math.random() * 30, vy: -120, a: 0, va: 18, rest: false });
        });
        cue(`ri${boss.firedAt}`, boss.firedAt + BOLT_AT + boltMs(reloadMs()) * 0.55, () => play('roundin'));
        cue(`bs${boss.firedAt}`, boss.firedAt + BOLT_AT + boltMs(reloadMs()) * 0.8, () => play('boltshut'));
        // Bolt shut, back on your stop, waiting.
        if (boss.t >= reloadMs()) Object.assign(boss, { s: 'aim', t: 0 });
        break;
      case 'duck':
        if (boss.t >= 250) Object.assign(boss, { s: 'cover', t: 0, wait: rr(...sp.wait), aim: null });
        break;
      case 'hurt':
        if (boss.t >= 650) {
          if (st.hits % 2 === 0) {
            // Two in him here: he runs for the next cover.
            phase = 'move';
            st.moveAt = S.t;
            st.from = spotX();
            st.spot++;
            say(MOVE_LINES[st.spot - 1]);
            play('scuff');
            Object.assign(boss, { s: 'cover', t: 0, wait: 1300, aim: null });
          } else Object.assign(boss, { s: 'cover', t: 0, wait: rr(800, 1300), aim: null });
        }
        break;
    }
  }

  // ---------- Camera ----------
  // Side on, the platform's underside along the top (it's under the cliff), both of you on the snow low in the frame.
  const playCam = (spot, r = 0, lock = 0) => ({ x: (SPOTS[spot].x + YOU_X) / 2 + 8 - r * 14, y: LY - 82 + r * 2, z: SPOTS[spot].z + r * 0.07 + lock * 0.05, roll: 0 });
  function shot(t, b, y) {
    if (phase === 'intro') {
      if (t < T.EDGE) return [{ x: mix(LEDGE_END.x, 440, ease(span(t, 0, T.EDGE))), y: mix(LEDGE_END.y, -36, ease(span(t, 0, T.EDGE))), z: 2.5 }, 420, 0.3];
      if (t < T.LOOK) return [{ x: 448, y: -34, z: 2.7 }, 420, 0.3];
      if (t < T.TURN) return [{ x: 480, y: 26, z: 2.3, roll: 0.015 }, 800, 0.3];
      if (t < T.DOT) return [{ x: 440, y: -30, z: 3.0 }, 450, 0.25];
      if (t < T.DIVE) return [{ x: (y?.x ?? 440) + 3, y: mix(-24, -36, ease(span(t, T.DOT, T.GLINT))), z: mix(5.2, 5.8, span(t, T.DOT, T.DIVE)) }, 300, 0.12];
      if (t < T.REVEAL) return [{ x: (READ_X + DASH_TO) / 2, y: -32, z: 2.5 }, 110, 0.4];
      if (t < T.UP) return [{ x: 600, y: LY - 40, z: 2.4 }, 300, 0.4];
      if (t < T.IN) return [{ x: (b?.x ?? BX0) + 14, y: LY - 34, z: 2.3 }, 200, 0.45];
      if (t < T.WHIP) return [{ x: 660, y: LY - 86, z: mix(1.34, 1.42, span(t, T.IN, T.WHIP)) }, 900, 0.2];
      if (t < T.CATCH) return [{ x: (y?.x ?? 400) + 34, y: -18, z: 2.3 }, 150, 0.4];
      if (t < T.SNAP) {
        const [gx, gy] = gripAt(swingA(t));
        return [{ x: (gx + SPOTS[0].x) / 2 + 20, y: (gy + LY) / 2 - 20, z: 1.55 }, 220, 0.35];
      }
      if (t < T.LAND) return [{ x: (y?.x ?? 700) - 30, y: (y?.y ?? 150) - 26, z: 1.9, roll: 0.02 }, 160, 0.5];
      // Talk behind cover: steadier.
      return [playCam(0), 700, t > T.INCOVER ? 0.08 : 0.25];
    }
    if (phase === 'demo') {
      // The two of you close; in on him working the bolt; back out for your shot. The preview holds still, both in it all along.
      if (!demo.preview && boss.s === 'reload' && counts() && boss.t < demo.look) return [{ x: spotX() + 30, y: LY - 42, z: 2.7 }, 330, 0.2];
      if (st.hits) return boss.s === 'hurt' ? [{ x: spotX() + 60, y: LY - 48, z: 2.2 }, 300, 0.25] : [playCam(0), 600, 0.2];
      return [{ x: 698, y: LY - 56, z: 1.9 + you.r * 0.08 }, 420, 0.2];
    }
    if (phase === 'move') {
      const toward = b ? b.x : spotX();
      const c = playCam(st.spot);
      return [{ ...c, x: mix(c.x, toward + 140, 0.3) }, 700, 0.3];
    }
    if (phase === 'final') {
      const m = t - st.finalAt;
      if (m < 0 && mine) {
        // The bullet's camera, riding your last round in.
        const u = span(t, mine.at, mine.at + 300);
        return [{ x: mix(mine.from[0], mine.to[0], u) + 16, y: mix(mine.from[1], mine.to[1], u), z: 3.4, roll: -0.02 }, 60, 0.1];
      }
      return [{ x: spotX() - 6, y: LY - 26, z: mix(2.6, 3.1, span(m, 0, FINAL_MS)) }, 340, 0.2];
    }
    if (phase === 'down') {
      const s = (t - st.downAt) / 1000;
      const yx = Math.min(y?.x ?? YOU_X, LD.R + 40);
      return [{ x: yx - 30, y: Math.min(y?.y ?? LY, LY + 30) - 34, z: mix(2.6, 2.1, clamp01(s * 2)), roll: -0.04 * clamp01(s * 3) }, s < 0.2 ? 90 : 220, 0.4];
    }
    return [playCam(st.spot, you.r, boss.s === 'lock' && boss.lockOn === 'you' ? 1 : 0), 480, 0.22];
  }

  // ---------- The cable you swing on ----------
  function drawRope(g, t, clock) {
    const thick = (pts) => {
      g.strokeStyle = '#0a0a0c';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
      else g.lineTo(pts[1][0], pts[1][1]);
      g.stroke();
      g.strokeStyle = 'rgba(200,180,200,.25)';
      g.lineWidth = 0.5;
      g.stroke();
    };
    if (phase === 'intro' && t < T.CATCH) {
      const a = 0.05 * Math.sin(clock / 1500) + 0.03 * Math.sin(clock / 620);
      const end = [PV[0] + Math.sin(a) * CH.ROPES[0], PV[1] + Math.cos(a) * CH.ROPES[0]];
      thick([PV, [PV[0] + 4 + a * -30, (PV[1] + end[1]) / 2], end]);
      return;
    }
    if (phase === 'intro' && t < T.SNAP) {
      const a = swingA(t);
      const grip = gripAt(a);
      // Taut to your hand; the rest of it trailing below, swinging behind.
      thick([PV, grip]);
      const lag = a - 0.25 * Math.sin(span(t, T.CATCH, T.SNAP) * Math.PI);
      const tail = [grip[0] + Math.sin(lag) * (CH.ROPES[0] - GRIP_R), grip[1] + Math.cos(lag) * (CH.ROPES[0] - GRIP_R)];
      thick([grip, [(grip[0] + tail[0]) / 2 - 3, (grip[1] + tail[1]) / 2 + 3], tail]);
      return;
    }
    // Cut: the stub whips up and back from the pulley, swings, settles.
    const s = (t - T.SNAP) / 1000;
    const a = A1 * Math.cos(s * 4.2) * Math.exp(-s * 1.6) - 0.4 * Math.exp(-s * 6);
    const end = [PV[0] + Math.sin(a) * CUT_R, PV[1] + Math.cos(a) * CUT_R * (1 - 0.35 * Math.exp(-s * 5))];
    thick([PV, [mix(PV[0], end[0], 0.5) - Math.sin(s * 9) * 6 * Math.exp(-s * 2), mix(PV[1], end[1], 0.5)], end]);
    for (let k = -1; k <= 1; k++) line(g, '#1a1a1e', 0.5, [end, [end[0] + k * 2, end[1] + 3 + Math.abs(k)]]);
    // The rest of it, falling away into the mist.
    if (piece.on && t - piece.at < 1600) {
      const u = (t - piece.at) / 1000;
      const cx = piece.x + piece.vx * u;
      const cy = piece.y + piece.vy * u + 380 * u * u;
      const ang = piece.a + piece.va * u;
      g.globalAlpha = 1 - clamp01((cy - 150) / 120);
      thick([[cx - Math.sin(ang) * piece.len * 0.5, cy - Math.cos(ang) * piece.len * 0.5], [cx + Math.sin(ang) * piece.len * 0.5, cy + Math.cos(ang) * piece.len * 0.5]]);
      g.globalAlpha = 1;
    }
  }

  // ---------- HUD: in the top bar ----------
  let redVig = null;
  function danger(g, view, a) {
    if (a <= 0.01) return;
    if (!redVig) {
      redVig = canvas(240, 135);
      const v = redVig.getContext('2d');
      const gr = v.createRadialGradient(120, 67, 40, 120, 67, 140);
      gr.addColorStop(0, 'rgba(140,10,10,0)');
      gr.addColorStop(1, 'rgba(140,10,10,1)');
      v.fillStyle = gr;
      v.fillRect(0, 0, 240, 135);
    }
    g.globalAlpha = a;
    g.drawImage(redVig, view.l, view.t, view.w, view.h);
    g.globalAlpha = 1;
  }
  // Dec 15 (Adrian: no health on the top bar; his pick "Under each of you"): it was in the bottom bar under each of you; moved top left
  // the same day (below). Sizes times ink.css's --u.
  const U = () => {
    try {
      return parseFloat(document.documentElement.style.getPropertyValue('--u')) || 1;
    } catch {
      return 1;
    }
  };
  const TOURNEY = (px) => `italic 800 ${Math.round(px)}px Tourney, Sora, system-ui, sans-serif`;
  // Dec 15, later (Adrian: as the boss fights have it): the fight's corner stocks (ink.css #plates), top left in one row: your face in a
  // gold ring, your name over your hearts, then his face in a red ring, his name over his six. Faces drawn once.
  let faces = null;
  const faceOf = (id, boss) => {
    const c = canvas(128, 128);
    const s = 128 / 40;
    drawHero(c.getContext('2d'), { hero: id, color: boss ? '#ff5a4d' : '#ffc94d', x: 64, y: 64 + s * 42, f: boss ? -1 : 1, vx: 0, ground: true, t: 0, scale: s, preview: true, noGun: true, boss });
    return c;
  };
  function plateFace(g, c, x, y, d, ring, u) {
    const r = d / 2;
    oval(g, '#060708', x + r, y + r + 4 * u, r + 2, r + 2);
    oval(g, '#060708', x + r, y + r, r + 2, r + 2);
    oval(g, ring, x + r, y + r, r, r);
    oval(g, '#1a1610', x + r, y + r, r - 3 * u, r - 3 * u);
    g.save();
    g.beginPath();
    g.arc(x + r, y + r, r - 3 * u, 0, TAU);
    g.clip();
    g.drawImage(c, x + 3 * u, y + 3 * u, d - 6 * u, d - 6 * u);
    g.restore();
  }
  function hud(g, view, a) {
    a *= clamp01((S.t - st.inAt) / 450);
    if (a <= 0.01) return;
    faces ??= [faceOf(SNIPER, false), faceOf(MAFIA, true)];
    // Screen pixels, as the fight's own plates are (Adrian: too big in world units).
    const u = (U() * view.w) / (globalThis.innerWidth || view.w);
    const lost = (at) => clamp01(1 - (S.t - at) / 500);
    const D_ = (PHONE ? 40 : 64) * u;
    const nameH = (PHONE ? 14 : 22) * u;
    const top = view.t + 14 * u;
    const cy = top + D_ / 2;
    const left = view.l + (PHONE ? 42 : 40) * u;
    const W = (PHONE ? 110 : 150) * u;
    g.save();
    g.globalAlpha = a;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = '#060708';
    g.lineWidth = 4 * u;
    g.font = TOURNEY(nameH);
    // You, then him to your right.
    plateFace(g, faces[0], left, top, D_, '#ffc94d', u);
    const mine = left + D_ + (PHONE ? 7 : 12) * u;
    const nameY = cy - (PHONE ? 7 : 11) * u;
    const rowY = cy + (PHONE ? 8 : 12) * u;
    g.strokeText(who, mine, nameY);
    g.fillStyle = '#fff1b8';
    g.fillText(who, mine, nameY);
    // Lives as slanted bars, yours and his alike (Adrian, Dec 15: no hearts); the one just lost flares and goes out.
    const gap = 4 * u;
    const w = (W - gap * 5) / 6;
    const h = (PHONE ? 6 : 8) * u;
    const top6 = rowY - h / 2;
    const mineW = Math.max(g.measureText(who).width, HEARTS * (w + gap));
    const hisAt = mine + mineW + (PHONE ? 16 : 32) * u;
    plateFace(g, faces[1], hisAt, top, D_, '#e8453a', u);
    const his = hisAt + D_ + (PHONE ? 7 : 12) * u;
    g.strokeText('The Boss', his, nameY);
    g.fillStyle = '#ff8a7f';
    g.fillText('The Boss', his, nameY);
    const piece6 = (x, grow, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(x + 3 * u - grow, top6 - grow);
      g.lineTo(x + w + 3 * u + grow, top6 - grow);
      g.lineTo(x + w + grow, top6 + h + grow);
      g.lineTo(x - grow, top6 + h + grow);
      g.closePath();
      g.fill();
    };
    const bars = (x0, n, left, at) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * (w + gap);
        piece6(x, 2, '#060708');
        piece6(x, 0, i < left ? '#e8453a' : '#2a241b');
        const k = i === left ? lost(at) : 0;
        if (k > 0) {
          g.globalAlpha = a * k;
          piece6(x, 2 * (1 - k), '#fff1b8');
          g.globalAlpha = a;
        }
      }
    };
    bars(mine, HEARTS, st.hearts, you.hurtAt);
    bars(his, 6, 6 - st.hits, st.hitAt);
    g.restore();
  }
  // The tip (Dec 15, Adrian: "hold to fire and unhold to back, briefly and clearly"): from the start of a try until you've hit him twice.
  let tipA = 0;
  // Dec 15, later (Adrian: still too big, and a margin under it): the strip (38 tall at k 1) about 45 screen px tall (35 on a phone or tablet), so its 12 px words land on the text floors (14 PC, 11 phone),
  // its foot the screen's bottom margin up (ink.css --mb: 40 PC, 24 phone). u: screen px in view units.
  function tipBox(view) {
    const u = (U() * view.w) / (globalThis.innerWidth || view.w);
    const k = ((PHONE ? 35 : 45) / 38) * u;
    return { u, k, cy: view.t + view.h - (PHONE ? 24 : 40) * u - 21.5 * k };
  }
  // Where the subtitles go while you play (no bars): down near the foot, over the tip while it shows.
  function subView(view) {
    const { u, k } = tipBox(view);
    const cur = view.h * (PHONE ? 0.03 : 0.1) + 14;
    const want = (PHONE ? 24 : 40) * u + tipA * (38 * k + 12 * u);
    return { ...view, t: view.t + Math.max(0, cur - want) * (1 - barsK) };
  }
  function tip(g, view, dt) {
    const want = phase === 'play' && st.hits - st.base < 2 ? 1 : 0;
    tipA = clamp01(tipA + (want ? dt : -dt) / 300);
    if (tipA <= 0) return;
    const { k, cy } = tipBox(view);
    const cx = view.l + view.w / 2;
    g.save();
    g.translate(cx, cy);
    g.scale(k, k);
    g.translate(-cx, -cy);
    prompt(g, view, [['J', 'Hold to fire'], ['', 'Let go to take cover']], tipA, cy);
    g.restore();
  }
  // After three losses: the name of it on top, each step in a full sentence where the subtitles go.
  const WHY = [`Tap${PHONE ? '' : ' J'} and he shoots the moment he sees your head.`, 'Stay down. His shot hits your cover.', `Now he has to reload. Hold${PHONE ? '' : ' J'} and shoot him.`, 'Do it again every time he shoots.'];
  function explain(g, view) {
    const u = U();
    const cx = view.l + view.w / 2;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = '#060708';
    g.font = TOURNEY(30 * u);
    g.lineWidth = 5 * u;
    const ty = view.t + view.h * 0.05 + 4 * u;
    g.strokeText('How to beat the Boss', cx, ty);
    g.fillStyle = '#fff1b8';
    g.fillText('How to beat the Boss', cx, ty);
    const words = WHY[st.hits ? 3 : boss.s === 'reload' && boss.t > 300 ? 2 : boss.s === 'lock' || boss.s === 'reload' ? 1 : 0];
    g.font = `600 ${Math.round((PHONE ? 15 : 19) * u)}px Sora, system-ui, sans-serif`;
    g.lineWidth = 4 * u;
    const y = view.t + view.h - view.h * (PHONE ? 0.03 : 0.1) - 30 * u;
    g.strokeText(words, cx, y);
    g.fillStyle = '#fff1b8';
    g.fillText(words, cx, y);
    g.restore();
  }

  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      // J is yours at the list: it closes it, never skips a line past it.
      S.talkSkip = phase === 'intro' && (read || S.t < T.READ - 400);
      S.skipMax = read ? Infinity : T.READ;
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      const pressed = keys & ~held;
      held = keys;
      // ---- Music (Dec 6, Adrian: the duel gets the chase's epic one; docs/mix.md) ----
      // The Ledge carries in through the mist; Cable Run crossfades in on his red dot and stays for the duel, a touch lower under the talk
      // in cover. Knocked off the landing, it dips and comes back (it used to stop and restart); the last hit fades it under the slow shot.
      if (phase !== 'final') {
        const film = phase === 'intro';
        setSongLevel(phase === 'down' ? 0.35 : phase === 'demo' || (film && S.t >= T.INCOVER) ? 0.8 : 1, phase === 'down' ? 0.25 : 0.7);
        setSong(film && S.t < T.DOT ? 'cablequiet' : 'cablerun', 0, film ? 1.6 : 2.5);
      }
      // ---- Time: slow motion while his round flies at you, the hit-stops ----
      let want = 1;
      if (phase === 'intro') {
        const t0 = S.t;
        if (t0 >= T.GLINT - 120 && t0 < T.REVEAL + 100) want = 0.32;
        if (t0 >= T.FIRE2 - 80 && t0 < T.SNAP + 500) want = 0.35;
      } else if (phase === 'play' && round && round.kind === 'you' && you.r > 0.12) want = D.slow;
      else if (phase === 'demo' && (boss.s === 'lock' || round)) want = demo.preview ? 0.28 : 0.42;
      else if (phase === 'play' && S.t - you.hurtAt < 450) want = 0.4;
      else if (phase === 'final') want = S.t < st.finalAt ? 0.25 : S.t - st.finalAt < 1300 ? 0.3 : 0.75;
      else if (phase === 'down') want = S.t - st.downAt < 420 ? 0.16 : 0.6;
      speed += (want - speed) * Math.min(1, dt / (want < speed ? 60 : 160));
      // The film's two slow motions (the dive, the cable) slow the music too, as the climb's dodge does (Adrian's, climb.js); not the duel's,
      // whose rounds slow the world every few seconds.
      setMusicRate(phase === 'intro' && want < 0.5 ? 0.5 : 1);
      let fdt = dt * speed;
      if (hold > 0) {
        hold -= dt;
        fdt = 0;
      }
      // The list held up until J; the world (snow, breath) goes on meanwhile.
      reading = phase === 'intro' && !read && S.t + fdt >= T.READ;
      if (reading) {
        fdt = Math.max(0, T.READ - S.t);
        if (S.t >= T.READ && pressed & KEY.SHOOT) {
          read = true;
          play('paper');
        }
      }
      if (FIN && phase === 'intro') {
        Object.assign(st, { spot: 2, hits: 6 });
        read = true;
        reading = false;
        phase = 'final';
        S.t = T.PLAY + 2000;
        st.finalAt = S.t - FIN.at;
        quiet = S.t;
      }
      if (FIN?.hold) fdt = 0;
      S.t += fdt;
      S.clock += reading ? dt : fdt;
      const t = S.t;
      S.bits.step(reading ? dt : fdt);
      S.K.decay(dt);
      // ---- The film's sounds ----
      if (phase === 'intro') {
        if (t >= T.PLAY) round = null;
        cue('wind0', 200, () => play('wind'));
        cue('click', T.LOOK + 1300, () => play('boltshut'));
        cue('turn', T.TURN + 100, () => play('cloth'));
        cue('stoop', T.STOOP + 100, () => play('cloth'));
        cue('pick', T.STOOP + 450, () => play('snowstep'));
        cue('open', T.READ - 350, () => play('rustle'));
        cue('fold', T.FOLD - 150, () => play('cloth'));
        cue('dot', T.DOT, () => play('laseron'));
        cue('beat', T.DOT + 400, () => play('heartbeat'));
        cue('glint', T.GLINT, () => (play('glint'), play('slowin')));
        cue('dive', T.DIVE, () => (play('dash'), play('whoosh')));
        cue('pushoff', T.DIVE + 30, () => S.bits.burst('snow', READ_X + 4, -2, 14, { dir: -Math.PI / 2 + 0.5, spread: 1.2, v: 100, g: 360, life: 800, floor: 0, s: 0.7 }));
        cue('hands', T.DIVE + 240, () => S.bits.burst('snow', READ_X - dashRun(240) * SO_K - 4, -2, 10, { dir: -Math.PI / 2, spread: 2, v: 70, g: 320, life: 700, floor: 0, s: 0.6 }));
        cue('fire1', T.FIRE1, () => (play('snipe'), S.K.kick(0.25), flash()));
        cue('wheel', T.FIRE1 + 260, () => {
          play('ricochet');
          play('ping');
          S.bits.burst('spark', rico[0], rico[1], 14, { dir: Math.PI + 0.6, spread: 1.6, v: 220, g: 500, life: 400 });
        });
        cue('rollland', T.DIVE + SO_LAND, () => (play('snowland'), S.bits.burst('snow', DASH_TO + 6, -2, 14, { dir: -Math.PI / 2 - 0.6, spread: 1.4, v: 80, g: 300, life: 800, floor: 0 })));
        cue('reveal', T.REVEAL, () => (play('slowout'), play('gale')));
        cue('bolt1', T.BOLT1, () => play('boltup'));
        cue('bolt1b', T.BOLT1 + 200, () => {
          play('boltback');
          shells.push({ x: BX0 - 8, y: LY - 24, vx: 50, vy: -110, a: 0, va: 16, rest: false });
        });
        cue('bolt1c', T.BOLT1 + 500, () => play('boltshut'));
        cue('run', T.RUN, () => play('scuff'));
        cue('slide', T.SLIDE, () => {
          play('skid');
          S.bits.burst('snow', 540, LY - 2, 24, { dir: -Math.PI / 2 + 0.6, spread: 1.4, v: 120, g: 380, life: 1100, floor: LY, s: 0.9 });
        });
        cue('getup', T.GETUP, () => play('cloth'));
        cue('sprint', T.SPRINT, () => play('step'));
        cue('leap', T.LEAP, () => (play('hop'), play('whoosh')));
        cue('catch', T.CATCH, () => (play('ropetaut'), play('swingwind'), S.K.kick(0.15)));
        cue('aim2', T.AIM2, () => play('laseron'));
        cue('fire2', T.FIRE2, () => (play('snipe'), play('slowin'), flash(), S.K.kick(0.2)));
        cue('snap', T.SNAP, () => {
          play('chainsnap');
          play('twang');
          const g0 = gripAt(A1);
          const cut = [PV[0] + Math.sin(A1) * CUT_R, PV[1] + Math.cos(A1) * CUT_R];
          Object.assign(piece, { on: true, at: T.SNAP, x: (cut[0] + g0[0]) / 2, y: (cut[1] + g0[1]) / 2, vx: 80, vy: -20, a: A1, va: 2.4, len: GRIP_R - CUT_R + 30 });
          S.bits.burst('spark', cut[0], cut[1], 8, { dir: -0.6, spread: 1.6, v: 160, g: 400, life: 300 });
        });
        cue('bolt2', T.FIRE2 + BOLT_AT, () => play('boltup'));
        cue('bolt2b', T.FIRE2 + BOLT_AT + boltMs(D.reload) * 0.35, () => play('boltback'));
        cue('bolt2c', T.FIRE2 + BOLT_AT + boltMs(D.reload) * 0.55, () => play('roundin'));
        cue('bolt2d', T.FIRE2 + BOLT_AT + boltMs(D.reload) * 0.8, () => play('boltshut'));
        cue('land', T.LAND, () => {
          play('heavyland');
          play('snowland');
          S.K.kick(0.3);
          S.bits.burst('snow', LAND_X, LY - 2, 28, { dir: -Math.PI / 2, spread: 2.4, v: 110, g: 340, life: 1100, floor: LY, s: 0.9 });
        });
        cue('tocover', T.TURNIN, () => play('cloth'));
        for (let i = 0; i < 3; i++) cue(`crouchstep${i}`, T.TURNIN + 150 + i * 380, () => play('snowstep'));
        cue('kneel', T.INCOVER - 250, () => play('scuff'));
        if (t >= T.PLAY) {
          startDemo(false);
        }
      }
      // ---- The fight ----
      const holding = phase === 'demo' ? autopilot() : !!(keys & KEY.SHOOT);
      if (live() || phase === 'move') {
        const busy = phase === 'move' || S.t - you.hurtAt < 700;
        if (!holding) you.spent = false;
        const lockedUp = you.spent && S.t - you.firedAt < 220;
        // A tap is a peek: the rise goes on to PEEK_MS on its own.
        if (phase === 'play' && pressed & KEY.SHOOT && !busy && you.armed) you.tap = true;
        if (busy || you.h >= PEEK_MS) you.tap = false;
        const rising = holding || you.tap;
        // Letting go: you stay up D.cancel ms (real time, so the slow motion doesn't buy it back), then drop.
        if (rising || you.h <= 0) you.letGo = null;
        else if (you.letGo === null) you.letGo = now;
        const stayUp = you.letGo !== null && now - you.letGo < D.cancel && !busy;
        if (rising && !you.spent && you.armed && !busy) {
          // With his round already coming you can't get your shot off first: duck or take it.
          you.h = Math.min(round?.kind === 'you' ? RISE_MS - 1 : RISE_MS, you.h + fdt);
        } else if (!lockedUp && !stayUp) you.h = Math.max(0, Math.min(you.h, holding ? RISE_MS : UP_MS) - (phase === 'demo' ? fdt * 2.4 : dt * 8));
        you.r = clamp01(you.h / UP_MS);
        if (live()) think(fdt, t);
        // He's hit and back behind the wreck: yours.
        // Dec 15 (Adrian): the first time, he says his line from behind the wreck (held down there through it), then it's yours, the
        // music on into the chorus.
        if (phase === 'demo' && st.hits && boss.s === 'cover' && boss.t > 250) {
          if (demo.preview) startPlay(true);
          else {
            if (!demo.saidAt) (demo.saidAt = S.t), say(GOT_LINE);
            boss.t = Math.min(boss.t, 260);
            if (S.t - demo.saidAt > readMs(GOT_LINE)) (startPlay(true), cueSong(CHORUS));
          }
        }
        if (phase === 'move' && S.t - st.moveAt > MOVE_MS) phase = 'play';
      }
      const b = phase === 'intro' ? bossFilm(t, S.clock) : bossPlay(t, S.clock);
      const y = phase === 'intro' ? youFilm(t, S.clock) : youPlay(t, S.clock, b);
      // One shot a rise (Nov 22, Adrian: holding J sometimes fired a burst): you have to drop back under the stop before the next. Without
      // it, J let go and pressed again inside the stay-up grace found you still fully up and fired at once, every flicker of the key.
      if (you.h < UP_MS) you.armed = true;
      if (live() && you.h >= RISE_MS && !you.spent && you.armed) {
        you.spent = true;
        you.armed = false;
        fireYou(y, b);
      }
      // His round in the film: at you on the lip, then at the cable over your hand.
      if (phase === 'intro') {
        if (!round && t >= T.FIRE1 && t < T.FIRE1 + 50) {
          // Through where your head was, on into the station.
          const m = muzzleAt(b);
          const l = Math.hypot(HEAD_AT[0] - m[0], HEAD_AT[1] - m[1]) || 1;
          rico = [HEAD_AT[0] + ((HEAD_AT[0] - m[0]) / l) * 50, HEAD_AT[1] + ((HEAD_AT[1] - m[1]) / l) * 50];
          fireBoss(b, rico, 'film');
        }
        if (!round && t >= T.FIRE2 && t < T.FIRE2 + 50) {
          const ga = swingA(T.SNAP);
          fireBoss(b, [PV[0] + Math.sin(ga) * CUT_R, PV[1] + Math.cos(ga) * CUT_R], 'film');
          round.at = T.SNAP - round.len / round.v;
        }
      }
      if (round) {
        const [, , done] = roundAt(round, t);
        if (done) {
          if (round.kind === 'film') round = null;
          else arrive();
        }
      }
      if (phase === 'final' && b) {
        cue(`last${st.finalAt}`, st.finalAt, () => {
          const c = chestB(b);
          play('hitbig');
          play('bodyfall');
          S.K.kick(0.45);
          flash();
          S.bits.burst('chip', c[0] - 2, c[1], 16, { dir: Math.PI + 0.3, spread: 1, v: 130, g: 520, life: 900, floor: LY, s: 0.5, c: '#8e1a16' });
          // Thrown so it settles at LD.RIFLE: the first arc (~0.78 s) and its one bounce (half speed, ~0.22 s) cover ~0.89 vx.
          Object.assign(loose, { on: true, rest: false, x: b.x + 6, y: LY - 30, vx: (LD.RIFLE - b.x - 6) / 0.89, vy: -260, a: -0.6, va: 9 });
        });
      }
      // Handed over only after this frame is drawn (Nov 22, Adrian: a blink before the raid): finishing here, the canvas was still the
      // black S.begin fills, and that black was the picture client.js dissolved from (keepFrame).
      const ending = phase === 'final' && S.t - st.finalAt > FINAL_MS;
      if (phase === 'down') cue(`stay${st.downAt}`, st.downAt + 700, () => (say(HURT_LINE), play('bodyfall')));
      if (phase === 'down' && S.t - st.downAt > DOWN_MS) {
        losses++;
        if (losses % LESSON_EVERY) startPlay(false);
        else startDemo(true);
      }
      // ---- Bits: embers and smoke off the brazier, cases, breath, prints ----
      ember -= fdt;
      if (ember <= 0) {
        ember = 90 + Math.random() * 120;
        S.bits.add({ k: 'spark', x: LD.BRAZIER + (Math.random() - 0.5) * 8, y: LY - 30, vx: (Math.random() - 0.3) * 20, vy: -40 - Math.random() * 50, g: -20, drag: 0.6, life: 1100 + Math.random() * 900, s: 0.3 + Math.random() * 0.25, a: -Math.PI / 2 });
      }
      smoke -= fdt;
      if (smoke <= 0) {
        smoke = 380;
        S.bits.add({ k: 'puff', x: LD.BRAZIER + (Math.random() - 0.5) * 4, y: LY - 40, vx: 6 + Math.random() * 8, vy: -14, g: -6, drag: 0.2, life: 3200, s: 0.9 + Math.random() * 0.5, c: '#2e2a2e' });
      }
      for (const c of shells) {
        if (c.rest) continue;
        c.vy += 700 * (fdt / 1000);
        c.x += (c.vx * fdt) / 1000;
        c.y += (c.vy * fdt) / 1000;
        c.a += (c.va * fdt) / 1000;
        if (c.y > landTop(c.x) - 0.5) {
          c.y = landTop(c.x) - 0.5;
          if (Math.abs(c.vy) > 60) play('casing');
          c.vy *= -0.3;
          c.vx *= 0.4;
          c.va *= 0.4;
          if (Math.abs(c.vy) < 20) c.rest = true;
        }
      }
      if (shells.length > 12) shells.shift();
      if (loose.on && !loose.rest) {
        loose.vy += 760 * (fdt / 1000);
        loose.x += (loose.vx * fdt) / 1000;
        loose.y += (loose.vy * fdt) / 1000;
        loose.a += (loose.va * fdt) / 1000;
        if (loose.y > landTop(loose.x) - 2) {
          loose.y = landTop(loose.x) - 2;
          if (Math.abs(loose.vy) > 70) (play('clank'), S.bits.burst('snow', loose.x, LY - 2, 8, { dir: -Math.PI / 2, spread: 2, v: 60, g: 300, life: 700, floor: LY }));
          loose.vy *= -0.25;
          loose.vx *= 0.5;
          loose.va *= 0.4;
          if (Math.abs(loose.vy) < 30) Object.assign(loose, { rest: true, a: 0.05, x: LD.RIFLE, y: landTop(LD.RIFLE) - 2 });
        }
      }
      const onLand = (o) => o && o.y > 100;
      if (b && !b.rot && onLand({ y: LY })) {
        if (lastB === null || Math.abs(b.x - lastB) > 16) {
          if (lastB !== null && (b.run || b.slide)) {
            prints.push({ x: b.x, d: prints.length % 2 });
            play('snowstep');
          }
          lastB = b.x;
        }
      }
      if (prints.length > 40) prints.shift();
      breathB -= fdt;
      if (b && breathB <= 0) {
        breathB = b.run ? 420 : 1300;
        const mouth = [b.x + b.f * 9, LY + (b.P?.hy ?? -16) - 27];
        if (!b.rot) breaths.push({ x: mouth[0], y: mouth[1], vx: b.f * 14, vy: -8, t: 0, life: 1500, r: 3.4 });
      }
      breathY -= fdt;
      if (y && breathY <= 0) {
        breathY = 1500;
        if (!y.rot) breaths.push({ x: y.x + y.f * 8, y: y.y + (y.P?.hy ?? -16) - 26, vx: y.f * 10, vy: -6, t: 0, life: 1600, r: 2.6 });
      }
      for (let i = breaths.length - 1; i >= 0; i--) {
        const p = breaths[i];
        p.t += fdt;
        p.x += (p.vx * fdt) / 1000;
        p.y += (p.vy * fdt) / 1000;
        if (p.t > p.life) breaths.splice(i, 1);
      }
      // ---- Camera ----
      const [target, tau, hand] = shot(t, b, y);
      const cam = S.cam(target, tau, dt);
      S.K.camera(g, cam, S.clock, hand);
      // ---- The far layer, the ledge and the station, the landing ----
      g.save();
      drawCableFar(g, S.K.B, cam, S.K.px, S.clock);
      g.restore();
      S.K.camera(g, cam, S.clock, hand);
      const wind = 0.35 + 0.25 * Math.sin(S.clock / 4000);
      const seen = S.K.seen(cam);
      if (seen.t < 60) drawCableWorld(g, S.K.px);
      // Nov 22 (Adrian: from the platform it gave away that there's ground below): nothing of the landing until his round shows it.
      const below = !(phase === 'intro' && t < T.REVEAL);
      if (below) drawLandingWorld(g, S.K.px);
      if (seen.t < 60) drawCableLive(g, S.clock, { door: 0, lever: 0.45, cardIn: true, ropes: [0, 0.08 * Math.sin(S.clock / 1500 + 2)], taut: 0, hide: [true, false], phone: Math.sin(S.clock / 900) * 0.3 });
      drawRope(g, t, S.clock);
      if (below) drawLandingLive(g, S.clock, { wind });
      for (const p of prints) {
        const py = landTop(p.x) + 1.4 + p.d;
        oval(g, 'rgba(70,64,92,.5)', p.x, py, 3, 0.9);
        oval(g, 'rgba(255,236,224,.3)', p.x + 0.4, py - 0.8, 2.4, 0.45);
      }
      for (const c of shells) {
        g.save();
        g.translate(c.x, c.y);
        g.rotate(c.a);
        g.fillStyle = '#b8892e';
        g.fillRect(-1.6, -0.6, 3.2, 1.2);
        g.fillStyle = 'rgba(255,240,190,.8)';
        g.fillRect(-1.6, -0.6, 3.2, 0.4);
        g.restore();
      }
      // ---- Him and you, each lit on a layer of his own: the ledge's light up there, the landing's down here ----
      const R = Math.max(1.6, Math.min(PHONE ? 2.6 : 4, S.K.B.a * cam.z));
      const lightFor = (yy) => (yy < 100 ? lightOver : landingOver);
      if (b) {
        prepFig(figB, [b.x - 75, LY - 100, 150, 110], R, (h) => {
          if (b.rot) {
            h.translate(b.x, LY - 4);
            h.rotate(b.rot * b.f);
            h.translate(-b.x, -(LY - 4));
          }
          bossStood(h, b.x, LY, b.f, { t: S.clock, pose: b.P, reach: b.reach, gun: b.gun ? SNIPER_GUN : null, aim: b.gun ? b.aim : null, run: b.run });
          drawWounds(h, b.x, LY, b.f, b.P);
        }, landingOver);
      }
      const drawYou = (h, o) => (o.game ? youGame(h, o.game, o.before, t) : hero(h, o.x, o.y, { f: o.f, P: o.P, aim: o.aim, reach: o.reach, face: o.P.face, look: 0, st: KIT, rot: o.rot, pivot: o.pivot ?? -18 }, S.clock));
      if (y) prepFig(figY, [y.x - 70, y.y - 112, 140, 128], R, (h) => drawYou(h, y), lightFor(y.y));
      // Shadows on the snow from the brazier, the bulbs and your lantern.
      if (!PHONE) {
        if (b) {
          shadowOn(g, figB, b.x, LD.BRAZIER, 0.5);
          shadowOn(g, figB, b.x, 562, 0.2);
        }
        if (y && y.y > 100 && !y.rot) shadowOn(g, figY, y.x, LD.LAMP[0], 0.45);
      }
      if (b) landShade(g, b.x, 18);
      if (y && y.y > 100) landShade(g, y.x, 15, Math.max(0, landTop(y.x) - y.y));
      else if (y && y.x < CH.EDGE) footShade(g, y.x, 15, -y.y);
      // The covers, then them beside them (side on: the cover is between, never over his rifle or your arms).
      if (below) drawLandingCovers(g, S.K.px, pocks);
      // The rifle loose in front of the covers, as raid.js draws it.
      if (loose.on) {
        g.save();
        g.translate(loose.x, loose.y);
        g.rotate(loose.a);
        g.scale(RIFLE_K, RIFLE_K);
        g.translate(-20, 0);
        drawGun(g, SNIPER_GUN, 0, 0);
        g.restore();
      }
      if (b) putFig(g, figB);
      putFig(g, figY);
      // The list: in the snow where it fell, then in your hand until it's in your coat.
      if (phase === 'intro') {
        const lh = listHand(t);
        if (t < T.STOOP + 450) foldedList(g, LIST_AT, snowTop(LIST_AT) - 1.2);
        else if (lh && y) foldedList(g, y.x + y.f * lh[0], y.y + lh[1], t < T.READ ? 0.4 * (1 - span(t, T.STOOP + 450, T.READ)) : 0);
      }
      // ---- The lamps over it all, untouched ----
      if (seen.t < 60) drawCableLamps(g, S.clock, { door: 0, gust: wind * 0.5 });
      if (below) drawLandingLamps(g, S.clock, { wind });
      // His laser: from the muzzle to its dot; the glint on his scope before he fires.
      const lockedAt = phase === 'intro' ? [[T.DOT, T.FIRE1, [y.x + (y.f < 0 ? 6 : -6), mix(-18, HEAD_AT[1], ease(span(t, T.DOT, T.GLINT)))]], [T.AIM2, T.FIRE2, null]] : [];
      let laser = null;
      for (const [a0, a1, at] of lockedAt) if (t > a0 && t < a1) laser = at ?? [PV[0] + Math.sin(swingA(t)) * CUT_R, PV[1] + Math.cos(swingA(t)) * CUT_R];
      let onHead = false;
      if (live() && b && (boss.s === 'aim' || boss.s === 'lock') && boss.aim) {
        laser = boss.aim;
        onHead = boss.s === 'aim';
      }
      if (laser && b?.gun) {
        const m = muzzleAt(b);
        // Dec 12 (Adrian): straight out of his barrel; the dot only where it meets what he's on.
        const [ex, ey, hit] = laserRay(m, [Math.cos(b.aim) * Math.sign(b.f || 1), Math.sin(b.aim)], onHead ? (you.r > 0.15 ? [[...headAt(), 6]] : []) : [[laser[0], laser[1], 12]]);
        line(g, 'rgba(255,60,50,.42)', 0.55, [m, [ex, ey]]);
        if (hit) {
          light(g, '255,70,60', ex, ey, 4, 0.9);
          oval(g, 'rgba(255,130,120,1)', ex, ey, 0.9, 0.9);
        }
      }
      // Dec 15 (Adrian: the glint only when he's ready to shoot): a steady glint while his round's chambered and he waits on you (aim),
      // flaring on the lock; none while he reloads, rises or ducks.
      const READY = 0.45;
      const glintK = phase === 'intro' ? Math.max(bump(span(t, T.GLINT - 60, T.FIRE1)), bump(span(t, T.FIRE2 - 300, T.FIRE2))) : boss.s === 'aim' ? READY * ease(span(boss.t, 0, 150)) * (0.85 + 0.15 * Math.sin(now / 160)) : boss.s === 'lock' ? Math.max(READY, bump(span(boss.t, 0, boss.tell))) : 0;
      if (glintK > 0 && b?.gun) {
        const [sx, sy] = scopeAt(b);
        light(g, '255,250,230', sx, sy, 10 * glintK, 0.9 * glintK);
        line(g, `rgba(255,250,235,${glintK})`, 0.5, [[sx - 7 * glintK, sy], [sx + 7 * glintK, sy]]);
        line(g, `rgba(255,250,235,${glintK})`, 0.5, [[sx, sy - 5 * glintK], [sx, sy + 5 * glintK]]);
      }
      // His round: a hot streak with a long faint wake; the flash where it left.
      if (round) {
        const [px, py] = roundAt(round, t);
        const back = (k) => [px - round.d[0] * k, py - round.d[1] * k];
        line(g, 'rgba(255,236,200,.16)', 1.6, [back(Math.min(170, (t - round.at) * round.v)), [px, py]]);
        line(g, 'rgba(255,244,220,.95)', 1, [back(Math.min(38, (t - round.at) * round.v)), [px, py]]);
        light(g, '255,220,160', px, py, 7, 0.7);
      }
      if (t - boss.firedAt < 90 && b?.gun) {
        const m = muzzleAt(b);
        light(g, '255,230,170', m[0], m[1], 36, 1);
      }
      // Your round.
      if (mine && t - mine.at < (mine.dur ?? 60) + 30) {
        const k = span(t, mine.at, mine.at + (mine.dur ?? 60));
        line(g, 'rgba(255,240,200,.9)', 0.8, [lerpP(mine.from, mine.to, Math.max(0, k - 0.4)), lerpP(mine.from, mine.to, k)]);
      }
      if (y && t - you.firedAt < 90) {
        const m = muzzleOf(y.x, y.y, -1, y.aim, y.reach, 17);
        light(g, '255,230,170', m[0], m[1], 26, 1);
      }
      S.bits.draw(g);
      for (const p of breaths) {
        const u = p.t / p.life;
        glow(g, '230,222,226', p.x, p.y, p.r * (0.7 + u * 2.6), 0.24 * Math.min(1, u * 5) * (1 - u), p.r * (0.5 + u * 1.9));
      }
      // ---- Air: the sun's rays, the mist (parting at the reveal), snow, the near ground ----
      const part = phase === 'intro' ? ease(span(t, T.REVEAL - 200, T.UP)) : 1;
      if (below) drawLandingRays(g, S.clock, part);
      drawLandingMist(g, S.clock, seen.l, seen.r, part);
      snowfall(g, S.K, S.clock, 0.5 + wind);
      S.K.camera(g, cam, S.clock, hand);
      drawCableFront(g, cam.x, cam.y, 1 - span(cam.y, -36, 6));
      if (below) drawLandingFront(g, cam.x, cam.y, span(cam.y, 90, 150));
      // ---- The finish ----
      if (phase === 'down') fade = clamp01((S.t - st.downAt - 2000) / 1300);
      // The sixth: no black; raid.js opens on this last frame (its STANDOFF_END).
      else if (phase === 'final') fade = 0;
      else fade = Math.max(0, fade - dt / 700);
      const black = fade;
      const fl = 0.28 * (1 - clamp01((now - flashAt) / 200));
      const grey = phase === 'down' ? 0.35 * span(S.t - st.downAt, 0, 900) : 0;
      // Dec 15 (Adrian: no black margins in the fight): the bars ease off once you play, back on for the film after it.
      barsK += ((phase === 'intro' || phase === 'final' ? 1 : 0) - barsK) * Math.min(1, dt / 250);
      S.K.post(g, view, { black, bars: barsK, vig: 1, grain: 0.06, tint: grey > 0 ? `rgba(30,26,34,${grey.toFixed(3)})` : 'rgba(70,34,26,.07)', flash: fl, flashRgb });
      // While he's on you and you're up: the edges go red.
      const onYou = phase === 'play' && ((boss.s === 'lock' && boss.lockOn === 'you') || round?.kind === 'you') && you.r > 0.1;
      danger(g, view, onYou ? 0.22 + 0.1 * Math.sin(now / 90) : 0);
      // The list on screen (scene.js's paper, nobody struck yet), until J.
      if (phase === 'intro') {
        const la = Math.min(ease(span(t, T.READ - 350, T.READ)), 1 - span(t, T.READ, T.READ + 300));
        if (la > 0) drawPaper(g, view, la);
        if (reading && S.t >= T.READ) prompt(g, view, [['J', 'Close']]);
      }
      const sv = subView(view);
      S.subs(g, sv, subs);
      for (const s of barks) if (S.t >= s.at && S.t < s.at + s.dur) subtitle(g, sv, s.who, s.text, S.t - s.at, s.dur);
      const hudA = phase === 'intro' || phase === 'demo' ? 0 : phase === 'final' ? 1 - clamp01((S.t - st.finalAt) / 1200) : 1;
      hud(g, view, hudA);
      tip(g, view, dt);
      if (phase === 'demo' && demo.preview) explain(g, view);
      if (phase === 'play' && st.yours && S.t - st.inAt < 1900) titleCard(g, view, (S.t - st.inAt) / 1900, 'FIRE AFTER THE BOSS', 'Your turn');
      if (ending) S.finish();
      return 'play';
    },
    // A skip lands on the fight (the part you play). In the fight only the dev name can skip; it ends the scene.
    skip() {
      if (phase === 'demo') return startPlay(true);
      if (phase !== 'intro') return S.finish();
      // Not past the list (Adrian, Nov 22: it matters): a first skip stops at it.
      if (!read) {
        S.t = Math.max(S.t, T.READ - 400);
        quiet = S.t;
        return;
      }
      S.t = T.PLAY;
      quiet = S.t;
      Object.assign(piece, { on: false });
      startPlay(true);
    },
    // The list is yours to close (no Skip over it).
    playing: () => (phase !== 'intro' && phase !== 'demo') || reading,
    pad: () => false,
    holdShoot: () => phase === 'play' || reading,
    // For the stub test: where he is in his round.
    peek: () => ({ s: boss.s, round: !!round, phase, hearts: st.hearts, hits: st.hits, spent: you.spent, preview: phase === 'demo' && demo.preview }),
    close() {},
  };
}
// A body's shape laid on the landing's snow away from a light at lx, its reach falling off with distance (lastcall.js `groundShadow`).
function shadowOn(g, F, x, lx, a) {
  const d = x - lx;
  const fall = 1 - Math.min(1, Math.abs(d) / 260);
  if (fall <= 0 || a <= 0) return;
  const k = Math.sign(d || 1) * Math.min(2.6, 0.35 + Math.abs(d) / 70);
  const y0 = landTop(x);
  g.save();
  g.globalAlpha = a * fall;
  g.translate(x, y0 - 1);
  g.transform(1, 0, -k, 0.2, 0, 0);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0] - x, F.box[1] - y0, F.box[2], F.box[3]);
  g.restore();
}
