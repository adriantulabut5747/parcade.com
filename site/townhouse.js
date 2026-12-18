// Area 20, Lantern Row: the market's six houses before the first canal (Dec 11). Adrian rated the old ones "so unreal" (one flat grey
// kit cut into six lengths) and took my pick from three Japanese streets: a Kyoto merchant row's street storey (posts, projecting
// lattice, dog fences, a stone footing, shop boards with a little roof), a Taisho onsen street's upper storeys (plaster in a dark timber
// frame, balconies, front gables), and one Kawagoe storehouse shop (black plaster, a heavy box ridge, demon tiles) as the landmark.
// Every shape, colour and which house is which is mine, unseen by him.
// Each house is one baked sprite, its street at y 420 (town.js stamps it at the house's x and dy, on the street's back edge). The wall
// darkens with height (the light is the street's), every eave throws a shadow and shows its rafters from below, windows sit in
// recesses. `marketLights` hands townlight.js the lit windows, read off the same painter, so the light map's pools sit on them.
import { INK, outlined, sprite, stamp } from './heroes.js';
import { shopGoods, townLanternSprite } from './art.js';
import { markBalcony, markEave, reliefEnd, reliefStart } from './townrelief.js';

// The first canal's near bank: every house before it (they start at the Night Market, 2150).
const MARKET_TO = 4350;
// And the swordsmith's (Dec 11), the old tall inn past the kimono house: the same kit.
// Dec 17: the canal quarter's blade shop and net loft and the empty end's pottery too (they were the last of the old flat kit).
const ALSO = { 4720: 'blade', 5340: 'nets', 8316: 'pottery' };
const lookOf = (h) => LOOK[ALSO[h.x] ?? h.shop];
export const isMarket = (h) => !!ALSO[h.x] || ((h.kind === 'smithy' || (h.x > 2000 && h.x < MARKET_TO)) && !!LOOK[h.shop] && h.kind !== 'kura' && h.kind !== 'armory');

const SHOP = 310;
const STOREY = 90;
const TIM = ['#4e3726', '#2e2016', '#160f0a'];
const TILE = ['#3c4452', '#232933', '#0f1218'];
const BENGARA = ['#8e3c26', '#64281a', '#36160d'];
const LIT = ['#fff0c0', '#f6c470', '#c07a34'];

// What each house is. Storeys from the first up; a storey's kind says what's in it, `bal` puts a balcony at its foot (else a pent roof).
const LOOK = {
  noodle: { roof: 'gable', peak: 118, storeys: ['mushi', 'shoji|bal', 'pair'], ground: 'noodle', wide: 1 },
  fish: { kura: true, roof: 'kura', storeys: ['kura', 'kuraHigh'], ground: 'kura' },
  lantern: { roof: 'irimoya', tower: true, storeys: ['workshop', 'shoji|bal', 'futon|bal', 'glass'], ground: 'lantern' },
  sweets: { bengara: true, roof: 'hira', udatsu: true, storeys: ['mushiLattice', 'lattice', 'attic'], ground: 'sweets' },
  tea: { roof: 'teaRoof', storeys: ['round', 'screens|bal'], ground: 'tea' },
  home: { roof: 'gable', peak: 96, storeys: ['mushi', 'shoji|bal', 'pair'], ground: 'home' },
  // The swordsmith's (Dec 11): soot-dark plaster, the forge open to the street on the left, his door on the right, his workers' rooms
  // upstairs, a tall clay flue on the roof.
  // Dec 17: the blade polisher's (soot-dark, red lattice over the shop, a front gable on a hipped roof), the net loft on the canal (a plain
  // long roof: its ridge is the way over the gate, so its height stays), the pottery at the empty end (shut, dark, its kiln's flue).
  blade: { roof: 'irimoya', soot: true, storeys: ['lattice', 'shoji|bal', 'pair'], ground: 'blade' },
  nets: { roof: 'hira', storeys: ['screens', 'mushi'], ground: 'nets' },
  pottery: { roof: 'hira', chimney: true, soot: true, dark: true, storeys: ['mushiLattice', 'mushi'], ground: 'pottery' },
  forge: { roof: 'hira', chimney: true, soot: true, storeys: ['mushi', 'pair'], ground: 'forge' },
};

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
const blob = (g, fill, x, y, rx, ry) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
};
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

// The painter's state for one house: its wall paint (one gradient for the whole front, so storeys agree), the lights it records.
let W = null;

// ---------- Pieces ----------

// A timber: a post (vertical) or a beam, shaded across its width, its edge toward the moon (right) caught.
function timber(g, x, y, w, h, c = TIM) {
  const v = h > w;
  outlined(g, v ? hf(g, x, x + w, c[1], c[0], c[2]) : vf(g, y, y + h, c[0], c[1], c[2]), () => g.rect(x, y, w, h), 1.1);
  g.fillStyle = 'rgba(0,0,0,.28)';
  if (v) for (let k = 1; k < 3; k++) g.fillRect(x + (w * k) / 3, y + 2, 0.7, h - 4);
  else g.fillRect(x + 2, y + h * 0.6, w - 4, 0.7);
  g.fillStyle = 'rgba(210,220,240,.12)';
  if (v) g.fillRect(x + w - 1.4, y, 1, h);
  else g.fillRect(x, y + 0.6, w, 0.9);
}

// A plaster panel set back in its frame: the house's wall paint, soft patches of wear, the frame's shadow along its top and left.
function panel(g, x0, y0, x1, y1, r) {
  g.fillStyle = W.wall;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  for (let k = 0; k < (x1 - x0) * (y1 - y0) / 1400; k++) {
    blob(g, r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,240,210,.04)', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 8 + r() * 22, 4 + r() * 10);
  }
  // Damp under the timbers, a stain running down here and there.
  g.fillStyle = vf(g, y1 - 14, y1, 'rgba(30,24,16,0)', 'rgba(30,24,16,.18)');
  g.fillRect(x0, y1 - 14, x1 - x0, 14);
  if (r() < 0.4) {
    const sx = x0 + 6 + r() * (x1 - x0 - 12);
    g.fillStyle = vf(g, y0, y0 + 30 + r() * 30, 'rgba(30,24,16,.16)', 'rgba(30,24,16,0)');
    g.fillRect(sx, y0, 3 + r() * 4, 60);
  }
  g.fillStyle = 'rgba(8,8,14,.34)';
  g.fillRect(x0, y0, x1 - x0, 2.6);
  g.fillRect(x0, y0, 2, y1 - y0);
  g.fillStyle = 'rgba(255,236,200,.08)';
  g.fillRect(x1 - 1.4, y0 + 3, 1.4, y1 - y0 - 3);
  g.restore();
}

// A storey's wall: panels between posts at `posts` (x of each post's left), a beam along the top and a sill beam along the foot.
function frameWall(g, w, y0, y1, posts, r, { pw = 8, nuki = true } = {}) {
  const xs = [0, ...posts, w - pw];
  for (let i = 0; i < xs.length - 1; i++) panel(g, xs[i] + pw, y0, xs[i + 1], y1, r);
  if (nuki) for (let i = 0; i < xs.length - 1; i++) timber(g, xs[i] + pw, y0 + (y1 - y0) * 0.5 - 3, xs[i + 1] - xs[i] - pw, 5);
  timber(g, 0, y1 - 7, w, 7);
  timber(g, 0, y0, w, 6);
  for (const x of xs) timber(g, x, y0, pw, y1 - y0);
}

// The forge's flue: clay over a timber frame, banded, stepping in toward its hooded top, soot down its face.
export const CHIMNEY_AT = 0.27;
export const CHIMNEY_UP = 128;
function chimney(g, cx, base, r) {
  const top = base - CHIMNEY_UP;
  outlined(g, vf(g, top, base, '#6a5a48', '#4a3e32', '#2e2620'), () => {
    g.moveTo(cx - 20, base - 20);
    g.lineTo(cx - 15, top + 16);
    g.lineTo(cx + 15, top + 16);
    g.lineTo(cx + 20, base - 20);
    g.closePath();
  }, 1.5);
  for (let y = top + 30; y < base - 24; y += 18) {
    const k = (y - top) / CHIMNEY_UP;
    timber(g, cx - 15 - k * 5, y, 30 + k * 10, 3.4);
  }
  g.fillStyle = vf(g, top + 16, top + 70, 'rgba(14,10,8,.7)', 'rgba(14,10,8,0)');
  g.fillRect(cx - 16, top + 16, 32, 54);
  g.fillStyle = 'rgba(255,236,200,.1)';
  g.fillRect(cx + 11, top + 18, 2, CHIMNEY_UP - 40);
  // Its little roof, lifted on posts over the mouth.
  for (const x of [cx - 13, cx + 10]) timber(g, x, top + 4, 3, 13);
  outlined(g, vf(g, top - 8, top + 5, TILE[0], TILE[2]), () => {
    g.moveTo(cx - 26, top + 5);
    g.quadraticCurveTo(cx - 16, top + 2, cx - 12, top - 7);
    g.lineTo(cx + 12, top - 7);
    g.quadraticCurveTo(cx + 16, top + 2, cx + 26, top + 5);
    g.closePath();
  }, 1.3);
  ln(g, 'rgba(180,196,226,.4)', 1, cx - 11, top - 6.4, cx + 11, top - 6.4);
  g.fillStyle = '#1a0c06';
  g.fillRect(cx - 12, top + 5, 24, 11);
  g.fillStyle = 'rgba(255,140,60,.55)';
  g.fillRect(cx - 10, top + 12, 20, 4);
}

