// THE CROWN's rooms, painted (Area 1, Nov 16; docs/club.md; rules club.js, live layer crown.js). Each floor is one band of the world:
// the rope's shaft on its left (raw concrete, conduit, the floor's number stencilled, a caged lamp), the wired glass into the room, the
// room itself, its outer wall with the window onto the snow, the slab over it and the slab under it in section. Nothing above the ceiling
// or under the floor shows another room: it's concrete, ducts and dark. Built to docs/art-upgrade.md: the floor's top the brightest line,
// the play plane dark and saturated, light behind it, contact shadows under every prop. Quiet black and gold, no purple. Every shape,
// colour, sign and gag here is mine, unconfirmed (Adrian's: the club, dark like a real club, every floor its own, some empty, realistic in
// our style).
import { INK } from './heroes.js';
import { BANDS, CEIL, FLOOR, SLAB, ROPE_TOP, CLUB_PLATFORMS, BLAST_X } from './club.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
function seeded(n) {
  let s = Math.max(1, Math.floor(Math.abs(n)) % 2147483646);
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const FONT = (px, w = 800, fam = 'Sora') => `${w} ${px}px ${fam}, system-ui, sans-serif`;
export const TOP = ROPE_TOP - 200;
export const BOTTOM = 640;
export const SIDE = 280;
// Floor numbers on the shaft's wall, top down; the cellar is B.
export const LEVEL_NO = ['5', '4', '3', '2', '1', 'B'];

// ---------- Painters ----------
// The tile being baked: small shapes wholly outside it are skipped (their random draws still happen, so tiles match at their seams).
let VIS = null;
const outside = (x, y, w, h) => VIS !== null && (x > VIS[2] + 4 || x + w < VIS[0] - 4 || y > VIS[3] + 4 || y + h < VIS[1] - 4);
const ell = (g, fill, x, y, a, b, r = 0) => {
  if (outside(x - a, y - b, a * 2, b * 2)) return;
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
function ink(g, fill, draw, w = 1.4, edge = INK) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  if (w) {
    g.strokeStyle = edge;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.stroke();
  }
}
const box = (g, fill, x, y, w, h, line = 1.2, r = 0) => {
  if (outside(Math.min(x, x + w), Math.min(y, y + h), Math.abs(w), Math.abs(h))) return;
  ink(g, fill, () => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h)), line);
};
function vfade(g, y0, y1, stops) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(clamp(u, 0, 1), c);
  return f;
}
function hfade(g, x0, x1, stops) {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  for (const [u, c] of stops) f.addColorStop(clamp(u, 0, 1), c);
  return f;
}
// A soft pool of light (baked only).
export function glow(g, rgb, x, y, r, a, ry = r) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / r);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, `rgba(${rgb},${a})`);
  f.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = f;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
}
// A flattened shadow on the floor under a prop (art-upgrade: nothing floats).
function contact(g, x, w, a = 0.6, y = FLOOR) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.14);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, w);
  f.addColorStop(0, `rgba(0,0,0,${a})`);
  f.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = f;
  g.fillRect(-w, -w, w * 2, w * 2);
  g.restore();
}
function line(g, c, w, pts) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.stroke();
}
// A cone of light falling from a lamp (behind the play plane, faint).
function cone(g, x, y, w0, w1, h, rgb, a) {
  g.fillStyle = vfade(g, y, y + h, [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
  g.beginPath();
  g.moveTo(x - w0 / 2, y);
  g.lineTo(x + w0 / 2, y);
  g.lineTo(x + w1 / 2, y + h);
  g.lineTo(x - w1 / 2, y + h);
  g.closePath();
  g.fill();
}
// Concrete: a flat dark fill with formwork joints, pitting and stains. k: lightness.
function concrete(g, x0, y0, x1, y1, seed, k = 1) {
  if (VIS) {
    x0 = Math.max(x0, VIS[0] - 8);
    y0 = Math.max(y0, VIS[1] - 8);
    x1 = Math.min(x1, VIS[2] + 8);
    y1 = Math.min(y1, VIS[3] + 8);
    if (x1 <= x0 || y1 <= y0) return;
  }
  const r = seeded(seed + Math.round(x0 * 7 + y0 * 13));
  g.fillStyle = `rgb(${Math.round(34 * k)},${Math.round(32 * k)},${Math.round(31 * k)})`;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  for (let y = Math.ceil(y0 / 120) * 120; y < y1; y += 120) line(g, 'rgba(0,0,0,.32)', 1, [[x0, y], [x1, y]]);
  for (let x = Math.ceil(x0 / 240) * 240; x < x1; x += 240) line(g, 'rgba(0,0,0,.22)', 1, [[x, y0], [x, y1]]);
  const n = ((x1 - x0) * (y1 - y0)) / 900;
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.035)';
    g.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1 + r() * 2, 1 + r());
  }
  for (let i = 0; i < n / 30; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = y0 + r() * (y1 - y0);
    g.fillStyle = 'rgba(0,0,0,.14)';
    g.fillRect(x, y, 2 + r() * 4, 20 + r() * 60);
  }
}
// A cut slab in section: dark concrete with the section hatch and the rebar dots.
function slab(g, x0, x1, y0, y1, seed) {
  const r = seeded(seed);
  g.fillStyle = '#17161a';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.strokeStyle = 'rgba(255,255,255,.045)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = x0 - (y1 - y0); x < x1; x += 9) {
    g.moveTo(x, y1);
    g.lineTo(x + (y1 - y0), y0);
  }
  g.stroke();
  for (let x = x0 + 12; x < x1; x += 26 + r() * 8) ell(g, 'rgba(120,90,60,.35)', x, lerp(y0, y1, 0.7), 1.4, 1.4);
  g.restore();
  line(g, INK, 1.4, [[x0, y0], [x1, y0]]);
  line(g, INK, 1.4, [[x0, y1], [x1, y1]]);
}
// Moulding: a gold-edged rail along the wall.
function rail(g, x0, x1, y, c = '#2a2018', gold = '#a9802e') {
  g.fillStyle = c;
  g.fillRect(x0, y, x1 - x0, 6);
  g.fillStyle = gold;
  g.fillRect(x0, y, x1 - x0, 1.2);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x0, y + 5, x1 - x0, 1.2);
}
// The floor's own front: a strip under the top with the brightest line in the picture along it.
function floorEdge(g, x0, x1, kind, seed) {
  const r = seeded(seed);
  const top = kind === 'marble' ? '#f2e6c8' : kind === 'stone' ? '#e8d6b0' : kind === 'raw' ? '#d9d4ca' : '#f0d9a8';
  const body = kind === 'marble' ? '#1c1a1d' : kind === 'stone' ? '#2a2018' : kind === 'raw' ? '#2c2a28' : '#2a1a10';
  g.fillStyle = body;
  g.fillRect(x0, FLOOR, x1 - x0, 18);
  if (kind === 'wood' || kind === 'parquet') {
    for (let x = x0; x < x1; x += 22 + r() * 30) line(g, 'rgba(0,0,0,.4)', 1, [[x, FLOOR + 2], [x, FLOOR + 17]]);
    g.fillStyle = 'rgba(255,200,120,.08)';
    g.fillRect(x0, FLOOR + 2, x1 - x0, 4);
  } else if (kind === 'marble') {
    for (let x = x0; x < x1; x += 60) line(g, 'rgba(255,255,255,.08)', 1, [[x, FLOOR + 1], [x, FLOOR + 17]]);
    g.fillStyle = '#a9802e';
    g.fillRect(x0, FLOOR + 14, x1 - x0, 1.4);
  } else if (kind === 'stone') {
    for (let x = x0; x < x1; x += 40 + r() * 30) line(g, 'rgba(0,0,0,.45)', 1, [[x, FLOOR + 1], [x - 2, FLOOR + 17]]);
  }
  g.fillStyle = top;
  g.fillRect(x0, FLOOR - 1, x1 - x0, 2.2);
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.fillRect(x0, FLOOR + 17, x1 - x0, 2);
  line(g, INK, 1.2, [[x0, FLOOR + 19], [x1, FLOOR + 19]]);
}
// The floor seen a little from above: a strip of its top going back to the wall (the boards, the tiles), shading darker at the back.
function floorTop(g, x0, x1, kind, seed, depth = 26) {
  const r = seeded(seed);
  const y0 = FLOOR - depth;
  const c = { wood: ['#4a2e1a', '#2a1a0e'], parquet: ['#5a3a20', '#2a1a0c'], marble: ['#2a2830', '#141218'], stone: ['#3a3028', '#1c1610'], raw: ['#3a3836', '#1e1d1c'], checker: ['#26232a', '#121014'] }[kind];
  g.fillStyle = vfade(g, y0, FLOOR, [[0, c[1]], [1, c[0]]]);
  g.fillRect(x0, y0, x1 - x0, depth);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, depth);
  g.clip();
  if (kind === 'wood' || kind === 'parquet') {
    for (let k = 0; k < 4; k++) line(g, 'rgba(0,0,0,.35)', 0.8, [[x0, y0 + depth * (k / 4) + 3], [x1, y0 + depth * (k / 4) + 3]]);
    for (let x = x0; x < x1; x += 30 + r() * 50) line(g, 'rgba(0,0,0,.3)', 0.8, [[x, y0], [x + 4, FLOOR]]);
    if (kind === 'parquet') for (let x = x0; x < x1; x += 18) line(g, 'rgba(255,220,160,.05)', 6, [[x, y0], [x + 9, FLOOR]]);
  } else if (kind === 'marble' || kind === 'checker') {
    const s = kind === 'checker' ? 26 : 44;
    for (let x = Math.floor(x0 / s) * s; x < x1; x += s) {
      for (let row = 0; row < 3; row++) {
        const yy = y0 + (row * depth) / 3;
        const dark = (Math.floor(x / s) + row) % 2;
        g.fillStyle = kind === 'checker' ? (dark ? 'rgba(0,0,0,.5)' : 'rgba(232,220,190,.16)') : dark ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.04)';
        g.beginPath();
        const sk = (row * depth) / 3 / depth;
        g.moveTo(x - sk * 6, yy);
        g.lineTo(x + s - sk * 6, yy);
        g.lineTo(x + s - (sk + 1 / 3) * 6, yy + depth / 3);
        g.lineTo(x - (sk + 1 / 3) * 6, yy + depth / 3);
        g.closePath();
        g.fill();
      }
    }
    if (kind === 'marble') for (let i = 0; i < (x1 - x0) / 40; i++) {
      const x = x0 + r() * (x1 - x0);
      line(g, 'rgba(255,255,255,.07)', 0.6, [[x, y0 + r() * depth], [x + 14, y0 + r() * depth], [x + 24, y0 + r() * depth]]);
    }
  } else if (kind === 'stone') {
    for (let x = x0; x < x1; x += 34 + r() * 24) line(g, 'rgba(0,0,0,.4)', 0.8, [[x, y0], [x - 6, FLOOR]]);
    line(g, 'rgba(0,0,0,.3)', 0.8, [[x0, y0 + depth / 2], [x1, y0 + depth / 2]]);
  }
  g.restore();
  // The skirting where it meets the wall.
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0, y0 - 2, x1 - x0, 3);
}
// Wired glass in a steel frame, the pane edge-on from the side: a thin pale band with the wire mesh, steel posts top and bottom.
function wiredGlass(g, x, y0, y1) {
  box(g, '#3a3e44', x - 6, y0 - 6, 12, 8, 1.2);
  box(g, '#3a3e44', x - 6, y1 - 2, 12, 8, 1.2);
  g.fillStyle = 'rgba(190,210,230,.16)';
  g.fillRect(x - 2.5, y0, 5, y1 - y0);
  g.strokeStyle = 'rgba(200,215,235,.28)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let y = y0; y < y1; y += 6) {
    g.moveTo(x - 2.5, y);
    g.lineTo(x + 2.5, y + 3);
  }
  g.stroke();
  for (let y = y0 + 80; y < y1; y += 80) box(g, '#3a3e44', x - 4, y - 2, 8, 4, 0.8);
  line(g, 'rgba(255,255,255,.35)', 0.8, [[x + 1.5, y0], [x + 1.5, y1]]);
}
// A wall sconce: a gold fan-shaped shade throwing light up the wall.
function sconce(g, x, y, rgb = '255,196,110') {
  cone(g, x, y - 4, 14, 70, -90, rgb, 0.16);
  glow(g, rgb, x, y, 40, 0.28);
  ink(g, '#b48a3a', () => {
    g.moveTo(x - 8, y - 6);
    g.lineTo(x + 8, y - 6);
    g.lineTo(x + 4, y + 4);
    g.lineTo(x - 4, y + 4);
    g.closePath();
  }, 1);
  ell(g, '#fff1c8', x, y - 6, 6, 1.4);
  box(g, '#6a4c20', x - 1.5, y + 4, 3, 6, 0.6);
}
// A framed picture: gold frame, dark canvas, something in it.
function frame(g, x, y, w, h, paint) {
  box(g, '#8a6a2a', x - 4, y - 4, w + 8, h + 8, 1.2);
  g.fillStyle = 'rgba(255,230,160,.25)';
  g.fillRect(x - 4, y - 4, w + 8, 1.4);
  box(g, '#15130f', x, y, w, h, 0.8);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  paint();
  g.restore();
}
// The crown, the house mark: three points over a band. s: size.
export function crownMark(g, x, y, s, fill = '#d9aa48', w = 1) {
  ink(g, fill, () => {
    g.moveTo(x - s, y + s * 0.5);
    g.lineTo(x - s, y - s * 0.3);
    g.lineTo(x - s * 0.5, y + s * 0.05);
    g.lineTo(x, y - s * 0.6);
    g.lineTo(x + s * 0.5, y + s * 0.05);
    g.lineTo(x + s, y - s * 0.3);
    g.lineTo(x + s, y + s * 0.5);
    g.closePath();
  }, w);
  for (const dx of [-s, 0, s]) ell(g, fill, x + dx, y - (dx ? s * 0.38 : s * 0.7), s * 0.14, s * 0.14);
}
// A door to the back of the house (where the guests run): dark panels, a brass push plate, a little round window, lit behind.
function sideDoor(g, x, label) {
  const y = FLOOR - 112;
  glow(g, '255,190,110', x, y + 20, 50, 0.12);
  box(g, '#1d1612', x - 30, y - 6, 60, 118, 1.4);
  box(g, '#2e2219', x - 25, y, 50, 112, 1.2);
  box(g, '#3a2b1f', x - 20, y + 8, 40, 42, 0.8);
  box(g, '#3a2b1f', x - 20, y + 58, 40, 44, 0.8);
  ink(g, 'rgba(255,214,140,.5)', () => g.arc(x, y + 26, 7, 0, TAU), 1);
  box(g, '#b48a3a', x + 12, y + 50, 4, 14, 0.6);
  if (label) {
    box(g, '#0f0d0c', x - 22, y - 22, 44, 12, 0.8);
    g.fillStyle = '#d9aa48';
    g.font = FONT(6);
    g.textAlign = 'center';
    g.fillText(label, x, y - 13.5);
  }
  contact(g, x, 40, 0.4);
}

