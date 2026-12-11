// Area 15, Lantern Row's town (Adrian, Nov 8 second pass: "more more more bigger", as much life as possible, trees, plants, a market place,
// buildings tall enough that you don't look like a giant, and variety in them). docs/town.md has the plan.
// The town is drawn here; its floors, bridges, roofs and stair still come from art.js. Everything is stamped from sprites built once:
// a house is a shop storey, its storeys above and a roof, each cached by kind and width so houses share them.
// Live, per frame: the crowd, its animals, curtains that swing as you pass, shutters coming down at the empty end, lanterns swaying,
// leaves falling, steam, smoke and fireflies.
// Every picture, place, count and reaction here is mine, unconfirmed.
import { GOLD, INK, outlined, sprite, stamp, folkSprite } from './heroes.js';
import { CAST, VENDOR, KEEPER, TENT, POOLS, isKid } from './townfolk.js';
import { play } from './audio.js';
import { drawTownGround } from './townground.js';
import { drawTownBank } from './townbank.js';
import { drawTownLight } from './townlight.js';
import { drawTownGate } from './towngate.js';
import { drawGofuku, drawGofukuStreet, gofukuLanterns, monLanternSprite } from './gofuku.js';
import { drawTreeline, drawLeavesBehind, drawLeavesStreet, drawLeavesQuay, mass } from './townleaves.js';
import { drawRoofHouse, drawRoofLanes, drawRoofLife, drawRoofSky, drawStairGlow, drawStairWorld, drawValley, drawWavingCloth } from './townroofs.js';
import { DZ, OVER, onPlane, pr, drawTop, sOf } from './depth.js';
import { isMarket, marketHouse, marketDoor, paintMarketSide, setMarketKit, drawMarketLife } from './townhouse.js';
import { isOnsen, onsenHouse, paintOnsenSide, drawOnsenLife, drawOnsenShut, onsenLanterns, onsenSteam, ONSEN_LAMPS, drawOnsenLamp } from './onsen.js';
import { drawTownShadow, BANNER_TOP, LAVA_Y, NOREN, clanClothSprite, clanPoleSprite, clanSignSprite, norenMark, shopGoods, tiledRoof, townLanternSprite, townShoji, upstairs } from './art.js';

// The shop storey's top: 110 over the street, three people high. Each storey above it is 90.
export const GROUND = 310;
const STOREY = 90;
// The storehouse at the end keeps the old, squat proportions: its walkway is the way up to the roofs.
const KURA_TOP = 255;
// The back row slides at 55% of the camera's speed.
const BACK_P = 0.45;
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

