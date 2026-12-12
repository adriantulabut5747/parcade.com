// Parcademy's soldiers (Nov 22, Adrian: two of them walk behind William in Area 4's raid; both shot by the sniper on the far station):
// the Sniper's body (sniper.js), a little bigger (BUFF 1.04). (The hood and face wrap went Dec 12: the player's look.) A black field
// coat to mid-thigh, its collar up, a belt with pouches and a holster; an armband in team colour (Parcademy red) on the near arm; dark
// grey trousers, black boots. Nameless on purpose. Every colour, size and detail here is mine, unseen by Adrian.
// Dec 9 (Adrian: "like Ken's boys and the trappers, every one his own look; the same uniform, slightly varied, so you can tell they're
// Parcademy's"): six men (`LOOKS`, which one by `o.v`, else the man's id: `lookOf`), each his own head, face, skin and kit over the one
// uniform: the black coat, the red armband, the black belt and boots, and a gold Parcademy pin on every chest (the banner's swallowtail,
// art.js `bannerSprite`, in small). Every shape and colour mine, unseen.
import { O, SCARF, SCARF_DARK, WARM, WARMC, TAU, INK, lerp, add, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, sniperBody, stampSniper } from './sniper.js';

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
const grad = (g, x0, y0, x1, y1, ...cs) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c));
  return f;
};
const COAT = ['#2c2e33', '#17181c', '#0a0a0c'];
const FAR = '#111215';
const HOOD = ['#26272c', '#0e0e11'];
const PANTS = '#34363b';
const PANTS_FAR = '#24262a';
const GOLD = '#c9a24a';
const GOLD_LIT = '#f0d68a';
const GOLD_DARK = '#7a5e22';
const WEB = '#2c2e34';
const STEEL = ['#4a4d54', '#25272c', '#141518'];

// The six. head: topknot (Dec 12, in the hood's place: Adrian, "he looks like me", the hood and face wrap were the player's own look) | cap (a soft peaked field cap) | helmet | mask (hood down, shaved, a half-mask respirator) |
// officer (a peaked service cap, gold cord) | beret. kit: harness (Y straps, a ring) | rig (chest pouches, a radio) | bandolier |
// boards (gold-edged shoulder boards, a gold lanyard) | knife (a fighting knife on the chest). Skin: [lit, shade]; beard a stubble shade.
export const LOOKS = [
  { name: 'Swordsman', head: 'topknot', skin: ['#e2c2a2', '#c29e7e'], hair: '#16110d', beard: 'rgba(30,18,10,.2)', kit: [] },
  { name: 'Corporal', head: 'cap', skin: ['#c4916a', '#9a6a48'], hair: '#16110d', beard: 'rgba(30,18,10,.34)', kit: ['harness'] },
  { name: 'Breacher', head: 'helmet', skin: ['#f2d6c0', '#d4b096'], hair: '#6a4a2c', beard: 'rgba(110,74,44,.22)', kit: ['rig'], knee: true },
  { name: 'Kennelman', head: 'mask', skin: ['#8e5e40', '#66402a'], beard: null, kit: ['bandolier'] },
  { name: 'Sergeant', head: 'officer', skin: ['#ecd0b2', '#c8a684'], hair: '#8e8a84', beard: 'rgba(140,136,128,.5)', kit: ['boards'], long: true },
  { name: 'Scout', head: 'beret', skin: ['#d9ac82', '#b4865e'], hair: '#2a1a10', beard: null, kit: ['knife'], scarf: true },
];
const N = LOOKS.length;
// Dec 9, later (Adrian: "replace them everywhere, randomly", Area 4's two too): the six are shuffled once per page load, so who wears
// which is random every visit; a man keeps his look through the scene, and men with different numbers never share one.
const PERM = Array.from({ length: N }, (_, k) => k);
for (let k = N - 1; k > 0; k--) {
  const j = Math.floor(Math.random() * (k + 1));
  [PERM[k], PERM[j]] = [PERM[j], PERM[k]];
}
export const lookOf = (o) => PERM[((Math.floor(Math.abs(o?.v ?? o?.id ?? 0)) % N) + N) % N];
let L = LOOKS[0];
function withLook(k, fn) {
  L = LOOKS[k];
  try {
    return fn();
  } finally {
    L = LOOKS[0];
  }
}

let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.5;
  LEG_W = O.limbW + 0.4;
  HAND = O.handR * 1.02;
};

