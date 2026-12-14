// Aquilles, redrawn (Dec 12, Adrian: "a spartan hero, reference Achilles ... intimidating and really a good warrior ... full
// reconstruction"; his picks: a closed bronze helm with a crest, a bronze muscle cuirass and a cloak, the shield in his team's colour, the
// spear no longer a gun). On the Sniper's body (sniper.js), a size up. The helm closed round his face, his eyes (the shared drawFace) in a
// T-shaped opening under a brow that dips to the nose guard; a black horsehair crest front to back, its tail down his back; his long gold
// hair out from under the nape. A bronze cuirass with the chest and stomach worked in it, a rolled rim, leather straps (pteruges) under it,
// a crimson cloak pinned at the near shoulder with a bronze disc; bare arms with bronze bracers and a gold band, black leather hand wraps;
// bronze greaves, black sandal boots. His spear (ash shaft, leaf blade, butt spike) slung across his back, and his shield (`aspis`: a wide
// bronze rim, the bowl painted in his team's colour, a bronze Λ) over it until the guard goes up (`skin`). On springs in a fight (`under`,
// `over`): the cloak, the crest's tail, three locks of hair, the straps. Portraits and films draw them still (`STAMP`). Every shape, colour
// and number here is mine, unseen.
import { O, SCARF, WARM, WARMC, TAU, INK, GOLD, clamp, lerp, add, inked, limb, hand, shoe, tube, drawFace, angOf, stampSniper, sniperBody } from './sniper.js';
import { swayer, downIn, bend, chain } from './springs.js';
import { AQUILLES } from './sim.js';

export const BUFF = 1.12;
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
const BRONZE = ['#fff0b8', '#e8ad58', '#a86a2a', '#5a3210'];
const BR_DARK = 'rgba(70,34,6,.6)';
const BR_LIGHT = 'rgba(255,240,200,.6)';
const SKIN = ['#f2bf8e', '#cf8a58', '#8e5230'];
const SKIN_FAR = '#a8683e';
const CLOAK = ['#a8242a', '#6e1218', '#3e080c'];
const CREST = ['#3a2620', '#1a0f0c', '#080505'];
const HAIR = ['#f6dc8e', '#d6a446', '#8e5c1a'];
const STRAP = ['#6a3c1e', '#3e2210'];
let ARM_W, LEG_W, HAND;
const init = () => {
  if (ARM_W) return;
  ARM_W = O.limbW + 0.9;
  LEG_W = O.limbW + 1.1;
  HAND = O.handR * 1.1;
};
// Films and portraits: the live parts drawn still, at rest.
let STAMP = false;

// A band round a limb, from u0 to u1 of the way from j to e.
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
  // The light down one side: bronze shines, skin glows a little.
  if (shine) {
    const n = angOf(a, b) - Math.PI / 2;
    const o = [Math.cos(n) * w * 0.24, Math.sin(n) * w * 0.24];
    line(g, shine, w * 0.22, a[0] + o[0], a[1] + o[1], b[0] + o[0], b[1] + o[1]);
  }
}