// A pent roof (or any eave) at y along x0-x1: tiles seen from below sweeping up at the ends, round tile ends, the dark soffit with its
// rafter ends, and the shadow it throws on the wall under it.
function eave(g, x0, x1, y, { ov = 12, tile = 12, lift = 4, shade = 30, soffit = 6 } = {}) {
  const a = x0 - ov;
  const b = x1 + ov;
  const edge = (x) => y + 1 - lift * Math.abs((2 * (x - a)) / (b - a) - 1) ** 5;
  if (ov) markEave(a - 3, b + 3, y - tile - 1, y + soffit + 1);
  const sh = g.createLinearGradient(0, y, 0, y + shade);
  sh.addColorStop(0, 'rgba(6,8,16,.66)');
  sh.addColorStop(0.35, 'rgba(6,8,16,.3)');
  sh.addColorStop(1, 'rgba(6,8,16,0)');
  g.fillStyle = sh;
  g.fillRect(x0, y, x1 - x0, shade);
  // The soffit: rafters running back into the dark.
  g.fillStyle = '#140e0a';
  g.beginPath();
  g.moveTo(a + 3, edge(a + 3));
  for (let x = a + 3; x <= b - 3; x += (b - a) / 24) g.lineTo(x, edge(x));
  g.lineTo(b - 3, edge(b - 3) + soffit);
  g.lineTo(a + 3, edge(a + 3) + soffit);
  g.closePath();
  g.fill();
  for (let x = a + 6; x < b - 5; x += 9) {
    const e = edge(x);
    g.fillStyle = '#5a4330';
    g.fillRect(x - 1.6, e + 1, 3.2, soffit - 1.6);
    g.fillStyle = 'rgba(255,214,160,.22)';
    g.fillRect(x - 1.6, e + soffit - 1.6, 3.2, 0.9);
  }
  // The tiles.
  g.beginPath();
  g.moveTo(x0 - 2, y - tile);
  g.lineTo(x1 + 2, y - tile);
  for (let x = b; x >= a; x -= (b - a) / 24) g.lineTo(x, edge(x));
  g.closePath();
  g.fillStyle = vf(g, y - tile, y, TILE[2], TILE[1], TILE[0]);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(0,0,0,.45)';
  for (let x = a + 3; x < b; x += 7) g.fillRect(x, y - tile, 1.2, tile + 2);
  g.fillStyle = 'rgba(170,184,210,.12)';
  for (let x = a + 5; x < b; x += 7) g.fillRect(x, y - tile, 1, tile + 2);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  ln(g, 'rgba(170,186,214,.3)', 1, x0, y - tile + 0.8, x1, y - tile + 0.8);
  for (let x = a + 3; x < b - 1; x += 7) {
    const e = edge(x);
    blob(g, '#11141a', x, e, 2.7, 2.5);
    blob(g, 'rgba(255,206,150,.22)', x, e + 1.2, 1.6, 0.8);
  }
}

// A paper screen in its frame, set back: the grid of its bars, the kneeboard under it; lit unevenly from the room.
function shoji(g, x, y, w, h, lit, r, opt = {}) {
  outlined(g, '#1b130d', () => g.rect(x - 3, y - 3, w + 6, h + 6), 1.2);
  const kb = opt.knee === false ? 0 : Math.round(h * 0.16);
  const ph = h - kb;
  if (lit) {
    const p = g.createRadialGradient(x + w * (0.3 + r() * 0.4), y + ph * 0.55, 2, x + w / 2, y + ph / 2, Math.max(w, ph) * 0.75);
    p.addColorStop(0, LIT[0]);
    p.addColorStop(0.55, LIT[1]);
    p.addColorStop(1, LIT[2]);
    g.fillStyle = p;
  } else g.fillStyle = vf(g, y, y + ph, '#3a342c', '#24201a');
  g.fillRect(x, y, w, ph);
  if (lit && opt.who) {
    // Someone inside: a shadow on the paper.
    const sx = x + w * (0.25 + r() * 0.5);
    g.fillStyle = 'rgba(70,36,12,.42)';
    g.beginPath();
    g.ellipse(sx, y + ph - 10, 8, 12, 0, 0, Math.PI * 2);
    g.ellipse(sx + 1, y + ph - 27, 5.4, 5.8, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = lit ? 'rgba(70,40,14,.7)' : 'rgba(0,0,0,.5)';
  g.lineWidth = 1;
  g.beginPath();
  const cols = Math.max(2, Math.round(w / 16));
  const rows = Math.max(3, Math.round(ph / 10));
  for (let k = 1; k < cols; k++) {
    g.moveTo(x + (w * k) / cols, y);
    g.lineTo(x + (w * k) / cols, y + ph);
  }
  for (let k = 1; k < rows; k++) {
    g.moveTo(x, y + (ph * k) / rows);
    g.lineTo(x + w, y + (ph * k) / rows);
  }
  g.stroke();
  // A torn pane mended with a patch.
  if (lit && r() < 0.3) {
    g.fillStyle = 'rgba(255,250,230,.35)';
    g.fillRect(x + Math.floor(r() * cols) * (w / cols) + 1, y + Math.floor(r() * rows) * (ph / rows) + 1, w / cols - 2, ph / rows - 2);
  }
  if (kb) timber(g, x, y + ph, w, kb);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x, y, w, 3);
  g.fillRect(x, y, 2, h);
  if (lit) W.lights.push([x + w / 2, y + ph / 2, w, ph, 'paper']);
}

// A bamboo blind half down over a window.
function sudare(g, x, y, w, h) {
  outlined(g, vf(g, y, y + h, '#a88c5c', '#6e5636'), () => g.rect(x - 2, y, w + 4, h), 1);
  g.fillStyle = 'rgba(40,26,10,.42)';
  for (let k = y + 2.6; k < y + h; k += 2.6) g.fillRect(x - 1, k, w + 2, 0.8);
  ln(g, '#3a2a18', 1, x + w * 0.3, y, x + w * 0.3, y + h + 3);
  ln(g, '#3a2a18', 1, x + w * 0.7, y, x + w * 0.7, y + h + 3);
  blob(g, '#c9a24a', x + w * 0.3, y + h + 4, 1.4, 1.8);
  blob(g, '#c9a24a', x + w * 0.7, y + h + 4, 1.4, 1.8);
}

// The clay-barred window of a townhouse's low upper storey: a moulded frame in the plaster, round plaster bars, the room's light between.
function mushiko(g, cx, y, w, h, lit, r) {
  const x = cx - w / 2;
  // The moulding: lit along its top, its foot in shadow; no outline.
  g.fillStyle = 'rgba(255,240,210,.12)';
  g.fillRect(x - 6, y - 6, w + 12, 2);
  g.fillStyle = 'rgba(0,0,0,.22)';
  g.fillRect(x - 6, y + h + 4, w + 12, 2.4);
  g.fillStyle = 'rgba(0,0,0,.12)';
  g.fillRect(x - 6, y - 4, 1.6, h + 8);
  g.fillStyle = lit ? vf(g, y, y + h, LIT[1], LIT[2]) : vf(g, y, y + h, '#2e2820', '#1a1612');
  g.beginPath();
  g.roundRect(x, y, w, h, 4);
  g.fill();
  g.save();
  g.clip();
  for (let bx = x + 2; bx < x + w - 3; bx += 11) {
    g.fillStyle = W.wall;
    g.beginPath();
    g.roundRect(bx, y - 2, 6.4, h + 4, 3);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.38)';
    g.fillRect(bx + 4.6, y, 1.8, h);
    g.fillStyle = 'rgba(255,200,130,.22)';
    g.fillRect(bx + 0.6, y, 1, h);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x, y, w, 4);
  g.restore();
  g.strokeStyle = 'rgba(6,6,10,.7)';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(x, y, w, h, 4);
  g.stroke();
  if (lit) W.lights.push([cx, y + h / 2, w, h]);
}

// A wooden lattice front: the room's light through its slats (thread-shop thin slats with short ones up top, or the rice shop's thick
// ones), a sill under it and a cap over it when it stands out from the wall.
function koshi(g, x0, y0, x1, y1, r, { lit = true, c = TIM, thick = false, out = true } = {}) {
  g.fillStyle = lit ? vf(g, y0, y1, '#f2b866', '#c88440', '#7a4a20') : vf(g, y0, y1, '#2a2018', '#140e0a');
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (lit) {
    // The room behind: a hint of a hanging scroll, a screen, a lamp.
    g.fillStyle = 'rgba(80,40,14,.28)';
    g.fillRect(x0 + (x1 - x0) * (0.2 + r() * 0.5), y0 + 10, 14, (y1 - y0) * 0.55);
  }
  const sw = thick ? 5.4 : 3;
  const gap = thick ? 3.4 : 3;
  let n = 0;
  for (let x = x0 + 1; x < x1 - sw; x += sw + gap, n++) {
    const short = !thick && n % 4 !== 0;
    const top = short ? y0 + (y1 - y0) * 0.22 : y0;
    g.fillStyle = c[1];
    g.fillRect(x, top, sw, y1 - top);
    g.fillStyle = 'rgba(255,214,160,.2)';
    g.fillRect(x, top, 0.9, y1 - top);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x + sw - 0.9, top, 0.9, y1 - top);
  }
  if (!thick) timber(g, x0, y0 + (y1 - y0) * 0.22 - 2, x1 - x0, 3.4, c);
  timber(g, x0 - (out ? 3 : 0), y0 - 4, x1 - x0 + (out ? 6 : 0), 5, c);
  timber(g, x0 - (out ? 4 : 0), y1, x1 - x0 + (out ? 8 : 0), 5, c);
  if (out) {
    g.fillStyle = vf(g, y1 + 5, y1 + 14, 'rgba(6,6,12,.5)', 'rgba(6,6,12,0)');
    g.fillRect(x0 - 2, y1 + 5, x1 - x0 + 4, 9);
  }
  if (lit) W.lights.push([(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0]);
}

