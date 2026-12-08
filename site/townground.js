// Lantern Row's ground in 2.5D (Dec 7, Adrian: "3d lantern row", Larchfall as the reference, in stages he checks; this is stage 1: the
// street, its steps, the canals and the bridges). Larchfall's and the Basin's way (docs/2.5d.md): every floor's top shows the same depth
// (each floor its own eye height, OVER over it), fighters on its middle line, physics untouched. What's here:
//  - one stone quay wall for the whole town: courses laid in the world's numbers, so a raised stretch and the street under it share every
//    joint and a step is a corner, never a seam; a coping along each floor's top (the brightest line, a rounded shoulder, its shade);
//    weathering, drains with their streaks, mooring rings with rust, a wet band and weed at the water;
//  - the tops: flags in rows, a covered gutter along the shop fronts, a worn path down the middle, the shops' warm light spilling on;
//    William's yard in setts, leaves at the empty end;
//  - the ends that face the screen's middle, live: the wall carried round the corner (at the canals and the steps);
//  - the canals: the water running back between the banks to a culvert under the back lane;
//  - the bridges: a lacquered deck on posts (planks across, the rail at its back), an arch rib and legs into the water, front and back.
// Houses still stand on the play line (stage 2 puts them on the top's back edge). Every shape, colour and number here is mine, unseen.
// Dec 8 (Adrian picked it after the mud was dropped: "back to stone", clean, a Japanese village): the raised stretches stand on a wall of
// fitted rough stones (bigger toward the foot, long-and-short dressed corner stones at every drop) set on the town's dressed quay wall;
// capstones along every edge; on the raised tops a gravel strip at the back instead of the gutter.
import { canvas, seeded } from './paint.js';
import { DZ, OVER, sOf, pr, onPlane, drawTop } from './depth.js';
import { LAVA_Y } from './art.js';
import { WALL_W } from './sim.js';

const TILE = 512;
const PAD = 3;
const FOOT = () => LAVA_Y + 40;
const ROW0 = 392;
const hash = (x, k = 0) => {
  const v = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const rgb = (c, d = 0, a = 1) => `rgba(${Math.round(Math.max(0, Math.min(255, c[0] + d)))},${Math.round(Math.max(0, Math.min(255, c[1] + d)))},${Math.round(Math.max(0, Math.min(255, c[2] + d)))},${a})`;
const mixc = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const ell = (g, fill, x, y, rx, ry) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
};

// ---------- Bakes, dropped when unused for a while ----------
const CACHE = new Map();
let FRAME = 0;
function baked(key, w, h, q, paint) {
  const k = `${key}@${q}`;
  let e = CACHE.get(k);
  if (!e) {
    const c = canvas(w * q, h * q);
    const g = c.getContext('2d');
    g.scale(q, q);
    paint(g);
    e = { c };
    CACHE.set(k, e);
  }
  e.used = FRAME;
  return e.c;
}
function evict() {
  if (FRAME % 120) return;
  for (const [k, e] of CACHE) if (FRAME - e.used > 300) CACHE.delete(k);
}

// ---------- The layout: floors (the street's stretches with their steps), canals, bridges, and what's on the wall ----------
function layoutOf(road) {
  const t = road.town;
  if (t.ground) return t.ground;
  const floors = road.platforms.filter((p) => p.street).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y }));
  // A step level with the stretch beside it carries that stretch one wall further; a step between two heights is its own little floor.
  for (const s of t.steps) {
    const f = floors.find((o) => o.y === s.top && (o.x0 === s.x + WALL_W || o.x1 === s.x));
    if (f) {
      f.x0 = Math.min(f.x0, s.x);
      f.x1 = Math.max(f.x1, s.x + WALL_W);
    } else floors.push({ x0: s.x, x1: s.x + WALL_W, y: s.top });
  }
  floors.forEach((f, n) => {
    f.n = n;
    f.vy = f.y - OVER;
    // Each end: 'drop' (a lower floor beside it: the wall shows down to it), 'hid' (a higher one), or 'water'.
    const L = floors.find((o) => o !== f && Math.abs(o.x1 - f.x0) < 2);
    const R = floors.find((o) => o !== f && Math.abs(o.x0 - f.x1) < 2);
    f.endL = !L ? 'water' : L.y > f.y ? 'drop' : 'hid';
    f.endR = !R ? 'water' : R.y > f.y ? 'drop' : 'hid';
    f.lowL = L?.y;
    f.lowR = R?.y;
    f.raised = f.y < 420;
    // The coping's stones and the top's flags, each laid from the floor's own start so its tiles meet.
    const r = seeded(9000 + n * 131);
    f.cope = [];
    for (let x = f.x0; x < f.x1; ) {
      const w = Math.min(f.x1 - x, 70 + r() * 90);
      f.cope.push([x, x + w, r() * 1.3, r()]);
      x += w;
    }
  });
  floors.sort((a, b) => a.y - b.y);
  const canals = t.canals.map(([a, b]) => ({ a, b }));
  const bridges = road.platforms.filter((p) => p.bridge).map((p) => ({ x0: p.x, x1: p.x + p.w, y: p.y, canal: canals.find((c) => c.a > p.x && c.b < p.x + p.w) }));
  // The wall's courses, in the world's numbers: two over the street (only a raised stretch shows them), then down to the water.
  const rows = [[ROW0, 411], [411, 430]];
  const rr = seeded(4711);
  for (let y = 430; y < FOOT(); ) {
    const h = 16 + Math.floor(rr() * 8);
    rows.push([y, y + h]);
    y += h;
  }
  for (const row of rows) {
    const js = [];
    for (let x = 900 + rr() * 60; x < 9200; ) {
      const w = rr() < 0.12 ? 112 + rr() * 50 : 34 + rr() * 64;
      js.push([x, x + w, rr()]);
      x += w;
    }
    row.push(js);
  }
  // The raised stretches' fitted stones, in the world's numbers so a stair and its terrace share them: courses taller toward the foot,
  // each stone its own outline.
  const rough = [];
  const rq = seeded(7307);
  for (let y = 226; y < RAISE; ) {
    const h = Math.min(RAISE - y, 8 + ((y - 226) / (RAISE - 226)) * 9 + rq() * 9);
    for (let x = 900 + rq() * 30; x < 9200; ) {
      const w = h * (0.8 + rq() * 1.9);
      const j = () => (rq() - 0.5) * 6;
      rough.push({ x, y, w, h, t: rq(), pts: [[x + 1.4 + j(), y + 1.4 + j()], [x + w * (0.4 + rq() * 0.2), y + 1.2 + j() * 0.6], [x + w - 1.4 + j(), y + 1.4 + j()], [x + w - 1.2 + j() * 0.6, y + h * (0.4 + rq() * 0.2)], [x + w - 1.4 + j(), y + h - 1.4 + j()], [x + w * (0.4 + rq() * 0.2), y + h - 1.2 + j() * 0.6], [x + 1.4 + j(), y + h - 1.4 + j()], [x + 1.2 + j() * 0.6, y + h * (0.4 + rq() * 0.2)]] });
      x += w;
    }
    y += h;
  }
  // Large shapes first: damp rising from the water; then drains (the market and Inn Row), rings by the canals.
  const marks = [];
  const rm = seeded(5123);
  for (let x = 1000 + rm() * 200; x < 8800; x += 300 + rm() * 420) marks.push({ k: 'damp', x, w: 90 + rm() * 160, s: rm() });
  for (let x = 1500 + rm() * 200; x < 8700; x += 360 + rm() * 260) {
    const d = t.districts.find((o) => x >= o.from && x < o.to)?.k;
    if (d === 'market' || d === 'inn' || d === 'empty') marks.push({ k: 'drain', x, s: rm() });
  }
  for (const c of canals) for (const x of [c.a - 46, c.b + 46]) marks.push({ k: 'ring', x, s: rm() });
  // The shops' light falling on the street, where a lit house stands.
  const warm = t.houses.filter((h) => !h.shut && h.kind !== 'kura').map((h) => [h.x + 16, h.x + h.w - 16]);
  return (t.ground = { floors, canals, bridges, rows, rough, marks, warm, districts: t.districts });
}