// ---------- Head ----------
const clipHead = (g, rx, ry) => {
  g.beginPath();
  headPath(g, rx + 0.3, ry + 0.3);
  g.clip();
};
// Skin, the shade under the jaw and at the back, stubble, hair at the nape.
function bareHead(g, rx, ry, hairTop) {
  g.beginPath();
  headPath(g, rx, ry);
  g.fillStyle = grad(g, rx * 0.4, -ry, -rx * 0.2, ry, ...L.skin);
  g.fill();
  g.save();
  clipHead(g, rx, ry);
  ell(g, 'rgba(40,24,14,.16)', -rx * 1.05, ry * 0.2, rx * 0.5, ry * 1.1);
  if (L.beard) {
    g.fillStyle = L.beard;
    g.beginPath();
    g.moveTo(-rx * 0.9, ry * 0.4);
    g.quadraticCurveTo(-rx * 0.3, ry * 0.95, rx * 0.15, ry * 0.86);
    g.quadraticCurveTo(rx * 0.6, ry * 0.78, rx * 0.95, ry * 0.55);
    g.lineTo(rx * 1.2, ry * 1.3);
    g.lineTo(-rx * 1.2, ry * 1.3);
    g.closePath();
    g.fill();
  }
  if (L.hair) {
    g.fillStyle = L.hair;
    g.fillRect(-rx * 1.2, hairTop, rx * 0.42, ry * 0.62 - hairTop);
  }
  if (WARM) ell(g, WARMC + '.24)', 0, ry * 1.04, rx * 0.78, ry * 0.24);
  g.restore();
}
const outline = (g, rx, ry) => {
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
};
// Parcademy's mark in small: a black swallowtail, gold edge, a cream point at its heart (cap badges and the chest pin).
function pin(g, x, y, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  inked(g, GOLD, () => {
    g.moveTo(-1.5, -1.8);
    g.lineTo(1.5, -1.8);
    g.lineTo(1.5, 1.8);
    g.lineTo(0, 0.8);
    g.lineTo(-1.5, 1.8);
    g.closePath();
  }, 0.5);
  g.fillStyle = '#111114';
  g.beginPath();
  g.moveTo(-0.9, -1.25);
  g.lineTo(0.9, -1.25);
  g.lineTo(0.9, 0.85);
  g.lineTo(0, 0.25);
  g.lineTo(-0.9, 0.85);
  g.closePath();
  g.fill();
  ell(g, '#fff1b8', 0, -0.35, 0.42, 0.42);
  g.restore();
}