// The dog fence: split bamboo bowed out from the wall's foot, dark where it tucks in, lit on the bulge.
function inuyarai(g, x0, x1, y1, h = 24) {
  const y0 = y1 - h;
  g.fillStyle = vf(g, y1, y1 + 4, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)');
  g.fillRect(x0 - 4, y1, x1 - x0 + 8, 4);
  const p = vf(g, y0, y1, '#2a1e12', '#5e4a2e', '#a08458', '#6a5232');
  for (let x = x0; x < x1 - 2; x += 4.4) {
    g.fillStyle = p;
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + 3.2, y0);
    g.quadraticCurveTo(x + 3.6, y0 + h * 0.75, x + 3.4, y1);
    g.lineTo(x - 0.2, y1);
    g.quadraticCurveTo(x - 0.4, y0 + h * 0.75, x, y0);
    g.fill();
  }
  for (const y of [y0 + 3, y0 + h * 0.62]) {
    g.fillStyle = '#2a1e12';
    g.fillRect(x0, y, x1 - x0, 2.4);
    g.fillStyle = 'rgba(255,220,170,.18)';
    g.fillRect(x0, y, x1 - x0, 0.8);
  }
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.strokeRect(x0, y0, x1 - x0, h);
}

// The footing: a course of dressed stone, its top lit, a joint now and then.
function footing(g, w, r, y = 412) {
  outlined(g, vf(g, y, 420, '#77767a', '#4a4a50', '#303036'), () => g.rect(-2, y, w + 4, 420 - y), 1.2);
  g.fillStyle = 'rgba(230,224,210,.25)';
  g.fillRect(-2, y + 0.6, w + 4, 1);
  for (let x = 20 + r() * 30; x < w - 10; x += 40 + r() * 50) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, y + 2, 1, 420 - y - 2);
  }
}

// A balcony at a storey's foot: the floor's edge with the dark under it, balusters, the rail lit along its top.
// Dec 17: on the wall only its shade; the floor's edge and the rail stand out over the street (townrelief.js).
function balcony(g, w, y, r) {
  g.fillStyle = vf(g, y - 30, y, 'rgba(6,6,12,0)', 'rgba(6,6,12,.42)');
  g.fillRect(0, y - 30, w, 30);
  g.fillStyle = vf(g, y - 2, y + 22, 'rgba(6,6,12,.7)', 'rgba(6,6,12,0)');
  g.fillRect(0, y - 2, w, 24);
  markBalcony(`m${w},${y}`, -8, w + 8, y, (p) => railing(p, w, y));
}
function railing(g, w, y) {
  outlined(g, vf(g, y - 2, y + 8, TIM[0], TIM[2]), () => g.rect(-8, y - 2, w + 16, 9), 1.3);
  g.fillStyle = 'rgba(255,220,170,.2)';
  g.fillRect(-8, y - 1.6, w + 16, 0.9);
  // Joist ends under its edge, a turned cap on each post.
  for (let x = 2; x < w; x += 15) outlined(g, vf(g, y + 6, y + 12, TIM[0], TIM[2]), () => g.rect(x, y + 6.4, 5, 5), 0.8);
  for (let x = -5; x < w + 6; x += 8) {
    g.fillStyle = INK;
    g.fillRect(x - 0.6, y - 26, 3.6, 24);
    g.fillStyle = TIM[1];
    g.fillRect(x, y - 26, 2.4, 24);
    g.fillStyle = 'rgba(255,220,170,.2)';
    g.fillRect(x, y - 26, 0.7, 24);
  }
  timber(g, -7, y - 9, w + 14, 3);
  timber(g, -8, y - 30, w + 16, 4.4);
  g.fillStyle = 'rgba(200,214,236,.34)';
  g.fillRect(-8, y - 29.6, w + 16, 0.9);
  for (const x of [-8, w / 2 - 2, w + 4]) {
    timber(g, x, y - 32, 5, 32);
    outlined(g, TIM[1], () => g.ellipse(x + 2.5, y - 33.6, 3, 2.4, 0, 0, Math.PI * 2), 0.9);
  }
}

// A potted plant on a balcony.
function pot(g, x, y, r) {
  outlined(g, vf(g, y - 9, y, '#6a5a4a', '#2a221a'), () => {
    g.moveTo(x - 6, y - 9);
    g.lineTo(x + 6, y - 9);
    g.lineTo(x + 4.4, y);
    g.lineTo(x - 4.4, y);
    g.closePath();
  }, 1.1);
  const c = r() < 0.5 ? ['#24402c', '#36583a'] : ['#2e4a2a', '#4a6a36'];
  for (let k = 0; k < 6; k++) blob(g, c[k % 2], x - 6 + r() * 12, y - 12 - r() * 10, 4 + r() * 2, 3);
}

// Glass panes in a slim frame (the Taisho storey): the room behind, curtains drawn back, a pane catching the moon.
function glassWin(g, x, y, w, h, lit, r, opt = {}) {
  outlined(g, '#1b130d', () => g.rect(x - 3, y - 3, w + 6, h + 6), 1.2);
  g.fillStyle = lit ? vf(g, y, y + h, '#ffd890', '#d89048', '#8a5022') : vf(g, y, y + h, '#2a2c34', '#16171c');
  g.fillRect(x, y, w, h);
  if (lit) W.lights.push([x + w / 2, y + h / 2, w, h]);
  g.strokeStyle = '#1b130d';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let k = 1; k < 3; k++) {
    g.moveTo(x + (w * k) / 3, y);
    g.lineTo(x + (w * k) / 3, y + h);
  }
  g.moveTo(x, y + h * 0.36);
  g.lineTo(x + w, y + h * 0.36);
  g.stroke();
  g.strokeStyle = 'rgba(210,224,250,.2)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + w * 0.1, y + h * 0.9);
  g.lineTo(x + w * 0.3, y + h * 0.4);
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x, y, w, 2.6);
  if (!opt.bare) sudare(g, x, y, w, h * (0.22 + r() * 0.3));
}

// The shop's board under its eave: dark zelkova with a gold picture of what it sells, a little tiled roof of its own, on two brackets.
function kanban(g, cx, y, w, h, shop, K) {
  for (const x of [cx - w / 2 + 8, cx + w / 2 - 8]) ln(g, '#1a120c', 2, x, y - 14, x, y);
  outlined(g, vf(g, y, y + h, '#4a3020', '#24160c'), () => g.rect(cx - w / 2, y, w, h), 1.6);
  outlined(g, vf(g, y + 3, y + h - 3, '#3a2416', '#1c1008'), () => g.rect(cx - w / 2 + 3, y + 3, w - 6, h - 6), 0.8);
  if (K.SHOPS[shop]) K.shopIcon(g, K.SHOPS[shop].icon, cx, y + h / 2, h * 0.32, '#d9b45e', '#2a1a0e');
  g.fillStyle = 'rgba(255,220,160,.16)';
  g.fillRect(cx - w / 2 + 1, y + 1, w - 2, 1);
  // Its roof.
  outlined(g, vf(g, y - 9, y, TILE[0], TILE[2]), () => {
    g.moveTo(cx - w / 2 - 8, y + 1);
    g.quadraticCurveTo(cx - w / 2 + 4, y - 2, cx - w / 2 + 6, y - 9);
    g.lineTo(cx + w / 2 - 6, y - 9);
    g.quadraticCurveTo(cx + w / 2 - 4, y - 2, cx + w / 2 + 8, y + 1);
    g.closePath();
  }, 1.2);
  g.fillStyle = 'rgba(170,186,214,.3)';
  g.fillRect(cx - w / 2 + 6, y - 8.6, w - 12, 0.9);
}

// A shop's lamplit inside: the back wall, shelves of dark shapes against it, the raised floor's lit edge.
function inside(g, x0, x1, top, r) {
  g.fillStyle = vf(g, top, 420, '#7a4c22', '#d89850', '#a86a30');
  g.fillRect(x0, top, x1 - x0, 420 - top);
  for (const y of [top + 26, top + 50]) {
    g.fillStyle = '#3a2616';
    g.fillRect(x0 + 4, y, x1 - x0 - 8, 2.6);
    for (let x = x0 + 8; x < x1 - 10; x += 8 + r() * 10) {
      g.fillStyle = ['#5a3a20', '#3e2a1a', '#6a4a2a', '#2e2018'][Math.floor(r() * 4)];
      const k = r();
      if (k < 0.4) blob(g, g.fillStyle, x, y - 5, 3.4, 5);
      else if (k < 0.75) g.fillRect(x - 4, y - 8, 8, 8);
      else blob(g, g.fillStyle, x, y - 2.6, 5, 2.6);
    }
  }
  outlined(g, vf(g, 404, 420, '#6a4628', '#2a1a0e'), () => g.rect(x0, 404, x1 - x0, 16), 1.2);
  g.fillStyle = 'rgba(255,226,170,.3)';
  g.fillRect(x0, 404.6, x1 - x0, 1);
  g.fillStyle = vf(g, top, top + 18, 'rgba(10,6,4,.6)', 'rgba(10,6,4,0)');
  g.fillRect(x0, top, x1 - x0, 18);
}

// ---------- Roofs ----------

// A roof's ridge: the stacked ridge tiles, the round cap, and a tile at each end (the storehouse's big ones are `oni`).
function ridge(g, x0, x1, y, h = 9, ends = true) {
  const steps = Math.max(2, Math.round(h / 3.4));
  for (let k = 0; k < steps; k++) {
    const yy = y - (k + 1) * (h / steps);
    outlined(g, vf(g, yy, yy + h / steps, '#454d5c', TILE[2]), () => g.rect(x0 + k * 1.4, yy, x1 - x0 - k * 2.8, h / steps), 0.9);
  }
  outlined(g, vf(g, y - h - 4, y - h + 1, '#56606f', TILE[2]), () => g.roundRect(x0 + steps * 1.4, y - h - 4, x1 - x0 - steps * 2.8, 5, 2.4), 1.1);
  g.fillStyle = 'rgba(190,204,230,.4)';
  g.fillRect(x0 + steps * 1.4 + 2, y - h - 3.6, x1 - x0 - steps * 2.8 - 4, 0.9);
  if (ends) for (const [x, s] of [[x0, -1], [x1, 1]]) {
    outlined(g, vf(g, y - h - 12, y, '#4a5262', TILE[2]), () => {
      g.moveTo(x - s * 4, y);
      g.lineTo(x - s * 4, y - h - 4);
      g.quadraticCurveTo(x + s * 2, y - h - 14, x + s * 9, y - h - 13);
      g.quadraticCurveTo(x + s * 6, y - h - 6, x + s * 6, y);
      g.closePath();
    }, 1.2);
    ln(g, 'rgba(190,204,230,.35)', 0.9, x + s * 1, y - h - 9, x + s * 8, y - h - 12.4);
  }
}

