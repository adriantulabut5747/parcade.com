// Area 3's end, "Last Call" (Adrian, Nov 17; docs/hotel.md, its section). The Boss's speakeasy past the winery's wall (art speakeasy.js).
// Adrian's: the speakeasy; his layout; the Illusionist (Number 3) taking the crown and killing every man in the room before you come
// through; the wall blowing in on a Boss who has no idea who you are; the short bridge the two men from upstairs fall off; "Who are you?" /
// "Parker's brother."; the fight; the chase down a winery corridor dodging what he throws; the ledge, him held over the drop, his denial
// and the list (20 to 11) pressed on you; the chair turning on the Illusionist; (Nov 29: Parker was never one of them; the old "We did." / turned-rat beat is gone); the
// rifle hidden behind the gin. Subtitles, never bubbles. Mine, unconfirmed: every shot, timing, pose, number and the exact words but his.
//
//  BEHIND THE WALL (createBehind, cut to from the winery's cellar once the charges are on; ~60 s, fourth pass Nov 17, Adrian's script):
//   close on the Illusionist's face in the dark, his eye's glint; the camera moves to the Boss in his chair on the right, his three men
//   by him; the talk; two fingers for "Fire."; every round stopped in a wall of cards, the rounds raining out of it, the empty click; the
//   cards cut the three down in slow motion; he walks the table over the dinner; the crown handed over and floated across; a card on the
//   Boss's hat; gone in cards; a breath, then straight into the boom (no beeps, no cut back to you).
//  THROUGH THE WALL (createThrough, from Behind the Wall's last frame; ~25 s): the wall blows in on him in his chair in slow motion; he's up and
//   turned, lost; you out of the smoke, across the bridge, pistol up; "Who are you?"; two of his men through the door onto the bridge,
//   two shots, both into the cistern; "Parker's brother."; his face goes cold; the drum gun from under the table; the card. The fight.
//  HE RUNS (createRunOut, ~12-15 s, after the fight; Dec 12-13, Adrian's "B", replacing The Turning Shelf): the knockout hit's flight on
//   in slow motion onto the lip, the windmill, a knee; your pistol on him, "That's all you had?"; the power dies as you fire (Parker); in the
//   black he limps for his door; Area 4's tunnel lit behind it, a look back, gone behind the jamb; you run for it.
//  THE CHASE (chase.js createChase, played, ~40 s, fourth pass Nov 18): ten rooms of his basement; he uses what's in each to get in
//   your way; J shoots and he's too quick. Lose him and it starts again at the last doorway. His door at the end, out onto the snow.
//  THE CABLE HOUSE (createLedge, second pass Nov 18, sunrise): out of the basement along the ledge (cablehouse.js) to the cable house; he
//   digs Parker's rifle out of the third of three crates, works the bolt, the laser; you dodge his two rounds (dash, then jump twice) and
//   shoot him out of the air, each in a freeze that waits on your key; the rifle falls; you walk to him; the talk; the push (placeholder).
//  THE CHAIR was cut (Nov 18, Adrian): the rifle is yours on the lower landing now (raid.js).
import { audioReady, play, playAt, setSong, setSongLevel } from './audio.js';
import { KEY, DID, PISTOL, SNIPER, SNIPER_GUN, MAFIA, MAPS, STEPS_PER_SEC, movePlayer, usePlatforms } from './sim.js';
import { O, STATES, STRIDE, stand, airPose, rot, walkPose } from './sniper.js';
import { hero, gunArt } from './climb.js';
import { drawGun, MAFIA_RED } from './heroes.js';
import { mafiaBody, bossBody, bossStandBody, seatedPose, bossHat, HAT_C, bossHeadAt, vicBody } from './boss.js';
import { euanBody } from './euan.js';
import { SP, bakeSpeakeasy, drawSpeakLive, drawWingChair, doorLeaf, setDoorInside } from './speakeasy.js';
import { bakeBasement, LAMPS } from './basement.js';
import { CH, snowTop, lampAt, footShade, drawCableFar, drawCableWorld, drawCableLive, drawCableLamps, lightOver, drawCableMist, drawCableFront } from './cablehouse.js';
import { createChase, warmChase } from './chase.js';
import { warmPaper } from './scene.js';
import { ffRate, takeSkip, laserRay } from './paint.js';
import { drawGrade } from './filmfx.js';
export { createChase };
import { DW, DH, PHONE, TAU, canvas, clamp01, bump, ease, easeIn, easeIO, easeOut, filmKit, gameYou, gameBody, dashRun, DASH_MS, DASH_RUN, glow, ink, light, line, makeBits, mix, oval, prompt, readMs, seeded, span, subtitle, titleCard, vgrad, hgrad, INK } from './film.js';

const F = SP.F;
const ST = (name, i = 0) => STATES[name][1](i);
const MEN_LOOK = { color: '#c8423a', warm: false };
const EUAN_LOOK = { color: '#8a1c1c', warm: false };
const BOSS_LOOK = { color: '#c8423a', warm: false };
const KIT = { pistol: true, pouch: 0, det: false, launcherIn: false, bag: 0.25 };
const drum = (h) => gunArt(h, 'drum');

// ---------- Shared ----------
// Two poses mixed (u 0-1): the hips, lean, feet and arms.
function mixPose(A, B, u) {
  const m = (a, b) => a + (b - a) * u;
  return {
    ...(u < 0.5 ? A : B),
    hx: m(A.hx, B.hx),
    hy: m(A.hy, B.hy),
    lean: m(A.lean, B.lean),
    feet: A.feet.map((f, i) => ({ x: m(f.x, B.feet[i].x), y: m(f.y, B.feet[i].y), ang: m(f.ang, B.feet[i].ang), st: u < 0.5 ? f.st : B.feet[i].st })),
    arms: A.arms.map((a, i) => [m(a[0], B.arms[i][0]), m(a[1], B.arms[i][1])]),
    pist: (A.pist ?? B.pist).map((v, i) => m(v, (B.pist ?? A.pist)[i])),
  };
}
// A gun held out along aim (radians, up negative), body units facing right: k 0 at the hip (sniper.js GRIP), 1 at arm's length from the
// near shoulder (14, inside the arm). two 0-1: the far hand onto it, fore along the barrel (the drum gun's foregrip); far: the far hand
// somewhere else. Returns sniperBody's reach [far, near]; the gun is drawn in the near hand.
const HIP = [7.4, -16.6];
const HANG = [-1.5, -15];
function aimReach(a, k = 1, two = 0, fore = 1, far = null) {
  // A level gun is never at the hip (Adrian, Dec 14): there the low end is the fight's hold, turned at the shoulder with the aim, which is
  // the hip again for a gun pointed at the floor. Only one pointed well up is still held in close.
  const lvl = clamp01((a + 0.95) / 0.5);
  const low = lerpP(HIP, [1.75 + Math.cos(a) * 13.4 - Math.sin(a) * 2, -28.5 + Math.sin(a) * 13.4 + Math.cos(a) * 2], lvl);
  const near = [mix(low[0], 1.75 + Math.cos(a) * 14, k), mix(low[1], -28.5 + Math.sin(a) * 14, k)];
  const cup = [near[0] + Math.cos(a) * fore - 1, near[1] + Math.sin(a) * fore + 1.8];
  return [far ?? [mix(HANG[0], cup[0], two), mix(HANG[1], cup[1], two)], near];
}
// Where that gun's round leaves, in the world: x0, y0 the feet, f the facing, R aimReach's, len the barrel past the hand.
const muzzleOf = (x0, y0, f, a, R, len = 10) => [x0 + f * (R[1][0] + Math.cos(a) * len), y0 + R[1][1] + Math.sin(a) * len - 1.5];
// The middle of the Boss's head for any pose of his (boss.js bossHeadAt is the seated one), and the card stood on it: [x, y, turn], body
// units facing right.
function headSpot(P) {
  const sh = rot(0, -O.torso, P.lean);
  const hd = rot(1, -(O.headRy - 1.5), P.lean * 0.5);
  return [P.hx + sh[0] + hd[0], P.hy + sh[1] + hd[1]];
}
function cardSpot(P) {
  const [x, y] = headSpot(P);
  const a = P.lean * 0.25 + (P.tilt || 0);
  const top = rot(0.6, -O.headRy - 3.4, a);
  return [x + top[0], y + top[1], a];
}
// The camera eases to each shot: tau small is a whip on the beat, large a slow move (never an instant cut, CLAUDE.md).
// c0: where it starts (a film carrying on from the last one's camera, carryCamera); else on its first target.
function follower(c0 = null) {
  let c = c0 && { roll: 0, ...c0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const k = tau <= 0 ? 1 : 1 - Math.exp(-dt / tau);
    for (const key of ['x', 'y', 'z', 'roll']) c[key] += ((target[key] ?? 0) - c[key]) * k;
    return { ...c };
  };
}
// A timeline you write in order: `beat` at a time, `after` some ms past the last, `say` a line (its full reading time, readMs).
function timeline() {
  const T = {};
  const subs = [];
  let t = 0;
  return {
    T,
    subs,
    beat(k, v) {
      if (k in T) throw new Error(`lastcall.js: ${k} is taken`);
      T[k] = t = v;
      return v;
    },
    after(k, d) {
      return this.beat(k, t + d);
    },
    say(k, who, text, gap = 450, hold = 0) {
      const at = this.beat(k, t + gap);
      const dur = readMs(text) + hold;
      subs.push({ who, text, at, dur });
      t = at + dur;
      return at;
    },
    get end() {
      return t;
    },
  };
}
// Dec 6 (Adrian: the ledge cut into the landing): the ledge's camera as it ends; the standoff's starts there (carryCamera) instead of
// on a framing of its own, so the dissolve between them is one picture.
let filmCam = null;
export function carryCamera(S) {
  if (filmCam) S.cam = follower(filmCam);
  filmCam = null;
}
// The usual film loop: waits for sound (unless it's cut to from inside another film: `wait` false), keeps the clocks, fires each sound once.
// keepSong (Dec 6): the film carries in the music already playing (the ledge after the chase, the standoff after the ledge) instead of
// starting in silence; it sets its own songs with fades (docs/mix.md).
function base(onDone, wait = true, keepSong = false) {
  const S = { K: filmKit(), bits: makeBits(800), t: 0, clock: 0, last: null, started: false, done: false, fired: new Set(), cam: follower() };
  // S.quiet: a dev start's moment; one-shots more than 600 ms before it are marked fired without running (no pile of old bursts).
  S.once = (k, at, fn) => S.t >= at && !S.fired.has(k) && (S.fired.add(k), S.quiet != null && at < S.quiet - 600 ? 0 : fn());
  S.finish = () => {
    if (S.done) return;
    S.done = true;
    onDone();
  };
  S.begin = (g, view, q, keys, now) => {
    const dt = S.last === null ? 16 : Math.min(60 * ffRate(), now - S.last);
    S.last = now;
    S.K.setup(g, view, q);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#000';
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    if (!S.started) {
      if (wait && !audioReady() && !keys) return -1;
      S.started = true;
      if (!keepSong) setSong('none');
      setSongLevel(1);
    }
    // J skips the line on screen (Adrian, Nov 20), not the film; a film sets S.talkSkip false while J is yours to play with.
    // Nov 23 (Adrian): the first J finishes its typing, the next ends it and the film fast-forwards to the next line (paint.js takeSkip).
    const jNow = !!(keys & KEY.SHOOT);
    if (jNow && !S.jHeld && S.talkSkip !== false) {
      const left = takeSkip();
      if (left > 0) {
        // Never past a point the film waits at (S.skipMax: the cable house's freezes).
        const to = Math.max(S.t, Math.min(S.t + left, S.skipMax ?? Infinity));
        S.clock += to - S.t;
        S.t = to;
      }
    }
    S.jHeld = jNow;
    return dt;
  };
  S.subs = (g, view, subs, t = S.t) => {
    for (const s of subs) if (t >= s.at && t < s.at + s.dur) subtitle(g, view, s.who, s.text, t - s.at, s.dur);
  };
  return S;
}

// The room, baked at the film's sharpness. whole: the left wall not blown yet.
const PIC = [-320, -90, 1600, 780];
const pics = new Map();
function speakPic(px, whole, bare = false) {
  const k = Math.min(px, 2.4);
  const key = `${+whole}|${+bare}`;
  let p = pics.get(key);
  if (p?.k >= k) return p;
  const c = canvas(PIC[2] * k, PIC[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-PIC[0], -PIC[1]);
  bakeSpeakeasy(g, null, seeded(4217 + 16 * 991), PIC[0], PIC[1], PIC[2], PIC[3], { whole, bare });
  p = { c, k };
  pics.set(key, p);
  if (pics.size > 2) pics.delete(pics.keys().next().value);
  return p;
}
function drawRoom(g, K, now, o = {}) {
  g.drawImage(speakPic(K.px, !!o.whole, !!o.bare).c, PIC[0], PIC[1], PIC[2], PIC[3]);
  drawSpeakLive(g, now, o);
}

// His three men by the Boss's chair (Adrian, Nov 17, third pass: three, not eight). fall: 1 on his back away from the cards, -1 forward on
// his face; bx: where he lay (Nov 17: they are flung down the drain now, FLING). The fight and later films draw their guns (drawBodies).
const EU_X = 446;
const MEN = [
  // Dec 6, second pass: 0 a step left, clear of the case on the table behind him.
  { x: 556, y: F, id: 0, gun: 'p', fall: -1, bx: 554 },
  // Dec 6: 1 and 2 a step further right, clear of the case behind the chair.
  { x: 688, y: F, id: 1, gun: 'd', shades: true, fall: 1, bx: 692 },
  { x: 730, y: F, id: 2, gun: 'p', fall: 1, bx: 738 },
];
// Where the Illusionist's head is, for every gun to point at.
const EUAN_AT = [EU_X, F - 44];
function manBody(g, m, o) {
  const f = o.f ?? (m.x < EUAN_AT[0] ? 1 : -1);
  g.save();
  g.translate(m.x + (o.dx ?? 0), m.y + (o.dy ?? 0));
  if (o.rot) {
    g.translate(0, -18);
    g.rotate(o.rot * f);
    g.translate(0, 18);
  }
  g.scale(f, 1);
  const gun = m.gun === 'd' ? 'drum' : PISTOL;
  mafiaBody(g, { id: m.id, t: o.t, pose: o.pose, walkD: o.walkD, run: o.run, aim: o.aim ?? null, fedora: true, shades: !!m.shades, hair: m.id % 3 }, 0, 0, false, MEN_LOOK, o.reach ?? null, o.noGun ? null : gun, m.gun === 'd' ? drum : drawGun);
  g.restore();
}
// A black card stood up in the floor, gold-edged, a little crooked.
function cardInFloor(g, x, y, a = 0.12, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  ink(g, '#0d0d10', () => g.rect(-3.6, -11, 7.2, 10.4), 0.6);
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.5;
  g.strokeRect(-2.9, -10.3, 5.8, 9);
  g.fillStyle = '#c9a24a';
  g.beginPath();
  g.moveTo(0, -8);
  g.lineTo(1.4, -5.6);
  g.lineTo(0, -3.2);
  g.lineTo(-1.4, -5.6);
  g.closePath();
  g.fill();
  g.restore();
}
// Nov 17 (Adrian: the cards don't kill them, they throw them): each man flung off his feet to the right, tumbling backwards over the floor
// and down the drain (SP.gap2). to: over the drain; H: how high; D: ms to the floor's height; spin: turns before then. Mine.
const FLING = [
  { to: 820, H: 30, D: 760, spin: 0.85 },
  { to: 840, H: 40, D: 680, spin: 0.75 },
  { to: 860, H: 24, D: 600, spin: 0.95 },
];
// s: ms since the cards hit him.
function flung(g, m, i, s, t) {
  const f = FLING[i];
  let x;
  let y;
  let a;
  if (s < f.D) {
    const u = s / f.D;
    x = mix(m.x, f.to, 1 - (1 - u) ** 1.5);
    y = F - 18 - 4 * f.H * u * (1 - u);
    a = f.spin * TAU * easeOut(u);
  } else {
    const d = s - f.D;
    x = f.to + d * 0.05;
    y = F - 18 + ((4 * f.H) / f.D) * d + 0.0009 * d * d;
    a = f.spin * TAU + d * 0.004;
  }
  const fade = 1 - clamp01((y - F - 10) / 110);
  if (fade <= 0) return;
  g.save();
  // Above the floor anywhere; under it only down the drain's opening.
  g.beginPath();
  g.rect(-1e4, -1e4, 2e4, 1e4 + F);
  g.rect(SP.gap2[0] + 1, F, SP.gap2[1] - SP.gap2[0] - 2, 600);
  g.clip();
  g.globalAlpha = fade;
  g.translate(x, y);
  g.rotate(a);
  g.translate(0, 18);
  g.scale(-1, 1);
  const P = s < 140 ? { ...ST('hit', Math.min(5, Math.floor(s / 28))), face: 'shut' } : { ...ST('tumble'), face: 'shut' };
  mafiaBody(g, { id: m.id, t, pose: P, fedora: true, shades: !!m.shades, hair: m.id % 3 }, 0, 0, false, MEN_LOOK, null, null, null);
  g.restore();
}
// Where each man's gun lands, where he stood: a little back on the floor's top.
const gunSpot = (m) => [m.x - 9, F - 2.4];
// A gun lying on the floor at (x, y). Dec 12 (Adrian: the gun on the floor floated): flat on its side on the floor's top, seen from
// above at the room's angle (squashed), on a contact shadow; it was tipped up on its grip and muzzle (Nov 17). spin turns it about that
// point while it falls; lie 0-1 from the old upright fall to flat.
function restGun(h, m, x, y, spin = 0, lie = 1) {
  const d = m.gun === 'd';
  if (lie > 0) {
    h.fillStyle = `rgba(0,0,0,${(0.28 * lie).toFixed(3)})`;
    h.beginPath();
    h.ellipse(x + (d ? 1 : 0), y + 0.2, d ? 16 : 8.5, 1.5, 0, 0, TAU);
    h.fill();
  }
  h.save();
  h.translate(x, y);
  h.rotate(spin);
  h.scale(-0.8, 0.8 * mix(1, 0.44, lie));
  h.translate(0, mix(d ? -6.2 : -15.5, -7.4, lie));
  h.rotate(mix(d ? -0.37 : 0.52, 0, lie));
  h.translate(-11 * lie, -3 * lie);
  if (d) gunArt(h, 'drum');
  else drawGun(h, PISTOL, 0, 0);
  h.restore();
}
// What's left of the three (the fight's live layer and the later films draw it too): each gun on the floor where its man stood, a black
// card stood in the floor by it. only: which to draw (the film drops them one by one). Each baked once.
const bodies = new Map();
export function drawBodies(g, px = 2, only = null) {
  // Twice the room's sharpness: the films go in close on them.
  const k = Math.min(px * 2, 5);
  MEN.forEach((m, i) => {
    if (only && !only[i]) return;
    const box = [m.x - 40, F - 30, 64, 33];
    let b = bodies.get(i);
    if (!(b?.k >= k)) {
      const c = canvas(box[2] * k, box[3] * k);
      const h = c.getContext('2d');
      h.scale(k, k);
      h.translate(-box[0], -box[1]);
      const [gx, gy] = gunSpot(m);
      restGun(h, m, gx, gy);
      cardInFloor(h, m.x + 6, F, 0.12 - i * 0.1, 0.8);
      h.globalCompositeOperation = 'source-atop';
      h.fillStyle = 'rgba(6,4,4,.3)';
      h.fillRect(box[0], box[1], box[2], box[3]);
      b = { c, k };
      bodies.set(i, b);
    }
    g.drawImage(b.c, box[0], box[1], box[2], box[3]);
  });
}
// The Black Case (Dec 6, Adrian: black leather, gold corners; docs/story.md). (x, y) the middle of its body, a its turn, s its size
// (the film draws it at CASE_S); 15 wide, 11 tall, the handle's top CASE_HANDLE over the middle. Flat painted like the room and in the
// game's own dress, the arena plaques' (second pass, Adrian: "a lil bigger, fit the theme"): black leather, the lid a shade lighter,
// gold stitching round both, a gold rule along the lid's seam, triangular gold caps on the corners, two brass latches and a three-wheel
// combination lock. Nothing about it glows or hums (the mystery rule): only the lamps' light on its brass.
const CASE_HANDLE = 8.6;
export function caseArt(g, x, y, a = 0, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  // The handle: a leather loop on two gold fittings.
  g.strokeStyle = '#0a0809';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-3, -5.4);
  g.bezierCurveTo(-3.2, -9.2, 3.2, -9.2, 3, -5.4);
  g.stroke();
  g.strokeStyle = 'rgba(255,226,180,.22)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.moveTo(-2.4, -7.6);
  g.quadraticCurveTo(0, -8.9, 2.4, -7.6);
  g.stroke();
  for (const hx of [-3, 3]) ink(g, '#c9a24a', () => g.roundRect(hx - 0.9, -6.2, 1.8, 1.1, 0.3), 0.3);
  // The body; the lid over the seam a shade lighter, lit along its top; the far end and the foot in shade.
  ink(g, '#141216', () => g.roundRect(-7.5, -5.5, 15, 11, 1.6), 0.7);
  g.fillStyle = '#1d1a20';
  g.beginPath();
  g.roundRect(-7.1, -5.1, 14.2, 2.7, [1.3, 1.3, 0, 0]);
  g.fill();
  g.fillStyle = 'rgba(255,226,180,.18)';
  g.fillRect(-6.3, -5, 12.6, 0.7);
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(5.3, -4.6, 1.6, 9.4);
  g.fillRect(-6.6, 3.9, 13.2, 1.1);
  // The seam: a dark cut, then a thin gold rule under it.
  g.fillStyle = 'rgba(0,0,0,.65)';
  g.fillRect(-7.2, -2.5, 14.4, 0.45);
  g.fillStyle = 'rgba(201,162,74,.75)';
  g.fillRect(-6.4, -1.95, 12.8, 0.28);
  // Gold stitching round the lid and the body, just inside their edges.
  g.fillStyle = 'rgba(201,162,74,.55)';
  for (let sx = -5.6; sx <= 5.7; sx += 0.9) {
    g.fillRect(sx, -4.55, 0.5, 0.2);
    g.fillRect(sx, 4.4, 0.5, 0.2);
  }
  for (let sy = -1.2; sy <= 3.8; sy += 0.9) {
    g.fillRect(-6.75, sy, 0.2, 0.5);
    g.fillRect(6.55, sy, 0.2, 0.5);
  }
  // The gold corner caps: triangular protectors folded round each rounded corner, a dark edge on the inside, lit along the top.
  for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.save();
    g.scale(cx, cy);
    g.beginPath();
    g.moveTo(7.6, 2.7);
    g.lineTo(7.6, 4.1);
    g.quadraticCurveTo(7.6, 5.6, 6.1, 5.6);
    g.lineTo(4.7, 5.6);
    g.closePath();
    g.fillStyle = '#c9a24a';
    g.fill();
    g.strokeStyle = 'rgba(40,26,8,.85)';
    g.lineWidth = 0.35;
    g.beginPath();
    g.moveTo(7.6, 2.7);
    g.lineTo(4.7, 5.6);
    g.stroke();
    g.restore();
  }
  g.fillStyle = 'rgba(255,240,200,.6)';
  g.fillRect(-7, -5.55, 1.6, 0.35);
  g.fillRect(5.4, -5.55, 1.6, 0.35);
  // Two latches with their slots, and between them the combination lock: a brass plate, three little number wheels.
  for (const lx of [-4.7, 4.7]) {
    ink(g, '#b88a3e', () => g.roundRect(lx - 0.85, -3.3, 1.7, 2.2, 0.3), 0.3);
    g.fillStyle = 'rgba(30,20,6,.8)';
    g.fillRect(lx - 0.4, -2.6, 0.8, 0.35);
  }
  ink(g, '#b88a3e', () => g.roundRect(-2.3, -3.4, 4.6, 2.4, 0.4), 0.35);
  for (const wx of [-1.35, 0, 1.35]) {
    g.fillStyle = '#1a140c';
    g.fillRect(wx - 0.5, -2.9, 1, 1.4);
    g.fillStyle = 'rgba(230,214,170,.75)';
    g.fillRect(wx - 0.18, -2.45, 0.36, 0.5);
  }
  g.fillStyle = 'rgba(255,240,200,.7)';
  g.fillRect(-2, -3.3, 4, 0.28);
  g.restore();
}
// The Boss seated, facing right, feet at 0 (in the chair).
const bossSeated = (g, t, lift, bare) => bossBody(g, { lift, t, bare });
// Him on his feet: o { t, pose, walkD, run, bare, face, reach, gun }.
function bossStood(g, x, y, f, o) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const P = o.pose ? { ...o.pose, face: o.face ?? o.pose.face } : undefined;
  bossStandBody(g, { t: o.t, pose: P, walkD: o.walkD, run: o.run, bare: o.bare ?? true, hatless: !!o.hatless, aim: o.aim ?? null }, o.reach ?? null, o.gun ?? null, o.draw ?? (o.gun === 'drum' ? drum : drawGun), BOSS_LOOK);
  g.restore();
}
// A wine glass on the table, its bowl half full.
// Nov 17 (Adrian: it looked flat): a tulip bowl on a stem and foot, thin glass with its rim and a light down one side; the wine dark at the
// bottom, deep red at its surface, a lit meniscus.
function glass(g, x, y, fill = 0.5) {
  const bowl = () => {
    g.moveTo(x - 3.1, y - 13);
    g.quadraticCurveTo(x - 3.7, y - 6.4, x, y - 5.4);
    g.quadraticCurveTo(x + 3.7, y - 6.4, x + 3.1, y - 13);
  };
  oval(g, 'rgba(225,235,245,.32)', x, y - 0.4, 2.8, 0.75);
  line(g, 'rgba(235,242,250,.75)', 0.75, [[x, y - 0.6], [x, y - 5.4]]);
  g.beginPath();
  bowl();
  g.closePath();
  g.fillStyle = 'rgba(190,210,230,.1)';
  g.fill();
  if (fill > 0) {
    const top = y - 5.4 - 6.6 * fill;
    g.save();
    g.beginPath();
    bowl();
    g.closePath();
    g.clip();
    g.fillStyle = '#3a0610';
    g.fillRect(x - 4, top, 8, y - top);
    g.fillStyle = 'rgba(150,24,38,.85)';
    g.fillRect(x - 4, top, 8, 1.6);
    g.fillStyle = 'rgba(255,120,120,.35)';
    g.fillRect(x - 2.4, top + 1.8, 1, (y - 5.6 - top) * 0.6);
    g.restore();
    oval(g, '#8e1a28', x, top, 3.2 * (0.82 + 0.18 * fill), 0.6);
    oval(g, 'rgba(255,200,190,.45)', x - 1, top - 0.1, 1.1, 0.25);
  }
  g.beginPath();
  bowl();
  g.strokeStyle = 'rgba(230,240,250,.7)';
  g.lineWidth = 0.5;
  g.stroke();
  g.strokeStyle = 'rgba(230,240,250,.6)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.ellipse(x, y - 13, 3.1, 0.6, 0, 0, TAU);
  g.stroke();
  line(g, 'rgba(255,255,255,.75)', 0.5, [[x - 2.3, y - 11.6], [x - 2.5, y - 8]]);
  oval(g, 'rgba(255,255,255,.8)', x + 2.1, y - 11.2, 0.35, 0.7);
}
// His cigar between his fingers, pointing left (Adrian, Nov 17: it read as a stick with a blurred dot): a rolled wrapper with its sheen and
// seams, a gold band with a red stripe by his fingers, grey ash on the lit end over a ring of ember that breathes, brighter while he draws
// on it. Returns the lit end. Mine.
export function cigar(g, at, c, draw) {
  const L = 7.5;
  const a = Math.PI + 0.13;
  const e = 0.6 + 0.25 * Math.sin(c / 300) + 0.4 * draw;
  g.save();
  g.translate(at[0], at[1]);
  // Turned half round, so its +y is the world's up.
  g.rotate(a);
  ink(g, '#5a3620', () => g.roundRect(-0.6, -0.9, L, 1.8, 0.9), 0.45);
  g.fillStyle = 'rgba(150,98,58,.6)';
  g.fillRect(0, 0.25, L - 2, 0.45);
  g.fillStyle = 'rgba(20,10,4,.35)';
  g.fillRect(0, -0.85, L - 2, 0.35);
  for (let x = 1.4; x < L - 2.4; x += 1.2) line(g, 'rgba(30,16,8,.4)', 0.22, [[x, -0.85], [x + 0.7, 0.85]]);
  // The band.
  ink(g, '#c9a24a', () => g.rect(0.7, -0.95, 1.2, 1.9), 0.3);
  g.fillStyle = '#8e1a20';
  g.fillRect(0.7, -0.2, 1.2, 0.4);
  g.fillStyle = 'rgba(255,240,200,.6)';
  g.fillRect(0.7, 0.45, 1.2, 0.25);
  // The ember under the ash, then the ash with its grey rings and a lighter end.
  g.fillStyle = `rgb(255,${Math.round(90 + 90 * e)},${Math.round(30 + 40 * e)})`;
  g.fillRect(L - 2.4, -0.95, 0.7, 1.9);
  ink(g, '#8a847c', () => g.roundRect(L - 1.8, -0.95, 2, 1.9, 0.7), 0.35);
  g.fillStyle = 'rgba(60,56,52,.5)';
  g.fillRect(L - 1.2, -0.9, 0.25, 1.8);
  g.fillRect(L - 0.4, -0.9, 0.2, 1.8);
  g.fillStyle = 'rgba(210,204,196,.8)';
  g.fillRect(L - 1.6, 0.3, 1.6, 0.4);
  g.restore();
  const ex = at[0] + Math.cos(a) * (L - 2);
  const ey = at[1] + Math.sin(a) * (L - 2);
  light(g, '255,110,40', ex, ey, 2.6 + draw * 3, 0.3 + 0.3 * e);
  return [at[0] + Math.cos(a) * (L + 0.2), at[1] + Math.sin(a) * (L + 0.2)];
}
// Snow in frame space, two depths, blown by the wind.
function snowfall(g, K, now, wind = 1) {
  K.frameSpace(g);
  for (const [n, sp, sz, a] of [[110, 0.04, 1.3, 0.45], [50, 0.09, 2.4, 0.7]]) {
    g.fillStyle = `rgba(236,242,252,${a})`;
    for (let i = 0; i < n; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.17) % 1;
      const kk = 0.6 + ((i * 0.37) % 1) * 0.8;
      const x = (((fx * DW + now * sp * wind * kk + Math.sin(now / 900 + i) * 14) % DW) + DW) % DW;
      const y = (fy * DH + now * sp * 0.7 * kk) % DH;
      g.fillRect(x, y, sz * kk, sz * kk);
    }
  }
}

