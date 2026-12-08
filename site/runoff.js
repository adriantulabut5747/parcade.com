// Area 19's end: Kalpe runs off (Adrian, Nov 14: simple, no line, he double jumps; then straight into Area 20). About 7.5 s.
// 1 The Fall: his last life goes; in slow motion he drops through the gap at the far tower's end.
// 2 The Throw: his grapple flies high, the camera chasing its tip up through the rig to the great line by the old pine (Adrian, Nov 15: aim
//   higher, not the low deck; follow the tip like Mae's ending). It bites: sparks, fibres, a punch-in.
// 3 The Haul: the line snaps taut, cut back to him yanked up and out over the far ledge; he lets go, flips and lands crouched. The line hangs on.
// 4 The Look: close on him. He stands and looks back at you. No words.
// 5 Gone: cut wide. He turns, runs off the ledge, jumps, double jumps with a flip, out of frame. The empty rig, the wind. Black.
// Plays every time, K or Skip asks first. It runs only on the `now` it's given (`cineNow`). The room is frozen underneath (`flee`).
// It always plays at the far tower, wherever he went out: the fall is a close-up, so the cut hides the jump in place.
// Adrian's: he runs off, no line, the double jump, then Area 20, the hook up high with its tip followed. Mine, unconfirmed: the shots, every
// timing, position, sound, effect and camera move.
import { INK, KALPE_RED, stampHero } from './heroes.js';
import { MAPS, NINJA, PISTOL } from './sim.js';
import { drawBars } from './entrance.js';
import * as Fx from './fx.js';
import { play, setSong } from './audio.js';

const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) * (1 - u);
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bez = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;
const rand = (a, b) => a + Math.random() * (b - a);

const [, CLIFF, , RISE] = MAPS.find((m) => m.name === 'The Gorge Rig').platforms;
// The hook bites the great line (rig.js LINE) close to the old pine on the far cliff, high over everything.
const ANCHOR = { x: 951, y: 132 };
const LAND = { x: CLIFF.x + 50, y: CLIFF.y };
const EDGE = CLIFF.x + CLIFF.w - 4;
// He falls just inside the far tower's end, so his line runs up clear of its deck.
const FALL_X = RISE.x + RISE.w - 8;
const FALL_TOP = RISE.y + 38;
const FALL_LOW = RISE.y + 108;
// The haul: up and out over the far ledge's lip, never into it; he lets go above it.
const HAUL_C = { x: 880, y: 400 };
const LET_GO = { x: 905, y: 285 };
const HAND = 40;
const JUMP1 = { x: EDGE + 95, y: CLIFF.y - 40 };
const JUMP2 = { x: EDGE + 560, y: CLIFF.y - 150 };

// Ms from the start.
const S = {
  BARS_IN: 600,
  FALL: [0, 1400],
  HOOK: [850, 1400],
  TAUT: [1400, 1650],
  HAUL: [1650, 2300],
  FLY: [2300, 2800],
  CROUCH: [2800, 3150],
  TURN: 3450,
  CUT: 4250,
  RUN: [4250, 4550],
  J1: [4550, 5000],
  J2: [5000, 5600],
  FADE: [6550, 7350],
  DONE: 7550,
};

const look = (extra) => ({ hero: NINJA, x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, gun: PISTOL, noGun: true, alpha: 1, label: '', skin: false, small: false, giant: false, spin: 0, flash: 0, flashGun: PISTOL, throwing: 0, color: KALPE_RED, ...extra });

