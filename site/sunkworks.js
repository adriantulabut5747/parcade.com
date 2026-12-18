// Area 11's set pieces, rebuilt Nov 29 (Adrian: the hole the water comes out of was bad and unreal; the smith's station boring and cheap,
// add tons with good animation; the way past him all brick, entertaining, and looking like it goes on so nobody expects the fight):
// the outfall (a cast-iron pipe with a flap valve; its bell gone Dec 6), the smithy (a water wheel driving a trip
// hammer and a line shaft, a grindstone, a crucible pouring ingots, bellows, the cat and the toad) and the way on past Rods' rock (a lit
// stair going up, a crane, a cart, rats, lanterns running off). Drawing only, everything off `now`; sunkart.js calls it. Every shape,
// number and beat mine, unseen.
import { sprite, stamp } from './heroes.js';
import { clamp01, glow, hgrad, light, mix, seeded, vgrad } from './paint.js';
import { DZ, onPlane, yAt } from './depth.js';
import { CAVE_MOSS, cushion } from './mossart.js';
import { JUNGLE as J } from './rootwater.js';
import { smithBody } from './smith.js';
import { brickWall } from './sunkart.js';
import { FLOORS, SMITH, SURGE, WATER_Y } from './sunkmap.js';
import { playAt } from './audio.js';
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const { ell, seg, fillPts, curve } = J;
const TAU = Math.PI * 2;
const INK = '#0d0b09';
const IRON = '#2c2925';
const IRON_LIT = 'rgba(255,226,190,.28)';
const WOOD = '#5c4430';
const WOOD_DARK = '#33251a';
const STONE = '#b4aa94';
const STONE_DARK = '#6c6454';

const disc = (g, col, x, y, r, ry = r) => {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, 0, TAU);
  g.fill();
};
const ring = (g, col, w, x, y, r, ry = r, a0 = 0, a1 = TAU) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  g.ellipse(x, y, r, ry, 0, a0, a1);
  g.stroke();
};
// A squared timber or bar from a to b: ink edge, body, lit top.
function bar(g, col, w, x0, y0, x1, y1) {
  seg(g, INK, w + 2, [[x0, y0], [x1, y1]]);
  seg(g, col, w, [[x0, y0], [x1, y1]]);
  seg(g, 'rgba(255,222,178,.2)', Math.max(0.8, w * 0.2), [[x0, y0 - w * 0.28], [x1, y1 - w * 0.28]]);
}
const chain = (g, x0, y0, x1, y1) => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    ring(g, '#4c463d', 1.4, mix(x0, x1, t), mix(y0, y1, t), i % 2 ? 1 : 2.4, 3.4);
  }
};
const crateSprite = () =>
  sprite('skw-crate', [-17, -32, 34, 34], (g) => {
    fillPts(g, INK, [[-16, 1], [-16, -31], [16, -31], [16, 1]]);
    fillPts(g, hgrad(g, -15, 15, [[0, WOOD_DARK], [0.6, '#76583a'], [1, '#5c442e']]), [[-15, 0], [-15, -30], [15, -30], [15, 0]]);
    for (const y of [-20, -10]) seg(g, 'rgba(20,12,6,.6)', 1, [[-15, y], [15, y]]);
    bar(g, WOOD, 3.4, -14, -28, 14, -2);
    for (const x of [-13, 13]) bar(g, WOOD, 3.6, x, -29, x, -1);
    seg(g, 'rgba(255,224,180,.35)', 1, [[-15, -29.5], [15, -29.5]]);
  });
const barrelSprite = () =>
  sprite('skw-barrel', [-17, -42, 34, 44], (g) => {
    const body = () => {
      g.beginPath();
      g.moveTo(-12, 0);
      g.quadraticCurveTo(-17, -20, -12, -40);
      g.lineTo(12, -40);
      g.quadraticCurveTo(17, -20, 12, 0);
      g.closePath();
    };
    g.fillStyle = hgrad(g, -15, 15, [[0, '#2a1d12'], [0.62, '#7a5636'], [1, '#43301e']]);
    body();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    for (const x of [-8, -3, 3, 8]) curve(g, 'rgba(18,10,4,.55)', 0.9, x, -40, x * 1.4, -20, x, 0);
    for (const y of [-34, -8]) curve(g, '#25221e', 3.4, -13.5, y, 0, y + 2.5, 13.5, y);
    disc(g, '#8a6a45', 0, -40, 12, 2.6);
    ring(g, INK, 1, 0, -40, 12, 2.6);
  });
const sackSprite = () =>
  sprite('skw-sack', [-16, -28, 32, 30], (g) => {
    g.fillStyle = hgrad(g, -14, 14, [[0, '#4a3e2a'], [0.65, '#a08a60'], [1, '#6e5e40']]);
    g.beginPath();
    g.moveTo(-14, 0);
    g.bezierCurveTo(-16, -16, -8, -18, -4, -21);
    g.lineTo(-7, -27);
    g.lineTo(6, -26);
    g.lineTo(3, -21);
    g.bezierCurveTo(12, -17, 16, -10, 14, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.stroke();
    seg(g, '#3a2c18', 2, [[-5, -20.5], [4, -21]]);
  });
const lampBulb = () =>
  sprite('skw-lamp', [-7, -2, 14, 22], (g) => {
    seg(g, INK, 1.2, [[0, -2], [0, 4]]);
    fillPts(g, IRON, [[-6, 7], [0, 2], [6, 7]]);
    fillPts(g, '#ffd88a', [[-4.4, 7], [4.4, 7], [3.4, 17], [-3.4, 17]]);
    for (const x of [-4.4, 0, 4.4]) seg(g, IRON, 0.9, [[x, 7], [x * 0.78, 17]]);
    fillPts(g, IRON, [[-5, 17], [5, 17], [2, 20], [-2, 20]]);
    disc(g, '#fff6d8', 0, 12, 1.4, 3);
  });
// A lantern swinging from (x, y) on its own beat.
function swingLamp(g, x, y, now, k = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(now / 900 + x * 0.07) * 0.09);
  if (k !== 1) g.scale(k, k);
  stamp(g, lampBulb());
  light(g, '255,170,80', 0, 12, 22, 0.3);
  g.restore();
}
const pulley = (r) =>
  sprite(`skw-pulley${r}`, [-r - 2, -r - 2, 2 * r + 4, 2 * r + 4], (g) => {
    disc(g, INK, 0, 0, r + 1);
    disc(g, '#5a5248', 0, 0, r);
    disc(g, '#1c1916', 0, 0, r * 0.68);
    for (let i = 0; i < 4; i++) seg(g, '#6e655a', 2.2, [[0, 0], [Math.cos((i * TAU) / 4) * r * 0.8, Math.sin((i * TAU) / 4) * r * 0.8]]);
    disc(g, '#8a7f6e', 0, 0, r * 0.22);
  });
function spin(g, c, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  stamp(g, c);
  g.restore();
}
// A leather belt round two pulleys, its stitching running.
function belt(g, x0, y0, r0, x1, y1, r1, now) {
  g.lineCap = 'butt';
  for (const d of [-1, 1]) {
    const a = [x0 + d * r0, y0];
    const b = [x1 + d * r1, y1];
    seg(g, '#24180e', 3, [a, b]);
    g.setLineDash([4, 9]);
    g.lineDashOffset = (d * now) / 22;
    seg(g, '#8a6a45', 1.2, [a, b]);
    g.setLineDash([]);
  }
}
// Sparks thrown from (x, y): n of them, each living its own fraction of `life`, heading from `a0` to `a1`, falling as they go.
function sparks(g, x, y, now, n, life, a0, a1, far, seed) {
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.lineWidth = 1.3;
  for (let i = 0; i < n; i++) {
    const t = now / life + i / n;
    const k = t % 1;
    const r = seeded((Math.floor(t) % 997) * 61 + i * 7 + seed + 1);
    const a = mix(a0, a1, r());
    const d = far * (0.4 + r() * 0.6);
    const px = x + Math.cos(a) * d * k;
    const py = y + Math.sin(a) * d * k + k * k * 34;
    g.strokeStyle = `rgba(255,${Math.round(225 - k * 120)},${Math.round(120 - k * 80)},${(1 - k).toFixed(2)})`;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px - Math.cos(a) * 5 * (1 - k * 0.5), py - Math.sin(a) * 5 * (1 - k * 0.5) - k * 3);
    g.stroke();
  }
  g.globalCompositeOperation = op;
}
// Soft puffs rising off (x, y).
function steam(g, x, y, now, n, life, rise, size, a, col = '220,226,216') {
  for (let i = 0; i < n; i++) {
    const k = (now / life + i / n) % 1;
    glow(g, col, x + Math.sin(k * 5 + i * 2) * 6 + k * 8, y - k * rise, size * (0.4 + k), a * Math.sin(Math.PI * k));
  }
}

// ========== The outfall: where the surge comes from ==========
// Nov 29, third pass (Adrian: no portal in the back wall; the pipe on the raised walkway's right end, flat, pointing right): a heavy
// cast-iron outfall pipe out of the walkway's brick end, set in a collar of dressed stone, two flanges and their bolts, a strap holding
// it back to the brick, rust weeping off it, slime down the brick under it, a hinged flap over its mouth. The bell on its post on the
// walkway above clangs first, the flap rattles, then it swings up and the water bursts out and runs off down the low walkway as the waves.
// On the play line, like everything you stand among. Every shape mine, unseen.
const OX = SURGE.x0; // the walkway's end
const PY = 395; // the pipe's middle: low, its collar clear of the walkway's coping (Dec 6, Adrian)
const PR = 16; // its radius (24 until Dec 6: smaller, Adrian)
// Dec 4 (Adrian: the pipe wasn't joined to a wall): a brick pier at the walkway's end. Dec 6 (Adrian): the pier and its bell gone, the
// pipe comes straight out of the raised walkway's end; ragged quoins down that end so the step isn't a ruled line (mine).
const PIER = { x1: OX + 4, top: 340 }; // quoins start under the walkway's coping
const MOUTH = PIER.x1 + 34; // its mouth
const outfallArt = () =>
  sprite('skw-outpipe4', [OX - 30, PIER.top - 10, 124, 440 - PIER.top], (g) => {
    const { x1, top } = PIER;
    const PX = x1 - 9; // where the collar stands, proud of the walkway's end
    // A contact shade on the low walkway at the step's foot, then the quoins down the walkway's end.
    fillPts(g, 'rgba(8,5,3,.45)', [[x1 - 8, 424], [x1 - 2, 414], [x1 + 8, 414], [x1 + 18, 424]]);
    const qr = seeded(8704);
    for (let y = top + 9, i = 0; y < 418; i++) {
      const h = 9 + qr() * 4;
      for (const [ex, d] of [[x1, -1]]) {
        const w = (i + (d > 0 ? 0 : 1)) % 2 ? 11 : 6.5;
        const pts = [[ex, y + 0.6], [ex + d * w, y + 0.6 + qr()], [ex + d * (w + qr()), y + h - 0.6], [ex, y + h - 0.6]];
        fillPts(g, INK, pts.map(([px, py]) => [px - d * 0.8, py]));
        fillPts(g, d > 0 ? '#8e8571' : '#6f6756', pts);
        seg(g, 'rgba(255,240,214,.28)', 0.8, [[ex, y + 1.2], [ex + d * w, y + 1.4]]);
      }
      y += h;
    }
    // Slime and rust down the walkway's end under the pipe, where the water's run off its lip for years.
    fillPts(g, vgrad(g, PY + 10, 421, [[0, 'rgba(70,94,38,.75)'], [1, 'rgba(70,94,38,.1)']]), [[PX - 12, PY + 12], [x1, PY + 12], [x1, 420], [PX - 8, 420]]);
    // The stone collar round it where it leaves the pier: a band of dressed blocks standing proud of the face.
    const OXC = PX;
    for (const [y0, y1, k] of [[PY - PR - 7, PY - PR / 2, 0.2], [PY - PR / 2, PY + PR / 2, 0.5], [PY + PR / 2, PY + PR + 7, 0.1]]) {
      fillPts(g, INK, [[OXC - 2, y0 - 1], [OXC + 9, y0 - 1 + (y0 < PY ? 3 : 0)], [OXC + 9, y1 + 1 - (y1 > PY ? 3 : 0)], [OXC - 2, y1 + 1]]);
      fillPts(g, hgrad(g, OXC - 1, OXC + 8, [[0, '#8a826e'], [0.5, k > 0.3 ? '#c7bea6' : '#a89f88'], [1, '#6c6454']]), [[OXC - 1, y0], [OXC + 8, y0 + (y0 < PY ? 3 : 0)], [OXC + 8, y1 - (y1 > PY ? 3 : 0)], [OXC - 1, y1]]);
      seg(g, 'rgba(255,246,220,.35)', 0.9, [[OXC, y0 + 0.8], [OXC + 7, y0 + 0.8 + (y0 < PY ? 3 : 0)]]);
    }
    cushion(g, [[OXC - 1, PY - PR - 7], [OXC + 4, PY - PR - 8], [OXC + 9, PY - PR - 5]], 8701, CAVE_MOSS, 0.7);
    {
      const OX = OXC; // the pipe runs from the collar
    // The pipe: round light from above, a dark belly.
    const tube = vgrad(g, PY - PR, PY + PR, [[0, '#24211d'], [0.18, '#7d7466'], [0.34, '#a39885'], [0.55, '#5a5347'], [1, '#141210']]);
    fillPts(g, INK, [[OX + 6, PY - PR - 1], [MOUTH, PY - PR - 1], [MOUTH, PY + PR + 1], [OX + 6, PY + PR + 1]]);
    g.fillStyle = tube;
    g.fillRect(OX + 7, PY - PR, MOUTH - OX - 7, 2 * PR);
    // Rust: a bloom over its top, streaks weeping down its side.
    const r = seeded(8702);
    for (let i = 0; i < 22; i++) disc(g, 'rgba(150,78,34,.5)', OX + 10 + r() * (MOUTH - OX - 14), PY - PR + 3 + r() * PR * 1.4, 1.4 + r() * 2.2, 0.9 + r() * 1.2);
    for (let i = 0; i < 4; i++) {
      const x = OX + 12 + i * 7 + r() * 3;
      g.fillStyle = vgrad(g, PY, PY + PR + 14, [[0, 'rgba(150,78,34,.55)'], [1, 'rgba(150,78,34,0)']]);
      g.fillRect(x, PY, 1.6, PR + 12 + r() * 6);
    }
    // The strap holding it back to the brick.
    bar(g, IRON, 3.2, OX + 18, PY - PR - 1, OX + 18, PY + PR + 1);
    bar(g, IRON, 2.6, OX + 18, PY + PR, OX + 2, PY + PR + 12);
    disc(g, '#8a7f6e', OX + 2, PY + PR + 12, 1.8);
    // Two flanges and their bolts, the outer one at the mouth.
    for (const fx of [OX + 10, MOUTH - 3]) {
      fillPts(g, INK, [[fx - 4.4, PY - PR - 5], [fx + 4.4, PY - PR - 5], [fx + 4.4, PY + PR + 5], [fx - 4.4, PY + PR + 5]]);
      g.fillStyle = vgrad(g, PY - PR - 4, PY + PR + 4, [[0, '#3a352e'], [0.25, '#b0a590'], [0.55, '#6a6152'], [1, '#191613']]);
      g.fillRect(fx - 3.4, PY - PR - 4, 6.8, 2 * PR + 8);
      for (const by of [-PR + 1, -PR / 3, PR / 3, PR - 1]) {
        disc(g, '#1c1916', fx + 0.6, PY + by + 0.8, 1.9);
        disc(g, '#c0b49a', fx, PY + by, 1.3);
      }
    }
    // The mouth seen a little from the side: an iron lip, black inside, water standing in its bottom.
    disc(g, INK, MOUTH + 1, PY, 7.6, PR + 4);
    disc(g, '#8a8070', MOUTH + 1, PY, 6.4, PR + 2.8);
    disc(g, '#050403', MOUTH + 2, PY + 0.5, 4.6, PR - 1);
    disc(g, 'rgba(90,130,104,.7)', MOUTH + 2.4, PY + PR - 6, 3, 4);
    }
  });
