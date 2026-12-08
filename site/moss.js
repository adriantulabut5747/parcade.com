// Bourbon, reworked (Adrian, Nov 15: keep his look, put him on the new body, buff him): the Sniper's body (sniper.js) as a living boulder. A round
// stone head with ink eyes under a crown of moss with a red mushroom, a white one and a flower; branch horns with leaves out of the moss (gone while
// his wall stands, `skin`); a boulder body laid with plates and cracks, moss over the shoulders, the vine belt in team colour with its gold boss;
// stone over the upper arms and thighs, a stone plate on the near shoulder, moss at the ankles, stone feet. Buffed: thicker limbs, bigger fists,
// a wider body, and drawn BUFF times the Sniper's size (the room's body box is unchanged). His own poses: both fists slammed down as his wall goes up,
// and his boss kit's casts: the crouch, the hammer leap and the ground pound of the Groundswell, the palms lifting the Standing Stone and the fist
// thrown up as it bursts, the call to his little ones. Every pose, colour, size and timing here is mine, unconfirmed.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, smooth, add, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.15;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
// Set in addMossStates: O isn't there yet when this file loads (the import cycle below).
let LEG, ARM_W, LEG_W, FIST;
const ROCK = { lit: '#b3a088', mid: '#8d7a62', dark: '#5a4a36', far: '#6e5e48', plate: ['#8a7860', '#6e5e48', '#8f7c62', '#73634c'], crack: '#3a2e20' };
const MOSS = { lit: '#8ed45e', mid: '#5f9a3e', dark: '#3f7a2e', leaf: '#6fb84a' };
const BRANCH = '#8a6438';

