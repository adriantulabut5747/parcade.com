// Dextar, rebuilt (Dec 12, Adrian: "assassin and a duelist", look B of the ideas: a high collar, a sword at the hip, no hood; keep Marked
// Blade). On the Sniper's body (sniper.js), a size up and lean. A round head with the shared ink eyes (drawFace), hard brows set low over the
// nose, a thin scar down the near brow; black hair swept straight back into points, one white streak through it. A fitted midnight coat
// with a tall standing collar lined in crimson, a dark red waistcoat in its opening, a bandolier of three throwing knives across the chest,
// a sash in his team's colour (his one team thing) knotted at the back. The coat's two long tails and the sash's ends hang on springs: they
// stream on a sprint, lift on a jump and slap back on a landing. A rapier at the hip, its swept gold guard forward, the scabbard back.
// Black gloves and white cuffs, dark trousers in tall black boots. While his mark is out (`skin`), three knives hang in the air behind his
// shoulder, turning to point at whoever he marked. Live in a fight (`under`): the tails, the sash's ends, the hanging knives. Portraits and
// films draw them still (`STAMP`). Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';
import { drawKnife, sprite, stamp } from './heroes.js';

export const BUFF = 1.08;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const line = (g, c, w, x0, y0, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
const curve = (g, c, w, x0, y0, cx, cy, x1, y1) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
};
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
const COAT = ['#4c5272', '#2a2e44', '#14161f'];
const COAT_FAR = '#1d2030';
const LINING = ['#d8283e', '#961428', '#560a18'];
const VEST = ['#7a1a2a', '#4a0e18'];
const SKIN = ['#f7dcc4', '#e2ae8c', '#a8735c'];
const HAIR = ['#41475e', '#1d2030', '#07080c'];
const STREAK = '#e9edf5';
const TROUSER = ['#3a3d50', '#262838'];
const BOOT = ['#2a2224', '#120e10'];
const STEEL = ['#ffffff', '#c9d0da', '#7d8794'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.4;
  LEG_W = O.limbW + 0.5;
  HAND = O.handR * 1.02;
};
// Films and portraits: the live parts drawn still, at rest.
let STAMP = false;

// A band of cloth round a limb, from u0 to u1 of the way from j to e.
function band(g, L, u0, u1, w, fill, shine) {
  const a = [lerp(L.j[0], L.e[0], u0), lerp(L.j[1], L.e[1], u0)];
  const b = [lerp(L.j[0], L.e[0], u1), lerp(L.j[1], L.e[1], u1)];
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.4;
  g.stroke();
  if (shine) {
    const n = angOf(a, b) - Math.PI / 2;
    const o = [Math.cos(n) * w * 0.26, Math.sin(n) * w * 0.26];
    line(g, shine, w * 0.2, a[0] + o[0], a[1] + o[1], b[0] + o[0], b[1] + o[1]);
  }
}