// ---------- The shield ----------
// The aspis, face on (sx squashes it: the slung view, and the raised one a little, turned to its holder). depth: the rim's thickness seen
// past the face on the side toward its holder, so the raised shield reads as a solid disc and not a sticker. Revamp (Dec 14, Adrian:
// "fix the shield itself ... upgrade all of this hero ... textures"; every shape and colour mine, unseen): a beaten bronze rim, round
// like a rolled lip, hammer marks and domed rivets; the bowl painted in col, domed, with a soft sheen and the rim's shadow inside its lip;
// a raised bronze Λ, bevelled, casting onto the paint; a little honest wear. Light from the upper front (upper right), as the helm's.
const tint = (hex, k) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  return '#' + [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(clamp(k >= 1 ? v + (255 - v) * (k - 1) : v * k, 0, 255)).toString(16).padStart(2, '0');
  }).join('');
};
const darker = (hex, k) => tint(hex, k);
// A fixed scatter, the same every time it's baked.
const jit = (i, k = 0) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 * 0.5 + 0.5;
const softDab = (g, x, y, rx, ry, rot, rgb, a) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(1, ry / rx);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  f.addColorStop(0, `rgba(${rgb},${a})`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, rx, 0, TAU);
  g.fill();
  g.restore();
};
// The Λ's two legs, bowed a hair with the dome.
const lambda = (g, r, dx = 0, dy = 0) => {
  g.beginPath();
  g.moveTo(-r * 0.41 + dx, r * 0.45 + dy);
  g.quadraticCurveTo(-r * 0.24 + dx, -r * 0.02 + dy, 0 + dx, -r * 0.49 + dy);
  g.quadraticCurveTo(r * 0.24 + dx, -r * 0.02 + dy, r * 0.41 + dx, r * 0.45 + dy);
};
export function aspis(g, x, y, r, col, sx = 1, depth = 0) {
  g.save();
  g.translate(x, y);
  g.scale(sx, 1);
  const lw = 1 / Math.max(0.5, sx);
  g.lineJoin = 'round';
  // The rim's edge, turned to its holder: dark bronze, lit along its top.
  if (depth) {
    inked(g, grad(g, -r - depth, 0, -r * 0.4, 0, '#3e2008', BRONZE[3], BRONZE[2]), () => {
      g.arc(-depth, 0, r, Math.PI * 0.5, Math.PI * 1.5);
      g.arc(0, 0, r, Math.PI * 1.5, Math.PI * 0.5, true);
      g.closePath();
    }, 2.2 * lw);
    g.strokeStyle = 'rgba(255,226,160,.45)';
    g.lineWidth = r * 0.035;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(-depth * 0.5, 0, r * 0.985, Math.PI * 1.18, Math.PI * 1.42);
    g.stroke();
  }
  // The rim, beaten bronze: light across the upper front, falling to dark low behind.
  const rim = g.createLinearGradient(r * 0.75, -r * 0.85, -r * 0.7, r * 0.85);
  rim.addColorStop(0, '#fff0b8');
  rim.addColorStop(0.22, '#eab25c');
  rim.addColorStop(0.58, '#b0702e');
  rim.addColorStop(1, '#552e0e');
  inked(g, rim, () => g.arc(0, 0, r, 0, TAU), 2.2 * lw);
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.arc(0, 0, r * 0.78, 0, TAU, true);
  g.clip();
  // Rolled like a lip: dark at both edges, a soft light down its crown.
  const roll = g.createRadialGradient(0, 0, r * 0.78, 0, 0, r);
  roll.addColorStop(0, 'rgba(50,24,4,.45)');
  roll.addColorStop(0.3, 'rgba(255,236,190,.12)');
  roll.addColorStop(0.55, 'rgba(255,236,190,0)');
  roll.addColorStop(1, 'rgba(40,18,2,.42)');
  g.fillStyle = roll;
  g.fillRect(-r, -r, r * 2, r * 2);
  // Hammer marks round it: small soft dabs, light and dark, each along the rim.
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU + (jit(i) - 0.5) * 0.12;
    const rr = r * (0.83 + jit(i, 1) * 0.13);
    const lit = jit(i, 2) > 0.5;
    softDab(g, Math.cos(a) * rr, Math.sin(a) * rr, r * 0.07, r * 0.04, a + Math.PI / 2, lit ? '255,240,200' : '60,28,6', lit ? 0.22 : 0.2);
  }
  g.restore();
  // Domed rivets, each with its shadow below behind and a pin of light.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.11;
    const px = Math.cos(a) * r * 0.89;
    const py = Math.sin(a) * r * 0.89;
    softDab(g, px - r * 0.012, py + r * 0.02, r * 0.05, r * 0.045, 0, '40,18,2', 0.6);
    const rv = g.createRadialGradient(px + r * 0.012, py - r * 0.014, 0, px, py, r * 0.034);
    rv.addColorStop(0, '#fff3cc');
    rv.addColorStop(0.45, '#d89a4c');
    rv.addColorStop(1, '#6a3c14');
    g.fillStyle = rv;
    g.beginPath();
    g.arc(px, py, r * 0.032, 0, TAU);
    g.fill();
  }
  // The rim's catch-lights: its outer crown across the upper front, and the inner lip's reflected light low behind.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,250,226,.5)';
  g.lineWidth = r * 0.03;
  g.beginPath();
  g.arc(0, 0, r * 0.955, -Math.PI * 0.42, -Math.PI * 0.12);
  g.stroke();
  g.strokeStyle = 'rgba(255,250,226,.3)';
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.arc(0, 0, r * 0.95, -Math.PI * 0.4, -Math.PI * 0.16);
  g.stroke();
  g.strokeStyle = 'rgba(255,214,150,.32)';
  g.lineWidth = r * 0.022;
  g.beginPath();
  g.arc(0, 0, r * 0.8, Math.PI * 0.58, Math.PI * 0.98);
  g.stroke();
  // The bowl, domed and painted: lit high on the front, deep low behind.
  const bowl = g.createRadialGradient(r * 0.26, -r * 0.3, r * 0.04, -r * 0.08, r * 0.08, r * 0.86);
  bowl.addColorStop(0, tint(col, 1.22));
  bowl.addColorStop(0.38, col);
  bowl.addColorStop(0.78, darker(col, 0.6));
  bowl.addColorStop(1, darker(col, 0.42));
  inked(g, bowl, () => g.arc(0, 0, r * 0.78, 0, TAU), 1.3 * lw);
  g.save();
  g.beginPath();
  g.arc(0, 0, r * 0.78, 0, TAU);
  g.clip();
  // The rim's shadow inside its lip, on the lit side, and a little light thrown back up into the low side.
  for (const [w, a] of [[0.16, 0.12], [0.09, 0.16], [0.04, 0.2]]) {
    g.strokeStyle = `rgba(14,8,24,${a})`;
    g.lineWidth = r * w;
    g.beginPath();
    g.arc(0, 0, r * 0.78, -Math.PI * 0.62, Math.PI * 0.12);
    g.stroke();
  }
  softDab(g, -r * 0.46, r * 0.5, r * 0.4, r * 0.2, -0.7, '255,255,255', 0.08);
  // Paint worn thin at the lip, bronze showing through here and there.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + jit(i, 3) * 0.6;
    softDab(g, Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, r * (0.05 + jit(i, 4) * 0.05), r * 0.022, a + Math.PI / 2, '196,138,70', 0.5);
  }
  // The sheen: a broad soft light on the dome, no hard edge.
  softDab(g, r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.62, '255,255,255', 0.26);
  softDab(g, r * 0.36, -r * 0.4, r * 0.14, r * 0.07, -0.62, '255,255,255', 0.3);
  // The Λ's shadow on the paint, low behind it.
  lambda(g, r, -r * 0.035, r * 0.045);
  g.lineCap = 'butt';
  g.strokeStyle = 'rgba(8,6,20,.32)';
  g.lineWidth = r * 0.2;
  g.stroke();
  g.restore();
  // The Λ, raised bronze: ink, the bar, its shaded and lit bevels.
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
  lambda(g, r);
  g.strokeStyle = INK;
  g.lineWidth = r * 0.22;
  g.stroke();
  lambda(g, r);
  g.strokeStyle = grad(g, r * 0.3, -r * 0.5, -r * 0.3, r * 0.5, '#ffe7a6', '#d8963e', '#8a5420');
  g.lineWidth = r * 0.15;
  g.stroke();
  lambda(g, r, -r * 0.026, r * 0.02);
  g.strokeStyle = 'rgba(70,32,6,.55)';
  g.lineWidth = r * 0.04;
  g.stroke();
  lambda(g, r, r * 0.026, -r * 0.02);
  g.strokeStyle = 'rgba(255,246,214,.42)';
  g.lineWidth = r * 0.03;
  g.stroke();
  softDab(g, r * 0.02, -r * 0.42, r * 0.07, r * 0.05, 0, '255,250,230', 0.7);
  g.lineJoin = 'round';
  // Honest wear: one old scratch through the paint, and a small old dent low behind.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,226,170,.38)';
  g.lineWidth = r * 0.018;
  g.beginPath();
  g.moveTo(r * 0.16, r * 0.52);
  g.quadraticCurveTo(r * 0.32, r * 0.44, r * 0.46, r * 0.28);
  g.stroke();
  softDab(g, -r * 0.44, -r * 0.16, r * 0.07, r * 0.06, 0, '20,10,30', 0.35);
  softDab(g, -r * 0.47, -r * 0.13, r * 0.035, r * 0.025, 0, '255,255,255', 0.25);
  g.restore();
}

