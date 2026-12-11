// Area 18's engine rooms, dressed (Dec 8, Adrian: "the background really needs a whole reconstruction, too plain, no story; more light;
// texture on everything"): the painters the Drive Room (driveroom.js, film units) and the Sorting Line (sortart.js, road units) share.
// Flat painted, Areas 1-4's way, no noise. The story they tell (mine, unseen): the engine never stopped, so its dynamo still feeds a few
// caged lamps off the line shaft; William's office looks down on it, his mech's parts sketched and pinned up; Greg's bed by the engine's
// warmth; the Sorting Line's hook line carrying his mech's parts on toward the bay. Coordinates are the caller's.
import { TAU, oval, line, ink, poly, vgrad, hgrad, glow, INK } from './paint.js';
import { cone } from './hotel.js';

const BRASS = '#8a6a34';
const IRON = '#2a2c31';
const IRON_LIT = '#3a3d43';

// The wall's foot: glazed brick, a dark oxblood glaze with its sheen, a worn cream band along its top. x0..x1, top..bot.
export function dado(g, x0, x1, top, bot, r) {
  g.fillStyle = vgrad(g, top, bot, [[0, '#2c1713'], [0.6, '#201009'], [1, '#140a07']]);
  g.fillRect(x0, top, x1 - x0, bot - top);
  for (let y = top + 9, i = 0; y < bot; y += 9, i++) {
    line(g, 'rgba(0,0,0,.45)', 0.8, [[x0, y], [x1, y]]);
    for (let x = x0 + (i % 2 ? 0 : 12); x < x1; x += 24) line(g, 'rgba(0,0,0,.35)', 0.6, [[x, y], [x, y + 9]]);
  }
  // The glaze catching the light along each course, chipped here and there.
  for (let y = top + 2; y < bot; y += 9) {
    g.fillStyle = 'rgba(255,190,150,.05)';
    g.fillRect(x0, y, x1 - x0, 1.4);
  }
  for (let i = 0; i < (x1 - x0) / 30; i++) oval(g, 'rgba(90,60,46,.5)', x0 + r() * (x1 - x0), top + 4 + r() * (bot - top - 8), 2 + r() * 4, 1 + r() * 1.6);
  g.fillStyle = '#4e4334';
  g.fillRect(x0, top - 7, x1 - x0, 5);
  g.fillStyle = 'rgba(255,230,190,.12)';
  g.fillRect(x0, top - 7, x1 - x0, 1.2);
  g.fillStyle = '#120c0a';
  g.fillRect(x0, top - 2, x1 - x0, 2);
  for (let i = 0; i < (x1 - x0) / 60; i++) g.fillRect(x0 + r() * (x1 - x0), top - 7, 3 + r() * 10, 5);
}

