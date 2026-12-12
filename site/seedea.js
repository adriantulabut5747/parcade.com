// Seedea, rebuilt (Dec 12, Adrian: "reconstruct both of them and their abilities too, specially seedea, it's so cartoonish"; the Dextar and
// Shifter lesson the same day: she has to look like she belongs, so the shared body, head, face, legs, shoes, outline and palette). A tide
// keeper from the coast, not a cartoon spirit: a sun-browned round head with the shared ink eyes (drawFace), no brows (Adrian, Dec 12), long dark
// sea-green hair with a wet sheen, parted and tucked behind the ear with a scallop clip; a sea-teal tunic belted at the waist with a sash in
// her team's colour (her one team thing), a foam-white trim at its scalloped hem, a pearl strand at the throat; cloth wraps on her forearms;
// dark navy leggings; leather sandal wraps up the shin over the shared shoes. The Tide Shell, a conch, hangs at her hip on a cord.
// On springs (springs.js `swayer`): the long hair (four links, three wet clumps), the tunic's back hem, the conch. Water drips off the hair's
// ends while she runs or lands. While her Rising Tide stands (`skin`), her hair lifts and floats as if under water, drops rise round her and
// her hands hold the light off the water. Live in a fight (`under`, `over`); portraits and films draw them still (`STAMP`).
// Gear (Dec 12, Adrian: "add more to their character, like backpacks"): a rope net bag on her back with a starfish and a scallop at its
// mouth, its rope strap across her chest; a driftwood harpoon slung behind it, its bronze head up past her shoulder; a sea-glass jar of
// plankton on her sash, glowing brighter while the tide stands. A sailor collar and a shell at the throat were tried and cut: her head hides them.
// Every shape, colour and number here is mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';

export const BUFF = 1.04;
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
const SKIN = ['#f6d6b8', '#dda783', '#a06c50'];
const HAIR = ['#3f7a86', '#1f4a58', '#0c2530'];
const HAIR_LOCK = ['#2a5e6c', '#1f4a58', '#163a46'];
const SHEEN = 'rgba(170,230,235,.75)';
const TUNIC = ['#5fb3ba', '#2f7d88', '#164552'];
const TUNIC_FAR = '#1c5260';
const TRIM = '#e8f6f2';
const LEGGING = ['#26385a', '#172338'];
const WRAP = ['#b88a5c', '#7a5638'];
const PEARL = '#fffaf0';
const CONCH = ['#f6e4d2', '#e0b69a', '#a8705a'];
const ROPE = ['#e6d2a8', '#b89868', '#7a603c'];
const BRONZE = ['#f2c27a', '#c0803a', '#7a4a1c'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW;
  LEG_W = O.limbW + 0.2;
  HAND = O.handR * 0.96;
};
let STAMP = false;

// A band of cloth round a limb, from u0 to u1 of the way from j to e.
function band(g, L, u0, u1, w, fill) {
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
}

