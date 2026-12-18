// Bourbon on the Sniper's body (sniper.js), drawn BUFF times its size (the room's body box is unchanged). Nov 15 a stone golem; Dec 9-10
// "The Brute", made old. Dec 16 (Adrian: "give me a better look for this grumpy old man earth moss bender", the Sniper's sets the bar; his
// pick A of three): The Hermit, a real old man in moss and wool (see "His look" below). His own poses: both fists slammed down as his
// wall goes up, and his boss kit's casts. Every pose, colour, size and timing here is mine, unconfirmed.
import { O, STATES, WARM, WARMC, TAU, PI, INK, clamp, lerp, smooth, add, rot, poly, stand, inked, limb, hand, tube, headPath, drawFace, angOf, stampSniper, sniperBody, tailAt } from './sniper.js';
import { along, chainPts, clipTo, clothCols, clothPath, corded, drawCloth, fillP, hungMany, mid, ribbonPts, strokeP, toAnkle, withSprings } from './wardrobe.js';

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
export const ROCK = { lit: '#aca698', mid: '#878074', dark: '#4c473f', far: '#655f55', plate: ['#827b6f', '#6a645a', '#8a8376', '#716b60'], crack: '#29251f' };
const LICHEN = ['rgba(206,204,160,.75)', 'rgba(184,150,74,.7)', 'rgba(150,170,120,.6)'];
// Old moss, olive and dull (Dec 9; Nov 15's was a bright young green).
// Gone grey with age, like an old man's hair (Dec 10).
const MOSS = { lit: '#b9bca6', mid: '#8e927c', dark: '#5f6453', leaf: '#8a8f74' };
// Lichen: a crust of small pale and ochre spots, no outline.
export function lichen(g, x, y, r, k = 0) {
  for (const [dx, dy, s, c] of [[0, 0, 1, k], [r * 0.9, -r * 0.3, 0.6, k + 1], [-r * 0.6, r * 0.5, 0.5, k + 2], [r * 0.3, r * 0.7, 0.4, k]]) {
    g.fillStyle = LICHEN[c % 3];
    g.beginPath();
    g.ellipse(x + dx, y + dy, r * s, r * s * 0.8, 0, 0, Math.PI * 2);
    g.fill();
  }
}
// A carving worn into the stone: a dark cut with a pale lower lip. pts are [x, y] or null to lift the chisel.
export function carve(g, pts, w = 0.8) {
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
export const spiral = (x, y, r, turns = 1.6) => Array.from({ length: Math.ceil(turns * 14) }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const d = (r * i) / (turns * 14);
  return [x + Math.cos(a) * d, y + Math.sin(a) * d];
});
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

// ---------- His look: The Hermit (Dec 16, Adrian: "give me a better look for this grumpy old man earth moss bender", the bar the Sniper's
// sets; his pick A of three: a real old man, not a golem). Mine, unseen: a bald old head with a white fringe, liver spots and a furrowed
// brow under huge white brows set in a scowl, a big nose, a walrus moustache and a long white beard with moss growing in it, its end bound
// in two carved stone rings; a mantle of living moss over his shoulders, its hood thrown back, ferns and his red and white mushrooms
// growing out of it, old man's beard lichen hanging off it, the long back of it down to his calves on wardrobe.js's springs; a patched
// wool robe tied with a rope; carved stone bracers lashed on; wool trousers, shins bound in strips, bare feet crusted with rock; a
// gnarled root staff slung across his back. No team colour, as before. ----------
const SKIN = { lit: '#cfa98a', mid: '#ad876b', dark: '#7c5d48', spot: 'rgba(120,80,52,.38)', line: 'rgba(92,58,40,.55)', blush: 'rgba(190,96,74,.32)' };
const HAIR = { lit: '#e6e1d4', mid: '#c6bfb0', dark: '#948d80', line: 'rgba(90,82,70,.55)' };
const GREEN = { lit: '#9aa75e', mid: '#69773b', dark: '#434e26', deep: '#2c351a', fern: '#82a046', fernD: '#506a2a', usnea: '#b7bf98', usneaD: '#8c946e' };
const WOOL = { near: '#5f4c38', far: '#46382a', fold: 'rgba(22,13,6,.5)', light: 'rgba(255,232,192,.16)', patch: '#7d6c4d', patchD: '#56482f', stitch: 'rgba(232,212,166,.8)', trou: '#4b3e2f', trouF: '#382e23' };
const ROPE = { lit: '#cbad74', mid: '#9e7f4a', dark: '#5f4a29' };
const WOOD = { lit: '#8f6d4a', mid: '#664b31', dark: '#3d2b1a' };
const WRAPC = { near: '#8a7a5c', far: '#66593f', fold: 'rgba(40,28,14,.5)' };

