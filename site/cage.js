// Area 9, The Cage (Adrian's plan, Nov 7). Everything on it that isn't the run itself, played over the road the way a boss entrance plays over a fight:
// 1. Caught: walking out of Rods' grotto toward daylight, a cage drops on you. Greg trots up to the bars and barks.
// 2. Black, long enough to read as later, with muffled voices in it. The page tells the room (`cell`) and you're moved to the workshop.
// 3. Waking up: your eyes blink open a few times, then you're hanging in the cage over William's workshop.
// 4. The talk, his wording (`talk` on the road): William, Kalpe, Mae, then Shade fades in behind them. Mae and Kalpe leave, Shade vanishes,
//    William says "Greg. Watch him." and dozes off at his bench, Greg lies down under you.
// 5. The swing (Nov 29, Adrian: a big gear and machinery, A and D to smash through, real chain and cage physics, you thrown side to side):
//    the first hit bends the bars, the second wrenches them and whips the chain, the third and the gear drags the cage in and tears it
//    apart; you're thrown clear, roll up, and the camera takes in the warehouse before you're free. No stirring, no reset.
// The talk is up on his loft, level with you; the cell's things react (a pot off the shelf, puppies, his record player, a rat, a kettle).
// Also here: you in the drain cart (`hero`), ducked or lifted.
// Later on the road: the gate slamming shut behind you (dogs piling into the bars, Greg barking through them), and the trophy wall, where your
// things fly back to you. Movie bars on every scene, as on every cutscene (Adrian's rule). My calls: every timing, the camera, the swing's feel.
import { stamp, stampHero, INK, CREAM, GOLD, KALPE_RED } from './heroes.js';
import { HANDLER, MAE, NINJA, SHADE, PISTOL } from './sim.js';
import { drawBubble } from './art.js';
import { drawSubtitle } from './rescue.js';
import { drawHound, DOG_SIZE, GREG_SIZE } from './fx.js';
import * as Fx from './fx.js';
import { play } from './audio.js';
import { CATCH_MS, createCatch } from './catch.js';
import { GEAR, GREG_AT } from './clockmap.js';
import { PACK, PACK_BY_GREG, PACK_LOOKS } from './clockrun.js';
import { drawRig, makeChain } from './cagegear.js';
import { drawCart } from './clockart.js';
import { CAGE_W, CAGE_H, cageSprite } from './huntart.js';
import { drawBag } from './clockfilm.js';
import { caseArt } from './lastcall.js';

const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

// The capture, in ms from the moment the room says you're caught. Nov 29: the catch itself is catch.js's film (CATCH_MS long); the black
// comes down over its end, and everything after it is moved on by how long it runs.
const LATER = CATCH_MS - 3150;
const C = { DARK: [CATCH_MS - 750, CATCH_MS - 150], CELL: CATCH_MS, MURMUR: [3900 + LATER, 5000 + LATER], WAKE: 6400 + LATER };
// The blinks: [opening from, open at, closing from, shut at]. The last one stays open.
const BLINKS = [
  [6400, 6650, 6900, 7050],
  [7300, 7600, 7900, 8000],
  [8250, 8800],
].map((b) => b.map((t) => t + LATER));
const TALK_AT = 9000 + LATER;
// How fast the gate scene's dogs trot up to the bars, in px a ms (a running dog is about 0.17).
const GATE_TROT_MS = 0.12;
// Each stage beat between the lines, in ms.
// Nov 30 (Adrian's film, "Kalpe wants you dead", the simpler cut): Mae walks in, Shade out of the dark, the boom, the Black Case handed over,
// Kalpe and Mae to the stairs, his knife into your bars, William off at a run. Timings mine.
const BEAT = { mae: 1900, shade: 1900, boom: 1700, hand: 2700, leave: 2000, throw: 1300, run: 1900 };
const READ_BASE = 1100;
const READ_CHAR = 65;
const readMs = (text) => READ_BASE + text.length * READ_CHAR;
// The chain: how long it is from the pulley to the top of the cage, and how big the cage is.
// The cage is the catch's own iron one (huntart.js, Nov 29, Adrian: the same cage you were caught in).
const CHAIN = 150;
// The pendulum: how it swings back, how much a push in time adds, and how far it has to go to hit the gear.
const SWING_K = 0.0026;
const SWING_DAMP = 0.996;
const PUSH = 0.0004;
const HITS = 3;
// Where everyone stands for the talk, as offsets from the cell. All but Greg are up on the loft, LOFT_H over the floor.
// Nov 30: William at his bench with the Black Case, Kalpe at the loft's end by your bars, Shade right behind them, the stairs far left.
const SPOT = { william: -300, mae: -380, kalpe: -112, shade: -186, greg: -40, stairs: -530 };
export const LOFT_H = 112;
// The third hit, ms on: dragged into the teeth until `rip`, you land at `land`, the camera takes in the warehouse from `look`, and you're
// free at `out`.
const DROP = { rip: 620, land: 1080, look: 1350, out: 3300 };
// Dec 7 (Adrian: the cage shouldn't just disappear, leave its broken pieces below): what's left of it drops off the gear, crushed and
// torn open, and lies on the floor from then on, against the gear's base, clear of where you land. fall: ms to the floor; dx: how far
// right it drops; rot: how it settles; door: where its torn-off door lands, on your way out. Mine.
const WRECK = { fall: 380, dx: 34, rot: -0.03, door: -150 };
// Where you land, as an offset from the cell (clockmap.js's FREE).
const DOWN_X = 110;
const COLOR = { william: '#c9a24a', kalpe: KALPE_RED, mae: '#e04a3a', shade: '#6aa89c' };
const WHO = { William: 'william', Kalpe: 'kalpe', Mae: 'mae', Shade: 'shade' };

let VIG = null;
function filmVignette() {
  if (VIG) return VIG;
  VIG = document.createElement('canvas');
  VIG.width = 240;
  VIG.height = 135;
  const g = VIG.getContext('2d');
  const f = g.createRadialGradient(120, 66, 46, 120, 66, 150);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.75, 'rgba(0,0,0,.22)');
  f.addColorStop(1, 'rgba(0,0,0,.66)');
  g.fillStyle = f;
  g.fillRect(0, 0, 240, 135);
  return VIG;
}