// A real club is dark: the room's wall and furniture taken down hard, then light added back in pools round its lamps ('lighter', so a
// pool brightens what's under it). Baked; the live layer only flickers on top. pools: [x, y, radius, rgb, strength].
function mood(g, x0, x1, dark, pools) {
  g.fillStyle = `rgba(4,3,5,${dark})`;
  g.fillRect(x0, CEIL - 2, x1 - x0, FLOOR - CEIL + 2);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, rgb, a] of pools) glow(g, rgb, x, y, r, a);
  g.restore();
}
// The back bar: a dark wood cabinet with a smoked mirror, three glass shelves of bottles lit from under each shelf, a crest on top.
function backBar(g, x0, x1, top, bottom, seed) {
  const r = seeded(seed);
  box(g, '#1a0f08', x0 - 8, top - 18, x1 - x0 + 16, bottom - top + 18, 1.6);
  g.fillStyle = vfade(g, top, bottom, [[0, '#1c2226'], [1, '#0d1013']]);
  g.fillRect(x0, top, x1 - x0, bottom - top);
  // The mirror's sheen.
  g.save();
  g.beginPath();
  g.rect(x0, top, x1 - x0, bottom - top);
  g.clip();
  g.fillStyle = 'rgba(220,235,255,.06)';
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    const sx = x0 + (x1 - x0) * (0.15 + k * 0.32);
    g.moveTo(sx, top);
    g.lineTo(sx + 26, top);
    g.lineTo(sx - 30, bottom);
    g.lineTo(sx - 56, bottom);
    g.closePath();
    g.fill();
  }
  g.restore();
  const shelves = 3;
  for (let s2 = 0; s2 < shelves; s2++) {
    const sy = top + ((bottom - top) * (s2 + 1)) / (shelves + 0.4);
    // The light strip under the shelf, washing the bottles above it.
    g.fillStyle = vfade(g, sy - 22, sy, [[0, 'rgba(255,190,110,0)'], [1, 'rgba(255,190,110,.32)']]);
    g.fillRect(x0 + 2, sy - 22, x1 - x0 - 4, 22);
    for (let x = x0 + 6; x < x1 - 8; x += 9 + Math.floor(r() * 3)) {
      const c = ['#2f5a2a', '#7a4a1a', '#c9a24a', '#3a2a24', '#6a1c14', '#d8d0b8'][Math.floor(r() * 6)];
      const h = 13 + Math.floor(r() * 6);
      box(g, c, x, sy - h, 6, h, 0.5);
      box(g, c, x + 2, sy - h - 5, 2, 5, 0.4);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(x + 1, sy - h + 2, 1, h - 5);
      g.fillStyle = 'rgba(239,230,210,.7)';
      g.fillRect(x + 1, sy - h * 0.55, 4, 3);
    }
    box(g, 'rgba(210,225,240,.35)', x0, sy, x1 - x0, 2.4, 0.5);
  }
  crownMark(g, (x0 + x1) / 2, top - 9, 7, '#c49a3c', 1);
  void r;
}

