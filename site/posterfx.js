// The live air round a boss in his stance (Dec 17, Adrian: "birds got croped ... same with the rest of the characters ... add effects,
// particles, glows ... fit well on the whole area"): one canvas behind him and one in front, each bigger than his own and fading out at
// its edges, so nothing that flies is ever cut by his box. On the Play areas screen and the boss cards (bosscard.js `drawStance`,
// `air`). Every effect, count and number mine: quiet, few parts, each boss's own place. His body, his props and his size are poster.js's.
// Everything is a pure function of the time, in hero units (feet at 0,0, facing right), like his poster.
import { ANGLER, BOURBON, HANDLER, MAE, MAFIA, NINJA, POACHER, SHADE, TRAPPER } from './sim.js';
import { INK, star } from './heroes.js';
import { crow } from './ironcrow.js';
import { LEAVES, LIVE, PETALS, breathAt, paperLamp, shadowPool } from './poster.js';

const { PI, abs, sin, cos, floor } = Math;
const TAU = PI * 2;
const hash = (i, k) => abs((sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1);

// A soft round light, baked once a colour and stamped, so no gradient is made in a frame.
const glows = new Map();
function glow(g, x, y, r, rgb, a, squash = 1) {
  let c = glows.get(rgb);
  if (!c) {
    c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    const h = c.getContext('2d');
    const f = h.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [p, k] of [[0, 1], [0.25, 0.68], [0.5, 0.32], [0.75, 0.09], [1, 0]]) f.addColorStop(p, `rgba(${rgb},${k})`);
    h.fillStyle = f;
    h.fillRect(0, 0, 256, 256);
    glows.set(rgb, c);
  }
  const was = g.globalAlpha;
  g.globalAlpha = was * Math.max(0, Math.min(1, a));
  g.drawImage(c, x - r, y - r * squash, r * 2, r * 2 * squash);
  g.globalAlpha = was;
}
const breathe = (t, ms, lo, hi) => lo + (hi - lo) * (0.5 + 0.5 * sin((t / ms) * TAU));
// A flame's light: two beats that never line up.
const flicker = (t) => 0.86 + 0.09 * sin(t / 93) + 0.05 * sin(t / 41 + 1);

// n things crossing the air for ever, each on its own clock and path, a new path every pass. V is what the canvas shows (units), z one
// "stage" unit (the same size on screen for every boss, whatever his own scale). from: where they start, as fractions of V; go: how far they
// travel, as fractions of V; sway in z. paint(g, size, turn, i, u) at 0,0.
function field(g, V, t, { n, seed, life, size, from = [0, 1, 0, 1], go = [0, 0], sway = 3, alpha = 1, spin = 1 }, paint) {
  for (let i = 0; i < n; i++) {
    const r = (k) => hash(i, seed + k);
    const age = t / (life * (0.75 + r(1) * 0.5)) + r(2) * 7;
    const pass = floor(age) % 50;
    const u = age % 1;
    const p = (k) => hash(i + pass * 31, seed + k);
    const far = 0.8 + p(3) * 0.4;
    const x = V.l + V.w * (from[0] + (from[1] - from[0]) * p(4) + go[0] * u * far) + sin(u * 7 + p(5) * 6) * sway * V.z;
    const y = V.t + V.h * (from[2] + (from[3] - from[2]) * p(6) + go[1] * u * far) + cos(u * 5 + p(7) * 6) * sway * 0.4 * V.z;
    g.save();
    g.globalAlpha *= alpha * Math.min(1, sin(u * PI) * 2.2) * (0.6 + p(8) * 0.4);
    g.translate(x, y);
    paint(g, (size[0] + (size[1] - size[0]) * p(9)) * V.z, p(10) * 6 + t * 0.0011 * spin * (p(11) < 0.5 ? -1 : 1), i + pass, u);
    g.restore();
  }
}

