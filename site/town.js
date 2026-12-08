// Area 15, Lantern Row's town (Adrian, Nov 8 second pass: "more more more bigger", as much life as possible, trees, plants, a market place,
// buildings tall enough that you don't look like a giant, and variety in them). docs/town.md has the plan.
// The town is drawn here; its floors, bridges, roofs and stair still come from art.js. Everything is stamped from sprites built once:
// a house is a shop storey, its storeys above and a roof, each cached by kind and width so houses share them.
// Live, per frame: the crowd, its animals, curtains that swing as you pass, shutters coming down at the empty end, lanterns swaying,
// leaves falling, steam, smoke, fireflies, and a front layer of branches and grass that slides past faster than the street.
// Every picture, place, count and reaction here is mine, unconfirmed.
import { GOLD, INK, outlined, sprite, stamp, folkSprite } from './heroes.js';
import { play } from './audio.js';
import { drawTownGround } from './townground.js';
import { BANNER_TOP, LAVA_Y, NOREN, clanClothSprite, clanPoleSprite, clanSignSprite, norenMark, shopGoods, tiledRoof, townLanternSprite, townRoofSprite, townShoji, townStairSprite, upstairs } from './art.js';

// The shop storey's top: 110 over the street, three people high. Each storey above it is 90.
export const GROUND = 310;
const STOREY = 90;
// The storehouse at the end keeps the old, squat proportions: its walkway is the way up to the roofs.
const KURA_TOP = 255;
// The back row slides at 55% of the camera's speed, the front layer 28% faster than the street.
const BACK_P = 0.45;
const FRONT_P = 0.28;
const BACK_TILE = 640;
// Their board at the foot of the valley stair, and their banners on its terraces [x, feet]. Mine, unconfirmed: the spots.
const CLAN_SIGN = 12950;
const CLAN_BANNERS = [[13130, 370], [13390, 320], [13630, 270], [13745, 270]];

const LAC = ['#4a3528', '#2a1c14', '#120b07'];
const TRIM = '#c9a24a';
const TILE = ['#3e4553', '#20252e', '#0c0f14'];
const PLASTER = ['#8e8776', '#5e584b', '#36322a'];
const WHITE = ['#cfc9b8', '#9c9584', '#5e5a4e'];
const BOARD = ['#3e3024', '#261c14', '#120c08'];
const LIT = ['#ffe6a8', '#f0b65e', '#b07028'];
const NIGHT = '#0b1424';
const LEAF = { ginkgo: '#e0b040', maple: '#b8642e', cherry: '#f2c4cc', plum: '#efe6d2' };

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
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// A seed from a sprite's key, so two houses with the same key look the same and share one sprite.
const seedOf = (key) => {
  let n = 7;
  for (let i = 0; i < key.length; i++) n = (n * 31 + key.charCodeAt(i)) % 2147483000;
  return n + 1;
};

// Far things at one backing pixel per world unit, whatever the screen: they're dark and soft anyway, and big.
const lowCache = new Map();
function lowSprite(key, box, paint) {
  let c = lowCache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(box[2]);
    c.height = Math.ceil(box[3]);
    const g = c.getContext('2d');
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    lowCache.set(key, c);
  }
  return c;
}

// ---------- The houses ----------

const storeyTop = (h, i) => (h.kind === 'kura' ? KURA_TOP : GROUND - STOREY * (i + 1));
const roofAt = (h) => (h.kind === 'kura' ? KURA_TOP : GROUND - STOREY * h.floors);
const shopTop = (h) => (h.kind === 'kura' ? 345 : GROUND);

// The tile skirt over each joint: the shop's eave, and one between every two storeys.
function eaveStrip(g, w, y) {
  g.fillStyle = vf(g, y, y + 11, TILE[0], TILE[2]);
  g.beginPath();
  g.moveTo(-2, y);
  g.lineTo(w + 2, y);
  g.lineTo(w + 13, y + 11);
  g.lineTo(-13, y + 11);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.4)';
  for (let x = -8; x < w + 8; x += 7) g.fillRect(x, y + 1, 1.2, 9);
  g.fillStyle = 'rgba(190,200,215,.14)';
  g.fillRect(-2, y, w + 4, 1.2);
  g.fillStyle = INK;
  g.fillRect(-13, y + 10, w + 26, 2.4);
  g.fillStyle = TILE[2];
  for (let x = -10; x < w + 12; x += 7) {
    g.beginPath();
    g.arc(x, y + 11.5, 2.4, 0, Math.PI * 2);
    g.fill();
  }
}

function post(g, x, y0, y1, w = 7) {
  outlined(g, hf(g, x, x + w, LAC[0], LAC[2]), () => g.rect(x, y0, w, y1 - y0), 1.4);
}

// A pot by a door or on a balcony: a little pine, a fern, or flowers in cream.
function pot(g, x, y, r) {
  const kind = Math.floor(r() * 3);
  outlined(g, vf(g, y - 10, y, '#6a5a4a', '#2a221a'), () => {
    g.moveTo(x - 6, y - 10);
    g.lineTo(x + 6, y - 10);
    g.lineTo(x + 4.4, y);
    g.lineTo(x - 4.4, y);
    g.closePath();
  }, 1.2);
  if (kind === 0) {
    ln(g, '#3a2a1a', 1.6, x, y - 10, x - 2, y - 18, x + 3, y - 24);
    for (const [dx, dy, s] of [[-5, -18, 6], [4, -24, 5], [0, -28, 4]]) blob(g, '#24402c', x + dx, y + dy, s, 2.6);
  } else if (kind === 1) {
    g.strokeStyle = '#3e5a34';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let k = -2; k <= 2; k++) {
      g.moveTo(x, y - 10);
      g.quadraticCurveTo(x + k * 3, y - 20, x + k * 6, y - 16 - Math.abs(k));
    }
    g.stroke();
  } else {
    for (let k = 0; k < 5; k++) blob(g, '#2e5a30', x - 5 + k * 2.6, y - 13 - (k % 2) * 2, 2.6, 2);
    const c = BLOOMS[Math.floor(r() * BLOOMS.length)];
    for (let k = 0; k < 4; k++) blob(g, k === 1 ? '#f6eedc' : c, x - 5 + k * 3.4, y - 16 - (k % 2) * 3, 2, 2);
  }
}

// A box of plants under a window.
function windowBox(g, x, y, w, r) {
  outlined(g, vf(g, y, y + 6, LAC[0], LAC[2]), () => g.rect(x, y, w, 6), 1);
  blooms(g, r, x + 1, y, w - 2, Math.round(w / 5));
  // Some trail down the front.
  for (let k = 0; k < w / 14; k++) {
    const tx = x + 3 + r() * (w - 6);
    ln(g, '#2e5a30', 1, tx, y + 4, tx + (r() - 0.5) * 4, y + 10 + r() * 8);
  }
}

// A paper blind half down over a window.
function sudare(g, x, y, w, h) {
  outlined(g, vf(g, y, y + h, '#b89a64', '#7a6440'), () => g.rect(x, y, w, h), 1);
  g.fillStyle = 'rgba(40,26,10,.4)';
  for (let k = y + 3; k < y + h; k += 3) g.fillRect(x + 1, k, w - 2, 0.8);
  ln(g, TRIM, 0.8, x + w / 2, y + h, x + w / 2, y + h + 4);
}

// A guest kneeling behind the paper: only a shadow.
function guestShadow(g, x, y) {
  g.fillStyle = 'rgba(60,32,12,.45)';
  g.beginPath();
  g.ellipse(x, y + 30, 8, 12, 0, 0, Math.PI * 2);
  g.ellipse(x, y + 14, 5.4, 5.4, 0, 0, Math.PI * 2);
  g.fill();
}

// Balconies: lit paper behind a lacquered railing, lanterns along the top, a pot or two.
function balcony(g, w, r, inn) {
  const bays = Math.max(2, Math.round(w / 100));
  const bw = (w - 16) / bays;
  for (let k = 0; k < bays; k++) {
    const x = 8 + k * bw + 4;
    const lit = r() < 0.78;
    townShoji(g, x, 12, bw - 8, 52, lit);
    if (inn && lit && r() < 0.45) guestShadow(g, x + (bw - 8) * (0.3 + r() * 0.4), 14);
    if (r() < 0.35) sudare(g, x, 12, bw - 8, 16 + r() * 22);
  }
  for (let k = 0; k <= bays; k++) stamp(g, townLanternSprite(k % 2 === 0), 8 + k * bw, 2);
  // The floor juts out, then the railing.
  outlined(g, vf(g, 70, 76, LAC[0], LAC[2]), () => g.rect(-6, 70, w + 12, 6), 1.4);
  for (const y of [54, 62]) outlined(g, LAC[1], () => g.rect(-4, y, w + 8, 3), 1);
  for (let x = -2; x <= w + 2; x += Math.max(32, w / Math.round(w / 40))) {
    outlined(g, LAC[2], () => g.rect(x - 2, 50, 4, 20), 1);
    outlined(g, TRIM, () => g.arc(x, 49, 2.4, 0, Math.PI * 2), 0.8);
  }
  for (let k = 0; k < 2; k++) if (r() < 0.6) pot(g, 20 + r() * (w - 40), 70, r);
  // Laundry over the rail of a merchant's home; never an inn's.
  if (!inn && r() < 0.3) {
    // Laundry over the rail.
    for (let x = 16; x < w - 20; x += 24 + r() * 20) outlined(g, ['#e6dfcc', '#c8c0ac', '#3d5d86', '#a8643e'][Math.floor(r() * 4)], () => g.rect(x, 56, 14 + r() * 6, 16 + r() * 8), 1);
  }
}

// The theatre's banners down its front: muted cloth, a gold mark, no writing.
function banners(g, w, r) {
  const cloth = ['indigo', 'red', 'saffron', 'teal', 'red'];
  const marks = ['ring', 'wave', 'diamond', 'leaf', 'stripe', 'dots'];
  for (let x = 12, k = 0; x < w - 30; x += 58, k++) {
    const c = cloth[(k + Math.floor(r() * 2)) % cloth.length];
    ln(g, LAC[2], 2, x - 4, 4, x + 30, 4);
    outlined(g, dyeFill(g, c, 6, 84), () => g.rect(x, 6, 24, 76), 1.2);
    g.fillStyle = DYE.cream[0];
    g.fillRect(x + 1, 7, 22, 4);
    norenMark(g, marks[(k * 7) % marks.length], x + 12, 26);
    g.fillStyle = 'rgba(255,240,200,.12)';
    g.fillRect(x + 1, 7, 1.4, 74);
  }
  for (let x = 30; x < w - 10; x += 58) stamp(g, townLanternSprite(true), x + 10, 0);
}

// ---------- Colour (Nov 9, Adrian: "make it look alive and colorful", banners, icons, flowers, tents) ----------
// The wood stays dark lacquer (his Nov 7 call); the colour is on cloth, paper, flowers and goods. Deep, lantern-lit colours, never purple
// (that's VI's). Every colour, icon and placement here is mine, unconfirmed.

// Each dye: lit side, shadow side.
const DYE = {
  red: ['#c4442e', '#6e2016'],
  persimmon: ['#e27c36', '#8a4216'],
  saffron: ['#ebb53c', '#8e6414'],
  cream: ['#f2e6c6', '#a89a78'],
  indigo: ['#3a62aa', '#1a2c58'],
  teal: ['#33928a', '#14484a'],
  moss: ['#6e9e40', '#34501c'],
  rose: ['#e07488', '#8a3444'],
  sky: ['#62a6dc', '#2a5a86'],
};
const BRIGHT = ['red', 'saffron', 'teal', 'cream', 'rose', 'indigo', 'persimmon', 'moss', 'sky'];
const BLOOMS = ['#e8503c', '#f292a8', '#f2c444', '#f6eedc', '#6eaee6', '#ee8c3c', '#e8503c', '#f292a8'];
const dyeFill = (g, c, y0, y1) => vf(g, y0, y1, DYE[c][0], DYE[c][1]);

// Every shop's colour and the picture on its signs. Fish, sweets and the potter have a striped awning instead of a curtain.
const SHOPS = {
  noodle: { c: 'red', icon: 'bowl' },
  fish: { c: 'indigo', icon: 'fish', awning: 'indigo' },
  lantern: { c: 'saffron', icon: 'lantern' },
  tea: { c: 'moss', icon: 'cup' },
  dye: { c: 'teal', icon: 'robe' },
  sweets: { c: 'rose', icon: 'dango', awning: 'rose' },
  pottery: { c: 'persimmon', icon: 'vase', awning: 'persimmon' },
  blade: { c: 'indigo', icon: 'blade' },
  bath: { c: 'sky', icon: 'steam' },
  inn: { c: 'red', icon: 'house' },
  brewery: { c: 'indigo', icon: 'bottle' },
  theatre: { c: 'red', icon: 'fan' },
};
// Eating and drinking places hang red lanterns.
const RED_SHOPS = new Set(['noodle', 'fish', 'sweets', 'brewery', 'inn', 'theatre']);

// What a shop sells, painted plain: no writing. Centred on x, y; s is its half-size; ink the picture, bg what it's painted on.
function shopIcon(g, kind, x, y, s, ink, bg) {
  g.save();
  g.translate(x, y);
  g.scale(s / 10, s / 10);
  g.fillStyle = ink;
  g.strokeStyle = ink;
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const fill = (path) => {
    g.beginPath();
    path();
    g.fill();
  };
  const line = (path) => {
    g.beginPath();
    path();
    g.stroke();
  };
  if (kind === 'bowl') {
    fill(() => {
      g.moveTo(-9, 0);
      g.lineTo(9, 0);
      g.quadraticCurveTo(8, 9, 0, 9);
      g.quadraticCurveTo(-8, 9, -9, 0);
    });
    line(() => {
      g.moveTo(1, -1);
      g.lineTo(9, -10);
      g.moveTo(4, -1);
      g.lineTo(11, -8);
      g.moveTo(-5, -3);
      g.quadraticCurveTo(-7, -6, -4, -9);
      g.moveTo(-1, -3);
      g.quadraticCurveTo(-3, -6, 0, -9);
    });
  } else if (kind === 'fish') {
    fill(() => {
      g.ellipse(-2, 0, 8, 4.6, 0, 0, Math.PI * 2);
      g.moveTo(5, 0);
      g.lineTo(11, -6);
      g.lineTo(10, 0);
      g.lineTo(11, 6);
      g.closePath();
    });
    g.fillStyle = bg;
    fill(() => g.arc(-6.4, -1, 1.3, 0, Math.PI * 2));
  } else if (kind === 'lantern') {
    fill(() => g.ellipse(0, 1, 6.4, 8, 0, 0, Math.PI * 2));
    fill(() => {
      g.rect(-4, -9, 8, 2.6);
      g.rect(-4, 8, 8, 2.6);
    });
    g.strokeStyle = bg;
    g.lineWidth = 1;
    line(() => {
      for (const d of [-3, 1, 5]) {
        g.moveTo(-5.4, d);
        g.lineTo(5.4, d);
      }
    });
  } else if (kind === 'cup') {
    fill(() => {
      g.moveTo(-7, -2);
      g.lineTo(7, -2);
      g.lineTo(5, 9);
      g.lineTo(-5, 9);
      g.closePath();
    });
    line(() => {
      g.moveTo(-2, -5);
      g.quadraticCurveTo(-4, -8, -1, -11);
      g.moveTo(3, -5);
      g.quadraticCurveTo(1, -8, 4, -11);
    });
  } else if (kind === 'robe') {
    fill(() => {
      g.moveTo(-3, -9);
      g.lineTo(-11, -5);
      g.lineTo(-8, 0);
      g.lineTo(-5, -1);
      g.lineTo(-5, 10);
      g.lineTo(5, 10);
      g.lineTo(5, -1);
      g.lineTo(8, 0);
      g.lineTo(11, -5);
      g.lineTo(3, -9);
      g.closePath();
    });
    g.strokeStyle = bg;
    g.lineWidth = 1.2;
    line(() => {
      g.moveTo(-3, -9);
      g.lineTo(2, 0);
      g.moveTo(-5, 2);
      g.lineTo(5, 2);
    });
  } else if (kind === 'dango') {
    line(() => {
      g.moveTo(-1, 11);
      g.lineTo(1, -11);
    });
    for (const [d, a] of [[-6, 1], [0, 0.75], [6, 0.5]]) {
      g.globalAlpha = a;
      fill(() => g.arc(d * -0.12, d, 3.6, 0, Math.PI * 2));
    }
    g.globalAlpha = 1;
  } else if (kind === 'vase') {
    fill(() => {
      g.moveTo(-3, -10);
      g.lineTo(3, -10);
      g.lineTo(2.4, -6);
      g.quadraticCurveTo(9, -2, 6, 6);
      g.quadraticCurveTo(4, 10, 0, 10);
      g.quadraticCurveTo(-4, 10, -6, 6);
      g.quadraticCurveTo(-9, -2, -2.4, -6);
      g.closePath();
    });
    g.strokeStyle = bg;
    g.lineWidth = 1.2;
    line(() => {
      g.moveTo(-6, 1);
      g.quadraticCurveTo(0, 4, 6, 1);
    });
  } else if (kind === 'blade') {
    g.lineWidth = 2.6;
    line(() => {
      g.moveTo(-8, 9);
      g.quadraticCurveTo(0, 0, 9, -10);
    });
    g.lineWidth = 2.2;
    line(() => {
      g.moveTo(-8, 3);
      g.lineTo(-2, 9);
    });
  } else if (kind === 'steam') {
    fill(() => {
      g.moveTo(-9, 3);
      g.lineTo(9, 3);
      g.quadraticCurveTo(8, 10, 0, 10);
      g.quadraticCurveTo(-8, 10, -9, 3);
    });
    line(() => {
      for (const d of [-5, 0, 5]) {
        g.moveTo(d, 0);
        g.quadraticCurveTo(d - 3, -4, d, -6);
        g.quadraticCurveTo(d + 3, -8, d, -11);
      }
    });
  } else if (kind === 'house') {
    fill(() => {
      g.moveTo(-11, -1);
      g.lineTo(0, -10);
      g.lineTo(11, -1);
      g.closePath();
      g.rect(-7, -1, 14, 10);
    });
    g.fillStyle = bg;
    fill(() => g.rect(-2.4, 3, 4.8, 6));
  } else if (kind === 'bottle') {
    fill(() => {
      g.moveTo(-2, -11);
      g.lineTo(2, -11);
      g.lineTo(2, -6);
      g.quadraticCurveTo(8, -2, 7, 5);
      g.quadraticCurveTo(6, 10, 0, 10);
      g.quadraticCurveTo(-6, 10, -7, 5);
      g.quadraticCurveTo(-8, -2, -2, -6);
      g.closePath();
    });
    g.fillStyle = bg;
    fill(() => g.rect(-4, 0, 8, 4));
  } else if (kind === 'fan') {
    fill(() => {
      g.moveTo(0, 8);
      g.arc(0, 8, 13, Math.PI * 1.15, Math.PI * 1.85);
      g.closePath();
    });
    g.strokeStyle = bg;
    g.lineWidth = 0.9;
    line(() => {
      for (let a = 1.22; a < 1.82; a += 0.12) {
        g.moveTo(0, 8);
        g.lineTo(Math.cos(a * Math.PI) * 12, 8 + Math.sin(a * Math.PI) * 12);
      }
    });
  }
  g.restore();
}

// The board over a shop door: cream, a frame in the shop's colour, its picture, two gold studs.
function signboard(g, shop, cx, y, w, hgt) {
  const c = SHOPS[shop]?.c ?? 'red';
  outlined(g, dyeFill(g, c, y, y + hgt), () => g.roundRect(cx - w / 2, y, w, hgt, 3), 1.8);
  outlined(g, vf(g, y, y + hgt, DYE.cream[0], '#d8c8a0'), () => g.roundRect(cx - w / 2 + 4, y + 3, w - 8, hgt - 6, 2), 0.8);
  shopIcon(g, SHOPS[shop]?.icon ?? 'house', cx, y + hgt / 2, hgt * 0.36, DYE[c][1], DYE.cream[0]);
  for (const x of [cx - w / 2 + 9, cx + w / 2 - 9]) outlined(g, GOLD, () => g.arc(x, y + hgt / 2, 1.8, 0, Math.PI * 2), 0.6);
}

// Flowers: a clump of leaves and blooms of a few colours, `n` blooms over w.
function blooms(g, r, x, y, w, n, size = 1) {
  for (let k = 0; k < w / 3.4; k++) blob(g, r() < 0.5 ? '#2e5a30' : '#447a3a', x + r() * w, y - r() * 5 * size, 2.8 * size, 2 * size);
  for (let k = 0; k < n; k++) {
    const bx = x + 2 + r() * (w - 4);
    const by = y - 3 - r() * 6 * size;
    blob(g, 'rgba(0,0,0,.35)', bx + 0.6, by + 0.8, 2.2 * size, 2 * size);
    blob(g, BLOOMS[Math.floor(r() * BLOOMS.length)], bx, by, 2 * size, 1.8 * size);
  }
}

// A striped cloth band with a scalloped hem: stall roofs, shop awnings, tent hems. Stripes alternate a and cream.
function striped(g, x0, x1, y, hgt, a, b = 'cream', band = 11) {
  g.save();
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.lineTo(x1, y + hgt);
  for (let x = x1; x > x0 + 0.1; x -= band) g.quadraticCurveTo(x - band / 2, y + hgt + 7, Math.max(x0, x - band), y + hgt);
  g.closePath();
  g.save();
  g.clip();
  for (let x = x0, k = 0; x < x1; x += band, k++) {
    g.fillStyle = dyeFill(g, k % 2 ? b : a, y, y + hgt + 7);
    g.fillRect(x, y, band + 0.5, hgt + 8);
  }
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(x0, y + hgt - 2, x1 - x0, 9);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}