// ---------- Head ----------
// The hair, in the head's frame (facing right): over the crown from a low peak on the brow, swept back into three points behind.
function hairPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(0.94, -0.42));
  g.quadraticCurveTo(...P(0.74, -0.5), ...P(0.6, -0.3));
  g.quadraticCurveTo(...P(0.4, -0.5), ...P(0.12, -0.46));
  g.quadraticCurveTo(...P(-0.32, -0.4), ...P(-0.42, 0.06));
  g.quadraticCurveTo(...P(-0.5, 0.36), ...P(-0.7, 0.56));
  g.lineTo(...P(-1.18, 0.4));
  g.lineTo(...P(-0.98, 0.16));
  g.lineTo(...P(-1.42, -0.06));
  g.lineTo(...P(-1.04, -0.3));
  g.lineTo(...P(-1.5, -0.6));
  g.quadraticCurveTo(...P(-0.9, -0.92), ...P(-0.6, -1.02));
  g.bezierCurveTo(...P(-0.1, -1.2), ...P(0.7, -1.16), ...P(0.94, -0.42));
  g.closePath();
}
function dexHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.3, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // The jaw's shade under the cheek, a cool shadow from the collar, the lava's warmth.
  ell(g, 'rgba(90,50,60,.22)', -rx * 0.1, ry * 0.95, rx * 0.9, ry * 0.3);
  ell(g, 'rgba(200,90,90,.18)', rx * 0.7, ry * 0.58, rx * 0.2, ry * 0.12);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look);
  // Hard brows, set low toward the nose: the far one's inner end is its right, the near one's its left.
  const lx = look * rx * 0.1;
  const knit = ['angry', 'focus', 'grit', 'effort'].includes(face) ? 0.7 : 0;
  const y = ry * 0.1;
  for (const [x0, y0, x1, y1] of [[-rx * 0.06 + lx - 2.6, y - 1, -rx * 0.06 + lx + 2.2, y + 0.7 + knit], [rx * 0.46 + lx - 2, y + 0.7 + knit, rx * 0.46 + lx + 2.4, y - 1.1]]) {
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  // The scar down through the near brow onto the cheek.
  line(g, 'rgba(150,48,58,.75)', 0.7, rx * 0.66 + lx, -ry * 0.04, rx * 0.76 + lx, ry * 0.7);
  line(g, 'rgba(255,230,220,.5)', 0.4, rx * 0.69 + lx, ry * 0.02, rx * 0.78 + lx, ry * 0.6);
  // The hair: lit along the crown, its swept strands, the white streak.
  inked(g, grad(g, rx * 0.4, -ry * 1.1, -rx * 1.2, ry * 0.3, ...HAIR), () => hairPath(g, rx, ry), 1.5);
  g.save();
  g.beginPath();
  hairPath(g, rx, ry);
  g.clip();
  g.strokeStyle = 'rgba(150,160,200,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [a, b, c, d, e, f] of [[0.5, -0.55, -0.2, -0.82, -1.3, -0.5], [0.2, -0.5, -0.4, -0.6, -1.25, -0.12], [-0.2, -0.3, -0.6, -0.25, -1.1, 0.3]]) {
    g.moveTo(a * rx, b * ry);
    g.quadraticCurveTo(c * rx, d * ry, e * rx, f * ry);
  }
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(rx * 0.72, -ry * 0.62);
  g.quadraticCurveTo(-rx * 0.2, -ry * 1.12, -rx * 1.4, -ry * 0.62);
  g.stroke();
  g.strokeStyle = STREAK;
  g.lineWidth = 1.7;
  g.stroke();
  curve(g, 'rgba(255,255,255,.35)', 1, rx * 0.2, -ry * 1.0, -rx * 0.2, -ry * 1.08, -rx * 0.6, -ry * 0.98);
  g.restore();
  collar(g, rx, ry);
}
// The coat's standing collar, in the head's frame: stiff, up behind the nape, round under the jaw to a wing at the chin, crimson inside.
function collarPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-1.24, -0.1));
  g.quadraticCurveTo(...P(-1.26, 0.74), ...P(-0.78, 1.16));
  g.quadraticCurveTo(...P(-0.2, 1.3), ...P(0.28, 1.2));
  g.lineTo(...P(0.12, 1.04));
  g.quadraticCurveTo(...P(-0.4, 1.02), ...P(-0.7, 0.78));
  g.quadraticCurveTo(...P(-0.92, 0.5), ...P(-0.94, 0.12));
  g.closePath();
}
function collar(g, rx, ry) {
  inked(g, grad(g, -rx, 0, rx * 0.4, ry * 1.2, COAT[0], COAT[1], COAT[2]), () => collarPath(g, rx, ry), 1.4);
  // The crimson lining just showing at its inner edge behind the jaw, and the light down its back edge.
  curve(g, LINING[1], 1.2, -rx * 0.92, ry * 0.18, -rx * 0.88, ry * 0.6, -rx * 0.62, ry * 0.86);
  curve(g, 'rgba(255,255,255,.22)', 0.8, -rx * 1.14, ry * 0.04, -rx * 1.16, ry * 0.68, -rx * 0.76, ry * 1.06);
}