// Where his feet are at t, which way he faces, and how far round he's turned.
function kalpeAt(t, youX) {
  if (t < S.HAUL[0]) {
    // Slowing as he falls, then the jolt when the line takes him.
    const u = span(t, ...S.FALL);
    const jolt = t >= S.TAUT[0] ? Math.sin(span(t, ...S.TAUT) * Math.PI) * 8 : 0;
    return { x: FALL_X, y: mix(FALL_TOP, FALL_LOW, easeOut(u)) + jolt, f: 1, air: true, rot: -0.5 + u * 0.4, rope: t >= S.TAUT[0] };
  }
  if (t < S.FLY[0]) {
    const u = span(t, ...S.HAUL);
    const v = u * u;
    return { x: bez(FALL_X, HAUL_C.x, LET_GO.x, v), y: bez(FALL_LOW, HAUL_C.y, LET_GO.y, v), f: 1, air: true, rot: -0.3 * (1 - u), rope: true };
  }
  if (t < S.CROUCH[0]) {
    const u = span(t, ...S.FLY);
    return { x: mix(LET_GO.x, LAND.x, u), y: mix(LET_GO.y, LAND.y, u * u) - 40 * 4 * u * (1 - u), f: 1, air: true, rot: ease(u) * Math.PI * 2 };
  }
  if (t < S.CUT) {
    const sy = t < S.CROUCH[1] ? mix(0.78, 1, ease(span(t, ...S.CROUCH))) : 1;
    return { x: LAND.x, y: LAND.y, f: t >= S.TURN ? Math.sign(youX - LAND.x) || -1 : 1, air: false, rot: 0, sy };
  }
  if (t < S.J1[0]) return { x: mix(LAND.x, EDGE, span(t, ...S.RUN)), y: LAND.y, f: 1, air: false, rot: 0, vx: 9 };
  if (t < S.J2[0]) {
    const u = span(t, ...S.J1);
    return { x: mix(EDGE, JUMP1.x, u), y: mix(LAND.y, JUMP1.y, u) - 60 * 4 * u * (1 - u), f: 1, air: true, rot: 0, vx: 9 };
  }
  const u = span(t, ...S.J2);
  return { x: mix(JUMP1.x, JUMP2.x, u), y: mix(JUMP1.y, JUMP2.y, u) - 90 * 4 * u * (1 - u), f: 1, air: true, rot: ease(u) * Math.PI * 2, vx: 9 };
}

// The hook's tip in flight: out of his hand, up and a little out to the right, onto the line.
function tipAt(t, hand) {
  const u = easeOut(span(t, ...S.HOOK));
  return { x: bez(hand.x, ANCHOR.x + 40, ANCHOR.x, u), y: bez(hand.y, (hand.y + ANCHOR.y) / 2, ANCHOR.y, u), u };
}

// After he lets go, the line hangs from the great line and swings itself out.
const HANG = Math.hypot(LET_GO.x + 4 - ANCHOR.x, LET_GO.y - HAND - ANCHOR.y);
const HANG_A = Math.atan2(LET_GO.x + 4 - ANCHOR.x, LET_GO.y - HAND - ANCHOR.y);
function hangEnd(t) {
  const k = t - S.FLY[0];
  const a = HANG_A * Math.cos(k * 0.004) * Math.exp(-k / 1400);
  return { x: ANCHOR.x + Math.sin(a) * HANG, y: ANCHOR.y + Math.cos(a) * HANG };
}