// A red paper lantern, for the places that eat and drink.
const redLanternSprite = () =>
  sprite('tchochinred', [-10, -2, 20, 32], (g) => {
    ln(g, INK, 1, 0, 0, 0, 5);
    outlined(g, hf(g, -8, 8, '#8a2416', '#ff8a5a', '#a83020'), () => g.ellipse(0, 16, 7.4, 10.4, 0, 0, Math.PI * 2), 1.3);
    g.strokeStyle = 'rgba(60,10,0,.4)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const y of [10, 14, 18, 22]) {
      const w = 7 * Math.sqrt(1 - ((y - 16) / 10.4) ** 2);
      g.moveTo(-w, y);
      g.lineTo(w, y);
    }
    g.stroke();
    blob(g, 'rgba(255,230,190,.35)', -2.4, 13, 1.6, 5);
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 4.4, 8.8, 2.6, 0.8), 1);
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 25.6, 8.8, 2.6, 0.8), 1);
  });
const lanternOf = (n) => (n.dark ? darkLanternSprite() : n.red ? redLanternSprite() : townLanternSprite(n.pale));

// A tall flag on a pole by a door or a stall, its picture near the top. The flag hangs apart from the pole so it can sway.
const NOBORI_H = 168;
const poleSprite = () =>
  sprite('tnpole', [-5, -NOBORI_H - 6, 30, NOBORI_H + 8], (g) => {
    outlined(g, '#2a1c12', () => g.rect(-1.6, -NOBORI_H, 3.2, NOBORI_H), 1);
    outlined(g, '#2a1c12', () => g.rect(-1, -NOBORI_H + 2, 24, 2.6), 0.8);
    outlined(g, GOLD, () => g.arc(0, -NOBORI_H - 1, 2.4, 0, Math.PI * 2), 0.6);
    outlined(g, '#5e5e5a', () => g.rect(-5, -4, 10, 4), 1);
  });
const flagSprite = (c, icon) =>
  sprite(`tnflag${c}${icon}`, [-2, -2, 26, 104], (g) => {
    outlined(g, dyeFill(g, c, 0, 98), () => g.rect(1, 0, 20, 98), 1.2);
    const edge = c === 'cream' ? 'red' : 'cream';
    g.fillStyle = DYE[edge][0];
    g.fillRect(1.6, 0.6, 18.8, 5);
    g.fillRect(1.6, 90, 18.8, 4);
    g.fillStyle = 'rgba(255,240,210,.18)';
    g.fillRect(2.4, 6, 1.4, 82);
    outlined(g, DYE[edge][0], () => g.arc(11, 24, 8.4, 0, Math.PI * 2), 0.8);
    shopIcon(g, icon, 11, 24, 6, DYE[c][1], DYE[edge][0]);
    // The rings that hold it to the pole.
    for (let y = 10; y < 92; y += 16) outlined(g, '#1a1410', () => g.arc(0, y, 1.6, 0, Math.PI * 2), 0.5);
  });

// A sign that hangs out over the street on an iron arm at the corner of a house, and swings when you pass under it.
const plaqueSprite = (shop) =>
  sprite(`tplaque${shop}`, [-22, -4, 44, 50], (g) => {
    ln(g, '#1a1410', 2.4, -18, 0, 18, 0);
    blob(g, '#1a1410', 18, 0, 2.6, 2.6);
    ln(g, '#2a2420', 0.9, -11, 1, -11, 10);
    ln(g, '#2a2420', 0.9, 11, 1, 11, 10);
    const c = SHOPS[shop].c;
    outlined(g, dyeFill(g, c, 10, 44), () => g.roundRect(-16, 10, 32, 32, 6), 1.8);
    outlined(g, vf(g, 12, 40, DYE.cream[0], '#d8c8a0'), () => g.arc(0, 26, 11.6, 0, Math.PI * 2), 0.9);
    shopIcon(g, SHOPS[shop].icon, 0, 26, 8.4, DYE[c][1], DYE.cream[0]);
  });

// Pennants on a cord across the street, 300 long, sagging 34.
const BUNT_W = 300;
const buntingSprite = (v) =>
  sprite(`tbunt${v}`, [-4, -4, BUNT_W + 8, 64], (g) => {
    g.strokeStyle = 'rgba(10,8,6,.9)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(BUNT_W / 2, 68, BUNT_W, 0);
    g.stroke();
    const at = (u) => [u * BUNT_W, 2 * u * (1 - u) * 68];
    for (let k = 1, n = 19; k < n; k++) {
      const [x, y] = at(k / n);
      const c = BRIGHT[(k + v * 3) % BRIGHT.length];
      outlined(g, dyeFill(g, c, y, y + 15), () => {
        g.moveTo(x - 6, y);
        g.lineTo(x + 6, y + 0.6);
        g.lineTo(x + 0.4, y + 15);
        g.closePath();
      }, 0.9);
    }
  });

// A festival tent: two poles, a peaked roof in stripes, a scalloped hem, lit inside, a table of goods, a pennant on top. Feet at 0.
const TENTS = [['red', 'cream'], ['indigo', 'saffron'], ['teal', 'cream'], ['persimmon', 'cream']];
const tentSprite = (v) =>
  sprite(`ttent${v}`, [-110, -236, 220, 240], (g) => {
    const r = seeded(700 + v * 13);
    const [a, b] = TENTS[v];
    g.fillStyle = vf(g, -118, 0, 'rgba(255,216,150,.62)', 'rgba(150,84,30,.7)');
    g.fillRect(-78, -118, 156, 118);
    // Shelves of goods at the back, lit.
    g.save();
    g.translate(-75, 0);
    shelves(g, 150, -146, r);
    g.restore();
    for (const x of [-82, 78]) post(g, x, -126, 0, 5);
    // Side curtains, tied back.
    for (const s of [-1, 1]) {
      outlined(g, dyeFill(g, a, -118, -10), () => {
        g.moveTo(s * 80, -118);
        g.lineTo(s * 52, -118);
        g.quadraticCurveTo(s * 70, -60, s * 76, -40);
        g.quadraticCurveTo(s * 80, -20, s * 80, -8);
        g.closePath();
      }, 1.2);
      ln(g, GOLD, 1.6, s * 66, -50, s * 80, -46);
    }
    // The table and its goods.
    outlined(g, vf(g, -34, 0, LAC[0], LAC[2]), () => g.rect(-62, -34, 124, 34), 1.6);
    striped(g, -62, 62, -34, 12, b, a, 10);
    for (let x = -54; x < 56; x += 9 + r() * 4) {
      const c = BLOOMS[Math.floor(r() * BLOOMS.length)];
      if (r() < 0.5) outlined(g, c, () => g.arc(x, -40, 4, 0, Math.PI * 2), 0.9);
      else outlined(g, c, () => g.rect(x - 4, -44, 8, 8), 0.9);
    }
    // The peaked roof in wedges from its top.
    const apex = -196;
    const n = 10;
    for (let k = 0; k < n; k++) {
      const x0 = -100 + (200 * k) / n;
      const x1 = -100 + (200 * (k + 1)) / n;
      g.fillStyle = dyeFill(g, k % 2 ? b : a, apex, -118);
      g.beginPath();
      g.moveTo(0, apex);
      g.lineTo(x0, -116);
      g.lineTo(x1, -116);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, apex);
    g.lineTo(-100, -116);
    g.lineTo(100, -116);
    g.closePath();
    g.stroke();
    g.fillStyle = 'rgba(255,240,210,.14)';
    g.beginPath();
    g.moveTo(0, apex);
    g.lineTo(-100, -116);
    g.lineTo(-60, -116);
    g.closePath();
    g.fill();
    striped(g, -102, 102, -118, 12, b, a, 12);
    // A pennant on top.
    ln(g, '#2a1c12', 2.2, 0, apex, 0, apex - 34);
    outlined(g, dyeFill(g, b === 'cream' ? 'saffron' : b, apex - 34, apex - 22), () => {
      g.moveTo(1, apex - 34);
      g.lineTo(26, apex - 29);
      g.lineTo(1, apex - 22);
      g.closePath();
    }, 0.9);
    outlined(g, GOLD, () => g.arc(0, apex - 35, 2.6, 0, Math.PI * 2), 0.6);
    for (const x of [-80, 80]) stamp(g, redLanternSprite(), x, -106);
  });

// Baskets, sacks and crates of goods out in front: the market's clutter. Feet at 0.
const PILES = 4;
const pileSprite = (n) =>
  sprite(`tpile${n}`, [-46, -46, 92, 48], (g) => {
    const r = seeded(330 + n * 7);
    const basket = (x, w, fruit) => {
      outlined(g, vf(g, -16, 0, '#a07a44', '#5a4020'), () => {
        g.moveTo(x - w, -14);
        g.lineTo(x + w, -14);
        g.lineTo(x + w * 0.8, 0);
        g.lineTo(x - w * 0.8, 0);
        g.closePath();
      }, 1.2);
      g.strokeStyle = 'rgba(40,24,8,.5)';
      g.lineWidth = 0.8;
      g.beginPath();
      for (let y = -11; y < 0; y += 3.4) {
        g.moveTo(x - w * 0.95, y);
        g.lineTo(x + w * 0.95, y);
      }
      g.stroke();
      for (let k = 0; k < w * 1.4; k++) outlined(g, fruit[k % fruit.length], () => g.arc(x - w + 3 + r() * (w * 2 - 6), -15 - r() * 6, 3.2, 0, Math.PI * 2), 0.7);
    };
    const sack = (x) => {
      outlined(g, vf(g, -26, 0, '#e6dcc0', '#9a8e6e'), () => {
        g.moveTo(x - 9, 0);
        g.quadraticCurveTo(x - 12, -16, x - 4, -24);
        g.lineTo(x + 4, -24);
        g.quadraticCurveTo(x + 12, -16, x + 9, 0);
        g.closePath();
      }, 1.2);
      ln(g, '#6a5a3a', 1.2, x - 5, -21, x + 5, -21);
    };
    const crate = (x, y, fruit) => {
      outlined(g, vf(g, y - 14, y, '#8a6a40', '#4a3420'), () => g.rect(x - 14, y - 14, 28, 14), 1.2);
      ln(g, 'rgba(30,18,6,.6)', 0.8, x - 14, y - 7, x + 14, y - 7);
      for (let k = 0; k < 6; k++) outlined(g, fruit, () => g.arc(x - 11 + k * 4.4, y - 16, 3, 0, Math.PI * 2), 0.7);
    };
    if (n === 0) {
      basket(-22, 16, ['#e27c36', '#f0a040']);
      basket(14, 14, ['#6e9e40', '#9ac050']);
      sack(36);
    } else if (n === 1) {
      sack(-30);
      sack(-14);
      basket(16, 18, ['#f2eadc', '#e8e0c8']);
      blob(g, '#447a3a', 16, -24, 10, 3);
    } else if (n === 2) {
      crate(-20, 0, '#ebb53c');
      crate(10, 0, '#c4442e');
      crate(-5, -16, '#e27c36');
      // Two buckets of cut flowers.
      for (const x of [34, 40]) {
        outlined(g, '#5a6a6e', () => g.rect(x - 5, -12, 10, 12), 1);
        blooms(g, r, x - 7, -12, 14, 6);
      }
    } else {
      outlined(g, hf(g, -40, -14, '#8a6a40', '#3a2a18'), () => g.roundRect(-40, -30, 26, 30, 6), 1.4);
      ln(g, '#2a2420', 1.6, -40, -22, -14, -22);
      ln(g, '#2a2420', 1.6, -40, -8, -14, -8);
      for (const [x, y] of [[0, -8], [16, -8], [8, -20]]) outlined(g, vf(g, y - 8, y + 8, '#8ab050', '#3e6a28'), () => g.ellipse(x, y, 9, 8, 0, 0, Math.PI * 2), 1.1);
      basket(34, 10, ['#c4442e', '#e8503c']);
    }
  });

// A garden in an open lot: a stone kerb, beds of flowers, a bamboo trellis with blue and pink climbing flowers, a blue hydrangea. Feet at 0.
const gardenSprite = (w) =>
  sprite(`tgarden${w}`, [-w / 2 - 10, -130, w + 20, 134], (g) => {
    const r = seeded(880 + w);
    const x0 = -w / 2;
    // The trellis at the back.
    for (let x = x0 + 10; x <= x0 + w * 0.45; x += 14) ln(g, '#6a5a3a', 1.6, x, 0, x, -110);
    for (let y = -100; y < 0; y += 18) ln(g, '#6a5a3a', 1.2, x0 + 8, y, x0 + w * 0.45 + 2, y);
    for (let k = 0; k < 70; k++) blob(g, r() < 0.5 ? '#2e5a30' : '#447a3a', x0 + 8 + r() * w * 0.45, -10 - r() * 100, 3.4, 2.4);
    for (let k = 0; k < 38; k++) {
      const c = ['#6eaee6', '#f292a8', '#f6eedc'][k % 3];
      const bx = x0 + 10 + r() * w * 0.44;
      const by = -14 - r() * 96;
      outlined(g, c, () => g.arc(bx, by, 2.6, 0, Math.PI * 2), 0.6);
      blob(g, 'rgba(255,255,255,.5)', bx, by, 0.8, 0.8);
    }
    // The hydrangea.
    const hx = x0 + w * 0.72;
    for (let k = 0; k < 30; k++) blob(g, k % 3 ? '#2e5a30' : '#24482a', hx + (r() - 0.5) * 50, -14 - r() * 26, 7, 5);
    for (let k = 0; k < 9; k++) {
      const cx = hx + (r() - 0.5) * 44;
      const cy = -22 - r() * 22;
      for (let m = 0; m < 8; m++) blob(g, m % 2 ? '#6eaee6' : '#8cc0ee', cx + (r() - 0.5) * 9, cy + (r() - 0.5) * 8, 2.4, 2.2);
    }
    // The beds along the front, behind a stone kerb.
    blooms(g, r, x0 + 2, -6, w - 4, Math.round(w / 3.2), 1.2);
    outlined(g, vf(g, -7, 0, '#8a8a84', '#3e3f42'), () => g.rect(x0, -7, w, 7), 1.2);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = x0 + 16; x < x0 + w; x += 18) g.fillRect(x, -6, 1.2, 6);
  });

// The dyer's yard: a tall frame of poles; its long cloths hang apart so they can sway. Feet at 0.
const CLOTH_FRAME = 150;
const clothFrameSprite = () =>
  sprite('tclothframe', [-CLOTH_FRAME / 2 - 10, -262, CLOTH_FRAME + 20, 266], (g) => {
    for (const x of [-CLOTH_FRAME / 2, CLOTH_FRAME / 2]) {
      outlined(g, hf(g, x - 3, x + 3, '#7a6a48', '#3a2e1c'), () => g.rect(x - 3, -256, 6, 256), 1.2);
      outlined(g, '#5e5e5a', () => g.rect(x - 6, -6, 12, 6), 1);
    }
    for (const y of [-246, -170]) outlined(g, vf(g, y, y + 5, '#8a7a54', '#4a3a24'), () => g.rect(-CLOTH_FRAME / 2 - 8, y, CLOTH_FRAME + 16, 5), 1.1);
    // A dye vat at the foot.
    outlined(g, hf(g, -40, 0, '#6a5034', '#2e2014'), () => g.roundRect(-44, -26, 40, 26, 4), 1.4);
    blob(g, DYE.indigo[1], -24, -26, 18, 2.6);
    outlined(g, hf(g, 4, 40, '#6a5034', '#2e2014'), () => g.roundRect(6, -22, 34, 22, 4), 1.4);
    blob(g, DYE.red[1], 23, -22, 15, 2.4);
  });
const CLOTHS = ['indigo', 'red', 'saffron', 'teal', 'rose'];
const clothSprite = (c) =>
  sprite(`tcloth${c}`, [-12, -2, 24, 172], (g) => {
    const r = seeded(c.length * 77);
    outlined(g, vf(g, 0, 168, DYE[c][0], DYE[c][1]), () => g.rect(-9, 0, 18, 166), 1.1);
    // A resist pattern, pale on the dye.
    g.fillStyle = 'rgba(245,235,210,.55)';
    for (let y = 12; y < 160; y += 16) {
      if (c === 'saffron' || c === 'rose') g.fillRect(-9, y, 18, 3);
      else for (let k = 0; k < 2; k++) blob(g, 'rgba(245,235,210,.55)', -4 + k * 8, y + (k ? 8 : 0) + r(), 2.2, 2.2);
    }
    ln(g, '#2a1c12', 1.4, -11, 1, 11, 1);
  });

// One storey above the shop, 90 tall, top at 0. v picks the look among a kind's variants.
function paintStorey(g, h, i, v, r) {
  const { w, kind } = h;
  const wall = kind === 'kura' ? WHITE : kind === 'bath' || (kind === 'brewery' && i === 0) ? BOARD : PLASTER;
  g.fillStyle = vf(g, 0, 90, wall[0], wall[1], wall[2]);
  g.fillRect(0, -2, w, 94);
  if (wall === BOARD) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let x = 4; x < w; x += 9) g.fillRect(x, 0, 1.2, 90);
    g.fillStyle = 'rgba(255,230,190,.05)';
    for (let x = 6; x < w; x += 9) g.fillRect(x, 0, 1, 90);
  }
  const bays = Math.max(2, Math.round(w / 110));
  const bw = (w - 16) / bays;
  if (i === 0 && kind !== 'kura' && h.up !== 'balcony' && h.up !== 'banners') {
    // The first storey keeps what each shop has upstairs (laundry, nets, the lantern workshop...) and the railing along its walkway.
    g.save();
    g.translate(0, -255);
    upstairs(g, h, r);
    g.restore();
  } else if (kind === 'merchant' || kind === 'inn') balcony(g, w, r, kind === 'inn');
  else if (kind === 'theatre') banners(g, w, r);
  else if (kind === 'tea' && v === 1) {
    // A round window with a lattice, paper either side.
    const cx = w / 2;
    outlined(g, vf(g, 14, 66, LIT[0], LIT[1]), () => g.arc(cx, 40, 26, 0, Math.PI * 2), 2);
    g.save();
    g.beginPath();
    g.arc(cx, 40, 25, 0, Math.PI * 2);
    g.clip();
    ln(g, 'rgba(40,24,10,.7)', 1, cx - 26, 30, cx + 26, 30);
    ln(g, 'rgba(40,24,10,.7)', 1, cx - 26, 50, cx + 26, 50);
    for (const d of [-12, 0, 12]) ln(g, 'rgba(40,24,10,.7)', 1, cx + d, 12, cx + d, 68);
    g.restore();
    for (const x of [16, w - 16 - Math.min(70, cx - 50)]) {
      townShoji(g, x, 18, Math.min(70, cx - 50), 44, r() < 0.7);
      sudare(g, x, 18, Math.min(70, cx - 50), 18);
    }
  } else if (kind === 'bath') {
    for (let k = 0; k < bays; k++) {
      const x = 8 + k * bw + bw * 0.25;
      townShoji(g, x, 14, bw * 0.5, 18, true);
      g.fillStyle = 'rgba(0,0,0,.45)';
      for (let y = 42; y < 70; y += 5) g.fillRect(x, y, bw * 0.5, 2);
    }
  } else if (kind === 'brewery' || (kind === 'machiya' && v === 2)) {
    // Narrow slit windows in the plaster, warm light through them.
    for (let k = 0; k < bays; k++) {
      const x0 = 8 + k * bw + 12;
      const ww = bw - 24;
      outlined(g, '#1a120a', () => g.roundRect(x0, 24, ww, 34, 4), 1.6);
      g.fillStyle = r() < 0.7 ? 'rgba(255,200,120,.55)' : 'rgba(255,200,120,.12)';
      g.fillRect(x0 + 2, 26, ww - 4, 30);
      g.fillStyle = vf(g, 24, 58, PLASTER[0], PLASTER[1]);
      for (let x = x0 + 4; x < x0 + ww - 3; x += 7) g.fillRect(x, 25, 3.4, 32);
      if (r() < 0.5) windowBox(g, x0 - 2, 62, ww + 4, r);
    }
  } else if (kind === 'kura') {
    // One heavy window, its iron doors open a crack.
    const cx = w / 2;
    outlined(g, '#1c1a18', () => g.rect(cx - 24, 22, 48, 40), 2);
    g.fillStyle = 'rgba(255,200,120,.45)';
    g.fillRect(cx - 4, 26, 8, 32);
    for (const s of [-1, 1]) outlined(g, hf(g, cx + s * 4, cx + s * 22, '#3a3632', '#141210'), () => g.rect(s < 0 ? cx - 22 : cx + 4, 24, 18, 36), 1.4);
    // Ivy up the corner.
    g.strokeStyle = '#2a3e26';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(8, 90);
    g.quadraticCurveTo(16, 50, 10, 10);
    g.stroke();
    for (let k = 0; k < 14; k++) blob(g, k % 2 ? '#2e4a30' : '#3e5a34', 8 + r() * 14, 10 + r() * 78, 3, 2.2);
  } else {
    // The plain townhouse: paper windows, some lit, some with plants under them.
    for (let k = 0; k < bays; k++) {
      const x = 8 + k * bw + 8;
      townShoji(g, x, 18, bw - 16, 44, r() < 0.62);
      if (r() < 0.3) sudare(g, x, 18, bw - 16, 14 + r() * 18);
      if (r() < 0.45) windowBox(g, x + 2, 66, bw - 20, r);
    }
  }
  for (const x of [0, w - 7]) post(g, x, -2, 92);
  eaveStrip(g, w, 86);
  if (i === 0 && SHOPS[h.shop]) {
    // Flower boxes along the shop's eave, then the shop's board over its door.
    for (let x = 14; x < w - 40; x += 46 + r() * 30) {
      if (r() < 0.35) continue;
      const bw = 22 + r() * 14;
      outlined(g, vf(g, 80, 87, LAC[0], LAC[2]), () => g.rect(x, 80, bw, 7), 1);
      blooms(g, r, x + 1, 80, bw - 2, Math.round(bw / 4), 1.1);
    }
    signboard(g, h.shop, w / 2, 58, Math.min(96, w * 0.32), 26);
  }
}

const storeySprite = (h, i) => {
  const v = i === 0 ? 0 : 1 + ((i + Math.floor(h.x / 7)) % 2);
  const key = `ts|${h.kind}|${h.w}|${i === 0 ? `${h.up}|${h.shop}` : 'u'}|${v}`;
  return sprite(key, [-16, -6, h.w + 32, 106], (g) => paintStorey(g, h, i, v, seeded(seedOf(key))));
};

