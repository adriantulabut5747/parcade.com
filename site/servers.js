// Area 16's control room. Dec 5, Adrian: the turret bench becomes a CCTV room with a lot of monitors, plain blue for now (real
// pictures later), and his cat, a pure white flat-faced grump who pees on a monitor: it blinks, powers off a second and comes back, in a
// loop. Later on Dec 5, Adrian: the servers looked modern and unreal next to the other areas' castles, villages and works; make it
// industrial, nothing modern. So it is the works' old control room: a riveted cabinet of picture tubes, a gauge board, a slate board of
// knife switches, relay cabinets with jewel lamps, two steel consoles with tube sets, a steam dynamo, iron pipes and cloth cable. The
// cover cabinets the turret can't shoot through are relay cabinets. Every shape, size and spot mine, unseen.
import { sprite, stamp, INK } from './heroes.js';
import { knee, taper, group, clipTo } from './dog.js';
import { TAU, hgrad, vgrad, seeded, glow } from './paint.js';
import { JUNGLE as J } from './rootwater.js';
import { CAB, L2 } from './homemap.js';

const { rgb, ell, seg, fillPts, curve } = J;
// Iron, the cabinets' green enamel, brass, copper.
const IR = [[12, 12, 13], [24, 24, 26], [38, 38, 40], [60, 59, 58], [102, 99, 94]];
const EN = [[13, 17, 16], [25, 32, 30], [39, 49, 45], [60, 73, 68], [104, 118, 110]];
const BR = [[78, 56, 24], [138, 104, 46], [196, 160, 88]];
const CU = [[86, 44, 26], [146, 82, 48], [204, 136, 92]];
// The main's iron, a shade lighter than the wall so it stands off it.
const MAIN = [[34, 33, 32], [70, 68, 64], [118, 113, 104]];
const CREAM = '#e4dac2';
// Cloth-covered cable, black and brown.
const CORD = ['#16130f', '#241e17', '#30291f'];
// The plain blue every tube shows until they get real pictures: a valve set's phosphor, brightest in the middle.
const TUBE = ['#9cc0e0', '#5682b0', '#22405e'];

// ---------- Where the screens are: [x, y, w, h], so real pictures can go in later ----------
// The tube cabinet over the consoles: five by two picture tubes, each in its own riveted bezel with its two knobs.
const TB = { cols: 5, rows: 2, w: 36, h: 27, cw: 50, ch: 46, cx: 3132, top: L2 - 214 };
TB.x = TB.cx - (TB.cols * TB.cw) / 2;
TB.bot = TB.top + TB.rows * TB.ch + 6;
export const SCREENS = [];
for (let r = 0; r < TB.rows; r++) for (let c = 0; c < TB.cols; c++) SCREENS.push([TB.x + c * TB.cw + (TB.cw - TB.w) / 2, TB.top + 8 + r * TB.ch, TB.w, TB.h]);
// The consoles: their tops, and the tube sets on them (the cat's is the last, drawn live).
const DESK_Y = L2 - 24;
const DESKS = [[2972, 3108], [3172, 3322]];
const DESK_SCREENS = [[2992, 24], [3040, 24], [3186, 24]].map(([x, w]) => [x, DESK_Y - 7 - 15, w, 15]);
SCREENS.push(...DESK_SCREENS);
const CAT_SCREEN = [3290, DESK_Y - 7 - 16, 26, 16];
SCREENS.push(CAT_SCREEN);

