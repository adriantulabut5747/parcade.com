// Area 20, the Lantern Basin (Dec 7, Adrian: "lets go build it", the poster's plan A; triple A, the War Room's light and shadows). The
// town drawn: layout in basinmap.js, painters in basinart.js.
//
// Back to front: the sky; the far layer in parallax (stars, three ranges, the far basin and its shore lights, the pagoda island and its
// double in the water, the hill's lamp stair); the back layer (the rows climbing behind the town, the gully, the headland's rock), veiled;
// then one list in depth order, every building, tree and prop its own baked picture, every floor a 2.5D block (top, front, the ends the
// camera sees; each floor at its own eye height, so every top shows the same depth), so a thing standing on a terrace is drawn after the
// terrace behind it and before its own; live: the lanterns swaying, the townsfolk, the falls running, the water's glints. Over everyone:
// the light map multiplied (a cool moonlit base, warm pools at every lamp, window and door, darker bays and the shrine's cave), warm light
// added, petals and leaves. Every shape, colour and number here is mine, unseen by him.
import { folkSprite, sprite, stamp } from './heroes.js';
import { TAU, canvas, glow, seeded, waterGlints } from './paint.js';
import { DZ, OVER, sOf, pr, onPlane, drawTop, sides, quad } from './depth.js';
import { BX, BY, FLOORS, W } from './basinmap.js';
import * as A from './basinart.js';

const { C, rect, ell, poly, line, fill, strokeD, shade } = A;
const WY = W + BY;

// ---------- Bakes: each picture at the sharpness the screen needs, dropped when far away ----------
const CACHE = new Map();
let SHARP = 1;
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(2, SHARP * k) * 4) / 4);
function baked(key, box, paint, q) {
  const k = `${key}@${q}`;
  let e = CACHE.get(k);
  if (!e) {
    const c = canvas(box[2] * q, box[3] * q);
    const g = c.getContext('2d');
    g.scale(q, q);
    g.translate(-box[0], -box[1]);
    paint(g);
    e = { c, box, x: box[0] + box[2] / 2 };
    CACHE.set(k, e);
  }
  e.used = FRAME;
  return e;
}
let FRAME = 0;
function evict(cx) {
  if (FRAME % 60) return;
  for (const [k, e] of CACHE) if (FRAME - e.used > 240 && Math.abs(e.x - cx) > 3000) CACHE.delete(k);
}
const put = (g, e) => g.drawImage(e.c, e.box[0], e.box[1], e.box[2], e.box[3]);

// ---------- The scene, built once: pictures in depth order, lights, lanterns, people ----------
// An item: `key` its depth (the y of the floor it stands at the back of; smaller is further back), `box` [x, y, w, h] in the poster's
// numbers, `paint(g)` in the poster's numbers. Lights in the poster's numbers too: [x, y, r, strength, kind].
const ITEMS = [];
const LIGHTS = [];
const LANTERNS = [];
const FOLK = [];
const FAR = [];
const BACK = [];
let rnd = seeded(11);
const R = (a, b) => a + (b - a) * rnd();
const item = (key, box, paint, o = {}) => ITEMS.push({ key, box, paint, ...o });
const lit = (x, y, r, a = 1, k = 'w') => LIGHTS.push([x, y, r, a, k]);
const lantern = (x, y, s = 1, col = C.red, hang = 18, key = 0) => {
  LANTERNS.push({ x, y, s, col, hang, key, ph: R(0, TAU) });
  lit(x, y, 70 * s, 0.9, col === C.red ? 'r' : 'w');
};
const folk = (k, x, y, f = -1, pose = 'stand') => FOLK.push({ k, x, y, f, pose, ph: R(0, 2000) });
const BK = (y) => y - 11;

// A town house of n storeys: ground floor with its lattice and noren, upper storeys with their windows, the roof. Lights pushed for
// the door's spill and every lit window. Returns the eave's height.
function machiya(key, x, base, w, n, o = {}) {
  const H0 = 100;
  const H = 86;
  const top = base - H0 - (n - 1) * H;
  const r = seeded(Math.round(x * 13 + base * 7) >>> 0);
  const dw = Math.min(70, w * 0.3);
  const dx = x + (o.doorAt ?? 0.62) * (w - dw);
  const sty = o.win || A.WIN_KINDS[(r() * A.WIN_KINDS.length) | 0];
  const mush = r() < 0.45;
  const accent = o.accent ?? null;
  // Decided now, so the lights and the picture agree.
  const wins = [];
  for (let k = 1; k < n; k++) {
    const yb = base - H0 - (k - 1) * H;
    const nw = Math.max(1, Math.round((w - 20) / 80));
    const kind = k === 1 && n >= 2 && mush && !(o.gal && o.gal.includes(k)) ? 'mushiko' : sty;
    for (let i = 0; i < nw; i++) {
      const ww = (w - 20) / nw;
      const on = !o.shut && r() < (o.lit ?? 0.7);
      const wx = x + 10 + i * ww + 5;
      const wy = yb - H + 16;
      const kk = accent && k === n - 1 && nw >= 2 && i === ((nw / 2) | 0) ? accent : kind;
      wins.push([wx, wy, ww - 10, H - 30, on, kk]);
      if (on) lit(wx + (ww - 10) / 2, wy + (H - 30) / 2, ww * 0.8, 0.55);
    }
  }
  if (!o.shut) lit(dx + dw / 2, base - 40, 120, 0.9);
  if (o.lanterns !== false && !o.shut) {
    lantern(x + 18, base - H0 + 6, 0.9, C.red, 6, key);
    if (w > 160) lantern(x + w - 18, base - H0 + 6, 0.9, C.red, 6, key);
  }
  const roofH = o.roofH ?? 60;
  item(key, [x - 60, top - roofH - 30, w + 120, base - top + roofH + 40], (g) => {
    if (o.side) A.sideFace(g, x, top, base, w, o.side);
    A.timberWall(g, x, top, w, base, r, o.col ?? C.lac);
    rect(g, C.stoneDk, x - 4, base - 9, w + 8, 9);
    rect(g, '#8a909a', x - 4, base - 9, w + 8, 2);
    if (!o.shut) {
      // The lattice front, then the doorway's warm light and its curtain.
      rect(g, '#4a2e1e', x + 8, base - H0 + 18, w - 16, H0 - 18);
      for (let px = x + 10; px < x + w - 8; px += 7) rect(g, '#22140c', px, base - H0 + 18, 2.6, H0 - 18);
      rect(g, '#ffd890', dx, base - H0 + 18, dw, H0 - 18);
      g.fillStyle = 'rgba(255,170,90,.35)';
      g.fillRect(dx, base - 30, dw, 30);
      A.noren(g, dx, base - H0 + 18, dw, o.noren || '#2c4a6e');
    } else {
      rect(g, '#3e3630', x + 8, base - H0 + 18, w - 16, H0 - 18);
      for (let yy = base - H0 + 22; yy < base; yy += 9) rect(g, '#241e1a', x + 8, yy, w - 16, 3);
    }
    for (let k = 1; k < n; k++) {
      const yb = base - H0 - (k - 1) * H;
      if (o.gal && o.gal.includes(k)) rect(g, 'rgba(0,0,0,.35)', x, yb, w, 12);
      else A.hisashi(g, x, yb, w, 14);
    }
    const wr = seeded(Math.round(x * 3 + 17) >>> 0);
    for (const [wx, wy, ww, wh, on, kk] of wins) A.win(g, wx, wy, ww, wh, on, kk, wr);
    for (let k = 1; k < n; k++) {
      const yb = base - H0 - (k - 1) * H;
      if (o.rail || (k === 1 && o.balcony) || (o.gal && o.gal.includes(k))) {
        rect(g, C.wood, x - 6, yb - 26, w + 12, 5);
        for (let px = x - 4; px < x + w + 6; px += 12) rect(g, C.wood, px - 1.2, yb - 22, 2.4, 20);
      }
    }
    A.roof(g, x, top, w, roofH, 26, o.roofCol);
  });
  return top;
}
// A continuous row: shared walls, only its ends show a side.
function row(key, list, base, n, o = {}) {
  list.forEach(([x, w, k, col, ex], i) => machiya(key, x, base, w, k ?? n, { ...o, ...ex, noren: col || o.noren, side: i === 0 ? (o.endL ?? 0) : i === list.length - 1 ? (o.endR ?? 0) : 0 }));
}
function kura(key, x, base, w, h) {
  item(key, [x - 30, base - h - 70, w + 60, h + 80], (g) => {
    // Its plaster in the dark end's shade, the eaves' shadow under the roof, a stone plinth.
    rect(g, '#aea692', x, base - h, w, h);
    const es = g.createLinearGradient(0, base - h, 0, base - h + 40);
    es.addColorStop(0, 'rgba(20,18,16,.55)');
    es.addColorStop(1, 'rgba(20,18,16,0)');
    g.fillStyle = es;
    g.fillRect(x, base - h, w, 40);
    const t = base - h * 0.38;
    rect(g, C.namako, x, t, w, h * 0.38);
    g.save();
    g.beginPath();
    g.rect(x, t, w, h * 0.38);
    g.clip();
    for (let k = -h; k < w + h; k += 22) {
      line(g, '#a49c88', 3, [[x + k, t], [x + k + h * 0.38, base]]);
      line(g, '#a49c88', 3, [[x + k + h * 0.38, t], [x + k, base]]);
    }
    g.restore();
    for (let px = x - 4; px < x + w; px += 30) fill(g, '#4a4e56', `M${px} ${base}Q${px} ${base - 12} ${px + 6} ${base - 13}H${px + 24}Q${px + 30} ${base - 12} ${px + 30} ${base}z`);
    rect(g, 'rgba(0,0,0,.22)', x + w - 16, base - h, 16, h);
    rect(g, '#262830', x + w / 2 - 18, base - h * 0.85, 36, 30);
    rect(g, C.plasterSh, x + w / 2 - 26, base - h * 0.85, 9, 30);
    rect(g, C.plasterSh, x + w / 2 + 17, base - h * 0.85, 9, 30);
    A.roof(g, x, base - h, w, 46, 18);
  });
}
// A boathouse standing in the water, its balcony at `up` (its floor is basinmap.js's), its bay open to the water.
function funaya(x, w, up, o = {}) {
  const key = 350;
  const top = o.tall ? up - 160 : up - 80;
  const r = seeded(Math.round(x * 7 + 3) >>> 0);
  const fk = o.dark ? 'amado' : ['shoji', 'sudare', 'amado', 'koshi', 'yoko'][(r() * 5) | 0];
  const wins = [];
  const rowWins = (yy, hh) => {
    const nw = Math.max(1, Math.round((w - 32) / 80));
    const ww = (w - 32) / nw;
    for (let i = 0; i < nw; i++) {
      const on = !o.dark && r() < 0.82;
      wins.push([x + 16 + i * ww + 3, yy, ww - 6, hh, on]);
      if (on) lit(x + 16 + i * ww + ww / 2, yy + hh / 2, ww, 0.5);
    }
  };
  if (o.tall) rowWins(top + 16, 56);
  rowWins(up - 62, 50);
  if (!o.dark) {
    lit(x + w * 0.6, 300, 140, 0.8);
    lantern(x + w * 0.62, up + 40, 0.8, C.cream, 8, key);
  }
  item(key, [x - 40, top - 90, w + 90, W - top + 100], (g) => {
    A.sideFace(g, x, top, W, w, 1);
    A.timberWall(g, x, top, w, W, r, o.dark ? '#2a1c14' : C.lac);
    // The bay: a room open to the water. Its back wall in boards of a few shades, a cross beam, the deck's shadow under the ceiling,
    // the lamp's pool on the back wall, oars and a coil of rope on their pegs, the boat in it.
    const bx0 = x + 14;
    const bw = w - 28;
    rect(g, '#120c08', bx0, up + 14, bw, W - up - 14);
    const br = seeded(Math.round(x * 3 + 11) >>> 0);
    for (let px = bx0; px < bx0 + bw; px += 18 + br() * 8) rect(g, br() < 0.5 ? '#17100b' : '#1b130d', px, up + 14, Math.min(14 + br() * 6, bx0 + bw - px), W - up - 14);
    if (!o.dark) glow(g, '255,186,110', x + w * 0.62, up + 70, bw * 0.55, 0.42, bw * 0.4);
    rect(g, '#2a1c12', bx0, up + 52, bw, 9);
    rect(g, '#0c0805', bx0, up + 61, bw, 3);
    const sh = g.createLinearGradient(0, up + 14, 0, up + 64);
    sh.addColorStop(0, 'rgba(6,4,2,.7)');
    sh.addColorStop(1, 'rgba(6,4,2,0)');
    g.fillStyle = sh;
    g.fillRect(bx0, up + 14, bw, 50);
    if (!o.dark && !o.empty) {
      const ox = bx0 + 18 + br() * (bw * 0.3);
      line(g, '#5a3e26', 4, [[ox, up + 70], [ox + 26, W - 14]]);
      line(g, '#5a3e26', 4, [[ox + 12, up + 68], [ox + 30, W - 14]]);
      fill(g, '#5a3e26', `M${ox + 20} ${W - 40}l10 26l8 -3l-8 -26z`);
      const cx2 = bx0 + bw - 30;
      rect(g, '#3a2818', cx2 - 2, up + 74, 4, 8);
      for (let k = 0; k < 3; k++) strokeD(g, k % 2 ? '#8a7a5a' : '#a08c66', 2.4, `M${cx2 - 12 + k * 2} ${up + 82}a${12 - k * 2} ${16 - k * 2} 0 1 0 ${(12 - k * 2) * 2} 0`);
    }
    if (!o.empty && !o.festival) A.boat(g, x + w * 0.45, W - 4, w * 0.45);
    if (o.nets) strokeD(g, '#8a9a8a', 2, `M${x + 20} ${up + 30}q${w * 0.2} 60 ${w * 0.4} 0`);
    const wr = seeded(Math.round(x * 5 + 1) >>> 0);
    for (const [wx, wy, ww, wh, on] of wins) A.win(g, wx, wy, ww, wh, on, fk, wr);
    // The shut house: its balcony's hatch (the gap in its floor, basinmap.js) stands open, a ladder down from it to the deck in the bay.
    if (o.dark) {
      const hx = x + 38;
      for (const lx of [hx + 10, hx + 36]) rect(g, '#4a3220', lx, up + 18, 5, 370 - up - 18);
      for (let y = up + 30; y < 366; y += 22) rect(g, '#5e4028', hx + 10, y, 31, 4);
      // The lid, hinged at the hatch's left edge, leant back on the rail.
      fill(g, '#5a3e26', `M${hx - 40} ${up}L${hx - 46} ${up - 40}H${hx - 2}L${hx + 2} ${up}z`);
      for (let k = 1; k < 4; k++) rect(g, '#3e2a1a', hx - 44 + k * 11, up - 38, 2, 37);
      rect(g, '#7a5a3a', hx - 46, up - 41, 44, 3);
    }
    // The balcony's railing at its back.
    rect(g, C.wood, x - 8, up - 30, w + 16, 5);
    for (let px = x - 6; px < x + w + 8; px += 12) rect(g, C.wood, px - 1.2, up - 26, 2.4, 22);
    if (o.flank) A.roof(g, x, top, w, 56, 22);
    else A.gable(g, x, top, w);
    // Stilts into the water.
    for (let px = x + 6; px < x + w; px += (w - 12) / 3) rect(g, C.beam, px - 5, W - 10, 10, 30);
  });
}

