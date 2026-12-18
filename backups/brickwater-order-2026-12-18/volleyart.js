// Area 14's fight at the boarded door, the picture (Dec 18; rules volley.js). Adrian's pick: the keg flying back out of the dark, only a mask
// and eyes in the hole, then her behind you, then the floor going. Mine, unseen: the hole's shape, the burning planks, the ember trail, the
// keg held up over her head, every colour and number.
import { LIVE, drawDrownKeg } from './drownart.js';
import { drawHookLine } from './fx.js';
import { sprite, stamp, stampHero } from './heroes.js';
import { TAU, clamp01, glow, mix } from './paint.js';
import { SHADE } from './sim.js';
import { LEGS } from './volley.js';

const ell = (g, c, x, y, a, b) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, TAU);
  g.fill();
};
// The hole the keg went through, on the door's own sprite (feet at 0, 0): each board broken off at its own height, [from x, to x, top, foot,
// how the top end and the foot end slant].
const BOARDS = [[-36, -22, -70, -46, 5, -4], [-22.6, -8, -92, -24, -7, 6], [-8.6, 6, -104, -13, 6, -5], [5.4, 20, -88, -19, -6, 8], [19.4, 35, -74, -40, 8, 5]];
const cut = (g, d = 0) => {
  g.beginPath();
  for (const [x0, x1, top, foot, a, b] of BOARDS) {
    const m = x0 + (x1 - x0) * (a > 0 ? 0.34 : 0.68);
    g.moveTo(x0 - d, top + a - d);
    g.lineTo(m, top - Math.abs(a) * 0.8 - d);
    g.lineTo(m + 2.4, top + 2 - d);
    g.lineTo(x1 + d, top - a * 0.4 - d);
    g.lineTo(x1 + d, foot + b + d);
    g.lineTo(m - 1, foot - 3 + d);
    g.lineTo(m - 4, foot + Math.abs(b) + d);
    g.lineTo(x0 - d, foot - b * 0.5 + d);
    g.closePath();
  }
};
export const holed = (door, box) =>
  sprite('bardoor-holed', box, (g) => {
    stamp(g, door, 0, 0);
    g.save();
    // Scorched round it, the raw wood of each broken end, then torn out.
    g.globalCompositeOperation = 'source-atop';
    glow(g, '10,5,2', 0, -58, 52, 0.85, 66);
    cut(g, 3.2);
    g.fillStyle = '#8a5c34';
    g.fill();
    cut(g, 1.5);
    g.fillStyle = '#2a170a';
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    cut(g);
    g.fill();
    g.restore();
  });

