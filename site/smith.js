// Area 11's old smith on the reworked body (sniper.js), Dec 4 (Adrian: "enhance him a lot: personality, clothes, styling, hair, a really
// good blacksmith"). A big old master, proud and gruff: a white mane swept back into a thick braid bound in leather and an iron ring,
// heavy white brows, brass goggles pushed up on his brow, soot on his cheek, an old scar, a brass ring in his ear; a linen shirt open at
// the neck with the sleeves rolled past the elbow, bare forearms in leather bracers, a heavy riveted leather apron scorched at the hem
// with a pocket of chalk, a wide belt with an iron buckle, a red rag at his hip, dark trousers into heavy boots. No beard (the face rule:
// eyes only). Every shape, colour and size mine, unseen. sunkworks.js poses and stamps him.
import { O, TAU, INK, lerp, inked, limb, shoe, tube, headPath, drawFace, torsoPath, angOf, stand, sniperBody } from './sniper.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const at = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

const SKIN = '#d6a27a';
const SKIN_D = '#b07e5a';
const LINEN = '#dcd2bc';
const LINEN_D = '#a99d86';
const LEATHER = '#6e4428';
const LEATHER_D = '#4a2c18';
const BELT = '#2c1d12';
const BRASS = '#c9a04a';
const HAIR = '#ece8de';
const HAIR_D = '#b4ad9e';
const TROUSER = '#38312b';
const TROUSER_D = '#25201c';
const RAG = '#8a3a26';