// ---------- The town ----------
function build() {
  // ---- The far layer: built in its own numbers (it moves a quarter as fast as the world) ----
  // ---- The water (behind everything that stands in it) ----
  item(-3000, [-4700, W - 2, 9400, 300], (g) => {
    g.fillStyle = (() => {
      const f = g.createLinearGradient(0, W, 0, W + 280);
      f.addColorStop(0, '#24506a');
      f.addColorStop(0.4, '#163448');
      f.addColorStop(1, '#0a1824');
      return f;
    })();
    g.fillRect(-4700, W - 2, 9400, 300);
    // Every light's long double in the water, broken by the ripples.
    const r = seeded(77);
    for (const [x, y, rr, a, k] of LIGHTS) {
      if (y > W || y < -260 || a < 0.4) continue;
      const n = 7;
      for (let i = 0; i < n; i++) {
        const yy = W + 8 + i * 14 + (r() - 0.5) * 6;
        const ww = (k === 'r' ? 18 : 26) * (1 - i / n) + 6;
        g.fillStyle = k === 'r' ? `rgba(240,130,96,${(0.55 * (1 - i / n)).toFixed(2)})` : `rgba(255,222,150,${(0.55 * (1 - i / n)).toFixed(2)})`;
        g.fillRect(x - ww / 2 + (r() - 0.5) * 12, yy, ww, 4);
      }
    }
    // Long slow swells.
    for (let i = 0; i < 260; i++) rect(g, 'rgba(120,180,200,.12)', -4700 + r() * 9400, W + 14 + r() * 260, 30 + r() * 90, 2);
  }, { water: true });

  // ---- Left: the cliff, the lift's rails and headframe, the lift house, the boatwright's hall ----
  item(-1000, [-4700, -800, 760, 1290], (g) => {
    A.rock(g, [[-4700, W], [-4700, -640], [-4480, -720], [-4360, -660], [-4240, -420], [-4120, -120], [-4020, 200], [-3980, W]], '#2a3240');
    A.rock(g, [[-4480, -720], [-4360, -660], [-4300, -500], [-4420, -470], [-4540, -560]], '#343c4a');
    A.rock(g, [[-4240, -420], [-4120, -120], [-4180, -60], [-4300, -300]], '#30384a');
    A.rock(g, [[-4140, 40], [-4040, 220], [-4100, 300], [-4190, 160]], '#30384a');
    A.pine(g, -4500, -690, 0.8, seeded(5));
    A.pine(g, -4110, -110, 0.6, seeded(6));
    // The headframe on the cliff's shoulder and its wheel.
    strokeD(g, '#4a3220', 10, 'M-4420 -660L-4370 -760L-4320 -660M-4430 -660H-4310');
    g.strokeStyle = '#4a3220';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(-4370, -760, 26, 0, TAU);
    g.stroke();
    for (let a = 0; a < 6; a++) line(g, '#4a3220', 3, [[-4370, -760], [-4370 + Math.cos(a) * 24, -760 + Math.sin(a) * 24]]);
    // The rails down the cliff into the lift house's roof, their rungs.
    line(g, '#5e4028', 8, [[-4176, 300], [-4352, -660]]);
    line(g, '#5e4028', 8, [[-4136, 300], [-4312, -660]]);
    for (let i = 1; i < 16; i++) {
      const yy = 300 - i * 60;
      const xx = -4176 - ((300 - yy) * 176) / 960;
      line(g, '#5e4028', 5, [[xx, yy], [xx + 40, yy]]);
    }
    // The cable, and the empty cage on its way back up.
    line(g, '#1a1a1a', 1.6, [[-4370, -734], [-4272, -300]]);
    rect(g, '#3a2a1e', -4300, -300, 56, 44);
    g.strokeStyle = '#8a6a48';
    g.lineWidth = 3;
    g.strokeRect(-4300, -300, 56, 44);
    for (let px = -4292; px < -4248; px += 9) line(g, '#8a6a48', 1.6, [[px, -296], [px, -258]]);
  });
  lit(-4370, -700, 90, 0.7);
  lit(-4272, -278, 50, 0.7);
  machiya(369, -4250, BK(370), 220, 2, { noren: '#2c4a6e', lit: 0.9, side: -1, doorAt: 0.75 });
  item(369, [-4310, BK(370) - 80, 40, 82], (g) => A.toroStone(g, -4290, BK(370)));
  lit(-4290, BK(370) - 48, 60, 0.8);
  // The boatwright's hall: a tall open gable, a boat on the slip, lamps hung inside, its scaffold (floors in basinmap.js) and ladder.
  item(350, [-3990, -130, 690, 620], (g) => {
    rect(g, C.lac, -3960, 40, 620, 440);
    for (let i = -3954; i < -3340; i += 9) rect(g, shade(C.lac, (i % 3) * 0.04 - 0.04), i, 40, 1.4, 440);
    g.fillStyle = (() => {
      const f = g.createLinearGradient(0, 80, 0, 480);
      f.addColorStop(0, '#120b07');
      f.addColorStop(1, '#3a2414');
      return f;
    })();
    g.fillRect(-3930, 80, 560, 400);
    // The roof trusses inside.
    for (let i = 0; i < 5; i++) line(g, '#2a1a10', 6, [[-3930 + i * 140, 90], [-3650, 50 + i * 4]]);
    // The hull on its slip: ribs over a half-planked keel.
    fill(g, '#9a7650', 'M-3870 420Q-3820 300 -3640 290Q-3460 300 -3420 420z');
    fill(g, '#7a5a3c', 'M-3870 420Q-3820 330 -3640 320Q-3460 330 -3420 420z');
    for (let i = 0; i < 9; i++) {
      const rx = -3840 + i * 46;
      strokeD(g, '#5a3a24', 7, `M${rx} 410Q${rx + 6} 320 ${rx + 20} 296`, 'round');
      strokeD(g, '#b08a5e', 1.6, `M${rx - 2} 408Q${rx + 4} 320 ${rx + 18} 296`);
    }
    // Trestles and shavings under it.
    for (const tx of [-3800, -3640, -3480]) poly(g, '#3a2618', [[tx - 20, 470], [tx, 416], [tx + 20, 470]]);
    // The gable: tiled slopes, rolls running down them, the moon on the left one; inside the bargeboards a lattice of boards in the
    // gable's dark; a carved hanging board at the peak with a gold crest.
    const slope = new Path2D('M-3990 44Q-3800 -40 -3650 -110Q-3500 -40 -3310 44L-3330 52Q-3500 -24 -3650 -86Q-3800 -24 -3970 52z');
    fill(g, C.tile, slope);
    g.save();
    g.clip(slope);
    for (let i = 0; i < 46; i++) {
      const u = i / 45;
      const x = -3990 + u * 680;
      strokeD(g, u < 0.5 ? C.tileHi : C.tileDk, 2, `M${x} ${44 - 160 * Math.sin(u * Math.PI) * 0.97}l${u < 0.5 ? -8 : 8} 26`);
    }
    g.restore();
    const tri = new Path2D('M-3940 42Q-3790 -22 -3650 -80Q-3510 -22 -3360 42z');
    fill(g, '#2a1a10', tri);
    g.save();
    g.clip(tri);
    for (let y = 36; y > -86; y -= 16) rect(g, '#3e2818', -3940, y, 580, 3);
    for (let x = -3930; x < -3360; x += 24) rect(g, x < -3650 ? '#4a3220' : '#341f12', x, -90, 3, 140);
    g.restore();
    strokeD(g, '#5e3a26', 10, 'M-3990 44Q-3800 -40 -3650 -110Q-3500 -40 -3310 44', 'round');
    strokeD(g, '#8a5a3a', 2.4, 'M-3988 39Q-3800 -45 -3650 -115');
    fill(g, '#5e3a26', 'M-3672 -104H-3628L-3622 -64Q-3650 -50 -3678 -64z');
    strokeD(g, C.gold, 2, 'M-3664 -90q14 -10 28 0M-3660 -78q10 8 20 0', 'round');
    ell(g, C.gold, -3650, -70, 3.4, 3.4);
    // The ladder up the scaffold.
    rect(g, C.plank, -3912, 170, 5, 200);
    rect(g, C.plank, -3892, 170, 5, 200);
    for (let y = 180; y < 370; y += 22) rect(g, C.plank, -3912, y, 25, 4);
  });
  // Where the hall's deck meets the quay's stone: its corner post, a stone footing, the post's shadow on the quay's end.
  item(371.5, [-3970, 360, 60, 140], (g) => {
    const sg = g.createLinearGradient(-3966, 0, -3940, 0);
    sg.addColorStop(0, 'rgba(8,8,14,0)');
    sg.addColorStop(1, 'rgba(8,8,14,.45)');
    g.fillStyle = sg;
    g.fillRect(-3966, 384, 26, W - 384);
    fill(g, '#5a5e68', `M-3952 ${W}L-3950 ${W - 30}Q-3940 ${W - 36} -3928 ${W - 30}L-3926 ${W}z`);
    fill(g, '#3a2618', `M-3948 ${W - 28}L-3947 370H-3931L-3930 ${W - 28}z`);
    rect(g, 'rgba(255,220,170,.16)', -3947, 372, 4, W - 400);
    rect(g, '#2a1a10', -3950, 380, 22, 6);
  });
  lit(-3650, 260, 300, 1);
  for (let i = 0; i < 6; i++) lantern(-3840 + i * 76, 170 + (i % 2) * 20, 1, i % 2 ? C.cream : C.red, 30, 350);
  folk('fisher', -3560, 370, -1);
  folk('porter', -3780, 270, 1);

  // ---- Funaya Row: the boathouses, the family houses behind them on the land side (back layer) ----
  const ups = { [-3110]: 180, [-2820]: 164, [-2560]: 186, [-2310]: 172, [-1990]: 204, [-1800]: 156, [-1560]: 180 };
  for (const [x, w, o] of [[-1560, 180, { nets: true }], [-1800, 210, { tall: true }], [-1990, 150, { dark: true, empty: true }], [-2310, 260, { festival: true }], [-2560, 200, { flank: true, nets: true }], [-2820, 230, { tall: true }], [-3110, 190, {}]]) funaya(x, w, ups[x], o);
  // The festival boat sliding out of its bay, hung with lanterns (you can land on it: basinmap.js).
  item(2000, [-2280, W - 150, 360, 170], (g) => {
    A.boat(g, -2258, W + 6, 286);
    line(g, '#3a2a1c', 5, [[-2219, W - 6], [-2219, W - 120]]);
    line(g, '#3a2a1c', 5, [[-2037, W - 6], [-2037, W - 110]]);
    strokeD(g, '#111', 2, `M-2219 ${W - 118}Q-2128 ${W - 80} -2037 ${W - 108}`);
  });
  for (let i = 0; i < 7; i++) lantern(-2219 + i * 26, W - 104 + Math.sin((i / 6) * Math.PI) * 26, 0.7, i % 2 ? C.red : C.cream, 2, 2000);
  // The skiff between the first two.
  item(2000, [-2910, W - 40, 90, 50], (g) => A.boat(g, -2900, W - 3, 60));
  folk('fisher', -2700, 360, 1);
  folk('fish', -2620, 360, -1);
  folk('kid', -2580, 186, -1);
  folk('guest', -1700, 156, -1);
  folk('elder', -1480, 370, -1);
  // The net loft's crates and the chest's place (the chest is the road's).
  item(370.5, [-1480, 130, 60, 52], (g) => {
    rect(g, '#6a4c30', -1470, 150, 34, 30);
    rect(g, shade('#6a4c30', 0.2), -1470, 150, 34, 3);
    strokeD(g, '#8a9a8a', 2, 'M-1460 150q12 -30 30 -4');
  });

  // ---- The lower quay: the market ----
  for (const [x, w, col] of [[-1300, 130, '#8e2a22'], [-1120, 110, '#2c4a6e'], [-960, 120, '#c9a24a']]) {
    item(319.5, [x - 20, BK(320) - 120, w + 40, 124], (g) => A.stall(g, x, BK(320), w, col, seeded(x >>> 0)));
    lantern(x + w / 2, BK(320) - 80, 0.7, C.red, 4, 319.5);
    lit(x + w / 2, BK(320) - 40, 110, 0.8);
  }
  folk('noodle', -1180, 320, -1);
  folk('lantern', -860, 320, -1);
  folk('fortune', -760, 320, 1);
  item(319.5, [-760, 230, 60, 90], (g) => A.lampPost(g, -730, BK(320)));
  lit(-730, BK(320) - 96, 100, 0.9);

  // ---- The quay, the plaza: the tea house, the ginkgo, the bench, the outfitter's stall, the watchtower ----
  machiya(279.5, -650, BK(280), 190, 2, { noren: '#8e2a22', lit: 0.9, side: 1, doorAt: 0.5 });
  folk('tea', -560, 280, 1);
  item(279.5, [-600, -200, 620, 480], (g) => {
    // Its stone curb, then the tree.
    rect(g, '#7a808a', -440, BK(280) - 16, 280, 16);
    rect(g, '#a0a6ae', -440, BK(280) - 16, 280, 3);
    A.ginkgo(g, -300, BK(280) - 14, 1.1, seeded(41));
  });
  for (let i = 0; i < 7; i++) lantern(-300 + R(-190, 190) * 1.1, BK(280) - R(200, 300) * 1.1, 0.8, i % 3 ? C.red : C.cream, 12, 279.5);
  item(279.5, [70, 230, 170, 50], (g) => {
    A.bench(g, 80, BK(280), 150);
    // Two cups on it, still warm.
    rect(g, '#e8e0cc', 120, BK(280) - 30, 7, 8);
    rect(g, '#e8e0cc', 134, BK(280) - 30, 7, 8);
  });
  item(279.5, [360, 140, 160, 140], (g) => A.stall(g, 380, BK(280), 120, '#2c6e6a', seeded(380)));
  lantern(440, BK(280) - 80, 0.7, C.red, 4, 279.5);
  lit(440, BK(280) - 40, 120, 0.8);
  folk('masker', 430, 280, -1);
  folk('lady', 160, 280, -1);
  folk('kid2', 20, 280, 1);
  folk('musician', -120, 280, 1);
  for (const lx of [-120, 640]) {
    item(279.5, [lx - 20, BK(280) - 120, 40, 124], (g) => A.lampPost(g, lx, BK(280)));
    lit(lx, BK(280) - 96, 110, 0.9);
  }
  item(279.5, [500, -320, 120, 600], (g) => {
    const base = BK(280);
    const top = -240;
    line(g, '#3a2a1c', 10, [[520, base], [540, top + 40]]);
    line(g, '#3a2a1c', 10, [[600, base], [580, top + 40]]);
    for (let y = base - 30; y > top + 60; y -= 46) {
      const k = (base - y) / (base - top);
      const a = 40 - 20 * k;
      line(g, '#4e3420', 5, [[560 - a, y], [560 + a, y]]);
      line(g, '#4e3420', 4, [[560 - a, y], [560 + a - 4, y - 46]]);
    }
    rect(g, C.wood, 526, top + 30, 68, 12);
    line(g, '#3a2a1c', 6, [[530, top + 30], [530, top - 20]]);
    line(g, '#3a2a1c', 6, [[590, top + 30], [590, top - 20]]);
    // Its little tiled roof, and the alarm bell under it: bronze, a rim, the moon on its side.
    A.roof(g, 522, top - 20, 76, 30, 14);
    line(g, '#2a1e14', 3, [[560, top - 20], [560, top - 8]]);
    fill(g, '#8a6a2e', `M548 ${top + 22}Q547 ${top - 4} 560 ${top - 8}Q573 ${top - 4} 572 ${top + 22}z`);
    fill(g, '#b8944a', `M548 ${top + 22}Q547 ${top - 4} 560 ${top - 8}Q553 ${top + 2} 554 ${top + 22}z`);
    rect(g, '#5a4420', 546, top + 20, 28, 4);
  });
  lit(560, -230, 90, 0.7);
  item(279.5, [-440, 220, 40, 40], (g) => A.cat(g, -420, BK(280)));

  // ---- Up: the switchback's bell, lanterns, pines, bamboo ----
  item(99.5, [110, -110, 260, 210], (g) => {
    const base = BK(100);
    line(g, '#3a2a1c', 12, [[190, base], [190, base - 150]]);
    line(g, '#3a2a1c', 12, [[310, base], [310, base - 150]]);
    A.roof(g, 180, base - 150, 140, 50, 22);
    // The bell: old bronze gone dark, verdigris in its hollows, the moon on its left shoulder; a grid of bosses under the crown, two
    // bands, the lotus seat it is struck on. The striker, a log on two ropes, hangs beside it.
    const B = base - 30;
    line(g, '#2a1e14', 6, [[250, base - 146], [250, base - 132]]);
    strokeD(g, '#2e3a34', 5, `M241 ${base - 128}q9 -12 18 0`);
    const bell = `M222 ${B}Q221 ${B - 70} 230 ${B - 88}Q250 ${B - 104} 270 ${B - 88}Q279 ${B - 70} 278 ${B}Q250 ${B + 5} 222 ${B}z`;
    fill(g, '#2c3c36', bell);
    fill(g, '#3c524a', `M222 ${B}Q221 ${B - 70} 230 ${B - 88}Q240 ${B - 97} 250 ${B - 98}Q236 ${B - 80} 236 ${B}Q229 ${B + 2} 222 ${B}z`);
    strokeD(g, '#6e8c80', 1.6, `M226 ${B - 4}Q224 ${B - 70} 232 ${B - 86}`, 'round');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ell(g, j === 0 && i < 2 ? '#56706a' : '#22302a', 236 + i * 9.5, B - 80 + j * 8, 2.2, 2.2);
    rect(g, '#1e2a26', 223, B - 54, 54, 3);
    rect(g, '#1e2a26', 222, B - 14, 56, 4);
    ell(g, '#22302a', 262, B - 30, 7, 7);
    ell(g, '#3a4e48', 261, B - 31, 3.4, 3.4);
    fill(g, 'rgba(0,0,0,.3)', `M264 ${B}Q268 ${B - 60} 262 ${B - 92}Q276 ${B - 84} 278 ${B - 60}Q279 ${B - 30} 278 ${B}z`);
    line(g, '#8a7a5a', 1.6, [[136, base - 146], [150, base - 76]]);
    line(g, '#8a7a5a', 1.6, [[196, base - 146], [190, base - 76]]);
    fill(g, '#5a3e26', `M126 ${base - 80}Q126 ${base - 66} 132 ${base - 64}H206Q212 ${base - 66} 212 ${base - 80}Q212 ${base - 86} 206 ${base - 86}H132Q126 ${base - 86} 126 ${base - 80}z`);
    rect(g, 'rgba(255,240,210,.14)', 132, base - 85, 74, 3);
    ell(g, '#3a2818', 209, base - 75, 3, 6);
  });
  lit(250, 10, 160, 0.6);
  item(9.5, [380, -80, 40, 82], (g) => A.toroStone(g, 400, BK(10)));
  lit(400, BK(10) - 48, 60, 0.8);
  item(9.5, [600, -80, 40, 82], (g) => A.toroStone(g, 620, BK(10)));
  lit(620, BK(10) - 48, 60, 0.8);
  item(-80.5, [80, -290, 200, 220], (g) => A.pine(g, 170, BK(-80), 0.9, seeded(91)));
  item(-80.5, [600, -270, 180, 200], (g) => A.pine(g, 690, BK(-80), 0.7, seeded(92)));
  item(189.5, [250, 20, 230, 160], (g) => A.bamboo(g, 260, BK(190), 200, 150, seeded(93)));
  folk('monk', 330, 10, 1);

  // ---- Right: Inn Hill ----
  row(239.5, [[760, 250, 2, '#2c4a6e'], [1010, 290, 3, '#8e2a22', { accent: 'kato' }]], BK(240), 2, { balcony: true, lit: 0.75, endL: -1 });
  row(149.5, [[1390, 180, 3, '#e8dcc0'], [1570, 150, 2, '#2c4a6e'], [1720, 180, 3, '#c9a24a']], BK(150), 2, { balcony: true, lit: 0.75 });
  // The Tall Inn: galleries on its second and third storeys (floors in basinmap.js), lanterns along its top rail.
  machiya(149.5, 1900, BK(150), 500, 4, { noren: '#8e2a22', rail: true, lit: 0.95, roofH: 80, doorAt: 0.15, gal: [1, 2], accent: 'maru' });
  for (let i = 0; i < 6; i++) lantern(1940 + i * 86, -146, 1, C.red, 4, 149.5);
  // The lantern string over the gully to the bridge.
  item(149.5, [2390, -150, 470, 80], (g) => strokeD(g, '#141414', 2, 'M2400 -130Q2620 -60 2850 -110'));
  for (let i = 1; i < 8; i++) lantern(2400 + i * 56, -130 + Math.sin((i / 8) * Math.PI) * 52 + 18, 0.8, i % 2 ? C.red : C.cream, 2, 149.5);
  for (const gx of [1440, 1640, 1840]) lit(gx + 35, 136, 90, 0.8);
  item(149.5, [1400, 130, 520, 24], (g) => {
    for (const gx of [1440, 1640, 1840]) {
      rect(g, '#ffd890', gx, 129, 70, 10);
      for (let k = 10; k < 70; k += 15) rect(g, '#141414', gx + k - 2, 129, 4, 10);
    }
  });
  // The covered bridge over the gully: posts, its roof (the roofs' walk is its ridge), the railing at its back.
  item(-46.5, [2370, -200, 510, 180], (g) => {
    for (const px of [2410, 2625, 2840]) rect(g, '#3a2a1c', px - 5, -136, 10, 90);
    A.roof(g, 2400, -136, 450, 44, 20);
    rect(g, C.wood, 2400, -74, 450, 5);
    for (let px = 2410; px < 2850; px += 14) rect(g, C.wood, px - 1.2, -70, 2.4, 20);
  });
  // Under it, what carries it: a laminated timber arch from the inn's stone to the bathhouse's terrace (both feet under their fronts),
  // posts from the arch up to the deck's beam, braces between them; never a deck hung in the air.
  item(-46.6, [2380, -40, 500, 300], (g) => {
    const at = (t, dy = 0) => [(1 - t) ** 2 * 2412 + 2 * t * (1 - t) * 2632 + t * t * 2852, (1 - t) ** 2 * 150 + 2 * t * (1 - t) * -228 + t * t * 250 + dy];
    const arc = (dy) => `M${at(0, dy).join(' ')}Q2632 ${-228 + dy} 2852 ${250 + dy}`;
    const pts = [];
    for (let t = 0.08; t < 0.95; t += 0.084) pts.push(at(t));
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      line(g, '#2e2014', 4, [[ax, Math.max(ay, -20)], [bx, -22], [bx, Math.max(by, -20)], [ax, -22]]);
    }
    for (const [px, py] of pts) {
      if (py <= -18) continue;
      rect(g, '#3a2a1c', px - 4, -22, 8, py + 2 + 22);
      rect(g, '#5a4028', px - 4, -22, 2, py + 2 + 22);
    }
    strokeD(g, '#2a1c12', 14, arc(18));
    strokeD(g, '#4a3422', 12, arc(0));
    strokeD(g, '#7a5a3a', 2.4, arc(-5));
    strokeD(g, '#3a2a1c', 11, arc(17));
    rect(g, '#3a2a1c', 2400, -24, 460, 7);
  });
  lit(2625, -90, 200, 0.5);
  // The bathhouse, four storeys, its chimney; its stone terrace is a floor.
  machiya(249.5, 2860, BK(250), 420, 4, { noren: '#2c6e6a', lit: 0.8, roofH: 70, side: -1 });
  item(249.5, [3140, -320, 50, 140], (g) => {
    // A brick stack, a little tapered: courses in two tones, the moon on its left, iron bands, soot at its lip.
    fill(g, '#4a4440', 'M3148 -186L3152 -296H3178L3182 -186z');
    for (let y = -292, k = 0; y < -188; y += 7, k++) rect(g, k % 2 ? '#423c38' : '#524a44', 3150 + (y + 296) * 0.036 - 1, y, 30 - (y + 296) * 0.072 + 2, 3.2);
    fill(g, 'rgba(200,214,240,.14)', 'M3148 -186L3152 -296H3158L3155 -186z');
    fill(g, 'rgba(0,0,0,.32)', 'M3172 -186L3172 -296H3178L3182 -186z');
    for (const y of [-270, -224]) rect(g, '#2a2624', 3150, y, 31, 3);
    rect(g, '#2a2624', 3148, -302, 34, 7);
    rect(g, '#1a1614', 3152, -296, 26, 4);
    strokeD(g, 'rgba(220,228,234,.35)', 7, 'M3165 -306q-14 -30 6 -50q14 -16 0 -40', 'round');
  });
  folk('bath', 3000, 250, -1);
  folk('guest', 2200, 150, -1);
  folk('kid3', 2130, 40, 1);
  folk('drunk', 2300, -46, -1);
  folk('mother', 980, 240, 1);
  folk('sweeper', 1250, 240, -1);
  folk('porter', 1620, 150, 1);
  for (const lx of [860, 1420, 1800, 3050]) {
    const fy = lx === 860 ? 240 : lx === 3050 ? 250 : 150;
    item(BK(fy) + 10.5, [lx - 20, BK(fy) - 120, 40, 124], (g) => A.lampPost(g, lx, BK(fy)));
    lit(lx, BK(fy) - 96, 110, 0.9);
  }
  item(149.5, [1490, 120, 40, 40], (g) => A.cat(g, 1500, BK(150)));
  item(-46.5, [2740, -70, 40, 30], (g) => A.cat(g, 2760, BK(-46), -1));
  // The dark end: shutters down, a storehouse, the cherry by the falls, a cat, petals on the stone.
  row(249.5, [[3300, 260, 2], [3560, 230, 2]], BK(250), 2, { shut: true, lanterns: false });
  kura(249.5, 3790, BK(250), 170, 170);
  item(249.5, [3640, -180, 640, 440], (g) => {
    A.cherry(g, 3960, BK(250), 1.2, seeded(61));
    A.cat(g, 3560, BK(250));
  });
  lit(3960, 20, 260, 0.3, 'c');
  lantern(3700, 230, 0.8, C.cream, 0, 249.5);

  // ---- The headland: its rock, the keep, the gate, the grand stair's lanterns, the fall, the valley gate ----
  item(-1000, [3100, -760, 1520, 1250], (g) => {
    A.rock(g, [[3120, 80], [3130, -590], [3260, -660], [3430, -712], [3700, -712], [3760, -560], [3740, 80]], '#2a3240');
    A.rock(g, [[3700, -560], [4160, -560], [4100, -430], [3900, -380], [3760, -450]], '#2a3240');
    A.rock(g, [[3150, 80], [3168, 44], [3200, 58], [3214, 80]], '#384050');
    A.rock(g, [[3526, 80], [3548, 36], [3584, 52], [3600, 80]], '#384050');
    A.rock(g, [[4290, W], [4300, -705], [4600, -725], [4620, W]], '#262e3a');
    A.rock(g, [[4060, 252], [4096, 244], [4128, 270], [4140, 360], [4150, W], [4060, W]], '#303848');
    A.pine(g, 3930, -110, 0.7, seeded(71));
    A.pine(g, 4040, 20, 0.6, seeded(72));
    A.toroStone(g, 3990, -30, 0.6);
  });
  lit(3990, -60, 50, 0.6);
  item(-1500, [4100, -720, 220, 1220], (g) => {
    A.fallSheet(g, 4135, 4285, -700, W, seeded(81));
    ell(g, 'rgba(230,240,246,.75)', 4210, W, 140, 16);
  });
  item(-700.5, [3680, -1180, 450, 490], (g) => keepPaint(g, 3700, -700));
  lit(3900, -960, 420, 0.32);
  item(-570.5, [3240, -720, 150, 160], (g) => {
    A.gatePosts(g, 3270, 3370, BK(-570), -670);
    A.roof(g, 3260, -670, 120, 30, 16);
  });
  for (const [tx, ty] of [[3220, -220], [3640, -330], [3420, -450], [3200, -570], [3740, -700]]) {
    item(BK(ty) - 0.5 + 11, [tx - 22, BK(ty) - 80, 44, 82], (g) => A.toroStone(g, tx, BK(ty), 0.8));
    lit(tx, BK(ty) - 40, 60, 0.8);
  }
  item(-705.5, [4090, -1000, 300, 300], (g) => A.pine(g, 4220, BK(-705), 1.0, seeded(73)));
  // The bridge over the fall's lip on two pairs of struts, footed in the rock either side; nothing hangs in the air.
  item(-705.6, [4100, -700, 220, 110], (g) => {

    for (const [ax, ay, bx, by] of [[4126, -606, 4176, -692], [4302, -606, 4250, -692], [4128, -640, 4150, -692], [4300, -640, 4278, -692]]) {
      line(g, C.beam, 7, [[ax, ay], [bx, by]]);
      line(g, shade(C.beam, 0.2), 2, [[ax - 2, ay - 1], [bx - 2, by - 1]]);
    }
    rect(g, C.beam, 4110, -694, 200, 6);
    fill(g, '#3a3e46', 'M4114 -598q4 -12 16 -12q10 0 12 12z');
    fill(g, '#3a3e46', 'M4288 -598q4 -12 16 -12q10 0 12 12z');
  });
  item(-705.5, [4380, -900, 220, 200], (g) => {
    rect(g, '#3a2a1c', 4392, -865, 16, 160);
    rect(g, '#3a2a1c', 4532, -865, 16, 160);
    rect(g, '#4e3420', 4370, -865, 200, 16);
    A.roof(g, 4370, -881, 200, 34, 20);
  });
  lantern(4400, -820, 0.9, C.red, 8, -705.5);
  lantern(4540, -820, 0.9, C.red, 8, -705.5);

  // ---- The Drowned Shrine (its cave is cut in the lane's front: basin.js `caveFront`); in front: candles on the water, the heron ----
  item(2000, [1360, W - 40, 800, 44], (g) => {
    const r = seeded(19);
    for (let i = 0; i < 26; i++) {
      const cx = 1380 + r() * 770;
      const cy = W - 26 + r() * 22;
      rect(g, '#ffe6a8', cx - 5, cy - 7, 10, 8);
      rect(g, '#c8b080', cx - 5, cy, 10, 3);
    }
  });
  { const r = seeded(19); for (let i = 0; i < 26; i++) lit(1380 + r() * 770, W - 30 + r() * 22, 30, 0.5); }
  lit(1760, 400, 380, 0.9);
  item(431, [1680, 400, 40, 34], (g) => A.heron(g, 1700, BK(432) + 11));
  // The boats under the quay and on the walk.
  item(2000, [180, W - 40, 180, 50], (g) => A.boat(g, 230, W - 2, 120));
  item(2000, [1150, 430, 190, 60], (g) => {
    A.boat(g, 1158, 463, 70);
    A.boat(g, 1248, 469, 70);
  });
  lantern(1224, 432, 0.6, C.cream, 10, 2000);

  // ---- In front: the raft market, the near mooring posts ----
  item(2001, [-1340, W - 130, 520, 150], (g) => {
    for (const rx of [-1320, -1050]) {
      rect(g, '#7a5a3a', rx, W - 14, 220, 16);
      rect(g, '#3a2414', rx, W + 2, 220, 5);
      A.stall(g, rx + 40, W - 14, 140, rx < -1100 ? '#c9a24a' : '#8e2a22', seeded(9));
    }
    strokeD(g, '#141414', 2, 'M-1360 380Q-1100 430 -830 380');
  });
  for (let i = 1; i < 9; i++) lantern(-1360 + i * 59, 390 + Math.sin((i / 9) * Math.PI) * 26, 0.6, i % 2 ? C.red : C.cream, 2, 2001);
  for (const rx of [-1280, -1010]) lit(rx + 70, W - 60, 120, 0.8);
  for (const mx of [-3200, -2050, -870, 320, 1500, 2700, 3600]) item(2002, [mx - 10, W + 18, 20, 70], (g) => {
    g.strokeStyle = '#0c0f14';
    g.lineWidth = 16;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(mx, W + 80);
    g.lineTo(mx, W + 26);
    g.stroke();
  });
  // A boat with its lantern out on the basin, near.
  for (const [bx, by, bw] of [[-2700, W - 2, 90], [-500, W + 20, 80], [2950, W + 14, 70]]) {
    item(2001, [bx - 10, by - 60, bw + 30, 70], (g) => A.boat(g, bx, by, bw));
    lantern(bx + bw - 4, by - 34, 0.6, C.cream, 10, 2001);
  }
}