// Shelves at the back of a shop: jars, boxes and bowls, warm in the lamplight.
function shelves(g, w, top, r) {
  for (const y of [top + 30, top + 54]) {
    outlined(g, LAC[1], () => g.rect(14, y, w - 28, 3), 1);
    for (let x = 22; x < w - 26; x += 10 + r() * 12) {
      const k = r();
      const c = ['#7a5a3a', '#4a5a5e', '#a8846a', '#3a2a1e', '#c8b48a'][Math.floor(r() * 5)];
      if (k < 0.4) blob(g, c, x, y - 6, 4, 6);
      else if (k < 0.7) {
        g.fillStyle = c;
        g.fillRect(x - 5, y - 9, 10, 9);
      } else blob(g, c, x, y - 3, 6, 3);
    }
  }
}

// The shop storey, from its eave beam to the street.
function paintGround(g, h, r) {
  const { w, shop, kind } = h;
  const top = shopTop(h);
  if (kind === 'kura') {
    // A storehouse: thick plaster, a tiled skirt in a diamond grid, a heavy door.
    g.fillStyle = vf(g, top, 420, WHITE[0], WHITE[1], WHITE[2]);
    g.fillRect(0, top - 4, w, 424 - top);
    g.fillStyle = vf(g, 384, 420, '#2a2e36', '#101216');
    g.fillRect(0, 384, w, 36);
    g.strokeStyle = 'rgba(220,214,196,.5)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = -36; x < w + 36; x += 12) {
      g.moveTo(x, 384);
      g.lineTo(x + 36, 420);
      g.moveTo(x + 36, 384);
      g.lineTo(x, 420);
    }
    g.stroke();
    outlined(g, vf(g, top + 8, 420, '#3a3632', '#141210'), () => g.rect(w / 2 - 30, top + 8, 60, 420 - top - 8), 2);
    for (const y of [top + 20, 400]) for (const x of [w / 2 - 20, w / 2 + 20]) outlined(g, TRIM, () => g.arc(x, y, 1.6, 0, Math.PI * 2), 0.6);
    for (const x of [0, w - 7]) post(g, x, top - 4, 420);
    return;
  }
  g.fillStyle = vf(g, top + 2, 420, '#5a3c1e', '#2c1c0e');
  g.fillRect(6, top + 2, w - 12, 418 - top);
  if (shop === 'home') {
    // A home: sliding lattice doors, a little light through them.
    g.fillStyle = 'rgba(255,214,140,.22)';
    g.fillRect(10, top + 8, w - 20, 412 - top);
    g.strokeStyle = LAC[2];
    g.lineWidth = 2.2;
    g.beginPath();
    for (let x = 12; x < w - 8; x += 5) {
      g.moveTo(x, top + 8);
      g.lineTo(x, 420);
    }
    for (const y of [top + 40, top + 76]) {
      g.moveTo(10, y);
      g.lineTo(w - 10, y);
    }
    g.stroke();
    outlined(g, LAC[1], () => g.rect(w / 2 - 1.5, top + 4, 3, 416 - top), 1);
  } else if (shop === 'inn' || shop === 'bath') {
    // A raised floor inside the door, slippers on it, a tall lantern on a stand at each side.
    g.fillStyle = 'rgba(255,214,140,.2)';
    g.fillRect(10, top + 8, w - 20, 412 - top);
    outlined(g, vf(g, 400, 420, '#7a5a3a', '#3a2a1a'), () => g.rect(30, 402, w - 60, 18), 1.4);
    for (let x = 50; x < w - 50; x += 26) outlined(g, '#2a2420', () => g.roundRect(x, 398, 10, 4, 1.4), 0.8);
    shelves(g, w, top, r);
    for (const x of [22, w - 22]) {
      outlined(g, LAC[2], () => g.rect(x - 2, 380, 4, 40), 1);
      outlined(g, vf(g, 346, 380, LIT[0], LIT[1]), () => g.rect(x - 10, 346, 20, 34), 1.4);
      ln(g, 'rgba(40,24,10,.6)', 1, x, 346, x, 380);
      outlined(g, LAC[2], () => g.rect(x - 12, 342, 24, 5), 1);
    }
  } else if (shop === 'brewery') {
    g.fillStyle = 'rgba(255,206,128,.14)';
    g.fillRect(10, top + 8, w - 20, 412 - top);
    shelves(g, w, top, r);
    for (const [x, y] of [[40, 420], [72, 420], [56, 392], [w - 60, 420]]) {
      outlined(g, hf(g, x - 14, x + 14, '#a8946a', '#e2d4ac', '#8c7a54'), () => g.roundRect(x - 14, y - 28, 28, 28, 5), 1.4);
      ln(g, '#3a2a18', 1.4, x - 14, y - 20, x + 14, y - 20);
      norenMark(g, 'ring', x, y - 11);
    }
    // The cedar ball over the door: new sake is in.
    ln(g, INK, 1.4, w / 2, top + 4, w / 2, top + 12);
    outlined(g, vf(g, top + 12, top + 44, '#5a6a3a', '#2a3418'), () => g.arc(w / 2, top + 28, 15, 0, Math.PI * 2), 1.6);
    g.fillStyle = 'rgba(200,220,150,.18)';
    for (let k = 0; k < 18; k++) g.fillRect(w / 2 - 12 + r() * 24, top + 16 + r() * 24, 1.4, 1.4);
  } else if (shop === 'theatre') {
    // A wide door, a big drum on a stand, a ticket window.
    g.fillStyle = 'rgba(255,206,128,.16)';
    g.fillRect(10, top + 8, w - 20, 412 - top);
    outlined(g, LAC[2], () => g.rect(w * 0.2 - 3, 384, 6, 36), 1);
    outlined(g, hf(g, w * 0.2 - 16, w * 0.2 + 16, '#8a5a34', '#4a2e18'), () => g.ellipse(w * 0.2, 368, 16, 18, 0, 0, Math.PI * 2), 1.6);
    outlined(g, '#e6dfcc', () => g.ellipse(w * 0.2, 368, 11, 13, 0, 0, Math.PI * 2), 1);
    norenMark(g, 'ring', w * 0.2, 368);
    outlined(g, LAC[2], () => g.rect(w * 0.72, 352, 60, 50), 1.6);
    townShoji(g, w * 0.72 + 6, 358, 48, 26, true);
    outlined(g, vf(g, 404, 420, LAC[0], LAC[2]), () => g.rect(w * 0.72 - 4, 402, 68, 18), 1.4);
  } else {
    g.fillStyle = 'rgba(255,206,128,.16)';
    g.fillRect(10, 384, w - 20, 36);
    shelves(g, w, top, r);
    shopGoods(g, shop, 0, w, r);
    outlined(g, vf(g, 404, 420, LAC[0], LAC[2]), () => g.rect(14, 404, w - 28, 16), 1.6);
    g.fillStyle = 'rgba(255,230,180,.14)';
    g.fillRect(15, 405, w - 30, 1.4);
  }
  for (const x of [0, w - 7]) post(g, x, top - 6, 420);
  outlined(g, vf(g, top - 6, top + 3, LAC[0], LAC[2]), () => g.rect(-4, top - 6, w + 8, 9), 1.4);
  ln(g, TRIM, 1, -2, top + 2, w + 2, top + 2);
  // A striped awning over the front instead of a curtain.
  const awning = SHOPS[shop]?.awning;
  if (awning) striped(g, -8, w + 8, top + 3, 18, awning, 'cream', 12);
  // Pots by the door.
  for (let k = 0; k < 2; k++) if (r() < 0.8) pot(g, k ? w - 14 - r() * 10 : 14 + r() * 10, 420, r);
}

const groundSprite = (h) => {
  const key = `tg|${h.kind}|${h.shop}|${h.w}`;
  return sprite(key, [-26, shopTop(h) - 12, h.w + 52, 436 - shopTop(h)], (g) => paintGround(g, h, seeded(seedOf(key))));
};

// The curtain in the doorway, apart from the shop so it can swing as you pass through it.
const norenSprite = (h) =>
  sprite(`tn|${h.shop}|${h.w}`, [0, GROUND, h.w, 60], (g) => {
    const mark = NOREN[h.shop]?.[1];
    const c = SHOPS[h.shop]?.c ?? 'indigo';
    const big = h.shop === 'inn' || h.shop === 'bath';
    const panels = big ? 3 : 4;
    const x0 = big ? h.w * 0.3 : 20;
    const ww = big ? h.w * 0.4 : h.w - 40;
    const pw = ww / panels;
    const bottom = GROUND + (big ? 52 : 40);
    ln(g, LAC[2], 2.4, x0 - 4, GROUND + 4, x0 + ww + 4, GROUND + 4);
    for (let k = 0; k < panels; k++) outlined(g, dyeFill(g, c, GROUND + 4, bottom), () => g.rect(x0 + k * pw + 1, GROUND + 5, pw - 2, bottom - GROUND - 5), 1.2);
    // A cream crest across the middle panels with the shop's picture.
    outlined(g, DYE.cream[0], () => g.arc(x0 + ww / 2, GROUND + 20, 10, 0, Math.PI * 2), 1);
    if (SHOPS[h.shop]) shopIcon(g, SHOPS[h.shop].icon, x0 + ww / 2, GROUND + 20, 7, DYE[c][1], DYE.cream[0]);
    else norenMark(g, mark ?? 'wave', x0 + ww / 2, GROUND + 20);
  });
const NOREN_SHOPS = new Set(['noodle', 'lantern', 'tea', 'dye', 'blade', 'bath', 'inn', 'brewery', 'theatre']);

// The shutter that comes down at the empty end: wooden boards in a lacquered frame.
const shutterSprite = (w) =>
  sprite(`tsh|${w}`, [0, 0, w - 12, 110], (g) => {
    g.fillStyle = vf(g, 0, 110, BOARD[0], BOARD[2]);
    g.fillRect(0, 0, w - 12, 110);
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (let x = 6; x < w - 12; x += 14) g.fillRect(x, 0, 1.6, 110);
    g.fillStyle = 'rgba(255,230,190,.06)';
    for (let x = 8; x < w - 12; x += 14) g.fillRect(x, 0, 1, 110);
    outlined(g, LAC[2], () => g.rect(0, 104, w - 12, 6), 1.2);
  });

// Roofs by kind, eave at 0. Extras on top by the sprite's seed: fire buckets, a potted pine, a drying deck, crows, moss.
function paintRoof(g, h, r) {
  const { w, kind } = h;
  if (kind === 'inn' || kind === 'theatre') {
    tiledRoof(g, 0, w, 0, -24, r);
    g.fillStyle = vf(g, -40, -24, PLASTER[1], PLASTER[2]);
    g.fillRect(w * 0.15 + 6, -40, w * 0.7 - 12, 18);
    for (let x = w * 0.2; x < w * 0.8; x += 26) {
      g.fillStyle = r() < 0.6 ? 'rgba(255,214,140,.6)' : 'rgba(255,214,140,.15)';
      g.fillRect(x, -36, 10, 8);
    }
    tiledRoof(g, w * 0.15, w * 0.85, -38, -66, r);
    if (kind === 'theatre') {
      // A drum tower on the ridge, a banner pole beside it.
      const cx = w / 2;
      for (const x of [cx - 22, cx + 18]) post(g, x, -112, -70, 5);
      outlined(g, hf(g, cx - 14, cx + 14, '#8a5a34', '#4a2e18'), () => g.ellipse(cx, -92, 13, 14, 0, 0, Math.PI * 2), 1.4);
      outlined(g, '#e6dfcc', () => g.ellipse(cx, -92, 9, 10, 0, 0, Math.PI * 2), 1);
      tiledRoof(g, cx - 26, cx + 26, -112, -130, r);
      ln(g, LAC[2], 2, w * 0.82, -40, w * 0.82, -150);
      outlined(g, vf(g, -148, -100, '#2f4766', '#0c0e12'), () => g.rect(w * 0.82 + 1, -148, 14, 48), 1);
    }
  } else if (kind === 'kura') {
    tiledRoof(g, 0, w, 0, -30, r);
    for (const x of [8, w - 24]) {
      outlined(g, vf(g, -34, -8, WHITE[0], WHITE[2]), () => {
        g.moveTo(x, -6);
        g.lineTo(x + 8, -32);
        g.lineTo(x + 16, -6);
        g.closePath();
      }, 1.2);
    }
  } else {
    tiledRoof(g, 0, w, 0, -32, r);
    if (kind === 'tea') {
      // A curved gable over the middle.
      const a = w * 0.3;
      const b = w * 0.7;
      outlined(g, vf(g, -50, -4, PLASTER[0], PLASTER[2]), () => {
        g.moveTo(a, -4);
        g.quadraticCurveTo(a + 10, -42, (a + b) / 2, -46);
        g.quadraticCurveTo(b - 10, -42, b, -4);
        g.closePath();
      }, 1.4);
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(a - 8, 0);
      g.quadraticCurveTo(a + 6, -50, (a + b) / 2, -54);
      g.quadraticCurveTo(b - 6, -50, b + 8, 0);
      g.stroke();
      g.strokeStyle = LAC[1];
      g.lineWidth = 3.4;
      g.stroke();
      g.strokeStyle = TRIM;
      g.lineWidth = 1;
      g.stroke();
      norenMark(g, 'leaf', (a + b) / 2, -30);
    }
    if (kind === 'merchant' || kind === 'brewery') tiledRoof(g, w * 0.36, w * 0.64, -34, -52, r);
    if (h.up === 'kiln') {
      outlined(g, vf(g, -60, -20, '#4a4440', '#24201c'), () => g.rect(w * 0.7, -60, 16, 30), 1.4);
      outlined(g, TRIM, () => g.rect(w * 0.7 - 1, -60, 18, 3), 0.8);
    }
  }
  if (kind === 'bath') {
    // The tall chimney: its steam is live (chimneyOf).
    outlined(g, hf(g, w * 0.72, w * 0.72 + 18, '#6a4a3a', '#2a1c14'), () => g.rect(w * 0.72, -120, 18, 100), 1.6);
    g.fillStyle = 'rgba(0,0,0,.3)';
    for (let y = -116; y < -20; y += 8) g.fillRect(w * 0.72 + 1, y, 16, 1.2);
    outlined(g, TRIM, () => g.rect(w * 0.72 - 2, -110, 22, 4), 0.8);
  }
  const ridge = kind === 'inn' || kind === 'theatre' ? -66 : -32;
  const span = kind === 'inn' || kind === 'theatre' ? [w * 0.25, w * 0.75] : [20, w - 20];
  // Moss on the old tiles.
  if (kind === 'machiya' || kind === 'kura') for (let k = 0; k < 22; k++) blob(g, r() < 0.5 ? 'rgba(80,110,70,.55)' : 'rgba(110,130,80,.4)', 10 + r() * (w - 20), ridge + 6 + r() * (-ridge - 10), 2 + r() * 3, 1.2 + r());
  const extra = r();
  const x = span[0] + r() * (span[1] - span[0]);
  if (extra < 0.25) {
    // Fire buckets stacked on the ridge.
    for (const [dx, dy] of [[-8, 0], [0, 0], [8, 0], [-4, -7], [4, -7], [0, -14]]) outlined(g, vf(g, ridge - 14, ridge, '#a8946a', '#6a5a3a'), () => g.roundRect(x + dx - 3.4, ridge - 13 + dy, 6.8, 7, 1.4), 0.9);
  } else if (extra < 0.45) {
    // A pine in a pot.
    outlined(g, '#3a2e24', () => g.rect(x - 7, ridge - 12, 14, 10), 1.2);
    ln(g, '#3a2a1a', 2, x, ridge - 12, x - 4, ridge - 26, x + 4, ridge - 34);
    for (const [dx, dy, s] of [[-8, -26, 10], [6, -34, 8], [0, -40, 6]]) blob(g, '#1e3626', x + dx, ridge + dy, s, 3.6);
  } else if (extra < 0.6) {
    // A drying deck on poles over the ridge, a sheet on its line.
    for (const dx of [-20, 20]) ln(g, LAC[1], 2, x + dx, ridge, x + dx, ridge - 34);
    outlined(g, LAC[1], () => g.rect(x - 24, ridge - 36, 48, 4), 1);
    ln(g, 'rgba(10,8,6,.8)', 0.8, x - 20, ridge - 30, x + 20, ridge - 30);
    outlined(g, '#e6dfcc', () => g.rect(x - 14, ridge - 30, 12, 16), 0.8);
    outlined(g, '#3d5d86', () => g.rect(x + 2, ridge - 30, 10, 12), 0.8);
  } else if (extra < 0.72) {
    // Two crows on the ridge.
    for (const dx of [0, 14]) {
      blob(g, '#050608', x + dx, ridge - 6, 5, 3.4);
      blob(g, '#050608', x + dx + 4, ridge - 10, 2.6, 2.6);
      ln(g, '#050608', 1.4, x + dx - 4, ridge - 6, x + dx - 9, ridge - 4);
    }
  }
}

const roofSprite = (h) => {
  const key = `tr|${h.kind}|${h.w}|${h.up}`;
  return sprite(key, [-44, -160, h.w + 88, 176], (g) => paintRoof(g, h, seeded(seedOf(key))));
};

// Where a bathhouse chimney's steam comes out, in the world.
const chimneyOf = (h) => [h.x + h.w * 0.72 + 9, roofAt(h) + h.dy - 122];

// ---------- The outfitter (Nov 15, Adrian: an armour and clothes shop you can walk into, big, unmissable, made to make you curious) ----------
// One wide house where the first inn and the bathhouse stood. A curved gable over an open door with the light pouring out and something gold
// at the back; display windows dressed with armour, coats, cloaks, hats and boots; cloth hung down its front; a three-tier roof with a gold
// crest on top that you see from far down the street. Baked in three sprites (ground, front, roof). Live: the light out of the door, motes in
// it, glints on the gold, two tall banners swaying, a tailor's shadow upstairs. Every picture and place here is mine, unconfirmed.
const ARM_W = 666;
// The doorway, house-local.
const DOOR_A = 258;
const DOOR_B = 408;
const ARM_CX = ARM_W / 2;
// The signboard over the gable, house-local [x0, y0, x1, y1].
const ARM_SIGN = [186, 224, 480, 262];
// Gold things that catch the light in turn, house-local.
const ARM_GLINTS = [[ARM_CX, -297], [ARM_CX, 243], [228, 340], [438, 340], [ARM_CX, 294], [ARM_CX, 343], [206, -10], [460, -10], [ARM_CX, 82]];
// The tall banners hang off the pillars between the wings and the middle bay.
const ARM_BANNERS = [206, 460];
const ARM_BANNER_TOP = -40;

// A suit of armour on its stand, feet at base, s its scale. lace is the lacing's dye. Faceless: a dark mask under the helmet.
function armourSuit(g, x, base, s, lace) {
  g.save();
  g.translate(x, base);
  g.scale(s, s);
  const iron = (y0, y1) => vf(g, y0, y1, '#3a3632', '#141210');
  const laced = (x0, y0, w, h, rows) => {
    outlined(g, iron(y0, y0 + h), () => g.rect(x0, y0, w, h), 1.2);
    for (let k = 0; k < rows; k++) {
      const y = y0 + 1.5 + (k * (h - 2)) / rows;
      g.fillStyle = dyeFill(g, lace, y, y + 3);
      g.fillRect(x0 + 1, y, w - 2, Math.max(1.6, (h - 2) / rows - 1.6));
      g.fillStyle = 'rgba(0,0,0,.45)';
      for (let lx = x0 + 3; lx < x0 + w - 1; lx += 3.4) g.fillRect(lx, y, 0.8, (h - 2) / rows - 1.6);
    }
  };
  // The stand: a foot, a pole, a crossbar under the shoulders.
  outlined(g, vf(g, -6, 0, LAC[0], LAC[2]), () => g.rect(-15, -5, 30, 5), 1.2);
  outlined(g, LAC[1], () => g.rect(-2.4, -40, 4.8, 36), 1);
  // The skirt: four laced plates.
  for (let k = 0; k < 4; k++) laced(-17 + k * 8.5, -36, 8, 20, 4);
  // The body: dark lacquer, laced rows, a gold rim at the top.
  outlined(g, iron(-62, -34), () => {
    g.moveTo(-13, -62);
    g.lineTo(13, -62);
    g.lineTo(15, -34);
    g.lineTo(-15, -34);
    g.closePath();
  }, 1.6);
  for (let y = -58; y < -36; y += 6) {
    g.fillStyle = dyeFill(g, lace, y, y + 3.4);
    g.fillRect(-13.6, y, 27.2, 3.4);
  }
  ln(g, GOLD, 1.4, -13, -61, 13, -61);
  outlined(g, GOLD, () => g.arc(0, -47, 2.4, 0, Math.PI * 2), 0.8);
  // The shoulder plates, hung a little out.
  for (const sd of [-1, 1]) {
    g.save();
    g.translate(sd * 20, -60);
    g.rotate(sd * 0.12);
    laced(-6, 0, 12, 22, 5);
    ln(g, GOLD, 1, -6, 0.6, 6, 0.6);
    g.restore();
  }
  // The neck guard flaring out under the helmet, then the bowl, ribbed, then the gold crescent.
  outlined(g, iron(-70, -58), () => {
    g.moveTo(-10, -70);
    g.lineTo(10, -70);
    g.lineTo(17, -59);
    g.lineTo(-17, -59);
    g.closePath();
  }, 1.4);
  for (const y of [-66, -62]) {
    g.fillStyle = dyeFill(g, lace, y, y + 2.4);
    g.fillRect(-13 + (y + 70) * 0.3, y, 26 - (y + 70) * 0.6 + 4, 2.4);
  }
  outlined(g, '#1a1410', () => g.ellipse(0, -64, 6.4, 4.6, 0, 0, Math.PI * 2), 1);
  outlined(g, hf(g, -11, 11, '#5a544c', '#2a2622', '#121010'), () => g.ellipse(0, -72, 11, 8.6, 0, Math.PI, 0), 1.6);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const dx of [-6, -2, 2, 6]) {
    g.moveTo(dx * 0.6, -80);
    g.lineTo(dx, -72);
  }
  g.stroke();
  // The turned-back flaps either side, gold-edged.
  for (const sd of [-1, 1]) outlined(g, lace === 'indigo' ? DYE.indigo[1] : DYE.red[1], () => g.ellipse(sd * 12, -71, 3.4, 4.4, sd * 0.4, 0, Math.PI * 2), 1);
  outlined(g, vf(g, -96, -78, '#fff0b0', GOLD, '#a87818'), () => {
    g.arc(0, -78, 17, Math.PI * 1.12, Math.PI * 1.88);
    g.arc(0, -73, 14, Math.PI * 1.86, Math.PI * 1.14, true);
    g.closePath();
  }, 1.2);
  outlined(g, GOLD, () => g.arc(0, -80, 2.4, 0, Math.PI * 2), 0.8);
  g.restore();
}