// Balconies: lit paper behind a lacquered railing (no guests' shadows in it: Adrian, Dec 12, as in the Basin), lanterns along the top, a pot or two.
// An inn's storey `v` (1-4) has its own look: 1 as it was, 2 futons aired over the rail, 3 rain shutters drawn over some bays and
// the blinds down, 4 fewer lanterns and plants along the rail (Dec 12, mine).
function balcony(g, w, r, inn, v = 1) {
  const bays = Math.max(2, Math.round(w / 100));
  const bw = (w - 16) / bays;
  const style = inn ? v : 1;
  for (let k = 0; k < bays; k++) {
    const x = 8 + k * bw + 4;
    if (style === 3 && (k + bays) % 3 === 0) {
      // Amado: the night's rain shutters, dark boards in their track.
      outlined(g, vf(g, 12, 64, '#3a2c20', '#1c140e'), () => g.rect(x, 12, bw - 8, 52), 1.2);
      g.fillStyle = 'rgba(0,0,0,.35)';
      for (let bx = x + 9; bx < x + bw - 10; bx += 9) g.fillRect(bx, 13, 1, 50);
      g.fillStyle = 'rgba(255,214,160,.10)';
      g.fillRect(x + 1, 13, bw - 10, 2);
      continue;
    }
    const lit = r() < 0.78;
    townShoji(g, x, 12, bw - 8, 52, lit);
    if (style === 3 || r() < 0.35) sudare(g, x, 12, bw - 8, style === 3 ? 26 + r() * 14 : 16 + r() * 22);
  }
  for (let k = 0; k <= bays; k++) if (style !== 4 || k % 2 === 0) stamp(g, townLanternSprite(k % 2 === 0), 8 + k * bw, 2);
  // The floor juts out, then the railing.
  outlined(g, vf(g, 70, 76, LAC[0], LAC[2]), () => g.rect(-6, 70, w + 12, 6), 1.4);
  for (const y of [54, 62]) outlined(g, LAC[1], () => g.rect(-4, y, w + 8, 3), 1);
  for (let x = -2; x <= w + 2; x += Math.max(32, w / Math.round(w / 40))) {
    outlined(g, LAC[2], () => g.rect(x - 2, 50, 4, 20), 1);
    outlined(g, TRIM, () => g.arc(x, 49, 2.4, 0, Math.PI * 2), 0.8);
  }
  for (let k = 0; k < (style === 4 ? 4 : 2); k++) if (r() < 0.6 || style === 4) pot(g, 20 + r() * (w - 40), 70, r);
  // Futons aired over the rail: quilted, in plain dyes, folded over the top rail.
  if (style === 2) {
    for (let x = 14 + r() * 30; x < w - 50; x += 70 + r() * 60) {
      const fw = 34 + r() * 14;
      const c = [['#e8e0cc', '#c4b89c'], ['#5a6e8e', '#3c4e6c'], ['#b8704e', '#8a4e34'], ['#d8c89a', '#ae9e72']][Math.floor(r() * 4)];
      outlined(g, vf(g, 50, 78, c[0], c[1]), () => g.roundRect(x, 50, fw, 26 + r() * 6, 3), 1.2);
      g.strokeStyle = 'rgba(0,0,0,.18)';
      g.lineWidth = 0.8;
      for (let qx = x + 8; qx < x + fw - 4; qx += 9) {
        g.beginPath();
        g.moveTo(qx, 56);
        g.lineTo(qx, 74);
        g.stroke();
      }
      g.fillStyle = 'rgba(255,255,255,.14)';
      g.fillRect(x + 2, 51, fw - 4, 2);
    }
  }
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
const lanternOf = (n) => (n.mon ? monLanternSprite() : n.dark ? darkLanternSprite() : n.red ? redLanternSprite() : townLanternSprite(n.pale));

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

// The market houses' sign (Dec 11): a dark board hung lengthwise from the arm, the picture in gold on it, a little roof over it.
const woodPlaqueSprite = (shop) =>
  sprite(`tplaquew${shop}`, [-22, -12, 44, 66], (g) => {
    ln(g, '#1a1410', 2.4, -18, 0, 18, 0);
    blob(g, '#1a1410', 18, 0, 2.6, 2.6);
    ln(g, '#2a2420', 0.9, -7, 1, -7, 8);
    ln(g, '#2a2420', 0.9, 7, 1, 7, 8);
    outlined(g, vf(g, 8, 52, '#4a3020', '#22140a'), () => g.rect(-11, 8, 22, 44), 1.6);
    outlined(g, vf(g, 11, 49, '#3a2416', '#1a0e06'), () => g.rect(-8, 11, 16, 38), 0.7);
    shopIcon(g, SHOPS[shop].icon, 0, 24, 6, '#d9b45e', '#2a1a0e');
    g.fillStyle = '#d9b45e';
    for (const y of [36, 40, 44]) g.fillRect(-3.4, y, 6.8, 1.6);
    outlined(g, vf(g, 2, 9, TILE[0], TILE[2]), () => {
      g.moveTo(-16, 9);
      g.quadraticCurveTo(-10, 7, -9, 2);
      g.lineTo(9, 2);
      g.quadraticCurveTo(10, 7, 16, 9);
      g.closePath();
    }, 1.1);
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
    // The peaked roof (Dec 12: it was ten flat wedges with a lit one on the shaded side): cloth panels between ribs that curve out to a
    // flared skirt, each panel sagging between its ribs, seams along the ribs, the moon on the right, the far side in shade.
    const apex = -196;
    const n = 10;
    const ribX = (k) => -100 + (200 * k) / n;
    const rib = (k, back = false) => {
      const x = ribX(k);
      const cx = x * 0.34;
      const cy = -150 + Math.abs(x) * 0.06;
      if (back) g.quadraticCurveTo(cx, cy, 0, apex);
      else g.quadraticCurveTo(cx, cy, x, -116);
    };
    const roof = () => {
      g.beginPath();
      g.moveTo(0, apex);
      rib(0);
      for (let k = 0; k < n; k++) g.quadraticCurveTo((ribX(k) + ribX(k + 1)) / 2, -112.5, ribX(k + 1), -116);
      g.quadraticCurveTo(ribX(n) * 0.34, -150 + ribX(n) * 0.06, 0, apex);
      g.closePath();
    };
    for (let k = 0; k < n; k++) {
      g.fillStyle = dyeFill(g, k % 2 ? b : a, apex, -118);
      g.beginPath();
      g.moveTo(0, apex);
      rib(k);
      g.quadraticCurveTo((ribX(k) + ribX(k + 1)) / 2, -112.5, ribX(k + 1), -116);
      // Back up the next rib to the apex.
      g.quadraticCurveTo(ribX(k + 1) * 0.34, -150 + Math.abs(ribX(k + 1)) * 0.06, 0, apex);
      g.closePath();
      g.fill();
    }
    g.save();
    roof();
    g.clip();
    // Each panel's sag: darker down its middle, where the cloth hangs away from the light.
    for (let k = 0; k < n; k++) {
      const mx = (ribX(k) + ribX(k + 1)) / 2;
      g.fillStyle = 'rgba(20,10,16,.14)';
      g.beginPath();
      g.moveTo(0, apex + 6);
      g.quadraticCurveTo(mx * 0.34, -146, mx, -114);
      g.quadraticCurveTo(mx * 0.34 + 4, -146, 0, apex + 6);
      g.fill();
    }
    // The moon from the right, the left in shade; warm from inside along the skirt.
    g.fillStyle = hf(g, -100, 100, 'rgba(10,10,26,.42)', 'rgba(255,236,200,.1)');
    g.fillRect(-104, apex - 2, 208, 84);
    g.fillStyle = vf(g, -134, -114, 'rgba(255,200,130,0)', 'rgba(255,200,130,.18)');
    g.fillRect(-104, -134, 208, 22);
    // Seams along the ribs: a dark stitch line with a lit lip beside it.
    for (let k = 1; k < n; k++) {
      g.strokeStyle = 'rgba(30,14,14,.35)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(0, apex);
      rib(k);
      g.stroke();
      g.strokeStyle = 'rgba(255,240,220,.12)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(0.8, apex + 1);
      g.quadraticCurveTo(ribX(k) * 0.34 + 1.2, -150 + Math.abs(ribX(k)) * 0.06, ribX(k) + 1.2, -116);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    roof();
    g.stroke();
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
  } else if (kind === 'merchant' || kind === 'inn') balcony(g, w, r, kind === 'inn', v);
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
  // An inn's storeys each their own (Dec 12: four to six identical balconies stacked read as wallpaper).
  const v = i === 0 ? 0 : h.kind === 'inn' ? 1 + ((i + Math.floor(h.x / 7)) % 4) : 1 + ((i + Math.floor(h.x / 7)) % 2);
  const key = `ts|${h.kind}|${h.w}|${i === 0 ? `${h.up}|${h.shop}` : 'u'}|${v}`;
  // Dec 12: the empty end's shut houses have their lights out too (lit windows over shutters read as anything but empty).
  return sprite(key + (h.shut ? '|shut' : ''), [-16, -6, h.w + 32, 106], (g) => {
    paintStorey(g, h, i, v, seeded(seedOf(key)));
    if (!h.shut) return;
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(8,12,26,.52)';
    g.fillRect(-16, -6, h.w + 32, 106);
    g.globalCompositeOperation = 'source-over';
  });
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
  sprite(`tn|${h.shop}|${h.w}${isMarket(h) ? '|m' : ''}`, [0, GROUND, h.w, 60], (g) => {
    const mark = NOREN[h.shop]?.[1];
    const c = SHOPS[h.shop]?.c ?? 'indigo';
    const big = h.shop === 'inn' || h.shop === 'bath';
    const panels = big ? 3 : 4;
    // A market house's curtain hangs in its open bay only (townhouse.js).
    const bay = isMarket(h) ? marketDoor(h) : null;
    const x0 = bay ? bay[0] + 4 : big ? h.w * 0.3 : 20;
    const ww = bay ? bay[1] - 8 : big ? h.w * 0.4 : h.w - 40;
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
  // The storehouse's ridge is the first roof's wall: nothing stands on it (Dec 11).
  if (kind === 'kura') return;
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
// Its front is gofuku.js's since Dec 12 (a kimono house). What stays here: the pictures its inside uses (outfit.js, OUTFIT_KIT) and the
// door's light on the paving.
const ARM_CX = 666 / 2;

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
      // Dec 12: its plinth a dressed stone, battered, its top seen from above, the moon on its right, moss at its foot (it was a flat
      // grey box with a ruled lit edge).
      outlined(g, hf(g, x - 10, x + 32, '#2c2d31', '#6e7076'), () => {
        g.moveTo(x - 7, 401);
        g.lineTo(x + 29, 401);
        g.quadraticCurveTo(x + 31, 410, x + 33, 420);
        g.lineTo(x - 11, 420);
        g.quadraticCurveTo(x - 9, 410, x - 7, 401);
        g.closePath();
      }, 1.4);
      g.fillStyle = '#7e8086';
      g.beginPath();
      g.roundRect(x - 6, 396.5, 34, 5, 2);
      g.fill();
      g.fillStyle = 'rgba(214,220,232,.35)';
      g.beginPath();
      g.roundRect(x - 4, 396.8, 30, 1.4, 0.7);
      g.fill();
      for (let k = 0; k < 7; k++) blob(g, k % 2 ? 'rgba(52,72,44,.7)' : 'rgba(84,104,58,.55)', x - 8 + r() * 40, 418.5 - r() * 2, 2 + r() * 3, 1.2);
      outlined(g, hf(g, x, x + 22, LAC[0], LAC[2]), () => g.rect(x, 136, 22, 263), 2);
      // An iron collar where the post goes into its stone.
      outlined(g, '#1a1816', () => g.rect(x - 1.5, 391, 25, 7), 1);
      ln(g, 'rgba(200,170,110,.35)', 0.9, x, 392.2, x + 21.5, 392.2);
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

// Foliage in the painted style (Dec 11, the deep clean: the old crowns were hundreds of outlined ovals, each over its own shadow, and read
// as stacks of coins). One dark mass, then fewer, bigger clumps lit toward the moon (up and right), a few bright ones on the crest, and loose
// flecks at the rim so the outline breaks up. No outlines.
function clump(g, r, x, y, rad, color, k = 5, flat = 1) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < k; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * rad * 0.55;
    const cr = rad * (0.45 + r() * 0.3);
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * flat;
    g.moveTo(px + cr, py);
    g.ellipse(px, py, cr, cr * flat, 0, 0, Math.PI * 2);
  }
  g.fill();
}
// Dec 12: every crown is townleaves.js's one-mass painter (the clumps below read as a stack of coins); the old body kept, unused.
const crown = (g, r, cx, cy, rx, ry, colors) => mass(g, r, cx, cy, rx, ry, colors);
function crownOld(g, r, cx, cy, rx, ry, colors, flecks = 40) {
  const at = (u, v) => [cx + u * rx, cy + v * ry];
  const inside = (up = 0, right = 0) => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.82;
    return [Math.cos(a) * d + right, Math.sin(a) * d - up];
  };
  const m = Math.min(rx, ry);
  // The mass, its underside the darkest.
  for (let k = 0; k < 16; k++) {
    const [u, v] = inside();
    const [x, y] = at(u, v);
    clump(g, r, x, y + m * 0.08, m * (0.55 + r() * 0.25), colors[0], 3);
  }
  for (let k = 0; k < 9; k++) {
    const [u, v] = inside(0.12, 0.04);
    const [x, y] = at(u * 0.92, v * 0.92);
    clump(g, r, x, y, m * (0.36 + r() * 0.14), colors[1], 4);
  }
  for (let k = 0; k < 7; k++) {
    const [u, v] = inside(0.3, 0.14);
    const [x, y] = at(u * 0.8, v * 0.75);
    clump(g, r, x, y, m * (0.2 + r() * 0.08), colors[2], 5);
  }
  for (let k = 0; k < 4; k++) {
    const [u, v] = inside(0.5, 0.25);
    const [x, y] = at(u * 0.6, v * 0.5);
    clump(g, r, x, y, m * (0.09 + r() * 0.05), colors[3] ?? colors[2], 4);
  }
  // Loose flecks round the rim.
  for (let k = 0; k < flecks; k++) {
    const a = r() * Math.PI * 2;
    const d = 0.9 + r() * 0.22;
    const [x, y] = at(Math.cos(a) * d, Math.sin(a) * d);
    const c = colors[Math.sin(a) < 0 ? 2 : 1];
    blob(g, c, x, y, 1.6 + r() * 1.6, 1.2 + r() * 1.2);
  }
}
// A Japanese pine's pad: a flat cloud of needles on its branch, dark under, lit along its top.
function pad(g, r, x, y, w) {
  const h = w * 0.36;
  clump(g, r, x, y + h * 0.15, w * 0.6, '#10201a', 6, 0.4);
  for (let k = 0; k < 4; k++) clump(g, r, x - w * 0.55 + (k + 0.5) * w * 0.28, y, w * 0.34, '#1e3628', 3, 0.42);
  for (let k = 0; k < 3; k++) clump(g, r, x - w * 0.4 + (k + 0.6) * w * 0.27, y - h * 0.3, w * 0.24, '#2e4c34', 3, 0.4);
  clump(g, r, x + w * 0.1, y - h * 0.5, w * 0.16, '#44664a', 3, 0.4);
}
// A pine: a crooked trunk, limbs out to its pads.
export function pine(g, r, x, base, top, pads) {
  outlined(g, hf(g, x - 8, x + 8, '#4a3626', '#1e140c'), () => {
    g.moveTo(x - 7, base);
    g.quadraticCurveTo(x - 14, (base + top) / 2 + 20, x + 6, (base + top) / 2);
    g.quadraticCurveTo(x + 22, top + (base - top) * 0.25, x + 2, top);
    g.lineTo(x + 10, top);
    g.quadraticCurveTo(x + 30, top + (base - top) * 0.25, x + 14, (base + top) / 2);
    g.quadraticCurveTo(x - 2, (base + top) / 2 + 24, x + 7, base);
    g.closePath();
  }, 1.4);
  for (const [px, py] of pads) ln(g, '#2a1c12', 3.4, x + 8, py + 16, px, py + 4);
  for (const [px, py, w] of pads) pad(g, r, px, py, w);
}

const TREES = {
  ginkgo: [[-230, 0, 460, 424], (g) => {
    const r = seeded(6060);
    trunk(g, 0, 420, 230, 26, -6);
    for (const [ex, ey] of [[-110, 120], [100, 110], [-40, 70], [50, 60], [-150, 190], [150, 180]]) ln(g, '#2a1c12', 7, 0, 250, ex * 0.5, ey + 60, ex, ey);
    crown(g, r, 0, 140, 200, 110, ['#6a4614', '#9a6c22', '#c8982e', '#ecc454'], 70);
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
    // Its shade on the flags and the roots flaring into them (Dec 12: the trunk stopped on the street like a post).
    blob(g, 'rgba(6,8,14,.32)', 4, 420, 30, 4);
    blob(g, 'rgba(6,8,14,.3)', 2, 419, 15, 2.6);
    trunk(g, 0, 420, 210, 9, 14, true);
    for (const [dx, w] of [[-13, 5], [-6, 4], [8, 4.5], [15, 4]]) {
      g.fillStyle = '#1c130c';
      g.beginPath();
      g.moveTo(dx * 0.3 - w * 0.4, 404);
      g.quadraticCurveTo(dx * 0.6, 414, dx, 420);
      g.lineTo(dx + Math.sign(dx) * w, 420);
      g.quadraticCurveTo(dx * 0.6 + Math.sign(dx) * 2, 412, dx * 0.3 + w * 0.4, 404);
      g.fill();
    }
    crown(g, r, 14, 200, 50, 26, ['#1e2c1a', '#33462a', '#4e6436', '#6a8046'], 24);
  }],
  plum: [[-84, 210, 168, 214], (g) => {
    const r = seeded(4040);
    trunk(g, 0, 420, 320, 8, 10, true);
    // Crooked twigs, the blossom along them in little clusters, not a disc of dots.
    const twigs = [];
    for (const [ex, ey] of [[-62, 252], [58, 242], [12, 222], [-34, 292], [66, 300], [-12, 236]]) {
      const mx = ex * 0.45 + (r() - 0.5) * 16;
      const my = (ey + 330) / 2 + (r() - 0.5) * 14;
      ln(g, '#24180e', 2.6, 6, 330, mx, my);
      ln(g, '#24180e', 1.6, mx, my, ex, ey);
      twigs.push([6, 330, mx, my], [mx, my, ex, ey]);
    }
    for (const [ax, ay, bx, by] of twigs) {
      for (let k = 0; k < 7; k++) {
        const u = 0.25 + r() * 0.85;
        const x = ax + (bx - ax) * u + (r() - 0.5) * 8;
        const y = ay + (by - ay) * u + (r() - 0.5) * 8;
        for (let j = 0; j < 3; j++) blob(g, r() < 0.75 ? '#efe6d2' : '#d8c8a8', x + (r() - 0.5) * 6, y + (r() - 0.5) * 5, 1.9, 1.9);
        blob(g, '#c86a6a', x, y, 0.8, 0.8);
      }
    }
  }],
  maple: [[-130, 120, 260, 304], (g) => {
    const r = seeded(5151);
    trunk(g, 0, 420, 270, 9, -8, true);
    for (const [ex, ey] of [[-60, 220], [56, 210], [0, 190]]) ln(g, '#24180e', 4, 0, 290, ex, ey);
    crown(g, r, -4, 226, 84, 60, ['#4a2414', '#76381e', '#a85a2e', '#cc8040'], 50);
  }],
  cherry: [[-180, 76, 360, 348], (g) => {
    const r = seeded(1234);
    trunk(g, 0, 420, 270, 12, 8, true);
    for (const [ex, ey] of [[-110, 200], [110, 190], [-50, 150], [60, 140]]) ln(g, '#24180e', 5, 4, 280, ex * 0.5, (ey + 280) / 2, ex, ey);
    crown(g, r, 0, 196, 124, 74, ['#6e3440', '#b4606e', '#eaa8b4', '#f6d2d8'], 90);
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
    pine(g, seeded(7707), 0, 420, 160, [[-62, 252, 66], [54, 212, 60], [6, 166, 48], [74, 292, 42], [-44, 198, 44]]);
  }],
};
const treeSprite = (k) => sprite(`ttree${k}`, TREES[k][0], TREES[k][1]);

// A willow's fronds hang apart from its trunk, so they can sway.
const frondSprite = () =>
  sprite('tfronds', [-100, -14, 200, 250], (g) => {
    const r = seeded(4242);
    // Dec 12: a weeping fountain, not curtains. Strands rise off the crown's dome, arch out and fall, longest down the middle and
    // shorter round the shoulders, the hem ragged; a soft veil laid along the same curves (the old dark ellipses read as an oval halo,
    // the old straight strands as a comb). Lighter toward the moon (right) and in front.
    const strands = [];
    for (let k = 0; k < 86; k++) {
      const th = (r() * 2 - 1) * 1.15;
      const sx = Math.sin(th) * (34 + r() * 22);
      const sy = 14 - Math.cos(th) * 22 + r() * 6;
      const side = Math.sign(th) || 1;
      const len = 96 + Math.cos(th) * 96 + r() * 54 - (r() < 0.2 ? 50 : 0);
      const out = side * (1 + Math.abs(sx) * 0.5) + (r() - 0.5) * 8;
      strands.push({ sx, sy, cx: sx + out, cy: sy - 4 - r() * 6, ex: sx + out * 1.25 + (r() - 0.5) * 10, ey: sy + len, th, layer: r() });
    }
    strands.sort((a, b) => a.layer - b.layer);
    const path = (s, w) => {
      g.beginPath();
      g.moveTo(s.sx - w, s.sy);
      g.bezierCurveTo(s.cx - w, s.cy, s.ex - w * 0.4, s.sy + (s.ey - s.sy) * 0.25, s.ex, s.ey);
      g.bezierCurveTo(s.ex + w * 0.4, s.sy + (s.ey - s.sy) * 0.25, s.cx + w, s.cy, s.sx + w, s.sy);
    };
    // The veil: wide, faint strokes down the inner strands, so the mass is dense up top and thins toward the hem.
    g.lineCap = 'round';
    for (const s of strands) {
      if (s.layer > 0.55) continue;
      const f = g.createLinearGradient(0, s.sy, 0, s.ey);
      f.addColorStop(0, 'rgba(22,34,20,.32)');
      f.addColorStop(1, 'rgba(22,34,20,0)');
      g.strokeStyle = f;
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(s.sx, s.sy);
      g.bezierCurveTo(s.cx, s.cy, s.ex, s.sy + (s.ey - s.sy) * 0.25, s.ex, s.ey);
      g.stroke();
    }
    for (const s of strands) {
      const lit = Math.max(0, Math.min(1, 0.35 + s.th * 0.35 + s.layer * 0.4));
      const c = [36 + 84 * lit, 52 + 92 * lit, 30 + 50 * lit].map(Math.round);
      const f = g.createLinearGradient(0, s.sy, 0, s.ey);
      f.addColorStop(0, `rgba(${c},.95)`);
      f.addColorStop(0.7, `rgba(${c},.8)`);
      f.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = f;
      path(s, 1.1 + (1 - s.layer) * 0.5);
      g.fill();
    }
    // Leaves catching the light along the outer strands, a few.
    for (const s of strands) {
      if (s.layer < 0.7) continue;
      for (let k = 0; k < 5; k++) {
        const u = 0.15 + k * 0.15 + r() * 0.08;
        const x = s.sx + (s.ex - s.sx) * u + (s.cx - s.sx) * (1 - u) * (1 - u) * 0.8;
        const y = s.sy + (s.ey - s.sy) * u;
        blob(g, 'rgba(150,170,96,.55)', x, y, 1.2, 2.4);
      }
    }
  });

// ---------- Stalls ----------
// Dec 11 (Adrian: "revamp those stalls, surprise me"; every picture and choice here mine, unseen): each stall its own yatai, a block in
// 2.5D on the street. Its back wall on ST_BZ, the end facing the middle carried round (layBack), the keeper behind the counter (ST_KZ), the
// counter's top and front, the front posts on ST_FZ, the roof's top seen from above (`slab`), the valance off its eave. What hangs swings
// when you brush past or shoot near. All baked; live are only the swings, the grill's embers, the goldfish and the pinwheels.
const ST_W = 68;
// Dec 12 (Adrian: "why am I stepping on them"): the stalls spanned the street (z -13 to 13) round the play line, so you walked inside them
// and were drawn over their counters. Now the whole block stands behind the play line, on the street's back half; only the roof's front
// edge reaches over it, above your head, and you walk the street in front of the counters.
const ST_FZ = 4;
const ST_BZ = 15;
const ST_RF = -2;
const ST_RB = 16;
const ST_KZ = 12;
const ROOF_V = 40;
// frame: what the posts are made of; roof: boards with a ridge at z `ridge`, or canvas in one slope up to the back; the counter's top at
// cy, from z cz to cb. cloth[0] also colours the stall's flag (life).
const STALLS = {
  // Goro's cart: a shingled roof on wheels, a split indigo curtain, the charcoal grill.
  skewer: { cloth: ['indigo', 'cream'], keeper: 'griller', icon: 'bowl', frame: 'wood', roof: 'board', eave: 318, top: 305, ridge: 8, cy: 396, cz: 6, cb: 10, red: true },
  // Aki's: a wide tub of goldfish under sky canvas, fish in bags off the eave.
  goldfish: { cloth: ['sky', 'cream'], keeper: 'scoop', icon: 'fish', frame: 'bamboo', roof: 'cloth', eave: 322, top: 310, cy: 406, cz: 2, cb: 10 },
  // Natsu's: baskets of fruit, a cut melon, persimmons drying on strings.
  fruit: { cloth: ['moss', 'cream'], keeper: 'fruit', icon: 'vase', frame: 'bamboo', roof: 'cloth', eave: 320, top: 309, cy: 394, cz: 5, cb: 10 },
  // Kei's (Natsu's son): candy apples, dango in a jar, a straw bale bristling with sweets and pinwheels.
  sweets: { cloth: ['rose', 'cream'], keeper: 'fruit', icon: 'dango', frame: 'bamboo', roof: 'cloth', eave: 320, top: 308, cy: 394, cz: 6, cb: 10, red: true },
  // Old Sae's: a little vermilion booth under a shingled roof, prayer plaques, fortunes tied on a cord.
  fortune: { cloth: ['red', 'cream'], keeper: 'fortune', icon: 'lantern', frame: 'vermilion', roof: 'board', eave: 316, top: 303, ridge: 8, cy: 400, cz: 6, cb: 10, red: true },
  // Ryo's: a straw board of masks, every face different, two swinging off the eave.
  masks: { cloth: ['indigo', 'saffron'], keeper: 'masker', icon: 'fan', frame: 'bamboo', roof: 'cloth', eave: 320, top: 307, cy: 394, cz: 6, cb: 10 },
};
// The roof's height at depth z.
const stRoofY = (st, z) => {
  const zt = st.ridge ?? ST_RB;
  return z <= zt ? st.eave + ((st.top - st.eave) * (z - ST_RF)) / (zt - ST_RF) : st.top + ((st.eave - st.top) * (z - zt)) / (ST_RB - zt);
};

// A picture laid on a face running back from zF (height yF) to zB (height yB): a counter's top, a roof's slope. Row 0 is the back. In
// strips, each scaled for its depth (depth.js drawTop, with a slope).
function slab(g, c, vx, vy, x, yF, yB, zF, zB, n) {
  const [bx, , bw, bh] = c.box;
  const k = c.height / bh;
  for (let j = 0; j < n; j++) {
    const t0 = (j * bh) / n;
    const t1 = ((j + 1) * bh) / n;
    const za = zB + ((zF - zB) * t0) / bh;
    const zb = zB + ((zF - zB) * t1) / bh;
    const y0 = vy + (yB + ((yF - yB) * t0) / bh - vy) * sOf(za);
    const y1 = vy + (yB + ((yF - yB) * t1) / bh - vy) * sOf(zb);
    const s = sOf((za + zb) / 2);
    g.drawImage(c, 0, t0 * k, c.width, (t1 - t0) * k, vx + (x + bx - vx) * s, y0, bw * s, y1 - y0 + (j < n - 1 ? 0.5 : 0));
  }
}

// A stall's post: bamboo with its nodes, plain lacquered wood, or vermilion on a black foot.
function stallPost(g, st, x, y0, y1, w) {
  if (st.frame === 'bamboo') {
    outlined(g, hf(g, x, x + w, '#cdb87e', '#97804a', '#5e4c2a'), () => g.roundRect(x, y0, w, y1 - y0, 1.4), 1);
    for (let y = y0 + 12; y < y1 - 8; y += 23) {
      ln(g, 'rgba(70,52,24,.8)', 1, x + 0.6, y, x + w - 0.6, y);
      ln(g, 'rgba(255,244,210,.35)', 0.7, x + 0.6, y + 1.3, x + w - 0.6, y + 1.3);
    }
  } else if (st.frame === 'vermilion') {
    outlined(g, hf(g, x, x + w, '#e2603c', '#b23a22', '#6e1c10'), () => g.rect(x, y0, w, y1 - y0), 1.2);
    outlined(g, '#1a1210', () => g.rect(x - 0.6, y1 - 12, w + 1.2, 12), 1);
    g.fillStyle = TRIM;
    g.fillRect(x - 0.6, y1 - 13.4, w + 1.2, 1.4);
  } else post(g, x, y0, y1, w);
}

// A festival mask, about 10 wide and 13 tall round x, y: each kind its own face (folk masks, painted plain).
const MASKS = ['fox', 'oni', 'okame', 'crow', 'cat', 'lion', 'puff', 'ao'];
function mask(g, kind, x, y, s = 1, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  const face = (fill, path) => outlined(g, fill, path, 0.9);
  const oval = (rx, ry, cy = 0) => () => g.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2);
  const both = (fn) => [-1, 1].forEach(fn);
  if (kind === 'fox' || kind === 'cat') {
    face('#f4eee0', () => {
      g.moveTo(-5, -2);
      g.lineTo(-5.4, -8.4);
      g.lineTo(-2, -4.6);
      g.lineTo(2, -4.6);
      g.lineTo(5.4, -8.4);
      g.lineTo(5, -2);
      g.quadraticCurveTo(4.8, kind === 'fox' ? 3 : 4.6, 0, kind === 'fox' ? 6.8 : 5.4);
      g.quadraticCurveTo(kind === 'fox' ? -4.8 : -4.8, kind === 'fox' ? 3 : 4.6, -5, -2);
    });
    both((d) => blob(g, '#e8a0a0', d * 4.1, -5.8, 0.7, 1.3));
    if (kind === 'fox') {
      // Red sweeps over the eyes, slit eyes, a red mouth.
      both((d) => ln(g, '#c4442e', 1.2, d * 4.6, -1.4, d * 1.6, -3.4));
      both((d) => ln(g, INK, 1.1, d * 1.2, 0, d * 3.6, -0.9));
      blob(g, '#c4442e', 0, 5, 1, 0.6);
    } else {
      // Gold eyes with a slit, a pink nose, whiskers, a red spot on the brow.
      both((d) => {
        blob(g, '#e8c040', d * 2.3, -0.4, 1.4, 1.1);
        g.fillStyle = INK;
        g.fillRect(d * 2.3 - 0.3, -1.4, 0.6, 2);
        ln(g, 'rgba(40,28,20,.7)', 0.5, d * 1.8, 2.6, d * 5.4, 2, d * 1.8, 3.2, d * 5.4, 3.6);
      });
      blob(g, '#e08a8a', 0, 1.8, 0.8, 0.6);
      blob(g, '#c4442e', 0, -3.2, 0.8, 0.8);
    }
  } else if (kind === 'oni' || kind === 'ao') {
    const skin = kind === 'oni' ? '#c4442e' : '#3a62aa';
    // Horns first, behind the face: two on the red, one on the blue.
    const horn = (hx, lean) => face('#efe6d2', () => {
      g.moveTo(hx - 1.6, -4);
      g.lineTo(hx + lean, -9.4);
      g.lineTo(hx + 1.6, -4);
      g.closePath();
    });
    if (kind === 'oni') both((d) => horn(d * 2.8, d * 1.6));
    else horn(0, 0);
    face(skin, oval(5, 5.8, 0.4));
    both((d) => {
      ln(g, INK, 1.4, d * 4.2, -2.8, d * 1, -1.4);
      blob(g, '#f2c444', d * 2.2, 0, 1, 0.8);
    });
    ln(g, '#1a0c08', 1.8, -2.8, 3.4, 2.8, 3.4);
    both((d) => face('#f6efe2', () => {
      g.moveTo(d * 2.4, 3.2);
      g.lineTo(d * 1.6, 1.4);
      g.lineTo(d * 0.9, 3.2);
      g.closePath();
    }));
  } else if (kind === 'okame') {
    face('#f6efe2', oval(5.3, 5.6));
    blob(g, '#1a1614', 0, -4.8, 4, 1.4);
    both((d) => {
      blob(g, INK, d * 2, -2.6, 0.8, 0.5);
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(d * 2.1, 0.2, 1.2, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      blob(g, '#ec8a84', d * 3.3, 1.8, 1.4, 1);
    });
    blob(g, '#c4442e', 0, 3.6, 0.9, 0.7);
  } else if (kind === 'crow') {
    face('#2e3238', oval(4.8, 5.4, -0.6));
    both((d) => {
      ln(g, '#5a606a', 1, d * 4.4, -3.6, d * 1.2, -2.4);
      blob(g, '#c4442e', d * 2.2, -1.2, 1.3, 1.3);
      blob(g, INK, d * 2.2, -1.2, 0.6, 0.6);
    });
    face('#e0a83c', () => {
      g.moveTo(-2.2, 0.8);
      g.lineTo(2.2, 0.8);
      g.lineTo(0, 7.6);
      g.closePath();
    });
  } else if (kind === 'lion') {
    for (let a = 0; a < 10; a++) {
      const t = (a / 10) * Math.PI * 2;
      blob(g, a % 2 ? '#8a2416' : '#a83020', Math.cos(t) * 5.6, Math.sin(t) * 6 + 0.4, 2.4, 2.4);
    }
    face('#e0a840', oval(4.8, 5.2, 0.4));
    both((d) => {
      blob(g, '#f6efe2', d * 2.1, -0.8, 1.5, 1.4);
      blob(g, INK, d * 2.1, -0.6, 0.7, 0.8);
      ln(g, '#3a6a3a', 1.1, d * 3.6, -3, d * 0.9, -2.6);
    });
    face('#3a120a', () => g.ellipse(0, 3.6, 2.8, 1.4, 0, 0, Math.PI * 2));
    ln(g, '#f6efe2', 0.8, -2, 3, 2, 3);
  } else {
    // A comic one: a towel round the brow, one eye bigger, the mouth pursed off to one side.
    face('#e8c8a0', oval(5, 5.6));
    face('#3a62aa', () => g.rect(-5.4, -5.2, 10.8, 2.6));
    blob(g, INK, -2.2, -0.4, 1.2, 1.2);
    blob(g, INK, 2.2, -0.2, 0.7, 0.7);
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(2.4, 3.2, 1.3, 0, Math.PI * 2);
    g.stroke();
  }
  // A lit edge up its left side and the cord's knot.
  blob(g, 'rgba(255,248,230,.25)', -3, -2, 1, 2.6);
  g.restore();
}

// The back: posts, the back wall lit from the lamp under the roof, and what the stall shows on it.
const stallBackSprite = (k) =>
  sprite(`tsb${k}`, [-ST_W, 280, 2 * ST_W, 140], (g) => {
    const st = STALLS[k];
    const r = seeded(k.length * 91 + 3);
    const top = stRoofY(st, ST_BZ);
    const x0 = -ST_W + 5;
    const x1 = ST_W - 5;
    const H = 420 - top;
    if (k === 'sweets') {
      for (let x = x0, i = 0; x < x1; x += 16, i++) {
        g.fillStyle = vf(g, top, 420, DYE[i % 2 ? 'cream' : 'rose'][0], DYE[i % 2 ? 'cream' : 'rose'][1]);
        g.fillRect(x, top, Math.min(16.5, x1 - x), H);
      }
    } else {
      const wall = { goldfish: ['#3e6e92', '#1e3a52'], fortune: ['#5e4232', '#26180e'], masks: ['#b09a62', '#5a4a2e'] }[k] ?? ['#5a4634', '#2a2018'];
      g.fillStyle = vf(g, top, 420, wall[0], wall[1]);
      g.fillRect(x0, top, x1 - x0, H);
      if (k === 'masks') for (let y = top + 2; y < 418; y += 2.6) ln(g, r() < 0.5 ? 'rgba(255,236,180,.12)' : 'rgba(40,30,14,.2)', 0.8, x0, y, x1, y + r() - 0.5);
      else for (let x = x0 + 9 + r() * 6; x < x1 - 4; x += 11 + r() * 6) ln(g, 'rgba(0,0,0,.28)', 0.8, x, top, x, 420);
    }
    if (k === 'skewer') {
      // A shelf of sake bottles and a jar; a towel and two ladles on hooks.
      outlined(g, LAC[1], () => g.rect(-60, 362, 52, 3), 0.8);
      for (const x of [-54, -44, -34]) {
        outlined(g, vf(g, 348, 362, '#efe6d2', '#a89a78'), () => {
          g.moveTo(x - 1.4, 348);
          g.lineTo(x + 1.4, 348);
          g.quadraticCurveTo(x + 5, 356, x + 3.4, 362);
          g.lineTo(x - 3.4, 362);
          g.quadraticCurveTo(x - 5, 356, x - 1.4, 348);
        }, 0.8);
        ln(g, '#3a62aa', 1, x - 3.6, 357, x + 3.6, 357);
      }
      outlined(g, vf(g, 350, 362, '#7a4a2a', '#3a2014'), () => g.roundRect(-24, 350, 12, 12, 3), 0.8);
      outlined(g, vf(g, 346, 366, '#efe6d2', '#a89a78'), () => g.rect(26, 346, 9, 20), 0.8);
      ln(g, '#3a62aa', 1.2, 26, 352, 35, 352);
      for (const x of [44, 52]) {
        ln(g, '#8a7a5a', 1, x, 344, x, 362);
        outlined(g, '#5a4430', () => g.ellipse(x, 364, 3, 2, 0, 0, Math.PI * 2), 0.8);
      }
    } else if (k === 'goldfish') {
      // Waves painted on the boards, and a shelf of glass bowls, a fish in each.
      g.strokeStyle = 'rgba(220,236,250,.22)';
      g.lineWidth = 0.8;
      for (let y = top + 6, row = 0; y < 420; y += 6, row++) {
        for (let x = x0 + (row % 2) * 6; x < x1; x += 12) {
          g.beginPath();
          g.arc(x, y, 6, Math.PI, 0);
          g.stroke();
        }
      }
      outlined(g, LAC[1], () => g.rect(x0 + 2, 370, x1 - x0 - 4, 3), 0.8);
    } else if (k === 'fruit') {
      // Persimmons drying on strings; a shelf of melons.
      for (const x of [-54, -42]) {
        ln(g, 'rgba(30,20,10,.8)', 0.6, x, top, x, 392);
        for (let y = 344; y < 392; y += 6.4) {
          blob(g, '#7a3414', x + 0.4, y + 0.6, 2.8, 3);
          blob(g, '#d4702c', x, y, 2.5, 2.7);
        }
      }
      outlined(g, LAC[1], () => g.rect(20, 374, 42, 3), 0.8);
      for (const x of [27, 40, 53]) {
        outlined(g, hf(g, x - 6, x + 6, '#6e9e40', '#2a4418'), () => g.arc(x, 368, 6, 0, Math.PI * 2), 0.8);
        for (const d of [-3, 0, 3]) ln(g, 'rgba(20,40,10,.7)', 0.8, x + d, 362.4, x + d * 1.2, 373.6);
      }
    } else if (k === 'sweets') {
      // Two straw bales on posts: candy apples stuck in one, skewered sweets in the other (the pinwheels are live).
      for (const bx of [-38, 36]) {
        ln(g, LAC[1], 2.4, bx, 390, bx, 420);
        outlined(g, vf(g, 358, 392, '#dcc070', '#8a7034'), () => g.roundRect(bx - 11, 358, 22, 34, 6), 1);
        for (let y = 362; y < 390; y += 3) ln(g, 'rgba(90,70,30,.35)', 0.7, bx - 9, y, bx + 9, y + r() - 0.5);
        ln(g, '#c4442e', 1.4, bx - 11, 372, bx + 11, 372);
      }
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.1 + (i / 8) * 0.8);
        const [sx, sy] = [-38 + Math.cos(a) * 8, 366 + Math.sin(a) * 6];
        const [ex, ey] = [-38 + Math.cos(a) * 15, 366 + Math.sin(a) * 12];
        ln(g, '#e6d8b0', 0.8, sx, sy, ex, ey);
        outlined(g, '#c4202a', () => g.arc(ex, ey, 2.6, 0, Math.PI * 2), 0.7);
        blob(g, 'rgba(255,255,255,.6)', ex - 0.8, ey - 0.9, 0.7, 0.7);
      }
      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 3;
        ln(g, '#e6d8b0', 0.8, x, 372, x - 2 + i, 352);
        ['#f2a8b8', '#f6efe2', '#8ab860'].forEach((c, j) => blob(g, c, x - 2 + i + (x - 2 + i - x) * -j * 0.15, 354 + j * 3.4, 1.7, 1.7));
      }
    } else if (k === 'fortune') {
      // Prayer plaques hung thick and uneven on three sagging rails of different lengths: new pale wood over old grey, big and small,
      // overlapping, bunched and gapped, some on longer cords. Each a little wooden house with a painted mark.
      const woods = ['#e6c88c', '#d8b070', '#c49660', '#b0a088', '#8e826e'];
      const plaque = (x, y, s, rot, tone, mark, back) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.scale(s, s);
        const house = () => {
          g.moveTo(-3.4, 2);
          g.lineTo(0, 0);
          g.lineTo(3.4, 2);
          g.lineTo(3.4, 8);
          g.lineTo(-3.4, 8);
          g.closePath();
        };
        outlined(g, tone, house, 0.6);
        g.fillStyle = 'rgba(255,248,225,.3)';
        g.fillRect(-3, 2.2, 6, 0.8);
        if (mark === 0) blob(g, '#c4442e', 0, 5, 1.3, 1.3);
        else if (mark === 1) ln(g, INK, 0.6, -1.8, 3.6, 1.4, 4, -1.6, 5.4, 1.6, 5.6, -1.2, 7, 0.8, 7);
        else if (mark === 2) {
          g.fillStyle = '#b8321e';
          g.fillRect(0.4, 5.2, 2, 2);
          ln(g, INK, 0.6, -2, 3.6, -1.6, 7);
        }
        if (back) {
          g.fillStyle = 'rgba(20,12,8,.32)';
          g.beginPath();
          house();
          g.fill();
        }
        g.restore();
      };
      for (const [a, b, y, sag] of [[x0 + 3, x1 - 12, 350, 2.6], [x0 + 12, x1 - 3, 369, 3.6], [x0 + 22, x1 - 34, 387, 1.8]]) {
        const yAt = (x) => y + sag * (1 - ((2 * x - a - b) / (b - a)) ** 2);
        ln(g, '#1a1210', 1, a, y, (a * 3 + b) / 4, yAt((a * 3 + b) / 4), (a + b) / 2, y + sag, (a + 3 * b) / 4, yAt((a + 3 * b) / 4), b, y);
        const hung = [];
        for (let x = a + 3 + r() * 3; x < b - 3; x += 2.6 + r() * 6.4) {
          if (r() < 0.1) x += 5 + r() * 6;
          const drop = r() < 0.22 ? 2 + r() * 5 : 0;
          const old = r() < 0.35;
          hung.push({ x, drop, back: r() < 0.38, s: 0.78 + r() * 0.6, rot: (r() - 0.5) * 0.5, tone: woods[old ? 3 + Math.floor(r() * 2) : Math.floor(r() * 3)], mark: Math.floor(r() * 4) });
        }
        for (const p of [...hung.filter((p) => p.back), ...hung.filter((p) => !p.back)]) {
          const top = yAt(p.x) + 0.6;
          if (p.drop) ln(g, 'rgba(40,24,14,.8)', 0.5, p.x, top - 0.6, p.x, top + p.drop);
          plaque(p.x, top + p.drop - (p.back ? 1.2 : 0), p.s, p.rot, p.tone, p.mark, p.back);
        }
      }
    } else if (k === 'masks') {
      for (const [row, y] of [[0, 359], [1, 380]]) {
        for (let i = 0, x = -54; x <= 54; x += 18, i++) {
          ln(g, 'rgba(30,20,10,.6)', 0.6, x, y - 8, x, y - 6);
          mask(g, MASKS[(i * 3 + row * 5) % MASKS.length], x, y, 1.05);
        }
      }
    }
    // The lamp's warmth at the top, falling dark to the street.
    g.fillStyle = vf(g, top, 420, 'rgba(255,196,120,.22)', 'rgba(255,196,120,0)', 'rgba(0,0,0,.38)');
    g.fillRect(x0, top, x1 - x0, H);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(x0, top, x1 - x0, H);
    stallPost(g, st, -ST_W, top - 2, 420, 5);
    stallPost(g, st, ST_W - 5, top - 2, 420, 5);
  });