// The castle keep on its curved stone base, three storeys of white plaster and dark boards, lit.
function keepPaint(g, x, base) {
  const r = seeded(29);
  g.save();
  const basePath = new Path2D(`M${x} ${base}Q${x + 30} ${base - 90} ${x + 40} ${base - 170}H${x + 360}Q${x + 370} ${base - 90} ${x + 400} ${base}z`);
  g.clip(basePath);
  A.ishi(g, x, base - 180, x + 400, base, r);
  g.restore();
  strokeD(g, '#8a909a', 5, `M${x} ${base}Q${x + 30} ${base - 90} ${x + 40} ${base - 170}`);
  rect(g, '#8a909a', x + 36, base - 176, 328, 10);
  let y = base - 170;
  let w = 300;
  const cx = x + 200;
  for (let i = 0; i < 3; i++) {
    const h = i === 0 ? 90 : 68;
    // Plaster above, black weatherboards below (a castle's way), the moon on its left, its right turning away; slatted windows,
    // a lamp behind some.
    rect(g, '#c4bba6', cx - w / 2, y - h, w, h);
    const ks = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    ks.addColorStop(0, 'rgba(200,214,240,.12)');
    ks.addColorStop(0.6, 'rgba(0,0,0,0)');
    ks.addColorStop(1, 'rgba(10,12,24,.4)');
    g.fillStyle = ks;
    g.fillRect(cx - w / 2, y - h, w, h);
    const eave = g.createLinearGradient(0, y - h, 0, y - h + 24);
    eave.addColorStop(0, 'rgba(10,10,16,.6)');
    eave.addColorStop(1, 'rgba(10,10,16,0)');
    g.fillStyle = eave;
    g.fillRect(cx - w / 2, y - h, w, 24);
    rect(g, '#24262e', cx - w / 2, y - h * 0.46, w, h * 0.46);
    for (let by = y - h * 0.46 + 9; by < y; by += 9) rect(g, '#1a1c22', cx - w / 2, by, w, 1.6);
    for (let k = 0; k < Math.round(w / 60); k++) {
      const wx = cx - w / 2 + 20 + k * 60;
      const on = r() < 0.6;
      rect(g, on ? '#d8a860' : '#3a3428', wx, y - h + 16, 24, 24);
      for (const dx of [5, 12, 19]) rect(g, '#2a2a30', wx + dx - 1, y - h + 16, 2.4, 24);
    }
    A.roof(g, cx - w / 2 - 10, y - h, w + 20, i === 2 ? 70 : 44, 34, '#2a3448');
    if (i < 2) {
      fill(g, '#2a3448', `M${cx - 50} ${y - h - 22}L${cx} ${y - h - 70}L${cx + 50} ${y - h - 22}z`);
      strokeD(g, '#6f7f9c', 3, `M${cx - 50} ${y - h - 22}L${cx} ${y - h - 70}L${cx + 50} ${y - h - 22}`);
      fill(g, '#e2dac6', `M${cx - 30} ${y - h - 26}L${cx} ${y - h - 56}L${cx + 30} ${y - h - 26}z`);
    }
    y -= h + (i === 2 ? 0 : 28);
    w *= 0.74;
  }
  fill(g, C.gold, `M${cx - 44} ${y - 76}q-14 -10 -8 -28q8 10 16 10zM${cx + 44} ${y - 76}q14 -10 8 -28q-8 10 -16 10z`);
}

