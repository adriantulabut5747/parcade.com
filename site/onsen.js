// Area 20, Lantern Row: the four houses past the kimono house (Dec 12). Adrian rated them 4.5 ("so unreal") and picked my "Onsen street"
// (A of three): Inn Row becomes a hot-spring street of the kind Ginzan and Shibu keep, wooden inns storeys high with galleries, white
// plaster and carved plaster reliefs, gas lamps along the street. Which house is which, every shape and colour are mine, unseen by him.
// - The tall inn (6722, six storeys, the chest climb): dark oiled timber, a gallery at every storey (the climb's decks are town.js's,
//   these are the rooms behind them), a long vertical board on its corner post, a cusped gable on its roof with a koi leaping a fall in
//   coloured plaster, and a drying deck on its ridge where the chest sits.
// - The sweets house (7230): white plaster, clay-barred windows, a painted gallery, a front gable with the moon rabbit pounding rice
//   cakes in coloured plaster, the shop's case of sweets open to the street, a carved rabbit board swinging at its corner.
// - The glass inn (7496, four storeys): plaster in a timber frame, two glass galleries, little pine reliefs, a small gable on its roof
//   and the bath's steam vent with its wisp.
// - The shut house (7910): an old inn closed, silver weathered boards, rain doors drawn in their tracks, ivy, slipped tiles; its shop's
//   rain doors slide shut as you come (town.js's shut timing).
// Each house is one baked sprite, its street at y 420 (town.js stamps it at x, dy on the street's back edge), like townhouse.js's market.
import { markBalcony, markEave, reliefEnd, reliefStart } from './townrelief.js';
import { INK, outlined, sprite, stamp } from './heroes.js';

const SHOP = 310;
const ST = 90;
// The four, by what town.js's row says they are.
const lookOf = (h) => {
  if (h.x < 6700 || h.x > 8200 || h.kind === 'kura' || h.kind === 'armory') return null;
  if (h.shop === 'inn') return h.floors >= 6 ? 'tall' : 'glass';
  if (h.shop === 'sweets') return 'sweets';
  if (h.shut) return 'shut';
  return null;
};
export const isOnsen = (h) => !!lookOf(h);

const TIM = ['#5e3c27', '#3a2416', '#1c100a'];
const GREY = ['#77746c', '#4e4c46', '#2a2926'];
const TILE = ['#3c4452', '#232933', '#0f1218'];
const LIT = ['#fff0c0', '#f6c470', '#c07a34'];
const AI = ['#2e4676', '#18243f'];
const SHIBU = ['#a0602e', '#5c3418'];
const CHA = ['#6e4c30', '#3a2618'];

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
const blob = (g, fill, x, y, rx, ry, a = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, Math.PI * 2);
  g.fill();
};
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

// The painter's state for one house: its plaster, its timber, the lights it records, its door.
let W = null;

// ---------- Pieces ----------

// A timber, shaded across its width, the edge toward the moon (right) caught, a check in the grain now and then.
function timber(g, x, y, w, h, c = W.tim) {
  const v = h > w;
  outlined(g, v ? hf(g, x, x + w, c[1], c[0], c[2]) : vf(g, y, y + h, c[0], c[1], c[2]), () => g.rect(x, y, w, h), 1.1);
  g.fillStyle = 'rgba(0,0,0,.26)';
  if (v) for (let k = 1; k < 3; k++) g.fillRect(x + (w * k) / 3, y + 2, 0.7, h - 4);
  else g.fillRect(x + 2, y + h * 0.62, w - 4, 0.7);
  g.fillStyle = 'rgba(210,220,240,.12)';
  if (v) g.fillRect(x + w - 1.4, y, 1, h);
  else g.fillRect(x, y + 0.6, w, 0.9);
}

// Plaster set back in its frame: the house's own paint, soft wear, damp along the foot, the frame's shadow on its top and left.
function plaster(g, x0, y0, x1, y1, r, fill = W.wall) {
  if (x1 - x0 < 1 || y1 - y0 < 1) return;
  g.fillStyle = fill;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  for (let k = 0; k < ((x1 - x0) * (y1 - y0)) / 1300; k++) {
    blob(g, r() < 0.55 ? 'rgba(40,34,24,.06)' : 'rgba(255,248,226,.05)', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 8 + r() * 24, 4 + r() * 10);
  }
  g.fillStyle = vf(g, y1 - 12, y1, 'rgba(40,30,18,0)', 'rgba(40,30,18,.2)');
  g.fillRect(x0, y1 - 12, x1 - x0, 12);
  if (r() < 0.35) {
    const sx = x0 + 6 + r() * (x1 - x0 - 12);
    g.fillStyle = vf(g, y0, y0 + 40 + r() * 30, 'rgba(50,40,26,.15)', 'rgba(50,40,26,0)');
    g.fillRect(sx, y0, 2 + r() * 4, 70);
  }
  g.fillStyle = 'rgba(8,8,14,.34)';
  g.fillRect(x0, y0, x1 - x0, 2.4);
  g.fillRect(x0, y0, 1.8, y1 - y0);
  g.restore();
}

// Upright boards with battens: the dark wall of a storey (or the shut house's silver cedar).
function boards(g, x0, y0, x1, y1, r, c = W.tim, batten = true) {
  g.fillStyle = vf(g, y0, y1, c[1], c[2]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let x = x0; x < x1; ) {
    const bw = 9 + r() * 7;
    g.fillStyle = `rgba(${c === GREY ? '200,200,196' : '255,220,170'},${(0.03 + r() * 0.07).toFixed(3)})`;
    g.fillRect(x + 0.6, y0, Math.min(bw, x1 - x) - 1.2, y1 - y0);
    g.fillStyle = 'rgba(0,0,0,.42)';
    g.fillRect(x, y0, 0.9, y1 - y0);
    x += bw;
  }
  if (batten) {
    for (let x = x0 + 14 + r() * 8; x < x1 - 6; x += 30 + r() * 10) {
      g.fillStyle = c[0];
      g.fillRect(x, y0, 3, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x + 2.2, y0, 0.9, y1 - y0);
    }
  }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0, y0, x1 - x0, 2);
}

// A pent roof (or any eave) at y along x0-x1: tiles seen from below sweeping up at the ends, round tile ends, the soffit and its
// rafter ends, the shadow it throws on the wall under it.
function eave(g, x0, x1, y, { ov = 12, tile = 12, lift = 4, shade = 30, soffit = 6 } = {}) {
  const a = x0 - ov;
  const b = x1 + ov;
  const edge = (x) => y + 1 - lift * Math.abs((2 * (x - a)) / (b - a) - 1) ** 5;
  if (ov) markEave(a - 3, b + 3, y - tile - 1, y + soffit + 1);
  if (shade) {
    const sh = g.createLinearGradient(0, y, 0, y + shade);
    sh.addColorStop(0, 'rgba(6,8,16,.62)');
    sh.addColorStop(0.35, 'rgba(6,8,16,.28)');
    sh.addColorStop(1, 'rgba(6,8,16,0)');
    g.fillStyle = sh;
    g.fillRect(x0, y, x1 - x0, shade);
  }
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

// The dark under a deck or gallery floor: joist ends in a row, the beam they rest on.
function soffit(g, x0, x1, y, h = 12) {
  g.fillStyle = '#120c08';
  g.fillRect(x0, y, x1 - x0, h);
  for (let x = x0 + 4; x < x1 - 2; x += 11) {
    g.fillStyle = '#4a3424';
    g.fillRect(x, y + 1, 4, h - 4);
    g.fillStyle = 'rgba(255,214,160,.2)';
    g.fillRect(x, y + h - 3.6, 4, 0.9);
  }
  g.fillStyle = vf(g, y + h, y + h + 16, 'rgba(6,6,12,.5)', 'rgba(6,6,12,0)');
  g.fillRect(x0, y + h, x1 - x0, 16);
}

// Paper screens: the bars, the kneeboard; lit unevenly from the room (no one's shadow: his rule since the Basin).
function shoji(g, x, y, w, h, lit, r, opt = {}) {
  outlined(g, '#1b130d', () => g.rect(x - 2.5, y - 2.5, w + 5, h + 5), 1.2);
  const kb = opt.knee === false ? 0 : Math.round(h * 0.16);
  const ph = h - kb;
  if (lit) {
    const p = g.createRadialGradient(x + w * (0.3 + r() * 0.4), y + ph * 0.6, 2, x + w / 2, y + ph / 2, Math.max(w, ph) * 0.8);
    p.addColorStop(0, LIT[0]);
    p.addColorStop(0.55, LIT[1]);
    p.addColorStop(1, LIT[2]);
    g.fillStyle = p;
  } else g.fillStyle = vf(g, y, y + ph, opt.cold ? '#2c2c2e' : '#3a342c', opt.cold ? '#18181a' : '#24201a');
  g.fillRect(x, y, w, ph);
  g.strokeStyle = lit ? 'rgba(70,40,14,.7)' : 'rgba(0,0,0,.5)';
  g.lineWidth = 1;
  g.beginPath();
  const cols = Math.max(2, Math.round(w / 14));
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
  // Panes mended with fresh paper, or torn and black.
  if (opt.torn) {
    for (let k = 0; k < 4; k++) {
      const cx = Math.floor(r() * cols);
      const cy = Math.floor(r() * rows);
      g.fillStyle = '#0c0a08';
      g.beginPath();
      const px = x + (cx * w) / cols + 1;
      const py = y + (cy * ph) / rows + 1;
      g.moveTo(px, py);
      g.lineTo(px + w / cols - 2, py + 1);
      g.lineTo(px + w / cols - 4, py + ph / rows - 2);
      g.lineTo(px + 2, py + ph / rows - 3);
      g.fill();
    }
  } else if (lit && r() < 0.35) {
    g.fillStyle = 'rgba(255,250,232,.32)';
    g.fillRect(x + Math.floor(r() * cols) * (w / cols) + 1, y + Math.floor(r() * rows) * (ph / rows) + 1, w / cols - 2, ph / rows - 2);
  }
  if (kb) timber(g, x, y + ph, w, kb);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x, y, w, 2.6);
  g.fillRect(x, y, 2, h);
  if (lit) W.lights.push([x + w / 2, y + ph / 2, w, ph]);
}

// A bamboo blind let part way down.
function sudare(g, x, y, w, h) {
  outlined(g, vf(g, y, y + h, '#aa8e5e', '#6e5636'), () => g.rect(x - 2, y, w + 4, h), 1);
  g.fillStyle = 'rgba(40,26,10,.42)';
  for (let k = y + 2.6; k < y + h; k += 2.6) g.fillRect(x - 1, k, w + 2, 0.8);
  for (const u of [0.25, 0.75]) {
    ln(g, '#3a2a18', 1, x + w * u, y, x + w * u, y + h + 3);
    blob(g, '#b8402c', x + w * u, y + h + 4, 1.5, 2);
  }
}