// ---------- What flies ----------
const leafIn = (colors) => (g, s, a, i) => {
  g.rotate(a);
  // It tumbles: its width turns over as it falls.
  g.scale(1, 0.35 + 0.65 * abs(cos(a * 1.7)));
  g.fillStyle = colors[i % colors.length];
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(0, -s * 0.85, s, 0);
  g.quadraticCurveTo(0, s * 0.85, -s, 0);
  g.fill();
  g.strokeStyle = 'rgba(20,14,8,.3)';
  g.lineWidth = s * 0.1;
  g.beginPath();
  g.moveTo(-s * 0.8, 0);
  g.lineTo(s * 0.7, 0);
  g.stroke();
};
const petal = leafIn(PETALS);
const leaf = leafIn(LEAVES);
const dry = leafIn(['#b98a4e', '#8a5a2c', '#d8b06a']);
const green = leafIn(['#5c7a3c', '#7d9a4c', '#3f5c34']);
const dot = (rgb, halo = 5, a = 0.5) => (g, s) => {
  glow(g, 0, 0, s * halo, rgb, a);
  g.fillStyle = `rgb(${rgb})`;
  g.beginPath();
  g.arc(0, 0, s, 0, TAU);
  g.fill();
};
const ember = (g, s, a, i, u) => {
  dot(u < 0.45 ? '255,206,124' : '244,132,56', 7, 0.4)(g, s * (0.72 - u * 0.4));
};
const mote = dot('255,226,168', 3, 0.25);
const spore = dot('168,222,150', 6, 0.4);
const plume = (g, s, a) => {
  g.rotate(sin(a * 1.4) * 0.9 + 1.2);
  g.fillStyle = '#232833';
  g.strokeStyle = INK;
  g.lineWidth = s * 0.12;
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(-s * 0.2, -s * 0.42, s, -s * 0.05);
  g.quadraticCurveTo(-s * 0.1, s * 0.32, -s, 0);
  g.fill();
  g.stroke();
  g.strokeStyle = 'rgba(150,186,214,.5)';
  g.lineWidth = s * 0.07;
  g.beginPath();
  g.moveTo(-s * 1.25, 0.02);
  g.lineTo(s * 0.8, -s * 0.04);
  g.stroke();
};
// A playing card turning over as it falls: the oxblood back, or a cream face with one pip.
const card = (g, s, a, i) => {
  g.rotate(a * 0.6);
  const k = cos(a * 2.1);
  g.scale(0.4 + 0.6 * abs(k), 1);
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(-s * 0.74, -s * 1.02, s * 1.48, s * 2.04, s * 0.2);
  g.fill();
  g.fillStyle = k > 0 ? '#e8dcc0' : '#6b1a22';
  g.beginPath();
  g.roundRect(-s * 0.62, -s * 0.9, s * 1.24, s * 1.8, s * 0.13);
  g.fill();
  if (k > 0) {
    g.fillStyle = i % 2 ? '#a3242c' : '#1c1a1c';
    g.beginPath();
    if (i % 2) {
      g.moveTo(0, -s * 0.42);
      g.lineTo(s * 0.28, 0);
      g.lineTo(0, s * 0.42);
      g.lineTo(-s * 0.28, 0);
    } else {
      g.moveTo(0, -s * 0.42);
      g.quadraticCurveTo(s * 0.62, s * 0.12, s * 0.12, s * 0.18);
      g.lineTo(s * 0.16, s * 0.42);
      g.lineTo(-s * 0.16, s * 0.42);
      g.lineTo(-s * 0.12, s * 0.18);
      g.quadraticCurveTo(-s * 0.62, s * 0.12, 0, -s * 0.42);
    }
    g.fill();
  } else {
    g.strokeStyle = '#c9a24a';
    g.lineWidth = s * 0.08;
    g.strokeRect(-s * 0.44, -s * 0.72, s * 0.88, s * 1.44);
  }
};
// A chip of Bourbon's rock: facets lit from above.
const chip = (g, s, seed) => {
  const at = (k) => {
    const a = (k / 6) * TAU + hash(seed, k) * 0.5;
    const r = s * (0.8 + hash(seed, k + 9) * 0.35);
    return [cos(a) * r * 1.15, sin(a) * r * 0.85];
  };
  const pts = [0, 1, 2, 3, 4, 5].map(at);
  const path = (list) => {
    g.beginPath();
    list.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  path(pts);
  g.fillStyle = '#6b6658';
  g.fill();
  path([pts[3], pts[4], pts[5], [s * 0.1, -s * 0.1]]);
  g.fillStyle = '#a49c86';
  g.fill();
  path([pts[0], pts[1], pts[2], [s * 0.1, -s * 0.1]]);
  g.fillStyle = '#45423a';
  g.fill();
  path(pts);
  g.lineJoin = 'round';
  g.lineWidth = s * 0.2;
  g.strokeStyle = INK;
  g.stroke();
};
// A shower of hot sparks off x, y: a burst, a rest (that share of `every`), another; each falls, and its streak shortens as it cools.
function sparks(g, t, x, y, z, { every = 1900, on = 0.5, rest = 0.5, n = 18, dir = PI / 2, wide = 0.9, speed = 46, seed = 1 } = {}) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const age = t / every + hash(i, seed) * on;
    const u = (age % 1) / (1 - rest);
    if (u > 1) continue;
    const k = floor(age) % 40;
    const a = dir + (hash(i + k * 17, seed + 1) - 0.5) * 2 * wide;
    const v = speed * (0.4 + hash(i + k * 17, seed + 2) * 0.8) * z;
    const px = x + cos(a) * v * u;
    const py = y + sin(a) * v * u * 0.8 + 34 * z * u * u;
    const L = Math.min(u, (1 - u) * 0.09 + 0.02);
    g.strokeStyle = u < 0.3 ? `rgba(255,246,216,${1 - u})` : `rgba(255,178,72,${1 - u})`;
    g.lineWidth = (0.36 - u * 0.2) * z;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px - cos(a) * v * L, py - (sin(a) * v * 0.8 + 68 * z * u) * L);
    g.stroke();
  }
}
// Rings on wet ground.
function ripples(g, t, V, n, seed) {
  for (let i = 0; i < n; i++) {
    const age = t / (1500 + hash(i, seed) * 900) + hash(i, seed + 1);
    const u = age % 1;
    const x = V.l + V.w * (0.18 + 0.64 * hash(i + (floor(age) % 40) * 13, seed + 2));
    const y = -1 - hash(i + (floor(age) % 40) * 13, seed + 3) * 4 * V.z;
    g.strokeStyle = `rgba(206,226,232,${0.3 * (1 - u)})`;
    g.lineWidth = 0.35 * V.z;
    g.beginPath();
    g.ellipse(x, y, (1 + u * 6) * V.z, (0.3 + u * 1.5) * V.z, 0, 0, TAU);
    g.stroke();
  }
}
// A moth round a light.
function moth(g, t, x, y, i, z) {
  const a = t / (900 + i * 170) + i * 2.1;
  const mx = x + (cos(a) * (7 + i * 2.4) + sin(a * 2.7) * 2) * z;
  const my = y + (sin(a * 1.3) * (6 + i * 1.6) + cos(a * 3.1) * 1.4) * z;
  const w = 0.35 + abs(sin(t / 38 + i)) * 0.75;
  g.save();
  g.translate(mx, my);
  g.rotate(sin(a * 2) * 0.5);
  g.scale(z * 0.62, z * 0.62);
  g.fillStyle = INK;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(s * w * 0.9, -0.2, w * 1.15, 1.25, s * 0.5, 0, TAU);
    g.fill();
  }
  g.fillStyle = '#e8d6a8';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(s * w * 0.9, -0.2, w * 0.8, 0.85, s * 0.5, 0, TAU);
    g.fill();
  }
  g.restore();
}
// His own patch of shade on the floor.
const stand = (g, V, r = 24, x = 0) => glow(g, x, 0.5, r * V.z, '0,0,0', 0.75, 0.2);
// A paper lantern let go a long way off, rising slowly.
function skyLamps(g, t, V, list) {
  for (const [i, [x, s, a]] of list.entries()) {
    const u = (t / (34000 + i * 5000) + 0.18 + i * 0.31) % 1;
    const px = V.l + V.w * x + sin(t / 2600 + i * 2) * 2 * V.z;
    g.save();
    g.globalAlpha *= a * Math.min(1, sin(u * PI) * 2.4) * flicker(t + i * 500);
    paperLamp(g, px, V.t + V.h * (0.86 - u * 0.8), s * V.z, sin(t / 1800 + i) * 0.1);
    g.restore();
  }
}