// A bare hand, a size up (he's huge in the arms).
function bareHand(g, p, near) {
  inked(g, near ? SKIN : SKIN_D, () => g.arc(p[0], p[1], O.handR * 1.12, 0, TAU), 1.4);
  ell(g, 'rgba(255,236,210,.35)', p[0] + 0.8, p[1] - 1, 1.2, 0.8);
}
// A rolled linen sleeve to the elbow, the bare forearm, a leather bracer with a brass stud, the hand.
function arm(g, S, A, near) {
  limb(g, O.limbW, [S, A.j, A.e], near);
  tube(g, S, A.j, O.upper, near ? LINEN : LINEN_D, 3.4);
  tube(g, A.j, A.e, O.fore * 0.9, near ? SKIN : SKIN_D, 2.8);
  const a = angOf(A.j, A.e);
  // The bracer: a band of leather round the wrist half of the forearm.
  const b0 = at(A.j, A.e, 0.42);
  g.save();
  g.translate(b0[0], b0[1]);
  g.rotate(a);
  inked(g, near ? LEATHER : LEATHER_D, () => g.roundRect(0, -3.9, O.fore * 0.42, 7.8, 1.6), 1.1);
  g.strokeStyle = 'rgba(255,220,170,.25)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(0.6, -3.1);
  g.lineTo(O.fore * 0.4, -3.1);
  g.stroke();
  ell(g, BRASS, O.fore * 0.21, -0.6, 0.9, 0.9);
  g.restore();
  // The rolled cuff above the elbow.
  inked(g, near ? '#e8dfca' : LINEN_D, () => g.ellipse(...at(S, A.j, 0.88), 3.6, 2.6, angOf(S, A.j) + Math.PI / 2, 0, TAU), 0.9);
  bareHand(g, A.e, near);
}
function legs(g, P, r) {
  for (const i of [1, 0]) {
    const L = r.legs[i];
    limb(g, O.limbW, [r.hips[i], L.j, L.e], i === 0);
    tube(g, r.hips[i], L.j, O.thigh, i ? TROUSER_D : TROUSER, 2);
    tube(g, L.j, L.e, O.shin - 1.6, i ? TROUSER_D : TROUSER, 1.6);
    shoe(g, L.e, P.feet[i].ang || 0, i === 0);
  }
}
// The apron below the belt: from the hips down past the knees, in front of both legs, scorched at the hem.
function apronSkirt(g, r) {
  const hem = r.legs.map((L) => [lerp(L.j[0], L.e[0], 0.62), lerp(L.j[1], L.e[1], 0.62) + 1]);
  const [a, b] = hem[0][0] > hem[1][0] ? [hem[0], hem[1]] : [hem[1], hem[0]];
  const hl = [r.hip[0] - O.bot * 0.55, r.hip[1] - 1];
  const hr = [r.hip[0] + O.bot + 0.6, r.hip[1] - 1];
  const path = () => {
    g.moveTo(hl[0], hl[1]);
    g.lineTo(hr[0], hr[1]);
    g.quadraticCurveTo(a[0] + 3, lerp(hr[1], a[1], 0.6), a[0] + 3.6, a[1]);
    g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] + 1.4, b[0] - 1, b[1] - 0.6);
    g.quadraticCurveTo(b[0] - 0.4, lerp(hl[1], b[1], 0.5), hl[0], hl[1]);
    g.closePath();
  };
  inked(g, LEATHER, path, 1.5);
  g.save();
  g.beginPath();
  path();
  g.clip();
  ell(g, LEATHER_D, hl[0] - 1, (hl[1] + b[1]) / 2, 3.4, 12);
  ell(g, 'rgba(255,220,170,.14)', hr[0] - 2, hr[1] + 5, 2, 5);
  // Scorched at the hem, burns where sparks landed.
  g.fillStyle = 'rgba(18,8,2,.45)';
  g.fillRect(Math.min(a[0], b[0]) - 4, Math.max(a[1], b[1]) - 3, 30, 4);
  ell(g, 'rgba(18,8,2,.55)', lerp(hl[0], a[0], 0.6), lerp(hl[1], a[1], 0.55), 1.3, 1);
  ell(g, 'rgba(18,8,2,.5)', lerp(hr[0], b[0], 0.4) + 2, lerp(hr[1], b[1], 0.35), 0.9, 0.7);
  // Stitching down its edge.
  g.setLineDash([1.2, 1.4]);
  g.strokeStyle = 'rgba(232,206,160,.5)';
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(hr[0] - 1.2, hr[1] + 1);
  g.quadraticCurveTo(a[0] + 1.6, lerp(hr[1], a[1], 0.6), a[0] + 2, a[1] - 1.4);
  g.stroke();
  g.setLineDash([]);
  g.restore();
}
function torso(g, P, r) {
  const T = O.torso;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  // The red rag tucked in his belt at the back, hanging.
  inked(g, RAG, () => {
    g.moveTo(-O.bot * 0.9, -3.2);
    g.lineTo(-O.bot * 0.3, -3);
    g.quadraticCurveTo(-O.bot * 0.2, 3, -O.bot * 0.6, 8.6);
    g.lineTo(-O.bot * 1.15, 7.4);
    g.quadraticCurveTo(-O.bot * 1.3, 2, -O.bot * 0.9, -3.2);
  }, 1);
  g.beginPath();
  torsoPath(g);
  g.fillStyle = LINEN;
  g.fill();
  g.save();
  g.clip();
  ell(g, LINEN_D, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  // Sweat and soot on the shirt.
  ell(g, 'rgba(60,44,30,.18)', -O.bot * 0.4, -T * 0.55, 2.4, 3);
  // The open neck: his chest, a few white hairs.
  inked(g, SKIN, () => {
    g.moveTo(O.top * 0.1, -T - 1);
    g.lineTo(O.top * 0.95, -T - 0.6);
    g.lineTo(O.top * 0.55, -T * 0.72);
    g.closePath();
  }, 0.7);
  g.strokeStyle = 'rgba(240,236,226,.8)';
  g.lineWidth = 0.4;
  for (const [x, y] of [[0.4, -0.95], [0.6, -0.9], [0.5, -0.82]]) {
    g.beginPath();
    g.moveTo(O.top * x, T * y);
    g.lineTo(O.top * x + 0.6, T * y - 0.5);
    g.stroke();
  }
  // The bib: heavy leather over his chest, darker where it wraps, riveted at the corners.
  const bib = () => {
    g.moveTo(-O.bot * 0.15, -T * 0.74);
    g.lineTo(O.top * 1.05, -T * 0.78);
    g.quadraticCurveTo(O.bot + 0.8, -T * 0.4, O.bot + 0.6, 1.4);
    g.lineTo(-O.bot * 0.35, 1.4);
    g.quadraticCurveTo(-O.bot * 0.45, -T * 0.35, -O.bot * 0.15, -T * 0.74);
    g.closePath();
  };
  inked(g, LEATHER, bib, 1.1);
  ell(g, LEATHER_D, -O.bot * 0.1, -T * 0.3, 2, 6);
  ell(g, 'rgba(255,220,170,.16)', O.bot * 0.55, -T * 0.55, 1.6, 3.4, 0.2);
  // A scorch, the pocket with a stick of chalk and a scribe in it.
  ell(g, 'rgba(18,8,2,.5)', O.bot * 0.15, -T * 0.6, 1.2, 0.9);
  g.fillStyle = '#f2ece0';
  g.fillRect(O.bot * 0.18, -T * 0.42, 0.9, 3);
  g.strokeStyle = '#6a6458';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(O.bot * 0.55, -T * 0.42);
  g.lineTo(O.bot * 0.62, -T * 0.6);
  g.stroke();
  inked(g, LEATHER_D, () => g.roundRect(O.bot * 0.05, -T * 0.4, O.bot * 0.7, 3.6, 0.6), 0.7);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The neck strap over his shoulder, brass rivets where it meets the bib.
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-O.bot * 0.12, -T * 0.74);
  g.quadraticCurveTo(-O.top * 0.7, -T * 0.95, -O.top * 0.4, -T - 0.8);
  g.stroke();
  g.strokeStyle = LEATHER_D;
  g.lineWidth = 1.2;
  g.stroke();
  for (const [x, y] of [[-O.bot * 0.1, -T * 0.72], [O.top * 0.95, -T * 0.76]]) {
    ell(g, INK, x, y, 0.9, 0.9);
    ell(g, BRASS, x, y, 0.6, 0.6);
  }
  // The belt and its iron buckle.
  inked(g, BELT, () => g.roundRect(-O.bot - 0.5, -4.4, O.bot * 2 + 1, 3.8, 1), 1.2);
  inked(g, '#6e6a62', () => g.roundRect(O.bot * 0.32, -4.9, 3.4, 4.8, 0.6), 0.8);
  g.fillStyle = BELT;
  g.fillRect(O.bot * 0.32 + 0.9, -3.8, 1.6, 2.6);
  g.restore();
}
// His braid down his back, behind everything: three strands plaited, a leather wrap and an iron ring, a tuft at the end.
function braid(g, r) {
  const x0 = r.head[0] - O.headRx * 0.82;
  const y0 = r.head[1] + O.headRy * 0.3;
  const pts = Array.from({ length: 6 }, (_, i) => [x0 - 1.6 - i * 0.55 + Math.sin(i * 1.3) * 0.5, y0 + i * 2.6]);
  for (const [i, [x, y]] of pts.entries()) {
    inked(g, i % 2 ? HAIR_D : HAIR, () => g.ellipse(x + (i % 2 ? 0.8 : -0.8), y, 2.5 - i * 0.12, 1.9, i % 2 ? 0.5 : -0.5, 0, TAU), 0.9);
  }
  const [ex, ey] = pts[pts.length - 1];
  inked(g, LEATHER_D, () => g.roundRect(ex - 2.2, ey + 1, 4.4, 2.4, 0.6), 0.8);
  inked(g, '#7a766c', () => g.ellipse(ex, ey + 3.9, 2.3, 0.9, 0, 0, TAU), 0.7);
  inked(g, HAIR, () => {
    g.moveTo(ex - 1.8, ey + 4.4);
    g.quadraticCurveTo(ex - 3, ey + 8.4, ex - 0.6, ey + 9.8);
    g.quadraticCurveTo(ex + 1.6, ey + 8, ex + 1.8, ey + 4.4);
    g.closePath();
  }, 0.8);
}
// His head: weathered skin, the mane swept back off a high brow, the brows, soot, a scar, the ear and its ring, the goggles on his brow.
function head(g, face, blink, lk) {
  const rx = O.headRx;
  const ry = O.headRy;
  // Wild hair standing out behind his head, under it.
  inked(g, HAIR_D, () => {
    g.moveTo(-rx * 0.2, -ry * 1.02);
    g.quadraticCurveTo(-rx * 1.0, -ry * 1.18, -rx * 1.22, -ry * 0.5);
    g.quadraticCurveTo(-rx * 1.42, -ry * 0.2, -rx * 1.2, ry * 0.1);
    g.quadraticCurveTo(-rx * 1.4, ry * 0.36, -rx * 1.05, ry * 0.55);
    g.lineTo(-rx * 0.6, ry * 0.2);
    g.closePath();
  }, 1.2);
  g.beginPath();
  headPath(g, rx, ry);
  g.fillStyle = SKIN;
  g.fill();
  g.save();
  g.clip();
  ell(g, 'rgba(130,70,36,.22)', -rx, ry * 0.25, rx * 0.55, ry * 1.1);
  ell(g, 'rgba(130,70,36,.18)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
  ell(g, 'rgba(255,236,214,.3)', rx * 0.4, -ry * 0.36, rx * 0.3, ry * 0.2);
  // The mane: from a high brow back over the crown, combed back in strokes.
  g.fillStyle = HAIR;
  g.beginPath();
  g.moveTo(-rx * 1.1, ry * 0.5);
  g.quadraticCurveTo(-rx * 0.62, ry * 0.05, -rx * 0.42, -ry * 0.3);
  g.quadraticCurveTo(-rx * 0.05, -ry * 0.62, rx * 0.5, -ry * 0.78);
  g.lineTo(rx * 0.6, -ry * 1.3);
  g.lineTo(-rx * 1.3, -ry * 1.3);
  g.closePath();
  g.fill();
  ell(g, HAIR_D, -rx * 0.85, -ry * 0.1, rx * 0.25, ry * 0.5, 0.3);
  g.strokeStyle = 'rgba(120,112,98,.55)';
  g.lineWidth = 0.55;
  for (const k of [0, 1, 2, 3]) {
    g.beginPath();
    g.moveTo(rx * (0.42 - k * 0.22), -ry * (0.78 - k * 0.08));
    g.quadraticCurveTo(-rx * (0.3 + k * 0.12), -ry * (0.75 - k * 0.2), -rx * (0.95 + k * 0.05), -ry * (0.2 - k * 0.22));
    g.stroke();
  }
  // Soot on his cheek and brow; the old scar down the cheek, its stitch marks.
  ell(g, 'rgba(40,26,18,.28)', rx * 0.62, ry * 0.68, rx * 0.2, ry * 0.12, -0.3);
  ell(g, 'rgba(40,26,18,.2)', rx * 0.05, -ry * 0.22, rx * 0.18, ry * 0.08);
  g.strokeStyle = 'rgba(236,184,160,.95)';
  g.lineWidth = 0.75;
  g.beginPath();
  g.moveTo(rx * 0.74, ry * 0.18);
  g.lineTo(rx * 0.88, ry * 0.7);
  g.stroke();
  g.strokeStyle = 'rgba(150,90,70,.7)';
  g.lineWidth = 0.4;
  for (const k of [0.3, 0.45, 0.6]) {
    g.beginPath();
    g.moveTo(rx * (0.74 + (k - 0.18) * 0.27) - 0.8, ry * k);
    g.lineTo(rx * (0.74 + (k - 0.18) * 0.27) + 0.8, ry * k - 0.2);
    g.stroke();
  }
  g.restore();
  g.beginPath();
  headPath(g, rx, ry);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // The ear and the brass ring in it.
  inked(g, SKIN_D, () => g.ellipse(-rx * 0.74, ry * 0.24, 1.9, 2.6, 0.2, 0, TAU), 0.9);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(-rx * 0.76, ry * 0.48, 1.2, 0, TAU);
  g.stroke();
  g.strokeStyle = BRASS;
  g.lineWidth = 0.7;
  g.stroke();
  drawFace(g, face, blink, lk);
  // Heavy white brows, drawn down toward the middle: he's always a little cross.
  const lx = (lk ?? 0) * rx * 0.1;
  const down = face === 'shut' ? 0.06 : 0;
  for (const [x, w, d] of [[-rx * 0.06 + lx, 3.4, -1], [rx * 0.46 + lx, 3, 1]]) {
    inked(g, HAIR, () => {
      g.moveTo(x - w, ry * (0.04 + down) - d * 0.6);
      g.quadraticCurveTo(x, ry * (-0.08 + down), x + w, ry * (0.08 + down) + d * 0.9);
      g.quadraticCurveTo(x, ry * (0.16 + down), x - w, ry * (0.04 + down) - d * 0.6);
      g.closePath();
    }, 0.7);
  }
  // The goggles pushed up on his brow: a leather strap round his head, two brass-rimmed smoked lenses, a glint.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-rx * 1.0, -ry * 0.2);
  g.quadraticCurveTo(-rx * 0.2, -ry * 0.72, rx * 0.95, -ry * 0.42);
  g.stroke();
  g.strokeStyle = LEATHER_D;
  g.lineWidth = 1.5;
  g.stroke();
  for (const [x, y] of [[rx * 0.12, -ry * 0.62], [rx * 0.68, -ry * 0.52]]) {
    inked(g, BRASS, () => g.arc(x, y, 3.1, 0, TAU), 1);
    ell(g, '#2a3430', x, y, 2.1, 2.1);
    ell(g, 'rgba(220,240,230,.6)', x + 0.7, y - 0.8, 0.7, 0.5);
  }
  g.fillStyle = '#6e5a2a';
  g.fillRect(rx * 0.12 + 3, -ry * 0.6, rx * 0.56 - 6, 1);
}

const C = {
  id: 'smith',
  back: (h, P, r) => {
    braid(h, r);
    arm(h, r.fS, r.farArm, false);
    legs(h, P, r);
    apronSkirt(h, r);
    torso(h, P, r);
  },
  front: (h, r) => arm(h, r.nS, r.nearArm, true),
  head,
};
// Draws him facing right, feet at 0. hands: [far, near]; tool(g, hands) draws what he holds, under his near hand; face, lean.
export function smithBody(g, { hands, tool, face, lean = 0.1 }) {
  const P = stand();
  P.lean = lean;
  if (face) P.face = face;
  const D = tool ? { ...C, front: (h, r) => (tool(h, hands), C.front(h, r)) } : C;
  sniperBody(g, { t: 0, pose: P }, 0, 0, false, { color: RAG, warm: false, cape: 'none' }, hands, null, null, D);
}