// Glass sliding doors (the Taisho storeys): a slim frame per leaf, small panes up top, one leaf slid behind its neighbour, the room
// behind warm or dark, curtains gathered to one side, the moon on a dark pane.
function glassDoors(g, x, y, w, h, lit, r, opt = {}) {
  const n = Math.max(2, Math.round(w / 30));
  const lw = w / n;
  outlined(g, '#1a120c', () => g.rect(x - 3, y - 3, w + 6, h + 6), 1.2);
  if (lit) {
    const p = g.createRadialGradient(x + w * (0.3 + r() * 0.4), y + h * 0.7, 3, x + w / 2, y + h / 2, w * 0.8);
    p.addColorStop(0, '#ffe2a2');
    p.addColorStop(0.6, '#e09a50');
    p.addColorStop(1, '#8a5424');
    g.fillStyle = p;
  } else g.fillStyle = vf(g, y, y + h, '#283040', '#14161c');
  g.fillRect(x, y, w, h);
  if (lit) {
    // The room: a lamp on a stand, a low table's edge, a hanging scroll.
    const lx = x + w * (0.2 + r() * 0.6);
    blob(g, 'rgba(255,250,220,.55)', lx, y + h * 0.5, 6, 8);
    ln(g, 'rgba(60,30,10,.45)', 1.6, lx, y + h * 0.58, lx, y + h - 2);
    g.fillStyle = 'rgba(60,30,12,.32)';
    g.fillRect(x + 4, y + h - 9, w - 8, 4);
    if (r() < 0.6) {
      g.fillStyle = 'rgba(70,40,16,.3)';
      g.fillRect(x + w * (0.1 + r() * 0.2), y + 6, 9, h * 0.5);
    }
    W.lights.push([x + w / 2, y + h / 2, w, h]);
  }
  // Curtains gathered at one side.
  if (opt.curtain) {
    const right = r() < 0.5;
    const cw = Math.min(lw * 0.8, 16);
    const cx = right ? x + w - cw : x;
    outlined(g, vf(g, y, y + h, opt.curtain[0], opt.curtain[1]), () => {
      g.moveTo(cx, y);
      g.lineTo(cx + cw, y);
      g.quadraticCurveTo(cx + cw * (right ? 0.2 : 0.9), y + h * 0.6, cx + cw * (right ? 0.3 : 0.7), y + h);
      g.lineTo(cx + (right ? cw : 0), y + h);
      g.closePath();
    }, 0.9);
    g.fillStyle = 'rgba(0,0,0,.2)';
    for (let k = 1; k < 3; k++) g.fillRect(cx + (cw * k) / 3, y + 2, 0.8, h - 4);
  }
  // Leaves: frames, the top panes' bars; the overlapping leaf's shade.
  for (let k = 0; k <= n; k++) {
    const lx = x + k * lw;
    g.fillStyle = '#2a1c12';
    g.fillRect(lx - 1.4, y, 2.8, h);
  }
  g.fillStyle = '#2a1c12';
  g.fillRect(x, y + h * 0.32, w, 2.2);
  g.strokeStyle = 'rgba(30,20,12,.8)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let k = 0; k < n; k++) {
    const lx = x + k * lw;
    g.moveTo(lx + lw / 2, y);
    g.lineTo(lx + lw / 2, y + h * 0.32);
    g.moveTo(lx, y + h * 0.16);
    g.lineTo(lx + lw, y + h * 0.16);
  }
  g.stroke();
  const ov = Math.floor(r() * (n - 1));
  g.fillStyle = 'rgba(10,6,4,.22)';
  g.fillRect(x + ov * lw + lw - 3, y, 6, h);
  if (!lit) ln(g, 'rgba(200,214,244,.22)', 1, x + w * 0.15, y + h * 0.9, x + w * 0.35, y + h * 0.4);
  // The sill.
  timber(g, x - 3, y + h, w + 6, 4);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x, y, w, 2.4);
}

