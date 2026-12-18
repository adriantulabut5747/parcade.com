// Lantern Row's bridge gate and the way over it (Dec 12, Adrian's pick "Over the balconies"; campaign.js `GATE` has the floors and why).
// The third bridge's gate, shut for the night under its watch tower, a handcart jammed against it; the drying deck on the fish house's
// gable with the nets out; the lantern cord from the tower's lookout to the outfitter. Each a block in 2.5D like the street: front on
// -DZ, top seen, the side facing the middle carried round. Baked once; live only the lanterns swaying. Every picture here is mine, unseen.
import { INK, sprite, stamp } from './heroes.js';
import { DZ, OVER, onPlane, pr, drawTop } from './depth.js';
import { townLanternSprite } from './art.js';
import { seeded } from './paint.js';
import { addTownLight } from './townlight.js';

const LAC = ['#4a3528', '#2a1c14', '#120b07'];
const TRIM = '#c9a24a';
const TILE = ['#3e4553', '#20252e', '#0c0f14'];
const BOARD = ['#3e3024', '#261c14', '#120c08'];
const IRON = '#2a2a30';
const grad = (g, x0, y0, x1, y1, cols) => {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c));
  return gr;
};
const vf = (g, y0, y1, ...c) => grad(g, 0, y0, 0, y1, c);
const hf = (g, x0, x1, ...c) => grad(g, x0, 0, x1, 0, c);
const ln = (g, color, width, x0, y0, x1, y1) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
};
const quad = (g, fill, pts) => {
  g.fillStyle = fill;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

// The tower's measures, from `GATE`: posts at its ends, the gate 100 tall under its own little roof, the watch room, the lookout.
const M = (G) => {
  const cx = G.x + 15;
  const x0 = cx - G.w / 2;
  const x1 = cx + G.w / 2;
  const roofBot = G.deck - 104;
  return { cx, x0, x1, roomTop: G.top + 12, roomBot: G.top + 88, roofTop: roofBot - 26, roofBot, doorTop: roofBot + 8 };
};

// A deck's top: weathered boards across, darker at the back (as town.js's walkways, its own seed).
const boardsTop = (key, x, w, seed) =>
  sprite(key, [x, 0, w, 2 * DZ], (g) => {
    const D = 2 * DZ;
    const r = seeded(seed);
    g.fillStyle = '#3a2a1e';
    g.fillRect(x, 0, w, D);
    for (let v = 0; v < D; v += 6.4) {
      for (let bx = x - r() * 40; bx < x + w; ) {
        const bw = 26 + r() * 40;
        const k = Math.round((r() - 0.5) * 16 - (1 - v / D) * 14);
        g.fillStyle = `rgb(${74 + k},${54 + k},${38 + k})`;
        g.fillRect(bx + 0.6, v + 0.5, bw - 1.2, 5.4);
        g.fillStyle = 'rgba(255,230,190,.06)';
        g.fillRect(bx + 0.6, v + 0.5, bw - 1.2, 0.8);
        bx += bw;
      }
    }
    g.fillStyle = vf(g, 0, D, 'rgba(6,6,10,.55)', 'rgba(6,6,10,.1)', 'rgba(6,6,10,0)');
    g.fillRect(x, 0, w, D);
    g.fillStyle = 'rgba(255,226,180,.3)';
    g.fillRect(x, D - 1.6, w, 1.6);
  });

// ---------- The gate tower: front ----------
function paintTower(g, G) {
  const { cx, x0, x1, roomTop, roomBot, roofTop, roofBot, doorTop } = M(G);
  const r = seeded(5750);
  // The watch room's planked wall between the posts, its lattice window lit (a lamp inside; nobody shows).
  g.fillStyle = vf(g, roomTop, roomBot, BOARD[0], BOARD[1], BOARD[2]);
  g.fillRect(x0 + 6, roomTop, G.w - 12, roomBot - roomTop);
  for (let y = roomTop + 6; y < roomBot; y += 6.5 + r() * 1.5) {
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.fillRect(x0 + 6, y, G.w - 12, 1);
    g.fillStyle = 'rgba(255,226,180,.05)';
    g.fillRect(x0 + 6, y + 1, G.w - 12, 1);
  }
  const [wx0, wx1, wy0, wy1] = [cx - 17, cx + 17, roomTop + 16, roomTop + 46];
  g.fillStyle = vf(g, wy0, wy1, '#ffe3a4', '#f0b060', '#b06a2a');
  g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
  g.fillStyle = 'rgba(255,250,220,.35)';
  g.fillRect(wx0 + 4, wy0 + 3, 12, wy1 - wy0 - 10);
  g.fillStyle = LAC[2];
  for (let x = wx0 + 5.6; x < wx1 - 1; x += 5.6) g.fillRect(x - 0.7, wy0, 1.4, wy1 - wy0);
  for (const y of [wy0 + 10, wy0 + 20]) g.fillRect(wx0, y - 0.6, wx1 - wx0, 1.2);
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.strokeRect(wx0 - 1, wy0 - 1, wx1 - wx0 + 2, wy1 - wy0 + 2);
  // The sill, and a pale bar of light falling on it.
  g.fillStyle = LAC[1];
  g.fillRect(wx0 - 5, wy1 + 1, wx1 - wx0 + 10, 3.4);
  g.fillStyle = 'rgba(255,200,120,.35)';
  g.fillRect(wx0 - 4, wy1 + 1, wx1 - wx0 + 8, 1);
  // The room's floor beam, a gold line on it.
  g.fillStyle = vf(g, roomBot, roomBot + 8, LAC[0], LAC[2]);
  g.fillRect(x0 - 3, roomBot, G.w + 6, 8);
  g.fillStyle = TRIM;
  g.fillRect(x0 - 3, roomBot + 5.4, G.w + 6, 0.9);
  // Open frame under the room, braced crosswise, the night through it.
  for (const [ax, bx] of [[x0 + 8, x1 - 8], [x1 - 8, x0 + 8]]) {
    ln(g, LAC[2], 4.4, ax, roomBot + 8, bx, roofTop + 4);
    ln(g, 'rgba(255,226,180,.1)', 1, ax - 1, roomBot + 8, bx - 1, roofTop + 4);
  }
  g.fillStyle = IRON;
  g.fillRect(cx - 3, (roomBot + roofTop) / 2 - 1, 6, 6);
  // The gate's roof: tiles on a ridge, the eave's round tile ends along its foot.
  const ov = 16;
  quad(g, vf(g, roofTop, roofBot, TILE[0], TILE[1], TILE[2]), [[x0 - ov, roofBot], [x1 + ov, roofBot], [x1 + 3, roofTop + 6], [x0 - 3, roofTop + 6]]);
  g.save();
  g.beginPath();
  g.moveTo(x0 - ov, roofBot);
  g.lineTo(x1 + ov, roofBot);
  g.lineTo(x1 + 3, roofTop + 6);
  g.lineTo(x0 - 3, roofTop + 6);
  g.closePath();
  g.clip();
  for (let x = x0 - ov; x < x1 + ov; x += 6) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, roofTop, 1.2, roofBot - roofTop);
    g.fillStyle = 'rgba(200,214,236,.08)';
    g.fillRect(x + 1.4, roofTop, 1.6, roofBot - roofTop);
  }
  g.restore();
  g.fillStyle = vf(g, roofTop, roofTop + 7, '#4c5462', TILE[2]);
  g.fillRect(x0 - 6, roofTop, G.w + 12, 7);
  for (const e of [x0 - 8, x1 + 8]) {
    g.fillStyle = TILE[2];
    g.beginPath();
    g.arc(e, roofTop + 3, 4, 0, Math.PI * 2);
    g.fill();
  }
  for (let x = x0 - ov + 3; x < x1 + ov - 1; x += 6) {
    g.fillStyle = TILE[2];
    g.beginPath();
    g.arc(x, roofBot - 1, 2.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(200,214,236,.22)';
    g.fillRect(x - 1.4, roofBot - 3, 1.4, 1.4);
  }
  // The lintel across the posts.
  g.fillStyle = vf(g, roofBot, roofBot + 8, LAC[0], LAC[2]);
  g.fillRect(x0 - 9, roofBot, G.w + 18, 8);
  g.fillStyle = 'rgba(255,226,180,.14)';
  g.fillRect(x0 - 9, roofBot, G.w + 18, 1);
  // The doors, shut: boards, two iron bands, studs, the split down the middle, a wicket in the left one.
  const dw = G.w - 18;
  for (let k = 0, x = x0 + 9; k < 6; k++) {
    const bw = dw / 6;
    const t = Math.round((r() - 0.5) * 14);
    g.fillStyle = vf(g, doorTop, G.deck, `rgb(${62 + t},${48 + t},${36 + t})`, `rgb(${30 + t},${22 + t},${16 + t})`);
    g.fillRect(x, doorTop, bw, G.deck - doorTop);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x + bw - 0.8, doorTop, 0.8, G.deck - doorTop);
    for (let n = 0; n < 3; n++) {
      g.fillStyle = 'rgba(0,0,0,.16)';
      g.fillRect(x + 2 + r() * (bw - 4), doorTop + r() * 60, 0.8, 14 + r() * 20);
    }
    x += bw;
  }
  for (const y of [doorTop + 10, G.deck - 16]) {
    g.fillStyle = IRON;
    g.fillRect(x0 + 9, y, dw, 4);
    g.fillStyle = 'rgba(160,166,180,.3)';
    for (let x = x0 + 13; x < x1 - 9; x += 9) g.fillRect(x, y + 1.2, 1.6, 1.6);
  }
  ln(g, INK, 1.6, cx, doorTop, cx, G.deck);
  g.strokeStyle = 'rgba(0,0,0,.5)';
  g.lineWidth = 1.2;
  g.strokeRect(x0 + 14, G.deck - 58, 16, 58);
  g.strokeStyle = 'rgba(150,150,160,.7)';
  g.beginPath();
  g.arc(x0 + 26, G.deck - 30, 2.4, 0, Math.PI * 2);
  g.stroke();
  // The bar across, in its iron brackets.
  const by = G.deck - 60;
  g.fillStyle = vf(g, by, by + 10, '#6a4e36', LAC[1], LAC[2]);
  g.fillRect(x0 + 4, by, G.w - 8, 10);
  g.fillStyle = 'rgba(255,226,180,.16)';
  g.fillRect(x0 + 4, by, G.w - 8, 1.2);
  for (const x of [cx - 20, cx + 14]) {
    g.fillStyle = IRON;
    g.fillRect(x, by - 3, 6, 16);
    g.fillStyle = 'rgba(160,166,180,.3)';
    g.fillRect(x + 1, by - 2, 1.2, 14);
  }
  // A paper notice on the right door, its corner curled (nothing readable).
  g.save();
  g.translate(cx + 16, doorTop + 26);
  g.rotate(0.04);
  g.fillStyle = '#d8cfb8';
  g.fillRect(-7, 0, 14, 19);
  g.fillStyle = 'rgba(40,30,20,.5)';
  for (let k = 0; k < 3; k++) g.fillRect(-4 + k * 3.4, 3, 1.1, 10 + (k % 2) * 3);
  quad(g, '#a89e86', [[7, 19], [7, 13], [1, 19]]);
  g.restore();
  // The posts, lit from the left, iron shoes at their feet.
  for (const x of [x0, x1 - 9]) {
    g.fillStyle = hf(g, x, x + 9, '#5a4230', LAC[1], LAC[2]);
    g.fillRect(x, G.top + 4, 9, G.deck - G.top - 4);
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (let y = G.top + 20; y < G.deck - 20; y += 30 + r() * 30) g.fillRect(x + 2 + r() * 4, y, 0.8, 12 + r() * 16);
    g.fillStyle = IRON;
    g.fillRect(x - 0.5, G.deck - 16, 10, 8);
    g.fillStyle = 'rgba(160,166,180,.25)';
    g.fillRect(x, G.deck - 15, 9, 1);
    // Dec 12 (Adrian: the tower unrealistic): each post on a dressed stone base, as a timber post stands, not on the boards.
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x - 5, G.deck - 1.5, 19, 2);
    g.fillStyle = '#5a5e68';
    g.beginPath();
    g.moveTo(x - 4, G.deck);
    g.lineTo(x - 2.5, G.deck - 8);
    g.lineTo(x + 11.5, G.deck - 8);
    g.lineTo(x + 13, G.deck);
    g.closePath();
    g.fill();
    g.fillStyle = '#8a8e98';
    g.fillRect(x - 2.5, G.deck - 8, 14, 1.3);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(x + 8, G.deck - 6.7, 3.5, 6.7);
  }
  // The lookout's front beam (as the walkways'), and the lamp's bracket off the right post.
  g.fillStyle = vf(g, G.top, G.top + 10, LAC[0], LAC[2]);
  g.fillRect(x0 - 4, G.top, G.w + 8, 10);
  g.fillStyle = 'rgba(255,230,190,.16)';
  g.fillRect(x0 - 4, G.top, G.w + 8, 1.1);
  g.fillStyle = TRIM;
  g.fillRect(x0 - 4, G.top + 6.4, G.w + 8, 0.9);
  ln(g, IRON, 2.2, x1, roomTop + 24, x1 + 15, roomTop + 24);
  ln(g, IRON, 1.4, x1, roomTop + 34, x1 + 12, roomTop + 24);
}
const towerSprite = (G) => {
  const { x0 } = M(G);
  return sprite('tgtower', [x0 - 24, G.top - 4, G.w + 48, G.deck - G.top + 8], (g) => paintTower(g, G));
};
// The lookout's rail, at its back.
const railSprite = (G) => {
  const { x0, x1 } = M(G);
  return sprite('tgrail', [x0 - 3, G.top - 30, G.w + 6, 32], (g) => {
    for (const x of [x0, (x0 + x1) / 2 - 2, x1 - 4]) {
      g.fillStyle = hf(g, x, x + 4, '#4e3a2a', LAC[2]);
      g.fillRect(x, G.top - 28, 4, 28);
    }
    for (const y of [G.top - 28, G.top - 15]) {
      g.fillStyle = vf(g, y, y + 4, LAC[0], LAC[2]);
      g.fillRect(x0 - 3, y, G.w + 6, 4);
    }
  });
};

