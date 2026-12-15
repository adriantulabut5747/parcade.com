// Mae's arena, The Five Eaves, rebuilt (Dec 11, Adrian: "revamp the whole Mae battle arena ... platforms, textures, background and
// lighting ... triple A ... shaders and lighting like the War Room ... Lantern Row's platforms as the reference"). Every platform's
// place and size is his and unchanged (sim.js 'The Five Eaves'); this file only paints. art.js hands the fight's picture, the crane's
// parts (Mae's escape and Area 18's road draw them), the pond and the light on the fighters here once client.js has called
// `Art.setEavesArt` (the old painters stay in art.js for Area 18's road, which still walks out past the old picture).
//
// Built the War Room's way: the world on its own layer, a cool moonlit light map multiplied over it (shade under every floor, under the
// bridge, round the bank) and the lanterns' warmth added, both masked to it; fighters lit by the same numbers (`sun`). The crane is
// painted with its light already in it (its lanterns' warmth on the timbers, the moon on their left faces), so the escape's live crane
// is the same picture. The pond is its own: baked behind the play plane, live in front of it (the reflection in swaying slices, the
// moon's road, rings, drifting leaves), and every pier, leg and stone redrawn over the front water down to its own waterline (`feet`),
// so nothing ends in a band.
//
// Mine, unseen by Adrian: every shape, colour and number in here. His calls kept: the bridge in the middle with open water both sides,
// the gate on it with a floor on top, the crane on the right facing left with four decks and the platform its arm holds, the round-leaved
// tree (scenery), the rock, the big hall behind (their home), night, a strong moon, stars and meteors, their banners at the bridge's ends.
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad } from './paint.js';
import { DZ, FOC, VY, drawTop, onPlane, pr, sOf, sides } from './depth.js';
import { MAPS } from './sim.js';
import { EAVES_CRANE, EAVES_LANTERNS, EAVES_MOON, LAVA_Y, SHAKE_ROOM, clanCrest, drawMeteor } from './art.js';
import { sprite, stamp } from './heroes.js';
import { mass } from './townleaves.js';

const VX = 480;
const WATER = LAVA_Y;
const P = (x, y, z) => pr(VX, x, y, z);
const MAP = MAPS.findIndex((m) => m.name === 'The Five Eaves');
const PLATS = MAP >= 0 ? MAPS[MAP].platforms : [];
const [ROCK, DECK, GATE] = PLATS;
const DECKS = PLATS.slice(3, 7);
const HANG = PLATS[7];
const C = EAVES_CRANE;
const { x: MX, y: MY, r: MR } = EAVES_MOON;

const hash = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const ell = (g, c, x, y, rx, ry, a = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), a, 0, TAU);
  g.fill();
};
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function fillPts(g, pts, c) {
  path(g, pts);
  g.fillStyle = c;
  g.fill();
}
const rgb = ([r, gg, b], d = 0, a = 1) => `rgba(${Math.round(Math.max(0, Math.min(255, r + d)))},${Math.round(Math.max(0, Math.min(255, gg + d)))},${Math.round(Math.max(0, Math.min(255, b + d)))},${a})`;
// A smooth wandering curve made once (docs/2.5d.md: a curve made per sample zigzags).
function wander(seed, amp, scale) {
  const r = seeded(seed);
  const ph = [r() * 9, r() * 9, r() * 9];
  return (x) => amp * (0.55 * Math.sin(x / scale + ph[0]) + 0.3 * Math.sin(x / (scale * 0.43) + ph[1]) + 0.15 * Math.sin(x / (scale * 0.19) + ph[2]));
}

// ---------- Materials ----------
// Timber in moonlight: [lit, body, shade, dark edge]. Lacquer: Mae and Kalpe's black lacquer, warm under the moon. Stone: granite.
const WOOD = [[138, 108, 80], [92, 68, 48], [50, 36, 26], [22, 15, 10]];
const OLDWOOD = [[128, 112, 94], [84, 72, 60], [46, 40, 34], [20, 17, 14]];
const LACQ = ['#4a3628', '#2b1e15', '#140d08', '#080504'];
const GILT = '#c9a24a';
const GILT_LIT = '#ecd08a';
const STONE = [[132, 136, 146], [94, 98, 110], [60, 64, 76], [32, 34, 42]];
const IRON = ['#5c6068', '#2e3036', '#16171b'];
const HEMP = ['#d8c49e', '#a8916a', '#5e4c34'];
const MOONLIT = (a) => `rgba(236,232,214,${a})`;

// ---------- Timbers, ropes, iron ----------
// A squared timber from a to b, w wide: a thin dark edge, the body, the face toward the moon (up and left) lit, the other in shade, a
// couple of grain runs broken along it. Never one even stroke.
function timber(g, ax, ay, bx, by, w, pal = WOOD, seed = 1) {
  const dx = bx - ax;
  const dy = by - ay;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const h = w / 2;
  const q = (o0, o1, e = 0) => [[ax + nx * o0 - (dx / L) * e, ay + ny * o0 - (dy / L) * e], [bx + nx * o0 + (dx / L) * e, by + ny * o0 + (dy / L) * e], [bx + nx * o1 + (dx / L) * e, by + ny * o1 + (dy / L) * e], [ax + nx * o1 - (dx / L) * e, ay + ny * o1 - (dy / L) * e]];
  fillPts(g, q(-h - 0.7, h + 0.7, 0.5), rgb(pal[3]));
  fillPts(g, q(-h, h), rgb(pal[1]));
  // Which side faces the moon: the normal pointing up and left.
  const s = nx * -0.55 + ny * -0.83 > 0 ? 1 : -1;
  fillPts(g, q(s * h, s * h * 0.35), rgb(pal[0]));
  fillPts(g, q(-s * h, -s * h * 0.4), rgb(pal[2]));
  if (L > 14 && w > 3) {
    const r = seeded(seed + Math.round(ax * 3 + ay * 7));
    g.strokeStyle = rgb(pal[3], 0, 0.35);
    g.lineWidth = 0.5;
    g.beginPath();
    for (let k = 0; k < 2; k++) {
      const o = (r() - 0.5) * w * 0.6;
      let u = r() * 0.2;
      while (u < 0.95) {
        const u1 = Math.min(0.98, u + 0.15 + r() * 0.35);
        g.moveTo(ax + dx * u + nx * o, ay + dy * u + ny * o);
        g.lineTo(ax + dx * u1 + nx * o, ay + dy * u1 + ny * o);
        u = u1 + 0.06 + r() * 0.12;
      }
    }
    g.stroke();
  }
}
// A bolt head with its washer, lit on the moon's side.
function bolt(g, x, y, s = 1.4) {
  ell(g, IRON[2], x, y, s * 1.3, s * 1.3);
  ell(g, IRON[1], x, y, s, s);
  ell(g, IRON[0], x - s * 0.3, y - s * 0.3, s * 0.45, s * 0.45);
}
// A rope with body: dark under, the hemp, a lit strand on the moon's side, the lay of its strands every few px.
function rope(g, pts, w = 1.6, pal = HEMP) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const line = (dx, dy) => {
    g.beginPath();
    g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0] + dx, pts[i][1] + dy);
    g.stroke();
  };
  g.strokeStyle = 'rgba(14,10,6,.95)';
  g.lineWidth = w + 1.1;
  line(0, 0);
  g.strokeStyle = pal[2];
  g.lineWidth = w;
  line(0, 0);
  g.strokeStyle = pal[1];
  g.lineWidth = w * 0.55;
  line(-w * 0.12, -w * 0.12);
  g.strokeStyle = pal[0];
  g.lineWidth = Math.max(0.4, w * 0.22);
  line(-w * 0.25, -w * 0.25);
}
// A straight rope from a to b with a faint sag (taut under load).
const ropeAB = (ax, ay, bx, by, sag = 0) => Array.from({ length: 9 }, (_, i) => [mix(ax, bx, i / 8), mix(ay, by, i / 8) + Math.sin((i / 8) * Math.PI) * sag]);

// ---------- Floors: Lantern Row's deck standard (planks across, a moulded lacquer beam in front, rail at the back) ----------
// The top, baked flat as seen from above (row 0 the back edge), planks running front to back, each its own tone, worn paler down the
// middle line, darker at the back under the rail, the nosing's crest along the front brightening and dulling as it wears.
function plankTop(x0, x1, seed, base, q, opt = {}) {
  const w = x1 - x0;
  const k = Math.max(1, q * 1.25);
  const c = canvas(w * k, 2 * DZ * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-x0, 0);
  const r = seeded(seed);
  g.fillStyle = '#140d08';
  g.fillRect(x0, 0, w, 2 * DZ);
  const pw = opt.pw ?? 9;
  for (let x = x0, i = 0; x < x1; x += pw, i++) {
    const t = (r() - 0.5) * 26 + (r() < 0.08 ? -18 : 0);
    const b = Math.min(x1, x + pw);
    g.fillStyle = rgb(base, t);
    g.fillRect(x + 0.55, 0, b - x - 1.1, 2 * DZ);
    // A butt joint across some planks (two lengths), never on one line.
    if (r() < 0.28) {
      const zj = 4 + r() * (2 * DZ - 8);
      g.fillStyle = 'rgba(20,12,6,.55)';
      g.fillRect(x + 0.55, zj, b - x - 1.1, 0.6);
      g.fillStyle = rgb(base, t + (r() - 0.5) * 16);
      g.fillRect(x + 0.55, zj + 0.6, b - x - 1.1, 2 * DZ - zj - 0.6);
    }
    // Grain runs and a knot now and then.
    g.fillStyle = rgb(base, -38, 0.35);
    for (let j = 0; j < 2; j++) {
      const gx = x + 1.6 + r() * (pw - 3.4);
      const z0 = r() * 10;
      g.fillRect(gx, z0, 0.45, 2 * DZ - z0 - r() * 10);
    }
    if (r() < 0.12) ell(g, rgb(base, -46, 0.6), x + pw / 2, 4 + r() * (2 * DZ - 8), 1.2, 0.8);
  }
  // Depth light: darker at the back, the middle worn pale where everyone stands.
  const fade = g.createLinearGradient(0, 0, 0, 2 * DZ);
  fade.addColorStop(0, 'rgba(8,10,24,.34)');
  fade.addColorStop(0.35, 'rgba(8,10,24,.08)');
  fade.addColorStop(0.5, 'rgba(255,240,210,.06)');
  fade.addColorStop(0.65, 'rgba(8,10,24,0)');
  fade.addColorStop(1, 'rgba(255,240,210,.05)');
  g.fillStyle = fade;
  g.fillRect(x0, 0, w, 2 * DZ);
  // The nosing's crest: one lit line whose strength wanders along it (worn, never ruled).
  const wv = wander(seed + 3, 1, 22);
  for (let x = x0; x < x1; x += 3) {
    const a = 0.34 + 0.22 * wv(x);
    g.fillStyle = `rgba(255,242,212,${a.toFixed(3)})`;
    g.fillRect(x, 2 * DZ - 1.5, 3.2, 1.5);
  }
  // Fallen things: a few leaves off the tree, petals.
  for (let i = 0; i < (opt.leaves ?? 0); i++) {
    const lx = x0 + Math.pow(r(), 1.6) * w;
    ell(g, r() < 0.5 ? 'rgba(54,74,48,.8)' : 'rgba(120,92,48,.7)', lx, 3 + r() * (2 * DZ - 6), 1.6, 0.9, r() * TAU);
  }
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}
// The beam along a floor's front (world numbers, drawn on the front plane): lacquer moulded in three steps, a moonlit crest that wears
// along it, grain, a scarf joint with iron straps on long ones, gold caps only at the ends and over what holds it up.
function fasciaFace(g, x0, x1, y, h, seed, caps = []) {
  const r = seeded(seed);
  g.fillStyle = LACQ[3];
  g.fillRect(x0 - 0.6, y, x1 - x0 + 1.2, h + 0.8);
  g.fillStyle = LACQ[1];
  g.fillRect(x0, y + 0.5, x1 - x0, h - 1);
  g.fillStyle = LACQ[0];
  g.fillRect(x0, y + 0.5, x1 - x0, h * 0.32);
  g.fillStyle = LACQ[2];
  g.fillRect(x0, y + h * 0.68, x1 - x0, h * 0.32 - 0.5);
  // The lit crest.
  const wv = wander(seed + 11, 1, 30);
  for (let x = x0; x < x1; x += 3) {
    g.fillStyle = MOONLIT((0.32 + 0.24 * wv(x)).toFixed(3));
    g.fillRect(x, y + 0.5, 3.1, 0.9);
  }
  // Grain in long faint runs.
  for (let k = 0; k < Math.ceil((x1 - x0) / 26); k++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.28)' : 'rgba(150,110,80,.22)';
    g.fillRect(x0 + r() * (x1 - x0 - 30), y + 1.5 + r() * (h - 3), 20 + r() * 60, 0.6);
  }
  if (x1 - x0 > 150) {
    const jx = (x0 + x1) / 2 + (r() - 0.5) * 50;
    fillPts(g, [[jx - 4, y + 1], [jx - 2.8, y + 1], [jx + 4.6, y + h - 1], [jx + 3.4, y + h - 1]], 'rgba(0,0,0,.5)');
    for (const sx of [jx - 12, jx + 10]) {
      g.fillStyle = IRON[2];
      g.fillRect(sx, y + 0.8, 3, h - 1.4);
      g.fillStyle = 'rgba(190,190,200,.25)';
      g.fillRect(sx, y + 0.8, 0.9, h - 1.4);
      bolt(g, sx + 1.5, y + h / 2, 0.8);
    }
  }
  // Worn paler at the ends, where hands and feet catch it.
  for (const ex of [x0, x1 - 14]) {
    g.fillStyle = 'rgba(170,130,96,.14)';
    g.fillRect(ex, y + 1.5, 14, h - 3);
  }
  for (const cx of [x0 - 1.2, x1 - 2.8, ...caps]) {
    g.fillStyle = '#7a5a22';
    g.fillRect(cx, y + 0.2, 4, h - 0.2);
    g.fillStyle = GILT;
    g.fillRect(cx, y + 0.2, 3, h - 0.2);
    g.fillStyle = GILT_LIT;
    g.fillRect(cx, y + 0.2, 1, h - 0.2);
  }
}
// The end of a floor facing the middle (only those show): the beam carried round its corner, the boards' ends in a row over it.
function floorEnd(g, pl, h, seed) {
  for (const f of sides(VX, [[pl.x - 2, pl.y], [pl.x + pl.w + 2, pl.y], [pl.x + pl.w + 2, pl.y + h], [pl.x - 2, pl.y + h]])) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    const [a, b, c, d] = f.q;
    fillPts(g, f.q, LACQ[2]);
    // The boards' ends: a lit band under the top, split into the ends of the planks by thin dark seams.
    const at = (u, v) => [mix(mix(a[0], d[0], u), mix(b[0], c[0], u), v), mix(mix(a[1], d[1], u), mix(b[1], c[1], u), v)];
    fillPts(g, [at(0, 0), at(1, 0), at(1, 0.26), at(0, 0.26)], rgb(WOOD[1], -6));
    g.strokeStyle = 'rgba(14,8,4,.7)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (let k = 1; k < 4; k++) {
      const [px, py] = at(k / 4, 0);
      const [qx, qy] = at(k / 4, 0.26);
      g.moveTo(px, py);
      g.lineTo(qx, qy);
    }
    g.stroke();
    fillPts(g, [at(0, 0.3), at(1, 0.3), at(1, 0.55), at(0, 0.55)], LACQ[1]);
    fillPts(g, [at(0, 0), at(0.16, 0), at(0.16, 1), at(0, 1)], GILT);
  }
  void seed;
}
// A whole floor: its end, its top, its front beam.
function floor(g, pl, q, seed, opt = {}) {
  const h = opt.h ?? 9;
  floorEnd(g, pl, h, seed);
  drawTop(g, VX, plankTop(pl.x - 3, pl.x + pl.w + 3, seed, opt.tone ?? [176, 142, 104], q, opt), pl.y, 24);
  onPlane(g, VX, -DZ, () => fasciaFace(g, pl.x - 3, pl.x + pl.w + 3, pl.y, h, seed + 5, opt.caps ?? []));
}

// ---------- The sky (sharp: drawn straight onto the picture) ----------
const STARS_SEED = 7001;
function sky(g, left, top, wide, tall) {
  g.fillStyle = vgrad(g, top, 470, [[0, '#050a18'], [0.4, '#0a1430'], [0.78, '#142247'], [1, '#1f3058']]);
  g.fillRect(left, top, wide, tall);
  const r = seeded(STARS_SEED);
  // The river of stars: a soft arc, feathered, not a band (docs/2.5d.md: a straight band reads as a searchlight).
  const arc = (u) => {
    const ax = left - 120;
    const bx = left + wide + 120;
    const x = mix(ax, bx, u);
    return [x, 26 + Math.sin(u * Math.PI) * 150 + Math.sin(u * 7.3) * 12];
  };
  for (let i = 0; i < 70; i++) {
    const u = i / 69;
    const [x, y] = arc(u);
    const off = (r() - 0.5) * 60;
    if (Math.hypot(x - MX, y - MY) < 150) continue;
    glow(g, '110,132,196', x + (r() - 0.5) * 30, y + off, 40 + r() * 70, 0.04 + r() * 0.035, 18 + r() * 26);
  }
  for (let i = 0; i < 14; i++) {
    const [x, y] = arc(r());
    glow(g, '4,8,20', x, y + (r() - 0.5) * 20, 30 + r() * 40, 0.12, 6 + r() * 8);
  }
  // Stars: mostly tiny, thinning toward the horizon and round the moon; denser along the river.
  const n = Math.round(wide * 0.32);
  for (let i = 0; i < n; i++) {
    const along = r() < 0.35;
    let x;
    let y;
    if (along) {
      const [ax, ay] = arc(r());
      x = ax + (r() - 0.5) * 40;
      y = ay + (r() + r() + r() - 1.5) * 40;
    } else {
      x = left + r() * wide;
      y = top + Math.pow(r(), 1.5) * (430 - top);
    }
    const dm = Math.hypot(x - MX, y - MY);
    if (dm < MR + 18) continue;
    const near = clamp01((dm - MR) / 220);
    const hor = clamp01((440 - y) / 220);
    const s = r() < 0.06 ? 1.5 : r() < 0.3 ? 1 : 0.6;
    const a = (0.3 + r() * 0.65) * near * hor;
    if (a < 0.05) continue;
    const tint = r();
    g.fillStyle = tint < 0.7 ? `rgba(240,242,255,${a.toFixed(2)})` : tint < 0.88 ? `rgba(255,236,196,${a.toFixed(2)})` : `rgba(190,210,255,${a.toFixed(2)})`;
    g.fillRect(x - s / 2, y - s / 2, s, s);
    if (s > 1.2) glow(g, '220,228,255', x, y, 4, a * 0.5);
  }
  // A few bright ones with a faint cross.
  for (const [x, y] of BRIGHT) {
    if (x < left || x > left + wide) continue;
    glow(g, '230,236,255', x, y, 7, 0.55);
    g.fillStyle = 'rgba(245,248,255,.9)';
    g.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
    g.fillStyle = 'rgba(235,242,255,.28)';
    g.fillRect(x - 4.5, y - 0.3, 9, 0.6);
    g.fillRect(x - 0.3, y - 4.5, 0.6, 9);
  }
  // The moon: a wide soft halo (whole circles, never boxed), the disc lit from its upper left, its seas soft, a thin bright rim.
  glow(g, '170,186,226', MX, MY, 330, 0.16);
  glow(g, '210,218,240', MX, MY, 150, 0.24);
  glow(g, '240,240,236', MX, MY, 78, 0.34);
  const md = g.createRadialGradient(MX - MR * 0.38, MY - MR * 0.4, MR * 0.1, MX, MY, MR);
  md.addColorStop(0, '#fffdf2');
  md.addColorStop(0.55, '#f4ecd2');
  md.addColorStop(1, '#d6cca8');
  ell(g, md, MX, MY, MR, MR);
  g.save();
  g.beginPath();
  g.arc(MX, MY, MR, 0, TAU);
  g.clip();
  for (const [dx, dy, rx, ry, a] of [[-14, -8, 15, 11, 0.2], [10, 6, 12, 9, 0.17], [-4, 18, 10, 7, 0.14], [16, -16, 7, 6, 0.12], [-20, 14, 6, 5, 0.12], [4, -2, 6, 4, 0.1]]) {
    ell(g, `rgba(150,140,110,${a})`, MX + dx, MY + dy, rx, ry, 0.4);
    ell(g, `rgba(150,140,110,${a * 0.6})`, MX + dx + 1, MY + dy + 1, rx * 0.6, ry * 0.6, 0.4);
  }
  g.fillStyle = 'rgba(120,112,96,.16)';
  g.beginPath();
  g.arc(MX + MR * 0.35, MY + MR * 0.3, MR * 1.02, 0, TAU);
  g.arc(MX + MR * 0.35 - 6, MY + MR * 0.3 - 6, MR * 1.02, 0, TAU, true);
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,252,236,.4)';
  g.lineWidth = 1.1;
  g.beginPath();
  g.arc(MX, MY, MR - 0.4, Math.PI * 0.75, Math.PI * 1.7);
  g.stroke();
  // Clouds: one body each, a moonlit sheet along the top, the foot feathered into the sky.
  for (const c of CLOUDS) if (c.x + c.w > left && c.x < left + wide) cloud(g, c);
}
const BRIGHT = [[-310, 60], [-120, 150], [330, 30], [520, 150], [640, 40], [1010, 30], [1180, 70], [1420, 24], [-520, 110], [1620, 90]];
const CLOUDS = [
  { x: 96, y: 128, w: 220, h: 9, seed: 31 },
  { x: 700, y: 30, w: 420, h: 20, seed: 32 },
  { x: -520, y: 62, w: 330, h: 16, seed: 33 },
  { x: 1180, y: 132, w: 360, h: 14, seed: 34 },
];
function cloud(g, { x, y, w, h, seed }) {
  const r = seeded(seed);
  const lumps = [];
  const n = Math.max(4, Math.round(w / 34));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const s = Math.sin(u * Math.PI);
    // Round billows, taller in the middle, never a flat lens.
    const rx = (w / n) * (0.75 + r() * 0.45);
    lumps.push([x + u * w + (r() - 0.5) * 12, y - h * (0.2 + s * 0.7 + r() * 0.3), rx, Math.min(rx * (0.55 + s * 0.25), h * 1.7)]);
  }
  const shape = (dy) => {
    g.beginPath();
    g.moveTo(x, y + dy);
    for (const [lx, ly, rx, ry] of lumps) g.ellipse(lx, ly + dy, rx, ry, 0, 0, TAU);
    g.ellipse(x + w / 2, y - h * 0.1 + dy, w * 0.48, h * 0.35, 0, 0, TAU);
  };
  const near = clamp01(1 - Math.hypot(x + w / 2 - MX, y - MY) / 700);
  g.save();
  shape(0);
  g.clip();
  g.fillStyle = `rgba(${Math.round(120 + near * 80)},${Math.round(134 + near * 76)},${Math.round(172 + near * 50)},.6)`;
  g.fillRect(x - w, y - h * 3, w * 3, h * 5);
  shape(Math.max(2, h * 0.22));
  g.fillStyle = vgrad(g, y - h * 1.6, y + h * 0.4, [[0, 'rgba(26,38,70,.95)'], [0.65, 'rgba(22,34,64,.75)'], [1, 'rgba(22,34,64,0)']]);
  g.fill();
  g.restore();
}