// ---------- His poses ----------
const wide = (P, a = 7, b = -6) => {
  P.feet = [{ x: a, y: 0, ang: 0, st: true }, { x: b, y: 0, ang: 0, st: true }];
  return P;
};
// His wall (K): both fists up, then slammed down as it rises. k 0-1 over 0.3 s.
function slamPose(k) {
  const P = wide(stand());
  const down = smooth(clamp((k - 0.2) / 0.35, 0, 1));
  const a = lerp(2.7, 0.5, down);
  P.pist = [a, 0.95, lerp(-1, 1.3, down)];
  P.arms[1] = [a - 0.1, 0.95];
  P.lean = lerp(-0.1, 0.45, down);
  P.hy += 6 * down;
  P.hands = ['fist', 'fist'];
  P.face = down > 0.5 ? 'grit' : 'effort';
  P.free = true;
  P.over = down < 0.5;
  return P;
}
// Groundswell, before the leap: down in a crouch, fists pulled back to the hips, shaking with it. u 0-1 through SWELL_WARN.
function gatherPose(u) {
  const P = wide(stand(), 8, -7);
  const d = smooth(clamp(u / 0.3, 0, 1));
  P.hy += 3 + 3 * d;
  P.hx = 0.6 * Math.sin(u * TAU * 6) * d;
  P.pist = [-0.5, 0.8, 0.6];
  P.arms[1] = [-0.7, 0.8];
  P.lean = 0.18;
  P.tilt = 0.05;
  P.hands = ['fist', 'fist'];
  P.face = 'effort';
  P.free = true;
  return P;
}
// The leap: both fists locked together over his head, knees up. m 0 rising, 1 falling.
function leapPose(m) {
  const hy = -O.hipH;
  const rel = [[LEG * 0.4, LEG * 0.6], [-LEG * 0.2, LEG * 0.7]];
  const a = lerp(2.75, 2.35, m);
  return {
    hx: 0, hy, feet: rel.map((q, i) => ({ x: q[0], y: hy + q[1] + O.ankleH, ang: [0.3, 0.5][i], st: false })),
    arms: [[a, 0.9], [a - 0.08, 0.9]], pist: [a, 0.9, -1.2], lean: lerp(-0.15, 0.25, m), vx: 9, air: true,
    face: 'angry', hands: ['fist', 'fist'], free: true, over: true, tilt: 0,
  };
}
// The ground pound: both fists into the floor as the ground heaves, then up again. u 0-1 over 0.4 s.
function poundPose(u) {
  const P = wide(stand(), 9, -8);
  const k = smooth(clamp((u - 0.4) / 0.6, 0, 1));
  const a = lerp(0.35, 0.14, k);
  P.hy += lerp(9, 1, k);
  P.pist = [a, 0.98, 1.3];
  P.arms[1] = [a + 0.15, 0.98];
  P.lean = lerp(0.55, 0.05, k);
  P.hands = ['fist', 'fist'];
  P.face = 'grit';
  P.free = true;
  return P;
}
// Standing Stone: both palms up, lifting slowly, as if the stone were already in them. u 0-1 through STONE_WARN.
function liftPose(u) {
  const P = wide(stand(), 8, -7);
  const s = smooth(u);
  const a = lerp(0.5, 2.0, s) + 0.04 * Math.sin(u * TAU * 5);
  P.pist = [a, 0.9, -0.3];
  P.arms[1] = [a - 0.1, 0.9];
  P.hy += lerp(4, 0, s);
  P.lean = lerp(0.2, -0.12, s);
  P.hands = ['open', 'open'];
  P.face = u < 0.5 ? 'focus' : 'effort';
  P.free = true;
  P.over = a > 1.8;
  return P;
}
// As it bursts up: a fist thrown straight up, up on his toes. u 0-1 over STONE_AFTER.
function heavePose(u) {
  const P = stand();
  const a = lerp(2.95, 2.6, u);
  P.pist = [a, 0.98, -1.4];
  P.arms[1] = [-0.6, 0.85];
  P.hy -= 1.5;
  P.lean = -0.1;
  P.feet.forEach((f) => {
    const d = O.boot[0] * 0.55;
    f.ang = 0.3;
    f.x += d - d * Math.cos(0.3);
    f.y -= d * Math.sin(0.3);
  });
  P.hands = ['fist', 'open'];
  P.face = 'angry';
  P.free = true;
  P.over = true;
  return P;
}
// The Little Ones: a hand up by his mouth, the other flung back, calling them down out of the canopy. ph 0-1 round one call.
function callPose(ph) {
  const s = Math.sin(ph * TAU);
  const P = wide(stand());
  P.pist = [2.0 + 0.05 * s, 0.68, -0.5];
  P.arms[1] = [-0.9 + 0.1 * s, 0.85];
  P.hy += 1 + 0.5 * s;
  P.lean = -0.2 + 0.03 * s;
  P.tilt = -0.12;
  P.hands = ['open', 'open'];
  P.face = 'angry';
  P.free = true;
  P.over = true;
  return P;
}
// Added to the shared body's states on first use: moss.js, sniper.js and heroes.js import each other, so not at load.
let added = false;
export function addMossStates() {
  if (added) return;
  added = true;
  LEG = O.thigh + O.shin;
  ARM_W = O.limbW + 2;
  LEG_W = O.limbW + 2.2;
  FIST = O.handR * 1.3;
  Object.assign(STATES, {
    moslam: [4, (i) => slamPose(i / 3)],
    mogather: [8, (i) => gatherPose(i / 8)],
    moleap: [3, (i) => leapPose(i / 2)],
    mopound: [4, (i) => poundPose(i / 3)],
    molift: [10, (i) => liftPose(i / 9)],
    moheave: [3, (i) => heavePose(i / 2)],
    mocall: [8, (i) => callPose(i / 8)],
  });
}
// Which of his own poses now: his kit's casts first (o.kit from the room: { k, u }), then his wall going up (o.wallAge in steps).
function mossState(o, L, n) {
  const kit = o.kit;
  if (kit) {
    if (kit.k === 'gather') return o.ground ? ['mogather', Math.min(7, Math.floor(kit.u * 8))] : ['moleap', (o.vy ?? 0) < -4 ? 0 : (o.vy ?? 0) < 4 ? 1 : 2];
    if (kit.k === 'pound') return ['mopound', Math.min(3, Math.floor(kit.u * 4))];
    if (kit.k === 'lift') return ['molift', Math.min(9, Math.floor(kit.u * 10))];
    if (kit.k === 'heave') return ['moheave', Math.min(2, Math.floor(kit.u * 3))];
    if (kit.k === 'call') return n('mocall', (o.t ?? 0) / 500);
  }
  if ((o.wallAge ?? 99) < 9) return ['moslam', Math.min(3, Math.floor((o.wallAge / 9) * 4))];
  return null;
}