// ---------- The cart jammed against the gate: a handcart tipped up on its wheels, its load of straw bales, a barrel ----------
const cartSprite = () =>
  sprite('tgcart', [-74, -78, 84, 80], (g) => {
    const r = seeded(4411);
    // The bed tipped up against the gate, its shafts in the air behind.
    g.save();
    g.translate(-30, -22);
    g.rotate(-0.42);
    ln(g, LAC[2], 3.2, -46, -2, -10, -2);
    ln(g, LAC[2], 3.2, -46, 4, -10, 4);
    g.fillStyle = vf(g, -6, 6, '#6a5038', '#3a2a1c');
    g.fillRect(-12, -6, 56, 12);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let x = -4; x < 44; x += 8) g.fillRect(x, -6, 0.9, 12);
    g.restore();
    // Bales: straw, bound with rope, one slid off.
    for (const [x, y, rot] of [[-14, -20, -0.42], [-2, -38, -0.42], [-46, -8, 0.1]]) {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.fillStyle = vf(g, -9, 9, '#cdb47a', '#9c8450', '#5c4a2a');
      g.beginPath();
      g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(60,44,20,.5)';
      for (let k = 0; k < 9; k++) g.fillRect(-14 + r() * 28, -6 + r() * 10, 4 + r() * 5, 0.7);
      for (const bx of [-8, 0, 8]) ln(g, '#4a3418', 1.3, bx, -9, bx, 9);
      g.restore();
    }
    // The wheel, big and spoked, its rim iron.
    g.lineWidth = 3;
    g.strokeStyle = LAC[2];
    g.beginPath();
    g.arc(-30, -17, 17, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(160,160,170,.35)';
    g.beginPath();
    g.arc(-30, -17, 18.5, Math.PI * 1.1, Math.PI * 1.6);
    g.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.2;
      ln(g, LAC[1], 1.8, -30, -17, -30 + Math.cos(a) * 16, -17 + Math.sin(a) * 16);
    }
    g.fillStyle = LAC[2];
    g.beginPath();
    g.arc(-30, -17, 3.4, 0, Math.PI * 2);
    g.fill();
    // A barrel on its side in front.
    g.fillStyle = hf(g, -66, -44, '#6a4a2e', '#3a2616', '#22160c');
    g.beginPath();
    g.ellipse(-56, -10, 14, 10, 0, 0, Math.PI * 2);
    g.fill();
    for (const bx of [-64, -50]) ln(g, IRON, 1.6, bx, -19, bx, -1);
    g.fillStyle = '#1a120a';
    g.beginPath();
    g.ellipse(-68, -10, 3, 9, 0, 0, Math.PI * 2);
    g.fill();
    // Spilled straw on the boards.
    g.fillStyle = 'rgba(190,164,100,.5)';
    for (let k = 0; k < 14; k++) g.fillRect(-70 + r() * 72, -1 - r() * 2, 3 + r() * 5, 0.8);
  });