// ---------- Each boss ----------
const AIR = {
  // The Boss: the Crown's lamp light, cards coming down, his cigar alive.
  [MAFIA]: {
    back(g, t, V) {
      glow(g, 2, -38, 58, '255,176,92', breathe(t, 5200, 0.15, 0.2));
      field(g, V, t, { n: 12, seed: 3, life: 11000, size: [0.35, 0.7], go: [0.06, -0.2], alpha: 0.7 }, mote);
      field(g, V, t, { n: 7, seed: 11, life: 8600, size: [2.3, 3.1], from: [0.12, 0.92, 0, 0.35], go: [-0.06, 0.6], sway: 5, alpha: 0.72 }, card);
      stand(g, V);
    },
    front(g, t, V) {
      // The cigar rides his head (his breath, his chin coming up) and draws hard as the chin comes up (poster.js LIVE).
      const [bx, by] = breathAt(t);
      // On its lit end (boss.js `smoke`'s tip, measured off the card stills; the drum's orange block just out from it is the gun's).
      const cx = 12.3 + bx + LIVE.lift * 0.7;
      const cy = -29.1 + by - LIVE.lift * 1.3;
      const puff = Math.max(0.5 + 0.5 * sin(t / 900), LIVE.lift);
      glow(g, cx, cy, 5 + puff * 2.5, '255,120,40', 0.5 + puff * 0.4);
      // One thin thread of smoke off its tip.
      g.lineCap = 'round';
      let px = cx + 0.4;
      let py = cy - 1;
      for (let i = 1; i <= 22; i++) {
        const u = i / 22;
        const x = cx + 0.4 + sin(u * 5 - t / 900) * u * 3.4 + u * 5;
        const y = cy - 1 - u * 27;
        g.strokeStyle = `rgba(214,206,194,${0.3 * (1 - u) ** 1.2})`;
        g.lineWidth = 0.5 + u * 1.8;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(x, y);
        g.stroke();
        [px, py] = [x, y];
      }
      field(g, V, t, { n: 2, seed: 29, life: 9800, size: [3.7, 4.2], from: [0.06, 0.24, 0.1, 0.4], go: [0.02, 0.55], sway: 4 }, card);
    },
  },
  // Ken: the evening wind over his Rise, dry leaves and straw on it.
  [TRAPPER]: {
    back(g, t, V) {
      glow(g, 4, -44, 56, '255,206,130', breathe(t, 6000, 0.16, 0.22));
      wind(g, t, V, 4, 'rgba(255,240,206,.34)');
      field(g, V, t, { n: 15, seed: 5, life: 6200, size: [1.1, 1.9], from: [-0.05, 0.6, 0.15, 0.85], go: [0.5, 0.1], sway: 4, spin: 2.4, alpha: 0.9 }, dry);
      field(g, V, t, { n: 14, seed: 17, life: 8000, size: [0.3, 0.6], go: [0.25, -0.08], alpha: 0.8 }, mote);
      stand(g, V);
    },
    front(g, t, V) {
      // The air the loop cuts: a pale sliver of speed running round behind its knot, just outside the rope (poster.js LIVE.rim).
      if (LIVE.rim) {
        const q0 = 0.25 + LIVE.spin;
        g.fillStyle = 'rgba(255,240,206,.32)';
        g.beginPath();
        for (let k = 0; k <= 24; k++) {
          const [x, y] = LIVE.rim(q0 - (k / 24) * 1.7, 3.4 + sin((k / 24) * PI) * 0.6);
          k ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        for (let k = 24; k >= 0; k--) {
          const [x, y] = LIVE.rim(q0 - (k / 24) * 1.7, 3.4 - sin((k / 24) * PI) * 0.6);
          g.lineTo(x, y);
        }
        g.fill();
      }
      field(g, V, t, { n: 4, seed: 23, life: 4600, size: [1.7, 2.3], from: [-0.05, 0.4, 0.55, 0.85], go: [0.65, 0.05], sway: 3, spin: 3 }, dry);
    },
  },
  // Emman: the pit's fire under him, embers going up past the trees, a leaf or two coming down.
  [POACHER]: {
    back(g, t, V) {
      glow(g, 6, -8, 56, '255,132,48', (0.26 + LIVE.roll * 0.1) * flicker(t));
      field(g, V, t, { n: 6, seed: 41, life: 9000, size: [1.2, 1.9], from: [0.1, 0.9, 0, 0.3], go: [-0.1, 0.6], sway: 5, alpha: 0.8 }, green);
      field(g, V, t, { n: 20, seed: 7, life: 4800, size: [0.35, 0.75], from: [0.12, 0.88, 0.7, 1], go: [0.05, -0.7], sway: 4 }, ember);
      stand(g, V);
    },
    front(g, t, V) {
      field(g, V, t, { n: 7, seed: 19, life: 3800, size: [0.6, 1], from: [0.15, 0.85, 0.85, 1], go: [0.04, -0.6], sway: 5 }, ember);
      // The axe rolled up out of the fire's light throws a few sparks off the floor.
      if (LIVE.roll > 0.02) field(g, { ...V, l: 14, w: 26, t: -10, h: 12 }, t, { n: 6, seed: 44, life: 1400, size: [0.4, 0.7], from: [0, 1, 0.6, 1], go: [0.1, -1.6], sway: 2, alpha: LIVE.roll }, ember);
    },
  },
  // Bourbon: the ground lets go of itself round him; chips of his floor hang in the air, his stone's green on them.
  [BOURBON]: {
    back(g, t, V) {
      glow(g, 5, -44, 60, '120,206,142', breathe(t, 4600, 0.13, 0.2));
      for (const [i, [x, y, s]] of [[50, -60, 3.4], [44, -14, 2.2], [-30, -58, 2.6], [-38, -32, 4], [-29, -13, 1.9], [33, -72, 1.9], [58, -34, 2.4], [-50, -62, 2]].entries()) {
        g.save();
        // As his stone lights (poster.js LIVE.glow) the chips are lifted a little higher and lit greener.
        g.translate(x, y + sin(t / (1300 + i * 140) + i * 1.9) * 1.8 - LIVE.glow * (2 + (i % 3)));
        g.rotate(sin(t / (2600 + i * 200) + i) * 0.22);
        glow(g, 0, s * 0.8, s * 3, '120,206,142', 0.22 + LIVE.glow * 0.25);
        chip(g, s, i);
        g.restore();
      }
      field(g, V, t, { n: 16, seed: 9, life: 8200, size: [0.35, 0.65], from: [0.08, 0.92, 0.35, 1], go: [0.03, -0.45], sway: 5 }, spore);
      stand(g, V, 30, 8);
    },
    front(g, t, V) {
      const k = breathe(t, 2800, 0.25, 0.75);
      const [bx, by] = breathAt(t);
      glow(g, 5.5 + bx, -49 + by, 9, '96,236,150', k * 0.75);
      glow(g, 23, -23.5, 9 + LIVE.glow * 7, '96,236,150', k * 0.5 + LIVE.glow * 0.45);
      if (LIVE.glow > 0.02) field(g, { ...V, l: 17, w: 14, t: -34, h: 22 }, t, { n: 8, seed: 52, life: 2200, size: [0.4, 0.7], from: [0, 1, 0.3, 1], go: [0, -1.4], sway: 3, alpha: LIVE.glow }, spore);
      for (const [i, [x, y, s]] of [[41, -5, 1.5], [-21, -4, 1.3]].entries()) {
        g.save();
        g.translate(x, y + sin(t / 1100 + i * 2) * 1.2);
        chip(g, s, i + 20);
        g.restore();
      }
      field(g, V, t, { n: 5, seed: 31, life: 7000, size: [0.6, 0.9], from: [0.15, 0.85, 0.6, 1], go: [0, -0.4], sway: 5 }, spore);
    },
  },
  // Harry: rain through the Fishery's roof, his lantern breathing, moths at it.
  [ANGLER]: {
    back(g, t, V) {
      glow(g, LIVE.lure ? LIVE.lure[0] - 13 : 30, LIVE.lure ? LIVE.lure[1] + 1 : -36, 62, '255,188,96', 0.2 * flicker(t));
      g.lineCap = 'round';
      field(g, V, t, { n: 26, seed: 13, life: 1150, size: [2.6, 4.6], from: [0.02, 1, -0.05, 0.25], go: [-0.04, 0.85], sway: 0, spin: 0, alpha: 0.34 }, (h, s) => {
        h.strokeStyle = '#c6dce2';
        h.lineWidth = s * 0.075;
        h.beginPath();
        h.moveTo(0, -s);
        h.lineTo(-s * 0.14, s);
        h.stroke();
      });
      stand(g, V, 26, 6);
      ripples(g, t, V, 7, 3);
    },
    front(g, t, V) {
      // On the lantern where it swings now (poster.js LIVE.lure), brighter as he lifts it.
      const [lx, ly] = LIVE.lure ?? [43.5, -37];
      glow(g, lx, ly, 17, '255,200,110', (0.5 + LIVE.lift * 0.2) * flicker(t));
      for (let i = 0; i < 3; i++) moth(g, t, lx, ly, i, V.z);
      ripples(g, t, V, 3, 21);
    },
  },
  // Shade, The Murder: her crows wheel round her for real, their feathers coming down, the dark climbing off the floor.
  [SHADE]: {
    back(g, t, V) {
      glow(g, -2, -42, 60, '172,196,220', breathe(t, 6400, 0.15, 0.2));
      glow(g, -4, -30, 40, '0,0,0', 0.5);
      const birds = [0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = t / 5600 + (i * TAU) / 7 + sin(t / 3100 + i * 2) * 0.16;
        const z = sin(a); // 1 near, -1 far
        return { z, x: cos(a) * (44 + (i % 3) * 6), y: -54 - ((i * 3) % 7) * 2.6 + z * 12 + sin(a * 2 + i) * 2, f: sin(a) > 0 ? -1 : 1, s: 1 + z * 0.34, flap: sin(t / (84 + i * 7) + i * 1.3), a: 0.62 + z * 0.3 };
      });
      for (const b of birds.sort((p, q) => p.z - q.z)) {
        g.save();
        g.globalAlpha *= b.a;
        g.translate(b.x, b.y);
        g.scale(b.f, 1);
        g.rotate(-0.12);
        crow(g, b.s, b.flap);
        g.restore();
      }
      field(g, V, t, { n: 7, seed: 15, life: 8800, size: [1.8, 2.8], from: [0.12, 0.88, 0.05, 0.35], go: [0.02, 0.6], sway: 6, alpha: 0.8 }, plume);
      g.save();
      g.translate(0, 0.5);
      shadowPool(g, -2, 28 + sin(t / 1700) * 1.5, 13 + sin(t / 1100) * 2, 8, t / 900);
      g.restore();
    },
    front(g, t, V) {
      const k = breathe(t, 2600, 0.35, 0.8);
      const [bx, by] = breathAt(t);
      glow(g, 6 + bx, -38 + by, 4.5, '200,236,255', k);
      glow(g, 0.6 + bx, -38 + by, 4.5, '200,236,255', k);
      field(g, V, t, { n: 2, seed: 37, life: 7600, size: [3, 3.6], from: [0.2, 0.75, 0.2, 0.4], go: [0.03, 0.5], sway: 7 }, plume);
    },
  },
  // William: somebody is always welding in his hall.
  [HANDLER]: {
    back(g, t, V) {
      glow(g, 0, -40, 58, '255,186,104', breathe(t, 5400, 0.13, 0.18));
      const hot = (t / 1900) % 1 < 0.55 ? 0.35 + 0.2 * sin(t / 31) : 0.06;
      glow(g, 38, -62, 18, '255,214,150', hot);
      sparks(g, t, 38, -62, 1, { n: 26, speed: 34 });
      sparks(g, t + 700, -34, -52, 1, { n: 16, every: 2700, speed: 28, seed: 5 });
      glow(g, -34, -52, 13, '255,214,150', ((t + 700) / 2700) % 1 < 0.5 ? 0.3 + 0.16 * sin(t / 27) : 0.05);
      field(g, V, t, { n: 14, seed: 25, life: 9000, size: [0.3, 0.6], go: [0.06, -0.14], alpha: 0.7 }, mote);
      stand(g, V);
    },
    front(g, t, V) {
      // The lamp's light running over his goggles.
      const u = (t / 5200) % 1;
      if (u < 0.22) glow(g, 12 - (u / 0.22) * 9, -54.5, 4.5, '255,248,226', sin((u / 0.22) * PI) * 0.9);
    },
  },
  // Mae: the festival's lanterns a long way off, the cherry coming down.
  [MAE]: {
    back(g, t, V) {
      glow(g, 0, -44, 62, '255,168,112', breathe(t, 6200, 0.18, 0.25));
      skyLamps(g, t, V, [[0.14, 2.4, 0.6], [0.8, 1.9, 0.5], [0.9, 2.8, 0.65], [0.28, 1.6, 0.42]]);
      field(g, V, t, { n: 24, seed: 4, life: 8600, size: [1, 1.8], from: [0, 1.1, -0.05, 0.6], go: [-0.18, 0.5], sway: 5, alpha: 0.85 }, petal);
      stand(g, V);
    },
    front(g, t, V) {
      field(g, V, t, { n: 7, seed: 9, life: 7000, size: [1.8, 2.5], from: [0.1, 1.05, 0, 0.5], go: [-0.2, 0.55], sway: 6 }, petal);
    },
  },
  // Kalpe: the gorge before dawn, the wind of the cut still taking leaves with it, the lantern falling.
  [NINJA]: {
    back(g, t, V) {
      glow(g, -4, -46, 84, '176,196,226', 0.11);
      glow(g, 38.8, -37.6, 34, '255,176,84', 0.5 * flicker(t));
      wind(g, t, V, 4, 'rgba(226,232,240,.24)');
      field(g, V, t, { n: 15, seed: 7, life: 5600, size: [1.1, 1.9], from: [-0.1, 0.8, 0.05, 0.8], go: [0.42, 0.14], sway: 4, spin: 2, alpha: 0.95 }, leaf);
      field(g, V, t, { n: 10, seed: 5, life: 6600, size: [1, 1.6], from: [-0.1, 0.8, 0, 0.8], go: [0.36, 0.18], sway: 5, spin: 1.6, alpha: 0.85 }, petal);
      stand(g, V, 26);
    },
    front(g, t, V) {
      // Sparks off the falling lantern's foot, and a glint down the blade.
      field(g, { ...V, l: 34, w: 9, t: -30, h: 28 }, t, { n: 6, seed: 21, life: 2100, size: [0.35, 0.6], from: [0, 1, 0, 0.1], go: [-0.2, 0.85], sway: 1.5 }, ember);
      // The flash off the blade's tip at the end of his glint (poster.js runs the glint; LIVE.tip, LIVE.flash).
      if (LIVE.flash > 0.01 && LIVE.tip) {
        glow(g, LIVE.tip[0], LIVE.tip[1], 9, '255,250,232', LIVE.flash * 0.9);
        star(g, LIVE.tip[0], LIVE.tip[1], 5 * LIVE.flash, '#fffbe8');
      }
      field(g, V, t, { n: 4, seed: 13, life: 4400, size: [1.8, 2.5], from: [-0.1, 0.5, 0.5, 0.85], go: [0.6, 0.04], sway: 4, spin: 2.6 }, leaf);
    },
  },
  duo: {
    back(g, t, V) {
      glow(g, 0, -42, 92, '255,168,104', breathe(t, 6200, 0.2, 0.27));
      skyLamps(g, t, V, [[0.12, 2.2, 0.55], [0.88, 2.6, 0.6], [0.3, 1.5, 0.4], [0.72, 1.7, 0.45]]);
      field(g, V, t, { n: 18, seed: 4, life: 8200, size: [1, 1.7], from: [-0.05, 1.05, -0.05, 0.6], go: [-0.14, 0.48], sway: 5, alpha: 0.9 }, petal);
      field(g, V, t, { n: 14, seed: 27, life: 7200, size: [1, 1.8], from: [-0.05, 1.05, -0.05, 0.6], go: [-0.2, 0.45], sway: 5, spin: 1.6, alpha: 0.9 }, leaf);
      stand(g, V, 34);
    },
    front(g, t, V) {
      // On the lanterns as they bob (poster.js DUO_POSTER, the same clock).
      for (const [i, [x, y, s]] of [[-34, -64, 4], [0, -72, 3], [36, -60, 4.4]].entries()) glow(g, x, y + sin(t / 1300 + i * 2.1) * 1.2, s * 3.6, '255,206,120', 0.36 * flicker(t + x * 40));
      field(g, V, t, { n: 4, seed: 9, life: 6800, size: [1.7, 2.3], from: [0.1, 1.05, 0, 0.5], go: [-0.2, 0.55], sway: 6 }, petal);
      field(g, V, t, { n: 3, seed: 14, life: 6000, size: [1.7, 2.3], from: [0.1, 1.05, 0, 0.5], go: [-0.24, 0.55], sway: 6, spin: 2 }, leaf);
    },
  },
  // Mech William (his own, bigger units): the jets' light beating, embers thrown up off the floor, the grinder never stopping.
  mech: {
    back(g, t, V) {
      glow(g, 0, -20, 190, '255,140,52', 0.3 * flicker(t));
      glow(g, 10, -120, 170, '255,196,130', 0.12);
      field(g, V, t, { n: 30, seed: 6, life: 3600, size: [0.35, 0.8], from: [0.15, 0.85, 0.85, 1], go: [0.04, -0.75], sway: 5 }, ember);
    },
    front(g, t, V) {
      const k = flicker(t * 1.7);
      // His lights ride his hover (poster.js LIVE.hover); the floor's don't.
      const h = -LIVE.hover;
      for (const [x, y, r] of [[19, -30, 34], [-17, -32, 32], [-60, -128, 34]]) glow(g, x, y + h, r, '255,150,50', 0.42 * k);
      glow(g, 16, -97 + h, 24, '255,170,70', 0.4 * k);
      glow(g, 110, -92 + h, 34, '255,214,130', 0.55 * (0.7 + 0.3 * sin(t / 29)));
      sparks(g, t, 108, -90 + h, V.z, { every: 560, on: 1, rest: 0, n: 46, dir: 1.2, wide: 0.6, speed: 24, seed: 3 });
      field(g, V, t, { n: 6, seed: 12, life: 2600, size: [0.6, 0.9], from: [0.25, 0.75, 0.9, 1], go: [0.05, -0.6], sway: 6 }, ember);
    },
  },
};
// Long thin strokes of wind, drawn on and gone.
function wind(g, t, V, n, color) {
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const age = t / (2600 + i * 420) + i * 0.37;
    const u = age % 1;
    const r = hash(i + (floor(age) % 40) * 7, 2);
    const x = V.l + V.w * (-0.1 + u * 0.95);
    const y = V.t + V.h * (0.18 + r * 0.66);
    const L = 44 * V.z * sin(u * PI);
    const at = (q) => [x + q * L, y + sin(q * 2.2 + u * 2 + r * 6) * 1.3 * V.z];
    // One filled sliver, thin at both ends.
    g.beginPath();
    for (let k = 0; k <= 32; k++) {
      const q = k <= 16 ? k / 16 : 2 - k / 16;
      const [px, py] = at(q);
      g.lineTo(px, py + (k <= 16 ? -1 : 1) * 0.2 * sin(q * PI) * V.z);
    }
    g.fill();
  }
}

