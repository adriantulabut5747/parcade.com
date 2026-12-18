// Area 20, Lantern Row's kimono house (Dec 12, Adrian: "a full reconstruction, a real looking clothe shop and a real looking japanese
// build, add anything, foliages around, lifes, textures"; the inside stays outfit.js's). It replaces the outfitter's front (town.js, an
// armour-and-dress emporium with glass windows, banners and gold), same width, same door, same walkway over its shop storey, same ring on
// its left wall for the lantern cord (towngate.js).
// The model is a big Edo kimono house (gofuku-ya) under a tall inn-town front: the shop storey opened right up, a raised tatami floor, the
// clerk at his desk, bolts on shelves, one robe spread on its stand, lengths over a pole; lattice bays with bamboo guards at their feet;
// the shop's crest only on its curtain, its lanterns and one gilded board under its own little roof. Above: a plain timber frame, plaster,
// lattice and paper, a balcony gallery with a robe airing in one open room and a green curtain of morning glory, a plaster relief, the
// storage loft's plastered slats, a heavy ridge, a little lookout and a dyer's drying frame on the roof with lengths in the wind.
// Out front: a fold-down bench with bolts and a sleeping cat, a standing sign, fire buckets, a bonsai shelf.
// Every picture and place here is mine, unseen.
import { drawRelief } from './townrelief.js';
import { INK, outlined, sprite, stamp, folkSprite } from './heroes.js';
import { tiledRoof, townShoji } from './art.js';
import { drawWavingCloth } from './townroofs.js';

const W = 666;
const CX = W / 2;
// Posts of the shop storey [x0, x1]: lattice, two open bays, the door, two open bays, lattice.
const POSTS = [[0, 7], [86, 93], [172, 179], [251, 261], [405, 415], [487, 494], [573, 580], [659, 666]];
// The storeys above: six bays (townlight.js lights six windows a storey on a house this wide).
const BAYS = [0, 111, 222, 333, 444, 555, 666];
const LAC = ['#4a3528', '#2a1c14', '#120b07'];
const BOARD = ['#3e3024', '#261c14', '#120c08'];
const PLASTER = ['#8e8776', '#5e584b', '#36322a'];
const TILE = ['#3e4553', '#20252e', '#0c0f14'];
const LIT = ['#ffe6a8', '#f0b65e', '#b07028'];
// Gold leaf, dulled: only the board's crest has any.
const LEAF = ['#e6c878', '#b8923a', '#6e5218'];
// The house's dye: indigo for its curtains, persimmon tannin for the short ones.
const AI = ['#2c4270', '#16223e'];
const SHIBU = ['#7a4a28', '#3e2414'];