const stoneFill = (g, x0, y0, x1, y1) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  f.addColorStop(0, ROCK.lit);
  f.addColorStop(0.55, ROCK.mid);
  f.addColorStop(1, ROCK.dark);
  return f;
};
// A heap of moss: a lumpy top over a flat base, x across, y the base, w the half width (poster.js's standing stone wears one).
export function tuft(g, x, y, w, h = 3.4, col = MOSS) {
  inked(g, col.mid, () => {
    g.moveTo(x - w, y + 1);
    g.quadraticCurveTo(x - w * 1.05, y - h * 0.8, x - w * 0.4, y - h);
    g.quadraticCurveTo(x, y - h * 1.35, x + w * 0.45, y - h * 0.95);
    g.quadraticCurveTo(x + w * 1.05, y - h * 0.7, x + w, y + 1);
    g.closePath();
  }, 1);
  ell(g, 'rgba(210,220,160,.22)', x - w * 0.2, y - h * 0.75, w * 0.4, h * 0.22, -0.2);
}
// A cushion of living moss: a lumpy bump with a lit top and a few bright specks.
function cushion(g, x, y, w, h, seed = 0) {
  inked(g, GREEN.mid, () => {
    g.moveTo(x - w, y);
    const n = 4;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const bx = x - w + u * 2 * w;
      const bh = h * (0.75 + 0.35 * Math.sin(seed * 3.1 + i * 2.3) ** 2);
      g.quadraticCurveTo(bx - w / n, y - bh * 1.25, bx, y - bh * (i % 2 ? 0.8 : 0.6));
    }
    g.quadraticCurveTo(x, y + h * 0.35, x - w, y);
    g.closePath();
  }, 0.9);
  ell(g, 'rgba(214,226,150,.35)', x - w * 0.2, y - h * 0.8, w * 0.45, h * 0.22, -0.15);
  g.fillStyle = 'rgba(226,236,170,.75)';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(x - w * 0.55 + i * w * 0.5, y - h * (0.55 + 0.25 * (i % 2)), 0.32, 0, TAU);
    g.fill();
  }
}
// A fern frond from p along angle a, len long, curling at the tip; its leaflets alternate down both sides.
function frond(g, p, a, len, curl = 0.5, col = GREEN.fern) {
  const pts = [];
  let [x, y] = p;
  let b = a;
  for (let i = 0; i <= 8; i++) {
    pts.push([x, y]);
    x += Math.cos(b) * (len / 8);
    y += Math.sin(b) * (len / 8);
    b += curl * (i / 8) * 0.5;
  }
  strokeP(g, INK, 1.3, () => pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))));
  strokeP(g, col, 0.6, () => pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))));
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = angOf(pts[i - 1], pts[i + 1]);
    const L = 2.6 * (1 - i / pts.length) + 0.6;
    for (const s of [-1, 1]) {
      const q = d + s * 1.0;
      inked(g, col, () => g.ellipse(px + Math.cos(q) * L * 0.55, py + Math.sin(q) * L * 0.55, L * 0.55, L * 0.24, q, 0, TAU), 0.45);
    }
  }
}
// A mushroom on a stem: red with white spots, or small and white.
function shroom(g, x, y, k, red) {
  inked(g, '#efe5cf', () => g.roundRect(x - 0.7 * k, y - 2.6 * k, 1.4 * k, 2.8 * k, 0.5 * k), 0.7);
  inked(g, red ? '#c9361f' : '#eee2c4', () => {
    g.moveTo(x - 2.8 * k, y - 2.2 * k);
    g.quadraticCurveTo(x, y - 6.4 * k, x + 2.8 * k, y - 2.2 * k);
    g.closePath();
  }, 0.8);
  if (red) {
    ell(g, '#fff', x - 0.9 * k, y - 4 * k, 0.55 * k, 0.45 * k);
    ell(g, '#fff', x + 1.1 * k, y - 3.3 * k, 0.45 * k, 0.4 * k);
  } else ell(g, 'rgba(255,255,255,.6)', x - 0.6 * k, y - 3.8 * k, 0.8 * k, 0.35 * k);
}
// Old man's beard lichen: a pale ragged strand hanging from p, len long.
function usnea(g, p, len, sw = 0, w = 1) {
  const [x, y] = p;
  inked(g, GREEN.usnea, () => {
    g.moveTo(x - 0.9 * w, y);
    g.quadraticCurveTo(x - 0.8 * w + sw * 0.5, y + len * 0.55, x + sw, y + len);
    g.lineTo(x + sw + 0.4 * w, y + len * 0.8);
    g.quadraticCurveTo(x + 0.7 * w + sw * 0.4, y + len * 0.4, x + 0.9 * w, y);
    g.closePath();
  }, 0.5);
  strokeP(g, GREEN.usneaD, 0.35, () => {
    g.moveTo(x + sw * 0.4, y + len * 0.3);
    g.lineTo(x + sw * 0.4 - 1.2, y + len * 0.5);
    g.moveTo(x + sw * 0.7, y + len * 0.55);
    g.lineTo(x + sw * 0.7 + 1.1, y + len * 0.72);
  });
}
// A carved stone band round something drawn along a bone (a bracer, a beard ring): x0..x1 along it, h half its thickness.
function stoneBand(g, x0, x1, h, near) {
  inked(g, near ? stoneFill(g, x0, -h, x1, h) : ROCK.far, () => g.roundRect(x0, -h, x1 - x0, h * 2, Math.min(1.6, h * 0.6)), 1.1);
  ell(g, 'rgba(255,240,210,.2)', (x0 + x1) / 2, -h * 0.55, (x1 - x0) * 0.32, h * 0.18);
  if (near) carve(g, [[x0 + (x1 - x0) * 0.2, h * 0.35], [x0 + (x1 - x0) * 0.35, -h * 0.35], [x0 + (x1 - x0) * 0.5, h * 0.35], [x0 + (x1 - x0) * 0.65, -h * 0.35], [x0 + (x1 - x0) * 0.8, h * 0.35]], 0.5);
}

