// Seedea, rebuilt (Dec 12, Adrian: "reconstruct both of them and their abilities too, specially seedea, it's so cartoonish"; the Dextar and
// Shifter lesson the same day: she has to look like she belongs, so the shared body, head, face, legs, shoes, outline and palette). A tide
// keeper from the coast, not a cartoon spirit: a sun-browned round head with the shared ink eyes (drawFace), no brows (Adrian, Dec 12), long dark
// sea-green hair with a wet sheen, parted and tucked behind the ear with a scallop clip; a sea-teal tunic belted at the waist with a sash in
// her team's colour (her one team thing), a foam-white trim at its scalloped hem, a pearl strand at the throat; cloth wraps on her forearms;
// dark navy leggings; leather sandal wraps up the shin over the shared shoes. The Tide Shell, a conch, hangs at her hip on a cord.
// On springs (springs.js `swayer`): the long hair (four links, three wet clumps), the tunic's back hem, the conch. Water drips off the hair's
// ends while she runs or lands. While her Bubble Lift stands (`skin`), her hair lifts and floats as if under water, drops rise round her and
// her hands hold the light off the water. Live in a fight (`under`, `over`); portraits and films draw them still (`STAMP`).
// Gear (Dec 12, Adrian: "add more to their character, like backpacks"): a rope net bag on her back with a starfish and a scallop at its
// mouth, its rope strap across her chest; a driftwood harpoon slung behind it, its bronze head up past her shoulder; a sea-glass jar of
// plankton on her sash, glowing brighter while the tide stands. A sailor collar and a shell at the throat were tried and cut: her head hides them.
// Every shape, colour and number here is mine, unseen.
// Dec 13, her new look (Adrian: "revamp seedeas looks, make her more elegant", with casting animations and hair and cloth physics; the
// design board he approved, "Looks right"): the sea's princess. Dec 14 (Adrian: "Ocean princess"): that is who she is now, not the tide
// keeper above; client.js gives her the title "the Ocean Princess". A gold scallop tiara with a pearl at its middle and a pearl drop at the ear;
// the hair to the floor, pearls braided down it; a teal bodice with a scalloped pearl neckline and a mother-of-pearl pauldron on the near
// shoulder; a gold belt with a pearl buckle, her team's colour now a ribbon tied at its back; a high-low gown, short in front with a foam
// hem, a long panel behind; a see-through sea-silk cape off her shoulders; the Tidecaller (pale driftwood, gold bands, a gold wave-curl
// head, a pearl) slung across her back; the Tide Shell on a gold chain. The net bag, the tunic and the plankton jar are retired. Same body,
// same hitbox. On springs: the hair (six links), the conch, the cape (five links), the back panel (two links).
// Her boss kit's casts (Dec 13, `C.state`): the Tide Shell up to her lips (the Undertow's call, the whole of Spring Tide); the Tidecaller
// raised and struck down on the stone (the Blowholes); both arms swept low and up and over (the Breaker). Shapes and numbers mine.
import { O, STATES, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, clamp, lerp, smooth, add, stand, inked, limb, hand, shoe, tube, headPath, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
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
const HAIR = ['#4a8492', '#2e6472', '#1f4a58'];
const HAIR_LOCK = ['#2e6472', '#28596a', '#1f4a58'];
const SHEEN = 'rgba(125,180,188,.9)';
// The bodice and the sleeves; the short front skirt; the long back panel; the foam hem.
const TUNIC = ['#3a8c98', '#2b7480', '#1a4c56'];
const TUNIC_FAR = '#1f5f6e';
const SKIRT = ['#62b4bb', '#3e9aa3', '#2a7880'];
const PANEL = ['#2a7280', '#1f5f6e', '#174a56'];
const TRIM = '#eaf4f1';
const LEGGING = ['#26385a', '#172338'];
const GOLD = ['#f2cf86', '#e2b062', '#a9732f'];
const NACRE = ['#fbf6ee', '#e4dce8', '#b8d2d6'];
const SILK = 'rgba(159,211,214,.55)';
const SILK_EDGE = 'rgba(30,36,48,.55)';
const DRIFT = ['#e2d4b6', '#c4b08c', '#8c7a5c'];
const PEARL = '#fffaf0';
const CONCH = ['#f6e4d2', '#e0b69a', '#a8705a'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW;
  LEG_W = O.limbW + 0.2;
  HAND = O.handR * 0.96;
  addSeedeaStates();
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
  if (!STAMP) mane(g, [[-0.4, 0.92], [-0.28, 0.96], [-0.18, 0.98], [-0.1, 1], [-0.06, 1], [-0.03, 1]], 0, 0);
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
  // The tiara: a gold band over the crown, a gold scallop standing at its middle, a pearl at the scallop's hinge.
  curve(g, INK, 2.4, -rx * 0.5, -ry * 0.86, rx * 0.12, -ry * 1.2, rx * 0.74, -ry * 0.72);
  curve(g, GOLD[1], 1.2, -rx * 0.5, -ry * 0.86, rx * 0.12, -ry * 1.2, rx * 0.74, -ry * 0.72);
  g.save();
  g.translate(rx * 0.14, -ry * 1.04);
  g.rotate(0.12);
  inked(g, grad(g, 0, -5, 0, 1.5, GOLD[0], GOLD[1], GOLD[2]), () => {
    g.moveTo(-1, 1.4);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      const k = i % 2 ? 0.86 : 1;
      g.lineTo(Math.cos(a) * 4.6 * k, -0.6 + Math.sin(a) * 4.8 * k);
    }
    g.lineTo(1, 1.4);
    g.closePath();
  }, 0.9);
  g.strokeStyle = 'rgba(110,70,20,.7)';
  g.lineWidth = 0.4;
  g.beginPath();
  for (const a of [1.3, 1.65, 2.0, 2.35]) {
    g.moveTo(0, 0.6);
    g.lineTo(Math.cos(Math.PI + a) * 3.8, -0.6 + Math.sin(Math.PI + a) * 4);
  }
  g.stroke();
  ell(g, INK, 0, 0.6, 1.5, 1.5);
  ell(g, PEARL, -0.15, 0.45, 1.1, 1.1);
  g.restore();
  // The pearl drop at her ear: a gold stud, a short chain, the pearl.
  const ex = -rx * 0.32;
  const ey = ry * 0.32;
  ell(g, INK, ex, ey, 1.1, 1.1);
  ell(g, GOLD[1], ex, ey, 0.7, 0.7);
  line(g, GOLD[2], 0.5, ex, ey + 0.8, ex, ey + 2.6);
  ell(g, INK, ex, ey + 3.8, 1.35, 1.6);
  ell(g, PEARL, ex - 0.1, ey + 3.7, 0.95, 1.2);
}