// A soft peaked field cap: a flat-topped crown, slightly tipped forward, a short stiff peak, the pin on its front.
function capHat(g, rx, ry) {
  const crown = () => {
    g.moveTo(-rx * 1.08, ry * 0.08);
    g.lineTo(-rx * 1.04, -ry * 0.98);
    g.quadraticCurveTo(0, -ry * 1.16, rx * 1.02, -ry * 0.88);
    g.lineTo(rx * 1.06, -ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.12, -rx * 1.08, ry * 0.08);
    g.closePath();
  };
  inked(g, grad(g, 0, -ry * 1.1, 0, 0, '#2c2d32', '#16171a'), crown, 1.3);
  // The peak, its underside dark over the eyes.
  inked(g, '#0e0e10', () => {
    g.moveTo(rx * 0.55, -ry * 0.04);
    g.quadraticCurveTo(rx * 1.2, -ry * 0.08, rx * 1.55, ry * 0.12);
    g.quadraticCurveTo(rx * 1.1, ry * 0.2, rx * 0.5, ry * 0.12);
    g.closePath();
  }, 1.1);
  // The band, the seam over the top, a crease.
  line(g, 'rgba(0,0,0,.6)', 0.9, -rx * 1.02, -ry * 0.24, rx * 1.03, -ry * 0.3);
  line(g, 'rgba(255,255,255,.1)', 0.7, -rx * 0.9, -ry * 0.92, rx * 0.8, -ry * 0.84);
  line(g, 'rgba(0,0,0,.4)', 0.6, rx * 0.1, -ry * 1.0, rx * 0.15, -ry * 0.32);
  pin(g, rx * 0.62, -ry * 0.6, 0.95);
}
// A rounded steel helmet with a lip, its chin strap, goggles banded round its front (smoked lenses).
function helmetHat(g, rx, ry) {
  inked(g, grad(g, rx * 0.4, -ry * 1.3, -rx * 0.4, ry * 0.3, ...STEEL), () => {
    g.moveTo(-rx * 1.18, ry * 0.32);
    g.bezierCurveTo(-rx * 1.3, -ry * 1.5, rx * 1.25, -ry * 1.55, rx * 1.2, -ry * 0.02);
    g.quadraticCurveTo(rx * 0.2, -ry * 0.14, -rx * 1.18, ry * 0.32);
    g.closePath();
  }, 1.4);
  // The lip: a darker rolled edge.
  g.strokeStyle = '#0c0d0f';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-rx * 1.16, ry * 0.3);
  g.quadraticCurveTo(rx * 0.2, -ry * 0.12, rx * 1.2, -ry * 0.02);
  g.stroke();
  // A soft highlight, no shine.
  line(g, 'rgba(255,255,255,.14)', 1.4, -rx * 0.3, -ry * 0.98, rx * 0.5, -ry * 0.86);
  // The goggles' band round the helmet and the lens on its front.
  g.strokeStyle = '#121214';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-rx * 1.2, -ry * 0.28);
  g.quadraticCurveTo(0, -ry * 0.52, rx * 1.12, -ry * 0.42);
  g.stroke();
  inked(g, '#3a3c42', () => g.ellipse(rx * 0.8, -ry * 0.45, rx * 0.3, ry * 0.24, -0.2, 0, TAU), 1);
  inked(g, grad(g, rx * 0.7, -ry * 0.6, rx * 0.9, -ry * 0.3, '#5a5e66', '#1a1c20'), () => g.ellipse(rx * 0.82, -ry * 0.45, rx * 0.2, ry * 0.16, -0.2, 0, TAU), 0.6);
  ell(g, 'rgba(255,255,255,.3)', rx * 0.76, -ry * 0.5, rx * 0.06, ry * 0.04, -0.4);
  // The chin strap, from under the rim at the ear to under the jaw.
  g.strokeStyle = '#141416';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-rx * 0.35, ry * 0.18);
  g.quadraticCurveTo(-rx * 0.2, ry * 0.8, rx * 0.35, ry * 0.98);
  g.stroke();
  ell(g, '#55575e', -rx * 0.36, ry * 0.2, 0.7, 0.7);
}
// The service cap: a stiff crown wider at the top, a black band, the gold cord over a glossy black visor, the pin over the cord.
function officerHat(g, rx, ry) {
  inked(g, grad(g, 0, -ry * 1.5, 0, -ry * 0.2, '#2e2f35', '#151619'), () => {
    g.moveTo(-rx * 0.98, -ry * 0.2);
    g.lineTo(-rx * 1.22, -ry * 1.0);
    g.quadraticCurveTo(-rx * 1.2, -ry * 1.28, -rx * 0.6, -ry * 1.3);
    g.lineTo(rx * 1.08, -ry * 1.24);
    g.quadraticCurveTo(rx * 1.42, -ry * 1.18, rx * 1.3, -ry * 0.94);
    g.lineTo(rx * 1.02, -ry * 0.28);
    g.closePath();
  }, 1.3);
  line(g, 'rgba(255,255,255,.1)', 0.8, -rx * 0.9, -ry * 1.2, rx * 1.0, -ry * 1.15);
  // The band.
  inked(g, '#0c0c0e', () => {
    g.moveTo(-rx * 1.0, -ry * 0.16);
    g.lineTo(-rx * 1.04, -ry * 0.52);
    g.quadraticCurveTo(0, -ry * 0.62, rx * 1.06, -ry * 0.6);
    g.lineTo(rx * 1.04, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.3, -rx * 1.0, -ry * 0.16);
    g.closePath();
  }, 1.1);
  // The visor, glossy black, angled down over the brow.
  inked(g, '#08080a', () => {
    g.moveTo(rx * 0.4, -ry * 0.24);
    g.quadraticCurveTo(rx * 1.1, -ry * 0.3, rx * 1.6, ry * 0.08);
    g.quadraticCurveTo(rx * 1.1, ry * 0.12, rx * 0.44, -ry * 0.02);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(255,255,255,.28)', 0.6, rx * 0.8, -ry * 0.16, rx * 1.4, ry * 0.04);
  // The gold cord across the band's front.
  g.strokeStyle = GOLD;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(rx * 0.1, -ry * 0.36);
  g.quadraticCurveTo(rx * 0.6, -ry * 0.44, rx * 1.04, -ry * 0.4);
  g.stroke();
  ell(g, GOLD_LIT, rx * 1.0, -ry * 0.4, 0.75, 0.75);
  pin(g, rx * 0.66, -ry * 0.88, 1.05);
}
// A black beret pulled down to the back, the pin over the front temple.
function beretHat(g, rx, ry) {
  inked(g, grad(g, rx * 0.4, -ry * 1.3, -rx * 0.8, -ry * 0.2, '#2a2b30', '#121316'), () => {
    g.moveTo(rx * 0.92, -ry * 0.22);
    g.quadraticCurveTo(rx * 0.95, -ry * 0.92, rx * 0.1, -ry * 1.06);
    g.quadraticCurveTo(-rx * 1.3, -ry * 1.18, -rx * 1.72, -ry * 0.2);
    g.quadraticCurveTo(-rx * 1.8, ry * 0.22, -rx * 1.3, ry * 0.2);
    g.quadraticCurveTo(-rx * 1.0, -ry * 0.1, -rx * 0.95, -ry * 0.06);
    g.quadraticCurveTo(0, -ry * 0.32, rx * 0.92, -ry * 0.22);
    g.closePath();
  }, 1.3);
  // The leather band at the brow, its sheen.
  g.strokeStyle = '#0a0a0c';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(-rx * 1.0, -ry * 0.02);
  g.quadraticCurveTo(0, -ry * 0.28, rx * 0.95, -ry * 0.16);
  g.stroke();
  line(g, 'rgba(255,255,255,.1)', 0.8, -rx * 0.7, -ry * 0.98, rx * 0.3, -ry * 0.96);
  // The fold where it's pulled over to the back.
  line(g, 'rgba(0,0,0,.45)', 0.8, -rx * 1.5, -ry * 0.1, -rx * 0.5, -ry * 0.62);
  pin(g, rx * 0.5, -ry * 0.5, 0.95);
}
// The kennel's men: the hood down, the head shaved, a half-mask respirator over the mouth and nose with its can at the side.
function maskFace(g, rx, ry) {
  g.save();
  clipHead(g, rx, ry);
  // The shaved scalp, a shade darker over the crown.
  g.fillStyle = 'rgba(20,12,8,.32)';
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * 0.15);
  g.quadraticCurveTo(-rx * 0.4, -ry * 0.12, rx * 0.4, -ry * 0.36);
  g.quadraticCurveTo(rx * 0.9, -ry * 0.5, rx * 1.2, -ry * 0.3);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
  // The strap round the back of the head.
  g.strokeStyle = '#141416';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * 0.36);
  g.quadraticCurveTo(-rx * 0.4, ry * 0.5, rx * 0.2, ry * 0.62);
  g.stroke();
  g.restore();
  // The mask: a rubber cup from under the eyes to the chin, bulging out front.
  inked(g, grad(g, 0, ry * 0.5, 0, ry * 1.1, '#3c3e44', '#1a1b1f'), () => {
    g.moveTo(rx * 0.0, ry * 0.62);
    g.quadraticCurveTo(rx * 0.5, ry * 0.55, rx * 0.98, ry * 0.6);
    g.quadraticCurveTo(rx * 1.12, ry * 0.82, rx * 0.8, ry * 1.02);
    g.quadraticCurveTo(rx * 0.35, ry * 1.08, rx * 0.0, ry * 0.9);
    g.closePath();
  }, 1.2);
  line(g, 'rgba(255,255,255,.12)', 0.7, rx * 0.35, ry * 0.65, rx * 0.88, ry * 0.66);
  // The filter can flat on the cheek side, its rim and grille slits.
  inked(g, '#2a2c31', () => g.ellipse(rx * 0.38, ry * 0.84, rx * 0.2, ry * 0.17, 0, 0, TAU), 1);
  ell(g, '#4a4d54', rx * 0.38, ry * 0.84, rx * 0.12, ry * 0.1);
  for (const d of [-1, 0, 1]) line(g, 'rgba(0,0,0,.6)', 0.4, rx * (0.38 + d * 0.05), ry * 0.79, rx * (0.38 + d * 0.05), ry * 0.89);
}

function soldierHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  const masked = L.head === 'mask';
  bareHead(g, rx, ry, masked ? ry * 0.1 : -ry * 0.1);
  outline(g, rx, ry);
  // The mask hides the mouth: eyes only under it (a calm mouth would show through).
  drawFace(g, masked ? 'cold' : face, blink, look);
  if (masked) maskFace(g, rx, ry);
  // The peaks' shade over the eyes.
  if (L.head === 'cap' || L.head === 'officer') {
    g.save();
    clipHead(g, rx, ry);
    ell(g, 'rgba(0,0,0,.22)', rx * 0.5, ry * 0.18, rx * 0.7, ry * 0.12);
    g.restore();
  }
  if (L.head === 'cap') capHat(g, rx, ry);
  if (L.head === 'helmet') helmetHat(g, rx, ry);
  if (L.head === 'officer') officerHat(g, rx, ry);
  if (L.head === 'beret') beretHat(g, rx, ry);
  if (L.head === 'topknot') topknot(g, rx, ry);
}
// The swordsman (Dec 12): bare-faced, his hair drawn back over the crown into a knot at the back, a black cloth band tied round the
// brow, its two ends hanging behind, gold at their tips. Mine, unseen.
function topknot(g, rx, ry) {
  // The hair: from a hairline over the brow, back over the crown, down to the nape.
  inked(g, grad(g, rx * 0.3, -ry, -rx * 0.6, ry * 0.3, '#2c241c', '#0e0b09'), () => {
    g.moveTo(rx * 0.9, -ry * 0.42);
    g.quadraticCurveTo(rx * 0.72, -ry * 1.12, -rx * 0.2, -ry * 1.12);
    g.quadraticCurveTo(-rx * 1.16, -ry * 0.98, -rx * 1.14, ry * 0.08);
    g.quadraticCurveTo(-rx * 1.08, ry * 0.46, -rx * 0.8, ry * 0.5);
    g.quadraticCurveTo(-rx * 0.62, ry * 0.08, -rx * 0.36, -ry * 0.2);
    g.quadraticCurveTo(rx * 0.3, -ry * 0.5, rx * 0.9, -ry * 0.42);
    g.closePath();
  }, 1.2);
  // Combed back: two strands' sheen.
  for (const k of [0, 1]) line(g, 'rgba(255,255,255,.1)', 0.7, rx * (0.5 - k * 0.3), -ry * (0.78 - k * 0.06), -rx * (0.3 + k * 0.3), -ry * (0.98 - k * 0.1));
  // The knot, up at the back of the crown, and the cord round its foot.
  inked(g, '#16110d', () => g.ellipse(-rx * 0.52, -ry * 1.16, rx * 0.3, ry * 0.2, -0.35, 0, Math.PI * 2), 1.1);
  line(g, GOLD_DARK, 1.2, -rx * 0.7, -ry * 1.0, -rx * 0.36, -ry * 1.08);
  // The band round the brow, under the hairline, and its knot at the back.
  g.lineCap = 'round';
  for (const [col, w] of [[INK, 4.2], ['#1c1c20', 2.6]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-rx * 1.12, -ry * 0.12);
    g.quadraticCurveTo(-rx * 0.1, -ry * 0.62, rx * 0.98, -ry * 0.36);
    g.stroke();
  }
  line(g, 'rgba(255,255,255,.12)', 0.7, -rx * 0.5, -ry * 0.44, rx * 0.6, -ry * 0.48);
  // Its two ends, hanging back and down off the knot, gold at the tips.
  for (const [ex, ey] of [[-rx * 1.62, ry * 0.34], [-rx * 1.44, ry * 0.6]]) {
    for (const [col, w] of [[INK, 3.4], ['#1c1c20', 1.9]]) line(g, col, w, -rx * 1.1, -ry * 0.1, ex, ey);
    line(g, GOLD, 1.9, lerp(-rx * 1.1, ex, 0.82), lerp(-ry * 0.1, ey, 0.82), ex, ey);
  }
  inked(g, '#1c1c20', () => g.ellipse(-rx * 1.1, -ry * 0.1, rx * 0.14, ry * 0.12, 0, 0, Math.PI * 2), 1);
}