// The flap: an iron disc hung from a hinge over the mouth; drawn from the hinge at (0, 0), hanging down over the mouth.
const flapSprite = () =>
  sprite('skw-flap3', [-8, -4, 16, 2 * PR + 12], (g) => {
    for (const x of [-2.6, 2.6]) bar(g, IRON, 2.2, x, 0, x, 7);
    disc(g, INK, 0, PR + 4, 7, PR + 3);
    disc(g, '#5a5145', 0.3, PR + 4, 6, PR + 2);
    ring(g, '#968a74', 1.2, 0.3, PR + 4, 3.8, PR - 4);
    for (let i = 0; i < 8; i++) disc(g, '#b4a890', 0.3 + Math.cos((i * TAU) / 8) * 4.8, PR + 4 + Math.sin((i * TAU) / 8) * (PR - 1), 0.9);
    seg(g, 'rgba(150,78,34,.7)', 1.8, [[-1.6, PR + 8], [-0.8, 2 * PR + 2]]);
    disc(g, IRON, 0, 0, 2.6);
  });

// The low walkways' gaps the waves cross (Dec 6, Adrian: "water should fall (some of em) to add realism").
const SURGE_GAPS = FLOORS.filter(([x0, x1, y]) => y === SURGE.y && x1 > SURGE.x0 && x0 < SURGE.x1)
  .sort((a, b) => a[0] - b[0])
  .flatMap((f, i, list) => (list[i + 1] && list[i + 1][0] > f[1] ? [[f[1], list[i + 1][0]]] : []));