// ---------- Head ----------
// The hair over the crown in the head's frame (facing right): a soft parting on the near side, the fringe swept back toward the ear, the
// fall gathered behind the head (the long part hangs live off the back, `mane`).
function crownPath(g, rx, ry) {
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-0.82, 0.62));
  g.quadraticCurveTo(...P(-1.18, -0.1), ...P(-0.86, -0.78));
  g.bezierCurveTo(...P(-0.5, -1.24), ...P(0.5, -1.22), ...P(0.9, -0.62));
  g.quadraticCurveTo(...P(1.08, -0.28), ...P(1.0, 0.02));
  // The fringe's edge, swept back from the brow toward the ear in two soft waves.
  g.quadraticCurveTo(...P(0.82, -0.34), ...P(0.52, -0.32));
  g.quadraticCurveTo(...P(0.3, -0.5), ...P(0.02, -0.4));
  g.quadraticCurveTo(...P(-0.22, -0.34), ...P(-0.34, -0.06));
  // Tucked behind the ear and down the nape.
  g.quadraticCurveTo(...P(-0.44, 0.3), ...P(-0.82, 0.62));
  g.closePath();
}
function seedeaHead(g, face, blink, look, skin) {
  const rx = O.headRx;
  const ry = O.headRy;
  // Portraits and films: the long hair hangs still behind the head.
  if (!STAMP) mane(g, [[-0.4, 0.92], [-0.28, 0.96], [-0.18, 0.98], [-0.1, 1]], 0, 0);
  g.beginPath();
  headPath(g, rx, ry);
  const sk = g.createRadialGradient(rx * 0.3, -ry * 0.1, 0, rx * 0.1, 0, rx * 1.35);
  SKIN.forEach((c, i) => sk.addColorStop(i / 2, c));
  g.fillStyle = sk;
  g.fill();
  g.save();
  g.clip();
  // A little colour on the cheek, the jaw's shade, the lava's warmth.
  ell(g, 'rgba(226,120,110,.22)', rx * 0.68, ry * 0.64, rx * 0.2, ry * 0.12);
  ell(g, 'rgba(70,40,40,.16)', -rx * 0.1, ry * 0.98, rx * 0.9, ry * 0.28);
  if (WARM) ell(g, WARMC + '.28)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  drawFace(g, face, blink, look, false);
  // The hair over the crown, its wet sheen and a few strands.
  inked(g, grad(g, rx * 0.4, -ry * 1.2, -rx * 0.8, ry * 0.6, ...HAIR), () => crownPath(g, rx, ry), 1.5);
  g.save();
  g.beginPath();
  crownPath(g, rx, ry);
  g.clip();
  g.strokeStyle = 'rgba(120,190,200,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [a, b, c, d, e, f] of [[0.7, -0.6, 0.2, -1.0, -0.6, -0.7], [0.5, -0.36, -0.1, -0.7, -0.8, -0.2], [0.1, -0.4, -0.4, -0.3, -0.7, 0.4]]) {
    g.moveTo(a * rx, b * ry);
    g.quadraticCurveTo(c * rx, d * ry, e * rx, f * ry);
  }
  g.stroke();
  curve(g, SHEEN, 1.3, rx * 0.5, -ry * 0.92, -rx * 0.1, -ry * 1.08, -rx * 0.62, -ry * 0.86);
  g.restore();
  // The scallop clip over the ear, holding the hair back.
  g.save();
  g.translate(-rx * 0.4, -ry * 0.12);
  g.rotate(-0.5);
  inked(g, grad(g, 0, -3, 0, 2, '#fff4ea', '#f0c8b0', '#c58a74'), () => {
    g.moveTo(-3, 1.4);
    g.quadraticCurveTo(-3.6, -2.6, 0, -3.2);
    g.quadraticCurveTo(3.6, -2.6, 3, 1.4);
    g.quadraticCurveTo(0, 2.2, -3, 1.4);
    g.closePath();
  }, 0.9);
  g.strokeStyle = 'rgba(160,90,70,.6)';
  g.lineWidth = 0.45;
  g.beginPath();
  for (const x of [-1.8, -0.6, 0.6, 1.8]) {
    g.moveTo(0, 1.6);
    g.lineTo(x * 1.1, -2.4);
  }
  g.stroke();
  g.restore();
}

