// Area 1's get-off (Nov 28, Adrian: "when he jump, the location should be somewhere on a big cliff, and above the cliff is the hotel";
// the hotel "just a rectangle and some signs and stuffs similar to area 1 rooftop", "less detailed ... add fogs ... dont give the whole
// building quickly"; the castle on the far mountain is Parcademy's academy now, kept as it is). offtrain.js puts these on the route;
// train.js draws them at their depths (trainDev.cliff).
// Behind the track (plane CLIFF_Z): the cliff wall, its rock in tall leaning ribs, snow ledges with icicles, a frozen seep, the rim's
// cornice; at its foot the brick drain mouth (the sewer's way in, its grate already cut) and the halt where the Boss's men wait with
// lanterns. Over the rim, far back (HOTEL_Z), the hotel's back (factory.js backSprite: the same wall the climb goes up), hazed.
// Under the near edge (plane -60): Dec 6, a snow slope (it was a rock lip and a drop). Over everything (front): the lamps' light, the
// sign's halo, the hotel's few lit windows, then the fog in banks that only part in places.
// Every shape, colour, number and the halt itself mine, unseen.
import { sprite, stamp } from './heroes.js';
import { canvas, glow, light, seeded, vgrad, PHONE } from './paint.js';
import { onPlane, pr, sOf, VY } from './depth.js';
import { FACADE_W } from './factory.js';
import { frontSprite, drawFrontLive, beamSprite, AXIS } from './hotelfront.js';

const TAU = Math.PI * 2;
const GROUND_Y = 464;
export const CLIFF_Z = 150;
// Dec 5 (Adrian: the hotel faces here, its new front, hotelfront.js): nearer, right behind the rim on its terrace, bigger.
export const HOTEL_Z = 200;
export const STATION_Z = 100;
const TOP = -620;
const FOOT = GROUND_Y + 70;
const W = 1800;
// Baked sharper than before (Dec 5: 1.25 showed soft at the crane's zoom).
const PX = PHONE ? 1.2 : 1.7;
// The hotel on its plane: its terrace showing just over the rim (drawn at -590, the rim at about -578), its scale.
const HS = 0.72;
export const HOTEL_G = VY + (-590 - VY) / sOf(HOTEL_Z);
// Where the camera aims on the front (sprite units): a little right of the tower, halfway up the building and its sign.
const AIM = [AXIS + 190, -400];
// The halt's length.
export const ST_W = 760;
let tile = null;

// A wavy rim, periodic in W so the tile repeats with no seam.
const rimY = (x) => TOP + Math.sin((x / W) * TAU * 3) * 14 + Math.sin((x / W) * TAU * 7 + 1) * 6;

