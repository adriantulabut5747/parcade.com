// Area 1's train: the land going past and what happens in it (Nov 28, Adrian: "we're moving on to the background, want more stuff and
// more entertainment there, basically shows our talent, go crazy"). train.js draws the cars and calls these at their depths.
// His picks (of my list): hotel fireworks, the rival train, the valley town, the cable car, the signal box and its men, elk running, the
// car on the road; "add more if you can". Mine, unseen: the searchlights, the clouds, shooting stars, Harrow's plane far off, skaters'
// lanterns on the lake, wolves on the falls, the avalanche shed, the route's new valley stretch, every shape, number and timing.
// Everything is fixed to the route (or to the train's clock), never the screen, and drawn from baked sprites plus a few live strokes.
import { sprite, stamp } from './heroes.js';
import { clamp01, light, mix, seeded, vgrad, hgrad } from './paint.js';
import { onPlane } from './depth.js';
import { CARS } from './trainmap.js';

const TAU = Math.PI * 2;

// ---------- The route (seconds of travel at V; it loops). train.js reads it too. ----------
export const V = 620;
export const fract = (u) => u - Math.floor(u);
export const smooth = (u) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
export const SEG = [
  ['forest', 0],
  ['valley', 14],
  ['viaduct', 36],
  ['falls', 48],
  ['slopes', 60],
];
export const ROUTE_S = 92;
export const L = ROUTE_S * V;
export const segR = (name) => SEG.find((s) => s[0] === name)[1] * V;
export const segEnd = (name) => {
  const i = SEG.findIndex((s) => s[0] === name);
  return (SEG[i + 1]?.[1] ?? ROUTE_S) * V;
};
export const wrap = (r) => ((r % L) + L) % L;
// How much of a stretch is behind you, at route position r, with `ramp` route units of blend either side.
export function weightAt(name, r, ramp = 1800) {
  const a = segR(name);
  const b = segEnd(name);
  const rr = wrap(r);
  const inside = (x) => Math.min(smooth((x - a + ramp) / (2 * ramp)), smooth((b + ramp - x) / (2 * ramp)));
  return Math.max(inside(rr), inside(rr - L), inside(rr + L));
}
// The copy of route position R nearest the camera's route position rc.
const near = (R, rc) => R + Math.round((rc - R) / L) * L;
// Where a thing at route R on a layer of parallax p is drawn (at the screen's middle when the camera's route position reaches it).
const at = (vx, rc, R, p) => vx + (near(R, rc) - rc) * p;

