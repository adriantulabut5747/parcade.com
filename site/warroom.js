// Area 2, The Grand Hotel (Adrian, Nov 16; docs/hotel.md): the War Room, the room you walk, the interrogation, his lift and the vent.
//
//  ENTRY  ~3.4 s. The lantern's glass has just gone (the climb's blast): a few last shards, he comes down the rope head first and brakes.
//         His five captains are busy (ledger, a drink, a cigar, counting cash, the paper) and nobody has a gun out (Adrian, second pass):
//         they look up, surprised, and reach for the guns at their waists, in very slow motion. Whip pans across their faces, never a cut.
//  CLEAR  Upside down in slow motion, no aiming (Adrian): J fires, and as fast as you like; it aims itself at a head, the most dangerous
//         one first, and a red laser shows whose. Each round crawls across the room. Wait too long and one gets a shot off past your head.
//  CUT    Five down: the knife, the rope cut at his boots, a backflip off it (Adrian), a crouched landing on the table. The card.
//  ROAM   The room is yours (Adrian): A D walk, Space jumps. The Messenger sits against the window. J at him: the interrogation.
//  TALK   Film. The window is shut until your warning shot takes the pane by his head (Adrian): only then the cold and the snow come in,
//         and he shivers. K Kill / L Spare (Dec 8): fired, he goes back out through the pane and the camera watches him fall (Adrian: don't
//         hide it); spared, you lower the gun and walk away, and he stays sitting there shivering (Adrian).
//  LIFT   His private lift at the far left. J: it buzzes and he says "Locked." (Adrian, Nov 28: no film). Only then does the vent show up as the way (Adrian: no hints before).
//  VENT   J at the vent (Dec 7, Adrian: Area 18's way in, ventclimb.js): a step beside it, the grille ripped off and flung onto the floor,
//         a look in, hands on the sill, a hop, a crawl into the black. The vent's film (vent.js) goes on from the room below.
//
// Adrian's: all of the above's shape. Shots, timings, poses, lines' wording (but "Way down."), the laser, the near miss, the lift's lock,
// the screws: mine, unconfirmed.
// onDone(spared): true if you let him go. Only the `now` it's given (cineNow). K and L are the choice's, never skip (client asks `wantsBack`).
import { ffRate, laserRay } from './paint.js';
import { audioReady, play, setSong, setSongLevel } from './audio.js';
import { drawGun } from './heroes.js';
import { KEY, DID, PISTOL } from './sim.js';
import { O, STATES, stand } from './sniper.js';
import { hero } from './climb.js';
import { bakeCellar, bakeStair, bakeStairFront } from './cellar.js';
import { bakeTally } from './tally.js';
import { T as VT, planClimb, grilleAt, grilleTug, climbPose, inHole } from './ventclimb.js';
import { cigar } from './lastcall.js';
import { captainBody, seatedPose, drawFedora, MESSENGER, capHat } from './boss.js';
import { WR, PANES, CHAIRS, LIFT_DIAL, LIFT_PLATE, bakeWarRoom, bakeWarLight, drawLampBeam, footShadow, drawTable, drawLamp, drawGlassWall, drawRoofHole, drawVentGrille, drawLiftLive } from './hotel.js';
import { DH, DW, PHONE, TAU, canvas, clamp01, ease, easeIn, easeIO, easeOut, filmKit, GRAIN, glow, keycap, lerpP, light, line, gameYou, makeBits, mix, oval, prompt, readMs, span, subtitle, titleCard, yellowArrow, INK } from './film.js';

const ST = (name, i) => STATES[name][1](i);
const FY = -178;
const HX = WR.hole;
// The rope is tied round the lantern's ridge beam and hangs straight down through the hole (Adrian, Dec 6: it floated in the hole).
const ROPE_TOP = [HX, WR.RIDGE - 2];
const SLOW = 0.15;
const PIV = -24;
// The rope cut (Dec 6): the grip, the saw's strokes, the part; UP: how far up the rope from his ankles he cuts.
const CUT = { GRIP: 380, SAW: 640, STROKE: 200, STROKES: 4, PART: 1340, UP: 9 };
// The room: how he walks, where things are.
// Films walk you at WALK_V; the room is played like an area (Adrian, second pass), on the game's own movement and body (Nov 17,
// film.js gameYou: flips, dash, everything; the dash's cooldown is shorter here, there's no HUD to show it).
const WALK_V = 125;
const RUN_V = 195;
const MSG_X = 1218;
const TALK_X = 1128;
const VENT_X = (WR.vent[0] + WR.vent[1]) / 2;
const VENT_Y = (WR.ventY[0] + WR.ventY[1]) / 2;
const NEAR = 58;
const ST_GUN = { pistol: true, pouch: 0, det: false, launcherIn: false, bag: 0.25 };
const ST_BARE = { ...ST_GUN, pistol: false };

// ---------- His captains ----------
// k: who (boss.js), x, f: facing, seat, s: size, act: what he's doing when the glass goes, jump: when he hears it (world ms), drawT: how
// long his gun takes from the waist to you (world ms). Mine. One size for every one of his men, the Messenger too (Adrian).
const MAN_S = 1.02;
const MEN0 = [
  { k: 0, x: CHAIRS[0], f: 1, seat: true, s: MAN_S, act: 'write', jump: 520, drawT: 1650 },
  { k: 2, x: CHAIRS[1], f: 1, seat: true, s: MAN_S, act: 'drink', jump: 640, drawT: 1800 },
  { k: 3, x: CHAIRS[2], f: -1, seat: true, s: MAN_S, act: 'smoke', jump: 470, drawT: 1450 },
  { k: 4, x: CHAIRS[3], f: -1, seat: true, s: MAN_S, act: 'count', jump: 400, drawT: 1250 },
  { k: 1, x: 1032, f: -1, seat: false, s: MAN_S, act: 'paper', jump: 560, drawT: 1350 },
];
const STARTLE = 260;
// A captain's hip when seated (boss.js `seatedPose` has -11): his shoulders and collar clear the table's felt (its 2.5D top runs back past WR.top, -22: -15 still left only their eyes over it).
const SEAT_HY = -21;
const REACH = 380;

// Shoulder of a pose (body units, facing right), for aiming a hand.
const shoulderOf = (P) => [P.hx + 1.8 + Math.sin(P.lean) * O.torso, P.hy - O.torso * Math.cos(P.lean) + 2];
const headOfP = (P) => [P.hx + 1 + Math.sin(P.lean) * (O.torso + O.headRy - 1.5), P.hy - (O.torso + O.headRy - 1.5) * Math.cos(P.lean)];
// A point on his body (units, facing right, feet at 0) through hero()'s transform (climb.js).
function heroPt(x, y, f, rot, rx, ry) {
  let px = f * rx;
  let py = ry;
  if (rot) {
    const a = rot * f;
    py -= PIV;
    const c = Math.cos(a);
    const s = Math.sin(a);
    [px, py] = [px * c - py * s, px * s + py * c];
    py += PIV;
  }
  return [x + px, y + py];
}
// A camera that eases to where it's sent (Adrian: never an instant cut). tau: ms to get most of the way.
function smoothCam(c, want, dt) {
  if (!c) return { ...want };
  const k = 1 - Math.exp(-dt / (want.tau ?? 260));
  return { x: mix(c.x, want.x, k), y: mix(c.y, want.y, k), z: Math.exp(mix(Math.log(c.z), Math.log(want.z), k)), roll: mix(c.roll ?? 0, want.roll ?? 0, k) };
}