// ---------- The drying deck on the fish house's gable: on two posts down to the street, the nets out on bamboo poles over it ----------
const dryFrontSprite = (D) =>
  sprite('tgdryfront', [D.x - 4, D.y, D.w + 8, 12], (g) => {
    g.fillStyle = vf(g, D.y, D.y + 9, LAC[0], LAC[2]);
    g.fillRect(D.x - 3, D.y, D.w + 6, 9);
    g.fillStyle = 'rgba(255,230,190,.16)';
    g.fillRect(D.x - 3, D.y, D.w + 6, 1.1);
    g.fillStyle = TRIM;
    g.fillRect(D.x - 3, D.y + 6.2, D.w + 6, 0.9);
  });
// Posts and braces, front: from the deck down to the street.
const dryLegsSprite = (D, ground) =>
  sprite('tgdrylegs', [D.x - 4, D.y, D.w + 8, ground - D.y + 2], (g) => {
    for (const x of [D.x + 6, D.x + 58]) {
      g.fillStyle = hf(g, x, x + 7, '#4e3a2a', LAC[1], LAC[2]);
      g.fillRect(x, D.y + 8, 7, ground - D.y - 8);
      g.fillStyle = IRON;
      g.fillRect(x - 1, ground - 7, 9, 7);
    }
    ln(g, LAC[2], 3, D.x + 10, D.y + 70, D.x + 60, D.y + 12);
    ln(g, 'rgba(255,226,180,.08)', 1, D.x + 9, D.y + 70, D.x + 59, D.y + 12);
  });