// ---------- The far valley (painted at half size and softened, so the sharp floors stand off it) ----------
function ridgeFn(seed, left, wide, base, hMin, hMax, gap) {
  const r = seeded(seed);
  const peaks = [];
  for (let x = left - 300; x < left + wide + 300; x += gap * (0.7 + r() * 0.6)) peaks.push([x, hMin + r() * (hMax - hMin), gap * (0.45 + r() * 0.4)]);
  const wv = wander(seed + 1, 8, 60);
  return (x) => {
    let h = 0;
    for (const [px, ph, pw] of peaks) {
      const d = (x - px) / pw;
      if (Math.abs(d) < 3) h = Math.max(h, ph * Math.exp(-d * d) + ph * 0.15 * Math.exp(-d * d * 0.2));
    }
    return base - h - wv(x);
  };
}
// A range: filled, its flank toward the moon lit as one soft sheet (the shape shifted away from the moon clips it), hazed at the foot.
function range(g, fy, left, wide, base, body, litC, haze, shift) {
  const pts = [];
  for (let x = left - 20; x <= left + wide + 20; x += 6) pts.push([x, fy(x)]);
  const shape = (dx, dy) => {
    g.beginPath();
    g.moveTo(pts[0][0] + dx, base + 60);
    for (const [x, y] of pts) g.lineTo(x + dx, y + dy);
    g.lineTo(pts[pts.length - 1][0] + dx, base + 60);
    g.closePath();
  };
  shape(0, 0);
  g.fillStyle = body;
  g.fill();
  g.save();
  shape(0, 0);
  g.clip();
  g.fillStyle = litC;
  g.fillRect(left - 40, base - 400, wide + 80, 500);
  // Right of the moon the lit flanks face left; left of it, right.
  g.save();
  g.beginPath();
  g.rect(MX, base - 420, left + wide + 60 - MX, 520);
  g.clip();
  shape(shift[0], shift[1]);
  g.fillStyle = body;
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  g.rect(left - 60, base - 420, MX - left + 60, 520);
  g.clip();
  shape(-shift[0], shift[1]);
  g.fillStyle = body;
  g.fill();
  g.restore();
  g.fillStyle = vgrad(g, base - 90, base, [[0, `rgba(${haze},0)`], [1, `rgba(${haze},.8)`]]);
  g.fillRect(left - 40, base - 90, wide + 80, 150);
  g.restore();
}
// The five-eaved pagoda across the water on its hill, the place's name: a dark silhouette lit along its roofs, two windows warm.
function farPagoda(g, x, foot) {
  let y = foot;
  const tiers = 5;
  g.fillStyle = '#0c1426';
  g.fillRect(x - 17, foot - 6, 34, 8);
  for (let i = 0; i < tiers; i++) {
    const bw = 26 - i * 3.6;
    const th = 15 - i * 1.4;
    g.fillStyle = '#0d1528';
    g.fillRect(x - bw / 2, y - th, bw, th);
    if (i === 1 || i === 3) {
      g.fillStyle = 'rgba(255,186,100,.75)';
      g.fillRect(x - 1.6, y - th + 4, 3.2, 4.5);
      glow(g, '255,170,90', x, y - th + 6, 10, 0.25);
    }
    y -= th;
    const rw = bw / 2 + 9 - i * 0.8;
    g.fillStyle = '#121c33';
    g.beginPath();
    g.moveTo(x - rw - 2, y + 1);
    g.quadraticCurveTo(x - rw * 0.6, y + 3, x - bw * 0.35, y - 4);
    g.lineTo(x + bw * 0.35, y - 4);
    g.quadraticCurveTo(x + rw * 0.6, y + 3, x + rw + 2, y + 1);
    g.lineTo(x + rw - 1, y + 3.5);
    g.lineTo(x - rw + 1, y + 3.5);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(150,168,210,.5)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - rw - 2, y + 1);
    g.quadraticCurveTo(x - rw * 0.6, y + 3, x - bw * 0.35, y - 4);
    g.lineTo(x + bw * 0.1, y - 4);
    g.stroke();
    y -= 4;
  }
  g.fillStyle = '#0e1629';
  g.fillRect(x - 1.1, y - 24, 2.2, 24);
  for (let k = 0; k < 5; k++) ell(g, '#16213b', x, y - 5 - k * 3.6, 2.8 - k * 0.2, 0.9);
  g.fillStyle = 'rgba(160,176,214,.55)';
  g.fillRect(x - 1.1, y - 24, 0.8, 24);
}
// The far shore: a band of round trees, a village's roofs with a few warm windows, lanterns along the water.
function farShore(g, left, wide, foot) {
  const r = seeded(9077);
  for (let x = left - 30; x < left + wide + 30; x += 7 + r() * 9) {
    const rad = 8 + r() * 15;
    const y = foot - 4 - rad * 0.55 - r() * 6;
    ell(g, '#0b1324', x, y, rad, rad * 0.75);
    ell(g, 'rgba(70,92,130,.28)', x + (x > MX ? -rad * 0.3 : rad * 0.3), y - rad * 0.45, rad * 0.55, rad * 0.3);
  }
  g.fillStyle = '#0a1120';
  g.fillRect(left - 30, foot - 8, wide + 60, 10);
  for (const [vx, n] of [[-560, 6], [-300, 4], [1240, 5], [1500, 6]]) {
    if (vx + n * 30 < left || vx > left + wide) continue;
    for (let i = 0; i < n; i++) {
      const hx = vx + i * 28 + r() * 8;
      const hw = 18 + r() * 10;
      const hy = foot - 10 - r() * 10;
      g.fillStyle = '#0d1527';
      g.fillRect(hx, hy - 9, hw, 11);
      g.fillStyle = '#111a30';
      g.beginPath();
      g.moveTo(hx - 4, hy - 8);
      g.lineTo(hx + hw / 2, hy - 15 - r() * 3);
      g.lineTo(hx + hw + 4, hy - 8);
      g.closePath();
      g.fill();
      if (r() < 0.6) {
        g.fillStyle = 'rgba(255,190,110,.8)';
        g.fillRect(hx + 4 + r() * (hw - 9), hy - 6, 2.6, 2.6);
        glow(g, '255,170,90', hx + hw / 2, hy - 4, 12, 0.18);
      }
    }
  }
  for (const lx of [-420, -80, 1120, 1390, 1700]) {
    if (lx < left - 10 || lx > left + wide + 10) continue;
    g.fillStyle = 'rgba(255,200,120,.9)';
    g.fillRect(lx - 1, foot - 10, 2, 2.4);
    glow(g, '255,176,96', lx, foot - 9, 9, 0.35);
  }
}
function far(g, left, wide) {
  const A = ridgeFn(4401, left, wide, 446, 70, 175, 230);
  range(g, A, left, wide, 446, '#1d2c4e', '#2f4370', '40,58,96', [18, 30]);
  // Mist between the ranges.
  const r = seeded(4410);
  for (let x = left - 60; x < left + wide + 60; x += 70 + r() * 60) glow(g, '120,140,184', x, 418 + r() * 14, 90 + r() * 70, 0.09, 10 + r() * 6);
  const B = ridgeFn(4402, left, wide, 466, 18, 62, 150);
  const hill = (x) => B(x) - 54 * Math.exp(-(((x - 566) / 46) ** 2));
  range(g, hill, left, wide, 466, '#121c35', '#1f2d4e', '30,44,78', [9, 16]);
  if (566 > left - 40 && 566 < left + wide + 40) farPagoda(g, 566, hill(566) + 3);
  farShore(g, left, wide, 472);
}

// ---------- The pond, behind the play plane (baked) ----------
function waterBack(g, left, wide, bottom) {
  g.fillStyle = vgrad(g, 466, bottom, [[0, '#24365c'], [0.12, '#1a2a4c'], [0.3, '#111e3a'], [0.6, '#0a1429'], [1, '#060c1c']]);
  g.fillRect(left, 466, wide, bottom - 466);
}
// The moon's road on the water: short soft glints in a column under it, wider toward you, broken, never ruled.
function moonRoad(g, y0, y1, seed, a0 = 1) {
  const r = seeded(seed);
  for (let y = y0; y < y1; y += 1.6 + r() * 1.8) {
    if (r() < 0.25) continue;
    const d = y - 462;
    const w = (3 + d * 0.9) * (0.3 + r() * 0.8);
    const x = MX + (r() - 0.5) * (6 + d * 0.9);
    const a = (0.18 + r() * 0.4) * a0 * (1 - clamp01((y - 470) / 160) * 0.5);
    ell(g, `rgba(240,232,200,${a.toFixed(3)})`, x, y, w / 2, 0.55 + r() * 0.35);
  }
}

// ---------- Their home: the great hall on the far bank (scenery: dark, hazed, nothing lit like a ledge) ----------
const HALL = { x0: 660, x1: 1580, base: 474, terr: 446, eave1: 312, wall2: 284, eave2: 236, ridge: 152 };
function hallRoof(g, x0, x1, eave, top, lift, r) {
  // A long roof seen from the front: its face from the eave up to the ridge, the eave turning up at the ends, tile rolls running down it.
  const ex = (u) => eave - lift * Math.pow(Math.abs(u * 2 - 1), 3);
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const u = k / 24;
    pts.push([mix(x0, x1, u), ex(u)]);
  }
  const inset = (x1 - x0) * 0.08;
  path(g, [[x0 + inset, top], [x1 - inset, top], ...pts.slice().reverse()]);
  g.fillStyle = vgrad(g, top, eave, [[0, '#1c2438'], [1, '#121827']]);
  g.fill();
  g.save();
  path(g, [[x0 + inset, top], [x1 - inset, top], ...pts.slice().reverse()]);
  g.clip();
  // Tile rolls: soft lit columns, the moon catching each one's left side; quiet, never a hard grid.
  for (let x = x0; x < x1; x += 7) {
    const u = (x - x0) / (x1 - x0);
    const yb = ex(u);
    const a = 0.08 + 0.05 * hash(x, 3);
    g.fillStyle = `rgba(150,166,204,${a.toFixed(3)})`;
    g.fillRect(x, top, 2.2, yb - top);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(x + 4, top, 1.4, yb - top);
  }
  // Moonlight across the roof as one soft sheet, brighter toward the moon.
  g.fillStyle = vgrad(g, top, eave, [[0, 'rgba(160,176,214,.12)'], [1, 'rgba(160,176,214,0)']]);
  g.fillRect(x0, top, x1 - x0, eave - top);
  g.restore();
  // The eave's thickness: a dark lacquer edge (no lit top: it isn't a floor), the tile ends a soft row in it.
  g.strokeStyle = '#0a0d16';
  g.lineWidth = 4;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + 1) : g.moveTo(x, y + 1)));
  g.stroke();
  g.strokeStyle = 'rgba(120,132,166,.22)';
  g.lineWidth = 0.8;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - 0.8) : g.moveTo(x, y - 0.8)));
  g.stroke();
  void r;
}
function hall(g, r, bare) {
  const { x0, x1, base, terr, eave1, wall2, eave2, ridge } = HALL;
  // The stone terrace out of the water: big dressed blocks, damp at the foot, steps down to a landing at its left end.
  g.fillStyle = '#1a2032';
  g.fillRect(x0 - 10, terr, x1 - x0 + 20, base - terr + 2);
  for (let y = terr, row = 0; y < base; y += 9, row++) {
    for (let x = x0 - 10 - (row % 2) * 13; x < x1 + 10; x += 22 + hash(x, y) * 8) {
      g.fillStyle = `rgba(${150 + hash(x, y + 1) * 40},${160 + hash(x, y + 2) * 30},${190},${(0.05 + hash(x, y + 3) * 0.06).toFixed(3)})`;
      g.fillRect(Math.max(x0 - 10, x) + 0.6, y + 0.6, 21, 8);
    }
  }
  g.fillStyle = vgrad(g, base - 12, base + 2, [[0, 'rgba(10,16,24,0)'], [1, 'rgba(10,16,24,.7)']]);
  g.fillRect(x0 - 10, base - 12, x1 - x0 + 20, 14);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = k % 2 ? '#1d2436' : '#222a3e';
    g.fillRect(x0 - 40 + k * 8, terr + k * 7, 34, 7);
    g.fillStyle = 'rgba(160,176,214,.12)';
    g.fillRect(x0 - 40 + k * 8, terr + k * 7, 34, 0.9);
  }
  // The veranda's posts, its low rail, the ground storey behind: posts, shoji (a few lit, most dim), a deep shade under the eave.
  g.fillStyle = '#121725';
  g.fillRect(x0, eave1 + 4, x1 - x0, terr - eave1 - 4);
  const bay = 64;
  for (let x = x0 + 8, i = 0; x < x1 - 8; x += bay, i++) {
    const lit = [1, 2, 5, 9, 10].includes(i);
    const w = bay - 10;
    const top = eave1 + 26;
    const h = terr - top - 18;
    g.fillStyle = lit ? '#6a5236' : '#1c2233';
    g.fillRect(x + 5, top, w, h);
    if (lit) {
      g.fillStyle = vgrad(g, top, top + h, [[0, 'rgba(255,196,120,.55)'], [1, 'rgba(255,170,90,.25)']]);
      g.fillRect(x + 5, top, w, h);
    }
    g.fillStyle = lit ? 'rgba(40,24,10,.55)' : 'rgba(8,10,18,.4)';
    for (let k = 1; k < 4; k++) g.fillRect(x + 5 + (k * w) / 4, top, 0.8, h);
    for (let k = 1; k < 5; k++) g.fillRect(x + 5, top + (k * h) / 5, w, 0.8);
    g.fillStyle = '#0c0f19';
    g.fillRect(x - 2, eave1 + 6, 7, terr - eave1 - 6);
    g.fillStyle = 'rgba(150,166,204,.12)';
    g.fillRect(x - 2, eave1 + 6, 1.5, terr - eave1 - 6);
  }
  // The house's end: a heavy corner post, the wall going dark as it turns away from the moon.
  g.fillStyle = vgrad(g, eave1, terr, [[0, '#0a0d16'], [1, '#0d111b']]);
  g.fillRect(x0 - 4, eave1 + 2, 9, terr - eave1 - 2);
  g.fillStyle = 'rgba(150,166,204,.14)';
  g.fillRect(x0 - 4, eave1 + 2, 1.2, terr - eave1 - 2);
  g.fillStyle = '#0d111c';
  g.fillRect(x0, terr - 16, x1 - x0, 2.5);
  for (let x = x0 + 4; x < x1; x += 16) g.fillRect(x, terr - 16, 1.6, 16);
  g.fillStyle = vgrad(g, eave1, eave1 + 30, [[0, 'rgba(4,6,12,.75)'], [1, 'rgba(4,6,12,0)']]);
  g.fillRect(x0, eave1, x1 - x0, 30);
  // The upper storey, set back, a row of high windows, then the great roof.
  g.fillStyle = '#111624';
  g.fillRect(x0 + 70, eave2 + 2, x1 - x0 - 140, wall2 - eave2 + 2);
  for (let x = x0 + 96, i = 0; x < x1 - 96; x += 46, i++) {
    const lit = i % 4 === 2;
    g.fillStyle = lit ? 'rgba(220,160,90,.5)' : '#1a2032';
    g.fillRect(x, eave2 + 16, 30, 22);
    g.fillStyle = 'rgba(8,10,18,.5)';
    g.fillRect(x + 14.6, eave2 + 16, 0.8, 22);
  }
  g.fillStyle = vgrad(g, eave2, eave2 + 22, [[0, 'rgba(4,6,12,.7)'], [1, 'rgba(4,6,12,0)']]);
  g.fillRect(x0 + 70, eave2, x1 - x0 - 140, 22);
  hallRoof(g, x0 - 46, x1 + 46, eave1, wall2 + 4, 16, r);
  hallRoof(g, x0 + 20, x1 - 20, eave2, ridge, 20, r);
  // The ridge: a heavy dark beam with a pale mortar line, an end tile at each end with a small gold disc.
  g.fillStyle = '#0b0e17';
  g.fillRect(x0 + 90, ridge - 7, x1 - x0 - 180, 9);
  g.fillStyle = 'rgba(190,196,214,.18)';
  g.fillRect(x0 + 90, ridge - 3, x1 - x0 - 180, 1.2);
  for (const ex of [x0 + 84, x1 - 96]) {
    g.fillStyle = '#0c0f19';
    g.beginPath();
    g.moveTo(ex, ridge + 2);
    g.lineTo(ex + 2, ridge - 20);
    g.quadraticCurveTo(ex + 6, ridge - 27, ex + 10, ridge - 20);
    g.lineTo(ex + 12, ridge + 2);
    g.closePath();
    g.fill();
    ell(g, 'rgba(201,162,74,.6)', ex + 6, ridge - 10, 2.4, 2.4);
  }
  // The crane's shadow on the house: the moon is behind your left shoulder, so it falls right and a little down on the wall.
  if (!bare) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.translate(46, 10);
    g.fillStyle = 'rgba(4,6,14,.32)';
    const top = C.mastTop;
    const legL = (y) => mix(DECKS[0].x + 16, C.cx - 12, (WATER + 22 - y) / (WATER + 22 - top));
    const legR = (y) => mix(DECKS[0].x + DECKS[0].w - 16, C.cx + 12, (WATER + 22 - y) / (WATER + 22 - top));
    fillPts(g, [[legL(WATER) - 5, WATER], [legL(top) - 4, top], [legL(top) + 4, top], [legL(WATER) + 5, WATER]], 'rgba(4,6,14,.32)');
    fillPts(g, [[legR(WATER) - 5, WATER], [legR(top) - 4, top], [legR(top) + 4, top], [legR(WATER) + 5, WATER]], 'rgba(4,6,14,.32)');
    for (const d of DECKS) g.fillRect(d.x, d.y, d.w, 10);
    g.restore();
  }
  // Pressed back: a cool veil, heavier low, so every floor in front is brighter than the house.
  // (On the house's own pixels only: it's the first thing on its layer.)
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, ridge - 40, base, [[0, 'rgba(22,32,60,.22)'], [0.6, 'rgba(22,32,60,.34)'], [1, 'rgba(22,32,60,.46)']]);
  g.fillRect(x0 - 60, ridge - 40, x1 - x0 + 120, base - ridge + 42);
  g.restore();
}

