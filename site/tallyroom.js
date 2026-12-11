// Area 3's tally room, played (Adrian, Nov 22; the art is tally.js; winery.js drives it from the cellar you play). Adrian's: the two who
// pushed the cart are in there and fight back; one round each and they fly into the cistern; the chest on the cart, its coins free; the
// vault with the Crown Leather and the Bagman's Satchel; if Seddy lives (the last thing you did to him in Area 2: let him go, or never
// chose) he's up on the gallery and, once the guards are down, calls you up and opens it for you in about three seconds ("Hey, you. Up
// here." / "I have something for you." / "You could have shot me at that window." / "I know how to unlock the vault." are his lines, and
// something after it opens); if you shot him, you work the lock yourself: easy but long, 20 s to a minute (his pick: the tumblers, five
// pins, stop each mark on the line). Everything else is mine, unseen by him: the guards' lines and timings, the reset (hearts gone Nov 28), the
// shots and the camera, "Go on, take a look.", the numbers.
import { play } from './audio.js';
import { KEY, PISTOL, GUNS, STEPS_PER_SEC } from './sim.js';
import { drawGun } from './heroes.js';
import { drawBubble } from './art.js';
import { mafiaBody, captainBody, MESSENGER } from './boss.js';
import { stand, STATES } from './sniper.js';
import { CE, TB } from './cellar.js';
import { lampBeam } from './hotel.js';
import { DW, DH, PHONE, TAU, clamp01, ease, easeIO, mix, span, glow, light, line, oval, readMs, gameYou } from './film.js';
import { LR, PIN_N, bakeTally, relightTally, drawTallyLamps, drawTallyRail, drawTallyFront, drawTallyAir, drawChest, drawVault, tallyFloors } from './tally.js';

const MEN_LOOK = { color: '#c8423a', warm: false };
// The two from the cart: where they stand, which man (boss.js MEN by id) and his hair under the hat.
const GUARDS0 = [
  { id: 3, home: -588, f: 1, hair: 0 },
  { id: 5, home: -508, f: -1, hair: 3 },
];
// A shot fired this side of TALK_FROM and they're on you. Nov 30 (Adrian): otherwise they stand and talk, over and over; you see and
// hear it only within HEAR of them, and they notice you only right up close (NOTICE). The numbers and the loop's gap mine.
const TALK_FROM = 260;
const HEAR = 340;
const NOTICE = 70;
const CHAT_GAP = 3000;
// Their pistols: rounds you can jump or dash (px/s), the time a man takes to bring it up, and between his shots.
const FOE_V = 560;
// Adrian, Nov 22: not so fast; a "!" over their heads when they see you, then 1.5 s to get their guns out before the first shot.
const SPOT_MS = 1100;
const DRAW_MS = 1500;
const AIM_MS = 420;
const GAP_MS = [2200, 2900];
// Yours (sim.js fireGun's height off the feet; heroes.js MUZZLE 27).
const YOUR_V = 2400;
// Adrian, Nov 28: a normal fight, no hearts and no one-shot. A round pushes as a pistol round does in a fight (sim.js push: the gun's
// knock times KNOCK_MORE, a little lift; px per step), them and you; whoever goes into the cistern is out. The pistol's own rate.
const PUSH = GUNS[PISTOL].knock * 1.2;
const LIFT = -6 * 1.2;
const FIRE_MS = (GUNS[PISTOL].cool * 1000) / STEPS_PER_SEC;
// They stand on the game's body (film.js gameYou) between the cistern's edge and the gallery's posts, the drop always behind them.
const GUARD_FLOORS = [[LR.GAP, LR.DIV[1], 0], ...tallyFloors()];
// Seddy: where he hides (behind his desk), where he calls from (the rail), in front of the vault, his chair.
const SED = { rail: -296, dial: LR.VAULT[0] + 28, aside: -196, chair: LR.CHAIR + 4 };
const NEAR = 46;
// Talk lines: Adrian's first four, the last mine.
const CALL = [['Seddy', 'Hey, you. Up here.'], ['Seddy', 'I have something for you.']];
const TALK = [['Seddy', 'You could have shot me at that window.'], ['Seddy', 'I know how to unlock the vault.']];
const AFTER = ['Seddy', 'Go on, take a look.'];
// The guards' talk as you come in, by what happened to Seddy (mine).
const CHAT_ALIVE = [['Mafia man', 'Nobody has seen the bookkeeper since the shooting.'], ['His friend', 'He will turn up, he always does.']];
const CHAT_DEAD = [['Mafia man', 'They say the bookkeeper went out a window tonight.'], ['His friend', 'Then somebody else can carry his books.']];
const ALARM = ['Mafia man', 'Who let you down here?'];
// The lock: each pin's mark rides up and down (period, ms; a little quicker per pin); stop it within WIN of the line.
const PIN_MS = [1500, 1400, 1300, 1200, 1100];
const WIN = 0.12;
// Seddy at the dial (Adrian: about 3 s).
const DIAL_MS = 3000;

