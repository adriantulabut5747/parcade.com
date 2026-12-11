// Area 2, The Grand Hotel (Adrian, Nov 16; docs/hotel.md): the vent, its cutscene, and the lift shaft. One film you play in parts.
//
//  CRAWL  Black but the duct: D crawls (a phone: hold anywhere), A backs up. A short rise and a drop. A slow fan across the duct (Adrian
//         picked it): pass between its blades; touch one and it shoves you back, nothing more (mine). ~6 s. (Nov 16: the War Room's vent
//         film ends on the open grille and black; this fades up from it, Adrian: you crawl it yourself.)
//  BELOW  at the slats: the camera drops through them into a small sitting room. The Illusionist, William and Dusk plan to kill The Boss
//         for his case (Dec 6: was the crown) (Adrian, Nov 16: their lines in TALK, as bubbles; Nov 30: the rifle's gone, the Illusionist goes down alone and
//         William and Calli hold the doors, Adrian's flow, my words); nobody notices you, nobody
//         leaves; the camera rises back to you and they're still sitting there. Cards, a gear, a book, the shots and timings: mine.
//  CRAWL  ~4 s more to the end, where the duct opens into The Boss's private lift shaft.
//  DROP   (Adrian, Nov 16: played, not a film) the duct's mouth high in the shaft's left wall; crawl out over the lip, a tucked front flip
//         down onto the car's roof, a low landing; then the film. The flip, the landing and the numbers are mine.
//  LIFT   (Adrian picked the shaft; a film, not played, Adrian) down in the dark, the floors' light going past; it
//         stops, two of his men get in below him, joking about the noise upstairs; one looks up at the hatch; he holds still; they get out
//         at the lobby. Nov 17 (Adrian): the car stays there; a vent in the shaft's wall by its roof, J rips it open like the War Room's.
//  DUCT2  a short duct you crawl through the brick, a step down, the grille at the end lit from the room. The vent's spot, the rip, the
//         duct's length and step: mine.
//  PEEK   (Adrian, Nov 17: one long take, the room empty from here; Nov 28: the Counting House is gone, it's the winery's top floor) the
//         camera slides out through the grille's slats over the top landing and back; J kicks it.
//  OUT    the grille tumbles to the floor, you fall out of the vent high in the wall (Adrian) in a flip, land, the camera looks over at the
//         rail and the well and settles on the top floor's framing; it dissolves into the winery (winery.js, played to the rail). Shots and
//         timings mine.
// Lines, timings, the room, the fan's numbers, the men's jokes: mine (confirmed Nov 16). Only the `now` it's given; K asks to skip.
import { ffRate } from './paint.js';
import { audioReady, play, setSong, setSongLevel } from './audio.js';
import { KEY, PISTOL } from './sim.js';
import { drawGun } from './heroes.js';
import { STATES, stand, O, rot, win } from './sniper.js';
import { hero } from './climb.js';
import { mafiaBody, seatedPose, bossStandBody, drawFedora, LIFT_HAT } from './boss.js';
import { euanBody } from './euan.js';
import { williamBody } from './william.js';
import { duskBody } from './dusk.js';
import { CAR_F, DUCT, DUCT_H, ROOM_F, SHAFT, STOREY, bakeDuct, bakeShaft, bakeWall, carStile, drawArmchair, drawCar, drawRoomFront, ductFloor, footShadow, lampBeam } from './hotel.js';
import * as Counting from './counting.js';
import { SW, bakeStair, bakeStairFront, bakeCellar, drawStairLive } from './cellar.js';
import { drawBubble } from './art.js';
import { drawHound, GREG_SIZE } from './fx.js';
import { BM, bakeBasement, basementLight, drawBasementLive } from './basement.js';
import { DUCT_BACK, DUCT_DZ, DUCT_FRONT, ROOM_BACK, ROOM_FRONT, roomVY, yAt } from './depth.js';
import { DH, DW, PHONE, TAU, canvas, clamp01, ease, easeIn, easeIO, easeOut, lerpP, filmKit, GRAIN, glow, ink, light, line, makeBits, mix, oval, prompt, readMs, span, subtitle, INK } from './film.js';

const ST = (name, i) => STATES[name][1](i);
const LOOK = { color: '#c8423a', warm: false };
const CRAWL_V = 92;
const FAN_R = 38;
const FAN_Y = -DUCT_H / 2 - 2;
// The fan turns once every FAN_T ms; two blades, so it's shut twice a turn while a blade is down across the floor.
const FAN_T = 2600;
const FAN_SHUT = 0.62;
const SHOVE = 46;
const SEE_AT = DUCT.slats[0] - 34;

// On hands and knees: knees under the hips, shins and boots flat behind (soles up), torso nearly level, the head out ahead of the
// shoulders and upright, each hand moving with the opposite knee and lifting as it goes forward. u: the crawl's phase (0-1 a cycle).
export function crawlPose(u, low = 0) {
  const P = stand();
  const s = Math.sin(u * TAU);
  const c = Math.cos(u * TAU);
  P.hy = -9.5 + low * 1.5 + 0.4 * Math.cos(u * 2 * TAU);
  P.lean = 1.28 + low * 0.12;
  P.headA = P.lean * 0.8;
  P.tilt = 0.12 - P.lean * 0.25;
  P.feet = [
    { x: -7.5 - s * 2.5, y: -Math.max(0, -c) * 1.2, ang: 2.75, st: false },
    { x: -7.5 + s * 2.5, y: -Math.max(0, c) * 1.2, ang: 2.75, st: false },
  ];
  P.face = 'focus';
  P.free = true;
  return P;
}
export const crawlHands = (u, low = 0) => {
  const s = Math.sin(u * TAU);
  const c = Math.cos(u * TAU);
  return [[16 - s * 4, -3.2 - Math.max(0, -c) * 2.5 + low], [20 + s * 4, -3.2 - Math.max(0, c) * 2.5 + low]];
};

// Two poses mixed (u 0-1): hips, lean, head, feet and arms (lastcall.js's, with the head's turn), for getting up and down smoothly.
export function mixPose(A, B, u) {
  const m = (a, b) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * u;
  return {
    ...(u < 0.5 ? A : B),
    hx: m(A.hx, B.hx),
    hy: m(A.hy, B.hy),
    lean: m(A.lean, B.lean),
    headA: m(A.headA, B.headA),
    tilt: m(A.tilt, B.tilt),
    feet: A.feet.map((f, i) => ({ x: m(f.x, B.feet[i].x), y: m(f.y, B.feet[i].y), ang: m(f.ang, B.feet[i].ang), st: u < 0.5 ? f.st : B.feet[i].st })),
    arms: A.arms.map((a, i) => [m(a[0], B.arms[i][0]), m(a[1], B.arms[i][1])]),
    pist: (A.pist ?? B.pist).map((v, i) => m(v, (B.pist ?? A.pist)[i])),
  };
}
const mixHands = (a, b, u) => a.map((p, i) => [mix(p[0], b[i][0], u), mix(p[1], b[i][1], u)]);
// A body's shadow thrown on a wall: drawn black into a scratch canvas (units x2, feet at 0), then stretched onto the wall (Adrian, Nov 17:
// cinematic shadows in the room under the slats). One canvas, reused.
const SIL = { c: null, g: null };
function castShadow(g, draw, x, y, sx, sy, skew, a) {
  if (!SIL.c) {
    SIL.c = canvas(320, 320);
    SIL.g = SIL.c.getContext('2d');
  }
  const h = SIL.g;
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-over';
  h.clearRect(0, 0, 320, 320);
  h.setTransform(2, 0, 0, 2, 160, 280);
  draw(h);
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-in';
  h.fillStyle = '#000';
  h.fillRect(0, 0, 320, 320);
  h.globalCompositeOperation = 'source-over';
  g.save();
  g.translate(x, y);
  g.transform(sx, 0, skew, sy, 0, 0);
  g.globalAlpha = a;
  g.drawImage(SIL.c, -80, -140, 160, 160);
  g.restore();
}
// The sitting room's light as a map multiplied over it and the three: dark but for the fire's warmth on the left and the standard lamp
// on the right. Low resolution, baked once.
let roomLight = null;
function roomLightMap() {
  if (roomLight) return roomLight;
  const [s0, s1] = DUCT.slats;
  const box = [s0 - 280, ductFloor(s0) + 6, s1 - s0 + 560, ROOM_F + 16 - ductFloor(s0) - 6];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  g.fillStyle = 'rgb(66,58,68)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,170,90', s0 - 190, ROOM_F - 24, 300, 0.75, 150);
  glow(g, '255,200,130', s0 - 190, ROOM_F - 20, 90, 0.9, 50);
  glow(g, '255,206,150', s1 + 140, ROOM_F - 90, 210, 0.6, 140);
  glow(g, '255,206,150', (s0 + s1) / 2, ductFloor(s0) + 10, 90, 0.35, 30);
  glow(g, '255,200,140', (s0 + s1) / 2, ROOM_F - 40, 150, 0.32, 70);
  return (roomLight = { c, box });
}
// Dec 7 (Adrian: darker, and things should cast light): the duct's own light map, multiplied over the duct and you in it. Dark sheet but
// where light gets in: the War Room's mouth behind you, the shaft over the fan, the sitting room up through the slats, the lift shaft at
// the far end. White outside the duct, so the rooms keep their own maps. Baked once.
let ductLight = null;
function ductLightMap() {
  if (ductLight) return ductLight;
  const x0 = DUCT.from - 60;
  const x1 = DUCT.to + 100;
  const box = [x0, -DUCT_H - 40, x1 - x0, DUCT_H + 80];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  g.fillStyle = '#fff';
  g.fillRect(box[0], box[1], box[2], box[3]);
  const DVY = roomVY(0);
  const fy = (x) => ductFloor(Math.max(0, x));
  g.beginPath();
  for (let x = x0; x <= x1; x += 5) g.lineTo(x, fy(x) - DUCT_H - 2);
  for (let x = x1; x >= x0; x -= 5) g.lineTo(x, yAt(fy(x), -DUCT_DZ, DVY) + 1.5);
  g.closePath();
  g.clip();
  g.fillStyle = 'rgb(78,82,94)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.globalCompositeOperation = 'lighter';
  const [s0, s1] = DUCT.slats;
  glow(g, '255,190,130', -40, -16, 320, 0.8, 80);
  glow(g, '165,182,212', DUCT.fan, ductFloor(DUCT.fan) - 22, 100, 0.6, 50);
  glow(g, '255,186,116', (s0 + s1) / 2, ductFloor(s0) - 4, 150, 0.75, 56);
  glow(g, '255,200,140', (s0 + s1) / 2, ductFloor(s0), 60, 0.3, 20);
  glow(g, '150,162,186', DUCT.end + 40, ductFloor(DUCT.end) - 20, 150, 0.45, 60);
  for (const rx of DUCT.regs) {
    glow(g, '255,180,110', rx, ductFloor(rx) - 10, 120, 0.75, 50);
    glow(g, '255,196,130', rx, ductFloor(rx), 30, 0.5, 12);
  }
  return (ductLight = { c, box });
}
function ductLit(g) {
  const L = ductLightMap();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}