// ---------- The building around every room ----------
// The shaft: concrete, unistrut and conduit, the floor's number big on the back wall, a caged lamp, the rope's anchor beam at the top.
function paintShaft(g, b, i) {
  const x0 = b.x0;
  const x1 = b.glass;
  concrete(g, x0 - SIDE, TOP, x0, BOTTOM, 4100 + i, 0.75);
  concrete(g, x0, TOP, x1, BOTTOM, 4200 + i, 0.9);
  // Depth: the back wall darker toward the far corners.
  g.fillStyle = hfade(g, x0, x1, [[0, 'rgba(0,0,0,.5)'], [0.35, 'rgba(0,0,0,.1)'], [0.8, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(x0, TOP, x1 - x0, BOTTOM - TOP);
  // The number, stencilled at the floor's level and again higher up, and a STAIR? arrow nobody uses.
  g.save();
  g.fillStyle = 'rgba(232,224,206,.16)';
  g.font = FONT(120, 900);
  g.textAlign = 'center';
  g.fillText(LEVEL_NO[i], (x0 + x1) / 2 + 20, 200);
  g.font = FONT(14, 800);
  g.fillStyle = 'rgba(232,224,206,.18)';
  g.fillText(`LEVEL ${LEVEL_NO[i]}`, (x0 + x1) / 2 + 20, 222);
  g.fillText(i ? `LEVEL ${LEVEL_NO[i - 1]}` : 'ROOF', (x0 + x1) / 2 + 20, -300);
  g.restore();
  // Unistrut posts and conduit down the back wall.
  for (const [x, w, c] of [[x0 + 16, 6, '#4a4d52'], [x1 - 34, 6, '#4a4d52']]) {
    box(g, c, x, TOP, w, BOTTOM - TOP, 1);
    for (let y = TOP + 20; y < BOTTOM; y += 40) box(g, '#2a2c30', x + 1, y, w - 2, 6, 0.4);
  }
  for (const [x, w, c] of [[x0 + 30, 4, '#6a6d72'], [x0 + 38, 3, '#8a6a3a'], [x1 - 48, 5, '#5a5d62']]) {
    g.fillStyle = c;
    g.fillRect(x, TOP, w, BOTTOM - TOP);
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.fillRect(x + 0.5, TOP, 1, BOTTOM - TOP);
    for (let y = TOP + 60; y < BOTTOM; y += 140) box(g, '#2a2c30', x - 2, y, w + 4, 5, 0.6);
  }
  // A junction box, a warning plate, a caged lamp at the floor's level.
  box(g, '#3a3c40', x1 - 70, 100, 26, 34, 1);
  g.fillStyle = '#d9aa48';
  g.fillRect(x1 - 66, 106, 18, 4);
  box(g, '#b02a24', x0 + 50, 60, 40, 18, 0.8);
  g.fillStyle = '#f2ece0';
  g.font = FONT(5.5);
  g.textAlign = 'center';
  g.fillText('NO RIDERS', x0 + 70, 71);
  // The rope's beam at the top of the shaft, through the slab, with a pulley block.
  box(g, '#3e3a36', x0 - 10, TOP + 60, x1 - x0 + 20, 22, 1.4);
  box(g, '#5a5650', b.rope - 12, TOP + 82, 24, 18, 1.2);
  ell(g, '#2a2826', b.rope, TOP + 92, 6, 6);
  // Old floor landings, closed off with steel: where each storey once opened onto the shaft.
  for (let y = -250; y > TOP + 100; y -= 340) {
    box(g, '#26282c', x1 - 6, y - 300, 10, 300, 1);
    slab(g, x0, x1, y, y + 30, 4300 + y);
  }
  // The rope's own wall scuffs, where boots have bounded down it.
  for (let y = TOP + 140; y < 300; y += 150) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0 + 18, y, 10, 4);
    g.fillRect(x0 + 21, y + 6, 6, 3);
  }
}
// Over the room's ceiling: the slab and the plenum above it (ducts, pipes), then solid concrete. Nothing of the floor above.
function paintAbove(g, b, i, x0, x1) {
  concrete(g, x0, TOP, x1, CEIL - 60, 4400 + i, 0.7);
  // The plenum: a big duct, sprinkler pipe, cable trays, and dark.
  g.fillStyle = '#0d0c0e';
  g.fillRect(x0, CEIL - 150, x1 - x0, 90);
  box(g, '#3a3d42', x0, CEIL - 132, x1 - x0, 34, 1.2);
  for (let x = x0 + 40; x < x1; x += 120) box(g, '#2c2f33', x, CEIL - 134, 8, 38, 0.8);
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.fillRect(x0, CEIL - 130, x1 - x0, 3);
  box(g, '#7a2e24', x0, CEIL - 92, x1 - x0, 6, 0.8);
  for (let x = x0 + 60; x < x1; x += 200) box(g, '#4a4d52', x, CEIL - 98, 3, 12, 0.5);
  slab(g, x0, x1, CEIL - 60, CEIL, 4500 + i);
  line(g, INK, 1.6, [[x0, CEIL - 150], [x1, CEIL - 150]]);
}
// Under the floor: the slab in section, then the ceiling void below (joists, a pipe) going black.
function paintBelow(g, b, i, x0, x1) {
  slab(g, x0, x1, FLOOR + 19, FLOOR + 70, 4600 + i);
  g.fillStyle = vfade(g, FLOOR + 70, BOTTOM, [[0, '#0b0a0c'], [1, '#020202']]);
  g.fillRect(x0, FLOOR + 70, x1 - x0, BOTTOM - FLOOR - 70);
  for (let x = x0 + 20; x < x1; x += 90) box(g, '#14120f', x, FLOOR + 70, 10, 50, 0.8);
  box(g, '#1e2024', x0, FLOOR + 96, x1 - x0, 10, 0.8);
}
// The room's outer wall at x1: brick and plaster in section, a window through it, the night outside (navy, snow, the sign's glow).
function paintOuter(g, b, i, opts = {}) {
  const x = b.x1;
  const w = 46;
  g.fillStyle = '#0a1220';
  g.fillRect(x + w, TOP, SIDE, BOTTOM - TOP);
  g.fillStyle = vfade(g, -200, 400, [[0, '#0a1424'], [1, '#132036']]);
  g.fillRect(x + w, -200, SIDE, 600);
  const r = seeded(4700 + i);
  for (let k = 0; k < 40; k++) ell(g, 'rgba(240,244,250,.6)', x + w + r() * SIDE, -200 + r() * 600, 0.9, 0.9);
  // The neon's red-gold wash from the sign round the front.
  glow(g, '255,150,80', x + w + 120, 120, 160, 0.12);
  concrete(g, x, TOP, x + w, BOTTOM, 4800 + i, 0.8);
  g.fillStyle = '#3a2a22';
  g.fillRect(x, CEIL, w, FLOOR - CEIL);
  for (let y = CEIL; y < FLOOR; y += 9) {
    const off = (y / 9) % 2 ? 0 : 11;
    for (let bx = x - off; bx < x + w; bx += 22) box(g, (bx + y) % 3 ? '#4a3226' : '#3e2a20', bx, y, 22, 9, 0.5);
  }
  if (opts.door) return;
  // The window: a deep reveal with a stone sill, the frame and the pane edge-on, snow on the outer sill.
  const wy0 = opts.top ?? 70;
  const wy1 = opts.bottom ?? 270;
  g.fillStyle = '#121a28';
  g.fillRect(x, wy0, w, wy1 - wy0);
  g.fillStyle = 'rgba(160,190,230,.08)';
  g.fillRect(x, wy0, w, wy1 - wy0);
  box(g, '#2a2420', x + 16, wy0, 8, wy1 - wy0, 1);
  g.fillStyle = 'rgba(200,220,240,.25)';
  g.fillRect(x + 18, wy0, 3, wy1 - wy0);
  box(g, '#8a8070', x - 6, wy1, w + 12, 9, 1.2);
  ell(g, '#eef3f8', x + w + 2, wy1 - 1, 10, 2.4);
  box(g, '#8a8070', x - 4, wy0 - 9, w + 8, 9, 1.2);
}

// ---------- 0: The office (rope floor) ----------
function paintOffice(g, b) {
  const x0 = b.glass;
  const x1 = b.x1;
  // Walls: dark green damask over walnut panelling, a picture rail, crown moulding at the ceiling.
  g.fillStyle = '#0f1a14';
  g.fillRect(x0, CEIL, x1 - x0, FLOOR - CEIL);
  g.save();
  g.globalAlpha = 0.5;
  for (let x = x0; x < x1; x += 22) for (let y = CEIL + 30; y < FLOOR - 130; y += 30) {
    const o = ((y - CEIL) / 30) % 2 ? 11 : 0;
    ink(g, '#16251c', () => g.ellipse(x + o, y, 5, 8, 0, 0, TAU), 0);
    ell(g, '#1c2e23', x + o, y - 3, 2, 3);
  }
  g.restore();
  g.fillStyle = '#2a170c';
  g.fillRect(x0, FLOOR - 128, x1 - x0, 128);
  for (let x = x0 + 10; x < x1 - 40; x += 90) {
    box(g, '#341e10', x, FLOOR - 118, 80, 50, 1);
    box(g, '#341e10', x, FLOOR - 62, 80, 44, 1);
    g.fillStyle = 'rgba(255,200,140,.06)';
    g.fillRect(x + 2, FLOOR - 116, 76, 2);
  }
  rail(g, x0, x1, FLOOR - 132, '#2a170c', '#a9802e');
  rail(g, x0, x1, CEIL + 4, '#1a120c', '#a9802e');
  // The Boss on the wall: seated, hat, the gold crown on its band. Under him, the house's crown in gold leaf.
  frame(g, 260 + x0, 50, 90, 112, () => {
    g.fillStyle = '#2a2420';
    g.fillRect(260 + x0, 50, 90, 112);
    glow(g, '255,210,140', 305 + x0, 90, 60, 0.2);
    ink(g, '#1d1d22', () => g.ellipse(305 + x0, 150, 34, 30, 0, Math.PI, 0), 1);
    ink(g, '#e2b48c', () => g.arc(305 + x0, 104, 16, 0, TAU), 1);
    ink(g, '#1d1d22', () => g.roundRect(287 + x0, 84, 36, 9, 2), 1);
    ink(g, '#1d1d22', () => g.ellipse(305 + x0, 93, 26, 4, 0, 0, TAU), 1);
    g.fillStyle = '#9a1c1c';
    g.fillRect(287 + x0, 90, 36, 2.6);
    crownMark(g, 305 + x0, 82, 5, '#d9aa48', 0.6);
    ink(g, '#2a1810', () => g.ellipse(305 + x0, 112, 7, 2, 0, 0, TAU), 0);
    ell(g, '#14110f', 300 + x0, 103, 1.6, 2);
    ell(g, '#14110f', 311 + x0, 103, 1.6, 2);
    ink(g, '#9a1c1c', () => g.roundRect(302 + x0, 122, 6, 22, 1), 0.6);
  });
  g.fillStyle = '#d9aa48';
  g.font = FONT(6, 800);
  g.textAlign = 'center';
  g.fillText('THE FOUNDER', 305 + x0, 180);
  // Banker's lamps' pools of green-gold light on the walls.
  for (const lx of [x0 + 130, x0 + 420, x0 + 700]) glow(g, '200,230,150', lx, FLOOR - 70, 110, 0.12, 70);
  // A filing wall, a coat stand with three hats, the clock that's stopped, a calendar crossed off to PAYDAY.
  for (let k = 0; k < 3; k++) {
    const fx = x0 + 620 + k * 46;
    box(g, '#4a4a4c', fx, FLOOR - 120, 46, 120, 1.2);
    for (let d = 0; d < 4; d++) {
      box(g, '#5a5a5c', fx + 3, FLOOR - 116 + d * 29, 40, 26, 0.8);
      box(g, '#c9ced4', fx + 18, FLOOR - 104 + d * 29, 10, 3, 0.4);
      box(g, '#efe6d2', fx + 15, FLOOR - 112 + d * 29, 16, 6, 0.4);
    }
  }
  contact(g, x0 + 690, 80);
  // The calendar.
  box(g, '#efe6d2', x0 + 520, 90, 54, 64, 1);
  g.fillStyle = '#9a1c1c';
  g.fillRect(x0 + 520, 90, 54, 12);
  g.fillStyle = '#f2ece0';
  g.font = FONT(6);
  g.fillText('NOVEMBER', x0 + 547, 99);
  g.strokeStyle = '#b02a24';
  g.lineWidth = 0.8;
  for (let d = 0; d < 21; d++) {
    const cx = x0 + 524 + (d % 7) * 7;
    const cy = 106 + Math.floor(d / 7) * 9;
    line(g, '#b02a24', 0.8, [[cx, cy], [cx + 5, cy + 6]]);
    line(g, '#b02a24', 0.8, [[cx + 5, cy], [cx, cy + 6]]);
  }
  g.fillStyle = '#9a1c1c';
  g.font = FONT(5.5);
  g.fillText('PAYDAY', x0 + 560, 148);
  // The clock: stopped at ten to midnight.
  ink(g, '#2a1a10', () => g.arc(x0 + 640, 90, 18, 0, TAU), 1.4);
  ink(g, '#efe6d2', () => g.arc(x0 + 640, 90, 14, 0, TAU), 0.8);
  line(g, INK, 1.2, [[x0 + 640, 90], [x0 + 640, 79]]);
  line(g, INK, 1, [[x0 + 640, 90], [x0 + 633, 85]]);
  // The desk: heavy walnut, a green leather top, a brass lamp, the ledger, the money, the rotary phone at its end (live: ringing).
  const dx = b.x0 + 640;
  contact(g, dx, 120);
  box(g, '#3a2212', dx - 120, FLOOR - 66, 240, 66, 1.6);
  box(g, '#1f4a32', dx - 116, FLOOR - 70, 232, 6, 1);
  for (const px of [dx - 110, dx + 50]) {
    box(g, '#2e1a0e', px, FLOOR - 58, 60, 52, 1);
    box(g, '#b48a3a', px + 26, FLOOR - 36, 8, 3, 0.4);
  }
  // Stacks of money on the desk.
  for (let k = 0; k < 6; k++) {
    const sx = dx - 60 + k * 18;
    const h = 6 + ((k * 37) % 9);
    box(g, '#7a9a5a', sx, FLOOR - 70 - h, 14, h, 0.8);
    g.fillStyle = '#e8dcb0';
    g.fillRect(sx, FLOOR - 70 - h / 2 - 1, 14, 2);
  }
  // A money counter (live: it spins while he counts).
  box(g, '#2a2c30', dx + 50, FLOOR - 92, 40, 22, 1.2);
  box(g, '#5a5d62', dx + 54, FLOOR - 88, 32, 8, 0.6);
  // The banker's lamp on the desk.
  box(g, '#b48a3a', dx - 96, FLOOR - 88, 3, 18, 0.6);
  ink(g, '#1f5a3a', () => {
    g.moveTo(dx - 112, FLOOR - 88);
    g.lineTo(dx - 78, FLOOR - 88);
    g.lineTo(dx - 84, FLOOR - 98);
    g.lineTo(dx - 106, FLOOR - 98);
    g.closePath();
  }, 1);
  glow(g, '230,240,170', dx - 95, FLOOR - 76, 70, 0.22, 26);
  // The safe: a big black safe with a gold dial and the maker's plate, in the corner.
  const sx = b.x1 - 210;
  contact(g, sx + 40, 70);
  box(g, '#1a1a1d', sx, FLOOR - 104, 82, 104, 1.8);
  box(g, '#242428', sx + 6, FLOOR - 98, 70, 92, 1.2);
  ink(g, '#b48a3a', () => g.arc(sx + 40, FLOOR - 58, 13, 0, TAU), 1.2);
  ink(g, '#2a2a2e', () => g.arc(sx + 40, FLOOR - 58, 8, 0, TAU), 0.8);
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    line(g, '#efe6d2', 0.6, [[sx + 40 + Math.cos(a) * 9.5, FLOOR - 58 + Math.sin(a) * 9.5], [sx + 40 + Math.cos(a) * 12, FLOOR - 58 + Math.sin(a) * 12]]);
  }
  box(g, '#b48a3a', sx + 18, FLOOR - 92, 46, 10, 0.6);
  g.fillStyle = '#1a1a1d';
  g.font = FONT(5);
  g.fillText('CROWN & SONS', sx + 41, FLOOR - 85);
  box(g, '#c9ced4', sx + 62, FLOOR - 66, 10, 18, 0.8);
  // Venetian blinds on the outer window side (the window itself is in the outer wall).
  for (let y = 60; y < 270; y += 7) box(g, '#2a2620', b.x1 - 30, y, 30, 4, 0.4);
  // A ceiling fan's mount (the blades turn live).
  box(g, '#2a2420', b.x0 + 640, CEIL, 4, 30, 0.8);
  mood(g, x0, x1, 0.34, [[dx - 95, FLOOR - 80, 150, '230,240,170', 0.16], [-8900, FLOOR - 50, 90, '255,200,120', 0.1], [x0 + 305 - 0, 110, 120, '255,214,150', 0.1]]);
  floorTop(g, x0, x1, 'wood', 4900);
}