// A plain dressmaker's form: a foot, a pole, a round wooden head with no face.
function form(g, x, base, top) {
  outlined(g, vf(g, base - 5, base, LAC[0], LAC[2]), () => g.rect(x - 12, base - 5, 24, 5), 1.2);
  outlined(g, LAC[1], () => g.rect(x - 2, top + 10, 4, base - top - 14), 1);
  outlined(g, vf(g, top - 8, top + 8, '#d8b888', '#8a6a44'), () => g.arc(x, top, 7.4, 0, Math.PI * 2), 1.4);
}

// A long coat on a form or a hanger: sleeves out, collar and hem in trim. top is the shoulders.
function coat(g, x, top, len, c, trim = 'cream', belt) {
  outlined(g, dyeFill(g, c, top, top + len), () => {
    g.moveTo(x - 8, top - 2);
    g.lineTo(x - 15, top);
    g.lineTo(x - 22, top + 8);
    g.lineTo(x - 21, top + 26);
    g.lineTo(x - 13, top + 26);
    g.lineTo(x - 15, top + len);
    g.lineTo(x + 15, top + len);
    g.lineTo(x + 13, top + 26);
    g.lineTo(x + 21, top + 26);
    g.lineTo(x + 22, top + 8);
    g.lineTo(x + 15, top);
    g.lineTo(x + 8, top - 2);
    g.closePath();
  }, 1.4);
  // The collar crossing over, the hem band.
  ln(g, DYE[trim][0], 2.2, x - 7, top - 1, x + 3, top + 24);
  ln(g, DYE[trim][0], 2.2, x + 7, top - 1, x - 1, top + 14);
  g.fillStyle = DYE[trim][0];
  g.fillRect(x - 14.6, top + len - 5, 29.2, 3);
  for (const sd of [-1, 1]) g.fillRect(x + sd * 21.5 - (sd > 0 ? 7.6 : 0), top + 23, 7.6, 2.4);
  if (belt) {
    g.fillStyle = dyeFill(g, belt, top + 26, top + 32);
    g.fillRect(x - 13.4, top + 26, 26.8, 6);
    outlined(g, GOLD, () => g.rect(x - 3, top + 26.4, 6, 5.2), 0.8);
  }
  g.fillStyle = 'rgba(255,240,210,.14)';
  g.fillRect(x - 12, top + 4, 2, len - 8);
}

// A hooded cloak on a form: the hood up round the head, falling wide, a gold clasp.
function cloak(g, x, top, len, c) {
  outlined(g, dyeFill(g, c, top - 12, top + len), () => {
    g.moveTo(x, top - 15);
    g.quadraticCurveTo(x + 13, top - 14, x + 11, top);
    g.quadraticCurveTo(x + 22, top + len * 0.6, x + 25, top + len);
    g.quadraticCurveTo(x + 8, top + len - 4, x, top + len + 2);
    g.quadraticCurveTo(x - 8, top + len - 4, x - 25, top + len);
    g.quadraticCurveTo(x - 22, top + len * 0.6, x - 11, top);
    g.quadraticCurveTo(x - 13, top - 14, x, top - 15);
  }, 1.5);
  // The dark inside the hood, the folds, the clasp.
  blob(g, '#0c0a08', x, top - 4, 6.4, 7);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  g.beginPath();
  for (const dx of [-12, -4, 6, 14]) {
    g.moveTo(x + dx * 0.4, top + 8);
    g.lineTo(x + dx, top + len - 2);
  }
  g.stroke();
  outlined(g, GOLD, () => g.arc(x, top + 5, 2.6, 0, Math.PI * 2), 0.9);
}

// Hats: a wide straw one, a black brimmed one, a little cap.
function hat(g, x, y, kind, s = 1) {
  if (kind === 0) {
    outlined(g, vf(g, y - 11 * s, y, '#e8c87a', '#9a7a3a'), () => {
      g.moveTo(x - 20 * s, y);
      g.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y - 12 * s);
      g.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 20 * s, y);
      g.closePath();
    }, 1.2);
    g.strokeStyle = 'rgba(90,60,20,.5)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const d of [-12, -6, 6, 12]) {
      g.moveTo(x, y - 12 * s);
      g.lineTo(x + d * s, y - 0.6);
    }
    g.stroke();
  } else if (kind === 1) {
    outlined(g, '#1a1612', () => g.ellipse(x, y - 1.6 * s, 18 * s, 3 * s, 0, 0, Math.PI * 2), 1.2);
    outlined(g, vf(g, y - 13 * s, y, '#3a332c', '#0c0a08'), () => g.roundRect(x - 9 * s, y - 13 * s, 18 * s, 12 * s, 3 * s), 1.2);
    g.fillStyle = DYE.red[0];
    g.fillRect(x - 9 * s, y - 5 * s, 18 * s, 2.4 * s);
  } else {
    outlined(g, dyeFill(g, 'indigo', y - 10 * s, y), () => g.ellipse(x, y - 3 * s, 10 * s, 7 * s, 0, Math.PI, 0), 1.2);
    outlined(g, DYE.indigo[1], () => g.rect(x - 3 * s, y - 4 * s, 15 * s, 3 * s), 1);
  }
}

// A pair of boots side by side.
function boots(g, x, y, c) {
  for (const dx of [0, 9]) {
    outlined(g, vf(g, y - 18, y, c, '#120c08'), () => {
      g.moveTo(x + dx, y - 18);
      g.lineTo(x + dx + 6, y - 18);
      g.lineTo(x + dx + 6, y - 5);
      g.lineTo(x + dx + 11, y - 3);
      g.lineTo(x + dx + 11, y);
      g.lineTo(x + dx, y);
      g.closePath();
    }, 1);
    g.fillStyle = 'rgba(255,230,190,.25)';
    g.fillRect(x + dx + 1, y - 16, 1.2, 10);
  }
}

// Folded cloth stacked on a shelf.
function stack(g, x, y, n, r) {
  for (let k = 0; k < n; k++) {
    const c = BRIGHT[Math.floor(r() * BRIGHT.length)];
    outlined(g, dyeFill(g, c, y - 5 * (k + 1), y - 5 * k), () => g.roundRect(x - 11 + (r() - 0.5) * 2, y - 5 * (k + 1), 22, 5, 1.6), 0.9);
  }
}

// The gold helmet crest on the sign and the gable: a bowl, a neck guard, a crescent. ink is what it's painted in, gold the crescent.
function crestMark(g, x, y, s, ink) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = ink;
  g.beginPath();
  g.ellipse(0, 2, 9, 7.4, 0, Math.PI, 0);
  g.fill();
  g.beginPath();
  g.moveTo(-9, 2);
  g.lineTo(9, 2);
  g.lineTo(14, 9);
  g.lineTo(-14, 9);
  g.closePath();
  g.fill();
  outlined(g, vf(g, -16, -4, '#fff0b0', GOLD, '#a87818'), () => {
    g.arc(0, -4, 13, Math.PI * 1.12, Math.PI * 1.88);
    g.arc(0, 0, 10.6, Math.PI * 1.86, Math.PI * 1.14, true);
    g.closePath();
  }, 1);
  g.restore();
}

// A display window: warm light, a lattice over the top, shelves at the back, a raised floor, glass glints. fill paints what's in it.
function displayWindow(g, x0, x1, r, fill) {
  outlined(g, vf(g, 312, 420, '#ffe2a4', '#e6a85a', '#8a5222'), () => g.rect(x0, 312, x1 - x0, 108), 2);
  g.save();
  g.beginPath();
  g.rect(x0, 312, x1 - x0, 108);
  g.clip();
  // The back wall: shelves of folded cloth and hats on pegs, warm and soft.
  g.fillStyle = 'rgba(120,70,30,.28)';
  g.fillRect(x0, 324, x1 - x0, 40);
  outlined(g, LAC[1], () => g.rect(x0 + 4, 346, x1 - x0 - 8, 3), 1);
  for (let x = x0 + 16; x < x1 - 10; x += 28) {
    if (r() < 0.55) stack(g, x, 346, 2 + Math.floor(r() * 3), r);
    else hat(g, x, 344, Math.floor(r() * 3), 0.7);
  }
  fill();
  // The floor they stand on, gold-edged.
  outlined(g, vf(g, 400, 420, LAC[0], LAC[2]), () => g.rect(x0 - 2, 400, x1 - x0 + 4, 22), 1.4);
  ln(g, TRIM, 1.2, x0, 401, x1, 401);
  // Glass: two pale streaks.
  g.fillStyle = 'rgba(255,255,255,.12)';
  for (const u of [0.18, 0.62]) {
    const sx = x0 + (x1 - x0) * u;
    g.beginPath();
    g.moveTo(sx, 324);
    g.lineTo(sx + 14, 324);
    g.lineTo(sx - 16, 398);
    g.lineTo(sx - 30, 398);
    g.closePath();
    g.fill();
  }
  g.restore();
  // The lattice over the top of the glass.
  outlined(g, LAC[2], () => g.rect(x0, 312, x1 - x0, 12), 1.4);
  g.strokeStyle = TRIM;
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = x0 + 6; x < x1; x += 10) {
    g.moveTo(x, 313);
    g.lineTo(x + 5, 323);
    g.moveTo(x + 5, 313);
    g.lineTo(x, 323);
  }
  g.stroke();
}

// The shop storey: two display windows either side of the open door, the street props in front.
function paintArmoryGround(g, r) {
  const W = ARM_W;
  g.fillStyle = vf(g, 304, 420, '#4a2c16', '#24160a');
  g.fillRect(6, 304, W - 12, 116);
  // Left: armour, a long coat, a hooded cloak.
  displayWindow(g, 16, DOOR_A - 14, r, () => {
    armourSuit(g, 64, 400, 0.95, 'red');
    form(g, 134, 400, 326);
    coat(g, 134, 336, 56, 'indigo', 'saffron', 'red');
    form(g, 200, 400, 330);
    cloak(g, 200, 344, 54, 'moss');
  });
  // Right: a rail of coats, boots under it, a helmet on a stand, a tall mirror.
  displayWindow(g, DOOR_B + 14, W - 16, r, () => {
    ln(g, LAC[2], 2.4, 432, 330, 574, 330);
    ['red', 'teal', 'saffron', 'indigo', 'rose', 'persimmon', 'cream'].forEach((c, k) => {
      const x = 442 + k * 21;
      ln(g, INK, 1, x, 330, x, 336);
      coat(g, x, 338, 40 + (k % 3) * 5, c, c === 'cream' ? 'red' : 'cream');
    });
    for (let k = 0; k < 6; k++) boots(g, 434 + k * 23, 400, ['#5a3a22', '#2a2420', '#6a2a1a'][k % 3]);
    outlined(g, LAC[1], () => g.rect(596, 352, 4, 48), 1);
    outlined(g, vf(g, 396, 400, LAC[0], LAC[2]), () => g.rect(588, 396, 20, 4), 1);
    armourHelmet(g, 598, 352);
    // The mirror: a gold oval on legs, a cold glint in it.
    outlined(g, vf(g, 330, 396, '#fff0b0', GOLD, '#8a6414'), () => g.ellipse(632, 362, 12, 26, 0, 0, Math.PI * 2), 1.6);
    outlined(g, vf(g, 338, 388, '#c8d4dc', '#6a7a86'), () => g.ellipse(632, 362, 8.6, 22, 0, 0, Math.PI * 2), 1);
    ln(g, 'rgba(255,255,255,.7)', 1.6, 628, 350, 634, 340);
    for (const sd of [-1, 1]) ln(g, LAC[2], 2, 632 + sd * 6, 386, 632 + sd * 10, 400);
  });
  // The doorway: warm and deep, a red runner in, and at the back, lit on its own, the best suit in the house.
  outlined(g, '#1c1008', () => g.rect(DOOR_A, 312, DOOR_B - DOOR_A, 108), 2);
  const inside = g.createRadialGradient(ARM_CX, 372, 6, ARM_CX, 372, 92);
  inside.addColorStop(0, '#ffe2a0');
  inside.addColorStop(0.45, '#c47a34');
  inside.addColorStop(1, '#2a160a');
  g.fillStyle = inside;
  g.fillRect(DOOR_A + 2, 314, DOOR_B - DOOR_A - 4, 106);
  // Racks along the inside walls, in silhouette.
  g.fillStyle = 'rgba(40,20,8,.55)';
  for (let k = 0; k < 4; k++) {
    for (const sd of [-1, 1]) {
      const x = ARM_CX + sd * (40 + k * 9);
      g.fillRect(x - 4, 340 + k * 2, 8, 30 + k * 4);
    }
  }
  // The pedestal and the suit on it, small with distance; a gold glint on its crest (live).
  outlined(g, vf(g, 390, 398, LAC[0], LAC[2]), () => g.rect(ARM_CX - 18, 390, 36, 8), 1.2);
  armourSuit(g, ARM_CX, 391, 0.56, 'saffron');
  // The runner and the stone step.
  g.fillStyle = dyeFill(g, 'red', 396, 420);
  g.beginPath();
  g.moveTo(ARM_CX - 14, 396);
  g.lineTo(ARM_CX + 14, 396);
  g.lineTo(ARM_CX + 40, 414);
  g.lineTo(ARM_CX - 40, 414);
  g.closePath();
  g.fill();
  ln(g, TRIM, 0.8, ARM_CX - 37, 412, ARM_CX + 37, 412);
  outlined(g, vf(g, 412, 420, '#8a8478', '#4a463e'), () => g.rect(DOOR_A + 6, 413, DOOR_B - DOOR_A - 12, 7), 1.2);
  // The doors, swung wide: heavy boards, iron bands, gold studs.
  for (const [x0, x1] of [[DOOR_A, DOOR_A + 20], [DOOR_B - 20, DOOR_B]]) {
    outlined(g, hf(g, x0, x1, BOARD[0], BOARD[2]), () => g.rect(x0, 314, x1 - x0, 106), 1.6);
    for (const y of [326, 366, 404]) {
      outlined(g, vf(g, y, y + 6, '#5a5650', '#26241f'), () => g.rect(x0, y, x1 - x0, 6), 0.9);
      for (const x of [x0 + 5, x1 - 5]) outlined(g, GOLD, () => g.arc(x, y + 3, 1.4, 0, Math.PI * 2), 0.5);
    }
  }
  // A short curtain over the top of the door, deep red, the crest on it.
  ln(g, LAC[2], 2.4, DOOR_A + 18, 316, DOOR_B - 18, 316);
  const pw = (DOOR_B - DOOR_A - 40) / 3;
  for (let k = 0; k < 3; k++) outlined(g, dyeFill(g, 'red', 316, 334), () => g.rect(DOOR_A + 20 + k * pw + 1, 317, pw - 2, 16), 1.2);
  crestMark(g, ARM_CX, 327, 0.62, DYE.cream[0]);
  // Pillars: the corners plain, the two at the door thick with gold bands.
  for (const x of [0, W - 7]) post(g, x, 302, 420);
  for (const x of [DOOR_A - 14, DOOR_B]) {
    outlined(g, hf(g, x, x + 14, LAC[0], LAC[2]), () => g.rect(x, 304, 14, 116), 1.6);
    for (const y of [322, 396]) outlined(g, vf(g, y, y + 5, '#fff0b0', GOLD, '#8a6414'), () => g.rect(x - 1, y, 16, 5), 0.8);
    outlined(g, vf(g, 410, 420, '#8a8478', '#4a463e'), () => g.rect(x - 3, 410, 20, 10), 1.2);
  }
  outlined(g, vf(g, 302, 312, LAC[0], LAC[2]), () => g.rect(-4, 302, W + 8, 10), 1.4);
  ln(g, TRIM, 1, -2, 311, W + 2, 311);
  // Out on the street: two suits guarding the door, a hat stand, a basket of scarves, pines in pots.
  armourSuit(g, 228, 420, 1, 'red');
  armourSuit(g, 438, 420, 1, 'indigo');
  outlined(g, LAC[1], () => g.rect(30, 350, 4, 66), 1);
  outlined(g, vf(g, 414, 420, LAC[0], LAC[2]), () => g.rect(20, 414, 24, 6), 1);
  for (const [dy, k] of [[372, 0], [362, 0], [352, 1]]) hat(g, 32, dy, k, 0.9);
  outlined(g, vf(g, 400, 420, '#a8844a', '#5a4220'), () => g.roundRect(612, 400, 32, 20, 4), 1.2);
  g.strokeStyle = 'rgba(60,40,10,.5)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let x = 616; x < 642; x += 4) {
    g.moveTo(x, 401);
    g.lineTo(x, 419);
  }
  g.stroke();
  for (const [dx, c] of [[-8, 'red'], [-2, 'saffron'], [5, 'teal'], [10, 'rose']]) {
    outlined(g, dyeFill(g, c, 388, 404), () => g.ellipse(628 + dx, 400, 5, 7, dx * 0.04, 0, Math.PI * 2), 0.9);
    ln(g, DYE[c][0], 2, 628 + dx, 402, 626 + dx * 1.4, 414);
  }
  for (const x of [8, W - 8]) pot(g, x, 420, () => 0.1);
}

// The helmet alone, on a stand top at y.
function armourHelmet(g, x, y) {
  g.save();
  g.translate(x, y + 60);
  armourHead(g);
  g.restore();
}
function armourHead(g) {
  outlined(g, vf(g, -70, -58, '#3a3632', '#141210'), () => {
    g.moveTo(-10, -70);
    g.lineTo(10, -70);
    g.lineTo(17, -59);
    g.lineTo(-17, -59);
    g.closePath();
  }, 1.4);
  outlined(g, hf(g, -11, 11, '#5a544c', '#2a2622', '#121010'), () => g.ellipse(0, -72, 11, 8.6, 0, Math.PI, 0), 1.6);
  outlined(g, vf(g, -96, -78, '#fff0b0', GOLD, '#a87818'), () => {
    g.arc(0, -78, 17, Math.PI * 1.12, Math.PI * 1.88);
    g.arc(0, -73, 14, Math.PI * 1.86, Math.PI * 1.14, true);
    g.closePath();
  }, 1.2);
}