// ---------- Small painters ----------
// A picture tube's face: rounded, bulged (bright in the middle, dark at the rim), its sheen and faint lines.
function tube(g, x, y, w, h) {
  const rr = Math.min(w, h) * 0.22;
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, rr);
  g.clip();
  const gr = g.createRadialGradient(x + w * 0.45, y + h * 0.42, 1, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
  gr.addColorStop(0, TUBE[0]);
  gr.addColorStop(0.55, TUBE[1]);
  gr.addColorStop(1, TUBE[2]);
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,14,34,.14)';
  for (let yy = y + 1; yy < y + h; yy += 2) g.fillRect(x, yy, w, 0.6);
  ell(g, 'rgba(255,255,255,.1)', x + w * 0.3, y + h * 0.24, w * 0.26, h * 0.14);
  g.restore();
}
// A rounded hole's ring: the outer rounded box with the tube's opening cut out of it.
function ring(g, fill, ox, oy, ow, oh, orr, x, y, w, h) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(ox, oy, ow, oh, orr);
  g.roundRect(x, y, w, h, Math.min(w, h) * 0.22);
  g.fill('evenodd');
}
// A tube set on a console: a bakelite box with its side turned to the light's far side, the tube, two knobs under it.
function setBox(g, x, y, w, h) {
  const ox = x - 3;
  const oy = y - 3;
  const ow = w + 6;
  const oh = h + 7;
  ell(g, 'rgba(0,0,0,.45)', x + w / 2 + 2, DESK_Y, ow * 0.6, 1.4);
  // Its side: the front carried round the corner, darker.
  fillPts(g, '#120f0c', [[ox + ow - 1, oy + 1.4], [ox + ow + 3, oy + 3], [ox + ow + 3, oy + oh - 0.6], [ox + ow - 1, oy + oh]]);
  g.fillStyle = vgrad(g, oy, oy + oh, [[0, '#3a3029'], [0.12, '#261f1a'], [1, '#14110e']]);
  g.beginPath();
  g.roundRect(ox, oy, ow, oh, 2.6);
  g.fill();
  g.fillStyle = '#06080a';
  g.beginPath();
  g.roundRect(x - 0.8, y - 0.8, w + 1.6, h + 1.6, Math.min(w, h) * 0.25);
  g.fill();
  for (const kx of [ox + ow - 8, ox + ow - 4]) {
    ell(g, '#0a0908', kx, y + h + 2.4, 1.2, 1.2);
    ell(g, rgb(BR[1]), kx - 0.2, y + h + 2.2, 0.8, 0.8);
  }
  g.fillStyle = 'rgba(228,218,194,.45)';
  g.fillRect(ox + 3, y + h + 1.8, 5, 1);
}
function setRing(g, x, y, w, h) {
  ring(g, '#261f1a', x - 3, y - 3, w + 6, h + 4, 2.6, x, y, w, h);
  seg(g, 'rgba(220,200,170,.18)', 0.6, [[x - 2, y - 2.6], [x + w + 2, y - 2.6]]);
}
// A round gauge: brass ring, cream face, ticks, its needle at `a` (0 to 1 round the dial).
function gauge(g, x, y, r, a) {
  ell(g, 'rgba(0,0,0,.45)', x + 0.6, y + 0.9, r + 0.6, r + 0.6);
  ell(g, rgb(BR[0]), x, y, r, r);
  ell(g, rgb(BR[2]), x - r * 0.12, y - r * 0.12, r * 0.86, r * 0.86);
  ell(g, rgb(BR[1]), x, y, r * 0.84, r * 0.84);
  ell(g, CREAM, x, y, r * 0.72, r * 0.72);
  for (let k = 0; k <= 6; k++) {
    const t = Math.PI * (0.75 + k * 0.25);
    seg(g, 'rgba(30,26,20,.7)', 0.4, [[x + Math.cos(t) * r * 0.5, y + Math.sin(t) * r * 0.5], [x + Math.cos(t) * r * 0.66, y + Math.sin(t) * r * 0.66]]);
  }
  const t = Math.PI * (0.75 + a * 1.5);
  seg(g, '#7a1e14', 0.6, [[x, y], [x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.62]]);
  ell(g, '#1a1612', x, y, 0.7, 0.7);
}
// A jewel lamp's brass bezel; the lamp itself is lit live (`lamps`).
function bezel(g, x, y, lamps, c, rate, ph) {
  ell(g, 'rgba(0,0,0,.5)', x + 0.4, y + 0.6, 1.9, 1.9);
  ell(g, rgb(BR[1]), x, y, 1.7, 1.7);
  ell(g, rgb(BR[2]), x - 0.4, y - 0.4, 0.9, 0.9);
  lamps.push([x, y, c, rate, ph]);
}
// A run of iron pipe at y, `d` thick: rounded with the light from above, a flange every `step`.
function pipe(g, x0, x1, y, d, P, step) {
  g.fillStyle = vgrad(g, y, y + d, [[0, rgb(P[1])], [0.25, rgb(P[2])], [0.55, rgb(P[1])], [1, rgb(P[0])]]);
  g.fillRect(x0, y, x1 - x0, d);
  for (let x = x0 + step / 2; x < x1; x += step) {
    g.fillStyle = vgrad(g, y - 1.4, y + d + 1.4, [[0, rgb(P[2])], [0.5, rgb(P[1])], [1, rgb(P[0])]]);
    g.fillRect(x - 2, y - 1.4, 4, d + 2.8);
    for (const yy of [y - 0.6, y + d + 0.6]) ell(g, rgb(P[2], 0.8), x, yy, 0.6, 0.5);
  }
}
// The same standing up, from y0 down to y1.
function riser(g, x, y0, y1, d, P) {
  g.fillStyle = hgrad(g, x - d / 2, x + d / 2, [[0, rgb(P[0])], [0.35, rgb(P[2])], [0.6, rgb(P[1])], [1, rgb(P[0])]]);
  g.fillRect(x - d / 2, y0, d, y1 - y0);
}
// A spoked valve wheel.
function wheel(g, x, y, r) {
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(x + 0.6, y + 0.8, r, 0, TAU);
  g.stroke();
  g.strokeStyle = '#6e2a1e';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(214,150,120,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  for (let k = 0; k < 4; k++) {
    const t = k * Math.PI * 0.5 + 0.4;
    seg(g, '#5a2218', 1, [[x, y], [x + Math.cos(t) * r, y + Math.sin(t) * r]]);
  }
  ell(g, rgb(IR[3]), x, y, 1.4, 1.4);
}
// A board's right side, its front carried round the corner into the dark.
function side(g, x, y, h) {
  fillPts(g, rgb(IR[0]), [[x, y + 2], [x + 4, y + 5], [x + 4, y + h + 1], [x, y + h]]);
  seg(g, 'rgba(160,150,136,.16)', 0.6, [[x + 0.4, y + 2.6], [x + 0.4, y + h - 1]]);
}
// A cable sagging from (x0, y0) to (x1, y1).
const sag = (g, c, w, x0, y0, x1, y1, s) => curve(g, c, w, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + s, x1, y1);

// A relay cabinet, its foot at y: green enamel over riveted steel, a domed cap, the door's frame and rivets, then by `kind` a gauge,
// a glass window on its fuses, or the big throw lever; jewel lamps (lit live, in `lamps`), louvres at the foot, its number plate.
function cabinet(g, x, y, w, h, seed, lamps, kind) {
  const r = seeded(seed);
  const y0 = y - h;
  ell(g, 'rgba(0,0,0,.45)', x + w / 2, y, w * 0.62, 2.2);
  g.fillStyle = hgrad(g, x, x + w, [[0, rgb(EN[0])], [0.08, rgb(EN[3])], [0.2, rgb(EN[2])], [0.8, rgb(EN[1])], [0.94, rgb(EN[2])], [1, rgb(EN[0])]]);
  g.fillRect(x, y0 + 3, w, h - 3);
  // The cap: a rounded lip over the front.
  g.fillStyle = vgrad(g, y0, y0 + 5, [[0, rgb(EN[4])], [0.4, rgb(EN[3])], [1, rgb(EN[1])]]);
  g.beginPath();
  g.roundRect(x - 1, y0, w + 2, 5, [2.4, 2.4, 0.8, 0.8]);
  g.fill();
  // The plinth.
  g.fillStyle = vgrad(g, y - 5, y, [[0, rgb(IR[2])], [1, rgb(IR[0])]]);
  g.fillRect(x - 0.6, y - 5, w + 1.2, 5);
  // The door: a sunken frame, rivets round it.
  const dx = x + 2.6;
  const dw = w - 5.2;
  const dy = y0 + 8;
  const dh = h - 16;
  seg(g, 'rgba(0,0,0,.55)', 0.8, [[dx, dy + dh], [dx, dy], [dx + dw, dy]]);
  seg(g, 'rgba(170,190,180,.18)', 0.8, [[dx + dw, dy], [dx + dw, dy + dh], [dx, dy + dh]]);
  for (let yy = dy + 3; yy < dy + dh - 1; yy += 7) for (const xx of [dx + 1.4, dx + dw - 1.4]) ell(g, rgb(EN[4], 0.55), xx, yy, 0.55, 0.5);
  // What's on its door.
  const mid = dx + dw / 2;
  if (kind === 'gauge') gauge(g, mid, dy + 9, Math.min(7, dw * 0.32), 0.25 + r() * 0.5);
  else if (kind === 'fuse') {
    g.fillStyle = '#0b0e0d';
    g.fillRect(dx + 3, dy + 3, dw - 6, 16);
    for (let k = 0; k < 3; k++) {
      const fx = dx + 5 + k * ((dw - 10) / 3);
      g.fillStyle = hgrad(g, fx, fx + 3, [[0, '#8e8676'], [0.4, CREAM], [1, '#7a7264']]);
      g.fillRect(fx, dy + 6, 3, 10);
      for (const fy of [dy + 5, dy + 15]) {
        g.fillStyle = rgb(CU[1]);
        g.fillRect(fx - 0.4, fy, 3.8, 1.4);
      }
    }
    fillPts(g, 'rgba(255,255,255,.07)', [[dx + 3, dy + 3], [dx + 9, dy + 3], [dx + 5, dy + 19], [dx + 3, dy + 19]]);
  } else {
    // The throw lever in its slot, handle down.
    g.fillStyle = '#050606';
    g.fillRect(mid - 1, dy + 4, 2, 18);
    seg(g, rgb(IR[4]), 1.6, [[mid, dy + 16], [mid + 0.6, dy + 23]]);
    g.fillStyle = '#1a1512';
    g.beginPath();
    g.roundRect(mid - 4, dy + 22, 8, 3.4, 1.6);
    g.fill();
    seg(g, 'rgba(220,200,170,.25)', 0.5, [[mid - 3, dy + 22.5], [mid + 3, dy + 22.5]]);
  }
  // Its jewel lamps, the slow relays' blink.
  const ly = kind === 'lever' ? dy + 30 : dy + 24;
  const n = dw > 22 ? 3 : 2;
  for (let k = 0; k < n; k++) {
    const c = ['r', 'a', 'g'][Math.floor(r() * 3)];
    bezel(g, mid + (k - (n - 1) / 2) * 5, ly, lamps, c, r() < 0.5 ? 0 : 0.6 + r() * 1.4, r() * 10);
  }
  // A cloth cable out of the door's foot into the floor.
  curve(g, CORD[0], 1.4, dx + dw - 4, dy + dh - 2, dx + dw - 2, y - 3, dx + dw + 2, y - 0.6);
  // The louvres, the handle, its number plate.
  for (let k = 0; k < 3; k++) {
    const yy = dy + dh - 10 + k * 2.6;
    seg(g, 'rgba(0,0,0,.6)', 1, [[mid - 5, yy], [mid + 5, yy]]);
    seg(g, 'rgba(170,190,180,.16)', 0.5, [[mid - 5, yy + 0.9], [mid + 5, yy + 0.9]]);
  }
  g.fillStyle = rgb(IR[4]);
  g.fillRect(dx + dw - 2.6, dy + dh * 0.5, 1.2, 6);
  g.fillStyle = 'rgba(228,218,194,.7)';
  g.fillRect(dx + 2.4, dy + 2, 6, 2.6);
  g.fillStyle = 'rgba(40,34,26,.7)';
  g.fillRect(dx + 3.2, dy + 3, 4, 0.6);
}
const LAMP = { g: '130,214,110', a: '255,176,70', r: '236,84,52' };
function drawLamps(g, lamps, now, dx = 0, dy = 0) {
  for (const [x, y, c, rate, ph] of lamps) {
    const on = rate === 0 || Math.sin(now / 1000 * rate + ph * 7) > -0.3;
    g.fillStyle = `rgba(${LAMP[c]},${on ? 0.95 : 0.22})`;
    g.beginPath();
    g.arc(x + dx, y + dy, 1.05, 0, TAU);
    g.fill();
    if (on) {
      g.fillStyle = 'rgba(255,250,236,.7)';
      g.fillRect(x + dx - 0.6, y + dy - 0.6, 0.5, 0.5);
    }
  }
}

// ---------- The back wall ----------
// `H`: homeart.js's plates, girder, rivets.
export function paintServerWall(g, R, ceil, H) {
  const { x0, x1 } = R;
  const yb = R.y + 30;
  const yt = R.top - 4;
  const r = seeded(x0 + 51);
  const X0 = x0 - 30;
  const X1 = x1 + 30;
  // Dark riveted iron plate.
  H.plates(g, X0, X1, yt, yb, [[18, 17, 16], [33, 31, 29], [49, 46, 43], [76, 72, 66], [124, 118, 108]], x0 + 9, 74);
  H.girder(g, X0, X1, ceil);
  // Under the ceiling: an iron main on hangers, the copper steam line under it, the cloth cables swagged on hooks under that.
  const main = ceil + 22;
  for (let x = x0 + 40; x < x1; x += 150) {
    seg(g, rgb(IR[1]), 1.4, [[x, ceil + 14], [x, main + 12]]);
    seg(g, rgb(IR[3], 0.6), 0.6, [[x - 0.5, ceil + 14], [x - 0.5, main]]);
  }
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(X0, main + 11, X1 - X0, 5);
  pipe(g, X0, X1, main, 10, MAIN, 120);
  const steam = ceil + 38;
  pipe(g, X0, X1, steam, 6, CU, 160);
  const hook = ceil + 50;
  const hooks = [];
  for (let x = X0; x <= X1 + 90; x += 90) hooks.push(x);
  for (const x of hooks) seg(g, rgb(IR[3]), 1, [[x, steam + 6], [x, hook + 1.6]]);
  for (let k = 0; k < 3; k++) for (let i = 0; i + 1 < hooks.length; i++) sag(g, CORD[k], 1.8, hooks[i], hook + k * 1.2, hooks[i + 1], hook + k * 1.2, 5 + r() * 3);
  // The valve on the main.
  wheel(g, 2830, main + 5, 6);
  // Drops: cloth cables down into the tube cabinet's top, iron conduit down to each board over the relay cabinets.
  for (const [x, n] of [[3050, 3], [3196, 4]]) for (let k = 0; k < n; k++) {
    const xx = x + k * 3;
    curve(g, CORD[k % 3], 1.6, xx, hook + 4, xx + 4 - k * 2, (hook + TB.top) / 2, xx + (k - n / 2) * 4, TB.top - 10);
  }
  for (const x of [2912, 3436]) riser(g, x, main + 10, R.y - 160, 4, IR);
  // A conduit down each side to an iron box and its rotary switch.
  for (const x of [x0 + 34, x1 - 34]) {
    riser(g, x, main + 10, R.y - 56, 4.4, IR);
    g.fillStyle = vgrad(g, R.y - 58, R.y - 36, [[0, rgb(IR[3])], [0.1, rgb(IR[2])], [1, rgb(IR[1])]]);
    g.beginPath();
    g.roundRect(x - 7, R.y - 58, 14, 20, 2);
    g.fill();
    ell(g, '#14100c', x, R.y - 48, 3.6, 3.6);
    ell(g, '#2a221a', x - 0.4, R.y - 48.4, 2.8, 2.8);
    seg(g, CREAM, 0.9, [[x - 2.4, R.y - 48], [x + 2.4, R.y - 48]]);
    for (const [ex, ey] of [[x - 5, R.y - 56], [x + 5, R.y - 56], [x - 5, R.y - 40], [x + 5, R.y - 40]]) ell(g, rgb(IR[4], 0.6), ex, ey, 0.6, 0.6);
  }
  // The tube cabinet: an iron frame, a bezel round every tube, two knobs under each, a brass plate on top.
  const fx = TB.x - 10;
  const fw = TB.cols * TB.cw + 20;
  const fy = TB.top - 10;
  const fh = TB.bot - fy + 8;
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(fx + 2, fy + 3, fw, fh);
  // Its side, carried round from the front.
  fillPts(g, rgb(IR[0]), [[fx + fw, fy + 2], [fx + fw + 4, fy + 5], [fx + fw + 4, fy + fh + 1], [fx + fw, fy + fh]]);
  g.fillStyle = vgrad(g, fy, fy + fh, [[0, rgb(IR[4])], [0.03, rgb(IR[3])], [0.08, rgb(IR[2])], [1, rgb(IR[1])]]);
  g.beginPath();
  g.roundRect(fx, fy, fw, fh, 3);
  g.fill();
  H.rivets(g, fx + 2, fx + fw - 2, fy + 4, 12);
  H.rivets(g, fx + 2, fx + fw - 2, fy + fh - 4, 12);
  for (let c = 1; c < TB.cols; c++) seg(g, 'rgba(0,0,0,.4)', 0.8, [[TB.x + c * TB.cw, fy + 8], [TB.x + c * TB.cw, fy + fh - 8]]);
  seg(g, 'rgba(0,0,0,.4)', 0.8, [[fx + 6, TB.top + TB.ch], [fx + fw - 6, TB.top + TB.ch]]);
  for (const [x, y, w, h] of SCREENS.slice(0, TB.cols * TB.rows)) {
    g.fillStyle = '#07090b';
    g.beginPath();
    g.roundRect(x - 2.4, y - 2.4, w + 4.8, h + 4.8, 6);
    g.fill();
    tube(g, x, y, w, h);
    ring(g, rgb(IR[2]), x - 2.6, y - 2.6, w + 5.2, h + 5.2, 6, x, y, w, h);
    seg(g, 'rgba(210,200,184,.2)', 0.6, [[x, y - 2.2], [x + w, y - 2.2]]);
    for (const kx of [x + w - 10, x + w - 3]) {
      ell(g, '#0b0a09', kx, y + h + 6, 1.8, 1.8);
      ell(g, rgb(BR[1]), kx - 0.3, y + h + 5.7, 1.2, 1.2);
    }
    g.fillStyle = 'rgba(228,218,194,.5)';
    g.fillRect(x + 2, y + h + 5, 8, 1.6);
  }
  g.fillStyle = hgrad(g, TB.cx - 22, TB.cx + 22, [[0, rgb(BR[0])], [0.3, rgb(BR[2])], [1, rgb(BR[0])]]);
  g.fillRect(TB.cx - 22, fy - 7, 44, 7);
  g.fillStyle = 'rgba(40,28,10,.6)';
  g.fillRect(TB.cx - 15, fy - 4, 30, 1);
  // Over the left cabinets, the gauge board: an iron plate of six dials.
  const gb = [2862, R.y - 162, 100, 48];
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(gb[0] + 2, gb[1] + 3, gb[2], gb[3]);
  side(g, gb[0] + gb[2], gb[1], gb[3]);
  g.fillStyle = vgrad(g, gb[1], gb[1] + gb[3], [[0, rgb(IR[4])], [0.05, rgb(IR[2])], [1, rgb(IR[1])]]);
  g.beginPath();
  g.roundRect(gb[0], gb[1], gb[2], gb[3], 2.4);
  g.fill();
  H.rivets(g, gb[0] + 2, gb[0] + gb[2] - 2, gb[1] + 3.4, 12);
  for (let k = 0; k < 6; k++) gauge(g, gb[0] + 17 + (k % 3) * 33, gb[1] + 17 + Math.floor(k / 3) * 19, k < 3 ? 8 : 6, 0.2 + r() * 0.6);
  // Over the right ones, the switch board: black slate in an iron frame, four knife switches and the big throw.
  const sb = [3384, R.y - 164, 104, 52];
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(sb[0] + 2, sb[1] + 3, sb[2], sb[3]);
  side(g, sb[0] + sb[2], sb[1], sb[3]);
  g.fillStyle = vgrad(g, sb[1], sb[1] + sb[3], [[0, rgb(IR[3])], [1, rgb(IR[1])]]);
  g.beginPath();
  g.roundRect(sb[0], sb[1], sb[2], sb[3], 2.4);
  g.fill();
  g.fillStyle = vgrad(g, sb[1] + 3, sb[1] + sb[3] - 3, [[0, '#26282a'], [1, '#141516']]);
  g.fillRect(sb[0] + 3, sb[1] + 3, sb[2] - 6, sb[3] - 6);
  for (let k = 0; k < 4; k++) {
    const kx = sb[0] + 14 + k * 18;
    const top = sb[1] + 10;
    // Its jaws, the blade (up, closed, or one of them down and open), the black handle.
    for (const yy of [top, top + 26]) {
      g.fillStyle = rgb(CU[1]);
      g.fillRect(kx - 2.4, yy, 4.8, 3);
      g.fillStyle = rgb(CU[2], 0.6);
      g.fillRect(kx - 2.4, yy, 4.8, 0.8);
    }
    if (k === 2) {
      seg(g, rgb(CU[2]), 1.4, [[kx, top + 27], [kx + 9, top + 34]]);
      ell(g, '#0c0b0a', kx + 10, top + 35, 2, 1.6);
    } else {
      seg(g, rgb(CU[2]), 1.4, [[kx, top + 27], [kx, top + 1]]);
      seg(g, rgb(CU[0]), 0.5, [[kx + 0.7, top + 27], [kx + 0.7, top + 1]]);
      g.fillStyle = '#0c0b0a';
      g.beginPath();
      g.roundRect(kx - 1.6, top - 6, 3.2, 6, 1.4);
      g.fill();
    }
  }
  seg(g, rgb(IR[4]), 2.4, [[sb[0] + sb[2] - 12, sb[1] + 26], [sb[0] + sb[2] - 12, sb[1] + 8]]);
  ell(g, '#5a1c14', sb[0] + sb[2] - 12, sb[1] + 7, 2.6, 2.6);
  g.fillStyle = rgb(IR[4]);
  g.fillRect(sb[0] + sb[2] - 16, sb[1] + 25, 8, 4);
  // The steam line's drop to the dynamo: its valve wheel and pressure gauge.
  riser(g, 3528, steam + 6, R.y - 50, 6, CU);
  for (const yy of [R.y - 200, R.y - 120]) {
    g.fillStyle = hgrad(g, 3523, 3533, [[0, rgb(CU[0])], [0.4, rgb(CU[2])], [1, rgb(CU[0])]]);
    g.fillRect(3523, yy, 10, 3);
  }
  wheel(g, 3528, R.y - 100, 7);
  seg(g, rgb(CU[1]), 1.6, [[3531, R.y - 150], [3540, R.y - 150]]);
  gauge(g, 3546, R.y - 150, 6.5, 0.62);
  // A yellow and black warning plate, the fire bell.
  g.fillStyle = '#c8a43a';
  g.fillRect(3556, R.y - 134, 18, 12);
  for (let k = 0; k < 4; k++) fillPts(g, '#16140e', [[3556 + k * 5, R.y - 122], [3559 + k * 5, R.y - 122], [3563 + k * 5, R.y - 134], [3560 + k * 5, R.y - 134]]);
  ell(g, 'rgba(0,0,0,.45)', 2817, R.y - 168, 9, 9);
  ell(g, '#5e1a12', 2816, R.y - 170, 8.4, 8.4);
  ell(g, '#8e2a1c', 2815, R.y - 171, 7, 7);
  ell(g, 'rgba(240,170,140,.3)', 2813, R.y - 173.4, 3, 2);
  ell(g, rgb(IR[3]), 2816, R.y - 170, 1.6, 1.6);
  seg(g, rgb(IR[3]), 1.6, [[2816, R.y - 160], [2816, R.y - 152]]);
  ell(g, rgb(IR[3]), 2816, R.y - 151, 2, 2);
  // Grime up from the floor, the kick plate the floor runs into.
  g.fillStyle = vgrad(g, R.y - 110, R.y, [[0, 'rgba(8,7,6,0)'], [1, 'rgba(8,7,6,.5)']]);
  g.fillRect(X0, R.y - 110, X1 - X0, 110);
  g.fillStyle = vgrad(g, R.y - 26, R.y + 30, [[0, rgb(IR[3])], [0.06, rgb(IR[2])], [0.5, rgb(IR[1])], [1, rgb(IR[0])]]);
  g.fillRect(X0, R.y - 26, X1 - X0, 56);
  seg(g, 'rgba(230,220,200,.2)', 1, [[X0, R.y - 25.4], [X1, R.y - 25.4]]);
  H.rivets(g, X0, X1, R.y - 18, 22);
  // A floor grate every few metres.
  for (let x = x0 + 120; x < x1 - 60; x += 230) {
    g.fillStyle = rgb(IR[0]);
    g.fillRect(x, R.y - 16, 30, 10);
    for (let px = x + 2; px < x + 29; px += 2.5) seg(g, rgb(IR[3]), 0.8, [[px, R.y - 15], [px, R.y - 7]]);
  }
}

// ---------- On the floor, at the back ----------
const LAMPS = new Map();
const ROWS = [
  { key: 'cr-left', x: 2878, n: 3, w: 25, h: 66, kinds: ['gauge', 'fuse', 'lever'] },
  { key: 'cr-right', x: 3392, n: 3, w: 25, h: 66, kinds: ['fuse', 'gauge', 'gauge'] },
];
const rowArt = (row) =>
  sprite(row.key, [row.x - 4, L2 - 114, row.n * row.w + 8, 118], (g) => {
    const lamps = [];
    // An iron conduit from each cabinet's cap up into the board over it.
    for (let i = 0; i < row.n; i++) riser(g, row.x + i * row.w + row.w / 2, L2 - 114, L2 - row.h, 3, IR);
    for (let i = 0; i < row.n; i++) cabinet(g, row.x + i * row.w, L2, row.w - 0.6, row.h, row.x + i * 7, lamps, row.kinds[i]);
    LAMPS.set(row.key, lamps);
  });
// The steam dynamo: a cast-iron bed, the green drum banded in brass with its cooling ribs, the pulley on its shaft, the turbine's
// casing the steam line comes down into, the terminal box and its cable up the wall.
const dynamoArt = () =>
  sprite('cr-dynamo', [3466, L2 - 62, 86, 64], (g) => {
    const y = L2;
    ell(g, 'rgba(0,0,0,.45)', 3508, y, 40, 2.6);
    // The bed.
    fillPts(g, rgb(IR[2]), [[3474, y], [3544, y], [3541, y - 8], [3477, y - 8]]);
    seg(g, rgb(IR[4], 0.5), 0.8, [[3477, y - 7.6], [3541, y - 7.6]]);
    for (const bx of [3482, 3510, 3536]) ell(g, rgb(IR[4], 0.6), bx, y - 4, 1, 0.8);
    // The drum: round, lit from above.
    const dy0 = y - 42;
    const dy1 = y - 8;
    g.fillStyle = vgrad(g, dy0, dy1, [[0, rgb(EN[1])], [0.18, rgb(EN[4])], [0.35, rgb(EN[3])], [0.75, rgb(EN[1])], [1, rgb(EN[0])]]);
    g.beginPath();
    g.roundRect(3484, dy0, 40, dy1 - dy0, 6);
    g.fill();
    for (let x = 3490; x < 3520; x += 3) seg(g, 'rgba(0,0,0,.3)', 0.7, [[x, dy0 + 6], [x, dy1 - 5]]);
    for (const bx of [3486, 3505, 3521]) {
      g.fillStyle = vgrad(g, dy0, dy1, [[0, rgb(BR[0])], [0.2, rgb(BR[2])], [0.4, rgb(BR[1])], [1, rgb(BR[0])]]);
      g.fillRect(bx - 1.4, dy0 + 0.6, 2.8, dy1 - dy0 - 1.2);
    }
    g.fillStyle = CREAM;
    g.fillRect(3494, dy0 + 14, 8, 5);
    g.fillStyle = 'rgba(40,30,20,.6)';
    g.fillRect(3495, dy0 + 15.4, 6, 0.6);
    g.fillRect(3495, dy0 + 17, 4, 0.6);
    // Its end bell, the shaft, the pulley.
    g.fillStyle = vgrad(g, dy0 + 5, dy1 - 3, [[0, rgb(IR[3])], [0.3, rgb(IR[4])], [1, rgb(IR[1])]]);
    g.beginPath();
    g.ellipse(3484, (dy0 + dy1) / 2, 6, (dy1 - dy0) / 2 - 4, 0, Math.PI * 0.5, Math.PI * 1.5);
    g.fill();
    g.fillStyle = rgb(IR[4]);
    g.fillRect(3472, (dy0 + dy1) / 2 - 1.4, 8, 2.8);
    g.fillStyle = hgrad(g, 3469, 3475, [[0, rgb(IR[1])], [0.4, rgb(IR[4])], [1, rgb(IR[1])]]);
    g.beginPath();
    g.roundRect(3469, (dy0 + dy1) / 2 - 13, 6, 26, 2.4);
    g.fill();
    seg(g, 'rgba(0,0,0,.5)', 0.8, [[3472, (dy0 + dy1) / 2 - 12], [3472, (dy0 + dy1) / 2 + 12]]);
    // The turbine's casing, under the steam line.
    g.fillStyle = vgrad(g, y - 50, dy1, [[0, rgb(IR[4])], [0.15, rgb(IR[3])], [1, rgb(IR[1])]]);
    g.beginPath();
    g.roundRect(3522, y - 50, 16, 42, [6, 6, 2, 2]);
    g.fill();
    for (const yy of [y - 40, y - 22]) seg(g, rgb(IR[4], 0.5), 0.8, [[3523, yy], [3537, yy]]);
    for (const yy of [y - 45, y - 14]) for (const xx of [3525, 3535]) ell(g, rgb(IR[4], 0.7), xx, yy, 0.7, 0.6);
    g.fillStyle = hgrad(g, 3523, 3533, [[0, rgb(CU[0])], [0.4, rgb(CU[2])], [1, rgb(CU[0])]]);
    g.fillRect(3523, y - 53, 10, 4);
    // The terminal box on top, its cable up the wall.
    g.fillStyle = vgrad(g, dy0 - 7, dy0, [[0, rgb(IR[4])], [1, rgb(IR[2])]]);
    g.fillRect(3498, dy0 - 7, 12, 7);
    curve(g, CORD[0], 1.8, 3504, dy0 - 7, 3502, dy0 - 14, 3496, y - 62);
  });
// His two consoles: steel bodies riveted at the seams, a strip of switches, dials and lamps along the front, the doors under it,
// the tube sets on top; the first one's mug and telephone, the second one's log book; the stool pulled out from the first.
const deskLamps = [];
const deskArt = () =>
  sprite('cr-desks', [2960, L2 - 62, 380, 66], (g) => {
    deskLamps.length = 0;
    for (const [a, b] of DESKS) {
      ell(g, 'rgba(0,0,0,.45)', (a + b) / 2, L2, (b - a) * 0.55, 2.6);
      const w = b - a;
      // The body, the plinth, the strip of controls, the doors.
      g.fillStyle = hgrad(g, a, b, [[0, rgb(EN[0])], [0.03, rgb(EN[3])], [0.08, rgb(EN[2])], [0.9, rgb(EN[1])], [1, rgb(EN[0])]]);
      g.fillRect(a + 1, DESK_Y + 3, w - 2, L2 - DESK_Y - 3);
      g.fillStyle = vgrad(g, L2 - 4, L2, [[0, rgb(IR[2])], [1, rgb(IR[0])]]);
      g.fillRect(a, L2 - 4, w, 4);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(a + 3, DESK_Y + 4, w - 6, 7);
      seg(g, 'rgba(170,190,180,.2)', 0.6, [[a + 3, DESK_Y + 11.3], [b - 3, DESK_Y + 11.3]]);
      for (let x = a + 8; x < b - 6; x += 9) {
        const k = Math.floor((x - a) / 9) % 5;
        if (k === 2) gauge(g, x, DESK_Y + 7.4, 3, 0.3 + ((x * 7) % 10) / 20);
        else if (k === 4) bezel(g, x, DESK_Y + 7.4, deskLamps, ['g', 'a', 'r'][Math.floor(x / 9) % 3], (x % 3) * 0.7, x);
        else {
          ell(g, rgb(IR[4]), x, DESK_Y + 8.4, 1.1, 0.9);
          seg(g, '#d8d2c4', 0.6, [[x, DESK_Y + 8.4], [x + (k % 2 ? 0.8 : -0.8), DESK_Y + 5.6]]);
        }
      }
      for (let d = 0; d < 2; d++) {
        const dx = a + 6 + d * (w / 2 - 3);
        const dw = w / 2 - 9;
        g.fillStyle = 'rgba(0,0,0,.18)';
        g.fillRect(dx, DESK_Y + 14, dw, L2 - DESK_Y - 20);
        seg(g, 'rgba(0,0,0,.6)', 0.8, [[dx, L2 - 6], [dx, DESK_Y + 14], [dx + dw, DESK_Y + 14]]);
        seg(g, 'rgba(170,190,180,.3)', 0.8, [[dx + dw, DESK_Y + 14], [dx + dw, L2 - 6], [dx, L2 - 6]]);
        g.fillStyle = rgb(BR[1]);
        g.fillRect(dx + (d ? 3 : dw - 7), DESK_Y + 17, 4, 1.2);
      }
      for (let x = a + 3; x < b - 1; x += 9) ell(g, rgb(EN[4], 0.5), x, DESK_Y + 2.4, 0.5, 0.45);
      // The top: a steel slab with a rounded front edge.
      g.fillStyle = vgrad(g, DESK_Y - 0.6, DESK_Y + 3.4, [[0, rgb(IR[4])], [0.3, rgb(IR[3])], [1, rgb(IR[1])]]);
      g.beginPath();
      g.roundRect(a - 1.6, DESK_Y - 0.6, w + 3.2, 4, 1.6);
      g.fill();
      seg(g, 'rgba(236,226,206,.3)', 0.6, [[a, DESK_Y - 0.2], [b, DESK_Y - 0.2]]);
    }
    for (const [x, y, w, h] of DESK_SCREENS) {
      setBox(g, x, y, w, h);
      tube(g, x, y, w, h);
      setRing(g, x, y, w, h);
    }
    setBox(g, ...CAT_SCREEN);
    // His mug.
    g.fillStyle = '#d8d0c0';
    g.fillRect(2978, DESK_Y - 6, 4.4, 6);
    g.strokeStyle = '#d8d0c0';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(2983.2, DESK_Y - 3, 1.6, -1.4, 1.4);
    g.stroke();
    // The telephone: a black cradle set, its cord.
    ell(g, 'rgba(0,0,0,.4)', 3088, DESK_Y, 8, 1);
    fillPts(g, '#121110', [[3081, DESK_Y], [3095, DESK_Y], [3093, DESK_Y - 5], [3083, DESK_Y - 5]]);
    ell(g, '#1c1a18', 3088, DESK_Y - 3, 2, 1.6);
    g.fillStyle = '#0c0b0a';
    g.beginPath();
    g.roundRect(3080, DESK_Y - 8.4, 16, 3, 1.4);
    g.fill();
    ell(g, '#0c0b0a', 3080.6, DESK_Y - 7.4, 2.2, 1.8);
    ell(g, '#0c0b0a', 3095.4, DESK_Y - 7.4, 2.2, 1.8);
    seg(g, 'rgba(220,200,170,.25)', 0.5, [[3082, DESK_Y - 8.2], [3094, DESK_Y - 8.2]]);
    curve(g, '#0c0b0a', 0.8, 3095, DESK_Y - 1, 3102, DESK_Y + 1, 3104, DESK_Y + 10);
    // The log book, open.
    fillPts(g, '#3a2414', [[3226, DESK_Y], [3248, DESK_Y], [3247, DESK_Y - 1.4], [3227, DESK_Y - 1.4]]);
    fillPts(g, CREAM, [[3227.6, DESK_Y - 1.4], [3237, DESK_Y - 2.2], [3237, DESK_Y - 3], [3228.4, DESK_Y - 2.4]]);
    fillPts(g, '#d4c8ae', [[3237, DESK_Y - 2.2], [3246.4, DESK_Y - 1.4], [3245.6, DESK_Y - 2.4], [3237, DESK_Y - 3]]);
    // The stool, pulled out: a round wooden seat on three splayed iron legs, a foot ring.
    const cx = 3046;
    for (const dx of [-9, 0, 9]) seg(g, rgb(IR[3]), 1.4, [[cx + dx * 0.25, L2 - 26], [cx + dx, L2 - 0.6]]);
    seg(g, rgb(IR[4]), 1, [[cx - 6, L2 - 9], [cx + 6, L2 - 9]]);
    g.fillStyle = vgrad(g, L2 - 30, L2 - 25, [[0, '#8a5a32'], [0.4, '#6a4222'], [1, '#3a2412']]);
    g.beginPath();
    g.roundRect(cx - 9, L2 - 30, 18, 5, 2.4);
    g.fill();
  });
// The cat's set's front over its live tube.
const catRing = () => sprite('cr-catring', [CAT_SCREEN[0] - 4, CAT_SCREEN[1] - 4, CAT_SCREEN[2] + 8, CAT_SCREEN[3] + 8], (g) => setRing(g, ...CAT_SCREEN));
// The cover cabinets on the floor, in place of the sandbags (the same size: you stand on them, and his camera can't see through them).
const cabArt = () =>
  sprite('cr-cab', [-20, -CAB.h - 4, 40, CAB.h + 7], (g) => {
    const lamps = [];
    cabinet(g, -CAB.w / 2, 0, CAB.w, CAB.h, 77, lamps, 'lever');
    LAMPS.set('cr-cab', lamps);
  });
export function drawServerCover(g, bags, l, right, now) {
  const c = cabArt();
  for (const b of bags) if (b > l - 40 && b < right + 40) {
    stamp(g, c, b, L2);
    drawLamps(g, LAMPS.get('cr-cab') ?? [], now, b, L2);
  }
}

// ---------- The cat ----------
// Dec 5, revamp (Adrian: the cat looked unreal, didn't draw the eye, bad face; research cat faces, how they pee, animation and
// texture). Pure white long-haired Siberian, a grump: built like the dogs (dog.js), a jointed skeleton (two-bone legs) drawn as one inked
// silhouette with smooth fur masses (his collar ruff, britches, a plume tail with a blunt tip; no tufts, his Dec 5 fur rule), cool shade
// under, warm light along his back. Face from the anatomy guides: eyes wide apart (an eye's width between them), the nose low on a
// muzzle of its own with whisker pads, whiskers in rows off them; odd eyes (copper and ice blue, common in white cats), heavy lids
// slanting to the nose. He marks the screen the way a tom sprays (vets' descriptions): sniffs it, turns, backs up to it, tail straight
// up and quivering, hindquarters raised, treading his hind feet, short squirts backward onto the glass. Then the set pops: a flash,
// sparks, he leaps away arched with his tail puffed, lands, sits and washes his paw as if nothing happened, and glares at you whenever
// you come near. Every pose, timing and colour mine, unseen.
const FUR = '#f4f1ea';
const LIT = '#fffdf8';
const SHADE = '#c6ccd6';
const FAR = '#b4bbc7';
const PINK = '#e7a0ab';
const NOSE = '#d88894';
const EYES = ['#d98a2e', '#86c0e4'];
const CAT_S = 0.72;
const SIT_X = 3262;
const LOOP = 10600;
// The screen's beats, ms into the loop: wet from the first squirt, tearing, the pop, dead, coming back on.
const WET = 4600;
const GLITCH = 5600;
const POP = 6100;
const DEAD = 8900;
const ON = 9150;

// Poses in his own frame: facing right, the desk at y 0, units about a centimetre and a half. H hip, S shoulder, paws (hind near/far,
// fore near/far), hv / fv the hock's and wrist's place from their paw, C the head's middle, a its tilt, look 0 three-quarter profile to
// 1 square to you, lid how far his lids are down, ear how flat, t0/tc the tail's start and curl, tp puffed, tq quivering, pupil 0 slit
// to 1 round.
const SIT = {
  H: [-5, -6], S: [1, -17], arch: 0, sit: 1, hn: [1, 0], hf: [3, 0], hv: [-6.5, -1.2], fn: [3, 0], ff: [5, 0], fv: [0, -2.5],
  C: [4, -23.5], a: 0.05, look: 0.55, lid: 0.42, ear: 0, tongue: 0, t0: 3.1, tc: 0.18, tp: 0, tq: 0, pupil: 0,
};
const STAND = {
  ...SIT, H: [-9, -14], S: [8, -14.5], arch: 1, sit: 0, hn: [-8, 0], hf: [-6, 0], hv: [-2.6, -5], fn: [8, 0], ff: [10, 0],
  C: [15, -22], a: 0.08, look: 0.5, t0: -2.3 + TAU, tc: 0.28,
};
const SNIFF = { ...STAND, S: [8, -12.5], C: [17, -14], a: 0.5, look: 0.05, lid: 0.2 };
const SPRAY = {
  ...STAND, H: [-9, -17.5], S: [7, -13.5], arch: -0.5, hn: [-9, 0], hf: [-7, 0], hv: [-2, -5.5], fn: [7, 0], ff: [9, 0],
  C: [13, -18], a: -0.05, look: 1, lid: 0.5, ear: 0.25, t0: -1.72 + TAU, tc: 0.01, tp: 0.15, tq: 1,
};
const STARTLE = {
  ...STAND, H: [-8, -16.5], S: [7, -16.5], arch: 5, hn: [-9, 0], hf: [-7, 0], hv: [-1.5, -5.6], fn: [9, 0], ff: [11, 0],
  C: [12, -20], a: 0.25, look: 1, lid: 0, ear: 1, t0: -1.9 + TAU, tc: 0.12, tp: 0.9, tq: 0.2, pupil: 1,
};
const GROOM = { ...SIT, fn: [6.5, -17.5], fv: [-2.2, 1.6], C: [5, -22.5], a: 0.45, look: 0.4, lid: 1, tongue: 1 };
const GLANCE = { ...SIT, look: 0.85, lid: 0.5, ear: 0.15 };
// [ms, pose, x, facing]: between two keys he eases from one to the next.
const KEYS = [
  [0, SIT, SIT_X, 1], [2400, SIT, SIT_X, 1], [2900, STAND, SIT_X + 6, 1], [3050, SNIFF, SIT_X + 6, 1], [3650, SNIFF, SIT_X + 6, 1],
  [3800, STAND, SIT_X + 6, 1], [4150, STAND, SIT_X + 7, -1], [4500, SPRAY, SIT_X + 10, -1], [6050, SPRAY, SIT_X + 10, -1],
  [6150, STARTLE, SIT_X + 9, -1], [6650, STARTLE, SIT_X - 6, -1], [6800, STAND, SIT_X - 6, -1], [7150, SIT, SIT_X - 6, -1],
  [7400, GROOM, SIT_X - 6, -1], [8700, GROOM, SIT_X - 6, -1], [8950, GLANCE, SIT_X - 6, -1], [9400, GLANCE, SIT_X - 6, -1],
  [9800, SIT, SIT_X, 1], [LOOP, SIT, SIT_X, 1],
];
const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const span = (u, a, b) => smooth((u - a) / (b - a));
const mixP = (A, B, k) => {
  const o = {};
  for (const key in A) {
    const a = A[key];
    const b = B[key];
    o[key] = Array.isArray(a) ? [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] : a + (b - a) * k;
  }
  return o;
};
const pulse = (u, a, b) => (u > a && u < b ? Math.sin((Math.PI * (u - a)) / (b - a)) : 0);
// Where he is at u ms into the loop: his pose, x, facing (1 right, -1 left, between: mid-turn), lift off the desk, squash.
function catAt(u, now) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] <= u) i++;
  const [t0, A, x0, f0] = KEYS[i];
  const [t1, B, x1, f1] = KEYS[i + 1];
  const k = smooth((u - t0) / (t1 - t0));
  const P = mixP(A, B, k);
  const x = x0 + (x1 - x0) * k;
  const f = f0 + (f1 - f0) * k;
  // The leap off the popping set: up and away, landing with a squash.
  const lift = u > 6100 && u < 6650 ? Math.sin((Math.PI * (u - 6100)) / 550) * 9 : 0;
  P.now = now;
  const squash = 1 - 0.12 * pulse(u, 6620, 6820) - 0.06 * pulse(u, 2380, 2600);
  // Live: the tail tip's flick while he sits, an ear twitching first, slow blinks, the sniff, treading while he sprays, licking.
  P.flick = Math.sin(now / 430) * 0.22 * P.sit + pulse(u, 1200, 1500) * 0.5;
  P.ear += pulse(u, 900, 1050) * 0.6 + pulse(u, 8200, 8320) * 0.5;
  if ((u > 1700 && u < 1840) || (u > 5150 && u < 5260) || (u > 9600 && u < 9720)) P.lid = 1;
  if (u > 3050 && u < 3650) P.C = [P.C[0] + Math.sin(now / 70) * 0.35, P.C[1] + Math.sin(now / 55) * 0.25];
  if (u > 4500 && u < 6050) {
    const tread = Math.sin(now / 85);
    P.hn = [P.hn[0], P.hn[1] - Math.max(0, tread) * 1.5];
    P.hf = [P.hf[0], P.hf[1] - Math.max(0, -tread) * 1.5];
  }
  if (u > 4150 && u < 4500) {
    const step = Math.sin((u - 4150) / 40);
    P.fn = [P.fn[0], P.fn[1] - Math.max(0, step) * 1.2];
    P.hf = [P.hf[0], P.hf[1] - Math.max(0, -step) * 1.2];
  }
  if (P.tongue > 0.5) {
    const lick = Math.sin(now / 170);
    P.a += lick * 0.07;
    P.fn = [P.fn[0], P.fn[1] + lick * 0.6];
  }
  return { P, x, f, lift, squash };
}