// ---------- The sky: clouds, a shooting star, Harrow's plane ----------
// Nov 28, /rate (mine): an offset rim under every lump outlined each one (scallops) and a row of wisps made a flat dark foot that read as a
// band across the sky. Now: one soft body, its top lit by the moon in a fading sheet (no outline), a ragged foot feathered away.
const cloudSprite = (k) =>
  sprite(`tl-cloud-${k}`, [-280, -60, 560, 110], (g) => {
    const r = seeded(300 + k * 17);
    const lumps = [];
    for (let i = 0; i < 13; i++) {
      const u = i / 12;
      const rad = 16 + r() * 20 * Math.sin(u * Math.PI + 0.2) + 10;
      lumps.push([mix(-235, 235, u) + (r() - 0.5) * 30, 6 - Math.sin(u * Math.PI) * (8 + r() * 18) + (r() - 0.5) * 10, rad, 0.42 + r() * 0.18]);
    }
    const shape = () => {
      g.beginPath();
      for (const [x, y, rad, sq] of lumps) {
        g.moveTo(x + rad, y);
        g.ellipse(x, y, rad, rad * sq, 0, 0, TAU);
      }
    };
    g.fillStyle = '#172033';
    shape();
    g.fill();
    g.save();
    shape();
    g.clip();
    // The moon's light on its upper side, strongest toward the left, fading down into the body.
    g.fillStyle = vgrad(g, -50, 14, [[0, 'rgba(126,142,174,.7)'], [0.4, 'rgba(76,90,120,.3)'], [1, 'rgba(23,32,51,0)']]);
    g.fillRect(-280, -60, 560, 80);
    g.fillStyle = hgrad(g, -280, 280, [[0, 'rgba(23,32,51,0)'], [0.6, 'rgba(23,32,51,.15)'], [1, 'rgba(23,32,51,.45)']]);
    g.fillRect(-280, -60, 560, 110);
    g.restore();
    // Feather the foot and both ends away so it never ends on a line.
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vgrad(g, -60, 50, [[0, 'rgba(0,0,0,1)'], [0.4, 'rgba(0,0,0,.9)'], [0.6, 'rgba(0,0,0,.35)'], [0.75, 'rgba(0,0,0,0)']]);
    g.fillRect(-280, -60, 560, 110);
    g.fillStyle = hgrad(g, -280, 280, [[0, 'rgba(0,0,0,0)'], [0.18, 'rgba(0,0,0,1)'], [0.82, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-280, -60, 560, 110);
    g.globalCompositeOperation = 'source-over';
  });
const CLOUDS = [
  [0.1, 34, 9, 0],
  [0.45, 78, 6, 1],
  [0.7, 14, 11, 2],
  [0.92, 120, 7, 1],
];
// Under the moon: clouds drifting with the wind (left, against the train), one now and then across the moon.
export function drawClouds(g, view, t) {
  const W = view.w + 700;
  g.globalAlpha = 0.8;
  for (const [ph, y, sp, k] of CLOUDS) {
    const x = view.l + view.w + 350 - fract(ph + (t * sp) / W) * W;
    stamp(g, cloudSprite(k), x, view.t + y);
  }
  g.globalAlpha = 1;
}
// A shooting star every so often; Harrow's plane, far off and homeward, once a loop.
export function drawSkyLife(g, view, t) {
  const P = 17;
  const i = Math.floor(t / P);
  const r = seeded(i * 31 + 7);
  const age = t - i * P - (2 + r() * 11);
  if (age > 0 && age < 0.9 && r() < 0.8) {
    const dir = r() < 0.5 ? -1 : 1;
    const x0 = view.l + view.w * (0.15 + r() * 0.7);
    const y0 = view.t + 10 + r() * 110;
    const pos = (a) => [x0 + dir * 300 * a, y0 + 120 * a];
    const fade = Math.sin((age / 0.9) * Math.PI);
    g.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) {
      const [ax, ay] = pos(Math.max(0, age - (k + 1) * 0.04));
      const [bx, by] = pos(Math.max(0, age - k * 0.04));
      g.strokeStyle = `rgba(236,240,250,${((0.85 - k * 0.16) * fade).toFixed(3)})`;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
    }
  }
  // The plane: a dark speck with its lights, crossing in 40 s, climbing a little.
  const tau = fract(t / ROUTE_S) * ROUTE_S;
  const u = (tau - 6) / 40;
  if (u > 0 && u < 1) {
    const x = view.l - 40 + u * (view.w + 80);
    const y = view.t + 46 - u * 18;
    g.fillStyle = '#060a12';
    g.fillRect(x - 7, y - 0.8, 14, 1.6);
    g.fillRect(x - 2, y - 1.2, 5, 2.4);
    light(g, '255,70,50', x - 7, y, 3, 0.9);
    light(g, '230,240,255', x + 6, y, 2.4, 0.7);
    if (fract(t / 1.3) < 0.08) light(g, '255,255,255', x, y - 1.5, 6, 1);
  }
}

// ---------- The Grand Hotel's party: searchlights and fireworks over it ----------
// A searchlight's beam: a long soft wedge, brightest at its foot.
const beamSprite = () =>
  sprite('tl-beam', [0, -40, 900, 80], (g) => {
    for (let k = 1; k <= 5; k++) {
      const w = 6 + k * 7;
      g.fillStyle = 'rgba(255,236,200,.09)';
      g.beginPath();
      g.moveTo(0, -1.5);
      g.lineTo(900, -w);
      g.lineTo(900, w);
      g.lineTo(0, 1.5);
      g.fill();
    }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, 0, 900, [[0, 'rgba(0,0,0,1)'], [0.35, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, -40, 900, 80);
    g.globalCompositeOperation = 'source-over';
  });
// The hotel's two towers (hotel sprite units, train.js hotelSprite), where the lights stand.
const TOWERS = [[-49, -244], [39, -244]];
export function drawSearchlights(g, hx, hy, hs, t) {
  const c = beamSprite();
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.5;
  TOWERS.forEach(([x, y], k) => {
    const a = -Math.PI / 2 + (k ? 0.25 : -0.25) + 0.5 * Math.sin(t * 0.19 + k * 2.4);
    g.save();
    g.translate(hx + x * hs, hy + y * hs);
    g.rotate(a);
    g.scale(hs, hs);
    stamp(g, c);
    g.restore();
  });
  g.restore();
  for (const [x, y] of TOWERS) light(g, '255,236,200', hx + x * hs, hy + y * hs, 6 * hs, 0.8);
}
// Gold, cream and ember only (black and gold). A shell every 1.6 s or so: it climbs, bursts with a flash, falls in its own shape.
const FW_COL = ['255,212,130', '255,240,214', '255,166,84', '255,226,168'];
const FW_P = 1.6;
export function drawFireworks(g, hx, hy, hs, t, top) {
  const i1 = Math.floor(t / FW_P);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = i1 - 3; i <= i1; i++) {
    const r = seeded(((i % 100003) + 100003) * 7919 + 13);
    if (r() < 0.3) continue;
    const t0 = i * FW_P + r() * FW_P * 0.8;
    const rise = 0.9 + r() * 0.3;
    const bx = hx + (r() - 0.5) * 240 * hs;
    // Over the hotel, but never off the top of the screen as it grows nearer.
    const by = Math.max(top + 40 + r() * 60, hy - (300 + r() * 130) * hs);
    const col = FW_COL[Math.floor(r() * FW_COL.length)];
    const kind = r() < 0.6 ? 'peony' : 'willow';
    const R = (70 + r() * 50) * hs;
    const n = 30 + Math.floor(r() * 16);
    const spin = r() * TAU;
    const age = t - t0;
    if (age < 0) continue;
    if (age < rise) {
      const u = age / rise;
      const x = mix(hx + (bx - hx) * 0.2, bx, u);
      const y = mix(hy - 250 * hs, by, 1 - (1 - u) * (1 - u));
      g.fillStyle = `rgba(${col},.9)`;
      g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
      g.fillStyle = `rgba(${col},.3)`;
      g.fillRect(x - 0.5, y + 1, 1, 9 * hs);
      continue;
    }
    const a = age - rise;
    const life = kind === 'willow' ? 2.8 : 1.9;
    if (a > life) continue;
    if (a < 0.4) light(g, col, bx, by, R * 2, 0.45 * (1 - a / 0.4));
    const fall = kind === 'willow' ? 30 : 16;
    const pos = (k, aa) => {
      const ang = spin + (k / n) * TAU;
      const sp = 0.55 + ((k * 37) % 11) / 22;
      const ex = 1 - Math.exp(-aa * (kind === 'willow' ? 2.2 : 3.4));
      return [bx + Math.cos(ang) * R * sp * ex, by + Math.sin(ang) * R * sp * ex + aa * aa * fall * hs];
    };
    const fade = 1 - a / life;
    // Nov 28, /rate (mine): full-strength trails from the middle read as a comic starburst; the trails are faint and short now, the shell
    // read from its heads (a soft glow each) and a slow smoke left where it burst.
    if (a < 1.6) light(g, '120,110,96', bx, by + a * 6, R * (0.5 + a * 0.4), 0.08 * (1 - a / 1.6));
    g.strokeStyle = `rgba(${col},${(fade * fade * 0.32).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    const tail = kind === 'willow' ? 0.4 : 0.07;
    for (let k = 0; k < n; k++) {
      const [x0, y0] = pos(k, Math.max(0, a - tail));
      const [x1, y1] = pos(k, a);
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
    }
    g.stroke();
    // The heads twinkle as they die.
    g.fillStyle = `rgba(255,248,230,${(fade * 0.95).toFixed(3)})`;
    for (let k = 0; k < n; k++) {
      if (a > life * 0.6 && (k + Math.floor(t * 20)) % 3) continue;
      const [x1, y1] = pos(k, a);
      g.fillRect(x1 - 0.8, y1 - 0.8, 1.6, 1.6);
      if (k % 2 === 0) light(g, col, x1, y1, 3.5 * hs + 1, 0.35 * fade);
    }
  }
  g.restore();
}

// ---------- The valley: the town across it, the lake, the rival train ----------
const TOWN_P = 0.1;
const SHORE = 322;
const townR = () => segR('valley') + 6800;
// The far slope's height above the shore (sprite units: 0 the shore, up negative).
const slopeAt = (x) => -34 - 104 * Math.exp(-(((x - 80) / 700) ** 2)) - 16 * Math.sin(x * 0.0041 + 1) - 5 * Math.sin(x * 0.017);
// The houses: terraces climbing the slope from the shore, denser toward the middle; a third with a smoking chimney.
const TOWN = (() => {
  const r = seeded(611);
  const houses = [];
  for (let row = 0; row < 8; row++) {
    const half = 560 - row * 52;
    for (let x = -half + r() * 30; x < half; x += 18 + r() * 22) {
      if (r() < 0.22 + Math.abs(x) / 2400) continue;
      const base = 6 + row * 13 + Math.abs(x) * 0.035;
      const y = -Math.min(-slopeAt(x) - 6, base) + r() * 3;
      const w = 12 + r() * 12;
      const h = 8 + r() * 7;
      houses.push({ x, y, w, h, win: r(), chim: r() < 0.33, seed: Math.floor(r() * 1e6) });
    }
  }
  houses.sort((a, b) => a.y - b.y);
  return houses;
})();
const CHURCH = { x: 150, y: -36 };
const townSprite = () =>
  sprite('tl-town', [-1100, -300, 2200, 350], (g) => {
    const r = seeded(97);
    // The far slope: dark, its humps lit on the moon's side, snowfields high up, pines dotted over it.
    const pts = [];
    for (let x = -1100; x <= 1100; x += 10) pts.push([x, slopeAt(x)]);
    g.fillStyle = '#131c2d';
    g.beginPath();
    g.moveTo(-1100, 20);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(1100, 20);
    g.fill();
    g.save();
    g.clip();
    // Moonlight down its crest, fading into the slope; snow lying in long strips along it, each thinning to nothing at its ends.
    g.fillStyle = vgrad(g, -150, 30, [[0, 'rgba(120,140,178,.22)'], [0.4, 'rgba(120,140,178,.06)'], [1, 'rgba(120,140,178,0)']]);
    g.fillRect(-1100, -160, 2200, 190);
    for (let i = 0; i < 22; i++) {
      const x0 = -1050 + r() * 2000;
      const len = 80 + r() * 200;
      const d = 6 + r() * 40;
      g.fillStyle = `rgba(168,184,212,${(0.12 + r() * 0.14).toFixed(2)})`;
      g.beginPath();
      for (let k = 0; k <= 10; k++) {
        const x = x0 + (k / 10) * len;
        g.lineTo(x, slopeAt(x) + d - Math.sin((k / 10) * Math.PI) * 2.5);
      }
      for (let k = 10; k >= 0; k--) {
        const x = x0 + (k / 10) * len;
        g.lineTo(x, slopeAt(x) + d + Math.sin((k / 10) * Math.PI) * 2.5);
      }
      g.fill();
    }
    for (let i = 0; i < 260; i++) {
      const x = -1080 + r() * 2160;
      const top = slopeAt(x);
      const y = top + 8 + r() * (Math.max(10, -top - 30));
      const h = 5 + r() * 6;
      g.fillStyle = '#0b1220';
      g.beginPath();
      g.moveTo(x, y - h);
      g.lineTo(x + h * 0.36, y);
      g.lineTo(x - h * 0.36, y);
      g.fill();
      g.fillStyle = 'rgba(160,176,204,.35)';
      g.fillRect(x - h * 0.2, y - h * 0.6, h * 0.18, 1);
    }
    g.restore();
    // The town's glow on the slope round it.
    const f = g.createRadialGradient(60, -40, 20, 60, -40, 520);
    f.addColorStop(0, 'rgba(240,180,100,.12)');
    f.addColorStop(1, 'rgba(240,180,100,0)');
    g.fillStyle = f;
    g.fillRect(-560, -300, 1240, 340);
    // The houses, back rows first: dark walls, snow on their roofs, lit windows with a little glow round each.
    for (const h of TOWN) {
      const q = seeded(h.seed);
      g.fillStyle = '#0a101c';
      g.fillRect(h.x, h.y - h.h, h.w, h.h + 4);
      g.fillStyle = '#0d1422';
      g.beginPath();
      g.moveTo(h.x - 2, h.y - h.h);
      g.lineTo(h.x + h.w / 2, h.y - h.h - h.w * 0.42);
      g.lineTo(h.x + h.w + 2, h.y - h.h);
      g.fill();
      g.fillStyle = '#a8b6cf';
      g.beginPath();
      g.moveTo(h.x - 2, h.y - h.h);
      g.lineTo(h.x + h.w / 2, h.y - h.h - h.w * 0.42);
      g.lineTo(h.x + h.w / 2 + 1, h.y - h.h - h.w * 0.42 + 2.5);
      g.lineTo(h.x + 1, h.y - h.h + 1.5);
      g.fill();
      if (h.chim) {
        g.fillStyle = '#0a101c';
        g.fillRect(h.x + h.w * 0.7, h.y - h.h - h.w * 0.42, 3, h.w * 0.3);
      }
      const n = 1 + Math.floor(h.w / 8);
      for (let k = 0; k < n; k++) {
        if (q() > 0.35 + h.win * 0.5) continue;
        const wx = h.x + 3 + k * ((h.w - 6) / Math.max(1, n - 1)) - 1.2;
        const wy = h.y - h.h + 3;
        const wf = g.createRadialGradient(wx + 1.2, wy + 1.6, 0.5, wx + 1.2, wy + 1.6, 7);
        wf.addColorStop(0, 'rgba(250,200,120,.35)');
        wf.addColorStop(1, 'rgba(250,200,120,0)');
        g.fillStyle = wf;
        g.fillRect(wx - 6, wy - 6, 15, 15);
        g.fillStyle = q() < 0.2 ? '#ffe4a8' : '#eab35c';
        g.fillRect(wx, wy, 2.4, 3.2);
      }
    }
    // The church: nave, tower, spire, a lit belfry and the clock face.
    const { x: cx, y: cy } = CHURCH;
    g.fillStyle = '#0a101c';
    g.fillRect(cx - 26, cy - 24, 44, 28);
    g.beginPath();
    g.moveTo(cx - 28, cy - 24);
    g.lineTo(cx - 4, cy - 40);
    g.lineTo(cx + 20, cy - 24);
    g.fill();
    g.fillRect(cx + 14, cy - 82, 16, 86);
    g.beginPath();
    g.moveTo(cx + 12, cy - 82);
    g.lineTo(cx + 22, cy - 134);
    g.lineTo(cx + 32, cy - 82);
    g.fill();
    g.fillStyle = '#a8b6cf';
    g.beginPath();
    g.moveTo(cx + 12, cy - 82);
    g.lineTo(cx + 22, cy - 134);
    g.lineTo(cx + 20, cy - 82);
    g.fill();
    g.fillStyle = '#eab35c';
    g.fillRect(cx + 19, cy - 76, 6, 9);
    g.fillStyle = '#f3dca6';
    g.beginPath();
    g.arc(cx + 22, cy - 56, 4.2, 0, TAU);
    g.fill();
    g.strokeStyle = '#3a2c1c';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(cx + 22, cy - 56);
    g.lineTo(cx + 22, cy - 59);
    g.moveTo(cx + 22, cy - 56);
    g.lineTo(cx + 24.4, cy - 55);
    g.stroke();
    for (const k of [0, 1, 2]) {
      g.fillStyle = '#d9a254';
      g.fillRect(cx - 20 + k * 12, cy - 16, 3, 7);
    }
    // The shore, then the lake: ice under the moon, pale streaks, its far end lost in the dark. Nov 28, /rate (mine): the shore's snow
    // was one even strip, a rule across the screen; it swells and pinches now, rocks break it, and the slope's shadow lies on the ice.
    g.fillStyle = vgrad(g, 0, 44, [[0, '#26344f'], [0.5, '#1c2840'], [1, '#121a2b']]);
    g.fillRect(-1100, 0, 2200, 44);
    const sTop = (x) => -1.5 + 2.6 * Math.sin(x * 0.011) + 1.4 * Math.sin(x * 0.037 + 1) + 0.7 * Math.sin(x * 0.13);
    const sFoot = (x) => sTop(x) + 3 + 3.5 * Math.abs(Math.sin(x * 0.017 + 2)) + 1.5 * Math.abs(Math.sin(x * 0.061));
    g.fillStyle = 'rgba(10,14,24,.35)';
    g.beginPath();
    g.moveTo(-1100, sFoot(-1100));
    for (let x = -1100; x <= 1100; x += 10) g.lineTo(x, sFoot(x) + 4 + 3 * Math.abs(Math.sin(x * 0.009)));
    for (let x = 1100; x >= -1100; x -= 10) g.lineTo(x, sFoot(x));
    g.fill();
    g.fillStyle = '#93a3be';
    g.beginPath();
    g.moveTo(-1100, sTop(-1100));
    for (let x = -1100; x <= 1100; x += 8) g.lineTo(x, sTop(x));
    for (let x = 1100; x >= -1100; x -= 8) g.lineTo(x, sFoot(x));
    g.fill();
    g.fillStyle = 'rgba(220,230,244,.55)';
    for (let x = -1100; x <= 1100; x += 8) g.fillRect(x, sTop(x) - 0.3, 8, 0.9);
    for (let x = -1080; x < 1080; x += 60 + r() * 110) {
      const w = 6 + r() * 12;
      const y = sTop(x) + 1;
      g.fillStyle = '#121a28';
      g.beginPath();
      g.ellipse(x, y + 2, w, 2.5 + r() * 2, 0, Math.PI, TAU);
      g.fill();
      g.fillStyle = 'rgba(200,212,232,.5)';
      g.beginPath();
      g.ellipse(x - w * 0.2, y + 0.4, w * 0.6, 1, 0, Math.PI, TAU);
      g.fill();
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(190,206,232,${(0.12 + r() * 0.25).toFixed(2)})`;
      g.fillRect(-1080 + r() * 2160, 8 + r() * 32, 10 + r() * 50, 1);
    }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, -1100, 1100, [[0, 'rgba(0,0,0,0)'], [0.14, 'rgba(0,0,0,1)'], [0.86, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-1100, -300, 2200, 350);
    g.globalCompositeOperation = 'source-over';
  });
const smokeSprite = () =>
  sprite('tl-smoke', [-16, -16, 32, 32], (g) => {
    const f = g.createRadialGradient(0, 0, 1, 0, 0, 16);
    f.addColorStop(0, 'rgba(150,162,186,.5)');
    f.addColorStop(1, 'rgba(150,162,186,0)');
    g.fillStyle = f;
    g.fillRect(-16, -16, 32, 32);
  });
// Dec 13 (speed, the same picture; his "so so so laggy" train): a chimney's four puffs are a quarter of their cycle apart, so the four
// together repeat every 1.25 s; one picture each 1/32 of that, a draw a chimney instead of four with a save each (128 draws a frame).
const SMOKE_N = 32;
const smokeRun = (n) =>
  sprite(`tl-smoke4-${n}`, [-50, -42, 60, 50], (g) => {
    const sm = smokeSprite();
    for (let k = 0; k < 4; k++) {
      const u = (n / SMOKE_N + k) / 4;
      g.globalAlpha = 0.35 * (1 - u) * Math.min(1, u * 6);
      const s = 0.25 + u * 0.55;
      g.save();
      g.translate(-u * 34, -u * 26);
      g.scale(s, s * 0.8);
      stamp(g, sm);
      g.restore();
    }
    g.globalAlpha = 1;
  });
// The town across the valley, its chimney smoke and the skaters' lanterns; `moonX` puts the moon's road on the ice.
export function drawTown(g, view, vx, rc, t, w, moonX) {
  if (w <= 0.01) return;
  const x0 = at(vx, rc, townR(), TOWN_P);
  if (x0 + 1100 < view.l || x0 - 1100 > view.l + view.w) return;
  g.globalAlpha = w;
  stamp(g, townSprite(), x0, SHORE);
  // Smoke off the chimneys, drifting left in the wind (`smokeRun`).
  for (const h of TOWN) {
    if (!h.chim) continue;
    const cx = x0 + h.x + h.w * 0.7 + 1.5;
    if (cx < view.l - 40 || cx > view.l + view.w + 40) continue;
    const cy = SHORE + h.y - h.h - h.w * 0.42;
    stamp(g, smokeRun(Math.floor(fract(4 * (t / 5 + h.seed * 1e-6)) * SMOKE_N) % SMOKE_N), cx, cy);
  }
  // The moon's road across the ice, rippling.
  if (Math.abs(moonX - x0) < 900) {
    for (let k = 0; k < 7; k++) {
      const y = SHORE + 8 + k * 4.5;
      const ww = 10 + k * 5 + Math.sin(t * 1.3 + k) * 3;
      g.fillStyle = `rgba(232,228,210,${(0.5 - k * 0.05).toFixed(2)})`;
      g.fillRect(moonX - ww / 2 + Math.sin(t * 0.9 + k * 2) * 2, y, ww, 1.2);
    }
  }
  // Skaters: lanterns going round on the ice, each a speck of a figure under its light.
  for (let k = 0; k < 5; k++) {
    const a = t * (0.22 + k * 0.05) + k * 1.9;
    const x = x0 - 300 + k * 150 + Math.cos(a) * 70;
    const y = SHORE + 16 + Math.sin(a) * 7;
    g.fillStyle = '#05080f';
    g.fillRect(x - 0.8, y - 5, 1.6, 5);
    light(g, '255,206,130', x + 1.5, y - 4, 5, 0.85);
    light(g, '255,190,110', x, y + 2, 14, 0.18, 4);
  }
  g.globalAlpha = 1;
}

// The rival: another of the Boss's trains on the far shore. It comes up from behind faster than us, runs level, then crosses a trestle
// and goes into the mountain ahead.
const RIV_P = 0.15;
const RIV_Y = 300;
const rivR = () => segR('valley');
const PORTAL = () => rivR() + 11800;
const TRESTLE = () => PORTAL() - 2700;
const TRESTLE_W = 230;
const RIV_LEN = 560;
const rivalSprite = () =>
  sprite('tl-rival', [-RIV_LEN - 4, -38, RIV_LEN + 24, 42], (g) => {
    const r = seeded(808);
    // Engine (front at 0): cowcatcher, boiler, stack, dome, cab; then the tender; then the cars back to -RIV_LEN.
    g.fillStyle = '#080b12';
    g.beginPath();
    g.moveTo(14, 0);
    g.lineTo(4, -8);
    g.lineTo(4, 0);
    g.fill();
    g.fillRect(-44, -18, 48, 14);
    g.fillRect(-36, -30, 6, 13);
    g.fillRect(-22, -22, 8, 5);
    g.fillRect(-64, -26, 22, 22);
    g.fillStyle = '#2a3346';
    g.fillRect(-44, -18, 48, 1.4);
    g.fillRect(-64, -26, 22, 1.4);
    g.fillStyle = '#eab35c';
    g.fillRect(-60, -22, 6, 6);
    g.fillStyle = '#080b12';
    g.fillRect(-100, -16, 34, 12);
    let x = -104;
    while (x > -RIV_LEN) {
      const w = 64;
      g.fillStyle = '#090d15';
      g.fillRect(x - w, -20, w, 16);
      g.fillStyle = '#28324a';
      g.fillRect(x - w, -21, w, 1.5);
      for (let k = 0; k < 7; k++) {
        const lit = r() < 0.78;
        g.fillStyle = lit ? (r() < 0.2 ? '#ffe2a2' : '#e7ae58') : '#141a26';
        g.fillRect(x - w + 4 + k * 8.6, -16, 4.6, 5);
      }
      x -= w + 4;
    }
    g.fillStyle = '#05070c';
    g.fillRect(-RIV_LEN, -4, RIV_LEN + 14, 4);
  });
const trestleSprite = () =>
  sprite('tl-trestle', [-6, -4, TRESTLE_W + 12, 150], (g) => {
    g.strokeStyle = '#0c121e';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let x = 0; x <= TRESTLE_W; x += TRESTLE_W / 6) {
      g.moveTo(x, 0);
      g.lineTo(x - 8, 146);
      g.moveTo(x, 0);
      g.lineTo(x + 8, 146);
    }
    for (let y = 24; y < 146; y += 30) {
      g.moveTo(-6, y);
      g.lineTo(TRESTLE_W + 6, y);
    }
    for (let x = 0; x < TRESTLE_W; x += TRESTLE_W / 6)
      for (let y = 0; y < 120; y += 30) {
        g.moveTo(x, y);
        g.lineTo(x + TRESTLE_W / 6, y + 30);
      }
    g.stroke();
    g.fillStyle = '#0c121e';
    g.fillRect(-6, -2, TRESTLE_W + 12, 5);
    g.fillStyle = 'rgba(160,176,204,.55)';
    g.fillRect(-6, -3, TRESTLE_W + 12, 1.2);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vgrad(g, 0, 146, [[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-6, -4, TRESTLE_W + 12, 150);
    g.globalCompositeOperation = 'source-over';
  });
// The spur the line goes into: a ridge of rock coming down to the shore, the portal on its near (left) face.
const spurSprite = () =>
  sprite('tl-spur', [-40, -160, 520, 200], (g) => {
    const top = (x) => -44 - 96 * Math.sin(clamp01((x + 30) / 470) * Math.PI * 0.85) - 5 * Math.sin(x * 0.045);
    const edge = [];
    for (let x = -40; x <= 480; x += 6) edge.push([x, top(x)]);
    g.fillStyle = '#0f1726';
    g.beginPath();
    g.moveTo(-40, 40);
    for (const [x, y] of edge) g.lineTo(x, y);
    g.lineTo(480, 40);
    g.fill();
    g.save();
    g.clip();
    // Moonlight on its near (left) shoulder, and the haze at its foot.
    g.fillStyle = hgrad(g, -40, 260, [[0, 'rgba(120,140,178,.2)'], [1, 'rgba(120,140,178,0)']]);
    g.fillRect(-40, -160, 300, 200);
    g.fillStyle = vgrad(g, -60, 40, [[0, 'rgba(26,38,60,0)'], [1, 'rgba(26,38,60,.7)']]);
    g.fillRect(-40, -60, 520, 100);
    g.restore();
    // Its snow cap: one band swelling and thinning along the crest.
    g.fillStyle = 'rgba(176,192,218,.6)';
    g.beginPath();
    for (const [x, y] of edge) g.lineTo(x, y - 0.5);
    for (let k = edge.length - 1; k >= 0; k--) {
      const [x, y] = edge[k];
      g.lineTo(x, y + 2 + Math.abs(Math.sin(x * 0.031)) * 5);
    }
    g.fill();
    // The portal: dressed stone round a black mouth at the line's level.
    g.fillStyle = '#232b3a';
    g.beginPath();
    g.moveTo(-4, 0);
    g.lineTo(-4, -30);
    g.quadraticCurveTo(14, -46, 32, -30);
    g.lineTo(32, 0);
    g.fill();
    g.fillStyle = '#020306';
    g.beginPath();
    g.moveTo(2, 0);
    g.lineTo(2, -26);
    g.quadraticCurveTo(14, -38, 26, -26);
    g.lineTo(26, 0);
    g.fill();
    g.fillStyle = 'rgba(176,192,218,.55)';
    g.fillRect(-6, -40, 40, 2);
  });
const rivalF = (phi) => mix(-7200, 420, smooth(phi / 7200)) + 40 * Math.sin(phi * 0.0009);
export function drawRival(g, view, vx, rc, t, w) {
  if (w <= 0.01) return;
  const l = view.l;
  const right = view.l + view.w;
  const xp = at(vx, rc, PORTAL(), RIV_P);
  const xb = at(vx, rc, TRESTLE(), RIV_P);
  const phi = near(rc, rivR() + 6000) - rivR();
  const xe = vx + rivalF(phi) * RIV_P;
  g.globalAlpha = w;
  // The line along the shore: a cut ledge, its lip lit; a gap where the trestle carries it. Nov 28, /rate (mine): drawn as one rule it
  // read as a line ruled across the screen; its foot and its snow wander now, fixed to the shore as it slides.
  const sh = (rc - vx) * RIV_P;
  const ledge = (a, b) => {
    if (b <= a) return;
    const x0 = Math.floor(a / 6) * 6;
    const foot = (x) => RIV_Y + 5 + 2.2 * Math.sin((x + sh) * 0.031) + 1.4 * Math.sin((x + sh) * 0.11 + 2);
    const lip = (x) => RIV_Y - 1.6 + 0.7 * Math.sin((x + sh) * 0.047 + 1);
    g.fillStyle = '#0c121e';
    g.beginPath();
    g.moveTo(x0, RIV_Y - 1);
    for (let x = x0; x <= b + 6; x += 6) g.lineTo(x, foot(x));
    g.lineTo(b + 6, RIV_Y - 1);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(160,176,204,.42)';
    g.beginPath();
    g.moveTo(x0, RIV_Y - 0.6);
    for (let x = x0; x <= b + 6; x += 6) g.lineTo(x, lip(x));
    for (let x = Math.ceil((b + 6) / 6) * 6; x >= x0; x -= 6) g.lineTo(x, lip(x) + 1 + Math.max(0, Math.sin((x + sh) * 0.07)) * 1.2);
    g.closePath();
    g.fill();
  };
  ledge(Math.max(l - 10, xb + TRESTLE_W > l ? Math.min(xb, right) : l - 10) === l - 10 && xb > right ? l - 10 : l - 10, Math.min(right + 10, xb));
  ledge(Math.max(l - 10, xb + TRESTLE_W), right + 10);
  if (xb + TRESTLE_W > l - 20 && xb < right + 20) stamp(g, trestleSprite(), xb, RIV_Y);
  // The train, the part past the mouth gone into the mountain.
  if (xe > l - 20 && xe - RIV_LEN < right + 20) {
    g.save();
    g.beginPath();
    g.rect(l - 40, view.t - 100, Math.max(0, xp + 14 - (l - 40)), 900);
    g.clip();
    stamp(g, rivalSprite(), xe, RIV_Y - 1);
    // Smoke torn back off its stack; its lamp and the beam ahead on the line.
    const sm = smokeSprite();
    for (let k = 0; k < 9; k++) {
      const u = fract(t / 2.6 + k / 9);
      const x = xe - 33 - u * 150;
      g.globalAlpha = w * 0.4 * (1 - u) * Math.min(1, u * 8);
      const s = 0.3 + u * 0.9;
      g.save();
      g.translate(x, RIV_Y - 32 - u * 16 - Math.sin(u * 6 + k) * 3);
      g.scale(s, s * 0.7);
      stamp(g, sm);
      g.restore();
    }
    g.globalAlpha = w;
    g.restore();
    if (xe < xp + 10) {
      light(g, '255,236,190', xe + 3, RIV_Y - 10, 4, 0.9);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = w * 0.45;
      g.translate(xe + 4, RIV_Y - 10);
      g.scale(0.2, 0.14);
      stamp(g, beamSprite());
      g.restore();
    }
  }
  if (xp + 480 > l && xp - 40 < right) stamp(g, spurSprite(), xp, RIV_Y + 1);
  g.globalAlpha = 1;
}

// ---------- The forest: elk running along a moonlit rise ----------
const ELK_P = 0.3;
export const ELK_FIELD = () => [segR('forest') + 2600, segR('forest') + 8200];
const RISE_Y = 316;
const riseSprite = () => {
  const [a, b] = ELK_FIELD();
  const W = (b - a) * ELK_P;
  return sprite('tl-rise', [-80, -30, W + 160, 120], (g) => {
    const y = (x) => -10 * Math.sin(clamp01(x / W) * Math.PI) + 3 * Math.sin(x * 0.02) + (x < 0 ? -x * 0.2 : x > W ? (x - W) * 0.2 : 0);
    g.fillStyle = vgrad(g, -20, 90, [[0, '#a4b2cc'], [0.3, '#6e7c98'], [1, '#2a3550']]);
    g.beginPath();
    g.moveTo(-80, 90);
    for (let x = -80; x <= W + 80; x += 10) g.lineTo(x, y(x));
    g.lineTo(W + 80, 90);
    g.fill();
    g.fillStyle = 'rgba(220,228,242,.7)';
    for (let x = -60; x <= W + 60; x += 10) g.fillRect(x, y(x) - 0.5, 10, 1.5);
    const r = seeded(13);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(40,52,76,.25)';
      g.beginPath();
      g.ellipse(r() * W, 14 + r() * 50, 20 + r() * 50, 2 + r() * 2, 0, 0, TAU);
      g.fill();
    }
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, -80, W + 80, [[0, 'rgba(0,0,0,0)'], [0.08, 'rgba(0,0,0,1)'], [0.92, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-80, -30, W + 160, 120);
    g.globalCompositeOperation = 'source-over';
  });
};
// An elk at a gallop, facing right, baked in 8 frames; bulls carry antlers. Rim of moonlight up its back.
const elkSprite = (f, bull) =>
  sprite(`tl-elk-${f}-${bull ? 1 : 0}`, [-20, -30, 42, 34], (g) => {
    const ph = (f / 8) * TAU;
    const bob = Math.sin(ph * 2) * 1.2;
    const leg = (x, y, a, len) => {
      const kx = x + Math.sin(a) * len * 0.55;
      const ky = y + Math.cos(a) * len * 0.55;
      g.moveTo(x, y);
      g.lineTo(kx, ky);
      g.lineTo(kx + Math.sin(a * 0.4 - 0.3) * len * 0.5, ky + len * 0.48);
    };
    const shape = (dx, dy) => {
      g.save();
      g.translate(dx, dy + bob);
      g.beginPath();
      g.ellipse(0, -13, 11, 5.4, -0.05, 0, TAU);
      g.moveTo(7, -15);
      g.lineTo(13, -23);
      g.lineTo(17, -22);
      g.lineTo(11, -12);
      g.fill();
      g.beginPath();
      g.ellipse(16.5, -23, 3.6, 2, 0.35, 0, TAU);
      g.fill();
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      leg(7, -10, Math.sin(ph) * 0.8, 11);
      leg(5, -10, Math.sin(ph + 0.6) * 0.8, 11);
      leg(-8, -11, Math.sin(ph + Math.PI) * 0.8, 11);
      leg(-6, -11, Math.sin(ph + Math.PI + 0.6) * 0.8, 11);
      g.stroke();
      if (bull) {
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(14, -25);
        g.quadraticCurveTo(9, -33, 3, -32);
        g.moveTo(11, -29);
        g.lineTo(11, -33);
        g.moveTo(7, -31);
        g.lineTo(6, -35);
        g.stroke();
      }
      g.restore();
    };
    g.fillStyle = g.strokeStyle = 'rgba(180,194,220,.8)';
    shape(-0.8, -0.9);
    g.fillStyle = g.strokeStyle = '#0a0f19';
    shape(0, 0);
  });
const HERD = [[0, 0, 1], [-26, 3, 0], [-44, -2, 0], [-62, 4, 1], [-84, 1, 0], [-100, 5, 0], [-124, 0, 0]];
export function drawElk(g, view, vx, rc, t) {
  const [a, b] = ELK_FIELD();
  const xa = at(vx, rc, a, ELK_P);
  const W = (b - a) * ELK_P;
  if (xa + W + 80 < view.l || xa - 80 > view.l + view.w) return;
  stamp(g, riseSprite(), xa, RISE_Y);
  // The herd runs at 0.8 of our speed: the train pulls past them; they go into the trees at the far end.
  const ra = near(a, rc);
  const lead = ra + 1500 + 0.8 * (rc - ra);
  for (const [dx, dy, bull] of HERD) {
    const R = lead + dx / ELK_P;
    if (R < ra + 150 || R > ra + (b - a) - 150) continue;
    const x = vx + (R - rc) * ELK_P;
    if (x < view.l - 30 || x > view.l + view.w + 30) continue;
    const u = (R - ra) / (b - a);
    const y = RISE_Y - 10 * Math.sin(u * Math.PI) + 3 * Math.sin((R - ra) * ELK_P * 0.02) + dy * 0.3 + 2;
    const f = Math.floor(t * 14 + dx * 0.13) & 7;
    g.save();
    g.translate(x, y);
    g.scale(1.35, 1.35);
    stamp(g, elkSprite(f, bull));
    g.restore();
    // Snow kicked up behind.
    g.fillStyle = 'rgba(220,228,242,.35)';
    g.fillRect(x - 16 - ((t * 60 + dx) % 10), y - 1 - ((t * 7 + dx) % 3), 2, 1.2);
  }
}
// Is route position R (a far pine on the elk's layer) in their clearing?
export const inElkField = (R) => {
  const [a, b] = ELK_FIELD();
  const rr = wrap(R);
  return rr > a + 250 && rr < b - 250;
};

// ---------- The falls: wolves on the cliff top, one howling at the moon now and then ----------
const wolfSprite = (howl) =>
  sprite(`tl-wolf-${howl ? 1 : 0}`, [-14, -16, 28, 18], (g) => {
    const shape = (dx, dy) => {
      g.save();
      g.translate(dx, dy);
      g.beginPath();
      // Sitting: haunch, chest up, head.
      g.ellipse(-3, -4, 7, 4, 0, 0, TAU);
      g.moveTo(-1, -6);
      g.lineTo(3, -12);
      g.lineTo(6, -11);
      g.lineTo(5, -2);
      g.lineTo(-2, 0);
      g.fill();
      g.beginPath();
      if (howl) {
        g.moveTo(3, -11);
        g.lineTo(5, -16);
        g.lineTo(7.5, -15.5);
        g.lineTo(6.5, -10);
      } else {
        g.moveTo(2, -12);
        g.lineTo(9, -12);
        g.lineTo(8, -10);
        g.lineTo(4, -9);
        g.moveTo(3, -12);
        g.lineTo(4, -14.5);
        g.lineTo(5, -12);
      }
      g.fill();
      // Tail along the ground.
      g.beginPath();
      g.moveTo(-9, -2);
      g.quadraticCurveTo(-13, -1, -13, 0);
      g.lineTo(-9, 0);
      g.fill();
      g.restore();
    };
    g.fillStyle = 'rgba(170,186,214,.75)';
    shape(-0.7, -0.8);
    g.fillStyle = '#060a12';
    shape(0, 0);
  });
// x, y: where each sits (the falls' cliff top, train.js); the middle one howls for 3 s in every 11.
export function drawWolves(g, spots, t) {
  spots.forEach(([x, y], k) => {
    const howl = k === 1 && fract(t / 11) < 0.27;
    g.save();
    g.translate(x, y);
    if (k === 2) g.scale(-1, 1);
    stamp(g, wolfSprite(howl));
    g.restore();
  });
}

// ---------- The viaduct: a cable car's span across the sky over the gorge ----------
const CAB_P = 0.25;
const CAB_TOP = 96;
const cableTowers = () => [segR('viaduct') + 900, segEnd('viaduct') - 900];
const cableTowerSprite = () =>
  sprite('tl-ctower', [-30, -6, 60, 250], (g) => {
    // Solid tapering legs (a lattice of thin strokes read as a string of beads far off), a few panels of bracing, moon on the left leg.
    const legX = (y, side) => side * (6 + 12 * ((y - 6) / 234));
    for (const side of [-1, 1]) {
      g.fillStyle = '#0d131f';
      g.beginPath();
      g.moveTo(legX(6, side) - 1.6, 6);
      g.lineTo(legX(6, side) + 1.6, 6);
      g.lineTo(legX(240, side) + 2.4, 240);
      g.lineTo(legX(240, side) - 2.4, 240);
      g.fill();
    }
    g.fillStyle = 'rgba(150,168,200,.35)';
    g.beginPath();
    g.moveTo(legX(6, -1) - 1.6, 6);
    g.lineTo(legX(6, -1) - 0.6, 6);
    g.lineTo(legX(240, -1) - 1.2, 240);
    g.lineTo(legX(240, -1) - 2.4, 240);
    g.fill();
    g.strokeStyle = '#0d131f';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let y = 30; y < 230; y += 50) {
      const y2 = y + 50;
      g.moveTo(legX(y, -1), y);
      g.lineTo(legX(y2, 1), y2);
      g.moveTo(legX(y, 1), y);
      g.lineTo(legX(y2, -1), y2);
      g.moveTo(legX(y, -1), y);
      g.lineTo(legX(y, 1), y);
    }
    g.stroke();
    // The head: a cross-arm with the sheaves either side.
    g.fillStyle = '#0d131f';
    g.fillRect(-24, 0, 48, 6);
    for (const x of [-18, 18]) {
      g.beginPath();
      g.arc(x, 0, 4, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(170,186,214,.5)';
    g.fillRect(-24, -0.5, 48, 1.2);
    g.fillStyle = 'rgba(255,70,50,.9)';
    g.fillRect(-1.5, -4, 3, 3);
  });
const cabinSprite = (k) =>
  sprite(`tl-cabin-${k}`, [-14, -2, 28, 34], (g) => {
    g.strokeStyle = '#0a0f18';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 12);
    g.moveTo(-5, 1);
    g.lineTo(5, 1);
    g.stroke();
    g.fillStyle = '#0c111b';
    g.beginPath();
    g.roundRect(-12, 12, 24, 18, 3);
    g.fill();
    g.fillStyle = '#2b354b';
    g.fillRect(-12, 12, 24, 1.6);
    g.fillStyle = k ? '#e7ae58' : '#ffe0a0';
    for (let i = 0; i < 4; i++) g.fillRect(-10 + i * 5.5, 16, 3.8, 6);
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(-12, 26, 24, 4);
  });
// The two ropes sag between the towers; two cabins shuttle on them, one up as the other comes down (46 s each way).
export function drawCable(g, view, vx, rc, t) {
  const [A, B] = cableTowers();
  const xa = at(vx, rc, A, CAB_P);
  const xb = xa + (B - A) * CAB_P;
  if (xb < view.l - 40 || xa > view.l + view.w + 40) return;
  for (const x of [xa, xb]) if (x > view.l - 40 && x < view.l + view.w + 40) stamp(g, cableTowerSprite(), x, CAB_TOP);
  const ropeY = (s, k) => CAB_TOP + k * 3 + 90 * 4 * s * (1 - s);
  const l = Math.max(view.l - 10, xa);
  const right = Math.min(view.l + view.w + 10, xb);
  g.strokeStyle = 'rgba(8,12,20,.9)';
  g.lineWidth = 1;
  for (const k of [0, 1]) {
    g.beginPath();
    for (let x = l; x <= right + 12; x += 12) {
      const s = clamp01((x - xa) / (xb - xa));
      if (x === l) g.moveTo(x, ropeY(s, k) - 1 + k * 2);
      else g.lineTo(x, ropeY(s, k) - 1 + k * 2);
    }
    g.stroke();
  }
  const s1 = 0.5 - 0.44 * Math.cos((TAU * t) / 40);
  for (const [s, k] of [[s1, 0], [1 - s1, 1]]) {
    const x = mix(xa, xb, s);
    if (x < view.l - 20 || x > view.l + view.w + 20) continue;
    const y = ropeY(s, k) - 1 + k * 2;
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(t * 1.1 + k) * 0.035);
    stamp(g, cabinSprite(k));
    g.restore();
    light(g, '255,200,120', x, y + 22, 26, 0.16);
  }
}

// ---------- The slopes: the Boss's car racing us on the mountain road, through an avalanche shed ----------
const ROAD_P = 0.3;
const ROAD_Y = 266;
const roadY = (R) => ROAD_Y + 6 * Math.sin(wrap(R) * 0.0011) + 3 * Math.sin(wrap(R) * 0.0031 + 1);
const SHED = () => segR('slopes') + 9400;
const SHED_W = 150;
const carSprite = () =>
  sprite('tl-car', [-22, -14, 46, 16], (g) => {
    g.fillStyle = '#05070c';
    g.beginPath();
    g.moveTo(-20, -3);
    g.lineTo(-19, -7);
    g.lineTo(-11, -8);
    g.lineTo(-7, -13);
    g.lineTo(5, -13);
    g.lineTo(9, -8);
    g.lineTo(20, -7);
    g.lineTo(21, -3);
    g.closePath();
    g.fill();
    // Fenders over the wheels, the chrome line, the moon on its roof.
    for (const x of [-12, 13]) {
      g.beginPath();
      g.arc(x, -3, 4.2, Math.PI, 0);
      g.fill();
      g.fillStyle = '#9aa6ba';
      g.beginPath();
      g.arc(x, -1.5, 1.2, 0, TAU);
      g.fill();
      g.fillStyle = '#05070c';
    }
    g.fillStyle = '#05070c';
    for (const x of [-12, 13]) {
      g.beginPath();
      g.arc(x, -1.5, 3, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#9aa6ba';
    for (const x of [-12, 13]) g.fillRect(x - 0.8, -2.3, 1.6, 1.6);
    g.fillStyle = 'rgba(190,204,228,.8)';
    g.fillRect(-7, -13.4, 12, 1);
    g.fillRect(-19, -6.4, 39, 0.7);
    g.fillStyle = '#28324a';
    g.fillRect(-5.5, -11.5, 4.5, 3.4);
    g.fillRect(0, -11.5, 4.5, 3.4);
  });
const shedSprite = () =>
  sprite('tl-shed', [-30, -60, SHED_W + 60, 70], (g) => {
    // The slope it's dug into, burying its back and running over its roof (an avalanche shed, not a shelter).
    g.fillStyle = '#141c2b';
    g.beginPath();
    g.moveTo(-30, -14);
    g.quadraticCurveTo(-10, -30, 10, -40);
    g.lineTo(SHED_W - 10, -48);
    g.quadraticCurveTo(SHED_W + 14, -36, SHED_W + 30, -14);
    g.fill();
    g.fillStyle = 'rgba(176,190,214,.6)';
    g.beginPath();
    g.moveTo(-30, -14);
    g.quadraticCurveTo(-10, -30, 10, -40);
    g.lineTo(SHED_W - 10, -48);
    g.quadraticCurveTo(SHED_W + 14, -36, SHED_W + 30, -14);
    g.quadraticCurveTo(SHED_W + 12, -34, SHED_W - 12, -44);
    g.lineTo(10, -36);
    g.quadraticCurveTo(-10, -27, -30, -14);
    g.fill();
    // The uphill wall behind, the roof slab with snow, the pillars in front (the car shows between them).
    g.fillStyle = '#111827';
    g.fillRect(0, -22, SHED_W, 22);
    g.fillStyle = '#1c2434';
    g.fillRect(-4, -24, SHED_W + 8, 5);
    g.fillStyle = '#b4c1d6';
    g.beginPath();
    g.moveTo(-6, -24);
    for (let x = -6; x <= SHED_W + 6; x += 8) g.lineTo(x, -26 - Math.abs(Math.sin(x * 0.11)) * 1.6);
    g.lineTo(SHED_W + 6, -23);
    g.lineTo(-6, -23);
    g.fill();
    g.fillStyle = '#181f2e';
    for (let x = 0; x <= SHED_W; x += SHED_W / 6) g.fillRect(x - 2, -20, 4, 22);
    g.fillStyle = 'rgba(150,166,196,.3)';
    for (let x = 0; x <= SHED_W; x += SHED_W / 6) g.fillRect(x - 2, -20, 1, 22);
  });
// The car's offset from us along the road (route units): it comes up from behind, runs with us, pulls away.
const carF = (phi) => -2900 + phi * 0.34 + 280 * Math.sin(phi * 0.0011);
export function drawCarRoad(g, view, vx, rc, t, w) {
  if (w <= 0.01) return;
  const l = view.l - 10;
  const right = view.l + view.w + 10;
  g.globalAlpha = w;
  // The road: a packed-snow shelf across the slope, lit along its outer bank, its guard posts.
  const top = [];
  for (let x = l; x <= right + 10; x += 10) top.push([x, roadY(rc + (x - vx) / ROAD_P)]);
  const strip = (y0, y1, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    for (const [x, y] of top) g.lineTo(x, y + y0);
    for (let k = top.length - 1; k >= 0; k--) g.lineTo(top[k][0], top[k][1] + y1);
    g.fill();
  };
  // The cut bank above it with snow on its lip, the packed snow of the road, its ruts, the drop below its outer edge.
  strip(-11, -3, '#141c2b');
  strip(-12, -10, 'rgba(176,190,214,.7)');
  strip(-3, 3.5, '#6c7a96');
  strip(-0.6, 0.4, 'rgba(40,50,70,.55)');
  strip(1.6, 2.4, 'rgba(40,50,70,.45)');
  strip(3.5, 9, 'rgba(8,12,20,.6)');
  g.strokeStyle = 'rgba(200,212,232,.8)';
  g.lineWidth = 1;
  g.beginPath();
  for (const [x, y] of top) g.lineTo(x, y + 3.5);
  g.stroke();
  g.fillStyle = 'rgba(214,222,236,.8)';
  const step = 44 / ROAD_P;
  for (let R = Math.floor((rc + (l - vx) / ROAD_P) / step) * step; R < rc + (right - vx) / ROAD_P; R += step) {
    const x = vx + (R - rc) * ROAD_P;
    g.fillRect(x, roadY(R) - 0.5, 1.4, 4);
  }
  // The car.
  const s0 = segR('slopes');
  const phi = near(rc, s0 + 7700) - s0;
  const Rc = rc + carF(phi);
  const xc = vx + carF(phi) * ROAD_P;
  if (xc > l - 60 && xc < right + 60) {
    const y = roadY(Rc);
    const a = Math.atan2(roadY(Rc + 30) - roadY(Rc - 30), 60 * ROAD_P);
    g.save();
    g.translate(xc, y + 0.5);
    g.rotate(a);
    g.scale(1.5, 1.5);
    stamp(g, carSprite());
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = w * 0.85;
    g.translate(21, -5);
    g.scale(0.4, 0.16);
    stamp(g, beamSprite());
    g.restore();
    g.restore();
    light(g, '255,236,190', xc + 30, y - 7, 5, 1);
    light(g, '255,220,160', xc + 90, y + 1, 60, 0.22, 8);
    light(g, '255,60,40', xc - 30, y - 6, 3, 0.85);
  }
  const xs = at(vx, rc, SHED(), ROAD_P);
  if (xs + SHED_W * 1.4 + 40 > l && xs - 40 < right) {
    g.save();
    g.translate(xs, roadY(SHED()) + 3.5);
    g.scale(1.4, 1.4);
    stamp(g, shedSprite());
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- Track-side: the signal boxes, their men, a water tower ----------
// Route positions; the second has the water tower. Track-side pines keep clear of them (sbClear).
const BOXES = () => [
  [segEnd('forest') - 1400, false],
  [segR('slopes') + 5200, true],
];
export const sbClear = (R) => BOXES().some(([b]) => Math.abs(wrap(R) - b) < 320);
const SB_Z = 150;
const boxSprite = () =>
  sprite('tl-sbox', [-50, -150, 100, 152], (g) => {
    // Brick base with a door; timber cabin above with its windows all round; a hipped roof with snow; the chimney.
    g.fillStyle = '#20150f';
    g.fillRect(-36, -60, 72, 60);
    for (let y = -56; y < 0; y += 6) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(-36, y, 72, 1);
      for (let x = -36 + ((y / 6) % 2 ? 0 : 5); x < 36; x += 10) g.fillRect(x, y - 5, 1, 5);
    }
    g.fillStyle = 'rgba(160,176,204,.18)';
    g.fillRect(-36, -60, 5, 60);
    g.fillStyle = '#0a0806';
    g.fillRect(10, -30, 14, 30);
    g.fillStyle = '#2a2a30';
    g.fillRect(-42, -64, 84, 5);
    g.fillStyle = '#3a2c20';
    g.fillRect(-40, -104, 80, 40);
    g.fillStyle = '#f0c27a';
    g.fillRect(-35, -98, 70, 22);
    // Him at his levers against the light; the frame bars.
    g.fillStyle = '#120d0a';
    g.beginPath();
    g.ellipse(6, -92, 3.6, 4, 0, 0, TAU);
    g.fill();
    g.fillRect(2, -88, 8, 12);
    g.fillRect(-8, -84, 2, 8);
    g.fillRect(-14, -82, 2, 6);
    g.fillStyle = '#3a2c20';
    for (let x = -35; x <= 35; x += 14) g.fillRect(x - 1.2, -98, 2.4, 22);
    g.fillRect(-35, -88, 70, 1.6);
    g.fillStyle = '#2a1f17';
    g.fillRect(-40, -76, 80, 12);
    g.fillStyle = '#e6dcc4';
    g.fillRect(-20, -73, 40, 6);
    g.fillStyle = '#111';
    g.font = '600 4.6px Sora, sans-serif';
    g.textAlign = 'center';
    g.fillText('NORTH CUT', 0, -68.6);
    g.textAlign = 'left';
    g.fillStyle = '#16181e';
    g.beginPath();
    g.moveTo(-48, -104);
    g.lineTo(-22, -124);
    g.lineTo(22, -124);
    g.lineTo(48, -104);
    g.fill();
    g.fillStyle = '#ccd6e6';
    g.beginPath();
    g.moveTo(-48, -104);
    g.lineTo(-22, -126);
    g.lineTo(22, -126);
    g.lineTo(30, -119);
    g.lineTo(-20, -119);
    g.lineTo(-40, -102);
    g.fill();
    g.fillStyle = '#20150f';
    g.fillRect(18, -140, 8, 22);
    g.fillStyle = '#ccd6e6';
    g.fillRect(17, -142, 10, 3);
    // The stair up its left side to the landing.
    g.strokeStyle = '#1a140f';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-36, -64);
    g.lineTo(-50, -64);
    g.moveTo(-50, -64);
    g.lineTo(-50, 0);
    for (let k = 0; k < 8; k++) {
      g.moveTo(-36 - k * 1.6, -8 * k);
      g.lineTo(-44 - k * 1.6, -8 * k);
    }
    g.stroke();
  });
const tankSprite = () =>
  sprite('tl-tank', [-34, -170, 68, 172], (g) => {
    g.strokeStyle = '#120e0b';
    g.lineWidth = 3;
    g.beginPath();
    for (const x of [-22, -8, 8, 22]) {
      g.moveTo(x, -104);
      g.lineTo(x * 1.15, 0);
    }
    g.moveTo(-24, -70);
    g.lineTo(24, -36);
    g.moveTo(24, -70);
    g.lineTo(-24, -36);
    g.stroke();
    g.fillStyle = hgrad(g, -28, 28, [[0, '#4a3a2a'], [0.35, '#3a2c20'], [1, '#1d150f']]);
    g.fillRect(-28, -150, 56, 46);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = -24; x < 28; x += 7) g.fillRect(x, -150, 1, 46);
    g.fillStyle = '#0e0a07';
    for (const y of [-140, -124, -110]) g.fillRect(-29, y, 58, 2);
    g.fillStyle = '#ccd6e6';
    g.beginPath();
    g.moveTo(-31, -150);
    g.lineTo(0, -168);
    g.lineTo(31, -150);
    g.fill();
    g.fillStyle = '#16181e';
    g.beginPath();
    g.moveTo(-31, -150);
    g.lineTo(31, -150);
    g.lineTo(26, -147);
    g.lineTo(-26, -147);
    g.fill();
    // The spout swung back along the tank.
    g.strokeStyle = '#120e0b';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(28, -112);
    g.lineTo(44, -100);
    g.stroke();
  });
// The man on the landing waving us through: coat, cap, his lantern swinging in an arc.
function lanternMan(g, x, y, t) {
  const a = Math.sin(t * 6.5) * 0.9;
  g.fillStyle = '#0b0807';
  g.fillRect(x - 3, y - 8, 2.4, 8);
  g.fillRect(x + 0.6, y - 8, 2.4, 8);
  g.beginPath();
  g.moveTo(x - 4.5, y - 7);
  g.lineTo(x - 3.5, y - 21);
  g.lineTo(x + 3.5, y - 21);
  g.lineTo(x + 4.5, y - 7);
  g.fill();
  g.beginPath();
  g.arc(x, y - 24, 3.4, 0, TAU);
  g.fill();
  g.fillRect(x - 4, y - 28, 8, 2.4);
  g.fillRect(x - 2.6, y - 30, 5.2, 2.6);
  const hx = x + 2.5 + Math.sin(a) * 10;
  const hy = y - 19 - Math.cos(a) * 10;
  g.strokeStyle = '#0b0807';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(x + 2.5, y - 19);
  g.lineTo(hx, hy);
  g.stroke();
  // His coat caught by the lantern on its side.
  g.fillStyle = 'rgba(255,196,120,.55)';
  g.fillRect(x + (Math.sin(a) > 0 ? 2.6 : -4.4), y - 20, 1.8, 13);
  g.fillRect(x - 2.4, y - 27.4, 4.8, 1.2);
  g.fillStyle = '#18120d';
  g.fillRect(hx - 2, hy, 4, 5);
  g.fillStyle = '#ffd690';
  g.fillRect(hx - 1.2, hy + 1, 2.4, 3);
  light(g, '255,210,140', hx, hy + 2.5, 7, 0.9);
  light(g, '255,180,100', hx, hy + 2.5, 30, 0.22);
}
// The home signal: a tall post, its arm level (danger) until the engine nears it, up (clear) while the train goes by, level after the van.
function semaphore(g, x, t) {
  const front = CARS[CARS.length - 1].x + CARS[CARS.length - 1].w;
  const clear = smooth((front + 420 - x) / 160) * smooth((x + 260) / 160);
  const a = -0.75 * clear;
  const top = 464 - 176;
  g.fillStyle = '#16181e';
  g.fillRect(x - 2, top, 4, 176);
  g.fillStyle = 'rgba(160,176,204,.3)';
  g.fillRect(x - 2, top, 1, 176);
  for (let y = top + 20; y < 460; y += 12) {
    g.fillStyle = '#16181e';
    g.fillRect(x - 5, y, 10, 1.4);
  }
  g.save();
  g.translate(x + 2, top + 8);
  g.rotate(a);
  g.fillStyle = '#8f1d16';
  g.fillRect(0, -3, 30, 6);
  g.fillStyle = '#e6dcc4';
  g.fillRect(22, -3, 3, 6);
  g.restore();
  light(g, clear > 0.5 ? '235,240,220' : '255,70,50', x - 4, top + 12, 4, 0.9);
}
export function drawSignalBoxes(g, vx, view, rc, t) {
  const s = t * V;
  for (const [R, tank] of BOXES()) {
    const x = near(R, rc) - s;
    if (x < view.l - 600 || x > view.l + view.w + 600) continue;
    onPlane(g, vx, SB_Z, () => {
      if (tank) stamp(g, tankSprite(), x - 120, 464);
      stamp(g, boxSprite(), x, 464);
      semaphore(g, x + 110, t);
      lanternMan(g, x - 43, 400, t);
      // The windows' light on the snow in front.
      light(g, '255,200,130', x, 380, 70, 0.22, 30);
    });
  }
}

// Bakes everything above at once on the train's first frame (under the film's fade), not mid-ride where a bake is a hitch.
export function warmLand() {
  for (const k of [0, 1, 2]) cloudSprite(k);
  for (let f = 0; f < 8; f++) for (const b of [true, false]) elkSprite(f, b);
  for (const h of [true, false]) wolfSprite(h);
  for (const k of [0, 1]) cabinSprite(k);
  [beamSprite, townSprite, smokeSprite, rivalSprite, trestleSprite, spurSprite, riseSprite, cableTowerSprite, carSprite, shedSprite, boxSprite, tankSprite].forEach((f) => f());
}