// Everything above the shop: four storeys, dark board wings either side of a pale middle bay, the sign, the cloth, the gable over the door.
function paintArmoryFront(g, r) {
  const W = ARM_W;
  const mid = [213, 453];
  g.fillStyle = vf(g, -52, 312, BOARD[0], BOARD[1], BOARD[2]);
  g.fillRect(0, -52, W, 362);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = 4; x < W; x += 9) g.fillRect(x, -52, 1.2, 362);
  g.fillStyle = vf(g, -52, 216, WHITE[0], WHITE[1], WHITE[2]);
  g.fillRect(mid[0], -52, mid[1] - mid[0], 268);
  // Storey D (-50 to 40): little lit windows along the wings, a pair of tall ones in the middle.
  for (const [a, b] of [[10, 200], [466, 656]]) for (let x = a + 6; x < b - 30; x += 46) townShoji(g, x, -34, 34, 30, r() < 0.8);
  for (const x of [ARM_CX - 44, ARM_CX + 8]) townShoji(g, x, -38, 36, 64, true);
  // Storey C (40 to 130): a drying balcony on the wings, dyed cloth over its rail; a round crest hung in the middle.
  for (const [a, b] of [[8, 205], [461, 658]]) {
    for (let x = a + 4; x < b - 40; x += 48) townShoji(g, x, 52, 42, 46, r() < 0.85);
    ln(g, LAC[2], 2.4, a, 56, b, 56);
    for (let x = a + 10; x < b - 10; x += 17 + r() * 6) {
      const c = BRIGHT[Math.floor(r() * BRIGHT.length)];
      const len = 40 + r() * 34;
      outlined(g, dyeFill(g, c, 56, 56 + len), () => g.rect(x, 56, 12, len), 1);
      g.fillStyle = 'rgba(255,240,210,.18)';
      g.fillRect(x + 1, 57, 1.4, len - 2);
      if (r() < 0.4) norenMark(g, ['ring', 'wave', 'diamond', 'dots'][Math.floor(r() * 4)], x + 6, 70);
    }
    for (const y of [104, 112]) outlined(g, LAC[1], () => g.rect(a - 2, y, b - a + 4, 3), 1);
    for (let x = a; x <= b; x += 33) {
      outlined(g, LAC[2], () => g.rect(x - 2, 100, 4, 22), 1);
      outlined(g, TRIM, () => g.arc(x, 99, 2.2, 0, Math.PI * 2), 0.8);
    }
  }
  townShoji(g, ARM_CX - 92, 50, 52, 60, true);
  townShoji(g, ARM_CX + 40, 50, 52, 60, true);
  outlined(g, vf(g, 52, 112, '#fff0b0', GOLD, '#8a6414'), () => g.arc(ARM_CX, 82, 30, 0, Math.PI * 2), 2);
  outlined(g, dyeFill(g, 'red', 56, 108), () => g.arc(ARM_CX, 82, 25, 0, Math.PI * 2), 1.2);
  crestMark(g, ARM_CX, 86, 1.4, DYE.cream[0]);
  // Storey B (130 to 220): tall lit windows with coats hanging behind the paper; a round window in the middle with a helmet in silhouette.
  for (const [a, b] of [[12, 204], [462, 654]]) {
    for (let k = 0; k < 3; k++) {
      const x = a + 4 + k * ((b - a) / 3);
      const w = (b - a) / 3 - 10;
      townShoji(g, x, 144, w, 56, true);
      // Coats on a rail behind the paper.
      g.fillStyle = 'rgba(70,36,12,.42)';
      for (let cx = x + 10; cx < x + w - 6; cx += 15) {
        g.beginPath();
        g.moveTo(cx - 5, 152);
        g.lineTo(cx + 5, 152);
        g.lineTo(cx + 8, 158);
        g.lineTo(cx + 5, 158);
        g.lineTo(cx + 5, 184 + (cx % 3) * 3);
        g.lineTo(cx - 5, 184 + (cx % 3) * 3);
        g.lineTo(cx - 5, 158);
        g.lineTo(cx - 8, 158);
        g.closePath();
        g.fill();
      }
      windowBox(g, x + 2, 202, w - 4, r);
    }
  }
  outlined(g, vf(g, 136, 206, LIT[0], LIT[1]), () => g.arc(ARM_CX, 172, 34, 0, Math.PI * 2), 2.4);
  g.save();
  g.beginPath();
  g.arc(ARM_CX, 172, 33, 0, Math.PI * 2);
  g.clip();
  g.globalAlpha = 0.55;
  g.fillStyle = '#3a1e0a';
  g.translate(ARM_CX, 238);
  g.scale(0.9, 0.9);
  g.beginPath();
  g.ellipse(0, -72, 11, 8.6, 0, Math.PI, 0);
  g.moveTo(-10, -70);
  g.lineTo(10, -70);
  g.lineTo(17, -59);
  g.lineTo(-17, -59);
  g.closePath();
  g.arc(0, -78, 17, Math.PI * 1.12, Math.PI * 1.88);
  g.arc(0, -73, 14, Math.PI * 1.86, Math.PI * 1.14, true);
  g.fill();
  g.fillRect(-2, -58, 4, 40);
  g.restore();
  g.strokeStyle = 'rgba(40,24,10,.7)';
  g.lineWidth = 1;
  g.beginPath();
  for (const d of [-16, 0, 16]) {
    g.moveTo(ARM_CX + d, 138);
    g.lineTo(ARM_CX + d, 206);
    g.moveTo(ARM_CX - 34, 172 + d);
    g.lineTo(ARM_CX + 34, 172 + d);
  }
  g.stroke();
  ln(g, TRIM, 1.4, ARM_CX - 37, 210, ARM_CX + 37, 210);
  // Storey A (220 to 310): cloth hung down both sides on a rod, the big sign in the middle, the walkway's railing.
  for (const [a, b] of [[10, 178], [488, 656]]) {
    ln(g, LAC[2], 2.6, a - 2, 228, b + 2, 228);
    for (const x of [a - 2, b + 2]) outlined(g, GOLD, () => g.arc(x, 228, 2.6, 0, Math.PI * 2), 0.8);
    for (let x = a + 2, k = 0; x < b - 18; x += 22, k++) {
      const c = BRIGHT[(k * 5 + Math.floor(a / 100)) % BRIGHT.length];
      const len = 54 + ((k * 7) % 3) * 6;
      outlined(g, dyeFill(g, c, 229, 229 + len), () => g.rect(x, 229, 19, len), 1.2);
      g.fillStyle = DYE.cream[0];
      g.fillRect(x + 1, 230, 17, 3);
      if (k % 2) striped(g, x + 1, x + 18, 229 + len - 14, 6, c === 'cream' ? 'red' : 'cream', c, 4);
      else norenMark(g, ['ring', 'wave', 'diamond', 'leaf'][k % 4], x + 9.5, 246);
      g.fillStyle = 'rgba(255,240,200,.14)';
      g.fillRect(x + 1, 233, 1.4, len - 6);
    }
  }
  // The sign: a gold frame, a red field, the crest big in the middle, a coat and a straw hat either side, studs, chains up to the eave.
  const [sx0, sy0, sx1, sy1] = ARM_SIGN;
  for (const x of [sx0 + 30, sx1 - 30]) ln(g, '#8a6414', 1.6, x, 214, x, sy0);
  outlined(g, vf(g, sy0 - 4, sy1 + 4, '#fff0b0', GOLD, '#8a6414'), () => g.roundRect(sx0 - 4, sy0 - 4, sx1 - sx0 + 8, sy1 - sy0 + 8, 5), 2.2);
  outlined(g, vf(g, sy0, sy1, DYE.red[0], DYE.red[1]), () => g.roundRect(sx0 + 2, sy0 + 2, sx1 - sx0 - 4, sy1 - sy0 - 4, 3), 1.2);
  ln(g, 'rgba(255,220,150,.5)', 1, sx0 + 8, sy0 + 6, sx1 - 8, sy0 + 6);
  crestMark(g, ARM_CX, 247, 1.25, DYE.cream[0]);
  shopIcon(g, 'robe', ARM_CX - 92, 243, 10, DYE.cream[0], DYE.red[1]);
  hat(g, ARM_CX + 92, 250, 0, 0.85);
  for (const d of [-50, 50]) outlined(g, GOLD, () => g.arc(ARM_CX + d, 243, 2.6, 0, Math.PI * 2), 0.8);
  for (const x of [sx0 + 8, sx1 - 8]) for (const y of [sy0 + 8, sy1 - 8]) outlined(g, GOLD, () => g.arc(x, y, 2, 0, Math.PI * 2), 0.6);
  // The walkway's railing.
  for (const y of [288, 296]) outlined(g, LAC[1], () => g.rect(-4, y, W + 8, 3), 1);
  for (let x = 2; x <= W - 2; x += 37) {
    outlined(g, LAC[2], () => g.rect(x - 2, 284, 4, 22), 1);
    outlined(g, TRIM, () => g.arc(x, 283, 2.4, 0, Math.PI * 2), 0.8);
  }
  // Pillars the full height, the eave skirt between each storey.
  for (const x of [0, W - 7, mid[0] - 7, mid[1]]) post(g, x, -52, 308);
  for (const y of [36, 126, 216, 306]) {
    g.save();
    g.translate(0, y - 86);
    eaveStrip(g, W, 86);
    g.restore();
  }
  // The curved gable over the door, standing out over the shop's eave: board face, a heavy tiled edge, gold trim, the crest in gold.
  const ga = DOOR_A - 30;
  const gb = DOOR_B + 30;
  const curve = () => {
    g.moveTo(ga, 314);
    g.bezierCurveTo(ga + 30, 314, ga + 58, 302, ga + 70, 286);
    g.quadraticCurveTo(ARM_CX - 26, 268, ARM_CX, 266);
    g.quadraticCurveTo(ARM_CX + 26, 268, gb - 70, 286);
    g.bezierCurveTo(gb - 58, 302, gb - 30, 314, gb, 314);
  };
  outlined(g, vf(g, 266, 316, LAC[0], LAC[2]), () => {
    curve();
    g.closePath();
  }, 1.6);
  g.fillStyle = 'rgba(0,0,0,.3)';
  for (let x = ga + 40; x < gb - 40; x += 8) g.fillRect(x, 280, 1.2, 34);
  for (const [w, c] of [[11, INK], [7, TILE[0]], [1.4, TRIM]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    curve();
    g.stroke();
  }
  outlined(g, vf(g, 280, 308, '#fff0b0', GOLD, '#8a6414'), () => g.arc(ARM_CX, 294, 14, 0, Math.PI * 2), 1.6);
  outlined(g, dyeFill(g, 'red', 282, 306), () => g.arc(ARM_CX, 294, 10.6, 0, Math.PI * 2), 0.8);
  crestMark(g, ARM_CX, 297, 0.66, DYE.cream[0]);
  // Gold caps at the gable's ends, a red tassel under each.
  for (const x of [ga, gb]) {
    outlined(g, GOLD, () => g.arc(x, 314, 3.4, 0, Math.PI * 2), 1);
    ln(g, DYE.red[1], 3, x, 317, x, 334);
    ln(g, DYE.red[0], 1.6, x, 317, x, 334);
  }
}

// Three tiers of roof, each smaller, the top one with gold curls at its ends and the crest standing over its ridge.
function paintArmoryRoof(g, r) {
  const W = ARM_W;
  tiledRoof(g, 0, W, -50, -86, r);
  g.fillStyle = vf(g, -122, -84, PLASTER[1], PLASTER[2]);
  g.fillRect(122, -122, W - 244, 40);
  for (let x = 140; x < W - 150; x += 30) {
    g.fillStyle = r() < 0.75 ? 'rgba(255,214,140,.7)' : 'rgba(255,214,140,.15)';
    g.fillRect(x, -112, 12, 14);
  }
  tiledRoof(g, 112, W - 112, -118, -150, r);
  g.fillStyle = vf(g, -192, -148, WHITE[1], WHITE[2]);
  g.fillRect(ARM_CX - 74, -192, 148, 46);
  for (const x of [ARM_CX - 60, ARM_CX - 16, ARM_CX + 28]) townShoji(g, x, -184, 32, 30, true);
  for (const x of [ARM_CX - 76, ARM_CX + 70]) post(g, x, -194, -146, 6);
  ln(g, TRIM, 1.2, ARM_CX - 76, -150, ARM_CX + 76, -150);
  tiledRoof(g, ARM_CX - 92, ARM_CX + 92, -188, -220, r);
  // The ridge's gold curls.
  for (const sd of [-1, 1]) {
    const x = ARM_CX + sd * 72;
    outlined(g, vf(g, -246, -218, '#fff0b0', GOLD, '#8a6414'), () => {
      g.moveTo(x, -220);
      g.quadraticCurveTo(x + sd * 12, -226, x + sd * 6, -240);
      g.quadraticCurveTo(x - sd * 2, -232, x - sd * 4, -220);
      g.closePath();
    }, 1.2);
  }
  // The crest over the ridge: a post, a gold disc, the big crescent.
  outlined(g, LAC[1], () => g.rect(ARM_CX - 2.4, -246, 4.8, 28), 1);
  outlined(g, vf(g, -264, -236, '#fff0b0', GOLD, '#8a6414'), () => g.arc(ARM_CX, -250, 13, 0, Math.PI * 2), 1.6);
  outlined(g, dyeFill(g, 'red', -262, -238), () => g.arc(ARM_CX, -250, 9.6, 0, Math.PI * 2), 0.8);
  crestMark(g, ARM_CX, -248, 0.6, DYE.cream[0]);
  outlined(g, vf(g, -300, -262, '#fff0b0', GOLD, '#a87818'), () => {
    g.arc(ARM_CX, -262, 40, Math.PI * 1.12, Math.PI * 1.88);
    g.arc(ARM_CX, -252, 34, Math.PI * 1.86, Math.PI * 1.14, true);
    g.closePath();
  }, 1.8);
  // Lanterns under the low eave.
  for (let x = 30; x < W - 20; x += 64) stamp(g, townLanternSprite(Math.round(x / 64) % 2 === 0), x, -46);
}

const armorySprite = (part) =>
  part === 'ground'
    ? sprite('armground', [-30, 296, ARM_W + 60, 140], (g) => paintArmoryGround(g, seeded(seedOf('armground'))))
    : part === 'front'
      ? sprite('armfront', [-40, -60, ARM_W + 80, 400], (g) => paintArmoryFront(g, seeded(seedOf('armfront'))))
      : sprite('armroof', [-40, -306, ARM_W + 80, 300], (g) => paintArmoryRoof(g, seeded(seedOf('armroof'))));

// A tall banner off a pillar: deep red, a gold edge, the crest, an indigo hem with a fringe.
const armBannerSprite = () =>
  sprite('armbanner', [-20, -4, 40, 176], (g) => {
    outlined(g, vf(g, -2, 4, '#fff0b0', GOLD, '#8a6414'), () => g.rect(-19, -2, 38, 5), 1);
    outlined(g, dyeFill(g, 'red', 3, 150), () => g.rect(-15, 3, 30, 148), 1.4);
    g.strokeStyle = TRIM;
    g.lineWidth = 1;
    g.strokeRect(-12, 7, 24, 140);
    outlined(g, vf(g, 14, 44, '#fff0b0', GOLD, '#8a6414'), () => g.arc(0, 30, 11, 0, Math.PI * 2), 1.2);
    crestMark(g, 0, 33, 0.55, DYE.red[1]);
    for (const [y, kind] of [[66, 'diamond'], [88, 'ring'], [110, 'diamond']]) norenMark(g, kind, 0, y);
    outlined(g, dyeFill(g, 'indigo', 128, 152), () => g.rect(-15, 130, 30, 22), 1.2);
    g.fillStyle = GOLD;
    for (let x = -13; x < 14; x += 3.4) g.fillRect(x, 152, 1.4, 8);
  });

// A four-point twinkle for the gold.
const twinkleSprite = () =>
  sprite('armtwinkle', [-12, -12, 24, 24], (g) => {
    g.fillStyle = '#fff8dc';
    g.beginPath();
    g.moveTo(0, -11);
    g.quadraticCurveTo(0.8, -0.8, 11, 0);
    g.quadraticCurveTo(0.8, 0.8, 0, 11);
    g.quadraticCurveTo(-0.8, 0.8, -11, 0);
    g.quadraticCurveTo(-0.8, -0.8, 0, -11);
    g.fill();
    blob(g, '#ffffff', 0, 0, 2.2, 2.2);
  });

// The light out of the door on the street, baked; drawn after the street so it lies on the paving.
const doorPoolSprite = () =>
  sprite('armpool', [-130, -60, 260, 92], (g) => {
    const p = g.createRadialGradient(0, 0, 4, 0, 0, 120);
    p.addColorStop(0, 'rgba(255,214,140,.42)');
    p.addColorStop(1, 'rgba(255,214,140,0)');
    g.save();
    g.scale(1, 0.24);
    g.fillStyle = p;
    g.fillRect(-130, -125, 260, 250);
    g.restore();
    const up = g.createRadialGradient(0, -6, 4, 0, -6, 70);
    up.addColorStop(0, 'rgba(255,214,140,.22)');
    up.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = up;
    g.fillRect(-90, -60, 180, 60);
  });

// The outfitter, and what moves on it.
function drawArmory(g, h, view, now) {
  const x = h.x;
  const dy = h.dy;
  stamp(g, armorySprite('ground'), x, dy);
  stamp(g, armorySprite('front'), x, dy);
  if (dy - 6 > view.t) stamp(g, armorySprite('roof'), x, dy);
  // The tall banners sway from their tops.
  ARM_BANNERS.forEach((bx, k) => {
    g.save();
    g.translate(x + bx, ARM_BANNER_TOP + dy);
    g.transform(1, 0, Math.sin(now * 0.0015 + k * 2.1) * 0.05, 1, 0, 0);
    stamp(g, armBannerSprite());
    g.restore();
  });
  // A tailor walks the left wing's windows upstairs, holding a coat up to the light now and then.
  g.save();
  g.beginPath();
  for (let k = 0; k < 3; k++) g.rect(x + 16 + k * 64, 144 + dy, 54, 56);
  g.clip();
  const u = 0.5 - 0.5 * Math.cos(now / 4200);
  const tx = x + 26 + u * 170;
  const hold = Math.sin(now / 4200) > 0.85;
  g.fillStyle = 'rgba(60,30,10,.5)';
  g.beginPath();
  g.arc(tx, 166 + dy, 7, 0, Math.PI * 2);
  g.rect(tx - 9, 174 + dy, 18, 30);
  if (hold) g.rect(tx + 10, 158 + dy, 18, 40);
  g.fill();
  g.restore();
  // Motes drifting up in the door's light.
  g.fillStyle = '#ffe6a8';
  for (let k = 0; k < 9; k++) {
    const v = (now / (5200 + hash(k) * 3000) + hash(k + 9)) % 1;
    g.globalAlpha = Math.sin(v * Math.PI) * 0.8;
    g.fillRect(x + DOOR_A + 20 + hash(k * 3.3) * (DOOR_B - DOOR_A - 40) + Math.sin(now / 900 + k) * 4, 414 + dy - v * 96, 1.8, 1.8);
  }
  g.globalAlpha = 1;
  // A gleam runs across the sign every few seconds.
  const sweep = (now % 4800) / 700;
  if (sweep < 1) {
    const [sx0, sy0, sx1, sy1] = ARM_SIGN;
    g.save();
    g.beginPath();
    g.rect(x + sx0 - 4, sy0 - 4 + dy, sx1 - sx0 + 8, sy1 - sy0 + 8);
    g.clip();
    const gx = x + sx0 - 40 + sweep * (sx1 - sx0 + 80);
    g.fillStyle = 'rgba(255,248,220,.35)';
    g.beginPath();
    g.moveTo(gx, sy0 - 4 + dy);
    g.lineTo(gx + 16, sy0 - 4 + dy);
    g.lineTo(gx - 8, sy1 + 4 + dy);
    g.lineTo(gx - 24, sy1 + 4 + dy);
    g.closePath();
    g.fill();
    g.restore();
  }
  // The gold catches the light, one piece after another.
  const i = Math.floor(now / 700) % ARM_GLINTS.length;
  const p = (now % 700) / 700;
  const [gx, gy] = ARM_GLINTS[i];
  const s = Math.sin(p * Math.PI);
  if (s > 0.05) {
    g.save();
    g.translate(x + gx, gy + dy);
    g.rotate(p * 1.2);
    g.scale(s, s);
    stamp(g, twinkleSprite());
    g.restore();
  }
}

// After the street: the door's light on the paving, breathing.
function drawArmoryPool(g, t, vis, now) {
  for (const h of t.houses) {
    if (h.kind !== 'armory' || !vis(h.x + ARM_CX, 140)) continue;
    g.globalAlpha = 0.8 + 0.2 * Math.sin(now / 650);
    stamp(g, doorPoolSprite(), h.x + ARM_CX, 420 + h.dy);
    g.globalAlpha = 1;
  }
}

// ---------- Big things: the Lantern Gate, the watchtower, the well, the shrine, the temple ----------

function bigLantern(g, cx, top, w, hgt) {
  ln(g, INK, 1.6, cx, top - 12, cx, top);
  outlined(g, hf(g, cx - w / 2, cx + w / 2, LIT[2], LIT[0], LIT[1]), () => g.ellipse(cx, top + hgt / 2, w / 2, hgt / 2, 0, 0, Math.PI * 2), 2);
  g.strokeStyle = 'rgba(90,50,10,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 1; k < 10; k++) {
    const y = top + (hgt * k) / 10;
    const half = (w / 2) * Math.sqrt(1 - ((y - top - hgt / 2) / (hgt / 2)) ** 2);
    g.moveTo(cx - half, y);
    g.lineTo(cx + half, y);
  }
  g.stroke();
  for (const y of [top - 3, top + hgt - 5]) outlined(g, '#1a1410', () => g.roundRect(cx - w * 0.3, y, w * 0.6, 8, 2), 1.4);
  g.strokeStyle = 'rgba(120,60,10,.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, top + hgt / 2, w * 0.2, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(120,60,10,.5)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(cx, top + hgt / 2, w * 0.13, 0, Math.PI * 2);
  g.stroke();
}

// The Lantern Gate: two great lacquered posts you walk between, a tiled roof, a plaque. Its lantern hangs apart, so it can sway.
const gateSprite = () =>
  sprite('tgate', [-200, 60, 400, 364], (g) => {
    const r = seeded(911);
    for (const x of [-132, 110]) {
      outlined(g, vf(g, 404, 420, '#6a6a66', '#2e2f32'), () => g.rect(x - 8, 400, 38, 20), 1.6);
      outlined(g, hf(g, x, x + 22, LAC[0], LAC[2]), () => g.rect(x, 136, 22, 266), 2);
      for (const y of [170, 380]) outlined(g, TRIM, () => g.rect(x - 1, y, 24, 4), 0.8);
      stamp(g, townLanternSprite(true), x + 11, 250);
    }
    outlined(g, vf(g, 150, 166, LAC[0], LAC[2]), () => g.rect(-156, 150, 312, 14), 1.8);
    ln(g, TRIM, 1.2, -154, 152, 154, 152);
    tiledRoof(g, -168, 168, 132, 98, r);
    outlined(g, LAC[2], () => g.rect(-26, 102, 52, 30), 1.6);
    outlined(g, TRIM, () => g.rect(-22, 106, 44, 22), 1);
    outlined(g, LAC[2], () => g.rect(-19, 109, 38, 16), 0.8);
    norenMark(g, 'diamond', 0, 117);
  });
const gateLanternSprite = () => sprite('tgatelamp', [-48, -14, 96, 152], (g) => bigLantern(g, 0, 0, 84, 124));

// The five-storey pagoda behind the temple, on the back row: a dark shape, a lit window, gold rings on its spire.
const pagodaSprite = () =>
  lowSprite('tpagoda', [-140, -60, 280, 500], (g) => {
    const tiers = 5;
    let y = 436;
    for (let k = 0; k < tiers; k++) {
      const w = 116 - k * 14;
      const hgt = 64 - k * 4;
      g.fillStyle = '#0e1828';
      g.fillRect(-w / 2 + 10, y - hgt, w - 20, hgt);
      if (k < 3) {
        g.fillStyle = 'rgba(255,214,140,.5)';
        g.fillRect(-6, y - hgt + 14, 12, 14);
      }
      y -= hgt;
      const roofW = w + 46;
      g.fillStyle = '#0a1220';
      g.beginPath();
      g.moveTo(-roofW / 2, y + 6);
      g.quadraticCurveTo(-roofW * 0.3, y + 2, -w * 0.36, y - 12);
      g.lineTo(w * 0.36, y - 12);
      g.quadraticCurveTo(roofW * 0.3, y + 2, roofW / 2, y + 6);
      g.lineTo(roofW / 2 - 6, y + 10);
      g.lineTo(-roofW / 2 + 6, y + 10);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(214,222,236,.25)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-roofW / 2, y + 6);
      g.quadraticCurveTo(-roofW * 0.3, y + 2, -w * 0.36, y - 12);
      g.lineTo(w * 0.36, y - 12);
      g.stroke();
      y -= 12;
    }
    ln(g, '#0a1220', 4, 0, y, 0, y - 80);
    for (let k = 0; k < 7; k++) {
      g.strokeStyle = 'rgba(201,162,74,.75)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, y - 14 - k * 8, 7 - k * 0.5, 2, 0, 0, Math.PI * 2);
      g.stroke();
    }
    blob(g, 'rgba(240,207,120,.9)', 0, y - 84, 3, 3);
  });

