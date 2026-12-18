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
// Clouds as a moonlit night really shows them (Dec 15, after photographs of stratocumulus under a full moon): no outline at all,
// a mass of soft cells with a flatter, darker base, the tops toward the moon silvered, a bright lining only on the edge that
// faces the moon and only near it, thin parts letting the sky through, a few torn wisps trailing off the ends.
const CLOUDS = [
  { x: 70, y: 134, w: 280, h: 14, seed: 31, wisps: 3 },
  { x: 700, y: 34, w: 440, h: 22, seed: 32, wisps: 2 },
  { x: -520, y: 66, w: 330, h: 16, seed: 33, wisps: 2 },
  { x: 1180, y: 136, w: 360, h: 14, seed: 34, wisps: 2 },
];
function cloud(g, { x, y, w, h, seed, wisps = 2 }) {
  const q = g.getTransform().a;
  const r = seeded(seed);
  const pad = h * 3 + 40;
  const bx0 = x - pad;
  const by0 = y - h * 4 - pad;
  const bw = w + 2 * pad;
  const bh = h * 5 + 2 * pad;
  const k = Math.max(0.5, q / 2);
  const mk2 = () => {
    const c = canvas(Math.ceil(bw * k), Math.ceil(bh * k));
    const cg = c.getContext('2d');
    cg.setTransform(k, 0, 0, k, -bx0 * k, -by0 * k);
    return [c, cg];
  };
  // The cells: bigger and higher in the middle, a few heaped turrets, all sitting on one base line.
  const cells = [];
  const n = Math.round(w / 7);
  for (let i = 0; i < n; i++) {
    const u = r();
    const prof = Math.pow(Math.sin(u * Math.PI), 0.7);
    const rr = h * (0.45 + r() * 0.8) * (0.45 + prof * 0.75);
    cells.push([x + u * w, y - rr * 0.5 - h * prof * r() * 0.7, rr]);
  }
  for (let i = 0; i < 3; i++) {
    const u = 0.2 + r() * 0.6;
    const rr = h * (0.8 + r() * 0.5);
    cells.push([x + u * w, y - h * (0.9 + r() * 0.6), rr]);
  }
  // Torn wisps off the ends, stretched along the wind.
  const tails = [];
  for (let i = 0; i < wisps; i++) {
    const side = i % 2 ? 1 : -1;
    const ax = side > 0 ? x + w * (0.85 + r() * 0.2) : x + w * (0.15 - r() * 0.2);
    tails.push([ax, y - h * (0.2 + r() * 0.5), h * (2.2 + r() * 2.4), h * (0.22 + r() * 0.18), side]);
  }
  const mass = (cg, rgbs, grow = 1, dx = 0, dy = 0, a = 1) => {
    for (const [cx, cy, rr] of cells) glow(cg, rgbs, cx + dx, cy + dy, rr * 1.5 * grow, 0.95 * a, rr * 1.15 * grow);
    for (const [cx, cy, rx, ry] of tails) for (let k2 = 0; k2 < 3; k2++) glow(cg, rgbs, cx + dx + (k2 - 1) * rx * 0.45, cy + dy + (k2 - 1) * ry * 0.6, rx * (1 - Math.abs(k2 - 1) * 0.35) * grow, 0.4 * a, ry * grow);
  };
  // The body: one soft mass, then its own colour laid on it (top slate-blue, base darker than the sky's glow).
  const [M, mg] = mk2();
  mass(mg, '255,255,255', 1, 0, 0, 0.9);
  mass(mg, '255,255,255', 0.75, 0, 0, 0.6);
  // Each cell's denser core, firmer edged, so the cells read as heaps and not as a smear.
  for (let pass = 0; pass < 2; pass++) for (const [cx, cy, rr] of cells) glow(mg, '255,255,255', cx, cy, rr * 0.95, 0.85, rr * 0.8, true);
  // A flatter base: the underside eased off below the base line.
  mg.save();
  mg.globalCompositeOperation = 'destination-out';
  mg.fillStyle = vgrad(mg, y + h * 0.15, y + h * 1.1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
  mg.fillRect(bx0, y + h * 0.15, bw, bh);
  mg.restore();
  const mdx = MX - (x + w / 2);
  const mdy = MY - y;
  const md = Math.hypot(mdx, mdy) || 1;
  const near = clamp01(1 - md / 640);
  const [ux, uy] = [mdx / md, mdy / md];
  const [L, lg] = mk2();
  lg.drawImage(M, bx0, by0, bw, bh);
  lg.globalCompositeOperation = 'source-in';
  lg.fillStyle = vgrad(lg, y - h * 2.4, y + h * 0.6, [[0, `rgb(${Math.round(64 - near * 12)},${Math.round(78 - near * 10)},${Math.round(114 - near * 8)})`], [0.55, `rgb(${Math.round(40 - near * 8)},${Math.round(52 - near * 8)},${Math.round(84 - near * 6)})`], [1, 'rgb(22,30,56)']]);
  lg.fillRect(bx0, by0, bw, bh);
  // Moonlight on the side of each cell that faces the moon (a smaller, shifted mass), only where there is cloud.
  lg.globalCompositeOperation = 'source-atop';
  for (const [cx, cy, rr] of cells) glow(lg, '176,188,220', cx + ux * rr * 0.4, cy + uy * rr * 0.4 - rr * 0.25, rr * 0.8, (0.2 + near * 0.18) * (1 - near * 0.65), rr * 0.6, true);
  // Shade in the folds between cells, and the base.
  for (const [cx, cy, rr] of cells) if (r() < 0.55) glow(lg, '14,20,40', cx - ux * rr * 0.55, cy + rr * 0.55, rr * 0.85, 0.42, rr * 0.5);
  lg.fillStyle = vgrad(lg, y - h * 0.4, y + h * 0.6, [[0, 'rgba(10,14,30,0)'], [1, 'rgba(10,14,30,.55)']]);
  lg.fillRect(bx0, y - h * 0.4, bw, bh);
  lg.globalCompositeOperation = 'source-over';
  // The silver lining: the band of the mass nearest the moon, where it is thin and backlit.
  if (near > 0.2) {
    const [E, eg] = mk2();
    eg.drawImage(M, bx0, by0, bw, bh);
    eg.globalCompositeOperation = 'destination-out';
    eg.drawImage(M, bx0 - ux * h * 0.35, by0 - uy * h * 0.35, bw, bh);
    eg.drawImage(M, bx0 - ux * h * 0.2, by0 - uy * h * 0.2, bw, bh);
    eg.globalCompositeOperation = 'source-in';
    eg.fillStyle = 'rgb(246,242,224)';
    eg.fillRect(bx0, by0, bw, bh);
    // Strongest right by the moon, fading along the cloud.
    eg.globalCompositeOperation = 'destination-in';
    eg.setTransform(1, 0, 0, 1, 0, 0);
    const [sx, sy] = [(MX - bx0) * k, (MY - by0) * k];
    const rg = eg.createRadialGradient(sx, sy, MR * k * 0.6, sx, sy, MR * k * 4.2);
    rg.addColorStop(0, 'rgba(0,0,0,1)');
    rg.addColorStop(0.45, 'rgba(0,0,0,.45)');
    rg.addColorStop(1, `rgba(0,0,0,${(0.12 * near).toFixed(3)})`);
    eg.fillStyle = rg;
    eg.fillRect(0, 0, E.width, E.height);
    lg.globalAlpha = Math.min(1, 1.1 * near);
    lg.drawImage(E, bx0, by0, bw, bh);
    lg.globalAlpha = 1;
    // Where it crosses the moon, the disc's light comes through the thin edge as a glow in the cloud.
    if (Math.abs(MX - (x + w / 2)) < w / 2 + MR && Math.abs(MY - y) < h * 3 + MR) {
      lg.globalCompositeOperation = 'source-atop';
      glow(lg, '236,232,214', MX, MY + MR * 0.5, MR * 1.3, 0.22, MR * 0.8);
      lg.globalCompositeOperation = 'source-over';
    }
  }
  g.drawImage(L, bx0, by0, bw, bh);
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
  // Right of the moon the lit flanks face left; left of it, right. One line, easing over under the moon (Dec 17: two halves met at the
  // moon's x on a step and a ruled line down the hill).
  g.beginPath();
  g.moveTo(left - 60, base + 60);
  for (let x = left - 60; x <= left + wide + 60; x += 6) g.lineTo(x, fy(x - shift[0] * Math.tanh((x - MX) / 90)) + shift[1]);
  g.lineTo(left + wide + 60, base + 60);
  g.closePath();
  g.fillStyle = body;
  g.fill();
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
// Dec 15 rebuild after real halls (a temple's hondo, a lord's goten): hongawara roofs (round tiles over flat, end discs along the
// eave, a stacked-tile ridge with onigawara), rafter ends and bracket sets in the eave's shade, posts and head beams framing the
// bays, shoji in fine kumiko with a few lit, rain shutters closed on others, plaster and lattice windows upstairs, a hip at the
// left end turned toward the moon. All low in value and veiled: it should only reward a look.
const HALL = { x0: 660, x1: 1580, base: 474, terr: 446, eave1: 312, wall2: 284, eave2: 236, ridge: 152 };
const HALL_LIT = [1, 2, 5, 9, 10];
function hallRoof(g, x0, x1, eave, top, lift, r, posts = [], wall = null) {
  // A long roof seen from the front: its face from the eave up to the ridge, the eave turning up at the ends, tile rolls running down it.
  const ex = (u) => eave - lift * Math.pow(Math.abs(u * 2 - 1), 3);
  const pts = [];
  for (let k = 0; k <= 32; k++) {
    const u = k / 32;
    pts.push([mix(x0, x1, u), ex(u)]);
  }
  const inset = (x1 - x0) * 0.08;
  const face = [[x0 + inset, top], [x1 - inset, top], ...pts.slice().reverse()];
  // The hip at the left end, turned toward the moon: a narrow face, lighter, its tiles running down at a slant.
  const hip = [[x0 + inset, top], pts[0], [x0 + inset * 0.12, mix(top, ex(0), 0.45)]];
  path(g, hip);
  g.fillStyle = vgrad(g, top, eave, [[0, '#28324a'], [1, '#1a2236']]);
  g.fill();
  g.save();
  path(g, hip);
  g.clip();
  for (let k = 1; k < 9; k++) {
    const t = k / 9;
    const [ax, ay] = [mix(x0 + inset, pts[0][0], t), mix(top, pts[0][1], t)];
    g.strokeStyle = 'rgba(160,176,214,.1)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(ax - inset * 0.5, ay - (ex(0) - top) * 0.12);
    g.stroke();
  }
  g.restore();
  // The hip at the right end, turned from the moon: the same narrow face, darker.
  const hipR = [[x1 - inset, top], pts[32], [x1 - inset * 0.12, mix(top, ex(1), 0.45)]];
  path(g, hipR);
  g.fillStyle = vgrad(g, top, eave, [[0, '#121a2c'], [1, '#0c1220']]);
  g.fill();
  path(g, face);
  g.fillStyle = vgrad(g, top, eave, [[0, '#1e2740'], [0.55, '#161d30'], [1, '#121827']]);
  g.fill();
  g.save();
  path(g, face);
  g.clip();
  // Round tiles (marugawara) over the flat: each roll a little cylinder, lit on the moon's side, the channel between in shade,
  // each tile's lap a soft dark seam a hand's length down, the seams staggered roll to roll.
  for (let x = x0, i = 0; x < x1; x += 6.5, i++) {
    const u = (x - x0) / (x1 - x0);
    const yb = ex(u);
    const a = 0.07 + 0.04 * hash(x, 3);
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.fillRect(x + 3.4, top, 2.4, yb - top);
    g.fillStyle = `rgba(150,166,204,${a.toFixed(3)})`;
    g.fillRect(x, top, 1.3, yb - top);
    g.fillStyle = `rgba(150,166,204,${(a * 0.45).toFixed(3)})`;
    g.fillRect(x + 1.3, top, 1.2, yb - top);
    g.fillStyle = 'rgba(0,0,0,.12)';
    for (let y = top + (i % 2) * 4.5; y < yb - 2; y += 9) g.fillRect(x, y, 3.2, 0.7);
  }
  // Age: soft darker drifts where lichen and soot sit, a paler run where rain washes it.
  for (let k = 0; k < Math.round((x1 - x0) / 120); k++) {
    const cx = mix(x0, x1, r());
    ell(g, r() < 0.6 ? 'rgba(6,8,14,.14)' : 'rgba(170,184,214,.05)', cx, mix(top, eave, 0.35 + r() * 0.5), 20 + r() * 40, 5 + r() * 6);
  }
  // Moonlight across the roof as one soft sheet, brighter toward the ridge; the lower slope where it curves flatter darker.
  g.fillStyle = vgrad(g, top, eave, [[0, 'rgba(160,176,214,.12)'], [0.7, 'rgba(160,176,214,0)'], [1, 'rgba(4,6,12,.12)']]);
  g.fillRect(x0 - inset, top, x1 - x0 + 2 * inset, eave - top);
  g.restore();
  // The eave: the end discs of the round tiles in a row (each with a faint boss), the flat tiles' scalloped lip between, the dark
  // fascia under them, then in the eave's shade the rafter ends in a row and a bracket set over every post.
  // The roof's thickness under its tiles: the soffit in deep shade (rafters, boards) from the fascia back to the wall, so the roof sits
  // on the house and doesn't float; at each corner a diagonal corner rafter (sumigi) out from the wall's top to the lifted eave.
  path(g, [...pts.map(([x, y]) => [x, y + 1]), ...pts.slice().reverse().map(([x, y]) => [x, y + 11])]);
  g.fillStyle = 'rgba(5,7,12,.94)';
  g.fill();
  g.strokeStyle = '#090c14';
  g.lineWidth = 3.4;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + 2.2) : g.moveTo(x, y + 2.2)));
  g.stroke();
  if (wall) {
    for (const [wx, ux] of [[wall[0], 0], [wall[1], 1]]) {
      const [cx, cy] = pts[ux * 32];
      const wy = ex(ux) + 13;
      // The soffit's boards running in under the overhang, fanned toward the corner, faint.
      for (let k = 1; k < 7; k++) {
        const t = k / 7;
        const fx = mix(cx, wx, t);
        g.strokeStyle = 'rgba(120,132,166,.07)';
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(fx, ex(ux) + 4.5 + Math.abs(cy - ex(ux)) * (1 - t));
        g.lineTo(wx + (ux ? -2 : 2), wy);
        g.stroke();
      }
      g.strokeStyle = '#05070c';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(wx, wy + 2);
      g.lineTo(cx + (ux ? -2 : 2), cy + 4);
      g.stroke();
      g.strokeStyle = 'rgba(150,166,204,.14)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(wx, wy + 0.8);
      g.lineTo(cx + (ux ? -2 : 2), cy + 2.8);
      g.stroke();
      // A bracket set at the corner post under it.
      g.fillStyle = '#0b0e17';
      g.fillRect(wx - 5, wy + 1, 10, 2.4);
      g.fillRect(wx - 3, wy + 4.6, 6, 2.2);
    }
  }
  for (let x = x0 + 1.5; x < x1 - 1; x += 6.5) {
    const y = ex((x - x0) / (x1 - x0));
    ell(g, '#1a2132', x + 1, y + 0.6, 1.9, 1.7);
    ell(g, 'rgba(150,166,204,.16)', x + 0.4, y + 0.1, 1, 0.8);
    ell(g, 'rgba(0,0,0,.35)', x + 1.4, y + 0.9, 0.6, 0.6);
  }
  g.strokeStyle = 'rgba(120,132,166,.16)';
  g.lineWidth = 0.6;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - 1.6) : g.moveTo(x, y - 1.6)));
  g.stroke();
  // Rafter ends (taruki): small square ends in a row under the fascia, catching a little of the water's light.
  for (let x = x0 + 4; x < x1 - 3; x += 4.2) {
    const y = ex((x - x0) / (x1 - x0)) + 4;
    g.fillStyle = 'rgba(110,122,156,.14)';
    g.fillRect(x, y, 1.8, 1.8);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x, y + 1.8, 1.8, 0.5);
  }
  // A bronze wind bell (futaku) hung from the corner that turns up at the left end, its clapper plate under it.
  {
    const [cx, cy] = pts[1];
    g.strokeStyle = 'rgba(10,12,18,.8)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(cx, cy + 3);
    g.lineTo(cx, cy + 7);
    g.stroke();
    g.fillStyle = '#141824';
    g.beginPath();
    g.moveTo(cx - 1.4, cy + 7);
    g.lineTo(cx + 1.4, cy + 7);
    g.lineTo(cx + 2.4, cy + 12);
    g.lineTo(cx - 2.4, cy + 12);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(176,150,92,.3)';
    g.fillRect(cx - 1.9, cy + 8, 0.7, 3.6);
    g.fillStyle = '#10141e';
    g.fillRect(cx - 1.1, cy + 13, 2.2, 3.2);
  }
  // The hip ridges (kudamune): a stacked-tile ridge down each hip to the corner, its lip lit on the moon's side.
  for (const [ax, bx, by, lit] of [[x0 + inset, pts[0][0] + 2, pts[0][1] - 1, 0.16], [x1 - inset, pts[32][0] - 2, pts[32][1] - 1, 0.08]]) {
    g.strokeStyle = '#090c15';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(ax, top);
    g.lineTo(bx, by);
    g.stroke();
    g.strokeStyle = `rgba(160,174,210,${lit})`;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(ax - 0.8, top - 1);
    g.lineTo(bx - 0.8, by - 1.2);
    g.stroke();
  }
  // Bracket sets (tokyo): a bearing block on the post, arms out each side with blocks on their ends, a second tier wider.
  for (const px of posts) {
    const y = ex((px - x0) / (x1 - x0)) + 6.5;
    const tier = (yy, w, h) => {
      g.fillStyle = '#0b0e17';
      g.fillRect(px - w / 2, yy, w, h);
      for (const bx of [px - w / 2, px - 1.6, px + w / 2 - 3.2]) {
        g.fillStyle = '#121725';
        g.fillRect(bx, yy - 2, 3.2, 2.2);
        g.fillStyle = 'rgba(150,166,204,.12)';
        g.fillRect(bx, yy - 2, 3.2, 0.5);
      }
      g.fillStyle = 'rgba(150,166,204,.08)';
      g.fillRect(px - w / 2, yy, 0.8, h);
    };
    tier(y + 2, 18, 2.2);
    tier(y + 6.6, 11, 2.2);
    g.fillStyle = '#0d111b';
    g.fillRect(px - 2.5, y + 8.8, 5, 3);
  }
}
function hall(g, r, bare) {
  const { x0, x1, base, terr, eave1, wall2, eave2, ridge } = HALL;
  // The stone terrace out of the water: big dressed blocks, each its own grey with a soft lit top and a dark foot, damp at the water,
  // steps down to a landing at its left end.
  g.fillStyle = '#161c2c';
  g.fillRect(x0 - 10, terr, x1 - x0 + 20, base - terr + 2);
  for (let y = terr, row = 0; y < base; y += 9, row++) {
    for (let x = x0 - 10 - (row % 2) * 13; x < x1 + 10; ) {
      const w = 20 + hash(x, y) * 10;
      const a = Math.max(x0 - 10, x);
      g.fillStyle = `rgba(${130 + hash(x, y + 1) * 40},${142 + hash(x, y + 2) * 30},${176},${(0.06 + hash(x, y + 3) * 0.06).toFixed(3)})`;
      g.fillRect(a + 0.6, y + 0.6, x + w - a - 1.2, 7.8);
      g.fillStyle = 'rgba(170,184,214,.07)';
      g.fillRect(a + 0.6, y + 0.6, x + w - a - 1.2, 0.8);
      g.fillStyle = 'rgba(4,6,12,.25)';
      g.fillRect(a + 0.6, y + 7.4, x + w - a - 1.2, 1);
      x += w;
    }
  }
  g.fillStyle = vgrad(g, base - 14, base + 2, [[0, 'rgba(10,18,22,0)'], [1, 'rgba(10,18,22,.72)']]);
  g.fillRect(x0 - 10, base - 14, x1 - x0 + 20, 16);
  for (let k = 0; k < 4; k++) {
    g.fillStyle = k % 2 ? '#1b2234' : '#20283c';
    g.fillRect(x0 - 40 + k * 8, terr + k * 7, 34, 7);
    g.fillStyle = 'rgba(160,176,214,.12)';
    g.fillRect(x0 - 40 + k * 8, terr + k * 7, 34, 0.9);
    g.fillStyle = 'rgba(4,6,12,.3)';
    g.fillRect(x0 - 40 + k * 8, terr + k * 7 + 6, 34, 1);
  }
  // The ground storey: deep in the veranda's shade, one bay between each pair of posts.
  g.fillStyle = '#0f1420';
  g.fillRect(x0, eave1 + 4, x1 - x0, terr - eave1 - 4);
  const bay = 64;
  const posts1 = [];
  for (let x = x0 + 8, i = 0; x < x1 - 8; x += bay, i++) {
    posts1.push(x + 1.5);
    const lit = HALL_LIT.includes(i);
    const shut = !lit && i % 3 === 0;
    const w = bay - 10;
    const top = eave1 + 26;
    const h = terr - top - 18;
    if (shut) {
      // Rain shutters (amado) closed: upright boards, each edge a faint line, a bar across.
      g.fillStyle = '#151a28';
      g.fillRect(x + 5, top, w, h);
      for (let bx = x + 5; bx < x + 5 + w; bx += 6.8) {
        g.fillStyle = 'rgba(150,166,204,.06)';
        g.fillRect(bx, top, 0.7, h);
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(bx + 6, top, 0.6, h);
      }
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(x + 5, top + h * 0.5, w, 1.4);
    } else {
      // Shoji: paper in a fine grid (kumiko), a heavier frame, a wainscot board at the foot; the lit ones warm, brighter low
      // where the lamp stands, the grid printed dark on them.
      g.fillStyle = lit ? '#5e4a32' : '#1a2030';
      g.fillRect(x + 5, top, w, h);
      if (lit) {
        g.fillStyle = vgrad(g, top, top + h, [[0, 'rgba(255,190,116,.38)'], [0.7, 'rgba(255,176,96,.5)'], [1, 'rgba(255,160,80,.3)']]);
        g.fillRect(x + 5, top, w, h);
      }
      const grid = lit ? 'rgba(40,24,10,.55)' : 'rgba(8,10,18,.35)';
      g.fillStyle = grid;
      for (const panel of [0, 1]) {
        const px = x + 5 + (panel * w) / 2;
        const pw = w / 2;
        g.fillRect(px, top, 1.2, h);
        for (let k = 1; k < 4; k++) g.fillRect(px + (k * pw) / 4, top, 0.5, h - 7);
        for (let k = 1; k < 8; k++) g.fillRect(px, top + (k * (h - 7)) / 8, pw, 0.5);
      }
      g.fillStyle = lit ? 'rgba(46,30,14,.8)' : '#111622';
      g.fillRect(x + 5, top + h - 7, w, 7);
      if (lit) {
        // Someone's shadow on the paper, now and then (a seated figure, soft).
        if (i === 5) ell(g, 'rgba(60,34,14,.35)', x + 5 + w * 0.62, top + h - 14, 5, 8);
        g.fillStyle = 'rgba(255,214,160,.18)';
        g.fillRect(x + 5, top, w, 0.8);
      }
    }
    // The post: round, its moonlit side a soft line, its foot on a stone.
    g.fillStyle = '#0b0e17';
    g.fillRect(x - 2, eave1 + 6, 7, terr - eave1 - 6);
    g.fillStyle = 'rgba(150,166,204,.12)';
    g.fillRect(x - 1.2, eave1 + 6, 1.2, terr - eave1 - 6);
    g.fillStyle = 'rgba(150,166,204,.05)';
    g.fillRect(x + 0.2, eave1 + 6, 1.6, terr - eave1 - 6);
    g.fillStyle = '#171c2a';
    g.fillRect(x - 3.5, terr - 18, 10, 2.5);
  }
  // Head beam (nageshi) across the posts, and the transom over the shoji.
  g.fillStyle = '#0c101a';
  g.fillRect(x0, eave1 + 18, x1 - x0, 5);
  g.fillStyle = 'rgba(150,166,204,.08)';
  g.fillRect(x0, eave1 + 18, x1 - x0, 0.8);
  // The house's end: a heavy corner post, the wall going dark as it turns away from the moon.
  g.fillStyle = vgrad(g, eave1, terr, [[0, '#0a0d16'], [1, '#0d111b']]);
  g.fillRect(x0 - 4, eave1 + 2, 9, terr - eave1 - 2);
  g.fillStyle = 'rgba(150,166,204,.14)';
  g.fillRect(x0 - 4, eave1 + 2, 1.2, terr - eave1 - 2);
  // The veranda (engawa): its board edge catching a little light, a low rail with small posts.
  g.fillStyle = '#121725';
  g.fillRect(x0 - 6, terr - 3, x1 - x0 + 12, 3);
  g.fillStyle = 'rgba(150,166,204,.1)';
  g.fillRect(x0 - 6, terr - 3, x1 - x0 + 12, 0.7);
  g.fillStyle = '#0d111c';
  g.fillRect(x0, terr - 16, x1 - x0, 2.5);
  g.fillRect(x0, terr - 9, x1 - x0, 1.4);
  for (let x = x0 + 4; x < x1; x += 16) {
    g.fillRect(x, terr - 16, 1.8, 13);
    g.fillStyle = 'rgba(150,166,204,.07)';
    g.fillRect(x, terr - 16, 0.6, 13);
    g.fillStyle = '#0d111c';
  }
  g.fillStyle = 'rgba(150,166,204,.08)';
  g.fillRect(x0, terr - 16, x1 - x0, 0.6);
  g.fillStyle = vgrad(g, eave1, eave1 + 30, [[0, 'rgba(4,6,12,.75)'], [1, 'rgba(4,6,12,0)']]);
  g.fillRect(x0, eave1, x1 - x0, 30);
  // The upper storey, set back: posts, plaster panels gone blue in the night, lattice windows (renji), one lit in four.
  const u0 = x0 + 70;
  const u1 = x1 - 70;
  g.fillStyle = '#111624';
  g.fillRect(u0, eave2 + 2, u1 - u0, wall2 - eave2 + 2);
  const posts2 = [];
  for (let x = x0 + 96, i = 0; x < x1 - 96; x += 46, i++) {
    const lit = i % 4 === 2;
    // The plaster panel round the window.
    g.fillStyle = 'rgba(120,134,170,.12)';
    g.fillRect(x - 6, eave2 + 8, 42, wall2 - eave2 - 10);
    g.fillStyle = 'rgba(4,6,12,.3)';
    g.fillRect(x - 6, wall2 - 8, 42, 6);
    g.fillStyle = lit ? 'rgba(220,160,90,.5)' : '#171d2e';
    g.fillRect(x, eave2 + 16, 30, 22);
    g.fillStyle = lit ? 'rgba(40,24,10,.6)' : 'rgba(6,8,14,.7)';
    for (let bx = x + 2; bx < x + 30; bx += 3.6) g.fillRect(bx, eave2 + 16, 1.2, 22);
    g.fillStyle = 'rgba(8,10,18,.8)';
    g.fillRect(x - 1, eave2 + 15, 32, 1.4);
    g.fillRect(x - 1, eave2 + 37.6, 32, 1.6);
    g.fillStyle = 'rgba(150,166,204,.1)';
    g.fillRect(x - 1, eave2 + 39.2, 32, 0.6);
    // A post between the panels.
    g.fillStyle = '#0b0e17';
    g.fillRect(x - 10, eave2 + 6, 4, wall2 - eave2 - 4);
    g.fillStyle = 'rgba(150,166,204,.1)';
    g.fillRect(x - 10, eave2 + 6, 0.9, wall2 - eave2 - 4);
    posts2.push(x - 8);
  }
  g.fillStyle = '#0c101a';
  g.fillRect(u0, eave2 + 6, u1 - u0, 3);
  g.fillStyle = vgrad(g, eave2, eave2 + 22, [[0, 'rgba(4,6,12,.7)'], [1, 'rgba(4,6,12,0)']]);
  g.fillRect(u0, eave2, u1 - u0, 22);
  // The lower roof, round the whole ground storey (its overhang an honest 30, held by corner rafters out of the walls' tops).
  hallRoof(g, x0 - 30, x1 + 30, eave1, wall2 + 4, 14, r, posts1, [x0, x1]);
  // Past the upper storey's ends, the lower roof's side slopes rise back to it under the upper roof's overhang: tiles running out
  // sideways, deep in that overhang's shade (where the sky showed through and the upper roof floated).
  const ur0 = u0 - 30;
  const ur1 = u1 + 30;
  // Each runs from the storey's end out to where the lower roof's hip starts, and straight up to the upper eave's corner rafter.
  const hip1 = (x1 - x0 + 60) * 0.08;
  for (const [a, b, d] of [[x0 - 30 + hip1 - 2, u0, -1], [u1, x1 + 30 - hip1 + 2, 1]]) {
    const poly = d < 0 ? [[a, wall2 + 5], [b, wall2 + 5], [b, eave2 + 4], [a, eave2 + 12]] : [[a, wall2 + 5], [b, wall2 + 5], [b, eave2 + 12], [a, eave2 + 4]];
    fillPts(g, poly, '#121828');
    g.save();
    path(g, poly);
    g.clip();
    for (let y = eave2 + 4; y < wall2 + 5; y += 3.1) {
      g.fillStyle = 'rgba(150,166,204,.07)';
      g.fillRect(a, y, b - a, 1);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(a, y + 1.9, b - a, 0.8);
    }
    g.fillStyle = vgrad(g, eave2, wall2 + 5, [[0, 'rgba(3,4,8,.92)'], [0.6, 'rgba(3,4,8,.55)'], [1, 'rgba(3,4,8,.25)']]);
    g.fillRect(a, eave2, b - a, wall2 + 5 - eave2);
    g.restore();
    // Where the slope meets the storey's end: a dark seam and the corner post down to it.
    g.fillStyle = '#080b12';
    g.fillRect(d < 0 ? u0 - 3 : u1, eave2 + 2, 3, wall2 + 4 - eave2);
  }
  // Where the upper storey stands on the lower roof: a dark seam and its shade on the tiles just below it.
  g.fillStyle = '#070910';
  g.fillRect(u0, wall2 + 2, u1 - u0, 2.6);
  g.fillStyle = vgrad(g, wall2 + 4, wall2 + 12, [[0, 'rgba(3,4,8,.55)'], [1, 'rgba(3,4,8,0)']]);
  g.fillRect(u0 - 6, wall2 + 4, u1 - u0 + 12, 8);
  hallRoof(g, ur0, ur1, eave2, ridge, 18, r, posts2, [u0, u1]);
  // The ridge: stacked noshi tiles (thin dark courses, each with a pale lip), a round cap over them, onigawara at its ends.
  // Its ends meet the hip ridges where they start, so the ridge neither overhangs the hips nor stops short of them.
  const rx0 = ur0 + (ur1 - ur0) * 0.08 - 6;
  const rw = ur1 - ur0 - 2 * (rx0 - ur0);
  for (let k = 0; k < 4; k++) {
    const y = ridge - 2 - k * 2.4;
    g.fillStyle = k % 2 ? '#0c0f19' : '#0e121d';
    g.fillRect(rx0 + k * 1.5, y, rw - k * 3, 2.4);
    g.fillStyle = 'rgba(160,172,204,.1)';
    g.fillRect(rx0 + k * 1.5, y, rw - k * 3, 0.5);
  }
  g.fillStyle = '#0b0e17';
  g.fillRect(rx0 + 6, ridge - 13, rw - 12, 3.5);
  g.fillStyle = 'rgba(190,196,214,.16)';
  g.fillRect(rx0 + 6, ridge - 13, rw - 12, 0.9);
  for (const ex of [rx0 - 6, rx0 + rw - 6]) {
    g.fillStyle = '#0c0f19';
    g.beginPath();
    g.moveTo(ex, ridge + 2);
    g.lineTo(ex + 1, ridge - 18);
    g.quadraticCurveTo(ex + 2, ridge - 28, ex + 8, ridge - 26);
    g.quadraticCurveTo(ex + 14, ridge - 24, ex + 12, ridge - 18);
    g.lineTo(ex + 14, ridge + 2);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(160,172,204,.12)';
    g.fillRect(ex + 1, ridge - 18, 0.8, 19);
    ell(g, 'rgba(201,162,74,.45)', ex + 7, ridge - 10, 2.4, 2.4);
    ell(g, 'rgba(10,8,4,.6)', ex + 7, ridge - 10, 1, 1);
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

// ---------- Kalpe's bridge: granite piers with cutwaters, laminated lacquer arch ribs, the deck, the rail at its back, the gate ----------
// Dec 15 rebuild after real arched timber bridges (Kintai-kyo, the drum bridges of shrine gardens): dressed granite piers with a
// cutwater to the front and a capstone course; stacked cantilever beams (hanegi) out of each pier under the deck's ends; two
// laminated ribs bound with iron bands, tied together across, spandrel posts up to the deck; a koran rail with giboshi on its posts.
const PIERS = DECK ? [[DECK.x + 8, DECK.x + 52], [DECK.x + DECK.w - 52, DECK.x + DECK.w - 8]] : [];
const PIER_Z = 13;
const CAP_Y = DECK ? DECK.y + 9 : 0;
const BODY_Y = CAP_Y + 8;
const PROW = 9;
// Granite in moonlight, and black lacquer over keyaki: worn to the wood on its arrises, a dull sheen on its faces.
const GRANITE = { lit: [134, 134, 136], body: [82, 84, 90], shade: [40, 42, 50], dark: [16, 17, 22] };
const LACQUER = { lit: [108, 82, 62], body: [56, 41, 31], shade: [24, 18, 13], dark: [26, 18, 12], end: [132, 98, 66] };
const LACQUER_BACK = { lit: [60, 48, 40], body: [30, 23, 19], shade: [14, 11, 9], dark: [16, 11, 8], end: [70, 54, 40] };
// Courses by height (world numbers from the cap down), one list for every face of a pier so its joints meet round the corners.
const COURSES = (() => {
  const out = [];
  for (let y = BODY_Y, k = 0; y < WATER + 14; k++) {
    const h = [12, 14, 11, 13][k % 4];
    out.push([y, Math.min(h, WATER + 14 - y)]);
    y += h;
  }
  return out;
})();
// One face of dressed granite on the screen quad q (u along, v down: v=0 at world y0, v=1 at world y1), W world units wide.
// Blocks in courses, each its own grey, pillowed (lit chamfer on top and toward the moon, a dark foot), a few spalled corners and
// lichen patches, rain streaks down from the joints, the damp band and the tide line at the water.
function stoneFace(g, q, W, y0, y1, f, seed, o = {}) {
  const M = faceMap(q);
  const r = seeded(seed);
  const H = y1 - y0;
  const vy = (y) => (y - y0) / H;
  fillPts(g, q, rgb(tone(GRANITE, f), -26));
  g.save();
  path(g, q);
  g.clip();
  const jw = 0.7;
  COURSES.forEach(([cy, ch], row) => {
    if (cy + ch < y0 || cy > y1) return;
    const rr = seeded(seed * 7 + row * 131 + (o.course ?? 0));
    let u = -(o.shift ?? 0) - rr() * 14 - (row % 2) * 9;
    while (u < W) {
      const bw = 15 + rr() * 14 + (row % 4 === 0 ? 6 : 0);
      const a = Math.max(0, u) / W;
      const b = Math.min(W, u + bw) / W;
      u += bw;
      if (b - a < 0.6 / W) continue;
      const t = (rr() - 0.5) * 18;
      const va = vy(cy) + jw / H;
      const vb = vy(cy + ch) - jw / H;
      const du = jw / W;
      const body = tone(GRANITE, f);
      polyUV(g, M, [[a + du, va], [b - du, va], [b - du, vb], [a + du, vb]], rgb(body, t));
      // Pillow: the block's face bellies out, so its top and the moon's side catch light, its foot and far side go dark.
      const ch1 = 1.3 / H;
      polyUV(g, M, [[a + du, va], [b - du, va], [b - du - 1.2 / W, va + ch1], [a + du + 1.2 / W, va + ch1]], rgb(GRANITE.lit, 10 + t, 0.22 + f * 0.3));
      if (o.litLeft !== false) polyUV(g, M, [[a + du, va], [a + du + 1.3 / W, va + ch1], [a + du + 1.3 / W, vb - ch1], [a + du, vb]], rgb(GRANITE.lit, t, 0.1 + f * 0.18));
      polyUV(g, M, [[a + du, vb - 1.6 / H], [b - du, vb - 1.6 / H], [b - du, vb], [a + du, vb]], 'rgba(10,12,18,.32)');
      polyUV(g, M, [[b - du - 1.1 / W, va], [b - du, va], [b - du, vb], [b - du - 1.1 / W, vb]], 'rgba(10,12,18,.2)');
      // A soft tonal patch on most blocks (the grain of the stone, big and quiet, never speckle).
      if (rr() < 0.7) polyUV(g, M, ovalUV(mix(a, b, 0.25 + rr() * 0.5), mix(va, vb, 0.3 + rr() * 0.4), (b - a) * (0.18 + rr() * 0.2), (vb - va) * 0.3), rr() < 0.5 ? 'rgba(230,232,240,.06)' : 'rgba(14,16,24,.1)');
      // A spalled corner now and then: a chip out of the arris, its broken face in shade.
      if (rr() < 0.16) {
        const right = rr() < 0.5;
        const cu = right ? b - du : a + du;
        const s = right ? -1 : 1;
        polyUV(g, M, [[cu, va], [cu + s * (3 + rr() * 3) / W, va], [cu, va + (3 + rr() * 2) / H]], 'rgba(12,14,20,.55)');
        polyUV(g, M, [[cu + s * 0.6 / W, va + 0.5 / H], [cu + s * 2.4 / W, va + 0.5 / H], [cu + s * 0.6 / W, va + 2 / H]], rgb(GRANITE.lit, 0, 0.18));
      }
      // Lichen: pale grey-green rosettes on the lit, dry upper courses.
      if (cy < WATER - 30 && rr() < 0.18) {
        const lu = mix(a, b, rr());
        const lv = mix(va, vb, rr());
        polyUV(g, M, ovalUV(lu, lv, (2 + rr() * 3) / W, (1.5 + rr() * 2) / H), 'rgba(150,164,140,.2)');
        polyUV(g, M, ovalUV(lu + 0.6 / W, lv + 0.3 / H, 1.1 / W, 0.8 / H), 'rgba(176,186,160,.22)');
      }
    }
  });
  // Rain streaks: soft dark runs down from a few joints, longest under the cap.
  for (let k = 0; k < Math.round(W / 9); k++) {
    const su = r();
    const sv = vy(BODY_Y) + r() * 0.1;
    const len = 0.15 + r() * 0.35;
    polyUV(g, M, [[su - 0.6 / W, sv], [su + (1 + r() * 2) / W, sv], [su + 0.4 / W, sv + len], [su - 0.2 / W, sv + len * 0.9]], `rgba(12,14,20,${(0.07 + r() * 0.07).toFixed(3)})`);
  }
  // The damp: dark and faintly green to a wandering line, the tide mark a pale band over it.
  const wl = wander(seed + 7, 2.2, 7);
  const top = [];
  for (let s = 0; s <= 1.0001; s += 0.04) top.push([s, vy(WATER - 12 + wl(s * W + seed))]);
  polyUV(g, M, [...top, [1, 1.2], [0, 1.2]], 'rgba(12,22,20,.55)');
  lineUV(g, M, top.map(([u, v]) => [u, v - 1.2 / H]), 'rgba(196,204,206,.12)', 1.1);
  polyUV(g, M, [...top.map(([u, v]) => [u, v + 3 / H]), [1, 1.2], [0, 1.2]], 'rgba(30,46,38,.25)');
  g.restore();
}
// The capstone course: long slabs out past the pier on every side, a chamfered lit edge, butterfly cramps across their joints,
// the shadow it throws on the stone under it.
function capCourse(g, [x0, x1], i) {
  const zf = -PIER_Z - 3;
  const inner = i === 0 ? x1 + 3 : x0 - 3;
  const sq = [P(inner, CAP_Y, zf), P(inner, CAP_Y, PIER_Z + 3), P(inner, CAP_Y + 8, PIER_Z + 3), P(inner, CAP_Y + 8, zf)];
  fillPts(g, sq, rgb(tone(GRANITE, litOf([i === 0 ? 1 : -1, 0, 0]) * 0.8), -12));
  // Its shadow on the pier's face and the cutwater's cap below it.
  const sh = [P(x0 - 3, CAP_Y + 8, zf + 3), P(x1 + 3, CAP_Y + 8, zf + 3), P(x1 + 3, CAP_Y + 13, zf + 3), P(x0 - 3, CAP_Y + 13, zf + 3)];
  g.fillStyle = vgrad(g, sh[0][1], sh[2][1], [[0, 'rgba(6,8,14,.55)'], [1, 'rgba(6,8,14,0)']]);
  path(g, sh);
  g.fill();
  const q = [P(x0 - 3, CAP_Y, zf), P(x1 + 3, CAP_Y, zf), P(x1 + 3, CAP_Y + 8, zf), P(x0 - 3, CAP_Y + 8, zf)];
  const f = litOf([0, 0, -1]) * 0.85;
  const W = x1 - x0 + 6;
  const r = seeded(6201 + i);
  const M = faceMap(q);
  fillPts(g, q, rgb(tone(GRANITE, f), -16));
  // Three slabs, each its own grey; the chamfer along the top catching the moon; the arris below in shade.
  let u = 0;
  for (let k = 0; k < 3; k++) {
    const w = k < 2 ? (0.28 + r() * 0.12) : 1 - u;
    const a = u;
    const b = Math.min(1, u + w);
    polyUV(g, M, [[a + 0.5 / W, 0.04], [b - 0.5 / W, 0.04], [b - 0.5 / W, 0.96], [a + 0.5 / W, 0.96]], rgb(tone(GRANITE, f), -14 + (r() - 0.5) * 14));
    polyUV(g, M, ovalUV(mix(a, b, 0.3 + r() * 0.4), 0.55, (b - a) * 0.3, 0.3), r() < 0.5 ? 'rgba(220,222,230,.05)' : 'rgba(10,12,18,.12)');
    if (k) {
      // A butterfly cramp let in across the joint, flush, dark iron, a rust stain under it.
      const c = a;
      polyUV(g, M, [[c - 3 / W, 0.3], [c, 0.42], [c + 3 / W, 0.3], [c + 3 / W, 0.62], [c, 0.5], [c - 3 / W, 0.62]], 'rgba(22,22,26,.85)');
      polyUV(g, M, [[c - 1.5 / W, 0.62], [c + 1 / W, 0.62], [c + 0.6 / W, 1], [c - 1.2 / W, 1]], RUST + '.16)');
    }
    u = b;
  }
  polyUV(g, M, [[0, 0], [1, 0], [1, 0.14], [0, 0.14]], rgb(GRANITE.lit, 6, 0.42));
  polyUV(g, M, [[0, 0.84], [1, 0.84], [1, 1], [0, 1]], 'rgba(8,10,16,.4)');
  lineUV(g, M, [[0, 0.14], [1, 0.14]], 'rgba(8,10,16,.25)', 0.4);
}
function pier(g, [x0, x1], i) {
  const xc = (x0 + x1) / 2;
  const zf = -PIER_Z;
  const foot = WATER + 14;
  // The side toward the middle (the batter: 3 out at the water).
  const inner = i === 0 ? 1 : -1;
  const xi = i === 0 ? x1 : x0;
  const sq = [P(xi, BODY_Y, zf), P(xi, BODY_Y, PIER_Z), P(xi + inner * 3, foot, PIER_Z), P(xi + inner * 3, foot, zf)];
  stoneFace(g, sq, 2 * PIER_Z, BODY_Y, foot, litOf([inner, 0, 0]) * 0.8, 6111 + i, { shift: PIER_Z * 2 + 7, litLeft: false });
  // The front: a cutwater to the front, its two faces meeting on a sharp arris, a pyramid cap on it under the slab.
  const ct = BODY_Y + 5;
  const tip = [xc, zf - PROW];
  const L = [[x0, zf], tip];
  const R = [tip, [x1, zf]];
  // The flat face above the cutwater's cap.
  const fq = [P(x0, BODY_Y, zf), P(x1, BODY_Y, zf), P(x1, ct, zf), P(x0, ct, zf)];
  stoneFace(g, fq, x1 - x0, BODY_Y, ct, litOf([0, 0, -1]), 6121 + i);
  const wL = Math.hypot(xc - x0, PROW);
  const nL = [-PROW / wL, 0, -(xc - x0) / wL];
  const nR = [PROW / wL, 0, -(xc - x0) / wL];
  for (const [[a, b], n, k] of [[L, nL, 0], [R, nR, 1]]) {
    const ax = a[0] + (a[0] < xc ? -3 : a[0] > xc ? 3 : 0);
    const bx = b[0] + (b[0] < xc ? -3 : b[0] > xc ? 3 : 0);
    const q = [P(a[0], ct, a[1]), P(b[0], ct, b[1]), P(bx, foot, b[1]), P(ax, foot, a[1])];
    stoneFace(g, q, wL, ct, foot, litOf(n), 6131 + i * 7 + k, { shift: k * wL, course: k * 3 });
  }
  // The arris of the cutwater: a lit line where the moon's face turns.
  g.strokeStyle = 'rgba(214,222,236,.3)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(...P(xc, ct + 2, zf - PROW));
  g.lineTo(...P(xc, WATER - 6, zf - PROW));
  g.stroke();
  // Its cap: two sloped faces up to the pier's face.
  const apex = [xc, BODY_Y - 0.5, zf];
  const ltop = [x0 - 1, ct, zf + 0.5];
  const rtop = [x1 + 1, ct, zf + 0.5];
  const tp = [xc, ct + 0.5, zf - PROW - 1];
  const cL = [P3(ltop), P3(apex), P3(tp)];
  const cR = [P3(apex), P3(rtop), P3(tp)];
  fillPts(g, cL, rgb(tone(GRANITE, litOf([-0.45, -0.75, -0.48]) * 0.85), -4));
  fillPts(g, cR, rgb(tone(GRANITE, litOf([0.45, -0.75, -0.48]) * 0.85), -10));
  // Weathered darker toward its foot, where spray reaches.
  for (const tri of [cL, cR]) {
    g.save();
    path(g, tri);
    g.clip();
    g.fillStyle = vgrad(g, tri[1][1], tri[2][1] + 2, [[0, 'rgba(8,10,16,0)'], [1, 'rgba(8,10,16,.3)']]);
    g.fillRect(...P(x0 - 4, BODY_Y - 2, zf - PROW - 2), x1 - x0 + 10, 14);
    g.restore();
  }
  g.strokeStyle = 'rgba(230,234,244,.32)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(...P3(apex));
  g.lineTo(...P3(tp));
  g.stroke();
  g.strokeStyle = 'rgba(8,10,16,.5)';
  g.beginPath();
  g.moveTo(...P3(ltop));
  g.lineTo(...P3(tp));
  g.lineTo(...P3(rtop));
  g.stroke();
  capCourse(g, [x0, x1], i);
  // A stone corbel out of the inner side at the water, where the ribs spring.
  const cx0 = i === 0 ? x1 + 3 : x0 - 13;
  box(g, [cx0, 488, 0], [cx0 + 10, 488, 0], [0, 1, 0], 6, [0, 0, 1], PIER_Z + 0.5, { lit: GRANITE.lit, body: GRANITE.body, shade: GRANITE.shade, dark: GRANITE.dark, end: [130, 134, 144] }, 6141 + i, { noEnds: [0, 1], lift: -0.22 });
}
// The ribs: their centre line, from corbel to corbel, rising 50 at the crown.
const RIB_A = PIERS.length ? PIERS[0][1] + 4 : 0;
const RIB_B = PIERS.length ? PIERS[1][0] - 4 : 0;
const ribY = (x) => 482 - Math.sin(clamp01((x - RIB_A) / (RIB_B - RIB_A)) * Math.PI) * 46;
const RIB_W = 12;
const RIB_T = 7;
const ribN = (x) => {
  const dy = ribY(x + 0.5) - ribY(x - 0.5);
  const l = Math.hypot(1, dy);
  return [dy / l, -1 / l];
};
const ribAt = (x, v) => {
  const [nx, ny] = ribN(x);
  return [x + nx * (0.5 - v) * RIB_W, ribY(x) + ny * (0.5 - v) * RIB_W];
};
// One laminated rib at depth z: three layers glued and pegged, their scarf joints staggered, iron bands with bolts round it,
// the lacquer's sheen along its back, worn to the wood on the arris, gilt shoes where it beds on the corbels.
function rib(g, z, pal, seed, lift = 0) {
  const zf = z - RIB_T / 2;
  const zb = z + RIB_T / 2;
  const N = Math.ceil((RIB_B - RIB_A) / 3);
  const xs = Array.from({ length: N + 1 }, (_, k) => mix(RIB_A, RIB_B, k / N));
  // Its back (the extrados), seen from above, lit where it faces the moon.
  for (let k = 0; k < N; k++) {
    const [a, b] = [xs[k], xs[k + 1]];
    const [ax, ay] = ribAt(a, 0);
    const [bx, by] = ribAt(b, 0);
    const n = ribN((a + b) / 2);
    const f = litOf([n[0], n[1], 0]) + lift;
    fillPts(g, [P(ax - 0.2, ay, zf), P(bx + 0.2, by, zf), P(bx + 0.2, by, zb), P(ax - 0.2, ay, zb)], rgb(tone(pal, f)));
  }
  // A sheen down the middle of the back, and the worn arris at its front edge.
  const line = (v, zz) => xs.map((x) => P(...ribAt(x, v), zz));
  const stroke = (pts, c, w) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  };
  const wv = wander(seed + 3, 1, 24);
  for (let k = 0; k < N; k++) {
    const s = wv(xs[k]);
    const x = xs[k];
    const n = ribN(x);
    const f = litOf([n[0], n[1], 0]);
    const [ax, ay] = ribAt(x, 0);
    const [bx, by] = ribAt(xs[k + 1], 0);
    stroke([P(ax, ay, z - 0.6), P(bx, by, z - 0.6)], `rgba(210,206,196,${(Math.max(0, 0.06 + 0.12 * f + 0.06 * s) * (1 + lift)).toFixed(3)})`, 1.2);
    stroke([P(ax, ay, zf + 0.3), P(bx, by, zf + 0.3)], rgb(pal.end, 10, Math.max(0, 0.22 + 0.2 * s) * (1 + lift * 2)), 0.7);
  }
  // The front face.
  const front = [...line(0, zf), ...line(1, zf).reverse()];
  const ff = litOf([0, 0, -1]) + lift;
  path(g, front);
  g.fillStyle = rgb(tone(pal, ff));
  g.fill();
  g.save();
  path(g, front);
  g.clip();
  const r = seeded(seed);
  // Weathering: the lacquer gone dull in long patches, darker runs where water sits on the lower curve.
  for (let k = 0; k < 9; k++) {
    const x = mix(RIB_A, RIB_B, r());
    const [px, py] = P(...ribAt(x, 0.5), zf);
    ell(g, r() < 0.5 ? 'rgba(170,150,130,.07)' : 'rgba(6,4,2,.16)', px, py, 10 + r() * 22, 3.2, Math.atan2(-ribN(x)[0], -ribN(x)[1]) * -1);
  }
  // The three layers: two glue lines along it, and each layer's scarf joints, staggered so none line up.
  for (const v of [1 / 3, 2 / 3]) stroke(line(v, zf), 'rgba(4,3,2,.7)', 0.5);
  for (let layer = 0; layer < 3; layer++) {
    const v0 = layer / 3;
    const v1 = (layer + 1) / 3;
    for (let x = RIB_A + 30 + layer * 26 + r() * 10; x < RIB_B - 22; x += 72 + r() * 16) {
      const [a0, a1] = ribAt(x - 3, v0 + 0.02);
      const [b0, b1] = ribAt(x + 3, v1 - 0.02);
      stroke([P(a0, a1, zf), P(b0, b1, zf)], 'rgba(4,3,2,.8)', 0.55);
      const [c0, c1] = ribAt(x + 0.8, v0 + 0.06);
      ell(g, rgb(pal.end, -30), ...P(c0, c1, zf), 0.7, 0.7);
    }
  }
  // Grain: long faint runs following the curve.
  for (let k = 0; k < 7; k++) {
    const v = (k + 0.5) / 7 + (r() - 0.5) * 0.06;
    let x = RIB_A + r() * 30;
    while (x < RIB_B - 6) {
      const x1 = Math.min(RIB_B - 4, x + 30 + r() * 60);
      const pts = [];
      for (let xx = x; xx <= x1; xx += 3) pts.push(P(...ribAt(xx, v + Math.sin(xx / 13 + k) * 0.03), zf));
      stroke(pts, r() < 0.6 ? 'rgba(0,0,0,.22)' : rgb(pal.end, -20, 0.14), 0.35);
      x = x1 + 10 + r() * 30;
    }
  }
  // The lit arris along the top of the face, the dark one along its foot.
  stroke(line(0.03, zf), rgb(pal.lit, 30, 0.42 * (1 + lift)), 0.6);
  stroke(line(0.97, zf), 'rgba(0,0,0,.5)', 0.8);
  g.restore();
  // Iron bands round it at the joints of the spandrel posts: across the face and over its back, bolted through.
  for (const x of RIB_BANDS) {
    const n = ribN(x);
    const [t0x, t0y] = ribAt(x - 1.5, 0);
    const [t1x, t1y] = ribAt(x + 1.5, 0);
    const [b0x, b0y] = ribAt(x - 1.5, 1);
    const [b1x, b1y] = ribAt(x + 1.5, 1);
    const fi = litOf([n[0], n[1], 0]) + lift;
    fillPts(g, [P(t0x, t0y, zf - 0.3), P(t1x, t1y, zf - 0.3), P(t1x, t1y, zb), P(t0x, t0y, zb)], `rgb(${Math.round(34 + fi * 40)},${Math.round(35 + fi * 40)},${Math.round(40 + fi * 44)})`);
    fillPts(g, [P(t0x, t0y, zf - 0.3), P(t1x, t1y, zf - 0.3), P(b1x, b1y + 0.4, zf - 0.3), P(b0x, b0y + 0.4, zf - 0.3)], `rgb(${Math.round(24 + (ff - lift) * 30 + lift * 30)},${Math.round(25 + ff * 30)},${Math.round(29 + ff * 34)})`);
    fillPts(g, [P(t1x, t1y, zf - 0.3), P(t1x + 2.4, t1y + 0.6, zf), P(b1x + 1.6, b1y + 1.5, zf), P(b1x, b1y, zf - 0.3)], RUST + `${(0.2 * (1 + lift)).toFixed(3)})`);
    stroke([P(t0x, t0y, zf - 0.3), P(b0x, b0y, zf - 0.3)], `rgba(190,196,210,${(0.14 + 0.2 * (1 + lift)).toFixed(3)})`, 0.35);
    for (const v of [0.3, 0.72]) {
      const [bx, by] = P(...ribAt(x, v), zf - 0.3);
      ell(g, '#0b0c0e', bx, by, 0.8, 0.8);
      ell(g, `rgba(170,176,190,${(0.16 + 0.2 * (1 + lift)).toFixed(3)})`, bx - 0.25, by - 0.25, 0.3, 0.3);
    }
  }
  // The gilt shoes (kazari kanagu) where it beds on the corbels: copper gilt, hammered, studded, dulled to bronze.
  for (const [x, d] of [[RIB_A, 1], [RIB_B, -1]]) {
    const xs2 = d > 0 ? [x - 1, x + 9] : [x - 9, x + 1];
    const pts = [...[0, 1].map((k) => P(...ribAt(xs2[k], -0.06), zf - 0.4)), ...[1, 0].map((k) => P(...ribAt(xs2[k], 1.06), zf - 0.4))];
    fillPts(g, pts, lift < -0.1 ? '#4c3a1c' : '#7a5a22');
    const pts2 = [...[0, 1].map((k) => P(...ribAt(xs2[k], 0.04), zf - 0.5)), ...[1, 0].map((k) => P(...ribAt(xs2[k], 0.3), zf - 0.5))];
    fillPts(g, pts2, lift < -0.1 ? 'rgba(160,126,60,.5)' : GILT);
    stroke([P(...ribAt(xs2[d > 0 ? 1 : 0], -0.06), zf - 0.4), P(...ribAt(xs2[d > 0 ? 1 : 0], 1.06), zf - 0.4)], 'rgba(20,12,4,.8)', 0.6);
    for (const v of [0.2, 0.5, 0.8]) {
      const [sx, sy] = P(...ribAt(x + d * 6.5, v), zf - 0.5);
      ell(g, lift < -0.1 ? '#8a7040' : GILT_LIT, sx, sy, 0.7, 0.7);
    }
  }
}
// Where the spandrel posts stand on the rib (and its bands are).
const RIB_BANDS = PIERS.length ? Array.from({ length: 9 }, (_, k) => mix(RIB_A + 46, RIB_B - 46, k / 8)) : [];
function spandrels(g, z, pal, seed) {
  RIB_BANDS.forEach((x, k) => {
    const [, ty] = ribAt(x, 0);
    if (ty - CAP_Y < 3) return;
    member(g, x, ty + 0.5, x, CAP_Y - 1, z, 4.6, 4.6, pal, seed + k * 13, { noEnds: [0, 1] });
  });
}
// Cross ties between the ribs, seen from above between the posts, wedged through with pegs.
function crossTies(g, pal) {
  RIB_BANDS.filter((_, k) => k % 2 === 1).forEach((x, k) => {
    const [, ty] = ribAt(x + 6, 0);
    depthTie(g, x + 6, ty - 1.5, PIER_Z - 4, -PIER_Z + 4, 4, 4.4, pal, 6301 + k * 7);
  });
}
// The stacked cantilevers out of each pier's inner side (hanegi): the top one longest, each end capped in gilt copper.
function cantilevers(g, [x0, x1], i, z, pal, seed) {
  const d = i === 0 ? 1 : -1;
  const face = i === 0 ? x1 : x0;
  [[CAP_Y + 2.6, 30], [CAP_Y + 8, 21], [CAP_Y + 13.4, 12]].forEach(([y, len], k) => {
    const a = face - d * 2;
    const b = face + d * len;
    member(g, Math.min(a, b), y, Math.max(a, b), y, z, 5.2, 7, pal, seed + k * 19, { noEnds: d > 0 ? [0] : [1] });
    // The cap on its end: a sleeve of gilt copper over the last few units, studded, its edge dark.
    const zf = z - 3.5;
    const e0 = b - d * 4;
    const q = [P(e0, y - 2.9, zf - 0.2), P(b + d * 0.3, y - 2.9, zf - 0.2), P(b + d * 0.3, y + 2.9, zf - 0.2), P(e0, y + 2.9, zf - 0.2)];
    fillPts(g, q, z > 0 ? '#4c3a1c' : '#80602a');
    fillPts(g, [q[0], q[1], P(b + d * 0.3, y - 1.4, zf - 0.2), P(e0, y - 1.4, zf - 0.2)], z > 0 ? 'rgba(170,134,64,.5)' : GILT);
    const end = [P(b + d * 0.3, y - 2.9, zf - 0.2), P(b + d * 0.3, y - 2.9, z + 3.7), P(b + d * 0.3, y + 2.9, z + 3.7), P(b + d * 0.3, y + 2.9, zf - 0.2)];
    fillPts(g, end, z > 0 ? '#3a2c16' : '#5e4620');
    for (const v of [-1.2, 1.4]) ell(g, z > 0 ? '#8a7040' : GILT_LIT, ...P(e0 + d * 2, y + v, zf - 0.3), 0.55, 0.55);
  });
}
// The rail at the deck's back (koran): squared lacquer posts, a broad top rail (kasagi), a mid rail, a sill on the deck;
// bronze giboshi on the end and middle posts; their names cut small in the top rail.
const RAIL_Z = DZ - 2;
function railBack(g) {
  const x0 = DECK.x + 2;
  const x1 = DECK.x + DECK.w - 2;
  const y = DECK.y;
  const n = 8;
  const pal = LACQUER;
  const xs = Array.from({ length: n + 1 }, (_, k) => x0 + 4 + (k * (x1 - x0 - 8)) / n);
  member(g, x0, y - 2, x1, y - 2, RAIL_Z, 3.4, 4, pal, 8101, { lift: -0.08 });
  member(g, x0 + 2, y - 17, x1 - 2, y - 17, RAIL_Z, 2.8, 3.4, pal, 8102);
  xs.forEach((x, k) => member(g, x, y, x, y - 32, RAIL_Z, 5.4, 5.4, pal, 8110 + k * 7, { noEnds: [0] }));
  member(g, x0 - 3, y - 33.6, x1 + 3, y - 33.6, RAIL_Z, 3.6, 6.6, pal, 8103);
  // The top rail's ends: gilt caps.
  for (const [ex, d] of [[x0 - 3, 1], [x1 + 3, -1]]) {
    const q = [P(ex, y - 35.4, RAIL_Z - 3.3), P(ex + d * 4, y - 35.4, RAIL_Z - 3.3), P(ex + d * 4, y - 31.8, RAIL_Z - 3.3), P(ex, y - 31.8, RAIL_Z - 3.3)];
    fillPts(g, q, '#7a5a22');
    fillPts(g, [q[0], q[1], P(ex + d * 4, y - 34.4, RAIL_Z - 3.3), P(ex, y - 34.4, RAIL_Z - 3.3)], GILT);
  }
  // Giboshi: a collar, the bulb drawn to a point, the moon on its left, its foot in shade.
  xs.forEach((x, k) => {
    if (!(k === 0 || k === n || k === n / 2)) return;
    const [bx, by] = P(x, y - 35.6, RAIL_Z);
    const s = sOf(RAIL_Z);
    const bulb = g.createLinearGradient(bx - 4 * s, 0, bx + 4 * s, 0);
    bulb.addColorStop(0, '#f0d898');
    bulb.addColorStop(0.28, '#c9a24a');
    bulb.addColorStop(0.7, '#6e5222');
    bulb.addColorStop(1, '#2c200c');
    g.fillStyle = '#4a3616';
    g.fillRect(bx - 3.6 * s, by - 2.4 * s, 7.2 * s, 2.6 * s);
    g.fillStyle = bulb;
    g.fillRect(bx - 3.2 * s, by - 2.2 * s, 6.4 * s, 1.2 * s);
    g.beginPath();
    g.moveTo(bx - 3 * s, by - 2.6 * s);
    g.bezierCurveTo(bx - 5.4 * s, by - 6 * s, bx - 3.2 * s, by - 9.4 * s, bx, by - 12.4 * s);
    g.bezierCurveTo(bx + 3.2 * s, by - 9.4 * s, bx + 5.4 * s, by - 6 * s, bx + 3 * s, by - 2.6 * s);
    g.closePath();
    g.fill();
    ell(g, 'rgba(255,244,210,.55)', bx - 1.7 * s, by - 6.4 * s, 0.7 * s, 1.6 * s, -0.3);
    g.fillStyle = 'rgba(40,28,10,.5)';
    g.fillRect(bx - 3 * s, by - 3.6 * s, 6 * s, 0.6 * s);
  });
  // Two names cut into the top rail (Nov 8, his: too small to read), near the middle.
  g.strokeStyle = 'rgba(14,8,4,.6)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const [nx, ny] = P(470 + k * 3.2, y - 34.6, RAIL_Z - 3.4);
    g.moveTo(nx, ny);
    g.lineTo(nx + 1.4, ny + 1.6);
  }
  g.stroke();
}
// Their banner on a pole at each end of the bridge, the cloth toward the gate: black, their crest in gold, a gold hem. No red.
function banner(g, x, foot, f) {
  const top = foot - 92;
  const BZ = DZ - 4;
  member(g, x, foot, x, top, BZ, 3.6, 3.6, LACQUER, 99, { noEnds: [0] });
  onPlane(g, VX, BZ, () => {
    const knob = g.createLinearGradient(x - 2.4, 0, x + 2.4, 0);
    knob.addColorStop(0, '#ecd08a');
    knob.addColorStop(0.4, '#b48c3c');
    knob.addColorStop(1, '#3c2c10');
    g.fillStyle = knob;
    g.beginPath();
    g.ellipse(x, top - 2.4, 2.3, 2.8, 0, 0, TAU);
    g.fill();
  });
  member(g, x, top + 6, x + f * 18, top + 6, BZ, 2.4, 2.4, LACQUER, 98);
  onPlane(g, VX, BZ, () => {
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
  });
}
// The whole bridge under its deck, back to front.
function bridgeFrame(g) {
  rib(g, PIER_Z - 4, LACQUER_BACK, 6401, -0.22);
  spandrels(g, PIER_Z - 4, LACQUER_BACK, 6411);
  PIERS.forEach((p, i) => cantilevers(g, p, i, PIER_Z - 4, LACQUER_BACK, 6421 + i * 50));
  crossTies(g, LACQUER_BACK);
  PIERS.forEach((p, i) => pier(g, p, i));
  rib(g, -PIER_Z + 4, LACQUER, 6501);
  spandrels(g, -PIER_Z + 4, LACQUER, 6511);
  PIERS.forEach((p, i) => cantilevers(g, p, i, -PIER_Z + 4, LACQUER, 6521 + i * 50));
}
// ---------- The gate on the bridge: four posts under a deep tiled roof, you inside it ----------
// Dec 15, later (Adrian: "make it 3d, 4 pillars, meaning add 2 more at the front, and when im below it, make it look like im inside").
// After the four-legged gate (shikyakumon): posts front and back, tied by through-beams (nuki), a gabled roof of round tiles on two
// rows of rafters. The back pair stand behind you and are baked with the world; the front pair, their tie and their stone feet are in
// front of you, on their own layer (`gateFront`), drawn over the fighters and always solid; while you stand under the roof the inside
// darkens round you and its lantern warms you. The front pair stand a little wider than the back so all four read at once
// (the camera is almost straight in front of the gate, where a true square would hide each back post behind its front one).
const GZ_B = 10;
const GZ_F = -11;
const ROOF_Z = 20;
const ROOF_DROP = 12;
const POSTS_B = GATE ? [GATE.x + 19, GATE.x + GATE.w - 19] : [];
const POSTS_F = GATE ? [GATE.x + 7, GATE.x + GATE.w - 7] : [];
const NUKI_Y = GATE ? GATE.y + 27 : 0;
// A round lacquer post on its stone at depth z: the moon's sheen down its left, the grain faint, gilt bands at its head and foot.
function roundPost(g, px, z, top, foot, seed) {
  box(g, [px - 6.5, foot - 3, z], [px + 6.5, foot - 3, z], [0, 1, 0], 3, [0, 0, 1], 5.5, { ...GRANITE, end: [124, 126, 134] }, seed, { noEnds: [0, 1] });
  onPlane(g, VX, z, () => {
    const r = 4.1;
    const post = g.createLinearGradient(px - r, 0, px + r, 0);
    post.addColorStop(0, '#2e2018');
    post.addColorStop(0.16, '#715440');
    post.addColorStop(0.3, '#3c2a1e');
    post.addColorStop(0.68, '#1a120c');
    post.addColorStop(1, '#070504');
    g.fillStyle = '#040302';
    g.fillRect(px - r - 0.5, top, 2 * r + 1, foot - 6 - top);
    g.fillStyle = post;
    g.fillRect(px - r, top, 2 * r, foot - 6 - top);
    const rr = seeded(seed);
    for (let k = 0; k < 3; k++) {
      const gx = px - 2 + rr() * 4.4;
      g.fillStyle = `rgba(0,0,0,${(0.18 + rr() * 0.12).toFixed(3)})`;
      g.fillRect(gx, top + 6 + rr() * 8, 0.35, foot - top - 26);
    }
    // Worn to the wood where hands and feet rub, low down.
    g.fillStyle = 'rgba(150,112,80,.12)';
    g.fillRect(px - r, foot - 19, 2 * r, 11);
    for (const [cy, h] of [[top + 1, 3.2], [foot - 11, 3.4]]) {
      const band = g.createLinearGradient(px - r - 0.6, 0, px + r + 0.6, 0);
      band.addColorStop(0, '#9a7632');
      band.addColorStop(0.2, '#f0d48e');
      band.addColorStop(0.42, '#c9a24a');
      band.addColorStop(1, '#3e2c10');
      g.fillStyle = band;
      g.fillRect(px - r - 0.6, cy, 2 * r + 1.2, h);
      g.fillStyle = 'rgba(30,18,6,.65)';
      g.fillRect(px - r - 0.6, cy + h - 0.6, 2 * r + 1.2, 0.6);
      g.fillStyle = 'rgba(255,240,200,.35)';
      g.fillRect(px - r - 0.6, cy, 2 * r + 1.2, 0.4);
    }
    // Its shade on the stone and the boards at its foot.
    g.fillStyle = 'rgba(4,6,12,.35)';
    g.fillRect(px + r - 0.5, foot - 6, 5, 1.2);
  });
}
// A through-beam across a pair of posts at depth z, out past them each side, its ends sleeved in gilt, a wedge where it leaves a post.
function nuki(g, xs, z, pal, seed) {
  const [a, b] = xs;
  member(g, a - 9, NUKI_Y, b + 9, NUKI_Y, z, 4.6, 5.2, pal, seed, { noEnds: [0, 1] });
  onPlane(g, VX, z - 2.7, () => {
    for (const [ex, d] of [[a - 9, 1], [b + 9, -1]]) {
      const x0 = d > 0 ? ex : ex - 4.6;
      g.fillStyle = '#6e5020';
      g.fillRect(x0, NUKI_Y - 2.5, 4.6, 5);
      g.fillStyle = GILT;
      g.fillRect(x0, NUKI_Y - 2.5, 4.6, 1.6);
      g.fillStyle = 'rgba(30,18,6,.7)';
      g.fillRect(d > 0 ? x0 + 4 : x0, NUKI_Y - 2.5, 0.6, 5);
    }
    for (const px of xs)
      for (const d of [-1, 1]) {
        const wx = px + d * 5.4;
        fillPts(g, [[wx - 0.9, NUKI_Y - 3.4], [wx + 0.9, NUKI_Y - 3.4], [wx + 0.6, NUKI_Y + 2.6], [wx - 0.6, NUKI_Y + 2.6]], '#2a1d14');
        g.fillStyle = 'rgba(150,112,80,.3)';
        g.fillRect(wx - 0.9, NUKI_Y - 3.4, 1.8, 0.5);
      }
  });
}
// Behind you: the back pair, their tie, the lantern hung from the ridge beam inside.
function gateBack(g) {
  const foot = DECK.y;
  nuki(g, POSTS_B, GZ_B, LACQUER_BACK, 7101);
  POSTS_B.forEach((px, i) => roundPost(g, px, GZ_B, GATE.y + 6, foot, 7111 + i));
  onPlane(g, VX, GATE_IN.z, () => {
    const { x, y, s } = GATE_IN;
    g.strokeStyle = '#120c06';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x, GATE.y + 8);
    g.lineTo(x, y);
    g.stroke();
    chochin(g, x, y, s);
    clanCrest(g, x, y + 4 + s * 1.3, s * 0.5, 'rgba(70,26,10,.8)', 'rgba(255,210,140,.0)');
  });
}
// In front of you: the front pair, their tie (drawn on its own layer, over the fighters).
function gateFront(g) {
  const foot = DECK.y;
  POSTS_F.forEach((px, i) => roundPost(g, px, GZ_F, GATE.y + 8, foot, 7211 + i));
  nuki(g, POSTS_F, GZ_F, LACQUER, 7201);
}
// The roof: gabled, its ridge the floor you stand on, both slopes sagging a little (sori) and lifting at the corners; round tiles in
// rolls down the front slope with their laps, end discs along the eave, a lacquer fascia, two rows of rafter ends under it, barge boards
// at the gables, a stacked ridge with an end tile standing at each end.
function gateRoof(g) {
  const { x, y, w } = GATE;
  const xr0 = x - 3;
  const xr1 = x + w + 3;
  const xe0 = x - 9;
  const xe1 = x + w + 9;
  const lift = (u) => 4.2 * Math.pow(Math.abs(u * 2 - 1), 3);
  const sag = (s) => s * 1.32 - 0.32 * s * s;
  // A point on the front slope: u along it (0 left gable, 1 right), s down it (0 ridge, 1 eave).
  const at = (u, s, dz = 0) => P(mix(mix(xr0, xr1, u), mix(xe0, xe1, u), s), y + 4 + (ROOF_DROP - 4) * sag(s) - lift(u) * s * s, -(ROOF_Z * s) - dz);
  const N = 24;
  const edge = (s) => Array.from({ length: N + 1 }, (_, k) => at(k / N, s));
  const ridge = edge(0);
  const eave = edge(1);
  // The slope's body: dark under the tiles, lighter toward the ridge (the moon catches the upper rolls).
  path(g, [...ridge, ...eave.slice().reverse()]);
  g.fillStyle = vgrad(g, y + 2, y + 26, [[0, '#3b4252'], [1, '#1d212a']]);
  g.fill();
  g.save();
  path(g, [...ridge, ...eave.slice().reverse()]);
  g.clip();
  // Rolls (marugawara) over the pans (hiragawara): each roll a tube lit on its left, its shadow on the pan to its right, laps every course.
  const rolls = Math.round((xe1 - xe0) / 6);
  const wv = wander(1209, 1, 9);
  for (let i = 0; i <= rolls; i++) {
    const u = (i + 0.5) / (rolls + 1);
    const du = 1.15 / (xe1 - xe0);
    const S = 16;
    const L = [];
    const Rt = [];
    const Sh = [];
    for (let k = 0; k <= S; k++) {
      const s = k / S;
      L.push(at(u - du, s, 0.1));
      Rt.push(at(u + du, s, 0.1));
      Sh.push(at(u + du * 2.6, s));
    }
    // The pan's channel shadow, then the roll.
    fillPts(g, [...Rt, ...Sh.slice().reverse()], 'rgba(6,8,12,.55)');
    fillPts(g, [...L, ...Rt.slice().reverse()], rgb([78, 86, 102], Math.round(wv(i * 6) * 8)));
    g.strokeStyle = 'rgba(170,182,206,.42)';
    g.lineWidth = 0.55;
    g.beginPath();
    L.forEach(([px, py], k) => (k ? g.lineTo(px + 0.25, py) : g.moveTo(px + 0.25, py)));
    g.stroke();
    g.strokeStyle = 'rgba(8,10,14,.6)';
    g.lineWidth = 0.45;
    g.beginPath();
    Rt.forEach(([px, py], k) => (k ? g.lineTo(px - 0.2, py) : g.moveTo(px - 0.2, py)));
    g.stroke();
    // Laps: each course's lower lip a shade darker under it, the upper edge of the next lit.
    for (let k = 1; k < 10; k++) {
      const s = k / 10;
      const [ax, ay] = at(u - du, s);
      const [bx, by] = at(u + du, s);
      g.fillStyle = 'rgba(6,8,12,.5)';
      g.fillRect(ax, Math.min(ay, by), bx - ax, 0.55);
      g.fillStyle = 'rgba(190,200,220,.18)';
      g.fillRect(ax, Math.min(ay, by) - 0.45, bx - ax, 0.4);
    }
  }
  // Age: a few soft drifts of dark down the slope where rain runs, a little lichen near the eave.
  const rr = seeded(1213);
  for (let k = 0; k < 7; k++) {
    const u = rr();
    const [cx, cy] = at(u, 0.35 + rr() * 0.5);
    ell(g, `rgba(10,12,16,${(0.12 + rr() * 0.1).toFixed(3)})`, cx, cy, 2 + rr() * 5, 4 + rr() * 5);
  }
  for (let k = 0; k < 10; k++) {
    const [cx, cy] = at(rr(), 0.8 + rr() * 0.18);
    ell(g, `rgba(120,132,108,${(0.08 + rr() * 0.08).toFixed(3)})`, cx, cy, 1 + rr() * 2, 0.6 + rr() * 0.6);
  }
  g.restore();
  // Barge boards (hafu) at the gables: their thick top edge down each end of the slope, gilt caps at the ridge and the eave.
  for (const u of [0, 1]) {
    const pts = Array.from({ length: 13 }, (_, k) => at(u, k / 12, 0.4));
    const d = u ? 1 : -1;
    fillPts(g, [...pts.map(([px, py]) => [px + d * 0.4, py]), ...pts.slice().reverse().map(([px, py]) => [px + d * 3.2, py + 0.6])], u ? '#160f0a' : '#2a1e16');
    g.strokeStyle = u ? 'rgba(90,70,54,.4)' : 'rgba(170,132,100,.5)';
    g.lineWidth = 0.5;
    g.beginPath();
    pts.forEach(([px, py], k) => (k ? g.lineTo(px + d * 0.5, py) : g.moveTo(px + d * 0.5, py)));
    g.stroke();
    for (const k of [3, 7]) {
      const [px, py] = pts[k];
      fillPts(g, [[px + d * 0.4, py - 1.4], [px + d * 3.2, py - 1.1], [px + d * 3.2, py + 1.9], [px + d * 0.4, py + 1.6]], GILT);
      ell(g, '#5a4218', px + d * 1.8, py + 0.3, 0.55, 0.55);
    }
  }
  // The eave: a lacquer fascia following the curve, round end tiles along its top, rafter ends in two rows under it.
  const fascia = eave.map(([px, py]) => [px, py + 0.6]);
  const under = eave.map(([px, py]) => [px, py + 3.8]);
  path(g, [...fascia, ...under.slice().reverse()]);
  g.fillStyle = vgrad(g, eave[N / 2][1], eave[N / 2][1] + 4, [[0, '#3a2a1e'], [0.3, '#22170f'], [1, '#0c0806']]);
  g.fill();
  g.strokeStyle = 'rgba(160,124,92,.3)';
  g.lineWidth = 0.4;
  g.beginPath();
  fascia.forEach(([px, py], k) => (k ? g.lineTo(px, py + 0.25) : g.moveTo(px, py + 0.25)));
  g.stroke();
  // Two rows of rafter ends: flying rafters (square, gilt-capped) over base rafters (round), the soffit's shade behind them.
  const soff = eave.map(([px, py]) => [px, py + 3.6]);
  const soff2 = eave.map(([px, py]) => [px, py + 8.2]);
  path(g, [...soff, ...soff2.slice().reverse()]);
  g.fillStyle = 'rgba(6,5,6,.92)';
  g.fill();
  for (let i = 1; i < rolls; i++) {
    const u = i / rolls;
    const [px, py] = at(u, 1, -0.8);
    fillPts(g, [[px - 1.1, py + 4], [px + 1.1, py + 4], [px + 1.1, py + 5.9], [px - 1.1, py + 5.9]], '#2a1e15');
    g.fillStyle = 'rgba(201,162,74,.75)';
    g.fillRect(px - 1.1, py + 4, 2.2, 0.55);
    g.fillStyle = 'rgba(255,236,190,.25)';
    g.fillRect(px - 1.1, py + 4, 0.6, 1.9);
    if (i % 2) continue;
    const [qx, qy] = at(u + 0.5 / rolls, 1, -1.6);
    ell(g, '#1f160f', qx, qy + 7.1, 0.95, 0.95);
    ell(g, 'rgba(160,124,90,.35)', qx - 0.3, qy + 6.8, 0.4, 0.4);
  }
  // End discs (nokimarugawara) on each roll's foot, a raised boss on each; pans between them curled.
  for (let i = 0; i <= rolls; i++) {
    const u = (i + 0.5) / (rolls + 1);
    const [px, py] = at(u, 1, 0.3);
    ell(g, '#14171d', px, py + 0.5, 1.75, 1.6);
    ell(g, '#3c4352', px, py + 0.3, 1.45, 1.3);
    ell(g, 'rgba(200,210,230,.38)', px - 0.45, py - 0.2, 0.6, 0.45);
    ell(g, '#20242c', px + 0.1, py + 0.45, 0.55, 0.5);
  }
  // Gilt corner caps where the eave lifts.
  for (const k of [0, N]) {
    const [px, py] = eave[k];
    ell(g, GILT, px, py + 2.2, 2.4, 2.6);
    ell(g, GILT_LIT, px - 0.7, py + 1.4, 0.9, 0.9);
    ell(g, 'rgba(40,26,8,.7)', px + 0.6, py + 3.4, 1.2, 0.7);
  }
  // The ridge you stand on: courses of flat tiles stacked (noshigawara), each lip lit, under a cream mortar cap whose top line is the
  // brightest thing in the middle of the picture.
  const [r0x, r0y] = P(xr0 - 1, y, 0);
  const [r1x] = P(xr1 + 1, y, 0);
  g.fillStyle = '#14171d';
  g.fillRect(r0x, r0y + 1.6, r1x - r0x, 4.6);
  for (const [cy, a] of [[r0y + 2.6, 0.32], [r0y + 4.1, 0.24]]) {
    g.fillStyle = `rgba(160,172,196,${a})`;
    g.fillRect(r0x, cy, r1x - r0x, 0.45);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(r0x, cy + 0.45, r1x - r0x, 0.5);
  }
  g.fillStyle = '#b9b2a0';
  g.fillRect(r0x, r0y, r1x - r0x, 2);
  const wr = wander(1205, 1, 12);
  for (let xx = r0x; xx < r1x; xx += 3) {
    g.fillStyle = `rgba(255,250,232,${(0.5 + 0.25 * wr(xx)).toFixed(3)})`;
    g.fillRect(xx, r0y, 3.1, 0.9);
  }
  // An end tile (onigawara) standing at each end, a gilt crest disc on it, its lit left edge.
  for (const ex of [r0x - 1.5, r1x + 1.5]) {
    g.fillStyle = '#171a21';
    g.beginPath();
    g.moveTo(ex - 4.4, r0y + 6.2);
    g.lineTo(ex - 4, r0y - 4.5);
    g.quadraticCurveTo(ex - 3.4, r0y - 9.4, ex, r0y - 9.6);
    g.quadraticCurveTo(ex + 3.4, r0y - 9.4, ex + 4, r0y - 4.5);
    g.lineTo(ex + 4.4, r0y + 6.2);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(200,210,232,.32)';
    g.fillRect(ex - 3.9, r0y - 4.5, 0.8, 10);
    ell(g, '#5a4218', ex, r0y - 1.2, 2.1, 2.1);
    ell(g, GILT, ex - 0.1, r0y - 1.4, 1.75, 1.75);
    ell(g, GILT_LIT, ex - 0.6, r0y - 1.9, 0.6, 0.6);
  }
}
export const GATE_LAMPS = GATE ? [{ x: GATE.x - 4, y: GATE.y + 20, s: 3.8 }, { x: GATE.x + GATE.w + 4, y: GATE.y + 20, s: 3.8 }] : [];
const GATE_IN = GATE ? { x: GATE.x + GATE.w / 2, y: GATE.y + 33, s: 4.4, z: 3 } : null;
// Where the gate's front layer sits in the world, and whether you're under its roof (feet on the bridge between the front posts).
const GATE_BOX = GATE ? [GATE.x - 30, GATE.y - 14, GATE.w + 60, DECK.y - GATE.y + 34] : null;
const underGate = (p) => !!p && !!GATE && p.x > POSTS_F[0] - 2 && p.x < POSTS_F[1] + 2 && p.y > GATE.y + 24 && p.y < DECK.y + 3;
let you = null;
let inside = 0;
let insideAt = 0;
// client.js: you (the predicted you), each frame before the front is drawn; null when there's no you.
export const setYou = (p) => (you = p ? { x: p.x, y: p.y } : null);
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
// It hangs live (Dec 17, sim.js `moveHang`): never in the arena's picture, stamped over it with its platform dx, dy off its rest. Leaned
// from the sheave, so the ropes slant and stretch while the boards stay level under everyone's feet, a hair of tilt with the swing.
const HOIST_BOX = [376, 74, 128, 156];
let hoistPic = null;
// Where the fight last drew it, so Mae's ending (rescue.js) starts it swinging from there.
let hoistAt = [0, 0];
export const hoistLast = () => hoistAt;
export function drawHoist(g, dx = 0, dy = 0, film = false) {
  if (!film) hoistAt = [dx, dy];
  const t = g.getTransform();
  const k = Math.min(4, Math.ceil(Math.hypot(t.a, t.b) * 4) / 4 || 1);
  if (!(hoistPic?.k >= k)) {
    const [x, y, w, h] = HOIST_BOX;
    const c = canvas(w * k, h * k);
    const cg = c.getContext('2d');
    cg.setTransform(k, 0, 0, k, -x * k, -y * k);
    hoist(cg);
    hoistPic = { c, k };
  }
  // The ropes from the sheave down to just over the spreader lean and stretch; from there down (spreader, slings, pallet) it moves whole and
  // stays level, so the boards are where the rules put them.
  const { x, y } = C.tip;
  const seam = HANG.y - 25;
  const [bx, by, bw, bh] = HOIST_BOX;
  g.save();
  g.translate(x, y);
  g.transform(1, 0, dx / (seam - y), 1 + dy / (seam - y), 0, 0);
  g.translate(-x, -y);
  g.beginPath();
  g.rect(bx - 2, by, bw + 4, seam - by);
  g.clip();
  g.drawImage(hoistPic.c, bx, by, bw, bh);
  g.restore();
  g.save();
  g.translate(dx, dy);
  g.beginPath();
  g.rect(bx - 2, seam, bw + 4, by + bh - seam);
  g.clip();
  g.drawImage(hoistPic.c, bx, by, bw, bh);
  g.restore();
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
  bridgeFrame(wg);
  railBack(wg);
  banner(wg, DECK.x + 14, DECK.y, 1);
  banner(wg, DECK.x + DECK.w - 14, DECK.y, -1);
  floor(wg, DECK, q, 2101, { caps: PIERS.map(([a, b]) => (a + b) / 2 - 2), leaves: 6 });
  gateBack(wg);
  gateRoof(wg);
  onPlane(wg, VX, -DZ - 1, () => GATE_LAMPS.forEach((l) => lantern(wg, l)));
  // The light: a moonlit map multiplied over the world, the lanterns' warmth added, both masked to it (the War Room's way).
  light(WL, q, left, top, wide, tall, bare);
  // The gate's front pair on their own layer, over the fighters: lit by the same light, the roof's eave cut out of them (it's nearer).
  const GB = GATE_BOX;
  const GL = mk(GB[2], GB[3], q);
  const RM = mk(GB[2], GB[3], q);
  const gl = GL.getContext('2d');
  const rm = RM.getContext('2d');
  for (const c of [gl, rm]) c.setTransform(q, 0, 0, q, -GB[0] * q, -GB[1] * q);
  gateFront(gl);
  gateRoof(rm);
  gl.setTransform(1, 0, 0, 1, 0, 0);
  gl.globalCompositeOperation = 'destination-out';
  gl.drawImage(RM, 0, 0);
  gl.globalCompositeOperation = 'source-over';
  light(GL, q, GB[0], GB[1], GB[2], GB[3], bare, top);
  // The crane, its light painted in (the escape draws these same parts).
  if (!bare) {
    tower(wg, true);
    barrel(wg, 748, 420);
    arm(wg);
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
  STATE[bare ? 1 : 0] = { refl, feet, left, wide, gate: { c: GL, box: GB } };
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
function light(WL, q, left, top, wide, tall, bare, gtop = top) {
  const lw = Math.ceil(wide / LQ) + 1;
  const lh = Math.ceil(tall / LQ) + 1;
  const M = canvas(lw, lh);
  const A = canvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -left / LQ, -top / LQ);
  mg.fillStyle = vgrad(mg, gtop, WATER + 30, [[0, 'rgb(236,238,252)'], [0.55, 'rgb(214,218,240)'], [0.85, 'rgb(170,178,214)'], [1, 'rgb(120,130,176)']]);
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
  // Inside the gate, under its roof: the back posts and the rail behind you in its shade.
  sheet(mg, AO, GATE.x + GATE.w / 2, GATE.y + 40, GATE.w * 0.42, 30, 0.4);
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
  // The lantern inside, on the posts round it and the boards under it.
  glow(ag, '255,150,62', GATE_IN.x, GATE_IN.y + 11, 40, 0.5, 34);
  glow(ag, '255,168,80', GATE_IN.x, DECK.y - 1, 46, 0.3, 8);
  for (let x = HALL.x0 + 8, i = 0; x < HALL.x1 - 8; x += 64, i++) if (HALL_LIT.includes(i)) glow(ag, '255,166,86', x + 32, HALL.terr - 30, 60, 0.22, 46);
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
  if (GATE_IN) s += Math.max(0, 1 - Math.hypot(x - GATE_IN.x, y - GATE_IN.y - 24) / 60) * 0.22;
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
  if (GATE_IN) {
    const [lx, ly] = P(GATE_IN.x, GATE_IN.y + 4 + GATE_IN.s * 1.3, GATE_IN.z);
    glow(g, '255,160,70', lx, ly, 26, 0.24 * flick(11));
  }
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
  // The gate's front pair over you, always solid (Adrian, Dec 15: "dont make the front pillar disappear when im inside"). Step under its
  // roof and the world past its posts darkens a little and its lantern warms you: you're inside.
  if (S.gate) {
    const dt = Math.min(200, Math.max(0, t - insideAt));
    insideAt = t;
    inside += ((underGate(you) ? 1 : 0) - inside) * Math.min(1, dt / 170);
    const k = inside < 0.004 ? 0 : inside;
    if (k) {
      const cx = GATE.x + GATE.w / 2;
      const cy = DECK.y - 26;
      const dark = g.createRadialGradient(cx, cy, 54, cx, cy, 420);
      dark.addColorStop(0, 'rgba(4,6,14,0)');
      dark.addColorStop(0.35, `rgba(4,6,14,${(0.14 * k).toFixed(3)})`);
      dark.addColorStop(1, `rgba(4,6,14,${(0.26 * k).toFixed(3)})`);
      g.fillStyle = dark;
      g.fillRect(x0, view.t - SHAKE_ROOM, x1 - x0, view.h + SHAKE_ROOM * 2);
    }
    g.drawImage(S.gate.c, S.gate.box[0], S.gate.box[1], S.gate.box[2], S.gate.box[3]);
    if (k) {
      g.globalCompositeOperation = 'lighter';
      glow(g, '255,166,84', GATE_IN.x, DECK.y - 22, 62, 0.13 * k, 40);
      g.globalCompositeOperation = 'source-over';
    }
  }
}