// The end facing the middle, u running back from the roof's front edge (z ST_RF): the posts' sides, the counter's end, and the roof's end
// (a gable of boards, or the canvas and its scalloped hem carried round the corner).
const stallSideSprite = (k) =>
  sprite(`tss${k}`, [0, 280, ST_RB - ST_RF, 140], (g) => {
    const st = STALLS[k];
    const D = ST_RB - ST_RF;
    const top = (u) => stRoofY(st, u + ST_RF);
    // The end closed in, so it reads as a face and not two sticks: the booth's boarded side, the cart's side curtain, or a reed blind
    // let half down.
    const [uF, uB] = [ST_FZ - ST_RF, ST_BZ - ST_RF];
    const under = (y1) => {
      g.beginPath();
      g.moveTo(uF, top(uF));
      g.lineTo(uB, top(uB));
      g.lineTo(uB, y1);
      g.lineTo(uF, y1);
      g.closePath();
    };
    if (k === 'fortune') {
      outlined(g, vf(g, st.top, st.cy, '#9a3420', '#4e1408'), () => under(st.cy), 1);
      for (let u = uF + 3.4; u < uB; u += 3.6) ln(g, 'rgba(0,0,0,.3)', 0.7, u, top(u), u, st.cy);
      g.fillStyle = TRIM;
      g.fillRect(uF, st.cy - 14, uB - uF, 1);
      outlined(g, '#f8e8b8', () => g.arc((uF + uB) / 2, st.eave + 16, 5, 0, Math.PI * 2), 0.8);
      ln(g, INK, 0.6, (uF + uB) / 2, st.eave + 11, (uF + uB) / 2, st.eave + 21);
    } else if (k === 'skewer') {
      const y0 = st.eave + 3;
      outlined(g, vf(g, y0, y0 + 24, DYE.indigo[0], DYE.indigo[1]), () => {
        g.moveTo(uF, y0);
        g.lineTo(uB, y0);
        for (let u = uB; u >= uF - 0.01; u -= (uB - uF) / 12) g.lineTo(u, y0 + 23 - Math.cos(((u - uF) / (uB - uF)) * Math.PI * 4) * 1.2);
        g.closePath();
      }, 1);
      for (let u = uF; u < uB; u += 0.5) {
        const f = -Math.cos(((u - uF) / (uB - uF)) * Math.PI * 4);
        g.fillStyle = f > 0 ? `rgba(255,238,205,${(0.16 * f).toFixed(3)})` : `rgba(4,6,16,${(-0.36 * f).toFixed(3)})`;
        g.fillRect(u, y0, 0.6, 22);
      }
      ln(g, '#c8b47a', 2.4, uF - 1, y0 + 0.6, uB + 1, y0 + 0.6);
    } else {
      const y1 = st.eave + 30;
      g.save();
      under(y1);
      g.fillStyle = vf(g, st.top, y1, '#cdb478', '#8e7444');
      g.fill();
      g.clip();
      for (let y = st.top; y < y1; y += 1.5) ln(g, 'rgba(70,50,20,.38)', 0.5, uF, y, uB, y);
      g.restore();
      g.strokeStyle = INK;
      g.lineWidth = 1;
      under(y1);
      g.stroke();
      // The rolled foot, and the two cords that hold it.
      outlined(g, vf(g, y1 - 2, y1 + 3, '#dcc488', '#7a6038'), () => g.roundRect(uF - 0.5, y1 - 2, uB - uF + 1, 5, 2.4), 0.9);
      for (const u of [uF + (uB - uF) * 0.25, uB - (uB - uF) * 0.25]) ln(g, '#e6d8b0', 0.8, u, top(u), u, y1 + 3.5);
    }
    for (const z of [ST_FZ, ST_BZ]) {
      const u = z - ST_RF;
      stallPost(g, st, u - 2.5, top(u), 420, 5);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(u - 2.5, top(u), 5, 420 - top(u));
    }
    const ua = st.cz - ST_RF;
    const ub = st.cb - ST_RF;
    const end = { goldfish: ['#3a7aae', '#1a3a5a'], fortune: ['#a83a22', '#4e1408'], masks: [DYE.indigo[1], '#0e1630'], sweets: ['#b8aa88', '#6a5a3e'] }[k] ?? ['#4a3828', '#1a120a'];
    outlined(g, vf(g, st.cy, 420, end[0], end[1]), () => g.rect(ua, st.cy, ub - ua, 420 - st.cy), 1);
    g.fillStyle = 'rgba(255,230,190,.2)';
    g.fillRect(ua, st.cy, ub - ua, 1.2);
    if (st.ridge !== undefined) {
      const uR = st.ridge - ST_RF;
      const base = st.eave + 5;
      g.save();
      g.beginPath();
      g.moveTo(0, top(0));
      g.lineTo(uR, top(uR));
      g.lineTo(D, top(D));
      g.lineTo(D, base);
      g.lineTo(0, base);
      g.closePath();
      g.fillStyle = vf(g, st.top, base, st.frame === 'vermilion' ? '#8a2a18' : '#4a3828', st.frame === 'vermilion' ? '#4a1208' : '#20160e');
      g.fill();
      g.clip();
      for (let u = 3.5; u < D; u += 4) ln(g, 'rgba(0,0,0,.3)', 0.7, u, st.top, u, base);
      g.restore();
      ln(g, INK, 4.4, 0, top(0) + 1, uR, top(uR) + 1, D, top(D) + 1);
      ln(g, st.frame === 'vermilion' ? '#c8482c' : '#6a5038', 2.4, 0, top(0) + 0.6, uR, top(uR) + 0.6, D, top(D) + 0.6);
      if (st.frame === 'vermilion') blob(g, TRIM, uR, top(uR) - 0.6, 1.6, 1.6);
    } else {
      g.save();
      g.beginPath();
      g.moveTo(0, top(0));
      g.lineTo(D, top(D));
      g.lineTo(D, top(D) + 12);
      for (let u = D; u > 0.1; u -= 8) {
        const u2 = Math.max(0, u - 8);
        g.quadraticCurveTo((u + u2) / 2, (top(u) + top(u2)) / 2 + 18, u2, top(u2) + 12);
      }
      g.closePath();
      g.save();
      g.clip();
      for (let u = 0, i = 0; u < D; u += 8, i++) {
        g.fillStyle = vf(g, st.top, st.eave + 20, DYE[st.cloth[i % 2]][0], DYE[st.cloth[i % 2]][1]);
        g.fillRect(u, st.top - 4, 8.5, st.eave - st.top + 30);
      }
      g.fillStyle = 'rgba(0,0,0,.2)';
      g.fillRect(0, st.top - 4, D, st.eave - st.top + 30);
      g.restore();
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
      ln(g, DYE[st.cloth[0]][0], 2, 0, top(0), D, top(D));
    }
  });