// The castle keep on its hill, far off in the long picture (art.js bakes it into the backdrop).
export function townCastle(g, x, base) {
  g.fillStyle = '#0d182b';
  g.beginPath();
  g.moveTo(x - 260, base + 40);
  g.quadraticCurveTo(x - 120, base - 20, x - 60, base - 30);
  g.lineTo(x + 70, base - 30);
  g.quadraticCurveTo(x + 140, base - 20, x + 280, base + 40);
  g.closePath();
  g.fill();
  // The stone base, then four tiers of pale walls under dark roofs.
  g.fillStyle = '#111d30';
  g.beginPath();
  g.moveTo(x - 64, base - 30);
  g.lineTo(x - 52, base - 64);
  g.lineTo(x + 52, base - 64);
  g.lineTo(x + 64, base - 30);
  g.closePath();
  g.fill();
  let y = base - 64;
  for (let k = 0; k < 4; k++) {
    const w = 92 - k * 18;
    const hgt = 22 - k * 2;
    g.fillStyle = '#26344a';
    g.fillRect(x - w / 2, y - hgt, w, hgt);
    g.fillStyle = 'rgba(255,214,140,.55)';
    for (let wx = x - w / 2 + 8; wx < x + w / 2 - 6; wx += 14) if ((wx + k * 3) % 3 < 1.6) g.fillRect(wx, y - hgt + 6, 4, 5);
    y -= hgt;
    const rw = w + 26;
    g.fillStyle = '#0a1322';
    g.beginPath();
    g.moveTo(x - rw / 2, y + 4);
    g.quadraticCurveTo(x - rw * 0.32, y, x - w * 0.34, y - 9);
    g.lineTo(x + w * 0.34, y - 9);
    g.quadraticCurveTo(x + rw * 0.32, y, x + rw / 2, y + 4);
    g.closePath();
    g.fill();
    y -= 8;
  }
  g.fillStyle = 'rgba(201,162,74,.8)';
  g.fillRect(x - 12, y - 3, 4, 4);
  g.fillRect(x + 8, y - 3, 4, 4);
}

// ---------- Trees and plants ----------

function trunk(g, x, base, top, w, lean, dark = false) {
  outlined(g, hf(g, x - w, x + w, dark ? '#3a2a1e' : '#5a4030', '#1e140c'), () => {
    g.moveTo(x - w, base);
    g.quadraticCurveTo(x - w * 0.6 + lean * 0.4, (base + top) / 2, x - w * 0.4 + lean, top);
    g.lineTo(x + w * 0.4 + lean, top);
    g.quadraticCurveTo(x + w * 0.6 + lean * 0.4, (base + top) / 2, x + w, base);
    g.closePath();
  }, 1.8);
}

// A crown of leaves: many overlapping blobs, darker underneath, light on top.
// size: how big each clump is; many small clumps read as leaves, a few big ones as coins.
function crown(g, r, cx, cy, rx, ry, colors, n = 34, size = 1) {
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const shade = clamp((y - (cy - ry)) / (ry * 2), 0, 0.999);
    const c = colors[Math.floor((1 - shade) * colors.length)];
    const w = (8 + r() * 8) * size;
    const h = (5 + r() * 4) * size;
    blob(g, 'rgba(6,7,8,.55)', x, y + 1.4, w + 1, h + 1);
    blob(g, c, x, y, w, h);
  }
}

const TREES = {
  ginkgo: [[-230, 0, 460, 424], (g) => {
    const r = seeded(6060);
    trunk(g, 0, 420, 230, 26, -6);
    for (const [ex, ey] of [[-110, 120], [100, 110], [-40, 70], [50, 60], [-150, 190], [150, 180]]) ln(g, '#2a1c12', 7, 0, 250, ex * 0.5, ey + 60, ex, ey);
    crown(g, r, 0, 140, 200, 110, ['#7a5218', '#a8782a', '#c8982e', '#e0b844', '#f0cc5a'], 420, 0.62);
    // The rope round its trunk, and its paper zigzags.
    g.strokeStyle = '#c8b48a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(-24, 352);
    g.quadraticCurveTo(0, 364, 24, 352);
    g.stroke();
    for (const x of [-14, 0, 14]) outlined(g, '#f2ece0', () => {
      g.moveTo(x - 3, 358);
      g.lineTo(x + 3, 358);
      g.lineTo(x, 366);
      g.lineTo(x + 3, 374);
      g.lineTo(x - 2, 374);
      g.closePath();
    }, 0.6);
    // Fallen leaves round its foot.
    for (let k = 0; k < 120; k++) blob(g, ['#d8a83a', '#f0cc5a', '#8a5e1c'][k % 3], (r() - 0.5) * 300, 416 + r() * 5, 2.4, 1.2);
  }],
  willow: [[-90, 150, 180, 274], (g) => {
    const r = seeded(808);
    trunk(g, 0, 420, 210, 9, 14, true);
    crown(g, r, 14, 196, 54, 30, ['#2a3a22', '#3e5230', '#5a6e3a'], 60, 0.6);
  }],
  plum: [[-84, 210, 168, 214], (g) => {
    const r = seeded(4040);
    trunk(g, 0, 420, 320, 8, 10, true);
    for (const [ex, ey] of [[-60, 250], [56, 240], [10, 222], [-30, 290], [64, 300]]) ln(g, '#24180e', 3, 6, 330, ex * 0.6, (ey + 330) / 2, ex, ey);
    for (let k = 0; k < 120; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      blob(g, r() < 0.8 ? '#efe6d2' : '#d8c8a8', Math.cos(a) * 70 * d, 270 + Math.sin(a) * 50 * d, 2.4, 2.4);
    }
  }],
  maple: [[-96, 150, 192, 274], (g) => {
    const r = seeded(5151);
    trunk(g, 0, 420, 270, 9, -8, true);
    crown(g, r, -4, 230, 84, 64, ['#5a2e1a', '#7a4428', '#a8643e', '#c88a4a'], 200, 0.6);
  }],
  cherry: [[-140, 110, 280, 314], (g) => {
    const r = seeded(1234);
    trunk(g, 0, 420, 270, 12, 8, true);
    for (const [ex, ey] of [[-110, 200], [110, 190], [-50, 150], [60, 140]]) ln(g, '#24180e', 5, 4, 280, ex * 0.5, (ey + 280) / 2, ex, ey);
    crown(g, r, 0, 200, 124, 78, ['#a86a78', '#c88a96', '#e8b4be', '#f6d8dc'], 300, 0.6);
    for (let k = 0; k < 80; k++) blob(g, ['#f2c4cc', '#e8b4be'][k % 2], (r() - 0.5) * 220, 416 + r() * 5, 2, 1);
  }],
  bamboo: [[-56, 50, 112, 374], (g) => {
    const r = seeded(9090);
    for (let k = 0; k < 8; k++) {
      const x = -36 + k * 10 + r() * 6;
      const top = 70 + r() * 70;
      ln(g, INK, 5.4, x, 420, x + (r() - 0.5) * 18, top);
      ln(g, k % 2 ? '#4a6a3a' : '#3a5a30', 3.4, x, 420, x + (r() - 0.5) * 18, top);
      for (let y = 400; y > top + 10; y -= 34) ln(g, '#1e2e18', 1.2, x - 2.4, y, x + 2.4, y);
    }
    for (let k = 0; k < 40; k++) {
      const x = -50 + r() * 100;
      const y = 70 + r() * 200;
      g.fillStyle = r() < 0.5 ? '#3e5a34' : '#2a3e24';
      g.beginPath();
      g.ellipse(x, y, 9, 2.2, (r() - 0.5) * 1.2, 0, Math.PI * 2);
      g.fill();
    }
  }],
  bigpine: [[-120, 130, 240, 294], (g) => {
    const r = seeded(7707);
    outlined(g, hf(g, -10, 10, '#5a4030', '#2a1c12'), () => {
      g.moveTo(-10, 420);
      g.quadraticCurveTo(-18, 330, 10, 260);
      g.quadraticCurveTo(30, 210, 6, 160);
      g.lineTo(18, 160);
      g.quadraticCurveTo(42, 210, 22, 262);
      g.quadraticCurveTo(-2, 330, 10, 420);
      g.closePath();
    }, 1.8);
    for (const [x, y, w] of [[-60, 250, 64], [50, 210, 56], [0, 160, 46], [70, 290, 40], [-40, 196, 40]]) {
      outlined(g, vf(g, y - 16, y + 10, '#2e4a36', '#12241a'), () => g.ellipse(x, y, w, 15, 0, 0, Math.PI * 2), 1.6);
      g.fillStyle = 'rgba(200,220,180,.12)';
      g.fillRect(x - w * 0.6, y - 12, w * 1.2, 1.6);
      for (let k = 0; k < 8; k++) ln(g, 'rgba(10,20,14,.5)', 1, x - w * 0.7 + r() * w * 1.4, y - 8, x - w * 0.7 + r() * w * 1.4, y + 8);
    }
  }],
};
const treeSprite = (k) => sprite(`ttree${k}`, TREES[k][0], TREES[k][1]);

// A willow's fronds hang apart from its trunk, so they can sway.
const frondSprite = () =>
  sprite('tfronds', [-80, 0, 160, 230], (g) => {
    const r = seeded(4242);
    for (let k = 0; k < 46; k++) {
      const x = -60 + r() * 130;
      const len = 120 + r() * 100;
      g.strokeStyle = r() < 0.5 ? 'rgba(110,130,70,.85)' : 'rgba(70,96,50,.9)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, r() * 20);
      g.quadraticCurveTo(x + 6, len * 0.5, x + 2, len);
      g.stroke();
      for (let y = 20; y < len; y += 10) blob(g, 'rgba(120,146,80,.7)', x + 3 + Math.sin(y) * 1.4, y, 1.6, 3);
    }
  });

// ---------- Stalls ----------

// Each stall's roof: two dyes in stripes (Nov 9; they were near black).
const STALLS = {
  skewer: { cloth: ['red', 'cream'], keeper: 'griller', icon: 'bowl' },
  fruit: { cloth: ['moss', 'cream'], keeper: 'fruit', icon: 'vase' },
  toys: { cloth: ['saffron', 'indigo'], keeper: 'toyman', icon: 'fan' },
  goldfish: { cloth: ['sky', 'cream'], keeper: 'scoop', icon: 'fish' },
  masks: { cloth: ['indigo', 'saffron'], keeper: 'masker', icon: 'fan' },
  fortune: { cloth: ['rose', 'cream'], keeper: 'fortune', icon: 'lantern' },
};

// The back of a stall: posts, a scalloped awning, what hangs at the back. The keeper stands in front of this, behind the counter.
const stallBackSprite = (k) =>
  sprite(`tsb${k}`, [-76, 294, 152, 130], (g) => {
    const r = seeded(k.length * 91);
    const cloth = STALLS[k].cloth;
    for (const x of [-56, 52]) post(g, x, 334, 420, 4);
    if (k === 'masks') {
      for (let row = 0; row < 2; row++) {
        for (let x = -44; x <= 44; x += 16) {
          outlined(g, vf(g, 350 + row * 22, 366 + row * 22, '#f2ece0', '#bfb59c'), () => g.ellipse(x, 358 + row * 22, 6, 8, 0, 0, Math.PI * 2), 1);
          g.fillStyle = INK;
          g.fillRect(x - 3.4, 356 + row * 22, 2.2, 1.4);
          g.fillRect(x + 1.2, 356 + row * 22, 2.2, 1.4);
        }
      }
    } else if (k === 'fortune') {
      for (const y of [356, 372]) {
        ln(g, 'rgba(20,14,8,.8)', 0.8, -50, y, 50, y);
        for (let x = -46; x < 48; x += 7 + r() * 5) outlined(g, '#f2ece0', () => g.rect(x, y, 3, 7), 0.5);
      }
    } else if (k === 'skewer') {
      outlined(g, vf(g, 350, 372, '#3a3632', '#141210'), () => g.rect(-30, 352, 60, 18), 1.4);
    } else if (k === 'toys') {
      ln(g, LAC[1], 3, -50, 364, 50, 364);
      for (let x = -40; x <= 40; x += 20) outlined(g, ['#e6dfcc', '#d8a04a', '#3d5d86'][Math.abs(x / 20) % 3], () => g.arc(x, 376, 6, 0, Math.PI * 2), 1);
    }
    // The awning in stripes, a little peaked roof over it, a red lantern at the corner.
    striped(g, -66, 66, 324, 16, cloth[0], cloth[1], 11);
    outlined(g, dyeFill(g, cloth[0], 302, 324), () => {
      g.moveTo(-70, 324);
      g.lineTo(-40, 304);
      g.lineTo(40, 304);
      g.lineTo(70, 324);
      g.closePath();
    }, 1.4);
    g.fillStyle = 'rgba(255,240,210,.16)';
    g.fillRect(-40, 305, 80, 1.6);
    outlined(g, LAC[2], () => g.rect(-72, 321, 144, 5), 1.2);
    outlined(g, DYE.cream[0], () => g.arc(0, 313, 8, 0, Math.PI * 2), 1);
    shopIcon(g, STALLS[k].icon, 0, 313, 5.6, DYE[cloth[0]][1], DYE.cream[0]);
    stamp(g, redLanternSprite(), 62, 342);
  });

const stallFrontSprite = (k) =>
  sprite(`tsf${k}`, [-64, 372, 128, 52], (g) => {
    const r = seeded(k.length * 57);
    if (k === 'goldfish') {
      outlined(g, vf(g, 390, 420, '#5e5e5a', '#2a2a28'), () => g.roundRect(-52, 396, 104, 24, 4), 1.6);
      blob(g, '#1a2c46', 0, 398, 48, 4);
      for (let i = 0; i < 9; i++) blob(g, i % 3 ? '#e0a040' : '#f2ece0', -40 + r() * 80, 398 + (r() - 0.5) * 3, 3.4, 1.4);
      return;
    }
    outlined(g, vf(g, 394, 420, LAC[0], LAC[2]), () => g.rect(-54, 394, 108, 26), 1.6);
    g.fillStyle = 'rgba(255,230,180,.12)';
    g.fillRect(-53, 395, 106, 1.4);
    if (k === 'skewer') {
      outlined(g, '#1a1816', () => g.rect(-40, 386, 80, 9), 1.4);
      g.fillStyle = vf(g, 386, 394, '#ffb050', '#a84a10');
      g.fillRect(-37, 388, 74, 5);
      for (let x = -34; x < 36; x += 8) {
        ln(g, '#c8b48a', 1, x, 384, x + 6, 380);
        blob(g, '#8a4a24', x + 2, 383, 2.6, 1.8);
      }
    } else if (k === 'fruit') {
      for (const [cx, c] of [[-30, '#e0a040'], [0, '#c8b048'], [30, '#a8643e']]) {
        outlined(g, '#6e5634', () => g.ellipse(cx, 392, 15, 4, 0, 0, Math.PI * 2), 1);
        for (const [dx, dy] of [[-8, 0], [0, 0], [8, 0], [-4, -6], [4, -6], [0, -12]]) outlined(g, c, () => g.arc(cx + dx, 388 + dy, 4, 0, Math.PI * 2), 0.9);
      }
    } else if (k === 'toys') {
      for (let x = -40; x <= 40; x += 16) outlined(g, ['#e6dfcc', '#d8a04a', '#3d5d86', '#a8643e'][Math.abs(x) % 4], () => {
        g.moveTo(x - 5, 392);
        g.lineTo(x + 5, 392);
        g.lineTo(x, 384);
        g.closePath();
      }, 0.9);
    } else if (k === 'masks') {
      for (const x of [-30, 0, 30]) {
        outlined(g, '#efe6d2', () => g.ellipse(x, 389, 7, 5, 0, 0, Math.PI * 2), 1);
        g.fillStyle = INK;
        g.fillRect(x - 4, 388, 2.4, 1.4);
        g.fillRect(x + 1.6, 388, 2.4, 1.4);
      }
    } else if (k === 'fortune') {
      outlined(g, LAC[1], () => g.rect(-20, 382, 40, 12), 1.2);
      for (let x = -16; x < 18; x += 3) ln(g, '#d8c08a', 0.9, x, 382, x + (r() - 0.5) * 2, 374);
    }
  });

// A paper windmill, spinning on the toy stall.
const windmillSprite = () =>
  sprite('twindmill', [-9, -9, 18, 18], (g) => {
    for (let n = 0; n < 4; n++) {
      g.rotate(Math.PI / 2);
      outlined(g, n % 2 ? '#e6dfcc' : '#d8a04a', () => {
        g.moveTo(0, 0);
        g.lineTo(8, -1);
        g.lineTo(5.6, -7);
        g.closePath();
      }, 0.8);
    }
    blob(g, GOLD, 0, 0, 1.4, 1.4);
  });

// ---------- Animals ----------

const pigeonSprite = (fly, fr) =>
  sprite(`tpig${fly ? 1 : 0}${fr}`, [-10, -14, 20, 16], (g) => {
    if (fly) {
      blob(g, '#6a6e78', 0, -6, 5.4, 2.6);
      blob(g, '#4a4e58', 4.6, -7.6, 2.2, 2.2);
      g.fillStyle = '#8a8e98';
      g.beginPath();
      g.moveTo(-3, -6);
      g.lineTo(fr ? -6 : -4, fr ? -13 : 0);
      g.lineTo(3, -6);
      g.closePath();
      g.fill();
      return;
    }
    blob(g, '#6a6e78', 0, -4, 5, 3.4);
    blob(g, '#4a4e58', fr ? 4.4 : 3.6, fr ? -2.4 : -8, 2.2, 2.2);
    ln(g, '#c8a060', 0.8, -1, -1, -1, 0);
    ln(g, '#c8a060', 0.8, 1.4, -1, 1.4, 0);
    blob(g, '#3a3e48', -4.6, -3.4, 2.4, 1.4);
  });

const catSprite = (run, fr) =>
  sprite(`tcat${run ? 1 : 0}${fr}`, [-16, -20, 32, 22], (g) => {
    const fur = '#1c1c20';
    if (run) {
      blob(g, fur, 0, -7, 10, 4);
      blob(g, fur, 9, -10, 4, 3.6);
      for (const [x, y] of [[11, -14], [7, -14]]) {
        g.fillStyle = fur;
        g.beginPath();
        g.moveTo(x - 1.6, y + 2);
        g.lineTo(x, y - 2);
        g.lineTo(x + 1.6, y + 2);
        g.fill();
      }
      ln(g, fur, 2, -8, -8, -15, fr ? -14 : -4);
      for (const [x, d] of [[-6, fr ? -4 : 4], [6, fr ? 4 : -4]]) ln(g, fur, 2, x, -5, x + d, 0);
      blob(g, '#e0b040', 10.6, -10.6, 0.9, 0.9);
      return;
    }
    blob(g, fur, 0, -7, 6, 7);
    blob(g, fur, 1, -15, 4.4, 4);
    for (const x of [-2, 3.4]) {
      g.fillStyle = fur;
      g.beginPath();
      g.moveTo(x - 1.6, -17);
      g.lineTo(x, -21);
      g.lineTo(x + 1.6, -17);
      g.fill();
    }
    g.strokeStyle = fur;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-4, -2);
    g.quadraticCurveTo(-12, -2, fr ? -11 : -13, fr ? -10 : -6);
    g.stroke();
    blob(g, '#e0b040', -0.6, -15.4, 0.9, 0.9);
    blob(g, '#e0b040', 2.8, -15.4, 0.9, 0.9);
  });

const dogSprite = (awake, fr) =>
  sprite(`tdog${awake ? 1 : 0}${fr}`, [-18, -24, 36, 26], (g) => {
    const fur = '#b0804a';
    if (!awake) {
      blob(g, fur, 0, -5, 13, 5);
      blob(g, fur, 11, -6, 5, 4);
      blob(g, '#efe6d2', 13, -4.6, 3, 2);
      ln(g, INK, 0.8, 10, -7, 12.4, -7);
      return;
    }
    blob(g, fur, -2, -9, 9, 6);
    blob(g, '#efe6d2', 2, -8, 4, 4);
    blob(g, fur, 6, -17 + (fr ? -1 : 0), 5.4, 5);
    blob(g, '#efe6d2', 9.4, -15 + (fr ? -1 : 0), 3, 2.4);
    for (const x of [3.6, 7.6]) {
      g.fillStyle = fur;
      g.beginPath();
      g.moveTo(x - 2, -20 + (fr ? -1 : 0));
      g.lineTo(x, -25 + (fr ? -1 : 0));
      g.lineTo(x + 2, -20 + (fr ? -1 : 0));
      g.fill();
    }
    blob(g, INK, 7.4, -18 + (fr ? -1 : 0), 0.9, 0.9);
    ln(g, fur, 2.4, -10, -10, -14, fr ? -18 : -15);
    for (const x of [-8, -2, 4]) ln(g, fur, 2.4, x, -5, x, 0);
    if (fr) ln(g, INK, 1, 11, -14, 13, -12);
  });

// A boat moored in a canal: a long dark hull, a lantern on a pole, a coiled rope.
const boatSprite = () =>
  sprite('tboat', [-60, -66, 120, 82], (g) => {
    outlined(g, vf(g, -10, 10, LAC[0], LAC[2]), () => {
      g.moveTo(-56, -10);
      g.quadraticCurveTo(-30, 8, 0, 8);
      g.quadraticCurveTo(30, 8, 56, -12);
      g.lineTo(46, -6);
      g.lineTo(-46, -6);
      g.closePath();
    }, 1.8);
    ln(g, TRIM, 1, -48, -8, 48, -8);
    outlined(g, vf(g, -16, -6, '#8a7650', '#4a3a24'), () => g.rect(-24, -14, 34, 8), 1.2);
    ln(g, LAC[2], 2, 40, -8, 40, -56);
    ln(g, LAC[2], 1.6, 40, -56, 48, -56);
    stamp(g, townLanternSprite(false), 48, -56);
    outlined(g, '#a08a66', () => g.ellipse(22, -9, 6, 2.4, 0, 0, Math.PI * 2), 0.8);
  });

// ---------- Light ----------

// The warm pool under a lantern: on the wall around it and the stones below. Baked once, stamped under every lit one.
const glowSprite = () =>
  sprite('tglow', [-90, -50, 180, 170], (g) => {
    const wall = g.createRadialGradient(0, 22, 4, 0, 22, 74);
    wall.addColorStop(0, 'rgba(255,200,120,.16)');
    wall.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = wall;
    g.fillRect(-90, -50, 180, 150);
    const ground = g.createRadialGradient(0, 104, 2, 0, 104, 60);
    ground.addColorStop(0, 'rgba(255,210,140,.22)');
    ground.addColorStop(1, 'rgba(255,210,140,0)');
    g.save();
    g.translate(0, 104);
    g.scale(1, 0.18);
    g.translate(0, -104);
    g.fillStyle = ground;
    g.fillRect(-90, 44, 180, 120);
    g.restore();
  });