// ======================================================================================================================================
// BEHIND THE WALL
// ======================================================================================================================================
// Third pass (Adrian, Nov 17): his script word for word; the Boss in his chair on the right with his three men by him, the Illusionist
// alone on his feet on the left; (fourth pass: no laughing, it opens on his face); two fingers for "Fire."; every round stopped in
// a wall of cards; the rounds raining out of it; the empty click; the cards cutting the three down in slow motion; the walk down the table
// over the dinner; the crown handed over without a word and floated across; a card on the Boss's hat; gone in cards; then the boom, with
// no cut back to you (the winery hands straight to createThrough). Slow on purpose. Mine: every shot, timing, pose and number.
const BW = (() => {
  const L = timeline();
  // Fourth pass (Adrian, Nov 17): open on his face, the camera moves to the Boss and his men (no laughing), fewer lines, faster, and the
  // boom straight after he's gone (no beeps).
  L.beat('OPEN', 0);
  // Dec 6 (Adrian): he walks in out of the dark on the left, the camera with him, to where he stands; then his eye, then the pan.
  L.after('ARRIVE', 3600);
  L.after('EYE', 300);
  L.after('PAN', 1100);
  L.after('PUFF', 1600);
  L.say('L1', 'The Boss', 'You’ve got a death wish, coming here.', 2000, 300);
  // Dec 6 (Adrian: the crown is The Black Case now; second pass: it sits on the table by the Boss, no chain, nothing floats). Lines mine.
  L.say('L3', 'Illusionist', 'Give us the case back.', 500);
  L.say('L4', 'The Boss', 'What case?', 500, 200);
  // The camera drifts down the table to it: the case, by the Boss's elbow.
  L.after('LOOK', 150);
  L.say('L9', 'Illusionist', 'Last chance. Hand it over.', 1900, 200);
  // His ring taps the chair's arm twice.
  L.after('TAP', 600);
  L.say('L10', 'The Boss', 'Come and take it.', 1100, 300);
  L.after('CARDS', 1200);
  L.after('FINGERS', 2000);
  L.say('FIRE', 'The Boss', 'Fire.', 600);
  const f0 = L.T.FIRE;
  L.beat('WALLUP', f0 + 150);
  L.beat('GO', f0 + 520);
  L.after('CEASE', 2500);
  L.after('RAIN', 600);
  L.after('CLICK', 1700);
  L.after('ORBIT', 1500);
  L.after('FLICK', 1900);
  L.after('FELL', 1700);
  L.after('STEP', 1800);
  // Already floating since the orbit, so he drifts onto the table instead of hopping (Adrian, Nov 17).
  // Dec 8 (Adrian: it looked glitched): up higher over the table, a hover, then he drops onto the cloth; a thud, the lamps swing.
  L.after('UP', 1900);
  L.after('STOOD', 2400);
  // Dec 6, second pass (Adrian: no chain, no floating): he stops at the case, bends and takes it by the handle, lifts it off the cloth
  // and carries it the last step to the table's end. Then the insult (Adrian, Nov 17): he kicks the Boss's hat off and sets a card on his
  // bare head in its place (Dec 8, Adrian: no crown). The hat stays on the floor (Through picks it up).
  L.after('TAKE', 700);
  L.after('LIFT', 450);
  L.after('FWD', 700);
  L.after('KICK', 900);
  L.after('HIT', 230);
  L.after('LAND', 950);
  L.after('CROUCH', 250);
  L.after('CARD', 900);
  L.after('SET', 1300);
  L.say('L18', 'Illusionist', 'There. That fits you better.', 700, 200);
  // Adrian, Nov 18: he comes up out of his chair for his line; the Illusionist shoves him back down into it without touching him.
  L.after('BRISE', 300);
  L.say('L19', 'The Boss', 'Nobody does this to me!', 550);
  L.after('SHOVE', 250);
  L.after('SLAMMED', 420);
  L.say('L20', 'Illusionist', 'I just did.', 700, 200);
  L.say('L21', 'The Boss', 'You will regret this!', 600);
  L.say('L22', 'Illusionist', 'Someone wants your head.', 600, 300);
  L.after('VANISH', 200);
  // Dec 8 (Adrian: prepare the transition): the cards settle and the room goes still with the Boss glaring at the empty spot; then a
  // low threat on its way (audio.js `approach`): three thumps through the left wall, dust off it, the lamps swaying, the room dimming,
  // the camera drifting to that wall; createThrough opens on the boom. Mine.
  L.after('SETTLE', 1500);
  L.after('END', 3300);
  // The guns come up during "death wish".
  L.T.GUNS = L.T.L1 + 1500;
  return L;
})();
const TOP = SP.table[2];
// The Boss's near hand (his units: facing right, feet at 0; the chair turns him to face left). Rest on the chair's arm, the cigar at his
// mouth, his hat's brim, held out, two fingers up, the fist raised.
// On his feet: at his side, the fist up shaking, thrown up as he's shoved.
const HAND = { arm: [9.5, -15.5], lift: [10, -18.6], mouth: [4.5, -26], talk: [6.5, -22], out: [15, -27], low: [13, -23], two: [10.5, -18], fist: [10, -25], side: [5, -17], shake: [11, -34], fling: [3, -38] };
const FAR_REST = [6, -15.5];
const BOSS_KEYS = (() => {
  const T = BW.T;
  return [
    [0, 'arm'], [T.PUFF + 300, 'arm'], [T.PUFF + 1000, 'mouth'], [T.PUFF + 1900, 'mouth'], [T.PUFF + 2700, 'arm'],
    [T.L4 - 1100, 'arm'], [T.L4 - 500, 'mouth'], [T.L4, 'talk'], [T.L4 + 1300, 'arm'],
    // Dec 6: the ring on the chair's arm, twice, then a hand turned out on "Come and take it."
    [T.TAP, 'arm'], [T.TAP + 380, 'lift'], [T.TAP + 520, 'arm'], [T.TAP + 760, 'lift'], [T.TAP + 900, 'arm'], [T.L10 - 100, 'arm'], [T.L10 + 300, 'talk'], [T.L10 + 1500, 'arm'],
    [T.FIRE - 300, 'arm'], [T.FIRE, 'two'], [T.FIRE + 1000, 'two'], [T.FIRE + 1500, 'arm'],
    // Dec 6: his hand comes up after the case as it's lifted off the table by his elbow, and drops.
    [T.TAKE - 200, 'arm'], [T.LIFT + 150, 'out'], [T.FWD + 200, 'out'], [T.FWD + 700, 'arm'],
    [T.HIT, 'arm'], [T.HIT + 180, 'low'], [T.LAND + 300, 'low'], [T.LAND + 900, 'arm'],
    [T.BRISE, 'arm'], [T.BRISE + 450, 'side'], [T.L19 - 150, 'side'], [T.L19 + 120, 'shake'], [T.SHOVE + 40, 'shake'], [T.SHOVE + 240, 'fling'], [T.SLAMMED, 'arm'],
  ].map(([t, k]) => [t, HAND[k]]);
})();
// A point along timed keys, eased between each pair.
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [t0, a] = keys[i - 1];
      const [t1, b] = keys[i];
      const u = easeIO((t - t0) / (t1 - t0));
      return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
    }
  }
  return keys[keys.length - 1][1];
}
// His three men's rounds, story ms from GO: the drum gun in two bursts, the two pistols between. y: where each meets the cards.
const SHOTS = (() => {
  const r = seeded(5521);
  const s = [];
  for (let k = 0; k < 16; k++) s.push({ m: 1, at: k * 68 }, { m: 1, at: 1250 + k * 68 });
  for (const at of [140, 560, 980, 1400, 1820]) s.push({ m: 0, at });
  for (const at of [300, 760, 1180, 1620, 2080]) s.push({ m: 2, at });
  return s.map((o) => ({ ...o, y: F - 9 - r() * 44, dx: r() * 3 - 1.5, drop: r() })).sort((a, b) => a.at - b.at);
})();
const FLY = 70;
const WALL_X = EU_X + 19;
// The cards: a fan out of his sleeve, a wall in front of him, a slow orbit, then at the men.
const NC = 15;
const mixP = (A, B, u) => ({ x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), a: mix(A.a, B.a, u), sq: mix(A.sq, B.sq, u), s: mix(A.s ?? 1, B.s ?? 1, u), front: u < 0.5 ? A.front : B.front });
function wallPos(i, c) {
  return { x: WALL_X + Math.sin(i * 2.3 + c / 380) * 1.4, y: F - 7 - (i / (NC - 1)) * 50 + Math.sin(c / 520 + i) * 1.1, a: Math.sin(i * 1.7) * 0.22, sq: 0.32 + 0.12 * Math.sin(c / 260 + i * 1.3), front: true };
}
function orbitPos(i, c, lift = 0) {
  const ph = (i / NC) * TAU + c / 1300;
  return { x: EU_X + 2 + Math.cos(ph) * 30, y: F - 30 - lift +Math.sin(ph) * 4 + (((i * 7) % NC) / NC - 0.5) * 40 + Math.sin(c / 700 + i) * 1.5, a: Math.cos(ph) * 0.4, sq: 0.25 + 0.75 * Math.abs(Math.sin(ph)), front: Math.sin(ph) > 0 };
}
const launchOf = (i) => BW.T.FLICK + 120 + (i % 3) * 110 + Math.floor(i / 3) * 18;
const HIT_AT = (m) => BW.T.FLICK + 120 + m * 110 + 420;
// Adrian, Nov 18: his three react, each his own way (mine): the wall of cards stopping every round, the rounds raining out of it, the
// Illusionist rising off the floor, the cards coming at them. 0 flinches, looks down at the rounds, looks back at the one clicking empty,
// jumps back with a hand up; 1 (the drum gun, two hands) lowers it, steps back, jumps and braces with it back up; 2 clicks empty, looks
// at his gun, backs off with it hanging. All three throw an arm over their eyes as the cards come. dx back (they face left: +x in the
// world), dy up, lean, tilt, k (the gun arm out: 0 at the hip), aim added to aimOf's, far hand, two, f his facing.
const GUN_K = [1, 0.55, 1];
function manAct(i, t) {
  const T = BW.T;
  const A = { dx: 0, dy: 0, lean: 0, tilt: 0, k: GUN_K[i], aim: 0, far: null, two: i === 1 ? 1 : 0, f: -1, face: 'menace' };
  const held = ease(span(t, T.CEASE + 150 + i * 200, T.CEASE + 500 + i * 200));
  const rain = ease(span(t, T.RAIN + 100, T.RAIN + 700));
  const hopU = span(t, T.ORBIT + 150 + i * 160, T.ORBIT + 600 + i * 160);
  const hop = easeOut(hopU);
  const guard = ease(span(t, T.FLICK + 60 + i * 90, T.FLICK + 330 + i * 90));
  if (held > 0) A.face = 'alarm';
  if (i === 0) {
    A.lean = -0.1 * held;
    A.k = mix(1, 0.6, held);
    A.aim = 0.3 * held + 0.2 * rain;
    A.tilt = 0.2 * rain;
    // A quick look back over his shoulder at the empty clicks, gun down.
    if (span(t, T.CLICK + 350, T.CLICK + 420) - span(t, T.CLICK + 1100, T.CLICK + 1170) > 0.5) {
      A.f = 1;
      A.k = 0.25;
      A.aim = 1;
    }
    A.dx = 10 * hop;
    if (hopU > 0) {
      A.k = mix(0.6, 1, hop);
      A.aim = mix(A.aim, 0, hop);
      A.tilt = mix(A.tilt, -0.08, hop);
      A.lean = mix(A.lean, -0.06, hop);
      A.far = [mix(HANG[0], 10, hop), mix(HANG[1], -31, hop)];
    }
  } else if (i === 1) {
    A.aim = 0.55 * held;
    A.lean = -0.05 * held;
    A.tilt = 0.1 * held + 0.18 * rain;
    A.dx = 4 * rain + 7 * hop;
    if (hopU > 0) {
      A.aim = mix(A.aim, -0.05, hop);
      A.tilt = mix(A.tilt, 0, hop);
      A.lean = mix(A.lean, 0.08, hop);
    }
  } else {
    const look = ease(span(t, T.CLICK + 1000, T.CLICK + 1350));
    A.k = mix(1, 0.35, look);
    A.aim = -0.95 * look;
    A.tilt = 0.2 * look;
    A.lean = -0.06 * held;
    A.dx = 9 * hop;
    if (hopU > 0) {
      A.k = mix(A.k, 0.15, hop);
      A.aim = mix(A.aim, 0.9, hop);
      A.tilt = mix(A.tilt, -0.1, hop);
      A.lean = mix(A.lean, -0.12, hop);
      A.far = [mix(HANG[0], 8, hop), mix(HANG[1], -27, hop)];
    }
  }
  A.dy = -bump(hopU) * [6, 8, 5][i];
  A.lean -= 0.12 * bump(hopU);
  // Shaking once he's seen the man float.
  if (hopU >= 1) A.aim += Math.sin(t / 45 + i * 2) * 0.025;
  if (guard > 0) {
    A.k = mix(A.k, 0.4, guard);
    A.aim = mix(A.aim, -1.35, guard);
    A.far = [mix(A.far?.[0] ?? HANG[0], 8, guard), mix(A.far?.[1] ?? HANG[1], -37, guard)];
    A.two *= 1 - guard;
    A.lean = mix(A.lean, -0.22, guard);
    A.tilt = mix(A.tilt, -0.15, guard);
    A.f = -1;
    // Eyes open behind the arm until the cards hit (Adrian, Dec 6): flung() shuts them.
    A.face = 'alarm';
  }
  return A;
}
// Where each man stands when the cards reach him.
const hitX = (i) => MEN[i].x + manAct(i, HIT_AT(i)).dx;
function cardPos(i, t, c, hand) {
  const T = BW.T;
  const fan = (u) => {
    const a = mix(-0.3, -1.25 + i * 0.27, u);
    return { x: hand[0] + Math.sin(a + 1.2) * 3.4, y: hand[1] - Math.cos(a + 1.2) * 3.4, a: a + 1.2, sq: 1, s: 0.72, front: true };
  };
  if (t < T.CARDS) return null;
  if (t < T.WALLUP) {
    if (i >= 5) return null;
    const u = ease(span(t, T.CARDS + i * 120, T.CARDS + 520 + i * 120));
    return u > 0 ? fan(u) : null;
  }
  if (t < T.ORBIT) {
    const from = i < 5 ? fan(1) : { x: hand[0], y: hand[1], a: 0, sq: 0.2, s: 0.7, front: true };
    return mixP(from, wallPos(i, c), ease(span(t, T.WALLUP + i * 22, T.WALLUP + 330 + i * 22)));
  }
  const L0 = launchOf(i);
  const lift = liftOf(t);
  if (t < L0) return mixP(wallPos(i, c), orbitPos(i, c, lift), ease(span(t, T.ORBIT + i * 50, T.ORBIT + 1100 + i * 50)));
  const u = (t - L0) / 420;
  if (u >= 1) return null;
  const k = Math.floor(i / 3);
  const at = { x: hitX(i % 3) - 3, y: F - 27 + (k - 2) * 3.4, a: 0, sq: 1, front: true };
  const p = mixP(orbitPos(i, c, lift), at, easeIn(u));
  p.a += u * 9;
  p.sq = Math.max(0.3, Math.abs(Math.cos(u * 6)));
  return p;
}
function playingCard(g, p) {
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.a);
  g.scale(Math.max(0.14, p.sq) * (p.s ?? 1), p.s ?? 1);
  g.fillStyle = '#0d0d10';
  g.fillRect(-3.3, -4.7, 6.6, 9.4);
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.55;
  g.strokeRect(-2.6, -4, 5.2, 8);
  g.fillStyle = '#c9a24a';
  g.beginPath();
  g.moveTo(0, -1.8);
  g.lineTo(1.1, 0);
  g.lineTo(0, 1.8);
  g.lineTo(-1.1, 0);
  g.closePath();
  g.fill();
  g.restore();
}
// The Illusionist: where he is, his pose and his hands (world units from his feet, facing right).
const EU_REST = [[-1, -14.5], [3.5, -13.5]];
const EU_KEYS = (() => {
  const T = BW.T;
  const P = { rest: [3.5, -13.5], fan: [12, -24], palm: [17, -33], low: [10, -23], up: [8, -30], cock: [5, -40], flick: [19, -29] };
  return [
    [0, 'rest'], [T.CARDS, 'rest'], [T.CARDS + 600, 'fan'], [T.WALLUP - 80, 'fan'], [T.WALLUP + 200, 'palm'], [T.CEASE + 200, 'palm'], [T.CEASE + 900, 'low'],
    [T.ORBIT, 'low'], [T.ORBIT + 800, 'up'], [T.FLICK - 350, 'cock'], [T.FLICK, 'cock'], [T.FLICK + 140, 'flick'], [T.FLICK + 900, 'flick'], [T.FELL, 'rest'],
  ].map(([t, k]) => [t, P[k]]);
})();
const EU_CROUCH = (() => {
  const T = BW.T;
  const P = { down: [-14, -17.8], knee: [13, -10], hold: [14, -17], send: [20, -25] };
  return [
    // The case stood on the table at his side as he crouches, let go, then the card.
    [0, 'down'], [T.CROUCH + 500, 'down'], [T.CROUCH + 850, 'knee'], [T.CARD - 150, 'hold'], [T.CARD + 300, 'send'], [T.CARD + 900, 'hold'],
    // His palm out at the Boss on his feet: the shove.
    [T.SHOVE - 220, 'hold'], [T.SHOVE + 40, 'send'], [T.SLAMMED + 500, 'send'], [T.SLAMMED + 1000, 'hold'],
    // Back down to the handle before he goes: he takes it with him.
    [T.VANISH - 750, 'hold'], [T.VANISH - 250, 'down'],
  ].map(([t, k]) => [t, P[k]]);
})();
// Dec 6, second pass: at the case, his near hand down to its handle, then up to carry it; swung back out of the kick's way; down to
// stand it on the table as he crouches.
const CARRY = [8, -20.5];
const KICK_BACK = [-9, -18.5];
const EU_TAKE = (() => {
  const T = BW.T;
  const P = { rest: [3.5, -13.5], grip: [14, -17.8], carry: CARRY };
  return [[0, 'rest'], [T.TAKE - 450, 'rest'], [T.TAKE, 'grip'], [T.LIFT, 'grip'], [T.LIFT + 450, 'carry']].map(([t, k]) => [t, P[k]]);
})();
const WALK_A = EU_X + 20;
const WALK_B = SP.table[1] - 14;
const WALK_C = 576;
// The intro: in out of the dark from here to EU_X.
const EU_IN = EU_X - 190;
// Telekinesis (Adrian, Nov 17): he rises off the floor as the cards start to orbit, a slow bob while he floats.
const LIFT = 18;
// How high over the cloth he hangs before the drop.
const HOVER = 30;
function liftOf(t) {
  const k = ease(span(t, BW.T.ORBIT - 300, BW.T.ORBIT + 900));
  return k * (LIFT + Math.sin(t / 420) * 0.8);
}
function euanAt(t) {
  const T = BW.T;
  // Dec 6 (Adrian): in out of the dark on the left, walking, to his spot.
  if (t < T.ARRIVE) {
    const u = span(t, 0, T.ARRIVE);
    const x = mix(EU_IN, EU_X, 1 - (1 - u) ** 1.6);
    return { x, y: F, walkD: x - EU_X, hand: null };
  }
  if (t < T.STEP) return withHand({ x: EU_X, y: F - liftOf(t), stand: true, near: keyed(EU_KEYS, t) });
  if (t < T.UP) {
    // Dec 8: drifts up and over to hang above the table's end, holds a breath, then drops onto the cloth (the thud at UP).
    const fly = easeIO(span(t, T.STEP, T.UP - 520));
    const drop = easeIn(span(t, T.UP - 260, T.UP));
    const hover = TOP - HOVER + Math.sin(t / 300) * 0.8 * (1 - drop);
    return withHand({ x: mix(EU_X, WALK_A, fly), y: mix(mix(F - liftOf(t), hover, fly), TOP, drop), stand: true, near: EU_REST[1] });
  }
  if (t < T.STOOD) {
    const u = span(t, T.UP, T.STOOD);
    const x = mix(WALK_A, WALK_C, (u * 0.85 + 0.15 * easeIO(u)));
    return { x, y: TOP, walkD: x - EU_X, hand: null };
  }
  if (t < T.FWD) return withHand({ x: WALK_C, y: TOP, stand: true, near: keyed(EU_TAKE, t) });
  // The last step to the table's end, the case in his hand.
  if (t < T.FWD + 600) {
    const x = mix(WALK_C, WALK_B, easeIO(span(t, T.FWD, T.FWD + 600)));
    return { x, y: TOP, walkD: x - EU_X, hand: CARRY };
  }
  if (t < T.KICK) return withHand({ x: WALK_B, y: TOP, stand: true, near: CARRY });
  // The kick: the near leg snaps out at the hat, holds a beat, comes back down; the case swung back out of its way.
  if (t < T.CROUCH) {
    const k = t < T.HIT ? easeOut(span(t, T.KICK, T.HIT)) : 1 - ease(span(t, T.HIT + 140, T.HIT + 520));
    return { x: WALK_B, y: TOP, kick: k, near: EU_REST[1], hand: [mix(CARRY[0], KICK_BACK[0], k), mix(CARRY[1], KICK_BACK[1], k)] };
  }
  const crouch = ease(span(t, T.CROUCH, T.CROUCH + 600));
  const near = keyed(EU_CROUCH, t);
  return { x: WALK_B, y: TOP, crouch, near, hand: [mix(CARRY[0], near[0], crouch), mix(CARRY[1], near[1], crouch)] };
}
// The near hand as drawn (his units), for the case and every effect off his palm.
const withHand = (e) => ({ ...e, hand: e.near });
// His kick (k 0 standing, 1 the near boot out level at the hat), leaning back over the planted foot.
function kickOf(k) {
  const P = stand();
  const f = P.feet[0];
  return { ...P, face: 'calm', lean: P.lean - 0.24 * k, hy: P.hy + 0.6 * k, feet: [{ x: mix(f.x, 15, k), y: mix(f.y, -13, k), ang: mix(f.ang ?? 0, -0.8, k), st: k < 0.1 }, P.feet[1]] };
}
function drawEuan(g, e, clock) {
  g.save();
  g.translate(e.x, e.y);
  // Walking with the case: the near hand carries it, the far arm hangs.
  if (e.walkD != null) euanBody(g, { t: clock, walkD: e.walkD }, 0, 0, false, EUAN_LOOK, e.hand ? [EU_REST[0], e.hand] : null, null, null);
  else if (e.kick != null) euanBody(g, { t: clock, pose: kickOf(e.kick) }, 0, 0, false, EUAN_LOOK, [[mix(-1, -7, e.kick), mix(-14.5, -21, e.kick)], e.hand], null, null);
  else if (e.crouch != null) {
    const P = { ...mixPose(stand(), ST('crouch', 1), e.crouch), face: 'calm' };
    euanBody(g, { t: clock, pose: P }, 0, 0, false, EUAN_LOOK, [[mix(-1, 4, e.crouch), mix(-14.5, -9, e.crouch)], e.hand], null, null);
  } else euanBody(g, { t: clock, pose: { ...stand(Math.sin(clock / 900) * 0.6), face: 'calm' } }, 0, 0, false, EUAN_LOOK, [EU_REST[0], e.hand], null, null);
  g.restore();
}
// His near hand in the world.
const euanHand = (e) => (e.hand ? [e.x + e.hand[0], e.y + e.hand[1]] : null);
// The Boss in his chair (facing left: his units are mirrored), the cigar, the two fingers, the crown in his hand.
const bossW = (p) => [SP.bossChair - p[0], F + p[1]];
// The glass his boot catches on the table, and the Boss's own.
const KICK_X = 488;
// The Black Case at rest (second pass, Adrian: on the table, nothing floats): stood on the cloth by the Boss's elbow, at CASE_S. He
// stops at WALK_C, takes it by the handle, carries it the last step to WALK_B.
const CASE_S = 1.3;
const CASE_X = 590;
const CASE_REST = TOP - 5.5 * CASE_S;
// From the hand on the handle to the case's middle.
const CASE_HANG = CASE_HANDLE * CASE_S - 0.6;
// The card set on his head (Dec 8: no crown any more).
const POP = BW.T.SET - 120;
// The thumps through the wall after he's gone (ms past SETTLE; audio.js `approach` lands them).
const THUMPS = [900, 1900, 2700];
function bossFace(t) {
  const T = BW.T;
  // Never wacky (Adrian, Nov 17): a hard stare, a held look while his men go, cold fury from the kick on.
  if (t >= T.TAKE) return 'cold';
  if (t >= T.GO + 300) return 'focus';
  return 'menace';
}
export function createBehind(name, onDone) {
  void name;
  const S = base(onDone, false);
  const T = BW.T;
  let kickAt = -1;
  let flashAt = -1e9;
  // Slow motion while the cards cross the room.
  const speed = (t) => (t < T.FLICK + 80 ? 1 : t < T.FLICK + 760 ? mix(1, 0.2, ease(span(t, T.FLICK + 80, T.FLICK + 280))) : mix(0.2, 1, ease(span(t, T.FLICK + 760, T.FLICK + 1300))));
  const I = (z, dx = 0, dy = 0) => ({ x: EU_X + 8 + dx, y: F - 42 + dy, z });
  const B = (z, dx = 0, dy = 0) => ({ x: SP.bossChair - 12 + dx, y: F - 38 + dy, z });
  // Dec 6 pass (docs/cutscenes.md "Making it a movie"): talk shots held and reached on slow springs (0.8-1.5 s), whips only on the
  // action; every line its own kind of shot. tau in ms.
  function shot(t, e) {
    // Dec 6 (Adrian): with him as he walks in out of the dark, a little ahead of him; a slow push in on his face as he stops, the eye's
    // glint; then the slow pan across the room to the Boss and his men.
    if (t < T.ARRIVE - 300) return [{ x: e.x + 30, y: F - 44, z: 3.0 }, 450];
    if (t < T.PAN) return [I(mix(3.9, 4.5, span(t, T.ARRIVE - 300, T.PAN)), 0, -7), 1000];
    if (t < T.PUFF) return [{ x: 676, y: F - 46, z: mix(2.4, 2.55, span(t, T.PAN, T.PUFF)) }, 1300];
    if (t < T.GUNS - 300) return [B(mix(3.2, 3.45, span(t, T.PUFF, T.GUNS))), 1100];
    // Their guns come up: the three and the Boss, the room between.
    if (t < T.L3 - 220) return [{ x: 640, y: F - 46, z: 2.4 }, 900];
    if (t < T.L4 - 220) return [I(3.5), 1100];
    if (t < T.LOOK) return [B(3.6), 1000];
    // "What case?": along the table to it, by his elbow, his face past it.
    if (t < T.L9 - 250) return [{ x: CASE_X + 10, y: TOP - 10, z: 5.2 }, 1000];
    // "Last chance.": from behind him, his shoulder at the frame's edge, the Boss and his guns down the room.
    if (t < T.TAP - 120) return [{ x: EU_X + 112, y: F - 48, z: 2.7 }, 1100];
    // The ring tapping the chair's arm, "Come and take it."
    if (t < T.CARDS - 200) return [B(4.0, -2, 2), 900];
    if (t < T.FINGERS - 100) return [{ x: EU_X + 13, y: F - 25, z: 5.2 }, 700];
    if (t < T.GO + 120) return [{ x: SP.bossChair - 11, y: F - 22, z: 5 }, 600];
    if (t < T.GO + 900) return [{ x: 650, y: F - 42, z: 2.45, roll: 0.012 }, 150];
    if (t < T.GO + 1800) return [{ x: EU_X + 14, y: F - 34, z: 3.3 }, 220];
    if (t < T.RAIN) return [{ x: 575, y: F - 58, z: 1.75 }, 380];
    if (t < T.CLICK - 200) return [{ x: EU_X + 18, y: F - 22, z: 3.6 }, 520];
    if (t < T.ORBIT) return [{ x: MEN[2].x - 12, y: F - 34, z: 3.8 }, 300];
    if (t < T.FLICK) return [{ x: EU_X + 6, y: F - 36, z: mix(2.9, 3.3, span(t, T.ORBIT, T.FLICK)) }, 650];
    if (t < T.FELL) return [{ x: mix(EU_X + 40, 640, easeIO(span(t, T.FLICK + 100, T.FLICK + 800))), y: F - 40, z: 2.6 }, 260];
    if (t < T.STEP) return [{ x: 540, y: F - 58, z: 1.6 }, 1100];
    if (t < T.STOOD - 1100) return [{ x: e.x + 26, y: TOP - 30, z: 2.7 }, 600];
    // Over the table's end: him standing over the Boss; then down to the cuff on the chair's leg, held still so the card flies into
    // the frame; up with the case over the chair's back into his hand; in on his wrist as the cuff locks.
    if (t < T.TAKE - 250) return [{ x: WALK_C + 22, y: F - 54, z: 3.0 }, 900];
    if (t < T.FWD) return [{ x: CASE_X + 2, y: TOP - 14, z: 5.0 }, 650];
    if (t < T.KICK - 250) return [{ x: WALK_B + 13, y: TOP - 22, z: 4.3 }, 650];
    // The kick in a two-shot; the hat's flight to the floor; close on his bare head; the card set on it.
    if (t < T.HIT + 450) return [{ x: 612, y: F - 48, z: 3.4 }, 500];
    if (t < T.LAND + 150) return [{ x: 640, y: F - 38, z: 3.1 }, 380];
    if (t < T.SET + 500) return [B(4.4, 4, -9), 600];
    // Lines here sit just over the bottom bar: the Boss's face is kept above them (Dec 6 stills).
    if (t < T.L18 - 200) return [{ x: 612, y: F - 46, z: 3.6 }, 800];
    if (t < T.BRISE - 100) return [{ x: WALK_B + 10, y: TOP - 20, z: 3.9 }, 800];
    // He comes up out of his chair into a two-shot, in on him for his line, then wide enough for the shove back down.
    if (t < T.L19 - 150) return [{ x: 614, y: F - 50, z: 3.3 }, 320];
    if (t < T.SHOVE - 120) return [{ x: SP.bossChair - 12, y: F - 54, z: 4.0 }, 400];
    if (t < T.L20 - 200) return [{ x: 614, y: F - 46, z: 3.1 }, 150];
    if (t < T.L21 - 200) return [{ x: WALK_B + 10, y: TOP - 20, z: 3.9 }, 800];
    if (t < T.L22 - 200) return [B(4.4, 4, -2), 800];
    if (t < T.VANISH) return [{ x: 614, y: F - 44, z: mix(3.5, 3.9, span(t, T.L22, T.VANISH)) }, 900];
    if (t < T.SETTLE) return [{ x: 606, y: F - 54, z: 3.2 }, 700];
    // The threat: a slow drift away from him to the left wall, where it's coming from; it ends on createThrough's first framing, so
    // the boom opens on the same picture (docs/cutscenes.md: no cuts between parts).
    return [{ x: 150, y: F - 62, z: 1.9 }, 1500];
  }
  // The Black Case, frame by frame (Dec 6, second pass: no chain, nothing floats). rest: on the table by the Boss's elbow; held: in
  // his near hand by the handle (lifted off the cloth, carried, swung back through the kick), never lower than the table; down: stood
  // on the table at his side while he crouches, until he takes it up again to go. Returns { held, x, y, a }.
  const DOWN = { x: WALK_B - 14, y: TOP - 5.5 * CASE_S, a: 0 };
  function caseAt(t, e) {
    const T = BW.T;
    if (t < T.LIFT) return { held: false, x: CASE_X, y: CASE_REST, a: 0 };
    if (t >= T.CROUCH + 500 && t < T.VANISH - 250) return { held: false, ...DOWN };
    const h = euanHand(e) ?? [e.x + CARRY[0], e.y + CARRY[1]];
    // A small sway from the walk and the kick, none at rest.
    const sway = (e.walkD != null ? Math.sin(e.walkD / 6) * 0.06 : 0) + (e.kick ? -0.18 * e.kick : 0);
    return { held: true, x: h[0] - Math.sin(sway) * CASE_HANG, y: Math.min(h[1] + Math.cos(sway) * CASE_HANG, TOP - 5.5 * CASE_S), a: sway };
  }
  function drawCase(g, cs) {
    // Its shadow on the cloth when it's on or near the table.
    const lift = TOP - 5.5 * CASE_S - cs.y;
    if (lift < 14) oval(g, `rgba(0,0,0,${(0.45 * (1 - lift / 14)).toFixed(3)})`, cs.x, TOP - 0.3, 9 * CASE_S, 1.1);
    caseArt(g, cs.x, cs.y, cs.a, CASE_S);
  }
  // Their guns out at arm's length (the drum gun at the chest, two hands), at his head from the shoulder.
  const muzzle = (m, aim) => {
    const i = MEN.indexOf(m);
    return muzzleOf(m.x, F, -1, aim, aimReach(aim, GUN_K[i]), i === 1 ? 22 : 17);
  };
  const want = (m) => Math.atan2(-15.5, m.x - 1.75 - EU_X);
  // A man's aim at time t (radians, his units): low, coming up on "One more step", kicking with his own shots.
  function aimOf(i, m, t) {
    const up = ease(span(t, T.GUNS + i * 140, T.GUNS + 480 + i * 140));
    let a = mix(1.15, want(m), up);
    for (const s of SHOTS) if (s.m === i && t >= T.GO + s.at && t < T.GO + s.at + 110) a -= 0.09 * (1 - (t - T.GO - s.at) / 110);
    if (i === 2) for (const c of [0, 450, 850]) if (t >= T.CLICK + c && t < T.CLICK + c + 120) a -= 0.03;
    return a;
  }
  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      if (BW_DEV.at && S.t === 0) S.t = S.clock = S.quiet = BW_DEV.at;
      const sp = BW_DEV.hold ? 0 : speed(S.t);
      S.t += dt * sp;
      S.clock += dt * sp;
      const t = S.t;
      const c = S.clock;
      S.bits.step(dt * sp);
      S.K.decay(dt);
      // ---- Music (Dec 6, Adrian: the plane's music made for this room, audio.js speak*) ----
      S.once('m0', 0, () => setSong('speakquiet'));
      S.once('mbuild', T.GO - 5000, () => setSong('speakbuild'));
      S.once('mdrop', T.GO, () => setSong('speakdrop'));
      // Silence while the cards cross the room in slow motion; the heavy one on the first hit.
      S.once('mhush', T.FLICK, () => setSong('none'));
      S.once('mfall', HIT_AT(0), () => setSong('speakfall'));
      // Dec 6 (Adrian: after the kill the music was "so cool ... entertaining", then dropped into "something boring" as he took the case;
      // keep it, or shift slowly; docs/mix.md "Keep what's working"): Cards Down plays on through the case, the hat and the talk, a touch
      // lower under the lines, and fades out with him into the quiet before the wall blows in. (It cut to Back Room at STOOD.)
      S.once('mtalk', T.L18 - 600, () => setSongLevel(0.8, 0.7));
      S.once('mout', T.VANISH, () => setSong('none', 0, 1.8));
      // ---- Sound ----
      for (let k = 0; k * 560 + 350 < T.ARRIVE - 200; k++) S.once(`inst${k}`, 350 + k * 560, () => play('woodstep'));
      S.once('eye', T.EYE, () => (play('glint'), play('drone')));
      S.once('pan', T.PAN, () => play('cloth'));
      S.once('puff', T.PUFF + 900, () => play('cigar'));
      S.once('exhale', T.PUFF + 1900, () => play('exhale'));
      S.once('guns', T.GUNS, () => (play('gunsup'), S.K.kick(0.08)));
      S.once('puff2', T.L4 - 500, () => play('cigar'));
      S.once('tap1', T.TAP + 520, () => play('tick'));
      S.once('tap2', T.TAP + 900, () => play('tick'));
      S.once('cards', T.CARDS + 100, () => (play('riffle'), play('drone')));
      S.once('beat', T.FINGERS, () => play('heartbeat'));
      S.once('wall', T.WALLUP, () => (play('cardburst'), play('whoosh')));
      S.once('burst1', T.GO, () => play('typewriter'));
      S.once('burst2', T.GO + 1250, () => play('typewriter'));
      // Each round: smoke off the muzzle, sparks forward, the case kicked out of the port and bouncing on the floor (Adrian, Nov 17).
      const fired = (s) => {
        const m = MEN[s.m];
        const [mx, my] = muzzle(m, aimOf(s.m, m, t));
        S.bits.burst('puff', mx, my, 2, { v: 40, g: -8, drag: 2.2, life: 1800, s: 0.4, dir: Math.PI, spread: 0.8, c: '#9a9288' });
        S.bits.burst('spark', mx, my, 3, { v: 280, g: 200, life: 110, dir: Math.PI, spread: 0.5, s: 0.5 });
        S.bits.add({ k: 'brass', x: mx + 7, y: my + 2, vx: 30 + Math.random() * 50, vy: -110 - Math.random() * 60, vr: 25 + Math.random() * 20, g: 700, life: 3000 + Math.random() * 1500, floor: F - 1 });
      };
      SHOTS.forEach((s, k) => {
        if (s.m !== 1) S.once(`p${k}`, T.GO + s.at, () => (play('shot'), S.K.kick(0.13), fired(s)));
        else S.once(`d${k}`, T.GO + s.at, () => (S.K.kick(0.045), fired(s)));
        S.once(`h${k}`, T.GO + s.at + FLY, () => {
          if (k % 3 === 0) play('ricochet');
          S.bits.burst('spark', WALL_X - 1, s.y, 4, { v: 150, g: 300, life: 260, dir: 0, spread: 1.8, s: 0.7 });
          // Card dust and a gold fleck off the wall where it stopped.
          S.bits.burst('puff', WALL_X + 1, s.y, 1, { v: 20, g: -4, drag: 2, life: 1200, s: 0.3, c: '#4a4440' });
          if (k % 2) S.bits.burst('drop', WALL_X, s.y, 2, { v: 60, g: 300, life: 700, dir: 0, spread: 2, floor: F - 1, c: 'rgba(201,162,74,.9)' });
        });
        S.once(`r${k}`, T.RAIN + s.drop * 1100 + 420, () => k % 2 === 0 && play('casing'));
      });
      [0, 450, 850].forEach((d, k) => S.once(`click${k}`, T.CLICK + d, () => play('tick')));
      S.once('orbit', T.ORBIT, () => (play('whisper'), play('hum')));
      S.once('flick', T.FLICK, () => (play('cardflick'), play('slowin')));
      // Each man hit hard: the cards burst off him, he's flung right, over the floor and down the drain.
      MEN.forEach((_, i) => {
        const m = { x: hitX(i) };
        S.once(`hit${i}`, HIT_AT(i), () => {
          play('hitbig');
          play('thud');
          S.K.kick(0.38);
          flashAt = S.t;
          S.bits.burst('card', m.x - 4, F - 26, 10, { v: 120, g: 120, drag: 1.4, life: 1400, s: 0.75, vr: 16, w: 6, h: 14, dir: Math.PI, spread: 1.6, floor: F - 1 });
          S.bits.burst('spark', m.x - 6, F - 26, 8, { v: 180, g: 300, life: 300, dir: Math.PI, spread: 1.2, s: 0.8 });
          S.bits.burst('puff', m.x, F - 24, 4, { v: 50, g: -4, drag: 1.4, life: 1200, s: 0.9, w: 10, h: 16, c: '#3a3430' });
        });
        S.once(`fly${i}`, HIT_AT(i) + 60, () => play('whoosh'));
        S.once(`gun${i}`, HIT_AT(i) + 420, () => play('casing'));
        S.once(`fall${i}`, HIT_AT(i) + FLING[i].D + 500, () => play('splash'));
      });
      S.once('slowout', T.FLICK + 900, () => play('slowout'));
      S.once('hop', T.UP, () => (play('thud'), play('scuff'), play('cup'), S.K.kick(0.16)));
      S.once('kick', T.KICK + 60, () => play('whoosh'));
      S.once('hathit', T.HIT, () => (play('thud'), play('cloth'), S.K.kick(0.22)));
      S.once('hatland', T.LAND, () => (play('scuff'), S.bits.burst('puff', 664, F - 2, 3, { v: 30, g: -3, drag: 2, life: 1300, s: 0.45, w: 8, c: '#5a5048' })));
      // The case: the card into the cuff's lock, the cuff springing open, the chain off the leg, the case into his hand, the cuff on.
      S.once('take', T.TAKE, () => play('cloth'));
      S.once('lift', T.LIFT + 80, () => play('scuff'));
      [150, 450].forEach((d, k) => S.once(`fwd${k}`, T.FWD + d, () => play('woodstep')));
      S.once('setdown', T.CROUCH + 480, () => play('thud'));
      S.once('takeup', T.VANISH - 260, () => play('cloth'));
      S.once('card', T.CARD + 250, () => play('cardflick'));
      // The card set on his bare head (Dec 8: no crown under the hat any more).
      S.once('set', POP, () => play('tick'));
      // The threat on its way, and a thump through the left wall with each beat of it.
      S.once('approach', T.SETTLE, () => play('approach'));
      THUMPS.forEach((d, i) => S.once(`thump${i}`, T.SETTLE + d, () => {
        S.K.kick(0.05 + i * 0.035);
        S.bits.burst('drop', 40 + Math.random() * 60, F - 150, 4 + i * 3, { v: 10, g: 160, life: 1600, w: 40, floor: F - 1, c: 'rgba(200,190,170,.6)' });
      }));
      // Up out of his chair; the shove; slammed back down into it, dust shaken off the beam.
      S.once('brise', T.BRISE + 60, () => (play('cloth'), play('woodstep')));
      S.once('shove', T.SHOVE, () => {
        play('whoosh');
        play('hum');
        S.K.kick(0.3);
        const e = euanAt(T.SHOVE);
        const [px, py] = euanHand(e) ?? [e.x + 20, e.y - 25];
        S.bits.burst('puff', px + 2, py, 10, { v: 120, g: -4, drag: 2.4, life: 900, s: 0.55, dir: 0, spread: 0.7, c: '#121014' });
        S.bits.burst('drop', px + 2, py, 12, { v: 160, g: -10, drag: 2, life: 700, dir: 0, spread: 0.9, c: 'rgba(70,64,76,.9)' });
      });
      S.once('slam', T.SLAMMED, () => (play('slam'), play('cup'), S.K.kick(0.32), S.bits.burst('drop', (SP.table[0] + SP.table[1]) / 2, F - 110, 16, { v: 20, g: 90, drag: 1, life: 2200, w: 140, h: 10, floor: F - 1, c: 'rgba(200,190,170,.55)' })));
      S.once('vanish', T.VANISH, () => {
        play('cardburst');
        play('vanish');
        play('whoosh');
        const e = euanAt(T.VANISH - 1);
        S.bits.burst('card', e.x + 10, e.y - 26, 64, { v: 170, g: 45, drag: 1.5, life: 2800, s: 0.9, vr: 14, w: 16, h: 30, floor: F - 1 });
        S.bits.burst('puff', e.x + 8, e.y - 26, 10, { v: 40, g: -6, drag: 1.2, life: 1800, s: 1.2, w: 12, h: 30, c: '#1a1618' });
      });
      if (t >= T.END) {
        S.finish();
        return 'play';
      }
      const e = euanAt(t);
      const [target, tau] = shot(t, e);
      const cam = S.cam(target, tau, dt);
      const firing = t > T.GO && t < T.CEASE + 300;
      S.K.camera(g, cam, c, firing ? 0.7 : 0.35);
      // ---- The room ----
      const slam = t > T.SLAMMED ? Math.exp(-(t - T.SLAMMED) / 260) : 0;
      // The lamps swing a little on his landing and on each thump through the wall.
      const shake = [T.UP, ...THUMPS.map((d) => T.SETTLE + d)].reduce((a, at, i) => a + (t > at ? Math.exp(-(t - at) / 700) * (i ? 0.025 + i * 0.012 : 0.05) : 0), 0);
      const near = Math.abs(e.x - (SP.table[0] + SP.table[1]) / 2);
      const pass = e.y < F - 10 ? Math.max(0, 1 - near / 28) : 0;
      drawRoom(g, S.K, c, { whole: true, swing: 0.1 * slam + shake, wind: pass * 2.4 + slam * 1.5, dim: 1 - pass * 0.55 });
      if (t >= HIT_AT(0) + 420) drawBodies(g, S.K.px, MEN.map((m, i) => t >= HIT_AT(i) + 420));
      // Wine: the Boss's glass, and the one the Illusionist's boot catches (tipped, the wine running off the cloth).
      glass(g, SP.bossChair - 62, TOP + (slam > 0.05 ? -Math.abs(Math.sin(c / 30)) * 2 * slam : 0), 0.6);
      if (kickAt < 0 && t > T.UP && e.x > KICK_X - 7) {
        kickAt = t;
        play('cup');
      }
      if (kickAt >= 0) S.once('pour', kickAt + 160, () => play('pour'));
      if (kickAt < 0) glass(g, KICK_X, TOP, 0.5);
      else {
        const k = ease(span(t, kickAt, kickAt + 280));
        const run = easeOut(span(t, kickAt + 150, kickAt + 1600));
        oval(g, 'rgba(96,10,20,.85)', KICK_X + 4 + run * 8, TOP - 0.2, 2 + run * 10, 0.9);
        if (t < kickAt + 3200 && Math.random() < 0.18) S.bits.add({ k: 'drop', x: KICK_X + 13 + run * 6, y: TOP + 6, vx: 0, vy: 0, g: 500, life: 700, floor: F - 1, c: 'rgba(110,14,24,.9)' });
        g.save();
        g.translate(KICK_X + k * 7, TOP);
        g.rotate(k * Math.PI * 0.5);
        glass(g, 0, 0, 0.5 * (1 - run));
        g.restore();
      }
      // The Black Case: on the table, behind the men on the floor and him on the cloth; in his hand it's drawn with him.
      const cs = caseAt(t, e);
      if (!cs.held && t < T.VANISH) drawCase(g, cs);
      // The empty chair at the table's left end, the one he won't sit in.
      drawWingChair(g, SP.euanChair, -1);
      // ---- His men ----
      MEN.forEach((m, i) => {
        const hit = HIT_AT(i);
        if (t >= hit) {
          const x = hitX(i);
          flung(g, { ...m, x }, i, t - hit, c);
          // His gun out of his hand, spinning down to the floor where he stood (drawBodies keeps it there).
          if (t < hit + 420) {
            const u = (t - hit) / 420;
            const [gx, gy] = gunSpot(m);
            restGun(g, m, mix(x - 12, gx, u), mix(F - 22, gy, u * u) - bump(u) * 8, (1 - u) * 7, ease(span(u, 0.7, 1)));
          }
          return;
        }
        const A = manAct(i, t);
        const aim = aimOf(i, m, t) + A.aim;
        const armed = t >= T.GUNS + i * 140;
        const up = ease(span(t, T.GUNS + i * 140, T.GUNS + 480 + i * 140));
        const P = stand(Math.sin(c / 800 + i));
        manBody(g, m, { f: A.f, t: c + i * 300, pose: { ...P, face: A.face, lean: P.lean + A.lean, tilt: A.tilt }, aim, dx: A.dx, dy: A.dy, reach: armed ? aimReach(aim, A.k * up, A.two, i === 1 ? 3 : 1, A.far) : null, noGun: !armed });
        // His rounds: the flash, the tracer to the cards.
        for (const s of SHOTS) {
          if (s.m !== i) continue;
          const a = T.GO + s.at;
          if (t < a || t > a + FLY) continue;
          const [mx, my] = muzzle(m, aim);
          const u = (t - a) / FLY;
          const x1 = mix(mx, WALL_X, u);
          const y1 = mix(my, s.y, u);
          if (u < 0.5) light(g, '255,214,140', mx, my, 30, 0.9 * (1 - u * 2));
          // The flash itself: a short hot cone out of the barrel with two prongs.
          if (u < 0.3) {
            const k = 1 - u / 0.3;
            g.save();
            g.translate(mx, my);
            g.rotate(Math.atan2(Math.sin(aim), -Math.cos(aim)));
            g.fillStyle = `rgba(255,190,90,${0.85 * k})`;
            g.beginPath();
            g.moveTo(0, -1.6);
            g.lineTo(3 + 6 * k, 0);
            g.lineTo(0, 1.6);
            g.moveTo(0.5, -0.4);
            g.lineTo(2.5 + 2 * k, -3);
            g.lineTo(1.5, 0);
            g.lineTo(2.5 + 2 * k, 3);
            g.lineTo(0.5, 0.4);
            g.fill();
            oval(g, `rgba(255,250,225,${k})`, 1.2, 0, 1.6, 0.9);
            g.restore();
          }
          const v = Math.max(0, u - 0.35);
          line(g, 'rgba(255,236,180,.85)', 0.9, [[mix(mx, WALL_X, v), mix(my, s.y, v)], [x1, y1]]);
        }
      });
      // ---- The Boss ----
      let hand = keyed(BOSS_KEYS, t);
      // His hand shakes with rage from the kick until he finds his voice.
      if (t > T.TAKE && t < T.BRISE) hand = [hand[0] + Math.sin(c / 37) * 0.35, hand[1] + Math.sin(c / 29) * 0.3];
      // The fist pumping through his line.
      if (t > T.L19 && t < T.SHOVE) hand = [hand[0], hand[1] + Math.sin((t - T.L19) / 70) * 1.2];
      // Dec 8 (Adrian): no crown; the hat is off from the kick on, his bare head under it.
      const bare = true;
      const hatOn = t < T.HIT;
      const face = bossFace(t);
      // The cards cross the room in slow motion and he throws his forearms up across his face (Adrian, Nov 17), then lowers them.
      const guard = t < T.FELL + 400 ? ease(span(t, T.FLICK - 250, T.FLICK + 250)) : 1 - ease(span(t, T.FELL + 400, T.FELL + 1100));
      let far = FAR_REST;
      if (guard > 0) {
        far = [mix(FAR_REST[0], 9.5, guard), mix(FAR_REST[1], -31, guard)];
        hand = [mix(hand[0], 8, guard), mix(hand[1], -36.5, guard)];
      }
      const seat = seatedPose();
      // Nov 18 (Adrian): up out of his chair for "Nobody does this to me!", leaning in at him; the Illusionist's palm shoves him back
      // and down into it (thrown back, arms up, then the chair takes him).
      const shove = span(t, T.SHOVE, T.SLAMMED);
      const up = t < T.SHOVE ? ease(span(t, T.BRISE, T.BRISE + 520)) : 1 - easeIn(shove);
      const bossX = SP.bossChair + bump(shove) * 5;
      let bossP = { ...seat, face, lean: seat.lean - 0.12 * guard, tilt: 0.12 * guard };
      if (up > 0) {
        const P = mixPose(seat, { ...stand(), lean: 0.16 }, up);
        bossP = { ...P, face: 'cold', lean: P.lean - 0.45 * bump(shove), tilt: -0.2 * bump(shove) };
        far = t < T.SHOVE ? [mix(FAR_REST[0], 1, up), mix(FAR_REST[1], -16, up)] : [mix(1, -2, bump(shove)), mix(-16, -34, bump(shove))];
        drawWingChair(g, SP.bossChair, 1);
        bossStood(g, bossX, F, -1, { t: c, pose: bossP, bare: true, hatless: true, reach: [far, hand] });
      } else {
        drawWingChair(g, SP.bossChair, 1, (h, f) => {
          h.scale(f, 1);
          bossBody(h, { t: c, bare, hat: hatOn, pose: bossP, reach: [far, hand] });
        });
      }
      const hw = [bossX - hand[0], F + hand[1]];
      // The cigar in his fingers.
      const cig = [hw[0] - 1, hw[1] - 1.5];
      const draw = t > T.PUFF + 1000 && t < T.PUFF + 1900 ? 1 : 0;
      const tip = cigar(g, cig, c, draw);
      // The smoke: a thin ribbon off the ash that curls and breaks up as it climbs, then spreads into haze.
      for (let k = 0; k < 12; k++) {
        const u = (c / 4200 + k / 12) % 1;
        const curl = Math.sin(u * 7 + c / 650 + k * 0.4) * (0.6 + u * 7);
        glow(g, '196,190,182', tip[0] - u * 10 + curl, tip[1] - 1 - u * 54, 1.2 + u * 12, 0.3 * (1 - u) * Math.min(1, u * 10));
      }
      // A fleck of ash now and then.
      if (Math.random() < 0.012) S.bits.add({ k: 'drop', x: tip[0], y: tip[1] + 0.6, vx: (Math.random() - 0.5) * 6, vy: 4, g: 60, drag: 2, life: 1600, floor: F - 1, c: 'rgba(170,164,156,.8)' });
      if (t > T.PUFF + 1900 && t < T.PUFF + 3600) {
        const u = span(t, T.PUFF + 1900, T.PUFF + 3600);
        glow(g, '200,194,186', SP.bossChair - 12 - u * 22, F - 30 - u * 14, 6 + u * 22, 0.3 * (1 - u));
      }
      // Two fingers lifted off the chair's arm.
      const two = t > T.FIRE - 200 && t < T.FIRE + 1400 ? clamp01(1 - Math.hypot(hand[0] - HAND.two[0], hand[1] - HAND.two[1]) / 2.5) : 0;
      if (two > 0) {
        line(g, '#0b0a0a', 1.5, [[hw[0] - 0.6, hw[1] - 1], [hw[0] - 1.4, hw[1] - 1 - 4 * two]]);
        line(g, '#0b0a0a', 1.5, [[hw[0] + 1.2, hw[1] - 1], [hw[0] + 0.9, hw[1] - 1 - 4.4 * two]]);
      }
      // His hat: knocked off his head by the boot, spinning up and over to the floor past his chair, and left there.
      if (!hatOn) {
        const [hx, hy] = bossW(bossHeadAt());
        const on = [hx, hy + HAT_C];
        const down = [664, F - 8.5];
        let p;
        let a = 0;
        if (t < T.LAND) {
          const u = span(t, T.HIT, T.LAND);
          p = [mix(on[0], down[0], easeOut(u)), mix(on[1], down[1], u * u) - 4 * 26 * u * (1 - u)];
          a = TAU * easeOut(u);
        } else {
          const d = t - T.LAND;
          p = down;
          a = 0.22 * Math.sin(d / 45) * Math.exp(-d / 180);
        }
        g.save();
        g.translate(p[0], p[1]);
        g.rotate(a);
        g.scale(-1, 1);
        bossHat(g);
        g.restore();
      }
      // The card set on his bare head, standing up on his hair; it stays.
      if (t >= T.CARD + 300) {
        const eh = [WALK_B + 20, TOP - 25];
        // On his head wherever it goes (he stands and is shoved back down with it on).
        const cs = cardSpot(bossP);
        const at = [bossX - cs[0], F + cs[1]];
        const u = easeIO(span(t, T.CARD + 300, T.SET));
        playingCard(g, { x: mix(eh[0], at[0], u), y: mix(eh[1], at[1], u) - bump(u) * 8, a: mix(1.2, 0.08 - cs[2], u) + (u < 1 ? Math.sin(u * 9) * 0.3 : 0), sq: u < 1 ? Math.max(0.3, Math.abs(Math.cos(u * 5))) : 1, s: 0.85 });
      }
      // ---- The Illusionist ----
      const hand2 = euanHand(e) ?? [e.x + 12, e.y - 20];
      const cards = t < T.FELL ? Array.from({ length: NC }, (_, i) => cardPos(i, t, c, hand2)) : [];
      for (const p of cards) if (p && !p.front) playingCard(g, p);
      // Telekinesis (Adrian, Nov 18: it didn't read as floating): a dark aura holds him up from the orbit until he's set down on the
      // table, through it on the way: a smoky dark glow, motes circling him, ash rising off his coat, smoke pouring from under his feet.
      const aura = t < T.UP ? clamp01(liftOf(t) / LIFT) * (1 - span(t, T.UP - 400, T.UP)) : 0;
      const motes = (front) => {
        for (let k = 0; k < 18; k++) {
          const ph = k * 2.39 + (c / (520 + (k % 5) * 90)) * (k % 2 ? 1 : -1);
          const s = Math.sin(ph);
          if (s > 0 !== front) continue;
          const x = e.x + 2 + Math.cos(ph) * (13 + (k % 4) * 3);
          const y = e.y - 4 - ((k * 7) % 13) * 3.4 + s * 2.5 + Math.sin(c / 300 + k) * 1.5;
          oval(g, k % 3 ? `rgba(18,14,22,${0.85 * aura})` : `rgba(100,94,108,${0.7 * aura})`, x, y, 1.1 + (k % 3) * 0.35, 0.8 + (k % 2) * 0.3);
        }
      };
      if (aura > 0.02 && t < T.VANISH) {
        glow(g, '8,6,10', e.x + 2, e.y - 24, 30, 0.5 * aura, 36);
        glow(g, '0,0,0', e.x + 2, e.y + 2, 15, 0.55 * aura, 5);
        motes(false);
        let n = (dt * sp * 1.8 * aura) / 16;
        for (; n > 0; n--) {
          if (n < 1 && Math.random() > n) break;
          const r = Math.random;
          if (r() < 0.5) S.bits.add({ k: 'puff', x: e.x + 2 + (r() - 0.5) * 12, y: e.y + 1, vx: (r() - 0.5) * 16, vy: 8 + r() * 8, g: -26, drag: 1.4, life: 1300 + r() * 500, s: 0.3 + r() * 0.35, c: r() < 0.5 ? '#0e0c10' : '#2c2830' });
          else S.bits.add({ k: 'drop', x: e.x + 2 + (r() - 0.5) * 20, y: e.y - 6 - r() * 40, vx: (r() - 0.5) * 6, vy: -8 - r() * 10, g: -14, life: 900 + r() * 600, c: r() < 0.5 ? 'rgba(14,12,16,.9)' : 'rgba(90,84,96,.85)' });
        }
      }
      if (t < T.VANISH) {
        // His shadow left on the floor while he floats.
        const up = t < T.UP ? F - e.y : 0;
        if (up > 0.5) oval(g, `rgba(0,0,0,${0.3 * Math.max(0, 1 - up / 30)})`, e.x + 2, F - 0.5, Math.max(3, 8 - up * 0.15), 1.1);
        drawEuan(g, e, c);
        // The case in his hand, then hanging off the cuff on his wrist.
        if (cs.held) drawCase(g, cs);
        if (aura > 0.02) motes(true);
        // The shove: dark ripples off his palm across to the Boss.
        if (t > T.SHOVE - 40 && t < T.SHOVE + 460) {
          const [px, py] = euanHand(e) ?? [e.x + 20, e.y - 25];
          for (const d of [0, 0.25, 0.5]) {
            const v = clamp01((span(t, T.SHOVE - 40, T.SHOVE + 460) - d) / (1 - d));
            if (v <= 0 || v >= 1) continue;
            g.strokeStyle = `rgba(12,10,14,${0.7 * (1 - v)})`;
            g.lineWidth = 0.6 + 2.2 * (1 - v);
            g.beginPath();
            g.ellipse(px + 2 + 16 * v, py, 2 + 5 * v, 4 + 16 * v, 0, -1.25, 1.25);
            g.stroke();
          }
        }
      }
      // The dark he stands in, lifting as they talk; light enough at the open that his face reads.
      const dark = 0.45 * (1 - ease(span(t, T.PAN, T.L3)));
      if (dark > 0) {
        glow(g, '0,0,0', EU_X + 2, F - 30, 60, dark, 56);
      }
      // Rounds hanging in the cards, then sliding out and down to the floor.
      for (const s of SHOTS) {
        const hitAt = T.GO + s.at + FLY;
        if (t < hitAt) continue;
        const drop = T.RAIN + s.drop * 1100;
        let y = s.y;
        let x = WALL_X - 1.5 + s.dx;
        if (t > drop) {
          const k = (t - drop) / 1000;
          x -= Math.min(4, k * 16);
          y = Math.min(F - 1.2, s.y + 0.5 * 700 * k * k);
        }
        oval(g, '#b88a3a', x, y, 1.3, 0.8);
        g.fillStyle = 'rgba(255,240,200,.7)';
        g.fillRect(x - 0.5, y - 0.6, 0.8, 0.4);
      }
      for (const p of cards) if (p && p.front) playingCard(g, p);
      // A flicker on the card wall under fire.
      if (firing) light(g, '255,214,140', WALL_X, F - 32, 22, 0.12 + 0.1 * Math.random(), 30);
      // Smoke from the barrels.
      if (firing && Math.random() < 0.4) {
        const m = MEN[Math.floor(Math.random() * 3)];
        S.bits.add({ k: 'puff', x: m.x - 20, y: F - 20, vx: -10 - Math.random() * 10, vy: -8, g: -4, drag: 0.8, life: 2600, s: 0.8, c: '#8a8278' });
      }
      S.bits.draw(g);
      // Gun smoke hanging over their end of the room, thickening through the fire and thinning out slowly after.
      const haze = clamp01((t - T.GO) / 2600) * (1 - clamp01((t - T.CEASE - 2000) / 8000));
      if (haze > 0) for (let k = 0; k < 4; k++) glow(g, '150,142,132', 560 + k * 55 + Math.sin(c / 2300 + k * 1.7) * 12, F - 24 - (k % 2) * 10 + Math.sin(c / 1700 + k) * 3, 60, 0.13 * haze, 24);
      const black = (t < 1200 ? 1 - ease(t / 1200) : 0) + 0.6 * ease(span(t, T.SETTLE + 600, T.END));
      // The lens (docs/cutscenes.md): a warm grade toward the lamps, under the kit's vignette and grain.
      S.K.world(g);
      drawGrade(g, view, '#f4e6d0', 0.85);
      S.K.post(g, view, { black, bars: 1, vig: 1, grain: 0.06, flash: 0.2 * Math.max(0, 1 - (t - flashAt) / 160) });
      S.subs(g, view, BW.subs);
      return 'play';
    },
    skip: () => S.finish(),
    playing: () => false,
    pad: () => false,
    close() {},
  };
}
// Dev: `?campaign=1&lastcall=behind&at=ms&hold=1` starts at that story moment and holds there (stills).
const BW_DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'behind' ? { at: Number(p.get('at')) || 0, hold: p.has('hold') } : { at: 0, hold: false };
  } catch {
    return { at: 0, hold: false };
  }
})();
const bumpDoor = (u) => (u < 0.3 ? easeOut(u / 0.3) : u < 0.7 ? 1 : 1 - ease((u - 0.7) / 0.3));