// The roof's top, seen from above, row 0 its back (or ridge), the last its front edge: shingles, or canvas in stripes down the slope
// sagging between its poles.
const stallRoofSprite = (k) =>
  sprite(`tsr${k}`, [-ST_W, 0, 2 * ST_W, ROOF_V], (g) => {
    const st = STALLS[k];
    const r = seeded(k.length * 313 + 7);
    const [x0, x1, V] = [-ST_W, ST_W, ROOF_V];
    if (st.roof === 'cloth') {
      for (let x = x0, i = 0; x < x1; x += 12, i++) {
        g.fillStyle = DYE[st.cloth[i % 2]][0];
        g.fillRect(x, 0, 12.5, V);
      }
      const ribs = [x0, -ST_W / 3, ST_W / 3, x1];
      for (let i = 0; i < 3; i++) {
        g.fillStyle = hf(g, ribs[i], ribs[i + 1], 'rgba(255,240,210,.16)', 'rgba(20,12,8,.3)', 'rgba(255,240,210,.12)');
        g.fillRect(ribs[i], 0, ribs[i + 1] - ribs[i], V);
      }
      for (const x of [-ST_W / 3, ST_W / 3]) {
        g.fillStyle = 'rgba(255,240,210,.16)';
        g.fillRect(x - 1, 0, 2, V - 4);
      }
      // The front roll, lit, and the ropes tying the corners down.
      g.fillStyle = 'rgba(255,236,200,.35)';
      g.fillRect(x0, V - 4.4, x1 - x0, 1.6);
      for (const x of [x0 + 3, x1 - 3]) ln(g, '#d8c8a0', 1, x, V - 3, x, 2);
    } else {
      const wood = st.frame === 'vermilion' ? [70, 54, 44] : [92, 72, 52];
      g.fillStyle = rgbOf(wood, -34);
      g.fillRect(x0, 0, x1 - x0, V);
      for (let v = 4; v < V - 2; v += 4) {
        for (let x = x0 - r() * 14; x < x1; ) {
          const w = 7 + r() * 9;
          g.fillStyle = rgbOf(wood, (r() - 0.5) * 12 - (1 - v / V) * 18);
          g.fillRect(x, v, w + 0.4, 4);
          g.fillStyle = 'rgba(20,12,8,.22)';
          g.fillRect(x, v + 0.6, 0.6, 2.6);
          x += w;
        }
        // Each course's lip lit, its shadow on the one in front.
        g.fillStyle = 'rgba(255,236,200,.14)';
        g.fillRect(x0, v + 3, x1 - x0, 0.9);
        g.fillStyle = 'rgba(10,6,4,.3)';
        g.fillRect(x0, v + 3.9, x1 - x0, 0.8);
      }
      // The ridge cap along the back; soot over the grill.
      outlined(g, vf(g, 0, 5, '#3a3430', '#16120e'), () => g.rect(x0, 0, x1 - x0, 4.6), 0.8);
      if (st.frame === 'vermilion') for (const x of [x0 + 4, x1 - 4]) blob(g, TRIM, x, 2.3, 2, 2);
      if (k === 'skewer') {
        const soot = g.createRadialGradient(0, V * 0.55, 2, 0, V * 0.55, 46);
        soot.addColorStop(0, 'rgba(10,8,6,.45)');
        soot.addColorStop(1, 'rgba(10,8,6,0)');
        g.fillStyle = soot;
        g.fillRect(x0, 0, x1 - x0, V);
      }
      g.fillStyle = 'rgba(255,230,190,.28)';
      g.fillRect(x0, V - 2.4, x1 - x0, 1.2);
    }
    // Darker toward the back, under the houses' eaves.
    g.fillStyle = vf(g, 0, V, 'rgba(8,8,14,.42)', 'rgba(8,8,14,.06)', 'rgba(0,0,0,0)');
    g.fillRect(x0, 0, x1 - x0, V);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.strokeRect(x0 + 0.6, 0.6, x1 - x0 - 1.2, V - 1.2);
  });

// What hangs off the roof's front edge: a scalloped hem with the stall's crest, or (the cart) a split curtain on a bamboo rod.
const stallValanceSprite = (k) => {
  const st = STALLS[k];
  return sprite(`tsv${k}`, [-ST_W - 2, st.eave - 4, 2 * ST_W + 4, 40], (g) => {
    if (st.roof === 'board') {
      outlined(g, vf(g, st.eave - 1, st.eave + 4, st.frame === 'vermilion' ? '#b8402a' : '#4a3828', '#1a120a'), () => g.rect(-ST_W, st.eave - 1, 2 * ST_W, 4.4), 0.9);
      g.fillStyle = 'rgba(255,230,190,.25)';
      g.fillRect(-ST_W, st.eave - 0.6, 2 * ST_W, 0.9);
    }
    if (k === 'skewer') {
      // Five panels, each hanging in two deep folds: lit ridges, dark valleys, the hem lower under each ridge, the panels parting a
      // little toward the hem.
      const n = 5;
      const pw = (2 * ST_W - 8) / n;
      const y0 = st.eave + 3;
      const H = 23;
      const fold = (u) => -Math.cos(u * Math.PI * 4);
      for (let i = 0; i < n; i++) {
        const a = -ST_W + 4 + i * pw + 0.8;
        const b = a + pw - 1.6;
        const bx = (u) => a + 0.9 + (b - a - 1.8) * u;
        const hem = (u) => y0 + H + fold(u) * 1.3;
        const path = () => {
          g.moveTo(a, y0);
          g.lineTo(b, y0);
          for (let u = 1; u >= -0.001; u -= 1 / 16) g.lineTo(bx(u), hem(u));
          g.closePath();
        };
        outlined(g, vf(g, y0, y0 + H, DYE.indigo[0], DYE.indigo[1]), path, 1);
        g.save();
        g.beginPath();
        path();
        g.clip();
        for (let x = a; x < b; x += 0.5) {
          const f = fold((x - a) / (b - a));
          g.fillStyle = f > 0 ? `rgba(255,238,205,${(0.2 * f).toFixed(3)})` : `rgba(4,6,16,${(-0.42 * f).toFixed(3)})`;
          g.fillRect(x, y0, 0.6, H + 3);
        }
        // The crease in each valley, the rod's shadow across the top.
        ln(g, 'rgba(0,0,10,.45)', 0.7, (a + b) / 2, y0 + 3, (a + b) / 2, hem(0.5) - 1);
        g.fillStyle = 'rgba(0,0,10,.35)';
        g.fillRect(a, y0, b - a, 2.4);
        g.restore();
        g.strokeStyle = 'rgba(255,238,205,.3)';
        g.lineWidth = 0.9;
        g.beginPath();
        for (let u = 0; u <= 1.001; u += 1 / 16) g.lineTo(bx(u), hem(u) - 0.8);
        g.stroke();
      }
      shopIcon(g, st.icon, 0, st.eave + 13, 6, DYE.cream[0], DYE.indigo[1]);
      ln(g, '#c8b47a', 2.4, -ST_W - 1, st.eave + 3.6, ST_W + 1, st.eave + 3.6);
      return;
    }
    striped(g, -ST_W, ST_W, st.eave, 12, st.cloth[0], st.cloth[1], 11);
    if (k === 'fortune') {
      // A twisted straw rope over the hem, paper zigzags off it.
      ln(g, '#c8b070', 2.6, -ST_W, st.eave + 1, ST_W, st.eave + 1);
      for (let x = -ST_W + 4; x < ST_W; x += 5) ln(g, 'rgba(90,70,30,.6)', 0.7, x, st.eave - 0.4, x + 2.4, st.eave + 2.4);
      for (const x of [-46, 46]) ln(g, '#f6efe2', 1.6, x, st.eave + 2, x + 2, st.eave + 6, x - 1, st.eave + 9, x + 1.6, st.eave + 13);
    }
    outlined(g, DYE.cream[0], () => g.arc(0, st.eave + 8, 8.5, 0, Math.PI * 2), 1);
    shopIcon(g, st.icon, 0, st.eave + 8, 5.4, DYE[st.cloth[0]][1], DYE.cream[0]);
  });
};

// The front posts, and the cart's shafts.
const stallFrontSprite = (k) =>
  sprite(`tsf${k}`, [-ST_W - 2, 280, 2 * ST_W + 4, 142], (g) => {
    const st = STALLS[k];
    const top = stRoofY(st, ST_FZ) - 1;
    const foot = k === 'skewer' ? st.cy + 2 : 420;
    stallPost(g, st, -ST_W, top, foot, 5);
    stallPost(g, st, ST_W - 5, top, foot, 5);
  });

// The counter's top, row 0 its back: boards, lacquer, cloth, or the goldfish tub's water between its rims.
const stallTopSprite = (k) =>
  sprite(`tst${k}`, [-ST_W + 5, 0, 2 * ST_W - 10, 16], (g) => {
    const r = seeded(k.length * 71 + 1);
    const [x0, x1] = [-ST_W + 5, ST_W - 5];
    if (k === 'goldfish') {
      // The tub's water, narrower than the stall: dark at the back, the stones of its floor showing toward the front, the lamp's
      // reflection, rings where fish rose.
      const [w0, w1] = [-ST_W + 9, ST_W - 9];
      g.fillStyle = vf(g, 0, 16, '#0e2a3e', '#1e5070', '#2e6e8e');
      g.fillRect(w0, 0, w1 - w0, 16);
      for (let i = 0; i < 26; i++) blob(g, 'rgba(10,30,44,.35)', w0 + 4 + r() * (w1 - w0 - 8), 6 + r() * 8, 1.6 + r() * 2, 0.7 + r() * 0.6);
      g.fillStyle = 'rgba(255,214,150,.22)';
      g.fillRect(ST_W - 26, 3, 14, 1);
      g.fillRect(ST_W - 23, 5, 9, 0.8);
      for (let i = 0; i < 10; i++) {
        g.strokeStyle = 'rgba(190,226,244,.26)';
        g.lineWidth = 0.6;
        g.beginPath();
        g.ellipse(w0 + 6 + r() * (w1 - w0 - 12), 3 + r() * 10, 2.4 + r() * 4, 0.7 + r() * 0.8, 0, 0, Math.PI * 2);
        g.stroke();
      }
      outlined(g, '#b8d4e6', () => g.rect(w0, 0, w1 - w0, 2), 0.6);
      outlined(g, '#e2eef6', () => g.rect(w0 - 1, 13.6, w1 - w0 + 2, 2.4), 0.6);
      return;
    }
    const tone = { fortune: [176, 62, 40], masks: [44, 70, 130], sweets: [200, 184, 150] }[k] ?? [96, 74, 52];
    g.fillStyle = rgbOf(tone, -20);
    g.fillRect(x0, 0, x1 - x0, 16);
    if (k === 'masks') {
      for (let x = x0; x < x1; x += 9) {
        g.fillStyle = (x / 9) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)';
        g.fillRect(x, 0, 9, 16);
      }
    } else {
      for (let v = 0; v < 16; v += 4) {
        for (let x = x0 - r() * 40; x < x1; ) {
          const w = 30 + r() * 40;
          g.fillStyle = rgbOf(tone, (r() - 0.5) * 14 - (1 - v / 16) * 12);
          g.fillRect(x + 0.5, v + 0.4, w - 1, 3.4);
          x += w;
        }
      }
    }
    if (k === 'sweets') {
      g.fillStyle = '#efe4c8';
      g.fillRect(x0 + 10, 3, x1 - x0 - 20, 10);
    }
    g.fillStyle = k === 'fortune' ? TRIM : 'rgba(255,230,190,.3)';
    g.fillRect(x0, 14.4, x1 - x0, 1.2);
  });

// The counter's front: the cart on its wheels, the tub, crates, a cream counter with a rose hem, vermilion and gold, an indigo drape.
function counterBox(g, cy, top, bot, plank) {
  outlined(g, vf(g, cy, 420, top, bot), () => g.rect(-ST_W + 5, cy, 2 * ST_W - 10, 420 - cy), 1.4);
  if (plank) for (let x = -ST_W + 5 + plank; x < ST_W - 6; x += plank) ln(g, 'rgba(0,0,0,.3)', 0.8, x, cy + 3, x, 419);
  g.fillStyle = 'rgba(255,230,190,.22)';
  g.fillRect(-ST_W + 5.5, cy + 0.6, 2 * ST_W - 11, 1.4);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(-ST_W + 5.5, 414, 2 * ST_W - 11, 5.4);
}
const stallCounterSprite = (k) => {
  const st = STALLS[k];
  return sprite(`tsc${k}`, [-ST_W, st.cy - 4, 2 * ST_W, 424 - st.cy + 4], (g) => {
    const cy = st.cy;
    if (k === 'skewer') {
      counterBox(g, cy, '#5a4634', '#241a12', 14);
      for (const x of [-ST_W + 19, ST_W - 19]) {
        outlined(g, '#4a3626', () => {
          g.arc(x, 405, 14.6, 0, Math.PI * 2);
          g.arc(x, 405, 11.4, 0, Math.PI * 2, true);
        }, 1.2);
        for (let a = 0; a < 8; a++) {
          const t = (a / 8) * Math.PI * 2 + 0.2;
          ln(g, '#5a4430', 1.6, x, 405, x + Math.cos(t) * 11.4, 405 + Math.sin(t) * 11.4);
        }
        outlined(g, '#2a1e14', () => g.arc(x, 405, 3, 0, Math.PI * 2), 1);
        g.strokeStyle = 'rgba(255,230,190,.22)';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(x, 405, 13, Math.PI * 1.1, Math.PI * 1.6);
        g.stroke();
      }
    } else if (k === 'goldfish') {
      // A low wide tub on the stones, out in front of the posts, so you look down into its water.
      outlined(g, vf(g, cy, 420, '#5aa0d4', '#24507a'), () => g.roundRect(-ST_W + 9, cy, 2 * ST_W - 18, 420 - cy, 2.4), 1.4);
      g.strokeStyle = 'rgba(240,248,255,.6)';
      g.lineWidth = 1;
      g.beginPath();
      for (let x = -ST_W + 11; x <= ST_W - 11; x += 2) g.lineTo(x, 413 + Math.sin(x * 0.25) * 1.2);
      g.stroke();
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(-ST_W + 10, 417, 2 * ST_W - 20, 2.4);
      outlined(g, '#e2eef6', () => g.rect(-ST_W + 8, cy - 1.4, 2 * ST_W - 16, 3), 0.8);
    } else if (k === 'fruit') {
      counterBox(g, cy, '#8a6c46', '#3a2a18', 6);
      for (const x of [-22, 22]) ln(g, INK, 1.2, x, cy, x, 420);
      for (const x of [-44, 0, 44]) {
        outlined(g, '#efe4c8', () => g.rect(x - 5, 401, 10, 6), 0.7);
        blob(g, '#c4442e', x + 2, 404, 1.2, 1.2);
      }
    } else if (k === 'sweets') {
      counterBox(g, cy, '#e8dcc0', '#8a7a5a', 12);
      striped(g, -ST_W + 5, ST_W - 5, cy, 6, 'rose', 'cream', 9);
    } else if (k === 'fortune') {
      counterBox(g, cy, '#c8482c', '#5e1a0e', 0);
      outlined(g, '#1a1210', () => g.rect(-ST_W + 5, 408, 2 * ST_W - 10, 12), 1);
      g.fillStyle = TRIM;
      g.fillRect(-ST_W + 5, cy + 3, 2 * ST_W - 10, 1);
      g.fillRect(-ST_W + 5, 407, 2 * ST_W - 10, 1);
      outlined(g, TRIM, () => g.arc(0, 400, 5.6, 0, Math.PI * 2), 0.8);
      shopIcon(g, st.icon, 0, 400, 3.6, '#5e1a0e', TRIM);
    } else {
      outlined(g, vf(g, cy, 416, DYE.indigo[0], DYE.indigo[1]), () => {
        g.moveTo(-ST_W + 4, cy);
        g.lineTo(ST_W - 4, cy);
        g.lineTo(ST_W - 4, 414);
        for (let x = ST_W - 4; x > -ST_W + 4.1; x -= 12) g.quadraticCurveTo(x - 6, 419, Math.max(-ST_W + 4, x - 12), 414);
        g.closePath();
      }, 1.4);
      for (let x = -ST_W + 10; x < ST_W - 6; x += 12) {
        ln(g, 'rgba(255,255,255,.1)', 1.4, x, cy + 4, x, 414);
        ln(g, 'rgba(0,0,0,.2)', 1.4, x + 6, cy + 4, x + 6, 416);
      }
      outlined(g, DYE.saffron[0], () => g.rect(-ST_W + 4, cy, 2 * ST_W - 8, 3.4), 0.8);
    }
  });
};

