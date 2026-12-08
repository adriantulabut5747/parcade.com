// Area 16's opening (Adrian, Nov 9): the bay is on the summit, so you don't walk out of it into the town. You take the lift behind its shutter
// down, about the length of the radio call: General Harrow on the radio card (radio.js, session 5f's), Greg in the cage growling every time
// Harrow speaks, out of the bay, down the tower against the mountain, through the cloud sea, the town's lights coming up, and the yard.
// Then the gate opens, Greg runs out, black, and the room moves you to the lift's foot (`landed`). A film over the frozen room, like Area 13's
// escape: J moves the call on, K asks before a skip.
// Adrian's: the lift, it going down a long while, the radio call reporting William, Greg along and growling at Harrow, a quiet ride.
// Mine, unconfirmed: every line (his to rewrite), the shots, timings, art and sounds.
import { stampHero } from './heroes.js';
import { LIFT_RAIL, drawBubble, drawLiftCage } from './art.js';
import { drawBars } from './entrance.js';
import * as Fx from './fx.js';
import { play } from './audio.js';
import { radioMs } from './radio.js';
import { drawSubtitle } from './rescue.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const span = (t, a, b) => clamp01((t - a) / (b - a));
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The call. `you`: your line, under your name; the rest are Harrow's. He asks after the dog: he shouldn't know about Greg.
const TALK = [
  { you: true, text: 'Harrow. William’s down.' },
  { text: 'And the dog?' },
  { you: true, text: 'With me.' },
  { text: 'Keep it. Mae’s next.' },
];
const EASY = 'Easy.';
const EASY_MS = 1100 + EASY.length * 65;
const GAP = 250;
const HISS_MS = 1700;
const S = (() => {
  const s = { BARS: 500, SHUT: [150, 350], GO: 1100, LINES: [] };
  let t = 1300;
  for (const l of TALK) {
    s.LINES.push([t, t + radioMs(l.text)]);
    t += radioMs(l.text) + GAP;
  }
  s.TEND = t - GAP;
  s.EASY = s.TEND + 150;
  s.LAND = s.TEND + 900;
  s.OPEN = [s.LAND + 350, s.LAND + 750];
  s.GREG = [s.OPEN[0] + 150, s.OPEN[0] + 650];
  s.BLACK = [s.OPEN[1] + 100, s.OPEN[1] + 500];
  return s;
})();

// How far down, 0 to 1: speeds up, runs, slows to the bottom.
const ACCEL = 1400;
const DECEL = 1800;
function travel(t) {
  const T = S.LAND - S.GO;
  const v = 1 / (T - ACCEL / 2 - DECEL / 2);
  const u = t - S.GO;
  if (u <= 0) return 0;
  if (u < ACCEL) return (v * u * u) / (2 * ACCEL);
  if (u < T - DECEL) return v * (u - ACCEL / 2);
  if (u < T) return 1 - (v * (T - u) ** 2) / (2 * DECEL);
  return 1;
}

