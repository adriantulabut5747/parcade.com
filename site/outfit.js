// Inside the outfitter, Area 16 (Adrian, Nov 15: walk in, a woman on the counter, Jen, a ninja merchant; J talks to her and the camera goes in
// close on her, pitch C). The room is in the world, left of everything (`shop.room` on TOWN_ROAD), so the town's lines and foes never reach
// it; the room moves you there and back through the door. What's here: the door you came in by with the night street in it, a mirror and a
// hat stand, coats racked along the back wall, three figures on a platform, the gold-laced suit on its pedestal under a lamp (the one you saw
// from the street), and the counter with Jen behind it, her shelves of cloth, kunai on a board, a curtain to the back room and a cat asleep on
// the counter. Nothing for sale yet (Adrian: another session). Baked in two sprites (the room, the counter's front); live: lanterns swaying,
// motes in the lamp's light, the cat's tail, Jen. The talk is a short film: movie bars, subtitles, a cut per line. Every picture, place,
// line, shot and timing here is mine, unconfirmed.
import { sprite, stamp } from './heroes.js';
import { townLanternSprite, townShoji } from './art.js';
import { OUTFIT_KIT as K } from './town.js';
import { drawSubtitle } from './rescue.js';
import { stampJen } from './jen.js';
import { outlined, INK, GOLD } from './heroes.js';