// ---------- The rapier ----------
// At the hip in the torso's frame: the swept gold guard forward and up, the black scabbard back and down past his heels.
function rapier(g) {
  g.save();
  g.translate(-1, -1.6);
  g.rotate(-0.42);
  // The scabbard with its steel chape.
  inked(g, grad(g, 0, -1.6, 0, 1.6, '#3a3040', '#120e14'), () => g.roundRect(-23, -1.5, 23, 3, 1.2), 1.1);
  inked(g, grad(g, 0, -1.8, 0, 1.8, ...STEEL), () => {
    g.moveTo(-22, -1.7);
    g.lineTo(-27, 0);
    g.lineTo(-22, 1.7);
    g.closePath();
  }, 0.9);
  line(g, 'rgba(255,255,255,.2)', 0.5, -20, -0.6, -3, -0.6);
  inked(g, GOLD, () => g.roundRect(-3, -1.9, 2.4, 3.8, 0.6), 0.8);
  // The grip in black wire, the pommel, the swept guard and its cup.
  inked(g, '#1a1418', () => g.roundRect(1.6, -1.1, 6.2, 2.2, 0.8), 0.9);
  g.strokeStyle = 'rgba(200,200,220,.5)';
  g.lineWidth = 0.4;
  g.beginPath();
  for (let x = 2.4; x < 7.6; x += 1.1) {
    g.moveTo(x, -1);
    g.lineTo(x + 0.6, 1);
  }
  g.stroke();
  inked(g, GOLD, () => g.arc(8.8, 0, 1.6, 0, TAU), 0.9);
  ell(g, '#ff4a5e', 8.8, 0, 0.7, 0.7);
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(0.4, -3.4);
  g.quadraticCurveTo(5, -5.4, 8, -1.6);
  g.moveTo(0.4, 3.2);
  g.quadraticCurveTo(4.4, 4.6, 6.6, 1.6);
  g.stroke();
  g.strokeStyle = GOLD;
  g.lineWidth = 1.1;
  g.stroke();
  inked(g, grad(g, 0, -3, 0, 3, '#fff1b8', GOLD, '#b9771a'), () => g.ellipse(0.6, 0, 1.6, 3.6, 0, 0, TAU), 1);
  g.restore();
}