// A wooden lattice front, the room's light through its slats, a sill and a cap when it stands out.
function koshi(g, x0, y0, x1, y1, r, { lit = true, c = W.tim, thick = false, out = true } = {}) {
  g.fillStyle = lit ? vf(g, y0, y1, '#f2b866', '#c88440', '#7a4a20') : vf(g, y0, y1, '#2a2018', '#140e0a');
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (lit) {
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

// The dog fence: split bamboo bowed out from the wall's foot.
function inuyarai(g, x0, x1, y1, h = 22) {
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

// The footing: dressed granite, its top lit, joints at uneven spacing.
function footing(g, w, r, y = 411) {
  outlined(g, vf(g, y, 420, '#807e7c', '#545456', '#34343a'), () => g.rect(-3, y, w + 6, 420 - y), 1.2);
  g.fillStyle = 'rgba(232,226,212,.25)';
  g.fillRect(-3, y + 0.6, w + 6, 1);
  for (let x = 16 + r() * 30; x < w - 10; x += 36 + r() * 54) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, y + 2, 1, 420 - y - 2);
  }
  for (let k = 0; k < w / 50; k++) blob(g, 'rgba(70,96,62,.35)', r() * w, 419, 3 + r() * 5, 1.2);
}

// A gallery painted on the front (where no one stands): the floor's edge on curved brackets, a rail of close balusters, a cap rail lit
// along its top, the room's light between the balusters, the dark under it.
function gallery(g, x0, x1, y, r, { posts = 3, lit = true } = {}) {
  g.fillStyle = vf(g, y + 6, y + 30, 'rgba(6,6,12,.6)', 'rgba(6,6,12,0)');
  g.fillRect(x0, y + 6, x1 - x0, 24);
  // Dec 17: the floor, its brackets and the rail stand out over the street (townrelief.js); the wall keeps only their shade.
  const tim = W.tim;
  markBalcony(`o${x0},${x1},${y},${posts}${tim === GREY ? 'g' : ''}`, x0 - 7, x1 + 7, y + 2, (p) => galleryRail(p, x0, x1, y, posts, lit, tim));
}
function galleryRail(g, x0, x1, y, posts, lit, tim) {
  // Brackets: a curved arm under the floor at each post.
  const px = Array.from({ length: posts }, (_, k) => x0 + 4 + ((x1 - x0 - 8) * k) / (posts - 1));
  for (const x of px) {
    outlined(g, tim[1], () => {
      g.moveTo(x - 3, y + 6);
      g.lineTo(x + 3, y + 6);
      g.lineTo(x + 3, y + 26);
      g.quadraticCurveTo(x + 1, y + 16, x - 3, y + 14);
      g.closePath();
    }, 1);
  }
  outlined(g, vf(g, y, y + 7, tim[0], tim[2]), () => g.rect(x0 - 6, y, x1 - x0 + 12, 7), 1.3);
  g.fillStyle = 'rgba(255,220,170,.2)';
  g.fillRect(x0 - 6, y + 0.6, x1 - x0 + 12, 0.9);
  // Balusters.
  for (let x = x0 - 3; x < x1 + 3; x += 5) {
    g.fillStyle = tim[1];
    g.fillRect(x, y - 22, 2.4, 22);
    g.fillStyle = lit ? 'rgba(255,200,130,.16)' : 'rgba(255,220,170,.08)';
    g.fillRect(x, y - 22, 0.7, 22);
  }
  timber(g, x0 - 5, y - 9, x1 - x0 + 10, 3, tim);
  outlined(g, vf(g, y - 26, y - 21, tim[0], tim[2]), () => g.rect(x0 - 7, y - 26, x1 - x0 + 14, 5), 1.2);
  g.fillStyle = 'rgba(210,222,244,.3)';
  g.fillRect(x0 - 7, y - 25.6, x1 - x0 + 14, 0.9);
  for (const x of px) timber(g, x - 3, y - 28, 6, 30, tim);
}

// A potted plant at the foot of a storey (on its gallery or deck).
function pot(g, x, y, r, pine = false) {
  outlined(g, vf(g, y - 9, y, '#6a5a4a', '#2a221a'), () => {
    g.moveTo(x - 6, y - 9);
    g.lineTo(x + 6, y - 9);
    g.lineTo(x + 4.4, y);
    g.lineTo(x - 4.4, y);
    g.closePath();
  }, 1.1);
  if (pine) {
    ln(g, '#3a2a1c', 2, x, y - 9, x - 2, y - 15, x + 3, y - 20);
    for (const [dx, dy, s] of [[-6, -16, 6], [4, -21, 7], [-1, -25, 5]]) {
      blob(g, '#22382a', x + dx, y + dy, s, 2.6);
      blob(g, 'rgba(120,150,110,.35)', x + dx - 1, y + dy - 1, s * 0.6, 1);
    }
    return;
  }
  const c = r() < 0.5 ? ['#24402c', '#36583a'] : ['#2e4a2a', '#4a6a36'];
  for (let k = 0; k < 6; k++) blob(g, c[k % 2], x - 6 + r() * 12, y - 12 - r() * 10, 4 + r() * 2, 3);
}

// A crest in a ring: 'yu' (steam over a bowl, the inn's), 'plum' (the sweets house's), 'pine' (the glass inn's).
function crest(g, kind, cx, cy, s, ink) {
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = s * 0.14;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, s, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  if (kind === 'yu') {
    g.arc(cx, cy + s * 0.18, s * 0.5, 0.1 * Math.PI, 0.9 * Math.PI);
    g.stroke();
    for (const dx of [-0.32, 0, 0.32]) {
      g.beginPath();
      g.moveTo(cx + dx * s, cy + s * 0.1);
      g.bezierCurveTo(cx + (dx - 0.18) * s, cy - s * 0.12, cx + (dx + 0.18) * s, cy - s * 0.3, cx + dx * s, cy - s * 0.58);
      g.stroke();
    }
  } else if (kind === 'plum') {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      g.beginPath();
      g.arc(cx + Math.cos(a) * s * 0.4, cy + Math.sin(a) * s * 0.4, s * 0.27, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    for (const [dy, sp] of [[-0.45, 0.32], [-0.1, 0.48], [0.25, 0.62]]) {
      g.beginPath();
      g.moveTo(cx - sp * s, cy + (dy + 0.16) * s);
      g.quadraticCurveTo(cx, cy + (dy - 0.12) * s, cx + sp * s, cy + (dy + 0.16) * s);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(cx, cy - s * 0.6);
    g.lineTo(cx, cy + s * 0.62);
    g.stroke();
  }
  g.lineCap = 'butt';
}

// A long vertical board hung on a corner post: dark zelkova in a frame, its crest in dulled gold, a carved wave down it, a little roof.
function boardV(g, x, y, w, h, kind) {
  for (const yy of [y + 10, y + h - 12]) timber(g, x - 6, yy, 6, 4);
  outlined(g, vf(g, y, y + h, '#4a3020', '#24160c'), () => g.rect(x, y, w, h), 1.6);
  outlined(g, vf(g, y + 3, y + h - 3, '#3a2416', '#1c1008'), () => g.rect(x + 3, y + 3, w - 6, h - 6), 0.8);
  crest(g, kind, x + w / 2, y + 16, w * 0.3, '#c9a65a');
  g.strokeStyle = 'rgba(201,166,90,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let yy = y + 34; yy < y + h - 12; yy += 14) {
    g.moveTo(x + w * 0.3, yy);
    g.quadraticCurveTo(x + w * 0.7, yy + 4, x + w * 0.4, yy + 9);
    g.quadraticCurveTo(x + w * 0.25, yy + 12, x + w * 0.62, yy + 14);
  }
  g.stroke();
  g.fillStyle = 'rgba(255,220,160,.14)';
  g.fillRect(x + w - 2, y + 2, 1, h - 4);
  outlined(g, vf(g, y - 8, y, TILE[0], TILE[2]), () => {
    g.moveTo(x - 6, y + 1);
    g.quadraticCurveTo(x - 1, y - 2, x, y - 8);
    g.lineTo(x + w, y - 8);
    g.quadraticCurveTo(x + w + 1, y - 2, x + w + 6, y + 1);
    g.closePath();
  }, 1.2);
}

// Raised coloured plaster (kote-e): a shape filled, its upper edge catching the light, its lower edge shadowed on the wall.
function relief(g, fill, path, lit = 'rgba(255,250,236,.55)', shade = 'rgba(30,22,14,.5)') {
  g.save();
  g.translate(0.9, 1.2);
  g.beginPath();
  path();
  g.fillStyle = shade;
  g.fill();
  g.restore();
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  g.save();
  g.clip();
  g.translate(-0.8, -1);
  g.beginPath();
  path();
  g.strokeStyle = lit;
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  g.strokeStyle = 'rgba(40,28,18,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  path();
  g.stroke();
}

// The koi going up the falls (the tall inn's gable): a white fall, curling waves, a red and white carp leaping, spray.
function koiRelief(g, cx, cy, s) {
  // The fall behind.
  relief(g, '#c8cfd4', () => {
    g.moveTo(cx - 30 * s, cy - 22 * s);
    g.lineTo(cx - 10 * s, cy - 22 * s);
    g.quadraticCurveTo(cx - 6 * s, cy, cx - 8 * s, cy + 16 * s);
    g.lineTo(cx - 34 * s, cy + 16 * s);
    g.quadraticCurveTo(cx - 32 * s, cy, cx - 30 * s, cy - 22 * s);
  });
  ln(g, 'rgba(120,140,160,.6)', 0.9 * s, cx - 24 * s, cy - 20 * s, cx - 25 * s, cy + 14 * s);
  ln(g, 'rgba(120,140,160,.6)', 0.9 * s, cx - 16 * s, cy - 20 * s, cx - 15 * s, cy + 14 * s);
  // Waves: three curls along the foot.
  for (const [dx, k] of [[-30, 1], [0, 1.15], [30, 0.95]]) {
    relief(g, '#5e7a94', () => {
      const x = cx + dx * s;
      const y = cy + 18 * s;
      g.moveTo(x - 16 * s * k, y + 4 * s);
      g.quadraticCurveTo(x - 14 * s * k, y - 10 * s * k, x, y - 11 * s * k);
      g.quadraticCurveTo(x + 10 * s * k, y - 11 * s * k, x + 8 * s * k, y - 4 * s * k);
      g.quadraticCurveTo(x + 2 * s * k, y - 8 * s * k, x - 1 * s * k, y - 3 * s * k);
      g.quadraticCurveTo(x + 6 * s * k, y + 1 * s, x + 16 * s * k, y + 4 * s);
      g.closePath();
    });
  }
  // The carp, arched up and right, tail low.
  relief(g, '#e8e2d4', () => {
    g.moveTo(cx - 4 * s, cy + 10 * s);
    g.bezierCurveTo(cx + 2 * s, cy - 14 * s, cx + 20 * s, cy - 22 * s, cx + 30 * s, cy - 12 * s);
    g.bezierCurveTo(cx + 26 * s, cy - 6 * s, cx + 14 * s, cy - 2 * s, cx + 6 * s, cy + 12 * s);
    g.lineTo(cx + 4 * s, cy + 18 * s);
    g.lineTo(cx - 4 * s, cy + 20 * s);
    g.lineTo(cx, cy + 12 * s);
    g.closePath();
  });
  // Its red patches.
  for (const [x, y, rx, ry, a] of [[12, -12, 7, 3.4, -0.5], [22, -14, 4, 3, -0.2], [5, 1, 3.4, 5, 0.4]]) blob(g, '#c4482c', cx + x * s, cy + y * s, rx * s, ry * s, a);
  blob(g, '#141010', cx + 26 * s, cy - 13 * s, 1.1 * s, 1.1 * s);
  ln(g, 'rgba(120,40,20,.6)', 0.8 * s, cx + 16 * s, cy - 9 * s, cx + 12 * s, cy - 2 * s);
  // Spray.
  for (const [x, y, rr] of [[-6, 4, 2.2], [-10, 0, 1.6], [-2, -4, 1.4], [10, 14, 1.8], [-14, 8, 1.4]]) blob(g, '#d8e0e6', cx + x * s, cy + y * s, rr * s, rr * s);
}

// The moon rabbit pounding rice cakes (the sweets house's gable): a pale moon, the rabbit at the mortar with its mallet, plume grass.
function rabbitRelief(g, cx, cy, s) {
  relief(g, '#e6d498', () => g.arc(cx + 22 * s, cy - 10 * s, 18 * s, 0, Math.PI * 2));
  // Plume grass, left.
  for (const [dx, h, lean] of [[-34, 30, -6], [-28, 36, 3], [-22, 26, 8]]) {
    ln(g, 'rgba(110,96,60,.8)', 1.1 * s, cx + dx * s, cy + 18 * s, cx + (dx + lean) * s, cy + (18 - h) * s);
    relief(g, '#cbb48a', () => g.ellipse(cx + (dx + lean) * s, cy + (22 - h) * s, 2.4 * s, 6 * s, lean * 0.08, 0, Math.PI * 2));
  }
  // The mortar.
  relief(g, '#8a6a46', () => {
    g.moveTo(cx + 6 * s, cy + 6 * s);
    g.lineTo(cx + 26 * s, cy + 6 * s);
    g.lineTo(cx + 23 * s, cy + 18 * s);
    g.lineTo(cx + 9 * s, cy + 18 * s);
    g.closePath();
  });
  blob(g, '#f4eee0', cx + 16 * s, cy + 5 * s, 8 * s, 2.6 * s);
  // The rabbit, standing, mallet up over its shoulder.
  relief(g, '#f2eee6', () => {
    g.ellipse(cx - 4 * s, cy + 6 * s, 8 * s, 11 * s, -0.15, 0, Math.PI * 2);
  });
  relief(g, '#f2eee6', () => g.ellipse(cx - 2 * s, cy - 8 * s, 6 * s, 5.4 * s, 0, 0, Math.PI * 2));
  for (const a of [-0.25, 0.15]) relief(g, '#f2eee6', () => g.ellipse(cx + (-4 + a * 10) * s, cy - 18 * s, 2.2 * s, 7 * s, a, 0, Math.PI * 2));
  blob(g, '#d89a9a', cx - 3 * s, cy - 18 * s, 0.9 * s, 4 * s, -0.25);
  blob(g, '#2a1a14', cx + 1 * s, cy - 9 * s, 1 * s, 1 * s);
  // The mallet.
  ln(g, '#6a4a2c', 1.8 * s, cx + 2 * s, cy + 2 * s, cx + 12 * s, cy - 16 * s);
  relief(g, '#8a6a46', () => g.roundRect(cx + 6 * s, cy - 24 * s, 14 * s, 7 * s, 2 * s));
}

// A small pine in plaster (the glass inn's panels): a leaning trunk, three flat pads of needles, a wisp of cloud.
function pineRelief(g, cx, cy, s) {
  relief(g, '#d4d0c4', () => g.ellipse(cx + 8 * s, cy - 10 * s, 12 * s, 3 * s, 0, 0, Math.PI * 2));
  ln(g, '#6a4a30', 2.6 * s, cx - 4 * s, cy + 12 * s, cx - 6 * s, cy + 2 * s, cx + 2 * s, cy - 6 * s, cx - 4 * s, cy - 12 * s);
  for (const [dx, dy, w] of [[-8, -1, 10], [6, -7, 11], [-5, -13, 8]]) relief(g, '#3e6a48', () => g.ellipse(cx + dx * s, cy + dy * s, w * s, 3.6 * s, 0, 0, Math.PI * 2));
}

// A cusped gable (karahafu) standing in a roof's front: the plaster under its arch (where `inside` paints), the thick barge board in its
// wave, the tile roll riding on it, a pendant at the crown.
function karahafu(g, cx, w, base, h, inside) {
  const path = (lift) => {
    g.moveTo(cx - w / 2 - 8, base + 4 - lift);
    g.quadraticCurveTo(cx - w / 2 + 6, base - 2 - lift, cx - w * 0.3, base - h * 0.48 - lift);
    g.quadraticCurveTo(cx - w * 0.12, base - h - lift, cx, base - h - lift);
    g.quadraticCurveTo(cx + w * 0.12, base - h - lift, cx + w * 0.3, base - h * 0.48 - lift);
    g.quadraticCurveTo(cx + w / 2 - 6, base - 2 - lift, cx + w / 2 + 8, base + 4 - lift);
  };
  g.save();
  g.beginPath();
  path(-4);
  g.lineTo(cx + w / 2, base + 2);
  g.lineTo(cx - w / 2, base + 2);
  g.closePath();
  g.clip();
  g.fillStyle = W.wall;
  g.fillRect(cx - w / 2, base - h, w, h + 4);
  inside?.();
  // The board's shadow on the plaster.
  g.strokeStyle = 'rgba(8,8,16,.5)';
  g.lineWidth = 9;
  g.beginPath();
  path(-7);
  g.stroke();
  g.restore();
  for (const [lw, c] of [[12, INK], [9, W.tim[0]], [1.2, 'rgba(255,220,170,.3)']]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    path(0);
    g.stroke();
  }
  // The tile roll on top.
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.beginPath();
  path(8);
  g.stroke();
  g.strokeStyle = TILE[1];
  g.lineWidth = 5.4;
  g.stroke();
  g.strokeStyle = 'rgba(170,190,224,.38)';
  g.lineWidth = 1;
  g.beginPath();
  path(9.6);
  g.stroke();
  // The pendant: a carved fan of wood with a gold rim.
  outlined(g, vf(g, base - h, base - h + 24, W.tim[0], W.tim[2]), () => {
    g.moveTo(cx - 10, base - h + 3);
    g.quadraticCurveTo(cx - 12, base - h + 16, cx, base - h + 24);
    g.quadraticCurveTo(cx + 12, base - h + 16, cx + 10, base - h + 3);
    g.closePath();
  }, 1.2);
  ln(g, '#b89448', 1, cx - 7, base - h + 6, cx, base - h + 19, cx + 7, base - h + 6);
}

// A ridge of stacked tiles, its cap, and the end tiles.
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

// A roof along the street: the slope seen from below, its eave sweeping up at the ends, barge boards, moss, slipped tiles if old.
function hiraRoof(g, x0, x1, base, H, r, { ov = 18, rh = 9, ends = true, old = false } = {}) {
  eave(g, x0 - 6, x1 + 6, base, { ov, tile: 0.1, lift: 5, shade: 34, soffit: 7 });
  const a = x0 - ov - 6;
  const b = x1 + ov + 6;
  const sag = old ? 5 : 0;
  const edge = (x) => base + 1 - 5 * Math.abs((2 * (x - a)) / (b - a) - 1) ** 5;
  const topAt = (x) => base - H + sag * Math.sin(((x - a) / (b - a)) * Math.PI);
  const slope = () => {
    g.beginPath();
    g.moveTo(a + 10, topAt(a + 10));
    for (let x = a + 10; x <= b - 10; x += (b - a) / 20) g.lineTo(x, topAt(x));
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
  for (let k = 0; k < (b - a) / 26; k++) blob(g, r() < 0.5 ? 'rgba(70,96,62,.45)' : 'rgba(90,110,70,.3)', a + 10 + r() * (b - a - 20), base - H * 0.2 - r() * H * 0.7, 3 + r() * 5, 1.4 + r());
  if (old) {
    // Slipped tiles: the battens showing through, a tile hanging askew.
    for (let k = 0; k < 2; k++) {
      const sx = a + 30 + r() * (b - a - 60);
      const sy = base - H * (0.3 + r() * 0.4);
      g.fillStyle = '#2a1e14';
      g.fillRect(sx, sy, 16, 9);
      g.fillStyle = '#4a3a2a';
      for (let y = sy + 2; y < sy + 9; y += 3) g.fillRect(sx, y, 16, 1);
      g.save();
      g.translate(sx + 12, sy + 12);
      g.rotate(0.4);
      outlined(g, TILE[1], () => g.rect(-4, -3, 9, 6), 0.8);
      g.restore();
    }
  }
  g.fillStyle = vf(g, base - H, base - H * 0.4, 'rgba(170,190,224,.18)', 'rgba(170,190,224,0)');
  g.fillRect(a, base - H, b - a, H);
  g.restore();
  slope();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke();
  for (let x = a + 3; x < b - 1; x += 7.4) {
    if (old && r() < 0.06) continue;
    blob(g, '#11141a', x, edge(x), 2.8, 2.6);
    blob(g, 'rgba(255,206,150,.2)', x, edge(x) + 1.3, 1.6, 0.8);
  }
  for (const [x, s] of [[a + 10, -1], [b - 10, 1]]) {
    outlined(g, hf(g, x - 5, x + 5, W.tim[0], W.tim[2]), () => {
      g.moveTo(x - 3, topAt(x) - 2);
      g.lineTo(x + 3, topAt(x) - 2);
      g.lineTo(x + 3 + s * 8, edge(x + s * 8) + 2);
      g.lineTo(x - 3 + s * 8, edge(x + s * 8) + 2);
      g.closePath();
    }, 1.2);
  }
  ridge(g, a + 8, b - 8, topAt((a + b) / 2) + 1, rh, ends);
  if (old) for (let k = 0; k < 6; k++) {
    const gx = a + 30 + r() * (b - a - 60);
    const gy = topAt(gx) - rh - 3;
    for (let q = 0; q < 3; q++) ln(g, 'rgba(84,100,58,.85)', 1, gx, gy, gx + (q - 1) * 2.4, gy - 4 - r() * 3);
  }
}

// A gable facing the street: the barge boards on a shallow curve with their tile roll, the plaster triangle (where `inside` paints),
// the pendant at the peak.
function gable(g, x0, x1, base, peak, r, { ov = 20, inside } = {}) {
  const cx = (x0 + x1) / 2;
  const top = base - peak;
  const L = [x0 - ov, base + 8];
  const R = [x1 + ov, base + 8];
  g.save();
  g.beginPath();
  g.moveTo(x0, base);
  g.lineTo(cx, top + 6);
  g.lineTo(x1, base);
  g.closePath();
  g.clip();
  g.fillStyle = W.wall;
  g.fillRect(x0, top, x1 - x0, peak);
  for (let k = 0; k < 10; k++) blob(g, r() < 0.5 ? 'rgba(40,30,20,.05)' : 'rgba(255,248,226,.05)', x0 + r() * (x1 - x0), top + r() * peak, 10 + r() * 20, 5 + r() * 9);
  inside?.();
  g.fillStyle = 'rgba(6,8,16,.5)';
  g.beginPath();
  g.moveTo(x0 - 4, base + 2);
  g.lineTo(cx, top + 4);
  g.lineTo(x1 + 4, base + 2);
  g.lineTo(x1 - 12, base + 2);
  g.lineTo(cx, top + 22);
  g.lineTo(x0 + 12, base + 2);
  g.closePath();
  g.fill();
  g.restore();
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
    outlined(g, hf(g, x0, x1, W.tim[0], W.tim[1], W.tim[0]), () => board(s), 1.6);
    const [ex, ey] = s < 0 ? L : R;
    for (let u = 0.04; u < 0.98; u += 0.045) {
      const t = 1 - u;
      const px = t * t * cx + 2 * t * u * (cx + s * (x1 - x0) * 0.3) + u * u * ex;
      const py = t * t * (top - 6) + 2 * t * u * (top + peak * 0.62) + u * u * (ey - 6);
      blob(g, TILE[2], px, py - 2, 3, 2.6);
      blob(g, 'rgba(170,190,224,.35)', px - 0.6, py - 3.4, 1.6, 0.9);
    }
  }
  outlined(g, vf(g, top, top + 26, W.tim[0], W.tim[2]), () => {
    g.moveTo(cx - 7, top + 2);
    g.lineTo(cx + 7, top + 2);
    g.quadraticCurveTo(cx + 9, top + 16, cx, top + 26);
    g.quadraticCurveTo(cx - 9, top + 16, cx - 7, top + 2);
  }, 1.2);
  ln(g, '#b89448', 1, cx, top + 7, cx, top + 19);
  return top;
}

// A low room seen through an open front: tatami, a hanging scroll in its alcove, a branch in a vase, a low table, a paper lamp.
function openRoom(g, x0, y0, x1, y1, r) {
  g.fillStyle = vf(g, y0, y1, '#b07840', '#e8b46a', '#c48a48');
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const w = x1 - x0;
  // The alcove.
  g.fillStyle = 'rgba(90,50,20,.35)';
  g.fillRect(x0 + w * 0.08, y0 + 4, w * 0.34, y1 - y0 - 14);
  outlined(g, vf(g, y0 + 8, y0 + 40, '#f2e8d0', '#d8c8a4'), () => g.rect(x0 + w * 0.18, y0 + 8, w * 0.12, (y1 - y0) * 0.56), 0.9);
  ln(g, 'rgba(60,60,70,.7)', 1.1, x0 + w * 0.19, y0 + 26, x0 + w * 0.23, y0 + 18, x0 + w * 0.26, y0 + 24, x0 + w * 0.29, y0 + 16);
  // Tatami with its dark edge.
  g.fillStyle = vf(g, y1 - 10, y1, '#a69a5a', '#7a7040');
  g.fillRect(x0, y1 - 10, w, 10);
  g.fillStyle = '#2a2014';
  g.fillRect(x0, y1 - 10, w, 1.4);
  for (let x = x0 + w * 0.5; x < x1; x += w * 0.5) g.fillRect(x, y1 - 10, 1.4, 10);
  // A low table with a tea set, a lamp.
  outlined(g, vf(g, y1 - 18, y1 - 10, '#3a1c12', '#1a0c08'), () => g.rect(x0 + w * 0.48, y1 - 18, w * 0.3, 4), 1);
  for (const x of [x0 + w * 0.5, x0 + w * 0.74]) g.fillRect(x, y1 - 14, 2, 5);
  blob(g, '#3e5a4e', x0 + w * 0.58, y1 - 20, 3, 2.2);
  blob(g, '#e8e0cc', x0 + w * 0.66, y1 - 19.5, 2, 1.6);
  const lx = x0 + w * 0.88;
  outlined(g, vf(g, y1 - 30, y1 - 12, '#fff4d0', '#f0c070'), () => g.rect(lx - 5, y1 - 30, 10, 18), 1);
  W.lights.push([(x0 + x1) / 2, (y0 + y1) / 2, w, y1 - y0]);
}

// The inn's front hall seen through its door: a gold screen, the raised dark floor, the stone step and slippers, the big paper lantern.
function genkan(g, x0, x1, top, r, crestKind) {
  const w = x1 - x0;
  g.fillStyle = vf(g, top, 420, '#8a5426', '#e0a458', '#b47436');
  g.fillRect(x0, top, w, 420 - top);
  // The folding screen: dulled gold leaves, a pine on them.
  const sy = top + 22;
  for (let k = 0; k < 4; k++) {
    const sx = x0 + w * 0.16 + (k * w * 0.68) / 4;
    outlined(g, vf(g, sy, 384, '#d8b468', '#a8843e'), () => g.rect(sx, sy, (w * 0.68) / 4 - 1, 384 - sy), 0.9);
  }
  ln(g, 'rgba(60,44,20,.6)', 2.2, x0 + w * 0.3, 384, x0 + w * 0.34, sy + 40, x0 + w * 0.52, sy + 22);
  for (const [dx, dy, s] of [[0.36, 26, 14], [0.5, 18, 12], [0.6, 30, 10]]) blob(g, 'rgba(50,70,50,.55)', x0 + w * dx, sy + dy, s, 4);
  // An arrangement in a tall vase.
  outlined(g, '#3a3640', () => g.rect(x0 + w * 0.82, 360, 8, 24), 1);
  ln(g, 'rgba(60,40,20,.7)', 1.2, x0 + w * 0.82 + 4, 360, x0 + w * 0.8, 338, x0 + w * 0.9, 330);
  for (const [dx, dy] of [[0.8, 340], [0.87, 332], [0.9, 344]]) blob(g, '#d86a6a', x0 + w * dx, dy, 2.6, 2.4);
  // The raised floor's edge, the step, the slippers.
  outlined(g, vf(g, 384, 396, '#5a3a22', '#2a1a0e'), () => g.rect(x0, 384, w, 12), 1.2);
  g.fillStyle = 'rgba(255,230,180,.35)';
  g.fillRect(x0, 384.6, w, 1);
  g.fillStyle = vf(g, 396, 412, '#5a5650', '#3a3834');
  g.fillRect(x0, 396, w, 16);
  outlined(g, vf(g, 398, 410, '#9a968e', '#6a6660'), () => g.roundRect(x0 + w * 0.3, 400, w * 0.4, 10, 3), 1.1);
  for (let k = 0; k < 3; k++) {
    const sx = x0 + w * 0.34 + k * w * 0.12;
    blob(g, ['#7a2a24', '#2e4670', '#5a4a2a'][k], sx, 399, 4.2, 1.6);
    blob(g, ['#7a2a24', '#2e4670', '#5a4a2a'][k], sx + 9, 399, 4.2, 1.6);
  }
  // The great round lantern under the beam.
  const lx = x0 + w * 0.5;
  ln(g, '#1a120c', 1.4, lx, top, lx, top + 10);
  outlined(g, vf(g, top + 10, top + 46, '#fff2cc', '#f2c070'), () => g.ellipse(lx, top + 28, 15, 18, 0, 0, Math.PI * 2), 1.4);
  for (const dy of [-10, -4, 4, 10]) ln(g, 'rgba(150,90,30,.4)', 0.8, lx - 14 + Math.abs(dy) * 0.3, top + 28 + dy, lx + 14 - Math.abs(dy) * 0.3, top + 28 + dy);
  crest(g, crestKind, lx, top + 28, 7, 'rgba(120,40,20,.75)');
  for (const yy of [top + 9, top + 45]) outlined(g, '#1a120c', () => g.rect(lx - 8, yy, 16, 3), 0.8);
  g.fillStyle = vf(g, top, top + 16, 'rgba(10,6,4,.55)', 'rgba(10,6,4,0)');
  g.fillRect(x0, top, w, 16);
  W.door = [x0, w];
  W.lights.push([lx, 362, w, 90]);
}

// The sweets shop's open front: shelves of wrapped boxes, the glass-topped case of sweets lit from above, a scale, short curtain.
function sweetsShop(g, x0, x1, top, r) {
  const w = x1 - x0;
  g.fillStyle = vf(g, top, 420, '#7e4e24', '#dca05a', '#b07032');
  g.fillRect(x0, top, w, 420 - top);
  for (const y of [top + 28, top + 50]) {
    g.fillStyle = '#3a2616';
    g.fillRect(x0 + 4, y, w - 8, 2.6);
    for (let x = x0 + 8; x < x1 - 14; x += 12 + r() * 6) {
      const c = ['#c8b8a0', '#8a3a2c', '#e0d4b8', '#4a6a5a', '#c89a4a'][Math.floor(r() * 5)];
      const bh = 7 + r() * 7;
      outlined(g, c, () => g.rect(x, y - bh, 10, bh), 0.7);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(x + 4, y - bh, 1.2, bh);
    }
  }
  // The case: dark frame, glass top, sweets in rows.
  const cy = 372;
  outlined(g, vf(g, cy, 410, '#4a3020', '#22140a'), () => g.rect(x0 + 8, cy, w - 16, 38), 1.4);
  g.fillStyle = vf(g, cy + 3, cy + 22, 'rgba(255,240,210,.55)', 'rgba(200,170,120,.25)');
  g.fillRect(x0 + 11, cy + 3, w - 22, 20);
  const SW = [['#f2b8c0', '#c87888'], ['#a8c890', '#6a8a58'], ['#f4eee0', '#c8bea8'], ['#a8683a', '#6a3e1e'], ['#f0d070', '#b8902e']];
  for (let row = 0; row < 2; row++) {
    for (let x = x0 + 16 + row * 5; x < x1 - 18; x += 10) {
      const c = SW[Math.floor(r() * SW.length)];
      blob(g, c[1], x, cy + 10 + row * 8 + 1, 4, 2.6);
      blob(g, c[0], x, cy + 10 + row * 8, 3.6, 2.4);
    }
  }
  ln(g, 'rgba(255,255,255,.35)', 1, x0 + 14, cy + 4, x0 + w * 0.4, cy + 4);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0 + 11, cy + 24, w - 22, 1);
  // A plate of skewered dumplings on the case, a brass scale.
  ln(g, '#c8a868', 0.9, x0 + w * 0.72, cy - 2, x0 + w * 0.8, cy - 12);
  for (const [k, c] of [[0, '#f2b8c0'], [1, '#f4eee0'], [2, '#a8c890']]) blob(g, c, x0 + w * 0.73 + k * 2.6, cy - 4 - k * 3.2, 2.6, 2.6);
  outlined(g, '#c8a050', () => g.rect(x0 + w * 0.22, cy - 10, 2, 10), 0.6);
  ln(g, '#c8a050', 1, x0 + w * 0.22 - 8, cy - 10, x0 + w * 0.22 + 10, cy - 10);
  for (const dx of [-8, 10]) blob(g, '#b8903e', x0 + w * 0.22 + dx, cy - 6, 4, 1.4);
  g.fillStyle = vf(g, top, top + 16, 'rgba(10,6,4,.55)', 'rgba(10,6,4,0)');
  g.fillRect(x0, top, w, 16);
  W.door = [x0, w];
  W.lights.push([(x0 + x1) / 2, 370, w, 80]);
}

// Large glass windows on the glass inn's street storey: its lounge, a rattan chair, a fern, a lamp.
function lounge(g, x0, x1, top, r) {
  const w = x1 - x0;
  g.fillStyle = W.wall;
  g.fillRect(x0, top, w, 412 - top);
  const y0 = top + 18;
  const y1 = 388;
  glassDoors(g, x0 + 6, y0, w - 12, y1 - y0, true, r, { curtain: ['#d8ccb0', '#a89878'] });
  // A rattan chair and a fern inside, low behind the glass.
  g.fillStyle = 'rgba(120,70,30,.4)';
  g.beginPath();
  g.ellipse(x0 + w * 0.36, y1 - 12, 12, 9, 0, Math.PI, 0);
  g.fill();
  g.fillRect(x0 + w * 0.36 - 12, y1 - 12, 24, 4);
  for (let k = 0; k < 7; k++) ln(g, 'rgba(40,70,40,.5)', 1.6, x0 + w * 0.7, y1 - 6, x0 + w * 0.7 + (k - 3) * 5, y1 - 22 - (k % 2) * 6);
  // A low wainscot under the glass.
  outlined(g, vf(g, y1 + 4, 411, W.tim[0], W.tim[2]), () => g.rect(x0, y1 + 4, w, 411 - y1 - 4), 1);
  for (let x = x0 + 8; x < x1; x += 10) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x, y1 + 6, 0.8, 411 - y1 - 8);
  }
}