const { armourSuit, form, coat, cloak, hat, stack, crestMark, vf, hf, ln, blob, dyeFill, DYE, BRIGHT, LAC, TRIM, BOARD, seeded, seedOf } = K;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = (u) => u * u * (3 - 2 * u);
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Room-local spots (x from the room's left edge). FLOOR is the street's height, so a body stands as it does outside.
const FLOOR = 420;
const DOOR = 110;
const JEN = 790;
const JEN_Y = 406;
const COUNTER = [700, 1064];
const COUNTER_TOP = 384;
const SUIT = 610;
const LAMPS = [[170, 0], [400, 1], [SUIT, 2], [860, 1], [1040, 0]];
const CAT = 1022;

// ---------- The room, baked ----------
function paintRoom(g, w, r) {
  // The wall: dark wood, beyond the room's ends too (a wide screen sees them as shadow).
  g.fillStyle = vf(g, -80, FLOOR, '#3e2a18', '#28180c', '#160c06');
  g.fillRect(-200, -80, w + 400, FLOOR + 80);
  g.fillStyle = 'rgba(0,0,0,.28)';
  for (let x = 0; x < w; x += 58) g.fillRect(x, 40, 2, FLOOR - 40);
  g.fillStyle = 'rgba(255,220,170,.04)';
  for (let x = 3; x < w; x += 58) g.fillRect(x, 40, 1, FLOOR - 40);
  for (const y of [150, 336]) {
    outlined(g, vf(g, y, y + 7, LAC[0], LAC[2]), () => g.rect(0, y, w, 7), 1.2);
    ln(g, TRIM, 0.8, 0, y + 1, w, y + 1);
  }
  // A band of lit paper windows high along the back wall.
  for (let x = 60; x < w - 60; x += 120) townShoji(g, x, 62, 84, 44, r() < 0.85);
  // The ceiling: dark, a big beam, cloth hung in swags between its pegs.
  g.fillStyle = vf(g, -80, 40, '#0c0806', '#1e140c');
  g.fillRect(-200, -80, w + 400, 120);
  outlined(g, vf(g, 28, 46, LAC[0], LAC[2]), () => g.rect(-200, 28, w + 400, 16), 1.6);
  for (let x = 0; x <= w; x += 110) outlined(g, GOLD, () => g.arc(x, 36, 2.6, 0, Math.PI * 2), 0.8);
  for (let x = 0, k = 0; x < w; x += 110, k++) {
    const c = BRIGHT[(k * 3) % BRIGHT.length];
    g.strokeStyle = INK;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x, 40);
    g.quadraticCurveTo(x + 55, 84, x + 110, 40);
    g.stroke();
    g.strokeStyle = DYE[c][0];
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.lineWidth = 2;
    g.stroke();
  }
  // Cords down to the lanterns (the lanterns are live).
  for (const [x] of LAMPS) ln(g, 'rgba(10,8,6,.9)', 1.2, x, 44, x, 118);

  // The door you came in by: the night street through it, its doors swung in against the wall, the short red curtain from inside.
  const [d0, d1] = [DOOR - 58, DOOR + 58];
  g.fillStyle = vf(g, 290, FLOOR, '#1a2a48', '#0c1424');
  g.fillRect(d0, 292, d1 - d0, FLOOR - 292);
  g.fillStyle = 'rgba(255,200,120,.16)';
  g.fillRect(d0, 392, d1 - d0, 28);
  for (let x = d0 + 10; x < d1; x += 26) {
    g.fillStyle = 'rgba(255,214,140,.5)';
    g.fillRect(x, 330 + hash(x) * 20, 6, 8);
  }
  g.fillStyle = '#0a0e18';
  g.fillRect(d0, 300, d1 - d0, 16);
  ln(g, 'rgba(255,200,120,.35)', 1, d0, 404, d1, 404);
  outlined(g, 'rgba(0,0,0,0)', () => g.rect(d0, 292, d1 - d0, FLOOR - 292), 2);
  for (const [x0, x1] of [[d0 - 22, d0], [d1, d1 + 22]]) {
    outlined(g, hf(g, x0, x1, BOARD[0], BOARD[2]), () => g.rect(x0, 294, x1 - x0, FLOOR - 294), 1.6);
    for (const y of [306, 352, 400]) {
      outlined(g, vf(g, y, y + 6, '#5a5650', '#26241f'), () => g.rect(x0, y, x1 - x0, 6), 0.9);
      for (const x of [x0 + 5, x1 - 5]) outlined(g, GOLD, () => g.arc(x, y + 3, 1.4, 0, Math.PI * 2), 0.5);
    }
  }
  for (const x of [d0 - 30, d1 + 22]) outlined(g, hf(g, x, x + 8, LAC[0], LAC[2]), () => g.rect(x, 280, 8, FLOOR - 280), 1.4);
  outlined(g, vf(g, 276, 292, LAC[0], LAC[2]), () => g.rect(d0 - 34, 276, d1 - d0 + 68, 16), 1.6);
  outlined(g, vf(g, 270, 300, '#fff0b0', GOLD, '#8a6414'), () => g.arc(DOOR, 284, 12, 0, Math.PI * 2), 1.4);
  outlined(g, dyeFill(g, 'red', 274, 294), () => g.arc(DOOR, 284, 9, 0, Math.PI * 2), 0.8);
  crestMark(g, DOOR, 287, 0.55, DYE.cream[0]);
  const pw = (d1 - d0) / 3;
  for (let k = 0; k < 3; k++) outlined(g, dyeFill(g, 'red', 292, 314), () => g.rect(d0 + k * pw + 1, 293, pw - 2, 20), 1.2);

  // A tall mirror on its stand, and the hat stand.
  outlined(g, vf(g, 330, 412, '#fff0b0', GOLD, '#8a6414'), () => g.ellipse(214, 368, 18, 38, 0, 0, Math.PI * 2), 1.8);
  outlined(g, vf(g, 334, 404, '#c8d4dc', '#5a6a76'), () => g.ellipse(214, 368, 13, 33, 0, 0, Math.PI * 2), 1.2);
  ln(g, 'rgba(255,255,255,.7)', 2, 207, 352, 216, 338);
  ln(g, 'rgba(255,255,255,.4)', 1.2, 210, 362, 217, 352);
  for (const sd of [-1, 1]) ln(g, LAC[2], 2.4, 214 + sd * 8, 400, 214 + sd * 14, FLOOR);
  outlined(g, LAC[1], () => g.rect(256, 330, 4, 86), 1);
  outlined(g, vf(g, 414, FLOOR, LAC[0], LAC[2]), () => g.rect(244, 414, 28, 6), 1);
  for (const [y, k] of [[358, 0], [347, 0], [337, 1]]) hat(g, 258, y, k, 1);
  for (const [dx, dy] of [[-10, 372], [10, 380]]) {
    ln(g, LAC[2], 2, 258, dy - 4, 258 + dx, dy);
    hat(g, 258 + dx * 1.4, dy + 6, 2, 0.8);
  }

  // Along the back wall: a shelf of folded cloth and hats, then a long rail of coats.
  outlined(g, LAC[1], () => g.rect(290, 206, 380, 4), 1);
  for (let x = 304; x < 664; x += 26) {
    if (r() < 0.6) stack(g, x, 206, 2 + Math.floor(r() * 4), r);
    else hat(g, x, 204, Math.floor(r() * 3), 0.8);
  }
  ln(g, LAC[2], 2.6, 290, 240, 540, 240);
  for (const x of [290, 540]) outlined(g, LAC[1], () => g.rect(x - 2, 236, 4, 12), 1);
  for (let x = 302, k = 0; x < 532; x += 19, k++) {
    ln(g, INK, 1, x, 240, x, 246);
    coat(g, x, 248, 50 + (k % 3) * 6, BRIGHT[(k * 4 + 1) % BRIGHT.length], k % 2 ? 'cream' : 'saffron');
  }
  // The display: a raised floor, a suit, a long coat, a hooded cloak.
  outlined(g, vf(g, 402, FLOOR, LAC[0], LAC[2]), () => g.rect(290, 402, 236, 18), 1.4);
  ln(g, TRIM, 1.2, 290, 403, 526, 403);
  armourSuit(g, 330, 402, 1, 'red');
  form(g, 410, 402, 322);
  coat(g, 410, 332, 60, 'indigo', 'saffron', 'red');
  form(g, 482, 402, 328);
  cloak(g, 482, 342, 58, 'moss');

  // The suit you saw from the street: on a pedestal, under its own lamp, behind a red rope.
  const cone = g.createLinearGradient(0, 118, 0, FLOOR);
  cone.addColorStop(0, 'rgba(255,224,150,.28)');
  cone.addColorStop(1, 'rgba(255,224,150,.04)');
  g.fillStyle = cone;
  g.beginPath();
  g.moveTo(SUIT - 10, 130);
  g.lineTo(SUIT + 10, 130);
  g.lineTo(SUIT + 62, FLOOR);
  g.lineTo(SUIT - 62, FLOOR);
  g.closePath();
  g.fill();
  outlined(g, vf(g, 384, FLOOR, LAC[0], LAC[2]), () => g.rect(SUIT - 32, 384, 64, 36), 1.6);
  ln(g, TRIM, 1.2, SUIT - 32, 386, SUIT + 32, 386);
  outlined(g, vf(g, 394, 412, '#fff0b0', GOLD, '#8a6414'), () => g.arc(SUIT, 402, 8, 0, Math.PI * 2), 1.2);
  crestMark(g, SUIT, 404, 0.4, DYE.red[1]);
  armourSuit(g, SUIT, 384, 1.12, 'saffron');
  for (const x of [SUIT - 52, SUIT + 52]) {
    outlined(g, vf(g, 380, FLOOR, '#fff0b0', GOLD, '#8a6414'), () => g.rect(x - 2, 384, 4, 34), 0.9);
    outlined(g, GOLD, () => g.arc(x, 383, 3.4, 0, Math.PI * 2), 0.9);
    outlined(g, vf(g, 416, FLOOR, '#8a6414', '#3a2a08'), () => g.rect(x - 6, 416, 12, 4), 0.8);
  }
  for (const [a, b] of [[SUIT - 52, SUIT - 34], [SUIT + 34, SUIT + 52]]) {
    g.strokeStyle = INK;
    g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(a, 386);
    g.quadraticCurveTo((a + b) / 2, 398, b, 386);
    g.stroke();
    g.strokeStyle = DYE.red[0];
    g.lineWidth = 2.4;
    g.stroke();
  }

  // Behind the counter: cubbies of cloth, rolls on top, kunai on a board, the curtain to the back room, a round crest over it all.
  const [c0, c1] = [706, 986];
  outlined(g, vf(g, 166, 340, LAC[0], LAC[2]), () => g.rect(c0, 166, c1 - c0, 174), 1.8);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const x = c0 + 6 + col * ((c1 - c0 - 12) / 6);
      const y = 172 + row * 41;
      const cw = (c1 - c0 - 12) / 6 - 6;
      g.fillStyle = '#150d07';
      g.fillRect(x, y, cw, 35);
      if (r() < 0.82) stack(g, x + cw / 2, y + 34, 3 + Math.floor(r() * 3), r);
    }
  }
  for (let x = c0 + 18; x < c1 - 10; x += 30) {
    const c = BRIGHT[Math.floor(r() * BRIGHT.length)];
    outlined(g, dyeFill(g, c, 150, 166), () => g.roundRect(x - 13, 152, 26, 14, 6), 1.1);
    outlined(g, DYE[c][1], () => g.ellipse(x + 13, 159, 3, 7, 0, 0, Math.PI * 2), 0.9);
  }
  outlined(g, vf(g, 190, 296, '#4a3424', '#22160c'), () => g.rect(1004, 190, 80, 104), 1.6);
  for (let k = 0; k < 5; k++) {
    const x = 1016 + k * 14;
    outlined(g, '#c9ced6', () => {
      g.moveTo(x, 206);
      g.lineTo(x + 3.4, 222);
      g.lineTo(x - 3.4, 222);
      g.closePath();
    }, 0.9);
    ln(g, INK, 2.6, x, 222, x, 236);
    outlined(g, GOLD, () => g.arc(x, 239, 2.2, 0, Math.PI * 2), 0.7);
  }
  for (const [x, y] of [[1024, 266], [1064, 266]]) {
    g.save();
    g.translate(x, y);
    outlined(g, '#9aa0aa', () => {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
        g.lineTo(Math.cos(a + Math.PI / 4) * 3.4, Math.sin(a + Math.PI / 4) * 3.4);
      }
      g.closePath();
    }, 1);
    blob(g, INK, 0, 0, 1.8, 1.8);
    g.restore();
  }
  g.fillStyle = '#0c0806';
  g.fillRect(1006, 306, 76, 106);
  for (let k = 0; k < 2; k++) outlined(g, vf(g, 306, 360, '#3a3a5a', '#16162a'), () => g.rect(1007 + k * 38, 306, 36, 54), 1.2);
  outlined(g, vf(g, 302, 310, LAC[0], LAC[2]), () => g.rect(1000, 300, 88, 8), 1.2);
  outlined(g, vf(g, 96, 144, '#fff0b0', GOLD, '#8a6414'), () => g.arc(860, 120 - 6, 24, 0, Math.PI * 2), 1.8);
  outlined(g, dyeFill(g, 'red', 94, 134), () => g.arc(860, 114, 19, 0, Math.PI * 2), 1);
  crestMark(g, 860, 118, 1.05, DYE.cream[0]);
  // Her raised floor behind the counter.
  outlined(g, vf(g, 406, FLOOR, LAC[0], LAC[2]), () => g.rect(COUNTER[0], 406, w - COUNTER[0], 14), 1.2);

  // The room stays back (Adrian, Nov 15: less to look at, the eye on Jen): everything behind the floor dimmed, a warm light behind her.
  g.fillStyle = 'rgba(12,7,3,.52)';
  g.fillRect(-200, -80, w + 400, FLOOR + 80);
  const glow = g.createRadialGradient(JEN, 350, 6, JEN, 350, 170);
  glow.addColorStop(0, 'rgba(255,196,120,.3)');
  glow.addColorStop(1, 'rgba(255,196,120,0)');
  g.fillStyle = glow;
  g.fillRect(JEN - 170, 180, 340, FLOOR - 180);
  // The floor, side on like every floor in the game (Adrian, Nov 15: 2D, not 3D): a polished lip with a gold line, a red runner lying on it
  // with its tassels over the ends, the boarded face under the lip, then the stone it stands on.
  outlined(g, vf(g, FLOOR, FLOOR + 10, '#8a5a32', '#4a2e16'), () => g.rect(-200, FLOOR, w + 400, 10), 1.6);
  ln(g, 'rgba(255,230,190,.45)', 1.2, -200, FLOOR + 1.4, w + 400, FLOOR + 1.4);
  ln(g, TRIM, 1, -200, FLOOR + 8, w + 400, FLOOR + 8);
  g.fillStyle = vf(g, FLOOR + 10, FLOOR + 48, '#4a2e18', '#24160a');
  g.fillRect(-200, FLOOR + 10, w + 400, 38);
  g.fillStyle = 'rgba(0,0,0,.4)';
  for (let x = -200; x < w + 200; x += 46) g.fillRect(x, FLOOR + 10, 1.6, 38);
  g.fillStyle = 'rgba(255,220,170,.05)';
  for (let x = -198; x < w + 200; x += 46) g.fillRect(x, FLOOR + 10, 1, 38);
  outlined(g, vf(g, FLOOR + 44, FLOOR + 52, LAC[0], LAC[2]), () => g.rect(-200, FLOOR + 44, w + 400, 8), 1.4);
  for (let x = 20; x < w; x += 92) outlined(g, GOLD, () => g.arc(x, FLOOR + 48, 1.8, 0, Math.PI * 2), 0.6);
  g.fillStyle = vf(g, FLOOR + 52, 560, '#3a3c44', '#1a1c22', '#0c0d10');
  g.fillRect(-200, FLOOR + 52, w + 400, 560 - FLOOR - 52);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let y = FLOOR + 52, k = 0; y < 560; y += 22, k++) {
    g.moveTo(-200, y);
    g.lineTo(w + 200, y);
    for (let x = -200 + (k % 2) * 34; x < w + 200; x += 68) {
      g.moveTo(x, y);
      g.lineTo(x, y + 22);
    }
  }
  g.stroke();
  g.fillStyle = 'rgba(190,200,215,.08)';
  for (let y = FLOOR + 53; y < 560; y += 22) g.fillRect(-200, y, w + 400, 1.2);
  outlined(g, dyeFill(g, 'red', FLOOR - 3, FLOOR + 1), () => g.rect(230, FLOOR - 2.6, 560, 3.4), 1);
  ln(g, GOLD, 0.8, 230, FLOOR - 1.6, 790, FLOOR - 1.6);
  for (const x of [230, 790]) for (let k = -2; k <= 2; k++) ln(g, DYE.red[0], 1.2, x + k * 2, FLOOR + 1, x + k * 2.4 + (x < 500 ? -2 : 2), FLOOR + 9);
  // The room's ends: heavy posts.
  for (const x of [-10, w - 10]) outlined(g, hf(g, x, x + 20, LAC[0], LAC[2]), () => g.rect(x, 40, 20, FLOOR - 40), 1.8);
}