// A roof lying along the street: the slope seen up from the street, its eave sweeping up at the ends, a barge board at each end.
function hiraRoof(g, x0, x1, base, H, r, { ov = 18, rh = 9, ends = true } = {}) {
  eave(g, x0 - 6, x1 + 6, base, { ov, tile: 0.1, lift: 5, shade: 34, soffit: 7 });
  const a = x0 - ov - 6;
  const b = x1 + ov + 6;
  const edge = (x) => base + 1 - 5 * Math.abs((2 * (x - a)) / (b - a) - 1) ** 5;
  const slope = () => {
    g.beginPath();
    g.moveTo(a + 10, base - H);
    g.lineTo(b - 10, base - H);
    for (let x = b; x >= a; x -= (b - a) / 30) g.lineTo(x, edge(x));
    g.closePath();
  };
  slope();
  g.fillStyle = vf(g, base - H, base, TILE[1], TILE[0], TILE[1]);
  g.fill();
  g.save();
  g.clip();
  for (let x = a + 4; x < b; x += 7.4) {
    const lean = ((x - (a + b) / 2) / (b - a)) * 10;
    g.fillStyle = 'rgba(0,0,0,.42)';
    g.beginPath();
    g.moveTo(x - lean, base - H);
    g.lineTo(x + 1.2 - lean, base - H);
    g.lineTo(x + 1.2, base + 2);
    g.lineTo(x, base + 2);
    g.fill();
    g.fillStyle = 'rgba(170,186,214,.13)';
    g.fillRect(x + 2, base - H, 1, H + 2);
  }
  // Moss and a few slipped tiles.
  for (let k = 0; k < (b - a) / 30; k++) blob(g, r() < 0.5 ? 'rgba(70,96,62,.45)' : 'rgba(90,110,70,.3)', a + 10 + r() * (b - a - 20), base - H * 0.2 - r() * H * 0.7, 3 + r() * 5, 1.4 + r());
  // Moonlight down the upper slope.
  g.fillStyle = vf(g, base - H, base - H * 0.4, 'rgba(170,190,224,.18)', 'rgba(170,190,224,0)');
  g.fillRect(a, base - H, b - a, H);
  g.restore();
  slope();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke();
  for (let x = a + 3; x < b - 1; x += 7.4) {
    blob(g, '#11141a', x, edge(x), 2.8, 2.6);
    blob(g, 'rgba(255,206,150,.2)', x, edge(x) + 1.3, 1.6, 0.8);
  }
  // Barge boards at the ends.
  for (const [x, s] of [[a + 10, -1], [b - 10, 1]]) {
    outlined(g, hf(g, x - 5, x + 5, TIM[0], TIM[2]), () => {
      g.moveTo(x - 3, base - H - 2);
      g.lineTo(x + 3, base - H - 2);
      g.lineTo(x + 3 + s * 8, edge(x + s * 8) + 2);
      g.lineTo(x - 3 + s * 8, edge(x + s * 8) + 2);
      g.closePath();
    }, 1.2);
  }
  ridge(g, a + 8, b - 8, base - H + 1, rh, ends);
}

// A gable facing the street: the barge boards in a shallow curve with their tile roll, the plaster triangle in its timbers, a vent, the
// carved pendant at the peak.
function gable(g, x0, x1, base, peak, r, { ov = 22, vent = true } = {}) {
  const cx = (x0 + x1) / 2;
  const top = base - peak;
  const L = [x0 - ov, base + 8];
  const R = [x1 + ov, base + 8];
  // The wall inside the triangle.
  g.save();
  g.beginPath();
  g.moveTo(x0, base);
  g.lineTo(cx, top + 6);
  g.lineTo(x1, base);
  g.closePath();
  g.clip();
  g.fillStyle = W.wall;
  g.fillRect(x0, top, x1 - x0, peak);
  for (let k = 0; k < 10; k++) blob(g, r() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,240,210,.04)', x0 + r() * (x1 - x0), top + r() * peak, 10 + r() * 20, 5 + r() * 9);
  timber(g, cx - 4, top, 8, peak);
  timber(g, x0, base - peak * 0.42, x1 - x0, 6);
  for (const s of [-1, 1]) ln(g, TIM[1], 5, cx + s * 4, base - peak * 0.42, cx + s * (x1 - x0) * 0.26, base - 2);
  if (vent) {
    const vw = (x1 - x0) * 0.2;
    outlined(g, '#1a120c', () => g.rect(cx - vw / 2, base - peak * 0.78, vw, peak * 0.2), 1);
    for (let x = cx - vw / 2 + 2; x < cx + vw / 2 - 1; x += 4) {
      g.fillStyle = TIM[1];
      g.fillRect(x, base - peak * 0.78, 2, peak * 0.2);
    }
  }
  // The barge boards' shadow down the wall.
  g.fillStyle = 'rgba(6,8,16,.55)';
  g.beginPath();
  g.moveTo(x0 - 4, base + 2);
  g.lineTo(cx, top + 4);
  g.lineTo(x1 + 4, base + 2);
  g.lineTo(x1 - 14, base + 2);
  g.lineTo(cx, top + 26);
  g.lineTo(x0 + 14, base + 2);
  g.closePath();
  g.fill();
  g.restore();
  // The boards: a sag toward the eaves, the ends turned up.
  const board = (s) => {
    const [ex, ey] = s < 0 ? L : R;
    g.beginPath();
    g.moveTo(cx, top - 6);
    g.quadraticCurveTo(cx + s * (x1 - x0) * 0.3, top + peak * 0.62, ex, ey - 6);
    g.lineTo(ex + s * 4, ey - 12);
    g.lineTo(ex + s * 2, ey + 2);
    g.quadraticCurveTo(cx + s * (x1 - x0) * 0.32, top + peak * 0.66 + 10, cx, top + 8);
    g.closePath();
  };
  for (const s of [-1, 1]) {
    outlined(g, hf(g, x0, x1, TIM[0], TIM[1], TIM[0]), () => board(s), 1.6);
    // The tile roll along its top.
    const [ex, ey] = s < 0 ? L : R;
    for (let u = 0.04; u < 0.98; u += 0.045) {
      const t = 1 - u;
      const px = t * t * cx + 2 * t * u * (cx + s * (x1 - x0) * 0.3) + u * u * ex;
      const py = t * t * (top - 6) + 2 * t * u * (top + peak * 0.62) + u * u * (ey - 6);
      blob(g, TILE[2], px, py - 2, 3, 2.6);
      blob(g, 'rgba(170,190,224,.35)', px - 0.6, py - 3.4, 1.6, 0.9);
    }
  }
  // The pendant at the peak.
  outlined(g, vf(g, top, top + 30, TIM[0], TIM[2]), () => {
    g.moveTo(cx - 7, top + 2);
    g.lineTo(cx + 7, top + 2);
    g.quadraticCurveTo(cx + 9, top + 18, cx, top + 30);
    g.quadraticCurveTo(cx - 9, top + 18, cx - 7, top + 2);
  }, 1.2);
  ln(g, '#c9a24a', 1, cx, top + 8, cx, top + 22);
  ln(g, 'rgba(200,214,236,.4)', 1.2, cx - 1, top - 9, cx + (x1 - x0) * 0.2, top + peak * 0.3);
  return top;
}

// The curved, cusped gable over the tea house's door.
function karahafu(g, cx, w, base, h) {
  const path = (lift) => {
    g.moveTo(cx - w / 2 - 6, base + 4 - lift);
    g.quadraticCurveTo(cx - w / 2 + 6, base - 2 - lift, cx - w * 0.3, base - h * 0.5 - lift);
    g.quadraticCurveTo(cx - w * 0.12, base - h - lift, cx, base - h - lift);
    g.quadraticCurveTo(cx + w * 0.12, base - h - lift, cx + w * 0.3, base - h * 0.5 - lift);
    g.quadraticCurveTo(cx + w / 2 - 6, base - 2 - lift, cx + w / 2 + 6, base + 4 - lift);
  };
  g.save();
  g.beginPath();
  path(0);
  g.closePath();
  g.fillStyle = vf(g, base - h, base, TIM[1], TIM[2]);
  g.fill();
  g.restore();
  // The frog-leg strut under the arch.
  outlined(g, TIM[1], () => {
    g.moveTo(cx - 14, base);
    g.quadraticCurveTo(cx - 10, base - h * 0.5, cx, base - h * 0.62);
    g.quadraticCurveTo(cx + 10, base - h * 0.5, cx + 14, base);
    g.closePath();
  }, 1);
  ln(g, '#c9a24a', 1, cx, base - h * 0.55, cx, base - 4);
  for (const [lw, c] of [[11, INK], [8, TIM[0]], [1.2, 'rgba(255,220,170,.3)']]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    path(0);
    g.stroke();
  }
  g.strokeStyle = INK;
  g.lineWidth = 7;
  g.beginPath();
  path(7);
  g.stroke();
  g.strokeStyle = TILE[1];
  g.lineWidth = 4.6;
  g.stroke();
  g.strokeStyle = 'rgba(170,190,224,.35)';
  g.lineWidth = 1;
  g.beginPath();
  path(8.6);
  g.stroke();
}