// The long hair behind her: three wet clumps along the four links from the back of the head (head frame), each its own shade and a sheen
// down it. lift (0-1): floating, the clumps part and ripple as if under water.
const CLUMPS = [[-2.6, 5.4, HAIR_LOCK[2], -1], [0, 6.6, HAIR_LOCK[1], 0], [2.6, 5, HAIR_LOCK[0], 1]];
const ROOT = () => [-O.headRx * 0.6, -O.headRy * 0.35];
const LENS = [8, 9, 9, 8];
function mane(g, dirs, lift, t) {
  const p = chain(ROOT(), dirs, LENS);
  for (const [off, w0, fill, k] of CLUMPS) {
    const L = [];
    const R = [];
    const C = [];
    p.forEach((q, i) => {
      const d = dirs[Math.min(i, dirs.length - 1)];
      const n = [-d[1], d[0]];
      const o = off * (1 + i * (0.16 + lift * 0.4)) + Math.sin(t * (2 + lift * 2.5) + i * 1.3 + k) * (0.4 + lift * 1.2);
      const w = (w0 * (1 - i / 5)) / 2 + 0.4;
      const c = [q[0] + n[0] * o, q[1] + n[1] * o];
      C.push(c);
      L.push([c[0] + n[0] * w, c[1] + n[1] * w]);
      R.push([c[0] - n[0] * w, c[1] - n[1] * w]);
    });
    const e = C[C.length - 1];
    const d = dirs[dirs.length - 1];
    inked(g, fill, () => {
      g.moveTo(L[0][0], L[0][1]);
      for (let i = 1; i < L.length; i++) g.quadraticCurveTo(L[i - 1][0], L[i - 1][1], (L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2);
      // A wet, pointed end.
      g.quadraticCurveTo(L[L.length - 1][0], L[L.length - 1][1], e[0] + d[0] * 3.4, e[1] + d[1] * 3.4);
      g.quadraticCurveTo(R[R.length - 1][0], R[R.length - 1][1], (R[R.length - 2][0] + R[R.length - 1][0]) / 2, (R[R.length - 2][1] + R[R.length - 1][1]) / 2);
      for (let i = R.length - 2; i > 0; i--) g.quadraticCurveTo(R[i][0], R[i][1], (R[i - 1][0] + R[i][0]) / 2, (R[i - 1][1] + R[i][1]) / 2);
      g.lineTo(R[0][0], R[0][1]);
      g.closePath();
    }, 1.3);
    // The sheen down the clump.
    g.strokeStyle = k === 1 ? SHEEN : 'rgba(150,215,220,.45)';
    g.lineWidth = 0.8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(lerp(C[0][0], L[0][0], 0.45), lerp(C[0][1], L[0][1], 0.45));
    for (let i = 1; i < 3; i++) g.lineTo(lerp(C[i][0], L[i][0], 0.45), lerp(C[i][1], L[i][1], 0.45));
    g.stroke();
  }
  return p[p.length - 1];
}

// ---------- Body ----------
// The tunic in the torso's frame (hip at 0, up the torso -y, facing +x): fitted to the waist, then a skirt to mid-thigh with a scalloped hem.
function tunicPath(g, T) {
  g.moveTo(-O.bot - 0.4, 0);
  g.quadraticCurveTo(-O.bot + 0.6, -T * 0.45, -O.top - 0.8, -T);
  g.quadraticCurveTo(0, -T - 1.8, O.top + 0.8, -T);
  g.quadraticCurveTo(O.bot + 1, -T * 0.45, O.bot + 0.4, 0);
  // The skirt, a little flared, its hem in three soft scallops.
  g.lineTo(O.bot + 2, 7.8);
  g.quadraticCurveTo(O.bot + 0.4, 9.6, 3.2, 8.6);
  g.quadraticCurveTo(1.4, 10, -1.2, 8.8);
  g.quadraticCurveTo(-3.4, 9.8, -O.bot - 0.6, 8.2);
  g.closePath();
}
// The harpoon slung across her back (torso frame): a driftwood shaft, a bronze barbed head up behind her shoulder.
function harpoon(g, T) {
  const a = [-O.bot + 1, 6];
  const b = [-O.bot - 9, -T - 6];
  line(g, INK, 3.2, a[0], a[1], b[0], b[1]);
  line(g, '#a88a64', 1.8, a[0], a[1], b[0], b[1]);
  line(g, 'rgba(255,255,255,.25)', 0.6, a[0] - 0.4, a[1] - 0.6, b[0] - 0.2, b[1] + 0.6);
  g.save();
  g.translate(b[0], b[1]);
  g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2);
  inked(g, grad(g, -2, 0, 2, 0, ...BRONZE), () => {
    g.moveTo(0, -6.4);
    g.lineTo(1.6, -1.6);
    g.lineTo(3, 0.6);
    g.lineTo(1, -0.2);
    g.lineTo(1, 1.4);
    g.lineTo(-1, 1.4);
    g.lineTo(-1, -0.2);
    g.lineTo(-3, 0.6);
    g.lineTo(-1.6, -1.6);
    g.closePath();
  }, 1);
  g.restore();
  // Its rope binding at the shaft's foot.
  for (const k of [0.08, 0.14]) {
    const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    ell(g, ROPE[2], p[0], p[1], 1.9, 1.1, -0.9);
  }
}
// The net bag on her back (torso frame): a rope net over the day's catch, a starfish and a shell showing at its mouth.
function netBag(g, T) {
  const x0 = -O.bot - 10.4;
  const y0 = -T + 3;
  const bag = () => {
    g.moveTo(x0 + 1, y0);
    g.quadraticCurveTo(x0 + 6, y0 - 1.4, x0 + 11, y0);
    g.quadraticCurveTo(x0 + 12.4, y0 + 8, x0 + 8.6, y0 + 12.4);
    g.quadraticCurveTo(x0 + 5, y0 + 14, x0 + 2, y0 + 12);
    g.quadraticCurveTo(x0 - 1.2, y0 + 7, x0 + 1, y0);
    g.closePath();
  };
  // The catch at the mouth: a starfish and a scallop.
  g.save();
  g.translate(x0 + 3.6, y0 - 2);
  g.rotate(-0.3);
  inked(g, '#e8784a', () => {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 5;
      const b = a + TAU / 10;
      g.lineTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4);
      g.lineTo(Math.cos(b) * 1.4, Math.sin(b) * 1.4);
    }
    g.closePath();
  }, 0.9);
  g.restore();
  inked(g, '#f2e2d4', () => g.ellipse(x0 + 8.2, y0 - 1.4, 2.6, 2, 0.2, 0, TAU), 0.9);
  // The bag: a sea-green lining under the net.
  inked(g, grad(g, x0, y0, x0 + 12, y0 + 12, '#4f8f86', '#2c5e5a', '#173a3a'), bag, 1.5);
  g.save();
  g.beginPath();
  bag();
  g.clip();
  g.strokeStyle = ROPE[0];
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = -2; i < 6; i++) {
    g.moveTo(x0 + i * 3, y0 - 1);
    g.lineTo(x0 + i * 3 + 14, y0 + 15);
    g.moveTo(x0 + i * 3 + 14, y0 - 1);
    g.lineTo(x0 + i * 3, y0 + 15);
  }
  g.stroke();
  g.restore();
  // The drawstring at the mouth.
  curve(g, INK, 2.2, x0 + 0.6, y0 + 0.6, x0 + 6, y0 - 0.6, x0 + 11.2, y0 + 0.6);
  curve(g, ROPE[1], 1.2, x0 + 0.6, y0 + 0.6, x0 + 6, y0 - 0.6, x0 + 11.2, y0 + 0.6);
}
// The jar of plankton on her sash at the back hip: sea-glass, a cork, the light inside brighter while the tide stands.
function jar(g, lit) {
  g.save();
  g.translate(-O.bot + 2.6, 1.2);
  if (lit) ell(g, 'rgba(120,240,230,.32)', 0, 2.4, 5.6, 5.6);
  inked(g, lit ? '#8ff2ea' : '#4fa8a8', () => g.roundRect(-2, 0, 4, 5.2, 1.4), 1);
  inked(g, '#9a7448', () => g.roundRect(-1.4, -1.4, 2.8, 1.8, 0.5), 0.8);
  for (const [x, y] of [[-0.8, 1.6], [0.7, 2.6], [-0.4, 3.8], [0.9, 4.2]]) ell(g, lit ? '#ffffff' : '#b8f4ee', x, y, 0.5, 0.5);
  line(g, 'rgba(255,255,255,.5)', 0.5, -1.2, 0.8, -1.2, 3.6);
  g.restore();
}
function seedeaTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  harpoon(g, T);
  netBag(g, T);
  inked(g, grad(g, O.bot, -T, -O.bot, 9, TUNIC[0], TUNIC[1], TUNIC[2]), () => tunicPath(g, T), 1.6);
  g.save();
  g.beginPath();
  tunicPath(g, T);
  g.clip();
  // Shade on the back, light on the front of the chest, folds down the skirt.
  ell(g, 'rgba(0,30,40,.28)', -O.bot + 0.2, -T * 0.4, 2.8, T * 0.9);
  ell(g, 'rgba(255,255,255,.16)', 2.6, -T * 0.64, 2, 3.4, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 6, 8, 3);
  g.strokeStyle = 'rgba(10,50,60,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [x0, x1] of [[-2.4, -3.6], [1.2, 1.8], [4.4, 5.8]]) {
    g.moveTo(x0, 0.6);
    g.quadraticCurveTo(x0 + 0.2, 4.4, x1, 8.4);
  }
  g.stroke();
  // The foam-white trim along the hem, and a wrap seam across the chest from the near shoulder.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(O.bot + 2, 7.8);
  g.quadraticCurveTo(O.bot + 0.4, 9.6, 3.2, 8.6);
  g.quadraticCurveTo(1.4, 10, -1.2, 8.8);
  g.quadraticCurveTo(-3.4, 9.8, -O.bot - 0.6, 8.2);
  g.stroke();
  g.strokeStyle = TRIM;
  g.lineWidth = 1.3;
  g.stroke();
  g.restore();
  // The bag's rope strap across her chest from the near shoulder.
  curve(g, INK, 2.6, O.top + 0.4, -T + 0.2, 1, -T * 0.55, -O.bot - 0.6, -3.4);
  curve(g, ROPE[1], 1.4, O.top + 0.4, -T + 0.2, 1, -T * 0.55, -O.bot - 0.6, -3.4);
  // The sash in her team's colour, its knot at the back hip.
  inked(g, grad(g, 0, -4.4, 0, -0.4, SCARF, SCARF_DARK), () => {
    g.moveTo(-O.bot - 0.6, -3.8);
    g.quadraticCurveTo(0, -4.6, O.bot + 0.8, -4);
    g.lineTo(O.bot + 0.9, -1);
    g.quadraticCurveTo(0, -0.4, -O.bot - 0.7, -0.8);
    g.closePath();
  }, 1.2);
  curve(g, 'rgba(255,255,255,.3)', 0.6, -O.bot + 1, -3.3, 0, -3.9, O.bot, -3.5);
  inked(g, SCARF_DARK, () => g.ellipse(-O.bot - 0.6, -2.4, 1.7, 2.2, 0, 0, TAU), 1);
  // The pearl strand at the throat.
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    const x = lerp(-O.top + 1.4, O.top + 0.8, u);
    const y = -T + 1 + Math.sin(u * Math.PI) * 1.6;
    ell(g, INK, x, y, 0.95, 0.95);
    ell(g, PEARL, x - 0.1, y - 0.1, 0.65, 0.65);
  }
  jar(g, !!look.skin && !STAMP);
  if (look.holster) {
    g.save();
    g.translate(1.4, 0.8);
    g.rotate(0.25);
    inked(g, '#1a2228', () => g.roundRect(-1.3, -1, 2.8, 5.2, 1), 0.9);
    g.restore();
  }
  g.restore();
}
// The tunic's back hem: a panel off the back of the hip, swung back by sw (radians).
function backHem(g, P, r, sw) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.translate(-O.bot + 0.4, 0.4);
  g.rotate(sw);
  inked(g, TUNIC_FAR, () => {
    g.moveTo(0, -1);
    g.lineTo(-1.4, 8.2);
    g.quadraticCurveTo(1.4, 9.8, 3.4, 8.6);
    g.quadraticCurveTo(5.6, 9.6, 7.4, 8.4);
    g.lineTo(7.4, -1);
    g.closePath();
  }, 1.4);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-1.4, 8.2);
  g.quadraticCurveTo(1.4, 9.8, 3.4, 8.6);
  g.quadraticCurveTo(5.6, 9.6, 7.4, 8.4);
  g.stroke();
  g.strokeStyle = '#bcd8d6';
  g.lineWidth = 1.1;
  g.stroke();
  g.restore();
}
// The Tide Shell on its cord at the back of the hip, hung along d (a unit vector, down at rest).
const SHELL_AT = (r) => add(r.hip, r.R(-O.bot + 0.4, -1.6));
// It's drawn live in a fight, so its gradient is made once per canvas, not per frame (CLAUDE.md).
const CONCH_FILLS = new WeakMap();
const conchFill = (g) => CONCH_FILLS.get(g) ?? (CONCH_FILLS.set(g, grad(g, -3, -1, 3, 5, ...CONCH)), CONCH_FILLS.get(g));
function conch(g, root, d) {
  const e = [root[0] + d[0] * 5, root[1] + d[1] * 5];
  line(g, '#5a3e2a', 0.7, root[0], root[1], e[0], e[1]);
  g.save();
  g.translate(e[0], e[1]);
  g.rotate(Math.atan2(d[1], d[0]) - Math.PI / 2);
  inked(g, conchFill(g), () => {
    g.moveTo(-1.2, -0.4);
    g.quadraticCurveTo(-3.6, 1.6, -2.6, 4.6);
    g.quadraticCurveTo(-0.4, 6.6, 1.4, 5.4);
    g.quadraticCurveTo(3.4, 3, 1.6, -0.4);
    g.closePath();
  }, 1);
  ell(g, '#d27a70', 0.4, 3.6, 0.9, 1.6, 0.2);
  g.strokeStyle = 'rgba(140,80,60,.55)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(-2.2, 1.6);
  g.lineTo(1.8, 1.2);
  g.moveTo(-2.4, 3);
  g.lineTo(1.8, 2.8);
  g.stroke();
  g.restore();
}
function seedeaLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? LEGGING[0] : LEGGING[1], 1.2);
  band(g, L, 0, 0.62, LEG_W, near ? LEGGING[0] : LEGGING[1]);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  // The sandal's leather wraps crossing up the shin.
  for (const [u0, u1] of [[0.62, 0.7], [0.78, 0.86]]) band(g, L, u0, u1, LEG_W + 0.8, near ? WRAP[0] : WRAP[1]);
}
// An arm: a short cap sleeve, bare to the wrist, a cloth wrap round the forearm.
function seedeaArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, 4.4, near ? TUNIC[1] : TUNIC_FAR, 2);
  // Bare skin over the black limb from under the sleeve to the wrap.
  const a = [lerp(S[0], A.j[0], 0.5), lerp(S[1], A.j[1], 0.5)];
  g.lineCap = 'round';
  g.strokeStyle = near ? SKIN[1] : SKIN[2];
  g.lineWidth = ARM_W - 0.6;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(A.j[0], A.j[1]);
  g.lineTo(lerp(A.j[0], A.e[0], 0.5), lerp(A.j[1], A.e[1], 0.5));
  g.stroke();
  band(g, A, 0.48, 0.82, ARM_W + 0.8, near ? '#d8ece8' : '#9fb8b4');
  if (near) line(g, 'rgba(60,100,110,.5)', 0.5, lerp(A.j[0], A.e[0], 0.6), lerp(A.j[1], A.e[1], 0.6) - 1, lerp(A.j[0], A.e[0], 0.66), lerp(A.j[1], A.e[1], 0.66) + 1.2);
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}
// Light off the water in a hand while the tide stands (drawn live, flat fills).
function handWater(g, p, t) {
  const k = 1 + Math.sin(t * 7) * 0.1;
  for (const [rr, a] of [[7.5, 0.12], [4.6, 0.22]]) ell(g, `rgba(140,225,240,${a})`, p[0], p[1], rr * k, rr * k * 0.9);
  for (let i = 0; i < 3; i++) {
    const a = t * 2.4 + i * 2.1;
    ell(g, 'rgba(230,252,255,.85)', p[0] + Math.cos(a) * 5, p[1] + Math.sin(a) * 3.6 - 1, 0.8, 0.8);
  }
}
function seedeaBack(g, P, r, t, look) {
  if (!STAMP) {
    backHem(g, P, r, 0.06);
    conch(g, SHELL_AT(r), [0, 1]);
  }
  const hs = P.hands || [];
  seedeaArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  if (look.skin && !STAMP) handWater(g, r.farArm.e, 0.3);
  seedeaLeg(g, P, r, 1);
  seedeaLeg(g, P, r, 0);
  seedeaTorso(g, P, r, look);
}
function seedeaFront(g, r, shape) {
  seedeaArm(g, r.nS, r.nearArm, true, shape);
}

