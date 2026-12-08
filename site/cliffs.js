// Area 7's way down (Adrian, Nov 30: Ken's Rise is on a mountaintop, Rootwater the valley; plan https://claude.ai/artifact/2JXXjTK8of78aK8xeejKER).
// Dec 1 (Adrian): no more zigzag, five stretches left to right going down, some slopes, the same things on them, the bear gone, the cabin
// as big as the Mire's lodge, everything sized to a body 36 tall.
// What isn't a floor: the mountain's face under the Rise's lifted river, the river spilling off its lip into cliff 1's pond, the goats,
// the eagle on its nest on the Rise's crag. The floors are rootwater.js `boulder` blocks (rootmap.js CLIFF1), the Rise's own stone. His:
// the cliffs, the waterfall and pond on the first, the slope. Mine, unseen: every shape, colour and place here, the goats (1b), the nest
// (1d, the eagle sits; its dive comes later). Dec 1, later (Adrian): the rock arch on cliff 1's slope removed.
import { sprite, stamp } from './heroes.js';
import { drawGoat } from './dog.js';
import { TAU, mix, seeded, vgrad } from './paint.js';
import { onPlane } from './depth.js';
import { rockFace } from './larchground.js';
import { RISE_DX, RISE_DY } from './larchmap.js';
import { CLIFF1, CLIFF2, CLIFF3, CLIFF4, CLIFF5, CLIFF_END, WIDE, POND_Y, RISE_RIM, RISE_WATER, RW_DZ as DZ, WATER, cliffAt } from './rootmap.js';
import { play } from './audio.js';
import { RISE_SQ } from './sim.js';

// The river's last stretch runs on behind the play line past its lip (nobody can stand there) and falls between FALL[0] and FALL[1].
export const FALL = [1000, 1052];
// The river's band ends inside the fall, so its end is never a cut.
export const RIVER_END = FALL[1] - 6;
const FACE_L = -700;
const POND = { x0: FALL[0] - 6, x1: FALL[0] + 170, y: CLIFF1.y - 4 };
// Dec 1, later: the arch gone (Adrian), its goat grazes on the slope where it stood.
const GOATS = [{ x: 1150, f: 1, k: 0 }, { x: 1196, f: -1, k: 1 }, { x: 1470, f: -1, k: 2 }];
// On the Rise's right crag, squeezed with it (Dec 6, later).
const NEST = { x: 480 + (888 - 480) * RISE_SQ, y: 270 - (WATER - RISE_WATER) };

const clamp01 = (u) => Math.max(0, Math.min(1, u));
// Cliff 1's play line at x (its slope is a straight ramp, sim.js `rampY`).
const cliffY = (x) => CLIFF1.y + CLIFF1.ramp * clamp01((x - CLIFF1.x0) / (CLIFF1.x1 - CLIFF1.x0));
const poly = (g, list, fill) => {
  g.beginPath();
  list.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
};
const ell = (g, c, x, y, a, b) => {
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, TAU);
  g.fillStyle = c;
  g.fill();
};
// The Rise's stone, painted where these rocks would stand in Larchfall, as rootwater.js does for its `boulder` faces.
function stone(g, body, x0, x1, top) {
  poly(g, body, '#4a494e');
  g.save();
  g.clip();
  g.translate(-RISE_DX, RISE_DY);
  rockFace(g, { a: x0 + RISE_DX, b: x1 + RISE_DX, top: top - RISE_DY }, x0 + RISE_DX, x1 + RISE_DX, top - RISE_DY);
  g.restore();
}

// ---------- The mountain's face under the Rise's river ----------
// From the river's near rim straight down to the valley's water: the Rise's stone, wet and dark under the rim, moss down its joints,
// dawn on its upper beds, darker toward its foot. Its right end turns back under the fall.
const face = () =>
  sprite('clfface', [FACE_L - 10, RISE_RIM - 12, RIVER_END - FACE_L + 40, WATER + 30 - RISE_RIM + 12], (g) => {
    const r = seeded(9131);
    const body = [];
    for (let x = FACE_L; x <= RIVER_END; x += 14) body.push([x, RISE_RIM + (r() - 0.5) * 3 + (r() < 0.15 ? 3 : 0)]);
    for (let y = RISE_RIM; y <= WATER + 26; y += 16) body.push([RIVER_END + 2 + (y - RISE_RIM) * 0.05 + (r() - 0.5) * 6, y]);
    body.push([FACE_L, WATER + 26]);
    stone(g, body, FACE_L, RIVER_END + 30, RISE_RIM);
    g.save();
    poly(g, body);
    g.clip();
    // Wet under the rim, then dawn on the upper beds, dark at the foot.
    g.fillStyle = vgrad(g, RISE_RIM, RISE_RIM + 22, [[0, 'rgba(8,14,14,.7)'], [1, 'rgba(8,14,14,0)']]);
    g.fillRect(FACE_L, RISE_RIM, RIVER_END - FACE_L + 40, 22);
    g.fillStyle = vgrad(g, RISE_RIM, WATER + 26, [[0, 'rgba(255,206,160,.10)'], [0.35, 'rgba(255,206,160,0)'], [0.7, 'rgba(10,16,22,.18)'], [1, 'rgba(10,16,22,.55)']]);
    g.fillRect(FACE_L, RISE_RIM, RIVER_END - FACE_L + 40, WATER + 26 - RISE_RIM);
    // Moss and wet streaks down from the rim, longer under the fall.
    for (let x = FACE_L + 6; x < RIVER_END; x += 12 + r() * 30) {
      const near = Math.max(0, 1 - Math.abs(x - (FALL[0] + FALL[1]) / 2) / 160);
      const len = 16 + r() * 50 + near * 120;
      const w = 3 + r() * 6;
      g.fillStyle = vgrad(g, RISE_RIM, RISE_RIM + len, [[0, r() < 0.6 ? 'rgba(96,146,62,.55)' : 'rgba(14,20,18,.5)'], [1, 'rgba(64,108,50,0)']]);
      g.beginPath();
      g.moveTo(x, RISE_RIM + 2);
      g.quadraticCurveTo(x + w, RISE_RIM + len * 0.5, x + w * 0.3, RISE_RIM + len);
      g.lineTo(x - w * 0.3, RISE_RIM + len * 0.6);
      g.closePath();
      g.fill();
    }
    // The end under the fall turns away from the light.
    const sh = g.createLinearGradient(RIVER_END - 40, 0, RIVER_END + 10, 0);
    sh.addColorStop(0, 'rgba(6,10,14,0)');
    sh.addColorStop(1, 'rgba(6,10,14,.55)');
    g.fillStyle = sh;
    g.fillRect(RIVER_END - 40, RISE_RIM, 60, WATER + 26 - RISE_RIM);
    g.restore();
    // The rim's lip: a lit edge with tufts where the water slides over it.
    g.strokeStyle = 'rgba(214,226,206,.35)';
    g.lineWidth = 1.2;
    g.beginPath();
    body.slice(0, Math.floor((RIVER_END - FACE_L) / 14)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.strokeStyle = 'rgb(86,128,58)';
    g.lineWidth = 1.3;
    g.lineCap = 'round';
    for (let x = FACE_L; x < RIVER_END; x += 5 + r() * 9) {
      g.beginPath();
      g.moveTo(x, RISE_RIM + 1);
      g.lineTo(x + (r() - 0.5) * 3, RISE_RIM + 4 + r() * 6);
      g.stroke();
    }
  });
// Dec 1, later (Adrian: the crag "looks so bad, unnatural, lacks depth"): its three steps are now pillars of rock built like Ken's Rise's
// crags, drawn with the floors (rootwater.js `CRAG_FLOORS`). The flat mass that was here is gone.
// The world layer, behind cliff 1's floors (they stand in front of the mountain).
export function drawCliffWorld(g, l, right) {
  if (right > FACE_L - 20 && l < RIVER_END + 60) stamp(g, face());
}

// ---------- The fall, the pond, the goats, the eagle, the arch's back (the live layer, over the floors, under everyone) ----------
const pondBed = () =>
  sprite('clfpond', [POND.x0 - 20, POND.y - 18, POND.x1 - POND.x0 + 40, 34], (g) => {
    const r = seeded(9157);
    const cx = (POND.x0 + POND.x1) / 2;
    const rx = (POND.x1 - POND.x0) / 2;
    const ry = 10;
    // A basin worn into the stone: its far wall in shade, the water dark and deep under the fall, lighter where it shoals.
    ell(g, '#2a2c2e', cx, POND.y - 1, rx + 6, ry + 2);
    g.fillStyle = vgrad(g, POND.y - ry, POND.y + ry, [[0, '#1c2c30'], [0.35, '#2f5560'], [0.8, '#3d6c72'], [1, '#2a464c']]);
    g.beginPath();
    g.ellipse(cx, POND.y, rx, ry, 0, 0, TAU);
    g.fill();
    const deep = g.createRadialGradient(POND.x0 + 30, POND.y, 2, POND.x0 + 30, POND.y, 70);
    deep.addColorStop(0, 'rgba(10,22,26,.55)');
    deep.addColorStop(1, 'rgba(10,22,26,0)');
    g.fillStyle = deep;
    g.fill();
    // The sky in it, a pale band across the middle.
    g.save();
    g.clip();
    g.fillStyle = 'rgba(255,214,160,.18)';
    g.fillRect(POND.x0, POND.y - 2, rx * 2, 3);
    g.restore();
    // Its rim of wet stones, the near ones bigger.
    for (let x = POND.x0 - 8; x < POND.x1 + 8; x += 6 + r() * 8) {
      const t = (x - cx) / (rx + 6);
      if (Math.abs(t) > 1) continue;
      const yy = Math.sqrt(1 - t * t) * (ry + 1.5);
      for (const s of [-1, 1]) {
        const big = s > 0 ? 1.3 : 0.8;
        ell(g, r() < 0.5 ? '#6d6a64' : '#58564f', x, POND.y + s * yy, (3 + r() * 3.4) * big, (1.6 + r() * 1.4) * big);
        ell(g, 'rgba(236,230,212,.3)', x - 1, POND.y + s * yy - 1, 1.6 * big, 0.6);
        if (s > 0 && r() < 0.3) ell(g, 'rgb(86,128,58)', x + 2, POND.y + yy - 1.6, 2.4, 1);
      }
    }
  });
// Gradients made once and kept (fixed places), never per frame.
const GRADS = new Map();
const kept = (key, make) => GRADS.get(key) ?? GRADS.set(key, make()).get(key);

// ---------- Waterfalls (Dec 1, later, Adrian: like Every Blade's side fall, crossing.js `drawWaterfall`, but not cheap; it must flow) ----------
// One way for all three here (the Rise's river into cliff 1's pond, the pond's spill to the valley, cliff 3's brook): a body clipped to a
// sheet that rounds over its lip and spreads as it falls, its edges wandering; three seamless tiles scrolling down through it at three
// speeds (slow dark channels, streaks, fast white ropes and clumps), so it pours and nothing jumps; glassy just over the lip, whiter as it
// falls; a lit rounded lip with its shadowed underside; at its foot a boil of foam, spray thrown out both sides, mist rolling up and off.
// Tiles and gradients are baked once. Mine, unseen.
const FT = 128;
const fallTile = (w, seed, kind) =>
  sprite(`clfft${w},${seed},${kind}`, [-w / 2, 0, w, FT], (g) => {
    const r = seeded(seed);
    g.lineCap = 'round';
    // Drawn three times, a tile apart, so whatever runs off the bottom comes back in at the top.
    const wrap = (fn) => [-FT, 0, FT].forEach(fn);
    if (kind === 0)
      for (let i = 0; i < w / 7; i++) {
        const x = -w / 2 + r() * w;
        const bw = 2 + r() * 7;
        g.fillStyle = r() < 0.55 ? `rgba(52,96,104,${(0.08 + r() * 0.14).toFixed(3)})` : `rgba(232,246,244,${(0.06 + r() * 0.12).toFixed(3)})`;
        g.fillRect(x, 0, bw, FT);
      }
    const n = [w / 4, w / 2, w / 1.5][kind];
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 3 + r() * (w - 6);
      const y = r() * FT;
      const len = [44 + r() * 60, 30 + r() * 44, 10 + r() * 22][kind];
      const a = [0.1 + r() * 0.16, 0.24 + r() * 0.3, 0.45 + r() * 0.45][kind];
      const lw = kind === 2 ? 0.8 + r() * 1.1 : 1 + r() * 1.8;
      wrap((dy) => {
        g.strokeStyle = `rgba(255,255,255,${(a * 0.3).toFixed(3)})`;
        g.lineWidth = lw * 2.4;
        g.beginPath();
        g.moveTo(x, y + dy);
        g.lineTo(x, y + dy + len);
        g.stroke();
        g.strokeStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x, y + dy + len * 0.15);
        g.lineTo(x, y + dy + len * 0.85);
        g.stroke();
      });
    }
    // White clumps tumbling in the fast sheet.
    if (kind === 2)
      for (let i = 0; i < w / 9; i++) {
        const x = -w / 2 + 4 + r() * (w - 8);
        const y = r() * FT;
        const rx = 1.2 + r() * 1.8;
        const ry = 2.6 + r() * 4;
        const c = `rgba(250,253,252,${(0.35 + r() * 0.35).toFixed(3)})`;
        wrap((dy) => ell(g, c, x, y + dy, rx, ry));
      }
    // Soft sides: nothing ends on a ruled edge.
    g.globalCompositeOperation = 'destination-in';
    const s = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    s.addColorStop(0, 'rgba(0,0,0,0)');
    s.addColorStop(0.16, 'rgba(0,0,0,1)');
    s.addColorStop(0.84, 'rgba(0,0,0,1)');
    s.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = s;
    g.fillRect(-w / 2, 0, w, FT);
    g.globalCompositeOperation = 'source-over';
  });