// Rain doors drawn shut along a storey: grey boards in their track, the box they slide out of at one end.
function amado(g, x0, x1, y0, y1, r) {
  boards(g, x0, y0, x1, y1, r, GREY, false);
  const n = Math.max(2, Math.round((x1 - x0) / 34));
  for (let k = 1; k < n; k++) {
    const x = x0 + ((x1 - x0) * k) / n;
    g.fillStyle = 'rgba(0,0,0,.55)';
    g.fillRect(x - 0.8, y0, 1.6, y1 - y0);
    g.fillStyle = 'rgba(220,220,214,.12)';
    g.fillRect(x + 0.8, y0, 0.8, y1 - y0);
  }
  for (const y of [y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.66]) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0, y, x1 - x0, 1.2);
  }
  timber(g, x0 - 2, y0 - 4, x1 - x0 + 4, 4, GREY);
  timber(g, x0 - 2, y1, x1 - x0 + 4, 4, GREY);
}

// ---------- The four ----------

const posts = (w, n, pw = 8) => Array.from({ length: n - 1 }, (_, k) => Math.round((w * (k + 1)) / n - pw / 2));

// A storey of the tall inn behind its deck (the decks are town.js's floors): the joists of the deck above along its top, a transom,
// what's in each bay, the kneewall along the deck's back, posts through it.
function tallStorey(g, h, i, r) {
  const { w } = h;
  const y0 = SHOP - ST * (i + 1);
  const y1 = y0 + ST;
  const deck = i === 0 ? y1 : y1 - 20;
  const fy = i === 0 ? y1 - 22 : deck - 14;
  // The lower three storeys dark boards, the upper three white plaster in the frame (the inn grew upward in a later age).
  const up = i >= 3;
  if (up) plaster(g, 0, y0, w, y1, r);
  else boards(g, 0, y0, w, y1, r);
  // The transom: carved openwork over each bay, a different pattern a storey (waves, hemp-leaf lattice, clouds).
  const ty = y0 + 4;
  const n = [4, 3, 4, 3, 4, 5][i];
  const bw = w / n;
  for (let k = 0; k < n; k++) {
    const x0 = bw * k + 12;
    const x1 = bw * (k + 1) - 8;
    g.fillStyle = up ? 'rgba(255,214,150,.5)' : 'rgba(240,170,90,.42)';
    g.fillRect(x0, ty + 1, x1 - x0, 9);
    g.strokeStyle = W.tim[1];
    g.lineWidth = 1.6;
    g.beginPath();
    const pat = i % 3;
    for (let x = x0; x < x1 - 2; x += 10) {
      if (pat === 0) {
        g.moveTo(x, ty + 10);
        g.arc(x + 5, ty + 10, 5, Math.PI, 0);
      } else if (pat === 1) {
        g.moveTo(x, ty + 5.5);
        g.lineTo(x + 5, ty + 1);
        g.lineTo(x + 10, ty + 5.5);
        g.lineTo(x + 5, ty + 10);
        g.closePath();
        g.moveTo(x + 5, ty + 1);
        g.lineTo(x + 5, ty + 10);
      } else {
        g.moveTo(x, ty + 7);
        g.quadraticCurveTo(x + 2, ty + 1, x + 5, ty + 5);
        g.quadraticCurveTo(x + 8, ty + 9, x + 10, ty + 4);
      }
    }
    g.stroke();
    outlined(g, 'rgba(0,0,0,0)', () => g.rect(x0, ty + 1, x1 - x0, 9), 1);
  }
  timber(g, 0, ty + 10, w, 5);
  // The kneewall: boards to the deck below, plaster with a timber cap above.
  if (up) {
    plaster(g, 0, fy, w, deck, r);
    timber(g, 0, fy - 1, w, 4);
  } else {
    outlined(g, vf(g, fy, deck, W.tim[0], W.tim[2]), () => g.rect(0, fy, w, deck - fy), 1);
    for (let y = fy + 4; y < deck; y += 4.6) {
      g.fillStyle = 'rgba(0,0,0,.32)';
      g.fillRect(1, y, w - 2, 0.8);
    }
    g.fillStyle = 'rgba(255,220,170,.2)';
    g.fillRect(0, fy + 0.5, w, 0.9);
  }
  // What's in each bay, a different set each storey.
  const dy0 = ty + 18;
  const dh = fy - dy0 - 2;
  const plan = [
    ['glass', 'glass', 'glassDark', 'glass'],
    ['shoji', 'futon', 'shoji'],
    ['glass', 'glassDark', 'glass', 'glass'],
    ['shoji', 'room', 'shojiDark'],
    ['glassDark', 'glass', 'glass', 'blind'],
    ['shoji', 'shoji', 'shojiDark', 'shoji', 'shoji'],
  ][i];
  for (let k = 0; k < n; k++) {
    const x0 = bw * k + 9;
    const x1 = bw * (k + 1) - 5;
    const kind = plan[k];
    if (kind === 'glassDark' || kind === 'shojiDark') W.darks.push([x0, dy0, x1 - x0, dh, i]);
    if (kind === 'glass' || kind === 'glassDark') glassDoors(g, x0, dy0, x1 - x0, dh, kind === 'glass', r, { curtain: k % 2 ? ['#e2d6bc', '#b0a080'] : ['#9a4a34', '#62281a'] });
    else if (kind === 'blind') {
      glassDoors(g, x0, dy0, x1 - x0, dh, true, r);
      sudare(g, x0, dy0, x1 - x0, dh * 0.7);
    } else if (kind === 'room') openRoom(g, x0 - 2, dy0 - 2, x1 + 2, fy, r);
    else if (kind === 'futon') {
      shoji(g, x0, dy0, x1 - x0, dh, true, r, { knee: false });
      // A quilt aired over the kneewall: it hangs over the deck's back edge.
      outlined(g, vf(g, fy - 18, fy + 12, '#e8e0cc', '#b8ac90'), () => g.roundRect(x0 + 8, fy - 18, x1 - x0 - 16, 30, 3), 1.1);
      g.fillStyle = 'rgba(46,70,118,.75)';
      for (let qx = x0 + 14; qx < x1 - 12; qx += 12) g.fillRect(qx, fy - 16, 5, 26);
      ln(g, 'rgba(0,0,0,.2)', 1, x0 + 8, fy - 1, x1 - 8, fy - 1);
    } else shoji(g, x0, dy0, x1 - x0, dh, kind === 'shoji', r, { knee: false });
  }
  for (const x of [0, ...posts(w, n, 8), w - 8]) timber(g, x, y0, 8, y1 - y0);
  // A potted pine and a lamp-stand on some decks' back edge.
  if (i === 2) pot(g, w * 0.62, fy + 1, r, true);
  if (i === 4) pot(g, w * 0.2, fy + 1, r);
}