// ---------- On springs ----------
// The hair's four links, then the conch's one, then the back hem's swing: back with her speed, up in the air, slapped down on a landing.
const sway = swayer(
  [[8, 1.0, 2.6, 1.3, 0], [9, 1.1, 2.4, 1.4, 60], [9, 1.2, 2.2, 1.5, 50], [8, 1.3, 2.0, 1.6, 40], [5, 1.2, 3.2, 1.2, 0]],
  [[200, 11, (vx, vy, ax, ay, f) => 0.06 + 0.0016 * vx * f + 0.0001 * ax * f + 0.00025 * ay, -0.2, 0.8]],
);
// Drops shaken off the hair's ends: a few per player, each falling from where it left.
const DROPS = new Map();
function drops(o, tip, wet) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  let D = DROPS.get(id);
  if (!D || t < D.t || t - D.t > 500) {
    D = { t, list: [], next: t };
    DROPS.set(id, D);
    if (DROPS.size > 32) DROPS.delete(DROPS.keys().next().value);
  }
  const dt = (t - D.t) / 1000;
  D.t = t;
  if (wet > 0 && t >= D.next && D.list.length < 6) {
    D.list.push({ x: tip[0], y: tip[1], vx: (Math.random() - 0.5) * 20, vy: o.skin ? -26 : 8, born: t });
    D.next = t + 240 / wet;
  }
  for (const d of D.list) {
    d.vy += (o.skin ? -40 : 420) * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
  }
  D.list = D.list.filter((d) => t - d.born < 600);
  return D.list;
}
// Behind her baked back (sniper.js C.under): the back hem, the conch, the long hair off the head, the drops.
function seedeaUnder(g, P, r, o, dx, head) {
  const S = sway(o);
  const t = (o.t ?? 0) / 1000;
  g.save();
  g.translate(dx, 0);
  backHem(g, P, r, S.s[0]);
  conch(g, SHELL_AT(r), downIn(g, S.th[4]));
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  // Floating, the hair bends up and back as if under water; at rest it hangs with a little spring of its own.
  const lift = o.skin ? 0.65 : 0;
  const dirs = S.th.slice(0, 4).map((th, i) => bend(bend(downIn(g, th), [-1, 0], [0.32, 0.2, 0.12, 0.06][i]), [-0.75, -0.55 + i * 0.12], lift * (0.5 + i * 0.1)));
  const tip = mane(g, dirs, lift, t);
  const m = g.getTransform();
  g.restore();
  // The drops live in the body's frame: carry the hair's tip out of the head's.
  const inv = g.getTransform().invertSelf();
  const w = toBody(m, inv, tip);
  const moving = Math.abs(S.vx) > 60 || o.ground === false ? 1 : 0;
  const list = drops(o, w, o.skin ? 1.6 : moving * 0.8);
  for (const d of list) {
    const a = 1 - (t * 1000 - d.born) / 600;
    ell(g, `rgba(200,240,248,${(0.85 * a).toFixed(2)})`, d.x, d.y, 0.8, 1.2);
  }
}
// The hair's tip, from the head's frame into the body's, with the two transforms as they stood.
function toBody(m, inv, p) {
  const x = m.a * p[0] + m.c * p[1] + m.e;
  const y = m.b * p[0] + m.d * p[1] + m.f;
  return [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f];
}
// Over her baked back, under the near arm (C.over): the water's light in her near hand while the tide stands, drops rising round her.
function seedeaOver(g, P, r, o, dx) {
  if (!o.skin) return;
  const t = (o.t ?? 0) / 1000;
  g.save();
  g.translate(dx, 0);
  handWater(g, r.nearArm.e, t);
  handWater(g, r.farArm.e, t + 1.3);
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.6 + i * 0.21) % 1;
    const x = r.hip[0] + [-12, 9, -6, 14, 2][i] + Math.sin(t * 2 + i) * 1.5;
    const y = r.hip[1] + 4 - k * 46;
    ell(g, `rgba(210,246,252,${(0.8 * Math.sin(k * Math.PI)).toFixed(2)})`, x, y, 0.9, 1.1);
  }
  g.restore();
}

const SEEDEA_C = { id: 'se', back: seedeaBack, front: seedeaFront, head: seedeaHead, under: seedeaUnder, over: seedeaOver };
export function stampSeedea(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, SEEDEA_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
export function seedeaBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, SEEDEA_C);
  g.restore();
}