// The body under the tiles, one row baked: lit on the dawn's side, in shade on the far one, fading out at both sides. `white` and `dark`
// are the same row in one colour, for whiter water lower down and the glassy dark just over the lip.
const bodyRow = (tone) =>
  sprite(`clffb${tone}`, [-32, 0, 64, 2], (g) => {
    const s = g.createLinearGradient(-32, 0, 32, 0);
    const stops = {
      base: [[0, 'rgba(206,228,226,0)'], [0.14, 'rgba(206,228,226,.82)'], [0.4, 'rgba(160,200,202,.92)'], [0.8, 'rgba(116,158,164,.9)'], [0.9, 'rgba(96,136,144,.7)'], [1, 'rgba(84,122,130,0)']],
      white: [[0, 'rgba(246,251,250,0)'], [0.18, 'rgba(246,251,250,1)'], [0.82, 'rgba(246,251,250,1)'], [1, 'rgba(246,251,250,0)']],
      dark: [[0, 'rgba(36,80,86,0)'], [0.2, 'rgba(36,80,86,1)'], [0.8, 'rgba(36,80,86,1)'], [1, 'rgba(36,80,86,0)']],
    }[tone];
    for (const [k, c] of stops) s.addColorStop(k, c);
    g.fillStyle = s;
    g.fillRect(-32, 0, 64, 2);
  });
// f: { x0, x1 (its width at the lip), top, bot, flare (how far it spreads by its foot), jet (how far it shoots out over the lip on its right
// before it drops), seed, mist }. Built each frame in a small buffer of its own, in slices down its height, each squeezed to the fall's
// width there, so the soft sides of the body and the tiles follow its edges as it spreads and nothing ends on a ruled line; the slices
// meet on whole pixels there (drawn straight on the screen they showed seams). Its top is cut away over the lip.
const SLICES = 36;
const FS = 2;
const BUF = new Map();
function sheetFall(g, now, f) {
  const { x0, x1, top, bot, flare = 6, jet = 0, seed = 1, mist = 1 } = f;
  const h = bot - top;
  // A long fall wanders more.
  const wa = 1.4 * Math.max(1, h / 140);
  const rows = [];
  for (let i = 0; i <= SLICES; i++) {
    const u = i / SLICES;
    const sp = flare * u * u;
    const out = jet * (1 - (1 - Math.min(1, u / 0.22)) ** 2);
    const l = x0 - sp * 0.6 + Math.sin(u * 7 + seed) * wa * u + Math.sin(now / 310 + i * 1.9 + seed) * 0.8 * u;
    const r = x1 + out + sp + Math.sin(u * 6 + seed * 2) * wa * u + Math.sin(now / 350 + i * 2.3 + seed) * 0.8 * u;
    rows.push([top + h * u, l, r]);
  }
  const bx = x0 - flare - wa - 10;
  const bw = x1 + jet + flare + wa + 12 - bx;
  const by = top - 6;
  const bh = bot - by + 1;
  const W = Math.ceil(bw * FS);
  const H = Math.ceil(bh * FS);
  const key = `${x0},${top}`;
  let c = BUF.get(key);
  if (!c || c.width !== W || c.height !== H) {
    c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    BUF.set(key, c);
  }
  const o = c.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalCompositeOperation = 'source-over';
  o.clearRect(0, 0, W, H);
  const px = (y) => Math.round((y - by) * FS);
  const tw = Math.round(x1 - x0) + 16;
  // One picture down the fall: each slice from the picture's own rows, scrolled by `off` (a tile, it wraps), squeezed to the slice's width
  // with a margin so its soft sides straddle the edge.
  const down = (pic, off, alpha) => {
    const k = pic.height / pic.box[3];
    for (let i = 0; i < SLICES; i++) {
      const [ya, la, ra] = rows[i];
      const [yb, lb, rb] = rows[i + 1];
      const l = (la + lb) / 2;
      const w = (ra + rb) / 2 - l;
      const pad = Math.max(3, w * 0.12);
      const u = (i + 0.5) / SLICES;
      // Its last stretch thins into the foam and mist (a straight foot showed).
      o.globalAlpha = (typeof alpha === 'function' ? alpha(u) : alpha) * Math.min(1, (1 - u) / 0.1);
      if (o.globalAlpha <= 0.01) continue;
      const dx = (l - pad - bx) * FS;
      const dw = (w + pad * 2) * FS;
      if (off === null) {
        const p0 = px(ya);
        const p1 = px(yb);
        if (p1 > p0) o.drawImage(pic, dx, p0, dw, p1 - p0);
        continue;
      }
      for (let y = ya; y < yb - 0.01; ) {
        const sy = (((y - top - off) % FT) + FT) % FT;
        const hh = Math.min(yb - y, FT - sy);
        const p0 = px(y);
        const p1 = px(y + hh);
        if (p1 > p0) o.drawImage(pic, 0, sy * k, pic.width, hh * k, dx, p0, dw, p1 - p0);
        y += hh;
      }
    }
    o.globalAlpha = 1;
  };
  down(bodyRow('base'), null, 1);
  down(bodyRow('dark'), null, (u) => 0.5 * Math.max(0, 1 - u / Math.min(0.4, 34 / h)));
  for (const [kind, speed] of [[0, 0.09], [1, 0.17], [2, 0.29]]) down(fallTile(tw, seed * 3 + kind, kind), now * speed, kind === 2 ? (u) => Math.min(1, 0.3 + u * 1.6) : 1);
  down(bodyRow('white'), null, (u) => 0.42 * Math.max(0, (u - 0.45) / 0.55) ** 1.4);
  // Cut away over the lip: the water rounding over, lower on the side it shoots out.
  o.setTransform(FS, 0, 0, FS, -bx * FS, -by * FS);
  o.globalCompositeOperation = 'destination-out';
  o.beginPath();
  o.moveTo(bx - 1, by - 1);
  o.lineTo(bx + bw + 1, by - 1);
  o.lineTo(bx + bw + 1, top + 3 + jet * 0.4);
  o.lineTo(x1 + jet + 4, top + 3 + jet * 0.4);
  o.quadraticCurveTo((x0 + x1) / 2 + jet * 0.4, top - 2.5, x0 - 2, top);
  o.lineTo(bx - 1, top + 1);
  o.closePath();
  o.fill();
  o.globalCompositeOperation = 'source-over';
  g.drawImage(c, bx, by, W / FS, H / FS);
  // The lip rounding over: a bright skin along it, its shadowed underside just under.
  g.strokeStyle = `rgba(255,250,236,${jet ? 0.85 : 0.3})`;
  g.lineWidth = 1.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, top + 0.5);
  g.quadraticCurveTo((x0 + x1) / 2 + jet * 0.4, top - 1.8, x1 + jet + 2, top + 3 + jet * 0.4);
  g.stroke();
  g.strokeStyle = 'rgba(30,64,70,.3)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0 + 3, top + 5);
  g.quadraticCurveTo((x0 + x1) / 2 + jet * 0.4, top + 3, x1 + jet - 1, top + 8 + jet * 0.4);
  g.stroke();
  const [, l, r] = rows[SLICES];
  fallFoot(g, now, (l + r) / 2, r - l, bot, seed, mist);
}
// Its foot: mist it dissolves into, a boil of foam, spray thrown out both sides, mist rolling up and drifting off.
function fallFoot(g, now, cx, w, y, seed, mist) {
  const P = puffSprite();
  for (let i = 0; i < 3; i++) {
    const s = w * (0.55 + i * 0.18) * mist;
    g.globalAlpha = 0.5 - i * 0.1;
    g.drawImage(P, cx - s + Math.sin(now / 1700 + i * 2) * 4, y - 6 - s * 0.45 - i * 4, s * 2, s * 0.9);
  }
  // The boil: clumps of foam heaving at different heights and sizes, bigger in the middle.
  const n = Math.max(6, Math.round(w / 3.5));
  for (let i = 0; i < n; i++) {
    const k = 0.5 + 0.5 * Math.sin(now / (190 + (i % 4) * 40) + i * 1.7 + seed);
    const v = Math.sin(i * 12.9898 + seed) * 0.5 + 0.5;
    const big = Math.max(0.2, 1 - Math.abs(v - 0.5) * 1.6);
    g.globalAlpha = 0.3 + 0.5 * k * big;
    ell(g, '#f2f8f6', cx + (v - 0.5) * (w + 6), y - 1 - k * 4 * big - (i % 3) * 1.5, (1.6 + k * 2.2) * (0.5 + big), (1 + k * 1.2) * (0.5 + big));
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 14; i++) {
    const u = (now / 720 + i / 14 + seed * 0.13) % 1;
    const dir = i % 2 ? 1 : -1;
    const reach = (10 + (i % 4) * 7) * (0.6 + w / 80);
    ell(g, `rgba(240,248,248,${(0.75 * (1 - u)).toFixed(3)})`, cx + dir * (w * 0.3 + u * reach), y - 3 - Math.sin(u * Math.PI) * (8 + (i % 3) * 6), 1.1, 1.1);
  }
  for (let i = 0; i < 8; i++) {
    const u = (now / 3200 + i / 8 + seed * 0.29) % 1;
    const s = (12 + u * 34) * (0.6 + w / 90) * mist;
    g.globalAlpha = Math.min(1, 0.42 * mist) * Math.sin(u * Math.PI);
    g.drawImage(P, cx + (i - 3.5) * w * 0.1 + u * 30 * (i % 2 ? 1 : -0.6) - s, y - 6 - u * 46 * mist - s * 0.6, s * 2, s * 1.2);
  }
  g.globalAlpha = 1;
}
// Dec 5, later (Adrian: the waterfall unnatural, /rate): boulders at the lip, the water pouring between them, so the river's band doesn't
// end on a cut corner at the drop and the sheet comes out of rock, not out of a box. Mine, unseen.
// Bedded in the shoulder's flank at the lip's right end, flat, half under the water's edge; none out on the river.
const LIP_ROCKS = [[FALL[1] + 1, RISE_WATER + 1, 13, 6], [FALL[1] + 15, RISE_WATER + 6, 10, 5]];
const lipRocks = () =>
  sprite('clfliprocks', [FALL[0] - 16, RISE_WATER - 18, FALL[1] - FALL[0] + 44, 34], (g) => {
    const r = seeded(9601);
    for (const [x, y, w, h] of LIP_ROCKS) {
      ell(g, 'rgba(8,14,16,.5)', x + 1.5, y + 2, w + 1, h);
      ell(g, '#4a494e', x, y, w, h);
      ell(g, '#5e5d5a', x - w * 0.12, y - h * 0.18, w * 0.86, h * 0.78);
      ell(g, 'rgba(236,230,212,.3)', x - w * 0.3, y - h * 0.55, w * 0.42, h * 0.2);
      ell(g, 'rgba(10,22,26,.45)', x, y + h * 0.55, w * 0.9, h * 0.35);
      ell(g, 'rgb(86,128,58)', x + w * 0.2 * (r() - 0.5), y - h * 0.82, w * 0.5, 1.3);
      // Foam where the water laps their foot.
      for (let i = 0; i < 3; i++) ell(g, 'rgba(232,244,242,.35)', x - w * 0.8 + r() * w * 1.6, y + h * (0.55 + r() * 0.3), 1.5 + r() * 2.5, 0.6 + r() * 0.5);
    }
  });