// The far view is one tall picture, baked once: the summit sky and peaks over the cloud tops, the inside of the cloud, its underside lit by the
// town, the valley and Lantern Row spread out, the near row of houses and the yard's street at the bottom. It slides up as you go down.
const COL = 3.2;
function bakeColumn(w, h, q) {
  const C = h * COL;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * q);
  c.height = Math.ceil(C * q);
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  const r = rng(1611);
  const fade = (y0, y1, ...stops) => {
    const f = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => f.addColorStop(i / (stops.length - 1), s));
    return f;
  };
  // The summit: navy sky, stars, a thin moon, peaks standing out of the cloud tops.
  g.fillStyle = fade(0, h, '#060b18', '#0e1930', '#1a2845');
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w / 5; i++) {
    g.globalAlpha = 0.25 + r() * 0.65;
    g.fillStyle = r() < 0.15 ? '#fff1d0' : '#dfe7fa';
    const s = 0.6 + r() * 1.2;
    g.fillRect(r() * w, r() * h * 0.8, s, s);
  }
  g.globalAlpha = 1;
  g.fillStyle = '#efe8d2';
  g.beginPath();
  g.arc(w * 0.74, h * 0.15, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#0c1528';
  g.beginPath();
  g.arc(w * 0.74 + 6, h * 0.15 - 3, 12, 0, Math.PI * 2);
  g.fill();
  for (let x = 30; x < w; x += 200 + r() * 240) {
    const ph = h * (0.12 + r() * 0.2);
    const pw = 140 + r() * 140;
    const base = h * 0.93;
    g.fillStyle = '#0d1426';
    g.beginPath();
    g.moveTo(x - pw / 2, base);
    g.lineTo(x - pw * 0.1, base - ph);
    g.lineTo(x + pw * 0.05, base - ph + 8);
    g.lineTo(x + pw / 2, base);
    g.fill();
    g.strokeStyle = 'rgba(190,204,230,.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - pw / 2 + 10, base - 8);
    g.lineTo(x - pw * 0.1, base - ph);
    g.stroke();
  }
  heaps(g, r, w, [
    [h * 0.86, '#5c6884', '#2a3450', 46],
    [h * 0.9, '#6e7a98', '#222c46', 60],
    [h * 0.95, '#808ca8', '#1a2238', 74],
  ]);
  // Inside the cloud, then its underside, warm from the lights under it.
  g.fillStyle = fade(h * 0.97, h * 1.64, '#1a2238', '#3a4664', '#232c46');
  g.fillRect(0, h * 0.97, w, h * 0.67);
  g.fillStyle = fade(h * 1.64, C, '#232c46', '#0c1324', '#141b2e', '#231f2c');
  g.fillRect(0, h * 1.64, w, C - h * 1.64);
  for (let x = -40; x < w + 60; x += 50 + r() * 40) {
    const s = 40 + r() * 30;
    const y = h * 1.64 + (r() - 0.5) * 10;
    g.fillStyle = '#232c46';
    g.beginPath();
    g.ellipse(x, y, s, s * 0.5, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,190,110,.14)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x, y, s, s * 0.5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  const glow = g.createRadialGradient(w * 0.55, C - h * 0.55, 10, w * 0.55, C - h * 0.55, w * 0.8);
  glow.addColorStop(0, 'rgba(255,170,80,.2)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = glow;
  g.fillRect(0, h * 1.8, w, C - h * 1.8);
  // The valley's mountains round the town.
  g.fillStyle = '#0a0f1c';
  g.beginPath();
  g.moveTo(0, C);
  let y = C - h * 1.15;
  for (let x = 0; x <= w + 40; x += 40) {
    y = Math.max(C - h * 1.3, Math.min(C - h * 0.95, y + (r() - 0.5) * 40));
    g.lineTo(x, y);
  }
  g.lineTo(w, C);
  g.fill();
  // Lantern Row from above: rows of roofs, nearer rows bigger, lit windows, lantern cords, the castle keep on its hill and the pagoda.
  keep(g, w * 0.28, C - h * 0.98);
  for (let row = 0; row < 7; row++) {
    const s = 0.6 + row * 0.22;
    const base = C - h * 0.95 + row * h * 0.065;
    for (let x = -10 + r() * 20; x < w + 20; x += (16 + r() * 22) * s) {
      const hw = (12 + r() * 20) * s;
      const hh = (8 + r() * 12) * s;
      g.fillStyle = row % 2 ? '#0b0f1a' : '#0d1220';
      g.fillRect(x, base - hh, hw, hh + 6 * s);
      g.beginPath();
      g.moveTo(x - 2 * s, base - hh);
      g.lineTo(x + hw / 2, base - hh - 5 * s);
      g.lineTo(x + hw + 2 * s, base - hh);
      g.fill();
      if (r() < 0.55) {
        g.fillStyle = r() < 0.2 ? 'rgba(255,214,140,.95)' : 'rgba(255,190,90,.6)';
        g.fillRect(x + hw * (0.2 + r() * 0.5), base - hh * 0.6, 2.2 * s, 1.8 * s);
      }
    }
    if (row === 2) pagoda(g, w * 0.66, base);
    // Lantern cords over the streets between rows.
    if (row % 2 === 1)
      for (let x = r() * 120; x < w; x += 160 + r() * 140) {
        const len = 70 + r() * 70;
        for (let i = 0; i <= 6; i++) {
          const u = i / 6;
          g.fillStyle = 'rgba(255,200,110,.85)';
          g.fillRect(x + u * len, base + 2 + Math.sin(u * Math.PI) * 5 * s, 1.6 * s, 1.6 * s);
        }
      }
  }
  // The canals, a glint or two.
  g.fillStyle = 'rgba(150,170,210,.35)';
  for (let i = 0; i < 9; i++) g.fillRect(r() * w, C - h * 0.62 + r() * h * 0.08, 10 + r() * 24, 1.2);
  // The near row: tall dark houses with lit paper windows, and the yard's street at the bottom.
  const G = C - h * 0.2;
  for (let x = w * 0.18 + r() * 20; x < w + 40; x += w * (0.12 + r() * 0.06)) {
    const hw = w * (0.1 + r() * 0.05);
    const hh = h * (0.26 + r() * 0.22);
    g.fillStyle = '#0a0d15';
    g.fillRect(x, G - hh, hw, hh);
    g.fillStyle = '#16131a';
    g.beginPath();
    g.moveTo(x - 10, G - hh);
    g.quadraticCurveTo(x + hw / 2, G - hh - 22, x + hw + 10, G - hh);
    g.fill();
    for (let fy = G - hh + 18; fy < G - 30; fy += 46)
      for (let fx = x + 10; fx < x + hw - 18; fx += 26) {
        if (r() < 0.4) continue;
        g.fillStyle = 'rgba(255,206,130,.55)';
        g.fillRect(fx, fy, 14, 18);
        g.fillStyle = 'rgba(40,24,10,.6)';
        g.fillRect(fx + 6.5, fy, 1, 18);
        g.fillRect(fx, fy + 8.5, 14, 1);
      }
  }
  g.fillStyle = fade(G, C, '#34373d', '#1b1d22');
  g.fillRect(0, G, w, C - G);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let x = 0; x < w; x += 46) g.fillRect(x, G + 2, 1.4, C - G);
  g.fillRect(0, G + h * 0.07, w, 1.4);
  g.fillStyle = 'rgba(255,241,184,.08)';
  g.fillRect(0, G, w, 2);
  c.C = C;
  c.q = q;
  return c;
}

function heaps(g, r, w, rows) {
  for (const [y, lit, body, step] of rows) {
    for (let x = -40; x < w + 60; x += step * (0.7 + r() * 0.6)) {
      const s = step * (0.5 + r() * 0.35);
      const yy = y + (r() - 0.5) * 10;
      g.fillStyle = lit;
      g.beginPath();
      g.ellipse(x, yy, s, s * 0.55, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = body;
      g.beginPath();
      g.ellipse(x - s * 0.06, yy + s * 0.12, s * 0.98, s * 0.52, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = body;
    g.fillRect(0, y + 6, w, 40);
  }
}

// Far landmarks, as shapes with a lit window or two.
function keep(g, x, base) {
  g.fillStyle = '#0b1020';
  g.beginPath();
  g.moveTo(x - 90, base + 30);
  g.quadraticCurveTo(x, base - 20, x + 90, base + 30);
  g.fill();
  for (let i = 0; i < 3; i++) {
    const w = 46 - i * 12;
    const y = base - 14 - i * 16;
    g.fillRect(x - w / 2, y, w, 16);
    g.beginPath();
    g.moveTo(x - w / 2 - 8, y + 2);
    g.lineTo(x, y - 8);
    g.lineTo(x + w / 2 + 8, y + 2);
    g.fill();
  }
  g.fillStyle = 'rgba(255,200,110,.7)';
  g.fillRect(x - 3, base - 26, 3, 3);
  g.fillRect(x + 6, base - 10, 3, 3);
}
function pagoda(g, x, base) {
  g.fillStyle = '#0a0e19';
  for (let i = 0; i < 5; i++) {
    const w = 30 - i * 4;
    const y = base - 8 - i * 11;
    g.fillRect(x - w / 2 + 5, y - 7, w - 10, 9);
    g.beginPath();
    g.moveTo(x - w / 2 - 4, y);
    g.quadraticCurveTo(x, y - 7, x + w / 2 + 4, y);
    g.lineTo(x + w / 2, y + 2);
    g.lineTo(x - w / 2, y + 2);
    g.fill();
  }
  g.fillRect(x - 0.8, base - 72, 1.6, 12);
  g.fillStyle = 'rgba(255,200,110,.75)';
  g.fillRect(x - 1.5, base - 20, 3, 3);
}

// you: your id. name: your name on the card and over "Easy.". quality: the page's backing pixels per unit. end: called once, from black.
export function createLift(you, name, quality, end) {
  let start = null;
  let ended = false;
  let skipped = false;
  let youO = null;
  let col = null;
  let nextHiss = 0;
  const fired = new Set();
  const once = (k, at, t, fn) => {
    if (t >= at && !fired.has(k)) {
      fired.add(k);
      if (!skipped) fn();
    }
  };
  const lineAt = (t) => S.LINES.findIndex(([a, b]) => t >= a && t < b);
  const harrowTalking = (t) => {
    const i = lineAt(t);
    return i >= 0 && !TALK[i].you;
  };

  function sounds(t, now) {
    once('shut', S.SHUT[1], t, () => play('gateslam'));
    once('go', S.GO, t, () => (play('motor'), play('chain')));
    once('out', S.GO + 1600, t, () => play('wind'));
    once('cloud', S.GO + (S.LAND - S.GO) * 0.36, t, () => play('wind'));
    S.LINES.forEach(([a, b], i) => {
      once(`in${i}`, a, t, () => {
        play('squelch');
        // Greg doesn't like that voice.
        if (!TALK[i].you) play('growl');
      });
      once(`off${i}`, b - 200, t, () => play('squelch'));
    });
    if (!skipped && lineAt(t) >= 0 && now >= nextHiss) {
      play('radiohiss');
      nextHiss = now + HISS_MS;
    }
    once('land', S.LAND, t, () => play('heavyland'));
    once('open', S.OPEN[0], t, () => play('gateup'));
    once('bark', S.GREG[0] + 100, t, () => play('bark'));
  }

  // Jolts: the gate slamming, the start, the landing; and a rumble while it runs.
  function jolt(t) {
    const kick = (at, a, fall) => (t >= at ? a * Math.exp(-(t - at) / fall) : 0);
    const run = t > S.GO && t < S.LAND ? 0.7 : 0;
    const a = kick(S.SHUT[1], 5, 140) + kick(S.GO, 4, 260) + kick(S.LAND, 9, 200) + run;
    return [Math.sin(t * 0.09) * a, Math.cos(t * 0.071) * a];
  }

  function drawFilm(g, v, t, now) {
    const w = v.w;
    const h = v.h;
    const q = Math.min(1.25, quality());
    if (!col || col.w !== w || col.h !== h) col = Object.assign(bakeColumn(w, h, q), { w, h });
    const d = travel(t);
    const near = d * h * 9;
    const winY = d * (col.C - h);
    const [jx, jy] = jolt(t);
    g.fillStyle = '#05070c';
    g.fillRect(v.l - 40, v.t - 40, w + 80, h + 80);
    g.save();
    g.translate(v.l + jx, v.t + jy);
    g.drawImage(col, 0, Math.round(winY * col.q), col.width, Math.round(h * col.q), -6, -6, w + 12, h + 12);
    const k = Math.min(2.2, (h * 0.5) / 160);
    const cx = w * 0.5;
    const floorY = h * 0.8;
    // The guide rails' centres, where the braces meet them.
    const half = LIFT_RAIL * k;
    // The mountain on the left, its edge sliding up past you.
    g.fillStyle = '#0b0f1a';
    g.beginPath();
    g.moveTo(-10, -10);
    for (let y = -10; y <= h + 30; y += 30) {
      const s = y + near;
      g.lineTo(w * 0.15 + Math.sin(s / 37) * w * 0.02 + Math.sin(s / 91) * w * 0.015, y);
    }
    g.lineTo(-10, h + 30);
    g.fill();
    g.strokeStyle = 'rgba(190,204,230,.2)';
    g.lineWidth = 1.4;
    g.stroke();
    // The tower: rails either side of the cage, braces and lamps sliding up, the counterweight passing on its way up.
    const B = h * 0.36;
    const n0 = Math.floor(near / B);
    for (let j = -1; j < h / B + 2; j++) {
      const y = (n0 + j) * B - near;
      g.strokeStyle = '#2a2d31';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - half, y);
      g.lineTo(cx + half, y + B);
      g.moveTo(cx + half, y);
      g.lineTo(cx - half, y + B);
      g.stroke();
      g.fillStyle = '#3a3d41';
      g.fillRect(cx - half - 10, y - 3, half * 2 + 20, 6);
      // The rail brackets on the beam.
      g.fillStyle = '#25272a';
      for (const s of [-1, 1]) g.fillRect(cx + s * half - 7, y - 6, 14, 12);
      if ((n0 + j) % 3 === 0) {
        g.fillStyle = 'rgba(255,214,140,.18)';
        g.beginPath();
        g.arc(cx + half + 32, y + 20, 22, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffd98a';
        g.beginPath();
        g.arc(cx + half + 32, y + 20, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    const cw = h * 0.42 - (near - h * 4) * 2;
    if (cw > -h * 0.3 && cw < h * 1.2) {
      g.fillStyle = '#3a3d41';
      g.fillRect(cx - half - 58, cw, 30, h * 0.24);
      g.fillStyle = 'rgba(201,162,74,.5)';
      for (let i = 0; i < 4; i++) g.fillRect(cx - half - 58, cw + 8 + i * h * 0.055, 30, 3);
      g.fillStyle = '#25272a';
      g.fillRect(cx - half - 44, -10, 2, cw + 10);
    }
    // The bay you leave: its steel wall behind the cage at first, its floor's edge going up and away.
    const slab = h * 1.02 - near;
    if (slab > 0) {
      g.fillStyle = '#191c20';
      g.fillRect(-10, -10, w + 20, slab + 10);
      g.fillStyle = 'rgba(0,0,0,.35)';
      for (let y = slab - h * 0.18; y > -10; y -= h * 0.2) g.fillRect(-10, y, w + 20, 2);
      for (let x = 40; x < w; x += 120) g.fillRect(x, -10, 2, slab + 10);
      g.fillStyle = 'rgba(255,226,170,.16)';
      for (let x = 46; x < w; x += 120) for (let y = slab - h * 0.2; y > -10; y -= h * 0.2) g.fillRect(x, y + 6, 2.5, 2.5);
      g.fillStyle = '#3a3d41';
      g.fillRect(-10, slab - 26, w + 20, 26);
      g.fillStyle = '#c9a24a';
      for (let x = -10; x < w; x += 28) {
        g.beginPath();
        g.moveTo(x, slab - 4);
        g.lineTo(x + 10, slab - 22);
        g.lineTo(x + 18, slab - 22);
        g.lineTo(x + 8, slab - 4);
        g.fill();
      }
      g.fillStyle = '#0c0d0e';
      g.fillRect(-10, slab, w + 20, 3);
    }
    // The cage, you and Greg. He growls at Harrow's voice, then faces the gate as you land and runs out when it opens.
    g.save();
    g.translate(cx, floorY);
    g.scale(k, k);
    // The rails and ropes run the whole height of the screen; the rails' joints slide up past the shoes as you go down.
    const railTop = -floorY / k - 20;
    const railBottom = (h - floorY) / k + 20;
    const slide = (near / k) % 60;
    for (const x of [-LIFT_RAIL - 3, LIFT_RAIL - 3]) {
      g.fillStyle = '#060708';
      g.fillRect(x - 1, railTop, 8, railBottom - railTop);
      g.fillStyle = '#6b6f74';
      g.fillRect(x, railTop, 6, railBottom - railTop);
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.fillRect(x + 1, railTop, 1.4, railBottom - railTop);
      g.fillStyle = 'rgba(0,0,0,.5)';
      for (let y = railBottom - slide; y > railTop; y -= 60) g.fillRect(x - 1, y, 8, 3);
    }
    g.fillStyle = '#1e2022';
    for (const x of [-5, 0, 5]) g.fillRect(x - 0.8, railTop, 1.6, -156 - railTop);
    drawLiftCage(g);
    if (youO) {
      g.save();
      g.translate(-16, 0);
      stampHero(g, { ...youO, x: 0, y: 0, f: 1, vx: 0, ground: true, label: '', alpha: 1, flash: 0, flashGun: 0, throwing: 0 });
      g.restore();
    }
    const out = span(t, ...S.GREG);
    const growl = harrowTalking(t) ? Math.sin(now / 30) * 0.7 : 0;
    if (out < 1) Fx.drawHound(g, 16 + growl + ease(out) * 110, 0, t > S.LAND ? 1 : -1, out > 0 ? Math.floor(now / 90) % 2 : 2, 0, Fx.GREG_SIZE);
    // The gate: down at the start, up at the bottom.
    const up = 1 - ease(span(t, ...S.SHUT)) + ease(span(t, ...S.OPEN));
    g.save();
    g.beginPath();
    g.rect(-40, -112, 80, 112);
    g.clip();
    g.strokeStyle = '#5a5e63';
    g.lineWidth = 2;
    g.beginPath();
    const lift = up * 104;
    for (let x = -34; x <= 34; x += 8.5) {
      g.moveTo(x, -110 - lift);
      g.lineTo(x, -2 - lift);
    }
    g.moveTo(-38, -60 - lift);
    g.lineTo(38, -60 - lift);
    g.stroke();
    g.restore();
    g.restore();
    // Through the cloud: the grey closing in, wisps tearing past.
    const cloud = clamp01(1 - Math.abs(winY + h / 2 - h * 1.3) / (h * 0.42));
    if (cloud > 0) {
      g.fillStyle = `rgba(150,162,190,${(cloud * 0.85).toFixed(3)})`;
      g.fillRect(-10, -10, w + 20, h + 20);
      g.fillStyle = `rgba(206,214,232,${(cloud * 0.4).toFixed(3)})`;
      for (let i = 0; i < 7; i++) {
        const y = h * 1.3 - ((i * h * 0.29 + near * 1.25) % (h * 1.6));
        g.beginPath();
        g.ellipse(((i * 0.173) % 1) * w, y, w * 0.28, h * 0.05, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    return { cx: v.l + cx - 16 * k, top: v.t + floorY - 52 * k };
  }

  return {
    escape: true,
    // drawStory keeps quiet while this plays.
    lift: true,
    tick(now) {
      start ??= now;
      const t = now - start;
      sounds(t, now);
      if (t >= S.BLACK[1] && !ended) {
        ended = true;
        end();
      }
    },
    // J: the line on the card is cut short and the next comes at once.
    next(now) {
      if (start === null) return;
      const t = now - start;
      const i = lineAt(t);
      if (i < 0) return;
      const to = S.LINES[i + 1]?.[0] ?? S.TEND;
      start -= to - t;
      fired.add(`off${i}`);
    },
    skip(now) {
      skipped = true;
      start = Math.min(start ?? now, now - S.BLACK[0]);
    },
    // You stand in the bay's cage while it plays: the film draws you itself, so it keeps your look.
    hero(g, o, id) {
      if (id === you) youO = o;
      return false;
    },
    camera: () => null,
    back() {},
    front() {},
    bars(now) {
      return start === null ? 0 : ease(span(now - start, 0, S.BARS));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      const at = drawFilm(g, v, t, now);
      if (t >= S.BLACK[0]) {
        g.globalAlpha = ease(span(t, ...S.BLACK));
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      drawBars(g, v, ease(span(t, 0, S.BARS)));
      const i = lineAt(t);
      if (i >= 0) {
        const [a, b] = S.LINES[i];
        // Harrow as a radio subtitle (Adrian, Nov 16: every film's radio lines are subtitles now, not the card).
        drawSubtitle(g, v, TALK[i].you ? name : 'Harrow', TALK[i].text, t - a, b - a, !TALK[i].you);
      }
      const e = t - S.EASY;
      if (e >= 0 && e < EASY_MS) drawBubble(g, EASY, name, at.cx, at.top, v, Math.min(1, e / 120, (EASY_MS - e) / 240), e);
    },
    gone: () => ended,
  };
}