// The poles and the nets on them, at the back of the deck: dark mesh with cork floats along the top, a blue cloth at the end.
const netsSprite = (D) =>
  sprite('tgnets', [D.x - 6, D.y - 82, D.w + 12, 84], (g) => {
    const r = seeded(6262);
    const top = D.y - 64;
    for (const x of [D.x - 2, D.x + D.w - 2]) {
      g.fillStyle = hf(g, x, x + 4, '#8a8a5a', '#4a4a2a');
      g.fillRect(x, top - 8, 4, D.y - top + 8);
    }
    for (const y of [top, top + 7]) {
      g.fillStyle = vf(g, y, y + 3, '#b0a870', '#5e5834');
      g.fillRect(D.x - 4, y, D.w + 8, 3);
    }
    // Two nets hung over the upper pole: loose drapes, longer where they bunch, a ragged hem with its cork floats.
    for (const [a, b, deep, seed] of [[D.x + 2, D.x + 50, 22, 1], [D.x + 54, D.x + 84, 34, 2]]) {
      const hem = (x) => {
        const u = (x - a) / (b - a);
        return top + 18 + Math.sin(u * Math.PI) * deep + Math.sin(x * 0.9 + seed) * 2.4 + Math.sin(x * 0.27 + seed * 3) * 4;
      };
      g.save();
      g.beginPath();
      g.moveTo(a, top + 2);
      g.lineTo(b, top + 2);
      for (let x = b; x >= a; x -= 2) g.lineTo(x, hem(x));
      g.closePath();
      g.fillStyle = 'rgba(30,26,20,.34)';
      g.fill();
      g.clip();
      // The mesh: diagonal cords, gathered toward the ties so it reads as cloth, not a fence.
      g.strokeStyle = 'rgba(150,140,110,.24)';
      g.lineWidth = 0.6;
      for (let x = a - 30; x < b + 30; x += 3.6) {
        g.beginPath();
        g.moveTo(x, top);
        g.quadraticCurveTo(x + 8, top + 20, x + 16, top + 44);
        g.moveTo(x + 16, top);
        g.quadraticCurveTo(x + 8, top + 20, x, top + 44);
        g.stroke();
      }
      // Folds: darker valleys running down.
      for (let x = a + 6; x < b - 3; x += 7 + r() * 6) {
        g.fillStyle = 'rgba(8,6,4,.28)';
        g.fillRect(x, top + 2, 1.6 + r() * 1.6, 60);
      }
      g.restore();
      for (let x = a + 5; x < b - 3; x += 8 + r() * 4) {
        g.fillStyle = '#b48a4c';
        g.beginPath();
        g.ellipse(x, hem(x) - 1, 2.4, 1.6, 0.3, 0, Math.PI * 2);
        g.fill();
      }
    }
    // A towel over the lower pole at the far end.
    g.fillStyle = vf(g, top + 7, top + 34, '#3a4a78', '#1e2848');
    g.beginPath();
    g.moveTo(D.x + 88, top + 8);
    g.lineTo(D.x + D.w - 2, top + 8);
    g.lineTo(D.x + D.w - 4, top + 32);
    g.lineTo(D.x + 92, top + 29);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(220,226,240,.2)';
    g.fillRect(D.x + 90, top + 14, D.w - 94, 1.2);
  });