// The counter, over Jen's legs: a thick top, a lacquered front in gold frames with the crest, an abacus, a bell, her tea.
function paintCounter(g) {
  const [a, b] = COUNTER;
  outlined(g, vf(g, COUNTER_TOP + 6, FLOOR, '#4a3020', '#1a0e06'), () => g.rect(a, COUNTER_TOP + 6, b - a, FLOOR - COUNTER_TOP - 6), 1.8);
  for (let x = a + 10; x < b - 20; x += 90) {
    g.strokeStyle = TRIM;
    g.lineWidth = 1;
    g.strokeRect(x, COUNTER_TOP + 12, 80, FLOOR - COUNTER_TOP - 18);
  }
  outlined(g, vf(g, 390, 416, '#fff0b0', GOLD, '#8a6414'), () => g.arc((a + b) / 2, 403, 10, 0, Math.PI * 2), 1.2);
  outlined(g, dyeFill(g, 'red', 394, 412), () => g.arc((a + b) / 2, 403, 7.6, 0, Math.PI * 2), 0.8);
  crestMark(g, (a + b) / 2, 405, 0.45, DYE.cream[0]);
  outlined(g, vf(g, COUNTER_TOP - 2, COUNTER_TOP + 7, '#6a4428', '#2a180c'), () => g.rect(a - 8, COUNTER_TOP - 2, b - a + 16, 9), 1.6);
  ln(g, GOLD, 1, a - 6, COUNTER_TOP + 6, b + 6, COUNTER_TOP + 6);
  ln(g, 'rgba(255,230,190,.4)', 1, a - 6, COUNTER_TOP - 1, b + 6, COUNTER_TOP - 1);
  // The abacus.
  outlined(g, LAC[1], () => g.rect(870, COUNTER_TOP - 16, 40, 14), 1.2);
  for (let k = 0; k < 5; k++) {
    ln(g, '#8a6a44', 0.8, 874 + k * 8, COUNTER_TOP - 15, 874 + k * 8, COUNTER_TOP - 3);
    for (const y of [-12, -6]) blob(g, '#c8a070', 874 + k * 8, COUNTER_TOP + y, 2.4, 1.6);
  }
  // A brass bell, a cup of tea.
  outlined(g, vf(g, COUNTER_TOP - 12, COUNTER_TOP, '#fff0b0', GOLD, '#8a6414'), () => g.ellipse(968, COUNTER_TOP - 4, 7, 7, 0, Math.PI, 0), 1.2);
  outlined(g, LAC[2], () => g.rect(960, COUNTER_TOP - 4, 16, 3), 0.8);
  outlined(g, '#e8e0cc', () => g.roundRect(944, COUNTER_TOP - 9, 9, 9, 2), 1);
  ln(g, '#5a7a3a', 1.2, 945, COUNTER_TOP - 7.6, 952, COUNTER_TOP - 7.6);
  // The cat, curled up (its tail is live).
  outlined(g, vf(g, COUNTER_TOP - 14, COUNTER_TOP, '#3a3430', '#141210'), () => g.ellipse(CAT, COUNTER_TOP - 6, 14, 7, 0, 0, Math.PI * 2), 1.3);
  outlined(g, '#2a2420', () => g.arc(CAT + 11, COUNTER_TOP - 9, 6, 0, Math.PI * 2), 1.2);
  for (const dx of [8, 14]) {
    outlined(g, '#2a2420', () => {
      g.moveTo(CAT + dx - 2.4, COUNTER_TOP - 13);
      g.lineTo(CAT + dx, COUNTER_TOP - 19);
      g.lineTo(CAT + dx + 2.4, COUNTER_TOP - 13);
      g.closePath();
    }, 1);
  }
  ln(g, INK, 0.9, CAT + 10, COUNTER_TOP - 9, CAT + 13, COUNTER_TOP - 8.6);
}