// The Rise's river over its lip into cliff 1's pond. The surface speeds up toward the lip (glints running right, faster the nearer),
// thins and lights as it goes over (crossing.js's curl), then the sheet.
function drawFall(g, now) {
  const [a, b] = FALL;
  for (let i = 0; i < 10; i++) {
    const u = (now / 1500 + i / 10) % 1;
    g.fillStyle = `rgba(226,242,238,${(0.5 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(a - 150 + 150 * u ** 1.7, RISE_WATER + 1.5 + (i % 3) * 2.2, 5 + u * 12, 0.9);
  }
  g.fillStyle = kept('curl', () => {
    const s = g.createLinearGradient(a - 60, 0, a + 6, 0);
    s.addColorStop(0, 'rgba(150,196,194,0)');
    s.addColorStop(1, 'rgba(184,220,216,.85)');
    return s;
  });
  g.beginPath();
  g.moveTo(a - 70, RISE_WATER);
  g.quadraticCurveTo(a - 16, RISE_WATER - 4.5, a + 10, RISE_WATER + 4);
  g.lineTo(a + 8, RISE_WATER + 11);
  g.quadraticCurveTo(a - 22, RISE_WATER + 2, a - 70, RISE_WATER + 3);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,250,236,.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(a - 50, RISE_WATER - 0.5);
  g.quadraticCurveTo(a - 14, RISE_WATER - 4, a + 8, RISE_WATER + 3.5);
  g.stroke();
  sheetFall(g, now, { x0: a, x1: b - 6, top: RISE_WATER - 1, bot: POND.y - 3, flare: 12, jet: 10, seed: 1, mist: 1.3 });
  stamp(g, lipRocks());
  // Spray off the rocks where the water strikes them.
  for (let i = 0; i < 6; i++) {
    const u = (now / 640 + i / 6) % 1;
    ell(g, `rgba(240,248,248,${(0.6 * (1 - u)).toFixed(3)})`, b - 6 + u * 10 * (i % 2 ? 1 : 0.4), RISE_WATER - 6 - Math.sin(u * Math.PI) * 6, 1, 1);
  }
}
// Dec 5 (Adrian: where the water ends looked unnatural; his pick, "one shoulder of rock"): no spill down cliff 1's front. The pool's
// overflow leaves between two boulders at its right end and runs as a brook along the back of cliff 1's top, at the shoulder's foot, down
// its slope, then drops off its far end in a short cascade onto cliff 2 and sinks into a crack in the rock there. Mine, unseen.
const BROOK1 = { x0: POND.x1 - 10, x1: CLIFF1.x1 + 2, sink: CLIFF1.x1 + 22 };
const brookY = (x) => cliffY(x) - 4;
const brookBed = () =>
  sprite('clfbrook1', [BROOK1.x0 - 6, CLIFF1.y - 14, BROOK1.sink - BROOK1.x0 + 40, CLIFF2.y - CLIFF1.y + 28], (g) => {
    const r = seeded(9419);
    const XS = [];
    for (let x = BROOK1.x0; x < BROOK1.x1; x += 6) XS.push(x);
    XS.push(BROOK1.x1);
    // Its bed: a dark worn channel, the water in it lighter where it runs shallow, the far bank in the shoulder's shade.
    const half = (x) => 2.6 + 0.9 * Math.sin(x / 23) + 0.5 * Math.sin(x / 7.3);
    poly(g, [...XS.map((x) => [x, brookY(x) - half(x) - 1.2]), ...[...XS].reverse().map((x) => [x, brookY(x) + half(x) + 1.2])], '#2a2c2e');
    poly(g, [...XS.map((x) => [x, brookY(x) - half(x)]), ...[...XS].reverse().map((x) => [x, brookY(x) + half(x)])], '#35606a');
    poly(g, [...XS.map((x) => [x, brookY(x) - half(x) * 0.2]), ...[...XS].reverse().map((x) => [x, brookY(x) + half(x) * 0.7])], '#4a7c80');
    // Pebbles along both banks, the near ones bigger and lit; moss tufts on the far bank.
    for (let x = BROOK1.x0 + 4; x < BROOK1.x1 - 2; x += 4 + r() * 7) {
      const y = brookY(x);
      const h = half(x);
      ell(g, r() < 0.5 ? '#6d6a64' : '#58564f', x, y + h + 0.8, 1.8 + r() * 2.2, 1 + r() * 0.8);
      if (r() < 0.5) ell(g, 'rgba(236,230,212,.3)', x - 0.6, y + h, 1, 0.4);
      if (r() < 0.6) ell(g, r() < 0.5 ? '#45443f' : '#3a3936', x + 2, y - h - 0.6, 1.4 + r() * 1.6, 0.8 + r() * 0.5);
      if (r() < 0.25) ell(g, 'rgb(86,128,58)', x + 1, y - h - 1.2, 2.6, 0.9);
    }
    // The two boulders the pool spills out between.
    for (const [x, s] of [[BROOK1.x0 + 2, 1.15], [BROOK1.x0 + 16, 0.85]]) {
      const y = brookY(x) + (s > 1 ? 3 : -3);
      ell(g, '#3a3b3e', x + 0.8, y + 1, 7.5 * s, 4.6 * s);
      ell(g, '#6a6862', x, y, 7 * s, 4.2 * s);
      ell(g, 'rgba(236,230,212,.32)', x - 2 * s, y - 1.8 * s, 3.2 * s, 1);
      ell(g, 'rgb(86,128,58)', x + 2 * s, y - 3.4 * s, 3.4 * s, 1.1);
    }
    // Where it sinks on cliff 2: a crack in the rock, dark and wet round it, stones fallen in.
    const sx = BROOK1.sink;
    const sy = CLIFF2.y - 4;
    ell(g, 'rgba(20,26,28,.55)', sx, sy + 0.5, 15, 4.4);
    ell(g, '#101416', sx, sy, 10, 2.6);
    ell(g, '#06080a', sx + 1, sy + 0.3, 6.5, 1.5);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      ell(g, i % 2 ? '#5e5d5a' : '#6d6b66', sx + Math.cos(a) * 12, sy + Math.sin(a) * 3.6, 2.6 + (i % 3), 1.5);
    }
    ell(g, 'rgb(86,128,58)', sx + 10, sy - 3, 3, 1);
  });
function drawBrook(g, now) {
  stamp(g, brookBed());
  // Glints running downstream, quicker on the slope.
  const len = BROOK1.x1 - BROOK1.x0;
  for (let i = 0; i < 16; i++) {
    const u = (now / 2600 + i / 16) % 1;
    const x = BROOK1.x0 + u * len;
    g.fillStyle = `rgba(226,242,238,${(0.55 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(x, brookY(x) - 1 + (i % 3) * 0.9, 3 + (i % 4), 0.8);
  }
  // Off cliff 1's end, down the step onto cliff 2, into the crack.
  const top = brookY(CLIFF1.x1) + 1;
  const bot = CLIFF2.y - 6;
  sheetFall(g, now, { x0: CLIFF1.x1 + 1, x1: CLIFF1.x1 + 9, top, bot, flare: 8, seed: 5, mist: 0.6 });
  g.fillStyle = 'rgba(96,146,152,.75)';
  g.beginPath();
  g.moveTo(CLIFF1.x1 + 4, bot);
  g.quadraticCurveTo(BROOK1.sink - 8, bot + 3, BROOK1.sink - 4, CLIFF2.y - 4);
  g.lineTo(BROOK1.sink - 6, CLIFF2.y - 2);
  g.quadraticCurveTo(BROOK1.sink - 10, bot + 5, CLIFF1.x1 + 2, bot + 2);
  g.closePath();
  g.fill();
}

function drawPond(g, now) {
  stamp(g, pondBed());
  // Rings spreading from the fall, slow light moving on the surface.
  for (let i = 0; i < 3; i++) {
    const u = (now / 1800 + i / 3) % 1;
    g.strokeStyle = `rgba(214,236,236,${(0.45 * (1 - u)).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse((FALL[0] + FALL[1]) / 2 + 6, POND.y, 8 + u * 60, 1.6 + u * 6, 0, 0, TAU);
    g.stroke();
  }
  const cx = (POND.x0 + POND.x1) / 2;
  g.fillStyle = 'rgba(255,232,190,.3)';
  g.fillRect(cx + 16 + Math.sin(now / 900) * 8, POND.y + 1, 30, 1);
}
// A mountain goat (Dec 1, later, Adrian: the old ones looked cheap, make them like the dogs): dog.js `drawGoat`, on the dogs' skeleton.
// It grazes, and now and then lifts its head to look about; the one you startle leaps.
const GOAT_SIZE = 0.9;
function goat(g, x, y, f, k, now, pose) {
  drawGoat(g, x, y, f, pose ?? (Math.sin(now / 2600 + k * 2.1) > 0.55 ? 'stand' : 'graze'), GOAT_SIZE, now, k);
}
// The eagle on its nest on the Rise's crag corner: a bowl of sticks, a dark bird with a pale head that turns now and then.
function nest(g, now) {
  const { x, y } = NEST;
  const r = seeded(9171);
  g.strokeStyle = '#4a3a28';
  g.lineWidth = 1.6;
  for (let i = 0; i < 14; i++) {
    const a = -1 + r() * 2;
    g.beginPath();
    g.moveTo(x - 14 + r() * 4, y - 2 - r() * 4);
    g.lineTo(x + 14 - r() * 4, y - 2 - r() * 4 + a * 3);
    g.stroke();
  }
  ell(g, '#3a2e22', x, y - 3, 13, 3.2);
  const turn = Math.sin(now / 3100) > 0.3 ? -1 : 1;
  g.save();
  g.translate(x, y - 5);
  poly(g, [[-7, 0], [-6, -10], [0, -14], [6, -10], [7, 0]], '#3c2c22');
  poly(g, [[-6, -2], [-9, 2], [-2, 0]], '#2a1e16');
  ell(g, '#efe6d2', 0, -15, 4, 3.6);
  poly(g, [[turn * 3, -16], [turn * 7, -14.6], [turn * 3, -13.4]], '#d8a640');
  ell(g, '#1a1410', turn * 1.6, -15.8, 0.7, 0.7);
  g.restore();
}
// The river's near rim (over its band's straight bottom): wet stones breaking the waterline, moss, foam lapping between them.
const rimStones = () =>
  sprite('clfrim', [FACE_L - 10, RISE_RIM - 14, RIVER_END - FACE_L + 20, 24], (g) => {
    const r = seeded(9193);
    for (let x = FACE_L; x < RIVER_END - 6; x += 9 + r() * 16) {
      const w = 6 + r() * 13;
      const h = 3 + r() * 6;
      const y = RISE_RIM + 2 - r() * 4 + Math.sin(x / 37) * 1.6;
      ell(g, '#3a3b3e', x, y, w, h + 1.5);
      ell(g, r() < 0.5 ? '#5e5d5a' : '#6d6b66', x, y - 0.8, w - 1, h);
      ell(g, 'rgba(232,228,214,.28)', x - w * 0.3, y - h * 0.6, w * 0.45, 0.9);
      if (r() < 0.4) ell(g, 'rgb(86,128,58)', x + w * 0.2, y + h * 0.4, w * 0.5, 1.4);
    }
  });
// ---------- Cliffs 2-5 (Nov 30, later: "go finish all") ----------
// Every shape, colour, place and timing below mine, unseen; the ideas his picks of my list (codes in docs/campaign.md).
const C2 = CLIFF2;
const C3 = CLIFF3;
const C4 = CLIFF4;
const C5 = CLIFF5;
// Dec 1, later (Adrian): the cabin gone; the spyglass stays where its porch was.
const SPY = { x: 1890 + WIDE };
const SPRING = { x: 1975 + WIDE };
// The brook off the mountain across cliff 3: since Dec 6, later, into the croc pool (the bridge gone).
const BROOK = { x: C3.brook, w: 12 };
// Parker's rope: down the biggest drop, cliff 2's end onto cliff 3. Dec 6 (Adrian: "weird"): it hung 10 inside the end, so it ran down
// over the rock's front like a seam, 1.6 thin with no ink, tied to nothing you could read and ending in mid-air. Now: a stake back on the
// top, the rope along the turf, over the rounded lip, hanging just clear of the end's face, its slack coiled on cliff 3.
const ROPE_X = C2.x1 + 3;
const STAKE_X = C2.x1 - 30;
// Dec 6 (Adrian): the liana (it hung from empty sky), the ivy curtain with its chest and the hide with its man removed.

// The rope Parker left (P5): lashed round a stake on cliff 2, over its end and down onto cliff 3, its slack in loose loops there.
// A laid rope: ink under it, the hemp, a lit strand twisting along it (short dashes), and the hanging part swaying a little.
function ropeStroke(g, path) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Dec 6: the lay as a soft lit strand and faint dark twists (bold even dashes read as a chain).
  for (const [c, w, d] of [['#2a2016', 3.2, null], ['#9c8156', 2.1, null], ['rgba(255,236,190,.3)', 0.7, [2.6, 1.4]], ['rgba(40,28,14,.22)', 1.4, [0.7, 3.3]]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.setLineDash(d || []);
    g.lineDashOffset = 0;
    g.beginPath();
    path();
    g.stroke();
  }
  g.setLineDash([]);
}
function drawRope(g, now) {
  const top = C2.y;
  const low = C3.y;
  const sw = Math.sin(now / 1700) * 2.2;
  // The stake, driven in leaning back, two turns of rope round it.
  poly(g, [[STAKE_X - 2.4, top + 1], [STAKE_X - 4.2, top - 13], [STAKE_X - 0.4, top - 14.5], [STAKE_X + 1.8, top + 1]], '#2a2016');
  poly(g, [[STAKE_X - 1.5, top], [STAKE_X - 3.2, top - 12.5], [STAKE_X - 1, top - 13.4], [STAKE_X + 0.8, top]], '#7a5a36');
  poly(g, [[STAKE_X - 3.2, top - 12.5], [STAKE_X - 2.4, top - 12.8], [STAKE_X - 0.6, top], [STAKE_X - 1.5, top]], 'rgba(255,226,170,.3)');
  ell(g, 'rgba(20,16,10,.35)', STAKE_X, top + 1, 5, 1.4);
  for (const y of [top - 6, top - 4]) ropeStroke(g, () => (g.moveTo(STAKE_X - 3.6, y - 0.6), g.quadraticCurveTo(STAKE_X - 1, y + 1.6, STAKE_X + 1.6, y + 0.4)));
  // Along the turf to the lip, over its shoulder, down the drop clear of the face, onto cliff 3.
  ropeStroke(g, () => {
    g.moveTo(STAKE_X + 1.4, top - 4);
    g.quadraticCurveTo(STAKE_X + 12, top - 0.5, ROPE_X - 8, top - 0.5);
    g.quadraticCurveTo(ROPE_X - 1, top - 0.2, ROPE_X, top + 7);
    g.bezierCurveTo(ROPE_X + 7 + sw * 0.4, top + 30, ROPE_X - 3 + sw, low - 40, ROPE_X + 3 + sw * 0.3, low - 3);
    g.quadraticCurveTo(ROPE_X + 3, low - 0.5, ROPE_X + 9 + sw * 0.5, low - 0.5);
  });
}
// The hot spring (C3): a pool in the rocks, steaming.
function drawSpring(g, now) {
  const y = C2.y - 9;
  ell(g, '#3a3b3e', SPRING.x, y, 36, 8);
  ell(g, '#4f8a8e', SPRING.x, y, 32, 6.2);
  ell(g, 'rgba(214,240,236,.35)', SPRING.x - 9, y - 2, 13, 1.2);
  for (let i = 0; i < 9; i++) ell(g, i % 2 ? '#5e5d5a' : '#6d6b66', SPRING.x - 34 + i * 8.5, y + 5 + Math.sin(i * 2.1) * 1.4, 5.4, 3);
  for (let i = 0; i < 8; i++) {
    const u = (now / 2800 + i / 8) % 1;
    ell(g, `rgba(236,236,230,${(0.36 * (1 - u)).toFixed(3)})`, SPRING.x - 20 + i * 5 + Math.sin(now / 700 + i) * 4, y - 6 - u * 70, 7 + u * 14, 5 + u * 10);
  }
}
// The spyglass (C1): brass on a wooden tripod, pointed down the valley.
function drawSpy(g) {
  const x = SPY.x;
  const y = C2.y;
  g.strokeStyle = '#3a2a1e';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - 8, y);
  g.lineTo(x, y - 27);
  g.lineTo(x + 8, y);
  g.moveTo(x, y - 27);
  g.lineTo(x + 1, y);
  g.stroke();
  g.save();
  g.translate(x, y - 28);
  g.rotate(0.3);
  g.fillStyle = '#b08a4a';
  g.fillRect(-6, -2.8, 26, 5.6);
  g.fillStyle = '#d8b26a';
  g.fillRect(18, -3.6, 3.6, 7.2);
  g.fillRect(2, -3, 1.6, 6);
  g.restore();
}
// Cliff 4's roots (kapok roots gripping the rock), its stream on a fallen trunk.
const roots4 = () =>
  sprite('clfroots', [C4.x0 - 10, C4.y + C4.ramp - 20, C4.x1 - C4.x0 + 20, 140], (g) => {
    const r = seeded(9241);
    g.lineCap = 'round';
    for (let x = C4.x0 + 20; x < C4.x1 - 10; x += 34 + r() * 40) {
      const y = cliffAt(C4, x) + 2;
      g.strokeStyle = '#5a4430';
      g.lineWidth = 4 + r() * 3;
      g.beginPath();
      g.moveTo(x, y - 2);
      g.bezierCurveTo(x - 8, y + 30, x + 16, y + 52, x + 4 + r() * 10, y + 90 + r() * 30);
      g.stroke();
      g.strokeStyle = 'rgba(255,214,170,.18)';
      g.lineWidth = 1.2;
      g.stroke();
    }
  });
// The last pond (5): water across the way under cliff 5's end, lily pads, reeds; the croc lying in it (`drawCroc`).
const pondFront = () => pondFrontOf('clfpondf', C5.pond[0], C5.pond[1], POND_Y, 9251);
// Dec 6, later: the croc pool at cliff 3's start has the same water and near lip.
function pondFrontOf(key, a, b, POND_Y, seed) {
  return sprite(key, [a - 44, POND_Y - 12, b - a + 88, WATER + 24 - POND_Y], (g) => {
    const r = seeded(seed);
    // The surface going back, dark under the far bank, light where the sky lies in it.
    g.fillStyle = vgrad(g, POND_Y - 9, POND_Y + 4, [[0, '#1e3436'], [0.5, '#3c6a6a'], [1, '#4f7f7e']]);
    g.beginPath();
    g.moveTo(a - 4, POND_Y + 4);
    g.lineTo(a, POND_Y - 9);
    g.lineTo(b, POND_Y - 9);
    g.lineTo(b + 4, POND_Y + 4);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,220,170,.18)';
    g.fillRect(a + 10, POND_Y - 3, b - a - 20, 1);
    // The near lip: the terrace's own rock carried across in front of the water, down to the valley.
    const lip = [];
    for (let x = a - 36; x <= b + 36; x += 6) lip.push([x, POND_Y + 4 + (Math.max(0, a - 8 - x) ** 1.5 + Math.max(0, x - b - 8) ** 1.5) * 0.12 + (r() - 0.5) * 2.4]);
    const end = (x0, dir) => {
      const out = [];
      for (let d = 4; d <= WATER + 20 - POND_Y; d += 10) out.push([x0 + dir * (Math.min(1, d / 30) * 9 + Math.sin(d / 13 + x0) * 2.4), POND_Y + 4 + d]);
      return out;
    };
    const body = [...lip, ...end(b + 36, -1), ...end(a - 36, 1).reverse()];
    stone(g, body, a - 40, b + 40, POND_Y + 4);
    g.save();
    poly(g, body);
    g.clip();
    g.fillStyle = vgrad(g, POND_Y, WATER + 20, [[0, 'rgba(8,14,12,.2)'], [0.2, 'rgba(8,14,12,0)'], [1, 'rgba(8,14,12,.4)']]);
    g.fillRect(a - 40, POND_Y, b - a + 80, WATER + 20 - POND_Y);
    // Shade where it meets cliff 5's end and the far bank, fading out.
    for (const [x, dir] of [[a - 36, 1], [b + 36, -1]]) {
      const sh = g.createLinearGradient(x, 0, x + dir * 16, 0);
      sh.addColorStop(0, 'rgba(8,12,10,.45)');
      sh.addColorStop(1, 'rgba(8,12,10,0)');
      g.fillStyle = sh;
      g.fillRect(Math.min(x, x + dir * 16), POND_Y, 16, WATER + 20 - POND_Y);
    }
    g.restore();
    g.strokeStyle = 'rgba(214,236,224,.4)';
    g.lineWidth = 1;
    g.beginPath();
    lip.forEach(([x, y], i) => (i ? g.lineTo(x, y - 0.6) : g.moveTo(x, y - 0.6)));
    g.stroke();
    g.strokeStyle = 'rgb(86,128,58)';
    g.lineWidth = 1.2;
    for (const [x, y] of lip) if (r() < 0.6) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 3, y + 3 + r() * 5);
      g.stroke();
    }
  });
}
function drawPondWater(g, camp, now, me) {
  const [a, b] = C5.pond;
  stamp(g, pondFront());
  // 5c: a felled trunk lying across the back of the pond, rounded, its cut end showing its rings, Emman's net hanging off it.
  const t0 = a + 6;
  const t1 = b - 24;
  const ty = POND_Y - 10;
  g.fillStyle = '#4a3426';
  g.beginPath();
  g.moveTo(t0, ty - 2.6);
  g.lineTo(t1, ty - 2.2);
  g.quadraticCurveTo(t1 + 3, ty, t1, ty + 2.4);
  g.lineTo(t0, ty + 2.6);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,214,170,.22)';
  g.fillRect(t0 + 3, ty - 2.4, t1 - t0 - 6, 1);
  ell(g, 'rgba(98,138,62,.8)', t0 + 30, ty - 2.4, 12, 1.2);
  ell(g, '#c9a06a', t0, ty, 2.4, 2.6);
  ell(g, '#8a6a44', t0, ty, 1.2, 1.4);
  g.strokeStyle = 'rgba(214,200,160,.6)';
  g.lineWidth = 0.7;
  for (let i = 0; i < 7; i++) {
    const x = a + 40 + i * 5;
    g.beginPath();
    g.moveTo(x, POND_Y - 8);
    g.lineTo(x - 3 + Math.sin(now / 1200 + i) * 0.8, POND_Y - 1);
    g.stroke();
  }
  for (const [x, w] of [[a + 8, 9], [a + 58, 7], [b - 14, 8]]) ell(g, '#5f8a3c', x, POND_Y + 1, w, 2.4);
  g.strokeStyle = '#5f8a3c';
  g.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(b - 4 + i * 3, POND_Y + 1);
    g.lineTo(b - 3 + i * 3 + Math.sin(now / 900 + i), POND_Y - 12 - (i % 3) * 4);
    g.stroke();
  }
  drawCroc(g, camp, me, now);
}
// The croc (Dec 6, Adrian: "add a crocodile there, you can't get near cuz he will eat you"; rootrun.js `moveCroc`): lying in the pond,
// most of him under: the scute rows of his back and tail, his long head flat on the water with its eye knobs and nostrils up, the teeth
// a crocodile shows with his mouth shut. He faces you and his head follows you along the pond. When he takes someone he bursts up out of
// the water, jaws wide, snaps, and sinks back in a boil of spray and rings. Inked like the forest's other animals. Mine, unseen.
const CROC_BITE = 42; // rootrun.js secs(1.4)
const CR = { back: '#435030', dark: '#262e1c', lit: '#75834c', belly: '#cfc196', ink: '#0b0a0a', eye: '#dcbc44', mouth: '#b4685a', throat: '#5a2420', tooth: '#efe6d2' };
function inkFill(g, fill, path, w = 1.4) {
  g.beginPath();
  path();
  g.lineJoin = 'round';
  g.strokeStyle = CR.ink;
  g.lineWidth = w;
  g.stroke();
  g.fillStyle = fill;
  g.fill();
}
function crocJaw(g, top, open) {
  // A jaw from the hinge (0, 0) forward 34; the upper one turned up by `open`, the lower down a third as much.
  g.save();
  g.rotate(top ? -open * 0.85 : open * 0.3);
  const s = top ? -1 : 1;
  if (open > 0.05) {
    inkFill(g, CR.mouth, () => {
      g.moveTo(0, 0);
      g.lineTo(33, s * 0.4);
      g.lineTo(32, s * 1.6);
      g.lineTo(0, s * 2.6);
      g.closePath();
    }, 1);
  }
  // Inked along its outer edge and lip only: its back runs into the skull (Dec 8: an inked back edge boxed the head on).
  const jaw = () => {
    g.moveTo(-4, s * 5.6);
    g.bezierCurveTo(8, s * 5.6, 22, s * 3.6, 34, s * 1.8);
    g.quadraticCurveTo(37, s * 0.2, 33, -s * 0.2);
    g.lineTo(0, -s * 0.4);
  };
  g.beginPath();
  jaw();
  g.lineJoin = 'round';
  g.strokeStyle = CR.ink;
  g.lineWidth = 1.4;
  g.stroke();
  g.closePath();
  g.fillStyle = top ? CR.back : CR.dark;
  g.fill();
  // Teeth along the edge: a crocodile shows his with his mouth shut.
  g.fillStyle = CR.tooth;
  for (let k = 0; k < 7; k++) {
    const x = 6 + k * 4 + (k % 2);
    const h = 1.6 + (k === 2 || k === 5 ? 1.2 : 0);
    g.beginPath();
    g.moveTo(x - 0.9, 0);
    g.lineTo(x, -s * h);
    g.lineTo(x + 0.9, 0);
    g.fill();
  }
  if (top) {
    // The nostril knob at the tip, the eye knob behind, lit on top.
    inkFill(g, CR.back, () => g.ellipse(31, -2.6, 3, 1.8, 0, 0, TAU), 1);
    ell(g, CR.ink, 31.6, -3, 0.6, 0.4);
    ell(g, 'rgba(255,240,200,.25)', 14, -4.4, 9, 0.8);
  }
  g.restore();
}
function drawCroc(g, camp, me, now) {
  const [a, b] = C5.pond;
  const [hx, bite] = camp?.rw?.cr ?? [(a + b) / 2, 0];
  crocIn(g, a, b, POND_Y, hx, bite, me, now, -1);
}
// One croc lying in water from a to b, its surface at PY, his head at hx. `take`: seconds into eating a man (cliffs.js `drawPool`), or -1.
function crocIn(g, a, b, PY, hx, bite, me, now, take, S = 1.35) {
  const eating = take >= 0 && take < 2.2;
  const f = eating ? -1 : me && me.x > hx ? 1 : -1;
  const u = bite > 0 ? 1 - bite / CROC_BITE : 1;
  let up = bite > 0 ? (u < 0.18 ? u / 0.18 : u < 0.38 ? 1 : Math.max(0, 1 - (u - 0.38) / 0.4)) : 0;
  // Now and then he lifts his head and gapes, as they do basking, so you see what's in the pond.
  const gp = (now % 7000) / 1800;
  const gape = gp < 1 && !eating ? Math.sin(gp * Math.PI) : 0;
  let open = bite > 0 ? (u < 0.16 ? u / 0.16 : u < 0.26 ? 1 - (u - 0.16) / 0.1 : 0) : 0.04 + 0.04 * Math.sin(now / 1300) + gape * 0.5;
  // The take (Dec 6, later: Area 17's way, big and red): up out of the water jaws wide as the man drops in, the snap, two death rolls
  // with him held across the jaws, then down under, his boots last.
  let roll = 1;
  let sink = 0;
  if (eating) {
    up = take < 0.12 ? take / 0.12 : take < 1.3 ? 0.62 : Math.max(0, 0.62 * (1 - (take - 1.3) / 0.4));
    open = take < 0.12 ? 1 : take < 0.18 ? 1 - ((take - 0.12) / 0.06) * 0.85 : 0.15;
    // The death roll: two turns. His outline squashes as he turns and shows his pale belly half the time (a flip read as a slab).
    if (take > 0.25 && take < 1.3) {
      const c = Math.cos(((take - 0.25) / 1.05) * TAU * 2);
      roll = (c < 0 ? -1 : 1) * (0.55 + 0.45 * Math.abs(c));
    }
    sink = take > 1.4 ? Math.min(30, (take - 1.4) * 40) : 0;
  }
  const y = PY - 2;
  const sway = Math.sin(now / 1500) * 1.4;
  g.save();
  g.beginPath();
  g.rect(a - 4, PY - 220, b - a + 8, 226);
  g.clip();
  g.translate(hx, y);
  g.scale(f * S, S);
  // His bulk under the water, dark through it; the tail sways.
  ell(g, 'rgba(14,24,16,.5)', -46, 3, 50, 4.6);
  g.strokeStyle = 'rgba(14,24,16,.45)';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-80, 3);
  g.quadraticCurveTo(-100, 3 + sway + (eating ? Math.sin(now / 60) * 4 : 0), -118, 2 - sway);
  g.stroke();
  g.save();
  // What's above the surface only (he goes under).
  g.beginPath();
  g.rect(-200, -200, 400, 201.4);
  g.clip();
  g.translate(0, sink);
  g.translate(0, -3);
  g.scale(1, Math.abs(roll));
  g.translate(0, 3);
  const belly = roll < 0;
  // The back over the surface: a low hump, scute rows along it, two crests down the tail (his pale belly as he rolls).
  const lift = up * 4;
  inkFill(g, belly ? CR.belly : CR.back, () => {
    g.moveTo(-104, 1.4 + sway * 0.4);
    g.quadraticCurveTo(-80, -1.6 - lift, -56, -3.4 - lift);
    g.quadraticCurveTo(-30, -5 - lift, -8, -3.6 - lift);
    // A rounded chest and a full underside (under the water, but it's what shows as he rolls belly up: no slab).
    g.quadraticCurveTo(-1, -1, -6, 3);
    g.quadraticCurveTo(-56, 10 + lift, -104, 1.8);
    g.closePath();
  });
  ell(g, 'rgba(255,240,200,.16)', -40, -3.6 - lift, 26, 0.9);
  if (belly) for (let k = 0; k < 10; k++) seg(g, 'rgba(120,104,70,.5)', 0.6, [[-14 - k * 8, -4 - lift + k * 0.2], [-16 - k * 8, -1], [-14 - k * 8, 3 + (k < 6 ? 2 : 0)]]);
  else for (let k = 0; k < 15; k++) {
    const x = -12 - k * 6.2;
    const top = (k < 8 ? -3.6 - Math.sin((k / 8) * Math.PI) * 1.6 : -2 + (k - 8) * 0.4) - lift * (1 - k / 15);
    const h = k < 8 ? 2.2 : 2.8 - (k - 8) * 0.2;
    for (const dz of k < 8 ? [-1.2, 1.2] : [0]) {
      g.fillStyle = k % 2 ? CR.dark : CR.lit;
      g.beginPath();
      g.moveTo(x - 2.2, top + 0.6 + dz * 0.3);
      g.quadraticCurveTo(x, top - h + dz * 0.3, x + 2.2, top + 0.6 + dz * 0.3);
      g.fill();
    }
  }
  // The head on its neck, raised and turned up as he lunges.
  g.save();
  g.translate(-6, -2 - up * 26 - gape * 2);
  g.rotate(-up * (eating ? 0.35 : 0.95) - gape * 0.12);
  // The back of his skull, running on into the neck (no seam when he's down).
  g.fillStyle = belly ? CR.belly : CR.back;
  g.beginPath();
  g.moveTo(-24, 3 + up * 24);
  g.quadraticCurveTo(-12, -4.4, 0, -4.6);
  g.lineTo(6, -3.4);
  g.lineTo(6, 3);
  g.closePath();
  g.fill();
  g.strokeStyle = CR.ink;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-10, -3.4);
  g.quadraticCurveTo(-6, -4.8, 0, -4.6);
  g.stroke();
  crocJaw(g, false, open);
  // The man, held across the jaws (or dropping into them).
  if (eating) heldMan(g, take, now);
  crocJaw(g, true, open);
  // The eye knob: up off the skull, a gold eye with a slit, a lid that blinks now and then.
  const blink = now % 5200 < 140 || (eating && take > 0.15);
  g.save();
  g.rotate(-open * 0.85);
  inkFill(g, CR.back, () => g.ellipse(6, -5, 3.6, 2.8, 0, 0, TAU), 1.1);
  if (!blink) {
    ell(g, CR.eye, 6.6, -5.6, 1.9, 1.4);
    ell(g, CR.ink, 6.8, -5.6, 0.45, 1.3);
    ell(g, 'rgba(255,255,240,.8)', 7.4, -6.3, 0.5, 0.4);
  } else ell(g, CR.dark, 6.6, -5.6, 1.9, 0.6);
  g.restore();
  g.restore();
  g.restore();
  // The surface over his lower half: the pond's own water, and its lit line along him.
  g.fillStyle = 'rgba(52,96,98,.72)';
  g.beginPath();
  g.moveTo(-124, 8);
  for (let x = -124; x <= 44; x += 6) g.lineTo(x, 1.4 + Math.sin(x / 7 + now / 700) * 0.5);
  g.lineTo(44, 8);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(214,236,236,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let x = -110; x <= 36; x += 6) (x === -110 ? g.moveTo : g.lineTo).call(g, x, 1.4 + Math.sin(x / 7 + now / 700) * 0.5);
  g.stroke();
  g.restore();
  // Rings off him, slow; spray and a boil when he lunges.
  const cx = hx + f * 7 * S;
  for (let k = 0; k < 2; k++) {
    const v = (now / 3200 + k * 0.5) % 1;
    g.strokeStyle = `rgba(214,236,236,${(0.32 * (1 - v)).toFixed(3)})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(cx, PY + 0.5, 10 + v * 26, 1.2 + v * 2.6, 0, 0, TAU);
    g.stroke();
  }
  if (bite > 0 && !eating) {
    const k = Math.min(1, u / 0.6);
    for (let i = 0; i < 14; i++) {
      const ang = -0.4 - (i / 13) * 2.3;
      const d = 6 + k * (18 + (i % 4) * 7);
      const dx = Math.cos(ang) * d;
      const dy = Math.sin(ang) * d * 1.4 + k * k * 30;
      if (dy > 4) continue;
      ell(g, `rgba(226,240,236,${(0.8 * (1 - k)).toFixed(3)})`, cx + dx, PY - 2 + dy, 1.6 - k * 0.6, 1.6 - k * 0.6);
    }
    g.strokeStyle = `rgba(226,240,236,${(0.7 * (1 - u)).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(cx, PY + 0.5, 14 + u * 40, 2 + u * 4, 0, 0, TAU);
    g.stroke();
    ell(g, `rgba(236,244,240,${(0.5 * (1 - u)).toFixed(3)})`, cx, PY, 18 * (1 - u * 0.5), 3);
  }
}
// The man in the croc's jaws, in the head's own frame (the jaws run from 0 to 34 along x): the trapper's olive kit and helmet (Emman's men),
// inked like everyone. Dropping in (take < 0.12) he falls from above into the open mouth; held, he's slung across the jaws, his legs
// hanging off one side and his arms and head off the other, kicking, then limp.
const MAN = { shirt: '#6a5e3e', vest: '#5a4a30', legs: '#4a4030', boot: '#1a1814', skin: '#b4805a', hat: '#4f5a38', band: '#2e3622' };
function heldMan(g, take, now) {
  // Sized to the trapper on screen (the croc's frame is 2x): a round head, a small body, short thin limbs (Dec 6: drawn 2.5x, it read huge).
  const drop = take < 0.12 ? (1 - take / 0.12) * 30 : 0;
  const kick = take < 0.9 ? Math.sin(now / 55) * (1 - take / 0.9) : 0;
  g.save();
  g.translate(18, -1 - drop);
  g.rotate(-0.1 + (drop ? 0.9 : 0));
  g.lineCap = 'round';
  const limb = (pts, w, c) => {
    seg(g, CR.ink, w + 0.9, pts);
    seg(g, c, w, pts);
  };
  // Legs over the far side of the snout, boots dangling; arms and head over the near side.
  // Held at the waist: legs hang down past the lower jaw on one side, head and arms on the other.
  limb([[3, 0.5], [5.6, 5 + kick], [6.4, 10 + kick * 1.5]], 1.8, MAN.legs);
  limb([[2.2, 1], [3.6, 5.6 - kick], [3.4, 10.6 - kick]], 1.8, MAN.legs);
  for (const [x, yy] of [[6.4, 10 + kick * 1.5], [3.4, 10.6 - kick]]) inkFill(g, MAN.boot, () => g.ellipse(x + 0.6, yy + 0.6, 1.5, 1, 0, 0, TAU), 0.6);
  limb([[-2.6, 0.4], [-4, 4.6 - kick * 1.5], [-3, 9 - kick]], 1.5, MAN.shirt);
  limb([[-2, 0], [-2.6, 4.4 + kick], [-1.2, 8.6 + kick * 0.5]], 1.5, MAN.shirt);
  inkFill(g, MAN.vest, () => g.roundRect(-4, -2.4, 8, 5, 1.8), 0.8);
  // His head, hanging, the helmet half off it.
  g.save();
  g.translate(-6.6, 7.4);
  g.rotate(1.4 + kick * 0.3);
  inkFill(g, MAN.skin, () => g.ellipse(0, 0, 5.8, 5.8, 0, 0, TAU), 0.8);
  // Spiral eyes (the house rule for anyone stunned).
  g.strokeStyle = CR.ink;
  g.lineWidth = 0.4;
  for (const ex of [-2, 2]) {
    g.beginPath();
    for (let a = 0; a < TAU * 1.6; a += 0.5) (a ? g.lineTo : g.moveTo).call(g, ex + Math.cos(a + now / 90) * a * 0.11, 0.8 + Math.sin(a + now / 90) * a * 0.11);
    g.stroke();
  }
  if (take < 0.3) {
    inkFill(g, MAN.hat, () => g.ellipse(0, -1.2, 4.8, 4.2, 0, Math.PI, TAU), 0.7);
    seg(g, MAN.band, 0.6, [[-4.6, -1.2], [4.6, -1.2]]);
  }
  g.restore();
  // Blood running off him over the jaw.
  if (take > 0.15) for (const [x, len] of [[-1.5, 4], [1.5, 5.5], [3.5, 3]]) seg(g, BLOOD[1], 0.8, [[x, 2.4], [x + 0.3, 2.4 + len * Math.min(1, (take - 0.15) * 3)]]);
  g.restore();
}

const BLOOD = ['#d8222a', '#b0121a', '#7a0a10'];
function seg(g, c, w, pts) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
// The croc pool at cliff 3's start (Dec 6, later) became his ground (Dec 8, Adrian: "revamp that croc, one croc only, extend his habitat,
// make him roam around that whole platform", "a croc here that can walk, does good animation", "that kills people, even me"): cliff 3 is
// one floor and he walks all of it (rootrun.js `moveCroc3`). His habitat lies along its back: a mud wallow the brook runs into, slides
// where he hauls out, his nest mound with eggs, a deer's skull and ribs, a sunk log, reeds; the basker and the pool are gone. Mine, unseen.
const CR3_S = 1.3;
const habitat = () =>
  sprite('clfcroc3hab', [C3.x0 - 20, C3.y - 70, C3.x1 - C3.x0 + 40, 74], (g) => {
    const r = seeded(9281);
    const Y = C3.y - 3;
    const x0 = C3.x0 + 40;
    // The wallow: a sheet of wet mud, darker toward its middle, sky in the water lying in it, where the brook ends.
    const wx = BROOK.x;
    ell(g, '#2c2219', wx, Y - 1, 64, 6);
    ell(g, '#3e3024', wx - 4, Y - 2, 54, 4.6);
    ell(g, 'rgba(86,128,136,.75)', wx + 6, Y - 2.4, 34, 2.4);
    ell(g, 'rgba(214,236,236,.35)', wx + 2, Y - 3.2, 20, 0.7);
    for (const sx of [wx - 50, wx + 48]) {
      poly(g, [[sx - 8, Y - 6], [sx + 4, Y - 6], [sx + 10, Y], [sx - 12, Y]], 'rgba(120,100,76,.55)');
      seg(g, 'rgba(220,200,160,.25)', 0.7, [[sx - 4, Y - 5], [sx - 2, Y]]);
    }
    // Reeds and cattails in clumps along the back.
    for (const cx of [x0 - 10, wx - 80, wx + 80, C3.x1 - 90, x0 + 300]) {
      for (let k = 0; k < 9; k++) {
        const x = cx + (r() - 0.5) * 22;
        const h = 18 + r() * 26;
        const bend = (r() - 0.5) * 6;
        seg(g, r() < 0.5 ? '#5f7a34' : '#7a8a3c', 1.2, [[x, Y], [x + bend * 0.5, Y - h * 0.6], [x + bend, Y - h]]);
        if (r() < 0.35) ell(g, '#5a3a22', x + bend, Y - h + 4, 1.6, 4);
      }
    }
    // The nest mound: rotting leaves heaped, the eggs in its top.
    const nx = x0 + 30;
    ell(g, 'rgba(10,8,6,.35)', nx, Y, 22, 3);
    for (let k = 0; k < 16; k++) ell(g, ['#5a4228', '#6e5232', '#4a3620', '#7a6038'][k % 4], nx + (r() - 0.5) * 34, Y - 2 - r() * 10 * (1 - Math.abs(r() - 0.5)), 6 + r() * 5, 3 + r() * 2);
    for (const [dx, dy] of [[-5, -11], [1, -12], [6, -10.5], [-1, -9]]) {
      ell(g, '#6a5a44', dx + nx + 0.4, dy + Y + 0.6, 2.6, 1.8);
      ell(g, '#ece2cc', dx + nx, dy + Y, 2.4, 1.6);
      ell(g, 'rgba(255,255,255,.6)', dx + nx - 0.8, dy + Y - 0.6, 0.8, 0.5);
    }
    // A deer's skull and ribs, picked clean, and another's long bones further on.
    const bx = C3.x1 - 190;
    for (let k = 0; k < 5; k++) seg(g, '#d8ceb4', 1.3, [[bx + k * 4, Y - 2], [bx + k * 4 + 3, Y - 8 + Math.abs(k - 2)], [bx + k * 4 + 6, Y - 2]]);
    seg(g, '#c8bea4', 1.4, [[bx - 2, Y - 3], [bx + 24, Y - 3]]);
    ell(g, '#e0d6bc', bx - 8, Y - 4, 4.2, 3);
    ell(g, '#2a2218', bx - 9.4, Y - 4.4, 1, 0.9);
    seg(g, '#d8ceb4', 1, [[bx - 6, Y - 6], [bx - 3, Y - 13], [bx - 6, Y - 16]]);
    for (const [ax, rot] of [[x0 + 210, 0.15], [x0 + 228, -0.3]]) seg(g, '#d2c8ae', 1.6, [[ax - 9, Y - 1 - rot * 9], [ax + 9, Y - 1 + rot * 9]]);
    // A log half sunk in the mud.
    const lx = wx + 90;
    poly(g, [[lx, Y], [lx + 46, Y - 5], [lx + 48, Y - 1], [lx + 2, Y + 3]], '#4a3426');
    seg(g, 'rgba(255,214,170,.25)', 0.8, [[lx + 2, Y], [lx + 46, Y - 4.4]]);
    ell(g, '#8a6a44', lx + 47, Y - 3, 1.6, 2.2);
  });
// The croc on land, in his own frame (facing +x, his feet on y 0, his skull's hinge at x 0): a high walk, belly off the ground, legs in
// diagonal pairs, each foot planted while the body passes over it, then lifted and swung forward; the tail swaying behind and dragging
// its tip; the head bobbing with the steps. Far legs darker, behind him. `ph` the walk's phase, `low` how far his belly is down (a lunge
// slides it), `open` his jaws, `roll` the death roll's squash (negative shows his belly).
function crocLeg(g, hx, ph, far, splay, hind = false) {
  const s = Math.sin(ph);
  const lift = Math.max(0, -s) * 4.5;
  const fx = hx + 8 * Math.cos(ph) * splay;
  const hip = [hx, -10];
  const foot = [fx, -lift];
  // Elbows out and back on the front legs, knees forward on the hind, as a high walk carries them.
  const knee = [(hip[0] + fx) / 2 + (hind ? 4 : -4), -5 - lift * 0.4];
  const fill = far ? CR.dark : CR.back;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // The upper leg thick (the hind's a heavy thigh), the lower thinner to the foot.
  const up = hind ? 8 : 6;
  for (const [c, w] of [[CR.ink, 2.4], [fill, 0]]) {
    g.strokeStyle = c;
    g.lineWidth = up + w;
    g.beginPath();
    g.moveTo(...hip);
    g.lineTo(...knee);
    g.stroke();
    g.lineWidth = up * 0.62 + w;
    g.beginPath();
    g.moveTo(...knee);
    g.lineTo(...foot);
    g.stroke();
  }
  if (!far) ell(g, 'rgba(255,240,200,.14)', (hip[0] + knee[0]) / 2 - 1, (hip[1] + knee[1]) / 2 - 1.6, up * 0.35, 1);
  // The foot: a pad and four splayed toes, the claws pale.
  inkFill(g, fill, () => g.ellipse(fx + 2.2, -lift - 0.6, 4, 1.7, 0, 0, TAU), 1);
  // Toes: short tapered fingers spread on the ground, a pale claw on each.
  for (let k = 0; k < 4; k++) {
    const tx = fx + 3.4 + k * 1.5;
    const ty = -lift + 0.2;
    g.fillStyle = CR.ink;
    g.beginPath();
    g.moveTo(tx - 1.6, ty - 1.6);
    g.quadraticCurveTo(tx + 2.4, ty - 1.2, tx + 2.8, ty + 0.3);
    g.lineTo(tx - 1.2, ty + 0.2);
    g.fill();
    seg(g, CR.tooth, 0.8, [[tx + 2.2, ty + 0.1], [tx + 3.6, ty + 0.5]]);
  }
}
// His body on a spine (Dec 8, Adrian: "revamp that croc... does good animation"; it was a box with a ruled back and a straight wedge
// of a tail): one outline from the neck to the tail's tip, the back high over the shoulders and hips and dipping between, the belly
// sagging under the ribs, the tail tapering to a tip that drags on the ground and undulating, a wave running down it as he walks.
// [s along the spine 0 neck to 1 tip, top thickness, belly thickness].
const CR_T = [[0, 5.2, 4.6], [0.1, 6.8, 5.6], [0.2, 6.2, 6.4], [0.3, 6.6, 5], [0.4, 5.4, 3.8], [0.6, 3.6, 2.6], [0.8, 2.6, 1.8], [0.95, 1.5, 1.1], [1, 0.9, 0.8]];
const crTh = (s, k) => {
  for (let i = 1; i < CR_T.length; i++) {
    if (s <= CR_T[i][0]) {
      const u = (s - CR_T[i - 1][0]) / (CR_T[i][0] - CR_T[i - 1][0]);
      return mix(CR_T[i - 1][k], CR_T[i][k], u * u * (3 - 2 * u));
    }
  }
  return CR_T.at(-1)[k];
};
const CR_N = 44;
function crocSpine(ph, low, sway, bob, walking) {
  const pts = [];
  for (let i = 0; i <= CR_N; i++) {
    const s = i / CR_N;
    const x = -4 - 132 * s;
    // The centre line: level along the body, the tail sloping down to the ground; the wave grows toward the tip.
    const tail = Math.max(0, (s - 0.36) / 0.64);
    const wave = (walking ? 1.8 : 0.8) * Math.sin(ph * (walking ? 1 : 0) + sway * 0.4 - s * 7) * tail;
    const y = -12.5 + low * 0.5 * (1 - tail) + bob * (1 - s * 2.5 > 0 ? 1 - s * 2.5 : 0) + tail * tail * 10 + wave;
    pts.push([x, y, crTh(s, 1), crTh(s, 2)]);
  }
  return pts;
}
function crocLand(g, ph, now, { low = 0, open = 0, roll = 1, sway = 0, bob = 0, held = -1, walking = true }) {
  const belly = roll < 0;
  const B = -8 + low;
  // His far legs, behind him.
  if (!belly) {
    crocLeg(g, -24, ph + Math.PI, true, 1);
    crocLeg(g, -63, ph, true, 1, true);
  }
  g.save();
  g.translate(0, B);
  g.scale(1, Math.abs(roll));
  g.translate(0, -B);
  const sp = crocSpine(ph, low, sway, bob, walking);
  const top = sp.map(([x, y, t]) => [x, y - t]);
  const bot = sp.map(([x, y, , b]) => [x, y + b]);
  const along = (P, a, b, dy = 0) => P.slice(Math.round(a * CR_N), Math.round(b * CR_N) + 1).map(([x, y]) => [x, y + dy]);
  // The whole body in one outline: back, round the tip, belly, round the chest under the head.
  inkFill(g, belly ? CR.belly : CR.back, () => {
    g.moveTo(top[0][0] + 2, top[0][1] + 1);
    for (const [x, y] of top) g.lineTo(x, y);
    for (let k = bot.length - 1; k >= 0; k--) g.lineTo(bot[k][0], bot[k][1]);
    g.quadraticCurveTo(bot[0][0] + 5, bot[0][1] - 1, top[0][0] + 2, top[0][1] + 1);
    g.closePath();
  }, 1.5);
  if (!belly) {
    // The flank's shade and the pale belly under it, each along the outline.
    const band = (a, b, f0, f1, fill) => {
      const P = sp.slice(Math.round(a * CR_N), Math.round(b * CR_N) + 1);
      g.fillStyle = fill;
      g.beginPath();
      P.forEach(([x, y, , bb], k) => (k ? g.lineTo(x, y + bb * f0) : g.moveTo(x, y + bb * f0)));
      for (let k = P.length - 1; k >= 0; k--) g.lineTo(P[k][0], P[k][1] + P[k][3] * f1);
      g.closePath();
      g.fill();
    };
    band(0.02, 0.92, 0.05, 0.62, 'rgba(20,26,14,.32)');
    band(0.03, 0.5, 0.55, 0.95, CR.belly);
    band(0.5, 0.8, 0.6, 0.95, 'rgba(207,193,150,.55)');
    // The back's light along its crest.
    seg(g, 'rgba(255,240,200,.32)', 1.6, along(top, 0.03, 0.78, 1.4));
    // Cross bands down the tail and flank, the croc's own pattern, each bending with the body.
    for (let k = 0; k < 9; k++) {
      const s0 = 0.18 + k * 0.085;
      const i = Math.round(s0 * CR_N);
      const [x, y, t, b] = sp[i];
      seg(g, 'rgba(20,26,14,.42)', 1.4 + (k > 4 ? 0.4 : 0), [[x + 1, y - t + 0.6], [x - 1.2, y + b * (k > 3 ? 0.9 : 0.5)]]);
    }
    // Knobs along the flank (osteoderms), a row under the crest.
    for (let s0 = 0.06; s0 < 0.55; s0 += 0.045) {
      const [x, y, t] = sp[Math.round(s0 * CR_N)];
      ell(g, CR.dark, x, y - t * 0.25, 1.3, 0.9);
      ell(g, 'rgba(255,240,200,.16)', x - 0.3, y - t * 0.25 - 0.5, 0.7, 0.35);
    }
    // The scutes on the crest: two rows over the body, one tall crest down the tail, shrinking to the tip, lit and dark in turn.
    for (let i = 1; i < CR_N - 2; i += 2) {
      const s0 = i / CR_N;
      const [x, y] = top[i];
      const h = s0 < 0.42 ? 2.2 : 3.2 * (1 - (s0 - 0.42) / 0.62) + 0.6;
      const ang = Math.atan2(top[i + 1][1] - top[i - 1][1], top[i + 1][0] - top[i - 1][0]);
      g.save();
      g.translate(x, y + 0.6);
      g.rotate(ang + Math.PI);
      for (const dz of s0 < 0.42 ? [-0.8, 0.8] : [0]) {
        g.fillStyle = (i >> 1) % 2 ? CR.dark : CR.lit;
        g.beginPath();
        g.moveTo(-2.2 + dz, 0);
        g.quadraticCurveTo(dz, -h * 1.3, 2.2 + dz, 0);
        g.fill();
      }
      g.restore();
    }
  } else for (let k = 0; k < 12; k++) {
    const [x, y, t, b] = sp[Math.round((0.05 + k * 0.07) * CR_N)];
    seg(g, 'rgba(120,104,70,.5)', 0.6, [[x, y - t + 1], [x, y + b - 1]]);
  }
  // The head: the skull running on from the neck, the jaws, the eye knob.
  g.save();
  g.translate(-2, -9 + bob + low * 0.4);
  g.rotate(-open * 0.15);
  g.fillStyle = belly ? CR.belly : CR.back;
  g.beginPath();
  g.moveTo(-12, -6.6);
  g.quadraticCurveTo(-4, -6.4, 2, -5);
  g.lineTo(6, -3.4);
  g.lineTo(6, 3);
  g.lineTo(-10, 4);
  g.closePath();
  g.fill();
  crocJaw(g, false, open);
  if (held >= 0) {
    g.save();
    g.translate(18, -1);
    g.scale(1.5, 1.5);
    g.translate(-18, 1);
    heldMan(g, held, now);
    g.restore();
  }
  crocJaw(g, true, open);
  const blink = now % 5200 < 140;
  g.save();
  g.rotate(-open * 0.85);
  inkFill(g, CR.back, () => g.ellipse(6, -5, 3.6, 2.8, 0, 0, TAU), 1.1);
  if (!blink) {
    ell(g, CR.eye, 6.6, -5.6, 1.9, 1.4);
    ell(g, CR.ink, 6.8, -5.6, 0.45, 1.3);
    ell(g, 'rgba(255,255,240,.8)', 7.4, -6.3, 0.5, 0.4);
  } else ell(g, CR.dark, 6.6, -5.6, 1.9, 0.6);
  g.restore();
  g.restore();
  g.restore();
  // His near legs, over him.
  if (!belly) {
    crocLeg(g, -15, ph, false, 1);
    crocLeg(g, -53, ph + Math.PI, false, 1, true);
  }
}
let crocHeard = -1;
function drawCroc3(g, camp, me, now) {
  const [x, f, st, eat, ex, , snap] = camp?.rw?.cp ?? [(C3.x0 + C3.x1) / 2, -1, 0, -1, 0, 0, 999];
  const t = st === 4 ? eat / 30 : -1;
  if (snap === 0 && crocHeard !== now) {
    crocHeard = now;
    play('snap');
    play('tear');
  }
  stamp(g, habitat());
  // The brook off the mountain into the wallow.
  const bx = BROOK.x;
  const bw = BROOK.w;
  g.fillStyle = 'rgba(86,128,136,.9)';
  g.beginPath();
  g.moveTo(bx - 2, C3.y - 24);
  g.lineTo(bx + bw + 2, C3.y - 24);
  g.lineTo(bx + bw + 6, C3.y - 4);
  g.lineTo(bx - 6, C3.y - 4);
  g.closePath();
  g.fill();
  for (let i = 0; i < 4; i++) {
    const u = (now / 900 + i / 4) % 1;
    g.fillStyle = 'rgba(226,240,236,.55)';
    g.fillRect(bx + 1 + i * 2.4, C3.y - 24 + u * 15, 1.2, 3);
  }
  // His pose from his state: walking, hunting (head up, jaws parted), the lunge (belly down, jaws wide), the snap, resting with a gape, the
  // take (up off the ground with the man across his jaws, two death rolls, the man gone).
  const sn = snap / 30;
  const gp = (now % 8000) / 1800;
  const gape = gp < 1 && st === 0 ? Math.sin(gp * Math.PI) * 0.45 : 0;
  let open = st === 1 ? 0.18 + 0.05 * Math.sin(now / 160) : st === 2 ? 1 : st === 3 ? (sn < 0.12 ? 1 - sn / 0.12 : 0.05 + Math.min(0.3, (sn - 0.12) * 0.6)) : 0.04 + gape;
  let low = st === 2 ? 4 : st === 1 ? -1 : 0;
  let roll = 1;
  let held = -1;
  let up = 0;
  if (t >= 0) {
    held = t;
    open = t < 0.12 ? 1 : t < 0.18 ? 1 - ((t - 0.12) / 0.06) * 0.85 : 0.15;
    up = t < 0.12 ? t / 0.12 : t < 1.3 ? 1 : Math.max(0, 1 - (t - 1.3) / 0.4);
    if (t > 0.25 && t < 1.3) {
      const c = Math.cos(((t - 0.25) / 1.05) * TAU * 2);
      roll = (c < 0 ? -1 : 1) * (0.55 + 0.45 * Math.abs(c));
    }
    if (t > 1.6) held = -1;
  }
  const ph = (x / CR3_S / 26) * TAU;
  const walking = st <= 1;
  const sway = Math.sin(now / 900) * 2 + (walking ? Math.sin(ph) * 2.4 : 0);
  const bob = walking ? Math.sin(ph * 2) * 0.6 : 0;
  // Blood on the ground where he took someone, spreading, then soaking in.
  if (st >= 3 && sn < 6) {
    const k = Math.min(1, sn / 0.8);
    const a = sn < 4 ? 0.8 : 0.8 * (1 - (sn - 4) / 2);
    const bx2 = (t >= 0 ? ex : x + f * 40 * CR3_S);
    ell(g, `rgba(122,10,16,${a.toFixed(3)})`, bx2, C3.y + 0.5, 6 + k * 22, 1.4 + k * 2.4);
    ell(g, `rgba(176,18,26,${(a * 0.8).toFixed(3)})`, bx2 - 3, C3.y, 3 + k * 12, 0.8 + k * 1.2);
  }
  ell(g, 'rgba(10,8,6,.42)', x - f * 46 * CR3_S, C3.y + 0.6, 74 * CR3_S, 3.8);
  g.save();
  g.translate(x, C3.y - up * 6);
  g.scale(f * CR3_S, CR3_S);
  if (up) g.rotate(-up * 0.12);
  crocLand(g, ph, now, { low, open, roll, sway, bob, held, walking });
  g.restore();
  // The snap's burst: drops thrown off the jaws.
  if (st === 3 && sn < 0.5 && t < 0) {
    const k = sn / 0.5;
    const jx = x + f * 36 * CR3_S;
    for (let i = 0; i < 12; i++) {
      const ang = -0.3 - (i / 11) * 2.5;
      const d = 4 + k * (14 + (i % 4) * 6);
      ell(g, `rgba(${i % 3 ? 176 : 216},${i % 3 ? 18 : 34},${i % 3 ? 26 : 42},${(0.9 * (1 - k)).toFixed(3)})`, jx + Math.cos(ang) * d * f, C3.y - 14 + Math.sin(ang) * d + k * k * 18, 1.6, 1.6);
    }
  }
}
// Butterflies over the way down's flowers (Dec 6, later, Adrian: "add as much natural life there"): a few, wandering a little over each
// cliff's turf, wings beating. Warm colours only. Mine, unseen.
const FLY = [[1180, CLIFF1], [1520, CLIFF1], [1880, CLIFF1], [2280, CLIFF1], [2520, CLIFF1], [1820 + WIDE, CLIFF2], [2010 + WIDE, CLIFF2], [2300 + WIDE, CLIFF3], [2900 + WIDE, CLIFF4], [3260 + WIDE, CLIFF5]];
const WING = ['#e8b23a', '#efe6d2', '#d8642e', '#e8c24a'];
function drawButterflies(g, l, right, now) {
  FLY.forEach(([x0, c], k) => {
    if (x0 + 60 < l || x0 - 60 > right) return;
    const t = now / 1000 + k * 3.1;
    const x = x0 + Math.sin(t * 0.7) * 40 + Math.sin(t * 1.9) * 10;
    const y = cliffAt(c, x) - 22 - Math.abs(Math.sin(t * 1.3)) * 18;
    const beat = Math.abs(Math.sin(now / 70 + k));
    const col = WING[k % WING.length];
    for (const s of [-1, 1]) {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x + s * 2.2 * beat, y - 1, 2.6 * beat + 0.4, 1.9, s * 0.5, 0, TAU);
      g.fill();
    }
    ell(g, '#2a2018', x, y, 0.6, 1.8);
  });
}
// Two condors (W6) riding the updraft over the biggest drop, cliff 2 onto 3, slow wide circles.
function drawCondors(g, now) {
  for (const k of [0, 1]) {
    const t = now / 9000 + k * 0.5;
    const x = C2.x1 + Math.cos(t * TAU) * 140 + k * 40;
    const y = C2.y - 110 + Math.sin(t * TAU) * 30 - k * 24;
    const flap = Math.sin(now / 900 + k) * 0.15;
    g.strokeStyle = '#1e1c1c';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 22, y - 4 + flap * 20);
    g.quadraticCurveTo(x - 10, y - 9, x, y);
    g.quadraticCurveTo(x + 10, y - 9, x + 22, y - 4 + flap * 20);
    g.stroke();
    ell(g, '#efe6d2', x, y - 1, 2, 1.4);
  }
}
// The goat's leap (1b) and the eagle's dive (1d), once each, when you come by.
const once = { leap: 0, dive: 0, macaw: 0 };
function goatLeapAt(me, now) {
  const o = GOATS[1];
  if (!once.leap && me && Math.abs(me.x - o.x) < 90 && Math.abs(me.y - cliffY(o.x)) < 30) once.leap = now;
  if (!once.leap) return null;
  const u = Math.min(1, (now - once.leap) / 900);
  const to = o.x - 150;
  return { x: o.x + (to - o.x) * u, y: cliffY(o.x + (to - o.x) * u) - Math.sin(u * Math.PI) * 70, u };
}
function drawDive(g, me, now) {
  if (!once.dive && me && me.x > 1060 && me.x < 1300 && me.y < 100) once.dive = now;
  if (!once.dive) return false;
  const u = (now - once.dive) / 2200;
  if (u > 1) return true;
  const x = NEST.x + (me ? 0 : 0) + u * 900;
  const y = NEST.y - 30 + Math.sin(u * Math.PI) * 150;
  g.save();
  g.translate(x, y);
  const w = Math.sin(now / 90) * 0.3;
  poly(g, [[0, 0], [-26, -8 - w * 20], [-10, -2], [-26, 8 + w * 20]], '#3c2c22');
  ell(g, '#3c2c22', 2, 0, 9, 4);
  ell(g, '#efe6d2', 11, -1, 4, 3);
  poly(g, [[14, -1], [18, 0], [14, 1.4]], '#d8a640');
  g.restore();
  return false;
}
// The macaws bursting out of the canopy as you drop out of the cloud off cliff 3 (W3).
function drawMacaws(g, me, now) {
  if (!once.macaw && me && me.x > C3.x1 + 4 && me.y > C3.y + 10) once.macaw = now;
  if (!once.macaw) return;
  const u = (now - once.macaw) / 3400;
  if (u > 1) return;
  const cols = ['#c8402a', '#2a6ab0', '#e0b030'];
  for (let i = 0; i < 18; i++) {
    const k = ((i * 0.618) % 1);
    const x = C4.x0 + 40 + i * 9 + u * (260 + k * 200);
    const y = C4.y + 40 - u * (260 + k * 120) - Math.sin(u * 6 + i) * 6;
    const f = Math.sin(now / 70 + i);
    g.strokeStyle = cols[i % 3];
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 6, y - 2 + f * 3);
    g.lineTo(x, y);
    g.lineTo(x + 6, y - 2 + f * 3);
    g.stroke();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - 7, y + 4);
    g.stroke();
  }
}

export function drawCliffLive(g, l, right, now, camp, me) {
  if (right < FACE_L || l > CLIFF_END + 200) return;
  const vx = (l + right) / 2;
  if (l < RIVER_END) {
    stamp(g, rimStones());
    // Foam lapping the rim stones, in breaks (a steady row read as a ruled white line).
    for (let x = Math.max(FACE_L, Math.floor(l / 12) * 12); x < Math.min(right, RIVER_END - 8); x += 12) {
      const k = 0.5 + 0.5 * Math.sin(now / 420 + x / 9);
      const on = Math.sin(x / 53) + Math.sin(x / 17.3);
      if (on < 0) continue;
      ell(g, `rgba(226,240,236,${((0.12 + 0.26 * k) * Math.min(1, on)).toFixed(3)})`, x, RISE_RIM - 2 - k + Math.sin(x / 37) * 1.6, 3 + k * 3, 0.9);
    }
  }
  // Cliff 3: the croc's ground (Dec 8); Parker's rope.
  if (l < C3.x1 + 160 && right > C3.x0 - 160) drawCroc3(g, camp, me, now);
  if (l < ROPE_X + 40 && right > STAKE_X - 20) drawRope(g, now);
  // Cliff 1.
  if (NEST.x + 30 > l && NEST.x - 30 < right && !once.dive) nest(g, now);
  drawPond(g, now);
  if (l < BROOK1.sink + 30 && right > BROOK1.x0 - 20) drawBrook(g, now);
  drawFall(g, now);
  const leap = goatLeapAt(me, now);
  onPlane(g, vx, DZ - 4, () => {
    GOATS.forEach((o, i) => {
      if (i === 1 && leap) return goat(g, leap.x, leap.y + 1, -1, o.k, now, leap.u < 1 ? 'leap' : 'stand');
      if (o.x + 20 > l && o.x - 20 < right) goat(g, o.x, cliffY(o.x) + 1, o.f, o.k, now);
    });
  });
  if (leap && leap.u < 1) for (let i = 0; i < 5; i++) ell(g, '#6d6a64', GOATS[1].x - 20 + i * 8, cliffY(GOATS[1].x) + 10 + ((now - once.leap) / 6 + i * 13) % 120, 2, 1.6);
  if (drawDive(g, me, now) && NEST.x + 30 > l) nest(g, now);
  // Cliff 2: the spyglass, the spring.
  if (C2.x1 + 60 > l && C2.x0 - 60 < right) {
    drawSpring(g, now);
    drawSpy(g);
  }
  // 3c (the stones off cliff 2's end) went with the croc pool (Dec 6, later): they fell into it.
  // Cliff 4.
  if (C4.x1 + 60 > l && C4.x0 - 60 < right) {
    stamp(g, roots4());
  }
  // Cliff 5's pond and its croc.
  if (C5.pond[1] + 40 > l && C5.pond[0] - 40 < right) drawPondWater(g, camp, now, me);
  if (right > C2.x1 - 200 && l < C2.x1 + 220) drawCondors(g, now);
  drawButterflies(g, l, right, now);
}
// The cloud on cliff 3 (his: the cloud, where the dragon's shadow passes): thick on the cliff, thinning off its ends; the shadow (C5, his:
// a dragon, its rider a fight of Parker's in Chapter 2) glides through it every so often, a rider's hump on its back. Nothing explained.
function drawCloud(g, l, right, now) {
  // Dec 6, later: it starts past the croc pool, so the take is seen clear. Dec 8: the croc roams all of cliff 3, so the cloud hangs over
  // it, above head height (lying on the floor it hid him).
  const a = C3.x0 + 40;
  const b = C3.x1 + 40;
  if (right < a || l > b) return;
  const P = puffSprite();
  const puffs = (n, seed, k) => {
    const r = seeded(seed);
    for (let i = 0; i < n; i++) {
      const x = a + r() * (b - a) + Math.sin(now / 5000 + i) * 30;
      const y = C3.y - 270 + r() * 70;
      const edge = Math.min(1, (x - a) / 160, (b - x) / 200);
      const rx = 70 + r() * 100;
      if (x + rx < l || x - rx > right || edge <= 0) continue;
      g.globalAlpha = Math.min(1, k * edge);
      g.drawImage(P, x - rx, y - rx * 0.7, rx * 2, rx * 1.4);
    }
    g.globalAlpha = 1;
  };
  // Dec 1, later: thinner (it washed out whoever stood in it).
  puffs(18, 9301, 0.28);
  const T = 16000;
  const u = (now % T) / T;
  if (u < 0.3) {
    const k = u / 0.3;
    const x = C3.x0 + 60 + k * (C3.x1 - C3.x0 - 60);
    const y = C3.y - 200 + Math.sin(k * Math.PI) * 30;
    const al = Math.sin(k * Math.PI) * 0.4;
    g.save();
    g.globalAlpha = al;
    g.translate(x, y);
    g.scale(1.9, 1.9);
    g.fillStyle = '#24262c';
    g.beginPath();
    g.moveTo(-64, 6);
    g.quadraticCurveTo(-30, -2, 0, 0);
    g.quadraticCurveTo(26, -4, 42, -14);
    g.lineTo(56, -17);
    g.lineTo(50, -9);
    g.quadraticCurveTo(30, 2, 8, 7);
    g.quadraticCurveTo(-30, 11, -72, 15);
    g.quadraticCurveTo(-96, 20, -108, 9);
    g.quadraticCurveTo(-88, 11, -64, 6);
    g.fill();
    const f = Math.sin(now / 260) * 10;
    poly(g, [[-10, 0], [-44, -54 + f], [-22, -46 + f], [-14, -70 + f], [2, -46 + f], [18, -60 + f], [16, -32], [12, -1]], '#24262c');
    ell(g, '#24262c', 4, -7, 4.5, 4.5);
    g.restore();
  }
  puffs(12, 9311, 0.2);
}
// One soft puff, baked once.
let PUFF = null;
function puffSprite() {
  if (PUFF) return PUFF;
  PUFF = document.createElement('canvas');
  PUFF.width = PUFF.height = 64;
  const g = PUFF.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(236,236,230,1)');
  gr.addColorStop(0.55, 'rgba(236,236,230,.45)');
  gr.addColorStop(1, 'rgba(236,236,230,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return PUFF;
}
export function drawCliffOver(g, l, right, me, now = performance.now()) {
  drawCloud(g, l, right, now);
  if (right > C4.x0) drawMacaws(g, me, now);
}