export const hasAir = (key) => key in AIR;
export function paintAir(g, key, layer, t, V) {
  AIR[key][layer](g, t, V);
}

// ---------- On the page ----------
const live = new WeakMap();
// Round canvas c, which holds him with his feet at x, y and s backing pixels a unit. key: AIR's. bleed: how far past c the air reaches, as
// fractions of its width and height. flip: c is mirrored. body(t): redraws c itself on the same clock (bosscard.js, his live idle; a key
// with no air of its own still runs it, its layers left empty). Runs
// while c is on screen, at 30 frames a second.
export function airOn(c, key, { x, y, s, flip, bleed, body = null }) {
  let A = live.get(c);
  if (!A) {
    const layer = () => Object.assign(document.createElement('canvas'), { className: 'pose-air' });
    live.set(c, (A = { back: layer(), front: layer(), id: 0, last: -1e9 }));
    for (const l of [A.back, A.front]) l.setAttribute('aria-hidden', 'true');
    c.before(A.back);
    c.after(A.front);
  }
  const css = c.offsetWidth / c.width;
  const [bx, by] = bleed;
  const W = c.offsetWidth * (1 + 2 * bx);
  const H = c.offsetHeight * (1 + by);
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  const k = s * css; // CSS pixels a unit
  const fx = c.offsetWidth * bx + x * css;
  const fy = c.offsetHeight * by + y * css;
  const V = { l: -fx / k, t: -fy / k, w: W / k, h: H / k, z: W / k / 116 };
  const z = getComputedStyle(c).zIndex;
  for (const l of [A.back, A.front]) {
    Object.assign(l, { width: Math.round(W * dpr), height: Math.round(H * dpr) });
    // Under him: a pose box is its own stacking context, so -1 is right behind him; a placed canvas's neighbours go by order.
    l.style.cssText = `left:${c.offsetLeft - c.offsetWidth * bx}px;top:${c.offsetTop - c.offsetHeight * by}px;width:${W}px;height:${H}px;z-index:${z === 'auto' ? (l === A.back ? -1 : 'auto') : z};transform:${flip ? 'scaleX(-1)' : 'none'}`;
  }
  if (A.key !== key) for (const l of [A.back, A.front]) l.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
  A.key = key;
  A.body = body;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paint = (t) => {
    // Him first: his draw tells the air where his moving parts are this frame (poster.js LIVE). Phones redraw him at half the rate, 15 fps:
    // a stance costs 1-3 ms a draw on a PC (idlesheet.html ?perf=1), several times that there.
    A.n = (A.n + 1) | 0;
    if (A.body && (A.n % 2 === 0 || !document.documentElement.classList.contains('touch'))) A.body(t);
    for (const name of ['back', 'front']) {
      const g = A[name].getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, A[name].width, A[name].height);
      g.setTransform(k * dpr, 0, 0, k * dpr, fx * dpr, fy * dpr);
      if (key in AIR) paintAir(g, key, name, t, V);
    }
  };
  const tick = (now) => {
    A.id = 0;
    const shown = c.isConnected && c.getClientRects().length > 0;
    A.back.hidden = A.front.hidden = !shown;
    if (!shown) return void (A.key = null); // drawStance starts it again
    if (now - A.last >= 32) {
      A.last = now;
      paint(now + 60000);
    }
    if (!calm) A.id = requestAnimationFrame(tick);
  };
  cancelAnimationFrame(A.id);
  A.last = -1e9;
  tick(performance.now());
}
export function airOff(c) {
  const A = live.get(c);
  if (!A) return;
  cancelAnimationFrame(A.id);
  A.key = null;
  A.back.hidden = A.front.hidden = true;
}