// What stands on the counter.
const stallGoodsSprite = (k) => {
  const st = STALLS[k];
  return sprite(`tsg${k}`, [-ST_W, st.cy - 50, 2 * ST_W, 52], (g) => {
    const cy = st.cy;
    const r = seeded(k.length * 53 + 9);
    if (k === 'skewer') {
      // The grill: an iron trough of coals, skewers of meat and leek across it; the sauce pot, a fan, plates.
      outlined(g, vf(g, cy - 9, cy, '#3a3632', '#141210'), () => g.rect(-34, cy - 9, 60, 9), 1.2);
      for (let x = -31; x < 24; x += 3.4) blob(g, r() < 0.4 ? '#c4501a' : '#5a1a0c', x, cy - 7.4, 2, 1.2);
      for (let x = -30; x < 22; x += 6.6) {
        ln(g, '#d8c08a', 0.9, x, cy - 6, x + 4.6, cy - 12);
        for (let j = 0; j < 3; j++) {
          const [mx, my] = [x + 1 + j * 1.4, cy - 7.8 - j * 1.6];
          blob(g, j === 1 ? '#e6e2c0' : '#7a3c1e', mx, my, 1.9, 1.4);
          blob(g, j === 1 ? '#6a9a40' : 'rgba(220,140,80,.6)', mx - 0.4, my - 0.6, 1, 0.6);
        }
      }
      outlined(g, vf(g, cy - 14, cy, '#5a3420', '#24140c'), () => g.roundRect(32, cy - 14, 12, 14, 3), 1);
      ln(g, '#c8b48a', 1, 39, cy - 13, 43, cy - 22);
      ln(g, '#c8b48a', 1.2, -52, cy, -48, cy - 14);
      outlined(g, '#e6dfcc', () => g.arc(-47, cy - 20, 6.4, 0, Math.PI * 2), 0.9);
      blob(g, '#c4442e', -47, cy - 20, 2.8, 2.8);
      for (let j = 0; j < 3; j++) outlined(g, '#efe6d2', () => g.ellipse(54, cy - 1.4 - j * 2.2, 7, 1.8, 0, 0, Math.PI * 2), 0.7);
    } else if (k === 'goldfish') {
      // Paper scoops in a box, bowls stacked by the rim.
      outlined(g, '#8a6a40', () => g.rect(46, cy - 8, 14, 8), 0.9);
      for (let i = 0; i < 4; i++) {
        ln(g, '#d8c08a', 0.9, 48 + i * 3, cy - 6, 48 + i * 3 - 1, cy - 14);
        g.strokeStyle = '#f6efe2';
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(48 + i * 3 - 1, cy - 17, 2.6, 3, 0, 0, Math.PI * 2);
        g.stroke();
      }
      for (let j = 0; j < 4; j++) outlined(g, j % 2 ? '#efe6d2' : '#62a6dc', () => g.ellipse(-54, cy - 1.6 - j * 2.4, 6, 2, 0, 0, Math.PI * 2), 0.7);
    } else if (k === 'fruit') {
      // Shallow baskets of persimmons, mandarins and pears, a tag in each; half a melon cut open.
      for (const [cx, c] of [[-46, '#e07a2e'], [-16, '#f0a030'], [16, '#d8c070']]) {
        outlined(g, '#8a6a3e', () => {
          g.moveTo(cx - 13, cy - 6);
          g.lineTo(cx + 13, cy - 6);
          g.lineTo(cx + 10, cy);
          g.lineTo(cx - 10, cy);
          g.closePath();
        }, 0.9);
        for (let x = cx - 10; x < cx + 10; x += 3) ln(g, 'rgba(60,40,20,.5)', 0.6, x, cy - 6, x + 0.6, cy);
        for (const [dx, dy] of [[-7, 0], [0, 0], [7, 0], [-3.5, -5], [3.5, -5], [0, -10]]) {
          outlined(g, c, () => g.arc(cx + dx, cy - 9 + dy, 3.6, 0, Math.PI * 2), 0.8);
          blob(g, 'rgba(255,250,230,.35)', cx + dx - 1.2, cy - 10.2 + dy, 1, 0.8);
        }
        outlined(g, '#efe4c8', () => g.rect(cx + 8, cy - 15, 6, 4), 0.6);
        ln(g, '#d8c08a', 0.6, cx + 11, cy - 11, cx + 10, cy - 6);
      }
      outlined(g, '#2a4a1c', () => g.arc(46, cy - 1, 11, Math.PI, 0), 1);
      outlined(g, '#d8443a', () => g.arc(46, cy - 1, 9, Math.PI, 0), 0.6);
      for (let i = 0; i < 6; i++) blob(g, '#1a1210', 40 + i * 2.4, cy - 4 - ((i * 7) % 4), 0.5, 0.8);
      ln(g, '#e8e0b0', 0.8, 37, cy - 1, 55, cy - 1);
    } else if (k === 'sweets') {
      // A tray of candy apples on sticks; dango in a jar; a jar of rock sugar.
      outlined(g, LAC[1], () => g.rect(-56, cy - 3, 48, 3), 0.8);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 5; i++) {
          const [x, y] = [-50 + i * 9 + row * 4.5, cy - 9 - row * 5];
          ln(g, '#e6d8b0', 0.8, x, y - 4, x, y - 11);
          outlined(g, '#c4202a', () => g.arc(x, y, 3.8, 0, Math.PI * 2), 0.8);
          blob(g, 'rgba(255,255,255,.65)', x - 1.2, y - 1.4, 0.9, 1.1);
        }
      }
      outlined(g, 'rgba(170,200,210,.35)', () => g.roundRect(30, cy - 12, 12, 12, 2), 0.9);
      for (let i = 0; i < 4; i++) {
        const x = 32 + i * 2.6;
        ln(g, '#e6d8b0', 0.8, x, cy - 6, x + (i - 1.5) * 1.4, cy - 26);
        ['#8ab860', '#f6efe2', '#f2a8b8'].forEach((c, j) => blob(g, c, x + (i - 1.5) * 1.4 * (0.6 + j * 0.13), cy - 17 - j * 3.2, 1.6, 1.6));
      }
      outlined(g, 'rgba(170,200,210,.35)', () => g.roundRect(48, cy - 10, 10, 10, 2), 0.9);
      for (let i = 0; i < 8; i++) blob(g, BLOOMS[i], 50 + (i % 3) * 3, cy - 2 - Math.floor(i / 3) * 2.6, 1.2, 1.1);
    } else if (k === 'fortune') {
      // The six-sided box you shake for a stick, a brass bowl, folded fortunes, a paper lamp.
      outlined(g, '#2a1a10', () => g.rect(-48, cy - 20, 4, 20), 0.8);
      outlined(g, vf(g, cy - 20, cy, '#5a3a24', '#2a1a10'), () => g.rect(-44, cy - 20, 10, 20), 0.9);
      outlined(g, '#1e120a', () => g.rect(-34, cy - 20, 4, 20), 0.8);
      g.fillStyle = TRIM;
      g.fillRect(-48, cy - 20, 18, 1);
      g.fillRect(-48, cy - 3, 18, 1);
      ln(g, '#d8c08a', 1.2, -39, cy - 20, -38, cy - 27);
      outlined(g, hf(g, -24, -12, '#e0b050', '#8a6020'), () => g.ellipse(-18, cy - 3, 6, 3, 0, 0, Math.PI * 2), 0.8);
      for (let j = 0; j < 4; j++) outlined(g, '#f6efe2', () => g.rect(18 + (j % 2), cy - 3 - j * 2.4, 12, 2.4), 0.6);
      outlined(g, '#f8e8b8', () => g.rect(42, cy - 18, 12, 18), 1);
      g.fillStyle = 'rgba(255,190,90,.5)';
      g.fillRect(43.5, cy - 16.5, 9, 15);
      ln(g, INK, 0.7, 48, cy - 18, 48, cy);
      ln(g, INK, 0.7, 42, cy - 9, 54, cy - 9);
    } else {
      // Masks laid on the cloth, a stack of folding fans.
      for (const [m, x, rot] of [['fox', -46, -0.35], ['cat', -26, 0.25], ['oni', 28, -0.2]]) {
        g.save();
        g.translate(x, cy - 3);
        g.scale(1, 0.45);
        mask(g, m, 0, 0, 0.95, rot);
        g.restore();
      }
      for (let j = 0; j < 3; j++) {
        outlined(g, DYE[['saffron', 'indigo', 'red'][j]][0], () => {
          g.moveTo(50, cy - 1 - j * 2.4);
          g.arc(50, cy - 1 - j * 2.4, 8, Math.PI * 1.15, Math.PI * 1.85);
          g.closePath();
        }, 0.7);
      }
    }
  });
};

const stallShadowSprite = () =>
  sprite('tsshadow', [-ST_W - 26, -10, 2 * ST_W + 52, 20], (g) => {
    g.save();
    g.scale(1, 0.12);
    const p = g.createRadialGradient(0, 0, 4, 0, 0, ST_W + 26);
    p.addColorStop(0, 'rgba(0,0,0,.55)');
    p.addColorStop(0.7, 'rgba(0,0,0,.3)');
    p.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = p;
    g.fillRect(-ST_W - 26, -84, 2 * ST_W + 52, 168);
    g.restore();
  });
const emberSprite = () =>
  sprite('tsember', [-36, -10, 72, 20], (g) => {
    g.save();
    g.scale(1, 0.3);
    const p = g.createRadialGradient(0, 0, 2, 0, 0, 34);
    p.addColorStop(0, 'rgba(255,170,70,.85)');
    p.addColorStop(0.5, 'rgba(255,110,40,.35)');
    p.addColorStop(1, 'rgba(255,110,40,0)');
    g.fillStyle = p;
    g.fillRect(-36, -34, 72, 68);
    g.restore();
  });
const fishBagSprite = () =>
  sprite('tsfishbag', [-5, -1, 10, 20], (g) => {
    ln(g, '#e6dfcc', 0.7, 0, 0, 0, 6);
    outlined(g, 'rgba(150,200,230,.4)', () => {
      g.moveTo(-1.4, 6);
      g.lineTo(1.4, 6);
      g.quadraticCurveTo(5, 10, 3.8, 16);
      g.quadraticCurveTo(0, 19.4, -3.8, 16);
      g.quadraticCurveTo(-5, 10, -1.4, 6);
    }, 0.7);
    blob(g, 'rgba(70,140,200,.4)', 0, 15, 3.6, 2.6);
    blob(g, '#e8862c', 0.6, 13.4, 1.8, 1);
    blob(g, 'rgba(255,255,255,.6)', -2, 10, 0.6, 1.6);
  });
const slipSprite = () =>
  sprite('tsslip', [-2, -1, 4, 10], (g) => {
    outlined(g, '#f6efe2', () => {
      g.moveTo(-1.2, 0);
      g.lineTo(1.2, 0);
      g.lineTo(1.6, 8.4);
      g.lineTo(-1.6, 8.4);
      g.closePath();
    }, 0.5);
    ln(g, 'rgba(40,30,20,.6)', 0.5, -1.2, 1.6, 1.2, 1.6);
  });

// A stall, in two passes: the back and its end before the keeper, everything in front of the keeper after.
function drawStall(g, s, vx, now, front) {
  const st = STALLS[s.k];
  const vy = s.y - OVER;
  const dy = s.y - 420;
  const at = (z, fn) => onPlane(g, vx, z, fn, vy);
  if (!front) {
    at((ST_FZ + ST_BZ) / 2, () => stamp(g, stallShadowSprite(), s.x, s.y));
    at(ST_BZ, () => {
      stamp(g, stallBackSprite(s.k), s.x, dy);
      if (s.k === 'sweets') {
        for (const [px, py, k] of [[28, 356, 0], [41, 352, 1], [47, 364, 2]]) {
          g.save();
          g.translate(s.x + px, py + dy);
          g.rotate(now * (0.004 + k * 0.0013));
          stamp(g, windmillSprite());
          g.restore();
        }
      }
    });
    // The end facing the middle of the screen.
    const X = vx > s.x + ST_W + 2 ? s.x + ST_W : vx < s.x - ST_W - 2 ? s.x - ST_W : null;
    if (X !== null) {
      const c = stallSideSprite(s.k);
      layBack(g, c, vx, vy, X, c.box[1] + dy, ST_RF, ST_RB, 10);
    }
    return;
  }
  // You brushing past, or a shot close by, sets what hangs swinging.
  if (((seen.moving && Math.abs(seen.x - s.x) < ST_W && Math.abs(seen.y - s.y) < 60) || shotNear(s.x, ST_W)) && now - s.brush > 900) s.brush = now;
  const a = now - s.brush;
  const kick = a < 2400 ? Math.sin(a / 120) * Math.exp(-a / 700) : 0;
  const sway = (i) => Math.sin(now * 0.0016 + i * 1.7 + s.x) * 0.05 + kick * (0.5 + (i % 3) * 0.15);
  slab(g, stallTopSprite(s.k), vx, vy, s.x, st.cy + dy, st.cy + dy, st.cz, st.cb, 10);
  if (s.k === 'goldfish') {
    // The fish, each on its own loop round the tub, turning at the ends.
    for (let i = 0; i < 11; i++) {
      const w = 0.0005 + hash(i) * 0.0005;
      const ph = now * w + i * 2.1;
      const x = s.x + Math.sin(ph) * (ST_W - 22);
      const z = st.cz + 3 + (st.cb - st.cz - 6) * (0.5 + 0.45 * Math.sin(ph * 1.7 + i));
      const [px, py] = pr(vx, x, st.cy + dy, z, vy);
      const dir = Math.cos(ph) >= 0 ? 1 : -1;
      const flick = Math.sin(now * 0.02 + i * 3) * 0.6;
      // Its shadow on the tub's floor, the body, the fanned tail, a lit back.
      blob(g, 'rgba(4,16,26,.35)', px + 1.2, py + 1.8, 3.4, 1.2);
      blob(g, i % 4 === 3 ? '#1a1614' : i % 3 ? '#ec842a' : '#f2ece0', px, py, 3.6, 1.6);
      if (i % 3 === 0 && i % 4 !== 3) blob(g, '#e0502a', px + dir * 0.8, py - 0.3, 1.6, 0.9);
      blob(g, i % 4 === 3 ? '#2a2420' : i % 3 ? '#c4501a' : '#e6d6bc', px - dir * 3.8, py + flick, 1.8, 1.4);
      blob(g, 'rgba(255,246,220,.5)', px + dir * 0.8, py - 0.8, 1.6, 0.4);
    }
  }
  const mid = s.k === 'goldfish' ? st.cb : (st.cz + st.cb) / 2;
  at(mid, () => {
    stamp(g, stallGoodsSprite(s.k), s.x, dy);
    if (s.k === 'skewer') {
      // The coals breathing, sparks going up off them.
      g.globalAlpha = 0.55 + Math.sin(now * 0.013) * 0.2 + Math.sin(now * 0.031) * 0.12;
      stamp(g, emberSprite(), s.x - 4, st.cy - 7 + dy);
      g.globalAlpha = 1;
      g.fillStyle = '#ffc070';
      for (let i = 0; i < 6; i++) {
        const u = (now / 1100 + i / 6) % 1;
        g.globalAlpha = 1 - u;
        g.fillRect(s.x - 30 + hash(i + Math.floor(now / 1100 + i / 6)) * 54 + Math.sin(u * 6 + i) * 4, st.cy - 8 + dy - u * 46, 1.3, 1.3);
      }
      g.globalAlpha = 1;
    }
  });
  at(st.cz, () => stamp(g, stallCounterSprite(s.k), s.x, dy));
  at(ST_FZ, () => stamp(g, stallFrontSprite(s.k), s.x, dy));
  slab(g, stallRoofSprite(s.k), vx, vy, s.x, st.eave + dy, st.top + dy, ST_RF, st.ridge ?? ST_RB, 30);
  at(ST_RF, () => {
    g.save();
    g.translate(s.x, st.eave + dy);
    g.transform(1, 0, kick * (s.k === 'skewer' ? 0.3 : 0.12), 1, 0, 0);
    stamp(g, stallValanceSprite(s.k), 0, -st.eave);
    g.restore();
  });
  at(ST_FZ + 1, () => {
    const hang = (c, x, y, i) => {
      g.save();
      g.translate(s.x + x, y + dy);
      g.rotate(sway(i));
      stamp(g, c);
      g.restore();
    };
    if (s.k === 'goldfish') [-54, -42, 30, 41].forEach((x, i) => hang(fishBagSprite(), x, st.eave + 13 + (i % 2) * 3, i));
    if (s.k === 'fortune') {
      // A cord across the front, fortunes knotted along it.
      const [ax, bx, y] = [s.x - ST_W + 6, s.x + ST_W - 24, st.eave + 18 + dy];
      ln(g, 'rgba(30,20,10,.8)', 0.7, ax, y, (ax + bx) / 2, y + 4, bx, y);
      for (let i = 0; i < 7; i++) {
        const u = (i + 0.3 + hash(i * 5.3) * 0.5) / 7;
        g.save();
        g.translate(ax + (bx - ax) * u, y + Math.sin(u * Math.PI) * 4 - 0.6);
        g.rotate(sway(i) * 1.4 + (hash(i) - 0.5) * 0.4);
        g.scale(1, 0.55 + hash(i * 2.7) * 0.6);
        stamp(g, slipSprite());
        g.restore();
      }
    }
    // The lamp at the corner, and its warmth.
    const lx = s.x + ST_W - 12;
    const ly = st.eave + 3 + dy;
    g.save();
    g.translate(lx, ly);
    g.rotate(sway(7) * 0.8);
    stamp(g, st.red ? redLanternSprite() : townLanternSprite(true));
    g.restore();
    stamp(g, glowSprite(), lx, ly);
  });
}

// A paper windmill, spinning on the sweets stall's straw bale.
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

// ---------- The back row ----------

// Tall houses behind the street, dark against the sky, a few windows lit. Four tiles, picked by place. Dec 11 (the deep clean): no grid of
// lit squares; each house a few storeys under tiled eaves, a window here and there of its own width, soft, and the trees one dark mass.
const backTileSprite = (n) =>
  lowSprite(`tback${n}`, [0, 40, BACK_TILE, 400], (g) => {
    const r = seeded(9100 + n * 37);
    let x = -20;
    while (x < BACK_TILE) {
      const w = 90 + r() * 110;
      const top = 120 + r() * 140;
      const body = r() < 0.5 ? '#0b1322' : '#0d1828';
      g.fillStyle = body;
      g.fillRect(x, top, w, 440 - top);
      // Its roof: a low hip with upturned ends, a thin edge of moonlight along the ridge.
      g.fillStyle = '#070d18';
      g.beginPath();
      g.moveTo(x - 14, top + 6);
      g.quadraticCurveTo(x + w * 0.15, top + 2, x + w * 0.28, top - 12);
      g.lineTo(x + w * 0.72, top - 12);
      g.quadraticCurveTo(x + w * 0.85, top + 2, x + w + 14, top + 6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(214,222,236,.14)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x + w * 0.28, top - 12);
      g.lineTo(x + w * 0.72, top - 12);
      g.stroke();
      // Storeys under eaves of their own height; on each, at most two lit windows of their own width, soft-edged.
      for (let y = top + 44 + r() * 14; y < 420; y += 52 + r() * 22) {
        g.fillStyle = '#070d18';
        g.beginPath();
        g.moveTo(x - 8, y + 4);
        g.lineTo(x + w + 8, y + 4);
        g.lineTo(x + w, y - 2);
        g.lineTo(x, y - 2);
        g.closePath();
        g.fill();
        const lit = r() < 0.55 ? (r() < 0.4 ? 2 : 1) : 0;
        for (let k = 0; k < lit; k++) {
          const ww = 14 + r() * 26;
          const wx = x + 8 + r() * Math.max(4, w - ww - 16);
          const wy = y + 12 + r() * 6;
          const wh = 11 + r() * 7;
          g.fillStyle = 'rgba(255,196,120,.07)';
          g.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
          g.fillStyle = r() < 0.6 ? 'rgba(255,212,140,.34)' : 'rgba(255,186,110,.22)';
          g.fillRect(wx, wy, ww, wh);
          g.fillStyle = 'rgba(7,13,24,.55)';
          for (let px = wx + 6 + r() * 3; px < wx + ww - 3; px += 7 + r() * 3) g.fillRect(px, wy, 1, wh);
        }
      }
      if (r() < 0.25) {
        // A tree between them: one dark mass.
        const tx = x + w + r() * 20;
        const ty = top + 40 + r() * 40;
        clump(g, r, tx, ty, 30, '#132332', 6, 0.55);
        g.fillRect(tx - 2, ty + 10, 4, 440 - ty);
      }
      x += w + r() * 14;
    }
  });


