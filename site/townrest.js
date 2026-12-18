// What stands in Lantern Row's two open lots (Dec 17, the whole-road revamp; mine, unseen by Adrian): by the Lantern Gate a tea rest under
// a big paper umbrella (it was a striped tent that read as a circus), and at the dark end, under the cherry, a wayside shrine with three
// candles somebody lit (it was a half-struck tent, all stripes). Feet at 0.
import { INK, outlined, sprite, stamp } from './heroes.js';
import { seeded, glow } from './paint.js';
import { pinePad } from './towntrees.js';

const TAU = Math.PI * 2;
const WOOD = ['#5a3f2a', '#36241a', '#190f0a'];
const CANDLES = [-25, 8, 26];
const vf = (g, y0, y1, ...c) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((v, i) => f.addColorStop(i / (c.length - 1), v));
  return f;
};
const hf = (g, x0, x1, ...c) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((v, i) => f.addColorStop(i / (c.length - 1), v));
  return f;
};
const ell = (g, c, x, y, rx, ry) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
};
const path = (g, ...p) => p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));

const teaSprite = () =>
  sprite('trest', [-124, -182, 248, 188], (g) => {
    const r = seeded(515);
    ell(g, 'rgba(6,8,14,.34)', -2, 1, 96, 5);
    // The folding screen at the back: four leaves of old gold, each turned a little, a pine branch painted across them.
    for (let k = 0; k < 4; k++) {
      const [x0, x1] = [-64 + k * 32, -32 + k * 32];
      const [a, b] = k % 2 ? [-74, -79] : [-79, -74];
      outlined(g, '#1c110c', () => {
        path(g, [x0, a], [x1, b], [x1, -4], [x0, k % 2 ? -8 : -1]);
        g.closePath();
      }, 1.4);
      g.fillStyle = k % 2 ? hf(g, x0, x1, '#6d5228', '#a07a3c') : hf(g, x0, x1, '#b48c48', '#8a6832');
      g.beginPath();
      path(g, [x0 + 2.4, a + 3], [x1 - 2.4, b + 3], [x1 - 2.4, -8], [x0 + 2.4, -8]);
      g.fill();
      // The squares the gold was laid in, barely there.
      g.strokeStyle = 'rgba(60,38,14,.22)';
      g.lineWidth = 0.6;
      for (let y = -64; y < -10; y += 13) {
        g.beginPath();
        g.moveTo(x0 + 3, y + (r() - 0.5));
        g.lineTo(x1 - 3, y + (r() - 0.5) * 2);
        g.stroke();
      }
    }
    g.strokeStyle = '#3a2616';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-60, -34);
    g.bezierCurveTo(-30, -62, -4, -42, 20, -58);
    g.quadraticCurveTo(38, -68, 58, -60);
    g.stroke();
    g.lineCap = 'butt';
    for (const [x, y, w] of [[-38, -56, 30], [-6, -54, 26], [24, -64, 30], [46, -62, 20], [-18, -38, 22]]) pinePad(g, r, x, y, w, ['#1c2c1c', '#34502c', '#587a40', '#7e9a58']);
    // The umbrella's bamboo pole in its stone foot.
    outlined(g, vf(g, -8, 0, '#6a6c70', '#34363c'), () => g.roundRect(-16, -8, 22, 8, 2), 1.1);
    outlined(g, hf(g, -8, -2, '#7a5c34', '#c09a5c', '#6a4c28'), () => g.rect(-7.5, -150, 5, 143), 1);
    g.fillStyle = 'rgba(40,24,10,.6)';
    for (const y of [-128, -96, -62, -30]) g.fillRect(-7.5, y, 5, 1.2);
    // The canopy from a little above: ribs from the crown to a rim that bows toward you, oiled paper between them, a cream ring.
    const N = 18;
    const rim = (k) => {
      const a = Math.PI * (k / N);
      return [-5 - Math.cos(a) * 92, -122 + Math.sin(a) * 13 + (k % 2 ? 0 : 1.6)];
    };
    const top = [-5, -164];
    const bow = ([x, y], u) => [top[0] + (x - top[0]) * u, top[1] + (y - top[1]) * u ** 1.5];
    const canopy = () => {
      g.moveTo(...rim(0));
      for (let u = 0.9; u > 0; u -= 0.1) g.lineTo(...bow(rim(0), u));
      g.lineTo(...top);
      for (let u = 0.1; u < 1; u += 0.1) g.lineTo(...bow(rim(N), u));
      for (let k = N; k >= 0; k--) g.lineTo(...rim(k));
      g.closePath();
    };
    outlined(g, hf(g, -97, 87, '#5c1a12', '#9c3020', '#c24a30', '#a83a26'), canopy, 1.6);
    g.save();
    g.beginPath();
    canopy();
    g.clip();
    for (let k = 0; k < N; k++) {
      const [a, b] = [rim(k), rim(k + 1)];
      g.fillStyle = k % 2 ? 'rgba(255,190,130,.07)' : 'rgba(30,6,6,.13)';
      g.beginPath();
      g.moveTo(...top);
      for (let u = 0.1; u <= 1.01; u += 0.1) g.lineTo(...bow(a, u));
      for (let u = 1; u > 0; u -= 0.1) g.lineTo(...bow(b, u));
      g.fill();
    }
    const ring = (u, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let k = 0; k <= N; k++) g.lineTo(...bow(rim(k), u));
      g.stroke();
    };
    ring(0.64, 4, 'rgba(238,220,180,.62)');
    ring(0.72, 1, 'rgba(238,220,180,.5)');
    ring(0.96, 2.4, 'rgba(34,8,8,.5)');
    for (let k = 0; k <= N; k++) {
      g.strokeStyle = 'rgba(40,10,8,.55)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(...top);
      for (let u = 0.1; u <= 1.01; u += 0.1) g.lineTo(...bow(rim(k), u));
      g.stroke();
    }
    // The lamp under it comes through the paper low on the left.
    const lit = g.createRadialGradient(-60, -116, 4, -60, -116, 80);
    lit.addColorStop(0, 'rgba(255,190,110,.3)');
    lit.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = lit;
    g.fillRect(-100, -170, 200, 70);
    g.restore();
    outlined(g, '#1a100c', () => {
      path(g, [-11, -160], [-8, -170], [-2, -170], [1, -160]);
      g.closePath();
    }, 1);
    outlined(g, '#c9a24a', () => g.arc(-5, -171.5, 2, 0, TAU), 0.7);
    // The bench: its red felt from above, the fall of it in front, its legs.
    for (const x of [-52, 44]) outlined(g, vf(g, -14, 0, WOOD[0], WOOD[2]), () => g.rect(x, -14, 6, 14), 1.1);
    outlined(g, vf(g, -28, -19, '#7e261a', '#b23c28'), () => {
      path(g, [-56, -28], [54, -28], [62, -19], [-64, -19]);
      g.closePath();
    }, 1.4);
    outlined(g, vf(g, -19, -7, '#a03222', '#641a12'), () => {
      g.moveTo(-64, -19);
      g.lineTo(62, -19);
      g.lineTo(62, -8);
      for (let x = 62; x > -64; x -= 14) g.quadraticCurveTo(x - 7, -5.6, x - 14, -8);
      g.closePath();
    }, 1.4);
    g.fillStyle = 'rgba(30,6,6,.28)';
    for (let x = -52; x < 60; x += 14) g.fillRect(x, -18, 2.2, 10);
    g.fillStyle = 'rgba(255,214,170,.3)';
    g.fillRect(-63, -19.4, 124, 1);
    // On it: a cushion, a lacquer tray with two bowls and three dumplings.
    outlined(g, vf(g, -30, -24, '#3a5484', '#1e2c4c'), () => g.roundRect(-46, -29.6, 30, 6.4, 3), 1);
    outlined(g, '#1a0f0c', () => g.roundRect(8, -27, 38, 4.4, 1.4), 1);
    g.fillStyle = 'rgba(200,60,40,.7)';
    g.fillRect(10, -26.4, 34, 1);
    for (const [x, c] of [[15, '#5a6a4e'], [26, '#7a6a5a']]) {
      outlined(g, vf(g, -33, -26, c, '#2a2a24'), () => {
        g.moveTo(x - 4, -33);
        g.lineTo(x + 4, -33);
        g.quadraticCurveTo(x + 3.6, -26.6, x, -26.6);
        g.quadraticCurveTo(x - 3.6, -26.6, x - 4, -33);
      }, 0.9);
      ell(g, '#8aa050', x, -33, 3.2, 0.9);
    }
    for (const [x, c] of [[34, '#e6a2a4'], [38, '#f0e8d4'], [42, '#94aa6a']]) outlined(g, c, () => g.arc(x, -29.4, 2.2, 0, TAU), 0.7);
    // The brazier and its kettle.
    outlined(g, vf(g, -22, -2, '#4a4644', '#1a1817'), () => {
      g.moveTo(72, -22);
      g.lineTo(100, -22);
      g.quadraticCurveTo(102, -6, 95, -3);
      g.lineTo(77, -3);
      g.quadraticCurveTo(70, -6, 72, -22);
    }, 1.4);
    for (const x of [78, 94]) outlined(g, '#1a1817', () => g.rect(x - 2, -4, 4, 4), 0.8);
    ell(g, '#ff9a4a', 86, -12, 5, 2.6);
    ell(g, '#ffe0a0', 86, -12, 2.6, 1.2);
    g.strokeStyle = '#1a1817';
    g.lineWidth = 1;
    for (const x of [83, 86, 89]) {
      g.beginPath();
      g.moveTo(x, -15);
      g.lineTo(x, -9);
      g.stroke();
    }
    outlined(g, vf(g, -40, -22, '#5c5854', '#262322'), () => {
      g.moveTo(75, -24);
      g.quadraticCurveTo(73, -38, 86, -38);
      g.quadraticCurveTo(99, -38, 97, -24);
      g.closePath();
    }, 1.4);
    outlined(g, '#3a3634', () => g.ellipse(86, -38, 5.5, 1.8, 0, 0, TAU), 0.9);
    outlined(g, '#c9a24a', () => g.arc(86, -41, 1.7, 0, TAU), 0.7);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(86, -36, 12, Math.PI * 1.12, Math.PI * 1.88);
    g.stroke();
    g.strokeStyle = '#6a6460';
    g.lineWidth = 1.4;
    g.stroke();
    ell(g, 'rgba(230,220,200,.22)', 92, -32, 1.6, 4.4);
    // The standing paper lamp.
    outlined(g, vf(g, -4, 0, WOOD[0], WOOD[2]), () => g.rect(-100, -4, 24, 4), 1.1);
    outlined(g, vf(g, -50, -8, '#fff0c4', '#f8ce84', '#e0a052'), () => g.rect(-97, -50, 18, 42), 1.5);
    g.fillStyle = '#2a1a10';
    for (const y of [-40, -28, -17]) g.fillRect(-97, y, 18, 1);
    g.fillRect(-88.5, -50, 1, 42);
    outlined(g, WOOD[1], () => g.rect(-99, -53, 22, 4), 1.1);
  });