// ======================================================================================================================================
// THROUGH THE WALL
// ======================================================================================================================================
// Fifth pass (Adrian, Nov 17): the boom, then you come out of the smoke on the breach's sill, a jump, a double jump and a dash over the
// cistern onto the floor, a landing, the pistol up and sweeping like a man clearing a room; a slow walk to the table's near end while he
// talks. He never leaves his chair. Two of his men come through the hole behind you; you turn and put them both into the cistern. Then
// you stand by the Illusionist's chair at your end of his table (Adrian, Nov 17, later: no sitting), your pistol on him down its length.
// The talk; he flicks the card off his head, gets up, picks his hat off the floor and puts it on; two more lines; the card. The fight
// starts you both where the film left you.
const TW = (() => {
  const L = timeline();
  L.beat('BOOM', 0);
  L.beat('OUT', 1700);
  L.after('JUMP', 520);
  L.after('LANDED', 1180);
  L.after('RISE', 450);
  // Dec 8 (Adrian): you open the talk, the pistol on him as you come in; he carries on as if you'd asked him nicely.
  L.say('L0', '', 'Hands up.', 250);
  L.say('L1', 'The Boss', 'Everybody wants something from me tonight.', 500);
  L.say('L2', 'The Boss', 'So what do you want?', 400);
  L.after('MEN', 200);
  // They come through, see you, guns up at you; you fire first (Adrian, Nov 18). Dec 8 (Adrian: faster): a double tap before the
  // second has his gun up, no slow motion.
  L.after('SHOT1', 1050);
  L.after('SHOT2', 170);
  L.after('BACK', 900);
  L.after('SIT', 300);
  L.after('SAT', 700);
  // Dec 8 (Adrian: "The case?" / "You're too late.", the rest reworked; the exchange approved by him, his wording now). The
  // Illusionist took it.
  L.say('L3', '', 'The case?', 300);
  L.after('FACE', 0);
  L.say('L4', 'The Boss', 'You’re too late.', 900);
  L.say('L4B', 'The Boss', 'Your friend in the top hat walked out with it.', 300);
  L.say('L4C', '', 'He’s no friend of mine.', 350);
  L.say('L5', 'The Boss', 'Then you walked a long way for nothing, kid.', 400, 200);
  L.after('FLICK', 400);
  L.after('RISEB', 350);
  L.after('WALKB', 600);
  L.after('BEND', 900);
  L.after('UPB', 500);
  L.after('LIFT', 400);
  L.after('HATON', 500);
  L.after('TURN', 300);
  L.say('L6', '', 'You’re still here.', 500);
  L.say('L7', 'The Boss', 'I’ve still got my hands, kid.', 400, 300);
  L.after('CARD', 300);
  L.after('END', 3000);
  // The slow walk to the table's near end.
  L.T.ARRIVE = L.T.RISE + 3400;
  return L;
})();
// Where the film leaves you both (campaign.js start): the same distance either side of the floor's middle (515, Adrian, Nov 18: equal
// spawns), you by the Illusionist's chair, him by his hat past his. You stop at WAIT_X after the walk in, a step on with your line, another
// with your last (YOU_MID, YOU_END).
const YOU_END = 380;
const YOU_MID = 366;
const LAND_X = 310;
const WAIT_X = 352;
const HAT_AT = [664, F - 8.5];
const BOSS_END = 650;
// ms into "I've still got my hands, kid." his pistol comes out (his open hands shown before it).
const DRAW = 1100;
// Your way in: along the sill, off it, a double jump, the dash, the drop, then the walk. Up to RISE it's drawn on the game's own body
// (game: film.js gameBody, Nov 28, Adrian: the new dash and double jump here), which plays the launch, the second jump's flip, the air
// dash's tucked flip and the landing from the path; j is the jumps left, run holds the run's speed along the sill.
function throughYou(t) {
  const T = TW.T;
  const air = { f: 1, ground: false, j: 0, game: true };
  if (t < T.JUMP) {
    const u = span(t, T.OUT, T.JUMP);
    return { ...air, x: mix(-30, 22, u), y: SP.SILL, ground: true, j: 2, run: 6.5 };
  }
  const j = t - T.JUMP;
  if (j < 380) {
    const u = j / 380;
    return { ...air, x: mix(22, 110, u), y: SP.SILL - 62 * easeOut(u), j: 1, vy: u < 0.12 ? -12 : undefined };
  }
  if (j < 700) {
    const u = (j - 380) / 320;
    return { ...air, x: mix(110, 196, u), y: 342 - 42 * easeOut(u) };
  }
  if (j < 880) {
    const u = (j - 700) / 180;
    return { ...air, x: mix(196, 306, easeOut(u)), y: 300 + 4 * u, dash: true };
  }
  if (j < 1180) {
    const u = (j - 880) / 300;
    return { ...air, x: mix(306, LAND_X, u), y: mix(304, F, easeIn(u)) };
  }
  if (t < T.RISE) return { ...air, x: LAND_X, y: F, ground: true, j: 2 };
  if (t < T.ARRIVE) {
    const u = span(t, T.RISE + 300, T.ARRIVE);
    const x = mix(LAND_X, WAIT_X, u);
    return { x, y: F, walkD: u > 0 && u < 1 ? x - LAND_X : null };
  }
  // After the shots you stand, pistol on him (Adrian, Nov 17, later: no sitting, not on the chair either), a slow step on him with each
  // of your lines (Nov 18).
  for (const [a, b, x0, x1] of [[T.L3 + 250, T.L3 + 1350, WAIT_X, YOU_MID], [T.L6 + 150, T.L6 + 1250, YOU_MID, YOU_END]]) {
    if (t >= a && t < b) {
      const x = mix(x0, x1, easeIO(span(t, a, b)));
      return { x, y: F, walkD: x - LAND_X };
    }
  }
  return { x: t < T.L3 + 250 ? WAIT_X : t < T.L6 + 150 ? YOU_MID : YOU_END, y: F };
}
// Which way you face: on him, round to the hole when his men come, back on him.
const throughFace = (t) => {
  const T = TW.T;
  if (t < T.MEN + 500) return 1;
  if (t < T.BACK) return mix(1, -1, ease(span(t, T.MEN + 500, T.MEN + 750)));
  return mix(-1, 1, ease(span(t, T.BACK, T.BACK + 250)));
};
// Your aim while you clear the room: high, low, the far corners (frame() aims you at him and his men from there on).
function throughAim(t) {
  const T = TW.T;
  if (t < T.RISE) return 0.25;
  return mix(0.25, 0, ease(span(t, T.RISE, T.RISE + 400))) + Math.sin((t - T.RISE) / 520) * 0.22 * (1 - span(t, T.ARRIVE - 900, T.ARRIVE));
}
// His two men: out of the hole you blew, behind you, onto the sill one after the other, guns low. Nov 18 (Adrian: they looked unreal):
// each stops dead on seeing you (a jolt back, eyes wide, the far hand up), then his gun comes up at you at arm's length; you fire first.
// The second flinches as the first is hit, his gun wavering, and brings it back on you just too late. Shot, they pitch off the sill into
// the cistern.
function throughMan(k, t) {
  const T = TW.T;
  const out = T.MEN + k * 350;
  const shotAt = k ? T.SHOT2 : T.SHOT1;
  const x0 = -44;
  // The first out goes furthest, so the second never walks through him.
  const stand = k ? 8 : 24;
  if (t < out) return null;
  if (t < shotAt) {
    const u = Math.min(1, (t - out) / 650);
    const x = mix(x0, stand, easeOut(u));
    const s = t - out - 650;
    const jolt = s > 0 ? bump(span(s, 0, 300)) : 0;
    const up = ease(span(s, 200, 480));
    const flinch = k && t > T.SHOT1 + 40 ? bump(span(t, T.SHOT1 + 40, T.SHOT2 - 40)) : 0;
    return { x, y: SP.SILL, walking: u < 1, walkD: x - x0, up, jolt, flinch, hit: 0 };
  }
  // The round snaps him back (away from you), his knees go, and he folds forward off the sill's lip into the cistern.
  const s = (t - shotAt) / 1000;
  const x = stand - 7 * easeOut(Math.min(1, s / 0.12)) + 90 * Math.max(0, s - 0.28) ** 1.4;
  const y = SP.SILL + (x > SP.WL[1] + 4 ? 900 * Math.max(0, s - 0.72) ** 2 : 0);
  const rot = s < 0.2 ? -0.35 * easeOut(Math.min(1, s / 0.12)) : mix(-0.35, 1.7, ease(span(s, 0.2, 0.85)));
  return { x, y, hit: s || 0.001, rot, stand };
}
export function createThrough(name, onDone) {
  const S = base(onDone);
  const T = TW.T;
  const who = name || 'You';
  TW.subs.forEach((s) => s.who === '' && (s.who = who));
  const fell = [false, false];
  const youGame = gameBody(73);
  let plunk = 0;
  // Slow motion over the blast, easing back to full speed.
  // Dec 8 (Adrian: faster): no slow motion for his two men any more.
  const speed = (t) => {
    if (t < 1700) return t < 900 ? 0.28 : mix(0.28, 1, ease((t - 900) / 800));
    return 1;
  };
  const B = (z, dx = 0, dy = 0) => ({ x: SP.bossChair - 12 + dx, y: F - 38 + dy, z });
  // Down the table: both of you in frame, whoever talks.
  const TABLE = { x: (YOU_END + BOSS_END) / 2, y: F - 46, z: 2.2 };
  function shot(t) {
    const you = throughYou(t);
    if (t < 900) return [{ x: 150, y: F - 62, z: 1.9 }, 0];
    if (t < T.OUT - 150) return [B(3.8), 300];
    if (t < T.LANDED + 500) return [{ x: Math.max(120, you.x + 50), y: Math.min(you.y, F) - 34, z: 2.3 }, 200];
    if (t < T.L1 - 120) return [{ x: you.x + 30, y: F - 40, z: 3.2 }, 350];
    if (t < T.L2 - 150) return [B(3.9), 320];
    if (t < T.MEN + 450) return [TABLE, 500];
    // On the two out of the smoke, their guns coming up at you; wide for your shots.
    if (t < T.SHOT1 - 250) return [{ x: 70, y: SP.SILL - 34, z: 3.0 }, 280];
    if (t < T.SHOT2 + 700) return [{ x: 200, y: F - 46, z: 2.2 }, 200];
    if (t < T.L3 - 150) return [{ x: WAIT_X + 18, y: F - 44, z: 3.4 }, 350];
    if (t < T.L4 - 150) return [TABLE, 400];
    // Dec 12 (Adrian: on "He's no friend of mine" you talk off screen): close on him for his two lines, then back down the table to
    // both of you for yours, held wide; only a slow, slight move in as he bends for his hat.
    if (t < T.L4C - 300) return [B(mix(4.0, 4.3, span(t, T.L4, T.L4C))), 400];
    if (t < T.BEND - 300) return [{ x: 492, y: F - 46, z: 2.15 }, 450];
    if (t < T.HATON + 400) return [{ x: 605, y: F - 45, z: 2.5 }, 1100];
    if (t < T.L7 - 100) return [TABLE, 400];
    // In on him for the draw.
    if (t < T.CARD) return [{ x: BOSS_END - 10, y: F - 34, z: 3.4 }, 420];
    return [{ x: 516, y: 345, z: 1.5 }, 900];
  }
  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      const sp = speed(S.t);
      S.t += dt * sp;
      S.clock += dt * sp;
      const t = S.t;
      // Nov 28 (Adrian: some bricks should go into the hole by the wall): rubble still above the floor over the cistern falls on past it
      // to the water, splashes and goes; past the cistern it lands on the floor.
      for (const b of S.bits.bits) {
        if (b.k !== 'brick' && b.k !== 'chip') continue;
        const over = b.x > SP.gap1[0] + 3 && b.x < SP.gap1[1] - 3;
        if (b.y < F - 3) b.floor = over ? SP.WATER : b.k === 'brick' ? F - 2 : F - 1;
        if (b.floor === SP.WATER && b.y >= SP.WATER - 1) {
          b.t = b.life;
          if (b.k === 'brick') {
            S.bits.burst('drop', b.x, SP.WATER, 4, { v: 70, g: 500, life: 600, c: 'rgba(170,200,200,.7)' });
            if (S.clock - plunk > 220) (play('splash'), (plunk = S.clock));
          }
        }
      }
      S.bits.step(dt * sp);
      S.K.decay(dt);
      S.once('boom', 0, () => {
        play('dropblast');
        play('cratefall');
        S.K.kick(0.9);
        // The wall in pieces: brick from the breach out over the cistern, dust rolling after it.
        // Nov 17 (Adrian: flat tiles): the wall's own bricks, whole, halves and broken, in its shades (cellar.js brickFill's), then grit.
        for (let i = 0; i < 70; i++) {
          const k = 0.78 + Math.random() * 0.3;
          const hue = Math.random();
          const [r, gg, b] = hue < 0.07 ? [44, 30, 24] : hue < 0.15 ? [84, 60, 46] : [72, 42, 31];
          S.bits.add({ k: 'brick', x: 10 + Math.random() * 30, y: 320 + Math.random() * 80, vx: 120 + Math.random() * 420, vy: -160 + Math.random() * 200, vr: (Math.random() - 0.5) * 20, s: 1 + Math.random() * 1.1, w: Math.random() < 0.4 ? 0.5 + Math.random() * 0.3 : 1, cut: Math.random() < 0.5 ? Math.random() * 0.8 : 0, g: 700, life: 2600 + Math.random() * 1200, floor: F - 2, c: `rgb(${Math.round(r * k)},${Math.round(gg * k)},${Math.round(b * k)})` });
        }
        for (let i = 0; i < 40; i++) S.bits.add({ k: 'chip', x: 10 + Math.random() * 30, y: 320 + Math.random() * 80, vx: 160 + Math.random() * 380, vy: -200 + Math.random() * 220, vr: (Math.random() - 0.5) * 30, s: 0.25 + Math.random() * 0.4, g: 700, life: 1800, floor: F - 1, c: Math.random() < 0.5 ? '#6a4a34' : '#3a2a20' });
        S.bits.burst('puff', 30, 360, 12, { v: 140, g: 6, drag: 1.6, life: 4200, s: 2.2, w: 30, h: 80, dir: 0, spread: 1.4, c: '#3e342a' });
      });
      S.once('slowout', 900, () => play('slowout'));
      S.once('rubble', T.OUT + 200, () => play('scuff'));
      S.once('jump', T.JUMP, () => play('hop'));
      S.once('dj', T.JUMP + 380, () => play('hop2'));
      S.once('dash', T.JUMP + 700, () => play('dash'));
      S.once('land', T.LANDED, () => (play('scuff'), play('thud'), S.K.kick(0.12)));
      S.once('up', T.RISE + 100, () => play('cloth'));
      [600, 1500, 2400, 3300].forEach((d, i) => S.once(`s${i}`, T.RISE + d, () => play('step')));
      S.once('men', T.MEN, () => play('scuff'));
      S.once('turn', T.MEN + 500, () => play('cloth'));
      S.once('gunsup', T.MEN + 850, () => play('gunsup'));
      S.once('step1', T.L3 + 500, () => play('step'));
      S.once('step2', T.L6 + 400, () => play('step'));
      S.once('sh1', T.SHOT1, () => (play('shot'), S.K.kick(0.25)));
      S.once('sh2', T.SHOT2, () => (play('shot'), S.K.kick(0.25)));
      S.once('cold', T.FACE + 500, () => play('heartbeat'));
      S.once('flick', T.FLICK, () => play('cardflick'));
      S.once('rise', T.RISEB, () => (play('cloth'), play('woodstep')));
      S.once('pick', T.BEND + 350, () => play('cloth'));
      S.once('haton', T.HATON - 60, () => play('cloth'));
      S.once('draw', T.L7 + DRAW, () => play('cloth'));
      S.once('cock', T.L7 + DRAW + 350, () => play('tick'));
      S.once('card', T.CARD, () => play('sting'));
      if (t >= T.END) {
        S.finish();
        return 'play';
      }
      const [target, tau] = shot(t);
      const cam = S.cam(target, tau, dt);
      S.K.camera(g, cam, S.clock, t < 900 ? 0.2 : 0.5);
      drawRoom(g, S.K, S.clock, { swing: 0.25 * Math.exp(-t / 3000) });
      drawBodies(g, S.K.px);
      // ---- The Boss ----
      // Where his head is, for your pistol.
      let bossHead = [BOSS_END, F - 50];
      if (t < T.RISEB) {
        // In his chair the whole time you come in, the card still on his bare head; it goes at the flick.
        // Nov 18 (Adrian: some life in the talk): his palm out on "Everybody wants something", leaning in on "So what do you want?", in
        // again on "Parker's little brother." and holding there, a finger pointed at you on "You walked a long way to die", back in his
        // chair before he gets up.
        const jolt = Math.exp(-t / 300) * 3;
        const x0 = SP.bossChair + jolt;
        const face = t < T.FACE ? 'menace' : 'cold';
        const flick = t > T.FLICK - 250 ? bump(span(t, T.FLICK - 250, T.FLICK + 150)) : 0;
        const palm = ease(span(t, T.L1 + 100, T.L1 + 500)) * (1 - ease(span(t, T.L1 + 1500, T.L1 + 1900)));
        const point = ease(span(t, T.L5 + 50, T.L5 + 350)) * (1 - ease(span(t, T.FLICK - 650, T.FLICK - 300)));
        const lean = 0.1 * bump(span(t, T.L2 - 200, T.MEN + 600)) + 0.2 * ease(span(t, T.L4 - 300, T.L4 + 900)) * (1 - ease(span(t, T.FLICK - 200, T.RISEB)));
        let nb = [mix(10, 15, palm), mix(-20, -25, palm)];
        nb = [mix(nb[0], 15, point), mix(nb[1], -28, point)];
        const seat = seatedPose();
        const P = { ...seat, face, lean: seat.lean + lean };
        drawWingChair(g, x0, 1, (h, f) => {
          h.scale(f, 1);
          bossBody(h, { t: S.clock, bare: true, pose: P, reach: [[6, -15.5], [mix(nb[0], 5, flick), mix(nb[1], -44, flick)]] });
        });
        if (point > 0.3) {
          const w = [x0 - nb[0], F + nb[1]];
          line(g, '#0b0a0a', 1.5, [[w[0] - 0.8, w[1] - 0.6], [w[0] - 0.8 - 4.4 * point, w[1] - 1.2]]);
        }
        const hs = headSpot(P);
        bossHead = [x0 - hs[0], F + hs[1]];
        const cs = cardSpot(P);
        if (t < T.FLICK) playingCard(g, { x: x0 - cs[0], y: F + cs[1], a: 0.08 - cs[2], sq: 1, s: 0.85 });
        S.once('cardoff', T.FLICK, () => S.bits.add({ k: 'card', x: x0 - cs[0], y: F + cs[1], vx: 40, vy: -60, g: 120, drag: 1.2, life: 5000, s: 0.85, vr: 9, floor: F - 1 }));
      } else drawWingChair(g, SP.bossChair, 1);
      // The hat: on the floor where it landed, then in his hand, then on.
      let hatAt = t < T.BEND + 350 ? { x: HAT_AT[0], y: HAT_AT[1], f: -1, a: 0 } : null;
      if (t >= T.RISEB) {
        let x = SP.bossChair;
        let f = -1;
        let P;
        let walkD;
        let reach = null;
        let gun = null;
        let aim = null;
        if (t < T.WALKB) P = mixPose(seatedPose(), stand(), ease(span(t, T.RISEB, T.WALKB)));
        else if (t < T.BEND) {
          // A few steps past his chair to the hat, turned toward it.
          const u = span(t, T.WALKB, T.BEND);
          // Turns are quick (Adrian, Nov 17: a slow flip reads as a squashed spin).
          f = mix(-1, 1, ease(span(t, T.WALKB, T.WALKB + 90)));
          x = mix(SP.bossChair, BOSS_END, ease(u));
          walkD = x - SP.bossChair;
        } else if (t < T.LIFT) {
          // Down for it and up with it.
          f = 1;
          x = BOSS_END;
          const down = t < T.UPB ? ease(span(t, T.BEND, T.UPB - 100)) : 1 - ease(span(t, T.UPB, T.LIFT));
          P = mixPose(stand(), ST('crouch', 1), down);
          const grab = [HAT_AT[0] - BOSS_END - 1, HAT_AT[1] - F - 3];
          reach = [[-3, -14], t < T.UPB ? [mix(6, grab[0], down), mix(-14, grab[1], down)] : [mix(9, grab[0], down), mix(-20, grab[1], down)]];
        } else if (t < T.HATON) {
          // The hat up onto his head, his head bowed down into it (Adrian, Nov 17).
          f = 1;
          x = BOSS_END;
          const u = ease(span(t, T.LIFT, T.HATON));
          const bow = ease(span(t, T.LIFT, T.LIFT + 300));
          P = { ...stand(), lean: 0.16 * bow, tilt: 0.32 * bow };
          reach = [[-3, -14], [mix(9, 8, u), mix(-20, -44.5, u)]];
        } else {
          // On; his head comes back up; back round to face you, quickly. On "I've still got my hands" the pistol comes out from under
          // the coat and stays low at his side (Adrian, Nov 17: ready for the fight).
          x = BOSS_END;
          f = mix(1, -1, ease(span(t, T.TURN - 40, T.TURN + 50)));
          const bow = 1 - ease(span(t, T.HATON, T.HATON + 350));
          P = { ...stand(Math.sin(S.clock / 600) * 0.5), lean: 0.16 * bow, tilt: 0.32 * bow };
          // Nov 18: on "I've still got my hands" he shows them, open, then draws.
          const go = T.L7 + DRAW;
          const show = ease(span(t, T.L7 + 100, T.L7 + 450)) * (1 - ease(span(t, go - 300, go - 60)));
          if (t < go && show > 0) reach = [[mix(-3, 7, show), mix(-14, -29, show)], [mix(4, 11, show), mix(-17, -28, show)]];
          else if (t >= go && t < go + 280) reach = [[-3, -14], [mix(4, -1, ease(span(t, go, go + 200))), mix(-17, -15, ease(span(t, go, go + 200)))]];
          else if (t >= go + 280) {
            gun = PISTOL;
            aim = mix(1.3, 0.55, ease(span(t, go + 280, go + 700)));
          }
        }
        if (P) P = { ...P, face: 'cold' };
        const hatless = t < T.HATON;
        bossStood(g, x, F, f, { t: S.clock, pose: P, walkD, face: 'cold', reach, hatless, gun, aim });
        bossHead = [x, F - 50];
        if (reach && t >= T.BEND + 350 && t < T.HATON) {
          const hand = reach[1];
          hatAt = { x: x + f * hand[0], y: F + hand[1] - 5, f, a: -0.2 * f };
        }
      }
      if (hatAt) {
        g.save();
        g.translate(hatAt.x, hatAt.y);
        g.rotate(hatAt.a);
        g.scale(hatAt.f, 1);
        bossHat(g);
        g.restore();
      }
      // ---- You ----
      const y = t > T.OUT ? throughYou(t) : null;
      let aim = throughAim(t);
      // Nov 18: from the landing the pistol is out at arm's length, both hands while you clear the room and shoot, one on him after.
      let R;
      let muzzle = null;
      drawWingChair(g, SP.euanChair, -1);
      if (y) {
        const f = throughFace(t);
        const at = (tx, ty, s) => Math.atan2(ty - (F - 28.5), s * (tx - (y.x + s * 1.75)));
        if (t >= T.ARRIVE) {
          if (t > T.MEN + 600 && t < T.BACK) aim = at((t < T.SHOT1 + 90 ? 24 : 8) + 2, SP.SILL - 26, -1);
          else aim = at(bossHead[0], bossHead[1], 1);
        } else if (t >= T.RISE) aim = mix(aim, at(bossHead[0], bossHead[1], 1), ease(span(t, T.L0 - 250, T.L0 + 100)));
        for (const s of [T.SHOT1, T.SHOT2]) if (t > s && t < s + 300) aim -= 0.18 * Math.exp(-(t - s) / 70);
        // Your gun stays in the game's own hold (at the shoulder since Dec 14, Adrian); R only places the muzzle.
        // Dec 12 (Adrian): on "Hands up." the pistol goes out at arm's length on him, as on Area 4's ledge (createLedge), until you turn
        // for his men; the game's hold the rest of the time.
        const ext = ease(span(t, T.L0 - 250, T.L0 + 100)) * (1 - ease(span(t, T.MEN + 300, T.MEN + 550)));
        const P = y.walkD == null ? { ...stand(Math.sin(S.clock / 700) * 0.5), face: 'cold' } : undefined;
        let reach;
        if (t >= T.RISE) R = aimReach(aim, 0);
        if (R && ext > 0.01) {
          const sh = shoulderOf(P ?? walkPose(y.walkD));
          reach = aimReach(aim, 0, 0, 1, lerpP(HANG, [4, -16], ext));
          reach[1] = lerpP(reach[1], [sh[0] + Math.cos(aim) * 14, sh[1] + Math.sin(aim) * 14], ext);
          R = reach;
        }
        if (R) muzzle = muzzleOf(y.x, F, f < 0 ? -1 : 1, aim, R, 17);
        if (y.game) youGame(g, y, { ...throughYou(Math.max(T.OUT, t - 16)), t: t - 16 }, t);
        else hero(g, y.x, y.y, { f, P, walkD: y.walkD, aim, reach, face: 'cold', st: KIT }, S.clock);
        for (const s of [T.SHOT1, T.SHOT2]) if (muzzle && t > s && t < s + 90) light(g, '255,230,170', muzzle[0], muzzle[1], 26, 1);
      }
      // ---- His two men, behind you ----
      for (const k of [0, 1]) {
        const m = throughMan(k, t);
        if (!m) continue;
        if (m.y > SP.WATER - 6) {
          if (!fell[k]) {
            fell[k] = true;
            // Dec 8 (Adrian: too loud): far down and off to the left, quiet.
            playAt('bigsplash', -0.5, 0.22);
            S.bits.burst('drop', m.x, SP.WATER, 14, { v: 120, g: 500, life: 900, c: 'rgba(170,200,200,.8)' });
          }
          continue;
        }
        const man = { x: m.x, y: m.y, id: 10 + k, gun: k ? 'd' : 'p' };
        if (!m.hit) {
          // His gun at your chest from his shoulder, waving up while he flinches; the drum gun at the chest in two hands.
          const yx = y ? y.x : WAIT_X;
          const a = mix(0.9, Math.atan2(F - 28 - (SP.SILL - 28.5), yx - (m.x + 1.75)), m.up) - 0.4 * m.flinch;
          const kk = m.up * (k ? 0.55 : 1) * (1 - 0.35 * m.flinch);
          const far = m.jolt > 0.02 ? [mix(HANG[0], 8, m.jolt), mix(HANG[1], -30, m.jolt)] : null;
          const P0 = stand();
          const P = m.walking ? undefined : { ...P0, face: m.jolt + m.flinch > 0.05 ? 'alarm' : 'menace', lean: P0.lean - 0.16 * m.jolt - 0.14 * m.flinch, tilt: -0.1 * m.flinch };
          manBody(g, man, { f: 1, t: S.clock, walkD: m.walking ? m.walkD : undefined, pose: P, aim: a, dy: -3 * m.jolt, reach: aimReach(a, kk, k ? 1 : 0, k ? 3 : 1, far) });
        } else manBody(g, man, { f: 1, t: S.clock, pose: { ...ST('tumble'), face: 'shut' }, rot: m.rot, noGun: true });
      }
      // Your rounds: a flash at the muzzle, a tracer across the room, the hit on him (spark and dust thrown back the way it went).
      for (const k of [0, 1]) {
        const at = k ? T.SHOT2 : T.SHOT1;
        if (t < at || t > at + 140 || !muzzle) continue;
        const [mx, my] = muzzle;
        const tx = (k ? 8 : 24) + 3;
        const ty = SP.SILL - 24;
        const u = Math.min(1, (t - at) / 60);
        const k2 = 1 - (t - at) / 140;
        g.save();
        g.translate(mx, my);
        g.rotate(Math.atan2(ty - my, tx - mx));
        g.fillStyle = `rgba(255,190,90,${0.9 * k2})`;
        g.beginPath();
        g.moveTo(0, -1.8);
        g.lineTo(9 * k2 + 3, 0);
        g.lineTo(0, 1.8);
        g.fill();
        g.restore();
        if (u < 1) {
          const d = Math.hypot(tx - mx, ty - my);
          const a = Math.max(0, u - 60 / d);
          g.strokeStyle = 'rgba(255,236,190,.9)';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(mix(mx, tx, a), mix(my, ty, a));
          g.lineTo(mix(mx, tx, u), mix(my, ty, u));
          g.stroke();
        }
      }
      [T.SHOT1, T.SHOT2].forEach((at, k) => S.once(`impact${k}`, at + 60, () => {
        const x = (k ? 8 : 24) + 3;
        play('hitbig');
        S.bits.burst('spark', x, SP.SILL - 24, 6, { v: 160, g: 300, life: 220, dir: Math.PI, spread: 0.9, s: 0.6 });
        S.bits.burst('puff', x - 2, SP.SILL - 24, 3, { v: 40, g: -4, drag: 1.6, life: 1000, s: 0.6, dir: Math.PI, spread: 0.8, c: '#3a3430' });
      }));
      S.bits.draw(g);
      // Over the cistern's lip: the dark going down, drawn over the falling men.
      g.fillStyle = vgrad(g, F + 20, F + 120, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.92)']]);
      g.fillRect(SP.gap1[0], F + 20, SP.gap1[1] - SP.gap1[0], 120);
      const flash = t < 400 ? 1 - t / 400 : 0;
      S.K.post(g, view, { flash, flashRgb: t < 140 ? '255,248,232' : '255,190,120', bars: 1, vig: 1, grain: 0.06 });
      S.subs(g, view, TW.subs);
      if (t > T.CARD) titleCard(g, view, span(t, T.CARD, T.END - 100), 'AREA 3 · THE WINERY', 'The Boss');
      return 'play';
    },
    skip: () => S.finish(),
    playing: () => false,
    pad: () => false,
    close() {},
  };
}