const vf = (g, y0, y1, ...c) => {
  const p = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((s, i) => p.addColorStop(i / (c.length - 1), s));
  return p;
};
const hf = (g, x0, x1, ...c) => {
  const p = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((s, i) => p.addColorStop(i / (c.length - 1), s));
  return p;
};
const ln = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
  g.lineCap = 'butt';
};
const blob = (g, fill, x, y, rx, ry, rot = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  g.fill();
};
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const rgb = (c, d) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v + d)))).join(',')})`;

// ---------- Small parts ----------

// The house's crest: a ring round a thread spool, its two flanges and its waist (Dec 12: a crossed collar read as a letter).
export function mon(g, x, y, r, ink) {
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = r * 0.15;
  g.beginPath();
  g.arc(x, y, r * 0.86, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.roundRect(x - r * 0.5, y - r * 0.56, r, r * 0.2, r * 0.07);
  g.roundRect(x - r * 0.5, y + r * 0.36, r, r * 0.2, r * 0.07);
  g.moveTo(x - r * 0.36, y - r * 0.38);
  g.quadraticCurveTo(x - r * 0.04, y, x - r * 0.36, y + r * 0.38);
  g.lineTo(x + r * 0.36, y + r * 0.38);
  g.quadraticCurveTo(x + r * 0.04, y, x + r * 0.36, y - r * 0.38);
  g.closePath();
  g.fill();
}

// Boards standing side by side: uneven widths, a seam and a lit edge each, the odd knot.
function boards(g, x0, y0, w, h, r, c = BOARD, step = 7) {
  g.fillStyle = vf(g, y0, y0 + h, c[0], c[1]);
  g.fillRect(x0, y0, w, h);
  for (let x = x0 + r() * step; x < x0 + w; x += step * (0.7 + r() * 0.6)) {
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.fillRect(x, y0, 1.1, h);
    g.fillStyle = 'rgba(255,226,186,.05)';
    g.fillRect(x + 1.1, y0, 0.8, h);
    if (r() < 0.12) blob(g, 'rgba(0,0,0,.25)', x + 3, y0 + r() * h, 1.4, 2.4);
  }
}

// Plaster in a panel: a soft fall of light from the top, rain streaks under the eave, a patch or two patched paler.
function plaster(g, x0, y0, w, h, r, dark = 0) {
  g.fillStyle = vf(g, y0, y0 + h, rgb([142, 135, 118], -dark), rgb([104, 98, 84], -dark));
  g.fillRect(x0, y0, w, h);
  for (let k = 0; k < w / 40; k++) {
    const x = x0 + 4 + r() * (w - 8);
    const sh = g.createLinearGradient(0, y0, 0, y0 + h * (0.3 + r() * 0.4));
    sh.addColorStop(0, 'rgba(40,36,30,.22)');
    sh.addColorStop(1, 'rgba(40,36,30,0)');
    g.fillStyle = sh;
    g.fillRect(x, y0, 2 + r() * 5, h);
  }
  if (r() < 0.6) {
    g.fillStyle = 'rgba(255,248,230,.06)';
    g.beginPath();
    g.ellipse(x0 + r() * w, y0 + h * (0.3 + r() * 0.5), 8 + r() * 10, 5 + r() * 6, r(), 0, Math.PI * 2);
    g.fill();
  }
}

function post(g, x, y0, y1, w = 7) {
  outlined(g, hf(g, x, x + w, LAC[0], LAC[1], LAC[2]), () => g.rect(x, y0, w, y1 - y0), 1.3);
  g.fillStyle = 'rgba(255,226,186,.08)';
  g.fillRect(x + 1, y0, 1, y1 - y0);
}

// A tie beam across the frame.
function nuki(g, x0, x1, y, h = 5) {
  outlined(g, vf(g, y, y + h, LAC[0], LAC[2]), () => g.rect(x0, y, x1 - x0, h), 1);
}

// The tile skirt over a storey joint: tiles, round ends, then the rafters' ends under it and the shade it throws.
function eave(g, y, x0 = -12, x1 = W + 12) {
  // The slope back to the wall: tile rows, the moon along them, darker where they tuck under the wall.
  g.fillStyle = vf(g, y - 12, y - 4, '#1a1e26', '#2e3542');
  g.fillRect(x0 + 12, y - 12, x1 - x0 - 24, 8);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = x0 + 14; x < x1 - 12; x += 6.5) g.fillRect(x, y - 11, 1, 7);
  g.fillStyle = 'rgba(190,200,215,.1)';
  g.fillRect(x0 + 12, y - 8.6, x1 - x0 - 24, 0.8);
  g.fillStyle = vf(g, y - 4, y + 10, TILE[0], TILE[1], TILE[2]);
  g.beginPath();
  g.moveTo(x0 + 10, y - 4);
  g.lineTo(x1 - 10, y - 4);
  g.lineTo(x1, y + 10);
  g.lineTo(x0, y + 10);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.4)';
  for (let x = x0 + 4; x < x1 - 2; x += 6.5) g.fillRect(x, y - 3, 1.1, 12);
  g.fillStyle = 'rgba(190,200,215,.16)';
  g.fillRect(x0 + 10, y - 4, x1 - x0 - 20, 1.2);
  g.fillStyle = INK;
  g.fillRect(x0, y + 9, x1 - x0, 2.2);
  g.fillStyle = TILE[2];
  for (let x = x0 + 3; x < x1; x += 6.5) {
    g.beginPath();
    g.arc(x, y + 10.4, 2.3, 0, Math.PI * 2);
    g.fill();
  }
  // The rafter ends, catching a little light, then the shade.
  g.fillStyle = LAC[2];
  g.fillRect(x0 + 6, y + 12, x1 - x0 - 12, 4);
  for (let x = x0 + 9; x < x1 - 8; x += 11) {
    g.fillStyle = '#3a2c22';
    g.fillRect(x, y + 12.4, 4, 3.2);
  }
  const sh = g.createLinearGradient(0, y + 16, 0, y + 30);
  sh.addColorStop(0, 'rgba(6,6,12,.55)');
  sh.addColorStop(1, 'rgba(6,6,12,0)');
  g.fillStyle = sh;
  g.fillRect(0, y + 16, W, 14);
}

// A lattice window (koshi): close slats over warm paper or over the dark, a frame round it.
function lattice(g, x0, y0, w, h, lit, step = 4.2) {
  outlined(g, lit ? vf(g, y0, y0 + h, '#e8b868', '#a86a2c') : vf(g, y0, y0 + h, '#2e2a26', '#141210'), () => g.rect(x0, y0, w, h), 1.4);
  g.fillStyle = LAC[2];
  for (let x = x0 + 1.4; x < x0 + w - 1; x += step) g.fillRect(x, y0, step * 0.55, h);
  g.fillStyle = 'rgba(255,226,186,.08)';
  for (let x = x0 + 1.4; x < x0 + w - 1; x += step) g.fillRect(x, y0, 0.7, h);
  outlined(g, 'rgba(0,0,0,0)', () => g.rect(x0 - 2, y0 - 2, w + 4, h + 4), 2.2);
}

// A rain shutter's boards, drawn shut.
function amado(g, x0, y0, w, h) {
  outlined(g, vf(g, y0, y0 + h, '#3e3024', '#1c140e'), () => g.rect(x0, y0, w, h), 1.2);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = x0 + 9; x < x0 + w - 4; x += 9) g.fillRect(x, y0 + 1, 1, h - 2);
  g.fillStyle = 'rgba(255,214,160,.08)';
  g.fillRect(x0 + 1, y0 + 1, w - 2, 1.6);
}

// A reed blind let down part way.
function sudare(g, x, y, w, h) {
  outlined(g, vf(g, y, y + h, '#a88c5a', '#6e5838'), () => g.rect(x, y, w, h), 1);
  g.fillStyle = 'rgba(40,26,10,.4)';
  for (let k = y + 2.6; k < y + h; k += 2.6) g.fillRect(x + 1, k, w - 2, 0.7);
  for (const u of [0.25, 0.75]) ln(g, '#3a2a18', 0.8, x + w * u, y, x + w * u, y + h);
}

// A paper floor lamp: a frame on legs, warm paper.
function andon(g, x, base, h = 26) {
  outlined(g, vf(g, base - h, base - 4, LIT[0], LIT[1]), () => g.rect(x - 6, base - h, 12, h - 5), 1.2);
  ln(g, LAC[2], 1.2, x - 6, base - h + 6, x + 6, base - h + 6);
  ln(g, 'rgba(60,30,10,.5)', 0.8, x, base - h, x, base - 5);
  for (const dx of [-6, 6]) ln(g, LAC[2], 1.6, x + dx, base - 5, x + dx, base);
  outlined(g, LAC[1], () => g.rect(x - 7, base - h - 2, 14, 2.4), 0.8);
}

// A bolt of cloth seen end on: a disc of its dye, rolled.
function boltEnd(g, x, y, r, c) {
  outlined(g, c, () => g.arc(x, y, r, 0, Math.PI * 2), 0.8);
  g.strokeStyle = 'rgba(255,240,210,.22)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(x, y, r * 0.55, 0.4, 5.2);
  g.stroke();
  blob(g, 'rgba(0,0,0,.4)', x, y, r * 0.18, r * 0.18);
}
// Muted dyes the trade sold: indigo, brown, mouse grey, undyed, madder, tea green, ochre.
const CLOTH = ['#2e3f66', '#5a3a2a', '#6a665c', '#c8b994', '#7a2e24', '#4e5a34', '#8a6a3a', '#3e4a58'];

// A robe spread flat, sleeves out, shoulders at y. ground [lit, shade], motif painter, lining colour.
function robe(g, x, y, s, ground, lining, motif) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const shape = () => {
    g.moveTo(-34, 0);
    g.lineTo(34, 0);
    g.lineTo(34, 30);
    g.lineTo(16, 31);
    g.lineTo(16, 58);
    g.lineTo(-16, 58);
    g.lineTo(-16, 31);
    g.lineTo(-34, 30);
    g.closePath();
  };
  outlined(g, hf(g, -34, 34, ground[0], ground[1]), shape, 1.4);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  motif(g);
  // The light from the lamp on its left; the folds where the sleeves hang.
  const lit = g.createLinearGradient(-34, 0, 34, 0);
  lit.addColorStop(0, 'rgba(255,214,150,.16)');
  lit.addColorStop(1, 'rgba(0,0,0,.22)');
  g.fillStyle = lit;
  g.fillRect(-34, 0, 68, 58);
  g.restore();
  // The lining at the sleeves' mouths and the hem.
  g.fillStyle = lining;
  g.fillRect(-34, 28, 18, 2.2);
  g.fillRect(16, 28, 18, 2.2);
  g.fillRect(-16, 56, 32, 2);
  ln(g, 'rgba(0,0,0,.3)', 0.8, -16, 4, -16, 30);
  ln(g, 'rgba(0,0,0,.3)', 0.8, 16, 4, 16, 30);
  // Shown from the back, as a stand shows it: the collar's band at the neck, the seam down the middle.
  outlined(g, ground[1], () => {
    g.moveTo(-8, 0);
    g.quadraticCurveTo(0, 4.4, 8, 0);
    g.lineTo(6, -2);
    g.quadraticCurveTo(0, 1.6, -6, -2);
    g.closePath();
  }, 0.8);
  ln(g, 'rgba(0,0,0,.3)', 0.7, 0, 3, 0, 58);
  g.restore();
}

// Plum blossoms and a band of waves at the hem: the robe on the stand.
const plumMotif = (g) => {
  for (const [x, y, s] of [[-26, 8, 1], [-12, 20, 0.8], [22, 6, 0.9], [8, 34, 1.1], [-6, 44, 0.8], [27, 20, 0.7], [-28, 22, 0.7]]) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      blob(g, '#efe4cc', x + Math.cos(a) * 2.2 * s, y + Math.sin(a) * 2.2 * s, 1.7 * s, 1.7 * s);
    }
    blob(g, '#c8963a', x, y, 0.9 * s, 0.9 * s);
  }
  g.strokeStyle = 'rgba(232,220,190,.75)';
  g.lineWidth = 0.9;
  for (let row = 0; row < 2; row++) {
    for (let x = -18 + (row % 2) * 4; x < 20; x += 8) {
      g.beginPath();
      g.arc(x, 58 - row * 4, 4, Math.PI, 0);
      g.stroke();
    }
  }
};
// Pale rose with a scatter of fans: the robe airing upstairs.
const fanMotif = (g) => {
  for (const [x, y] of [[-24, 10], [20, 14], [-4, 30], [8, 48], [-10, 50], [26, 26]]) {
    g.fillStyle = 'rgba(70,40,30,.35)';
    g.beginPath();
    g.moveTo(x, y + 3);
    g.arc(x, y + 3, 5, Math.PI * 1.15, Math.PI * 1.85);
    g.closePath();
    g.fill();
  }
};

// ---------- The shop storey (y 310 to the street) ----------

function bayFloor(g, x0, x1) {
  // The raised floor's board front with the dark under it, its lit nosing, a stone footing.
  outlined(g, vf(g, 396, 409, '#5a4230', '#2a1c12'), () => g.rect(x0 - 1, 396, x1 - x0 + 2, 12), 1);
  g.fillStyle = 'rgba(255,226,186,.22)';
  g.fillRect(x0, 396.6, x1 - x0, 1.1);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0 + 6, 402, x1 - x0 - 12, 5);
  footing(g, x0 - 1, x1 + 1);
}
function footing(g, x0, x1) {
  g.fillStyle = vf(g, 408, 420, '#6e6a62', '#3a3834');
  g.fillRect(x0, 408, x1 - x0, 12);
  for (let x = x0, k = 0; x < x1; k++) {
    const w = 14 + hash(x0 + k * 7) * 16;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x + w, 408, 1, 12);
    g.fillStyle = 'rgba(230,226,214,.12)';
    g.fillRect(x + 1, 408.4, w - 2, 1);
    x += w;
  }
}

// The back of an open bay: warm wall, the tatami floor seen from above going back to it (mats, their black edges, the weave), its lamp's light.
function bayBack(g, x0, x1, lampX) {
  g.fillStyle = vf(g, 322, 382, '#6a4a2c', '#3a2614');
  g.fillRect(x0, 322, x1 - x0, 60);
  g.fillStyle = vf(g, 381, 396, '#8a7448', '#cdb680');
  g.fillRect(x0, 381, x1 - x0, 15);
  g.fillStyle = 'rgba(60,44,20,.3)';
  for (let y = 383; y < 396; y += 1.6) g.fillRect(x0, y, x1 - x0, 0.5);
  // The mats' edges: one across at the back, one running toward you, slanted to the eye.
  g.fillStyle = '#1e2a3a';
  g.fillRect(x0, 381, x1 - x0, 2);
  const mx = (x0 + x1) / 2 + 6;
  g.beginPath();
  g.moveTo(mx - 1, 383);
  g.lineTo(mx + 1, 383);
  g.lineTo(mx + 3.4, 396);
  g.lineTo(mx + 0.6, 396);
  g.fill();
  // The wall's foot: a dark crease and its skirting.
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x0, 378, x1 - x0, 3);
  if (lampX !== undefined) {
    const p = g.createRadialGradient(lampX, 380, 4, lampX, 380, 70);
    p.addColorStop(0, 'rgba(255,200,120,.45)');
    p.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = p;
    g.fillRect(x0, 322, x1 - x0, 74);
  }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0, 322, x1 - x0, 6);
}

function latticeBay(g, x0, x1) {
  // Close slats, longer ones and short ones up top; the lamp behind shows through.
  g.fillStyle = vf(g, 324, 392, '#b07a3c', '#5a381a');
  g.fillRect(x0, 324, x1 - x0, 70);
  g.fillStyle = LAC[2];
  for (let x = x0 + 1; x < x1; x += 4.4) g.fillRect(x, x % 8.8 < 4.4 ? 324 : 338, 2.6, 392 - (x % 8.8 < 4.4 ? 324 : 338));
  nuki(g, x0, x1, 336, 3);
  nuki(g, x0, x1, 388, 5);
  g.fillStyle = 'rgba(255,226,186,.07)';
  for (let x = x0 + 1; x < x1; x += 4.4) g.fillRect(x, 324, 0.7, 64);
  // The bamboo guard at its foot, bowed out to the street: canes, two ties, the moon along its curve.
  g.fillStyle = vf(g, 392, 420, '#4a3c24', '#241c10');
  g.fillRect(x0 - 2, 392, x1 - x0 + 4, 28);
  for (let x = x0 - 1; x < x1 + 1; x += 3.3) {
    g.fillStyle = (x / 3.3) % 2 < 1 ? '#7a6440' : '#5a4a2e';
    g.fillRect(x, 393, 2.4, 27);
  }
  const hi = g.createLinearGradient(0, 393, 0, 404);
  hi.addColorStop(0, 'rgba(220,226,236,.28)');
  hi.addColorStop(1, 'rgba(220,226,236,0)');
  g.fillStyle = hi;
  g.fillRect(x0 - 2, 393, x1 - x0 + 4, 11);
  for (const y of [401, 413]) {
    g.fillStyle = '#1e160c';
    g.fillRect(x0 - 2, y, x1 - x0 + 4, 2);
  }
  ln(g, INK, 1.2, x0 - 2, 392.5, x1 + 2, 392.5);
}

// The clerk's bay: shelves of bolts at the back, the low lattice screen round his desk, the lamp.
function shelfBay(g, x0, x1, r) {
  bayBack(g, x0, x1, x0 + 14);
  for (const y of [334, 352, 370]) {
    outlined(g, LAC[1], () => g.rect(x0 + 4, y + 9, x1 - x0 - 8, 3), 0.8);
    for (let x = x0 + 9; x < x1 - 6; x += 8.6) boltEnd(g, x, y + 4.4, 4.1, CLOTH[Math.floor(r() * CLOTH.length)]);
  }
  ln(g, LAC[2], 2, x0 + 4, 330, x0 + 4, 389);
  ln(g, LAC[2], 2, x1 - 4, 330, x1 - 4, 389);
  andon(g, x0 + 12, 389, 24);
}
// In front of the clerk: his low desk, the ledger open on it.
function deskFront(g, x0) {
  outlined(g, vf(g, 379, 389, '#7a5a3a', '#3e2a18'), () => g.rect(x0 + 26, 379, 38, 10), 1.1);
  g.fillStyle = 'rgba(255,226,186,.2)';
  g.fillRect(x0 + 27, 379.6, 36, 1);
  outlined(g, '#d8ccac', () => g.rect(x0 + 32, 375.4, 16, 3.6), 0.8);
  ln(g, '#5a3a24', 0.8, x0 + 40, 375.4, x0 + 40, 379);
}

// The robe on its stand: the bay's one colour.
function standBay(g, x0, x1) {
  bayBack(g, x0, x1, x0 + 10);
  const cx = (x0 + x1) / 2;
  for (const dx of [-30, 30]) {
    outlined(g, LAC[1], () => g.rect(cx + dx - 2, 334, 4, 55), 1);
    outlined(g, LAC[0], () => g.rect(cx + dx - 6, 386, 12, 3), 0.8);
  }
  robe(g, cx, 337, 0.82, ['#33508a', '#1c2a52'], '#a8302a', plumMotif);
  // The bar, its ends turned up.
  outlined(g, vf(g, 331, 336, LAC[0], LAC[2]), () => {
    g.moveTo(cx - 36, 336);
    g.lineTo(cx + 36, 336);
    g.quadraticCurveTo(cx + 40, 334, cx + 40, 329);
    g.lineTo(cx + 36, 332);
    g.lineTo(cx - 36, 332);
    g.lineTo(cx - 40, 329);
    g.quadraticCurveTo(cx - 40, 334, cx - 36, 336);
  }, 1);
}

// Folded robes in their trays, the curtain to the back rooms, the dressing mirror under its cloth.
function trayBay(g, x0, x1) {
  bayBack(g, x0, x1, x1 - 18);
  // The doorway to the back, a short curtain over it, the dark beyond.
  g.fillStyle = '#1a120a';
  g.fillRect(x0 + 10, 330, 34, 51);
  for (let k = 0; k < 2; k++) outlined(g, vf(g, 330, 352, AI[0], AI[1]), () => g.rect(x0 + 10 + k * 17, 330, 16.4, 22), 0.9);
  ln(g, LAC[2], 2, x0 + 8, 330, x0 + 46, 330);
  // Two trays, robes folded in them.
  for (const [x, cs] of [[x0 + 6, ['#c8b994', '#7a2e24', '#4e5a34']], [x0 + 34, ['#3e4a58', '#e6dcc4']]]) {
    cs.forEach((c, i) => outlined(g, c, () => g.roundRect(x + 2, 381 - i * 3, 24, 4, 1.2), 0.7));
    outlined(g, vf(g, 382, 389, '#cdb48a', '#8a7048'), () => g.rect(x, 382, 28, 7), 0.9);
  }
  // The mirror on its stand, a small drawer in its base, a cloth folded on the tray beside it.
  const mx = x1 - 12;
  outlined(g, vf(g, 376, 389, LAC[0], LAC[2]), () => g.rect(mx - 9, 376, 18, 13), 1);
  ln(g, '#7a6040', 1, mx - 2, 382.6, mx + 2, 382.6);
  ln(g, LAC[1], 2, mx - 5, 376, mx - 5, 362);
  ln(g, LAC[1], 2, mx + 5, 376, mx + 5, 362);
  outlined(g, LAC[1], () => g.arc(mx, 358, 8, 0, Math.PI * 2), 1.2);
  outlined(g, vf(g, 351, 365, '#aab4bc', '#5a646c'), () => g.arc(mx, 358, 6.2, 0, Math.PI * 2), 0.6);
  ln(g, 'rgba(255,255,255,.5)', 1, mx - 3, 356, mx + 1, 352);
  outlined(g, vf(g, 373, 377, '#8a3a2a', '#4a1a12'), () => g.roundRect(mx - 10, 373, 20, 3.4, 1), 0.7);
}

// Lengths of cloth hung over a bamboo pole for choosing, a brazier under the short ones.
function lengthsBay(g, x0, x1) {
  bayBack(g, x0, x1);
  ln(g, '#8a7a4a', 2.4, x0 + 3, 334, x1 - 3, 334);
  ln(g, 'rgba(255,240,200,.3)', 0.6, x0 + 3, 333.2, x1 - 3, 333.2);
  const kinds = [['#2e3f66', 'kasuri'], ['#c8b994', 'shima'], ['#4e5a34', null], ['#7a4a28', null], ['#6a665c', 'shima']];
  kinds.forEach(([c, pat], k) => {
    const x = x0 + 6 + k * 13;
    const len = k < 3 ? 52 - k * 4 : 22 + k;
    outlined(g, c, () => g.rect(x, 334, 11, len), 0.8);
    g.fillStyle = vf(g, 334, 334 + len, 'rgba(0,0,0,0)', 'rgba(0,0,0,.3)');
    g.fillRect(x, 334, 11, len);
    if (pat === 'kasuri') {
      g.fillStyle = 'rgba(236,230,214,.7)';
      for (let y = 340; y < 334 + len - 3; y += 6) g.fillRect(x + 2 + ((y / 6) % 2) * 4, y, 3, 1.2);
    } else if (pat === 'shima') {
      g.fillStyle = 'rgba(40,30,20,.45)';
      for (let sx = x + 1.5; sx < x + 10; sx += 3) g.fillRect(sx, 335, 1, len - 1);
    }
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(x + 8, 335, 3, len - 1);
    g.fillStyle = 'rgba(255,240,210,.12)';
    g.fillRect(x + 1, 335, 1, len - 1);
  });
  // A paulownia chest: pale wood, three drawers, black iron pulls and corners.
  const tx = x1 - 34;
  outlined(g, vf(g, 362, 389, '#c4a67a', '#8a6e48'), () => g.rect(tx, 362, 30, 27), 1.2);
  for (const y of [370.6, 379.6]) ln(g, 'rgba(60,40,20,.6)', 0.9, tx + 1, y, tx + 29, y);
  for (const y of [366, 375, 384]) {
    g.strokeStyle = '#1a1410';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(tx + 15, y - 0.6, 3, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  for (const [cx, cy] of [[tx, 362], [tx + 30, 362], [tx, 389], [tx + 30, 389]]) {
    g.fillStyle = '#1a1410';
    g.fillRect(cx - 2, cy - 2, 4, 4);
  }
  g.fillStyle = 'rgba(255,240,210,.16)';
  g.fillRect(tx + 1, 362.6, 28, 1);
}

// The doorway: the earth floor, the lit back room, the step up with sandals left on its stone, the lattice doors slid back.
function doorBay(g, x0, x1) {
  g.fillStyle = vf(g, 324, 392, '#5a3e22', '#2a1a0c');
  g.fillRect(x0, 324, x1 - x0, 72);
  // The passage's sides going back, darker.
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.beginPath();
  g.moveTo(x0, 324);
  g.lineTo(x0 + 26, 334);
  g.lineTo(x0 + 26, 386);
  g.lineTo(x0, 398);
  g.fill();
  g.beginPath();
  g.moveTo(x1, 324);
  g.lineTo(x1 - 26, 334);
  g.lineTo(x1 - 26, 386);
  g.lineTo(x1, 398);
  g.fill();
  // The back room's paper doors, lit; a hanging lamp in front of them.
  townShoji(g, x0 + 30, 340, x1 - x0 - 60, 44, true);
  const p = g.createRadialGradient(CX, 362, 4, CX, 362, 80);
  p.addColorStop(0, 'rgba(255,214,150,.28)');
  p.addColorStop(1, 'rgba(255,214,150,0)');
  g.fillStyle = p;
  g.fillRect(x0, 324, x1 - x0, 72);
  // The step up and its lit edge, the stone in front, two pairs of sandals on it.
  outlined(g, vf(g, 384, 394, '#6a4a30', '#2e1e12'), () => g.rect(x0 + 24, 384, x1 - x0 - 48, 10), 1);
  g.fillStyle = 'rgba(255,226,186,.3)';
  g.fillRect(x0 + 25, 384.6, x1 - x0 - 50, 1.1);
  g.fillStyle = vf(g, 394, 420, '#4a4038', '#221c16');
  g.fillRect(x0, 394, x1 - x0, 26);
  outlined(g, vf(g, 395, 403, '#8a8478', '#4e4a42'), () => {
    g.moveTo(CX - 40, 403);
    g.lineTo(CX - 34, 396);
    g.quadraticCurveTo(CX, 393.6, CX + 36, 396.4);
    g.lineTo(CX + 42, 403);
    g.closePath();
  }, 1);
  const geta = (x, strap) => {
    outlined(g, '#b08a58', () => g.rect(x - 6, 395.4, 12, 2), 0.6);
    g.fillStyle = '#5a4028';
    g.fillRect(x - 4.4, 397.4, 2, 2);
    g.fillRect(x + 2.4, 397.4, 2, 2);
    ln(g, strap, 0.9, x - 3.4, 395.4, x, 393.2, x + 3.4, 395.4);
  };
  for (const [x, c] of [[CX - 22, '#a8302a'], [CX - 9, '#a8302a'], [CX + 12, '#1e1e22'], [CX + 25, '#1e1e22']]) geta(x, c);
  // Pebbles of the earth floor, the threshold.
  for (let k = 0; k < 30; k++) blob(g, 'rgba(160,150,130,.18)', x0 + 6 + hash(k * 3.7) * (x1 - x0 - 12), 404 + hash(k * 1.3) * 14, 1.2, 0.8);
  outlined(g, vf(g, 416, 420, '#5a4a38', '#2a2018'), () => g.rect(x0 - 2, 416, x1 - x0 + 4, 4), 0.8);
  // The lattice doors, slid back to each side.
  for (const x of [x0 + 2, x1 - 26]) {
    outlined(g, vf(g, 326, 416, '#c8a46a', '#8a6638'), () => g.rect(x, 326, 24, 90), 1.2);
    g.fillStyle = LAC[2];
    for (let lx = x + 3; lx < x + 22; lx += 3.6) g.fillRect(lx, 328, 1.5, 86);
    nuki(g, x, x + 24, 326, 4);
    nuki(g, x, x + 24, 366, 3);
    nuki(g, x, x + 24, 410, 6);
  }
}

// The short persimmon curtains over two bays: three panels, a pale hem.
function halfNoren(g, x0, x1, c, crest) {
  const n = 3;
  const pw = (x1 - x0) / n;
  ln(g, '#3a2a18', 2.2, x0 - 2, 325, x1 + 2, 325);
  for (let k = 0; k < n; k++) {
    const x = x0 + k * pw + 0.8;
    outlined(g, vf(g, 325, 348, c[0], c[1]), () => g.rect(x, 326, pw - 1.6, 21 + (k % 2) * 1.5), 1);
    g.fillStyle = 'rgba(236,226,200,.55)';
    g.fillRect(x + 1, 342 + (k % 2) * 1.5, pw - 3.6, 1.2);
    g.fillStyle = 'rgba(255,236,200,.12)';
    g.fillRect(x + 1, 327, 1, 18);
  }
  if (crest) mon(g, (x0 + x1) / 2, 335, 6, 'rgba(236,226,200,.85)');
}

function paintGround(g) {
  const r = seeded(9137);
  g.fillStyle = vf(g, 312, 420, '#3a2614', '#1c1209');
  g.fillRect(2, 312, W - 4, 108);
  latticeBay(g, 7, 86);
  latticeBay(g, 580, 659);
  shelfBay(g, 93, 172, r);
  standBay(g, 179, 251);
  trayBay(g, 415, 487);
  lengthsBay(g, 494, 573);
  doorBay(g, 261, 405);
  for (const [a, b] of [[93, 172], [179, 251], [415, 487], [494, 573]]) bayFloor(g, a, b);
  footing(g, 0, 7);
  footing(g, 659, 666);
  // The posts: plain, the door's thicker, each on a stone.
  for (const [a, b] of POSTS) {
    post(g, a, 312, 414, b - a);
    outlined(g, vf(g, 412, 420, '#8a8478', '#4a463e'), () => g.rect(a - 2, 413, b - a + 4, 7), 1);
  }
  // The lintel the front hangs from, and the eave's shade on everything under it.
  outlined(g, vf(g, 312, 324, LAC[0], LAC[1], LAC[2]), () => g.rect(-4, 312, W + 8, 12), 1.4);
  g.fillStyle = 'rgba(255,226,186,.08)';
  g.fillRect(-4, 312.6, W + 8, 1);
  const sh = g.createLinearGradient(0, 324, 0, 346);
  sh.addColorStop(0, 'rgba(6,4,2,.5)');
  sh.addColorStop(1, 'rgba(6,4,2,0)');
  g.fillStyle = sh;
  g.fillRect(0, 324, W, 22);
  halfNoren(g, 96, 169, SHIBU, true);
  halfNoren(g, 497, 570, AI, false);
}

// ---------- The storeys above (the walkway over the shop at 310, the roof at -50) ----------

// Storey A (220-310): lattice and paper either side of the house's board.
function storeyA(g, r) {
  plaster(g, 0, 222, W, 60, r, 6);
  boards(g, 0, 282, W, 28, r);
  nuki(g, 0, W, 234);
  nuki(g, 0, W, 280);
  lattice(g, 20, 242, 76, 32, true);
  townShoji(g, 126, 242, 82, 34, true);
  sudare(g, 126, 242, 82, 15);
  lattice(g, 458, 242, 82, 32, false);
  townShoji(g, 570, 242, 76, 34, true);
  for (const x of [0, 111, 222, 440, 555, 659]) post(g, x, 222, 310);
}

// The house's board: dark zelkova under its own little roof, the crest gilded, a bolt and a robe carved either side of it.
function signboard(g, r) {
  const x0 = 238;
  const x1 = 428;
  // Two brackets under it, out of the frame.
  for (const x of [x0 + 18, x1 - 24]) outlined(g, vf(g, 286, 296, LAC[0], LAC[2]), () => g.rect(x, 286, 6, 10), 1);
  outlined(g, vf(g, 244, 288, '#5a3e26', '#3a2616', '#1e140a'), () => g.rect(x0, 244, x1 - x0, 44), 1.8);
  g.fillStyle = 'rgba(0,0,0,.28)';
  for (let x = x0 + 6; x < x1; x += 9 + r() * 7) g.fillRect(x, 246, 0.9, 40);
  g.strokeStyle = 'rgba(255,226,186,.14)';
  g.lineWidth = 0.8;
  g.strokeRect(x0 + 4, 248, x1 - x0 - 8, 36);
  // The crest, gilded and raised: a dark edge under, the leaf's own light over.
  mon(g, CX + 0.8, 267.6, 15, 'rgba(0,0,0,.55)');
  g.save();
  mon(g, CX, 266.4, 15, hf(g, CX - 15, CX + 15, LEAF[0], LEAF[1], LEAF[2]));
  g.restore();
  // Carved waves at both ends, dull leaf in the cut, as on the relief upstairs.
  for (const ex of [x0 + 30, x1 - 30]) {
    for (const [dx, dy, ink, w] of [[0.6, 0.8, 'rgba(0,0,0,.5)', 2], [0, 0, LEAF[2], 1.2]]) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.beginPath();
      for (let row = 0; row < 3; row++) {
        for (let k = -1; k <= 1; k++) {
          const cx = ex + k * 10 + (row % 2) * 5 + dx - 2.5;
          const cy = 278 - row * 6 + dy;
          if (row === 2 && k !== 0) continue;
          g.moveTo(cx - 5, cy);
          g.arc(cx, cy, 5, Math.PI, 0);
          g.moveTo(cx - 2.6, cy);
          g.arc(cx, cy, 2.6, Math.PI, 0);
        }
      }
      g.stroke();
    }
  }
  // Its roof: a short run of tiles, a ridge, the shade on the board.
  const sh = g.createLinearGradient(0, 244, 0, 256);
  sh.addColorStop(0, 'rgba(0,0,0,.5)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sh;
  g.fillRect(x0, 244, x1 - x0, 12);
  eave(g, 236, x0 - 14, x1 + 14);
  outlined(g, vf(g, 226, 234, TILE[0], TILE[2]), () => g.rect(x0 - 2, 227, x1 - x0 + 4, 7), 1);
  for (const x of [x0 - 4, x1 + 4]) outlined(g, '#1a1e26', () => g.roundRect(x - 5, 223, 10, 10, 3), 1);
}

// Storey B (130-220): the balcony gallery. Paper all along, a room open with a robe airing, the morning glory up its strings, a fern ball.
function storeyB(g, r) {
  boards(g, 0, 132, W, 88, r, BOARD, 8);
  const modes = ['lit', 'blind', 'open', 'lit', 'amado', 'dark'];
  modes.forEach((m, k) => {
    const x = BAYS[k] + 8;
    const w = BAYS[k + 1] - BAYS[k] - 16;
    if (m === 'amado') return amado(g, x, 142, w, 48);
    if (m === 'open') {
      // The paper slid back: the room's warm back wall, a robe spread on its stand to air.
      g.fillStyle = vf(g, 142, 190, '#a87038', '#5a3818');
      g.fillRect(x, 142, w, 48);
      const p = g.createRadialGradient(x + 14, 176, 2, x + 14, 176, 60);
      p.addColorStop(0, 'rgba(255,214,150,.4)');
      p.addColorStop(1, 'rgba(255,214,150,0)');
      g.fillStyle = p;
      g.fillRect(x, 142, w, 48);
      ln(g, LAC[1], 2, x + w / 2 - 30, 148, x + w / 2 + 30, 148);
      for (const dx of [-26, 26]) ln(g, LAC[1], 2, x + w / 2 + dx, 148, x + w / 2 + dx, 190);
      robe(g, x + w / 2, 150, 0.66, ['#d8a49a', '#9a6458'], '#5a2a24', fanMotif);
      townShoji(g, x - 2, 142, 18, 48, true);
      townShoji(g, x + w - 16, 142, 18, 48, true);
      return;
    }
    townShoji(g, x, 142, w, 48, m !== 'dark');
    if (m === 'blind') sudare(g, x, 142, w, 26);
  });
  for (const x of BAYS) post(g, x === W ? W - 7 : x, 132, 214);
  // The floor juts out on its joists, then the rail: close balusters, a top rail with a lit edge, a post at every bay.
  g.fillStyle = vf(g, 192, 204, '#24180e', '#4a3828');
  g.fillRect(-8, 192, W + 16, 12);
  for (let y = 195; y < 204; y += 3) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(-8, y, W + 16, 0.7);
  }
  outlined(g, vf(g, 204, 212, LAC[0], LAC[2]), () => g.rect(-8, 204, W + 16, 8), 1.4);
  g.fillStyle = LAC[2];
  g.fillRect(-6, 212, W + 12, 4);
  for (let x = -4; x < W + 4; x += 12) {
    g.fillStyle = '#4a3828';
    g.fillRect(x, 212.4, 5, 3.4);
  }
  g.fillStyle = LAC[1];
  for (let x = -4; x < W + 4; x += 6.2) g.fillRect(x, 186, 2, 18);
  g.fillStyle = 'rgba(255,226,186,.08)';
  for (let x = -4; x < W + 4; x += 6.2) g.fillRect(x, 186, 0.6, 18);
  outlined(g, vf(g, 181, 186, LAC[0], LAC[2]), () => g.rect(-8, 181, W + 16, 5), 1.2);
  outlined(g, LAC[1], () => g.rect(-6, 199, W + 12, 3), 0.8);
  g.fillStyle = 'rgba(255,226,186,.2)';
  g.fillRect(-8, 181.4, W + 16, 0.9);
  for (const x of BAYS) outlined(g, hf(g, x - 3, x + 3, LAC[0], LAC[2]), () => g.rect(x - 3, 177, 6, 27), 1);
  // Morning glory from a pot on the rail's end, up strings to the eave: leaves heart-shaped, flowers shut for the night.
  const px = 610;
  outlined(g, vf(g, 196, 204, '#6a5a4a', '#2a221a'), () => g.rect(px - 9, 195, 18, 9), 1);
  for (const sx of [592, 606, 620, 634]) {
    ln(g, 'rgba(200,190,160,.35)', 0.6, sx, 196, sx + (sx - 613) * 0.3, 138);
    for (let y = 194; y > 140; y -= 5 + r() * 4) {
      const x = sx + (sx - 613) * 0.3 * ((196 - y) / 58) + Math.sin(y * 0.4 + sx) * 2.4;
      const leaf = (lx, ly, s, a) => {
        g.save();
        g.translate(lx, ly);
        g.rotate(a);
        g.scale(s, s);
        g.fillStyle = r() < 0.5 ? '#2e5230' : '#3a6638';
        g.beginPath();
        g.moveTo(0, 4);
        g.bezierCurveTo(-5, 0, -4, -5, 0, -2.6);
        g.bezierCurveTo(4, -5, 5, 0, 0, 4);
        g.fill();
        g.restore();
      };
      leaf(x + (r() < 0.5 ? -3 : 3), y, 0.9 + r() * 0.5, (r() - 0.5) * 1.4);
      if (r() < 0.16) {
        blob(g, '#6a8ab8', x + 2, y - 2, 1.6, 2.6, 0.4);
        blob(g, 'rgba(240,236,224,.6)', x + 2, y - 3.6, 0.8, 0.8);
      }
    }
  }
  // A ball of fern on a cord from the eave over the gallery's second bay.
  const fx = 168;
  ln(g, '#2a2018', 0.8, fx, 136, fx, 152);
  blob(g, '#3a4a2a', fx, 158, 7, 6);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    ln(g, k % 2 ? '#4e7a3e' : '#3a6432', 1.1, fx + Math.cos(a) * 5, 158 + Math.sin(a) * 4, fx + Math.cos(a) * 11, 158 + Math.sin(a) * 9 + 2);
  }
}

// Storey C (40-130): a plaster storey, few windows, the plaster relief of a crane over waves in the middle.
function storeyC(g, r) {
  plaster(g, 0, 42, W, 86, r, 24);
  // The relief: raised plaster, lit along its tops, shaded under.
  const rx0 = 252;
  const rx1 = 414;
  outlined(g, vf(g, 56, 116, '#7e786a', '#5a5548'), () => g.rect(rx0, 56, rx1 - rx0, 60), 1.4);
  g.strokeStyle = 'rgba(255,250,236,.3)';
  g.lineWidth = 1;
  g.strokeRect(rx0 + 3, 59, rx1 - rx0 - 6, 54);
  const raised = (path, w = 1.6) => {
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(30,26,20,.45)';
    g.lineWidth = w + 0.8;
    g.save();
    g.translate(0.8, 1);
    g.beginPath();
    path();
    g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(236,230,212,.7)';
    g.lineWidth = w;
    g.beginPath();
    path();
    g.stroke();
    g.lineCap = 'butt';
  };
  for (let row = 0; row < 3; row++) {
    raised(() => {
      for (let x = rx0 + 10 + (row % 2) * 9; x < rx1 - 8; x += 18) {
        g.moveTo(x - 9, 108 - row * 6);
        g.arc(x, 108 - row * 6, 9, Math.PI, 0);
      }
    }, 1.2);
  }
  // The crane, wings up, in raised plaster: a shade under each piece, the piece, its lit top edge.
  const piece = (path) => {
    g.save();
    g.translate(1, 1.4);
    g.fillStyle = 'rgba(30,26,20,.5)';
    g.beginPath();
    path();
    g.fill();
    g.restore();
    g.fillStyle = '#b4ac96';
    g.beginPath();
    path();
    g.fill();
    g.strokeStyle = 'rgba(255,250,236,.45)';
    g.lineWidth = 0.8;
    g.stroke();
  };
  piece(() => {
    g.moveTo(330, 80);
    g.quadraticCurveTo(312, 64, 292, 60);
    g.quadraticCurveTo(306, 70, 312, 76);
    g.quadraticCurveTo(320, 80, 334, 84);
    g.closePath();
  });
  piece(() => g.ellipse(342, 82, 17, 6.4, -0.12, 0, Math.PI * 2));
  piece(() => {
    g.moveTo(354, 78);
    g.quadraticCurveTo(366, 70, 378, 70);
    g.lineTo(379, 73.4);
    g.quadraticCurveTo(368, 74, 356, 83);
    g.closePath();
  });
  piece(() => g.arc(380, 71.4, 3.4, 0, Math.PI * 2));
  piece(() => {
    g.moveTo(336, 80);
    g.quadraticCurveTo(328, 58, 314, 46);
    g.quadraticCurveTo(334, 54, 346, 66);
    g.quadraticCurveTo(350, 74, 350, 79);
    g.closePath();
  });
  ln(g, 'rgba(236,230,212,.7)', 1.2, 383, 72, 392, 74);
  ln(g, 'rgba(236,230,212,.7)', 1, 328, 86, 308, 96);
  ln(g, 'rgba(236,230,212,.7)', 1, 330, 87, 312, 99);
  blob(g, 'rgba(176,58,40,.85)', 380.4, 69, 1.6, 1.2);
  // Its windows: lattice lit low, paper, paper behind a blind, a shutter.
  lattice(g, 26, 66, 66, 40, true, 5);
  townShoji(g, 134, 62, 66, 46, true);
  townShoji(g, 466, 62, 66, 46, true);
  sudare(g, 466, 62, 66, 22);
  amado(g, 574, 66, 66, 40);
  // Sills and the rain's streaks under them.
  for (const [x, w] of [[24, 70], [132, 70], [464, 70], [572, 70]]) {
    outlined(g, LAC[1], () => g.rect(x, 108, w, 3), 0.8);
    const st = g.createLinearGradient(0, 111, 0, 126);
    st.addColorStop(0, 'rgba(40,36,30,.3)');
    st.addColorStop(1, 'rgba(40,36,30,0)');
    g.fillStyle = st;
    g.fillRect(x + 6, 111, w - 12, 15);
  }
  for (const x of [0, 111, 222, 440, 555, 659]) post(g, x, 42, 126);
  nuki(g, 0, W, 44, 4);
}

// Storey D (-50 to 40): the storage loft under the roof: plaster, three windows of plastered slats, one with a lamp behind.
function storeyD(g, r) {
  plaster(g, 0, -48, W, 82, r, 46);
  [[111 - 44, false], [333 - 44, true], [555 - 44, false]].forEach(([x, lit]) => {
    outlined(g, vf(g, -24, 16, '#7a7464', '#4e4a3e'), () => g.roundRect(x - 6, -24, 100, 40, 6), 1.4);
    g.fillStyle = lit ? vf(g, -18, 10, '#b07a3a', '#5a3616') : '#100e0c';
    g.fillRect(x, -18, 88, 28);
    for (let sx = x + 3; sx < x + 86; sx += 7.6) {
      outlined(g, hf(g, sx, sx + 4.4, '#bcb49e', '#7a7464'), () => g.roundRect(sx, -18, 4.4, 28, 2.2), 0.6);
    }
  });
  for (const x of [0, 222, 437, 659]) post(g, x, -48, 36);
  nuki(g, 0, W, -46, 4);
  nuki(g, 0, W, 22, 4);
}

function paintFront(g) {
  const r = seeded(5521);
  storeyD(g, r);
  storeyC(g, r);
  storeyB(g, r);
  storeyA(g, r);
  signboard(g, r);
  eave(g, 36);
  eave(g, 126);
  eave(g, 216);
}

// ---------- The roof (eave at -50) ----------
function paintRoof(g) {
  const r = seeded(8803);
  tiledRoof(g, 0, W, -50, -100, r);
  // The ridge: stacked tiles, a dark gable tile at each end.
  outlined(g, vf(g, -110, -98, TILE[0], TILE[2]), () => g.rect(16, -109, W - 32, 11), 1.4);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = 20; x < W - 20; x += 5) g.fillRect(x, -108, 1, 9);
  g.fillStyle = 'rgba(190,200,215,.18)';
  g.fillRect(16, -109, W - 32, 1.2);
  for (const x of [16, W - 16]) {
    outlined(g, vf(g, -124, -96, '#3a404c', '#10141a'), () => {
      g.moveTo(x - 12, -96);
      g.lineTo(x - 10, -118);
      g.quadraticCurveTo(x, -126, x + 10, -118);
      g.lineTo(x + 12, -96);
      g.closePath();
    }, 1.4);
    outlined(g, '#2a303a', () => g.arc(x, -110, 4, 0, Math.PI * 2), 0.8);
  }
  // Moss and weeds where the tiles hold water.
  for (let k = 0; k < 30; k++) blob(g, r() < 0.5 ? 'rgba(80,110,70,.5)' : 'rgba(110,130,80,.35)', 20 + r() * (W - 40), -60 - r() * 34, 2 + r() * 3, 1 + r());
  for (const x of [140, 452]) for (let k = 0; k < 4; k++) ln(g, '#4a6a3a', 0.9, x + k * 2, -109, x + k * 3 - 4, -116 - r() * 5);
  // The lookout in the middle: lattice lit low, its own roof.
  const a = CX - 46;
  const b = CX + 46;
  plaster(g, a, -150, b - a, 42, r, 10);
  lattice(g, a + 10, -144, b - a - 20, 26, true, 4.6);
  for (const x of [a, b - 6]) post(g, x, -152, -108, 6);
  nuki(g, a, b, -116, 4);
  tiledRoof(g, a - 6, b + 6, -150, -174, r);
  outlined(g, vf(g, -181, -172, TILE[0], TILE[2]), () => g.rect(a + 10, -181, b - a - 20, 8), 1);
  // Fire buckets stacked on the ridge, to the left.
  for (const [dx, dy] of [[-9, 0], [0, 0], [9, 0], [-4.5, -8], [4.5, -8], [0, -16]]) {
    outlined(g, vf(g, -119 + dy, -110 + dy, '#a8844a', '#6a4e24'), () => g.roundRect(150 + dx - 4, -119 + dy, 8, 9, 1.4), 0.9);
    g.fillStyle = '#2a1c10';
    g.fillRect(150 + dx - 4, -116 + dy, 8, 1);
  }
  // The dyer's drying frame on the right: two poles off the ridge, a brace, the bar the lengths hang from.
  for (const x of [486, 612]) {
    outlined(g, hf(g, x - 2, x + 2, '#8a7a4a', '#4a3e22'), () => g.rect(x - 2, -206, 4, 100), 0.9);
  }
  ln(g, '#5a4a2a', 1.6, 486, -150, 612, -190);
  outlined(g, vf(g, -210, -204, '#8a7a4a', '#4a3e22'), () => g.rect(478, -210, 142, 5), 1);
}

// The lengths drying on the roof's frame (live, in the wind).
const DRY = [
  ['#2c4270', '#16223e', 'shibori'],
  ['#9a5a30', '#5a3018', null],
  ['#c8bea4', '#8a826c', 'stripe'],
  ['#3e5a6a', '#1e2e38', null],
];
const dryX = (k) => 496 + k * 30;
const dryCloth = (k) =>
  sprite(`gfdry${k}`, [-1, -1, 22, 100], (g) => {
    const [a, b, pat] = DRY[k];
    const len = 92 - (k % 2) * 14;
    outlined(g, vf(g, 0, len, a, b), () => g.rect(0, 0, 20, len), 1);
    if (pat === 'shibori') {
      for (let y = 8; y < len - 4; y += 9) for (let x = 4 + ((y / 9) % 2) * 5; x < 18; x += 10) {
        g.strokeStyle = 'rgba(230,226,214,.6)';
        g.lineWidth = 0.9;
        g.strokeRect(x - 2, y - 2, 4, 4);
      }
    } else if (pat === 'stripe') {
      g.fillStyle = 'rgba(60,50,40,.4)';
      for (let x = 2; x < 19; x += 4) g.fillRect(x, 1, 1.2, len - 2);
    }
    g.fillStyle = 'rgba(255,240,210,.14)';
    g.fillRect(1, 1, 1.2, len - 2);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(15, 1, 5, len - 2);
  });

// ---------- Sprites ----------
const groundSprite = () => sprite('gfground', [-10, 306, W + 20, 116], paintGround);
const frontSprite = () => sprite('gffront', [-24, -56, W + 48, 368], paintFront);
const roofSprite = () => sprite('gfroof', [-40, -214, W + 80, 170], paintRoof);

// The door's curtain: three long indigo panels, the crest across the middle one, split to walk through.
const norenSprite = () =>
  sprite('gfnoren', [-74, -2, 148, 54], (g) => {
    const pw = 44;
    ln(g, LAC[2], 2.4, -70, 0, 70, 0);
    for (let k = -1; k <= 1; k++) {
      const x = k * (pw + 2) - pw / 2;
      outlined(g, vf(g, 0, 48, AI[0], AI[1]), () => g.rect(x, 1, pw, 46 + (k === 0 ? 1 : 0)), 1.2);
      g.fillStyle = 'rgba(236,226,200,.7)';
      g.fillRect(x + 1, 41, pw - 2, 1.4);
      g.fillStyle = 'rgba(255,236,200,.1)';
      g.fillRect(x + 1.4, 2, 1.2, 38);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(x + pw - 6, 2, 5, 44);
    }
    mon(g, 0, 18, 11, 'rgba(236,226,200,.9)');
  });

// The house's big lanterns at the door: round paper, black caps, the crest in its own dye.
export const monLanternSprite = () =>
  sprite('gflantern', [-16, -2, 32, 56], (g) => {
    ln(g, INK, 1.2, 0, 0, 0, 7);
    outlined(g, '#1a1410', () => g.rect(-8, 6, 16, 5), 1);
    outlined(g, hf(g, -14, 14, '#c89a5a', '#fff0c8', '#d8a860'), () => g.ellipse(0, 28, 14, 18, 0, 0, Math.PI * 2), 1.4);
    g.strokeStyle = 'rgba(120,70,20,.35)';
    g.lineWidth = 0.7;
    for (let y = 14; y < 44; y += 4) {
      const w = Math.sqrt(Math.max(0, 1 - ((y - 28) / 18) ** 2)) * 14;
      g.beginPath();
      g.moveTo(-w, y);
      g.lineTo(w, y);
      g.stroke();
    }
    mon(g, 0, 28, 8, '#7a2a1c');
    outlined(g, '#1a1410', () => g.rect(-8, 45, 16, 5), 1);
  });

// What hangs on the house for the street's lanterns (town.js `life`): the two big ones at the door, two small at its ends.
export const gofukuLanterns = (h, y) => [
  { x: h.x + 46, y, pale: true, glow: true, back: true },
  { x: h.x + 242, y, mon: true, glow: true, back: true },
  { x: h.x + 424, y, mon: true, glow: true, back: true },
  { x: h.x + 620, y, pale: true, glow: true, back: true },
];

// The lamps inside breathing; baked once.
const glowSprite = () =>
  sprite('gfglow', [-40, -40, 80, 80], (g) => {
    const p = g.createRadialGradient(0, 0, 2, 0, 0, 40);
    p.addColorStop(0, 'rgba(255,206,130,.5)');
    p.addColorStop(1, 'rgba(255,206,130,0)');
    g.fillStyle = p;
    g.fillRect(-40, -40, 80, 80);
  });
const LAMPS = [[105, 372], [CX, 362], [189, 372], [553, 376]];

// The clerk at his desk: a cast look of the town's (townfolk.js `banto`), sat, his abacus.
const CLERK_X = 140;

let brushAt = -1e9;
// The front, on the houses' plane (town.js wraps it). you: town.js's `seen` (where you are, whether you move).
// Its three long eaves, stood out from the front (townrelief.js, Dec 17).
const EAVES = [36, 126, 216].map((y) => ({ k: 'eave', x0: -14, x1: W + 14, y0: y - 5, y1: y + 17 }));
export const drawGofukuRelief = (g, h, vx, vy, view) => drawRelief(g, frontSprite(), h.x, h.dy, EAVES, vx, vy, view);
export function drawGofuku(g, h, view, now, you) {
  const x = h.x;
  const dy = h.dy;
  if (dy - 6 > view.t) {
    stamp(g, roofSprite(), x, dy);
    for (let k = 0; k < DRY.length; k++) drawWavingCloth(g, dryCloth(k), x + dryX(k), -204 + dy, now + k * 900);
  }
  stamp(g, frontSprite(), x, dy);
  stamp(g, groundSprite(), x, dy);
  // The lamps inside, breathing.
  for (let k = 0; k < LAMPS.length; k++) {
    const [lx, ly] = LAMPS[k];
    g.globalAlpha = 0.5 + 0.18 * Math.sin(now / (380 + k * 70) + k) + 0.08 * Math.sin(now / 97 + k * 3);
    stamp(g, glowSprite(), x + lx, ly + dy);
  }
  g.globalAlpha = 1;
  // The clerk at his desk, working his abacus, then the desk and screen in front of him.
  g.save();
  g.beginPath();
  g.rect(x + 93, 322 + dy, 79, 67);
  g.clip();
  stamp(g, folkSprite('banto', Math.floor(now / 900) % 2, 1, 'sit'), x + CLERK_X, 406 + dy);
  g.restore();
  g.save();
  g.translate(x, dy);
  deskFront(g, 93);
  g.restore();
  // The wind chime under the gallery's eave: it swings, and more when you pass under on the walkway.
  const cx = x + 498;
  const sw = Math.sin(now * 0.0021) * 0.12 + Math.sin(now * 0.0057) * 0.05 + (Math.abs(you.x - cx) < 40 && Math.abs(you.y - 310 - dy) < 30 ? Math.sin(now * 0.02) * 0.2 : 0);
  g.save();
  g.translate(cx, 138 + dy);
  g.rotate(sw);
  ln(g, '#2a2018', 0.7, 0, 0, 0, 8);
  outlined(g, 'rgba(200,226,236,.75)', () => g.arc(0, 12, 4.4, Math.PI, 0), 0.8);
  g.fillStyle = 'rgba(200,226,236,.75)';
  g.fillRect(-4.4, 12, 8.8, 1.4);
  ln(g, '#2a2018', 0.6, 0, 12, 0, 20);
  outlined(g, '#e8dcc0', () => g.rect(-2, 20, 4, 10), 0.6);
  g.restore();
  // The door's curtain: it swings when you walk through it.
  if (you.moving && Math.abs(you.y - 420 - dy) < 40 && Math.abs(you.x - (x + CX)) < 72 && now - brushAt > 900) brushAt = now;
  const a = now - brushAt;
  const swing = (a < 2000 ? Math.sin(a / 110) * Math.exp(-a / 600) * 0.3 : 0) + Math.sin(now * 0.0013) * 0.012;
  g.save();
  g.translate(x + CX, 325 + dy);
  g.transform(1, 0, swing, 1, 0, 0);
  stamp(g, norenSprite());
  g.restore();
}

// ---------- Out front, on the street (town.js draws it a little in front of the house) ----------
function paintStreet(g) {
  const r = seeded(3301);
  for (const [x, w] of [[133, 44], [62, 14], [550, 34], [615, 20]]) {
    const p = g.createRadialGradient(x, 420, 1, x, 420, w);
    p.addColorStop(0, 'rgba(4,6,10,.5)');
    p.addColorStop(1, 'rgba(4,6,10,0)');
    g.save();
    g.translate(x, 420);
    g.scale(1, 0.16);
    g.translate(-x, -420);
    g.fillStyle = p;
    g.fillRect(x - w, 420 - w, w * 2, w * 2);
    g.restore();
  }
  // The fold-down bench in front of the clerk's bay, two bolts laid on it.
  const b0 = 98;
  const b1 = 168;
  for (const x of [b0 + 6, b1 - 8]) {
    ln(g, LAC[2], 2.4, x, 406, x + (x < 130 ? -4 : 4), 420);
  }
  ln(g, LAC[1], 1.6, b0 + 8, 410, b1 - 10, 414);
  outlined(g, vf(g, 400, 408, '#7a5a3a', '#3a2a1a'), () => g.rect(b0, 400, b1 - b0, 6), 1.2);
  g.fillStyle = 'rgba(0,0,0,.3)';
  for (let x = b0 + 12; x < b1; x += 14) g.fillRect(x, 400, 0.8, 6);
  g.fillStyle = 'rgba(255,226,186,.2)';
  g.fillRect(b0, 400.4, b1 - b0, 0.9);
  outlined(g, LAC[1], () => g.rect(b0 + 2, 406, b1 - b0 - 4, 3), 0.8);
  for (const [x, c] of [[b0 + 6, '#2e3f66']]) {
    outlined(g, c, () => g.roundRect(x, 393, 22, 7, 2), 0.9);
    boltEnd(g, x + 22, 396.5, 3.5, c);
    g.fillStyle = 'rgba(255,240,210,.16)';
    g.fillRect(x + 1, 393.6, 20, 1);
  }
  // The standing sign at the corner: a paper lamp on a post, the crest inked on its paper, its own little roof.
  const sx = 62;
  outlined(g, vf(g, 414, 420, LAC[0], LAC[2]), () => g.rect(sx - 11, 414, 22, 6), 1);
  outlined(g, LAC[1], () => g.rect(sx - 2.4, 396, 4.8, 18), 1);
  outlined(g, vf(g, 362, 398, LIT[0], LIT[1], LIT[2]), () => g.rect(sx - 10, 362, 20, 36), 1.4);
  for (const y of [362, 396]) outlined(g, LAC[1], () => g.rect(sx - 11, y - 1, 22, 3.4), 0.8);
  for (const dx of [-10, 10]) ln(g, LAC[2], 1.4, sx + dx, 362, sx + dx, 398);
  mon(g, sx, 378, 7, 'rgba(70,30,14,.85)');
  outlined(g, vf(g, 352, 360, TILE[0], TILE[2]), () => {
    g.moveTo(sx - 15, 361);
    g.quadraticCurveTo(sx - 7, 358, sx - 4, 352);
    g.lineTo(sx + 4, 352);
    g.quadraticCurveTo(sx + 7, 358, sx + 15, 361);
    g.closePath();
  }, 1.1);
  // Fire buckets on their stand, a water tub beside them.
  const fx = 524;
  outlined(g, vf(g, 410, 420, LAC[0], LAC[2]), () => g.rect(fx - 4, 410, 42, 4), 1);
  for (const x of [fx - 2, fx + 34]) ln(g, LAC[2], 2, x, 414, x, 420);
  const bucket = (x, y) => {
    outlined(g, hf(g, x - 5, x + 5, '#b8945a', '#7a5a2e'), () => {
      g.moveTo(x - 5.4, y - 10);
      g.lineTo(x + 5.4, y - 10);
      g.lineTo(x + 4.4, y);
      g.lineTo(x - 4.4, y);
      g.closePath();
    }, 0.9);
    g.fillStyle = '#2a1c10';
    g.fillRect(x - 5, y - 7, 10, 1);
    g.fillRect(x - 4.6, y - 3, 9.2, 1);
  };
  for (let row = 0; row < 3; row++) for (let k = 0; k < 3 - row; k++) bucket(fx + 7 + row * 6 + k * 12, 410 - row * 10);
  outlined(g, hf(g, fx + 40, fx + 62, '#8a6a3a', '#4a361a'), () => g.roundRect(fx + 40, 396, 22, 24, 2), 1.2);
  for (const y of [400, 412]) {
    g.fillStyle = '#1e1610';
    g.fillRect(fx + 40, y, 22, 1.6);
  }
  outlined(g, vf(g, 395, 399, '#1e2c3c', '#0e1620'), () => g.ellipse(fx + 51, 397, 10, 2.4, 0, 0, Math.PI * 2), 0.8);
  // The bonsai shelf by the right lattice: a plank on two legs, a pine and a maple in shallow pots.
  const bx = 598;
  outlined(g, vf(g, 400, 404, '#7a5a3a', '#3a2a1a'), () => g.rect(bx, 400, 34, 4), 1);
  for (const x of [bx + 4, bx + 28]) ln(g, LAC[2], 2, x, 404, x, 420);
  outlined(g, '#5a4a40', () => g.roundRect(bx + 3, 395, 14, 5, 1.4), 0.8);
  ln(g, '#3a2a1a', 1.6, bx + 10, 395, bx + 8, 388, bx + 13, 382);
  for (const [dx, dy, s] of [[-4, -8, 6], [6, -14, 5], [1, -18, 3.4]]) blob(g, '#24402c', bx + 10 + dx, 395 + dy, s, 2.4);
  outlined(g, '#3e4a58', () => g.roundRect(bx + 20, 395, 12, 5, 1.4), 0.8);
  ln(g, '#3a2a1a', 1.2, bx + 26, 395, bx + 25, 386);
  for (let k = 0; k < 9; k++) blob(g, k % 2 ? '#a8482a' : '#c86a34', bx + 21 + r() * 10, 381 + r() * 8, 2.2, 1.6);
}
const streetSprite = () => sprite('gfstreet', [-12, 348, W + 24, 74], paintStreet);

// A cat asleep on the bench, curled: its side rises and falls.
const catSprite = () =>
  sprite('gfcat', [-12, -10, 24, 12], (g) => {
    blob(g, '#e8dcc4', 0, -4, 10, 5.4);
    blob(g, '#4a3424', -3, -6, 4.6, 3);
    blob(g, '#c8843a', 4, -3, 3.4, 2.4);
    blob(g, '#e8dcc4', 7, -3, 4, 3.4);
    g.fillStyle = '#e8dcc4';
    for (const dx of [5, 9]) {
      g.beginPath();
      g.moveTo(7 + dx - 7 - 1.6, -5);
      g.lineTo(7 + dx - 7, -9);
      g.lineTo(7 + dx - 7 + 1.6, -5);
      g.fill();
    }
    ln(g, '#4a3424', 2, -9, -1, -2, 1, 5, 0.4);
    ln(g, 'rgba(0,0,0,.4)', 0.8, 6, -2.6, 8.6, -2.4);
  });

export function drawGofukuStreet(g, h, now) {
  stamp(g, streetSprite(), h.x, h.dy);
  g.globalAlpha = 0.42 + 0.1 * Math.sin(now / 430);
  stamp(g, glowSprite(), h.x + 62, 380 + h.dy);
  g.globalAlpha = 1;
  const breath = 1 + Math.sin(now / 1100) * 0.04;
  g.save();
  g.translate(h.x + 152, 400 + h.dy);
  g.scale(1, breath);
  stamp(g, catSprite());
  g.restore();
}
