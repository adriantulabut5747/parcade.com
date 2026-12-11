// Runes (Dec 1, Adrian: "a majestic chest, make it feel so magical"): the rune chest at the hidden cave's end, drawn live over a baked
// chest (art.js drawRoad's chests), and each rune's stone for the found card and the bag. Look and timings mine.
import { CREAM, GOLD, INK, outlined, sprite, stamp } from './heroes.js';
import { RUNE_ICONS } from './inkicons.js';

const TAU = Math.PI * 2;
const GOLDS = ['#ffe9a0', '#e8b84a', '#8a5c16'];
const STONE = ['#56626c', '#2c343c', '#14191e'];
// The cave's own light, pale and cold, and the gold of the chest's bands.
const COLD = '200,240,255';
const WARM = '255,214,120';

const vfade = (g, y0, y1, a, b) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
};

// Each rune's mark, about 24 across round 0,0.
const GLYPHS = {
  // A bolt through an open ring: the dash, the magazine full again.
  quickdraw: (g) => {
    g.moveTo(7.2, -5.4);
    g.arc(0, 0, 9, -0.64, TAU - 0.9);
    g.moveTo(4, -13);
    g.lineTo(-3, 1);
    g.lineTo(4, 1);
    g.lineTo(-4, 13);
  },
  // A round on its side, struck hard (Dec 10: the old round-on-a-bar read as a download arrow).
  heavy: (g) => {
    g.moveTo(-13, -5);
    g.lineTo(2, -5);
    g.quadraticCurveTo(9, 0, 2, 5);
    g.lineTo(-13, 5);
    g.closePath();
    g.moveTo(-7, -5);
    g.lineTo(-7, 5);
    g.moveTo(9, -9);
    g.lineTo(13, -12);
    g.moveTo(11, 0);
    g.lineTo(15, 0);
    g.moveTo(9, 9);
    g.lineTo(13, 12);
  },
  // A cut stone with a crack across it.
  glass: (g) => {
    g.moveTo(0, -13);
    g.lineTo(10, 0);
    g.lineTo(0, 13);
    g.lineTo(-10, 0);
    g.closePath();
    g.moveTo(-5, -6);
    g.lineTo(1, -1);
    g.lineTo(-2, 3);
    g.lineTo(5, 7);
  },
  // A flag planted (Dec 10: the old post and bar read as a grave's cross).
  stand: (g) => {
    g.moveTo(-6, 13);
    g.lineTo(-6, -13);
    g.lineTo(10, -8);
    g.lineTo(-6, -3);
    g.moveTo(-12, 13);
    g.lineTo(12, 13);
  },
  // Two arrowheads, one through the other.
  breaker: (g) => {
    g.moveTo(-10, -11);
    g.lineTo(0, 0);
    g.lineTo(-10, 11);
    g.moveTo(-1, -11);
    g.lineTo(9, 0);
    g.lineTo(-1, 11);
  },
  // An open eye.
  scavenger: (g) => {
    g.moveTo(-12, 0);
    g.quadraticCurveTo(0, -12, 12, 0);
    g.quadraticCurveTo(0, 12, -12, 0);
    g.moveTo(3.5, 0);
    g.arc(0, 0, 3.5, 0, TAU);
  },
};

// A glowing carved mark: a wide soft stroke, a narrower one, then the bright line.
function glyph(g, id, s = 1) {
  g.save();
  g.scale(s, s);
  g.lineCap = g.lineJoin = 'round';
  for (const [w, c] of [[7, `rgba(${COLD},.16)`], [4, `rgba(${COLD},.4)`], [1.8, '#f2fcff']]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    (GLYPHS[id] ?? GLYPHS.quickdraw)(g);
    g.stroke();
  }
  g.restore();
}

// A rune stone: an old slab of dark slate, rounded and chipped, its mark lit from inside, a thin gold rim. About 40 by 48 round 0,0.
function paintStone(g, id) {
  const edge = () => {
    g.moveTo(-14, -23);
    g.quadraticCurveTo(0, -27, 14, -23);
    g.quadraticCurveTo(20, -21, 19, -12);
    g.lineTo(18, 14);
    g.quadraticCurveTo(17, 22, 9, 23);
    g.quadraticCurveTo(0, 25, -10, 23);
    g.quadraticCurveTo(-18, 22, -18, 13);
    g.lineTo(-19, -12);
    g.quadraticCurveTo(-20, -21, -14, -23);
    g.closePath();
  };
  outlined(g, vfade(g, -26, 25, STONE[0], STONE[2]), edge, 2.4);
  // Its face, a little lighter at the top, and the gold rim inside the edge.
  g.fillStyle = 'rgba(255,255,255,.07)';
  g.beginPath();
  g.ellipse(-2, -14, 13, 6, -0.1, 0, TAU);
  g.fill();
  g.save();
  g.scale(0.82, 0.84);
  g.strokeStyle = GOLDS[1];
  g.lineWidth = 1.4;
  g.beginPath();
  edge();
  g.stroke();
  g.restore();
  // Two chips out of its edge.
  g.fillStyle = STONE[2];
  for (const [x, y, r] of [[17, -6, 2.6], [-15, 17, 2.2]]) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }
  glyph(g, id, 0.95);
}