// ---------- His look ----------
const stoneFill = (g, x0, y0, x1, y1) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, ROCK.lit);
  f.addColorStop(0.55, ROCK.mid);
  f.addColorStop(1, ROCK.dark);
  return f;
};
// A heap of moss: a lumpy top over a flat base, x across, y the base, w the half width.
function tuft(g, x, y, w, h = 3.4) {
  inked(g, MOSS.mid, () => {
    g.moveTo(x - w, y + 1);
    g.quadraticCurveTo(x - w * 1.05, y - h * 0.8, x - w * 0.4, y - h);
    g.quadraticCurveTo(x, y - h * 1.35, x + w * 0.45, y - h * 0.95);
    g.quadraticCurveTo(x + w * 1.05, y - h * 0.7, x + w, y + 1);
    g.closePath();
  }, 1);
  ell(g, 'rgba(200,255,140,.4)', x - w * 0.2, y - h * 0.75, w * 0.4, h * 0.22, -0.2);
}
function leafAt(g, x, y, a, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, MOSS.leaf, () => g.ellipse(0, -2.2 * s, 1.4 * s, 2.8 * s, 0, 0, TAU), 0.8);
  g.restore();
}
// A branch, inked: a black stroke under a wood one.
function twig(g, w, pts) {
  for (const [c, k] of [[INK, w + 1.6], [BRANCH, w]]) {
    g.strokeStyle = c;
    g.lineWidth = k;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.stroke();
  }
}
// The head at 0,0: round stone, lit from the front, ink eyes; the horns, then the crown of moss over the top half.
function mossHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sh.addColorStop(0, '#c2b096');
  sh.addColorStop(0.55, '#a08c70');
  sh.addColorStop(1, '#5e4e3a');
  g.fillStyle = sh;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(40,30,15,.25)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  ell(g, 'rgba(40,30,15,.22)', 0, -ry * 0.05, rx * 1.1, ry * 0.18);
  ell(g, MOSS.mid, -rx * 0.7, ry * 0.75, 2.6, 1.1, 0.3);
  if (WARM) ell(g, WARMC + '.32)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.strokeStyle = ROCK.crack;
  g.lineWidth = 0.7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-rx * 0.82, ry * 0.15);
  g.lineTo(-rx * 0.6, ry * 0.42);
  g.lineTo(-rx * 0.68, ry * 0.6);
  g.moveTo(-rx * 0.6, ry * 0.42);
  g.lineTo(-rx * 0.42, ry * 0.5);
  g.stroke();
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // Branches for horns, sprouting leaves, rooted in the moss. They drop away while his wall stands.
  if (!skin) {
    for (const [x0, d] of [[-rx * 0.35, -1], [rx * 0.5, 1]]) {
      const tip = [x0 + d * rx * 0.55, -ry * 1.55];
      const mid = [lerp(x0, tip[0], 0.5), lerp(-ry * 0.7, tip[1], 0.5)];
      const side = [mid[0] + d * rx * 0.55, mid[1] - ry * 0.2];
      twig(g, 2.2, [[x0, -ry * 0.7], mid, tip]);
      twig(g, 1.3, [mid, side]);
      twig(g, 1.1, [[lerp(mid[0], tip[0], 0.5), lerp(mid[1], tip[1], 0.5)], [x0 - d * 1.5, -ry * 1.6]]);
      leafAt(g, side[0], side[1], d * 0.9);
      leafAt(g, tip[0], tip[1], d * 0.25);
      leafAt(g, x0 - d * 1.5, -ry * 1.6, -d * 0.3, 0.8);
    }
  }
  // The crown of moss, its edge hanging in tufts over the brow.
  const top = g.createLinearGradient(0, -ry * 1.3, 0, 0);
  top.addColorStop(0, MOSS.lit);
  top.addColorStop(1, MOSS.dark);
  inked(g, top, () => {
    g.moveTo(-rx * 1.1, ry * 0.02);
    g.bezierCurveTo(-rx * 1.3, -ry * 0.95, -rx * 0.5, -ry * 1.38, rx * 0.25, -ry * 1.22);
    g.bezierCurveTo(rx * 0.95, -ry * 1.1, rx * 1.18, -ry * 0.6, rx * 1.08, -ry * 0.12);
    const hem = [[0.92, 0.12], [0.72, -0.08], [0.5, 0.1], [0.28, -0.1], [0.04, 0.06], [-0.2, -0.12], [-0.45, 0.08], [-0.7, -0.08], [-0.92, 0.16]];
    for (const [x, y] of hem) g.lineTo(rx * x, ry * y);
    g.closePath();
  }, 1.7);
  for (const [x, y, a, b, r] of [[-0.55, -0.85, 0.32, 0.12, -0.4], [0.2, -1.02, 0.36, 0.11, 0.1], [0.75, -0.6, 0.2, 0.1, 0.6]]) ell(g, 'rgba(210,255,150,.42)', rx * x, ry * y, rx * a, ry * b, r);
  ell(g, 'rgba(20,40,10,.25)', -rx * 0.9, -ry * 0.45, rx * 0.25, ry * 0.4, 0.4);
  // A red mushroom at the back, a little white one at the front, a flower on top.
  const mx = -rx * 0.72;
  const my = -ry * 0.92;
  inked(g, '#f0e6d0', () => g.roundRect(mx - 1.2, my - 0.6, 2.4, 3.6, 0.8), 0.8);
  inked(g, '#d8341f', () => {
    g.moveTo(mx - 3.6, my);
    g.quadraticCurveTo(mx, my - 6, mx + 3.6, my);
    g.closePath();
  }, 1);
  ell(g, '#fff', mx - 0.8, my - 2.2, 0.7, 0.6);
  ell(g, '#fff', mx + 1.6, my - 1.2, 0.5, 0.45);
  const wx = rx * 0.82;
  const wy = -ry * 0.48;
  inked(g, '#f0e6d0', () => g.roundRect(wx - 0.8, wy - 0.4, 1.6, 2.6, 0.5), 0.7);
  inked(g, '#f4e8c8', () => {
    g.moveTo(wx - 2.4, wy);
    g.quadraticCurveTo(wx, wy - 3.6, wx + 2.4, wy);
    g.closePath();
  }, 0.8);
  const fx = rx * 0.05;
  const fy = -ry * 1.18;
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 - Math.PI / 2;
    inked(g, '#ffdff0', () => g.arc(fx + Math.cos(a) * 1.5, fy + Math.sin(a) * 1.5, 1, 0, TAU), 0.5);
  }
  ell(g, '#ffd35c', fx, fy, 0.8, 0.8);
}