// The storehouse's demon tile: a stepped shield with a crest raised on it, a plaster wing sweeping up behind.
function oni(g, x, y, s) {
  // The plaster wave behind it: a thick swell rising out of the ridge and curling back over itself.
  outlined(g, vf(g, y - 46, y, '#8a867c', '#5e5a52', '#36342e'), () => {
    g.moveTo(x - s * 4, y);
    g.quadraticCurveTo(x + s * 30, y - 2, x + s * 30, y - 26);
    g.quadraticCurveTo(x + s * 30, y - 42, x + s * 18, y - 42);
    g.quadraticCurveTo(x + s * 8, y - 42, x + s * 10, y - 32);
    g.quadraticCurveTo(x + s * 18, y - 34, x + s * 18, y - 24);
    g.quadraticCurveTo(x + s * 14, y - 12, x - s * 4, y - 12);
    g.closePath();
  }, 1.3);
  ln(g, 'rgba(255,248,230,.22)', 1, x + s * 12, y - 3, x + s * 27, y - 18);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x + s * 18, y - 32, 5, 0, Math.PI * 2);
  g.stroke();
  // The tile: a broad block, ribs fanning up its sides.
  outlined(g, vf(g, y - 40, y, '#3a3f4a', '#14171c'), () => {
    g.moveTo(x - 17, y);
    g.lineTo(x - 15, y - 22);
    g.quadraticCurveTo(x - 14, y - 36, x, y - 38);
    g.quadraticCurveTo(x + 14, y - 36, x + 15, y - 22);
    g.lineTo(x + 17, y);
    g.closePath();
  }, 1.6);
  g.strokeStyle = 'rgba(150,160,180,.3)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (1.05 + k * 0.225);
    g.moveTo(x + Math.cos(a) * 11, y - 19 + Math.sin(a) * 13);
    g.lineTo(x + Math.cos(a) * 15, y - 19 + Math.sin(a) * 17);
  }
  g.stroke();
  outlined(g, vf(g, y - 34, y - 4, '#4a5060', '#1c2026'), () => g.roundRect(x - 10, y - 32, 20, 26, 8), 1.1);
  // The crest: three waves in a ring.
  g.strokeStyle = 'rgba(200,210,230,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(x, y - 19, 7, 0, Math.PI * 2);
  for (const dy of [-3, 0, 3]) {
    g.moveTo(x - 5, y - 19 + dy);
    g.quadraticCurveTo(x - 2.5, y - 22 + dy, x, y - 19 + dy);
    g.quadraticCurveTo(x + 2.5, y - 16 + dy, x + 5, y - 19 + dy);
  }
  g.stroke();
  ln(g, 'rgba(200,214,236,.4)', 1, x - 13, y - 26, x - 4, y - 38);
}

// The little lookout room on the lantern house's roof: paper on every side, a rail round it, a pointed roof with a finial.
function lookout(g, cx, base, r) {
  const w = 74;
  const h = 44;
  const x0 = cx - w / 2;
  // Its posts down to the roof, so it stands rather than floats.
  for (const x of [x0 + 4, x0 + w - 10]) timber(g, x, base - 6, 6, 20);
  timber(g, x0 - 6, base - 4, w + 12, 6);
  g.fillStyle = TIM[2];
  g.fillRect(x0, base - h, w, h);
  shoji(g, x0 + 7, base - h + 6, w / 2 - 10, h - 16, true, r, { knee: false });
  shoji(g, cx + 3, base - h + 6, w / 2 - 10, h - 16, r() < 0.6, r, { knee: false });
  for (const x of [x0, cx - 2, x0 + w - 4]) timber(g, x, base - h, 4, h);
  g.save();
  g.translate(x0, 0);
  balcony(g, w, base - 2, r);
  g.restore();
  // Its roof.
  const top = base - h - 34;
  outlined(g, vf(g, top, base - h + 4, TILE[0], TILE[1], TILE[2]), () => {
    g.moveTo(x0 - 18, base - h + 4);
    g.quadraticCurveTo(x0 + 2, base - h - 2, x0 + 14, base - h - 18);
    g.lineTo(cx, top);
    g.lineTo(x0 + w - 14, base - h - 18);
    g.quadraticCurveTo(x0 + w - 2, base - h - 2, x0 + w + 18, base - h + 4);
    g.closePath();
  }, 1.6);
  g.save();
  g.clip();
  for (let x = x0 - 16; x < x0 + w + 16; x += 7) ln(g, 'rgba(0,0,0,.4)', 1, x, base - h + 4, cx + (x - cx) * 0.3, top);
  g.fillStyle = vf(g, top, base - h, 'rgba(180,196,226,.24)', 'rgba(180,196,226,0)');
  g.fillRect(x0 - 18, top, w + 36, 40);
  g.restore();
  eave(g, x0 - 4, x0 + w + 4, base - h + 3, { ov: 14, tile: 0.1, lift: 4, shade: 0, soffit: 5 });
  ln(g, INK, 3, cx, top, cx, top - 16);
  ln(g, '#7a6a4a', 1.6, cx, top, cx, top - 16);
  outlined(g, vf(g, top - 24, top - 14, '#d8b060', '#8a6a2a'), () => g.arc(cx, top - 19, 4.4, 0, Math.PI * 2), 1.1);
  W.lights.push([cx, base - h / 2, w, h]);
  return top - 24;
}

// ---------- The storeys ----------

// Posts dividing a storey into n bays (x of each post's left edge).
const postsOf = (w, n, pw = 8) => Array.from({ length: n - 1 }, (_, k) => Math.round((w * (k + 1)) / n - pw / 2));

function storey(g, h, look, i, kind, r, K) {
  const { w } = h;
  const y0 = SHOP - STOREY * (i + 1);
  const y1 = y0 + STOREY;
  const n = Math.max(2, Math.round(w / 100));
  const bw = w / n;
  const mid = (k) => bw * (k + 0.5);
  if (look.kura) {
    // Black plaster, polished: one wall, no timbers showing, a sheen down it.
    g.fillStyle = W.wall;
    g.fillRect(0, y0, w, STOREY);
    // Polished plaster: broad soft sheens, one bright streak where the moon catches it.
    g.fillStyle = hf(g, 0, w, 'rgba(170,180,200,0)', 'rgba(170,180,200,.16)', 'rgba(170,180,200,.02)', 'rgba(170,180,200,.1)', 'rgba(170,180,200,0)');
    g.fillRect(0, y0, w, STOREY);
    g.fillStyle = hf(g, w * 0.62, w * 0.7, 'rgba(210,220,240,0)', 'rgba(210,220,240,.14)', 'rgba(210,220,240,0)');
    g.fillRect(w * 0.62, y0 + 8, w * 0.08, STOREY - 16);
    // Plaster bands where the storeys meet.
    for (const y of [y0 + 4, y1 - 10]) outlined(g, vf(g, y, y + 6, '#4a4e58', '#1a1c22'), () => g.rect(-3, y, w + 6, 6), 1);
    if (i === 0) namako(g, 12, y1 - 32, w - 12, y1 - 11);
    const wins = kind === 'kuraHigh' ? [w / 2] : [w * 0.27, w * 0.73];
    for (const cx of wins) kuraWindow(g, cx, y0 + 26, kind === 'kuraHigh' ? 52 : 46, 40, r);
    for (const x of [0, w - 12]) outlined(g, hf(g, x, x + 12, '#2a2c32', '#3c3f48', '#16181c'), () => g.rect(x, y0, 12, STOREY), 1.2);
    return;
  }
  const [type, foot] = kind.split('|');
  const pw = 8;
  frameWall(g, w, y0, y1, postsOf(w, n, pw), r, { nuki: type === 'mushi' || type === 'attic' || type === 'mushiLattice' });
  if (i === 0) {
    // The kneewall behind the first storey's walkway: boards to the deck.
    outlined(g, vf(g, y1 - 20, y1, TIM[0], TIM[2]), () => g.rect(0, y1 - 20, w, 20), 1);
    for (let y = y1 - 16; y < y1; y += 5) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(1, y, w - 2, 0.8);
    }
    g.fillStyle = 'rgba(255,220,170,.18)';
    g.fillRect(0, y1 - 19.4, w, 0.9);
  }
  const lit = () => r() < 0.72 && !look.dark;
  if (type === 'mushi' || type === 'attic') {
    for (let k = 0; k < n; k++) mushiko(g, mid(k), y0 + (type === 'attic' ? 30 : 22), Math.min(70, bw - 34), type === 'attic' ? 20 : 26, lit(), r);
  } else if (type === 'mushiLattice') {
    for (let k = 0; k < n; k++) {
      if (k === Math.floor(n / 2)) koshi(g, mid(k) - bw * 0.32, y0 + 16, mid(k) + bw * 0.32, y0 + 54, r, { c: BENGARA });
      else mushiko(g, mid(k), y0 + 22, Math.min(64, bw - 34), 26, lit(), r);
    }
  } else if (type === 'lattice') {
    for (let k = 0; k < n; k++) {
      koshi(g, mid(k) - bw * 0.34, y0 + 16, mid(k) + bw * 0.34, y0 + 58, r, { c: BENGARA, lit: k !== 1 });
      // A box of flowers on the sill.
      outlined(g, vf(g, y0 + 64, y0 + 70, TIM[0], TIM[2]), () => g.rect(mid(k) - bw * 0.3, y0 + 64, bw * 0.6, 6), 1);
      for (let q = 0; q < bw * 0.18; q++) blob(g, ['#2e5a30', '#447a3a', '#e8503c', '#f2c444', '#f6eedc'][Math.floor(r() * 5)], mid(k) - bw * 0.28 + r() * bw * 0.56, y0 + 62 - r() * 5, 2.6, 2);
    }
  } else if (type === 'shoji' || type === 'screens' || type === 'futon') {
    for (let k = 0; k < n; k++) {
      const on = (type === 'screens' && !look.dark) || lit();
      shoji(g, mid(k) - bw * 0.36, y0 + 12, bw * 0.72, 50, on, r, { who: type === 'screens' && k % 2 === 0 });
      if (!on || r() < 0.4) sudare(g, mid(k) - bw * 0.36, y0 + 12, bw * 0.72, 14 + r() * 18);
    }
  } else if (type === 'pair') {
    for (let k = 0; k < n; k++) {
      const on = k === 0 || lit();
      shoji(g, mid(k) - Math.min(36, bw * 0.3), y0 + 18, Math.min(72, bw * 0.6), 40, on, r);
    }
  } else if (type === 'glass') {
    for (let k = 0; k < n; k++) glassWin(g, mid(k) - bw * 0.3, y0 + 16, bw * 0.6, 44, k !== n - 1 || r() < 0.5, r);
  } else if (type === 'workshop') {
    // The lantern maker's floor: glass along it, paper lanterns hung drying behind it, lit.
    for (let k = 0; k < n; k++) {
      glassWin(g, mid(k) - bw * 0.36, y0 + 14, bw * 0.72, 44, true, r, { bare: true });
      for (let x = mid(k) - bw * 0.26; x < mid(k) + bw * 0.28; x += 18) stamp(g, townLanternSprite(r() < 0.5), x, y0 + 18 + r() * 4);
    }
  } else if (type === 'round') {
    // The tea room's round window, its lattice, blinds either side.
    const cx = w / 2;
    outlined(g, W.wall, () => g.arc(cx, y0 + 40, 31, 0, Math.PI * 2), 1.2);
    outlined(g, vf(g, y0 + 12, y0 + 68, LIT[0], LIT[2]), () => g.arc(cx, y0 + 40, 26, 0, Math.PI * 2), 1.6);
    g.save();
    g.beginPath();
    g.arc(cx, y0 + 40, 25, 0, Math.PI * 2);
    g.clip();
    g.strokeStyle = 'rgba(50,28,10,.75)';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let x = cx - 24; x < cx + 26; x += 8) {
      g.moveTo(x, y0 + 12);
      g.lineTo(x, y0 + 68);
    }
    for (const y of [y0 + 30, y0 + 50]) {
      g.moveTo(cx - 26, y);
      g.lineTo(cx + 26, y);
    }
    g.stroke();
    // A branch in a vase inside.
    ln(g, 'rgba(50,28,10,.6)', 1.4, cx + 6, y0 + 62, cx + 2, y0 + 44, cx + 12, y0 + 30);
    g.restore();
    W.lights.push([cx, y0 + 40, 52, 52]);
    for (const x of [bw * 0.5, w - bw * 0.5]) {
      shoji(g, x - 36, y0 + 18, 72, 40, r() < 0.7, r);
      sudare(g, x - 36, y0 + 18, 72, 20);
    }
  }
  if (type === 'futon') {
    for (let x = 18 + r() * 20; x < w - 50; x += 70 + r() * 50) {
      const fw = 34 + r() * 12;
      const c = [['#e8e0cc', '#b8ac90'], ['#4e6284', '#334462'], ['#a8644a', '#7a4430']][Math.floor(r() * 3)];
      outlined(g, vf(g, y1 - 32, y1 - 2, c[0], c[1]), () => g.roundRect(x, y1 - 33, fw, 26, 3), 1.1);
      g.fillStyle = 'rgba(0,0,0,.16)';
      for (let qx = x + 8; qx < x + fw - 4; qx += 9) g.fillRect(qx, y1 - 28, 0.9, 18);
    }
  }
  if (foot === 'bal') {
    balcony(g, w, y1, r);
    for (let k = 0; k < 2; k++) if (r() < 0.7) pot(g, 20 + r() * (w - 40), y1 - 2, r);
    if (h.up === 'laundry') {
      ln(g, TIM[1], 1.6, 8, y0 + 8, w - 8, y0 + 8);
      for (let x = 20; x < w - 20; x += 26 + r() * 22) outlined(g, ['#e6dfcc', '#c8c0ac', '#3d5d86', '#a8643e'][Math.floor(r() * 4)], () => g.rect(x, y0 + 8, 12 + r() * 6, 16 + r() * 8), 0.9);
    }
  }
}

