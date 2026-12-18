// Bourbon's little ones (moved out of art.js Dec 10): one painter for every area and his fight; art.js re-exports it.
// Dec 16 (Adrian: "make it look like rock creatures, not humans, just creatures rocks thingy", after his own look became The Hermit):
// a living rock on four stubby stone legs. A boulder dome laid with overlapping rock plates, moss grown over the top with his red mushroom
// and two white ones, his spiral worn into the flank, a two-stone tail; a blunt wedge of a head thrust out low under the front plate, a
// gold pinpoint eye deep under a heavy brow ledge, a wide jaw of stubby stone teeth. Shapes and numbers mine, unseen in play. Before it
// (Dec 10, his "looks like him, intimidating, triple A"): a squat brute on two legs in his old crown and tusks, in git before this.
// Lit like the War Room's: a key light high in front, a core shadow low at the back, a cool rim on the back edge, a contact shadow on the
// ground. Moss is a cluster of lumps under one outline, lit tips, dark specks. Facing right, feet at 0. frame 0 and 1 walk, 2 is
// flattened, 3 is shot.
import { INK, outlined, sprite } from './heroes.js';

export const babySprite = (frame) => sprite(`baby${frame}`, [-22, -42, 44, 44], (g) => paintBaby(g, frame));
const TAU = Math.PI * 2;
const BR = { lit: '#c4bdae', mid: '#8e877a', dark: '#4a453d', deep: '#24211c', crack: '#1e1a15' };
// Moss: a little brighter than the stone, not a crown.
const BM = { lit: '#a3b878', mid: '#6c8a4c', dark: '#3f5634', deep: '#2a3a24' };
const dot = (g, fill, x, y, a, b = a, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
// Stone shading: lit high in front, falling to the deep at the back and underneath.
const stone = (g, x, y, r) => {
  const f = g.createRadialGradient(x + r * 0.35, y - r * 0.45, r * 0.05, x, y, r * 1.25);
  f.addColorStop(0, BR.lit);
  f.addColorStop(0.45, BR.mid);
  f.addColorStop(0.85, BR.dark);
  f.addColorStop(1, BR.deep);
  return f;
};
// Moss: a cluster of lumps [x, y, r] under one ink outline, a shared light, a lit tip on each upper lump, dark specks between.
function moss(g, lumps, y0, y1, edge = 1.6) {
  g.fillStyle = INK;
  for (const [x, y, r] of lumps) {
    g.beginPath();
    g.arc(x, y, r + edge, 0, TAU);
    g.fill();
  }
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, BM.lit);
  f.addColorStop(0.5, BM.mid);
  f.addColorStop(1, BM.dark);
  g.fillStyle = f;
  for (const [x, y, r] of lumps) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  // Lit tips only on the lumps that face up; fibres drawn into each.
  for (const [x, y, r] of lumps) {
    if (y - r < y0 + (y1 - y0) * 0.55) dot(g, 'rgba(228,234,196,.3)', x + r * 0.1, y - r * 0.55, r * 0.5, r * 0.2, -0.2);
    g.strokeStyle = 'rgba(52,58,42,.4)';
    g.lineWidth = 0.45;
    g.beginPath();
    for (const dx of [-0.4, 0.3]) {
      g.moveTo(x + dx * r, y - r * 0.2);
      g.quadraticCurveTo(x + dx * r * 1.3, y + r * 0.3, x + dx * r * 1.1, y + r * 0.75);
    }
    g.stroke();
  }
}
// A stubby stone leg: a short pillar with a broad blunt foot, three toe grooves, lit along its front edge when near.
function leg(g, x, lift, near) {
  const fill = near ? BR.mid : BR.dark;
  const y = -lift;
  const path = () => {
    g.moveTo(x - 2.6, y - 11);
    g.bezierCurveTo(x - 5.6, y - 8, x - 5.4, y - 2.4, x - 3.4, y - 0.4);
    g.quadraticCurveTo(x - 1, y + 0.4, x + 1.6, y);
    g.quadraticCurveTo(x + 3.4, y + 0.4, x + 5.2, y - 0.2);
    g.quadraticCurveTo(x + 6.4, y - 1.6, x + 4.6, y - 3);
    g.bezierCurveTo(x + 4.6, y - 6.6, x + 4.4, y - 9, x + 3, y - 11);
    g.closePath();
  };
  outlined(g, fill, path, 1.5);
  // Toe nubs worn round, a crease across the ankle.
  g.strokeStyle = BR.crack;
  g.lineWidth = 0.55;
  g.beginPath();
  g.moveTo(x + 1.6, y - 0.1);
  g.quadraticCurveTo(x + 2, y - 1.6, x + 2.8, y - 2.4);
  g.moveTo(x + 3.6, y - 0.2);
  g.quadraticCurveTo(x + 4, y - 1.2, x + 4.8, y - 1.8);
  g.moveTo(x - 3.2, y - 5.4);
  g.quadraticCurveTo(x - 0.4, y - 4.4, x + 2.8, y - 5.2);
  g.stroke();
  dot(g, near ? 'rgba(15,12,8,.25)' : 'rgba(15,12,8,.35)', x - 2.6, y - 4, 1.6, 3.4);
  if (near) {
    g.strokeStyle = 'rgba(255,245,220,.28)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x + 2.6, -10 - lift);
    g.quadraticCurveTo(x + 3, -5 - lift, x + 3.8, -2.4 - lift);
    g.stroke();
    dot(g, 'rgba(206,200,150,.7)', x - 1.6, -6 - lift, 0.8, 0.6);
  }
}
// The shell of the back: one boulder dome, heavier at the front shoulder.
function domePath(g) {
  g.moveTo(-17.4, -7.6);
  g.quadraticCurveTo(-19.8, -13, -17.6, -18.6);
  g.quadraticCurveTo(-16, -23.4, -11.4, -25.4);
  g.quadraticCurveTo(-7.6, -28.6, -2.6, -28.2);
  g.quadraticCurveTo(2.6, -29.4, 7, -26.4);
  g.quadraticCurveTo(12.6, -24, 14.6, -19.4);
  g.quadraticCurveTo(16.6, -13.4, 13.6, -8.6);
  g.quadraticCurveTo(-2, -4.2, -17.4, -7.6);
  g.closePath();
}
// Shards of stone standing up along its back, leaning back: [x, y base, height, lean, width].
const SHARDS = [[-13.4, -22.6, 6, -0.55, 3.4], [-7.6, -26.4, 8.4, -0.4, 4], [-1, -27.6, 9.6, -0.25, 4.4], [5.4, -25.8, 7.4, -0.12, 3.8]];
function shard(g, [x, y, h, lean, w], i) {
  const tip = [x + Math.sin(lean) * h, y - Math.cos(lean) * h];
  const path = () => {
    g.moveTo(x - w / 2, y + 1.4);
    g.quadraticCurveTo(x - w * 0.42, y - h * 0.5, tip[0] - 0.4, tip[1] + 0.4);
    g.lineTo(tip[0] + 0.6, tip[1] + 1.2);
    g.quadraticCurveTo(x + w * 0.5, y - h * 0.35, x + w / 2, y + 1.4);
    g.closePath();
  };
  outlined(g, i % 2 ? BR.mid : '#a39c8e', path, 1.2);
  // Its lit face and shade face, split down a crooked ridge.
  g.save();
  g.beginPath();
  path();
  g.clip();
  g.fillStyle = 'rgba(15,12,8,.42)';
  g.beginPath();
  g.moveTo(tip[0] + 0.1, tip[1]);
  g.lineTo(x + w * 0.12, y - h * 0.45);
  g.lineTo(x + 0.3, y + 2);
  g.lineTo(x + w, y + 2);
  g.lineTo(x + w, tip[1]);
  g.closePath();
  g.fill();
  dot(g, 'rgba(255,248,230,.3)', x - w * 0.2, y - h * 0.5, w * 0.12, h * 0.26, lean);
  g.restore();
}
// Its head: a blunt wedge of rock thrust out low under the front of the dome, a heavy brow ledge, a wide jaw.
function headPath(g, gape) {
  g.moveTo(9.4, -19.6);
  g.quadraticCurveTo(15.6, -22, 20.4, -18.4);
  g.quadraticCurveTo(22.2, -15.4, 21.4, -12.4 + gape * 0.3);
  g.lineTo(17.2, -11.2 + gape * 0.3);
  g.lineTo(10.4, -10.4);
  g.closePath();
}
function jawPath(g, gape) {
  g.moveTo(10.4, -10.8);
  g.lineTo(20.8, -12 + gape);
  g.quadraticCurveTo(21.4, -8.6 + gape, 18.6, -7.4 + gape);
  g.quadraticCurveTo(13.6, -6.2 + gape * 0.5, 9.8, -7.6);
  g.closePath();
}
// The plates laid over its back, back to front, each a rounded slab whose lower edge overhangs the next: [x, y, w, h, tilt].
const PLATES = [[-12.6, -17.6, 11, 9, 0.5], [-6.4, -24, 11.4, 8.4, 0.18], [1.6, -24.6, 11, 8.2, -0.12], [8, -19.4, 9.4, 8, -0.48]];
function plate(g, [x, y, w, h, a], i) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const path = () => {
    g.moveTo(-w / 2, h * 0.28);
    g.quadraticCurveTo(-w * 0.54, -h * 0.42, -w * 0.1, -h / 2);
    g.quadraticCurveTo(w * 0.42, -h * 0.56, w / 2, -h * 0.06);
    g.quadraticCurveTo(w * 0.46, h * 0.46, w * 0.06, h / 2);
    g.quadraticCurveTo(-w * 0.34, h * 0.56, -w / 2, h * 0.28);
    g.closePath();
  };
  g.beginPath();
  path();
  g.fillStyle = stone(g, w * 0.1, -h * 0.15, w * 0.6);
  g.fill();
  g.save();
  g.clip();
  // Dark under its overhanging lower edge, a lit lip along its top, a crack, lichen on some.
  dot(g, 'rgba(15,12,8,.45)', 0, h * 0.5, w * 0.6, h * 0.22);
  dot(g, 'rgba(255,248,230,.28)', -w * 0.05, -h * 0.34, w * 0.34, h * 0.1, 0.1);
  g.strokeStyle = BR.crack;
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(w * (0.1 + 0.05 * i), -h / 2);
  g.lineTo(w * 0.02, -h * 0.06);
  g.lineTo(w * 0.12, h * 0.2);
  g.stroke();
  if (i % 2) {
    dot(g, 'rgba(206,200,150,.75)', -w * 0.24, h * 0.06, 1.1, 0.8);
    dot(g, 'rgba(190,150,70,.65)', -w * 0.14, h * 0.14, 0.6, 0.5);
  }
  g.restore();
  g.beginPath();
  path();
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.stroke();
  g.restore();
}
function mushroom(g, x, y, k, red) {
  outlined(g, '#efe6cf', () => g.roundRect(x - 0.7 * k, y - 2.8 * k, 1.4 * k, 3 * k, 0.5 * k), 0.7);
  outlined(g, red ? '#cf3a22' : '#f2e6c6', () => {
    g.moveTo(x - 2.8 * k, y - 2.4 * k);
    g.quadraticCurveTo(x, y - 6.6 * k, x + 2.8 * k, y - 2.4 * k);
    g.closePath();
  }, 0.85);
  if (red) {
    dot(g, '#fff', x - 0.9 * k, y - 4.1 * k, 0.6 * k, 0.5 * k);
    dot(g, '#fff', x + 1.1 * k, y - 3.4 * k, 0.45 * k);
  } else dot(g, 'rgba(255,255,255,.6)', x - 0.6 * k, y - 4 * k, 0.8 * k, 0.35 * k);
}
// s: the stride (-1..1, which legs are up); shut: eyes shut; gape: jaw dropped.
function body(g, s, shut, gape) {
  const up = (k) => Math.max(0, k) * 2.2;
  // Far legs, in shadow.
  leg(g, -9.6, up(-s), false);
  leg(g, 7.6, up(s), false);
  // A short tail of two stones off the back.
  outlined(g, BR.dark, () => g.ellipse(-19.4, -9.6, 3, 2.4, 0.4, 0, TAU), 1.3);
  outlined(g, BR.mid, () => g.ellipse(-17.2, -11.4, 3.6, 3, 0.3, 0, TAU), 1.3);
  // The dome: shaded stone, the plates over it, its belly in shadow.
  g.beginPath();
  domePath(g);
  g.fillStyle = stone(g, 0, -18, 18);
  g.fill();
  g.save();
  g.clip();
  dot(g, 'rgba(15,12,8,.5)', 0, -5, 19, 4.6);
  for (let i = 0; i < PLATES.length; i++) plate(g, PLATES[i], i);
  // His spiral worn into the flank, under the plates.
  for (const [c, k, dy] of [['rgba(30,22,14,.55)', 0.75, 0], ['rgba(255,240,210,.2)', 0.45, 0.5]]) {
    g.strokeStyle = c;
    g.lineWidth = k;
    g.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 14) * TAU;
      const d = (2.3 * i) / 24;
      g[i ? 'lineTo' : 'moveTo'](-3 + Math.cos(a) * d, -11.6 + dy + Math.sin(a) * d);
    }
    g.stroke();
  }
  for (const [x, y] of [[-10, -10], [4, -10.4], [-14, -12.6], [9, -12]]) dot(g, 'rgba(25,20,15,.4)', x, y, 0.45);
  dot(g, 'rgba(15,12,8,.4)', -14.6, -12, 4, 6, 0.3);
  g.restore();
  g.beginPath();
  domePath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke();
  // A cool rim along the back edge.
  g.strokeStyle = 'rgba(185,205,225,.22)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-15.8, -21);
  g.quadraticCurveTo(-18.8, -15, -17, -9);
  g.stroke();
  // Moss grown over the top of the back, his mushrooms in it.
  for (let i = 0; i < SHARDS.length; i++) shard(g, SHARDS[i], i);
  // One mat of moss over the shards' feet (thin ink: thick rings on small lumps read as beads).
  moss(g, [[-11, -24.6, 2.2], [-8.6, -26.4, 2.4], [-6, -27.6, 2.6], [-3.2, -28.2, 2.4], [-0.4, -28.4, 2.5], [2.4, -27.9, 2.3], [4.8, -26.9, 2], [-5, -25.6, 2.2], [0.6, -26.2, 2.2]], -31, -24, 0.9);
  mushroom(g, -4.4, -29.6, 0.9, true);
  mushroom(g, 2.6, -29.4, 0.55, false);
  mushroom(g, 9.4, -25.6, 0.5, false);
  // The head, out under the dome's front; the jaw below it.
  outlined(g, BR.mid, () => jawPath(g, gape ? 2.2 : 0), 1.4);
  g.fillStyle = '#2a1712';
  g.beginPath();
  g.moveTo(11, -10.8);
  g.lineTo(20.4, -12 + (gape ? 1.2 : 0));
  g.lineTo(20.4, -11.4 + (gape ? 2.2 : 0));
  g.lineTo(11, -9.6 + (gape ? 0.8 : 0));
  g.closePath();
  g.fill();
  g.fillStyle = '#e6ddc4';
  for (const x of [13, 15.4, 17.8]) {
    g.beginPath();
    g.moveTo(x - 0.8, -10.9 + (gape ? 0.3 : 0));
    g.lineTo(x, -9.4 + (gape ? 0.6 : 0));
    g.lineTo(x + 0.8, -11 + (gape ? 0.3 : 0));
    g.closePath();
    g.fill();
  }
  g.beginPath();
  headPath(g, gape ? 1 : 0);
  g.fillStyle = stone(g, 16, -17, 7);
  g.fill();
  g.save();
  g.clip();
  dot(g, 'rgba(15,12,8,.35)', 11, -14, 3, 5);
  dot(g, 'rgba(255,248,230,.25)', 17, -18.6, 3, 1, -0.2);
  g.restore();
  g.beginPath();
  headPath(g, gape ? 1 : 0);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  // Its eye: a gold pinpoint deep in a dark socket under the brow ledge; shut, a dark seam.
  if (shut) {
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(14.4, -15.2);
    g.lineTo(18, -15);
    g.stroke();
  } else {
    dot(g, '#140f0b', 16.2, -15.2, 2.4, 1.7);
    dot(g, '#d9a12e', 16.8, -15.1, 1.1, 1);
    dot(g, '#f6cf63', 16.6, -15.4, 0.5);
  }
  // The brow ledge: a thick slab of stone jutting over the eye, angled down at the front.
  outlined(g, BR.mid, () => {
    g.moveTo(11.8, -19.6);
    g.quadraticCurveTo(16, -20.6, 20.2, -17.6);
    g.lineTo(19.6, -16.2);
    g.quadraticCurveTo(16, -17.4, 12.4, -17.2);
    g.closePath();
  }, 1);
  dot(g, 'rgba(255,248,230,.3)', 15.6, -19.4, 2.6, 0.5, 0.15);
  // The front plate's edge comes down over the back of the head.
  dot(g, 'rgba(15,12,8,.4)', 10.6, -18.4, 2, 3);
  // Near legs.
  leg(g, -6.6, up(s), true);
  leg(g, 10.4, up(-s), true);
}
// Painted straight, for a poster (poster.js) where a baked sprite would blur.
export function paintBaby(g, frame) {
  const grit = (pts) => {
    for (const [x, y, r] of pts) outlined(g, BR.mid, () => g.rect(x - r, y - r, r * 2, r * 2), 0.6);
  };
  if (frame === 2) {
    // Flattened: pressed into the ground, eyes shut, dust and grit out each side.
    dot(g, 'rgba(0,0,0,.35)', 0, -0.6, 18, 2.4);
    g.save();
    g.scale(1.15, 0.42);
    body(g, 0, true, true);
    g.restore();
    for (const [x, y, r] of [[-17, -3, 3], [-19.6, -6.4, 1.8], [17.4, -3, 3], [20, -6.4, 1.8]]) {
      dot(g, 'rgba(190,180,160,.35)', x, y, r, r * 0.7);
      dot(g, 'rgba(230,220,200,.25)', x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.35);
    }
    grit([[-14, -10, 0.9], [15, -11, 1], [-8, -14, 0.7], [9, -15, 0.7]]);
    return;
  }
  if (frame === 3) {
    // Shot: knocked off its feet, jaw dropped, eyes shut, chips off its back (it spins in play).
    body(g, 0, true, true);
    grit([[-16, -27, 1.2], [-18.6, -21, 0.9], [-12, -32, 0.8]]);
    return;
  }
  dot(g, 'rgba(0,0,0,.38)', 0, -0.4, 17, 2.2);
  body(g, frame ? 1 : -1, false, false);
}