// ---------- The far and back layers ----------
// Far: x moves at FPX, y at FPY of the world; back: at BP. Each item's place in its layer is its anchor times that (so it sits where
// the poster has it when the camera is centred on it); its size stays.
const FPX = 0.25;
const FPY = 0.3;
const BP = 0.86;
const HORIZON = 40;
function buildFar() {
  const r = seeded(3);
  // Stars, then three ranges, then the far basin's water and shore, in the layer's own numbers.
  FAR.push({ box: [-700, -700, 4200, 1200], paint: (g) => {
    for (let i = 0; i < 260; i++) {
      const a = 0.25 + r() * 0.6;
      g.fillStyle = `rgba(244,236,214,${a.toFixed(2)})`;
      const s = 0.8 + r() * 1.6;
      g.fillRect(-700 + r() * 4200, -700 + r() * 600, s, s);
    }
  } });
  const ridge = (y0, amp, col, step, seed) => {
    const rr = seeded(seed);
    let d = `M-800 ${HORIZON + 30}L-800 ${y0}`;
    for (let x = -800; x <= 3600; x += step) d += `L${x} ${(y0 - amp * (0.5 + 0.5 * Math.sin(x / 260 + seed) * Math.cos(x / 700)) - rr() * amp * 0.2).toFixed(1)}`;
    d += `L3600 ${HORIZON + 30}z`;
    return d;
  };
  FAR.push({ box: [-800, -600, 4400, 700], paint: (g) => {
    fill(g, '#22324e', ridge(HORIZON - 60, 380, '#22324e', 70, 1));
    fill(g, '#1c2a44', ridge(HORIZON - 20, 250, '#1c2a44', 55, 2));
    fill(g, '#18243c', ridge(HORIZON, 120, '#18243c', 40, 3));
  } });
  FAR.push({ box: [-800, HORIZON - 20, 4400, 500], paint: (g) => {
    const f = g.createLinearGradient(0, HORIZON, 0, HORIZON + 480);
    f.addColorStop(0, '#2a4a66');
    f.addColorStop(1, '#122436');
    g.fillStyle = f;
    g.fillRect(-800, HORIZON, 4400, 480);
    fill(g, '#141e30', `M-800 ${HORIZON + 4}L-800 ${HORIZON - 16}Q400 ${HORIZON - 26} 1500 ${HORIZON - 10}T3600 ${HORIZON - 14}V${HORIZON + 4}z`);
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(255,216,144,${(0.35 + r() * 0.55).toFixed(2)})`;
      g.fillRect(-800 + r() * 4400, HORIZON - 14 + r() * 14, 2.4, 2.4);
    }
    for (let i = 0; i < 160; i++) rect(g, 'rgba(160,200,220,.1)', -800 + r() * 4400, HORIZON + 10 + r() * 460, 20 + r() * 60, 1.6);
  } });
  // The pagoda on its island, across the basin from the plaza, and its double in the water; boats with lanterns going about.
  const px = (BX + 10) * FPX;
  const isle = HORIZON + 46;
  FAR.push({ box: [px - 260, isle - 720, 520, 900], paint: (g) => {
    fill(g, '#16203a', `M${px - 300} ${isle + 6}Q${px - 220} ${isle - 40} ${px} ${isle - 50}Q${px + 280} ${isle - 48} ${px + 320} ${isle + 6}z`);
    const pg = (gg) => pagoda(gg, px, isle - 34, 0.82);
    pg(g);
    g.save();
    g.translate(0, (isle - 34) * 2 + 10);
    g.scale(1, -1);
    g.globalAlpha = 0.22;
    pg(g);
    g.restore();
    glow(g, '255,210,140', px, isle - 300, 380, 0.35);
  } });
  for (let i = 0; i < 9; i++) {
    const bx = px + (r() - 0.5) * 1100;
    const by = isle + 20 + r() * 50;
    FAR.push({ box: [bx - 30, by - 40, 60, 50], paint: (g) => {
      A.boat(g, bx - 20, by, 32);
      rect(g, '#ffd890', bx + 10, by - 26, 4, 5);
      glow(g, '255,210,140', bx + 12, by - 24, 16, 0.8);
    } });
  }
  // The hill at the left: one stair of lamps up to a hilltop shrine.
  const hx = (BX - 2600) * FPX;
  FAR.push({ box: [hx - 700, HORIZON - 360, 1400, 400], paint: (g) => {
    fill(g, '#1a2840', `M${hx - 700} ${HORIZON + 10}L${hx - 700} ${HORIZON - 230}Q${hx - 300} ${HORIZON - 360} ${hx + 60} ${HORIZON - 300}Q${hx + 360} ${HORIZON - 240} ${hx + 700} ${HORIZON + 10}z`);
    for (let i = 0; i < 10; i++) {
      const lx = hx + 260 - i * 44;
      const ly = HORIZON - 40 - i * 24;
      ell(g, '#ffd890', lx, ly, 2.6, 2.6);
      glow(g, '255,210,140', lx, ly, 16, 0.7);
    }
    line(g, '#6a2a20', 7, [[hx - 200, HORIZON - 300], [hx - 200, HORIZON - 350]]);
    line(g, '#6a2a20', 7, [[hx - 140, HORIZON - 300], [hx - 140, HORIZON - 350]]);
    line(g, '#6a2a20', 7, [[hx - 214, HORIZON - 348], [hx - 126, HORIZON - 348]]);
    glow(g, '255,210,140', hx - 170, HORIZON - 320, 50, 0.6);
  } });
}
function pagoda(g, x, base, s) {
  let y = base;
  let w = 150 * s;
  for (let i = 0; i < 5; i++) {
    const h = 62 * s;
    const bw = w * 0.62;
    rect(g, '#1e2840', x - bw / 2, y - h, bw, h);
    // Two shuttered bays a storey, a lamp's slit between them.
    for (const k of [-1, 1]) rect(g, '#283450', x + k * bw * 0.24 - bw * 0.12, y - h * 0.78, bw * 0.24, h * 0.5);
    rect(g, '#e8b868', x - bw * 0.05, y - h * 0.7, bw * 0.1, h * 0.36);
    fill(g, '#1a2236', `M${x - w * 0.62} ${y - h + 2}Q${x - w * 0.36} ${y - h - 6 * s} ${x - bw * 0.4} ${y - h - 26 * s}H${x + bw * 0.4}Q${x + w * 0.36} ${y - h - 6 * s} ${x + w * 0.62} ${y - h + 2}Q${x} ${y - h + 8 * s} ${x - w * 0.62} ${y - h + 2}z`);
    strokeD(g, '#46567a', 2.5, `M${x - w * 0.62} ${y - h + 2}Q${x - w * 0.36} ${y - h - 6 * s} ${x - bw * 0.4} ${y - h - 26 * s}`);
    y -= h + 26 * s;
    w *= 0.86;
  }
  rect(g, C.gold, x - 3 * s, y - 110 * s, 6 * s, 110 * s);
  for (let i = 0; i < 6; i++) rect(g, C.gold, x - 10 * s, y - 20 * s - i * 14 * s, 20 * s, 4 * s);
}
// Back items: painted in the poster's numbers, placed by their anchor.
const back = (box, paint, ax = box[0] + box[2] / 2, ay = box[1] + box[3] / 2) => {
  const sx = (ax + BX) * (BP - 1);
  const sy = (ay + BY) * (BP - 1);
  BACK.push({ box: [box[0] + BX + sx, box[1] + BY + sy, box[2], box[3]], paint: (g) => {
    g.save();
    g.translate(BX + sx, BY + sy);
    paint(g);
    g.restore();
  } });
};
function buildBack() {
  const quiet = { lanterns: false };
  // Every row stands on something (Adrian, Dec 7: "no floating houses"): its own terrace, a castle-stone wall from the lane it stands on
  // down past the water, battered out at its ends, capped and lit along its lane, darker to its foot; `gaps` leave the gully's fall open.
  // Painted farthest first, so each nearer terrace covers the foot of the one behind.
  const terrace = (g, x0, x1, base, to, gaps, r) => {
    const runs = [];
    let at = x0;
    for (const [ga, gb] of [...(gaps ?? [])].sort((p, q) => p[0] - q[0])) {
      if (ga > at) runs.push([at, ga]);
      at = Math.max(at, gb);
    }
    if (at < x1) runs.push([at, x1]);
    for (const [ra, rb] of runs) {
      // Its ends lean out with its height (a tall wall on a 34 px batter read as a ruled vertical); between two runs, a cleft.
      const lean = Math.min(140, (to - base) * 0.12);
      const path = new Path2D(`M${ra - lean} ${to}Q${ra - lean * 0.2} ${base + (to - base) * 0.4} ${ra} ${base}H${rb}Q${rb + lean * 0.2} ${base + (to - base) * 0.4} ${rb + lean} ${to}z`);
      g.save();
      g.clip(path);
      A.ishi(g, ra - lean - 6, base, rb + lean + 6, to, r, '#5a5f6a');
      g.fillStyle = (() => {
        const f = g.createLinearGradient(0, base, 0, to);
        f.addColorStop(0, 'rgba(10,12,24,0)');
        f.addColorStop(1, 'rgba(10,12,24,.55)');
        return f;
      })();
      g.fillRect(ra - lean - 6, base, rb - ra + 2 * lean + 12, to - base);
      // The far flank in shadow.
      const sg = g.createLinearGradient(rb - 50, 0, rb + lean, 0);
      sg.addColorStop(0, 'rgba(0,0,0,0)');
      sg.addColorStop(1, 'rgba(0,0,0,.4)');
      g.fillStyle = sg;
      g.fillRect(rb - 50, base, 50 + lean, to - base);
      g.restore();
      // The lane on top: paving, its lit lip, the shadow under it; a lamp now and then.
      rect(g, '#7c828c', ra, base - 5, rb - ra, 5);
      rect(g, '#a0a6b0', ra, base - 5, rb - ra, 1.6);
      rect(g, 'rgba(0,0,0,.35)', ra, base, rb - ra, 4);
      for (let lx = ra + 40 + r() * 80; lx < rb - 30; lx += 180 + r() * 160) {
        rect(g, '#3a3028', lx - 1.5, base - 26, 3, 21);
        rect(g, '#e8b868', lx - 4, base - 34, 8, 8);
        glow(g, '255,200,130', lx, base - 30, 22, 0.6);
      }
    }
  };
  const backRow = (list, base, o) => {
    const x0 = list[0][0] - 60;
    const x1 = list.at(-1)[0] + list.at(-1)[1] + 60;
    const save = ITEMS.length;
    const lights = LIGHTS.length;
    list.forEach(([x, w, k, , ex], i) => machiya(0, x, base, w, k ?? 2, { ...o, ...ex, ...quiet, side: i === 0 ? (o.endL ?? 0) : i === list.length - 1 ? (o.endR ?? 0) : 0 }));
    const made = ITEMS.splice(save);
    LIGHTS.length = lights;
    // Its box is its houses' and its terrace's (a box shorter than what it paints cut its roofs off at a tile's edge).
    const top = Math.min(...made.map((it) => it.box[1])) - 10;
    const to = o.to ?? W + 260;
    const r = seeded(Math.round(-base * 7 + x0) >>> 0 || 5);
    back([x0 - 150, top, x1 - x0 + 300, to - top], (g) => {
      terrace(g, x0, x1, base, to, o.gaps, r);
      for (const it of made) it.paint(g);
    }, ...(o.anchor ?? [x0 + (x1 - x0) / 2, base - 200]));
  };
  // Farthest first: the headland's rock, the gully's rock and fall, the rows up the hill, then Inn Hill's lane-side row and Funaya Row's
  // land side.
  back([3140, -800, 1480, 1500], (g) => {
    A.rock(g, [[3150, 700], [3150, 180], [3220, -220], [3300, -480], [3420, -720], [3600, -745], [4300, -765], [4600, -785], [4600, 700]], '#222a38');
    A.rock(g, [[3240, -120], [3420, -300], [3560, -320], [3500, -150], [3360, 60]], '#2a3242');
    A.rock(g, [[3600, 300], [3700, -40], [3900, -120], [3820, 120]], '#283040');
  }, 3700, -300);
  const GULLY = [2640, 0];
  back([2400, -440, 880, 960], (g) => {
    A.rock(g, [[2440, W + 20], [2450, -230], [2540, -400], [3200, -420], [3240, -230], [3240, W + 20]], '#262e3c');
    A.rock(g, [[2420, W + 20], [2440, 60], [2470, -140], [2520, -200], [2700, -190], [2760, -120], [2830, 60], [2840, W + 20]], '#2c3444');
  }, ...GULLY);
  backRow([[2560, 210, 2], [2770, 230, 3], [3000, 180, 2]], -410, { lit: 0.22, endL: -1, endR: -1, roofH: 50, to: -200, anchor: GULLY });
  backRow([[2460, 240, 2], [2700, 220, 3], [2920, 260, 2]], -230, { lit: 0.25, endL: -1, endR: -1, roofH: 50, gaps: [[2530, 2670]], anchor: GULLY });
  // The fall, out of the cleft between the terraces, over everything behind it.
  back([2540, -140, 120, 640], (g) => {
    A.fallSheet(g, 2560, 2640, -120, W - 6, seeded(31));
    ell(g, 'rgba(200,214,224,.35)', 2600, W - 6, 60, 10);
  }, ...GULLY);
  backRow([[760, 230, 2], [990, 260, 3], [1250, 210, 2, 0, { shut: true }], [1460, 280, 3], [1740, 220, 2, 0, { lit: 0.1 }], [1960, 250, 3], [2210, 230, 2]], -40, { lit: 0.3, endL: -1, endR: -1, roofH: 54 });
  backRow([[-3330, 240, 2], [-3090, 200, 2, 0, { shut: true }], [-2890, 260, 3], [-2630, 220, 2, 0, { shut: true }], [-2410, 250, 2], [-2160, 200, 3, 0, { lit: 0.12 }], [-1960, 240, 2, 0, { shut: true }], [-1720, 220, 2]], 80, { lit: 0.3, endL: 1, endR: 1 });
}

// ---------- Tiles for the far and back layers ----------
const TW = 1024;
const TH = 512;
function layerTile(name, list, i, j, q, veil) {
  return baked(`${name}${i},${j}`, [i * TW, j * TH, TW, TH], (g) => {
    const x0 = i * TW;
    const y0 = j * TH;
    for (const e of list) {
      const [bx, by, bw, bh] = e.box;
      if (bx > x0 + TW || bx + bw < x0 || by > y0 + TH || by + bh < y0) continue;
      e.paint(g);
    }
    if (veil) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = veil;
      g.fillRect(x0, y0, TW, TH);
      g.globalCompositeOperation = 'source-over';
    }
  }, q);
}
function drawLayer(g, seen, name, list, px, py, q, veil) {
  const cx = seen.l + seen.w / 2;
  const cy = seen.t + seen.h / 2;
  const ox = cx * (1 - px);
  const oy = cy * (1 - py);
  const M = g.getTransform();
  const sx = (x) => (M.a ? (Math.round(x * M.a + M.e) - M.e) / M.a : x);
  const sy = (y) => (M.d ? (Math.round(y * M.d + M.f) - M.f) / M.d : y);
  const i0 = Math.floor((seen.l - ox - 20) / TW);
  const i1 = Math.floor((seen.l + seen.w - ox + 20) / TW);
  const j0 = Math.floor((seen.t - oy - 20) / TH);
  const j1 = Math.floor((seen.t + seen.h - oy + 20) / TH);
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const e = layerTile(name, list, i, j, q, veil);
      const x0 = sx(i * TW + ox);
      const y0 = sy(j * TH + oy);
      g.drawImage(e.c, x0, y0, sx((i + 1) * TW + ox) - x0, sy((j + 1) * TH + oy) - y0);
    }
  }
}

// ---------- The floors: 2.5D blocks ----------
// Each floor's own eye height (every top shows the same depth, as the rooms do: depth.js OVER).
const vyOf = (f) => f.y + BY - OVER;
const FL = FLOORS.map((f, n) => ({ ...f, n, X0: f.x0 + BX, X1: f.x1 + BX, Y: f.y + BY, FOOT: f.foot + BY, key: f.key ?? (f.ramp ? Math.max(f.y, f.y + f.ramp) + 0.5 : f.y) }))
  .filter((f) => f.mat !== 'roof');
// Galleries and balconies stand out from their houses' fronts; the hall's scaffold is inside the hall.
for (const f of FL) {
  if (f.mat === 'plank' && f.y < 300 && f.x0 < -1300) f.key = 371;
  if (f.mat === 'plank' && f.x0 >= 1890 && f.x1 <= 2410 && f.y <= 150) f.key = 151;
  if (f.mat === 'plank' && f.x0 >= -3940 && f.x1 <= -3100 && f.y === 370) f.key = 371;
  if (f.mat === 'plank' && f.y > 300 && f.x0 < -1300 && f.x0 > -3200) f.key = 372;
}
// Two floors at one height that touch show no end between them.
const joinedL = (f) => FL.some((o) => o !== f && !o.ramp && !f.ramp && o.y === f.y && Math.abs(o.x1 - f.x0) < 2);
const joinedR = (f) => FL.some((o) => o !== f && !o.ramp && !f.ramp && o.y === f.y && Math.abs(o.x0 - f.x1) < 2);
for (const f of FL) {
  f.jl = joinedL(f);
  f.jr = joinedR(f);
}
const MAT = {
  stone: { end: '#4a505c', tread: '#a2a8b2' },
  plaza: { end: '#4e545e', tread: '#a3a59e' },
  ishi: { end: '#484c56', tread: '#9aa0aa' },
  plank: { end: '#4a3020', tread: '#b8906a' },
  rock: { end: '#262e3a', tread: '#4a5262' },
  boat: { end: '#3a2618', tread: '#6e4e32' },
};
// The steps of a stair: n treads, each its own height.
const stepsOf = (f) => Math.max(3, Math.round(Math.abs(f.ramp) / 15));
// A floor's front in the world's numbers: its outline (stairs stepped, castle walls battered) and what it's made of.
function frontBox(f) {
  const fl = f.fl ?? 0;
  const fr = f.fr ?? 0;
  const top = Math.min(f.Y, f.Y + (f.ramp ?? 0)) - 4;
  return [f.X0 - fl - 2, top, f.X1 - f.X0 + fl + fr + 4, f.FOOT - top + 12];
}
function frontPath(f) {
  const p = new Path2D();
  const { X0, X1, Y, FOOT } = f;
  if (f.ramp) {
    const n = stepsOf(f);
    const d = (X1 - X0) / n;
    const up = f.ramp < 0;
    p.moveTo(X0, FOOT);
    // Up the left end to the first tread, then step by step.
    for (let k = 0; k < n; k++) {
      const yk = Y + f.ramp * ((k + 0.5) / n);
      const xa = X0 + k * d;
      p.lineTo(xa, yk);
      p.lineTo(xa + d, yk);
    }
    p.lineTo(X1, FOOT);
    p.closePath();
    return p;
  }
  const fl = f.fl ?? 0;
  const fr = f.fr ?? 0;
  if (fl || fr) {
    p.moveTo(X0 - fl, FOOT);
    p.quadraticCurveTo(X0 - fl * 0.15, FOOT - (FOOT - Y) * 0.4, X0, Y);
    p.lineTo(X1, Y);
    p.quadraticCurveTo(X1 + fr * 0.15, FOOT - (FOOT - Y) * 0.4, X1 + fr, FOOT);
    p.closePath();
    return p;
  }
  p.rect(X0, Y, X1 - X0, FOOT - Y);
  return p;
}
function paintFront(g, f) {
  const r = A.seedAt(f.X0, f.Y, 3);
  const box = frontBox(f);
  const path = frontPath(f);
  if (f.mat === 'plank' && !f.ramp) {
    A.deckFront(g, f.X0, f.Y, f.X1, f.FOOT, r);
    return;
  }
  if (f.mat === 'plank') {
    woodStair(g, f, r);
    return;
  }
  g.save();
  g.clip(path);
  const [bx, by, bw, bh] = box;
  if (f.mat === 'ishi') A.ishi(g, bx, by, bx + bw, by + bh, r);
  else if (f.mat === 'rock') {
    // One mass in broad slabs (random triangles read as slivers and scratches).
    A.rock(g, [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], '#2c3442');
  } else if (f.mat === 'plank') {
    rect(g, C.plankDk, bx, by, bw, bh);
    for (let x = bx; x < bx + bw; x += 9) rect(g, shade(C.plankDk, (r() - 0.5) * 0.2), x, by, 1.4, bh);
  } else A.courses(g, bx, by, bx + bw, by + bh, r, f.mat === 'plaza' ? '#7a808a' : C.stone, f.mat === 'plaza' ? 1.25 : 1);
  if (f.bays) quayFront(g, f, r);
  if (f.cave) caveFront(g, f, r);
  // The castle wall's flanks turn away: darker toward each end, and the far one in shadow.
  // A stair runs into the walls at its ends: inside corners, its stones in their shadow there, so no end is a ruled seam (the grand
  // stair's top, into the keep's higher wall, deepest).
  if (f.ramp) {
    for (const [x0, x1, k] of [[f.X0 + 46, f.X0, 0.34], [f.X1 - (f.grand ? 70 : 46), f.X1, f.grand ? 0.5 : 0.34]]) {
      const cg = g.createLinearGradient(x0, 0, x1, 0);
      cg.addColorStop(0, 'rgba(10,12,26,0)');
      cg.addColorStop(1, `rgba(10,12,26,${k})`);
      g.fillStyle = cg;
      g.fillRect(Math.min(x0, x1), by, Math.abs(x1 - x0), bh);
    }
  }
  if (f.fl || f.fr) {
    const L0 = f.X0 - (f.fl ?? 0);
    const lg = g.createLinearGradient(L0, 0, f.X0 + 50, 0);
    lg.addColorStop(0, 'rgba(160,180,220,.16)');
    lg.addColorStop(1, 'rgba(160,180,220,0)');
    g.fillStyle = lg;
    g.fillRect(L0, by, f.X0 + 50 - L0, bh);
    const R1 = f.X1 + (f.fr ?? 0);
    const rg = g.createLinearGradient(f.X1 - 60, 0, R1, 0);
    rg.addColorStop(0, 'rgba(0,0,0,0)');
    rg.addColorStop(1, 'rgba(0,0,0,.36)');
    g.fillStyle = rg;
    g.fillRect(f.X1 - 60, by, R1 - f.X1 + 60, bh);
  }
  // Its own shade, part of the wall (in the light map it fell on whatever stood in front): darker under the lip, darker down to its
  // foot, the moon and lamps on its top half.
  {
    const hi = Math.min(f.Y, f.Y + (f.ramp ?? 0));
    const foot = Math.min(f.FOOT, WY);
    if (foot - hi > 60) {
      const sg = g.createLinearGradient(0, hi + 10, 0, foot);
      sg.addColorStop(0, 'rgba(18,22,46,.34)');
      sg.addColorStop(Math.min(0.5, 50 / (foot - hi)), 'rgba(18,22,46,.04)');
      sg.addColorStop(1, `rgba(18,22,46,${foot - hi > 140 ? 0.46 : 0.28})`);
      g.fillStyle = sg;
      g.fillRect(bx, hi + 10, bw, foot - hi - 10);
    }
  }
  // Wet foot where it stands in the water: a dark band, damp streaks, the water's line.
  if (f.foot === W) {
    rect(g, 'rgba(10,20,24,.45)', bx, WY - 22, bw, 22);
    for (let x = bx + r() * 40; x < bx + bw; x += 30 + r() * 60) {
      const h = 18 + r() * 40;
      g.fillStyle = 'rgba(16,34,32,.3)';
      g.beginPath();
      g.moveTo(x - 6, WY - 22);
      g.quadraticCurveTo(x - 3, WY - 22 - h * 0.7, x, WY - 22 - h);
      g.quadraticCurveTo(x + 3, WY - 22 - h * 0.7, x + 6, WY - 22);
      g.fill();
    }
  }
  // Moss and damp low on the shrine's stones.
  if (f.wet) rect(g, 'rgba(60,96,70,.3)', bx, f.Y + 14, bw, 6);
  g.restore();
  // The edge: the lit lip of the top, a rounded shoulder, its shadow under (stairs: on every tread).
  if (f.ramp) {
    const n = stepsOf(f);
    const d = (f.X1 - f.X0) / n;
    for (let k = 0; k < n; k++) {
      const yk = f.Y + f.ramp * ((k + 0.5) / n);
      rect(g, '#c8ccd2', f.X0 + k * d, yk, d + 0.5, 3);
      rect(g, 'rgba(0,0,0,.3)', f.X0 + k * d, yk + 3, d + 0.5, 3);
    }
    if (f.parapet) {
      line(g, '#8a909a', 8, [[f.X0 - 4, f.Y - 18], [f.X1 - 4, f.Y + f.ramp - 18]]);
      for (const u of [0, 0.5, 1]) line(g, '#8a909a', 8, [[f.X0 - 4 + (f.X1 - f.X0) * u, f.Y - 18 + f.ramp * u], [f.X0 - 4 + (f.X1 - f.X0) * u, f.Y + 6 + f.ramp * u]]);
    }
    return;
  }
  const crest = f.mat === 'rock' ? '#5a6272' : '#d4d8de';
  rect(g, crest, f.X0, f.Y, f.X1 - f.X0, 3.5);
  rect(g, shade(crest, -0.25), f.X0, f.Y + 3.5, f.X1 - f.X0, 3);
  rect(g, 'rgba(0,0,0,.35)', f.X0, f.Y + 6.5, f.X1 - f.X0, 4);
  rect(g, 'rgba(0,0,0,.15)', f.X0, f.Y + 10.5, f.X1 - f.X0, 4);
}
// A wooden stair, open: plank treads on a stringer, posts under it down to what holds it (a floor, the water), braced; never a solid
// wedge or a hanging block (Adrian, Dec 7).
function woodStair(g, f, r) {
  const n = stepsOf(f);
  const d = (f.X1 - f.X0) / n;
  const yAt = (k) => f.Y + f.ramp * ((k + 0.5) / n);
  const yL = yAt(0);
  const yR = yAt(n - 1);
  const foot = f.foot === W ? WY + 10 : f.FOOT;
  // Posts first (behind the stringer), with a brace between each pair.
  const xs = [f.X0 + 6, f.X1 - 6];
  if (f.X1 - f.X0 > 130) xs.splice(1, 0, (f.X0 + f.X1) / 2);
  const under = (x) => yL + ((x - f.X0) / (f.X1 - f.X0)) * (yR - yL) + 16;
  for (const [i, px] of xs.entries()) {
    const top = under(px);
    if (foot - top < 6) continue;
    rect(g, C.beam, px - 4.5, top, 9, foot - top);
    rect(g, shade(C.beam, 0.2), px - 4.5, top, 2.6, foot - top);
    if (i < xs.length - 1 && foot - top > 40) {
      const qx = xs[i + 1];
      line(g, shade(C.beam, 0.06), 3.4, [[px, Math.min(foot - 6, top + 46)], [qx, under(qx) + 6]]);
    }
  }
  // The stringer, under the treads' fronts.
  fill(g, C.beam, `M${f.X0} ${yL + 2}L${f.X1} ${yR + 2}L${f.X1} ${yR + 16}L${f.X0} ${yL + 16}z`);
  strokeD(g, shade(C.beam, 0.25), 1.6, `M${f.X0} ${yL + 3}L${f.X1} ${yR + 3}`);
  // The treads: a board each, lit on top, a dark gap behind (open risers).
  for (let k = 0; k < n; k++) {
    const yk = yAt(k);
    const xa = f.X0 + k * d;
    rect(g, '#7a5638', xa - 0.5, yk, d + 1, 6);
    rect(g, '#b08660', xa - 0.5, yk, d + 1, 1.6);
    rect(g, 'rgba(0,0,0,.35)', xa - 0.5, yk + 6, d + 1, 2);
    if (r() < 0.5) rect(g, '#5a3e26', xa + d * (0.3 + r() * 0.4), yk + 1.6, 1.4, 4);
  }
}
// The quay's wall: a drain, three boat bays of different widths with a lamp in each, mooring rings, a lamp bracket, drips.
function quayFront(g, f, r) {
  const ox = BX;
  const oy = BY;
  fill(g, '#0c0e12', `M${-560 + ox} ${W + oy}V${440 + oy}Q${-560 + ox} ${418 + oy} ${-536 + ox} ${418 + oy}Q${-512 + ox} ${418 + oy} ${-512 + ox} ${440 + oy}V${W + oy}z`);
  for (const rx of [-600, -440]) {
    g.strokeStyle = '#3a3e46';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(rx + ox, 400 + oy, 10, 0, TAU);
    g.stroke();
  }
  for (const [ax, aw] of f.bays) {
    const x = ax + ox;
    const y0 = 330 - aw * 0.08 + oy;
    const d = `M${x} ${W + oy}V${400 - aw * 0.12 + oy}Q${x} ${y0} ${x + aw / 2} ${y0}Q${x + aw} ${y0} ${x + aw} ${400 - aw * 0.12 + oy}V${W + oy}z`;
    fill(g, '#0e1014', d);
    g.save();
    g.clip(new Path2D(d));
    const gg = g.createLinearGradient(0, y0, 0, W + oy);
    gg.addColorStop(0, 'rgba(255,190,110,.05)');
    gg.addColorStop(1, 'rgba(255,190,110,.3)');
    g.fillStyle = gg;
    g.fillRect(x, y0, aw, W + oy - y0);
    g.restore();
    // The arch's voussoirs.
    for (let a = 0; a <= 8; a++) {
      const t = Math.PI + (a / 8) * Math.PI;
      const rx = aw / 2;
      const ry = 400 - aw * 0.12 + oy - y0;
      line(g, '#4a505a', 3, [[x + aw / 2 + Math.cos(t) * rx, 400 - aw * 0.12 + oy + Math.sin(t) * ry], [x + aw / 2 + Math.cos(t) * (rx + 12), 400 - aw * 0.12 + oy + Math.sin(t) * (ry + 12)]]);
    }
  }
  rect(g, '#3a3e46', -470 + ox, 300 + oy, 24, 40);
  for (const [dx, y0, dl, wd] of [[-600, 412, 46, 18], [-440, 412, 40, 18], [-130, 300, 44, 14], [-560, 300, 36, 14], [620, 330, 40, 16], [300, 300, 30, 12]]) {
    g.fillStyle = 'rgba(16,30,28,.34)';
    g.beginPath();
    g.moveTo(dx - wd / 2 + ox, y0 + oy);
    g.quadraticCurveTo(dx - wd * 0.3 + ox, y0 + dl * 0.7 + oy, dx + ox, y0 + dl + oy);
    g.quadraticCurveTo(dx + wd * 0.3 + ox, y0 + dl * 0.7 + oy, dx + wd / 2 + ox, y0 + oy);
    g.fill();
    strokeD(g, 'rgba(140,180,172,.35)', 2, `M${dx + wd * 0.3 + ox} ${y0 + 4 + oy}Q${dx + wd * 0.15 + ox} ${y0 + dl * 0.6 + oy} ${dx + ox} ${y0 + dl - 6 + oy}`);
  }
}
// The Drowned Shrine's mouth in Inn Hill's lane: the cave, its glow, stone pillars standing in the candle-lit water, a fallen statue.
function caveFront(g, f, r) {
  const ox = BX;
  const oy = BY;
  const [a, b, top] = f.cave;
  const d = `M${a + ox} ${W + oy}V${330 + oy}Q${a + 20 + ox} ${top + 8 + oy} ${a + 100 + ox} ${top + oy}Q${(a + b) / 2 + ox} ${top - 10 + oy} ${b - 170 + ox} ${top + 2 + oy}Q${b + ox} ${top + 10 + oy} ${b + ox} ${340 + oy}V${W + oy}z`;
  g.save();
  g.clip(new Path2D(d));
  const gg = g.createLinearGradient(0, top + oy, 0, W + oy);
  gg.addColorStop(0, '#0a0b0e');
  gg.addColorStop(0.6, '#2a1c10');
  gg.addColorStop(1, '#5a3a18');
  g.fillStyle = gg;
  g.fillRect(a + ox, top + oy - 20, b - a, W - top + 20);
  // The cave's own rock, darker courses far in.
  for (let i = 0; i < 30; i++) rect(g, 'rgba(0,0,0,.25)', a + ox + r() * (b - a), top + oy + r() * 120, 20 + r() * 50, 3);
  // Water inside, lit gold.
  rect(g, '#3a3a28', a + ox, 446 + oy, b - a, 34);
  for (let i = 0; i < 40; i++) rect(g, 'rgba(255,220,150,.3)', a + ox + r() * (b - a), 450 + oy + r() * 26, 10 + r() * 30, 1.6);
  // Pillars of an old gate standing in it, and the statue fallen on its side.
  // Round stone drums, a little tapered and worn, each joint a shallow curve; the candles warm their left, the dark takes their right;
  // a cap stone with rounded ends; moss in a ragged band where the water rises and falls.
  for (const [n, px] of [1600, 1760, 1920].entries()) {
    const X = px + ox;
    const t0 = 300 + oy + n * 4;
    const b0 = 448 + oy;
    fill(g, '#4c5058', `M${X - 15} ${b0}L${X - 12} ${t0}H${X + 12}L${X + 15} ${b0}z`);
    fill(g, 'rgba(255,196,120,.26)', `M${X - 15} ${b0}L${X - 12} ${t0}H${X - 4}L${X - 6} ${b0}z`);
    fill(g, 'rgba(10,10,16,.4)', `M${X + 5} ${b0}L${X + 5} ${t0}H${X + 12}L${X + 15} ${b0}z`);
    for (let y = t0 + 30 + n * 6; y < b0 - 10; y += 34 + n * 3) strokeD(g, 'rgba(20,20,28,.45)', 1.4, `M${X - 13.5} ${y}Q${X} ${y + 4} ${X + 13.5} ${y}`);
    fill(g, '#6a6e78', `M${X - 22} ${t0}Q${X - 24} ${t0 - 8} ${X - 16} ${t0 - 10}H${X + 16}Q${X + 24} ${t0 - 8} ${X + 22} ${t0}Q${X} ${t0 + 4} ${X - 22} ${t0}z`);
    rect(g, 'rgba(255,220,170,.25)', X - 16, t0 - 9, 14, 2);
    let d2 = `M${X - 15} ${b0}`;
    for (let k = 0; k <= 6; k++) d2 += `L${X - 14 + k * 4.7} ${b0 - 22 - ((k * 37 + n * 13) % 9)}`;
    fill(g, 'rgba(56,88,64,.6)', `${d2}L${X + 15} ${b0}z`);
  }
  g.save();
  g.translate(2030 + ox, 430 + oy);
  g.rotate(-0.25);
  fill(g, '#4e6a5a', 'M-70 40Q-80 -50 0 -58Q80 -50 70 40z');
  ell(g, '#5e7a68', 0, -58, 26, 22);
  g.restore();
  g.restore();
  strokeD(g, '#2a2e36', 6, d);
}

// One floor, live: its front on the near plane, the ends the camera sees, its top in perspective.
function drawFloor(g, f, vx, q) {
  const vy = vyOf(f);
  if (f.mat === 'boat') return;
  const box = frontBox(f);
  const fe = baked(`bf${f.n}`, box, (gg) => paintFront(gg, f), q);
  // Ends: flat (no gradient a frame), the face toward the screen's middle.
  if (!f.fl && !f.fr && f.mat !== 'plank') {
    const pts = f.ramp ? [[f.X0, f.Y], [f.X1, f.Y + f.ramp], [f.X1, Math.min(f.FOOT, WY)], [f.X0, Math.min(f.FOOT, WY)]] : [[f.X0, f.Y], [f.X1, f.Y], [f.X1, Math.min(f.FOOT, WY)], [f.X0, Math.min(f.FOOT, WY)]];
    for (const s of sides(vx, pts, DZ, vy)) {
      if (Math.abs(s.n[0]) < 0.9) continue;
      if (s.n[0] < 0 && f.jl) continue;
      if (s.n[0] > 0 && f.jr) continue;
      quad(g, s.q, MAT[f.mat].end);
      // Its lit lip.
      line(g, shade(MAT[f.mat].end, 0.35), 2, [s.q[0], s.q[3]]);
    }
  }
  // The front on the near plane; in the water it stops at the water's line.
  const k = sOf(-DZ);
  const footDraw = f.foot === W ? vy + (WY - vy) / k : box[1] + box[3];
  onPlane(g, vx, -DZ, () => g.drawImage(fe.c, box[0], box[1], box[2], footDraw - box[1]), vy);
  // The top.
  if (f.ramp) {
    const n = stepsOf(f);
    const d = (f.X1 - f.X0) / n;
    const col = MAT[f.mat].tread;
    for (let i = 0; i < n; i++) {
      const yk = f.Y + f.ramp * ((i + 0.5) / n);
      const xa = f.X0 + i * d;
      const xb = xa + d;
      const qd = [pr(vx, xa, yk, -DZ, vy), pr(vx, xb, yk, -DZ, vy), pr(vx, xb, yk, DZ, vy), pr(vx, xa, yk, DZ, vy)];
      quad(g, qd, i % 2 ? col : shade(col, -0.04));
      // The riser behind each tread's front, toward the lower step.
      const yn = f.Y + f.ramp * ((i + 1.5) / n);
      if (i < n - 1 && f.ramp > 0 && vx > xb) quad(g, [pr(vx, xb, yk, -DZ, vy), pr(vx, xb, yk, DZ, vy), pr(vx, xb, yn, DZ, vy), pr(vx, xb, yn, -DZ, vy)], shade(col, -0.45));
      if (i > 0 && f.ramp < 0 && vx < xa) {
        const yp = f.Y + f.ramp * ((i - 0.5) / n);
        quad(g, [pr(vx, xa, yk, -DZ, vy), pr(vx, xa, yk, DZ, vy), pr(vx, xa, yp, DZ, vy), pr(vx, xa, yp, -DZ, vy)], shade(col, -0.45));
      }
    }
    return;
  }
  const te = topSprite(f, q);
  drawTop(g, vx, te, f.Y, 8, vy);
}
function topSprite(f, q) {
  const k = `bt${f.n}@${q}`;
  let c = CACHE.get(k);
  if (!c) {
    const w = f.X1 - f.X0;
    const cv = canvas(w * q, 2 * DZ * q * 2);
    const g = cv.getContext('2d');
    g.scale(q, q * 2);
    const r = A.seedAt(f.X0, f.Y, 9);
    if (f.mat === 'plank') A.topPlanks(g, 0, w, 2 * DZ, r);
    else if (f.mat === 'plaza') A.topPlaza(g, 0, w, 2 * DZ, r);
    else if (f.mat === 'rock') A.topPaving(g, 0, w, 2 * DZ, r, '#4a5262');
    else A.topPaving(g, 0, w, 2 * DZ, r, f.wet ? '#8a948e' : '#9aa0aa');
    // Moss in the joints at the back, the front lip lit.
    g.fillStyle = 'rgba(255,255,255,.22)';
    g.fillRect(0, 2 * DZ - 1.6, w, 1.6);
    cv.box = [f.X0, 0, w, 2 * DZ];
    c = { c: cv, x: f.X0 + w / 2 };
    CACHE.set(k, c);
  }
  c.used = FRAME;
  return c.c;
}

// ---------- The sky ----------
const skyStrip = () =>
  sprite('basinsky', [0, 0, 4, 1600], (g) => {
    const f = g.createLinearGradient(0, 0, 0, 1600);
    f.addColorStop(0, '#081226');
    f.addColorStop(0.45, '#16284a');
    f.addColorStop(0.75, '#2a4068');
    f.addColorStop(1, '#3a5278');
    g.fillStyle = f;
    g.fillRect(0, 0, 4, 1600);
  });
const MOON_R = 46;
const moonSprite = () =>
  sprite('basinmoon', [-MOON_R - 30, -MOON_R - 30, MOON_R * 2 + 60, MOON_R * 2 + 60], (g) => {
    for (let k = 5; k >= 1; k--) {
      g.fillStyle = `rgba(250,244,220,${(0.03 * k).toFixed(3)})`;
      g.beginPath();
      g.arc(0, 0, MOON_R + 30 - k * 5, 0, TAU);
      g.fill();
    }
    ell(g, '#fffaea', 0, 0, MOON_R, MOON_R);
    ell(g, 'rgba(200,196,176,.5)', -12, -8, 14, 11);
    ell(g, 'rgba(200,196,176,.4)', 14, 12, 10, 8);
    ell(g, 'rgba(200,196,176,.35)', 8, -18, 6, 5);
  });
// Where the moon hangs (art.js townMoon's: the roofs' teases cross it).
export const basinMoon = (view) => ({ x: view.l + view.w * 0.74 - (view.l + 320) * 0.025, y: view.t + 86, r: MOON_R });

// ---------- Live: lanterns, townsfolk, falls, water ----------
const lanternSprite = (col) =>
  sprite(`blant${col}`, [-14, -20, 28, 40], (g) => {
    ell(g, col, 0, 0, 10, 14);
    ell(g, 'rgba(255,224,170,.55)', -3, -2, 4, 9);
    for (let k = -8; k <= 8; k += 4) rect(g, 'rgba(0,0,0,.22)', -10, k, 20, 1);
    rect(g, '#141414', -6, -16, 12, 4);
    rect(g, '#141414', -6, 12, 12, 4);
  });
function drawLantern(g, l, now) {
  const a = Math.sin(now / 1300 + l.ph) * 0.07 + Math.sin(now / 470 + l.ph * 2) * 0.02;
  const top = l.y + BY - 14 * l.s - l.hang;
  g.save();
  g.translate(l.x + BX, top);
  g.rotate(a);
  line(g, '#141414', 1.6, [[0, 0], [0, l.hang]]);
  g.translate(0, l.hang + 14 * l.s);
  g.scale(l.s, l.s);
  stamp(g, lanternSprite(l.col));
  g.restore();
}
function drawFolk(g, p, now) {
  const fr = Math.floor((now + p.ph) / 700) % 2;
  stamp(g, folkSprite(p.k, fr, p.f, p.pose), p.x + BX, p.y + BY);
}
function drawFalls(g, now, l, r) {
  // The big fall off the headland: streaks running down its face, spray at its foot.
  const x0 = 4135 + BX;
  if (x0 > l - 200 && x0 < r + 200) {
    for (let i = 0; i < 22; i++) {
      const u = ((now / 900 + i * 0.137) % 1 + 1) % 1;
      const fx = x0 + 8 + ((i * 47) % 140);
      const y = -700 + BY + u * (W + 700);
      rect(g, 'rgba(245,250,252,.55)', fx, y, 2, 40);
    }
    for (let i = 0; i < 14; i++) {
      const u = ((now / 1400 + i * 0.21) % 1 + 1) % 1;
      glow(g, '230,240,246', x0 + 75 + Math.sin(i * 2.1) * 90 * u, WY - 10 - u * 40, 30 + u * 30, 0.35 * (1 - u));
    }
  }
}

// ---------- The light (the War Room's way) ----------
// Baked once over the whole town: a cool moonlit base, darker where the light can't reach (the bays, the decks' undersides, the cave),
// warm pools at every lamp, window and door; multiplied over everything and everyone. Low resolution: it's all soft.
const LK = 0.25;
const LBOX = [BX - 4700, BY - 1300, 9400, 2100];
let LM = null;
let LA = null;
function bakeLight() {
  LM = canvas(LBOX[2] * LK, LBOX[3] * LK);
  LA = canvas(LBOX[2] * LK, LBOX[3] * LK);
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-LBOX[0], -LBOX[1]);
  }
  m.fillStyle = 'rgb(150,160,204)';
  m.fillRect(LBOX[0], LBOX[1], LBOX[2], LBOX[3]);
  // The sky keeps its own light.
  m.fillStyle = (() => {
    const f = m.createLinearGradient(0, LBOX[1], 0, BY - 200);
    f.addColorStop(0, 'rgba(200,210,236,1)');
    f.addColorStop(1, 'rgba(200,210,236,0)');
    return f;
  })();
  m.fillRect(LBOX[0], LBOX[1], LBOX[2], 1100);
  // Shade: under the decks and in the bays and the cave, below the quay's top, in the gully.
  m.fillStyle = 'rgba(40,46,80,.35)';
  for (const f of FL) if (f.mat === 'plank' && f.foot === W) m.fillRect(f.X0, f.Y + 14, f.X1 - f.X0, WY - f.Y - 14);
  m.fillRect(BX + 1360, BY + 276, 800, 210);
  m.fillRect(BX + 2410, BY - 46, 440, 540);
  m.fillRect(BX - 3930, BY + 80, 560, 400);
  // (Each wall's own shade, under its lip and down to its foot, is painted with it: paintFront.)
  m.globalCompositeOperation = 'lighter';
  a.globalCompositeOperation = 'lighter';
  for (const [x, y, rr, k, kind] of LIGHTS) {
    const X = x + BX;
    const Y = y + BY;
    const warm = kind === 'r' ? '200,90,40' : kind === 'c' ? '110,76,64' : '170,120,60';
    glow(m, warm, X, Y + rr * 0.3, rr * 2.2, 0.55 * k, rr * 1.6);
    glow(m, '255,220,170', X, Y, rr * 0.6, 0.6 * k);
    glow(a, kind === 'r' ? '255,120,70' : kind === 'c' ? '250,180,160' : '255,190,110', X, Y, rr * 1.2, 0.16 * k);
  }
  // The keep and the shrine glow wider.
  glow(a, '255,200,130', BX + 3900, BY - 900, 520, 0.07);
  glow(a, '255,200,120', BX + 1760, BY + 420, 420, 0.22);
  m.globalCompositeOperation = 'source-over';
  a.globalCompositeOperation = 'source-over';
}

// ---------- Drawing ----------
let BUILT = false;
function ensure() {
  if (BUILT) return;
  BUILT = true;
  build();
  buildFar();
  buildBack();
  ITEMS.forEach((it, i) => {
    it.i = i;
    it.X = it.box[0] + BX;
    it.Y = it.box[1] + BY;
  });
  // Each townsperson just after the floor they stand on (a balcony's is later than its house).
  for (const p of FOLK) {
    const f = FL.find((o) => !o.ramp && o.y === p.y && p.x >= o.x0 && p.x <= o.x1);
    p.key = (f ? f.key : p.y) + 0.6;
  }
}
// Everything behind the fighters, in world units: `seen` what the camera shows.
export function drawBasinBack(g, road, seen, now) {
  ensure();
  FRAME++;
  SHARP = g.getTransform().a || 1;
  const L = seen.l;
  const Rr = seen.l + seen.w;
  const cx = L + seen.w / 2;
  // Nothing of the town shows left of its cliff (the Mech Bay is there).
  if (Rr < BX - 4700) return;
  // The sky, then the moon.
  const cy = seen.t + seen.h / 2;
  const skyTop = cy * (1 - 0.12) - 1100;
  g.drawImage(skyStrip(), 0, 0, 4, 1600, L - 20, skyTop, seen.w + 40, 1600);
  if (seen.t < skyTop) {
    g.fillStyle = '#081226';
    g.fillRect(L - 20, seen.t - 20, seen.w + 40, skyTop - seen.t + 21);
  }
  const m = basinMoon(seen);
  stamp(g, moonSprite(), m.x, m.y);
  drawLayer(g, seen, 'bfar', FAR, FPX, FPY, sharp(0.6), 'rgba(10,18,36,.28)');
  drawLayer(g, seen, 'bback', BACK, BP, BP, sharp(0.8), 'rgba(12,20,38,.62)');
  // The depth list: pictures, floors, lanterns and people, back to front.
  const q = sharp(1);
  const list = [];
  for (const it of ITEMS) if (it.X < Rr + 40 && it.X + it.box[2] > L - 40 && it.Y < seen.t + seen.h + 40 && it.Y + it.box[3] > seen.t - 40) list.push({ k: it.key, it });
  for (const f of FL) {
    const b = frontBox(f);
    if (b[0] < Rr + 60 && b[0] + b[2] > L - 60 && b[1] < seen.t + seen.h + 40 && b[1] + b[3] > seen.t - 40) list.push({ k: f.key, f });
  }
  for (const l of LANTERNS) if (l.x + BX > L - 40 && l.x + BX < Rr + 40) list.push({ k: l.key + 0.01, l });
  for (const p of FOLK) if (p.x + BX > L - 60 && p.x + BX < Rr + 60) list.push({ k: p.key, p });
  list.sort((a, b) => a.k - b.k || (a.it?.i ?? 0) - (b.it?.i ?? 0));
  for (const e of list) {
    if (e.it) {
      const it = e.it;
      const ent = baked(`bi${it.i}`, [it.X, it.Y, it.box[2], it.box[3]], (gg) => {
        gg.translate(BX, BY);
        it.paint(gg);
      }, it.water ? sharp(0.7) : q);
      put(g, ent);
    } else if (e.f) drawFloor(g, e.f, cx, q);
    else if (e.l) drawLantern(g, e.l, now);
    else if (e.p) drawFolk(g, e.p, now);
  }
  drawFalls(g, now, L, Rr);
  // The water's glints along the basin, near the camera.
  waterGlints(g, L, seen.w, now, () => WY, 0.5, 'rgba(220,236,240,.9)', 1.2);
  evict(cx);
}
// Over everything (client.js), in world units: the light map multiplied, warm light added, petals and leaves.
export function drawBasinOver(g, eye, now) {
  if (!BUILT) return;
  if (eye.l + eye.w < BX - 4700) return;
  if (!LM) bakeLight();
  const sx = (eye.l - LBOX[0]) * LK;
  const sy = (eye.t - LBOX[1]) * LK;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LM, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(LA, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  // The moon's haze.
  const m = basinMoon(eye);
  glow(g, '200,210,240', m.x, m.y, 220, 0.1);
  g.globalCompositeOperation = 'source-over';
  // Cherry petals at the dark end, ginkgo leaves over the plaza, drifting down.
  for (const [cx0, cy0, wd, col, n] of [[3960, 0, 600, '#f0b4aa', 26], [-300, -80, 560, '#e8c058', 18]]) {
    const X = cx0 + BX;
    if (X < eye.l - 400 || X > eye.l + eye.w + 400) continue;
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const u = ((now / (9000 + i * 300) + i * 0.173) % 1 + 1) % 1;
      const x = X - wd / 2 + ((i * 97) % wd) + Math.sin(now / 900 + i) * 30 - u * 120;
      const y = cy0 + BY + u * 300;
      g.globalAlpha = Math.min(1, (1 - u) * 3) * 0.85;
      g.save();
      g.translate(x, y);
      g.rotate(now / 600 + i);
      g.fillRect(-2.4, -1.2, 4.8, 2.4);
      g.restore();
    }
    g.globalAlpha = 1;
  }
}