function paintTall(g, h, r) {
  const { w } = h;
  // The street storey: lattice, the hall, lattice; posts, the beam, the dark under the walkway's deck.
  footing(g, w, r);
  const top = SHOP;
  g.fillStyle = W.wall;
  g.fillRect(0, top, w, 412 - top);
  const a = w * 0.27;
  const b = w * 0.73;
  koshi(g, 14, top + 24, a - 8, 376, r, { thick: true });
  inuyarai(g, 12, a - 6, 411);
  koshi(g, b + 8, top + 24, w - 14, 376, r, { thick: true, lit: r() < 0.8 });
  inuyarai(g, b + 6, w - 12, 411);
  for (const x0 of [8, b + 2]) {
    outlined(g, vf(g, 380, 389, W.tim[0], W.tim[2]), () => g.rect(x0, 380, a - 10, 9), 1);
  }
  genkan(g, a + 6, b - 6, top + 12, r, 'yu');
  for (const x of [0, a - 2, b - 8, w - 10]) timber(g, x, top, 10, 412 - top);
  timber(g, -4, top, w + 8, 12);
  soffit(g, -2, w + 2, top + 12, 6);
  // The long board on the corner post, hung from the second storey down past the walkway.
  // Storeys, bottom up.
  for (let i = 0; i < 6; i++) tallStorey(g, h, i, r);
  // Under each deck above (painted after, or the storey over it would cover them).
  for (let i = 1; i < 6; i++) soffit(g, -4, w + 4, SHOP - ST * i - 11, 13);
  boardV(g, w - 34, SHOP - ST * 2 + 30, 24, 150, 'yu');
  // The roof: a broad slope, the cusped gable in its front with the koi, the drying deck on the ridge (the chest's floor at -296).
  const base = SHOP - ST * 6;
  hiraRoof(g, 0, w, base, 40, r, { ov: 22 });
  karahafu(g, w / 2, 204, base - 2, 56, () => koiRelief(g, w / 2 + 2, base - 22, 1.25));
  // The drying deck: posts down to the ridge, the boards seen from above, the front beam, a rail along its back with a towel on it.
  const dx0 = w * 0.15 + 18 - 6;
  const dx1 = w * 0.85 - 18 + 6;
  const dy = base - 66;
  for (const x of [dx0 + 6, dx1 - 12]) timber(g, x, dy + 6, 6, 30);
  for (const x of [dx0 + 2, dx1 - 8]) timber(g, x, dy - 24, 5, 26);
  timber(g, dx0, dy - 24, dx1 - dx0, 4);
  timber(g, dx0, dy - 12, dx1 - dx0, 2.6);
  for (let x = dx0 + 12; x < dx1 - 10; x += 16) {
    g.fillStyle = W.tim[1];
    g.fillRect(x, dy - 20, 1.8, 20);
  }
  outlined(g, vf(g, dy - 22, dy - 4, '#d8d0bc', '#a89c84'), () => g.rect(dx1 - 54, dy - 22, 22, 15), 0.9);
  g.fillStyle = 'rgba(46,70,118,.6)';
  g.fillRect(dx1 - 54, dy - 12, 22, 2);
  outlined(g, vf(g, dy - 1, dy + 6, '#7a6248', '#4a3828'), () => g.rect(dx0, dy - 1, dx1 - dx0, 6), 1.1);
  g.fillStyle = 'rgba(0,0,0,.3)';
  for (let x = dx0 + 14; x < dx1; x += 18) g.fillRect(x, dy - 0.5, 0.8, 5);
  timber(g, dx0 - 2, dy + 5, dx1 - dx0 + 4, 5);
}