// Namako walling: square black tiles set on the diagonal, their joints raised in white plaster.
function namako(g, x0, y0, x1, y1) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = vf(g, y0, y1, '#2c2f37', '#1a1c22');
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const d = 11;
  g.strokeStyle = 'rgba(214,208,192,.62)';
  g.lineWidth = 2.2;
  g.beginPath();
  for (let x = x0 - (y1 - y0); x < x1 + (y1 - y0); x += d) {
    g.moveTo(x, y0);
    g.lineTo(x + (y1 - y0), y1);
    g.moveTo(x + (y1 - y0), y0);
    g.lineTo(x, y1);
  }
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.strokeRect(x0, y0, x1 - x0, y1 - y0);
}

// A storehouse window: its stepped jambs, iron bars against the light, the thick fireproof doors swung open either side.
function kuraWindow(g, cx, y, w, h, r) {
  for (let k = 3; k >= 0; k--) {
    outlined(g, k ? `rgb(${30 + k * 10},${32 + k * 10},${38 + k * 10})` : vf(g, y, y + h, LIT[1], LIT[2]), () => g.rect(cx - w / 2 - k * 4, y - k * 4, w + k * 8, h + k * 8), 1);
  }
  for (let x = cx - w / 2 + 8; x < cx + w / 2 - 4; x += 10) {
    g.fillStyle = '#1a1816';
    g.fillRect(x, y, 2.6, h);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(cx - w / 2, y, w, 4);
  W.lights.push([cx, y + h / 2, w, h]);
  for (const s of [-1, 1]) {
    const x = cx + s * (w / 2 + 16);
    outlined(g, hf(g, x - 14, x + 14, '#3a3e48', '#1a1c22'), () => {
      g.moveTo(x - s * 2, y - 14);
      g.lineTo(x + s * 22, y - 8);
      g.lineTo(x + s * 22, y + h + 8);
      g.lineTo(x - s * 2, y + h + 14);
      g.closePath();
    }, 1.3);
    for (const k of [6, 12]) ln(g, 'rgba(200,210,230,.16)', 1, x + s * k, y - 10 + k * 0.2, x + s * k, y + h + 10 - k * 0.2);
  }
}

// ---------- The street storeys ----------

function ground(g, h, look, r, K) {
  const { w, shop } = h;
  const top = SHOP;
  footing(g, w, r);
  if (look.kura) {
    // The storehouse shop: thick black pillars, a heavy beam, the front open on the fish counter, its shutter boards stacked aside.
    inside(g, 18, w - 18, top, r);
    shopGoods(g, shop, 18, w - 36, r);
    W.lights.push([w / 2, 370, w - 40, 80]);
    for (const x of [6, w - 52]) {
      outlined(g, vf(g, 340, 404, '#3a2a1c', '#1a120a'), () => g.rect(x + 12, 340, 34, 64), 1);
      g.fillStyle = 'rgba(0,0,0,.4)';
      for (let k = 1; k < 5; k++) g.fillRect(x + 12 + k * 6.8, 341, 0.9, 62);
    }
    for (const x of [0, w - 18]) {
      outlined(g, hf(g, x, x + 18, '#262830', '#3e414a', '#14161a'), () => g.rect(x, top, 18, 412 - top), 1.4);
      namako(g, x + 2, 352, x + 16, 410);
    }
    outlined(g, vf(g, top, top + 26, '#3a3d46', '#14161a'), () => g.rect(-4, top, w + 8, 26), 1.6);
    g.fillStyle = 'rgba(160,170,190,.12)';
    g.fillRect(-4, top + 1, w + 8, 1);
    kanban(g, w / 2, top + 32, 84, 24, shop, K);
    return;
  }
  if (look.ground === 'forge') return forgeFront(g, h, r, K);
  // Posts and the beam; what stands in each bay.
  const bays = {
    noodle: [['koshi', 0.3], ['open', 0.42], ['door', 0.28]],
    lantern: [['koshi', 0.26], ['open', 0.4], ['lanterns', 0.34]],
    sweets: [['open', 0.38], ['koshi', 0.62]],
    tea: [['koshi', 0.3], ['open', 0.36], ['koshi', 0.34]],
    home: [['koshi', 0.38], ['door', 0.26], ['koshi', 0.36]],
    blade: [['koshi', 0.3], ['open', 0.44], ['door', 0.26]],
    nets: [['open', 0.44], ['door', 0.2], ['koshi', 0.36]],
    pottery: [['koshi', 0.44], ['open', 0.56]],
  }[look.ground];
  let x = 0;
  const pw = 10;
  for (const [kind, f] of bays) {
    const x0 = x + pw;
    const x1 = x + w * f;
    if (kind === 'open') {
      inside(g, x0, x1, top + 8, r);
      if (shop !== 'lantern') shopGoods(g, shop, x0, x1 - x0, r);
      W.door = [x0, x1 - x0];
      if (look.dark) {
        g.fillStyle = 'rgba(8,10,22,.72)';
        g.fillRect(x0, top + 8, x1 - x0, 412 - top - 8);
      }
      W.lights.push([(x0 + x1) / 2, 372, x1 - x0, 70]);
      if (shop === 'sweets') sudare(g, x0 + 4, top + 10, x1 - x0 - 8, 26);
    } else if (kind === 'lanterns') {
      inside(g, x0, x1, top + 8, r);
      for (let lx = x0 + 14; lx < x1 - 10; lx += 22) stamp(g, townLanternSprite(r() < 0.5), lx, top + 16 + (lx % 3) * 4);
      for (let lx = x0 + 22; lx < x1 - 16; lx += 26) stamp(g, townLanternSprite(r() < 0.5), lx, top + 52);
      W.lights.push([(x0 + x1) / 2, 372, x1 - x0, 70]);
    } else if (kind === 'door') {
      // A lattice door, a light behind its paper, the threshold stone.
      koshi(g, x0 + 2, top + 16, x1 - 2, 404, r, { thick: true, out: false, c: look.bengara ? BENGARA : TIM });
      outlined(g, vf(g, 404, 412, '#8a8a8e', '#4a4a50'), () => g.rect(x0 + 6, 404, x1 - x0 - 12, 8), 1);
      timber(g, (x0 + x1) / 2 - 2, top + 14, 4, 390 - top);
    } else {
      // A projecting lattice window over the dog fence, a low board wall under it.
      const c = look.bengara ? BENGARA : TIM;
      g.fillStyle = W.wall;
      g.fillRect(x0, top + 6, x1 - x0, 412 - top - 6);
      koshi(g, x0 + 4, top + 20, x1 - 4, 372, r, { c, thick: shop === 'tea' });
      outlined(g, vf(g, 377, 390, c[0], c[2]), () => g.rect(x0, 377, x1 - x0, 13), 1);
      inuyarai(g, x0 + 2, x1 - 2, 412, 22);
    }
    x = x1;
  }
  for (const px of [0, ...bays.slice(0, -1).reduce((a, [, f]) => [...a, (a.at(-1) ?? 0) + w * f], []).map((v) => v - pw / 2), w - pw]) {
    timber(g, Math.max(0, Math.min(w - pw, px)), top, pw, 412 - top);
  }
  timber(g, -4, top, w + 8, 10);
  // The dark under the walkway's deck.
  g.fillStyle = vf(g, top + 10, top + 40, 'rgba(6,6,12,.6)', 'rgba(6,6,12,0)');
  g.fillRect(0, top + 10, w, 30);
  // The shop's board, in its open bay, or over the door.
  if (K.SHOPS[shop]) {
    const [dx, dw] = W.door ?? [w * 0.35, w * 0.3];
    kanban(g, dx + dw / 2, top + 22, Math.min(90, dw - 12), 22, shop, K);
  }
}

// The swordsmith's street front: the forge open on the left (the hearth's glow inside, the hood, the anvil and the racked tools dark
// against it), his lattice door on the right under a short curtain with the hammer's crest, the board over it.
// Dec 11: the fortune stall stands at the house's left end (town.js), so the forge's mouth is in its middle, clear of it.
export const FORGE_MOUTH = [0.25, 0.62];
function forgeFront(g, h, r, K) {
  const { w } = h;
  const top = SHOP;
  const [a, b] = FORGE_MOUTH.map((f) => w * f);
  // Inside: the dark, the hearth's glow low in it.
  g.fillStyle = vf(g, top, 420, '#1a0e08', '#2a160c');
  g.fillRect(a, top, b - a, 420 - top);
  const hx = a + (b - a) * 0.42;
  const p = g.createRadialGradient(hx, 382, 4, hx, 372, (b - a) * 0.55);
  p.addColorStop(0, 'rgba(255,190,100,.95)');
  p.addColorStop(0.35, 'rgba(230,110,40,.6)');
  p.addColorStop(1, 'rgba(120,40,10,0)');
  g.fillStyle = p;
  g.fillRect(a, top, b - a, 420 - top);
  // The hood and its flue, the hearth's lip, the anvil, a rack of tongs: dark shapes on the glow.
  g.fillStyle = '#120a06';
  g.beginPath();
  g.moveTo(hx - 38, 360);
  g.lineTo(hx + 38, 360);
  g.lineTo(hx + 14, 332);
  g.lineTo(hx + 14, top);
  g.lineTo(hx - 14, top);
  g.lineTo(hx - 14, 332);
  g.closePath();
  g.fill();
  g.beginPath();
  g.roundRect(hx - 44, 392, 88, 28, 5);
  g.fill();
  g.fillStyle = '#ffcf7a';
  g.fillRect(hx - 32, 391, 64, 2);
  g.fillStyle = '#120a06';
  g.fillRect(b - 70, 398, 28, 22);
  g.fillRect(b - 74, 392, 36, 8);
  for (let k = 0; k < 6; k++) {
    const x = a + 14 + k * 9;
    g.fillRect(x, 330, 2, 30 + (k % 2) * 8);
  }
  W.lights.push([hx, 380, b - a, 70]);
  // Its timbers: posts, a heavy lintel scorched along its foot.
  // The left bay: plaster, a lattice window over the dog fence.
  g.fillStyle = W.wall;
  g.fillRect(0, top + 6, a, 412 - top - 6);
  koshi(g, 14, top + 34, a - 10, 372, r, { thick: true });
  inuyarai(g, 12, a - 8, 412, 22);
  timber(g, 0, top, 10, 412 - top);
  timber(g, a - 10, top, 12, 412 - top);
  timber(g, b - 2, top, 12, 412 - top);
  timber(g, -4, top, w + 8, 12);
  g.fillStyle = 'rgba(20,10,6,.5)';
  g.fillRect(a, top + 12, b - a, 6);
  // The door's bay: a thick lattice door, its threshold stone, a lattice window either side.
  const d0 = w * 0.66;
  const d1 = w * 0.9;
  g.fillStyle = W.wall;
  g.fillRect(b + 10, top + 12, w - b - 14, 412 - top - 12);
  koshi(g, d0, top + 26, d1, 404, r, { thick: true, out: false });
  timber(g, (d0 + d1) / 2 - 2, top + 24, 4, 380 - top);
  outlined(g, vf(g, 404, 412, '#8a8a8e', '#4a4a50'), () => g.rect(d0 + 4, 404, d1 - d0 - 8, 8), 1);
  koshi(g, d1 + 8, top + 40, w - 8, 372, r, { thick: true });
  timber(g, d0 - 8, top + 12, 8, 400 - top);
  timber(g, d1, top + 12, 8, 400 - top);
  timber(g, w - 8, top, 8, 412 - top);
  footing(g, w, r);
  // A short curtain over the door: indigo, the hammer's crest in a ring.
  const n0 = d0 + 2;
  const nw = d1 - d0 - 4;
  ln(g, TIM[2], 2.4, n0 - 4, top + 16, n0 + nw + 4, top + 16);
  for (let k = 0; k < 2; k++) outlined(g, vf(g, top + 16, top + 50, '#34507a', '#1e3050'), () => g.rect(n0 + (k * nw) / 2 + 1, top + 17, nw / 2 - 2, 32), 1.1);
  outlined(g, '#e6dfcc', () => g.arc(n0 + nw / 2, top + 32, 8, 0, Math.PI * 2), 0.9);
  ln(g, '#1e3050', 2, n0 + nw / 2 - 4, top + 36, n0 + nw / 2 + 3, top + 28);
  g.fillStyle = '#1e3050';
  g.fillRect(n0 + nw / 2 + 1, top + 25, 5, 4);
  // The dark under the walkway's deck.
  g.fillStyle = vf(g, top + 10, top + 40, 'rgba(6,6,12,.6)', 'rgba(6,6,12,0)');
  g.fillRect(0, top + 10, w, 30);
  kanban(g, (d0 + d1) / 2, top + 52, 70, 20, 'blade', K);
  W.door = [d0, d1 - d0];
}

// ---------- The house ----------

function paintHouse(g, h, K) {
  const look = lookOf(h);
  const r = seeded(9100 + h.x);
  const base = SHOP - STOREY * h.floors;
  W = {
    wall: look.kura
      ? vf(g, base - 40, 420, '#1c1e24', '#2a2c34', '#3a3c44')
      : look.soot
        ? vf(g, -140, 330, '#26252a', '#3e3b38', '#6a6258', '#8e8470')
        : look.bengara
        ? vf(g, -140, 330, '#3a2e2a', '#5e4c40', '#8e7460', '#b89a7c')
        : vf(g, -140, 330, '#34353d', '#5a5852', '#8a8274', '#b8aa8e'),
    lights: [],
    door: null,
  };
  // The street storey, then the storeys from the first up (walls before the pent roofs that overhang them), then the roof.
  ground(g, h, look, r, K);
  for (let i = 0; i < h.floors; i++) storey(g, h, look, i, look.storeys[i] ?? 'pair', r, K);
  for (let i = 1; i < h.floors; i++) {
    if ((look.storeys[i] ?? '').includes('|bal') || look.kura) continue;
    eave(g, 0, h.w, SHOP - STOREY * i, { ov: 10, tile: 11 });
  }
  if (look.kura) {
    for (let i = 1; i < h.floors; i++) eave(g, 0, h.w, SHOP - STOREY * i, { ov: 14, tile: 13, shade: 26 });
  }
  const w = h.w;
  if (look.ground === 'tea') karahafu(g, W.door[0] + W.door[1] / 2, W.door[1] + 20, SHOP + 2, 34);
  if (look.roof === 'gable') {
    eave(g, 0, w, base + 2, { ov: 12, tile: 10, shade: 26 });
    gable(g, 0, w, base, look.peak, r);
  } else if (look.roof === 'hira') {
    hiraRoof(g, 0, w, base, 40, r);
    if (look.chimney) chimney(g, w * CHIMNEY_AT, base, r);
    if (look.udatsu) {
      // Firewalls at both ends of the first pent roof, each with a little roof of its own.
      const ub = SHOP - STOREY + 34;
      for (const x of [-10, w - 12]) {
        // The wall stands out from the gable end, its face toward the street lit, its far side in shade; a tiled cap with its own ridge.
        outlined(g, W.wall, () => g.rect(x, ub - 52, 22, 64), 1.3);
        g.fillStyle = 'rgba(6,8,16,.35)';
        g.fillRect(x + 15, ub - 52, 7, 64);
        g.fillStyle = vf(g, ub - 52, ub - 40, 'rgba(6,8,16,.5)', 'rgba(6,8,16,0)');
        g.fillRect(x, ub - 52, 22, 12);
        outlined(g, vf(g, ub - 66, ub - 50, TILE[0], TILE[1], TILE[2]), () => {
          g.moveTo(x - 10, ub - 49);
          g.quadraticCurveTo(x - 1, ub - 52, x + 2, ub - 63);
          g.lineTo(x + 20, ub - 63);
          g.quadraticCurveTo(x + 23, ub - 52, x + 32, ub - 49);
          g.closePath();
        }, 1.3);
        for (let tx = x - 6; tx < x + 30; tx += 5) blob(g, '#11141a', tx, ub - 49.6, 2, 1.8);
        outlined(g, vf(g, ub - 69, ub - 62, '#4a5262', TILE[2]), () => g.roundRect(x + 1, ub - 69, 20, 6, 2.4), 1);
        ln(g, 'rgba(180,196,226,.4)', 1, x + 3, ub - 68.2, x + 19, ub - 68.2);
      }
    }
  } else if (look.roof === 'irimoya' || look.roof === 'teaRoof') {
    const tea = look.roof === 'teaRoof';
    const H = tea ? 34 : 44;
    // The lookout first, on the ridge, so the roof's front and the dormer gable stand before its feet.
    if (look.tower) lookout(g, w / 2, base - H - 6, r);
    hiraRoof(g, 0, w, base, H, r, { ov: tea ? 26 : 20 });
    const gw = tea ? w * 0.4 : w * 0.42;
    gable(g, w / 2 - gw / 2, w / 2 + gw / 2, base - (tea ? 22 : 24), tea ? 58 : 50, r, { ov: 14, vent: true });
  } else if (look.roof === 'kura') {
    // The storehouse's eave in thick plaster bands, the heavy slope, the box ridge, the demon tiles.
    for (let k = 0; k < 3; k++) {
      outlined(g, vf(g, base - 6 - k * 6, base - k * 6, '#3a3d46', '#121418'), () => g.rect(-6 - k * 5, base - 6 - k * 6, w + 12 + k * 10, 6), 1);
      g.fillStyle = 'rgba(170,180,200,.16)';
      g.fillRect(-6 - k * 5, base - k * 6 - 1.2, w + 12 + k * 10, 1);
    }
    hiraRoof(g, 0, w, base - 18, 58, r, { ov: 24, rh: 26, ends: false });
    // The box ridge's plaster face: black, two white lines along it.
    const ry = base - 18 - 58 + 1;
    for (const y of [ry - 9, ry - 18]) ln(g, 'rgba(220,214,196,.5)', 1.2, 20, y, w - 20, y);
    // Each demon tile stands on the ridge's end, its foot over the box.
    // Kept inside the roof's ends, so the wave behind each never runs into the neighbours' gables.
    for (const [x, s] of [[18, -1], [w - 18, 1]]) {
      g.save();
      g.translate(x, ry - 4);
      g.scale(1.4, 1.4);
      oni(g, 0, 0, s);
      g.restore();
    }
  }
}

// The sprite: one per house, its street at 420.
const boxOf = (h) => {
  const look = lookOf(h);
  const base = SHOP - STOREY * h.floors;
  const up = look.tower ? 250 : look.kura ? 200 : look.chimney ? CHIMNEY_UP + 30 : look.roof === 'gable' ? look.peak + 30 : 140;
  return [-90, base - up, h.w + 180, 436 - (base - up)];
};
// town.js hands over its shop pictures (shopIcon, SHOPS) once it has loaded.
let KIT = null;
export const setMarketKit = (k) => (KIT = k);
export const marketHouse = (h) => sprite(`tmkt|${h.shop}|${h.x}`, boxOf(h), (g) => paintHouse(g, h, KIT));

// The lit windows of a house, [x, y, w, h] in its own x and the street-at-420 y, and its open bay (for the noren).
const plans = new Map();
function planOf(h) {
  let p = plans.get(h.x);
  if (!p) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    reliefStart();
    paintHouse(c.getContext('2d'), h, KIT);
    p = { lights: W.lights, door: W.door, relief: reliefEnd() };
    plans.set(h.x, p);
  }
  return p;
}
export const marketLights = (h) => planOf(h).lights;
export const marketRelief = (h) => planOf(h).relief;
export const marketDoor = (h) => planOf(h).door;