export function createRunoff(you, end) {
  let start = null;
  let ended = false;
  let skipped = false;
  let youX = 0;
  const dust = [];
  // Sparks and rope fibres at the bite, wind streaks on the haul.
  const bits = [];
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      if (!skipped) fn();
    }
  };
  const puff = (x, y, n) => {
    for (let i = 0; i < n; i++) dust.push({ x: x + (Math.random() - 0.5) * 30, y: y - 2, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 0.6, life: 40 });
  };
  const bite = () => {
    for (let i = 0; i < 10; i++) bits.push({ x: ANCHOR.x, y: ANCHOR.y, vx: rand(-2.6, 2.6), vy: rand(-2.6, 0.6), g: 0.12, life: 22, max: 22, c: '#ffe7a8', spark: true });
    for (let i = 0; i < 12; i++) bits.push({ x: ANCHOR.x + rand(-5, 5), y: ANCHOR.y + 2, vx: rand(-0.5, 0.5), vy: rand(0, 0.5), g: 0.03, life: 90, max: 90, c: i % 2 ? '#a08a66' : '#6e5a3e', spark: false });
  };

  function sounds(t) {
    once('song', 0, t, () => (setSong('none'), play('wind')));
    once('hook', S.HOOK[0], t, () => (play('hookfly'), play('whip')));
    once('bite', S.HOOK[1], t, () => (play('grapplebite'), play('snap'), Fx.addShake(3), bite()));
    once('taut', S.TAUT[0] + 120, t, () => (play('ropetaut'), play('twang')));
    once('haul', S.HAUL[0], t, () => play('swingwind'));
    once('flip', S.FLY[0], t, () => play('swoosh'));
    once('land', S.CROUCH[0], t, () => (play('woodstep'), puff(LAND.x, LAND.y, 10), Fx.addShake(1)));
    [0, 140, 280].forEach((d, i) => once(`run${i}`, S.RUN[0] + d, t, () => play('woodstep')));
    once('j1', S.J1[0], t, () => (play('hop'), puff(EDGE, LAND.y, 6)));
    once('j2', S.J2[0], t, () => (play('hop2'), play('swoosh')));
    once('wind', S.J2[1] + 300, t, () => play('wind'));
  }

  function drawRope(g, a, b, sag = 0) {
    for (const [c, w] of [[INK, 3], ['#3a3f4a', 1.4]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
      g.stroke();
    }
  }
  // Three prongs, pointing the way it flies (dx, dy).
  function drawHook(g, x, y, dx, dy) {
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(dx, -dy));
    g.lineCap = 'round';
    g.beginPath();
    for (const s of [-1, 0, 1]) {
      g.moveTo(0, 2);
      g.quadraticCurveTo(s * 6, -2, s * 7, -8);
    }
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.stroke();
    g.strokeStyle = '#8a8f99';
    g.lineWidth = 1.4;
    g.stroke();
    g.lineCap = 'butt';
    g.restore();
  }

  return {
    // The page knows to listen for K while this plays.
    escape: true,
    tick(now) {
      start ??= now;
      const t = now - start;
      sounds(t);
      for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        d.life--;
      }
      for (let i = dust.length - 1; i >= 0; i--) if (dust[i].life <= 0) dust.splice(i, 1);
      for (const b of bits) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.g;
        b.life--;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
      if (t >= S.DONE && !ended) {
        ended = true;
        end();
      }
    },
    done: () => ended,
    skip(now) {
      skipped = true;
      start = Math.min(start ?? now, now - S.FADE[1]);
      dust.length = 0;
      bits.length = 0;
      setSong('none');
    },
    back() {},
    leave() {},
    // You stand where you were all through; only where you stand matters (he looks back at you).
    hero(g, o, id) {
      if (id === you) youX = o.x;
      return false;
    },
    front(g, now) {
      if (start === null) return;
      const t = now - start;
      const k = kalpeAt(t, youX);
      const hand = { x: k.x + 4, y: k.y - HAND };
      // The hook flying up, a slack line paying out behind it and a fading streak; then the line taut while he's hauled; then hanging.
      if (t >= S.HOOK[0] && t < S.HOOK[1]) {
        const tip = tipAt(t, hand);
        const was = tipAt(t - 60, hand);
        g.globalAlpha = 0.35;
        g.strokeStyle = '#e8e1cf';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(was.x, was.y);
        g.lineTo(tip.x, tip.y);
        g.stroke();
        g.globalAlpha = 1;
        drawRope(g, hand, tip, 36 * (1 - tip.u));
        drawHook(g, tip.x, tip.y, tip.x - was.x, tip.y - was.y);
      } else if (t >= S.HOOK[1]) {
        const ends = k.rope ? hand : t >= S.FLY[0] ? hangEnd(t) : hand;
        drawRope(g, ANCHOR, ends, t < S.TAUT[0] + 120 ? 20 * (1 - span(t, S.TAUT[0], S.TAUT[0] + 120)) : 0);
        drawHook(g, ANCHOR.x, ANCHOR.y + 2, 0, -1);
      }
      // The bite: a flash and a ring.
      const b = span(t, S.HOOK[1], S.HOOK[1] + 260);
      if (b > 0 && b < 1) {
        g.globalAlpha = 1 - b;
        g.strokeStyle = '#fff1c8';
        g.lineWidth = 2;
        const r = 4 + 14 * (1 - b);
        g.beginPath();
        g.moveTo(ANCHOR.x - r, ANCHOR.y);
        g.lineTo(ANCHOR.x + r, ANCHOR.y);
        g.moveTo(ANCHOR.x, ANCHOR.y - r);
        g.lineTo(ANCHOR.x, ANCHOR.y + r);
        g.stroke();
        g.lineWidth = 2.5 * (1 - b) + 0.5;
        g.beginPath();
        g.arc(ANCHOR.x, ANCHOR.y, 4 + 26 * easeOut(b), 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      }
      for (const p of bits) {
        g.globalAlpha = p.life / p.max;
        g.strokeStyle = p.c;
        g.lineWidth = p.spark ? 1.6 : 1.2;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * (p.spark ? 3 : 2), p.y - p.vy * (p.spark ? 3 : 2) - (p.spark ? 0 : 3));
        g.stroke();
      }
      g.globalAlpha = 1;
      if (t >= S.J2[1]) return;
      // Wind streaks behind him on the haul.
      if (t >= S.HAUL[0] && t < S.FLY[0]) {
        const u = span(t, ...S.HAUL);
        const prev = kalpeAt(t - 50, youX);
        g.globalAlpha = 0.25 + 0.3 * u;
        g.strokeStyle = '#e8e1cf';
        g.lineWidth = 1.5;
        g.beginPath();
        for (const [ox, oy] of [[-8, -40], [4, -22], [-4, -8]]) {
          g.moveTo(k.x + ox, k.y + oy);
          g.lineTo(k.x + ox - (k.x - prev.x) * 3, k.y + oy - (k.y - prev.y) * 3);
        }
        g.stroke();
        g.globalAlpha = 1;
      }
      g.save();
      g.translate(k.x, k.y);
      if (k.rot) {
        g.translate(0, -28);
        g.rotate(k.rot);
        g.translate(0, 28);
      }
      if (k.sy) g.scale(1, k.sy);
      stampHero(g, look({ f: k.f, vx: k.vx ?? 0, ground: !k.air, t: now }));
      g.restore();
      g.fillStyle = '#b8ae9c';
      for (const d of dust) {
        g.globalAlpha = (d.life / 40) * 0.5;
        g.beginPath();
        g.arc(d.x, d.y, 3 + (40 - d.life) * 0.12, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    },
    camera(now) {
      if (start === null) return null;
      const t = now - start;
      // Hard cut to the wide for his run: a cut on his turn away.
      if (t >= S.CUT) return { x: 640, y: 300, z: 1.15 };
      const k = kalpeAt(t, youX);
      // 1 Tight on him falling, the frame tilted.
      if (t < S.HOOK[0]) return { x: k.x, y: k.y - 30, z: mix(2.1, 2.3, span(t, 0, S.HOOK[0])), roll: -0.04 };
      // 2 Cut to the hook's tip and chase it up through the rig; a punch-in and a jolt as it bites.
      if (t < S.HAUL[0]) {
        if (t < S.HOOK[1]) {
          const tip = tipAt(t, { x: k.x + 4, y: k.y - HAND });
          return { x: tip.x - 10, y: tip.y + 26, z: 2.0, roll: mix(-0.03, 0.02, tip.u) };
        }
        const p = easeOut(span(t, S.HOOK[1], S.HOOK[1] + 160));
        const shake = (1 - span(t, S.HOOK[1], S.HOOK[1] + 300)) * 3;
        return { x: ANCHOR.x - 10 + Math.sin(t * 0.9) * shake, y: ANCHOR.y + 26 + Math.cos(t * 1.3) * shake, z: mix(2.0, 2.7, p), roll: 0.02 + 0.015 * p };
      }
      // 3 Cut back to him on the haul, a little ahead of him; then into the close as he lands.
      const lead = t < S.FLY[0] ? 14 * span(t, ...S.HAUL) : 0;
      const follow = { x: k.x + lead, y: k.y - 30 - lead, z: 1.7 };
      const close = { x: LAND.x - 10, y: LAND.y - 32, z: mix(2.2, 2.45, span(t, S.CROUCH[1], S.CUT)) };
      const u = ease(span(t, S.CROUCH[0], S.CROUCH[1] + 200));
      return { x: mix(follow.x, close.x, u), y: mix(follow.y, close.y, u), z: mix(follow.z, close.z, u), roll: 0 };
    },
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, S.BARS_IN));
    },
    over(g, now, v) {
      if (start === null) return;
      const a = ease(span(now - start, ...S.FADE));
      if (a > 0) {
        g.globalAlpha = a;
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      drawBars(g, v, 1);
    },
    gone: () => false,
  };
}