// His legs: fore from the shoulder (elbow back), hind from the hip (stifle forward, hock back); each ends on its paw's middle.
const PAW = 1.6;
function fore(S, paw, v) {
  const p = [paw[0], paw[1] - PAW];
  const w = [p[0] + v[0], p[1] + v[1]];
  const [e, end] = knee(S, w, 7, 7.5, 1);
  return [S, e, end, p];
}
function hind(H, paw, v) {
  const p = [paw[0], paw[1] - PAW];
  const k = [p[0] + v[0], p[1] + v[1]];
  const [st, end] = knee(H, k, 8, 8.5, -1);
  return [H, st, end, p];
}
function legParts(g, [a, b, c, d], R, fill) {
  return [
    [() => taper(g, a, R[0], b, R[1]), fill],
    [() => taper(g, b, R[1], c, R[2]), fill],
    [() => taper(g, c, R[2], d, R[3]), fill],
    [() => g.ellipse(d[0] + 0.7, d[1], 2.4, 1.6, 0, 0, TAU), fill],
  ];
}
const FORE_R = [3.3, 2.3, 1.9, 1.8];
const HIND_R = [5, 2.8, 1.7, 1.7];

function paintCat(g, P, side) {
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const { H, S } = P;
  const L = Math.hypot(S[0] - H[0], S[1] - H[1]);
  const ax = [(S[0] - H[0]) / L, (S[1] - H[1]) / L];
  const nx = [-ax[1], ax[0]];
  const tilt = Math.atan2(ax[1], ax[0]);
  const B = (u, v) => [H[0] + ax[0] * u + nx[0] * v, H[1] + ax[1] * u + nx[1] * v];
  const arch = P.arch;
  const body = [
    B(-6, -2), B(-3, -6), B(L * 0.35, -6.2 - arch), B(L * 0.7, -5.8 - arch * 0.6), B(L + 2, -6), B(L + 5.5, -1),
    B(L + 4.5, 5), B(L * 0.75, 6.2), B(L * 0.4, 5.8), B(0, 6.5), B(-5.5, 2.5),
  ];
  const bodyPath = () => {
    const n = body.length;
    const p = (i) => body[(i + n) % n];
    g.moveTo(...body[0]);
    for (let i = 0; i < n; i++) {
      const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
      g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    g.closePath();
  };
  // The plume: thick from the root, fullest a third along, a blunt tip; the tip's segments carry the flick and the quiver. Sitting,
  // it lies behind him along the desk (slimmer, so it rests on it), the tip curling up; standing it rises behind him. Angles run
  // past pi (up through his back, never down through the desk) as he gets up.
  const tail = [B(-5, -2.5)];
  let ta = P.t0;
  const TR = [2.6, 3.2, 3.5, 3.6, 3.5, 3.2, 2.7].map((r) => r * (1 + P.tp) * (1 - 0.25 * P.sit));
  for (let i = 0; i < 6; i++) {
    const q = P.tq ? Math.sin(P.now / 24 + i) * 0.05 * P.tq * i : 0;
    const a = ta - (i > 2 ? P.flick * (i - 2) * 0.5 : 0) + q;
    tail.push([tail[i][0] + Math.cos(a) * 3.5, tail[i][1] + Math.sin(a) * 3.5]);
    ta += P.tc;
  }
  const tailPath = (i) => () => taper(g, tail[i], TR[i], tail[i + 1], TR[i + 1]);
  const legs = {
    hn: hind(H, P.hn, P.hv), hf: hind(H, P.hf, P.hv), fn: fore(S, P.fn, P.fv), ff: fore(S, P.ff, [0, -2.5]),
  };
  // The head's frame: x toward his nose, turned by a. yaw: how far his face is turned from you.
  const ca = Math.cos(P.a), sa = Math.sin(P.a);
  const hd = (x, y) => [P.C[0] + x * ca - y * sa, P.C[1] + x * sa + y * ca];
  const yaw = (1 - P.look) * 1.15;
  const sy = Math.sin(yaw), cy = Math.cos(yaw);
  const oval = (x, y, rx, ry) => () => {
    const [px, py] = hd(x, y);
    g.ellipse(px, py, rx, ry, P.a, 0, TAU);
  };
  const cranium = oval(sy * 0.3, -0.6, 5.8, 5);
  const cheeks = oval(sy * 0.2, 2, 6.6, 3.9);
  const mx = sy * 4.4;
  const muzzle = oval(mx, 2.3, 2.5 + 0.5 * cy, 1.9);
  // Ears on the skull's top, turning with it: wide at the base, a little out, flattening sideways when he's cross or scared.
  const ears = [-1, 1].map((s) => {
    const q = s * 0.75 + yaw;
    const z = Math.cos(q);
    const ex = 5.2 * Math.sin(q) * 0.9;
    const out = Math.sign(Math.sin(q)) || s;
    const w = 2.5 * (0.5 + 0.5 * Math.max(z, 0)) + 0.6;
    const h = 5.4 * (1 - 0.35 * Math.min(1, P.ear));
    const by = -3.2;
    const tip = [ex + out * (0.8 + 2.4 * Math.min(1, P.ear)), by - h];
    return { z, out, base: [[ex - w, by + 0.8], [ex + w, by + 0.8]], tip };
  });
  const earPath = (e, k = 1) => () => {
    const [[x0, y0], [x1, y1]] = e.base;
    const mx0 = (x0 + x1) / 2;
    const p = (x, y) => hd(mx0 + (x - mx0) * k, y0 + (y - y0) * k);
    g.moveTo(...p(x0, y0));
    g.lineTo(...p(e.tip[0], e.tip[1]));
    g.lineTo(...p(x1, y1));
    g.closePath();
  };
  const neck = () => taper(g, S, 4.4, hd(-1.5, 2.5), 4);

  // His far legs, a shade back.
  group(g, [...legParts(g, legs.hf, HIND_R, FAR), ...legParts(g, legs.ff, FORE_R, FAR)]);
  const parts = [];
  for (let i = 0; i < 6; i++) parts.push([tailPath(i), FUR]);
  parts.push([bodyPath, FUR]);
  // Britches behind his thigh while he stands.
  if (P.sit < 0.5) parts.push([() => g.ellipse(...B(-3.5, 2.5), 4.6, 5.2, tilt, 0, TAU), FUR]);
  // Cool under his belly, warm along his back, a few soft runs of fur along his flank.
  parts.push([null, () => clipTo(g, bodyPath, () => {
    g.globalAlpha = 0.9;
    g.strokeStyle = SHADE;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(...B(-5, 5.5));
    g.quadraticCurveTo(...B(L * 0.5, 8.5), ...B(L + 4, 6));
    g.stroke();
    g.strokeStyle = LIT;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(...B(-3, -5));
    g.quadraticCurveTo(...B(L * 0.45, -5.6 - arch), ...B(L + 1.5, -5.2));
    g.stroke();
    g.globalAlpha = 0.45;
    g.strokeStyle = SHADE;
    g.lineWidth = 0.6;
    for (const [u, v] of [[0.25, -1.5], [0.5, 0.5], [0.72, -2.4], [0.4, 2.8]]) {
      g.beginPath();
      g.moveTo(...B(L * u + 2.4, v - 0.6));
      g.quadraticCurveTo(...B(L * u, v + 0.6), ...B(L * u - 2.6, v + 0.2));
      g.stroke();
    }
    g.globalAlpha = 1;
  })]);
  parts.push(...legParts(g, legs.hn, HIND_R, FUR));
  // Sitting, his haunch rounds over the folded thigh.
  if (P.sit > 0.05) parts.push([() => g.ellipse(H[0] + 0.5, H[1] - 0.5, 7 * P.sit, 6.2 * P.sit, tilt + 1.2, 0, TAU), FUR]);
  // His collar ruff, a soft mass down his chest.
  parts.push([() => g.ellipse(...B(L + 3.2, 1.4), 5.2, 6, tilt, 0, TAU), LIT]);
  parts.push(...legParts(g, legs.fn, FORE_R, FUR));
  parts.push([neck, FUR]);
  // Far ear first, behind the skull; the near one over it.
  for (const e of [...ears].sort((p, q) => p.z - q.z)) parts.push([earPath(e), FUR]);
  parts.push([cheeks, FUR], [cranium, FUR], [muzzle, LIT]);
  // Shade under his cheeks and round his brow, so his eyes sit in sockets.
  parts.push([null, () => clipTo(g, () => (cheeks(), cranium()), () => {
    g.fillStyle = SHADE;
    g.globalAlpha = 0.7;
    g.beginPath();
    oval(sy * 0.2, 4.6, 7, 2.2)();
    g.fill();
    g.globalAlpha = 0.35;
    for (const s of [-1, 1]) {
      const q = s * 0.68 + yaw;
      if (Math.cos(q) < 0.1) continue;
      g.beginPath();
      oval(5 * Math.sin(q) * 0.92, -1.6, 2.4, 1.3)();
      g.fill();
    }
    g.globalAlpha = 1;
  })]);
  group(g, parts);

  // The creases where a leg lies over him: the haunch's curve, the elbow behind the near foreleg.
  g.globalAlpha = 0.55;
  g.strokeStyle = SHADE;
  g.lineWidth = 0.9;
  if (P.sit > 0.5) {
    g.beginPath();
    g.ellipse(H[0] + 0.5, H[1] - 0.5, 6.2, 5.4, tilt + 1.2, -2.6, -0.6);
    g.stroke();
  }
  const [, el] = legs.fn;
  g.beginPath();
  g.moveTo(el[0] - 1.6, el[1] - 2.4);
  g.quadraticCurveTo(el[0] - 2.4, el[1] + 0.4, el[0] - 1, el[1] + 2.6);
  g.stroke();
  // Toes on the paws on the desk.
  g.globalAlpha = 0.7;
  g.strokeStyle = INK;
  g.lineWidth = 0.45;
  for (const leg of [legs.hn, legs.fn]) {
    const d = leg[3];
    if (d[1] < -PAW - 0.5) continue;
    for (const k of [1.2, 2.4]) {
      g.beginPath();
      g.moveTo(d[0] + k, d[1] + 0.1);
      g.lineTo(d[0] + k - 0.2, d[1] + 1.5);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  // Pink inside the ears you can see into, a paler lining at its edge.
  for (const e of ears) {
    if (e.z < -0.1) continue;
    g.beginPath();
    earPath(e, 0.58)();
    g.fillStyle = PINK;
    g.fill();
  }

  // His eyes: dark rims, the iris, a slit (round when scared), a catchlight; the lid's fur down over the top, lowest by the nose.
  for (const s of [-1, 1]) {
    const q = s * 0.68 + yaw;
    const z = Math.cos(q);
    if (z < 0.15) continue;
    const [ex, ey] = hd(5 * Math.sin(q) * 0.92, -0.2);
    const rx = 1.5 * Math.pow(z, 0.7) + 0.15;
    const ry = 1.35;
    const rim = () => g.ellipse(ex, ey, rx + 0.45, ry + 0.4, P.a, 0, TAU);
    g.beginPath();
    rim();
    g.fillStyle = INK;
    g.fill();
    g.beginPath();
    g.ellipse(ex, ey, rx, ry, P.a, 0, TAU);
    g.fillStyle = EYES[s * side > 0 ? 1 : 0];
    g.fill();
    g.beginPath();
    g.ellipse(ex, ey, rx * (0.28 + 0.6 * P.pupil), ry * 0.92, P.a, 0, TAU);
    g.fillStyle = INK;
    g.fill();
    g.beginPath();
    g.ellipse(ex - rx * 0.4, ey - ry * 0.45, 0.38, 0.38, 0, 0, TAU);
    g.fillStyle = '#fff';
    g.fill();
    // Inner corner: the side toward his nose.
    const inner = ex - s * rx;
    const outer = ex + s * rx;
    const li = Math.min(1, P.lid + 0.25);
    const lo = Math.max(0, P.lid - 0.05);
    const top = ey - ry - 0.5;
    const yi = top + (2 * ry + 0.5) * li;
    const yo = top + (2 * ry + 0.5) * lo;
    clipTo(g, rim, () => {
      g.fillStyle = FUR;
      g.beginPath();
      g.moveTo(outer + s * 1, top - 1);
      g.lineTo(inner - s * 1, top - 1);
      g.lineTo(inner - s * 1, yi);
      g.lineTo(outer + s * 1, yo);
      g.fill();
    });
    g.strokeStyle = INK;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(outer + s * 0.4, yo);
    g.lineTo(inner - s * 0.3, yi);
    g.stroke();
    // His brow: a dark run of fur over the eye, down toward his nose; raised when he's startled.
    const up = (1 - Math.min(1, P.lid * 1.6)) * 0.9;
    g.globalAlpha = 0.75;
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(outer + s * 0.5, top - 0.9 - up);
    g.lineTo(inner + s * 0.2, top + 0.4 - up * 0.4);
    g.stroke();
    g.globalAlpha = 1;
  }

  // The nose low on the muzzle, the line down from it, the mouth turned down at its corners; a pink tongue when he washes.
  const nw = 0.55 + 0.45 * cy;
  const [nxp, nyp] = hd(mx + sy * 2.1, 1.7);
  g.save();
  g.translate(nxp, nyp);
  g.rotate(P.a);
  g.beginPath();
  g.moveTo(-0.95 * nw, -0.45);
  g.lineTo(0.95 * nw, -0.45);
  g.quadraticCurveTo(0.6 * nw, 0.35, 0, 0.6);
  g.quadraticCurveTo(-0.6 * nw, 0.35, -0.95 * nw, -0.45);
  g.fillStyle = NOSE;
  g.fill();
  g.strokeStyle = 'rgba(90,40,50,.7)';
  g.lineWidth = 0.35;
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 0.45;
  g.beginPath();
  g.moveTo(0, 0.6);
  g.lineTo(-sy * 0.2, 1.3);
  g.quadraticCurveTo(-1 * nw, 1.3, -1.7 * nw, 1.9);
  g.moveTo(-sy * 0.2, 1.3);
  g.quadraticCurveTo(1 * nw, 1.3, 1.7 * nw, 1.9);
  g.stroke();
  if (P.tongue > 0.05) {
    g.beginPath();
    g.ellipse(0.3, 2.1, 0.8, 0.7 * P.tongue, 0, 0, TAU);
    g.fillStyle = PINK;
    g.fill();
  }
  // Whiskers: three a side in rows off the pads, white, past his outline.
  g.strokeStyle = 'rgba(236,240,246,.85)';
  g.lineWidth = 0.28;
  for (const s of [-1, 1]) {
    const reach = s > 0 ? 1 + sy * 0.4 : 1 - sy * 0.5;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.moveTo(s * 1.3 * nw, 1 + k * 0.45);
      g.quadraticCurveTo(s * (1.3 * nw + 3.5 * reach), 0.4 + k * 0.9, s * (1.3 * nw + 7 * reach), 1 + k * 1.7);
      g.stroke();
    }
  }
  g.restore();
}

const screenArt = () => sprite('cr-screen', [0, 0, CAT_SCREEN[2], CAT_SCREEN[3]], (g) => tube(g, 0, 0, CAT_SCREEN[2], CAT_SCREEN[3]));
const hashAt = (n, f) => ((Math.sin(n * 91.7 + f * 13.3) * 43758.5) % 1 + 1) % 1;
// The set: on; tearing as the wet gets in; the pop (a white flash, sparks off its corner); a line, a dot, dead with a wisp of smoke;
// back on. The wet runs down the glass, a puddle on the desk, and dries.
function drawCatScreen(g, u) {
  const [sx, sy, sw, sh] = CAT_SCREEN;
  const wet = u < WET ? 0 : u < 6000 ? (u - WET) / 1400 : u < 8000 ? 1 : u < 9600 ? 1 - (u - 8000) / 1600 : 0;
  if (u < GLITCH || u > ON) {
    stamp(g, screenArt(), sx, sy);
    if (u > ON && u < ON + 300) {
      g.fillStyle = `rgba(230,244,255,${(0.5 * (1 - span(u, ON, ON + 300))).toFixed(3)})`;
      g.fillRect(sx, sy, sw, sh);
    }
  } else if (u < POP) {
    const k = (u - GLITCH) / (POP - GLITCH);
    const f = Math.floor(u / 45);
    if (hashAt(1, f) > k * 0.7) stamp(g, screenArt(), sx, sy);
    else {
      g.fillStyle = '#05070a';
      g.fillRect(sx, sy, sw, sh);
    }
    for (let i = 0; i < 2 + k * 5; i++) {
      g.fillStyle = hashAt(i + 9, f) > 0.5 ? 'rgba(230,240,255,.6)' : 'rgba(0,0,0,.6)';
      g.fillRect(sx + (hashAt(i + 5, f) - 0.5) * 5, sy + hashAt(i + 2, f) * sh, sw, 0.8 + hashAt(i + 7, f) * 1.8);
    }
    if (hashAt(3, f) > 0.55) {
      g.fillStyle = 'rgba(255,240,120,.3)';
      g.fillRect(sx, sy + hashAt(4, f) * sh * 0.6, sw, sh * 0.3);
    }
  } else if (u < POP + 80) {
    g.fillStyle = '#f4fbff';
    g.fillRect(sx, sy, sw, sh);
  } else {
    g.fillStyle = '#05070a';
    g.fillRect(sx, sy, sw, sh);
    const k = (u - POP - 80) / 160;
    if (k < 1) {
      g.fillStyle = 'rgba(236,246,255,.9)';
      const lh = Math.max(0.6, sh * (1 - k * 2));
      const lw = k < 0.5 ? sw : sw * (1 - (k - 0.5) * 2) + 1;
      g.fillRect(sx + (sw - lw) / 2, sy + (sh - lh) / 2, lw, lh);
    } else if (u > DEAD) {
      const o = span(u, DEAD, ON);
      g.fillStyle = TUBE[1];
      g.fillRect(sx, sy + sh / 2 - (sh / 2) * o, sw, Math.max(0.8, sh * o));
      g.fillStyle = 'rgba(236,246,255,.7)';
      g.fillRect(sx, sy + sh / 2 - 0.4, sw, 0.8);
    } else {
      fillPts(g, 'rgba(255,255,255,.05)', [[sx, sy], [sx + sw * 0.5, sy], [sx + sw * 0.22, sy + sh], [sx, sy + sh]]);
      const s = (u - POP - 240) / (DEAD - POP - 240);
      for (let i = 0; i < 4; i++) {
        const v = (s * 2.2 + i / 4) % 1;
        ell(g, `rgba(214,218,224,${(0.26 * (1 - v) * (1 - s * 0.6)).toFixed(3)})`, sx + sw - 5 + Math.sin(v * 6 + i) * 2.4, sy - 2 - v * 20, 1.4 + v * 3.6, 1.2 + v * 2.8);
      }
    }
  }
  stamp(g, catRing());
  if (wet > 0) {
    // Where it hit (low on the glass's left), runs of different lengths, beads at their ends, a glint on the wet.
    const a = 0.5 * wet;
    const hx = sx + 1;
    const hy = sy + sh * 0.55;
    ell(g, `rgba(232,214,90,${(0.35 * wet).toFixed(3)})`, hx + 3, hy, 3.8, 2.4);
    for (const [dx, y0, len, w] of [[1.2, -1, 6, 0.8], [2.8, 0, 4.4, 0.6], [4.6, -0.6, 6.4, 0.7], [6.8, 0.6, 2.6, 0.5], [8.4, 0.2, 3.6, 0.45]]) {
      const run = Math.min(len, sy + sh - hy - y0) * Math.min(1, wet * 1.4);
      g.fillStyle = `rgba(232,214,90,${a.toFixed(3)})`;
      g.fillRect(hx + dx, hy + y0, w, run);
      ell(g, `rgba(240,224,110,${a.toFixed(3)})`, hx + dx + w / 2, hy + y0 + run, 0.55, 0.65);
    }
    g.fillStyle = `rgba(255,255,236,${(0.4 * wet).toFixed(3)})`;
    g.fillRect(hx + 1.6, hy - 1.6, 4.4, 0.45);
    ell(g, `rgba(220,200,80,${(0.55 * wet).toFixed(3)})`, sx - 4, DESK_Y - 0.4, 10 * Math.min(1, wet * 1.2), 1.2);
    ell(g, `rgba(255,250,220,${(0.3 * wet).toFixed(3)})`, sx - 6, DESK_Y - 0.8, 3 * Math.min(1, wet * 1.2), 0.3);
  }
  // The pop's sparks: off the set's left corner, flung out and falling, each a short streak.
  if (u > POP && u < POP + 700) {
    const t = (u - POP) / 1000;
    for (let i = 0; i < 14; i++) {
      const an = -Math.PI * (0.15 + 0.7 * hashAt(i, 3)) + (i % 2 ? 0 : Math.PI * 0.85 * hashAt(i, 7));
      const sp = 45 + 70 * hashAt(i, 5);
      const life = 0.35 + 0.35 * hashAt(i, 9);
      if (t > life) continue;
      const at = (tt) => [sx + 2 + Math.cos(an) * sp * tt, sy + sh * 0.5 + Math.sin(an) * sp * tt + 260 * tt * tt];
      const [x0, y0] = at(Math.max(0, t - 0.03));
      const [x1, y1] = at(t);
      if (y1 > DESK_Y) continue;
      g.strokeStyle = `rgba(255,252,${Math.round(236 - 90 * (t / life))},${(1 - 0.6 * (t / life)).toFixed(3)})`;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      ell(g, '#fffef4', x1, y1, 0.5, 0.5);
    }
  }
}

// The loop, every 10.6 s: he sits glaring at the set; gets up and sniffs it; turns, backs up to it and sprays; it tears and pops; he
// leaps away arched and puffed, lands, sits and washes his paw; glances back as it comes on again; turns and sits where he started.
// Near him (on his floor), he stops whatever he's doing sitting down and glares at you.
export function drawServerCat(g, now, l, right, you) {
  if (right < CAT_SCREEN[0] - 80 || l > CAT_SCREEN[0] + 60) return;
  const u = now % LOOP;
  drawCatScreen(g, u);
  const { P, x, f, lift, squash } = catAt(u, now);
  // Turning round, he faces you at the middle of it, then flips (a sliver of him side-on read as nothing).
  P.look += (1 - P.look) * (1 - Math.min(1, Math.abs(f) * 1.5));
  const near = you && Math.abs(you.y - L2) < 40 ? Math.max(0, Math.min(1, (230 - Math.abs(you.x - x)) / 90)) * P.sit : 0;
  if (near > 0) {
    P.look += (1 - P.look) * near;
    P.lid += (0.55 - P.lid) * near * (P.lid < 1 || u > 7400 ? 1 : 0);
    P.ear = Math.max(P.ear, 0.35 * near);
    P.tongue *= 1 - near;
  }
  // His shadow on the desk, smaller while he's in the air.
  ell(g, 'rgba(0,0,0,.35)', x, DESK_Y + 0.2, 10 * CAT_S * (1 - lift / 20), 1.1);
  g.save();
  g.translate(x, DESK_Y - lift);
  g.scale((f >= 0 ? 1 : -1) * (0.75 + 0.25 * Math.abs(f)) * CAT_S, CAT_S * squash);
  paintCat(g, P, f >= 0 ? 1 : -1);
  g.restore();
  // The squirts: short bursts backward from under his tail onto the glass, drops flying off where they land.
  if (u > WET && u < 6000 && (u - WET) % 420 < 260) {
    const ox = x - 14.5 * CAT_S * (f >= 0 ? 1 : -1);
    const oy = DESK_Y - 14.5 * CAT_S;
    const [sx, sy, , sh] = CAT_SCREEN;
    const hx = sx + 1;
    const hy = sy + sh * 0.55;
    const k = ((u - WET) % 420) / 260;
    const fade = Math.min(1, k * 6, (1 - k) * 4);
    curve(g, `rgba(240,224,110,${(0.9 * fade).toFixed(3)})`, 1, ox, oy, (ox + hx) / 2, oy - 1.5, hx, hy);
    curve(g, `rgba(255,255,240,${(0.7 * fade).toFixed(3)})`, 0.35, ox, oy - 0.2, (ox + hx) / 2, oy - 1.7, hx, hy - 0.2);
    for (let i = 0; i < 4; i++) {
      const v = (now / 140 + i / 4) % 1;
      ell(g, `rgba(240,224,110,${(0.85 * fade * (1 - v)).toFixed(3)})`, hx - 1 - v * 4 * hashAt(i, 2), hy - 2 * v + v * v * 9, 0.45, 0.55);
    }
  }
}
// The pop's light on the room (drawn with the other live light, 'lighter').
export function flashServers(g, now) {
  const u = now % LOOP;
  const [sx, sy, sw, sh] = CAT_SCREEN;
  if (u > POP && u < POP + 380) glow(g, '200,226,255', sx + sw / 2, sy + sh / 2, 90, 0.8 * (1 - (u - POP) / 380) ** 2, 60);
  else if (u > GLITCH && u < POP && hashAt(1, Math.floor(u / 45)) > 0.6) glow(g, '170,200,240', sx + sw / 2, sy + sh / 2, 40, 0.25, 30);
}

// The live parts at the back: the relay cabinets, the dynamo, the consoles, their lamps, the cat.
export function drawServerBack(g, l, right, now, you) {
  if (right < 2760 || l > 3600) return;
  for (const row of ROWS) {
    if (row.x + row.n * row.w < l - 20 || row.x > right + 20) continue;
    stamp(g, rowArt(row));
    drawLamps(g, LAMPS.get(row.key) ?? [], now);
  }
  stamp(g, dynamoArt());
  stamp(g, deskArt());
  drawLamps(g, deskLamps, now);
  drawServerCat(g, now, l, right, you);
}

// The light the tubes give: a soft blue-grey wash off the cabinet, a small one per set; the cat's own white light.
export function lightServers(m) {
  // A white light on the cat, so he reads white, not blue.
  glow(m, '250,250,252', SIT_X + 3, DESK_Y - 12, 34, 1, 26);
  glow(m, '255,255,255', SIT_X + 3, DESK_Y - 12, 18, 0.8, 16);
  glow(m, '160,184,210', TB.cx, TB.top + 50, 200, 0.5, 100);
  for (const [x, y, w] of DESK_SCREENS) glow(m, '160,184,210', x + w / 2, y + 8, 40, 0.4, 26);
}
export function glowServers(a) {
  glow(a, '60,100,150', TB.cx, TB.top + 50, 150, 0.12, 60);
  for (const [x, y, w] of [...DESK_SCREENS, CAT_SCREEN]) glow(a, '80,120,170', x + w / 2, y + 8, 20, 0.2, 12);
}

// Dec 7: the cat in Area 18's duct (ductrun.js) uses the same rig and poses.
export { paintCat, mixP as mixCat, SIT as CAT_SIT, STAND as CAT_STAND, SNIFF as CAT_SNIFF, STARTLE as CAT_STARTLE, GROOM as CAT_GROOM, GLANCE as CAT_GLANCE };
