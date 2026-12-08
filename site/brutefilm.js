// Area 1's brute, Big Juno (Adrian, Nov 26: "the coolest one, it sets the standard"; Nov 29: a grenade man now, alone, and the Powder
// Bridge). Two films.
//
// "Face-Off" (createFaceOff), over the frozen first half as you step onto the bridge's rock (Nov 29, later, Adrian: you see him on the
// right going through a box; he sees you, both of you talk trash, then the fight). The flashbang intro, the flashbang and his shirt
// coming off are gone (his call, the same day).
// "The Rocket" (createRocket), over his fight's frozen room once you've absorbed him (Nov 30, Adrian; replaced "The Last Pin", whose
// grenade came from nowhere): see its note below. The run starts from where you land (client.js `bruteEnter`).
// Both: K asks first, and the Skip lands on the next part you play. Every shot, timing, effect and line mine, unseen.
import { musicBeat, play as sound, playAt, setSong } from './audio.js';
import { bruteBody, mafiaBody } from './boss.js';
import { drawGun, sniperLookOf, stampHero } from './heroes.js';
import { O, STATES, airPose, sniperBody, stand } from './sniper.js';
import { BRIDGE_Y, BRUTE_K, PISTOL, W } from './sim.js';
import { PHONE, clamp01, glow } from './paint.js';
import { drawSubtitle as subtitle } from './rescue.js';
import { setBites, setBridge, setStack } from './snow.js';
import { drawBlast, drawRocket, drawTrail } from './rocket.js';

const ease = (u) => u * u * (3 - 2 * u);
// film.js's reading time (not imported: film.js pulls in the films that import this one).
const readMs = (text) => Math.max(1600, 900 + text.length * 62);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const mix = (a, b, u) => a + (b - a) * u;
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
export const BRUTE_NAME = 'Big Juno';
// Mine, for Adrian to change.

// The camera's spring (raid.js's): starts gently, travels, settles without overshoot.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0 };
  return (target, tau, dt) => {
    if (!c) {
      c = { ...target };
      return { ...c };
    }
    const st = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(st, 1e-4));
    for (const k of ['x', 'y', 'z']) {
      v[k] += (w * w * (target[k] - c[k]) - 2 * w * v[k]) * st;
      c[k] += v[k] * st;
    }
    return { ...c };
  };
}