// ---------- 1: The casino (foot floor) ----------
function paintCasino(g, b) {
  const x0 = b.glass;
  const x1 = b.x1;
  // Oxblood damask on black, gold bands, art deco pilasters.
  g.fillStyle = '#16080a';
  g.fillRect(x0, CEIL, x1 - x0, FLOOR - CEIL);
  g.save();
  for (let x = x0; x < x1; x += 28) for (let y = CEIL + 40; y < FLOOR - 110; y += 34) {
    const o = ((y - CEIL) / 34) % 2 ? 14 : 0;
    g.fillStyle = '#2a0e12';
    g.beginPath();
    g.moveTo(x + o, y - 10);
    g.quadraticCurveTo(x + o + 8, y, x + o, y + 10);
    g.quadraticCurveTo(x + o - 8, y, x + o, y - 10);
    g.fill();
    ell(g, '#3a1418', x + o, y, 1.6, 1.6);
  }
  g.restore();
  g.fillStyle = '#100607';
  g.fillRect(x0, FLOOR - 108, x1 - x0, 108);
  for (let x = x0 + 20; x < x1; x += 70) box(g, '#1c0b0d', x, FLOOR - 100, 60, 84, 0.8);
  rail(g, x0, x1, FLOOR - 112, '#1c0b0d', '#c49a3c');
  rail(g, x0, x1, CEIL + 8, '#140708', '#c49a3c');
  for (let x = x0 + 120; x < x1 - 60; x += 260) {
    // A gold pilaster with a stepped capital.
    box(g, '#2a1a0c', x - 9, CEIL + 14, 18, FLOOR - CEIL - 14, 1.2);
    g.fillStyle = hfade(g, x - 9, x + 9, [[0, 'rgba(0,0,0,.4)'], [0.6, 'rgba(255,210,120,.18)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x - 9, CEIL + 14, 18, FLOOR - CEIL - 14);
    for (let k = 0; k < 3; k++) box(g, '#a9802e', x - 12 + k * 2, CEIL + 14 + k * 5, 24 - k * 4, 5, 0.6);
    sconce(g, x, 120);
  }
  // Slot machines along the back wall, their faces lit (the reels and the bulbs chase live).
  for (let k = 0; k < 4; k++) {
    const mx = x0 + 330 + k * 56;
    contact(g, mx + 22, 30);
    box(g, '#2a2420', mx, FLOOR - 112, 44, 112, 1.4);
    box(g, '#c49a3c', mx + 2, FLOOR - 110, 40, 6, 0.8);
    box(g, '#0f0d0c', mx + 6, FLOOR - 92, 32, 24, 1);
    for (let r2 = 0; r2 < 3; r2++) box(g, '#efe6d2', mx + 8 + r2 * 10, FLOOR - 89, 8, 18, 0.5);
    box(g, '#9a1c1c', mx + 4, FLOOR - 60, 36, 18, 1);
    g.fillStyle = '#ffd35c';
    g.font = FONT(5.5);
    g.textAlign = 'center';
    g.fillText('CROWN', mx + 22, FLOOR - 49);
    box(g, '#5a5d62', mx + 44, FLOOR - 90, 4, 28, 0.6);
    ink(g, '#b02a24', () => g.arc(mx + 46, FLOOR - 92, 4, 0, TAU), 0.8);
    glow(g, '255,200,110', mx + 22, FLOOR - 80, 40, 0.18);
  }
  // The roulette table (the wheel spins live) and two card tables in green felt, chips stacked, a stool or two.
  const tables = [[b.x0 + 480, 'wheel'], [b.x0 + 700, 'cards'], [b.x0 + 920, 'cards']];
  for (const [tx, kind] of tables) {
    contact(g, tx, 90);
    cone(g, tx, CEIL + 40, 30, 200, FLOOR - CEIL - 60, '255,214,150', 0.07);
    box(g, '#2a1408', tx - 76, FLOOR - 56, 152, 10, 1.4);
    box(g, '#1d4a34', tx - 74, FLOOR - 62, 148, 7, 1);
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(tx - 72, FLOOR - 61, 144, 1.4);
    for (const lx of [tx - 64, tx + 60]) box(g, '#2a1408', lx, FLOOR - 46, 6, 46, 1);
    for (let k = 0; k < 4; k++) {
      const cx = tx - 40 + k * 22;
      for (let s = 0; s < 2 + (k % 3); s++) box(g, ['#b02a24', '#efe6d2', '#1a1a1d', '#c49a3c'][(k + s) % 4], cx, FLOOR - 65 - s * 2.4, 9, 2.6, 0.4);
    }
    if (kind === 'wheel') {
      ink(g, '#3a2212', () => g.ellipse(tx + 36, FLOOR - 66, 26, 7, 0, 0, TAU), 1.2);
    }
    // A lamp hung low over each table.
    line(g, '#2a2420', 1, [[tx, CEIL], [tx, CEIL + 120]]);
    ink(g, '#1f4a32', () => {
      g.moveTo(tx - 22, CEIL + 132);
      g.lineTo(tx + 22, CEIL + 132);
      g.lineTo(tx + 12, CEIL + 120);
      g.lineTo(tx - 12, CEIL + 120);
      g.closePath();
    }, 1.2);
    ell(g, '#fff1c8', tx, CEIL + 133, 18, 2);
    glow(g, '255,220,150', tx, CEIL + 150, 80, 0.2, 40);
  }
  // Stools at the card tables (where the two men sit).
  for (const sx of [-7030, -6810]) {
    box(g, '#1a0e08', sx - 2, FLOOR - 22, 4, 22, 0.6);
    box(g, '#5a1418', sx - 12, FLOOR - 28, 24, 6, 1, 2);
  }
  // The gallery over the bar: brass railing, velvet curtain behind, the high rollers' table.
  const gx = -6300;
  const gy = FLOOR - 128;
  box(g, '#1a0e08', gx, gy, x1 - gx, 18, 1.4);
  g.fillStyle = '#f0d9a8';
  g.fillRect(gx, gy - 1, x1 - gx, 2);
  g.fillStyle = '#2a1408';
  g.fillRect(gx, gy + 18, x1 - gx, 10);
  for (let x = gx + 12; x < x1; x += 22) box(g, '#b48a3a', x, gy - 26, 2.4, 26, 0.4);
  box(g, '#c49a3c', gx, gy - 30, x1 - gx, 4, 0.8);
  for (let x = gx + 30; x < x1; x += 48) {
    g.fillStyle = '#4a1014';
    g.beginPath();
    g.moveTo(x, CEIL + 10);
    g.quadraticCurveTo(x + 24, gy - 60, x + 48, CEIL + 10);
    g.fill();
  }
  // Under the gallery, the bar: bottles backlit on glass shelves, a mirror, the counter.
  g.fillStyle = '#0c0607';
  g.fillRect(gx, gy + 28, x1 - gx, FLOOR - gy - 28);
  glow(g, '255,190,110', gx + 200, gy + 60, 160, 0.2, 50);
  for (let s = 0; s < 2; s++) {
    const sy = gy + 46 + s * 26;
    box(g, 'rgba(200,220,240,.2)', gx + 20, sy, x1 - gx - 50, 2, 0.4);
    for (let x = gx + 26; x < x1 - 40; x += 11) {
      const c = ['#3a6a3a', '#7a4a1a', '#c9a24a', '#2a2420', '#9a2a1a'][(x * 7 + s) % 5];
      box(g, c, x, sy - 16, 6, 16, 0.5);
      box(g, c, x + 2, sy - 21, 2, 5, 0.4);
      g.fillStyle = 'rgba(255,255,255,.25)';
      g.fillRect(x + 1, sy - 14, 1, 10);
    }
  }
  contact(g, gx + 200, 200);
  box(g, '#2a1408', gx + 10, FLOOR - 50, x1 - gx - 30, 50, 1.6);
  box(g, '#c49a3c', gx + 6, FLOOR - 54, x1 - gx - 22, 5, 1);
  for (let x = gx + 30; x < x1 - 30; x += 60) box(g, '#3a1c0c', x, FLOOR - 44, 44, 38, 0.8);
  // The hatch on the gallery's floor (it opens live).
  box(g, '#2a2420', b.hatch - 26, gy - 3, 52, 6, 1);
  ell(g, '#b48a3a', b.hatch, gy, 3, 2);
  // The chandelier's chain (the crystal is live).
  line(g, '#6a5a3a', 1.4, [[b.x0 + 700, CEIL], [b.x0 + 700, CEIL + 40]]);
  // A sign: CROWN ROOM over the door the guests run for.
  sideDoor(g, b.door, 'STAFF');
  mood(g, x0, x1, 0.32, [[-7220, FLOOR - 70, 170, '255,220,150', 0.15], [-7000, FLOOR - 70, 170, '255,220,150', 0.15], [-6780, FLOOR - 70, 170, '255,220,150', 0.15], [-6100, FLOOR - 70, 200, '255,190,110', 0.16], [b.x0 + 700, CEIL + 80, 160, '255,226,170', 0.14]]);
  floorTop(g, x0, x1, 'marble', 5000);
}

// ---------- 2: Closed for refit (nobody here) ----------
function paintReno(g, b) {
  const x0 = b.glass;
  const x1 = b.x1;
  const r = seeded(5100);
  // Stripped to the brick in places, old plaster in others, primer on the rest.
  g.fillStyle = '#2a2826';
  g.fillRect(x0, CEIL, x1 - x0, FLOOR - CEIL);
  for (let y = CEIL; y < FLOOR; y += 10) {
    const off = (y / 10) % 2 ? 0 : 12;
    for (let bx = x0 - off; bx < x0 + 460; bx += 24) box(g, (bx * 3 + y) % 5 ? '#3a2a22' : '#33241d', bx, y, 24, 10, 0.4);
  }
  g.fillStyle = '#8c867a';
  g.beginPath();
  g.moveTo(x0 + 380, CEIL);
  for (let y = CEIL; y < FLOOR; y += 20) g.lineTo(x0 + 400 + r() * 50, y);
  g.lineTo(x0 + 900, FLOOR);
  g.lineTo(x0 + 900, CEIL);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)';
  for (let i = 0; i < 40; i++) g.fillRect(x0 + 420 + r() * 480, CEIL + r() * 300, 1 + r() * 3, 8 + r() * 30);
  g.fillStyle = '#5a5650';
  g.fillRect(x0 + 900, CEIL, x1 - x0 - 900, FLOOR - CEIL);
  // CLOSED FOR REFIT, hand painted. Then a scaffold tower, ladder, paint tins, cement bags, a mixer, cables to a work lamp.
  box(g, '#efe6d2', x0 + 560, 70, 150, 40, 1.2);
  g.fillStyle = '#9a1c1c';
  g.font = FONT(12, 900);
  g.textAlign = 'center';
  g.fillText('CLOSED FOR REFIT', x0 + 635, 92);
  g.font = FONT(6);
  g.fillStyle = '#2a2420';
  g.fillText('BY ORDER OF MANAGEMENT', x0 + 635, 104);
  const sx = x0 + 160;
  contact(g, sx + 50, 80);
  for (const px of [sx, sx + 100]) box(g, '#7a7e84', px, 60, 5, FLOOR - 60, 0.8);
  for (let y = 80; y < FLOOR; y += 70) {
    box(g, '#7a7e84', sx, y, 105, 4, 0.6);
    line(g, '#5a5e64', 1.4, [[sx + 2, y + 4], [sx + 103, y + 66]]);
  }
  box(g, '#6a4a2a', sx - 10, 150, 125, 8, 1);
  for (let k = 0; k < 3; k++) box(g, ['#c9ced4', '#efe6d2', '#9a1c1c'][k], sx + 10 + k * 18, 132, 14, 18, 0.8);
  // Dust sheets over the old furniture: a sofa, a table, a standing lamp, a mannequin someone left in a hat.
  const sheet = (cx, w, h, peak = 0) => {
    contact(g, cx, w * 0.7);
    ink(g, '#d9d3c4', () => {
      g.moveTo(cx - w / 2 - 6, FLOOR);
      g.quadraticCurveTo(cx - w / 2, FLOOR - h * 0.9, cx - w / 4, FLOOR - h);
      g.quadraticCurveTo(cx + peak, FLOOR - h - 6, cx + w / 4, FLOOR - h);
      g.quadraticCurveTo(cx + w / 2, FLOOR - h * 0.9, cx + w / 2 + 6, FLOOR);
      g.closePath();
    }, 1.3);
    g.fillStyle = 'rgba(0,0,0,.14)';
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      g.moveTo(cx - w / 2 + (w * k) / 4, FLOOR - h + 4);
      g.quadraticCurveTo(cx - w / 2 + (w * k) / 4 + 6, FLOOR - h / 2, cx - w / 2 + (w * k) / 4 - 2, FLOOR);
      g.lineTo(cx - w / 2 + (w * k) / 4 + 4, FLOOR);
      g.closePath();
      g.fill();
    }
  };
  sheet(x0 + 420, 150, 48);
  sheet(x0 + 640, 80, 40);
  sheet(x0 + 780, 40, 110, 4);
  // The mannequin's hat on top of its sheet.
  ink(g, '#1d1d22', () => g.ellipse(x0 + 780, FLOOR - 114, 16, 3, 0, 0, TAU), 1);
  ink(g, '#1d1d22', () => g.roundRect(x0 + 771, FLOOR - 128, 18, 14, 3), 1);
  // Paint tins, a bucket with a brush, cement bags, a wheelbarrow.
  for (let k = 0; k < 4; k++) box(g, ['#c9ced4', '#efe6d2', '#9a1c1c', '#c9a24a'][k], x0 + 880 + k * 16, FLOOR - 16, 13, 16, 0.8);
  for (let k = 0; k < 3; k++) box(g, '#a89a7a', x0 + 960 + (k % 2) * 6, FLOOR - 14 - k * 12, 46, 13, 1, 3);
  contact(g, x0 + 980, 50);
  // Plastic sheeting hung from the ceiling (it moves live), the cable to the bulb.
  line(g, '#1a1a1a', 1, [[x0 + 520, CEIL], [x0 + 520, 110]]);
  // The radio on a crate.
  box(g, '#5a3a20', x0 + 300, FLOOR - 28, 40, 28, 1);
  box(g, '#2a2420', x0 + 304, FLOOR - 50, 32, 22, 1, 3);
  ink(g, '#c9a24a', () => g.arc(x0 + 314, FLOOR - 39, 6, 0, TAU), 0.6);
  mood(g, x0, x1, 0.5, [[x0 + 520, 130, 260, '255,236,200', 0.18]]);
  floorTop(g, x0, x1, 'raw', 5200);
}

// ---------- 3: The lounge (foot floor) ----------
function paintLounge(g, b) {
  const x0 = b.glass;
  const x1 = b.x1;
  // Midnight walls, gold deco fans, a long bar on the left, the stage with its velvet curtain past the pit, booths on the right.
  g.fillStyle = '#0b1215';
  g.fillRect(x0, CEIL, x1 - x0, FLOOR - CEIL);
  for (let x = x0 + 60; x < x1; x += 150) {
    // A deco sunburst panel.
    g.save();
    g.translate(x, FLOOR - 120);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k * Math.PI) / 8;
      line(g, 'rgba(201,162,74,.22)', 1.4, [[0, 0], [Math.cos(a) * 70, Math.sin(a) * 70]]);
    }
    g.strokeStyle = 'rgba(201,162,74,.3)';
    g.lineWidth = 1.2;
    for (const rr of [24, 50, 72]) {
      g.beginPath();
      g.arc(0, 0, rr, Math.PI, 0);
      g.stroke();
    }
    g.restore();
  }
  rail(g, x0, x1, FLOOR - 120, '#0d1518', '#c49a3c');
  rail(g, x0, x1, CEIL + 6, '#0a0f12', '#c49a3c');
  g.fillStyle = '#081013';
  g.fillRect(x0, FLOOR - 116, x1 - x0, 116);
  // The bar (left): its back bar of bottles, the counter, a brass foot rail.
  backBar(g, x0 + 22, x0 + 278, FLOOR - 220, FLOOR - 70, 5310);
  contact(g, x0 + 150, 160);
  box(g, '#1a1008', x0 + 10, FLOOR - 52, 280, 52, 1.6);
  box(g, '#c49a3c', x0 + 6, FLOOR - 56, 288, 5, 1);
  for (let x = x0 + 24; x < x0 + 284; x += 52) box(g, '#2a1a0c', x, FLOOR - 44, 40, 38, 0.8);
  box(g, '#b48a3a', x0 + 10, FLOOR - 10, 280, 3, 0.6);
  // A booth by the bar where the sleeper is (leather, button-tufted), a small round table with a candle.
  const booth = (cx, f) => {
    contact(g, cx, 60);
    ink(g, '#3a1410', () => {
      g.moveTo(cx - 34 * f, FLOOR);
      g.lineTo(cx - 34 * f, FLOOR - 70);
      g.quadraticCurveTo(cx - 30 * f, FLOOR - 80, cx - 20 * f, FLOOR - 76);
      g.lineTo(cx - 20 * f, FLOOR - 30);
      g.lineTo(cx + 26 * f, FLOOR - 30);
      g.lineTo(cx + 26 * f, FLOOR);
      g.closePath();
    }, 1.4);
    for (let k = 0; k < 3; k++) ell(g, 'rgba(0,0,0,.4)', cx - 27 * f, FLOOR - 64 + k * 12, 1.2, 1.2);
  };
  booth(-3080, 1);
  const tbl = (cx) => {
    contact(g, cx, 30);
    box(g, '#1a1008', cx - 2, FLOOR - 40, 4, 40, 0.8);
    box(g, '#1a1008', cx - 12, FLOOR - 2, 24, 3, 0.6);
    ink(g, '#2a1a0c', () => g.ellipse(cx, FLOOR - 40, 22, 4, 0, 0, TAU), 1.2);
    box(g, 'rgba(230,240,250,.4)', cx - 3, FLOOR - 52, 6, 10, 0.5);
  };
  tbl(-3045);
  // The orchestra pit under the gap: a dark drop with a brass rail and music stands down in it.
  // The stage: a raised lip of black lacquer with gold, a proscenium, the curtain, the footlights (live), the stand mic.
  const st0 = -2930;
  const st1 = -2380;
  ink(g, '#5a1418', () => {
    g.moveTo(st0, CEIL + 10);
    for (let x = st0; x <= st1; x += 18) g.quadraticCurveTo(x + 9, CEIL + 34, x + 18, CEIL + 10);
    g.lineTo(st1, FLOOR - 26);
    g.lineTo(st0, FLOOR - 26);
    g.closePath();
  }, 1.4);
  g.save();
  g.beginPath();
  g.rect(st0, CEIL + 10, st1 - st0, FLOOR - CEIL - 36);
  g.clip();
  for (let x = st0; x < st1; x += 16) {
    g.fillStyle = hfade(g, x, x + 16, [[0, 'rgba(0,0,0,.35)'], [0.5, 'rgba(255,120,110,.08)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x, CEIL, 16, FLOOR - CEIL);
  }
  g.restore();
  box(g, '#1a1408', st0 - 14, CEIL, 14, FLOOR - CEIL, 1.2);
  box(g, '#1a1408', st1, CEIL, 14, FLOOR - CEIL, 1.2);
  box(g, '#c49a3c', st0 - 14, CEIL + 2, st1 - st0 + 28, 8, 1);
  crownMark(g, (st0 + st1) / 2, CEIL + 22, 10, '#d9aa48', 1);
  // The spot on the singer.
  cone(g, -2700, CEIL + 10, 20, 150, FLOOR - CEIL - 20, '255,236,190', 0.1);
  glow(g, '255,236,190', -2700, FLOOR - 20, 90, 0.18, 22);
  // The grand piano.
  const px = -2480;
  contact(g, px, 80);
  ink(g, '#0f0d10', () => {
    g.moveTo(px - 50, FLOOR - 42);
    g.lineTo(px + 40, FLOOR - 42);
    g.quadraticCurveTo(px + 70, FLOOR - 46, px + 66, FLOOR - 58);
    g.quadraticCurveTo(px + 20, FLOOR - 92, px - 50, FLOOR - 64);
    g.closePath();
  }, 1.6);
  line(g, '#2a2830', 1.2, [[px + 10, FLOOR - 64], [px + 40, FLOOR - 100]]);
  for (const lx of [px - 44, px + 30, px + 56]) box(g, '#0f0d10', lx, FLOOR - 42, 5, 42, 1);
  for (let k = 0; k < 16; k++) box(g, k % 3 === 1 ? '#0f0d10' : '#efe6d2', px - 50 + k * 2.2, FLOOR - 44, 2, 4, 0.2);
  box(g, '#1a1408', px - 68, FLOOR - 22, 16, 22, 0.8);
  // The stand mic.
  line(g, '#c9ced4', 1.4, [[-2686, FLOOR], [-2686, FLOOR - 54]]);
  ell(g, '#c9ced4', -2686, FLOOR, 6, 1.6);
  ink(g, '#c9ced4', () => g.roundRect(-2689, FLOOR - 62, 6, 9, 2.4), 0.8);
  // Booths and tables on the right, candles on each (live), the hatch near the end.
  booth(-2150, -1);
  tbl(-2330);
  for (const [cx, w] of [[-2370, 0]]) void cx, void w;
  sideDoor(g, b.door, null);
  mood(g, x0, x1, 0.38, [[x0 + 150, FLOOR - 150, 200, '255,180,100', 0.16], [-3045, FLOOR - 60, 90, '255,170,80', 0.2], [-2330, FLOOR - 60, 90, '255,170,80', 0.2], [-2700, FLOOR - 120, 150, '255,236,190', 0.14]]);
  floorTop(g, x0, x1, 'parquet', 5300);
  // The stage's front under its lip.
  box(g, '#120c0a', st0, FLOOR - 26, st1 - st0, 26, 1.2);
  box(g, '#c49a3c', st0, FLOOR - 28, st1 - st0, 3, 0.6);
  for (let x = st0 + 20; x < st1; x += 40) box(g, '#c49a3c', x - 4, FLOOR - 22, 8, 4, 0.4);
}

// ---------- 4: The floor (foot floor) ----------
function paintDance(g, b) {
  const x0 = b.glass;
  const x1 = b.x1;
  // Black lacquer, gold deco lines rising to a stepped ceiling, mirrored panels catching the ball's sparks (live).
  g.fillStyle = '#09080b';
  g.fillRect(x0, CEIL, x1 - x0, FLOOR - CEIL);
  for (let x = x0 + 40; x < x1; x += 120) {
    // A tall smoked-mirror panel in a gold deco frame, a sheen across it, a sconce between each pair.
    g.fillStyle = vfade(g, CEIL + 40, FLOOR - 110, [[0, '#14161c'], [1, '#0a0b0e']]);
    g.fillRect(x, CEIL + 40, 80, FLOOR - CEIL - 150);
    g.save();
    g.beginPath();
    g.rect(x, CEIL + 40, 80, FLOOR - CEIL - 150);
    g.clip();
    g.fillStyle = 'rgba(210,225,255,.07)';
    g.beginPath();
    g.moveTo(x + 50, CEIL + 40);
    g.lineTo(x + 70, CEIL + 40);
    g.lineTo(x + 10, FLOOR - 110);
    g.lineTo(x - 10, FLOOR - 110);
    g.closePath();
    g.fill();
    g.restore();
    line(g, 'rgba(201,162,74,.55)', 1.4, [[x, FLOOR - 110], [x, CEIL + 40], [x + 20, CEIL + 20], [x + 60, CEIL + 20], [x + 80, CEIL + 40], [x + 80, FLOOR - 110]]);
    line(g, 'rgba(201,162,74,.3)', 1, [[x + 8, FLOOR - 116], [x + 8, CEIL + 46], [x + 24, CEIL + 30], [x + 56, CEIL + 30], [x + 72, CEIL + 46], [x + 72, FLOOR - 116]]);
    if (x + 100 < x1) sconce(g, x + 100, 150);
  }
  // Stepped ceiling.
  for (let k = 0; k < 3; k++) box(g, '#100e12', x0, CEIL + k * 8, x1 - x0, 8, 0.6);
  g.fillStyle = '#c49a3c';
  g.fillRect(x0, CEIL + 24, x1 - x0, 1.2);
  rail(g, x0, x1, FLOOR - 110, '#0c0b0e', '#c49a3c');
  g.fillStyle = '#060507';
  g.fillRect(x0, FLOOR - 106, x1 - x0, 106);
  // The stage on the left: a gold proscenium arch, the curtain swagged back, footlights, the band's music stands left behind.
  const st0 = x0 + 10;
  const st1 = -750;
  g.fillStyle = '#120a0a';
  g.fillRect(st0, CEIL + 40, st1 - st0, FLOOR - CEIL - 60);
  for (let x = st0; x < st1; x += 14) {
    g.fillStyle = hfade(g, x, x + 14, [[0, 'rgba(0,0,0,.4)'], [0.5, 'rgba(255,200,140,.05)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(x, CEIL + 40, 14, FLOOR - CEIL - 60);
  }
  for (const [sx, d] of [[st0, 1], [st1, -1]]) {
    ink(g, '#6a1418', () => {
      g.moveTo(sx, CEIL + 30);
      g.quadraticCurveTo(sx + d * 90, CEIL + 60, sx + d * 40, FLOOR - 140);
      g.quadraticCurveTo(sx + d * 30, FLOOR - 60, sx + d * 50, FLOOR - 26);
      g.lineTo(sx, FLOOR - 26);
      g.closePath();
    }, 1.4);
    box(g, '#c49a3c', sx + d * 34 - 4, FLOOR - 150, 8, 14, 0.8);
  }
  ink(g, '#c49a3c', () => {
    g.moveTo(st0, CEIL + 44);
    g.quadraticCurveTo((st0 + st1) / 2, CEIL - 4, st1, CEIL + 44);
    g.lineTo(st1, CEIL + 34);
    g.quadraticCurveTo((st0 + st1) / 2, CEIL - 14, st0, CEIL + 34);
    g.closePath();
  }, 1.2);
  crownMark(g, (st0 + st1) / 2, CEIL + 16, 12, '#ffd35c', 1.2);
  g.fillStyle = '#ffd35c';
  g.font = FONT(10, 900, 'Tourney');
  g.textAlign = 'center';
  g.fillText('THE CROWN', (st0 + st1) / 2, CEIL + 38);
  for (const mx of [st0 + 60, st0 + 120, st1 - 60]) {
    line(g, '#2a2420', 1.2, [[mx, FLOOR - 26], [mx, FLOOR - 70]]);
    box(g, '#1a1814', mx - 10, FLOOR - 80, 20, 12, 0.8);
  }
  // Two spots on the stage from the ceiling.
  for (const [sx, c] of [[-1250, '255,214,150'], [-900, '255,160,120']]) cone(g, sx, CEIL + 30, 16, 120, FLOOR - CEIL - 40, c, 0.08);
  // The stage's front lip and its two trapdoors (gaps), the footlights.
  // The dance floor: the checkerboard (it lights live), a velvet rope, a little round table or two at the side.
  // The bar on the right with its lamps and bottles, the coat check by the doors.
  const bx0 = 80;
  const bx1 = 340;
  backBar(g, bx0 + 10, bx1 - 10, FLOOR - 220, FLOOR - 70, 5410);
  g.fillStyle = '#d9aa48';
  g.font = FONT(9, 900, 'Tourney');
  g.textAlign = 'center';
  g.fillText('BAR', (bx0 + bx1) / 2, FLOOR - 246);
  contact(g, (bx0 + bx1) / 2, 160);
  box(g, '#140c06', bx0, FLOOR - 52, bx1 - bx0, 52, 1.6);
  box(g, '#c49a3c', bx0 - 4, FLOOR - 56, bx1 - bx0 + 8, 5, 1);
  for (let x = bx0 + 14; x < bx1 - 14; x += 48) box(g, '#24160a', x, FLOOR - 44, 36, 38, 0.8);
  for (const sx of [bx0 - 30, bx0 + 60]) {
    box(g, '#1a0e08', sx - 2, FLOOR - 24, 4, 24, 0.6);
    box(g, '#5a1418', sx - 11, FLOOR - 30, 22, 6, 1, 2);
  }
  // The hatch behind the bar, to the cellar.
  box(g, '#2a2420', b.hatch - 26, FLOOR - 3, 52, 6, 1);
  ell(g, '#b48a3a', b.hatch, FLOOR, 3, 2);
  // The coat check: a half door, a counter, coats and hats on the rail behind, a bell, the ticket stubs.
  const cx = 420;
  box(g, '#1a1410', cx - 30, FLOOR - 150, 80, 150, 1.2);
  line(g, '#b48a3a', 1.4, [[cx - 26, FLOOR - 130], [cx + 46, FLOOR - 130]]);
  for (let k = 0; k < 6; k++) {
    const hx = cx - 20 + k * 12;
    ink(g, ['#2a2622', '#3a3028', '#1a191d', '#4a3a2a'][k % 4], () => g.roundRect(hx - 5, FLOOR - 130, 10, 46, 2), 0.8);
    ink(g, '#1a191d', () => g.ellipse(hx, FLOOR - 136, 7, 2, 0, 0, TAU), 0.6);
  }
  box(g, '#2a1a0c', cx - 34, FLOOR - 56, 90, 56, 1.4);
  box(g, '#c49a3c', cx - 36, FLOOR - 60, 94, 5, 1);
  g.fillStyle = '#d9aa48';
  g.font = FONT(5.5);
  g.fillText('COATS', cx + 11, FLOOR - 36);
  ink(g, '#c9a24a', () => g.arc(cx + 30, FLOOR - 63, 3, Math.PI, 0), 0.6);
  mood(g, x0, x1, 0.3, [[-1250, FLOOR - 90, 170, '255,214,150', 0.16], [-900, FLOOR - 90, 170, '255,160,120', 0.14], [210, FLOOR - 140, 190, '255,190,110', 0.16], [-300, CEIL + 70, 120, '235,240,255', 0.12], [420, FLOOR - 90, 110, '255,200,130', 0.1]]);
  floorTop(g, x0, x1, 'checker', 5400);
  box(g, '#120c0a', st0, FLOOR - 26, st1 - st0, 26, 1.2);
  box(g, '#c49a3c', st0, FLOOR - 28, st1 - st0, 3, 0.6);
}

// ---------- 5: The wine cellar ----------
function paintCellar(g, b) {
  const x0 = b.x0;
  const x1 = BLAST_X;
  const r = seeded(5500);
  // Brick vaults: arches springing from piers, the brick black with age, saltpetre bloom, cobwebs in the corners.
  g.fillStyle = '#140c08';
  g.fillRect(x0 - SIDE, TOP, x1 - x0 + SIDE * 2, BOTTOM - TOP);
  concrete(g, x0 - SIDE, TOP, b.x1 + SIDE, CEIL - 60, 5501, 0.55);
  // The hatch chute the rope comes down: a square shaft of brick above the vault.
  g.fillStyle = '#0d0806';
  g.fillRect(b.rope - 40, TOP, 80, CEIL + 20 - TOP);
  for (let y = TOP; y < CEIL + 20; y += 10) {
    const off = (y / 10) % 2 ? 0 : 10;
    for (let bx = b.rope - 40 - off; bx < b.rope + 40; bx += 20) box(g, '#2a1a10', bx, y, 20, 10, 0.4);
  }
  g.fillStyle = hfade(g, b.rope - 40, b.rope + 40, [[0, 'rgba(0,0,0,.6)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(b.rope - 40, TOP, 80, CEIL + 20 - TOP);
  const bay = 300;
  for (let ax = x0; ax < x1; ax += bay) {
    // The vault's back wall in brick.
    for (let y = CEIL - 20; y < FLOOR; y += 9) {
      const off = (y / 9) % 2 ? 0 : 10;
      for (let bx = ax - off; bx < ax + bay; bx += 20) {
        const shade = 0.75 + r() * 0.35;
        box(g, `rgb(${Math.round(70 * shade)},${Math.round(40 * shade)},${Math.round(28 * shade)})`, bx, y, 20, 9, 0.4);
      }
    }
    // The arch over the bay, its soffit in shadow.
    g.fillStyle = '#0a0605';
    g.beginPath();
    g.moveTo(ax, CEIL - 60);
    g.lineTo(ax + bay, CEIL - 60);
    g.lineTo(ax + bay, 90);
    g.quadraticCurveTo(ax + bay / 2, -30, ax, 90);
    g.closePath();
    g.fill();
    g.strokeStyle = '#4a2c1c';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(ax + bay, 96);
    g.quadraticCurveTo(ax + bay / 2, -24, ax, 96);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.stroke();
    // The pier between bays.
    box(g, '#3a2418', ax - 14, 80, 28, FLOOR - 80, 1.4);
    for (let y = 90; y < FLOOR; y += 18) line(g, 'rgba(0,0,0,.4)', 0.8, [[ax - 14, y], [ax + 14, y]]);
    // Saltpetre bloom near the floor.
    g.fillStyle = 'rgba(220,214,196,.08)';
    for (let k = 0; k < 14; k++) g.fillRect(ax + r() * bay, FLOOR - 10 - r() * 50, 4 + r() * 8, 2 + r() * 3);
    // Cobwebs in the arch's corner.
    g.strokeStyle = 'rgba(220,220,210,.18)';
    g.lineWidth = 0.5;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.moveTo(ax + 14, 80);
      g.quadraticCurveTo(ax + 30 + k * 6, 70 + k * 4, ax + 20 + k * 10, 60 - k * 4);
      g.stroke();
    }
  }
  // Racks: casks on their sides in two rows on cradles; diamond bins full of bottles; a tasting table; a wine press.
  const cask = (cx, cy, rr) => {
    ink(g, '#4a2c16', () => g.ellipse(cx, cy, rr * 0.82, rr, 0, 0, TAU), 1.4);
    ink(g, '#6a4222', () => g.ellipse(cx, cy, rr * 0.62, rr * 0.82, 0, 0, TAU), 1);
    for (const k of [0.3, 0.7]) line(g, '#2a2a2e', 1.4, [[cx - rr * 0.82 + rr * 1.64 * k, cy - rr * Math.sqrt(1 - (2 * k - 1) ** 2) * 0.98], [cx - rr * 0.82 + rr * 1.64 * k, cy + rr * Math.sqrt(1 - (2 * k - 1) ** 2) * 0.98]]);
    ell(g, '#2a1a0e', cx, cy + rr * 0.45, 1.6, 1.6);
    g.fillStyle = '#efe6d2';
    g.font = FONT(4.5);
    g.textAlign = 'center';
    g.fillText('CROWN', cx, cy - 2);
  };
  for (const ax of [x0 + 150, x0 + 450, 2300, 2620]) {
    contact(g, ax + 70, 110);
    box(g, '#2a1a0e', ax - 10, FLOOR - 14, 160, 14, 1.2);
    for (let k = 0; k < 3; k++) cask(ax + 20 + k * 50, FLOOR - 38, 24);
    for (let k = 0; k < 2; k++) cask(ax + 45 + k * 50, FLOOR - 84, 22);
  }
  for (const bx of [x0 + 760, 1880, 2960]) {
    contact(g, bx + 60, 80);
    box(g, '#2a1a0e', bx, FLOOR - 160, 120, 160, 1.4);
    g.save();
    g.beginPath();
    g.rect(bx + 4, FLOOR - 156, 112, 152);
    g.clip();
    for (let k = -6; k < 10; k++) {
      line(g, '#3e2614', 3, [[bx + k * 20, FLOOR - 160], [bx + k * 20 + 160, FLOOR]]);
      line(g, '#3e2614', 3, [[bx + k * 20 + 160, FLOOR - 160], [bx + k * 20, FLOOR]]);
    }
    for (let y = FLOOR - 150; y < FLOOR; y += 7) for (let x = bx + 6; x < bx + 116; x += 7) if (r() < 0.7) ell(g, r() < 0.5 ? '#16240f' : '#2a120a', x, y, 2.6, 2.6);
    g.restore();
  }
  // The tasting table and two candles (live), a rack of glasses, the board.
  const tx = 1560;
  contact(g, tx, 80);
  box(g, '#3a2210', tx - 60, FLOOR - 44, 120, 8, 1.2);
  for (const lx of [tx - 52, tx + 46]) box(g, '#2a1808', lx, FLOOR - 36, 6, 36, 0.8);
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = 'rgba(230,240,250,.7)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(tx - 30 + k * 10, FLOOR - 52);
    g.lineTo(tx - 30 + k * 10, FLOOR - 44);
    g.stroke();
  }
  box(g, '#16240f', tx + 18, FLOOR - 62, 7, 18, 0.6);
  // The accident board on a pier (its number is live): DAYS WITHOUT AN ACCIDENT.
  box(g, '#2a2018', 2040 - 70, 140, 100, 60, 1.4);
  box(g, '#efe6d2', 2040 - 66, 144, 92, 52, 0.8);
  g.fillStyle = '#2a2018';
  g.font = FONT(5.5, 900);
  g.textAlign = 'center';
  g.fillText('DAYS WITHOUT', 2040 - 20, 154);
  g.fillText('AN ACCIDENT', 2040 - 20, 161);
  // The old well (the gap): a stone ring's lip either side, a winch with a bucket.
  for (const wx of [2050, 2140]) box(g, '#4a4038', wx - (wx === 2050 ? 18 : 0), FLOOR - 22, 18, 22, 1.2);
  box(g, '#3a2a1a', 2068, FLOOR - 120, 6, 98, 1);
  box(g, '#3a2a1a', 2116, FLOOR - 120, 6, 98, 1);
  box(g, '#4a3420', 2064, FLOOR - 124, 62, 8, 1);
  line(g, '#8a7a5a', 1, [[2095, FLOOR - 116], [2095, FLOOR - 50]]);
  box(g, '#5a4a3a', 2087, FLOOR - 52, 16, 14, 0.8);
  // The cask chute at the far end (they roll down it at you).
  ink(g, '#3a2a1a', () => {
    g.moveTo(3060, FLOOR - 4);
    g.lineTo(3260, FLOOR - 120);
    g.lineTo(3290, FLOOR - 120);
    g.lineTo(3290, FLOOR - 100);
    g.lineTo(3080, FLOOR);
    g.closePath();
  }, 1.4);
  // The back wall: thinner brick, patched, and through its cracks a glint of gold. DON'T TOUCH THAT WALL is chalked on it.
  for (let y = CEIL - 20; y < FLOOR; y += 9) {
    const off = (y / 9) % 2 ? 0 : 10;
    for (let bx = x1 - 60 - off; bx < x1 + 50; bx += 20) box(g, (bx + y) % 4 ? '#5a3a28' : '#4a2e20', bx, y, 20, 9, 0.5);
  }
  for (let k = 0; k < 6; k++) {
    const cy = 140 + k * 30;
    line(g, '#0a0604', 1.4, [[x1 - 10 + (k % 2) * 6, cy], [x1 + 2, cy + 12], [x1 - 4, cy + 24]]);
    ell(g, '#ffd35c', x1 - 2, cy + 12, 1, 1);
  }
  g.fillStyle = 'rgba(240,236,224,.55)';
  g.font = FONT(7, 700);
  g.textAlign = 'center';
  g.save();
  g.translate(x1 - 10, 120);
  g.rotate(-0.06);
  g.fillText('DO NOT', 0, 0);
  g.fillText('TOUCH', 0, 9);
  g.restore();
  // Dark: the vaults taken down hard, light only round the bulb, the candles, the hatch, and the gold behind the cracks.
  mood(g, x0 - SIDE, x1 + 50, 0.58, [[2480, 90, 260, '255,190,120', 0.2], [1560, FLOOR - 60, 200, '255,160,80', 0.22], [b.rope, 30, 170, '255,200,140', 0.14], [x1 - 4, 220, 90, '255,200,90', 0.06]]);
  // The floor: worn flagstones.
  floorTop(g, x0, x1 + 40, 'stone', 5600);
  // Behind the wall (x past BLAST_X up to the band's end), the mine's dark: rough rock (only seen once it's blown).
  g.fillStyle = '#0b0806';
  g.fillRect(x1 + 50, TOP, b.x1 + SIDE - x1 - 50, BOTTOM - TOP);
}

const ROOM = { office: paintOffice, casino: paintCasino, reno: paintReno, lounge: paintLounge, dance: paintDance, cellar: paintCellar };
const FLOOR_KIND = { office: 'wood', casino: 'marble', reno: 'raw', lounge: 'parquet', dance: 'marble', cellar: 'stone' };

// Everything of band i that doesn't move, painted in world units. The page bakes it in tiles and clips each tile to its own piece.
export function paintBand(g, i, vis = null) {
  VIS = vis;
  const b = BANDS[i];
  if (b.kind === 'cellar') {
    paintCellar(g, b);
    for (const pl of CLUB_PLATFORMS.filter((p) => p.club === i)) floorEdge(g, pl.x, pl.x + pl.w, 'stone', pl.x);
    paintBelowGaps(g, i, b.x0 - SIDE, b.x1 + SIDE);
    return;
  }
  paintShaft(g, b, i);
  paintAbove(g, b, i, b.glass, b.x1 + 46);
  ROOM[b.key](g, b);
  paintOuter(g, b, i, b.key === 'dance' ? { top: 40, bottom: 300 } : {});
  // The room's floors and their fronts, then everything under them.
  for (const pl of CLUB_PLATFORMS.filter((p) => p.club === i)) if (pl.y === FLOOR) floorEdge(g, pl.x, pl.x + pl.w, FLOOR_KIND[b.key], pl.x);
  paintBelowGaps(g, i, b.glass, b.x1 + 46);
  // The glass between the shaft and the room (whole; the page draws it broken once it is).
  wiredGlass(g, b.glass, CEIL + 4, FLOOR);
  // The shaft has no floor: its slab stops at the glass, the dark goes on down.
  g.fillStyle = vfade(g, FLOOR, BOTTOM, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.95)']]);
  g.fillRect(b.x0, FLOOR, b.glass - b.x0, BOTTOM - FLOOR);
}
// Under the floors: the slab, and down each gap (a pit, a trap, the well) the dark.
function paintBelowGaps(g, i, x0, x1) {
  const pls = CLUB_PLATFORMS.filter((p) => p.club === i && p.y === FLOOR).sort((a, b) => a.x - b.x);
  for (const pl of pls) paintBelow(g, BANDS[i], i, pl.x, pl.x + pl.w);
  for (let k = 0; k + 1 < pls.length; k++) {
    const a = pls[k].x + pls[k].w;
    const z = pls[k + 1].x;
    // The gap: torn edges of the slab, a trapdoor hanging open, the dark under it.
    g.fillStyle = vfade(g, FLOOR, BOTTOM, [[0, '#0a0808'], [0.3, '#030303'], [1, '#000']]);
    g.fillRect(a, FLOOR - 1, z - a, BOTTOM - FLOOR);
    box(g, '#2a2018', a - 2, FLOOR + 2, 6, 40, 1);
    ink(g, '#3a2a1a', () => {
      g.moveTo(z, FLOOR);
      g.lineTo(z - 4, FLOOR + (z - a) * 0.8);
      g.lineTo(z - 10, FLOOR + (z - a) * 0.78);
      g.lineTo(z - 6, FLOOR);
      g.closePath();
    }, 1);
    // A brass rail round it on the room's side so it reads as a hole.
    line(g, 'rgba(255,214,140,.25)', 1, [[a, FLOOR - 1], [a, FLOOR + 30]]);
    line(g, 'rgba(255,214,140,.25)', 1, [[z, FLOOR - 1], [z, FLOOR + 30]]);
  }
  void x0;
  void x1;
}

// The lights each room has, for the live layer's flicker and glow: [x, y, radius, rgb, how it flickers].
// flick: 'steady', 'candle', 'buzz' (a tube that stutters), 'dying' (on, off, on), 'chase' (slot bulbs).
export const LIGHTS = {
  office: [[-8855, FLOOR - 80, 60, '230,240,170', 'steady'], [-8900, FLOOR - 50, 36, '255,200,120', 'candle']],
  casino: [[-7220, 158, 80, '255,220,150', 'steady'], [-7000, 158, 80, '255,220,150', 'buzz'], [-6780, 158, 80, '255,220,150', 'steady']],
  reno: [[-4660, 115, 120, '255,236,200', 'dying']],
  lounge: [[-3060, FLOOR - 62, 30, '255,180,90', 'candle'], [-2330, FLOOR - 62, 30, '255,180,90', 'candle'], [-2700, 200, 110, '255,236,190', 'steady']],
  dance: [[160, 160, 120, '255,190,110', 'buzz']],
  cellar: [[1560, 290, 50, '255,170,80', 'candle'], [1590, 290, 40, '255,170,80', 'candle'], [2480, 70, 90, '255,200,130', 'dying'], [1080, 40, 60, '255,200,130', 'steady']],
};
export { seeded, ell, ink, box, line, contact, vfade, hfade, FONT, FLOOR_KIND, SLAB };