const you = { color: '#4da3ff' };
const her = (g, x, y, f, now, kit, alpha = 1) => stampHero(g, { hero: SHADE, ...you, id: 'volley', x, y, f, vx: 0, vy: 0, ground: true, t: now, gun: 0, noGun: true, alpha, kit });
function eyes(g, x, y, a) {
  for (const d of [-4.6, 4.6]) {
    glow(g, '200,232,255', x + d, y, 11, 0.6 * a);
    ell(g, `rgba(232,244,252,${0.98 * a})`, x + d, y, 2.6, 1.8);
  }
}
// What's in the hole: nothing, her eyes, or (the keg's fuse in her hands) all of her. Drawn behind the door, feet at (0, y).
export function drawInHole(g, vo, x, y, now) {
  if (!vo) return;
  const [ph, t, leg, , , , from] = vo;
  const next = LEGS[leg];
  if (from < 0 || (ph === 'blast' && leg)) return;
  const u = ph === 'wait' ? clamp01(t / Math.max(8, next.wait)) : 1;
  if (ph === 'wait') {
    // On the step inside, so her feet are behind what's left of the boards.
    her(g, 5, y - 13, -1, now, { k: 'cut', u });
    g.fillStyle = `rgba(2,3,4,${0.34 - 0.3 * u})`;
    g.fillRect(-40, y - 130, 80, 132);
    glow(g, '255,160,70', -13, y - 42, 58, 0.45);
    LIVE.push([x, y - 50, 120, '255,180,100', 0.5]);
    drawDrownKeg(g, -13, y - 40, now / 90, true);
  } else eyes(g, 2.5, y - 51, 0.85);
}
// Her pictures and the broken door, made one a frame while the keg still sits on its ledge: all at once they cost 0.1 s as it went through.
let warmed = 0;
export function warmVolley(g, door, box) {
  if (warmed > 16) return;
  const k = warmed++;
  if (!k) return void holed(door, box);
  g.save();
  g.beginPath();
  g.rect(-1e5, -1e5, 1, 1);
  g.clip();
  g.scale(1.32, 1.32);
  her(g, 0, 0, k % 2 ? 1 : -1, performance.now(), { k: 'cut', u: (k >> 1) / 8 });
  g.restore();
}
// What's left of the planks burning on the floor under the door, and the hole's rim: why you can't stand there.
const BURN = [[-86, 0.75], [-56, 1.25]];
export function drawBurning(g, x, y, now, a = 1) {
  for (const [i, [dx, k]] of BURN.entries()) {
    g.save();
    g.translate(x + dx, y);
    ell(g, 'rgba(0,0,0,.5)', 0, 0, 15 * k, 2.6);
    g.rotate(i % 2 ? 0.05 : -0.06);
    g.fillStyle = '#1c0f07';
    g.fillRect(-15 * k, -5, 30 * k, 5);
    g.fillStyle = '#6a3c1c';
    g.fillRect(-14 * k, -4.6, 28 * k, 1.4);
    g.restore();
    for (let n = 0; n < 4; n++) {
      const w = Math.sin(now / (70 + n * 13) + i * 2 + n);
      const fx = x + dx + (n - 1.5) * 6 * k;
      const h = (9 + 5 * w + [4, 13, 7, 1][n]) * k * a;
      for (const [c, s] of [['rgba(214,74,20,.85)', 1], ['rgba(255,164,50,.95)', 0.66], ['#fff0b8', 0.32]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(fx - 4.4 * s * k, y - 3);
        g.quadraticCurveTo(fx - 4 * s * k, y - 3 - h * 0.6 * s, fx + w * 2.4, y - 3 - h * s);
        g.quadraticCurveTo(fx + 4 * s * k, y - 3 - h * 0.5 * s, fx + 4.4 * s * k, y - 3);
        g.fill();
      }
    }
    glow(g, '255,140,50', x + dx, y - 10, 34 * k, 0.4 * a);
  }
  LIVE.push([x - 68, y - 16, 130, '255,150,60', 0.5 * a]);
}

// The keg, its line while you have hold of it, its trail, and her behind you. a, b: the room's last two `vo`; mix between them; at: you.
let trail = [];
let spin = 0;
let last = 0;
export function drawVolley(g, a, b, m, at, now, v) {
  const dt = Math.min(50, now - last);
  last = now;
  const [ph, t, leg, x1, y1, bx, from] = b;
  // Her, up on the ledge at your back: she comes out of the dark a beat before the keg does, and holds it over her head.
  if (from < 0 && ph !== 'dead') {
    const L = LEGS[leg];
    const here = ph === 'wait' ? clamp01((t - L.wait + 18) / 8) : 1;
    const gone = ph === 'blast' ? clamp01(1 - t / 5) : 1;
    if (L.wait < 20 || here > 0) {
      const u = ph === 'wait' ? 0.55 + 0.3 * here : ph === 'in' ? clamp01(0.85 - t / 10) : 0.4;
      glow(g, '0,0,0', bx, v.spot[2] - 30, 60, 0.5 * here * gone);
      const al = (L.wait < 20 ? 1 : here) * gone;
      her(g, bx, v.spot[2], 1, now, { k: 'cut', u }, al);
      // The keg's fire on her, and her eyes through it.
      LIVE.push([bx + 8, v.spot[2] - 44, 100, '255,176,96', 0.16 * al]);
    }
  }
  if (ph === 'blast' || ph === 'dead') return void (trail = []);
  // In the dark of the hole it's drawn behind the planks (drawInHole).
  const hidden = ph === 'wait' && (from > 0 || t < LEGS[leg].wait - 18);
  if (hidden) return void (trail = []);
  const same = a && a[0] === ph && a[2] === leg;
  const x = same ? mix(a[3], x1, m) : x1;
  const y = same ? mix(a[4], y1, m) : y1;
  const p = (leg + (ph === 'in' ? t / LEGS[leg].fly : ph === 'out' ? 0.9 : 0.5)) / LEGS.length;
  trail.push([x, y, now]);
  trail = trail.filter((q) => now - q[2] < 260);
  for (let i = 1; i < trail.length; i++) {
    const [q, w] = [trail[i - 1], trail[i]];
    const k = 1 - (now - w[2]) / 260;
    for (const [c, s] of [['255,110,30', 11], ['255,214,130', 4]]) {
      g.strokeStyle = `rgba(${c},${(0.5 * k).toFixed(3)})`;
      g.lineWidth = s * k;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(q[0], q[1]);
      g.lineTo(w[0], w[1]);
      g.stroke();
    }
  }
  if (ph === 'swing') drawHookLine(g, ['keg', x, y, 0], at);
  // Sparks off the fuse, more as it burns down.
  for (let i = 0; i < 4 + p * 8; i++) {
    const u = (now / 330 + i * 0.137) % 1;
    const d = i * 2.4;
    ell(g, `rgba(255,${200 - 90 * u},90,${(1 - u).toFixed(2)})`, x + Math.cos(d) * (10 + u * 26), y - 18 + Math.sin(d) * 9 - u * 12 + u * u * 34, 1.5 * (1 - u) + 0.4, 1.5 * (1 - u) + 0.4);
  }
  spin += dt * (ph === 'wait' ? 0.002 : ph === 'swing' ? 0.012 : 0.016 + p * 0.008) * (ph === 'out' ? from : -from);
  glow(g, '255,150,60', x, y, 46 + p * 22, 0.34 + p * 0.2);
  drawDrownKeg(g, x, y, spin, true);
  LIVE.push([x, y, 190 + p * 60, '255,170,80', 0.45 + 0.15 * Math.sin(now / 38)]);
}