// ---------- The wall ----------
const STONE_LIT = [96, 101, 112];
const STONE_DK = [40, 44, 54];
const MORTAR = '#15171c';
// One course's stones over [x0, x1] at [y0, y1] (world numbers), tone from how far down it is.
function course(g, js, y0, y1, x0, x1, dir = 0) {
  const d = clamp01((y0 - ROW0) / (LAVA_Y - ROW0));
  const base = mixc(STONE_LIT, STONE_DK, d ** 0.8);
  for (const [a, b, t] of js) {
    if (b < x0 || a > x1) continue;
    const tint = (t - 0.5) * 18 + dir;
    g.fillStyle = rgb(base, tint);
    g.fillRect(a + 0.7, y0 + 0.7, b - a - 1.4, y1 - y0 - 1.4);
    // Lit along the top, shade along the foot.
    g.fillStyle = rgb(base, tint + 20);
    g.fillRect(a + 0.7, y0 + 0.7, b - a - 1.4, 1.2);
    g.fillStyle = rgb(base, tint - 16);
    g.fillRect(a + 0.7, y1 - 2.6, b - a - 1.4, 1.9);
    // Now and then a chipped corner.
    if (t > 0.86) {
      g.fillStyle = MORTAR;
      g.beginPath();
      g.moveTo(b - 0.7, y0 + 0.7);
      g.lineTo(b - 6, y0 + 0.7);
      g.lineTo(b - 0.7, y0 + 4.5);
      g.fill();
    }
  }
}
// The coping along a floor's top at y: a rounded shoulder from a lit crest to a dark underside, each stone its own sag, its shade below.
function coping(g, stones, y, x0, x1) {
  for (const [a, b, sag, t] of stones) {
    if (b < x0 || a > x1) continue;
    const foot = y + 10 + sag;
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.fillRect(a, foot, b - a, 3.5);
    g.fillStyle = 'rgba(0,0,0,.14)';
    g.fillRect(a, foot + 3.5, b - a, 3.5);
    const tint = (t - 0.5) * 12;
    g.fillStyle = rgb([84, 86, 94], tint);
    g.fillRect(a, y + 4.6, b - a, foot - y - 4.6);
    g.fillStyle = '#101116';
    g.fillRect(a, foot - 1.3, b - a, 1.3);
    for (const [u, v, c] of [[0, 1.5, [226, 221, 206]], [1.5, 2.9, [186, 182, 170]], [2.9, 4, [146, 143, 137]], [4, 4.8, [110, 110, 112]]]) {
      g.fillStyle = rgb(c, tint);
      g.fillRect(a, y + u, b - a, v - u);
    }
    // The joint, a dark gap.
    g.fillStyle = '#0c0d11';
    g.fillRect(b - 0.8, y + 1, 1.1, foot - y - 1);
  }
}
// A raised stretch's retaining wall stands on the quay wall: rough stones down to RAISE, the quay's courses below.
const RAISE = 430;
const ROUGH = [112, 110, 108];
// One fitted stone: its outline, a lit top and moon side, a shaded foot.
function roughStone(g, o, tint) {
  const c = mixc(ROUGH, [66, 66, 70], clamp01((o.y - 230) / 220));
  const path = () => {
    g.beginPath();
    o.pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  const hue = o.t < 0.15 ? mixc(c, [122, 106, 90], 0.45) : o.t > 0.88 ? mixc(c, [92, 100, 110], 0.4) : c;
  g.fillStyle = rgb(hue, (o.t - 0.5) * 34 + tint);
  path();
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = rgb(c, 30 + tint, 0.55);
  g.fillRect(o.x, o.y, o.w, 2.2);
  g.fillStyle = rgb(c, 16 + tint, 0.5);
  g.fillRect(o.x + o.w - 3.4, o.y, 2.2, o.h);
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.fillRect(o.x, o.y + o.h - 3.4, o.w, 3.4);
  // A soft facet across the face, where it was split.
  if (o.t > 0.6) {
    g.fillStyle = 'rgba(255,255,255,.05)';
    g.beginPath();
    g.moveTo(o.x + o.w * 0.2, o.y);
    g.lineTo(o.x + o.w * 0.75, o.y);
    g.lineTo(o.x + o.w * 0.45, o.y + o.h);
    g.lineTo(o.x, o.y + o.h * 0.7);
    g.fill();
  }
  g.restore();
}
function roughWall(g, L, f, x0, x1) {
  const { y } = f;
  g.save();
  g.beginPath();
  g.rect(x0, y + 6, x1 - x0, RAISE - y - 6);
  g.clip();
  g.fillStyle = '#121318';
  g.fillRect(x0, y + 6, x1 - x0, RAISE - y - 6);
  for (const o of L.rough) if (o.x < x1 && o.x + o.w > x0 && o.y + o.h > y + 6) roughStone(g, o, 0);
  // Small stones wedged in the wider gaps.
  for (const o of L.rough) {
    if (o.x < x0 || o.x > x1 || o.t < 0.7 || o.y < y + 6) continue;
    const [px, py] = o.pts[0];
    ell(g, rgb(ROUGH, -40), px, py, 2.2, 1.5);
    ell(g, rgb(ROUGH, -10), px - 0.3, py - 0.5, 1.4, 0.8);
  }
  // At a drop, the corner in dressed stones laid long and short in turn.
  for (const [cx, dir, kind] of [[f.x0, 1, f.endL], [f.x1, -1, f.endR]]) {
    if (kind !== 'drop' || cx < x0 - 50 || cx > x1 + 50) continue;
    let k = 0;
    for (let yy = y + 8; yy < RAISE; k++) {
      const h = Math.min(RAISE - yy, 15 + (k % 2) * 2);
      const w = k % 2 ? 18 : 32;
      const a = dir > 0 ? cx : cx - w;
      g.fillStyle = '#121318';
      g.fillRect(a, yy, w, h);
      const tone = mixc(ROUGH, [70, 70, 74], clamp01((yy - 230) / 220));
      g.fillStyle = rgb(tone, 8 + (dir < 0 ? 8 : -4));
      g.fillRect(a + 0.8, yy + 0.8, w - 1.6, h - 1.6);
      g.fillStyle = rgb(tone, 34);
      g.fillRect(a + 0.8, yy + 0.8, w - 1.6, 1.4);
      g.fillStyle = rgb(tone, -18);
      g.fillRect(a + 0.8, yy + h - 2.4, w - 1.6, 1.6);
      yy += h;
    }
  }
  g.restore();
  // Its foot on the quay's coping line.
  g.fillStyle = 'rgba(0,0,0,.38)';
  g.fillRect(x0, RAISE - 1, x1 - x0, 3.5);
}

// The town's wall over [x0, x1], from a floor's top at y down below the water.
function wall(g, L, f, x0, x1) {
  const { y } = f;
  g.fillStyle = MORTAR;
  g.fillRect(x0, y + 8, x1 - x0, FOOT() - y - 8);
  const from = f.raised ? RAISE : y + 8;
  for (const [y0, y1, js] of L.rows) if (y0 >= from) course(g, js, y0, y1, x0, x1);
  if (f.raised) roughWall(g, L, f, x0, x1);
  // Damp, broad and soft, under the detail; at the world's heights, so it carries across a step.
  for (const m of L.marks) {
    if (m.x + 200 < x0 || m.x - 200 > x1) continue;
    if (m.k === 'damp') {
      g.fillStyle = 'rgba(14,22,28,.22)';
      g.beginPath();
      g.moveTo(m.x - m.w / 2, LAVA_Y);
      g.quadraticCurveTo(m.x - m.w * 0.3, LAVA_Y - 40 - m.s * 30, m.x, LAVA_Y - 46 - m.s * 34);
      g.quadraticCurveTo(m.x + m.w * 0.3, LAVA_Y - 40 - m.s * 30, m.x + m.w / 2, LAVA_Y);
      g.fill();
    } else if (m.k === 'drain' && !f.raised && m.x > f.x0 + 20 && m.x < f.x1 - 20) {
      // A drain under the coping, its streak running down to the water.
      const len = (LAVA_Y - y - 30) * (0.45 + m.s * 0.4);
      for (const [dx, wd, k] of [[-3, 3.2, 0], [1.5, 2.2, 1], [4.5, 1.4, 2]]) {
        const sg = g.createLinearGradient(0, y + 27, 0, y + 27 + len * (1 - k * 0.22));
        sg.addColorStop(0, 'rgba(14,26,28,.42)');
        sg.addColorStop(1, 'rgba(14,26,28,0)');
        g.fillStyle = sg;
        g.beginPath();
        const x = m.x + dx;
        const bot = y + 27 + len * (1 - k * 0.22);
        g.moveTo(x - wd / 2, y + 27);
        g.bezierCurveTo(x - wd / 2 + 2, y + 27 + len * 0.3, x - wd / 2 - 2, y + 27 + len * 0.6, x - 0.4, bot);
        g.lineTo(x + 0.4, bot);
        g.bezierCurveTo(x + wd / 2 - 2, y + 27 + len * 0.6, x + wd / 2 + 2, y + 27 + len * 0.3, x + wd / 2, y + 27);
        g.fill();
      }
      g.fillStyle = '#4c5058';
      g.fillRect(m.x - 10, y + 15, 20, 13);
      g.fillStyle = '#07080b';
      g.fillRect(m.x - 7, y + 17, 14, 9);
      g.fillStyle = 'rgba(220,216,200,.4)';
      g.fillRect(m.x - 10, y + 15, 20, 1.2);
    } else if (m.k === 'ring' && m.x > f.x0 + 14 && m.x < f.x1 - 14) {
      const ry = y + 44;
      g.fillStyle = 'rgba(110,60,30,.26)';
      g.fillRect(m.x - 2, ry + 10, 4, LAVA_Y - ry - 14);
      g.fillStyle = '#2a2c32';
      g.fillRect(m.x - 5, ry - 6, 10, 9);
      g.strokeStyle = '#1a1b1f';
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(m.x, ry + 6, 6.5, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = 'rgba(200,190,170,.45)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(m.x, ry + 6, 6.5, -1.4, 0.2);
      g.stroke();
    }
  }
  for (const [cx, dir, kind] of [[f.x0, 1, f.endL], [f.x1, -1, f.endR]]) {
    if (kind !== 'water' || cx < x0 - 60 || cx > x1 + 60) continue;
    L.rows.forEach(([y0, y1], k) => {
      if (y0 < y + 8) return;
      const w = k % 2 ? 26 : 48;
      const a = dir > 0 ? cx : cx - w;
      const tone = mixc(STONE_LIT, STONE_DK, clamp01((y0 - ROW0) / (LAVA_Y - ROW0)) ** 0.8);
      g.fillStyle = MORTAR;
      g.fillRect(a, y0, w, y1 - y0);
      g.fillStyle = rgb(tone, 12);
      g.fillRect(a + (dir > 0 ? 0 : 0.7), y0 + 0.7, w - 0.7, y1 - y0 - 1.4);
      g.fillStyle = rgb(tone, 30);
      g.fillRect(a, y0 + 0.7, w, 1.3);
      g.fillStyle = rgb(tone, -12);
      g.fillRect(a, y1 - 2.6, w, 1.9);
    });
    g.fillStyle = 'rgba(226,220,204,.3)';
    g.fillRect(dir > 0 ? cx : cx - 1.4, y + 10, 1.4, LAVA_Y - y - 16);
  }
  // Darker toward the water; the wet band and weed at the water's line, its top ragged.
  const sh = g.createLinearGradient(0, ROW0, 0, LAVA_Y);
  sh.addColorStop(0, 'rgba(10,14,30,0)');
  sh.addColorStop(1, 'rgba(10,14,30,.38)');
  g.fillStyle = sh;
  g.fillRect(x0, y + 10, x1 - x0, LAVA_Y - y - 10);
  g.fillStyle = 'rgba(12,20,22,.55)';
  g.beginPath();
  g.moveTo(x0, FOOT());
  for (let x = x0; x <= x1 + 6; x += 6) g.lineTo(x, LAVA_Y - 16 - hash(Math.floor(x / 6), 3) * 7 - Math.sin(x / 37) * 3);
  g.lineTo(x1 + 6, FOOT());
  g.fill();
  g.fillStyle = 'rgba(40,70,52,.5)';
  g.beginPath();
  g.moveTo(x0, FOOT());
  for (let x = x0; x <= x1 + 4; x += 4) g.lineTo(x, LAVA_Y - 6 - hash(Math.floor(x / 4), 5) * 6);
  g.lineTo(x1 + 4, FOOT());
  g.fill();
  coping(g, f.cope, y, x0, x1);
}

// A front tile: the wall from x0 for TILE, at the floor's own picture (world numbers, clipped to the floor).
const tileEnd = (f, x0) => Math.min(f.x1, x0 + TILE + PAD);
function frontTile(L, f, i, q) {
  const x0 = f.x0 + i * TILE;
  const x1 = tileEnd(f, x0);
  const top = f.y - 2;
  return baked(`tgf${f.n}_${i}`, x1 - x0, FOOT() - top, q, (g) => {
    g.translate(-x0, -top);
    wall(g, L, f, x0, x1);
  });
}

// An end: the same wall carried round the corner, u from the front (0) to the back (2 * DZ). Facing the moon (right) a little lit.
function endTile(L, f, side, q) {
  const H = FOOT() - f.y + 2;
  return baked(`tge${f.n}${side}`, 2 * DZ, H, q, (g) => {
    g.translate(0, -f.y + 2);
    g.fillStyle = MORTAR;
    g.fillRect(0, f.y, 2 * DZ, FOOT() - f.y);
    const r = seeded(f.n * 17 + (side === 'R' ? 3 : 7));
    if (f.raised) {
      // The terrace's side: fitted stones in the same courses, narrower as they turn away.
      g.save();
      g.beginPath();
      g.rect(0, f.y + 6, 2 * DZ, RAISE - f.y - 6);
      g.clip();
      g.fillStyle = '#121318';
      g.fillRect(0, f.y + 6, 2 * DZ, RAISE - f.y - 6);
      const ys = [...new Set(L.rough.map((o) => o.y))];
      ys.forEach((y0, k) => {
        const h = (ys[k + 1] ?? RAISE) - y0;
        for (let u = -r() * 10; u < 2 * DZ; ) {
          const w = 9 + r() * 10;
          const jj = () => (r() - 0.5) * 2;
          roughStone(g, { x: u, y: y0, w, h, t: r(), pts: [[u + 1 + jj(), y0 + 1 + jj()], [u + w - 1 + jj(), y0 + 1 + jj()], [u + w - 1 + jj(), y0 + h - 1 + jj()], [u + 1 + jj(), y0 + h - 1 + jj()]] }, side === 'R' ? 6 : -10);
          u += w;
        }
      });
      g.restore();
    }
    for (const [y0, y1] of L.rows) {
      if (y0 < (f.raised ? RAISE : f.y + 8)) continue;
      const js = [];
      for (let u = -r() * 18; u < 2 * DZ; ) {
        const w = 14 + r() * 20;
        js.push([u, u + w, r()]);
        u += w;
      }
      course(g, js, y0, y1, 0, 2 * DZ, side === 'R' ? 6 : -10);
    }
    const sh = g.createLinearGradient(0, f.y + 12, 0, LAVA_Y);
    sh.addColorStop(0, 'rgba(10,14,30,.05)');
    sh.addColorStop(1, 'rgba(10,14,30,.42)');
    g.fillStyle = sh;
    g.fillRect(0, f.y + 12, 2 * DZ, LAVA_Y - f.y - 12);
    // The far half turns into the shade of the corner.
    const fg = g.createLinearGradient(0, 0, 2 * DZ, 0);
    fg.addColorStop(0, 'rgba(8,10,20,0)');
    fg.addColorStop(1, `rgba(8,10,20,${side === 'R' ? 0.25 : 0.4})`);
    g.fillStyle = fg;
    g.fillRect(0, f.y, 2 * DZ, FOOT() - f.y);
    g.fillStyle = 'rgba(12,20,22,.55)';
    g.fillRect(0, LAVA_Y - 18, 2 * DZ, FOOT() - LAVA_Y + 18);
    g.fillStyle = 'rgba(40,70,52,.5)';
    g.fillRect(0, LAVA_Y - 8, 2 * DZ, FOOT() - LAVA_Y + 8);
    coping(g, [[-1, 2 * DZ + 1, 0.6, 0.4]], f.y, 0, 2 * DZ);
    // The corner's arris at the front: a lit edge facing the moon, a dark one away from it.
    g.fillStyle = side === 'R' ? 'rgba(220,214,196,.35)' : 'rgba(0,0,0,.4)';
    g.fillRect(0, f.y + 4, 1.3, FOOT() - f.y - 4);
  });
}
// Lay an end on its face: clipped to the true outline, mapped by its front-top, back-top and front-bottom corners.
function drawEnd(g, L, f, side, vx, q, to) {
  const X = side === 'R' ? f.x1 : f.x0;
  if (side === 'R' ? vx <= X : vx >= X) return;
  const H = FOOT() - f.y + 2;
  const top = f.y - 2;
  const ft = pr(vx, X, top, -DZ, f.vy);
  const bt = pr(vx, X, top, DZ, f.vy);
  const fb = pr(vx, X, to, -DZ, f.vy);
  const bb = pr(vx, X, to, DZ, f.vy);
  const c = endTile(L, f, side, q);
  g.save();
  g.beginPath();
  g.moveTo(ft[0], ft[1]);
  g.lineTo(bt[0], bt[1]);
  g.lineTo(bb[0], bb[1]);
  g.lineTo(fb[0], fb[1]);
  g.closePath();
  g.clip();
  const fbFull = pr(vx, X, top + H, -DZ, f.vy);
  g.transform((bt[0] - ft[0]) / (2 * DZ), (bt[1] - ft[1]) / (2 * DZ), (fbFull[0] - ft[0]) / H, (fbFull[1] - ft[1]) / H, ft[0], ft[1]);
  g.drawImage(c, 0, 0, 2 * DZ, H);
  g.restore();
}

// ---------- The tops ----------
const FLAG = [126, 127, 126];
function topTile(L, f, i, q) {
  const x0 = f.x0 + i * TILE;
  const x1 = tileEnd(f, x0);
  const w = x1 - x0;
  const c = baked(`tgt${f.n}_${i}`, w, 2 * DZ, q, (g) => {
    g.translate(-x0, 0);
    const D = 2 * DZ;
    const d = L.districts.find((o) => (x0 + x1) / 2 >= o.from && (x0 + x1) / 2 < o.to)?.k ?? 'market';
    const yard = d === 'yard';
    const gutter = !f.raised && (d === 'market' || d === 'inn' || d === 'empty');
    const gravel = f.raised;
    g.fillStyle = '#34363c';
    g.fillRect(x0, 0, w, D);
    // Rows of flags (setts in the yard), each row laid from the floor's start so the tiles meet.
    const bands = yard ? [[0, 8], [8, 16], [16, 24], [24, D]] : gutter || gravel ? [[7, 15], [15, 24], [24, D]] : [[0, 10], [10, 21], [21, D]];
    bands.forEach(([v0, v1], b) => {
      const r = seeded(f.n * 977 + b * 53 + 11);
      for (let x = f.x0 - r() * 30; x < x1; ) {
        const fw = yard ? 9 + r() * 9 : 24 + r() * 30;
        const t = r();
        if (x + fw > x0) {
          const base = yard ? [100, 98, 94] : d === 'canal' ? [118, 122, 118] : FLAG;
          g.fillStyle = rgb(base, (t - 0.5) * 22);
          g.fillRect(x + 0.6, v0 + 0.6, fw - 1.2, v1 - v0 - 1.2);
          g.fillStyle = rgb(base, (t - 0.5) * 22 + 14);
          g.fillRect(x + 0.6, v0 + 0.6, fw - 1.2, 0.9);
          if (d === 'canal' && t > 0.7) {
            g.fillStyle = 'rgba(70,104,72,.45)';
            g.fillRect(x, v0, 2, v1 - v0);
          }
        }
        x += fw;
      }
    });
    // The covered gutter along the shop fronts: stone lids, a dark slot between them now and then.
    if (gutter) {
      const r = seeded(f.n * 31 + 5);
      g.fillStyle = '#0d0e12';
      g.fillRect(x0, 0, w, 6);
      for (let x = f.x0; x < x1; ) {
        const lw = 34 + r() * 26;
        if (x + lw > x0) {
          g.fillStyle = rgb([104, 104, 102], (r() - 0.5) * 14);
          g.fillRect(x + 1.4, 0.8, lw - 2.8, 4.6);
          if (r() < 0.25) {
            g.fillStyle = '#0d0e12';
            g.fillRect(x + lw / 2 - 3, 2, 6, 2);
          }
        }
        x += lw;
      }
    }
    if (gravel) {
      // Fine gravel against the house fronts, an edging of small stones along it.
      g.fillStyle = '#3c3d42';
      g.fillRect(x0, 0, w, 7);
      for (let x = Math.floor(x0 / 3) * 3; x < x1 + 3; x += 3) {
        for (const v of [1.4, 3.6, 5.6]) {
          const hh = hash(x, v * 7 + f.n);
          g.fillStyle = hh > 0.5 ? 'rgba(190,188,180,.55)' : 'rgba(120,120,122,.6)';
          g.fillRect(x + hh * 2, v - 0.5 + hash(x, v) * 0.8, 1.3, 1);
        }
      }
      for (let x = Math.floor(x0 / 7) * 7; x < x1 + 7; x += 7) {
        ell(g, 'rgba(0,0,0,.4)', x + 3.6, 7.4, 3.4, 1.4);
        ell(g, rgb([118, 118, 116], (hash(x, 4) - 0.5) * 20), x + 3.4, 6.8, 3, 1.3);
      }
    }
    // The worn path down the middle, where everyone walks.
    g.fillStyle = 'rgba(232,226,210,.07)';
    g.fillRect(x0, D / 2 - 7, w, 14);
    g.fillStyle = 'rgba(232,226,210,.05)';
    g.fillRect(x0, D / 2 - 3, w, 6);
    if (yard) {
      // Oil and rust where his machines stood.
      const r = seeded(f.n + 404);
      for (let k = 0; k < w / 90; k++) {
        g.fillStyle = r() < 0.5 ? 'rgba(10,10,14,.35)' : 'rgba(110,62,30,.22)';
        g.beginPath();
        g.ellipse(x0 + r() * w, 6 + r() * 20, 8 + r() * 16, 2.5 + r() * 3, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (d === 'empty') {
      // Leaves and petals blown against the back.
      const r = seeded(f.n + 808);
      for (let k = 0; k < w / 14; k++) {
        g.fillStyle = r() < 0.6 ? 'rgba(170,110,50,.7)' : 'rgba(240,200,206,.75)';
        g.fillRect(x0 + r() * w, r() ** 2 * D, 2.4, 1.2);
      }
    }
    // The shops' light, warm on the back half in front of every lit house.
    if (!yard) {
      for (const [a, b] of L.warm) {
        if (b < x0 || a > x1) continue;
        const cx = (a + b) / 2;
        const rad = (b - a) / 2;
        g.save();
        g.translate(cx, 0);
        g.scale(1, 22 / rad);
        const wg = g.createRadialGradient(0, 0, 0, 0, 0, rad);
        wg.addColorStop(0, 'rgba(255,196,120,.26)');
        wg.addColorStop(0.6, 'rgba(255,170,90,.1)');
        wg.addColorStop(1, 'rgba(255,170,90,0)');
        g.fillStyle = wg;
        g.fillRect(-rad, 0, rad * 2, rad);
        g.restore();
      }
    }
    // The front: the coping's shoulder seen from above.
    g.fillStyle = 'rgba(240,236,224,.18)';
    g.fillRect(x0, D - 2.4, w, 2.4);
  });
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}

// ---------- The canals: water running back, a culvert under the back lane ----------
function culvert(L, c, q) {
  const x0 = c.a - 4;
  const x1 = c.b + 4;
  const top = 416;
  return baked(`tgc${c.a}`, x1 - x0, FOOT() - top, q, (g) => {
    g.translate(-x0, -top);
    const f = { y: 420, x0, x1, cope: [[x0, (x0 + x1) / 2 + 13, 0.5, 0.3], [(x0 + x1) / 2 + 13, x1, 0.9, 0.6]] };
    wall(g, L, f, x0, x1);
    // The arch: a dark mouth with a faint warm light far in, its voussoirs round it.
    const mid = (c.a + c.b) / 2;
    const half = (c.b - c.a) / 2 - 26;
    const spring = 462;
    const crown = 442;
    const path = () => {
      g.beginPath();
      g.moveTo(mid - half, FOOT());
      g.lineTo(mid - half, spring);
      g.quadraticCurveTo(mid - half, crown, mid, crown);
      g.quadraticCurveTo(mid + half, crown, mid + half, spring);
      g.lineTo(mid + half, FOOT());
      g.closePath();
    };
    g.strokeStyle = '#5e626c';
    g.lineWidth = 9;
    path();
    g.stroke();
    g.strokeStyle = '#2c2f38';
    g.lineWidth = 1.2;
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const ax = mid - half + 2 * half * u;
      const ay = spring - Math.sin(u * Math.PI) * (spring - crown) * 0.98;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(ax + (ax - mid) * 0.12, ay - 5);
      g.stroke();
    }
    const dg = g.createLinearGradient(0, crown, 0, LAVA_Y);
    dg.addColorStop(0, '#05060a');
    dg.addColorStop(1, '#1c1a16');
    g.fillStyle = dg;
    path();
    g.fill();
    g.fillStyle = 'rgba(255,196,120,.28)';
    g.fillRect(mid - half * 0.6, LAVA_Y - 2, half * 1.2, 1.4);
  });
}
function drawCanal(g, L, c, vx, q) {
  const vy = 420 - OVER;
  // The water's top between the banks, front to back.
  const p = [pr(vx, c.a, LAVA_Y, -DZ, vy), pr(vx, c.b, LAVA_Y, -DZ, vy), pr(vx, c.b, LAVA_Y, DZ, vy), pr(vx, c.a, LAVA_Y, DZ, vy)];
  g.fillStyle = '#0b1424';
  g.beginPath();
  g.moveTo(p[0][0], p[0][1]);
  for (let k = 1; k < 4; k++) g.lineTo(p[k][0], p[k][1]);
  g.closePath();
  g.fill();
  const img = culvert(L, c, q);
  const x0 = c.a - 4;
  onPlane(g, vx, DZ, () => g.drawImage(img, x0, 416, c.b - c.a + 8, FOOT() - 416), vy);
  // The moon's line on the water, running back.
  g.fillStyle = 'rgba(214,224,240,.16)';
  for (let k = 0; k < 4; k++) {
    const z = DZ - 6 - k * 7;
    const [ax, ay] = pr(vx, c.a + 30 + hash(k, c.a) * 60, LAVA_Y, z, vy);
    g.fillRect(ax, ay, 26 + hash(k + 3, c.a) * 40, 1);
  }
}

// ---------- The bridges: lacquer on posts, an arch rib and legs into the water, front and back; planks across; the rail at the back ----------
const LACQ = ['#4a3528', '#2a1c14', '#120b07'];
const GOLD_TRIM = '#c9a24a';
function ribPicture(b, dark, q) {
  const { canal: c, x0, x1, y } = b;
  return baked(`tgr${x0}${dark ? 'b' : 'f'}`, x1 - x0 + 20, FOOT() - y, q, (g) => {
    g.translate(-(x0 - 10), -y);
    // Legs into the water, the end posts down to the street.
    for (const x of [c.a + 26, c.b - 26]) {
      g.fillStyle = LACQ[2];
      g.fillRect(x - 6, y + 8, 12, LAVA_Y + 14 - y);
      g.fillStyle = LACQ[1];
      g.fillRect(x - 4.5, y + 8, 9, LAVA_Y + 14 - y);
      g.fillStyle = 'rgba(255,220,170,.12)';
      g.fillRect(x - 4.5, y + 8, 2.2, LAVA_Y + 14 - y);
    }
    for (const x of [x0 + 7, x1 - 7]) {
      g.fillStyle = LACQ[2];
      g.fillRect(x - 5.5, y + 8, 11, 420 - y - 8);
      g.fillStyle = LACQ[1];
      g.fillRect(x - 4, y + 8, 8, 420 - y - 8);
    }
    if (dark) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(4,6,14,.55)';
      g.fillRect(x0 - 10, y, x1 - x0 + 20, FOOT() - y);
      return;
    }
    // The arch rib from bank to bank (it springs from their ends, inside the canal), short struts up to the deck.
    g.beginPath();
    g.rect(c.a, y, c.b - c.a, FOOT() - y);
    g.clip();
    const ribY = (x) => {
      const u = (x - (c.a - 2)) / (c.b - c.a + 4);
      return 444 - Math.sin(u * Math.PI) * 50;
    };
    for (let x = c.a + 40; x < c.b - 30; x += 24) {
      g.fillStyle = LACQ[2];
      g.fillRect(x - 2.5, y + 8, 5, ribY(x) - y - 8);
    }
    g.lineCap = 'round';
    g.strokeStyle = '#0b0807';
    g.lineWidth = 12;
    g.beginPath();
    for (let x = c.a - 2; x <= c.b + 2; x += 6) g.lineTo(x, ribY(x));
    g.stroke();
    g.strokeStyle = LACQ[0];
    g.lineWidth = 8;
    g.stroke();
    g.strokeStyle = GOLD_TRIM;
    g.lineWidth = 1.1;
    g.beginPath();
    for (let x = c.a + 2; x <= c.b - 2; x += 6) g.lineTo(x, ribY(x) - 3);
    g.stroke();
  });
}
function fasciaPicture(b, q) {
  const { x0, x1, y } = b;
  return baked(`tgd${x0}`, x1 - x0 + 6, 14, q, (g) => {
    g.translate(-(x0 - 3), -y);
    g.fillStyle = '#0b0807';
    g.fillRect(x0 - 3, y, x1 - x0 + 6, 11);
    g.fillStyle = LACQ[0];
    g.fillRect(x0 - 2, y + 1, x1 - x0 + 4, 8);
    g.fillStyle = LACQ[1];
    g.fillRect(x0 - 2, y + 6, x1 - x0 + 4, 3);
    g.fillStyle = GOLD_TRIM;
    g.fillRect(x0 - 2, y + 1, x1 - x0 + 4, 1.1);
    // Gold caps on the beam's ends and over the legs.
    for (const x of [x0 - 2, x1 - 4, b.canal.a + 22, b.canal.b - 30]) {
      g.fillStyle = GOLD_TRIM;
      g.fillRect(x, y + 1, 7, 8);
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(x + 5, y + 1, 2, 8);
    }
  });
}
function deckTopTile(b, q) {
  const { x0, x1 } = b;
  const w = x1 - x0;
  const c = baked(`tgk${x0}`, w, 2 * DZ, q, (g) => {
    g.translate(-x0, 0);
    const r = seeded(x0);
    g.fillStyle = '#140d09';
    g.fillRect(x0, 0, w, 2 * DZ);
    // Planks across the bridge, front to back, each its own tone; worn paler down the middle.
    for (let x = x0; x < x1; x += 9) {
      const t = r();
      g.fillStyle = rgb([104, 72, 50], (t - 0.5) * 22);
      g.fillRect(x + 0.6, 0, 7.8, 2 * DZ);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x + 1.8, 3.5, 1, 1);
      g.fillRect(x + 6.2, 2 * DZ - 4.5, 1, 1);
    }
    g.fillStyle = 'rgba(240,214,170,.1)';
    g.fillRect(x0, DZ - 7, w, 14);
    g.fillStyle = 'rgba(255,230,190,.22)';
    g.fillRect(x0, 2 * DZ - 1.8, w, 1.8);
  });
  c.box = [x0, 0, w, 2 * DZ];
  return c;
}
function railPicture(b, q) {
  const { x0, x1, y } = b;
  return baked(`tgl${x0}`, x1 - x0 + 8, 52, q, (g) => {
    g.translate(-(x0 - 4), -(y - 46));
    const lift = (x) => Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 6;
    const n = Math.round((x1 - x0) / 52);
    for (const [ry, th] of [[33, 4.5], [17, 3]]) {
      g.strokeStyle = '#0b0807';
      g.lineWidth = th + 2;
      g.beginPath();
      for (let x = x0 + 4; x <= x1 - 4; x += 8) g.lineTo(x, y - ry - lift(x));
      g.stroke();
      g.strokeStyle = LACQ[0];
      g.lineWidth = th;
      g.stroke();
    }
    for (let k = 0; k <= n; k++) {
      const x = x0 + 4 + (k * (x1 - x0 - 8)) / n;
      const top = y - 33 - lift(x);
      g.fillStyle = '#0b0807';
      g.fillRect(x - 4, top, 8, y - top);
      g.fillStyle = LACQ[1];
      g.fillRect(x - 3, top, 6, y - top);
      if (k === 0 || k === n || k === Math.floor(n / 2) || k === Math.ceil(n / 2)) {
        g.fillStyle = GOLD_TRIM;
        g.beginPath();
        g.moveTo(x - 4, top);
        g.quadraticCurveTo(x - 4, top - 6, x, top - 9);
        g.quadraticCurveTo(x + 4, top - 6, x + 4, top);
        g.fill();
      }
    }
  });
}
function drawBridge(g, b, vx, q) {
  const vy = b.y - OVER;
  const w = b.x1 - b.x0;
  onPlane(g, vx, 11, () => g.drawImage(ribPicture(b, true, q), b.x0 - 10, b.y, w + 20, FOOT() - b.y), vy);
  onPlane(g, vx, -11, () => g.drawImage(ribPicture(b, false, q), b.x0 - 10, b.y, w + 20, FOOT() - b.y), vy);
  onPlane(g, vx, -DZ, () => g.drawImage(fasciaPicture(b, q), b.x0 - 3, b.y, w + 6, 14), vy);
  drawTop(g, vx, deckTopTile(b, q), b.y, 8, vy);
  onPlane(g, vx, DZ - 2, () => g.drawImage(railPicture(b, q), b.x0 - 4, b.y - 46, w + 8, 52), vy);
}

// ---------- All of it, in town.js's world pass, before the houses ----------
export function drawTownGround(g, road, view) {
  FRAME++;
  const L = layoutOf(road);
  const a = g.getTransform().a || 1;
  const q = Math.max(0.5, Math.min(2, Math.round(a * 4) / 4));
  const vx = view.l + view.w / 2;
  const l = view.l - 80;
  const r = view.l + view.w + 80;
  for (const c of L.canals) if (c.b > l && c.a < r) drawCanal(g, L, c, vx, q);
  for (const f of L.floors) {
    if (f.x1 < l || f.x0 > r) continue;
    for (const side of ['L', 'R']) {
      const kind = side === 'L' ? f.endL : f.endR;
      if (kind === 'hid') continue;
      drawEnd(g, L, f, side, vx, q, kind === 'drop' ? 440 : FOOT());
    }
    for (let i = Math.max(0, Math.floor((l - f.x0) / TILE)); f.x0 + i * TILE < Math.min(f.x1, r); i++) {
      const x0 = f.x0 + i * TILE;
      const w = tileEnd(f, x0) - x0;
      const fr = frontTile(L, f, i, q);
      // A stretch's last tile laps a hair over the next stretch's front, so two never meet on a hairline.
      const lap = x0 + w >= f.x1 && f.endR !== 'water' ? 1.5 : 0;
      onPlane(g, vx, -DZ, () => g.drawImage(fr, x0, f.y - 2, w + lap, FOOT() - f.y + 2), f.vy);
      drawTop(g, vx, topTile(L, f, i, q), f.y, 8, f.vy);
    }
  }
  for (const b of L.bridges) if (b.x1 > l && b.x0 < r && b.canal) drawBridge(g, b, vx, q);
  evict();
}
// For tests: the floors as drawn (merged with their steps).
export const townFloors = (road) => layoutOf(road).floors;