// ---------- Body ----------
// In the torso's frame (hip at 0, up the torso -y, facing +x). The coat: fitted, narrow at the waist, the shoulders squared.
function coatPath(g, T) {
  g.moveTo(-O.bot - 0.8, 2.6);
  g.quadraticCurveTo(-O.bot + 0.4, -T * 0.45, -O.top - 2.2, -T + 0.6);
  g.quadraticCurveTo(0, -T - 2.2, O.top + 2.4, -T + 0.4);
  g.quadraticCurveTo(O.bot + 2.6, -T * 0.6, O.bot + 0.8, -T * 0.32);
  g.quadraticCurveTo(O.bot + 1.6, -1, O.bot + 2.2, 2.8);
  g.quadraticCurveTo(0, 3.8, -O.bot - 0.8, 2.6);
  g.closePath();
}
function dexTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  inked(g, grad(g, O.bot + 2, -T, -O.bot, 2, COAT[0], COAT[1], COAT[2]), () => coatPath(g, T), 1.7);
  g.save();
  g.beginPath();
  coatPath(g, T);
  g.clip();
  ell(g, 'rgba(0,0,0,.3)', -O.bot + 0.4, -T * 0.4, 3, T * 0.8);
  if (WARM) ell(g, WARMC + '.24)', 2, 2, 8, 2.4);
  // The opening down the front: the waistcoat in it, the lapel's crimson edge, two rows of silver buttons.
  inked(g, grad(g, 0, -T, 0, 0, VEST[0], VEST[1]), () => {
    g.moveTo(O.top - 1.4, -T + 0.6);
    g.quadraticCurveTo(O.bot - 0.4, -T * 0.5, O.bot - 1, -3);
    g.lineTo(O.bot + 3, -3);
    g.lineTo(O.bot + 3, -T);
    g.closePath();
  }, 0.9);
  curve(g, INK, 2.2, O.top - 1.6, -T + 0.4, O.bot - 0.6, -T * 0.52, O.bot - 1.4, -3.2);
  curve(g, LINING[0], 1.1, O.top - 1.6, -T + 0.4, O.bot - 0.6, -T * 0.52, O.bot - 1.4, -3.2);
  for (const y of [-T + 4.6, -T + 7.6, -T + 10.4]) {
    ell(g, INK, O.bot + 0.9, y, 0.8, 0.8);
    ell(g, '#dfe4ee', O.bot + 0.8, y - 0.1, 0.55, 0.55);
  }
  ell(g, 'rgba(255,255,255,.12)', 2.6, -T * 0.66, 2.2, 3.4, 0.3);
  g.restore();
  // The bandolier from the near shoulder to the back of the hip, three knives in it, hilts up.
  g.lineCap = 'butt';
  for (const [c, w] of [[INK, 3.2], ['#5c3417', 2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(O.top + 1.6, -T + 0.6);
    g.lineTo(-O.bot + 0.4, -2);
    g.stroke();
  }
  for (const u of [0.22, 0.46, 0.7]) {
    const x = lerp(O.top + 1.6, -O.bot + 0.4, u);
    const y = lerp(-T + 0.6, -2, u);
    g.save();
    g.translate(x, y);
    g.rotate(-1.95);
    inked(g, grad(g, 0, -1, 0, 1, ...STEEL), () => {
      g.moveTo(-1.2, -1.1);
      g.lineTo(2.6, -0.9);
      g.lineTo(4.6, 0);
      g.lineTo(2.6, 0.9);
      g.lineTo(-1.2, 1.1);
      g.closePath();
    }, 0.7);
    inked(g, '#5a1020', () => g.roundRect(-4.4, -0.8, 3.4, 1.6, 0.5), 0.6);
    ell(g, '#ff4a5e', -4.6, 0, 0.6, 0.6);
    g.restore();
  }
  // The sash round the waist in his colour, knotted at the back.
  inked(g, grad(g, 0, -4.6, 0, -0.4, SCARF, SCARF_DARK), () => {
    g.moveTo(-O.bot - 0.6, -3.8);
    g.quadraticCurveTo(0, -4.5, O.bot + 1.8, -4.1);
    g.lineTo(O.bot + 2, -1);
    g.quadraticCurveTo(0, -0.5, -O.bot - 0.8, -0.8);
    g.closePath();
  }, 1.3);
  curve(g, 'rgba(0,0,0,.28)', 0.7, -O.bot, -2.6, 0, -3.4, O.bot + 1.6, -2.8);
  curve(g, 'rgba(255,255,255,.3)', 0.6, -O.bot + 1, -3.3, 0, -3.9, O.bot + 1.2, -3.5);
  inked(g, SCARF_DARK, () => g.ellipse(-O.bot - 0.6, -2.6, 1.9, 2.4, 0, 0, TAU), 1);
  // The rapier worn over the coat at the hip, so its guard shows.
  rapier(g);
  // The pistol rides at the hip when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(1, 0.8);
    g.rotate(0.25);
    inked(g, '#1a1612', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
// The coat's two tails, hung from the back of the hips (0, 0) and falling along +y; wave flutters their ends.
const TAIL_LEN = 17;
const TAIL_AT = (r) => add(r.hip, r.R(-O.bot + 1.2, 0.6));
function tails(g, wave, t) {
  for (const [k, dx, len, fill] of [[1, -1.4, TAIL_LEN, COAT_FAR], [0, 0, TAIL_LEN - 1.6, COAT[1]]]) {
    const fl = Math.sin(t * 0.02 + k * 1.7) * wave;
    const path = () => {
      g.moveTo(dx - 1.2, -1.4);
      g.quadraticCurveTo(dx - 4 - wave * 0.5, len * 0.5, dx - 3.4 - wave + fl, len);
      g.lineTo(dx + 1 - wave * 0.6 + fl * 0.6, len - 2.6);
      g.quadraticCurveTo(dx + 4.2, len * 0.45, dx + 6, -1);
      g.closePath();
    };
    // Flat fills: the tails are drawn live every frame, and gradients are never made per frame.
    inked(g, fill, path, 1.5);
    ell(g, 'rgba(0,0,0,.22)', dx - 1, len * 0.75, 3.2, len * 0.3);
    // The crimson lining showing along the back edge.
    g.save();
    g.beginPath();
    path();
    g.clip();
    curve(g, LINING[1], 2.2, dx - 1.6, 0, dx - 4.4 - wave * 0.5, len * 0.5, dx - 3.6 - wave + fl, len + 0.4);
    curve(g, 'rgba(255,255,255,.1)', 0.8, dx + 2, 1, dx + 1.4, len * 0.5, dx - 0.4 - wave * 0.6 + fl * 0.6, len - 3);
    g.restore();
  }
}
// The sash's two ends from the knot, along dirs (one per link, two links each).
const KNOT_AT = (r) => add(r.hip, r.R(-O.bot - 0.6, -2.6));
function sashEnds(g, root, dirsA, dirsB) {
  for (const [dirs, lens, w] of [[dirsB, [5, 5], 2.6], [dirsA, [6, 6], 3]]) {
    const pts = chain(root, dirs, lens);
    const L = [];
    const R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.min(i + 1, pts.length - 1)];
      const b = pts[Math.max(i - 1, 0)];
      const ang = angOf(b, a) + Math.PI / 2;
      const ww = (w * (1 - i * 0.12)) / 2;
      L.push([p[0] + Math.cos(ang) * ww, p[1] + Math.sin(ang) * ww]);
      R.push([p[0] - Math.cos(ang) * ww, p[1] - Math.sin(ang) * ww]);
    });
    inked(g, SCARF, () => {
      g.moveTo(...L[0]);
      g.quadraticCurveTo(...L[1], ...L[2]);
      // A forked end, cut like a pennant.
      g.lineTo(pts[2][0] - dirs[1][0] * 1.6, pts[2][1] - dirs[1][1] * 1.6);
      g.lineTo(...R[2]);
      g.quadraticCurveTo(...R[1], ...R[0]);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(0,0,0,.25)', 0.6, pts[0][0], pts[0][1], pts[2][0], pts[2][1]);
  }
}
function dexLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? TROUSER[0] : TROUSER[1], 1.6);
  band(g, L, 0, 0.4, LEG_W + 0.8, near ? TROUSER[0] : TROUSER[1]);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // The tall boot to just under the knee, its folded cuff and a strap.
  band(g, L, 0.36, 0.94, LEG_W + 1.2, near ? BOOT[0] : BOOT[1], near ? 'rgba(255,255,255,.18)' : null);
  band(g, L, 0.32, 0.42, LEG_W + 2, near ? '#3e3034' : BOOT[1]);
  band(g, L, 0.7, 0.75, LEG_W + 1.4, near ? '#5c4a2a' : BOOT[1]);
}
// An arm: the coat's sleeve to the wrist, a white cuff, the black glove (the body's own hand).
function dexArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, Math.hypot(A.j[0] - S[0], A.j[1] - S[1]), near ? COAT[1] : COAT_FAR, 2);
  band(g, A, 0, 0.72, ARM_W + 1.2, near ? COAT[1] : COAT_FAR, near ? 'rgba(160,170,220,.25)' : null);
  band(g, A, 0.68, 0.8, ARM_W + 1.6, near ? '#f4f1ea' : '#bdb8ae');
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}
function dexBack(g, P, r, t, look) {
  if (!STAMP) {
    const p = TAIL_AT(r);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(P.lean + 0.1);
    tails(g, 0, 0);
    g.restore();
    const k = KNOT_AT(r);
    sashEnds(g, k, [bend([0, 1], [-1, 0], 0.3), bend([0, 1], [-1, 0], 0.15)], [bend([0, 1], [-1, 0], 0.15), [0, 1]]);
    if (look.skin) floating(g, r, t * 1000, 0, 0);
  }
  const hs = P.hands || [];
  dexArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  dexLeg(g, P, r, 1);
  dexLeg(g, P, r, 0);
  dexTorso(g, P, r, look);
}
function dexFront(g, r, shape) {
  dexArm(g, r.nS, r.nearArm, true, shape);
}