// ======================================================================================================================================
// HE RUNS
// ======================================================================================================================================
// Dec 12-13 (Adrian's pick "B": he never falls; replaces "The Turning Shelf", where he hauled himself out of the drain he'd just been seen
// falling into). The room ends the fight on the hit that would carry him over (campaign.js `fling`) and the film flies him on from there
// in slow motion: his heels land on the lip, he windmills over the drop, catches it, goes down on one knee (the game's kneel). You never
// move: the pistol on him where you stood. "That's all you had?" The power dies from under the floor (Parker at the basement's main:
// docs/story.md ledger) and you open fire at the game's pistol rate. Third pass, Dec 13 (Adrian: him walking past you unseen was weird,
// you fired too slowly, you vanished at the end without going in; "boss jumps double and lands on the" beam, "dashes, quick, no
// walking", dodging your shots): in the black he goes up by the game's own jump, double jump and air dash onto the hanging beam and
// dashes off it to his door (sim.js movePlayer, the game's body drawing him), each muzzle flash lighting him mid-move with your round
// going under him, behind him or through his dash; he bursts his door open, Area 4's bottle tunnel behind it (basement.js's own bake),
// and is gone along it as your last round sparks off the jamb; you run after him and go in, then black. His: the pick, the list above,
// full black, the open door. Mine, unseen: every shot, timing, pose, number, sound, the line (his to change) and Parker's dark.
// Dev: `?campaign=1&lastcall=out&at=ms&hold=1` starts at that moment and holds there (the moves run up to it); `&lip=l` the cistern's side.
const RO_DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'out' ? { at: Number(p.get('at')) || 0, hold: p.has('hold'), lip: p.get('lip') } : { at: 0, hold: false };
  } catch {
    return { at: 0, hold: false };
  }
})();
const DOOR_MID = (SP.doorR[0] + SP.doorR[1]) / 2;
const SPEAK_MAP_DEF = MAPS.find((m) => m.name === 'The Speakeasy');
// The fight's floors, so your body settles exactly as it did a moment before.
const RO_FLOORS = SPEAK_MAP_DEF.platforms.map((p) => [p.x, p.x + p.w, p.y]);
const FLOOR = SPEAK_MAP_DEF.platforms[0];
// His heels this far in from the edge when he lands on it.
const EDGE_IN = 5;
// The flight: sim.js's gravity (GRAVITY, px a step a step; not exported), the slow motion, its shortest and longest.
const G_STEP = 1.6;
const SLOW = 0.3;
const FLY_MIN = 500;
const FLY_MAX = 1900;
// The windmill on the edge and the drop to his knee.
const TEETER_MS = 1400;
const KNEE_MS = 600;
// Dec 14 (Adrian): "For Parker." replaced, his pick of mine.
const FOR_PARKER = 'That\u2019s all you had?';
const DARK = 0.97;
// Where the lamps' filaments are, for their embers in the black.
const EMBERS = [...SP.lamps.map((x) => [x, SP.beam[2] + 40]), ...SP.sconces.flatMap(([x, y]) => [[x - 8, y - 2], [x + 8, y - 2]])];
// The camera: a critically damped spring (raid.js's follower), w*s capped so it never blows up.
function spring() {
  let c = null;
  const v = { x: 0, y: 0, z: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z']) {
      v[key] += (w * w * (target[key] - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}

// ---------- What's behind his door: Area 4's bottle tunnel ----------
// Dec 13 (Adrian: the stair down "doesn't fit our 2D", and Area 4 starts level, not down a hallway): basement.js's own bake of the
// tunnel's first bays (the brick pier, a rack of bottle ends, its bulb), a little smaller for being further back, in the tunnel's own
// dark (its AMBIENT) with the bulb's warmth; the reveal's shade round the edges. Baked once at the opening's size (speakeasy.js asks).
const IN_X = 150;
const IN_S = 0.82;
let tunnelIn = null;
function tunnelInside(w, h) {
  if (tunnelIn?.w === w && tunnelIn.h === h) return tunnelIn.c;
  const K = 6;
  const span0 = w / IN_S;
  const { c: src, box } = bakeBasement(2.2, IN_X - 20, IN_X + span0 + 20);
  const c = canvas(Math.ceil(w * K), Math.ceil(h * K));
  const g = c.getContext('2d');
  g.scale(K, K);
  g.save();
  g.translate(0, h - 3);
  g.scale(IN_S, IN_S);
  g.translate(-IN_X, 0);
  g.drawImage(src, box[0], box[1], box[2], box[3]);
  g.restore();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = 'rgb(128,100,82)';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  // The tunnel's first bulb (basement.js LAMPS[0]) just above the opening's crown: its pool on the pier and the rack, and on the flags.
  const bx = (LAMPS[0][0] - IN_X) * IN_S;
  light(g, '255,200,130', bx, 4, w * 0.95, 0.42, h * 0.7);
  light(g, '255,190,120', bx, h - 4, w * 0.8, 0.22, 7);
  g.fillStyle = hgrad(g, 0, w, [[0, 'rgba(0,0,0,.5)'], [0.22, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(0, 0, w, h);
  g.fillStyle = vgrad(g, 0, h * 0.3, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, 0, w, h * 0.3);
  tunnelIn = { c, w, h };
  return c;
}
setDoorInside(tunnelInside);
// The film's pictures built ahead (client.js, in a quiet moment of the fight): the room and the tunnel behind the door.
export function warmRunOut() {
  speakPic(PHONE ? 1.5 : 2.4, false, false);
  const c = canvas(2, 2);
  doorLeaf(c.getContext('2d'), ...SP.doorR, 1, 0.55);
}

// ---------- The beats ----------
// Every beat from his flight (x0, y0, vx, vy: where the hit left him) and which lip (side 1 the drain's, -1 the cistern's).
function runOutBeats(fl, side) {
  const R = { side };
  R.landX = side > 0 ? FLOOR.x + FLOOR.w - EDGE_IN : FLOOR.x + EDGE_IN;
  if (fl && fl.y < FLOOR.y - 1) {
    // Steps to come down to the floor's top on his own arc; across in that time to the lip, not past it.
    const dy = FLOOR.y - fl.y;
    R.steps = (-fl.vy + Math.sqrt(fl.vy * fl.vy + 2 * G_STEP * dy)) / G_STEP;
    R.fly = clamp((R.steps / STEPS_PER_SEC) * 1000 / SLOW, FLY_MIN, FLY_MAX);
    R.x0 = fl.x;
    R.y0 = fl.y;
    R.vy = fl.vy;
    R.vx = (R.landX - fl.x) / R.steps;
  } else R.fly = 0;
  R.L = R.fly;
  R.KNEE = R.L + TEETER_MS;
  R.DOWN = R.KNEE + KNEE_MS;
  R.LINE = R.DOWN + 900;
  R.LINE_END = R.LINE + readMs(FOR_PARKER);
  R.BRK = R.LINE_END + 250;
  // His way out, played by the game's own moves (sim.js movePlayer on the fight's floors): off his knee, a jump and the double jump up
  // toward the hanging beam, an air dash onto it, along it, a dash off its end toward his door, down by it. One state a game step.
  R.ESC = R.BRK + 90;
  R.path = escapePath(R.landX, side);
  R.AT_DOOR = R.ESC + (R.path.length - 1) * STEP_MS;
  R.dir = R.path.at(-1).f;
  R.DOOR_GO = Math.max(R.ESC, R.AT_DOOR - 140);
  R.GONE = R.AT_DOOR + IN_MS;
  // Your rounds: the game's pistol (a shot every 8 steps), from the breaker till he's through his door.
  R.shots = [];
  // The first as he springs off his knee, under him; none at him while he's still.
  // The right lip's way out is a moment long: you keep firing after him till the jamb takes the last.
  for (let at = R.ESC + 70; at < Math.max(R.AT_DOOR + 160, R.ESC + 560); at += SHOT_MS) R.shots.push(at);
  R.YOU_GO = R.GONE + 380;
  return R;
}
const STEP_MS = 1000 / STEPS_PER_SEC;
const SHOT_MS = 8 * STEP_MS;
// A round's flight on screen, and its streak's length.
const TRACE_MS = 80;
const TRACE_LEN = 70;
// Through his door: the last of his dash carries him in, out of sight behind the jamb.
const IN_MS = 300;
const IN_D = 44;
// You, through the same door at the end, and the black after you're gone.
const YOU_IN_MS = 420;
// The run he makes, with the keys a player would press: up onto the beam, then off it to his door. The game's dash waits for nothing here.
function escapePath(x0, side) {
  usePlatforms(RO_FLOORS.map(([a, b, top]) => ({ x: a, y: top, w: b - a })));
  const BEAM = SPEAK_MAP_DEF.platforms[2];
  const p = { id: 1, hero: SNIPER, h2: null, gun: PISTOL, x: x0, y: FLOOR.y, f: -side, vx: 0, vy: 0, g: true, j: 2, b: 0, dc: 0, ds: 0, i: 0, n: 0 };
  const out = [{ x: p.x, y: p.y, f: p.f, ground: true, j: 2, dash: false, did: 0 }];
  // Dec 14 (Adrian): from the right lip his door is a step away: no beam, one dash off his knee into it. The left lip keeps the beam.
  let up = side < 0;
  let airDash = false;
  let offDash = false;
  for (let n = 0; n < 150; n++) {
    let k;
    if (up) {
      const tx = BEAM.x + BEAM.w / 2;
      k = tx > p.x ? KEY.RIGHT : KEY.LEFT;
      if (n === 0) k |= KEY.JUMP;
      else if (!p.g && p.j === 1 && p.vy > -2 && !(p.b & KEY.JUMP)) k |= KEY.JUMP;
      else if (!p.g && !p.j && p.vy > 0 && p.y < BEAM.y && Math.abs(tx - p.x) > BEAM.w / 2 - 10 && !airDash) {
        k |= KEY.DASH;
        airDash = true;
      }
      if (p.g && n > 2) up = false;
    } else {
      const dir = Math.sign(DOOR_MID - p.x) || 1;
      k = dir > 0 ? KEY.RIGHT : KEY.LEFT;
      if (n === 0) k |= KEY.DASH;
      const edge = dir > 0 ? BEAM.x + BEAM.w : BEAM.x;
      if (p.g && Math.abs(p.y - BEAM.y) < 2 && Math.abs(edge - p.x) < 40 && !offDash) {
        k |= KEY.DASH;
        offDash = true;
      }
      if (p.g && Math.abs(p.y - FLOOR.y) < 2 && Math.abs(p.x - DOOR_MID) < 34) break;
    }
    p.dc = 0;
    const did = movePlayer(p, k);
    out.push({ x: p.x, y: p.y, f: p.f, ground: p.g, j: p.j, dash: p.ds > 0, did });
  }
  return out;
}
// Where he is on his way out at t (between game steps), and the state the game's body draws from.
function escapeAt(R, t) {
  const u = Math.max(0, (t - R.ESC) / STEP_MS);
  const i = Math.min(R.path.length - 1, Math.floor(u));
  const a = R.path[i];
  const b = R.path[Math.min(R.path.length - 1, i + 1)];
  const k = Math.min(1, u - i);
  return { ...a, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, t: R.ESC + u * STEP_MS };
}
// Him at t, for the film's own body (the flight, the edge, his knee, and his last step through the door); null while the game's body has
// him (the run out).
function runOutBoss(t, R) {
  const side = R.side;
  const into = -side;
  const breath = Math.sin(t / 260) * 0.6;
  const kneel = { ...ST('kneel', 0), face: 'angry' };
  if (t < R.L) {
    const s = (t / R.fly) * R.steps;
    return { x: R.x0 + R.vx * s, y: R.y0 + R.vy * s + 0.5 * G_STEP * s * s, f: into, P: { ...ST('hit', Math.min(5, Math.floor((t / R.fly) * 6))), face: 'angry' } };
  }
  if (t < R.KNEE) {
    // Heels on the edge, his back to the drop: the game's windmill leaning back over it, wild at first, dying away as he catches it.
    const T = ST('teeter', Math.floor((t - R.L) / (60 + 50 * span(t, R.L, R.KNEE))) % 10);
    const calm = ease(span(t, R.L + 500, R.KNEE));
    return { x: R.landX, y: FLOOR.y, f: into, P: { ...mixPose({ ...T, lean: -T.lean * 1.2 }, stand(breath), calm), face: 'angry' } };
  }
  if (t < R.ESC) {
    const u = ease(span(t, R.KNEE, R.DOWN));
    const P = u < 1 ? mixPose(stand(breath), kneel, u) : { ...kneel, hy: kneel.hy + Math.sin(t / 340) * 0.6 };
    return { x: R.landX, y: FLOOR.y, f: into, P: { ...P, face: 'angry' } };
  }
  if (t < R.AT_DOOR) return null;
  // Through the door he's burst open: on along the tunnel, a little smaller for being further in, behind the jamb.
  const u = span(t, R.AT_DOOR, R.GONE);
  const end = R.path.at(-1);
  return { x: end.x + R.dir * IN_D * easeOut(u), y: FLOOR.y - 2 * u, f: R.dir, walkD: IN_D * u, run: true, k: 1 - 0.1 * ease(u), inDoor: true };
}
// Where a round that misses him ends: on along its line from the muzzle to the far wall, the floor or the ceiling, whichever is first.
function roundEnd(mx, my, tx, ty) {
  const dx = tx - mx;
  const dy = ty - my;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  let s = 900;
  if (ux > 0.01) s = Math.min(s, (SP.WR[0] - mx) / ux);
  if (ux < -0.01) s = Math.min(s, (SP.gap1[0] - mx) / ux);
  if (uy > 0.01) s = Math.min(s, (FLOOR.y - 1 - my) / uy);
  if (uy < -0.01) s = Math.min(s, (SP.CROWN + 40 - my) / uy);
  return [mx + ux * s, my + uy * s];
}
// Him in front of his lit doorway: drawn once into a small canvas and darkened over himself (source-atop), so only the light behind
// him shapes him. Reused, never made per frame unless the sharpness changes.
let silC = null;
function backlit(k, draw, a) {
  const W0 = 70;
  const H0 = 84;
  k = Math.round(Math.min(4, Math.max(1, k)) * 4) / 4;
  if (!silC || silC.k !== k) {
    silC = canvas(Math.ceil(W0 * k), Math.ceil(H0 * k));
    silC.k = k;
  }
  const c = silC.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, silC.width, silC.height);
  c.setTransform(k, 0, 0, k, (W0 / 2) * k, (H0 - 8) * k);
  draw(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(16,10,7,${a})`;
  c.fillRect(0, 0, silC.width, silC.height);
  c.globalCompositeOperation = 'source-over';
  return { c: silC, l: -W0 / 2, t: -(H0 - 8), w: W0, h: H0 };
}
// No gun in his hands: he lost it in the fight (the film's body never has one).
const BOSS_GAME = { hero: MAFIA, boss: true, color: MAFIA_RED, isMe: false, label: '', noGun: true };
export function createRunOut(name, onDone, _diff, _how, from = null) {
  // The fight's record plays on into the film (client.js keeps it) and fades with the power.
  const S = base(onDone, false, true);
  const cam = spring();
  // Dev `&lip=l`: the cistern's side. With no fight before it, a knock-back of the dev's own.
  const devL = !from && RO_DEV.lip === 'l';
  const fl = from?.fling ?? (from ? null : devL ? { x: 300, y: FLOOR.y - 26, vx: -6, vy: -5 } : { x: 730, y: FLOOR.y - 26, vx: 6, vy: -5 });
  const bx = fl?.x ?? from?.bx ?? FLOOR.x + FLOOR.w - EDGE_IN;
  const side = fl && Math.abs(fl.vx) > 0.5 ? Math.sign(fl.vx) : bx > FLOOR.x + FLOOR.w / 2 ? 1 : -1;
  const R = runOutBeats(fl, side);
  const me = { x: from?.you?.x ?? (devL ? 560 : 520), y: from?.you?.y ?? F, f: from?.you?.f ?? side };
  const you = gameYou(RO_FLOORS);
  const him = gameBody(1, BOSS_GAME);
  const subs = [{ who: name, text: FOR_PARKER, at: R.LINE, dur: readMs(FOR_PARKER) }];
  let blackAt = -1;
  let flashAt = -1e9;
  let round = null;
  let youIn = -1;
  let c0 = null;
  // You: still where you stood (the game's own slowdown if you were moving), the pistol on him, turning with him as he goes; then after
  // him through his door.
  const move = (t, fdt) => {
    if (youIn >= 0) return;
    const k = t >= R.YOU_GO ? (DOOR_MID > me.x ? KEY.RIGHT : KEY.LEFT) : 0;
    you.step(me, fdt, k, 0);
    if (!k) you.face(Math.sign((t < R.ESC ? R.landX : t < R.AT_DOOR ? escapeAt(R, t).x : DOOR_MID) - me.x) || side);
    // At the opening you go in, as he did.
    if (k && Math.abs(me.x - DOOR_MID) < 16) youIn = t;
  };
  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      if (RO_DEV.at && S.t === 0) {
        for (let u = 0; u < RO_DEV.at; u += 16) move(u, 16);
        S.t = S.clock = S.quiet = RO_DEV.at;
      }
      const fdt = RO_DEV.hold ? 0 : dt;
      S.t += fdt;
      S.clock += fdt;
      const t = S.t;
      S.bits.step(dt);
      S.K.decay(dt);
      // The chase's basement, a piece at a time while the shot holds on your line (Dec 13).
      for (let k = 0; k < 10; k++) S.once(`warm${k}`, R.DOWN + 300 * k, () => warmChase(S.K.px));
      // The fight's lens, as a film camera: the same middle, its zoom over the film's frame scale (client.js speakCam, lastLens).
      if (!c0) {
        const L = from?.lens;
        c0 = L && S.K.B ? { x: L.l + L.w / (2 * L.z), y: L.t + L.h / (2 * L.z), z: L.z / S.K.B.s } : { x: (me.x + bx) / 2, y: F - 50, z: 1.8 };
        cam(c0, 1000, 0);
      }
      move(t, fdt);
      if (youIn >= 0 && blackAt < 0) blackAt = youIn + YOU_IN_MS - 150;
      if (blackAt < 0 && t > R.YOU_GO + 2600) blackAt = t;
      if (blackAt >= 0 && t >= blackAt + 700) {
        S.finish();
        return 'play';
      }
      const b = runOutBoss(t, R);
      const e = t >= R.ESC && t < R.AT_DOOR ? escapeAt(R, t) : null;
      const hx = b?.x ?? e?.x ?? R.landX;
      // Sound.
      S.once('mtalk', 0, () => setSongLevel(0.8, 0.7));
      if (R.fly) S.once('hit', 30, () => play('cloth'));
      S.once('land', R.L, () => {
        play('thud');
        play('scuff');
        S.K.kick(0.14);
        S.bits.burst('chip', R.landX + side * 7, F + 1, 8, { v: 40, g: 520, life: 1000 });
      });
      S.once('grit', R.L + 520, () => {
        play('scuff');
        S.bits.burst('chip', R.landX + side * 7, F + 1, 4, { v: 30, g: 520, life: 900 });
      });
      S.once('knee', R.KNEE + KNEE_MS - 80, () => play('thud'));
      S.once('brk', R.BRK, () => {
        play('breaker');
        play('bulb');
        S.K.kick(0.1);
        // The power goes and the music fades with it (a fade, never a bend: docs/mix.md).
        setSong('none', 0, 1.6);
      });
      // His moves' own sounds, as the game's bodies make them.
      R.path.forEach((s, i) => {
        if (!s.did) return;
        const at = R.ESC + i * STEP_MS;
        if (s.did & DID.JUMP) S.once(`ej${i}`, at, () => play('hop'));
        if (s.did & DID.JUMP2) S.once(`ek${i}`, at, () => play('hop2'));
        if (s.did & DID.DASH) S.once(`ed${i}`, at, () => play('dash'));
        if (s.did & DID.LAND) S.once(`el${i}`, at, () => play('gritland'));
      });
      // Your rounds: each at where he is or a beat behind him; he's past it, over it, or dashing through it (the game's dash lets rounds
      // through). A tracer gone the moment it lands, a spark there.
      R.shots.forEach((at, i) =>
        S.once(`s${i}`, at, () => {
          play('shot');
          you.shot();
          S.K.kick(0.12);
          flashAt = at;
          const mx = me.x + me.f * 35;
          const my = me.y - 29;
          let tx;
          let ty;
          if (at >= R.AT_DOOR) [tx, ty] = [R.dir > 0 ? SP.doorR[1] + 2 : SP.doorR[0] - 2, F - 44];
          else {
            const now0 = escapeAt(R, at);
            const was = escapeAt(R, at - (now0.dash ? 0 : 120));
            [tx, ty] = [was.x, was.y - (now0.dash ? 20 : now0.ground ? 30 : 6)];
          }
          const [ex, ey] = at >= R.AT_DOOR ? [tx, ty] : roundEnd(mx, my, tx, ty);
          round = { at, mx, my, ex, ey };
          S.bits.burst('spark', ex, ey, 8, { v: 80, g: 420, life: 380 });
        }),
      );
      R.shots.forEach((at, i) => S.once(`r${i}`, at + 70, () => i % 2 || play('ricochet')));
      S.once('door', R.DOOR_GO, () => {
        play('thud');
        play('grind');
        S.K.kick(0.12);
      });
      for (let i = 0; i < 6; i++) S.once(`ys${i}`, R.YOU_GO + 140 + i * 220, () => play('step'));
      // The camera: the fight's lens, then with him through the air; on him at the edge; the two of you while he kneels, a slow push for
      // the line; wide for his way out, the beam in it; his door; after you at the end. Spring moves only, no handheld.
      const pair = (a, c, pad, lo, hi) => ({ x: (a + c) / 2, z: clamp(DW / (Math.abs(a - c) + pad), lo, hi) });
      let target;
      let tau;
      if (t < Math.min(250, R.L)) [target, tau] = [c0, 1000];
      else if (t < R.L) [target, tau] = [{ x: mix(c0.x, hx, 0.6), y: F - 52, z: Math.max(c0.z, 2.1) }, 800];
      else if (t < R.DOWN) [target, tau] = [{ x: mix(R.landX, me.x, 0.18), y: F - 46, z: 2.6 }, 1100];
      else if (t < R.LINE) {
        const p = pair(me.x, R.landX, 240, 1.4, 2.4);
        [target, tau] = [{ x: p.x, y: F - 44, z: p.z }, 1500];
      } else if (t < R.BRK) {
        const p = pair(me.x, R.landX, 240, 1.4, 2.4);
        [target, tau] = [{ x: mix(p.x, R.landX, 0.25), y: F - 44, z: p.z + 0.3 }, 3000];
      } else if (t < R.GONE) {
        // Up to the top of his double jump (about 160 over the floor) and the beam, his lip, you and his door all in it.
        // The right lip's way out stays on the floor: no beam to take in.
        const xs = side > 0 ? [R.landX, me.x, DOOR_MID] : [R.landX, me.x, DOOR_MID, 515];
        const p = pair(Math.min(...xs), Math.max(...xs), 360, 1.15, side > 0 ? 2.2 : 1.6);
        [target, tau] = [{ x: p.x, y: side > 0 ? F - 50 : F - 110, z: p.z }, 900];
      } else [target, tau] = [{ x: mix(me.x, DOOR_MID, 0.6), y: F - 48, z: 2.3 }, 1300];
      const c = cam(target, tau, dt);
      S.K.camera(g, c, S.clock, 0);
      const power = t < R.BRK ? 1 : 0;
      const doorU = easeOut(span(t, R.DOOR_GO, R.DOOR_GO + 260));
      const flash = Math.max(0, 1 - (t - flashAt) / 140);
      drawRoom(g, S.K, S.clock, { door: doorU, power });
      drawBodies(g, S.K.px);
      drawWingChair(g, SP.bossChair, 1);
      drawWingChair(g, SP.euanChair, -1);
      const drawHim = (gg, x, y) => bossStood(gg, x, y, b.f, { t: S.clock, pose: b.P, walkD: b.walkD, run: b.run, face: b.P?.face ?? 'cold', reach: b.reach });
      if (b && !b.inDoor) drawHim(g, b.x, b.y);
      if (e) him(g, e, escapeAt(R, t - STEP_MS), e.t);
      if (youIn < 0) you.draw(g, me, S.clock);
      // Full black from the breaker (Adrian), lit by each muzzle flash; a little less once his door's open, so you're seen going to it.
      const base0 = t < R.BRK ? 0 : DARK * easeOut(span(t, R.BRK, R.BRK + 90)) - 0.1 * span(t, R.GONE, R.GONE + 500);
      const dark = Math.max(0, base0 - 0.5 * flash);
      if (dark > 0) {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = `rgba(2,3,6,${dark.toFixed(3)})`;
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        g.restore();
        // The filaments glowing a moment as they cool.
        const ember = 1 - span(t, R.BRK, R.BRK + 1400);
        if (ember > 0) for (const [ex, ey] of EMBERS) light(g, '255,120,50', ex, ey, 5, 0.5 * ember * ember, 3);
      }
      // A round's tracer: a short streak flying from the muzzle to where it lands, gone there (2D gunfights, Dec 6).
      if (round && t - round.at < TRACE_MS) {
        const u = (t - round.at) / TRACE_MS;
        const L = Math.hypot(round.ex - round.mx, round.ey - round.my) || 1;
        const head = Math.min(1, u * 1.15);
        const tail = Math.max(0, head - TRACE_LEN / L);
        line(g, 'rgba(255,232,180,.85)', 0.9, [[mix(round.mx, round.ex, tail), mix(round.my, round.ey, tail)], [mix(round.mx, round.ex, head), mix(round.my, round.ey, head)]]);
      }
      // His door: Area 4's tunnel lit behind it, the light out over the floor in front; him, then you, shaped against it going in.
      if (doorU > 0) {
        const k2 = dark > 0 ? (base0 / DARK) * doorU : 0;
        if (k2 > 0) {
          g.save();
          g.globalAlpha = k2;
          doorLeaf(g, ...SP.doorR, doorU, 0.4);
          g.restore();
          light(g, '255,200,135', DOOR_MID, F - 34, 36, 0.42 * k2, 48);
          light(g, '255,192,120', DOOR_MID, F + 3, 80, 0.3 * k2, 10);
        }
        const inDoor = (draw, x, y, kk, a) => {
          const s = backlit(S.K.B.a * c.z, draw, a);
          g.save();
          g.beginPath();
          g.rect(SP.doorR[0] + 3, SP.doorR[2] + 2, SP.doorR[1] - SP.doorR[0] - 9, F - SP.doorR[2]);
          g.clip();
          g.globalAlpha = doorU;
          g.drawImage(s.c, x + s.l * kk, y + s.t * kk, s.w * kk, s.h * kk);
          g.restore();
        };
        if (b?.inDoor && t < R.GONE) inDoor((gg) => drawHim(gg, 0, 0), b.x, b.y, b.k ?? 1, 0.55);
        else if (e && t >= R.DOOR_GO) {
          const pv = escapeAt(R, t - STEP_MS);
          inDoor((gg) => him(gg, { ...e, x: 0, y: 0 }, { ...pv, x: pv.x - e.x, y: pv.y - e.y }, e.t), e.x, e.y, 1, 0.75);
        }
        if (youIn < 0 && Math.abs(me.x - DOOR_MID) < 50) inDoor((gg) => (gg.translate(-me.x, -me.y), you.draw(gg, me, S.clock)), me.x, me.y, 1, 0.6);
        if (youIn >= 0 && t < youIn + YOU_IN_MS) {
          const u = span(t, youIn, youIn + YOU_IN_MS);
          const yx = me.x + me.f * IN_D * u;
          inDoor((gg) => (gg.translate(-me.x, -me.y), you.draw(gg, me, S.clock)), yx, me.y - 2 * u, 1 - 0.1 * ease(u), 0.6);
        }
      }
      // Your muzzle flash: it lights what's near.
      if (flash > 0.3) {
        const mx = me.x + me.f * 35;
        light(g, '255,230,170', mx, me.y - 29, 26, flash);
        light(g, '255,214,150', mx, me.y - 20, 170, 0.45 * flash, 100);
      }
      S.bits.draw(g);
      const black = blackAt >= 0 ? clamp01((t - blackAt) / 650) : 0;
      const dk = dark / DARK;
      S.K.post(g, view, { black, bars: 1, vig: 0.9 + 0.1 * dk, grain: 0.05 + 0.02 * dk, flash: 0.04 * flash, flashRgb: '255,214,160' });
      S.subs(g, view, subs);
      return 'play';
    },
    skip: () => S.finish(),
    playing: () => false,
    pad: () => false,
    close() {},
  };
}
// ======================================================================================================================================
// THE CHASE
// ======================================================================================================================================
// Fourth pass (Nov 18): the chase is its own file now, chase.js (ten rooms, his moves with what's there, your shots he dodges).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ======================================================================================================================================
// THE CABLE HOUSE (createLedge: the dev link and the chain keep the name `ledge`)
// ======================================================================================================================================
// Nov 18, second pass (Adrian: the story redone; a mockup now, textures and animation later; sunrise like Kalpe's duel, about 6:00). Out of
// the basement he runs the ledge to the cable house and goes straight for Parker's rifle in one of three wooden crates against its wall:
// the first, the second ("Where did I put it?"), a cut to you coming out of the door, back to him at the third: found. A close-up in slow
// motion on the bolt; zoom out, he turns it on you, the laser; you; the two of you wide. He fires and the camera rides the round right to
// left in slow motion; it freezes short of you until you dash (Ken's net lesson's way: `GATES`, a plaque with the key, a ring round you,
// the world dimmed). He works the bolt and fires low: freeze, jump; freeze at the top, jump again (the front flip); you dash on in the air;
// freeze, J: your round takes him in the body, he's thrown back into the snow and the rifle falls out of his hands. You walk to him (hold
// D), the talk; Nov 28 (Adrian: "Snow", then a hard kick): a fistful of snow in your face, he comes up at you, eyes shut you catch him,
// the Parcademy list slips out of his coat onto your boot, you shove him off and kick him out flat over the lip (standoff.js has you
// look for him, then read it). Your dash, jumps and air dash are the game's own (shootPath, film.js gameBody). Adrian's: the hut, three crates and the search, the cut to you, the close-up and reload, the laser, the bullet camera,
// dash / double jump / air dash / J in slow motion with the film frozen for each, the hit and the dropped rifle, the walk, the push,
// sunrise. Mine, unconfirmed: every shot, pose, timing, number, sound and line.
const B_DOOR = (CH.DOOR[0] + CH.DOOR[1]) / 2;
const B_TRIP = -150;
// The three crates against the station's wall, people walk in front of them: [middle x, width, height]. The third is the rifle's.
const CRATES = [[288, 22, 17], [316, 24, 21], [404, 46, 12]];
// How deep a crate is front to back: its lid's height when stood open.
const LID_D = 9;
const B_C1 = 272;
const B_C2 = 300;
const B_AIM = 372;
const B_DOWN = 432;
// Nov 22 (Adrian: after the dash you stood frozen; run at him instead, and start farther back so the run doesn't bring you too close):
// you wait for his first round at Y_STOP, dash to Y_DASH and run on to Y_D1, where his second freezes you for the jump.
// Nov 28 (Adrian: the new dash and jumps here): the game's dash and handspring cover DASH_RUN, so you wait farther back, just out of the
// door, to keep the run at him after it.
const Y_STOP = -350;
const Y_DASH = Y_STOP + DASH_RUN;
const Y_D1 = 90;
const Y_LAND = Y_D1 + 112;
const Y_TO = 392;
const WALK_V = 70;
// The rifle's round, in units a film ms, and how far short of you it freezes; the muzzle past the hand.
const V = 0.55;
const SHORT = 48;
const MUZ_L = 41;
const AIM1 = [Y_STOP + 2, -25];
// Nov 30 (Adrian: the laser was on the floor): the second is at your middle too; it freezes farther out so your jump is high enough
// when it gets there to pass under your boots.
const AIM2 = [Y_D1, -23];
const SHORT2 = 100;
const CL = (() => {
  const L = timeline();
  L.beat('DOOR', 2900);
  L.after('OUT', 120);
  L.after('STUMBLE', 1900);
  L.after('UP', 800);
  L.after('ARRIVE', 2600);
  L.after('LID1', 200);
  L.say('S1', 'The Boss', 'Where did I put it?', 250);
  L.after('TO2', 100);
  L.after('LID2', 500);
  L.say('S2', 'The Boss', 'Come on. Come on.', 300);
  L.after('YOU', 100);
  L.after('BACK3', 2400);
  L.after('LID3', 900);
  L.after('FOUND', 800);
  L.after('CLOSE', 600);
  L.after('BOLTUP', 500);
  L.after('BOLTBACK', 300);
  L.after('ROUNDIN', 400);
  L.after('BOLTSHUT', 400);
  L.after('RAISE', 600);
  L.after('LASER', 900);
  L.after('ONYOU', 700);
  L.after('WIDE', 1700);
  L.after('FIRE1', 900);
  L.after('G1', Math.round((Math.hypot(B_AIM - MUZ_L - 12 - AIM1[0], 5) - SHORT) / V));
  L.after('BOLT2', 1150);
  L.after('FIRE2', 1000);
  L.after('G2', Math.round((Math.hypot(B_AIM - MUZ_L - 12 - AIM2[0], 2) - SHORT2) / V));
  L.after('G3', 330);
  L.after('G4', 900);
  L.after('LAND', 520);
  // Nov 30 (Adrian): on one knee, then up slowly before the walk is yours (KNEEL_HOLD, KNEEL_UP).
  L.after('WALK', 2200);
  // Nov 28 (Adrian, his picks from my drafts: B and C's lines, "Snow", then a hard kick; the reach was unclear): you say nothing and take
  // one more step; his hand scoops snow on the last line, throws it in your face, he comes up at you; eyes shut you catch him, the list
  // slips out of his coat onto your feet; you shove him off and kick him hard in the chest: out flat past the lip first, then down.
  L.say('L1', 'The Boss', 'Go on, then. Finish it.', 500);
  L.after('STEP', 250);
  L.after('STEPPED', 900);
  L.say('L2', 'The Boss', 'Kill me and the list dies with me, kid.', 300);
  L.say('L3', '', 'Then I’ll search the body.', 450);
  L.say('L4', 'The Boss', 'Let me up and I’ll give you every name.', 450);
  L.after('SNOW', 150);
  L.after('LUNGE', 240);
  L.after('CATCH', 220);
  L.after('SHOVE', 700);
  L.after('KICK', 280);
  L.after('OVER', 110);
  L.after('END', 2600);
  return L;
})();
// His reloads after each round (Nov 20, Adrian: the rifle sat frozen; he should be seen working it, and take his time): the first while you
// come out of your dash, the second all through your jump, flip and air dash, done just before your shot, his laser back on you in the air.
const RE1 = CL.T.G1 + 150;
const RE1_MS = 1000;
const RE2 = CL.T.FIRE2 + 200;
const RE2_MS = CL.T.G4 - 160 - RE2;
// What each freeze waits for. walk: hold right until you reach him.
const GATES = [
  { at: 'G1', key: KEY.DASH, keys: [['Shift', 'Dash through it']] },
  { at: 'G2', key: KEY.JUMP, keys: [['Space', 'Jump']] },
  { at: 'G3', key: KEY.JUMP, keys: [['Space', 'Jump again']] },
  { at: 'G4', key: KEY.SHOOT, keys: [['J', 'Shoot']] },
  { at: 'WALK', walk: true, keys: [['D', 'Walk to him']] },
];
const runPose = (d) => ST('run', Math.floor(((((d / STRIDE.run) % 1) + 1) % 1) * 12));
const sitPose = () => ({ ...stand(), hy: -5.5, lean: -0.16, feet: [{ x: 15, y: 0, ang: -0.25, st: true }, { x: 11, y: 0, ang: -0.15, st: true }], face: 'calm' });
const bendPose = (br, k) => ({ ...stand(br), lean: 0.38 * k, hy: -O.hipH + 3 * k });
// A turn: f eased from one side to the other at each [at, to] (quick, never a flip).
function turned(t, f, turns, ms = 260) {
  for (const [at, to] of turns) if (t >= at) f = mix(f, to, ease(span(t, at, at + ms)));
  return f;
}
// A hand moved through [at, point] keys, eased between them.
function handAt(t, keys) {
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, q] = keys[i];
    const [a0] = keys[i - 1];
    if (t <= a0) break;
    p = lerpP(p, q, ease(span(t, a0, a)));
  }
  return p;
}
const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// The rifle's aim (body units, facing his way) from his shoulder at a world point.
const aimFrom = (x, f, p) => Math.atan2(p[1] + 28.5, Math.abs(p[0] - (x + f * 1.75)));
// The rifle in both hands along a: [far, near]; bolt: 0 at rest, then up, back, forward with the far hand.
function rifleHold(a, k = 0.75, bolt = null) {
  const R = aimReach(a, k, 1, 8);
  if (bolt === null) return R;
  const [nx, ny] = R[1];
  const d = [Math.cos(a), Math.sin(a)];
  const kn = boltKnob(bolt);
  // Gun frame to body: the near hand holds the gun at sniper.js GRIP_IN_GUN [7.4, 0.4].
  const v = [kn[0] - 7.4, kn[1] - 0.4];
  return [lerpP(R[0], [nx + d[0] * v[0] - d[1] * v[1], ny + d[1] * v[0] + d[0] * v[1]], bolt.on), R[1]];
}
// The bolt on drawGun's SNIPER_GUN, in the gun's own frame (butt left, barrel right along y 0): its root on the receiver, and the knob
// on the end of its handle: down at rest, lifted (seen end on halfway, so it swings straight up past the root), then drawn back.
const BOLT_ROOT = [12.6, -2.4];
function boltKnob(bolt) {
  const back = bolt?.back ?? 0;
  return [BOLT_ROOT[0] - back * 6 - 1.4, BOLT_ROOT[1] + mix(4, -4.4, bolt?.up ?? 0)];
}
// Drawn over the rifle (bossStood's `draw`): the handle and knob; with it back, the bolt's bright body out of the receiver and the dark
// port ahead of it; a round pressed down into the port before it goes forward.
function boltArt(g, bolt) {
  const back = bolt?.back ?? 0;
  const up = bolt?.up ?? 0;
  const rx = BOLT_ROOT[0] - back * 6;
  const ry = BOLT_ROOT[1];
  if (back > 0.02) {
    g.fillStyle = '#07080c';
    g.fillRect(rx + 1, -3.6, back * 6, 2.4);
    ink(g, '#b8c0cc', () => g.rect(rx - 1.2, -3.7, 6.2, 2.4), 0.45);
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fillRect(rx - 0.8, -3.4, 5.4, 0.5);
    if (bolt.round > 0 && bolt.round < 1 && back > 0.6) {
      const cy = -2.4 - 3.4 * (1 - bolt.round);
      ink(g, '#c9973a', () => g.rect(BOLT_ROOT[0] - 4.6, cy - 0.6, 3.2, 1.2), 0.3);
      ink(g, '#b06a34', () => (g.moveTo(BOLT_ROOT[0] - 1.4, cy - 0.5), g.lineTo(BOLT_ROOT[0] - 0.2, cy), g.lineTo(BOLT_ROOT[0] - 1.4, cy + 0.5), g.closePath()), 0.3);
    }
  }
  const k = boltKnob(bolt);
  line(g, INK, 1.7, [[rx, ry], k]);
  line(g, '#8c95a6', 0.7, [[rx, ry], k]);
  const kr = 1.25 + 0.45 * Math.sin(up * Math.PI);
  ink(g, '#2a2f3a', () => g.arc(k[0], k[1], kr, 0, TAU), 0.5);
  oval(g, 'rgba(220,228,240,.7)', k[0] - kr * 0.3, k[1] - kr * 0.35, kr * 0.35, kr * 0.3);
}
// The bolt worked from `at`: on the handle, up, back, (a round in), forward, down, off it. ms: how long it takes.
function boltAt(t, at, ms) {
  const u = span(t, at, at + ms);
  if (u <= 0 || u >= 1) return null;
  const k = (a, b) => ease(span(u, a, b));
  return { on: k(0, 0.15) * (1 - k(0.88, 1)), up: k(0.15, 0.28) * (1 - k(0.7, 0.8)), back: k(0.3, 0.45) * (1 - k(0.58, 0.7)), round: k(0.45, 0.57) };
}

// Him at t: { x, y, f, P, reach, gun, aim, rot }. null before he's out. you: where you are, for the aim.
function cableBoss(t, clock, you) {
  const T = CL.T;
  if (t < T.OUT) return null;
  const br = Math.sin(clock / 340);
  if (t < T.STUMBLE) {
    const u = span(t, T.OUT, T.STUMBLE);
    const x = mix(B_DOOR, B_TRIP, u * (0.7 + 0.3 * u));
    return { x, y: 0, f: 1, P: { ...runPose(x - B_DOOR), face: 'menace' }, run: true };
  }
  if (t < T.UP) {
    // His boot goes on the ice: down onto a hand and a knee, the snow sprays, up again.
    const u = span(t, T.STUMBLE, T.UP);
    const x = mix(B_TRIP, B_TRIP + 26, easeOut(u));
    const k = u < 0.5 ? easeOut(u / 0.5) : 1 - ease((u - 0.5) / 0.5);
    return { x, y: 0, f: 1, P: { ...mixPose(runPose(x - B_DOOR), ST('crouch', 0), k), face: 'cold' } };
  }
  if (t < T.ARRIVE) {
    const u = span(t, T.UP, T.ARRIVE);
    const x = mix(B_TRIP + 26, B_C1, 1 - (1 - u) ** 1.6);
    const stop = ease(span(u, 0.85, 1));
    return { x, y: 0, f: 1, P: { ...mixPose(runPose(x - B_DOOR), bendPose(br, 0.5), stop), face: 'menace' }, run: stop < 0.5 };
  }
  // The first two crates: bent over each, the lid up, both hands digging through the straw.
  if (t < T.BACK3 + 100) {
    const at2 = t >= T.TO2;
    const walk = span(t, T.TO2, T.TO2 + 420);
    const x = at2 ? mix(B_C1, B_C2, ease(walk)) : B_C1;
    const c = CRATES[at2 ? 1 : 0];
    const lidAt = at2 ? T.LID2 : T.LID1;
    const lx = c[0] - x;
    const dig = Math.sin(clock / 110);
    let near = handAt(t, [[lidAt - 300, [4, -16]], [lidAt, [lx - 6, -c[2] - 2]], [lidAt + 300, [lx - 4, -c[2] - 10]], [lidAt + 500, [lx - 2, -c[2] + 3]]]);
    let far = handAt(t, [[lidAt - 300, [-1, -15]], [lidAt + 350, [-1, -15]], [lidAt + 550, [lx - 7, -c[2] + 2]]]);
    if (t > lidAt + 550) {
      near = [near[0] + dig * 2, near[1] + Math.abs(dig) * 1.5];
      far = [far[0] - dig * 1.6, far[1] + Math.abs(Math.cos(clock / 110)) * 1.5];
    }
    if (at2 && walk < 1) return { x, y: 0, f: 1, P: { ...walkPose(x - B_C1), face: 'menace' } };
    return { x, y: 0, f: 1, P: { ...bendPose(br, 1), face: 'menace' }, reach: [far, near] };
  }
  // Across to the long one; down on it; the lid; the rifle out of the straw.
  if (t < T.FOUND) {
    const u = span(t, T.BACK3 + 100, T.LID3 - 100);
    const x = mix(B_C2, B_AIM, ease(u));
    if (u < 1) return { x, y: 0, f: 1, P: { ...walkPose(x - B_C2), face: 'menace' } };
    const lx = CRATES[2][0] - CRATES[2][1] / 2 - x;
    const down = ease(span(t, T.LID3 - 100, T.LID3 + 200));
    const near = handAt(t, [[T.LID3 - 100, [4, -16]], [T.LID3 + 100, [lx + 4, -13]], [T.LID3 + 400, [lx + 14, -20]], [T.FOUND, [lx + 10, -9]]]);
    return { x, y: 0, f: 1, P: { ...mixPose(stand(br), ST('crouch', 2), down), face: 'focus' }, reach: [[-1, -14], near] };
  }
  // Up with it, still facing the crates; the bolt worked, slow (the close-up); turned on you, the laser.
  const T1 = t < T.G1 + 150;
  if (t < T.G4) {
    const up = ease(span(t, T.FOUND, T.CLOSE));
    const f = turned(t, 1, [[T.RAISE, -1]], 340);
    const facing = f < 0 ? -1 : 1;
    // On you the whole time, your middle (Nov 30, Adrian: the second laser sat on the floor).
    const target = [you?.x ?? Y_STOP, (you?.y ?? 0) - 24];
    let a = mix(1, -0.3, up);
    if (t > T.RAISE) a = mix(-0.3, aimFrom(B_AIM, facing, target), ease(span(t, T.RAISE + 200, T.LASER)));
    // The kick of each shot.
    for (const F of [T.FIRE1, T.FIRE2]) if (t > F) a -= 0.32 * Math.exp(-(t - F) / 140);
    const bolt = boltAt(t, T.BOLTUP - 100, T.RAISE - T.BOLTUP) ?? boltAt(t, RE1, RE1_MS) ?? boltAt(t, RE2, RE2_MS);
    // Working it after a shot the muzzle dips a little and comes back.
    if (bolt && t > T.FIRE1) a += 0.1 * bolt.on;
    const P = { ...mixPose(ST('crouch', 2), stand(br), up), face: T1 || t > T.FIRE2 ? 'focus' : 'menace' };
    if (t > T.G1 && t < T.G1 + 700) P.face = 'alarm';
    for (const F of [T.FIRE1, T.FIRE2]) if (t > F && t < F + 400) P.lean -= 0.12 * bump(span(t, F, F + 400));
    const tremble = t > T.LASER ? [Math.sin(clock / 47) * 0.3, Math.cos(clock / 53) * 0.3] : [0, 0];
    const R = rifleHold(a, mix(0.35, 0.75, up), bolt);
    R[1] = [R[1][0] + tremble[0], R[1][1] + tremble[1]];
    return { x: B_AIM, y: 0, f, P, reach: R, gun: true, aim: a, bolt };
  }
  // Your round in his body: thrown back off his feet, the rifle gone out of his hands; down in the snow.
  if (t < T.SNOW + 60) {
    // Nov 30 (Adrian: his arms just vanished, it didn't look like a hit): the round snaps his chest back where he stands, the hands jerk
    // open out in front (the rifle flips up out of them, back over him), two staggering steps back with the far hand grabbing at the air
    // in front of him and the near hand going to the wound, the knees give, he sits down hard, the far hand on the snow. The hands
    // stay below his head: the near arm is drawn under it (sniper.js sniperBody), so a hand up past the hat vanished.
    const jolt = Math.exp(-Math.max(0, t - T.G4) / 160);
    const back = easeOut(span(t, T.G4 + 60, T.G4 + 950));
    const x = mix(B_AIM, B_DOWN, back);
    const sat = ease(span(t, T.G4 + 700, T.G4 + 1250));
    const reel = { ...walkPose(B_AIM - x), face: 'alarm' };
    reel.lean = -0.1 - 0.4 * jolt;
    reel.tilt = -0.3 * jolt;
    reel.hy += 2.2 * jolt + 2.5 * ease(span(t, T.G4 + 450, T.G4 + 700));
    const P = { ...mixPose(reel, sitPose(), sat), face: sat < 1 ? 'alarm' : 'cold' };
    P.hy += Math.sin(clock / 700) * 0.3 * sat;
    const R0 = rifleHold(aimFrom(B_AIM, -1, [Y_D1 + 100, -102]), 0.75);
    const open = [[11, -31], [17, -27]];
    const reeling = [[15, -31], [6, -21]];
    const down = [[10, -5], [5, -19]];
    const k1 = easeOut(span(t, T.G4, T.G4 + 110));
    const k2 = ease(span(t, T.G4 + 200, T.G4 + 650));
    const reach = [0, 1].map((i) => lerpP(lerpP(lerpP(R0[i], open[i], k1), reeling[i], k2), down[i], sat));
    // Nov 28 (Adrian, "Snow"): through his last line his free hand slides down to the snow by him, closes on a fistful, and throws it.
    reach[1] = lerpP(reach[1], [13, -1], ease(span(t, T.L4 + 200, T.L4 + 700)));
    reach[1] = lerpP(reach[1], [17, -32], easeOut(span(t, T.SNOW - 40, T.SNOW + 60)));
    reach[0] = lerpP(reach[0], [16, -29], easeOut(span(t, T.SNOW - 40, T.SNOW + 60)));
    if (t > T.L4) P.face = 'focus';
    if (t > T.SNOW - 40) P.face = 'menace';
    return { x, y: 0, f: -1, P, reach, wound: true };
  }
  // Up off the snow at you, low, both hands out for you; then the two of you locked, him driving you back a step.
  const LUNGED = { ...stand(br), lean: 0.42, hy: -O.hipH + 2.5, feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -12, y: 0, ang: 0.35, st: true }], face: 'menace' };
  if (t < T.SHOVE) {
    const up = ease(span(t, T.SNOW + 60, T.CATCH));
    const x = mix(B_DOWN, 418, up) - 6 * ease(span(t, T.CATCH, T.CATCH + 220));
    const P = { ...mixPose(sitPose(), LUNGED, up), face: 'menace' };
    if (t > T.CATCH) P.lean = 0.3 + 0.04 * Math.sin(clock / 45);
    const hands = lerpP([17, -32], [14, -31], up);
    return { x: x + (t > T.CATCH ? Math.sin(clock / 60) * 0.6 : 0), y: 0, f: -1, P, reach: [hands, [hands[0] + 1, hands[1] + 3]], wound: true };
  }
  // Shoved off you: back a step and a half, upright, the arms still out.
  if (t < T.KICK) {
    const u = easeOut(span(t, T.SHOVE, T.SHOVE + 220));
    const P = { ...mixPose(LUNGED, stand(br), u), lean: mix(0.3, -0.12, u), face: 'alarm' };
    return { x: mix(412, 422, u), y: 0, f: -1, P, reach: [[12, -30], [13, -26]], wound: true };
  }
  // Your boot in his chest, hard (Adrian, Nov 28: out flat first, then down): off his feet, folded round the kick, out over the lip
  // nearly level, then the drop takes him, turning back; the arms clawing at nothing.
  const s = (t - T.KICK) / 1000;
  const claw = Math.sin(clock / 120);
  const fold = easeOut(span(s, 0, 0.12)) * (1 - ease(span(s, 0.25, 0.6)));
  const P = { ...mixPose(airPose(0.9, 0), ST('hit', 3), fold), face: 'alarm' };
  const reach = [lerpP([2 + claw * 2, -42], [15, -26], fold), lerpP([9 - claw * 2, -40], [16, -22], fold)];
  return { x: 422 + 360 * s, y: -95 * s + 450 * s * s, f: -1, P, rot: -(0.25 + 1.5 * s), reach, falling: t >= T.OVER, wound: true };
}
// Nov 22 (Adrian): the Parcademy list falls out of his coat and lies in the snow; standoff.js opens with you looking over the lip for him,
// then picking it up and reading it. Nov 28 (Adrian): it falls before the kick, onto your feet, as you grapple. LIST_AT: where it lands.
const LIST_AT = 403;
// The list folded small: its middle at x, y, turned a.
function foldedList(g, x, y, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  ink(g, '#efe0bc', () => g.rect(-3.4, -2.3, 6.8, 4.6), 0.5);
  line(g, 'rgba(46,30,16,.4)', 0.4, [[0, -2.3], [0, 2.3]]);
  oval(g, 'rgba(120,14,12,.6)', -2, 1.2, 0.9, 0.7);
  g.restore();
}
// Out of his coat while you two are locked (from T.CATCH), fluttering down onto your boot at LIST_AT. null before.
function listDrop(t) {
  const T = CL.T;
  if (t < T.CATCH + 200) return null;
  const u = span(t, T.CATCH + 200, T.CATCH + 950);
  const k = 1 - u;
  return [mix(410, LIST_AT, ease(u)) + Math.sin(u * 9) * 3 * k, mix(-25, snowTop(LIST_AT) - 1.2, easeIn(u)), Math.sin(u * 11) * 0.9 * k];
}
// You at t: { x, y, f, P, aim (null: on him), up (0-1 from low to on him), far, rot, dash }. null before you're out. walkX: where the
// walk to him has got you (null before it).
function cableYou(t, clock, walkX, walking) {
  const T = CL.T;
  if (t < T.YOU + 200) return null;
  const br = Math.sin(clock / 800) * 0.5;
  const LOW = 0.6;
  const rest = [4, -16];
  const me = (x, y, P, o = {}) => ({ x, y, f: 1, P, aim: LOW, far: rest, ...o });
  // Out of the door and a few steps along the ledge, the pistol low.
  if (t < T.ONYOU) {
    const u = span(t, T.YOU + 300, T.YOU + 1000);
    const x = mix(B_DOOR, Y_STOP, u);
    return me(x, 0, u > 0 && u < 1 ? { ...walkPose(x - B_DOOR), face: 'cold' } : { ...stand(br), face: 'cold' });
  }
  // The laser on you: set, weight down, ready (held so through the freeze on his round).
  if (t <= T.G1) return me(Y_STOP, 0, { ...mixPose(stand(br), ST('crouch', 0), 0.3 * ease(span(t, T.ONYOU, T.ONYOU + 400))), face: 'focus' });
  // Through his two rounds on the game's own body (shootPath); the aim only matters for your shot's muzzle.
  const s = shootPath(t);
  if (s) {
    const before = { ...(shootPath(t - 16) ?? { x: Y_STOP, y: 0 }), t: t - 16 };
    return me(s.x, s.y, { ...stand(br), face: 'focus' }, { game: s, before });
  }
  // Nov 30 (Adrian): out of the air flip the pistol comes up on him at arm's length, as if you're about to shoot (J fires); it stays on
  // him down to the snow, through the kneel, the rise, the walk (A and D) and the talk, until his snow hits you.
  const air = (m) => ({ ...airPose(m, 0), face: 'focus' });
  if (t < T.G4) {
    const up = ease(span(t, AIR_DONE - 20, AIR_DONE + 160));
    return me(Y_D1 + 96 + 4 * airHold(t), -80 + 2 * airHold(t), air(0.45), { up, ext: up });
  }
  if (t < T.LAND) {
    const u = span(t, T.G4, T.LAND);
    return me(mix(Y_D1 + 100, Y_LAND, u), -78 * (1 - easeIn(u)), air(mix(0.45, 1, u)), { up: 1, ext: 1 });
  }
  if (t < T.WALK || walkX === null) {
    const k = ease(span(t, T.LAND + KNEEL_HOLD, T.LAND + KNEEL_UP));
    const knee = { ...STATES.crouch[1](7 * k), face: k < 0.6 ? 'focus' : 'cold' };
    let P = mixPose(air(1), knee, easeOut(span(t, T.LAND, T.LAND + 110)));
    P = { ...mixPose(P, stand(br), span(t, T.LAND + KNEEL_UP - 250, T.LAND + KNEEL_UP)), face: knee.face };
    return me(Y_LAND, 0, P, { up: 1, ext: 1, far: lerpP(SNOW_HAND, rest, ease(span(t, T.LAND + KNEEL_HOLD, T.LAND + KNEEL_HOLD + 600))) });
  }
  if (t < T.STEP) {
    const x = walkX;
    return me(x, 0, walking ? { ...walkPose(x - Y_LAND), face: 'cold' } : { ...stand(br), face: 'cold' }, { up: 1, ext: 1 });
  }
  // The arm out on him until his snow hits you; from the grapple on the pistol's back at the hip.
  const at = (x, P, o = {}) => me(x, 0, P, { up: 1, ext: t < T.CATCH ? 1 : 0, ...o });
  // One more step in, saying nothing (Adrian, Nov 28).
  const ME = Y_TO + 10;
  if (t < T.SNOW) {
    const u = span(t, T.STEP, T.STEPPED);
    const x = mix(Y_TO, ME, ease(u));
    return at(x, u > 0 && u < 1 ? { ...walkPose(x - Y_TO), face: 'cold' } : { ...stand(br), face: 'cold' });
  }
  // The snow in your face: eyes shut, the head turned off it, the free hand up; then braced for him, eyes still shut.
  if (t < T.CATCH) {
    const k = easeOut(span(t, T.SNOW + 40, T.SNOW + 160));
    const brace = ease(span(t, T.LUNGE, T.CATCH));
    const P = { ...stand(br), face: 'shut', lean: -0.12 * k + 0.22 * brace, tilt: -0.22 * k * (1 - brace) };
    P.hy += 1.5 * brace;
    return at(ME, P, { far: lerpP(rest, [6, -40], k * (1 - brace)), up: 1 - 0.7 * k, ext: 1 - k });
  }
  // Locked with him and driven back a step, the free hand fisted in his coat (the list slips out of it onto your boot).
  const X = ME - 6;
  const CHAMBER = { x: 9, y: -11, ang: -0.2 };
  const BOOT = { x: 18, y: -16, ang: -0.55 };
  const foot = (P, a, b, u) => [{ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), ang: mix(a.ang, b.ang, u), st: false }, P.feet[1]];
  if (t < T.SHOVE) {
    const back = ease(span(t, T.CATCH, T.CATCH + 220));
    const P = { ...stand(br), face: 'shut', lean: 0.22, hy: -O.hipH + 1.5 };
    P.feet = [{ x: 6, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 0.3, st: true }];
    return at(mix(ME, X, back) + (t > T.CATCH ? Math.sin(clock / 60) * 0.4 : 0), P, { far: [13, -27], up: 0.3 });
  }
  // Shove him off you, eyes open, the knee coming up; then the boot driven flat into his chest, leaning back behind it.
  if (t < T.KICK) {
    const sh = bump(span(t, T.SHOVE, T.SHOVE + 260));
    const knee = ease(span(t, T.SHOVE + 120, T.KICK - 60));
    const ext = easeOut(span(t, T.KICK - 60, T.KICK));
    const P = { ...stand(br), face: knee > 0.3 ? 'cold' : 'shut', lean: 0.1 * sh - 0.08 * knee - 0.22 * ext };
    const base = { x: P.feet[0].x, y: 0, ang: 0 };
    P.feet = knee < 0.02 ? P.feet : foot(P, foot(P, base, CHAMBER, knee)[0], BOOT, ext);
    return at(X, P, { far: lerpP([13, -27], [18, -27], sh), up: mix(0.3, 1, knee) });
  }
  // Held out a moment, set down; then the last few steps to stand where standoff.js picks you up (414), looking down after him.
  const down = ease(span(t, T.KICK + 260, T.KICK + 520));
  const P = { ...stand(br), face: 'cold', lean: -0.3 * (1 - down) };
  if (down < 1) P.feet = foot(P, BOOT, { x: P.feet[0].x, y: 0, ang: 0 }, down);
  const walkOn = span(t, T.OVER + 600, T.OVER + 1400);
  const x = mix(X, 414, ease(walkOn));
  if (walkOn > 0 && walkOn < 1) return at(x, { ...walkPose(x - X), face: 'cold' });
  if (t > T.OVER + 1400) P.tilt = 0.14;
  return at(x, P);
}
// Your path through his two rounds (Nov 28, Adrian: the new dash and jumps here). It's drawn on the game's own body (film.js gameBody),
// which plays the dive and handspring, the launch, the drive off nothing, the air flip and the landing from it. null outside it. Each
// freeze holds t on its gate, so the body holds there too.
function shootPath(t) {
  const T = CL.T;
  // Nov 30: it hands over to cableYou's own body once the air flip is done (AIR_FLIP_MS 300 after G3 + 340), to aim at him.
  if (t <= T.G1 || t >= AIR_DONE) return null;
  const at = { f: 1, j: 2, ground: true, y: 0 };
  if (t <= T.G2) {
    // Through the round on the dash, then on at him (a jog in the slow motion: the run's speed is held so it stays a run).
    const u = t - T.G1;
    if (u < DASH_MS) return { ...at, x: Y_STOP + dashRun(u), dash: u < 267, run: u < 230 ? undefined : 6.5 };
    return { ...at, x: mix(Y_DASH, Y_D1, span(t, T.G1 + DASH_MS, T.G2)), run: 6.5 };
  }
  // The jump, held at its top; the second, off nothing; the dash on through the air (its tucked flip); held for your shot; down.
  if (t <= T.G3) {
    const u = span(t, T.G2, T.G3);
    return { ...at, x: mix(Y_D1, Y_D1 + 12, u), y: -40 * easeOut(u), ground: false, j: 1, vy: u < 0.12 ? -12 : undefined };
  }
  if (t < T.G3 + 340) {
    const u = span(t, T.G3, T.G3 + 330);
    return { ...at, x: mix(Y_D1 + 12, Y_D1 + 26, u), y: -40 - 40 * easeOut(u), ground: false, j: 0 };
  }
  const u = span(t, T.G3 + 340, T.G3 + 520);
  return { ...at, x: mix(Y_D1 + 26, Y_D1 + 96, easeOut(u)) + 4 * airHold(t), y: -80 + 2 * airHold(t), ground: false, j: 0, dash: u > 0 && u < 1 };
}
const AIR_DONE = CL.T.G3 + 660;
const airHold = (t) => span(t, CL.T.G3 + 520, CL.T.G4);
// The landing (Nov 30, Adrian: one knee, a cool landing, then up slowly): down on one knee with the free hand on the snow (sniper.js
// crouchPose, the game's hard landing), held KNEEL_HOLD, up over to KNEEL_UP; the free hand off the snow early in the rise.
const KNEEL_HOLD = 500;
const KNEEL_UP = 1900;
const SNOW_HAND = [9, -3];
// The near shoulder for a pose (body units, facing right): where an arm held out at him starts.
const shoulderOf = (P) => [(P.hx ?? 0) + 1.5 + 12 * Math.sin(P.lean ?? 0), (P.hy ?? -O.hipH) - 12 * Math.cos(P.lean ?? 0)];
// A round in flight, seen in the slow motion (Nov 20, Adrian: the old streak looked bad): the air it tore (a wake that widens, wavers
// and thins away behind it), rings shed where it passed that grow and fade in place, a short hot streak, the shock lines off its nose,
// the copper slug itself. from: where it left the muzzle; p: where it is; d: its direction. s: smaller for a pistol's.
function drawRound(g, from, p, d, clock, s = 1) {
  const run = Math.hypot(p[0] - from[0], p[1] - from[1]);
  const n = [-d[1], d[0]];
  const at = (b, w = 0) => [p[0] - d[0] * b + n[0] * w, p[1] - d[1] * b + n[1] * w];
  const L = Math.min(run, 170);
  for (let b = 4; b < L; b += 7) {
    const wob = (q) => Math.sin(q / 13 + clock / 300) * q * 0.012;
    const a = 0.2 * (1 - b / 170);
    line(g, `rgba(232,226,218,${a.toFixed(3)})`, (0.8 + b * 0.022) * s, [at(b, wob(b)), at(Math.min(L, b + 7), wob(b + 7))]);
  }
  g.lineWidth = 0.35 * s;
  for (let q = 10; q < run - 6; q += 12) {
    const back = run - q;
    if (back > 110) continue;
    const u = back / 110;
    const c = [from[0] + d[0] * q, from[1] + d[1] * q];
    g.strokeStyle = `rgba(255,246,226,${(0.42 * (1 - u)).toFixed(3)})`;
    g.save();
    g.translate(c[0], c[1]);
    g.rotate(Math.atan2(d[1], d[0]));
    g.beginPath();
    g.ellipse(0, 0, (0.5 + u * 1.4) * s, (1.3 + u * 6) * s, 0, 0, TAU);
    g.stroke();
    g.restore();
  }
  line(g, 'rgba(255,226,170,.45)', 1.3 * s, [at(16 * s), p]);
  line(g, 'rgba(255,246,222,.95)', 0.8 * s, [at(6 * s), p]);
  for (const sg of [-1, 1]) line(g, 'rgba(255,250,236,.35)', 0.3 * s, [at(-2 * s), at(8 * s, sg * 2.6 * s)]);
  light(g, '255,210,150', p[0], p[1], 6 * s, 0.5);
  g.save();
  g.translate(p[0], p[1]);
  g.rotate(Math.atan2(d[1], d[0]));
  g.scale(s, s);
  ink(g, '#b8743a', () => {
    g.moveTo(-1.9, -0.75);
    g.lineTo(0.3, -0.75);
    g.quadraticCurveTo(1.9, -0.65, 2.5, 0);
    g.quadraticCurveTo(1.9, 0.65, 0.3, 0.75);
    g.lineTo(-1.9, 0.75);
    g.closePath();
  }, 0.3);
  line(g, 'rgba(255,224,170,.85)', 0.3, [[-1.6, -0.4], [1.2, -0.4]]);
  g.restore();
}
// A muzzle's blast along d, u 0 to 1 over its life: the hot core, a flame forward, the brake's two side jets. s: smaller for a pistol.
function muzzleFlash(g, m, d, u, s = 1) {
  const k = 1 - u;
  light(g, '255,214,150', m[0], m[1], 36 * s * (0.6 + 0.4 * k), k);
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(Math.atan2(d[1], d[0]));
  g.scale(s, s);
  const petal = (len, w, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(0, -w);
    g.quadraticCurveTo(len * 0.45, -w * 1.1, len, 0);
    g.quadraticCurveTo(len * 0.45, w * 1.1, 0, w);
    g.closePath();
    g.fill();
  };
  g.globalAlpha = k;
  petal(18 * (0.5 + 0.5 * k), 3.4, 'rgba(255,170,80,.75)');
  petal(10 * (0.5 + 0.5 * k), 1.9, '#ffe2a0');
  for (const sg of [-1, 1]) {
    g.save();
    g.translate(-1.5, 0);
    g.rotate(sg * 1.45);
    petal(7 * (0.5 + 0.5 * k), 1.5, 'rgba(255,190,110,.8)');
    g.restore();
  }
  oval(g, '#fff8e8', 0.5, 0, 2.2 * k + 0.6, 1.6 * k + 0.4);
  g.restore();
  g.globalAlpha = 1;
}
// A wooden crate against the wall, sat in the snow (Nov 20, Adrian: upgrade it): a contact shadow, planks of two tones with grain, gaps
// and a knot, corner battens and a brace lit on their edges, nail heads, iron corners; snow banked over its foot; straw heaped inside once
// the lid is up, its strands rooted in the heap; the lid hinged at the back with snow on it while shut. [middle x, width, height]; lid 0
// shut, 1 stood up on its back edge.
function crate(g, [cx, w, h], lid, i) {
  const x0 = cx - w / 2;
  const r = seeded(57 + i * 13);
  oval(g, 'rgba(14,10,24,.5)', cx + 1.5, -0.6, w / 2 + 3, 1.8);
  for (let y = -h, k = 0; y < 0; y += 5, k++) {
    const hh = Math.min(5, -y);
    g.fillStyle = (k + i) % 2 ? '#6a4628' : '#74502e';
    g.fillRect(x0, y, w, hh);
    g.fillStyle = 'rgba(255,220,170,.13)';
    g.fillRect(x0, y, w, 0.5);
    g.fillStyle = 'rgba(16,8,2,.65)';
    g.fillRect(x0, y + hh - 0.45, w, 0.45);
    for (let q = 0; q < 2; q++) {
      const gy = y + 1.2 + r() * Math.max(0.5, hh - 2.4);
      line(g, 'rgba(40,24,10,.38)', 0.3, [[x0 + 1 + r() * 4, gy], [cx, gy + (r() - 0.5) * 0.7], [x0 + w - 1 - r() * 4, gy + (r() - 0.5) * 0.7]]);
    }
    if (r() < 0.35) oval(g, 'rgba(40,22,10,.65)', x0 + 4 + r() * (w - 8), y + hh / 2, 0.9, 0.55);
  }
  line(g, '#4a2f18', 1.9, [[x0 + 3.5, -1.6], [x0 + w - 3.5, -h + 1.6]]);
  line(g, 'rgba(255,214,160,.16)', 0.45, [[x0 + 3, -2.3], [x0 + w - 4, -h + 0.9]]);
  for (const bx of [x0 + 1.4, x0 + w - 1.4]) {
    line(g, '#3e2614', 2.8, [[bx, -h + 0.3], [bx, -0.3]]);
    line(g, 'rgba(255,214,160,.2)', 0.5, [[bx - 1, -h + 0.6], [bx - 1, -0.6]]);
    for (const ny of [-h + 1.8, -h / 2, -1.8]) oval(g, '#17100a', bx, ny, 0.42, 0.42);
  }
  g.strokeStyle = '#140c06';
  g.lineWidth = 0.7;
  g.strokeRect(x0, -h, w, h);
  g.fillStyle = '#2a2d36';
  for (const [ex, ey, sx, sy] of [[x0, -h, 1, 1], [x0 + w, -h, -1, 1], [x0, 0, 1, -1], [x0 + w, 0, -1, -1]]) {
    g.beginPath();
    g.moveTo(ex, ey);
    g.lineTo(ex + sx * 3.2, ey);
    g.lineTo(ex, ey + sy * 3.2);
    g.closePath();
    g.fill();
  }
  if (i === 2) {
    g.fillStyle = 'rgba(230,214,170,.5)';
    g.font = '600 4px Sora, system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('P.', cx, -h / 2 + 1.5);
  }
  // Snow banked against its foot.
  g.fillStyle = '#ccd6e6';
  g.beginPath();
  g.moveTo(x0 - 4, 1);
  g.quadraticCurveTo(x0 - 1, -3.2, x0 + 4, -2.2);
  for (let x = x0 + 4; x < x0 + w - 4; x += 3) g.lineTo(x, -1.6 - r() * 1.2);
  g.quadraticCurveTo(x0 + w + 1, -3.6, x0 + w + 5, 1);
  g.closePath();
  g.fill();
  // Open, the lid stands up behind the straw on its back hinge, seen from the front (Nov 22, Adrian: it swung down through the snow and
  // was too big): only the crate's depth tall, rising as it opens.
  if (lid >= 0.1) {
    const lh = LID_D * Math.sin(Math.min(1, lid) * 1.75);
    ink(g, '#5e3f22', () => g.rect(x0 + 0.5, -h - lh, w - 1, lh), 0.7);
    for (let y = -h - lh + 3.2; y < -h - 0.5; y += 3.2) line(g, 'rgba(16,8,2,.5)', 0.35, [[x0 + 1, y], [x0 + w - 1, y]]);
    line(g, 'rgba(255,220,170,.18)', 0.4, [[x0 + 1, -h - lh + 0.4], [x0 + w - 1, -h - lh + 0.4]]);
    for (const bx of [x0 + 2.5, x0 + w - 2.5]) line(g, '#3e2614', 1.6, [[bx, -h - lh + 0.6], [bx, -h]]);
  }
  // The straw heaped in it once it's open: a mound just over the rim, strands rooted in it.
  if (lid > 0.05) {
    const top = (x) => -h - (0.6 + 1.6 * Math.sin(((x - x0) / w) * Math.PI) + 0.5 * Math.sin(x * 1.7)) * Math.min(1, lid * 2);
    g.fillStyle = '#a8863e';
    g.beginPath();
    g.moveTo(x0 + 1, -h + 0.5);
    for (let x = x0 + 1; x <= x0 + w - 1; x += 1.5) g.lineTo(x, top(x));
    g.lineTo(x0 + w - 1, -h + 0.5);
    g.closePath();
    g.fill();
    for (let k = 0; k < Math.round(w / 2.5); k++) {
      const sx = x0 + 2 + r() * (w - 4);
      const sy = top(sx) + 0.6;
      line(g, r() < 0.5 ? '#d8b866' : '#8e6c2c', 0.4, [[sx, sy], [sx + (r() - 0.5) * 4, sy - (0.8 + r() * 2.2) * lid]]);
    }
  }
  if (lid >= 0.1) return;
  g.save();
  g.translate(x0 + w + 1, -h);
  ink(g, '#7a5532', () => g.rect(-w - 2, -2.6, w + 2, 2.6), 0.7);
  line(g, 'rgba(255,220,170,.18)', 0.4, [[-w - 1.5, -2.3], [-0.5, -2.3]]);
  for (const bx of [-w + 1, -2]) oval(g, '#17100a', bx, -1.3, 0.4, 0.4);
  {
    g.fillStyle = '#eef3fa';
    g.beginPath();
    g.moveTo(-w - 2.5, -2.6);
    g.quadraticCurveTo(-w * 0.7, -5.4, -w / 2, -4.6);
    g.quadraticCurveTo(-w * 0.25, -5.6, 0.5, -2.6);
    g.closePath();
    g.fill();
  }
  g.restore();
}

// Dev: `?campaign=1&lastcall=ledge&at=ms&hold=1` starts at that moment (the freezes before it passed) and holds there.
const LEDGE_DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'ledge' ? { at: Number(p.get('at')) || 0, hold: p.has('hold') } : { at: 0, hold: false };
  } catch {
    return { at: 0, hold: false };
  }
})();
export function createLedge(name, onDone) {
  const S = base(onDone, true, true);
  const T = CL.T;
  const who = name || 'You';
  const subs = CL.subs.map((s) => ({ ...s, who: s.who === '' ? who : s.who }));
  const prints = [];
  const breaths = [];
  const figB = figLayer();
  const figY = figLayer();
  const youGame = gameBody(71);
  const figC = figLayer();
  // The rifle out of his hands, spinning, onto the snow.
  const loose = { on: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, rest: false };
  // Each of his rounds: where it left the muzzle, and its line.
  const rounds = [{ at: 'FIRE1', gate: 'G1', to: AIM1 }, { at: 'FIRE2', gate: 'G2', to: AIM2 }].map((r) => ({ ...r, from: null, d: null }));
  let lastB = null;
  let lastY = null;
  let breathB = 0;
  let breathY = 0;
  let hold = 0;
  let drift = 0;
  let gi = 0;
  let waiting = false;
  let walkX = null;
  let walking = false;
  let held = 0;
  let dim = 0;
  let flashAt = -1e9;
  let quiet = -1;
  let laserOn = false;
  // Sounds once; those a skip went past stay quiet.
  const cue = (k, at, fn) => S.once(k, at, () => at >= quiet && fn());
  // Slow motion: the close-up, each round on its way (slowest just before it freezes), the air, your hit, the push.
  const slowTo = (t, g, from = 1, k = 0.2) => mix(from, k, span(t, g.f, g.f + 60)) * mix(1, 0.4, span(t, g.at - 80, g.at));
  const speed = (t) => {
    if (t >= T.CLOSE && t < T.RAISE) return 0.45;
    // The first round flies farther now (you're farther back): less slow, so it takes about as long as it did.
    if (t >= T.FIRE1 && t < T.G1) return slowTo(t, { f: T.FIRE1, at: T.G1 }, 1, 0.53);
    if (t >= T.G1 && t < T.G1 + 500) return mix(0.3, 1, ease(span(t, T.G1 + 150, T.G1 + 500)));
    if (t >= T.FIRE2 && t < T.G2) return slowTo(t, { f: T.FIRE2, at: T.G2 });
    if (t >= T.G2 && t < T.G3) return 0.35 * mix(1, 0.4, span(t, T.G3 - 80, T.G3));
    if (t >= T.G3 && t < T.G4) return 0.35 * mix(1, 0.4, span(t, T.G4 - 80, T.G4));
    if (t >= T.G4 && t < T.G4 + 1100) return mix(0.25, 1, ease(span(t, T.G4 + 400, T.G4 + 1100)));
    // The snow and his lunge a touch slow; after the kick's hit-stop, slow while he goes out flat over the lip.
    if (t >= T.SNOW && t < T.CATCH) return 0.6;
    if (t >= T.KICK && t < T.KICK + 900) return mix(0.4, 1, ease(span(t, T.KICK + 450, T.KICK + 900)));
    return 1;
  };
  const roundAt = (r, t) => {
    if (!r.from || t < T[r.at]) return null;
    const s = (t - T[r.at]) * V;
    return [r.from[0] + r.d[0] * s, r.from[1] + r.d[1] * s];
  };
  // The muzzle of the rifle in his hands, in the world.
  const muzzleAt = (b) => {
    const n = b.reach[1];
    return [b.x + b.f * (n[0] + Math.cos(b.aim) * MUZ_L), b.y + n[1] + Math.sin(b.aim) * MUZ_L - 1.5];
  };
  // A point on the rifle in his hands, from the gun's own frame (the near hand holds it at [7.4, 0.4]).
  const gunPt = (b, gx, gy) => {
    const n = b.reach[1];
    const c = Math.cos(b.aim);
    const sn = Math.sin(b.aim);
    const v = [gx - 7.4, gy - 0.4];
    return [b.x + b.f * (n[0] + v[0] * c - v[1] * sn), b.y + n[1] + v[0] * sn + v[1] * c];
  };
  const ropesAt = (clock) => [0.1 * Math.sin(clock / 1700) + 0.05 * Math.sin(clock / 640), 0.08 * Math.sin(clock / 1500 + 2) + 0.04 * Math.sin(clock / 700)];
  const doorAt = (t) => {
    if (t < T.DOOR) return 0;
    const a = Math.min(1, easeOut(span(t, T.DOOR, T.DOOR + 260)) * (1 + 0.12 * Math.sin(span(t, T.DOOR + 200, T.DOOR + 1400) * Math.PI * 3) * (1 - span(t, T.DOOR, T.DOOR + 1600))));
    const shut = a * (1 - 0.8 * ease(span(t, T.DOOR + 2500, T.DOOR + 4500)));
    return t < T.YOU ? shut : mix(shut, 1, easeOut(span(t, T.YOU, T.YOU + 300)));
  };
  const gustAt = (t) => Math.max(bump(span(t, 0, T.ARRIVE)) * 0.6, bump(span(t, T.KICK, T.END)) * 0.8);
  // The camera: one kind of shot per beat (docs/cutscenes.md); [target, tau, handheld].
  function shot(t, b, y) {
    const bx = b?.x ?? B_DOOR;
    const yx = y?.x ?? B_DOOR;
    if (t < T.DOOR - 300) {
      const u = ease(span(t, 0, T.DOOR - 300));
      return [{ x: mix(160, -330, u), y: mix(-300, -60, u), z: mix(1.12, 1.9, u) }, 380, 0.3];
    }
    if (t < T.STUMBLE) return [{ x: bx + 80, y: -46, z: 2.25 }, 260, 0.7];
    if (t < T.UP + 250) return [{ x: bx + 30, y: -30, z: 3.0 }, 150, 0.9];
    if (t < T.ARRIVE) return [{ x: 250, y: -56, z: 1.95 }, 260, 0.6];
    if (t < T.TO2) return [{ x: 290, y: -34, z: 3.3 }, 320, 0.5];
    if (t < T.YOU) return [{ x: 312, y: -32, z: mix(3.3, 3.9, span(t, T.TO2, T.YOU)) }, 300, 0.7];
    if (t < T.BACK3) return [{ x: B_DOOR + 46, y: -44, z: 2.7 }, 160, 0.4];
    if (t < T.FOUND) return [{ x: 372, y: -38, z: 2.9 }, 220, 0.5];
    if (t < T.CLOSE) return [{ x: bx + 10, y: -24, z: 4.4 }, 260, 0.4];
    if (t < T.RAISE) {
      const n = b.reach[1];
      return [{ x: bx + b.f * (n[0] + 8), y: n[1] - 2, z: 8.5 }, 200, 0.12];
    }
    if (t < T.ONYOU) return [{ x: 300, y: -50, z: mix(3.2, 2.1, ease(span(t, T.RAISE, T.LASER))) }, 500, 0.3];
    if (t < T.WIDE) return [{ x: yx + 10, y: -34, z: 4.4 }, 180, 0.2];
    if (t < T.FIRE1) return [{ x: (yx + bx) / 2, y: -58, z: 1.08 }, 220, 0.25];
    const r1 = roundAt(rounds[0], Math.min(t, T.G1));
    if (t < T.G1 + 100 && r1) return [{ x: r1[0] + 10, y: -28, z: 4.2, roll: -0.02 }, 70, 0.15];
    if (t < T.G1 + 380) return [{ x: yx + 30, y: -34, z: 3.2 }, 200, 0.4];
    // Across to him working the bolt.
    if (t < T.BOLT2) return [{ x: bx - 16, y: -32, z: 3.6 }, 240, 0.35];
    if (t < T.FIRE2) return [{ x: (yx + bx) / 2, y: -50, z: 1.75 }, 400, 0.3];
    const r2 = roundAt(rounds[1], Math.min(t, T.G2));
    if (t < T.G2 && r2) return [{ x: r2[0] + 10, y: -20, z: 4.2, roll: 0.02 }, 70, 0.15];
    if (t < T.G3 + 250) return [{ x: yx + 26, y: y.y - 28, z: 2.9 }, 160, 0.3];
    // Out wide through your flip and air dash: him racking the bolt, the rifle coming back up on you.
    if (t < T.G4) return [{ x: (yx + bx) / 2 + 8, y: -52, z: 2.1 }, 300, 0.3];
    if (t < T.G4 + 900) return [{ x: bx - 10, y: -30, z: 3.4 }, 140, 0.6];
    if (t < T.WALK) return [{ x: 370, y: -40, z: 2.5 }, 500, 0.3];
    if (t < T.L1) return [{ x: (yx + bx) / 2, y: -40, z: 2.6 }, 400, 0.3];
    if (t < T.SNOW) {
      const s = subs.find((q) => t >= q.at && t < q.at + q.dur);
      if (s?.who === 'The Boss') return [{ x: bx - 8, y: -20, z: 4 }, 380, 0.15];
      if (s) return [{ x: yx + 4, y: -42, z: 4 }, 380, 0.15];
      return [{ x: (yx + bx) / 2, y: -38, z: 2.8 }, 450, 0.25];
    }
    // The snow in your face, on you; the two of you locked; out wider for the kick, to see him go out flat.
    if (t < T.LUNGE) return [{ x: yx + 6, y: -40, z: 4.4 }, 200, 0.12];
    if (t < T.KICK - 100) return [{ x: (yx + bx) / 2, y: -34, z: 3.5 }, 260, 0.2];
    if (t < T.OVER + 150) return [{ x: (yx + bx) / 2 + 24, y: -36, z: 2.6 }, 240, 0.3];
    // Down after him into the mist, held there (standoff.js opens on this framing: LEDGE_END).
    if (b?.falling && b.y < 150) return [{ x: Math.min(540, b.x), y: Math.min(110, b.y - 10), z: 2.3, roll: 0.02 }, 260, 0.6];
    return [{ ...LEDGE_END }, 700, 0.3];
  }
  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      S.talkSkip = !waiting;
      S.skipMax = GATES[gi] ? T[GATES[gi].at] : Infinity;
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      const pressed = keys & ~held;
      held = keys;
      if (LEDGE_DEV.at && S.t === 0) {
        S.t = S.clock = LEDGE_DEV.at;
        while (GATES[gi] && T[GATES[gi].at] <= LEDGE_DEV.at) gi++;
      }
      // ---- Time: slow motion, the hit-stop, and each freeze waiting on you ----
      const gate = GATES[gi];
      let sp = speed(S.t);
      if (hold > 0) {
        hold -= dt;
        sp = 0;
      }
      let fdt = LEDGE_DEV.hold ? 0 : dt * sp;
      if (gate && S.t + fdt >= T[gate.at]) {
        fdt = Math.max(0, T[gate.at] - S.t);
        if (!waiting) {
          waiting = true;
          // The standoff's list (Dec 13), while the world stands still.
          if (gi === 0) warmPaper();
          if (!gate.walk) play('marked');
        }
      }
      walking = false;
      if (waiting) {
        let go = false;
        if (gate.walk) {
          const dir = keys & KEY.RIGHT ? 1 : keys & KEY.LEFT ? -1 : 0;
          const from = walkX ?? Y_LAND;
          walkX = clamp(from + (dir * WALK_V * dt) / 1000, Y_LAND - 40, Y_TO);
          walking = walkX !== from;
          go = walkX >= Y_TO;
        } else go = !!(pressed & gate.key);
        if (go) {
          waiting = false;
          gi++;
          flashAt = now;
          if (gate.at === 'G1') (play('dash'), play('blink'), play('slowout'));
          if (gate.at === 'G2') play('hop');
          if (gate.at === 'G3') (play('hop2'), play('whoosh'));
          if (gate.at === 'G4') {
            hold = 120;
            play('shot');
            play('slowshot');
            S.K.kick(0.35);
          }
        }
      }
      const frozen = waiting && !gate?.walk;
      S.t += fdt;
      S.clock += frozen ? dt * 0.03 : waiting ? dt : fdt;
      const t = S.t;
      S.bits.step(frozen ? 0 : fdt);
      S.K.decay(dt);
      // ---- Music (Dec 6, Adrian: small here, like The Well; docs/mix.md): the chase's Cable Run carries out of the door with him and
      // shifts slowly into The Ledge as he starts on the crates; it plays under the lessons and the talk and on into the standoff.
      if (t >= T.ARRIVE) setSong('cablequiet', 0, 4);
      // ---- Sound ----
      cue('gale', 0, () => play('gale'));
      [0, 9000, 20000, 34000, 50000, 66000].forEach((d, i) => cue(`wind${i}`, d + 900, () => play('wind')));
      cue('door', T.DOOR, () => {
        play('door');
        play('gust');
        S.K.kick(0.22);
        S.bits.burst('snow', B_DOOR + 16, -30, 26, { dir: 0, spread: 1.4, v: 140, g: 120, life: 1500, drag: 1.2, s: 0.8 });
      });
      cue('trip', T.STUMBLE, () => {
        play('scuff');
        play('snowland');
        S.K.kick(0.18);
        S.bits.burst('snow', B_TRIP + 14, -3, 20, { dir: -Math.PI / 2 + 0.5, spread: 1.4, v: 110, g: 420, life: 1000, floor: 0 });
      });
      for (const [k, at, c] of [['lid1', T.LID1, 0], ['lid2', T.LID2, 1], ['lid3', T.LID3, 2]])
        cue(k, at + 150, () => {
          play('plank');
          S.bits.burst('snow', CRATES[c][0], -CRATES[c][2] - 2, 10, { dir: -Math.PI / 2, spread: 1.6, v: 50, g: 260, life: 800, floor: 0, s: 0.6 });
        });
      for (const [k, at] of [['dig1', T.LID1 + 600], ['dig1b', T.LID1 + 1300], ['dig2', T.LID2 + 600], ['dig2b', T.LID2 + 1300]]) cue(k, at, () => play('rustle'));
      cue('youdoor', T.YOU, () => (play('creak'), play('door')));
      cue('found', T.FOUND, () => (play('rustle'), play('equip')));
      cue('slowc', T.CLOSE, () => play('slowin'));
      cue('boltup', T.BOLTUP, () => play('boltup'));
      cue('boltback', T.BOLTBACK, () => play('boltback'));
      cue('roundin', T.ROUNDIN, () => play('roundin'));
      cue('boltshut', T.BOLTSHUT, () => play('boltshut'));
      cue('raise', T.RAISE, () => (play('slowout'), play('cloth')));
      cue('laser', T.LASER, () => play('laseron'));
      cue('beat', T.ONYOU + 200, () => play('heartbeat'));
      cue('fire1', T.FIRE1, () => {
        hold = 140;
        play('snipe');
        play('slowin');
        S.K.kick(0.4);
      });
      for (const [k, at, ms] of [['re1', RE1, RE1_MS], ['re2', RE2, RE2_MS]]) {
        cue(k + 'u', at + ms * 0.15, () => play('boltup'));
        cue(k + 'b', at + ms * 0.3, () => play('boltback'));
        cue(k + 's', at + ms * 0.6, () => play('boltshut'));
        cue(k + 'c', at + ms * 0.75, () => play('casing'));
      }
      cue('laser3', T.G4 - 100, () => play('laseron'));
      cue('laser2', T.BOLT2 + 300, () => play('laseron'));
      cue('fire2', T.FIRE2, () => {
        hold = 140;
        play('snipe');
        play('slowin');
        S.K.kick(0.4);
      });
      cue('airdash', T.G3 + 340, () => play('dash'));
      cue('hit', T.G4 + 50, () => {
        play('hitbig');
        S.K.kick(0.3);
      });
      cue('sat', T.G4 + 1050, () => (play('bodyfall'), play('snowland'), S.bits.burst('snow', B_DOWN, -2, 16, { dir: -Math.PI / 2, spread: 2.2, v: 70, g: 300, life: 900, floor: 0 })));
      cue('land', T.LAND, () => (play('snowland'), S.bits.burst('snow', Y_LAND, -2, 10, { dir: -Math.PI / 2, spread: 2.2, v: 60, g: 300, life: 800, floor: 0 })));
      cue('rise', T.LAND + KNEEL_HOLD, () => play('cloth'));
      cue('scoop', T.L4 + 500, () => play('snowstep'));
      // The fistful out of his hand up into your face.
      cue('snow', T.SNOW, () => {
        play('whoosh');
        S.bits.burst('snow', B_DOWN - 16, -28, 30, { dir: Math.PI + 0.25, spread: 0.55, v: 260, g: 220, drag: 1.6, life: 650, s: 0.8 });
      });
      cue('snowhit', T.SNOW + 110, () => (play('snowland'), S.bits.burst('snow', Y_TO + 16, -40, 14, { dir: -Math.PI / 2, spread: 2.6, v: 60, g: 260, life: 700, floor: 0, s: 0.6 })));
      cue('lunge', T.LUNGE, () => (play('scuff'), play('cloth')));
      cue('catch', T.CATCH, () => (play('hit'), play('cloth'), S.K.kick(0.15)));
      cue('listout', T.CATCH + 220, () => play('rustle'));
      cue('shove', T.SHOVE, () => play('heave'));
      cue('kick', T.KICK, () => {
        hold = 90;
        play('hitbig');
        play('heave');
        S.K.kick(0.45);
        S.bits.burst('snow', 424, -2, 18, { dir: -Math.PI / 2 + 0.7, spread: 1.1, v: 120, g: 320, life: 900, floor: 0, s: 0.8 });
      });
      cue('over', T.OVER, () => (play('whoosh'), play('gale')));
      const y = cableYou(t, S.clock, walkX, walking);
      // Held on J (G4) he's still aiming at you: at t === G4 the pose would already be your round's first frame.
      const b = cableBoss(waiting && gate.at === 'G4' ? T.G4 - 1 : t, S.clock, y);
      // No blink caught in a freeze (the clock crawls there, so one would hold the eyes shut for seconds).
      const eyeT = waiting && S.clock % 3100 > 2960 ? S.clock - 150 : S.clock;
      // ---- His rounds: where they left the muzzle; the rifle loose once you've hit him ----
      for (const r of rounds) {
        if (r.from || t < T[r.at] || !b?.gun) continue;
        r.from = muzzleAt(b);
        const dx = r.to[0] - r.from[0];
        const dy = r.to[1] - r.from[1];
        const l = Math.hypot(dx, dy) || 1;
        r.d = [dx / l, dy / l];
        // The blast: smoke out ahead of the muzzle and out of the brake's sides, sparks, the snow under it lifted.
        const ang = Math.atan2(r.d[1], r.d[0]);
        const [mx, my] = r.from;
        S.bits.burst('puff', mx, my, 10, { dir: ang, spread: 0.5, v: 130, drag: 4, g: -30, life: 2600, s: 0.2, c: '#a49c94' });
        for (const sg of [-1, 1]) S.bits.burst('puff', mx - r.d[0] * 3, my - r.d[1] * 3, 3, { dir: ang + sg * 1.5, spread: 0.4, v: 70, drag: 4, g: -30, life: 2000, s: 0.14, c: '#a49c94' });
        S.bits.burst('spark', mx, my, 7, { dir: ang, spread: 0.5, v: 260, g: 200, life: 220 });
        S.bits.burst('snow', mx + r.d[0] * 8, -3, 10, { dir: -Math.PI / 2, spread: 1.4, v: 70, g: 260, life: 900, floor: 0, s: 0.6 });
      }
      // A thread of smoke off the muzzle after each shot, following the rifle.
      if (b?.gun && fdt > 0)
        for (const r of rounds) {
          const age = t - T[r.at];
          if (!r.from || age < 120 || age > 2200) continue;
          r.wisp = (r.wisp ?? 0) - fdt;
          if (r.wisp > 0) continue;
          r.wisp = 70;
          const m = muzzleAt(b);
          S.bits.add({ k: 'puff', x: m[0], y: m[1], vx: (Math.random() - 0.5) * 6, vy: -10 - Math.random() * 8, g: -6, drag: 0.6, life: 1700, s: 0.03 + 0.07 * (1 - age / 2400), c: '#b2aba4' });
        }
      // The spent case out of the port as the bolt comes back, a breath of smoke after it.
      for (const [k, at, ms] of [['ej1', RE1, RE1_MS], ['ej2', RE2, RE2_MS]])
        cue(k, at + ms * 0.4, () => {
          if (!b?.gun) return;
          const [ex, ey] = gunPt(b, BOLT_ROOT[0] + 1, -3.6);
          S.bits.add({ k: 'brass', x: ex, y: ey, vx: -b.f * (35 + Math.random() * 25), vy: -120 - Math.random() * 30, vr: 26, g: 520, drag: 0.3, life: 4000, floor: -2 });
          S.bits.burst('puff', ex, ey, 3, { dir: -Math.PI / 2, spread: 0.8, v: 20, g: -15, life: 1600, s: 0.08, c: '#9c958e' });
        });
      // Nov 18 (Adrian): the rifle goes over the lip and down to the lower landing, where he lands by it (standoff.js).
      if (t >= T.G4 && !waiting && !loose.on) {
        // Jerked up out of his hands as his chest snaps back: up over his hat and back, over the lip.
        const at = b?.reach ? [b.x + b.f * b.reach[1][0], b.y + b.reach[1][1]] : [B_AIM - 10, -25];
        Object.assign(loose, { on: true, x: at[0], y: at[1], vx: 230, vy: -265, a: 0.3, va: 9 });
        play('whoosh');
      }
      if (loose.on && !loose.rest) {
        for (let i = 0; i < 3; i++) {
          const s = fdt / 1000 / 3;
          loose.vy += 760 * s;
          loose.x += loose.vx * s;
          loose.y += loose.vy * s;
          loose.a += loose.va * s;
          if (loose.y > 320) loose.rest = true;
          const floor = loose.x < CH.EDGE - 2 ? snowTop(loose.x) - 3 : 1e9;
          if (loose.y > floor) {
            loose.y = floor;
            if (Math.abs(loose.vy) > 70) play('clank');
            loose.vy *= -0.25;
            loose.vx *= 0.5;
            loose.va *= 0.4;
            if (Math.abs(loose.vy) < 30) {
              loose.rest = true;
              loose.a = 0.06;
            }
          }
        }
      }
      // ---- Prints in the snow, footsteps, breath ----
      if (b && !b.rot && b.y === 0) {
        if (lastB === null || Math.abs(b.x - lastB) > 21) {
          if (lastB !== null) {
            prints.push({ x: b.x + (prints.length % 2 ? 2 : -2), d: prints.length % 2 });
            play('snowstep');
          }
          lastB = b.x;
        }
        breathB -= fdt;
        if (breathB <= 0) {
          breathB = t < T.FOUND ? 420 : 1000;
          breaths.push({ x: b.x + b.f * 10, y: (b.P?.hy ?? -16) - 25, vx: b.f * 15, vy: -8, t: 0, life: 1500, r: t < T.FOUND ? 4 : 3 });
        }
      }
      if (y && y.y === 0) {
        if (lastY === null || Math.abs(y.x - lastY) > 17) {
          if (lastY !== null) {
            prints.push({ x: y.x + (prints.length % 2 ? 1.5 : -1.5), d: prints.length % 2 });
            play('snowstep');
          }
          lastY = y.x;
        }
        breathY -= fdt;
        if (breathY <= 0) {
          breathY = 1700;
          breaths.push({ x: y.x + y.f * 9, y: (y.P?.hy ?? -16) - 25, vx: y.f * 9, vy: -6, t: 0, life: 1600, r: 2.6 });
        }
      }
      if (prints.length > 120) prints.splice(0, prints.length - 120);
      for (let i = breaths.length - 1; i >= 0; i--) {
        const p = breaths[i];
        p.t += fdt;
        p.x += (p.vx * fdt) / 1000;
        p.y += (p.vy * fdt) / 1000;
        p.vx *= Math.exp(-fdt / 900);
        if (p.t > p.life) breaths.splice(i, 1);
      }
      const gust = gustAt(t);
      drift -= fdt;
      if (drift <= 0) {
        drift = 90 / (0.25 + gust);
        S.bits.add({ k: 'snow', x: CH.EDGE - 30 + Math.random() * 30, y: -3, vx: 60 + Math.random() * 90 * (0.5 + gust), vy: -20 - Math.random() * 40, g: 50, drag: 0.4, life: 2200, s: 0.5 + Math.random() * 0.6 });
      }
      // ---- Camera ----
      const [target, tau, hand] = shot(t, b, y);
      const cam = S.cam(target, tau, frozen ? dt * 0.4 : dt);
      filmCam = cam;
      S.K.camera(g, cam, S.clock, hand);
      // ---- The far layer, then the world ----
      g.save();
      drawCableFar(g, S.K.B, cam, S.K.px, S.clock);
      g.restore();
      S.K.camera(g, cam, S.clock, hand);
      drawCableWorld(g, S.K.px);
      const door = doorAt(t);
      drawCableLive(g, S.clock, { door, lever: 0.45, cardIn: true, ropes: ropesAt(S.clock), taut: 0, phone: Math.sin(S.clock / 900) * 0.3 + gust * 0.3 * Math.sin(S.clock / 300) });
      if (t > T.G4 + 300) for (const [dx, r] of [[18, 1.4], [31, 1], [44, 1.7], [52, 0.8]]) oval(g, 'rgba(120,20,18,.75)', B_AIM + dx, snowTop(B_AIM + dx) + 1.4, r * 1.6, r * 0.5);
      for (const p of prints) {
        const py = snowTop(p.x) + 1.6 + p.d * 1.4;
        oval(g, 'rgba(84,72,96,.5)', p.x, py, 3.2, 1);
        oval(g, 'rgba(255,240,228,.3)', p.x + 0.4, py - 0.9, 2.6, 0.5);
      }
      // Your aim: low, or on his chest; a kick on your shot.
      let muzzle = null;
      if (y) {
        const chest = b ? [b.x + b.f * 4, b.y + (b.P?.hy ?? -16) - 8] : [y.x + 100, -24];
        // From the shoulder of the pose he's in (low on the kneel, high in the air).
        const sh = shoulderOf(y.P);
        const at = Math.atan2(chest[1] - (y.y + sh[1]), chest[0] - (y.x + sh[0]));
        let aim = y.up != null ? mix(0.6, at, y.up) : y.aim;
        if (t > T.G4 && t < T.G4 + 500) aim -= 0.22 * Math.exp(-(t - T.G4) / 90);
        y.aimNow = aim;
        y.reachNow = aimReach(aim, 0, 0, 1, y.far);
        // Held out at arm's length on him (Nov 30, Adrian).
        if (y.ext) y.reachNow[1] = lerpP(y.reachNow[1], [sh[0] + Math.cos(aim) * 14, sh[1] + Math.sin(aim) * 14], y.ext);
        muzzle = muzzleOf(y.x, y.y, 1, aim, y.reachNow, 17);
      }
      // ---- The crates and the loose rifle, him and you, each lit on a layer of its own; their shadows on the snow ----
      const R = Math.max(1.6, Math.min(PHONE ? 2.6 : 4, S.K.B.a * cam.z));
      const lamp = lampAt(S.clock, gust);
      prepFig(figC, [250, -120, 230, 125], R, (h) => {
        crate(h, CRATES[0], ease(span(t, T.LID1, T.LID1 + 350)), 0);
        crate(h, CRATES[1], ease(span(t, T.LID2, T.LID2 + 350)), 1);
        crate(h, CRATES[2], ease(span(t, T.LID3, T.LID3 + 350)), 2);
        if (loose.on && loose.x < CH.EDGE + 10) {
          h.save();
          h.translate(loose.x, loose.y);
          h.rotate(loose.a);
          h.scale(-0.72, 0.72);
          h.translate(-20, 0);
          drawGun(h, SNIPER_GUN, 0, 0);
          h.restore();
        }
      });
      putFig(g, figC);
      // Past the lip it tumbles down into the mist, a dark shape fading.
      if (loose.on && loose.x >= CH.EDGE + 10 && loose.y < 300) {
        g.save();
        g.globalAlpha = 1 - clamp01((loose.y - 60) / 200);
        g.translate(loose.x, loose.y);
        g.rotate(loose.a);
        g.scale(-0.72, 0.72);
        g.translate(-20, 0);
        drawGun(g, SNIPER_GUN, 0, 0);
        g.restore();
      }
      if (b) {
        prepFig(figB, [b.x - 75, b.y - 100, 150, 185], R, (h) => {
          if (b.rot) {
            h.translate(b.x, b.y - 20);
            h.rotate(b.rot * b.f);
            h.translate(-b.x, -(b.y - 20));
          }
          const bolt = b.bolt;
          bossStood(h, b.x, b.y, b.f, { t: eyeT, pose: b.P, reach: b.reach, gun: b.gun ? SNIPER_GUN : null, aim: b.gun ? b.aim : null, draw: (hh, gun, gy, gt) => (drawGun(hh, gun, gy, gt), boltArt(hh, bolt)) });
          // Where your round went in: a small dark stain on his coat, spreading a little.
          if (b.wound) {
            const k = 0.6 + 0.4 * span(t, T.G4, T.G4 + 2500);
            oval(h, 'rgba(110,14,14,.85)', b.x + b.f * 3, b.y + b.P.hy - 7, 2 * k, 2.6 * k);
          }
        });
      }
      const drawYou = (h, o) =>
        o.game ? youGame(h, o.game, o.before, t, t > T.G4 && t < T.G4 + 100 ? 2 : 0) : hero(h, o.x, o.y, { f: o.f, P: o.P, aim: o.aimNow ?? o.aim, reach: o.reachNow, face: o.P.face, look: o.P.look ?? 0, st: KIT, rot: o.rot, pivot: -18 }, eyeT);
      if (y) prepFig(figY, [y.x - 60, y.y - 104, 120, 118], R, (h) => drawYou(h, y));
      if (!PHONE) {
        const lights = [[B_DOOR, 0.45 * door], [CH.POST, 0.4], [lamp[0], 0.42]];
        for (const [F, o] of [[figB, b], [figY, y]]) {
          if (!o || o.rot || (o.y ?? 0) !== 0) continue;
          for (const [lx, a] of lights) groundShadow(g, F, o.x, lx, a * 0.7);
          wallShadow(g, F, o.x, lamp[0], 0.3);
        }
      }
      if (b && !b.falling) footShade(g, b.x, 16, -b.y);
      if (y) footShade(g, y.x, 15, -y.y);
      // The world dims while it waits on you (Ken's net lesson).
      dim += ((frozen ? 0.38 : 0) - dim) * Math.min(1, dt / 160);
      if (dim > 0.01) {
        g.fillStyle = `rgba(8,6,14,${dim.toFixed(3)})`;
        g.fillRect(cam.x - 2000, cam.y - 1500, 4000, 3000);
      }
      if (b) {
        // Over the lip he goes into the mist (standoff.js opens in it).
        g.globalAlpha = b.falling ? 1 - clamp01((b.y - 70) / 120) : 1;
        putFig(g, figB);
        g.globalAlpha = 1;
      }
      if (y) putFig(g, figY);
      const ld = listDrop(t);
      if (ld) foldedList(g, ...ld);
      // The laser: from his muzzle to its dot on you.
      const lw = [[T.LASER, T.FIRE1], [T.BOLT2 + 300, T.FIRE2], [T.G4 - 100, T.G4 + 1]].find(([a0, a1]) => t > a0 && t < a1);
      laserOn = !!b?.gun && !!lw;
      if (laserOn) {
        const m = muzzleAt(b);
        // Dec 12 (Adrian): straight out of his barrel; the dot only where it meets you.
        const [ex, ey, hit] = laserRay(m, [Math.cos(b.aim) * Math.sign(b.f || 1), Math.sin(b.aim)], [[y?.x ?? Y_STOP, (y?.y ?? 0) - 24, 14]]);
        const on = span(t, lw[0], lw[0] + 80);
        line(g, `rgba(255,60,50,${0.5 * on})`, 0.6, [m, [ex, ey]]);
        if (hit) {
          light(g, '255,70,60', ex, ey, 4, 0.9 * on);
          oval(g, `rgba(255,120,110,${on})`, ex, ey, 0.9, 0.9);
        }
      }
      // His rounds in the slow motion: the slug, the air it tears, its wake (drawRound).
      for (const r of rounds) {
        const p = roundAt(r, t);
        // Nov 30 (Adrian: the first vanished before it reached you; it flies 1.1 s): on past you after its freeze, then gone off frame.
        if (!p || t > T[r.gate] + 700) continue;
        drawRound(g, r.from, p, r.d, S.clock);
      }
      // Your round, out of the air into his chest.
      if (muzzle && t > T.G4 && t < T.G4 + 60) {
        const k = span(t, T.G4, T.G4 + 50);
        const hit = [B_AIM + 2, -24];
        const l = Math.hypot(hit[0] - muzzle[0], hit[1] - muzzle[1]) || 1;
        drawRound(g, muzzle, lerpP(muzzle, hit, k), [(hit[0] - muzzle[0]) / l, (hit[1] - muzzle[1]) / l], S.clock, 0.7);
      }
      cue('youfire', T.G4, () => {
        if (!muzzle) return;
        const a0 = Math.atan2(-24 - muzzle[1], B_AIM + 2 - muzzle[0]);
        S.bits.burst('puff', muzzle[0], muzzle[1], 6, { dir: a0, spread: 0.6, v: 90, drag: 4, g: -25, life: 2000, s: 0.13, c: '#a49c94' });
        S.bits.add({ k: 'brass', x: muzzle[0] - 8, y: muzzle[1] - 1, vx: -30, vy: -130, vr: 30, g: 520, drag: 0.3, life: 3000 });
      });
      // A little blood out of his back where it hit, a few drops on the snow.
      // A puff of his coat and a red mist out of his back (no sparks: it's cloth, not steel).
      cue('spark', T.G4 + 50, () => {
        S.bits.burst('puff', B_AIM + 2, -24, 4, { dir: Math.PI, spread: 0.8, v: 40, drag: 4, g: -10, life: 700, s: 0.08, c: '#3a3036' });
        S.bits.burst('puff', B_AIM + 6, -24, 5, { dir: -0.2, spread: 0.7, v: 70, drag: 5, g: 30, life: 600, s: 0.1, c: '#8e1a16' });
        S.bits.burst('chip', B_AIM + 4, -24, 14, { dir: -0.3, spread: 0.9, v: 120, g: 520, life: 900, floor: 0, s: 0.45, c: '#8e1a16' });
      });
      // While it waits: a ring pulsing round you.
      if (frozen && y) {
        const pulse = (now / 700) % 1;
        g.strokeStyle = `rgba(255,246,214,${(0.7 * (1 - pulse)).toFixed(3)})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(y.x, y.y - 18, 16 + pulse * 16, 0, TAU);
        g.stroke();
      }
      // ---- The lamps over it all, untouched; flashes; breath ----
      drawCableLamps(g, S.clock, { door, gust });
      for (const p of breaths) {
        const u = p.t / p.life;
        glow(g, '230,222,226', p.x, p.y, p.r * (0.7 + u * 2.6), 0.26 * Math.min(1, u * 5) * (1 - u), p.r * (0.5 + u * 1.9));
      }
      for (const r of rounds) if (r.from && t > T[r.at] && t < T[r.at] + 130) muzzleFlash(g, r.from, r.d, span(t, T[r.at], T[r.at] + 130), 1);
      if (muzzle && t > T.G4 && t < T.G4 + 90) {
        const l = Math.hypot(B_AIM + 2 - muzzle[0], -24 - muzzle[1]) || 1;
        muzzleFlash(g, muzzle, [(B_AIM + 2 - muzzle[0]) / l, (-24 - muzzle[1]) / l], span(t, T.G4, T.G4 + 90), 0.55);
      }
      S.bits.draw(g);
      const seen = S.K.seen(cam);
      drawCableMist(g, S.clock, seen.l, seen.r);
      snowfall(g, S.K, S.clock, 0.6 + gust);
      S.K.camera(g, cam, S.clock, hand);
      drawCableFront(g, cam.x, cam.y, 1 - span(cam.y, -36, 6));
      // ---- The finish: grade, vignette, grain, bars, flash, subtitles; what to press while it waits ----
      // No black at the end: it ends in the mist, and the lower landing (standoff.js) opens in the same mist.
      const black = t < 1200 ? 1 - t / 1200 : 0;
      let flash = 0;
      for (const F of [T.FIRE1, T.FIRE2]) if (t > F && t < F + 120) flash = 0.2 * (1 - span(t, F, F + 120));
      flash = Math.max(flash, 0.3 * (1 - clamp01((now - flashAt) / 220)));
      S.K.post(g, view, { black, bars: 1, vig: 1, grain: 0.06, tint: 'rgba(70,34,26,.08)', flash, flashRgb: '255,236,200' });
      S.subs(g, view, subs);
      if (waiting) prompt(g, view, gate.keys, Math.min(1, 0.5 + 0.5 * Math.sin(now / 180) ** 2));
      // Dec 6 (Adrian: a blink into the landing): finished after the frame is drawn, so the standoff dissolves from this picture, not from
      // the black S.begin painted (it ended at the top of the frame).
      if (t >= T.END) S.finish();
      return 'play';
    },
    // A skip lands on the next part you play: the wide shot before his first round. Past it (only the dev name can skip there), it ends the film.
    skip() {
      if (gi >= GATES.length || S.t >= T.WIDE) return S.finish();
      if (S.t < T.WIDE) {
        S.t = T.WIDE;
        quiet = S.t;
      }
    },
    playing: () => gi < GATES.length && S.t >= T.WIDE,
    pad: () => (gi < GATES.length && S.t >= T.WIDE ? 'game' : false),
    close() {},
  };
}
// Each body drawn on a layer of its own with the night's light multiplied over it there (cablehouse.js `lightOver`), so the sky behind
// is never darkened; the War Room's light, per body. Its shape is kept, dark, for the shadows it throws. box: the world rect it covers.
const figLayer = () => ({ L: canvas(4, 4), C: canvas(4, 4), W: 0, H: 0, box: null });
function prepFig(F, box, R, draw, over = lightOver) {
  const W = Math.ceil(box[2] * R);
  const H = Math.ceil(box[3] * R);
  for (const c of [F.L, F.C]) {
    if (c.width < W || c.height < H) {
      c.width = Math.max(c.width, W);
      c.height = Math.max(c.height, H);
    }
  }
  Object.assign(F, { W, H, box });
  const h = F.L.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-over';
  h.clearRect(0, 0, F.L.width, F.L.height);
  h.setTransform(R, 0, 0, R, -box[0] * R, -box[1] * R);
  draw(h);
  const c = F.C.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, F.C.width, F.C.height);
  c.drawImage(F.L, 0, 0);
  over(h);
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'destination-in';
  h.drawImage(F.C, 0, 0);
  h.globalCompositeOperation = 'source-over';
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = 'rgb(6,8,22)';
  c.fillRect(0, 0, F.C.width, F.C.height);
  c.globalCompositeOperation = 'source-over';
}
const putFig = (g, F) => g.drawImage(F.L, 0, 0, F.W, F.H, F.box[0], F.box[1], F.box[2], F.box[3]);
// That shape laid on the snow away from a light at lx (its reach falls off with distance), or up the station's boards behind. The body
// stands at x with its feet on 0.
function groundShadow(g, F, x, lx, a) {
  const d = x - lx;
  const fall = 1 - Math.min(1, Math.abs(d) / 280);
  if (fall <= 0 || a <= 0) return;
  const k = Math.sign(d || 1) * Math.min(2.6, 0.35 + Math.abs(d) / 70);
  g.save();
  g.globalAlpha = a * fall;
  g.translate(x, -1);
  g.transform(1, 0, -k, 0.2, 0, 0);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0] - x, F.box[1], F.box[2], F.box[3]);
  g.restore();
}
function wallShadow(g, F, x, lampX, a) {
  if (x < CH.ST[0] || x > CH.ST[1]) return;
  g.save();
  g.beginPath();
  g.rect(CH.ST[0] + 4, CH.ROOF + 2, CH.ST[1] - CH.ST[0] - 8, -CH.ROOF - 4);
  g.clip();
  g.globalAlpha = a;
  g.translate(x + (x - lampX) * 0.5, -4);
  g.scale(1.14, 1.1);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0] - x, F.box[1], F.box[2], F.box[3]);
  g.restore();
}
function derringer(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  ink(g, '#c9a24a', () => g.rect(-1, -1.4, 6, 2.2), 0.5);
  ink(g, '#3a2414', () => g.rect(-2.4, -0.4, 2.2, 3.6), 0.5);
  g.restore();
}
// The cable house's last framing (in the mist under the lip); the lower landing (standoff.js) opens on it, so the two meet.
export const LEDGE_END = { x: 500, y: 110, z: 2.2, roll: 0 };
// Shared with standoff.js (the lower landing, Nov 18).
export { mixPose, aimReach, muzzleOf, timeline, base, bossStood, snowfall, rifleHold, boltAt, figLayer, prepFig, putFig, runPose, sitPose, handAt, aimFrom, ST, KIT, MUZ_L, LIST_AT, foldedList };