// ---------- What lives where: built once from the road's districts, then kept on it ----------

// Everyone is their own person (Dec 11, townfolk.js): each district's crowd is drawn from its pool in turn, never the same one twice.
// Dec 12: the canal quarter's 230 left two of its eight people out.
const CROWD_GAP = { market: 105, square: 90, temple: 360, canal: 175, inn: 140 };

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
    ['skewer', 2220], ['goldfish', 2790], ['fruit', 3430], ['fortune', 6750], ['masks', 7310], ['sweets', 7650],
  ].map(([k, x]) => ({ k, x, y: gy(x), brush: -1e9 }));
  const taken = [...road.vendors.map((v) => v.x), ...stalls.map((s) => s.x)];
  const crowd = [];
  // A few at the festival tent and in the garden.
  crowd.push(...[[1960, 1], [2080, -1], [3830, 1], [3900, -1]].map(([x, f], i) => ({ k: TENT[i], x, f })));
  const next = (by, k) => {
    by.n ??= {};
    by.n[k] = (by.n[k] ?? 0) + 1;
    return by[k]?.[by.n[k] - 1];
  };
  const keepers = { ...KEEPER };
  for (const s of stalls) crowd.push({ k: next(keepers, STALLS[s.k].keeper), x: s.x, f: -1, keeper: true });
  const vendors = { ...VENDOR };
  t.vend = road.vendors.map((v) => next(vendors, v.k) ?? v.k);
  const pools = Object.fromEntries(Object.entries(POOLS).map(([d, a]) => [d, [...a]]));
  for (const d of t.districts) {
    const gap = CROWD_GAP[d.k];
    if (!gap) continue;
    for (let x0 = d.from + 40 + r() * gap; x0 < d.to - 40; x0 += gap * (0.6 + r() * 0.8)) {
      // Nobody stands across a stall's counter (Dec 11, the stalls made wide): a spot there moves to the stall's nearer end.
      const at = stalls.find((s) => Math.abs(s.x - x0) < ST_W + 14);
      const x = at ? at.x + (x0 < at.x ? -1 : 1) * (ST_W + 26) : x0;
      // Everyone stands on a stretch of street, off the steps and clear of the banks.
      const seg = road.platforms.find((p) => p.street && x > p.x + 30 && x < p.x + p.w - 30);
      if (!seg || taken.some((v) => Math.abs(v - x) < 40)) continue;
      // (The draw that picked a kind stays, so everyone keeps the spot they had.)
      r();
      const k = pools[d.k]?.shift();
      const walk = r() < 0.45;
      // A walker keeps to its own stretch: no stairs, no bridges.
      const a = Math.max(x - 40 - r() * 120, d.from, seg.x + 30);
      const b = Math.min(x + 40 + r() * 120, d.to, seg.x + seg.w - 30);
      const f = r() < 0.5 ? -1 : 1;
      if (k) crowd.push({ k, x, f, ...(walk && b - a > 60 && { walk: true, a, b, sp: (22 + r() * 22) * (CAST[k].lean > 0.1 ? 0.6 : 1) }) });
    }
  }
  const trees = [
    ['bigpine', 1480], ['plum', 3930],
    // The willows stand back from the bridges, so their fronds never hide the deck.
    // Dec 12: not six willows in pairs, one module three times: willows by two canals, a plum between, the fish house's bank open.
    // The plum by the watchman (4920): its blossom is over head height, a willow's fronds hid him.
    ['willow', 4220], ['willow', 4660], ['plum', 4880], ['willow', 5960],
    ['plum', 7122], ['cherry', 8220], ['maple', 13210], ['cherry', 14000],
    // On the stair a tree stands on the terrace under it (the maple floated off the low one, Adrian, Nov 13).
  ].map(([k, x]) => ({ k, x, y: x > t.stair ? (road.platforms.find((p) => p.stair && x >= p.x && x < p.x + p.w)?.y ?? 420) : gy(x) }));
  // Lanterns: along every shop's eave (dark ones at the empty end), on cords across the market, and on cords across the alleys between roofs.
  const lanterns = [];
  for (const h of t.houses) {
    if (h.kind === 'kura') continue;
    // The kimono house's (gofuku.js, Dec 12): its two big crested ones at the door, a small one at each end.
    if (h.kind === 'armory') {
      lanterns.push(...gofukuLanterns(h, GROUND + 8 + h.dy));
      continue;
    }
    // The onsen street's (onsen.js, Dec 12): a pair at an inn's door, one at the sweets shop, dark at the shut inn.
    if (isOnsen(h)) {
      lanterns.push(...onsenLanterns(h, GROUND + 8 + h.dy));
      continue;
    }
    // Clear of the hanging sign at its corner.
    for (let x = h.x + 34; x < h.x + h.w - 20; x += 86) if (!SHOPS[h.shop] || x - h.x > 40) lanterns.push({ x, y: GROUND + 8 + h.dy, pale: Math.floor(x / 86) % 3 === 0, red: RED_SHOPS.has(h.shop) && Math.floor(x / 86) % 3 !== 0, dark: !!h.shut, glow: !h.shut, back: true });
  }
  const cords = [];
  // back: strung between houses, on their plane (the roofs' are on the play line).
  const hang = (ax, ay, bx, by, sag, n, back = true) => {
    if (back) {
      ay += gy(ax) - 420;
      by += gy(bx) - 420;
    }
    cords.push({ ax, ay, bx, by, sag, back });
    for (let k = 1; k <= n; k++) {
      const u = k / (n + 1);
      lanterns.push({ x: ax + (bx - ax) * u, y: ay + (by - ay) * u + Math.sin(u * Math.PI) * sag * 0.95, pale: k % 3 === 0, red: k % 3 === 1, back, roofY: ay - 48 });
    }
  };
  // Across the market, up over the second storey.
  for (let x = 1920; x < 3640; x += 300 + r() * 60) hang(x, 196 + r() * 20, x + 280 + r() * 40, 196 + r() * 20, 34, 4);
  // Not across the outfitter's front: its sign and cloth are there.
  // Dec 12: none across Inn Row either: its four are the onsen street now (onsen.js), lit by their own windows and gas lamps.
  // Pennants higher up, across every stretch of the market and Inn Row (none at the empty end).
  const bunting = [];
  for (const p of road.platforms) {
    if (!p.street) continue;
    const d = t.districts.find((o) => p.x + 40 >= o.from && p.x + 40 < o.to)?.k;
    if (d !== 'market' && d !== 'square' && d !== 'inn') continue;
    // Dec 11: half as many strings (a string over every gap read as clutter).
    for (let x = p.x + 10; x + BUNT_W < p.x + p.w; x += BUNT_W + 300 + r() * 200) {
      const b = { x, y: p.y - 300 + r() * 24, v: Math.floor(r() * 4) };
      // Dec 11: none over the Night Market's houses (rainbow pennants read as a fair, not a Japanese street).
      // Dec 12: none over Inn Row (the onsen street) either.
      if (d !== 'market' && d !== 'inn') bunting.push(b);
    }
  }
  // Tall flags by the doors, at the stalls and round the lots.
  const flags = [];
  const flag = (x, c, icon) => flags.push({ x, y: gy(x), c, icon });
  // (The draw stays for the onsen street's four, so every other flag keeps its place; they fly none: their boards say what they are.)
  for (const h of t.houses) if (SHOPS[h.shop] && !h.shut && r() < 0.75 && !isOnsen(h)) flag(h.x + 30, SHOPS[h.shop].c, SHOPS[h.shop].icon);
  // (None over the onsen street's fronts, Dec 12: the draw stays so the rest keep their places.)
  for (const s of stalls) if (r() < 0.6 && !(s.x - 82 > 6700 && s.x - 82 < 8200)) flag(s.x - 82, STALLS[s.k].cloth[0], STALLS[s.k].icon);
  for (const [x, c, icon] of [[1915, 'red', 'lantern'], [2135, 'saffron', 'fan'], [3790, 'moss', 'cup']]) flag(x, c, icon);
  // Hanging signs at a corner of each shop.
  const plaques = t.houses.filter((h) => SHOPS[h.shop] && !h.shut && h.kind !== 'inn' && !isOnsen(h)).map((h) => ({ x: h.x + 4, y: GROUND - 34 + h.dy, shop: h.shop, brush: -1e9, wood: isMarket(h) }));
  // Goods out in front of shops and stalls.
  const piles = [];
  for (const h of t.houses) if (SHOPS[h.shop] && !h.shut && r() < 0.55) piles.push({ x: h.x + 46 + r() * 30, n: Math.floor(r() * PILES) });
  for (const s of stalls) if (r() < 0.7) piles.push({ x: s.x + 96, n: Math.floor(r() * PILES) });
  for (const p of piles) p.y = gy(p.x);
  const roofs = road.platforms.filter((p) => p.roof).sort((a, b) => a.x - b.x);
  for (let i = 1; i < roofs.length; i++) hang(roofs[i - 1].x + roofs[i - 1].w - 6, roofs[i - 1].y + 48, roofs[i].x + 6, roofs[i].y + 48, 30, 3, false);
  // No front layer since Dec 11 (the deep clean): black fences and grass along the screen's foot hung over the water with nothing under
  // them, and branches from the top sat across the moon as dark coins (docs/2.5d.md: near occluders over a void read as floating).
  // A row's open ends (Dec 11): null where a house stands against it, else how wide a lane shows beside it (stopping at a canal, a drop
  // or the next house).
  const onFloor = (x, y) => road.platforms.some((p) => p.street && x >= p.x && x < p.x + p.w) && gy(x) === y;
  const openSides = (h) => {
    const y = 420 + h.dy;
    const side = (dir) => {
      const X = dir > 0 ? h.x + h.w : h.x;
      if (t.houses.some((o) => o !== h && (dir > 0 ? Math.abs(o.x - X) <= 8 : Math.abs(o.x + o.w - X) <= 8))) return null;
      let w = 0;
      while (w < 80 && onFloor(X + dir * (w + 4), y)) w += 4;
      return w;
    };
    return { L: side(-1), R: side(1) };
  };
  t.life = {
    stalls,
    crowd: crowd.map((p) => ({ ...p, home: p.x, st: { x: p.x, dir: p.f, cower: 0, shove: -1e9, sd: 0 } })),
    trees,
    lanterns,
    cords,
    bunting,
    flags,
    plaques,
    piles,
    lots: LOTS.map((o) => ({ ...o, y: gy(o.x) })),
    cats: [2150, 5250, 6790, 7950].map((x) => ({ x, home: x, run: 0, gone: 0, dir: 1 })),
    pigeons: [3020, 6870].map((x) => ({ x, fly: 0, dir: 1 })),
    dogs: [{ x: 3300, bark: 0 }],
    // One canal's boat is out (Dec 12: the same boat in the same spot under all three bridges); another lies to one side.
    boats: t.canals.filter((c, i) => i === 0).map(([a, b], i) => ({ x: (a + b) / 2 + (i ? -34 : 10) })),
    steam: [
      ...t.houses.filter((h) => h.shop === 'noodle').map((h) => [h.x + h.w / 2 - 21, 374 + h.dy]),
      ...t.houses.filter((h) => h.kind === 'bath').map(chimneyOf),
      ...t.houses.filter((h) => h.up === 'kiln').map((h) => [h.x + h.w * 0.7 + 8, roofAt(h) + h.dy - 62]),
      ...t.houses.flatMap(onsenSteam),
      ...stalls.filter((s) => s.k === 'skewer').map((s) => [s.x, s.y - 42]),
    ],
    open: t.houses.map(openSides),
    floors: [...road.platforms.filter((p) => p.walk || p.balcony), ...road.platforms.filter((p) => p.roof).sort((a, b) => a.y - b.y)],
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
  // The far sky over the roofs and the valley past the gate (townroofs.js, Dec 11).
  drawRoofSky(g, road, view, performance.now());
  drawValley(g, road, view);
  const from = Math.floor((view.l * (1 - BACK_P) - BACK_TILE) / BACK_TILE);
  const to = Math.ceil(((view.l + view.w) * (1 - BACK_P)) / BACK_TILE);
  // The back row ends at the stair, and slides off to the left as you climb.
  const last = Math.floor((t.stair * (1 - BACK_P)) / BACK_TILE);
  for (let k = Math.max(1, from); k <= Math.min(to, last); k++) stamp(g, backTileSprite(Math.floor(hash(k) * 4)), k * BACK_TILE + view.l * BACK_P);
  // The pagoda: in the middle of the screen at the market's end, over the teahouse.
  const temple = 3600;
  const px = temple - (temple - view.w / 2) * BACK_P + view.l * BACK_P;
  if (px > view.l - 160 && px < view.l + view.w + 160) stamp(g, pagodaSprite(), px, 0);
  // The far treeline in front of the back row (townleaves.js, Dec 12).
  drawTreeline(g, road, view);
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
    // Each wisp its own height, size and thickness, never one band (Dec 11).
    const y = 196 + hash(k + 7) * 120 + Math.sin(now / 3200 + k) * 6;
    const s = 0.6 + hash(k + 13) * 1.3;
    g.globalAlpha = near * (0.45 + 0.3 * Math.sin(now / 4100 + k * 1.7));
    const sy = s * (0.6 + hash(k + 19) * 0.9);
    g.drawImage(c, x - 160 * s, y - 34 * sy, 320 * s, 68 * sy);
  }
  g.globalAlpha = 1;
}

// ---------- 2.5D houses (Dec 11, the deep clean: stage 2 of Adrian's Dec 7 plan, every house its own block) ----------
// Every house stands on the street's back edge (the plane DZ), so the street is a whole floor in front of it. Where a row ends and its end
// faces the screen's middle, its side runs back SIDE_D: the storeys, their eaves and the shop's boards carried round the corner, on a strip
// of lane behind the street. The first storeys' walkways are balconies out over the street, decks you stand on (z -DZ to DZ).
const SIDE_D = 70;
const sideSprite = (h, side) => {
  const top = roofAt(h) - 12;
  const key = `tside|${h.kind}|${h.floors}|${h.shop}|${side}${isMarket(h) ? `|m${h.x}` : isOnsen(h) ? `|o${h.x}` : ''}`;
  return sprite(key, [0, top, SIDE_D, 422 - top], (g) => {
    if (isMarket(h)) return paintMarketSide(g, h, side, SIDE_D, top);
    if (isOnsen(h)) return paintOnsenSide(g, h, side, SIDE_D, top);
    const r = seeded(seedOf(key));
    const D = SIDE_D;
    const wood = h.kind === 'inn' || h.kind === 'armory';
    // The shop storey: dark boards on a stone footing.
    g.fillStyle = vf(g, GROUND, 420, '#3c2c1e', '#1e150d');
    g.fillRect(0, GROUND, D, 422 - GROUND);
    for (let x = 3 + r() * 4; x < D; x += 6 + r() * 4) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(x, GROUND + 6, 1.1, 400 - GROUND);
    }
    g.fillStyle = '#45464a';
    g.fillRect(0, 409, D, 13);
    g.fillStyle = 'rgba(220,214,196,.16)';
    g.fillRect(0, 409, D, 1.2);
    for (let x = 0; x < D; x += 14 + r() * 10) {
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(x, 410, 1, 12);
    }
    // The storeys: plaster in a timber frame (boards on the inns), a small barred window now and then.
    for (let s = 0; s < h.floors; s++) {
      const y0 = storeyTop(h, s);
      g.fillStyle = wood ? vf(g, y0, y0 + STOREY, BOARD[0], BOARD[1]) : vf(g, y0, y0 + STOREY, PLASTER[1], PLASTER[2]);
      g.fillRect(0, y0, D, STOREY);
      if (wood) {
        for (let x = 3 + r() * 3; x < D; x += 6 + r() * 3) {
          g.fillStyle = 'rgba(0,0,0,.22)';
          g.fillRect(x, y0 + 12, 1, STOREY - 18);
        }
      }
      g.fillStyle = LAC[1];
      g.fillRect(0, y0 + STOREY - 9, D, 6);
      const mid = D * (0.48 + r() * 0.14);
      for (const [x, w] of [[0, 4], [mid, 5], [D - 4, 4]]) {
        g.fillStyle = LAC[1];
        g.fillRect(x, y0, w, STOREY);
        g.fillStyle = 'rgba(255,230,190,.07)';
        g.fillRect(x, y0, 1, STOREY);
      }
      if (r() < 0.6) {
        const wx = 9 + r() * (mid - 34);
        const lit = r() < 0.55;
        g.fillStyle = LAC[2];
        g.fillRect(wx - 2, y0 + 24, 22, 30);
        g.fillStyle = lit ? vf(g, y0 + 26, y0 + 52, LIT[0], LIT[2]) : '#1a1a1e';
        g.fillRect(wx, y0 + 26, 18, 26);
        g.fillStyle = LAC[2];
        for (let x = wx + 3; x < wx + 18; x += 4) g.fillRect(x, y0 + 26, 1.6, 26);
      }
    }
    // The eaves carried round: one over the shop, one over every storey, the roof's own.
    for (let s = 0; s <= h.floors; s++) {
      const y = GROUND - STOREY * s - 8;
      g.fillStyle = vf(g, y, y + 12, TILE[0], TILE[2]);
      g.fillRect(0, y, D, 12);
      g.fillStyle = 'rgba(0,0,0,.35)';
      for (let x = 2; x < D; x += 6) g.fillRect(x, y + 1, 1.1, 10);
      g.fillStyle = 'rgba(190,200,215,.14)';
      g.fillRect(0, y, D, 1.2);
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(0, y + 12, D, 4);
    }
    // Turning away from the street: darker toward the back, the side away from the moon darker still.
    const fade = g.createLinearGradient(0, 0, D, 0);
    fade.addColorStop(0, `rgba(8,10,22,${side === 'R' ? 0.08 : 0.28})`);
    fade.addColorStop(1, `rgba(8,10,22,${side === 'R' ? 0.42 : 0.6})`);
    g.fillStyle = fade;
    g.fillRect(0, top, D, 422 - top);
    // The corner post's arris, lit toward the moon.
    g.fillStyle = side === 'R' ? 'rgba(230,220,196,.22)' : 'rgba(0,0,0,.35)';
    g.fillRect(0, top + 10, 1.2, 412 - top);
  });
};
// The lane behind the street, beside a house's side: stone going back into the dark, softly to nothing away from the house.
const laneSprite = (side) =>
  sprite(`tlane${side}`, [0, 0, 80, SIDE_D], (g) => {
    g.fillStyle = '#2a2c32';
    g.fillRect(0, 0, 80, SIDE_D);
    for (let v = 3; v < SIDE_D; v += 9) {
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(0, v, 80, 1);
    }
    const away = g.createLinearGradient(side === 'R' ? 0 : 80, 0, side === 'R' ? 80 : 0, 0);
    away.addColorStop(0, 'rgba(8,10,16,.25)');
    away.addColorStop(1, 'rgba(8,10,16,1)');
    g.fillStyle = away;
    g.fillRect(0, 0, 80, SIDE_D);
    const back = g.createLinearGradient(0, SIDE_D, 0, 0);
    back.addColorStop(0, 'rgba(8,10,16,0)');
    back.addColorStop(1, 'rgba(8,10,16,.85)');
    g.fillStyle = back;
    g.fillRect(0, 0, 80, SIDE_D);
  });