// Him, facing f, feet at (x, y), drawn his size. P: a sniper.js pose.
function drawBrute(g, x, y, f, P, color, t, alpha = 1) {
  if (alpha <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(f * BRUTE_K, BRUTE_K);
  if (alpha < 1) g.globalAlpha = alpha;
  bruteBody(g, { pose: P, t }, 0, 0, false, { color, warm: false }, null, null, null);
  g.restore();
}

// Snow, slate and sparks thrown about: x, y, speed, life (ms), size, colour.
function bitsPool() {
  const bits = [];
  return {
    burst(x, y, n, spread, up, side, cols, life = 1100) {
      for (let k = 0; k < n; k++) bits.push({ x: x + (Math.random() - 0.5) * spread, y, vx: (Math.random() - 0.5) * 2 * side, vy: -Math.random() * up, life: life * (0.6 + Math.random() * 0.6), s: 1.4 + Math.random() * 3, c: cols[k % cols.length] });
    },
    step(dt) {
      const k = dt / 16.7;
      for (const b of bits) {
        b.vy += 0.16 * k;
        b.x += b.vx * k;
        b.y += b.vy * k;
        b.life -= dt;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > 760) bits.splice(i, 1);
    },
    draw(g) {
      for (const b of bits) {
        g.globalAlpha = Math.min(1, b.life / 400);
        g.fillStyle = b.c;
        g.beginPath();
        g.arc(b.x, b.y, b.s / 2, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    },
    clear: () => (bits.length = 0),
  };
}
const SNOW = ['#ffffff', '#e6edf8', '#c8d4e8', '#8ea0c0'];
const SLATE = ['#3a4459', '#262d40', '#5a6684'];
const FIRE = ['#fff6c8', '#ffd35c', '#ffb02e', '#ff7a1a', '#3a3a40'];
// A shake that fades: trauma 0-1, squared.
const shaken = (c, trauma, now, k = 7) => {
  const tr = trauma * trauma;
  if (tr > 0.001) {
    c.x += (Math.sin(now / 23) + Math.sin(now / 37) * 0.6) * k * tr;
    c.y += (Math.cos(now / 29) + Math.sin(now / 41) * 0.6) * (k - 1) * tr;
  }
  return c;
};

// Him on the far rock going through his crate (Nov 29, later, Adrian: "searching a box, on the right side"), facing away, f 1: bent into
// it, then up to straighten his back, then back in (Nov 30, Adrian: no grenade in his hands, the juggling looked unreal). t: ms on his own clock. The road draws this till the film takes him.
function searching(t) {
  const P = stand(Math.sin(t / 800));
  const c = t % 3600;
  const up = c > 2200 && c < 3300 ? Math.sin(((c - 2200) / 1100) * Math.PI) : 0;
  const dig = 1 - up;
  P.lean = 0.05 + 0.3 * dig;
  P.hy -= 0;
  P.arms = [[0.7 + 0.25 * dig + 0.1 * Math.sin(t / 170), 0.84], [mix(0.75 + 0.15 * Math.sin(t / 210 + 1), 0.35, up), 0.84]];
  P.face = 'calm';
  return { P, up };
}
export function drawSearching(g, x, y, color, now) {
  drawBrute(g, x, y, 1, searching(now).P, color, now);
}

// The face-off's talk (Nov 29, later, Adrian: he sees you, both of you talk trash, then the fight). Words mine, his to change.
// Dec 6 (Adrian): the Boss expecting you is out; later the same day he picked these four (words mine): nobody expected you.
const TALK = [
  [0, 'Nobody sneaks up on me while I’m working.'],
  [1, 'You can’t hear anyone over that radio.'],
  [0, 'I’ve got a crate full of grenades for you.'],
  [1, 'Then start throwing.'],
];
// Dec 6 (Adrian): you land and the camera goes to his radio first, the road's music mixing into his record (audio.js 'junoradio',
// `MIX` s) until it takes over; then across to him as he straightens up and turns; then the talk. His card plays the build
// ('junobuild', one bar) and the hook drops on FIGHT! (client.js). The shots' timings and framings mine.
const MIX = 4.5;
const T = { BARS: 600, RADIO: 150, PAN: 4900, SEE: 5500, TURN: 6300, TALK: 7200, CARD: 0, CARD_OFF: 0, END: 0 };
const AT = [];
for (let i = 0, t = T.TALK; i < TALK.length; i++) {
  AT.push(t);
  t += readMs(TALK[i][1]) + 250;
  T.CARD = t;
}
T.CARD_OFF = T.CARD + 1900;
T.END = T.CARD_OFF + 500;
// "Face-Off" (createFaceOff), over the frozen first half as you step onto the bridge's rock: he's been going through his crate on the far
// rock all along with his radio playing on the stack; the camera goes to the radio as its record takes the music over, then to him as
// he straightens up and turns; the two of you talk across the bridge; then his card and the build, and the fight from the last frame,
// the bridge still whole.
// x0: where the arena's x 0 is on the road. juno: [x, y] where he stands (road x). you: your x. radio: [x, y] its speaker (road x).
// name: yours, for your lines. color: his team colour. card(show, instant): his title card (client.js). done(): once, when it ends or
// is skipped. from, hold: dev (`?campaign=1&face=ms&hold`), start that far in, or held there.
export function createFaceOff({ x0, juno, you, radio, name, color, card, done, from = 0, hold = false }) {
  let start = null;
  let camLast = null;
  let view = null;
  let first = null;
  let primed = false;
  let skipAt = null;
  let ended = false;
  const fired = new Set();
  const cam = follower();
  const at = (now) => (start === null ? 0 : hold ? from : now - start + from);
  // A dev start marks what came before it as done without running it.
  const once = (k, t0, t, fn) => t >= t0 && !fired.has(k) && (fired.add(k), t0 >= from - 600 && fn());
  const play = (n) => skipAt === null && sound(n);
  const [jx, jy] = juno;
  const [rx, ry] = radio;
  const mid = x0 + W / 2;
  const end = () => {
    if (ended) return;
    ended = true;
    done();
  };
  function shot(t) {
    // An insert on the radio while its record mixes in; across to him; one two-shot over the bridge for the whole talk (talk shots
    // hold still); then back to the fight's framing.
    // The radio shot pushes in slowly as its record takes over.
    if (t < T.PAN) return [{ x: rx - 30, y: ry + 6, z: 1.8 + 0.5 * ease(span(t, 1200, T.PAN)) }, 1700];
    if (t < T.TALK - 300) return [{ x: jx - 40, y: jy - 58, z: 1.5 }, 1800];
    if (t < T.CARD_OFF) return [{ x: (you + jx) / 2, y: BRIDGE_Y - 72, z: 1.14 }, 1500];
    return [{ x: mid, y: view.t + view.h / 2, z: 1 }, 1100];
  }
  return {
    escape: true,
    lift: true,
    tick(now) {
      start ??= now;
      const t = at(now);
      // The song changes go through skipAt too: a skip lands on FIGHT!, which brings the hook itself.
      once('radio', T.RADIO, t, () => skipAt === null && setSong('junoradio', from ? 0 : MIX));
      once('wind', 200, t, () => play('wind'));
      once('see', T.SEE, t, () => play('scuff'));
      once('turn', T.TURN, t, () => play('scuff'));
      once('card', T.CARD, t, () => (card(true, false), skipAt === null && setSong('junobuild')));
      once('cardoff', T.CARD_OFF, t, () => card(false, false));
      setBridge(null);
      if (!hold && t >= T.END) end();
    },
    done: (now) => start !== null && !hold && at(now) >= T.END,
    // Lands on the fight: his card already gone.
    skip(now) {
      if (skipAt !== null) return;
      skipAt = now;
      card(false, true);
      end();
    },
    back(g, now) {
      if (start === null) return;
      const t = at(now);
      // Still at his crate, then up, then round to you, hands empty (Nov 30, Adrian: no grenade tossed through the talk).
      if (t < T.SEE) return drawSearching(g, jx, jy, color, now);
      const P = stand(Math.sin(t / 900));
      const turned = t >= T.TURN;
      P.face = turned ? 'menace' : 'calm';
      P.lean = 0.05 * (1 - span(t, T.SEE, T.SEE + 300));
      P.tilt = turned ? 0 : -0.15 * span(t, T.SEE + 200, T.TURN);
      const f = turned ? -1 : 1;
      drawBrute(g, jx, jy, f, P, color, now);
    },
    leave() {},
    // Dec 6 (Adrian): you face him the whole talk.
    hero: (g, o) => {
      if (o.isMe) o.f = 1;
      return false;
    },
    // The speaker thumping with the record's kick, warmer as it takes over (a baked glow, 'lighter').
    front(g, now) {
      if (start === null) return;
      const t = at(now);
      const b = musicBeat('junoradio');
      const kick = b === null ? 0.4 + 0.3 * Math.sin(t / 150) : Math.exp(-(b % 1) * 7);
      const k = span(t, T.RADIO, T.RADIO + MIX * 1000) * (1 - span(t, T.PAN + 400, T.TALK));
      if (k <= 0) return;
      g.save();
      g.globalCompositeOperation = 'lighter';
      glow(g, '255,200,120', rx, ry, 10 + kick * 6, (0.18 + 0.32 * kick) * k);
      g.restore();
    },
    camera(now, v, lens) {
      view = v;
      first ??= lens ? { x: lens.l + v.w / lens.z / 2, y: lens.t + v.h / lens.z / 2, z: lens.z } : { x: v.l + v.w / 2, y: v.t + v.h / 2, z: 1 };
      if (start === null) return { ...first, wide: 900, low: 260, high: 220 };
      const t = at(now);
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      if (!primed) {
        primed = true;
        cam(from ? shot(from)[0] : first, 900, 16);
      }
      const [target, tau] = shot(t);
      return { ...cam(target, tau, dt), wide: 900, low: 260, high: 220 };
    },
    bars(now) {
      if (start === null) return 0;
      const t = at(now);
      return ease(span(t, 0, T.BARS)) * (1 - ease(span(t, T.END - 700, T.END)));
    },
    over(g, now, v) {
      if (start === null || skipAt !== null) return;
      const t = at(now);
      TALK.forEach(([who, text], i) => subtitle(g, v, who ? name : BRUTE_NAME, text, t - AT[i], readMs(text)));
    },
    // Only once `done` has gone out (tick ends it), so the page never drops the film before its end has started the next part.
    gone: () => ended,
  };
}

// "The Rocket" (createRocket, Nov 30, Adrian: replaces "The Last Pin", whose grenade came out of nowhere): over his fight's frozen room
// once you've absorbed him. OBTAINED, his grenades are yours on L; then one of the Boss's men down on the left rock, on one knee with a
// rocket launcher on his shoulder; the camera goes to him, he fires, the camera rides the rocket into the stack you stand on, you dash
// off it to the right rock as it hits, the stack breaks up under Juno's body and the snow stubs go with it; then the run.
// body: [x, y] where he lies (the room's x). bb: the bridge as the fight left it (`camp.bb`: the stubs' widths). stubs: the two snow stubs
// whole [[x, w], [x, w]] (the room's x). rock: [x0, x1] the right rock. x0: the room's x 0 on the road.
// color: his men's team colour. done(): once, when it ends or is skipped. landing(): where you end up [x, y] in the room (the run's
// `enter`). His: the plaque after the absorb, the man with the launcher on one knee on the left, the camera to him and along the rocket,
// the stack hit, your dash right, then the run. Mine: every timing, framing and look (the launcher, the backblast, the trail).
// Film time (ms). Nov 30, later: a three-second pan to him on the hut roof, a push in, the glint, the shot; the rocket ridden, slowed to a
// quarter (`SLOW`, film time stretched) as it closes on you mid-dive; the hit; then the camera settles on the run's first frame.
// Dec 6 (Adrian: the lone gunner was weird): after the plaque the rounds rain in from the left; you dodge (the dash's dive and handspring),
// drop flat under a burst, jump with a flip and come down in a safety roll behind Juno's crate table; rounds keep chewing it; you peek over;
// the camera goes with your look to six of the Boss's men on the hut roof and the walk, all firing; one points, the launcher fires.
// Dec 6, later (Adrian: too many rounds; he just stood there; the rolls unreal; keep running into play): fewer rounds in short volleys,
// and he's busy the whole time: the dash left through a burst, flat under the next, a jump, a tucked roll to the crate table, a
// blind fire over it, a reload, a grenade lobbed blind, the peek, an aimed shot that drops one, then the dive off the stack, landing
// running, and play takes over mid-stride.
// Dec 6, latest (Adrian: no grenade, it's bad; quicker; a "!" when the first rounds come; he answers their fire): the grenade's gone,
// the plaque shorter, a beat for the "!" before the dash, the beats closer; he flinches down as rounds hit the table. About 15 s.
const R2 = { PLAQUE: 200, PLAQUE_END: 2400, RAIN: 2500 };
R2.DASH = R2.RAIN + 450;
R2.DUCK = R2.DASH + 850;
R2.JUMP = R2.DUCK + 600;
R2.ROLL = R2.JUMP + 650;
R2.TURN = R2.ROLL + 550;
R2.HUDDLE = R2.TURN + 200;
R2.BLIND = R2.HUDDLE + 550;
R2.RELOAD = R2.BLIND + 1000;
R2.PEEK = R2.RELOAD + 1000;
R2.REVEAL = R2.PEEK + 300;
R2.SHOT1 = R2.REVEAL + 1400;
R2.SHOT2 = R2.SHOT1 + 350;
R2.DUCK2 = R2.SHOT2 + 300;
R2.POINT = R2.DUCK2 + 450;
R2.AIM = R2.POINT + 200;
R2.GLINT = R2.POINT + 1150;
R2.FIRE = R2.POINT + 1600;
R2.GO = R2.FIRE + 880;
R2.HIT = R2.FIRE + 1300;
R2.LAND = R2.GO + 700;
// He lands running and runs this long before play takes over (the road's RUN_DX of new rock is for it).
R2.END = R2.LAND + 1500;
const SLOW = { at: R2.FIRE + 850, len: 350, rate: 0.25 };
// Real ms since the start to the film's ms: everything in the slow window runs at SLOW.rate.
function filmT(real) {
  const a = SLOW.at;
  const b = SLOW.at + SLOW.len / SLOW.rate;
  return real < a ? real : real < b ? a + (real - a) * SLOW.rate : SLOW.at + SLOW.len + (real - b);
}
const ROCKET_TIP = 20;
// Where the tube sits on his shoulder (body units, feet at 0) and how it's pointed.
const SHOULDER = [1, -27];
// The launcher (his own units, the tube along +x from the shoulder): an olive tube with a flared back end, the warhead's bulb and fins
// out of the front while loaded, the sight, the two grips. Ink outline, a lit top line.
function launcher(g, loaded, kick) {
  g.save();
  g.translate(-kick, 0);
  const tube = '#4a5236';
  // The back flare.
  ink(g, '#3a4029', () => {
    g.moveTo(-17, -2.2);
    g.lineTo(-23, -3.6);
    g.lineTo(-23, 3.6);
    g.lineTo(-17, 2.2);
    g.closePath();
  }, 1);
  ink(g, tube, () => g.roundRect(-18, -2.4, 34, 4.8, 1.2), 1.1);
  line(g, 'rgba(225,235,190,.35)', 0.7, [[-16, -1.6], [14, -1.6]]);
  // A gold band near the front: his men's.
  g.fillStyle = '#c9a24a';
  g.fillRect(10, -2.3, 1.6, 4.6);
  // The sight and the two grips.
  ink(g, '#24262c', () => g.rect(1, -5.6, 4, 3.2), 0.8);
  ink(g, '#2c2f36', () => {
    g.moveTo(-1, 2.2);
    g.lineTo(-3, 8);
    g.lineTo(0.5, 8);
    g.lineTo(2, 2.2);
    g.closePath();
  }, 0.8);
  ink(g, '#2c2f36', () => g.rect(7, 2.2, 2.4, 4.4), 0.7);
  if (loaded) {
    // The warhead: a neck, the bulb, the cone.
    ink(g, '#3f4a30', () => g.rect(16, -1.4, 3, 2.8), 0.7);
    ink(g, '#56603f', () => {
      g.moveTo(18.5, -3.4);
      g.quadraticCurveTo(24, -4.2, 27, -1.6);
      g.lineTo(31, 0);
      g.lineTo(27, 1.6);
      g.quadraticCurveTo(24, 4.2, 18.5, 3.4);
      g.closePath();
    }, 0.9);
    line(g, 'rgba(235,240,200,.45)', 0.6, [[20, -2.6], [26, -2.2]]);
  }
  g.restore();
}
function ink(g, fill, draw, w = 1) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = '#0b0b0e';
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
function line(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
// On one knee, the launcher shouldered (climb.js kneelP's pose), the tube turned by aim; kick 0-1 the recoil.
function kneelGunner(g, x, y, f, aim, loaded, kick, color, t) {
  const P = stand(0);
  P.hy = -10.5 + kick * 1.2;
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -9, y: -1.5, ang: 1.25, st: false }];
  P.lean = 0.12 - kick * 0.1;
  P.face = 'focus';
  const at = (px, py) => [SHOULDER[0] + Math.cos(aim) * px - Math.sin(aim) * py - kick * 2, SHOULDER[1] + Math.sin(aim) * px + Math.cos(aim) * py];
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  mafiaBody(g, { pose: P, t, id: 3, cold: true }, 0, 0, false, { color, warm: false }, [at(8.2, 4.4), at(0.5, 5)], null, null);
  g.save();
  g.translate(SHOULDER[0], SHOULDER[1]);
  g.rotate(aim);
  launcher(g, loaded, kick * 2);
  g.restore();
  g.restore();
}
// OBTAINED / Juno's Grenades / how to throw one (raid.js's plaque).
function plaque(g, view, u) {
  const a = Math.min(1, u / 0.1, (1 - u) / 0.15);
  if (a <= 0) return;
  const cx = view.l + view.w / 2;
  // Nov 30 (Adrian: it covered your name): higher, one line under it.
  const cy = view.t + view.h * 0.2;
  const big = Math.round(Math.min(42, view.w * 0.05));
  g.save();
  g.globalAlpha = a;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round(big * 0.3)}px Sora, system-ui, sans-serif`;
  g.letterSpacing = `${Math.round(big * 0.1)}px`;
  g.fillStyle = '#c9a24a';
  g.fillText('OBTAINED', cx, cy - big * 0.9);
  g.letterSpacing = '0px';
  g.font = `italic 700 ${big}px Tourney, Sora, system-ui, sans-serif`;
  g.lineWidth = 5;
  g.strokeStyle = '#050505';
  g.strokeText('Juno’s Grenades', cx, cy);
  g.fillStyle = '#f2e6c4';
  g.fillText('Juno’s Grenades', cx, cy);
  const w = ease(clamp01(u / 0.25));
  g.fillStyle = '#ffd35c';
  g.fillRect(cx - big * 2.9 * w, cy + big * 0.62, big * 5.8 * w, 2);
  g.font = `600 ${Math.round(big * 0.34)}px Sora, system-ui, sans-serif`;
  g.fillStyle = '#efe4c6';
  g.fillText(PHONE ? 'The second skill button throws one.' : 'L throws one.', cx, cy + big * 1.15);
  g.restore();
}
// ---------- The Boss's men on the left (Dec 6) ----------
// Their guns in gun units, the hand at about [7.4, 0.4] (sniper.js holds it there), pointing +x; MUZ: the muzzle. A tommy gun with its
// drum, a bolt rifle, the pointer's pistol. Shapes mine.
const TAU = Math.PI * 2;
const MUZ = { tommy: [30, -1.2], rifle: [40, -1.6], pistol: [17.6, -1.6] };
function crewGun(h, kind) {
  if (kind === 'pistol') {
    ink(h, '#2a2c32', () => h.rect(4.2, -3, 13.4, 3), 0.7);
    ink(h, '#4a2e1a', () => {
      h.moveTo(5.4, 0);
      h.lineTo(8.8, 0);
      h.lineTo(8, 5.6);
      h.lineTo(4.8, 5.2);
      h.closePath();
    }, 0.7);
    return;
  }
  const long = kind === 'rifle';
  ink(h, '#5a3620', () => {
    h.moveTo(long ? -14 : -10, -1.6);
    h.lineTo(1, -2.6);
    h.lineTo(1, 1.6);
    h.quadraticCurveTo(-5, 2, long ? -13.6 : -9.6, 4);
    h.closePath();
  }, 0.8);
  ink(h, '#2a2c32', () => h.rect(0, -3, long ? 12 : 17, 4.4), 0.8);
  h.fillStyle = 'rgba(220,226,236,.22)';
  h.fillRect(1, -2.6, long ? 10 : 15, 0.7);
  ink(h, '#4a2e1a', () => h.rect(5.8, 1.2, 3, 4.6), 0.7);
  if (!long) ink(h, '#1c1e22', () => h.arc(11.6, 5.4, 4.4, 0, TAU), 0.8);
  ink(h, '#3a3e46', () => h.rect(long ? 12 : 17, -2.4, long ? 28 : 12, 2.2), 0.6);
  if (long) ink(h, '#5a3620', () => h.roundRect(13, -1.4, 14, 3.2, 1), 0.6);
}
const rotP = (a, p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
// Where a man's near hand sits (feet at 0, facing right) and his muzzle for an aim.
const handOf = (kind, kick) => (kind === 'pistol' ? [13.5 - kick, -30] : [7.6 - kick, -27]);
const muzzleOf = (m, aim) => {
  const n = handOf(m.kind, 0);
  const d = rotP(aim, [MUZ[m.kind][0] - 7.4, MUZ[m.kind][1] - 0.4]);
  return [m.x + n[0] + d[0], m.y + n[1] + d[1]];
};
// One of them standing, aiming; kick 0-1 the last round's recoil; point 0-1 the free arm up at you (the signal); down 0-1 shot, going
// over backwards onto the walk.
function crewMan(g, m, aim, kick, point, down, color, t) {
  const P = stand(Math.sin(t / 700 + m.x));
  P.face = down > 0 ? 'ko' : 'angry';
  P.lean = 0.04 - kick * 0.05 - down * 0.3;
  const near = handOf(m.kind, kick * 1.6);
  const fore = rotP(aim, [5, 4]);
  let far = m.kind === 'pistol' ? [near[0] - 1.2, near[1] + 1.6] : [near[0] + fore[0], near[1] + fore[1]];
  let a = aim;
  let nr = near;
  if (point > 0) {
    // The pistol drops to his side, the other arm comes up straight at you, a normal arm's length from the shoulder.
    const sh = [1, -36];
    const pa = Math.atan2(m.ty - (m.y + sh[1]), m.tx - (m.x + sh[0]));
    far = [mix(far[0], sh[0] + Math.cos(pa) * 15, point), mix(far[1], sh[1] + Math.sin(pa) * 15, point)];
    a = mix(aim, 1.1, point);
    nr = [mix(near[0], 6, point), mix(near[1], -20, point)];
  }
  if (down > 0) {
    // The rifle goes up and out of his hands' line, the arms thrown up.
    far = [mix(far[0], -4, down), mix(far[1], -44, down)];
    nr = [mix(nr[0], 8, down), mix(nr[1], -42, down)];
    a = mix(a, -1.2, down);
  }
  g.save();
  g.translate(m.x, m.y);
  // Over backwards (away from you, to the left), about his heels, a bounce at the end.
  if (down > 0) g.rotate(-(Math.PI / 2) * ease(Math.min(1, down * 1.08)) + 0.06 * bump(span(down, 0.85, 1)));
  mafiaBody(g, { pose: P, t, crew: m.crew, aim: a }, 0, 0, false, { color, warm: false }, [far, nr], m.kind, crewGun);
  g.restore();
}
// A round in flight, tail p0 to head p1 (climb.js's tracer): a wedge from nothing to the head, orange to a white-hot core.
function tracer(g, p0, p1, w) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const wedge = (u, width, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(mix(p0[0], p1[0], u), mix(p0[1], p1[1], u));
    g.lineTo(p1[0] + nx * width, p1[1] + ny * width);
    g.arc(p1[0], p1[1], width, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    g.closePath();
    g.fill();
  };
  wedge(0, 1.5 * w, 'rgba(255,150,60,.35)');
  wedge(0.35, 0.9 * w, 'rgba(255,196,110,.8)');
  wedge(0.7, 0.55 * w, 'rgba(255,252,236,1)');
}
const WOOD = ['#8a6a4c', '#6e5236', '#c9a77a', '#4a3626'];
const BULLET_V = 2.6; // px a ms

// ---------- The Sniper, posed by hand (Dec 6, later) ----------
// The film draws him on the game's own vector body (sniper.js `sniperBody`, heroes.js's look), so he's the same man as in play, with
// poses keyed and blended rather than the game's frames: hands where the action needs them (`reach`, never past an arm's length), the
// pistol turned in the hand (`aim`). The dash's dive and handspring and the air dash stay the game's own (stamped, on the film's clock).
// Poses face right, feet at 0. Mine.
function blendP(a, b, u) {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const P = { ...(u < 0.5 ? a : b) };
  P.hx = mix(a.hx ?? 0, b.hx ?? 0, u);
  P.hy = mix(a.hy, b.hy, u);
  P.lean = mix(a.lean ?? 0, b.lean ?? 0, u);
  P.tilt = mix(a.tilt ?? 0, b.tilt ?? 0, u);
  P.feet = b.feet.map((f, i) => ({ ...f, x: mix(a.feet[i].x, f.x, u), y: mix(a.feet[i].y, f.y, u), ang: mix(a.feet[i].ang, f.ang, u), st: u < 0.5 ? a.feet[i].st : f.st }));
  P.arms = b.arms.map((v, i) => [mix(a.arms[i][0], v[0], u), mix(a.arms[i][1], v[1], u)]);
  P.pist = b.pist.map((v, i) => mix(a.pist[i], v, u));
  return P;
}
const pose = (base, o) => ({ ...base, ...o, arms: o.arms ?? base.arms.map((a) => [...a]), pist: o.pist ?? [...base.pist] });
const ALERT = () => pose(stand(0), { lean: -0.1, hy: -O.hipH + 2, feet: [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }], arms: [[0.5, 0.84], [0.5, 0.84]], pist: [0.95, 0.84, 0.15], face: 'grit' });
// Flat under a burst: down on a knee and a hand, chest to the snow, head tucked.
const LOW = () => pose(stand(0), { hy: -O.hipH * 0.34, lean: 1.05, feet: [{ x: 9, y: 0, ang: 0.25, st: true }, { x: -11, y: 0, ang: 1.35, st: false }], arms: [[1.25, 0.62], [1.05, 0.66]], pist: [1.2, 0.62, 0.45], face: 'grit', hands: ['open', 'grip'] });
const SQUAT = (u) => STATES.crouch[1](u * 7);
// Behind the table: down on one knee, bent low over it.
// Leaning in only so far: his head stays clear of his hands (stills, Dec 6).
const HUDDLE = () => pose(stand(0), { hy: -O.hipH * 0.4, lean: 0.35, feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 1.2, st: false }], arms: [[0.4, 0.84], [0.9, 0.8]], pist: [0.9, 0.8, 0.2], face: 'focus' });
// Up on the knee over it to aim, or to throw.
const UPRIGHT = () => pose(stand(0), { hy: -O.hipH * 0.6, lean: 0.1, feet: [{ x: 9, y: 0, ang: 0, st: true }, { x: -9, y: 0, ang: 1.2, st: false }], arms: [[0.4, 0.84], [0.9, 0.8]], pist: [1.5, 0.95, 0], face: 'focus' });
// Rounds hitting the table: his head and shoulders jerked down behind it.
const FLINCH = () => pose(HUDDLE(), { hy: -O.hipH * 0.3, lean: 0.62, face: 'grit' });
// The game's "!" over a man who's seen something (clubfolk.js), popped in and lifting as it fades. u 0-1.
function alertMark(g, x, y, u) {
  if (u < 0 || u >= 1) return;
  const s = 1 + 0.5 * (1 - ease(Math.min(1, u / 0.15)));
  g.save();
  g.translate(x, y - 6 * u);
  g.scale(s, s);
  g.globalAlpha = 1 - Math.max(0, (u - 0.7) / 0.3) ** 2;
  g.fillStyle = '#fff1b8';
  g.strokeStyle = '#0b0b0e';
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.font = '800 15px Sora, sans-serif';
  g.textAlign = 'center';
  g.strokeText('!', 0, 0);
  g.fillText('!', 0, 0);
  g.restore();
}
// Hands to the snow as he comes down out of the jump, into the roll.
const CONTACT = () => pose(SQUAT(0), { lean: 0.95, arms: [[1.3, 0.8], [1.3, 0.85]], pist: [1.25, 0.8, 0.6], face: 'grit', hands: ['open', 'grip'] });
// His shoulders (far, near) for a pose, as sniper.js `rig` puts them.
function shouldersOf(P) {
  const R = (x, y) => rotP(P.lean ?? 0, [x, y]);
  const t = R(0, -O.torso);
  const sh = [(P.hx ?? 0) + t[0], P.hy + t[1]];
  const f = R(-O.top * 0.35, 1.5);
  const n = R(O.top * 0.35, 2);
  return [[sh[0] + f[0], sh[1] + f[1]], [sh[0] + n[0], sh[1] + n[1]]];
}
// A hand no further than an arm can reach (memory: no stretchy arms).
function within(s, p) {
  const L = (O.upper + O.fore) * 0.96;
  const d = Math.hypot(p[0] - s[0], p[1] - s[1]);
  return d <= L ? p : [s[0] + ((p[0] - s[0]) * L) / d, s[1] + ((p[1] - s[1]) * L) / d];
}
// Him at feet (x, y), facing f, pose P. reach: [far, near] hand points or null; aim: the pistol's turn; rot: the whole body turned about
// piv (a roll); sx: squeezed edge-on while he turns round.
function youBody(g, o, x, y, f, P, { reach = null, aim = null, rot = 0, piv = [0, -24], sx = 1, t = 0 } = {}) {
  g.save();
  g.translate(x, y);
  const tail = { M0: g.getTransform(), x, y, mx: 1, my: 1, f, s: 1, id: o.id ?? 'film', t };
  if (rot) {
    g.translate(piv[0] * f, piv[1]);
    g.rotate(rot * f);
    g.translate(-piv[0] * f, -piv[1]);
  }
  g.scale(f * Math.max(0.08, sx), 1);
  let R = reach;
  if (R) {
    const [fs, ns] = shouldersOf(P);
    R = [R[0] ? within(fs, R[0]) : null, within(ns, R[1])];
  }
  sniperBody(g, { t, pose: P, aim, tail }, 0, 0, false, sniperLookOf(o), R, o.gun ?? PISTOL, drawGun);
  g.restore();
  return R;
}
// The tucked roll's body as a few points about its middle, so the lowest one can sit on the snow whatever the turn.
const BALL = [[2, -8], [12, -24], [10, -50], [-4, -56], [-12, -36], [-8, -14]];
const BALL_C = [2, -30];
function ballLift(th) {
  let low = -1e9;
  for (const [x, y] of BALL) low = Math.max(low, rotP(th, [x - BALL_C[0], y - BALL_C[1]])[1]);
  return low;
}

// Nov 30, later (Adrian: the gunner far away on the left, where the depot is, a longer pan, more epic): he kneels on the guards' hut roof by
// the depot, a thousand units back. `gunner`: [x, y] his feet (the room's x). endCam([x, y]): the road's frame with you at x once the run
// starts (client.js), where the film comes to rest so play picks up without a jump. warm(): called once while the plaque holds still, to
// build what the run draws (no hitch on the switch).
// Dec 6: crew: the others [x, y] (the room's x): the pointer first, the last the one you drop; cover: [x, y] where you kneel, right of
// Juno's crate table (its right face 20 left of it); stack: [x0, x1] his stack's top.
// from/hold: the dev preview (`?campaign=1&rocket=1&at=ms&hold`). done(skipped).
export function createRocket({ body, bb, stubs, rock, gunner, x0, color, endCam = null, warm = null, done, crew = null, cover = [588, BRIDGE_Y - 75], stack = [330, 630], from = 0, hold = false }) {
  let start = null;
  let lastT = null;
  let camLast = null;
  let skipAt = null;
  let ended = false;
  let trauma = 0;
  let flash = 0;
  let plan = null;
  let shots = null;
  let lastBang = -1e9;
  let lens = null;
  const cam = follower();
  const bits = bitsPool();
  const fired = new Set();
  const once = (k, t0, t, fn) => t >= t0 && !fired.has(k) && (fired.add(k), fn());
  const play = (n) => skipAt === null && sound(n);
  const [bx, by] = body;
  const sw = bb?.sw ?? stubs.map(([, w]) => w);
  const land = [Math.min(rock[1] - 30, rock[0] + 60), BRIDGE_Y];
  // Where he's got to, running, when play takes over: full speed (sim.js MAX_RUN, 6.5 a step) from the landing.
  const RUN_V = 0.195;
  const runEnd = [land[0] + Math.round(RUN_V * (R2.END - R2.LAND)), BRIDGE_Y];
  const man = gunner;
  const C = cover;
  // Juno's table (powder.js `nook`): 56 to 20 left of where you kneel, its top 25 up.
  const crate = [C[0] - 56, C[0] - 20, C[1] - 25];
  const aimAt = [C[0], C[1] - 8];
  const reach = 30;
  const aim0 = Math.atan2(aimAt[1] - (man[1] + SHOULDER[1]), aimAt[0] - (man[0] + SHOULDER[0]));
  const mouth = [man[0] + SHOULDER[0] + Math.cos(aim0) * reach, man[1] + SHOULDER[1] + Math.sin(aim0) * reach];
  const aim = Math.atan2(aimAt[1] - mouth[1], aimAt[0] - mouth[0]);
  const restAt = (x) => (typeof endCam === 'function' ? endCam([x, BRIDGE_Y]) : endCam) ?? { x: x + 160, y: BRIDGE_Y - 60, z: 1 };
  const rest = restAt(runEnd[0]);
  // A bridge still whole (he went down before his first grenade went off): the blast takes its middle too.
  const whole = !bb || !(bb.br >= 0);
  // The six with guns (the pointer's a pistol) and the launcher; the last of the six is the one you drop.
  const spots = crew ?? [[man[0] - 46, man[1]], [man[0] - 180, man[1]], [man[0] + 136, man[1] + 176], [man[0] + 276, man[1] + 176], [man[0] + 420, man[1] + 176], [man[0] + 510, man[1] + 176]];
  const KINDS = ['pistol', 'tommy', 'rifle', 'tommy', 'rifle', 'rifle'];
  const men = spots.map(([x, y], i) => ({ x, y, crew: i, kind: KINDS[i % KINDS.length], tx: C[0], ty: C[1] - 30 }));
  const victim = men.length - 1;
  const midX = (Math.min(man[0], ...men.map((m) => m.x)) + Math.max(man[0], ...men.map((m) => m.x))) / 2;
  const midY = (Math.min(man[1], ...men.map((m) => m.y)) + Math.max(man[1], ...men.map((m) => m.y))) / 2 - 30;
  // Your way to the table: the dash left (A), the jump right (to B), the roll (to C).
  const makePlan = (S) => {
    const A = [Math.max(stack[0] + 34, S[0] - 110), S[1]];
    // Down just past his body (it lies about 40 either side of the stack's middle), the roll the rest of the way.
    const B = [Math.max(C[0] - 80, (stack[0] + stack[1]) / 2 + 32), C[1]];
    plan = { S: [...S], A, B };
  };
  // Rockets pick up speed: u^1.4 along the line, in the film's own time (the slow motion stretches it).
  const rocketAt = (ft) => {
    const u = span(ft, R2.FIRE, R2.HIT) ** 1.4;
    return [mix(mouth[0], aimAt[0], u), mix(mouth[1], aimAt[1], u)];
  };
  const JUMP_UP = 0.12;
  const youAt = (ft) => {
    if (!plan) return [bx, by];
    const { S, A, B } = plan;
    if (ft < R2.DASH) return S;
    if (ft < R2.DUCK) {
      // The dive at the dash's speed, then the handspring and its landing carrying on a little.
      const u = span(ft, R2.DASH, R2.DASH + 230);
      const v = span(ft, R2.DASH + 230, R2.DASH + 760);
      return [S[0] + (A[0] - S[0]) * (0.7 * (1 - (1 - u) * (1 - u)) + 0.3 * ease(v)), S[1]];
    }
    if (ft < R2.JUMP + (R2.ROLL - R2.JUMP) * JUMP_UP) return A;
    if (ft < R2.ROLL) {
      // The flight: a ballistic arc from A to B, its top 40 over the higher end.
      const u = span(ft, R2.JUMP + (R2.ROLL - R2.JUMP) * JUMP_UP, R2.ROLL);
      const top = Math.min(A[1], B[1]) - 40;
      const c = 2 * top - (A[1] + B[1]) / 2;
      return [mix(A[0], B[0], u), (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * c + u * u * B[1]];
    }
    if (ft < R2.TURN) return [mix(B[0], C[0], span(ft, R2.ROLL + 40, R2.TURN - 90)), C[1]];
    if (ft < R2.GO) return C;
    if (ft < R2.LAND) {
      const u = span(ft, R2.GO, R2.LAND);
      return [mix(C[0], land[0], u), mix(C[1], land[1], u * u) - 46 * 4 * u * (1 - u)];
    }
    return [land[0] + RUN_V * (ft - R2.LAND), BRIDGE_Y];
  };
  // His pistol: where it points (world) for a time, and the rounds he fires (time, target, what it does).
  const prey = men[victim];
  const MINE = [
    // Blind over the table, high and wide.
    [R2.BLIND + 250, [C[0] - 900, C[1] - 120]],
    [R2.BLIND + 550, [C[0] - 900, C[1] - 90]],
    [R2.BLIND + 800, [C[0] - 900, C[1] - 150]],
    // Aimed: the first kicks snow at his feet, the second takes him.
    [R2.SHOT1, [prey.x + 26, prey.y]],
    [R2.SHOT2, [prey.x + 4, prey.y - 32]],
  ];
  const mineFlight = MINE.map(([, T]) => Math.hypot(T[0] - C[0], T[1] - C[1]) / BULLET_V);
  const downAt = R2.SHOT2 + mineFlight[4];
  // Their rounds, in short volleys (Adrian: too many before): [when they arrive, how many, ms apart, what they do]. 'snow' at your
  // feet, 'over' just past you, 'through' through you mid-dash, 'crate' into the table, 'low' over your back. Mine.
  const VOLLEYS = [
    [R2.RAIN, 3, 90, 'snow'],
    [R2.RAIN + 240, 1, 0, 'over'],
    [R2.DASH + 90, 3, 55, 'through'],
    [R2.DUCK + 200, 4, 75, 'low'],
    [R2.JUMP + 250, 3, 70, 'snow'],
    [R2.HUDDLE + 120, 3, 170, 'crate'],
    [R2.BLIND + 1000, 3, 120, 'crate'],
    [R2.RELOAD + 600, 1, 0, 'over'],
    [R2.RELOAD + 300, 2, 260, 'crate'],
    [R2.PEEK + 600, 2, 400, 'over'],
    [R2.REVEAL + 500, 2, 520, 'snowC'],
    [R2.REVEAL + 1200, 2, 380, 'crate'],
    [R2.SHOT2 + 250, 5, 70, 'crate'],
  ];
  const buildShots = () => {
    let seed = 91731;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const list = [];
    let who = 1;
    for (const [at0, n, gap, kind] of VOLLEYS) {
      const m0 = who++ % (men.length - 1);
      for (let k = 0; k < n; k++) {
        const arrive = at0 + k * gap;
        const mi = (m0 + (k % 2)) % (men.length - 1);
        const m = men[mi];
        const [ux, uy] = youAt(arrive);
        let T;
        if (kind === 'snow') T = [ux - 18 - rnd() * 60, uy];
        else if (kind === 'snowC') T = [crate[0] - 10 - rnd() * 70, C[1]];
        else if (kind === 'over') T = [ux + (rnd() - 0.5) * 30, uy - 60 - rnd() * 20];
        else if (kind === 'through') T = [ux, uy - 26 + (rnd() - 0.5) * 16];
        else if (kind === 'low') T = [ux, uy - 30 - rnd() * 8];
        else T = [crate[0] + 1, crate[2] + 4 + rnd() * 16];
        const M0 = [m.x + 20, m.y - 28];
        const flight = Math.hypot(T[0] - M0[0], T[1] - M0[1]) / BULLET_V;
        const at = arrive - flight;
        const aimNow = Math.atan2(T[1] - (m.y - 27), T[0] - (m.x + 8));
        const M = muzzleOf(m, aimNow);
        const d = Math.hypot(T[0] - M[0], T[1] - M[1]);
        const hit = kind === 'crate' || kind === 'snow' || kind === 'snowC';
        list.push({ m: mi, at, M, T, kind: hit ? (kind === 'crate' ? 'crate' : 'snow') : 'over', d, flight: d / BULLET_V, end: hit ? d / BULLET_V : (d + 900) / BULLET_V, done: false, bang: false });
      }
    }
    return list;
  };
  // The last round each man fired before t (for his kick and flash).
  // How hard the last round into the table jolts him (0-1).
  const flinchAt = (t) => {
    let k = 0;
    for (const s of shots ?? []) {
      if (s.kind !== 'crate') continue;
      const ta = s.at + s.flight;
      if (t >= ta && t < ta + 280) k = Math.max(k, Math.exp(-(t - ta) / 90));
    }
    return k;
  };
  const lastShot = (i, t) => {
    let at = -1e9;
    for (const s of shots ?? []) if (s.m === i && s.at <= t && s.at > at) at = s.at;
    return at;
  };
  const end = () => {
    if (ended) return;
    ended = true;
    // The stack and the stubs stay as the blast left them for this last frame; the page's switch resets them (client.js startStop).
    done(skipAt !== null);
  };
  // Film time from the page's clock (dev: from `from`, or held there).
  const filmNow = (now) => (hold ? from : filmT(now - start + from));
  return {
    escape: true,
    // The page draws the whole road under this film (client.js `bruteWorld`).
    wholeWorld: true,
    landing: () => runEnd,
    tick(now) {
      start ??= now;
      const t = filmNow(now);
      // Held (dev stills), the flash and shake still fade.
      const dt = hold ? 16 : lastT === null ? 16 : Math.max(0, Math.min(50, t - lastT));
      lastT = t;
      flash = Math.max(0, flash - dt / 380);
      trauma = Math.max(0, trauma - dt / 1100);
      once('gear', R2.PLAQUE, t, () => play('absorb'));
      once('warm', R2.PLAQUE + 700, t, () => warm?.());
      if (plan) {
        shots ??= buildShots();
        for (const s of shots) {
          if (!s.bang && t >= s.at) {
            s.bang = true;
            if (skipAt === null && t - s.at < 200 && s.at - lastBang > 85) {
              lastBang = s.at;
              playAt('shot', -0.7, 0.32);
            }
          }
          if (s.done || s.kind === 'over' || t < s.at + s.flight) continue;
          s.done = true;
          if (t - s.at - s.flight > 200) continue;
          const [x, y] = s.T;
          if (s.kind === 'crate') {
            bits.burst(x - 2, y, 6, 4, 2.2, 1.6, WOOD, 700);
            if (Math.random() < 0.6) play('hit');
          } else {
            bits.burst(x, y, 8, 8, 2.8, 1.3, SNOW, 650);
            if (Math.random() < 0.4) play('ricochet');
          }
          trauma = Math.min(0.35, trauma + 0.06);
        }
        // His own rounds: the report, and where they land.
        MINE.forEach(([at, T], i) => {
          once(`mine${i}`, at, t, () => {
            play('shot');
            trauma = Math.min(0.4, trauma + 0.08);
          });
          once(`mineHit${i}`, at + mineFlight[i], t, () => {
            if (i === 3) bits.burst(T[0], T[1], 8, 8, 2.8, 1.3, SNOW, 650);
            if (i === 4) {
              play('hit');
              play('bodyfall');
              bits.burst(T[0] - 2, T[1], 12, 7, 2.6, 1.5, ['#2c2f38', '#1b1d23', '#e8e2d0', '#5a3620'], 700);
            }
          });
        });
      }
      // Dec 6 (Adrian): the record is cut when the rounds come, so you know something's off, and the fire's own cue plays under them
      // (audio.js 'junofire'; silence was bad, his call); the hook comes back as the launcher fires and plays on through the run
      // (client.js playSong). A skip lands on the run, which brings it back itself.
      once('cut', R2.RAIN, t, () => skipAt === null && (sound('needle'), setSong('junofire')));
      once('drop', R2.FIRE, t, () => skipAt === null && setSong('juno'));
      once('dash', R2.DASH, t, () => play('dash'));
      once('duck', R2.DUCK + 150, t, () => play('snowland'));
      once('jump', R2.JUMP + 60, t, () => play('hop'));
      once('roll', R2.ROLL, t, () => play('snowland'));
      once('cover', R2.TURN + 100, t, () => play('snowstep'));
      once('magout', R2.RELOAD + 250, t, () => play('clip'));
      once('magin', R2.RELOAD + 500, t, () => play('magslap'));
      once('rack', R2.RELOAD + 800, t, () => play('rack'));
      once('peek', R2.PEEK, t, () => play('cloth'));
      once('aim', R2.AIM, t, () => play('reload'));
      once('glint', R2.GLINT, t, () => play('scuff'));
      once('fire', R2.FIRE, t, () => {
        play('rocketFire');
        trauma = 0.45;
        flash = 0.25;
        // The backblast: snow and grit thrown off the roof behind him.
        bits.burst(man[0] - 26, man[1] - 24, 40, 24, 3.4, 4, [...SNOW, '#9aa3b4'], 1100);
      });
      once('slow', SLOW.at - 60, t, () => play('whoosh'));
      once('go', R2.GO, t, () => play('dash'));
      once('hit', R2.HIT, t, () => {
        play('blast');
        play('cavein');
        trauma = 1;
        flash = 0.85;
        bits.burst(aimAt[0], aimAt[1], 60, 40, 7.5, 4.4, FIRE, 1300);
        bits.burst(aimAt[0], aimAt[1] + 10, 56, 160, 5.4, 3.6, [...SNOW, ...SLATE], 1900);
        // The stack goes under him, and the snow stubs below it with it.
        const [[ax, aw], [sx, ww]] = stubs;
        setBites({ sw: [0, 0], bf: [[ax, sw[0]], [sx + ww - sw[1], sw[1]]].filter(([, w]) => w > 0).map(([x, w]) => [x + x0, w, 0]) });
      });
      once('land', R2.LAND, t, () => play('snowland'));
      once('rumble', R2.HIT + 500, t, () => play('rumble'));
      setStack(t > R2.HIT ? t - R2.HIT : null);
      if (whole && t > R2.HIT) setBridge(t - R2.HIT);
      bits.step(dt);
      if (!hold && t >= R2.END) end();
    },
    done: (now) => start !== null && filmNow(now) >= R2.END,
    skip(now) {
      if (skipAt !== null) return;
      skipAt = now;
      end();
    },
    back(g, now) {
      if (start === null) return;
      const t = filmNow(now);
      // Only who's on screen (outlined bodies are the dearest thing to draw).
      const seen = (x) => !lens || Math.abs(x - lens.x) < lens.hw + 60;
      const [ux, uy] = youAt(t);
      men.forEach((m, i) => {
        if (!seen(m.x)) return;
        const down = i === victim ? span(t, downAt, downAt + 520) : 0;
        const a = Math.atan2(uy - 30 - (m.y - 27), ux - (m.x + 8));
        const ago = t - lastShot(i, t);
        const kick = ago >= 0 && ago < 160 ? Math.exp(-ago / 60) : 0;
        const point = i === 0 ? ease(span(t, R2.POINT, R2.POINT + 260)) * (1 - ease(span(t, R2.HIT, R2.HIT + 600))) : 0;
        crewMan(g, m, a, kick, point, down, color, now + i * 377);
        if (ago >= 0 && ago < 45 && point === 0 && down === 0) {
          const [mx, my] = muzzleOf(m, a);
          glow(g, '255,226,150', mx + 3, my, 12, 0.9, 6);
        }
      });
      // The launcher, the tube resting low until the signal, settled on you after, kicking on the shot, empty after.
      if (seen(man[0])) {
        const kick = t > R2.FIRE ? Math.exp(-(t - R2.FIRE) / 140) : 0;
        const settle = ease(span(t, R2.AIM, R2.GLINT - 100));
        kneelGunner(g, man[0], man[1], 1, aim * settle + 0.3 * (1 - settle), t < R2.FIRE, kick, color, now);
        if (t > R2.GLINT && t < R2.GLINT + 260) glow(g, '255,244,210', man[0] + SHOULDER[0] + 5, man[1] + SHOULDER[1] - 5, 6 + 6 * bump(span(t, R2.GLINT, R2.GLINT + 260)), 0.9, 2);
      }
      // No body: the absorb took it (Dec 6, latest, Adrian: it came back here).
    },
    leave() {},
    // You: never the ward's flicker (Adrian, Dec 6: it didn't feel connected). The plaque over the body; a look left at the first rounds;
    // the dash left through a burst (the game's own); flat under the next; up into a jump right; down into a tucked roll that turns as
    // far as it travels; round to face the table, down on a knee; the pistol checked; blind fire over the table; a reload; a grenade
    // lobbed blind; up to aim; two shots; down again; then, as the rocket comes, the dive off the stack (the game's air dash), the
    // landing, and running, as play takes over.
    hero(g, o, id, now) {
      if (start === null || !o.isMe) return false;
      const t = filmNow(now);
      if (!plan) makePlan([o.x, o.y]);
      const [x, y] = youAt(t);
      const stampAs = (p) => stampHero(g, { ...o, label: '', x, y, t: start + t, vx: 0, vy: 0, ground: true, dash: false, alpha: 1, ...p });
      const body = (f, P, opt = {}) => youBody(g, o, x, y, f, P, { t: now, ...opt });
      // Turning round: narrowed a little through [t0, t0 + 160], never paper-thin (that read as a card flipping).
      const turning = (t0, from, to) => {
        const u = span(t, t0, t0 + 160);
        return { f: u < 0.5 ? from : to, sx: 1 - 0.4 * bump(u) };
      };
      if (t < R2.RAIN) {
        stampAs({ cs: 'idle', ci: Math.floor(((now % 8000) / 8000) * 24), f: o.f || 1 });
        return true;
      }
      if (t < R2.DASH) {
        // The first rounds: a jolt, the "!", round to them.
        const { f, sx } = turning(R2.RAIN + 120, o.f || 1, -1);
        body(f, blendP(stand(0), ALERT(), ease(span(t, R2.RAIN, R2.RAIN + 140))), { sx });
        alertMark(g, x, y - 70, (t - R2.RAIN) / 900);
        return true;
      }
      if (t < R2.DUCK) {
        stampAs({ dash: t < R2.DASH + 100, f: -1 });
        alertMark(g, x, y - 70, (t - R2.RAIN) / 900);
        return true;
      }
      if (t < R2.JUMP) {
        // Down flat as the burst comes, the head tucked; then gathering, turning to face the jump.
        const down = ease(span(t, R2.DUCK, R2.DUCK + 170));
        const gather = ease(span(t, R2.JUMP - 260, R2.JUMP));
        const { f, sx } = turning(R2.JUMP - 220, -1, 1);
        body(f, blendP(blendP(SQUAT(1), LOW(), down), SQUAT(0.05), gather), { sx });
        return true;
      }
      if (t < R2.ROLL) {
        const u = span(t, R2.JUMP, R2.ROLL);
        let P;
        if (u < JUMP_UP) P = STATES.launch[1](2 * (u / JUMP_UP));
        else if (u < 0.55) P = airPose(0.5 * span(u, JUMP_UP, 0.55), 0);
        else P = airPose(mix(0.5, 1, span(u, 0.55, 1)), 0.45 * span(u, 0.8, 1));
        body(1, P);
        return true;
      }
      if (t < R2.TURN) {
        // Hands down, then over in a ball, turning as far as it travels, and up into a crouch.
        const u = span(t, R2.ROLL, R2.TURN);
        if (u < 0.16) body(1, blendP(airPose(1, 0.45), CONTACT(), ease(u / 0.16)));
        else if (u < 0.82) {
          const th = TAU * ease(span(u, 0.16, 0.82));
          const P = blendP(CONTACT(), airPose(0.5, 1), ease(span(u, 0.16, 0.3)));
          youBody(g, o, x, y - ballLift(th) - BALL_C[1], 1, P, { rot: th, piv: BALL_C, t: now });
        } else body(1, blendP(airPose(0.5, 1), SQUAT(0.15), ease(span(u, 0.82, 1))));
        return true;
      }
      // From here he faces the table (left), down on a knee behind it, unless the action says otherwise.
          if (t < R2.HUDDLE) {
        const { f, sx } = turning(R2.TURN, 1, -1);
        body(f, blendP(SQUAT(0.15), HUDDLE(), ease(span(t, R2.TURN, R2.HUDDLE))), { sx });
        return true;
      }
      const P0 = blendP(HUDDLE(), FLINCH(), flinchAt(t));
      // The pistol held low in front of his chest, the free hand under it.
      const ready = [[11, -11], [14, -13]];
      if (t < R2.BLIND) {
        body(-1, P0, { reach: ready, aim: -1.0 });
        return true;
      }
      if (t < R2.RELOAD) {
        // The arm up over the table, the head down behind it; three shots, each kicking the hand back.
        const up = ease(span(t, R2.BLIND, R2.BLIND + 200)) * (1 - ease(span(t, R2.RELOAD - 120, R2.RELOAD)));
        let kick = 0;
        for (const [at] of MINE.slice(0, 3)) if (t >= at && t < at + 200) kick = Math.max(kick, Math.exp(-(t - at) / 60));
        // The arm straight out past his face over the table's edge, the head turned down behind it.
        const P = blendP(P0, pose(P0, { lean: 0.45, hy: -O.hipH * 0.36, look: -0.5 }), up);
        const near = [mix(ready[1][0], 21 - kick * 2.5, up), mix(ready[1][1], -27 + kick, up)];
        body(-1, P, { reach: [[mix(11, 9, up), mix(-11, -9, up)], near], aim: mix(-0.6, -0.1 - kick * 0.35, up) });
        if (kick > 0.5) glow(g, '255,226,150', x - near[0] - 14, y + near[1] - 3, 10, 0.9, 5);
        return true;
      }
      if (t < R2.PEEK) {
        // The magazine out into the snow, a fresh one from the belt, slapped home, the slide racked.
        const u = t - R2.RELOAD;
        // The pistol tipped up in front of his chest; the free hand: under it (the old one out), down to the belt, back up (slapped home),
        // over the top to the slide, pulled back (racked), back under it.
        // Held out past his chest so the free hand shows working on it.
        const out = ease(span(u, 0, 150)) * (1 - ease(span(u, 880, 1000)));
        const near = [mix(14, 18, out), mix(-13, -15, out)];
        const keys = [[0, [11, -11]], [150, [16, -11]], [220, [16, -10]], [460, [-1, -8]], [560, [16, -11]], [700, [20, -18]], [820, [12, -17]], [1000, [11, -11]]];
        let i = 0;
        while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
        const k = ease(span(u, keys[i][0], keys[i + 1][0]));
        const far = [mix(keys[i][1][0], keys[i + 1][1][0], k), mix(keys[i][1][1], keys[i + 1][1][1], k)];
        body(-1, P0, { reach: [far, near], aim: -0.7 });
        // The empty one dropping out of the grip into the snow.
        if (u > 170 && u < 520) {
          const e = (u - 170) / 1000;
          const my = Math.min(-1.5, near[1] + 4 + 0.5 * 600 * e * e);
          ink(g, '#2a2c32', () => g.rect(x - near[0] - 1.2, y + my - 2.5, 2.4, 5), 0.6);
        }
        return true;
      }
      if (t < R2.DUCK2) {
        // Up over the table, both hands on the pistol, aimed at the man at the end of the walk; two shots.
        const up = ease(span(t, R2.PEEK, R2.PEEK + 300));
        const [ns] = shouldersOf(UPRIGHT()).slice(1);
        const dx = x - prey.x;
        const dy = prey.y - 32 - (y + ns[1]);
        const a = Math.atan2(dy, dx);
        let kick = 0;
        for (const [at] of MINE.slice(3)) if (t >= at && t < at + 220) kick = Math.max(kick, Math.exp(-(t - at) / 70));
        const near = [ns[0] + Math.cos(a) * 15.5 - kick * 2, ns[1] + Math.sin(a) * 15.5 - kick * 1.5];
        const far = [near[0] - 2.5, near[1] + 2];
        const fu = Math.min(1, up * 1.5);
        body(-1, blendP(P0, UPRIGHT(), up), { reach: [[mix(11, far[0], fu), mix(-11, far[1], fu)], [mix(14, near[0], up), mix(-13, near[1], up)]], aim: mix(-0.6, a, up) - kick * 0.4 });
        if (kick > 0.5) glow(g, '255,226,150', x - near[0] - Math.cos(a) * 10, y + near[1] + Math.sin(a) * 10, 10, 0.9, 5);
        return true;
      }
      if (t < R2.GO - 160) {
        // Down behind it again as their answer hits the table; there until the rocket comes.
        const d = ease(span(t, R2.DUCK2, R2.DUCK2 + 220));
        body(-1, blendP(UPRIGHT(), P0, d), { reach: [[mix(13, 11, d), mix(-28, -11, d)], [mix(15, 14, d), mix(-30, -13, d)]], aim: mix(-0.1, -0.6, d) });
        return true;
      }
      if (t < R2.GO) {
        // Round to the right and up, to go.
        const { f, sx } = turning(R2.GO - 160, -1, 1);
        body(f, blendP(P0, SQUAT(0.3), ease(span(t, R2.GO - 160, R2.GO))), { sx });
        return true;
      }
      // Off the stack in the game's own ground dash (Dec 6, latest, Adrian: dash first, then the flip, not the air dash's flip first):
      // the dive off the edge, the handspring as he comes down on the rock, and running.
      if (t < R2.LAND) stampAs({ f: 1, vx: 6, dash: t < R2.GO + 100, ground: true });
      else stampAs({ f: 1, vx: 6.5, ground: true });
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = filmNow(now);
      // Their rounds and his in flight: a tracer's head along its line, a tail up to 70 long.
      for (const s of shots ?? []) {
        const ms = t - s.at;
        if (ms < 0 || ms > s.end) continue;
        const run = ms * BULLET_V;
        const ux = (s.T[0] - s.M[0]) / s.d;
        const uy = (s.T[1] - s.M[1]) / s.d;
        const head = [s.M[0] + ux * run, s.M[1] + uy * run];
        const tail = Math.min(70, run);
        tracer(g, [head[0] - ux * tail, head[1] - uy * tail], head, 1.3);
      }
      MINE.forEach(([at, T], i) => {
        const ms = t - at;
        const aimed = i >= 3;
        if (ms < 0 || ms > mineFlight[i] + (aimed ? 600 : 0)) return;
        const M = i < 3 ? [C[0] - 36, C[1] - 30] : [C[0] - 30, C[1] - 32];
        const d = Math.hypot(T[0] - M[0], T[1] - M[1]);
        const ux = (T[0] - M[0]) / d;
        const uy = (T[1] - M[1]) / d;
        const run = Math.min(d, ms * BULLET_V);
        const head = [M[0] + ux * run, M[1] + uy * run];
        // Dec 6, latest (Adrian: he died out of nowhere): the aimed rounds leave a faint line from your muzzle that hangs, then fades.
        if (aimed) {
          const a = ms < mineFlight[i] ? 0.5 : 0.5 * (1 - (ms - mineFlight[i]) / 600);
          line(g, `rgba(255,232,190,${a.toFixed(3)})`, 0.8, [M, head]);
        }
        if (ms > mineFlight[i]) return;
        const tail = Math.min(aimed ? 130 : 60, run);
        tracer(g, [head[0] - ux * tail, head[1] - uy * tail], head, aimed ? 1.7 : 1.1);
      });
      // The backblast's cloud behind him, the muzzle flash.
      if (t > R2.FIRE && t < R2.FIRE + 2000) {
        const e = (t - R2.FIRE) / 2000;
        glow(g, '200,204,214', man[0] - 34 - 60 * e, man[1] - 26 - 14 * e, 30 + 80 * e, 0.6 * (1 - e), 18 + 40 * e);
        if (t < R2.FIRE + 140) glow(g, '255,236,170', mouth[0], mouth[1], 40, 0.95, 24);
      }
      // Nov 30 (Adrian: realistic): the rocket, its smoke, the blast and its fog (rocket.js).
      if (t > R2.FIRE) {
        const tail = (ms) => {
          const [x, y] = rocketAt(R2.FIRE + ms);
          return [x - Math.cos(aim) * 15, y - Math.sin(aim) * 15];
        };
        drawTrail(g, tail, t - R2.FIRE, R2.HIT - R2.FIRE);
      }
      if (t > R2.FIRE && t < R2.HIT) {
        const [x, y] = rocketAt(t);
        drawRocket(g, x, y, aim, now);
      }
      if (t > R2.HIT) drawBlast(g, aimAt[0], C[1], t - R2.HIT, 3, 1.2);
      bits.draw(g);
    },
    camera(now, v) {
      if (start === null) return null;
      const t = filmNow(now);
      const dt = camLast === null ? 16 : Math.max(0, now - camLast);
      camLast = now;
      const home = { x: v.l + v.w / 2, y: v.t + v.h / 2, z: 1 };
      let target = home;
      let tau = 700;
      const S = plan?.S ?? [bx, by];
      if (t < 60) target = home;
      // On you over the body for the plaque.
      else if (t < R2.RAIN) target = { x: S[0] + 30, y: S[1] - 40, z: 1.5 };
      else if (t < R2.TURN) {
        // One steady frame that holds the whole way to the table (the shelter on the left, the table on the right), so the moves play
        // inside it; the rounds come in from the left edge.
        const [ax] = plan?.A ?? S;
        target = { x: (ax + C[0]) / 2, y: C[1] - 36, z: 2.5 };
        tau = 600;
      } else if (t < R2.PEEK) {
        // Close and low on him behind the table, a slow push.
        target = { x: C[0] - 22, y: C[1] - 28, z: 3.3 + 0.25 * span(t, R2.TURN, R2.PEEK) };
        tau = 650;
      } else if (t < R2.REVEAL) {
        // From behind him as he comes up over it: him at the right of the frame, the dark he's aiming into on the left.
        const z = 2.4;
        target = { x: C[0] - (v.w / z) * 0.3, y: C[1] - 40, z };
        tau = 700;
      } else if (t < R2.SHOT1 - 250) {
        // His look carried across: a long, slow pan to all of them, firing.
        target = { x: midX + 60, y: midY, z: 1.02 };
        tau = 1700;
      } else if (t < R2.POINT) {
        // In on the near end of the walk as his rounds come in: the snow kicked at the last man's feet, then he goes over.
        target = { x: prey.x + 90, y: prey.y - 40, z: 1.6 };
        tau = 650;
      } else if (t < R2.FIRE) {
        // In on the roof: the signal, the tube coming up, the glint.
        target = { x: man[0] - 20, y: man[1] - 36, z: 2.1 + 0.25 * span(t, R2.POINT, R2.FIRE) };
        tau = 1100;
      } else if (t < SLOW.at) {
        // Riding the rocket, a little ahead of it, pulling out as it gets going.
        const [x, y] = rocketAt(t + 90);
        target = { x: x + 40, y: y - 14, z: mix(1.6, 1.3, span(t, R2.FIRE, SLOW.at)) };
        tau = 200;
      } else if (t < R2.HIT) {
        // The slow motion: the rocket and you in one frame as you go off the stack.
        const [rx, ry] = rocketAt(t);
        const [ux, uy] = youAt(t);
        target = { x: (rx + ux) / 2, y: (ry + uy) / 2 - 30, z: 1.25 };
        tau = 260;
      } else if (t < R2.LAND) {
        target = { x: (C[0] + land[0]) / 2 + 60, y: BRIDGE_Y - 70, z: 1.08 };
        tau = 600;
      } else {
        // Running: the road's own frame for where you are, so the film hands play exactly the frame it would have.
        target = restAt(youAt(t)[0]);
        tau = mix(500, 120, span(t, R2.LAND, R2.END));
      }
      // The last 600 ms land exactly on the road's frame for where you are, whatever the frame rate did to the spring.
      const c = shaken(cam(target, tau, dt), trauma, now, 8);
      const k = ease(span(t, R2.END - 600, R2.END - 30));
      const r = k > 0 ? restAt(youAt(t)[0]) : null;
      const at = k > 0 ? { x: mix(c.x, r.x, k), y: mix(c.y, r.y, k), z: mix(c.z, r.z, k) } : c;
      lens = { x: at.x, hw: v.w / at.z / 2 };
      return { ...at, low: 200, high: 260, ...(t < R2.HIT ? { west: 1300 } : { wide: 1200 }) };
    },
    bars(now) {
      if (start === null) return 0;
      const t = filmNow(now);
      return ease(span(t, 0, 300)) * (1 - ease(span(t, R2.END - 900, R2.END)));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = filmNow(now);
      if (skipAt === null && t > R2.PLAQUE && t < R2.PLAQUE_END) plaque(g, v, (t - R2.PLAQUE) / (R2.PLAQUE_END - R2.PLAQUE));
      if (flash > 0) {
        g.fillStyle = `rgba(255,246,226,${flash.toFixed(3)})`;
        g.fillRect(v.l - 20, v.t - 20, v.w + 40, v.h + 40);
      }
    },
    gone: () => ended,
  };
}