export function createCage(road, hooks) {
  const film = createCatch(road, hooks);
  // The catch film has the screen until the black takes you to the cell.
  const catching = (now) => caughtAt !== null && now - caughtAt < C.CELL;
  const cell = road.cell;
  const pulley = { x: cell.x, y: cell.y - 304 };
  const gear = GEAR;
  // The chain, and how the cage itself wobbles on it.
  let chain = null;
  let wob = 0;
  let wv = 0;
  // You, thrown about in it.
  let lean = 0;
  let leanV = 0;
  let spin = 0;
  let spinV = 0.0009;
  let jolt = 0;
  let ripped = false;
  // The cage's bars, torn off and flying.
  let shards = [];
  let caughtAt = null;
  let sentCell = false;
  let line = -1;
  let lineAt = 0;
  let mode = 'idle';
  let a = 0;
  let va = 0;
  let hits = 0;
  let hitAt = 0;
  let crashAt = null;
  // His snore, every so often while you swing.
  let snores = -1;
  // The room's last camp, for the cart.
  let lastCamp = null;
  let from = null;
  let sentFree = false;
  let last = 0;
  let barsOut = null;
  let gateAt = null;
  let gatePack = null;
  let trophyAt = null;
  const bits = [];
  const fired = new Set();
  const once = (k, fn) => {
    if (!fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const rubble = (x, y, n, colors, up = 3) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * up, s: 2 + Math.random() * 3, c: colors[i % colors.length], life: 70 });
  };
  // The talk, line by line, with the stage beats in between.
  const script = road.talk;
  const shown = () => script[line];

  function nextLine(now) {
    line++;
    lineAt = now;
    const s = script[line];
    if (!s) {
      mode = 'swing';
      hooks.cinema(false);
      return;
    }
    if (s.do === 'mae') play('step');
    if (s.do === 'shade') play('fade');
    if (s.do === 'boom') {
      play('farboom');
      play('rumble');
      Fx.addShake(9);
      rubble(pulley.x - 120, pulley.y + 10, 22, ['#6a5a48', '#8a7a66', '#3a3028'], 1);
      rubble(pulley.x - 380, pulley.y + 30, 16, ['#6a5a48', '#8a7a66', '#3a3028'], 1);
    }
    if (s.do === 'hand') play('cup');
    if (s.do === 'throw') play('whoosh');
    if (s.do === 'run') {
      play('alarm');
      Fx.trigger({ k: 'poof', x: cell.x + SPOT.shade, y: cell.y - LOFT_H - 18 });
      play('smokebomb');
    }
    if (s.who === 'Speaker') play('squelch');
    else if (s.who) play('browse');
    if (s.text === 'Greg has the key.') play('bark');
  }

  // Where the cage is: its middle, turned by the swing and its own wobble; after the third hit, dragged into the gear's teeth.
  const R = CHAIN + CAGE_H / 2;
  const hung = () => ({ x: pulley.x + Math.sin(a) * R, y: pulley.y + Math.cos(a) * R, rot: -a + wob });
  function cagePlace(now) {
    if (crashAt === null) return hung();
    const t = now - crashAt;
    const u = ease(clamp01(t / DROP.rip));
    // Into the teeth, turning with them, shuddering.
    const shake = Math.sin(t / 17) * 5 * u;
    return { x: mix(from.x, gear.x - gear.r + 16, u) + shake, y: mix(from.y, gear.y + 8, u) - shake * 0.6, rot: from.rot - u * 0.9 };
  }
  // Where you are once the cage is in pieces: thrown back off the gear, over once, onto your feet.
  function flung(now) {
    const t = now - crashAt - DROP.rip;
    const u = clamp01(t / (DROP.land - DROP.rip));
    const c = cagePlace(crashAt + DROP.rip);
    const x = mix(c.x, cell.x + DOWN_X, ease(u));
    const y = mix(c.y + CAGE_H / 2 - 4, cell.y, u * u) - Math.sin(u * Math.PI) * 56;
    return { x, y, rot: u < 1 ? -u * Math.PI * 2 : 0, landed: u >= 1 };
  }
  // One of the three hits: sparks off the teeth, the bars, you, the chain.
  function strike(now) {
    hits++;
    hitAt = now;
    jolt = 7 + hits * 3;
    wv += 0.05 + hits * 0.025;
    leanV += 2.2 + hits;
    spinV = 0.006 * hits;
    play('gearhit');
    play(hits === 1 ? 'clank' : 'chainsnap');
    const hx = gear.x - gear.r + 4;
    const hy = gear.y + 6;
    rubble(hx, hy, 10 + hits * 8, ['#ffe08a', '#ffb347', '#fff3d0'], 6);
    // Off the beam overhead, dust.
    if (hits >= 2) rubble(pulley.x, pulley.y + 6, 16, ['#6a5a48', '#8a7a66', '#3a3028'], 1);
    chain?.whip(3 + hits * 3);
    Fx.trigger({ k: 'press', x: hx, y: hy });
  }
  // The bars coming apart.
  function tear(now) {
    const c = cagePlace(crashAt + DROP.rip);
    for (let i = 0; i < 26; i++) {
      const flat = i % 3 === 0;
      shards.push({ x: c.x + (Math.random() - 0.5) * CAGE_W, y: c.y + (Math.random() - 0.5) * CAGE_H, vx: -2 - Math.random() * 6, vy: -7 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, w: flat ? 30 + Math.random() * 30 : 3, h: flat ? 4 : 22 + Math.random() * 34 });
    }
    rubble(c.x, c.y, 34, ['#ffe08a', '#7d8186', '#4a4d50'], 8);
    play('crash');
    play('hatch');
    jolt = 18;
    ripped = true;
    Fx.trigger({ k: 'thud', x: c.x, y: c.y });
  }

  // Someone standing at (x, feet), from the stamped sprites, with no gun in their hands: this is a talk, not a fight.
  function person(g, hero, color, x, feet, f, now, { alpha = 1, vx = 0, rot = 0, skin = false, gun = false } = {}) {
    g.save();
    if (rot) {
      g.translate(x, feet - 18);
      g.rotate(rot);
      g.translate(-x, -(feet - 18));
    }
    stampHero(g, { hero, color, x, y: feet, f, vx, ground: true, t: now, gun: PISTOL, noGun: !gun, alpha, label: '', skin, small: false, giant: false, spin: 0, flash: 0 });
    g.restore();
  }

  // Everyone on the loft during the talk (Nov 30, Adrian: each line with something simple and clear happening, like real people): Kalpe's
  // blade at your bars, William at his bench with the Black Case, Mae in with her lantern, Shade out of the dark behind you, the boom,
  // the case handed over, Kalpe and Mae to the stairs, his knife into your bars, William off at a run with your pistol. Greg stays.
  const beatIdx = (k) => script.findIndex((l) => l.do === k);
  const textIdx = (t) => script.findIndex((l) => l.text === t);
  // 0 before beat k, 0..1 through it, 1 after (and 1 once the talk is over).
  const thru = (k, now) => {
    const i = beatIdx(k);
    if (i < 0) return 0;
    if (mode !== 'talk' || line > i) return 1;
    return line === i ? clamp01((now - lineAt) / BEAT[k]) : 0;
  };
  const said = (t) => {
    const i = textIdx(t);
    return i >= 0 && (mode !== 'talk' || line >= i);
  };
  // Where each of them stands right now, for the bubbles and the shots.
  const spots = {};
  // The talk's camera: where the shot is heading and where it is, eased on a critically damped spring.
  let lensAt = null;
  let lensT = 0;
  // Dec 7 (Adrian: the pans after the catch were too fast): about 1.6 s to settle on each line's shot (was 0.85).
  const SETTLE = 1.6;
  function talkShot(room) {
    const s = shown();
    const loft = cell.y - LOFT_H;
    const sp = (k) => spots[k] ?? cell.x + SPOT[k];
    const on = (x, z, dy = 0) => ({ x, y: loft - 42 + dy, z });
    if (!s) return room;
    if (s.do === 'mae') return on(sp('mae') + 150, 1.42);
    if (s.do === 'shade') return on(cell.x - 150, 1.72);
    if (s.do === 'boom') return { ...room, z: 1.16 };
    if (s.do === 'hand') return on((sp('william') + sp('kalpe')) / 2, 1.95, 12);
    if (s.do === 'leave') return on(sp('kalpe') - 30, 1.42);
    if (s.do === 'throw') return { x: cell.x - 40, y: pulley.y + CHAIN + 16, z: 1.85 };
    if (s.do === 'run') return { ...room, x: room.x - 140, z: 1.2 };
    if (s.who === 'Speaker') return { ...room, x: room.x - 170, z: 1.18 };
    if (s.who === 'Kalpe') return s.text.startsWith('I’ll come back') ? on(sp('kalpe') + 150, 1.55) : on(cell.x - 92, 1.66);
    if (s.who === 'William') {
      if (s.text === 'Greg has the key.') return { x: cell.x - 170, y: cell.y - 112, z: 1.36 };
      if (s.text === 'Greg, stay.') return { x: cell.x - 200, y: cell.y - 120, z: 1.3 };
      return on(sp('william') + 70, 1.6);
    }
    if (s.who === 'Mae') return on(sp('mae') + 90, 1.6);
    if (s.who === 'Shade') return s.text.startsWith('He') ? on(sp('shade') + 6, 2.02) : on(sp('shade') + 40, 1.74);
    return room;
  }
  function easeLens(target, now) {
    if (!lensAt) lensAt = { x: target.x, y: target.y, z: target.z, vx: 0, vy: 0, vz: 0 };
    const dt = Math.min(0.05, Math.max(0, (now - lensT) / 1000));
    lensT = now;
    const w = 4.6 / SETTLE;
    for (const k of ['x', 'y', 'z']) {
      const v = 'v' + k;
      lensAt[v] += (w * w * (target[k] - lensAt[k]) - 2 * w * lensAt[v]) * dt;
      lensAt[k] += lensAt[v] * dt;
    }
    return { x: lensAt.x, y: lensAt.y, z: lensAt.z };
  }
  let knifeIn = false;
  // Dec 6 (Adrian): the Black Case, shut, at Area 3's size (lastcall.js caseArt), never the crown; nothing glows (the mystery rule).
  // (x, y) its foot.
  function drawCase(g, x, y) {
    caseArt(g, x, y - 7, 0, 1.3);
  }
  function blade(g, x, y, ang, len = 30) {
    g.strokeStyle = '#0c0b0a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
    g.strokeStyle = '#d8dde2';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + Math.cos(ang) * 6, y + Math.sin(ang) * 6);
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.stroke();
  }
  function drawCrew(g, now) {
    if (mode === 'idle' || caughtAt === null || now - caughtAt < C.CELL) return;
    const loft = cell.y - LOFT_H;
    const floor = cell.y;
    const X = (k) => cell.x + SPOT[k];
    const boomU = thru('boom', now);
    const handU = thru('hand', now);
    const leaveU = thru('leave', now);
    const throwU = thru('throw', now);
    const runU = thru('run', now);
    const westward = boomU > 0.1 && handU < 0.3;
    // William: at his bench; over to Kalpe with the shut case and back; then off down the stairs at a run.
    const give = ease(span(handU, 0.35, 0.7));
    const back = ease(span(handU, 0.75, 1));
    let wx = mix(mix(X('william'), X('kalpe') - 48, give), X('william'), back);
    const wRun = ease(span(runU, 0.12, 1));
    wx = mix(wx, X('stairs') - 30, wRun);
    const wAlpha = 1 - span(runU, 0.82, 1);
    const wf = wRun > 0 || westward || (back > 0 && back < 1) ? -1 : 1;
    spots.william = wx;
    // His bench, the Black Case on it, shut, your pistol beside it till he takes it.
    // Nov 30, later: a real bench on the deck (it was a dark box): its top lit along the edge, legs and a stretcher, a vice on its end,
    // the kettle at the other end where the steam rises.
    const bx = X('william') + 52;
    const dk = loft - 11;
    g.fillStyle = 'rgba(4,3,2,.4)';
    g.fillRect(bx - 34, dk - 2, 86, 3);
    g.fillStyle = INK;
    for (const dx of [-31, 43]) g.fillRect(bx + dx - 1, loft - 21, 8, dk - loft + 21);
    g.fillRect(bx - 29, dk - 8, 76, 4);
    g.fillStyle = '#5e3c22';
    for (const dx of [-31, 43]) g.fillRect(bx + dx, loft - 21, 6, dk - loft + 20);
    g.fillRect(bx - 28, dk - 7, 74, 2);
    g.fillStyle = INK;
    g.fillRect(bx - 37, loft - 26, 92, 7);
    g.fillStyle = '#86603a';
    g.fillRect(bx - 36, loft - 25, 90, 5);
    g.fillStyle = '#b48a58';
    g.fillRect(bx - 36, loft - 25, 90, 1.2);
    g.fillStyle = INK;
    g.fillRect(bx - 44, loft - 33, 11, 10);
    g.fillStyle = '#5a5e62';
    g.fillRect(bx - 43, loft - 32, 9, 8);
    g.fillStyle = '#9a9ea0';
    g.fillRect(bx - 50, loft - 29, 8, 1.6);
    g.fillStyle = INK;
    g.fillRect(bx + 33, loft - 37, 16, 12);
    g.fillRect(bx + 47, loft - 35, 6, 2);
    g.fillStyle = '#6a4a30';
    g.fillRect(bx + 34, loft - 36, 14, 10);
    g.fillStyle = 'rgba(255,220,170,.25)';
    g.fillRect(bx + 35, loft - 35, 3, 7);
    g.fillStyle = INK;
    g.fillRect(bx + 38, loft - 40, 6, 3);
    const caseHeld = handU >= 0.35;
    const kalpeHas = handU >= 0.7;
    if (!caseHeld) drawCase(g, bx - 8, loft - 24);
    if (wRun <= 0.05) {
      g.fillStyle = '#121212';
      g.fillRect(bx + 14, loft - 29, 16, 5);
      g.fillRect(bx + 14, loft - 29, 5, 9);
    }
    const wvx = wRun > 0 && wRun < 1 ? -6 : give > 0 && give < 1 ? 3 : back > 0 && back < 1 ? -3 : 0;
    if (wAlpha > 0) person(g, HANDLER, COLOR.william, wx, loft, wf, now, { vx: wvx, skin: true, alpha: wAlpha });
    if (caseHeld && !kalpeHas) drawCase(g, wx + wf * 5, loft - 4); // hung from his hand by the handle (Dec 6), not held up in front
    // Mae: in from the stairs with her lantern, then off to them again behind Kalpe.
    const maeIn = ease(thru('mae', now));
    const maeOut = ease(span(leaveU, 0, 0.85));
    const mx = mix(mix(X('stairs'), X('mae'), maeIn), X('stairs') - 40, maeOut);
    const mAlpha = maeIn > 0 ? 1 - span(leaveU, 0.7, 1) : 0;
    spots.mae = mx;
    if (mAlpha > 0) {
      const walking = (maeIn > 0 && maeIn < 1) || (maeOut > 0 && maeOut < 1);
      const mf = maeOut > 0 || westward ? -1 : 1;
      g.globalAlpha = mAlpha * (0.2 + Math.sin(now / 210) * 0.03);
      oval(g, '#ffcf88', mx + mf * 12, loft - 30, 34, 30);
      g.globalAlpha = 1;
      person(g, MAE, COLOR.mae, mx, loft, mf, now, { vx: walking ? mf * 4 : 0, alpha: mAlpha });
      g.globalAlpha = mAlpha;
      g.fillStyle = '#2a1a10';
      g.fillRect(mx + mf * 12 - 4, loft - 40, 8, 3);
      g.fillStyle = '#ffd98a';
      g.fillRect(mx + mf * 12 - 3, loft - 37, 6, 9);
      g.globalAlpha = 1;
    }
    // Kalpe: at your bars with his blade; turned on Shade; the case; off to the stairs; his knife; gone.
    const kGo = ease(span(leaveU, 0, 1));
    const kx = mix(X('kalpe'), X('stairs') + 26, kGo);
    const kAlpha = 1 - span(runU, 0, 0.3);
    spots.kalpe = kx;
    const atShade = said('Wait.') && !westward && handU <= 0;
    const kf = throwU > 0 ? 1 : kGo > 0 || westward || atShade || (handU > 0 && handU < 1) ? -1 : 1;
    if (kAlpha > 0) {
      person(g, NINJA, COLOR.kalpe, kx, loft, kf, now, { vx: kGo > 0 && kGo < 1 ? -4 : 0, alpha: kAlpha });
      g.globalAlpha = kAlpha;
      const hx = kx + kf * 9;
      const hy = loft - 28;
      if (throwU <= 0) {
        const down = said('He’s Parker’s brother.');
        const pulled = said('Then he pays for all eight.') && !said('Wait.');
        const ang = down ? (kf > 0 ? 1.3 : Math.PI - 1.3) : pulled ? (kf > 0 ? -2.4 : -0.74) : kf > 0 ? -0.35 : Math.PI + 0.35;
        blade(g, hx, hy, ang);
      }
      if (kalpeHas) drawCase(g, kx - kf * 5, loft - 4);
      g.globalAlpha = 1;
    }
    // The knife across to your bars.
    if (throwU > 0 && !ripped) {
      const f = clamp01(throwU / 0.35);
      const c = cagePlace(now);
      const tx = c.x - CAGE_W / 2 + 4;
      const ty = c.y - 8;
      if (f < 1) {
        const x = mix(kx + 10, tx, f);
        const y = mix(loft - 30, ty, f) - Math.sin(f * Math.PI) * 18;
        g.save();
        g.translate(x, y);
        g.rotate(f * 12);
        blade(g, -9, 0, 0, 18);
        g.restore();
      } else if (!knifeIn) {
        knifeIn = true;
        play('knife');
        jolt = 4;
        wv += 0.02;
      }
    }
    // Shade: out of the dark right behind them, gone in a puff when William runs.
    const sAlpha = ease(thru('shade', now)) * (1 - span(runU, 0, 0.25));
    spots.shade = X('shade');
    if (sAlpha > 0) person(g, SHADE, COLOR.shade, X('shade'), loft, 1, now, { alpha: sAlpha });
    // Greg: sitting under the cage, up and barking at Kalpe once, lying down when they've gone. The room has the real one once you're out.
    // Dec 3 (Adrian: Greg on the right, chasing you): as the cage tears loose he bolts right from under it, out past the machine, and turns
    // to face you, where the run's Greg starts (clockmap.js `GREG_AT`).
    if (!sentFree) {
      const bolt = crashAt === null ? 0 : clamp01((now - crashAt - DROP.rip + 150) / 900);
      const gx = mix(cell.x + SPOT.greg, GREG_AT.x, ease(bolt));
      const barkI = textIdx('Greg has the key.');
      const barking = mode === 'talk' && line === barkI && now - lineAt < 900;
      const lying = runU >= 1 || mode !== 'talk';
      if (bolt > 0) drawHound(g, gx, floor, bolt < 1 ? 1 : -1, bolt < 1 ? 0 : 7, 0, GREG_SIZE);
      else drawHound(g, gx, floor, -1, lying ? 4 : barking ? 6 : 2, 0, GREG_SIZE);
      // Dec 7 (Adrian): the rest of the pack, lying in a line on Greg's right (where the run starts them, clockrun.js `PACK_BY_GREG`),
      // up and barking one after another as the cage tears; the run's dogs take over where they stand.
      PACK.forEach((kind, n) => {
        const px = GREG_AT.x + PACK_BY_GREG[n];
        const size = DOG_SIZE * (kind === 'yapper' ? 0.72 : 1);
        const up = crashAt === null ? -1 : now - crashAt - DROP.rip - 260 - n * 220;
        const frame = up < 0 ? 4 : up < 1600 ? (Math.floor((now + n * 70) / 170) % 2 ? 6 : 2) : 2;
        drawHound(g, px, floor, -1, frame, PACK_LOOKS[n], size);
      });
      if (hitAt && now - hitAt < 500 && !crashAt) {
        g.fillStyle = CREAM;
        g.font = '900 14px Sora, sans-serif';
        g.fillText('!', gx - 6, floor - 40);
      }
    }
  }

  const oval = (g, c, x, y, rx, ry) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  function drawChair(g, x, y) {
    g.fillStyle = '#1c120a';
    g.fillRect(x - 15, y - 44, 6, 44);
    g.fillRect(x - 15, y - 16, 28, 5);
    g.fillRect(x + 8, y - 12, 4, 12);
    g.fillStyle = '#5a3a20';
    g.fillRect(x - 14, y - 43, 4, 40);
    g.fillRect(x - 14, y - 15, 26, 3);
  }

  // The machine, the chain, and the pieces of the cage on the floor or in the air.
  function drawMachine(g, now) {
    drawRig(g, gear, spin, jolt ? Math.sin(now / 23) * jolt * 0.35 : 0, now);
    chain?.draw(g);
    // The pulley the chain runs over, on its beam.
    oval(g, '#100e0c', pulley.x, pulley.y, 13, 13);
    oval(g, '#6a635a', pulley.x, pulley.y, 10, 10);
    oval(g, '#c39c46', pulley.x, pulley.y, 4, 4);
    for (const p of shards) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = '#0c0b0a';
      g.fillRect(-p.w / 2 - 1, -p.h / 2 - 1, p.w + 2, p.h + 2);
      g.fillStyle = '#6a6f75';
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.fillStyle = '#a7adb4';
      g.fillRect(-p.w / 2, -p.h / 2, Math.max(1, p.w * 0.3), Math.max(1, p.h * 0.3));
      g.restore();
    }
    if (ripped) drawWreck(g, now);
  }
  // Where the cage's wreck is: off the gear's teeth, down onto the floor, a little bounce; `u` 1 once it's down.
  function wreckAt(now = crashAt + DROP.rip + WRECK.fall + 1000) {
    const t = now - crashAt - DROP.rip;
    const c = cagePlace(crashAt + DROP.rip);
    const u = clamp01(t / WRECK.fall);
    const b = t > WRECK.fall && t < WRECK.fall + 260 ? Math.sin(((t - WRECK.fall) / 260) * Math.PI) * 5 : 0;
    return { x: mix(c.x, c.x + WRECK.dx, u), foot: mix(c.y + CAGE_H / 2, cell.y, u * u) - b, rot: mix(c.rot, WRECK.rot, ease(u)), sq: mix(1, 0.56, ease(clamp01(t / 200))), u };
  }
  const iron = (g, w, pts) => {
    for (const [c, k] of [['#0c0b0a', w + 2], ['#585c61', w], ['rgba(214,220,226,.35)', w * 0.35]]) {
      g.strokeStyle = c;
      g.lineWidth = k;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
    }
  };
  // The wreck: the cage crushed down and torn open at its top left, bars bent out of the tear, its door torn off and lying flat.
  function drawWreck(g, now) {
    if (now - crashAt - DROP.rip < 0) return;
    const w = wreckAt(now);
    g.save();
    g.globalAlpha = 0.45 * w.u;
    oval(g, '#050403', w.x + 6, cell.y + 1, 56, 5);
    g.globalAlpha = 1;
    // The door, flung off to the left as it tore: a flat grille on the floor.
    if (w.u >= 1) {
      const dx = w.x + WRECK.door;
      const fy = cell.y;
      g.fillStyle = '#0c0b0a';
      g.beginPath();
      g.moveTo(dx - 26, fy + 1);
      g.lineTo(dx + 24, fy + 1);
      g.lineTo(dx + 31, fy - 6);
      g.lineTo(dx - 19, fy - 6);
      g.closePath();
      g.fill();
      for (let k = 0; k <= 6; k++) iron(g, 1.2, [[dx - 25 + k * 8, fy], [dx - 18 + k * 8, fy - 5.5]]);
      iron(g, 1.6, [[dx - 22, fy - 3], [dx + 28, fy - 3]]);
      iron(g, 2, [[dx - 26, fy], [dx + 24, fy]]);
    }
    g.translate(w.x, w.foot);
    g.rotate(w.rot);
    g.scale(1.06, w.sq);
    g.save();
    g.beginPath();
    g.moveTo(-70, 14);
    g.lineTo(80, 14);
    g.lineTo(80, -130);
    g.lineTo(22, -130);
    g.lineTo(14, -102);
    g.lineTo(2, -96);
    g.lineTo(-6, -78);
    g.lineTo(-20, -70);
    g.lineTo(-26, -52);
    g.lineTo(-38, -44);
    g.lineTo(-44, -30);
    g.lineTo(-70, -26);
    g.closePath();
    g.clip();
    stamp(g, cageSprite(0), 0, 0);
    stamp(g, cageSprite(1), 0, 0);
    g.restore();
    // The bars torn at the rip, bent out and up.
    for (const [a, b, c] of [[[14, -102], [4, -122], [-12, -134]], [[2, -96], [-16, -108], [-34, -112]], [[-6, -78], [-28, -86], [-46, -98]], [[-20, -70], [-40, -70], [-58, -78]], [[-26, -52], [-46, -50], [-62, -40]], [[-38, -44], [-54, -34], [-60, -18]], [[-44, -30], [-58, -20], [-74, -18]]]) iron(g, 2.2, [a, b, c]);
    // The frame's edges, buckled where the teeth caught it: the top bent up, the front post snapped and hanging.
    iron(g, 3.6, [[22, -100], [34, -108], [50, -98], [62, -104]]);
    iron(g, 3.4, [[-41, -24], [-50, -44], [-46, -62]]);
    g.restore();
  }

  // The cell's small life, and what each hit knocks loose.
  function drawCellLife(g, now) {
    const floor = cell.y;
    const loft = cell.y - LOFT_H;
    const crashed = crashAt !== null && ripped;
    // Nov 30, later (Adrian): the puppies are gone. His gramophone on its walnut cabinet at the loft's end (it floated before): the
    // record turning, the tone arm into the throat of a brass horn flared toward the room; notes while it plays, the needle thrown at the
    // crash. Flat fills only (it's drawn every frame).
    const rx = cell.x - 466;
    const dk = loft - 11;
    // Dec 8 (Adrian: "assets too big for us"): half size about its foot, the horn's bell now under the player's head.
    g.save();
    g.translate(rx, dk);
    g.scale(0.5, 0.5);
    g.translate(-rx, -dk);
    g.fillStyle = 'rgba(4,3,2,.4)';
    g.fillRect(rx - 20, dk - 2, 40, 3);
    g.fillStyle = INK;
    g.fillRect(rx - 19, dk - 28, 38, 25);
    g.fillRect(rx - 17, dk - 4, 4, 4);
    g.fillRect(rx + 13, dk - 4, 4, 4);
    g.fillStyle = '#5a3420';
    g.fillRect(rx - 17.6, dk - 26.6, 35.2, 22.2);
    g.fillStyle = '#6e4428';
    g.fillRect(rx - 17.6, dk - 26.6, 35.2, 3.4);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(rx - 15, dk - 21, 14, 14);
    g.fillRect(rx + 1, dk - 21, 14, 14);
    g.fillStyle = '#c9a24a';
    g.fillRect(rx - 3, dk - 15, 2, 2);
    g.fillRect(rx + 1, dk - 15, 2, 2);
    // The box on top, the crank, the platter and record.
    g.fillStyle = INK;
    g.fillRect(rx - 13, dk - 37, 26, 10);
    g.fillStyle = '#3a2216';
    g.fillRect(rx - 11.8, dk - 35.8, 23.6, 7.6);
    g.fillStyle = '#c9a24a';
    g.fillRect(rx - 11.8, dk - 31, 23.6, 0.8);
    g.fillStyle = INK;
    g.fillRect(rx + 13, dk - 33, 4, 1.6);
    g.fillRect(rx + 16, dk - 33, 1.6, 5);
    oval(g, '#0d0b0a', rx - 3, dk - 37.5, 11.5, 2.4);
    oval(g, '#c9a24a', rx - 3 + (crashed ? 0 : Math.cos(now / 160) * 1.6), dk - 37.6, 2.4, 0.8);
    // The tone arm, then the horn: narrow at the throat, flaring to a bell turned up toward the room.
    const T = [rx + 8, dk - 44];
    const B = [rx + 27, dk - 74];
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(rx + 2, dk - 38);
    g.lineTo(rx + 9, dk - 39);
    g.lineTo(T[0], T[1]);
    g.stroke();
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 1.2;
    g.stroke();
    const horn = () => {
      g.beginPath();
      g.moveTo(T[0] - 2, T[1]);
      g.quadraticCurveTo(rx + 8, dk - 60, B[0] - 12.5, B[1] - 4.5);
      g.lineTo(B[0] + 9, B[1] + 9);
      g.quadraticCurveTo(rx + 18, dk - 52, T[0] + 2.4, T[1] + 1);
      g.closePath();
    };
    horn();
    g.fillStyle = '#b8902e';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    g.strokeStyle = '#8a6420';
    g.lineWidth = 0.9;
    for (const k of [0.4, 0.75]) {
      g.beginPath();
      g.moveTo(T[0], T[1]);
      g.quadraticCurveTo(rx + 11 + k * 6, dk - 58, mix(B[0] - 12.5, B[0] + 9, k), mix(B[1] - 4.5, B[1] + 9, k));
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,236,170,.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(T[0] - 1, T[1] - 3);
    g.quadraticCurveTo(rx + 9.5, dk - 60, B[0] - 10, B[1] - 3);
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(B[0] - 1.8, B[1] + 2.2, 13.4, 5.4, 0.56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d8b25a';
    g.beginPath();
    g.ellipse(B[0] - 1.8, B[1] + 2.2, 12.2, 4.4, 0.56, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2a1a0c';
    g.beginPath();
    g.ellipse(B[0] - 1.2, B[1] + 2.8, 9.4, 3, 0.56, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Its notes at a readable size (Dec 8: at half they were specks), rising off the half-size bell.
    if (!crashed) {
      const bx = rx + (B[0] - rx) * 0.5;
      const by = dk + (B[1] - dk) * 0.5;
      g.fillStyle = '#e2d2aa';
      g.font = '700 11px Sora, sans-serif';
      for (let i = 0; i < 3; i++) {
        const u = (now / 2600 + i / 3) % 1;
        g.globalAlpha = Math.sin(u * Math.PI) * 0.75;
        g.fillText(i % 2 ? '\u266a' : '\u266b', bx + 2 + u * 24 + Math.sin(u * 9 + i) * 4, by - 4 - u * 36);
      }
      g.globalAlpha = 1;
    }
    // His kettle's steam on the stove.
    for (let i = 0; i < 5; i++) {
      const u = (now / 1500 + i / 5) % 1;
      oval(g, `rgba(226,222,208,${(0.2 * (1 - u)).toFixed(3)})`, cell.x - 207 + Math.sin(u * 7 + i) * 4, loft - 42 - u * 40, 3 + u * 7, 3 + u * 6);
    }
    // A rat at the feed, there and back; off for good at the crash.
    if (!crashed || now - crashAt < 900) {
      const u = (now / 3400) % 2;
      const f = crashed ? -1 : u < 1 ? 1 : -1;
      const x = crashed ? cell.x - 190 - (now - crashAt) * 0.3 : cell.x - 220 + ease(u < 1 ? u : 2 - u) * 76;
      oval(g, '#2c2521', x, floor - 4, 8, 4);
      oval(g, '#2c2521', x + f * 8, floor - 5, 4, 3);
      oval(g, '#b87d70', x + f * 8, floor - 8, 1.6, 1.6);
      g.strokeStyle = '#b87d70';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - f * 7, floor - 3);
      g.quadraticCurveTo(x - f * 14, floor - 8, x - f * 18, floor - 2);
      g.stroke();
    }
    // A drip into the bucket.
    const dx = cell.x + 300;
    const du = (now / 1300) % 1;
    if (du < 0.7) {
      g.fillStyle = 'rgba(190,214,206,.75)';
      g.fillRect(dx, cell.y - 240 + (du / 0.7) ** 2 * 222, 1.4, 5);
    } else oval(g, `rgba(190,214,206,${(0.6 * (1 - (du - 0.7) / 0.3)).toFixed(3)})`, dx, floor - 19, 2 + (du - 0.7) * 22, 1.4);
    // A moth round the loft's lamp.
    const mx = cell.x - 200 + Math.cos(now / 260) * 13 + Math.sin(now / 97) * 4;
    const my = loft - 96 + Math.sin(now / 190) * 9;
    const flap = Math.abs(Math.sin(now / 34)) * 3.4;
    oval(g, 'rgba(232,220,190,.85)', mx - 2, my, 2.4, Math.max(0.4, flap));
    oval(g, 'rgba(232,220,190,.85)', mx + 2, my, 2.4, Math.max(0.4, flap));
  }

  return {
    // The room's phase, from the page, every snapshot.
    phase(ph, now, camp) {
      lastCamp = camp;
      // On the run with no film behind it (the dev link): the cell is as the escape left it.
      if (ph === 'road' && caughtAt === null && camp?.ck) {
        caughtAt = crashAt = barsOut = now - 100000;
        mode = 'swing';
        hits = HITS;
        from = hung();
        ripped = true;
        sentCell = sentFree = true;
        for (const k of ['m1', 'm2', 'rip', 'land', 'yips', 'look', 'gregup', 'bars', 'wreck']) fired.add(k);
      }
      if (ph === 'caught' && caughtAt === null) {
        caughtAt = now;
        mode = 'capture';
        hooks.cinema(true);
      }
      if (ph === 'gate' && gateAt === null) {
        gateAt = now;
        gatePack = camp?.px ?? null;
        barsOut = null;
        hooks.cinema(true);
      }
      if (ph === 'trophy' && trophyAt === null) {
        trophyAt = now;
        barsOut = null;
        hooks.cinema(true);
      }
    },
    tick(now) {
      const dt = Math.min(50, now - (last || now));
      last = now;
      const k = dt / 16.7;
      // The gear turning (lurching after a hit), the chain, the cage's own wobble, you thrown about.
      spin += spinV * dt;
      spinV += (0.0009 - spinV) * 0.03 * k;
      jolt = Math.max(0, jolt - 0.5 * k);
      wv += (-0.06 * wob - 0.08 * wv) * k;
      wob += wv * k;
      leanV += (-0.09 * lean - 0.13 * leanV - (mode === 'swing' ? va * 5 : 0)) * k;
      lean += leanV * k;
      if (caughtAt !== null && now - caughtAt >= C.CELL) {
        const c = cagePlace(now);
        const top = { x: c.x + Math.sin(c.rot) * (CAGE_H / 2), y: c.y - Math.cos(c.rot) * (CAGE_H / 2) };
        chain ??= makeChain(pulley, top);
        // Substeps inside: a long frame mustn't throw the links.
        chain.step(ripped ? null : top, Math.min(3, k));
      }
      for (const p of shards) {
        const floor = cell.y - 3;
        if (p.y >= floor && Math.abs(p.vy) < 1) continue;
        p.vy += 0.45 * k;
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.a += p.va * k;
        if (p.y > floor) Object.assign(p, { y: floor, vy: -p.vy * 0.3, vx: p.vx * 0.6, va: p.va * 0.4, a: Math.abs(p.h) > p.w ? Math.PI / 2 : 0 });
      }
      for (const b of bits) {
        b.vy += 0.3 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (caughtAt !== null && mode !== 'idle') {
        const t = now - caughtAt;
        if (t < C.CELL) film.tick(now, t);
        if (t >= C.CELL && !sentCell) {
          sentCell = true;
          hooks.cell();
        }
        if (t >= C.MURMUR[0]) once('m1', () => play('murmur'));
        if (t >= C.MURMUR[1]) once('m2', () => play('murmur'));
        if (t >= TALK_AT && mode === 'capture') {
          mode = 'talk';
          line = -1;
          nextLine(now);
        }
      }
      if (mode === 'talk') {
        const s = shown();
        const age = now - lineAt;
        if (s && age > (s.do ? BEAT[s.do] : readMs(s.text))) nextLine(now);
      }
      if (mode === 'swing' && crashAt === null) {
        // A pendulum, pushed when you lean the way it's already going. Only Greg is left to hear it.
        const keys = hooks.keys();
        const dir = (keys & 2 ? 1 : 0) - (keys & 1 ? 1 : 0);
        va += -SWING_K * Math.sin(a) * k;
        // A cage hanging still goes whichever way you lean first.
        if (dir && (Math.sign(va) === dir || Math.abs(va) < 0.002)) va += PUSH * dir * k;
        va *= SWING_DAMP ** k;
        a += va * k * 1.6;
        if (Math.abs(a) > 0.03 && Math.abs(va) > 0.0006 && Math.sign(va) !== Math.sign(a) && !fired.has(`creak${Math.sign(a)}${Math.floor(now / 600)}`)) {
          fired.add(`creak${Math.sign(a)}${Math.floor(now / 600)}`);
          play('creak');
        }
        // The cage's right side meeting the gear's teeth.
        const edge = pulley.x + Math.sin(a) * R + CAGE_W / 2;
        if (va > 0 && edge >= gear.x - gear.r + 4) {
          va = -Math.abs(va) * 0.6;
          a -= 0.012;
          strike(now);
          if (hits >= HITS) {
            from = hung();
            crashAt = now;
            play('creak');
          }
        }
      }
      if (crashAt !== null) {
        const t = now - crashAt;
        // The teeth chewing it: sparks the whole way in.
        if (t < DROP.rip) {
          spinV = 0.004;
          if (Math.random() < 0.6) rubble(gear.x - gear.r + 6, gear.y + 4, 2, ['#ffe08a', '#ffb347'], 6);
        }
        if (t >= DROP.rip) once('rip', () => tear(now));
        if (t >= DROP.rip + WRECK.fall) once('wreck', () => (play('clank'), Fx.trigger({ k: 'thud', x: wreckAt().x, y: cell.y })));
        if (t >= DROP.land) once('land', () => (play('skid'), Fx.trigger({ k: 'thud', x: cell.x + DOWN_X, y: cell.y })));
        if (t >= DROP.land + 200) once('yips', () => play('peep'));
        if (t >= DROP.look) once('look', () => play('drone'));
        if (t >= DROP.out && !sentFree) {
          sentFree = true;
          hooks.free();
        }
        if (t >= DROP.out + 350) once('gregup', () => play('bark'));
        if (t >= DROP.out + 250) once('bars', () => (barsOut = now));
      }
      if (gateAt !== null) {
        const t = now - gateAt;
        if (t > 1900) once('gateBars', () => (barsOut = now));
        if (t > 700) once('gbark1', () => play('bark'));
        if (t > 1150) once('gbark2', () => play('bark'));
        if (t > 2300) once('gateEnd', () => hooks.cinema(false));
      }
      // The chest no longer ends the area (Adrian, Nov 7): once the camera is back, the bars go and you walk to the door.
      if (trophyAt !== null) {
        const t = now - trophyAt;
        if (t > 1200) once('bagon', () => play('cloth'));
        if (t > 2500) once('trophyBars', () => (barsOut = now));
        if (t > 2900) once('trophyEnd', () => hooks.cinema(false));
      }
    },
    // What the page should show at the bottom: the talk's J / K, or how to swing.
    need(now) {
      if (mode === 'capture' && catching(now)) return film.asking(now - caughtAt) ? 'dodge' : 'catch';
      if (mode === 'talk' || mode === 'capture') return 'talk';
      if (mode === 'swing' && crashAt === null) return hits ? 'swing2' : 'swing';
      return '';
    },
    // J moves the talk on. K asks to skip it: the swing is yours either way.
    next(now) {
      // In the catch, J ends the line on screen.
      if (mode === 'capture' && catching(now)) {
        caughtAt -= film.skipLine();
        return;
      }
      if (mode === 'talk' && shown() && !shown().do && now - lineAt > 300) nextLine(now);
    },
    // No Skip while DASH is up (a played part, CLAUDE.md).
    canSkip: (now) => (mode === 'capture' && !(catching(now) && film.asking(now - caughtAt))) || mode === 'talk',
    // The catch's DASH (catch.js): Shift, or Dash on a phone. The ring is the film's own, so the page shows no line for it.
    catchDash: (now) => mode === 'capture' && catching(now) && film.dash(now - caughtAt),
    get ringPrompt() {
      return mode === 'capture';
    },
    skip(now) {
      if (!sentCell) {
        sentCell = true;
        hooks.cell();
      }
      caughtAt = Math.min(caughtAt ?? now, now - TALK_AT);
      film.leave();
      for (const k of ['m1', 'm2']) fired.add(k);
      line = script.length;
      mode = 'swing';
      hooks.cinema(false);
    },
    back(g, now) {
      if (catching(now)) film.back(g, now);
      // The cell's things, the winch and the chain before everyone, so the room's light falls on them; the cage itself goes round you (hero).
      if (caughtAt !== null && now - caughtAt >= C.CELL) {
        drawCellLife(g, now);
        drawMachine(g, now);
      }
      drawCrew(g, now);
      // The gate's dogs come up to the bars at a trot from wherever the pack was, never faster than a dog runs.

      // The dogs that hit the gate, still there behind it, barking through the bars.
      if (gateAt !== null) {
        const gx = road.slam.x;
        const t = now - gateAt;
        const from = Math.max(gatePack ?? gx - 360, gx - 360);
        const gy = road.slam.y;
        for (const [n, look, at, size] of [[0, 0, 26, GREG_SIZE], [1, 2, 64, DOG_SIZE], [2, 3, 96, DOG_SIZE], [3, 1, 128, DOG_SIZE]]) {
          const x0 = Math.min(from - n * 45, gx - at);
          const go = n * 150;
          const u = span(t, go, go + Math.max(1, gx - at - x0) / GATE_TROT_MS);
          const x = mix(x0, gx - at, u);
          const hop = u >= 1 && n === 0 ? Math.abs(Math.sin(now / 160)) * 4 : 0;
          drawHound(g, x, gy - hop, 1, u < 1 ? Math.floor(now / 90) % 2 : 2, look, size);
        }
      }
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 20);
        g.fillStyle = b.c;
        g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      g.globalAlpha = 1;
    },
    // You, in the cage while it hangs: the room has you standing in the workshop, so this draws you where the cage is instead.
    hero(g, o, id, now) {
      // In the drain cart: the cart's back, you (down in it, or up off its floor), its front.
      const ride = lastCamp?.ck?.r;
      if (id === hooks.you() && ride?.[0] === 'cart') {
        drawCart(g, o.x, o.y, 0, now);
        stampHero(g, { ...o, label: '', y: o.y + (ride[4] ? 16 : ride[3] ? -36 : 2), f: 1, vx: 0, ground: true, noGun: true });
        drawCart(g, o.x, o.y, 1, now);
        return true;
      }
      // The film draws you itself.
      if (id === hooks.you() && catching(now)) return true;
      if (id !== hooks.you() || caughtAt === null || sentFree) return false;
      if (now - caughtAt < C.CELL) return false;
      if (ripped) {
        // Thrown clear.
        const p = flung(now);
        g.save();
        g.translate(p.x, p.y - 18);
        g.rotate(p.rot);
        stampHero(g, { ...o, label: '', x: 0, y: 18, f: 1, vx: 0, ground: p.landed, noGun: true, alpha: 1 });
        g.restore();
        return true;
      }
      const c = cagePlace(now);
      // Lamplight behind him, or his dark kit is lost against the wall (flat rings: no gradient a frame).
      g.fillStyle = 'rgba(255,212,138,.14)';
      for (const r of [58, 46, 34, 24]) {
        g.beginPath();
        g.ellipse(c.x, c.y, r * 0.82, r, 0, 0, Math.PI * 2);
        g.fill();
      }
      // The cage's back, you, its front, all turned together; you slide across it and brace as it's thrown about.
      const thrown = Math.max(-22, Math.min(22, lean));
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.rot);
      stamp(g, cageSprite(0), 0, CAGE_H / 2);
      g.save();
      g.translate(thrown, CAGE_H / 2 - 4);
      g.rotate(thrown * 0.012);
      const squash = 1 - Math.min(0.14, Math.abs(leanV) * 0.02);
      g.scale(2 - squash, squash);
      stampHero(g, { ...o, label: '', x: 0, y: 0, f: va < 0 ? -1 : 1, vx: Math.abs(leanV) > 1.2 ? 3 : 0, ground: true, noGun: true, alpha: 1 });
      g.restore();
      // Kalpe's knife, stuck in the bars where it landed.
      if (knifeIn) blade(g, -CAGE_W / 2 - 14, -10, 0.08, 24);
      // The front grille thinned a little, so you're seen through it.
      g.globalAlpha = 0.74;
      stamp(g, cageSprite(1), 0, CAGE_H / 2);
      g.globalAlpha = 1;
      // The bars he's been thrown against: bent out, more with every hit.
      for (let i = 0; i < hits; i++) {
        const y = -22 + i * 20;
        for (const [col, w] of [['#0c0b0a', 5], ['#8a9096', 2.4]]) {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(CAGE_W / 2 - 6, y - 20);
          g.quadraticCurveTo(CAGE_W / 2 + 8 + i * 4, y, CAGE_W / 2 - 4, y + 18);
          g.stroke();
        }
      }
      g.restore();
      // Dazed for a moment after each.
      if (hitAt && now - hitAt < 900 && !crashAt) {
        g.fillStyle = '#ffe08a';
        for (let k = 0; k < 3; k++) {
          const q = now / 200 + (k * Math.PI * 2) / 3;
          g.fillRect(c.x + thrown + Math.cos(q) * 16 - 1.5, c.y - 12 + Math.sin(q) * 5 - 1.5, 3.4, 3.4);
        }
      }
      return true;
    },
    // In front: the trophy wall's things flying home.
    front(g, now) {
      if (catching(now)) film.front(g, now);
      if (trophyAt !== null) {
        // His pack up out of the chest and onto his back, as the room gives it him.
        const t = now - trophyAt;
        const me = hooks.me();
        const u = ease(span(t, 350, 1200));
        if (me && u > 0 && u < 1) {
          const x = mix(road.trophy.x + 45, me.x - 8, u);
          const y = mix(road.trophy.y - 30, me.y - 24, u) - Math.sin(u * Math.PI) * 70;
          drawBag(g, x, y, Math.sin(u * Math.PI * 2) * 0.5, 1.1);
        }
      }
    },
    // Over everything, in screen space: the black, the blinks, and the talk's bubbles. at(x, y) puts a world point on the screen.
    over(g, now, view, at) {
      if (caughtAt === null) return;
      const t = now - caughtAt;
      if ((mode === 'talk' || (mode === 'swing' && !sentFree)) && t >= C.CELL) {
        g.globalAlpha = 0.75;
        g.drawImage(filmVignette(), view.l - 4, view.t - 4, view.w + 8, view.h + 8);
        g.globalAlpha = 1;
      }
      if (catching(now)) film.over(g, now, view);
      // Black from the fade until the eyes open, with the blinks after it.
      let shut = 0;
      if (t >= C.DARK[0] && t < C.WAKE) shut = ease(span(t, ...C.DARK));
      else if (t >= C.WAKE && mode !== 'swing' && crashAt === null) {
        shut = 1;
        for (const b of BLINKS) {
          if (t < b[0]) break;
          const open = ease(span(t, b[0], b[1]));
          const close = b[2] ? ease(span(t, b[2], b[3])) : 0;
          shut = 1 - open + close * open;
        }
      }
      if (t >= C.DARK[0] && t < C.WAKE) {
        g.fillStyle = `rgba(0,0,0,${shut.toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      } else if (shut > 0.001) {
        // Eyelids: black closing in from the top and bottom, a soft dark edge where they meet the light.
        const half = (view.h / 2 + 30) * shut;
        g.fillStyle = '#000';
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, half + 40);
        g.fillRect(view.l - 40, view.t + view.h - half, view.w + 80, half + 40);
      }
      // Still groggy after the last blink: a dark haze that clears.
      if (t >= C.WAKE && t < TALK_AT + 1200 && mode !== 'swing') {
        g.fillStyle = `rgba(0,0,0,${(0.45 * (1 - span(t, BLINKS[2][1], TALK_AT + 1200))).toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      // The talk's bubbles, over whoever's speaking.
      if (mode === 'talk') {
        const s = shown();
        const age = now - lineAt;
        if (s?.do === 'shade') {
          g.fillStyle = `rgba(0,0,0,${(0.5 * Math.sin(clamp01(age / 1100) * Math.PI)).toFixed(3)})`;
          g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
        }
        if (s && !s.do && s.who === 'Speaker') drawSubtitle(g, view, 'SPEAKER', s.text, age, readMs(s.text) + 400, true);
        else if (s && !s.do) {
          const who = WHO[s.who];
          const p = at(spots[who] ?? cell.x + SPOT[who], cell.y - LOFT_H - 70);
          drawBubble(g, s.text, s.who, p[0], p[1], view, Math.min(1, age / 120), age);
        }
      }
    },
    // Nov 30: the base's cell sits above the arena's top (clockmap.js lifts it), so every shot may look up there. `up` makes the page
    // draw what the lens sees, not the road's view under it (Dec 5: without it the cell's wall went undrawn and the light map showed raw).
    camera(now, view) {
      const c = this.shot(now, view);
      return c ? { high: 1200, up: true, ...c } : c;
    },
    shot(now, view) {
      // Where play's own camera will be: on you, feet two thirds down (client.js holdY), not the arena's middle.
      const you = hooks.me?.();
      const home = { x: view.l + view.w / 2, y: you ? you.y - view.h * 0.16 : view.t + view.h / 2, z: 1 };
      const blend = (p, q, u) => ({ x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), z: mix(p.z, q.z, u) });
      if (trophyAt !== null) {
        const t = now - trophyAt;
        const on = { x: road.trophy.x + 20, y: road.trophy.y - 90, z: 1.4 };
        return t < 2300 ? blend(home, on, ease(span(t, 0, 900))) : t < 3000 ? blend(on, home, ease(span(t, 2300, 3000))) : null;
      }
      if (gateAt !== null && now - gateAt < 2600) {
        const t = now - gateAt;
        const gx = road.slam.x;
        const on = { x: gx - 40, y: road.trophy.y - 100, z: 1.45 };
        return t < 2000 ? blend(home, on, ease(span(t, 0, 800))) : blend(on, home, ease(span(t, 2000, 2600)));
      }
      if (caughtAt === null) return null;
      if (catching(now)) return film.camera(now) ?? home;
      const t = now - caughtAt;
      const inCage = { x: cell.x - 20, y: pulley.y + CHAIN + 30, z: 1.75 };
      const room = { x: cell.x - 234, y: cell.y - 158, z: 1.28 };
      if (mode === 'capture') return inCage;
      if (mode === 'talk') {
        // Out of the cage's dark into the room, then each line its own shot.
        const into = ease(span(now - caughtAt, TALK_AT - 600, TALK_AT + 900));
        if (into < 1) {
          lensAt = null;
          lensT = now;
          return blend(inCage, room, into);
        }
        return easeLens(talkShot(room), now);
      }
      // Off the last shot into the swing's wide, on the same spring.
      if (lensAt && crashAt === null && now - lensT < 2500) {
        const k = { x: cell.x + 40, y: cell.y - 140, z: 1.25 };
        const c = easeLens(k, now);
        if (Math.abs(c.x - k.x) + Math.abs(c.y - k.y) < 2) lensAt = null;
        return c;
      }
      // A knock on the lens at every hit, dying away.
      const knock = hitAt && now - hitAt < 420 ? Math.sin((now - hitAt) / 21) * 7 * (1 - (now - hitAt) / 420) ** 2 : 0;
      const wide = { x: cell.x + 40 + knock, y: cell.y - 140 + knock * 0.4, z: 1.25 + hits * 0.04 };
      if (crashAt === null) return wide;
      const t2 = now - crashAt;
      // `wide` and `west`: the page holds a film's camera inside the road's view round you, and you only move once it's done.
      const out = (p) => ({ ...p, wide: 700, west: 1600 });
      const bite = { x: gear.x - 40 + (t2 < DROP.rip + 250 ? Math.sin(t2 / 19) * 4 : 0), y: gear.y + 10, z: 1.75 };
      const on = { x: cell.x + DOWN_X + 20, y: cell.y - 92, z: 1.55 };
      // Nov 30: the base runs left from the cell, so the look on it goes left.
      const far = { x: cell.x - 760, y: cell.y - 120, z: 0.92 };
      if (t2 < DROP.rip) return out(blend(wide, bite, ease(span(t2, 0, 600))));
      if (t2 < DROP.look) return out(blend(bite, on, ease(span(t2, DROP.rip, DROP.land + 120))));
      if (t2 < DROP.out) return out(blend(on, far, ease(span(t2, DROP.look, DROP.out - 500))));
      return t2 < DROP.out + 1400 ? out(blend(far, home, ease(span(t2, DROP.out, DROP.out + 1400)))) : null;
    },
    bars(now) {
      const scene = (caughtAt !== null && (!sentFree || now - crashAt < DROP.out + 1400)) || gateAt !== null || trophyAt !== null;
      if (!scene) return 0;
      const from = trophyAt ?? gateAt ?? caughtAt;
      const inn = ease(span(now - from, 0, 450));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: () => false,
    // For the browser test: where the scene is.
    state: () => ({ mode, line, a, va, hits, crashed: crashAt !== null, free: sentFree }),
  };
}