const darkLanternSprite = () =>
  sprite('tchochindark', [-10, -2, 20, 32], (g) => {
    ln(g, INK, 1, 0, 0, 0, 5);
    outlined(g, hf(g, -8, 8, '#4a443a', '#6e665a', '#3a352e'), () => g.ellipse(0, 16, 7.4, 10.4, 0, 0, Math.PI * 2), 1.3);
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 4.4, 8.8, 2.6, 0.8), 1);
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 25.6, 8.8, 2.6, 0.8), 1);
  });

// A soft puff of steam or smoke, scaled as it rises.
const puffSprite = () =>
  sprite('tpuff', [-16, -16, 32, 32], (g) => {
    const p = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    p.addColorStop(0, 'rgba(232,228,216,.55)');
    p.addColorStop(1, 'rgba(232,228,216,0)');
    g.fillStyle = p;
    g.fillRect(-16, -16, 32, 32);
  });

// ---------- The back row and the front layer ----------

// Tall houses behind the street, dark against the sky, a few windows lit. Four tiles, picked by place.
const backTileSprite = (n) =>
  lowSprite(`tback${n}`, [0, 40, BACK_TILE, 400], (g) => {
    const r = seeded(9100 + n * 37);
    let x = -20;
    while (x < BACK_TILE) {
      const w = 90 + r() * 110;
      const top = 120 + r() * 140;
      g.fillStyle = r() < 0.5 ? NIGHT : '#0e1a2c';
      g.fillRect(x, top, w, 440 - top);
      // Its roof, with a thin edge of moonlight.
      g.fillStyle = '#08101d';
      g.beginPath();
      g.moveTo(x - 14, top + 6);
      g.quadraticCurveTo(x + w * 0.15, top + 2, x + w * 0.28, top - 12);
      g.lineTo(x + w * 0.72, top - 12);
      g.quadraticCurveTo(x + w * 0.85, top + 2, x + w + 14, top + 6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(214,222,236,.18)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x + w * 0.28, top - 12);
      g.lineTo(x + w * 0.72, top - 12);
      g.stroke();
      for (let y = top + 18; y < 420; y += 30) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x - 4, y + 18, w + 8, 3);
        for (let wx = x + 8; wx < x + w - 10; wx += 16) {
          if (r() < 0.22) {
            g.fillStyle = r() < 0.6 ? 'rgba(255,214,140,.55)' : 'rgba(255,190,110,.32)';
            g.fillRect(wx, y, 8, 9);
          }
        }
      }
      if (r() < 0.25) {
        // A tree between them.
        for (let k = 0; k < 6; k++) blob(g, '#0a1610', x + w + r() * 20, top + 40 + r() * 40, 22 + r() * 12, 16 + r() * 8);
      }
      x += w + r() * 14;
    }
  });

// The front layer: dark leaves and grass at the bottom edge, branches and lantern strings from the top. Never over the street you stand on.
const FRONT = {
  grass: [[-120, -110, 240, 120], (g) => {
    const r = seeded(31);
    g.strokeStyle = '#05080a';
    for (let k = 0; k < 60; k++) {
      const x = -110 + r() * 220;
      const hgt = 30 + r() * 80;
      g.lineWidth = 2 + r() * 3;
      g.beginPath();
      g.moveTo(x, 10);
      g.quadraticCurveTo(x + (r() - 0.5) * 20, -hgt * 0.5, x + (r() - 0.5) * 40, -hgt);
      g.stroke();
    }
  }],
  fence: [[-160, -90, 320, 100], (g) => {
    for (let x = -150; x < 150; x += 13) {
      g.fillStyle = '#06090c';
      g.fillRect(x, -70 + Math.sin(x) * 6, 9, 80);
      g.fillStyle = 'rgba(214,222,236,.08)';
      g.fillRect(x + 1, -70 + Math.sin(x) * 6, 1.4, 80);
    }
    g.fillStyle = '#06090c';
    g.fillRect(-160, -40, 320, 6);
    g.fillRect(-160, -10, 320, 6);
  }],
  stone: [[-60, -100, 120, 110], (g) => {
    g.fillStyle = '#05080a';
    g.fillRect(-14, -60, 28, 70);
    g.beginPath();
    g.moveTo(-40, -60);
    g.quadraticCurveTo(-14, -70, 0, -96);
    g.quadraticCurveTo(14, -70, 40, -60);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,200,120,.55)';
    g.fillRect(-8, -54, 16, 14);
  }],
  pine: [[-220, -10, 440, 150], (g) => {
    const r = seeded(77);
    ln(g, '#05080a', 6, -220, 8, -60, 34, 120, 26, 220, 44);
    for (let k = 0; k < 7; k++) blob(g, '#06100a', -170 + k * 56 + r() * 20, 40 + r() * 34, 30, 10);
  }],
  ginkgo: [[-220, -10, 440, 160], (g) => {
    const r = seeded(78);
    ln(g, '#0a0806', 8, -220, 4, -40, 50, 220, 20);
    for (let k = 0; k < 140; k++) blob(g, ['#3a2a0e', '#5a420e', '#2a1e0a'][k % 3], -200 + r() * 400, 26 + r() * 70, 6 + r() * 5, 4 + r() * 2);
  }],
  cherry: [[-220, -10, 440, 160], (g) => {
    const r = seeded(79);
    ln(g, '#0a0606', 8, -220, 6, -30, 44, 220, 16);
    for (let k = 0; k < 140; k++) blob(g, ['#3a2228', '#52303a', '#2a181e'][k % 3], -200 + r() * 400, 26 + r() * 70, 6 + r() * 5, 4 + r() * 2);

  }],
  lanterns: [[-260, -10, 520, 120], (g) => {
    g.strokeStyle = '#05080a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-260, 0);
    g.quadraticCurveTo(0, 100, 260, 0);
    g.stroke();
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const x = -260 + u * 520;
      const y = 2 * u * (1 - u) * 100;
      ln(g, '#05080a', 1.4, x, y, x, y + 8);
      outlined(g, hf(g, x - 12, x + 12, LIT[2], LIT[0], LIT[1]), () => g.ellipse(x, y + 24, 11, 15, 0, 0, Math.PI * 2), 1.6);
    }
  }],
};
const frontSprite = (k) => lowSprite(`tfront${k}`, FRONT[k][0], FRONT[k][1]);

// ---------- What lives where: built once from the road's districts, then kept on it ----------

const CROWD_KINDS = {
  market: ['lady', 'porter', 'kid2', 'kid3', 'elder', 'mother', 'sweeper', 'drunk', 'lady', 'porter', 'guest'],
  square: ['elder', 'kid', 'kid2', 'kid3', 'lady', 'mother', 'porter', 'kid2'],
  temple: ['monk', 'elder', 'lady'],
  canal: ['fisher', 'porter', 'lady', 'elder'],
  inn: ['guest', 'drunk', 'lady', 'porter', 'guest'],
};
const CROWD_GAP = { market: 105, square: 90, temple: 360, canal: 230, inn: 140 };
const KIDS = new Set(['kid', 'kid2', 'kid3']);

// The street's height at x (campaign.js's `TOWN_GROUND`): a step's tread on the stairs, else the street there. 420 off the street.
function groundAt(road, x) {
  const s = road.town.steps.find((o) => x >= o.x && x < o.x + 30);
  if (s) return s.top;
  return road.platforms.find((p) => p.street && x >= p.x && x < p.x + p.w)?.y ?? 420;
}

// The open lots between the rows (Nov 9, Adrian: "gaps too, empty spaces"): what stands in each. Mine.
const LOTS = [
  // Past the Lantern Gate, a festival tent.
  { k: 'tent', x: 2045, v: 0 },
  // Between the teahouse and the steps down to the canals, a garden.
  { k: 'garden', x: 3866, w: 110 },
  // On Inn Row's step, a little garden.
  { k: 'garden', x: 7130, w: 56 },
  // The empty end's lot: a tent left half struck.
  { k: 'tent', x: 8220, v: 3, struck: true },
];

function life(road) {
  const t = road.town;
  if (t.life) return t.life;
  const r = seeded(1515);
  const gy = (x) => groundAt(road, x);
  const stalls = [
    ['skewer', 2220], ['goldfish', 2790], ['fruit', 3430], ['fortune', 6850], ['masks', 7310], ['fruit', 7650],
  ].map(([k, x]) => ({ k, x, y: gy(x) }));
  const taken = [...road.vendors.map((v) => v.x), ...stalls.map((s) => s.x)];
  const crowd = [];
  // A few at the festival tent and in the garden.
  crowd.push({ k: 'kid3', x: 1960, f: 1 }, { k: 'lady', x: 2080, f: -1 }, { k: 'mother', x: 3830, f: 1 }, { k: 'kid2', x: 3900, f: -1 });
  for (const s of stalls) crowd.push({ k: STALLS[s.k].keeper, x: s.x, f: -1, keeper: true });
  for (const d of t.districts) {
    const gap = CROWD_GAP[d.k];
    if (!gap) continue;
    for (let x = d.from + 40 + r() * gap; x < d.to - 40; x += gap * (0.6 + r() * 0.8)) {
      // Everyone stands on a stretch of street, off the steps and clear of the banks.
      const seg = road.platforms.find((p) => p.street && x > p.x + 30 && x < p.x + p.w - 30);
      if (!seg || taken.some((v) => Math.abs(v - x) < 40)) continue;
      const kinds = CROWD_KINDS[d.k];
      const k = kinds[Math.floor(r() * kinds.length)];
      const walk = r() < 0.45;
      // A walker keeps to its own stretch: no stairs, no bridges.
      const a = Math.max(x - 40 - r() * 120, d.from, seg.x + 30);
      const b = Math.min(x + 40 + r() * 120, d.to, seg.x + seg.w - 30);
      crowd.push({ k, x, f: r() < 0.5 ? -1 : 1, ...(walk && b - a > 60 && { walk: true, a, b, sp: 22 + r() * 22 }) });
    }
  }
  const trees = [
    ['bigpine', 1480], ['plum', 3930],
    // The willows stand back from the bridges, so their fronds never hide the deck.
    ['willow', 4220], ['willow', 4680], ['willow', 4880], ['willow', 5310], ['willow', 5530], ['willow', 5960],
    ['plum', 7122], ['cherry', 8220], ['maple', 13210], ['cherry', 14000],
    // On the stair a tree stands on the terrace under it (the maple floated off the low one, Adrian, Nov 13).
  ].map(([k, x]) => ({ k, x, y: x > t.stair ? (road.platforms.find((p) => p.stair && x >= p.x && x < p.x + p.w)?.y ?? 420) : gy(x) }));
  // Lanterns: along every shop's eave (dark ones at the empty end), on cords across the market, and on cords across the alleys between roofs.
  const lanterns = [];
  for (const h of t.houses) {
    if (h.kind === 'kura') continue;
    // The outfitter's go red and gold, clear of its hat stand and its gable.
    if (h.kind === 'armory') {
      for (let x = h.x + 120; x < h.x + h.w - 20; x += 86) if (x - h.x < DOOR_A - 40 || x - h.x > DOOR_B + 40) lanterns.push({ x, y: GROUND + 8 + h.dy, red: Math.floor(x / 86) % 2 === 0, glow: true });
      continue;
    }
    // Clear of the hanging sign at its corner.
    for (let x = h.x + 34; x < h.x + h.w - 20; x += 86) if (!SHOPS[h.shop] || x - h.x > 40) lanterns.push({ x, y: GROUND + 8 + h.dy, pale: Math.floor(x / 86) % 3 === 0, red: RED_SHOPS.has(h.shop) && Math.floor(x / 86) % 3 !== 0, dark: !!h.shut, glow: !h.shut });
  }
  const cords = [];
  const hang = (ax, ay, bx, by, sag, n) => {
    ay += gy(ax) - 420;
    by += gy(bx) - 420;
    cords.push({ ax, ay, bx, by, sag });
    for (let k = 1; k <= n; k++) {
      const u = k / (n + 1);
      lanterns.push({ x: ax + (bx - ax) * u, y: ay + (by - ay) * u + Math.sin(u * Math.PI) * sag * 0.95, pale: k % 3 === 0, red: k % 3 === 1 });
    }
  };
  // Across the market, up over the second storey.
  for (let x = 1920; x < 3640; x += 300 + r() * 60) hang(x, 196 + r() * 20, x + 280 + r() * 40, 196 + r() * 20, 34, 4);
  // Not across the outfitter's front: its sign and cloth are there.
  for (let x = 6730; x < 7730; x += 330) hang(x, 200, x + 300, 196, 30, 4);
  // Pennants higher up, across every stretch of the market and Inn Row (none at the empty end).
  const bunting = [];
  for (const p of road.platforms) {
    if (!p.street) continue;
    const d = t.districts.find((o) => p.x + 40 >= o.from && p.x + 40 < o.to)?.k;
    if (d !== 'market' && d !== 'square' && d !== 'inn') continue;
    for (let x = p.x + 10; x + BUNT_W < p.x + p.w; x += BUNT_W + 40 + r() * 80) bunting.push({ x, y: p.y - 300 + r() * 24, v: Math.floor(r() * 4) });
  }
  // Tall flags by the doors, at the stalls and round the lots.
  const flags = [];
  const flag = (x, c, icon) => flags.push({ x, y: gy(x), c, icon });
  for (const h of t.houses) if (SHOPS[h.shop] && !h.shut && r() < 0.75) flag(h.x + 30, SHOPS[h.shop].c, SHOPS[h.shop].icon);
  for (const s of stalls) if (r() < 0.6) flag(s.x - 82, STALLS[s.k].cloth[0], STALLS[s.k].icon);
  for (const [x, c, icon] of [[1915, 'red', 'lantern'], [2135, 'saffron', 'fan'], [3790, 'moss', 'cup']]) flag(x, c, icon);
  // Hanging signs at a corner of each shop.
  const plaques = t.houses.filter((h) => SHOPS[h.shop] && !h.shut && h.kind !== 'inn').map((h) => ({ x: h.x + 4, y: GROUND - 34 + h.dy, shop: h.shop, brush: -1e9 }));
  // Goods out in front of shops and stalls.
  const piles = [];
  for (const h of t.houses) if (SHOPS[h.shop] && !h.shut && r() < 0.55) piles.push({ x: h.x + 46 + r() * 30, n: Math.floor(r() * PILES) });
  for (const s of stalls) if (r() < 0.7) piles.push({ x: s.x + 96, n: Math.floor(r() * PILES) });
  for (const p of piles) p.y = gy(p.x);
  const roofs = road.platforms.filter((p) => p.roof).sort((a, b) => a.x - b.x);
  for (let i = 1; i < roofs.length; i++) hang(roofs[i - 1].x + roofs[i - 1].w - 6, roofs[i - 1].y + 48, roofs[i].x + 6, roofs[i].y + 48, 30, 3);
  // The front layer, placed by where the camera is when each is in the middle of the screen.
  const front = [];
  const near = (x) => t.districts.find((d) => x >= d.from && x < d.to)?.k;
  for (let cx = 1700; cx < t.roofs - 400; cx += 520 + r() * 420) {
    const d = near(cx + 400);
    const top = d === 'temple' ? 'pine' : d === 'square' ? 'ginkgo' : d === 'empty' ? 'cherry' : d === 'market' || d === 'inn' ? 'lanterns' : 'pine';
    if (r() < 0.38) front.push({ k: top, cx, top: true });
    if (r() < 0.6) front.push({ k: d === 'temple' ? 'stone' : d === 'canal' ? 'grass' : r() < 0.5 ? 'fence' : 'grass', cx: cx + 200 + r() * 200 });
  }
  t.life = {
    stalls,
    crowd: crowd.map((p) => ({ ...p, home: p.x, st: { x: p.x, dir: p.f, cower: 0, shove: -1e9, sd: 0 } })),
    trees,
    lanterns,
    cords,
    front,
    bunting,
    flags,
    plaques,
    piles,
    lots: LOTS.map((o) => ({ ...o, y: gy(o.x) })),
    cats: [2150, 5250, 6790, 7950].map((x) => ({ x, home: x, run: 0, gone: 0, dir: 1 })),
    pigeons: [3020, 6870].map((x) => ({ x, fly: 0, dir: 1 })),
    dogs: [{ x: 3300, bark: 0 }],
    boats: t.canals.map(([a, b]) => ({ x: (a + b) / 2 + 10 })),
    steam: [
      ...t.houses.filter((h) => h.shop === 'noodle').map((h) => [h.x + h.w / 2 - 21, 374 + h.dy]),
      ...t.houses.filter((h) => h.kind === 'bath').map(chimneyOf),
      ...t.houses.filter((h) => h.up === 'kiln').map((h) => [h.x + h.w * 0.7 + 8, roofAt(h) + h.dy - 62]),
      ...stalls.filter((s) => s.k === 'skewer').map((s) => [s.x, s.y - 42]),
    ],
    brush: t.houses.map(() => -1e9),
    shut: t.houses.map(() => 0),
  };
  return t.life;
}

// ---------- What the town sees: you, Greg, shots. client.js passes it every frame. ----------

const seen = { x: 0, y: 420, dash: false, greg: null, shots: [], moving: false };
let lastX = 0;
export function townSees(x, y, dash, greg, shots) {
  seen.moving = Math.abs(x - lastX) > 0.6;
  lastX = x;
  Object.assign(seen, { x, y, dash, greg, shots });
}
const shotNear = (x, reach) => seen.shots.some((b) => Math.abs(b.x - x) < reach && b.y > 250);

// ---------- Drawing ----------

let lastNow = 0;

// Behind the bay: the back row and the pagoda. Called before the bay's world sprite, so the bay covers them while you're in it.
export function drawTownBack(g, road, view) {
  const t = road.town;
  const from = Math.floor((view.l * (1 - BACK_P) - BACK_TILE) / BACK_TILE);
  const to = Math.ceil(((view.l + view.w) * (1 - BACK_P)) / BACK_TILE);
  // The back row ends at the stair, and slides off to the left as you climb.
  const last = Math.floor((t.stair * (1 - BACK_P)) / BACK_TILE);
  for (let k = Math.max(1, from); k <= Math.min(to, last); k++) stamp(g, backTileSprite(Math.floor(hash(k) * 4)), k * BACK_TILE + view.l * BACK_P);
  // The pagoda: in the middle of the screen at the market's end, over the teahouse.
  const temple = 3600;
  const px = temple - (temple - view.w / 2) * BACK_P + view.l * BACK_P;
  if (px > view.l - 160 && px < view.l + view.w + 160) stamp(g, pagodaSprite(), px, 0);
  // Near the valley's gate the back row is gone: mist drifts along the hills there, so the far roofs stand in it (Adrian, Nov 13).
  const near = clamp((view.l + view.w - (t.stair - 300)) / 700, 0, 1);
  if (near > 0) drawValleyMist(g, view, near, performance.now());
}

// A long soft wisp of mist, baked once.
const mistSprite = () =>
  sprite('valleymist', [-160, -34, 320, 68], (g) => {
    g.scale(1, 0.22);
    const d = g.createRadialGradient(0, 0, 8, 0, 0, 155);
    d.addColorStop(0, 'rgba(150,168,198,.5)');
    d.addColorStop(0.6, 'rgba(150,168,198,.18)');
    d.addColorStop(1, 'rgba(150,168,198,0)');
    g.fillStyle = d;
    g.fillRect(-160, -155, 320, 310);
  });
// Eight wisps at different speeds and heights, each slowly thickening and thinning, wrapping round the screen.
function drawValleyMist(g, view, near, now) {
  const c = mistSprite();
  const span = view.w + 640;
  for (let k = 0; k < 8; k++) {
    const x = view.l - 320 + ((hash(k + 31) * span + (now / 1000) * (5 + (k % 4) * 3)) % span);
    const y = 228 + (k % 4) * 20 + Math.sin(now / 3200 + k) * 4;
    const s = 1 + (k % 3) * 0.45;
    g.globalAlpha = near * (0.45 + 0.3 * Math.sin(now / 4100 + k * 1.7));
    g.drawImage(c, x - 160 * s, y - 34 * s, 320 * s, 68 * s);
  }
  g.globalAlpha = 1;
}