// ---------- Marked: the knives in the air ----------
// Baked once (no gradients per frame).
const knifePic = () => sprite('dex-hover', [-20, -9, 52, 18], (h) => drawKnife(h, 1, true));
// Three knives fanned behind the far shoulder, bobbing, each turned to point ahead and a little down, a faint crimson ring round each.
function floating(g, r, t, dx, aim) {
  const c = knifePic();
  const base = add(r.sh, r.R(-17, -2));
  for (let i = 0; i < 3; i++) {
    const ph = t * 0.004 + i * 2.1;
    const x = base[0] + dx - [0, 5, 1][i] + Math.sin(ph) * 0.8;
    const y = base[1] + [-13, -3, 7][i] + Math.cos(ph * 1.3) * 1.2;
    g.save();
    g.translate(x, y);
    g.strokeStyle = 'rgba(255,60,90,' + (0.35 + 0.2 * Math.sin(ph * 2)).toFixed(2) + ')';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(2.4, 0, 6.4, 2.6, aim + 0.12 * (i - 1), 0, TAU);
    g.stroke();
    g.rotate(aim + 0.12 * (i - 1) + Math.sin(ph) * 0.05);
    g.scale(0.34, 0.34);
    stamp(g, c, 0, 0);
    g.restore();
  }
}