// A tall arched window high in the wall: a deep brick reveal, the night (navy, a few stars, the far ridge), iron glazing bars, some panes
// gone dark, grime low on the glass, a stone sill, moonlight on the reveal's lit edge.
export function archWindow(g, x, w, top, bot, r) {
  const h = w / 2;
  const shape = (o) => {
    g.beginPath();
    g.moveTo(x - h - o, bot + o * 0.6);
    g.lineTo(x - h - o, top + h);
    g.arc(x, top + h, h + o, Math.PI, 0);
    g.lineTo(x + h + o, bot + o * 0.6);
    g.closePath();
  };
  shape(10);
  g.fillStyle = '#0d0907';
  g.fill();
  shape(0);
  g.fillStyle = vgrad(g, top, bot, [[0, '#1a2944'], [0.7, '#111c30'], [1, '#0a101c']]);
  g.fill();
  g.save();
  shape(0);
  g.clip();
  for (let i = 0; i < 7; i++) oval(g, 'rgba(225,232,255,.75)', x - h + r() * w, top + r() * (bot - top) * 0.55, 0.8, 0.8);
  g.fillStyle = '#0a0f19';
  g.beginPath();
  g.moveTo(x - h, bot - (bot - top) * 0.22);
  for (let k = 0; k <= 6; k++) g.lineTo(x - h + (w * k) / 6, bot - (bot - top) * (0.16 + 0.1 * r()));
  g.lineTo(x + h, bot);
  g.lineTo(x - h, bot);
  g.fill();
  // A few dark panes, a cracked one.
  const cols = 4;
  const rowH = 20;
  for (let k = 0; k < 3; k++) {
    const cx = Math.floor(r() * cols);
    const ry = Math.floor(r() * ((bot - top - h) / rowH));
    g.fillStyle = 'rgba(4,6,10,.7)';
    g.fillRect(x - h + (cx * w) / cols, bot - (ry + 1) * rowH, w / cols, rowH);
  }
  g.fillStyle = vgrad(g, bot - 46, bot, [[0, 'rgba(8,6,4,0)'], [1, 'rgba(14,10,6,.7)']]);
  g.fillRect(x - h, bot - 46, w, 46);
  g.strokeStyle = '#07080a';
  g.lineWidth = 2.4;
  g.beginPath();
  for (let k = 1; k < cols; k++) {
    g.moveTo(x - h + (w * k) / cols, bot);
    g.lineTo(x - h + (w * k) / cols, top);
  }
  for (let y = bot - rowH; y > top; y -= rowH) {
    g.moveTo(x - h, y);
    g.lineTo(x + h, y);
  }
  g.stroke();
  g.restore();
  shape(0);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.stroke();
  // Moonlight on the reveal's right side and the arch's underside.
  g.strokeStyle = 'rgba(150,175,225,.22)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, top + h, h + 5, -1.3, 0);
  g.lineTo(x + h + 5, bot);
  g.stroke();
  ink(g, '#3a342c', () => g.rect(x - h - 14, bot + 4, w + 28, 7), 1.3);
  g.fillStyle = 'rgba(255,230,190,.15)';
  g.fillRect(x - h - 14, bot + 4, w + 28, 1.2);
  // Its keystone.
  ink(g, '#2e2620', () => poly(g, [[x - 7, top - 12], [x + 7, top - 12], [x + 5, top + 2], [x - 5, top + 2]]), 1.2);
}
// The window's moonlight in a light map: a cold shaft slanting down and left from it.
export function windowLight(g, x, w, bot, len, a = 0.42) {
  g.save();
  g.translate(x, bot - 40);
  g.rotate(0.32);
  cone(g, '150,175,230', 0, 0, w * 0.45, len, w * 1.1, a);
  g.restore();
  glow(g, '150,175,230', x, bot - 50, w, a * 0.8, w * 0.9);
}

// A pipe along the points, `r` thick: dark iron, its lit top edge, flanged joints every `every` along each straight run, lagging bands.
export function pipe(g, pts, r = 6, every = 150, lag = false) {
  line(g, INK, r * 2 + 3, pts);
  line(g, lag ? '#4a4236' : '#26282d', r * 2, pts);
  line(g, lag ? 'rgba(255,230,190,.16)' : 'rgba(230,214,180,.2)', 1.3, pts.map(([x, y]) => [x, y - r * 0.55]));
  line(g, 'rgba(0,0,0,.35)', r * 0.6, pts.map(([x, y]) => [x, y + r * 0.6]));
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const L = Math.hypot(bx - ax, by - ay);
    const flat = Math.abs(by - ay) < 1;
    for (let d = every; d < L - 20; d += every) {
      const x = ax + ((bx - ax) * d) / L;
      const y = ay + ((by - ay) * d) / L;
      if (lag) {
        line(g, '#2a241c', 2, flat ? [[x, y - r], [x, y + r]] : [[x - r, y], [x + r, y]]);
        continue;
      }
      ink(g, IRON_LIT, () => (flat ? g.rect(x - 3, y - r - 3, 6, r * 2 + 6) : g.rect(x - r - 3, y - 3, r * 2 + 6, 6)), 1);
      oval(g, '#55585f', flat ? x : x - r, flat ? y - r : y, 0.9, 0.9);
    }
    // An elbow's casting at each bend.
    if (i < pts.length - 1) oval(g, IRON_LIT, bx, by, r + 2, r + 2);
  }
}
// A valve: its body on the pipe, the spindle, the handwheel (red paint worn to iron at the grips).
export function valve(g, x, y, R = 11) {
  ink(g, '#2e3035', () => g.rect(x - 7, y - 8, 14, 16), 1.2);
  line(g, '#4a4d54', 2, [[x, y - 8], [x, y - 16]]);
  const cy = y - 16 - R * 0.35;
  g.save();
  g.translate(x, cy);
  g.scale(1, 0.35);
  g.lineWidth = 3.2;
  g.strokeStyle = INK;
  g.beginPath();
  g.arc(0, 0, R, 0, TAU);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = '#7a2218';
  g.stroke();
  for (let k = 0; k < 3; k++) line(g, '#5a1a12', 1.6, [[0, 0], [Math.cos((k * TAU) / 3) * R, Math.sin((k * TAU) / 3) * R]]);
  g.restore();
  oval(g, 'rgba(255,190,150,.35)', x + R * 0.6, cy - 1, 2, 0.8);
}
// A pressure gauge: brass bezel, a cream face gone yellow, its ticks and needle; a short stem down to its pipe.
export function gauge(g, x, y, R = 9, at = 0.6) {
  line(g, '#2e3035', 3, [[x, y + R], [x, y + R + 8]]);
  oval(g, BRASS, x, y, R + 2, R + 2);
  oval(g, '#c9bb98', x, y, R, R);
  for (let k = 0; k <= 8; k++) {
    const a = Math.PI * (0.75 + (1.5 * k) / 8);
    line(g, 'rgba(30,24,16,.7)', 0.7, [[x + Math.cos(a) * R * 0.72, y + Math.sin(a) * R * 0.72], [x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92]]);
  }
  const a = Math.PI * (0.75 + 1.5 * at);
  line(g, '#7a1a14', 1.2, [[x, y], [x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8]]);
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(x, y, R + 2, 0, TAU);
  g.stroke();
  oval(g, 'rgba(255,255,255,.18)', x - R * 0.35, y - R * 0.4, R * 0.35, R * 0.18, -0.6);
}