function paintSweets(g, h, r) {
  const { w } = h;
  const top = SHOP;
  footing(g, w, r);
  g.fillStyle = W.wall;
  g.fillRect(0, top, w, 412 - top);
  const a = w * 0.4;
  koshi(g, 12, top + 26, a - 8, 378, r, { c: W.tim });
  inuyarai(g, 10, a - 6, 411);
  outlined(g, vf(g, 382, 390, W.tim[0], W.tim[2]), () => g.rect(6, 382, a - 12, 8), 1);
  sweetsShop(g, a + 6, w - 10, top + 12, r);
  for (const x of [0, a - 2, w - 10]) timber(g, x, top, 10, 412 - top);
  timber(g, -4, top, w + 8, 12);
  soffit(g, -2, w + 2, top + 12, 6);
  // First storey: white plaster, two clay-barred windows lit, a box of flowers on one.
  const s0 = SHOP - ST;
  plaster(g, 0, s0, w, SHOP, r);
  for (const cx of [w * 0.28, w * 0.72]) {
    const mx = cx - 32;
    g.fillStyle = 'rgba(255,248,226,.14)';
    g.fillRect(mx - 6, s0 + 22, 76, 2);
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.fillRect(mx - 6, s0 + 56, 76, 2.4);
    g.fillStyle = vf(g, s0 + 26, s0 + 54, '#b8742e', '#5a3412');
    g.beginPath();
    g.roundRect(mx, s0 + 26, 64, 28, 4);
    g.fill();
    g.save();
    g.clip();
    for (let bx = mx - 1; bx < mx + 64; bx += 9.4) {
      g.fillStyle = W.wall;
      g.beginPath();
      g.roundRect(bx, s0 + 24, 6.6, 32, 3.3);
      g.fill();
      g.fillStyle = 'rgba(40,30,20,.32)';
      g.fillRect(bx + 4.8, s0 + 26, 1.8, 28);
      g.fillStyle = 'rgba(255,248,230,.25)';
      g.fillRect(bx + 0.8, s0 + 26, 1, 28);
    }
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(mx, s0 + 26, 64, 3);
    g.restore();
    g.strokeStyle = 'rgba(40,30,20,.6)';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(mx, s0 + 26, 64, 28, 4);
    g.stroke();
    W.lights.push([cx, s0 + 40, 64, 28]);
  }
  outlined(g, vf(g, s0 + 60, s0 + 66, W.tim[0], W.tim[2]), () => g.rect(w * 0.72 - 30, s0 + 60, 60, 6), 1);
  for (let q = 0; q < 14; q++) blob(g, ['#2e5a30', '#447a3a', '#e86a8a', '#f4eee0', '#e8c04a'][Math.floor(r() * 5)], w * 0.72 - 28 + r() * 56, s0 + 58 - r() * 5, 2.6, 2);
  for (const x of [0, w - 9]) timber(g, x, s0, 9, ST);
  timber(g, 0, SHOP - 7, w, 7);
  // Second storey: a gallery across the front, glass doors behind it, a blind half down.
  const s1 = SHOP - ST * 2;
  plaster(g, 0, s1, w, s0, r);
  glassDoors(g, 18, s1 + 16, w * 0.52 - 18, 48, true, r, { curtain: ['#e2d6bc', '#b0a080'] });
  glassDoors(g, w * 0.52 + 6, s1 + 16, w * 0.48 - 24, 48, r() < 0.5, r);
  sudare(g, w * 0.52 + 6, s1 + 16, w * 0.48 - 24, 26);
  for (const x of [0, w / 2 - 4, w - 9]) timber(g, x, s1, 9, ST);
  gallery(g, 4, w - 4, s0 - 2, r, { posts: 3 });
  pot(g, w * 0.3, s0 - 4, r);
  // Third storey: a little plaster under the gable, two small paper windows.
  const s2 = SHOP - ST * 3;
  plaster(g, 0, s2, w, s1, r);
  shoji(g, w * 0.22, s2 + 30, 50, 34, true, r, { knee: false });
  shoji(g, w - w * 0.22 - 50, s2 + 30, 50, 34, false, r, { knee: false });
  for (const x of [0, w - 9]) timber(g, x, s2, 9, ST);
  timber(g, -2, s1 - 6, w + 4, 6);
  eave(g, 0, w, s1 + 2, { ov: 10, tile: 11, shade: 26 });
  // The front gable: thick white plaster eaves stepped out, the moon rabbit in the triangle.
  const base = s2 + 6;
  for (let k = 0; k < 3; k++) {
    outlined(g, vf(g, base - k * 5, base - k * 5 + 5, '#dcd4c0', '#9a9282'), () => g.rect(-4 - k * 5, base - k * 5, w + 8 + k * 10, 5), 0.9);
  }
  eave(g, 0, w, base - 12, { ov: 22, tile: 10, shade: 0 });
  gable(g, 4, w - 4, base - 14, 124, r, { ov: 22, inside: () => rabbitRelief(g, w / 2 - 6, base - 56, 1.3) });
}

function paintGlass(g, h, r) {
  const { w } = h;
  const top = SHOP;
  footing(g, w, r);
  const a = w * 0.6;
  lounge(g, 0, a, top, r);
  g.fillStyle = W.wall;
  g.fillRect(a, top, w - a, 412 - top);
  genkan(g, a + 8, w - 12, top + 12, r, 'pine');
  for (const x of [0, a - 4, w - 10]) timber(g, x, top, 10, 412 - top);
  timber(g, -4, top, w + 8, 12);
  soffit(g, -2, w + 2, top + 12, 6);
  boardV(g, a - 32, top + 20, 22, 74, 'pine');
  // First storey (behind the row's walkway): plaster in a timber frame, paired paper windows with blinds.
  const s0 = SHOP - ST;
  const n0 = 3;
  plaster(g, 0, s0, w, SHOP, r);
  const bw = w / n0;
  for (let k = 0; k < n0; k++) {
    shoji(g, bw * k + 18, s0 + 16, bw - 36, 46, k !== 1, r);
    if (k !== 0) sudare(g, bw * k + 18, s0 + 16, bw - 36, 16 + r() * 16);
  }
  outlined(g, vf(g, SHOP - 22, SHOP, W.tim[0], W.tim[2]), () => g.rect(0, SHOP - 22, w, 22), 1);
  for (const x of [0, ...posts(w, n0, 8), w - 8]) timber(g, x, s0, 8, ST);
  timber(g, 0, s0, w, 6);
  // Second storey: a glass gallery the full width.
  const s1 = SHOP - ST * 2;
  plaster(g, 0, s1, w, s0, r);
  glassDoors(g, 14, s1 + 12, w - 28, 54, true, r, { curtain: ['#9a4a34', '#62281a'] });
  for (const x of [0, w / 2 - 4, w - 8]) timber(g, x, s1, 8, ST);
  gallery(g, 2, w - 2, s0 - 2, r, { posts: 4 });
  pot(g, w * 0.18, s0 - 4, r);
  pot(g, w * 0.78, s0 - 4, r, true);
  // Third storey: a shorter gallery in the middle, plaster wings either side with a pine each.
  const s2 = SHOP - ST * 3;
  plaster(g, 0, s2, w, s1, r);
  const g0 = w * 0.24;
  const g1 = w * 0.76;
  glassDoors(g, g0 + 8, s2 + 12, g1 - g0 - 16, 54, r() < 0.7, r, { curtain: ['#e2d6bc', '#b0a080'] });
  for (const cx of [g0 / 2, w - g0 / 2]) {
    outlined(g, 'rgba(0,0,0,0)', () => g.rect(cx - 30, s2 + 14, 60, 52), 0.8);
    pineRelief(g, cx, s2 + 42, 1.6);
  }
  for (const x of [0, g0 - 4, g1 - 4, w - 8]) timber(g, x, s2, 8, ST);
  eave(g, 0, w, s1 + 2, { ov: 10, tile: 11, shade: 0 });
  gallery(g, g0, g1, s1 - 2, r, { posts: 3 });
  // Fourth storey: under the roof, low lattice windows.
  const s3 = SHOP - ST * 4;
  plaster(g, 0, s3, w, s2, r);
  for (let k = 0; k < 4; k++) koshi(g, w * (0.08 + k * 0.23), s3 + 30, w * (0.08 + k * 0.23) + w * 0.16, s3 + 62, r, { lit: k !== 2 });
  for (const x of [0, w - 8]) timber(g, x, s3, 8, ST);
  timber(g, 0, s2 - 6, w, 6);
  eave(g, 0, w, s2 + 2, { ov: 10, tile: 11, shade: 26 });
  // The roof: a slope, a small gable left of the middle, the bath's vent on the ridge to the right.
  const base = s3;
  // The vent first, so the slope's front stands before its feet.
  const vx = w * 0.72;
  const vy = base - 44;
  outlined(g, vf(g, vy - 26, vy, '#3a2a1c', '#1a120a'), () => g.rect(vx - 20, vy - 24, 40, 26), 1.2);
  for (let x = vx - 16; x < vx + 16; x += 5) {
    g.fillStyle = 'rgba(255,190,110,.35)';
    g.fillRect(x, vy - 20, 2.4, 18);
  }
  outlined(g, vf(g, vy - 40, vy - 22, TILE[0], TILE[2]), () => {
    g.moveTo(vx - 32, vy - 20);
    g.quadraticCurveTo(vx - 22, vy - 24, vx - 18, vy - 38);
    g.lineTo(vx + 18, vy - 38);
    g.quadraticCurveTo(vx + 22, vy - 24, vx + 32, vy - 20);
    g.closePath();
  }, 1.3);
  hiraRoof(g, 0, w, base, 46, r, { ov: 20 });
  gable(g, w * 0.16, w * 0.5, base - 18, 54, r, { ov: 12, inside: () => pineRelief(g, w * 0.33, base - 40, 1) });
}