const shrineSprite = () =>
  sprite('tshrine', [-62, -118, 124, 124], (g) => {
    const r = seeded(828);
    ell(g, 'rgba(6,8,14,.4)', 0, 1, 54, 5);
    // Two courses of old stone, each block its own, moss in the joints.
    for (const [w, y0, y1] of [[94, -10, 0], [72, -20, -10]]) {
      outlined(g, '#1a1d24', () => g.roundRect(-w / 2, y0, w, y1 - y0, 2), 1.4);
      for (let x = -w / 2; x < w / 2 - 2; ) {
        const bw = Math.min(w / 2 - x, 14 + r() * 12);
        const c = 92 + r() * 26;
        g.fillStyle = vf(g, y0, y1, `rgb(${c},${c + 4},${c + 10})`, `rgb(${c * 0.52},${c * 0.55},${c * 0.62})`);
        g.beginPath();
        g.roundRect(x + 0.8, y0 + 0.8, Math.max(1, bw - 1.6), y1 - y0 - 1.6, 1);
        g.fill();
        g.fillStyle = 'rgba(224,230,242,.3)';
        g.fillRect(x + 2, y0 + 1, Math.max(0, bw - 4), 1);
        x += bw;
      }
      for (let k = 0; k < 16; k++) ell(g, r() < 0.5 ? 'rgba(70,92,58,.75)' : 'rgba(96,116,70,.55)', -w / 2 + 2 + r() * (w - 4), y1 - 1 - r() * 2.4, 1.6 + r() * 2, 1);
    }
    // The little house: posts, a pair of lattice doors with a flame behind them, a step.
    outlined(g, vf(g, -56, -20, WOOD[1], WOOD[2]), () => g.rect(-23, -56, 46, 36), 1.5);
    outlined(g, vf(g, -52, -24, '#e8a75a', '#a05a26'), () => g.rect(-15, -51, 30, 28), 1);
    g.fillStyle = '#22140c';
    for (let x = -15; x <= 15; x += 3.75) g.fillRect(x - 0.6, -51, 1.2, 28);
    for (const y of [-44, -37, -30]) g.fillRect(-15, y, 30, 1.1);
    g.fillRect(-1.4, -51, 2.8, 28);
    for (const s of [-1, 1]) ell(g, '#c9a24a', s * 2.8, -36, 1, 1.4);
    for (const x of [-23, 18]) outlined(g, hf(g, x, x + 5, WOOD[1], WOOD[0]), () => g.rect(x, -57, 5, 37), 1.1);
    outlined(g, vf(g, -23, -19, WOOD[0], WOOD[1]), () => g.rect(-28, -23, 56, 4), 1.1);
    // Its roof from a little above: bark laid in courses, swept out over the front, the ridge with its crossed ends.
    const roof = () => {
      g.moveTo(-44, -54);
      g.quadraticCurveTo(-29, -60, -25, -84);
      g.lineTo(25, -84);
      g.quadraticCurveTo(29, -60, 44, -54);
      g.quadraticCurveTo(0, -47, -44, -54);
    };
    outlined(g, vf(g, -84, -50, '#2a2520', '#574a3c', '#8a7660'), roof, 1.6);
    g.save();
    g.beginPath();
    roof();
    g.clip();
    for (let y = -80; y < -50; y += 4) {
      g.strokeStyle = 'rgba(16,10,8,.5)';
      g.lineWidth = 0.9;
      g.beginPath();
      for (let x = -46; x <= 46; x += 4) g.lineTo(x, y + 6 - (x / 46) ** 2 * 5 + (r() - 0.5) * 1.1);
      g.stroke();
    }
    g.fillStyle = hf(g, -44, 44, 'rgba(8,10,20,.4)', 'rgba(8,10,20,0)', 'rgba(206,216,240,.16)');
    g.fillRect(-46, -86, 92, 42);
    for (let k = 0; k < 16; k++) ell(g, 'rgba(92,112,70,.5)', -38 + r() * 76, -78 + r() * 24, 1.6 + r() * 3, 1.2);
    g.restore();
    outlined(g, vf(g, -89, -82, WOOD[0], WOOD[2]), () => g.roundRect(-31, -89, 62, 6, 2), 1.4);
    g.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (const [c, w] of [[INK, 4.4], [WOOD[0], 2.2]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(s * 23, -85);
        g.lineTo(s * 31, -99);
        g.moveTo(s * 31, -85);
        g.lineTo(s * 23, -99);
        g.stroke();
      }
    }
    g.lineCap = 'butt';
    // The straw rope across its front, thick in the middle, three folded papers on it.
    for (let k = 0; k <= 30; k++) {
      const u = k / 30;
      const y = -56 + Math.sin(u * Math.PI) * 6;
      outlined(g, k % 2 ? '#c8ac70' : '#a88a50', () => g.ellipse(-26 + 52 * u, y, 1.7, 1.6 + Math.sin(u * Math.PI) * 1.9, 0.5, 0, TAU), 0.5);
    }
    for (const x of [-14, 0, 14]) {
      const y = -51 + (x ? -1 : 0);
      outlined(g, '#eae4d4', () => {
        path(g, [x - 2, y], [x + 2, y], [x + 4, y + 5], [x + 1, y + 5], [x + 3.4, y + 11], [x - 1.6, y + 11], [x - 3, y + 5.6], [x - 0.4, y + 5.6]);
        g.closePath();
      }, 0.6);
    }
    // Two stone foxes keeping it, a red bib on each.
    for (const s of [-1, 1]) {
      g.save();
      g.translate(s * 37, -10);
      g.scale(-s, 1);
      outlined(g, vf(g, -22, 0, '#b4b6ba', '#62666e'), () => {
        g.moveTo(-6, 0);
        g.quadraticCurveTo(-9, -8, -4, -12);
        path2(g, [-3, -16], [-3.6, -22], [0, -19], [3, -22.4], [3.4, -17], [8, -14], [3.4, -12.4]);
        g.quadraticCurveTo(5, -6, 5, 0);
        g.closePath();
      }, 1.2);
      outlined(g, '#9c3424', () => {
        path(g, [-3, -12.6], [4, -12.4], [4.6, -7], [0, -5.6]);
        g.closePath();
      }, 0.8);
      ell(g, '#20242c', 3, -16.4, 0.8, 0.6);
      g.restore();
    }
    // What was left for it: two white flasks, oranges; the candles are lit live.
    for (const x of [-16, 16]) {
      outlined(g, vf(g, -32, -20, '#f2eee2', '#a8a498'), () => {
        g.moveTo(x - 3.4, -20);
        g.quadraticCurveTo(x - 4.2, -26, x - 1.2, -28);
        g.lineTo(x - 1.4, -31);
        g.lineTo(x + 1.4, -31);
        g.lineTo(x + 1.2, -28);
        g.quadraticCurveTo(x + 4.2, -26, x + 3.4, -20);
        g.closePath();
      }, 0.9);
    }
    for (const [x, y] of [[-3.4, -22.4], [3.4, -22.4], [0, -26.4]]) outlined(g, '#d8813a', () => g.arc(x, y, 2.7, 0, TAU), 0.8);
    for (const x of CANDLES) outlined(g, vf(g, -17, -10, '#f6ecd0', '#b8a680'), () => g.rect(x - 1.6, -16, 3.2, 6), 0.8);
  });