// A picture on a face that runs back from z0 to z1 at x, laid in thin strips (perspective, not one skew) and clipped to its true outline.
// `flat`: the picture lies on the ground at y (u across x from x, v back in z) instead of standing at x.
function layBack(g, c, vx, vy, x, y0, z0, z1, n, flat = 0) {
  const [, , bw, bh] = c.box;
  const k = c.width / bw;
  g.save();
  g.beginPath();
  if (flat) {
    const q = [pr(vx, x, y0, z0, vy), pr(vx, x + flat, y0, z0, vy), pr(vx, x + flat, y0, z1, vy), pr(vx, x, y0, z1, vy)];
    q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  } else {
    const q = [pr(vx, x, y0, z0, vy), pr(vx, x, y0, z1, vy), pr(vx, x, y0 + bh, z1, vy), pr(vx, x, y0 + bh, z0, vy)];
    q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  }
  g.closePath();
  g.clip();
  for (let i = 0; i < n; i++) {
    const za = z0 + ((z1 - z0) * i) / n;
    const zb = z0 + ((z1 - z0) * (i + 1)) / n;
    if (flat) {
      // A strip across x at its depth; the picture's first row is the far end (z1), its last the near (z0).
      const nl = pr(vx, x, y0, za, vy);
      const nr = pr(vx, x + flat, y0, za, vy);
      const far = pr(vx, x, y0, zb, vy)[1];
      const v0 = ((z1 - zb) / (z1 - z0)) * bh;
      const v1 = ((z1 - za) / (z1 - z0)) * bh;
      g.drawImage(c, 0, v0 * k, c.width, (v1 - v0) * k, nl[0], far - 0.4, nr[0] - nl[0], nl[1] - far + 0.8);
    } else {
      const ft = pr(vx, x, y0, za, vy);
      const bt = pr(vx, x, y0, zb, vy);
      const fb = pr(vx, x, y0 + bh, za, vy);
      const u0 = ((za - z0) / (z1 - z0)) * bw;
      const u1 = ((zb - z0) / (z1 - z0)) * bw;
      g.save();
      g.transform((bt[0] - ft[0]) / (u1 - u0), (bt[1] - ft[1]) / (u1 - u0), 0, (fb[1] - ft[1]) / bh, ft[0], ft[1]);
      // A hair wider than its strip, so the next one covers the join.
      g.drawImage(c, u0 * k, 0, Math.min((u1 - u0 + 0.6) * k, c.width - u0 * k), c.height, 0, 0, u1 - u0 + 0.6, bh);
      g.restore();
    }
  }
  g.restore();
}
function drawHouseSide(g, h, side, vx, lw) {
  const X = side === 'R' ? h.x + h.w : h.x;
  if (side === 'R' ? vx <= X + 2 : vx >= X - 2) return;
  const vy = 420 + h.dy - OVER;
  if (lw > 6) layBack(g, laneSprite(side), vx, vy, side === 'R' ? X : X - lw, 420 + h.dy, DZ, DZ + SIDE_D, 10, lw);
  const c = sideSprite(h, side);
  layBack(g, c, vx, vy, X, c.box[1] + h.dy, DZ, DZ + SIDE_D, 14);
}
// A walkway's deck: lacquered boards running along it, the house's shade at the back, a worn middle, the nosing lit.
const deckTopSprite = (pl) =>
  sprite(`twdeck${pl.x},${pl.w}`, [pl.x, 0, pl.w, 2 * DZ], (g) => {
    const D = 2 * DZ;
    g.fillStyle = '#3a2a1e';
    g.fillRect(pl.x, 0, pl.w, D);
    const r = seeded(4400 + pl.x);
    for (let v = 0, row = 0; v < D; v += 6.4, row++) {
      for (let x = pl.x - r() * 60; x < pl.x + pl.w; ) {
        const w = 50 + r() * 70;
        g.fillStyle = rgbOf([74, 54, 38], (r() - 0.5) * 16 - (1 - v / D) * 14);
        g.fillRect(x + 0.6, v + 0.5, w - 1.2, 5.4);
        g.fillStyle = 'rgba(255,230,190,.06)';
        g.fillRect(x + 0.6, v + 0.5, w - 1.2, 0.8);
        x += w;
      }
    }
    const sh = g.createLinearGradient(0, 0, 0, D);
    sh.addColorStop(0, 'rgba(6,6,10,.55)');
    sh.addColorStop(0.45, 'rgba(6,6,10,.1)');
    sh.addColorStop(1, 'rgba(6,6,10,0)');
    g.fillStyle = sh;
    g.fillRect(pl.x, 0, pl.w, D);
    g.fillStyle = 'rgba(255,230,190,.06)';
    g.fillRect(pl.x, D / 2 - 5, pl.w, 10);
    g.fillStyle = 'rgba(255,226,180,.3)';
    g.fillRect(pl.x, D - 1.6, pl.w, 1.6);
  });
const deckFrontSprite = (pl) =>
  sprite(`twfront${pl.x},${pl.w}`, [pl.x - 3, 0, pl.w + 6, 10], (g) => {
    g.fillStyle = vf(g, 0, 9, LAC[0], LAC[2]);
    g.fillRect(pl.x - 3, 0, pl.w + 6, 9);
    g.fillStyle = 'rgba(255,230,190,.16)';
    g.fillRect(pl.x - 3, 0, pl.w + 6, 1.1);
    // Dec 12: no gold on the onsen street's decks (a gold rule read as an interface line, not timber): rafter ends instead.
    if (pl.x + pl.w > 6700 && pl.x < 8200) {
      for (let x = pl.x + 6; x < pl.x + pl.w - 4; x += 22) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x, 1.6, 0.9, 7);
      }
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(pl.x - 3, 7.4, pl.w + 6, 1.4);
    } else {
      g.fillStyle = TRIM;
      g.fillRect(pl.x - 3, 6.2, pl.w + 6, 0.9);
      for (const x of [pl.x - 3, pl.x + pl.w - 5]) {
        g.fillStyle = TRIM;
        g.fillRect(x, 0.5, 8, 6);
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(x, 5, 8, 1.4);
      }
    }
  });
function drawWalk(g, pl, vy, vx) {
  // Brackets from the house wall out to the deck's front beam.
  for (let x = pl.x + 26; x < pl.x + pl.w - 10; x += 120) {
    const a = pr(vx, x, pl.y + 8, -DZ + 5, vy);
    const b = pr(vx, x, pl.y + 34, DZ, vy);
    ln(g, LAC[2], 3.4, a[0], a[1], b[0], b[1]);
    ln(g, 'rgba(255,230,190,.1)', 1, a[0] - 1, a[1], b[0] - 1, b[1]);
  }
  drawTop(g, vx, deckTopSprite(pl), pl.y, 8, vy);
  // The end facing the middle: the beam's end grain.
  for (const X of [pl.x, pl.x + pl.w]) {
    if (X === pl.x ? vx <= X : vx >= X) continue;
    const q = [pr(vx, X, pl.y, -DZ, vy), pr(vx, X, pl.y, DZ, vy), pr(vx, X, pl.y + 9, DZ, vy), pr(vx, X, pl.y + 9, -DZ, vy)];
    g.fillStyle = '#21160e';
    g.beginPath();
    q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.fill();
  }
  onPlane(g, vx, -DZ, () => stamp(g, deckFrontSprite(pl), 0, pl.y), vy);
}
// ---------- The roofs (Dec 11, stage 3 of the Dec 7 plan: the roof fight on flat roof decks) ----------
// Each roof is a block like the street: its front on the plane -DZ (the house's storeys under a tiled skirt), its top a drying deck of
// weathered boards you run on, a tiled ridge along its back, and its ends carried round where they face the middle.
function roofWindow(g, x, y, w, h, r) {
  const k = r();
  if (k < 0.08) return;
  if (k < 0.36) return townShoji(g, x, y, w, h, true);
  if (k < 0.5) return townShoji(g, x, y, w, h, false);
  outlined(g, LAC[2], () => g.rect(x - 1, y - 1, w + 2, h + 2), 1.4);
  if (k < 0.68) {
    // A lattice front, warm and dim behind the bars.
    g.fillStyle = vf(g, y, y + h, 'rgba(240,170,90,.55)', 'rgba(120,70,30,.5)');
    g.fillRect(x, y, w, h);
    g.fillStyle = LAC[1];
    for (let bx = x + 2; bx < x + w - 1; bx += 3.6) g.fillRect(bx, y, 1.6, h);
    g.fillRect(x, y + h * 0.3, w, 1.4);
  } else if (k < 0.85) {
    // Shuttered: board doors.
    g.fillStyle = vf(g, y, y + h, BOARD[0], BOARD[2]);
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let bx = x + 5 + r() * 3; bx < x + w - 2; bx += 6 + r() * 3) g.fillRect(bx, y, 1, h);
    g.fillStyle = LAC[1];
    g.fillRect(x, y + h / 2 - 1.5, w, 3);
  } else {
    // A bamboo blind half down over a lit screen.
    townShoji(g, x, y, w, h, true);
    const bh = h * (0.45 + r() * 0.3);
    g.fillStyle = vf(g, y, y + bh, '#8a7448', '#5a4a2c');
    g.fillRect(x, y, w, bh);
    g.fillStyle = 'rgba(30,20,10,.35)';
    for (let by = y + 2; by < y + bh; by += 2.4) g.fillRect(x, by, w, 0.7);
  }
}
const roofFrontSprite = (pl) =>
  sprite(`trf${pl.x}`, [pl.x - 58, pl.y - 2, pl.w + 116, LAVA_Y + 48 - pl.y], (g) => {
    const r = seeded(7300 + pl.x);
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const eave = pl.y + 34;
    g.fillStyle = vf(g, eave, LAVA_Y + 46, PLASTER[1], PLASTER[2], '#0c0d10');
    g.fillRect(x0 + 6, eave - 4, pl.w - 12, LAVA_Y + 50 - eave);
    for (let y = eave + 14; y < LAVA_Y - 30; y += 62) {
      const bays = Math.max(2, Math.round(pl.w / (80 + r() * 30)));
      const bw = (pl.w - 28) / bays;
      for (let k = 0; k < bays; k++) roofWindow(g, x0 + 14 + k * bw + 6, y, bw - 12, 34, r);
      outlined(g, LAC[1], () => g.rect(x0 + 2, y + 42, pl.w - 4, 5), 1.2);
      g.fillStyle = TRIM;
      g.fillRect(x0 + 4, y + 45.6, pl.w - 8, 0.8);
    }
    for (const x of [x0 + 4, x1 - 11]) outlined(g, hf(g, x, x + 7, LAC[0], LAC[2]), () => g.rect(x, eave - 4, 7, LAVA_Y + 50 - eave), 1.2);
    g.fillStyle = vf(g, 420, LAVA_Y + 46, 'rgba(3,6,13,0)', 'rgba(3,6,13,.85)');
    g.fillRect(x0 - 30, 420, pl.w + 60, LAVA_Y + 46 - 420);
    // The tiled skirt from the deck's edge down to the eave, its eave flaring out past the walls.
    tiledRoof(g, x0 - 18, x1 + 18, eave, pl.y + 6, r);
    // The deck's front beam along the top of the tiles.
    g.fillStyle = vf(g, pl.y - 1, pl.y + 7, '#4c3e30', '#1e160f');
    g.fillRect(x0, pl.y - 1, pl.w, 8);
    g.fillStyle = 'rgba(255,236,206,.3)';
    g.fillRect(x0, pl.y - 1, pl.w, 1.3);
  });
// The drying deck: weathered boards running along it, joints staggered, gaps dark, a worn middle, the back in the ridge's shade.
const roofDeckSprite = (pl) =>
  sprite(`trd${pl.x}`, [pl.x, 0, pl.w, 2 * DZ], (g) => {
    const D = 2 * DZ;
    const r = seeded(7700 + pl.x);
    g.fillStyle = '#16130f';
    g.fillRect(pl.x, 0, pl.w, D);
    for (let v = 0.4; v < D; v += 5.3) {
      for (let x = pl.x - r() * 70; x < pl.x + pl.w; ) {
        const w = 60 + r() * 90;
        g.fillStyle = rgbOf([96, 88, 76], (r() - 0.5) * 18 - (1 - v / D) * 10);
        g.fillRect(x + 0.5, v, w - 1, 4.4);
        g.fillStyle = 'rgba(220,226,240,.07)';
        g.fillRect(x + 0.5, v, w - 1, 0.8);
        if (r() < 0.3) {
          g.fillStyle = 'rgba(20,16,12,.6)';
          g.fillRect(x + w * r(), v + 1.4, 1.6, 1.6);
        }
        x += w;
      }
    }
    const sh = g.createLinearGradient(0, 0, 0, D);
    sh.addColorStop(0, 'rgba(6,8,14,.5)');
    sh.addColorStop(0.4, 'rgba(6,8,14,.08)');
    sh.addColorStop(1, 'rgba(6,8,14,0)');
    g.fillStyle = sh;
    g.fillRect(pl.x, 0, pl.w, D);
    g.fillStyle = 'rgba(230,226,214,.06)';
    g.fillRect(pl.x, D / 2 - 5, pl.w, 10);
    g.fillStyle = 'rgba(255,240,214,.34)';
    g.fillRect(pl.x, D - 1.4, pl.w, 1.4);
  });
// The ridge along the back: a tiled cap with a lit crest and a turned-up tile at each end.
const roofRidgeSprite = (pl) =>
  sprite(`trr${pl.x}`, [pl.x - 6, pl.y - 16, pl.w + 12, 18], (g) => {
    g.fillStyle = vf(g, pl.y - 10, pl.y + 1, '#4a5262', TILE[2]);
    g.fillRect(pl.x + 4, pl.y - 9, pl.w - 8, 10);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = pl.x + 9; x < pl.x + pl.w - 6; x += 9) g.fillRect(x, pl.y - 7, 1, 7);
    g.fillStyle = 'rgba(230,232,240,.32)';
    g.fillRect(pl.x + 4, pl.y - 9, pl.w - 8, 1.3);
    for (const [x, d] of [[pl.x + 4, -1], [pl.x + pl.w - 4, 1]]) {
      g.fillStyle = TILE[1];
      g.beginPath();
      g.moveTo(x, pl.y + 1);
      g.lineTo(x, pl.y - 10);
      g.quadraticCurveTo(x + d * 4, pl.y - 12, x + d * 6, pl.y - 15);
      g.lineTo(x + d * 6, pl.y - 6);
      g.closePath();
      g.fill();
    }
  });
// An end of the roof's block: the beam, the tiles' end and the storeys, carried round.
const roofEndSprite = (pl, side) =>
  sprite(`tre${pl.x}${side}`, [0, pl.y - 2, 2 * DZ, LAVA_Y + 48 - pl.y], (g) => {
    const D = 2 * DZ;
    const eave = pl.y + 34;
    g.fillStyle = vf(g, eave, LAVA_Y + 46, PLASTER[1], PLASTER[2], '#0c0d10');
    g.fillRect(0, pl.y, D, LAVA_Y + 48 - pl.y);
    for (let y = eave + 14; y < LAVA_Y - 30; y += 62) {
      g.fillStyle = LAC[1];
      g.fillRect(0, y + 42, D, 5);
      g.fillStyle = LAC[2];
      g.fillRect(D * 0.4, y - 4, 16, 38);
      g.fillStyle = 'rgba(240,170,90,.3)';
      g.fillRect(D * 0.4 + 2, y - 2, 12, 34);
      g.fillStyle = LAC[2];
      for (let bx = D * 0.4 + 4; bx < D * 0.4 + 14; bx += 3.6) g.fillRect(bx, y - 2, 1.4, 34);
    }
    g.fillStyle = LAC[1];
    g.fillRect(0, eave - 4, 5, LAVA_Y + 50 - eave);
    g.fillStyle = vf(g, pl.y + 6, eave + 2, TILE[1], TILE[2]);
    g.fillRect(0, pl.y + 6, D, eave - pl.y - 4);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let y = pl.y + 10; y < eave; y += 6) g.fillRect(0, y, D, 1);
    g.fillStyle = vf(g, pl.y - 1, pl.y + 7, '#4c3e30', '#1e160f');
    g.fillRect(0, pl.y - 1, D, 8);
    g.fillStyle = vf(g, 420, LAVA_Y + 46, 'rgba(3,6,13,0)', 'rgba(3,6,13,.85)');
    g.fillRect(0, 420, D, LAVA_Y + 46 - 420);
    const fade = g.createLinearGradient(0, 0, D, 0);
    fade.addColorStop(0, `rgba(8,10,22,${side === 'R' ? 0.1 : 0.32})`);
    fade.addColorStop(1, `rgba(8,10,22,${side === 'R' ? 0.4 : 0.6})`);
    g.fillStyle = fade;
    g.fillRect(0, pl.y - 2, D, LAVA_Y + 48 - pl.y);
  });
function drawRoof(g, pl, vx) {
  const vy = pl.y - OVER;
  for (const side of ['L', 'R']) {
    const X = side === 'R' ? pl.x + pl.w : pl.x;
    if (side === 'R' ? vx <= X : vx >= X) continue;
    const c = roofEndSprite(pl, side);
    layBack(g, c, vx, vy, X, c.box[1], -DZ, DZ, 6);
  }
  onPlane(g, vx, -DZ, () => stamp(g, roofFrontSprite(pl)), vy);
  drawTop(g, vx, roofDeckSprite(pl), pl.y, 8, vy);
  onPlane(g, vx, DZ - 2, () => stamp(g, roofRidgeSprite(pl)), vy);
}
const rgbOf = (c, d = 0) => `rgb(${c.map((v) => Math.round(clamp(v + d, 0, 255))).join(',')})`;