// The guard worn down (Dec 14, the nerf: Adrian, "4 is damaged, 2 is broken, and 0 is gone"). Drawn over aspis at the same centre, size
// and squash, on its own canvas (it cuts the shield away where a piece is gone), and only inside the shield. Revamp (Dec 14, later; mine):
// a round's mark is a pushed-in dimple, its paint flaked off to dull bronze round it, not a hole with legs; one fine crack at 4 left. At 2
// left: soot, three more dimples, two more cracks, a fracture right across with its two faces, and a piece of the rim gone.
const WEAR_DENTS = [[0.36, -0.14, 0.1], [-0.16, 0.42, 0.085], [0.5, 0.32, 0.065]];
const WEAR_DENTS2 = [[-0.5, 0.06, 0.09], [0.08, -0.55, 0.075], [-0.24, -0.04, 0.065]];
const WEAR_CRACKS = [[[0.36, -0.14], [0.42, -0.27], [0.47, -0.33], [0.53, -0.47], [0.6, -0.56]]];
const WEAR_CRACKS2 = [
  [[-0.16, 0.42], [-0.23, 0.5], [-0.26, 0.6], [-0.34, 0.7]],
  [[-0.5, 0.06], [-0.6, -0.04], [-0.66, -0.17], [-0.76, -0.24]],
  [[0.5, 0.32], [0.57, 0.41], [0.6, 0.52]],
];
// The fracture, rim to rim, a little jagged and never straight.
const WEAR_SPLIT = [[-0.62, -0.7], [-0.5, -0.56], [-0.42, -0.5], [-0.33, -0.32], [-0.2, -0.24], [-0.1, -0.12], [0.05, 0.04], [0.1, 0.18], [0.21, 0.26], [0.28, 0.34], [0.33, 0.47], [0.43, 0.58], [0.47, 0.73], [0.56, 0.86]];
// The piece out of the rim, upper right: its torn edge (inside to the cut) then round outside the shield.
const WEAR_GONE = [[1.3, -0.75], [0.72, -0.75], [0.6, -0.6], [0.64, -0.47], [0.54, -0.36], [0.63, -0.24], [0.58, -0.1], [0.7, -0.02], [0.82, 0.1], [1.3, 0.16]];
const jagPath = (g, pts, r, dx = 0, dy = 0) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x * r + dx, y * r + dy) : g.moveTo(x * r + dx, y * r + dy)));
};
function wearCrack(g, pts, r, w) {
  g.lineJoin = 'miter';
  g.lineCap = 'round';
  // A fine dark line, and its lower lip just catching the light.
  jagPath(g, pts, r, -r * 0.012, r * 0.016);
  g.strokeStyle = 'rgba(255,226,170,.32)';
  g.lineWidth = r * 0.014 * w;
  g.stroke();
  jagPath(g, pts, r);
  g.strokeStyle = 'rgba(16,8,4,.85)';
  g.lineWidth = r * 0.017 * w;
  g.stroke();
}
function wearDent(g, x, y, s, r, i) {
  x *= r;
  y *= r;
  s *= r;
  // The paint flaked off round it to dull bronze, a ragged patch (no two alike) with a thin dark paint edge.
  g.beginPath();
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU + (jit(k, i + 5) - 0.5) * 0.35;
    const q = 0.85 + 0.6 * jit(k, i + 7) * jit(k + 3, i + 9);
    const px = x + Math.cos(a) * s * q;
    const py = y + Math.sin(a) * s * q * 0.9;
    k ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath();
  g.fillStyle = grad(g, x + s, y - s, x - s, y + s, 'rgba(226,174,104,.9)', 'rgba(170,112,52,.9)', 'rgba(110,68,26,.9)');
  g.fill();
  g.strokeStyle = 'rgba(14,8,20,.28)';
  g.lineWidth = r * 0.008;
  g.stroke();
  // The dimple: its upper front wall in shadow (it faces away from the light), its lower back wall lit, a bright scuff at its floor.
  softDab(g, x + s * 0.2, y - s * 0.2, s * 0.7, s * 0.6, -0.7, '34,14,2', 0.7);
  softDab(g, x - s * 0.36, y + s * 0.36, s * 0.42, s * 0.2, -0.75, '255,238,200', 0.6);
  softDab(g, x - s * 0.05, y + s * 0.04, s * 0.16, s * 0.12, -0.7, '255,244,220', 0.5);
  // Flecks of paint knocked off nearby.
  for (let k = 0; k < 3; k++) {
    const a = jit(k, i + 11) * TAU;
    const d = s * (1.5 + jit(k, i + 13) * 0.6);
    softDab(g, x + Math.cos(a) * d, y + Math.sin(a) * d, s * 0.2, s * 0.14, a, '200,146,80', 0.85);
  }
}
export function aspisWear(g, x, y, r, stage, sx = 1) {
  if (!(stage > 0)) return;
  g.save();
  g.translate(x, y);
  g.scale(sx, 1);
  g.globalCompositeOperation = 'source-atop';
  if (stage > 1) {
    // Soot over the whole face, heaviest at the middle where it took most.
    const s = g.createRadialGradient(r * 0.1, r * 0.05, r * 0.05, 0, 0, r * 1.05);
    s.addColorStop(0, 'rgba(24,12,4,.32)');
    s.addColorStop(1, 'rgba(24,12,4,.04)');
    g.fillStyle = s;
    g.fillRect(-r * 1.3, -r * 1.1, r * 2.4, r * 2.2);
  }
  // A nick in the rim, low behind: bright bare metal in a dark notch.
  softDab(g, -r * 0.66, r * 0.6, r * 0.09, r * 0.05, -0.75, '30,14,4', 0.85);
  softDab(g, -r * 0.69, r * 0.57, r * 0.05, r * 0.022, -0.75, '255,236,190', 0.75);
  WEAR_DENTS.forEach(([dx, dy, ds], i) => wearDent(g, dx, dy, ds, r, i));
  if (stage > 1) WEAR_DENTS2.forEach(([dx, dy, ds], i) => wearDent(g, dx, dy, ds, r, i + 3));
  for (const c of WEAR_CRACKS) wearCrack(g, c, r, stage > 1 ? 1.2 : 0.9);
  if (stage > 1) {
    for (const c of WEAR_CRACKS2) wearCrack(g, c, r, 1);
    // The fracture: a dark gap, its far face lit bronze on one side and its near face in shadow on the other, so it reads as split through.
    g.lineJoin = 'miter';
    jagPath(g, WEAR_SPLIT, r);
    g.strokeStyle = 'rgba(10,6,3,.92)';
    g.lineWidth = r * 0.065;
    g.stroke();
    jagPath(g, WEAR_SPLIT, r, r * 0.032, r * 0.024);
    g.strokeStyle = 'rgba(204,144,72,.75)';
    g.lineWidth = r * 0.018;
    g.stroke();
    jagPath(g, WEAR_SPLIT, r, -r * 0.032, -r * 0.024);
    g.strokeStyle = 'rgba(40,20,6,.6)';
    g.lineWidth = r * 0.022;
    g.stroke();
    // The piece out of the rim: cut away, then its torn edge shows the metal's thickness, lit along the top.
    // (In device pixels: the cut is made with no transform set, which every canvas does the same.)
    const m = g.getTransform();
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    for (const [i, [px, py]] of WEAR_GONE.entries()) {
      const qx = px * r;
      const qy = py * r;
      g[i ? 'lineTo' : 'moveTo'](m.a * qx + m.c * qy + m.e, m.b * qx + m.d * qy + m.f);
    }
    g.closePath();
    g.fill();
    g.restore();
    g.globalCompositeOperation = 'source-atop';
    const edge = WEAR_GONE.slice(1, -1);
    jagPath(g, edge, r);
    g.strokeStyle = '#8a5622';
    g.lineWidth = r * 0.11;
    g.stroke();
    jagPath(g, edge, r, -r * 0.03, r * 0.01);
    g.strokeStyle = 'rgba(255,228,170,.7)';
    g.lineWidth = r * 0.026;
    g.stroke();
    jagPath(g, edge, r);
    g.strokeStyle = INK;
    g.lineWidth = r * 0.055;
    g.stroke();
  }
  g.restore();
}

