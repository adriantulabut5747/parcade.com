// A boss's entrance, played before the face-off (Adrian, Nov 6). Area 2 first. You leap in from off the left side of the screen, a double jump
// that only just makes it: your hands catch the lip of the middle-left ledge, pebbles break off, one hand slips, you pull up and walk to your spot.
// Then Ken's net line bites the cliff on the far right, he swings in from off the right side, lets go, flips and lands on the middle-right ledge,
// his title card slams in, and only then do the lines start. Movie bars frame all of it, the camera follows the action, birds cross the sky.
// The room underneath runs as usual: both fighters really stand on their spots (`start` on the fight). This draws them elsewhere until they arrive.
// It plays every time (Adrian's call); K skips it with the lines.
import { drawHero, outlined, silhouetteSprite, stampHero, stamp, sprite, INK } from './heroes.js';
import { ANGLER, HANDLER, LASER_OVER, MAE, MAPS, BOURBON, NINJA, POACHER, SHADE, TRAPPER, W, laserRows } from './sim.js';
import { kalpeEntrance } from './duel.js';
import { riseEntrance } from './rise.js';
import { perchEntrance } from './perch.js';
import { mossriseEntrance } from './mossrise.js';
import { LIFT, setWalkProps, spyglass } from './workbench.js';
import { CAR, carRopes, drawCar, lintelUnder } from './worklift.js';
import { O, airPose, stand } from './sniper.js';
import { BUFF as BUFF_W } from './william.js';
import { DZ, onPlane, pr } from './depth.js';
import { HUSH_CANDLES, LAVA_Y, WORK_DOOR, drawBat, drawCandleFlames, groveSlab, setCandles, startle } from './art.js';
import { DODGE_X } from './campaign.js';
import * as Fx from './fx.js';
import * as Shroud from './shroud.js';
import * as Mech from './mech.js';
import { play, setBeds, setSong, setSongLevel } from './audio.js';
// Last: loading it earlier pulled audio.js ahead of art.js and broke an import loop through rootwater.js.
import { fisheryEntrance } from './fishfilm.js';
import { freightEntrance } from './hoistfilm.js';
export { drawJam } from './hoistfilm.js';

const ease = (u) => u * u * (3 - 2 * u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
// A fighter's y is their feet; effects are placed at the middle of the body, this far above.
const BODY = 18;

// Timings, in ms from the start.
const BARS_IN = 450;
const LEAP = [250, 1150];
const SLIP = [1380, 1560];
const PULL = [1650, 2150];
const VAULT = [2150, 2450];
const WALK = [2550, 2950];
const STAND = 2950;
const LINE = [3050, 3330];
const SWING = [3330, 4450];
const FLIP = [4450, 4950];
const LAND = 4950;
const CARD = 5050;
const BACK = [5200, 6000];
const DONE = 6800;

// Ken's swing, on a long line hooked somewhere above the top of the screen (Adrian, Nov 6: a claw biting thin air looked wrong, so only the rope shows).
// He comes in from off the right edge, swings low past the end of his ledge, and lets go rising to the left, a hop and a flip from his spot.
const ANCHOR = { x: 940, y: -80 };
const ROPE = 290;
const FROM = 1.2;
const TO = -0.31;
const ROPE_COLOR = '#c9b390';
// His hand on the line, and his feet below it along the line.
const handAt = (a) => ({ x: ANCHOR.x + Math.sin(a) * ROPE, y: ANCHOR.y + Math.cos(a) * ROPE });
const feetAt = (a) => {
  const h = handAt(a);
  return { x: h.x + Math.sin(a) * 44, y: h.y + Math.cos(a) * 44 };
};

// One builder per boss. Each returns the same set of calls, so the page doesn't care whose entrance it is.
// Rods the Angler's is "The Fishery" since Nov 28 (fishfilm.js); his old one (rodsEntrance below, the fall into the grotto) is unused.
// Kalpe's, "The Duel", is its own file (duel.js).
// Ken's is "Second Swing" on his Rise since Nov 21 (rise.js); his old one (kenEntrance below, the leap up and the net lesson) is unused.
// Emman's is "The Perch" in his Kill Pit since Nov 24 (perch.js); his old one (emmanEntrance below, the ghillie) is unused.
// Bourbon's is "The Floor Is His" in Area 9's last hall since Nov 26 (mossrise.js); his old one (bourbonEntrance below) is unused.
const ENTRANCES = { [TRAPPER]: riseEntrance, [POACHER]: perchEntrance, [ANGLER]: fisheryEntrance, [BOURBON]: mossriseEntrance, [SHADE]: shadeEntrance, [HANDLER]: williamEntrance, [MAE]: maeEntrance, [NINJA]: kalpeEntrance };
export const hasEntrance = (hero) => !!ENTRANCES[hero];
// met: you've faced this boss before, for a boss whose entrance has a short cut for rematches. name: what your subtitles say.
// Mech William shares William's hero, so his own entrance goes by the stop.
// Dec 10 (Adrian): "Suit Up" (mechEntrance below, unused) gave way to "Freight", the elevator he attacks (hoistfilm.js).
export const createEntrance = (stop, you, boss, card, met = false, name) => (stop.mech ? freightEntrance : ENTRANCES[stop.hero])(stop, you, boss, card, met, name);

// A fighter drawn standing at (x, feet), turned by rot about the middle of the body, squashed by sy.
// reach: [far hand, near hand] from the feet, for a climber with no gun in hand. Drawn shape by shape, which is fine for one figure for a second.
function figure(g, o, x, feet, { f, ground = false, vx = 0, rot = 0, sy = 1, noGun = false, reach = null }) {
  g.save();
  g.translate(x, feet - BODY);
  if (rot) g.rotate(rot);
  if (sy !== 1) g.scale(1, sy);
  if (reach || noGun) drawHero(g, { ...o, alpha: 1, x: 0, y: BODY, f, noGun: true, reach });
  else {
    // The walk cycle steps by x (sniper.js stateOf), so it gets the real x; shifted back so it still turns about the body.
    g.translate(-x, 0);
    stampHero(g, { ...o, alpha: 1, x, y: BODY, f, ground, vx, label: '' });
  }
  g.restore();
}

function rope(g, a, b) {
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 4], [ROPE_COLOR, 2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
}

// One bird of a flock crossing the sky behind the arena.
function bird(g, x, y, flap, s) {
  g.strokeStyle = 'rgba(40,36,34,.75)';
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 6 * s, y - flap * 4 * s);
  g.quadraticCurveTo(x - 2.5 * s, y - 1.5 * s, x, y);
  g.quadraticCurveTo(x + 2.5 * s, y - 1.5 * s, x + 6 * s, y - flap * 4 * s);
  g.stroke();
}

// Ken's net lesson, after the face-off's first four lines (Adrian, Nov 6). From `net(now)`: he winds up and throws, the net crosses in slow motion,
// and everything freezes just short of you until you dash (`waiting`, `dodge`). Then you streak through it in a blaze of gold and it sails on into the clouds.
// Ms from the throw, and from the dodge. My numbers.
const NB = { WIND: 650, FREEZE: 2900, LINES: 1900 };
// How far the net stops short of you, and how far your dash carries you (the room moves you the same, `DODGE_X`).
const NET_SHORT = 78;
// Gold for the aura, cream for its hot core.
const AURA = '255,205,80';
const CORE = '255,246,214';

// you, boss: the room's player ids. card(show): shows or hides the title card.
function kenEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  // The near end of your ledge, the one you catch.
  const ledge = { x: 60, y: my };
  // Hanging off the end of the ledge, both hands on the lip beside your head, so the grip shows.
  const hang = { x: ledge.x - 10, feet: my + 50 };
  const leapFrom = { x: -110, feet: my + 230 };
  let start = null;
  let last = 0;
  let barsOut = null;
  const fired = new Set();
  const bits = [];
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const release = feetAt(TO);

  // ---------- The net lesson ----------
  let netAt = null;
  let dodgeAt = null;
  let youLook = null;
  const sparks = [];
  const hand = { x: hx - 20, y: hy - 30 };
  const stopAt = { x: mx + NET_SHORT, y: my - 30 };
  // The net: quick out of his hand, then slower and slower until time all but stops. After the dodge it sails on past you into the clouds.
  function netPos(now) {
    if (dodgeAt === null) {
      const u = 1 - Math.pow(1 - span(now - netAt, NB.WIND, NB.FREEZE), 2.6);
      // spin: its turn in radians, two turns on the way and only a tremble once frozen.
      return { x: mix(hand.x, stopAt.x, u), y: mix(hand.y, stopAt.y, u) - Math.sin(u * Math.PI) * 46, spin: u * 12 + Math.sin(now / 400) * 0.08, open: span(now - netAt, NB.WIND, NB.WIND + 350) };
    }
    const u = (now - dodgeAt) / 1000;
    return { x: stopAt.x - u * 520, y: stopAt.y + u * u * 260, spin: 12 + u * 16, open: 1 };
  }
  // You, mid-dodge: a snap forward through the net.
  const youX = (now) => mix(mx, mx + DODGE_X, ease(span(now - dodgeAt, 0, 150)));
  const netLook = (p) => ({ t: 28 - 3 * mix(0.35, 1, p.open) });

  function beatCamera(now, view) {
    const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
    const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
    const tb = now - netAt;
    const onKen = { x: hx - 70, y: hy - 40, z: 1.35 };
    const held = { x: (stopAt.x + mx) / 2, y: my - 40, z: 1.65 };
    if (tb < NB.WIND) return blend(home, onKen, ease(span(tb, 0, NB.WIND)));
    if (dodgeAt === null) {
      if (tb >= NB.FREEZE) return { ...held, z: held.z + Math.sin(now / 320) * 0.015 };
      const n = netPos(now);
      const chase = { x: (n.x + mx) / 2 + 30, y: my - 40, z: mix(1.2, 1.65, span(tb, NB.WIND, NB.FREEZE)) };
      return blend(onKen, chase, ease(span(tb, NB.WIND, NB.WIND + 500)));
    }
    const d = now - dodgeAt;
    const punch = { x: mx + DODGE_X, y: my - 40, z: 1.9 };
    if (d < 700) return blend(held, punch, ease(span(d, 0, 120)));
    if (d < 1500) return blend(punch, home, ease(span(d, 700, 1500)));
    return null;
  }

  // Behind the fighters: the world goes dark in the slow motion, and your afterimages trail the dash.
  function beatBack(g, now) {
    const tb = now - netAt;
    const d = dodgeAt === null ? 0 : now - dodgeAt;
    const dim = dodgeAt === null ? 0.5 * span(tb, NB.WIND, NB.FREEZE) : 0.5 * (1 - span(d, 80, 900));
    if (dim > 0) {
      g.fillStyle = `rgba(6,8,18,${dim.toFixed(3)})`;
      g.fillRect(-400, -400, 1800, 1400);
    }
    if (dodgeAt === null || !youLook || d > 600) return;
    const reach = Math.min(1, d / 140);
    for (let k = 0; k < 5; k++) {
      const x = mix(mx, mx + DODGE_X, (k / 5) * reach);
      const a = 0.5 * (1 - d / 600) * ((k + 1) / 5);
      g.fillStyle = `rgba(${AURA},${(a * 0.7).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x, my - BODY, 15, 24, 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = a;
      figure(g, youLook, x, my, { f: 1, ground: true, vx: 8 });
      g.globalAlpha = 1;
    }
    // Speed lines left behind.
    const fast = 1 - span(d, 0, 380);
    if (fast > 0) {
      g.strokeStyle = `rgba(${CORE},${(0.8 * fast).toFixed(3)})`;
      g.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const y = my - 6 - i * 7;
        const x = youX(now) - 18 - (i % 2) * 10;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 50 - i * 9, y);
        g.stroke();
      }
    }
  }

  // In front of everyone: the net and its line, a warning ring while it waits, then the aura.
  function beatFront(g, now) {
    const tb = now - netAt;
    const d = dodgeAt === null ? -1 : now - dodgeAt;
    if (tb >= NB.WIND && d < 1000) {
      const n = netPos(now);
      const line = d < 0 ? 1 : 1 - span(d, 0, 300);
      g.globalAlpha = d < 0 ? 1 : 1 - span(d, 600, 1000);
      Fx.drawNet(g, netLook(n), n.x, n.y, line > 0.05 ? { x: mix(n.x, hand.x, line), y: mix(n.y, hand.y, line) + 22 } : null, n.spin / 0.016);
      g.globalAlpha = 1;
    }
    if (dodgeAt === null && tb >= NB.FREEZE) {
      const pulse = (now / 700) % 1;
      g.strokeStyle = `rgba(${CORE},${(0.7 * (1 - pulse)).toFixed(3)})`;
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(mx, my - BODY, 26 + pulse * 26, 0, Math.PI * 2);
      g.stroke();
    }
    if (d < 0 || d > 1900) return;
    const x = d < 900 ? youX(now) : mx + DODGE_X;
    const cy = my - BODY;
    const fade = 1 - span(d, 1300, 1900);
    g.save();
    g.globalCompositeOperation = 'lighter';
    // A column of light up through you, gone in half a second.
    const pillar = 1 - span(d, 0, 600);
    if (pillar > 0) {
      for (const [w, a] of [[34, 0.12], [18, 0.2], [6, 0.45]]) {
        g.fillStyle = `rgba(${AURA},${(a * pillar).toFixed(3)})`;
        g.fillRect(x - w / 2, my - 300, w, 300);
      }
    }
    // Two shock rings.
    for (const late of [0, 110]) {
      const u = span(d, late, late + 520);
      if (u <= 0 || u >= 1) continue;
      g.strokeStyle = `rgba(${AURA},${(0.9 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 4 * (1 - u) + 1;
      g.beginPath();
      g.ellipse(x, cy, mix(14, 120, ease(u)), mix(10, 70, ease(u)), 0, 0, Math.PI * 2);
      g.stroke();
    }
    // The aura itself: tongues of gold flickering up around your body.
    const power = fade * (0.85 + 0.45 * (1 - span(d, 0, 700)));
    g.fillStyle = `rgba(${AURA},${Math.min(0.75, 0.55 * power).toFixed(3)})`;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const bx = x + Math.cos(a) * 15;
      const by = cy + Math.sin(a) * 24;
      const h = (24 + 12 * Math.sin(now / 60 + i * 1.7)) * power;
      const ox = Math.cos(a) * 0.5;
      g.beginPath();
      g.moveTo(bx - 5, by);
      g.quadraticCurveTo(bx + ox * h - 3, by - h * 0.6, bx + ox * h, by - h);
      g.quadraticCurveTo(bx + ox * h + 3, by - h * 0.6, bx + 5, by);
      g.fill();
    }
    g.fillStyle = `rgba(${CORE},${(0.22 * power).toFixed(3)})`;
    g.beginPath();
    g.ellipse(x, cy, 20, 30, 0, 0, Math.PI * 2);
    g.fill();
    for (const s of sparks) {
      g.fillStyle = `rgba(${s.c},${Math.min(1, s.life / 25).toFixed(3)})`;
      g.fillRect(s.x - s.s / 2, s.y - s.s / 2, s.s, s.s);
    }
    g.restore();
    // A white flash on the dodge itself.
    if (d < 220) {
      g.fillStyle = `rgba(255,250,235,${(0.5 * (1 - d / 220)).toFixed(3)})`;
      g.fillRect(-400, -400, 1800, 1400);
    }
  }

  // Your leap: rising all the way, slowing, and only just reaching the lip at the very top of it.
  function leapAt(t) {
    const u = span(t, ...LEAP);
    return { x: mix(leapFrom.x, hang.x, u), feet: mix(leapFrom.feet, hang.feet, 1 - (1 - u) * (1 - u)) };
  }

  function kenAt(t) {
    if (t < SWING[0] || t >= LAND) return null;
    if (t < SWING[1]) {
      const a = mix(FROM, TO, ease(span(t, ...SWING)));
      const p = feetAt(a);
      return { x: p.x, feet: p.y, rot: -a, rope: 1, a };
    }
    const u = span(t, ...FLIP);
    return { x: mix(release.x, hx, u), feet: mix(release.y, hy, u) - Math.sin(u * Math.PI) * 54, rot: mix(-TO, -TO - Math.PI * 2, ease(u)), rope: 1 - span(t, FLIP[0], FLIP[0] + 320), a: TO };
  }

  // Bits of rock knocked loose: they fall and fade.
  const pebbles = (x, y, n) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 1.6, s: 2 + Math.random() * 2.5, c: Math.random() < 0.5 ? '#6b625a' : '#9c9186', life: 90 });
  };
  const KEYS = ['gust', 'jump', 'jump2', 'grab', 'slip', 'regrab', 'pull', 'top', 'step1', 'step2', 'line', 'bite', 'swing', 'whoosh', 'flip', 'land', 'card', 'cardOff'];

  return {
    // Called by the page each frame from the start of the fight.
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      once('gust', 0, t, () => play('gust'));
      once('jump', LEAP[0], t, () => play('hop'));
      once('jump2', mix(...LEAP, 0.5), t, () => {
        const p = leapAt(mix(...LEAP, 0.5));
        Fx.trigger({ k: 'jump2', x: p.x, y: p.feet - BODY });
      });
      once('grab', LEAP[1], t, () => {
        play('grab');
        pebbles(ledge.x + 4, ledge.y + 2, 7);
        Fx.trigger({ k: 'land', x: ledge.x + 8, y: ledge.y - BODY, f: 1 });
      });
      once('slip', SLIP[0], t, () => (play('snap'), pebbles(ledge.x + 10, ledge.y + 2, 4)));
      once('regrab', SLIP[1], t, () => play('grab'));
      once('pull', PULL[0] + 150, t, () => play('hop'));
      once('top', VAULT[1], t, () => Fx.trigger({ k: 'land', x: ledge.x + 16, y: ledge.y - BODY, f: 1 }));
      once('step1', WALK[0] + 120, t, () => play('step'));
      once('step2', WALK[0] + 330, t, () => play('step'));
      once('line', LINE[0], t, () => play('line'));
      once('bite', LINE[1], t, () => play('clank'));
      once('swing', SWING[0] + 150, t, () => play('creak'));
      once('whoosh', SWING[0] + 600, t, () => play('dash'));
      once('flip', FLIP[0], t, () => play('hop2'));
      once('land', LAND, t, () => {
        play('heavyland');
        Fx.trigger({ k: 'thud', x: hx, y: hy });
        pebbles(hx, hy + 2, 8);
      });
      once('card', CARD, t, () => card(true));
      once('cardOff', DONE - 250, t, () => card(false));
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += 0.3 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (netAt !== null) {
        if (!fired.has('nthrow') && now - netAt >= NB.WIND) (fired.add('nthrow'), play('throw'), play('hum'));
        if (!fired.has('nfreeze') && now - netAt >= NB.FREEZE) (fired.add('nfreeze'), play('marked'));
        for (const s of sparks) {
          s.vy += 0.18 * k;
          s.x += s.vx * k;
          s.y += s.vy * k;
          s.life -= k;
        }
        for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].life <= 0) sparks.splice(i, 1);
      }
    },
    done: (now) => start !== null && now - start >= DONE,
    // Ken's net lesson: starts the throw, says when it's frozen waiting for your dash, takes the dash, and says when the lines can go on.
    net(now) {
      netAt ??= now;
    },
    waiting: (now) => netAt !== null && dodgeAt === null && now - netAt >= NB.FREEZE,
    dodge(now) {
      if (netAt === null || dodgeAt !== null || now - netAt < NB.FREEZE) return false;
      dodgeAt = now;
      play('dash');
      play('blink');
      play('rune');
      Fx.trigger({ k: 'jump2', x: mx, y: my - BODY });
      Fx.trigger({ k: 'land', x: mx + DODGE_X, y: my - BODY, f: 1 });
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1.5 + Math.random() * 4.5;
        sparks.push({ x: mx + DODGE_X * Math.random(), y: my - BODY + (Math.random() - 0.5) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, s: 2 + Math.random() * 3, c: Math.random() < 0.6 ? AURA : CORE, life: 40 + Math.random() * 30 });
      }
      return true;
    },
    netDone: (now) => dodgeAt !== null && now - dodgeAt >= NB.LINES,
    front(g, now) {
      if (netAt !== null) beatFront(g, now);
    },
    // Skipping jumps to the end of the entrance.
    skip(now) {
      start = Math.min(start ?? now, now - DONE);
      for (const k of KEYS) fired.add(k);
      bits.length = 0;
      sparks.length = 0;
      netAt = dodgeAt = null;
      card(false, true);
    },
    // Behind the fighters: the birds, the line and its claw, speed lines, falling pebbles.
    back(g, now) {
      if (start === null) return;
      if (netAt !== null) beatBack(g, now);
      const t = now - start;
      if (t < 5200) {
        for (let i = 0; i < 5; i++) {
          const x = -60 + (t / 5200) * 1100 + [0, -26, -40, -64, -78][i];
          const y = 110 + [0, -8, 9, -14, 4][i] + Math.sin(t / 700 + i) * 6;
          bird(g, x, y, Math.sin(t / 90 + i * 1.3), 0.9 + (i % 2) * 0.2);
        }
      }
      const k = kenAt(t);
      if (t >= LINE[0] && t < FLIP[0] + 320) {
        const from = k ? handOf(k) : feetAt(FROM);
        const reach = ease(span(t, ...LINE));
        const tip = { x: mix(from.x, ANCHOR.x, reach), y: mix(from.y, ANCHOR.y, reach) };
        const left = k ? k.rope : 1;
        rope(g, from, { x: mix(from.x, tip.x, left), y: mix(from.y, tip.y, left) });
      }
      // Speed lines trailing Ken through the fast bottom of the swing.
      if (k && t < SWING[1]) {
        const fast = Math.sin(span(t, ...SWING) * Math.PI);
        g.strokeStyle = `rgba(255,241,184,${(0.55 * fast).toFixed(2)})`;
        g.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          const y = k.feet - 10 - i * 9;
          g.beginPath();
          g.moveTo(k.x + 16 + i * 3, y);
          g.lineTo(k.x + 16 + i * 3 + 30 * fast, y - 6 * fast);
          g.stroke();
        }
      }
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 30);
        g.fillStyle = b.c;
        g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      g.globalAlpha = 1;
    },
    // Draws a fighter if the entrance still has them. Returns true when it did, so the page skips its own drawing.
    hero(g, o, id, now) {
      if (netAt !== null) {
        const tb = now - netAt;
        if (id === you) youLook = { ...o };
        if (id === boss && dodgeAt === null && tb >= NB.WIND && tb < NB.WIND + 300) o.throwing = 1 - span(tb, NB.WIND, NB.WIND + 300);
        // Drawn here through the dodge, while the room's move of you catches up.
        if (id === you && dodgeAt !== null && now - dodgeAt < 900) {
          figure(g, o, youX(now), my, { f: 1, ground: true, vx: now - dodgeAt < 150 ? 8 : 0 });
          return true;
        }
      }
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you && t < STAND) {
        if (t < LEAP[0]) return true;
        // No gun while you climb (Adrian, Nov 6): both hands reach for the lip, then hold it. It's back in your hand once you're up and walking.
        if (t < LEAP[1]) {
          const p = leapAt(t);
          figure(g, o, p.x, p.feet, { f: 1, rot: 0.12, reach: [[9, -48], [17, -52]] });
          return true;
        }
        // Hanging, swaying, one hand slipping and catching again; then up, over, a crouch, a few steps in.
        const sway = Math.sin((t - LEAP[1]) / 120) * 3 * Math.max(0, 1 - (t - LEAP[1]) / 500);
        const pull = ease(span(t, ...PULL));
        const vault = ease(span(t, ...VAULT));
        const walk = span(t, ...WALK);
        const onTop = ledge.x + 16;
        let x = hang.x + sway;
        let feet = mix(hang.feet, my + 14, pull);
        if (vault > 0) {
          x = mix(hang.x, onTop, vault);
          feet = mix(feet, my, vault) - Math.sin(vault * Math.PI) * 10;
        }
        if (walk > 0) x = mix(onTop, mx, walk);
        const crouch = t > VAULT[1] && walk === 0 ? 0.86 : 1;
        // Hands on the lip, where they caught it, until you're half way over: the arms go from stretched overhead to pushing down as you pull up.
        const slipped = t >= SLIP[0] && t < SLIP[1];
        const reach = vault < 0.5 ? [[ledge.x + 3 - x, ledge.y - 1.5 - feet], [ledge.x + 11 - x, (slipped ? ledge.y + 9 : ledge.y - 1.5) - feet]] : null;
        figure(g, o, x, feet, { f: 1, ground: vault >= 1, vx: walk > 0 && walk < 1 ? 3 : 0, sy: crouch, reach, noGun: walk === 0 });
        return true;
      }
      if (id === boss && t < LAND) {
        const k = kenAt(t);
        if (k) figure(g, o, k.x, k.feet, { f: -1, vx: -6, rot: k.rot });
        return true;
      }
      return false;
    },
    // The camera: { x, y, z } in world units, or null for the normal fight view.
    camera(now, view) {
      if (netAt !== null) return beatCamera(now, view);
      const onLedge = { x: ledge.x + 50, y: my - 40, z: 1.4 };
      if (start === null) return onLedge;
      const t = now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const onMe = { x: mx, y: my - 40, z: 1.3 };
      const hook = { x: 860, y: 160, z: 1.25 };
      const k = kenAt(t);
      const onKen = k ? { x: Math.min(k.x, 900), y: k.feet - 50, z: 1.25 } : { x: hx, y: hy - 40, z: 1.3 };
      if (t < WALK[0]) return onLedge;
      if (t < STAND) return blend(onLedge, onMe, ease(span(t, WALK[0], STAND)));
      if (t < LINE[1]) return blend(onMe, hook, ease(span(t, STAND, LINE[1])));
      if (t < SWING[0] + 250) return blend(hook, onKen, ease(span(t, LINE[1], SWING[0] + 250)));
      if (t < BACK[0]) return onKen;
      if (t < BACK[1]) return blend(onKen, home, ease(span(t, ...BACK)));
      return null;
    },
    // The movie bars, 0 to 1. They stay through the face-off and leave when the fight starts.
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// Where Ken's hand is on the line: up from his feet along it.
function handOf(k) {
  return { x: k.x - Math.sin(k.a) * 44, y: k.feet - Math.cos(k.a) * 44 };
}

