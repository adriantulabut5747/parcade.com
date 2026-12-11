// Bourbon's little ones (moved out of art.js Dec 10): one painter for every area and his fight; art.js re-exports it.
// Dec 10 (Adrian: "looks like him, intimidating, triple A", after a hermit and three cute tries he rejected; the drawing mine, unseen):
// a squat brute cut from his stone. Its head sunk between big stone shoulders under his crown of grey moss (his red mushroom at the back,
// the white one at the front), a moss mantle over the shoulders, deep sockets under scowling stone lids with a gold pinpoint in each, his
// moustache over a jutting jaw with two tusks, long arms down to stone fists, a bronze cuff with verdigris, plates, cracks, his spiral
// carving, lichen. Lit like the War Room's: a key light high in front, a core shadow low at the back, a cool rim on the back edge, dark
// where parts meet, a contact shadow on the ground. Moss is a cluster of lumps under one outline, lit tips, dark specks. Facing right,
// feet at 0. frame 0 and 1 walk, 2 is flattened, 3 is shot.
import { INK, outlined, sprite } from './heroes.js';

export const babySprite = (frame) => sprite(`baby${frame}`, [-22, -42, 44, 44], (g) => paintBaby(g, frame));
const TAU = Math.PI * 2;
const BR = { lit: '#c4bdae', mid: '#8e877a', dark: '#4a453d', deep: '#24211c', crack: '#1e1a15' };
// Young moss: fresher green than his, which has gone grey with age.
const BM = { lit: '#bcd29a', mid: '#7f9e62', dark: '#4b6640', deep: '#2e4128' };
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
// A strand of old moss hanging off.
function strand(g, x, y, len, sw) {
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 3.2], [BM.mid, 1.2]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + sw * 0.3, y + len * 0.6, x + sw, y + len);
    g.stroke();
  }
  g.lineCap = 'butt';
}
// A thick stone arm from the shoulder to a fist on the ground, lit along its top.
function arm(g, a, b, w, fill, near) {
  // The elbow bows out ahead of the line from shoulder to fist; the forearm is the thicker part.
  const e = [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 - 0.5];
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, k] of [[INK, 2.6], [fill, 0]]) {
    g.strokeStyle = c;
    for (const [p, q, ww] of [[a, e, w * 0.85], [e, b, w]]) {
      g.lineWidth = ww + k;
      g.beginPath();
      g.moveTo(p[0], p[1]);
      g.lineTo(q[0], q[1]);
      g.stroke();
    }
  }
  if (near) {
    g.strokeStyle = 'rgba(255,245,220,.25)';
    g.lineWidth = w * 0.26;
    g.beginPath();
    g.moveTo(a[0] + 0.6, a[1] - 0.4);
    g.lineTo(e[0] + w * 0.22, e[1]);
    g.lineTo(b[0] + w * 0.3, b[1] - 2);
    g.stroke();
    g.strokeStyle = 'rgba(25,20,15,.5)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(e[0] - 1.6, e[1] - 0.4);
    g.quadraticCurveTo(e[0], e[1] + 0.8, e[0] + 1.4, e[1] - 0.2);
    g.stroke();
  }
  g.lineCap = 'butt';
  // The fist: a knuckled block of stone on the ground.
  const x = b[0];
  outlined(g, near ? BR.mid : BR.dark, () => g.roundRect(x - 4, -6, 8.4, 6, [2.6, 3, 1.2, 1.2]), 1.5);
  g.strokeStyle = 'rgba(25,20,15,.65)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const dx of [-1.4, 1.2]) {
    g.moveTo(x + dx + 0.6, -5.8);
    g.lineTo(x + dx + 0.6, -4);
  }
  g.stroke();
  if (near) dot(g, 'rgba(255,245,220,.3)', x + 0.8, -5, 2.4, 0.6);
  // A bronze cuff at the near wrist, verdigris on it.
  if (!near) return;
  const u = 0.6;
  const cx = e[0] + (b[0] - e[0]) * u;
  const cy = e[1] + (b[1] - e[1]) * u;
  const ang = Math.atan2(b[1] - e[1], b[0] - e[0]) + Math.PI / 2;
  outlined(g, '#93652e', () => g.ellipse(cx, cy, w * 0.62, 1.5, ang, 0, TAU), 1);
  dot(g, 'rgba(255,225,160,.4)', cx + 0.8, cy - 0.6, 1.5, 0.5);
  dot(g, 'rgba(96,164,138,.85)', cx - 1.2, cy + 0.5, 0.9, 0.55);
}
function torsoPath(g) {
  g.moveTo(-8, -3.4);
  g.bezierCurveTo(-13.4, -6, -15.4, -15.6, -12.4, -21.6);
  g.quadraticCurveTo(0, -27.6, 12.4, -21.4);
  g.bezierCurveTo(15.4, -15.6, 12.6, -6, 8, -3.4);
  g.quadraticCurveTo(0, -1.6, -8, -3.4);
  g.closePath();
}
function headPath(g) {
  g.ellipse(4, -26.8, 9, 8, 0, 0, TAU);
}
function body(g, s, shut, gape) {
  // Far side: arm and foot behind, in shadow.
  arm(g, [-9, -19], [-11 - s, -6], 5, BR.dark, false);
  outlined(g, BR.dark, () => g.roundRect(-5 - s - 3.6, -5, 7.4, 5, [2.2, 2.8, 1, 1]), 1.4);
  // The torso: a boulder, plated and cracked.
  g.beginPath();
  torsoPath(g);
  g.fillStyle = stone(g, 1, -14, 14);
  g.fill();
  g.save();
  g.clip();
  for (const pts of [[[-14, -12], [-6.4, -10.4], [-3, -2]], [[-6.4, -10.4], [0.6, -13.6], [6, -11.6], [13, -13]], [[0.6, -13.6], [1.6, -7], [-1, -2]]]) {
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
    g.strokeStyle = BR.crack;
    g.lineWidth = 1;
    g.stroke();
    g.translate(0.4, 0.7);
    g.strokeStyle = 'rgba(235,225,200,.3)';
    g.lineWidth = 0.6;
    g.stroke();
    g.translate(-0.4, -0.7);
  }
  // His spiral worn into the flank, a chip off the edge, lichen, speckle.
  for (const [c, k, dy] of [['rgba(30,22,14,.55)', 0.75, 0], ['rgba(255,240,210,.2)', 0.45, 0.5]]) {
    g.strokeStyle = c;
    g.lineWidth = k;
    g.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 14) * TAU;
      const d = (2.6 * i) / 24;
      g[i ? 'lineTo' : 'moveTo'](-8 + Math.cos(a) * d, -6.6 + dy + Math.sin(a) * d);
    }
    g.stroke();
  }
  outlined(g, '#a8a192', () => {
    g.moveTo(-13.6, -13);
    g.lineTo(-11, -14.6);
    g.lineTo(-10.8, -11.8);
    g.closePath();
  }, 0.5);
  for (const [x, y, r, c] of [[-11.4, -16, 1.3, 'rgba(206,200,150,.8)'], [-10.4, -15.2, 0.8, 'rgba(190,150,70,.7)'], [5, -6, 1, 'rgba(206,200,150,.65)'], [6, -5.2, 0.6, 'rgba(190,150,70,.6)']]) dot(g, c, x, y, r, r * 0.8);
  for (const [x, y] of [[-3, -16], [3, -8], [-9, -9], [9, -16], [-4, -6]]) dot(g, 'rgba(25,20,15,.4)', x, y, 0.45);
  // Core shadow low at the back, dark under the mantle.
  dot(g, 'rgba(15,12,8,.4)', -8, -4, 9, 5);
  dot(g, 'rgba(15,12,8,.35)', 0, -18.6, 14, 2.6);
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke();
  // A cool rim along the back edge.
  g.strokeStyle = 'rgba(185,205,225,.4)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(-13.2, -18);
  g.quadraticCurveTo(-14.4, -12, -11.8, -6.4);
  g.stroke();
  // Near foot.
  outlined(g, BR.mid, () => g.roundRect(4 + s - 3.8, -5.2, 8, 5.2, [2.2, 3, 1, 1]), 1.5);
  // The mantle of moss over the shoulders, strands off the back.
  strand(g, -13, -18, 8, -1.4);
  strand(g, -10, -18.6, 5.6, -0.6);
  moss(g, [[-11.6, -20.4, 2.9], [-8, -22.2, 3], [-4.2, -23.2, 2.6], [-12.4, -17.6, 2.1], [12, -20.2, 2.7], [9.2, -21.8, 2.3]], -26, -16);
  // The head, sunk between the shoulders.
  g.beginPath();
  headPath(g);
  g.fillStyle = stone(g, 4, -26.8, 9);
  g.fill();
  g.save();
  g.clip();
  // Young stone: smooth, no cracks or lichen on the face yet; shadow at the back of the head.
  dot(g, 'rgba(15,12,8,.3)', -3.4, -26, 3.4, 7);
  dot(g, 'rgba(255,248,230,.22)', 6.4, -24, 3.6, 2.2, -0.3);
  g.restore();
  g.beginPath();
  headPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.7;
  g.stroke();
  // Eyes: wide and bright, gold irises with a slit pupil and a catch-light; shut, a dark line.
  for (const [x, w] of [[3.2, 1], [8.6, 0.85]]) {
    if (shut) {
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - 1.8 * w, -25.4);
      g.lineTo(x + 1.8 * w, -25.2);
      g.stroke();
      continue;
    }
    outlined(g, '#f3ead2', () => g.ellipse(x, -25.4, 2.3 * w, 1.9, 0, 0, TAU), 0.9);
    dot(g, '#d9a12e', x + 0.5, -25.3, 1.5 * w, 1.5);
    dot(g, '#f6cf63', x + 0.3, -25.7, 0.8 * w, 0.7);
    dot(g, INK, x + 0.6, -25.3, 0.35 * w, 1.2);
    dot(g, '#fff', x - 0.1, -26.1, 0.45);
  }
  // A short jaw, a snarl: a dark mouth with small teeth, two sharp young fangs up at the corners.
  const jy = gape ? 1.8 : 0;
  outlined(g, BR.mid, () => {
    g.moveTo(1, -21.2 + jy);
    g.quadraticCurveTo(6.4, -21.8 + jy, 11.6, -21.2 + jy);
    g.quadraticCurveTo(12.8, -18.8 + jy, 10.4, -17.8 + jy);
    g.quadraticCurveTo(5.4, -17.2 + jy, 1.4, -18.4);
    g.closePath();
  }, 1.3);
  dot(g, 'rgba(255,240,210,.25)', 6.6, -20.6 + jy, 3.4, 0.5);
  outlined(g, '#2a1712', () => {
    g.moveTo(2.4, -22.4);
    g.quadraticCurveTo(6.6, -21.4 - jy * 0.3, 10.8, -22.6);
    g.quadraticCurveTo(10.4, -21.2 + jy, 6.6, -20.8 + jy);
    g.quadraticCurveTo(3, -21 + jy, 2.4, -22.4);
    g.closePath();
  }, 0.8);
  g.fillStyle = '#efe6cf';
  for (const x of [4.4, 6.2, 8, 9.6]) {
    g.beginPath();
    g.moveTo(x - 0.6, -22.2);
    g.lineTo(x, -21.3);
    g.lineTo(x + 0.6, -22.3);
    g.closePath();
    g.fill();
  }
  for (const [x, h, lean] of [[2.2, 3.4, -0.2], [11.2, 3.8, 0.18]]) {
    const y = -21 + jy;
    outlined(g, '#ece4cc', () => {
      g.moveTo(x - 1, y + 0.4);
      g.quadraticCurveTo(x - 0.8 + lean * 3, y - h * 0.6, x + lean * h, y - h);
      g.quadraticCurveTo(x + 0.9 + lean * 3, y - h * 0.5, x + 1, y + 0.4);
      g.closePath();
    }, 0.7);
  }
  // His crown of moss over the top of the head, hanging in lumps over the brow.
  dot(g, 'rgba(15,12,8,.4)', 4, -30.2, 8, 1.4);
  moss(g, [[-3, -30.8, 2.4], [-0.4, -33.4, 2.8], [3.4, -35, 3], [7.4, -34.4, 2.8], [10.8, -32, 2.3], [12.2, -30, 1.7], [1.6, -31.4, 2], [5.6, -32, 2.2], [9, -31, 1.9], [-4.4, -28.4, 1.6]], -38, -29);
  // Brows: short sharp ridges of stone, angled down to the middle, a fierce young glare (no heavy lids).
  for (const [x, w, d] of [[3.2, 1, 1], [8.6, 0.85, -1]]) {
    const ex = 2.6 * w;
    outlined(g, BR.mid, () => {
      g.moveTo(x - ex * d, -28.6);
      g.lineTo(x + ex * d, -26.6);
      g.lineTo(x + ex * d * 0.9, -25.8);
      g.lineTo(x - ex * d, -27.6);
      g.closePath();
    }, 0.9);
  }
  // His mushrooms: red at the back, a little white one at the front.
  outlined(g, '#efe6cf', () => g.roundRect(-1.4, -38.4, 2.2, 3.2, 0.8), 0.8);
  outlined(g, '#cf3a22', () => {
    g.moveTo(-4.4, -37.8);
    g.quadraticCurveTo(-0.3, -42.2, 3.8, -37.8);
    g.closePath();
  }, 1);
  dot(g, '#fff', -1.4, -39.6, 0.7);
  dot(g, '#fff', 1.4, -38.8, 0.5);
  outlined(g, '#efe6cf', () => g.roundRect(10.6, -34, 1.4, 2.4, 0.5), 0.6);
  outlined(g, '#f4e8c8', () => {
    g.moveTo(9.2, -33.8);
    g.quadraticCurveTo(11.3, -36.8, 13.4, -33.8);
    g.closePath();
  }, 0.7);
  // Near arm: big shoulder, down to its fist ahead.
  dot(g, 'rgba(15,12,8,.35)', 10, -16, 3.4, 2.4);
  arm(g, [10.4, -17], [13.4 + s, -6], 5.2, BR.mid, true);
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
    g.scale(1.25, 0.38);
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
    body(g, 3, true, true);
    grit([[-16, -24, 1.2], [-18.6, -18, 0.9], [-14, -29, 0.8]]);
    return;
  }
  dot(g, 'rgba(0,0,0,.38)', 1, -0.4, 16, 2.2);
  body(g, frame ? 2.4 : -2.4, false, false);
}