// Dec 5 (Adrian: "those cliff looks cheap and buggy ... textures are bad ... add more details ... on the cliff too"): the old face was
// courses of square blocks, upscaled. Now tall leaning buttresses of rock, each in facets (lit on the moon's side, shaded on the other)
// broken by benches at their own heights; dark gullies between them with snow streaks down them; long ledges slanting across under
// snow with firs holding on; an overhang with icicles; a frozen fall down the widest gully; mist high up; at the foot, talus fans out of
// the gullies, boulders, firs and the drift; along the rim, the cornice, boulders and a few pines. Baked sharper (PX). Every shape mine.
const ROCK = ['#2f3a55', '#2b3550', '#333f5b', '#29324b', '#303b57'];
function fir(g, x, y, h, snowy = true) {
  for (let k = 0; k < 3; k++) {
    const ty = y - h * (0.22 + k * 0.28);
    const hw = h * (0.34 - k * 0.08);
    g.fillStyle = '#0c121c';
    g.beginPath();
    g.moveTo(x, ty - h * 0.34);
    g.lineTo(x + hw, ty + h * 0.12);
    g.lineTo(x - hw, ty + h * 0.12);
    g.fill();
    if (!snowy) continue;
    g.fillStyle = 'rgba(176,192,220,.8)';
    g.beginPath();
    g.moveTo(x - 0.5, ty - h * 0.3);
    g.lineTo(x - hw * 0.25, ty - h * 0.02);
    g.lineTo(x - hw * 0.95, ty + h * 0.1);
    g.lineTo(x - hw * 0.5, ty + h * 0.02);
    g.fill();
  }
  g.fillStyle = '#0a0e16';
  g.fillRect(x - 1, y - h * 0.12, 2, h * 0.12);
}
function cliffTile() {
  const c = canvas(W * PX, (FOOT - TOP + 80) * PX);
  const g = c.getContext('2d');
  g.scale(PX, PX);
  g.translate(0, -(TOP - 60));
  const r = seeded(6061);
  const wrap = (fn) => {
    for (const d of [-W, 0, W]) {
      g.save();
      g.translate(d, 0);
      fn();
      g.restore();
    }
  };
  const poly = (pts, fill) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  // The body: the gullies' dark, which the buttresses stand in front of.
  g.fillStyle = vgrad(g, TOP, FOOT, [[0, '#1c2438'], [0.6, '#151c2c'], [1, '#0f1420']]);
  g.beginPath();
  g.moveTo(0, rimY(0));
  for (let x = 0; x <= W; x += 10) g.lineTo(x, rimY(x));
  g.lineTo(W, FOOT);
  g.lineTo(0, FOOT);
  g.fill();
  g.save();
  g.clip();
  // Three tiers of buttresses, each standing a step out from the one above (drawn top first, so each lower tier's crown laps over
  // the one above it with snow on it), their widths and joints their own so no line runs the cliff's whole height. Periodic in W.
  const tierY = [
    (x) => rimY(x),
    (x) => TOP + 330 + Math.sin((x / W) * TAU * 2 + 1) * 40 + Math.sin((x / W) * TAU * 5) * 16,
    (x) => TOP + 700 + Math.sin((x / W) * TAU * 3 + 2) * 50 + Math.sin((x / W) * TAU * 7 + 1) * 14,
  ];
  let cols = [];
  let gullies = [];
  const tierGullies = [];
  for (let tier = 0; tier < 3; tier++) {
  const ws = [];
  for (let sum = 0; sum < W - 60; ) {
    const w = (tier === 2 ? 110 : 80) + r() * (tier === 1 ? 160 : 220);
    ws.push(w);
    sum += w;
  }
  const k = W / ws.reduce((a, b) => a + b, 0);
  const shift = r() * 60;
  cols = [];
  for (let i = 0, x = shift; i < ws.length; x += ws[i] * k, i++) cols.push([x, ws[i] * k]);
  gullies = [];
  tierGullies.push(gullies);
  for (const [x0, w] of cols) {
    const low = tier ? (r() - 0.5) * 30 : r() < 0.4 ? 0 : 16 + r() * 110;
    const top = tierY[tier](x0 + w / 2) + low;
    const lean = (r() - 0.5) * 36;
    // Its sides: a jagged line, a jog every 30-70 down, sometimes a notch where a block has come away.
    const side = (x, sgn) => {
      const pts = [];
      let drift = 0;
      for (let y = top + 20; y < FOOT + 20; y += 24 + r() * 36) {
        const notch = r() < 0.3 ? sgn * (8 + r() * 18) : 0;
        drift = Math.max(-22, Math.min(22, drift + (r() - 0.5) * 18));
        pts.push([x + lean * ((y - top) / (FOOT - top)) + drift + (r() - 0.5) * 8, y]);
        // A notch: a wedge bitten out, its upper face flatter than its lower (never a box).
        if (notch) pts.push([pts.at(-1)[0] + notch, y + 10 + r() * 8], [pts.at(-1)[0] + notch * 0.2, y + 34 + r() * 16]);
      }
      pts.push([x + lean + (r() - 0.5) * 10, FOOT + 20]);
      return pts;
    };
    const Ls = side(x0 + 4, 1);
    const Rs = side(x0 + w - 4, -1);
    const fill = ROCK[Math.floor(r() * ROCK.length)];
    // Its crown: never a round cap; it slopes one way or the other, broken by a notch or a tooth.
    const tilt = (r() - 0.5) * 70;
    const cu = [0, 0.14 + r() * 0.12, 0.35 + r() * 0.15, 0.58 + r() * 0.12, 0.8 + r() * 0.1, 1];
    const crown = cu.map((u, i) => [x0 + 4 + (w - 8) * u, top + tilt * (u - 0.5) + (i === 0 || i === 5 ? 18 + r() * 22 : (r() - 0.3) * 22)]);
    // Facets: angled planes across it, each lighter or darker by which way it faces (the moon is up on the left).
    const planes = [];
    for (let y = top + 30; y < FOOT; y += 50 + r() * 120) {
      // A broken facet: five corners, no two sides parallel, wider at one end (never a box).
      const h = 60 + r() * 160;
      const xa = x0 + r() * w * 0.55;
      const xb = xa + w * (0.25 + r() * 0.4);
      const face = r();
      planes.push([[[xa + r() * 10, y + r() * 20], [xa + (xb - xa) * (0.4 + r() * 0.3), y - 10 - r() * 20], [xb, y + r() * 30], [xb - (xb - xa) * r() * 0.4, y + h], [xa - r() * 16, y + h * (0.55 + r() * 0.3)]], face]);
    }
    // Benches: short slanted breaks from one side, at their own heights; snow on some.
    const benches = [];
    for (let y = top + 70 + r() * 90; y < FOOT - 60; y += 80 + r() * 170) {
      const fromL = r() < 0.5;
      const len = w * (0.2 + r() * 0.25);
      const sn = r();
      const blen = sn < 0.55 ? len : len * 0.45;
      benches.push([y, (r() - 0.5) * 0.3, sn, fromL ? x0 + 4 : x0 + w - 4 - blen, blen]);
    }
    const crack = [0.3 + r() * 0.4, r()];
    gullies.push([x0 + w + lean * 0.5, 6 + r() * 12, r()]);
    wrap(() => {
      // The step down from the tier above: its shadow on the upper face just over this crown.
      if (tier) {
        g.fillStyle = 'rgba(3,5,10,.4)';
        g.beginPath();
        g.moveTo(crown[0][0], crown[0][1]);
        for (const p of crown) g.lineTo(p[0], p[1] - 3);
        for (const p of crown.slice().reverse()) g.lineTo(p[0], p[1] - 16);
        g.fill();
      }
      poly([...crown, ...Rs, ...Ls.slice().reverse()], fill);
      g.save();
      g.beginPath();
      g.moveTo(crown[0][0], crown[0][1]);
      for (const p of [...crown.slice(1), ...Rs, ...Ls.slice().reverse()]) g.lineTo(p[0], p[1]);
      g.closePath();
      g.clip();
      for (const [pts, face] of planes) poly(pts, face < 0.45 ? 'rgba(150,172,214,.09)' : 'rgba(5,8,16,.16)');
      // The moon down the left side, the shade down the right, both following the jagged sides.
      g.fillStyle = 'rgba(160,182,222,.16)';
      g.beginPath();
      g.moveTo(Ls[0][0], Ls[0][1]);
      for (const p of Ls) g.lineTo(p[0], p[1]);
      for (const p of Ls.slice().reverse()) g.lineTo(p[0] + 8 + w * 0.06, p[1]);
      g.fill();
      g.fillStyle = 'rgba(4,7,14,.42)';
      g.beginPath();
      g.moveTo(Rs[0][0], Rs[0][1]);
      for (const p of Rs) g.lineTo(p[0], p[1]);
      for (const p of Rs.slice().reverse()) g.lineTo(p[0] - 10 - w * 0.1, p[1]);
      g.fill();
      for (const [by, sl, sn, bx, len] of benches) {
        const a = bx;
        const b = bx + len;
        const yAt = (x) => by + (x - a) * sl;
        // Thickest where it leaves the buttress's side, dying away to nothing toward its free end (a lens floats).
        const fromL = bx < x0 + w / 2;
        const taper = (x) => {
          const u = Math.max(0, Math.min(1, (x - a) / len));
          const v = fromL ? 1 - u : u;
          return Math.min(1, v * 1.6) * Math.min(1, (fromL ? u : 1 - u) * 12 + 0.55);
        };
        g.fillStyle = sn < 0.55 ? 'rgba(4,6,12,.5)' : 'rgba(4,6,12,.28)';
        g.beginPath();
        for (let x = a; x <= b; x += 8) g.lineTo(x, yAt(x));
        for (let x = b; x >= a; x -= 8) g.lineTo(x, yAt(x) + taper(x) * (sn < 0.55 ? 10 : 6));
        g.fill();
        g.fillStyle = 'rgba(160,180,216,.22)';
        g.beginPath();
        for (let x = a; x <= b; x += 8) g.lineTo(x, yAt(x) - taper(x) * 1.6);
        for (let x = b; x >= a; x -= 8) g.lineTo(x, yAt(x));
        g.fill();
        if (sn < 0.55) {
          g.beginPath();
          for (let x = a; x <= b; x += 6) g.lineTo(x, yAt(x) - 0.5 - taper(x) ** 0.7 * (3 + sn * 6));
          for (let x = b; x >= a; x -= 6) g.lineTo(x, yAt(x) + 0.8);
          g.fillStyle = '#b6c2d8';
          g.fill();
          g.strokeStyle = 'rgba(236,243,252,.7)';
          g.lineWidth = 0.8;
          g.beginPath();
          for (let x = a + len * 0.15; x <= a + len * 0.65; x += 6) g.lineTo(x, yAt(x) - 1 - taper(x) ** 0.7 * (3 + sn * 6));
          g.stroke();
        }
      }
      // A crack or two down the face: short jogs.
      for (const [cu, cl] of [[crack[0], crack[1]], [1 - crack[0] * 0.7, 1 - crack[1]]]) {
        let cx = x0 + w * cu;
        let cy = top + 40 + cl * 160;
        g.strokeStyle = 'rgba(4,6,12,.55)';
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(cx, cy);
        for (let j = 0; j < 4 + Math.floor(cl * 4); j++) {
          cx += (j % 2 ? 6 : -5) + lean * 0.06 + (cl - 0.5) * 6;
          cy += 22 + cl * 18;
          g.lineTo(cx, cy);
        }
        g.stroke();
      }
      g.restore();
      // Snow lying along a lower tier's crown: the ledge the step makes.
      if (tier) {
        g.fillStyle = '#b4c0d6';
        g.beginPath();
        g.moveTo(crown[0][0], crown[0][1] + 2);
        for (const [i, p] of crown.entries()) g.lineTo(p[0], p[1] - (i && i < crown.length - 1 ? 3 + (i % 2) * 3 : 0.5));
        for (const p of crown.slice().reverse()) g.lineTo(p[0], p[1] + 2.5);
        g.fill();
        g.strokeStyle = 'rgba(236,243,252,.6)';
        g.lineWidth = 0.8;
        g.beginPath();
        for (const [i, p] of crown.slice(1, 4).entries()) g.lineTo(p[0], p[1] - 3.6 - ((i + 1) % 2) * 3);
        g.stroke();
        // A few firs holding on along the step.
        if (w > 120 && tilt > -20) for (let j = 0; j < 1 + Math.floor((w - 120) / 70); j++) fir(g, crown[2][0] + j * 22 - 10, crown[2][1] + j * 2 - 2, 14 + ((j * 13 + x0) % 22));
      }
    });
  }
  // The gullies between this tier's buttresses: a dark slot from the tier's top down, snow streaks running down it.
  for (const [gx, gw, gr] of gullies)
    wrap(() => {
      const gt = tierY[tier](gx) + 14;
      g.fillStyle = 'rgba(6,9,16,.55)';
      g.beginPath();
      const wob = (y) => Math.sin(y * 0.02 + gx) * 9 + Math.sin(y * 0.053 + gx * 2) * 5;
      for (let y = gt; y <= FOOT; y += 20) g.lineTo(gx - gw / 2 + wob(y), y);
      for (let y = FOOT; y >= gt; y -= 20) g.lineTo(gx + gw / 2 + wob(y) + Math.sin(y * 0.09) * 2, y);
      g.fill();
      for (let k2 = 0; k2 < 2; k2++) {
        const y0 = gt + 20 + ((gr * 300 + k2 * 160) % 220);
        const len = 30 + ((k2 * 97 + gr * 300) % 60);
        g.fillStyle = 'rgba(170,188,220,.14)';
        g.beginPath();
        g.moveTo(gx - 2.5, y0);
        g.quadraticCurveTo(gx + Math.sin(y0) * 3, y0 + len * 0.5, gx, y0 + len);
        g.quadraticCurveTo(gx + 1.5, y0 + len * 0.5, gx + 2.5, y0);
        g.fill();
      }
    });
  }
  // The frozen fall down the widest gully: columns of blue ice in ragged lengths, bright down their left edges, a curtain at its lip.
  {
    const fx = tierGullies[0][Math.floor(tierGullies[0].length / 2)][0];
    wrap(() => {
      const t0 = rimY(fx) + 30;
      g.fillStyle = 'rgba(30,44,70,.6)';
      g.beginPath();
      g.ellipse(fx, (t0 + FOOT) / 2, 24, (FOOT - t0) / 2, 0, 0, TAU);
      g.fill();
      for (let k2 = 0; k2 < 6; k2++) {
        const cx = fx - 14 + k2 * 5.5 + Math.sin(k2 * 2.3) * 4;
        const top = t0 + ((k2 * 37) % 40);
        const bot = FOOT - 30 - ((k2 * 53) % 140);
        const cw = 4 + ((k2 * 7) % 5);
        g.fillStyle = k2 % 3 ? 'rgba(150,182,224,.55)' : 'rgba(190,214,244,.65)';
        g.beginPath();
        g.moveTo(cx - cw / 2, top);
        g.lineTo(cx + cw / 2, top);
        g.quadraticCurveTo(cx + cw / 2 + 1, (top + bot) / 2, cx + cw * 0.3, bot);
        g.lineTo(cx, bot + 10);
        g.lineTo(cx - cw * 0.3, bot);
        g.quadraticCurveTo(cx - cw / 2 - 1, (top + bot) / 2, cx - cw / 2, top);
        g.fill();
        g.strokeStyle = 'rgba(236,246,255,.45)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(cx - cw / 2 + 0.5, top);
        g.quadraticCurveTo(cx - cw / 2, (top + bot) / 2, cx - cw * 0.25, bot);
        g.stroke();
      }
      // The ice's foot: a frozen pool spilling out over the drift.
      g.fillStyle = 'rgba(170,198,236,.45)';
      g.beginPath();
      g.ellipse(fx, FOOT - 54, 50, 9, 0, 0, TAU);
      g.fill();
    });
  }
  // Mist high on the face (it goes up into the fog under the hotel); the foot darker.
  g.fillStyle = vgrad(g, TOP, FOOT, [[0, 'rgba(120,138,176,.22)'], [0.35, 'rgba(120,138,176,.06)'], [0.7, 'rgba(0,0,0,0)'], [1, 'rgba(2,4,10,.3)']]);
  g.fillRect(0, TOP - 40, W, FOOT - TOP + 60);
  for (const my of [TOP + 260, TOP + 520]) for (let mx = 0; mx < W; mx += 300) for (const d of [-W, 0, W]) glow(g, '120,138,176', d + mx + (my % 200), my, 220, 0.1, 26);
  // The foot: talus fans out of the gullies (rubble, snow patched on it), boulders, firs and shrubs, the drift along it all.
  // Snow cones at the gullies' feet (what comes down them piles there): snow, a lee shade on the right, rocks poking through.
  for (const [gx] of tierGullies[2]) {
    const fw = 50 + r() * 70;
    const fh = 40 + r() * 50;
    const stones = [];
    for (let j = 0; j < 7; j++) {
      const u = 0.3 + r() * 0.7;
      stones.push([gx + (r() - 0.5) * fw * u * 1.6, FOOT - 46 - fh * (1 - u), 2 + u * 4 + r() * 2]);
    }
    wrap(() => {
      g.fillStyle = '#8693ad';
      g.beginPath();
      g.moveTo(gx - fw, FOOT - 36);
      g.quadraticCurveTo(gx - fw * 0.3, FOOT - 46 - fh * 0.7, gx, FOOT - 46 - fh);
      g.quadraticCurveTo(gx + fw * 0.3, FOOT - 46 - fh * 0.7, gx + fw, FOOT - 36);
      g.fill();
      g.fillStyle = 'rgba(30,40,64,.35)';
      g.beginPath();
      g.moveTo(gx, FOOT - 46 - fh);
      g.quadraticCurveTo(gx + fw * 0.3, FOOT - 46 - fh * 0.7, gx + fw, FOOT - 36);
      g.lineTo(gx + fw * 0.2, FOOT - 36);
      g.fill();
      for (const [sx, sy, sr] of stones) {
        g.fillStyle = '#1e2638';
        g.beginPath();
        g.ellipse(sx, sy, sr, sr * 0.6, 0, Math.PI, 0);
        g.fill();
      }
    });
  }
  wrap(() => {
    for (let x = 0; x < W; x += 50 + r() * 70) {
      const bw = 14 + r() * 30;
      const by = GROUND_Y - 4 - r() * 12;
      g.fillStyle = r() < 0.5 ? '#1a2133' : '#141a28';
      g.beginPath();
      g.ellipse(x, by, bw, bw * 0.55, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(150,172,214,.16)';
      g.beginPath();
      g.ellipse(x - bw * 0.3, by - bw * 0.2, bw * 0.5, bw * 0.25, -0.3, 0, TAU);
      g.fill();
      g.fillStyle = '#aebad0';
      g.beginPath();
      g.ellipse(x - bw * 0.1, by - bw * 0.45, bw * 0.75, bw * 0.2, 0, 0, TAU);
      g.fill();
    }
    for (let x = 30; x < W; x += 90 + r() * 160) {
      const n = 1 + Math.floor(r() * 3);
      for (let j = 0; j < n; j++) fir(g, x + j * (12 + r() * 10), GROUND_Y - 6 + r() * 4, 30 + r() * 46);
    }
    g.fillStyle = '#8f9cb5';
    g.beginPath();
    g.moveTo(0, FOOT);
    for (let x = 0; x <= W; x += 10) g.lineTo(x, GROUND_Y - 10 + Math.sin((x / W) * TAU * 5) * 5 + Math.sin((x / W) * TAU * 11) * 3);
    g.lineTo(W, FOOT);
    g.fill();
    g.fillStyle = 'rgba(236,243,252,.45)';
    g.beginPath();
    for (let x = 0; x <= W; x += 10) g.lineTo(x, GROUND_Y - 10 + Math.sin((x / W) * TAU * 5) * 5 + Math.sin((x / W) * TAU * 11) * 3);
    for (let x = W; x >= 0; x -= 10) g.lineTo(x, GROUND_Y - 8 + Math.sin((x / W) * TAU * 5) * 5 + Math.sin((x / W) * TAU * 11) * 3);
    g.fill();
  });
  g.restore();
  // The rim's cornice: snow lipping over, lit, its shadow on the face under it; boulders and a few pines along it.
  g.fillStyle = 'rgba(3,5,10,.5)';
  g.beginPath();
  for (let x = 0; x <= W; x += 8) g.lineTo(x, rimY(x) + 4);
  for (let x = W; x >= 0; x -= 8) g.lineTo(x, rimY(x) + 16 + Math.sin(x * 0.011) * 6 + Math.sin(x * 0.031) * 3);
  g.fill();
  const rims = [];
  for (let x = 40; x < W; x += 120 + r() * 240) rims.push([x, r(), r()]);
  wrap(() => {
    for (const [x, a, b] of rims) {
      if (a < 0.5) {
        g.fillStyle = '#1c2438';
        g.beginPath();
        g.ellipse(x, rimY(x) - 6, 16 + b * 20, 9 + b * 6, 0, 0, TAU);
        g.fill();
      } else {
        fir(g, x, rimY(x) - 2, 22 + b * 34);
        if (b < 0.5) fir(g, x + 14, rimY(x + 14) - 1, 16 + a * 14);
      }
    }
  });
  // The cornice: thick where the wind piled it, thin to nothing where rock breaks through, its underside a soft overhang.
  const thick = (x) => Math.max(0, 0.55 + 0.45 * Math.sin((x / W) * TAU * 4 + 0.7) + 0.25 * Math.sin((x / W) * TAU * 11));
  const cTop = (x) => rimY(x) - 2 - thick(x) * 7;
  const cBot = (x) => rimY(x) + 1 + thick(x) * (5 + Math.sin(x * 0.07) * 2);
  g.fillStyle = '#aab6cc';
  g.beginPath();
  for (let x = 0; x <= W; x += 8) g.lineTo(x, cTop(x));
  for (let x = W; x >= 0; x -= 8) g.lineTo(x, cBot(x));
  g.fill();
  g.fillStyle = 'rgba(232,240,252,.6)';
  g.beginPath();
  for (let x = 0; x <= W; x += 8) g.lineTo(x, cTop(x));
  for (let x = W; x >= 0; x -= 8) g.lineTo(x, cTop(x) + 1.4 * thick(x));
  g.fill();
  // Rock through the thin places.
  for (let x = 30; x < W; x += 90) {
    if (thick(x) > 0.3) continue;
    g.fillStyle = '#26304a';
    g.beginPath();
    g.ellipse(x, rimY(x) - 1, 12 + (x % 9), 5, 0, Math.PI, 0);
    g.fill();
  }
  // Icicles hanging off the cornice's lip.
  g.fillStyle = 'rgba(196,214,240,.55)';
  for (let x = 4; x < W; x += 9 + ((x * 17) % 23)) {
    if (thick(x) < 0.6) continue;
    const il = (2 + ((x * 29) % 17) * (((x * 7) % 5) / 4)) * thick(x);
    const y = cBot(x) - 1;
    g.beginPath();
    g.moveTo(x - 1.2, y);
    g.lineTo(x + 1.2, y);
    g.lineTo(x, y + il);
    g.fill();
  }
  return c;
}

// Dec 6 (Adrian: "on the bottom of my screen there shouldnt be a cliff or i shouldnt see stone there, instead all should be snow"): under
// the near edge, where the rock lip and the drop were, the bank's snow runs on down toward us: a slope of drifts, each with a lit crest
// and its lee in shade, snow humped over buried rocks, dry grass through it, loose snow streaked by the wind. Periodic in DW.
const DW = 1000;
const DH = 560;
// Where the snow starts eating into the bank (its left end), so it comes in as drifts, not a line.
const EW = 600;
function snowTile() {
  const c = canvas(DW * PX, DH * PX);
  const g = c.getContext('2d');
  g.scale(PX, PX);
  const r = seeded(7272);
  const wrap = (fn) => {
    for (const d of [-DW, 0, DW]) fn(d);
  };
  g.fillStyle = vgrad(g, 0, DH, [[0, '#b4c0d5'], [0.06, '#a0adc5'], [0.3, '#8592ad'], [0.7, '#6b7792'], [1, '#56617b']]);
  g.fillRect(0, 0, DW, DH);
  // Drifts: wavy crests further apart the nearer they are, each only a few hundred long and tapering out at both ends (Dec 6, /rate:
  // contours running the whole width read as water); a lit crest on each, its lee in shade below it.
  for (let k = 0; k < 8; k++) {
    const y0 = 16 + k * 14 + k * k * 7;
    const f1 = 2 + Math.floor(r() * 3);
    const f2 = 5 + Math.floor(r() * 4);
    const p1 = r() * TAU;
    const p2 = r() * TAU;
    const amp = 4 + k * 1.5;
    const wave = (x) => y0 + Math.sin((x / DW) * TAU * f1 + p1) * amp + Math.sin((x / DW) * TAU * f2 + p2) * amp * 0.35;
    for (let x0 = r() * 120; x0 < DW; ) {
      const len = 140 + r() * 300;
      const deep = 5 + k * 0.9 + r() * (4 + k);
      wrap((d) => {
        // e: 0 at the drift's ends, 1 in its middle.
        const e = (x) => Math.sin(Math.PI * Math.min(1, Math.max(0, (x - x0) / len)));
        g.fillStyle = `rgba(30,42,70,${(0.15 - k * 0.008).toFixed(3)})`;
        g.beginPath();
        for (let x = x0; x <= x0 + len; x += 8) g.lineTo(d + x, wave(x) + 0.5);
        for (let x = x0 + len; x >= x0; x -= 8) g.lineTo(d + x, wave(x) + 0.5 + deep * e(x));
        g.fill();
        g.fillStyle = `rgba(232,240,252,${(0.42 - k * 0.03).toFixed(3)})`;
        g.beginPath();
        for (let x = x0; x <= x0 + len; x += 8) g.lineTo(d + x, wave(x) - 1.3 * e(x));
        for (let x = x0 + len; x >= x0; x -= 8) g.lineTo(d + x, wave(x) + 0.6 * e(x));
        g.fill();
      });
      x0 += len + 40 + r() * 160;
    }
  }
  // Snow humped over buried rocks: a dome, its shade toward the right, now and then the rock's dark crown peeking out.
  for (let k = 0; k < 9; k++) {
    const x = r() * DW;
    const y = 30 + r() * 300;
    const w = 14 + r() * 18 + y * 0.05;
    const peek = r() < 0.4;
    wrap((d) => {
      g.fillStyle = 'rgba(28,38,62,.22)';
      g.beginPath();
      g.ellipse(d + x + w * 0.25, y + 2, w * 1.2, w * 0.18, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(214,226,242,.55)';
      g.beginPath();
      g.ellipse(d + x, y, w, w * 0.32, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = 'rgba(40,52,82,.16)';
      g.beginPath();
      g.ellipse(d + x + w * 0.3, y, w * 0.6, w * 0.26, 0, Math.PI * 1.4, 0);
      g.lineTo(d + x + w * 0.3, y);
      g.fill();
      if (peek) {
        g.fillStyle = '#2f3749';
        g.beginPath();
        g.moveTo(d + x - w * 0.3, y - w * 0.22);
        g.lineTo(d + x - w * 0.05, y - w * 0.36);
        g.lineTo(d + x + w * 0.25, y - w * 0.24);
        g.lineTo(d + x + w * 0.1, y - w * 0.16);
        g.fill();
      }
    });
  }
  // Dry grass through the snow, thicker near the top.
  for (let k = 0; k < 26; k++) {
    const x = r() * DW;
    const y = 10 + Math.pow(r(), 1.6) * 260;
    const n = 4 + Math.floor(r() * 5);
    const hs = 5 + r() * 6 + y * 0.02;
    wrap((d) => {
      for (let j = 0; j < n; j++) {
        const bx = d + x + (j - n / 2) * 1.6;
        const lean = (j - n / 2) * 1.2 + 1.5;
        g.strokeStyle = j % 3 ? '#8a7f5e' : '#6e664c';
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(bx, y);
        g.quadraticCurveTo(bx + lean * 0.3, y - hs * 0.6, bx + lean, y - hs * (0.7 + (j % 2) * 0.3));
        g.stroke();
      }
      g.fillStyle = 'rgba(200,212,230,.7)';
      g.beginPath();
      g.ellipse(d + x, y, n * 1.4, 1.4, 0, 0, TAU);
      g.fill();
    });
  }
  // Loose snow the wind has streaked across.
  for (let k = 0; k < 14; k++) {
    const x = r() * DW;
    const y = 20 + r() * 380;
    const len = 40 + r() * 90;
    wrap((d) => {
      g.fillStyle = 'rgba(236,242,252,.14)';
      g.beginPath();
      g.ellipse(d + x, y, len, 1.2 + r() * 0.8, -0.02, 0, TAU);
      g.fill();
    });
  }
  // Right under the bank's shoulder: its shade, wavering.
  g.fillStyle = 'rgba(24,34,58,.14)';
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x <= DW; x += 10) g.lineTo(x, 2 + Math.abs(Math.sin((x / DW) * TAU * 6)) * 6 + Math.sin((x / DW) * TAU * 13) * 2);
  g.lineTo(DW, 0);
  g.fill();
  return c;
}
// The snow's left end: the tile's first EW, fading in along a slant (further left at the top, where the bank's snow already is) and
// broken into patches, so the bank's own rock shows through the gaps before the snow takes it all.
function snowEnd(tile) {
  const c = canvas(EW * PX, DH * PX);
  const g = c.getContext('2d');
  g.drawImage(tile, 0, 0, EW * PX, DH * PX, 0, 0, EW * PX, DH * PX);
  g.scale(PX, PX);
  g.globalCompositeOperation = 'destination-in';
  const f = g.createLinearGradient(0, 0, EW, EW * 0.4);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(0.18, 'rgba(0,0,0,0)');
  f.addColorStop(0.78, 'rgba(0,0,0,1)');
  f.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = f;
  g.fillRect(0, 0, EW, DH);
  g.globalCompositeOperation = 'destination-out';
  const r = seeded(7373);
  for (let k = 0; k < 34; k++) {
    const x = EW * (0.12 + r() * 0.58);
    const y = r() * DH * 0.8;
    const rad = 18 + r() * 46;
    g.save();
    g.translate(x, y);
    g.scale(1.8, 0.6);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    q.addColorStop(0, `rgba(0,0,0,${(0.5 + r() * 0.4).toFixed(2)})`);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(-rad, -rad, rad * 2, rad * 2);
    g.restore();
  }
  return c;
}

// The drain mouth in the cliff's foot: a brick arch, the dark inside, its grate cut and bent open, ice down the sill.
export const drainSprite = () =>
  sprite('hc-drain', [-60, -80, 120, 92], (g) => {
    const R = 34;
    const cy = -8;
    g.save();
    g.translate(0, cy);
    for (let k = 0; k <= 14; k++) {
      const a = Math.PI + (k / 14) * Math.PI;
      g.save();
      g.rotate(a);
      g.fillStyle = k % 2 ? '#3b2f28' : '#46372d';
      g.fillRect(R, -4, 11, 7.5);
      g.restore();
    }
    g.restore();
    g.fillStyle = '#050608';
    g.beginPath();
    g.moveTo(-R, 6);
    g.arc(0, cy, R, Math.PI, 0);
    g.lineTo(R, 6);
    g.fill();
    // The grate: three bars left standing, the rest cut and swung out, their cut ends bright.
    g.strokeStyle = '#2b2e34';
    g.lineWidth = 2.4;
    for (const x of [-22, -12]) {
      g.beginPath();
      g.moveTo(x, cy - Math.sqrt(R * R - x * x) + 2);
      g.lineTo(x, 6);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(26, cy - 20);
    g.quadraticCurveTo(40, -4, 52, 4);
    g.moveTo(18, cy - 28);
    g.quadraticCurveTo(38, -12, 46, 6);
    g.stroke();
    g.fillStyle = '#c9d2df';
    g.fillRect(-23, 2, 2.4, 1.4);
    g.fillRect(50, 3, 2, 1.4);
    g.fillStyle = 'rgba(160,184,216,.5)';
    g.fillRect(-R, 4, R * 2, 3);
  });

// The cliff's rock for a closer shot (sewer.js's way in): the tile scaled by k, repeated across x0..x0+w, its top at top.
export function cliffFace(g, x0, top, w, k) {
  tile ??= cliffTile();
  const tw = W * k;
  const th = (FOOT - TOP + 80) * k;
  // Each tile but the last reaches one unit over the next: edge to edge, their anti-aliased edges left a hairline at the join.
  for (let x = x0; x < x0 + w; x += tw) {
    const sw = Math.min(tw, x0 + w - x);
    g.drawImage(tile, 0, 0, (sw / k) * PX, tile.height, x, top, sw + (x + tw < x0 + w ? 1 : 0), th);
  }
}
// The halt at the cliff's foot: a stone platform, a timber shelter with a lit window, two lamp posts, the Boss's men in long coats.
export const MEN = [[70, 1], [150, -1], [590, 1], [668, -1]];
export const LAMPS = [110, 560];
const haltSprite = () =>
  sprite('hc-halt', [-20, GROUND_Y - 140, ST_W + 40, 150], (g) => {
    const r = seeded(919);
    const y0 = GROUND_Y - 26;
    // The platform's front: dressed stone, joints that wander, snow along its lip.
    g.fillStyle = '#2a3140';
    g.fillRect(0, y0, ST_W, 26);
    for (let x = 0; x < ST_W; x += 40 + r() * 20) {
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(x, y0 + 4 + r() * 4, 1.3, 18);
    }
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(0, y0 + 13, ST_W, 1);
    g.fillStyle = '#c3cee0';
    g.beginPath();
    g.moveTo(-4, y0 + 2);
    for (let x = -4; x <= ST_W + 4; x += 10) g.lineTo(x, y0 - 3 - Math.abs(Math.sin(x * 0.07)) * 3);
    g.lineTo(ST_W + 4, y0 + 3);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.fillRect(-4, y0 - 3, ST_W + 8, 1);
    // The shelter: timber walls, a pitched roof under snow, a lit window.
    const sx = 260;
    const sw = 170;
    g.fillStyle = '#271d16';
    g.fillRect(sx, y0 - 62, sw, 62);
    for (let x = sx + 8; x < sx + sw; x += 11) {
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(x, y0 - 60, 1, 60);
    }
    g.fillStyle = '#ffcf86';
    g.fillRect(sx + 26, y0 - 46, 30, 20);
    g.fillStyle = '#271d16';
    g.fillRect(sx + 40, y0 - 46, 2, 20);
    g.fillStyle = '#16110d';
    g.fillRect(sx + 110, y0 - 50, 26, 50);
    g.fillStyle = '#1a1410';
    g.beginPath();
    g.moveTo(sx - 12, y0 - 60);
    g.lineTo(sx + sw / 2, y0 - 92);
    g.lineTo(sx + sw + 12, y0 - 60);
    g.fill();
    g.fillStyle = '#c8d3e6';
    g.beginPath();
    g.moveTo(sx - 14, y0 - 61);
    g.lineTo(sx + sw / 2, y0 - 95);
    g.lineTo(sx + sw + 14, y0 - 61);
    g.lineTo(sx + sw + 4, y0 - 64);
    g.lineTo(sx + sw / 2, y0 - 90);
    g.lineTo(sx - 4, y0 - 64);
    g.fill();
    // Lamp posts.
    for (const lx of LAMPS) {
      g.fillStyle = '#141619';
      g.fillRect(lx - 1.6, y0 - 86, 3.2, 86);
      g.fillRect(lx - 5, y0 - 4, 10, 4);
      g.fillRect(lx - 6, y0 - 98, 12, 3);
      g.fillStyle = '#ffd890';
      g.fillRect(lx - 4.5, y0 - 95, 9, 9);
      g.fillStyle = '#141619';
      g.fillRect(lx - 0.5, y0 - 95, 1, 9);
    }
    // The men: long coats, hats, backlit, nearly black; one lifting his lantern.
    for (const [mx, f] of MEN) {
      g.save();
      g.translate(mx, y0);
      g.scale(f, 1);
      g.fillStyle = '#07080b';
      g.beginPath();
      g.moveTo(-6, 0);
      g.lineTo(-7, -20);
      g.quadraticCurveTo(-7, -27, 0, -27);
      g.quadraticCurveTo(7, -27, 6, -20);
      g.lineTo(7, 0);
      g.fill();
      g.beginPath();
      g.arc(0, -30, 4, 0, TAU);
      g.fill();
      g.fillRect(-6.5, -34, 13, 1.6);
      g.fillRect(-3.5, -38, 7, 4);
      g.fillStyle = 'rgba(170,184,210,.25)';
      g.fillRect(-7, -26, 1, 24);
      g.restore();
    }
  });

// Fog: one soft bank, baked once, drawn in drifting layers.
const fogSprite = () =>
  sprite('hc-fog', [-600, -150, 1200, 300], (g) => {
    const r = seeded(3131);
    // Flattened blobs, every one inside the box (a blob cut by the box's edge showed as a ruled line in the sky).
    for (let k = 0; k < 26; k++) {
      const x = -460 + r() * 920;
      const y = (r() - 0.5) * 50;
      const rad = 50 + r() * 70;
      g.save();
      g.translate(x, y);
      g.scale(1, 0.62);
      const f = g.createRadialGradient(0, 0, 0, 0, 0, rad);
      f.addColorStop(0, 'rgba(150,164,192,.56)');
      f.addColorStop(0.6, 'rgba(140,154,184,.26)');
      f.addColorStop(1, 'rgba(140,154,184,0)');
      g.fillStyle = f;
      g.fillRect(-rad, -rad, rad * 2, rad * 2);
      g.restore();
    }
  });

let snow = null;
let snowL = null;
// c: { a, b, st, drain, hotel } route units; s: the route's offset now (t V). A thing at route R is at world x R - s on its plane.

// Dec 6 (Adrian: the cliff's left end, the one seen first, "more natural looking, how cliff actually works"; it came in too fast): the
// wall no longer ends on one buttress standing out of flat land. It steps down to the left as a spur of five tiers, each a different width
// and rise, their faces leaning, a bench of snow on each with firs holding on, down to a toe of snow-buried talus at the track. The far
// valley shows over the low tiers, so the wall grows across the screen instead of arriving. SPUR_W left of c.a; [x from the toe, height
// over the ground]. The last point is over the wall's own rim, where its cornice takes over.
export const SPUR_W = 1720;
const TILE_PH = 674;
const SPUR = (() => {
  // The toe: talus under snow, sloping up out of the ground; a wide bench tilted up; a tall narrow block; a notch where a gully comes
  // down; a long ramp of a bench with a small step in it; a short one; the wall.
  const keys = [
    [0, -70], [100, -58], [190, -40], [260, -22], [300, -12],
    [380, 8], [470, 30], [550, 52], [600, 64],
    [618, 96], [632, 118], [680, 128], [770, 146], [840, 150],
    [822, 214], [840, 290], [860, 352], [880, 380], [950, 388], [990, 384], [1006, 370], [1020, 372],
    [1038, 430], [1052, 470], [1100, 500], [1170, 532], [1240, 548], [1256, 590], [1272, 604], [1340, 612], [1400, 606],
    [1420, 690], [1436, 760], [1460, 812], [1488, 830], [1560, 846], [1630, 860],
    [1656, 940], [1680, 1010], [1710, 1074], [1746, 1118], [1800, 1170],
  ];
  const r = seeded(8181);
  const out = [];
  // Each step cut into short jagged pieces: risers jog more than benches, so no edge runs straight.
  for (let i = 0; i < keys.length - 1; i++) {
    const [x0, h0] = keys[i];
    const [x1, h1] = keys[i + 1];
    const steep = Math.abs(h1 - h0) > (x1 - x0) * 0.8;
    const n = steep ? 3 : 4;
    for (let k = 0; k < n; k++) {
      const u = k / n;
      const j = k === 0 ? 0 : steep ? 7 : 2.5;
      out.push([x0 + (x1 - x0) * u + (r() - 0.5) * j, h0 + (h1 - h0) * u + (r() - 0.5) * j]);
    }
  }
  out.push(keys.at(-1));
  return out;
})();
// Firs on the benches: [x from the toe, height].
const SPUR_FIRS = [[720, 34], [752, 44], [950, 30], [1130, 40], [1180, 32], [1360, 46], [1580, 38]];
const spurH = (x) => {
  for (let i = 1; i < SPUR.length; i++) if (SPUR[i][0] >= x) return SPUR[i - 1][1] + (SPUR[i][1] - SPUR[i - 1][1]) * ((x - SPUR[i - 1][0]) / (SPUR[i][0] - SPUR[i - 1][0] || 1));
  return SPUR.at(-1)[1];
};

// Behind the track: the wall, the drain, the halt, the hotel over the rim.
export function drawCliffBack(g, view, vx, s, c) {
  tile ??= cliffTile();
  const l = view.l - 400;
  const right = view.l + view.w + 400;
  // The hotel first, far back, so the rim hides its foot.
  onPlane(g, vx, HOTEL_Z, () => {
    const hx = c.hotel - s;
    g.save();
    g.translate(hx - (FACADE_W * HS) / 2, HOTEL_G);
    g.scale(HS, HS);
    stamp(g, frontSprite());
    g.restore();
  });
  onPlane(g, vx, CLIFF_Z, () => {
    const a = c.a - s;
    const b = c.b - s;
    const toe = a - SPUR_W;
    const x0 = Math.max(toe, vx + (l - vx) / sOf(CLIFF_Z) - 20);
    const x1 = Math.min(b, vx + (right - vx) / sOf(CLIFF_Z) + 20);
    if (x1 > x0) {
      g.save();
      g.beginPath();
      g.moveTo(toe, FOOT);
      for (const [x, h] of SPUR) g.lineTo(toe + x, GROUND_Y - h);
      g.lineTo(b, TOP - 60);
      g.lineTo(b, FOOT);
      g.closePath();
      g.clip();
      // The tile's phase (Dec 6): its frozen seep falls in the toe, where the clip takes it, not down a tier's corner from its bench.
      const ph = a - TILE_PH;
      const sx = Math.floor((x0 - ph) / W) * W + ph;
      // Each tile a hair wider than its step so no seam shows where two meet.
      for (let x = sx; x < x1; x += W) g.drawImage(tile, x - 1, TOP - 60, W + 2, FOOT - TOP + 80);
      if (toe + SPUR_W + 100 > x0) spurShade(g, toe);
      g.restore();
      if (toe + SPUR_W + 100 > x0) drawSpur(g, toe);
    }
    const dx = c.drain - s;
    if (dx > x0 - 80 && dx < x1 + 80) stamp(g, drainSprite(), dx, GROUND_Y - 8);
  });
  drawProps(g, view, vx, s, c, false);
}

// The spur's snow (Dec 6): a band along its whole edge, thick on the benches and only a rime on the risers; under each bench's snow its
// shade on the face; the firs.
function spurEdge(toe) {
  const top = [];
  const bot = [];
  for (let i = 0; i < SPUR.length; i++) {
    const [x, h] = SPUR[i];
    const [px, ph] = SPUR[Math.max(0, i - 1)];
    const [nx, nh] = SPUR[Math.min(SPUR.length - 1, i + 1)];
    const slope = Math.abs(nh - ph) / Math.max(1, nx - px);
    const flat = Math.max(0, 1 - slope / 0.9);
    // Tapered to nothing at the toe's tip.
    const th = (1.6 + flat * (6 + Math.abs(Math.sin(x * 0.07)) * 6)) * Math.min(1, i / 4);
    top.push([toe + x, GROUND_Y - h - (1.5 + flat * 2) * Math.min(1, i / 4)]);
    bot.push([toe + x, GROUND_Y - h + th]);
  }
  // The snow stops a few points short of the end, where the wall's cornice takes over.
  return [top, bot, SPUR.length - 4];
}
// Under each bench's snow, its shade on the face (drawn inside the rock's clip, so none of it hangs under the toe in the air).
function spurShade(g, toe) {
  const [top, bot, n] = spurEdge(toe);
  g.fillStyle = 'rgba(3,5,10,.28)';
  g.beginPath();
  g.moveTo(...bot[0]);
  for (let i = 0; i < n; i++) g.lineTo(bot[i][0], bot[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1] + 4 + (bot[i][1] - top[i][1]) * 0.9);
  g.fill();
}
function drawSpur(g, toe) {
  const [top, bot, n] = spurEdge(toe);
  g.fillStyle = '#c3cee0';
  g.beginPath();
  g.moveTo(...top[0]);
  for (let i = 0; i < n; i++) g.lineTo(top[i][0], top[i][1]);
  for (let i = n - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]);
  g.fill();
  g.strokeStyle = 'rgba(236,242,252,.7)';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let i = 0; i < n; i++) (i ? g.lineTo(top[i][0], top[i][1]) : g.moveTo(top[i][0], top[i][1]));
  g.stroke();
  for (const [x, h] of SPUR_FIRS) fir(g, toe + x, GROUND_Y - spurH(x) + 2, h);
}

// Dec 5 (Adrian: "add more details on the natural landscape of below the cliff (where you landed)"): the banks either side of the track,
// route-fixed in cells: snowed-over boulders, dry grass through the snow, juniper mounds, small firs, an old marker post, a sleeper left
// half buried. Each kind baked once; where each goes is the cell's own seed. The bank in front of the track keeps clear where you roll.
const PROPS = {
  // A boulder half under the snow: a low dome, lit on the moon's side, the snow lying over its crown and down its shoulders, the drift
  // banked round its foot so it sits in the snow, not on it.
  rock: (v) =>
    sprite('hc-rock' + v, [-34, -26, 68, 32], (g) => {
      const w = 12 + v * 5;
      const h = w * 0.58;
      g.fillStyle = 'rgba(20,26,40,.35)';
      g.beginPath();
      g.ellipse(w * 0.2, 1, w * 1.25, 3, 0, 0, TAU);
      g.fill();
      g.fillStyle = v % 2 ? '#4a5368' : '#424a5e';
      g.beginPath();
      g.ellipse(0, 0, w, h, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.ellipse(w * 0.35, 0, w * 0.65, h * 0.8, 0, Math.PI * 1.35, 0);
      g.lineTo(w * 0.35, 0);
      g.fill();
      g.fillStyle = '#d6e0ee';
      g.beginPath();
      g.ellipse(0, -h * 0.05, w * 0.92, h * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92);
      g.quadraticCurveTo(w * 0.2, -h * 0.55, -w * 0.85, -h * 0.4);
      g.fill();
      g.fillStyle = '#c4cfe0';
      g.beginPath();
      g.moveTo(-w * 1.3, 1);
      g.quadraticCurveTo(-w * 0.9, -h * 0.35, -w * 0.5, -1);
      g.lineTo(w * 0.6, -1);
      g.quadraticCurveTo(w * 1, -h * 0.25, w * 1.3, 1);
      g.closePath();
      g.fill();
    }),
  tuft: (v) =>
    sprite('hc-tuft' + v, [-14, -18, 28, 20], (g) => {
      const q = seeded(40 + v);
      for (let k = 0; k < 9; k++) {
        const x = (q() - 0.5) * 14;
        const h = 7 + q() * 9;
        const lean = (q() - 0.5) * 8;
        g.strokeStyle = k % 3 ? '#8a7f5e' : '#6e664c';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(x, 0);
        g.quadraticCurveTo(x + lean * 0.3, -h * 0.6, x + lean, -h);
        g.stroke();
      }
      g.fillStyle = '#c4cfe0';
      g.beginPath();
      g.ellipse(0, 0, 9, 2.2, 0, 0, TAU);
      g.fill();
    }),
  bush: (v) =>
    sprite('hc-bush' + v, [-24, -22, 48, 24], (g) => {
      const w = 12 + v * 4;
      for (const [dx, rr, c] of [[-w * 0.45, w * 0.55, '#1e2a26'], [w * 0.4, w * 0.5, '#1a2420'], [0, w * 0.7, '#22302b']]) {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(dx, -rr * 0.6, rr, rr * 0.75, 0, Math.PI, 0);
        g.lineTo(dx + rr, 0);
        g.lineTo(dx - rr, 0);
        g.fill();
        g.fillStyle = 'rgba(214,224,238,.85)';
        g.beginPath();
        g.ellipse(dx - rr * 0.15, -rr * 1.15, rr * 0.75, rr * 0.28, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#c4cfe0';
      g.beginPath();
      g.ellipse(0, 0, w * 1.1, 2.4, 0, 0, TAU);
      g.fill();
    }),
  fir: (v) => sprite('hc-fir' + v, [-24, -70, 48, 72], (g) => fir(g, 0, 0, 34 + v * 8)),
  post: () =>
    sprite('hc-post', [-10, -40, 20, 42], (g) => {
      g.save();
      g.rotate(0.14);
      g.fillStyle = '#3a2c20';
      g.fillRect(-2.2, -34, 4.4, 34);
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(0.8, -34, 1.4, 34);
      g.fillStyle = '#7a1e18';
      g.fillRect(-2.2, -30, 4.4, 4);
      g.fillStyle = '#d6e0ee';
      g.beginPath();
      g.ellipse(0, -34.5, 3.6, 1.8, 0, 0, TAU);
      g.fill();
      g.restore();
      g.fillStyle = '#c4cfe0';
      g.beginPath();
      g.ellipse(0, 0, 7, 2, 0, 0, TAU);
      g.fill();
    }),
};
const CELL = 90;
// The props in a cell: [kind sprite, x, z]; near: in front of the track (z -24 to -56) or far, behind it (z 118 to 142).
function cellProps(i, near) {
  const q = seeded(((i % 9973) + 9973) * 7 + (near ? 1 : 2));
  const out = [];
  const n = near ? (q() < 0.35 ? 0 : 1 + Math.floor(q() * 2)) : 1 + Math.floor(q() * 3);
  for (let k = 0; k < n; k++) {
    const u = q();
    const x = i * CELL + q() * CELL;
    const z = near ? -24 - q() * 32 : 118 + q() * 24;
    const v = Math.floor(q() * 4);
    const kind = near
      ? u < 0.36 ? PROPS.tuft(v) : u < 0.64 ? PROPS.rock(v) : u < 0.93 ? PROPS.bush(v % 3) : PROPS.post()
      : u < 0.42 ? PROPS.fir(v) : u < 0.7 ? PROPS.rock(v) : u < 0.88 ? PROPS.bush(v % 3) : PROPS.tuft(v);
    out.push([kind, x, z]);
  }
  return out;
}
function drawProps(g, view, vx, s, c, near) {
  const zs = near ? -40 : 130;
  const sc = sOf(zs);
  const l = vx + (view.l - 80 - vx) / sc + s;
  const right = vx + (view.l + view.w + 80 - vx) / sc + s;
  const list = [];
  for (let i = Math.floor(Math.max(l, c.a - SPUR_W + 300) / CELL); i <= Math.floor(Math.min(right, c.b - 200) / CELL); i++)
    for (const p of cellProps(i, near)) {
      // Clear of where you land and roll, of the drain and the halt.
      if (near && p[1] > c.land - 60 && p[1] < c.land + 160) continue;
      if (!near && ((p[1] > c.drain - 90 && p[1] < c.drain + 90) || (p[1] > c.st - 40 && p[1] < c.st + ST_W + 40))) continue;
      list.push(p);
    }
  list.sort((a, b) => b[2] - a[2]);
  for (const [spr, x, z] of list) onPlane(g, vx, z, () => stamp(g, spr, x - s, GROUND_Y));
}

// The halt, then under the near edge: the drop.
export function drawCliffNear(g, view, vx, s, c) {
  snow ??= snowTile();
  snowL ??= snowEnd(snow);
  // The halt stands on the bank's far side (drawn after the bank's top, before the track's near edge).
  onPlane(g, vx, STATION_Z, () => stamp(g, haltSprite(), c.st - s, 0));
  drawProps(g, view, vx, s, c, true);
  onPlane(g, vx, -60, () => {
    // From a little in from the spur's toe to the wall's right end.
    const a = c.a - SPUR_W + 100 - s;
    const b = c.b - s;
    const l = vx + (view.l - 60 - vx) / sOf(-60);
    const right = vx + (view.l + view.w + 60 - vx) / sOf(-60);
    const x0 = Math.max(a, l);
    const x1 = Math.min(b, right);
    if (x1 <= x0) return;
    if (x0 < a + EW) g.drawImage(snowL, a, GROUND_Y + 4, EW, DH);
    for (let x = Math.floor((Math.max(x0, a + EW) - a) / 100) * 100 + a; x < x1; x += 100) {
      g.globalAlpha = Math.min(1, Math.max(0, (b - x - 50) / 300));
      const u = (((x - a) % DW) + DW) % DW;
      const w = Math.min(100, DW - u);
      g.drawImage(snow, u * PX, 0, w * PX, DH * PX, x, GROUND_Y + 4, w, DH);
      if (w < 100) g.drawImage(snow, 0, 0, (100 - w) * PX, DH * PX, x + w, GROUND_Y + 4, 100 - w, DH);
    }
    g.globalAlpha = 1;
  });
}

// Over everything: the halt's lamps and lanterns, the hotel's lit windows and sign through the fog, the fog itself.
// fog: 0 the banks at their thinnest (the gaps open), 1 shut. now: ms.
export function drawCliffFront(g, vx, s, c, now, fog, blind = null) {
  // The halt's lamps and the lanterns (one swinging).
  const hy = GROUND_Y - 26;
  for (const lx of LAMPS) {
    const [px, py] = pr(vx, c.st - s + lx, hy - 90, STATION_Z);
    light(g, '255,200,130', px, py, 70, 0.32);
    light(g, '255,214,150', px, py, 14, 0.7);
  }
  for (const [i, [mx, f]] of MEN.entries()) {
    const sw = i === 2 ? Math.sin(now / 260) * 10 : 0;
    const [px, py] = pr(vx, c.st - s + mx + f * 9 + sw, hy - 14 - (i === 2 ? 14 : 0), STATION_Z);
    light(g, '255,176,96', px, py, 26, 0.45);
    g.fillStyle = '#ffcc7a';
    g.fillRect(px - 1.5, py - 2, 3, 4);
  }
  // The hotel: its lights (hotelfront.js), then the fog, then the sign's halo again over the fog (light through it).
  const k = sOf(HOTEL_Z) * HS;
  const at = (x, y) => pr(vx, c.hotel - s - (FACADE_W * HS) / 2 + x * HS, HOTEL_G + y * HS, HOTEL_Z);
  const f = Math.max(0, Math.min(1, fog));
  drawFrontLive(g, light, at, k, now, f, blind);
  // The fog (Dec 5: the front shows now, mysterious, not hidden): always a bank along the rim and the terrace; a slow wisp drifting
  // across the lower storeys; one higher that thins as the camera arrives. fog 1 closes them all over it.
  const fg = fogSprite();
  const [, rimY0] = pr(vx, 0, TOP, CLIFF_Z);
  const bank = (x, y, sc, al) => {
    if (al <= 0.01) return;
    g.globalAlpha = Math.min(1, al);
    g.save();
    g.translate(x, y);
    g.scale(sc, sc * 0.8);
    stamp(g, fg);
    g.restore();
  };
  const [hx] = at(FACADE_W / 2, 0);
  const rowY = (y) => at(0, y)[1];
  const drift = (q) => Math.sin(now / q);
  for (let j = -1; j <= 1; j++) bank(hx + drift(2900) * 40 + j * 900, rimY0 + 10, 1.0, 0.95);
  bank(hx - 160 + drift(4700) * 60, rowY(-20), 0.95, 0.62 + f * 0.38);
  bank(hx + 260 - drift(5300) * 70, rowY(-60), 0.8, 0.5 + f * 0.5);
  bank(hx + ((now / 40) % 1600) - 800, rowY(-170), 0.75, 0.22 + f * 0.6);
  bank(hx - ((now / 55) % 1800) + 900, rowY(-300), 0.6, 0.12 + f * 0.7);
  bank(hx + drift(3600) * 50, rowY(-480), 1.0, f * 0.95);
  g.globalAlpha = 1;
  const [nx, ny] = at(AXIS, -680);
  light(g, '255,190,100', nx, ny, 300 * k, 0.12 * (1 - f * 0.5), 140 * k);
}
// Dec 11 (Adrian: the call on car 6 stuttered): every bake the get-off draws, done with the train's first frame (a held one), not the film's.
export function warmCliff() {
  tile ??= cliffTile();
  snow ??= snowTile();
  snowL ??= snowEnd(snow);
  [frontSprite, beamSprite, drainSprite, haltSprite, fogSprite, PROPS.post].forEach((f) => f());
  for (let v = 0; v < 4; v++) [PROPS.rock, PROPS.tuft, PROPS.fir, PROPS.bush].forEach((f) => f(v % (f === PROPS.bush ? 3 : 4)));
}
// Where offtrain.js's camera aims for the hotel: a thing on a plane is in the frame's middle when the camera stands at its own x, so x is
// the front's own (no projection centre needed); y is where the world draws it.
export function hotelAim(s, c) {
  const x = c.hotel - s - (FACADE_W * HS) / 2 + AIM[0] * HS;
  return [x, VY + (HOTEL_G + AIM[1] * HS - VY) * sOf(HOTEL_Z)];
}
// Whether a route position is inside the cliff (the track-side pines stay out of it).
export const inCliff = (c, R) => R > c.a - 200 && R < c.b + 200;
