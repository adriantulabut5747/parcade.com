// The Lobby's shop card (Dec 12, Adrian: the shop bottom left "like an image ... a background, a shop, just a subtle one ... on the right
// side ... items eg clothes, skills"). A dim market stall painted once at the card's size: plank wall, a striped awning, a hanging lantern
// and its warm light, two shelves on the right; the wares stand on the shelves as their own icons (a hat on the body's
// mannequin head, gear, runes). The words ride over the left. Painted style, flat fills; drawn only when the card shows or changes size.
// Layout, wares and paint mine, unseen.
import { FEDORA, clothesIcon } from './heroes.js';
import { BOURBON, POACHER, TRAPPER } from './sim.js';
import { gearIcon } from './gear.js';
import { runeIcon } from './runes.js';

// The card is painted in a 350 x 128 space (150 until Dec 12, his "a lil more thinner"), scaled to fit. Shelf tops (y) and the wares on each, x as a share of the width.
const W = 350;
const H = 128;
const SHELVES = [62, 104];
const X0 = 176;
const X1 = 342;
const WARES = [
  [0, 0.6, 'cloth', 'cap', FEDORA],
  [0, 0.745, 'rune', 'quickdraw'],
  [0, 0.89, 'gear', TRAPPER],
  [1, 0.6, 'gear', POACHER],
  [1, 0.745, 'gear', BOURBON],
  [1, 0.89, 'rune', 'heavy'],
];

function paint(g) {
  // The wall: dark planks of two near tones, a dark seam between, a little grain.
  g.fillStyle = '#19150f';
  g.fillRect(0, 0, W, H);
  for (let x = 0, k = 0; x < W; x += 27, k++) {
    g.fillStyle = k % 2 ? '#1d1812' : '#1a1610';
    g.fillRect(x, 0, 26, H);
    g.fillStyle = '#100d09';
    g.fillRect(x + 26, 0, 1.5, H);
    g.strokeStyle = 'rgba(255,241,184,0.035)';
    g.lineWidth = 1;
    g.beginPath();
    for (let j = 0; j < 3; j++) {
      const y = 30 + ((k * 37 + j * 41) % 110);
      g.moveTo(x + 5 + j * 6, y);
      g.quadraticCurveTo(x + 9 + j * 6, y + 9, x + 6 + j * 6, y + 18);
    }
    g.stroke();
  }
  // The lantern's warm light on the wall, over the shelves.
  const glow = g.createRadialGradient(170, 36, 4, 170, 36, 180);
  glow.addColorStop(0, 'rgba(255,196,104,0.2)');
  glow.addColorStop(0.5, 'rgba(255,170,80,0.07)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  // Shelves: brackets, the shadow under, the board's front and its lit top, an ink edge.
  for (const y of SHELVES) {
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(X0 + 2, y + 7, X1 - X0 - 4, 7);
    g.fillStyle = '#2a1f15';
    for (const bx of [X0 + 10, X1 - 16]) {
      g.beginPath();
      g.moveTo(bx, y + 7);
      g.lineTo(bx + 6, y + 7);
      g.lineTo(bx + 6, y + 19);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#4a3423';
    g.beginPath();
    g.roundRect(X0, y, X1 - X0, 8, 2);
    g.fill();
    g.fillStyle = '#6b4c30';
    g.fillRect(X0 + 2, y + 0.5, X1 - X0 - 4, 2.5);
    g.strokeStyle = '#0b0907';
    g.lineWidth = 1.6;
    g.beginPath();
    g.roundRect(X0, y, X1 - X0, 8, 2);
    g.stroke();
  }
  // The hanging lantern: its chain from the awning, a dark body, a warm pane.
  g.strokeStyle = '#0b0907';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(158, 16);
  g.lineTo(158, 24);
  g.stroke();
  g.fillStyle = '#2b241b';
  g.beginPath();
  g.roundRect(151, 24, 14, 19, 3);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,207,106,0.85)';
  g.beginPath();
  g.roundRect(154, 28, 8, 11, 2);
  g.fill();
  // The awning along the top: muted stripes, a scalloped edge, its shadow on the wall.
  g.fillStyle = 'rgba(0,0,0,0.3)';
  g.fillRect(0, 16, W, 7);
  for (let x = 0, k = 0; x < W; x += 22, k++) {
    g.fillStyle = k % 2 ? '#211a13' : '#3b2619';
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 22, 0);
    g.lineTo(x + 22, 12);
    g.arc(x + 11, 12, 11, 0, Math.PI);
    g.closePath();
    g.fill();
    g.strokeStyle = '#0b0907';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x + 11, 12, 11, 0, Math.PI);
    g.stroke();
  }
  // The words' side kept dark, so they read.
  const fade = g.createLinearGradient(0, 0, W * 0.6, 0);
  fade.addColorStop(0, 'rgba(14,12,9,0.88)');
  fade.addColorStop(0.7, 'rgba(14,12,9,0.45)');
  fade.addColorStop(1, 'rgba(14,12,9,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, W, H);
}

// The wares, once: each an icon standing on its shelf (bottom at the shelf top, as a share of the card's height).
function fillWares(box) {
  box.replaceChildren(
    ...WARES.map(([row, x, kind, a, b]) => {
      const w = document.createElement('span');
      w.className = `hub-ware ${kind}`;
      w.style.left = `${x * 100}%`;
      w.style.bottom = `${(1 - SHELVES[row] / H) * 100}%`;
      if (kind === 'gear') w.innerHTML = gearIcon(a);
      else {
        const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
        if (kind === 'cloth') clothesIcon(c, a, b);
        else runeIcon(c, a);
        w.append(c);
      }
      return w;
    }),
  );
}

// Paint the card at its size on screen (call when it shows or the window changes); the wares are made the first time.
export function drawShopCard(card) {
  const c = card.querySelector('.hub-shop-art');
  if (!c || !c.getClientRects().length) return;
  const r = c.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * dpr));
  const h = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== w || c.height !== h) {
    Object.assign(c, { width: w, height: h });
    const g = c.getContext('2d');
    g.setTransform(w / W, 0, 0, h / H, 0, 0);
    paint(g);
  }
  const box = card.querySelector('.hub-shop-wares');
  if (!box.childElementCount) fillWares(box);
}