function boulder(g) {
  const T = O.torso;
  g.moveTo(-8.6, 2);
  g.quadraticCurveTo(-11.8, -T * 0.5, -9, -T - 1);
  g.quadraticCurveTo(0, -T - 4, 9, -T - 1);
  g.quadraticCurveTo(11.8, -T * 0.5, 8.6, 2);
  g.quadraticCurveTo(0, 4, -8.6, 2);
  g.closePath();
}
function mossTorso(g, P, r, holster) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  boulder(g);
  g.fillStyle = stoneFill(g, -6, -T - 3, 6, 3);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(40,30,15,.3)', -9.5, -T * 0.45, 4.5, T * 0.9);
  ell(g, 'rgba(255,240,210,.14)', 4.5, -T * 0.75, 3, 3.6, 0.3);
  ell(g, 'rgba(10,8,4,.35)', 0.6, -T - 1.5, 8, 3.2);
  if (WARM) ell(g, WARMC + '.26)', 0, 2, 10, 3);
  g.restore();
  g.beginPath();
  boulder(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Plates of stone laid over it, and cracks.
  for (const [i, [x, y, w, h]] of [[-8.6, -12.2, 6, 5], [-7.4, -6.6, 7, 4], [2.6, -11.6, 5.6, 6], [1.4, -6.2, 6.4, 3.4]].entries()) inked(g, ROCK.plate[i], () => g.roundRect(x, y, w, h, 1.6), 1.1);
  g.strokeStyle = ROCK.crack;
  g.lineWidth = 0.9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-1.4, -4);
  g.lineTo(0.2, -7.4);
  g.lineTo(-1.2, -9.6);
  g.lineTo(-0.2, -12);
  g.moveTo(0.2, -7.4);
  g.lineTo(2.2, -8.4);
  g.stroke();
  // Moss over the shoulders and creeping up from the hem.
  tuft(g, -6.4, -T + 0.2, 4.2);
  tuft(g, 5.8, -T - 0.2, 3.6, 3);
  for (const [x, y, a, b] of [[-7.6, 0.6, 2.8, 1.2], [6.8, 0.8, 3, 1.3], [-0.6, 1.6, 1.8, 0.9]]) inked(g, MOSS.mid, () => g.ellipse(x, y, a, b, 0, 0, TAU), 0.8);
  // The vine belt in his team's colour, a vine wound round it, a gold boss.
  inked(g, SCARF, () => g.roundRect(-10.8, -3.6, 21.6, 3, 1), 1.1);
  g.strokeStyle = SCARF_DARK;
  g.lineWidth = 0.7;
  g.beginPath();
  for (let x = -10; x <= 10; x += 0.5) g.lineTo(x, -2.1 + Math.sin(x * 1.1) * 0.9);
  g.stroke();
  leafAt(g, -6.5, -3.4, -1.1, 0.6);
  leafAt(g, 7.4, -3.6, 1.2, 0.6);
  const boss = g.createLinearGradient(0, -4, 0, 0.4);
  boss.addColorStop(0, '#e6c470');
  boss.addColorStop(1, '#7a5a22');
  inked(g, boss, () => g.arc(2.2, -2.1, 2.2, 0, TAU), 0.9);
  // The pistol rides in a holster on the hip when it isn't in his hand.
  if (holster) {
    g.save();
    g.translate(-1.6, -0.4);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#4a2e16', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    g.restore();
  }
  g.restore();
}
// Moss round the top of each foot.
function anklet(g, L, near) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(0.74);
  const b = at(0.94);
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = LEG_W + 3.6;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = near ? MOSS.mid : MOSS.dark;
  g.lineWidth = LEG_W + 1.8;
  g.stroke();
  ell(g, 'rgba(200,255,140,.35)', at(0.8)[0] + 0.6, at(0.8)[1] - 0.4, 1.4, 0.6);
}
// A block of stone for a foot, toes cut in its front.
function stoneFoot(g, a, ang, near) {
  const L = 11.4;
  const h = 6.4;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#8a765c' : '#66563f', () => g.roundRect(-L * 0.34, 2.6 - h, L, h, 2.4), 1.4);
  ell(g, 'rgba(255,240,210,.16)', L * 0.2, 2.6 - h + 1.4, L * 0.32, 0.9);
  g.strokeStyle = ROCK.crack;
  g.lineWidth = 0.8;
  g.lineCap = 'round';
  g.beginPath();
  for (const x of [0.38, 0.52]) {
    g.moveTo(L * x, 2.4);
    g.lineTo(L * x, 0);
  }
  g.stroke();
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.28, 1.6, L * 0.9, 0.9);
  }
  g.restore();
}