function paintShut(g, h, r) {
  const { w } = h;
  const top = SHOP;
  footing(g, w, r);
  // The shop storey: a dim, emptied inside where the rain doors will slide across (town.js times them), a board wall at the right.
  const a = w * 0.7;
  g.fillStyle = vf(g, top, 412, '#1e1812', '#2c2218', '#18120c');
  g.fillRect(0, top, a, 412 - top);
  g.fillStyle = 'rgba(0,0,0,.4)';
  for (const y of [top + 30, top + 56]) g.fillRect(6, y, a - 12, 2.4);
  for (let x = 14; x < a - 16; x += 24 + r() * 20) {
    g.fillStyle = 'rgba(90,70,50,.35)';
    g.fillRect(x, top + 22, 8, 8);
  }
  boards(g, a, top, w, 411, r, GREY);
  // The rain doors' box at the opening's left, their track along the top.
  outlined(g, vf(g, top, 411, '#5e5c56', '#2e2d2a'), () => g.rect(-8, top + 4, 14, 407 - top), 1.2);
  for (const x of [0, a - 4, w - 10]) timber(g, x, top, 10, 412 - top, GREY);
  timber(g, -4, top, w + 8, 12, GREY);
  soffit(g, -2, w + 2, top + 12, 6);
  // First storey: rain doors drawn shut along it.
  const s0 = SHOP - ST;
  boards(g, 0, s0, w, SHOP, r, GREY);
  amado(g, 8, w - 26, s0 + 14, SHOP - 22, r);
  outlined(g, vf(g, s0 + 10, SHOP - 18, '#5a5852', '#2e2c28'), () => g.rect(w - 26, s0 + 10, 20, ST - 28), 1.2);
  outlined(g, vf(g, SHOP - 22, SHOP, GREY[0], GREY[2]), () => g.rect(0, SHOP - 22, w, 22), 1);
  for (const x of [0, w - 8]) timber(g, x, s0, 8, ST, GREY);
  // Second storey: torn paper, one leaf off its track, dark.
  const s1 = SHOP - ST * 2;
  boards(g, 0, s1, w, s0, r, GREY);
  shoji(g, 16, s1 + 16, w * 0.4, 50, false, r, { torn: true, cold: true });
  g.save();
  g.translate(w * 0.56, s1 + 16);
  g.rotate(0.05);
  shoji(g, 0, 0, w * 0.34, 52, false, r, { torn: true, cold: true });
  g.restore();
  for (const x of [0, w / 2 - 4, w - 8]) timber(g, x, s1, 8, ST, GREY);
  eave(g, 0, w, s0 + 2, { ov: 10, tile: 11, shade: 24 });
  // Third storey: boards, a clay-barred window dark.
  const s2 = SHOP - ST * 3;
  boards(g, 0, s2, w, s1, r, GREY);
  g.fillStyle = vf(g, s2 + 30, s2 + 54, '#24221e', '#141210');
  g.beginPath();
  g.roundRect(w / 2 - 34, s2 + 30, 68, 24, 4);
  g.fill();
  for (let bx = w / 2 - 32; bx < w / 2 + 30; bx += 10) {
    g.fillStyle = GREY[1];
    g.fillRect(bx, s2 + 28, 6, 28);
  }
  for (const x of [0, w - 8]) timber(g, x, s2, 8, ST, GREY);
  eave(g, 0, w, s1 + 2, { ov: 10, tile: 11, shade: 24 });
  // A bamboo gutter come loose, hanging at a slant from the roof's eave.
  const base = s2;
  hiraRoof(g, 0, w, base, 38, r, { ov: 16, old: true });
  ln(g, INK, 5, w * 0.1, base + 10, w * 0.62, base + 22);
  ln(g, '#4e5236', 3, w * 0.1, base + 10, w * 0.62, base + 22);
  ln(g, 'rgba(200,210,170,.18)', 1, w * 0.1, base + 9, w * 0.62, base + 21);
  ln(g, '#2a2a26', 1, w * 0.36, base + 4, w * 0.36, base + 16);
  // Ivy up the left corner from the lane.
  for (let k = 0; k < 70; k++) {
    const t = r();
    const y = 412 - t * 230;
    const x = 4 + r() * (30 - t * 18) + Math.sin(t * 9) * 6;
    blob(g, r() < 0.5 ? '#1e3424' : '#2c4a30', x, y, 3.4 + r() * 2, 2.6 + r(), r() * 3);
    if (r() < 0.25) blob(g, 'rgba(140,170,120,.35)', x - 1, y - 1, 1.6, 0.9);
  }
  ln(g, 'rgba(40,30,20,.7)', 1.2, 10, 412, 14, 330, 8, 260, 16, 190);
}

// ---------- The sprite ----------

function paintHouse(g, h) {
  const look = lookOf(h);
  const r = seeded(9700 + h.x);
  const plast = look === 'sweets' ? vf(g, -140, 330, '#8e897c', '#b8b09c', '#d6ccb2') : vf(g, -260, 330, '#6e6a60', '#9a9384', '#c4baa2');
  W = {
    wall: look === 'shut' ? vf(g, -40, 330, '#3e3c38', '#55524a') : plast,
    tim: look === 'shut' ? GREY : TIM,
    lights: [],
    darks: [],
    door: null,
  };
  if (look === 'tall') paintTall(g, h, r);
  else if (look === 'sweets') paintSweets(g, h, r);
  else if (look === 'glass') paintGlass(g, h, r);
  else paintShut(g, h, r);
}

const boxOf = (h) => {
  const look = lookOf(h);
  const base = SHOP - ST * h.floors;
  const up = look === 'tall' ? 110 : look === 'sweets' ? 160 : look === 'glass' ? 100 : 70;
  return [-90, base - up, h.w + 180, 436 - (base - up)];
};
export const onsenHouse = (h) => sprite(`tons|${h.x}`, boxOf(h), (g) => paintHouse(g, h));

// Lit windows [x, y, w, h] in the house's own x and street-at-420 y, and the open door, read off the same painter.
const plans = new Map();
function planOf(h) {
  let p = plans.get(h.x);
  if (!p) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    reliefStart();
    paintHouse(c.getContext('2d'), h);
    p = { relief: reliefEnd(), lights: W.lights, door: W.door, darks: W.darks };
    plans.set(h.x, p);
  }
  return p;
}
export const onsenRelief = (h) => planOf(h).relief;
export const onsenLights = (h) => planOf(h).lights;

// The eave lanterns town.js swings (its `lanterns`): a pair at an inn's door, one at the sweets shop, dark ones at the shut house.
export function onsenLanterns(h, y) {
  const look = lookOf(h);
  const at = (u, o = {}) => ({ x: h.x + h.w * u, y, pale: false, red: false, dark: false, glow: true, back: true, ...o });
  if (look === 'tall') return [at(0.25, { red: true }), at(0.75, { red: true })];
  if (look === 'glass') return [at(0.58, { pale: true }), at(0.95, { pale: true })];
  if (look === 'sweets') return [at(0.37, { pale: true })];
  return [at(0.35, { dark: true, glow: false })];
}
// The glass inn's bath vent breathes (town.js `steam`).
export const onsenSteam = (h) => (lookOf(h) === 'glass' ? [[h.x + h.w * 0.72, SHOP - ST * h.floors - 86 + h.dy]] : []);

// A side running back from the street (town.js `sideSprite`): the house's material, its storeys and eaves, darker toward the back.
export function paintOnsenSide(g, h, side, D, top) {
  const look = lookOf(h);
  const r = seeded(9900 + h.x);
  W = { wall: look === 'shut' ? vf(g, top, 420, '#3a3834', '#4e4b44') : vf(g, -200, 330, '#646056', '#8a8476', '#ada48e'), tim: look === 'shut' ? GREY : TIM, lights: [], door: null };
  if (look === 'tall' || look === 'shut') boards(g, 0, top, D, 422, r);
  else plaster(g, 0, top, D, 422, r);
  for (let s = 0; s <= h.floors; s++) {
    const y0 = SHOP - ST * s;
    timber(g, 0, y0 - 6, D, 6);
  }
  for (const x of [0, D * 0.5, D - 6]) timber(g, x, top + 8, 6, 412 - top - 8);
  if (look === 'tall') for (let s = 1; s < h.floors; s++) shoji(g, D * 0.14, SHOP - ST * s - 66, D * 0.3, 38, r() < 0.6, r, { knee: false });
  footing(g, D, r);
  for (let s = 1; s <= h.floors; s++) eave(g, 0, D, SHOP - ST * s + (s === h.floors ? 2 : 0), { ov: 0, tile: 10, lift: 0, shade: 22 });
  const fade = g.createLinearGradient(0, 0, D, 0);
  fade.addColorStop(0, `rgba(8,10,22,${side === 'R' ? 0.1 : 0.32})`);
  fade.addColorStop(1, `rgba(8,10,22,${side === 'R' ? 0.48 : 0.64})`);
  g.fillStyle = fade;
  g.fillRect(0, top, D, 422 - top);
}