// ---------- The spear ----------
// Across his back in the torso's frame: the butt spike low behind, the leaf blade high over the far shoulder.
function spear(g) {
  const a = [-12.5, 9];
  const b = [10.5, -49];
  const ang = angOf(a, b);
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // Ash shaft, its grain, a leather grip.
  inked(g, grad(g, 0, -1.4, 0, 1.4, '#c99a62', '#8a5a2e'), () => g.roundRect(2, -1.3, len - 2, 2.6, 1.2), 1.2);
  line(g, 'rgba(70,40,14,.45)', 0.5, 6, 0.4, len - 6, 0.2);
  inked(g, STRAP[1], () => g.roundRect(len * 0.4, -1.7, 6, 3.4, 0.8), 0.9);
  for (const u of [0.42, 0.45]) line(g, 'rgba(255,220,170,.4)', 0.5, len * u, -1.4, len * u, 1.4);
  // The butt spike (bronze, square, tapering).
  inked(g, grad(g, 0, -1.8, 0, 1.8, BRONZE[0], BRONZE[2]), () => {
    g.moveTo(3.5, -1.8);
    g.lineTo(-4.5, 0);
    g.lineTo(3.5, 1.8);
    g.closePath();
  }, 1);
  // The socket, then the leaf blade with its midrib.
  inked(g, grad(g, 0, -1.8, 0, 1.8, BRONZE[0], BRONZE[2]), () => g.roundRect(len - 1, -1.7, 4, 3.4, 0.8), 1);
  inked(g, grad(g, len, -3, len, 3, BRONZE[0], BRONZE[1], BRONZE[3]), () => {
    g.moveTo(len + 2.6, 0);
    g.quadraticCurveTo(len + 6, -3.6, len + 13.5, 0);
    g.quadraticCurveTo(len + 6, 3.6, len + 2.6, 0);
    g.closePath();
  }, 1.1);
  line(g, BR_DARK, 0.6, len + 3.4, 0.3, len + 12, 0.1);
  line(g, BR_LIGHT, 0.6, len + 4, -0.7, len + 10, -0.4);
  g.restore();
}