// The long hair behind her: three wet clumps along the four links from the back of the head (head frame), each its own shade and a sheen
// down it. lift (0-1): floating, the clumps part and ripple as if under water.
const CLUMPS = [[-2.6, 5.4, HAIR_LOCK[2], -1], [0, 6.6, HAIR_LOCK[1], 0], [2.6, 5, HAIR_LOCK[0], 1]];
const ROOT = () => [-O.headRx * 0.6, -O.headRy * 0.35];
const LENS = [7, 8, 8, 7, 6, 5];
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
      const w = (w0 * (1 - i / 7.5)) / 2 + 0.4;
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
    for (let i = 1; i < 4; i++) g.lineTo(lerp(C[i][0], L[i][0], 0.45), lerp(C[i][1], L[i][1], 0.45));
    g.stroke();
    // Pearls braided down the middle clump.
    if (k === 0) for (let i = 1; i < C.length - 1; i++) {
      ell(g, INK, C[i][0], C[i][1], 1.05, 1.05);
      ell(g, PEARL, C[i][0] - 0.12, C[i][1] - 0.12, 0.72, 0.72);
    }
  }
  return p[p.length - 1];
}

// ---------- Body ----------
// The bodice and the gown's short front in the torso's frame (hip at 0, up the torso -y, facing +x): fitted to the waist, then the skirt,
// high in front and falling lower toward the back, in three soft scallops (the long panel behind is `backHem`).
const HEM = (g) => {
  g.lineTo(O.bot + 2.2, 5.4);
  g.quadraticCurveTo(O.bot + 0.6, 7, 3.2, 6.6);
  g.quadraticCurveTo(1.2, 8.4, -1.4, 8.2);
  g.quadraticCurveTo(-3.6, 9.6, -O.bot - 0.6, 9);
};
function tunicPath(g, T) {
  g.moveTo(-O.bot - 0.4, 0);
  g.quadraticCurveTo(-O.bot + 0.6, -T * 0.45, -O.top - 0.8, -T);
  g.quadraticCurveTo(0, -T - 1.8, O.top + 0.8, -T);
  g.quadraticCurveTo(O.bot + 1, -T * 0.45, O.bot + 0.4, 0);
  HEM(g);
  g.closePath();
}
// The Tidecaller along a to b (any frame): pale driftwood, gold bands, its gold wave-curl head at b with a pearl in the curl.
function tidecaller(g, a, b) {
  line(g, INK, 3.2, a[0], a[1], b[0], b[1]);
  line(g, DRIFT[0], 1.8, a[0], a[1], b[0], b[1]);
  line(g, 'rgba(120,96,60,.45)', 0.5, lerp(a[0], b[0], 0.1) + 0.4, lerp(a[1], b[1], 0.1), lerp(a[0], b[0], 0.8) + 0.4, lerp(a[1], b[1], 0.8));
  for (const k of [0.12, 0.5, 0.84]) {
    const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(d);
    inked(g, GOLD[1], () => g.rect(-0.9, -1.6, 1.8, 3.2), 0.7);
    g.restore();
  }
  g.save();
  g.translate(b[0], b[1]);
  g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2);
  // A leaf blade, and a wave curling off its back.
  inked(g, grad(g, -2, 0, 2, 0, ...GOLD), () => {
    g.moveTo(0, -7);
    g.quadraticCurveTo(2.2, -3.4, 1.2, 0.6);
    g.lineTo(-1.2, 0.6);
    g.quadraticCurveTo(-2.2, -3.4, 0, -7);
    g.closePath();
  }, 1);
  inked(g, GOLD[1], () => {
    g.moveTo(1, -0.4);
    g.quadraticCurveTo(4.6, -1, 4.4, -4);
    g.quadraticCurveTo(4.2, -6, 2.6, -5.2);
    g.quadraticCurveTo(3.6, -3.6, 1.6, -2.6);
    g.closePath();
  }, 0.9);
  ell(g, INK, 3.3, -4.2, 0.95, 0.95);
  ell(g, PEARL, 3.2, -4.3, 0.65, 0.65);
  g.restore();
}
// Slung across her back (torso frame), the head up past her far shoulder.
function harpoon(g, T) {
  tidecaller(g, [-O.bot + 1, 7], [-O.bot - 9, -T - 6]);
}
// The mother-of-pearl pauldron on the near shoulder: three overlapping shell plates, the top one widest, a gold rim.
function pauldron(g, S, A) {
  const d = Math.atan2(A.j[1] - S[1], A.j[0] - S[0]) - Math.PI / 2;
  g.save();
  g.translate(S[0], S[1] - 0.6);
  g.rotate(d * 0.6);
  for (const [y, w, h] of [[2.6, 3.4, 2.4], [1.2, 4.2, 2.8], [-0.4, 4.8, 3.2]]) {
    inked(g, grad(g, -w, y - h, w, y + h, ...NACRE), () => {
      g.moveTo(-w, y);
      g.quadraticCurveTo(0, y - h * 1.3, w, y);
      g.quadraticCurveTo(0, y + h * 0.7, -w, y);
      g.closePath();
    }, 0.9);
  }
  curve(g, GOLD[1], 0.7, -4.4, -0.6, 0, -4.2, 4.4, -0.6);
  g.restore();
}
function seedeaTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  if (P.held !== 'spear') harpoon(g, T);
  inked(g, grad(g, O.bot, -T, -O.bot, 0, TUNIC[0], TUNIC[1], TUNIC[2]), () => tunicPath(g, T), 1.6);
  g.save();
  g.beginPath();
  tunicPath(g, T);
  g.clip();
  // The short skirt in its lighter teal under the belt.
  g.fillStyle = grad(g, O.bot, 0, -O.bot, 9, ...SKIRT);
  g.fillRect(-O.bot - 2, -1, O.bot * 2 + 5, 12);
  // Shade on the back, light on the front of the chest, folds down the skirt, the bodice's seams.
  ell(g, 'rgba(0,30,40,.28)', -O.bot + 0.2, -T * 0.4, 2.8, T * 0.9);
  ell(g, 'rgba(255,255,255,.16)', 2.6, -T * 0.64, 2, 3.4, 0.3);
  if (WARM) ell(g, WARMC + '.24)', 0, 6, 8, 3);
  g.strokeStyle = 'rgba(10,50,60,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const [x0, x1] of [[-2.4, -3.6], [1.2, 1.8], [4.4, 5.8]]) {
    g.moveTo(x0, 0.6);
    g.quadraticCurveTo(x0 + 0.2, 4.4, x1, 7.8);
  }
  g.moveTo(1.4, -T + 2);
  g.quadraticCurveTo(0.6, -T * 0.5, 1.2, -4.6);
  g.stroke();
  // The foam hem.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(O.bot + 2.6, 4.6);
  HEM(g);
  g.stroke();
  g.strokeStyle = TRIM;
  g.lineWidth = 1.3;
  g.stroke();
  g.restore();
  // The gold belt, its pearl buckle in front, her team's colour a ribbon tied at its back with two tails.
  inked(g, SCARF_DARK, () => {
    g.moveTo(-O.bot - 0.4, -2.2);
    g.lineTo(-O.bot - 3.4, 3.6);
    g.lineTo(-O.bot - 1.6, 3.2);
    g.lineTo(-O.bot - 0.2, -1);
    g.closePath();
  }, 0.9);
  inked(g, SCARF, () => {
    g.moveTo(-O.bot - 0.2, -2.2);
    g.lineTo(-O.bot + 0.4, 4.2);
    g.lineTo(-O.bot + 1.8, 3.4);
    g.lineTo(-O.bot + 0.8, -1.4);
    g.closePath();
  }, 0.9);
  inked(g, grad(g, 0, -4.2, 0, -1.2, ...GOLD), () => {
    g.moveTo(-O.bot - 0.6, -3.8);
    g.quadraticCurveTo(0, -4.4, O.bot + 0.8, -3.9);
    g.lineTo(O.bot + 0.9, -1.6);
    g.quadraticCurveTo(0, -1, -O.bot - 0.7, -1.4);
    g.closePath();
  }, 1.1);
  inked(g, SCARF, () => g.ellipse(-O.bot - 0.6, -2.6, 1.6, 1.9, 0, 0, TAU), 0.9);
  ell(g, INK, O.bot - 0.6, -2.7, 1.55, 1.55);
  ell(g, PEARL, O.bot - 0.75, -2.85, 1.15, 1.15);
  // The scalloped neckline in pearls.
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    const x = lerp(-O.top + 1.2, O.top + 1, u);
    const y = -T + 1.2 + Math.sin(u * Math.PI) * 2 + (i % 2) * 0.5;
    ell(g, INK, x, y, 0.9, 0.9);
    ell(g, PEARL, x - 0.1, y - 0.1, 0.62, 0.62);
  }
  if (look.holster) {
    g.save();
    g.translate(1.4, 0.8);
    g.rotate(0.25);
    inked(g, '#1a2228', () => g.roundRect(-1.3, -1, 2.8, 5.2, 1), 0.9);
    g.restore();
  }
  g.restore();
}
// A strip of cloth down a chain: its points p, the unit direction d of each link, a width per point. Returns its left and right edges.
function strip(p, dirs, ws) {
  const L = [];
  const R = [];
  p.forEach((q, i) => {
    const d = dirs[Math.min(i, dirs.length - 1)];
    const n = [-d[1], d[0]];
    L.push([q[0] + (n[0] * ws[i]) / 2, q[1] + (n[1] * ws[i]) / 2]);
    R.push([q[0] - (n[0] * ws[i]) / 2, q[1] - (n[1] * ws[i]) / 2]);
  });
  return [L, R];
}
const through = (g, pts) => {
  for (let i = 1; i < pts.length; i++) g.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2);
  g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
};
// The gown's long back panel: off the back of the hip to her ankles on two links (dirs, unit vectors, down at rest), widening, scalloped
// along its foot with the foam hem.
const PANEL_LENS = [7.5, 7];
function backHem(g, P, r, dirs) {
  const root = add(r.hip, r.R(-O.bot + 3.4, 0.6));
  const p = chain(root, dirs, PANEL_LENS);
  const [L, R] = strip(p, dirs, [7.4, 8.6, 10.4]);
  const d = dirs[dirs.length - 1];
  const foot = (h) => {
    // The scallops along the foot, from the left edge to the right.
    for (let k = 1; k <= 3; k++) {
      const u = k / 3;
      const x = lerp(L[2][0], R[2][0], u);
      const y = lerp(L[2][1], R[2][1], u);
      const m = [lerp(L[2][0], R[2][0], u - 1 / 6) + d[0] * 1.4, lerp(L[2][1], R[2][1], u - 1 / 6) + d[1] * 1.4];
      h.quadraticCurveTo(m[0], m[1], x, y);
    }
  };
  inked(g, PANEL[1], () => {
    g.moveTo(L[0][0], L[0][1]);
    through(g, L);
    foot(g);
    for (let i = R.length - 2; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
  }, 1.4);
  // A fold down its middle, the foam along its foot.
  curve(g, 'rgba(10,40,50,.4)', 0.6, p[0][0], p[0][1], p[1][0], p[1][1], p[2][0] - d[0], p[2][1] - d[1]);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(L[2][0], L[2][1]);
  foot(g);
  g.stroke();
  g.strokeStyle = TRIM;
  g.lineWidth = 1.1;
  g.stroke();
}
// The sea-silk cape off the back of her shoulders on five links: see-through, a little wider as it falls, a pale light along its edge.
const CAPE_LENS = [6, 6, 6, 5, 5];
function cape(g, P, r, dirs) {
  const root = add(r.sh, r.R(-O.top * 0.5, 1));
  const p = chain(root, dirs, CAPE_LENS);
  const [L, R] = strip(p, dirs, [5, 7, 8.4, 9.6, 10.6, 11.6]);
  g.beginPath();
  g.moveTo(L[0][0], L[0][1]);
  through(g, L);
  const e = p[p.length - 1];
  const d = dirs[dirs.length - 1];
  g.quadraticCurveTo(e[0] + d[0] * 2.4, e[1] + d[1] * 2.4, R[R.length - 1][0], R[R.length - 1][1]);
  for (let i = R.length - 2; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath();
  g.fillStyle = SILK;
  g.fill();
  g.strokeStyle = SILK_EDGE;
  g.lineWidth = 0.9;
  g.stroke();
  g.strokeStyle = 'rgba(234,244,241,.6)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(L[1][0], L[1][1]);
  through(g, L.slice(1));
  g.stroke();
  // Its gold clasp at the shoulder.
  ell(g, INK, root[0], root[1], 1.4, 1.4);
  ell(g, GOLD[1], root[0], root[1], 1, 1);
}
// The Tide Shell on its cord at the back of the hip, hung along d (a unit vector, down at rest).
const SHELL_AT = (r) => add(r.hip, r.R(-O.bot + 0.4, -1.6));
// It's drawn live in a fight, so its gradient is made once per canvas, not per frame (CLAUDE.md).
const CONCH_FILLS = new WeakMap();
const conchFill = (g) => CONCH_FILLS.get(g) ?? (CONCH_FILLS.set(g, grad(g, -3, -1, 3, 5, ...CONCH)), CONCH_FILLS.get(g));
function conch(g, root, d) {
  const e = [root[0] + d[0] * 5, root[1] + d[1] * 5];
  // A fine gold chain.
  line(g, GOLD[2], 0.8, root[0], root[1], e[0], e[1]);
  for (const k of [0.3, 0.65]) ell(g, GOLD[0], lerp(root[0], e[0], k), lerp(root[1], e[1], k), 0.4, 0.4);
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
  // The sandal's gold straps crossing up the shin.
  for (const [u0, u1] of [[0.64, 0.7], [0.8, 0.86]]) band(g, L, u0, u1, LEG_W + 0.6, near ? GOLD[1] : GOLD[2]);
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
  g.strokeStyle = near ? SKIN[1] : SKIN[2];
  g.lineWidth = ARM_W - 0.6;
  g.beginPath();
  g.moveTo(lerp(A.j[0], A.e[0], 0.5), lerp(A.j[1], A.e[1], 0.5));
  g.lineTo(lerp(A.j[0], A.e[0], 0.86), lerp(A.j[1], A.e[1], 0.86));
  g.stroke();
  // A gold cuff at the wrist.
  band(g, A, 0.72, 0.84, ARM_W + 0.5, near ? GOLD[1] : GOLD[2]);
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
const DOWN = (n) => Array.from({ length: n }, () => [0, 1]);
function seedeaBack(g, P, r, t, look) {
  if (!STAMP) {
    cape(g, P, r, DOWN(5));
    backHem(g, P, r, [[-0.12, 0.99], [-0.18, 0.98]]);
    conch(g, SHELL_AT(r), [0, 1]);
  }
  const hs = P.hands || [];
  seedeaArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  if (look.skin && !STAMP) handWater(g, r.farArm.e, 0.3);
  seedeaLeg(g, P, r, 1);
  seedeaLeg(g, P, r, 0);
  seedeaTorso(g, P, r, look);
}
function seedeaFront(g, r, shape, P) {
  // What her near hand holds in a cast: the Tide Shell at her lips, or the Tidecaller.
  if (P?.held === 'spear') {
    const e = r.nearArm.e;
    const d = P.spear ?? [0, -1];
    tidecaller(g, [e[0] - d[0] * 10, e[1] - d[1] * 10], [e[0] + d[0] * 20, e[1] + d[1] * 20]);
  }
  seedeaArm(g, r.nS, r.nearArm, true, P?.held ? 'fist' : shape);
  pauldron(g, r.nS, r.nearArm);
  if (P?.held === 'conch') {
    const e = r.nearArm.e;
    g.save();
    g.translate(e[0] + 2.4, e[1] - 1.2);
    g.rotate(-0.9);
    g.scale(1.3, 1.3);
    conch(g, [0, -5], [0, 1]);
    g.restore();
  }
}

// ---------- On springs ----------
// The hair's four links, then the conch's one, then the back hem's swing: back with her speed, up in the air, slapped down on a landing.
// Dec 13: the hair to the floor (six links), the conch, the sea-silk cape (five, light and slow, it trails far), the gown's back panel (two).
const sway = swayer([
  [6, 1.0, 2.6, 1.5, 0], [7, 1.1, 2.4, 1.7, 60], [7, 1.2, 2.2, 1.9, 50], [7, 1.3, 2.0, 2.1, 45], [6, 1.3, 2.0, 2.3, 40], [5, 1.2, 2.4, 2.5, 35],
  [5, 1.2, 3.2, 1.2, 0],
  [7, 2.2, 2.0, 1.6, 0], [7, 2.4, 1.9, 1.9, 70], [7, 2.6, 1.8, 2.2, 60], [7, 2.8, 1.7, 2.4, 55], [6, 3.0, 1.7, 2.6, 50],
  [6, 1.6, 2.6, 1.1, 0], [5, 1.8, 2.4, 1.3, 55],
]);
const HAIR_N = 6;
const CONCH_I = 6;
const CAPE_I = 7;
const PANEL_I = 12;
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
  cape(g, P, r, S.th.slice(CAPE_I, CAPE_I + 5).map((th) => downIn(g, th)));
  backHem(g, P, r, S.th.slice(PANEL_I, PANEL_I + 2).map((th) => downIn(g, th)));
  conch(g, SHELL_AT(r), downIn(g, S.th[CONCH_I]));
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  // Floating, the hair bends up and back as if under water; at rest it hangs with a little spring of its own.
  const lift = o.skin ? 0.65 : 0;
  const dirs = S.th.slice(0, HAIR_N).map((th, i) => bend(bend(downIn(g, th), [-1, 0], [0.32, 0.2, 0.12, 0.06, 0.03, 0][i]), [-0.75, -0.55 + i * 0.12], lift * (0.5 + i * 0.08)));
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

// ---------- Her boss kit's casts ----------
// The Tide Shell to her lips: the near hand comes up from her side, the far hand out low and open, her weight back, eyes shut as she blows.
// k 0-1, the last frame held for the whole of Spring Tide.
function conchPose(k) {
  const P = stand();
  const e = smooth(k);
  P.feet[0] = { x: 5, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -5, y: 0, ang: 0, st: true };
  P.lean = lerp(0.02, -0.1, e);
  P.pist = [lerp(0.3, 2.55, e), lerp(0.84, 0.46, e), 0];
  P.arms[1] = [lerp(-0.04, 0.9, e), lerp(0.84, 0.92, e)];
  P.hands = ['fist', 'open'];
  P.face = e > 0.6 ? 'shut' : 'focus';
  P.held = 'conch';
  P.free = true;
  P.over = true;
  return P;
}
// The Tidecaller raised over her head in both hands and struck down point first on the stone. k 0-0.6 up, then down.
function strikePose(k) {
  const P = stand();
  const up = smooth(clamp(k / 0.6, 0, 1));
  const down = smooth(clamp((k - 0.6) / 0.4, 0, 1));
  P.feet[0] = { x: lerp(5, 9, down), y: 0, ang: 0, st: true };
  P.feet[1] = { x: -5, y: 0, ang: 0, st: true };
  P.hy += 2.4 * down;
  P.lean = lerp(-0.08 * up, 0.24, down);
  P.pist = [lerp(lerp(0.3, 2.9, up), 1.0, down), lerp(0.84, 0.9, up), 0];
  P.arms[1] = [lerp(lerp(-0.04, 2.7, up), 0.85, down), 0.82];
  const a = lerp(lerp(-1.1, -1.5, up), 0.95, down);
  P.spear = [Math.cos(a), Math.sin(a)];
  P.hands = ['fist', 'fist'];
  P.face = down > 0.3 ? 'grit' : 'focus';
  P.held = 'spear';
  P.free = true;
  P.over = true;
  return P;
}
// The Breaker called: both arms swept low behind her, then up and forward over her head, as if lifting the sea. k 0-1.
function sweepPose(k) {
  const P = stand();
  const low = smooth(clamp(k / 0.35, 0, 1));
  const up = smooth(clamp((k - 0.35) / 0.65, 0, 1));
  P.feet[0] = { x: 7, y: 0, ang: 0, st: true };
  P.feet[1] = { x: -6, y: 0, ang: 0, st: true };
  P.hy += 1.8 * low * (1 - up);
  P.lean = lerp(lerp(0.02, 0.18, low), -0.12, up);
  P.pist = [lerp(lerp(0.3, -0.7, low), 2.6, up), 0.92, 0];
  P.arms[1] = [lerp(lerp(-0.04, -0.9, low), 2.85, up), 0.92];
  P.hands = ['open', 'open'];
  P.face = up > 0.5 ? 'grit' : 'focus';
  P.free = true;
  P.over = up > 0.4;
  return P;
}
let added = false;
// Added to the shared body's states on first use: sniper.js and heroes.js import each other, so not at load.
export function addSeedeaStates() {
  if (added) return;
  added = true;
  Object.assign(STATES, {
    seconch: [6, (i) => conchPose(i / 5)],
    sestrike: [6, (i) => strikePose(i / 5)],
    sesweep: [6, (i) => sweepPose(i / 5)],
  });
}
// Her kit's casts (o.kit from the room: { k, u }). Spring Tide: the shell up on the way to the throne, then held at her lips, a slow sway.
function seedeaState(o) {
  const kit = o.kit;
  if (!kit) return null;
  const f = (u) => Math.min(5, Math.floor(clamp(u, 0, 1) * 6));
  if (kit.k === 'tide') return ['seconch', kit.u < 1 ? f(kit.u) : 5 - (Math.floor((o.t ?? 0) / 600) % 2)];
  if (kit.k === 'under') return ['seconch', f(kit.u * 2)];
  if (kit.k === 'blow') return ['sestrike', f(kit.u * 1.4)];
  if (kit.k === 'brk') return ['sesweep', f(kit.u * 1.25)];
  return null;
}

const SEEDEA_C = { id: 'se', back: seedeaBack, front: seedeaFront, head: seedeaHead, state: seedeaState, under: seedeaUnder, over: seedeaOver };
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