// A caged bulkhead lamp on a wall bracket: the bracket, the dish, the cage's bars round a lit bulb.
export function cagedLamp(g, x, y) {
  ink(g, '#24262b', () => g.rect(x - 4, y - 18, 8, 10), 1.1);
  ink(g, '#2e3035', () => poly(g, [[x - 12, y - 8], [x + 12, y - 8], [x + 9, y - 3], [x - 9, y - 3]]), 1.1);
  oval(g, '#fff2c8', x, y + 4, 6, 7);
  oval(g, 'rgba(255,214,140,.55)', x, y + 4, 10, 11);
  g.strokeStyle = '#1a1b1f';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(x, y + 4, 9, Math.PI * 1.05, Math.PI * 1.95, true);
  for (const k of [-6, 0, 6]) {
    g.moveTo(x + k, y - 3);
    g.lineTo(x + k * 1.3, y + 13);
  }
  g.stroke();
}
// Its light in a light map: warm on the wall round it, a cone down to `floor`.
export function cagedLight(g, x, y, floor, a = 1) {
  glow(g, '255,200,130', x, y + 4, 70, 0.75 * a, 70);
  cone(g, '255,196,126', x, y + 8, 12, floor, 120, 0.55 * a);
  glow(g, '255,196,126', x, floor, 150, 0.45 * a, 26);
}
// A hanging lamp (an enamel shade on a chain from `top`): baked still; its beam is drawn live with hotel.js `lampBeam`.
export function hangLamp(g, x, top, y) {
  for (let k = top; k < y - 6; k += 6) oval(g, '#1a1b1f', x, k, 1.4, 2.6);
  ink(g, BRASS, () => g.rect(x - 3, y - 7, 6, 5), 0.8);
  ink(g, '#1d2a24', () => {
    g.moveTo(-20 + x, y + 10);
    g.quadraticCurveTo(-18 + x, y - 2, -4 + x, y - 3);
    g.lineTo(4 + x, y - 3);
    g.quadraticCurveTo(18 + x, y - 2, 20 + x, y + 10);
    g.closePath();
  }, 1.4);
  g.fillStyle = 'rgba(190,230,200,.16)';
  g.fillRect(x - 12, y, 5, 6);
  oval(g, '#efe6d2', x, y + 10, 19, 2.2);
  oval(g, 'rgba(255,240,200,1)', x, y + 10.5, 7, 2.4);
}
export function hangLight(g, x, y, floor, a = 1) {
  cone(g, '255,190,120', x, y + 10, 20, floor, 160, 0.8 * a);
  glow(g, '255,186,110', x, y + 40, 170, 0.35 * a, 120);
  glow(g, '255,206,150', x, floor, 170, 0.6 * a, 30);
}