// ---------- Head ----------
// The helm's shell, in the head's own frame (facing right): a closed bronze helm, cheek plates down past the chin, the nape flared.
function shellPath(g, rx, ry) {
  g.moveTo(0.1 * rx, -1.05 * ry);
  g.bezierCurveTo(0.72 * rx, -1.05 * ry, 1.06 * rx, -0.6 * ry, 1.06 * rx, -0.08 * ry);
  g.bezierCurveTo(1.08 * rx, 0.42 * ry, 0.98 * rx, 0.78 * ry, 0.78 * rx, 0.98 * ry);
  g.quadraticCurveTo(0.56 * rx, 1.14 * ry, 0.3 * rx, 1.14 * ry);
  g.quadraticCurveTo(0.12 * rx, 0.98 * ry, -0.3 * rx, 0.86 * ry);
  g.quadraticCurveTo(-0.7 * rx, 0.9 * ry, -1.14 * rx, 1.12 * ry);
  g.quadraticCurveTo(-1.1 * rx, 0.6 * ry, -1.06 * rx, 0.1 * ry);
  g.bezierCurveTo(-1.06 * rx, -0.6 * ry, -0.6 * rx, -1.05 * ry, 0.1 * rx, -1.05 * ry);
  g.closePath();
}
// The T: two eye holes under a brow that dips to the nose guard, the guard hanging into it, the slot down to the chin.
function openingPath(g, rx, ry) {
  // A full Corinthian cut (Dec 12, Adrian: the narrow slits looked bad): big almond eye holes, their tops sloping down to a thin nose
  // guard, and a wide gap between the cheek plates down to the chin.
  const P = (x, y) => [x * rx, y * ry];
  g.moveTo(...P(-0.56, 0.34));
  g.quadraticCurveTo(...P(-0.34, 0.08), ...P(-0.04, 0.14));
  g.quadraticCurveTo(...P(0.1, 0.18), ...P(0.16, 0.34));
  g.lineTo(...P(0.17, 0.78));
  g.quadraticCurveTo(...P(0.22, 0.88), ...P(0.27, 0.78));
  g.lineTo(...P(0.28, 0.34));
  g.quadraticCurveTo(...P(0.36, 0.14), ...P(0.58, 0.12));
  g.quadraticCurveTo(...P(0.86, 0.12), ...P(1.0, 0.3));
  g.quadraticCurveTo(...P(0.9, 0.52), ...P(0.62, 0.58));
  g.quadraticCurveTo(...P(0.56, 0.84), ...P(0.62, 1.1));
  g.lineTo(...P(0.0, 1.0));
  g.quadraticCurveTo(...P(0.06, 0.78), ...P(-0.02, 0.6));
  g.quadraticCurveTo(...P(-0.36, 0.56), ...P(-0.56, 0.34));
  g.closePath();
}
// The crest's body along the top of the helm, on its bronze holder; its tail goes on down the back (crestTail).
function crest(g, rx, ry) {
  inked(g, grad(g, 0, -1.1 * ry, 0, -0.85 * ry, BRONZE[1], BRONZE[3]), () => {
    g.moveTo(0.46 * rx, -0.98 * ry);
    g.quadraticCurveTo(-0.2 * rx, -1.22 * ry, -0.82 * rx, -0.88 * ry);
    g.lineTo(-0.8 * rx, -0.78 * ry);
    g.quadraticCurveTo(-0.2 * rx, -1.08 * ry, 0.44 * rx, -0.86 * ry);
    g.closePath();
  }, 1);
  const path = () => {
    g.moveTo(0.5 * rx, -0.98 * ry);
    g.quadraticCurveTo(0.9 * rx, -1.4 * ry, 0.66 * rx, -1.66 * ry);
    g.bezierCurveTo(0.3 * rx, -2.12 * ry, -0.74 * rx, -2.04 * ry, -1.16 * rx, -1.42 * ry);
    g.quadraticCurveTo(-1.26 * rx, -1.08 * ry, -0.92 * rx, -0.84 * ry);
    g.quadraticCurveTo(-0.2 * rx, -1.24 * ry, 0.5 * rx, -0.98 * ry);
    g.closePath();
  };
  inked(g, grad(g, 0.3 * rx, -1.8 * ry, -0.3 * rx, -0.9 * ry, ...CREST), path, 1.5);
  // Horsehair (Dec 14 revamp, mine): dark partings and warm lit strands fanning back off the holder, no two alike, and a soft sheen along
  // its top instead of a stroke.
  g.save();
  g.beginPath();
  path();
  g.clip();
  g.lineCap = 'round';
  for (const [c, w, n, off] of [['rgba(0,0,0,.42)', 0.75, 11, 0.5], ['rgba(176,104,78,.42)', 0.55, 15, 0], ['rgba(230,170,140,.25)', 0.35, 9, 0.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const u = (i + off) / n;
      const bx = lerp(0.42, -0.84, u) * rx;
      const by = lerp(-1.0, -0.9, u) * ry - Math.sin(u * Math.PI) * 0.18 * ry;
      const reach = 0.86 + jit(i, n) * 0.22;
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx - 0.08 * rx, by - 0.5 * ry * reach, bx - (0.18 + u * 0.26) * rx, by - (0.92 - u * 0.42) * ry * reach);
    }
    g.stroke();
  }
  softDab(g, -0.1 * rx, -1.82 * ry, 0.7 * rx, 0.16 * ry, -0.1, '255,226,206', 0.28);
  softDab(g, -0.3 * rx, -1.0 * ry, 0.8 * rx, 0.12 * ry, -0.1, '0,0,0', 0.35);
  g.restore();
}
// Hung from the crest's back end and the nape: dirs per link, head frame.
function crestTail(g, rx, ry, dirs) {
  const root = [-1.06 * rx, -1.12 * ry];
  const pts = chain(root, dirs, [10, 10]);
  ribbon(g, pts, [7.4, 6, 3.4], grad(g, root[0], root[1], root[0] - 6, root[1] + 18, ...CREST), 'rgba(120,90,80,.45)');
  // Loose hairs off its end and down its length.
  g.strokeStyle = 'rgba(140,105,95,.4)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (const k of [-1.4, 0, 1.4]) {
    g.moveTo(pts[1][0] + k, pts[1][1]);
    g.quadraticCurveTo(pts[2][0] + k * 0.8, pts[2][1] - 2, pts[2][0] + k * 0.6 + dirs[1][0] * 2, pts[2][1] + dirs[1][1] * 2);
  }
  g.stroke();
}
// His hair (Dec 14 revamp, mine: the old pointed gold strips read as blades at play size): a softer, deeper gold, ending in a blunt
// rounded tip, with a few strands down it and a dark parting.
function hairLocks(g, rx, ry, dirs) {
  const root = [-1.0 * rx, 0.5 * ry];
  const pts = chain(root, dirs, [7, 7, 6]);
  ribbon(g, pts, [7.4, 6.4, 5, 2.8], grad(g, root[0], root[1], root[0] - 4, root[1] + 20, ...HAIR), 'rgba(110,66,12,.55)');
  g.lineCap = 'round';
  for (const [k, c, w] of [[-1.6, 'rgba(255,236,170,.45)', 0.5], [1.5, 'rgba(110,66,12,.4)', 0.55], [0.7, 'rgba(255,236,170,.3)', 0.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(pts[0][0] + k, pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] + k * (1 - i / pts.length), pts[i][1] - (i === pts.length - 1 ? 1.2 : 0));
    g.stroke();
  }
}
// A tapered strip through pts, widths per point: hair, the crest's tail. Inked, with one strand line down it.
function ribbon(g, pts, ws, fill, strand) {
  const L = [];
  const R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.min(i + 1, pts.length - 1)];
    const b = pts[Math.max(i - 1, 0)];
    const ang = angOf(b, a) + Math.PI / 2;
    const w = ws[i] / 2;
    L.push([p[0] + Math.cos(ang) * w, p[1] + Math.sin(ang) * w]);
    R.push([p[0] - Math.cos(ang) * w, p[1] - Math.sin(ang) * w]);
  });
  inked(g, fill, () => {
    g.moveTo(...L[0]);
    for (let i = 1; i < L.length; i++) g.quadraticCurveTo(L[i - 1][0] * 0.3 + L[i][0] * 0.7, L[i - 1][1] * 0.3 + L[i][1] * 0.7, ...L[i]);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]);
    g.closePath();
  }, 1.2);
  g.strokeStyle = strand;
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(p[0] + 0.4, p[1]);
  g.stroke();
}
function aqHead(g, face, blink, look) {
  const rx = O.headRx;
  const ry = O.headRy;
  if (!STAMP) {
    hairLocks(g, rx, ry, [[-0.45, 0.9], [-0.3, 0.95], [-0.15, 0.99]]);
    crestTail(g, rx, ry, [[-0.55, 0.84], [-0.3, 0.95]]);
  }
  // The shell, lit from the front and above.
  const f = g.createRadialGradient(0.38 * rx, -0.5 * ry, 0.5, 0, 0, 1.25 * rx);
  BRONZE.forEach((c, i) => f.addColorStop(i / 3, c));
  inked(g, f, () => shellPath(g, rx, ry), 1.7);
  g.save();
  g.beginPath();
  shellPath(g, rx, ry);
  g.clip();
  // The back of the bowl in shadow, the nape's flare darker, the lava's warmth underneath.
  ell(g, 'rgba(60,26,4,.3)', -0.9 * rx, 0.1 * ry, 0.5 * rx, 1.2 * ry);
  if (WARM) ell(g, WARMC + '.3)', 0, 1.1 * ry, 0.9 * rx, 0.25 * ry);
  // The brow ridge: raised, dipping to the nose guard.
  for (const [c, w, dy] of [[BR_DARK, 1.1, 0.04], [BR_LIGHT, 0.8, -0.04]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-0.66 * rx, (-0.08 + dy) * ry);
    g.quadraticCurveTo(-0.14 * rx, (-0.18 + dy) * ry, 0.22 * rx, (-0.02 + dy) * ry);
    g.quadraticCurveTo(0.6 * rx, (-0.2 + dy) * ry, 1.06 * rx, (-0.08 + dy) * ry);
    g.stroke();
  }
  // The cheek plate's edge, swept back to the nape; the ear's bulge; two scars on the cheek.
  curve(g, BR_DARK, 0.9, 0.56 * rx, 0.66 * ry, 0.1 * rx, 0.6 * ry, -0.5 * rx, 0.86 * ry);
  curve(g, BR_LIGHT, 0.6, 0.56 * rx, 0.6 * ry, 0.1 * rx, 0.54 * ry, -0.48 * rx, 0.8 * ry);
  ell(g, 'rgba(70,34,6,.25)', -0.42 * rx, 0.36 * ry, 0.2 * rx, 0.26 * ry);
  line(g, 'rgba(255,236,190,.55)', 0.5, 0.68 * rx, 0.74 * ry, 0.84 * rx, 0.6 * ry);
  line(g, 'rgba(255,236,190,.45)', 0.5, 0.62 * rx, 0.86 * ry, 0.74 * rx, 0.8 * ry);
  // The brow's shadow down the front of the helm: the face is hidden in it.
  const sh = g.createLinearGradient(0, 0.02 * ry, 0, 1.1 * ry);
  sh.addColorStop(0, 'rgba(40,16,2,0)');
  sh.addColorStop(0.35, 'rgba(40,16,2,.45)');
  sh.addColorStop(1, 'rgba(30,12,2,.3)');
  g.fillStyle = sh;
  g.beginPath();
  g.ellipse(0.32 * rx, 0.62 * ry, 0.9 * rx, 0.6 * ry, 0, 0, TAU);
  g.fill();
  // Rivets round the lower edge.
  for (const [x, y] of [[-0.9, 0.86], [-0.6, 0.76], [-0.3, 0.7], [0.88, 0.62]]) {
    ell(g, 'rgba(60,30,6,.6)', x * rx, y * ry + 0.3, 0.55, 0.55);
    ell(g, 'rgba(255,240,200,.9)', x * rx - 0.2, y * ry - 0.2, 0.3, 0.3);
  }
  // Beaten bronze (Dec 14 revamp, mine): soft hammer marks over the shell, a little green patina in the low hollows, and the polish as
  // a broad soft light across the dome with one hot point, not a painted stroke.
  for (let i = 0; i < 16; i++) {
    const hx = (jit(i, 21) * 2 - 1) * 0.9 * rx;
    const hy = (jit(i, 22) * 1.7 - 0.95) * ry;
    softDab(g, hx, hy, 1.5, 1.0, jit(i, 23) * 3, jit(i, 24) > 0.5 ? '255,240,200' : '70,32,6', 0.16);
  }
  softDab(g, -0.86 * rx, 0.9 * ry, 0.4 * rx, 0.16 * ry, 0.2, '92,156,132', 0.3);
  softDab(g, 0.6 * rx, 0.98 * ry, 0.24 * rx, 0.1 * ry, -0.3, '92,156,132', 0.22);
  softDab(g, 0.2 * rx, -0.66 * ry, 0.66 * rx, 0.2 * ry, -0.22, '255,250,228', 0.55);
  softDab(g, 0.6 * rx, -0.6 * ry, 0.16 * rx, 0.09 * ry, -0.6, '255,255,250', 0.85);
  g.restore();
  // Inside the T only shadow: no face, no eyes. Knocked out, the spiral eyes show in a little light (the stun rule).
  g.save();
  g.beginPath();
  openingPath(g, rx, ry);
  g.fillStyle = grad(g, 0, 0.25 * ry, 0, 1.05 * ry, '#050201', '#0c0603', '#1a0e07');
  g.fill();
  g.clip();
  const lx = look * rx * 0.1;
  if (face === 'ko' || face === 'coldKo') for (const [x, w] of [[-0.06 * rx + lx, 1], [0.46 * rx + lx, 0.86]]) {
    const e = g.createRadialGradient(x, 0.44 * ry, 0.2, x, 0.44 * ry, 3.6 * w);
    e.addColorStop(0, '#e2a676');
    e.addColorStop(0.55, '#b0703e');
    e.addColorStop(1, 'rgba(60,30,12,0)');
    g.fillStyle = e;
    g.beginPath();
    g.ellipse(x, 0.44 * ry, 3.6 * w, 3.8, 0, 0, TAU);
    g.fill();
  }
  if (face === 'ko' || face === 'coldKo') drawFace(g, face, blink, look);
  g.restore();
  g.beginPath();
  openingPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.lineJoin = 'round';
  g.stroke();
  // The nose guard's light, and the lip of bronze along each opening's lower edge.
  line(g, 'rgba(255,236,190,.4)', 0.6, 0.22 * rx, 0.36 * ry, 0.22 * rx, 0.76 * ry);
  curve(g, 'rgba(255,236,190,.35)', 0.5, 0.64 * rx, 0.62 * ry, 0.6 * rx, 0.84 * ry, 0.66 * rx, 1.04 * ry);
  curve(g, 'rgba(255,236,190,.3)', 0.5, 0.64 * rx, 0.6 * ry, 0.88 * rx, 0.54 * ry, 1.0 * rx, 0.34 * ry);
  crest(g, rx, ry);
}