const seatP = (t) => ({ ...stand(Math.sin(t / 1000)), hy: -11, lean: 0.06, feet: [{ x: 9, y: -1, ang: 0, st: true }, { x: 5, y: 0, ang: 0, st: true }] });

// opts: seddy (he lives), chest / vault (already taken in an earlier play), give('coins' | 'vault'), busy() (a found card is up: keys are
// its), cart(g, x) (winery.js's cart, parked).
export function createTallyRoom(opts) {
  let room = null;
  let rt = 0;
  // idle (they talk), fight, clear (both gone).
  let mode = 'idle';
  // What holds you still and owns the camera: null, or { k, at, ... }.
  let beat = null;
  let alertAt = 0;
  let hitAt = -1e9;
  let downAt = -1;
  let fireAt = -1e9;
  let lanternA = 0.04;
  let lanternV = 0;
  const bullets = [];
  const splashes = [];
  const guards = GUARDS0.map((m) => ({ ...m, x: m.home, y: 0, me: { x: m.home, y: 0, f: m.f }, body: gameYou(GUARD_FLOORS), nextShot: 0, aimAt: -1, hitAt: -1e9, spin: 0, walkD: 0, gone: false }));
  // Bubbles one at a time: { who, text, at, from: () => [x, y] }.
  const says = [];
  let said = null;
  const chest = { open: opts.chest ? 1 : 0, taken: !!opts.chest, at: -1 };
  const vault = { open: opts.vault ? 1 : 0, bolts: opts.vault ? 1 : 0, taken: !!opts.vault, dial: 0, wheel: 0, unlocked: !!opts.vault };
  const lock = { pins: new Array(PIN_N).fill(0), set: new Array(PIN_N).fill(false), i: 0, t0: 0, missAt: -1e9 };
  const sed = { x: SED.chair, f: 1, mode: opts.seddy ? 'sit' : 'none', walkD: 0, at: 0, from: SED.chair, to: SED.chair, dur: 1 };
  // The camera's spring (raid.js follower): critically damped, slow, for every shot this room takes.
  const spring = { on: false, x: 0, y: 0, z: 1.45, vx: 0, vy: 0, vz: 0 };

  const say = (who, text, from) => says.push({ who, text, from });
  const meOn = (me) => ({ gal: me.y < LR.GAL[2] + 6 && me.y > LR.GAL[2] - 40 && me.x > LR.GAL[0] && me.x < LR.GAL[1] });
  const atChest = (me) => !chest.taken && mode === 'clear' && Math.abs(me.x - LR.CHEST[0]) < 48 && me.y > -10;
  const atVault = (me) => !vault.taken && mode === 'clear' && meOn(me).gal && Math.abs(me.x - (LR.VAULT[0] + 34)) < NEAR;
  const atSeddy = (me) => sed.mode === 'rail' && meOn(me).gal && Math.abs(me.x - sed.x) < NEAR + 10;
  const headOf = (m) => [m.x, (m.y ?? 0) - 48];
  const walkTo = (to, ms) => Object.assign(sed, { from: sed.x, to, at: rt, dur: ms, walking: true });

  function reset(me, game) {
    // In the cistern: back at the arch's cellar side, the two where they stood, waiting.
    bullets.length = 0;
    for (const m of guards) {
      if (m.gone) continue;
      Object.assign(m, { x: m.home, y: 0, f: GUARDS0.find((o) => o.id === m.id).f, nextShot: rt + 1600 + (m.id === 5 ? 700 : 0), aimAt: -1, spin: 0 });
      Object.assign(m.me, { x: m.home, y: 0, f: m.f });
      m.body.step(m.me, 0, 0, 0);
    }
    if (!guards.every((m) => m.gone)) {
      mode = 'idle';
      alertAt = 0;
    }
    Object.assign(me, { x: 40, y: 0, vx: 0, vy: 0, f: -1 });
    game.step(me, 0, 0, 0);
  }
  // A round on you or on one of them: the push and the hit's sound; no hearts (Adrian, Nov 28).
  function hurt(b, me, game) {
    if (me.dash > 0 || downAt >= 0) return;
    hitAt = rt;
    game.knock(Math.sign(b.vx) * PUSH, LIFT);
    play('hit');
    opts.kick?.(0.2);
  }
  function hitMan(m, b) {
    m.body.knock(Math.sign(b.vx) * PUSH, LIFT);
    m.hitAt = rt;
    m.aimAt = -1;
    m.nextShot = Math.max(m.nextShot, rt + 700);
    play('hit');
    opts.kick?.(0.12);
    sparks.push({ x: m.x, y: b.y, at: rt });
  }
  const sparks = [];
  function fire(me, game) {
    if (rt - fireAt < FIRE_MS) return;
    fireAt = rt;
    game.shot();
    play('shot');
    opts.kick?.(0.06);
    const x = me.x + me.f * 27;
    bullets.push({ x, y: me.y - 18, ox: x, oy: me.y - 18, vx: me.f * YOUR_V, vy: 0, mine: true });
    // A shot near the arch and they know.
    if (mode === 'idle' && me.x < TALK_FROM) alert();
  }
  function alert() {
    if (mode !== 'idle') return;
    mode = 'fight';
    alertAt = rt;
    play('sting');
    says.length = 0;
    said = null;
    say(...ALARM, () => headOf(guards[0]));
    play('gunsup');
    guards.forEach((m, i) => (m.nextShot = rt + DRAW_MS + 200 + i * 900));
  }
  function stepGuards(dt, me) {
    guards.forEach((m, i) => {
      if (m.gone) return;
      const u = m.me;
      let keys = 0;
      let pressed = 0;
      const fight = mode === 'fight' && downAt < 0;
      if (fight && u.x < LR.GAP + 8 && !u.ground) {
        // Off the edge: back toward the floor, the second jump on the way down, as a bot would.
        keys = KEY.RIGHT;
        if (u.vy > 0) pressed = KEY.JUMP;
      }
      // Nov 30 (Adrian: stop making them move): they hold where they stood and shoot from there.
      const x0 = u.x;
      m.body.step(u, dt, keys, pressed, LR.L + 14, LR.DIV[0] - 14);
      m.walkD += Math.abs(u.x - x0);
      m.moving = u.ground && keys !== 0 && Math.abs(u.vx) > 20;
      m.x = u.x;
      m.y = u.y;
      m.f = m.moving ? Math.sign(u.vx) : me.x < m.x ? -1 : 1;
      if (u.y > 10) m.spin += (dt / 1000) * 8;
      if (u.y > LR.WATER - 6) {
        m.gone = true;
        play('bigsplash');
        splashes.push({ x: m.x, at: rt });
        opts.kick?.(0.2);
        return;
      }
      if (!fight || !u.ground || u.y > 2) return;
      // The pistol up; a short aim (the glint), the shot.
      if (rt >= m.nextShot && m.aimAt < 0 && rt - m.hitAt > 500) m.aimAt = rt;
      if (m.aimAt >= 0 && rt - m.aimAt >= AIM_MS) {
        m.aimAt = -1;
        m.nextShot = rt + mix(GAP_MS[0], GAP_MS[1], Math.random());
        const mx = m.x + m.f * 24;
        const my = m.y - 27;
        const a = Math.atan2(me.y - 20 - my, me.x - mx);
        bullets.push({ x: mx, y: my, ox: mx, oy: my, vx: Math.cos(a) * FOE_V, vy: Math.sin(a) * FOE_V, mine: false });
        play('shot');
      }
    });
  }
  function stepBullets(dt, me, game) {
    const s = dt / 1000;
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * s) / 6));
      let gone = false;
      for (let k = 0; k < n && !gone; k++) {
        b.x += (b.vx * s) / n;
        b.y += (b.vy * s) / n;
        if (b.mine) {
          for (const m of guards) {
            if (m.gone || Math.abs(b.x - m.x) > 9 || b.y < m.y - 46 || b.y > m.y) continue;
            hitMan(m, b);
            gone = true;
            break;
          }
        } else if (Math.abs(b.x - me.x) < 9 && b.y > me.y - 36 && b.y < me.y) {
          gone = me.dash <= 0;
          hurt(b, me, game);
        }
        if (!gone && (b.x < LR.L + 2 || b.x > CE.WALL || b.y < CE.CEIL || b.y > 0)) {
          sparks.push({ x: Math.max(LR.L + 2, Math.min(CE.WALL, b.x)), y: Math.max(CE.CEIL, Math.min(-1, b.y)), at: rt });
          play('ricochet');
          gone = true;
        }
      }
      if (gone) bullets.splice(i, 1);
    }
  }
  // Seddy: hidden behind his desk through the fight; once both are gone he stands, comes to the rail and calls you up.
  function stepSeddy() {
    if (sed.walking) {
      const u = span(rt, sed.at, sed.at + sed.dur);
      const x0 = sed.x;
      sed.x = mix(sed.from, sed.to, easeIO(u));
      sed.walkD += Math.abs(sed.x - x0);
      if (Math.abs(sed.x - x0) > 0.01) sed.f = sed.x > x0 ? 1 : -1;
      if (u >= 1) sed.walking = false;
    }
  }

  // Each frame from winery.js while you play the cellar. Returns what to do with your keys: { lock } holds you still; { used } took J.
  function step(dtIn, me, game, keys, pressed) {
    if (!room) return {};
    // Hit-stop, then the last man's slow fall.
    const dt = dtIn;
    rt += dt;
    lanternV += (-lanternA * 9 - lanternV * 0.3 + Math.sin(rt / 2100) * 0.01) * (dt / 1000);
    lanternA += lanternV * (dt / 1000);
    if (busy()) return { lock: true, scale: 0 };
    stepGuards(dt, me);
    stepBullets(dt, me, game);
    stepSeddy();
    // In the cistern: out, and back at the arch.
    if (downAt < 0 && me.y > 120) {
      downAt = rt;
      play('bigsplash');
    }
    if (downAt >= 0 && rt - downAt > 900) {
      downAt = -1;
      reset(me, game);
    }
    // The wall between the rooms over the arch: you can't go through it up high.
    if (me.y < -LR.ARCH + 40 && me.x > LR.DIV[0] - 12 && me.x < LR.DIV[1] + 14) game.push(me, me.x < (LR.DIV[0] + LR.DIV[1]) / 2 ? LR.DIV[0] - 12 : LR.DIV[1] + 14);
    // The guards' talk as you come near the arch; through it, they're on you.
    const near = Math.min(...guards.filter((m) => !m.gone).map((m) => Math.abs(me.x - m.x)), 1e9);
    heard = mode !== 'idle' || near < HEAR;
    if (mode === 'idle' && !said && !says.length) {
      if (chatNext < 0) chatNext = rt + CHAT_GAP;
      else if (rt >= chatNext) {
        chatNext = -1;
        for (const [w, t] of opts.seddy ? CHAT_ALIVE : CHAT_DEAD) say(w, t, () => headOf(guards[w === 'Mafia man' ? 0 : 1]));
      }
    }
    if (mode === 'idle' && near < NOTICE && me.y > -40) alert();
    if (mode === 'fight' && guards.every((m) => m.gone)) {
      mode = 'clear';
      if (sed.mode === 'sit' && !vault.taken) beat = { k: 'call', at: rt };
    }
    stepBeat(me, game, pressed);
    // Bubbles: the next when the last has had its time.
    if (said && rt - said.at > readMs(said.text) + 150) said = null;
    if (!said && says.length) {
      said = { ...says.shift(), at: rt };
      if (heard) play('murmur');
    }
    if (beat) return { lock: true, scale: dtIn ? dt / dtIn : 1 };
    // Your J: open the chest, talk to him, open or work the vault; otherwise the pistol.
    if (pressed & KEY.SHOOT && downAt < 0) {
      if (atChest(me)) {
        chest.at = rt;
        beat = { k: 'chest', at: rt };
        face(me, game, LR.CHEST[0] > me.x ? 1 : -1);
        play('creak');
        return { lock: true, used: true };
      }
      if (atSeddy(me)) {
        beat = { k: 'talk', at: rt, i: -1 };
        face(me, game, sed.x > me.x ? 1 : -1);
        sed.f = me.x > sed.x ? 1 : -1;
        return { lock: true, used: true };
      }
      if (atVault(me)) {
        face(me, game, -1);
        if (vault.unlocked) {
          beat = { k: 'open', at: rt };
          play('creak');
        } else if (sed.mode === 'none') {
          beat = { k: 'lock', at: rt };
          lock.t0 = rt;
        }
        return { lock: true, used: true };
      }
      if (me.x < CE.WALL - 84) fire(me, game);
    }
    return { scale: dtIn ? dt / dtIn : 1 };
  }
  // The next round of their talk (rt), -1 while one is going; whether you're near enough to see and hear it.
  let chatNext = 0;
  let heard = false;
  // Turn you to face a way (gameYou starts over from me when it moved).
  function face(me, game, f) {
    me.f = f;
    me.x += 0.001;
    game.step(me, 0, 0, 0);
  }
  // The held beats: Seddy's call, the talk and his three seconds at the dial, the lock, the chest, the vault opening.
  function stepBeat(me, game, pressed) {
    if (!beat) return;
    const t = rt - beat.at;
    const J = pressed & KEY.SHOOT;
    if (beat.k === 'call') {
      // The last splash settles; he gets up out of his chair and comes to the rail; his two lines down to you.
      if (t > 900 && sed.mode === 'sit') {
        sed.mode = 'rise';
        sed.at = rt;
        play('cloth');
      }
      if (sed.mode === 'rise' && rt - sed.at > 600) {
        sed.mode = 'rail';
        walkTo(SED.rail, 900);
      }
      if (t > 1700) once('call0', () => say(...CALL[0], () => headOf(sed).map((v, i) => v + (i ? LR.GAL[2] : 0))));
      if (t > 1750) once('call1', () => say(...CALL[1], () => headOf(sed).map((v, i) => v + (i ? LR.GAL[2] : 0))));
      if (t > 2400 && !said && !says.length) beat = null;
      return;
    }
    if (beat.k === 'talk') {
      // His two lines (J moves them on), then to the vault, three seconds at the dial, the bolts, his last line, back to his chair.
      if (beat.i < 0) {
        TALK.forEach((l) => say(...l, () => headOf(sed).map((v, i) => v + (i ? LR.GAL[2] : 0))));
        beat.i = 0;
      }
      if (J && said && rt - said.at > 300) said.at = rt - readMs(said.text) - 200;
      if (beat.i === 0 && !said && !says.length) {
        beat.i = 1;
        beat.walk = rt;
        walkTo(SED.dial, 1300);
        sed.mode = 'walk';
      }
      if (beat.i === 1 && !sed.walking && rt - beat.walk > 1300) {
        beat.i = 2;
        beat.dial = rt;
        sed.mode = 'dial';
        sed.f = -1;
      }
      if (beat.i === 2) {
        const u = (rt - beat.dial) / DIAL_MS;
        // The dial turned one way, back, one way again; a click on each number.
        vault.dial = Math.sin(u * Math.PI * 2.5) * 2.6 + u * 1.2;
        if (Math.floor(u * 9) !== beat.tick) {
          beat.tick = Math.floor(u * 9);
          play('clocktick');
        }
        if (u >= 1) {
          beat.i = 3;
          beat.bolt = rt;
          play('boltback');
          play('thunk');
        }
      }
      if (beat.i === 3) {
        const u = span(rt - beat.bolt, 0, 700);
        vault.bolts = ease(u);
        vault.wheel = ease(u) * 2.2;
        if (u >= 1 && !beat.stepped) {
          beat.stepped = true;
          vault.unlocked = true;
          walkTo(SED.aside, 800);
          sed.mode = 'walk';
          say(...AFTER, () => headOf(sed).map((v, i) => v + (i ? LR.GAL[2] : 0)));
        }
        if (beat.stepped && !sed.walking && !said && !says.length) {
          beat = null;
          walkTo(SED.chair, 1700);
          sed.mode = 'home';
        }
      }
      return;
    }
    if (beat.k === 'lock') {
      // Five pins; the one you're on rides up and down; J stops it: on the line it sets, off it, it drops back and you go again.
      if (pressed & KEY.SKILL) {
        beat = null;
        return;
      }
      const i = lock.i;
      const missed = rt - lock.missAt < 450;
      const ph = ((rt - lock.t0) / PIN_MS[i]) * TAU;
      lock.pins[i] = missed ? Math.max(0, lock.pins[i] - 0.08) : 0.5 - 0.5 * Math.cos(ph);
      if (J && !missed) {
        if (Math.abs(lock.pins[i] - 0.5) < WIN) {
          lock.set[i] = true;
          lock.i++;
          lock.t0 = rt;
          play('roundin');
          play('tick');
          opts.kick?.(0.05);
          if (lock.i >= PIN_N) {
            beat = { k: 'bolts', at: rt };
            play('boltback');
            play('thunk');
          }
        } else {
          lock.missAt = rt;
          lock.t0 = rt + 450;
          play('clank');
        }
      }
      return;
    }
    if (beat.k === 'bolts') {
      const u = span(t, 300, 1000);
      vault.bolts = ease(u);
      vault.wheel = ease(u) * 2.2;
      vault.dial = ease(u) * 1.4;
      if (t > 1600) {
        vault.unlocked = true;
        beat = null;
      }
      return;
    }
    if (beat.k === 'chest') {
      chest.open = ease(span(t, 0, 500));
      if (t > 650 && !chest.taken) {
        chest.taken = true;
        play('coinslap');
        play('coinglint');
        opts.give('coins');
      }
      if (t > 1100) beat = null;
      return;
    }
    if (beat.k === 'open') {
      // The wheel spun back, the door pulled open toward you on its hinge, the light inside, a beat on what's in there; the pieces are yours.
      vault.wheel = 2.2 + ease(span(t, 0, 600)) * 3;
      vault.open = easeIO(span(t, 500, 2100));
      if (t > 500) once('swing', () => play('vaultopen'));
      if (t > 3000 && !vault.taken) {
        vault.taken = true;
        opts.give('vault');
      }
      if (t > 3300) beat = null;
    }
  }
  const fired = new Set();
  const once = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const busy = () => !!opts.busy?.();

  // The camera for a held beat (null: the cellar's own play framing). dt in ms. Every move on the spring, never a cut.
  function cam(vc, dt, me) {
    let c = null;
    const g = LR.GAL[2];
    if (beat?.k === 'call') c = { x: mix(Math.max(me.x, SED.rail - 140), SED.rail, 0.5), y: -120, z: 1.6 };
    else if (beat?.k === 'talk') {
      if (beat.i <= 0) c = { x: (me.x + sed.x) / 2, y: g - 34, z: 2.5 };
      else if (beat.i === 1) c = { x: mix(sed.x, LR.VAULT[0], 0.5), y: g - 36, z: 2.2 };
      else if (beat.i === 2) c = { x: LR.VAULT[0] + 18, y: LR.VAULT[1] + 2, z: 3.8 };
      else c = { x: mix(LR.VAULT[0], sed.x, 0.5) + 20, y: g - 38, z: 2.3 };
    } else if (beat?.k === 'lock' || beat?.k === 'bolts') c = beat.k === 'lock' ? { x: LR.VAULT[0] + 12, y: LR.VAULT[1] + 12, z: 7 } : { x: LR.VAULT[0] + 6, y: LR.VAULT[1] + 4, z: 3.4 };
    else if (beat?.k === 'chest') c = { x: LR.CHEST[0] + 14, y: -40, z: 2.8 };
    else if (beat?.k === 'open') c = { x: LR.VAULT[0] + 14, y: LR.VAULT[1] + 6, z: mix(2.6, 3.4, ease(span(rt - beat.at, 1600, 3200))) };
    if (!c) {
      spring.on = false;
      return null;
    }
    if (!spring.on) Object.assign(spring, { on: true, x: vc.x, y: vc.y, z: vc.z, vx: 0, vy: 0, vz: 0 });
    const s = Math.min(0.05, dt / 1000);
    const w = 4.2;
    for (const k of ['x', 'y', 'z']) {
      const v = `v${k}`;
      spring[v] += (w * w * (c[k] - spring[k]) - 2 * w * spring[v]) * s;
      spring[k] += spring[v] * s;
    }
    return { x: spring.x, y: spring.y, z: spring.z };
  }

  // ---------- Drawing ----------
  function man(g, m, now) {
    if (m.gone) return;
    g.save();
    if (m.y > 10) {
      // Over the edge: tumbling down into the cistern.
      g.translate(m.x, m.y - 20);
      g.rotate(-m.f * m.spin);
      g.translate(0, 20);
      mafiaBody(g, { id: m.id, t: now, fedora: true, hair: m.hair, pose: { ...STATES.hit[1](3), face: 'ko' } }, 0, 0, false, MEN_LOOK, [[-6, -36], [-4, -40]], null, null);
      g.restore();
      return;
    }
    if (m.me.ground) glow(g, '0,0,0', m.x, m.y, 16, 0.5, 3);
    g.translate(m.x, m.y);
    g.scale(m.f, 1);
    const up = mode === 'idle' ? 0 : clamp01((rt - alertAt) / DRAW_MS);
    const aiming = m.aimAt >= 0;
    const o = { id: m.id, t: now + m.id * 700, fedora: true, hair: m.hair };
    if (mode === 'idle') {
      // Talking by the cart, facing each other.
      mafiaBody(g, { ...o, pose: { ...stand(Math.sin(now / 800 + m.id)), face: 'calm' } }, 0, 0, false, MEN_LOOK, null, null, null);
    } else if (rt - m.hitAt < 320 || !m.me.ground) {
      // Hit: thrown back, the gun still in his hand.
      mafiaBody(g, { ...o, pose: { ...STATES.hit[1](3), face: 'alarm' }, aim: 0.5 }, 0, 0, false, MEN_LOOK, null, PISTOL, drawGun);
    } else {
      // On you: the pistol coming up (from hanging at his side to level), walking or running to his spot.
      const aim = mix(1.1, aiming ? -0.02 : 0.05, ease(up));
      mafiaBody(g, { ...o, ...(m.moving ? { walkD: m.walkD } : { pose: { ...stand(Math.sin(now / 700 + m.id)), face: 'menace' } }), aim }, 0, 0, false, MEN_LOOK, null, PISTOL, drawGun);
      if (aiming) light(g, '255,230,170', 26, -27, 7, 0.4 + 0.3 * Math.sin(now / 40));
    }
    g.restore();
  }
  function drawSeddy(g, now) {
    if (sed.mode === 'none') return;
    const y = LR.GAL[2];
    g.save();
    glow(g, '0,0,0', sed.x, y, 14, 0.45, 2.6);
    g.translate(sed.x, y);
    g.scale(sed.f, 1);
    const o = { t: now, hat: false };
    if (sed.mode === 'sit') {
      captainBody(g, MESSENGER, { ...o, pose: seatP(now) }, [[12, -30], [13, -28]]);
      ink2(g);
    } else if (sed.mode === 'rise') {
      const u = ease(span(rt, sed.at, sed.at + 600));
      captainBody(g, MESSENGER, { ...o, pose: { ...stand(), hy: mix(-8, -12.5, u), face: 'worried' } }, null);
    } else if (sed.mode === 'dial') {
      // At the dial: the near hand on it turning, the far one flat on the door.
      const tw = Math.sin(now / 120) * 1.2;
      captainBody(g, MESSENGER, { ...o, pose: { ...stand(), lean: 0.12, face: 'focus' } }, [[14, -31], [17 + tw * 0.2, -33 + tw]]);
    } else if (sed.walking) captainBody(g, MESSENGER, { ...o, walkD: sed.walkD }, null);
    else captainBody(g, MESSENGER, { ...o, pose: { ...stand(Math.sin(now / 900)), face: 'worried' } }, beat?.k === 'call' ? [[4, -16], [8, -38]] : null);
    g.restore();
    // Home: sat back down in his chair with a ledger.
    if (sed.mode === 'home' && !sed.walking) {
      sed.mode = 'sit';
      sed.f = 1;
    }
  }
  // The ledger he reads in his chair.
  function ink2(g) {
    g.fillStyle = '#3a2a18';
    g.fillRect(9, -36, 10, 13);
    g.fillStyle = '#e6dcc6';
    g.fillRect(10, -35, 8, 11);
  }
  function drawBullets(g) {
    for (const b of bullets) {
      const a = Math.atan2(b.vy, b.vx);
      const run = Math.min(60, Math.hypot(b.x - b.ox, b.y - b.oy));
      line(g, b.mine ? 'rgba(255,240,200,.4)' : 'rgba(255,190,130,.45)', 2.4, [[b.x - Math.cos(a) * run, b.y - Math.sin(a) * run], [b.x, b.y]]);
      oval(g, '#fff6dc', b.x, b.y, 2.6, 1.3, a);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const u = (rt - s.at) / 260;
      if (u > 1) {
        sparks.splice(i, 1);
        continue;
      }
      light(g, '255,220,150', s.x, s.y, 10 + u * 8, 0.6 * (1 - u));
      for (let k = 0; k < 5; k++) line(g, `rgba(255,214,140,${(0.8 * (1 - u)).toFixed(3)})`, 0.7, [[s.x, s.y], [s.x + Math.cos(k * 1.3) * (4 + u * 14), s.y + Math.sin(k * 1.3) * (4 + u * 14)]]);
    }
  }
  function drawSplashes(g) {
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      const u = (rt - s.at) / 1400;
      if (u > 1) {
        splashes.splice(i, 1);
        continue;
      }
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + (k - 4) * 0.22;
        const d = u * (60 + (k % 3) * 20);
        oval(g, `rgba(170,196,210,${(0.6 * (1 - u)).toFixed(3)})`, s.x + Math.cos(a) * d, LR.WATER + Math.sin(a) * d * 1.4 + 300 * u * u, 1.2, 2);
      }
      g.strokeStyle = `rgba(170,196,210,${(0.5 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(s.x, LR.WATER, 6 + u * 40, 1 + u * 4, 0, 0, TAU);
      g.stroke();
    }
  }

  return {
    floors: tallyFloors,
    step,
    cam,
    hitAgo: () => rt - hitAt,
    // For browser-tests/tally-run.mjs.
    debug: () => ({ mode, beat: beat?.k ?? null, pin: lock.i, unlocked: vault.unlocked, sed: sed.mode, pv: lock.pins[Math.min(lock.i, PIN_N - 1)] }),
    locked: () => !!beat || busy(),
    // Behind you: the room, the cart and its chest, the vault, Seddy, the two men, what flew.
    drawBack(g, now, px) {
      if (!room || room.px !== px) room = { ...bakeTally(px), px };
      g.drawImage(room.c, room.box[0], room.box[1], room.box[2], room.box[3]);
      // The vault is in the wall: nothing of it below the gallery's back edge (2.5D, Nov 22: the deck's top runs in front of the wall).
      g.save();
      g.beginPath();
      g.rect(LR.VAULT[0] - 120, LR.VAULT[1] - 200, 240, 200 + LR.GAL[2] + TB - LR.VAULT[1]);
      g.clip();
      drawVault(g, now, { ...vault, items: { jacket: !vault.taken, pack: !vault.taken, coins: !vault.taken }, pins: lock.pins, set: lock.set });
      g.restore();
      drawSeddy(g, now);
      opts.cart(g, LR.CART);
      drawChest(g, LR.CHEST[0], LR.CHEST[1], chest.open, !chest.taken, now);
      for (const m of guards) man(g, m, now);
      drawSplashes(g);
    },
    // Over you, under the light: the gallery's front posts, the crate while you're below its top (Dec 8), the rail. Then winery.js
    // multiplies the light maps (`relight`) over the room and everyone in it. you: your body ({ y }, feet).
    drawRail(g, you) {
      if (!room) return;
      drawTallyFront(g, you?.y ?? 0);
      drawTallyRail(g);
    },
    relight(g) {
      if (room) relightTally(g);
    },
    // After the light: the lamps and their beams, the rounds, the dust, the "!" over the men who've seen you.
    drawLit(g, now, camC) {
      if (!room) return;
      const [lx, ly] = drawTallyLamps(g, now, lanternA);
      lampBeam(g, lx, ly + 8, -ly - 8, 0.09, now, -lanternA, 1.3);
      lampBeam(g, -250, LR.GAL[2] + 22, -LR.GAL[2] - 22, 0.07, now, 0, 0.8);
      lampBeam(g, LR.VLAMP[0], LR.VLAMP[1] + 7, LR.GAL[2] - LR.VLAMP[1] - 7, 0.06, now, 0, 0.6);
      drawBullets(g);
      drawTallyAir(g, now, camC);
      if (mode === 'fight' && rt - alertAt < SPOT_MS) for (const m of guards) if (!m.gone) spotted(g, m.x, m.y - 66, rt - alertAt);
      // The lock's close-up: the pin you're on lit, the line glinting when it's near.
      if (beat?.k === 'lock') {
        const i = lock.i;
        const sx = LR.VAULT[0] + 12 - 11 + (i + 0.5) * (22 / PIN_N);
        const near = 1 - Math.min(1, Math.abs(lock.pins[i] - 0.5) / 0.3);
        light(g, '255,214,120', sx, LR.VAULT[1] + 12, 5, 0.25 + 0.35 * near);
      }
    },
    // Over the finished frame (world space after post): bubbles over whoever speaks.
    hud(g, view, K, c) {
      const B = K.B;
      if (!B) return;
      const at = (x, y) => [B.view.l + B.e / B.q + B.s * (DW / 2 + (x - c.x) * c.z), B.view.t + B.f / B.q + B.s * (DH / 2 + (y - c.y) * c.z)];
      if (said && heard) {
        const [x, y] = said.from();
        const p = at(x, y - 10);
        const age = rt - said.at;
        drawBubble(g, said.text, said.who, p[0], p[1], view, Math.min(1, age / 120, (readMs(said.text) + 150 - age) / 200), age);
      }
      if (downAt >= 0) {
        g.fillStyle = `rgba(0,0,0,${clamp01((rt - downAt) / 600).toFixed(3)})`;
        g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
      }
    },
    // What to press, for winery.js's prompt.
    prompt(me) {
      if (beat?.k === 'lock') return PHONE ? [['', 'Tap when the mark meets the line']] : [['J', 'Stop the pin'], ['K', 'Step back']];
      if (beat) return null;
      if (atChest(me)) return PHONE ? [['', 'Tap to open the chest']] : [['J', 'Open the chest']];
      if (atSeddy(me)) return PHONE ? [['', 'Tap to talk']] : [['J', 'Talk']];
      if (atVault(me)) {
        if (vault.unlocked) return PHONE ? [['', 'Tap to open the vault']] : [['J', 'Open the vault']];
        if (sed.mode === 'none') return PHONE ? [['', 'Tap to work the lock']] : [['J', 'Work the lock']];
      }
      return null;
    },
  };
}
// The "!" over a man who's seen you: it pops up, holds, and fades.
function spotted(g, x, y, age) {
  const pop = Math.min(1, age / 120);
  const s = 0.6 + 0.4 * pop + 0.15 * Math.sin(Math.min(1, age / 240) * Math.PI);
  g.save();
  g.globalAlpha = Math.min(1, (SPOT_MS - age) / 250);
  g.translate(x, y);
  g.scale(s, s);
  g.font = '900 15px Sora, system-ui, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 3;
  g.strokeStyle = '#141210';
  g.strokeText('!', 0, 0);
  g.fillStyle = '#fff1b8';
  g.fillText('!', 0, 0);
  g.restore();
}