// Soot up the wall over something hot, rust and water run down from a pipe or a rivet line.
export function soot(g, x, y, w, h) {
  glow(g, '0,0,0', x, y, w, 0.55, h);
}
export function streaks(g, x0, x1, y, len, n, r, rgb = '96,52,30') {
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0);
    const l = len * (0.4 + r() * 0.6);
    g.fillStyle = vgrad(g, y, y + l, [[0, `rgba(${rgb},.45)`], [1, `rgba(${rgb},0)`]]);
    g.fillRect(x, y, 1 + r() * 2.2, l);
  }
}
// Brick worth looking at: a few courses a shade lighter or darker, patched plaster, a scar where something was bolted.
export function brickLife(g, x0, x1, y0, y1, r) {
  for (let i = 0; i < (x1 - x0) / 9; i++) {
    const x = x0 + Math.floor((r() * (x1 - x0)) / 22) * 22 + (r() < 0.5 ? 11 : 0);
    const y = y0 + Math.floor((r() * (y1 - y0)) / 9) * 9;
    g.fillStyle = r() < 0.6 ? 'rgba(120,70,50,.13)' : 'rgba(0,0,0,.2)';
    g.fillRect(x + 0.6, y + 0.6, 20.8, 7.8);
  }
  for (let i = 0; i < (x1 - x0) / 700; i++) {
    const x = x0 + r() * (x1 - x0 - 80);
    const y = y0 + r() * (y1 - y0 - 60);
    const w = 40 + r() * 60;
    const h = 24 + r() * 40;
    g.fillStyle = 'rgba(70,58,48,.35)';
    g.beginPath();
    g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, r() - 0.5, 0, TAU);
    g.fill();
    for (let k = 0; k < 4; k++) oval(g, 'rgba(20,14,10,.35)', x + r() * w, y + r() * h, 2 + r() * 5, 1 + r() * 2);
  }
}

// A sheet of William's drawings pinned up: blueprint blue, white line work of a mech part (`kind` 0 arm, 1 hand, 2 leg, 3 a cutaway of
// the cockpit), a corner curling, two pins. Centre x, y; turned a little.
export function blueprint(g, x, y, w, h, kind, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  oval(g, 'rgba(0,0,0,.35)', 3, 4, w * 0.52, h * 0.52);
  g.fillStyle = '#1f3a5a';
  g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(255,255,255,.05)';
  for (let k = -w / 2 + 6; k < w / 2; k += 8) g.fillRect(k, -h / 2, 0.6, h);
  for (let k = -h / 2 + 6; k < h / 2; k += 8) g.fillRect(-w / 2, k, w, 0.6);
  g.strokeStyle = 'rgba(225,235,245,.85)';
  g.lineWidth = 1;
  g.beginPath();
  const s = Math.min(w, h) / 60;
  if (kind === 0) {
    // An arm: shoulder ring, upper arm, elbow, forearm, a claw.
    g.arc(-18 * s, -14 * s, 8 * s, 0, TAU);
    g.moveTo(-14 * s, -8 * s);
    g.lineTo(0, 4 * s);
    g.arc(2 * s, 6 * s, 4 * s, 0, TAU);
    g.moveTo(5 * s, 9 * s);
    g.lineTo(18 * s, 18 * s);
    g.moveTo(18 * s, 18 * s);
    g.lineTo(24 * s, 14 * s);
    g.moveTo(18 * s, 18 * s);
    g.lineTo(22 * s, 24 * s);
  } else if (kind === 1) {
    // A hand: palm, three jointed fingers, a thumb.
    g.rect(-12 * s, 2 * s, 20 * s, 16 * s);
    for (const fx of [-10, -3, 4]) {
      g.moveTo(fx * s, 2 * s);
      g.lineTo(fx * s, -8 * s);
      g.lineTo((fx + 1) * s, -18 * s);
      g.arc((fx + 1) * s, -8 * s, 1.6 * s, 0, TAU);
    }
    g.moveTo(8 * s, 10 * s);
    g.lineTo(18 * s, 2 * s);
  } else if (kind === 2) {
    // A leg: hip, a piston up the thigh, the knee, the shin, a broad foot.
    g.arc(0, -22 * s, 6 * s, 0, TAU);
    g.moveTo(0, -16 * s);
    g.lineTo(-4 * s, 0);
    g.arc(-4 * s, 2 * s, 4 * s, 0, TAU);
    g.moveTo(-4 * s, 6 * s);
    g.lineTo(0, 20 * s);
    g.rect(-12 * s, 20 * s, 22 * s, 5 * s);
    g.moveTo(6 * s, -18 * s);
    g.lineTo(4 * s, -2 * s);
  } else {
    // A cutaway: the hull's outline, a seat, levers, a round port.
    g.moveTo(-22 * s, 18 * s);
    g.lineTo(-24 * s, -6 * s);
    g.quadraticCurveTo(-10 * s, -26 * s, 16 * s, -14 * s);
    g.lineTo(22 * s, 18 * s);
    g.closePath();
    g.arc(8 * s, -8 * s, 5 * s, 0, TAU);
    g.moveTo(-10 * s, 14 * s);
    g.lineTo(-10 * s, 2 * s);
    g.lineTo(-2 * s, 2 * s);
    g.moveTo(4 * s, 14 * s);
    g.lineTo(10 * s, 4 * s);
  }
  g.stroke();
  // Dimension lines and a title block, no words.
  g.strokeStyle = 'rgba(225,235,245,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(-w / 2 + 5, h / 2 - 9);
  g.lineTo(w / 2 - 5, h / 2 - 9);
  g.rect(w / 2 - 20, h / 2 - 8, 16, 6);
  g.stroke();
  // The curl, the pins.
  g.fillStyle = '#16293f';
  poly(g, [[w / 2, h / 2 - 10], [w / 2, h / 2], [w / 2 - 10, h / 2]]);
  g.fill();
  oval(g, '#a01e18', -w / 2 + 4, -h / 2 + 4, 1.8, 1.8);
  oval(g, '#a01e18', w / 2 - 4, -h / 2 + 4, 1.8, 1.8);
  g.restore();
}