// ======================================================================================================================================
// LET HIM COME (createDinner, after Area 1's roof blast; Nov 27, later, Adrian: the vault and its gold dropped; The Boss at dinner at the
// speakeasy's long table, where you go in Area 3 and where he and the Illusionist talk; quick, straight to the point, Vic reports, The
// Boss's ego; the lines "Someone just blew in the War Room’s roof." / "Should I send the men up?" / "Let him come.").
// Nov 30 redo (Adrian: it was boring, make it shorter; the camera locked, the Boss on the right of the frame, a little closer; Vic walks
// in from the left, a normal walk, no door, and reports). ~9.7 s (was ~12.5). Mine, unseen: the boom drops a fleck of plaster into his
// wine, he holds the glass up to look at it; Vic reports on the walk in; on "send the men up?" the Boss pours the spoiled wine out on
// the floor; "Let him come."; Vic puts his hat back on and walks out the way he came. One man stands behind the chair.
// ======================================================================================================================================
const DN = (() => {
  const L = timeline();
  L.beat('OPEN', 0);
  L.after('BOOM', 450);
  L.after('VIC', 450);
  L.say('L1', 'Vic', 'Someone just blew a hole in the War Room’s roof.', 400);
  L.say('L2', 'Vic', 'Should I send the men up?', 100);
  L.say('L3', 'The Boss', 'Let him come.', 250);
  L.after('END', 500);
  return L;
})();
// His plate at the table's end by his chair, one man behind the chair. The shot never moves: the Boss in the right quarter.
const PLATE_X = SP.table[1] - 24;
const DIN_MEN = [{ ...MEN[1], x: 664 }];
const DIN_CAM = { x: 556, y: F - 38, z: 3.3 };
// Nov 30, later (Adrian: he ran, too close to the Boss): the walk gait's own pace (75/s at its peak), and he reports from far off,
// near the frame's left edge (it shows 410-702), ~170 from the chair.
const VIC_FROM = 360;
const VIC_TO = 458;
const VIC_WALK = 1450;
// A steady walk that slows over its last fifth into the stop.
const walkIn = (u) => (u <= 0.8 ? u : 0.8 + (u - 0.8) - (u - 0.8) ** 2 / 0.4) / 0.9;
export function createDinner(name, onDone) {
  void name;
  const S = base(onDone);
  const T = DN.T;
  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      S.t += dt;
      S.clock += dt;
      const t = S.t;
      const c = S.clock;
      S.bits.step(dt);
      S.K.decay(dt);
      const ARRIVE = T.VIC + VIC_WALK;
      const OUT = T.L3 + 1100;
      S.once('boom', T.BOOM, () => {
        play('farboom');
        S.bits.burst('drop', (SP.table[0] + SP.table[1]) / 2, F - 110, 16, { v: 20, g: 90, drag: 1, life: 2200, w: 140, h: 10, floor: F - 1, c: 'rgba(200,190,170,.55)' });
      });
      S.once('glass', T.BOOM + 120, () => play('cup'));
      S.once('plink', T.BOOM + 700, () => play('cup'));
      for (let k = 0; k < 3; k++) S.once(`step${k}`, T.VIC + 200 + k * 520, () => play('woodstep'));
      S.once('pour', T.L2 + 800, () => play('pour'));
      for (let k = 0; k < 2; k++) S.once(`out${k}`, OUT + 150 + k * 420, () => play('woodstep'));
      if (t >= T.END) {
        S.finish();
        return 'play';
      }
      // Locked off, no hand (Adrian, Nov 30).
      S.K.camera(g, DIN_CAM, c, 0);
      // The room: the lamps swing a little after the boom.
      const sw = t > T.BOOM ? Math.sin((t - T.BOOM) / 260) * 0.12 * Math.exp(-(t - T.BOOM) / 1800) : 0;
      drawRoom(g, S.K, c, { whole: true, swing: sw, door: 0 });
      drawWingChair(g, SP.euanChair, -1);
      // His gun in both hands, the muzzle at the floor (Dec 14: it was level at his waist).
      DIN_MEN.forEach((m, i) => manBody(g, m, { aim: 0.9, reach: aimReach(0.9, 0, 1, 3), t: c + i * 300, pose: { ...stand(Math.sin(c / 800 + i)), face: t > T.BOOM && t < T.BOOM + 900 ? 'surprised' : 'focus' } }));
      // His plate pushed aside, the knife and fork laid on it.
      oval(g, 'rgba(0,0,0,.25)', PLATE_X, TOP + 0.4, 8, 1.4);
      ink(g, '#ece6da', () => g.ellipse(PLATE_X, TOP - 0.8, 7.5, 1.8, 0, 0, TAU), 0.5);
      ink(g, '#6a3018', () => g.ellipse(PLATE_X - 1, TOP - 1.8, 3.4, 1.2, 0, 0, TAU), 0.4);
      line(g, '#d8dce2', 0.8, [[PLATE_X + 1, TOP - 1.4], [PLATE_X + 8, TOP - 1]]);
      line(g, '#c8ccd4', 0.7, [[PLATE_X - 7, TOP - 1.2], [PLATE_X - 2, TOP - 1.6]]);
      // The Boss's glass: swirled until the boom, held up to look at the fleck in it, poured out at Vic's feet, lowered empty.
      const swirl = 1 - ease(span(t, T.BOOM + 600, T.BOOM + 900));
      const peek = ease(span(t, T.BOOM + 800, T.BOOM + 1300)) * (1 - ease(span(t, T.L2 + 300, T.L2 + 700)));
      const out = ease(span(t, T.L2 + 300, T.L2 + 700)) * (1 - ease(span(t, T.L3 - 200, T.L3 + 300)));
      const tip = -2 * ease(span(t, T.L2 + 600, T.L2 + 1000)) * (1 - ease(span(t, T.L2 + 1800, T.L2 + 2200)));
      const fill = 0.5 * (1 - span(t, T.L2 + 800, T.L2 + 1700));
      const rest = [10 + Math.cos(c / 260) * 0.6 * swirl, -22 + Math.sin(c / 260) * 0.4 * swirl];
      const near = [mix(mix(rest[0], 13, peek), 17, out), mix(mix(rest[1], -31, peek), -21, out)];
      const gx = SP.bossChair - near[0];
      const gy = F + near[1];
      // The fleck of plaster, straight down into the bowl.
      if (t > T.BOOM + 100 && t < T.BOOM + 700) oval(g, '#cfc6b4', gx, mix(F - 130, gy - 8, easeIn(span(t, T.BOOM + 100, T.BOOM + 700))), 0.7, 0.7);
      // The wine off the rim (rim: the bowl's top, 9 over the hand, turned by the tip) and its pool on the floor by the chair.
      if (fill > 0 && tip < -1.2) S.bits.burst('drop', gx + 9 * Math.sin(tip), gy - 9 * Math.cos(tip), 1, { dir: Math.PI / 2, spread: 0.4, v: 25, g: 420, life: 700, floor: F - 0.5, c: '#6e0c1a' });
      const pool = span(t, T.L2 + 900, T.L2 + 1900);
      if (pool > 0) oval(g, 'rgba(70,8,16,.85)', gx - 10, F + 0.6, 1 + 7 * Math.sqrt(pool), 1 + 0.8 * pool);
      // Vic: walks in from the left reporting, stops well short of the Boss, hat to his chest; hat back on, out the way he came.
      const u = span(t, T.VIC, ARRIVE);
      if (t >= T.VIC) {
        g.save();
        if (t < OUT) {
          const x = mix(VIC_FROM, VIC_TO, walkIn(u));
          g.translate(x, F);
          const hat = Math.min(clamp01((t - ARRIVE) / 600), 1 - clamp01((t - T.L3 - 600) / 500));
          vicBody(g, u < 1 ? { walkD: x - VIC_FROM, t: c } : { hat, t: c });
        } else {
          const d = (t - OUT) * 0.075;
          g.translate(VIC_TO - d, F);
          g.scale(-1, 1);
          vicBody(g, { walkD: d, t: c });
        }
        g.restore();
      }
      // The Boss: never looks at Vic; cold from the fleck on.
      const P = { ...seatedPose(), face: t > T.BOOM + 900 ? 'cold' : 'calm' };
      drawWingChair(g, SP.bossChair, 1, (h, f) => {
        h.scale(f, 1);
        bossBody(h, { t: c, pose: P, reach: [FAR_REST, near] });
      });
      g.save();
      g.translate(gx, gy);
      g.rotate(tip);
      glass(g, 0, 4, fill);
      g.restore();
      S.bits.draw(g);
      const black = t < 500 ? 1 - ease(t / 500) : t > T.END - 500 ? ease(span(t, T.END - 500, T.END)) : 0;
      S.K.post(g, view, { black, bars: 1, vig: 1, grain: 0.06 });
      S.subs(g, view, DN.subs);
      return 'play';
    },
    skip: () => S.finish(),
    playing: () => false,
    pad: () => false,
    close() {},
  };
}