export const runeStoneSprite = (id) => sprite(`runestone-${id}`, [-24, -30, 48, 58], (g) => paintStone(g, id));

// The found card and the bag: the rune's Ink Stamp icon (inkicons.js), centred, filling the canvas. It draws once the image decodes.
export function runeIcon(canvas, id) {
  const img = new Image();
  img.onload = () => {
    const g = canvas.getContext('2d');
    const s = Math.min(canvas.width, canvas.height);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, (canvas.width - s) / 2, (canvas.height - s) / 2, s, s);
  };
  img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${RUNE_ICONS[id] ?? ''}</svg>`);
}

// The chest on its plinth. Shut: a domed lid banded in gold, the rune's mark on its lock plate. Open: the lid tipped back, cold light
// spilling up out of it. The chest's floor line is y 0.
export const runeChestSprite = (open, id) =>
  sprite(`runechest${open}${id}`, [-50, -112, 100, 116], (g) => {
    // The plinth: two steps of dressed stone, their tops seen, a gold inlay along each face, a ring carved in the lower one.
    const step = (w, y, h) => {
      outlined(g, vfade(g, y, y + h, STONE[1], STONE[2]), () => g.roundRect(-w, y, w * 2, h, 4), 2.2);
      g.fillStyle = 'rgba(190,220,235,.18)';
      g.beginPath();
      g.roundRect(-w + 3, y + 1.5, w * 2 - 6, 3, 1.5);
      g.fill();
      g.strokeStyle = GOLDS[2];
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-w + 7, y + h - 4);
      g.lineTo(w - 7, y + h - 4);
      g.stroke();
    };
    step(46, -14, 17);
    step(38, -26, 13);
    g.strokeStyle = `rgba(${COLD},.55)`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(0, -6, 9, 4, 0, 0, TAU);
    g.stroke();
    const W = 28;
    const band = (x, y0, y1) => {
      outlined(g, vfade(g, y0, y1, GOLDS[0], GOLDS[2]), () => g.roundRect(x - 3, y0, 6, y1 - y0, 1.5), 1.4);
    };
    if (open) {
      // The lid stood back, its lining cold blue, light pouring up past it.
      g.fillStyle = `rgba(${COLD},.22)`;
      g.beginPath();
      g.moveTo(-W + 4, -60);
      g.lineTo(-W - 18, -112);
      g.lineTo(W + 18, -112);
      g.lineTo(W - 4, -60);
      g.closePath();
      g.fill();
      outlined(g, vfade(g, -100, -60, STONE[1], STONE[2]), () => g.roundRect(-W, -100, W * 2, 40, [12, 12, 3, 3]), 2.2);
      outlined(g, '#1d3a48', () => g.roundRect(-W + 5, -95, W * 2 - 10, 30, 5), 1.2);
      for (const x of [-W + 9, W - 9]) band(x, -100, -60);
    }
    // The box: dark stone, gold at the corners and down the front.
    outlined(g, vfade(g, -58, -26, STONE[0], STONE[2]), () => g.roundRect(-W, -58, W * 2, 32, 3), 2.4);
    for (const x of [-W + 9, W - 9]) band(x, -58, -26);
    for (const [x, y] of [[-W - 1, -60], [W - 9, -60], [-W - 1, -34], [W - 9, -34]]) outlined(g, vfade(g, y, y + 10, GOLDS[0], GOLDS[2]), () => g.roundRect(x, y, 10, 10, 2), 1.2);
    if (open) {
      // The glow inside, over the rim.
      g.fillStyle = `rgba(${COLD},.75)`;
      g.beginPath();
      g.ellipse(0, -58, W - 5, 5, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#f2fcff';
      g.beginPath();
      g.ellipse(0, -58, W - 14, 2.4, 0, 0, TAU);
      g.fill();
    } else {
      // The domed lid, a crest along it, gold trim at its foot.
      outlined(g, vfade(g, -80, -56, STONE[0], STONE[1]), () => {
        g.moveTo(-W - 2, -56);
        g.lineTo(-W - 2, -64);
        g.quadraticCurveTo(-W, -82, 0, -82);
        g.quadraticCurveTo(W, -82, W + 2, -64);
        g.lineTo(W + 2, -56);
        g.closePath();
      }, 2.4);
      for (const x of [-W + 9, W - 9]) band(x, -79, -57);
      outlined(g, vfade(g, -60, -54, GOLDS[0], GOLDS[2]), () => g.roundRect(-W - 3, -59, W * 2 + 6, 5, 2), 1.2);
      g.fillStyle = 'rgba(255,255,255,.1)';
      g.beginPath();
      g.ellipse(-8, -75, 14, 3.5, -0.08, 0, TAU);
      g.fill();
    }
    // The lock plate: a gold disc with the rune's mark burning in it.
    outlined(g, vfade(g, -52, -32, GOLDS[0], GOLDS[2]), () => g.arc(0, -42, 10, 0, TAU), 1.6);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(0, -42, 7.4, 0, TAU);
    g.fill();
    g.translate(0, -42);
    glyph(g, id, 0.42);
  });

// A soft halo, gold at the heart and cold at its edge; and slow rays. Baked once, turned and faded live.
const haloSprite = () =>
  sprite('runehalo', [-110, -110, 220, 220], (g) => {
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 108);
    f.addColorStop(0, `rgba(${WARM},.75)`);
    f.addColorStop(0.3, `rgba(${COLD},.32)`);
    f.addColorStop(1, `rgba(${COLD},0)`);
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, 108, 0, TAU);
    g.fill();
  });
const raySprite = () =>
  sprite('runerays', [-130, -130, 260, 260], (g) => {
    const f = g.createRadialGradient(0, 0, 10, 0, 0, 128);
    f.addColorStop(0, `rgba(${COLD},.7)`);
    f.addColorStop(1, `rgba(${COLD},0)`);
    g.fillStyle = f;
    g.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      const w = k % 2 ? 0.05 : 0.09;
      g.moveTo(0, 0);
      g.arc(0, 0, 128, a - w, a + w);
      g.closePath();
    }
    g.fill();
  });

// When this page saw each rune chest open (by id), for its burst. -1: seen shut.
const seenOpen = new Map();
const BURST_MS = 1600;

export function drawRuneChest(g, c, open, now) {
  const t = now / 1000;
  if (!open) seenOpen.set(c.id, -1);
  else if (seenOpen.get(c.id) === -1) seenOpen.set(c.id, now);
  const burst = open && seenOpen.get(c.id) > 0 ? (now - seenOpen.get(c.id)) / BURST_MS : 1;
  const cy = c.y - 50;
  const flare = burst < 1 ? 1 - burst : 0;
  // The halo breathing, the rays turning while it's shut.
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, (open ? 0.4 : 0.75) + 0.15 * Math.sin(t * 2.1) + flare * 0.6);
  g.translate(c.x, cy);
  const hs = 1 + 0.04 * Math.sin(t * 2.1) + flare * 0.8;
  g.scale(hs, hs);
  stamp(g, haloSprite());
  g.restore();
  if (!open || flare > 0) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(c.x, cy);
    g.globalAlpha = open ? flare * 0.9 : 0.32 + 0.1 * Math.sin(t * 1.3);
    g.rotate(t * 0.22);
    stamp(g, raySprite());
    g.rotate(-t * 0.5);
    g.globalAlpha *= 0.6;
    g.scale(0.7, 0.7);
    stamp(g, raySprite());
    g.restore();
  }
  stamp(g, runeChestSprite(open, c.rune), c.x, c.y);
  // Motes rising off it, drifting side to side, gold and cold.
  g.save();
  g.globalCompositeOperation = 'lighter';
  const n = open ? 10 : 22;
  for (let k = 0; k < n; k++) {
    const u = (t * (0.22 + (k % 4) * 0.04) + k * 0.618) % 1;
    const x = c.x + Math.sin(k * 12.9 + t * (0.6 + (k % 3) * 0.2)) * (10 + (k % 5) * 8);
    const y = c.y - 24 - u * (110 + (k % 3) * 30);
    g.globalAlpha = Math.sin(u * Math.PI) * (open ? 0.5 : 0.95);
    g.fillStyle = k % 3 ? `rgb(${COLD})` : GOLD;
    const s = k % 4 ? 2 : 3;
    g.fillRect(x - s / 2, y - s / 2, s, s);
  }
  g.restore();
  // The rune itself, floating over the shut chest, turning a little, three sparks circling it. Opened, it rises fast and is gone.
  const rise = open ? burst : 0;
  if (rise < 1) {
    const ry = c.y - 112 + Math.sin(t * 1.6) * 5 - rise * rise * 140;
    g.save();
    g.globalAlpha = 1 - rise;
    g.translate(c.x, ry);
    g.rotate(Math.sin(t * 0.7) * 0.08);
    const k = 0.62 + rise * 0.3;
    g.scale(k, k);
    stamp(g, runeStoneSprite(c.rune));
    g.restore();
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = t * 1.8 + (i * TAU) / 3;
      const x = c.x + Math.cos(a) * 26;
      const y = ry + Math.sin(a) * 8;
      g.globalAlpha = (0.55 + 0.45 * Math.sin(a)) * (1 - rise);
      g.fillStyle = i ? `rgb(${COLD})` : CREAM;
      g.beginPath();
      g.moveTo(x, y - 4);
      g.lineTo(x + 2, y);
      g.lineTo(x, y + 4);
      g.lineTo(x - 2, y);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
  // The opening: a ring of cold light running out along the floor.
  if (burst < 1) {
    g.save();
    g.globalAlpha = 1 - burst;
    g.strokeStyle = `rgb(${COLD})`;
    g.lineWidth = 3 * (1 - burst) + 1;
    g.beginPath();
    g.ellipse(c.x, c.y - 4, 20 + burst * 160, 5 + burst * 26, 0, 0, TAU);
    g.stroke();
    g.restore();
  }
}