// ---------- Props on a floor (bottom at y): sized to the player (~36 tall, docs prop scale) ----------
// Greg's bed: a low round cushion, an old blanket over its rim, a knotted rope, his steel bowl beside it.
export function dogBed(g, x, y) {
  oval(g, 'rgba(0,0,0,.4)', x, y, 28, 4);
  ink(g, '#4a3424', () => g.ellipse(x, y - 6, 26, 8, 0, 0, TAU), 1.3);
  oval(g, '#3a2818', x, y - 8, 19, 4.5);
  ink(g, '#5e5446', () => poly(g, [[x - 26, y - 7], [x - 8, y - 13], [x + 6, y - 9], [x - 4, y - 2], [x - 22, y - 2]]), 1.1);
  line(g, 'rgba(255,240,210,.15)', 1, [[x - 22, y - 9], [x - 8, y - 12]]);
  line(g, '#8a7656', 2.4, [[x + 10, y - 8], [x + 18, y - 10], [x + 22, y - 6]]);
  oval(g, '#8a7656', x + 10, y - 8, 2.4, 2.4);
  oval(g, '#8a7656', x + 22, y - 6, 2.4, 2.4);
  ink(g, '#5a5d64', () => g.ellipse(x + 38, y - 3, 7, 3, 0, 0, TAU), 1);
  oval(g, '#2a2c31', x + 38, y - 4, 5, 1.6);
  oval(g, 'rgba(255,255,255,.25)', x + 35, y - 4, 1.6, 0.7);
}
// A steel toolbox, its lid's handle, a spanner left across it.
export function toolbox(g, x, y) {
  oval(g, 'rgba(0,0,0,.4)', x, y, 18, 3);
  ink(g, '#6a1c16', () => g.rect(x - 16, y - 12, 32, 12), 1.2);
  ink(g, '#5a1610', () => g.rect(x - 17, y - 15, 34, 4), 1.1);
  line(g, '#2a2c31', 2, [[x - 5, y - 15], [x - 5, y - 19], [x + 5, y - 19], [x + 5, y - 15]]);
  g.fillStyle = 'rgba(255,200,170,.16)';
  g.fillRect(x - 16, y - 12, 32, 1.4);
  line(g, '#8a8f98', 2, [[x - 12, y - 16], [x + 10, y - 17]]);
  oval(g, '#8a8f98', x + 11, y - 17, 2.6, 2.6);
  line(g, 'rgba(0,0,0,.4)', 0.8, [[x - 16, y - 6], [x + 16, y - 6]]);
}
// An oil can with its long spout, a dark puddle under it.
export function oilCan(g, x, y) {
  oval(g, 'rgba(10,8,4,.55)', x + 4, y, 14, 2.6);
  oval(g, 'rgba(120,110,140,.12)', x + 2, y - 0.5, 6, 1);
  ink(g, '#3a3d43', () => g.ellipse(x, y - 5, 7, 5, 0, 0, TAU), 1.1);
  line(g, '#3a3d43', 1.6, [[x + 3, y - 9], [x + 13, y - 18]]);
  line(g, INK, 0.8, [[x + 3, y - 10], [x + 13, y - 19]]);
  oval(g, 'rgba(255,255,255,.2)', x - 3, y - 7, 1.6, 0.8);
}
// A coal scuttle heaped, a shovel leant on it.
export function scuttle(g, x, y) {
  oval(g, 'rgba(0,0,0,.4)', x, y, 16, 3);
  ink(g, '#24262b', () => poly(g, [[x - 13, y], [x + 13, y], [x + 15, y - 14], [x - 11, y - 16]]), 1.2);
  for (let k = 0; k < 7; k++) oval(g, k % 2 ? '#101012' : '#1c1c20', x - 9 + k * 3.2, y - 16 - Math.sin(k) * 2.5, 3, 2.4);
  line(g, '#5a4430', 2.2, [[x + 8, y - 4], [x + 24, y - 34]]);
  ink(g, '#3a3d43', () => poly(g, [[x + 4, y], [x + 12, y], [x + 11, y - 8], [x + 5, y - 7]]), 1);
}
// Crates stacked empty (the parts gone on), their slats and stencil-less boards.
export function crateStack(g, x, y, r) {
  const box = (bx, by, w, h) => {
    ink(g, '#3e2c1c', () => g.rect(bx - w / 2, by - h, w, h), 1.2);
    for (let k = by - h + 6; k < by; k += 7) line(g, 'rgba(0,0,0,.4)', 0.7, [[bx - w / 2, k], [bx + w / 2, k]]);
    line(g, '#2a1c10', 2.2, [[bx - w / 2 + 2, by - 2], [bx + w / 2 - 2, by - h + 2]]);
    g.fillStyle = 'rgba(255,220,170,.1)';
    g.fillRect(bx - w / 2, by - h, w, 1.4);
  };
  oval(g, 'rgba(0,0,0,.4)', x, y, 34, 3.5);
  box(x - 14, y, 30, 22);
  box(x + 16, y, 26, 18);
  box(x - 6 + r() * 4, y - 22, 28, 18);
}
// A bin of sorted bolts and plate offcuts.
export function partsBin(g, x, y, scrap = false) {
  oval(g, 'rgba(0,0,0,.45)', x, y, 22, 3);
  ink(g, scrap ? '#3a2a1c' : '#2e3035', () => poly(g, [[x - 20, y], [x + 20, y], [x + 22, y - 20], [x - 22, y - 20]]), 1.3);
  for (let k = 0; k < 9; k++) oval(g, k % 3 ? '#4a4d54' : '#6a6e76', x - 16 + k * 4, y - 21 - Math.abs(Math.sin(k * 1.7)) * 4, 2.4, 1.8);
  if (scrap) {
    line(g, '#5a5d64', 2, [[x - 10, y - 22], [x - 2, y - 32]]);
    ink(g, '#4a4036', () => poly(g, [[x + 4, y - 22], [x + 16, y - 28], [x + 14, y - 20]]), 0.9);
  }
  line(g, 'rgba(255,230,190,.14)', 1, [[x - 21, y - 19], [x + 21, y - 19]]);
  for (const k of [-12, 12]) oval(g, '#55585f', x + k, y - 10, 1, 1);
}