// Bars across the top and bottom of the screen, in screen space. Every cutscene has them (Adrian, Nov 6).
// A phone's films have no bars (Adrian, Nov 23): client.js turns them off while one plays.
let noBars = false;
export const setNoBars = (on) => (noBars = on);
// Dec 16 (the map card stills, `&still`): a card is the picture alone, no movie bars.
const STILL_BARS = typeof location !== 'undefined' && new URLSearchParams(location.search).has('still');
export function drawBars(g, view, amount) {
  if (amount <= 0 || noBars || STILL_BARS) return;
  const h = view.h * 0.1 * amount;
  g.fillStyle = '#060708';
  g.fillRect(view.l - 40, view.t - 40, view.w + 80, h + 40);
  g.fillRect(view.l - 40, view.t + view.h - h, view.w + 80, h + 40);
}

// ---------- Emman's entrance (Adrian, Nov 6: "the ghillie") ----------
// You leap up out of the trees onto the middle-left ledge and step to your spot. A twig snaps under your boot; the crows go up off the hollow floor.
// The camera follows your eyes across to his ledge, where a heap of pine boughs has been lying all along. It shivers, and Emman stands up out of it,
// boughs and needles sliding off him. Then he throws a bear trap onto each bottom floor, far left, middle, then the one under him, one by one
// (Adrian's change, Nov 6). They're the real traps the fight starts with (`traps` on the fight), so this only draws them until it starts.

const E = {
  LEAP: [200, 850],
  WALK: [1050, 1450],
  SNAP: 1500,
  BIRDS: 1650,
  PAN: [1900, 2600],
  STIR: [2600, 3100],
  RISE: [3100, 3600],
  SHED: [3450, 4100],
  THROWS: [
    [4150, 4600],
    [4750, 5150],
    [5300, 5650],
  ],
  CARD: 5800,
  BACK: [5950, 6750],
  DONE: 7500,
};

// A heap of pine boughs, the size of a crouching man. rise lifts it with him, shake jitters it.
function boughHeap(g, x, feet, rise, shake, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x + shake, feet - rise);
  const piles = [[-30, -6, 20, 0.2], [26, -5, 19, -0.3], [-14, -14, 24, -0.1], [12, -16, 22, 0.25], [-2, -28, 22, 0], [-20, -24, 16, -0.5], [20, -26, 15, 0.5], [0, -40, 15, 0.1]];
  for (const [px, py, s, a] of piles) {
    g.save();
    g.translate(px, py);
    g.rotate(a);
    const bough = () => {
      g.beginPath();
      g.moveTo(-s, 4);
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        g.lineTo(-s + u * s * 2, (k % 2 ? -s * 0.55 : -s * 0.3) * Math.sin(u * Math.PI) + 4);
      }
      g.lineTo(s, 6);
      g.quadraticCurveTo(0, 10, -s, 6);
      g.closePath();
    };
    bough();
    g.fillStyle = '#1b3a2a';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    g.strokeStyle = '#3f7550';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let k = -2; k <= 2; k++) {
      g.moveTo(k * s * 0.3, 2);
      g.lineTo(k * s * 0.38 + 3, -s * 0.32);
    }
    g.stroke();
    g.restore();
  }
  g.restore();
}

function emmanEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const spots = stop.traps.map(([x, y]) => ({ x, y }));
  const lands = { x: 145, feet: my };
  const from = { x: -90, feet: my + 60 };
  const hand = { x: hx - 12, y: hy - 30 };
  let start = null;
  let last = 0;
  let barsOut = null;
  const fired = new Set();
  const bits = [];
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const scatter = (x, y, n, colors, up = 1.6, spread = 14) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * up, s: 2 + Math.random() * 2.5, c: colors[i % colors.length], life: 80 + Math.random() * 30, spin: Math.random() * 6 });
  };
  // Trap i at time t: flying from his hand, or set where it landed. A far throw goes higher.
  function trapAt(i, t) {
    const [a, b] = E.THROWS[i];
    if (t < a) return null;
    const to = spots[i];
    if (t >= b) return { ...to, set: true };
    const u = span(t, a, b);
    return { x: mix(hand.x, to.x, u), y: mix(hand.y, to.y, u) - Math.sin(u * Math.PI) * (60 + Math.abs(hand.x - to.x) * 0.22), set: false, spin: u * 9 };
  }
  const KEYS = ['jump', 'land', 'step1', 'step2', 'snap', 'birds', 'rustle1', 'rustle2', 'stand', 'shed', 'throw0', 'throw1', 'throw2', 'bite0', 'bite1', 'bite2', 'card', 'cardOff'];

  return {
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      once('jump', E.LEAP[0], t, () => play('hop'));
      once('land', E.LEAP[1], t, () => {
        play('step');
        Fx.trigger({ k: 'land', x: lands.x, y: my - BODY, f: 1 });
      });
      once('step1', E.WALK[0] + 140, t, () => play('step'));
      once('step2', E.WALK[0] + 340, t, () => play('step'));
      once('snap', E.SNAP, t, () => {
        play('snap');
        scatter(mx + 6, my, 6, ['#6a4a2c', '#a07a4c'], 2.2, 10);
      });
      once('birds', E.BIRDS, t, () => {
        play('flock');
        startle(now);
      });
      once('rustle1', E.STIR[0] + 60, t, () => play('rustle'));
      once('rustle2', E.STIR[0] + 330, t, () => play('rustle'));
      once('stand', E.RISE[0], t, () => (play('rustle'), scatter(hx, hy - 20, 10, ['#1b3a2a', '#3f7550', '#6f9a45'], 2.4, 50)));
      once('shed', E.SHED[0] + 150, t, () => {
        play('rustle');
        scatter(hx, hy - 40, 26, ['#1b3a2a', '#3f7550', '#6f9a45', '#b48a52'], 1.5, 60);
      });
      E.THROWS.forEach(([a, b], i) => {
        once(`throw${i}`, a, t, () => play('throw'));
        once(`bite${i}`, b, t, () => {
          play('clank');
          play(i === 2 ? 'heavyland' : 'snap');
          Fx.trigger({ k: 'land', x: spots[i].x, y: spots[i].y - 6, f: 1 });
          scatter(spots[i].x, spots[i].y, 7, ['#6b625a', '#9c9186'], 2.2, 24);
        });
      });
      once('card', E.CARD, t, () => card(true));
      once('cardOff', E.DONE - 250, t, () => card(false));
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += 0.22 * k;
        b.vx *= 0.99;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= E.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - E.DONE);
      for (const k of KEYS) fired.add(k);
      bits.length = 0;
      card(false, true);
    },
    // Behind the fighters: the traps in the air and set, until the fight's own take over, and everything falling.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      if (barsOut === null) {
        for (let i = 0; i < spots.length; i++) {
          const trap = trapAt(i, t);
          if (!trap) continue;
          if (trap.set) Fx.drawTrap(g, { t: 999, g: true }, trap.x, trap.y, false, now);
          else {
            g.save();
            g.translate(trap.x, trap.y);
            g.rotate(Math.sin(trap.spin) * 0.5);
            Fx.drawTrap(g, { t: 999, g: false }, 0, 6, false, now);
            g.restore();
          }
        }
      }
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 30);
        g.fillStyle = b.c;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.spin + b.life * 0.05);
        g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        g.restore();
      }
      g.globalAlpha = 1;
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you && t < E.WALK[1]) {
        if (t < E.LEAP[0]) return true;
        if (t < E.LEAP[1]) {
          const u = span(t, ...E.LEAP);
          figure(g, o, mix(from.x, lands.x, u), mix(from.feet, lands.feet, u) - Math.sin(u * Math.PI) * 70, { f: 1, vx: 6, rot: mix(0.25, 0, u) });
          return true;
        }
        const walk = span(t, ...E.WALK);
        const crouch = t < E.LEAP[1] + 180 ? 0.84 : 1;
        figure(g, o, mix(lands.x, mx, walk), my, { f: 1, ground: true, vx: walk > 0 && walk < 1 ? 2 : 0, sy: crouch });
        return true;
      }
      // The twig: you flinch, crouching a little, and stay low until the boughs move.
      if (id === you && t < E.STIR[0]) {
        figure(g, o, mx, my, { f: 1, ground: true, sy: t > E.SNAP && t < E.SNAP + 160 ? 0.9 : 1 });
        return true;
      }
      if (id === boss && t < E.SHED[1]) {
        const shake = t >= E.STIR[0] && t < E.STIR[1] ? Math.sin(t / 22) * 2.4 * Math.sin(span(t, ...E.STIR) * Math.PI * 2) : 0;
        const rise = ease(span(t, ...E.RISE));
        if (rise > 0) {
          // Up out of the heap: only what's above the ledge shows.
          g.save();
          g.beginPath();
          g.rect(hx - 60, hy - 120, 120, 120);
          g.clip();
          figure(g, o, hx, hy + (1 - rise) * 40, { f: -1, ground: true });
          g.restore();
        }
        // The boughs slide off him and down onto the ledge, and only then fade.
        const shed = ease(span(t, ...E.SHED));
        g.save();
        g.beginPath();
        g.rect(hx - 80, hy - 160, 160, 164);
        g.clip();
        boughHeap(g, hx, hy, rise * 34 - shed * 44, shake, 1 - clamp01((shed - 0.65) / 0.35));
        g.restore();
        return true;
      }
      // A little lean into each throw.
      if (id === boss && t < E.THROWS[2][1] + 200) {
        const lean = E.THROWS.reduce((m, [a]) => Math.max(m, 1 - Math.abs(t - a - 60) / 200), 0);
        figure(g, o, hx, hy, { f: -1, ground: true, rot: -lean * 0.18 });
        return true;
      }
      return false;
    },
    camera(now, view) {
      const onMe = { x: 110, y: my - 50, z: 1.45 };
      if (start === null) return onMe;
      const t = now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const close = { x: mx + 20, y: my - 40, z: 1.7 };
      const onHeap = { x: hx - 40, y: hy - 50, z: 1.55 };
      // Wide enough for all three floors he throws at.
      const wide = { x: 500, y: 330, z: 1.08 };
      if (t < E.SNAP) return onMe;
      if (t < E.PAN[0]) return blend(onMe, close, ease(span(t, E.SNAP, E.SNAP + 250)));
      if (t < E.PAN[1]) return blend(close, onHeap, ease(span(t, ...E.PAN)));
      if (t < E.THROWS[0][0]) return onHeap;
      if (t < E.BACK[0]) return blend(onHeap, wide, ease(span(t, E.THROWS[0][0], E.THROWS[0][0] + 500)));
      if (t < E.BACK[1]) return blend(wide, home, ease(span(t, ...E.BACK)));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// ---------- Rods' entrance (Adrian, Nov 6: the floor at the end of Area 7 caves in and you fall into his grotto) ----------
// The roof rumbles and splits on the left. You come down through it with the rubble, land hard on the left shelf and get up.
// The camera finds him across the water on the right shelf, his back to you and his lantern hanging off the rod. He turns,
// casts his hook straight across the grotto into the rock at your feet, reels it home, and his card slams in.

const R = {
  RUMBLE: 0,
  SPLIT: 500,
  FALL: [900, 1450],
  LAND: 1450,
  STIR: 2150,
  UP: [2450, 3050],
  PAN: [3150, 3750],
  TURN: 3950,
  CAST: [4200, 4550],
  REEL: [4800, 5200],
  CARD: 5300,
  BACK: [5450, 6150],
  DONE: 6850,
};
// Flat on your back, head to the left: three quarters of a turn from standing, the way the fall spins you.
const LYING = Math.PI * 1.5;
// Lying down, the middle of the body sits this much lower than standing.
const LIE_DROP = 9;

function rodsEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  // Where the hook bites: the rock just in front of your boots.
  const bite = { x: mx + 44, y: my - 6 };
  const crack = { x: mx, y: 40 };
  let start = null;
  let last = 0;
  let barsOut = null;
  const fired = new Set();
  const bits = [];
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const rubble = (x, y, n, spread = 14, up = 1.6) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * up, s: 2 + Math.random() * 4, c: ['#2a3533', '#5d6b66', '#9aa8a0'][i % 3], life: 110 });
  };
  // The hook's flight: out fast in a flat arc, then back slower.
  function hookAt(t) {
    const hand = { x: hx - 14, y: hy - 28 };
    if (t < R.CAST[0] || t >= R.REEL[1]) return null;
    if (t < R.CAST[1]) {
      const u = ease(span(t, ...R.CAST));
      return { x: mix(hand.x, bite.x, u), y: mix(hand.y, bite.y, u) - Math.sin(u * Math.PI) * 40, f: -1 };
    }
    if (t < R.REEL[0]) return { ...bite, f: -1 };
    const u = ease(span(t, ...R.REEL));
    return { x: mix(bite.x, hand.x, u), y: mix(bite.y, hand.y, u) - Math.sin(u * Math.PI) * 20, f: -1 };
  }
  const KEYS = ['rumble', 'split', 'fall', 'land', 'stir', 'up', 'up2', 'turn', 'cast', 'bite', 'reel', 'card', 'cardOff'];

  return {
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      once('rumble', R.RUMBLE, t, () => (play('rumble'), Fx.trigger({ k: 'crack', x: crack.x, y: crack.y })));
      once('split', R.SPLIT, t, () => (play('crack'), rubble(crack.x, crack.y, 8)));
      once('fall', R.FALL[0], t, () => (play('crumble'), rubble(crack.x, crack.y, 16, 40, 0.5)));
      once('land', R.LAND, t, () => {
        play('heavyland');
        Fx.trigger({ k: 'crumble', x: mx, y: my });
        rubble(mx, my + 2, 10);
      });
      once('stir', R.STIR, t, () => rubble(mx - 10, my, 3, 10, 0.8));
      once('up', R.UP[0], t, () => play('step'));
      once('up2', R.UP[1] - 100, t, () => play('step'));
      once('turn', R.TURN, t, () => play('hop'));
      once('cast', R.CAST[0], t, () => play('line'));
      once('bite', R.CAST[1], t, () => (play('clank'), rubble(bite.x, bite.y + 6, 8)));
      once('reel', R.REEL[0], t, () => play('creak'));
      once('card', R.CARD, t, () => card(true));
      once('cardOff', R.DONE - 250, t, () => card(false));
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += 0.3 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > 520) bits.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= R.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - R.DONE);
      for (const k of KEYS) fired.add(k);
      bits.length = 0;
      card(false, true);
    },
    // Behind the fighters: light through the split in the roof, the hook and its line, the rubble.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      if (t >= R.SPLIT && t < R.UP[1]) {
        g.fillStyle = `rgba(255,226,160,${(0.18 * (1 - span(t, R.LAND, R.UP[1]))).toFixed(3)})`;
        g.beginPath();
        g.moveTo(crack.x - 18, crack.y);
        g.lineTo(crack.x + 18, crack.y);
        g.lineTo(crack.x + 50, my);
        g.lineTo(crack.x - 40, my);
        g.closePath();
        g.fill();
      }
      const h = hookAt(t);
      if (h) Fx.drawHook(g, h, h.x, h.y, { x: hx - 10, y: hy });
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 30);
        g.fillStyle = b.c;
        g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      g.globalAlpha = 1;
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you && t < R.UP[1]) {
        if (t < R.FALL[0]) return true;
        if (t < R.LAND) {
          // Falling with the rubble, turning over on the way down and landing flat on your back.
          const u = span(t, R.FALL[0], R.LAND);
          figure(g, o, mx, mix(crack.y - 20, my + LIE_DROP, u * u), { f: 1, rot: u * LYING });
          return true;
        }
        if (t < R.UP[0]) {
          // Flat out: a small bounce off the rock, then still, then a stir before getting up.
          const bounce = Math.max(0, Math.sin(span(t, R.LAND, R.LAND + 220) * Math.PI)) * 5;
          const stir = t > R.STIR ? Math.sin((t - R.STIR) / 70) * 0.05 * (1 - span(t, R.STIR, R.UP[0])) : 0;
          figure(g, o, mx, my + LIE_DROP - bounce, { f: 1, ground: true, rot: LYING + stir });
          return true;
        }
        // Up onto an elbow, then onto your feet, a bit unsteady.
        const up = ease(span(t, ...R.UP));
        figure(g, o, mx, mix(my + LIE_DROP, my, up), { f: 1, ground: true, rot: mix(LYING, Math.PI * 2, up), sy: mix(0.86, 1, span(t, R.UP[1] - 150, R.UP[1])) });
        return true;
      }
      // His back to you until he turns.
      if (id === boss && t < R.TURN) {
        figure(g, o, hx, hy, { f: 1, ground: true });
        return true;
      }
      return false;
    },
    camera(now, view) {
      const onFall = { x: mx + 60, y: 170, z: 1.35 };
      if (start === null) return onFall;
      const t = now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const onMe = { x: mx + 30, y: my - 40, z: 1.55 };
      const onHim = { x: hx - 30, y: hy - 50, z: 1.5 };
      const wide = { x: 480, y: 250, z: 1.08 };
      if (t < R.LAND) return blend(onFall, onMe, ease(span(t, R.FALL[0], R.LAND)));
      if (t < R.PAN[0]) return onMe;
      if (t < R.PAN[1]) return blend(onMe, onHim, ease(span(t, ...R.PAN)));
      if (t < R.CAST[0]) return onHim;
      if (t < R.BACK[0]) return blend(onHim, wide, ease(span(t, R.CAST[0], R.CAST[1] + 100)));
      if (t < R.BACK[1]) return blend(wide, home, ease(span(t, ...R.BACK)));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// ---------- Bourbon's entrance (Adrian, Nov 6: his idea, the floor that rebuilds itself) ----------
// You walk in along one long mossy floor across the whole grove, looking for something. The stone in front of you cracks and drops into the water.
// Everything goes quiet, one beam of sun breaks through the canopy onto the far right, and he comes down out of the trees in it, in slow motion,
// and lands on one knee. The rest of the floor breaks under the blow. He rises, the old marks on him light up, and he raises the grove: slabs come up
// out of the water and fly into place one by one until it's the grove you fight in. The page draws the arena without its slabs (`bare`) until the
// last one locks, and these are the same slab sprites the arena is baked from, so nothing jumps when it swaps back.

const M = {
  WALK1: [300, 1300],
  LOOK: [1300, 1950],
  WALK2: [1950, 2550],
  CRACK: [2550, 3050],
  BACKSTEP: [2850, 3250],
  ASK: [3150, 4300],
  FALL_A: 3050,
  HUSH: [3600, 4100],
  BEAM: [3900, 4600],
  HUM: 3950,
  DROP: [4600, 6000],
  IMPACT: 6000,
  RISE: [6700, 7500],
  RUNES: 7100,
  BUILD: 7900,
  // Adrian, Nov 6: the rebuild felt too fast, "really really slow, like magic", about 2 s longer. It was 240 and 950.
  STAGGER: 420,
  FLY: 2200,
  LIGHT: [12200, 12800],
  CARD: 12300,
  DONE: 13350,
};
// The descent: fast out of the canopy, slow motion through the beam, fast again for the last stretch.
const SLOW = [M.DROP[0] + 260, M.DROP[0] + 1140];
const SLOW_RATE = 0.22;
// A falling slab's pull, in px/s².
const DROP_G = 940;
// The long floor you walk in on, from well off the left of the screen to well off the right.
const FLOOR_FROM = -260;
const FLOOR_TO = 1220;
const MOSS = ['#2f6b2a', '#4f8f3a', '#86c25a', '#1b4f32'];
const RUNE = '#9dff8a';

const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const centre = (pl) => ({ x: pl.x + pl.w / 2, y: pl.y + 10 });

// A hand: his fist on the stone, and his hands raised over the grove.
function fist(g, x, y) {
  g.fillStyle = '#7a6a54';
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(x, y, 3.4, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

// One of his old marks: a stem with two branches, like his horns.
function rune(g, x, y, s, alpha) {
  if (alpha <= 0) return;
  g.save();
  g.strokeStyle = RUNE;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y + s);
  g.lineTo(x, y - s);
  g.moveTo(x, y - s * 0.1);
  g.lineTo(x - s * 0.7, y - s);
  g.moveTo(x, y - s * 0.1);
  g.lineTo(x + s * 0.7, y - s);
  // A wide faint stroke under a thin one makes the glow (shadowBlur cost too much).
  g.globalAlpha = alpha * 0.3;
  g.lineWidth = 4.5;
  g.stroke();
  g.globalAlpha = alpha;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

function bourbonEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const { platforms } = MAPS[stop.map];
  // The long floor is the middle row with everything between and beyond it filled in, running off both sides of the screen
  // (Adrian, Nov 6: no walking on air). The fillers are what breaks away.
  const row = platforms.filter((p) => p.y === my).sort((a, b) => a.x - b.x);
  const ends = [{ x: FLOOR_FROM, w: 0 }, ...row, { x: FLOOR_TO, w: 0 }];
  const gaps = ends
    .slice(1)
    .map((p, i) => ({ x: ends[i].x + ends[i].w, y: my, w: p.x - ends[i].x - ends[i].w }))
    .filter((p) => p.w > 0);
  // The gap right in front of you goes first; the rest under his landing.
  const first = gaps.findIndex((p) => p.x === row[0].x + row[0].w);
  const falls = gaps.map((pl, i) => ({
    pl,
    at: i === first ? M.FALL_A : M.IMPACT + 260,
    crack: i === first ? M.CRACK : [M.IMPACT + 40, M.IMPACT + 120],
    spin: i % 2 ? -0.7 : 0.8,
  }));
  // Everything else comes up out of the water, bottom row first, top slab last. Side slabs come up from the far side and cross over.
  const rising = platforms
    .filter((p) => p.y !== my)
    .sort((a, b) => b.y - a.y || a.x - b.x)
    .map((pl, i) => {
      const to = centre(pl);
      const from = { x: Math.abs(to.x - 480) < 40 ? to.x : 960 - to.x, y: LAVA_Y + 40 };
      const via = { x: (from.x + to.x) / 2, y: Math.min(pl.y - 120, 300) - i * 12 };
      const start = M.BUILD + i * M.STAGGER;
      return { pl, to, from, via, start, lock: start + M.FLY, spin: (from.x < to.x ? 1 : -1) * Math.PI * 2 * (i % 3 === 2 ? -1 : 1) };
    });
  const lastLock = Math.max(...rising.map((s) => s.lock));
  // The beam slants down from the canopy onto his ledge, and he comes down the middle of it.
  const TOP = { x: hx - 90, y: -200 };
  const inBeam = (feet) => mix(TOP.x, hx, span(feet, TOP.y, hy));
  // Cracks across each breaking slab, as a zigzag drawn out from your side.
  const crackLines = gaps.map((pl, k) => {
    const r = rng(77 + k * 31);
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([pl.x + 4 + ((pl.w - 8) * i) / 6, pl.y + 3 + r() * 12]);
    return pts;
  });
  const r0 = rng(4242);
  const flies = Array.from({ length: 10 }, () => ({ x: 60 + r0() * 840, y: 150 + r0() * 240, p: r0() * 6 }));
  const motes = Array.from({ length: 14 }, () => ({ u: r0(), side: r0() - 0.5, p: r0() * 6, s: 1.2 + r0() * 1.4 }));
  const leafFall = Array.from({ length: 6 }, () => ({ u: r0(), side: r0() - 0.5, p: r0() * 6 }));
  const flock = Array.from({ length: 10 }, (_, i) => ({ x: 80 + i * 88 + r0() * 30, y: 80 + r0() * 120, sx: 140 + r0() * 120, sy: 110 + r0() * 90, p: r0() * 6 }));

  let start = null;
  let last = 0;
  let barsOut = null;
  let skipped = false;
  // Firefly time stops in the hush; beam time crawls in the slow motion.
  let ft = 0;
  let mt = 0;
  let leafEvery = 0;
  const fired = new Set();
  const bits = [];
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      if (!skipped) fn();
    }
  };
  const scatter = (x, y, n, colors, { up = 1.6, spread = 14, grav = 0.3, life = 90, s = 2.5 } = {}) => {
    for (let i = 0; i < n; i++)
      bits.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * up, s: 1.5 + Math.random() * s, c: colors[i % colors.length], life, grav, spin: Math.random() * 6 });
  };
  const rate = (t) => (t >= SLOW[0] && t < SLOW[1] ? SLOW_RATE : 1);
  const hush = (t) => ease(span(t, ...M.HUSH)) * (1 - ease(span(t, ...M.LIGHT)));
  const beam = (t) => ease(span(t, ...M.BEAM)) * (1 - ease(span(t, ...M.LIGHT)));

  // Where you stop, just short of the first crack.
  const edge = row[0].x + row[0].w - 12;
  function youAt(t) {
    if (t < M.WALK1[1]) return { x: mix(-40, 80, span(t, ...M.WALK1)), f: 1, vx: t > M.WALK1[0] ? 2 : 0 };
    if (t < M.LOOK[1]) return { x: 80, f: t > M.LOOK[0] + 120 && t < M.LOOK[1] - 230 ? -1 : 1, vx: 0 };
    if (t < M.WALK2[1]) return { x: mix(80, edge, span(t, ...M.WALK2)), f: 1, vx: 2 };
    if (t < M.BACKSTEP[0]) return { x: edge, f: 1, vx: 0 };
    return { x: mix(edge, mx, ease(span(t, ...M.BACKSTEP))), f: 1, vx: t < M.BACKSTEP[1] ? -2 : 0 };
  }
  // His feet on the way down the beam.
  function himAt(t) {
    if (t < SLOW[0]) return mix(-160, 40, span(t, M.DROP[0], SLOW[0]));
    if (t < SLOW[1]) return mix(40, 150, span(t, ...SLOW));
    const u = span(t, SLOW[1], M.DROP[1]);
    return mix(150, hy, u * u);
  }
  // A rising slab's middle and turn at time t: a curve up out of the water, over, and down into its place.
  function flight(s, t) {
    const u = ease(span(t, s.start, s.lock));
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    return { x: a * s.from.x + b * s.via.x + c * s.to.x, y: a * s.from.y + b * s.via.y + c * s.to.y, rot: s.spin * (1 - u) };
  }
  const handsUp = (t) => ease(span(t, M.BUILD - 300, M.BUILD)) * (1 - ease(span(t, lastLock, lastLock + 400)));
  const hands = [
    { x: hx - 17, y: hy - 58 },
    { x: hx + 13, y: hy - 58 },
  ];

  const slab = (g, pl, x, y, rot, glow = false) => {
    const c = centre(pl);
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    stamp(g, groveSlab(pl), -c.x, -c.y);
    if (glow) {
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(157,255,138,.22)';
      g.lineWidth = 7;
      g.beginPath();
      g.roundRect(-pl.w / 2, -9, pl.w, 22, 5);
      g.stroke();
      g.strokeStyle = 'rgba(157,255,138,.5)';
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
  };
  // His silhouette on the way down: drawn into a small canvas and darkened there (a canvas filter on the whole screen was the lag).
  const shade = document.createElement('canvas');
  const SHADE = [130, 150];
  const shaded = (g, o, x, feet, opts, dark) => {
    if (dark <= 0.01) return figure(g, o, x, feet, opts);
    const k = Math.min(3, g.getTransform().a);
    const [w, h] = SHADE;
    if (shade.width !== Math.ceil(w * k)) [shade.width, shade.height] = [Math.ceil(w * k), Math.ceil(h * k)];
    const s = shade.getContext('2d');
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, shade.width, shade.height);
    s.setTransform(k, 0, 0, k, (w / 2 - x) * k, (h - 20 - feet) * k);
    figure(s, o, x, feet, opts);
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = 'source-atop';
    s.fillStyle = `rgba(10,18,12,${dark.toFixed(2)})`;
    s.fillRect(0, 0, shade.width, shade.height);
    g.drawImage(shade, x - w / 2, feet - (h - 20), w, h);
  };

  return {
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      ft += dt * (1 - hush(t));
      mt += dt * rate(t);
      once('chirp1', 500, t, () => play('chirp'));
      once('chirp2', 1700, t, () => play('chirp'));
      [450, 700, 950, 1200, 2050, 2300, 2500].forEach((at, i) => once(`step${i}`, at, t, () => play('step')));
      once('crack', M.CRACK[0], t, () => (play('crack'), scatter(gaps[first].x + 6, my + 2, 5, ['#6b7360', '#a4ac98'])));
      once('crack2', M.CRACK[0] + 280, t, () => (play('snap'), scatter(gaps[first].x + gaps[first].w / 2, my + 4, 6, ['#6b7360', '#a4ac98'])));
      once('back', M.BACKSTEP[0], t, () => play('hop'));
      for (const [i, f] of falls.entries()) {
        once(`fall${i}`, f.at, t, () => (play('crumble'), scatter(f.pl.x + f.pl.w / 2, my + 6, 12, ['#4a5346', '#a4ac98', ...MOSS], { spread: f.pl.w, up: 0.6 })));
        // It hits the water when its top has dropped from the floor to the water line.
        once(`splash${i}`, f.at + Math.sqrt((2 * (LAVA_Y - my)) / DROP_G) * 1000, t, () => {
          Fx.trigger({ k: 'splash', x: f.pl.x + f.pl.w * 0.3, y: LAVA_Y - 6, f: 1 });
          Fx.trigger({ k: 'splash', x: f.pl.x + f.pl.w * 0.7, y: LAVA_Y - 6, f: -1 });
        });
      }
      once('hum', M.HUM, t, () => play('hum'));
      once('drop', M.DROP[0], t, () => play('dash'));
      once('impact', M.IMPACT, t, () => {
        play('heavyland');
        Fx.trigger({ k: 'thud', x: hx, y: hy });
        scatter(hx, hy, 24, MOSS, { spread: 90, up: 2.4, life: 100 });
      });
      once('break', M.IMPACT + 60, t, () => play('crack'));
      once('flock', M.IMPACT + 120, t, () => play('flock'));
      once('rise', M.RISE[0], t, () => play('rumble'));
      for (let i = 0; i < 4; i++) once(`rune${i}`, M.RUNES + i * 150, t, () => play('rune'));
      once('build', M.BUILD - 300, t, () => play('build'));
      for (const [i, s] of rising.entries()) {
        once(`up${i}`, s.start, t, () => (play('water'), Fx.trigger({ k: 'splash', x: s.from.x, y: LAVA_Y - 6, f: 1 })));
        once(`lock${i}`, s.lock, t, () => {
          play('gateshut');
          scatter(s.to.x, s.pl.y, 14, MOSS, { spread: s.pl.w, up: 1.4 });
        });
      }
      once('card', M.CARD, t, () => card(true));
      once('cardOff', M.DONE - 250, t, () => card(false));

      const k = (dt / 16.7) * rate(t);
      // Leaves torn off the canopy trail him down the beam.
      if (t >= M.DROP[0] && t < M.IMPACT && (leafEvery -= k) <= 0) {
        leafEvery = 6;
        bits.push({ x: inBeam(himAt(t)) + (Math.random() - 0.5) * 40, y: himAt(t) - 50, vx: (Math.random() - 0.5) * 0.8, vy: -0.4, s: 3.5, c: MOSS[Math.floor(Math.random() * 3)], life: 120, grav: 0.02, spin: Math.random() * 6 });
      }
      for (const b of bits) {
        b.vy += b.grav * k;
        b.vx *= 0.99;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > LAVA_Y + 10) bits.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= M.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - M.DONE);
      skipped = true;
      bits.length = 0;
      card(false, true);
    },
    // True while the page should draw the grove without its slabs, because this draws them.
    bare: (now) => start === null || now - start < lastLock,
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      const bare = t < lastLock;
      // The middle row stays put the whole time; the gaps crack, shake and drop; the rest wait under the water until they're raised.
      if (bare) {
        for (const pl of row) slab(g, pl, centre(pl).x, centre(pl).y, 0);
        for (const [i, f] of falls.entries()) {
          const c = centre(f.pl);
          if (t < f.at) {
            const shake = t >= f.crack[0] ? Math.sin(t / 16) * 1.4 * span(t, f.crack[0], f.at) : 0;
            slab(g, f.pl, c.x + shake, c.y, 0);
            const grow = span(t, ...f.crack);
            if (grow > 0) {
              const pts = crackLines[i];
              const n = grow * (pts.length - 1);
              g.strokeStyle = 'rgba(14,18,12,.85)';
              g.lineWidth = 1.6;
              g.beginPath();
              g.moveTo(pts[0][0] + shake, pts[0][1]);
              for (let j = 1; j <= Math.ceil(n); j++) {
                const [ax, ay] = pts[j - 1];
                const [bx, by] = pts[j];
                const u = Math.min(1, n - (j - 1));
                g.lineTo(mix(ax, bx, u) + shake, mix(ay, by, u));
              }
              g.stroke();
            }
          } else {
            const s = (t - f.at) / 1000;
            const drop = 0.5 * DROP_G * s * s;
            if (c.y + drop < LAVA_Y + 60) slab(g, f.pl, c.x, c.y + drop, f.spin * s);
          }
        }
        for (const s of rising) if (t >= s.lock) slab(g, s.pl, s.to.x, s.to.y, 0);
      }

      // The hush: the grove darkens around the beam.
      const h = hush(t);
      if (h > 0) {
        g.fillStyle = `rgba(2,10,6,${(0.42 * h).toFixed(3)})`;
        g.fillRect(-400, -400, 1800, 1400);
      }
      // The beam, slanting down through the canopy onto his ledge. When the grove is whole it widens into daylight and fades.
      const bm = beam(t);
      if (bm > 0) {
        const wide = 1 + ease(span(t, ...M.LIGHT)) * 2.5;
        const top = TOP;
        const at = (u, side) => ({ x: mix(top.x, hx, u) + side * mix(26, 62, u) * wide, y: mix(top.y, hy + 4, u) });
        g.save();
        g.globalCompositeOperation = 'lighter';
        const fill = g.createLinearGradient(0, top.y, 0, hy);
        fill.addColorStop(0, `rgba(255,232,160,${(0.08 * bm).toFixed(3)})`);
        fill.addColorStop(1, `rgba(255,226,150,${(0.3 * bm).toFixed(3)})`);
        g.fillStyle = fill;
        g.beginPath();
        for (const p of [at(0, -1), at(0, 1), at(1, 1), at(1, -1)]) g.lineTo(p.x, p.y);
        g.closePath();
        g.fill();
        // A pool of light on the stone.
        g.fillStyle = `rgba(255,226,150,${(0.28 * bm).toFixed(3)})`;
        g.beginPath();
        g.ellipse(hx, hy + 2, 64 * wide, 7, 0, 0, Math.PI * 2);
        g.fill();
        // Dust hanging in it.
        for (const m of motes) {
          const p = at((m.u + mt * 0.00004) % 1, m.side * 1.6);
          g.fillStyle = `rgba(255,244,210,${(bm * (0.35 + 0.35 * Math.sin(mt / 400 + m.p))).toFixed(3)})`;
          g.fillRect(p.x + Math.sin(mt / 900 + m.p) * 4, p.y, m.s, m.s);
        }
        g.restore();
        // A few leaves drifting down through it.
        for (const l of leafFall) {
          const p = at((l.u + mt * 0.00012) % 1, l.side * 1.4);
          g.save();
          g.globalAlpha = bm;
          g.translate(p.x + Math.sin(mt / 500 + l.p) * 10, p.y);
          g.rotate(Math.sin(mt / 380 + l.p) * 0.9);
          g.fillStyle = MOSS[1];
          g.beginPath();
          g.ellipse(0, 0, 4, 1.8, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }
      // The moss blooming out across his slab from where he lands.
      if (t >= M.IMPACT && t < M.IMPACT + 700) {
        const u = span(t, M.IMPACT, M.IMPACT + 700);
        g.fillStyle = `rgba(134,194,90,${(0.55 * (1 - u)).toFixed(3)})`;
        g.beginPath();
        g.ellipse(hx, hy + 2, 12 + ease(u) * 80, 3 + u * 5, 0, 0, Math.PI * 2);
        g.fill();
      }
      // The rebuild: marks where each slab will go, the slabs in flight, glowing, and threads of light from his hands to them.
      if (t >= M.BUILD - 300 && bare) {
        const up = handsUp(t);
        for (const s of rising) {
          const mark = ease(span(t, M.BUILD - 300, M.BUILD)) * (1 - span(t, s.lock - 150, s.lock));
          if (mark > 0) {
            g.save();
            g.globalAlpha = mark * (0.45 + 0.25 * Math.sin(t / 140 + s.to.x));
            g.strokeStyle = RUNE;
            g.lineWidth = 1.4;
            g.setLineDash([6, 5]);
            g.beginPath();
            g.roundRect(s.pl.x, s.pl.y + 1, s.pl.w, 22, 4);
            g.stroke();
            g.restore();
            rune(g, s.to.x, s.to.y, 6, mark * 0.8);
          }
          if (t < s.start || t >= s.lock) continue;
          const p = flight(s, t);
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.strokeStyle = `rgba(157,255,138,${(0.3 * up).toFixed(3)})`;
          g.lineWidth = 1.2;
          for (const hd of hands) {
            g.beginPath();
            g.moveTo(hd.x, hd.y);
            g.quadraticCurveTo((hd.x + p.x) / 2, Math.min(hd.y, p.y) - 60, p.x, p.y);
            g.stroke();
          }
          g.restore();
          slab(g, s.pl, p.x, p.y, p.rot, true);
          // Water still running off it, and green sparks trailing it.
          if (Math.random() < 0.5)
            bits.push({ x: p.x + (Math.random() - 0.5) * s.pl.w, y: p.y + 10, vx: 0, vy: 0.5, s: 2, c: Math.random() < 0.5 ? '#8fe6f4' : RUNE, life: 30, grav: 0.2, spin: 0 });
        }
      }
      // Fireflies over the floor, drifting until the hush, frozen in it.
      if (t < M.LIGHT[1] + 1000) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const f of flies) {
          const a = (0.35 + 0.35 * Math.sin(ft / 300 + f.p * 3)) * (1 - 0.6 * h);
          const x = f.x + Math.sin(ft / 900 + f.p) * 14;
          const y = f.y + Math.cos(ft / 1300 + f.p * 2) * 10;
          g.fillStyle = `rgba(220,255,140,${(a * 0.3).toFixed(3)})`;
          g.fillRect(x - 3, y - 3, 6, 6);
          g.fillStyle = `rgba(240,255,190,${a.toFixed(3)})`;
          g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
        g.restore();
      }
      // The birds go up out of every tree when he lands.
      if (t >= M.IMPACT && t < M.IMPACT + 2400) {
        const e = (t - M.IMPACT) / 1000;
        for (const b of flock) {
          const dir = b.x < 480 ? -1 : 1;
          bird(g, b.x + dir * e * b.sx, b.y - e * b.sy + Math.sin(e * 6 + b.p) * 4, Math.sin(t / 70 + b.p), 1);
        }
      }
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 30);
        g.fillStyle = b.c;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.spin + b.life * 0.05);
        g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        g.restore();
      }
      g.globalAlpha = 1;
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you && t < M.ASK[1]) {
        const p = youAt(t);
        figure(g, o, p.x, my, { f: p.f, ground: true, vx: p.vx });
        // The "?" over your head when the floor goes.
        if (t >= M.ASK[0]) {
          const u = span(t, ...M.ASK);
          const pop = Math.min(1, span(t, M.ASK[0], M.ASK[0] + 160) * 1.25);
          g.save();
          g.globalAlpha = 1 - span(t, M.ASK[1] - 250, M.ASK[1]);
          g.translate(p.x + 3, my - 64 + Math.sin(u * 12) * 1.5);
          g.scale(pop, pop);
          g.font = 'italic 900 26px Tourney, Sora, sans-serif';
          g.textAlign = 'center';
          g.lineWidth = 4;
          g.strokeStyle = INK;
          g.strokeText('?', 0, 0);
          g.fillStyle = '#fff1b8';
          g.fillText('?', 0, 0);
          g.restore();
        }
        return true;
      }
      if (id === boss && t < M.LIGHT[1]) {
        if (t < M.DROP[0]) return true;
        // Dark against the light on the way down; the sun finds him as he gets up.
        const lit = mix(0.28, 1, ease(span(t, M.IMPACT, M.RISE[1])));
        const up = handsUp(t);
        if (t < M.IMPACT) shaded(g, o, inBeam(himAt(t)), himAt(t), { f: -1, rot: 0.06 }, (1 - lit) * 0.85);
        else {
          // Down on one knee, a fist on the stone, then slowly up to his full height.
          const rise = ease(span(t, ...M.RISE));
          const squash = t < M.IMPACT + 120 ? 0.62 : 0.7;
          shaded(g, o, hx, hy, { f: -1, ground: true, sy: mix(squash, 1, rise) + up * 0.04, rot: mix(-0.12, 0, rise) }, (1 - lit) * 0.85);
          if (rise < 0.4) fist(g, hx - 17, hy - 1);
        }
        if (t >= M.IMPACT) {
          // The sun on his horns.
          const bm = beam(t);
          g.save();
          g.globalCompositeOperation = 'lighter';
          const glow = g.createRadialGradient(hx - 2, hy - 56, 2, hx - 2, hy - 56, 36);
          glow.addColorStop(0, `rgba(255,226,150,${(0.32 * bm).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(255,226,150,0)');
          g.fillStyle = glow;
          g.fillRect(hx - 40, hy - 94, 80, 80);
          g.restore();
          // His marks lighting up one by one, down his stone body.
          const fade = 1 - ease(span(t, ...M.LIGHT));
          [
            [-5, -44],
            [5, -34],
            [-6, -25],
            [3, -16],
          ].forEach(([dx, dy], i) => rune(g, hx + dx, hy + dy, 3.4, span(t, M.RUNES + i * 150, M.RUNES + i * 150 + 200) * fade * (0.75 + 0.25 * Math.sin(t / 160 + i))));
          // Hands up, glowing, while he raises the grove.
          if (up > 0) {
            g.save();
            g.globalAlpha = up;
            g.fillStyle = 'rgba(157,255,138,.3)';
            for (const hd of hands) {
              g.beginPath();
              g.arc(hd.x, hd.y + (1 - up) * 26, 8, 0, Math.PI * 2);
              g.fill();
              fist(g, hd.x, hd.y + (1 - up) * 26);
            }
            g.restore();
          }
        }
        return true;
      }
      return false;
    },
    camera(now, view) {
      const follow = (x) => ({ x: Math.max(x, 60) + 90, y: my - 40, z: 1.55 });
      if (start === null) return follow(-40);
      const t = now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const onCrack = { x: 230, y: my - 30, z: 1.6 };
      // Wide enough to see the beam come down out of the canopy.
      const sky = { x: hx - 110, y: 190, z: 1.2 };
      const onHim = { x: hx - 50, y: hy - 50, z: 1.6 };
      const close = { x: hx - 40, y: hy - 50, z: 1.85 };
      if (t < M.WALK2[1]) return follow(youAt(t).x);
      if (t < M.HUSH[0]) return blend(follow(youAt(M.WALK2[1]).x), onCrack, ease(span(t, M.WALK2[1], M.WALK2[1] + 500)));
      if (t < M.DROP[0] + 300) return blend(onCrack, sky, ease(span(t, M.HUSH[0], M.BEAM[1])));
      if (t < M.IMPACT) return blend(sky, onHim, ease(span(t, M.DROP[0] + 300, M.IMPACT)));
      if (t < M.RISE[0]) return onHim;
      if (t < M.BUILD - 400) return blend(onHim, close, ease(span(t, ...M.RISE)));
      // Out to the whole grove for the rebuild.
      if (t < M.BUILD + 500) return blend(close, home, ease(span(t, M.BUILD - 400, M.BUILD + 500)));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// ---------- Shade's entrance (Adrian, Nov 7: the candles going out and her appearing behind you, together, "really really spooky") ----------
// You come out of her smoke tunnel onto the far left ledge, slowly, and glance back once. The Hush is lit by old candles and nothing else.
// Then they go out one at a time, from the far side toward you, each leaving a thin curl of smoke, and bats drop off the roof as they go.
// The last one, by your boot, goes out. Black, and your heartbeat. Two pale eyes open up on the high shelf, blink, and close. A whisper right
// behind you: she's there, fading in at your back. A "?", you spin round, she goes up in smoke, every candle flares back at once and every bat
// in the roof bursts off at the camera. Through them she's standing on her shelf, and her card slams in. The music stays silent until the burst.
// Mine, unconfirmed: every timing, the camera, the sounds, the number of bats.

const S = {
  WALK: [300, 2300],
  GLANCE: [2550, 2950],
  SNUFF: [3100, 5900],
  BLACK: 5900,
  EYES: [6700, 7900],
  BREATH: 8300,
  BEHIND: [8450, 9350],
  ASK: [9000, 9800],
  TURN: 9800,
  BURST: 9980,
  REVEAL: [10150, 11100],
  CARD: 11200,
  BACK: [11400, 12200],
  DONE: 12900,
};
// How long one candle takes to die, and how dark the Hush gets with them all out.
const OUT_MS = 150;
const DARK = 0.93;
// Shade's fight uses the same dark (her Snuff), so it lives in fx.js.
const darkness = (...a) => Fx.darkness(...a);
const paleGlow = () =>
  sprite('hushpale', [-46, -46, 92, 92], (g) => {
    const d = g.createRadialGradient(0, 0, 2, 0, 0, 44);
    d.addColorStop(0, 'rgba(214,228,222,.4)');
    d.addColorStop(1, 'rgba(214,228,222,0)');
    g.fillStyle = d;
    g.fillRect(-46, -46, 92, 92);
  });

// William's entrance, Area 17: "The Smoke" (Dec 6; it replaced "The Lights", whose lights-off idea no longer worked once the hall had its
// night sky). Adrian's: Area 16's door is a lift you ride up; Area 17 opens on it arriving in the same dark; the gate opens and the
// camera goes to William without showing you step out, then back to you, already out; the car drops away behind you, no way back; no
// words at all, William doesn't know you're coming; he sits on the top right walkway (the one that rides in his fight) with his beers,
// Greg by him; he's watching the orange flicker behind the ridge through a spyglass (the hangar's smoke: Parker's, nobody says so);
// Greg's head turns first at the car's boom, a growl; William lowers the glass but doesn't turn yet, clips the remote on, takes his gun
// off the rail, stands, turns; his card. Mine, unseen: every timing, shot, pose and sound, the bottles, his step down onto the flasks
// (so the walkway doesn't carry him off when it starts to ride), Greg after him, a bottle his boot knocks over.
// Used by escape.js ("The Shutter") and workbench.js (where his lamps hang): the old film's banks and pilot lights.
export const BANK_TILES = [
  [-700, 425, -500, 1100],
  [425, 795, -500, 250],
  [795, 1700, -500, 1100],
  [425, 795, 250, 1100],
];
// Where each work lamp hangs. Dec 5: moved with the narrower layout, 95 right (the fourth under the walkway).
export const BANK_LAMPS = [
  [275, 46],
  [610, 30],
  [890, 46],
  [695, 230],
];
export const PILOTS = [
  [215, 400], [307, 330], [357, 182], [395, 404], [490, 255], [535, 330], [565, 180], [695, 180], [750, 330], [795, 182], [855, 330], [905, 120], [930, 404],
];

// Ms from the start. RISE: the car up the shaft out of the dark; GATE: it folds open; PAN1/PUSH: to William and over his shoulder to the
// smoke; PAN2: back to you; DROP: the car let go; BOOM: it hits bottom; PAN3: to him; then his beats; HOP: down onto the flasks; BACK: home.
const WS = {
  BLACK: [250, 2000],
  RISE: [0, 3300],
  GATE: [3700, 4500],
  PAN1: [4600, 8600],
  PUSH: [8600, 11200],
  PAN2: [11200, 14400],
  DROP: 15000,
  FALL: 1000,
  BOOM: 16200,
  PAN3: [16350, 18900],
  GREG: 16450,
  GROWL: 17000,
  LOWER: [18900, 19700],
  // Dec 6, later (Adrian: the remote and gun pickups teleported; "just he stands up, and then shows the gun"): the glass set down beside
  // him, a push up off the board, and the gun out of the holster on the turn. The remote is on his belt all along (william.js).
  SET: [19800, 20500],
  STAND: [20600, 21800],
  TURN: 21900,
  DRAW: [21900, 22600],
  FACE: [21900, 23000],
  CARD: 22600,
  // The drop off the walkway: a crouch, the step off and fall, the landing's dip and rise (Adrian: a real drop, no teleport).
  HOP: [23900, 25050],
  GREG_HOP: [24450, 25050],
  BACK: [23800, 25600],
  DONE: 26200,
};
// The bottle by his boots: his near foot clips it coming up onto the board (workbench.js `knocked`), and it goes over the end.
const TIP_AT = WS.STAND[0] + 330;
const TIP_MS = 1300;
// The car comes up this far from below the landing.
const RISE_D = 360;
// Where he sits on the walkway: hips over its right end, legs over the edge; Greg sat left of him, the beers between.
// His bottles and the glass are the walkway's own (workbench.js `WALK_PROPS`), so they stay on it and ride with it in the fight.
const SEAT = { x: 808, y: 195 };
const GREG_SAT = 738;
// The fight's start for him (campaign.js: the flask stack under the walkway) and Greg's spot beside it.
const GREG_DOWN = 752;
// Two poses blended (lastcall.js's mixPose; not imported, entrance.js's import order is touchy).
function mixPose(A, B, u) {
  const m = (a, b) => a + (b - a) * u;
  return {
    ...(u < 0.5 ? A : B),
    hx: m(A.hx, B.hx),
    hy: m(A.hy, B.hy),
    lean: m(A.lean, B.lean),
    feet: A.feet.map((f, i) => ({ x: m(f.x, B.feet[i].x), y: m(f.y, B.feet[i].y), ang: m(f.ang, B.feet[i].ang), st: u < 0.5 ? f.st : B.feet[i].st })),
    arms: A.arms.map((a, i) => [m(a[0], B.arms[i][0]), m(a[1], B.arms[i][1])]),
    pist: A.pist.map((v, i) => m(v, B.pist[i])),
  };
}
// You ride the car until the camera has gone well past the landing; after that the room draws you on it.
const OUT_AT = 7800;
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
// A camera move between framings [x, y, z]: x and y on a soft curve, the zoom in log steps, a crane arc in y.
function camMove(a, b, u, arc = 0) {
  const s = soft(clamp01(u));
  return { x: mix(a[0], b[0], s), y: mix(a[1], b[1], s) - arc * Math.sin(Math.PI * s), z: Math.exp(mix(Math.log(a[2]), Math.log(b[2]), s)) };
}
// Seated on the walkway's edge: hips just over the board, thighs out, the shins hanging down past its end. Body units (sniper.js).
const seatPose = () => ({ ...stand(), hy: -3.6, lean: 0.08, tilt: 0.06, feet: [{ x: 10.5, y: 9, ang: 0.35, st: false }, { x: 7.5, y: 10, ang: 0.3, st: false }], face: 'calm' });
// The glass, body units from the board: [x, y, turn, draws out] (workbench.js `spyglass`). Dec 6 (Adrian: on his eye, not his forehead):
// the eyecup over his near eye. Dec 6, later (Adrian: the way he scopes is bad): tipped down at the ridge's flicker and sweeping slowly,
// held the way a glass is held, the near hand under the front of the draws and the far one under the eye end (the round-head arms are
// short, so no further out); it comes off his eye forward before it drops, so it never slides across his face.
const GLASS_EYE = [6.4, -22.3];
const GLASS_A = 0.2;
// Shut in his lap; then set down on the board behind his hip, where the walkway keeps it (workbench.js WALK_PROPS.glass 793).
const GLASS_LAP = [6, -9.5, 0.04, 0];
const GLASS_SIDE = [(793 - SEAT.x) / BUFF_W, -2.4 / BUFF_W, 0, 0];
// A point on the glass: s along it from the eyecup, side below it (negative: on top).
const along = (gl, s, side) => [gl[0] + s * Math.cos(gl[2]) - side * Math.sin(gl[2]), gl[1] + s * Math.sin(gl[2]) + side * Math.cos(gl[2])];
// His hands: [far, near]. On the board either side of him to push up; by his sides once he's up; the holster's grip at his hip
// (william.js, behind the buckle); the gun up and ready, as the drop starts.
const PLANT = [[4, -0.8], [-6, -0.8]];
const REST = [[-2.5, -10.5], [2.5, -10.5]];
const HOLSTER = [-1.4, -16.2];
const READY = [[-1.5, -15], [13.3, -29.3]]; // the near hand as a fight holds the gun (sniper.js `AIM_HOLD`, Dec 14)
// The drop's parts, ms into HOP: crouch, then off and falling, then the landing.
const DROP_CROUCH = 260;
const DROP_LAND = 340;
const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const lerpR = (A, B, u) => [lerp2(A[0], B[0], u), lerp2(A[1], B[1], u)];
const smokeVig = () =>
  sprite('wsvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 44, 128, 72, 156);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.6, 'rgba(0,0,0,.18)');
    f.addColorStop(1, 'rgba(0,0,0,.62)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
// Dev stills: `&at=ms` starts the film that far in (Area 17 only).
const devAt = () => (typeof location === 'undefined' ? 0 : Number(new URLSearchParams(location.search).get('at')) || 0);

// His near glove over what he holds (William's gauntlet leather), in body units.
function glove(g, x, y) {
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 2.4, 2.1, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#6e4c2c';
  g.beginPath();
  g.ellipse(x, y, 1.8, 1.5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#9a6a3c';
  g.beginPath();
  g.ellipse(x - 0.4, y - 0.5, 0.9, 0.6, 0, 0, Math.PI * 2);
  g.fill();
}
// William drawn whole in a pose of the film's at (x, feet), facing f. With `aim` (radians, down positive) his gun is in his near hand,
// held by the body itself as in his fight (so the holster empties); without it the gun's still holstered.
function drawWill(g, o, x, y, f, P, reach, now, aim) {
  g.save();
  g.translate(x, y);
  drawHero(g, { ...o, alpha: 1, x: 0, y: 0, f, noGun: true, sniperGun: aim == null ? undefined : (o.gun ?? 0), aim, pose: P, reach, t: now });
  g.restore();
}

function williamEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const T = WS;
  let start = null;
  let barsOut = null;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const KEYS = ['song', 'motor', 'chain', 'stop', 'g0', 'g1', 'wind', 'brake', 'fall', 'boom', 'rumble', 'greg', 'growl', 'lower', 'set', 'up', 'foot', 'tip', 'smash', 'draw', 'turn', 'card', 'cardOff', 'hop', 'land', 'gland'];
  // The car's floor at t: up the shaft, held at the landing, then let go (falling faster and faster, gone past the trench).
  const carY = (t) => {
    if (t < T.DROP) return my + RISE_D * (1 - soft(span(t, ...T.RISE)));
    const u = (t - T.DROP) / T.FALL;
    return my + 700 * u * u;
  };
  const gateOpen = (t) => ease(span(t, ...T.GATE));
  // Where his near hand lets go of the glass on the board, and his far hand under it in his lap.
  const LET_GO = along(GLASS_SIDE, 8, -2.6);
  const LAP_FAR = along(GLASS_LAP, 3, 2);
  // His pose at t: P, hands (body units), x, facing, the glass while he holds it and his glove on it, and the gun's aim once it's out.
  function him(t, now) {
    const d = ease(span(t, ...T.LOWER));
    const S = stand();
    const out = { P: seatPose(), x: SEAT.x, f: t >= T.TURN ? -1 : 1, reach: null, glass: null, aim: null };
    // Looking down at the ridge's flicker while the glass is up; level once it's down. One eye shut while he looks (Adrian: winking at the
    // glass) until the glass is off his eye, then cold.
    out.P.tilt = mix(0.06, 0, d);
    out.P.face = d < 0.35 ? 'wink' : 'focus';
    if (t < T.SET[0]) {
      // At his eye (the draws breathing as he focuses, a slow sweep), then off the eye forward and down into his lap, shut.
      const focus = 0.9 + Math.sin(now / 650) * 0.06 + Math.sin(now / 1730) * 0.04;
      out.glass = [
        mix(GLASS_EYE[0], GLASS_LAP[0], d) + 3.5 * Math.sin(Math.PI * d),
        mix(GLASS_EYE[1], GLASS_LAP[1], d) + Math.sin(now / 900) * 0.15 * (1 - d),
        mix(GLASS_A + Math.sin(now / 2300) * 0.03, GLASS_LAP[2], d),
        mix(focus, 0, d),
      ];
      out.reach = [along(out.glass, mix(4, 3, d), 2), along(out.glass, mix(11, 8, d), 2.4)];
      return out;
    }
    if (t < T.SET[1]) {
      // The near hand takes it round behind his hip and sets it on the board; the far hand goes down to the board.
      const u = ease(span(t, ...T.SET));
      out.glass = [mix(GLASS_LAP[0], GLASS_SIDE[0], u), mix(GLASS_LAP[1], GLASS_SIDE[1], u) - 4 * Math.sin(Math.PI * u), mix(GLASS_LAP[2], 0, u), 0];
      out.reach = [lerp2(LAP_FAR, PLANT[0], u), along(out.glass, 8, mix(2.4, -2.6, u))];
      return out;
    }
    if (t < T.TURN) {
      // Up off the board: hands planted, the near foot swings out (clipping the bottle) and up onto the board, then the far one, the hips
      // rise into a crouch with his weight over his feet, and he straightens; the hands come off the board as he does.
      const u = span(t, ...T.STAND);
      const k1 = ease(span(u, 0.12, 0.42));
      const k2 = ease(span(u, 0.35, 0.62));
      const c = ease(span(u, 0.4, 0.65));
      const s = ease(span(u, 0.6, 1));
      const crouch = -O.hipH + 7;
      out.P = {
        ...S,
        hy: mix(mix(-3.6, crouch, c), S.hy, s),
        lean: mix(mix(mix(0.08, 0.13, ease(span(u, 0, 0.15))), 0.38, c), S.lean, s),
        tilt: 0,
        feet: [
          { x: mix(10.5, S.feet[0].x, k1) + 3 * Math.sin(Math.PI * k1), y: mix(9, 0, k1) - 5 * Math.sin(Math.PI * k1), ang: mix(0.35, 0, k1), st: k1 >= 1 },
          { x: mix(7.5, S.feet[1].x, k2) + 1.5 * Math.sin(Math.PI * k2), y: mix(10, 0, k2) - 4 * Math.sin(Math.PI * k2), ang: mix(0.3, 0, k2), st: k2 >= 1 },
        ],
        face: 'focus',
      };
      out.x = mix(SEAT.x, SEAT.x - 4, ease(span(u, 0.4, 1)));
      out.reach = lerpR([PLANT[0], lerp2(LET_GO, PLANT[1], ease(span(u, 0, 0.15)))], REST, s);
      return out;
    }
    // Turned to you: the near hand down to the holster, the gun out pointing down, up and level; the far hand comes up to it.
    const u = span(t, ...T.DRAW);
    out.P = { ...S, face: 'calm' };
    out.x = SEAT.x - 4;
    const near = u < 0.35 ? lerp2(REST[1], HOLSTER, ease(u / 0.35)) : u < 0.45 ? HOLSTER : lerp2(HOLSTER, READY[1], ease((u - 0.45) / 0.55));
    out.reach = [lerp2(REST[0], READY[0], ease(span(u, 0.3, 1))), near];
    if (u >= 0.42) out.aim = mix(1.4, 0, ease(span(u, 0.45, 1)));
    return out;
  }
  const gregF = (t) => (t >= T.GREG ? -1 : 1);
  // The drop off the walkway's end onto the flask stack, ms into it: he sinks into a crouch, steps off (legs driving, the free arm up
  // for balance), falls with his legs coming under him, lands with a dip at the knees and comes up. Body units for the hands.
  function drop(ms) {
    const air = T.HOP[1] - T.HOP[0] - DROP_CROUCH - DROP_LAND;
    const from = [SEAT.x - 4, SEAT.y];
    if (ms < DROP_CROUCH) {
      const c = ease(ms / DROP_CROUCH);
      const P = mixPose(stand(), { ...stand(), hy: -O.hipH + 0.6 + 4.5, lean: 0.26, feet: [{ x: 5, y: 0, ang: 0, st: true }, { x: -4.5, y: 0, ang: 0, st: true }] }, c);
      P.face = 'focus';
      return { x: from[0], y: from[1], P, reach: [[-1.5, -15 + 4.5 * c], [7.4, -16.6 + 4.5 * c]] };
    }
    if (ms < DROP_CROUCH + air) {
      const a = (ms - DROP_CROUCH) / air;
      const P = airPose(Math.min(1, Math.max(0, (a - 0.15) / 0.6)), 0);
      P.face = 'focus';
      const x = mix(from[0], hx, ease(a));
      const y = mix(from[1], hy, a * a) - Math.sin(Math.PI * Math.min(1, a * 1.6)) * 8 * (1 - a);
      return { x, y, P, reach: [[-6.5, -27], [8.6, -19]] };
    }
    const l = Math.min(1, (ms - DROP_CROUCH - air) / DROP_LAND);
    const dip = l < 0.3 ? ease(l / 0.3) : 1 - ease((l - 0.3) / 0.7);
    const P = { ...stand(), hy: -O.hipH + 0.6 + 6.5 * dip, lean: 0.06 + 0.24 * dip, feet: [{ x: 6, y: 0, ang: 0, st: true }, { x: -5, y: 0, ang: 0, st: true }], face: 'focus' };
    return { x: hx, y: hy, P, reach: [[mix(-1.5, 2, dip), -15 + 6.5 * dip], [7.4, -16.6 + 6.5 * dip]] };
  }

  return {
    tick(now) {
      start ??= now - devAt();
      const t = now - start;
      once('song', 0, t, () => setSong('none', 0, 2.5));
      // The walkway's things as they are at t: the glass on the board once he's put it down, the bottle his boot knocks over.
      setWalkProps(t >= T.SET[1], clamp01((t - TIP_AT) / TIP_MS));
      // Dec 9: the lift's run carried from Area 16's ride up (liftup.js), the brake and its bell at the landing.
      if (t < T.RISE[1] + 400) setBeds({ elevator: t < T.RISE[1] ? 1 : 0 });
      once('chain', 600, t, () => play('chain'));
      once('stop', T.RISE[1], t, () => (play('liftstop'), Fx.addShake(3)));
      once('g0', T.GATE[0], t, () => play('mesh'));
      once('g1', T.GATE[0] + 380, t, () => play('mesh'));
      once('wind', T.PAN1[0] + 600, t, () => play('wind'));
      once('brake', T.DROP - 220, t, () => play('lever'));
      once('fall', T.DROP + 60, t, () => (play('chain'), play('whoosh')));
      once('boom', T.BOOM, t, () => (play('farboom'), Fx.addShake(5)));
      once('rumble', T.BOOM + 120, t, () => play('rumble'));
      once('greg', T.GREG, t, () => play('step'));
      once('growl', T.GROWL, t, () => play('growl'));
      once('lower', T.LOWER[0], t, () => play('cloth'));
      once('set', T.SET[1] - 60, t, () => play('clank'));
      once('up', T.STAND[0], t, () => play('cloth'));
      once('foot', T.STAND[0] + (T.STAND[1] - T.STAND[0]) * 0.42, t, () => play('step'));
      once('tip', TIP_AT, t, () => play('bottletip'));
      // Far below, in the grinder.
      once('smash', TIP_AT + TIP_MS + 250, t, () => play('glass'));
      once('draw', T.DRAW[0] + (T.DRAW[1] - T.DRAW[0]) * 0.42, t, () => play('holster'));
      once('turn', T.TURN, t, () => (play('step'), setSong(stop.song ?? 'fight')));
      once('card', T.CARD, t, () => card(true));
      once('cardOff', T.DONE - 250, t, () => card(false));
      once('hop', T.HOP[0] + DROP_CROUCH, t, () => play('hop'));
      once('land', T.HOP[1] - DROP_LAND, t, () => (play('heavyland'), Fx.addShake(2)));
      once('gland', T.GREG_HOP[1], t, () => play('thud'));
    },
    done: (now) => start !== null && now - start >= T.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - T.DONE);
      for (const k of KEYS) fired.add(k);
      setSong(stop.song ?? 'fight');
      card(false, true);
      setWalkProps(true, 1);
    },
    // Behind the fighters: the car in its shaft (and you in it till the camera's gone), the beers, the gun on the rail, the remote, Greg.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      const y = carY(t);
      if (y < LAVA_Y + 140) {
        // Behind the landing: its top and front hide the car where it passes behind them.
        const L = MAPS[stop.map].platforms.find((p) => p.y === my && mx > p.x && mx < p.x + p.w);
        const [ax, ay] = pr(W / 2, L.x - 4, L.y, DZ);
        const [bx, by] = pr(W / 2, L.x + L.w + 4, L.y + 17, -DZ);
        g.save();
        g.beginPath();
        // Above the trench's edge only (below it the shaft runs on behind the grinder), less the landing.
        g.rect(-2000, -2000, 5000, LAVA_Y - 34 + 2000);
        g.rect(Math.min(ax, bx), ay, Math.max(ax, bx) - Math.min(ax, bx), by - ay);
        g.clip('evenodd');
        const yo = this.youO;
        onPlane(g, W / 2, LIFT.z, () => {
          // Only under the lintel: the wall's closed above it.
          g.beginPath();
          g.rect(LIFT.x - 40, lintelUnder(my), CAR.w + 80, 3000);
          g.clip();
          carRopes(g, LIFT.x, y, -40);
          drawCar(g, LIFT.x, y, gateOpen(t), t < OUT_AT && yo ? () => figure(g, yo, LIFT.x + CAR.w / 2 - 6, y, { f: 1, ground: true }) : null);
        });
        g.restore();
      }
      // Greg stops here the moment the fight calls the real one.
      if (barsOut !== null) return;
      const hop = span(t, ...T.GREG_HOP);
      if (t < T.GREG_HOP[0]) {
        // Sat looking out with him; turned round growling at the boom; up when William stands. (dog.js frames: 5 sit, 7 growl, 2 stand, 3 leap.)
        const frame = t < T.GREG ? 5 : t < T.STAND[1] ? 7 : 2;
        Fx.drawHound(g, GREG_SAT, SEAT.y, gregF(t), frame, 0, Fx.GREG_SIZE);
      } else if (hop < 1) {
        const x = mix(GREG_SAT, GREG_DOWN, hop);
        const yy = mix(SEAT.y, hy, hop * hop) - Math.sin(Math.PI * hop) * 18;
        Fx.drawHound(g, x, yy, -1, 3, 0, Fx.GREG_SIZE);
      } else Fx.drawHound(g, GREG_DOWN, hy, -1, 2, 0, Fx.GREG_SIZE);
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you) {
        // In the car (drawn with it, behind the gate) till the camera has gone; then out on the landing, the room's own.
        this.youO = o;
        return t < OUT_AT;
      }
      if (id !== boss) return false;
      if (t >= T.DONE) return false;
      if (t >= T.HOP[1]) {
        figure(g, o, hx, hy, { f: -1, ground: true });
        return true;
      }
      if (t >= T.HOP[0]) {
        const { x, y: yy, P, reach } = drop(t - T.HOP[0]);
        drawWill(g, o, x, yy, -1, P, reach, now, 0);
        return true;
      }
      const w = him(t, now);
      drawWill(g, o, w.x, SEAT.y, w.f, w.P, w.reach, now, w.aim ?? undefined);
      // The glass in his hands over him, his near glove on it.
      if (w.glass) {
        g.save();
        g.translate(w.x, SEAT.y);
        g.scale(w.f * BUFF_W, BUFF_W);
        spyglass(g, ...w.glass);
        glove(g, w.reach[1][0], w.reach[1][1] - 0.6);
        g.restore();
      }
      return true;
    },
    front() {},
    camera(now, view) {
      if (start === null) return null;
      const t = now - start;
      const home = [view.l + view.w / 2, view.t + view.h / 2, 1];
      const car0 = [LIFT.x + CAR.w / 2 + 14, my - 40, 2.05];
      const carLow = [car0[0], my + 10, 2.05];
      const will1 = [SEAT.x - 34, SEAT.y - 34, 2.1];
      const will2 = [SEAT.x + 40, SEAT.y - 46, 2.45];
      const youC = [mx + 8, my - 46, 2.1];
      const will3 = [SEAT.x - 22, SEAT.y - 30, 2.35];
      const face = [SEAT.x - 6, SEAT.y - 48, 2.95];
      const v = (a) => ({ x: a[0], y: a[1], z: a[2] });
      if (t < T.RISE[1]) return camMove(carLow, car0, span(t, ...T.RISE));
      if (t < T.PAN1[0]) return v(car0);
      if (t < T.PAN1[1]) return camMove(car0, will1, span(t, ...T.PAN1), 40);
      if (t < T.PUSH[1]) return camMove(will1, will2, span(t, ...T.PUSH));
      if (t < T.PAN2[1]) return camMove(will2, youC, span(t, ...T.PAN2), 40);
      if (t < T.PAN3[0]) return v(youC);
      if (t < T.PAN3[1]) return camMove(youC, will3, span(t, ...T.PAN3), 30);
      if (t < T.FACE[0]) return v(will3);
      if (t < T.BACK[0]) return camMove(will3, face, span(t, ...T.FACE));
      if (t < T.BACK[1]) return camMove(face, home, span(t, ...T.BACK));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    // The shaft's dark at the start (Area 16's ride ends in it), and a soft vignette while it plays.
    over(g, now, v) {
      const t = start === null ? 0 : now - start;
      const vg = (1 - ease(span(t, T.BACK[0], T.BACK[1]))) * (barsOut === null ? 1 : 0);
      if (vg > 0.01) {
        g.globalAlpha = vg;
        g.save();
        g.translate(v.l, v.t);
        g.scale(v.w / 256, v.h / 144);
        stamp(g, smokeVig());
        g.restore();
      }
      const black = 1 - ease(span(t, ...T.BLACK));
      if (black > 0.003) {
        g.globalAlpha = black;
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      }
      g.globalAlpha = 1;
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

function shadeEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const behind = { x: mx - 34, feet: my };
  // Candles go out farthest from you first, the one by your boot last.
  const far = (i) => Math.hypot(HUSH_CANDLES[i][0] - mx, HUSH_CANDLES[i][1] - my);
  const order = HUSH_CANDLES.map((_, i) => i).sort((a, b) => far(b) - far(a));
  const outAt = [];
  order.forEach((i, rank) => (outAt[i] = S.SNUFF[0] + (rank * (S.SNUFF[1] - S.SNUFF[0])) / (order.length - 1)));
  let cur = 0;
  const level = (i) => (cur >= S.BURST ? ease(span(cur, S.BURST, S.BURST + 180)) : 1 - span(cur, outAt[i], outAt[i] + OUT_MS));
  // Bats asleep in the roof and under her shelf. Any that drop or burst become flyers.
  const roosts = [];
  for (let i = 0; i < 18; i++) roosts.push({ x: 110 + i * 42 + Math.sin(i * 7.3) * 14, y: 66 + Math.sin(i * 3.1) * 5 });
  for (const x of [424, 436, 448, 512, 524, 536]) roosts.push({ x, y: hy + 23 });
  const flyers = [];
  const curls = [];
  let start = null;
  let last = 0;
  let barsOut = null;
  let him = null;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  // Out of the Shroud Hall's door from Area 14 (shroud.js `DOOR`, Nov 30).
  const youX = (t) => mix(14, mx, ease(span(t, ...S.WALK)));
  // A couple of the roof bats nearest x wake up, drop and flutter off.
  function wake(x, n) {
    for (let k = 0; k < n && roosts.length; k++) {
      let best = 0;
      for (let i = 1; i < roosts.length; i++) if (Math.abs(roosts[i].x - x) < Math.abs(roosts[best].x - x)) best = i;
      const b = roosts.splice(best, 1)[0];
      const dir = Math.random() < 0.5 ? -1 : 1;
      flyers.push({ x: b.x, y: b.y, vx: dir * (0.4 + Math.random() * 0.6), vy: 1.1, ax: dir * 0.05, ay: -0.07, s: 0.95, grow: 1, ph: Math.random() * 6 });
    }
  }
  // Everything still asleep bursts out at once, flying out from her shelf and toward you, the camera.
  function burst() {
    const all = [...roosts, ...Array.from({ length: 22 }, () => ({ x: hx + (Math.random() - 0.5) * 120, y: hy + 10 + Math.random() * 40 }))];
    roosts.length = 0;
    for (const b of all) {
      const a = Math.atan2(b.y - (hy + 30), b.x - hx) + (Math.random() - 0.5) * 0.6;
      const sp = 3 + Math.random() * 4;
      flyers.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, ax: 0, ay: 0, s: 0.9 + Math.random() * 0.4, grow: 1.016 + Math.random() * 0.012, ph: Math.random() * 6 });
    }
  }
  const KEYS = ['hush', 'step0', 'step1', 'step2', 'step3', 'drone', 'beat0', 'beat1', 'beat2', 'eyes', 'breath', 'turn', 'burst', 'reveal', 'card', 'cardOff', ...order.map((i) => `out${i}`)];

  return {
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      cur = t;
      setCandles(t >= S.SNUFF[0] && t < S.BURST + 200 ? level : null);
      // Dec 9 (Adrian: "it should be all this one"): her own song (the fight's `song`, Lanterns Out) right through, lower under the dark;
      // no Arena anywhere. It was silence here and Arena from the bats on.
      once('hush', 0, t, () => (setSongLevel(0.55, 0.7), setSong(stop.song ?? 'none', 0, 2.5)));
      for (let i = 0; i < 4; i++) once(`step${i}`, S.WALK[0] + 200 + i * 480, t, () => play('step'));
      once('drone', S.GLANCE[1], t, () => play('drone'));
      order.forEach((i, rank) =>
        once(`out${i}`, outAt[i], t, () => {
          play('snuff');
          const [x, foot, h] = HUSH_CANDLES[i];
          for (let k = 0; k < 6; k++) curls.push({ x, y: foot - h - 4 - k * 3, life: 80 + k * 6, d: Math.random() * 6 });
          if (rank % 3 === 1) {
            wake(x, 2);
            play('flap');
          }
        }),
      );
      for (let i = 0; i < 3; i++) once(`beat${i}`, S.BLACK + 300 + i * 820, t, () => play('heartbeat'));
      once('eyes', S.EYES[0], t, () => play('glint'));
      once('breath', S.BREATH, t, () => play('whisper'));
      once('turn', S.TURN, t, () => play('hop'));
      once('burst', S.BURST, t, () => {
        Fx.trigger({ k: 'vanish', x: behind.x, y: behind.feet - BODY });
        play('relight');
        play('flock');
        burst();
        setSongLevel(1, 0.7);
        setSong(stop.song ?? 'fight', 0, 2.5);
      });
      once('reveal', S.REVEAL[0], t, () => Fx.trigger({ k: 'vanish', x: hx, y: hy - BODY }));
      once('card', S.CARD, t, () => card(true));
      once('cardOff', S.DONE - 250, t, () => card(false));
      const k = dt / 16.7;
      for (const b of flyers) {
        b.vx += b.ax * k;
        b.vy += b.ay * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.s *= b.grow ** k;
        b.ph += 0.55 * k;
      }
      for (let i = flyers.length - 1; i >= 0; i--) {
        const b = flyers[i];
        if (b.x < -300 || b.x > 1260 || b.y < -300 || b.y > 840 || b.s > 4.2) flyers.splice(i, 1);
      }
      for (const c of curls) {
        c.y -= 0.45 * k;
        c.x += Math.sin(c.life * 0.12 + c.d) * 0.25 * k;
        c.life -= k;
      }
      for (let i = curls.length - 1; i >= 0; i--) if (curls[i].life <= 0) curls.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= S.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - S.DONE);
      for (const k of KEYS) fired.add(k);
      flyers.length = 0;
      curls.length = 0;
      roosts.length = 0;
      setCandles(null);
      setSongLevel(1, 0.7);
      setSong(stop.song ?? 'fight', 0, 2.5);
      card(false, true);
    },
    // Behind the fighters: the bats still asleep.
    back(g) {
      if (start === null) return;
      for (const b of roosts) drawBat(g, b.x, b.y, 0.95, 0, true);
    },
    hero(g, o, id, now) {
      if (id === boss) him = o;
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you) {
        if (t < S.WALK[1]) {
          // Out of the dark of the tunnel, slowly.
          g.globalAlpha = ease(span(t, S.WALK[0], S.WALK[0] + 700));
          figure(g, o, youX(t), my, { f: 1, ground: true, vx: t > S.WALK[0] ? 1.4 : 0 });
          // Through the Veiled Gate's shroud: it parts round you (shroud.js).
          Shroud.gateWalker(youX(t), my);
          g.globalAlpha = 1;
          return true;
        }
        const back = (t >= S.GLANCE[0] && t < S.GLANCE[1]) || (t >= S.TURN && t < S.REVEAL[0] + 350);
        if (back) figure(g, o, mx, my, { f: -1, ground: true });
        return back;
      }
      if (id === boss) {
        if (t < S.REVEAL[0]) return true;
        if (t >= S.REVEAL[1]) return false;
        g.globalAlpha = ease(span(t, ...S.REVEAL));
        figure(g, o, hx, hy, { f: -1, ground: true });
        g.globalAlpha = 1;
        return true;
      }
      return false;
    },
    // Over the fighters: the dark, the candles still burning, smoke, her eyes, her at your back, the "?", the flare and the bats.
    front(g, now) {
      if (start === null) return;
      const t = now - start;
      let dark = 0;
      if (t >= S.BURST) dark = DARK * (1 - ease(span(t, S.BURST, S.BURST + 260)));
      else if (t >= S.SNUFF[0]) {
        let out = 0;
        for (let i = 0; i < HUSH_CANDLES.length; i++) out += 1 - level(i);
        dark = DARK * (out / HUSH_CANDLES.length) ** 0.8;
      }
      darkness(g, dark, youX(t), my - 22);
      if (dark > 0.02 && t < S.BURST) drawCandleFlames(g, now);
      for (const c of curls) {
        g.globalAlpha = Math.min(1, c.life / 80) * 0.32;
        g.fillStyle = '#c9d0cc';
        g.beginPath();
        g.arc(c.x, c.y, 1.4 + (90 - c.life) * 0.05, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      // Her eyes, up on the shelf in the black.
      if (t >= S.EYES[0] && t < S.EYES[1]) {
        const open = span(t, S.EYES[0], S.EYES[0] + 320) * (1 - span(t, S.EYES[1] - 260, S.EYES[1]));
        const blink = t > S.EYES[0] + 640 && t < S.EYES[0] + 790 ? 0.08 : 1;
        const ey = hy - 44;
        g.globalAlpha = open * 0.8;
        stamp(g, paleGlow(), hx, ey);
        g.globalAlpha = 1;
        g.fillStyle = '#eef6f0';
        for (const d of [-4.5, 4.5]) {
          g.beginPath();
          g.ellipse(hx + d, ey, 2.4, Math.max(0.2, 1.8 * open * blink), 0, 0, Math.PI * 2);
          g.fill();
        }
      }
      // At your back, fading in out of nothing, wavering like smoke.
      if (him && t >= S.BEHIND[0] && t < S.BURST) {
        const a = ease(span(t, ...S.BEHIND)) * 0.85;
        g.globalAlpha = a * 0.9;
        stamp(g, paleGlow(), behind.x, behind.feet - 26);
        g.globalAlpha = a;
        figure(g, him, behind.x + Math.sin(t / 140) * 1.2, behind.feet, { f: 1, ground: true });
        g.globalAlpha = 1;
      }
      if (t >= S.ASK[0] && t < S.ASK[1]) {
        const u = span(t, ...S.ASK);
        const pop = Math.min(1, span(t, S.ASK[0], S.ASK[0] + 160) * 1.25);
        g.save();
        g.globalAlpha = 1 - span(t, S.ASK[1] - 220, S.ASK[1]);
        g.translate(mx + 3, my - 64 + Math.sin(u * 12) * 1.5);
        g.scale(pop, pop);
        g.font = 'italic 900 26px Tourney, Sora, sans-serif';
        g.textAlign = 'center';
        g.lineWidth = 4;
        g.strokeStyle = INK;
        g.strokeText('?', 0, 0);
        g.fillStyle = '#fff1b8';
        g.fillText('?', 0, 0);
        g.restore();
      }
      // Every candle flares back at once.
      if (t >= S.BURST && t < S.BURST + 420) {
        g.globalAlpha = 0.22 * (1 - span(t, S.BURST, S.BURST + 420));
        g.fillStyle = '#ffd690';
        g.fillRect(-700, -500, 2400, 1600);
        g.globalAlpha = 1;
      }
      for (const b of flyers) drawBat(g, b.x, b.y, b.s, Math.abs(Math.sin(b.ph)));
    },
    camera(now, view) {
      const t = start === null ? 0 : now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const onMe = { x: youX(t) + 80, y: my - 40, z: 1.7 };
      const wide = { x: 480, y: 280, z: 1.15 };
      const creep = blend(wide, { x: hx, y: hy - 20, z: 1.7 }, 0.6);
      const atBack = { x: mx - 10, y: my - 34, z: 1.95 };
      const shelf = { x: hx, y: hy - 10, z: 1.6 };
      if (t < S.SNUFF[0]) return onMe;
      if (t < S.EYES[0]) return blend(onMe, wide, ease(span(t, S.SNUFF[0], S.SNUFF[0] + 1700)));
      if (t < S.BREATH - 150) return blend(wide, creep, ease(span(t, ...S.EYES)));
      if (t < S.BURST) return blend(creep, atBack, ease(span(t, S.BREATH - 150, S.BREATH + 300)));
      if (t < S.BACK[0]) return blend(atBack, shelf, ease(span(t, S.BURST + 120, S.REVEAL[1])));
      if (t < S.BACK[1]) return blend(shelf, home, ease(span(t, ...S.BACK)));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
      setCandles(null);
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// Mae's entrance, Area 17: "The Reflection" (Adrian picked it, Nov 8; every beat, timing and sound below is mine, unconfirmed).
// Night at the Five Eaves. The camera lies low over the open water left of the bridge, where you stand looking down: the moon lies on the
// water, and in it a woman stands upside down, her reflection, with nobody above it. A red petal drifts down and touches the water; the rings
// break her up and she's gone. The camera lifts across the pond to the top roof: she's been standing there all along, looking at the moon.
// She turns. Her three fan guards drop onto the roofs below her one by one, then all three raise their fans at once, the music starts, card.
// A rematch gets the short cut: the roof, the guards, the fans, the card.
// Adrian, Nov 15: first you walk along the rock under the tree and jump onto the bridge, then you see her. WALK, JUMP and IN are mine.
const MR_WALK = { FROM: 52, EDGE: 114, WALK: [200, 1500], JUMP: [1550, 2150], LOOK: 2700, IN: 3000 };
const MR = Object.fromEntries(
  Object.entries({ PETAL: [1300, 2500], BREAK: [2500, 3500], TILT: [3300, 5000], TURN: 5200, DROPS: [5700, 6100, 6500], FANS: [7000, 8200], CARD: 7300, BACK: [8400, 9200], DONE: 9800 }).map(([k, v]) => [
    k,
    Array.isArray(v) ? v.map((x) => x + MR_WALK.IN) : v + MR_WALK.IN,
  ]),
);
const MR_SHORT = { DROPS: [300, 650, 1000], FANS: [1400, 2400], CARD: 1600, BACK: [2600, 3300], DONE: 3900 };
// A guard falls this far, this fast, onto her spot.
const GUARD_FALL = 220;
const GUARD_MS = 320;
// Where her reflection stands: in the moon's own reflection, on the open water left of the bridge.
const RX = 196;
const PETAL = '#c43a3a';

// One red petal, turning.
function petal(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = PETAL;
  g.beginPath();
  g.ellipse(0, 0, 3.4, 1.8, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// The moon on the water and her standing in it, upside down, cut into thin rows that each sway on their own. `broken` 0 is still water, 1 is gone.
function reflection(g, t, broken) {
  const a = (1 - broken) * 0.8;
  if (a <= 0.01) return;
  const her = silhouetteSprite(MAE, -1, '#04060c');
  // Squashed, so all of it fits in the strip of water above the bottom movie bar.
  for (let row = 0; row < 30; row += 2) {
    const dx = Math.sin(row * 0.6 + t * 0.004) * 0.6 + Math.sin(row * 0.9 + t * 0.02) * broken * 12;
    g.save();
    g.beginPath();
    g.rect(RX - 40, LAVA_Y + row, 80, 2);
    g.clip();
    g.translate(dx, 0);
    g.globalAlpha = a * (1 - row / 44);
    g.fillStyle = '#f4e6bc';
    g.beginPath();
    g.ellipse(RX + 3, LAVA_Y + 13, 16, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.translate(RX, LAVA_Y);
    g.scale(0.62, -0.45);
    stamp(g, her, 0, 0);
    g.restore();
  }
  g.globalAlpha = 1;
}

function maeEntrance(stop, you, boss, card, met) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const spots = stop.guards ?? [];
  const T = met ? MR_SHORT : MR;
  let start = null;
  let barsOut = null;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const KEYS = ['song', 'night', 'st0', 'st1', 'st2', 'st3', 'jump', 'landed', 'look', 'drip', 'tilt', 'turn', 'fans', 'card', 'cardOff', ...spots.map((_, i) => `g${i}`)];

  return {
    tick(now) {
      start ??= now;
      const t = now - start;
      once('song', 0, t, () => setSong('none'));
      if (!met) {
        once('night', 200, t, () => play('night'));
        [400, 750, 1100, 1450].forEach((at, i) => once(`st${i}`, at, t, () => play('step')));
        once('jump', MR_WALK.JUMP[0], t, () => play('swoosh'));
        once('landed', MR_WALK.JUMP[1], t, () => (play('thud'), Fx.trigger({ k: 'land', x: mx, y: my - BODY, f: 1 })));
        once('look', MR_WALK.LOOK, t, () => play('step'));
        once('drip', MR.PETAL[1], t, () => play('drip'));
        once('tilt', MR.TILT[0], t, () => play('whisper'));
        once('turn', MR.TURN, t, () => play('swoosh'));
      }
      spots.forEach(([x, y], i) =>
        once(`g${i}`, T.DROPS[i], t, () => {
          play('thud');
          Fx.trigger({ k: 'land', x, y: y - BODY, f: -1 });
        }),
      );
      once('fans', T.FANS[0], t, () => {
        play('unfold');
        play('snap');
        setSong(stop.song ?? 'fight');
      });
      once('card', T.CARD, t, () => card(true));
      once('cardOff', T.DONE - 250, t, () => card(false));
    },
    done: (now) => start !== null && now - start >= T.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - T.DONE);
      for (const k of KEYS) fired.add(k);
      setSong(stop.song ?? 'fight');
      card(false, true);
    },
    hero(g, o, id, now) {
      const i = id - boss - 1;
      const guard = i >= 0 && i < spots.length;
      if (start === null) return guard;
      const t = now - start;
      // Along the rock, a jump across the water onto the bridge, a look ahead, then down at the water behind: her reflection.
      if (id === you && !met && t < MR.TILT[0]) {
        const W = MR_WALK;
        const rock = 420;
        if (t < W.JUMP[0]) {
          const u = span(t, ...W.WALK);
          figure(g, o, mix(W.FROM, W.EDGE, u), rock, { f: 1, ground: true, vx: u > 0 && u < 1 ? 1.2 : 0 });
        } else if (t < W.JUMP[1]) {
          const u = span(t, ...W.JUMP);
          figure(g, o, mix(W.EDGE, mx, u), mix(rock, my, u) - 4 * 70 * u * (1 - u), { f: 1, vx: 2 });
        } else figure(g, o, mx, my, { f: t < W.LOOK ? 1 : -1, ground: true });
        return true;
      }
      // She faces the moon, away from you, until she turns.
      if (id === boss && !met && t < MR.TURN) {
        figure(g, o, hx, hy, { f: 1, ground: true });
        return true;
      }
      if (!guard) return false;
      const [x, y] = spots[i];
      const land = T.DROPS[i];
      if (t < land - GUARD_MS) return true;
      if (t < land) {
        const u = 1 - (land - t) / GUARD_MS;
        figure(g, o, x, y - GUARD_FALL * (1 - u * u), { f: -1 });
        return true;
      }
      // All three raise their fans together.
      if (t >= T.FANS[0] && t < T.FANS[1]) {
        figure(g, { ...o, skin: true }, x, y, { f: -1, ground: true });
        return true;
      }
      return false;
    },
    // Over everything: her reflection, the petal that breaks it, and the rings it leaves.
    front(g, now) {
      if (start === null || met) return;
      const t = now - start;
      if (t >= MR.BREAK[1] + 1200) return;
      reflection(g, t, ease(span(t, ...MR.BREAK)));
      if (t >= MR.PETAL[0] && t < MR.PETAL[1]) {
        const u = span(t, ...MR.PETAL);
        petal(g, RX + 40 * (1 - u) + Math.sin(u * 9) * 10, LAVA_Y - 190 * (1 - u), u * 7);
      }
      if (t >= MR.PETAL[1]) {
        g.strokeStyle = '#e8e2c8';
        g.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const u = span(t, MR.PETAL[1] + k * 260, MR.PETAL[1] + k * 260 + 1400);
          if (u <= 0 || u >= 1) continue;
          g.globalAlpha = (1 - u) * 0.5;
          g.beginPath();
          g.ellipse(RX, LAVA_Y + 2, 6 + u * 70, 1.5 + u * 6, 0, 0, Math.PI * 2);
          g.stroke();
        }
        g.globalAlpha = 1;
        if (t < MR.PETAL[1] + 1600) petal(g, RX + (t - MR.PETAL[1]) * 0.004, LAVA_Y + 1, 0.2);
      }
    },
    camera(now, view) {
      if (start === null) return null;
      const t = now - start;
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });
      const roof = { x: hx, y: hy - 30, z: 2 };
      const ranks = { x: 805, y: 300, z: 1.45 };
      if (met) {
        if (t < T.BACK[0]) return ranks;
        if (t < T.BACK[1]) return blend(ranks, home, ease(span(t, ...T.BACK)));
        return null;
      }
      const water = { x: 240, y: 446, z: 2.6 };
      // Follow you along the rock and over the gap, then settle low on the water at your feet.
      const W = MR_WALK;
      const youX = t < W.JUMP[0] ? mix(W.FROM, W.EDGE, span(t, ...W.WALK)) : mix(W.EDGE, mx, span(t, ...W.JUMP));
      const follow = { x: Math.max(youX + 60, view.l + view.w / (2 * 1.9)), y: 380, z: 1.9 };
      if (t < W.JUMP[1]) return follow;
      if (t < W.IN) return blend(follow, water, ease(span(t, W.JUMP[1], W.IN)));
      if (t < MR.TILT[0]) return water;
      if (t < MR.TILT[1]) return blend(water, roof, ease(span(t, ...MR.TILT)));
      if (t < MR.DROPS[0] - 500) return roof;
      if (t < MR.BACK[0]) return blend(roof, ranks, ease(span(t, MR.DROPS[0] - 500, MR.DROPS[0] + 300)));
      if (t < MR.BACK[1]) return blend(ranks, home, ease(span(t, ...MR.BACK)));
      return null;
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}

// ---------- Mech William's entrance, "Suit Up" (Area 14; Adrian, Nov 8; docs/search.md) ----------
// The road ends on the foundry roof with you breaking its skylight (campaign.js `drop`), so this opens mid-fall: glass coming down and the
// camera dropping with you to the floor. William, out of the mech, is at its cradle with her parts laid round it; Greg wakes and growls,
// William turns. Then the talk (his surprise, then him accepting it). Then the suit-up, the face-off's `suit` beat: the cradle's magnet lifts
// him and every part off the floor and flings them out of the bay, then calls them back one at a time. Each streaks in, slows, lines up,
// slams on and locks to the part before it: latches across the seam, bolts spinning down, a line of light along the joint. The dome last.
// Her lamps light, her first step, the card "Mech William", then the face-off lines. Full every time. Adrian's: the drop, the surprise,
// accepting it, the lift, the parts flying out and back one by one, locking to each other, the helmet last. Mine, unconfirmed: every timing,
// the part order, the directions, the lock details, the camera and the sounds.
const MW = { SMASH: 80, FALL: [120, 1150], UP: [1250, 1850], WAKE: 1550, TURN: [1850, 2150], DONE: 2650 };
// Where your fall starts: above the bay's ceiling, so you come in through the hole.
const FALL_TOP = -70;
// The suit-up, from the beat. The parts lift (0 to SCATTER[0]) and are flung out (to SCATTER[1]); from SUIT0 one comes back every PART_MS:
// FLY to just off him, SNAP onto him, then LOCK.
const SCATTER = [500, 1050];
const SUIT0 = 1400;
const PART_MS = 900;
const FLY = 430;
const SNAP = 110;
const LOCK = 420;
// How far out of the bay they go.
const FAR = 640;
// The parts in the order they come back: the layers each one adds, where it lies before (x on the floor), its top and bottom in her frame
// (so it rests on the floor), the way it leaves and comes back (`from`, in her frame: x flips with her), and the joint it locks on at (`joint`:
// y in her frame and the x of each latch). The basket doesn't fly: Greg leaps up and its front shuts over him.
const PARTS = [
  { layers: ['legfar', 'leg'], x: 205, top: -30, bottom: 0, from: [-1, 0.15], joint: { y: -27, xs: [-9, 9] } },
  { layers: ['hips'], x: 248, top: -28, bottom: -18, from: [1, -0.25], joint: { y: -19, xs: [-10, 0, 10] } },
  { layers: ['torso'], x: 395, top: -64, bottom: -19, from: [0.15, -1], joint: { y: -26, xs: [-12, 0, 12] } },
  { layers: ['core'], x: 440, top: -48, bottom: -21, from: [1, 0.05], joint: { y: -34, xs: [-6, 6] } },
  { layers: ['stacks'], x: 480, top: -88, bottom: -58, from: [-0.7, -1], joint: { y: -60, xs: [-17, -9] } },
  { layers: ['clamp'], x: 515, top: -62, bottom: -30, from: [-1, -0.45], joint: { y: -52, xs: [-15, -11] } },
  { layers: ['cannon'], x: 545, top: -56, bottom: -22, from: [1, -0.55], joint: { y: -50, xs: [12, 16] } },
  { layers: ['basket'], greg: true, joint: { y: -62, xs: [-19, -13] } },
];
// The dome: off its stand with the rest, and last back, lowered from straight above.
const DOME = { layers: ['dome'], top: -72, bottom: -40, from: [0.25, -1], joint: { y: -48, xs: [-10, 0, 10] } };
const HELMET = SUIT0 + PARTS.length * PART_MS;
const SB = { LIFT: [0, 1000], HELMET, SEAL: HELMET + 900, EYES: [HELMET + 1150, HELMET + 1350], FLARE: HELMET + 1550, LIVE: HELMET + 1650, STEP: HELMET + 1950, CARD: HELMET + 2150, CARD_OFF: HELMET + 3950, DONE: HELMET + 4150 };
// The bay's skylight right over where you land (art.js bayHall: one every 96 from x 20, 80 wide, y 4 to 42).
const SKYLIGHT = { x: 596, y: 4, w: 80, h: 38 };
const GREG_NAP = 166;
// The dome waits on a stand by his bench, past where you land.
const DOME_STAND = 770;
// Parts waiting on the floor are drawn plain, not in his team colour.
const PLAIN = '#8f8a7c';

function mechEntrance(stop, you, boss, card) {
  const [mx, my] = stop.start.you;
  const [hx, hy] = stop.start.boss;
  const f = Math.sign(mx - hx) || 1;
  const hole = { x: SKYLIGHT.x + SKYLIGHT.w / 2, y: SKYLIGHT.y + SKYLIGHT.h };
  let start = null;
  let netAt = null;
  let last = 0;
  let barsOut = null;
  const fired = new Set();
  const bits = [];
  const puffs = [];
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const shards = (x, y, n, up = 1) => {
    for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 50, y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * up, s: 1.5 + Math.random() * 3, c: ['#9fb0c8', '#dfe8f0', '#3a4a66'][i % 3], life: 120, glass: true });
  };
  const sparks = (x, y, n) => {
    for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: -1 - Math.random() * 3, s: 1.6 + Math.random() * 1.4, c: Math.random() < 0.5 ? '#fff4d4' : '#ffb32e', life: 30 + Math.random() * 25 });
  };
  const steam = (x, y, n) => {
    for (let i = 0; i < n; i++) puffs.push({ x: x + (Math.random() - 0.5) * 40, y: y - Math.random() * 30, vx: (Math.random() - 0.5) * 0.8, vy: -0.4 - Math.random() * 0.6, s: 8 + Math.random() * 10, life: 60 + Math.random() * 30 });
  };
  // Time into the suit-up, or -1 before it.
  const st = (now) => (netAt === null ? -1 : now - netAt);
  const backAt = (i) => SUIT0 + i * PART_MS;
  const setAt = (i) => backAt(i) + FLY + SNAP;
  // Where a part's frame sits when it rests on the floor.
  const restOf = (p, x) => ({ x, y: hy - p.bottom, rot: 0 });
  // Where a part goes when it's flung: out of the bay the way it'll come back. Her frame faces you, so x flips with her.
  const awayOf = (p, from) => ({ x: from.x + p.from[0] * f * FAR, y: from.y + p.from[1] * FAR * 0.55, rot: 0 });
  const spinOf = (p) => (p.from[0] * f >= 0 ? 1 : -1);
  // Where part p is at suit-up time u, or null while it's off screen or once it's on him. `team` says it's lit in his colour.
  function partAt(p, i, u) {
    const rest = restOf(p, p.x ?? DOME_STAND);
    if (p === DOME) rest.y = hy + 26;
    if (u < SCATTER[0]) {
      // The magnet takes them off the floor: up a little, trembling.
      const k = ease(span(u, 0, SCATTER[0]));
      return { x: rest.x + Math.sin(u / 23 + i) * k, y: rest.y - k * (34 + (i % 3) * 8), rot: Math.sin(u / 31 + i * 2) * 0.05 * k };
    }
    const up = { x: rest.x, y: rest.y - (34 + (i % 3) * 8) };
    if (u < SCATTER[1]) {
      // Flung, faster and faster, spinning, a part at a time a few ms apart.
      const k = span(u, SCATTER[0] + i * 25, SCATTER[1]);
      const away = awayOf(p, up);
      return { x: mix(up.x, away.x, k * k), y: mix(up.y, away.y, k * k), rot: spinOf(p) * k * k * 5 };
    }
    const s = p === DOME ? HELMET : backAt(i);
    if (u < s) return null;
    const near = { x: hx + p.from[0] * f * 30, y: hy + p.from[1] * 26 };
    const fly = p === DOME ? 650 : FLY;
    const snap = p === DOME ? 250 : SNAP;
    if (u < s + fly) {
      // Back in: fast from off screen, braking hard, the spin running down as it lines up.
      const k = span(u, s, s + fly);
      const out = 1 - (1 - k) ** 3;
      const away = awayOf(p, { x: hx, y: hy - 40 });
      return { x: mix(away.x, near.x, out), y: mix(away.y, near.y, out), rot: spinOf(p) * (1 - k) ** 2 * 6, team: true };
    }
    if (u < s + fly + snap) {
      const k = span(u, s + fly, s + fly + snap);
      return { x: mix(near.x, hx, k * k), y: mix(near.y, hy, k * k), rot: 0, team: true };
    }
    return null;
  }
  // A part drawn turned about its own middle.
  function drawPart(g, p, at, team) {
    const mid = (p.top + p.bottom) / 2;
    const face = at.team ? f : 1;
    g.save();
    g.translate(at.x, at.y + mid);
    g.rotate(at.rot);
    for (const k of p.layers) Mech.stampSuitPart(g, k, 0, -mid, face, at.team ? team : PLAIN);
    g.restore();
  }
  // The lock, once a part is on: steel tongues slide out of it across the seam into the part before, hex bolts spin down through them, and a
  // line of light runs along the joint and goes out.
  function lockOn(g, p, t0, u) {
    if (u < t0 || u > t0 + LOCK + 260) return;
    const jy = hy + p.joint.y;
    const xs = p.joint.xs.map((x) => hx + x * f);
    const lo = Math.min(...xs) - 7;
    const hi = Math.max(...xs) + 7;
    // The seam: a hot line, and a bright bead running along it.
    const glow = 1 - span(u, t0 + LOCK, t0 + LOCK + 260);
    g.fillStyle = `rgba(255,206,110,${(0.8 * glow).toFixed(3)})`;
    g.fillRect(lo, jy - 0.8, hi - lo, 1.6);
    const run = span(u, t0, t0 + LOCK * 0.7);
    if (run < 1) {
      g.fillStyle = '#fff4d4';
      g.beginPath();
      g.arc(mix(lo, hi, f > 0 ? run : 1 - run), jy, 2.2, 0, Math.PI * 2);
      g.fill();
    }
    xs.forEach((x, n) => {
      // The tongue: out across the seam, one up, one down.
      const out = ease(span(u, t0 + n * 40, t0 + 140 + n * 40));
      const dir = n % 2 ? 1 : -1;
      const len = 7 * out;
      if (len > 0.5) {
        outlined(g, '#8a8f96', () => g.rect(x - 1.6, dir > 0 ? jy - 1 : jy + 1 - len, 3.2, len), 1);
        g.fillStyle = '#c9a24a';
        g.fillRect(x - 1.6, dir > 0 ? jy - 1 + len - 1.4 : jy + 1 - len, 3.2, 1.4);
      }
      // The bolt: spins in once the tongue is home, then sits flush.
      const bolt = span(u, t0 + 160 + n * 40, t0 + LOCK);
      if (bolt <= 0) return;
      const r = 2.6;
      outlined(g, '#5a5e64', () => g.arc(x, jy - dir * 4, r, 0, Math.PI * 2), 1);
      const a = (1 - bolt) ** 2 * 14;
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r, jy - dir * 4 + Math.sin(a) * r);
      g.lineTo(x - Math.cos(a) * r, jy - dir * 4 - Math.sin(a) * r);
      g.stroke();
    });
  }
  const KEYS = ['song', 'smash', 'fall', 'land', 'wake', 'turn', 'lift', 'fling', 'helmet', 'seal', 'eye0', 'eye1', 'flare', 'step', 'card', 'cardOff', 'domeIn', ...['p', 'g', 'l', 'b'].flatMap((c) => PARTS.map((_, i) => `${c}${i}`))];

  return {
    tick(now) {
      start ??= now;
      const dt = Math.min(50, now - (last || now));
      last = now;
      const t = now - start;
      once('song', 0, t, () => setSong('none'));
      once('smash', MW.SMASH, t, () => (play('glass'), shards(hole.x, hole.y, 26, 2)));
      once('fall', MW.FALL[0] + 200, t, () => shards(hole.x, hole.y, 12, 0.5));
      once('land', MW.FALL[1], t, () => {
        play('heavyland');
        Fx.addShake(6);
        shards(mx, my - 4, 8, 3);
      });
      once('wake', MW.WAKE, t, () => play('growl'));
      once('turn', MW.TURN[0], t, () => play('step'));
      const u = st(now);
      if (u >= 0) {
        once('lift', 0, u, () => (play('maghum'), play('lever')));
        once('fling', SCATTER[0], u, () => (play('dash'), play('motor'), Fx.addShake(3)));
        PARTS.forEach((p, i) => {
          once(`g${i}`, backAt(i), u, () => play(p.greg ? 'bark' : 'dash'));
          once(`p${i}`, setAt(i), u, () => {
            play(p.greg ? 'clank' : 'clampcable');
            play('hiss');
            Fx.addShake(i === 0 || i === 2 ? 5 : 3);
            sparks(hx + p.joint.xs[0] * f, hy + p.joint.y, 10);
            steam(hx, hy + p.joint.y, i === 2 ? 14 : 4);
            if (p.layers.includes('cannon')) play('casing');
            if (p.layers.includes('stacks')) play('chuff');
          });
          once(`l${i}`, setAt(i) + 140, u, () => play('tick'));
          once(`b${i}`, setAt(i) + 300, u, () => play('clank'));
        });
        once('domeIn', SB.HELMET, u, () => play('motor'));
        once('seal', SB.SEAL, u, () => (play('hiss'), play('clank'), Fx.addShake(4), steam(hx, hy - 64, 8)));
        once('eye0', SB.EYES[0], u, () => play('tick'));
        once('eye1', SB.EYES[1], u, () => play('tick'));
        once('flare', SB.FLARE, u, () => (play('corewhine'), sparks(hx + 5 * f, hy - 34, 14)));
        once('step', SB.STEP, u, () => (play('mechstep'), play('chuff'), Fx.addShake(7), steam(hx - 13 * f, hy - 86, 6)));
        once('card', SB.CARD, u, () => (card(true), setSong(stop.song ?? 'fight')));
        once('cardOff', SB.CARD_OFF, u, () => card(false));
      }
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += (b.glass ? 0.28 : 0.2) * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        if (b.y > hy && b.vy > 0) {
          b.y = hy;
          b.vy *= -0.3;
          b.vx *= 0.6;
        }
        b.life -= k;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      for (const p of puffs) {
        p.x += p.vx * k;
        p.y += p.vy * k;
        p.s += 0.25 * k;
        p.life -= k;
      }
      for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].life <= 0) puffs.splice(i, 1);
    },
    done: (now) => start !== null && now - start >= MW.DONE,
    // The suit-up: started by the face-off's beat, done once the card has had its time.
    net(now) {
      netAt ??= now;
    },
    netDone: (now) => netAt !== null && now - netAt >= SB.DONE,
    skip(now) {
      start = Math.min(start ?? now, now - MW.DONE);
      netAt = Math.min(netAt ?? now, now - SB.DONE);
      for (const k of KEYS) fired.add(k);
      bits.length = 0;
      puffs.length = 0;
      setSong(stop.song ?? 'fight');
      card(false, true);
    },
    // Behind the fighters: the broken skylight, the parts waiting on the floor, the dome on its stand, Greg.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      const u = st(now);
      if (t >= MW.SMASH) {
        // The pane's gone: clean night through it, and teeth of glass left in the frame.
        g.fillStyle = '#17284c';
        g.fillRect(SKYLIGHT.x + 20, SKYLIGHT.y, 40, SKYLIGHT.h);
        g.fillStyle = 'rgba(200,214,232,.55)';
        for (const [x, w, d] of [[20, 6, 9], [30, 4, 5], [44, 7, 11], [54, 5, 6]]) {
          g.beginPath();
          g.moveTo(SKYLIGHT.x + x, SKYLIGHT.y + SKYLIGHT.h);
          g.lineTo(SKYLIGHT.x + x + w / 2, SKYLIGHT.y + SKYLIGHT.h - d);
          g.lineTo(SKYLIGHT.x + x + w, SKYLIGHT.y + SKYLIGHT.h);
          g.fill();
        }
        // Moonlight down through the hole while you land.
        const beam = 0.12 * (1 - span(t, MW.UP[1], MW.DONE + 800));
        if (beam > 0.003) {
          g.fillStyle = `rgba(200,214,240,${beam.toFixed(3)})`;
          g.beginPath();
          g.moveTo(hole.x - 20, hole.y);
          g.lineTo(hole.x + 20, hole.y);
          g.lineTo(hole.x + 60, my);
          g.lineTo(hole.x - 50, my);
          g.closePath();
          g.fill();
        }
      }
      // The parts lying ready round the cradle, and the dome on its stand, until the magnet takes them.
      if (u < 0) {
        for (const p of PARTS) if (!p.greg) for (const k of p.layers) Mech.stampSuitPart(g, k, p.x, hy - p.bottom, 1, PLAIN);
        Mech.stampSuitPart(g, 'dome', DOME_STAND, hy + 26, 1, PLAIN);
      }
      if (u < SB.HELMET) outlined(g, '#2a2c30', () => g.rect(DOME_STAND - 3, hy - 34, 6, 34), 1.6);
      // Greg: asleep by the cradle, then up and growling at you, until he leaps for his basket.
      if (u >= backAt(7)) return;
      if (t < MW.WAKE) Fx.drawHound(g, GREG_NAP, hy, -1, 4, 0, Fx.GREG_SIZE);
      else Fx.drawHound(g, GREG_NAP, hy, f, 2, 0, Fx.GREG_SIZE);
    },
    hero(g, o, id, now) {
      if (start === null) return id === you || id === boss;
      const t = now - start;
      if (id === you) {
        if (t >= MW.UP[1]) return false;
        if (t < MW.FALL[0]) return true;
        if (t < MW.FALL[1]) {
          const k = span(t, ...MW.FALL);
          figure(g, o, mix(hole.x, mx, k), mix(FALL_TOP, my, k * k), { f: -f, rot: Math.sin(k * Math.PI) * 0.4 });
          return true;
        }
        // Landed in a crouch, then up.
        figure(g, o, mx, my, { f: -f, ground: true, sy: mix(0.72, 1, ease(span(t, ...MW.UP))) });
        return true;
      }
      if (id !== boss) return false;
      const u = st(now);
      if (u >= SB.LIVE) return false;
      const team = o.color;
      // Him, out of the mech: back to you at the cradle, turning, then lifted by its magnet until the torso closes round him.
      const torsoSet = setAt(2);
      if (u < torsoSet) {
        const lift = u < 0 ? 0 : ease(span(u, ...SB.LIFT));
        const bob = Math.sin(Math.max(0, u) / 380) * 2 * lift;
        const face = t < mix(...MW.TURN, 0.5) ? -f : f;
        g.globalAlpha = 1 - span(u, torsoSet - 120, torsoSet);
        figure(g, { ...o, mech: false }, hx, hy - lift * 30 + bob, { f: face, ground: lift === 0, noGun: true });
        g.globalAlpha = 1;
        // The magnet's field under him while he hangs there.
        if (lift > 0) {
          g.strokeStyle = `rgba(255,214,140,${(0.25 * lift).toFixed(3)})`;
          g.lineWidth = 1.2;
          g.setLineDash([3, 5]);
          g.lineDashOffset = -now / 40;
          for (const r of [10, 18, 26]) {
            g.beginPath();
            g.ellipse(hx, hy - 4, r * 1.6, r * 0.45, 0, Math.PI, Math.PI * 2);
            g.stroke();
          }
          g.setLineDash([]);
        }
      }
      if (u < 0) return true;
      // Every part already on, back to front. Once the torso is on, he's in his seat; the dome replaces that.
      const set = new Set();
      PARTS.forEach((p, i) => u >= setAt(i) && p.layers.forEach((k) => set.add(k)));
      if (u >= torsoSet) set.add(u >= SB.SEAL ? 'dome' : 'pilot');
      for (const k of Mech.SUIT_LAYERS) if (set.has(k)) Mech.stampSuitPart(g, k, hx, hy, f, team);
      // The ones in the air: lifting, flung, or on their way back with a smear of where they just were.
      [...PARTS, DOME].forEach((p, i) => {
        if (p.greg) return;
        const at = partAt(p, i, u);
        if (!at) return;
        if (at.team && at.rot) {
          for (const [back, a] of [[70, 0.14], [35, 0.28]]) {
            const was = partAt(p, i, u - back);
            if (!was?.team) continue;
            g.globalAlpha = a;
            drawPart(g, p, was, team);
          }
          g.globalAlpha = 1;
        }
        drawPart(g, p, at, team);
      });
      // Each part locking to the one before it, and the dome sealing.
      PARTS.forEach((p, i) => lockOn(g, p, setAt(i), u));
      lockOn(g, DOME, SB.SEAL, u);
      // Greg's leap up to the shoulder; the basket's front shuts over him as he lands.
      const leap = backAt(7);
      if (u >= leap && u < setAt(7)) {
        const k = span(u, leap, setAt(7));
        const to = { x: hx - 15 * f, y: hy - 66 };
        Fx.drawHound(g, mix(GREG_NAP, to.x, k), mix(hy, to.y, k) - Math.sin(k * Math.PI) * 60, f, 1, 0, Fx.GREG_SIZE);
      }
      // The core comes on when it's set and flares at the end; the eye-lamps light one, two after the seal.
      const fire = u >= setAt(3) ? ease(span(u, setAt(3), setAt(3) + 400)) * (u >= SB.FLARE ? 1 : 0.55) : 0;
      const eyes = u >= SB.EYES[1] ? 1 : u >= SB.EYES[0] ? 0.5 : 0;
      Mech.stampSuitLight(g, hx, hy, f, fire, eyes);
      return true;
    },
    // Over everything: glass, sparks and steam.
    front(g) {
      if (start === null) return;
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 25);
        g.fillStyle = b.c;
        g.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s);
      }
      g.fillStyle = '#d8d4cc';
      for (const p of puffs) {
        g.globalAlpha = Math.min(0.45, p.life / 90);
        g.beginPath();
        g.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    },
    camera(now, view) {
      const top = { x: hole.x - 20, y: 150, z: 1.35 };
      if (start === null) return top;
      const t = now - start;
      const blend = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) });
      const home = { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const onYou = { x: mx - 30, y: my - 50, z: 1.6 };
      const onHim = { x: hx + 20, y: hy - 50, z: 1.6 };
      const two = { x: (hx + mx) / 2, y: hy - 70, z: 1.3 };
      const wide = { x: hx + 80, y: hy - 90, z: 1.1 };
      const suit = { x: hx + 30, y: hy - 70, z: 1.9 };
      const face = { x: hx + 5, y: hy - 70, z: 2.3 };
      const u = st(now);
      if (u < 0) {
        // Down with you, from the hole to the floor.
        if (t < MW.FALL[1]) {
          const k = span(t, ...MW.FALL);
          return { x: mix(top.x, onYou.x, k), y: Math.max(top.y, mix(FALL_TOP, my, k * k) - 20), z: mix(top.z, onYou.z, k) };
        }
        if (t < MW.WAKE) return onYou;
        if (t < MW.DONE) return blend(onYou, onHim, ease(span(t, MW.WAKE, MW.TURN[1])));
        return blend(onHim, two, ease(span(t, MW.DONE, MW.DONE + 900)));
      }
      // Wide while they fly off, then in close; each lock pulls the camera in onto its joint for a moment.
      if (u < SUIT0) return u < SCATTER[0] ? blend(two, wide, ease(span(u, 0, SCATTER[0]))) : blend(wide, suit, ease(span(u, SCATTER[1], SUIT0)));
      if (u < SB.HELMET) {
        const i = Math.min(PARTS.length - 1, Math.floor((u - SUIT0) / PART_MS));
        const p = PARTS[i];
        const k = Math.sin(Math.PI * span(u, setAt(i) - 80, setAt(i) + LOCK + 120)) * 0.55;
        const xs = p.joint.xs;
        return blend(suit, { x: hx + ((xs[0] + xs[xs.length - 1]) / 2) * f, y: hy + p.joint.y, z: 2.5 }, k);
      }
      if (u < SB.STEP) return blend(suit, face, ease(span(u, SB.HELMET, SB.SEAL)));
      if (u < SB.CARD_OFF) return blend(face, two, ease(span(u, SB.STEP, SB.STEP + 900)));
      return blend(two, home, ease(span(u, SB.CARD_OFF, SB.DONE)));
    },
    bars(now) {
      if (start === null) return 0;
      const inn = ease(span(now - start, 0, BARS_IN));
      return barsOut === null ? inn : inn * (1 - ease(clamp01((now - barsOut) / 420)));
    },
    leave(now) {
      barsOut ??= now;
    },
    gone: (now) => barsOut !== null && now - barsOut > 420,
  };
}