// ---------- The head ----------
// Huge white brows, always in a scowl: thick at the inner end and pulled down there, tufts hanging off the outer end.
function brows(g, face) {
  const rx = O.headRx;
  const ry = O.headRy;
  const deep = { angry: 1, grit: 0.8, effort: 0.6, hurt: 0.5, focus: 0.5, menace: 0.8, cold: 0.5, surprised: -1.4, alarm: -1.4, worried: -0.8 }[face] ?? 0.35;
  for (const [x, w, out] of [[-rx * 0.06, 1, -1], [rx * 0.46, 0.88, 1]]) {
    const y = ry * 0.42 - 3.4;
    const inner = [x - out * 2.4 * w, y + 1.2 * deep];
    const outer = [x + out * 3.6 * w, y - 1.2 + 0.4 * deep];
    inked(g, HAIR.mid, () => {
      g.moveTo(inner[0], inner[1] + 1.4);
      g.quadraticCurveTo(x, y - 2.2, outer[0], outer[1] - 0.6);
      g.lineTo(outer[0] + out * 1.4, outer[1] + 1.6);
      g.lineTo(outer[0] - out * 0.2, outer[1] + 1.2);
      g.lineTo(outer[0] + out * 0.2, outer[1] + 2.6);
      g.quadraticCurveTo(x, y + 1.6 + deep * 0.4, inner[0], inner[1] + 2.2);
      g.closePath();
    }, 0.9);
    strokeP(g, HAIR.lit, 0.5, () => {
      g.moveTo(inner[0] + out * 0.6, inner[1] + 0.8);
      g.quadraticCurveTo(x, y - 0.9, outer[0] - out * 0.6, outer[1] + 0.2);
    });
    strokeP(g, HAIR.line, 0.35, () => {
      for (let k = 0; k < 3; k++) {
        const u = 0.25 + k * 0.25;
        const px = lerp(inner[0], outer[0], u);
        const py = lerp(inner[1], outer[1], u);
        g.moveTo(px, py + 0.3);
        g.lineTo(px + out * 0.9, py + 1.5);
      }
    });
  }
  // The furrow between them.
  strokeP(g, SKIN.line, 0.55, () => {
    g.moveTo(rx * 0.17, ry * 0.42 - 5.6);
    g.lineTo(rx * 0.2, ry * 0.42 - 2.6 - deep);
    g.moveTo(rx * 0.25, ry * 0.42 - 5.2);
    g.lineTo(rx * 0.25, ry * 0.42 - 3);
  });
}
// The long white beard from his cheeks to his belly, moss grown into it, its end bound in two carved stone rings.
const BEARD_TIP = 26.4;
function beard(g, face) {
  const rx = O.headRx;
  const ry = O.headRy;
  const open = face === 'angry' || face === 'surprised' || face === 'ko' || face === 'alarm' ? 0.8 : 0;
  const path = () => {
    g.moveTo(-rx * 0.62, ry * 0.4);
    g.quadraticCurveTo(-9, 10.6, -5.6, 14.6);
    g.quadraticCurveTo(-3.4, 18.4, -1.6, 20.4);
    g.lineTo(-1.4, 21.8);
    g.quadraticCurveTo(-2.8, 25, 1.4, BEARD_TIP + open);
    g.quadraticCurveTo(5.2, 25, 4.4, 21.8);
    g.lineTo(4.8, 20.4);
    g.quadraticCurveTo(7.6, 17.6, 9.8, 14);
    g.quadraticCurveTo(13, 9.6, rx * 0.96, ry * 0.5);
    g.quadraticCurveTo(rx * 0.5, ry * 0.78, rx * 0.2, ry * 0.7);
    g.quadraticCurveTo(-rx * 0.2, ry * 0.68, -rx * 0.62, ry * 0.4);
    g.closePath();
  };
  const f = g.createLinearGradient(-rx * 0.4, ry * 0.5, rx * 0.6, BEARD_TIP);
  f.addColorStop(0, HAIR.lit);
  f.addColorStop(0.6, HAIR.mid);
  f.addColorStop(1, HAIR.dark);
  inked(g, f, path, 1.4);
  clipTo(g, path, () => {
    // Shade down its back edge and under the chin.
    fillP(g, 'rgba(60,54,44,.22)', () => g.ellipse(-rx * 0.62, ry * 1.25, rx * 0.3, ry * 1.1, 0.2, 0, TAU));
    fillP(g, 'rgba(60,54,44,.16)', () => g.ellipse(rx * 0.3, ry * 0.82, rx * 0.7, ry * 0.12, 0, 0, TAU));
    // Combed strands, wavy, running to the tip.
    for (let k = 0; k < 7; k++) {
      const x0 = lerp(-rx * 0.5, rx * 0.88, k / 6);
      const y0 = ry * (0.62 + 0.18 * Math.sin(k * 1.9) ** 2);
      strokeP(g, k % 2 ? HAIR.line : 'rgba(255,255,255,.5)', k % 2 ? 0.45 : 0.4, () => {
        g.moveTo(x0, y0);
        g.bezierCurveTo(x0 + 1, y0 + 5, lerp(x0, 1.5, 0.6) - 1, y0 + 9, lerp(x0, 1.5, 0.9), y0 + 13);
      });
    }
    // Moss grown into it: two cushions and a creeping patch.
    cushion(g, -rx * 0.26, ry * 1.38, 2.4, 1.6, 1);
    cushion(g, rx * 0.56, ry * 1.12, 1.8, 1.2, 2);
    fillP(g, 'rgba(105,119,59,.55)', () => g.ellipse(rx * 0.12, ry * 1.62, 1.4, 0.8, 0.4, 0, TAU));
  });
  // One carved stone ring binding the end into a lock, the tip flaring under it.
  g.save();
  g.translate(1.5, 21.2);
  g.rotate(PI / 2 - 0.02);
  stoneBand(g, -1.2, 1.2, 3.6, false);
  carve(g, spiral(0, 0, 1.1, 1.2), 0.45);
  g.restore();
}
// The walrus moustache under the nose, drooping over the mouth into the beard.
function moustache(g, face) {
  const rx = O.headRx;
  const ry = O.headRy;
  const lift = face === 'surprised' || face === 'alarm' ? -0.8 : face === 'angry' || face === 'grit' ? 0.4 : 0;
  for (const [d, col] of [[-1, HAIR.mid], [1, HAIR.lit]]) {
    const x0 = rx * 0.22;
    const y0 = ry * 0.72 + lift;
    inked(g, col, () => {
      g.moveTo(x0, y0 - 0.6);
      g.quadraticCurveTo(x0 + d * 3.4, y0 - 1.4, x0 + d * 5.6, y0 + 0.8);
      g.quadraticCurveTo(x0 + d * 6.6, y0 + 3.6, x0 + d * 5.4, y0 + 6.2);
      g.quadraticCurveTo(x0 + d * 4.2, y0 + 3.6, x0 + d * 2.4, y0 + 2.6);
      g.quadraticCurveTo(x0 + d * 1, y0 + 2.6, x0, y0 + 1.6);
      g.closePath();
    }, 0.9);
    strokeP(g, HAIR.line, 0.4, () => {
      g.moveTo(x0 + d * 1.6, y0 + 0.4);
      g.quadraticCurveTo(x0 + d * 4.4, y0 + 1, x0 + d * 5.2, y0 + 4.6);
    });
  }
}
// His mark (Dec 16, Adrian: "more magical, like a real earth bender ... he fell from a stone ... a green icon on his forehead, like his own
// icon"): his own Moss Stone (inkicons.js 12, his gear's icon), a small standing stone set into the middle of his brow in jade, his spiral
// cut into it, a faint green light round it. Shapes and colours mine.
const JADE = { lit: '#9fe0a4', mid: '#3fae6a', dark: '#1f6a40', light: 'rgba(110,220,140,' };
function stoneMark(g) {
  const x = O.headRx * 0.2;
  const y = -O.headRy * 0.21;
  const stone = () => {
    g.moveTo(x - 2, y + 2.6);
    g.quadraticCurveTo(x - 2.5, y - 0.4, x - 1.6, y - 2.4);
    g.quadraticCurveTo(x, y - 3.4, x + 1.7, y - 2.2);
    g.quadraticCurveTo(x + 2.5, y - 0.2, x + 2.1, y + 2.6);
    g.quadraticCurveTo(x, y + 3.1, x - 2, y + 2.6);
    g.closePath();
  };
  const halo = g.createRadialGradient(x, y, 0, x, y, 6.4);
  halo.addColorStop(0, JADE.light + '.32)');
  halo.addColorStop(1, JADE.light + '0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(x, y, 6.4, 0, TAU);
  g.fill();
  const f = g.createLinearGradient(x - 2, y - 3, x + 2, y + 3);
  f.addColorStop(0, JADE.lit);
  f.addColorStop(0.5, JADE.mid);
  f.addColorStop(1, JADE.dark);
  g.save();
  g.beginPath();
  stone();
  g.fillStyle = f;
  g.fill();
  g.strokeStyle = 'rgba(40,20,10,.85)';
  g.lineWidth = 0.7;
  g.stroke();
  g.restore();
  // His spiral cut into it, the moss of its crown a brighter cap.
  strokeP(g, 'rgba(12,48,28,.8)', 0.45, () => spiral(x, y + 0.5, 1.3, 1.3).forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))));
  fillP(g, JADE.lit, () => g.ellipse(x - 0.1, y - 2.4, 1.3, 0.5, 0, 0, TAU));
  fillP(g, 'rgba(235,255,235,.7)', () => g.ellipse(x - 0.9, y - 1, 0.35, 0.8, 0.2, 0, TAU));
}
// The head at 0,0: bald and old, a white fringe round the back, the scowl, the nose, the moustache and the beard.
function mossHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  // The fringe of white hair round the back of his skull, under the outline's back edge.
  for (const [x, y, a, b, r] of [[-rx * 0.86, ry * 0.28, 3.6, 5.4, 0.3], [-rx * 0.64, ry * 0.66, 3.4, 3.8, 0.6], [-rx * 0.98, -ry * 0.12, 2.4, 3.6, 0.1]]) inked(g, HAIR.mid, () => g.ellipse(x, y, a, b, r, 0, TAU), 1);
  g.beginPath();
  headPath(g, rx, ry);
  const sh = g.createRadialGradient(rx * 0.3, -ry * 0.35, 0, rx * 0.1, 0, rx * 1.3);
  sh.addColorStop(0, SKIN.lit);
  sh.addColorStop(0.6, SKIN.mid);
  sh.addColorStop(1, SKIN.dark);
  g.fillStyle = sh;
  g.fill();
  g.save();
  g.clip();
  // The back of the skull in shade, the shine on the dome, liver spots, the lines across his brow.
  ell(g, 'rgba(60,30,14,.24)', -rx * 1.0, ry * 0.2, rx * 0.5, ry * 1.1);
  ell(g, 'rgba(255,246,228,.4)', rx * 0.12, -ry * 0.62, rx * 0.34, ry * 0.14, -0.2);
  ell(g, 'rgba(255,246,228,.22)', rx * 0.4, -ry * 0.36, rx * 0.12, ry * 0.07, -0.3);
  for (const [x, y, s] of [[-rx * 0.38, -ry * 0.58, 1.1], [-rx * 0.18, -ry * 0.8, 0.7], [-rx * 0.56, -ry * 0.3, 0.8], [rx * 0.62, -ry * 0.12, 0.6]]) ell(g, SKIN.spot, x, y, s, s * 0.8);
  // Lines across his brow either side of the mark.
  strokeP(g, SKIN.line, 0.5, () => {
    for (const [y, w] of [[-ry * 0.3, 0.5], [-ry * 0.12, 0.62]]) {
      g.moveTo(rx * (0.2 - w * 0.6), y + 0.6);
      g.quadraticCurveTo(rx * (0.2 - w * 0.4), y - 0.2, rx * 0.02, y + 0.1);
      g.moveTo(rx * 0.4, y + 0.1);
      g.quadraticCurveTo(rx * (0.2 + w * 0.4), y - 0.2, rx * (0.2 + w * 0.6), y + 0.5);
    }
  });
  // A wisp of moss has taken on the back of his head.
  cushion(g, -rx * 0.78, -ry * 0.42, 2.2, 1.4, 3);
  if (WARM) ell(g, WARMC + '.3)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // His big ear, low on the side of his head.
  inked(g, SKIN.mid, () => g.ellipse(-rx * 0.44, ry * 0.36, 2.2, 3, 0.2, 0, TAU), 1);
  strokeP(g, SKIN.line, 0.5, () => g.arc(-rx * 0.42, ry * 0.36, 1.2, -1.2, 1.6));
  stoneMark(g);
  drawFace(g, face, blink, look, false);
  // Bags under the eyes and crow's feet.
  strokeP(g, SKIN.line, 0.45, () => {
    for (const [x, out] of [[-rx * 0.06, -1], [rx * 0.46, 1]]) {
      g.moveTo(x - 1.6, ry * 0.42 + 2.4);
      g.quadraticCurveTo(x, ry * 0.42 + 3.3, x + 1.6, ry * 0.42 + 2.4);
      g.moveTo(x + out * 2.8, ry * 0.42 - 0.4);
      g.lineTo(x + out * 4, ry * 0.42 - 1);
      g.moveTo(x + out * 2.9, ry * 0.42 + 0.6);
      g.lineTo(x + out * 4.1, ry * 0.42 + 1);
    }
  });
  brows(g, face);
  beard(g, face);
  // The nose: big and round, red at the end.
  inked(g, SKIN.mid, () => g.ellipse(rx * 0.24, ry * 0.6, 2.6, 2.2, 0, 0, TAU), 1);
  ell(g, SKIN.blush, rx * 0.28, ry * 0.64, 1.6, 1.3);
  ell(g, 'rgba(255,240,222,.5)', rx * 0.2, ry * 0.52, 0.9, 0.55, -0.4);
  moustache(g, face);
}