export function createWarRoom(name, onDone, from = 0) {
  const K = filmKit();
  const bits = makeBits(700);
  let room = null;
  let started = false;
  let done = false;
  let last = null;
  let held = 0;
  let clock = 0;
  // ph: entry, clear, cut, card, roam, talk, vent. pt: ms in it (real). wt: the world's own clock (slowed).
  let ph = 'entry';
  let pt = from;
  // Dev stills (Dec 6): `hotel=1&wrcut=ms` starts the rope cut that far in, the five already down; `&hold` freezes it there.
  const devQ = typeof location === 'undefined' ? null : new URLSearchParams(location.search);
  const devCut = devQ?.has('wrcut') ? Number(devQ.get('wrcut')) || 0 : null;
  // Dec 7: `hotel=1&wrvent=ms` the climb into the vent that far in (from 330, right of it); `&hold` freezes it.
  const devVent = devQ?.has('wrvent') ? Number(devQ.get('wrvent')) || 0 : null;
  const devHold = (devCut !== null || devVent !== null) && devQ.has('hold');
  // Dec 8: `hotel=1&wrtalk=beat` starts Seddy's talk at that beat (where, lie, wait1, window, count, way, lifts, knows, choice).
  const devTalk = devQ?.get('wrtalk') ?? null;
  let wt = 0;
  let speed = 1;
  let stopAt = 0;
  let flash = 0;
  let black = 0;
  let zoomKick = 0;
  let aim = 2.2;
  let fireAt = -1e9;
  let recoil = 0;
  let tgt = null;
  let downAt = -1;
  let spared = null;
  let talked = false;
  let liftTried = false;
  let roamAt = 0;
  let glanceAt = -1e9;
  let fireAim = 0;
  let glassBroke = 0;
  let cracks = 0;
  let bars = 1;
  let camS = null;
  let cam = { x: 700, y: -120, z: 1 };
  let lampSwing = [0.25, -0.18, 0.3];
  let lampV = [0, 0, 0];
  let buzz = 0;
  const grille = { off: 0, screws: [0, 0, 0, 0] };
  const bullets = [];
  const men = MEN0.map((m) => ({ ...m, hit: null, landed: false, settled: false, still: null, hatOn: true, fired: false, head: [m.x, (m.seat ? -36 : -42) * m.s], hand: [m.x, -30] }));
  // What they had in their hands, let go of when the glass went: the ledger, the cup, the cigar, the newspaper.
  const props = [];
  // You, once the room is yours.
  const me = { x: HX - 16, y: WR.top, vx: 0, vy: 0, f: 1, ground: true, walkD: 0, jumps: 0, dash: 0, dashCd: 0, shotAt: -1e9 };
  // The Messenger: at the drinks cart, then back against the window, then the talk.
  const msg = { x: WR.cart + 4, y: 0, mode: 'pour', rot: 0, u: 0, cold: 0, fall: null, scared: 0, hat: true, flinch: 0 };
  // The talk's beats (TALK below) and where it is.
  let bi = 0;
  let bt = 0;
  let sub = null;
  const said = new Set();
  const once = (k, fn) => {
    if (!said.has(k)) {
      said.add(k);
      fn();
    }
  };
  const finish = () => {
    if (done) return;
    done = true;
    // Low Ride carries on into the vent (vent.js), Dec 6.
    onDone(spared !== false);
  };
  const go = (p) => {
    ph = p;
    pt = 0;
  };

  // ---------- The clear: auto-aim ----------
  function muzzle() {
    const f = Math.cos(aim) >= 0 ? -1 : 1;
    const bd = [-f * Math.cos(aim), -Math.sin(aim)];
    const sh = [1.8, -28.5];
    const m = [sh[0] + bd[0] * 30, sh[1] + bd[1] * 30];
    const p = herePos();
    return [p[0] - f * m[0], p[1] + 2 * PIV - m[1]];
  }
  function herePos() {
    return [HX + Math.sin(clock / 1700) * 2.5, FY + 48];
  }
  const angleTo = (m) => {
    const [mx, my] = muzzle();
    return Math.atan2(m.head[1] - my, m.head[0] - mx);
  };
  const drawU = (m) => clamp01((wt - m.jump - STARTLE - REACH) / m.drawT);
  // The laser's man: the one whose gun is nearest up, that no round is already on its way to.
  function pickTarget() {
    if (tgt && !tgt.hit && !bullets.some((b) => b.to === tgt)) return tgt;
    let best = null;
    for (const m of men) {
      if (m.hit || bullets.some((b) => b.to === m)) continue;
      const score = drawU(m) * 2 - Math.abs(Math.atan2(Math.sin(angleTo(m) - aim), Math.cos(angleTo(m) - aim))) * 0.3;
      if (!best || score > best.s) best = { m, s: score };
    }
    return best?.m ?? null;
  }
  function fire() {
    if (!tgt) return;
    const [x, y] = muzzle();
    const a = Math.atan2(tgt.head[1] - y, tgt.head[0] - x);
    bullets.push({ x, y, ox: x, oy: y, vx: Math.cos(a) * 2600, vy: Math.sin(a) * 2600, to: tgt, mine: true });
    fireAt = clock;
    recoil = 1;
    flash = 0.16;
    K.kick(0.16);
    play('slowshot');
    bits.burst('puff', x, y, 3, { v: 30, g: 0, life: 1800, s: 0.6, c: '#c9c2b4' });
    tgt = pickTarget();
  }
  function hitMan(m, b) {
    const [cx, cy] = m.head;
    const dir = Math.sign(b.vx) || 1;
    m.hit = { at: wt, dir };
    m.hx = m.x;
    m.rot = 0;
    // His hat goes first, spinning off the way the round was going (Adrian: hats on all of them).
    if (m.hatOn) {
      m.hatOn = false;
      launch('hat', [cx - dir * 2, cy - 11 * m.s], dir * (70 + m.k * 14), -240, dir * 7, { s: m.s, f: m.f, who: m.k });
    }
    bits.burst('spark', cx, cy, 10, { v: 260, g: 300, life: 700, s: 1.2, dir: Math.atan2(b.vy, b.vx), spread: 1.4 });
    bits.burst('paper', cx, cy, 4, { v: 120, g: 60, drag: 1.4, life: 4200, s: 0.9 });
    play('hitbig');
    stopAt = 80;
    zoomKick = 0.1;
    K.kick(0.26);
    if (men.every((o) => o.hit)) {
      downAt = clock;
      play('slowout');
    }
  }
  // A man who gets his gun all the way up fires: slow, wide by a head, past you; it takes a pane of the lantern.
  function manFires(m) {
    const [cx, cy] = m.hand;
    const [hx, hy] = herePos();
    const tx = hx + (m.x < hx ? 30 : -30);
    const ty = hy - 40;
    const a = Math.atan2(ty - cy, tx - cx);
    bullets.push({ x: cx + Math.cos(a) * 14, y: cy + Math.sin(a) * 14, vx: Math.cos(a) * 1800, vy: Math.sin(a) * 1800, to: null, mine: false });
    play('slowshot');
    m.fired = true;
  }
  function launch(k, at, vx, vy, va, more = {}) {
    props.push({ k, x: at[0], y: at[1], vx, vy, a: 0, va, ...more });
  }

  // ---------- Stepping the world ----------
  function stepWorld(dt) {
    const w = (dt * speed) / 1000;
    const before = wt;
    wt += dt * speed;
    bits.step(dt * speed);
    for (let i = 0; i < 3; i++) {
      lampV[i] += (-lampSwing[i] * 9 - lampV[i] * 0.4) * w;
      lampSwing[i] += lampV[i] * w;
    }
    for (const p of props) {
      p.vy += 520 * w;
      p.x += p.vx * w;
      p.y += p.vy * w;
      p.a += p.va * w;
      const floor = p.x > WR.table[0] && p.x < WR.table[1] && p.y < WR.top + 4 ? WR.top - 2 : -2;
      if (p.x > WR.glass - 10) {
        p.x = WR.glass - 10;
        p.vx = -Math.abs(p.vx) * 0.3;
      }
      if (p.y > floor && p.vy > 0) {
        p.y = floor;
        p.vy *= -0.2;
        p.vx *= 0.5;
        p.va *= 0.5;
      }
      // A hat comes to rest on its brim or on its crown, whichever it's nearer.
      if (p.k === 'hat' && p.y >= floor - 0.5 && Math.abs(p.vy) < 40) {
        p.va = 0;
        p.vx *= 0.85;
        p.a += (Math.round(p.a / Math.PI) * Math.PI + 0.08 - p.a) * Math.min(1, w * 12);
      }
      // The glass (Adrian, Nov 17: no looping spill): the whisky pours out of its mouth while it flies, real drops that fall and stop;
      // once it lies still it's done: on its side, a puddle that spreads once and stays.
      if (p.k === 'cup') {
        if (p.full === undefined) p.full = 0.8;
        if (!p.landed) {
          const was = p.full;
          p.full = Math.max(0.06, p.full - w * 0.7);
          if (was > 0.08) {
            const mx = p.x + Math.sin(p.a) * 4.5;
            const my = p.y - Math.cos(p.a) * 4.5;
            const onTable = mx > WR.table[0] && mx < WR.table[1] && my < WR.top;
            bits.add({ k: 'drop', x: mx, y: my, vx: p.vx * 0.5 + (Math.random() - 0.5) * 30, vy: p.vy * 0.4 - 10, g: 520, life: 2600, floor: onTable ? WR.top - 0.6 : -0.6, c: 'rgba(190,118,40,.9)', s: 1 });
          }
          if (p.y >= floor - 0.5 && Math.abs(p.vy) < 40) {
            p.landed = true;
            p.puddle = { x: p.x + (Math.sin(p.a) >= 0 ? 7 : -7), y: floor + 1.4, at: wt };
          }
        } else {
          p.va = 0;
          p.vx *= 0.8;
          p.a += (Math.round(p.a / (Math.PI / 2)) * (Math.PI / 2) - p.a) * Math.min(1, w * 10);
        }
      }
    }
    for (const m of men) {
      // He hears the glass: what's in his hands goes.
      if (before < m.jump && wt >= m.jump) {
        if (m.act === 'write') launch('ledger', m.hand, 40 * m.f, -150, 1.6);
        if (m.act === 'drink') launch('cup', m.hand, 30 * m.f, -110, -2.4);
        if (m.act === 'smoke') launch('cigar', m.hand, -14 * m.f, -70, 3);
        if (m.act === 'paper') launch('news', m.hand, 20 * m.f, -60, 0.8);
        if (m.act === 'count') bits.burst('paper', m.hand[0], m.hand[1], 7, { v: 140, g: 50, drag: 1.6, life: 5000, s: 0.6 });
      }
      if (m.hit) {
        // Shot (Adrian: let them fall): the head snaps back and he's knocked a step, then he goes over stiff, about his feet, hits the
        // boards, a small bounce, still. Turned about his feet, he ends lying on the floor, never over it. Timings mine.
        const s = (wt - m.hit.at) / 1000;
        const fallU = clamp01((s - 0.12) / 0.55);
        m.hx = m.x + m.hit.dir * (m.seat ? 10 : 24) * m.s * easeOut(clamp01(s / 0.6));
        const bounce = fallU >= 1 ? Math.sin(clamp01((s - 0.67) / 0.24) * Math.PI) * 0.12 : 0;
        m.rot = m.hit.dir * ((Math.PI / 2) * fallU * fallU - bounce);
        if (fallU >= 1 && !m.landed) {
          m.landed = true;
          play('bodyfall');
          bits.burst('puff', m.hx + m.hit.dir * 30 * m.s, -2, 5, { v: 60, g: 0, life: 1200, s: 1, c: '#8a7a64' });
          bits.burst('paper', m.hx, -10, 3, { v: 80, g: 40, drag: 1.5, life: 3000, s: 0.8 });
        }
        if (s > 1.1) m.settled = true;
        continue;
      }
      if (ph === 'clear' && drawU(m) >= 1 && !m.fired && wt > m.jump + STARTLE + REACH + m.drawT + 400) manFires(m);
    }
    // The Messenger at the cart: he drops the glass he's pouring and scrambles back to the window.
    if (before < 380 && wt >= 380) {
      bits.burst('shard', WR.cart - 10, -20, 6, { v: 80, g: 600, life: 1800, s: 0.5, floor: -1 });
      msg.mode = 'scoot';
    }
    if (msg.mode === 'scoot') {
      const u = clamp01((wt - 520) / 900);
      msg.x = mix(WR.cart + 4, MSG_X, easeIO(u));
      msg.u = (wt - 520) / 260;
      if (u >= 1) msg.mode = 'sit';
    }
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const steps = 6;
      for (let k = 0; k < steps; k++) {
        if (b.to && !b.to.hit) {
          // Steer onto the head (he's moving): unseen in slow motion, and every round you fire lands.
          const a = Math.atan2(b.to.head[1] - b.y, b.to.head[0] - b.x);
          const v = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(a) * v;
          b.vy = Math.sin(a) * v;
        }
        b.x += (b.vx * w) / steps;
        b.y += (b.vy * w) / steps;
        if (b.roam) {
          // Your shots in the room: they go past the Messenger (he flinches) into the walls, or out through the broken pane.
          if (msg.mode === 'sit' && Math.abs(b.x - msg.x) < 30) msg.flinch = 700;
          const out = glassBroke && b.y > PANES[WR.pane][0];
          if (b.x < WR.LX + 4 || (b.x > WR.glass - 12 && !out)) {
            bits.burst('spark', b.x, b.y, 8, { v: 180, g: 500, life: 500, s: 1 });
            bits.burst('chip', b.x, b.y, 5, { v: 120, g: 600, life: 900, floor: 0 });
            play('ricochet');
            bullets.splice(i, 1);
            break;
          }
          if (b.x > WR.R + 200) {
            bullets.splice(i, 1);
            break;
          }
          continue;
        }
        if (b.to && !b.to.hit && Math.hypot(b.x - b.to.head[0], b.y - b.to.head[1]) < 9) {
          hitMan(b.to, b);
          bullets.splice(i, 1);
          break;
        }
        if (b.to?.hit && !b.mine) b.to = null;
        // The window stops a round too: one whose man was already down used to fly on through the shut glass and crawl across the
        // night beside Seddy in the slow motion (Adrian, Dec 6: "the orange thing").
        if (b.y > -1 || b.y < WR.RIDGE || b.x < WR.LX || b.x > WR.glass - 12) {
          bits.burst('spark', b.x, Math.min(b.y, -1), 8, { v: 180, g: 500, life: 500, s: 1 });
          bits.burst('chip', b.x, Math.min(b.y, -1), 5, { v: 120, g: 600, life: 900, floor: 0 });
          if (b.y < WR.CEIL) {
            bits.burst('shard', b.x, WR.CEIL - 10, 10, { v: 120, g: 600, life: 1800, s: 0.8 });
            play('glass');
          } else play('ricochet');
          bullets.splice(i, 1);
          break;
        }
      }
    }
  }

  // ---------- Drawing them ----------
  // A man who has stopped moving is drawn once and kept (phones: five bodies less to paint and outline every frame).
  function drawMan(g, m) {
    if (!m.settled) return drawManNow(g, m);
    if (!m.still) {
      const k = PHONE ? 2.5 : 5;
      const box = [m.hx - 70, -64, 140, 82];
      const c = canvas(box[2] * k, box[3] * k);
      const cg = c.getContext('2d');
      cg.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
      drawManNow(cg, m);
      m.still = { c, box };
    }
    const { c, box } = m.still;
    g.drawImage(c, box[0], box[1], box[2], box[3]);
  }
  // A captain's pose and hands now, from the world clock: busy, startled, reaching to the waist, the gun coming up at you.
  function drawManNow(g, m) {
    // Dec 15 (Adrian: the captains looked weak): sat up tall in the high-backed chairs, so the table no longer comes to their chins.
    let P = m.seat ? { ...seatedPose(), hy: SEAT_HY } : { ...stand(Math.sin(clock / 600) * 0.3) };
    const since = wt - m.jump;
    if (m.k === 4 && since > 0) {
      // The Young One: half out of his chair as he draws.
      const up = ease(clamp01((since - STARTLE) / 900));
      P = { ...P, hy: mix(P.hy, -O.hipH + 2, up), lean: mix(P.lean, 0.32, up), feet: up > 0.4 ? [{ x: 7, y: 0, ang: 0, st: true }, { x: -4, y: 0, ang: 0, st: true }] : P.feet };
    } else if (m.seat && since > 0) P.lean -= 0.16 * ease(clamp01(since / STARTLE));
    P.face = since < 0 ? 'calm' : since < STARTLE + 200 ? 'surprised' : 'angry';
    P.tilt = since > 0 ? -0.28 * ease(clamp01(since / STARTLE)) : 0;
    let x = m.x;
    let y = 0;
    let rot = 0;
    if (m.hit) {
      x = m.hx;
      rot = m.rot;
      // Lying, his back is lifted so the big head rests on the boards (the floor's top is seen a little from above).
      y = -5.6 * m.s * Math.abs(Math.sin(rot));
      const s = (wt - m.hit.at) / 1000;
      const seat = m.seat ? { hy: P.hy, feet: P.feet } : {};
      P = { ...ST('hit', Math.min(5, Math.floor(s / 0.08))), ...seat };
      P.face = s < 0.3 ? 'hurt' : 'ko';
    }
    const sh = shoulderOf(P);
    let reach = null;
    let gun = null;
    let aimB = null;
    const tableY = WR.top / m.s + 1;
    if (!m.hit) {
      if (since < 0) {
        // Busy.
        const tt = clock / 1000;
        if (m.act === 'write') reach = [[8, tableY], [11 + Math.sin(tt * 9) * 1.4, tableY - 0.5 + Math.abs(Math.sin(tt * 4.5)) * 0.6]];
        else if (m.act === 'drink') reach = [[8, tableY], [5, -31 + Math.sin(tt * 1.3) * 0.5]];
        else if (m.act === 'smoke') reach = [[8, tableY], [5.5, -30]];
        else if (m.act === 'count') reach = [[9, tableY - 1], [12, tableY - 2 - Math.abs(Math.sin(tt * 7)) * 2]];
        else reach = [[11, -33], [13, -31]];
      } else {
        const st = clamp01(since / STARTLE);
        const rch = clamp01((since - STARTLE) / REACH);
        const u = drawU(m);
        const up = [sh[0] + 5, sh[1] - 7];
        const hip = [P.hx + 6, P.hy + 1];
        const brace = m.seat ? [9, tableY] : [8, P.hy - 8];
        const [hx, hy] = herePos();
        const dx = (hx - x) * m.f;
        const dy = hy - 56 - (y + sh[1] * m.s);
        const L = Math.hypot(dx, dy);
        const out = [sh[0] + (dx / L) * 15, sh[1] + (dy / L) * 15];
        let near;
        if (rch <= 0) near = [mix(m.hand0?.[0] ?? sh[0] + 6, up[0], ease(st)), mix(m.hand0?.[1] ?? sh[1], up[1], ease(st))];
        else if (u <= 0) near = [mix(up[0], hip[0], easeIO(rch)), mix(up[1], hip[1], easeIO(rch))];
        else near = [mix(hip[0], out[0], easeOut(u)), mix(hip[1], out[1], easeOut(u))];
        const far = rch <= 0 ? [mix(sh[0] + 4, sh[0] - 2, ease(st)), mix(tableY, sh[1] - 8, ease(st))] : [mix(sh[0] - 2, brace[0], ease(rch)), mix(sh[1] - 8, brace[1], ease(rch))];
        reach = [far, near];
        if (u > 0.08) {
          gun = PISTOL;
          aimB = Math.atan2(dy, dx) * easeOut(u);
        }
      }
      m.hand = [x + m.f * m.s * reach[1][0], y + m.s * reach[1][1]];
      if (since < 0) m.hand0 = reach[1];
      const hp = headOfP(P);
      m.head = [x + m.f * m.s * hp[0], y + m.s * hp[1]];
    } else m.head = [x, y - 30 * m.s];
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    g.scale(m.f * m.s, m.s);
    captainBody(g, m.k, { t: clock + m.k * 900, pose: P, aim: aimB, hat: m.hatOn }, reach, gun, gun !== null ? drawGun : null);
    g.restore();
    // What's still in his hands.
    if (!m.hit && since < 0) {
      const [hx, hy] = m.hand;
      if (m.act === 'drink') drawProp(g, { k: 'cup', x: hx, y: hy, a: -0.5 * m.f });
      if (m.act === 'smoke') heldCigar(g, hx, hy, m.f);
      if (m.act === 'write') line(g, INK, 1, [[hx, hy], [hx - 2 * m.f, hy - 6]]);
      if (m.act === 'paper') drawProp(g, { k: 'news', x: hx - 2 * m.f, y: hy - 6, a: 0, f: m.f });
      if (m.act === 'count') {
        g.fillStyle = '#5e7a4a';
        g.fillRect(hx - 4, hy - 2, 8, 3);
        g.fillStyle = '#e8dcc0';
        g.fillRect(hx - 1, hy - 2, 2, 3);
      }
    }
  }
  function msgPose() {
    const S = stand();
    const jit = msg.cold ? Math.sin(clock * 0.09) * 0.6 * msg.cold : 0;
    if (msg.mode === 'pour') return { P: { ...S, face: 'calm' }, reach: [[6, -20], [10, -26]] };
    if (msg.mode === 'scoot') {
      const scoot = Math.sin(msg.u * TAU);
      return { P: { ...S, hy: -7 + Math.max(0, scoot) * 1.2, lean: -0.6, feet: [{ x: 13 + scoot * 2, y: -1, ang: -0.3, st: false }, { x: 8 - scoot * 2, y: 0, ang: -0.2, st: true }], face: 'surprised' }, reach: [[-12, -2], [-9 + scoot * 1.5, -1]] };
    }
    if (msg.mode === 'fall') {
      const s = msg.fall.t / 1000;
      return { P: { ...(s < 0.3 ? ST('hit', Math.min(5, Math.floor(s / 0.06))) : ST('tumble', 0)), face: s < 0.3 ? 'hurt' : 'ko' }, reach: null };
    }
    // Sat on the floor with his back to the glass, knees up; scared hands up at you, or hugging himself in the cold, or pointing.
    const P = { ...S, hx: jit, hy: -6, lean: -0.32, feet: [{ x: 13, y: 0, ang: -0.2, st: true }, { x: 9, y: 0, ang: 0, st: true }], face: msg.face ?? 'worried' };
    let reach;
    if (msg.point) reach = [[6, -20 + jit], [mix(9, 19, msg.point), mix(-24, -29, msg.point)]];
    else if (msg.cold > 0.5) reach = [[2 + jit, -22], [5 - jit, -20]];
    else if (msg.scared > 0) reach = [[mix(-8, 5, msg.scared), mix(-2, -27, msg.scared)], [mix(-6, 9, msg.scared), mix(-1, -30, msg.scared)]];
    else reach = [[-8, -2], [-6, -1]];
    return { P, reach };
  }
  const MSG_S = MAN_S;
  function msgHead() {
    const { P } = msgPose();
    const hp = headOfP(P);
    return [msg.x - MSG_S * hp[0], msg.y + MSG_S * hp[1]];
  }
  function drawMessenger(g) {
    if (msg.mode === 'gone') return;
    const { P, reach } = msgPose();
    g.save();
    g.translate(msg.x, msg.y);
    if (msg.rot) {
      g.translate(0, -18);
      g.rotate(msg.rot);
      g.translate(0, 18);
    }
    g.scale(-MSG_S, MSG_S);
    captainBody(g, MESSENGER, { t: clock, pose: P, hat: msg.hat }, reach, null, null);
    g.restore();
    if (msg.mode === 'pour' || msg.mode === 'fall') return;
    const [hx, hy] = msgHead();
    // Sweat off his brow, or his breath in the cold.
    if (!msg.cold) {
      const k = (clock % 900) / 900;
      oval(g, `rgba(190,220,255,${(1 - k) * 0.9})`, hx + 4, hy - 4 + k * 14, 1, 1.6);
    }
  }
  function drawProp(g, p) {
    // The puddle is in the room's own coordinates: drawn inside the glass's translate it landed twice as far out, in the night past the
    // window beside Seddy (Adrian, Dec 6: "the orange circle thingy behind Seddy").
    if (p.k === 'cup' && p.puddle) puddle(g, p.puddle);
    g.save();
    g.translate(p.x, p.y);
    if (p.k === 'hat') {
      // Lifted by its crown's height as it turns over, so upside down it sits on its crown.
      g.translate(0, -7 * p.s * (1 - Math.cos(p.a)));
      g.rotate(p.a);
      g.scale(p.s * (p.f ?? 1), p.s);
      // His own hat (captains.js, Dec 15); the Messenger's is the plain fedora.
      if (p.who !== undefined && p.who < MESSENGER) capHat(g, p.who);
      else drawFedora(g);
      g.restore();
      return;
    }
    if (p.k === 'cigar') {
      // The Boss's cigar art (lastcall.js), still lit where it fell, its smoke going straight up.
      g.rotate(p.a);
      const t = cigar(g, [3.6, 0], clock, 0);
      g.restore();
      const c = Math.cos(p.a);
      const s = Math.sin(p.a);
      smoke(g, [p.x + t[0] * c - t[1] * s, p.y + t[0] * s + t[1] * c], 0.7);
      return;
    }
    if (p.k === 'cup') {
      // Lifted by its half height along the floor, so it lies on the boards whichever way it's turned.
      if (p.vx !== undefined) g.translate(0, -(4.6 * Math.abs(Math.cos(p.a)) + 3.4 * Math.abs(Math.sin(p.a))) + 2);
      g.rotate(p.a);
      tumbler(g, p.full ?? 0.7, p.a);
      g.restore();
      return;
    }
    g.rotate(p.a);
    if (p.k === 'ledger') {
      g.fillStyle = '#3a2a1a';
      g.fillRect(-8, -5, 16, 10);
      g.fillStyle = '#e8dcc0';
      g.fillRect(-7, -4, 14, 8);
    } else if (p.k === 'news') {
      ink(g, '#ddd6c4', () => g.rect(-9, -12, 18, 24), 0.7);
      g.fillStyle = '#2a2622';
      g.fillRect(-7, -10, 14, 3);
      for (let k = 0; k < 5; k++) g.fillRect(-7, -5 + k * 3.4, 6, 1);
      for (let k = 0; k < 5; k++) g.fillRect(1, -5 + k * 3.4, 6, 1);
    }
    g.restore();
  }
  // A heavy cut-crystal tumbler of whisky in its own units (upright: rim at -4.5, base at 4.6). full 0-1; tilt: its turn, so the
  // whisky's surface stays level in the world.
  function tumbler(g, full, tilt) {
    const body = () => {
      g.moveTo(-3.4, -4.5);
      g.lineTo(3.4, -4.5);
      g.lineTo(3, 4.6);
      g.lineTo(-3, 4.6);
      g.closePath();
    };
    g.save();
    g.beginPath();
    g.moveTo(-3.1, -4.3);
    g.lineTo(3.1, -4.3);
    g.lineTo(2.7, 3.2);
    g.lineTo(-2.7, 3.2);
    g.closePath();
    g.clip();
    if (full > 0.02) {
      g.save();
      g.rotate(-tilt);
      const lvl = mix(3.4, -3.6, full) * Math.abs(Math.cos(tilt)) + (Math.abs(Math.sin(tilt)) > 0.7 ? 1.8 : 0);
      g.fillStyle = '#7e4314';
      g.fillRect(-9, lvl, 18, 14);
      g.fillStyle = 'rgba(214,140,52,.85)';
      g.fillRect(-9, lvl, 18, 2.4);
      g.fillStyle = 'rgba(255,224,160,.85)';
      g.fillRect(-9, lvl, 18, 0.5);
      g.restore();
      // A cube of ice in it, while there's enough to float it.
      if (full > 0.4) {
        g.fillStyle = 'rgba(236,244,250,.45)';
        g.fillRect(-1.8, mix(3.4, -3.6, full) - 0.4, 2.6, 2.2);
      }
    }
    g.restore();
    // The glass: a faint body, a thick base, the cut facets low down, the rim, the light down its sides.
    ink(g, 'rgba(205,225,240,.14)', body, 0.6);
    g.fillStyle = 'rgba(222,236,248,.55)';
    g.fillRect(-2.9, 3.2, 5.8, 1.3);
    g.strokeStyle = 'rgba(230,240,250,.35)';
    g.lineWidth = 0.3;
    g.beginPath();
    for (let k = -2; k <= 2; k++) {
      g.moveTo(k * 1.2 - 0.6, 3.1);
      g.lineTo(k * 1.2, 1.2);
      g.lineTo(k * 1.2 + 0.6, 3.1);
    }
    g.stroke();
    line(g, 'rgba(255,255,255,.75)', 0.5, [[-3.4, -4.5], [3.4, -4.5]]);
    line(g, 'rgba(255,255,255,.7)', 0.55, [[-2.6, -3.7], [-2.3, 2.6]]);
    line(g, 'rgba(255,255,255,.25)', 0.35, [[2.5, -3.7], [2.2, 2.6]]);
  }
  // Spilt whisky: spreads from where the glass came to rest, once, then lies there catching the lamps.
  function puddle(g, pd) {
    const u = easeOut(clamp01((wt - pd.at) / 900));
    if (u <= 0) return;
    oval(g, 'rgba(120,64,18,.78)', pd.x, pd.y - 1, 10 * u, 1.5 * u);
    oval(g, 'rgba(160,92,30,.6)', pd.x - 2 * u, pd.y - 1.2, 6 * u, 0.8 * u);
    line(g, 'rgba(255,220,160,.55)', 0.4, [[pd.x - 5 * u, pd.y - 1.9], [pd.x + 3 * u, pd.y - 1.9]]);
    oval(g, 'rgba(120,64,18,.7)', pd.x + 12 * u, pd.y - 1, 1.6 * u, 0.6 * u);
  }
  // A ribbon of cigar smoke off a lit end: curls and breaks up as it climbs, then spreads to haze (lastcall.js's).
  function smoke(g, tip, k = 1) {
    for (let i = 0; i < 12; i++) {
      const u = (clock / 4200 + i / 12) % 1;
      const curl = Math.sin(u * 7 + clock / 650 + i * 0.4) * (0.6 + u * 7);
      glow(g, '196,190,182', tip[0] - u * 6 + curl, tip[1] - 1 - u * 54, 1.2 + u * 12, 0.3 * k * (1 - u) * Math.min(1, u * 10));
    }
  }
  // The cigar in a man's fist, pointing the way he faces.
  function heldCigar(g, hx, hy, f) {
    g.save();
    g.translate(hx, hy);
    g.scale(-f, 1);
    const t = cigar(g, [0, -0.5], clock, 0.5 + 0.5 * Math.sin(clock / 2300));
    g.restore();
    smoke(g, [hx - f * t[0], hy + t[1]]);
  }
  function ink(g, fill, draw, w) {
    g.beginPath();
    draw();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.stroke();
  }

  // ---------- You ----------
  // Upside down on the line, the gun along the aim.
  function youHanging(g) {
    const [x, y] = herePos();
    const f = Math.cos(aim) >= 0 ? -1 : 1;
    const bd = [-f * Math.cos(aim), -Math.sin(aim)];
    const sh = [1.8, -28.5];
    const L = 15 - recoil * 3;
    const P = { ...ST('invert', Math.floor(clock / 220) % 8), face: ph === 'clear' ? 'focus' : 'grit' };
    hero(g, x, y, { f, P, rot: Math.PI, pivot: PIV, reach: [[1.5, -9], [sh[0] + bd[0] * L, sh[1] + bd[1] * L]], aim: Math.atan2(bd[1], bd[0]), st: ST_GUN }, clock);
    rope(g, [x, FY]);
  }
  function rope(g, from) {
    line(g, INK, 2.4, [from, ROPE_TOP]);
    line(g, '#c8b88a', 1.2, [from, ROPE_TOP]);
  }
  // The cut rope's end, left hanging from the lantern and swaying.
  function ropeEnd(g) {
    const sw = Math.sin(clock / 1300) * 6;
    const end = [HX + sw, FY - 6];
    line(g, INK, 2.4, [ROPE_TOP, [HX + sw * 0.4, (FY + WR.RIDGE) / 2], end]);
    line(g, '#c8b88a', 1.2, [ROPE_TOP, [HX + sw * 0.4, (FY + WR.RIDGE) / 2], end]);
  }
  // The laser on the head the next round is for: thin, red, a dot where it lands (Adrian).
  function drawLaser(g) {
    if (!tgt || downAt >= 0) return;
    const [x, y] = muzzle();
    // Dec 12 (Adrian): straight out of the barrel as it swings; the dot only where it meets his head.
    const [hx, hy, hit] = laserRay([x, y], [Math.cos(aim), Math.sin(aim)], [[tgt.head[0], tgt.head[1], 8]]);
    const flick = 0.75 + Math.sin(clock / 40) * 0.08;
    g.strokeStyle = `rgba(255,50,40,${(0.18 * flick).toFixed(3)})`;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(hx, hy);
    g.stroke();
    g.strokeStyle = `rgba(255,90,70,${(0.85 * flick).toFixed(3)})`;
    g.lineWidth = 0.7;
    g.stroke();
    if (!hit) return;
    oval(g, '#ff4a3a', hx, hy, 1.8, 1.8);
    light(g, '255,70,50', hx, hy, 7, 0.7);
  }

  // ---------- The talk ----------
  // Lines (Adrian, Nov 17: pick B "loyal, then cracks"; the Messenger is Seddy): mine but "Way down." (his). The Sniper says three
  // short ones.
  const MSG = 'Seddy';
  const TALK = [
    { k: 'walk', line: [MSG, 'Y-you don’t know whose room this is.', 300] },
    { k: 'where', line: ['you', 'Where is he.', 250] },
    { k: 'lie', line: [MSG, 'G-gone. He’s gone. An hour ago.', 200] },
    { k: 'wait1', wait: 'J', words: 'Fire' },
    { k: 'window', line: [MSG, 'Okay! Okay! He’s d-down. Under the counting house.', 1500] },
    { k: 'count', line: [MSG, 'There’s a b-bar. Nobody knows about it.', 200] },
    { k: 'way', line: ['you', 'How do I get down there.', 200] },
    { k: 'lifts', line: [MSG, 'The lift’s l-locked. Only he opens it. There’s no other way!', 200] },
    { k: 'knows', line: [MSG, 'He’ll k-kill me for this. You know that, right?', 400] },
    { k: 'choice', wait: 'KL' },
    { k: 'fire', ms: 2600 },
    { k: 'spare', ms: 3200 },
  ];
  const beat = () => TALK[bi];
  const beatMs = (b) => b.ms ?? (b.line ? b.line[2] + readMs(b.line[1]) + 250 : 0);
  let walkFrom = 0;
  let walkMs = 0;
  function startTalk() {
    go('talk');
    bi = 0;
    bt = 0;
    walkFrom = me.x;
    walkMs = Math.max(700, (Math.abs(TALK_X - me.x) / WALK_V) * 1000);
    TALK[0].ms = walkMs + readMs(TALK[0].line[1]) + 500;
  }
  function endTalk() {
    talked = true;
    sub = null;
    me.x = you0.x;
    me.y = 0;
    me.f = you0.f;
    me.vx = 0;
    go('roam');
    roamAt = clock;
  }
  let you0 = { x: TALK_X, f: 1 };
  const aimAt = (wx, wy, yx) => Math.atan2(wy - (-30), wx - (yx + 2));
  // The warning shot's mark (Adrian): the crown of his hat. The round goes on through the pane behind him.
  const hatPt = () => {
    const [hx, hy] = msgHead();
    return [hx + 1, hy - 13 * MSG_S];
  };
  function knockHat() {
    if (!msg.hat) return;
    msg.hat = false;
    const [x, y] = hatPt();
    launch('hat', [x, y], 40, -260, 5, { s: MSG_S, f: -1 });
    bits.burst('puff', x, y, 3, { v: 40, g: 0, life: 900, s: 0.5, c: '#2a2a30' });
  }
  // Where he and the Messenger are in a beat, and where the camera wants to be. Returns { you, cam }.
  // Dec 8 (Adrian: the camera moved too much while they talk): one fixed two-shot from the end of the walk to the choice, no drift,
  // no handheld; only the walk in and the spared walk away move it.
  const TWO = { x: (TALK_X + MSG_X) / 2, y: -50, z: 2.6, tau: 900 };
  function talkScene(b, t) {
    const S = stand(Math.sin(clock / 700));
    const you = { x: TALK_X, y: 0, f: 1, P: { ...S, face: 'focus' }, aim: 0.55, gun: true };
    const [mhx, mhy] = msgHead();
    let c = TWO;
    msg.face = 'worried';
    msg.scared = msg.cold > 0.5 ? 0 : 1;
    msg.point = 0;
    if (b.k === 'walk') {
      const w = clamp01(t / walkMs);
      you.x = mix(walkFrom, TALK_X, easeIO(w));
      you.f = TALK_X >= walkFrom ? 1 : -1;
      you.walkD = Math.abs(you.x - walkFrom);
      you.P = w < 1 ? undefined : you.P;
      if (w >= 1) you.f = 1;
      you.aim = 0.5;
      msg.scared = ease(clamp01(t / 500));
      c = { x: mix(you.x, MSG_X, 0.5), y: mix(-54, TWO.y, ease(clamp01(t / walkMs))), z: mix(1.7, TWO.z, ease(clamp01(t / (walkMs + 600)))), tau: 600 };
    } else if (b.k === 'where') {
      you.aim = aimAt(mhx, mhy, TALK_X);
    } else if (b.k === 'lie') {
      you.aim = aimAt(mhx, mhy, TALK_X);
      msg.face = 'surprised';
    } else if (b.k === 'look') {
      // He looks out of the window past him: the car still in the snow below (POV through the closed glass), then back.
      you.aim = aimAt(mhx, mhy, TALK_X);
      you.look = t < 3200 ? 0.6 * ease(clamp01(t / 500)) : 0;
      you.tilt = t < 3200 ? 0.12 : 0;
    } else if (b.k === 'still') {
      you.aim = aimAt(mhx, mhy, TALK_X);
    } else if (b.k === 'wait1') {
      // The gun comes up off his face onto the crown of his hat (Adrian, Nov 17: a clear move up), and holds there for J.
      const [hx, hy] = hatPt();
      you.aim = mix(aimAt(mhx, mhy, TALK_X), aimAt(hx, hy - 3, TALK_X), easeIO(clamp01((t - 200) / 900)));
    } else if (b.k === 'window') {
      you.aim = aimAt(...hatPt(), TALK_X) + (t < 300 ? 0 : mix(0, -0.05, clamp01((t - 300) / 200)));
      msg.face = t < 1200 ? 'surprised' : 'worried';
      msg.scared = 0;
    } else if (b.k === 'count') {
      you.aim = aimAt(mhx, mhy, TALK_X);
    } else if (b.k === 'way') {
      you.aim = aimAt(mhx, mhy, TALK_X);
      you.P = { ...S, face: 'angry' };
    } else if (b.k === 'lifts') {
      you.aim = aimAt(mhx, mhy, TALK_X);
      msg.point = ease(clamp01((t - 300) / 500)) * (1 - ease(clamp01((t - 3000) / 500)));
    } else if (b.k === 'knows') {
      you.aim = aimAt(mhx, mhy, TALK_X);
    } else if (b.k === 'choice') {
      you.aim = aimAt(mhx, mhy, TALK_X);
      you.P = { ...S, face: 'angry' };
    } else if (b.k === 'fire') {
      // Adrian, Nov 28: one shot and he falls out; you stay put and the camera holds where the choice left it, no following him down.
      if (msg.mode === 'sit') fireAim = aimAt(mhx, mhy, TALK_X);
      you.aim = fireAim - (t > 260 && t < 600 ? 0.08 : 0);
      c = { ...camS, tau: 600 };
    } else if (b.k === 'spare') {
      // The gun comes down; he turns and walks off. The Messenger stays where he is, shivering.
      const down = ease(clamp01(t / 900));
      you.aim = mix(aimAt(mhx, mhy, TALK_X), 1.25, down);
      if (t > 1500) {
        const w = clamp01((t - 1500) / 1400);
        you.f = -1;
        you.x = mix(TALK_X, TALK_X - 70, easeIO(w));
        you.walkD = TALK_X - you.x;
        you.P = w > 0 && w < 1 ? undefined : you.P;
      }
      const out = ease(clamp01((t - 900) / 3000));
      c = { x: mix(TWO.x, 1150, out), y: mix(TWO.y, -70, out), z: mix(TWO.z, 1.9, out), tau: 900 };
    }
    return { you, cam: c };
  }
  // POV down through the window: the forecourt far below, his long black car still in the snow, no tracks; the glass's reflection over
  // it while the window's whole. Live, cheap.
  function drawDrive(g, t, a) {
    K.frameSpace(g);
    g.globalAlpha = a;
    g.fillStyle = '#0a0f1e';
    g.fillRect(-200, -200, DW + 400, DH + 400);
    const drift = Math.max(0, t) / 2000;
    g.save();
    g.translate(DW / 2, DH / 2 + drift * 30);
    g.scale(1 + drift * 0.08, 1 + drift * 0.08);
    g.fillStyle = '#16120e';
    g.beginPath();
    g.moveTo(-420, -300);
    g.lineTo(-160, 120);
    g.lineTo(160, 120);
    g.lineTo(420, -300);
    g.closePath();
    g.fill();
    for (let r2 = 0; r2 < 7; r2++) {
      const y = -260 + r2 * 54;
      const k = 1 - r2 / 8;
      for (let c = -3; c <= 3; c++) {
        g.fillStyle = (r2 + c) % 3 ? 'rgba(255,200,130,.08)' : 'rgba(255,200,130,.35)';
        g.fillRect(c * 60 * k - 8 * k, y, 16 * k, 20 * k);
      }
    }
    g.fillStyle = '#c9d2e2';
    g.fillRect(-500, 120, 1000, 300);
    for (const lx of [-120, 120]) {
      glow(g, '255,214,150', lx, 128, 70, 0.55, 30);
      g.fillStyle = '#1a1612';
      g.fillRect(lx - 1, 100, 2, 28);
    }
    g.fillStyle = 'rgba(80,90,110,.35)';
    g.beginPath();
    g.ellipse(10, 186, 74, 12, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#08080a';
    g.beginPath();
    g.roundRect(-62, 160, 132, 36, 12);
    g.fill();
    g.fillStyle = '#e8eef8';
    g.beginPath();
    g.roundRect(-30, 166, 50, 24, 6);
    g.fill();
    g.beginPath();
    g.roundRect(30, 168, 34, 20, 6);
    g.fill();
    g.fillStyle = 'rgba(40,50,70,.9)';
    g.fillRect(-38, 166, 6, 24);
    g.fillRect(22, 166, 6, 24);
    g.fillStyle = '#c9a24a';
    g.fillRect(64, 172, 3, 12);
    g.restore();
    for (let i = 0; i < 60; i++) {
      const u = ((Math.max(0, t) * 0.0006 + i * 0.13) % 1);
      oval(g, `rgba(240,244,250,${0.7 * (1 - u)})`, (i * 97) % DW, ((i * 53) % DH) + u * 140, 1.6, 1.6);
    }
    // The glass he's looking through: the room's lamps in it, a steel bar, a cold sheen.
    g.fillStyle = 'rgba(160,190,230,.06)';
    g.fillRect(0, 0, DW, DH);
    glow(g, '255,200,130', DW * 0.22, DH * 0.3, 90, 0.18);
    g.fillStyle = 'rgba(220,235,255,.07)';
    g.beginPath();
    g.moveTo(DW * 0.6, 0);
    g.lineTo(DW * 0.68, 0);
    g.lineTo(DW * 0.48, DH);
    g.lineTo(DW * 0.4, DH);
    g.fill();
    g.fillStyle = 'rgba(10,12,8,.85)';
    g.fillRect(DW * 0.12, 0, 10, DH);
    g.fillRect(0, DH * 0.78, DW, 9);
    g.globalAlpha = 1;
  }
  // The window shot: the low pane goes, the night comes in.
  function breakWindow() {
    glassBroke = 1;
    cracks = 0;
    play('glass');
    play('crash');
    play('gale');
    K.kick(0.4);
    flash = 0.3;
    const x = WR.glass;
    bits.burst('shard', x, -52, 46, { v: 300, g: 700, life: 2600, s: 1.1, dir: 0, spread: 1.4, h: 70 });
    bits.burst('shard', x - 6, -52, 14, { v: 140, g: 800, life: 2200, s: 0.8, dir: Math.PI, spread: 1.2, h: 60, floor: -1 });
    bits.burst('paper', WR.table[1] - 120, WR.top - 6, 10, { v: 220, g: -20, drag: 1.1, life: 5000, s: 0.9, dir: Math.PI + 0.3, spread: 0.8 });
    for (let i = 0; i < 3; i++) lampV[i] -= 2.2;
  }

  // ---------- The room ----------
  // The game's own moves (film.js gameYou, Adrian Nov 17): the floor and the table top.
  const game = gameYou([[WR.LX, WR.glass, 0], [WR.table[0], WR.table[1], WR.top]]);
  function roamStep(dt, keys, pressed) {
    const x0 = me.x;
    const did = game.step(me, dt, keys, pressed, WR.LX + 26, msg.mode === 'gone' ? WR.glass - 26 : MSG_X - 30);
    if (did & DID.DASH) {
      play('dash');
      bits.burst('puff', me.x, me.y - 4, 5, { v: 50, g: 0, life: 700, s: 0.8, c: '#8a7a64' });
    }
    if (did & DID.JUMP) play('hop');
    if (did & DID.JUMP2) play('hop2');
    if (did & DID.LAND) play('woodstep');
    if (me.ground) me.walkD += Math.abs(me.x - x0);
    // No footsteps through a dash: it's one move with its own sound (Adrian, Dec 6: it sounded like five steps).
    if (me.ground && !(me.dash > 0) && Math.floor((me.walkD - Math.abs(me.x - x0)) / 34) !== Math.floor(me.walkD / 34)) play('woodstep');
  }
  // J with nothing to use: the pistol, level, along the way he faces.
  function roamShoot() {
    if (clock - me.shotAt < 220) return;
    me.shotAt = clock;
    game.shot();
    // From the stamped pistol's barrel, held at the shoulder (sniper.js `AIM_HOLD`, Dec 14): 35 out, 29 up.
    bullets.push({ x: me.x + me.f * 35, y: me.y - 29, ox: me.x + me.f * 35, oy: me.y - 29, vx: me.f * 2600, vy: 0, to: null, mine: true, roam: true });
    play('shot');
    K.kick(0.06);
  }
  const nearMsg = () => !talked && Math.abs(me.x - (MSG_X - 60)) < 70 && me.ground;
  const nearLift = () => talked && !liftTried && Math.abs(me.x - (LIFT_PLATE[0] + 16)) < NEAR && me.ground;
  const nearVent = () => liftTried && Math.abs(me.x - VENT_X - 20) < NEAR && me.ground;
  function drawMe(g, o) {
    hero(g, o.x, o.y, { f: o.f, P: o.P, walkD: o.walkD, run: o.run, aim: o.gun === false ? undefined : o.aim, reach: o.reach, tilt: o.tilt, look: o.look, st: o.gun === false ? ST_BARE : ST_GUN }, clock);
  }
  // In the room you're drawn as in a fight (game.draw); this is only where you are.
  const roamYou = () => ({ x: me.x, y: me.y, f: me.f, aim: 0 });
  // A marker over what you can use: a gold chevron bobbing, and the J key when you're close.
  function marker(g, x, y, close, a = 1) {
    const b = yellowArrow(g, x, y, clock, a);
    if (close) keycap(g, x, y - 24 + b, 'J', 0.55, a);
  }


  // ---------- The vent: opened ----------
  // Dec 7 (Adrian: Area 18's way in, here too; ventclimb.js): a step beside it, the grille ripped off and flung onto the floor, a look in,
  // hands on the sill, a hop, a crawl into the black, the camera pushing in after him. vent.js goes on from the room below.
  const WV = { x: VENT_X, y: VENT_Y, lip: WR.ventY[1], floor: 0, land: -4 };
  let vat = null;
  function ventScene(t) {
    vat ??= planClimb(you0.x, WV, 1e5);
    const you = { ...climbPose(t, vat, WV), gun: false };
    let c = { x: VENT_X + 16, y: -36, z: 2.6, tau: 300 };
    const u = t - vat.go;
    if (u > 0) {
      if (u > VT.RIP) once('rip', () => {
        play('grab');
        play('clank');
        K.kick(0.18);
        bits.burst('puff', VENT_X, VENT_Y, 6, { v: 50, g: -10, life: 1600, s: 0.8, c: '#6a645a' });
        bits.burst('chip', VENT_X, VENT_Y, 6, { v: 80, g: 500, life: 900, floor: -1, c: '#3a3530' });
      });
      if (u > VT.FLY + 260) once('grilledown', () => play('clank'));
      if (u > VT.GRAB[1]) once('lip', () => play('grab'));
      if (u > VT.HOP[1]) once('in', () => play('clank'));
      c = u < VT.IN[0] ? { x: VENT_X + 10, y: -26, z: 3.2, tau: 260 } : { x: VENT_X, y: VENT_Y, z: mix(3.2, 10, easeIn(span(u, VT.IN[0], VT.DONE))), tau: 160 };
      black = span(u, VT.BLACK[0], VT.BLACK[1]);
      if (u > VT.DONE) finish();
    }
    return { you, cam: c };
  }
  // The grille: on the wall, then where the climb has flung it.
  function drawGrille(g) {
    const q = ph === 'vent' && vat ? grilleAt(pt, vat, WV) : null;
    if (!q) return drawVentGrille(g, 0, grille.screws, ph === 'vent' && vat ? grilleTug(pt, vat) : 0);
    g.save();
    g.translate(q.x, q.y);
    g.rotate(q.rot);
    g.scale(1, q.flat);
    g.translate(-VENT_X, -VENT_Y);
    drawVentGrille(g, 0, grille.screws);
    g.restore();
  }

  // ---------- Paint ----------
  function drawRoom(g) {
    if (!room) {
      room = bakeWarRoom(K.px);
      // The vent's and the winery's rooms too (Dec 13), while the Loading mark holds: they used to build at each hand-over.
      for (const bake of [bakeCellar, bakeStair, bakeStairFront, bakeTally]) bake(K.px);
    }
    g.drawImage(room.c, room.box[0], room.box[1], room.box[2], room.box[3]);
    // Moonlight down through the lantern's hole: a long soft shaft.
    g.save();
    g.globalAlpha = 0.5;
    glow(g, '190,206,240', HX + 10, -170, 70, 0.35, 220);
    g.restore();
    // Already blown by the climb's blast: full size from the first frame. The rope's knot, two turns round the ridge beam.
    drawRoofHole(g, HX, 1e4);
    for (const dx of [-2.2, 1.6]) {
      line(g, INK, 2.6, [[HX + dx - 1.5, WR.RIDGE - 5], [HX + dx + 1.5, WR.RIDGE + 1.5]]);
      line(g, '#c8b88a', 1.3, [[HX + dx - 1.5, WR.RIDGE - 5], [HX + dx + 1.5, WR.RIDGE + 1.5]]);
    }
    // The lift's doors stand on the wall: cut at the floor's back edge (2.5D, Nov 22), the floor's top runs in front of their feet.
    g.save();
    g.beginPath();
    g.rect(WR.LX - 200, -1000, 800, 1000 + WR.back);
    g.clip();
    drawLiftLive(g, clock, buzz, talked && !liftTried ? 1 : 0);
    g.restore();
    for (const m of men) if (m.seat) drawMan(g, m);
    drawTable(g, K.px, cam.x);
    for (const p of props) drawProp(g, p);
    for (const m of men) if (!m.seat) {
      footShadow(g, m.hx ?? m.x, 0, m.hit ? 30 : 16);
      drawMan(g, m);
    }
    if (msg.mode === 'pour' || msg.mode === 'scoot' || msg.mode === 'sit') footShadow(g, msg.x - 4, 0, 22);
    drawMessenger(g);
    drawGrille(g);
  }
  // The room's light over everything in it (Adrian, Nov 17: cinematic, not flat): the light map multiplied over the room, the men and
  // you, so the dark falls between the lamps; then the lamps themselves, untouched, their beams and the dust in them.
  function relight(g) {
    const L = bakeWarLight();
    g.globalCompositeOperation = 'multiply';
    g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
    g.globalCompositeOperation = 'source-over';
    WR.lamps.forEach((x, i) => {
      drawLampBeam(g, x, lampSwing[i], 1, clock);
      drawLamp(g, x, lampSwing[i], 1);
    });
  }
  // One soft flake, baked once: a bright core fading out, so near flakes read soft and far ones as specks.
  let flake = null;
  const hash = (i, s) => {
    const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function dot(g, x, y, r, a) {
    if (a <= 0.01) return;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(flake, x - r, y - r, r * 2, r * 2);
  }
  function snow(g, k = 1) {
    if (!flake) {
      flake = canvas(16, 16);
      const f = flake.getContext('2d');
      const rg = f.createRadialGradient(8, 8, 0, 8, 8, 8);
      rg.addColorStop(0, 'rgba(250,252,255,1)');
      rg.addColorStop(0.35, 'rgba(236,242,252,.75)');
      rg.addColorStop(1, 'rgba(220,232,250,0)');
      f.fillStyle = rg;
      f.fillRect(0, 0, 16, 16);
    }
    const t = clock * (speed < 0.6 ? SLOW : 1);
    const H = -WR.RIDGE;
    // Flakes coming down through the lantern's hole: three depths (far specks, mid, big soft near ones), each on its own slow fall,
    // swaying and fluttering, spreading out into a cone in the moonlight under the hole, settling on the boards.
    for (let i = 0; i < 44 * k; i++) {
      const d = hash(i, 1);
      const r = 0.8 + d * d * 2.6;
      const v = 0.012 + d * 0.022 + hash(i, 2) * 0.008;
      const u = ((t * v) / H + hash(i, 3)) % 1;
      const y = WR.RIDGE + u * H;
      const sway = Math.sin(t * (0.0011 + hash(i, 4) * 0.0012) + i) * (4 + d * 9) + Math.sin(t * 0.0037 + i * 2.3) * 1.5;
      // Once the pane is gone, the draught pulls the fall toward the far end as it nears the floor.
      const draught = glassBroke ? -u * u * 70 * (0.6 + d * 0.6) : 0;
      const x = HX + (hash(i, 5) - 0.5) * 70 * (1 + u * 1.4) + sway + draught;
      const lit = clamp01(1 - Math.abs(x - HX) / 140);
      const a = (0.28 + d * 0.55) * clamp01(u * 8) * clamp01((1 - u) * 14) * (0.55 + lit * 0.45) * (0.85 + Math.sin(t * 0.009 + i * 5) * 0.15);
      dot(g, x, Math.min(-1, y), r, a);
    }
    g.globalAlpha = 1;
    // Only once the pane is gone (Adrian): the night blows in through the low pane in gusts, the flakes slow as they come in, eddy,
    // sink and settle on the floor, melting where they land.
    if (glassBroke) {
      const [p0, p1] = PANES[WR.pane];
      for (let i = 0; i < 64 * k; i++) {
        const d = hash(i, 11);
        const r = 0.7 + d * d * 2.4;
        const L = 2600 + hash(i, 12) * 2200;
        const age = (t + hash(i, 13) * L) % L;
        const reach = 160 + hash(i, 14) * 380 * (0.7 + d * 0.5);
        const tau = 500 + hash(i, 15) * 600;
        const ins = 1 - Math.exp(-age / tau);
        const y0 = p0 + 6 + hash(i, 16) * (p1 - p0 - 10);
        const vy = 0.018 + hash(i, 17) * 0.03 + d * 0.01;
        const eddy = Math.sin(age * (0.003 + hash(i, 18) * 0.003) + i) * (6 + d * 10) * ins;
        const x = WR.glass + 8 - reach * ins + Math.cos(age * 0.002 + i * 1.7) * 5 * ins;
        let y = y0 + vy * age + eddy;
        let a = (0.35 + d * 0.6) * clamp01(age / 120) * clamp01((L - age) / 300);
        if (y > -1) {
          // Down: it stays where it landed and melts away.
          const landed = age - (-1 - y0) / vy;
          y = -1 - r * 0.3;
          a *= clamp01(1 - landed / 500);
        }
        dot(g, x, y, r, a);
      }
      g.globalAlpha = 1;
      // Frost on the floor by the window.
      g.fillStyle = 'rgba(220,232,248,.18)';
      g.fillRect(WR.glass - 120, -1.5, 120, 1.5);
    }
  }
  function drawBullets(g) {
    for (const b of bullets) {
      const a = Math.atan2(b.vy, b.vx);
      // The tail never reaches back past the muzzle it left (it used to start behind the gun, through his body).
      const run = b.ox === undefined ? 78 : Math.min(78, Math.hypot(b.x - b.ox, b.y - b.oy));
      g.strokeStyle = b.mine ? 'rgba(255,240,200,.35)' : 'rgba(255,200,140,.35)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(b.x - Math.cos(a) * run, b.y - Math.sin(a) * run);
      g.lineTo(b.x, b.y);
      g.stroke();
      for (let k = 1; k < 4 && k * 18 < run; k++) {
        g.strokeStyle = `rgba(230,230,235,${0.18 / k})`;
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(b.x - Math.cos(a) * k * 18, b.y - Math.sin(a) * k * 18, 2 + k * 2.2, 5 + k * 3, a, 0, TAU);
        g.stroke();
      }
      g.fillStyle = '#fff6dc';
      g.beginPath();
      g.ellipse(b.x, b.y, 3.4, 1.6, a, 0, TAU);
      g.fill();
      light(g, '255,220,160', b.x, b.y, 10, 0.6);
    }
  }

  // ---------- The frame ----------
  function frame(g, view, q, keys, now) {
    const dt = last === null ? 16 : Math.min(60 * ffRate(), now - last);
    last = now;
    const pressed = keys & ~held;
    held = keys;
    K.setup(g, view, q);
    if (!started) {
      if (!audioReady() && !pressed) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#000';
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        return 'play';
      }
      started = true;
      setSong('none');
      // The room's Low Ride at full; the vent takes it down (docs/mix.md).
      setSongLevel(1);
      // No crash here: the climb's blast already took the glass (Adrian, Dec 6). A few last shards still dropping off the rim.
      bits.burst('shard', HX, WR.RIDGE + 40, 6, { v: 40, g: 900, life: 2600, s: 0.6, w: 60, dir: Math.PI / 2, spread: 0.6, floor: WR.top - 2 });
    }
    clock += dt;
    if (stopAt > 0) stopAt -= dt;
    else stepWorld(dt);
    if (!devHold) pt += dt;
    flash = Math.max(0, flash - dt / 500);
    buzz = Math.max(0, buzz - dt);
    zoomKick *= Math.pow(0.9, dt / 16);
    recoil *= Math.pow(0.85, dt / 16);
    K.decay(dt);

    let want = { x: 700, y: -120, z: 1 };
    let you = null;
    let pov = 0;
    let barsWant = 1;
    let near = null;

    if (ph === 'entry') {
      // The drop: he comes down head first and brakes; very slow motion as they reach for their guns. Whip pans across them.
      const drop = easeOut(clamp01((pt - 250) / 850));
      you = { hang: true, fy: mix(WR.RIDGE - 40, FY, drop) };
      speed = pt < 900 ? 1 : mix(1, SLOW, ease(clamp01((pt - 900) / 500)));
      if (pt > 950) once('slow', () => play('slowin'));
      const SH = [
        [0, { x: 690, y: mix(-240, -190, clamp01(pt / 1000)), z: 0.95, roll: 0.03, tau: 60 }],
        [1000, { x: HX, y: FY + 34, z: 2.5, roll: -0.03, tau: 90 }],
        [1650, { x: CHAIRS[3], y: -40, z: 2.8, tau: 75 }],
        [2100, { x: CHAIRS[2] - 6, y: -48, z: 3.0, roll: 0.02, tau: 75 }],
        [2500, { x: 1032, y: -52, z: 2.4, tau: 75 }],
        [2900, { x: CHAIRS[0] + 10, y: -44, z: 2.8, roll: -0.02, tau: 75 }],
        [3300, { x: 700, y: -120, z: 1, tau: 420 }],
      ];
      for (const [at, c] of SH) if (pt >= at) want = c;
      if (pt > 1000) once('cut1', () => play('heartbeat'));
      for (const [i, at] of [[1, 1650], [2, 2100], [3, 2500], [4, 2900]]) if (pt > at) once(`whip${i}`, () => play('swoosh'));
      if (pt >= 3900) {
        go('clear');
        tgt = pickTarget();
        if (tgt) aim = angleTo(tgt);
      }
    } else if (ph === 'clear') {
      speed = SLOW;
      you = { hang: true };
      tgt = pickTarget();
      if (tgt) {
        const a = angleTo(tgt);
        aim += Math.atan2(Math.sin(a - aim), Math.cos(a - aim)) * Math.min(1, dt / 45);
      }
      if (pressed & KEY.SHOOT && clock - fireAt > 120 && downAt < 0) fire();
      if (Math.floor(clock / 2200) !== Math.floor((clock - dt) / 2200)) play('heartbeat');
      want = { x: 700 + Math.cos(aim) * 40, y: -118, z: 1 + Math.min(0.08, pt / 60000) + zoomKick, tau: 300 };
      if (downAt >= 0 && clock - downAt > 900) go('cut');
    } else if (ph === 'cut') {
      speed = mix(SLOW, 1, ease(clamp01(pt / 600)));
      you = { cut: true };
      // Dec 6 (Adrian: it looked already cut): the curl, the grip, the saw in on the cut (CUT), the part, the fall.
      if (pt < 420) want = { x: HX, y: -150, z: 2.3, roll: -0.02, tau: 300 };
      // The insert: in close on the knife and the rope while he saws, so you see it go.
      else if (pt < CUT.PART) {
        const c = cutPt();
        want = { x: c[0] + 2, y: c[1] + 10, z: 5, roll: -0.01, tau: 420 };
      }
      else if (pt < CUT.PART + 950) want = { x: HX - 6, y: -96, z: 1.8, tau: 220 };
      else want = { x: HX - 10, y: -66, z: mix(1.7, 1.55, span(pt, CUT.PART + 950, CUT.PART + 1950)), tau: 400 };
      if (pt > 200) once('knife', () => play('knife'));
      for (let i = 0; i < CUT.STROKES; i++) {
        if (pt > CUT.SAW + i * CUT.STROKE + 40) once(`saw${i}`, () => {
          play('tear');
          const c = cutPt();
          bits.burst('chip', c[0], c[1], 3, { v: 40, g: 260, life: 1600, s: 0.35, c: '#c8b88a', floor: WR.top - 1, spread: 2 });
        });
      }
      if (pt > CUT.PART - 120) once('strands', () => play('cloth'));
      if (pt > CUT.PART) once('cutrope', () => {
        play('snap');
        play('whip');
        K.kick(0.12);
        const c = cutPt();
        bits.burst('chip', c[0], c[1], 6, { v: 90, g: 300, life: 1800, s: 0.35, c: '#c8b88a', floor: WR.top - 1 });
      });
      if (pt > CUT.PART + 910) once('land', () => {
        play('heavyland');
        K.kick(0.45);
        bits.burst('paper', HX - 16, WR.top - 4, 10, { v: 220, g: 140, drag: 1.2, life: 3500, s: 1 });
        bits.burst('puff', HX - 16, WR.top - 2, 6, { v: 80, g: 0, life: 1400, s: 1.2, c: '#8a7a64' });
      });
      if (pt >= CUT.PART + 1950) {
        go('card');
        play('sting');
      }
    } else if (ph === 'card') {
      speed = 1;
      you = { stood: true };
      want = { x: mix(700, 760, pt / 3600), y: mix(-150, -140, pt / 3600), z: mix(0.9, 0.84, pt / 3600), tau: 600 };
      if (pt >= 3600) {
        go('roam');
        roamAt = clock;
        glanceAt = clock;
      }
    } else if (ph === 'roam') {
      speed = 1;
      // Bars stay on while you roam (Adrian, Nov 17: an interior, less wall), the camera lowered so the floor clears the bottom bar.
      roamStep(dt, keys, pressed);
      you = { at: roamYou() };
      const cx = Math.max(WR.LX + 300, Math.min(WR.glass + 10, me.x + me.f * 50));
      want = { x: cx, y: -110, z: 1.45, tau: 420 };
      // Off the table, a short look over to Seddy and back, so you know who to go to (Adrian, Nov 28).
      if (!talked && clock - glanceAt < 2200) want = { x: MSG_X - 40, y: -84, z: 1.8, tau: 500 };
      // Dec 6 (Adrian): Low Ride once the look to Seddy is back on you, on to the vent and down the hotel.
      else setSong('ridelow', 0, 2.5);
      if (nearMsg()) near = 'msg';
      else if (nearLift()) near = 'lift';
      else if (nearVent()) near = 'vent';
      if (pressed & KEY.SHOOT && near) {
        you0 = { x: me.x, f: me.f };
        if (near === 'msg') startTalk();
        else if (near === 'lift') {
          // Adrian, Nov 28: no film at the lift, one buzz and it says no.
          play('press');
          play('buzz');
          buzz = 700;
          liftTried = true;
          sub = { who: 'you', text: 'Locked.', at: clock };
          play('marker');
        } else {
          vat = null;
          go('vent');
        }
      } else if (pressed & KEY.SHOOT) roamShoot();
    } else if (ph === 'talk') {
      speed = 1;
      const b = beat();
      if (!b) return 'play';
      bt += dt;
      barsWant = 1;
      const sc = talkScene(b, bt);
      you = { at: sc.you };
      you0 = { x: sc.you.x, f: sc.you.f };
      want = sc.cam;
      if (b.k === 'look') pov = clamp01((bt - 900) / 350) * (1 - clamp01((bt - 2900) / 350));
      if (b.line && bt >= b.line[2]) once(`line${bi}`, () => (sub = { who: b.line[0], text: b.line[1], at: clock }));
      if (b.k === 'window' && bt > 120) once('wshot', () => {
        play('shot');
        knockHat();
        breakWindow();
      });
      if (b.k === 'fire' && bt > 260) once('fire', () => {
        play('shot');
        flash = 0.4;
        K.kick(0.3);
        msg.mode = 'fall';
        msg.fall = { t: 0, x0: msg.x, y0: msg.y };
      });
      if (b.k === 'fire' && bt > 1200) once('fireafter', () => play('wind'));
      if (b.k === 'spare' && bt > 1000) once('holster', () => play('holster'));
      if (b.k === 'choice' && Math.floor(bt / 2600) !== Math.floor((bt - dt) / 2600)) play('wind');
      // Waits: J moves on; the choice takes K (kill) or L (spare) (Adrian, Dec 8; was J fire, K let him go).
      if (b.wait === 'J' && pressed & KEY.SHOOT) {
        bi++;
        bt = 0;
      } else if (b.wait === 'KL' && pressed & (KEY.SKILL | KEY.SKILL2)) {
        spared = !(pressed & KEY.SKILL);
        bi = TALK.findIndex((x) => x.k === (spared ? 'spare' : 'fire'));
        bt = 0;
        sub = null;
      } else if (!b.wait && bt >= beatMs(b)) {
        if (b.k === 'fire' || b.k === 'spare') endTalk();
        else {
          bi++;
          bt = 0;
        }
      }
    } else if (ph === 'vent') {
      barsWant = 1;
      const sc = ventScene(pt);
      you = { at: sc.you };
      want = sc.cam;
      if (done) return 'play';
    }
    // The Messenger's fall, out through the pane and down the outside of the hotel.
    if (msg.mode === 'fall') {
      const f = msg.fall;
      f.t += dt;
      const s = f.t / 1000;
      msg.x = f.x0 + 150 * s;
      msg.y = f.y0 - 160 * s + 0.5 * 980 * s * s;
      msg.rot = s * 3.2;
      if (msg.y > 600) msg.mode = 'gone';
    }
    if (msg.cold < 1 && glassBroke) msg.cold = Math.min(1, msg.cold + dt / 1400);
    // In the room he shrinks back and puts his hands up as you come near (until the cold has him).
    msg.flinch = Math.max(0, msg.flinch - dt);
    if (ph === 'roam' && msg.mode === 'sit') {
      msg.scared = msg.flinch > 0 ? 1 : clamp01(1 - (MSG_X - 60 - me.x) / 240) * (msg.cold > 0.5 ? 0 : 1);
      msg.face = msg.flinch > 0 ? 'surprised' : 'worried';
    }
    if (msg.cold > 0 && msg.mode === 'sit' && Math.floor(clock / 1700) !== Math.floor((clock - dt) / 1700)) {
      const [hx, hy] = msgHead();
      bits.burst('puff', hx - 6, hy + 3, 2, { v: 14, g: -12, life: 1300, s: 0.35, c: '#e6ecf6', dir: Math.PI, spread: 0.6 });
    }
    if (glassBroke && ph === 'roam' && me.x > 700 && Math.floor(clock / 2600) !== Math.floor((clock - dt) / 2600)) play('wind');
    bars += (barsWant - bars) * Math.min(1, dt / 220);
    camS = smoothCam(camS, want, dt);
    cam = camS;

    // ---------- Paint ----------
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#000';
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    K.camera(g, cam, clock, ph === 'clear' ? 0.8 : ph === 'roam' || ph === 'talk' ? 0 : 0.6);
    drawRoom(g);
    bits.draw(g, ['paper', 'chip', 'puff', 'drop']);
    if (ph === 'roam' || ph === 'talk' || ph === 'vent' || ph === 'card') ropeEnd(g);
    // Your shadow on the boards or the table top.
    if (ph === 'roam') {
      const fy = me.x > WR.table[0] && me.x < WR.table[1] && me.y <= WR.top + 1 ? WR.top : 0;
      footShadow(g, me.x, fy, 15, fy - me.y);
    } else if (you?.at && !you.at.inside) footShadow(g, you.at.x, you.at.y ?? 0, 15);
    else if (you?.stood) footShadow(g, HX - 16, WR.top, 15);
    if (you?.hang) {
      const [x] = herePos();
      if (ph === 'entry') {
        const y = you.fy + 48;
        const P = { ...ST('invert', Math.floor(clock / 220) % 8), face: 'grit' };
        hero(g, x, y, { f: 1, P, rot: Math.PI, pivot: PIV, reach: [[1.5, -9], [8, -22]], aim: 0.6, st: ST_GUN }, clock);
        rope(g, [x, you.fy]);
      } else youHanging(g);
    } else if (you?.cut) drawCut(g);
    else if (you?.stood) hero(g, HX - 16, WR.top, { f: 1, P: { ...stand(Math.sin(clock / 700)), face: 'focus' }, st: ST_GUN }, clock);
    else if (you?.at) {
      const o = you.at;
      if (ph === 'roam') game.draw(g, me, clock);
      // In the vent's mouth only the hole shows you (ventclimb.js).
      else if (o.inside) inHole(g, [WR.vent[0], WR.ventY[0], WR.vent[1], WR.ventY[1]], o, (c) => drawMe(c, o));
      else drawMe(g, o);
      if (ph === 'roam' && clock - me.shotAt < 60) light(g, '255,230,170', me.x + me.f * 35, me.y - 29, 22, 1);
      const tb = beat();
      if (ph === 'talk' && ((tb?.k === 'window' && bt > 120 && bt < 220) || (tb?.k === 'fire' && bt > 260 && bt < 360))) {
        const a = o.aim;
        const m0 = [o.x + 2 + Math.cos(a) * 24, -30 + Math.sin(a) * 24];
        light(g, '255,230,170', m0[0], m0[1], 26, 1);
        // The warning shot's streak, through his hat to the pane.
        if (tb.k === 'window') line(g, `rgba(255,236,190,${(1 - (bt - 120) / 100).toFixed(3)})`, 1.4, [m0, [WR.glass, m0[1] + Math.tan(a) * (WR.glass - m0[0])]]);
      }
    }
    relight(g);
    drawBullets(g);
    bits.draw(g, ['shard', 'spark', 'card']);
    drawGlassWall(g, glassBroke, cracks, clock);
    snow(g, PHONE ? 0.6 : 1);
    if (ph === 'clear') drawLaser(g);
    // What you can use in the room, and the vent once the lift has said no (Adrian: no hint before that).
    if (ph === 'roam') {
      const a = clamp01((clock - roamAt) / 400);
      if (!talked) marker(g, MSG_X - 6, -64, near === 'msg', a);
      else if (!liftTried) marker(g, LIFT_PLATE[0], LIFT_PLATE[1] - 30, near === 'lift', a);
      else {
        marker(g, VENT_X, VENT_Y - 24, near === 'vent', a);
        light(g, '255,214,150', VENT_X, VENT_Y, 28, 0.12 + Math.sin(clock / 300) * 0.05);
        // Off screen: an arrow at the frame's edge toward it.
        const seen = K.seen(cam);
        if (VENT_X > seen.r - 50 || VENT_X < seen.l + 50) {
          const ex = VENT_X > seen.r - 50 ? seen.r - 110 : seen.l + 110;
          const d = VENT_X > ex ? 1 : -1;
          const b = Math.sin(clock / 260) * 3 * d;
          g.fillStyle = INK;
          g.beginPath();
          g.moveTo(ex + b + d * 12, -60);
          g.lineTo(ex + b - d * 4, -70);
          g.lineTo(ex + b - d * 4, -50);
          g.closePath();
          g.fill();
          g.fillStyle = '#ffd35c';
          g.beginPath();
          g.moveTo(ex + b + d * 9, -60);
          g.lineTo(ex + b - d * 2, -67);
          g.lineTo(ex + b - d * 2, -53);
          g.closePath();
          g.fill();
        }
      }
    }
    if (speed < 0.6) {
      K.frameSpace(g);
      g.fillStyle = `rgba(16,24,48,${(0.18 * (1 - speed)).toFixed(3)})`;
      g.fillRect(-200, -200, DW + 400, DH + 400);
    }
    if (pov > 0) drawDrive(g, bt - 900, pov);
    // Low Ride under the talk with Seddy and the walk to the vent at 60%, full while you roam (Dec 6, docs/mix.md).
    if (ph === 'roam' || ph === 'talk' || ph === 'vent') setSongLevel(ph === 'roam' ? 1 : 0.6, 0.7);
    K.post(g, view, { flash, black: Math.max(black, ph === 'entry' && pt < 120 ? 1 - pt / 120 : 0), bars, vig: speed < 0.6 ? 1 : ph === 'roam' || ph === 'talk' || ph === 'vent' ? 0.5 : 0.8, grain: GRAIN, glide: 900 });
    // The talk keeps the room's grade: grain lifted the dark room's blacks the moment you pressed J at Seddy (Dec 5). Dec 6 (Adrian: grain
    // came and went across Area 2): one light grain for all of Area 2's films (`GRAIN`), and every change in the grade glides.
    // Over the frame: the card, the subtitles, the prompts.
    if (ph === 'card') titleCard(g, view, pt / 3600, 'AREA 2', 'The Grand Hotel');
    // Only what J does at the Messenger, the lift and the vent, when you're by them (Adrian, Nov 17: no other prompts).
    const words = ph === 'roam' && { msg: 'Interrogate', lift: 'Call the lift', vent: 'Open the vent' }[near];
    if (words) prompt(g, view, [['J', words]], 1);
    // A phone picks by the half of the screen it taps (client.js `wantsBack`), so no button is marked for the choice.
    // The talk's two waits show their keys (Adrian, Nov 17: the J for the warning shot wasn't on screen), once the gun is up.
    const wb = ph === 'talk' && beat();
    if (wb?.wait === 'J') prompt(g, view, [['J', 'Fire']], clamp01((bt - 900) / 300));
    else if (wb?.wait === 'KL') prompt(g, view, PHONE ? [['', 'Kill'], ['', 'Spare']] : [['K', 'Kill'], ['L', 'Spare']], clamp01(bt / 300));
    if (sub) subtitle(g, view, sub.who === 'you' ? name || 'You' : sub.who, sub.text, clock - sub.at, readMs(sub.text) + (beat()?.wait ? 2400 : 0));
    return 'play';
  }

  // Off the rope: the knife at his boots while he hangs, the cut, a backflip on the way down, a crouched landing on the table.
  // ---------- The cut (Dec 6, Adrian: "like it was already cut"; make it real) ----------
  // The rope is tied round his ankles the whole time. He curls up, grips it just above his boots, saws the knife across it a hand's width
  // higher, stroke by stroke: the rope thins there, strands fray out, fibres fall. It parts: the cut end springs up and settles where the
  // hanging end is after (ropeEnd), the stub stays round his ankles through the flip. Times mine.
  // In the tucked hang, his ankles in his own coordinates (feet up, head down: rot PI about PIV).
  // An inverted crunch: his legs stay straight up the rope, his body folds up along them at the hips until his hands reach his
  // ankles (a tuck can't: the rope holds his ankles, his hands stop a forearm short). The near arm over the head once he's up.
  const crunchK = (pt0) => easeIO(clamp01((pt0 - 120) / 480));
  const tuckP = (pt0) => {
    const k = crunchK(pt0);
    const P = { ...ST('invert', Math.floor(clock / 220) % 8) };
    P.lean = mix(0.03, 2.3, k);
    P.headA = mix(0, 0.9, k);
    P.face = k > 0.3 ? 'grit' : 'focus';
    if (k > 0.55) P.over = true;
    return P;
  };
  const ankleL = (P) => [(P.feet[0].x + P.feet[1].x) / 2 + 1, (P.feet[0].y + P.feet[1].y) / 2 - 2.5];
  // World from his own coordinates and back, hanging (rot PI) at x0, y0.
  const toW = (x0, y0, l) => heroPt(x0, y0, 1, Math.PI, l[0], l[1]);
  const toL = (x0, y0, w) => [x0 - w[0], y0 + 2 * PIV - w[1]];
  // Where the rope is cut: a hand's width up the rope from his ankles (world), at this moment.
  function cutPt() {
    const [x0] = herePos();
    const y0 = FY + 48;
    const an = toW(x0, y0, ankleL(tuckP(Math.min(pt, CUT.PART))));
    return [an[0], an[1] - CUT.UP];
  }
  // A rope from a to b; thin: 0-1 eaten away round the point c (the cut), its strands fraying out there.
  function ropeLine(g, a, b, c = null, thin = 0) {
    if (!c || thin <= 0) {
      line(g, INK, 2.4, [a, b]);
      line(g, '#c8b88a', 1.2, [a, b]);
      return;
    }
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / d;
    const uy = (b[1] - a[1]) / d;
    const k = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
    const P = (q) => [a[0] + ux * q, a[1] + uy * q];
    for (const [q0, q1] of [[0, k - 1.6], [k + 1.6, d]]) {
      line(g, INK, 2.4, [P(q0), P(q1)]);
      line(g, '#c8b88a', 1.2, [P(q0), P(q1)]);
    }
    // The cut itself: what's left of the rope, thinner as he saws, a notch of ink on the knife's side.
    const left = 1 - thin;
    line(g, INK, 0.8 + 1.6 * left, [P(k - 1.8), P(k + 1.8)]);
    line(g, '#c8b88a', 0.25 + 0.95 * left, [P(k - 1.8), P(k + 1.8)]);
    // Frayed strands, more of them as it goes.
    const n = Math.floor(thin * 7);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const q = k + (i % 3 - 1) * 0.9;
      const len = 1.4 + ((i * 7) % 5) * 0.4;
      const ang = Math.atan2(uy, ux) + side * (0.9 + (i % 3) * 0.3);
      const p0 = P(q);
      line(g, '#d8c89a', 0.35, [p0, [p0[0] + Math.cos(ang) * len, p0[1] + Math.sin(ang) * len]]);
    }
  }
  // The knife at the hand, its blade across the rope: handle hidden in the fist, steel with a lit edge, a glint on the strokes.
  function knifeAt(g, hand, ang, glint) {
    g.save();
    g.translate(hand[0], hand[1]);
    g.rotate(ang);
    // A bit of the dark grip out the back of his fist, the guard, then the blade: straight spine on top, the edge curving up to the
    // point, steel with its edge lit.
    g.fillStyle = INK;
    g.fillRect(-3.4, -0.75, 2.2, 1.5);
    g.fillStyle = '#2a2420';
    g.fillRect(-3.1, -0.5, 1.8, 1);
    g.fillStyle = INK;
    g.fillRect(1.2, -1.3, 0.8, 2.6);
    g.beginPath();
    g.moveTo(2, -0.9);
    g.lineTo(9.6, -0.6);
    g.quadraticCurveTo(8.4, 0.6, 2, 0.9);
    g.closePath();
    g.fillStyle = '#c9ced5';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.45;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 0.3;
    g.beginPath();
    g.moveTo(2.4, 0.55);
    g.quadraticCurveTo(7.6, 0.4, 9.2, -0.45);
    g.stroke();
    g.restore();
    if (glint > 0) light(g, '255,250,230', hand[0] + Math.cos(ang) * 6, hand[1] + Math.sin(ang) * 6, 5, 0.5 * glint);
  }
  function drawCut(g) {
    const [x0] = herePos();
    const y0 = FY + 48;
    const top = ROPE_TOP;
    if (pt < CUT.PART) {
      const P = tuckP(pt);
      const an = toW(x0, y0, ankleL(P));
      const C = [an[0], an[1] - CUT.UP];
      const saw = clamp01((pt - CUT.SAW) / (CUT.PART - CUT.SAW));
      // The rope down to his ankles, eaten through at C as he saws; two turns of it round his boots.
      ropeLine(g, an, top, C, pt > CUT.SAW ? Math.min(0.97, saw * 1.05) : 0);
      for (const dy of [0.5, 2.4]) line(g, '#c8b88a', 1.1, [[an[0] - 3.2, an[1] + dy - 1], [an[0] + 3.2, an[1] + dy + 0.6]]);
      // His hands: the free one to the rope just above his boots, the knife hand to the cut, then sawing across it.
      const reach0 = [[1.5, -9], [8, -22]];
      const grip = ease(clamp01((pt - CUT.GRIP) / 260));
      const grab = toL(x0, y0, [an[0] + 1.2, an[1] - 3.5]);
      const stroke = pt > CUT.SAW ? Math.sin(((pt - CUT.SAW) / CUT.STROKE) * Math.PI * 2) * 2.6 : 0;
      const kw = [C[0] - 5 + stroke, C[1] + 0.6];
      const knife = toL(x0, y0, kw);
      const reach = [lerpP(reach0[0], grab, grip), lerpP(reach0[1], knife, ease(clamp01((pt - CUT.GRIP - 80) / 300)))];
      hero(g, x0, y0, { f: 1, P, rot: Math.PI, pivot: PIV, reach, st: ST_BARE }, clock);
      // The knife from his fist across the rope; its blade pressed through C on the strokes.
      const hw = toW(x0, y0, reach[1]);
      const glint = pt > 200 && pt < 380 ? Math.sin(((pt - 200) / 180) * Math.PI) : 0;
      knifeAt(g, hw, Math.atan2(C[1] - hw[1], C[0] + 3 - hw[0]), glint);
      return;
    }
    // Free: the cut end springs up and wobbles to where it hangs after; he flips backwards once and a half, opening out to land.
    const s = (pt - CUT.PART) / 1000;
    const Cp = (() => {
      const an = toW(x0, y0, ankleL(tuckP(CUT.PART)));
      return [an[0], an[1] - CUT.UP];
    })();
    {
      const sw = Math.sin(clock / 1300) * 6;
      const restY = FY - 6;
      const endY = restY + (Cp[1] - restY) * Math.exp(-s / 0.05) - 16 * Math.sin(s * 16) * Math.exp(-s / 0.28);
      const endX = mix(Cp[0], HX + sw, clamp01(s / 0.6)) + 5 * Math.sin(s * 22) * Math.exp(-s / 0.3);
      const mid = [mix(HX, endX, 0.5) + 7 * Math.sin(s * 19 + 1) * Math.exp(-s / 0.35), (endY + top[1]) / 2];
      line(g, INK, 2.4, [top, mid, [endX, endY]]);
      line(g, '#c8b88a', 1.2, [top, mid, [endX, endY]]);
      for (let i = 0; i < 4; i++) line(g, '#d8c89a', 0.35, [[endX, endY], [endX + (i - 1.5) * 0.9, endY + 1.4 + (i % 2) * 0.6]]);
    }
    const G = 520;
    const cy0 = y0 + PIV;
    const cy = Math.min(WR.top + PIV, cy0 - 120 * s + 0.5 * G * s * s);
    const T = (120 + Math.sqrt(120 * 120 + 2 * G * (WR.top + PIV - cy0))) / G;
    const u = clamp01(s / T);
    const cx = mix(x0, HX - 16, u);
    // The stub round his ankles goes with him, a little limp.
    const stub = (P, rot, bx, by) => {
      const an = ankleL(P);
      const w0 = heroPt(bx, by, 1, rot, an[0], an[1]);
      const w1 = heroPt(bx, by, 1, rot, an[0] + 1.5, an[1] + CUT.UP - 1);
      ropeLine(g, w0, [w1[0], w1[1] + 1.5]);
      for (let i = 0; i < 3; i++) line(g, '#d8c89a', 0.35, [w1, [w1[0] + (i - 1) * 1.1, w1[1] + 1.6]]);
    };
    if (u < 1) {
      const rot = Math.PI - 3 * Math.PI * easeIO(u);
      const base = u < 0.78 ? ST('tuck', u < 0.15 ? 1 : 2) : ST('air', 6);
      const P = u < 0.2 ? { ...base, lean: mix(2.3, base.lean ?? 0, u / 0.2), headA: mix(0.9, base.headA ?? 0, u / 0.2) } : base;
      hero(g, cx, cy - PIV, { f: 1, P, rot, pivot: PIV, st: ST_BARE }, clock);
      stub(P, rot, cx, cy - PIV);
    } else {
      const P = ST('crouch', Math.min(7, Math.floor(span(pt, CUT.PART + 910, CUT.PART + 1850) * 8)));
      hero(g, HX - 16, WR.top, { f: 1, P, st: pt > CUT.PART + 1350 ? ST_GUN : ST_BARE }, clock);
    }
  }

  // Skipping (Adrian, Nov 17: always to the next part you play): the opening and the clear to the room; the talk to the choice (yours to
  // make); after the choice, or at the locked lift, back to the room; only the vent's screws go on to the crawl.
  function toRoom() {
    for (const m of men) {
      if (!m.hit) Object.assign(m, { hit: { at: wt - 3000, dir: -m.f }, hx: m.x, rot: 0 });
      m.landed = true;
      if (m.hatOn) {
        m.hatOn = false;
        props.push({ k: 'hat', x: m.x + m.f * 30, y: -2, vx: 0, vy: 0, a: 0.08, va: 0, s: m.s, f: m.f, who: m.k });
      }
    }
    wt = Math.max(wt, 4000);
    msg.mode = 'sit';
    msg.x = MSG_X;
    speed = 1;
    downAt = clock;
    me.x = HX - 16;
    me.y = WR.top;
    go('roam');
    roamAt = clock;
    glanceAt = clock;
  }
  if (devCut !== null) {
    toRoom();
    go('cut');
    pt = devCut;
  }
  if (devVent !== null) {
    toRoom();
    talked = liftTried = true;
    spared = true;
    you0 = { x: 330, f: -1 };
    vat = null;
    go('vent');
    pt = devVent;
    black = 0;
  }
  if (devTalk !== null) {
    toRoom();
    startTalk();
    bi = Math.max(0, TALK.findIndex((x) => x.k === devTalk));
    bt = 0;
  }
  return {
    frame,
    skip() {
      if (ph === 'entry' || ph === 'clear' || ph === 'cut' || ph === 'card') toRoom();
      else if (spared === null) {
        if (ph !== 'talk') toRoom();
        startTalk();
        knockHat();
        glassBroke = 1;
        msg.cold = 1;
        msg.mode = 'sit';
        msg.x = MSG_X;
        bi = TALK.findIndex((x) => x.k === 'choice');
        bt = 0;
        sub = null;
      } else if (ph === 'talk') {
        // After the choice: straight to its end, still in the room (Adrian, Nov 17: a skip never leaves the War Room early).
        if (!spared && msg.mode !== 'fall') msg.mode = 'gone';
        endTalk();
      } else finish();
    },
    // K is "Kill" while the choice is up: the page must not ask to skip then.
    wantsBack: () => ph === 'talk' && beat()?.wait === 'KL',
    // A phone shows its controls while you act: the clear, the talk's waits, and in the room the game's own (move, shoot, dash).
    pad: () => (ph === 'roam' ? 'game' : ph === 'clear' || (ph === 'talk' && !!beat()?.wait)),
    // The room is played, not watched (Adrian, second pass): no Skip, K doesn't ask (client.js).
    playing: () => ph === 'roam',
    phase: () => ph,
    // J skips a line that doesn't wait on you (Adrian, Nov 20); one that does keeps J for its fire.
    skipLine() {
      const b = ph === 'talk' && beat();
      if (!b || b.wait || b.k === 'fire' || b.k === 'spare') return;
      bt = Math.max(bt, beatMs(b));
      sub = null;
    },
    close() {},
  };
}