export function drawTownWorld(g, road, view, l, right, now) {
  const t = road.town;
  const L = life(road);
  const dt = clamp(now - lastNow, 0, 60);
  lastNow = now;
  const vis = (x, half) => x + half > l && x - half < right;
  const vx = view.l + view.w / 2;
  // On the street's back edge (z DZ, or z), seen from over the floor at x (each floor its own eye height, as townground.js).
  const B = (x, fn, z = DZ) => onPlane(g, vx, z, fn, groundAt(road, x) - OVER);
  // The street, its steps, the canals and the bridges in 2.5D (Dec 7, townground.js), under everything standing on them.
  drawTownGround(g, road, view);
  // The market's embankment over it: buttresses, the stairs' cheek walls (Dec 12, townbank.js).
  drawTownBank(g, road, view);

  // The Lantern Gate: behind everything else in the street, its feet at the back of the step.
  if (vis(1760, 210)) {
    B(1760, () => {
      const gdy = groundAt(road, 1760) - 420;
      stamp(g, gateSprite(), 1760, gdy);
      g.save();
      g.translate(1760, 166 + gdy);
      g.rotate(Math.sin(now * 0.0009) * 0.025);
      stamp(g, gateLanternSprite());
      g.restore();
    }, DZ - 4);
  }
  // Trees that stand behind the houses' line: the ginkgo, the bamboo, the big pines.
  for (const tr of L.trees) {
    if ((tr.k === 'ginkgo' || tr.k === 'bamboo' || tr.k === 'bigpine') && vis(tr.x, 240)) {
      B(tr.x, () => {
        if (tr.k === 'bamboo') {
          g.save();
          g.translate(tr.x, tr.y);
          g.transform(1, 0, Math.sin(now * 0.0012 + tr.x) * 0.03, 1, 0, 0);
          stamp(g, treeSprite('bamboo'), 0, -420 + 0);
          g.restore();
        } else stamp(g, treeSprite(tr.k), tr.x, tr.y - 420);
      }, DZ + 12);
    }
  }

  // Big trees just behind the street's line, before the houses (townleaves.js, Dec 12).
  drawLeavesBehind(g, road, view, l, right, vx);

  // The houses: shop storey, the storeys above from the bottom up (each one's eave over the one below), then the roof. Each on the
  // street's back edge with its open sides first; the storehouse stays on the play line, its walkway and roof are floors you stand on.
  const house = (h, i) => {
    if (h.kind === 'armory') return drawGofuku(g, h, view, now, seen);
    // The market's six (Dec 11, townhouse.js): each one sprite, street to roof.
    if (isMarket(h)) {
      stamp(g, marketHouse(h), h.x, h.dy);
      drawMarketLife(g, h, now);
    } else if (isOnsen(h)) {
      // The onsen street's four (Dec 12, onsen.js): each one sprite, street to roof; its curtain, signs and chime live.
      stamp(g, onsenHouse(h), h.x, h.dy);
      drawOnsenLife(g, h, now, seen);
    } else {
      stamp(g, groundSprite(h), h.x, h.dy);
      const floors = h.kind === 'kura' ? 1 : h.floors;
      for (let s = 0; s < floors; s++) {
        const y = storeyTop(h, s) + h.dy;
        if (y + 100 < view.t) break;
        stamp(g, storeySprite(h, s), h.x, y);
      }
      if (roofAt(h) + h.dy + 20 > view.t) stamp(g, roofSprite(h), h.x, roofAt(h) + h.dy);
    }
    // The curtain swings when you brush through it.
    if (NOREN_SHOPS.has(h.shop) && !h.shut && !isOnsen(h)) {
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
      // The onsen street's shut inn: its rain doors slide across out of their box, leaf after leaf.
      if (isOnsen(h)) drawOnsenShut(g, h, p);
      else if (p > 0) {
        const c = shutterSprite(h.w);
        const hv = p * 110;
        const k = c.width / c.box[2];
        g.drawImage(c, 0, (110 - hv) * k, c.width, hv * k, h.x + 6, GROUND + 4, h.w - 12, hv);
      }
    }
  };
  t.houses.forEach((h, i) => {
    if (!vis(h.x + h.w / 2, h.w / 2 + 140)) return;
    if (h.kind === 'kura') return house(h, i);
    for (const side of ['L', 'R']) if (L.open[i][side] !== null) drawHouseSide(g, h, side, vx, L.open[i][side]);
    onPlane(g, vx, DZ, () => house(h, i), 420 + h.dy - OVER);
  });

  // Cords, then lanterns swaying, then the warm pool under each lit one. Those on the houses on the houses' plane.
  g.strokeStyle = 'rgba(10,8,6,.9)';
  g.lineWidth = 1.2;
  for (const c of L.cords) {
    if (c.bx < l || c.ax > right) continue;
    const cord = () => {
      g.beginPath();
      g.moveTo(c.ax, c.ay);
      g.quadraticCurveTo((c.ax + c.bx) / 2, (c.ay + c.by) / 2 + c.sag * 1.9, c.bx, c.by);
      g.stroke();
    };
    if (c.back) B(c.ax, cord);
    else onPlane(g, vx, -DZ, cord, c.ay - 48 - OVER);
  }
  drawBunting(g, L, l, right, now, B);
  for (const n of L.lanterns) {
    if (n.x < l || n.x > right || n.y < view.t - 40) continue;
    const hang = () => {
      g.save();
      g.translate(n.x, n.y);
      g.rotate(Math.sin(now * 0.0014 + n.x * 0.013) * 0.07);
      stamp(g, lanternOf(n));
      g.restore();
    };
    if (n.back) B(n.x, hang);
    else onPlane(g, vx, -DZ, hang, n.roofY - OVER);
  }

  // Floors: walkways and roofs (the street, the bridges and the valley stair are townground.js's, drawn first).
  // Higher roofs stand further back: drawn first.
  drawRoofLanes(g, road, view, vx);
  for (const pl of L.floors) {
    if (pl.x + pl.w + 80 < l || pl.x - 80 > right) continue;
    if (pl.walk || pl.balcony) drawWalk(g, pl, groundAt(road, pl.x + pl.w / 2) - OVER, vx);
    else drawRoofHouse(g, road, pl, vx, now);
  }
  drawRoofLife(g, road, view, vx, seen.x, seen.y, now);
  for (const n of L.lanterns) {
    if (!n.glow || n.x < l || n.x > right) continue;
    if (n.back) B(n.x, () => stamp(g, glowSprite(), n.x, n.y));
    else onPlane(g, vx, -DZ, () => stamp(g, glowSprite(), n.x, n.y), n.roofY - OVER);
  }
  drawArmoryPool(g, t, vis, now);
  for (const o of L.lots) if (vis(o.x, 130)) B(o.x, () => drawLot(g, o, now), DZ - 2);


  // Mae and Kalpe's ground starts at the stair (Adrian, Nov 13): their board at its foot, their banners up the terraces, the cloth stirring.
  // At the back of their terraces (Dec 11).
  if (vis(CLAN_SIGN, 50)) onPlane(g, vx, DZ - 4, () => stamp(g, clanSignSprite(), CLAN_SIGN, 420), 420 - OVER);
  for (const [x, y] of CLAN_BANNERS) {
    if (!vis(x + 12, 40)) continue;
    onPlane(g, vx, DZ - 4, () => {
      stamp(g, clanPoleSprite(), x, y);
      g.save();
      g.restore();
      // The cloth in strips, the wind running down it (townroofs.js, Dec 11).
      drawWavingCloth(g, clanClothSprite(), x + 2, y + BANNER_TOP + 4, now);
    }, y - OVER);
  }

  // Planting at the back of the floor and ivy on the quay walls (townleaves.js, Dec 12), under the street's trees.
  drawLeavesStreet(g, road, view, l, right, vx);
  drawLeavesQuay(g, road, view, l, right, vx);
  // Trees along the street, in front of the houses, at the back of the floor (on the stair, of their terrace).
  for (const tr of L.trees) {
    if (tr.k === 'ginkgo' || tr.k === 'bamboo' || tr.k === 'bigpine' || tr.x > t.stair || !vis(tr.x, 150)) continue;
    onPlane(g, vx, DZ - 4, () => {
      stamp(g, treeSprite(tr.k), tr.x, tr.y - 420);
      if (tr.k === 'willow') {
        g.save();
        g.translate(tr.x + 14, tr.y - 236);
        g.transform(1, 0, Math.sin(now * 0.0011 + tr.x) * 0.07, 1, 0, 0);
        stamp(g, frondSprite());
        g.restore();
      }
    }, tr.y - OVER);
  }
  // The third bridge's gate, the drying deck and the lantern cord: the way over (towngate.js, Dec 12).
  drawTownGate(g, road, view, now);
  // The valley stair's lanterns, pines, maple and cherry, the fox, her on the gate (townroofs.js, Dec 11).
  drawStairWorld(g, road, view, vx, seen.x, seen.y, now, (c, x, y) => drawTownShadow(c, 20, x, y, -1, 1));
  // Goods out front, then the tall flags and the hanging signs, both swinging when you pass or shoot near them.
  for (const o of L.piles) if (vis(o.x, 50)) B(o.x, () => stamp(g, pileSprite(o.n), o.x, o.y), DZ - 5);
  // The kimono house's bench, sign, buckets and bonsai, and the cat on the bench (gofuku.js).
  for (const h of t.houses) if (h.kind === 'armory' && vis(h.x + h.w / 2, h.w / 2)) B(h.x + h.w / 2, () => drawGofukuStreet(g, h, now), DZ - 5);
  // The onsen street's gas lamps (onsen.js, Dec 12).
  for (const x of ONSEN_LAMPS) if (vis(x, 40)) B(x, () => drawOnsenLamp(g, x, groundAt(road, x), now), DZ - 5);
  drawSigns(g, L, vis, now, B);

  // Stalls: back, keeper, front.
  for (const s of L.stalls) if (vis(s.x, 110)) drawStall(g, s, vx, now, false);
  drawCrowd(g, road, L, l, right, now, dt, true, vx);
  for (const s of L.stalls) if (vis(s.x, 110)) drawStall(g, s, vx, now, true);
  drawCrowd(g, road, L, l, right, now, dt, false);
  drawAnimals(g, road, L, l, right, now, dt);

  // Steam and smoke, then falling leaves and petals.
  const puff = puffSprite();
  for (const [sx, sy] of L.steam) {
    if (sx < l - 40 || sx > right + 40 || sy < view.t - 80) continue;
    B(sx, () => {
      for (let k = 0; k < 4; k++) {
        const u = (now / 2400 + k / 4 + sx * 0.001) % 1;
        const s = 0.6 + u * 1.5;
        g.globalAlpha = (1 - u) * 0.5;
        g.drawImage(puff, sx + Math.sin(u * 4 + k) * 7 + u * 12 - 16 * s, sy - u * 70 - 16 * s, 32 * s, 32 * s);
      }
    });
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
function drawLot(g, o, now) {
  {
    if (o.k === 'tent' && !o.struck) stamp(g, tentSprite(o.v), o.x, o.y);
    else if (o.k === 'tent') {
      // Half struck: the frame up, the roof cloth down over one pole, a flag lying in the street.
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

// A half-struck tent (Dec 11, redrawn: it was one brown ribbon): the frame still up, the roof's striped cloth pulled off and thrown over
// the ridge pole, hanging in folds to a ragged hem, the rest folded on the stones with a rope. Feet at 0.
const struckSprite = () =>
  sprite('tstruck', [-110, -134, 220, 138], (g) => {
    const r = seeded(7171);
    for (const x of [-84, 80]) post(g, x, -118, 0, 5);
    ln(g, LAC[2], 4, -86, -116, 86, -112);
    // The cloth over the pole: faded stripes in folds, darker in each fold's valley.
    const hem = (x) => -44 + Math.sin(x / 9) * 4 + Math.sin(x / 23) * 6 + (x > 20 ? (x - 20) * 0.5 : 0);
    g.save();
    g.beginPath();
    g.moveTo(-70, -118);
    g.lineTo(52, -114);
    for (let x = 52; x >= -70; x -= 4) g.lineTo(x, hem(x));
    g.closePath();
    g.clip();
    for (let x = -72; x < 56; x += 14) {
      g.fillStyle = (Math.floor((x + 72) / 14) % 2) ? '#8a4a3a' : '#b8a888';
      g.fillRect(x, -120, 14, 90);
    }
    for (let x = -70; x < 56; x += 11 + r() * 6) {
      const fg = g.createLinearGradient(x, 0, x + 10, 0);
      fg.addColorStop(0, 'rgba(10,8,12,0)');
      fg.addColorStop(0.5, 'rgba(10,8,12,.38)');
      fg.addColorStop(1, 'rgba(10,8,12,0)');
      g.fillStyle = fg;
      g.fillRect(x, -118, 10, 90);
    }
    g.fillStyle = vf(g, -118, -40, 'rgba(255,240,220,.1)', 'rgba(8,8,14,.4)');
    g.fillRect(-72, -120, 130, 90);
    g.restore();
    // The rest folded on the stones, a coil of rope.
    g.fillStyle = vf(g, -16, 0, '#9a8a6c', '#4a3a2a');
    g.beginPath();
    g.moveTo(-58, 0);
    g.quadraticCurveTo(-56, -16, -30, -15);
    g.lineTo(14, -13);
    g.quadraticCurveTo(30, -10, 32, 0);
    g.closePath();
    g.fill();
    for (const y of [-10, -5]) ln(g, 'rgba(20,14,10,.5)', 1.2, -54, y, 28, y + 1);
    g.strokeStyle = '#8a7a56';
    g.lineWidth = 2;
    for (const rr of [9, 6]) {
      g.beginPath();
      g.ellipse(52, -3, rr, rr * 0.35, 0, 0, Math.PI * 2);
      g.stroke();
    }
  });

// The tall flags sway; the hanging signs swing hard when you pass under them or shoot near them, and sway a little always.
function drawSigns(g, L, vis, now, B) {
  const pole = poleSprite();
  for (const f of L.flags) {
    if (!vis(f.x, 40)) continue;
    B(f.x, () => {
      stamp(g, pole, f.x, f.y);
      g.save();
      g.translate(f.x + 2, f.y - NOBORI_H + 4);
      g.transform(1, 0, Math.sin(now * 0.0016 + f.x * 0.01) * 0.07, 1, 0, 0);
      stamp(g, flagSprite(f.c, f.icon));
      g.restore();
    }, DZ - 4);
  }
  for (const s of L.plaques) {
    if (!vis(s.x, 30)) continue;
    // s.y is the arm; the street is 144 under it.
    if ((seen.moving && Math.abs(seen.x - s.x) < 20 && Math.abs(seen.y - s.y - 144) < 60) || shotNear(s.x, 60)) {
      if (now - s.brush > 700) s.brush = now;
    }
    const a = now - s.brush;
    const swing = (a < 2400 ? Math.sin(a / 140) * Math.exp(-a / 700) * 0.5 : 0) + Math.sin(now * 0.0012 + s.x) * 0.03;
    B(s.x, () => {
      g.save();
      g.translate(s.x, s.y);
      g.rotate(swing);
      stamp(g, s.wood ? woodPlaqueSprite(s.shop) : plaqueSprite(s.shop));
      g.restore();
    });
  }
}

// Pennant strings over the street, swaying a little.
function drawBunting(g, L, l, right, now, B) {
  for (const b of L.bunting) {
    if (b.x + BUNT_W < l || b.x > right) continue;
    B(b.x + BUNT_W / 2, () => {
      g.save();
      g.translate(b.x, b.y);
      g.transform(1, Math.sin(now * 0.0009 + b.x) * 0.006, 0, 1, 0, 0);
      stamp(g, buntingSprite(b.v));
      g.restore();
    });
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
function drawCrowd(g, road, L, l, right, now, dt, keepers, vx) {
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
    const wantGreg = greg !== null && isKid(p.k) && Math.abs(greg - st.x) < 320;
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
    } else if (!cowering && isKid(p.k) && !p.walk && Math.abs(st.x - p.home) > 4) {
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
    const draw = () => stamp(g, folkSprite(p.k, pose === 'cower' ? 0 : fr, f < 0 ? -1 : 1, pose), st.x + ox, gy);
    // A keeper stands in his stall, behind the counter; everyone else on the play line.
    if (p.keeper) onPlane(g, vx, ST_KZ, draw, gy - OVER);
    else draw();
  }
  if (keepers) return;
  // The ones who talk, at their shop fronts: they turn to you as you come.
  road.vendors.forEach((v, i) => {
    if (v.x < l - 40 || v.x > right + 40) return;
    const cower = shotNear(v.x, 160);
    const f = Math.abs(seen.x - v.x) < 300 ? Math.sign(seen.x - v.x) || -1 : -1;
    stamp(g, folkSprite(road.town.vend?.[i] ?? v.k, cower ? 0 : Math.floor((now + i * 397) / 700) % 2, f, cower ? 'cower' : 'stand'), v.x, v.y);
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

// Over everything, in client.js after the players: fireflies over the canals and the temple, rings where fish rise, boats.
export function drawTownFront(g, road, view, now) {
  const t = road.town;
  const L = life(road);
  const l = view.l - 60;
  const right = view.l + view.w + 60;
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
  // The night's light over the world and everyone in it (Dec 12, townlight.js); the fireflies and rings glow over it.
  drawTownLight(g, road, view, L);
  drawStairGlow(g, road, view, now);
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
  // Rings opening on the canals, fading as they spread (Dec 8: they held their strength to the end and read as chain).
  g.strokeStyle = 'rgb(214,222,236)';
  g.lineWidth = 1;
  for (const [a, b] of t.canals) {
    if (b < l || a > right) continue;
    for (let k = 0; k < 3; k++) {
      const u = (now / 2600 + k / 3) % 1;
      const x = a + 30 + hash(k + Math.floor(now / 2600 + k / 3) * 3.3 + a) * (b - a - 60);
      g.globalAlpha = 0.35 * (1 - u);
      g.beginPath();
      g.ellipse(x, LAVA_Y + 8, 4 + u * 22, 1 + u * 4, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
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
setMarketKit({ shopIcon, SHOPS });