// ---------- The lantern cord: two hemp ropes from the lookout's corner post to an iron ring on the outfitter, lanterns under it ----------
const SAG = 3;
const cordY = (C, x) => C.y + Math.sin(((x - C.x) / C.w) * Math.PI) * SAG - 2;
const LANTERNS = 5;
const ringSprite = () =>
  sprite('tgring', [-8, -10, 16, 22], (g) => {
    g.fillStyle = IRON;
    g.fillRect(-6, -8, 4, 18);
    g.strokeStyle = '#5a5a64';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 4.4, 0, Math.PI * 2);
    g.stroke();
  });

let lit = false;
function addLights(G) {
  if (lit) return;
  lit = true;
  const { cx, x1, roomTop } = M(G);
  addTownLight({ x: cx, y: roomTop + 32, r: 90, color: '255,196,120', k: 0.55 });
  addTownLight({ x: x1 + 13, y: roomTop + 40, r: 130, color: '255,180,100', k: 0.7 });
  for (let k = 0; k < LANTERNS; k++) addTownLight({ x: G.cord.x + ((k + 0.5) / LANTERNS) * G.cord.w, y: G.top + 24, r: 70, color: '255,170,110', k: 0.5 });
}

// All of it, in town.js's world pass after the houses (so the deck stands before the gable), before anyone on it.
export function drawTownGate(g, road, view, now) {
  const G = road.bridgeGate;
  if (!G) return;
  const l = view.l - 120;
  const rr = view.l + view.w + 120;
  if (G.dry.x - 20 > rr || G.cord.x + G.cord.w + 20 < l) return;
  addLights(G);
  const vx = view.l + view.w / 2;
  const { cx, x0, x1, roomTop } = M(G);
  const vyD = G.deck - OVER;

  // The drying deck: nets at its back, its top, its legs and front beam.
  const D = G.dry;
  if (D.x + D.w > l && D.x < rr) {
    const vy = 420 - OVER;
    onPlane(g, vx, DZ - 2, () => stamp(g, netsSprite(D)), vy);
    drawTop(g, vx, boardsTop('tgdrytop', D.x, D.w, 7710), D.y, 8, vy);
    onPlane(g, vx, -DZ + 3, () => stamp(g, dryLegsSprite(D, 420)), vy);
    onPlane(g, vx, -DZ, () => stamp(g, dryFrontSprite(D)), vy);
  }

  if (x1 + 80 > l && x0 - 80 < rr) {
    // The cart against the gate, on the deck at the back. Dec 17: the deck is humped (campaign.js `TOWN_BRIDGES`), so it sits on the
    // slope up to the crest the gate stands on, its tail down the hill.
    onPlane(g, vx, DZ - 5, () => {
      g.save();
      g.translate(x0 + 4, G.deck);
      g.rotate(-Math.atan(44 / 90));
      g.scale(1.3, 1.3);
      stamp(g, cartSprite());
      g.restore();
    }, vyD);
    // The side facing the middle, the front carried round: dark boards, the gate roof's end and the floor beams as bands.
    const X = vx > x1 ? x1 : vx < x0 ? x0 : null;
    if (X !== null) {
      const P = (y, z) => pr(vx, X, y, z, vyD);
      const side = (y0, y1, fill) => quad(g, fill, [P(y0, -DZ), P(y0, DZ), P(y1, DZ), P(y1, -DZ)]);
      side(G.top, G.deck, '#1e150e');
      const m = M(G);
      side(m.roofTop, m.roofBot, TILE[1]);
      side(m.roofBot, m.roofBot + 8, LAC[1]);
      side(m.roomBot, m.roomBot + 8, LAC[1]);
      side(G.top, G.top + 10, LAC[1]);
    }
    drawTop(g, vx, boardsTop('tgtop', x0, G.w, 5751), G.top, 8, vyD);
    onPlane(g, vx, DZ - 1, () => stamp(g, railSprite(G)), vyD);
    onPlane(g, vx, -DZ, () => stamp(g, towerSprite(G)), vyD);
    // The watch lamp on its bracket, swaying.
    onPlane(g, vx, -DZ, () => {
      g.save();
      g.translate(x1 + 13, roomTop + 26);
      g.rotate(Math.sin(now * 0.0013 + 2) * 0.08);
      stamp(g, townLanternSprite(false));
      g.restore();
    }, vyD);
  }

  // The cord, on the play line: the ropes, the lanterns under them.
  const C = { x: G.cord.x, w: G.cord.w, y: G.top };
  if (C.x + C.w > l && C.x < rr) {
    onPlane(g, vx, -DZ, () => stamp(g, ringSprite(), C.x + C.w + 2, C.y - 2), vyD);
    for (const [dz, a] of [[4, 0.75], [-4, 1]]) {
      onPlane(g, vx, dz, () => {
        g.strokeStyle = `rgba(20,14,8,${a})`;
        g.lineWidth = 2.6;
        g.beginPath();
        for (let x = C.x; x <= C.x + C.w; x += 8) (x === C.x ? g.moveTo : g.lineTo).call(g, x, cordY(C, x));
        g.stroke();
        g.strokeStyle = `rgba(190,160,110,${0.35 * a})`;
        g.lineWidth = 0.8;
        g.setLineDash([2, 3]);
        g.stroke();
        g.setLineDash([]);
      }, vyD);
    }
    for (let k = 0; k < LANTERNS; k++) {
      const x = C.x + ((k + 0.5) / LANTERNS) * C.w;
      onPlane(g, vx, -2, () => {
        const y = cordY(C, x) + 2;
        ln(g, 'rgba(20,14,8,.9)', 1, x, y, x, y + 7);
        g.save();
        g.translate(x, y + 7);
        g.rotate(Math.sin(now * 0.0016 + k * 1.3) * 0.09);
        stamp(g, townLanternSprite(k % 2 === 1));
        g.restore();
      }, vyD);
    }
  }
}
