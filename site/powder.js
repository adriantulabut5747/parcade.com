// Area 1, Big Juno's Powder Bridge (Nov 29, Adrian picked it: where Juno makes his grenades; the rest of the look mine, unseen).
// The arena's things, painted at their foot (x, y) on their floor's top like wires.js's (snow.js places them from campaign.js
// DROP_SNOW.powder): sandbags, ammo crates, his table and radio, the shelter, the swing bed's shadow, the nook. Live: the grenades in play
// (`drawNade`, fx.js), the swing bed (`drawSwing`) and the radio's notes (`drawNotes`), wires.js `drawArenaLive`.
// Nov 30 (Adrian): the derrick, its hanging crate and the collapse's whiteout removed. Dec 5: the fuse cords removed (their grenades hung
// in the air); the boxes, bags, bench and sled given tops or far legs so they stand on the floor. Black and gold where it's his, flat painted fills,
// ink outlines, snow on every top.
import { INK, sprite, stamp } from './heroes.js';
import { glow } from './paint.js';

const TAU = Math.PI * 2;
const GOLD = '#d9b44a';
function pts(g, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
}
function ink(g, fill, draw, w = 1.4) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const ell = (g, c, x, y, a, b, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
function line(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
// Snow lying along a top from x0 to x1 at y: a soft mound, lit on top, blue under.
function snowCap(g, x0, x1, y, th = 2.4) {
  g.beginPath();
  g.moveTo(x0 - 1, y + 0.6);
  g.quadraticCurveTo(x0 + (x1 - x0) * 0.3, y - th * 1.5, (x0 + x1) / 2, y - th);
  g.quadraticCurveTo(x0 + (x1 - x0) * 0.75, y - th * 1.4, x1 + 1, y + 0.6);
  g.closePath();
  g.fillStyle = '#eef3fa';
  g.fill();
  g.strokeStyle = 'rgba(90,110,150,.55)';
  g.lineWidth = 0.6;
  g.stroke();
}
// Planks' grain and the light's edge on a box face.
function boards(g, x, y, w, h, n, c = 'rgba(0,0,0,.28)') {
  for (let k = 1; k < n; k++) line(g, c, 0.7, [[x + 1, y + (h * k) / n], [x + w - 1, y + (h * k) / n]]);
  g.fillStyle = 'rgba(255,236,200,.16)';
  g.fillRect(x + 1, y + 1, 2, h - 2);
}
// A grenade's body (Nov 29, later, Adrian: upgrade its texture): a cast iron egg in olive, lit from the upper left, its shadow side carried
// round, the segment grid raised (each lug a lit top and a dark foot), a gold band painted round its waist, the steel fuse head, the gold
// lever with its edge lit, and the ring and pin. `lit` is the fuse's blink.
function nadeBody(g, s = 1, lit = false) {
  g.save();
  g.scale(s, s);
  const egg = () => g.ellipse(0, 0.4, 4.4, 5.4, 0, 0, TAU);
  ink(g, '#46553a', egg, 1);
  g.save();
  g.beginPath();
  egg();
  g.clip();
  // The shadow side, a crescent on the right and under, and the lit side's soft sheen.
  ell(g, '#2c3624', 2.6, 1.8, 3.6, 5.6, -0.2);
  ell(g, '#5c6c4a', -1.4, -1.2, 2.4, 3.6, -0.2);
  // The lugs: three rows of four, curved with the egg, a pale top edge and a dark foot on each.
  for (const [y, k] of [[-3.1, 0.8], [1.1, 1], [3.9, 0.82]]) {
    for (let i = 0; i < 4; i++) {
      const x = (-3 + i * 2) * k;
      ell(g, 'rgba(14,18,10,.55)', x + 0.3, y + 0.5, 0.75 * k, 1.1);
      ell(g, i < 2 ? '#62744e' : '#3e4b33', x, y, 0.72 * k, 1);
      ell(g, i < 2 ? 'rgba(230,244,200,.4)' : 'rgba(230,244,200,.14)', x - 0.2, y - 0.45, 0.4 * k, 0.35);
    }
  }
  // The gold band round its waist, the grooves' line over it.
  g.fillStyle = 'rgba(217,180,74,.75)';
  g.beginPath();
  g.ellipse(0, -0.9, 4.6, 1.1, 0, 0, Math.PI);
  g.ellipse(0, -2, 4.6, 1.1, 0, Math.PI, 0, true);
  g.fill();
  // A hard glint top left.
  ell(g, 'rgba(255,252,236,.55)', -2.2, -2.8, 0.7, 1.2, -0.4);
  g.restore();
  // The fuse head: a steel collar, lit on the left, a dark screw line.
  ink(g, '#4a4d56', () => g.roundRect(-2, -7.8, 4, 2.8, 0.6), 0.7);
  ell(g, 'rgba(220,226,240,.45)', -1.1, -6.6, 0.5, 1);
  line(g, 'rgba(10,10,14,.6)', 0.5, [[-1.8, -6.1], [1.8, -6.1]]);
  ink(g, '#3a3c44', () => g.roundRect(-1.2, -8.8, 2.4, 1.2, 0.4), 0.6);
  // The lever down its side, its edge lit.
  ink(g, GOLD, () => pts(g, [[1.4, -7.6], [4.8, -6.6], [4.7, 1.6], [3.5, 1.8], [3.3, -5.6], [1.2, -6.2]]), 0.6);
  line(g, '#fff0b8', 0.5, [[2, -7.2], [4.3, -6.4], [4.2, 1.2]]);
  // The ring and its pin.
  line(g, '#9a8a5a', 0.8, [[-0.6, -7], [-2, -7.2]]);
  g.strokeStyle = lit ? '#fff2b0' : GOLD;
  g.lineWidth = 1;
  g.beginPath();
  g.arc(-3.4, -7.4, 1.7, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(255,244,200,.6)';
  g.lineWidth = 0.4;
  g.beginPath();
  g.arc(-3.4, -7.4, 1.7, Math.PI * 1.1, Math.PI * 1.6);
  g.stroke();
  // The fuse's blink at the head.
  if (lit) ell(g, '#ffd27a', 0, -9, 0.9, 0.8);
  g.restore();
}

// ---------- The things ----------
export const POWDER_BOX = { sandbags: [-40, -36, 80, 40], ammo: [-36, -62, 72, 66], bench: [-44, -52, 90, 56], nook: [-48, -46, 96, 50], crateopen: [-34, -40, 68, 44], shelter: [-92, -114, 184, 120], swing: [-30, -6, 60, 10] };
export const POWDER_FOOT = { sandbags: 30, ammo: 26, bench: 34, nook: 34, crateopen: 26, shelter: 0, swing: 0 };
export function paintPowder(g, p, r) {
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.f ?? 1, 1);
  // A contact shadow as wide as the thing (Dec 5, /rate: one 68-wide oval under everything, wider than the stool, narrower than the table).
  const B = POWDER_BOX[p.k];
  if (p.k === 'swing') ell(g, 'rgba(24,32,60,.3)', 0, -1, 20, 3);
  else if (p.k !== 'shelter') {
    ell(g, 'rgba(24,32,60,.42)', B[0] + B[2] / 2 + 2, 0.6, B[2] * 0.44, 2.8);
    ell(g, 'rgba(10,14,30,.4)', B[0] + B[2] / 2, 0.2, B[2] * 0.34, 1.4);
  }
  if (p.k === 'sandbags') {
    // A low wall of sandbags, two rows deep (Dec 5, Adrian: they floated): the back row up and right in shade, so the wall has a top
    // you see from above; four, three, two courses, staggered, seams and ties, snow lying on each course's top.
    const bag = (x, y, w, c) => {
      ink(g, c, () => g.roundRect(x - w / 2, y - 7, w, 8, 3.6), 1.2);
      line(g, 'rgba(40,28,14,.55)', 0.7, [[x - w / 2 + 3, y - 3], [x + w / 2 - 3, y - 3.4]]);
      ell(g, 'rgba(255,240,210,.18)', x - w * 0.18, y - 5, w * 0.24, 1.2);
      line(g, '#4a3a24', 0.9, [[x + w / 2 - 2, y - 6], [x + w / 2 + 1, y - 8]]);
    };
    for (const [n, y] of [[4, 0], [3, -8], [2, -16]]) {
      for (let k = 0; k < n; k++) bag(-(n - 1) * 8 + k * 16 + 3, y - 4, 17, '#6c5c42');
      for (let k = 0; k < n; k++) bag(-(n - 1) * 8 + k * 16, y, 17, '#8a7656');
      snowCap(g, -(n - 1) * 8 - 6, (n - 1) * 8 + 9, y - 9.5, 1.6);
    }
  } else if (p.k === 'ammo') {
    // Ammo crates: two side by side, one across them, olive timber with rope handles, a gold stencilled band and a burst.
    // Dec 5: each box with its lid seen from above and its right side carried round (the floor's top is seen, so is theirs).
    const crate = (x, y, w, h) => {
      ink(g, '#38412c', () => pts(g, [[x + w, y], [x + w, y - h], [x + w + 4, y - h - 5], [x + w + 4, y - 5]]), 1.2);
      for (let k = 1; k < 3; k++) line(g, 'rgba(20,24,12,.45)', 0.6, [[x + w + 0.5, y - (h * k) / 3], [x + w + 3.5, y - (h * k) / 3 - 4]]);
      ink(g, '#eef3fa', () => pts(g, [[x - 1, y - h - 1], [x + 3, y - h - 6], [x + w + 5, y - h - 6], [x + w + 1, y - h - 1]]), 0.9);
      ink(g, '#4f5a3c', () => g.rect(x, y - h, w, h), 1.4);
      boards(g, x, y - h, w, h, 3, 'rgba(20,24,12,.45)');
      ink(g, '#3e4730', () => g.rect(x - 1, y - h - 2, w + 2, 3), 0.9);
      g.fillStyle = GOLD;
      g.fillRect(x + 3, y - h * 0.62, w - 6, 2.6);
      // The burst: an eight-point star in the band's middle.
      g.save();
      g.translate(x + w / 2, y - h * 0.32);
      g.fillStyle = 'rgba(235,214,150,.85)';
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const rr = i % 2 ? 1.6 : 4;
        g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
      g.restore();
      line(g, '#c9b98a', 1.1, [[x - 2, y - h * 0.5], [x - 4, y - h * 0.5 + 3], [x - 2, y - h * 0.5 + 6]]);
    };
    crate(-30, 0, 30, 24);
    crate(1, 0, 30, 24);
    crate(-20, -28, 36, 22);
  } else if (p.k === 'bench') {
    // Dec 5, later (Adrian: no grenades on the table, a radio playing instead, make it cozy): his table under the shelter. Trestles at
    // each end, the far pair up and right in shade; a planked top seen from above; a mustard wool blanket folded over its left end; an
    // enamel coffee pot, a tin mug, a hand of cards, and the radio (a walnut cathedral set, its dial lit; its notes are live, wires.js).
    // Shapes mine. Drawn 0.9 wide, to leave the swing bed room under the roof.
    g.scale(0.9, 1);
    const trestle = (x, dy, c) => {
      for (const sd of [-1, 1]) ink(g, c, () => pts(g, [[x + sd * 8.5, dy], [x + sd * 5.6, dy], [x + sd * 0.4, dy - 24], [x + sd * 2.6, dy - 24]]), 0.9);
      ink(g, c, () => g.rect(x - 5.5, dy - 11, 11, 2.2), 0.7);
    };
    trestle(-26, -5, '#2e2219');
    trestle(32, -5, '#2e2219');
    trestle(-29, 0, '#5a4230');
    trestle(29, 0, '#5a4230');
    // The top, seen from above, its planks' seams and grain, then the front edge.
    ink(g, '#8a6a4c', () => pts(g, [[-40, -24], [-36, -30], [44, -30], [40, -24]]), 1.1);
    line(g, 'rgba(60,40,24,.5)', 0.5, [[-38, -26], [42, -26]]);
    line(g, 'rgba(60,40,24,.5)', 0.5, [[-37, -28], [43, -28]]);
    line(g, 'rgba(255,232,196,.22)', 0.5, [[-30, -29], [-6, -29.2]]);
    ink(g, '#5c4330', () => g.rect(-40, -24, 80, 5.5), 1.2);
    line(g, 'rgba(255,230,190,.25)', 0.7, [[-39, -23], [39, -23]]);
    line(g, 'rgba(40,26,14,.45)', 0.5, [[-34, -21], [-12, -21.4], [8, -20.8], [34, -21.2]]);
    // The blanket over the left end: folded on top, hanging down the front, a check woven in, a fringe.
    ink(g, '#a07a3a', () => pts(g, [[-38, -24], [-35, -29.6], [-14, -29.6], [-17, -24], [-17, -12], [-38, -13]]), 1);
    g.save();
    g.beginPath();
    pts(g, [[-38, -24], [-35, -29.6], [-14, -29.6], [-17, -24], [-17, -12], [-38, -13]]);
    g.clip();
    for (const x of [-33, -27, -21]) line(g, 'rgba(60,36,16,.45)', 1, [[x, -31], [x - 1, -11]]);
    for (const y of [-27, -20, -15]) line(g, 'rgba(60,36,16,.4)', 0.8, [[-40, y], [-14, y]]);
    ell(g, 'rgba(255,236,190,.2)', -30, -27.5, 8, 1.2);
    ell(g, 'rgba(30,16,6,.3)', -20, -17, 4, 6);
    g.restore();
    for (let x = -37; x < -17; x += 1.6) line(g, '#8a6630', 0.5, [[x, -12.8], [x - 0.2, -11]]);
    // The coffee pot: dark enamel, a gold rim, its spout and knob.
    ink(g, '#1e2026', () => pts(g, [[-10, -27], [-9, -38], [-4, -38], [-3, -27]]), 1);
    line(g, INK, 1.4, [[-9.4, -33], [-13, -37]]);
    line(g, '#2a2c33', 0.7, [[-9.4, -33], [-13, -37]]);
    ink(g, GOLD, () => g.rect(-9.4, -39.2, 5.8, 1.4), 0.6);
    ell(g, INK, -6.5, -40.6, 1.3, 1.1);
    ell(g, 'rgba(255,255,255,.3)', -8, -34, 0.5, 2.6);
    line(g, INK, 1.2, [[-3.4, -36], [-1, -34], [-3.2, -30]]);
    // A tin mug, steam off it, and a hand of cards fanned face down.
    ink(g, '#e8e2d2', () => g.rect(1, -32, 5, 5.4), 0.8);
    ink(g, '#1e2026', () => g.ellipse(3.5, -32, 2.5, 0.8, 0, 0, TAU), 0.5);
    line(g, INK, 1.1, [[6, -31], [7.6, -30], [6, -28.4]]);
    for (let k = 0; k < 4; k++) {
      g.save();
      g.translate(-1 + k * 1.6, -27);
      g.rotate(-0.4 + k * 0.25);
      ink(g, '#7a1d1d', () => g.rect(-1.4, -3.4, 2.8, 3.4), 0.5);
      g.restore();
    }
    // The radio: a walnut cathedral set, lit down its left, the speaker's gold cloth behind fretwork, the dial window lit, two knobs.
    const radio = () => {
      g.moveTo(14, -27);
      g.lineTo(14, -38);
      g.bezierCurveTo(14, -48, 36, -48, 36, -38);
      g.lineTo(36, -27);
      g.closePath();
    };
    ink(g, '#6a4226', radio, 1.2);
    g.save();
    g.beginPath();
    radio();
    g.clip();
    ell(g, 'rgba(255,226,180,.22)', 16, -36, 3, 12);
    ell(g, 'rgba(20,10,4,.35)', 35, -34, 3, 12);
    line(g, 'rgba(30,16,6,.4)', 0.4, [[20, -46], [19, -28]]);
    g.restore();
    ink(g, '#c9a450', () => {
      g.moveTo(18, -33);
      g.lineTo(18, -39);
      g.bezierCurveTo(18, -45, 32, -45, 32, -39);
      g.lineTo(32, -33);
      g.closePath();
    }, 0.8);
    for (const x of [21.5, 25, 28.5]) line(g, '#4a2c16', 1, [[x, -43.4 + Math.abs(x - 25) * 0.4], [x, -33.5]]);
    ink(g, '#ffcf7a', () => g.roundRect(19, -32, 12, 2.6, 1), 0.6);
    line(g, '#7a1d1d', 0.6, [[24, -31.8], [24, -29.6]]);
    ell(g, INK, 17, -28.6, 1.3, 1.3);
    ell(g, GOLD, 17, -28.6, 0.7, 0.7);
    ell(g, INK, 33, -28.6, 1.3, 1.3);
    ell(g, GOLD, 33, -28.6, 0.7, 0.7);
  } else if (p.k === 'nook') {
    // Dec 5, later (Adrian: the shell sled out; "a table or another chair or crates"): a sitting spot by the lamp. A crate for a table,
    // its lid seen from above and its side carried round, a tin mug and an open paper on it; a plain wooden chair turned to it with a wool
    // blanket over its back; a small crate for a stool. Shapes mine.
    const crate = (x, w, h, c, top) => {
      ink(g, '#4a3626', () => pts(g, [[x + w, 0], [x + w, -h], [x + w + 4, -h - 5], [x + w + 4, -5]]), 1);
      line(g, 'rgba(20,12,6,.45)', 0.6, [[x + w + 0.6, -h * 0.5], [x + w + 3.4, -h * 0.5 - 4]]);
      ink(g, top, () => pts(g, [[x, -h], [x + 4, -h - 5], [x + w + 4, -h - 5], [x + w, -h]]), 0.9);
      line(g, 'rgba(60,40,24,.45)', 0.5, [[x + 2, -h - 2.5], [x + w + 2, -h - 2.5]]);
      ink(g, c, () => g.rect(x, -h, w, h), 1.3);
      boards(g, x, -h, w, h, 3, 'rgba(30,18,8,.5)');
      line(g, 'rgba(30,18,8,.55)', 0.8, [[x + 1.5, -1.5], [x + w - 1.5, -h + 1.5]]);
    };
    // The chair, facing right: far legs in shade, the seat seen from above, the back's posts and slats, the blanket over it.
    ink(g, '#2e2219', () => g.rect(-26.5, -19, 1.8, 14), 0.6);
    ink(g, '#2e2219', () => g.rect(-38.5, -19, 1.8, 14), 0.6);
    ink(g, '#8a6a4c', () => pts(g, [[-41, -15], [-38, -20], [-24, -20], [-27, -15]]), 0.9);
    ink(g, '#5c4330', () => g.rect(-41, -15, 14, 2.4), 0.9);
    ink(g, '#5a4230', () => g.rect(-29.4, -12.6, 2.2, 12.6), 0.8);
    ink(g, '#5a4230', () => pts(g, [[-41, 0], [-39, 0], [-40, -40], [-42.4, -40]]), 0.8);
    for (const y of [-34, -27]) ink(g, '#5a4230', () => pts(g, [[-41.4, y], [-38.4, y - 3], [-37, y - 3], [-40, y + 2]]), 0.6);
    // The blanket folded over the top rail, hanging down both sides of the back: rounded over the rail, longer behind.
    ink(g, '#a07a3a', () => {
      g.moveTo(-47, -14);
      g.quadraticCurveTo(-47.5, -30, -44, -39);
      g.quadraticCurveTo(-41, -43.5, -37.6, -39.6);
      g.lineTo(-36.6, -27);
      g.lineTo(-40, -26);
      g.lineTo(-41, -16);
      g.quadraticCurveTo(-44, -13, -47, -14);
    }, 0.9);
    line(g, 'rgba(60,36,16,.45)', 0.9, [[-43.8, -38.6], [-44.6, -15]]);
    line(g, 'rgba(60,36,16,.4)', 0.8, [[-46.6, -27], [-37, -30.5]]);
    ell(g, 'rgba(255,236,190,.25)', -41, -40.8, 2.6, 1);
    ell(g, 'rgba(30,16,6,.28)', -39, -31, 1.6, 4);
    for (let x = -46.6; x < -41.4; x += 1.5) line(g, '#8a6630', 0.5, [[x, -14.6], [x - 0.3, -12.8]]);
    // The table crate, what's on it, the stool crate.
    crate(-16, 28, 20, '#6e5236', '#8a6a4c');
    ink(g, '#efe8d8', () => pts(g, [[-11, -21], [-8, -24.4], [2, -24.4], [0, -21]]), 0.6);
    line(g, 'rgba(40,40,48,.5)', 0.4, [[-9, -22.2], [-1, -22.2]]);
    line(g, 'rgba(40,40,48,.5)', 0.4, [[-8, -23.3], [0.5, -23.3]]);
    ink(g, '#e8e2d2', () => g.rect(5, -27.4, 4.6, 5), 0.8);
    ink(g, '#1e2026', () => g.ellipse(7.3, -27.4, 2.3, 0.7, 0, 0, TAU), 0.5);
    line(g, INK, 1, [[9.6, -26.6], [11, -25.6], [9.6, -24.2]]);
    snowCap(g, 14, 22, -25, 0.9);
    crate(24, 16, 12, '#5c4330', '#7a5c42');
    snowCap(g, 25, 43, -17, 1.4);
  } else if (p.k === 'shelter') {
    // Juno's shelter over his bench (Dec 5, Adrian: "pillars and roof only without walls", just covering the table): four timber posts,
    // the far pair up and right in shade, knee braces to a log beam, a plank roof sloping up to the back under snow, icicles off its
    // front, a storm lantern hung from the beam over the bench (its light in snow.js). Look mine.
    // Dec 5, later (/rate): grain down every post, its lit and dark sides; shade under the eave; the snow on the roof shaded blue under a lit
    // crest; the roof's shadow on the snow under it.
    const post = (x, y0, top, c) => {
      ink(g, c, () => g.roundRect(x - 3.2, top, 6.4, y0 - top, 1.2), 1.2);
      g.fillStyle = 'rgba(10,6,2,.35)';
      g.fillRect(x + 1, top + 1, 1.8, y0 - top - 2);
      line(g, 'rgba(20,12,6,.45)', 0.6, [[x + 0.6, top + 4], [x + 0.2, (top + y0) / 2], [x + 0.7, y0 - 4]]);
      line(g, 'rgba(20,12,6,.35)', 0.5, [[x - 1.2, top + 10], [x - 1.5, top + 30]]);
      ell(g, 'rgba(20,12,6,.5)', x - 0.6, top + (y0 - top) * 0.62, 0.9, 1.6);
    };
    ell(g, 'rgba(14,20,44,.3)', 4, -5, 84, 5.5);
    // The far posts and beam first, in shade.
    post(-63, -6, -98, '#33261b');
    post(69, -6, -98, '#33261b');
    // The roof: planks from the front beam up to the back one, the snow on them, its lip over the front with icicles.
    ink(g, '#3a2a1e', () => pts(g, [[-84, -80], [86, -80], [90, -102], [-80, -102]]), 1.3);
    for (let x = -78; x < 86; x += 10) line(g, 'rgba(255,220,170,.14)', 0.8, [[x, -81], [x + 3.5, -101]]);
    for (let x = -73; x < 86; x += 10) line(g, 'rgba(10,6,2,.4)', 0.6, [[x, -81], [x + 3.5, -101]]);
    g.fillStyle = 'rgba(8,4,0,.35)';
    pts(g, [[-84, -80], [86, -80], [87.5, -88], [-82.5, -88]]);
    g.fill();
    // The snow lies on the back of the slope, wind-scoured off the front (Dec 5: a full cover read as a white loaf), a thin line on the
    // eave.
    ink(g, '#eef3fa', () => {
      g.moveTo(-80, -101);
      g.quadraticCurveTo(-50, -93, -20, -95);
      g.quadraticCurveTo(10, -89, 40, -93);
      g.quadraticCurveTo(66, -90, 89, -96);
      g.quadraticCurveTo(92, -104, 84, -106);
      g.quadraticCurveTo(40, -110, 0, -107);
      g.quadraticCurveTo(-46, -110, -76, -105);
      g.closePath();
    }, 0.6);
    // Its blue underside along the front, then the lit crest.
    g.fillStyle = 'rgba(126,142,180,.55)';
    g.beginPath();
    g.moveTo(-80, -101);
    g.quadraticCurveTo(-50, -93, -20, -95);
    g.quadraticCurveTo(10, -89, 40, -93);
    g.quadraticCurveTo(66, -90, 89, -96);
    g.quadraticCurveTo(60, -94, 40, -96);
    g.quadraticCurveTo(10, -93, -20, -98);
    g.quadraticCurveTo(-50, -96, -80, -101);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.beginPath();
    g.moveTo(-60, -104);
    g.quadraticCurveTo(-10, -108, 40, -106);
    g.quadraticCurveTo(-10, -105, -60, -103);
    g.fill();
    // The front beam under the snow's lip: a log, its round ends past the posts.
    ink(g, '#5e4430', () => g.roundRect(-86, -82, 172, 7, 3.4), 1.2);
    line(g, 'rgba(255,226,180,.22)', 1, [[-82, -80.5], [82, -80.5]]);
    snowCap(g, -82, 84, -82, 1.6);
    for (const ex of [-86, 86]) {
      ink(g, '#8a6a48', () => g.ellipse(ex, -78.5, 3, 3.4, 0, 0, TAU), 0.8);
      ell(g, 'rgba(60,40,24,.55)', ex, -78.5, 1.1, 1.1);
    }
    for (let k = 0; k < 12; k++) {
      const x = -80 + k * 14.5 + (r() - 0.5) * 5;
      const len = 3 + r() * 8;
      g.fillStyle = 'rgba(205,222,245,.9)';
      pts(g, [[x - 1.2, -75], [x + 1.2, -75], [x, -75 + len]]);
      g.fill();
    }
    // The near posts, lit down their left, their knee braces up to the beam, a drift at each foot.
    for (const [x, d] of [[-66, 1], [66, -1]]) {
      post(x, 0, -76, '#5a4230');
      g.fillStyle = 'rgba(255,230,190,.16)';
      g.fillRect(x - 2.6, -74, 1.6, 72);
      line(g, INK, 3.2, [[x, -56], [x + d * 16, -75]]);
      line(g, '#4e3a2a', 1.8, [[x, -56], [x + d * 16, -75]]);
      ink(g, '#eef3fa', () => {
        g.moveTo(x - 8, 0.5);
        g.quadraticCurveTo(x, -6, x + 8, 0.5);
        g.closePath();
      }, 0.6);
    }
    // The storm lantern on a hook from the beam's middle, over the bench.
    line(g, '#1b1d24', 0.9, [[6, -75], [6, -68]]);
    ink(g, '#2a2c33', () => g.rect(3, -68, 6, 2), 0.7);
    ink(g, '#ffd98a', () => g.roundRect(3.2, -66, 5.6, 8, 1.6), 0.9);
    ink(g, '#2a2c33', () => g.rect(2.6, -58, 6.8, 2), 0.7);
  } else if (p.k === 'crateopen') {
    // The crate he goes through (Nov 29, later): open, its lid leant on its far side, grenades packed in straw, one row showing.
    ink(g, '#3e4730', () => pts(g, [[8, -30], [30, -34], [32, -2], [12, 0]]), 1.2);
    line(g, 'rgba(20,24,12,.45)', 0.7, [[14, -20], [30, -23]]);
    snowCap(g, 9, 30, -32, 1.6);
    ink(g, '#4f5a3c', () => g.rect(-26, -24, 44, 24), 1.4);
    boards(g, -26, -24, 44, 24, 3, 'rgba(20,24,12,.45)');
    g.fillStyle = GOLD;
    g.fillRect(-22, -15, 36, 2.6);
    ink(g, '#b8a060', () => pts(g, [[-24, -24], [16, -24], [12, -27], [-20, -28]]), 0.7);
    for (let k = 0; k < 5; k++) {
      g.save();
      g.translate(-18 + k * 8, -28);
      nadeBody(g, 0.75);
      g.restore();
    }
    line(g, '#c9b98a', 1.1, [[-28, -12], [-30, -9], [-28, -6]]);
  }
  g.restore();
}

// ---------- Live ----------
// A grenade in play (sim.js `s.gifts` with `nd`): a frag tumbling in the air, still on a floor with its fuse light blinking faster as it
// burns.
const fragSprite = (lit) => sprite(`frag${+lit}`, [-12, -14, 24, 24], (g) => nadeBody(g, 1.35, lit));
export function drawNade(g, n, x, y, now) {
  const hot = n.t < 18;
  const lit = Math.floor(now / (hot ? 70 : 220)) % 2 === 0;
  g.save();
  g.translate(x, y - 7);
  // Tumbling in the air, lying still on a floor.
  if (n.vy !== 0 || Math.abs(n.vx) > 0.5) g.rotate((n.vx < 0 ? -1 : 1) * now * 0.012);
  stamp(g, fragSprite(lit));
  g.restore();
  if (lit) glow(g, '255,120,60', x, y - 7, hot ? 16 : 9, hot ? 0.5 : 0.3);
}

// ---------- The cozy corner, live (Dec 5, later; Adrian: a swing like a hanging bed, the radio's music as notes; shapes and numbers mine) ----------
// The swing bed under the shelter's roof, hung from its front beam at (x, y) by four ropes: a slatted bed, a quilt, two pillows, a wool
// blanket over its front edge. It rocks a little on its own (a slow pendulum).
const SWING_DROP = 56;
const swingSprite = () => sprite('swingbed2', [-30, -2, 60, SWING_DROP + 14], (g) => {
  // Drawn 0.82 wide, so it hangs clear of the table and the near post.
  g.scale(0.82, 1);
  const y = SWING_DROP;
  // The back ropes, in shade, up and right.
  line(g, '#3a2c20', 0.9, [[-19, 0], [-17, y - 4]]);
  line(g, '#3a2c20', 0.9, [[23, 0], [25, y - 4]]);
  // The bed: its top seen from above, the quilt and pillows on it, the front rail.
  ink(g, '#8a6a4c', () => pts(g, [[-24, y], [-20, y - 5], [28, y - 5], [24, y]]), 1);
  ink(g, '#d8cbb0', () => pts(g, [[-22, y - 0.6], [-18.6, y - 4.6], [26, y - 4.6], [22.6, y - 0.6]]), 0.7);
  ink(g, '#efe6d2', () => g.roundRect(-20, y - 8.2, 10, 5, 2.4), 0.7);
  ink(g, '#e2d6bc', () => g.roundRect(-11, y - 7.4, 9, 4.2, 2.2), 0.7);
  ell(g, 'rgba(120,100,70,.35)', -15, y - 4.6, 3.6, 0.7);
  ink(g, '#d8cbb0', () => g.rect(-23, y - 1.6, 46, 2.4), 0.7);
  ink(g, '#5c4330', () => g.rect(-24, y, 48, 5), 1.1);
  line(g, 'rgba(255,230,190,.25)', 0.6, [[-23, y + 0.8], [23, y + 0.8]]);
  line(g, 'rgba(40,26,14,.5)', 0.5, [[-22, y + 3.2], [22, y + 3.4]]);
  // The blanket thrown over the front edge, its check and fringe.
  ink(g, '#a07a3a', () => pts(g, [[2, y - 4.6], [18, y - 4.6], [20, y + 7], [16, y + 8.6], [11, y + 6.6], [4, y + 8.4], [1, y + 1]]), 0.9);
  line(g, 'rgba(60,36,16,.45)', 0.8, [[8, y - 4], [8.6, y + 7]]);
  line(g, 'rgba(60,36,16,.45)', 0.8, [[14, y - 4], [14.6, y + 7.6]]);
  line(g, 'rgba(60,36,16,.4)', 0.7, [[2, y + 3], [19, y + 3]]);
  // The front ropes, knotted round the rail's ends, lit down one side.
  for (const x of [-22, 22]) {
    line(g, INK, 2.2, [[x, 0], [x, y + 2]]);
    line(g, '#b89a6a', 1, [[x, 0], [x, y + 2]]);
    ell(g, INK, x, y + 1.6, 1.8, 1.6);
    ell(g, '#b89a6a', x, y + 1.6, 1, 0.9);
  }
  // The ring bolts in the beam.
  for (const x of [-22, 22]) {
    ell(g, INK, x, 0, 1.6, 1.3);
    ell(g, '#8a8f99', x, 0, 0.8, 0.6);
  }
});
export function drawSwing(g, x, y, now) {
  const a = 0.03 * Math.sin(now / 1300) + 0.012 * Math.sin(now / 517);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  stamp(g, swingSprite());
  g.restore();
}
export const SWING_BEAM = -76;
// The radio's music: notes off its speaker at (x, y), rising and drifting, swaying, fading in and out; a soft glow on the dial.
const NOTE_MS = 2600;
const noteSprite = (k) => sprite(`note${k}`, [-5, -9, 10, 12], (g) => {
  g.fillStyle = 'rgba(255,226,150,.95)';
  g.strokeStyle = 'rgba(255,226,150,.95)';
  g.lineWidth = 0.8;
  if (k === 0) {
    ell(g, 'rgba(255,226,150,.95)', -1.4, 1.2, 1.7, 1.2, -0.4);
    line(g, 'rgba(255,226,150,.95)', 0.8, [[0.1, 1], [0.1, -6.5], [2.6, -4.2]]);
  } else {
    ell(g, 'rgba(255,226,150,.95)', -2.6, 1.4, 1.5, 1.1, -0.4);
    ell(g, 'rgba(255,226,150,.95)', 2.2, 0.4, 1.5, 1.1, -0.4);
    g.beginPath();
    g.moveTo(-1.3, 1.2);
    g.lineTo(-1.3, -6);
    g.lineTo(3.5, -7);
    g.lineTo(3.5, 0.2);
    g.stroke();
    g.fillRect(-1.3, -6.6, 4.8, 1.2);
  }
});
export function drawNotes(g, x, y, now) {
  for (let i = 0; i < 4; i++) {
    const t = now + i * (NOTE_MS / 4);
    const n = Math.floor(t / NOTE_MS);
    const u = (t % NOTE_MS) / NOTE_MS;
    const side = ((n * 7 + i * 3) % 5) / 4 - 0.5;
    const a = Math.min(1, u / 0.15) * (1 - Math.max(0, (u - 0.6) / 0.4));
    g.save();
    g.globalAlpha *= a * 0.9;
    g.translate(x + side * 10 + u * 16 * side + Math.sin(u * 6 + i) * 3, y - u * 46);
    g.rotate(Math.sin(u * 5 + i) * 0.25);
    stamp(g, noteSprite((n + i) % 2));
    g.restore();
  }
}
export const RADIO_AT = [22.5, -40];