// ---------- The body ----------
// The robe's front: a barrel of patched wool, the far side crossed over the near, roped at the waist.
function barrel(g) {
  const T = O.torso;
  g.moveTo(-8.8, 2.4);
  g.quadraticCurveTo(-12, -T * 0.5, -9.2, -T - 1);
  g.quadraticCurveTo(0, -T - 4, 9.2, -T - 1);
  g.quadraticCurveTo(12, -T * 0.5, 8.8, 2.4);
  g.quadraticCurveTo(0, 4.2, -8.8, 2.4);
  g.closePath();
}
// A patch sewn on: a slightly crooked square, darker edge, cross stitches round it.
function patch(g, x, y, w, h, a, col) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, col, () => g.roundRect(-w / 2, -h / 2, w, h, 0.5), 0.7);
  strokeP(g, WOOL.stitch, 0.4, () => {
    for (let i = 0; i < 4; i++) {
      const u = -w / 2 + 0.6 + (i * (w - 1.2)) / 3;
      g.moveTo(u - 0.4, -h / 2 + 0.2);
      g.lineTo(u + 0.4, -h / 2 + 0.9);
      g.moveTo(u - 0.4, h / 2 - 0.2);
      g.lineTo(u + 0.4, h / 2 - 0.9);
    }
  });
  g.restore();
}
// The rope belt: a twisted cord round the waist, its knot at the near hip, two ends hanging and fraying.
function ropeBelt(g) {
  const y = -3.2;
  corded(g, ROPE.mid, 2.2, () => {
    g.moveTo(-10.6, y + 0.6);
    g.quadraticCurveTo(0, y + 1.4, 10.6, y + 0.2);
  });
  strokeP(g, ROPE.dark, 0.5, () => {
    for (let x = -9.6; x < 10; x += 1.5) {
      const yy = y + 0.9 - Math.abs(x) * 0.04;
      g.moveTo(x - 0.5, yy - 0.9);
      g.lineTo(x + 0.5, yy + 0.9);
    }
  });
  strokeP(g, ROPE.lit, 0.4, () => {
    g.moveTo(-9, y);
    g.quadraticCurveTo(0, y + 0.8, 9, y - 0.3);
  });
  inked(g, ROPE.mid, () => g.ellipse(5.4, y + 1, 1.9, 1.6, 0.3, 0, TAU), 0.9);
  for (const [dx, len] of [[-0.6, 7.4], [1, 5.8]]) {
    corded(g, ROPE.mid, 1.4, () => {
      g.moveTo(5.4 + dx, y + 2);
      g.quadraticCurveTo(5.8 + dx * 1.6, y + 2 + len * 0.5, 5.2 + dx * 2, y + 2 + len);
    });
    strokeP(g, ROPE.lit, 0.4, () => {
      const ex = 5.2 + dx * 2;
      const ey = y + 2 + len;
      for (const k of [-0.7, 0, 0.7]) {
        g.moveTo(ex, ey);
        g.lineTo(ex + k, ey + 1.6);
      }
    });
  }
}
// The moss mantle at his shoulders: a deep collar of moss, the hood thrown back into a heap behind his neck, a fern curling off the back,
// his red mushroom and two white ones in it, lichen hanging off its front.
function mantleCollar(g) {
  const T = O.torso;
  const shape = () => {
    g.moveTo(-13.6, -T + 5);
    g.quadraticCurveTo(-15.6, -T - 4, -10, -T - 7.6);
    g.quadraticCurveTo(-4, -T - 9.6, 2, -T - 5.4);
    g.quadraticCurveTo(8.6, -T - 5.2, 11.2, -T - 1.6);
    g.quadraticCurveTo(12.6, -T + 2.2, 9.8, -T + 4.6);
    g.quadraticCurveTo(7.6, -T + 2.4, 5.4, -T + 3.6);
    g.quadraticCurveTo(0, -T + 1.4, -6, -T + 3.8);
    g.quadraticCurveTo(-10, -T + 6.4, -13.6, -T + 5);
    g.closePath();
  };
  const f = g.createLinearGradient(0, -T - 9, 0, -T + 6);
  f.addColorStop(0, GREEN.lit);
  f.addColorStop(0.5, GREEN.mid);
  f.addColorStop(1, GREEN.dark);
  inked(g, f, shape, 1.5);
  clipTo(g, shape, () => {
    // The hood's fold, the heap's shade, and cushions all over it.
    fillP(g, 'rgba(20,28,10,.35)', () => g.ellipse(-12, -T - 1, 4, 6, 0.3, 0, TAU));
    strokeP(g, 'rgba(20,28,10,.5)', 0.8, () => {
      g.moveTo(-9.4, -T - 6.4);
      g.quadraticCurveTo(-6.6, -T - 2, -8.6, -T + 3.4);
      g.moveTo(-4.4, -T - 6.6);
      g.quadraticCurveTo(-2.6, -T - 3, -3.4, -T + 2);
    });
    for (const [x, y, w, h, s] of [[-11, -T - 4.4, 2.6, 1.8, 1], [-6.4, -T - 7, 2.4, 1.6, 2], [-1, -T - 4.6, 2.6, 1.6, 3], [5.6, -T - 3.8, 2.4, 1.5, 4], [9.4, -T - 0.4, 1.8, 1.2, 5], [-8.4, -T + 1.6, 2.2, 1.4, 6], [1.8, -T + 0.4, 2, 1.2, 7]]) cushion(g, x, y, w, h, s);
  });
  frond(g, [-12.4, -T - 4], -2.3, 11, -0.9);
  frond(g, [-10.6, -T - 6.4], -1.9, 8, -0.7, GREEN.fernD);
  shroom(g, -6.6, -T - 7.6, 1, true);
  shroom(g, -3.4, -T - 7, 0.6, false);
  shroom(g, 8.6, -T - 2.6, 0.55, false);
  usnea(g, [9.4, -T + 3.6], 5.2, 0.4, 1);
  usnea(g, [6.6, -T + 3.4], 3.6, -0.3, 0.8);
  usnea(g, [-12.4, -T + 4.6], 6, -0.6, 1);
}
function mossTorso(g, P, r, holster) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  barrel(g);
  const f = g.createLinearGradient(-8, -T, 8, 2);
  f.addColorStop(0, '#6c5841');
  f.addColorStop(1, WOOL.near);
  g.fillStyle = f;
  g.fill();
  clipTo(g, () => barrel(g), () => {
    ell(g, 'rgba(30,18,8,.36)', -10, -T * 0.45, 4.6, T * 0.9);
    ell(g, WOOL.light, 4.6, -T * 0.72, 3.2, 3.8, 0.3);
    if (WARM) ell(g, WARMC + '.24)', 0, 2, 10, 3);
    // The far side of the robe crossed over the near: its edge from the near shoulder down to the far hip, the under flap in shade.
    fillP(g, 'rgba(22,13,6,.3)', () => {
      g.moveTo(7.6, -T - 2);
      g.quadraticCurveTo(3.2, -T * 0.5, -2.4, 3);
      g.lineTo(12, 3);
      g.lineTo(12, -T - 2);
      g.closePath();
    });
    strokeP(g, WOOL.fold, 0.9, () => {
      g.moveTo(7.6, -T - 2);
      g.quadraticCurveTo(3.2, -T * 0.5, -2.4, 3);
    });
    strokeP(g, WOOL.light, 0.6, () => {
      g.moveTo(6.6, -T - 1.6);
      g.quadraticCurveTo(2.4, -T * 0.5, -3.2, 2.6);
    });
    // Sagging folds, a darn, two patches.
    strokeP(g, WOOL.fold, 0.7, () => {
      g.moveTo(-7, -T + 3);
      g.quadraticCurveTo(-8.4, -T * 0.45, -6.6, -4.6);
      g.moveTo(-2, -T + 2);
      g.quadraticCurveTo(-3.6, -T * 0.5, -3, -5.4);
    });
    patch(g, -5.4, -8.2, 4.4, 3.8, -0.12, WOOL.patch);
    patch(g, 6.4, -7.4, 3.2, 3.4, 0.16, WOOL.patchD);
    strokeP(g, WOOL.stitch, 0.35, () => {
      for (let i = 0; i < 4; i++) {
        g.moveTo(-1.6 + i * 0.7, -T + 4.2);
        g.lineTo(-1.2 + i * 0.7, -T + 6.2);
      }
    });
  });
  g.beginPath();
  barrel(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  ropeBelt(g);
  // The pistol rides in a holster on the rope when it isn't in his hand.
  if (holster) {
    g.save();
    g.translate(-2.4, -1.2);
    g.rotate(0.25);
    inked(g, '#e8dcbc', () => g.roundRect(-0.9, -3.4, 2.2, 3, 0.6), 0.8);
    inked(g, '#4a2e16', () => g.roundRect(-1.6, -1, 3.4, 6, 1), 1);
    g.restore();
  }
  mantleCollar(g);
  g.restore();
}
// The robe's skirt over his thighs, split at the front, its hem worn and darkened with earth.
function robeSkirt(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const skirt = () => {
    g.moveTo(-9.4, 1);
    g.lineTo(9.2, 1);
    g.quadraticCurveTo(10.6, 5, 10.4, 8.6);
    g.quadraticCurveTo(7, 9.6, 3.4, 8.8);
    g.lineTo(2.2, 4.2);
    g.lineTo(0.6, 9);
    g.quadraticCurveTo(-5, 9.8, -10.6, 8.6);
    g.quadraticCurveTo(-10.8, 4.6, -9.4, 1);
    g.closePath();
  };
  inked(g, WOOL.near, skirt, 1.4);
  clipTo(g, skirt, () => {
    fillP(g, 'rgba(30,18,8,.34)', () => g.rect(-12, 0, 5, 12));
    strokeP(g, WOOL.fold, 0.8, () => {
      g.moveTo(-5, 2);
      g.lineTo(-6.4, 9.4);
      g.moveTo(6.4, 2);
      g.lineTo(7.6, 9.2);
    });
    fillP(g, 'rgba(70,52,30,.45)', () => g.rect(-12, 7.2, 24, 4));
  });
  strokeP(g, 'rgba(150,128,92,.45)', 0.4, () => {
    for (let x = -10; x < 10.4; x += 1.2) {
      if (x > 0.4 && x < 3.4) continue;
      const y = x < 2 ? 9 + Math.abs(x + 4.6) * 0.06 : 8.9;
      g.moveTo(x, y);
      g.lineTo(x + 0.25, y + 1.2);
    }
  });
  g.restore();
}
// A shin bound in strips of cloth from the knee to the ankle.
function wraps(g, L, near) {
  along(g, L.j, L.e, (l) => {
    inked(g, near ? WRAPC.near : WRAPC.far, () => g.roundRect(l * 0.16, -3.6, l * 0.74, 7.2, 1), 0.9);
    strokeP(g, WRAPC.fold, 0.6, () => {
      for (let k = 0; k < 5; k++) {
        g.moveTo(l * (0.22 + k * 0.13), -3.6);
        g.lineTo(l * (0.17 + k * 0.13), 3.6);
      }
    });
    if (near) strokeP(g, 'rgba(255,240,210,.22)', 0.5, () => {
      g.moveTo(l * 0.2, -2.8);
      g.lineTo(l * 0.86, -2.8);
    });
  });
}
// A bare old foot crusted with rock: skin toes in front, plates and grit of stone grown over its top and heel.
function stoneFoot(g, a, ang, near) {
  const L = 11.4;
  const h = 6;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const sole = () => {
    g.moveTo(-L * 0.34, 2.6);
    g.lineTo(-L * 0.36, 2.6 - h * 0.7);
    g.quadraticCurveTo(-L * 0.2, 2.6 - h, L * 0.2, 2.6 - h * 0.8);
    g.quadraticCurveTo(L * 0.56, 2.6 - h * 0.62, L * 0.62, 2.6 - h * 0.42);
    for (let k = 0; k < 4; k++) {
      const x = L * (0.62 - k * 0.07);
      g.quadraticCurveTo(x + L * 0.1, 2.6 - h * (0.4 - k * 0.04), x + L * 0.02, 2.6);
    }
    g.closePath();
  };
  inked(g, near ? SKIN.mid : SKIN.dark, sole, 1.3);
  clipTo(g, sole, () => {
    // Rock grown over the instep and heel, the toes left bare.
    for (const [x, y, w, hh, k] of [[-L * 0.28, 2.6 - h * 0.62, L * 0.3, h * 0.6, 0], [L * 0.02, 2.6 - h * 0.86, L * 0.28, h * 0.5, 1], [L * 0.2, 2.6 - h * 0.5, L * 0.18, h * 0.3, 2]]) inked(g, near ? ROCK.plate[k] : ROCK.far, () => g.roundRect(x, y, w, hh, 1.2), 0.7);
    ell(g, 'rgba(255,240,210,.2)', -L * 0.04, 2.6 - h * 0.78, L * 0.18, 0.5);
    strokeP(g, ROCK.crack, 0.5, () => {
      g.moveTo(-L * 0.12, 2.6 - h * 0.6);
      g.lineTo(-L * 0.06, 2.6 - h * 0.3);
    });
    fillP(g, 'rgba(60,40,24,.35)', () => g.rect(-L, 1.6, L * 2, 2));
  });
  if (near) lichen(g, -L * 0.18, 2.6 - h * 0.46, 0.7, 2);
  if (WARM) {
    g.fillStyle = WARMC + '.5)';
    g.fillRect(-L * 0.28, 1.6, L * 0.9, 0.9);
  }
  g.restore();
}
// A carved stone bracer lashed onto the forearm with a leather thong.
function bracer(g, arm, from, near) {
  along(g, arm.j, arm.e, (l) => {
    stoneBand(g, l * 0.26, l * 0.84, ARM_W * 0.5 + 1.3, near);
    strokeP(g, '#3b2818', 0.7, () => {
      for (const u of [0.38, 0.6]) {
        g.moveTo(l * u - 0.6, -ARM_W * 0.5 - 1.3);
        g.lineTo(l * u + 0.6, ARM_W * 0.5 + 1.3);
      }
    });
    if (near) lichen(g, l * 0.72, -0.8, 0.7, 1);
  });
  void from;
}
// A wool sleeve to the elbow, its rolled cuff.
function sleeve(g, S, arm, near) {
  tube(g, S, arm.j, Math.hypot(arm.j[0] - S[0], arm.j[1] - S[1]) + 0.6, near ? WOOL.near : WOOL.far, 3.8);
  along(g, S, arm.j, (l) => {
    inked(g, near ? '#6d5940' : WOOL.far, () => g.roundRect(l - 1.2, -4.2, 2.6, 8.4, 1.2), 0.9);
    if (near) strokeP(g, WOOL.light, 0.6, () => {
      g.moveTo(1, -2.2);
      g.lineTo(l - 1.6, -2.2);
    });
  });
}
// The root staff across his back: a gnarled pale root, bent at its knots, a stone bound into its burl at the top with cord and moss.
function staff(g, P, r) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  const pts = [[7.6, 7.4], [3.6, -0.6], [0, -7.6], [-4, -14], [-7.6, -19.6], [-11.6, -24.2], [-15.4, -26.6]];
  const line = () => pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  strokeP(g, INK, 4.4, line);
  strokeP(g, WOOD.mid, 2.8, line);
  strokeP(g, WOOD.lit, 0.8, () => pts.forEach(([x, y], i) => (i ? g.lineTo(x + 0.5, y - 0.3) : g.moveTo(x + 0.5, y - 0.3))));
  for (const [x, y] of [pts[2], pts[4]]) inked(g, WOOD.mid, () => g.ellipse(x, y, 2.2, 1.6, -1, 0, TAU), 0.8);
  // Its top a worn round knob, a cord wound under it.
  const [bx, by] = pts[6];
  inked(g, WOOD.mid, () => g.ellipse(bx, by, 2.8, 2.4, -0.6, 0, TAU), 1.1);
  ell(g, 'rgba(255,230,190,.3)', bx + 0.4, by - 0.9, 1.3, 0.6, -0.5);
  corded(g, ROPE.mid, 1, () => {
    g.moveTo(pts[5][0] - 1.6, pts[5][1] - 1.4);
    g.lineTo(pts[5][0] + 1.4, pts[5][1] + 1.2);
  });
  g.restore();
}
// The long back of the mantle, down to his calves: moss on a heavy hide, cushions over it, old man's beard hanging off its ragged hem.
// In a fight it swings on wardrobe.js's springs (sniper.js tailAt); at rest it hangs.
function mantleBack(g, P, r, at) {
  const T = O.torso;
  const top = [hipPt(P, r, -12.4, -T + 3), hipPt(P, r, -10.6, -T - 4), hipPt(P, r, -5, -T - 6.6), hipPt(P, r, 1.6, -T - 5)];
  withSprings(at, () => hungMany(g, 'hermit', top, 260, (h, ks, a, st, u) => {
    const lens = [25, 27, 26.4, 23.4].map((v) => v * u);
    const amp = 0.06 + 0.2 * st.sp;
    const flare = 0.16 + 0.36 * st.sp;
    const lim = -(O.ankleH + 6) * u;
    const cols = toAnkle(clothCols(ks, lens, (j) => a + (1 - j * 0.3) * flare, 7, st.ph, amp), lim);
    drawCloth(h, cols, GREEN.mid, { u, lining: GREEN.deep, liningW: 2.2 * u, ridge: 'rgba(210,226,150,.22)', rim: 'rgba(214,226,170,.45)' });
    clipTo(h, () => clothPath(h, cols), () => {
      for (let j = 0; j < cols.length; j++)
        for (let i = 1; i < cols[j].length - 1; i += 2) {
          const [x, y] = cols[j][i];
          cushion(h, x + ((i + j) % 2) * 1.2 * u, y, 2.2 * u, 1.3 * u, i * 3 + j);
        }
    });
    // The ragged hem: lichen hanging off it, each strand its own length.
    for (let j = 0; j < cols.length - 1; j++) {
      const e = cols[j][cols[j].length - 1];
      const f = cols[j + 1][cols[j + 1].length - 1];
      const p = mid(e, f, 0.5);
      const L = toAnkle([chainPts(p, a + (1 - j * 0.3) * flare, 2, (0.9 + (j % 2) * 0.6) * u, st.ph + j, 0.2 + 0.2 * st.sp)], -O.ankleH * u)[0];
      inked(h, j % 2 ? GREEN.usnea : GREEN.usneaD, () => poly(h, ribbonPts(L, 1.8 * u, 0.9 * u)), 0.5 * u);
    }
  }, 46, 6));
}
const hipPt = (P, r, x, y) => add(r.hip, rot(x, y, P.lean));