// ---------- On springs ----------
// The sash's two ends (two links each), then the tails' swing.
const sway = swayer(
  [[6, 1.2, 2.6, 1.4, 0], [6, 1.3, 2.3, 1.5, 55], [5, 1.4, 2.6, 1.4, 0], [5, 1.5, 2.3, 1.5, 60]],
  [[160, 9, (vx, vy, ax, ay, f) => 0.1 + 0.0024 * vx * f + 0.00014 * ax * f + 0.0005 * ay, -0.35, 1.15]],
);
function dexUnder(g, P, r, o, dx) {
  const S = sway(o);
  const t = o.t ?? 0;
  const wave = clamp(Math.abs(S.vx) / 200, 0, 1) * 1.8 + (o.ground === false ? 0.8 : 0);
  const p = TAIL_AT(r);
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean + S.s[0]);
  tails(g, wave, t);
  g.restore();
  g.save();
  g.translate(dx, 0);
  const d = S.th.map((th, i) => bend(downIn(g, th), [-1, 0], [0.3, 0.15, 0.25, 0.1][i]));
  sashEnds(g, KNOT_AT(r), [d[0], d[1]], [d[2], d[3]]);
  // A mark out: the knives behind his shoulder, a beat behind him when he moves.
  if (o.skin) floating(g, r, t, -clamp(S.vx * 0.02, -4, 4), clamp(S.vy * 0.0015, -0.3, 0.3) + 0.08);
  g.restore();
}

const DEX_C = { id: 'dx', back: dexBack, front: dexFront, head: dexHead, under: dexUnder };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampDextar(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, DEX_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function dextarBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, DEX_C);
  g.restore();
}