// from: 'lift' starts on the car's roof as the lift film begins (dev, `?campaign=1&vent=lift`, Nov 22).
export function createVent(name, onDone, from) {
  const K = filmKit();
  const bits = makeBits(400);
  let duct = null;
  let shaft = null;
  let started = false;
  let done = false;
  let last = null;
  let clock = 0;
  // ph: crawl, below, crawl2, lift. pt: ms in it.
  let ph = 'crawl';
  let pt = 0;
  let x = 30;
  let vx = 0;
  let step = 0;
  let shoved = -1e9;
  let black = 1;
  let fanAt = 0;
  let sub = null;
  let held = 0;
  let fdt = 16;
  // The camera eases between shots (never an instant cut, docs/cutscenes.md). y is kept relative to the car so a moving car doesn't drag it.
  let vc = null;
  const easeCam = (c, ms = 220) => {
    if (!vc) vc = { roll: 0, ...c };
    const k = Math.min(1, fdt / ms);
    for (const n of ['x', 'y', 'z', 'roll']) vc[n] += ((c[n] ?? 0) - vc[n]) * k;
    return vc;
  };
  const fired = new Set();
  const once = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const finish = () => {
    if (done) return;
    done = true;
    // Low Ride carries on onto the winery's top floor (winery.js), Dec 6.
    onDone();
  };
  const fanAngle = () => (fanAt / FAN_T) * TAU;
  // Shut while either blade points within FAN_SHUT of straight down.
  const fanShut = () => {
    const a = ((fanAngle() % Math.PI) + Math.PI) % Math.PI;
    return Math.abs(a - Math.PI / 2) < FAN_SHUT;
  };

  function you(g, low = 0, still = false) {
    const y = ductFloor(x);
    const u = still ? 0.25 : step;
    // Up and down the rises: the body tilts with the floor.
    const slope = (ductFloor(x + 6) - ductFloor(x - 6)) / 12;
    footShadow(g, x + 4, y, 20);
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan(slope));
    hero(g, 0, 0, { f: 1, P: crawlPose(u, low), reach: crawlHands(u, low), st: { pistol: false, pouch: 0, det: false, launcherIn: false, bag: 0.2 } }, clock);
    g.restore();
  }
  function drawFan(g) {
    const fx = DUCT.fan;
    const fy = ductFloor(fx) + FAN_Y;
    // Light behind it from a shaft above: it flickers through the blades.
    const a = fanAngle();
    glow(g, '200,214,236', fx + 8, fy, 60, 0.22 + 0.08 * Math.abs(Math.sin(a * 2)), 36);
    // The housing ring, seen side on in the duct.
    line(g, '#2a2c30', 6, [[fx, ductFloor(fx) - DUCT_H], [fx, ductFloor(fx)]]);
    for (let b = 0; b < 2; b++) {
      const ang = a + b * Math.PI;
      // A ghost a little behind: the blade's blur.
      for (const [d, al] of [[0.18, 0.25], [0.09, 0.45], [0, 1]]) {
        g.save();
        g.translate(fx + 3, fy);
        g.rotate(ang - d);
        g.globalAlpha = al;
        g.fillStyle = '#3a3c42';
        g.beginPath();
        g.moveTo(3, -3);
        g.quadraticCurveTo(FAN_R * 0.6, -7, FAN_R, -3);
        g.lineTo(FAN_R, 3);
        g.quadraticCurveTo(FAN_R * 0.6, 4, 3, 3);
        g.closePath();
        g.fill();
        if (d === 0) {
          g.strokeStyle = INK;
          g.lineWidth = 1.2;
          g.stroke();
          g.fillStyle = 'rgba(220,226,236,.25)';
          g.fillRect(8, -3, FAN_R - 12, 1);
        }
        g.restore();
      }
    }
    g.globalAlpha = 1;
    oval(g, '#1a1b1e', fx + 3, fy, 6, 6);
    oval(g, '#5a5c62', fx + 3, fy, 2.4, 2.4);
  }

  // ---------- The room below: the three ----------
  // Nov 28 (Adrian: they only sat and talked; he picked "the model"): William's clockwork model of the hotel stands on the low table.
  // The Illusionist conjures a little gold Boss that rides its lift down to the vault; William's remote pops the roof and sends his men
  // upstairs; Calli walks over and taps the vault with her pen; "the case is ours" (Dec 6: the crown is The Black Case now): the little
  // Boss falls and the Illusionist's cards fly up into a little case over it; William asks who goes down, the Illusionist alone, snapping his cards home; William and Calli hold the
  // doors. Greg sits by William's chair throughout (Adrian, Nov 30: the rifle case and Greg's trot gone). Every move, number and sound mine.
  const [s0, s1] = DUCT.slats;
  const MID = (s0 + s1) / 2;
  const DUSK_HOME = MID + 40;
  const DUSK_TAP = MID + 30;
  // The plan (Adrian's lines, Nov 16). key: who speaks; SPOT: where they are and the top of their head, for the bubble.
  const SPOT = { euan: { x: MID - 92, head: ROOM_F - 66 }, william: { x: MID + 92, head: ROOM_F - 54 }, dusk: { x: DUSK_TAP, head: ROOM_F - 64 } };
  const TALK = [
    ['euan', 'Illusionist', 'The Boss is down in his vault tonight.'],
    ['william', 'William', 'Someone blew in his roof, so his men are all upstairs.'],
    ['dusk', 'Calli', 'Then nobody is guarding the vault but him.'],
    ['euan', 'Illusionist', 'When he falls, the case is ours.'],
    ['william', 'William', 'And who goes down to face him?'],
    ['euan', 'Illusionist', 'I go alone.'],
    ['william', 'William', 'Then Calli and I hold the doors, so no help gets in and your way out stays clear.'],
  ].map(([key, who, text]) => ({ key, who, text }));
  {
    let at = 1700;
    for (const L of TALK) {
      L.at = at;
      // Room for each line's business (the walk, the tap, the crown): never less than its reading time.
      L.end = at + Math.max(readMs(L.text), 2600);
      at = L.end + 350;
    }
  }
  const TALK_END = TALK[TALK.length - 1].end;
  // Greg's beat, then the camera rises back to you.
  const GREG = TALK_END + 300;
  const RISE = [GREG + 700, GREG + 1800];
  const BELOW_END = RISE[1] + 300;
  const speaking = (t) => TALK.find((L) => t >= L.at && t < L.end) ?? null;
  // The shot holds on the last line begun until the next one (it moves a little before each line).
  const lineNo = (t) => Math.max(0, TALK.findLastIndex((L) => t >= L.at - 250));
  // One shot per line: the Illusionist and the model, William and the model, close on the tap, up to the crown, William, wide.
  const SHOTS = [
    { x: MID - 50, y: ROOM_F - 50, z: 2.6 },
    { x: MID + 48, y: ROOM_F - 48, z: 2.6 },
    { x: MID + 8, y: ROOM_F - 42, z: 3.4 },
    { x: MID - 34, y: ROOM_F - 58, z: 2.5 },
    { x: MID + 40, y: ROOM_F - 46, z: 2.8 },
    { x: MID - 10, y: ROOM_F - 66, z: 1.8 },
    { x: MID + 44, y: ROOM_F - 50, z: 2.4 },
  ];
  const GREG_SHOT = { x: MID + 46, y: ROOM_F - 60, z: 2.1 };
  // The scene's own clock: 0 before the talk, the talk's time during it, the end state after.
  let sceneT = 0;
  const at = (i) => TALK[i].at;
  const sp = (i, a, b) => span(sceneT, at(i) + a, at(i) + b);
  // The model: on the table's top (MB), a walnut plinth with the vault cut into it, five storeys over it (FL each), a glass lantern.
  const MB = ROOM_F - 24;
  const FL = 5.6;
  const G0 = MB - 10;
  const MTOP = G0 - FL * 5;
  const CROWN_Y = MTOP - 20;
    const BRASS = '#b88a3e';
  // The Illusionist's raised hand, where his cards leave and come back to (world).
  const CARD_HAND = [MID - 92 + 21, ROOM_F - 29];
  // Sounds and bits on the scene's clock: [when, what]. Fired once each as the talk passes them (J jumping lines skips the old ones).
  const CUES = [
    [() => at(0) + 250, () => play('glint')],
    [() => at(1) + 100, () => play('beep')],
    [() => at(1) + 160, () => (play('pop'), bits.burst('shard', MID, MTOP - 3, 8, { v: 50, g: 260, life: 700, s: 0.18, spread: Math.PI, floor: MB }))],
    [() => at(1) + 600, () => play('gearroll')],
    [() => at(2) + 450, () => play('tick')],
    [() => at(3) + 300, () => play('riffle')],
    [() => at(3) + 560, () => play('tick')],
    [() => at(5) + 400, () => play('snap')],
    [() => at(5) + 950, () => play('riffle')],
  ];
  function sceneCues() {
    CUES.forEach(([when, fn], i) => {
      const w = when();
      if (pt >= w && pt - w < 300) once('cue' + i, fn);
    });
  }
  // The little gold Boss: down the model's lift to the vault, a few steps in, falls at "When he falls", gone with the cards.
  function bossFig() {
    const a = sp(0, 200, 600) * (1 - sp(5, 1300, 1800));
    if (a <= 0) return null;
    const walk = sp(0, 2100, 2700);
    return {
      x: MID - 12.8 + ease(walk) * 18,
      y: mix(G0 - FL * 4, MB - 1.4, easeIO(sp(0, 700, 2100))),
      a,
      fall: easeIn(sp(3, 500, 850)),
      bob: walk > 0 && walk < 1 ? Math.abs(Math.sin(sceneT / 70)) * 0.6 : 0,
    };
  }
  function drawFig(g, f) {
    g.save();
    g.translate(f.x, f.y - f.bob);
    g.rotate(f.fall * Math.PI * 0.5);
    g.globalAlpha = f.a;
    g.fillStyle = '#ffd870';
    g.beginPath();
    g.roundRect(-1.3, -3.4, 2.6, 3.4, 0.8);
    g.fill();
    oval(g, '#ffe6a0', 0, -4.4, 1.25, 1.25);
    g.fillRect(-2, -5.6, 4, 0.6);
    g.fillRect(-1.1, -6.6, 2.2, 1.1);
    g.restore();
    light(g, '255,214,120', f.x, f.y - 3, 7, 0.5 * f.a);
  }
  // His men: three red pegs on the ground floor, up the stairs a storey at a time to the top after William's remote.
  function drawPegs(g) {
    const a = sp(1, 300, 500);
    if (a <= 0) return;
    for (let j = 0; j < 3; j++) {
      const p = clamp01(span(sceneT, at(1) + 600 + j * 160, at(1) + 2200 + j * 160)) * 4;
      const fl = Math.min(3, Math.floor(p));
      const hop = p >= 4 ? 1 : ease(clamp01((p - fl) * 2));
      const y = G0 - FL * (fl + hop) - (p < 4 ? Math.sin(clamp01((p - fl) * 2) * Math.PI) * 1.2 : 0);
      const x = MID - 5 + j * 6;
      g.globalAlpha = a;
      g.fillStyle = '#8a2a22';
      g.fillRect(x - 0.8, y - 2.8, 1.6, 2.8);
      oval(g, '#e0c8a8', x, y - 3.6, 0.9, 0.9);
      g.fillStyle = '#1a1a1c';
      g.fillRect(x - 1.3, y - 4.4, 2.6, 0.5);
      g.globalAlpha = 1;
    }
  }
  function drawModel(g) {
    const x0 = MID - 18;
    const x1 = MID + 18;
    // Its shadow on the table; the walnut plinth, brass along its top, the vault cut into it: gold bars, the round door.
    oval(g, 'rgba(0,0,0,.4)', MID, MB - 0.4, 25, 1.6);
    ink(g, '#2a160c', () => g.rect(MID - 21, G0, 42, MB - G0), 1);
    g.fillStyle = BRASS;
    g.fillRect(MID - 21, G0, 42, 1);
    g.fillStyle = '#0c0806';
    g.fillRect(MID - 17, G0 + 2, 34, MB - G0 - 3.4);
    for (let k = 0; k < 5; k++) {
      g.fillStyle = k % 2 ? '#a8822e' : '#d4ac52';
      g.fillRect(MID - 4 + k * 2.8, MB - 3 - (k % 2) * 1.6, 2.6, 1.5);
    }
    oval(g, '#6a5428', MID + 13, G0 + 5, 2.8, 2.8);
    oval(g, '#2a1c0c', MID + 13, G0 + 5, 1.3, 1.3);
    // The building cut open: warm rooms on its back wall, each with a lit window or two; floors with a lit top edge; the lift's slot on
    // the left with its little brass car; stone pilasters up both sides; the entrance's arch in the middle of the ground floor.
    ink(g, '#4a2c18', () => g.rect(x0, MTOP, x1 - x0, G0 - MTOP), 1);
    for (let i = 0; i < 5; i++) {
      const y = G0 - FL * i;
      for (let w = 0; w < 4; w++) {
        if (i === 0 && (w === 1 || w === 2)) continue;
        g.fillStyle = (i * 3 + w) % 4 ? '#e8b868' : '#6a4422';
        g.fillRect(x0 + 9 + w * 6.2, y - FL + 1.4, 2.6, 2.2);
      }
      g.fillStyle = '#24140a';
      g.fillRect(x0, y - 1, x1 - x0, 1);
      g.fillStyle = 'rgba(255,220,170,.35)';
      g.fillRect(x0, y - 1, x1 - x0, 0.4);
    }
    ink(g, '#140c06', () => g.roundRect(MID - 2.6, G0 - FL + 0.6, 5.2, FL - 1.4, [2.6, 2.6, 0, 0]), 0.5);
    g.fillStyle = '#c9a24a';
    g.fillRect(MID - 0.4, G0 - FL + 2.2, 0.8, FL - 3);
    g.fillStyle = '#0a0706';
    g.fillRect(MID - 15, MTOP + 0.6, 4.4, G0 - MTOP);
    const carY = mix(G0 - FL * 4, G0 - 1, easeIO(sp(0, 700, 2100)));
    g.fillStyle = BRASS;
    g.fillRect(MID - 14.6, carY - 3.8, 3.6, 3.8);
    for (const px of [x0 - 2, x1 - 1]) {
      ink(g, '#b4a486', () => g.rect(px, MTOP, 3, G0 - MTOP), 0.7);
      g.fillStyle = 'rgba(255,240,210,.35)';
      g.fillRect(px + 0.6, MTOP + 1, 0.6, G0 - MTOP - 2);
    }
    // The cornice, the GRAND sign on the roof, and the War Room's glass lantern beside it; the remote pops the lantern open.
    ink(g, '#a89878', () => g.rect(x0 - 3, MTOP - 2.4, x1 - x0 + 6, 2.4), 0.8);
    g.fillStyle = 'rgba(255,240,210,.4)';
    g.fillRect(x0 - 2, MTOP - 2.2, x1 - x0 + 4, 0.5);
    ink(g, '#1a1410', () => g.rect(MID - 14, MTOP - 7.6, 15, 5.2), 0.6);
    for (let k = 0; k < 5; k++) {
      g.fillStyle = '#f0c868';
      g.fillRect(MID - 12.6 + k * 2.8, MTOP - 6.6, 1.8, 3.2);
    }
    const lid = easeOut(sp(1, 150, 420));
    const lx = MID + 10;
    ink(g, `rgba(200,222,240,${(0.45 - lid * 0.25).toFixed(3)})`, () => {
      g.moveTo(lx - 6, MTOP - 2.4);
      g.lineTo(lx + 6, MTOP - 2.4);
      g.lineTo(lx, MTOP - 8);
      g.closePath();
    }, 0.6);
    if (lid > 0) {
      g.save();
      g.translate(lx + 6, MTOP - 2.4);
      g.rotate(lid * 1.9);
      line(g, 'rgba(220,236,250,.85)', 0.7, [[0, 0], [-6, -5.6]]);
      g.restore();
    }
    // The clockwork on its right side: a big gear and a small one, spinning up whenever William's remote works it.
    const run = sp(1, 100, 300) * (1 - sp(1, 2400, 2800));
    const spin = sceneT / 900 + run * sceneT / 160;
    for (const [gx, gy, r, s] of [[x1 + 4.6, G0 - 11, 3.6, 1], [x1 + 4, G0 - 4.6, 2.4, -1.5]]) {
      g.save();
      g.translate(gx, gy);
      g.rotate(spin * s);
      g.fillStyle = '#c9a24a';
      for (let k = 0; k < 8; k++) {
        g.rotate(TAU / 8);
        g.fillRect(-0.6, -r - 0.9, 1.2, 1.2);
      }
      oval(g, '#c9a24a', 0, 0, r, r);
      oval(g, '#4a3418', 0, 0, r * 0.35, r * 0.35);
      g.restore();
    }
    drawPegs(g);
    const f = bossFig();
    if (f) drawFig(g, f);
  }
  // The card case (Dec 6, was a crown): four cards edge to edge on their sides for its face, a fifth for the handle, over the model and
  // turning; flown up from his hand one by one, called home after.
  const CASE_LOC = [[-3.6, -2.4], [3.6, -2.4], [-3.6, 2.4], [3.6, 2.4], [0, -6.6]];
  function drawCrown(g) {
    const glowA = sp(3, 900, 1300) * (1 - sp(5, 900, 1500));
    if (glowA > 0) {
      light(g, '255,206,120', MID, CROWN_Y - 1, 24, 0.45 * glowA);
      g.strokeStyle = `rgba(232,196,110,${(0.7 * glowA).toFixed(3)})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.ellipse(MID, CROWN_Y + 7.6, 10, 1.8, 0, 0, TAU);
      g.stroke();
    }
    const spin = sceneT / 650;
    const bob = Math.sin(sceneT / 400) * 0.8;
    const cards = [];
    for (let j = 0; j < 5; j++) {
      const tIn = at(3) + 300 + j * 140;
      const tOut = at(5) + 900 + j * 130;
      if (sceneT < tIn || sceneT > tOut + 450) continue;
      const turn = Math.cos(spin);
      const s = j === 4 ? 0.55 : 1;
      const ring = [MID + CASE_LOC[j][0] * turn, CROWN_Y + 2 + CASE_LOC[j][1] + bob];
      const SIDE = Math.PI / 2;
      if (sceneT < tIn + 600) {
        const u = easeOut((sceneT - tIn) / 600);
        cards.push({ x: mix(CARD_HAND[0], ring[0], u), y: mix(CARD_HAND[1], ring[1], u) - Math.sin(u * Math.PI) * 14, w: mix(1, 0.15 + 0.85 * Math.abs(turn), u), s: mix(1, s, u), back: false, a: u * (TAU + SIDE), d: 2 });
      } else if (sceneT < tOut) cards.push({ x: ring[0], y: ring[1], w: 0.15 + 0.85 * Math.abs(turn), s, back: turn < 0, a: SIDE, d: j });
      else {
        const u = easeIn((sceneT - tOut) / 450);
        cards.push({ x: mix(ring[0], CARD_HAND[0], u), y: mix(ring[1], CARD_HAND[1], u) - Math.sin(u * Math.PI) * 8, w: mix(0.15 + 0.85 * Math.abs(turn), 1, u), s: mix(s, 1, u), back: false, a: SIDE - u * TAU, d: 2 });
      }
    }
    cards.sort((p, q) => p.d - q.d);
    for (const c of cards) {
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.a);
      // On their sides, so the case's turn narrows them along their own length.
      g.scale(1.5 * c.s, c.w * 1.5 * c.s);
      ink(g, c.back ? '#7a1e18' : '#f2ece0', () => g.rect(-1.6, -2.4, 3.2, 4.8), 0.5);
      if (c.back) {
        g.strokeStyle = 'rgba(201,162,74,.8)';
        g.lineWidth = 0.4;
        g.strokeRect(-1.1, -1.9, 2.2, 3.8);
      } else oval(g, '#b02a20', 0, 0, 0.7, 0.9);
      g.restore();
    }
  }
  // Calli: from the bookshelves she walks over to the table (never across the model), steps in for the tap, back to her book.
  function duskAt() {
    const A = MID + 205;
    const w0 = 300;
    const w1 = at(0) + 1700;
    let x = A;
    const f = -1;
    let walking = false;
    if (sceneT >= w0) {
      const u = span(sceneT, w0, w1);
      x = mix(A, DUSK_HOME, u);
      walking = u < 1;
    }
    const inA = at(2) - 700;
    if (sceneT >= inA) {
      const u = ease(span(sceneT, inA, at(2) - 100));
      x = mix(DUSK_HOME, DUSK_TAP, u);
      walking = u > 0 && u < 1;
    }
    const outA = TALK[2].end;
    if (sceneT >= outA) {
      const u = ease(span(sceneT, outA, outA + 700));
      x = mix(DUSK_TAP, DUSK_HOME, u);
      walking = u > 0 && u < 1;
    }
    return { x, f, walking };
  }
  // The three, Greg and the model. who: who is speaking (null outside the talk).
  function drawThree(g, who) {
    const nod = (k) => (who === k ? Math.sin(clock / 170) * 0.05 : 0);
    // The Illusionist: a hand up to conjure, both up for the crown, a snap, a hand out to catch his cards.
    const eUp = Math.max(sp(0, 0, 300) * (1 - sp(0, 2400, 2700)), sp(5, 250, 400) * (1 - sp(5, 600, 800)), sp(5, 800, 1000) * (1 - sp(5, 1900, 2200)));
    const eBoth = sp(3, 0, 300) * (1 - sp(3, 1700, 2000));
    let eHands = mixHands([[6, -16], [10, -20]], [[6, -16], [21, -27]], eUp);
    eHands = mixHands(eHands, [[17, -25], [21, -29]], eBoth);
    const ePose = { ...seatedPose(), face: eUp || eBoth ? 'focus' : 'calm', tilt: nod('euan'), lean: -0.1 + 0.16 * Math.max(eUp, eBoth) };
    // William: the remote held up and pressed on his first line.
    const wPress = sp(1, -100, 150) * (1 - sp(1, 900, 1150));
    const wHands = mixHands([[6, -16], [10, -19]], [[6, -16], [13, -25]], wPress);
    const wPose = { ...seatedPose(), face: wPress ? 'focus' : 'calm', tilt: nod('william'), lean: -0.1 + 0.12 * wPress };
    // Calli: walking, standing with her book, leaning in to tap the vault with her pen.
    const D = duskAt();
    const tap = sp(2, 150, 450) * (1 - sp(2, 900, 1200));
    const dip = win(sceneT, at(2) + 420, at(2) + 520, 50);
    const dHands = mixHands([[7, -18], [11, -22]], [[7, -18], [17, -30 + dip]], tap);
    const dBody = { t: clock, ...(D.walking ? { walkD: D.x * D.f } : { pose: { ...stand(Math.sin(clock / 700)), face: who === 'dusk' || tap ? 'focus' : 'calm', tilt: nod('dusk'), look: 0, lean: 0.28 * tap } }) };
    const drawE = (h) => euanBody(h, { t: clock, pose: ePose }, 0, 0, false, LOOK, eHands, null, null);
    const drawW = (h) => (h.scale(-1, 1), williamBody(h, { t: clock, pose: wPose, skin: true }, 0, 0, false, LOOK, wHands, null, null));
    const drawD = (h) => (h.scale(D.f, 1), duskBody(h, dBody, 0, 0, false, LOOK, dHands, null, null));
    // Their shadows on the wall behind them, thrown up and away from the fire, flickering with it.
    const FX = DUCT.slats[0] - 190;
    const fl = 1 + 0.035 * Math.sin(clock * 0.011) + 0.02 * Math.sin(clock * 0.027);
    const shades = [
      [SPOT.euan.x, (h) => (drawArmchairAt(h, 1), drawE(h))],
      [D.x, drawD],
      [SPOT.william.x, (h) => (drawArmchairAt(h, -1), drawW(h))],
    ];
    for (const [sx, draw] of shades) {
      const d = sx - FX;
      castShadow(g, draw, sx + d * 0.32, ROOM_F - 30, (1.15 + d / 900) * fl, 1.3 * fl, -0.3 - d / 1400, 0.34);
    }
    drawArmchair(g, MID - 92, 1);
    drawArmchair(g, MID + 92, -1);
    drawModel(g);
    for (const [sx, w] of [[SPOT.euan.x, 30], [SPOT.william.x, 30], [D.x, 14]]) footShadow(g, sx, ROOM_F, w);
    // The Illusionist, his idle card flicking hand to hand while his hands are down.
    g.save();
    g.translate(SPOT.euan.x, ROOM_F);
    drawE(g);
    g.restore();
    if (eUp + eBoth < 0.05 && sceneT < at(3)) {
      const k = (clock % 500) / 500;
      g.fillStyle = '#0d0d10';
      g.fillRect(SPOT.euan.x + 6 + k * 6, ROOM_F - 24 - Math.sin(k * Math.PI) * 6, 3, 4);
    }
    // William and his remote: a brass box with a stub aerial, its bulb lit while he presses.
    g.save();
    g.translate(SPOT.william.x, ROOM_F);
    drawW(g);
    const [rx, ry] = wHands[1];
    ink(g, '#8a6a30', () => g.rect(rx - 1.5, ry - 2.5, 4, 3), 0.6);
    line(g, '#2a2a2c', 0.6, [[rx + 1.8, ry - 2.5], [rx + 3.2, ry - 6]]);
    oval(g, wPress > 0.5 ? '#ff6a4a' : '#5a2a20', rx + 1, ry - 1.4, 0.7, 0.7);
    g.restore();
    // Calli: her book in her near hand, her pen in the far one.
    g.save();
    g.translate(D.x, ROOM_F);
    drawD(g);
    g.fillStyle = '#1a1a1e';
    g.fillRect(6, -26, 9, 6);
    g.fillStyle = '#e8e0cc';
    g.fillRect(7, -25.5, 7, 5);
    const [px, py] = dHands[1];
    line(g, '#141416', 0.8, [[px, py], [px + 3.5, py + 2.4 - tap * 1.5]]);
    g.restore();
    // Greg sits by William's chair the whole talk (Adrian, Nov 30).
    footShadow(g, MID + 150, ROOM_F, 18);
    drawHound(g, MID + 150, ROOM_F, -1, 5, 0, GREG_SIZE * 0.9);
    // The room's light over all of it, then the fire's and the lamp's glow again on top, and the magic, which lights itself.
    roomLit(g, fl);
    drawCrown(g);
    const f = bossFig();
    if (f) light(g, '255,214,120', f.x, f.y - 3, 9, 0.4 * f.a);
    light(g, '255,200,130', MID, G0 - 14, 30, 0.2);
    // The Illusionist's conjuring hand catches gold.
    const glint = Math.max(eUp, eBoth);
    if (glint > 0.05) light(g, '255,214,120', CARD_HAND[0], CARD_HAND[1], 8 + Math.sin(clock / 90) * 1.5, 0.55 * glint);
    const pulse = win(sceneT, at(2) + 450, at(2) + 1300, 150);
    if (pulse > 0) light(g, '255,200,110', MID + 13, G0 + 5, 12, 0.8 * pulse);
  }
  // The sitting room's light map multiplied over it (and whatever's drawn in it), the fire's and lamp's glow on top. Every frame the room
  // shows: the crawl, the talk and the drop past it (Adrian, Nov 28: it went bright once you'd crawled past).
  function roomLit(g, fl = 1) {
    const L = roomLightMap();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
    g.globalCompositeOperation = 'source-over';
    light(g, '255,170,80', DUCT.slats[0] - 190, ROOM_F - 22, 60, 0.3 * fl, 40);
    light(g, '255,214,150', DUCT.slats[1] + 140, ROOM_F - 100, 22, 0.4);
  }
  // An armchair in a body's own units (for its shadow): its seat under the body at 0.
  function drawArmchairAt(h, f) {
    h.save();
    h.translate(0, -ROOM_F);
    drawArmchair(h, 0, f);
    h.restore();
  }
  // A film world point to the arena view's units (where drawBubble works), through the camera c.
  const toView = (c, x, y) => {
    const B = K.B;
    const [fx, fy] = K.toFrame(c, x, y);
    return [B.view.l + B.e / B.q + B.s * fx, B.view.t + B.f / B.q + B.s * fy];
  };

  // ---------- The lift ----------
  const gapY = (i) => SHAFT.top + i * STOREY;
  const carAt = (i) => gapY(i) - 91;
  // Floors: 1 (top, 5) is where the duct opens; the men get in at 3 (the kitchen's floor, Nov 28) and out at 5 (the lobby); V is 6.
  // The film starts at GO, once you've landed (DROP below). Nov 28 (Adrian: they walked far too fast and did nothing): they push the
  // Boss's dinner in on a cart (Nov 30 gone; Dec 1, Adrian: back, drawTrolley); in from the kitchen (WALK_IN), out at the lobby (WALK_OUT).
  const WALK_IN = 3000;
  const WALK_OUT = 3000;
  // Dec 6 (Adrian: Parker, Chapter 2, never seen; second pass the same day, his: "weird they died without fighting"): at the lobby a
  // rifle opens up from across it. Tracers fly through the car first (the cloche shot off the dinner; Adrian, Dec 6: this is 2D, a round
  // flies and is gone where it hits, no holes or splinters), then the one in the white shirt (b) takes two and drops; the dark one (a), out by the cart, backs in through the doors
  // firing his pistol out into the lobby, turns, runs, hops the body to the buttons, and a tracer through the doors takes him. Both lie in
  // the car, the doors open on them; only then J opens the vent (ASK). The beats are his; timings, hits, physics and his line are mine.
  const LT = { GO: 1500, STOP: 4300, IN: 5200, L1: 7400, L2: 10000, L3: 12400, L4: 14400, LOOK: 16600, HOLD: 17400, WHAT: 19000, NO: 20800, GO2: 22800, OUT: 25200, F0: 26740, PRESS: 29440, S2: 31190, ASK: 33690 };
  // Dec 6, third pass (Adrian: show the room past the doors, a really dark hallway, only some of it, never Parker): the dark one ducks
  // low by the cart in the hall (the rounds go over him), rises and backs to the doors firing down it, turns, runs in.
  const A_DUCK = LT.F0 + 140;
  const A_RISE = LT.F0 + 700;
  const A_BACK = LT.F0 + 850;
  const A_TURN = LT.F0 + 1950;
  const ARRIVE = LT.F0 + 2600;
  const A_STOP = -90;
  const A_PANEL = 40;
  const B_HITS = [LT.F0 + 520, LT.F0 + 640];
  const A_SHOTS = [150, 370, 600, 820, 1000].map((d) => A_BACK + d);
  const HITSTOP = 130;
  // The rifle's rounds: [at (arrival), height over the floor, what they hit]: the far wall, the cloche, or a man. Heights clear of
  // anyone standing in their line, so a round never passes through a body it doesn't hit.
  const INC = [
    [0, 64, 'wall'], [170, 70, 'wall'], [260, 60, 'wall'], [520, 42, 'b'], [640, 38, 'b'],
    [1050, 72, 'wall'], [1300, 70, 'wall'], [1800, 0, 'cloche'], [2150, 68, 'wall'],
  ].map(([d, h, k]) => ({ at: LT.F0 + d, h, k })).concat([{ at: LT.S2, h: 44, k: 'a' }]);
  const CLOCHE = INC.find((r) => r.k === 'cloche');
  const TR_X0 = -330;
  const TR_V = 2600;
  const LINES = [
    ['Mafia man', 'Did you hear that upstairs?', LT.L1],
    ['Other man', 'The kitchen dropped a tray.', LT.L2],
    ['Mafia man', 'On the roof?', LT.L3],
    ['Other man', 'It’s a big kitchen.', LT.L4],
    ['Other man', 'What?', LT.WHAT],
    ['Mafia man', 'Nothing. I thought I heard something.', LT.NO],
    ['Other man', 'Lobby, and the Boss hates waiting.', LT.OUT - 600],
    ['Mafia man', 'Come on, take us up!', LT.PRESS + 100],
  ];
  // Where J jumps to on the lift: each line, just before the shooting and the last round (a line's J never jumps a kill), then the vent.
  const LIFT_STOPS = [...LINES.map((L) => L[2]), LT.F0 - 200, LT.S2 - 300, LT.ASK].sort((a, b) => a - b);
  // A body falling like a stiff rod about its feet (from lean th0 at speed w0): it speeds up as it goes, two small bounces, still.
  function rodFall(s, w0) {
    let th = 0.02;
    let w = w0;
    let n = 0;
    for (let u = 0; u < s; u += 0.004) {
      w += 26 * Math.sin(th) * 0.004;
      th += w * 0.004;
      if (th >= Math.PI / 2) {
        th = Math.PI / 2;
        w = n++ < 2 ? -w * 0.22 : 0;
      }
    }
    return th;
  }
  const rodLand = (w0) => {
    let u = 0;
    while (rodFall(u, w0) < Math.PI / 2 - 1e-6 && u < 3) u += 0.01;
    return u * 1000;
  };
  const B_FALL = B_HITS[1] + HITSTOP + 380;
  const A_FALL = LT.S2 + HITSTOP + 70;
  const LOBBY_FL = () => carAt(5) + CAR_F;
  // [cue, at, what it plays]: the four without a player are played in the frame as before. The shooting's cues spawn its bits too.
  const LIFT_SOUNDS = [
    ['motor', LT.GO], ['ding1', LT.STOP], ['motor2', LT.GO2], ['ding2', LT.OUT - 800],
    ...INC.flatMap((r, i) => [[`in${i}`, r.at - 90, () => play(i % 3 ? 'rifle' : 'snipe')], [`hit${i}`, r.at, () => impact(r)]]),
    ...A_SHOTS.flatMap((at, i) => [[`as${i}`, at, () => pistolShot(at)], [`ac${i}`, at + 430, () => play('casing')]]),
    ...[0, 300, 560, 840, 1200, 1450].map((d, i) => [`press${i}`, LT.PRESS + d, () => play('detclick')]),
    ['bfall', B_FALL + rodLand(0.7), () => (play('bodyfall'), K.kick(0.12))],
    ['wall2', LT.S2 + HITSTOP + 50, () => play('thud')],
    ['afall', A_FALL + rodLand(1.1), () => (play('bodyfall'), K.kick(0.14))],
  ];
  // A round arriving: the sound of what it hit and a knock; the round is simply gone.
  function impact(r) {
    if (r.k === 'wall') {
      play('thunk');
      K.kick(0.08);
    } else if (r.k === 'cloche') {
      play('ping');
      play('clank');
      K.kick(0.12);
    } else {
      play('hitbig');
      K.kick(r.k === 'a' ? 0.4 : 0.28);
    }
  }
  // His pistol: the crack, a knock, the case out of the port to his right, bouncing on the floor.
  function pistolShot(at) {
    play('shot');
    K.kick(0.07);
    const [mx, my] = muzzle(at);
    bits.add({ k: 'brass', x: mx + 16, y: my - 2, vx: 60 + Math.random() * 40, vy: -140 - Math.random() * 50, vr: 18, life: 2400, floor: LOBBY_FL() - 1 });
  }
  function carY(t) {
    if (t < LT.GO) return carAt(1);
    if (t < LT.STOP) return mix(carAt(1), carAt(3), easeIO(span(t, LT.GO, LT.STOP)));
    if (t < LT.GO2) return carAt(3);
    if (t < LT.OUT) return mix(carAt(3), carAt(5), easeIO(span(t, LT.GO2, LT.OUT - 800)));
    return carAt(5);
  }
  // The duct's mouth in the shaft's left wall, MOUTH_UP over the car's roof; you crawl out to the right.
  const ROOF = carAt(1);
  const MOUTH_Y = ROOF - 150;
  const LIP = SHAFT.x0;
  const FALL_G = 900;
  let roofX = 0;
  // No cut between the crawl and the drop (Adrian, Nov 17): the shaft's picture carries the duct itself, its end at the mouth, and the
  // crawl hands over at HAND, before the shaft comes into its view, with the same camera.
  const DX = LIP - DUCT.end;
  const DY = MOUTH_Y - ductFloor(DUCT.end);
  const HAND = DUCT.end - 270;
  // The duct's picture and the room's lamp under it (both scenes), and the slats' light up through the grille.
  function ductBack(g) {
    g.drawImage(duct.c, duct.box[0], duct.box[1], duct.box[2], duct.box[3]);
    drawRoomFront(g, clock);
  }
  function slatLight(g, at) {
    const near = clamp01(1 - Math.abs(at - MID) / 160);
    for (let k = DUCT.slats[0]; k < DUCT.slats[1]; k += 8) glow(g, '255,196,120', k + 4, ductFloor(k) - 18, 5, 0.25 + near * 0.3, 22);
  }
  function shaftBack(g, cy) {
    if (!shaft) shaft = bakeShaft(K.px);
    g.drawImage(shaft.c, shaft.box[0], shaft.box[1], shaft.box[2], shaft.box[3]);
    drawShaftVent(g);
    // The duct stub through the wall: dark sheet metal, its seams, the kicked-out grille hanging off the top lip.
    g.fillStyle = '#121418';
    g.fillRect(LIP - 70, MOUTH_Y - DUCT_H, 70, DUCT_H);
    line(g, '#2a2c30', 2, [[LIP - 70, MOUTH_Y - DUCT_H], [LIP, MOUTH_Y - DUCT_H]]);
    line(g, '#2a2c30', 2, [[LIP - 70, MOUTH_Y], [LIP, MOUTH_Y]]);
    for (let sx = LIP - 60; sx < LIP; sx += 22) line(g, 'rgba(160,170,180,.12)', 1, [[sx, MOUTH_Y], [sx, MOUTH_Y - DUCT_H]]);
    if (ph !== 'drop') drawMouth(g);
    // Light from each door gap he passes, sweeping over the car.
    for (let i = 0; i <= 6; i++) {
      const d = Math.abs(gapY(i) - 30 - cy);
      if (d < 140) glow(g, '255,214,150', SHAFT.x0 + 10, gapY(i) - 30, 60, 0.4 * (1 - d / 140), 30);
    }
  }

  // Dec 7 (Adrian: darker, and things should cast light): the shaft's light map, multiplied over the shaft, the car, the men and you.
  // The brick dark but for each landing's door slit; the car's lamp filling the car and leaking round it; the kitchen and the hall lit
  // through their doors; a muzzle flash lights the doorway. Built each frame at a sixth of the screen through the camera (the car moves),
  // into one reused canvas; white past `right` (and left of `left`) so the duct and the winery keep their own light. The car's lamp
  // tube is drawn again over it.
  const SL = { c: null, g: null, ramp: null };
  function shaftLit(g, cy, o = {}) {
    const W = Math.ceil(g.canvas.width / 6);
    const H = Math.ceil(g.canvas.height / 6);
    if (!SL.ramp) {
      SL.ramp = canvas(64, 1);
      const rg = SL.ramp.getContext('2d');
      const gr = rg.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(1, '#fff');
      rg.fillStyle = gr;
      rg.fillRect(0, 0, 64, 1);
    }
    if (!SL.c || SL.c.width !== W || SL.c.height !== H) {
      SL.c = canvas(W, H);
      SL.g = SL.c.getContext('2d');
    }
    const h = SL.g;
    const m = g.getTransform();
    h.setTransform(1, 0, 0, 1, 0, 0);
    h.globalCompositeOperation = 'source-over';
    h.fillStyle = 'rgb(108,102,110)';
    h.fillRect(0, 0, W, H);
    h.setTransform(m.a / 6, m.b / 6, m.c / 6, m.d / 6, m.e / 6, m.f / 6);
    h.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= 6; i++) {
      glow(h, '255,196,136', SHAFT.x0 + 12, gapY(i) - 36, 110, 0.55, 64);
      glow(h, '255,206,150', SHAFT.x0 + 4, gapY(i) - 34, 26, 0.6, 40);
    }
    glow(h, '255,222,176', 0, cy + 44, 100, 1, 84);
    glow(h, '255,210,160', 0, cy + 40, 170, 0.32, 130);
    if (o.roof != null) glow(h, '196,204,222', o.roof, cy - 12, 70, 0.3, 36);
    if (o.kit > 0) glow(h, '255,236,212', KIT.dx + (KIT.b0 + KIT.b1) / 2 + 40, gapY(3) - 50, 220, 0.25 * o.kit, 120);
    if (o.hall > 0) glow(h, '255,250,244', (HALL.x0 + HALL.x1) / 2, carAt(5) + CAR_F - 50, 130, 0.7 * o.hall, 100);
    if (o.flash > 0) glow(h, '255,230,190', SHAFT.x0 + 20, cy + 50, 150, o.flash, 110);
    // The winery's light in through the second duct's grille, falling off back down it.
    glow(h, '255,200,136', D2.end - 20, d2Floor(D2.end) - 20, 420, 0.7, 60);
    // And the car's lamp a little way into its mouth behind you.
    glow(h, '230,210,180', SHAFT.x1 + 30, DROOF - 20, 170, 0.35, 50);
    h.fillStyle = '#fff';
    if (o.right != null) {
      h.drawImage(SL.ramp, o.right - 220, -1e5, 220, 2e5);
      h.fillRect(o.right, -1e5, 1e5, 2e5);
    }
    if (o.left != null) {
      h.save();
      h.translate(o.left, 0);
      h.scale(-1, 1);
      h.drawImage(SL.ramp, 0, -1e5, 24, 2e5);
      h.fillRect(24, -1e5, 1e5, 2e5);
      h.restore();
    }
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(SL.c, 0, 0, g.canvas.width, g.canvas.height);
    g.restore();
    // The lamp tube itself, lit, over the map.
    ink(g, '#f6e4b4', () => g.roundRect(-9, cy + ROOM_FRONT + 7, 18, 3, 1.5), 0.8);
    light(g, '255,214,150', 0, cy + ROOM_FRONT + 9, 30, 0.35, 12);
  }
  // A muzzle flash in the lobby shootout at t (the cracks drawMen lights the doorway with).
  const flashAt = (t) => (INC.some((r) => t > r.at - 90 && t < r.at - 30) || A_SHOTS.some((at) => t > at && t < at + 50) ? 1 : 0);

  // ---------- The duct's mouth in the shaft's wall (Nov 28, Adrian: it looked cheap) ----------
  // The wall cut through round it in section (brick courses, its shaft face ragged, soot round the hole, rust run down from the sill), a
  // riveted steel collar (top plate, the sill you crawl over seen from above, the face frame), a cable stapled down the wall, and the
  // grille: hung on its top hinge, shut until your head pushes it open, then it falls back, slaps the collar and swings shut. Mine.
  let mouthPic = null;
  function vfade(g, y0, y1, up) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, up ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)');
    gr.addColorStop(1, up ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    return gr;
  }
  function bakeMouth() {
    const box = [LIP - 30, MOUTH_Y - DUCT_H - 90, 50, DUCT_H + 170];
    const k = Math.min(K.px, 3);
    const c = canvas(box[2] * k, box[3] * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    const top = MOUTH_Y - DUCT_H - 4;
    const bot = MOUTH_Y + DUCT_FRONT + 4;
    // The wall in section, above and below the hole: dark brick in courses, each course ending a little in or out at the shaft's face.
    for (let y = box[1]; y < box[1] + box[3]; y += 6) {
      if (y + 6 > top && y < bot) continue;
      const row = Math.floor(y / 6);
      const out = [0, 1.6, 0.5, 2.2, 0.9][((row % 5) + 5) % 5];
      g.fillStyle = row % 2 ? '#3a241a' : '#2e1c14';
      g.fillRect(LIP - 13, y, 13 + out, 6);
      g.fillStyle = 'rgba(255,200,150,.16)';
      g.fillRect(LIP - 13, y, 13 + out, 0.6);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(LIP - 13 + (row % 2 ? 5 : 9), y, 0.6, 6);
      // Its face catches the shaft's light on the corner.
      g.fillStyle = 'rgba(220,196,170,.35)';
      g.fillRect(LIP + out - 0.8, y + 0.5, 0.8, 5);
    }
    // Soot round the hole, rust run down the wall under the sill.
    glow(g, '0,0,0', LIP - 2, MOUTH_Y - DUCT_H / 2, 22, 0.45, DUCT_H * 0.8);
    for (const [dx, len, a] of [[-6, 34, 0.35], [-1.5, 52, 0.3], [2.5, 22, 0.25]]) {
      g.fillStyle = `rgba(110,60,30,${a})`;
      g.beginPath();
      g.moveTo(LIP + dx - 1.2, bot);
      g.quadraticCurveTo(LIP + dx - 0.6, bot + len * 0.6, LIP + dx, bot + len);
      g.quadraticCurveTo(LIP + dx + 0.6, bot + len * 0.6, LIP + dx + 1.2, bot);
      g.closePath();
      g.fill();
    }
    // The cable: down the wall from above, stapled, drooping across over the hole and away up the shaft side.
    g.strokeStyle = '#232428';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(LIP - 8, box[1]);
    g.lineTo(LIP - 8, top - 18);
    g.quadraticCurveTo(LIP - 4, top - 6, LIP + 3, top - 9);
    g.quadraticCurveTo(LIP + 8, top - 12, LIP + 9, box[1] + 20);
    g.stroke();
    for (const y of [box[1] + 14, top - 30]) {
      g.fillStyle = '#4a4e56';
      g.fillRect(LIP - 10, y, 4, 1.2);
    }
    // The collar: the top plate, the sill seen from above with its lit front edge and its face under it, the face frame between, rivets.
    const plate = (x0, x1, y0, h, c) => ink(g, c, () => g.rect(x0, y0, x1 - x0, h), 0.8);
    plate(LIP - 14, LIP + 4, top, 4, '#2c2f35');
    g.fillStyle = 'rgba(210,216,226,.35)';
    g.fillRect(LIP - 13, top + 0.5, 16, 0.7);
    g.fillStyle = '#30343b';
    g.beginPath();
    g.moveTo(LIP - 14, MOUTH_Y + DUCT_BACK);
    g.lineTo(LIP + 4, MOUTH_Y + DUCT_BACK);
    g.lineTo(LIP + 5, MOUTH_Y + DUCT_FRONT);
    g.lineTo(LIP - 14, MOUTH_Y + DUCT_FRONT);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(LIP - 14, MOUTH_Y + DUCT_BACK, 18, 1.2);
    for (let x = LIP - 12; x < LIP + 3; x += 4) oval(g, 'rgba(120,110,90,.3)', x, MOUTH_Y + (Math.abs(x) % 3) * 0.6, 1.4, 0.4);
    g.fillStyle = 'rgba(220,226,236,.55)';
    g.fillRect(LIP - 14, MOUTH_Y + DUCT_FRONT - 0.7, 19, 0.7);
    plate(LIP - 14, LIP + 5, MOUTH_Y + DUCT_FRONT, 3.2, '#1c1e22');
    ink(g, '#262930', () => g.rect(LIP, top + 4, 3.6, MOUTH_Y + DUCT_BACK - top - 4), 0.8);
    g.fillStyle = 'rgba(210,216,226,.22)';
    g.fillRect(LIP + 2.6, top + 5, 0.6, MOUTH_Y + DUCT_BACK - top - 6);
    for (let y = top + 8; y < MOUTH_Y - 2; y += 7) oval(g, '#5a5e66', LIP + 1.8, y, 0.7, 0.7);
    for (let x = LIP - 11; x < LIP + 3; x += 5) {
      oval(g, '#5a5e66', x, top + 2, 0.7, 0.7);
      oval(g, '#4a4e56', x, MOUTH_Y + DUCT_FRONT + 1.6, 0.7, 0.7);
    }
    // Fade the cut wall away up and down so it never ends on an edge.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vfade(g, box[1], box[1] + 50, true);
    g.fillRect(box[0], box[1], box[2], 50);
    g.fillStyle = vfade(g, box[1] + box[3] - 60, box[1] + box[3], false);
    g.fillRect(box[0], box[1] + box[3] - 60, box[2], 60);
    return (mouthPic = { c, box });
  }
  // The grille's angle on its hinge (0 shut against the collar, out toward PI/2) and its swing.
  let grA = 0;
  let grV = 0;
  function grilleStep(dt) {
    const s = Math.min(dt, 40) / 1000;
    const push = ph === 'drop' && dr.air < 0 ? clamp01((dr.x - (LIP - 30)) / 26) * 1.35 : 0;
    if (push >= grA && push > 0) {
      if (grA < 0.04 && push >= 0.04) play('creak');
      grA = push;
      grV = 0;
      return;
    }
    // A pendulum on its hinge, a little friction; it can't swing in past the collar, so it slaps it and bounces.
    grV += (-26 * Math.sin(grA) - 0.9 * grV) * s;
    grA += grV * s;
    if (grA < 0) {
      if (grV < -0.8) play('clank');
      grA = 0;
      grV = Math.abs(grV) > 0.3 ? -grV * 0.4 : 0;
    }
  }
  function drawMouth(g) {
    const M = mouthPic ?? bakeMouth();
    g.drawImage(M.c, M.box[0], M.box[1], M.box[2], M.box[3]);
    // The grille, seen a little from above as everything here is: its hinge edge runs back to front (DUCT_BACK to DUCT_FRONT); out on
    // its hinge it shows its face, louvres across it; shut it's the frame edge on against the collar.
    const hx = LIP + 3.6;
    const hy = MOUTH_Y - DUCT_H - 1;
    const len = DUCT_H + 1;
    const vx = Math.sin(grA) * len;
    const vy = Math.cos(grA) * len;
    const b = DUCT_BACK - 0.8;
    const f = DUCT_FRONT + 0.8;
    const quad = (u0, u1, z0, z1) => [[hx + vx * u0, hy + vy * u0 + z0], [hx + vx * u1, hy + vy * u1 + z0], [hx + vx * u1, hy + vy * u1 + z1], [hx + vx * u0, hy + vy * u0 + z1]];
    const path = (pts) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    // Its frame's thickness under it, then its face, louvres, its outline, the hinge's two knuckles on the top plate.
    const th = 1.8 * Math.cos(grA) + 0.6;
    path(quad(0, 1, b, f).map(([x, y]) => [x + th, y]));
    g.fillStyle = '#141518';
    g.fill();
    path(quad(0, 1, b, f));
    g.fillStyle = '#30343a';
    g.fill();
    for (let k = 1; k < 7; k++) {
      const [p0, , , p3] = quad(k / 7, k / 7, b + 1, f - 1);
      line(g, '#121316', 1.3, [p0, p3]);
      line(g, 'rgba(200,208,220,.3)', 0.5, [[p0[0] + 0.9, p0[1] + 0.5], [p3[0] + 0.9, p3[1] + 0.5]]);
    }
    path(quad(0, 1, b, f));
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.stroke();
    for (const z of [b + 1.6, f - 1.6]) oval(g, '#5a5e66', hx, hy + z, 1.1, 1.1);
  }
  // DROP, played: crawl out over the lip, a tucked front flip down onto the roof, a low landing, then the film at GO.
  // air / land: the clock when it left the lip / touched the roof, -1 before.
  const dr = { x: LIP - 56, y: MOUTH_Y, vx: 0, vy: 0, step: 0, air: -1, land: -1 };
  // Nov 28 (Adrian: it cut from the landing straight to him flat on the roof): the landing's crouch, hands on the steel (LAND_HOLD),
  // then down onto hands and knees and flat, the lift film's own pose, before it starts.
  const DROP_LAND_MS = 1150;
  const LAND_HOLD = 380;
  const LAND_HANDS = [[10, -3], [14, -5]];
  function dropStep(dt, keys) {
    const s = dt / 1000;
    const want = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
    if (dr.air < 0) {
      dr.vx += (want * CRAWL_V - dr.vx) * Math.min(1, dt / 120);
      const before = dr.x;
      dr.x = Math.max(HAND + DX, dr.x + dr.vx * s);
      const was = dr.step;
      dr.step = (dr.step + Math.abs(dr.x - before) / 34) % 1;
      if (Math.floor(was * 2) !== Math.floor(dr.step * 2)) play('ductstep');
      if (dr.x > LIP - 6) {
        dr.air = clock;
        dr.vx = Math.max(dr.vx, 70);
        dr.vy = -60;
        play('swoosh');
        play('cloth');
      }
    } else if (dr.land < 0) {
      // A little steering in the air, but never back into the gap between the wall and the car.
      dr.vx += ((want ? want * 80 : 40) - dr.vx) * Math.min(1, dt / 200);
      if (dr.x < -44) dr.vx = Math.max(dr.vx, 60);
      dr.x = Math.min(SHAFT.x1 - 24, dr.x + dr.vx * s);
      dr.vy += FALL_G * s;
      dr.y += dr.vy * s;
      if (dr.y >= ROOF) {
        dr.y = ROOF;
        dr.x = Math.max(-44, Math.min(44, dr.x));
        dr.land = clock;
        play('heavyland');
        K.kick(0.4);
        bits.burst('puff', dr.x, ROOF - 2, 9, { v: 90, g: -20, life: 700, spread: Math.PI, w: 16, drag: 3, c: '#4a4440' });
        bits.burst('spark', dr.x, ROOF - 1, 4, { v: 120, g: 500, life: 300, spread: Math.PI });
      }
    } else if (clock - dr.land > DROP_LAND_MS) {
      roofX = dr.x;
      ph = 'lift';
      pt = LT.GO;
    }
  }
  function dropFrame(g) {
    const a = dr.air < 0 ? 0 : (clock - dr.air) / 1000;
    const since = dr.land < 0 ? 1e9 : clock - dr.land;
    // The car dips on its cables under him.
    const dip = since < 400 ? Math.sin(since / 40) * (1 - since / 400) * 2.5 : 0;
    const fall = { x: mix(dr.x, 0, 0.5), y: mix(dr.y, ROOF, 0.5) - 30 - ROOF, z: 2.3, roll: 0 };
    let c;
    if (dr.air < 0) {
      // Still in the duct: the crawl's own camera, turning to frame the fall over the last stretch to the lip.
      const k = ease(clamp01((dr.x - (LIP - 150)) / 144));
      const crawl = { x: dr.x + 70, y: dr.y - 20 - ROOF, z: 2.5 + Math.sin(clock / 4000) * 0.04 };
      c = vc = { x: mix(crawl.x, fall.x, k), y: mix(crawl.y, fall.y, k), z: mix(crawl.z, fall.z, k), roll: 0 };
    } else c = easeCam(dr.land < 0 ? fall : { x: 0, y: -30, z: 2.4, roll: -0.03 });
    K.camera(g, { ...c, y: c.y + ROOF }, clock, 0.4);
    shaftBack(g, ROOF);
    // The duct itself up to the mouth (the shaft's door slits just left of its wall stay clear).
    g.save();
    g.beginPath();
    g.rect(LIP - 6 - 4000, ROOF - 4000, 4000, 8000);
    g.clip();
    g.translate(DX, DY);
    ductBack(g);
    drawThree(g, null);
    slatLight(g, dr.x - DX);
    g.restore();
    drawMouth(g);
    drawCar(g, ROOF + dip, 1);
    let P;
    let reach = null;
    let rot = 0;
    if (dr.air < 0) {
      const u = Math.abs(dr.vx) < 5 ? 0.25 : dr.step;
      P = crawlPose(u);
      reach = crawlHands(u);
    } else if (dr.land < 0) {
      // Out head first from the crawl's lean, tucked round, opening out feet down before the roof.
      P = a < 0.42 ? ST('tuck', 2) : ST('air', 6);
      rot = mix(1.0, TAU, ease(clamp01(a / 0.5)));
    } else {
      const k = easeIO(clamp01((since - LAND_HOLD) / (DROP_LAND_MS - LAND_HOLD - 100)));
      P = k > 0 ? mixPose(ST('crouch', 3), crawlPose(0.25, 1), k) : ST('crouch', Math.min(3, Math.floor((since / LAND_HOLD) * 4)));
      reach = mixHands(LAND_HANDS, crawlHands(0.25, 1), k);
    }
    g.save();
    g.translate(dr.x, dr.y + dip - O.hipH);
    g.rotate(rot);
    hero(g, 0, O.hipH, { f: 1, P, reach, st: { pistol: false, pouch: 0, det: false, launcherIn: false, bag: 0.2 } }, clock);
    g.restore();
    // The duct's light as the crawl had it, and the shaft's (Dec 7).
    g.save();
    g.beginPath();
    g.rect(LIP - 6 - 4000, ROOF - 4000, 4000, 8000);
    g.clip();
    g.translate(DX, DY);
    ductLit(g);
    g.restore();
    shaftLit(g, ROOF + dip, { roof: dr.air < 0 ? null : dr.x, left: LIP - 4 });
    glow(g, '120,130,150', dr.x + 10, dr.y - 18, 90, 0.08, 40);
    bits.draw(g);
  }
  // ---------- The kitchen's floor (Nov 28, Adrian) ----------
  // The car stops at the kitchen's floor: the doors open on a slice of Area 4's kitchen (basement.js, baked once with its own light map;
  // the chef stirring and the steam live), fading to black on the left and top. Basement x + KIT.dx is the film's x, its floor the
  // landing's. Then the two walk in and out again at the lobby (Nov 30, Adrian: no cart, no food, they only talk). The slice, the moves
  // and every number mine.
  const KIT = { b0: 1680, b1: 1960, y0: -130, y1: 26, dx: SHAFT.x0 - 6 - 1960 };
  let kitPic = null;
  function bakeKitchen() {
    const pic = bakeBasement(K.px, KIT.b0 - 40, KIT.b1 + 40);
    const L = basementLight();
    const k = Math.min(K.px, 2.2);
    const w = KIT.b1 - KIT.b0;
    const h = KIT.y1 - KIT.y0;
    const mk = () => {
      const c = canvas(Math.ceil(w * k), Math.ceil(h * k));
      const g = c.getContext('2d');
      g.scale(k, k);
      g.translate(-KIT.b0, -KIT.y0);
      return [c, g];
    };
    const [pc, pg] = mk();
    pg.drawImage(pic.c, pic.box[0], pic.box[1], pic.box[2], pic.box[3]);
    const [lc, lg] = mk();
    lg.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
    // The fade: to black at the left, at the top and under the floor's cut, so the slice never ends on an edge.
    const [fc, fg] = mk();
    const band = (x0, y0, x1, y1, stops) => {
      const gr = fg.createLinearGradient(x0, y0, x1, y1);
      for (const [u, a] of stops) gr.addColorStop(u, `rgba(0,0,0,${a})`);
      fg.fillStyle = gr;
      fg.fillRect(KIT.b0, KIT.y0, w, h);
    };
    band(KIT.b0, 0, KIT.b0 + 90, 0, [[0, 1], [0.6, 0.55], [1, 0]]);
    band(0, KIT.y0, 0, KIT.y0 + 46, [[0, 1], [1, 0]]);
    band(0, KIT.y1 - 16, 0, KIT.y1, [[0, 0], [1, 1]]);
    return (kitPic = { pic: pc, light: lc, fade: fc, w, h });
  }
  // The chef at his stockpot (chase.js's, at its spot): stirring, his apron and cap.
  function drawChef(g) {
    const P = stand(Math.sin(clock / 900));
    P.lean = 0.1;
    P.face = 'focus';
    const hand = [12 + Math.cos(clock / 300) * 2.5, -38 + Math.sin(clock / 300) * 1.2];
    g.save();
    g.translate(1792, BM.BACK + 3);
    g.scale(0.92, 0.92);
    mafiaBody(g, { id: 1, t: clock, pose: P, hair: 0 }, 0, 0, false, { ...LOOK, cape: 'none' }, [[5, -20], hand], null, null);
    const tl = rot(-4, -11, P.lean);
    const tr = rot(7, -11, P.lean);
    ink(g, '#ece6d8', () => {
      g.moveTo(P.hx + tl[0], P.hy + tl[1]);
      g.lineTo(P.hx + tr[0], P.hy + tr[1]);
      g.lineTo(P.hx + 9, -5);
      g.lineTo(P.hx - 5, -5);
      g.closePath();
    }, 1);
    const sh = rot(0, -O.torso, P.lean);
    const hd = rot(1, -(O.headRy - 1.5), P.lean * 0.5);
    const hx = P.hx + sh[0] + hd[0];
    const hy = P.hy + sh[1] + hd[1];
    ink(g, '#f2eee4', () => g.rect(hx - 9, hy - O.headRy - 2, 18, 5), 1);
    ink(g, '#f2eee4', () => {
      g.moveTo(hx - 9, hy - O.headRy - 1);
      g.quadraticCurveTo(hx - 14, hy - O.headRy - 16, hx - 2, hy - O.headRy - 14);
      g.quadraticCurveTo(hx + 6, hy - O.headRy - 20, hx + 12, hy - O.headRy - 10);
      g.lineTo(hx + 9, hy - O.headRy - 1);
      g.closePath();
    }, 1.1);
    line(g, '#9a9aa0', 1.4, [hand, [hand[0] + 3, hand[1] + 16]]);
    g.restore();
  }
  function drawKitchen(g, open) {
    if (open <= 0) return;
    const P = kitPic ?? bakeKitchen();
    const fy = gapY(3);
    g.save();
    g.translate(KIT.dx, fy);
    g.beginPath();
    g.rect(KIT.b0, KIT.y0, P.w, P.h);
    g.clip();
    g.drawImage(P.pic, KIT.b0, KIT.y0, P.w, P.h);
    drawBasementLive(g, clock, 1800);
    drawChef(g);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(P.light, KIT.b0, KIT.y0, P.w, P.h);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(P.fade, KIT.b0, KIT.y0, P.w, P.h);
    if (open < 1) {
      g.fillStyle = `rgba(0,0,0,${(1 - open).toFixed(3)})`;
      g.fillRect(KIT.b0, KIT.y0, P.w, P.h);
    }
    g.restore();
    // The landing's doorway on the kitchen side (its jamb, a brass edge) and the sill plate across to the car, seen from above.
    const x = SHAFT.x0 - 6;
    g.globalAlpha = open;
    ink(g, '#14100c', () => g.rect(x - 3, fy - 66, 6, 66), 0.8);
    g.fillStyle = 'rgba(201,162,74,.55)';
    g.fillRect(x + 2, fy - 64, 0.8, 62);
    const sb = fy + ROOM_BACK * 0.6;
    const sf = fy + ROOM_FRONT * 0.6;
    // Dec 8: the hall's sill (dark steel, brass nosing), not a pale grey slab.
    g.fillStyle = '#17181b';
    g.fillRect(x - 3, sb, SHAFT.x0 + 16 - x + 3, sf - sb);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x - 3, sb, SHAFT.x0 + 16 - x + 3, 1.6);
    g.fillStyle = BRASS_EDGE;
    g.fillRect(x - 3, sf - 0.9, SHAFT.x0 + 16 - x + 3, 0.9);
    ink(g, '#0e0f11', () => g.rect(x - 3, sf, SHAFT.x0 + 16 - x + 3, 3), 0.6);
    g.globalAlpha = 1;
  }
  // ---------- The lobby's back hall (Dec 6, Adrian: a really dark one, only some of it, never Parker) ----------
  // Past the lift's doors at the lobby: a short stretch of the hotel's service hall, smaller than the kitchen's glimpse. Oxblood paper,
  // walnut wainscot with gold-lined panels, a picture rail, a parquet floor with a runner seen from above, one brass sconce, a closed
  // door; it goes to black toward the far end, where the rounds come from. Baked once; its dark multiplied over whoever is in it.
  // Coordinates: x world, y from the lobby floor (fl). Look and layout mine.
  // Dec 8 (Adrian: the red wall met the lift on a grey band): its wall runs on to the car's own wall (x1); its floor stops at the
  // shaft's wall line (FLOOR_X1), where the landing's sill takes over.
  const HALL = { x0: -236, x1: SHAFT.x0 + 16, top: -130, bot: 26, sconce: -132, door: [-196, -168] };
  const FLOOR_X1 = SHAFT.x0 - 6;
  let hallPic = null;
  function bakeHall() {
    const k = Math.min(K.px, 2.2);
    const w = HALL.x1 - HALL.x0;
    const h = HALL.bot - HALL.top;
    const mk = () => {
      const c = canvas(Math.ceil(w * k), Math.ceil(h * k));
      const g = c.getContext('2d');
      g.scale(k, k);
      g.translate(-HALL.x0, -HALL.top);
      return [c, g];
    };
    const FB = ROOM_BACK;
    const FF = ROOM_FRONT;
    const [pc, g] = mk();
    g.fillStyle = '#070504';
    g.fillRect(HALL.x0, HALL.top, w, h);
    // Ceiling and its cornice.
    g.fillStyle = '#120d0a';
    g.fillRect(HALL.x0, HALL.top, w, 22);
    g.fillStyle = '#24180f';
    g.fillRect(HALL.x0, -108, w, 5);
    g.fillStyle = 'rgba(201,162,74,.35)';
    g.fillRect(HALL.x0, -103.5, w, 0.6);
    // Wallpaper: oxblood with a darker stripe, flat.
    g.fillStyle = '#3a1918';
    g.fillRect(HALL.x0, -103, w, 59);
    g.fillStyle = '#2f1413';
    for (let x = HALL.x0 + 2; x < HALL.x1; x += 9) g.fillRect(x, -103, 3, 59);
    // Picture rail.
    g.fillStyle = '#2a1a10';
    g.fillRect(HALL.x0, -92, w, 2);
    // The closed door: a walnut leaf in a dark frame, two panels, a brass knob.
    const [d0, d1] = HALL.door;
    ink(g, '#1a0f08', () => g.rect(d0 - 3, -86, d1 - d0 + 6, 86 + FB), 1);
    g.fillStyle = '#2c180c';
    g.fillRect(d0, -83, d1 - d0, 83 + FB);
    g.strokeStyle = 'rgba(201,162,74,.35)';
    g.lineWidth = 0.6;
    g.strokeRect(d0 + 4, -78, d1 - d0 - 8, 30);
    g.strokeRect(d0 + 4, -42, d1 - d0 - 8, 28);
    oval(g, '#b8913f', d1 - 4.5, -42, 1.3, 1.3);
    // Chair rail and wainscot with its gold-lined panels (stopping at the door).
    const wains = (a, b) => {
      g.fillStyle = '#2a170c';
      g.fillRect(a, -44, b - a, 44 + FB);
      g.fillStyle = '#4a2c18';
      g.fillRect(a, -46, b - a, 3);
      g.fillStyle = 'rgba(201,162,74,.5)';
      g.fillRect(a, -46, b - a, 0.6);
      g.strokeStyle = 'rgba(201,162,74,.4)';
      g.lineWidth = 0.6;
      for (let x = a + 4; x + 26 < b; x += 32) g.strokeRect(x, -38, 26, 22);
    };
    wains(HALL.x0, d0 - 3);
    wains(d1 + 3, HALL.x1);
    // The sconce: a brass back plate and a small cream shade (lit live).
    ink(g, '#8a6a2c', () => g.roundRect(HALL.sconce - 2.5, -74, 5, 9, 1.5), 0.6);
    line(g, '#8a6a2c', 1, [[HALL.sconce, -69], [HALL.sconce + 4, -71]]);
    ink(g, '#e9dcc0', () => {
      g.moveTo(HALL.sconce + 1, -71);
      g.lineTo(HALL.sconce + 7, -71);
      g.lineTo(HALL.sconce + 8.5, -66);
      g.lineTo(HALL.sconce - 0.5, -66);
      g.closePath();
    }, 0.6);
    // The floor seen from above: dark parquet, a runner with a gold border, its near edge and the cut under it.
    const fw = FLOOR_X1 - HALL.x0;
    g.fillStyle = '#22140a';
    g.fillRect(HALL.x0, FB, fw, FF - FB);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 0.5;
    for (let x = HALL.x0 + 3; x < FLOOR_X1 - 2; x += 7) {
      g.beginPath();
      g.moveTo(x, FB);
      g.lineTo(x + 2, FF);
      g.stroke();
    }
    g.fillStyle = '#4a1513';
    g.fillRect(HALL.x0, FB + 5, fw, FF - FB - 9);
    g.fillStyle = 'rgba(201,162,74,.55)';
    g.fillRect(HALL.x0, FB + 6.5, fw, 0.6);
    g.fillRect(HALL.x0, FF - 5.6, fw, 0.6);
    g.fillStyle = 'rgba(255,214,170,.12)';
    g.fillRect(HALL.x0, FF - 1, fw, 1);
    ink(g, '#120b06', () => g.rect(HALL.x0, FF, fw, 5), 0.8);
    // The light: a cool dark, the sconce's pool on the wall and floor, the lift's warm spill out of the doors onto the runner.
    const [lc, lg] = mk();
    lg.fillStyle = 'rgb(96,86,90)';
    lg.fillRect(HALL.x0, HALL.top, w, h);
    lg.globalCompositeOperation = 'lighter';
    glow(lg, '255,196,130', HALL.sconce + 4, -60, 60, 0.6, 52);
    glow(lg, '255,190,120', HALL.sconce + 4, 2, 40, 0.3, 12);
    glow(lg, '255,206,150', HALL.x1, -30, 70, 0.6, 50);
    glow(lg, '255,206,150', HALL.x1 - 10, 2, 60, 0.45, 14);
    // White (no change) toward the car, so its dark never stops on a line through a man in the doorway (Dec 8).
    lg.globalCompositeOperation = 'source-over';
    const rgr = lg.createLinearGradient(HALL.x1 - 50, 0, HALL.x1, 0);
    rgr.addColorStop(0, 'rgba(255,255,255,0)');
    rgr.addColorStop(1, '#fff');
    lg.fillStyle = rgr;
    lg.fillRect(HALL.x1 - 50, HALL.top, 50, h);
    // The fade: to black down the hall (where the rifle is), at the ceiling, and under the floor's cut.
    const [fc, fg] = mk();
    const band = (x0, y0, x1, y1, stops) => {
      const gr = fg.createLinearGradient(x0, y0, x1, y1);
      for (const [u, a2] of stops) gr.addColorStop(u, `rgba(0,0,0,${a2})`);
      fg.fillStyle = gr;
      fg.fillRect(HALL.x0, HALL.top, w, h);
    };
    band(HALL.x0, 0, HALL.x0 + 100, 0, [[0, 1], [0.55, 0.6], [1, 0]]);
    band(0, HALL.bot - 14, 0, HALL.bot, [[0, 0], [1, 1]]);
    // Its top cut away soft (the picture, its light and its fade), so it melts into the shaft's brick: no ruled line.
    for (const c of [pc, lc, fc]) {
      const q = c.getContext('2d');
      q.globalCompositeOperation = 'destination-out';
      const gr = q.createLinearGradient(0, HALL.top, 0, HALL.top + 34);
      gr.addColorStop(0, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = gr;
      q.fillRect(HALL.x0, HALL.top, w, 34);
      q.globalCompositeOperation = 'source-over';
    }
    return (hallPic = { pic: pc, light: lc, fade: fc, w, h });
  }
  // The hall behind everything (open: the doors 0-1).
  function drawHall(g, fl, open) {
    if (open <= 0) return;
    const P = hallPic ?? bakeHall();
    g.save();
    g.globalAlpha = open;
    g.drawImage(P.pic, HALL.x0, fl + HALL.top, P.w, P.h);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(P.light, HALL.x0, fl + HALL.top, P.w, P.h);
    g.restore();
    // The landing's doorway on the hall side (its jamb, a brass edge) and the sill plate across to the car, seen from above.
    const x = SHAFT.x0 - 6;
    g.globalAlpha = open;
    const sb = fl + ROOM_BACK * 0.6;
    const sf = fl + ROOM_FRONT * 0.6;
    // Dec 8: dark steel with a brass nosing (it was a pale grey slab between the runner and the car's carpet).
    g.fillStyle = '#17181b';
    g.fillRect(x - 3, sb, SHAFT.x0 + 16 - x + 3, sf - sb);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x - 3, sb, SHAFT.x0 + 16 - x + 3, 1.6);
    g.fillStyle = BRASS_EDGE;
    g.fillRect(x - 3, sf - 0.9, SHAFT.x0 + 16 - x + 3, 0.9);
    ink(g, '#0e0f11', () => g.rect(x - 3, sf, SHAFT.x0 + 16 - x + 3, 3), 0.6);
    g.globalAlpha = 1;
  }
  const BRASS_EDGE = 'rgba(201,162,74,.7)';
  // Over the men in it: the hall's dark (multiplied), the fade, the jamb they pass in front of, the sconce's bulb.
  function hallOver(g, fl, open) {
    const P = hallPic ?? bakeHall();
    g.save();
    g.beginPath();
    g.rect(HALL.x0, fl + HALL.top, P.w, P.h);
    g.clip();
    g.globalAlpha = open;
    g.globalCompositeOperation = 'multiply';
    g.drawImage(P.light, HALL.x0, fl + HALL.top, P.w, P.h);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(P.fade, HALL.x0, fl + HALL.top, P.w, P.h);
    g.restore();
    // No jamb post (Adrian, Dec 6: the brown post with its gold line went).
    light(g, '255,214,160', HALL.sconce + 4, fl - 67, 7, 0.7 * open);
  }
  // Where the two are (car x): in from the kitchen, standing through the ride, out at the lobby. The cart between them (Dec 1, Adrian:
  // they bring the Boss's dinner again): a pushes, b backs in guiding it, both with their hands on its brass bars.
  const pace = (u) => 0.55 * u + 0.45 * ease(u);
  // Their walk out stops when the rifle opens up (F0): the dark one out past the doors in front of the cart, the cart across the doorway,
  // the white shirt in the car behind it.
  function menAt(t) {
    const uin = clamp01((t - LT.IN) / WALK_IN);
    const uout = clamp01((Math.min(t, LT.F0) - LT.OUT + 200) / WALK_OUT);
    const off = -135 * (1 - pace(uin)) - 150 * pace(uout);
    return { a: -30 + off, b: 23 + off, cart: -19 + off, walking: (uin > 0 && uin < 1) || (uout > 0 && t < LT.F0), shot: t >= LT.F0 };
  }
  const M0 = () => menAt(LT.F0);
  // A hit's knock: held still for the hit-stop, then thrown back d, slowing (a body's own drag).
  const knock = (t, at, d) => (t < at + HITSTOP ? 0 : d * (1 - Math.exp(-(t - at - HITSTOP) / 120)));
  // The white shirt: flinches at the first rounds, two hits (each held a beat), his knees go, then over backwards like a falling rod.
  function bState(t) {
    const x = M0().b + knock(t, B_HITS[0], 2.5) + knock(t, B_HITS[1], 2);
    const flinch = ease(clamp01((t - LT.F0 - 60) / 160));
    if (t < B_HITS[0]) return { x, f: -1, rot: 0, P: { ...stand(Math.sin(clock / 700 + 2)), hy: stand().hy + 2.5 * flinch, lean: -0.18 * flinch, face: flinch > 0.2 ? 'surprised' : 'calm' } };
    const since = t - (t < B_HITS[1] ? B_HITS[0] : B_HITS[1]);
    const frame = since < HITSTOP ? 1 : Math.min(5, 1 + Math.floor((since - HITSTOP) / 70));
    const rot = rodFall((t - B_FALL) / 1000, 0.7);
    const buckle = ease(clamp01((t - B_HITS[1] - HITSTOP) / 320)) * (1 - rot / (Math.PI / 2));
    const P = { ...ST('hit', frame) };
    P.hy += 7 * buckle;
    P.face = t > B_FALL + 150 ? 'ko' : 'hurt';
    return { x, f: -1, rot, P };
  }
  // The dark one: backing in through the doors firing out at the lobby (each shot a kick up and back), a quick turn, the run with a hop
  // over the body, at the buttons, then the round: held, thrown into the wall, and over backwards.
  const recoil = (t) => A_SHOTS.reduce((s, at) => s + (t >= at ? Math.exp(-(t - at) / 90) : 0), 0);
  function bodySpan() {
    const b = bState(LT.ASK);
    return [b.x - 4, b.x + 46];
  }
  function aState(t) {
    const a0 = M0().a;
    if (t < A_BACK) {
      // Down low by the cart (the rounds go over him), the pistol out, then up again.
      const low = ease(clamp01((t - A_DUCK) / 160)) * (1 - ease(clamp01((t - A_RISE) / 150)));
      const turn = clamp01((t - LT.F0 - 60) / 140);
      const f = turn < 0.5 ? mix(1, 0.72, turn * 2) : -mix(0.72, 1, (turn - 0.5) * 2);
      const P = { ...mixPose(stand(), ST('crouch', 0), low), face: t < A_DUCK ? 'surprised' : 'worried' };
      return { x: a0, f, o: { pose: P }, reach: turn >= 0.5 ? [[12, -24 + 10 * low], [16, -24 + 10 * low]] : null, gun: turn >= 0.5, aim: -0.05, y: 0 };
    }
    if (t < A_TURN) {
      const u = clamp01((t - A_BACK) / (A_TURN - A_BACK - 120));
      const x = mix(a0, A_STOP, 0.55 * u + 0.45 * easeOut(u)) + 1.6 * recoil(t);
      const kick = recoil(t);
      const P = { ...stand(), face: 'menace' };
      return { x, f: -1, o: u > 0 && u < 1 ? { walkD: -(x - a0) } : { pose: P }, reach: [[13, -25 - 2 * kick], [17 - 2 * kick, -25 - 3 * kick]], gun: true, aim: -0.04 - 0.32 * kick, y: 0 };
    }
    if (t < A_TURN + 140) {
      const u = (t - A_TURN) / 140;
      return { x: A_STOP, f: u < 0.5 ? -mix(1, 0.72, u * 2) : mix(0.72, 1, (u - 0.5) * 2), o: { pose: { ...stand(), face: 'worried' } }, gun: true, aim: 0.9, y: 0 };
    }
    if (t < ARRIVE) {
      const u = (t - A_TURN - 140) / (ARRIVE - A_TURN - 140);
      const x = mix(A_STOP, A_PANEL, u < 0.85 ? (u / 0.85) * 0.92 : 0.92 + 0.08 * easeOut((u - 0.85) / 0.15));
      const [h0, h1] = bodySpan();
      const y = x > h0 && x < h1 ? -10 * Math.sin((Math.PI * (x - h0)) / (h1 - h0)) : 0;
      return { x, f: 1, o: { walkD: x - A_STOP, run: true }, gun: true, aim: 0.9, y };
    }
    if (t < LT.S2) {
      const tap = Math.abs(Math.sin((t - ARRIVE) / 95));
      const back = win(t, ARRIVE + 800, ARRIVE + 1400, 200);
      return { x: A_PANEL, f: 1, o: { pose: { ...stand(Math.sin(clock / 300)), face: 'worried', lean: 0.12, tilt: -0.5 * back } }, reach: [[10 + tap * 2.2, -35 + tap], [5, -21]], gun: true, aim: 1.3, y: 0 };
    }
    const s2 = t - LT.S2;
    const x = A_PANEL + (s2 < HITSTOP ? 0 : 6 * easeOut(clamp01((s2 - HITSTOP) / 60)));
    const lean = s2 < HITSTOP ? 0 : 0.2 * Math.sin(clamp01((s2 - HITSTOP) / 160) * Math.PI);
    const rot = lean - rodFall((t - A_FALL) / 1000, 1.1);
    const P = { ...ST('hit', s2 < HITSTOP ? 1 : Math.min(5, 1 + Math.floor((s2 - HITSTOP) / 70))), face: s2 < 300 ? 'hurt' : 'ko' };
    return { x, f: 1, o: { pose: P }, gun: s2 < HITSTOP, aim: 1.2, y: 0, rot, down: s2 >= HITSTOP };
  }
  // Where a round lands (world).
  function hitAt(r) {
    const fl = LOBBY_FL();
    if (r.k === 'cloche') return [M0().cart + CART_W * 0.5, fl - 16];
    if (r.k === 'b') return [bState(r.at).x - 2, fl - r.h];
    if (r.k === 'a') return [A_PANEL - 3, fl - r.h];
    return [SHAFT.x1 - 16, fl - r.h];
  }
  // His muzzle at a time (facing left, the pistol out in front at the game's height, raised by the recoil).
  function muzzle(t) {
    const A = aState(t);
    return [A.x - 28 + 2 * recoil(t), LOBBY_FL() - 27 - 5 * recoil(t)];
  }
  // A man (body units, feet at x): turned about his feet by rot (+ his head goes right), lifted so the big head rests on the floor.
  function drawGuy(g, id, lift, A, fl, dz) {
    const rot = A.rot ?? 0;
    footShadow(g, A.x + Math.sin(rot) * 20, fl + dz, 14 + Math.abs(Math.sin(rot)) * 10);
    g.save();
    g.translate(A.x, fl + dz + (A.y ?? 0) - 5.6 * Math.abs(Math.sin(rot)));
    g.rotate(rot);
    g.scale(A.f ?? 1, 1);
    mafiaBody(g, { id, lift, t: clock, aim: A.aim ?? null, ...(A.o ?? { pose: A.P }) }, 0, 0, false, { ...LOOK, cape: 'none' }, A.reach ?? null, A.gun ? PISTOL : null, A.gun ? drawGun : null);
    g.restore();
  }
  // The cloche shot off the dinner: thrown into the car, tumbling, bouncing off the floor and the far wall, rocking still. Stepped
  // from the hit each time it's drawn (so a skip lands it where it would be).
  function clocheAt(t) {
    const r = CLOCHE;
    const fl = LOBBY_FL();
    let x = hitAt(r)[0];
    let y = fl - 16;
    let vx = 150;
    let vy = -170;
    let a = 0;
    let va = 11;
    for (let u = r.at; u < t; u += 4) {
      const d = 0.004;
      vy += 700 * d;
      x += vx * d;
      y += vy * d;
      a += va * d;
      if (x > SHAFT.x1 - 22) {
        x = SHAFT.x1 - 22;
        vx = -Math.abs(vx) * 0.4;
      }
      if (y > fl - 1.5 && vy > 0) {
        y = fl - 1.5;
        vy = Math.abs(vy) > 40 ? -vy * 0.35 : 0;
        vx *= 0.6;
        va *= 0.5;
        if (!vy) a += (Math.round(a / Math.PI) * Math.PI - a) * 0.08;
      }
    }
    return { x, y, a };
  }
  function drawCloche(g, x, y, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    ink(g, '#a9adb2', () => {
      g.moveTo(-7.4, 0);
      g.quadraticCurveTo(-7.4, -7.6, 0, -7.8);
      g.quadraticCurveTo(7.4, -7.6, 7.4, 0);
      g.closePath();
    }, 0.8);
    g.fillStyle = 'rgba(40,44,50,.28)';
    g.beginPath();
    g.ellipse(-3.6, -2.6, 2.8, 2.6, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,236,200,.75)';
    g.beginPath();
    g.ellipse(2.6, -5.4, 2.4, 0.9, -0.4, 0, TAU);
    g.fill();
    ink(g, '#c9ccd0', () => g.ellipse(0, -8.4, 1.2, 0.9, 0, 0, TAU), 0.5);
    // The round's dent, dark, on its shoulder.
    oval(g, '#4a4e54', -2.2, -5.6, 1.1, 0.8);
    g.restore();
  }
  // A soft puff with no bright core (escape.js's way), one per colour.
  const PUFFS = {};
  function puffC(rgb) {
    if (PUFFS[rgb]) return PUFFS[rgb];
    const c = canvas(64, 64);
    const h = c.getContext('2d');
    const d = h.createRadialGradient(32, 32, 2, 32, 32, 32);
    d.addColorStop(0, `rgba(${rgb},.55)`);
    d.addColorStop(0.35, `rgba(${rgb},.36)`);
    d.addColorStop(0.7, `rgba(${rgb},.12)`);
    d.addColorStop(1, `rgba(${rgb},0)`);
    h.fillStyle = d;
    h.fillRect(0, 0, 64, 64);
    return (PUFFS[rgb] = c);
  }
  const puff = (g, rgb, x, y, r, a) => {
    if (a <= 0.01) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(puffC(rgb), x - r, y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  };
  // Inside the car: the cart, the cloche, the two. Behind the car's light (it falls on them).
  function drawShootout(g, t, fl, M) {
    drawTrolley(g, M.cart, fl, 0, t < CLOCHE.at);
    if (t >= CLOCHE.at) {
      const c = clocheAt(t);
      drawCloche(g, c.x, c.y, c.a);
    }
    drawGuy(g, 2, 1, bState(t), fl, -3);
    const A = aState(t);
    drawGuy(g, 0, A.down ? 2 : 0, A, fl, 2);
    // His pistol out of his hand: down the wall, a turn, flat on the floor.
    if (t >= LT.S2 + HITSTOP) {
      const s2 = (t - LT.S2 - HITSTOP) / 1000;
      const land = Math.sqrt((2 * 19) / 700);
      g.save();
      g.translate(A_PANEL + 5 + 14 * Math.min(s2, land), Math.min(fl - 2, fl - 21 + 350 * s2 * s2));
      g.rotate(s2 < land ? 1.3 + 5 * s2 : 1.3 + 5 * land + (Math.round((1.3 + 5 * land) / Math.PI) * Math.PI - 1.3 - 5 * land) * Math.min(1, (s2 - land) * 8));
      g.scale(0.8, 0.8);
      drawGun(g, PISTOL, 0, clock);
      g.restore();
    }
    // His hat off with the round: into the far wall, a turn over, down by his feet on its brim.
    if (t >= LT.S2 + HITSTOP) {
      const s2 = (t - LT.S2 - HITSTOP) / 1000;
      g.save();
      g.translate(Math.min(A_PANEL + 9, A_PANEL + 2 + 60 * s2), Math.min(fl + 1, fl - 44 - 120 * s2 + 260 * s2 * s2));
      g.rotate(clamp01(s2 / 0.69) * TAU + 0.08);
      drawFedora(g, ...LIFT_HAT);
      g.restore();
    }
  }
  // Out past the car's walls too: the tracers, his muzzle flashes and their smoke.
  function drawFire(g, t, fl) {
    const op = g.globalCompositeOperation;
    // His gunsmoke: three puffs a shot, hanging in the doorway, rising, thinning.
    for (const at of A_SHOTS) {
      const s = (t - at) / 1000;
      if (s < 0 || s > 2) continue;
      const [mx, my] = muzzle(at);
      for (let k = 0; k < 2; k++) puff(g, '170,166,160', mx - 2 - k * 4 - s * 6, my - s * (6 + k * 4), 5 + s * (12 + k * 4), 0.11 * (1 - s / 2) * Math.min(1, s * 10));
    }
    g.globalCompositeOperation = 'lighter';
    // The rifle's tracers: a hot core in an orange sheath, a short tail, a glow on the head; gone into what they hit.
    for (const r of INC) {
      const [x1, y1] = hitAt(r);
      const y0 = y1 + ((r.at / 7) % 9) - 4;
      const len = Math.hypot(x1 - TR_X0, y1 - y0);
      const d = (TR_V * (t - r.at)) / 1000 + len;
      if (d < 0 || d > len + 60) continue;
      const ux = (x1 - TR_X0) / len;
      const uy = (y1 - y0) / len;
      const head = Math.min(d, len);
      const tail = Math.max(0, d - 60);
      if (head <= tail) continue;
      const P = (q) => [TR_X0 + ux * q, y0 + uy * q];
      line(g, 'rgba(255,150,60,.45)', 2.6, [P(tail), P(head)]);
      line(g, 'rgba(255,240,205,.95)', 0.9, [P(Math.max(tail, head - 26)), P(head)]);
      if (d < len) light(g, '255,190,110', ...P(head), 7, 0.5);
    }
    // His rounds going out: shorter, fainter, out into the dark lobby.
    for (const at of A_SHOTS) {
      const s = (t - at) / 1000;
      if (s < 0 || s > 0.2) continue;
      const [mx, my] = muzzle(at);
      const hx = mx - TR_V * s;
      line(g, 'rgba(255,170,80,.35)', 1.8, [[Math.min(mx, hx + 44), my - s * 20], [hx, my - s * 40]]);
      line(g, 'rgba(255,240,210,.8)', 0.7, [[hx + 16, my - s * 36], [hx, my - s * 40]]);
    }
    // Muzzle flashes: a star of light for a frame or three, its glow on the doorway.
    for (const at of A_SHOTS) {
      const s = t - at;
      if (s < 0 || s > 60) continue;
      const [mx, my] = muzzle(at);
      const k = 1 - s / 60;
      light(g, '255,200,120', mx, my, 16, 0.9 * k);
      g.fillStyle = `rgba(255,236,190,${0.9 * k})`;
      g.beginPath();
      g.moveTo(mx + 2, my - 1.6);
      g.lineTo(mx - 9 * k - 3, my);
      g.lineTo(mx + 2, my + 1.6);
      g.closePath();
      g.fill();
    }
    g.globalCompositeOperation = op;
  }
  // The car's buttons: a brass plate on the back wall by the far corner; up lit once he's been at it.
  function drawPanel(g, fl, lit) {
    ink(g, '#8a6a2c', () => g.roundRect(A_PANEL + 8, fl - 41, 5, 11, 1), 0.6);
    oval(g, lit ? '#ffcf70' : '#e9e1cc', A_PANEL + 10.5, fl - 38, 1.2, 1.2);
    oval(g, '#e9e1cc', A_PANEL + 10.5, fl - 33.5, 1.2, 1.2);
    if (lit) light(g, '255,200,120', A_PANEL + 10.5, fl - 38, 6, 0.5);
  }
  // Where each man's hands sit on his end's bar (body units, facing right): within an arm's length (no stretchy arms).
  const ON_BAR = [[7, -17.4], [9, -17]];
  const CART_W = 31;
  const TRIM = '#c9a24a';
  // The Boss's dinner (Dec 1, mine): a hotel room-service trolley side on, x0 its left end, fl the floor. Brass frame and push bars,
  // linen with a gold trim falling to a hem, a silver cloche on its plate, a coffee pot steaming, a cup on its saucer that rattles on the
  // car's jolts, a bottle of the winery's red lying on the lower shelf. Flat fills, nothing baked per frame.
  function drawTrolley(g, x0, fl, jolt, lid = true) {
    const x1 = x0 + CART_W;
    const top = fl - 14;
    const BR = '#b8913f';
    footShadow(g, x0 + CART_W / 2, fl, CART_W * 0.55);
    // Castors: brass forks, black rubber.
    for (const wx of [x0 + 3.5, x1 - 3.5]) {
      line(g, BR, 1, [[wx, fl - 5], [wx + 0.8, fl - 2.4]]);
      ink(g, '#141414', () => g.arc(wx + 0.8, fl - 2.1, 2.1, 0, TAU), 0.6);
      g.fillStyle = '#8a8478';
      g.fillRect(wx + 0.4, fl - 2.5, 0.8, 0.8);
    }
    // The lower shelf and the bottle lying on it.
    ink(g, '#3a2a1e', () => g.rect(x0 + 1, fl - 5.6, CART_W - 2, 1.4), 0.6);
    ink(g, '#22301f', () => g.roundRect(x0 + 8, fl - 8.4, 11, 2.9, 1.3), 0.6);
    ink(g, '#22301f', () => g.rect(x0 + 19, fl - 7.5, 3.4, 1.1), 0.5);
    g.fillStyle = '#e9e1cc';
    g.fillRect(x0 + 11, fl - 8.1, 3.6, 2.3);
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fillRect(x0 + 9, fl - 8.1, 9, 0.5);
    // The brass uprights.
    for (const ux of [x0 + 1, x1 - 1]) {
      line(g, '#5a4520', 1.6, [[ux, fl - 4], [ux, top]]);
      line(g, BR, 0.7, [[ux - 0.2, fl - 4], [ux - 0.2, top]]);
    }
    // The push bars at both ends: up from the deck, out, a grip where the hands go.
    for (const [ux, d] of [[x0 + 1, -1], [x1 - 1, 1]]) {
      line(g, '#5a4520', 1.5, [[ux, top], [ux, top - 3.2], [ux + d * 2.6, top - 3.4]]);
      line(g, '#e2c57a', 0.5, [[ux - 0.3, top - 0.5], [ux - 0.3, top - 3.2], [ux + d * 2.4, top - 3.6]]);
    }
    // Linen over the deck: its top seen a little, the drape with soft folds, the gold trim and the hem.
    ink(g, '#f1ebdd', () => {
      g.moveTo(x0 + 0.5, top - 1.4);
      g.lineTo(x1 - 0.5, top - 1.4);
      g.lineTo(x1 + 0.4, top + 6);
      g.quadraticCurveTo(x0 + CART_W * 0.75, top + 7.4, x0 + CART_W / 2, top + 6.4);
      g.quadraticCurveTo(x0 + CART_W * 0.25, top + 7.4, x0 - 0.4, top + 6);
      g.closePath();
    }, 0.8);
    g.fillStyle = 'rgba(120,96,70,.16)';
    for (const fx of [0.22, 0.5, 0.78]) g.fillRect(x0 + CART_W * fx - 1.2, top + 0.4, 2.4, 5.6);
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fillRect(x0 + 1, top - 1.2, CART_W - 2, 0.6);
    g.strokeStyle = TRIM;
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(x0, top + 4.8);
    g.quadraticCurveTo(x0 + CART_W * 0.25, top + 6.1, x0 + CART_W / 2, top + 5.2);
    g.quadraticCurveTo(x0 + CART_W * 0.75, top + 6.1, x1, top + 4.8);
    g.stroke();
    // The cup and saucer: it rattles on its saucer when the car jolts.
    const rat = Math.abs(jolt) > 0.2 ? Math.sin(clock / 18) * 0.4 : 0;
    ink(g, '#f4efe4', () => g.ellipse(x0 + 5.5, top - 1.8, 2.8, 0.7, 0, 0, TAU), 0.5);
    ink(g, '#f4efe4', () => g.rect(x0 + 4.2 + rat, top - 4.6, 2.6, 2.6), 0.5);
    line(g, TRIM, 0.4, [[x0 + 4.2 + rat, top - 4.5], [x0 + 6.8 + rat, top - 4.5]]);
    // The coffee pot, silver, its spout toward the cup; a thread of steam.
    const px = x1 - 6;
    ink(g, '#b9bcc0', () => {
      g.moveTo(px - 2.2, top - 1.6);
      g.lineTo(px - 2.6, top - 7.4);
      g.quadraticCurveTo(px, top - 8.6, px + 2.6, top - 7.4);
      g.lineTo(px + 2.2, top - 1.6);
      g.closePath();
    }, 0.6);
    line(g, '#8d9196', 0.9, [[px - 2.4, top - 4], [px - 4.4, top - 6.6]]);
    ink(g, '#e8eaec', () => g.ellipse(px, top - 8.6, 0.8, 0.6, 0, 0, TAU), 0.4);
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.fillRect(px + 0.8, top - 7, 0.6, 4.6);
    for (let k = 0; k < 3; k++) {
      const u = (clock / 1400 + k / 3) % 1;
      g.fillStyle = `rgba(235,235,230,${0.22 * (1 - u)})`;
      g.beginPath();
      g.ellipse(px - 4.6 + Math.sin(u * 5 + k) * 1.2, top - 7.4 - u * 9, 1 + u * 1.6, 0.8 + u, 0, 0, TAU);
      g.fill();
    }
    // The cloche on its plate: silver, a warm lamp caught on its shoulder, the knob. Shot off (Dec 6): the Boss's steak under it.
    const cx = x0 + CART_W * 0.5 - 0.5;
    ink(g, '#d9dbde', () => g.ellipse(cx, top - 1.6, 8.6, 1.1, 0, 0, TAU), 0.6);
    if (!lid) {
      ink(g, '#5a2e1a', () => g.ellipse(cx, top - 2.6, 4.6, 1.6, 0, 0, TAU), 0.5);
      oval(g, 'rgba(255,214,170,.35)', cx - 1, top - 3.2, 2.4, 0.5);
      return;
    }
    ink(g, '#a9adb2', () => {
      g.moveTo(cx - 7.4, top - 1.8);
      g.quadraticCurveTo(cx - 7.4, top - 9.4, cx, top - 9.6);
      g.quadraticCurveTo(cx + 7.4, top - 9.4, cx + 7.4, top - 1.8);
      g.closePath();
    }, 0.8);
    g.fillStyle = 'rgba(40,44,50,.28)';
    g.beginPath();
    g.ellipse(cx - 3.6, top - 4.4, 2.8, 2.6, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,236,200,.75)';
    g.beginPath();
    g.ellipse(cx + 2.6, top - 7.2, 2.4, 0.9, -0.4, 0, TAU);
    g.fill();
    ink(g, '#c9ccd0', () => g.ellipse(cx, top - 10.2, 1.2, 0.9, 0, 0, TAU), 0.5);
    line(g, 'rgba(255,255,255,.4)', 0.4, [[cx - 6.6, top - 2.4], [cx + 6.6, top - 2.4]]);
  }
  // ripCam (Dec 6, Adrian: opening the vent changed the light and seemed to shut the doors): the rip draws this same picture, the car's
  // light, the open doors and the hall included, through its own camera, with him and the grille over the car.
  function liftFrame(g, view, t, q, ripCam = null) {
    const cy = carY(t);
    const jolt = [LT.STOP, LT.OUT - 800].reduce((s, at) => s + (t > at && t < at + 300 ? Math.sin((t - at) / 30) * (1 - (t - at) / 300) * 2 : 0), 0);
    let cam;
    if (t < LT.STOP - 500) cam = { x: 0, y: -30, z: 2.4, roll: -0.03 };
    else if (t < LT.IN + 1500) cam = { x: -112, y: 44, z: 2.3 };
    else if (t < LT.LOOK) cam = { x: -6, y: 30, z: 2.7 };
    else if (t < LT.HOLD) cam = { x: 6, y: 30, z: 4.2 };
    else if (t < LT.WHAT) cam = { x: 0, y: -8, z: 4.6 };
    else if (t < LT.OUT - 400) cam = { x: 6, y: -10, z: 2.6 };
    else if (t < LT.F0 - 200) cam = { x: -24, y: 24, z: 2.5 };
    // Dec 6: the shooting a little wider and left, so the tracers come in out of the dark through the doors; handheld while it lasts;
    // once they're both down, a slow push in on them, you still on the roof at the top of the frame.
    else if (t < A_TURN + 300) cam = { x: -70, y: 34, z: 2.2 };
    else if (t < LT.S2 + 900) cam = { x: -20, y: 34, z: 2.3 };
    else cam = { x: -4, y: 42, z: 2.5 };
    const c = ripCam ?? easeCam(cam, t > LT.S2 + 900 ? 1100 : t > LT.F0 - 200 ? 700 : t > LT.STOP - 600 && t < LT.IN + 2600 ? 520 : 220);
    const hand = t > LT.F0 - 100 && t < LT.S2 + 900 ? 1.1 : 0.4;
    K.camera(g, { ...c, y: c.y + cy + jolt }, clock, hand);
    shaftBack(g, cy);
    duct2World(g, q, ripCam ? RX : 0, 0);
    if (!ripCam) drawShaftVent(g, false);
    carWorld(g, t, cy, jolt);
    // The grille comes out over the car's roof, so in the rip it's drawn over the car.
    if (ripCam) drawShaftVent(g, false);
    // Him on the roof: flat on it where he landed, holding still; crawling to the hatch; then through it.
    if (ripCam) ripYou(g, cy);
    else {
      let hx = roofX;
      let hy = cy;
      let P = crawlPose(0.25, 1);
      let reach = crawlHands(0.25, 1);
      let rot = 0;
      let f = 1;
      footShadow(g, hx + 4, hy, 20);
      g.save();
      g.translate(hx, hy);
      if (rot) g.rotate(rot);
      hero(g, 0, 0, { f, P, reach, st: { pistol: false, pouch: 0, det: false, launcherIn: false, bag: 0.2 }, aim: 0.05 }, clock);
      g.restore();
    }
    shaftLit(g, cy, {
      roof: ripCam ? RX : roofX,
      kit: win(t, LT.STOP + 200, LT.IN + WALK_IN + 200, 400),
      hall: win(t, LT.OUT - 700, 1e9, 300) * (Math.abs(cy - carAt(5)) < 1 ? 1 : 0),
      flash: flashAt(t),
      right: OX - SW.W - 30,
    });
    // The hatch's grille from inside, and the man's eyes on it (the hold).
    if (t > LT.LOOK && t < LT.WHAT) light(g, '255,214,150', 0, cy + 10, 26, 0.35);
    bits.draw(g);
  }
  // The car and what's past its doors, lit (Dec 6, Adrian: opening the vent shut the doors and changed the light): the lift, the rip and
  // the crawl after it all draw this one picture, so nothing in the car or the hall changes between them.
  function carWorld(g, t, cy, jolt) {
    drawKitchen(g, win(t, LT.STOP + 200, LT.IN + WALK_IN + 200, 400));
    drawHall(g, carAt(5) + CAR_F, win(t, LT.OUT - 700, 1e9, 300) * (Math.abs(cy - carAt(5)) < 1 ? 1 : 0));
    // The car, always cut away to its room inside (Adrian, Nov 17).
    drawCar(g, cy, 1);
    // Its ceiling lamp's cone down the car, the dark in its corners.
    // Nov 22 (2.5D): the car's inside runs from under the roof's near edge to its floor's near edge (hotel.js drawCar).
    g.save();
    g.beginPath();
    g.rect(SHAFT.x0 + 16, cy + 16, SHAFT.x1 - SHAFT.x0 - 32, 88);
    g.clip();
    lampBeam(g, 0, cy + 20, 80, 0.14, clock, 0, 0.32);
    glow(g, '0,0,0', SHAFT.x0 + 16, cy + 50, 30, 0.5, 60);
    glow(g, '0,0,0', SHAFT.x1 - 16, cy + 50, 30, 0.5, 60);
    g.restore();
    drawMen(g, t, cy, jolt);
  }
  // The two men (Nov 28). The doors: lobby or kitchen light in the car's left wall while they're open. Kept inside the car's box (and
  // the kitchen's while its doors are open), so out through the car's left wall at the lobby they're gone. Since Dec 6 the lobby doors
  // stay open on the two of them (one lies across the doorway).
  function drawMen(g, t, cy, jolt) {
    {
      const door1 = win(t, LT.STOP + 200, LT.IN + WALK_IN + 200, 400);
      const door2 = win(t, LT.OUT - 700, 1e9, 300);
      const door = Math.max(door1, door2);
      // Each crack lights the doorway for a moment: the lobby's where it came from.
      const flash = flashAt(t);
      if (door > 0) {
        g.fillStyle = `rgba(240,216,168,${Math.min(1, 0.8 * door + 0.2 * flash)})`;
        g.fillRect(SHAFT.x0 + 16, cy + 16, 5, 64);
        light(g, '255,214,150', SHAFT.x0 + 22, cy + 50, 40, 0.45 * door + 0.4 * flash, 30);
      }
      const fl = cy + CAR_F;
      const M = menAt(t);
      g.save();
      g.beginPath();
      if (door1 > 0) g.rect(KIT.b0 + KIT.dx, cy + 16, SHAFT.x1 - 16 - KIT.b0 - KIT.dx, 88);
      // Dec 6: once the shooting starts the lobby's doorway shows too, so he's whole as he backs in firing.
      else if (door2 > 0) g.rect(HALL.x0, fl + HALL.top, SHAFT.x1 - 16 - HALL.x0, CAR_F - 16 - HALL.top + 4);
      else g.rect(SHAFT.x0 + 16, cy + 16, SHAFT.x1 - SHAFT.x0 - 32, 88);
      g.clip();
      drawPanel(g, fl, t > LT.PRESS);
      if (M.shot) drawShootout(g, t, fl, M);
      else {
        // Dec 1 (Adrian): the cart's back; the men's hands on its bars, drawn over it. This one looks up at the hatch (the hold).
        drawTrolley(g, M.cart, fl, jolt);
        {
          const up = t > LT.LOOK && t < LT.WHAT + 600 ? ease(clamp01((t - LT.LOOK) / 400)) * (1 - ease(clamp01((t - LT.WHAT - 200) / 400))) : 0;
          footShadow(g, M.a, fl, 14);
          g.save();
          g.translate(M.a, fl);
          const o = M.walking ? { walkD: M.a } : { pose: { ...stand(Math.sin(clock / 700)), face: up ? 'worried' : 'calm', tilt: -0.7 * up, lean: 0.08 } };
          mafiaBody(g, { id: 0, lift: 0, t: clock, ...o }, 0, 0, false, { ...LOOK, cape: 'none' }, ON_BAR, null, null);
          g.restore();
        }
        // The other: faces his friend the whole ride.
        {
          footShadow(g, M.b, fl, 14);
          g.save();
          g.translate(M.b, fl);
          g.scale(-1, 1);
          const o = M.walking ? { walkD: -M.b } : { pose: { ...stand(Math.sin(clock / 700 + 2)), face: 'calm' } };
          mafiaBody(g, { id: 2, lift: 1, t: clock, ...o }, 0, 0, false, { ...LOOK, cape: 'none' }, ON_BAR, null, null);
          g.restore();
        }
      }
      g.restore();
      if (door2 > 0) hallOver(g, fl, door2);
      // Dec 8 (Adrian): the car frame's near stile over the men and the cart as they pass the doors, so they go behind it (2.5D).
      if (door > 0) carStile(g, cy);
      if (M.shot) drawFire(g, t, fl);
    }
  }
  // ---------- The vent in the shaft's wall at the lobby (Adrian, Nov 17): J rips it open like the War Room's ----------
  // Its mouth in the right wall at the car's roof, where the car stops for good at the lobby. rip: the clock at J (-1 before).
  const DROOF = carAt(5);
  const RX = SHAFT.x1 - 24;
  let rip = -1;
  // The rise onto a knee; the look in ends at LOOKED; then down onto hands and knees and IN_X forward into the mouth.
  // Dec 6 (Adrian: the grille flew off; make it real): after the rise, his hand to the grille (GRAB), two tugs, it pops (POP), out in
  // his hand (OUTG), laid flat on the roof beside him (LAID), his hand back; then the look in and down into the mouth.
  const RISE_MS = 420;
  const RIP = { GRAB: 200, POP: 460, OUTG: 680, LAID: 960, BACK: 1100 };
  const LOOKED = 1500;
  const DOWN_MS = 560;
  const IN_X = 10;
  const RIP_END = RISE_MS + LOOKED + DOWN_MS;
  const ripWalk = () => (Math.abs(RX - roofX) / CRAWL_V) * 1000;
  function drawShaftVent(g, slot = true) {
    const y0 = DROOF - DUCT_H;
    if (slot) {
      g.fillStyle = '#030303';
      g.fillRect(SHAFT.x1 - 2, y0, 10, DUCT_H);
    }
    if (ph === 'duct2' || ph === 'peek' || ph === 'out') return;
    drawGrille(g);
  }
  // The grille: a steel frame and bars; in its mouth, rattling on his tugs, then in his hand, then flat on the roof (where the crawl after
  // still draws it, Dec 6: it vanished as you went in).
  function drawGrille(g) {
    const G = grilleAt();
    g.save();
    g.translate(G.x, G.y);
    g.rotate(G.a);
    ink(g, '#2a2c30', () => g.rect(-3, -DUCT_H / 2 - 2, 6, DUCT_H + 4), 1.2);
    for (let k = -DUCT_H / 2 + 5; k < DUCT_H / 2 - 2; k += 6) line(g, '#5a5e64', 1.2, [[-2, k], [2, k]]);
    g.fillStyle = 'rgba(200,206,216,.18)';
    g.fillRect(-2.6, -DUCT_H / 2 - 1.6, 0.8, DUCT_H + 3);
    g.restore();
  }
  // His near hand through the rip (body units, kneeling at RX): to the grille, the tugs, pulling it out and back, down to the roof, back.
  const GRAB_AT = () => [SHAFT.x1 - RX - 2, -DUCT_H / 2];
  function ripHand(u) {
    const grab = GRAB_AT();
    // Held below his head (it hides anything near it), then laid down to his left where it shows.
    const held = [6, -17];
    const laid = [-19, -4];
    if (u < RIP.GRAB) return lerpP([8, -14], grab, ease(u / RIP.GRAB));
    if (u < RIP.POP) {
      const tug = Math.max(0, Math.sin(((u - RIP.GRAB) / (RIP.POP - RIP.GRAB)) * Math.PI * 2));
      return [grab[0] - 2.2 * tug, grab[1]];
    }
    if (u < RIP.OUTG) return lerpP(grab, held, easeIO((u - RIP.POP) / (RIP.OUTG - RIP.POP)));
    if (u < RIP.LAID) return lerpP(held, laid, easeIO((u - RIP.OUTG) / (RIP.LAID - RIP.OUTG)));
    return lerpP(laid, [10, -10], ease(clamp01((u - RIP.LAID) / (RIP.BACK - RIP.LAID))));
  }
  // Where the grille is (world centre, turn): in the mouth, rattling on each tug; then held at his hand's end, turned from upright to
  // flat as he lays it down; then still on the roof.
  function grilleAt() {
    const mouth = { x: SHAFT.x1 + 1, y: DROOF - DUCT_H / 2, a: 0 };
    if (rip < 0) return mouth;
    const u = clock - rip - ripWalk() - RISE_MS;
    if (u < RIP.POP) {
      const tug = u > RIP.GRAB ? Math.max(0, Math.sin(((u - RIP.GRAB) / (RIP.POP - RIP.GRAB)) * Math.PI * 2)) : 0;
      return { ...mouth, x: mouth.x - 1.2 * tug, a: -0.03 * tug };
    }
    const at = Math.min(u, RIP.LAID);
    const h = ripHand(at);
    const turn = easeIO(clamp01((at - RIP.POP) / (RIP.LAID - RIP.POP)));
    return { x: RX + h[0] + 3 - turn * 6, y: DROOF + h[1] + mix(0, 2, turn), a: -turn * (Math.PI / 2) };
  }
  // Off the roof and into the duct (Adrian, Nov 17: it cut straight from the rip to the crawl): flat on the roof he crawls over, gets up
  // onto a knee (RISE), rips the grille, looks in, then goes down onto his hands and knees into the mouth (DOWN), the crawl's own pose, so
  // the duct takes over with nothing changing.
  function ripYou(g, cy) {
    const t = clock - rip;
    const walk = ripWalk();
    const kneel = (lean) => ({ ...ST('kneel', 0), hy: -O.hipH * 0.5, lean, face: 'focus', tilt: 0.1 });
    let hx = RX;
    let P;
    let reach = null;
    if (t < walk) {
      hx = mix(roofX, RX, t / walk);
      const st = (Math.abs(hx - roofX) / 34) % 1;
      P = crawlPose(st, 1);
      reach = crawlHands(st, 1);
    } else if (t < walk + RISE_MS) {
      const k = easeIO((t - walk) / RISE_MS);
      P = mixPose(crawlPose(0.25, 1), kneel(0.3), k);
      reach = mixHands(crawlHands(0.25, 1), [[6, -10], [8, -14]], k);
    } else {
      const u = t - walk - RISE_MS;
      // Leaning in to the grille, back on the tugs and as it comes out, down as he lays it on the roof.
      const pull = u > RIP.GRAB && u < RIP.POP ? Math.max(0, Math.sin(((u - RIP.GRAB) / (RIP.POP - RIP.GRAB)) * Math.PI * 2)) : 0;
      const back = win(u, RIP.POP, RIP.OUTG + 120, 120);
      P = kneel(mix(0.3, 0.6, ease(clamp01(u / 160))) - 0.18 * pull - 0.25 * back);
      reach = [[6, -10], ripHand(u)];
      if (u > RIP.BACK) {
        const lean = ease(clamp01((u - RIP.BACK) / 400));
        P = { ...kneel(mix(0.6, 0.95, lean)), tilt: mix(0.1, 0.25, lean) };
        reach = mixHands([[6, -10], [10, -10]], [[10, -8], [12, -6]], lean);
      }
      if (u > LOOKED) {
        const k = easeIO(clamp01((u - LOOKED) / DOWN_MS));
        P = mixPose({ ...kneel(0.95), tilt: 0.25 }, crawlPose(0.25), k);
        reach = mixHands([[10, -8], [12, -6]], crawlHands(0.25), k);
        hx = mix(RX, RX + IN_X, k);
      }
    }
    footShadow(g, hx + 4, cy, 18);
    g.save();
    g.translate(hx, cy);
    hero(g, 0, 0, { f: 1, P, reach, st: { pistol: false, pouch: 0, det: false, launcherIn: false, bag: 0.2 } }, clock);
    g.restore();
  }
  // The rip, each frame: the grille's pull, its sounds, the look in, then the duct (played).
  function ripStep() {
    const u = clock - rip - ripWalk() - RISE_MS;
    // The two tugs rattle it; on the pop its screws ping off and drop down the gap; laid down, a soft clank.
    if (u > RIP.GRAB + 60) once('tug1', () => play('gearhit'));
    if (u > RIP.GRAB + 190) once('tug2', () => play('gearhit'));
    if (u > RIP.POP) once('rip', () => {
      play('grab');
      play('ping');
      K.kick(0.12);
      for (const dy of [-DUCT_H / 2, DUCT_H / 2]) bits.add({ k: 'brass', x: SHAFT.x1 + 2, y: DROOF - DUCT_H / 2 + dy, vx: -20 - Math.random() * 30, vy: -40 - Math.random() * 40, vr: 20, life: 1600 });
    });
    if (u > RIP.LAID - 40) once('grilledown', () => play('clank'));
    if (u > LOOKED + DOWN_MS) {
      ph = 'duct2';
      pt = 0;
      Object.assign(dr, { x: RX + IN_X, vx: 0, step: 0 });
    }
  }

  // ---------- The second vent (Adrian, Nov 17): off the car's roof into a short duct in the shaft's right wall, out onto the winery's top floor ----------
  // Its floor at the roof's height, a step down halfway, the grille at the end lit from the room behind it. Lengths and the step mine.
  const D2 = { mouth: SHAFT.x1, step: [330, 372, 26], end: 640 };
  const d2Floor = (xx) => DROOF + D2.step[2] * clamp01((xx - D2.step[0]) / (D2.step[1] - D2.step[0]));
  let kicked = -1;
  // ---------- Onto the winery's top floor (Adrian, Nov 17: one long take, no black, the vent high in the wall so you fall out; Nov 28:
  // the winery's stair, not the Counting House). The stair's picture (cellar.js) sits past the duct: stair coordinates + (OX, OY) are
  // the film's, its vent (SW.vent) at the duct's end. PEEK: at the grille the camera slides out past it over the top landing through its
  // slats, and back; J kicks it. OUT: the grille tumbles to the floor, you go out head first, a flip, land at SW.landX, the camera looks
  // over to the rail and settles on the top floor's framing (winery.js plays from it). Timings, shots and the slats mine.
  const VENT = SW.vent;
  const OX = D2.end - VENT.x0 - 4;
  const OY = d2Floor(D2.end) - VENT.y1;
  const BANK_START = SW.landX;
  const BANK_FLOOR = 0;
  const PEEK = { BACK: 4600, ASK: 5600 };
  const OUT = { SLIDE: 380, FALL: 620, TOUR: 1900, HOME: 4100, END: 5900 };
  const KICK_G = 900;
  let wall = null;
  let stairPic = null;
  let stairFront = null;
  // A camera in the stair's picture; zk scales the top floor's zoom.
  const roomCam = (view, rx, ry, zk = 1) => ({ x: rx + OX, y: ry + OY - DROOF, z: SW.topZ * zk, roll: 0 });
  // The top floor's play framing, the same as winery.js's first frame (its camera kept inside the stair's walls), so the hand-off matches.
  const gameCam = (view) => roomCam(view, Math.max(-SW.W - 30 + 480 / SW.topZ, BANK_START + 50), SW.topY);
  // Where he is in the fall: out of the vent's mouth to the floor, a parabola through FALL ms.
  const fallAt = (u) => {
    const x0 = D2.end + 20;
    const y0 = d2Floor(D2.end);
    const y1 = BANK_FLOOR + OY;
    const T = OUT.FALL / 1000;
    const vy = (y1 - y0 - 0.5 * KICK_G * T * T) / T;
    const s = u * T;
    return [mix(x0, BANK_START + OX, u), y0 + vy * s + 0.5 * KICK_G * s * s];
  };
  // The grille off the vent's face: tumbling to the floor, edge on by the time it lands at counting.js's spot.
  const GRILLE_MS = 560;
  function drawVentGrille(g, t) {
    const cx = (VENT.x0 + VENT.x1) / 2;
    const cy = (VENT.y0 + VENT.y1) / 2;
    if (t < 0) {
      g.save();
      g.translate(OX, OY);
      ink(g, '#2a2c30', () => g.rect(VENT.x0, VENT.y0, VENT.x1 - VENT.x0, VENT.y1 - VENT.y0), 1.2);
      for (let k = VENT.y0 + 5; k < VENT.y1 - 2; k += 6) {
        line(g, '#4a4e54', 2, [[VENT.x0 + 4, k], [VENT.x1 - 4, k]]);
        line(g, 'rgba(255,214,150,.18)', 1, [[VENT.x0 + 4, k + 2.4], [VENT.x1 - 4, k + 2.4]]);
      }
      g.restore();
      return;
    }
    if (t >= GRILLE_MS) return Counting.drawGrille(g, SW.grilleX + OX, BANK_FLOOR - 2 + OY);
    const u = t / GRILLE_MS;
    const T = GRILLE_MS / 1000;
    const dy = BANK_FLOOR - 2 - cy;
    const vy = (dy - 0.5 * KICK_G * T * T) / T;
    const s = u * T;
    const spin = u * Math.PI * 1.5;
    g.save();
    g.translate(mix(cx, SW.grilleX, u) + OX, cy + vy * s + 0.5 * KICK_G * s * s + OY);
    g.rotate(u * -0.04);
    g.scale(1, Math.max(0.1, Math.abs(Math.cos(spin))));
    const w = VENT.x1 - VENT.x0;
    const h = VENT.y1 - VENT.y0;
    ink(g, '#2a2c30', () => g.rect(-w / 2, -h / 2, w, h), 1.2);
    for (let k = -h / 2 + 5; k < h / 2 - 2; k += 6) line(g, '#4a4e54', 2, [[-w / 2 + 4, k], [w / 2 - 4, k]]);
    g.restore();
  }
  // Up against the grille: its slats across the whole picture, dark, a warm line of the room's light under each.
  function slats(g, a) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const W = g.canvas.width;
    const H = g.canvas.height;
    const p = H / 5;
    for (let y = -p * 0.3; y < H; y += p) {
      g.fillStyle = `rgba(4,4,5,${0.95 * a})`;
      g.fillRect(0, y, W, p * 0.48);
      g.fillStyle = `rgba(255,206,130,${0.16 * a})`;
      g.fillRect(0, y + p * 0.48, W, Math.max(1, H / 360));
    }
    g.restore();
  }
  function duct2Step(dt, keys) {
    const want = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
    dr.vx += (want * CRAWL_V - dr.vx) * Math.min(1, dt / 120);
    const before = dr.x;
    dr.x = Math.max(-44, Math.min(D2.end + 16, dr.x + (dr.vx * dt) / 1000));
    const was = dr.step;
    dr.step = (dr.step + Math.abs(dr.x - before) / 34) % 1;
    if (Math.floor(was * 2) !== Math.floor(dr.step * 2)) play(dr.x > D2.mouth ? 'ductstep' : 'step');
    if (dr.x >= D2.end + 14) {
      ph = 'peek';
      pt = 0;
      dr.vx = 0;
    }
  }
  // The second duct's world past the shaft (the duct2 film, and the lift and the rip before it, so it's there the whole time): the
  // winery's stair past the duct, the wall between, the duct in section, the stair's light in through its grille. at: where you are.
  function duct2World(g, q, at, out) {
    // The stair past the duct (cellar.js, baked once), then the wall between it and the shaft.
    stairPic = bakeStair(K.px);
    stairFront = bakeStairFront(K.px);
    g.save();
    g.translate(OX, OY);
    g.drawImage(stairPic.c, stairPic.box[0], stairPic.box[1], stairPic.box[2], stairPic.box[3]);
    drawStairLive(g, clock);
    g.restore();
    if (!wall) wall = bakeWall(K.px, [SHAFT.x1 - 4, DROOF - 420, OX - SW.W - 30 - SHAFT.x1 + 4, OY + SW.bottom - DROOF + 420], DROOF);
    g.drawImage(wall.c, wall.box[0], wall.box[1], wall.box[2], wall.box[3]);
    // Nov 22 (Adrian: the vent's opening looked unfinished): the shaft's right wall cut through, dark with its courses and its face
    // lit, so the shaft has an edge; the duct runs through it in a steel collar (below).
    {
      const wx = SHAFT.x1 - 2;
      const wy0 = wall.box[1];
      const wy1 = wall.box[1] + wall.box[3];
      g.fillStyle = '#0b0908';
      g.fillRect(wx, wy0, 14, wy1 - wy0);
      g.fillStyle = 'rgba(255,200,150,.05)';
      for (let yy = wy0; yy < wy1; yy += 7) g.fillRect(wx, yy, 14, 0.6);
      g.fillStyle = 'rgba(200,190,175,.18)';
      g.fillRect(wx, wy0, 0.8, wy1 - wy0);
    }
    // The duct: dark sheet metal, its seams and rivets, the step down, dust along the floor.
    const top = (xx) => d2Floor(xx) - DUCT_H;
    g.fillStyle = '#0f1114';
    g.beginPath();
    g.moveTo(D2.mouth, d2Floor(D2.mouth));
    for (let xx = D2.mouth; xx <= D2.end; xx += 6) g.lineTo(xx, d2Floor(xx));
    for (let xx = D2.end; xx >= D2.mouth; xx -= 6) g.lineTo(xx, top(xx));
    g.closePath();
    g.fill();
    for (let xx = D2.mouth + 30; xx < D2.end; xx += 48) {
      line(g, 'rgba(160,170,180,.12)', 1, [[xx, d2Floor(xx)], [xx, top(xx)]]);
      for (let yy = top(xx) + 4; yy < d2Floor(xx); yy += 7) oval(g, 'rgba(180,190,200,.16)', xx + 2, yy, 0.6, 0.6);
    }
    // Nov 22 (2.5D): its floor seen from above, as the first duct's (hotel.js bakeDuct): sheet from the far wall to the near edge, you
    // crawl on the middle line, a seam across at each joint, dark under the far wall, the near edge's cut sheet lit. Flat fills: live.
    const band = (o0, o1, c) => {
      g.fillStyle = c;
      g.beginPath();
      for (let xx = D2.mouth; xx <= D2.end; xx += 6) (xx === D2.mouth ? g.moveTo : g.lineTo).call(g, xx, d2Floor(xx) + o0);
      for (let xx = D2.end; xx >= D2.mouth; xx -= 6) g.lineTo(xx, d2Floor(xx) + o1);
      g.closePath();
      g.fill();
    };
    // Thin, like the first duct's (Adrian, Nov 22).
    band(DUCT_BACK, DUCT_FRONT, '#272c32');
    band(DUCT_BACK, DUCT_BACK + 1.6, 'rgba(0,0,0,.38)');
    band(DUCT_FRONT - 1.6, DUCT_FRONT, 'rgba(160,172,186,.08)');
    for (let xx = D2.mouth + 30; xx < D2.end; xx += 48) line(g, 'rgba(170,180,195,.22)', 0.8, [[xx, d2Floor(xx) + DUCT_BACK], [xx, d2Floor(xx) + DUCT_FRONT]]);
    band(DUCT_FRONT, DUCT_FRONT + 1.2, 'rgba(190,200,212,.5)');
    for (const s of [-DUCT_H]) {
      g.strokeStyle = '#2c2f34';
      g.lineWidth = 2.2;
      g.beginPath();
      for (let xx = D2.mouth; xx <= D2.end; xx += 6) (xx === D2.mouth ? g.moveTo : g.lineTo).call(g, xx, d2Floor(xx) + s);
      g.stroke();
    }
    for (let k2 = 0; k2 < 26; k2++) oval(g, 'rgba(120,110,90,.2)', D2.mouth + ((k2 * 97) % (D2.end - D2.mouth)), d2Floor(D2.mouth + ((k2 * 97) % (D2.end - D2.mouth))) - 1, 2 + (k2 % 4), 0.6);
    // The room's light through the grille at the end: warm bars on the duct, brighter the nearer you are, a flood once it's out.
    const near = clamp01(1 - (D2.end - at) / 400);
    const ey = d2Floor(D2.end);
    light(g, '255,206,130', D2.end, ey - DUCT_H / 2, 70 + 30 * out, (0.25 + 0.3 * near) * (1 - out) + 0.08 * out, 40);
    for (let k2 = 0; k2 < 5; k2++) glow(g, '255,206,130', D2.end - 30 - k2 * 26, ey - 2, 14, (0.22 - k2 * 0.04) * (0.5 + near) * (1 - out), 4);
    // The steel collar round the duct where it passes through the wall: a flange over and under it, riveted, lit on top; the duct's
    // casing under its floor.
    band(DUCT_FRONT + 1.2, DUCT_FRONT + 3.2, 'rgba(0,0,0,.6)');
    for (const fy of [top(D2.mouth) - 4, d2Floor(D2.mouth) + DUCT_FRONT + 1]) {
      ink(g, '#2a2c31', () => g.rect(D2.mouth - 4, fy, 20, 4), 0.8);
      g.fillStyle = 'rgba(200,206,216,.3)';
      g.fillRect(D2.mouth - 3, fy + 0.6, 18, 0.7);
      for (const rx of [D2.mouth + 1, D2.mouth + 11]) oval(g, '#5a5e66', rx, fy + 2.2, 0.8, 0.8);
    }
    // Shade in the sheet (dark up under its top), and the grille's slats in the light: bars of shadow across the duct near its end.
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let xx = D2.mouth; xx < D2.end; xx += 12) g.fillRect(xx, top(xx), 12.5, 9);
    for (let k2 = 0; k2 < 6; k2++) {
      g.fillStyle = `rgba(0,0,0,${(0.3 * (1 - out)).toFixed(3)})`;
      g.fillRect(D2.end - 14 - k2 * 22, ey - DUCT_H + 4, 7, DUCT_H - 5);
    }
    // Once he's out (Nov 28): the last of the duct runs on inside the stair's end wall to the vent, so the wall's slice (and the vent's
    // flange) come back over the cut-away duct as he drops, and the frame the winery takes over from has no duct over the brick.
    const hide = kicked < 0 ? 0 : clamp01((clock - kicked - OUT.SLIDE) / 400);
    if (hide > 0) {
      const b = stairPic.box;
      const k = stairPic.c.width / b[2];
      const x0 = -SW.W - 30;
      const x1 = SW.vent.x0 + 2;
      g.save();
      g.globalAlpha = hide;
      g.drawImage(stairPic.c, (x0 - b[0]) * k, 0, (x1 - x0) * k, stairPic.c.height, x0 + OX, b[1] + OY, x1 - x0, b[3]);
      g.restore();
    }
  }
  // The kick and everything after it (OUT), each frame.
  function outStep() {
    const t = clock - kicked;
    if (t > GRILLE_MS) once('grilleland', () => (play('clank'), bits.burst('puff', SW.grilleX + OX, BANK_FLOOR + OY - 2, 6, { v: 60, g: -10, life: 900, spread: Math.PI, w: 30, drag: 3, c: '#4a4440' })));
    if (t > OUT.SLIDE) once('slide', () => (play('swoosh'), play('cloth')));
    if (t > OUT.SLIDE + OUT.FALL)
      once('land', () => {
        play('heavyland');
        K.kick(0.4);
        bits.burst('puff', BANK_START + OX, BANK_FLOOR + OY - 2, 9, { v: 90, g: -20, life: 700, spread: Math.PI, w: 16, drag: 3, c: '#4a4440' });
      });
  }
  function duct2Frame(g, view, q) {
    const y = d2Floor(Math.min(dr.x, D2.end));
    const out = kicked < 0 ? 0 : clamp01((clock - kicked) / 500);
    const t = kicked < 0 ? -1 : clock - kicked;
    const crawlCam = { x: dr.x + 70, y: y - 20 - DROOF, z: 2.5 + Math.sin(clock / 4000) * 0.04, roll: 0 };
    let c;
    if (ph === 'peek') {
      // Out past the grille into the room, drifting along it, and back to him.
      const look = pt < PEEK.BACK ? roomCam(view, mix(-150, -70, clamp01(pt / PEEK.BACK)), BANK_FLOOR - 90, 1.05) : crawlCam;
      c = easeCam(look, pt < 300 ? 600 : 420);
    } else if (ph === 'out') {
      const [fx, fy] = fallAt(clamp01((t - OUT.SLIDE) / OUT.FALL));
      let want;
      if (t < OUT.SLIDE + OUT.FALL + 500) want = { x: fx + 30, y: fy - 40 - DROOF, z: 2.2, roll: 0 };
      else if (t < OUT.TOUR) want = { ...roomCam(view, BANK_START + 40, BANK_FLOOR - 60, 1.15), roll: -0.02 };
      // Over to the rail and the well he'll go down.
      else if (t < OUT.HOME) want = roomCam(view, -40, BANK_FLOOR - 50, 0.95);
      else want = gameCam(view);
      c = easeCam(want, t < OUT.SLIDE + OUT.FALL + 500 ? 180 : t < OUT.HOME ? 520 : 340);
    } else c = easeCam(crawlCam, 260);
    K.camera(g, { ...c, y: c.y + DROOF }, clock, ph === 'out' ? 0.4 * (1 - clamp01((t - OUT.TOUR) / (OUT.HOME - OUT.TOUR))) : 0.4);
    shaftBack(g, DROOF);
    // The lift's own picture under the duct: the car lit, the two of them, the open doors and the hall (Dec 6).
    if (c.x - 480 / c.z < SHAFT.x1 + 20) carWorld(g, LT.ASK, DROOF, 0);
    else drawCar(g, DROOF, 1);
    duct2World(g, q, dr.x, out);
    drawGrille(g);
    // Him: on the car's roof, in the duct nose to the grille, the kick, out head first in a flip, the landing, up.
    const gear = { pistol: false, pouch: 0, det: false, launcherIn: false, bag: 0.2 };
    if (t < OUT.SLIDE) {
      // Drawn back, then a shove of the shoulders into the grille.
      const lunge = t < 0 ? 0 : t < 140 ? -5 * ease(t / 140) : mix(-5, 6, ease(clamp01((t - 140) / 120)));
      const u = Math.abs(dr.vx) < 5 ? 0.25 : dr.step;
      const slope = (d2Floor(dr.x + 6) - d2Floor(dr.x - 6)) / 12;
      footShadow(g, dr.x + lunge + 4, y, 20);
      g.save();
      g.translate(dr.x + lunge, y);
      g.rotate(Math.atan(slope));
      hero(g, 0, 0, { f: 1, P: crawlPose(u), reach: crawlHands(u), st: gear }, clock);
      g.restore();
      glow(g, '120,130,150', dr.x + 10, y - 18, 90, 0.08, 40);
    } else {
      const a = (t - OUT.SLIDE) / 1000;
      const landed = t - OUT.SLIDE - OUT.FALL;
      const [hx, hy] = fallAt(clamp01((t - OUT.SLIDE) / OUT.FALL));
      let P;
      let rot = 0;
      if (landed < 0) {
        P = a < 0.36 ? ST('tuck', 2) : ST('air', 6);
        rot = mix(1.0, TAU, ease(clamp01(a / 0.46)));
      } else if (landed < DROP_LAND_MS) P = ST('crouch', Math.min(3, Math.floor((landed / DROP_LAND_MS) * 5)));
      else P = stand();
      g.save();
      g.translate(hx, hy - O.hipH);
      g.rotate(rot);
      hero(g, 0, O.hipH, { f: 1, P, st: gear }, clock);
      g.restore();
    }
    drawVentGrille(g, t);
    shaftLit(g, DROOF, { hall: 1, right: OX - SW.W - 30 });
    bits.draw(g);
    // The stair's railings over him, as winery.js draws them, so the hand-off matches.
    if (ph === 'peek' || ph === 'out') {
      g.save();
      g.translate(OX, OY);
      g.drawImage(stairFront.c, stairFront.box[0], stairFront.box[1], stairFront.box[2], stairFront.box[3]);
      g.restore();
    }
    // Pressed to the grille, looking out: its slats over everything while the camera is past it.
    if (ph === 'peek') slats(g, clamp01((vc.x - D2.end - 10) / 120));
    return out;
  }

  // Dev stills (Dec 6): `vent=lift&lt=ms` starts the lift film that far in (cues before it count as played), `&hold` freezes it there.
  const devQ = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
  const devHold = from === 'lift' && !!devQ?.has('hold');
  if (from === 'lift') {
    roofX = 0;
    ph = 'lift';
    pt = Math.max(LT.GO, Number(devQ?.get('lt')) || 0);
    for (const [k, at] of LIFT_SOUNDS) if (at < pt - 400) fired.add(k);
    for (const L of LINES) if (L[2] < pt - 400) fired.add(L[1]);
  } else if (from === 'talk') {
    // Dev (Nov 28): `vent=talk` starts at the slats, `vent=drop` near the duct's mouth.
    x = SEE_AT;
    ph = 'below';
    black = 0;
  } else if (from === 'drop') {
    ph = 'drop';
    Object.assign(dr, { x: HAND + DX, y: MOUTH_Y });
  }
  // ---------- The frame ----------
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 16 : Math.min(60 * ffRate(), now - last);
      last = now;
      K.setup(g, view, q);
      if (!started) {
        if (!audioReady() && !keys) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          return 'play';
        }
        started = true;
      }
      // The winery's cellar and stair (cellar.js keeps one bake per sharpness), kept at this frame's sharpness so the lift (the stair past
      // the shaft) and the hand-off at the vent's end find them baked: a lookup, or a bake only on the frame the sharpness itself changed (Dec 6).
      bakeCellar(K.px);
      stairPic = bakeStair(K.px);
      stairFront = bakeStairFront(K.px);
      fdt = dt;
      // Dec 6 (Adrian): Low Ride from the War Room, quiet under the slats' talk, then the lift; Parker's rifle gets its own (audio.js
      // `hotelshot`) from his first round till the vent's prompt over the two of them; then Low Ride again to the winery.
      // Dec 6, later (Adrian: rate it, go quieter; docs/mix.md): sneaking and listening, so Low Ride at the sewer's 45%; Parker's at 80%.
      const shot = ph === 'lift' && pt >= LT.F0 - 90 && pt < LT.ASK;
      setSongLevel(shot ? 0.8 : 0.45, 0.7);
      setSong(ph === 'below' ? 'none' : shot ? 'hotelshot' : 'ridelow', 0, 2.5);
      // J (a tap on a phone) moves the talk on a line (Adrian, Nov 17): under the slats and on the lift's roof.
      const pressed = keys & ~held;
      held = keys;
      if (pressed & KEY.SHOOT) {
        if (ph === 'below' && pt >= 1500 && pt < TALK_END) pt = TALK.find((L) => L.at > pt)?.at ?? TALK_END;
        else if (ph === 'peek' && pt >= PEEK.BACK) {
          // The kick (no cut from here into the room, which is played once the camera has settled on its framing).
          ph = 'out';
          pt = 0;
          kicked = clock;
          play('clank');
          play('vent');
          K.kick(0.3);
          bits.burst('spark', D2.end + 30, d2Floor(D2.end) - 14, 6, { v: 140, g: 400, life: 400 });
        } else if (ph === 'lift' && pt >= LT.ASK - 200) {
          ph = 'rip';
          rip = clock;
          sub = null;
          play('cloth');
        } else if (ph === 'lift' && pt >= LT.GO) {
          const to = LIFT_STOPS.find((s) => s > pt + 50);
          if (to) {
            // What's passed goes quiet: no stack of dings and motors, only the line landed on is shown.
            for (const [k, at] of LIFT_SOUNDS) if (at < to) fired.add(k);
            for (const L of LINES) if (L[2] < to) fired.add(L[1]);
            if (!LINES.some((L) => L[2] === to)) sub = null;
            pt = to;
          }
        }
      }
      clock += dt;
      if (!devHold) pt += dt;
      sceneT = ph === 'crawl' ? 0 : ph === 'below' ? pt : 1e7;
      if (ph === 'below') sceneCues();
      fanAt += dt;
      bits.step(dt);
      K.decay(dt);
      if (!duct) duct = bakeDuct(K.px);
      // The duct's hum, all the way through it.
      if ((ph === 'crawl' || ph === 'crawl2' || ph === 'below' || (ph === 'drop' && dr.air < 0) || ph === 'duct2' || ph === 'peek') && Math.floor(clock / 3000) !== Math.floor((clock - dt) / 3000)) play('hum');
      let cam = { x: x + 70, y: ductFloor(x) - 20, z: 2.6 };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      if (ph === 'crawl' || ph === 'crawl2') {
        black = Math.max(0, black - dt / 700);
        const want = (keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0);
        vx += (want * CRAWL_V - vx) * Math.min(1, dt / 120);
        if (clock - shoved < 350) vx = -140 * (1 - (clock - shoved) / 350);
        const before = x;
        x = Math.max(20, x + (vx * dt) / 1000);
        const was = step;
        step = (step + Math.abs(x - before) / 34) % 1;
        // A knee or a glove on the sheet metal twice a cycle.
        if (Math.floor(was * 2) !== Math.floor(step * 2)) play('ductstep');
        // The fan: in its blades' sweep while one is down, and you're shoved back.
        if (ph === 'crawl' && x + 26 > DUCT.fan - 4 && x - 14 < DUCT.fan + 6 && fanShut() && clock - shoved > 600) {
          shoved = clock;
          play('clank');
          play('fanchop');
          K.kick(0.35);
          bits.burst('spark', DUCT.fan, ductFloor(DUCT.fan) - 12, 10, { v: 160, g: 400, life: 500 });
        }
        if (ph === 'crawl' && Math.abs(x - DUCT.fan) < 160 && Math.floor(fanAt / (FAN_T / 2)) !== Math.floor((fanAt - dt) / (FAN_T / 2))) play('fanchop');
        if (ph === 'crawl' && x >= SEE_AT) {
          ph = 'below';
          pt = 0;
          x = SEE_AT;
          vx = 0;
          vc = { x: x + 70, y: ductFloor(x) - 20, z: 2.5, roll: 0 };
        }
        // On to the drop with no cut: the same spot in the shaft's picture, the same speed and step.
        if (ph === 'crawl2' && x >= HAND) {
          ph = 'drop';
          pt = 0;
          Object.assign(dr, { x: x + DX, y: ductFloor(x) + DY, vx, step });
        }
        cam = { x: x + 70, y: ductFloor(x) - 20, z: 2.5 + Math.sin(clock / 4000) * 0.04 };
      } else if (ph === 'below') {
        // At the slats: look down, the camera drops through, a shot per line of their talk, then it rises back to you.
        const t = pt;
        const home = { x: x + 70, y: ductFloor(x) - 20, z: 2.5 };
        let c;
        if (t < 700) c = { x: x + 50, y: ductFloor(x) - 16, z: 2.8 };
        else if (t < 1500) c = { x: mix(x + 50, MID + 10, easeIO(span(t, 700, 1500))), y: mix(-16, 64, easeIO(span(t, 700, 1500))), z: mix(2.8, 1.5, easeIO(span(t, 700, 1500))) };
        else if (t < RISE[0]) c = t < TALK[0].at - 250 ? { x: MID + 10, y: 64, z: 1.5 } : t >= GREG - 100 ? GREG_SHOT : SHOTS[lineNo(t)];
        else {
          const u = easeIO(span(t, RISE[0], RISE[1]));
          const w = GREG_SHOT;
          c = { x: mix(w.x, home.x, u), y: mix(w.y, home.y, u), z: mix(w.z, home.z, u) };
        }
        cam = { ...easeCam(c, t < RISE[0] ? 220 : 90) };
        if (t >= BELOW_END) {
          ph = 'crawl2';
          pt = 0;
        }
      }
      if (ph === 'drop') {
        black = Math.max(0, black - dt / 500);
        dropStep(dt, keys);
      }
      if (ph === 'drop' || ph === 'lift') grilleStep(dt);
      // Stepped before choosing what to draw (Nov 30): the frame the rip hands over draws the duct, not one frame of the lift film at
      // its start, which flashed and dragged the camera for a second.
      if (ph === 'rip') ripStep();
      if (ph === 'drop') dropFrame(g);
      else if (ph === 'lift' || ph === 'rip') {
        // At the lobby it waits for your J.
        if (ph === 'lift') pt = Math.min(pt, LT.ASK);
        const t = ph === 'rip' ? LT.ASK : pt;
        black = 0;
        if (t > LT.GO) once('motor', () => play('motor'));
        if (t > LT.STOP) once('ding1', () => (play('clank'), play('ding')));
        if (t > LT.GO2) once('motor2', () => play('motor'));
        if (t > LT.OUT - 800) once('ding2', () => play('ding'));
        for (const [k, at, fn] of LIFT_SOUNDS) if (fn && t > at) once(k, fn);
        for (const L of LINES) if (t >= L[2]) once(L[1], () => (sub = { who: L[0], text: L[1], at: clock }));
        if (ph === 'rip') {
          // Into the crawl's own framing as he goes down into the mouth, so the duct's camera takes over where this one is.
          // The rip framed like the lift's last shot, so the car, its open doors and the hall past them stay in the picture (Dec 6).
          const down = easeIO(clamp01((clock - rip - ripWalk() - RISE_MS - LOOKED) / DOWN_MS));
          const c = easeCam({ x: mix(10, RX + IN_X + 70, down), y: mix(24, -20, down), z: 2.5, roll: 0 }, mix(700, 260, down));
          liftFrame(g, view, t, q, c);
        } else liftFrame(g, view, t, q);
      } else if (ph === 'duct2' || ph === 'peek' || ph === 'out') {
        if (ph === 'duct2') duct2Step(dt, keys);
        if (ph === 'peek') pt = Math.min(pt, PEEK.ASK);
        if (ph === 'out') outStep();
        black = 0;
        duct2Frame(g, view, q);
      } else {
        K.camera(g, cam, clock, 0.4);
        ductBack(g);
        drawThree(g, ph === 'below' ? speaking(pt)?.key : null);
        slatLight(g, x);
        you(g, ph === 'below' ? 1 : 0, ph === 'below' || Math.abs(vx) < 5);
        drawFan(g);
        ductLit(g);
        bits.draw(g);
        // The dark of the duct round him: a soft pool he's in, the rest black.
        if (ph !== 'below' || pt < 700 || pt > RISE[0]) glow(g, '120,130,150', x + 10, ductFloor(x) - 18, 90, 0.08, 40);
      }
      K.post(g, view, { black, bars: 1, vig: 1, grain: GRAIN, glide: 900 });
      if ((ph === 'crawl' || ph === 'crawl2') && pt < 5000) prompt(g, view, PHONE ? [['', 'Hold to crawl']] : [['D', 'Crawl'], ['A', 'Back']], Math.min(1, pt / 400) * (ph === 'crawl2' ? 0 : 1), view.t + view.h * 0.2);
      if (ph === 'drop' && dr.air < 0) prompt(g, view, PHONE ? [['', 'Hold to drop']] : [['D', 'Drop']], clamp01((dr.x - (LIP - 160)) / 60), view.t + view.h * 0.2);
      if (ph === 'lift' && pt >= LT.ASK - 200) prompt(g, view, PHONE ? [['', 'Tap to open the vent']] : [['J', 'Open the vent']], 1, view.t + view.h * 0.2);
      if (ph === 'peek' && pt >= PEEK.BACK) prompt(g, view, PHONE ? [['', 'Tap to kick it open']] : [['J', 'Kick it open']], clamp01((pt - PEEK.BACK) / 400), view.t + view.h * 0.2);
      if (ph === 'duct2' && pt > 300 && pt < 4000 && kicked < 0) prompt(g, view, PHONE ? [['', 'Hold to crawl']] : [['D', 'Crawl']], Math.min(1, (pt - 300) / 400, (4000 - pt) / 400), view.t + view.h * 0.2);
      // Their talk as bubbles over whoever is speaking (screen space, after the bars).
      if (ph === 'below') {
        const L = speaking(pt);
        if (L) {
          const p = toView(cam, SPOT[L.key].x, SPOT[L.key].head);
          drawBubble(g, L.text, L.who, p[0], p[1], view, Math.min(1, (pt - L.at) / 120, (L.end - pt) / 200), pt - L.at);
        }
      }
      if (sub) subtitle(g, view, sub.who, sub.text, clock - sub.at, readMs(sub.text));
      // Settled on the room's own framing: the room is played, dissolving from this frame (client.js keepFrame).
      if (ph === 'out' && clock - kicked > OUT.END) finish();
      void DH;
      void DW;
      void easeOut;
      void oval;
      void line;
      return 'play';
    },
    // Skip goes to the next part you play (Adrian, Nov 17): their talk back to the duct; the lift film to the vent at the lobby; the rip
    // into the duct.
    skip: () => {
      if (ph === 'below') {
        ph = 'crawl2';
        pt = 0;
      } else if (ph === 'lift') {
        for (const [k] of LIFT_SOUNDS) fired.add(k);
        for (const L of LINES) fired.add(L[1]);
        sub = null;
        pt = LT.ASK;
      } else if (ph === 'rip') rip = clock - ripWalk() - RIP_END;
      else finish();
    },
    // The crawls, the drop, the vent's J and the duct are played: no Skip then (client.js).
    playing: () => ph === 'crawl' || ph === 'crawl2' || ph === 'drop' || ph === 'duct2' || (ph === 'lift' && pt >= LT.ASK) || (ph === 'peek' && pt >= PEEK.BACK),
    // A held finger on a phone is D (client.js).
    phase: () => (ph === 'lift' && pt >= LT.F0 ? 'shot' : ph),
    holdMoves: () => ph === 'crawl' || ph === 'crawl2' || (ph === 'drop' && dr.air < 0) || ph === 'duct2',
    pad: () => ph === 'crawl' || ph === 'crawl2' || (ph === 'drop' && dr.air < 0) || ph === 'duct2' || (ph === 'lift' && pt >= LT.ASK) || (ph === 'peek' && pt >= PEEK.BACK),
    close() {},
  };
}