let STAMP = false;
function mossBack(g, P, r, t, look) {
  if (!STAMP) mantleBack(g, P, r, null);
  const hs = P.hands || [];
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  sleeve(g, r.fS, r.farArm, false);
  bracer(g, r.farArm, r.fS, false);
  hand(g, r.farArm.e, FIST * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  staff(g, P, r);
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const near = i === 0;
    limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
    tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]) + 1, near ? WOOL.trou : WOOL.trouF, 4.6);
    wraps(g, L, near);
    stoneFoot(g, L.e, P.feet[i].ang || 0, near);
  }
  robeSkirt(g, P, r);
  mossTorso(g, P, r, look.holster);
}
// The near arm: the wool sleeve, the bracer, a cushion of moss on the shoulder.
function mossFront(g, r, shape, P) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  sleeve(g, r.nS, r.nearArm, true);
  bracer(g, r.nearArm, r.nS, true);
  // nearHand: a poster's own shape for the empty near hand (poster.js).
  hand(g, r.nearArm.e, FIST, P?.nearHand ?? shape, angOf(r.nearArm.j, r.nearArm.e), true);
  const a = angOf(r.nS, r.nearArm.j);
  const c = add(r.nS, [Math.cos(a) * 1.2, Math.sin(a) * 1.2 - 1.6]);
  cushion(g, c[0], c[1], 4.4, 2.6, 9);
  usnea(g, [c[0] + 2.6, c[1] + 0.6], 3.4, 0.3, 0.8);
}

// The beard hangs to BEARD_TIP below the head's middle: a taller head box than the shared one ([-24, -26, 48, 44]).
const MOSS_C = { id: 'mo', back: mossBack, front: mossFront, head: mossHead, state: mossState, headBox: [-24, -26, 48, 56], under: (g, P, r, o, dx) => {
  g.save();
  g.translate(dx, 0);
  mantleBack(g, P, r, tailAt());
  g.restore();
} };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampMoss(g, o, look, gun) {
  addMossStates();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, MOSS_C);
  } finally {
    STAMP = false;
  }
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
