// Bourbon, reworked (Adrian, Nov 15: keep his look, put him on the new body, buff him): the Sniper's body (sniper.js) as a living boulder, a
// mountain golem of rock. Dec 9-10 (Adrian: the old look, made ancient; then his pick, "The Brute"; then "make him look old"): bleached grey
// stone with worn carvings and lichen, moss gone grey like an old man's hair, heavy drooping lids, a long moss moustache, a heavy stone jaw with two tusks, bronze cuffs; the horns, the flower and the blue belt
// gone (so no team colour on him). A round stone head with ink eyes under a crown of moss with a red mushroom and a white one; a boulder body
// laid with plates and cracks, moss over the shoulders; stone over the upper arms and thighs, a stone plate on the near shoulder, moss at the
// ankles, stone feet. Buffed: thicker limbs, bigger fists, a wider body, and drawn BUFF times the Sniper's size (the room's body box is
// unchanged). His own poses: both fists slammed down as his wall goes up, and his boss kit's casts. Every pose, colour, size and timing here
// is mine, unconfirmed.
import { O, STATES, WARM, WARMC, TAU, INK, clamp, lerp, smooth, add, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';

export const BUFF = 1.15;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
// Set in addMossStates: O isn't there yet when this file loads (the import cycle below).
let LEG, ARM_W, LEG_W, FIST;
// Dec 9 (Adrian: the old look, revamped to look ancient): weathered, a little cooler and darker than Nov 15's stone.
// Dec 10 (Adrian: make him look old): bleached, greyer stone.
const ROCK = { lit: '#aca698', mid: '#878074', dark: '#4c473f', far: '#655f55', plate: ['#827b6f', '#6a645a', '#8a8376', '#716b60'], crack: '#29251f' };
const LICHEN = ['rgba(206,204,160,.75)', 'rgba(184,150,74,.7)', 'rgba(150,170,120,.6)'];
// Old moss, olive and dull (Dec 9; Nov 15's was a bright young green).
// Gone grey with age, like an old man's hair (Dec 10).
const MOSS = { lit: '#b9bca6', mid: '#8e927c', dark: '#5f6453', leaf: '#8a8f74' };
// Lichen: a crust of small pale and ochre spots, no outline.
function lichen(g, x, y, r, k = 0) {
  for (const [dx, dy, s, c] of [[0, 0, 1, k], [r * 0.9, -r * 0.3, 0.6, k + 1], [-r * 0.6, r * 0.5, 0.5, k + 2], [r * 0.3, r * 0.7, 0.4, k]]) {
    g.fillStyle = LICHEN[c % 3];
    g.beginPath();
    g.ellipse(x + dx, y + dy, r * s, r * s * 0.8, 0, 0, Math.PI * 2);
    g.fill();
  }
}
// A carving worn into the stone: a dark cut with a pale lower lip. pts are [x, y] or null to lift the chisel.
function carve(g, pts, w = 0.8) {
  for (const [c, k, dy] of [['rgba(30,22,14,.55)', w, 0], ['rgba(255,240,210,.18)', w * 0.6, w * 0.6]]) {
    g.strokeStyle = c;
    g.lineWidth = k;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    let up = true;
    for (const p of pts) {
      if (!p) { up = true; continue; }
      if (up) g.moveTo(p[0], p[1] + dy);
      else g.lineTo(p[0], p[1] + dy);
      up = false;
    }
    g.stroke();
  }
}
const spiral = (x, y, r, turns = 1.6) => Array.from({ length: Math.ceil(turns * 14) }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const d = (r * i) / (turns * 14);
  return [x + Math.cos(a) * d, y + Math.sin(a) * d];
});
// Hanging moss: a thin strand off a ledge.
function strand(g, x, y, len, sw = 0) {
  inked(g, MOSS.dark, () => {
    g.moveTo(x - 1.1, y);
    g.quadraticCurveTo(x - 0.5 + sw, y + len * 0.6, x + sw, y + len);
    g.quadraticCurveTo(x + 0.6 + sw, y + len * 0.5, x + 1.1, y);
    g.closePath();
  }, 0.6);
}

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
// Root Lash, before the roots come (Groundswell's crouch until Dec 9): down, fists pulled back to the hips, shaking with it. u 0-1 through LASH_WARN.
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
// The Last Stone and the Shift (Standing Stone's until Dec 9): both palms up, lifting slowly. u 0-1 through the wind-up.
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
  ell(g, 'rgba(210,220,160,.22)', x - w * 0.2, y - h * 0.75, w * 0.4, h * 0.22, -0.2);
}
// ---------- The Brute (Dec 10, Adrian picked it from three tries: "the brute looks good"; a croc-headed redo after it he rejected: "mountain
// golem rock vibe"): a heavy stone jaw jutting past his face with two blunt tusks up out of it, bronze cuffs at his wrists. The blue belt is
// gone (his call), so he wears no team colour. Shapes mine. ----------
const BRONZE = { lit: '#c08a46', mid: '#93652e', dark: '#5e3e1a', green: 'rgba(96,164,138,.8)' };
// Verdigris: green patina in small spots.
function patina(g, pts) {
  g.fillStyle = BRONZE.green;
  for (const [x, y, r] of pts) {
    g.beginPath();
    g.ellipse(x, y, r, r * 0.7, 0, 0, TAU);
    g.fill();
  }
}
// A heavy jaw jutting past his face, two blunt stone tusks up out of it.
function jaw(g, rx, ry, face) {
  const open = face === 'angry' || face === 'surprised' || face === 'ko' ? 1.2 : 0;
  inked(g, ROCK.mid, () => {
    g.moveTo(-rx * 0.25, ry * 0.62 + open);
    g.quadraticCurveTo(rx * 0.5, ry * 0.58 + open, rx * 1.12, ry * 0.6 + open);
    g.quadraticCurveTo(rx * 1.22, ry * 0.9 + open, rx * 0.95, ry * 1.08 + open);
    g.quadraticCurveTo(rx * 0.3, ry * 1.2 + open, -rx * 0.35, ry * 0.95);
    g.closePath();
  }, 1.4);
  ell(g, 'rgba(255,240,210,.2)', rx * 0.55, ry * 0.68 + open, rx * 0.4, ry * 0.05);
  ell(g, 'rgba(30,20,10,.25)', rx * 0.4, ry * 1.02 + open, rx * 0.55, ry * 0.08);
  g.strokeStyle = ROCK.crack;
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(rx * 0.25, ry * 0.64 + open);
  g.lineTo(rx * 0.32, ry * 0.86 + open);
  g.lineTo(rx * 0.24, ry * 1.0 + open);
  g.stroke();
  for (const [x, h, lean] of [[rx * 0.02, 3.6, -0.18], [rx * 0.86, 4.2, 0.12]]) {
    const y = ry * 0.64 + open;
    inked(g, '#d9cfb6', () => {
      g.moveTo(x - 1.4, y + 0.6);
      g.quadraticCurveTo(x - 1.2 + lean * 4, y - h * 0.6, x + lean * h, y - h);
      g.quadraticCurveTo(x + 1.3 + lean * 4, y - h * 0.5, x + 1.4, y + 0.6);
      g.closePath();
    }, 0.9);
    ell(g, 'rgba(120,100,70,.3)', x + 0.4, y - 0.6, 0.6, 1.2);
  }
}
// A bronze cuff on the forearm near the wrist.
function cuff(g, arm, from, near) {
  const at = (u) => [lerp(from[0], arm.e[0], u), lerp(from[1], arm.e[1], u)];
  const a = at(0.66);
  const b = at(0.86);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = ARM_W + 3.4;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = near ? BRONZE.mid : BRONZE.dark;
  g.lineWidth = ARM_W + 1.8;
  g.stroke();
  const m = at(0.76);
  if (near) patina(g, [[m[0] - 0.6, m[1] - 0.5, 0.8]]);
  g.fillStyle = 'rgba(255,230,170,.25)';
  g.beginPath();
  g.ellipse(m[0] + 0.4, m[1] - 1, 1.2, 0.5, 0, 0, TAU);
  g.fill();
}
// Old eyes (Dec 10): heavy stone lids drooping over the top of each eye, lower at the outer corner, bags under them, crow's-feet cracks.
// Wide awake only when he's caught off guard or knocked out.
function oldEyes(g, face, blink, look) {
  if (blink || face === 'shut' || face === 'ko' || face === 'coldKo' || face === 'surprised' || face === 'alarm') return;
  const rx = O.headRx;
  const ry = O.headRy;
  const lx = look * rx * 0.1;
  const low = { angry: 0.8, grit: 0.6, effort: 0.6, hurt: 0.6, focus: 0.4, worried: -0.3 }[face] ?? 0;
  for (const [x, w, out] of [[-rx * 0.06 + lx, 1, -1], [rx * 0.46 + lx, 0.86, 1]]) {
    const y = ry * 0.42;
    const ex = 1.9 * w;
    // The lid: its edge sags toward the outer corner; anger brings the inner end down instead.
    const yo = y - 0.3;
    const yi = y - 1.2 + low * 0.9;
    g.fillStyle = '#a39b8c';
    g.beginPath();
    g.moveTo(x - out * ex * 1.1, yi);
    g.quadraticCurveTo(x, y - 1.4, x + out * ex * 1.15, yo);
    g.lineTo(x + out * ex * 1.15, y - 3);
    g.lineTo(x - out * ex * 1.1, y - 3);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - out * ex * 1.05, yi);
    g.quadraticCurveTo(x, y - 1.4, x + out * ex * 1.1, yo + 0.2);
    g.stroke();
    // A bag under the eye, and the cracks at its outer corner.
    g.strokeStyle = 'rgba(40,32,24,.5)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(x - ex * 0.8, y + 2.6);
    g.quadraticCurveTo(x, y + 3.6, x + ex * 0.8, y + 2.6);
    const cx = x + out * ex * 1.3;
    for (const d of [-0.7, 0.2, 1]) {
      g.moveTo(cx, y + d * 0.6);
      g.lineTo(cx + out * 1.6, y + d * 1.4);
    }
    g.stroke();
  }
}
// A long moss moustache gone grey, drooping from under his nose over the jaw and past the tusks, an old man's.
function moustache(g, rx, ry, face) {
  const open = face === 'angry' || face === 'surprised' || face === 'ko' ? 1.2 : 0;
  for (const [x0, d, len] of [[rx * 0.12, -1, 9.5], [rx * 0.48, 1, 8.5]]) {
    const y0 = ry * 0.56;
    inked(g, d < 0 ? MOSS.mid : MOSS.lit, () => {
      g.moveTo(x0 - 2.6 * d, y0 - 0.4);
      g.quadraticCurveTo(x0 + 0.5 * d, y0 - 1.4, x0 + 2.2 * d, y0 + 0.4);
      g.quadraticCurveTo(x0 + 4.4 * d, y0 + len * 0.45 + open, x0 + 3.4 * d, y0 + len + open);
      g.quadraticCurveTo(x0 + 2 * d, y0 + len * 0.55 + open, x0 - 1.8 * d, y0 + 1.6);
      g.closePath();
    }, 0.9);
    g.strokeStyle = 'rgba(40,44,34,.35)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(x0 + 0.6 * d, y0 + 0.6);
    g.quadraticCurveTo(x0 + 3 * d, y0 + len * 0.45 + open, x0 + 3.2 * d, y0 + len * 0.85 + open);
    g.stroke();
  }
}
// The head at 0,0: round stone, lit from the front, ink eyes; the crown of moss over the top half, the jaw and tusks under it.
function mossHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.28, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  sh.addColorStop(0, '#c0b9aa');
  sh.addColorStop(0.55, '#9d9586');
  sh.addColorStop(1, '#58524a');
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
  g.moveTo(rx * 0.7, ry * 0.55);
  g.lineTo(rx * 0.86, ry * 0.7);
  g.lineTo(rx * 0.8, ry * 0.86);
  g.stroke();
  // Ancient: a worn spiral carved into the cheek, a chip broken off the jaw, lichen.
  carve(g, spiral(-rx * 0.42, ry * 0.62, 2.4), 0.7);
  ell(g, 'rgba(200,185,160,.5)', rx * 0.5, ry * 0.97, rx * 0.22, ry * 0.08, -0.1);
  lichen(g, rx * 0.66, ry * 0.8, 1.1, 1);
  lichen(g, -rx * 0.85, ry * 0.05, 1.2);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  oldEyes(g, face, blink, look);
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
  for (const [x, y, a, b, r] of [[-0.55, -0.85, 0.32, 0.12, -0.4], [0.2, -1.02, 0.36, 0.11, 0.1], [0.75, -0.6, 0.2, 0.1, 0.6]]) ell(g, 'rgba(215,225,165,.22)', rx * x, ry * y, rx * a, ry * b, r);
  ell(g, 'rgba(20,40,10,.25)', -rx * 0.9, -ry * 0.45, rx * 0.25, ry * 0.4, 0.4);
  // A red mushroom at the back, a little white one at the front.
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
  // Old moss hanging off the back of the crown (the flower went Dec 9: too young for him).
  strand(g, -rx * 0.88, ry * 0.12, 6, -0.6);
  strand(g, -rx * 0.62, ry * 0.0, 4, -0.3);
  jaw(g, rx, ry, face);
  moustache(g, rx, ry, face);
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
  // Worn carvings on the plates (a spiral, a chevron, rings), lichen, as old as the cave.
  carve(g, spiral(-5.6, -9.7, 1.8), 0.6);
  carve(g, [[3.6, -9.4], [5.4, -7.6], [7.2, -9.4], null, [3.6, -10.8], [5.4, -9], [7.2, -10.8]], 0.6);
  carve(g, [[-6, -4.6], [-1.6, -4.6], null, [-5.2, -5.6], [-2.4, -5.6]], 0.5);
  lichen(g, -2.6, -11.4, 1.2, 1);
  lichen(g, 6.6, -5.4, 1, 2);
  lichen(g, -8.4, -2, 0.9);
  // Moss over the shoulders and creeping up from the hem.
  tuft(g, -6.4, -T + 0.2, 4.2);
  tuft(g, 5.8, -T - 0.2, 3.6, 3);
  strand(g, -9.4, -T + 0.6, 5, -0.5);
  strand(g, -7.4, -T + 0.8, 3.4, -0.2);
  for (const [x, y, a, b] of [[-7.6, 0.6, 2.8, 1.2], [6.8, 0.8, 3, 1.3], [-0.6, 1.6, 1.8, 0.9]]) inked(g, MOSS.mid, () => g.ellipse(x, y, a, b, 0, 0, TAU), 0.8);
  // No belt (Dec 10, Adrian: the blue thing goes), so no team colour on him.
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
  ell(g, 'rgba(210,220,160,.2)', at(0.8)[0] + 0.6, at(0.8)[1] - 0.4, 1.4, 0.6);
}
// A block of stone for a foot, toes cut in its front.
function stoneFoot(g, a, ang, near) {
  const L = 11.4;
  const h = 6.4;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  inked(g, near ? '#878074' : '#625c52', () => g.roundRect(-L * 0.34, 2.6 - h, L, h, 2.4), 1.4);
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
  cuff(g, r.farArm, r.fS, false);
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
function mossFront(g, r, shape, P) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 7.4, ROCK.mid, 3.4);
  cuff(g, r.nearArm, r.nS, true);
  // nearHand: a poster's own shape for the empty near hand (poster.js).
  hand(g, r.nearArm.e, FIST, P?.nearHand ?? shape, angOf(r.nearArm.j, r.nearArm.e), true);
  const a = angOf(r.nS, r.nearArm.j);
  const c = add(r.nS, [Math.cos(a) * 1.6, Math.sin(a) * 1.6 - 0.6]);
  g.save();
  g.translate(c[0], c[1]);
  g.rotate(a - Math.PI / 2);
  inked(g, stoneFill(g, -3, -5, 3, 5), () => g.ellipse(0, 0, 6.2, 4.8, 0, 0, TAU), 1.4);
  ell(g, 'rgba(255,240,210,.16)', 1.6, 1.4, 2.4, 1.2, 0.4);
  carve(g, spiral(-0.6, 0.4, 2.2, 1.4), 0.6);
  lichen(g, 2.6, -1.8, 0.9, 1);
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