// A side running back from the street (town.js `sideSprite`): plaster and timber, or the storehouse's black, storeys with their eaves.
export function paintMarketSide(g, h, side, D, top) {
  const look = lookOf(h);
  const r = seeded(9300 + h.x);
  const wall = look.kura ? vf(g, top, 420, '#16171c', '#2a2c33') : vf(g, -120, 330, '#3e3e46', '#6e675c', '#968a74');
  g.fillStyle = wall;
  g.fillRect(0, top, D, 422 - top);
  W = { wall, lights: [], door: null };
  if (!look.kura) {
    for (let s = 0; s <= h.floors; s++) {
      const y0 = SHOP - STOREY * s;
      timber(g, 0, y0 - 6, D, 6);
      timber(g, 0, y0 - STOREY * 0.5, D, 4);
    }
    for (const x of [0, D * 0.52, D - 6]) timber(g, x, top + 8, 6, 412 - top - 8);
  }
  footing(g, D, r);
  for (let s = 1; s <= h.floors; s++) eave(g, 0, D, SHOP - STOREY * s + (s === h.floors ? 2 : 0), { ov: 0, tile: 10, lift: 0, shade: 22 });
  const fade = g.createLinearGradient(0, 0, D, 0);
  fade.addColorStop(0, `rgba(8,10,22,${side === 'R' ? 0.08 : 0.3})`);
  fade.addColorStop(1, `rgba(8,10,22,${side === 'R' ? 0.45 : 0.62})`);
  g.fillStyle = fade;
  g.fillRect(0, top, D, 422 - top);
}