// ---------- The near bank, the reeds, their skiff ----------
const bankY = (() => {
  const wv = wander(7311, 3, 40);
  return (x) => {
    if (x > 30) return mix(452, 488, clamp01((x - 30) / 34)) + wv(x) * 0.4;
    return 452 + wv(x) + Math.max(0, (-x - 140) * 0.012);
  };
})();
function bank(g, r, left) {
  const x0 = left - 20;
  const x1 = 66;
  const pts = [];
  for (let x = x0; x <= x1; x += 3) pts.push([x, bankY(x)]);
  // Its top, running back from the shoulder: turf seen from above, a little lighter on the crest.
  path(g, [...pts.map(([x, y]) => [x, y - 8]), ...pts.slice().reverse()]);
  g.fillStyle = '#1d3028';
  g.fill();
  // The earth face down to the water, the shoulder curling over it in four bands.
  path(g, [...pts, [x1, WATER + 1], [x0, WATER + 1]]);
  g.fillStyle = vgrad(g, 448, WATER, [[0, '#2a2a24'], [0.5, '#201f1c'], [1, '#121214']]);
  g.fill();
  for (const [o, c] of [[0, '#3e5a44'], [1.6, '#2f4636'], [3.4, '#243629'], [5.4, 'rgba(14,18,14,.7)']]) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + o) : g.moveTo(x, y + o)));
    g.strokeStyle = c;
    g.lineWidth = 2.4;
    g.stroke();
  }
  // The crest: the brightest line on the bank, wandering in strength.
  const wv = wander(7313, 1, 18);
  for (let i = 0; i < pts.length - 1; i++) {
    g.strokeStyle = `rgba(150,184,150,${(0.22 + 0.16 * wv(pts[i][0])).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(pts[i][0], pts[i][1] - 0.6);
    g.lineTo(pts[i + 1][0], pts[i + 1][1] - 0.6);
    g.stroke();
  }
  // Stones knuckling out of the earth, lit on their upper left.
  for (let i = 0; i < 26; i++) {
    const x = x0 + r() * (x1 - x0 - 6);
    const yTop = bankY(x) + 8;
    const y = yTop + r() * (WATER - yTop - 6);
    const s = 2 + r() * 4;
    ell(g, '#1b1c20', x + 0.6, y + 0.8, s * 1.2, s * 0.8);
    ell(g, '#3a3c44', x, y, s, s * 0.7);
    ell(g, 'rgba(170,176,196,.25)', x - s * 0.3, y - s * 0.3, s * 0.45, s * 0.25);
  }
  // Wet at the foot: a dark band whose top wanders, a soft lap of light on the water's line.
  const wl = wander(7315, 2.4, 14);
  path(g, [...Array.from({ length: Math.ceil((x1 - x0) / 4) + 1 }, (_, i) => [x0 + i * 4, WATER - 7 + wl(x0 + i * 4)]), [x1, WATER + 1], [x0, WATER + 1]]);
  g.fillStyle = 'rgba(6,10,14,.6)';
  g.fill();
}
// Reeds and cattails along a stretch of water's edge: tapered blades, dark with a lit edge, leaning in clumps.
function reeds(g, r, x0, x1, footY) {
  for (let x = x0; x < x1; x += 3 + r() * 10) {
    if (r() < 0.3) continue;
    const n = 3 + Math.floor(r() * 6);
    const fy = footY(x);
    for (let k = 0; k < n; k++) {
      const bx = x + (r() - 0.5) * 6;
      const h = 12 + r() * 22;
      const lean = (r() - 0.4) * 8;
      const tx = bx + lean;
      const ty = fy - h;
      g.fillStyle = r() < 0.5 ? '#16241c' : '#1d3024';
      g.beginPath();
      g.moveTo(bx - 1.1, fy);
      g.quadraticCurveTo(bx + lean * 0.3, fy - h * 0.6, tx, ty);
      g.quadraticCurveTo(bx + lean * 0.3 + 0.8, fy - h * 0.6, bx + 1.1, fy);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(150,180,150,.25)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(bx + 0.6, fy - 2);
      g.quadraticCurveTo(bx + lean * 0.3 + 0.9, fy - h * 0.6, tx, ty);
      g.stroke();
      if (r() < 0.08) {
        ell(g, '#2a1d14', tx - lean * 0.08, ty + 5, 1.5, 4, lean * 0.03);
        ell(g, 'rgba(200,160,110,.25)', tx - lean * 0.08 - 0.5, ty + 4, 0.5, 2.5, lean * 0.03);
      }
    }
  }
}
// Their skiff, moored off the bank: a flat-bottomed boat with its beam tapering to nothing at both ends (docs/2.5d.md), a pole, a rope.
function skiff(g, x, w) {
  const y = WATER - 2;
  const gun = (u) => y - 7 - Math.pow(Math.abs(u * 2 - 1), 2.2) * 5;
  const hull = [];
  for (let k = 0; k <= 16; k++) hull.push([x + (k / 16) * w, gun(k / 16)]);
  path(g, [...hull, [x + w - 4, y + 2], [x + 6, y + 2]]);
  g.fillStyle = vgrad(g, y - 12, y + 2, [[0, '#3c2c1e'], [1, '#160f0a']]);
  g.fill();
  g.strokeStyle = 'rgba(214,190,150,.4)';
  g.lineWidth = 1;
  g.beginPath();
  hull.forEach(([hx, hy], i) => (i ? g.lineTo(hx, hy) : g.moveTo(hx, hy)));
  g.stroke();
  // The far gunwale, inside, tapering to meet the near one at both stems.
  g.strokeStyle = '#120c08';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let k = 2; k <= 14; k++) {
    const u = k / 16;
    const bw = Math.sin(u * Math.PI) * 2.6;
    g[k === 2 ? 'moveTo' : 'lineTo'](x + u * w, gun(u) - bw);
  }
  g.stroke();
  timber(g, x + w * 0.3, y - 9, x + w * 0.85, y - 26, 1.6, OLDWOOD);
  g.fillStyle = 'rgba(4,6,12,.5)';
  g.fillRect(x + 5, y, w - 9, 2.4);
}

// ---------- The old tree on the bank, leaning out over the rock (scenery; Adrian: round leaves) ----------
function trunkPath(g, pts, w0, w1) {
  const n = pts.length;
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = pts[i];
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(n - 1, i + 1)];
    const dx = bx - ax;
    const dy = by - ay;
    const L = Math.hypot(dx, dy) || 1;
    const w = mix(w0, w1, i / (n - 1)) / 2;
    left.push([x - (dy / L) * -w, y + (dx / L) * -w]);
    right.push([x + (dy / L) * -w, y - (dx / L) * -w]);
  }
  return [...left, ...right.reverse()];
}
function limb(g, pts, w0, w1, seed) {
  const outline = trunkPath(g, pts, w0, w1);
  fillPts(g, outline, '#17130f');
  // The moon is up and to the right of the tree: its right side lit, bark ridges running along it.
  const lit = trunkPath(g, pts.map(([x, y]) => [x + w0 * 0.22, y]), w0 * 0.42, w1 * 0.42);
  fillPts(g, lit, '#2c261f');
  const r = seeded(seed);
  for (let k = 0; k < 4; k++) {
    const o = (r() - 0.3) * 0.5;
    g.strokeStyle = k % 2 ? 'rgba(0,0,0,.4)' : 'rgba(150,140,120,.16)';
    g.lineWidth = 0.7;
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const w = mix(w0, w1, i / (pts.length - 1));
      g[i ? 'lineTo' : 'moveTo'](x + o * w + Math.sin(i * 1.7 + k) * 0.6, y);
    });
    g.stroke();
  }
  g.strokeStyle = 'rgba(190,200,220,.22)';
  g.lineWidth = 1;
  g.beginPath();
  pts.forEach(([x, y], i) => {
    const w = mix(w0, w1, i / (pts.length - 1));
    g[i ? 'lineTo' : 'moveTo'](x + w * 0.44, y);
  });
  g.stroke();
}
function tree(g, r) {
  // Roots gripping the bank, one over the rock's back.
  for (const [ex, ey, w] of [[-34, 458, 5], [52, 470, 4], [-12, 462, 3.5], [36, 458, 3]]) limb(g, [[12, 454], [mix(12, ex, 0.5), mix(454, ey, 0.5) - 2], [ex, ey]], w, 1.2, ex * 7 + 900);
  const trunk = [[12, 458], [16, 420], [26, 380], [40, 344], [52, 312], [58, 290]];
  limb(g, trunk, 22, 12, 931);
  limb(g, [[52, 312], [20, 280], [-14, 258], [-50, 246]], 9, 3.5, 932);
  limb(g, [[58, 292], [84, 262], [112, 238], [132, 226]], 8, 3, 933);
  limb(g, [[58, 292], [56, 250], [48, 214], [44, 196]], 8, 3, 934);
  // The crown as round-leaved masses (Lantern Row's painter: one dark silhouette, the mid and moonlit faces as crowds of leaves).
  const pal = ['#0b1813', '#1b3427', '#3a6047', '#6d9677'];
  const rr = seeded(9341);
  mass(g, rr, -58, 238, 70, 46, pal);
  mass(g, rr, 118, 222, 64, 44, pal);
  mass(g, rr, 26, 206, 108, 76, pal);
  mass(g, rr, 62, 160, 62, 42, pal);
  void r;
}

// ---------- The rock: a boulder standing in the water, its top a moonlit stone you stand on ----------
const ROCK_OUT = (() => {
  // A boulder, not a block: the shoulders round over from the standing top, the flanks swell, then spread again into the water.
  const { x, y, w } = ROCK ?? { x: 50, y: 420, w: 70 };
  const H = WATER + 4 - y;
  const flank = (u, side) => {
    // Belly at mid height, a ledge notched into the right flank, the foot spread wide under the water line.
    const swell = Math.sin(Math.min(1, u / 0.5) * Math.PI * 0.5) * (side ? 15 : 19) + Math.pow(Math.max(0, u - 0.7) / 0.3, 1.6) * 16;
    const notch = side ? 6 * Math.exp(-(((u - 0.56) / 0.08) ** 2)) : 3 * Math.exp(-(((u - 0.3) / 0.1) ** 2));
    const lump = Math.sin(u * 9 + side * 2.1) * 1.6 + hash(Math.round(u * 40), side + 5) * 1.2;
    return swell - notch + lump;
  };
  const R = [];
  const L = [];
  for (let k = 0; k <= 20; k++) {
    const u = k / 20;
    R.push([x + w + flank(u, 1), y + u * H + (k === 0 ? 1 : 0)]);
    L.push([x - flank(u, 0), y + u * H + (k === 0 ? 1 : 0)]);
  }
  return [[x + 2, y], [x + w - 2, y], ...R, ...L.reverse()];
})();
// The outline as one smooth closed curve (through the midpoints), so no corner or flank shows a step.
function rockShape(g) {
  const n = ROCK_OUT.length;
  const mid = (i) => [(ROCK_OUT[i % n][0] + ROCK_OUT[(i + 1) % n][0]) / 2, (ROCK_OUT[i % n][1] + ROCK_OUT[(i + 1) % n][1]) / 2];
  g.beginPath();
  g.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(ROCK_OUT[i % n][0], ROCK_OUT[i % n][1], ...mid(i));
  g.closePath();
}
function rockFront(g) {
  const { x, y, w } = ROCK;
  rockShape(g);
  g.fillStyle = vgrad(g, y, WATER, [[0, rgb(STONE[1], 6)], [0.55, rgb(STONE[2], 2)], [1, rgb(STONE[3])]]);
  g.fill();
  g.save();
  rockShape(g);
  g.clip();
  // Big planes, lit on the moon's side (upper right of the rock: the moon stands right of it), creased between them.
  fillPts(g, [[x + w * 0.45, y], [x + w + 24, y + 4], [x + w + 24, y + 40], [x + w * 0.62, y + 30]], rgb(STONE[0], -14, 0.28));
  fillPts(g, [[x - 24, y + 20], [x + w * 0.4, y + 24], [x + w * 0.5, y + 62], [x - 24, y + 58]], rgb(STONE[2], -8, 0.3));
  fillPts(g, [[x + w * 0.5, y + 34], [x + w + 26, y + 46], [x + w + 26, WATER + 6], [x + w * 0.45, WATER + 6]], rgb(STONE[2], -4, 0.3));
  g.strokeStyle = 'rgba(18,20,26,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(x + w * 0.46, y + 2);
  g.quadraticCurveTo(x + w * 0.6, y + 18, x + w * 0.52, y + 34);
  g.quadraticCurveTo(x + w * 0.48, y + 50, x + w * 0.56, WATER);
  g.moveTo(x - 6, y + 22);
  g.quadraticCurveTo(x + 14, y + 26, x + w * 0.4, y + 24);
  g.stroke();
  // A hairline crack and its lit lip.
  g.strokeStyle = 'rgba(10,12,16,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(x + 18, y + 30);
  g.lineTo(x + 22, y + 40);
  g.lineTo(x + 19, y + 47);
  g.stroke();
  g.strokeStyle = 'rgba(200,206,220,.18)';
  g.beginPath();
  g.moveTo(x + 19, y + 30);
  g.lineTo(x + 23, y + 40);
  g.stroke();
  // Moss: one swelling mat on the shoulder, hanging in a few soft tongues down the shaded side.
  g.fillStyle = '#26402d';
  g.beginPath();
  g.moveTo(x - 5, y + 6);
  g.quadraticCurveTo(x + 8, y + 2, x + 24, y + 4);
  g.quadraticCurveTo(x + 20, y + 12, x + 12, y + 14);
  g.quadraticCurveTo(x + 6, y + 22, x + 2, y + 16);
  g.quadraticCurveTo(x - 4, y + 26, x - 7, y + 18);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(110,150,104,.35)';
  g.beginPath();
  g.moveTo(x - 2, y + 6);
  g.quadraticCurveTo(x + 8, y + 3.5, x + 20, y + 5);
  g.quadraticCurveTo(x + 10, y + 8, x - 2, y + 9);
  g.closePath();
  g.fill();
  // Wet and dark where the pond laps it, the wet line's top wandering.
  const wl = wander(5521, 2, 6);
  path(g, [...Array.from({ length: 28 }, (_, i) => [x - 26 + i * 5, WATER - 9 + wl(x + i * 5)]), [x + w + 28, WATER + 6], [x - 26, WATER + 6]]);
  g.fillStyle = 'rgba(8,12,18,.55)';
  g.fill();
  g.restore();
  // The moon along its right flank.
  g.strokeStyle = 'rgba(206,214,234,.3)';
  g.lineWidth = 1;
  g.beginPath();
  ROCK_OUT.slice(1, 12).forEach(([px, py], i) => (i ? g.lineTo(px - 0.5, py) : g.moveTo(px - 0.5, py + 1)));
  g.stroke();
}
function rockBlock(g) {
  const { x, y, w } = ROCK;
  // The side facing the middle: the front's stone carried back, darker going away, a crease or two running back.
  // Its body back to front: the same smooth stone stacked plane by plane, darker going back, so the flank turning away is one round
  // surface (per-edge side quads made a sawtooth of the lumpy outline).
  const body = vgrad(g, y, WATER, [[0, rgb(STONE[1], 6)], [0.55, rgb(STONE[2], 2)], [1, rgb(STONE[3])]]);
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    onPlane(g, VX, DZ - u * 2 * DZ, () => {
      rockShape(g);
      g.fillStyle = body;
      g.fill();
      g.fillStyle = `rgba(8,10,18,${(0.55 - u * 0.35).toFixed(3)})`;
      g.fill();
    });
  }
  // The top: a stone seen from above, its rims wandering, lit by the moon, moss creeping in from the back left, the standing line worn.
  const back = [];
  const front = [];
  for (let k = 0; k <= 10; k++) {
    const u = k / 10;
    back.push(P(mix(x + 4, x + w - 4, u), y + Math.sin(u * Math.PI) * 1.2 + hash(k, 1) * 0.8, DZ));
    front.push(P(mix(x, x + w, u), y - Math.sin(u * Math.PI) * 0.4 + hash(k, 2) * 0.6, -DZ));
  }
  path(g, [...back, P(x + w + 2, y + 2, 0), ...front.slice().reverse(), P(x - 2, y + 2, 0)]);
  g.fillStyle = vgrad(g, back[0][1], front[0][1], [[0, rgb(STONE[1], -6)], [1, rgb(STONE[0], -8)]]);
  g.fill();
  const [bx0, by0] = P(x + 6, y, DZ - 4);
  ell(g, 'rgba(38,64,45,.8)', bx0 + 6, by0 + 2, 12, 4);
  ell(g, 'rgba(110,150,104,.3)', bx0 + 7, by0 + 1, 7, 2);
  g.strokeStyle = 'rgba(14,16,22,.4)';
  g.lineWidth = 0.5;
  g.beginPath();
  const [c0x, c0y] = P(x + w * 0.55, y, DZ - 6);
  const [c1x, c1y] = P(x + w * 0.62, y, -2);
  g.moveTo(c0x, c0y);
  g.lineTo(c1x, c1y);
  g.stroke();
  // Fallen leaves off the tree.
  for (let k = 0; k < 4; k++) {
    const [lx, ly] = P(x + 8 + hash(k, 9) * (w - 16), y, -DZ + 4 + hash(k, 8) * 24);
    ell(g, k % 2 ? 'rgba(52,80,56,.85)' : 'rgba(120,92,52,.75)', lx, ly, 1.8, 0.9, hash(k, 7) * 3);
  }
  // Its front, and the crest along the top's front edge, the rock's brightest line.
  onPlane(g, VX, -DZ, () => rockFront(g));
  const wv = wander(5531, 1, 10);
  for (let i = 0; i < front.length - 1; i++) {
    g.strokeStyle = MOONLIT((0.4 + 0.2 * wv(i * 7)).toFixed(3));
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(front[i][0], front[i][1]);
    g.lineTo(front[i + 1][0], front[i + 1][1]);
    g.stroke();
  }
}
// A stone half out of the water.
function wetStone(g, x, w, h, z = -DZ) {
  onPlane(g, VX, z, () => {
    const y = WATER;
    g.fillStyle = rgb(STONE[3], 6);
    g.beginPath();
    g.moveTo(x, y + 1);
    g.quadraticCurveTo(x + w * 0.1, y - h, x + w * 0.5, y - h);
    g.quadraticCurveTo(x + w * 0.95, y - h * 0.8, x + w, y + 1);
    g.closePath();
    g.fill();
    ell(g, 'rgba(180,188,206,.28)', x + w * 0.55, y - h * 0.75, w * 0.25, h * 0.18);
    g.fillStyle = 'rgba(6,10,14,.5)';
    g.fillRect(x, y - 2.5, w, 3.5);
  });
}

// ---------- Kalpe's bridge: granite piers, lacquer ribs, the deck, the rail at its back, the gate on it ----------
const PIERS = DECK ? [[DECK.x + 8, DECK.x + 52], [DECK.x + DECK.w - 52, DECK.x + DECK.w - 8]] : [];
const PIER_Z = 13;
// One face of a pier in the world's numbers: big granite blocks in courses on one grid (so a side and its front share every joint),
// each its own tone, a faint lit top edge, a damp band at the water with a wandering top.
function ashlar(g, x0, x1, y0, y1, seed, dark = 0) {
  const r = seeded(seed);
  g.fillStyle = rgb(STONE[2], -dark);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0, row = 0; y < y1; row++) {
    const h = 11 + (row % 3) * 2;
    for (let x = x0 - (row % 2) * 11; x < x1; ) {
      const bw = 16 + r() * 12;
      const a = Math.max(x0, x);
      const b = Math.min(x1, x + bw);
      if (b - a > 1) {
        g.fillStyle = rgb(STONE[1], (r() - 0.5) * 16 - dark);
        g.fillRect(a + 0.5, y + 0.5, b - a - 1, Math.min(h, y1 - y) - 1);
        g.fillStyle = `rgba(220,226,240,${(0.1 + r() * 0.08).toFixed(3)})`;
        g.fillRect(a + 0.5, y + 0.5, b - a - 1, 0.8);
        g.fillStyle = 'rgba(10,12,18,.25)';
        g.fillRect(a + 0.5, y + Math.min(h, y1 - y) - 1.6, b - a - 1, 1.1);
      }
      x += bw;
    }
    y += h;
  }
  const wl = wander(seed + 7, 2.2, 7);
  path(g, [...Array.from({ length: Math.ceil((x1 - x0) / 3) + 1 }, (_, i) => [x0 + i * 3, y1 - 11 + wl(x0 + i * 3)]), [x1, y1], [x0, y1]]);
  g.fillStyle = 'rgba(14,22,22,.55)';
  g.fill();
}
function pier(g, [x0, x1], i) {
  const top = DECK.y + 9;
  const out = [[x0, top], [x1, top], [x1 + 3, WATER], [x0 - 3, WATER]];
  // The side facing the middle: the same courses carried round, in shade.
  for (const f of sides(VX, out, PIER_Z)) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    g.save();
    path(g, f.q);
    g.clip();
    // The front's stone carried round, in shade; each course a joint from the front edge straight back to the back edge, at the
    // front's own course heights (same rows as ashlar's), so the courses meet at the corner.
    const [q0, q1, q2, q3] = f.q;
    const [tp, bt, bkT, bkB] = q0[1] < q1[1] ? [q0, q1, q3, q2] : [q1, q0, q2, q3];
    path(g, f.q);
    g.fillStyle = vgrad(g, tp[1], bt[1], [[0, rgb(STONE[1], -20)], [1, rgb(STONE[2], -26)]]);
    g.fill();
    const H = WATER - top;
    const along = (u) => [mix(tp[0], bt[0], u), mix(tp[1], bt[1], u), mix(bkT[0], bkB[0], u), mix(bkT[1], bkB[1], u)];
    for (let y = 0, row = 0; y < H - 2; row++) {
      y += 11 + (row % 3) * 2;
      const [fx, fy, kx, ky] = along(Math.min(1, y / H));
      g.strokeStyle = 'rgba(8,10,16,.4)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(fx, fy - 1);
      g.lineTo(kx, ky - 1);
      g.stroke();
      g.strokeStyle = 'rgba(200,208,226,.06)';
      g.beginPath();
      g.moveTo(fx, fy);
      g.lineTo(kx, ky);
      g.stroke();
      // One upright joint half way back on every other course.
      if (row % 2) {
        const [fx0, fy0, kx0, ky0] = along(Math.max(0, (y - 11 - (row % 3) * 2) / H));
        g.strokeStyle = 'rgba(8,10,16,.35)';
        g.beginPath();
        g.moveTo(mix(fx0, kx0, 0.5), mix(fy0, ky0, 0.5));
        g.lineTo(mix(fx, kx, 0.5), mix(fy, ky, 0.5) - 1);
        g.stroke();
      }
    }
    // Damp at the foot, as on the front.
    const [lx, ly, lkx, lky] = along(1 - 11 / H);
    path(g, [[lx, ly], [lkx, lky], bkB, bt]);
    g.fillStyle = 'rgba(14,22,22,.55)';
    g.fill();
    g.restore();
  }
  onPlane(g, VX, -PIER_Z, () => {
    g.save();
    path(g, out);
    g.clip();
    ashlar(g, x0 - 4, x1 + 4, top, WATER, 6101 + i);
    // The moon on the pier's left edge; its shade toward the arch.
    g.fillStyle = vgrad(g, top, WATER, [[0, 'rgba(6,8,16,.42)'], [1, 'rgba(6,8,16,.1)']]);
    g.fillRect(x0 - 4, top, x1 - x0 + 8, 14);
    g.restore();
    g.fillStyle = 'rgba(210,218,236,.22)';
    g.fillRect(x0 - 0.5, top + 10, 1, WATER - top - 20);
  });
}
// The arch rib from pier to pier (it springs from stone corbels in the piers' faces), struts up to the deck, its gilt worn in places.
const ribY = (x) => {
  const [a, b] = [PIERS[0][1], PIERS[1][0]];
  const u = (x - a) / (b - a);
  return 486 - Math.sin(clamp01(u) * Math.PI) * 50;
};
function rib(g, dark) {
  const [a, b] = [PIERS[0][1] - 4, PIERS[1][0] + 4];
  const top = DECK.y + 9;
  for (let x = a + 30, k = 0; x < b - 24; x += 25 + (k++ % 2) * 3) timber(g, x, top, x, ribY(x) - 3, 4.2, WOOD, 61);
  g.lineCap = 'round';
  g.beginPath();
  for (let x = a; x <= b; x += 4) g.lineTo(x, ribY(x));
  g.strokeStyle = LACQ[3];
  g.lineWidth = 11;
  g.stroke();
  g.strokeStyle = LACQ[1];
  g.lineWidth = 8;
  g.stroke();
  g.strokeStyle = LACQ[0];
  g.lineWidth = 3;
  g.beginPath();
  for (let x = a; x <= b; x += 4) g.lineTo(x, ribY(x) - 2.4);
  g.stroke();
  // The gilt along its crown: segments, worn through here and there.
  const wv = wander(dark ? 71 : 72, 1, 16);
  for (let x = a + 4; x < b - 4; x += 4) {
    const s = wv(x);
    if (s < -0.35) continue;
    g.strokeStyle = s > 0.4 ? GILT_LIT : GILT;
    g.globalAlpha = 0.55 + 0.3 * s;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, ribY(x) - 3.8);
    g.lineTo(x + 4, ribY(x + 4) - 3.8);
    g.stroke();
  }
  g.globalAlpha = 1;
  // The corbels: a dressed block out of each pier, the rib's end bedded on it under an iron shoe, its shade down the pier.
  for (const [cx, d] of [[PIERS[0][1], 1], [PIERS[1][0], -1]]) {
    const x0 = d > 0 ? cx : cx - 14;
    fillPts(g, [[x0, 492], [x0 + 14, 492], [x0 + (d > 0 ? 4 : 10), 500], [d > 0 ? x0 : x0 + 14, 500]], 'rgba(6,8,16,.35)');
    g.fillStyle = rgb(STONE[2]);
    g.fillRect(x0, 480, 14, 12);
    g.fillStyle = rgb(STONE[0], -20);
    g.fillRect(x0, 480, 14, 1.6);
    g.fillStyle = IRON[2];
    g.fillRect(d > 0 ? x0 + 1 : x0 + 4, 474, 9, 7);
    bolt(g, d > 0 ? x0 + 5.5 : x0 + 8.5, 477.5, 0.9);
  }
}
function railBack(g) {
  const x0 = DECK.x + 2;
  const x1 = DECK.x + DECK.w - 2;
  const y = DECK.y;
  const n = 8;
  const xs = Array.from({ length: n + 1 }, (_, k) => x0 + 4 + (k * (x1 - x0 - 8)) / n);
  for (const [ry, th] of [[33, 4.4], [17, 3]]) timber(g, x0, y - ry, x1, y - ry, th, [[120, 92, 70], [58, 40, 28], [30, 20, 14], [10, 6, 4]], 81 + ry);
  xs.forEach((x, k) => {
    timber(g, x, y, x, y - 34, 5.5, [[110, 84, 62], [52, 36, 26], [26, 18, 12], [8, 5, 3]], 90 + k);
    if (k === 0 || k === n || k === n / 2) {
      g.fillStyle = GILT;
      g.beginPath();
      g.moveTo(x - 3.6, y - 34);
      g.quadraticCurveTo(x - 3.6, y - 40, x, y - 43);
      g.quadraticCurveTo(x + 3.6, y - 40, x + 3.6, y - 34);
      g.closePath();
      g.fill();
      g.fillStyle = GILT_LIT;
      g.fillRect(x - 2.4, y - 38, 1, 3);
      g.fillStyle = '#7a5a22';
      g.fillRect(x - 3.8, y - 35, 7.6, 1.6);
    }
  });
  // Two names cut into the top rail (Nov 8, his: too small to read), near the middle.
  g.strokeStyle = 'rgba(14,8,4,.6)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const nx = 470 + k * 3.2;
    g.moveTo(nx, y - 34);
    g.lineTo(nx + 1.4, y - 32);
  }
  g.stroke();
}
// Their banner on a pole at each end of the bridge, the cloth toward the gate: black, their crest in gold, a gold hem. No red.
function banner(g, x, foot, f) {
  const top = foot - 92;
  timber(g, x, foot, x, top, 3.4, [[120, 92, 70], [58, 40, 28], [30, 20, 14], [10, 6, 4]], 99);
  ell(g, GILT, x, top - 2, 2.2, 2.6);
  timber(g, x, top + 6, x + f * 18, top + 6, 2.2, [[120, 92, 70], [58, 40, 28], [30, 20, 14], [10, 6, 4]], 98);
  const cx0 = Math.min(x + f * 2, x + f * 18);
  const cw = 16;
  const ct = top + 7;
  const cb = top + 66;
  g.fillStyle = '#0c0a0c';
  g.beginPath();
  g.moveTo(cx0, ct);
  g.lineTo(cx0 + cw, ct);
  g.quadraticCurveTo(cx0 + cw + f * 1.2, (ct + cb) / 2, cx0 + cw, cb);
  g.lineTo(cx0 + cw / 2, cb - 4);
  g.lineTo(cx0, cb);
  g.quadraticCurveTo(cx0 + f * 1.2, (ct + cb) / 2, cx0, ct);
  g.fill();
  // Two soft folds, the moon on the one facing it.
  g.fillStyle = 'rgba(160,170,200,.1)';
  g.fillRect(cx0 + cw * 0.18, ct, cw * 0.18, cb - ct - 6);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(cx0 + cw * 0.62, ct, cw * 0.16, cb - ct - 6);
  g.fillStyle = '#7a5a22';
  g.fillRect(cx0, ct, cw, 2);
  clanCrest(g, cx0 + cw / 2, ct + 15, 5, '#d0aa58', '#0c0a0c');
  for (const dy of [32, 44]) {
    g.fillStyle = 'rgba(201,162,74,.55)';
    g.save();
    g.translate(cx0 + cw / 2, ct + dy);
    g.rotate(Math.PI / 4);
    g.fillRect(-1.6, -1.6, 3.2, 3.2);
    g.restore();
  }
}
// The gate on the deck: two round lacquer posts on stone bases at the deck's back half, a tie beam with their crest on a plaque, and a
// low tiled roof whose ridge is the floor you stand on (the brightest line), the eaves turning up at the corners, a lantern at each.
const GATE_Z = 7;
function gatePosts(g) {
  const { x, y, w } = GATE;
  const foot = DECK.y;
  const xs = [x + 12, x + w - 12];
  onPlane(g, VX, GATE_Z, () => {
    // The beam under the roof and the tie beam, through the posts and out past them.
    timber(g, x + 2, y + 10, x + w - 2, y + 10, 5, [[96, 70, 52], [46, 32, 24], [24, 16, 12], [8, 5, 3]], 111);
    timber(g, x + 4, y + 34, x + w - 4, y + 34, 5.5, [[96, 70, 52], [46, 32, 24], [24, 16, 12], [8, 5, 3]], 112);
    for (const ex of [x + 2, x + w - 6]) {
      g.fillStyle = GILT;
      g.fillRect(ex, y + 31.3, 4, 5.4);
    }
    for (const px of xs) {
      g.fillStyle = rgb(STONE[2]);
      g.fillRect(px - 7, foot - 6, 14, 6);
      g.fillStyle = rgb(STONE[0], -16);
      g.fillRect(px - 7, foot - 6, 14, 1.2);
      const post = g.createLinearGradient(px - 4, 0, px + 4, 0);
      post.addColorStop(0, '#5a4230');
      post.addColorStop(0.3, '#2e2017');
      post.addColorStop(1, '#0c0705');
      g.fillStyle = '#060403';
      g.fillRect(px - 4.4, y + 7, 8.8, foot - 6 - y - 7);
      g.fillStyle = post;
      g.fillRect(px - 3.8, y + 7, 7.6, foot - 6 - y - 7);
      for (const cy of [y + 12, foot - 11]) {
        g.fillStyle = '#7a5a22';
        g.fillRect(px - 4.4, cy, 8.8, 3);
        g.fillStyle = GILT;
        g.fillRect(px - 4.4, cy, 6.4, 2.2);
      }
    }
    // The plaque with their crest.
    const pcx = x + w / 2;
    g.fillStyle = '#080504';
    g.fillRect(pcx - 13, y + 13, 26, 18);
    g.fillStyle = LACQ[1];
    g.fillRect(pcx - 12, y + 14, 24, 16);
    g.strokeStyle = GILT;
    g.lineWidth = 0.8;
    g.strokeRect(pcx - 10.5, y + 15.5, 21, 13);
    clanCrest(g, pcx, y + 22, 4.6, '#d6b060', LACQ[1]);
    // Its shade on the deck behind them.
    g.fillStyle = 'rgba(4,6,12,.3)';
    g.fillRect(x + 4, foot - 2, w - 8, 3);
  });
}
function gateRoof(g) {
  const { x, y, w } = GATE;
  const x0 = x - 3;
  const x1 = x + w + 3;
  const lift = (u) => 3.5 * Math.pow(Math.abs(u * 2 - 1), 3);
  const eave = (u, z) => P(mix(x0 - 3, x1 + 3, u), y + 8 - lift(u), z);
  // The back slope, seen thin over the ridge.
  path(g, [P(x0, y + 2, 0), P(x1, y + 2, 0), ...Array.from({ length: 13 }, (_, k) => eave(1 - k / 12, DZ + 3))]);
  g.fillStyle = '#272c37';
  g.fill();
  // The front slope: tile rolls running down it, lit on the moon's side, the channels dark between; the eave curling up at the corners.
  const front = Array.from({ length: 13 }, (_, k) => eave(k / 12, -DZ - 3));
  path(g, [P(x0, y + 2, 0), P(x1, y + 2, 0), ...front.slice().reverse()]);
  g.fillStyle = vgrad(g, y, y + 22, [[0, '#4a5262'], [1, '#2c323e']]);
  g.fill();
  g.save();
  path(g, [P(x0, y + 2, 0), P(x1, y + 2, 0), ...front.slice().reverse()]);
  g.clip();
  for (let xx = x0 + 3; xx < x1 - 1; xx += 6.2) {
    const u = (xx - x0) / (x1 - x0);
    const [ax, ay] = P(xx, y + 2, 0);
    const [bx, by] = eave(u, -DZ - 3);
    g.lineCap = 'butt';
    g.strokeStyle = 'rgba(8,10,16,.55)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(ax + 3.1, ay);
    g.lineTo(bx + 3.1 + (bx - ax) * 0.06, by);
    g.stroke();
    g.strokeStyle = '#6b7487';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ax - 0.4, ay);
    g.lineTo(bx - 0.4, by);
    g.stroke();
    g.strokeStyle = 'rgba(200,210,232,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(ax - 1, ay);
    g.lineTo(bx - 1, by);
    g.stroke();
  }
  g.restore();
  // The eave: a lacquer fascia under the tile ends, gilt at the corners, the soffit's shade under it.
  const under = front.map(([ex, ey]) => [ex, ey + 4]);
  path(g, [...front, ...under.slice().reverse()]);
  g.fillStyle = LACQ[2];
  g.fill();
  front.forEach(([ex, ey], k) => {
    if (k === 0 || k === front.length - 1) return;
    ell(g, '#3a414f', ex, ey + 0.6, 2.1, 1.7);
    ell(g, 'rgba(190,200,224,.3)', ex - 0.6, ey, 0.9, 0.7);
  });
  for (const k of [0, front.length - 1]) {
    const [ex, ey] = front[k];
    ell(g, GILT, ex, ey + 1.5, 2.6, 2.8);
    ell(g, GILT_LIT, ex - 0.7, ey + 0.8, 1, 1);
  }
  // The ridge you stand on: a cream mortar cap over a dark tile course, its top crest the brightest line in the middle of the picture.
  const [r0x, r0y] = P(x0 - 1, y, 0);
  const [r1x] = P(x1 + 1, y, 0);
  g.fillStyle = '#20242d';
  g.fillRect(r0x, r0y + 1.6, r1x - r0x, 3);
  g.fillStyle = '#b9b2a0';
  g.fillRect(r0x, r0y, r1x - r0x, 2);
  const wv = wander(1205, 1, 12);
  for (let xx = r0x; xx < r1x; xx += 3) {
    g.fillStyle = `rgba(255,250,232,${(0.5 + 0.25 * wv(xx)).toFixed(3)})`;
    g.fillRect(xx, r0y, 3.1, 0.9);
  }
  // An end tile standing up at each end of the ridge, a small gold disc on it.
  for (const ex of [r0x - 1, r1x + 1]) {
    g.fillStyle = '#1c2029';
    g.beginPath();
    g.moveTo(ex - 4, r0y + 4.5);
    g.lineTo(ex - 3.5, r0y - 5);
    g.quadraticCurveTo(ex, r0y - 9, ex + 3.5, r0y - 5);
    g.lineTo(ex + 4, r0y + 4.5);
    g.closePath();
    g.fill();
    ell(g, GILT, ex, r0y - 1.6, 1.7, 1.7);
    g.fillStyle = 'rgba(200,210,232,.3)';
    g.fillRect(ex - 3.3, r0y - 4, 0.8, 7);
  }
}
export const GATE_LAMPS = GATE ? [{ x: GATE.x + 4, y: GATE.y + 13, s: 3.8 }, { x: GATE.x + GATE.w - 4, y: GATE.y + 13, s: 3.8 }] : [];
const gateLampAt = (l) => P(l.x, l.y + l.s * 1.6, -DZ - 1);

// ---------- Lanterns: paper chochin glowing from inside, black lacquer caps, a cord, a gold hook ----------
function chochin(g, x, y, s) {
  g.strokeStyle = '#120c06';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + 4);
  g.stroke();
  const cy = y + 4 + s * 1.3;
  const body = g.createRadialGradient(x - s * 0.15, cy - s * 0.1, s * 0.1, x, cy, s * 1.3);
  body.addColorStop(0, '#fff6d6');
  body.addColorStop(0.45, '#ffd27e');
  body.addColorStop(0.85, '#e8913c');
  body.addColorStop(1, '#a8541e');
  ell(g, 'rgba(40,20,8,.9)', x, cy, s + 0.5, s * 1.25 + 0.5);
  ell(g, body, x, cy, s, s * 1.25);
  // Ribs: curved, following the round of the paper.
  g.strokeStyle = 'rgba(150,72,22,.45)';
  g.lineWidth = 0.5;
  for (let k = -3; k <= 3; k++) {
    const v = k / 3.6;
    const half = s * Math.sqrt(1 - v * v);
    const yy = cy + v * s * 1.25;
    g.beginPath();
    g.moveTo(x - half, yy);
    g.quadraticCurveTo(x, yy + s * 0.12, x + half, yy);
    g.stroke();
  }
  g.fillStyle = '#140b06';
  g.fillRect(x - s * 0.62, cy - s * 1.38, s * 1.24, s * 0.34);
  g.fillRect(x - s * 0.62, cy + s * 1.06, s * 1.24, s * 0.34);
  g.fillStyle = 'rgba(201,162,74,.8)';
  g.fillRect(x - s * 0.62, cy - s * 1.38, s * 1.24, s * 0.1);
  g.strokeStyle = '#7a5a22';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(x, cy + s * 1.4);
  g.lineTo(x, cy + s * 2.2);
  g.stroke();
}
const lanternSprite = (k, s) =>
  sprite(`eaves2-lantern${k}${s}`, [-16, -2, 32, s * 6 + 8], (g) => {
    if (k !== 'twin') return chochin(g, 0, 0, s);
    g.strokeStyle = '#120c06';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 3);
    g.moveTo(-s - 1, 3);
    g.quadraticCurveTo(0, 4.4, s + 1, 3);
    g.stroke();
    chochin(g, -s - 1, 3, s);
    chochin(g, s + 1, 3, s);
    ell(g, GILT, 0, 3.4, 1.5, 1.5);
  });
export function lantern(g, { x, y, s, k }) {
  stamp(g, lanternSprite(k ?? 'one', s), x, y);
}

// ---------- The crane (Dec 15 rebuild): real squared timbers in 3D, Japanese joinery, iron, hemp; its light painted in ----------
// Adrian, Dec 15: "Crane looks so bad, research for some cranes ... more realistic, more good textures and 3dness", still wooden.
// What real timber cranes and timber frames have that the old one lacked is in docs/2.5d.md ("Area 17's crane"). In short: heavy
// posts on stone footings, every member a box you see two or three faces of (`box`: the faces the camera can see, each lit by its
// own normal), wood that reads as wood (grain that wanders round knots, drying checks, end grain with rings on every cut end,
// silvered tops, damp feet), joints you can believe (nuki through-ties with their wedges, lapped braces with pegs, iron straps and
// staples with rust under them), a jib built as two timber trusses with iron tie rods, a stone-filled crib for counterweight, a real
// windlass with handspikes, a pulley block and hook. Mae's escape (rescue.js) draws these same parts, so their boxes and EAVES_CRANE
// are unchanged.
const CAM = [VX, VY, -FOC];
const LDIR = (() => {
  const v = [-0.46, -0.7, -0.55];
  const l = Math.hypot(...v);
  return v.map((k) => k / l);
})();
// Weathered sugi in moonlight: [lit, body, shade, dark edge], the cut ends warmer; the decks' and crates' boards a touch fresher.
const AGED = { lit: [150, 136, 116], body: [94, 80, 66], shade: [46, 40, 36], dark: [18, 15, 13], end: [160, 126, 90] };
const FRESH = { lit: [166, 136, 100], body: [108, 84, 60], shade: [54, 42, 32], dark: [20, 14, 10], end: [176, 138, 94] };
const RUST = 'rgba(112,58,28,';
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const P3 = (p) => P(p[0], p[1], p[2]);
const tone = (pal, f) => {
  const [a, b, k] = f < 0.5 ? [pal.shade, pal.body, f / 0.5] : [pal.body, pal.lit, (f - 0.5) / 0.5];
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
};
const litOf = (n) => clamp01(0.12 + 0.88 * Math.max(0, dot3(n, LDIR)));
// A face's points: u along it, v across, both 0 to 1, on the screen quad q (start v0, end v0, end v1, start v1).
const faceMap = (q) => (u, v) => [mix(mix(q[0][0], q[1][0], u), mix(q[3][0], q[2][0], u), v), mix(mix(q[0][1], q[1][1], u), mix(q[3][1], q[2][1], u), v)];
function polyUV(g, M, pts, c) {
  g.beginPath();
  pts.forEach(([u, v], i) => {
    const [x, y] = M(u, v);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.closePath();
  g.fillStyle = c;
  g.fill();
}
function lineUV(g, M, pts, c, w) {
  g.beginPath();
  pts.forEach(([u, v], i) => {
    const [x, y] = M(u, v);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
const ovalUV = (u0, v0, ru, rv, n = 14) => Array.from({ length: n }, (_, i) => [u0 + Math.cos((i / n) * TAU) * ru, v0 + Math.sin((i / n) * TAU) * rv]);
// The long face of a timber: L long and W wide (world units), lit f. Painted shapes only: weathering in long soft patches, grain in a few
// long lines that wander and part round a knot, a drying check or two on wide faces, worn arrises, the end in the water damp.
function grainFace(g, q, L, W, f, pal, seed, o = {}) {
  const M = faceMap(q);
  const r = seeded(seed);
  const base = tone(pal, f);
  fillPts(g, q, rgb(base));
  g.save();
  path(g, q);
  g.clip();
  // Weathering: silver where the weather beats, darker runs where water sits.
  const np = Math.max(1, Math.round(L / 34));
  for (let i = 0; i < np; i++) {
    const lit = r() < 0.55;
    polyUV(g, M, ovalUV(r(), 0.25 + r() * 0.5, (8 + r() * 22) / L, 0.25 + r() * 0.3), lit ? `rgba(214,214,206,${(0.05 + r() * 0.07).toFixed(3)})` : `rgba(16,11,8,${(0.08 + r() * 0.1).toFixed(3)})`);
  }
  // A knot (or none), the grain parting round it.
  const knot = L > 26 && W > 3.5 && r() < Math.min(0.85, L / 90) ? { u: 0.18 + r() * 0.64, v: 0.3 + r() * 0.4, s: 0.9 + r() * 1.1 } : null;
  const n = Math.max(2, Math.min(7, Math.round(W / 1.7)));
  for (let i = 0; i < n; i++) {
    const v0 = (i + 0.3 + r() * 0.4) / n;
    const amp = (0.02 + r() * 0.05) * (W > 6 ? 1 : 0.6);
    const lam = 16 + r() * 40;
    const ph = r() * TAU;
    let u = r() * 0.15;
    while (u < 0.98) {
      const u1 = Math.min(1, u + (18 + r() * 60) / L);
      const pts = [];
      for (let s = u; s <= u1 + 1e-6; s += Math.max(0.01, 2.5 / L)) {
        let v = v0 + amp * Math.sin((s * L) / lam + ph);
        if (knot) {
          const d = (s - knot.u) * L;
          const push = (knot.s * 2.4) / W;
          v += Math.sign(v - knot.v || 1) * push * Math.exp(-((d / (knot.s * 4)) ** 2));
        }
        pts.push([s, v]);
      }
      lineUV(g, M, pts, rgb(pal.dark, 0, 0.22 + r() * 0.16), 0.32 + r() * 0.22);
      u = u1 + (4 + r() * 14) / L;
    }
  }
  if (knot) {
    const ku = (knot.s * 1.5) / L;
    const kv = (knot.s * 0.85) / W;
    polyUV(g, M, ovalUV(knot.u, knot.v, ku * 1.7, kv * 1.6), rgb(pal.dark, 30, 0.28));
    polyUV(g, M, ovalUV(knot.u, knot.v, ku, kv), rgb(pal.dark, 6, 0.85));
    polyUV(g, M, ovalUV(knot.u - ku * 0.25, knot.v - kv * 0.25, ku * 0.4, kv * 0.4), rgb(pal.end, -40, 0.5));
  }
  // Drying checks: thin dark splits along the grain, a lit lip on their light side.
  if (W >= 6 && L > 24) {
    const nc = 1 + (r() < 0.45 ? 1 : 0);
    for (let k = 0; k < nc; k++) {
      const ua = r() * 0.5;
      const ub = Math.min(0.97, ua + 0.2 + r() * 0.4);
      const vc = 0.32 + r() * 0.36;
      const w = (0.45 + r() * 0.5) / W;
      const top = [];
      const bot = [];
      for (let s = 0; s <= 1.0001; s += 0.1) {
        const u = mix(ua, ub, s);
        const v = vc + Math.sin(s * 5 + k) * 0.03;
        const h = w * Math.sin(s * Math.PI) ** 0.7;
        top.push([u, v - h]);
        bot.push([u, v + h]);
      }
      polyUV(g, M, [...top, ...bot.reverse()], 'rgba(10,7,5,.8)');
      lineUV(g, M, top.map(([u, v]) => [u, v - 0.6 / W]), rgb(pal.lit, 10, 0.3), 0.3);
    }
  }
  // The damp end (in or near the water).
  if (o.wet != null) {
    const u0 = o.wet;
    const dir = u0 < 0.5 ? 1 : -1;
    for (let k = 0; k < 4; k++) polyUV(g, M, [[u0, 0], [u0 + dir * (0.05 + k * 0.05), 0], [u0 + dir * (0.05 + k * 0.05), 1], [u0, 1]], 'rgba(10,14,16,.16)');
  }
  // The arrises: worn soft, a lit line on the edge toward the moon, a dark one on the other.
  const e0 = M(0.5, 0);
  const e1 = M(0.5, 1);
  const lightFirst = (e0[0] - e1[0]) * -0.55 + (e0[1] - e1[1]) * -0.83 > 0;
  const lv = lightFirst ? 0 : 1;
  lineUV(g, M, [[0, lv ? 1 - 0.5 / W : 0.5 / W], [1, lv ? 1 - 0.5 / W : 0.5 / W]], rgb(pal.lit, 20, 0.32 * (0.4 + f)), 0.45);
  polyUV(g, M, [[0, 1 - lv], [1, 1 - lv], [1, Math.abs(1 - lv - 1.4 / W)], [0, Math.abs(1 - lv - 1.4 / W)]], 'rgba(8,6,4,.22)');
  g.restore();
  g.strokeStyle = rgb(pal.dark, 0, 0.65);
  g.lineWidth = 0.35;
  path(g, q);
  g.stroke();
  return M;
}
// A cut end: warmer, growth rings round the pith (often off the face: the timber was sawn from part of a log), one radial check.
function endGrain(g, q, f, pal, seed) {
  const M = faceMap(q);
  const r = seeded(seed);
  fillPts(g, q, rgb(tone({ lit: pal.end, body: add3(pal.end, [-40, -36, -30]), shade: add3(pal.end, [-90, -80, -66]) }, f)));
  g.save();
  path(g, q);
  g.clip();
  const pu = 0.2 + r() * 0.6;
  const pv = r() < 0.5 ? 0.3 + r() * 0.4 : r() < 0.5 ? -0.3 : 1.3;
  for (let k = 1; k <= 6; k++) lineUV(g, M, [...ovalUV(pu, pv, k * 0.17, k * 0.17, 20), ovalUV(pu, pv, k * 0.17, k * 0.17, 20)[0]], rgb(pal.dark, 30, 0.22), 0.3);
  const a = r() * TAU;
  lineUV(g, M, [[pu, pv], [pu + Math.cos(a) * 0.9, pv + Math.sin(a) * 0.9]], 'rgba(10,7,5,.6)', 0.4);
  // Saw-cut ends darken at the rim (weather gets in there first).
  polyUV(g, M, [[0, 0], [1, 0], [1, 0.12], [0, 0.12]], 'rgba(12,9,6,.25)');
  polyUV(g, M, [[0, 0.88], [1, 0.88], [1, 1], [0, 1]], 'rgba(12,9,6,.25)');
  g.restore();
  g.strokeStyle = rgb(pal.dark, 0, 0.7);
  g.lineWidth = 0.35;
  path(g, q);
  g.stroke();
}
// A squared timber as a box: from s to e (3D), half sizes h1 along e1 and h2 along e2. Draws the faces the camera sees, farthest first.
// o.straps: iron bands at these distances from s (world units); o.pegs: peg heads on the front at these distances; o.wet: the damp end.
function box(g, s, e, e1, h1, e2, h2, pal = AGED, seed = 1, o = {}) {
  const d = [e[0] - s[0], e[1] - s[1], e[2] - s[2]];
  const L = Math.hypot(...d) || 1;
  const dir = d.map((k) => k / L);
  const C = (p, a, b) => add3(add3(p, e1, a * h1), e2, b * h2);
  const faces = [];
  for (const sg of [-1, 1]) {
    faces.push({ n: e1.map((k) => k * sg), pts: [C(s, sg, -1), C(e, sg, -1), C(e, sg, 1), C(s, sg, 1)], W: 2 * h2, long: true });
    faces.push({ n: e2.map((k) => k * sg), pts: [C(s, -1, sg), C(e, -1, sg), C(e, 1, sg), C(s, 1, sg)], W: 2 * h1, long: true });
  }
  faces.push({ n: dir.map((k) => -k), pts: [C(s, -1, -1), C(s, 1, -1), C(s, 1, 1), C(s, -1, 1)], end: 0 });
  faces.push({ n: dir, pts: [C(e, -1, -1), C(e, 1, -1), C(e, 1, 1), C(e, -1, 1)], end: 1 });
  const seen = [];
  for (const fc of faces) {
    const c = fc.pts.reduce((a, p) => add3(a, p, 0.25), [0, 0, 0]);
    if (dot3(fc.n, [CAM[0] - c[0], CAM[1] - c[1], CAM[2] - c[2]]) <= 0) continue;
    fc.z = c[2] - Math.abs(c[1] - CAM[1]) * 0.001;
    seen.push(fc);
  }
  seen.sort((a, b) => b.z - a.z);
  let k = 0;
  for (const fc of seen) {
    const q = fc.pts.map(P3);
    const f = litOf(fc.n) + (o.lift ?? 0);
    if (fc.end != null) {
      if (!o.noEnds || !o.noEnds.includes(fc.end)) endGrain(g, q, f, pal, seed + 17 * k++);
      else fillPts(g, q, rgb(tone(pal, f), -10));
      continue;
    }
    const M = grainFace(g, q, L, fc.W, f, pal, seed + 31 * k++, { wet: o.wet });
    for (const at of o.straps ?? []) strapUV(g, M, at / L, 3.2 / L, fc.W, f);
    if (fc.n[2] < -0.9) for (const at of o.pegs ?? []) pegUV(g, M, at / L, 0.5, 1.5 / L, 1.5 / fc.W);
  }
}
// The same box along x-y at depth z (a post, a brace, a beam): w across in its plane, t deep.
function member(g, ax, ay, bx, by, z, w, t, pal, seed, o) {
  const L = Math.hypot(bx - ax, by - ay) || 1;
  box(g, [ax, ay, z], [bx, by, z], [-(by - ay) / L, (bx - ax) / L, 0], w / 2, [0, 0, 1], t / 2, pal, seed, o);
}
// A tie running back in depth at (x, y), from z0 to z1: h tall, w wide.
function depthTie(g, x, y, z0, z1, h, w, pal, seed, o) {
  box(g, [x, y, z0], [x, y, z1], [0, 1, 0], h / 2, [1, 0, 0], w / 2, pal, seed, o);
}
// An iron band round a timber at u (0 to 1): its face, a lit upper edge, two clench nails, rust run down under it.
function strapUV(g, M, u, du, W, f) {
  polyUV(g, M, [[u + du * 0.5, 0.04], [u + du * 1.9, 0.1], [u + du * 1.6, 0.96], [u + du * 0.5, 0.96]], RUST + '.16)');
  polyUV(g, M, [[u - du / 2, -0.04], [u + du / 2, -0.04], [u + du / 2, 1.04], [u - du / 2, 1.04]], `rgb(${Math.round(30 + f * 34)},${Math.round(31 + f * 34)},${Math.round(36 + f * 38)})`);
  lineUV(g, M, [[u - du / 2, 0], [u - du / 2, 1]], `rgba(190,196,210,${(0.12 + f * 0.25).toFixed(3)})`, 0.35);
  lineUV(g, M, [[u + du / 2, 0], [u + du / 2, 1]], 'rgba(0,0,0,.55)', 0.35);
  if (W > 3) for (const v of [0.28, 0.72]) {
    const [x, y] = M(u, v);
    ell(g, '#0d0e11', x, y, 0.75, 0.75);
    ell(g, `rgba(170,176,190,${(0.2 + f * 0.3).toFixed(3)})`, x - 0.22, y - 0.22, 0.3, 0.3);
  }
}
// A peg (komisen) driven through a joint: its end grain flush with the face, a shadow ring.
function pegUV(g, M, u, v, du, dv) {
  polyUV(g, M, [[u - du * 0.7, v - dv * 0.6], [u + du * 0.7, v - dv * 0.6], [u + du * 0.7, v + dv * 0.6], [u - du * 0.7, v + dv * 0.6]], 'rgba(10,7,4,.7)');
  polyUV(g, M, [[u - du * 0.5, v - dv * 0.45], [u + du * 0.5, v - dv * 0.45], [u + du * 0.5, v + dv * 0.45], [u - du * 0.5, v + dv * 0.45]], rgb(AGED.end, -24));
}
// An iron staple (kasugai) across a joint on a front face, at world points a and b.
function staple(g, a, b, f = 0.6) {
  const [ax, ay] = a;
  const [bx, by] = b;
  const L = Math.hypot(bx - ax, by - ay) || 1;
  const nx = (-(by - ay) / L) * 0.9;
  const ny = ((bx - ax) / L) * 0.9;
  fillPts(g, [[ax + nx, ay + ny + 0.4], [bx + nx, by + ny + 0.4], [bx + nx, by + ny + 3.6], [ax + nx, ay + ny + 3.6]], RUST + '.2)');
  fillPts(g, [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], '#17181c');
  g.strokeStyle = `rgba(180,186,200,${(0.15 + f * 0.25).toFixed(3)})`;
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(ax + nx, ay + ny);
  g.lineTo(bx + nx, by + ny);
  g.stroke();
  for (const [x, y] of [a, b]) ell(g, '#0b0c0e', x, y, 1.1, 1.1);
}
// A bolt with its square washer plate, lit on the moon's side.
function boltPlate(g, x, y, s = 1.6) {
  g.fillStyle = '#121317';
  g.fillRect(x - s * 1.5, y - s * 1.5, s * 3, s * 3);
  g.fillStyle = 'rgba(160,166,180,.22)';
  g.fillRect(x - s * 1.5, y - s * 1.5, s * 3, s * 0.5);
  ell(g, '#08090b', x, y, s * 0.95, s * 0.95);
  ell(g, '#3a3c44', x - s * 0.15, y - s * 0.15, s * 0.65, s * 0.65);
  ell(g, 'rgba(200,206,220,.35)', x - s * 0.35, y - s * 0.35, s * 0.25, s * 0.25);
}

// A plane of the picture painted into its own layer and washed with the night (a frame behind another reads as further off).
function planeLayer(g, z, fn, wash, [bx0, by0, bx1, by1]) {
  const m = g.getTransform();
  const dx = Math.floor(m.a * bx0 + m.e);
  const dy = Math.floor(m.d * by0 + m.f);
  const L = canvas(m.a * (bx1 - bx0) + 2, m.d * (by1 - by0) + 2);
  const lg = L.getContext('2d');
  lg.setTransform(m.a, 0, 0, m.d, m.e - dx, m.f - dy);
  onPlane(lg, VX, z, () => fn(lg));
  if (wash) {
    lg.setTransform(1, 0, 0, 1, 0, 0);
    lg.globalCompositeOperation = 'source-atop';
    lg.fillStyle = wash;
    lg.fillRect(0, 0, L.width, L.height);
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, dx, dy);
  g.restore();
}
// ---------- The tower ----------
const FOOT0 = WATER + 22;
const legL = (y) => mix(DECKS[0].x + 16, C.cx - 12, (FOOT0 - y) / (FOOT0 - C.mastTop));
const legR = (y) => mix(DECKS[0].x + DECKS[0].w - 16, C.cx + 12, (FOOT0 - y) / (FOOT0 - C.mastTop));
// Frames: the front posts' middle at z -8, the back ones' at +8 (inside the decks' fronts at -DZ, so the decks pass in front of them).
const ZF = -8;
const ZB = 8;
const POST_W = 12;
const POST_T = 9;
const FOOT_Y = WATER - 11;
// A footing (soseki): a field stone standing out of the pond, rounded by the water, its top dressed flat for the post.
function footing(g, x, z, seed) {
  const r = seeded(seed);
  const w = 12 + r() * 3;
  const top = FOOT_Y;
  const fp = (p) => P(p[0], p[1], z - 4);
  // The body: a lumpy dome from below the waterline up to the dressed top.
  const body = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    const k = 0.92 + r() * 0.14;
    body.push([x + Math.cos(a) * w * 1.18 * k, WATER + 3 + Math.sin(a) * (WATER + 3 - top) * (0.94 + r() * 0.08)]);
  }
  fillPts(g, body.map(fp), rgb(STONE[2], -4));
  // Lit facets toward the moon (upper left), a darker run on the shade side.
  const facet = body.slice(1, 8).concat([[x - w * 0.15, top + 6], [x - w * 0.5, WATER + 2]]);
  fillPts(g, facet.map(fp), rgb(STONE[1], -6));
  fillPts(g, body.slice(2, 6).concat([[x - w * 0.55, top + 4]]).map(fp), rgb(STONE[0], -48));
  fillPts(g, body.slice(10, 15).concat([[x + w * 0.4, WATER + 3]]).map(fp), 'rgba(6,8,14,.35)');
  // The dressed top, seen from above.
  g.beginPath();
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * TAU;
    const [px, py] = P(x + Math.cos(a) * w * 0.72, top, z - 4 + Math.sin(a) * 6);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.fillStyle = rgb(STONE[1], 6);
  g.fill();
  g.strokeStyle = 'rgba(8,10,14,.5)';
  g.lineWidth = 0.4;
  g.stroke();
  // Wet up to a line above the water, moss in the joint.
  const [lx, ly] = P(x - w * 1.15, WATER - 2, z - 4);
  const [rx] = P(x + w * 1.15, WATER - 2, z - 4);
  fillPts(g, [[lx, ly - 2], [rx, ly - 2], [rx, ly + 6], [lx, ly + 6]], 'rgba(6,12,16,.4)');
  for (let i = 0; i < 4; i++) ell(g, 'rgba(58,82,52,.75)', mix(lx, rx, 0.1 + r() * 0.8), ly - 2.2, 1.6 + r() * 2, 0.8);
}
// One band of the frame (between two levels) in one plane: the two posts, the bearer under the deck above, knee braces out to its ends,
// an X of braces lapped and pegged where they cross, a nuki through-tie at mid-height with its wedges.
function frameBand(g, z, y0, y1, deck, pal, seed, band) {
  const r = seeded(seed);
  const back = z > 0;
  const lift = back ? -0.16 : 0;
  const o = { lift };
  // Posts.
  for (const [leg, k] of [[legL, 0], [legR, 1]]) {
    const top = deck ? y1 + 9 : y1;
    member(g, leg(y0), y0, leg(top), top, z, POST_W, POST_T, pal, seed + k * 7, { ...o, wet: band === 0 ? 0 : null, noEnds: band === 0 ? [] : [0, 1], straps: band === 0 ? [3, 16] : [] });
  }
  const yt = deck ? deck.y + 9 : y1;
  const xl = (y) => legL(y) + POST_W / 2;
  const xr = (y) => legR(y) - POST_W / 2;
  // The X: both braces from just over the band's foot to just under the bearer, the second lapped over the first, a peg through both.
  const ya = y0 - (band === 0 ? 14 : 6);
  const yb = yt + 4;
  if (ya - yb > 30 && band !== 4) {
    member(g, xl(ya), ya, xr(yb), yb, z + 1.2, 6, 4.5, pal, seed + 21, { ...o, noEnds: [0, 1] });
    member(g, xr(ya), ya, xl(yb), yb, z - 1.2, 6, 4.5, pal, seed + 22, { ...o, noEnds: [0, 1] });
    if (!back) {
      const cxm = (xl(ya) + xr(yb) + xr(ya) + xl(yb)) / 4;
      const [px, py] = P(cxm, (ya + yb) / 2, z - 3.6);
      ell(g, 'rgba(8,6,4,.75)', px, py, 1.3, 1.3);
      ell(g, rgb(AGED.end, -20), px - 0.15, py - 0.15, 0.9, 0.9);
      // Staples where the braces meet the posts.
      for (const [x, y, sx] of [[xl(ya), ya, 1], [xr(yb), yb, -1], [xr(ya), ya, -1], [xl(yb), yb, 1]]) {
        const a = P(x - sx * 4, y + (y === ya ? -3 : 3), z - 3.8);
        const b = P(x + sx * 4, y + (y === ya ? -6 : 6), z - 3.8);
        staple(g, a, b);
      }
    }
  }
  // The nuki: a flat tie through both posts at mid-height, sticking out past them, a wedge driven down through each end.
  if (band === 0 || band === 4) {
    const yn = band === 0 ? WATER - 22 : mix(y0, yt, 0.5);
    const x0 = legL(yn) - POST_W / 2 - 9;
    const x1 = legR(yn) + POST_W / 2 + 9;
    member(g, x0, yn, x1, yn, z, 7, 4, pal, seed + 31, o);
    for (const ex of [x0 + 4.5, x1 - 4.5]) member(g, ex - 0.6, yn - 7.5, ex + 0.6, yn + 6.5, z - 1, 3, 3.4, FRESH, seed + Math.round(ex), { ...o, lift: lift - 0.05 });
  }
  if (!deck) return;
  // The bearer: a heavy beam under the deck's front, its ends cut square past the posts, a knee brace from each post out to it.
  const by = deck.y + 9 + 4.5;
  if (back) member(g, deck.x + 3, by, deck.x + deck.w - 3, by, z, 9, 9, pal, seed + 41, { ...o, straps: [legL(by) - deck.x - 3, legR(by) - deck.x - 3] });
  const ky = back ? by + 3 : deck.y + 8;
  const kl = legL(ky + 27);
  const kr = legR(ky + 27);
  if (kl - deck.x > 14) member(g, kl, ky + 27, deck.x + 12, ky, z - 0.5, 5, 5, pal, seed + 51, o);
  if (deck.x + deck.w - kr > 14) member(g, kr, ky + 27, deck.x + deck.w - 12, ky, z - 0.5, 5, 5, pal, seed + 52, o);
}
// The ties back in depth between the frames (the tower is a box, not two ladders): under each deck and at each nuki.
function sideTies(g, y0, yt, deck, seed) {
  const pts = [];
  if (deck) pts.push(deck.y + 13.5);
  if (y0 - yt > 50) pts.push(mix(y0, yt, 0.5));
  for (const y of pts) {
    depthTie(g, legL(y), y, ZB, ZF, 7, 6, AGED, seed + Math.round(y), { lift: -0.06 });
    depthTie(g, legR(y), y, ZB, ZF, 7, 6, AGED, seed + Math.round(y) + 3, { lift: -0.06 });
  }
}
// The windlass on the top deck: a drum on two trestles, the hoist rope wound on it and up to the mast, handspikes in its head.
function windlass(g) {
  const top = DECKS[3];
  const wx = C.cx - 3;
  const wy = top.y - 10;
  const z = DZ - 7;
  // Trestles: two small A-frames.
  for (const sx of [-10, 10]) {
    member(g, wx + sx - 4, top.y, wx + sx, wy - 2, z, 3, 3.5, AGED, 3301 + sx, { noEnds: [0] });
    member(g, wx + sx + 4, top.y, wx + sx, wy - 2, z, 3, 3.5, AGED, 3311 + sx, { noEnds: [0] });
  }
  // The drum: a short log on its axle, lit on top, rope turns across it.
  const R = 5.2;
  const [a] = [P(wx - 8, wy, z)];
  const [b] = [P(wx + 8, wy, z)];
  const k = sOf(z);
  const rr = R * k;
  g.fillStyle = vgrad(g, a[1] - rr, a[1] + rr, [[0, rgb(FRESH.lit, -10)], [0.4, rgb(FRESH.body)], [1, rgb(FRESH.dark, 10)]]);
  g.fillRect(a[0], a[1] - rr, b[0] - a[0], rr * 2);
  g.strokeStyle = HEMP[1];
  g.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const x = mix(a[0] + 1.5, b[0] - 3.5, i / 5);
    g.beginPath();
    g.moveTo(x, a[1] - rr + 0.4);
    g.quadraticCurveTo(x + 1.4, a[1], x + 2, a[1] + rr - 0.4);
    g.stroke();
  }
  g.strokeStyle = 'rgba(10,7,4,.55)';
  g.lineWidth = 0.4;
  g.strokeRect(a[0], a[1] - rr, b[0] - a[0], rr * 2);
  // The head toward us (left, facing the middle): end grain, four handspike sockets, two spikes in them.
  ell(g, rgb(FRESH.end, -30), a[0], a[1], rr * 0.42, rr * 1.06);
  ell(g, rgb(FRESH.end, -6), a[0] - 0.3, a[1], rr * 0.34, rr * 0.92);
  ell(g, '#0d0e11', a[0] - 0.3, a[1], 0.8, 0.8);
  for (const [ang, len] of [[-2.3, 13], [0.6, 11]]) {
    const ex = a[0] + Math.cos(ang) * len * 0.45;
    const ey = a[1] + Math.sin(ang) * len;
    g.strokeStyle = rgb(AGED.dark);
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a[0] - 0.5, a[1]);
    g.lineTo(ex, ey);
    g.stroke();
    g.strokeStyle = rgb(AGED.body, 10);
    g.lineWidth = 1.4;
    g.stroke();
    g.strokeStyle = rgb(AGED.lit, 0, 0.6);
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(a[0] - 0.9, a[1] - 0.4);
    g.lineTo(ex - 0.4, ey - 0.4);
    g.stroke();
  }
  g.lineCap = 'butt';
  // A pawl on the right trestle against a ratchet ring.
  ell(g, '#16171b', b[0] + 0.5, b[1], rr * 0.5, rr * 1.12);
  g.strokeStyle = '#0c0d10';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(b[0] + 4, b[1] - rr - 3);
  g.lineTo(b[0] + 1.2, b[1] - rr * 0.6);
  g.stroke();
  // The rope off the drum's top, up to the sheave at the mast's foot.
  rope(g, ropeAB(mix(a[0], b[0], 0.75), a[1] - rr, C.cx - 5, C.mastTop + 12, 0.6), 1.4);
}
// The cap on the mast's head: a bolster the four posts are housed into, an iron collar, the slewing plate the arm turns on.
function mastCap(g) {
  const y = C.mastTop;
  box(g, [C.cx - 17, y + 5, 0], [C.cx + 17, y + 5, 0], [0, 1, 0], 5, [0, 0, 1], 12, AGED, 3401, { straps: [8, 26] });
  // The slewing plate: an iron disc seen from above, its bolts round the rim.
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * TAU;
    const [px, py] = P(C.cx + Math.cos(a) * 11, y - 0.4, Math.sin(a) * 9);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  g.fillStyle = '#1c1d22';
  g.fill();
  g.strokeStyle = 'rgba(170,176,190,.3)';
  g.lineWidth = 0.4;
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    const [px, py] = P(C.cx + Math.cos(a) * 9, y - 0.6, Math.sin(a) * 7.4);
    ell(g, '#0a0b0d', px, py, 0.6, 0.45);
  }
}
// Cargo on the bottom deck: lashed crates and a coil of hemp, standing at the back of the floor (scenery).
function crate(g, x0, w, h, d, foot, z0, seed, o = {}) {
  const r = seeded(seed);
  const s = [x0, foot - h / 2, z0];
  const e = [x0 + w, foot - h / 2, z0];
  // The box itself, faces as planks between battens.
  const faces = [];
  const C3 = (p, a, b) => [p[0], p[1] + a * (h / 2), p[2] + b * (d / 2)];
  faces.push({ n: [0, -1, 0], pts: [C3(s, -1, 1), C3(e, -1, 1), C3(e, -1, -1), C3(s, -1, -1)], L: w, W: d, kind: 'top' });
  faces.push({ n: [0, 0, -1], pts: [C3(s, -1, -1), C3(e, -1, -1), C3(e, 1, -1), C3(s, 1, -1)], L: w, W: h, kind: 'front' });
  faces.push({ n: [-1, 0, 0], pts: [C3(s, -1, 1), C3(s, -1, -1), C3(s, 1, -1), C3(s, 1, 1)], L: d, W: h, kind: 'side' });
  for (const fc of faces) {
    const c = fc.pts.reduce((a, p) => add3(a, p, 0.25), [0, 0, 0]);
    if (dot3(fc.n, [CAM[0] - c[0], CAM[1] - c[1], CAM[2] - c[2]]) <= 0) continue;
    const q = fc.pts.map(P3);
    const M = faceMap(q);
    const f = litOf(fc.n);
    const pal = FRESH;
    fillPts(g, q, rgb(pal.dark, 4));
    // Planks: along u on the front and top, gaps between them.
    const nb = Math.max(2, Math.round(fc.W / 6));
    for (let i = 0; i < nb; i++) {
      const v0 = i / nb + 0.35 / fc.W;
      const v1 = (i + 1) / nb - 0.35 / fc.W;
      const t = (r() - 0.5) * 22;
      const pq = [M(0, v0), M(1, v0), M(1, v1), M(0, v1)];
      grainFace(g, pq, fc.L, (v1 - v0) * fc.W, clamp01(f + t / 200), pal, seed + i * 13 + fc.L);
    }
    // Battens round the edge (the box's frame), a diagonal one across the front.
    const bu = 2.4 / fc.L;
    const bv = 2.4 / fc.W;
    const bat = (pts) => polyUV(g, M, pts, rgb(tone(pal, clamp01(f + 0.08)), -4));
    if (fc.kind !== 'top') {
      bat([[0, 0], [bu, 0], [bu, 1], [0, 1]]);
      bat([[1 - bu, 0], [1, 0], [1, 1], [1 - bu, 1]]);
      bat([[0, 0], [1, 0], [1, bv], [0, bv]]);
      bat([[0, 1 - bv], [1, 1 - bv], [1, 1], [0, 1]]);
      if (fc.kind === 'front') bat([[bu, 1 - bv], [bu + bu * 1.4, 1 - bv], [1 - bu, bv], [1 - bu - bu * 1.4, bv]]);
      for (const [u, v] of [[bu / 2, bv / 2], [1 - bu / 2, bv / 2], [bu / 2, 1 - bv / 2], [1 - bu / 2, 1 - bv / 2]]) {
        const [px, py] = M(u, v);
        ell(g, '#101114', px, py, 0.55, 0.55);
      }
      lineUV(g, M, [[0, 0], [1, 0]], rgb(pal.lit, 16, 0.4 * f + 0.1), 0.4);
    }
    g.strokeStyle = 'rgba(10,7,4,.7)';
    g.lineWidth = 0.4;
    path(g, q);
    g.stroke();
  }
  // Rope lashing over the top and down the front.
  if (o.lash) {
    const ux = x0 + w * o.lash;
    const pts = [P(ux, foot - h, z0 + d / 2), P(ux, foot - h, z0 - d / 2), P(ux + 0.6, foot - 1, z0 - d / 2)];
    rope(g, pts, 1.1);
  }
  // Its shadow on the deck in front of it.
  const [sx0, sy0] = P(x0 - 1, foot, z0 - d / 2 - 0.5);
  const [sx1] = P(x0 + w + 1, foot, z0 - d / 2 - 0.5);
  fillPts(g, [[sx0, sy0], [sx1, sy0], [sx1 - 1, sy0 + 1.6], [sx0 + 1, sy0 + 1.6]], 'rgba(6,6,12,.35)');
}
// A working deck: the boards as before (the floor you stand on), but a plain timber edge beam with its cut end instead of lacquer and
// gold, so the crane reads as a work frame and the bridge as the house's. Same depth, same top.
function craneDeck(g, d, q, seed) {
  const h = 9;
  // The edge beam: its front at -DZ, its top under the boards.
  member(g, d.x - 3, d.y + h / 2, d.x + d.w + 3, d.y + h / 2, -DZ + 3, h, 6, AGED, seed, { straps: [12, d.w - 6] });
  // The boards' ends along the end that faces the middle, over the joist's end.
  for (const f of sides(VX, [[d.x - 3, d.y], [d.x + d.w + 3, d.y], [d.x + d.w + 3, d.y + 4], [d.x - 3, d.y + 4]])) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    const M = faceMap(f.q);
    polyUV(g, M, [[0, 0], [1, 0], [1, 1], [0, 1]], rgb(AGED.end, -50));
    for (let k = 0; k < 4; k++) polyUV(g, M, [[k / 4 + 0.02, 0.1], [(k + 1) / 4 - 0.02, 0.1], [(k + 1) / 4 - 0.02, 0.9], [k / 4 + 0.02, 0.9]], rgb(AGED.end, -22 - k * 6));
  }
  drawTop(g, VX, plankTop(d.x - 3, d.x + d.w + 3, seed, [178, 152, 118], q, { pw: 8 }), d.y, 24);
  // Iron dogs holding the boards to the edge beam, every so often along the nosing.
  onPlane(g, VX, -DZ, () => {
    for (let x = d.x + 7; x < d.x + d.w - 4; x += 21) {
      g.fillStyle = '#111215';
      g.fillRect(x, d.y - 0.3, 3, 2.2);
      g.fillStyle = 'rgba(170,176,190,.3)';
      g.fillRect(x, d.y - 0.3, 3, 0.5);
    }
  });
}
const TOWER_BOX = [700, 76, 962, 532];
// lanterns: false leaves the lanterns off (the escape stamps them itself, falling).
export function tower(g, lanterns = true) {
  const q = Math.abs(g.getTransform().a) || 1;
  // Paint into a layer of its own, so its lanterns' warmth lands on the timbers only.
  const m = g.getTransform();
  const [bx0, by0, bx1, by1] = TOWER_BOX;
  const dx = Math.floor(m.a * bx0 + m.e);
  const dy = Math.floor(m.d * by0 + m.f);
  const L = canvas(m.a * (bx1 - bx0) + 2, m.d * (by1 - by0) + 2);
  const lg = L.getContext('2d');
  lg.setTransform(m.a, 0, 0, m.d, m.e - dx, m.f - dy);
  // Stone footings first, back pair then front.
  for (const z of [ZB, ZF]) for (const leg of [legL, legR]) footing(lg, leg(FOOT_Y), z, 3201 + z * 3 + (leg === legL ? 0 : 1));
  // Bottom up: each band's back frame, the ties in depth, its front frame, then the deck over it (higher decks sit further up and
  // cover the tops of what holds them; what stands on a deck is drawn after it).
  const bands = [
    [FOOT_Y, DECKS[0].y, DECKS[0]],
    [DECKS[0].y, DECKS[1].y, DECKS[1]],
    [DECKS[1].y, DECKS[2].y, DECKS[2]],
    [DECKS[2].y, DECKS[3].y, DECKS[3]],
    [DECKS[3].y, C.mastTop + 10, null],
  ];
  bands.forEach(([y0, y1, deck], i) => {
    frameBand(lg, ZB, y0, y1, deck, AGED, 3501 + i * 97, i);
    if (i === 4) windlass(lg);
    sideTies(lg, y0, deck ? deck.y + 9 : y1, deck, 3601 + i * 13);
    frameBand(lg, ZF, y0, y1, deck, AGED, 3551 + i * 97, i);
    if (i === 1) {
      // Cargo on the bottom deck's far end, out past the right leg: a lashed crate with a smaller one on it.
      const d = DECKS[0];
      crate(lg, d.x + d.w - 24, 21, 15, 15, d.y, 1, 3701, { lash: 0.62 });
      crate(lg, d.x + d.w - 20, 13, 9, 10, d.y - 15, 2, 3711, { lash: 0.45 });
    }
    if (deck) craneDeck(lg, deck, q, 3301 + (3 - i) * 17);
    else mastCap(lg);
  });
  // The night over it all, deepest at the foot where the hall's shadow and the pond are.
  lg.save();
  lg.setTransform(1, 0, 0, 1, 0, 0);
  lg.globalCompositeOperation = 'source-atop';
  lg.fillStyle = vgrad(lg, 0, L.height, [[0, 'rgba(10,16,36,.06)'], [0.6, 'rgba(8,12,30,.14)'], [1, 'rgba(6,10,24,.36)']]);
  lg.fillRect(0, 0, L.width, L.height);
  lg.restore();
  if (lanterns) onPlane(lg, VX, -DZ + 3, () => EAVES_LANTERNS.forEach((s) => lantern(lg, s)));
  // The lanterns' warmth on the timbers and on the deck below each one.
  const W2 = canvas(L.width, L.height);
  const wg = W2.getContext('2d');
  wg.setTransform(m.a, 0, 0, m.d, m.e - dx, m.f - dy);
  for (const s of EAVES_LANTERNS) {
    const [lx, ly] = P(s.x, s.y + s.s * 1.6, -DZ + 3);
    glow(wg, '255,150,60', lx, ly, 46, 0.42);
    const below = DECKS.filter((d) => d.y > s.y + 20).sort((a, b) => a.y - b.y)[0];
    if (below) glow(wg, '255,170,80', lx, below.y + 1, 48, 0.55, 8);
  }
  glow(wg, '255,150,60', C.cx, 300, 90, 0.12, 160);
  wg.setTransform(1, 0, 0, 1, 0, 0);
  wg.globalCompositeOperation = 'destination-in';
  wg.drawImage(L, 0, 0);
  lg.setTransform(1, 0, 0, 1, 0, 0);
  lg.globalCompositeOperation = 'lighter';
  lg.drawImage(W2, 0, 0);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, dx, dy);
  g.restore();
}

// ---------- The arm ----------
// Two timber trusses side by side (z -TZ and +TZ) on the king post: top and bottom chords spliced once, timber diagonals, iron tie
// rods for the verticals (the Howe way), ties across the top between them, stays from the king post's head; the counterweight a crib
// of stones on the tail; a sheave between the chords at the tip.
const TZ = 6.5;
const upperAt = (u) => [mix(C.tail.x + 6, C.tip.x - 3, u), mix(C.tail.y - 11, C.tip.y - 4.5, u)];
const lowerAt = (u) => [mix(C.tail.x + 6, C.tip.x - 3, u), mix(C.tail.y + 9, C.tip.y + 4.5, u)];
const PANELS = 9;
function truss(g, z, front) {
  const lift = front ? -0.06 : -0.2;
  const pal = AGED;
  const N = PANELS;
  // Diagonals first (they sit between the chords), all leaning toward the middle panel (Howe: they push, the rods pull).
  for (let k = 0; k < N; k++) {
    const u0 = k / N;
    const u1 = (k + 1) / N;
    const toTip = k >= N / 2;
    const [a, b] = toTip ? [lowerAt(u0), upperAt(u1)] : [upperAt(u0), lowerAt(u1)];
    member(g, a[0], a[1], b[0], b[1], z, 3.6, 3.4, pal, 4101 + k + (front ? 0 : 50), { lift, noEnds: [0, 1] });
  }
  // The chords, spliced once (a scarf with two straps).
  const splice = 0.52;
  for (const [at, h, sd] of [[upperAt, 6, 1], [lowerAt, 5.5, 2]]) {
    const [a, m1, b] = [at(0), at(splice), at(1)];
    member(g, m1[0] - 3, m1[1], b[0], b[1], z, h, 5, pal, 4211 + sd + (front ? 0 : 50), { lift, noEnds: [0] });
    member(g, a[0], a[1], m1[0] + 3, m1[1], z, h, 5, pal, 4201 + sd + (front ? 0 : 50), { lift, noEnds: [1], straps: [Math.hypot(m1[0] - a[0], m1[1] - a[1]) - 4] });
    // The scarf's slanted cut, a strap on the far side of it.
    const [c0, c1] = [P(m1[0] - 2, m1[1] - h / 2, z - 2.5), P(m1[0] + 2, m1[1] + h / 2, z - 2.5)];
    g.strokeStyle = 'rgba(10,7,5,.8)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(c0[0], c0[1]);
    g.lineTo(c1[0], c1[1]);
    g.stroke();
    const [d0, d1] = [P(m1[0] - 7.5, m1[1] - h / 2 - 0.3, z - 2.6), P(m1[0] - 4.5, m1[1] + h / 2 + 0.3, z - 2.6)];
    fillPts(g, [[d0[0], d0[1]], [d1[0], d0[1]], [d1[0], d1[1]], [d0[0], d1[1]]], '#17181c');
    boltPlate(g, (d0[0] + d1[0]) / 2, (d0[1] + d1[1]) / 2, 0.55);
  }
  // Iron rods at each panel point, a plate and nut where they come through each chord.
  for (let k = 1; k < N; k++) {
    const [ux, uy] = upperAt(k / N);
    const [lx, ly] = lowerAt(k / N);
    const a = P(ux, uy - 3.4, z - 2.6);
    const b = P(lx, ly + 3.2, z - 2.6);
    g.strokeStyle = '#0c0d10';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
    g.strokeStyle = 'rgba(170,176,190,.3)';
    g.lineWidth = 0.35;
    g.beginPath();
    g.moveTo(a[0] - 0.35, a[1]);
    g.lineTo(b[0] - 0.35, b[1]);
    g.stroke();
    if (front) for (const p of [a, b]) boltPlate(g, p[0], p[1], 0.75);
  }
}
export function arm(g) {
  const { cx, mastTop, head, tip, tail } = C;
  // The back truss.
  truss(g, TZ, false);
  // Ties across between the trusses, on the top chord at every other panel point.
  for (let k = 0; k <= PANELS; k += 2) {
    const [x, y] = upperAt(k / PANELS);
    depthTie(g, x, y - 4.2, TZ + 2, -TZ - 2, 3, 3.4, AGED, 4301 + k, { lift: 0.04 });
  }
  // The king post, standing up through the arm between the trusses.
  box(g, [cx, mastTop + 2, 0], [cx, head - 3, 0], [1, 0, 0], 5.5, [0, 0, 1], 5, AGED, 4401, { straps: [8, mastTop - head - 6], noEnds: [0] });
  const [sx, sy] = [tip.x + 1, tip.y + 1];
  // The hoist rope over the sheave and back along inside the arm to the mast, then down past the cap to the windlass.
  rope(g, [[sx - 6.4, sy - 0.5], [sx - 5.2, sy - 4], [sx - 2, sy - 6.4], [sx + 3, sy - 6.2], ...ropeAB(sx + 6, sy - 5, cx - 6, mastTop - 4, 3.2).slice(1), [cx - 6, mastTop + 6]], 1.25);
  // The front truss.
  truss(g, -TZ, true);
  // The sheave at the tip: a wheel of oak on an iron axle, out past the chords' ends.
  ell(g, '#0b0c0e', sx, sy, 7.2, 7.2);
  ell(g, rgb(FRESH.body, -14), sx, sy, 6.2, 6.2);
  ell(g, rgb(FRESH.lit, -30), sx - 0.8, sy - 0.8, 4.4, 4.4);
  ell(g, rgb(FRESH.body, -20), sx, sy, 3.4, 3.4);
  g.strokeStyle = 'rgba(14,9,5,.8)';
  g.lineWidth = 0.6;
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI + 0.3;
    g.beginPath();
    g.moveTo(sx + Math.cos(a) * 1.6, sy + Math.sin(a) * 1.6);
    g.lineTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6);
    g.moveTo(sx - Math.cos(a) * 1.6, sy - Math.sin(a) * 1.6);
    g.lineTo(sx - Math.cos(a) * 6, sy - Math.sin(a) * 6);
    g.stroke();
  }
  boltPlate(g, sx, sy, 1.1);
  // Iron cheeks either side of the sheave, bolted to both chords' ends.
  for (const [x, y0, y1] of [[sx, upperAt(1)[1] - 2, lowerAt(1)[1] + 2]]) {
    const [a, b] = [P(x - 1.6, y0, -TZ - 3), P(x + 1.6, y1, -TZ - 3)];
    fillPts(g, [[a[0] - 6, a[1]], [a[0], a[1]], [a[0], b[1]], [a[0] - 6, b[1]]], '#14151a');
    g.fillStyle = 'rgba(170,176,190,.3)';
    g.fillRect(a[0] - 6, a[1], 6, 0.6);
    boltPlate(g, a[0] - 3, a[1] + 2.4, 0.6);
    boltPlate(g, a[0] - 3, b[1] - 2.4, 0.6);
  }
  // The arm's collar on the king post: two iron bands round the post where the chords pass it, the pivot pin's head between.
  const uK = (tail.x + 6 - cx) / (tail.x + 6 - tip.x + 3);
  for (const [y, h] of [[upperAt(uK)[1], 4], [lowerAt(uK)[1], 3.6]]) {
    const [a, b] = [P(cx - 6.4, y - h / 2, -TZ - 3), P(cx + 6.4, y + h / 2, -TZ - 3)];
    fillPts(g, [[a[0], b[1] + 0.6], [b[0], b[1] + 0.6], [b[0] + 0.6, b[1] + 3.4], [a[0] + 0.6, b[1] + 3.4]], RUST + '.22)');
    fillPts(g, [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], '#17181c');
    g.fillStyle = 'rgba(176,182,196,.32)';
    g.fillRect(a[0], a[1], b[0] - a[0], 0.6);
    boltPlate(g, cx - 3.4, (a[1] + b[1]) / 2, 0.7);
    boltPlate(g, cx + 3.4, (a[1] + b[1]) / 2, 0.7);
  }
  boltPlate(g, cx, mix(upperAt(uK)[1], lowerAt(uK)[1], 0.5), 1.5);
  // The counterweight: a crib of squared timbers on the tail, field stones packed in it, an iron band round it.
  const cw0 = tail.x - 48;
  const cw1 = tail.x + 4;
  const cyTop = upperAt(0)[1] - 26;
  const cyBot = upperAt(0)[1] - 3;
  const zc = 9;
  // Stones behind the crib's bars: seen on its front and its top.
  const rs = seeded(4501);
  const stone = (x, y, z, s) => {
    const [px, py] = P(x, y, z);
    const k = s * sOf(z);
    ell(g, rgb(STONE[3], -6), px + 0.3, py + 0.5, k * 1.12, k * 0.86);
    ell(g, rgb(STONE[2], (rs() - 0.5) * 16), px, py, k, k * 0.78);
    ell(g, rgb(STONE[0], -30 + (rs() - 0.5) * 16), px - k * 0.28, py - k * 0.26, k * 0.5, k * 0.36);
  };
  // The crib's back and floor in shade first, then the stones, then its bars over them.
  fillPts(g, [P(cw0, cyBot, zc), P(cw1, cyBot, zc), P(cw1, cyTop, zc), P(cw0, cyTop, zc)], rgb(AGED.dark, 6));
  for (let y = cyBot - 4; y > cyTop + 2; y -= 6.5) for (let x = cw0 + 5; x < cw1 - 3; x += 7.5) stone(x + (rs() - 0.5) * 3, y + (rs() - 0.5) * 2, (rs() - 0.5) * 10, 3.2 + rs() * 1.4);
  for (let z = zc - 3; z > -zc + 2; z -= 5.5) for (let x = cw0 + 5; x < cw1 - 3; x += 7) stone(x + (rs() - 0.5) * 3, cyTop + 1.5, z, 3 + rs() * 1.2);
  // Corner posts and rails, front and the side facing the middle.
  for (const x of [cw0, cw1]) box(g, [x, cyBot + 1, -zc], [x, cyTop - 2, -zc], [1, 0, 0], 2.4, [0, 0, 1], 2.4, AGED, 4601 + x, { noEnds: [0] });
  box(g, [cw0, cyBot + 1, zc], [cw0, cyTop - 2, zc], [1, 0, 0], 2.4, [0, 0, 1], 2.4, AGED, 4611, { noEnds: [0], lift: -0.1 });
  for (const y of [cyTop + 1, mix(cyTop, cyBot, 0.5), cyBot - 1]) {
    member(g, cw0 - 2, y, cw1 + 2, y, -zc, 3.4, 3.4, AGED, 4621 + Math.round(y), { lift: 0.04 });
    depthTie(g, cw0, y, zc, -zc, 3.4, 3.4, AGED, 4631 + Math.round(y));
  }
  // The iron band round it, and the chains down to the bottom chord.
  for (const x of [cw0 + 14, cw1 - 14]) {
    const [a, b] = [P(x - 1.4, cyTop - 0.5, -zc - 1.8), P(x + 1.4, cyBot + 0.5, -zc - 1.8)];
    fillPts(g, [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], '#15161a');
    g.fillStyle = 'rgba(170,176,190,.3)';
    g.fillRect(a[0], a[1], 0.6, b[1] - a[1]);
    fillPts(g, [[a[0] - 0.4, b[1]], [b[0] + 0.4, b[1]], [b[0] + 1.2, b[1] + 5], [a[0] + 0.4, b[1] + 5]], RUST + '.2)');
  }
  // Stays: from the king post's head to the tip and two points on the way, and back to the tail. A served eye on each.
  const hx = cx;
  const hy = head - 1;
  for (const [x, y, sag] of [[tip.x + 10, upperAt(0.97)[1] - 3, 1.4], [upperAt(0.6)[0], upperAt(0.6)[1] - 3.5, 1], [upperAt(0.06)[0] + 3, upperAt(0.06)[1] - 3.5, 0.4]]) {
    rope(g, ropeAB(hx, hy, x, y, sag), 1.35);
    g.strokeStyle = '#0c0d10';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x, y + 0.8, 1.4, 0, TAU);
    g.stroke();
  }
  // The head: an iron ring the stays are made fast to, over the king post's cap.
  g.strokeStyle = '#0b0c0e';
  g.lineWidth = 1.9;
  g.beginPath();
  g.arc(hx, hy - 1.5, 2.6, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(190,196,210,.35)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.arc(hx - 0.3, hy - 1.8, 2.6, Math.PI * 1.05, Math.PI * 1.7);
  g.stroke();
}

// ---------- The hoist ----------
// The fall rope, a pulley block (two oak cheeks, the sheave inside, an iron strap and hook), a spreader beam with iron eyes, four slings,
// and the platform it carries: a heavy cargo pallet on two runners, iron at its corners.
export function hoist(g) {
  const { tip } = C;
  const q = Math.abs(g.getTransform().a) || 1;
  const by = HANG.y - 46;
  const x = tip.x;
  rope(g, [[x - 5.4, tip.y + 2], [x - 5.4, by - 9]], 1.5);
  rope(g, [[x + 5.4, tip.y + 2], [x + 5.4, by - 9]], 1.5);
  // The block: a box of two cheeks, the rope going round the sheave inside it.
  box(g, [x, by - 10, 0], [x, by + 8, 0], [1, 0, 0], 7.4, [0, 0, 1], 5, FRESH, 4701, { straps: [3, 15] });
  ell(g, '#0b0c0e', x, by - 9.2, 5.6, 1.6);
  rope(g, [[x - 5.4, by - 9.4], [x - 3, by - 10.6], [x + 3, by - 10.6], [x + 5.4, by - 9.4]], 1.3);
  // The hook: forged iron under the block, a shackle, lit on its outside curve.
  const hy = by + 11;
  g.fillStyle = '#121317';
  g.fillRect(x - 1.6, by + 7.5, 3.2, 4.5);
  g.lineCap = 'round';
  for (const [c, w] of [['#0a0b0d', 3.6], ['#3a3d46', 2.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, hy);
    g.lineTo(x, hy + 3.5);
    g.arc(x - 3.8, hy + 3.5, 3.8, 0, Math.PI * 0.92);
    g.stroke();
  }
  g.strokeStyle = 'rgba(200,206,220,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(x - 3.8, hy + 3.5, 4.7, 0.1, Math.PI * 0.6);
  g.stroke();
  g.lineCap = 'butt';
  // The spreader: a squared beam, iron eyes at its ends, the two legs up to the hook.
  const sy = by + 26;
  const s0 = HANG.x + 9;
  const s1 = HANG.x + HANG.w - 9;
  rope(g, ropeAB(x - 3.4, hy + 5.2, s0 + 3, sy - 3), 1.25);
  rope(g, ropeAB(x - 3.4, hy + 5.2, s1 - 3, sy - 3), 1.25);
  member(g, s0 - 2, sy, s1 + 2, sy, 0, 4.4, 4.4, AGED, 4801, { straps: [4, s1 - s0] });
  for (const ex of [s0 + 2, s1 - 2]) {
    g.strokeStyle = '#0c0d10';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(ex, sy + 3, 1.6, 0, TAU);
    g.stroke();
  }
  // The back slings, then the pallet, then the front slings over its front.
  const corners = (z) => [P(HANG.x + 3, HANG.y + 1, z), P(HANG.x + HANG.w - 3, HANG.y + 1, z)];
  const [b0, b1] = corners(DZ - 2);
  const BACK_HEMP = ['#9a8a6c', '#6e5f46', '#3a3022'];
  rope(g, [[s0 + 2, sy + 4.4], b0], 1.1, BACK_HEMP);
  rope(g, [[s1 - 2, sy + 4.4], b1], 1.1, BACK_HEMP);
  // Two runners under it, running across, their ends showing under the edge beam.
  for (const zr of [DZ - 5, -DZ + 5]) for (const xr of [HANG.x + 10, HANG.x + HANG.w - 22]) {
    box(g, [xr, HANG.y + 13, zr], [xr + 12, HANG.y + 13, zr], [0, 1, 0], 3, [0, 0, 1], 3.2, AGED, 4901 + xr + zr, { lift: zr > 0 ? -0.15 : 0 });
  }
  for (const zr of [DZ - 5, -DZ + 5]) depthTie(g, HANG.x + 4, HANG.y + 11, DZ - 3, -DZ + 3, 4, 5, AGED, 4911 + zr);
  craneDeck(g, HANG, q, 3501);
  // Iron corner plates, front.
  onPlane(g, VX, -DZ - 0.3, () => {
    for (const cx of [HANG.x - 3, HANG.x + HANG.w - 3]) {
      g.fillStyle = '#25272d';
      g.fillRect(cx + 1, HANG.y - 0.3, 4, 9.6);
      g.fillStyle = 'rgba(170,176,190,.3)';
      g.fillRect(cx + 1, HANG.y - 0.3, 4, 0.6);
      g.fillRect(cx + 1, HANG.y - 0.3, 0.5, 9.6);
      ell(g, '#08090b', cx + 3, HANG.y + 3, 0.7, 0.7);
      ell(g, '#08090b', cx + 3, HANG.y + 6.6, 0.7, 0.7);
    }
  });
  const [f0, f1] = corners(-DZ + 1);
  rope(g, [[s0 + 2, sy + 4.4], f0], 1.3);
  rope(g, [[s1 - 2, sy + 4.4], f1], 1.3);
}
// Mae's escape: the cask of lantern oil on the crane's bottom deck (scenery; only the escape's rifle sets it off). A cedar taru: staves
// round a belly, two braided bamboo hoops, a black lacquered band with their crest in gold (the escape's glint comes off its gilt rim),
// the lid's chime and boards, a plug, oil run down its side.
export function barrel(g, x = 748, y = 420) {
  const H = 26;
  const top = y - H;
  const halfAt = (t) => 8.2 + Math.sin(t * Math.PI) * 3.2;
  ell(g, 'rgba(4,6,12,.5)', x + 1.5, y, 14, 2.8);
  const outline = () => {
    g.beginPath();
    for (let i = 0; i <= 16; i++) g.lineTo(x - halfAt(i / 16), top + (i / 16) * H);
    for (let i = 16; i >= 0; i--) g.lineTo(x + halfAt(i / 16), top + (i / 16) * H);
    g.closePath();
  };
  outline();
  g.fillStyle = '#0c0805';
  g.fill();
  g.strokeStyle = '#0c0805';
  g.lineWidth = 1.4;
  g.stroke();
  // Staves: each its own tone, lit from the left, their joints following the belly.
  const NS = 9;
  const r = seeded(4991);
  for (let s = 0; s < NS; s++) {
    const a0 = -Math.PI / 2 + (s / NS) * Math.PI;
    const a1 = -Math.PI / 2 + ((s + 1) / NS) * Math.PI;
    const lit = clamp01(0.85 - (((a0 + a1) / 2 + Math.PI / 2) / Math.PI) * 0.95);
    const t = (r() - 0.5) * 18;
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push([x + Math.sin(a0) * halfAt(i / 12) + 0.25, top + (i / 12) * H]);
    for (let i = 12; i >= 0; i--) pts.push([x + Math.sin(a1) * halfAt(i / 12) - 0.25, top + (i / 12) * H]);
    fillPts(g, pts, rgb(tone(FRESH, lit), t));
    // A grain line or two down the stave.
    g.strokeStyle = rgb(FRESH.dark, 0, 0.3);
    g.lineWidth = 0.3;
    g.beginPath();
    const am = (a0 + a1) / 2 + (r() - 0.5) * 0.12;
    for (let i = 1; i <= 11; i++) {
      const px = x + Math.sin(am) * halfAt(i / 12);
      if (i === 1) g.moveTo(px, top + (i / 12) * H);
      else g.lineTo(px, top + (i / 12) * H);
    }
    g.stroke();
  }
  // The lacquered band at the belly, gilt at its rims, the crest on the front.
  const band = (y0, y1, c) => {
    const t0 = (y0 - top) / H;
    const t1 = (y1 - top) / H;
    g.beginPath();
    for (let i = 0; i <= 8; i++) g.lineTo(x - halfAt(mix(t0, t1, i / 8)) - 0.3, mix(y0, y1, i / 8));
    for (let i = 8; i >= 0; i--) g.lineTo(x + halfAt(mix(t0, t1, i / 8)) + 0.3, mix(y0, y1, i / 8));
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  band(y - 17, y - 10.5, '#140c08');
  band(y - 17, y - 16.2, GILT);
  band(y - 11.3, y - 10.5, '#8a6a2a');
  band(y - 16.9, y - 16.5, 'rgba(255,236,170,.5)');
  g.save();
  g.beginPath();
  g.rect(x - 9, y - 17, 13, 7);
  g.clip();
  clanCrest(g, x - 2.5, y - 13.7, 2.6, GILT);
  g.restore();
  // Bamboo hoops: braided bands, the plait as slanted ticks, lit on the left.
  for (const [y0, y1] of [[top + 2, top + 6], [y - 6.5, y - 2.5]]) {
    band(y0 - 0.4, y1 + 0.4, '#1a1408');
    const t0 = (y0 - top) / H;
    const hw = halfAt(t0 + 0.04);
    const gr = g.createLinearGradient(x - hw, 0, x + hw, 0);
    gr.addColorStop(0, '#d8c48e');
    gr.addColorStop(0.35, '#a99268');
    gr.addColorStop(1, '#3e3422');
    band(y0, y1, gr);
    g.strokeStyle = 'rgba(40,30,14,.55)';
    g.lineWidth = 0.35;
    g.beginPath();
    for (let k = -hw + 0.8; k < hw; k += 1.6) {
      g.moveTo(x + k, y0 + 0.2);
      g.lineTo(x + k + 1, y1 - 0.2);
    }
    g.stroke();
  }
  // The lid, seen from just above: the chime (the staves' ends) round it, two boards, the plug.
  ell(g, '#120c08', x, top, halfAt(0) + 0.6, 2.9);
  ell(g, rgb(FRESH.end, -36), x, top, halfAt(0), 2.4);
  ell(g, rgb(FRESH.end, -12), x - 0.4, top + 0.2, halfAt(0) - 1.6, 1.7);
  g.strokeStyle = 'rgba(30,20,10,.6)';
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(x - 4, top - 1.1);
  g.lineTo(x - 3.4, top + 1.6);
  g.moveTo(x + 2, top - 1.4);
  g.lineTo(x + 2.6, top + 1.5);
  g.stroke();
  g.fillStyle = '#1c130c';
  g.fillRect(x - 2, top - 4, 4, 4);
  g.fillStyle = rgb(FRESH.end, -10);
  g.fillRect(x - 2, top - 4.6, 4, 1.3);
  // Oil run down the shade side, a glossy line in it.
  fillPts(g, [[x + 5.2, top + 1], [x + 6.4, top + 1], [x + 7.6, top + 11], [x + 6.6, y - 1], [x + 5.6, y - 1], [x + 6.2, top + 11]], 'rgba(16,10,4,.6)');
  g.strokeStyle = 'rgba(255,220,160,.25)';
  g.lineWidth = 0.35;
  g.beginPath();
  g.moveTo(x + 5.8, top + 2);
  g.lineTo(x + 6.8, top + 11);
  g.stroke();
  // The moon's catch on the lit staves.
  g.fillStyle = 'rgba(236,228,206,.16)';
  g.fillRect(x - 8.5, top + 6.5, 1.4, 10.5);
}

// ---------- The fight's picture ----------
const STATE = [null, null];
function mk(wide, tall, q) {
  return canvas(wide * q, tall * q);
}
// One sheet of shade or haze that fades out in one piece at its ends (docs/2.5d.md rule 6).
function sheet(g, rgbs, x, y, rx, ry, a) {
  glow(g, rgbs, x, y, rx, a, ry);
}
export function arena(g, view, left, top, wide, tall, platforms, bare = false) {
  const q = g.getTransform().a;
  const bottom = top + tall;
  // The sky, sharp.
  sky(g, left, top, wide, tall);
  // The pond's base, under the far valley's foot.
  waterBack(g, left, wide, bottom);
  // The far valley at half size, softened twice over (Ken's Rise's way).
  const F = canvas((wide * q) / 2, (tall * q) / 2);
  const fg = F.getContext('2d');
  fg.setTransform(q / 2, 0, 0, q / 2, (-left * q) / 2, (-top * q) / 2);
  far(fg, left, wide);
  const F2 = canvas(F.width / 3, F.height / 3);
  F2.getContext('2d').drawImage(F, 0, 0, F2.width, F2.height);
  g.drawImage(F, left, top, wide, tall);
  g.globalAlpha = 0.45;
  g.drawImage(F2, left, top, wide, tall);
  g.globalAlpha = 1;
  // The far shore in the water, flipped, dim.
  const fy0 = 420;
  const fh = 52;
  g.save();
  g.beginPath();
  g.rect(left, 471, wide, 21);
  g.clip();
  g.globalAlpha = 0.32;
  g.translate(0, 471);
  g.scale(1, -0.55);
  g.drawImage(F2, 0, ((fy0 - top) * F2.height) / tall, F2.width, (fh * F2.height) / tall, left, -fh, wide, fh);
  g.restore();
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(14,24,48,.3)';
  g.fillRect(left, 471, wide, 21);
  moonRoad(g, 472, WATER + 1, 8801, 0.9);
  // The hall's windows lying on the far water.
  const rr = seeded(8811);
  for (let x = HALL.x0 + 30; x < HALL.x1; x += 64) {
    if (rr() < 0.55) continue;
    for (let y = HALL.base + 2; y < WATER; y += 2.5) ell(g, `rgba(255,180,100,${(0.08 + rr() * 0.16).toFixed(3)})`, x + (rr() - 0.5) * 8, y, 3 + rr() * 8, 0.6);
  }
  // The world, on its own layer.
  const WL = mk(wide, tall, q);
  const wg = WL.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  const r = seeded(4217);
  hall(wg, r, bare);
  bank(wg, r, left);
  reeds(wg, seeded(7401), left - 10, 64, (x) => WATER + 1 + (x > 30 ? 0 : 0));
  if (left < -200) skiff(wg, Math.max(left + 40, -270), 96);
  tree(wg, r);
  wetStone(wg, 128, 16, 7);
  wetStone(wg, 24, 22, 8, -DZ + 4);
  wetStone(wg, 140, 9, 4, -DZ + 8);
  rockBlock(wg);
  // The bridge: back rib, piers, front rib, the deck, the rail, the gate on it, the banners, the gate's roof.
  // The back rib sits in the shade under the deck.
  planeLayer(wg, 11, (lg) => rib(lg, true), 'rgba(6,10,24,.55)', [PIERS[0][0] - 10, DECK.y, PIERS[1][1] + 10, WATER + 12]);
  for (const pr0 of PIERS) pier(wg, pr0, PIERS.indexOf(pr0));
  onPlane(wg, VX, -11, () => rib(wg, false));
  onPlane(wg, VX, DZ - 2, () => railBack(wg));
  onPlane(wg, VX, DZ - 4, () => {
    banner(wg, DECK.x + 14, DECK.y, 1);
    banner(wg, DECK.x + DECK.w - 14, DECK.y, -1);
  });
  floor(wg, DECK, q, 2101, { caps: PIERS.map(([a, b]) => (a + b) / 2 - 2), leaves: 6 });
  gatePosts(wg);
  gateRoof(wg);
  onPlane(wg, VX, -DZ - 1, () => GATE_LAMPS.forEach((l) => lantern(wg, l)));
  // The light: a moonlit map multiplied over the world, the lanterns' warmth added, both masked to it (the War Room's way).
  light(WL, q, left, top, wide, tall, bare);
  // The crane, its light painted in (the escape draws these same parts).
  if (!bare) {
    tower(wg, true);
    barrel(wg, 748, 420);
    arm(wg);
    hoist(wg);
  }
  // The pond's picture of it all: the world over the waterline flipped, squashed, tinted the water's navy, fading with depth.
  const rh = Math.min(200, WATER - top);
  const R = canvas((wide * q) / 2, (rh * q) / 2.5);
  const rg = R.getContext('2d');
  rg.setTransform(1, 0, 0, -1, 0, R.height);
  rg.drawImage(WL, 0, (WATER - rh - top) * q, WL.width, rh * q, 0, 0, R.width, R.height);
  rg.setTransform(1, 0, 0, 1, 0, 0);
  rg.globalCompositeOperation = 'source-atop';
  rg.fillStyle = 'rgba(12,22,46,.5)';
  rg.fillRect(0, 0, R.width, R.height);
  rg.globalCompositeOperation = 'destination-in';
  rg.fillStyle = vgrad(rg, 0, R.height, [[0, 'rgba(0,0,0,.8)'], [0.5, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
  rg.fillRect(0, 0, R.width, R.height);
  const refl = { c: R, x: left, w: wide, h: rh * 0.75 };
  // What stands in the water, from just over the waterline down: drawn again over the front water, so its foot is its own waterline.
  const fy = WATER - 2;
  const FT = canvas(wide * q, Math.max(1, (bottom - fy) * q));
  const ftg = FT.getContext('2d');
  ftg.drawImage(WL, 0, (fy - top) * q, WL.width, FT.height, 0, 0, FT.width, FT.height);
  ftg.globalCompositeOperation = 'destination-in';
  // In over 3 units at the waterline, then gone into the dark water by 14: nothing under it ends on a ruled line.
  ftg.fillStyle = vgrad(ftg, 0, 14 * q, [[0, 'rgba(0,0,0,0)'], [0.2, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  ftg.fillRect(0, 0, FT.width, FT.height);
  const feet = { c: FT, x: left, y: fy, w: wide, h: bottom - fy };
  STATE[bare ? 1 : 0] = { refl, feet, left, wide };
  // Onto the picture: the reflection on the water, then the world.
  g.globalAlpha = 0.7;
  g.drawImage(R, left, WATER, wide, refl.h);
  g.globalAlpha = 1;
  g.drawImage(WL, left, top, wide, tall);
  // A faint mist lying on the far water, in one sheet.
  for (let x = left - 100; x < left + wide + 100; x += 220) sheet(g, '150,168,205', x + hash(x, 3) * 80, 478, 200, 9, 0.08);
  void platforms;
}

// The light map (low res), multiplied, then the warm map added, both masked to the world layer.
const LQ = 6;
function light(WL, q, left, top, wide, tall, bare) {
  const lw = Math.ceil(wide / LQ) + 1;
  const lh = Math.ceil(tall / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -left / LQ, -top / LQ);
  mg.fillStyle = vgrad(mg, top, WATER + 30, [[0, 'rgb(236,238,252)'], [0.55, 'rgb(214,218,240)'], [0.85, 'rgb(170,178,214)'], [1, 'rgb(120,130,176)']]);
  mg.fillRect(left, top, wide, tall);
  // The moon's side: a wide soft lift over the tree, the rock and the bridge's left half.
  glow(mg, '255,252,242', MX + 90, MY + 290, 520, 0.5, 300);
  mg.globalCompositeOperation = 'multiply';
  const AO = '52,58,104';
  // Under the bridge deck's front edge and round the piers; under the gate's roof; the rock's foot; the bank under the crown.
  sheet(mg, AO, DECK.x + DECK.w / 2, DECK.y + 28, DECK.w * 0.55, 20, 0.55);
  sheet(mg, AO, DECK.x + DECK.w / 2, 478, DECK.w * 0.5, 20, 0.35);
  sheet(mg, AO, GATE.x + GATE.w / 2, GATE.y + 18, GATE.w * 0.55, 12, 0.55);
  sheet(mg, AO, GATE.x + GATE.w / 2, DECK.y - 4, GATE.w * 0.5, 8, 0.3);
  sheet(mg, AO, ROCK.x + ROCK.w / 2, WATER - 6, 50, 14, 0.4);
  sheet(mg, AO, 20, 452, 150, 18, 0.45);
  sheet(mg, AO, 40, 300, 120, 90, 0.25);
  sheet(mg, AO, (HALL.x0 + HALL.x1) / 2, HALL.base - 6, (HALL.x1 - HALL.x0) * 0.6, 22, 0.3);
  mg.fillStyle = vgrad(mg, WATER - 30, WATER + 20, [[0, 'rgba(70,80,130,0)'], [1, 'rgba(70,80,130,.55)']]);
  mg.fillRect(left, WATER - 30, wide, 50);
  // Warmth: the gate's lanterns on the deck and the posts, the hall's windows, the crane's lanterns on the house behind them.
  ag.fillStyle = '#000';
  ag.fillRect(left, top, wide, tall);
  for (const l of GATE_LAMPS) {
    const [lx, ly] = gateLampAt(l);
    glow(ag, '255,150,62', lx, ly, 52, 0.55, 46);
    glow(ag, '255,168,80', lx + (l.x < GATE.x + GATE.w / 2 ? 14 : -14), DECK.y - 1, 54, 0.5, 9);
  }
  glow(ag, '255,168,80', GATE.x + GATE.w / 2, DECK.y - 2, 90, 0.28, 10);
  for (let x = HALL.x0 + 8, i = 0; x < HALL.x1 - 8; x += 64, i++) if ([1, 2, 5, 9, 10].includes(i)) glow(ag, '255,166,86', x + 32, HALL.terr - 30, 60, 0.22, 46);
  if (!bare) for (const s of EAVES_LANTERNS) glow(ag, '255,150,62', s.x + 30, s.y + 16, 80, 0.22, 60);
  glow(ag, '110,124,168', MX, MY + 320, 300, 0.12, 180);
  // The floors' tops keep their warm boards under the cool moon (the brightest thing you see is where you stand).
  for (const pl of [DECK, GATE]) glow(ag, '96,74,44', ...P(pl.x + pl.w / 2, pl.y, 0), pl.w * 0.62, 0.65, 10);
  glow(ag, '70,72,80', ...P(ROCK.x + ROCK.w / 2, ROCK.y, 0), 50, 0.5, 8);
  const tmp = canvas(WL.width, WL.height);
  const tg = tmp.getContext('2d');
  const wg = WL.getContext('2d');
  const was = wg.getTransform();
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(WL, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
  wg.setTransform(was);
}

// How lit a fighter at x, y is here (0 shade, 1 lit), for client.js's `litHero`: moonlight falling off low, shade under a floor
// overhead, warmth near a lantern.
export function sun(x, y, lit = true) {
  let s = 0.64 - clamp01((y - 250) / 250) * 0.2 + (x < 420 ? 0.08 : 0);
  for (const pl of PLATS) if (x > pl.x - 4 && x < pl.x + pl.w + 4 && pl.y < y - 34 && pl.y > y - 110) s -= 0.26;
  if (lit) for (const l of EAVES_LANTERNS) s += Math.max(0, 1 - Math.hypot(x - l.x, y - l.y - 20) / 100) * 0.42;
  for (const l of GATE_LAMPS) s += Math.max(0, 1 - Math.hypot(x - l.x, y - l.y - 30) / 90) * 0.3;
  return clamp01(s);
}

// ---------- Live, behind the fighters: stars that twinkle, meteors, fireflies, the lanterns' flicker ----------
const TWINKLE = (() => {
  const r = seeded(9001);
  const out = [];
  while (out.length < 26) {
    const x = -700 + r() * 2400;
    const y = 8 + r() * 220;
    if ((x > 640 && y > 110) || (x < 160 && x > -160 && y > 120) || Math.hypot(x - MX, y - MY) < MR + 34) continue;
    out.push([x, y, 0.0008 + r() * 0.0016, r() * 6]);
  }
  return out;
})();
const FLIES = (() => {
  const r = seeded(9101);
  const spots = [[-300, 150, 380, 460], [300, 560, 440, 482], [680, 1000, 430, 462], [-120, 120, 300, 400]];
  const out = [];
  spots.forEach(([a, b, y0, y1], i) => {
    for (let k = 0; k < (i === 3 ? 3 : 5); k++) out.push({ x: a + r() * (b - a), y: y0 + r() * (y1 - y0), sp: 0.0003 + r() * 0.0004, ph: r() * 9, bl: 0.0012 + r() * 0.0012 });
  });
  return out;
})();
const METEOR_EVERY = 3400;
const METEOR_LIFE = 900;
function meteorOf(k, j, view) {
  const h = (n) => hash(k * 1.37 + j * 7.1, n);
  const dir = h(4) < 0.72 ? -1 : 1;
  const lo = view.l + 80;
  const hi = dir < 0 ? 560 : 250;
  const a = 0.36 + h(3) * 0.28;
  return { at: k * METEOR_EVERY + h(1) * 1400 + j * 170, x: lo + h(2) * Math.max(40, hi - lo), y: 6 + h(5) * 54, vx: dir * Math.cos(a), vy: Math.sin(a), far: 170 + h(6) * 150 };
}
export function back(g, view, t, low, lit = true) {
  for (const [x, y, sp, ph] of TWINKLE) {
    if (x < view.l - 10 || x > view.l + view.w + 10) continue;
    const a = (0.5 + 0.5 * Math.sin(t * sp + ph)) ** 3;
    if (a > 0.05) glow(g, '236,240,255', x, y, 5, a * 0.8);
  }
  const n = Math.floor(t / METEOR_EVERY);
  for (let k = n - 1; k <= n; k++) {
    const many = !low && ((k % 7) + 7) % 7 === 3 ? 4 : 1;
    for (let j = 0; j < many; j++) {
      const m = meteorOf(k, j, view);
      const u = (t - m.at) / METEOR_LIFE;
      if (u < 0 || u >= 1) continue;
      const go = 1 - (1 - u) ** 2;
      drawMeteor(g, m.x + m.vx * m.far * go, m.y + m.vy * m.far * go, Math.atan2(m.vy, m.vx), 20 + 90 * Math.sin(u * Math.PI), Math.sin(u * Math.PI) * 0.9);
    }
  }
  // The lanterns' flicker, warm, added.
  g.globalCompositeOperation = 'lighter';
  const flick = (i) => 0.75 + 0.15 * Math.sin(t * 0.011 + i * 2.3) + 0.1 * Math.sin(t * 0.027 + i * 5.1);
  if (lit)
    EAVES_LANTERNS.forEach((s, i) => {
      const [lx, ly] = P(s.x, s.y + 4 + s.s * 1.3, -DZ + 3);
      glow(g, '255,160,70', lx, ly, 26, 0.22 * flick(i));
      if (s.k === 'twin') glow(g, '255,160,70', lx + s.s * 2, ly + 3, 20, 0.18 * flick(i + 3));
    });
  GATE_LAMPS.forEach((l, i) => {
    const [lx, ly] = gateLampAt(l);
    glow(g, '255,160,70', lx, ly, 22, 0.22 * flick(i + 7));
  });
  // Fireflies: soft warm-green points drifting and blinking, anchored in the world.
  if (!low)
    for (const f of FLIES) {
      const x = f.x + Math.sin(t * f.sp + f.ph) * 16 + Math.sin(t * f.sp * 2.3 + f.ph) * 5;
      const y = f.y + Math.sin(t * f.sp * 1.4 + f.ph * 2) * 9;
      if (x < view.l - 10 || x > view.l + view.w + 10) continue;
      const a = Math.max(0, Math.sin(t * f.bl + f.ph)) ** 2;
      if (a < 0.03) continue;
      glow(g, '220,236,140', x, y, 6, a * 0.7);
      g.fillStyle = `rgba(250,255,210,${(a * 0.9).toFixed(3)})`;
      g.fillRect(x - 0.5, y - 0.5, 1, 1);
    }
  g.globalCompositeOperation = 'source-over';
}

// ---------- Live, in front of the fighters: the pond ----------
// Its body as one baked column (no gradient made per frame), feathered in at the top so it meets the baked water without a seam.
let waterCol = null;
function waterColumn() {
  if (waterCol) return waterCol;
  const H = 300;
  waterCol = canvas(2, H);
  const g = waterCol.getContext('2d');
  g.fillStyle = vgrad(g, 0, H, [[0, 'rgba(15,27,54,0)'], [0.02, 'rgba(15,27,54,.96)'], [0.08, '#0f1b36'], [0.25, '#0a1429'], [1, '#050a18']]);
  g.fillRect(0, 0, 2, H);
  return waterCol;
}
const GLINTS = (() => {
  const r = seeded(8901);
  const out = [];
  for (let y = WATER + 1; y < WATER + 90; y += 1.6 + r() * 2) {
    if (r() < 0.2) continue;
    const d = y - 462;
    out.push({ x: MX + (r() - 0.5) * (6 + d * 0.95), y, w: (3 + d * 0.9) * (0.25 + r() * 0.8), a: 0.2 + r() * 0.4, sp: 0.001 + r() * 0.002, ph: r() * 9 });
  }
  return out;
})();
const RINGS = [
  { x: 86, w: 40, p: 4600, o: 0.1 },
  { x: 30, w: 24, p: 5300, o: 0.6 },
  { x: (PIERS[0]?.[0] ?? 0) + 22, w: 34, p: 5000, o: 0.35 },
  { x: (PIERS[1]?.[0] ?? 0) + 22, w: 34, p: 5600, o: 0.8 },
  { x: 752, w: 16, p: 4400, o: 0.2, crane: true },
  { x: 908, w: 16, p: 4900, o: 0.55, crane: true },
];
const LEAVES = Array.from({ length: 7 }, (_, i) => ({ x0: -260 + i * 190, span: 160, y: WATER + 6 + hash(i, 2) * 24, sp: 0.0016 + hash(i, 3) * 0.0016, ph: hash(i, 4) * 160, c: i % 3 ? 'rgba(46,70,48,.85)' : 'rgba(126,94,50,.8)' }));
export function front(g, view, t, low, lit = true) {
  const S = (!lit && STATE[1]) || STATE[0] || STATE[1];
  const x0 = view.l - SHAKE_ROOM - 4;
  const x1 = view.l + view.w + SHAKE_ROOM + 4;
  g.drawImage(waterColumn(), x0, WATER - 3, x1 - x0, 300);
  if (!S) return;
  // The world in the water, in slices that sway apart a little more the nearer they are.
  const R = S.refl;
  const n = low ? 2 : 7;
  const dh = R.h / n;
  g.globalAlpha = 0.72;
  for (let i = 0; i < n; i++) g.drawImage(R.c, 0, (i * R.c.height) / n, R.c.width, R.c.height / n, R.x + Math.sin(t * 0.0012 + i * 1.7) * (0.5 + i * 0.7), WATER + i * dh, R.w, dh + 0.6);
  g.globalAlpha = 1;
  // The moon's road, each glint breathing on its own.
  for (const s of GLINTS) {
    const a = s.a * (0.35 + 0.65 * Math.max(0, Math.sin(t * s.sp + s.ph)));
    if (a < 0.04) continue;
    ell(g, `rgba(240,232,200,${a.toFixed(3)})`, s.x + Math.sin(t * 0.0009 + s.ph) * 1.5, s.y, s.w / 2, 0.6);
  }
  // The lanterns in the water: warm broken columns under each.
  if (lit && !low)
    EAVES_LANTERNS.forEach((s, i) => {
      for (let k = 0; k < 6; k++) {
        const y = WATER + 3 + k * 5 + Math.sin(t * 0.002 + k + i) * 1.2;
        const w = 2 + hash(i, k) * 6;
        g.fillStyle = `rgba(255,180,96,${(0.22 - k * 0.03).toFixed(3)})`;
        g.fillRect(s.x - w / 2 + Math.sin(t * 0.0017 + k * 1.3 + i) * 2, y, w, 1);
      }
    });
  GATE_LAMPS.forEach((l, i) => {
    for (let k = 0; k < 5; k++) {
      const w = 2 + hash(i + 9, k) * 5;
      g.fillStyle = `rgba(255,180,96,${(0.16 - k * 0.025).toFixed(3)})`;
      g.fillRect(l.x - w / 2 + Math.sin(t * 0.0019 + k + i) * 2, WATER + 4 + k * 5, w, 1);
    }
  });
  // Slow rings off whatever stands in the water, fading as they spread.
  if (!low) {
    g.lineWidth = 0.9;
    for (const rg of RINGS) {
      if (rg.crane && !lit) continue;
      const u = (t / rg.p + rg.o) % 1;
      g.strokeStyle = `rgba(214,220,236,${((1 - u) ** 1.6 * 0.3).toFixed(3)})`;
      g.beginPath();
      g.ellipse(rg.x, WATER + 4, rg.w * 0.6 + u * rg.w * 1.5, 2 + u * 4, 0, 0, TAU);
      g.stroke();
    }
    // Leaves drifting slowly, each in its own stretch of the world.
    for (const lf of LEAVES) {
      const x = lf.x0 + ((t * lf.sp + lf.ph) % lf.span);
      if (x < x0 || x > x1) continue;
      ell(g, lf.c, x, lf.y + Math.sin(t * 0.001 + lf.ph) * 0.8, 2.2, 0.9, 0.3);
      ell(g, 'rgba(220,230,240,.12)', x, lf.y + 1.6, 3.4, 0.6);
    }
  }
  // Everything that stands in the water, down to its own waterline, over the water.
  const F = S.feet;
  g.drawImage(F.c, F.x, F.y, F.w, F.h);
}