// ---------- Body ----------
function band(g, L, u0, u1, w, fill) {
  const at = (u) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u)];
  const a = at(u0);
  const b = at(u1);
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w + 0.6;
  g.stroke();
}
// The coat's skirt over the thighs, split at the back, swung back with speed (the sergeant's longer).
function skirt(g, P, r) {
  const s = Math.min(6, Math.max(0, (P.vx || 0) * 0.03));
  const B = add(r.hip, r.R(-O.bot - 0.4, -1));
  const A = add(r.hip, r.R(O.bot + 0.4, -1));
  const len = O.hipH * (L.long ? 0.72 : 0.55);
  inked(g, grad(g, 0, B[1], 0, B[1] + len, COAT[1], COAT[2]), () => {
    g.moveTo(A[0], A[1]);
    g.lineTo(B[0], B[1]);
    g.lineTo(B[0] - 2 - s, B[1] + len);
    g.lineTo(A[0] + 1 - s * 0.4, A[1] + len - 1);
    g.closePath();
  }, 1.4);
  line(g, 'rgba(0,0,0,.5)', 0.8, lerp(B[0], A[0], 0.4), B[1] + 2, lerp(B[0], A[0], 0.4) - s * 0.6, B[1] + len - 1);
}
// The kit over the coat, in the torso's frame (hip at 0, shoulders at -T, front +x).
function kit(g, T) {
  const has = (k) => L.kit.includes(k);
  if (has('harness')) {
    // Y straps: from both shoulders to a ring on the chest, one strap down to the belt; a pouch on the strap.
    g.lineCap = 'round';
    for (const [x0, w] of [[-O.top + 0.5, 2.2], [O.top - 0.8, 2]]) {
      g.strokeStyle = INK;
      g.lineWidth = w + 1;
      g.beginPath();
      g.moveTo(x0, -T + 0.4);
      g.lineTo(1, -T * 0.52);
      g.stroke();
      g.strokeStyle = WEB;
      g.lineWidth = w;
      g.stroke();
    }
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(1, -T * 0.52);
    g.lineTo(1.4, -2);
    g.stroke();
    g.strokeStyle = WEB;
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = '#8a8f98';
    g.lineWidth = 0.7;
    g.beginPath();
    g.arc(1, -T * 0.52, 1.1, 0, TAU);
    g.stroke();
    inked(g, '#26272c', () => g.roundRect(2.4, -T * 0.42, 2.6, 3.4, 0.6), 0.7);
  }
  if (has('rig')) {
    // A chest rig: three magazine pouches across, their flaps; a radio handset clipped high on the near side, its coiled cord.
    inked(g, WEB, () => g.roundRect(-O.bot + 1, -T * 0.62, O.bot * 2 - 0.6, T * 0.36, 1), 1);
    for (const x of [-4.4, -1.4, 1.6]) {
      inked(g, '#34363c', () => g.roundRect(x, -T * 0.6, 2.6, T * 0.3, 0.5), 0.6);
      line(g, 'rgba(255,255,255,.1)', 0.5, x + 0.3, -T * 0.52, x + 2.3, -T * 0.52);
    }
    inked(g, '#1a1b1f', () => g.roundRect(3.2, -T + 1.6, 2.4, 4.2, 0.8), 0.8);
    ell(g, '#3a3c42', 4.4, -T + 2.6, 0.7, 0.5);
    g.strokeStyle = '#0c0c0e';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 0; k <= 6; k++) g.lineTo(4.3 + Math.sin(k * 2) * 0.6, -T + 5.8 + k * 0.55);
    g.stroke();
  }
  if (has('bandolier')) {
    // Across the chest from the near shoulder to the far hip, rounds in brass loops.
    const a = [O.top - 0.4, -T + 0.6];
    const b = [-O.bot + 0.4, -3];
    g.lineCap = 'butt';
    g.strokeStyle = INK;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    g.strokeStyle = '#2a211a';
    g.lineWidth = 2.8;
    g.stroke();
    for (let k = 1; k < 7; k++) {
      const u = k / 7;
      const x = lerp(a[0], b[0], u);
      const y = lerp(a[1], b[1], u);
      ell(g, '#8a6a2e', x, y, 0.55, 1.2, -0.7);
      ell(g, '#c8a056', x - 0.1, y - 0.5, 0.35, 0.45, -0.7);
    }
  }
  if (has('knife')) {
    // A fighting knife hilt-down on the chest strap, a strap from the far shoulder.
    g.strokeStyle = INK;
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(-O.top + 0.4, -T + 0.6);
    g.lineTo(O.bot - 1, -3);
    g.stroke();
    g.strokeStyle = WEB;
    g.lineWidth = 1.8;
    g.stroke();
    g.save();
    g.translate(1.2, -T * 0.55);
    g.rotate(0.55);
    inked(g, '#141416', () => g.roundRect(-1.1, -1, 2.2, 6, 0.8), 0.8);
    inked(g, '#55575e', () => g.roundRect(-1.6, -1.6, 3.2, 0.9, 0.3), 0.5);
    inked(g, '#2a211a', () => g.roundRect(-0.8, -4.4, 1.6, 2.8, 0.5), 0.6);
    g.restore();
  }
}
function soldierTorso(g, P, r, holster) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = grad(g, 0, -T - 1, 0, 1, COAT[0], COAT[1]);
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(0,0,0,.35)', -O.bot, -T * 0.45, 3.5, T * 0.8);
  // The coat's front: a placket and its buttons, a chest pocket, the Parcademy pin over it (every man).
  line(g, 'rgba(0,0,0,.55)', 0.8, 2.4, -T + 1, 2.8, 0);
  for (const y of [-T + 4, -T + 8, -T + 12]) ell(g, L.long ? GOLD : '#55575e', 3.4, y, 0.5, 0.5);
  inked(g, '#202126', () => g.roundRect(-3.6, -T + 3.6, 3.6, 3, 0.5), 0.6);
  kit(g, T);
  if (WARM) ell(g, WARMC + '.24)', 0, 1.5, 8, 2.5);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The belt, two pouches, the holster at the hip.
  inked(g, '#121214', () => g.roundRect(-O.bot - 0.6, -3.2, O.bot * 2 + 1.2, 2.6, 0.8), 1.1);
  inked(g, '#8a8f98', () => g.roundRect(1.6, -3.4, 2, 3, 0.4), 0.6);
  for (const x of [-5.6, -2.4]) inked(g, '#25262b', () => g.roundRect(x, -3.6, 2.6, 3.4, 0.6), 0.7);
  if (holster) inked(g, '#141416', () => g.roundRect(4.4, -1.2, 2.8, 5.6, 1), 0.9);
  // The collar up behind the jaw; the kennelman's hood down round his neck instead; the scout's grey scarf.
  if (L.head === 'mask') {
    inked(g, grad(g, 0, -T - 5, 0, -T + 3, HOOD[0], HOOD[1]), () => {
      g.moveTo(-O.top - 2.6, -T + 3);
      g.quadraticCurveTo(-O.top - 4, -T - 4, -O.top + 1, -T - 4.6);
      g.quadraticCurveTo(O.top + 1, -T - 4, O.top + 1.6, -T + 1);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(255,255,255,.08)', 0.7, -O.top - 2.2, -T - 1, -O.top + 0.6, -T - 3.6);
  } else if (L.scarf) {
    inked(g, grad(g, 0, -T - 4, 0, -T + 2, '#7a7c82', '#4a4c52'), () => {
      g.moveTo(-O.top - 1.6, -T + 1.6);
      g.quadraticCurveTo(-O.top - 2.2, -T - 3.8, 0, -T - 3.6);
      g.quadraticCurveTo(O.top + 1.6, -T - 3, O.top + 1.4, -T + 1);
      g.quadraticCurveTo(0, -T + 0.4, -O.top - 1.6, -T + 1.6);
      g.closePath();
    }, 1.1);
    // Its tail hanging at the back.
    inked(g, '#55575e', () => {
      g.moveTo(-O.top - 1.2, -T);
      g.lineTo(-O.top - 2.6, -T + 6);
      g.lineTo(-O.top - 0.6, -T + 5.4);
      g.closePath();
    }, 0.9);
  } else {
    inked(g, COAT[2], () => {
      g.moveTo(-O.top - 1.4, -T + 2);
      g.lineTo(-O.top - 2, -T - 4.4);
      g.lineTo(O.top - 0.6, -T - 3);
      g.lineTo(O.top + 1.4, -T + 0.8);
      g.closePath();
    }, 1.2);
    if (L.kit.includes('harness')) {
      // The corporal's grey neck gaiter pulled down under the collar.
      inked(g, '#4a4c52', () => g.roundRect(-O.top - 0.6, -T - 2.4, O.top * 2 + 1, 2.2, 1), 0.8);
    }
  }
  g.restore();
}
function soldierLeg(g, P, r, i) {
  const L0 = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L0.j, L0.e], near);
  tube(g, r.hips[i], L0.j, 5, near ? PANTS : PANTS_FAR, 2.2);
  band(g, L0, 0, 0.7, LEG_W - 0.2, near ? PANTS : PANTS_FAR);
  // The breacher's knee pad.
  if (L.knee) {
    inked(g, near ? '#1a1b1f' : '#111215', () => g.ellipse(L0.j[0] + 0.6, L0.j[1], 2.4, 2.8, 0, 0, TAU), 0.9);
    if (near) ell(g, 'rgba(255,255,255,.12)', L0.j[0] + 1.1, L0.j[1] - 1, 1, 0.8);
  }
  shoe(g, L0.e, P.feet[i].ang || 0, near);
}
// What each carries on his back, drawn behind everything so it shows in silhouette at fight size (/rate round 3: the chest kit hides
// under the near arm): the corporal's radio and its whip antenna, the breacher's pry bar, the kennelman's chain leash, the scout's
// bedroll. The trooper and the sergeant carry nothing there.
function backKit(g, P, r) {
  const T = O.torso;
  const k = L.kit[0];
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  if (k === 'harness') {
    // The whip leans back clear of the head (round 4: straight up it hid behind it).
    line(g, INK, 1.6, -O.bot - 3, -T + 3, -O.bot - 14, -T - 13);
    line(g, '#4a4d54', 0.7, -O.bot - 3, -T + 3, -O.bot - 14, -T - 13);
    ell(g, INK, -O.bot - 14, -T - 13, 0.9, 0.9);
    inked(g, '#2e3035', () => g.roundRect(-O.bot - 4.6, -T + 2.6, 5.8, 9.4, 1.2), 1.1);
    line(g, 'rgba(255,255,255,.12)', 0.6, -O.bot - 4, -T + 4, -O.bot + 0.4, -T + 4);
    ell(g, '#6a6e76', -O.bot - 2.6, -T + 6, 0.7, 0.7);
    ell(g, '#6a6e76', -O.bot - 2.6, -T + 8.4, 0.7, 0.7);
  }
  if (k === 'rig') {
    // Slung across the back, its claw over the far shoulder, its pick below the coat's back hem.
    const a = [-O.bot + 1, 4];
    const b = [-O.bot - 10, -T - 4];
    line(g, INK, 2.8, a[0], a[1], b[0], b[1]);
    line(g, '#5a5e66', 1.6, a[0], a[1], b[0], b[1]);
    line(g, 'rgba(255,255,255,.2)', 0.5, a[0] + 0.3, a[1] - 0.6, b[0] + 0.3, b[1] - 0.4);
    inked(g, '#4a4d54', () => {
      g.moveTo(b[0] - 0.6, b[1] + 1);
      g.lineTo(b[0] - 2.4, b[1] - 2.4);
      g.lineTo(b[0] + 0.2, b[1] - 1.4);
      g.lineTo(b[0] + 2.6, b[1] - 2.2);
      g.lineTo(b[0] + 1.2, b[1] + 1.4);
      g.closePath();
    }, 0.8);
    inked(g, '#4a4d54', () => {
      g.moveTo(a[0] + 0.6, a[1] - 0.6);
      g.lineTo(a[0] - 2.6, a[1] + 1.8);
      g.lineTo(a[0] - 0.4, a[1] + 1.2);
      g.closePath();
    }, 0.8);
  }
  if (k === 'bandolier') {
    // A chain leash coiled at the back of the belt, a loop hanging below the hem, its leather handle.
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(-O.bot - 0.6, 2.4, 2.4, 4.6, 0.25, 0, TAU);
    g.stroke();
    g.strokeStyle = '#8a8f98';
    g.lineWidth = 0.9;
    g.setLineDash([1, 0.7]);
    g.stroke();
    g.setLineDash([]);
    inked(g, '#3a2a1c', () => g.roundRect(-O.bot - 2.6, -3.6, 2.4, 3.6, 0.8), 0.8);
  }
  if (k === 'knife') {
    // The bedroll, rolled grey wool strapped across the top of the back.
    g.save();
    g.translate(-O.bot - 1.8, -T + 4.4);
    g.rotate(1.25);
    inked(g, grad(g, 0, -3.2, 0, 3.2, '#74767c', '#44464c'), () => g.roundRect(-4.4, -3.2, 8.8, 6.4, 3.2), 1.1);
    ell(g, '#3a3c42', -4.2, 0, 1.2, 2.6);
    line(g, '#1a1b1f', 1.2, -1.6, -3.2, -1.6, 3.2);
    line(g, '#1a1b1f', 1.2, 2, -3.2, 2, 3.2);
    g.restore();
  }
  g.restore();
}
function soldierBack(g, P, r, t, look) {
  const hs = P.hands || [];
  backKit(g, P, r);
  limb(g, ARM_W, [r.fS, r.farArm.j, r.farArm.e], false);
  tube(g, r.fS, r.farArm.j, 5, FAR, 2.4);
  band(g, r.farArm, 0.5, 0.88, ARM_W, FAR);
  hand(g, r.farArm.e, HAND * 0.94, hs[1] || 'fist', angOf(r.farArm.j, r.farArm.e), false);
  soldierLeg(g, P, r, 1);
  soldierLeg(g, P, r, 0);
  skirt(g, P, r);
  soldierTorso(g, P, r, look.holster);
}
// The near arm: the sleeve, the armband in team colour over the upper arm; the sergeant's gold-edged shoulder board (round 1 of /rate:
// gold bars and a lanyard over the armband read as a yellow scribble, cut).
function soldierFront(g, r, shape) {
  limb(g, ARM_W, [r.nS, r.nearArm.j, r.nearArm.e], true);
  tube(g, r.nS, r.nearArm.j, 5, COAT[1], 2.4);
  band(g, r.nearArm, 0.5, 0.88, ARM_W, COAT[1]);
  const A = { j: r.nS, e: r.nearArm.j };
  band(g, A, 0.45, 0.8, ARM_W + 2, SCARF);
  band(g, A, 0.55, 0.62, ARM_W + 2, SCARF_DARK);
  // Parcademy's mark on every armband (/rate rounds 1-2: on the chest the arm hid it, on the collar the head did).
  const m = [lerp(A.j[0], A.e[0], 0.62), lerp(A.j[1], A.e[1], 0.62)];
  g.save();
  g.translate(m[0], m[1]);
  g.rotate(angOf(A.j, A.e) - Math.PI / 2);
  pin(g, 0, 0, 0.82);
  g.restore();
  if (L.kit.includes('boards')) {
    band(g, A, 0.0, 0.24, ARM_W + 1.2, GOLD);
    band(g, A, 0.02, 0.22, 1, GOLD_LIT);
  }
  hand(g, r.nearArm.e, HAND, shape, angOf(r.nearArm.j, r.nearArm.e), true);
}

// One config per look, so each look's sprites are cached under its own id.
const SOLDIER_CS = LOOKS.map((_, k) => ({ id: k ? `so${k}` : 'so', back: soldierBack, front: soldierFront, head: soldierHead }));
// Films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function soldierBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  const k = lookOf(o);
  g.save();
  g.scale(BUFF, BUFF);
  withLook(k, () => sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, SOLDIER_CS[k]));
  g.restore();
}
// In a fight (Nov 30, Adrian: Area 14's lookouts and guards are Parcademy soldiers): stamped from the sprite cache like every road foe.
export function stampSoldier(g, o, look, gun) {
  init();
  const k = lookOf(o);
  g.save();
  g.scale(BUFF, BUFF);
  withLook(k, () => stampSniper(g, o, { ...look, cape: 'none' }, gun, SOLDIER_CS[k]));
  g.restore();
}