// ---------- Life on the fronts (per frame, over the house's sprite, in the house's plane) ----------
// Someone walks past behind a lit paper window now and then, their shadow growing as they near the paper; one lamp in a house goes out
// for a while and comes back. A few fills a frame; the windows come from the painter (`marketLights`).
const hsh = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export function drawMarketLife(g, h, now) {
  if (lookOf(h)?.ground === 'forge') forgeLife(g, h, now);
  const papers = marketLights(h).filter((l) => l[4] === 'paper');
  if (!papers.length) return;
  for (let k = 0; k < Math.min(2, papers.length); k++) {
    const [cx, cy, w, ph] = papers[Math.floor(hsh(h.x + k * 7) * papers.length)];
    const period = 9000 + hsh(h.x * 3 + k) * 8000;
    const u = ((now + hsh(h.x + k) * period) % period) / period;
    // Walking across in the first 40% of the cycle, then gone.
    if (u > 0.4) continue;
    const p = u / 0.4;
    const dir = hsh(h.x + k * 13) < 0.5 ? 1 : -1;
    const x = h.x + cx + dir * (p - 0.5) * (w + 30);
    const near = 0.8 + Math.sin(p * Math.PI) * 0.3;
    g.save();
    g.beginPath();
    g.rect(h.x + cx - w / 2, cy - ph / 2 + h.dy, w, ph);
    g.clip();
    g.globalAlpha = 0.42 * Math.min(1, Math.sin(p * Math.PI) * 3);
    g.fillStyle = '#4a2a10';
    const by = cy + ph / 2 + h.dy;
    const bob = Math.abs(Math.sin(p * 18)) * 1.4;
    g.beginPath();
    g.ellipse(x, by - 8 * near - bob, 10 * near, 15 * near, 0, 0, Math.PI * 2);
    g.ellipse(x + dir * 1.5, by - 30 * near - bob, 6 * near, 6.6 * near, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // A lamp out: a dim over one paper window, fading out, staying, fading back.
  const period = 23000 + hsh(h.x * 5) * 14000;
  const u = ((now + hsh(h.x * 9) * period) % period) / period;
  if (u < 0.3) {
    const [cx, cy, w, ph] = papers[Math.floor(hsh(h.x * 11) * papers.length)];
    const a = Math.min(1, u / 0.03, (0.3 - u) / 0.04);
    g.fillStyle = `rgba(28,22,18,${(0.72 * a).toFixed(3)})`;
    g.fillRect(h.x + cx - w / 2, cy - ph / 2 + h.dy, w, ph);
  }
}

// The swordsmith's on the street (Dec 11, Adrian's pick): the forge's glow swells with each push of the bellows inside, and the flue
// breathes out embers on it. The same rhythm as the room's apprentice (smithy.js).
function forgeLife(g, h, now) {
  const pumping = Math.sin(now / 520) > 0.2;
  const u = (now / 900) % 1;
  const push = pumping ? Math.max(0, Math.sin(u * Math.PI * 2)) : 0;
  const [a, b] = FORGE_MOUTH.map((f) => h.x + h.w * f);
  const hx = a + (b - a) * 0.42;
  const y = 380 + h.dy;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.beginPath();
  g.rect(a, SHOP + h.dy, b - a, 420 - SHOP);
  g.clip();
  const k = 0.12 + push * 0.32 + 0.04 * Math.sin(now / 90);
  const p = g.createRadialGradient(hx, y, 2, hx, y, (b - a) * 0.5);
  p.addColorStop(0, `rgba(255,170,80,${k.toFixed(3)})`);
  p.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = p;
  g.fillRect(a, SHOP + h.dy, b - a, 420 - SHOP);
  g.restore();
  // Embers off the flue's mouth: each a short life, more while he pumps.
  const base = SHOP - STOREY * h.floors + h.dy;
  const cx = h.x + h.w * CHIMNEY_AT;
  const top = base - CHIMNEY_UP + 10;
  for (let i = 0; i < 14; i++) {
    const life = 1600 + hsh(i) * 1400;
    const t = ((now + hsh(i + 3) * life) % life) / life;
    if (!pumping && hsh(i + 7) < 0.6) continue;
    const x = cx + (hsh(i + 1) - 0.5) * 16 + Math.sin(t * 6 + i) * 6 + t * 18;
    const yy = top - t * 70;
    g.fillStyle = `rgba(255,${150 + Math.round(hsh(i + 2) * 80)},70,${((1 - t) * 0.9).toFixed(2)})`;
    g.fillRect(x, yy, 1.8, 1.8);
  }
  // A breath of smoke on each push, thin.
  for (let i = 0; i < 4; i++) {
    const t = (now / 3200 + i / 4) % 1;
    g.fillStyle = `rgba(60,56,58,${(0.14 * Math.sin(t * Math.PI) * (pumping ? 1 : 0.5)).toFixed(3)})`;
    g.beginPath();
    g.arc(cx + t * 26 + Math.sin(i * 2 + t * 3) * 4, top - 8 - t * 60, 6 + t * 14, 0, Math.PI * 2);
    g.fill();
  }
}