export function drawTownWorld(g, road, view, l, right, now) {
  const t = road.town;
  const L = life(road);
  const dt = clamp(now - lastNow, 0, 60);
  lastNow = now;
  const vis = (x, half) => x + half > l && x - half < right;
  // The street, its steps, the canals and the bridges in 2.5D (Dec 7, townground.js), under everything standing on them.
  drawTownGround(g, road, view);

  // The Lantern Gate: behind everything else in the street.
  if (vis(1760, 210)) {
    const gdy = groundAt(road, 1760) - 420;
    stamp(g, gateSprite(), 1760, gdy);
    g.save();
    g.translate(1760, 166 + gdy);
    g.rotate(Math.sin(now * 0.0009) * 0.025);
    stamp(g, gateLanternSprite());
    g.restore();
  }
  // Trees that stand behind the houses' line: the ginkgo, the bamboo, the big pines.
  for (const tr of L.trees) {
    if ((tr.k === 'ginkgo' || tr.k === 'bamboo' || tr.k === 'bigpine') && vis(tr.x, 240)) {
      if (tr.k === 'bamboo') {
        g.save();
        g.translate(tr.x, tr.y);
        g.transform(1, 0, Math.sin(now * 0.0012 + tr.x) * 0.03, 1, 0, 0);
        stamp(g, treeSprite('bamboo'), 0, -420 + 0);
        g.restore();
      } else stamp(g, treeSprite(tr.k), tr.x, tr.y - 420);
    }
  }

  // The houses: shop storey, the storeys above from the bottom up (each one's eave over the one below), then the roof.
  t.houses.forEach((h, i) => {
    if (!vis(h.x + h.w / 2, h.w / 2 + 50)) return;
    if (h.kind === 'armory') return drawArmory(g, h, view, now);
    stamp(g, groundSprite(h), h.x, h.dy);
    const floors = h.kind === 'kura' ? 1 : h.floors;
    for (let s = 0; s < floors; s++) {
      const y = storeyTop(h, s) + h.dy;
      if (y + 100 < view.t) break;
      stamp(g, storeySprite(h, s), h.x, y);
    }
    if (roofAt(h) + h.dy + 20 > view.t) stamp(g, roofSprite(h), h.x, roofAt(h) + h.dy);
    // The curtain swings when you brush through it.
    if (NOREN_SHOPS.has(h.shop) && !h.shut) {
      if (seen.moving && Math.abs(seen.y - 420 - h.dy) < 40 && seen.x > h.x + 16 && seen.x < h.x + h.w - 16 && now - L.brush[i] > 900) L.brush[i] = now;
      const a = now - L.brush[i];
      const swing = a < 2000 ? Math.sin(a / 110) * Math.exp(-a / 600) * 0.32 : 0;
      g.save();
      g.translate(h.x, GROUND + 4 + h.dy);
      if (swing) g.transform(1, 0, swing, 1, 0, 0);
      stamp(g, norenSprite(h), 0, -GROUND - 4);
      g.restore();
    }
    // The empty end: shutters come down as you come up the street, and stay down.
    if (h.shut) {
      if (!L.shut[i] && seen.x > h.x - 520) {
        L.shut[i] = now;
        play('door');
      }
      const p = L.shut[i] ? clamp((now - L.shut[i]) / 900, 0, 1) : 0;
      if (p > 0) {
        const c = shutterSprite(h.w);
        const hv = p * 110;
        const k = c.width / c.box[2];
        g.drawImage(c, 0, (110 - hv) * k, c.width, hv * k, h.x + 6, GROUND + 4, h.w - 12, hv);
      }
    }
  });

  // Cords, then lanterns swaying, then the warm pool under each lit one.
  g.strokeStyle = 'rgba(10,8,6,.9)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const c of L.cords) {
    if (c.bx < l || c.ax > right) continue;
    g.moveTo(c.ax, c.ay);
    g.quadraticCurveTo((c.ax + c.bx) / 2, (c.ay + c.by) / 2 + c.sag * 1.9, c.bx, c.by);
  }
  g.stroke();
  drawBunting(g, L, l, right, now);
  for (const n of L.lanterns) {
    if (n.x < l || n.x > right || n.y < view.t - 40) continue;
    g.save();
    g.translate(n.x, n.y);
    g.rotate(Math.sin(now * 0.0014 + n.x * 0.013) * 0.07);
    stamp(g, lanternOf(n));
    g.restore();
  }

  // Floors: walkways, roofs and the stair (the street and the bridges are townground.js's, drawn first).
  const stairs = road.platforms.filter((p) => p.stair);
  for (const pl of road.platforms) {
    if (pl.ledge || pl.x + pl.w + 60 < l || pl.x - 60 > right) continue;
    if (pl.walk) stamp(g, walkSprite(pl));
    else if (pl.roof) stamp(g, townRoofSprite(pl));
    else if (pl.stair) {
      const i = stairs.indexOf(pl);
      stamp(g, townStairSprite(pl, i > 0 ? stairs[i - 1].y : null));
    }
  }
  for (const n of L.lanterns) if (n.glow && n.x > l && n.x < right) stamp(g, glowSprite(), n.x, n.y);
  drawArmoryPool(g, t, vis, now);
  drawLots(g, L, vis, now);


  // Mae and Kalpe's ground starts at the stair (Adrian, Nov 13): their board at its foot, their banners up the terraces, the cloth stirring.
  if (vis(CLAN_SIGN, 50)) stamp(g, clanSignSprite(), CLAN_SIGN, 420);
  for (const [x, y] of CLAN_BANNERS) {
    if (!vis(x + 12, 40)) continue;
    stamp(g, clanPoleSprite(), x, y);
    g.save();
    g.translate(x + 2, y + BANNER_TOP + 4);
    g.scale(0.93 + 0.07 * Math.sin(now * 0.0021 + x), 1);
    stamp(g, clanClothSprite());
    g.restore();
  }

  // Trees along the street, in front of the houses.
  for (const tr of L.trees) {
    if (tr.k === 'ginkgo' || tr.k === 'bamboo' || tr.k === 'bigpine' || !vis(tr.x, 150)) continue;
    stamp(g, treeSprite(tr.k), tr.x, tr.y - 420);
    if (tr.k === 'willow') {
      g.save();
      g.translate(tr.x + 14, tr.y - 236);
      g.transform(1, 0, Math.sin(now * 0.0011 + tr.x) * 0.07, 1, 0, 0);
      stamp(g, frondSprite());
      g.restore();
    }
  }
  // Goods out front, then the tall flags and the hanging signs, both swinging when you pass or shoot near them.
  for (const o of L.piles) if (vis(o.x, 50)) stamp(g, pileSprite(o.n), o.x, o.y);
  drawSigns(g, L, vis, now);

  // Stalls: back, keeper, front.
  for (const s of L.stalls) if (vis(s.x, 80)) stamp(g, stallBackSprite(s.k), s.x, s.y - 420);
  drawCrowd(g, road, L, l, right, now, dt, true);
  for (const s of L.stalls) {
    if (!vis(s.x, 80)) continue;
    stamp(g, stallFrontSprite(s.k), s.x, s.y - 420);
    if (s.k === 'toys') for (let k = 0; k < 3; k++) {
      g.save();
      g.translate(s.x - 30 + k * 30, s.y - 68);
      g.rotate(now * (0.004 + k * 0.0013));
      stamp(g, windmillSprite());
      g.restore();
    }
  }
  drawCrowd(g, road, L, l, right, now, dt, false);
  drawAnimals(g, road, L, l, right, now, dt);

  // Steam and smoke, then falling leaves and petals.
  const puff = puffSprite();
  for (const [sx, sy] of L.steam) {
    if (sx < l - 40 || sx > right + 40 || sy < view.t - 80) continue;
    for (let k = 0; k < 4; k++) {
      const u = (now / 2400 + k / 4 + sx * 0.001) % 1;
      const s = 0.6 + u * 1.5;
      g.globalAlpha = (1 - u) * 0.5;
      g.drawImage(puff, sx + Math.sin(u * 4 + k) * 7 + u * 12 - 16 * s, sy - u * 70 - 16 * s, 32 * s, 32 * s);
    }
  }
  g.globalAlpha = 1;
  for (const tr of L.trees) {
    const color = LEAF[tr.k];
    if (!color || !vis(tr.x, 260)) continue;
    const spread = tr.k === 'ginkgo' ? 380 : tr.k === 'cherry' ? 240 : 150;
    const top = tr.y - (tr.k === 'ginkgo' ? 330 : tr.k === 'cherry' ? 240 : 170);
    g.fillStyle = color;
    for (let k = 0; k < (tr.k === 'ginkgo' || tr.k === 'cherry' ? 16 : 7); k++) {
      const period = 4200 + hash(k + tr.x) * 3000;
      const u = (now / period + hash(k * 3.1 + tr.x)) % 1;
      const x = tr.x + (hash(k * 7.7 + tr.x) - 0.5) * spread + Math.sin(now * 0.002 + k) * 12 + u * 40;
      const y = top + u * (tr.y - top);
      const flip = Math.sin(now * 0.006 + k * 2) > 0;
      g.fillRect(x, y, flip ? 3.4 : 1.6, flip ? 1.6 : 3);
    }
  }
}

// What stands in the open lots: a festival tent (or one half struck at the empty end), a garden, the dyer's cloths swaying.
function drawLots(g, L, vis, now) {
  for (const o of L.lots) {
    if (!vis(o.x, 130)) continue;
    if (o.k === 'tent' && !o.struck) stamp(g, tentSprite(o.v), o.x, o.y);
    else if (o.k === 'tent') {
      // Half struck: the frame up, the roof cloth down over one pole, a flag lying in the street.
      g.save();
      g.globalAlpha = 0.85;
      g.translate(o.x, o.y);
      for (const x of [-82, 78]) post(g, x, x < 0 ? -126 : -70, 0, 5);
      g.restore();
      stamp(g, struckSprite(), o.x, o.y);
    } else if (o.k === 'garden') stamp(g, gardenSprite(o.w), o.x, o.y);
    else if (o.k === 'cloths') {
      stamp(g, clothFrameSprite(), o.x, o.y);
      CLOTHS.forEach((c, k) => {
        const x = o.x - CLOTH_FRAME / 2 + 18 + k * 28.5;
        g.save();
        g.translate(x, o.y - 242);
        g.transform(1, 0, Math.sin(now * 0.0013 + k * 1.7) * 0.06, 1, 0, 0);
        stamp(g, clothSprite(c));
        g.restore();
      });
    }
  }
}

// A half-struck tent's cloth, faded, slumped over its frame. Feet at 0.
const struckSprite = () =>
  sprite('tstruck', [-110, -134, 220, 138], (g) => {
    g.fillStyle = vf(g, -126, 0, '#7a5a40', '#3a2a1c');
    g.beginPath();
    g.moveTo(-84, -126);
    g.quadraticCurveTo(-20, -96, 40, -74);
    g.quadraticCurveTo(86, -60, 98, -4);
    g.lineTo(60, 0);
    g.quadraticCurveTo(40, -40, -10, -60);
    g.quadraticCurveTo(-60, -80, -80, -110);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    g.fillStyle = 'rgba(210,190,150,.18)';
    for (let k = 0; k < 6; k++) g.fillRect(-70 + k * 26, -112 + k * 9, 12, 3);
    // A flag on the stones, its pole beside it.
    ln(g, '#2a1c12', 3, -100, -2, -10, -2);
    outlined(g, vf(g, -10, 0, '#6a4a3a', '#3a261c'), () => g.rect(-80, -10, 60, 9), 1);
  });

// The tall flags sway; the hanging signs swing hard when you pass under them or shoot near them, and sway a little always.
function drawSigns(g, L, vis, now) {
  const pole = poleSprite();
  for (const f of L.flags) {
    if (!vis(f.x, 40)) continue;
    stamp(g, pole, f.x, f.y);
    g.save();
    g.translate(f.x + 2, f.y - NOBORI_H + 4);
    g.transform(1, 0, Math.sin(now * 0.0016 + f.x * 0.01) * 0.07, 1, 0, 0);
    stamp(g, flagSprite(f.c, f.icon));
    g.restore();
  }
  for (const s of L.plaques) {
    if (!vis(s.x, 30)) continue;
    // s.y is the arm; the street is 144 under it.
    if ((seen.moving && Math.abs(seen.x - s.x) < 20 && Math.abs(seen.y - s.y - 144) < 60) || shotNear(s.x, 60)) {
      if (now - s.brush > 700) s.brush = now;
    }
    const a = now - s.brush;
    const swing = (a < 2400 ? Math.sin(a / 140) * Math.exp(-a / 700) * 0.5 : 0) + Math.sin(now * 0.0012 + s.x) * 0.03;
    g.save();
    g.translate(s.x, s.y);
    g.rotate(swing);
    stamp(g, plaqueSprite(s.shop));
    g.restore();
  }
}

// Pennant strings over the street, swaying a little.
function drawBunting(g, L, l, right, now) {
  for (const b of L.bunting) {
    if (b.x + BUNT_W < l || b.x > right) continue;
    g.save();
    g.translate(b.x, b.y);
    g.transform(1, Math.sin(now * 0.0009 + b.x) * 0.006, 0, 1, 0, 0);
    stamp(g, buntingSprite(b.v));
    g.restore();
  }
}

// The walkway along a row of first storeys: dark boards on the shop's eave.
const walkSprite = (pl) =>
  sprite(`twalk${pl.x},${pl.y},${pl.w}`, [pl.x - 8, pl.y - 2, pl.w + 16, 12], (g) => {
    outlined(g, vf(g, pl.y - 1, pl.y + 6, LAC[0], LAC[2]), () => g.rect(pl.x, pl.y - 1, pl.w, 7), 1.6);
    g.fillStyle = 'rgba(255,230,180,.12)';
    g.fillRect(pl.x + 1, pl.y, pl.w - 2, 1.2);
    for (const x of [pl.x - 4, pl.x + pl.w - 4]) outlined(g, TRIM, () => g.rect(x, pl.y, 8, 5), 1);
  });

// The crowd. keepers: the stall keepers (drawn between a stall's back and its counter), then everyone else.
function drawCrowd(g, road, L, l, right, now, dt, keepers) {
  const greg = seen.greg;
  for (let i = 0; i < L.crowd.length; i++) {
    const p = L.crowd[i];
    if (!!p.keeper !== keepers) continue;
    const st = p.st;
    if (st.x < l - 300 || st.x > right + 300) continue;
    // Shots nearby: down, hands over the head. A dash close by: a step back out of your way.
    if (shotNear(st.x, 200)) st.cower = now + 1200 + hash(i) * 600;
    const gy = groundAt(road, st.x);
    if (seen.dash && Math.abs(seen.x - st.x) < 110 && Math.abs(seen.y - gy) < 80 && now - st.shove > 1500) {
      st.shove = now;
      st.sd = Math.sign(st.x - seen.x) || 1;
      st.cower = Math.max(st.cower, now + 450);
    }
    const cowering = now < st.cower;
    let pose = p.sit ? 'sit' : 'stand';
    let f = p.f;
    let fr = Math.floor((now + i * 397) / 700) % 2;
    const wantGreg = greg !== null && KIDS.has(p.k) && Math.abs(greg - st.x) < 320;
    if (!cowering && wantGreg) {
      // Kids go after Greg.
      const target = greg - 34 * Math.sign(greg - st.x || 1);
      const d = target - st.x;
      if (Math.abs(d) > 6) {
        st.x += Math.sign(d) * Math.min(Math.abs(d), (90 * dt) / 1000);
        pose = 'walk';
        fr = Math.floor(now / 160) % 2;
      }
      f = Math.sign(greg - st.x) || f;
    } else if (!cowering && KIDS.has(p.k) && !p.walk && Math.abs(st.x - p.home) > 4) {
      // And back to where they were.
      st.x += Math.sign(p.home - st.x) * Math.min(Math.abs(p.home - st.x), (50 * dt) / 1000);
      pose = 'walk';
      fr = Math.floor(now / 200) % 2;
      f = Math.sign(p.home - st.x) || f;
    } else if (p.walk && !cowering) {
      st.x += st.dir * (p.sp * dt) / 1000;
      if (st.x > p.b) st.dir = -1;
      if (st.x < p.a) st.dir = 1;
      f = st.dir;
      pose = 'walk';
      fr = Math.floor((now + i * 131) / 260) % 2;
    } else if (!p.walk) {
      // Standing ones look at you, or at Greg if he's close.
      if (greg !== null && Math.abs(greg - st.x) < 200) f = Math.sign(greg - st.x) || f;
      else if (Math.abs(seen.x - st.x) < 240) f = Math.sign(seen.x - st.x) || f;
    }
    if (cowering) pose = 'cower';
    const a = now - st.shove;
    const ox = st.sd * 28 * (a < 250 ? a / 250 : Math.max(0, 1 - (a - 250) / 1800));
    if (st.x + ox < l - 40 || st.x + ox > right + 40) continue;
    stamp(g, folkSprite(p.k, pose === 'cower' ? 0 : fr, f < 0 ? -1 : 1, pose), st.x + ox, gy);
  }
  if (keepers) return;
  // The ones who talk, at their shop fronts: they turn to you as you come.
  road.vendors.forEach((v, i) => {
    if (v.x < l - 40 || v.x > right + 40) return;
    const cower = shotNear(v.x, 160);
    const f = Math.abs(seen.x - v.x) < 300 ? Math.sign(seen.x - v.x) || -1 : -1;
    stamp(g, folkSprite(v.k, cower ? 0 : Math.floor((now + i * 397) / 700) % 2, f, cower ? 'cower' : 'stand'), v.x, v.y);
  });
}

function drawAnimals(g, road, L, l, right, now, dt) {
  const greg = seen.greg;
  const gy = (x) => groundAt(road, x);
  // Pigeons: up and away when you come through them, dash, shoot or bring Greg. Back when you've gone.
  for (const fl of L.pigeons) {
    if (fl.x < l - 400 || fl.x > right + 400) {
      if (fl.fly && now - fl.fly > 9000) fl.fly = 0;
      continue;
    }
    if (!fl.fly) {
      const close = Math.abs(seen.x - fl.x) < 70 && Math.abs(seen.y - gy(fl.x)) < 70 && seen.moving;
      if (close || (seen.dash && Math.abs(seen.x - fl.x) < 160) || shotNear(fl.x, 220) || (greg !== null && Math.abs(greg - fl.x) < 110)) {
        fl.fly = now;
        fl.dir = Math.sign(fl.x - seen.x) || 1;
        play('flock');
      }
    }
    for (let k = 0; k < 6; k++) {
      const bx = fl.x - 30 + k * 12 + hash(k + fl.x) * 6;
      if (!fl.fly) {
        stamp(g, pigeonSprite(false, Math.floor((now + k * 300) / (500 + k * 70)) % 2), bx, gy(fl.x));
        continue;
      }
      const s = (now - fl.fly) / 1000;
      if (s > 3) continue;
      const x = bx + fl.dir * (90 + k * 20) * s * 1.6;
      const y = gy(fl.x) - (90 + k * 12) * s - 50 * s * s;
      g.save();
      g.translate(x, y);
      if (fl.dir < 0) g.scale(-1, 1);
      stamp(g, pigeonSprite(true, Math.floor(now / 70 + k) % 2));
      g.restore();
    }
  }
  // Cats: off at a run from Greg, a dash or a shot. Back home once you're well away.
  for (const c of L.cats) {
    if (c.gone && Math.abs(seen.x - c.home) > 1100) Object.assign(c, { x: c.home, run: 0, gone: 0 });
    if (c.gone || c.x < l - 60 || c.x > right + 60) continue;
    if (!c.run && ((greg !== null && Math.abs(greg - c.x) < 200) || (seen.dash && Math.abs(seen.x - c.x) < 140) || shotNear(c.x, 200))) {
      c.run = now;
      c.dir = Math.sign(c.x - (greg ?? seen.x)) || 1;
    }
    if (c.run) {
      c.x += c.dir * (260 * dt) / 1000;
      if (now - c.run > 1600) c.gone = 1;
    }
    g.save();
    g.translate(c.x, gy(c.x));
    if ((c.run ? c.dir : -1) < 0) g.scale(-1, 1);
    stamp(g, catSprite(!!c.run, Math.floor(now / (c.run ? 90 : 900)) % 2));
    g.restore();
  }
  // A dog asleep outside the potter's: up and barking while Greg's near.
  for (const d of L.dogs) {
    if (d.x < l - 60 || d.x > right + 60) continue;
    const awake = greg !== null && Math.abs(greg - d.x) < 260;
    if (awake && now - d.bark > 1300) {
      d.bark = now;
      play('bark');
    }
    g.save();
    g.translate(d.x, gy(d.x));
    if (awake && greg < d.x) g.scale(-1, 1);
    stamp(g, dogSprite(awake, awake && now - d.bark < 200 ? 1 : 0));
    g.restore();
  }
}

// Over everything, in client.js after the players: fireflies over the canals and the temple, rings where fish rise, then the front layer.
export function drawTownFront(g, road, view, now) {
  const t = road.town;
  const L = life(road);
  const l = view.l - 60;
  const right = view.l + view.w + 60;
  g.fillStyle = '#ffe08a';
  for (const [a, b] of t.canals) {
    if (b < l || a > right) continue;
    for (let k = 0; k < 10; k++) {
      const x = a + hash(k + a) * (b - a) + Math.sin(now * 0.0007 + k * 1.7) * 30;
      const y = 400 + Math.sin(now * 0.0011 + k * 2.3) * 40 + hash(k * 5 + a) * 60;
      g.globalAlpha = 0.35 + 0.45 * Math.max(0, Math.sin(now * 0.003 + k * 1.3));
      g.fillRect(x, y, 2.2, 2.2);
    }
  }
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(214,222,236,.3)';
  g.lineWidth = 1;
  g.beginPath();
  for (const [a, b] of t.canals) {
    if (b < l || a > right) continue;
    for (let k = 0; k < 3; k++) {
      const u = (now / 2600 + k / 3) % 1;
      const x = a + 30 + hash(k + Math.floor(now / 2600 + k / 3) * 3.3 + a) * (b - a - 60);
      g.moveTo(x + 4 + u * 22, LAVA_Y + 8);
      g.ellipse(x, LAVA_Y + 8, 4 + u * 22, 1 + u * 4, 0, 0, Math.PI * 2);
    }
  }
  g.stroke();
  // Boats bobbing in the canals: drawn over the water, cut off at the waterline.
  for (const b of L.boats) {
    if (b.x + 70 < l || b.x - 70 > right) continue;
    g.save();
    g.beginPath();
    g.rect(b.x - 80, LAVA_Y - 120, 160, 124);
    g.clip();
    g.translate(b.x, LAVA_Y - 2 + Math.sin(now * 0.0016 + b.x) * 2);
    g.rotate(Math.sin(now * 0.0011 + b.x) * 0.02);
    stamp(g, boatSprite());
    g.restore();
  }
  for (const it of L.front) {
    const sx = view.w / 2 - (view.l - it.cx) * (1 + FRONT_P);
    if (sx < -300 || sx > view.w + 300) continue;
    const c = frontSprite(it.k);
    stamp(g, c, view.l + sx, it.top ? view.t : view.t + view.h + 6);
  }
  townSounds(road, now);
}

// ---------- The town's sounds, under the music ----------

const heard = { murmur: 0, chime: 0, water: 0 };

// A new run of the road starts the town over: shutters up, cats and pigeons home, the crowd where it stood.
export function resetTown(road) {
  delete road.town.life;
}
function townSounds(road, now) {
  const t = road.town;
  const d = t.districts.find((o) => seen.x >= o.from && seen.x < o.to)?.k;
  if ((d === 'market' || d === 'square' || d === 'inn') && now - heard.murmur > 2600) {
    heard.murmur = now;
    play('murmur');
  }
  if ((d === 'inn' || d === 'canal' || d === 'square') && now - heard.chime > 6500 + hash(now) * 4000) {
    heard.chime = now;
    play('chime');
  }
  if (d === 'canal' && now - heard.water > 5200) {
    heard.water = now;
    play('drip');
  }
}

// The outfitter's pictures, for its inside (outfit.js).
export const OUTFIT_KIT = { armourSuit, form, coat, cloak, hat, boots, stack, crestMark, pot, bigLantern, redLanternSprite, vf, hf, ln, blob, dyeFill, DYE, BRIGHT, LAC, TRIM, BOARD, LIT, seeded, seedOf };