function mossBack(g, P, r, t, look) {
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 7.4, ROCK.far, 3.4);
  hand(g, r.farArm.e, FIST * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, 7.6, near ? ROCK.mid : ROCK.far, 4.2);
    anklet(g, L, near);
    stoneFoot(g, L.e, P.feet[i].ang || 0, near);
  }
  mossTorso(g, P, r, look.holster);
}
// The near arm, stone over the upper arm, and a moss-topped plate of stone on the shoulder.
function mossFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 7.4, ROCK.mid, 3.4);
  hand(g, r.nearArm.e, FIST, shape, angOf(r.nearArm.j, r.nearArm.e), true);
  const a = angOf(r.nS, r.nearArm.j);
  const c = add(r.nS, [Math.cos(a) * 1.6, Math.sin(a) * 1.6 - 0.6]);
  g.save();
  g.translate(c[0], c[1]);
  g.rotate(a - Math.PI / 2);
  inked(g, stoneFill(g, -3, -5, 3, 5), () => g.ellipse(0, 0, 6.2, 4.8, 0, 0, TAU), 1.4);
  ell(g, 'rgba(255,240,210,.16)', 1.6, 1.4, 2.4, 1.2, 0.4);
  g.restore();
  tuft(g, c[0] - 0.4, c[1] - 2.4, 3.4, 2.6);
}

const MOSS_C = { id: 'mo', back: mossBack, front: mossFront, head: mossHead, state: mossState };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampMoss(g, o, look, gun) {
  addMossStates();
  g.save();
  g.scale(BUFF, BUFF);
  stampSniper(g, o, { ...look, cape: 'none' }, gun, MOSS_C);
  g.restore();
}
// Portraits and films.
export function mossBody(g, o, bob, swing, air, look, reach, gun, draw) {
  addMossStates();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach, gun, draw, MOSS_C);
  g.restore();
}