// ---------- What moves (per frame, over the sprite, on the house's plane) ----------

const hsh = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const curtainSprite = (h) =>
  sprite(`tonsn|${h.x}`, [-4, -2, (planOf(h).door?.[1] ?? 80) + 8, 48], (g) => {
    const look = lookOf(h);
    const c = look === 'tall' ? AI : look === 'sweets' ? SHIBU : CHA;
    const w = planOf(h).door?.[1] ?? 80;
    const len = look === 'sweets' ? 24 : 40;
    const n = look === 'sweets' ? 4 : 3;
    const pw = w / n;
    for (let k = 0; k < n; k++) {
      outlined(g, vf(g, 0, len, c[0], c[1]), () => g.rect(k * pw + 0.6, 2, pw - 1.2, len), 1);
      g.fillStyle = 'rgba(255,255,255,.06)';
      g.fillRect(k * pw + 2, 3, 1.2, len - 2);
    }
    outlined(g, '#2a1a10', () => g.rect(-2, 0, w + 4, 3.4), 0.8);
    const kind = look === 'tall' ? 'yu' : look === 'sweets' ? 'plum' : 'pine';
    crest(g, kind, w / 2, len * 0.5 + 2, Math.min(9, len * 0.28), 'rgba(240,232,214,.88)');
  });
const rabbitSign = () =>
  sprite('tonsrab', [-24, -4, 48, 46], (g) => {
    ln(g, '#2a1a10', 1.2, -8, 0, -8, 8);
    ln(g, '#2a1a10', 1.2, 8, 0, 8, 8);
    // A rabbit cut from a board, gilded on its edge, a mallet on its shoulder.
    outlined(g, vf(g, 8, 40, '#5a3a22', '#2a180c'), () => {
      g.ellipse(0, 28, 12, 11, 0, 0, Math.PI * 2);
      g.moveTo(10, 16);
      g.ellipse(5, 16, 7, 6, 0, 0, Math.PI * 2);
    }, 1.3);
    for (const a of [-0.3, 0.1]) outlined(g, '#4a3020', () => g.ellipse(3 + a * 14, 6, 2.4, 7, a, 0, Math.PI * 2), 1);
    g.strokeStyle = '#c9a65a';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, 28, 9, 8, 0, 0, Math.PI * 2);
    g.stroke();
    blob(g, '#c9a65a', 8, 15, 1, 1);
  });
const brush = new Map();
const woke = new Map();
const warmSprite = () =>
  sprite('tonswarm', [0, 0, 40, 30], (g) => {
    const p = g.createRadialGradient(18, 20, 2, 20, 15, 26);
    p.addColorStop(0, 'rgb(240,190,110)');
    p.addColorStop(0.6, 'rgb(190,120,50)');
    p.addColorStop(1, 'rgb(110,60,20)');
    g.fillStyle = p;
    g.fillRect(0, 0, 40, 30);
  });
export function drawOnsenLife(g, h, now, seen) {
  const look = lookOf(h);
  const plan = planOf(h);
  // The curtain at the door swings when you brush past it.
  if (look !== 'shut' && plan.door) {
    const [x0, w] = plan.door;
    const k = h.x;
    if (seen && seen.moving && Math.abs(seen.y - 420 - h.dy) < 40 && seen.x > h.x + x0 && seen.x < h.x + x0 + w && now - (brush.get(k) ?? -1e9) > 900) brush.set(k, now);
    const a = now - (brush.get(k) ?? -1e9);
    const swing = (a < 2000 ? Math.sin(a / 110) * Math.exp(-a / 600) * 0.3 : 0) + Math.sin(now * 0.0011 + h.x) * 0.015;
    g.save();
    g.translate(h.x + x0, SHOP + 12 + h.dy);
    g.transform(1, 0, swing, 1, 0, 0);
    stamp(g, curtainSprite(h));
    g.restore();
  }
  // The rabbit board swings on its bracket at the sweets shop's corner.
  if (look === 'sweets') {
    const bx = h.x + h.w * 0.4 - 2;
    const by = SHOP + 14 + h.dy;
    timber2(g, bx - 18, by - 6, 22, 3.4);
    const a = now - (brush.get(h.x) ?? -1e9);
    g.save();
    g.translate(bx - 8, by - 2);
    g.rotate(Math.sin(now * 0.0016 + h.x) * 0.06 + (a < 2400 ? Math.sin(a / 160) * Math.exp(-a / 700) * 0.4 : 0));
    stamp(g, rabbitSign());
    g.restore();
  }
  // Now and then a lamp in one room goes out for a while and comes back.
  const papers = plan.lights.filter((l) => l[1] < SHOP);
  if (papers.length && look !== 'shut') {
    const period = 21000 + hsh(h.x * 5) * 15000;
    const u = ((now + hsh(h.x * 9) * period) % period) / period;
    if (u < 0.3) {
      const [cx, cy, w, ph] = papers[Math.floor(hsh(h.x * 11 + Math.floor(now / period)) * papers.length)];
      const k = Math.min(1, u / 0.03, (0.3 - u) / 0.04);
      g.fillStyle = `rgba(28,22,18,${(0.7 * k).toFixed(3)})`;
      g.fillRect(h.x + cx - w / 2, cy - ph / 2 + h.dy, w, ph);
    }
  }
  // On the tall inn, a dark room's lamp is lit when you land on its deck (someone inside heard you), and put out a while after you go.
  if (look === 'tall' && plan.darks.length) {
    let st = woke.get(h.x);
    if (!st) woke.set(h.x, (st = plan.darks.map(() => ({ on: -1e9, off: -1e9 }))));
    const warm = warmSprite();
    plan.darks.forEach(([x, y, w, hh, i], k) => {
      const deck = (i === 0 ? SHOP : SHOP - ST * i - 20) + h.dy;
      const here = seen && Math.abs(seen.y - deck) < 6 && seen.x > h.x - 6 && seen.x < h.x + h.w + 6;
      const o = st[k];
      if (here) {
        if (now > o.off) o.on = now;
        o.off = now + 9000;
      }
      const a = Math.min(1, Math.max(0, (now - o.on - 500) / 700)) * Math.min(1, Math.max(0, (o.off - now) / 1200));
      if (a <= 0) return;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = a * 0.62;
      g.drawImage(warm, h.x + x, y + h.dy, w, hh);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    });
  }
  // A wind chime on the tall inn's third deck: it sways always, more when you're on the deck under it.
  if (look === 'tall') {
    const cx = h.x + h.w * 0.36;
    const cy = SHOP - ST * 3 + 12 + h.dy;
    const near = seen && Math.abs(seen.x - cx) < 60 && Math.abs(seen.y - (cy + 70)) < 60;
    const sw = Math.sin(now * (near ? 0.006 : 0.0022) + h.x) * (near ? 0.35 : 0.12);
    g.save();
    g.translate(cx, cy);
    g.rotate(sw);
    ln(g, '#1a120c', 0.8, 0, 0, 0, 6);
    outlined(g, 'rgba(210,230,240,.85)', () => {
      g.moveTo(-5, 12);
      g.quadraticCurveTo(-5, 5, 0, 5);
      g.quadraticCurveTo(5, 5, 5, 12);
      g.closePath();
    }, 0.9);
    ln(g, '#1a120c', 0.6, 0, 12, 0, 20);
    g.rotate(sw * 0.8);
    outlined(g, '#f0e8d2', () => g.rect(-2.5, 20, 5, 9), 0.6);
    g.restore();
  }
}
function timber2(g, x, y, w, h) {
  outlined(g, vf(g, y, y + h, TIM[0], TIM[2]), () => g.rect(x, y, w, h), 1);
}

// The shut house's rain doors sliding across its shop as you come (p 0-1, town.js's timing): leaf after leaf out of their box.
const leafSprite = () =>
  sprite('tonsleaf', [0, 0, 34, 94], (g) => {
    W = { wall: '#444', tim: GREY, lights: [], door: null };
    const r = seeded(77);
    boards(g, 0, 0, 34, 94, r, GREY, false);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(0, 0, 1.4, 94);
    g.fillRect(32.6, 0, 1.4, 94);
    for (const y of [31, 62]) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(0, y, 34, 1.2);
    }
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, 33, 93);
  });
export function drawOnsenShut(g, h, p) {
  if (p <= 0) return;
  const open = h.w * 0.7;
  const n = Math.ceil((open - 6) / 34);
  const leaf = leafSprite();
  for (let k = n - 1; k >= 0; k--) {
    // Leaf k travels from the box (x 0) to its place; each starts as the one before has gone a leaf's width.
    const u = Math.max(0, Math.min(1, p * (n + 1) - (n - 1 - k)));
    if (u <= 0) continue;
    const x = 6 + k * 34 * u;
    stamp(g, leaf, h.x + x - 6 * (1 - u), SHOP + 17 + h.dy);
  }
}

// ---------- The street: gas lamps (Ginzan's) at the back of the floor ----------

export const ONSEN_LAMPS = [7166, 7872];
const lampSprite = () =>
  sprite('tonslamp', [-14, -116, 28, 118], (g) => {
    // A cast-iron post on a stone foot, an arm, a four-sided glass lantern with a little roof.
    outlined(g, vf(g, -6, 0, '#7a7874', '#4a4a4c'), () => g.rect(-8, -6, 16, 6), 1.1);
    outlined(g, hf(g, -3, 3, '#2a2c30', '#4a4e56', '#16181c'), () => g.rect(-2.6, -86, 5.2, 80), 1.2);
    for (const y of [-80, -40, -14]) outlined(g, '#2a2c30', () => g.rect(-4.4, y, 8.8, 3), 0.9);
    outlined(g, vf(g, -108, -86, '#fff4cc', '#f2c070'), () => {
      g.moveTo(-7, -86);
      g.lineTo(7, -86);
      g.lineTo(9, -106);
      g.lineTo(-9, -106);
      g.closePath();
    }, 1.2);
    ln(g, 'rgba(40,30,20,.7)', 1, 0, -86, 0, -106);
    blob(g, 'rgba(255,255,240,.9)', 0, -96, 2.6, 3.4);
    outlined(g, vf(g, -116, -105, '#3a3e48', '#16181c'), () => {
      g.moveTo(-12, -105);
      g.lineTo(12, -105);
      g.lineTo(3, -114);
      g.lineTo(-3, -114);
      g.closePath();
    }, 1.2);
    blob(g, '#c9a65a', 0, -115, 1.8, 1.6);
  });
const lampGlow = () =>
  sprite('tonslampglow', [-60, -60, 120, 120], (g) => {
    const p = g.createRadialGradient(0, 0, 2, 0, 0, 58);
    p.addColorStop(0, 'rgba(255,214,140,.5)');
    p.addColorStop(0.3, 'rgba(255,180,100,.16)');
    p.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = p;
    g.fillRect(-60, -60, 120, 120);
  });
export function drawOnsenLamp(g, x, y, now) {
  stamp(g, lampSprite(), x, y);
  g.globalAlpha = 0.85 + Math.sin(now * 0.004 + x) * 0.05 + Math.sin(now * 0.013 + x * 3) * 0.03;
  stamp(g, lampGlow(), x, y - 96);
  g.globalAlpha = 1;
}