const path2 = (g, ...p) => p.forEach(([x, y]) => g.lineTo(x, y));

// Their lights, for the town's one light map, and where the kettle steams.
export const REST_LIGHTS = (x, y) => [{ x: x - 88, y: y - 34, r: 130, k: 1 }, { x: x + 86, y: y - 14, r: 46, k: 0.7, color: '255,150,80' }];
export const SHRINE_LIGHTS = (x, y) => [{ x, y: y - 20, r: 150, k: 1.1, ry: 110 }, { x: x - 130, y: y - 60, r: 300, k: 0.5, ry: 150, color: '170,190,236' }];
export const REST_KETTLE = [86, -42];
export const drawTeaRest = (g, x, y) => stamp(g, teaSprite(), x, y);
export function drawShrine(g, x, y, now) {
  stamp(g, shrineSprite(), x, y);
  CANDLES.forEach((c, i) => {
    const h = 4.8 + Math.sin(now * 0.013 + i * 2.1) * 0.7 + Math.sin(now * 0.031 + i) * 0.5;
    glow(g, '255,190,110', x + c, y - 18, 18, 0.3);
    ell(g, '#ffb04e', x + c + Math.sin(now * 0.006 + i) * 0.4, y - 16 - h / 2, 1.6, h / 2 + 0.8);
    ell(g, '#fff2c8', x + c, y - 15.4 - h / 2, 0.8, h / 4);
  });
}