// The room is seen zoomed in (SHOP_ZOOM), so its pictures are baked at that many more pixels, or they'd go soft. k: backing pixels per unit.
const hi = new Map();
export function hiSprite(key, box, k, paint) {
  const id = `${key}|${k}`;
  let c = hi.get(id);
  if (!c) {
    for (const old of hi.keys()) if (old.startsWith(`${key}|`)) hi.delete(old);
    c = document.createElement('canvas');
    c.width = Math.ceil(box[2] * k);
    c.height = Math.ceil(box[3] * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    hi.set(id, c);
  }
  return c;
}
const roomSprite = (w, k) => hiSprite(`shoproom${w}`, [-20, -80, w + 40, 640], k, (g) => paintRoom(g, w, seeded(seedOf('shoproom'))));
const counterSprite = (k) => hiSprite('shopcounter', [COUNTER[0] - 12, COUNTER_TOP - 24, COUNTER[1] - COUNTER[0] + 24, FLOOR - COUNTER_TOP + 26], k, paintCounter);

// Inside, the camera is in close and follows you (Adrian, Nov 15: big characters, really zoomed in), the floor low on the screen.
export const SHOP_ZOOM = 1.5;
export function shopCam(road, view, x) {
  const { x: rx, w } = road.shop.room;
  const vw = view.w / SHOP_ZOOM;
  const vh = view.h / SHOP_ZOOM;
  return { x: vw >= w ? rx + w / 2 : clamp(x, rx + vw / 2, rx + w - vw / 2), y: FLOOR - 0.3 * vh, z: SHOP_ZOOM };
}
const kunaiSprite = () =>
  sprite('jenkunai', [-4, -12, 8, 24], (g) => {
    outlined(g, '#d6dae2', () => {
      g.moveTo(0, -11);
      g.lineTo(3, -2);
      g.lineTo(-3, -2);
      g.closePath();
    }, 0.9);
    ln(g, INK, 2.4, 0, -2, 0, 7);
    outlined(g, GOLD, () => g.arc(0, 9.4, 2, 0, Math.PI * 2), 0.7);
  });
// ---------- Jen behind the counter ----------
// What she does on her own: hands on the counter, watching you when you're near, now and then her glasses, a kunai, folding cloth.
const ACTS = [['glasses', 1500], ['kunai', 2800], ['fold', 3200]];
const jen = { act: null, at: 0, ms: 0, next: 0, enterAt: -1e9 };
let film = null;
// The page says when you've come through the door: she looks up.
export function enterShop(now) {
  jen.enterAt = now;
  jen.act = null;
  jen.next = now + 4000;
}
function jenKit(now, youX) {
  if (film) return film.kit(now);
  const in_ = now - jen.enterAt;
  if (in_ < 1600) return { k: 'up', u: in_ / 1600 };
  if (jen.act && now - jen.at < jen.ms) return { k: jen.act, u: (now - jen.at) / jen.ms };
  jen.act = null;
  if (now > jen.next) {
    const [k, ms] = ACTS[Math.floor(hash(Math.floor(now / 997)) * ACTS.length)];
    Object.assign(jen, { act: k, at: now, ms, next: now + ms + 4500 + hash(now) * 4000 });
    return { k, u: 0 };
  }
  return { k: Math.abs(youX - JEN) < 380 ? 'watch' : 'idle', u: (now / 4200) % 1 };
}

// Is the camera inside? The room is far left of the town.
export const inShop = (road, view) => !!road.shop && view.l < road.shop.room.x + road.shop.room.w;

export function drawShopRoom(g, road, view, now, youX, quality) {
  const k = Math.min(3, Math.round(quality * SHOP_ZOOM * 2) / 2);
  const { x: rx, w } = road.shop.room;
  g.fillStyle = '#0c0806';
  g.fillRect(view.l - 30, view.t - 30, view.w + 60, view.h + 60);
  stamp(g, roomSprite(w, k), rx);
  // Lanterns swaying on their cords.
  for (const [x, k] of LAMPS) {
    g.save();
    g.translate(rx + x, 116);
    g.rotate(Math.sin(now * 0.0012 + x * 0.02) * 0.06);
    g.scale(1.5, 1.5);
    stamp(g, k === 2 ? K.redLanternSprite() : townLanternSprite(k === 1));
    g.restore();
  }
  // Motes in the suit's lamplight; its crest catches the light now and then.
  g.fillStyle = '#ffe6a8';
  for (let k = 0; k < 10; k++) {
    const v = (now / (6000 + hash(k) * 3000) + hash(k + 4)) % 1;
    g.globalAlpha = Math.sin(v * Math.PI) * 0.35;
    g.fillRect(rx + SUIT - 40 + hash(k * 2.7) * 80 + Math.sin(now / 1100 + k) * 6, FLOOR - 10 - v * 280, 1.8, 1.8);
  }
  g.globalAlpha = 1;
  // Jen, facing the door, then the counter over her.
  const kit = jenKit(now, youX - rx);
  g.save();
  g.translate(rx + JEN, JEN_Y);
  g.scale(-1, 1);
  stampJen(g, { id: -88, t: now, x: rx + JEN, y: JEN_Y, f: -1, kit });
  g.restore();
  if (kit.k === 'kunai') {
    // Tossed off her palm, turning over, caught.
    const ph = (kit.u * 3) % 1;
    const up = kit.u > 0.12 && kit.u < 0.88 ? Math.sin(ph * Math.PI) * 18 : 0;
    g.save();
    g.translate(rx + JEN - 12, JEN_Y - 38 - up);
    g.rotate(up ? ph * Math.PI * 2 : -0.4);
    stamp(g, kunaiSprite());
    g.restore();
  }
  stamp(g, counterSprite(k), rx);
  if (kit.k === 'fold') {
    // The cloth on the counter between her hands, folding.
    const s = Math.sin(kit.u * Math.PI * 4);
    const cw = 22 + s * 8;
    outlined(g, dyeFill(g, 'rose', COUNTER_TOP - 6, COUNTER_TOP), () => g.roundRect(rx + JEN - 20 - cw / 2, COUNTER_TOP - 5, cw, 5, 1.6), 1);
  }
  // The cat's tail, flicking now and then.
  const flick = Math.max(0, Math.sin(now / 900)) ** 6;
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(rx + CAT - 12, COUNTER_TOP - 4);
  g.quadraticCurveTo(rx + CAT - 26, COUNTER_TOP - 2, rx + CAT - 24 - flick * 4, COUNTER_TOP - 10 - flick * 8);
  g.stroke();
  g.strokeStyle = '#2a2420';
  g.lineWidth = 2.4;
  g.stroke();
  g.lineCap = 'butt';
}

// ---------- The talk (pitch C): a short film over the frozen room ----------
// First time: three lines; after that, one. J moves a line on, K walks away. Lines mine (`mine`), for Adrian to rewrite.
const FIRST = [
  { text: 'Didn’t hear you come in. That’s usually my job.', kit: 'talk', mine: true },
  { text: 'Shelves are bare tonight. New stock soon.', kit: 'glasses', mine: true },
  { text: 'Come back. I’ll keep the good ones aside.', kit: 'talk', mine: true },
];
const AGAIN = [{ text: 'Still restocking. Patience.', kit: 'talk', mine: true }];
const OPEN = 700;
const OUT = 700;
const readMs = (text) => 1100 + text.length * 65 + 500;

// youX: where you stand, in the world. first: no talk with her yet on this page. end: called once it's over.
export function createJenTalk(road, youX, first, end) {
  const { x: rx } = road.shop.room;
  const jx = rx + JEN;
  const lines = [];
  let at = OPEN;
  for (const l of first ? FIRST : AGAIN) {
    lines.push({ ...l, at, show: readMs(l.text) });
    at += readMs(l.text);
  }
  const T_OUT = at;
  const T_DONE = at + OUT;
  // One shot per line, never the same kind twice running: a push-in on her, past your shoulder, then still and close.
  const SHOTS = [
    (u) => ({ x: jx - 6, y: 362, z: 2.9 + 0.4 * u }),
    () => ({ x: jx + 30, y: 366, z: 2.7 }),
    () => ({ x: jx, y: 360, z: 3.6 }),
  ];
  const two = { x: (youX + jx) / 2, y: 370, z: 2.5 };
  let start = null;
  let ended = false;
  const lineAt = (t) => lines.findIndex((l) => t >= l.at && t < l.at + l.show);
  const self = {
    escape: true,
    quick: true,
    lift: true,
    kit(now) {
      const t = start === null ? 0 : now - start;
      const i = lineAt(t);
      if (i < 0) return { k: 'talk', u: (now / 4200) % 1 };
      const l = lines[i];
      const u = (t - l.at) / l.show;
      // Her glasses go up on the cut, then she talks.
      if (l.kit === 'glasses' && u < 0.3) return { k: 'glasses', u: u / 0.3 };
      return { k: 'talk', u: (now / 4200) % 1 };
    },
    tick(now) {
      start ??= now;
      film = self;
      if (now - start >= T_DONE && !ended) {
        ended = true;
        film = null;
        end();
      }
    },
    next(now) {
      if (start === null) return;
      const t = now - start;
      const i = lineAt(t);
      if (i < 0) return;
      const to = lines[i + 1]?.at ?? T_OUT;
      start -= to - t;
    },
    skip(now) {
      start = Math.min(start ?? now, now - T_OUT);
    },
    hero: () => false,
    camera(now, v) {
      if (start === null) return null;
      const t = now - start;
      const base = shopCam(road, v, youX);
      const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });
      if (t < OPEN) return mix(base, two, ease(t / OPEN));
      if (t >= T_OUT) return t >= T_DONE ? base : mix(two, base, ease((t - T_OUT) / OUT));
      const i = Math.max(0, lineAt(t));
      // A short line alone gets the two-shot's push-in; otherwise each line its own shot.
      const l = lines[i];
      const shot = lines.length === 1 ? (u) => mix(two, SHOTS[0](u), ease(Math.min(1, u * 2))) : SHOTS[i % SHOTS.length];
      return shot((t - l.at) / l.show);
    },
    back() {},
    front() {},
    bars(now) {
      if (start === null) return 0;
      const t = now - start;
      return ease(span(t, 0, 500)) * (1 - ease(span(t, T_OUT, T_DONE)));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      for (const l of lines) {
        const age = t - l.at;
        if (age < 0 || age >= l.show) continue;
        drawSubtitle(g, v, 'Jen', l.text, age, l.show);
      }
    },
    gone: () => ended,
  };
  return self;
}
// The room's spots in the world, for the client's tags.
export const shopSpots = (road) => ({ jen: road.shop.room.x + JEN, door: road.shop.room.x + DOOR });