// Part of a wave pouring off a walkway's end into a gap as it goes over: a sheet thrown on by the wave's run, falling to the channel,
// white where it lands; still running off the lip a moment after the wave has gone on.
function drawSpill(g, front, back, now) {
  const S = SURGE;
  for (const [a, b] of SURGE_GAPS) {
    if (front < a || back > b + 140) continue;
    const k = back > b ? 1 - (back - b) / 140 : 1;
    const x1 = Math.min(b, front - 8);
    if (x1 <= a + 2) continue;
    const fall = WATER_Y + 6 - S.y;
    // The sheet: columns off the lip, each thrown further on the further back in the wave it left from, bending down as it falls.
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x0 = mix(a, x1, u * 0.85);
      const w = (5 + (1 - u) * 5) * k;
      // Never past the far walkway's end: it falls inside the gap.
      const throwX = Math.min((8 + u * 26) * k, b - 3 - w * 0.7 - x0);
      g.fillStyle = `rgba(${i % 2 ? '58,98,74' : '96,140,108'},${(0.75 * k).toFixed(3)})`;
      g.beginPath();
      g.moveTo(x0 - w / 2, S.y);
      g.quadraticCurveTo(x0 + throwX * 0.9, S.y + fall * 0.2, x0 + throwX - w * 0.3, S.y + fall);
      g.lineTo(x0 + throwX + w * 0.7, S.y + fall);
      g.quadraticCurveTo(x0 + throwX * 0.9 + w, S.y + fall * 0.2, x0 + w / 2, S.y);
      g.closePath();
      g.fill();
    }
    // Light streaks running down it.
    g.strokeStyle = `rgba(214,236,214,${(0.5 * k).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const x0 = mix(a + 4, x1 - 4, i / 4);
      const t = (now / 260 + i * 0.37) % 1;
      const y = S.y + t * fall;
      g.moveTo(Math.min(b - 4, x0 + t * t * 22 * k), y);
      g.lineTo(Math.min(b - 4, x0 + (t + 0.12) * (t + 0.12) * 22 * k), y + 14);
    }
    g.stroke();
    // Where it lands: foam and spray kicked up.
    g.fillStyle = `rgba(226,240,224,${(0.7 * k).toFixed(3)})`;
    g.beginPath();
    g.ellipse((a + b) / 2, WATER_Y + 6, (b - a) / 2 + 6, 3.5, 0, 0, TAU);
    g.fill();
    for (let n = 0; n < 10; n++) {
      const t = (now / 300 + n * 0.1) % 1;
      g.globalAlpha = k * (1 - t);
      g.beginPath();
      g.arc(mix(a, x1, (n * 0.37) % 1) + 12 + (n % 2 ? 1 : -1) * t * 12, WATER_Y + 4 - Math.sin(t * Math.PI) * (6 + (n % 3) * 6), 1 + (n % 3) * 0.5, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}

function drawWave(g, front, now) {
  const S = SURGE;
  const back = Math.max(MOUTH + 30, front - 300);
  if (front <= back) return;
  drawSpill(g, front, back, now);
  // Lower for every gap it has poured into.
  const top = S.y - S.h * (1 - 0.14 * SURGE_GAPS.filter(([a, b]) => front > b + 40).length);
  const len = front - back;
  // The body of it, then a paler belly, then the light along its back.
  for (const [col, lift, run] of [['rgba(30,58,46,.94)', 0, 1], ['rgba(62,104,78,.9)', 9, 0.82], ['rgba(126,166,126,.7)', 17, 0.55]]) {
    const b = front - len * run;
    const t = top + lift;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(b, S.y + 5);
    g.bezierCurveTo(mix(b, front, 0.4), S.y - 6 + Math.sin(now / 90 + lift) * 3, front - 70, t + 6, front - 30, t);
    g.bezierCurveTo(front - 6, t - 5, front + 12, t + 8, front + 4, t + 20);
    g.bezierCurveTo(front - 4, t + 14, front - 14, t + 17, front - 10, t + 26);
    g.quadraticCurveTo(front + 12 - lift * 0.4, S.y - 8, front + 14 - lift, S.y + 5);
    g.closePath();
    g.fill();
  }
  // Streaks of foam dragged back along it.
  g.strokeStyle = 'rgba(214,236,214,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const x = front - 30 - ((now / 3 + i * 47) % Math.max(40, len - 30));
    const y = mix(top + 12, S.y - 4, i / 6);
    g.moveTo(x, y + 3);
    g.quadraticCurveTo(x + 12, y - 1, x + 26, y);
  }
  g.stroke();
  // The crest: thick broken foam curling over, and spray thrown on ahead.
  g.fillStyle = 'rgba(232,244,226,.95)';
  for (let n = 0; n < 18; n++) {
    const t = n / 17;
    g.beginPath();
    g.arc(mix(front - 66, front + 6, t) + Math.sin(now / 55 + n * 2) * 2, top + 3 + Math.abs(Math.sin(n * 1.7 + now / 80)) * 4 + (t > 0.78 ? (t - 0.78) * 76 : (1 - t) * 5), 1.6 + Math.abs(Math.sin(n * 3.1)) * 3.6, 0, TAU);
    g.fill();
  }
  for (let n = 0; n < 12; n++) {
    const k = (now / 330 + n * 0.083) % 1;
    g.globalAlpha = 1 - k;
    g.beginPath();
    g.arc(front + 2 + k * (20 + n * 3), top + 6 - Math.sin(k * Math.PI) * (8 + (n % 4) * 6) + k * k * 34, 1 + (n % 3) * 0.6, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(214,234,212,.6)';
  g.fillRect(back + len * 0.4, S.y + 1, len * 0.6, 2.4);
}

// The waves' sounds once each (Dec 6): one as each comes out of the pipe (two a set), a pour as each reaches a gap.
let outNear = 0;
const gapIn = SURGE_GAPS.map(() => 0);
export function drawOutfall(g, camp, now, vx = SURGE.x0) {
  const [spit = 0, ...fronts] = camp?.sk?.s ?? [];
  const at = (x, vol, k) => playAt(k, (x - vx) / 700, vol * clamp01(1 - Math.abs(x - vx) / 1100));
  const near = fronts.filter((f) => f - SURGE.x0 < 120).length;
  if (near > outNear) at(SURGE.x0 + 60, 0.6, 'surgewave');
  outNear = near;
  SURGE_GAPS.forEach(([a], i) => {
    const n = fronts.filter((f) => f >= a && f < a + 70).length;
    if (n > gapIn[i]) at(a, 0.5, 'spill');
    gapIn[i] = n;
  });
  const burst = fronts.some((f) => f - SURGE.x0 < 210);
  const warn = spit && !burst;
  stamp(g, outfallArt(), 0, 0);
  if (warn) {
    // Water spitting round the flap as the pipe fills.
    g.strokeStyle = 'rgba(190,224,196,.8)';
    g.lineWidth = 1.8;
    g.beginPath();
    for (let i = 0; i < 7; i++) {
      const k = (now / 240 + i / 7) % 1;
      const y0 = PY - 6 + (i % 4) * 6;
      g.moveTo(MOUTH + 6 + k * 26, y0 + k * k * 30);
      g.lineTo(MOUTH + 11 + k * 26, y0 + 2 + (k + 0.1) * (k + 0.1) * 30);
    }
    g.stroke();
  }
  if (burst) {
    // The jet: a thick rope of water out of the mouth, arcing down onto the low walkway, a crown of spray where it lands.
    const foot = SURGE.y + 2;
    for (const [col, a, b] of [['rgba(34,66,52,.95)', PR - 1, 76], ['rgba(98,144,110,.92)', PR - 6, 68], ['rgba(226,242,222,.88)', 6, 58]]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(MOUTH + 2, PY - a);
      g.quadraticCurveTo(MOUTH + 42, PY - a - 4 + Math.sin(now / 45) * 2, MOUTH + b, foot);
      g.lineTo(MOUTH + b - 34, foot);
      g.quadraticCurveTo(MOUTH + 18, PY + a + 2, MOUTH + 2, PY + a);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(232,244,226,.9)';
    for (let i = 0; i < 18; i++) {
      const k = (now / 260 + i / 18) % 1;
      const d = i % 2 ? 1 : -0.6;
      g.globalAlpha = 1 - k * 0.8;
      g.beginPath();
      g.arc(MOUTH + 54 + d * k * (14 + (i % 5) * 8), foot - Math.sin(k * Math.PI) * (10 + (i % 4) * 9), 1.4 + (i % 3), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  } else {
    // A slow drip off the lip, and the puddle it leaves.
    const k = (now % 1400) / 1400;
    disc(g, 'rgba(150,186,150,.8)', MOUTH + 4, PY + PR + 2 + k * k * (SURGE.y - PY - PR - 2), 1.3, 2.4);
    disc(g, 'rgba(120,160,130,.45)', MOUTH + 10, SURGE.y + 1, 26, 2.2);
    if (k < 0.4) ring(g, 'rgba(220,240,214,' + (0.6 - k).toFixed(2) + ')', 1, MOUTH + 4, SURGE.y + 1, 4 + k * 30, 1 + k * 4);
  }
  for (const front of fronts) drawWave(g, front, now);
  // The flap over the mouth: rattling as it spits, flung up on the burst.
  g.save();
  g.translate(MOUTH + 2, PY - PR - 4);
  g.rotate(burst ? -1.2 + Math.sin(now / 40) * 0.07 : warn ? -Math.abs(Math.sin(now / 55)) * 0.24 : 0);
  stamp(g, flapSprite());
  g.restore();
}

// ========== The smithy ==========
// Left to right: the weapons he has finished, the grindstone, the crucible over its moulds, the old smith at his anvil, the forge and
// its bellows, the water wheel, the trip hammer. A line shaft off the wheel runs the lot.
const F = SMITH.y;
const SX = SMITH.x;
const FX = SX + 70; // the forge's middle
const SHAFT = F - 196;
const GRIND = { x: 10012, y: F - 36 };
const CRANE = { post: 10112, top: F - 150, moulds: [10148, 10171, 10194] };
const WHEEL = { x: 10462, y: F - 62, r: 38 };
const HAMMER = { pivot: 10584, y: F - 44, head: 10518 };
// Dec 6: the launder's lip (right of the wheel's top: it turns clockwise), the supply pipe (down at `x` to `y`, its spout at `sx`), the
// race's tailrace arch, and the cam on the helve's tail past the pivot (it presses the tail down; the head goes up).
const LIP = 10478;
const PIPE = { x: 10584, y: F - 186, sx: 10566 };
const TAIL = { x: 10432 }; // clear of the bellows
const CAM_X = HAMMER.pivot + 18;

// ---- His armoury (Dec 4, Adrian: the rack, shield, helmet and grindstone looked cheap): every piece made as the real thing. Mine. ----
const STEEL = (g, x0, x1) => hgrad(g, x0, x1, [[0, '#5e625e'], [0.35, '#d8dbd2'], [0.55, '#9ca09a'], [1, '#4a4e4a']]);
// A sword stood point down: pommel at (x, top), a leather grip, a guard with curled quillons, the blade with its fuller and a lit edge.
function sword(g, x, top, len, o = {}) {
  const w = o.w ?? 2.6;
  const gy = top + 11;
  const tip = gy + len;
  const brass = o.iron ? '#8a8478' : '#c9a04a';
  // The blade.
  fillPts(g, INK, [[x - w - 1, gy], [x + w + 1, gy], [x + w * (o.broad ? 1.3 : 0.8) + 1, tip - 9], [x, tip + 1.4], [x - w - 1, tip - 7]]);
  fillPts(g, STEEL(g, x - w, x + w), [[x - w, gy + 1], [x + w, gy + 1], [x + w * (o.broad ? 1.3 : 0.8), tip - 9], [x, tip], [x - w, tip - 7]]);
  seg(g, 'rgba(40,44,42,.6)', 0.9, [[x, gy + 3], [x, gy + len * 0.68]]);
  seg(g, 'rgba(255,255,248,.75)', 0.6, [[x + w - 0.5, gy + 2], [x + w * 0.7, tip - 9]]);
  // The guard.
  bar(g, brass, 2.4, x - 7, gy - 0.6, x + 7, gy - 0.6);
  for (const d of [-1, 1]) {
    ring(g, INK, 1.8, x + d * 7.6, gy - 2, 1.6);
    ring(g, brass, 0.9, x + d * 7.6, gy - 2, 1.6);
  }
  // The grip, wrapped; the pommel.
  fillPts(g, INK, [[x - 2.1, gy - 1.4], [x - 1.8, top + 2.2], [x + 1.8, top + 2.2], [x + 2.1, gy - 1.4]]);
  fillPts(g, '#3a2414', [[x - 1.3, gy - 1.6], [x - 1.1, top + 2.8], [x + 1.1, top + 2.8], [x + 1.3, gy - 1.6]]);
  for (let y = top + 3.6; y < gy - 2; y += 1.7) seg(g, 'rgba(200,150,100,.45)', 0.5, [[x - 1.2, y + 0.8], [x + 1.2, y - 0.2]]);
  disc(g, INK, x, top + 1, 2.9);
  disc(g, brass, x, top + 1, 2.2);
  disc(g, 'rgba(255,248,214,.7)', x + 0.7, top + 0.3, 0.7);
}
// A broken cog: teeth all round but where a piece is gone, three spokes.
function cog(g, x, y, r, seed) {
  const gone = seeded(seed)() * TAU;
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10;
    if (Math.abs(((a - gone + TAU * 1.5) % TAU) - Math.PI) < 0.5) continue;
    const t = (k, d) => [x + Math.cos(a + k) * d, y + Math.sin(a + k) * d];
    fillPts(g, INK, [t(-0.2, r - 1), t(-0.13, r + 4.4), t(0.13, r + 4.4), t(0.2, r - 1)]);
    fillPts(g, '#6a5a46', [t(-0.17, r - 0.6), t(-0.11, r + 3.6), t(0.11, r + 3.6), t(0.17, r - 0.6)]);
  }
  g.strokeStyle = INK;
  g.lineWidth = 5.4;
  g.beginPath();
  g.arc(x, y, r, gone + 0.5, gone + TAU - 0.5);
  g.stroke();
  g.strokeStyle = '#6a5a46';
  g.lineWidth = 3.6;
  g.stroke();
  for (let i = 0; i < 3; i++) bar(g, '#5a4a38', 2.2, x, y, x + Math.cos(gone + 1.6 + (i * TAU) / 3) * r, y + Math.sin(gone + 1.6 + (i * TAU) / 3) * r);
  disc(g, INK, x, y, 3.2);
  disc(g, '#8a7a62', x, y, 2.2);
  seg(g, 'rgba(150,78,34,.6)', 2, [[x - r * 0.6, y + r * 0.3], [x - r * 0.2, y + r * 0.8]]);
}
function armoury(g) {
  // The cog leaning at the rack's foot, and a bent bar.
  cog(g, 9911, F - 11, 8, 41);
  curve(g, INK, 4.4, 9996, F - 1, 10004, F - 10, 10010, F - 1);
  curve(g, '#5e564a', 2.6, 9996, F - 1, 10004, F - 10, 10010, F - 1);
  // The spear behind the rack, leaning on the wall: ash shaft, a leaf blade, a brass collar.
  bar(g, '#7a5a38', 2.4, 9917, F - 1, 9913, F - 104);
  fillPts(g, INK, [[9913, F - 129], [9917.6, F - 113], [9913.4, F - 103], [9909, F - 113]]);
  fillPts(g, STEEL(g, 9910, 9917), [[9913, F - 127], [9916.6, F - 113], [9913.4, F - 104.6], [9910, F - 113]]);
  seg(g, 'rgba(40,44,42,.55)', 0.7, [[9913.2, F - 124], [9913.3, F - 107]]);
  bar(g, '#c9a04a', 3, 9913.6, F - 104, 9913.4, F - 99);
  // The rack: two posts on splayed feet, a notched top rail the hilts hang in, a tray the points stand in.
  for (const x of [9922, 9988]) {
    bar(g, WOOD, 5, x, F - 1, x, F - 60);
    bar(g, WOOD_DARK, 3.6, x - 7, F - 1, x + 7, F - 1);
    disc(g, '#c9a04a', x, F - 60, 2.4);
  }
  // The swords in it, each its own: a long sword, a broad falchion, a short blade, an iron-hilted one.
  // Every hilt sits over the rail, the points down in the tray.
  for (const [x, top, o] of [[9934, F - 63, {}], [9948, F - 60, { broad: true, w: 3.2 }], [9962, F - 61, { w: 2.8 }], [9976, F - 64, { iron: true, w: 2.4 }]]) sword(g, x, top, F - 8 - (top + 11), o);
  bar(g, WOOD_DARK, 4.6, 9918, F - 46, 9992, F - 46);
  for (const x of [9934, 9948, 9962, 9976]) fillPts(g, '#1a120a', [[x - 2.4, F - 48.6], [x + 2.4, F - 48.6], [x + 1.6, F - 45], [x - 1.6, F - 45]]);
  fillPts(g, INK, [[9919, F + 1], [9920, F - 9], [9990, F - 9], [9991, F + 1]]);
  fillPts(g, vgrad(g, F - 8, F, [[0, '#7a5a3a'], [1, '#3a2818']]), [[9920, F], [9921, F - 8], [9989, F - 8], [9990, F]]);
  seg(g, 'rgba(255,226,180,.35)', 1, [[9921, F - 7.6], [9989, F - 7.6]]);
  for (const x of [9938, 9972]) seg(g, '#25221e', 2.2, [[x, F - 8], [x, F]]);
  // The shield on the wall, hung from a peg by its strap: oak planks under black paint worn off at the edge, an iron rim and its
  // rivets, the gold laurel painted round, the boss.
  const SXH = 9954;
  const SY = F - 106;
  disc(g, '#2a2119', SXH, SY - 27, 2.2);
  curve(g, INK, 2.6, SXH, SY - 27, SXH - 6, SY - 22, SXH - 9, SY - 16);
  curve(g, '#4a2c18', 1.4, SXH, SY - 27, SXH - 6, SY - 22, SXH - 9, SY - 16);
  curve(g, INK, 2.6, SXH, SY - 27, SXH + 6, SY - 22, SXH + 9, SY - 16);
  curve(g, '#4a2c18', 1.4, SXH, SY - 27, SXH + 6, SY - 22, SXH + 9, SY - 16);
  ell(g, 'rgba(6,4,2,.45)', SXH + 3, SY + 4, 21, 20);
  disc(g, INK, SXH, SY, 21);
  g.save();
  g.beginPath();
  g.arc(SXH, SY, 19.6, 0, TAU);
  g.clip();
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i % 2 ? '#6a4a2e' : '#5c3e26';
    g.fillRect(SXH - 21 + i * 6.2, SY - 21, 6.2, 42);
  }
  disc(g, '#1f1c18', SXH, SY, 16.4);
  // Wood showing through where the paint's worn.
  const wr = seeded(4419);
  for (let i = 0; i < 9; i++) {
    const a = wr() * TAU;
    ell(g, 'rgba(106,74,46,.9)', SXH + Math.cos(a) * (14.6 + wr() * 1.4), SY + Math.sin(a) * (14.6 + wr() * 1.4), 1.6 + wr() * 2, 0.8 + wr(), a + Math.PI / 2);
  }
  for (let i = 1; i < 7; i++) seg(g, 'rgba(0,0,0,.35)', 0.6, [[SXH - 21 + i * 6.2, SY - 20], [SXH - 21 + i * 6.2, SY + 20]]);
  ell(g, 'rgba(255,240,210,.08)', SXH - 6, SY - 7, 8, 5, -0.5);
  g.restore();
  // The laurel: two boughs of leaves up from the foot, open at the top.
  for (const d of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + d * (0.28 + i * 0.36);
      const lx = SXH + Math.cos(a) * 11;
      const ly = SY + Math.sin(a) * 11;
      ell(g, '#1a1208', lx, ly, 2.8, 1.3, a + d * 0.9);
      ell(g, i % 2 ? '#c9a04a' : '#dcb45a', lx, ly, 2.3, 0.95, a + d * 0.9);
    }
  }
  ring(g, '#a8823a', 0.8, SXH, SY, 11, 11, Math.PI / 2 - 2.6, Math.PI / 2 + 2.6);
  ring(g, INK, 3.6, SXH, SY, 19);
  ring(g, '#6e6a62', 2.4, SXH, SY, 19);
  ring(g, 'rgba(255,248,226,.4)', 0.7, SXH, SY, 19.6, 19.6, -2.6, -1.0);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    disc(g, INK, SXH + Math.cos(a) * 19, SY + Math.sin(a) * 19, 1.2);
    disc(g, '#b4ab98', SXH + Math.cos(a) * 19 - 0.2, SY + Math.sin(a) * 19 - 0.2, 0.7);
  }
  disc(g, INK, SXH, SY, 6.6);
  g.fillStyle = (() => {
    const gr = g.createRadialGradient(SXH - 2, SY - 2, 0.5, SXH, SY, 6);
    gr.addColorStop(0, '#e6e2d6');
    gr.addColorStop(0.45, '#8a8678');
    gr.addColorStop(1, '#34322c');
    return gr;
  })();
  g.beginPath();
  g.arc(SXH, SY, 5.6, 0, TAU);
  g.fill();
  // The armour stand: a cross foot, a post, a shoulder bar; a breastplate on it with its ridge and gold edging, pauldrons, and the
  // crested helmet: a bowl with cheek guards and a T-slit, the brass crest holder, a brush of red horsehair.
  const AX = 10052;
  fillPts(g, 'rgba(6,4,2,.4)', [[AX - 16, F + 1], [AX + 16, F + 1], [AX + 12, F - 2], [AX - 12, F - 2]]);
  bar(g, WOOD_DARK, 4, AX - 13, F - 1.6, AX + 13, F - 1.6);
  fillPts(g, INK, [[AX - 5, F - 1], [AX - 4, F - 7], [AX + 4, F - 7], [AX + 5, F - 1]]);
  fillPts(g, '#5c4430', [[AX - 4, F - 1.6], [AX - 3.2, F - 6.4], [AX + 3.2, F - 6.4], [AX + 4, F - 1.6]]);
  bar(g, WOOD, 4, AX, F - 6, AX, F - 60);
  bar(g, WOOD, 3.6, AX - 12, F - 50, AX + 12, F - 50);
  const PL = [[AX - 10, F - 51], [AX - 4, F - 49], [AX, F - 47.4], [AX + 4, F - 49], [AX + 10, F - 51], [AX + 9, F - 40], [AX + 11, F - 30], [AX + 4, F - 26], [AX - 4, F - 26], [AX - 11, F - 30], [AX - 9, F - 40]];
  fillPts(g, INK, PL.map(([x, y]) => [x + (x > AX ? 1.1 : x < AX ? -1.1 : 0), y + (y > F - 40 ? 1 : -0.8)]));
  fillPts(g, STEEL(g, AX - 11, AX + 11), PL);
  seg(g, 'rgba(255,255,248,.6)', 0.9, [[AX + 0.4, F - 47], [AX + 0.4, F - 27]]);
  seg(g, 'rgba(30,32,30,.5)', 0.9, [[AX - 0.6, F - 47], [AX - 0.6, F - 27]]);
  curve(g, '#c9a04a', 1.4, AX - 9.6, F - 50.4, AX - 3, F - 47, AX, F - 46.6);
  curve(g, '#c9a04a', 1.4, AX + 9.6, F - 50.4, AX + 3, F - 47, AX, F - 46.6);
  seg(g, '#c9a04a', 1.2, [[AX - 10.4, F - 30], [AX - 4, F - 26.6], [AX + 4, F - 26.6], [AX + 10.4, F - 30]]);
  for (const [x, y] of [[AX - 7, F - 33], [AX + 7, F - 33], [AX - 7, F - 44], [AX + 7, F - 44]]) disc(g, '#e6e0cc', x, y, 0.7);
  for (const d of [-1, 1]) {
    fillPts(g, INK, [[AX + d * 7, F - 53], [AX + d * 14, F - 52], [AX + d * 16, F - 44], [AX + d * 11, F - 43]]);
    fillPts(g, STEEL(g, AX + Math.min(d * 7, d * 15), AX + Math.max(d * 7, d * 15)), [[AX + d * 7.6, F - 52.2], [AX + d * 13.6, F - 51.2], [AX + d * 15, F - 44.6], [AX + d * 11.2, F - 44]]);
    seg(g, '#c9a04a', 0.9, [[AX + d * 8, F - 49], [AX + d * 14.6, F - 47.6]]);
  }
  // The helmet.
  const HY = F - 62;
  g.fillStyle = INK;
  g.beginPath();
  g.arc(AX, HY, 11.6, Math.PI, 0);
  g.lineTo(AX + 11.6, HY + 6);
  g.lineTo(AX + 7.6, HY + 13.4);
  g.lineTo(AX + 3, HY + 12);
  g.lineTo(AX + 2.4, HY + 3);
  g.lineTo(AX - 2.4, HY + 3);
  g.lineTo(AX - 3, HY + 12);
  g.lineTo(AX - 7.6, HY + 13.4);
  g.lineTo(AX - 11.6, HY + 6);
  g.closePath();
  g.fill();
  g.fillStyle = hgrad(g, AX - 11, AX + 11, [[0, '#4a3a18'], [0.35, '#d9b45e'], [0.55, '#a8823a'], [1, '#5a4620']]);
  g.beginPath();
  g.arc(AX, HY, 10.4, Math.PI, 0);
  g.lineTo(AX + 10.4, HY + 5.6);
  g.lineTo(AX + 7, HY + 12);
  g.lineTo(AX + 3.8, HY + 11);
  g.lineTo(AX + 3.4, HY + 2);
  g.lineTo(AX - 3.4, HY + 2);
  g.lineTo(AX - 3.8, HY + 11);
  g.lineTo(AX - 7, HY + 12);
  g.lineTo(AX - 10.4, HY + 5.6);
  g.closePath();
  g.fill();
  // The T-slit, the brow band, a lit curve over the bowl.
  fillPts(g, '#120d06', [[AX - 8.4, HY - 0.6], [AX + 8.4, HY - 0.6], [AX + 8, HY + 2], [AX + 2.2, HY + 2.2], [AX + 1.8, HY + 10], [AX - 1.8, HY + 10], [AX - 2.2, HY + 2.2], [AX - 8, HY + 2]]);
  seg(g, '#e6c36a', 1, [[AX - 10, HY - 2.2], [AX + 10, HY - 2.2]]);
  ring(g, 'rgba(255,246,214,.55)', 1, AX, HY, 8.4, 8.4, -2.6, -1.4);
  // The crest: a brass holder, then the horsehair brush front to back, dark under, lit over.
  fillPts(g, INK, [[AX - 2.4, HY - 10.4], [AX - 1.6, HY - 15], [AX + 1.6, HY - 15], [AX + 2.4, HY - 10.4]]);
  fillPts(g, '#c9a04a', [[AX - 1.6, HY - 10.8], [AX - 1, HY - 14.4], [AX + 1, HY - 14.4], [AX + 1.6, HY - 10.8]]);
  g.fillStyle = '#4a1610';
  g.beginPath();
  g.moveTo(AX - 13, HY - 4);
  g.quadraticCurveTo(AX - 14, HY - 22, AX, HY - 25);
  g.quadraticCurveTo(AX + 14, HY - 22, AX + 14, HY - 9);
  g.quadraticCurveTo(AX + 8, HY - 15, AX, HY - 14.4);
  g.quadraticCurveTo(AX - 8, HY - 14, AX - 13, HY - 4);
  g.fill();
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const a = Math.PI * (1.05 + u * 0.95);
    curve(g, i % 3 === 0 ? '#c84a34' : i % 3 === 1 ? '#a8382a' : '#8a2a20', 1.5, AX + Math.cos(a) * 3, HY - 14, AX + Math.cos(a) * 9, HY - 14 + Math.sin(a) * 9, AX + Math.cos(a) * 13.4, HY - 12 + Math.sin(a) * 11.6);
  }
  curve(g, 'rgba(255,200,170,.5)', 0.8, AX - 8, HY - 19, AX, HY - 24, AX + 8, HY - 20);
  // The grindstone's A-frame behind the stone, and its trough: staves in iron bands.
  const GX = GRIND.x;
  for (const d of [-1, 1]) bar(g, WOOD, 4.4, GX + d * 27, F - 1, GX + d * 3, F - 40);
  bar(g, WOOD_DARK, 3.4, GX - 20, F - 11, GX + 20, F - 11);
  fillPts(g, INK, [[GX - 27, F + 1], [GX - 25, F - 21], [GX + 25, F - 21], [GX + 27, F + 1]]);
  fillPts(g, vgrad(g, F - 20, F, [[0, '#7a5a3a'], [1, '#2e2116']]), [[GX - 25.6, F], [GX - 23.8, F - 20], [GX + 23.8, F - 20], [GX + 25.6, F]]);
  for (let x = GX - 18; x < GX + 22; x += 7) seg(g, 'rgba(20,12,6,.55)', 0.9, [[x, F - 19], [x + 0.3, F]]);
  for (const y of [F - 16, F - 5]) bar(g, '#2a2622', 2, GX - 25, y, GX + 25, y);
  seg(g, 'rgba(255,226,180,.35)', 1, [[GX - 23.6, F - 19.6], [GX + 23.6, F - 19.6]]);
  // The drip can on its bracket over the stone.
  bar(g, IRON, 2, GX + 24, F - 1, GX + 24, F - 78);
  bar(g, IRON, 1.8, GX + 24, F - 76, GX + 6, F - 76);
  fillPts(g, INK, [[GX - 1, F - 77], [GX + 11, F - 77], [GX + 9.6, F - 67], [GX + 0.4, F - 67]]);
  fillPts(g, hgrad(g, GX, GX + 10, [[0, '#4a3a22'], [0.6, '#b08a4a'], [1, '#5a4626']]), [[GX, F - 76.2], [GX + 10, F - 76.2], [GX + 8.8, F - 67.8], [GX + 1.2, F - 67.8]]);
  seg(g, INK, 1.4, [[GX + 3, F - 67.4], [GX + 2, F - 64]]);
}

// Everything that never moves, behind all that does.
const shopArt = () =>
  sprite('skw-shop', [9900, F - 340, 700, 344], (g) => {
    // The line shaft, hung from the vault.
    for (const x of [9978, 10072, 10230, 10424, 10560]) {
      g.fillStyle = vgrad(g, F - 330, SHAFT, [[0, 'rgba(38,34,30,0)'], [0.45, '#262320'], [1, '#2f2b26']]);
      g.fillRect(x - 2.6, F - 330, 5.2, 134);
      fillPts(g, IRON, [[x - 8, SHAFT - 10], [x + 8, SHAFT - 10], [x + 5, SHAFT + 7], [x - 5, SHAFT + 7]]);
      seg(g, IRON_LIT, 1, [[x - 7, SHAFT - 9.4], [x + 7, SHAFT - 9.4]]);
    }
    g.fillStyle = vgrad(g, SHAFT - 5, SHAFT + 5, [[0, '#4a443c'], [0.3, '#9a907e'], [1, '#191714']]);
    g.fillRect(9968, SHAFT - 4.5, 600, 9);
    // A beam with his tools hung off it: tongs, hammers, a saw of a file, rings.
    bar(g, WOOD, 7, 10216, F - 166, 10420, F - 166);
    const r = seeded(63);
    for (let i = 0; i < 9; i++) {
      const x = 10226 + i * 22 + r() * 4;
      if (x > FX - 26 && x < FX + 26) continue;
      const len = 20 + r() * 18;
      seg(g, INK, 1, [[x, F - 162], [x, F - 157]]);
      if (i % 3 === 0) for (const d of [-1, 1]) curve(g, '#4e473d', 2.2, x, F - 157, x + d * 6, F - 157 + len * 0.45, x - d * 2.4, F - 157 + len);
      else if (i % 3 === 1) {
        bar(g, WOOD, 2.6, x, F - 157, x, F - 157 + len);
        bar(g, '#5c554a', 5, x - 5.5, F - 157 + len, x + 5.5, F - 157 + len);
      } else {
        ring(g, '#5c554a', 2.4, x, F - 150, 6);
        seg(g, '#4e473d', 2.2, [[x, F - 144], [x, F - 144 + len * 0.7]]);
      }
    }
    armoury(g);
    // The jib crane by the moulds.
    bar(g, WOOD, 8, CRANE.post, F, CRANE.post, CRANE.top - 6);
    bar(g, WOOD, 7, CRANE.post - 4, CRANE.top, CRANE.moulds[2] + 16, CRANE.top);
    bar(g, WOOD_DARK, 4.6, CRANE.post, CRANE.top + 34, CRANE.post + 32, CRANE.top);
    for (const y of [F - 40, F - 100]) bar(g, IRON, 4, CRANE.post - 5, y, CRANE.post + 5, y);
    // The coal heap, his shovel in it.
    const c = seeded(17);
    for (let i = 0; i < 46; i++) {
      const x = 10213 + (c() - 0.5) * 34 * (1 - (i / 46) * 0.6);
      const y = F - 2 - (i / 46) * 13 - c() * 3;
      disc(g, i % 3 ? '#17151a' : '#2c2930', x, y, 3.4 + c() * 2, 2.6 + c());
      if (i % 5 === 0) seg(g, 'rgba(200,206,220,.4)', 0.8, [[x - 2, y - 1], [x + 1, y - 2]]);
    }
    bar(g, WOOD, 2.6, 10222, F - 12, 10200, F - 44);
    bar(g, IRON, 3, 10196, F - 47, 10204, F - 41);
    // Dec 6 (Adrian: the wheel looked weird, its lines unconnected, the water came from nowhere and went nowhere): the water now comes
    // down a pipe out of the vault into the launder, off its lip onto the wheel's falling side, round in its buckets into the race, and
    // out of the race through an arch in the wall. Shapes mine.
    // The tailrace arch the race runs out through, at its left end.
    for (const [rr, col] of [[17, INK], [15.6, '#6e6553'], [11.5, INK], [10.4, '#070504']]) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(TAIL.x, F - 1, rr, Math.PI, 0);
      g.fill();
    }
    for (let i = 1; i < 6; i++) {
      const a = Math.PI + (i * Math.PI) / 6;
      seg(g, 'rgba(20,14,8,.8)', 1, [[TAIL.x + Math.cos(a) * 11.5, F - 1 + Math.sin(a) * 11.5], [TAIL.x + Math.cos(a) * 15.6, F - 1 + Math.sin(a) * 15.6]]);
    }
    // The race under the wheel: a stone trough, run on into the arch.
    fillPts(g, INK, [[TAIL.x, F + 1], [TAIL.x, F - 14], [10500, F - 14], [10502, F + 1]]);
    fillPts(g, vgrad(g, F - 13, F, [[0, '#8c8470'], [1, '#3e392f']]), [[TAIL.x, F], [TAIL.x, F - 13], [10499, F - 13], [10501, F]]);
    for (const x of [10442, 10470]) seg(g, 'rgba(20,16,10,.55)', 1, [[x, F - 13], [x + 2, F]]);
    // The supply: an iron pipe down out of the vault, an elbow, a spout over the launder's top end.
    {
      const px = PIPE.x;
      g.fillStyle = hgrad(g, px - 5, px + 5, [[0, '#191714'], [0.35, '#6e665a'], [0.6, '#3e3933'], [1, '#141210']]);
      g.fillRect(px - 5, F - 340, 10, PIPE.y - (F - 340));
      g.strokeStyle = INK;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(px, PIPE.y - 1);
      g.quadraticCurveTo(px, PIPE.y + 10, px - 12, PIPE.y + 10);
      g.lineTo(PIPE.sx, PIPE.y + 10);
      g.stroke();
      g.strokeStyle = '#4e483f';
      g.lineWidth = 9;
      g.stroke();
      g.strokeStyle = 'rgba(255,226,190,.22)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(px - 3.4, PIPE.y);
      g.quadraticCurveTo(px - 3.4, PIPE.y + 6.6, px - 12, PIPE.y + 6.6);
      g.lineTo(PIPE.sx, PIPE.y + 6.6);
      g.stroke();
      // The spout turned down at its end, a flange where the pipe leaves the vault's bracket.
      fillPts(g, INK, [[PIPE.sx - 6, PIPE.y + 4], [PIPE.sx + 6, PIPE.y + 4], [PIPE.sx + 5, PIPE.y + 21], [PIPE.sx - 5, PIPE.y + 21]]);
      fillPts(g, hgrad(g, PIPE.sx - 5, PIPE.sx + 5, [[0, '#24211d'], [0.5, '#7a7266'], [1, '#2a2622']]), [[PIPE.sx - 4.8, PIPE.y + 5], [PIPE.sx + 4.8, PIPE.y + 5], [PIPE.sx + 3.8, PIPE.y + 20], [PIPE.sx - 3.8, PIPE.y + 20]]);
      for (const y of [F - 250, PIPE.y - 8]) bar(g, IRON, 3, px - 7, y, px + 7, y);
    }
    // The launder that feeds the wheel, on its post; its lip just past the wheel's top, on the side that falls.
    bar(g, WOOD_DARK, 5, 10556, F, 10556, F - 138);
    bar(g, WOOD_DARK, 4, 10556, F - 70, 10536, F - 130);
    const LT = (x) => F - 146 + (10570 - x) * 0.234; // its top edge
    fillPts(g, INK, [[LIP, LT(LIP)], [10570, F - 146], [10571, F - 133], [LIP + 1, LT(LIP) + 13]]);
    fillPts(g, '#6d5539', [[LIP + 1.6, LT(LIP) + 1.6], [10569, F - 143.6], [10569.6, F - 134], [LIP + 2.6, LT(LIP) + 11.4]]);
    for (let x = LIP + 12; x < 10566; x += 22) bar(g, IRON, 2, x, LT(x) + 1, x + 1, LT(x) + 12);
    // The trip hammer's posts, the die it beats on, and the bearing on their cap the camshaft runs in.
    for (const x of [HAMMER.pivot - 6, HAMMER.pivot + 7]) bar(g, WOOD, 6, x, F, x, F - 66);
    bar(g, WOOD_DARK, 5, HAMMER.pivot - 10, F - 64, HAMMER.pivot + 11, F - 64);
    fillPts(g, INK, [[HAMMER.head - 15, F + 1], [HAMMER.head - 11, F - 21], [HAMMER.head + 11, F - 21], [HAMMER.head + 15, F + 1]]);
    fillPts(g, hgrad(g, HAMMER.head - 14, HAMMER.head + 14, [[0, '#3c372e'], [0.6, '#8c8470'], [1, '#4c463a']]), [[HAMMER.head - 13.6, F], [HAMMER.head - 10, F - 20], [HAMMER.head + 10, F - 20], [HAMMER.head + 13.6, F]]);
  });

// The forge: a brick hood with a stone arch and its flue up into the vault (Nov 27).
const forgeArt = () =>
  sprite('skw-forge', [FX - 80, F - 520, 160, 524], (g) => {
    g.fillStyle = hgrad(g, FX - 10, FX + 10, [[0, '#14110e'], [0.6, '#3a3128'], [1, '#1b1612']]);
    g.fillRect(FX - 10, F - 520, 20, 400);
    for (let k = F - 500; k < F - 130; k += 70) {
      g.fillStyle = '#2a231c';
      g.fillRect(FX - 13, k, 26, 5);
    }
    g.save();
    g.beginPath();
    g.moveTo(FX - 66, F);
    g.lineTo(FX - 64, F - 96);
    g.quadraticCurveTo(FX - 50, F - 150, FX - 14, F - 142);
    g.lineTo(FX + 14, F - 142);
    g.quadraticCurveTo(FX + 50, F - 150, FX + 64, F - 96);
    g.lineTo(FX + 66, F);
    g.closePath();
    g.clip();
    brickWall(g, FX - 70, FX + 70, F - 152, F + 4, 4411, { bw: 18, bh: 8, render: 0 });
    g.fillStyle = vgrad(g, F - 150, F - 60, [[0, 'rgba(8,6,4,.7)'], [1, 'rgba(8,6,4,0)']]);
    g.fillRect(FX - 70, F - 152, 140, 100);
    g.fillStyle = hgrad(g, FX - 66, FX + 66, [[0, 'rgba(6,4,2,.5)'], [0.5, 'rgba(6,4,2,0)'], [1, 'rgba(6,4,2,.35)']]);
    g.fillRect(FX - 70, F - 152, 140, 160);
    g.restore();
    g.fillStyle = vgrad(g, F - 100, F - 14, [[0, '#1a0904'], [0.55, '#7a2a0c'], [0.85, '#e0661c'], [1, '#ffb347']]);
    g.beginPath();
    g.moveTo(FX - 36, F - 14);
    g.lineTo(FX - 36, F - 64);
    g.arc(FX, F - 64, 36, Math.PI, 0);
    g.lineTo(FX + 36, F - 14);
    g.closePath();
    g.fill();
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k / 9) * Math.PI;
      const a1 = a + Math.PI / 9;
      const p = (rr, t) => [FX + Math.cos(t) * rr, F - 64 + Math.sin(t) * rr];
      fillPts(g, k % 2 ? STONE : '#c9c0a8', [p(37, a + 0.02), p(48, a + 0.02), p(48, a1 - 0.02), p(37, a1 - 0.02)]);
      fillPts(g, 'rgba(255,150,60,.35)', [p(37, a + 0.02), p(40, a + 0.02), p(40, a1 - 0.02), p(37, a1 - 0.02)]);
    }
    for (const d of [-1, 1]) fillPts(g, STONE, [[FX + d * 36, F - 64], [FX + d * 48, F - 64], [FX + d * 50, F], [FX + d * 36, F]]);
    fillPts(g, '#d6ceb8', [[FX - 52, F - 18], [FX + 52, F - 18], [FX + 56, F - 8], [FX - 56, F - 8]]);
    const r = seeded(91);
    for (let k = 0; k < 18; k++) {
      const cx = FX - 26 + r() * 52;
      ell(g, k % 3 ? '#ff8a2a' : '#ffd36a', cx, F - 20 - r() * 6, 3 + r() * 5, 2 + r() * 2.4);
    }
    seg(g, 'rgba(255,240,200,.25)', 1.2, [[FX - 60, F - 96], [FX - 48, F - 136], [FX - 14, F - 140]]);
    // The pokers leaning on the arch.
    for (const [dx, top] of [[-50, -58], [-44, -70]]) {
      bar(g, IRON, 1.8, FX + dx - 8, F - 2, FX + dx, F + top);
      ring(g, IRON, 1.6, FX + dx + 1, F + top - 3, 3);
    }
  });

const kettleSprite = () =>
  sprite('skw-kettle', [-16, -24, 34, 25], (g) => {
    curve(g, INK, 4, -8, -12, 0, -28, 8, -12);
    curve(g, '#8a6a30', 2, -8, -12, 0, -28, 8, -12);
    fillPts(g, INK, [[8, -9], [17, -17], [18, -14], [10, -4]]);
    disc(g, INK, 0, -7, 11, 8.6);
    disc(g, '#7a5a26', 0, -7, 9.8, 7.4);
    disc(g, 'rgba(255,224,150,.65)', 3, -10, 2.6, 1.8);
    disc(g, '#5a4020', 0, -13.6, 5, 1.8);
  });
const catSprite = (open) =>
  sprite(`skw-cat${open}`, [-20, -24, 40, 26], (g) => {
    disc(g, INK, 3, -8, 15, 9);
    disc(g, '#57493e', 3, -8, 14, 8);
    for (const x of [0, 6, 11]) curve(g, '#33291f', 2, x, -15.4, x + 3, -11, x + 1, -7);
    disc(g, INK, -10, -9, 8.4, 7.4);
    disc(g, '#5e5044', -10, -9, 7.4, 6.4);
    for (const x of [-15, -6]) {
      fillPts(g, INK, [[x - 3.4, -13], [x, -21.4], [x + 3.4, -13]]);
      fillPts(g, '#5e5044', [[x - 2, -13], [x, -18.6], [x + 2, -13]]);
    }
    disc(g, '#cdbfa6', -10.6, -6.4, 3.4, 2.4);
    disc(g, '#a85a4a', -10.6, -7.6, 1, 0.8);
    for (const x of [-13.4, -7.6]) {
      if (open) disc(g, '#e6c34a', x, -10.6, 1.5, 1.7);
      else seg(g, INK, 1, [[x - 1.8, -10.4], [x + 1.8, -10.4]]);
    }
    for (const x of [-6, 4]) disc(g, '#6e5e50', x, -1.4, 4, 2);
  });
const toadSprite = () =>
  sprite('skw-toad', [-10, -14, 20, 15], (g) => {
    disc(g, INK, 0, -5, 8.4, 6);
    disc(g, '#6c7a34', 0, -5, 7.4, 5);
    disc(g, '#b4b070', 1, -2.6, 5, 2.4);
    for (const x of [-3, 3]) {
      disc(g, INK, x, -10, 2.8);
      disc(g, '#e6d24a', x, -10, 2);
      disc(g, INK, x, -10, 0.9);
    }
    for (const [x, y] of [[-4, -6], [2, -7], [5, -4]]) disc(g, '#4a5622', x, y, 1.2);
  });

const wheelSprite = () =>
  sprite('skw-wheel', [-54, -54, 108, 108], (g) => {
    const R = WHEEL.r;
    // The far rim, showing past the near one.
    g.save();
    g.translate(4, -3);
    ring(g, INK, 6, 0, 0, R);
    ring(g, '#2a1e13', 4, 0, 0, R);
    g.restore();
    for (let i = 0; i < 8; i++) bar(g, WOOD, 4, 0, 0, Math.cos((i * TAU) / 8) * R, Math.sin((i * TAU) / 8) * R);
    // Its paddles: long boards standing out past the rim, each with its own depth.
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate(((i + 0.5) * TAU) / 8);
      fillPts(g, INK, [[R - 9, -5], [R + 13, -6], [R + 18, -10], [R + 18, 1], [R + 13, 5], [R - 9, 4]]);
      fillPts(g, '#3e2c1c', [[R + 12.4, -5], [R + 17, -8.8], [R + 17, 0.4], [R + 12.4, 4]]);
      fillPts(g, i % 2 ? '#80623f' : '#8c6e48', [[R - 8, -4], [R + 12, -5], [R + 12, 4], [R - 8, 3]]);
      seg(g, 'rgba(255,226,180,.4)', 1, [[R - 7, -3.2], [R + 11, -4]]);
      g.restore();
    }
    ring(g, INK, 7, 0, 0, R);
    ring(g, '#5a432c', 5, 0, 0, R);
    ring(g, '#8a7f6e', 1.4, 0, 0, R + 1.6);
    disc(g, INK, 0, 0, 9);
    disc(g, '#5a5248', 0, 0, 7.4);
  });
const camSprite = () =>
  sprite('skw-cam', [-18, -18, 36, 36], (g) => {
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate((i * TAU) / 3);
      fillPts(g, INK, [[-5, -3], [4, -15], [9, -13], [6, 2]]);
      fillPts(g, '#6e655a', [[-3, -3], [4, -13.4], [7.6, -12], [4.6, 1]]);
      g.restore();
    }
    disc(g, INK, 0, 0, 7);
    disc(g, '#8a7f6e', 0, 0, 5.4);
    disc(g, '#26221d', 0, 0, 2);
  });
// The trip hammer's helve, drawn from its pivot: a long beam, an iron head under the far end.
const helveSprite = () =>
  sprite('skw-helve2', [-80, -12, 112, 42], (g) => {
    const len = HAMMER.pivot - HAMMER.head;
    // Its tail runs on past the pivot under the cam, an iron wear plate where the cam strikes.
    bar(g, WOOD, 9, CAM_X - HAMMER.pivot + 6, 0, -len - 8, 0);
    bar(g, '#6e655a', 3, CAM_X - HAMMER.pivot - 6, -4.6, CAM_X - HAMMER.pivot + 5, -4.6);
    for (const x of [-12, -40, 0]) bar(g, IRON, 2.6, x, -6, x, 6);
    fillPts(g, INK, [[-len - 11, -9], [-len + 11, -9], [-len + 9, 24], [-len - 9, 24]]);
    fillPts(g, hgrad(g, -len - 10, -len + 10, [[0, '#24211d'], [0.62, '#7a7266'], [1, '#33302a']]), [[-len - 9.6, -7.6], [-len + 9.6, -7.6], [-len + 7.8, 22.6], [-len - 7.8, 22.6]]);
    disc(g, '#b4a890', 0, 0, 3.4);
  });
// The grindstone: buff sandstone seen face on, a worn rim, wear rings, strata that show it turning, an iron hub with its wedges.
const stoneSprite = () =>
  sprite('skw-stone2', [-25, -25, 50, 50], (g) => {
    disc(g, INK, 0, 0, 22.4);
    g.fillStyle = (() => {
      const gr = g.createRadialGradient(-5, -6, 2, 0, 0, 22);
      gr.addColorStop(0, '#d8c8a4');
      gr.addColorStop(0.7, '#b4a07a');
      gr.addColorStop(1, '#8a7656');
      return gr;
    })();
    g.beginPath();
    g.arc(0, 0, 21, 0, TAU);
    g.fill();
    // Strata running across it, darker and lighter bands, so its turning reads.
    g.save();
    g.beginPath();
    g.arc(0, 0, 21, 0, TAU);
    g.clip();
    for (const [y, h, c] of [[-14, 3, 'rgba(120,96,64,.35)'], [-6, 1.6, 'rgba(240,226,196,.35)'], [3, 4, 'rgba(120,96,64,.3)'], [12, 2, 'rgba(240,226,196,.3)']]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-22, y);
      g.quadraticCurveTo(0, y - 3, 22, y + 1.5);
      g.lineTo(22, y + 1.5 + h);
      g.quadraticCurveTo(0, y - 3 + h, -22, y + h);
      g.fill();
    }
    const r = seeded(5);
    for (let i = 0; i < 26; i++) {
      const a = r() * TAU;
      const d = 7 + r() * 12;
      disc(g, r() < 0.5 ? 'rgba(90,70,46,.45)' : 'rgba(250,238,210,.45)', Math.cos(a) * d, Math.sin(a) * d, 0.6 + r() * 0.9);
    }
    g.restore();
    // The rim worn to a darker band where the blades go.
    ring(g, 'rgba(70,56,38,.55)', 2.4, 0, 0, 19.6);
    for (const k of [15.4, 11.6]) ring(g, 'rgba(90,72,50,.4)', 0.7, 0, 0, k);
    // The hub: an iron plate, the square axle, four wedges.
    disc(g, INK, 0, 0, 7.4);
    disc(g, '#5a5248', 0, 0, 6.4);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.4;
      disc(g, '#8a7f6e', Math.cos(a) * 4.6, Math.sin(a) * 4.6, 1);
    }
    fillPts(g, INK, [[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]]);
    fillPts(g, '#7a7064', [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]);
  });
const anvilSprite = () =>
  sprite('skw-anvil2', [-30, -36, 60, 38], (g) => {
    ell(g, 'rgba(4,3,2,.5)', 0, 1, 20, 3);
    // On a stump bound in iron.
    fillPts(g, INK, [[-13, 1], [-11, -13], [11, -13], [13, 1]]);
    fillPts(g, hgrad(g, -12, 12, [[0, '#2e2116'], [0.6, '#76583a'], [1, '#43301e']]), [[-11.6, 0], [-10, -12], [10, -12], [11.6, 0]]);
    for (const y of [-9, -3]) bar(g, '#25221e', 2.2, -11, y, 11, y);
    fillPts(g, INK, [[-9, -12], [-6, -18], [-16, -24], [-26, -27], [-14, -31], [20, -31], [20, -23], [8, -18], [10, -12]]);
    fillPts(g, vgrad(g, -30, -12, [[0, '#8a867c'], [0.3, '#4a473f'], [1, '#24231f']]), [[-8, -12.6], [-5, -18], [-15, -25], [-23, -27.2], [-13.6, -30], [18.8, -30], [18.8, -24], [7, -18.4], [8.8, -12.6]]);
    seg(g, 'rgba(255,240,210,.6)', 1.2, [[-13, -29.6], [18, -29.6]]);
  });

// The old smith (smith.js). Stamped in SMITH_FRAMES poses through the swing (raised slow overhead, brought down fast) and LOOK_FRAMES
// lifting the piece to his eye in his tongs. Dec 4 (Adrian: enhance him a lot, personality): three blows, then he holds it up, turns it,
// squints along it and flicks it into the quench tub. Mine.
export const SWING = 1500;
const SMITH_FRAMES = 8;
const LOOK_FRAMES = 5;
const smithHands = (u) => [[mix(12, 10, u), mix(-24, -32, u)], [mix(16, 6, u), mix(-27, -50, u)]];
// Lifting: the far hand brings the tongs up before his eyes, the near one lets the hammer hang at his side.
const lookHands = (k) => [[mix(12, 11, k), mix(-24, -38, k)], [mix(16, 9, k), mix(-27, -19, k)]];
function smithHammer(g, hands, u) {
  const [x, y] = hands[1];
  const a = mix(0.5, -2.3, u);
  const tx = x + Math.cos(a) * 17;
  const ty = y + Math.sin(a) * 17;
  bar(g, WOOD, 2, x - Math.cos(a) * 3, y - Math.sin(a) * 3, tx, ty);
  g.save();
  g.translate(tx, ty);
  g.rotate(a + Math.PI / 2);
  g.fillStyle = '#0b0a0a';
  g.beginPath();
  g.roundRect(-7.4, -5, 14.8, 10, 2.6);
  g.fill();
  g.fillStyle = '#8a8476';
  g.beginPath();
  g.roundRect(-6.2, -3.8, 12.4, 7.6, 2);
  g.fill();
  g.fillStyle = 'rgba(255,248,226,.35)';
  g.fillRect(-5.4, -3.2, 10.8, 1.6);
  for (const d of [-1.4, 1.4]) seg(g, '#4a3422', 1, [[d, -4], [d, 4]]);
  g.restore();
}
// The hammer hanging from his near hand, head down.
function hangHammer(g, hands) {
  const [x, y] = hands[1];
  bar(g, WOOD, 2, x, y - 2, x + 1.4, y + 13);
  fillPts(g, '#0b0a0a', [[x - 4.6, y + 11], [x + 7.4, y + 11], [x + 7.4, y + 18], [x - 4.6, y + 18]]);
  fillPts(g, '#8a8476', [[x - 3.6, y + 12], [x + 6.4, y + 12], [x + 6.4, y + 17], [x - 3.6, y + 17]]);
}
const smithSprite = (f) =>
  sprite(`sk-smith2-${f}`, [-52, -104, 104, 112], (g) => {
    const u = f / (SMITH_FRAMES - 1);
    const hands = smithHands(u);
    smithBody(g, { hands, tool: (h) => smithHammer(h, hands, u), face: u > 0.6 ? 'menace' : 'focus', lean: 0.24 - u * 0.14 });
  });
const lookSprite = (f) =>
  sprite(`sk-smithlook-${f}`, [-52, -104, 104, 112], (g) => {
    const k = f / (LOOK_FRAMES - 1);
    const hands = lookHands(k);
    smithBody(g, { hands, tool: (h) => hangHammer(h, hands), face: k > 0.6 ? 'menace' : 'focus', lean: 0.18 - k * 0.2 });
  });
// The tongs from his far hand, the piece in their jaws at its heat; turned by `a`.
function tongs(g, x, y, a, heat) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const d of [-1, 1]) bar(g, IRON, 1.4, 0, d * 0.8, 14, d * 1.6);
  g.fillStyle = INK;
  g.fillRect(13, -2.6, 13, 5.2);
  g.fillStyle = heatColor(heat);
  g.fillRect(13.8, -1.8, 11.4, 3.6);
  g.fillStyle = 'rgba(255,250,220,.7)';
  g.fillRect(16, -1.4, 6, 1);
  g.restore();
  if (heat > 0.25) light(g, '255,150,60', x + Math.cos(a) * 20, y + Math.sin(a) * 20, 18, heat * 0.5);
}

// The crucible's round: over to the next mould, down, tip, pour, up. One mould every POUR ms, each cooling for three.
const POUR = 6000;
function heatOf(j, now) {
  const n = Math.floor(now / POUR);
  let m = n - ((((n - j) % 3) + 3) % 3);
  let age = now - (m + 0.58) * POUR;
  if (age < 0) age += 3 * POUR;
  return clamp01(1 - age / (2.7 * POUR));
}
const HEAT = [[0.75, '#fff0b0'], [0.5, '#ffab38'], [0.25, '#d4501a'], [0.08, '#7a2a16'], [0, '#4a3c34']];
const heatColor = (h) => HEAT.find(([k]) => h >= k)[1];
function drawCrucible(g, now) {
  const n = Math.floor(now / POUR);
  const p = (now % POUR) / POUR;
  const j = n % 3;
  const ease = (k) => k * k * (3 - 2 * k);
  const x = mix(CRANE.moulds[(j + 2) % 3], CRANE.moulds[j], ease(clamp01(p / 0.3)));
  const down = ease(clamp01((p - 0.3) / 0.1)) - ease(clamp01((p - 0.82) / 0.1));
  const tip = ease(clamp01((p - 0.4) / 0.1)) - ease(clamp01((p - 0.74) / 0.08));
  const y = mix(F - 80, F - 46, down);
  // The moulds first: a stone bench, three troughs, the metal in each cooling.
  fillPts(g, INK, [[10135, F + 1], [10137, F - 13], [10205, F - 13], [10207, F + 1]]);
  fillPts(g, vgrad(g, F - 12, F, [[0, STONE_DARK], [1, '#2e2a22']]), [[10136.4, F], [10138, F - 12], [10204, F - 12], [10205.6, F]]);
  CRANE.moulds.forEach((mx, i) => {
    const h = heatOf(i, now);
    g.fillStyle = INK;
    g.fillRect(mx - 10, F - 15, 20, 6);
    g.fillStyle = heatColor(h);
    g.fillRect(mx - 8.6, F - 14, 17.2, 3.4);
    if (h > 0.2) light(g, '255,140,50', mx, F - 14, 20, h * 0.45, 12);
  });
  // The trolley on the jib, the chain, the pot.
  disc(g, '#5a5248', x, CRANE.top + 4, 4);
  chain(g, x, CRANE.top + 6, x, y - 16);
  for (const d of [-1, 1]) seg(g, IRON, 1.8, [[x, y - 16], [x + d * 11, y - 2]]);
  // The stream, from the lip to the mould.
  const lipX = x + Math.cos(tip * 0.95) * 12 + Math.sin(tip * 0.95) * 10;
  const lipY = y + Math.sin(tip * 0.95) * 12 - Math.cos(tip * 0.95) * 10;
  if (p > 0.49 && p < 0.74) {
    const w = 3.4 + Math.sin(now / 40) * 0.6;
    curve(g, '#ff8a2a', w + 1.6, lipX, lipY, CRANE.moulds[j] + 9, lipY + 2, CRANE.moulds[j] + 3, F - 13);
    curve(g, '#ffe9a0', w - 1, lipX, lipY, CRANE.moulds[j] + 9, lipY + 2, CRANE.moulds[j] + 3, F - 13);
    sparks(g, CRANE.moulds[j] + 3, F - 15, now, 9, 420, -Math.PI * 0.9, -Math.PI * 0.1, 24, 300);
    light(g, '255,170,60', CRANE.moulds[j], F - 24, 44, 0.45);
  }
  g.save();
  g.translate(x, y);
  g.rotate(tip * 0.95);
  fillPts(g, INK, [[-13, -11], [13, -11], [9, 11], [-9, 11]]);
  fillPts(g, '#3c332c', [[-11.6, -10], [11.6, -10], [8, 9.6], [-8, 9.6]]);
  bar(g, IRON, 2.4, -11, -2, 11, -2);
  disc(g, '#ffb347', 0, -10, 10.6, 2.6);
  disc(g, '#ffe9a0', -1, -10, 6, 1.4);
  g.restore();
  light(g, '255,150,60', x, y - 12, 26, 0.35);
}

// Dec 18: its pictures built ahead, one a call, as you come; they were all built in the frame the smithy first showed. Whether it took one.
const SMITHY = [shopArt, forgeArt, wheelSprite, camSprite, helveSprite, stoneSprite, anvilSprite, kettleSprite];
let warmed = 0;
export function warmSmithy(l, right) {
  if (right < 9890 - 120 || l > 10610 + 120) return (warmed = 0), false;
  return warmed < SMITHY.length && !!SMITHY[warmed++]();
}
const hits = { smith: -1, trip: -1 };
export function drawSmithy(g, vx, now, l, right) {
  if (right < 9890 - 120 || l > 10610 + 120) return;
  const cyc = now / SWING;
  const ph = cyc % 1;
  const turn = now / 620;
  // The trip hammer's beat: three cams on the wheel's shaft lift it slowly and let it fall.
  const tp = ((turn * 3) / TAU) % 1;
  const lift = tp < 0.78 ? tp / 0.78 : tp < 0.84 ? 1 - (tp - 0.78) / 0.06 : 0;
  const struck = tp >= 0.84 ? (tp - 0.84) / 0.16 : -1;
  // Dec 6 (Adrian: "small hammer punches, subtle"): each of his blows as it lands, and the trip hammer's drop, by how near you look.
  const near = 0.55 * clamp01(1 - Math.abs(SX - vx) / 900);
  const beat = Math.floor(cyc);
  if (near > 0 && beat % 4 !== 3 && ph >= 0.62 && ph < 0.75 && hits.smith !== beat) (hits.smith = beat), playAt('smithtap', (SX - vx) / 700, near);
  const drop = Math.floor((turn * 3) / TAU);
  if (near > 0 && tp >= 0.84 && tp < 0.92 && hits.trip !== drop) (hits.trip = drop), playAt('triphammer', (HAMMER.head - vx) / 700, near * 0.7);
  // The bellows: a slow squeeze off a crank on the wheel; the fire answers each one.
  const breathe = 0.5 + 0.5 * Math.sin(turn * 2);
  const flare = Math.max(0, -Math.cos(turn * 2));
  onPlane(g, vx, DZ - 5, () => {
    stamp(g, shopArt());
    stamp(g, forgeArt());
    // Flames licking in the mouth.
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = FX - 24 + i * 9.6;
      const h = 13 + 9 * Math.abs(Math.sin(now / (130 + i * 17) + i)) + flare * 18 * (1 - Math.abs(i - 2.5) / 4);
      const sway = Math.sin(now / 210 + i * 2) * 4;
      for (const [col, k] of [['rgba(255,104,24,.55)', 1], ['rgba(255,196,84,.6)', 0.58]]) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(x - 7 * k, F - 20);
        g.quadraticCurveTo(x - 6 * k + sway, F - 20 - h * k * 0.6, x + sway, F - 20 - h * k);
        g.quadraticCurveTo(x + 6 * k, F - 20 - h * k * 0.5, x + 7 * k, F - 20);
        g.fill();
      }
    }
    // Embers going up into the hood.
    for (let i = 0; i < 10; i++) {
      const k = (now / (1100 + i * 90) + i * 0.31) % 1;
      light(g, '255,160,60', FX - 22 + ((i * 17) % 46) + Math.sin(k * 7 + i) * 6, F - 26 - k * 66, 3, 0.9 * (1 - k));
    }
    g.globalCompositeOperation = op;
    // The kettle on the ledge, its lid jumping.
    stamp(g, kettleSprite(), FX + 42, F - 18 - (Math.sin(now / 60) > 0.86 ? 1.4 : 0));
    steam(g, FX + 61, F - 34, now, 4, 1500, 34, 9, 0.35);
    // The bellows: two boards and the leather between, the nozzle into the hood.
    const bx = FX + 56;
    const open = 0.12 + breathe * 0.42;
    const tx = bx + Math.cos(open) * 34;
    const ty = F - 22 - Math.sin(open) * 34;
    bar(g, IRON, 4, bx - 10, F - 20, bx + 3, F - 20);
    fillPts(g, INK, [[bx, F - 22], [tx + 1, ty - 1], [bx + 35, F - 12]]);
    fillPts(g, '#5e3e26', [[bx + 2, F - 21], [tx, ty], [bx + 33, F - 13]]);
    for (const k of [0.4, 0.72]) curve(g, 'rgba(20,10,4,.7)', 1.4, bx + 2, F - 21, mix(bx, tx, k) + 5, mix(F - 22, mix(ty, F - 14, k), 0.8), mix(tx, bx + 33, k), mix(ty, F - 13, k));
    bar(g, WOOD, 4.4, bx, F - 18, bx + 34, F - 12);
    bar(g, WOOD, 4.4, bx, F - 22, tx, ty);
    for (const x of [bx + 9, bx + 28]) bar(g, WOOD_DARK, 3, x, F, x, F - 13);
    // The crank rod from the wheel to the top board.
    const crank = [WHEEL.x + Math.cos(turn * 2) * 9, WHEEL.y + Math.sin(turn * 2) * 9];
    // The belt off the wheel's axle up to the line shaft runs on its back end, behind the wheel.
    belt(g, WHEEL.x, SHAFT, 13, WHEEL.x, WHEEL.y, 8, now);
    spin(g, wheelSprite(), WHEEL.x, WHEEL.y, turn);
    // The water: out of the spout into the launder's top end, down it, off its lip onto the paddles just past the top.
    const lt = (x) => F - 146 + (10570 - x) * 0.234 + 3;
    const fall = [[PIPE.sx, PIPE.y + 21], [PIPE.sx, lt(PIPE.sx) - 1]];
    const lipTo = [[LIP + 1, lt(LIP)], [LIP + 9, lt(LIP) + 2], [LIP + 8, WHEEL.y - WHEEL.r - 12]];
    seg(g, 'rgba(150,196,178,.85)', 5, fall);
    curve(g, 'rgba(176,214,196,.85)', 4, PIPE.sx, lt(PIPE.sx), (PIPE.sx + LIP) / 2, lt((PIPE.sx + LIP) / 2), LIP + 1, lt(LIP));
    curve(g, 'rgba(150,196,178,.82)', 7, ...lipTo.flat());
    g.setLineDash([7, 8]);
    g.lineDashOffset = -now / 13;
    seg(g, 'rgba(238,250,238,.9)', 1.6, fall);
    curve(g, 'rgba(238,250,238,.9)', 2, PIPE.sx, lt(PIPE.sx) - 1, (PIPE.sx + LIP) / 2, lt((PIPE.sx + LIP) / 2) - 1, LIP + 1, lt(LIP) - 1);
    curve(g, 'rgba(238,250,238,.9)', 2.2, ...lipTo.flat());
    g.setLineDash([]);
    // Where it lands in the launder, and on the paddles: a little splash each.
    for (let i = 0; i < 10; i++) {
      const k = (now / 380 + i / 10) % 1;
      const [sx, sy] = i % 2 ? [PIPE.sx, lt(PIPE.sx) - 2] : [LIP + 8, WHEEL.y - WHEEL.r - 12];
      disc(g, `rgba(224,244,228,${(0.9 * (1 - k)).toFixed(2)})`, sx + (i % 4 < 2 ? 1 : -1) * k * (6 + i), sy - Math.sin(k * Math.PI) * 8 + k * 6, 1.5);
    }
    // Carried round in its buckets down the falling side, into the race: sheets of water hugging the paddles, running with the wheel.
    g.save();
    g.lineCap = 'round';
    for (const [rr, w, col, d0] of [[WHEEL.r + 9, 5, 'rgba(120,170,148,.75)', 0], [WHEEL.r + 13, 3, 'rgba(150,196,178,.8)', 5], [WHEEL.r + 9, 1.6, 'rgba(232,248,236,.9)', 2]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.setLineDash([16, 9]);
      g.lineDashOffset = -now / 13 + d0;
      g.beginPath();
      g.arc(WHEEL.x, WHEEL.y, rr, -1.25, 1.35);
      g.stroke();
    }
    g.restore();
    bar(g, '#7a7266', 2.6, crank[0], crank[1], tx, ty);
    disc(g, '#b4a890', crank[0], crank[1], 2.6);
    // The water it throws off its foot, and the race churning.
    g.fillStyle = 'rgba(206,232,214,.85)';
    for (let i = 0; i < 16; i++) {
      const k = (now / 520 + i / 16) % 1;
      g.globalAlpha = 1 - k;
      g.beginPath();
      g.arc(WHEEL.x + 14 + (i % 4) * 6 + k * (12 - (i % 3) * 14), F - 32 + k * 18 - Math.sin(k * Math.PI) * (6 + (i % 5) * 3), 1.2 + (i % 3) * 0.5, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    // The race: churning under the wheel, then running off left into the tailrace arch, darker as it goes in.
    g.fillStyle = hgrad(g, TAIL.x, 10498, [[0, '#0c1612'], [0.25, '#2c4c3c'], [1, '#2c4c3c']]);
    g.fillRect(TAIL.x, F - 17, 10498 - TAIL.x, 5);
    for (let i = 0; i < 9; i++) disc(g, 'rgba(226,242,226,.7)', 10446 + i * 6, F - 15 + Math.sin(now / 90 + i * 1.9) * 1.4, 2.6 + Math.sin(now / 130 + i) * 1.2, 1.2);
    for (let i = 0; i < 5; i++) {
      const k = (now / 1400 + i / 5) % 1;
      const x = mix(10446, TAIL.x + 2, k);
      seg(g, `rgba(214,236,214,${(0.5 * (1 - k)).toFixed(2)})`, 1, [[x, F - 15.5 + (i % 2)], [x + 7, F - 15.5 + (i % 2)]]);
    }
    // The camshaft off the wheel's axle to the cam on the helve's tail, carried in a bearing on the hammer posts' cap; behind the helve.
    bar(g, IRON, 5, WHEEL.x, WHEEL.y, CAM_X, WHEEL.y);
    fillPts(g, INK, [[HAMMER.pivot - 7, WHEEL.y - 6], [HAMMER.pivot + 8, WHEEL.y - 6], [HAMMER.pivot + 9, WHEEL.y + 4], [HAMMER.pivot - 8, WHEEL.y + 4]]);
    fillPts(g, '#5e564a', [[HAMMER.pivot - 6, WHEEL.y - 5], [HAMMER.pivot + 7, WHEEL.y - 5], [HAMMER.pivot + 8, WHEEL.y + 3], [HAMMER.pivot - 7, WHEEL.y + 3]]);
    seg(g, IRON_LIT, 1, [[HAMMER.pivot - 5, WHEEL.y - 4.4], [HAMMER.pivot + 6, WHEEL.y - 4.4]]);
    g.save();
    g.translate(CAM_X, WHEEL.y);
    g.scale(1.6, 1.6); // its lobes reach the tail as it goes down
    g.rotate(turn);
    stamp(g, camSprite());
    g.restore();
    const work = HAMMER.head;
    g.fillStyle = struck >= 0 && struck < 0.4 ? '#fff0b0' : '#ff7a2a';
    g.fillRect(work - 9, F - 24, 18, 4);
    g.save();
    g.translate(HAMMER.pivot, HAMMER.y);
    g.rotate(Math.atan2(lift * 22, HAMMER.pivot - HAMMER.head));
    stamp(g, helveSprite());
    g.restore();
    if (struck >= 0) {
      sparks(g, work, F - 24, struck * 400, 12, 400, -Math.PI, 0, 46, 900 + Math.floor((turn * 3) / TAU));
      if (struck < 0.6) light(g, '255,190,90', work, F - 24, 46, 0.7 * (1 - struck / 0.6));
      for (const d of [-1, 1]) glow(g, '150,130,104', work + d * (14 + struck * 22), F - 3, 9 + struck * 10, 0.4 * (1 - struck), 5);
    }
    // The line shaft's pulleys and belts, and the hooks and lantern swinging off it.
    belt(g, 10012, SHAFT, 11, GRIND.x, GRIND.y, 6, now);
    belt(g, CRANE.post, SHAFT, 9, CRANE.post, CRANE.top, 6, now);
    for (const [x, r, k] of [[10012, 11, 1], [CRANE.post, 9, 1.3], [WHEEL.x, 13, 1], [10342, 8, 1.6]]) spin(g, pulley(r), x, SHAFT, turn * 2 * k);
    spin(g, pulley(6), CRANE.post, CRANE.top, turn * 2);
    for (const [x, len] of [[10258, 30], [10404, 46]]) {
      g.save();
      g.translate(x, SHAFT + 4);
      g.rotate(Math.sin(now / 1100 + x) * 0.1);
      chain(g, 0, 0, 0, len);
      curve(g, '#6e655a', 2.4, 0, len, 7, len + 9, -2, len + 11);
      g.restore();
    }
    g.save();
    g.translate(10140, SHAFT + 4);
    g.rotate(Math.sin(now / 900) * 0.1);
    chain(g, 0, 0, 0, 22);
    stamp(g, lampBulb(), 0, 22);
    light(g, '255,170,80', 0, 34, 30, 0.35);
    g.restore();
    // The grindstone turning in its trough (Nov 29, Adrian: the blade on its arm read as a floating thing; gone).
    spin(g, stoneSprite(), GRIND.x, GRIND.y, now / 150);
    // Wet below where it runs through the trough, the light off its top, the bearing block in front of the hub.
    g.save();
    g.beginPath();
    g.arc(GRIND.x, GRIND.y, 21, 0, TAU);
    g.clip();
    g.fillStyle = vgrad(g, GRIND.y, GRIND.y + 21, [[0, 'rgba(40,30,20,0)'], [1, 'rgba(40,30,20,.5)']]);
    g.fillRect(GRIND.x - 22, GRIND.y, 44, 22);
    g.restore();
    ring(g, 'rgba(255,246,220,.35)', 1, GRIND.x, GRIND.y, 20.4, 20.4, -2.5, -1.2);
    fillPts(g, INK, [[GRIND.x - 4.4, GRIND.y - 4], [GRIND.x + 4.4, GRIND.y - 4], [GRIND.x + 4.4, GRIND.y + 4], [GRIND.x - 4.4, GRIND.y + 4]]);
    fillPts(g, '#6e5032', [[GRIND.x - 3.4, GRIND.y - 3], [GRIND.x + 3.4, GRIND.y - 3], [GRIND.x + 3.4, GRIND.y + 3], [GRIND.x - 3.4, GRIND.y + 3]]);
    disc(g, '#b4a890', GRIND.x, GRIND.y, 1.4);
    // The water in the trough, rings where the stone cuts it and where the drip lands.
    g.fillStyle = '#3e5a4a';
    g.fillRect(GRIND.x - 23, F - 19, 46, 3.6);
    seg(g, 'rgba(200,226,210,.55)', 0.8, [[GRIND.x - 23, F - 19], [GRIND.x + 23, F - 19]]);
    for (const d of [-1, 1]) disc(g, 'rgba(226,242,226,.7)', GRIND.x + d * (19 + Math.sin(now / 120 + d) * 1.5), F - 18.6, 2.2, 0.9);
    const dk = (now % 900) / 900;
    disc(g, 'rgba(176,214,196,.9)', GRIND.x + 2, F - 64 + dk * dk * 10, 1, 1.8);
    if (dk > 0.85) ring(g, 'rgba(220,240,226,.6)', 0.8, GRIND.x + 2, F - 56, 2 + (dk - 0.85) * 30, 1);
    drawCrucible(g, now);
    // The quench tub: staves in iron hoops, the water in it catching the fire.
    fillPts(g, INK, [[SX + 18, F + 1], [SX + 15, F - 24], [SX + 57, F - 24], [SX + 54, F + 1]]);
    fillPts(g, '#4a3422', [[SX + 19.4, F], [SX + 17, F - 22.6], [SX + 55, F - 22.6], [SX + 52.6, F]]);
    for (let x = SX + 24; x < SX + 52; x += 7) seg(g, 'rgba(14,8,4,.75)', 1.2, [[x, F - 22], [x + 0.4, F]]);
    for (const y of [F - 5, F - 17]) bar(g, '#25221e', 3, SX + 17.6, y, SX + 54.4, y);
    disc(g, '#2c4a44', SX + 36, F - 22.6, 18.4, 2.8);
    disc(g, 'rgba(255,180,90,.65)', SX + 41, F - 23, 7, 0.9);

    // The cat asleep on the hood: it breathes, its tail swings, and every fourth fall of the trip hammer opens its eyes.
    const startled = Math.floor((turn * 3) / TAU) % 4 === 0 && tp > 0.84;
    const tail = Math.sin(now / (startled ? 110 : 760)) * (startled ? 9 : 5);
    curve(g, INK, 5.4, FX + 14, F - 147, FX + 28, F - 144, FX + 24 + tail, F - 128);
    curve(g, '#57493e', 3.4, FX + 14, F - 147, FX + 28, F - 144, FX + 24 + tail, F - 128);
    g.save();
    g.translate(FX, F - 142 - (startled ? 3 : 0));
    g.scale(1, 1 + Math.sin(now / 620) * 0.04);
    stamp(g, catSprite(startled ? 1 : 0));
    g.restore();
    if (!startled) {
      g.fillStyle = 'rgba(232,224,204,.7)';
      g.font = '700 7px Sora, sans-serif';
      for (let i = 0; i < 2; i++) {
        const k = (now / 2400 + i / 2) % 1;
        g.globalAlpha = Math.sin(Math.PI * k);
        g.fillText('z', FX - 18 - k * 10 + Math.sin(k * 6) * 3, F - 160 - k * 26);
      }
      g.globalAlpha = 1;
    }
  });
  stamp(g, anvilSprite(), SX + 2, F);
  // Dec 16 (card stills, `&empty`: no people): the anvil, the tub and its toad without the smith or his work.
  if (EMPTY) {
    g.save();
    g.translate(SX + 50, F - 20);
    stamp(g, toadSprite());
    g.restore();
    return;
  }
  // Beats 0-2 he strikes; beat 3 he lifts the piece off the anvil, looks it over and flicks it into the tub (quenched past 0.7).
  const looking = Math.floor(cyc) % 4 === 3;
  const raise = looking ? clamp01(ph / 0.14) * (1 - clamp01((ph - 0.56) / 0.06)) : 0;
  if (!looking || ph < 0.02) {
    // The work on the anvil, red hot, the tongs holding it.
    g.fillStyle = '#ff7a2a';
    g.fillRect(SX - 4, F - 33.6, 16, 3.6);
    g.fillStyle = '#ffd77a';
    g.fillRect(SX, F - 33.2, 9, 1.6);
  }
  const up = looking ? 0 : ph < 0.58 ? Math.sin((ph / 0.58) * Math.PI * 0.5) : ph < 0.64 ? 1 - (ph - 0.58) / 0.06 : 0;
  ell(g, 'rgba(4,3,2,.45)', SX - 22, F + 1, 16, 3);
  // A big old man: drawn a size up from the townsfolk (Adrian: huge in the arms).
  const S = 1.14;
  if (!looking) {
    // Striking, his far hand holds the work on the anvil in the tongs (behind him, so they come out from behind his body).
    const [hx, hy] = smithHands(up)[0];
    for (const d of [-0.8, 0.8]) bar(g, IRON, 1.3, SX - 22 + hx * S, F + hy * S + d, SX - 3, F - 32 + d * 0.4);
  }
  g.save();
  g.translate(SX - 22, F);
  g.scale(S, S);
  stamp(g, looking ? lookSprite(Math.round(raise * (LOOK_FRAMES - 1))) : smithSprite(Math.round(up * (SMITH_FRAMES - 1))));
  if (looking && ph < 0.62) {
    // The tongs in his far hand: he turns the piece slowly in front of his eye, cooling from yellow to red as he looks.
    const [hx, hy] = lookHands(raise)[0];
    const turn = ph > 0.14 && ph < 0.56 ? Math.sin(((ph - 0.14) / 0.42) * Math.PI * 2) * 0.35 : 0;
    tongs(g, hx, hy, mix(0.05, -0.15, raise) + turn, mix(0.85, 0.5, clamp01(ph / 0.6)));
  }
  g.restore();
  if (looking && ph >= 0.6 && ph < 0.7) {
    // The flick: the piece turns over in the air and drops into the tub.
    const k = (ph - 0.6) / 0.1;
    const [hx, hy] = lookHands(0.4)[0];
    const x0 = SX - 22 + (hx + 20) * S;
    const y0 = F + hy * S;
    const px = mix(x0, SX + 36, k);
    const py = mix(y0, F - 22, k) - Math.sin(k * Math.PI) * 26;
    g.save();
    g.translate(px, py);
    g.rotate(k * 7);
    g.fillStyle = INK;
    g.fillRect(-7, -2.4, 14, 4.8);
    g.fillStyle = heatColor(0.45);
    g.fillRect(-6.2, -1.6, 12.4, 3.2);
    g.restore();
    light(g, '255,150,60', px, py, 16, 0.4);
  }
  if (!looking && ph > 0.62 && ph < 0.92) {
    const k = (ph - 0.62) / 0.3;
    sparks(g, SX + 4, F - 32, k * 460, 18, 460, -Math.PI * 0.98, -Math.PI * 0.02, 66, 20 + (Math.floor(cyc) % 97));
  }
  // The piece he flicked in is quenched: the tub boils over and the toad on its rim gets out of the way.
  const quench = looking && ph > 0.7 ? (ph - 0.7) / 0.3 : -1;
  if (quench >= 0) {
    for (let n = 0; n < 5; n++) glow(g, '230,235,230', SX + 37 + Math.sin(n * 2 + quench * 3) * 8, F - 24 - quench * 64 - n * 10, 13 + quench * 20, 0.4 * (1 - quench));
    for (let i = 0; i < 6; i++) disc(g, 'rgba(200,220,200,.8)', SX + 26 + i * 4.6, F - 21 - Math.abs(Math.sin(quench * 20 + i)) * 4, 1.8);
  }
  const hop = quench >= 0 ? Math.sin(quench * Math.PI) : 0;
  g.save();
  g.translate(SX + 50 + hop * 20, F - 20 - hop * 36);
  g.scale(1, 1 + (quench < 0 && Math.sin(now / 300) > 0.7 ? 0.08 : 0));
  stamp(g, toadSprite());
  g.restore();
}

// ========== The way on: past where the floor gives, a road that plainly goes somewhere ==========
// A crane working a crate, a pipe and its valve, rats and a cart running off right, a stair going up into lamplight, lanterns strung on
// into the distance. Kept clear of the stretch that caves in (13190-13310) at floor height.
const Y = 345;
export const EXIT_X = 13640;
const exitArt = () =>
  sprite('skw-exit', [EXIT_X - 100, Y - 220, 200, 224], (g) => {
    const x = EXIT_X;
    // The stone face it's cut through, ragged where it meets the brick.
    const r = seeded(71);
    for (let row = 0, y = Y; y > Y - 196; row++, y -= 19) {
      const up = Math.max(0, Y - 120 - y);
      const half = 74 - up * 0.45 + (r() - 0.5) * 22;
      for (let bx = x - half; bx < x + half - 8; ) {
        const w = 18 + r() * 20;
        const t = r();
        // Some have fallen from the top courses.
        if (up < 20 || r() > up / 110) {
          const j = () => (r() - 0.5) * 2.6;
          fillPts(g, vgrad(g, y - 19, y, [[0, t < 0.4 ? '#857c68' : '#726a59'], [1, '#433d32']]), [[bx + 1 + j(), y - 18 + j()], [bx + w - 1 + j(), y - 17.4 + j()], [bx + w - 1.6 + j(), y - 1], [bx + 1.6 + j(), y - 1.4]]);
          seg(g, 'rgba(255,240,208,.2)', 0.9, [[bx + 2, y - 17], [bx + w - 2, y - 16.6]]);
          if (t > 0.86 || (up > 30 && t > 0.6)) ell(g, 'rgba(74,92,40,.7)', bx + w * 0.5, y - 17, w * 0.34, 2.6);
        }
        bx += w;
      }
    }
    const mouth = () => {
      g.beginPath();
      g.moveTo(x - 44, Y);
      g.lineTo(x - 44, Y - 94);
      g.arc(x, Y - 94, 44, Math.PI, 0);
      g.lineTo(x + 44, Y);
      g.closePath();
    };
    mouth();
    g.fillStyle = '#0c0805';
    g.fill();
    g.save();
    mouth();
    g.clip();
    // Daylight-warm from above, the stair climbing up to it, each step narrower and brighter.
    glow(g, '255,214,140', x + 18, Y - 118, 74, 0.95, 66);
    for (let i = 0; i < 11; i++) {
      const sx = x - 44 + i * 7.4;
      const sy = Y - 9 - i * 10;
      const k = i / 10;
      fillPts(g, `rgb(${Math.round(mix(66, 232, k))},${Math.round(mix(52, 190, k))},${Math.round(mix(38, 122, k))})`, [[sx, sy], [x + 50, sy], [x + 50, sy + 10], [sx, sy + 10]]);
      seg(g, `rgba(255,236,190,${(0.25 + k * 0.6).toFixed(2)})`, 1.4, [[sx, sy + 0.6], [x + 50, sy + 0.6]]);
    }
    g.fillStyle = hgrad(g, x - 44, x + 44, [[0, 'rgba(6,4,2,.75)'], [0.35, 'rgba(6,4,2,0)'], [1, 'rgba(6,4,2,.1)']]);
    g.fillRect(x - 46, Y - 142, 92, 144);
    g.restore();
    // Voussoirs, the keystone with its gold laurel.
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k / 9) * Math.PI;
      const a1 = a + Math.PI / 9;
      const p = (rr, t) => [x + Math.cos(t) * rr, Y - 94 + Math.sin(t) * rr];
      fillPts(g, k % 2 ? STONE : '#c9c0a8', [p(45, a + 0.02), p(60, a + 0.02), p(60, a1 - 0.02), p(45, a1 - 0.02)]);
      fillPts(g, 'rgba(255,196,110,.4)', [p(45, a + 0.02), p(49, a + 0.02), p(49, a1 - 0.02), p(45, a1 - 0.02)]);
    }
    for (const d of [-1, 1]) for (let y = Y - 94; y < Y - 6; y += 22) fillPts(g, STONE, [[x + d * 44, y + 1], [x + d * 59, y + 1], [x + d * 59, y + 21], [x + d * 44, y + 21]]);
    fillPts(g, '#d6ceb8', [[x - 12, Y - 160], [x + 12, Y - 160], [x + 8, Y - 136], [x - 8, Y - 136]]);
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) disc(g, '#b8903c', x + d * Math.sin(0.5 + i * 0.5) * 6, Y - 149 + Math.cos(0.5 + i * 0.5) * 6, 2, 1.1);
    // Its iron gate swung back.
    for (let i = 0; i < 5; i++) bar(g, IRON, 2.2, x + 47 + i * 5, Y - 1 + i * 0.4, x + 47 + i * 5, Y - 92 + i * 7);
    for (const y of [Y - 74, Y - 20]) bar(g, IRON, 2.4, x + 45, y, x + 69, y + 3);
  });
// What stands still along the way.
const onwardArt = () =>
  sprite('skw-onward', [12930, Y - 240, 640, 244], (g) => {
    // The pipe along the wall, turning up into the vault at its end.
    const tube = (x0, x1, y) => {
      g.fillStyle = INK;
      g.fillRect(x0, y - 9, x1 - x0, 18);
      g.fillStyle = vgrad(g, y - 8, y + 8, [[0, '#3a332a'], [0.3, '#8d8070'], [1, '#191511']]);
      g.fillRect(x0, y - 8, x1 - x0, 16);
      for (let x = x0 + 40; x < x1; x += 74) bar(g, IRON, 5, x, y - 11, x, y + 11);
    };
    tube(12940, 13312, Y - 116);
    bar(g, '#4a4238', 15, 13314, Y - 116, 13314, Y - 240);
    disc(g, '#6e6456', 13314, Y - 116, 11);
    for (const x of [13000, 13160]) bar(g, IRON, 3, x, Y - 108, x - 6, Y - 92);
    // The crane's post and jib, and the rail the cart runs on.
    bar(g, WOOD, 9, 13340, Y, 13340, Y - 160);
    bar(g, WOOD, 7, 13336, Y - 154, 13424, Y - 154);
    bar(g, WOOD_DARK, 5, 13340, Y - 112, 13384, Y - 154);
    disc(g, '#5a5248', 13414, Y - 152, 6);
    for (let x = 13346; x < 13566; x += 15) bar(g, WOOD_DARK, 4, x, Y - 0.5, x + 8, Y - 0.5);
    bar(g, '#7a7266', 1.8, 13342, Y - 4, 13566, Y - 4);
    // A sign: the way is that way.
    bar(g, WOOD, 4.4, 13524, Y, 13524, Y - 52);
    fillPts(g, INK, [[13508, Y - 64], [13538, Y - 64], [13552, Y - 53], [13538, Y - 42], [13508, Y - 42]]);
    fillPts(g, '#76583a', [[13509.4, Y - 62.6], [13537.4, Y - 62.6], [13550, Y - 53], [13537.4, Y - 43.4], [13509.4, Y - 43.4]]);
    seg(g, '#e6c36a', 3, [[13515, Y - 53], [13541, Y - 53]]);
    seg(g, '#e6c36a', 3, [[13534, Y - 59], [13542, Y - 53], [13534, Y - 47]]);
  });
const ratSprite = (f) =>
  sprite(`skw-rat${f}`, [-18, -12, 32, 13], (g) => {
    curve(g, '#7a5a50', 1.4, -8, -4, -14, -2 - f * 3, -17, -7 + f * 4);
    disc(g, INK, -1, -5, 9, 5);
    disc(g, '#4c443e', -1, -5, 8, 4);
    disc(g, INK, 7, -6, 5, 3.6);
    disc(g, '#57504a', 7, -6, 4, 2.8);
    disc(g, '#8a6a60', 5, -9.4, 2, 2);
    disc(g, '#f0e2b0', 8.6, -6.8, 0.9);
    for (const x of f ? [-6, 5] : [-3, 2]) seg(g, '#2a2521', 1.8, [[x, -2], [x + (f ? -2 : 2), 0]]);
  });
const cartSprite = () =>
  sprite('skw-cart', [-24, -40, 48, 41], (g) => {
    fillPts(g, INK, [[-22, -28], [22, -28], [16, -6], [-16, -6]]);
    fillPts(g, hgrad(g, -20, 20, [[0, WOOD_DARK], [0.6, '#76583a'], [1, '#5c442e']]), [[-20.4, -26.6], [20.4, -26.6], [15, -7.4], [-15, -7.4]]);
    bar(g, IRON, 2.6, -20, -27, 20, -27);
    for (const x of [-9, 9]) bar(g, IRON, 2.2, x * 1.2, -27, x, -7);
    for (let i = 0; i < 9; i++) disc(g, i % 2 ? '#c9a04a' : '#8c8470', -14 + i * 3.5, -29 - (i % 3) * 2.4, 4, 3);
  });
const cartWheel = () =>
  sprite('skw-cwheel', [-7, -7, 14, 14], (g) => {
    disc(g, INK, 0, 0, 6.4);
    disc(g, '#6e655a', 0, 0, 5);
    disc(g, INK, 0, 0, 3.4);
    for (const a of [0, TAU / 4]) seg(g, '#8a7f6e', 1.2, [[-Math.cos(a) * 5, -Math.sin(a) * 5], [Math.cos(a) * 5, Math.sin(a) * 5]]);
  });
const valveSprite = () =>
  sprite('skw-valve', [-19, -19, 38, 38], (g) => {
    for (const [col, w] of [[INK, 6.4], ['#8a3a26', 4.2]]) ring(g, col, w, 0, 0, 14);
    for (let i = 0; i < 4; i++) bar(g, '#8a3a26', 2.4, 0, 0, Math.cos((i * TAU) / 4) * 13, Math.sin((i * TAU) / 4) * 13);
    disc(g, '#b4a890', 0, 0, 4);
  });
// Lantern wires: [x0, y0, x1, y1, how far it sags, the lanterns' size]. Smaller as they go on.
const WIRES = [[12950, 168, 13180, 160, 20, 1], [13180, 160, 13440, 158, 24, 1], [13440, 158, 13580, 170, 14, 0.9], [13704, 172, 13900, 150, 22, 0.8], [13900, 150, 14080, 190, 18, 0.66], [14080, 190, 14260, 206, 14, 0.52]];
function wires(g, now, l, right) {
  for (const [x0, y0, x1, y1, sag, k] of WIRES) {
    if (x1 < l - 60 || x0 > right + 60) continue;
    curve(g, '#120e0a', 1.4, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1);
    for (const t of [0.25, 0.55, 0.82]) swingLamp(g, mix(x0, x1, t), mix(y0, y1, t) + sag * 4 * t * (1 - t), now, k);
  }
}

export function drawOnward(g, vx, now, l, right) {
  if (right < 12900 || l > 14400) return;
  onPlane(g, vx, DZ - 4, () => {
    stamp(g, onwardArt());
    stamp(g, exitArt());
    // The stair's lamps, moths at them, and dust turning in its light.
    for (const d of [-1, 1]) {
      bar(g, IRON, 2.2, EXIT_X + d * 66, Y - 112, EXIT_X + d * 78, Y - 112);
      swingLamp(g, EXIT_X + d * 78, Y - 111, now);
    }
    for (let i = 0; i < 7; i++) {
      const a = now / (240 + i * 50) + i * 2.2;
      disc(g, 'rgba(232,220,190,.85)', EXIT_X + (i % 2 ? 78 : -78) + Math.cos(a) * (7 + i * 2), Y - 99 + Math.sin(a * 1.7) * 9, 1.2, 0.8 + Math.abs(Math.sin(now / 40 + i)));
    }
    for (let i = 0; i < 14; i++) {
      const k = (now / 4200 + i / 14) % 1;
      light(g, '255,224,160', EXIT_X - 26 + ((i * 29) % 60) - k * 14, Y - 110 + k * 90 + Math.sin(i + now / 700) * 5, 3, Math.sin(Math.PI * k) * 0.8);
    }
    // The valve turning itself, a joint leaking steam.
    spin(g, valveSprite(), 13046, Y - 116, Math.sin(now / 1900) * 3 + now / 2600);
    if (now % 3400 < 1500) steam(g, 13143, Y - 126, now, 6, 700, 46, 10, 0.5);
    // The crane: a crate going up and down, turning a little.
    const cy = Y - 74 + Math.sin(now / 1700) * 40;
    chain(g, 13414, Y - 148, 13414, cy - 32);
    g.save();
    g.translate(13414, cy);
    g.rotate(Math.sin(now / 900) * 0.07);
    for (const d of [-1, 1]) seg(g, '#8a7a58', 1.4, [[0, -42], [d * 15, -30]]);
    stamp(g, crateSprite());
    g.restore();
    stamp(g, crateSprite(), 12968, Y);
    stamp(g, crateSprite(), 12975, Y - 31);
    stamp(g, barrelSprite(), 13004, Y);
    stamp(g, sackSprite(), 13096, Y);
    stamp(g, barrelSprite(), 13732, Y);
    stamp(g, sackSprite(), 13710, Y);
    // The cart, off down its rail and in under the stair.
    const c = (now % 11000) / 5200;
    if (c < 1) {
      const x = 13366 + c * c * (3 - 2 * c) * 250;
      g.globalAlpha = clamp01((1 - c) * 5) * clamp01(c * 8);
      stamp(g, cartSprite(), x, Y - 4);
      for (const d of [-11, 11]) spin(g, cartWheel(), x + d, Y - 8, x / 6);
      swingLamp(g, x + 22, Y - 34, now, 0.7);
      g.globalAlpha = 1;
    }
    // Rats, along the wall and in under the stair, now and then stopping to look back.
    for (let i = 0; i < 4; i++) {
      const t = ((now + i * 430 + (i > 1 ? 3900 : 0)) % 8200) / 2600;
      if (t >= 1) continue;
      const run = t < 0.4 ? t / 0.4 : t < 0.6 ? 1 : 1 + (t - 0.6) / 0.4;
      const x = 13330 + run * 145 + i * 4;
      g.globalAlpha = clamp01((1 - t) * 8) * clamp01(t * 10);
      stamp(g, ratSprite(t >= 0.4 && t < 0.6 ? 0 : Math.floor(now / 80) % 2), x, Y - 2);
      g.globalAlpha = 1;
    }
    // Something leaves the stair: bats, out over your head.
    const b = (now % 13000) / 2600;
    if (b < 1) {
      g.strokeStyle = '#120f14';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const x = EXIT_X - b * (360 + i * 46) + i * 11;
        const y = Y - 90 - Math.sin(b * 2.4) * (90 + i * 9) + Math.sin(b * 22 + i) * 8;
        const w = Math.sin(now / 55 + i * 2) * 5;
        g.moveTo(x - 9, y - w);
        g.quadraticCurveTo(x - 4, y - 4, x, y);
        g.quadraticCurveTo(x + 4, y - 4, x + 9, y - w);
      }
      g.stroke();
    }
    wires(g, now, l, right);
  });
  // The far ledges past the gap: a ladder up to a lit grating, more stores, so the road runs on.
  onPlane(g, vx, DZ - 4, () => {
    for (const x of [13884, 13906]) bar(g, IRON, 3, x, 270, x, 40);
    for (let y = 258; y > 44; y -= 15) bar(g, IRON, 2, 13884, y, 13906, y);
    stamp(g, barrelSprite(), 13938, 270);
    stamp(g, crateSprite(), 14062, Y);
    stamp(g, sackSprite(), 14100, Y);
  });
}

// ---------- Their light, for sunkart.js's light map: m multiplies the world (lift to full), a adds warmth ----------
export function worksMap(m) {
  glow(m, '246,216,176', 10160, F - 70, 300, 0.85, 190);
  glow(m, '246,212,170', 10500, F - 60, 190, 0.8, 150);
  glow(m, '240,220,190', 9970, F - 70, 130, 0.7, 120);
  glow(m, '250,226,182', EXIT_X, Y - 80, 260, 0.9, 200);
  glow(m, '230,206,168', 13340, Y - 90, 300, 0.7, 170);
  glow(m, '230,206,168', 13040, Y - 90, 200, 0.6, 150);
  glow(m, '222,198,160', 13900, 170, 200, 0.7, 160);
}
export function worksWarm(a) {
  glow(a, '255,140,50', 10170, F - 20, 90, 0.2, 50);
  glow(a, '255,150,60', HAMMER.head, F - 22, 60, 0.14, 40);
  glow(a, '255,180,90', EXIT_X, Y - 90, 190, 0.3, 160);
  glow(a, '255,170,80', EXIT_X - 30, Y, 170, 0.24, 18);
  for (const [x0, y0, x1, y1, sag, k] of WIRES) glow(a, '255,160,70', (x0 + x1) / 2, (y0 + y1) / 2 + sag + 12, 90 * k, 0.12, 50 * k);
}