// ---------- Body ----------
// In the torso's frame (hip at 0, up the torso -y, facing +x).
function cuirassPath(g, T) {
  g.moveTo(-O.bot - 0.6, 1.6);
  g.quadraticCurveTo(-O.bot - 1.6, -T * 0.5, -O.top - 1.8, -T + 0.4);
  g.quadraticCurveTo(0, -T - 2.6, O.top + 2.2, -T + 0.2);
  g.quadraticCurveTo(O.bot + 4.6, -T * 0.66, O.bot + 3.2, -T * 0.3);
  g.quadraticCurveTo(O.bot + 3.6, -2, O.bot + 1.8, 1.8);
  g.quadraticCurveTo(0, 3.4, -O.bot - 0.6, 1.6);
  g.closePath();
}
function cuirass(g) {
  const T = O.torso;
  inked(g, grad(g, O.bot + 3, -T, -O.bot, 2, ...BRONZE), () => cuirassPath(g, T), 1.7);
  g.save();
  g.beginPath();
  cuirassPath(g, T);
  g.clip();
  ell(g, 'rgba(60,26,4,.35)', -O.bot, -T * 0.4, 3.4, T * 0.8);
  if (WARM) ell(g, WARMC + '.26)', 2, 1, 8, 2.6);
  // The chest: the pectorals' lower edge, its light; the line down the middle; the stomach's rows; the navel.
  curve(g, BR_DARK, 1, -0.6, -T + 6.2, 3.6, -T + 8.4, O.bot + 4, -T * 0.42);
  curve(g, BR_LIGHT, 0.7, -0.4, -T + 5.2, 3.6, -T + 7.4, O.bot + 3.6, -T * 0.5);
  ell(g, 'rgba(255,246,214,.55)', 4.6, -T + 3.8, 2.8, 1.5, -0.2);
  line(g, BR_DARK, 0.8, 3.6, -T * 0.42, 4.2, -1.4);
  for (const y of [-5.4, -3]) {
    curve(g, BR_DARK, 0.7, 1, y, 3.6, y + 0.8, O.bot + 2.6, y - 0.2);
    curve(g, BR_LIGHT, 0.5, 1, y - 0.8, 3.6, y, O.bot + 2.4, y - 1);
  }
  ell(g, BR_DARK, 4.4, -0.6, 0.6, 0.5);
  g.restore();
  // The rolled rim at the hips, and the neck's edge.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-O.bot - 0.6, 1.6);
  g.quadraticCurveTo(0, 3.4, O.bot + 1.8, 1.8);
  g.stroke();
  g.strokeStyle = BRONZE[1];
  g.lineWidth = 1.2;
  g.stroke();
  curve(g, 'rgba(30,14,2,.7)', 1, -O.top + 0.4, -T + 0.2, 0.6, -T - 1.4, O.top + 0.8, -T + 0.4);
}
// The straps under the cuirass (pteruges): two rows of leather lappets, each strip swung back by k (radians) and fluttered by wave.
// Revamp (Dec 14, mine): square strips with bronze studs read as a belt of cartridges at play size, so they are soft leather tongues now,
// narrow under the rim and rounded at the foot, no two the same length, stitched round, the back row darker, no studs.
const LAPPET = [['#7a4a26', '#4e2c14'], ['#5a3418', '#341c0a']];
function straps(g, k, wave, t) {
  for (const [row, len] of [[0, 8.4], [1, 6.8]]) {
    const [lit, dark] = LAPPET[row ? 0 : 1];
    for (let i = 0; i < 6; i++) {
      const x = lerp(-O.bot - 0.2, O.bot + 1.6, (i + row * 0.5) / 6);
      const a = k * (1 + i * 0.05) + Math.sin(t * 0.02 + i * 1.9 + row) * wave * 0.12;
      const L = len * (0.9 + 0.16 * (((i * 7 + row * 3) % 4) / 3));
      g.save();
      g.translate(x, 1.6 + row * 0.6);
      g.rotate(a);
      const w0 = 1.2;
      const w1 = 1.55;
      const path = () => {
        g.moveTo(-w0, 0);
        g.quadraticCurveTo(-w1 - 0.1, L * 0.55, -w1, L - 1.3);
        g.quadraticCurveTo(-w1 + 0.15, L + 0.45, 0, L + 0.5);
        g.quadraticCurveTo(w1 - 0.15, L + 0.45, w1, L - 1.3);
        g.quadraticCurveTo(w1 + 0.1, L * 0.55, w0, 0);
        g.closePath();
      };
      inked(g, grad(g, -w1, 0, w1, 0, lit, dark), path, 0.8);
      g.save();
      g.beginPath();
      path();
      g.clip();
      // Tucked up under the rim, so dark at the top; a soft light down one side; the stitching round its edge.
      g.fillStyle = grad(g, 0, 0, 0, L * 0.45, 'rgba(10,4,0,.55)', 'rgba(10,4,0,0)');
      g.fillRect(-w1 - 1, 0, w1 * 2 + 2, L * 0.45);
      line(g, 'rgba(255,214,160,.16)', 0.7, -0.5, L * 0.25, -0.65, L - 0.8);
      g.restore();
      g.setLineDash([0.45, 0.6]);
      g.strokeStyle = 'rgba(232,196,140,.5)';
      g.lineWidth = 0.3;
      g.beginPath();
      g.moveTo(-w1 + 0.55, L * 0.35);
      g.quadraticCurveTo(-w1 + 0.5, L - 0.2, 0, L - 0.2);
      g.quadraticCurveTo(w1 - 0.5, L - 0.2, w1 - 0.55, L * 0.35);
      g.stroke();
      g.setLineDash([]);
      g.restore();
    }
  }
}
// The cloak hung from the back of the shoulders (0, 0), falling along +y; wave flutters its hem.
const CLOAK_LEN = 26;
const CLOAK_AT = (r) => add(r.sh, r.R(-O.top * 0.7, -1.4));
function cloak(g, wave, t) {
  const hem = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u, i) => [lerp(-14 - wave, 6, u), CLOAK_LEN - u * 3 + Math.sin(t * 0.016 + i * 2.2) * wave]);
  const path = () => {
    g.moveTo(-1.6, -1.6);
    g.quadraticCurveTo(-11 - wave * 0.6, CLOAK_LEN * 0.45, hem[0][0], hem[0][1]);
    for (const p of hem) g.lineTo(p[0], p[1]);
    g.quadraticCurveTo(7, CLOAK_LEN * 0.5, 6.6, -1.8);
    g.quadraticCurveTo(2.6, -3.4, -1.6, -1.6);
    g.closePath();
  };
  inked(g, grad(g, 0, 0, 0, CLOAK_LEN, ...CLOAK), path, 1.6);
  g.save();
  g.beginPath();
  path();
  g.clip();
  // The lining along the back edge, long folds, the hem's weight.
  g.fillStyle = 'rgba(30,4,6,.55)';
  g.beginPath();
  g.moveTo(-1.6, 2);
  g.quadraticCurveTo(-8 - wave * 0.6, CLOAK_LEN * 0.5, hem[0][0] + 0.4, hem[0][1]);
  g.lineTo(hem[0][0] + 2.6, hem[0][1] - 0.6);
  g.quadraticCurveTo(-3, CLOAK_LEN * 0.5, 0.2, 2);
  g.fill();
  for (const [x0, x1] of [[1.2, -1.4], [4, 3.6]]) {
    curve(g, 'rgba(30,4,6,.5)', 1, x0, 1, x0 - 1.4, CLOAK_LEN * 0.5, x1 - wave * 0.5, CLOAK_LEN - 2);
    curve(g, 'rgba(255,150,140,.16)', 0.7, x0 + 1, 1.4, x0 - 0.3, CLOAK_LEN * 0.5, x1 + 1 - wave * 0.5, CLOAK_LEN - 2.6);
  }
  line(g, 'rgba(20,2,4,.4)', 1.4, hem[0][0], hem[0][1] - 1.2, hem[5][0], hem[5][1] - 1.2);
  if (WARM) ell(g, WARMC + '.2)', 0, CLOAK_LEN - 1, 8, 1.8);
  g.restore();
}
function aqTorso(g, P, r, look) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  cuirass(g);
  if (!STAMP) straps(g, 0.08 + clamp((P.vx || 0) * 0.02, 0, 0.3), 0, 0);
  // The cloak over the far shoulder and across the top, pinned at the near shoulder with a bronze disc.
  inked(g, CLOAK[1], () => {
    g.moveTo(-O.top - 2.6, -T + 3.4);
    g.quadraticCurveTo(-O.top - 1.4, -T - 2, 0, -T - 2.2);
    g.quadraticCurveTo(O.top + 1.6, -T - 1.6, O.top + 2.4, -T + 1.2);
    g.quadraticCurveTo(0, -T - 0.4, -O.top - 2.6, -T + 3.4);
    g.closePath();
  }, 1.2);
  inked(g, grad(g, O.top, -T - 1, O.top + 3, -T + 3, BRONZE[0], BRONZE[2]), () => g.arc(O.top + 2, -T + 0.8, 1.9, 0, TAU), 0.9);
  ell(g, 'rgba(60,26,4,.6)', O.top + 2, -T + 0.8, 0.7, 0.7);
  // The pistol rides at the hip when it isn't in his hand.
  if (look.holster) {
    g.save();
    g.translate(-1, 0.6);
    g.rotate(0.25);
    inked(g, '#1a1612', () => g.roundRect(-1.4, -1, 3, 5.6, 1), 0.9);
    g.restore();
  }
  g.restore();
}
function aqLeg(g, P, r, i) {
  const L = r.legs[i];
  const near = i === 0;
  limb(g, LEG_W, [r.hips[i], L.j, L.e], near);
  // Bare thigh, the greave from the knee to the ankle with its knee boss, the sandal boot.
  tube(g, r.hips[i], L.j, Math.hypot(L.j[0] - r.hips[i][0], L.j[1] - r.hips[i][1]), near ? SKIN[1] : SKIN_FAR, 2);
  shoe(g, L.e, P.feet[i].ang || 0, near);
  band(g, L, 0.05, 0.86, LEG_W + 1.2, near ? BRONZE[1] : BRONZE[2], near ? BR_LIGHT : null);
  inked(g, near ? BRONZE[1] : BRONZE[2], () => g.ellipse(L.j[0] + 0.4, L.j[1], 2.4, 2, 0, 0, TAU), 0.9);
  if (near) ell(g, BR_LIGHT, L.j[0] + 0.9, L.j[1] - 0.6, 0.9, 0.6);
  band(g, L, 0.88, 0.98, LEG_W + 0.2, STRAP[1]);
}
// An arm: bare, a gold band high on it, a bronze bracer on the forearm, the hand in black leather wraps.
function aqArm(g, S, A, near, shape) {
  limb(g, ARM_W, [S, A.j, A.e], near);
  tube(g, S, A.j, Math.hypot(A.j[0] - S[0], A.j[1] - S[1]), near ? SKIN[1] : SKIN_FAR, 1.6);
  band(g, A, 0, 0.5, ARM_W + 0.8, near ? SKIN[1] : SKIN_FAR, near ? 'rgba(255,220,180,.45)' : null);
  const up = { j: S, e: A.j };
  band(g, up, 0.42, 0.56, ARM_W + 1.4, GOLD);
  band(g, A, 0.44, 0.86, ARM_W + 1.6, near ? BRONZE[1] : BRONZE[2], near ? BR_LIGHT : null);
  hand(g, A.e, HAND * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
}
function aqBack(g, P, r, t, look) {
  if (!STAMP) {
    const p = CLOAK_AT(r);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(P.lean + 0.08);
    cloak(g, 0, 0);
    g.restore();
  }
  // The spear and (until the guard is up) the shield, slung across his back.
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  spear(g);
  if (!look.skin) aspis(g, -12, -9, 14.5, SCARF, 0.62, 2);
  g.restore();
  const hs = P.hands || [];
  aqArm(g, r.fS, r.farArm, false, hs[1] || 'fist');
  aqLeg(g, P, r, 1);
  aqLeg(g, P, r, 0);
  aqTorso(g, P, r, look);
}
function aqFront(g, r, shape) {
  aqArm(g, r.nS, r.nearArm, true, shape);
}

// ---------- On springs ----------
// Hair (three links), the crest's tail (two), then the cloak's swing and the straps'.
const sway = swayer(
  [[7, 1.0, 2.6, 1.3, 0], [7, 1.1, 2.4, 1.4, 60], [6, 1.2, 2.2, 1.5, 50], [8, 1.2, 2.4, 1.2, 0], [8, 1.3, 2.2, 1.4, 55]],
  [
    [170, 10, (vx, vy, ax, ay, f) => 0.08 + 0.0019 * vx * f + 0.00012 * ax * f + 0.0003 * ay, -0.3, 0.95],
    [260, 9, (vx, vy, ax, ay, f) => 0.03 + 0.0009 * vx * f + 0.0001 * ax * f + 0.0004 * ay, -0.25, 0.6],
  ],
);
// The raised shield, baked once per colour (no gradients per frame), drawn at heroes.js guardSprite's place and size.
const SHIELDS = new Map();
export const GUARD_SX = 0.86;
export const GUARD_DEPTH = 3.2;
const SH_K = 3;
function shieldPic(col, wear = 0) {
  const key = `${col}|${wear}`;
  let c = SHIELDS.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 50 * SH_K;
    const h = c.getContext('2d');
    h.scale(SH_K, SH_K);
    // Turned a little to him, its rim's thickness showing on his side (Dec 14 revamp).
    aspis(h, 25, 25, 23, col, GUARD_SX, GUARD_DEPTH);
    aspisWear(h, 25, 25, 23, wear, GUARD_SX);
    SHIELDS.set(key, c);
  }
  return c;
}
// Up on his far arm in front of him, under the near arm and the gun; swung round off his back as the cast sweeps (casts.js).
function raisedShield(g, r, o, dx) {
  const e = o.cast?.g === AQUILLES ? smoothstep(clamp(o.cast.u / 0.45, 0, 1)) : 1;
  g.save();
  // It rides his hips: down on a landing, with each step, leaning in with him.
  g.translate(dx + r.hip[0] * 0.5, (r.hip[1] + O.hipH) * 0.8);
  g.scale(1 / BUFF, 1 / BUFF);
  if (e < 1) {
    g.translate(0, -30);
    g.rotate(-(1 - e) * 2.7);
    g.translate(0, 30);
    g.globalAlpha *= 0.4 + 0.6 * e;
  }
  // Struck (Dec 14): a small jolt back at each round into it, as it gives.
  const jolt = o.gj > 0 ? o.gj : 0;
  g.translate(-jolt * 2.2, jolt * 0.6);
  g.drawImage(shieldPic(o.color, o.gw || 0), 0, -48, 50, 50);
  g.restore();
}
const smoothstep = (t) => t * t * (3 - 2 * t);
// Where under() last put the head, so over() can hang the hair from the same nape.
let HEAD_AT = null;
function aqUnder(g, P, r, o, dx, head) {
  HEAD_AT = head;
  const S = sway(o);
  const t = o.t ?? 0;
  const wave = clamp(Math.abs(S.vx) / 200, 0, 1) * 1.6 + (o.ground === false ? 0.7 : 0);
  const p = CLOAK_AT(r);
  g.save();
  g.translate(p[0] + dx, p[1]);
  g.rotate(P.lean + S.s[0]);
  cloak(g, wave, t);
  g.restore();
  if (!head) return;
  g.save();
  g.translate(head[0], head[1]);
  g.rotate(head[2]);
  crestTail(g, O.headRx, O.headRy, S.th.slice(3).map((th, i) => bend(downIn(g, th), [-1, 0], [0.5, 0.25][i])));
  g.restore();
}
function aqOver(g, P, r, o, dx) {
  const S = sway(o);
  // The hair over his back and the slung shield, under the helm.
  if (HEAD_AT) {
    g.save();
    g.translate(HEAD_AT[0], HEAD_AT[1]);
    g.rotate(HEAD_AT[2]);
    hairLocks(g, O.headRx, O.headRy, S.th.slice(0, 3).map((th, i) => bend(downIn(g, th), [-1, 0], [0.4, 0.25, 0.12][i])));
    g.restore();
  }
  if (o.guard) raisedShield(g, r, o, dx);
  g.save();
  g.translate(r.hip[0] + dx, r.hip[1]);
  g.rotate(P.lean);
  straps(g, S.s[1], clamp(Math.abs(S.vx) / 200, 0, 1) + (o.ground === false ? 0.5 : 0), o.t ?? 0);
  g.restore();
}

const AQ_C = { id: 'aq', back: aqBack, front: aqFront, head: aqHead, under: aqUnder, over: aqOver };
// In a fight, stamped from sprites like the Sniper, BUFF times his size. look: { color, warm }.
export function stampAquilles(g, o, look, gun) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  STAMP = true;
  try {
    stampSniper(g, o, { ...look, cape: 'none' }, gun, AQ_C);
  } finally {
    STAMP = false;
    g.restore();
  }
}
// Portraits and films. A film's reach points are world points, so they're scaled back to land where the film put them.
export function aquillesBody(g, o, bob, swing, air, look, reach, gun, draw) {
  init();
  g.save();
  g.scale(BUFF, BUFF);
  sniperBody(g, o, bob, swing, air, { ...look, cape: 'none' }, reach && reach.map(([x, y]) => [x / BUFF, y / BUFF]), gun, draw, AQ_C);
  g.restore();
}