// ---------- His mech's parts on the hook line (live, small: flat fills only) ----------
// kind 0 an armour plate, 1 a finger in three joints, 2 a shoulder ring, 3 a forearm; hung from (x, y), its top at y.
export function mechPart(g, kind, x, y) {
  if (kind === 0) {
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(x - 24, y + 2);
    g.quadraticCurveTo(x, y - 6, x + 24, y + 2);
    g.lineTo(x + 20, y + 34);
    g.quadraticCurveTo(x, y + 28, x - 20, y + 34);
    g.closePath();
    g.fill();
    g.fillStyle = '#3a3d43';
    g.beginPath();
    g.moveTo(x - 22, y + 3);
    g.quadraticCurveTo(x, y - 4, x + 22, y + 3);
    g.lineTo(x + 18, y + 32);
    g.quadraticCurveTo(x, y + 26, x - 18, y + 32);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(230,214,180,.2)';
    g.fillRect(x - 18, y + 2, 36, 1.5);
    for (let k = -16; k <= 16; k += 8) {
      g.fillStyle = '#5a5d64';
      g.fillRect(x + k - 1, y + 6, 2, 2);
    }
    g.fillStyle = '#c9a24a';
    g.fillRect(x - 6, y + 14, 12, 4);
  } else if (kind === 1) {
    for (let k = 0; k < 3; k++) {
      g.fillStyle = INK;
      g.fillRect(x - 7, y + k * 15 - 1, 14, 15);
      g.fillStyle = k === 2 ? '#2e3035' : '#3a3d43';
      g.fillRect(x - 6, y + k * 15, 12, 13);
      g.fillStyle = '#5a5d64';
      g.fillRect(x - 2, y + k * 15 + 11, 4, 4);
    }
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(x - 6, y + 45);
    g.lineTo(x + 6, y + 45);
    g.lineTo(x, y + 54);
    g.fill();
  } else if (kind === 2) {
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.beginPath();
    g.arc(x, y + 22, 18, 0, TAU);
    g.stroke();
    g.lineWidth = 6.5;
    g.strokeStyle = '#3a3d43';
    g.stroke();
    g.lineWidth = 1.2;
    g.strokeStyle = 'rgba(230,214,180,.22)';
    g.beginPath();
    g.arc(x, y + 22, 20, -2.6, -0.6);
    g.stroke();
  } else {
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(x - 12, y);
    g.lineTo(x + 12, y);
    g.lineTo(x + 8, y + 50);
    g.lineTo(x - 8, y + 50);
    g.closePath();
    g.fill();
    g.fillStyle = '#34373d';
    g.beginPath();
    g.moveTo(x - 10, y + 1);
    g.lineTo(x + 10, y + 1);
    g.lineTo(x + 7, y + 48);
    g.lineTo(x - 7, y + 48);
    g.closePath();
    g.fill();
    g.fillStyle = '#5a5d64';
    g.fillRect(x - 7, y + 14, 14, 3);
    g.fillRect(x - 6, y + 32, 12, 3);
    g.fillStyle = 'rgba(230,214,180,.18)';
    g.fillRect(x + 5, y + 2, 1.5, 44);
  }
}
// The hook line: its rail from x0 to x1 at y, trolleys every `gap` going right at `v` px a second, every other hook with a part.
export function hookLine(g, x0, x1, y, now, vis, gap = 170, v = 22) {
  g.fillStyle = INK;
  g.fillRect(x0, y - 5, x1 - x0, 9);
  g.fillStyle = '#2e3035';
  g.fillRect(x0, y - 4, x1 - x0, 6);
  g.fillStyle = 'rgba(230,214,180,.18)';
  g.fillRect(x0, y - 4, x1 - x0, 1.2);
  const off = ((now / 1000) * v) % gap;
  for (let x = x0 - gap + off, n = Math.floor((now / 1000) * v / gap); x < x1; x += gap, n--) {
    if (x < x0 || x < vis.l - 80 || x > vis.r + 80) continue;
    const i = ((n % 8) + 8) % 8;
    g.fillStyle = '#3a3d43';
    g.fillRect(x - 8, y - 9, 16, 6);
    g.fillStyle = INK;
    g.fillRect(x - 1, y + 2, 2, 24);
    g.strokeStyle = '#5a5d64';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x - 3, y + 28, 4, -0.2, Math.PI * 0.95);
    g.stroke();
    if (i % 2 === 0) mechPart(g, (i / 2) % 4, x, y + 32);
  }
}
