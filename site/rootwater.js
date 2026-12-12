// Area 7, Rootwater (Adrian, Nov 23): the art. Layout in rootmap.js, rules in rootrun.js. Built to docs/2.5d.md (live perspective, the
// tops seen, "the edge" on every front, nothing floating) and docs/art-upgrade.md (flat painted shapes, no noise, the floor top the
// brightest line, light behind the play plane), lit the War Room's way: one low-res light map multiplied over the world and everyone in
// it, warm light added over it. His asks: really green and leafy, lots of bushes bigger than Larchfall's, the logs and bridges real (good
// textures, supports, physics, particles), the Mire's water floor, the jungle, then stony podzol taiga. Every shape, colour, number and
// spot here is mine, unseen by him.
//
// Back to front: the sky (dawn at the Rise, humid gold-green under the canopy, cool blue over the Grey Wood); a far layer and a mid layer
// in parallax (emergent canopy domes and great trunks; spruce ridges in the Grey Wood); two planes of trunks standing in the water or the
// forest floor behind the road, drawn in perspective; god rays; the water; the floors (ends live, tops and fronts baked) with the hedge of
// bushes and the trees at their backs; the stilt lodge, the boardwalk, the high walk and its rope bridge, the dam and its gate; live: the
// logs on their ropes, pads, traps, snares, animals, the herd, the hornets, ripples and particles. Over everyone: the light, mist, motes,
// fireflies, drips, the canopy overhead, the near leaves, the kapok's front.
import { sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, glow, hgrad, mix, seeded, vgrad } from './paint.js';
import { DUCT_DZ, VY, drawTop, onPlane, pr, quad, sides, sOf, yAt } from './depth.js';
import { drawRiseRoad, drawRiseLightAt, drawRiseVig, riseSunPos } from './kenrise.js';
import { drawSunriseRoad, riseDrift } from './sunrise.js';
import { RISE_DX, RISE_DY } from './larchmap.js';
import { BASIN, BEAR_CAGE, BEASTS, CAGES, CAIMAN, CAMP, CAMP_PROPS, CAUSEWAY, DRAINED, GREEN_END, GREEN_Y, GROUND, HOLE, KAPOK, LODGE, LOGS, LOG_H, MIRE_END, MIRE_Y, NEST, NEST_TREE, PADS, RAGS, CLIFF1, CLIFF_END, CRAG, DESCENT, RISE_LIFT, RISE_RIM, RISE_WATER, RW_DZ as DZ, RW_END, RX, RY, PIT_SEAM, PIT_DY, PIT_LIFT, SNARES, SOLID, TRAPS, UPPER, WATER, WEIR, groundAt, yOf } from './rootmap.js';
import { RIVER_END, drawCliffLive, drawCliffOver, drawCliffWorld, drawCrocs } from './cliffs.js';
import { DRAIN, ST } from './rootrun.js';
import { bearSprite, trapSprite } from './fx.js';
import { netLife, stampNet } from './netwrap.js';
import { rockFace } from './larchground.js';

// ---------- Small helpers ----------
const smooth = (u) => u * u * (3 - 2 * u);
const ramp = (x, a, b) => smooth(clamp01((x - a) / (b - a)));
// Where you are: the Rise, the Mire, the Green (dry jungle), the Grey Wood (taiga). Each 0-1, blending at their edges.
// Nov 23, later (Adrian: the fade off the Rise must be unnoticeable; extend it): the Rise's blend runs 800-2400 (was 850-1250), over the
// stepping stones and the first rocks. The rest follow rootmap.js's moves (`RX`).
// Dec 1: the way down is DESCENT longer (left to right now), so the fade's far end moves with the Mire.
const RISE_FADE = [800, 2400 + DESCENT];
// Nov 30 (Adrian, his pick of three, "Forest edge": the cross-fade by camera popped and left trunks floating in the sky): no fade behind
// the road. Ken's sunrise stays behind the open stones; the jungle starts at a wall of big trees and canopy at EDGE (between the last
// boulders and the first bank), on the plane EDGE_Z just behind the floors. The backdrop switches at that wall's middle as projected
// from the camera, so the seam is tied to the place, moves with the ground and is always under the trunk.
// Nov 30: out past the five cliffs' foot (its big trees towered over the cliffs).
const EDGE = RX(1240) + 460;
const EDGE_Z = DZ + 14;
const edgeSX = (vx) => vx + (EDGE - vx) * sOf(EDGE_Z);
const riseW = (x) => 1 - ramp(x, RISE_FADE[0], RISE_FADE[1]);
const mireW = (x) => ramp(x, RISE_FADE[0], RISE_FADE[1]) * (1 - ramp(x, RX(3640), RX(3900)));
// Nov 24 (Adrian: tall woods switching to pines was weird): the Green's woods run on to the end; no Grey Wood (its taiga art is unused).
const greenW = (x) => ramp(x, RX(3640), RX(3900));
const taigaW = () => 0;
const jungleW = (x) => mireW(x) + greenW(x);
// The drizzle (Nov 23, third look): only under the swamp's tall trees, fading in and out.
const drizzleAt = (x) => ramp(x, RX(1600), RX(1900)) * (1 - ramp(x, RX(3300), RX(3700)));
// Stone to mud (Nov 23, third look, Adrian: like Larchfall's snow into grass before the blacksmith, no jump from grey to brown): the
// Spill's last rocks take on mud and litter, the first bank keeps some of the rock in its face.
const muddy = (x) => ramp(x, 1560 + DESCENT, 2060 + DESCENT);
const FOOT_WET = WATER + 52;
const FOOT_DRY = 640;
// Another road's floors drawn in this look (Area 9's land past the Kill Pit, Nov 25): `drawGroundOf` swaps its list in for GROUND, and
// its own tag into every cached picture's key, while it draws. Its blocks stand on dry ground.
let LAY = GROUND;
let TAG = '';
const footOf = (x0) => (TAG || x0 >= MIRE_END ? FOOT_DRY : FOOT_WET);
const rgb = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
const blend = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
const hash = (x) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
// Things with a home in the world (Dec 6, Adrian: particles mustn't ride with the screen): n to each cell cw by ch, each at its own
// hashed spot; fn(x, y, i) for every one near the view, rows only between y0 and y1.
function motes(view, cw, ch, n, fn, y0 = -Infinity, y1 = Infinity) {
  const r0 = Math.floor(Math.max(view.t - 60, y0) / ch);
  const r1 = Math.floor(Math.min(view.t + view.h + 60, y1) / ch);
  for (let c = Math.floor((view.l - 60) / cw); c <= Math.floor((view.l + view.w + 60) / cw); c++)
    for (let r = r0; r <= r1; r++)
      for (let k = 0; k < n; k++) {
        const i = c * 131 + r * 977 + k * 17;
        fn(c * cw + hash(i + 0.5) * cw, r * ch + hash(i + 0.25) * ch, i);
      }
}
function pts(g, list) {
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.closePath();
}
function fillPts(g, c, list) {
  pts(g, list);
  g.fillStyle = c;
  g.fill();
}
const ell = (g, c, x, y, a, b, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), rot, 0, TAU);
  g.fill();
};
function seg(g, c, w, list) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
function curve(g, c, w, x0, y0, cx, cy, x1, y1) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
}
const soft = (key) =>
  sprite(`rwsoft${key}`, [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, `rgba(${key},1)`);
    f.addColorStop(0.45, `rgba(${key},.4)`);
    f.addColorStop(1, `rgba(${key},0)`);
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  });
function puff(g, key, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(soft(key), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = 1;
}
// A soft contact shadow, one sprite squashed flat (no gradient made per frame: live things use it too).
const shadowSprite = () =>
  sprite('rwshadow', [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, 'rgba(8,14,10,1)');
    f.addColorStop(1, 'rgba(8,14,10,0)');
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  });
function contact(g, x, y, w, a = 0.45) {
  if (a <= 0.01) return;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(shadowSprite(), x - w, y + 1 - w * 0.18, w * 2, w * 0.36);
  g.globalAlpha = 1;
}

// ---------- A cache of big pictures: baked at the sharpness they need, dropped once they're far behind or ahead ----------
// (sprite() bakes at the screen's sharpness and keeps everything; the jungle's layers would hold hundreds of MB that way.)
const CACHE = new Map();
function baked(key, box, paint, q = 1) {
  const k = `${key}@${q}`;
  let e = CACHE.get(k);
  if (!e) {
    const c = canvas(box[2] * q, box[3] * q);
    const g = c.getContext('2d');
    g.scale(q, q);
    g.translate(-box[0], -box[1]);
    paint(g);
    e = { c, box };
    CACHE.set(k, e);
  }
  return e;
}
const put = (g, e, x = 0, y = 0) => g.drawImage(e.c, x + e.box[0], y + e.box[1], e.box[2], e.box[3]);
// Pictures in world x more than this far from the view are let go.
function evict(l, r) {
  for (const [k, e] of CACHE) if (e.world && (e.box[0] > r + 2600 || e.box[0] + e.box[2] < l - 2600)) CACHE.delete(k);
}
// The sharpness a bake gets: the screen's, capped, in quarter steps (so a small change doesn't rebake).
let SHARP = 1;
const sharp = (k = 1) => Math.max(0.5, Math.round(Math.min(2, SHARP * k) * 4) / 4);

// ---------- Palette (flat painted, Areas 1-4's way; no purple) ----------
const LEAF = { deep: [14, 38, 26], dark: [22, 58, 36], mid: [36, 90, 50], leaf: [52, 118, 60], lite: [86, 152, 70], lime: [140, 192, 86], sun: [190, 220, 120] };
const MUD = [[38, 30, 22], [56, 44, 30], [84, 66, 44]];
const MOSS = [[64, 108, 50], [96, 146, 62], [140, 186, 84]];
const BARK = [[42, 30, 20], [70, 50, 32], [104, 78, 52], [150, 118, 82]];
const STONE = [[40, 46, 50], [64, 74, 80], [104, 116, 120], [150, 160, 160]];
const WATER_C = { deep: [10, 34, 34], mid: [22, 62, 58], top: [52, 104, 92], sky: [128, 170, 150], foam: [214, 236, 224] };
const POD = { humus: [34, 26, 18], rust: [158, 80, 36], rustLt: [192, 112, 52], earth: [78, 56, 36], earthLt: [112, 82, 52] };
const SPRUCE = [[20, 46, 34], [32, 66, 46], [52, 92, 60]];
const FLOWER = ['#c8402e', '#e0a83a', '#efe6d2', '#d8642e'];

// ---------- Sky ----------
// Three skies baked once as tall thin strips, blended by where the camera is: dawn at the Rise, humid gold-green under the canopy, cool
// clear blue over the Grey Wood. Stretched over the view (no gradient made per frame).
const skyOf = (k) =>
  sprite(`rwsky${k}`, [0, 0, 4, 540], (g) => {
    const stops = [
      [[0, '#16233f'], [0.35, '#3b4a66'], [0.62, '#b8826a'], [0.78, '#f0b874'], [1, '#f6d6a0']],
      [[0, '#1b3326'], [0.3, '#3c6448'], [0.6, '#8cae7c'], [0.8, '#d6dca0'], [1, '#e8e0b0']],
      [[0, '#3c5f86'], [0.4, '#7fa0bf'], [0.72, '#c4d4dc'], [0.9, '#e4e4d6'], [1, '#ece6d4']],
    ][k];
    g.fillStyle = vgrad(g, 0, 540, stops);
    g.fillRect(0, 0, 4, 540);
  });

// ---------- Parallax layers (tiles in their own x; p = how fast they move with the world) ----------
// Nov 23, later (Adrian: the fade off the Rise showed a hard edge): a layer that moves at p squeezes a blend of n world px into n * p on
// screen, so choosing each tile's trees by place made a seam. Now each place (0 the Rise, 1 the jungle, 2 the Grey Wood) has its own
// tiles and they cross-fade by where the camera is, as the skies do. Each tile also paints its neighbours' shapes that reach into it, so
// no shape is cut at a tile's edge.
const TILE = 1024;
const FAR_P = 0.12;
const MID_P = 0.36;
const FAR_HAZE = [[140, 140, 160], [118, 150, 132], [150, 170, 186]];
function farTile(i, b) {
  return baked(`rwfar${b},${i}`, [i * TILE, 0, TILE, 540], (g) => {
    const x0 = i * TILE;
    for (const [row, base, hz, n] of [[0, 360, 0.55, 26], [1, 400, 0.35, 34]]) {
      const haze = blend(FAR_HAZE[b], [92, 110, 104], 1 - hz);
      for (let j = i - 1; j <= i + 1; j++) {
        const r = seeded((j + 2) * 313 + 7 + b * 5501 + row * 97);
        for (let k = 0; k < n; k++) {
          const x = j * TILE - 60 + r() * (TILE + 120);
          if (b === 1) {
            // An emergent tree's dome: a cluster of round lobes, lit on top.
            const w = 50 + r() * 80;
            const y = base - 30 - r() * 60;
            for (let q = 0; q < 6; q++) ell(g, rgb(blend(haze, [60, 90, 70], 0.15)), x + (r() - 0.5) * w, y + r() * w * 0.3, w * (0.28 + r() * 0.2), w * (0.2 + r() * 0.14));
            for (let q = 0; q < 4; q++) ell(g, rgb(blend(haze, [210, 220, 180], 0.22)), x + (r() - 0.3) * w * 0.7, y - w * 0.1 + r() * w * 0.15, w * 0.14, w * 0.07);
            g.fillStyle = rgb(haze);
            g.fillRect(x - 2, y, 4, base - y + 60);
          } else if (b === 2) {
            // A spruce ridge: a soft hill with spires along it.
            const w = 120 + r() * 120;
            fillPts(g, rgb(haze), [[x - w, base + 80], [x - w * 0.5, base - 18 - r() * 20], [x, base - 30 - r() * 26], [x + w * 0.5, base - 14 - r() * 20], [x + w, base + 80]]);
            for (let s = -w; s < w; s += 7 + r() * 6) {
              const top = base - 20 - (1 - Math.abs(s / w)) * 22 - r() * 16;
              fillPts(g, rgb(blend(haze, [40, 60, 70], 0.25)), [[x + s - 4, top + 22], [x + s, top], [x + s + 4, top + 22]]);
            }
          } else {
            // The valley's far side at the Rise: larch spires on a hill.
            const w = 160 + r() * 140;
            fillPts(g, rgb(haze), [[x - w, base + 80], [x - w * 0.4, base - 34 - r() * 30], [x + w * 0.4, base - 26 - r() * 26], [x + w, base + 80]]);
            for (let s = -w * 0.7; s < w * 0.7; s += 10 + r() * 9) fillPts(g, rgb(blend(haze, [70, 80, 90], 0.2)), [[x + s - 3, base - 8], [x + s, base - 26 - r() * 14], [x + s + 3, base - 8]]);
          }
        }
      }
      // Mist between the rows.
      g.fillStyle = vgrad(g, base - 40, base + 60, [[0, 'rgba(220,230,210,0)'], [0.5, 'rgba(220,230,210,.28)'], [1, 'rgba(220,230,210,.4)']]);
      g.fillRect(x0, base - 40, TILE, 100);
    }
  }, sharp(0.5));
}
function midTile(i, b) {
  return baked(`rwmid${b},${i}`, [i * TILE, -420, TILE, 960], (g) => {
    for (let j = i - 1; j <= i + 1; j++) {
      const r = seeded((j + 2) * 977 + 31 + b * 7919);
      for (let k = 0; k < 22; k++) {
        const x = j * TILE - 40 + r() * (TILE + 80);
        const base = 440 + r() * 30;
        if (b === 1) {
          // A great trunk, hazy: buttress flares at its foot, lianas hanging.
          const w = 16 + r() * 22;
          const c = blend([70, 100, 84], [96, 128, 108], r());
          // Dec 6: the flare curves out (concave), each side its own reach and height, not a straight tent.
          const fl = w * (1 + r() * 1.2);
          const fr = w * (1 + r() * 1.2);
          const hl = 40 + r() * 50;
          const hr = 40 + r() * 50;
          g.fillStyle = rgb(c);
          g.beginPath();
          g.moveTo(x - w / 2, -420);
          g.lineTo(x + w / 2, -420);
          g.lineTo(x + w * 0.5, base - hr);
          g.quadraticCurveTo(x + w * 0.55, base - hr * 0.1, x + fr, base);
          g.lineTo(x - fl, base);
          g.quadraticCurveTo(x - w * 0.55, base - hl * 0.1, x - w * 0.5, base - hl);
          g.closePath();
          g.fill();
          g.fillStyle = rgb(blend(c, [150, 176, 150], 0.25));
          g.fillRect(x + w * 0.18, -420, w * 0.22, base + 420);
          for (let q = 0; q < 2; q++) {
            const lx = x + (r() - 0.5) * 80;
            curve(g, rgb(blend(c, [40, 70, 54], 0.4)), 2, lx, -60, lx + (r() - 0.5) * 60, 120 + r() * 120, lx + (r() - 0.5) * 30, 200 + r() * 200);
          }
        } else if (b === 2) {
          // Spruces, hazy.
          if (r() < 0.5) continue;
          const h = 140 + r() * 120;
          const c = blend([60, 86, 92], [88, 112, 118], r());
          for (let t = 0; t < 7; t++) {
            const yy = base - h + t * (h / 7.5);
            const ww = 6 + t * 5;
            fillPts(g, rgb(c), [[x, yy - 8], [x + ww, yy + h / 7], [x - ww, yy + h / 7]]);
          }
          g.fillStyle = rgb(c);
          g.fillRect(x - 2, base - 30, 4, 30);
        } else {
          const h = 150 + r() * 80;
          const c = [96, 104, 120];
          for (let t = 0; t < 6; t++) fillPts(g, rgb(c), [[x, base - h + t * 22 - 8], [x + 6 + t * 5, base - h + t * 22 + 22], [x - 6 - t * 5, base - h + t * 22 + 22]]);
        }
      }
    }
  }, sharp(0.6));
}
// The haze each layer sits in, the same in every place, so it's laid once over the cross-fading tiles (stretched: no gradient a frame).
const farFloor = () =>
  sprite('rwfarfloor', [0, 0, 4, 120], (g) => {
    g.fillStyle = vgrad(g, 0, 120, [[0, 'rgba(120,140,126,.7)'], [1, 'rgba(90,110,100,1)']]);
    g.fillRect(0, 0, 4, 120);
  });
const midFloor = () =>
  sprite('rwmidfloor', [0, 0, 4, 110], (g) => {
    g.fillStyle = vgrad(g, 0, 110, [[0, 'rgba(110,134,118,0)'], [0.4, 'rgba(110,134,118,.55)'], [1, 'rgba(84,108,96,.85)']]);
    g.fillRect(0, 0, 4, 110);
  });
// Dec 12: how far the camera is into the Kill Pit's picture past the road's end (rootmap.js PIT_SEAM), 0 to 1 over the lip's walk.
export const pitK = (vx) => smooth(Math.max(0, Math.min(1, (vx - (PIT_SEAM - 100)) / 600)));
// Drawn in world units over the view, each layer shifted by how slowly it moves.
// toPit (the road's own call): toward the pit, eased into the back as the pit's picture has it (killpit.js: seen PIT_LIFT higher than the
// road's PIT_DY, its sky only over the top), so the film's first frame has the same back.
export function drawRootBack(g, seen, now, toPit = false) {
  const pk = toPit ? pitK(seen.l + seen.w / 2) : 0;
  if (pk > 0) {
    const dy = (PIT_LIFT - PIT_DY) * pk;
    g.save();
    g.translate(0, -dy);
    drawRootBack(g, { ...seen, t: seen.t + dy, h: seen.h + (Math.max(120, 215 - (seen.t - PIT_DY)) - seen.h) * pk }, now);
    g.restore();
    return;
  }
  const cx = seen.l + seen.w / 2;
  const sx = edgeSX(cx);
  const L = seen.l - 40;
  const R = seen.l + seen.w + 40;
  const side = (x0, x1, fn) => {
    if (x1 <= x0) return;
    g.save();
    g.beginPath();
    g.rect(x0, seen.t - 40, x1 - x0, seen.h + 80);
    g.clip();
    fn();
    g.restore();
  };
  // Left of the forest's edge, Ken's sunrise whole, as his fight shows it (sunrise.js).
  // Nov 30: lifted with the Rise (rootmap.js RISE_LIFT): drawn as if the camera were that much lower, so its first frame is the fight's.
  side(L, Math.min(R, sx), () => {
    const up = { ...seen, t: seen.t + RISE_LIFT };
    g.translate(0, -RISE_LIFT);
    drawSunriseRoad(g, up, now, 1, 'sky', true);
    drawSunriseRoad(g, up, now, 1, 'land', true);
  });
  side(Math.max(L, sx), R, () => jungleBack(g, seen));
}
function jungleBack(g, seen) {
  const t = taigaW(seen.l + seen.w / 2);
  const j = 1 - t;
  for (const [k, a] of [[1, 1], [2, t]]) {
    if (a <= 0.01) continue;
    g.globalAlpha = a;
    g.drawImage(skyOf(k), seen.l - 20, seen.t - 20, seen.w + 40, seen.h + 40);
  }
  g.globalAlpha = 1;
  // The sun: high and white over the Grey Wood; under the canopy a glare high up through the gaps.
  puff(g, '255,226,170', seen.l + seen.w * 0.78, seen.t + 120 - t * 40, 260, 0.5 * t * 0.6 + 0.15 * j);
  puff(g, '255,246,220', seen.l + seen.w * 0.78, seen.t + 120 - t * 40, 60, 0.5 * t + 0.2 * j);
  const weights = [0, j, t];
  // Each tile's sides land on whole device pixels, shared with the next one's (between pixels both edges fade, and the sky showed
  // through as a bright hairline).
  const M = g.getTransform?.();
  const snap = (x) => (M?.a ? (Math.round(x * M.a + M.e) - M.e) / M.a : x);
  for (const [p, tile, floor, fy, fh] of [[FAR_P, farTile, farFloor, 420, 120], [MID_P, midTile, midFloor, 430, 110]]) {
    const off = seen.l * (1 - p);
    const a = Math.floor((seen.l - off - 40) / TILE);
    const b = Math.floor((seen.l + seen.w - off + 40) / TILE);
    weights.forEach((w, k) => {
      if (w <= 0.004) return;
      g.globalAlpha = Math.min(1, w);
      for (let i = Math.max(0, a); i <= b; i++) {
        const e = tile(i, k);
        const x0 = snap(i * TILE + off);
        g.drawImage(e.c, x0, e.box[1], snap((i + 1) * TILE + off) - x0, e.box[3]);
      }
    });
    g.drawImage(floor(), seen.l - 20, fy, seen.w + 40, fh);
  }
}

// ---------- Trees and bushes ----------
// Flat painted, lit from the right (the morning sun), no outlines. Each returns nothing; they paint at their foot (x, y).
function leafLobe(g, c, x, y, rx, ry, rot = 0) {
  ell(g, rgb(c), x, y, rx, ry, rot);
}
// A round broadleaf bush: dark lobes at the base, lit ones up and to the right, leaf tips, a few highlights.
function bush(g, x, y, s, r, warm = 0) {
  const n = 7 + Math.floor(s / 10);
  contact(g, x, y, s * 0.9, 0.5);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const lx = x + (r() - 0.5) * s * 1.5;
    const ly = y - s * 0.25 - r() * s * 0.6 * (1 - u * 0.3);
    const rx = s * (0.3 + r() * 0.25);
    leafLobe(g, blend(LEAF.deep, LEAF.dark, u), lx, ly, rx, rx * 0.8);
  }
  for (let i = 0; i < n; i++) {
    const lx = x + (r() - 0.35) * s * 1.2;
    const ly = y - s * 0.55 - r() * s * 0.5;
    const rx = s * (0.22 + r() * 0.2);
    leafLobe(g, blend(LEAF.mid, LEAF.leaf, r()), lx, ly, rx, rx * 0.78);
    // Leaf tips on the lobe's rim.
    for (let q = 0; q < 3; q++) {
      const a = -Math.PI * (0.1 + r() * 0.8);
      const tx = lx + Math.cos(a) * rx;
      const ty = ly + Math.sin(a) * rx * 0.78;
      fillPts(g, rgb(blend(LEAF.leaf, LEAF.lite, 0.3)), [[tx - 2.5, ty + 1], [tx + Math.cos(a) * 5, ty + Math.sin(a) * 5], [tx + 2.5, ty + 1]]);
    }
  }
  for (let i = 0; i < n * 0.6; i++) {
    const lx = x + s * 0.1 + r() * s * 0.5;
    const ly = y - s * 0.7 - r() * s * 0.4;
    leafLobe(g, blend(LEAF.lite, LEAF.sun, r() * 0.5 + warm * 0.3), lx, ly, s * (0.1 + r() * 0.1), s * 0.07, -0.4);
  }
}
// Elephant ear: a few giant heart leaves on stalks, each with a midrib and veins, lit half and shaded half.
function ear(g, x, y, s, r) {
  contact(g, x, y, s * 0.8, 0.5);
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1 || 1) - 0.5) * 1.6 + (r() - 0.5) * 0.3;
    const len = s * (0.9 + r() * 0.6);
    const sx = x + (r() - 0.5) * 6;
    const tipx = sx + Math.cos(a) * len;
    const tipy = y + Math.sin(a) * len;
    curve(g, rgb(LEAF.dark), 2.2, sx, y, sx + Math.cos(a) * len * 0.4, y + Math.sin(a) * len * 0.7, tipx, tipy);
    // The blade hangs from the stalk's end, pointing down and out.
    const d = Math.sign(Math.cos(a)) || 1;
    const bw = s * (0.5 + r() * 0.3);
    const bh = s * (0.75 + r() * 0.4);
    g.save();
    g.translate(tipx, tipy);
    g.rotate(d * (0.5 + r() * 0.5));
    const blade = (side, c) => {
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(side * bw * 0.9, -bh * 0.2, side * bw * 0.9, bh * 0.6, 0, bh);
      g.lineTo(0, 0);
      g.fillStyle = rgb(c);
      g.fill();
    };
    blade(-1, blend(LEAF.mid, LEAF.dark, 0.4));
    blade(1, blend(LEAF.leaf, LEAF.lite, 0.4 + r() * 0.3));
    seg(g, rgb(blend(LEAF.lite, LEAF.sun, 0.5)), 1.2, [[0, 2], [0, bh * 0.92]]);
    for (let v = 1; v < 5; v++) {
      const vy = (bh * v) / 5.4;
      for (const side of [-1, 1]) curve(g, rgb(side > 0 ? LEAF.lime : LEAF.mid, 0.7), 0.7, 0, vy, side * bw * 0.3, vy + bh * 0.03, side * bw * 0.62, vy + bh * 0.12);
    }
    g.restore();
  }
}
// Heliconia: paddle leaves and a zigzag stack of red and gold bracts.
function heli(g, x, y, s, r) {
  contact(g, x, y, s * 0.7, 0.5);
  for (let i = 0; i < 4; i++) {
    const lean = (i - 1.5) * 0.25 + (r() - 0.5) * 0.2;
    const len = s * (1.1 + r() * 0.5);
    const tx = x + Math.sin(lean) * len;
    const ty = y - Math.cos(lean) * len;
    seg(g, rgb(LEAF.dark), 2, [[x + (i - 1.5) * 3, y], [tx, ty]]);
    g.save();
    g.translate(tx, ty);
    g.rotate(lean);
    ell(g, rgb(blend(LEAF.mid, LEAF.leaf, r())), 0, -s * 0.28, s * 0.12, s * 0.34);
    ell(g, rgb(LEAF.lite, 0.6), s * 0.03, -s * 0.3, s * 0.04, s * 0.28);
    g.restore();
  }
  // The flower: bracts alternating left and right up a stalk.
  const fx = x + (r() - 0.5) * s * 0.4;
  const top = y - s * (1.2 + r() * 0.4);
  seg(g, rgb(LEAF.dark), 1.6, [[fx, y], [fx, top]]);
  for (let b = 0; b < 6; b++) {
    const by = top + 8 + b * s * 0.11;
    const side = b % 2 ? 1 : -1;
    fillPts(g, FLOWER[0], [[fx, by], [fx + side * s * 0.22, by - s * 0.07], [fx + side * s * 0.05, by + s * 0.05]]);
    seg(g, FLOWER[1], 1.6, [[fx + side * s * 0.02, by - 1], [fx + side * s * 0.2, by - s * 0.07]]);
  }
}
// A palmetto fan: strap leaves radiating from the base.
function palmetto(g, x, y, s, r) {
  contact(g, x, y, s * 0.8, 0.45);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5) + (r() - 0.5) * 0.12;
    const len = s * (0.8 + r() * 0.5);
    const c = blend(LEAF.dark, LEAF.lite, (Math.cos(a) + 1) / 2 * 0.7 + r() * 0.2);
    g.save();
    g.translate(x, y - 2);
    g.rotate(a);
    fillPts(g, rgb(c), [[0, -1.5], [len * 0.7, -s * 0.07], [len, 0], [len * 0.7, s * 0.07], [0, 1.5]]);
    seg(g, rgb(blend(c, LEAF.sun, 0.3)), 0.8, [[2, 0], [len * 0.95, 0]]);
    g.restore();
  }
}
// A fern clump: arching fronds, each a curved rib with leaflets along it.
function fern(g, x, y, s, r, c0 = LEAF.mid, c1 = LEAF.lite) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i / 6 - 0.5) * 2.2 + (r() - 0.5) * 0.2;
    const len = s * (0.8 + r() * 0.4);
    const ex = x + Math.cos(a) * len;
    const ey = y + Math.sin(a) * len * 0.8 + len * 0.25;
    const cx = x + Math.cos(a) * len * 0.5;
    const cy = y + Math.sin(a) * len - len * 0.1;
    const c = blend(c0, c1, (Math.cos(a) + 1) / 2 * 0.6 + r() * 0.3);
    curve(g, rgb(blend(c, LEAF.deep, 0.4)), 1.2, x, y, cx, cy, ex, ey);
    for (let q = 1; q < 9; q++) {
      const u = q / 9;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * ex;
      const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * ey;
      const l = s * 0.16 * (1 - u * 0.7);
      ell(g, rgb(c), px - l * 0.4, py + l * 0.2, l * 0.55, l * 0.22, a + 1.2);
      ell(g, rgb(c), px + l * 0.4, py + l * 0.2, l * 0.55, l * 0.22, a - 1.2);
    }
  }
}
// A split leaf (in the hedge and on the kapok): a heart-shaped blade hanging from its stalk to a pointed tip, the shaded half darker, slits
// cut in from the edge toward the midrib. (Nov 23, later: it was a round disc with dashes and read as a floating token.)
function splitLeaf(g, x, y, s, rot, c) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const half = (d) => {
    g.beginPath();
    g.moveTo(0, s * 0.1);
    g.bezierCurveTo(d * s * 0.22, -s * 0.06, d * s * 0.56, s * 0.06, d * s * 0.5, s * 0.44);
    g.bezierCurveTo(d * s * 0.44, s * 0.74, d * s * 0.16, s * 0.9, 0, s);
    g.closePath();
  };
  half(-1);
  g.fillStyle = rgb(blend(c, LEAF.deep, 0.35));
  g.fill();
  half(1);
  g.fillStyle = rgb(c);
  g.fill();
  // Slits: dark wedges in from the rim, angled back toward the stalk.
  for (const d of [-1, 1]) {
    for (const t of [0.3, 0.5, 0.68]) {
      const ex = d * s * (0.5 - (t - 0.3) * 0.5);
      const ey = s * (t + 0.08);
      fillPts(g, rgb(LEAF.deep, 0.85), [[ex, ey - s * 0.035], [d * s * 0.14, ey - s * 0.1], [ex, ey + s * 0.035]]);
    }
  }
  seg(g, rgb(blend(c, LEAF.sun, 0.45)), Math.max(0.6, s * 0.05), [[0, s * 0.08], [0, s * 0.95]]);
  g.restore();
}
// A spray of leaves on a branch: pointed leaves out from a twig in a low dome, the under ones dark, the top ones lit toward the sun
// (right), a few drooping below.
function leafCluster(g, x, y, s, r) {
  for (const [n, lo, hi, c0, c1] of [[12, 0.15, 1.05, LEAF.deep, LEAF.dark], [12, -0.05, 0.75, LEAF.mid, LEAF.leaf], [7, -0.15, 0.5, LEAF.leaf, LEAF.lite]]) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5;
      const ox = Math.cos(a) * s * 0.5 * r();
      const oy = s * (lo + r() * (hi - lo)) * 0.5;
      const lit = clamp01(0.5 + Math.cos(a) * 0.5);
      pleaf(g, rgb(blend(c0, c1, lit * 0.8 + r() * 0.2)), x + ox, y + oy, s * (0.45 + r() * 0.3), s * (0.1 + r() * 0.05), a + (r() - 0.5) * 0.4);
    }
  }
  for (let i = 0; i < 4; i++) pleaf(g, rgb(LEAF.dark), x + (r() - 0.5) * s, y + s * 0.4, s * 0.4, s * 0.09, Math.PI / 2 + (r() - 0.5) * 0.8);
}
// A climber up a trunk: a stem winding up it, small pointed leaves along it in pairs, lit on the sun's side (right). `tint` hazes it.
function climber(g, x, top, y, w, r, tint = (c) => c) {
  const ph = r() * TAU;
  const amp = w * 0.32;
  const at = (yy) => x + Math.sin((yy - y) / 26 + ph) * amp;
  g.strokeStyle = rgb(tint([44, 58, 30]));
  g.lineWidth = 1.4;
  g.beginPath();
  for (let yy = y; yy > top; yy -= 6) g.lineTo(at(yy), yy);
  g.stroke();
  for (let yy = y - 8; yy > top + 6; yy -= 9 + r() * 7) {
    const sx = at(yy);
    const lit = Math.cos((yy - y) / 26 + ph) > 0;
    for (const d of [-1, 1]) {
      if (r() < 0.25) continue;
      const s = 4 + r() * 4;
      const c = tint(blend(lit ? LEAF.leaf : LEAF.dark, d > 0 ? LEAF.lite : LEAF.mid, 0.4 + r() * 0.3));
      g.fillStyle = rgb(c);
      g.beginPath();
      g.moveTo(sx, yy);
      g.quadraticCurveTo(sx + d * s * 0.7, yy - s * 0.6, sx + d * s * 1.3, yy + s * 0.2);
      g.quadraticCurveTo(sx + d * s * 0.5, yy + s * 0.5, sx, yy);
      g.fill();
    }
  }
}
function monstera(g, x, y, s, r) {
  contact(g, x, y, s * 0.7, 0.45);
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * 0.5 + (r() - 0.5) * 0.3;
    const len = s * (0.6 + r() * 0.5);
    const tx = x + Math.sin(a) * len;
    const ty = y - Math.cos(a) * len;
    seg(g, rgb(LEAF.dark), 1.6, [[x, y], [tx, ty]]);
    splitLeaf(g, tx, ty, s * (0.5 + r() * 0.2), a * 0.6 + Math.PI * (r() < 0.5 ? 0.85 : 1.15), blend(LEAF.mid, LEAF.lite, r() * 0.7));
  }
}
// Cane: tall jointed stalks with strap leaves.
function cane(g, x, y, s, r) {
  for (let i = 0; i < 5; i++) {
    const bx = x + (i - 2) * 4;
    const h = s * (1.6 + r() * 0.8);
    const lean = (r() - 0.5) * 0.2;
    const tx = bx + Math.sin(lean) * h;
    seg(g, rgb(blend([96, 120, 60], [140, 160, 80], r())), 2.4, [[bx, y], [tx, y - h]]);
    for (let n = 1; n < 6; n++) {
      const ny = y - (h * n) / 6;
      const nx = bx + (tx - bx) * (n / 6);
      seg(g, rgb([60, 80, 40]), 2.6, [[nx - 1.6, ny], [nx + 1.6, ny]]);
      if (r() < 0.6) {
        const d = r() < 0.5 ? -1 : 1;
        curve(g, rgb(blend(LEAF.leaf, LEAF.lite, r())), 2, nx, ny, nx + d * s * 0.3, ny - s * 0.08, nx + d * s * 0.55, ny + s * 0.12);
      }
    }
  }
}
// A bromeliad: a rosette of strap leaves, red at the heart. Grows on boughs and trunks.
function bromeliad(g, x, y, s) {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI;
    curve(g, rgb(blend(LEAF.leaf, LEAF.lite, i / 7)), 2.2, x, y, x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.9 - s * 0.2, x + Math.cos(a) * s, y + Math.sin(a) * s * 0.5);
  }
  fillPts(g, FLOWER[0], [[x - s * 0.18, y], [x, y - s * 0.5], [x + s * 0.18, y]]);
  ell(g, FLOWER[1], x, y - s * 0.3, s * 0.06, s * 0.1);
}
// Taiga undergrowth: juniper, bracken, lingonberry, a moss hummock.
function juniper(g, x, y, s, r) {
  contact(g, x, y, s, 0.5);
  for (let i = 0; i < 14; i++) {
    const lx = x + (r() - 0.5) * s * 1.6;
    const ly = y - r() * s * 0.7;
    const c = blend(SPRUCE[0], SPRUCE[2], r() * 0.6 + (lx > x ? 0.2 : 0));
    for (let q = 0; q < 5; q++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2;
      seg(g, rgb(c), 1.6, [[lx, ly], [lx + Math.cos(a) * s * 0.25, ly + Math.sin(a) * s * 0.25]]);
    }
  }
}
function bracken(g, x, y, s, r) {
  fern(g, x, y, s, r, [96, 104, 46], [170, 150, 70]);
}
function lingon(g, x, y, s, r) {
  for (let i = 0; i < 18; i++) {
    const lx = x + (r() - 0.5) * s * 1.6;
    const ly = y - r() * s * 0.45;
    ell(g, rgb(blend([30, 64, 36], [60, 100, 50], r())), lx, ly, 2.4, 1.6, r() * 3);
  }
  for (let i = 0; i < 7; i++) ell(g, '#b8322a', x + (r() - 0.5) * s * 1.3, y - r() * s * 0.4, 1.7, 1.7);
}
function hummock(g, x, y, s, r) {
  contact(g, x, y, s, 0.4);
  ell(g, rgb(MOSS[0]), x, y - s * 0.25, s, s * 0.4);
  ell(g, rgb(MOSS[1]), x + s * 0.15, y - s * 0.38, s * 0.7, s * 0.24);
  for (let i = 0; i < 6; i++) ell(g, rgb(MOSS[2]), x + (r() - 0.2) * s, y - s * 0.42 - r() * s * 0.1, 2, 1.2);
}
function mushroom(g, x, y, s) {
  seg(g, '#e8dcc0', s * 0.25, [[x, y], [x, y - s * 0.7]]);
  ell(g, '#b8322a', x, y - s * 0.75, s * 0.5, s * 0.28);
  for (const [dx, dy] of [[-0.2, -0.1], [0.15, -0.05], [0, -0.18]]) ell(g, '#f0e6d0', x + dx * s, y - s * 0.75 + dy * s, s * 0.06, s * 0.05);
}

// Trees, standing at (x, y) on their floor. `h` the height drawn.
function trunkBark(g, x, top, y, w, r, lean = 0) {
  const tx = x + lean;
  fillPts(g, rgb(BARK[1]), [[tx - w * 0.45, top], [tx + w * 0.45, top], [x + w * 0.5, y - 20], [x + w * 0.9, y], [x - w * 0.9, y], [x - w * 0.5, y - 20]]);
  // Lit on the right, a dark seam on the left, long bark ridges.
  fillPts(g, rgb(BARK[2]), [[tx + w * 0.12, top], [tx + w * 0.45, top], [x + w * 0.5, y - 20], [x + w * 0.2, y - 20]]);
  fillPts(g, rgb(BARK[0], 0.7), [[tx - w * 0.45, top], [tx - w * 0.3, top], [x - w * 0.36, y - 20], [x - w * 0.5, y - 20]]);
  for (let k = 0; k < w / 4; k++) {
    const u = r();
    seg(g, rgb(u < 0.5 ? BARK[0] : BARK[3], 0.45), 1, [[mix(tx - w * 0.4, tx + w * 0.4, u), top + r() * 30], [mix(x - w * 0.45, x + w * 0.45, u), y - 24 - r() * 40]]);
  }
}
// Moss on a trunk (Nov 23, later: it was a column of loose green ovals, beads on a string): long streaks down the shaded side, widening
// and thicker low where it stays wet, a skirt of it at the foot, a climber winding up.
function mossOn(g, x, top, y, w, r) {
  for (let k = 0; k < 4; k++) {
    const sx = x - w * 0.44 + r() * w * 0.3;
    const yt = y - Math.min(y - top, 120 + r() * 220);
    const c = blend(blend(MOSS[0], MOSS[1], r()), BARK[1], 0.45);
    fillPts(g, rgb(c, 0.8), [[sx, yt], [sx + w * 0.03, yt + 10], [sx + w * 0.11, y - 4], [sx - w * 0.04, y - 4]]);
    seg(g, rgb(MOSS[1], 0.3), 1, [[sx + w * 0.02, yt + 12], [sx + w * 0.08, y - 8]]);
  }
  for (let k = 0; k < 6; k++) ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.9), x - w * 0.8 + r() * w * 1.6, y - 3 - r() * 6, 8 + r() * 8, 3 + r() * 2);
  climber(g, x + w * 0.1, Math.max(top, y - 380), y - 8, w, r);
}
function liana(g, x, top, len, r) {
  const sway = (r() - 0.5) * 30;
  curve(g, rgb([46, 60, 34]), 2.2, x, top, x + sway, top + len * 0.6, x + sway * 0.4, top + len);
  for (let k = 0; k < 4; k++) {
    const u = 0.3 + r() * 0.6;
    ell(g, rgb(blend(LEAF.leaf, LEAF.lite, r())), x + sway * u * 0.8, top + len * u, 4, 2.2, r() * 3);
  }
}
// Nov 23, third look (Adrian called it a "grey treehouse cave thingy"): a round trunk, not a flat grey cone: shaded across like a column
// (dark seam left, lit band right, a highlight), smooth bark with lenticel rings, lichen and moss; plank buttresses as fins with a lit and
// a shaded face, roots snaking off their feet; the burnt hollow the path runs through.
const KC = [[70, 70, 62], [96, 96, 84], [126, 124, 108], [44, 44, 40], [150, 150, 130]];
function kapokTrunk(g, x, top, y, w, r) {
  const shape = [[x - w / 2, top], [x + w / 2, top], [x + w * 0.62, y - 80], [x + w * 0.8, y], [x - w * 0.8, y], [x - w * 0.62, y - 80]];
  fillPts(g, rgb(KC[0]), shape);
  g.save();
  pts(g, shape);
  g.clip();
  // Across it like a column: the shade, the body, the lit band, the highlight, the rim.
  for (const [u0, u1, c, al] of [[-1, -0.55, KC[3], 0.9], [-0.55, -0.25, KC[3], 0.35], [0.05, 0.62, KC[1], 1], [0.3, 0.5, KC[2], 0.7], [0.62, 0.8, KC[0], 0.8]]) {
    g.fillStyle = rgb(c, al);
    g.beginPath();
    g.moveTo(x + (u0 * w) / 2, top);
    g.lineTo(x + (u1 * w) / 2, top);
    g.lineTo(x + u1 * w * 0.62, y - 80);
    g.lineTo(x + u1 * w * 0.8, y);
    g.lineTo(x + u0 * w * 0.8, y);
    g.lineTo(x + u0 * w * 0.62, y - 80);
    g.fill();
  }
  // Lenticel rings round it (curving, as on a cylinder), pale lichen, moss down the wet side.
  for (let yy = top + 20; yy < y - 60; yy += 16 + r() * 22) {
    g.strokeStyle = rgb(r() < 0.5 ? KC[3] : KC[4], 0.35);
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, yy, w * (0.45 + ((yy - top) / (y - top)) * 0.15), 3, 0, 0.15, Math.PI - 0.15);
    g.stroke();
  }
  for (let k = 0; k < 14; k++) ell(g, rgb(blend([176, 186, 150], KC[4], r()), 0.5), x - w * 0.4 + r() * w * 0.8, top + r() * (y - top - 80), 3 + r() * 7, 2 + r() * 3);
  for (let k = 0; k < 4; k++) {
    const sx = x - w * 0.45 + r() * w * 0.25;
    const yt = y - 90 - r() * 260;
    fillPts(g, rgb(MOSS[0], 0.65), [[sx, yt], [sx + 5, yt + 10], [sx + 10, y - 4], [sx - 6, y - 4]]);
  }
  g.restore();
}
function kapokFin(g, x, y, d, reach, h, w) {
  const fx = x + d * w * 0.42;
  // The fin's two faces (lit on the right-facing side), its crest a concave sweep down to the floor (a root, not a tent's side), the
  // brightest line, a root running on from its foot.
  const crest = (t) => [mix(fx + d * 8, x + d * reach, t), mix(y - h + 10, y + 2, t ** 0.55)];
  const C = Array.from({ length: 9 }, (_, i) => crest(i / 8));
  fillPts(g, rgb(d > 0 ? KC[1] : KC[3]), [[fx, y - h], ...C, [fx, y + 2]]);
  fillPts(g, rgb(d > 0 ? KC[2] : KC[0], 0.8), [...C, [mix(fx, x + d * reach, 0.8), y + 2]]);
  seg(g, rgb(KC[4], 0.6), 1.2, C);
  g.lineCap = 'round';
  curve(g, rgb(KC[0]), 4, x + d * reach - d * 6, y + 1, x + d * (reach + 20), y - 2, x + d * (reach + 46), y + 2);
  g.lineCap = 'butt';
  ell(g, rgb(MOSS[1], 0.7), x + d * reach * 0.7, y - 2, 10, 3);
}
function kapok(g, x, y, r) {
  // The giant: a pale grey trunk running up out of sight, plank buttresses flaring out to the floor, the burnt hollow at its foot.
  const w = 80;
  // Nov 23, fifth look (Adrian: the roots sat oddly): the trunk first, then its buttress roots in front of it, each from its own spot on
  // the trunk, lower and of every size, the far ones darker, so the base spreads like a real kapok's rather than a tent's two sides.
  kapokTrunk(g, x, -160, y, w, r);
  for (const [d, reach, h, at] of [[-1, 96, 84, 0.5], [1, 136, 88, 0.48], [-1, 74, 60, 0.2], [1, 104, 70, 0.26], [-1, 52, 40, -0.05], [1, 66, 46, 0.02]]) kapokFin(g, x + d * w * at, y, d, reach - w * at, h, w * 0.3);
  // Climbers and bromeliads up it, lianas off its limbs.
  climber(g, x - w * 0.2, y - 420, y - 100, w * 0.5, r);
  climber(g, x + w * 0.22, y - 360, y - 110, w * 0.4, r);
  for (let k = 0; k < 4; k++) splitLeaf(g, x - w * 0.3 + r() * w * 0.6, y - 140 - r() * 220, 16 + r() * 8, r() * 2 - 1, blend(LEAF.mid, LEAF.lite, r()));
  bromeliad(g, x + w * 0.42, y - 240, 18);
  bromeliad(g, x - w * 0.46, y - 330, 14);
  for (let k = 0; k < 4; k++) liana(g, x - 140 + r() * 280, -120, 200 + r() * 200, r);
  // The hollow's back: charred, a hole of dark the path runs through (its front is drawn over you).
  fillPts(g, '#120d09', [[x - 36, y], [x - 30, y - 70], [x - 16, y - 96], [x + 8, y - 104], [x + 26, y - 88], [x + 36, y - 60], [x + 40, y]]);
  for (let k = 0; k < 6; k++) seg(g, 'rgba(60,40,26,.6)', 1.4, [[x - 26 + k * 10, y - 4], [x - 22 + k * 9, y - 70 - r() * 20]]);
}
// Dec 6 (Adrian: "why doesn't it have leaves"; the fig was a trunk cut flat at its top, and the jungle starts here): a crown. The trunk
// forks into three limbs under a broad head of leaf lobes on an uneven dome, a dark mass under them so the lobes sit on shade, not on
// sky; sprays and lianas hanging off its underside.
function crown(g, x, top, w, r) {
  const span = w * 3.4 + r() * 30;
  // The fork: the trunk's top splits into the limbs' feet (its flat cut showed between them).
  g.fillStyle = rgb(BARK[1]);
  g.beginPath();
  g.moveTo(x - w * 0.47, top + 66);
  g.quadraticCurveTo(x - w * 0.46, top + 34, x - span * 0.24, top + 6);
  g.lineTo(x - span * 0.17, top + 2);
  g.quadraticCurveTo(x, top + 30, x + span * 0.17, top + 2);
  g.lineTo(x + span * 0.24, top + 6);
  g.quadraticCurveTo(x + w * 0.46, top + 34, x + w * 0.47, top + 66);
  g.closePath();
  g.fill();
  // The trunk's lit band and shaded seam carried on up into the limbs (they stopped on a flat line).
  g.lineCap = 'butt';
  curve(g, rgb(BARK[2]), w * 0.3, x + w * 0.27, top + 68, x + w * 0.34, top + 30, x + span * 0.2, top + 6);
  curve(g, rgb(BARK[0], 0.7), w * 0.15, x - w * 0.38, top + 68, x - w * 0.4, top + 30, x - span * 0.2, top + 6);
  g.lineCap = 'round';
  for (const [d, up] of [[-1, 0.5], [1, 0.7], [0.25, 1.1]]) {
    const ex = x + d * span * 0.75;
    const ey = top - 30 * up - r() * 16;
    curve(g, rgb(BARK[1]), w * 0.34, x + d * w * 0.1, top + 50, x + d * span * 0.3, top + 6, ex, ey);
    curve(g, rgb(BARK[2], 0.7), w * 0.12, x + d * w * 0.1 + 2, top + 46, x + d * span * 0.3 + 2, top + 3, ex + 2, ey - 2);
  }
  g.lineCap = 'butt';
  // The shade under the head, lumpy along its bottom.
  const dome = (u) => top - 30 - Math.sin(u * Math.PI) * (50 + w) + Math.sin(u * 9 + w) * 8;
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    ell(g, rgb(LEAF.deep), x + (u - 0.5) * span * 1.9, dome(u) + 14 + (i % 3) * 4, 18 + r() * 8, 12 + r() * 5);
  }
  // Lobes, back to front: the far ones darker, the near ones bigger, the lit side right; a row along the underside breaks its edge.
  for (let i = 0; i < 18; i++) {
    const u = r();
    leafCluster(g, x + (u - 0.5) * span * 1.9, dome(u) + r() * 26, 38 + r() * 26, r);
  }
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    leafCluster(g, x + (u - 0.5) * span * 1.9 + (r() - 0.5) * 12, dome(u) + 30 + r() * 10, 26 + r() * 12, r);
  }
  for (let k = 0; k < 4; k++) {
    const u = 0.15 + r() * 0.7;
    const hx = x + (u - 0.5) * span * 1.6;
    if (r() < 0.6) liana(g, hx, dome(u) + 40, 60 + r() * 110, r);
    else for (let i = 0; i < 4; i++) pleaf(g, rgb(blend(LEAF.dark, LEAF.mid, r())), hx + (r() - 0.5) * 14, dome(u) + 50 + i * 9, 12 + r() * 6, 3, Math.PI / 2 + (r() - 0.5) * 0.6);
  }
}
function fig(g, x, y, h, r) {
  const w = 22 + r() * 10;
  trunkBark(g, x, y - h + 60, y, w, r);
  crown(g, x, y - h, w, r);
  // The strangler's roots: a pale lattice wrapped round the host.
  for (let k = 0; k < 7; k++) {
    const sx = x - w * 0.5 + r() * w;
    curve(g, rgb([150, 140, 110], 0.85), 2.4 + r() * 2, sx, y - (h - 70) * (0.3 + r() * 0.7), x + (r() - 0.5) * w * 2, y - h * 0.4, x + (r() - 0.5) * w * 2.4, y);
  }
  mossOn(g, x, y - h, y, w, r);
  bromeliad(g, x + w * 0.4, y - h * 0.55, 14);
}
function palm(g, x, y, h, r) {
  const lean = (r() - 0.3) * 40;
  const tx = x + lean;
  const ty = y - h;
  g.lineCap = 'round';
  curve(g, rgb(BARK[1]), 7, x, y, x + lean * 0.2, y - h * 0.5, tx, ty);
  curve(g, rgb(BARK[3], 0.5), 2, x + 2, y, x + lean * 0.2 + 2, y - h * 0.5, tx + 2, ty);
  for (let k = 1; k < 12; k++) {
    const u = k / 12;
    const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * (x + lean * 0.2) + u * u * tx;
    const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y - h * 0.5) + u * u * ty;
    seg(g, rgb(BARK[0], 0.5), 1, [[px - 3.4, py], [px + 3.4, py]]);
  }
  // Feather fronds: a curved rib, leaflets drooping off both sides.
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI + (i / 7) * Math.PI + (r() - 0.5) * 0.2;
    const len = 50 + r() * 30;
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.35 + 26;
    const cx = tx + Math.cos(a) * len * 0.5;
    const cy = ty - 16 + Math.sin(a) * 10;
    const c = blend(LEAF.mid, LEAF.lite, (Math.cos(a) + 1) / 2 * 0.7);
    curve(g, rgb(blend(c, LEAF.deep, 0.3)), 1.6, tx, ty, cx, cy, ex, ey);
    for (let q = 1; q < 12; q++) {
      const u = q / 12;
      const px = (1 - u) * (1 - u) * tx + 2 * (1 - u) * u * cx + u * u * ex;
      const py = (1 - u) * (1 - u) * ty + 2 * (1 - u) * u * cy + u * u * ey;
      const l = 12 * (1 - u * 0.5);
      seg(g, rgb(c), 1.6, [[px, py], [px - 3, py + l]]);
      seg(g, rgb(c), 1.6, [[px, py], [px + 3, py + l]]);
    }
  }
  ell(g, rgb([120, 90, 50]), tx, ty + 4, 5, 4);
  g.lineCap = 'butt';
}
function treefern(g, x, y, h, r) {
  fillPts(g, rgb(BARK[0]), [[x - 5, y], [x - 4, y - h], [x + 4, y - h], [x + 6, y]]);
  for (let k = 0; k < h / 8; k++) ell(g, rgb(BARK[2], 0.5), x + (k % 2 ? 2 : -2), y - k * 8, 2, 1.4);
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI + (i / 9) * Math.PI;
    const len = 46 + r() * 20;
    const ex = x + Math.cos(a) * len;
    const ey = y - h + Math.sin(a) * len * 0.25 + 30;
    const cx = x + Math.cos(a) * len * 0.5;
    const cy = y - h - 22;
    const c = blend(LEAF.leaf, LEAF.lime, (Math.cos(a) + 1) / 2 * 0.6);
    curve(g, rgb(blend(c, LEAF.deep, 0.4)), 1.2, x, y - h, cx, cy, ex, ey);
    for (let q = 1; q < 11; q++) {
      const u = q / 11;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * ex;
      const py = (1 - u) * (1 - u) * (y - h) + 2 * (1 - u) * u * cy + u * u * ey;
      const l = 7 * (1 - u * 0.6);
      ell(g, rgb(c), px, py + l * 0.4, l * 0.35, l, 0.3);
      ell(g, rgb(c), px, py - l * 0.1, l * 0.35, l * 0.8, -0.3);
    }
  }
}
function snag(g, x, y, h, r) {
  fillPts(g, '#4a4036', [[x - 9, y], [x - 6, y - h], [x - 2, y - h - 14], [x + 4, y - h + 6], [x + 9, y]]);
  fillPts(g, '#6a5e50', [[x + 1, y], [x + 1, y - h + 2], [x + 4, y - h + 6], [x + 9, y]]);
  for (let k = 0; k < 5; k++) {
    const yy = y - h + 20 + k * (h / 6);
    curve(g, rgb([150, 160, 120], 0.8), 2, x + 6, yy, x + 10, yy + 18, x + 6, yy + 34);
    curve(g, rgb([150, 160, 120], 0.6), 1.4, x - 5, yy + 6, x - 9, yy + 20, x - 6, yy + 30);
  }
  bromeliad(g, x + 6, y - h * 0.6, 12);
  void r;
}
// Dec 6, later (Adrian, the way down: "make those trees bigger"): a spruce built tier by tier, each its own width and droop, the two sides
// uneven, a ragged hem, the shade in its core and on the left, dawn on its right shoulders, the trunk showing under the lowest tier.
function spruce(g, x, y, h, r, far = 0) {
  // Each its own green: bluer, warmer or darker (Dec 6, later: a stand of one colour read as copies).
  const tint = [[34, 70, 72], [64, 80, 40], [14, 34, 28]][Math.floor(r() * 3)];
  const k = r() * 0.3;
  const c0 = blend(far ? [56, 84, 76] : SPRUCE[0], tint, k);
  const c1 = blend(far ? [80, 104, 96] : SPRUCE[1], tint, k);
  const c2 = blend(far ? [100, 124, 112] : SPRUCE[2], tint, k * 0.6);
  const dawn = far ? c2 : [150, 150, 96];
  const lean = (r() - 0.5) * 0.04;
  fillPts(g, rgb(BARK[0]), [[x - h * 0.022 - 1.5, y + 1], [x - 1, y - h * 0.9], [x + 1, y - h * 0.9], [x + h * 0.022 + 1.5, y + 1]]);
  seg(g, rgb(BARK[2], 0.6), 1, [[x + h * 0.012, y], [x + 0.6, y - h * 0.24]]);
  const tiers = Math.max(8, Math.min(20, Math.round(h / 15)));
  for (let t = 0; t < tiers; t++) {
    const u = t / (tiers - 1);
    const cx = x + lean * h * (1 - u);
    const ty = y - h + 6 + u * (h * 0.8);
    const w = (5 + u ** 0.9 * h * 0.21) * (0.9 + r() * 0.2);
    const wl = w * (0.82 + r() * 0.3);
    const wr = w * (0.82 + r() * 0.3);
    const droop = 8 + u * 10 + r() * 5;
    g.beginPath();
    g.moveTo(cx, ty - 12);
    g.quadraticCurveTo(cx + wr * 0.45, ty - 3, cx + wr, ty + droop);
    // The hem: drooping needle tips, each dipping in a soft scallop to the next (no straight cuts).
    const n = 5 + Math.floor(r() * 4);
    let lx = cx + wr;
    for (let k = 1; k <= n; k++) {
      const px = cx + wr - (k / n) * (wr + wl) + (r() - 0.5) * 3;
      const py = ty + droop * (0.55 + (0.45 * Math.abs(px - cx)) / w) + (k % 2 ? 3 + r() * 3 : 0);
      g.quadraticCurveTo((lx + px) / 2, py - 3 - r() * 2, px, py);
      lx = px;
    }
    g.quadraticCurveTo(cx - wl * 0.45, ty - 3, cx, ty - 12);
    g.fillStyle = rgb(c0);
    g.fill();
    // Its lit right shoulder, a streak of dawn on top of it; the core in shade.
    fillPts(g, rgb(c1), [[cx + 1, ty - 10], [cx + wr * 0.96, ty + droop - 2], [cx + wr * 0.6, ty + droop * 0.7], [cx + wr * 0.3, ty + droop * 0.8]]);
    seg(g, rgb(c2), 1.3, [[cx + 2, ty - 8], [cx + wr * 0.5, ty - 1], [cx + wr * 0.85, ty + droop - 4]]);
    if (t % 2 === 0) seg(g, rgb(dawn, 0.55), 1, [[cx + wr * 0.4, ty - 2], [cx + wr * 0.8, ty + droop - 5]]);
    fillPts(g, rgb(blend(c0, [6, 16, 12], 0.4), 0.6), [[cx - 1, ty - 8], [cx - wl * 0.7, ty + droop * 0.8], [cx - wl * 0.2, ty + droop * 0.7]]);
  }
  // The leader.
  seg(g, rgb(c1), 1.6, [[x + lean * h, y - h + 4], [x + lean * h + 0.5, y - h - 8]]);
}
// A boulder half sunk in the turf (Dec 6, later, the way down's life): a lumpy dome of the Rise's grey, lit up and right, dark at its
// foot, a crack, a cap of moss, a contact shade.
function mossRock(g, x, y, s, r) {
  const w = s * (1 + r() * 0.5);
  const h = s * (0.6 + r() * 0.35);
  ell(g, 'rgba(10,14,10,.35)', x + 2, y + 1, w * 1.15, Math.max(1.5, h * 0.22));
  g.save();
  g.beginPath();
  g.moveTo(x - w, y + 1);
  g.bezierCurveTo(x - w * 1.04, y - h * 0.7, x - w * 0.4, y - h * (1 + r() * 0.1), x + w * (r() * 0.2), y - h);
  g.bezierCurveTo(x + w * 0.7, y - h * 0.95, x + w * 1.04, y - h * 0.5, x + w, y + 1);
  g.closePath();
  g.fillStyle = rgb(STONE[1]);
  g.fill();
  g.clip();
  ell(g, rgb(STONE[2], 0.85), x + w * 0.22, y - h * 0.62, w * 0.62, h * 0.42);
  ell(g, rgb(STONE[3], 0.5), x + w * 0.32, y - h * 0.78, w * 0.3, h * 0.16);
  ell(g, rgb(STONE[0], 0.65), x - w * 0.25, y + h * 0.05, w * 0.95, h * 0.38);
  curve(g, rgb(STONE[0], 0.7), 0.9, x - w * 0.1, y - h * 0.9, x + w * 0.05, y - h * 0.5, x - w * 0.15, y - h * 0.1);
  ell(g, rgb(MOSS[0], 0.9), x - w * 0.15, y - h * 0.92, w * 0.62, h * 0.24);
  ell(g, rgb(MOSS[1], 0.9), x - w * 0.05, y - h * 0.98, w * 0.42, h * 0.14);
  for (let k = 0; k < 6; k++) ell(g, rgb(MOSS[2], 0.8), x + (r() - 0.6) * w * 0.9, y - h * (0.85 + r() * 0.12), 1, 0.6);
  g.restore();
}
// Mountain flowers in a clump: stems, leaves, heads in the forest's warm colours (no purple: Adrian's rule).
function wildflowers(g, x, y, s, r) {
  const c = ['#e8c24a', '#efe6d2', '#d8642e', '#e89a3a', '#c8402e'][Math.floor(r() * 5)];
  for (let k = 0; k < 4 + r() * 5; k++) {
    const fx = x + (r() - 0.5) * s * 1.6;
    const fh = s * (0.5 + r() * 0.6);
    seg(g, rgb([70, 110, 50]), 0.8, [[fx, y + 1], [fx + (r() - 0.5) * 3, y - fh]]);
    ell(g, rgb([80, 130, 56]), fx + 1.5, y - fh * 0.35, 2.2, 0.9, 0.5);
    ell(g, c, fx, y - fh, 1.8 + r(), 1.4 + r() * 0.6);
    ell(g, 'rgba(255,240,200,.5)', fx - 0.4, y - fh - 0.5, 0.7, 0.4);
  }
}
function pine(g, x, y, h, r) {
  // A taiga pine: a tall trunk, orange in its upper bark, a few flat-topped clumps.
  fillPts(g, rgb(BARK[1]), [[x - 5, y], [x - 3, y - h], [x + 3, y - h], [x + 5, y]]);
  fillPts(g, '#b0683a', [[x - 3, y - h * 0.45], [x - 2.5, y - h], [x + 2.5, y - h], [x + 3, y - h * 0.45]]);
  for (let k = 0; k < 4; k++) {
    const cy = y - h + k * 22 + r() * 10;
    const cx = x + (r() - 0.5) * 40;
    seg(g, rgb(BARK[1]), 2, [[x, cy + 10], [cx, cy]]);
    ell(g, rgb(SPRUCE[0]), cx, cy, 22 + r() * 10, 9);
    ell(g, rgb(SPRUCE[2]), cx + 4, cy - 3, 14, 4);
  }
}
function birch(g, x, y, h, r) {
  fillPts(g, '#e3ded2', [[x - 4, y], [x - 3, y - h], [x + 3, y - h], [x + 4, y]]);
  fillPts(g, '#c8c2b2', [[x - 4, y], [x - 3, y - h], [x - 1, y - h], [x - 1.5, y]]);
  for (let k = 0; k < h / 14; k++) seg(g, '#2a2622', 1.6, [[x - 3, y - k * 14 - r() * 8], [x + (r() - 0.3) * 4, y - k * 14 - r() * 8]]);
  for (let k = 0; k < 10; k++) ell(g, rgb(blend([120, 150, 60], [190, 200, 100], r())), x + (r() - 0.5) * 40, y - h + r() * 50, 8 + r() * 6, 5 + r() * 3);
}

// ---------- The floors' dressing: the hedge and the trees at the back of each floor ----------
// What stands at the back of a floor (z about DZ - 4): trees first (the farthest), then the hedge of bushes, several rows deep, big and
// packed in the jungle (Adrian: lots of them, bigger than Larchfall's), low and sparse in the Grey Wood. One sprite per floor.
const KAPOK_HOLE = [KAPOK.x - 40, KAPOK.x + 44];
const DRESS_W = 640;
function dressFloor(x0, x1, y, k, c0) {
  const c1 = Math.min(x1, c0 + DRESS_W);
  const e = baked(`rw${TAG}dress${c0},${y}`, [c0 - 130, y - 560, c1 - c0 + 260, 566], (g) => {
    const r = seeded(c0 * 7 + y);
    // Nov 24: the rock past the climb takes the jungle's dressing; only the Spill's rocks keep their ferns.
    const rock = k === 'boulder' && x0 < MIRE_END;
    // Trees.
    for (let x = Math.max(x0 + 20, c0) + r() * 60; x < Math.min(x1 - 10, c1); x += rock ? 70 + r() * 90 : 120 + r() * 140) {
      if (!TAG && x > KAPOK_HOLE[0] - 120 && x < KAPOK_HOLE[1] + 120) continue;
      // The camp is a clearing.
      if (!TAG && x > CAMP[0] + 60 && x < CAMP[1] - 60) continue;
      const t = r();
      if (rock) {
        // The Rise's spruces on the first rock, tree ferns after: the woods change under you.
        // Dec 6, later (Adrian: "make those trees bigger and add as much natural life there"): tall spruces (a giant now and then) close
        // together, a young one beside some; under the crag's shoulder no taller than its walk line, so none stands in front of the path.
        if (x >= RX(1100)) {
          if (t < 0.5) treefern(g, x, y, 70 + r() * 40, r);
        } else if (t < 0.8) {
          const room = x > SH_X0 - 40 && x < SH_XE ? y - shoulderProf(x) - 16 : 1e9;
          const h = Math.min(room, r() < 0.22 ? 320 + r() * 90 : 170 + r() * 140);
          if (h > 70) spruce(g, x, y, h, r);
          if (r() < 0.45 && room > 90) spruce(g, x + 26 + r() * 20, y + 1, Math.min(room, 60 + r() * 60), r);
        }
      } else if (t < 0.3) fig(g, x, y, 380, r);
      else if (t < 0.55) palm(g, x, y, 170 + r() * 90, r);
      else if (t < 0.8) treefern(g, x, y, 80 + r() * 60, r);
      else snag(g, x, y, 150 + r() * 80, r);
    }
    if (!TAG && k === 'ground' && c0 <= KAPOK.x && c1 > KAPOK.x) kapok(g, KAPOK.x, y, r);
    // The way down's floor life (Dec 6, later): mossy boulders, a fallen spruce's stump, clumps of mountain flowers.
    if (rock && !TAG) {
      for (let x = Math.max(x0 + 30, c0) + r() * 80; x < Math.min(x1 - 30, c1); x += 90 + r() * 140) {
        const t = r();
        if (t < 0.55) mossRock(g, x, y + 1, 8 + r() * 16, r);
        else if (t < 0.7) {
          mossRock(g, x, y + 1, 14 + r() * 12, r);
          mossRock(g, x + 16 + r() * 8, y + 2, 6 + r() * 6, r);
        } else wildflowers(g, x, y, 10 + r() * 8, r);
      }
    }
    // The hedge, back row to front row.
    for (const row of [0, 1, 2]) {
      const dy = row * 1.5;
      for (let x = Math.max(x0 + 4, c0) + r() * 20; x < Math.min(x1 - 4, c1); x += 18 + r() * 26) {
        if (!TAG && k === 'ground' && x > KAPOK_HOLE[0] - 30 && x < KAPOK_HOLE[1] + 30) continue;
        if (!TAG && row > 0 && x > CAMP[0] + 60 && x < CAMP[1] - 60) continue;
        const t = r();
        const s = 16 + r() * 22 + (2 - row) * 6;
        if (rock) {
          if (t < 0.5) fern(g, x, y + dy, s * 0.8, r);
          else if (t < 0.85 || row < 2) bush(g, x, y + dy, s * 0.7, r);
          else wildflowers(g, x, y + dy, s * 0.5, r);
        } else if (t < 0.2) bush(g, x, y + dy, s, r, row === 2 ? 1 : 0);
        else if (t < 0.3) ear(g, x, y + dy, s * 1.1, r);
        else if (t < 0.36) heli(g, x, y + dy, s * 0.9, r);
        else if (t < 0.44) palmetto(g, x, y + dy, s, r);
        // Dec 7 (Adrian: ferns, a lot of them, the whole area, like the Kill Pit): ferns half the hedge.
        else if (t < 0.9) fern(g, x, y + dy, s, r);
        else if (t < 0.96) monstera(g, x, y + dy, s * 0.9, r);
        else cane(g, x, y + dy, s * 0.6, r);
      }
    }
    // A last row of tall ferns in front of the hedge (Dec 7).
    if (!rock || x0 >= MIRE_END)
      for (let x = Math.max(x0 + 10, c0) + r() * 30; x < Math.min(x1 - 10, c1); x += 30 + r() * 40) {
        if (!TAG && k === 'ground' && x > KAPOK_HOLE[0] - 30 && x < KAPOK_HOLE[1] + 30) continue;
        if (!TAG && x > CAMP[0] + 60 && x < CAMP[1] - 60) continue;
        fern(g, x, y + 4, 24 + r() * 18, r);
      }
  }, sharp());
  e.world = true;
  return e;
}
// Dec 7 (Adrian: ferns everywhere, and fast): two more baked layers per floor and chunk, no per-frame painting. The bed: low ferns across
// the top just behind the play line, gaps between so the floor still shows. The lip: fronds hanging over the front's edge, a few small
// ones standing on it (short enough to stay under your feet).
const fernFree = (x, k) => k === 'dam' || (!TAG && ((k === 'ground' && x > KAPOK_HOLE[0] - 30 && x < KAPOK_HOLE[1] + 30) || (x > CAMP[0] + 60 && x < CAMP[1] - 60)));
function fernBed(x0, x1, y, k, c0) {
  const c1 = Math.min(x1, c0 + DRESS_W);
  const e = baked(`rw${TAG}fbed${c0},${y}`, [c0 - 50, y - 50, c1 - c0 + 100, 56], (g) => {
    const r = seeded(c0 * 13 + y * 3);
    for (let x = Math.max(x0 + 12, c0) + r() * 30; x < Math.min(x1 - 12, c1); x += 26 + r() * 50) {
      if (fernFree(x, k) || r() < 0.2) continue;
      fern(g, x, y + 2, 11 + r() * 9, r);
      if (r() < 0.35) fern(g, x + 10 + r() * 8, y + 3, 7 + r() * 5, r, LEAF.dark, LEAF.leaf);
    }
  }, sharp());
  e.world = true;
  return e;
}
function fernLip(x0, x1, y, k, c0) {
  const c1 = Math.min(x1, c0 + DRESS_W);
  const e = baked(`rw${TAG}flip${c0},${y}`, [c0 - 40, y - 16, c1 - c0 + 80, 60], (g) => {
    const r = seeded(c0 * 17 + y * 5);
    for (let x = Math.max(x0 + 14, c0) + r() * 40; x < Math.min(x1 - 14, c1); x += 40 + r() * 70) {
      if (fernFree(x, k)) continue;
      // Hanging: a fern turned over at the edge, its fronds down the face.
      g.save();
      g.translate(x, y + 1);
      g.scale(1, -0.75);
      fern(g, 0, 0, 14 + r() * 12, r, LEAF.dark, LEAF.leaf);
      g.restore();
      if (r() < 0.5) fern(g, x + (r() - 0.5) * 20, y + 1, 6 + r() * 5, r);
    }
  }, sharp());
  e.world = true;
  return e;
}

// ---------- The floors' tops (seen from above) and fronts ----------
// Top: row 0 is the back edge (z = DZ), the last row the front (z = -DZ). Rounded ends. Big shapes, then medium, then small.
const topSprite = (x0, x1, k) =>
  sprite(`rw${TAG}top${x0},${x1},${k}`, [x0 - 3, 0, x1 - x0 + 6, 2 * DZ], (g) => {
    const r = seeded(x0 * 5 + x1);
    // Nov 23, third look (Adrian: unfinished corners): the top ends where the block does (a boulder's cushion still curls past).
    const a = x0;
    const b = x1;
    const T = 2 * DZ;
    g.beginPath();
    const turf = k === 'boulder';
    if (turf) {
      // Nov 23, third look (Adrian: blocky, "minecrafty"): the turf's far edge wanders; its near edge and ends meet the front and the
      // sides exactly (fifth look: they didn't), the rounding is in the rock's top edges (`outlineOf`), seen on the ends.
      g.moveTo(a, T);
      g.lineTo(a, 3);
      for (let x = a; x <= b; x += 6) g.lineTo(x, 1.5 + 1.6 * Math.sin(x * 0.21 + x0) + 0.9 * Math.sin(x * 0.53));
      g.lineTo(b, 3);
      g.lineTo(b, T);
    } else g.rect(a, 0, b - a, T);
    g.closePath();
    const base = {
      bank: [[0, '#3d4a26'], [0.4, '#4a4a2c'], [1, '#5a5634']],
      root: [[0, '#4a3a26'], [1, '#6a5236']],
      ground: [[0, '#3a3a20'], [0.5, '#4e4428'], [1, '#5e5030']],
      boulder: [[0, '#40562a'], [0.5, '#4e6a30'], [1, '#5c7735']],
      stone: [[0, '#40562a'], [0.5, '#4e6a30'], [1, '#5c7735']],
      podzol: [[0, '#4a3e2a'], [0.5, '#5e4a30'], [1, '#6e5636']],
      dam: [[0, '#4a3624'], [1, '#6a4e32']],
    }[k] ?? [[0, '#444'], [1, '#666']];
    g.fillStyle = vgrad(g, 0, T, base);
    g.fill();
    g.save();
    g.clip();
    if (k === 'dam') {
      // Logs laid side by side, each with bark ridges and a lit top line; mud packed between, sticks across.
      for (let x = a; x < b; x += 13 + r() * 3) {
        g.fillStyle = rgb(blend(BARK[1], BARK[2], r()));
        g.fillRect(x, 0, 11, T);
        g.fillStyle = rgb(BARK[3], 0.5);
        g.fillRect(x + 6, 0, 2, T);
        g.fillStyle = rgb(MUD[0], 0.8);
        g.fillRect(x + 11, 0, 2.4, T);
      }
      for (let i = 0; i < 6; i++) seg(g, rgb(BARK[0]), 1.4, [[a + r() * (b - a), r() * T], [a + r() * (b - a), r() * T]]);
    } else if (turf) {
      // The Rise's turf carried on (Nov 23, later, Adrian: the same stone as Areas 5-6), wetter: moss cushions, a stone or two through it,
      // a puddle.
      for (let x = a; x < b; x += 24 + r() * 50) ell(g, rgb([70, 96, 44], 0.6), x, r() * T, 16 + r() * 30, 2.4 + r() * 3);
      for (let i = 0; i < (b - a) / 22; i++) ell(g, rgb(blend(MOSS[1], MOSS[2], r()), 0.8), a + r() * (b - a), r() * T, 5 + r() * 9, 1.8 + r() * 2);
      for (let i = 0; i < (b - a) / 60; i++) {
        const x = a + r() * (b - a);
        const t = 4 + r() * (T - 8);
        const w = 3 + r() * 5;
        ell(g, 'rgba(10,12,16,.35)', x + 1, t + 1, w * 1.2, w * 0.45);
        ell(g, rgb([104, 102, 108]), x, t, w, w * 0.5);
        ell(g, rgb([150, 146, 150]), x - w * 0.2, t - w * 0.2, w * 0.5, w * 0.2);
      }
      if (r() < 0.6) ell(g, rgb(WATER_C.sky, 0.6), a + (b - a) * (0.3 + r() * 0.4), T * 0.5, 10, 2);
      // Toward the bank, mud and fallen leaves come in over the moss.
      for (let x = a; x < b; x += 3) {
        const m = muddy(x);
        if (m <= 0) continue;
        if (r() < m * 0.5) ell(g, rgb(MUD[1], 0.5), x, r() * T, 6 + r() * 12, 1.6 + r() * 2);
        if (r() < m * 0.9) ell(g, rgb([[132, 92, 44], [160, 120, 56], [110, 76, 40]][Math.floor(r() * 3)]), x, r() * T, 2.4, 0.9, r() * 3);
      }
    } else if (k === 'podzol') {
      // Needle litter in rusty drifts, moss cushions, pale lichen rosettes, lingonberry, a stone, cones.
      for (let x = a; x < b; x += 20 + r() * 50) ell(g, rgb(blend(POD.rust, POD.rustLt, r()), 0.5), x, r() * T, 14 + r() * 30, 2 + r() * 3);
      for (let i = 0; i < (b - a) * 1.6; i++) {
        const x = a + r() * (b - a);
        const t = r() * T;
        const ang = r() * TAU;
        seg(g, rgb(r() < 0.5 ? POD.rust : [120, 70, 34], 0.8), 0.7, [[x, t], [x + Math.cos(ang) * 3.4, t + Math.sin(ang) * 0.8]]);
      }
      for (let i = 0; i < (b - a) / 30; i++) {
        const x = a + r() * (b - a);
        const t = r() < 0.6 ? r() * T * 0.4 : r() * T;
        ell(g, rgb(blend(MOSS[0], MOSS[1], r())), x, t, 7 + r() * 9, 2.4 + r() * 2);
        ell(g, rgb(MOSS[2], 0.7), x + 2, t - 0.8, 4, 1);
      }
      for (let i = 0; i < (b - a) / 40; i++) {
        const x = a + r() * (b - a);
        const t = r() * T;
        for (let q = 0; q < 5; q++) ell(g, '#b4bc98', x + (r() - 0.5) * 6, t + (r() - 0.5) * 2, 2, 0.9);
      }
      for (let i = 0; i < (b - a) / 70; i++) {
        const x = a + r() * (b - a);
        const t = r() < 0.5 ? 3 + r() * 6 : T - 4 - r() * 6;
        const w = 3 + r() * 5;
        ell(g, rgb(STONE[0], 0.4), x + 1, t + 1, w * 1.2, w * 0.45);
        ell(g, rgb(STONE[2]), x, t, w, w * 0.55);
        ell(g, rgb(STONE[3]), x - w * 0.2, t - w * 0.2, w * 0.5, w * 0.2);
      }
      for (let i = 0; i < (b - a) / 90; i++) ell(g, '#6a4422', a + r() * (b - a), r() * T, 2.4, 1.4, r() * 3);
    } else {
      // The first bank still has the Spill's moss and stones showing through at its near end.
      if (k === 'bank') for (let x = a; x < b; x += 3) {
        const m = 1 - muddy(x);
        if (m <= 0.02) continue;
        g.fillStyle = rgb([78, 104, 48], m * 0.55);
        g.fillRect(x, 0, 3.2, T);
        if (r() < m * 0.3) ell(g, rgb(blend(MOSS[1], MOSS[2], r()), 0.8), x, r() * T, 5 + r() * 8, 1.8 + r() * 2);
        if (r() < m * 0.1) ell(g, rgb([120, 118, 122]), x, 4 + r() * (T - 8), 3 + r() * 4, 1.6 + r() * 1.6);
      }
      // Mud and litter: big damp patches, moss lobes, leaves fallen everywhere (more in the dry Green), roots snaking across, puddles.
      for (let x = a; x < b; x += 24 + r() * 60) ell(g, rgb(k === 'ground' ? [74, 62, 38] : MUD[1], 0.55), x, r() * T, 18 + r() * 40, 2.5 + r() * 3);
      for (let i = 0; i < (b - a) / (k === 'ground' ? 26 : 18); i++) {
        const x = a + r() * (b - a);
        const t = r() < 0.5 ? r() * T * 0.35 : r() * T;
        ell(g, rgb(blend(MOSS[0], MOSS[1], r())), x, t, 6 + r() * 14, 2 + r() * 2.6);
        ell(g, rgb(MOSS[2], 0.6), x + 2, t - 0.7, 4 + r() * 4, 0.9);
      }
      const leaves = (b - a) * (k === 'ground' ? 1.4 : 0.5);
      for (let i = 0; i < leaves; i++) {
        const x = a + r() * (b - a);
        const t = r() * T;
        const c = [[132, 92, 44], [160, 120, 56], [110, 76, 40], [90, 104, 46], [178, 140, 66]][Math.floor(r() * 5)];
        ell(g, rgb(c), x, t, 2.6 + r() * 1.6, 0.9 + r() * 0.5, r() * 3);
      }
      // The trodden middle: darker, smoother patches (never a stripe).
      for (let x = a + 12 + r() * 30; x < b - 12; x += 40 + r() * 70) ell(g, rgb(MUD[0], 0.32), x, DZ + (r() - 0.5) * 4, 14 + r() * 36, 2.2 + r() * 1.6);
      for (let i = 0; i < (b - a) / 90; i++) {
        const x0r = a + r() * (b - a);
        const len = 30 + r() * 60;
        g.strokeStyle = rgb(BARK[1]);
        g.lineWidth = 2.4 + r() * 2;
        g.beginPath();
        g.moveTo(x0r, 0);
        g.quadraticCurveTo(x0r + len * 0.3, T * 0.4, x0r + len * 0.6, T * (0.7 + r() * 0.3));
        g.stroke();
        g.strokeStyle = rgb(BARK[3], 0.5);
        g.lineWidth = 0.8;
        g.stroke();
      }
      if (k !== 'ground') for (let i = 0; i < (b - a) / 160; i++) {
        const x = a + 20 + r() * (b - a - 40);
        const t = 6 + r() * (T - 12);
        ell(g, rgb(WATER_C.mid), x, t, 9 + r() * 10, 2.2);
        ell(g, rgb(WATER_C.sky, 0.6), x - 2, t - 0.6, 5, 0.8);
      }
    }
    // The back edge in the hedge's shade; the front edge is the brightest line (its shoulder carries it on down).
    g.fillStyle = vgrad(g, 0, 7, [[0, 'rgba(8,16,10,.6)'], [1, 'rgba(8,16,10,0)']]);
    g.fillRect(a, 0, b - a, 7);
    g.fillStyle = k === 'podzol' ? '#d8c69a' : k === 'dam' ? '#d0b07a' : '#c8dc8a';
    g.fillRect(a, T - 1.3, b - a, 1.3);
    g.restore();
  });

// "The edge" (docs/2.5d.md): a rounded shoulder of the top's stuff curling over, its shade, a band under it with a ragged foot, lobes, the
// body's stones knuckling up into it. `mat`: what the shoulder is (moss, litter, needles, rock moss).
const BAND_AT = [0, 0.22, 0.5, 0.78, 1];
const SHOULDER = {
  moss: [[156, 196, 96], [104, 150, 64], [66, 106, 46], [34, 60, 30]],
  litter: [[176, 168, 92], [120, 120, 62], [80, 80, 42], [44, 42, 24]],
  needles: [[176, 186, 120], [110, 130, 70], [74, 92, 50], [40, 46, 28]],
  rock: [[150, 186, 100], [98, 140, 66], [62, 98, 46], [30, 52, 30]],
};
function edge(g, x0, x1, y, r, mat, bandCol, join = [false, false], deep = 1) {
  const ph = [r(), r(), r(), r(), r(), r()].map((v) => v * TAU);
  const lobes = [];
  for (let x = x0 + 16 + r() * 30; x < x1 - 16; x += 40 + r() * 90) lobes.push([x, 2.5 + r() * 5, 7 + r() * 12]);
  // A free end tapers off; an end joined flush to the next floor (Nov 23, Adrian: the ramps read cut) runs on, its wobble settling to the
  // same plain shoulder the neighbour's settles to, so the two lips meet as one.
  const end = (x) => Math.sqrt(clamp01(Math.min(join[0] ? 8 : x - x0 + 3, join[1] ? 8 : x1 + 3 - x) / 8));
  const calm = (x) => Math.min(join[0] ? clamp01((x - x0) / 30) : 1, join[1] ? clamp01((x1 - x) / 30) : 1);
  const SH = (x) => mix(5, 5 + 1.6 * Math.sin(x / 31 + ph[0]) + Math.sin(x / 11 + ph[1]) + 0.5 * Math.sin(x / 4.7 + ph[2]) + lobes.reduce((s, [c, h, w]) => s + h * Math.exp(-(((x - c) / w) ** 2)), 0), calm(x)) * end(x);
  const BD = (x) => (bandCol ? mix(4, Math.max(0, 4 + 6 * Math.sin(x / 61 + ph[3]) + 3 * Math.sin(x / 19 + ph[4])), calm(x)) * deep : 0);
  const foot = (x) => y + Math.max(SH(x) + 1, SH(x) * 0.6 + BD(x)) + (1.2 * Math.sin(x / 4.1 + ph[5]) + 0.7 * Math.sin(x / 2.3)) * calm(x);
  const XS = [];
  for (let x = x0 + (join[0] ? 0 : 1); x < x1 - 1; x += 2) XS.push(x);
  XS.push(join[1] ? x1 : x1 - 1);
  const band = (f0, f1, c) => {
    g.beginPath();
    XS.forEach((x, i) => (i ? g.lineTo(x, f0(x)) : g.moveTo(x, f0(x))));
    for (let i = XS.length - 1; i >= 0; i--) g.lineTo(XS[i], f1(XS[i]));
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  for (const [c, h, w] of lobes) ell(g, 'rgba(4,8,6,.35)', c + 2, y + SH(c) + 4, w * 1.1, h * 0.7);
  if (bandCol) {
    band(() => y + 1, foot, rgb(bandCol));
    band((x) => y + SH(x) * 0.6, (x) => mix(y + SH(x) * 0.6, foot(x), 0.45), 'rgba(4,8,6,.5)');
    band((x) => mix(y + SH(x) * 0.6, foot(x), 0.55), (x) => mix(y + SH(x) * 0.6, foot(x), 0.6) + 0.8, rgb(blend(bandCol, [220, 210, 170], 0.3), 0.5));
    band((x) => foot(x) - 2.2, foot, 'rgba(2,4,3,.5)');
    // Pebbles and root ends in the band, crumbs below its foot.
    for (let x = x0 + 6; x < x1 - 6; x += 9 + r() * 12) {
      const room = foot(x) - y - SH(x);
      if (room < 4 || r() < 0.4) continue;
      const w = 2 + r() * 4;
      const py = y + SH(x) + room * (0.4 + r() * 0.5);
      ell(g, 'rgba(2,4,3,.4)', x + 0.8, py + 0.8, w * 0.6, w * 0.3);
      ell(g, rgb(blend(STONE[1], STONE[2], r())), x, py, w * 0.55, w * 0.32);
    }
    for (let x = x0 + 10 + r() * 10; x < x1 - 10; x += 22 + r() * 30) {
      const fy = foot(x);
      const len = 6 + r() * 16;
      curve(g, rgb(BARK[1]), 1.6, x, fy - 2, x + (r() - 0.5) * 6, fy + len * 0.5, x + (r() - 0.5) * 8, fy + len);
    }
  }
  band((x) => y + SH(x) - 1, (x) => y + SH(x) + 3.5, 'rgba(2,6,4,.45)');
  band((x) => y + SH(x) - 1, (x) => y + SH(x) + 7, 'rgba(2,6,4,.2)');
  const C = SHOULDER[mat];
  for (let x = x0; x < x1; x += 3) {
    const xb = Math.min(x1, x + 3.6);
    for (let i = 0; i < 4; i++) {
      const ya = (u) => y + SH(u) * BAND_AT[i] - (i ? 0.3 : 0.5);
      const yb = (u) => y + SH(u) * BAND_AT[i + 1];
      fillPts(g, rgb(C[i]), [[x, ya(x)], [xb, ya(xb)], [xb, yb(xb)], [x, yb(x)]]);
    }
  }
  // Moss beards and fern fronds hanging off the shoulder's foot; the crest, the brightest line on screen.
  if (mat !== 'needles') {
    for (let x = x0 + 8; x < x1 - 8; x += 7 + r() * 14) {
      if (r() < 0.55) continue;
      const fy = y + SH(x) - 1;
      const len = 4 + r() * 12;
      curve(g, rgb(blend(C[1], C[2], r())), 1.6, x, fy, x + (r() - 0.5) * 4, fy + len * 0.6, x + (r() - 0.5) * 3, fy + len);
    }
  } else {
    for (let x = x0 + 8; x < x1 - 8; x += 10 + r() * 16) if (r() < 0.4) ell(g, rgb([170, 90, 40]), x, y + SH(x) + 1, 2.4, 1);
  }
  g.fillStyle = rgb(blend(C[0], [255, 250, 220], 0.4));
  g.fillRect(x0, y - 0.6, x1 - x0, 1.4);
  return foot;
}

// Nov 23, later (Adrian: no flat vertical lines, natural, with curves, every block): each block's sides wander in as they go down, an
// undercut with lumps, never past its top's ends (where you stand is the floor's edge). A side against a lower floor comes back to it at
// that floor's top; a side against a higher one stays straight (they're one rock). The podzol too since Nov 24 (it had square ends).
// Points at z = 0, clockwise from the top left.
// Dec 1: a way-down cliff whose left end starts under the end of a higher one (rootmap.js OV).
const tucked = (x0, y) => LAY === GROUND && x0 < CLIFF_END && GROUND.some((q) => SOLID.has(q[3]) && q[0] < x0 && q[1] > x0 && yOf(q, x0) < y);
// Which ends of a floor meet a solid neighbour at or above its own height there (a ramp's at its end): one rock, so no side face and no
// tapered lip there (Nov 23, Adrian: the ramps' joins showed a slanted cut from afar).
const joinsOf = (x0, x1, y) => {
  const me = LAY.find((q) => q[0] === x0 && q[1] === x1 && q[2] === y);
  if (!me) return [false, false];
  // Nov 30: cliff 1 grows out of the mountain's face under the Rise's river (cliffs.js): no end of its own there.
  const l = LAY.find((q) => q[1] === x0 && SOLID.has(q[3])) ?? (LAY === GROUND && x0 === CLIFF1.x0 && y === CLIFF1.y ? [x0 - 400, x0, RISE_RIM, 'boulder'] : null);
  const r = LAY.find((q) => q[0] === x1 && SOLID.has(q[3]));
  return [(!!l && yOf(l, x0) <= y) || tucked(x0, y), !!r && yOf(r, x1) <= yOf(me, x1)];
};
// The solid floors either side standing higher where they meet this one (Nov 23, Adrian: this floor's hedge lay over their rock, and two
// stuffs met on a straight line): its hedge is cut out of their rock (`carve`), and an earth face fades into a different neighbour's.
const higherOf = (x0, x1, y) => {
  const me = LAY.find((q) => q[0] === x0 && q[1] === x1 && q[2] === y);
  if (!me) return [null, null];
  const l = LAY.find((q) => q[1] === x0 && SOLID.has(q[3]));
  const r = LAY.find((q) => q[0] === x1 && SOLID.has(q[3]));
  return [l && yOf(l, x0) < y ? l : null, r && yOf(r, x1) < yOf(me, x1) ? r : null];
};
const BLEND = 60;
const blendOf = (x0, x1, y, k) => (k === 'bank' || k === 'ground' || k === 'podzol' ? higherOf(x0, x1, y).map((n) => (n && n[3] !== k ? BLEND : 0)) : [0, 0]);
// Clip away a neighbour's rock from what's drawn next on the plane at depth z: its body swept from its front back to z, a few slices.
function carve(g, vx, n, z) {
  const m = (n[4] ?? 0) / (n[1] - n[0]);
  const body = outlineOf(n[0], n[1], n[2], n[3]).map(([x, py]) => [x, py + m * (x - n[0])]);
  for (let i = 0; i <= 4; i++) {
    const k = sOf(mix(-DZ, z, i / 4)) / sOf(z);
    g.beginPath();
    g.rect(-1e5, -1e5, 2e5, 2e5);
    body.forEach(([x, py], j) => (j ? g.lineTo : g.moveTo).call(g, vx + (x - vx) * k, VY + (py - VY) * k));
    g.closePath();
    g.clip('evenodd');
  }
}
const OUTLINE = new Map();
// Dec 6, latest (Adrian: the Mire's root "looks floating, textures are bad"): a root's knee flares out toward the water, the way a
// buttressed trunk's foot does, instead of undercutting (top wider than its foot read as a slab laid on the water). How far out at height h.
const rootFlare = (h) => 30 * clamp01((h - (WATER - 70)) / 70) ** 1.6;
function outlineOf(x0, x1, y, k) {
  const key = `${TAG}${x0},${x1},${y}`;
  let o = OUTLINE.get(key);
  if (o) return o;
  const foot = footOf(x0);
  const r = seeded(Math.round(x0 * 3 + y * 7 + 11));
  const ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU];
  const deep = Math.min(30, 6 + (x1 - x0) * 0.1);
  // Dec 1, later (Adrian: the way down "unnatural"): its cliffs' sides had a fine wiggle every 8 px, so the live ends turned light and
  // dark strip by strip, a sawtooth ribbon. Big slow bulges there, and longer pieces.
  const fine = downRock(x0, k) ? 0.25 : 1;
  // How far in a side is d px under the top; `stop`, a lower neighbour's top, where it comes back out.
  const inset = (d, i, stop) => {
    if (stop === null) return -1; // joined: overlap the neighbour a pixel so no hairline shows between them
    if (k === 'root') return -(rootFlare(y + d) * (0.8 + 0.25 * Math.sin(ph[i + 2])) + 3 * Math.sin(d / 19 + ph[i]) * clamp01(d / 16));
    const u = clamp01(d / 140);
    let v = deep * (0.2 + 0.8 * u) * (fine < 1 ? 0.8 + 0.2 * Math.sin(d / 70 + ph[i]) : 0.7 + 0.3 * Math.sin(d / 27 + ph[i])) + 4 * fine * Math.sin(d / 8.5 + ph[i + 2]) * (0.3 + u);
    // Dec 8 (Adrian: cliff 1's right end "a vertical straight cropped line" from the left): the way down's sides bulge and pinch, big and
    // slow, a few smaller knuckles on them.
    if (fine < 1) v += (10 + 10 * Math.sin(d / 46 + ph[i + 2]) + 4 * Math.sin(d / 17 + ph[i])) * clamp01((d - 10) / 40);
    v *= clamp01(d / 14);
    if (stop !== undefined) v *= clamp01((stop - y - d) / 20);
    return Math.max(0, v);
  };
  // A neighbour's height where it meets this block (a ramp's at its end), against this block's own there (Nov 23, third look: the
  // Green's slopes; a ramp meets its floors at their height, so those sides are one rock).
  const me = LAY.find((q) => q[0] === x0 && q[1] === x1);
  const rp = me?.[4] ?? 0;
  const side = (nb, x, own) => (nb ? (yOf(nb, x) > own ? yOf(nb, x) - (own - y) : null) : undefined);
  const sl = tucked(x0, y) ? null : side(LAY.find((q) => q[1] === x0 && SOLID.has(q[3])), x0, y);
  const sr = side(LAY.find((q) => q[0] === x1 && SOLID.has(q[3])), x1, y + rp);
  const ds = [];
  // A boulder's top corners are rounded under its turf (Nov 23, third look); the rock past the climb is one too (Nov 24).
  const R = k === 'boulder' ? 9 : 0;
  const ci = (d, open) => (open && d < R ? R - Math.sqrt(R * R - (R - d) ** 2) : 0);
  for (let d = 0; d < R; d += 2) ds.push(d);
  for (let d = R ? 12 : 0; d < foot - y; d += fine < 1 ? 14 : 8) ds.push(d);
  ds.push(foot - y);
  o = [...ds.map((d) => [x1 - inset(d, 0, sr) - ci(d, sr === undefined), y + d]), ...ds.reverse().map((d) => [x0 + inset(d, 1, sl) + ci(d, sl === undefined), y + d])];
  OUTLINE.set(key, o);
  return o;
}
// Dec 1, later (Adrian: the crag past the fall "looks so bad, unnatural, lacks depth, texture"; look at the other platforms): its three
// steps (rootmap.js CRAG) are three pillars of the Rise's rock built the way Ken's Rise builds its crags (kenrise.js ROCKS): the highest
// at the back, each lower one standing in front of the one before and shading it, every one with its top seen, the edge, its front, the
// end turned toward you and the ferns and spruces at its back. Seen from the Rise's height (the vanishing point lifted with it), so the
// tops read as deep as the Rise's own. They flare out going down, the first most (the mountain's shoulder by the fall), so they read as
// rock grown out of the mountain, not posts. Each pillar's outline is set here; its front is painted by `frontSprite` like every way-down
// cliff. Mine, unseen.
const CRAG_VY = VY - RISE_LIFT;
// Dec 5: one shoulder now (rootmap.js CRAG, three ramps), drawn by `drawShoulder` below.
const CRAG_FLOORS = CRAG.map(([a, b, y, rp]) => [a, b, y, 'boulder', rp]);
// Dec 5, later (Adrian: the sheared slope "looks like a glitch", make it natural; /rate): the shoulder is a hill, not a block sheared
// down a ramp. The rock's beds stay level like every way-down face; only the top follows the ground. The ground is three ramps (rootmap.js
// CRAG), gentle at the crest and steeper below, drawn as one curve (their joins filleted, within 3 of where you walk), so it bulges like
// a hill instead of running on a ruler; its left end rounds over toward the fall; past the last ramp it rolls on down, steeper, into the
// back of cliff 1 (its toe under cliff 1's top), so nothing ends on a cut. Its top is painted along that curve in depth slices (the
// sheared top texture showed long ruled stripes), the plants stand upright on it. Mine, unseen.
const SEGS = CRAG_FLOORS.map(([a, b, y, , rp]) => [a, b, y, rp / (b - a)]);
const SH_X0 = SEGS[0][0];
const SH_Y = SEGS[0][2];
const SH_X1 = SEGS[SEGS.length - 1][1];
const SH_XE = CLIFF1.x1 - 6;
const SH_R = 14;
const FILLET = 30;
const walkY = (x) => {
  for (const [a, b, y, m] of SEGS) if (x <= b) return y + m * (Math.max(x, a) - a);
  const [a, , y, m] = SEGS[SEGS.length - 1];
  return y + m * (x - a);
};
const shoulderProf = (() => {
  const y1 = walkY(SH_X1);
  const m1 = SEGS[SEGS.length - 1][3];
  const ye = CLIFF1.y + CLIFF1.ramp * clamp01((SH_XE - CLIFF1.x0) / (CLIFF1.x1 - CLIFF1.x0)) - 3;
  const h = SH_XE - SH_X1;
  return (x) => {
    if (x < SH_X0) return SH_Y + SH_R - Math.sqrt(Math.max(0, SH_R * SH_R - (SH_X0 - x) ** 2));
    if (x > SH_X1) {
      const t = clamp01((x - SH_X1) / h);
      return (2 * t ** 3 - 3 * t ** 2 + 1) * y1 + (t ** 3 - 2 * t ** 2 + t) * h * m1 + (-2 * t ** 3 + 3 * t ** 2) * ye + (t ** 3 - t ** 2) * h * 0.12;
    }
    let y = walkY(x);
    for (let i = 1; i < SEGS.length; i++) {
      const xj = SEGS[i][0];
      const d = SEGS[i][3] - SEGS[i - 1][3];
      const u = x - xj + FILLET;
      if (u > 0 && u < 2 * FILLET) y += (d * u * u) / (4 * FILLET) - d * Math.max(0, x - xj);
    }
    return y;
  };
})();
const shoulderBody = () => {
  const FOOT = footOf(SH_X0);
  const top = [];
  for (let x = SH_X0 - SH_R; x < SH_XE; x += x < SH_X0 ? 1.5 : 3) top.push([x, shoulderProf(x)]);
  top.push([SH_XE, shoulderProf(SH_XE)]);
  const left = [];
  for (let d = FOOT - SH_Y; d > SH_R; d -= 8) left.push([SH_X0 - SH_R - 38 * smooth(clamp01(d / 320)) - (8 * Math.sin(d / 53 + 0.3) + 3.6 * Math.sin(d / 19 + 2.2) + 1.4 * Math.sin(d / 7 + 1)) * clamp01((d - 6) / 26), SH_Y + d]);
  return [...top, [SH_XE + 2, shoulderProf(SH_XE) + 30], [SH_XE + 2, FOOT], ...left];
};
const SH_BODY = shoulderBody();
// A side's skin (Dec 8): a strip of the front's rock 2 DZ wide (u 0 at the corner, 2 DZ at the back) cut from world x XS, its light a step
// under the front's (`mid`, `low`: where the front's light turns cool and dark) and darker going back, the shade under the turf, moss and
// wet down from it, wet toward the valley's water. The shoulder's end and every way-down cliff's ends (docs/2.5d.md rule 1).
const rockSkin = (key, y, FOOT, XS, mid, low) => {
  const W = 2 * DZ;
  return sprite(key, [0, y - 8, W, FOOT - y + 12], (g) => {
    const r = seeded(Math.round(XS * 7 + y));
    fillPts(g, '#4a494e', [[0, y - 8], [W, y - 8], [W, FOOT + 4], [0, FOOT + 4]]);
    g.save();
    g.translate(-XS - RISE_DX, RISE_DY);
    rockFace(g, { a: XS + RISE_DX, b: XS + W + RISE_DX, top: y - RISE_DY }, XS + RISE_DX, XS + W + RISE_DX, y - RISE_DY, false);
    g.restore();
    const H = FOOT - y;
    const at = (u) => Math.min(0.97, u / H);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = vgrad(g, y, FOOT, [[0, '#f2e4d2'], [at(mid), '#cac6c8'], [at(low), '#9298a8'], [1, '#646c7c']]);
    g.fillRect(0, y - 8, W, H + 12);
    g.fillStyle = hgrad(g, 0, W, [[0, '#d8d2d4'], [1, '#9c9aaa']]);
    g.fillRect(0, y - 8, W, H + 12);
    g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 10; k++) {
      g.fillStyle = `rgba(8,10,18,${(0.11 - k * 0.009).toFixed(3)})`;
      g.fillRect(0, y + 5 + k * 4.4, W, 7);
    }
    for (let u = 2 + r() * 4; u < W - 2; u += 6 + r() * 9) {
      const py = y + 10;
      const len = 18 + r() * 70;
      const w = 2 + r() * 4;
      g.fillStyle = vgrad(g, py, py + len, [[0, r() < 0.65 ? rgb(MOSS[1], 0.55) : 'rgba(14,20,18,.45)'], [1, rgb(MOSS[0], 0)]]);
      g.beginPath();
      g.moveTo(u, py);
      g.quadraticCurveTo(u + w, py + len * 0.5, u + w * 0.3, py + len);
      g.lineTo(u - w * 0.3, py + len * 0.6);
      g.closePath();
      g.fill();
    }
    if (FOOT > WATER - 70) {
      g.fillStyle = vgrad(g, WATER - 70, WATER + 4, [[0, 'rgba(6,14,12,0)'], [1, 'rgba(6,14,12,.75)']]);
      g.fillRect(0, WATER - 70, W, FOOT - WATER + 74);
    }
  });
};
const shoulderSide = () => rockSkin('rwshside', SH_Y, footOf(SH_X0), SH_X0 - SH_R - 40 - 2 * DZ, 140, 360);
// One face of the side from `sides`: the skin's rows from its top to its foot, front to back across it, clipped to the face.
function sideTex(g, f, c) {
  const [q0, q1, q2, q3] = f.q;
  const ya = f.a[1];
  const yb = f.b[1];
  if (Math.abs(yb - ya) < 1) return quad(g, f.q, '#5a585e');
  const W = 2 * DZ;
  const k = c.width / c.box[2];
  g.save();
  g.beginPath();
  g.moveTo(q0[0], q0[1]);
  g.lineTo(q1[0], q1[1]);
  g.lineTo(q2[0], q2[1]);
  g.lineTo(q3[0], q3[1]);
  g.closePath();
  g.clip();
  const ax = (q3[0] - q0[0]) / W;
  const ay = (q3[1] - q0[1]) / W;
  const cx = (q1[0] - q0[0]) / (yb - ya);
  const cy = (q1[1] - q0[1]) / (yb - ya);
  g.transform(ax, ay, cx, cy, q0[0] - cx * ya, q0[1] - cy * ya);
  const lo = Math.max(c.box[1], Math.min(ya, yb) - 2);
  const hi = Math.min(c.box[1] + c.box[3], Math.max(ya, yb) + 2);
  g.drawImage(c, 0, (lo - c.box[1]) * k, c.width, (hi - lo) * k, 0, lo, W, hi - lo);
  g.restore();
}
const shoulderFront = () => {
  const x0 = SH_X0;
  const y = SH_Y;
  const FOOT = footOf(x0);
  const L = x0 - 70;
  const R = SH_XE + 8;
  return sprite('rwshoulder', [L, y - 8, R - L, FOOT - y + 12], (g) => {
    const r = seeded(9521);
    const body = shoulderBody();
    fillPts(g, '#4a494e', body);
    g.save();
    pts(g, body);
    g.clip();
    // The Rise's beds, level, as on every way-down face.
    g.translate(-RISE_DX, RISE_DY);
    rockFace(g, { a: L + RISE_DX, b: R + RISE_DX, top: y - RISE_DY }, L + RISE_DX, R + RISE_DX, y - RISE_DY, false);
    g.translate(RISE_DX, -RISE_DY);
    // cliffFace's light: dawn warm up high, cooler and darker going down into the valley.
    const H = FOOT - y;
    const at = (u) => Math.min(0.97, u / H);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = vgrad(g, y, FOOT, [[0, '#f2e4d2'], [at(140), '#cac6c8'], [at(360), '#9298a8'], [1, '#646c7c']]);
    g.fillRect(L, y, R - L, H);
    g.globalCompositeOperation = 'source-over';
    // The shade under the turf follows the top down the slope (a flat band here read as a ruled line).
    const topAt = (x) => shoulderProf(Math.max(x0 - SH_R, Math.min(SH_XE, x))) + (x < x0 - SH_R ? x0 - SH_R - x : 0) * 0.8;
    // Soft strokes along the top line, stacked down (strips side by side doubled up where they met: hatching).
    const line = [];
    for (let x = L; x <= R; x += 4) line.push([x, topAt(x)]);
    for (let k = 0; k < 10; k++) seg(g, `rgba(8,10,18,${(0.11 - k * 0.009).toFixed(3)})`, 7, line.map(([px, py]) => [px, py + 8 + k * 4.4]));
    // Creases between columns of rock, each from under the turf partway down, a warm one beside it on the sun's side.
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (let x = L + 46 + r() * 30; x < R - 12; x += 70 + r() * 100) {
      const p = r() * TAU;
      const t = topAt(x) + 20 + r() * 26;
      const b = r() < 0.6 ? t + 70 + r() * 160 : FOOT;
      const line = [];
      for (let yy = t; yy <= b; yy += 8) line.push([x + Math.sin(yy / 43 + p) * 7 + Math.sin(yy / 13 + p * 2) * 1.8, yy]);
      if (line.length < 3) continue;
      seg(g, 'rgba(255,214,168,.06)', 12, line.map(([px, py]) => [px - 9, py]));
      for (const [w, a] of [[22, 0.04], [13, 0.06], [7, 0.08], [3, 0.12], [1.2, 0.2]]) seg(g, `rgba(6,10,20,${a})`, w, line);
    }
    // Moss and wet streaks down from the turf.
    for (let x = x0 - 8; x < SH_XE - 6; x += 14 + r() * 26) {
      const py = topAt(x) + 10;
      const len = 18 + r() * 60;
      const w = 2 + r() * 5;
      g.fillStyle = vgrad(g, py, py + len, [[0, r() < 0.65 ? rgb(MOSS[1], 0.55) : 'rgba(14,20,18,.45)'], [1, rgb(MOSS[0], 0)]]);
      g.beginPath();
      g.moveTo(x, py);
      g.quadraticCurveTo(x + w, py + len * 0.5, x + w * 0.3, py + len);
      g.lineTo(x - w * 0.3, py + len * 0.6);
      g.closePath();
      g.fill();
    }
    // Dark and wet toward the valley's water.
    g.fillStyle = vgrad(g, WATER - 70, WATER + 4, [[0, 'rgba(6,14,12,0)'], [1, 'rgba(6,14,12,.75)']]);
    g.fillRect(L, WATER - 70, R - L, FOOT - WATER + 70);
    g.restore();
    // The turf and earth band over the edge: drawn level (rootwater.js `edge`), then laid on the top's line column by column, so it bends
    // with the slope and the roll-off without its beards or roots leaning.
    const T = g.getTransform();
    const K = T.a;
    const BASE = 6;
    const TH = 46;
    const a = x0 - 10;
    const b = SH_XE + 4;
    const off = canvas((b - a) * K + 2, TH * K);
    const o = off.getContext('2d');
    o.scale(K, K);
    o.translate(-a, BASE);
    edge(o, a, b, 0, seeded(9533), 'moss', [84, 62, 40], [false, true], 1.7);
    g.save();
    pts(g, [[L, y - 20], [R, y - 20], [R, FOOT], [L, FOOT]]);
    g.clip();
    // Laid one device pixel wide each, on whole device pixels, so they neither overlap nor gap.
    for (let px = Math.ceil(K * a + T.e); px < K * b + T.e; px++) {
      const x = (px - T.e) / K;
      g.drawImage(off, Math.round((x - a) * K), 0, 1, TH * K, x, shoulderProf(Math.min(x, SH_XE)) - BASE, 1 / K, TH);
    }
    g.restore();
  });
};
// The top, back (t 0) to front (t 2 DZ): each slice drawn on its own plane so it meets the front exactly wherever the camera is.
const TOP_N = 8;
// Dec 8 (Adrian: its front "moves when I move, it should be static, only the side should"): the whole shoulder stands one DZ further back
// than a floor, its front on the play line (z 0, drawn where it is, so it never slides with the camera), its top running back to 2 DZ.
// You walk on its front rim.
const topZ = (t) => 2 * DZ - t;
const onTop = (x, t, z) => CRAG_VY + ((shoulderProf(x) - CRAG_VY) * sOf(topZ(t))) / sOf(z);
// Close shades: eight bands a full ramp apart read as stripes down the slope.
const TOP_C = [[74, 99, 46], [84, 110, 50]];
const TOP_BOX = [SH_X0 - 8, SH_Y - 40, SH_XE - SH_X0 + 16, CLIFF1.y + CLIFF1.ramp - SH_Y + 80];
const topXs = (a, b) => {
  const XS = [];
  for (let x = a; x < b; x += 3) XS.push(x);
  XS.push(b);
  return XS;
};
const topSlice = (j) =>
  sprite(`rwshtop${j}`, TOP_BOX, (g) => {
    const t0 = (j * 2 * DZ) / TOP_N;
    const t1 = ((j + 1) * 2 * DZ) / TOP_N;
    const z = topZ((t0 + t1) / 2);
    const XS = topXs(SH_X0 - 4, SH_XE);
    // The far edge wanders (topSprite's way).
    const wob = (x) => (j ? 0 : 1.5 + 1.6 * Math.sin(x * 0.21) + 0.9 * Math.sin(x * 0.53));
    fillPts(g, rgb(blend(TOP_C[0], TOP_C[1], (j + 0.5) / TOP_N)), [...XS.map((x) => [x, onTop(x, t0, z) + wob(x)]), ...[...XS].reverse().map((x) => [x, onTop(x, t1, z) + 0.7])]);
  });
// Moss cushions and stones on it, short and turned with the ground (long level ones sheared into stripes).
const topTex = () =>
  sprite('rwshtex', TOP_BOX, (g) => {
    const r = seeded(9547);
    const a = SH_X0;
    const b = SH_XE - 4;
    const XS = topXs(a, b);
    g.save();
    pts(g, [...XS.map((x) => [x, onTop(x, 0, 0) + 3]), ...[...XS].reverse().map((x) => [x, onTop(x, 2 * DZ, 0)])]);
    g.clip();
    const turn = (x) => Math.atan2(shoulderProf(x + 3) - shoulderProf(x - 3), 6);
    for (let i = 0; i < (b - a) / 6; i++) {
      const x = a + r() * (b - a);
      const y = onTop(x, (0.1 + r() * 0.85) * 2 * DZ, 0);
      ell(g, rgb(r() < 0.3 ? [70, 96, 44] : blend(MOSS[1], MOSS[2], r()), 0.7), x, y, 3 + r() * 7, 1 + r() * 1.4, turn(x));
    }
    for (let i = 0; i < (b - a) / 45; i++) {
      const x = a + r() * (b - a);
      const y = onTop(x, (0.3 + r() * 0.6) * 2 * DZ, 0);
      const w = 2.5 + r() * 4;
      ell(g, 'rgba(10,12,16,.35)', x + 1, y + 1, w * 1.2, w * 0.45, turn(x));
      ell(g, rgb([104, 102, 108]), x, y, w, w * 0.5, turn(x));
      ell(g, rgb([150, 146, 150]), x - w * 0.2, y - w * 0.2, w * 0.5, w * 0.2, turn(x));
    }
    g.restore();
  });
// Spruces and ferns at its back, each standing upright where the ground is.
const shoulderDress = () => {
  const e = baked('rwshdress', [SH_X0 - 140, SH_Y - 560, SH_XE - SH_X0 + 280, CLIFF1.y + CLIFF1.ramp - SH_Y + 580], (g) => {
    const r = seeded(9551);
    // Dec 6, later (Adrian: bigger trees, more life): taller spruces, closer, a young one beside some, boulders and flowers.
    for (let x = SH_X0 + 24 + r() * 30; x < SH_XE - 40; x += 70 + r() * 90) {
      if (r() < 0.85) spruce(g, x, shoulderProf(x) + 2, r() < 0.25 ? 300 + r() * 80 : 170 + r() * 120, r);
      if (r() < 0.4) spruce(g, x + 24 + r() * 14, shoulderProf(x + 30) + 3, 60 + r() * 50, r);
    }
    for (let x = SH_X0 + 40 + r() * 60; x < SH_XE - 40; x += 110 + r() * 120) {
      if (r() < 0.6) mossRock(g, x, shoulderProf(x) + 3, 8 + r() * 14, r);
      else wildflowers(g, x, shoulderProf(x) + 2, 10 + r() * 6, r);
    }
    for (const row of [0, 1, 2]) {
      for (let x = SH_X0 + 4 + r() * 20; x < SH_XE - 8; x += 18 + r() * 26) {
        const s = 16 + r() * 22 + (2 - row) * 6;
        const y = shoulderProf(x) + row * 1.5 + 2;
        if (r() < 0.6) fern(g, x, y, s * 0.8, r);
        else bush(g, x, y, s * 0.7, r);
      }
    }
  }, sharp());
  e.world = true;
  return e;
};
function drawShoulder(g, l, right) {
  if (right < SH_X0 - 140 || l > SH_XE + 140) return;
  const vx = (l + right) / 2;
  // Dec 8 (Adrian: "no left side texture"): its left end, seen from the Rise, the front carried round the corner like every floor's.
  // Later (his: the side turned "so fast", "too thick", walking by it looked unreal): the whole shoulder takes SH_K of the turn, its end,
  // top and dress alike so they stay joined, as Ken's cliff over it does (kenrise.js `endK`).
  const ve = SH_X0 + (vx - SH_X0) * SH_K;
  if (vx < SH_X0) onPlane(g, ve, DZ, () => drawEnds(g, ve, SH_X0, SH_XE, SH_Y, 'boulder', 0, CRAG_VY, SH_BODY), CRAG_VY);

  for (let j = 0; j < TOP_N; j++) onPlaneK(g, vx, topZ(((j + 0.5) * 2 * DZ) / TOP_N), () => stamp(g, topSlice(j)), SH_K);
  onPlaneK(g, vx, 0, () => stamp(g, topTex()), SH_K);
  stamp(g, shoulderFront());
  onPlaneK(g, vx, 2 * DZ - 3, () => put(g, shoulderDress()), SH_K);
}
const SH_K = 0.4;
// onPlane with the horizontal turn cut to k (the height keeps the full depth): x at depth z drawn at x + (vx - x) k (1 - s).
function onPlaneK(g, vx, z, fn, k) {
  const s = sOf(z);
  const sx = 1 - k * (1 - s);
  g.save();
  g.translate(vx * (1 - sx), CRAG_VY * (1 - s));
  g.scale(sx, s);
  fn();
  g.restore();
}
// The way down's rock faces (Dec 1, later, Adrian: the way down's cliffs "unnatural, lack depth, texture", make them consistent with the
// crag): the beds alone read as an even, pale wall of slabs, and the area's light map is off over the way down (`riseClear`), so nothing
// shaded them. Now each face carries its own light and big shapes: dawn warm on its upper beds, cooler and darker going down into the
// valley's shade; the shade under the edge; soft creases between columns of rock (dark in the crease, the column beside it lit on the
// sun's side), some stopping partway, some forking; a ledge or two that pinch out, shade under them, plants on them; ferns and grass in
// the cracks; moss beards and ivy off the edge; wet stains. On a crag pillar, the shade of the pillar standing in front. Baked with the
// front. Mine, unseen.
const downRock = (x0, k) => k === 'boulder' && !TAG && x0 < CLIFF_END;
function cliffFace(g, x0, x1, y, FOOT, P, cast) {
  const r = seeded(Math.round(x0 * 13 + y * 5 + 77));
  const L = x0 - P;
  const R = x1 + P;
  const W = R - L;
  const H = FOOT - y;
  const at = (u) => Math.min(0.97, u / H);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = vgrad(g, y, FOOT, [[0, '#f2e4d2'], [at(60), '#cac6c8'], [at(210), '#9298a8'], [1, '#646c7c']]);
  g.fillRect(L, y, W, H);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = vgrad(g, y + 8, y + 54, [[0, 'rgba(8,10,18,.5)'], [1, 'rgba(8,10,18,0)']]);
  g.fillRect(L, y + 8, W, 46);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // The creases: each a wandering line down the face, soft dark strokes over it (widest faintest), a warm one just left of it (the next
  // column's sun side).
  const creases = [];
  // Round 2 of /rate: at 44-140 apart, full height, they read as a curtain of stripes; now fewer, most stopping partway, fainter.
  for (let x = L + 30 + r() * 60; x < R - 10; x += 80 + r() * 130) {
    const p = r() * TAU;
    const t = y + 22 + r() * 40;
    const b = r() < 0.6 ? t + H * (0.2 + r() * 0.35) : FOOT;
    const lean = (r() - 0.5) * 0.2;
    const line = [];
    for (let yy = t; yy <= b; yy += 8) line.push([x + Math.sin(yy / 43 + p) * 7 + Math.sin(yy / 13 + p * 2) * 1.8 + (yy - t) * lean, yy]);
    if (line.length < 3) continue;
    creases.push(line);
    seg(g, 'rgba(255,214,168,.06)', 12, line.map(([px, py]) => [px - 9, py]));
    for (const [w, a] of [[22, 0.04], [13, 0.06], [7, 0.08], [3, 0.12], [1.2, 0.2]]) seg(g, `rgba(6,10,20,${a})`, w, line);
    // A fork now and then, off toward the sun.
    if (r() < 0.35) {
      const k = Math.floor(line.length * (0.2 + r() * 0.4));
      const [fx, fy] = line[k];
      const len = 30 + r() * 60;
      const fork = [[fx, fy], [fx + len * 0.25, fy + len * 0.4], [fx + len * 0.4 + (r() - 0.5) * 6, fy + len]];
      for (const [w, a] of [[10, 0.06], [4, 0.1], [1.4, 0.2]]) seg(g, `rgba(6,10,20,${a})`, w, fork);
    }
  }
  // Ledges: a bed standing out across part of the face, pinching out at both ends, a lit top, a soft shade under it.
  const nLedge = H < 150 ? 0 : W > 220 ? 1 + (r() < 0.5 ? 1 : 0) : r() < 0.6 ? 1 : 0;
  for (let i = 0; i < nLedge; i++) {
    const ly = y + 54 + r() * Math.min(170, H - 110);
    const la = L + r() * W * 0.45;
    const lb = Math.min(R - 6, la + W * (0.3 + r() * 0.4));
    const p = r() * TAU;
    const th = (x) => (3 + 2.4 * Math.sin(x / 19 + p)) * Math.sin(Math.PI * clamp01((x - la) / (lb - la))) ** 0.6;
    const yl = (x) => ly + Math.sin(x / 37 + p) * 3 + (x - la) * 0.03;
    const top = [];
    const under = [];
    for (let x = la; x <= lb; x += 5) {
      top.push([x, yl(x) - th(x) * 0.5]);
      under.push([x, yl(x) + th(x)]);
    }
    for (const [w, a] of [[18, 0.05], [11, 0.08], [5, 0.12]]) seg(g, `rgba(6,10,20,${a})`, w, under.map(([px, py]) => [px, py + w * 0.4]));
    fillPts(g, 'rgba(150,146,144,.28)', [...top, ...[...under].reverse()]);
    seg(g, 'rgba(255,230,196,.22)', 1.2, top);
    // Moss along it, a tuft or a fern on it.
    for (let x = la + 6; x < lb - 6; x += 5 + r() * 9) if (th(x) > 1.5 && r() < 0.6) ell(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.7), x, yl(x) - th(x) * 0.5, 2 + r() * 4, 1.2);
    for (let x = la + 14 + r() * 20; x < lb - 14; x += 30 + r() * 50) {
      const fy = yl(x) - th(x) * 0.5;
      if (r() < 0.5) fern(g, x, fy, 7 + r() * 5, r, LEAF.dark, LEAF.leaf);
      else for (let q = 0; q < 6; q++) curve(g, rgb(blend(MOSS[0], MOSS[2], r()), 0.9), 1, x + (q - 2.5) * 1.4, fy, x + (q - 2.5) * 2, fy - 4, x + (q - 2.5) * 3 + (r() - 0.5) * 2, fy - 6 - r() * 5);
    }
  }
  // Ferns and grass rooted in the creases, more near the top where the soil washes down.
  for (const line of creases) {
    for (const [px, py] of line) {
      if (r() > 0.05 * (py < y + 120 ? 1.6 : 0.6)) continue;
      if (r() < 0.55) fern(g, px, py, 6 + r() * 6, r, LEAF.dark, LEAF.mid);
      else for (let q = 0; q < 5; q++) curve(g, rgb(blend(LEAF.dark, LEAF.leaf, r()), 0.9), 1, px, py, px + (q - 2) * 2.2, py - 4, px + (q - 2) * 3.4, py - 7 - r() * 4);
    }
  }
  // Moss beards and wet stains hanging off the edge, tapered and wandering, never a ruled stripe.
  for (let x = L + 10 + r() * 20; x < R - 10; x += 16 + r() * 40) {
    const wet = r() < 0.35;
    const len = wet ? 40 + r() * 110 : 10 + r() * 34;
    const w = wet ? 4 + r() * 6 : 3 + r() * 6;
    const t = y + 12;
    g.fillStyle = vgrad(g, t, t + len, wet ? [[0, 'rgba(10,16,22,.32)'], [1, 'rgba(10,16,22,0)']] : [[0, rgb(MOSS[1], 0.6)], [1, rgb(MOSS[0], 0)]]);
    g.beginPath();
    g.moveTo(x - w / 2, t);
    g.quadraticCurveTo(x + w * 0.8, t + len * 0.5, x + (r() - 0.5) * 4, t + len);
    g.quadraticCurveTo(x - w * 0.5, t + len * 0.45, x + w / 2, t);
    g.fill();
  }
  // Ivy down from the edge here and there: a mat of leaves under the edge thinning down a wandering stem or two, the leaves in loose
  // clumps of their own size and turn (evenly paired leaves read as beads on a string).
  for (let x = L + 30 + r() * 60; x < R - 20; x += 120 + r() * 180) {
    const len = 30 + r() * 90;
    for (let s2 = 0; s2 < 1 + (r() < 0.5 ? 1 : 0); s2++) {
      const p = r() * TAU;
      const sx0 = x + (r() - 0.5) * 16;
      const l2 = len * (s2 ? 0.5 + r() * 0.3 : 1);
      const stem = [];
      for (let d = 0; d <= l2; d += 5) stem.push([sx0 + Math.sin(d / 17 + p) * 4 + d * 0.04, y + 14 + d]);
      seg(g, rgb(BARK[1], 0.8), 0.9, stem);
      stem.forEach(([sx, sy], j) => {
        const u = j / stem.length;
        if (r() < 0.25 + u * 0.4) return;
        const s = (1.8 + r() * 2.4) * (1 - u * 0.45);
        const side = r() < 0.5 ? -1 : 1;
        ell(g, rgb(blend(LEAF.dark, LEAF.lite, r() * (1 - u * 0.5))), sx + side * (1 + r() * 3), sy + (r() - 0.5) * 4, s, s * (0.5 + r() * 0.25), side * (0.3 + r()));
      });
    }
    for (let k = 0; k < 9; k++) ell(g, rgb(blend(LEAF.dark, LEAF.leaf, r())), x + (r() - 0.5) * 26, y + 14 + r() * 10, 2 + r() * 2.5, 1.3 + r() * 1.2, r() * 3);
  }
  // The shade of the pillar in front of this one, soft, down and to the left (the sun's on the right).
  if (cast) {
    g.save();
    g.translate(-4, 3);
    for (let lw = 26, a = 0.07; lw > 1; lw -= 3) {
      pts(g, cast);
      g.strokeStyle = `rgba(4,6,14,${a})`;
      g.lineWidth = lw;
      g.stroke();
    }
    g.restore();
  }
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}

// The front, on the plane z = -DZ. Mud banks and roots go down into the water (wet, darker at the waterline); the jungle floor is dark loam
// with roots coming out of it; rock is wet planes with moss beards; the Grey Wood's front shows its podzol, horizon by horizon.
const frontSprite = (x0, x1, y, k) => {
  const FOOT = footOf(x0);
  const [fl, fr] = blendOf(x0, x1, y, k);
  // A root's flare and the roots off its foot reach well past its ends.
  const P = k === 'root' ? 90 : 8;
  return sprite(`rw${TAG}front${x0},${x1},${y},${k}`, [x0 - P - fl, y - 2, x1 - x0 + 2 * P + fl + fr, FOOT - y + 4], (g) => {
    const r = seeded(x0 * 31 + y * 3 + 5);
    const body = outlineOf(x0, x1, y, k);
    const join = joinsOf(x0, x1, y);
    const down = downRock(x0, k);
    if (k === 'boulder') {
      // The Rise's rock (Nov 23, later, Adrian: the same stone as Areas 5-6, changed a bit): Larchfall's beds, painted where this block
      // would be in Larchfall so they run on from the Rise's crag; then wetter: moss down the joints, dark and slimed toward the water.
      fillPts(g, '#4a494e', body);
      g.save();
      pts(g, body);
      g.clip();
      g.translate(-RISE_DX, RISE_DY);
      const [ra, rb] = P > 8 ? [x0 - P, x1 + P] : [x0, x1];
      rockFace(g, { a: ra + RISE_DX, b: rb + RISE_DX, top: y - RISE_DY }, ra + RISE_DX, rb + RISE_DX, y - RISE_DY, !down);
      g.translate(RISE_DX, -RISE_DY);
      if (down) cliffFace(g, x0, x1, y, FOOT, P);
      else for (let x = x0 + 8; x < x1 - 8; x += 18 + r() * 34) {
        const len = 20 + r() * 60;
        g.fillStyle = vgrad(g, y + 6, y + len, [[0, rgb(MOSS[1], 0.75)], [1, rgb(MOSS[0], 0)]]);
        g.fillRect(x - 2 - r() * 3, y + 6, 4 + r() * 7, len);
      }
      // The Mire's damp green over it; on dry ground (Nov 24) a little light on the upper face instead, the beds showing.
      if (FOOT === FOOT_WET) {
        if (!down) {
          g.fillStyle = 'rgba(40,70,50,.22)';
          g.fillRect(x0 - 8, y, x1 - x0 + 16, FOOT - y);
        }
      } else {
        // The canopy's shade is darker than the Spill's dawn, so the stone is lifted to read the same.
        g.globalCompositeOperation = 'screen';
        g.fillStyle = vgrad(g, y, y + 260, [[0, 'rgba(150,150,138,.55)'], [0.6, 'rgba(150,150,138,.3)'], [1, 'rgba(150,150,138,0)']]);
        g.fillRect(x0 - 8, y, x1 - x0 + 16, 260);
        g.globalCompositeOperation = 'source-over';
      }
      // Toward the bank the rock takes on the mud: a wash over it, clods stuck in its joints, roots hanging down it.
      for (let x = x0 - 8; x < x1 + 8; x += 4) {
        const m = muddy(x);
        if (m <= 0) continue;
        g.fillStyle = rgb(MUD[1], m * 0.7);
        g.fillRect(x, y, 4.4, FOOT - y);
        if (r() < m * 0.12) ell(g, rgb(MUD[2], 0.8), x, y + 14 + r() * 60, 5 + r() * 8, 3 + r() * 4);
        if (r() < m * 0.06) curve(g, rgb(BARK[1]), 1.6, x, y + 8, x + (r() - 0.5) * 10, y + 30, x + (r() - 0.5) * 16, y + 50 + r() * 30);
      }
      if (FOOT === FOOT_WET) {
        g.fillStyle = vgrad(g, WATER - 70, WATER + 4, [[0, 'rgba(6,14,12,0)'], [1, 'rgba(6,14,12,.75)']]);
        g.fillRect(x0 - P, WATER - 70, x1 - x0 + 2 * P, FOOT - WATER + 70);
        g.fillStyle = rgb([60, 96, 60], 0.55);
        g.fillRect(x0 - P, WATER - 10, x1 - x0 + 2 * P, 4);
      } else {
        // Nov 24: the same rock on dry ground past the climb, going dark down into the forest floor.
        g.fillStyle = vgrad(g, y + 150, FOOT, [[0, 'rgba(6,10,8,0)'], [1, 'rgba(6,10,8,.85)']]);
        g.fillRect(x0 - 8, y + 150, x1 - x0 + 16, FOOT - y - 150);
      }
      g.restore();
      // The turf over the rounded top edge, cut to the rock (Nov 23, fifth look: the curls stuck out past the ends). Dec 1, later: the
      // way down's earth band as deep as Ken's Rise's.
      g.save();
      pts(g, [[x0 - 1, y - 20], [x1 + 1, y - 20], ...body.filter(([, py]) => py < y + 48)]);
      g.clip();
      edge(g, x0, x1, y, r, 'moss', [84, 62, 40], join, down ? 1.7 : 1);
      g.restore();
      return;
    }
    if (k === 'dam') {
      // Log ends stacked in the face, each with rings and a dark heart; sticks and mud between, slime at the waterline.
      fillPts(g, rgb(MUD[1]), body);
      g.save();
      pts(g, body);
      g.clip();
      // Nov 23, later: no longer a grid of equal rings (it read as polka dots): sizes, gaps and depth vary, some ends sunk back in the mud
      // and dark, some weathered grey, sticks and grass packed between.
      for (let yy = y + 8; yy < FOOT; yy += 13 + r() * 5) {
        for (let x = x0 + 2 + r() * 8; x < x1 - 2; x += 12 + r() * 9) {
          if (r() < 0.12) continue;
          const rr = 4.5 + r() * 4;
          const cx = x + rr;
          const cy = yy + (r() - 0.5) * 4;
          const sunk = r() < 0.25;
          const face = sunk ? blend([170, 136, 90], [40, 30, 20], 0.55) : r() < 0.25 ? [150, 142, 124] : [170, 136, 90];
          ell(g, 'rgba(10,8,6,.5)', cx + 1, cy + 1.2, rr + 0.8, rr + 0.6);
          ell(g, rgb(BARK[1]), cx, cy, rr, rr * (0.9 + r() * 0.15));
          ell(g, rgb(face), cx - 0.3, cy - 0.3, rr - 1.6, (rr - 1.6) * 0.95);
          g.strokeStyle = rgb(BARK[2], sunk ? 0.4 : 0.7);
          g.lineWidth = 0.6;
          g.beginPath();
          g.arc(cx - 0.3, cy - 0.3, (rr - 1.6) * 0.55, 0, TAU);
          g.stroke();
          if (r() < 0.4) seg(g, rgb(BARK[0], 0.7), 0.6, [[cx, cy], [cx + (rr - 2) * (r() - 0.5) * 2, cy - (rr - 2) * 0.8]]);
          ell(g, rgb(BARK[0]), cx - 0.3, cy - 0.3, 1.1, 1.1);
        }
      }
      for (let i = 0; i < (x1 - x0) / 8; i++) {
        const sx = x0 + r() * (x1 - x0);
        const sy = y + 8 + r() * (FOOT - y - 10);
        seg(g, rgb(blend(BARK[1], [120, 120, 62], r())), 1.2, [[sx, sy], [sx + (r() - 0.5) * 18, sy + (r() - 0.5) * 6]]);
      }
      g.fillStyle = rgb([40, 70, 50], 0.6);
      g.fillRect(x0, WATER - 6, x1 - x0, 10);
      g.restore();
      edge(g, x0, x1, y, r, 'moss', MUD[0], join);
      return;
    }
    // Earth: mud bank, buttress root, jungle loam, the podzol (Nov 24, Adrian: one brown, no ash, rust or grey bands).
    const root = k === 'root';
    const pod = k === 'podzol';
    // Under a higher neighbour of another stuff, this face runs on into its face (below this top), faded out after (`blendOf`).
    const wide = fl || fr ? body.map(([px, py]) => [fl && px <= x0 ? x0 - fl : fr && px >= x1 ? x1 + fr : px, py]) : body;
    fillPts(g, rgb(root ? BARK[1] : pod ? POD.earth : k === 'ground' ? [44, 34, 22] : MUD[1]), wide);
    g.save();
    pts(g, wide);
    g.clip();
    if (k === 'bank' && muddy(x0) < 1) {
      // The rock carried in under the mud, fading out along the bank.
      fillPts(g, '#4a494e', body);
      g.translate(-RISE_DX, RISE_DY);
      rockFace(g, { a: x0 + RISE_DX, b: x1 + RISE_DX, top: y - RISE_DY }, x0 + RISE_DX, x1 + RISE_DX, y - RISE_DY);
      g.translate(RISE_DX, -RISE_DY);
      for (let x = x0 - 8; x < x1 + 8; x += 4) {
        g.fillStyle = rgb(MUD[1], 0.2 + 0.8 * ramp(x, x0 + 20, x0 + 240));
        g.fillRect(x, y, 4.4, FOOT - y);
      }
    }
    if (root) {
      // The root's knee (Nov 23, later: straight stripes read as a sawn stump): a buttress swelling out of the water, its flutes curving
      // and flaring toward the foot, the sun's side lit as one big plane, moss down the grooves, pale lichen, a wet dark foot.
      const mid = (x0 + x1) / 2;
      const half = (x1 - x0) / 2;
      const out = rootFlare(WATER) + 2;
      // The sun's side as one big plane that widens with the flare; the far side in shade.
      fillPts(g, rgb(BARK[2]), [[mid + half * 0.1, y], [x1 + 4, y], [x1 + out + 4, WATER], [x1 + out + 4, FOOT], [mid + half * 0.6, FOOT]]);
      fillPts(g, rgb(BARK[0], 0.45), [[x0 - 4, y], [mid - half * 0.55, y], [mid - half * 0.75, WATER], [x0 - out - 4, WATER], [x0 - out - 4, FOOT]]);
      // Flutes at uneven spacing, each its own width, bending out with the flare; bark fissures down the ridges; moss in some grooves.
      const flutes = Math.max(3, Math.round((x1 - x0) / 13));
      for (let i = 0; i <= flutes; i++) {
        const t = Math.max(-1, Math.min(1, (i / flutes) * 2 - 1 + (r() - 0.5) * (1.2 / flutes)));
        const xa = mid + t * half * 0.9;
        const xb = mid + t * (half + out * 0.95);
        const cx = xa + t * (3 + r() * 5);
        const cy = y + (WATER - y) * (0.55 + r() * 0.2);
        const wg = 1.4 + r() * 2.4;
        // Some grooves only open lower down (a ruled set of full-height stripes read as planks).
        const ya = y + 3 + (r() < 0.45 ? 8 + r() * 26 : 0);
        const ta = (ya - y) / (FOOT - y);
        const xs = mix(xa, xb, ta * ta);
        curve(g, rgb(BARK[0], 0.6 + r() * 0.3), wg, xs, ya, cx, cy, xb, FOOT);
        curve(g, rgb(t > -0.2 ? BARK[3] : BARK[2], 0.35 + r() * 0.25), wg * 0.55, xs + wg + 0.6, ya + 1, cx + wg + 0.6, cy, xb + wg + 1, FOOT);
        // The ridge's swell beside it, soft.
        if (r() < 0.6) curve(g, rgb(t > -0.2 ? BARK[3] : BARK[1], 0.14), 5 + r() * 4, xs + wg + 4, ya + 6, cx + wg + 5, cy, xb + wg + 6, WATER);
        if (r() < 0.55) {
          const len = 14 + r() * 34;
          curve(g, rgb(MOSS[1], 0.75), 2.2 + r(), xa + 0.6, y + 4, xa + t * 2, y + len * 0.5, xa + t * 3, y + len);
        }
      }
      for (let i = 0; i < (x1 - x0) / 4; i++) {
        const fx = x0 + r() * (x1 - x0);
        const fy = y + 10 + r() * (WATER - y - 18);
        const sx = fx + (fx - mid) * (rootFlare(fy) / Math.max(1, half)) * 0.9;
        seg(g, rgb(BARK[0], 0.55), 0.8, [[sx, fy], [sx + (r() - 0.5) * 1.5, fy + 4 + r() * 7]]);
      }
      // Bark plates: darker and lighter flakes between the grooves, each its own size; a little pale lichen, in small blotches.
      for (let i = 0; i < (x1 - x0) / 7; i++) {
        const px = x0 + r() * (x1 - x0);
        const py = y + 12 + r() * (WATER - y - 16);
        ell(g, r() < 0.55 ? rgb(BARK[0], 0.3) : rgb(BARK[3], 0.18), px + (px - mid) * (rootFlare(py) / Math.max(1, half)) * 0.9, py, 1.5 + r() * 2.5, 3 + r() * 6);
      }
      for (let i = 0; i < (x1 - x0) / 28; i++) {
        const lx = x0 + 6 + r() * (x1 - x0 - 12);
        const ly = y + 14 + r() * 24;
        for (let q = 0; q < 3; q++) ell(g, rgb([170, 180, 140], 0.4), lx + (r() - 0.5) * 4, ly + (r() - 0.5) * 3, 0.8 + r() * 1.2, 0.6 + r() * 0.6);
      }
    } else {
      // Big shapes: darker and lighter clods; roots coming out of the face and hanging; stones.
      for (let x = x0 - 10; x < x1; x += 30 + r() * 50) ell(g, rgb(pod ? POD.earthLt : k === 'ground' ? [60, 46, 30] : MUD[2], 0.35), x, y + 20 + r() * 60, 20 + r() * 30, 10 + r() * 14);
      for (let i = 0; i < (x1 - x0) / 34; i++) {
        const rx = x0 + r() * (x1 - x0);
        const ry = y + 8 + r() * 24;
        const thick = 2 + r() * (k === 'ground' ? 6 : 3);
        g.lineCap = 'round';
        curve(g, rgb(BARK[1]), thick, rx, ry, rx + (r() - 0.5) * 30, ry + 20 + r() * 20, rx + (r() - 0.5) * 40, ry + 40 + r() * 50);
        curve(g, rgb(BARK[3], 0.45), thick * 0.3, rx + 1, ry, rx + (r() - 0.5) * 30, ry + 20, rx + (r() - 0.5) * 40, ry + 40 + r() * 40);
        g.lineCap = 'butt';
      }
      for (let i = 0; i < (x1 - x0) / 26; i++) {
        const bx = x0 + r() * (x1 - x0);
        const by = y + 20 + r() * (FOOT - y - 30);
        const w = 3 + r() * 6;
        ell(g, rgb(STONE[0]), bx + 1, by + 1, w, w * 0.6);
        ell(g, rgb(STONE[1]), bx, by, w, w * 0.58);
      }
      // Big roots out of the face and back into it lower down (Nov 23, later: the faces were flat brown): each a thick arch with its
      // shadow on the earth under it, a lit back, a smaller one forking off. The big shapes that make it a bank, not a wall.
      g.lineCap = 'round';
      for (let x = x0 + 10 + r() * 30; x < x1 - 20; x += 50 + r() * 70) {
        const w = 30 + r() * 60;
        const ya = y + 14 + r() * 26;
        const yb = ya + 20 + r() * (FOOT === FOOT_WET ? 26 : 60);
        const bow = 8 + r() * 14;
        const th = 4 + r() * (k === 'ground' ? 7 : 5);
        curve(g, 'rgba(4,6,4,.45)', th + 3, x, ya + 3, x + w * 0.5, ya - bow + th + 4, x + w, yb + 3);
        curve(g, rgb(BARK[1]), th, x, ya, x + w * 0.5, ya - bow, x + w, yb);
        curve(g, rgb(BARK[3], 0.5), th * 0.3, x + 1, ya - th * 0.3, x + w * 0.5, ya - bow - th * 0.3, x + w - 1, yb - th * 0.4);
        if (r() < 0.6) curve(g, rgb(BARK[1]), th * 0.5, x + w * 0.55, ya - bow * 0.5, x + w * 0.7, ya + 8, x + w * 0.6 + (r() - 0.5) * 20, yb + 12 + r() * 14);
      }
      g.lineCap = 'butt';
      // In the Mire, fine roots hanging to the water off the face.
      if (FOOT === FOOT_WET) for (let x = x0 + 6; x < x1 - 6; x += 5 + r() * 9) {
        const ya = WATER - 20 - r() * 30;
        curve(g, rgb(blend(BARK[1], BARK[2], r()), 0.85), 0.9 + r() * 0.8, x, ya, x + (r() - 0.5) * 6, (ya + WATER) / 2, x + (r() - 0.5) * 4, WATER + 2);
      }
    }
    // Wet and dark toward the water; a slime line at the waterline in the Mire.
    if (FOOT === FOOT_WET) {
      g.fillStyle = vgrad(g, WATER - 40, WATER + 4, [[0, 'rgba(6,14,12,0)'], [1, 'rgba(6,14,12,.7)']]);
      g.fillRect(x0 - P, WATER - 40, x1 - x0 + 2 * P, 50);
      g.fillStyle = rgb([60, 96, 60], 0.55);
      g.fillRect(x0 - P, WATER - 10, x1 - x0 + 2 * P, 4);
    } else {
      g.fillStyle = vgrad(g, y + 60, FOOT, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.92)']]);
      g.fillRect(x0 - 8, y + 60, x1 - x0 + 16, FOOT - y - 60);
    }
    g.fillStyle = vgrad(g, y + 4, y + 30, [[0, 'rgba(4,6,4,.6)'], [1, 'rgba(4,6,4,0)']]);
    g.fillRect(x0 - 8, y + 4, x1 - x0 + 16, 26);
    g.restore();
    if (root) {
      // Roots splaying off the flare into the water, each side its own count and reach, the near ones bigger, wet and dark where they go
      // under; their feet are hidden by the near water.
      for (const side of [-1, 1]) {
        const ex = side < 0 ? x0 : x1;
        const n = 2 + Math.floor(r() * 2);
        for (let j = 0; j < n; j++) {
          const sy = WATER - 44 + j * 13 + r() * 8;
          const sx = ex + side * (rootFlare(sy) - 3);
          const reach = 18 + r() * 30 + j * 6;
          const w0 = 13 - j * 2.5 + r() * 3;
          const pts = [sx, sy, sx + side * reach * (0.45 + r() * 0.2), sy - 4 - r() * 12, sx + side * reach, WATER + 10];
          taperRoot(g, rgb(blend(BARK[1], BARK[0], j * 0.25)), rgb(BARK[3], 0.45), ...pts, w0, 4.5);
          taperRoot(g, 'rgba(6,14,12,.5)', null, pts[4] - side * reach * 0.2, WATER - 8, pts[4] - side * 2, WATER - 2, pts[4], WATER + 10, w0 * 0.55, 3);
          if (r() < 0.5) curve(g, rgb(MOSS[1], 0.7), 2, sx + side * 3, sy - w0 * 0.3, sx + side * reach * 0.4, sy - 8, sx + side * reach * 0.6, sy - 4);
        }
      }
    }
    if (fl || fr) {
      const W = x1 - x0 + fl + fr;
      const fade = g.createLinearGradient(x0 - fl, 0, x1 + fr, 0);
      fade.addColorStop(0, `rgba(0,0,0,${fl ? 0 : 1})`);
      if (fl) fade.addColorStop((fl * 0.5) / W, 'rgba(0,0,0,.35)');
      fade.addColorStop(fl / W, '#000');
      fade.addColorStop(1 - fr / W, '#000');
      if (fr) fade.addColorStop(1 - (fr * 0.5) / W, 'rgba(0,0,0,.35)');
      fade.addColorStop(1, `rgba(0,0,0,${fr ? 0 : 1})`);
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = fade;
      g.fillRect(x0 - fl - 8, y - 2, W + 16, FOOT - y + 4);
      g.globalCompositeOperation = 'source-over';
    }
    edge(g, x0, x1, y, r, k === 'ground' || pod ? 'litter' : 'moss', root ? null : pod ? POD.humus : k === 'ground' ? [52, 38, 24] : MUD[0], join);
  });
};

// The ends the camera sees, live: by material, lit on the sun's side (right), darker going down, the top's stuff carried round the corner.
const END_C = {
  bank: [MUD[1], MUD[2], MOSS[1]],
  root: [BARK[1], BARK[2], MOSS[1]],
  ground: [[44, 34, 22], [70, 56, 36], [120, 120, 62]],
  boulder: [[62, 60, 66], [96, 92, 98], [92, 120, 56]],
  stone: [STONE[1], STONE[2], MOSS[1]],
  podzol: [[60, 44, 28], [96, 72, 46], [120, 120, 62]],
  dam: [BARK[1], BARK[2], MOSS[1]],
};
const DOWN_END = [[40, 42, 52], [96, 92, 98], [92, 120, 56]];
// `own`: an outline of its own (the shoulder's), of which only the faces left of x0 are drawn (its left end).
function drawEnds(g, vx, x0, x1, y, k, m = 0, vy = VY, own = null) {
  const FOOT = footOf(x0);
  // Dec 1, later: the way down's ends in its faces' darker, cooler rock, lit by side, not strip by strip (they read as a sawtooth ribbon).
  const dr = downRock(x0, k);
  const c = dr ? DOWN_END : k === 'boulder' || k === 'bank' ? END_C.boulder.map((q, i) => blend(q, END_C.bank[i], muddy(vx < x0 ? x0 : x1))) : END_C[k];
  const body = own ?? (m ? outlineOf(x0, x1, y, k).map(([x, py]) => [x, py + m * (x - x0)]) : outlineOf(x0, x1, y, k));
  const [jl, jr] = joinsOf(x0, x1, y);
  for (const f of sides(vx, body, DZ, vy)) {
    if (own && Math.max(f.a[0], f.b[0]) > x0 + 0.5) continue;
    // An end joined to the next floor is inside the rock.
    if (f.a[0] === f.b[0] && ((jl && f.a[0] <= x0) || (jr && f.a[0] >= x1))) continue;
    // Near-flat faces are the top (drawTop); a rounded top edge's faces are drawn (Nov 23, fifth look: the ends didn't meet the front).
    if (Math.abs(f.n[1]) > 0.9) continue;
    const lit = clamp01((dr ? Math.sign(f.n[0]) * (0.7 + 0.3 * Math.abs(f.n[0])) : f.n[0]) * 0.8 + 0.3);
    // Nov 23, sixth look (Adrian: the dam and the roots read flat, no sides): a side stands apart from its front: the sun's side brighter,
    // the shaded side darker, deeper toward the back, the front corner a crisp line, and its grain running back toward the horizon.
    // The shoulder's end: its front's own rock carried round the corner (docs/2.5d.md rule 1), laid face by face.
    if (own || dr) {
      const left = f.a[0] < (x0 + x1) / 2;
      sideTex(g, f, own ? shoulderSide() : rockSkin(`rwskin${x0},${y},${left}`, y, FOOT, left ? x0 - 2 * DZ : x1, 60, 210));
      // Its front corner stroked dark, half under the front, so no light hairline shows between them (Dec 8).
      seg(g, '#38363c', 1.6, [f.q[0], f.q[1]]);
    } else {
    const base = lit > 0.5 ? blend(blend(c[0], c[1], lit), [236, 214, 170], 0.12) : blend(blend(c[0], c[1], lit), [4, 6, 8], 0.32);
    quad(g, f.q, rgb(base));
    {
      const [q0, q1, q2, q3] = f.q;
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      quad(g, [mid(q0, q3), mid(q1, q2), q2, q3], 'rgba(4,6,8,.2)');
      const ya = f.a[1];
      const yb = f.b[1];
      const lo = Math.min(ya, yb);
      const hi = Math.max(ya, yb);
      const grain = k === 'dam' ? 11 : k === 'root' ? 9 : dr ? 9 : 14;
      g.beginPath();
      for (let yy = Math.ceil((lo - y) / grain) * grain + y; yy < hi; yy += grain) {
        if (yy < y + 14) continue;
        // The way down's beds at uneven spacing (an even ladder of lines read as rungs).
        if (dr && hash(yy * 0.37 + x0) < 0.55) continue;
        const t = (yy - ya) / (yb - ya || 1);
        const w = (hash(yy + x0) - 0.5) * 2;
        g.moveTo(mix(q0[0], q1[0], t), mix(q0[1], q1[1], t) + w);
        g.lineTo(mix(q3[0], q2[0], t), mix(q3[1], q2[1], t) - w * 0.5);
      }
      g.strokeStyle = k === 'dam' ? 'rgba(24,16,8,.7)' : 'rgba(6,8,6,.4)';
      g.lineWidth = k === 'dam' ? 1.6 : 1;
      g.stroke();
      if (k === 'dam' || k === 'root') {
        g.translate(0, 2.2);
        g.strokeStyle = `rgba(214,180,130,${(0.12 + 0.25 * lit).toFixed(3)})`;
        g.lineWidth = 0.8;
        g.stroke();
        g.translate(0, -2.2);
      }
      seg(g, lit > 0.5 ? 'rgba(255,236,200,.45)' : 'rgba(0,0,0,.45)', 1, [q0, q1]);
    }
    }
    // The top's material round the corner, then the podzol's bands or a darker foot, each cut to this piece of the side. `q` runs front
    // a, front b, back b, back a.
    const down = f.a[1] < f.b[1];
    const [ft, fb, bt, bb] = down ? [f.q[0], f.q[1], f.q[3], f.q[2]] : [f.q[1], f.q[0], f.q[2], f.q[3]];
    const y0 = Math.min(f.a[1], f.b[1]);
    const y1 = Math.max(f.a[1], f.b[1]);
    const band = (ya, yb, col) => {
      const t0 = clamp01((ya - y0) / (y1 - y0));
      const t1 = clamp01((yb - y0) / (y1 - y0));
      if (t1 <= t0) return;
      const P = (t) => [[mix(ft[0], fb[0], t), mix(ft[1], fb[1], t)], [mix(bt[0], bb[0], t), mix(bt[1], bb[1], t)]];
      const [a0, b0] = P(t0);
      const [a1, b1] = P(t1);
      quad(g, [a0, a1, b1, b0], col);
    };
    {
      // The front's top layer carried round the corner (Nov 23, third look, Adrian: the sides must show the green top too): its
      // shoulder in the front's own colours, a band of earth under it, its shade, the crest the brightest line.
      const mat = SHOULDER[k === 'ground' || k === 'podzol' ? 'litter' : 'moss'];
      const yt = m ? y + m * ((vx < x0 ? x0 : x1) - x0) : y;
      // The shoulder's end in its front's own earth ([84, 62, 40]) and a turf a step under its top (Dec 8: a black box, a lime strip).
      if (dr) band(yt + 18, yt + 40, own ? 'rgba(8,10,20,.14)' : 'rgba(8,10,20,.3)');
      band(yt + 7, yt + (dr ? 19 : 15), rgb(own ? [70, 52, 34] : blend(MUD[0], [0, 0, 0], 0.2 - lit * 0.15)));
      if (!own) band(yt + 7, yt + 9, 'rgba(2,6,4,.5)');
      band(yt, yt + 7, rgb(own ? [76, 101, 47] : blend(mat[2], mat[1], lit)));
      band(yt, yt + 2.5, rgb(own ? [82, 108, 50] : blend(mat[1], mat[0], lit)));
      band(yt - 0.5, yt + 0.8, rgb(blend(mat[0], [255, 250, 220], 0.3 * lit)));
    }
    if (own || dr) continue;
    if (dr) band(y + 60, y + (FOOT - y) * 0.45, 'rgba(8,10,20,.2)');
    band(y + (FOOT - y) * 0.45, FOOT, rgb([6, 10, 8], 0.55));
  }
}

// Every floor, higher first (further back), each floor's dressing after it.
// Dec 1: the way down's cliffs (left to right, each starting under the end of the one above) are drawn right to left, so each upper
// end, its shoulder and its undercut lie over the start of the one below; the rest higher first.
const DOWNS = GROUND.filter(([x0, , , k]) => SOLID.has(k) && x0 < CLIFF_END).sort((a, b) => b[0] - a[0]);
const ROAD_FLOORS = [...DOWNS, ...GROUND.filter(([x0, , , k]) => SOLID.has(k) && x0 >= CLIFF_END).sort((a, b) => a[2] - b[2] || a[0] - b[0])];
// A ramp (Nov 23, third look: the Green's slopes, Larchfall's way): the flat block drawn sheared, every column moved down by m per px from
// its left end, so trunks and stems stay upright. On a plane that's a world shear; a top's strip is the same shear on screen.
const shear = (g, m, x0) => m && g.transform(1, m, 0, 1, 0, -m * x0);
function drawTopRamp(g, vx, c, y, m, x0, vy = VY) {
  if (!m) return drawTop(g, vx, c, y, 8, vy);
  const [, , , bh] = c.box;
  const n = 8;
  for (let j = 0; j < n; j++) {
    const s = sOf(bh / 2 - ((j + 0.5) * bh) / n);
    g.save();
    shear(g, m, vx + (x0 - vx) * s);
    const k = c.height / bh;
    const t0 = (j * bh) / n;
    const t1 = ((j + 1) * bh) / n;
    const [bx, , bw] = c.box;
    const y0 = vy + (y - vy) * sOf(bh / 2 - t0);
    const y1 = vy + (y - vy) * sOf(bh / 2 - t1);
    g.drawImage(c, 0, t0 * k, c.width, (t1 - t0) * k, vx + (bx - vx) * s, y0, bw * s, y1 - y0 + (j < n - 1 ? 0.5 : 0));
    g.restore();
  }
}
// `vy`: the vanishing point's height (the crag's is lifted with the Rise).
function drawFloors(g, l, right, prop, now, list = ROAD_FLOORS, vy = VY) {
  const vx = (l + right) / 2;
  for (const [x0, x1, y, k, rp] of list) {
    if (x1 + 150 < l || x0 - 150 > right) continue;
    const m = (rp ?? 0) / (x1 - x0);
    drawEnds(g, vx, x0, x1, y, k, m, vy);
    drawTopRamp(g, vx, topSprite(x0, x1, k), y, m, x0, vy);
    onPlane(g, vx, -DZ, () => {
      shear(g, m, x0);
      stamp(g, frontSprite(x0, x1, y, k));
    }, vy);
    onPlane(g, vx, DZ - 3, () => {
      for (const n of higherOf(x0, x1, y)) if (n) carve(g, vx, n, DZ - 3);
      shear(g, m, x0);
      for (let c0 = x0; c0 < x1; c0 += DRESS_W) if (c0 + DRESS_W + 200 > l && c0 - 200 < right) put(g, dressFloor(x0, x1, y, k, c0));
    }, vy);
    // Dec 7: the fern bed behind the play line, then the fronds over the front's edge.
    onPlane(g, vx, DZ * 0.35, () => {
      shear(g, m, x0);
      for (let c0 = x0; c0 < x1; c0 += DRESS_W) if (c0 + DRESS_W + 60 > l && c0 - 60 < right) put(g, fernBed(x0, x1, y, k, c0));
    }, vy);
    onPlane(g, vx, -DZ + 1, () => {
      shear(g, m, x0);
      for (let c0 = x0; c0 < x1; c0 += DRESS_W) if (c0 + DRESS_W + 60 > l && c0 - 60 < right) put(g, fernLip(x0, x1, y, k, c0));
    }, vy);
    // Emman's camp (Area 9's props), in front of the hedge, behind the play line.
    if (prop) onPlane(g, vx, DZ - 6, () => {
      for (const p of CAMP_PROPS) if (p.y === y && p.x > x0 && p.x < x1 && p.x + 140 > l && p.x - 140 < right) prop(g, p, now);
    });
  }
}

// ---------- The pit in Emman's camp (Nov 23, third look, Adrian: a real hole, natural, nothing cropped, no flat vertical lines) ----------
// A hole dug across the path, not a gap: the ground's front runs on across it (the rim, drawn over everyone, so whoever goes in drops out
// of sight), the near lip curling over a dark slot in the top, the far wall seen through it going down into the dark, roots through every
// face, the side walls the two floors' own ends. Its edges are the two floors' heights (the far side a little higher). Mine, unseen.
const PIT_Y = [GROUND.find((q) => q[1] === HOLE[0])[2], GROUND.find((q) => q[0] === HOLE[1])[2]];
const PIT_M = (PIT_Y[1] - PIT_Y[0]) / (HOLE[1] - HOLE[0]);
const pitBack = () =>
  sprite('rwpitback', [HOLE[0] - 30, PIT_Y[0] - 40, HOLE[1] - HOLE[0] + 60, 300], (g) => {
    const r = seeded(7303);
    const [a, b] = HOLE;
    const y = PIT_Y[0];
    fillPts(g, rgb([40, 30, 20]), [[a - 30, y + 2], [b + 30, y + 2], [b + 30, y + 260], [a - 30, y + 260]]);
    // Clods and strata of the dug face, roots threading through, lit only near the top.
    for (let k = 0; k < 26; k++) ell(g, rgb(blend([66, 50, 32], [30, 22, 14], r()), 0.6), a - 20 + r() * (b - a + 40), y + 8 + r() * 90, 10 + r() * 22, 4 + r() * 6);
    for (const dy of [14, 33, 58]) {
      g.strokeStyle = rgb([84, 64, 40], 0.4);
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = a - 30; x <= b + 30; x += 6) g.lineTo(x, y + dy + Math.sin(x / 17 + dy) * 2.5);
      g.stroke();
    }
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const x = a - 10 + r() * (b - a + 20);
      const ya = y + 6 + r() * 30;
      const th = 1.4 + r() * 3;
      curve(g, rgb(BARK[1]), th, x, ya, x + (r() - 0.5) * 30, ya + 30 + r() * 30, x + (r() - 0.5) * 50, ya + 70 + r() * 60);
      curve(g, rgb(BARK[3], 0.35), th * 0.35, x + 0.6, ya, x + (r() - 0.5) * 30, ya + 30, x + (r() - 0.5) * 40, ya + 60);
    }
    g.lineCap = 'butt';
    for (let k = 0; k < 10; k++) {
      const w = 3 + r() * 6;
      const x = a + r() * (b - a);
      const yy = y + 12 + r() * 70;
      ell(g, rgb(STONE[0]), x + 1, yy + 1, w, w * 0.6);
      ell(g, rgb(STONE[1]), x, yy, w, w * 0.58);
    }
    // Into the dark: the near lip's shade over its top, black a little way down.
    g.fillStyle = vgrad(g, y + 4, y + 70, [[0, 'rgba(4,4,3,.45)'], [0.45, 'rgba(4,4,3,.88)'], [1, 'rgb(3,3,2)']]);
    g.fillRect(a - 30, y + 10, b - a + 60, 250);
    edge(g, a - 30, b + 30, y, r, 'litter', null);
  });
// The near lip sags into the hole (deepest in the middle, curving up to each floor's edge), so you look down past it into the dark.
const PIT_SAG = 64;
const pitRim = () =>
  sprite('rwpitrim', [HOLE[0] - 2, PIT_Y[0] - 14, HOLE[1] - HOLE[0] + 4, FOOT_DRY - PIT_Y[0] + 60], (g) => {
    const r = seeded(7411);
    const [a, b] = HOLE;
    const y = PIT_Y[0];
    const lip = (x) => y + PIT_SAG * Math.sin(Math.PI * clamp01((x - a) / (b - a))) ** 0.7 + 2.5 * Math.sin(x / 9) * Math.sin(Math.PI * clamp01((x - a) / (b - a)));
    const XS = [];
    for (let x = a - 2; x < b + 2; x += 3) XS.push(x);
    XS.push(b + 2);
    const body = [...XS.map((x) => [x, lip(x)]), [b + 2, FOOT_DRY + 60], [a - 2, FOOT_DRY + 60]];
    fillPts(g, rgb([44, 34, 22]), body);
    g.save();
    pts(g, body);
    g.clip();
    for (let x = a - 10; x < b; x += 26 + r() * 40) ell(g, rgb([60, 46, 30], 0.35), x, y + 70 + r() * 60, 18 + r() * 26, 9 + r() * 12);
    g.lineCap = 'round';
    for (let x = a + 8 + r() * 20; x < b - 10; x += 46 + r() * 50) {
      const w = 26 + r() * 50;
      const ya = y + PIT_SAG + 14 + r() * 20;
      const yb = ya + 26 + r() * 50;
      const th = 4 + r() * 6;
      curve(g, 'rgba(4,6,4,.45)', th + 3, x, ya + 3, x + w * 0.5, ya - 10 + th + 4, x + w, yb + 3);
      curve(g, rgb(BARK[1]), th, x, ya, x + w * 0.5, ya - 10, x + w, yb);
      curve(g, rgb(BARK[3], 0.5), th * 0.3, x + 1, ya - th * 0.3, x + w * 0.5, ya - 10 - th * 0.3, x + w - 1, yb - th * 0.4);
    }
    g.lineCap = 'butt';
    for (let i = 0; i < (b - a) / 22; i++) {
      const w = 3 + r() * 6;
      const bx = a + r() * (b - a);
      const by = lip(bx) + 14 + r() * 100;
      ell(g, rgb(STONE[0]), bx + 1, by + 1, w, w * 0.6);
      ell(g, rgb(STONE[1]), bx, by, w, w * 0.58);
    }
    g.fillStyle = vgrad(g, y + 90, FOOT_DRY, [[0, 'rgba(6,8,6,0)'], [1, 'rgba(6,8,6,.92)']]);
    g.fillRect(a - 2, y + 60, b - a + 4, FOOT_DRY - y);
    g.restore();
    // The lip: crumbled earth and litter curling over, its shade under it, the brightest line along its crest, roots and clods hanging
    // into the hole, a fern hanging on.
    const band = (f0, f1, c) => {
      g.beginPath();
      XS.forEach((x, i) => (i ? g.lineTo(x, f0(x)) : g.moveTo(x, f0(x))));
      for (let i = XS.length - 1; i >= 0; i--) g.lineTo(XS[i], f1(XS[i]));
      g.closePath();
      g.fillStyle = c;
      g.fill();
    };
    band((x) => lip(x) + 4, (x) => lip(x) + 13, 'rgba(2,4,3,.5)');
    band((x) => lip(x) - 1, (x) => lip(x) + 6, rgb([84, 72, 40]));
    band((x) => lip(x) - 1, (x) => lip(x) + 2.4, rgb([150, 142, 80]));
    band((x) => lip(x) - 1.2, (x) => lip(x) - 0.1, rgb([214, 206, 150]));
    g.lineCap = 'round';
    for (let k = 0; k < 12; k++) {
      const x = a + 6 + r() * (b - a - 12);
      const ly = lip(x) + 4;
      curve(g, rgb(BARK[1]), 1.2 + r() * 1.6, x, ly, x + (r() - 0.5) * 8, ly + 10, x + (r() - 0.5) * 12, ly + 16 + r() * 18);
    }
    for (let k = 0; k < 8; k++) {
      const x = a + r() * (b - a);
      ell(g, rgb(blend(MUD[1], MUD[2], r())), x, lip(x) + 8 + r() * 30, 2 + r() * 2.5, 1.6 + r() * 1.4);
    }
    g.lineCap = 'butt';
    fern(g, a + 6, y + 3, 14, r, LEAF.dark, LEAF.mid);
    fern(g, b - 8, y + 3, 12, r, LEAF.dark, LEAF.mid);
  });
function drawPitBack(g, vx, l, right) {
  if (HOLE[1] + 60 < l || HOLE[0] - 60 > right) return;
  // The ground runs on behind the hole (Nov 23, Adrian: the far forest showed through the gap): the floors' hedge, standing on the far lip.
  onPlane(g, vx, DZ + 2, () => {
    shear(g, PIT_M, HOLE[0]);
    put(g, dressFloor(HOLE[0], HOLE[1], PIT_Y[0], 'ground', HOLE[0]));
  });
  onPlane(g, vx, DZ, () => {
    g.save();
    g.beginPath();
    g.rect(HOLE[0] - 40, -1e4, HOLE[1] - HOLE[0] + 80, 2e4);
    g.clip();
    shear(g, PIT_M, HOLE[0]);
    stamp(g, pitBack());
    g.restore();
  });
}
function drawPitRim(g, vx, l, right) {
  if (HOLE[1] + 60 < l || HOLE[0] - 60 > right) return;
  onPlane(g, vx, -DZ, () => {
    shear(g, PIT_M, HOLE[0]);
    stamp(g, pitRim());
  });
}

// ---------- The nest tree (Nov 23, third look, Adrian: the hornets' nest hung off a limb from nowhere; a real tree, bigger, the nest only
// to look at and high up; the bridge must end on something; the bough and the log walkable) ----------
// A great trunk from the jungle floor up out of the canopy, buttressed, a plank ring round it where the rope bridge lands, its heavy bough
// going right (you walk it; the ram hangs under it), a high limb with the nest, the low limb the jaguar lies on. Mine, unseen.
const NT = NEST_TREE;
const NT_W = 64;
const BOUGH = UPPER.find((q) => q[3] === 'bough');
const RAM = LOGS.find((d) => d.k === 'ram');
const nestTree = () =>
  sprite('rwnesttree', [NT.x - 190, -420, 440, NT.y + 430], (g) => {
    const r = seeded(8821);
    const { x, y } = NT;
    // Buttress flanges out to the floor, then the trunk.
    for (const [d, reach, h] of [[-1, 96, 120], [1, 84, 110], [-1, 54, 70], [1, 60, 80]]) {
      const fx = x + d * NT_W * 0.35;
      fillPts(g, rgb(d > 0 ? BARK[2] : BARK[1]), [[fx, y - h], [fx + d * 8, y - h + 12], [x + d * reach, y + 2], [fx, y + 2]]);
      curve(g, rgb(BARK[3], 0.4), 1.4, fx + d * 3, y - h + 8, x + d * reach * 0.55, y - h * 0.3, x + d * reach - d * 4, y);
      curve(g, rgb(BARK[0], 0.6), 1.6, fx - d * 2, y - h + 14, x + d * reach * 0.5, y - h * 0.2, x + d * (reach - 10), y + 1);
    }
    trunkBark(g, x, -420, y, NT_W, r);
    mossOn(g, x, -420, y, NT_W, r);
    // The high limb up right with the nest under it, and its leaves.
    g.lineCap = 'round';
    const ly = NEST.y - 46;
    curve(g, rgb(BARK[1]), 16, x + 18, ly + 14, (x + NEST.x) / 2 + 20, ly - 6, NEST.x + 60, ly - 2);
    curve(g, rgb(BARK[2]), 7, x + 22, ly + 8, (x + NEST.x) / 2 + 20, ly - 12, NEST.x + 50, ly - 7);
    curve(g, rgb(MOSS[1]), 3.4, x + 28, ly + 4, (x + NEST.x) / 2 + 20, ly - 14, NEST.x + 30, ly - 9);
    curve(g, rgb(BARK[1]), 6, NEST.x + 50, ly - 2, NEST.x + 80, ly - 10, NEST.x + 100, ly - 30);
    ell(g, rgb(BARK[1]), x + 22, ly + 12, 14, 16);
    for (let k = 0; k < 6; k++) leafCluster(g, x + 40 + k * 26 + (r() - 0.5) * 12, ly - 24 - r() * 26, 24 + r() * 10, r);
    // The nest: paper layers in bands, its stalk round the limb, the entrance hole dark at its foot, a few hornets about it (live).
    seg(g, rgb(BARK[0]), 2, [[NEST.x, ly - 2], [NEST.x, NEST.y - 16]]);
    ell(g, 'rgba(10,8,6,.35)', NEST.x + 3, NEST.y + 3, 13, 18);
    ell(g, '#b8ac90', NEST.x, NEST.y, 13, 18);
    for (let k = 0; k < 5; k++) curve(g, k % 2 ? '#8a7e64' : '#a09478', 1.4, NEST.x - 12, NEST.y - 12 + k * 6, NEST.x + 1, NEST.y - 9 + k * 6, NEST.x + 12, NEST.y - 12 + k * 6);
    ell(g, '#d8ccb0', NEST.x + 4, NEST.y - 8, 4, 7);
    ell(g, '#3a3226', NEST.x, NEST.y + 14, 2.8, 2.2);
    g.lineCap = 'butt';
    // The low limb the jaguar lies on (its bough), going left; leaves over it.
    climber(g, x - NT_W * 0.1, y - 400, y - 20, NT_W, r);
    bromeliad(g, x + NT_W * 0.45, y - 200, 16);
    for (let k = 0; k < 3; k++) liana(g, x + 30 + r() * 150, ly + 6, 120 + r() * 120, r);
  });
// The bough you walk: a limb out of the trunk, its top worn flat and mossy where his men walk it, thick at the collar, tapering to a tip
// with twigs past the floor's end, lashings where the ram's ropes hang. Its top seen from above, its side on the front plane.
const boughTop = () =>
  sprite('rwboughtop', [BOUGH[0] - 30, 0, BOUGH[1] - BOUGH[0] + 70, 2 * DUCT_DZ], (g) => {
    const r = seeded(9013);
    const a = BOUGH[0] - 30;
    const b = BOUGH[1] + 40;
    const T = 2 * DUCT_DZ;
    g.beginPath();
    g.moveTo(a, 0);
    g.lineTo(b - 10, T * 0.3);
    g.quadraticCurveTo(b, T * 0.5, b - 10, T * 0.7);
    g.lineTo(a, T);
    g.closePath();
    g.fillStyle = rgb(BARK[2]);
    g.fill();
    g.save();
    g.clip();
    for (let k = 0; k < 14; k++) seg(g, rgb(k % 2 ? BARK[1] : BARK[3], 0.5), 0.8, [[a + r() * (b - a), r() * T], [a + r() * (b - a), r() * T]]);
    for (let x = a; x < b - 30; x += 10 + r() * 16) ell(g, rgb(blend(MOSS[0], MOSS[2], r()), 0.85), x, T * (0.2 + r() * 0.6), 6 + r() * 8, 1.6 + r() * 1.4);
    // Worn: a paler, smoother band down its middle.
    g.fillStyle = rgb(BARK[3], 0.3);
    g.fillRect(a, T * 0.4, b - a - 30, T * 0.25);
    g.restore();
    g.fillStyle = '#d8c690';
    g.fillRect(a, T - 1, b - a - 20, 1);
  });
// Its side, baked: round, a swelling collar where it leaves the trunk, thick and tapering, its underside bulging and knotted, dark under,
// a lit crest on the sun's side, bark ridges following it, a split and a broken stub, moss beards and a fern, twigs and leaves at the tip.
const boughSide = () =>
  sprite('rwboughside', [BOUGH[0] - 60, BOUGH[2] - 40, BOUGH[1] - BOUGH[0] + 140, 90], (g) => {
    const r = seeded(9101);
    const y = BOUGH[2];
    const a = BOUGH[0] - 30;
    const b = BOUGH[1] + 40;
    const th = (x) => mix(30, 10, clamp01((x - a) / (b - a)) ** 0.8) + 2.2 * Math.sin(x / 23) + 3 * Math.exp(-(((x - (a + 120)) / 14) ** 2));
    const XS = [];
    for (let x = a - 26; x <= b; x += 4) XS.push(x);
    const bot = (x) => y + th(Math.max(a, x)) + (x < a ? (a - x) * 0.9 : 0);
    const topY = (x) => (x < a ? y - (a - x) * 0.7 : y);
    const body = [...XS.map((x) => [x, topY(x)]), ...XS.slice().reverse().map((x) => [x, bot(x)])];
    fillPts(g, rgb(BARK[1]), body);
    g.save();
    pts(g, body);
    g.clip();
    // Round: lit band along the top, the body, a dark underside.
    g.fillStyle = rgb(BARK[2]);
    g.beginPath();
    XS.forEach((x, i) => (i ? g.lineTo(x, topY(x)) : g.moveTo(x, topY(x))));
    for (let i = XS.length - 1; i >= 0; i--) g.lineTo(XS[i], mix(topY(XS[i]), bot(XS[i]), 0.32));
    g.fill();
    g.fillStyle = rgb([22, 16, 10], 0.65);
    g.beginPath();
    XS.forEach((x, i) => (i ? g.lineTo(x, mix(topY(x), bot(x), 0.72)) : g.moveTo(x, mix(topY(x), bot(x), 0.72))));
    for (let i = XS.length - 1; i >= 0; i--) g.lineTo(XS[i], bot(XS[i]) + 1);
    g.fill();
    for (let k = 0; k < 9; k++) {
      const v = 0.15 + k * 0.09;
      g.strokeStyle = rgb(k % 3 === 0 ? BARK[3] : BARK[0], 0.4);
      g.lineWidth = 0.9;
      g.beginPath();
      for (let x = a - 20; x <= b - 10; x += 6) g.lineTo(x, mix(topY(x), bot(x), v) + Math.sin(x / 9 + k) * 0.8);
      g.stroke();
    }
    // Knots and a split.
    for (const kx of [a + 70, a + 160, b - 70]) {
      const ky = mix(y, bot(kx), 0.55);
      ell(g, rgb(BARK[0]), kx, ky, 5, 3.4);
      ell(g, rgb(BARK[3], 0.6), kx - 1, ky - 1, 2.4, 1.4);
      g.strokeStyle = rgb(BARK[0], 0.6);
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(kx, ky, 8, 5, 0, 0, TAU);
      g.stroke();
    }
    seg(g, rgb(BARK[0], 0.8), 1.2, [[a + 100, y + 8], [a + 116, y + 10], [a + 140, y + 9]]);
    g.restore();
    // The crest (where it's walked: worn pale), a broken stub, moss beards, a fern, twigs and leaves off the tip.
    seg(g, rgb(blend(BARK[3], [240, 220, 170], 0.3)), 1.2, [[a, y + 0.4], [b - 6, y + 0.6]]);
    g.lineCap = 'round';
    curve(g, rgb(BARK[1]), 5, a + 190, y + 2, a + 196, y - 8, a + 204, y - 14);
    ell(g, rgb([176, 140, 96]), a + 204, y - 14, 2.4, 1.6);
    for (let x = a + 10; x < b - 30; x += 14 + r() * 12) {
      if (r() < 0.4) continue;
      const by = bot(x) - 2;
      curve(g, rgb(blend(MOSS[0], MOSS[1], r()), 0.85), 1.4 + r(), x, by, x + (r() - 0.5) * 4, by + 6 + r() * 4, x + (r() - 0.5) * 6, by + 10 + r() * 14);
    }
    curve(g, rgb(BARK[1]), 3, b - 6, y + 4, b + 14, y - 4, b + 30, y - 18);
    curve(g, rgb(BARK[1]), 2, b, y + 6, b + 20, y + 12, b + 32, y + 6);
    g.lineCap = 'butt';
    fern(g, a + 60, y + 2, 12, r, LEAF.dark, LEAF.leaf);
    leafCluster(g, b + 24, y - 16, 24, r);
    leafCluster(g, b + 30, y + 2, 18, r);
  });
function drawBough(g, vx, x0, x1, y) {
  onPlane(g, vx, -DUCT_DZ, () => {
    stamp(g, boughSide());
    // Lashings round it where the ram's ropes hang.
    const sep = RAM.w * 0.38;
    for (const ox of [-sep, sep]) {
      const lx = RAM.ax + ox;
      for (let k = 0; k < 7; k++) seg(g, k % 2 ? '#c8b48a' : '#8f7a52', 1.6, [[lx - 4, y - 1 + k * 2.6], [lx + 4, y - 3 + k * 2.6]]);
    }
  });
  drawTop(g, vx, boughTop(), y, 4, VY);
}

// ---------- Thin floors: the deck, boardwalk, gallery, high walk, rope bridge, stand ----------
// Planks seen from above (DUCT_DZ deep, Adrian: thin pieces thinner), a lit front board, posts down to what holds them, lashed with rope.
const plankTop = (x0, x1, rot) =>
  sprite(`rwplank${x0},${x1},${rot}`, [x0 - 2, 0, x1 - x0 + 4, 2 * DUCT_DZ], (g) => {
    const r = seeded(x0 * 3 + x1);
    const T = 2 * DUCT_DZ;
    for (let x = x0 - 2; x < x1 + 2; x += 9 + r() * 4) {
      const w = 8 + r() * 3;
      const c = rot ? blend([70, 56, 40], [96, 80, 58], r()) : blend(BARK[2], BARK[3], r() * 0.6);
      g.fillStyle = rgb(c);
      g.fillRect(x, 0, w, T);
      g.fillStyle = rgb(BARK[0], 0.7);
      g.fillRect(x + w - 0.8, 0, 1.4, T);
      // Nail heads at the ends, moss in the cracks, rot's dark blotches.
      g.fillStyle = '#2a2622';
      g.fillRect(x + w / 2, 1.5, 1.2, 1.2);
      g.fillRect(x + w / 2, T - 2.5, 1.2, 1.2);
      if (r() < 0.4) ell(g, rgb(MOSS[1], 0.7), x + w, T * r(), 1.2, 2);
      if (rot && r() < 0.6) ell(g, rgb([30, 24, 18], 0.6), x + r() * w, r() * T, 2.5, 1.5);
    }
    g.fillStyle = '#e0c890';
    g.fillRect(x0 - 2, T - 1, x1 - x0 + 4, 1);
  });
function posts(g, vx, x0, x1, y, footAt, step = 40) {
  for (let x = x0 + 6; x <= x1 - 4; x += step) {
    const foot = typeof footAt === 'function' ? footAt(x) : footAt;
    for (const z of [DUCT_DZ - 1, -DUCT_DZ + 1]) {
      onPlane(g, vx, z, () => {
        g.fillStyle = rgb(z > 0 ? BARK[0] : BARK[1]);
        g.fillRect(x - 2.6, y + 3, 5.2, foot - y - 3);
        g.fillStyle = rgb(BARK[3], 0.5);
        g.fillRect(x + 0.8, y + 3, 1.2, foot - y - 3);
        // Rope lashing under the deck, algae where it goes into the water.
        for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 1.1, [[x - 3, y + 6 + k * 2.4], [x + 3, y + 5 + k * 2.4]]);
        if (foot >= WATER) {
          g.fillStyle = rgb([50, 84, 56], 0.8);
          g.fillRect(x - 2.8, WATER - 14, 5.6, 14);
        }
      });
    }
    // A cross brace between front and back, on the end facing the middle.
    onPlane(g, vx, 0, () => seg(g, rgb(BARK[1], 0.8), 2, [[x, y + 6], [x, Math.min(foot, y + 40)]]));
  }
}
// Posts go down to whatever is under them (Nov 23, third look: the Green's slopes), into the water past its line.
const postFoot = (x) => {
  const gy = groundAt(x);
  return gy >= WATER ? WATER + 30 : gy + 2;
};
function thin(g, vx, x0, x1, y, kind, rot = false) {
  const foot = kind === 'gallery' ? MIRE_Y : postFoot;
  posts(g, vx, x0, x1, y, foot, kind === 'stand' ? 60 : 44);
  // Its end facing the middle (Nov 23, sixth look: every platform shows its sides): the boards' cut ends, the front board's thickness.
  const ex = vx > x1 + 2 ? x1 + 2 : vx < x0 - 2 ? x0 - 2 : null;
  if (ex !== null) {
    const lit = ex > x0;
    const E = [pr(vx, ex, y, -DUCT_DZ), pr(vx, ex, y, DUCT_DZ), pr(vx, ex, y + 5, DUCT_DZ), pr(vx, ex, y + 5, -DUCT_DZ)];
    quad(g, E, rgb(lit ? BARK[3] : BARK[0]));
    seg(g, rgb(lit ? [236, 214, 170] : [10, 8, 6], 0.5), 0.8, [E[0], E[1]]);
  }
  drawTop(g, vx, plankTop(x0, x1, rot), y, 4, VY);
  onPlane(g, vx, -DUCT_DZ, () => {
    g.fillStyle = rgb(BARK[1]);
    g.fillRect(x0 - 2, y, x1 - x0 + 4, 5);
    g.fillStyle = rgb(BARK[3], 0.6);
    g.fillRect(x0 - 2, y, x1 - x0 + 4, 1);
  });
}
// The rope bridge: two foot ropes under the planks, two hand ropes, each wrapped round the tree it's tied to. It gives a little under you.
function ropeBridge(g, vx, x0, x1, y, me, now) {
  const span = x1 - x0;
  const at = me && me.y === y && me.x > x0 && me.x < x1 ? (me.x - x0) / span : -1;
  const sag = (u) => Math.sin(Math.PI * u) * 3 + (at >= 0 ? Math.max(0, 1 - Math.abs(u - at) * 4) * 2.5 : 0) + Math.sin(now / 700 + u * 4) * 0.4 * Math.sin(Math.PI * u);
  for (const z of [DUCT_DZ, -DUCT_DZ]) {
    onPlane(g, vx, z, () => {
      g.strokeStyle = '#8f7a52';
      g.lineWidth = 2;
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(x0 + u * span, y + 3 + sag(u));
      g.stroke();
      g.strokeStyle = '#a8946a';
      g.lineWidth = 1.6;
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(x0 + u * span, y - 30 + sag(u) * 2.2 + Math.sin(Math.PI * u) * 6);
      g.stroke();
      for (let u = 0.04; u < 1; u += 0.08) seg(g, '#7a6646', 0.9, [[x0 + u * span, y - 30 + sag(u) * 2.2 + Math.sin(Math.PI * u) * 6], [x0 + u * span, y + 3 + sag(u)]]);
    });
  }
  // Planks, each lashed on, a gap and the odd one missing; each tilts a hair with the sag.
  const r = seeded(x0);
  for (let x = x0 + 2; x < x1 - 4; x += 10) {
    const u = (x - x0) / span;
    if (r() < 0.06) continue;
    const dy = sag(u);
    const c = blend(BARK[2], BARK[3], r() * 0.5);
    const [ax, ay] = [x, y + dy];
    const pb = (z) => [vx + (ax - vx) * sOf(z), VY + (ay - VY) * sOf(z)];
    const [fx0, fy0] = pb(-DUCT_DZ);
    const [bx0, by0] = pb(DUCT_DZ);
    const s0 = sOf(-DUCT_DZ);
    const s1 = sOf(DUCT_DZ);
    fillPts(g, rgb(c), [[bx0, by0], [bx0 + 7 * s1, by0], [fx0 + 7 * s0, fy0], [fx0, fy0]]);
    g.fillStyle = rgb(BARK[0]);
    g.fillRect(fx0, fy0, 7 * s0, 2);
  }
}
const THIN_K = new Set(['deck', 'walk', 'rot']);
const THIN_FLOORS = [...GROUND.filter(([, , , k]) => k === 'deck' || k === 'walk'), ...UPPER].sort((a, b) => a[2] - b[2]);

// ---------- The stilt lodge (the old road's lodge, kept and rebuilt over the water) ----------
// Rough planks and poles on stilts, a palm-thatch roof in layers with a ragged eave, its door (shut: Nov 23, third look, Adrian: it
// moves somewhere with its room later), a lit window, nets and a line of drying fish, Emman's men's sales ledger on a board by the door.
// Its front on the deck's back edge.
const LODGE_Z = DUCT_DZ + 1;
const lodgeSprite = () =>
  sprite('rwlodge', [LODGE.x - 50, MIRE_Y - 200, LODGE.w + 100, 260], (g) => {
    const r = seeded(4411);
    const x0 = LODGE.x;
    const x1 = LODGE.x + LODGE.w;
    const y = MIRE_Y;
    const top = y - 92;
    // Walls: vertical planks, each its own tone; poles at the corners; a band of lashing.
    for (let x = x0; x < x1; x += 7 + r() * 3) {
      g.fillStyle = rgb(blend(BARK[1], BARK[2], r()));
      g.fillRect(x, top, 9, y - top);
      g.fillStyle = rgb(BARK[0], 0.6);
      g.fillRect(x + 7.5, top, 1.2, y - top);
    }
    for (const px of [x0 - 3, x1 - 3]) {
      g.fillStyle = rgb(BARK[0]);
      g.fillRect(px, top - 6, 7, y - top + 6);
      g.fillStyle = rgb(BARK[3], 0.5);
      g.fillRect(px + 4, top - 6, 1.5, y - top + 6);
    }
    seg(g, '#c8b48a', 1.4, [[x0, top + 20], [x1, top + 20]]);
    // The door, shut: planks on two ledges, a bar across, its frame; the window lit warm.
    const dx = LODGE.door - 14;
    fillPts(g, '#120c08', [[dx - 2, y], [dx - 2, y - 62], [dx + 30, y - 62], [dx + 30, y]]);
    for (let k = 0; k < 4; k++) {
      g.fillStyle = rgb(blend(BARK[2], BARK[3], r() * 0.5));
      g.fillRect(dx + k * 7, y - 60, 6.4, 60);
    }
    for (const ly of [y - 48, y - 14]) {
      g.fillStyle = rgb(BARK[1]);
      g.fillRect(dx, ly, 28, 4);
    }
    seg(g, '#2a2018', 3, [[dx - 3, y - 32], [dx + 31, y - 30]]);
    seg(g, '#8a7a5a', 1, [[dx - 3, y - 33], [dx + 31, y - 31]]);
    g.fillStyle = '#ffc878';
    g.fillRect(x0 + 82, top + 30, 22, 16);
    g.fillStyle = '#ffe0a0';
    g.fillRect(x0 + 84, top + 32, 8, 6);
    seg(g, rgb(BARK[0]), 2, [[x0 + 93, top + 30], [x0 + 93, top + 46]]);
    seg(g, rgb(BARK[0]), 2, [[x0 + 82, top + 38], [x0 + 104, top + 38]]);
    // The ledger board: a plank with tally marks and a nail.
    g.fillStyle = '#b89a6a';
    g.fillRect(dx + 34, y - 54, 22, 16);
    for (let k = 0; k < 4; k++) seg(g, '#3a2818', 0.8, [[dx + 37, y - 51 + k * 3.4], [dx + 37 + 8 + r() * 8, y - 51 + k * 3.4]]);
    // A net hung on the wall, drying fish on a line.
    g.strokeStyle = 'rgba(200,190,160,.6)';
    g.lineWidth = 0.7;
    for (let k = 0; k < 8; k++) {
      g.beginPath();
      g.moveTo(x1 - 30 + k * 3, top + 26);
      g.quadraticCurveTo(x1 - 20, top + 50, x1 - 30 + k * 4, top + 70);
      g.stroke();
    }
    seg(g, '#c8b48a', 1, [[x0 + 4, top + 14], [x0 + 60, top + 16]]);
    for (let k = 0; k < 5; k++) {
      const fx = x0 + 10 + k * 11;
      fillPts(g, '#9aa49a', [[fx - 2, top + 15], [fx + 2, top + 15], [fx + 3, top + 28], [fx, top + 33], [fx - 3, top + 28]]);
    }
    // The roof: palm thatch in three overlapping courses, ragged eaves, a ridge bundle, poles out past the gable.
    const rl = x0 - 26;
    const rr = x1 + 26;
    for (let c = 0; c < 3; c++) {
      const ty = top - 52 + c * 18;
      const ey = top + 4 + c * 2 - (2 - c) * 16;
      const inset = (2 - c) * 22;
      g.fillStyle = rgb(blend([120, 100, 56], [160, 138, 80], c / 3));
      g.beginPath();
      g.moveTo(rl + inset, ey);
      g.lineTo((rl + rr) / 2, ty);
      g.lineTo(rr - inset, ey);
      for (let x = rr - inset; x > rl + inset; x -= 5) g.lineTo(x, ey + 4 + r() * 7);
      g.closePath();
      g.fill();
      for (let k = 0; k < 40; k++) {
        const x = rl + inset + r() * (rr - rl - inset * 2);
        const u = Math.abs(x - (rl + rr) / 2) / ((rr - rl) / 2 - inset);
        const yy = mix(ty, ey, u) + r() * 6;
        seg(g, rgb([92, 74, 40], 0.7), 1, [[x, yy], [x + (x < (rl + rr) / 2 ? -2 : 2), yy + 10]]);
      }
    }
    seg(g, rgb(BARK[0]), 5, [[(rl + rr) / 2 - 30, top - 50], [(rl + rr) / 2 + 30, top - 50]]);
    for (const d of [-1, 1]) seg(g, rgb(BARK[0]), 3, [[(rl + rr) / 2, top - 52], [(rl + rr) / 2 + d * 16, top - 68]]);
    // Moss on the roof's damp foot.
    for (let k = 0; k < 8; k++) ell(g, rgb(MOSS[1], 0.7), rl + 10 + r() * (rr - rl - 20), top + 4 + r() * 6, 8, 3);
  });

// The lodge in 3D (Nov 23, third look, Adrian: it wasn't 3D, and a 3D house mustn't float; Larchfall's houses the reference, thin side
// walls): a shallow house (LODGE_D deep) standing on its own platform of planks behind the deck, stilts at the platform's back corners
// into the water, the side wall facing the screen's middle in planks running back, the thatch's two slopes going back from the front
// gable (the camera's above it, so it sees them), the front last. All live, flat fills.
const LODGE_D = 30;
const LODGE_ZB = LODGE_Z + LODGE_D;
const ROOF_O = 8;
function drawLodge(g, vx) {
  const x0 = LODGE.x;
  const x1 = LODGE.x + LODGE.w;
  const y = MIRE_Y;
  const top = y - 92;
  const P = (x, yy, z) => pr(vx, x, yy, z);
  const poly = (list, c, line) => {
    fillPts(g, c, list);
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 1;
      g.beginPath();
      list.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
      g.stroke();
    }
  };
  // The platform: stilts at its back, its plank top from the deck back past the house, its end facing the middle.
  const pa = x0 - 14;
  const pb = x1 + 14;
  for (const px of [pa + 4, (pa + pb) / 2, pb - 4]) {
    const [sx, sy] = P(px, y + 4, LODGE_ZB + 6);
    const [, sb] = P(px, WATER + 30, LODGE_ZB + 6);
    const s = sOf(LODGE_ZB + 6);
    g.fillStyle = rgb(BARK[0]);
    g.fillRect(sx - 2.6 * s, sy, 5.2 * s, sb - sy);
    g.fillStyle = rgb([50, 84, 56], 0.8);
    g.fillRect(sx - 2.8 * s, P(px, WATER - 14, LODGE_ZB + 6)[1], 5.6 * s, 14 * s);
  }
  poly([P(pa, y, DUCT_DZ), P(pb, y, DUCT_DZ), P(pb, y, LODGE_ZB + 8), P(pa, y, LODGE_ZB + 8)], rgb(BARK[2]));
  for (let z = DUCT_DZ + 4; z < LODGE_ZB + 8; z += 5) seg(g, rgb(BARK[0], 0.55), 0.8, [P(pa, y, z), P(pb, y, z)]);
  const ex = vx > pb ? pb : vx < pa ? pa : null;
  if (ex !== null) poly([P(ex, y, DUCT_DZ), P(ex, y, LODGE_ZB + 8), P(ex, y + 5, LODGE_ZB + 8), P(ex, y + 5, DUCT_DZ)], rgb(BARK[1]));
  // The side wall the camera sees: planks running back, lit on the sun's side (right), the corner poles.
  const sx = vx > x1 ? x1 : vx < x0 ? x0 : null;
  if (sx !== null) {
    const lit = sx === x1;
    poly([P(sx, top, LODGE_Z), P(sx, top, LODGE_ZB), P(sx, y, LODGE_ZB), P(sx, y, LODGE_Z)], rgb(lit ? BARK[2] : BARK[1]), rgb(BARK[0], 0.6));
    for (let z = LODGE_Z + 6; z < LODGE_ZB; z += 6) seg(g, rgb(BARK[0], 0.5), 0.8, [P(sx, top, z), P(sx, y, z)]);
    seg(g, '#c8b48a', 1.2, [P(sx, top + 20, LODGE_Z), P(sx, top + 20, LODGE_ZB)]);
    // A small shuttered window on the side.
    const wz = LODGE_Z + LODGE_D * 0.5;
    poly([P(sx, top + 30, wz - 5), P(sx, top + 30, wz + 5), P(sx, top + 44, wz + 5), P(sx, top + 44, wz - 5)], lit ? '#ffc878' : '#7a5a30');
    seg(g, rgb(BARK[0]), 3, [P(sx, top - 4, LODGE_ZB), P(sx, y, LODGE_ZB)]);
  }
  // The thatch: two slopes from the ridge back from the gable's peak, each to its eave; the ridge bundle along the top.
  const rl = x0 - 26;
  const rr = x1 + 26;
  const cx = (rl + rr) / 2;
  const ry = top - 52;
  const ey = top + 4;
  const zf = LODGE_Z - ROOF_O;
  const zb = LODGE_ZB + ROOF_O;
  for (const side of vx < cx ? [1, -1] : [-1, 1]) {
    const ex2 = side < 0 ? rl : rr;
    const lit = side > 0;
    const S = [P(cx, ry, zf), P(cx, ry, zb), P(ex2, ey, zb), P(ex2, ey, zf)];
    poly(S, rgb(lit ? [150, 128, 74] : [104, 86, 48]), rgb([60, 46, 26], 0.7));
    // Courses of thatch along the slope, ragged eave.
    for (let k = 1; k < 5; k++) {
      const u = k / 5;
      const yy = mix(ry, ey, u);
      const xx = mix(cx, ex2, u);
      seg(g, rgb([84, 66, 36], 0.55), 1, [P(xx, yy, zf), P(xx, yy + 2, zb)]);
    }
    for (let z = zf; z < zb; z += 3) {
      const [qx, qy] = P(ex2, ey, z);
      seg(g, rgb([92, 74, 40], 0.8), 1, [[qx, qy], [qx + side * 1.5, qy + 4 + ((z * 7) % 5)]]);
    }
  }
  seg(g, rgb(BARK[0]), 5 * sOf(zf), [P(cx, ry - 1, zf), P(cx, ry - 1, zb)]);
  seg(g, rgb(BARK[3], 0.5), 1, [P(cx, ry - 3, zf), P(cx, ry - 3, zb)]);
  // The deck's own stilts in front, then the front of the house.
  posts(g, vx, LODGE.x, LODGE.x + LODGE.w, MIRE_Y, WATER + 30, 44);
  onPlane(g, vx, LODGE_Z, () => stamp(g, lodgeSprite()));
}

// ---------- The world behind the floors ----------
// Two planes of trunks behind the road (z 120 and 50), standing in the water or on the forest floor, drawn in perspective; the water or the
// floor running back. Baked a stretch at a time.
const BACK_W = 800;
// The forest floor behind the dry road (Nov 24, Adrian: things floated behind the end): the ground's own height, a gap bridged by its
// banks, smoothed, so the trunks stand on it and a gap shows the far bank, not a drop into the forest.
const bankAt = (x) =>Math.min(groundAt(x), groundAt(x - 160), groundAt(x + 160));
const backY = (x) => {
  let s = 0;
  for (let d = -120; d <= 120; d += 30) s += bankAt(x + d);
  return s / 9;
};
// A back trunk's foot (Dec 6, Adrian: "add tons of variations, not just square ones"). Swamp trees hold on in four ways, so each trunk gets
// one: plank buttresses (two to four fins of their own height and reach, concave, the lit one right, the shaded one left), stilt roots
// (arched prop roots out of the trunk well above the water, some crossing, into the water or the litter), a swollen bottle base with knees
// standing up round it, or a few snaking roots along the ground. The waterline is a dark wet band that follows the shape (no box).
// A point on a quadratic curve at t.
const qAt = (x0, y0, cx, cy, x1, y1, t) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
// A curve's points mirrored about the water line at y (its reflection).
const mirrorQ = (p, y) => [p[0], 2 * y - p[1], p[2], 2 * y - p[3], p[4], 2 * y - p[5]];
// A root as a body along a quadratic curve, w0 thick where it starts, w1 where it ends; `lit` a band along its upper side.
function taperRoot(g, c, lit, x0, y0, cx, cy, x1, y1, w0, w1) {
  const n = 14;
  const L = [];
  const R = [];
  const T = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [px, py] = qAt(x0, y0, cx, cy, x1, y1, t);
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
    const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    const len = Math.hypot(dx, dy) || 1;
    // The normal pointing up.
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const hw = (w0 + (w1 - w0) * t ** 0.7) / 2 * (1 + 0.12 * Math.sin(t * 9 + x0));
    L.push([px + nx * hw, py + ny * hw]);
    R.push([px - nx * hw, py - ny * hw]);
    T.push([px + nx * hw * 0.45, py + ny * hw * 0.45]);
  }
  fillPts(g, c, [...L, ...R.reverse()]);
  if (lit) seg(g, lit, Math.max(0.6, w1 * 0.5), T.slice(1, -1));
}
function trunkFoot(g, x, foot, w, c, r, wet) {
  const lit = rgb(blend(c, [200, 210, 180], 0.16));
  const dark = blend(c, [10, 20, 16], 0.32);
  const kind = r();
  const base = [];
  if (kind < 0.4) {
    // Buttresses: the body flares in a concave curve (Dec 6, later: it was a straight-sided trapezoid), then the fins.
    g.fillStyle = rgb(c);
    g.beginPath();
    g.moveTo(x - w * 0.5, foot - 44);
    g.quadraticCurveTo(x - w * 0.52, foot - 6, x - w * 1.05, foot + 1);
    g.lineTo(x + w * 1.05, foot + 1);
    g.quadraticCurveTo(x + w * 0.52, foot - 6, x + w * 0.5, foot - 44);
    g.fill();
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const d = k % 2 ? 1 : -1;
      const h = (40 + r() * 70) * (k < 2 ? 1 : 0.6);
      const reach = w * (0.9 + r() * 1.6) * (k < 2 ? 1 : 0.7);
      const at = x + d * w * (0.15 + r() * 0.25);
      const fc = d > 0 ? blend(c, [200, 210, 180], 0.2 + r() * 0.1) : blend(dark, c, r() * 0.3);
      // The fin's shade on the ground beside it.
      ell(g, rgb(dark, 0.45), x + d * reach * 0.6, foot + 1, reach * 0.45, 1.6);
      g.fillStyle = rgb(fc);
      g.beginPath();
      g.moveTo(at, foot - h);
      g.quadraticCurveTo(at + d * w * 0.2, foot - h * 0.12, x + d * reach, foot + 1);
      g.lineTo(at - d * w * 0.25, foot + 1);
      g.closePath();
      g.fill();
      curve(g, d > 0 ? lit : rgb(dark, 0.8), 1, at, foot - h + 2, at + d * w * 0.2, foot - h * 0.14, x + d * reach - d * 2, foot);
      base.push(x + d * reach);
    }
  } else if (kind < 0.65) {
    // Stilt roots (Dec 6, later, Adrian: they looked "so bad and unreal": even thin arcs like wire hoops). Now each is a real prop root:
    // thick where it leaves the trunk, tapering to where it goes in, arching out and down; some leave high, some low, some fork halfway
    // and send a second root further out; the back ones darker; each lit along its top, a wet collar where it enters, its reflection
    // under it. The trunk tapers down into them.
    const n = 5 + Math.floor(r() * 4);
    const roots = [];
    for (let k = 0; k < n; k++) {
      const d = k % 2 ? 1 : -1;
      const back = k >= n - 2;
      const from = foot - 22 - r() * (back ? 26 : 48);
      const reach = w * (0.7 + r() * 1.9);
      const sx = x + d * w * (0.08 + r() * 0.3);
      const ex = x + d * reach;
      const w0 = Math.max(3, w * (0.28 + r() * 0.14));
      const ctl = [sx + d * reach * (0.3 + r() * 0.25), from - 8 - r() * 22];
      roots.push({ d, back, pts: [sx, from, ctl[0], ctl[1], ex, foot + 2], w0, w1: w0 * (0.4 + r() * 0.15) });
      if (r() < 0.45) {
        // A fork off it, out further.
        const t = 0.4 + r() * 0.2;
        const [fx, fy] = qAt(sx, from, ctl[0], ctl[1], ex, foot + 2, t);
        const fr = reach * (0.4 + r() * 0.5);
        roots.push({ d, back, pts: [fx, fy, fx + d * fr * 0.55, fy - 4 - r() * 8, ex + d * fr, foot + 2], w0: w0 * 0.55, w1: w0 * 0.3 });
      }
    }
    if (wet) for (const o of roots) taperRoot(g, rgb(dark, 0.18), null, ...mirrorQ(o.pts, foot + 2), o.w0, o.w1);
    for (const o of roots.sort((p, q) => q.back - p.back)) {
      const col = o.back ? blend(dark, c, 0.45) : blend(c, dark, r() * 0.25);
      taperRoot(g, rgb(col), rgb(blend(col, [210, 216, 186], 0.22)), ...o.pts, o.w0, o.w1);
      const ex = o.pts[4];
      ell(g, rgb(dark, wet ? 0.6 : 0.45), ex, foot + 2, o.w1 * 1.4 + 1, 1.4);
      base.push(ex);
    }
    // The trunk's foot over them, narrowing into the roots, rounded under.
    g.fillStyle = rgb(c);
    g.beginPath();
    g.moveTo(x - w * 0.5, foot - 40);
    g.lineTo(x + w * 0.5, foot - 40);
    g.quadraticCurveTo(x + w * 0.42, foot - 26, x + w * 0.18, foot - 20);
    g.quadraticCurveTo(x, foot - 16, x - w * 0.18, foot - 20);
    g.quadraticCurveTo(x - w * 0.42, foot - 26, x - w * 0.5, foot - 40);
    g.fill();
    g.fillStyle = rgb(dark, 0.5);
    g.fillRect(x - w * 0.45, foot - 41, w * 0.28, 16);
  } else if (kind < 0.85) {
    // A bottle base, swollen and fluted, and knees standing up round it.
    const b = w * (0.9 + r() * 0.5);
    g.fillStyle = rgb(c);
    g.beginPath();
    g.moveTo(x - w * 0.5, foot - 40);
    g.bezierCurveTo(x - w * 0.55, foot - 22, x - b * 1.25, foot - 10, x - b * 1.3, foot + 1);
    g.lineTo(x + b * 1.3, foot + 1);
    g.bezierCurveTo(x + b * 1.25, foot - 10, x + w * 0.55, foot - 22, x + w * 0.5, foot - 40);
    g.closePath();
    g.fill();
    for (let k = -2; k <= 2; k++) curve(g, k > 0 ? lit : rgb(dark, 0.6), 0.9, x + k * w * 0.12, foot - 38, x + k * b * 0.4, foot - 14, x + k * b * 0.55, foot);
    base.push(x - b * 1.3, x + b * 1.3);
    for (let k = 0; k < 2 + r() * 4; k++) {
      const kx = x + (r() < 0.5 ? -1 : 1) * (b * 1.4 + r() * w * 1.5);
      const kh = 5 + r() * 12;
      const kw = 2.5 + r() * 3;
      fillPts(g, rgb(blend(c, dark, 0.3)), [[kx - kw, foot + 1], [kx - kw * 0.4, foot - kh], [kx + kw * 0.3, foot - kh - 1], [kx + kw, foot + 1]]);
      seg(g, lit, 0.8, [[kx + kw * 0.2, foot - kh], [kx + kw * 0.8, foot]]);
    }
  } else {
    // Snaking roots out along the ground from a plain flare.
    fillPts(g, rgb(c), [[x - w * 0.5, foot - 40], [x + w * 0.5, foot - 40], [x + w * 0.95, foot], [x - w * 0.95, foot]]);
    g.lineCap = 'round';
    for (let k = 0; k < 3 + r() * 3; k++) {
      const d = r() < 0.5 ? -1 : 1;
      const len = w * (1.2 + r() * 2);
      const t = 2 + r() * 3;
      taperRoot(g, rgb(blend(dark, c, 0.5)), lit, x + d * w * 0.5, foot - 4, x + d * len * 0.5, foot - 6 - r() * 6, x + d * len, foot + 1, t * 1.6, t * 0.5);
      base.push(x + d * len);
    }
    g.lineCap = 'butt';
  }
  // The wet dark band where it meets the water or the litter, spanning whatever reaches it.
  const lo = Math.min(x - w * 0.8, ...base);
  const hi = Math.max(x + w * 0.8, ...base);
  ell(g, rgb(dark, wet ? 0.55 : 0.4), (lo + hi) / 2, foot - 1, (hi - lo) / 2 + 3, wet ? 4 : 3);
}
const backSprite = (i, z) => {
  const e = baked(`rwback${z},${i}`, [i * BACK_W - 120, -420, BACK_W + 240, 1020], (g) => {
    const r = seeded(i * 131 + z * 7);
    const x0 = i * BACK_W;
    const x1 = x0 + BACK_W;
    const haze = z > 80 ? 0.45 : 0.2;
    const tint = (c) => blend(c, [110, 140, 120], haze);
    for (let x = x0 + r() * 60; x < x1; x += (z > 80 ? 46 : 110) + r() * (z > 80 ? 60 : 150)) {
      const ju = jungleW(x);
      const ta = taigaW(x);
      const foot = x < MIRE_END ? WATER : backY(x);
      // Off the Rise (Nov 23, later: no hard start to the trunks): its conifers on the far shore thin out as the trunks come in, and the
      // first trunks stand paler in the haze.
      // Nov 30: none before the forest's edge (the faded spruces there read as trees floating in the sunrise); whole from it on.
      const ri = 0;
      if (x < EDGE + 60) continue;
      const h = 300 + r() * 200;
      if (r() < ju) {
        const w = ((z > 80 ? 12 : 22) + r() * 16) * (1 - 0.4 * ri);
        const c = blend(tint(blend(BARK[1], [100, 96, 84], r() * 0.6)), [150, 170, 160], 0.5 * ri);
        // Dec 6 (Adrian: the "squarish" roots; every foot was one trapezoid flare over a dark box): the shaft narrows into its own foot
        // (`trunkFoot`), one of four kinds of root by chance, each sized and turned its own way.
        fillPts(g, rgb(c), [[x - w * 0.45, -420], [x + w * 0.45, -420], [x + w * 0.5, foot - 40], [x - w * 0.5, foot - 40]]);
        // Its lit band and its shaded side follow the shaft's taper (Dec 6, later: they were two plumb boxes).
        fillPts(g, rgb(blend(c, [200, 210, 180], 0.18)), [[x + w * 0.08, -420], [x + w * 0.3, -420], [x + w * 0.36, foot - 40], [x + w * 0.1, foot - 40]]);
        fillPts(g, rgb(blend(c, [200, 210, 180], 0.3)), [[x + w * 0.16, -420], [x + w * 0.22, -420], [x + w * 0.26, foot - 40], [x + w * 0.18, foot - 40]]);
        fillPts(g, rgb(blend(c, [10, 20, 16], 0.3)), [[x - w * 0.45, -420], [x - w * 0.18, -420], [x - w * 0.2, foot - 40], [x - w * 0.5, foot - 40]]);
        trunkFoot(g, x, foot, w, c, r, x < MIRE_END);
        if (r() < 0.6) liana(g, x + (r() - 0.5) * 60, foot - h - 100, 160 + r() * 160, r);
        if (r() < 0.5) bromeliad(g, x + w * 0.4, foot - h * 0.4, 12);
        if (r() < 0.55) climber(g, x, foot - 60 - r() * h * 0.7, foot - 10, w, r, tint);
        if (x < MIRE_END) {
          // Its reflection in the still water: broken by ripples, narrowing and fading down.
          for (let k = 0; k < 7; k++) {
            const u = k / 7;
            ell(g, rgb(c, 0.24 * (1 - u)), x + Math.sin(k * 2.3 + x) * w * 0.15, foot + 4 + k * 6, w * (0.62 - u * 0.3) * (0.8 + r() * 0.4), 1.4 + r());
          }
        }
      } else if (r() < ta) {
        g.save();
        g.globalAlpha = z > 80 ? 0.85 : 1;
        if (r() < 0.75) spruce(g, x, foot, 160 + r() * 140, r, z > 80 ? 1 : 0);
        else birch(g, x, foot, 140 + r() * 60, r);
        g.restore();
      }
    }
    // The bank under it, dark going down, behind any gap.
    if (x1 + 120 > MIRE_END) {
      const a = Math.max(x0 - 120, MIRE_END);
      const line = [];
      // It runs down into the water at the Mire's end, no cut.
      for (let x = a; x <= x1 + 120; x += 10) line.push([x, mix(WATER + 12, backY(x) + 2, ramp(x, MIRE_END, MIRE_END + 240))]);
      // Dec 8 (Adrian: the gaps' grey rock "doesn't belong"): the floors' own earth the whole way (the grey stone and its lit ledge lines
      // past ROCK_X gone), barely hazed so it matches the fronts, and sunk into the dark fast so a gap still reads as a gap.
      const soil = (c) => blend(c, [110, 140, 120], haze * 0.35);
      fillPts(g, rgb(soil([36, 29, 20])), [...line, [x1 + 120, 600], [a, 600]]);
      g.save();
      pts(g, [...line, [x1 + 120, 600], [a, 600]]);
      g.clip();
      for (let k = 0; k < 30; k++) {
        const x = a + r() * (x1 + 120 - a);
        ell(g, rgb(soil([52, 40, 26]), 0.45), x, backY(x) + 24 + r() * 110, 14 + r() * 26, 6 + r() * 9);
      }
      // Its lip in shade under the litter, then black going down.
      for (let x = a; x <= x1 + 120; x += 10) ell(g, 'rgba(8,6,4,.35)', x, backY(x) + 9, 9, 5);
      g.fillStyle = vgrad(g, 220, 470, [[0, 'rgba(8,6,4,0)'], [1, 'rgba(8,6,4,.88)']]);
      g.fillRect(a, 220, x1 + 120 - a, 250);
      g.fillStyle = 'rgba(8,6,4,.88)';
      g.fillRect(a, 470, x1 + 120 - a, 130);
      g.restore();
    }
    // The ground going back: the forest floor (litter, ferns).
    for (let x = x0 - 60; x < x1 + 60; x += 14 + r() * 20) {
      if (x < MIRE_END) continue;
      const foot = backY(x);
      const c = taigaW(x) > 0.5 ? tint([70, 60, 40]) : tint([46, 64, 34]);
      ell(g, rgb(c), x, foot + 4, 20 + r() * 20, 8 + r() * 4);
      if (r() < 0.5) (taigaW(x) > 0.5 ? juniper : bush)(g, x, foot + 2, 10 + r() * 10, r);
    }
  }, sharp(z > 80 ? 0.5 : 0.7));
  e.world = true;
  return e;
};
// The water from where it meets the trees far back to the near edge, darkest close; reflections of the sky and trunks; lily pads; the
// river's mouth at the Rise. Live ripples and glints are drawn over it.
const waterSprite = (i) => {
  const e = baked(`rwwater${i}`, [i * BACK_W, 380, BACK_W, 260], (g) => {
    const r = seeded(i * 17 + 3);
    const x0 = i * BACK_W;
    g.fillStyle = vgrad(g, 400, 640, [[0, rgb(WATER_C.sky)], [0.25, rgb(WATER_C.top)], [0.5, rgb(WATER_C.mid)], [1, rgb(WATER_C.deep)]]);
    g.fillRect(x0, 400, BACK_W, 240);
    // Long low glints of sky, the canopy's dark reflected in bands.
    for (let k = 0; k < 18; k++) ell(g, rgb(WATER_C.sky, 0.35), x0 + r() * BACK_W, 420 + r() * 50, 30 + r() * 60, 1.2);
    for (let k = 0; k < 10; k++) ell(g, rgb(LEAF.deep, 0.35), x0 + r() * BACK_W, 440 + r() * 60, 40 + r() * 80, 6);
    // Dec 6 (Adrian: the floating nature was only on the near water; carry it to the far ones so the swamp reads as one): the near water's
    // duckweed drifts, pad clusters and fallen leaves (`floatSprite`), back to where the water meets the trees, smaller and flatter with
    // distance (`dep`: 0 at the far edge, 1 at the play line).
    const dep = (y) => clamp01((y - 404) / 96);
    for (let k = 0; k < 30; k++) {
      const cy = 406 + r() * 112;
      const d = dep(cy);
      const s = 0.6 + d * 1.1;
      const w = (50 + r() * 170) * (0.55 + d * 0.5);
      const cx = x0 + r() * BACK_W;
      // The mat under the specks, then the specks, lit ones on top.
      ell(g, rgb(MOSS[0], 0.4), cx, cy, w * 0.42, 1.6 + d * 2.4);
      for (let i = 0; i < w * 0.9; i++) {
        const u = (r() - 0.5) * 2;
        const t = r();
        ell(g, rgb(blend(MOSS[0], blend(MOSS[2], LEAF.sun, 0.3), t), 0.92), cx + u * w * 0.5, cy + (r() - 0.5) * (1 - Math.abs(u)) * 6 * s, 0.9 * s + 0.3, 0.38 * s + 0.15);
      }
    }
    const pad = (x, y, sz) => {
      const d = dep(y);
      const sq = 0.2 + d * 0.12;
      const notch = r() * TAU;
      const c = blend(blend(LEAF.dark, LEAF.leaf, 0.3 + r() * 0.7), [120, 130, 60], r() * 0.3);
      ell(g, 'rgba(2,8,6,.35)', x + 0.6, y + sz * sq * 0.5, sz * 1.05, sz * sq);
      g.fillStyle = rgb(blend(c, [150, 160, 120], 0.25 * (1 - d)));
      g.beginPath();
      g.ellipse(x, y, sz, sz * sq, 0, notch + 0.2, notch + TAU - 0.2);
      g.lineTo(x, y);
      g.fill();
      if (sz > 3) {
        g.strokeStyle = rgb(blend(c, LEAF.lime, 0.6), 0.7);
        g.lineWidth = 0.6;
        g.beginPath();
        g.ellipse(x, y, sz, sz * sq, 0, -0.5, 1);
        g.stroke();
      }
      if (r() < 0.08) ell(g, FLOWER[2], x + sz * 0.3, y - sz * sq, sz * 0.24, sz * 0.16);
    };
    for (let k = 0; k < 18; k++) {
      const y = 406 + r() * 120;
      const base = 1.4 + dep(y) * 5.5;
      const x = x0 + r() * BACK_W;
      pad(x, y, base * (r() < 0.35 ? 1.8 + r() * 0.6 : 1 + r() * 0.4));
      for (let q = 0; q < 1 + r() * 4; q++) {
        const a = r() * TAU;
        const dd = base * (1.6 + r() * 1.6);
        pad(x + Math.cos(a) * dd * 1.2, y + Math.sin(a) * dd * 0.25, base * (0.35 + r() * 0.6));
      }
    }
    for (let k = 0; k < 30; k++) {
      const y = 406 + r() * 120;
      const s = 0.6 + dep(y) * 2.6;
      const x = x0 + r() * BACK_W;
      const c = [[132, 92, 44], [160, 120, 56], [110, 76, 40], [90, 104, 46], [178, 140, 66]][Math.floor(r() * 5)];
      ell(g, rgb(c, 0.85), x, y, s, s * 0.3, (r() - 0.5) * 0.6);
    }
    // The water's near edge goes dark (the bottom of the view).
    g.fillStyle = vgrad(g, 560, 640, [[0, 'rgba(4,14,12,0)'], [1, 'rgba(4,14,12,.8)']]);
    g.fillRect(x0, 560, BACK_W, 80);
  }, sharp(0.6));
  e.world = true;
  return e;
};

// Sun shafts slanting down through the canopy from the right, behind the play plane. Faint.
const RAYS = [1300, 1650, 2080, 2450, 2900, 3250, 3600, 3980, 4300, 4700].map(RX);
const raySprite = () =>
  sprite('rwray', [-200, -60, 360, 560], (g) => {
    for (const [s, a] of [[1, 0.2], [0.6, 0.28], [0.3, 0.32]]) {
      const f = g.createLinearGradient(0, -60, 0, 500);
      f.addColorStop(0, 'rgba(255,240,190,0)');
      f.addColorStop(0.25, `rgba(255,240,190,${a})`);
      f.addColorStop(0.8, `rgba(255,236,180,${a * 0.5})`);
      f.addColorStop(1, 'rgba(255,236,180,0)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(80 - 30 * s, -60);
      g.lineTo(80 + 30 * s, -60);
      g.lineTo(-60 + 70 * s, 500);
      g.lineTo(-60 - 70 * s, 500);
      g.closePath();
      g.fill();
    }
  });

// Nov 30, "Forest edge": the wall of trees where the jungle starts (EDGE, on EDGE_Z): the canopy's mass overhead, its edge ragged and
// overhanging toward the sunrise, four great trunks with moss and climbers down into the water (the biggest right on the backdrop's
// seam), lianas, undergrowth at their feet. Lit from the right like everything here; the light map darkens it with the rest.
const EDGE_BOX = [EDGE - 300, -820, 680, WATER + 40 + 820];
const edgeWall = () =>
  baked('rwedge', EDGE_BOX, (g) => {
    const r = seeded(30117);
    const x0 = EDGE - 230;
    const x1 = EDGE + 360;
    // The mass's lower edge: high and ragged out over the sunrise, down to the trunks' crowns over the forest.
    const bY = (x) => mix(-70, 60, ramp(x, x0, EDGE + 40)) + 18 * Math.sin(x / 37) + 10 * Math.sin(x / 13 + 1.1);
    const lx = (y) => x0 + 40 * Math.sin(y / 61) + 18 * Math.sin(y / 23 + 2) - 40 * (1 - ramp(y, -820, -80));
    // Trunks first, the mass over their tops.
    for (const [dx, w, lean] of [[-120, 30, -6], [0, 64, 4], [130, 46, -3], [262, 38, 5]]) {
      const x = EDGE + dx;
      trunkBark(g, x, -420, WATER + 6, w, r, lean);
      mossOn(g, x, -300, WATER, w, r);
      // Its wet foot and a smear of it in the water.
      g.fillStyle = rgb([16, 24, 18], 0.75);
      g.fillRect(x - w * 0.9, WATER - 16, w * 1.8, 16);
      g.fillStyle = rgb(BARK[1], 0.25);
      g.fillRect(x - w * 0.6, WATER + 6, w * 1.2, 30);
    }
    const edge = [];
    for (let y = -820; y <= bY(x0); y += 12) edge.push([lx(y), y]);
    for (let x = x0; x <= x1; x += 10) edge.push([x, bY(x)]);
    fillPts(g, rgb(LEAF.deep), [...edge, [x1, -820]]);
    // Leaves all along the ragged edge and over the mass, darker deep in, lit toward the right and the top.
    for (let y = -800; y < bY(x0); y += 34 + r() * 20) leafCluster(g, lx(y) + 6, y, 46 + r() * 30, r);
    for (let x = x0; x < x1; x += 26 + r() * 22) leafCluster(g, x, bY(x) - 18, 44 + r() * 34, r);
    for (let k = 0; k < 40; k++) {
      const x = x0 + 30 + r() * (x1 - x0 - 50);
      leafCluster(g, x, bY(x) - 30 - r() * 300, 50 + r() * 40, r);
    }
    // Lianas looping down from the mass, between the trunks.
    for (let x = x0 + 30; x < x1; x += 40 + r() * 50) liana(g, x, bY(x) - 6, 90 + r() * 200, r);
    // Undergrowth at the trunks' feet, standing in the shallows.
    for (let x = EDGE - 170; x < x1 - 20; x += 38 + r() * 30) {
      const k = r();
      if (k < 0.4) bush(g, x, WATER - 4, 26 + r() * 16, r);
      else if (k < 0.7) fern(g, x, WATER - 4, 22 + r() * 12, r);
      else palmetto(g, x, WATER - 4, 26 + r() * 10, r);
    }
  }, sharp(0.8));
// The camera's middle as the world was last drawn (client.js draws the Rise's live bits from it).
let RISE_VX = 480;
export const rootVX = () => RISE_VX;
// Dec 6 (Adrian: "add smokes or fogs, subtle ones, below, above the water, so it looks dangerous and feels more like a swamp"): fog lying
// on the Mire's water in long flat drifts, fixed to the world (not to the screen), each drifting at its own speed and breathing. Far:
// behind the floors among the trunks, pale and wide, a few banks piled higher. Near: over everyone, thin, low on the near water, greener.
const FOG_P = 1900;
function swampFog(g, l, right, now, near) {
  if (l > MIRE_END + 300) return;
  const n = near ? 7 : 9;
  const key = near ? '200,220,196' : '214,228,210';
  for (let t = Math.floor((l - 400) / FOG_P) * FOG_P; t < right + 400; t += FOG_P) {
    for (let i = 0; i < n; i++) {
      const sp = (near ? 0.009 : 0.005) * (1 + (i % 3) * 0.35);
      const x = t + ((((i * FOG_P) / n + i * 131 + now * sp) % FOG_P) + FOG_P) % FOG_P;
      const w = mireW(x);
      const rx = (near ? 190 : 260) + (i % 4) * 50;
      if (w < 0.03 || x + rx < l || x - rx > right) continue;
      const breath = 0.75 + 0.25 * Math.sin(now / 3100 + i * 1.9);
      const y = near ? WATER - 6 - (i % 3) * 5 : WATER - 16 - (i % 3) * 12 - (i % 5 === 0 ? 26 : 0);
      puff(g, key, x, y, rx, (near ? 0.13 : 0.22) * w * breath, (near ? 18 : 30) + (i % 2) * 10);
    }
  }
}
export function drawRootWorld(g, road, camp, l, right, now) {
  const vx = (l + right) / 2;
  // The water first (it runs back under everything), then the trunks standing in it, far plane then near.
  SHARP = g.getTransform().a;
  evict(l, right);
  if (l < MIRE_END) {
    g.save();
    g.beginPath();
    g.rect(l - 10, 300, Math.min(right, MIRE_END) - l + 10, 400);
    g.clip();
    // Nov 29: none of it over the Rise while Ken's sunrise is whole (his fight shows the valley there); it comes in as you leave.
    g.globalAlpha = 1 - riseW(vx);
    if (g.globalAlpha > 0.004) for (let i = Math.max(-3, Math.floor(l / BACK_W)); i * BACK_W < Math.min(right, MIRE_END); i++) put(g, waterSprite(i));
    g.restore();
  }
  for (const z of [120, 50]) {
    onPlane(g, vx, z, () => {
      const s = sOf(z);
      const wl = vx + (l - vx) / s;
      const wr = vx + (right - vx) / s;
      for (let i = Math.max(0, Math.floor((wl - 120) / BACK_W)); i * BACK_W - 120 < wr && i * BACK_W < RW_END + 200; i++) put(g, backSprite(i, z));
    });
  }
  if (EDGE_BOX[0] + EDGE_BOX[2] > l - 300 && EDGE_BOX[0] < right + 300) onPlane(g, vx, EDGE_Z, () => put(g, edgeWall()));
  swampFog(g, l, right, now, false);
  // Rays, faint, slow breathing.
  g.globalCompositeOperation = 'lighter';
  for (const x of RAYS) {
    if (x + 260 < l || x - 260 > right) continue;
    g.globalAlpha = 0.3 * jungleW(x) * (0.8 + 0.2 * Math.sin(now / 4300 + x));
    stamp(g, raySprite(), x, 0);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Ken's Rise at the road's origin, its sides turning with the camera, Larchfall's last island on its left (kenrise.js).
  RISE_VX = vx;
  g.save();
  g.translate(0, -RISE_LIFT);
  drawRiseRoad(g, l, right, vx, SHARP);
  g.restore();
  // Nov 30: under the lifted Rise's river, the mountain down to the valley; cliff 1 stands in front of it (cliffs.js).
  drawCliffWorld(g, l, right);
  void road;
  void camp;
}

// Area 9 (Nov 25): another road's solid floors, [x0, x1, y, kind, ramp], in this look (live perspective, tops, fronts, ends, the hedge and
// trees at their backs), its pictures cached under `tag`. Nothing of Rootwater's layout (the kapok, the camp, the Mire) touches them.
export function drawGroundOf(g, floors, tag, l, right, now) {
  LAY = floors;
  TAG = tag;
  SHARP = g.getTransform().a;
  evict(l, right);
  try {
    drawFloors(g, l, right, null, now, floors.filter(([, , , k]) => SOLID.has(k)).sort((a, b) => a[2] - b[2] || a[0] - b[0]));
  } finally {
    LAY = GROUND;
    TAG = '';
  }
}

// Nov 23, later (Adrian: the water and the pads must show): how far under the road's usual view the camera sits at x, over the Mire.
export const ROOT_LOW = 70;
export const rootLow = (x) => ROOT_LOW * ramp(x, 1000, 1700) * (1 - ramp(x, MIRE_END - 200, MIRE_END + 300));
// Nov 30: over the lifted Rise the lowest the camera goes is the fight's, lifted; off its edge toward cliff 1 it may follow you down.
export const riseHold = (x) => -RISE_LIFT * (1 - ramp(x, 880, 1000));
export const riseLift = RISE_LIFT;

// ---------- The floors and what's built on them ----------
// You (the page's predicted body), for what reacts to you: the rope bridge's give, ripples, the traps' glint, a trap's jaws on your boot.
let you = null;
export const rootYou = (m) => (you = m);
export function drawRootFloors(g, road, camp, l, right, now, prop) {
  const me = you;
  const vx = (l + right) / 2;
  drawPitBack(g, vx, l, right);
  // The crag's shoulder first: everything on the way down stands in front of it.
  drawShoulder(g, l, right);
  drawFloors(g, l, right, prop, now);
  // The ferns the road ends in (Dec 7): their tall back behind you.
  if (END_FERNS + 160 > l && END_FERNS - 160 < right) onPlane(g, vx, DZ - 8, () => drawFernClump(g, END_FERNS, groundAt(END_FERNS), false, 0, now));
  // The lodge stands behind its deck; the boardwalk, the deck, the high walk and the stand in front of what's behind them.
  if (LODGE.x + LODGE.w + 80 > l && LODGE.x - 80 < right) drawLodge(g, vx);
  if (NT.x + 260 > l && NT.x - 200 < right) onPlane(g, vx, DUCT_DZ + 4, () => stamp(g, nestTree()));
  const rot = camp?.rw?.rt ?? 0;
  for (const [x0, x1, y, k] of THIN_FLOORS) {
    if (x1 + 60 < l || x0 - 60 > right) continue;
    if (k === 'bridge') ropeBridge(g, vx, x0, x1, y, me, now);
    else if (k === 'bough') drawBough(g, vx, x0, x1, y);
    else thin(g, vx, x0, x1, y, k);
  }
  const R = GROUND.find((q) => q[3] === 'rot');
  if (rot >= 0 && R[1] + 60 > l && R[0] - 60 < right) thin(g, vx, R[0], R[1], R[2], 'walk', true);
  drawWeir(g, vx, camp, l, right, now);
}

// ---------- The weir ----------
function drawWeir(g, vx, camp, l, right, now) {
  if (BASIN[1] + 200 < l || BASIN[0] - 100 > right) return;
  const wr = camp?.rw?.wr ?? [1, 1, 0];
  const u = clamp01(wr[2] / DRAIN);
  // The basin's water level, dropping as it drains; the causeway coming up out of it.
  const level = mix(WATER, DRAINED, smooth(u));
  if (u > 0) {
    g.fillStyle = rgb(WATER_C.deep);
    g.fillRect(BASIN[0], WATER - 4, BASIN[1] - BASIN[0], level - WATER + 6);
    // Wet mud walls of the basin showing as it drops.
    g.fillStyle = rgb(MUD[0]);
    g.fillRect(BASIN[0], WATER - 2, BASIN[1] - BASIN[0], level - WATER + 2);
    g.fillStyle = rgb([60, 90, 60], 0.6);
    g.fillRect(BASIN[0], WATER - 2, BASIN[1] - BASIN[0], 3);
    for (let x = CAUSEWAY.x; x < CAUSEWAY.x + CAUSEWAY.w; x += 15) {
      const c = blend(BARK[1], BARK[2], hash(x));
      ell(g, rgb(c), x + 7, CAUSEWAY.y + 5, 8, 4);
      ell(g, rgb(BARK[3], 0.5), x + 7, CAUSEWAY.y + 3, 6, 1.4);
    }
    g.fillStyle = rgb(WATER_C.mid, 0.85);
    g.fillRect(BASIN[0], level, BASIN[1] - BASIN[0], 640 - level);
    g.fillStyle = rgb(WATER_C.sky, 0.5);
    g.fillRect(BASIN[0], level, BASIN[1] - BASIN[0], 1.2);
  }
  // The gate's frame on the dam's end: two posts, a crossbeam, the gate's planks while it holds, the pins with their rag tags.
  const x = WEIR.x;
  onPlane(g, vx, -2, () => {
    for (const px of [x - 6, x + 14]) {
      g.fillStyle = rgb(BARK[0]);
      g.fillRect(px - 3, WEIR.top, 7, WATER + 10 - WEIR.top);
      g.fillStyle = rgb(BARK[3], 0.5);
      g.fillRect(px + 1.5, WEIR.top, 1.4, WATER + 10 - WEIR.top);
    }
    g.fillStyle = rgb(BARK[1]);
    g.fillRect(x - 12, WEIR.top - 2, 32, 8);
    if (wr[0] || wr[1]) {
      for (let yy = RY(440); yy < WATER + 8; yy += 9) {
        g.fillStyle = rgb(blend(BARK[1], BARK[2], hash(yy)));
        g.fillRect(x - 4, yy, 18, 8);
      }
    }
    wr.slice(0, 2).forEach((on, i) => {
      if (!on) return;
      const py = WEIR.pins[i];
      g.fillStyle = rgb(BARK[3]);
      g.fillRect(x - 14, py - 2.5, 14, 5);
      g.fillStyle = '#b8322a';
      fillPts(g, '#b8322a', [[x - 12, py], [x - 18, py + 8 + Math.sin(now / 300 + i) * 2], [x - 14, py + 9]]);
    });
    // Water pouring through the open gate.
    if (!wr[0] && !wr[1] && u < 1.2) {
      const a = 1 - smooth(clamp01((wr[2] - DRAIN * 0.8) / (DRAIN * 0.6)));
      g.fillStyle = rgb(WATER_C.foam, 0.8 * a);
      for (let k = 0; k < 5; k++) {
        const fx = x - 2 + k * 4;
        const off = (now / 4 + k * 37) % 40;
        g.fillRect(fx, RY(440) + off * 0.3, 2.4, WATER - RY(440));
      }
      puff(g, '214,236,224', x + 6, WATER, 40, 0.5 * a, 10);
    }
  });
}

// ---------- Live: the logs on their ropes ----------
// Each rope is a little chain (8 links) simulated here every frame, pinned at the bough's lashing and the log's hitch: taut under the
// log's weight, it bows and whips when the log is jerked or held, then straightens. Leaves shake off the bough at each end of a swing,
// spray where a log skims the water, bark chips when it hits.
const ROPES = LOGS.map(() => [null, null]);
const LINKS = 8;
const lastSwing = LOGS.map(() => ({ v: 0, thumps: 0 }));
const bits = [];
// Nov 23, later (Adrian: the ropes should curve with the log's weight, the log stay level as it swings): a rope from (ax, ay) down to the
// log at angle `ang` (radians off straight down) as a curve whose middle is pushed `bow` px across it (+ toward the swing's + side).
function ropeBow(rope, ax, ay, bx, by, ang, bow) {
  const nx = Math.cos(ang);
  const ny = -Math.sin(ang);
  const qx = (ax + bx) / 2 + nx * bow * 2;
  const qy = (ay + by) / 2 + ny * bow * 2;
  rope.p = Array.from({ length: LINKS + 1 }, (_, i) => {
    const t = i / LINKS;
    const u = 1 - t;
    return [u * u * ax + 2 * u * t * qx + t * t * bx, u * u * ay + 2 * u * t * qy + t * t * by];
  });
}
function drawRope(g, rope) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, w] of [['#3a2a18', 3], ['#c8b48a', 1.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    rope.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  // The twist: short dark ticks along it.
  g.strokeStyle = 'rgba(58,42,24,.7)';
  g.lineWidth = 0.8;
  for (let i = 0; i < LINKS; i++) {
    const [ax, ay] = rope.p[i];
    const [bx, by] = rope.p[i + 1];
    for (let t = 0.25; t < 1; t += 0.5) {
      const x = mix(ax, bx, t);
      const y = mix(ay, by, t);
      g.beginPath();
      g.moveTo(x - 1, y - 0.6);
      g.lineTo(x + 1, y + 0.6);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
}
// The bough a rig hangs from: a real limb out of its trunk with a bark collar, moss on top, leaves over it, the lashings at each rope.
const boughSprite = (i) => {
  const d = LOGS[i];
  const far = d.ax + (d.ax - d.tree) * 0.18 + Math.sign(d.ax - d.tree) * 50;
  const lo = Math.min(d.tree, far) - 90;
  const hi = Math.max(d.tree, far) + 90;
  const floorY = d.tree < MIRE_END ? WATER : GREEN_Y;
  // Nov 23, later (Adrian: cropped logs): the picture runs down to the trunk's foot.
  return sprite(`rwbough${i}`, [lo, -200, hi - lo, floorY + 214], (g) => {
    const r = seeded(i * 91 + 5);
    const tx = d.tree;
    // The trunk the bough grows from (up out of the frame), stout, buttressed into the ground or the water.
    trunkBark(g, tx, -200, floorY, 46, r);
    mossOn(g, tx, -200, floorY, 46, r);
    // The limb: thick at the collar, tapering, a slight sag; moss along its top; a bark collar.
    // The limb grows out of the trunk (a bark swelling where it leaves, no cut end) and tapers to a tip with twigs.
    const dir = Math.sign(far - tx);
    const sx = tx + dir * 6;
    const midx = (sx + far) / 2;
    ell(g, rgb(BARK[1]), tx + dir * 20, d.ay - 8, 18, 22);
    ell(g, rgb(BARK[2], 0.6), tx + dir * 24, d.ay - 16, 10, 10);
    g.lineCap = 'round';
    curve(g, rgb(BARK[1]), 22, sx, d.ay - 6, midx, d.ay - 18, far, d.ay - 2);
    curve(g, rgb(BARK[1]), 12, far - dir * 4, d.ay - 2, far + dir * 22, d.ay + 2, far + dir * 44, d.ay - 6);
    curve(g, rgb(BARK[1]), 5, far + dir * 40, d.ay - 5, far + dir * 54, d.ay - 12, far + dir * 66, d.ay - 22);
    curve(g, rgb(BARK[2]), 10, sx, d.ay - 12, midx, d.ay - 24, far, d.ay - 8);
    curve(g, rgb(MOSS[1]), 5, sx + dir * 10, d.ay - 16, midx, d.ay - 28, far - dir * 30, d.ay - 12);
    for (const [u, len] of [[0.35, 26], [0.7, 18], [1.05, 22]]) {
      const bx = mix(sx, far + dir * 44, u);
      curve(g, rgb(BARK[1]), 2.4, bx, d.ay - 12, bx + dir * 8, d.ay - 24, bx + dir * 18, d.ay - 18 - len);
    }
    g.lineCap = 'butt';
    // A stay rope from the limb's end up to a higher branch (the heavy rigs), so you can see what holds it.
    if (d.k !== 'trip') {
      // Tied round the limb at its foot and round the trunk at its top, so both ends hold something.
      const hx = tx + dir * 14;
      const lx = far - dir * 20;
      seg(g, '#3a2a18', 2.4, [[lx, d.ay - 14], [hx, d.ay - 150]]);
      seg(g, '#c8b48a', 1.2, [[lx, d.ay - 14], [hx, d.ay - 150]]);
      for (let k = 0; k < 5; k++) seg(g, k % 2 ? '#c8b48a' : '#8f7a52', 1.6, [[lx - 4, d.ay - 18 + k * 2], [lx + 4, d.ay - 20 + k * 2]]);
      for (let k = 0; k < 5; k++) seg(g, k % 2 ? '#c8b48a' : '#8f7a52', 1.6, [[tx - 22, d.ay - 154 + k * 2.2], [tx + 22, d.ay - 152 + k * 2.2]]);
    }
    // Leaves over it (Nov 23, later: they were flat ovals with light spots, a cartoon cloud): sprays of pointed leaves off the twigs, dark
    // underneath, lit on top toward the sun; a bromeliad on it, a liana.
    for (let k = 0; k < 7; k++) leafCluster(g, mix(sx, far + dir * 30, (k + 0.5) / 7) + (r() - 0.5) * 16, d.ay - 34 - r() * 30, 26 + r() * 12, r);
    bromeliad(g, mix(sx, far, 0.6), d.ay - 20, 14);
    liana(g, mix(sx, far, 0.3), d.ay - 10, 80 + r() * 60, r);
    // Lashings: turns of rope round the limb where each rope hangs.
    const sep = d.w * 0.38;
    for (const ox of [-sep, sep]) {
      const lx = d.ax + ox;
      for (let k = 0; k < 7; k++) seg(g, k % 2 ? '#c8b48a' : '#8f7a52', 1.6, [[lx - 4, d.ay - 12 + k * 2], [lx + 4, d.ay - 14 + k * 2]]);
      curve(g, '#c8b48a', 1, lx + 4, d.ay - 2, lx + 8, d.ay + 4, lx + 7, d.ay + 10);
    }
  });
};
// The log: bark ridges and knots, moss on its top, wet and dark on its underside, the cut ends with rings, an old pale scar; iron staples
// on the ram. Its own sprite, centred.
const logSprite = (i) => {
  const d = LOGS[i];
  return sprite(`rwlog${i}`, [-d.w / 2 - 4, -LOG_H / 2 - 6, d.w + 8, LOG_H + 12], (g) => {
    const r = seeded(i * 37 + 2);
    const w = d.w;
    const h = LOG_H;
    const x0 = -w / 2;
    g.fillStyle = vgrad(g, -h / 2, h / 2, [[0, rgb(BARK[2])], [0.45, rgb(BARK[1])], [1, rgb([30, 26, 20])]]);
    g.beginPath();
    g.moveTo(x0 + 4, -h / 2);
    g.lineTo(-x0 - 4, -h / 2);
    g.quadraticCurveTo(-x0, -h / 2, -x0, 0);
    g.quadraticCurveTo(-x0, h / 2, -x0 - 4, h / 2);
    g.lineTo(x0 + 4, h / 2);
    g.quadraticCurveTo(x0, h / 2, x0, 0);
    g.quadraticCurveTo(x0, -h / 2, x0 + 4, -h / 2);
    g.fill();
    for (let k = 0; k < 9; k++) {
      const yy = -h / 2 + 3 + k * (h - 6) / 8;
      g.strokeStyle = rgb(k < 4 ? BARK[3] : BARK[0], 0.5);
      g.lineWidth = 1;
      g.beginPath();
      for (let x = x0 + 4; x < -x0 - 4; x += 6) g.lineTo(x, yy + Math.sin(x * 0.3 + k) * 0.8);
      g.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const kx = x0 + 12 + r() * (w - 24);
      ell(g, rgb(BARK[0]), kx, -2 + r() * 4, 3.4, 2.4);
      ell(g, rgb(BARK[3], 0.6), kx - 0.6, -2.8 + r() * 4, 1.6, 1);
    }
    ell(g, rgb([180, 150, 110], 0.7), x0 + w * (0.3 + r() * 0.3), 1, 7, 2.4);
    for (let k = 0; k < 6; k++) ell(g, rgb(blend(MOSS[0], MOSS[2], r())), x0 + 8 + r() * (w - 16), -h / 2 + 1, 6 + r() * 6, 2.2);
    // The cut ends: rings.
    for (const ex of [x0 + 2, -x0 - 2]) {
      ell(g, rgb([176, 140, 96]), ex, 0, 3.4, h / 2 - 1);
      for (let q = 1; q < 3; q++) {
        g.strokeStyle = rgb(BARK[2], 0.8);
        g.lineWidth = 0.6;
        g.beginPath();
        g.ellipse(ex, 0, 3.4 * (q / 3), (h / 2 - 1) * (q / 3), 0, 0, TAU);
        g.stroke();
      }
    }
    if (d.k === 'ram') for (const sx of [x0 + 14, -x0 - 14]) {
      g.fillStyle = '#3a3e42';
      g.fillRect(sx - 2, -h / 2 - 1, 4, h + 2);
      g.fillStyle = 'rgba(200,210,220,.4)';
      g.fillRect(sx - 1.5, -h / 2 - 1, 1, h + 2);
    }
  });
};
function emit(x, y, vx, vy, life, c, s, kind = 0) {
  if (bits.length > 220) bits.shift();
  bits.push({ x, y, vx, vy, t: 0, life, c, s, kind, spin: Math.random() * TAU });
}
function drawLogs(g, camp, l, right, now) {
  const lg = camp?.rw?.lg;
  LOGS.forEach((d, i) => {
    const near = Math.min(d.tree, d.ax) - 300 < right && Math.max(d.tree, d.ax) + 300 > l;
    const s = lg?.[i] ?? [Math.round((d.k === 'trip' ? d.back : 0) * 1000), 0, d.k === 'trip' ? 0 : 1, 0, 0, 0, 0];
    const a = s[0] / 1000;
    const v = s[1] / 1e5;
    const cx = d.ax + d.len * Math.sin(a);
    const cy = d.ay + d.len * Math.cos(a);
    const sep = d.w * 0.38;
    // The log hangs level (its two ropes stay parallel). Each rope bows: its middle sags toward hanging straight down (gravity across it,
    // more the further out it's swung) and trails the swing (more the faster).
    const lag = Math.max(-1, Math.min(1, (v * d.len) / 5));
    // Nov 23, third look (Adrian: too curved, it should carry the log's weight): only a hair of bow.
    const bow = -d.len * (0.035 * Math.sin(a) + 0.03 * lag);
    // Events for particles: the turn at each end of a swing, a hit.
    const was = lastSwing[i];
    const speed = Math.abs(v) * d.len;
    if (near && Math.sign(v) !== Math.sign(was.v) && Math.abs(a) > 0.2) {
      for (let k = 0; k < 4; k++) emit(d.ax + (Math.random() - 0.5) * d.w, d.ay - 30, (Math.random() - 0.5) * 0.6, 0.2, 2600, blend(LEAF.leaf, LEAF.lime, Math.random()), 3, 1);
    }
    if (near && s[4] > was.thumps) for (let k = 0; k < 14; k++) emit(s[5], s[6], (Math.random() - 0.5) * 5, -Math.random() * 4, 900, blend(BARK[2], BARK[3], Math.random()), 1.6 + Math.random() * 2, 0);
    if (near && d.tree < MIRE_END && speed > 2 && cy + LOG_H / 2 > WATER - 14) for (let k = 0; k < 2; k++) emit(cx + (Math.random() - 0.5) * d.w, WATER - 2, (Math.random() - 0.5) * 2 + Math.sign(v * Math.cos(a)) * 2, -2 - Math.random() * 3, 700, WATER_C.foam, 1.6, 2);
    lastSwing[i] = { v, thumps: s[4] };
    if (!near) return;
    // The ram hangs from the nest tree's walkable bough (drawBough).
    if (d.k !== 'ram') stamp(g, boughSprite(i));
    // Its shadow on the water or the floor under it, sharper the nearer.
    const under = d.tree < MIRE_END ? WATER : GREEN_Y;
    contact(g, cx, under, d.w * 0.7, clamp01(1 - (under - cy) / 260) * 0.5);
    for (const [k, ox] of [[0, -sep], [1, sep]]) {
      const rope = (ROPES[i][k] ??= {});
      ropeBow(rope, d.ax + ox, d.ay, cx + ox, cy - LOG_H / 2, a, bow);
      drawRope(g, rope);
    }
    g.save();
    g.translate(cx, cy);
    stamp(g, logSprite(i));
    // The hitches round the log.
    for (const ox of [-sep, sep]) for (let k = 0; k < 3; k++) seg(g, '#c8b48a', 1.2, [[ox - 1.5 + k * 1.5, -LOG_H / 2 - 1], [ox - 1.5 + k * 1.5, LOG_H / 2 + 1]]);
    // Ken's net bound round it while it holds (Dec 8, netwrap.js): over and under, gathered and knotted at both ends.
    stampNet(g, `log${i}`, logSprite(i), { mode: 'wrap', cell: 8.5, R: 5, gather: 10, lift: 0.8 }, now, netLife(`log${i}`, !!s[3], now));
    g.restore();
    // The tripwire, until it's tripped: a thin line across the boardwalk at your ankle, a glint, its stake; the held log's tie rope.
    if (d.k === 'trip' && s[2] === 0) {
      const glint = 0.5 + 0.5 * Math.sin(now / 240);
      seg(g, `rgba(230,224,200,${0.45 + glint * 0.4})`, 0.9, [[d.wire, MIRE_Y - 5], [d.wire + 2, MIRE_Y + 3]]);
      seg(g, rgb(BARK[0]), 2, [[d.wire - 1, MIRE_Y - 9], [d.wire - 1, MIRE_Y + 1]]);
      curve(g, '#3a2a18', 2.2, d.wire, MIRE_Y - 7, (d.wire + cx) / 2, (MIRE_Y - 7 + cy) / 2 + 26, cx, cy);
      curve(g, '#c8b48a', 1, d.wire, MIRE_Y - 7, (d.wire + cx) / 2, (MIRE_Y - 7 + cy) / 2 + 26, cx, cy);
    }
  });
}

// ---------- Live: pads, traps, snares, rags, cages, animals, the herd, the hornets ----------
// Nov 23, later (Adrian: the pads couldn't be seen, the water too high over them): a giant lily's pad as a floor is, its top seen from
// above as wide as a block's (about 24 tall at the play line), riding on the water: its shade and a ring of light round it, the upturned
// rim's red-brown outside along the near side, the green inside lit from the right, ribs out from the middle.
// Dec 6, later (Adrian: "redesign those circle looking lilypads, I don't like em, add variations"): no ellipse with an orange rim and a
// white ring any more. Each is a real water lily's leaf: a wobbling outline of its own, the slit cut in to the stem, a thin wet edge that
// shows the leaf's thickness on the near side, veins curving out from the stem, soft mottling, a lit edge on the sun side; its own green
// (emerald, olive, blue-green, bronze); young leaves beside some; on each one thing: a bloom, a frog, a torn and browned edge, a bud, a
// fallen leaf. Broken ripples, not a ring. The floor's width is the same. Mine, unseen.
const PAD_HUE = [[[34, 86, 46], [96, 156, 76]], [[66, 90, 36], [138, 156, 66]], [[30, 80, 62], [84, 146, 104]], [[78, 84, 40], [158, 146, 74]]];
const PAD_V = [
  { hue: 0, sq: 1, notch: 0.6, slit: 0.26, wob: 2.6, ph: 0.3, extra: 'flower', kids: [[-36, 3, 10, 2.2]] },
  { hue: 1, sq: 0.9, notch: 2.4, slit: 0.2, wob: 4, ph: 1.7, extra: 'frog', kids: [[33, -3, 8, 4.4], [41, 4, 5, 0.8]] },
  { hue: 2, sq: 1.08, notch: 4.3, slit: 0.32, wob: 1.8, ph: 2.9, extra: 'torn', kids: [] },
  { hue: 3, sq: 0.96, notch: 5.5, slit: 0.18, wob: 3.4, ph: 4.1, extra: 'bud', kids: [[-37, -2, 7, 5.6]] },
  { hue: 1, sq: 1.02, notch: 1.3, slit: 0.28, wob: 3, ph: 5.2, extra: 'leaf', kids: [[35, 3, 9, 3.1]] },
];
// The leaf's outline, w by h, its slit at `notch` (radians) `slit` wide, its edge wobbling by `wob`.
function padPath(g, x, y, w, h, notch, slit, wob, ph) {
  const n = 40;
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const t = notch + slit / 2 + (i / n) * (TAU - slit);
    const k = 1 + (wob / w) * (Math.sin(t * 3 + ph) * 0.6 + Math.sin(t * 5 + ph * 2.3) * 0.4);
    const px = x + Math.cos(t) * w * k;
    const py = y + Math.sin(t) * h * k;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.lineTo(x + Math.cos(notch) * w * 0.06, y + Math.sin(notch) * h * 0.06);
  g.closePath();
}
function lilyLeaf(g, x, y, w, h, V, hue, kid) {
  const [dk, lt] = PAD_HUE[hue];
  const path = (dx = 0, dy = 0, k = 1) => padPath(g, x + dx, y + dy, w * k, h * k, V.notch, V.slit, V.wob * k, V.ph);
  // The wet edge round it, then the leaf's thickness on the near side, then its top.
  path(0, 1.2, 1.05);
  g.fillStyle = 'rgba(6,18,16,.55)';
  g.fill();
  path(0, 1.6);
  g.fillStyle = rgb(blend(dk, [16, 26, 14], 0.45));
  g.fill();
  path();
  const f = g.createLinearGradient(x - w, y - h, x + w, y + h);
  f.addColorStop(0, rgb(blend(dk, lt, 0.25)));
  f.addColorStop(0.55, rgb(blend(dk, lt, 0.62)));
  f.addColorStop(1, rgb(blend(dk, lt, 0.4)));
  g.fillStyle = f;
  g.fill();
  g.save();
  path();
  g.clip();
  // Soft mottling, a lit patch, the veins curving out from the stem.
  const r = seeded(Math.round(w * 13 + V.ph * 100));
  for (let k = 0; k < 5; k++) ell(g, rgb(dk, 0.16), x + (r() - 0.5) * w * 1.4, y + (r() - 0.5) * h * 1.4, w * (0.15 + r() * 0.2), h * (0.2 + r() * 0.2));
  ell(g, rgb(lt, 0.22), x + w * 0.28, y - h * 0.25, w * 0.36, h * 0.3);
  const veins = kid ? 7 : 13;
  for (let k = 0; k < veins; k++) {
    const t = V.notch + V.slit / 2 + ((k + 0.5) / veins) * (TAU - V.slit);
    const ex = x + Math.cos(t) * w * 0.94;
    const ey = y + Math.sin(t) * h * 0.94;
    g.strokeStyle = rgb(blend(lt, [230, 240, 190], 0.4), kid ? 0.25 : 0.34);
    g.lineWidth = kid ? 0.5 : 0.75;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(t + 0.25) * w * 0.5, y + Math.sin(t + 0.25) * h * 0.5, ex, ey);
    g.stroke();
  }
  g.restore();
  // The sun's edge (right and far), the shade's (left and near), the slit's two cut edges.
  path();
  g.save();
  g.clip();
  path(-1.2, 1, 1);
  g.strokeStyle = rgb(blend(lt, [240, 246, 200], 0.4), 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  for (const s of [-1, 1]) {
    const t = V.notch + (s * V.slit) / 2;
    seg(g, rgb(blend(dk, [10, 20, 12], 0.5), 0.8), 0.7, [[x, y], [x + Math.cos(t) * w, y + Math.sin(t) * h]]);
  }
}
const padSprite = (i) =>
  sprite(`rwpad${i}`, [-60, -24, 120, 46], (g) => {
    const V = PAD_V[i % PAD_V.length];
    const w = (PADS[i].w / 2 + 13) * (V.sq > 1 ? 1.03 : 1);
    const h = 10 * V.sq;
    ell(g, 'rgba(4,14,12,.3)', 1.5, 2.6, w + 2, h + 1.6);
    // Broken ripples round it.
    g.strokeStyle = 'rgba(214,236,224,.28)';
    g.lineWidth = 0.9;
    for (const [a0, a1, k] of [[-0.4, 0.9, 1.16], [2.2, 3.1, 1.2], [3.9, 4.6, 1.3]]) {
      g.beginPath();
      g.ellipse(0, 2, w * k, h * k, 0, a0, a1);
      g.stroke();
    }
    for (const [dx, dy, kw, ph] of V.kids) lilyLeaf(g, dx, dy, kw, kw * 0.32, { ...V, notch: ph, ph, slit: 0.3, wob: 1 }, (V.hue + 2) % 4, true);
    lilyLeaf(g, 0, 0, w, h, V, V.hue, false);
    if (V.extra === 'flower') {
      // A bloom standing up off the leaf: outer petals out and cream, inner ones up and pink at their tips, a gold heart.
      const fx = -w * 0.38;
      const fy = -2;
      seg(g, 'rgba(6,18,16,.35)', 4, [[fx - 6, fy + 3], [fx + 8, fy + 3]]);
      for (const [n, len, lift, c, tip] of [[8, 10, 3, '#efe6d6', '#f2e8da'], [6, 8, 7, '#f6eee2', '#e8b8b0'], [5, 5, 9, '#fbf4ea', '#dc9a94']]) {
        for (let q = 0; q < n; q++) {
          const t = (q / n) * TAU + len;
          const px = fx + Math.cos(t) * len;
          const py = fy - lift + Math.sin(t) * len * 0.3;
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(fx - 1.4, fy);
          g.quadraticCurveTo(fx + (px - fx) * 0.5 - 2, py, px, py - 1);
          g.quadraticCurveTo(fx + (px - fx) * 0.5 + 2, py + 1, fx + 1.4, fy);
          g.fill();
          ell(g, tip, px, py - 0.6, 1.1, 0.8);
        }
      }
      ell(g, '#e0a83a', fx, fy - 7, 2.4, 1.4);
      ell(g, '#f4d070', fx - 0.5, fy - 7.4, 1.1, 0.6);
    } else if (V.extra === 'frog') {
      // A little frog sitting on the far side of it, facing you a little.
      const fx = w * 0.3;
      const fy = -3;
      ell(g, 'rgba(6,18,16,.4)', fx, fy + 2.4, 6.5, 1.8);
      inked(g, '#4e8a3c', () => g.ellipse(fx, fy - 1, 5, 3.2, -0.2, 0, TAU), 1);
      inked(g, '#5c9a44', () => g.ellipse(fx - 4, fy - 2.4, 3.2, 2.4, 0, 0, TAU), 1);
      for (const ex of [-5.6, -3]) {
        inked(g, '#5c9a44', () => g.arc(fx + ex, fy - 4.4, 1.4, 0, TAU), 0.8);
        ell(g, '#d8b840', fx + ex, fy - 4.6, 0.9, 0.9);
        ell(g, INKC, fx + ex, fy - 4.6, 0.8, 0.35);
      }
      inked(g, '#467e36', () => g.ellipse(fx + 3, fy + 1, 3.4, 1.6, 0.3, 0, TAU), 0.8);
      ell(g, 'rgba(220,240,200,.35)', fx + 0.5, fy - 3, 2.4, 0.8);
      ell(g, '#d8d0a0', fx - 4.6, fy - 0.8, 1.8, 0.7);
    } else if (V.extra === 'torn') {
      // A tear into the edge, browned and curling either side of it.
      const t = V.notch + Math.PI * 0.85;
      const ex = Math.cos(t) * w;
      const ey = Math.sin(t) * h;
      fillPts(g, 'rgba(10,30,28,1)', [[ex * 1.05 - 3, ey * 1.05], [ex * 0.72, ey * 0.7], [ex * 1.05 + 4, ey * 1.05 + 1]]);
      g.strokeStyle = 'rgba(150,104,50,.8)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(0, 0, w * 0.95, h * 0.92, 0, t - 0.7, t + 0.6);
      g.stroke();
      ell(g, 'rgba(214,236,236,.7)', w * 0.15, -1.5, 2, 1);
      ell(g, 'rgba(214,236,236,.55)', -w * 0.2, 2, 1.4, 0.7);
    } else if (V.extra === 'bud') {
      // A bud up on its stem out of the water beside it, closed, pink-cream.
      const bx = w * 0.55;
      seg(g, '#4a6a30', 1, [[bx, h * 0.2], [bx + 1, -10]]);
      inked(g, '#e2c4b0', () => {
        g.moveTo(bx - 2.6, -9.6);
        g.quadraticCurveTo(bx - 1.6, -16, bx + 1.2, -19);
        g.quadraticCurveTo(bx + 3.8, -15, bx + 3.4, -9.6);
        g.closePath();
      }, 0.8);
      seg(g, 'rgba(200,110,110,.7)', 0.8, [[bx + 0.6, -10], [bx + 1.1, -18]]);
      fillPts(g, '#5a7a36', [[bx - 2.8, -9.6], [bx + 0.4, -12], [bx + 3.6, -9.6], [bx + 0.4, -8.6]]);
    } else if (V.extra === 'leaf') {
      // A fallen leaf, curled and browned, and a bead of water.
      const lx = -w * 0.25;
      inked(g, '#b07e3e', () => {
        g.moveTo(lx - 7, -3.4);
        g.quadraticCurveTo(lx - 1, -6.4, lx + 7, -0.6);
        g.quadraticCurveTo(lx, 0.8, lx - 7, -3.4);
      }, 0.7);
      seg(g, 'rgba(90,56,24,.8)', 0.6, [[lx - 9, -4.2], [lx + 6, -1]]);
      ell(g, 'rgba(214,236,236,.7)', w * 0.25, 1, 1.8, 0.9);
    }
  });
// Emman's trap: one design everywhere now (trap.js, fx.js `trapSprite`).
function drawSnare(g, x, y, sprung, now) {
  const sway = Math.sin(now / 900 + x) * 2;
  if (!sprung) {
    // A sapling bent over the path, held down by a peg, the noose open on the ground.
    curve(g, rgb([90, 110, 50]), 3, x - 34, y, x - 36, y - 64, x + 6, y - 58 + sway * 0.3);
    seg(g, '#c8b48a', 1, [[x + 6, y - 58], [x + 4, y - 4]]);
    g.strokeStyle = '#c8b48a';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x + 4, y - 2, 11, 3.4, 0, 0, TAU);
    g.stroke();
    seg(g, rgb(BARK[0]), 2, [[x + 14, y], [x + 16, y - 8]]);
    for (let k = 0; k < 5; k++) ell(g, rgb(LEAF.lite), x - 34 + k * 7, y - 62 + Math.abs(k - 2) * 2, 4, 2, 0.4);
  } else {
    seg(g, rgb([90, 110, 50]), 3, [[x - 34, y], [x - 30 + sway, y - 110]]);
    seg(g, '#c8b48a', 1, [[x - 30 + sway, y - 110], [x - 28 + sway * 1.4, y - 70]]);
    g.strokeStyle = '#c8b48a';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x - 28 + sway * 1.4, y - 66, 3, 5, 0, 0, TAU);
    g.stroke();
  }
}
function drawRag(g, x, y, knots, now) {
  const sway = Math.sin(now / 600 + x) * 1.5;
  g.fillStyle = rgb(BARK[0]);
  g.fillRect(x - 2.5, y - 56, 5, 56);
  g.fillStyle = rgb(BARK[2], 0.6);
  g.fillRect(x + 0.5, y - 56, 1.2, 56);
  fillPts(g, '#4f8a3a', [[x + 2, y - 48], [x + 16 + sway, y - 44], [x + 14 + sway, y - 38], [x + 2, y - 40]]);
  for (let k = 0; k < knots; k++) ell(g, '#2f5a26', x + 5 + k * 3.4, y - 44, 1.6, 2.4);
}
function drawCage(g, x, y, k, now) {
  // A cage of lashed poles, a live animal inside: a macaw (red and gold), an otter pup, an ocelot kitten.
  const w = 34;
  const h = 30;
  contact(g, x, y, w * 0.7);
  g.fillStyle = rgb([40, 30, 20], 0.5);
  g.fillRect(x - w / 2, y - h, w, h);
  const bob = Math.sin(now / 400 + x) * 1.2;
  if (k === 'macaw') {
    ell(g, '#c8402e', x, y - 13 + bob, 6, 8);
    ell(g, '#c8402e', x - 1, y - 22 + bob, 4.4, 4.4);
    fillPts(g, '#e0a83a', [[x + 2, y - 14 + bob], [x + 8, y - 6], [x + 3, y - 6]]);
    fillPts(g, '#3a6ab0', [[x - 3, y - 8 + bob], [x - 1, y + 2], [x - 6, y - 2]]);
    ell(g, '#efe6d2', x - 3, y - 23 + bob, 1.8, 1.6);
    fillPts(g, '#222', [[x - 4, y - 21 + bob], [x - 8, y - 19 + bob], [x - 4, y - 18 + bob]]);
  } else if (k === 'otter') {
    ell(g, '#5a4030', x, y - 7, 10, 6);
    ell(g, '#6a4c38', x - 8, y - 11 + bob, 5, 4.4);
    ell(g, '#c8b090', x - 9, y - 9 + bob, 2.4, 1.6);
    ell(g, '#111', x - 10, y - 13 + bob, 0.9, 0.9);
  } else {
    ell(g, '#c8902e', x, y - 8, 10, 6);
    ell(g, '#c8902e', x - 9, y - 12 + bob, 5, 4.6);
    for (let q = 0; q < 6; q++) ell(g, '#3a2410', x - 6 + q * 3, y - 9 + (q % 2) * 2, 1, 1);
    fillPts(g, '#c8902e', [[x - 12, y - 16 + bob], [x - 11, y - 20 + bob], [x - 9, y - 16 + bob]]);
    ell(g, '#111', x - 11, y - 13 + bob, 0.9, 0.9);
  }
  for (let px = x - w / 2; px <= x + w / 2; px += 5.6) {
    g.fillStyle = rgb([150, 136, 90]);
    g.fillRect(px - 1, y - h - 2, 2.2, h + 2);
  }
  for (const yy of [y - h, y - h / 2, y - 1]) {
    g.fillStyle = rgb([120, 104, 64]);
    g.fillRect(x - w / 2 - 2, yy - 1.5, w + 4, 3);
  }
}
function drawBearCage(g, x, y) {
  // Emman's bear cage on its cart, door bent outward, the straw kicked out, prints going on ahead.
  contact(g, x, y, 60);
  for (const wx of [x - 30, x + 30]) {
    ell(g, rgb(BARK[0]), wx, y - 12, 12, 12);
    ell(g, rgb(BARK[2]), wx, y - 12, 9, 9);
    for (let k = 0; k < 6; k++) seg(g, rgb(BARK[0]), 1.2, [[wx, y - 12], [wx + Math.cos(k) * 9, y - 12 + Math.sin(k) * 9]]);
  }
  g.fillStyle = rgb(BARK[1]);
  g.fillRect(x - 52, y - 26, 104, 7);
  for (let px = x - 48; px <= x + 40; px += 8) {
    g.fillStyle = '#5a5e62';
    g.fillRect(px - 1.2, y - 80, 2.6, 56);
  }
  g.fillStyle = '#3a3e42';
  g.fillRect(x - 50, y - 82, 92, 4);
  g.fillRect(x - 50, y - 52, 92, 3);
  // The door wrenched out on its hinge, bars bent.
  seg(g, '#5a5e62', 2.6, [[x + 44, y - 80], [x + 70, y - 70], [x + 74, y - 28], [x + 46, y - 26]]);
  for (let k = 0; k < 3; k++) curve(g, '#5a5e62', 2, x + 52 + k * 7, y - 76, x + 60 + k * 6, y - 50, x + 52 + k * 7, y - 28);
  for (let k = 0; k < 10; k++) seg(g, '#c8a860', 1, [[x + 50 + Math.random() * 30, y - 2], [x + 52 + Math.random() * 30, y - 4]]);
  for (let k = 0; k < 4; k++) {
    const px = x + 92 + k * 30;
    ell(g, rgb([30, 22, 14], 0.7), px, y + 0.5, 6, 1.6);
    for (let t = 0; t < 4; t++) ell(g, rgb([30, 22, 14], 0.7), px - 4 + t * 2.6, y - 1.4, 1, 0.8);
  }
}

// The animals, in the heroes' ink style (outlined, flat fills, one lit side). Facing `f`, at their feet.
const INKC = '#0b0a0a';
function inked(g, fill, draw, w = 1.6) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INKC;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const boarSprite = (k, frame) =>
  sprite(`rwboar${k}${frame}`, [-30, -34, 60, 38], (g) => {
    const pig = k === 'pig';
    const s = pig ? 0.78 : 1;
    g.scale(s, s);
    const legs = [[-12, 0], [-6, 0], [8, 0], [14, 0]];
    legs.forEach(([lx], i) => {
      const sw = Math.sin(frame * 1.6 + i * 1.7) * 5;
      inked(g, '#2a2420', () => g.rect(lx + sw * (i % 2 ? 1 : -1) * 0.4 - 1.6, -10, 3.4, 10), 1.2);
    });
    inked(g, pig ? '#5a5048' : '#4a3a30', () => g.ellipse(0, -15, 19, 10, 0, 0, TAU));
    // Bristles along the spine, a lighter flank.
    ell(g, pig ? '#7a6e62' : '#6a5444', 3, -12, 12, 4);
    for (let q = 0; q < 8; q++) seg(g, INKC, 1, [[-14 + q * 4, -24 + Math.abs(q - 4) * 0.6], [-13 + q * 4, -28 + Math.abs(q - 4) * 0.6]]);
    if (pig) ell(g, '#d8d0c0', 10, -20, 2, 7, 0.3);
    // The head and snout, a tusk, an eye.
    inked(g, pig ? '#5a5048' : '#4a3a30', () => {
      g.moveTo(-14, -22);
      g.lineTo(-28, -12);
      g.lineTo(-28, -7);
      g.lineTo(-14, -8);
      g.closePath();
    });
    inked(g, '#c8a898', () => g.ellipse(-28, -9.5, 2.4, 3, 0, 0, TAU), 1);
    if (!pig) inked(g, '#efe6d2', () => {
      g.moveTo(-23, -9);
      g.quadraticCurveTo(-26, -15, -22, -16);
      g.lineTo(-21, -10);
      g.closePath();
    }, 1);
    ell(g, INKC, -18, -17, 1.4, 1.4);
    inked(g, pig ? '#5a5048' : '#4a3a30', () => g.ellipse(-12, -24, 3, 4.6, -0.4, 0, TAU), 1.2);
  });
const caimanSprite = (open) =>
  sprite(`rwcaiman${open}`, [-62, -22, 124, 26], (g) => {
    // Low and long: the tail tapering away, armoured scutes down its back, splayed legs, the jaws (open on a lunge), a gold eye.
    for (const lx of [-20, 14]) inked(g, '#3a4828', () => g.ellipse(lx, -1, 7, 3, -0.4, 0, TAU), 1.2);
    inked(g, '#4a5a34', () => {
      g.moveTo(60, -3);
      g.quadraticCurveTo(30, -12, 0, -11);
      g.lineTo(-30, -10);
      g.lineTo(-56, open ? -14 : -7);
      g.lineTo(-58, open ? -10 : -5);
      g.lineTo(-30, -4);
      g.quadraticCurveTo(10, 0, 60, -1);
      g.closePath();
    });
    if (open) inked(g, '#4a5a34', () => {
      g.moveTo(-30, -4);
      g.lineTo(-58, 2);
      g.lineTo(-56, 4);
      g.lineTo(-28, -1);
      g.closePath();
    });
    if (open) for (let k = 0; k < 6; k++) fillPts(g, '#efe6d2', [[-34 - k * 4, -8], [-36 - k * 4, -5], [-32 - k * 4, -8]]);
    for (let k = 0; k < 14; k++) fillPts(g, '#2f3a22', [[-20 + k * 5, -10 + Math.abs(k - 5) * 0.2], [-18 + k * 5, -14 + Math.abs(k - 5) * 0.2], [-16 + k * 5, -10]]);
    ell(g, '#6a7a4a', -6, -6, 22, 2);
    inked(g, '#e0a83a', () => g.ellipse(-36, -11, 2.4, 1.8, 0, 0, TAU), 1);
    seg(g, INKC, 1, [[-36, -12.6], [-36, -9.4]]);
  });
const jaguarSprite = (pose, frame) =>
  sprite(`rwjag${pose}${frame}`, [-40, -36, 80, 40], (g) => {
    const gold = '#c8902e';
    const lie = pose === 'lie';
    const by = lie ? -6 : -14;
    if (!lie) [[-12, 0], [-6, 0], [10, 0], [16, 0]].forEach(([lx], i) => {
      const sw = pose === 'run' ? Math.sin(frame * 1.5 + i * 1.6) * 6 : 0;
      inked(g, gold, () => g.rect(lx + sw * 0.5 - 2, by + 4, 4.2, -by - 4), 1.2);
    });
    inked(g, gold, () => g.ellipse(0, by, 22, lie ? 6 : 8, 0, 0, TAU));
    // Tail.
    g.lineCap = 'round';
    curve(g, INKC, 5, 20, by - 2, 34, by - 10 + (lie ? 14 : 0), 36, by + 6 + (lie ? 8 : 0));
    curve(g, gold, 3, 20, by - 2, 34, by - 10 + (lie ? 14 : 0), 36, by + 6 + (lie ? 8 : 0));
    g.lineCap = 'butt';
    // Rosettes.
    for (let q = 0; q < 9; q++) {
      const rx = -16 + q * 4.2;
      const ry = by - 3 + (q % 3) * 2.4;
      g.strokeStyle = '#3a2410';
      g.lineWidth = 1.1;
      g.beginPath();
      g.arc(rx, ry, 1.6, 0.4, TAU - 0.4);
      g.stroke();
    }
    ell(g, '#efe0b8', -2, by + 4, 12, 2.4);
    // Head, ears, eye.
    const hx = -24;
    const hy = by - (lie ? 2 : 6);
    inked(g, gold, () => g.ellipse(hx, hy, 8, 7, 0, 0, TAU));
    for (const ex of [hx - 3, hx + 4]) inked(g, gold, () => g.ellipse(ex, hy - 6.5, 2.4, 2.8, 0, 0, TAU), 1);
    ell(g, '#efe0b8', hx - 4, hy + 3, 3.4, 2.4);
    ell(g, INKC, hx - 3, hy - 1.5, 1.2, 1.4);
    for (let q = 0; q < 3; q++) ell(g, '#3a2410', hx + 2 + q * 2, hy - 3 + q, 0.8, 0.8);
  });
// The jaguar's limb out of the nest tree's trunk, leaves over it. Baked.
const jagBough = () =>
  sprite('rwjagbough', [-160, -60, 260, 80], (g) => {
    g.lineCap = 'round';
    curve(g, rgb(BARK[1]), 14, -140, 10, -20, -4, 80, 6);
    curve(g, rgb(BARK[2]), 5, -130, 4, -20, -9, 70, 1);
    curve(g, rgb(MOSS[1]), 4, -120, 2, -20, -10, 60, 0);
    curve(g, rgb(BARK[1]), 4, -136, 8, -150, 0, -156, -12);
    g.lineCap = 'butt';
    const lr = seeded(5521);
    for (let k = 0; k < 5; k++) leafCluster(g, -120 + k * 34, -18 - hash(k * 3) * 12, 22, lr);
  });
function drawBeasts(g, camp, l, right, now) {
  const bs = camp?.rw?.bs;
  BEASTS.forEach((d, i) => {
    const s = bs?.[i] ?? [d.x, d.bough ?? d.y, d.f, d.drained ? ST.gone : d.bough ? ST.bough : ST.idle, 0, 0];
    const [x, y, f, st] = s;
    if (st === ST.gone || x < l - 120 || x > right + 120) return;
    const frame = Math.floor(Math.abs(x) / 9) % 8;
    if (st !== ST.fall && st !== ST.drop && st !== ST.bough) contact(g, x, y, (d.k === 'bear' ? 44 : d.k === 'caiman' ? 56 : 24) * (d.s ?? 1), 0.45);
    g.save();
    g.translate(x, y);
    // Emman's bear faces right as drawn; the others face left.
    g.scale((d.k === 'bear' ? f || 1 : -(f || 1)) * (d.s ?? 1), d.s ?? 1);
    // Ken's net over it (Dec 8, netwrap.js): it strains under the mesh, a shudder and a heave, the net drawn on its own outline.
    const netted = st === ST.netted;
    const life = netLife(`beast${i}`, netted, now);
    if (netted) {
      const w = Math.sin(now / 90 + i * 2) * Math.max(0, Math.sin(now / 420 + i));
      g.translate(w * 1.1, 0);
      g.rotate(w * 0.022);
    }
    const held = d.k === 'bear' ? bearSprite('g0', false, d.look) : d.k === 'boar' ? boarSprite('boar', 0) : d.k === 'jaguar' ? jaguarSprite('stand', 0) : null;
    if (netted && held) stamp(g, held);
    else if (d.k === 'bear') {
      const k = st === ST.rear ? (s[5] % 18 < 9 ? 'r2' : 'r3') : st === ST.fall ? 'air' : st === ST.stun ? 'skid' : st === ST.charge ? `g${frame}` : 'g0';
      stamp(g, bearSprite(k, false, d.look));
    } else if (d.k === 'boar') stamp(g, boarSprite('boar', st === ST.charge ? frame : 0));
    else if (d.k === 'caiman') {
      if (st === ST.sink) g.globalAlpha = 0.5;
      stamp(g, caimanSprite(st === ST.snap));
    } else if (d.k === 'jaguar') {
      if (st === ST.bough) {
        // Its bough first (under it), from the trunk behind.
        g.restore();
        g.save();
        stamp(g, jagBough(), x, y);
        g.translate(x, y + 2);
        g.scale(-(f || 1), 1);
        const tail = Math.sin(now / 500) * 0.1;
        g.rotate(tail * 0.2);
        stamp(g, jaguarSprite('lie', 0));
      } else stamp(g, jaguarSprite(st === ST.charge || st === ST.flee ? 'run' : 'stand', frame));
    }
    if (held && st !== ST.bough) stampNet(g, `beast-${d.k}${d.look ?? ''}`, held, { mode: 'drape', cell: d.k === 'bear' ? 12 : 9.5, R: d.k === 'bear' ? 7 : 6, cap: 4, ground: 1, lift: 0.6 }, now, life);
    g.restore();
  });
  // The herd.
  const hd = camp?.rw?.hd;
  if (hd) for (let i = 1; i + 1 < hd.length; i += 2) {
    const [x, y] = [hd[i], hd[i + 1]];
    if (x < l - 60 || x > right + 60) continue;
    contact(g, x, y, 18, 0.4);
    if (Math.random() < 0.4) emit(x + 14, y - 2, 1 + Math.random(), -Math.random() * 1.5, 500, [120, 96, 60], 2, 3);
    g.save();
    g.translate(x, y);
    stamp(g, boarSprite('pig', Math.floor(now / 60 + i) % 8));
    g.restore();
  }
  // A few hornets about the nest (only to look at, Nov 23, third look).
  if (NEST.x > l - 80 && NEST.x < right + 80) for (let k = 0; k < 5; k++) {
    const a = now / 300 + k * 1.6;
    ell(g, '#1a1612', NEST.x + Math.cos(a) * 20, NEST.y + Math.sin(a * 1.3) * 14, 1.2, 1.2);
  }
}

// Particles: leaves flutter, bark chips spin and drop, spray falls back, dust drifts. Drawn after the logs.
function drawBits(g, now, dt) {
  for (const b of bits) {
    b.t += dt;
    if (b.kind === 1) {
      b.vx = Math.sin(b.t / 300 + b.spin) * 0.6;
      b.vy = Math.min(b.vy + 0.004 * dt, 0.5);
    } else if (b.kind === 3) b.vy -= 0.0006 * dt;
    else b.vy += 0.012 * dt;
    b.x += b.vx * dt * 0.06;
    b.y += b.vy * dt * 0.06;
    const a = 1 - b.t / b.life;
    if (a <= 0) continue;
    g.globalAlpha = Math.min(1, a * 1.6) * (b.kind === 3 ? 0.4 : 1);
    if (b.kind === 1) ell(g, rgb(b.c), b.x, b.y, b.s, b.s * 0.45, b.t / 200 + b.spin);
    else if (b.kind === 2) ell(g, rgb(b.c), b.x, b.y, b.s, b.s);
    else if (b.kind === 3) ell(g, rgb(b.c), b.x, b.y, b.s * 2, b.s * 1.4);
    else {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.t / 80 + b.spin);
      g.fillStyle = rgb(b.c);
      g.fillRect(-b.s, -b.s * 0.4, b.s * 2, b.s * 0.8);
      g.restore();
    }
  }
  g.globalAlpha = 1;
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t > bits[i].life) bits.splice(i, 1);
}

// The near water (Nov 23, Adrian: "especially that water"; it had been a see-through dark sheet, and Ken's Rise's river band was drawn
// over the whole road by mistake). Black-water swamp, still: an opaque surface lit by the canopy at the line and dark below; everything
// drawn above the line so far (banks, hedge, trunks, the lodge) mirrored into it, laid in slices that sway and fade with depth; duckweed
// drifts, fallen leaves and small pads floating on it; foam lapping where it meets each bank. Mine, unseen.
const NEAR_H = 170;
const nearFill = (rise) =>
  sprite(`rwnearfill${rise}`, [0, 0, 4, NEAR_H], (g) => {
    g.fillStyle = vgrad(g, 0, NEAR_H, rise
      ? [[0, 'rgba(78,112,116,.96)'], [0.12, 'rgba(44,71,76,.97)'], [0.6, 'rgba(14,28,32,.99)'], [1, 'rgb(8,16,20)']]
      : [[0, 'rgba(84,118,84,.95)'], [0.1, 'rgba(40,74,58,.96)'], [0.45, 'rgba(16,40,32,.98)'], [1, 'rgb(6,18,14)']]);
    g.fillRect(0, 0, 4, NEAR_H);
  });
// Dec 5 (Adrian: the river by the fall changed as you walked, "make sure it's one only, like Area 6's fight water"): Ken's river over the
// Rise is always the fight's water (kenrise.js `drawRiseOver`: its colours over 150 from the line), never the Mire's, no duckweed.
const RISE_FILL_H = 150;
const riseFill = () =>
  sprite('rwrisefill', [0, 0, 4, RISE_FILL_H], (g) => {
    g.fillStyle = vgrad(g, 0, RISE_FILL_H, [[0, '#4e7074'], [0.22, '#2c474c'], [1, '#0c1a1e']]);
    g.fillRect(0, 0, 4, RISE_FILL_H);
  });
// What floats: drifts of duckweed thicker toward the banks, fallen leaves, small pads with their notch, a flower now and then. Bigger and
// further apart lower down (nearer you). Tiled along the water.
const FLOAT_W = 1200;
const floatSprite = () =>
  sprite('rwfloat', [0, 0, FLOAT_W, NEAR_H], (g) => {
    const r = seeded(9157);
    const wrap = (fn) => {
      for (const dx of [-FLOAT_W, 0, FLOAT_W]) fn(dx);
    };
    // Duckweed drifts: long flat clouds of tiny lit specks.
    for (let k = 0; k < 16; k++) {
      const cx = r() * FLOAT_W;
      const cy = 4 + r() * r() * 110;
      const s = 1 + cy / 40;
      const w = 40 + r() * 140;
      const pts0 = [];
      for (let i = 0; i < w * 0.9; i++) {
        const u = (r() - 0.5) * 2;
        pts0.push([cx + u * w * 0.5, cy + (r() - 0.5) * (1 - Math.abs(u)) * 6 * s, r()]);
      }
      wrap((dx) => {
        for (const [x, y, t] of pts0) ell(g, rgb(blend(MOSS[0], MOSS[2], t), 0.85), x + dx, y, 0.9 * s, 0.4 * s);
      });
    }
    // Lily pads (Dec 6, Adrian: "add variations and revamp those lilypads, some small some big"): in clusters, a big pad with smaller ones
    // round it, and strays; each its own size (tiny to wide), green from olive to lime, a notch cut to the middle at its own angle, veins
    // out from the middle, a lit rim on the sun side; some aged brown at the edge, some with a side curled up showing the red underside,
    // some bitten; cream flowers open on a few, buds on others.
    const pad = (x, y, s, dx) => {
      const sq = 0.32;
      const rot = r() * TAU;
      const c = blend(blend(LEAF.dark, LEAF.leaf, r()), [120, 130, 60], r() * 0.35);
      const age = r() < 0.3;
      const curl = r() < 0.22;
      const bite = r() < 0.15;
      const fl = r() < 0.12 ? 1 : r() < 0.1 ? 2 : 0;
      const vein = Math.floor(5 + r() * 4);
      wrap((dx) => {
        const X = x + dx;
        ell(g, 'rgba(2,8,6,.4)', X + 1, y + s * 0.14, s * 1.05, s * sq * 1.1);
        g.fillStyle = rgb(c);
        g.beginPath();
        g.ellipse(X, y, s, s * sq, 0, rot + 0.18, rot + TAU - 0.18);
        g.lineTo(X, y);
        g.fill();
        if (bite) ell(g, 'rgba(16,40,32,1)', X + Math.cos(rot + 2.4) * s * 0.95, y + Math.sin(rot + 2.4) * s * sq * 0.95, s * 0.22, s * sq * 0.3);
        // Veins, out from the middle (skipping the notch).
        g.strokeStyle = rgb(blend(c, LEAF.lime, 0.35), 0.5);
        g.lineWidth = Math.max(0.4, s * 0.04);
        g.beginPath();
        for (let k = 1; k < vein; k++) {
          const t = rot + 0.18 + (k / vein) * (TAU - 0.36);
          g.moveTo(X, y);
          g.lineTo(X + Math.cos(t) * s * 0.85, y + Math.sin(t) * s * sq * 0.85);
        }
        g.stroke();
        if (age) {
          g.strokeStyle = 'rgba(150,104,50,.75)';
          g.lineWidth = Math.max(0.6, s * 0.08);
          g.beginPath();
          g.ellipse(X, y, s * 0.94, s * sq * 0.92, 0, 2.2, 3.6);
          g.stroke();
        }
        // The lit rim, sun side; a dark lip on the other.
        g.strokeStyle = rgb(blend(c, LEAF.lime, 0.6), 0.85);
        g.lineWidth = Math.max(0.5, s * 0.06);
        g.beginPath();
        g.ellipse(X, y, s, s * sq, 0, -0.5, 1.1);
        g.stroke();
        g.strokeStyle = rgb(blend(c, [4, 14, 10], 0.5), 0.6);
        g.beginPath();
        g.ellipse(X, y, s, s * sq, 0, 1.9, 2.9);
        g.stroke();
        if (curl) {
          // One side turned up: the red underside showing as a thin crescent along the far edge.
          g.fillStyle = 'rgba(132,52,40,.85)';
          g.beginPath();
          g.ellipse(X, y - s * sq * 0.15, s * 0.92, s * sq * 0.9, 0, Math.PI * 1.12, Math.PI * 1.7);
          g.ellipse(X, y - s * sq * 0.45, s * 0.86, s * sq * 0.7, 0, Math.PI * 1.7, Math.PI * 1.12, true);
          g.fill();
        }
        if (fl === 1) {
          // An open flower: two rings of pointed cream petals, a gold heart.
          const fx = X + s * 0.15;
          const fy = y - s * 0.15;
          const p = s * 0.38;
          for (const [n, k, col] of [[7, 1, '#e8dcc4'], [6, 0.7, '#f6eee0']]) {
            for (let q = 0; q < n; q++) {
              const t = (q / n) * TAU + k;
              fillPts(g, col, [[fx, fy - p * 0.15], [fx + Math.cos(t) * p * k - 1, fy + Math.sin(t) * p * 0.4 * k - p * 0.35], [fx + Math.cos(t) * p * k * 1.15, fy + Math.sin(t) * p * 0.42 * k - p * 0.1], [fx + Math.cos(t) * p * k + 1, fy + Math.sin(t) * p * 0.4 * k + 0.2]]);
            }
          }
          ell(g, '#e0a83a', fx, fy - p * 0.2, p * 0.22, p * 0.12);
        } else if (fl === 2) {
          // A bud on its stem, closed and pointed, pink-cream.
          const bx = X + s * 1.1;
          seg(g, rgb([60, 80, 40]), 0.8, [[bx, y + 1], [bx + 1, y - s * 0.5]]);
          fillPts(g, '#d8b8a0', [[bx - s * 0.12, y - s * 0.45], [bx + 1, y - s * 0.85], [bx + s * 0.14 + 1, y - s * 0.45]]);
        }
      });
    };
    for (let k = 0; k < 14; k++) {
      const x = r() * FLOAT_W;
      const y = 8 + r() * 118;
      const base = 3 + y / 12;
      const big = r() < 0.35;
      pad(x, y, base * (big ? 1.9 + r() * 0.8 : 1.1 + r() * 0.4), 0);
      for (let q = 0; q < 1 + r() * 4; q++) {
        const a = r() * TAU;
        const d = base * (1.6 + r() * 1.6);
        pad(x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d * 0.3, base * (0.35 + r() * 0.6), 0);
      }
    }
    for (let k = 0; k < 18; k++) {
      const y = 6 + r() * 124;
      pad(r() * FLOAT_W, y, (2.5 + y / 14) * (0.4 + r() * 0.8), 0);
    }
    // Fallen leaves, curled.
    for (let k = 0; k < 40; k++) {
      const x = r() * FLOAT_W;
      const y = 3 + r() * 130;
      const s = 1.4 + y / 30;
      const c = [[132, 92, 44], [160, 120, 56], [110, 76, 40], [90, 104, 46], [178, 140, 66]][Math.floor(r() * 5)];
      const rot = (r() - 0.5) * 0.8;
      wrap((dx) => {
        ell(g, rgb(c), x + dx, y, s, s * 0.32, rot);
        seg(g, rgb(blend(c, [40, 30, 20], 0.5)), 0.5, [[x + dx - s * 0.8, y - rot * s * 0.8], [x + dx + s * 0.8, y + rot * s * 0.8]]);
      });
    }
  });
// The surface in front of the play line starts where the blocks' fronts (z = -DZ) meet it, a little under the line; behind that, between
// the banks, the far water (`waterSprite`) runs back.
const WF = yAt(WATER, -DZ);
function drawNearWater(g, camp, l, right, now) {
  if (l >= MIRE_END) return;
  const a = l - 20;
  const b = Math.min(right + 20, MIRE_END + 30);
  // The basin draws its own water while it drains.
  const u = clamp01((camp?.rw?.wr?.[2] ?? 0) / DRAIN);
  const spans0 = (u > 0 ? [[a, Math.min(b, BASIN[0])], [Math.max(a, BASIN[1]), b]] : [[a, b]]).filter(([p, q]) => q > p);
  const ri = riseW((l + right) / 2);
  // Nov 29: over the Rise the surface is where Ken's fight draws his river (492, not the blocks' front line), so the step out of it is unseen.
  const wf = WF - (WF - WATER) * ri;
  // Nov 30: Ken's river, lifted, as its own band over the Rise down to its near rim (cliffs.js), and on to its fall; the valley's under it.
  const spans = [...(a < RIVER_END ? [[a, Math.min(b, RIVER_END), RISE_WATER, RISE_RIM - RISE_WATER, true]] : []), ...spans0.map(([p, q]) => [p, q, wf, NEAR_H, false])].filter(([p, q]) => q > p);
  const T = g.getTransform();
  const cv = g.canvas;
  const H = 132;
  const n = 9;
  for (const [p, q, wf, nh, rise] of spans) {
    // The band above the line copied first (the surface is about to cover the canvas under it), into one reused canvas.
    const sx0 = Math.max(0, Math.floor(T.a * p + T.e));
    const sx1 = Math.min(cv.width, Math.ceil(T.a * q + T.e));
    // Dec 5: when the band's top runs off the screen, copy what is on it (the reflection used to vanish, the water going flat and dark).
    const sTop0 = Math.round(T.d * (wf - H) + T.f);
    const cut = Math.max(0, -sTop0);
    const sTop = sTop0 + cut;
    const sw = sx1 - sx0;
    const sh = Math.round(T.d * H);
    const snap = sw > 0 && sh - cut > 0 && T.b === 0 && T.c === 0 ? nearSnap(sw, sh) : null;
    if (snap) {
      const s = snap.getContext('2d');
      s.clearRect(0, 0, sw, sh);
      s.drawImage(cv, sx0, sTop, sw, sh - cut, 0, cut, sw, sh - cut);
    }
    if (rise) {
      const rf = riseFill();
      g.drawImage(rf, 0, 0, rf.width, (rf.height * nh) / RISE_FILL_H, p, wf, q - p, nh);
    } else g.drawImage(nearFill(0), p, wf, q - p, nh);
    if (!rise && ri > 0.01) {
      g.globalAlpha = ri;
      g.drawImage(nearFill(1), p, wf, q - p, nh);
      g.globalAlpha = 1;
    }
    // The reflection: mirrored about the line, in slices that sway more and fade the further down they are.
    if (snap) {
      const wx0 = (sx0 - T.e) / T.a;
      const ww = sw / T.a;
      g.save();
      g.beginPath();
      g.rect(p, wf, q - p, nh);
      g.clip();
      g.translate(0, 2 * wf);
      g.scale(1, -1);
      // Ken's river mirrors the way his fight does: a third the size and so smeared, tinted the water's green (kenrise.js `REFL`).
      const [src, k] = rise ? smear(snap, sw, sh) : [snap, 1];
      for (let i = 0; i < n; i++) {
        const d0 = (H * i) / n;
        const d1 = (H * (i + 1)) / n;
        g.globalAlpha = 0.6 * (1 - i / n) ** 1.3;
        // Rows wf - d1 .. wf - d0 of the world, (H - d1) .. (H - d0) in the copy.
        g.drawImage(src, 0, (k * sh * (H - d1)) / H, k * sw, (k * sh * (d1 - d0)) / H, wx0 + Math.sin(now / 560 + i * 1.3) * (0.5 + i * 0.4), wf - d1, ww, d1 - d0 + 0.6);
      }
      g.restore();
      g.globalAlpha = 1;
    }
    // A thin lit skin at the line; then what floats, drifting slowly.
    g.fillStyle = 'rgba(200,226,196,.3)';
    g.fillRect(p, wf - 0.4, q - p, 1.2);
    const f = floatSprite();
    const k = f.width / FLOAT_W;
    // The duckweed comes in off the Rise with the Mire (Ken's river is clear).
    g.globalAlpha = rise ? 0 : 1 - ri;
    const off = (now * 0.004) % FLOAT_W;
    for (let x = Math.floor((p - off) / FLOAT_W) * FLOAT_W + off; x < q; x += FLOAT_W) {
      const c0 = Math.max(p, x);
      const c1 = Math.min(q, x + FLOAT_W);
      if (c1 > c0) g.drawImage(f, (c0 - x) * k, 0, (c1 - c0) * k, f.height, c0, wf + 1, c1 - c0, nh);
    }
    g.globalAlpha = 1;
  }
  // Where it meets each bank's front: a wet dark seam, then foam lapping along it.
  for (const [x0, x1, y] of ROAD_FLOORS) {
    if (x0 >= MIRE_END || x1 < l - 20 || x0 > right + 20 || y >= WATER) continue;
    g.fillStyle = 'rgba(4,10,8,.4)';
    g.fillRect(x0 + 2, wf + 1.5, x1 - x0 - 4, 2);
    for (let x = x0 + 3; x < x1 - 3; x += 6) {
      const w = Math.sin(x / 9 + now / 420) * 0.5 + 0.5;
      ell(g, `rgba(226,240,228,${(0.16 + 0.32 * w).toFixed(3)})`, x, wf + 0.6 + w, 3.5 + w * 3, 0.9);
    }
  }
}
let SNAP = null;
let SMEAR = null;
const smear = (c, w, h) => {
  const W = Math.max(1, Math.round(w / 3));
  const H = Math.max(1, Math.round(h / 3));
  if (!SMEAR || SMEAR.width < W || SMEAR.height < H) SMEAR = canvas(Math.max(W, SMEAR?.width ?? 0), Math.max(H, SMEAR?.height ?? 0));
  const s = SMEAR.getContext('2d');
  s.clearRect(0, 0, W, H);
  s.drawImage(c, 0, 0, w, h, 0, 0, W, H);
  s.globalCompositeOperation = 'source-atop';
  s.fillStyle = 'rgba(30,58,60,.45)';
  s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = 'source-over';
  return [SMEAR, W / w];
};
const nearSnap = (w, h) => {
  if (!SNAP || SNAP.width < w || SNAP.height < h) SNAP = canvas(Math.max(w, SNAP?.width ?? 0), Math.max(h, SNAP?.height ?? 0));
  return SNAP;
};

// Ripples on the water: round your feet while you wade, rings drifting, glints; a fish now and then.
let lastNow = 0;
function drawWater(g, l, right, now, me) {
  if (l > MIRE_END) return;
  const rings = 14 + Math.round(18 * drizzleAt((l + right) / 2));
  for (let k = 0; k < rings; k++) {
    const u = ((now / 7000 + k * 0.137) % 1);
    const x = l + ((k * 173.3 + Math.floor(now / 7000 + k * 0.137) * 311) % (right - l));
    if (x > MIRE_END) continue;
    const y = WF + 4 + (k % 5) * 9;
    g.strokeStyle = `rgba(214,236,224,${(0.35 * (1 - u)).toFixed(3)})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(x, y, 4 + u * 26, 1 + u * 4, 0, 0, TAU);
    g.stroke();
  }
  if (me && me.y > WATER - 2 && me.y < WATER + 14) {
    const u = (now % 900) / 900;
    for (const d of [0, 0.5]) {
      const v = (u + d) % 1;
      g.strokeStyle = `rgba(214,236,224,${(0.55 * (1 - v)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(me.x, WATER + 1, 10 + v * 24, 2 + v * 4, 0, 0, TAU);
      g.stroke();
    }
  }
  for (let k = 0; k < 20; k++) {
    const x = l + ((k * 97.1 + now * 0.004 * (1 + (k % 3))) % (right - l));
    if (x > MIRE_END) continue;
    g.fillStyle = `rgba(240,250,230,${(0.3 + 0.3 * Math.sin(now / 200 + k)).toFixed(3)})`;
    g.fillRect(x, WF + 2 + (k % 7) * 6, 3, 0.8);
  }
}

// The Mire's caiman (Nov 23, third look, Adrian: water kills, so it's only to watch): it cruises the channel by the boardwalk, only its
// eyes, snout and the ridge of its back over the surface, a V of wake behind, turning slowly at each end.
function drawCaiman(g, now) {
  const span = CAIMAN.x1 - CAIMAN.x0;
  const t = (now / 26000) % 2;
  const u = t < 1 ? t : 2 - t;
  const x = CAIMAN.x0 + span * (0.5 - 0.5 * Math.cos(Math.PI * u));
  const f = t < 1 ? 1 : -1;
  const y = WF + 7;
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  // Wake: two lines spreading back from the snout, fading.
  for (let k = 0; k < 6; k++) {
    const d = 10 + k * 14;
    g.strokeStyle = `rgba(214,236,224,${(0.32 * (1 - k / 6)).toFixed(3)})`;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(14 - d, -1 - k * 0.6);
    g.lineTo(6 - d, -0.5);
    g.moveTo(14 - d, 2 + k * 0.9);
    g.lineTo(6 - d, 1.5);
    g.stroke();
  }
  ell(g, 'rgba(4,12,10,.45)', -14, 2, 52, 4);
  // The back's ridge of scutes, low, broken by the surface; the head flat; the eyes and nostrils up.
  for (let k = 0; k < 9; k++) ell(g, rgb(k % 2 ? [52, 60, 38] : [40, 46, 30]), -50 + k * 6.2, -1 - Math.sin(k * 1.3) * 0.6, 2.8, 1.6);
  ell(g, rgb([58, 66, 42]), 12, 0, 13, 2.6);
  ell(g, rgb([40, 46, 30]), 25, 0.2, 5, 1.8);
  for (const ex of [6, 10]) {
    ell(g, rgb([62, 70, 44]), ex, -2.2, 2.4, 2);
    ell(g, '#d8b840', ex + 0.4, -2.6, 1.1, 0.9);
    ell(g, '#120c06', ex + 0.4, -2.6, 0.3, 0.8);
  }
  ell(g, rgb([48, 54, 34]), 28, -1.2, 1.4, 1);
  g.restore();
}
// Dragonflies over the Mire (Dec 6, later, Adrian: "add anything" for life): a few darting low over the water near you, hovering, then a
// quick dash to the next spot; thin bodies, two pairs of glassy wings flickering. Teal and rust, no purple. Mine, unseen.
const DRAGON = ['#3c8a86', '#b0582e', '#5a9a4a', '#c88a2e'];
function drawDragonflies(g, l, right, now) {
  if (l > MIRE_END) return;
  // Each keeps to its own stretch of the Mire (world-fixed), darting about its home.
  for (let k = 0; k * 260 + CLIFF_END + 90 < MIRE_END; k++) {
    const home = CLIFF_END + 90 + k * 260;
    if (home + 120 < l || home - 120 > right) continue;
    const hop = Math.floor(now / 2400 + k * 0.37);
    const u = (now / 2400 + k * 0.37) % 1;
    const at = (h) => [home + (((h * 0.618 + k * 0.29) % 1) - 0.5) * 200, WATER - 26 - ((h * 37 + k * 13) % 50)];
    const [x0, y0] = at(hop);
    const [x1, y1] = at(hop + 1);
    const m = u < 0.75 ? 0 : smooth((u - 0.75) / 0.25);
    const x = mix(x0, x1, m) + Math.sin(now / 240 + k) * 2;
    const y = mix(y0, y1, m) + Math.sin(now / 170 + k * 2) * 1.5;
    if (x > MIRE_END || x < l || x > right) continue;
    const f = x1 > x0 ? 1 : -1;
    const c = DRAGON[k % DRAGON.length];
    const fl = Math.sin(now / 18 + k) * 0.5 + 0.5;
    g.fillStyle = `rgba(220,236,236,${(0.25 + fl * 0.3).toFixed(3)})`;
    for (const [dx, a] of [[-1, -0.5], [1.5, -0.35]]) {
      g.beginPath();
      g.ellipse(x + f * dx, y - 1.5, 5.5, 1.3 + fl, f * a, 0, TAU);
      g.fill();
    }
    seg(g, c, 1.4, [[x - f * 7, y + 0.6], [x + f * 3, y]]);
    ell(g, c, x + f * 4, y - 0.2, 1.6, 1.3);
  }
}
export function drawRootLive(g, road, camp, l, right, now) {
  const me = you;
  const dt = lastNow ? Math.min(60, now - lastNow) : 16;
  lastNow = now;
  const rw = camp?.rw;
  drawNearWater(g, camp, l, right, now);
  drawWater(g, l, right, now, me);
  drawCliffLive(g, l, right, now, camp, me);
  if (CAIMAN.x1 + 80 > l && CAIMAN.x0 - 80 < right) drawCaiman(g, now);
  drawDragonflies(g, l, right, now);
  // Pads.
  PADS.forEach((p, i) => {
    const dy = rw?.pd?.[i] ?? 0;
    if (p.x + p.w + 40 < l || p.x - 40 > right) return;
    if (dy < 0) {
      for (let k = 0; k < 3; k++) ell(g, 'rgba(214,236,224,.5)', p.x + p.w / 2 + (k - 1) * 8, WATER + 2 + Math.sin(now / 200 + k) * 1.5, 2, 1);
      return;
    }
    g.globalAlpha = clamp01(1 - dy / 14);
    stamp(g, padSprite(i), p.x + p.w / 2, p.y + dy);
    g.globalAlpha = 1;
  });
  // Traps and snares.
  const tp = rw?.tp ?? [];
  TRAPS.forEach(([x, y], i) => {
    if (x < l - 40 || x > right + 40) return;
    const spent = !!tp[i];
    stamp(g, trapSprite(spent), x, y + 1);
    if (!spent && me && Math.abs(me.x - x) < 520) {
      const k = 0.5 + 0.5 * Math.sin(now / 160 + x);
      const c = `rgba(255,246,220,${(0.35 + k * 0.6).toFixed(3)})`;
      for (const [gx, gy, s] of [[x - 12, y - 6, 1], [x + 15, y - 2, 0.6]]) {
        ell(g, c, gx, gy, (2.4 + k * 4.2) * s, 0.9 * s);
        ell(g, c, gx, gy, 0.9 * s, (2.4 + k * 4.2) * s);
      }
    }
  });
  SNARES.forEach(([x, y], i) => {
    if (x < l - 80 || x > right + 80) return;
    drawSnare(g, x, y, !!tp[TRAPS.length + i], now);
  });
  for (const [x, y, n] of RAGS) if (x > l - 40 && x < right + 40) drawRag(g, x, y, n, now);
  for (const c of CAGES) if (c.x > l - 60 && c.x < right + 60) drawCage(g, c.x, c.y, c.k, now);
  if (BEAR_CAGE.x > l - 200 && BEAR_CAGE.x < right + 200) drawBearCage(g, BEAR_CAGE.x, BEAR_CAGE.y);
  for (const p of CAMP_PROPS) {
    if (p.k !== 'fire' || p.x + 200 < l || p.x - 200 > right) continue;
    for (let i = 0; i < 8; i++) {
      const a = (((now / 5600 + i / 8) % 1) + 1) % 1;
      puff(g, '120,116,104', p.x - 2 + a * a * 70 + Math.sin(now / 800 + i * 2) * 5, p.y - 40 - a * 240, 8 + a * 36, (1 - a) * 0.3 * Math.min(1, a * 8));
    }
  }
  // The logs are drawn after the road's flags (drawRootLogs), the crocs over everything (drawRootOver), Dec 9, Adrian.
  drawBeasts(g, camp, l, right, now);
  drawBits(g, now, dt);
  // Held in a trap: the jaws shut on your boot, the chain taut.
  if (rw?.hl > 0 && me) {
    stamp(g, trapSprite(true), me.x, me.y + 1);
    if (Math.random() < 0.3) emit(me.x + (Math.random() - 0.5) * 10, me.y - 2, (Math.random() - 0.5) * 1.5, -Math.random(), 500, [120, 96, 60], 1.6, 3);
  }
  void road;
}

// ---------- Light (the War Room's way) ----------
// One low-res light map in world space, multiplied over the world and everyone in it: the dawn's warm at the Rise; under the canopy a
// green-gold shade with sun flecks where light gets through, darker deep in the Green; the climb's mist pale; the Grey Wood cool and
// clear with the sun warm on the right. Under every floor's lip the dark. Then the warm added: the flecks, the lodge's window.
const LIGHT_K = 0.25;
let lightOf = null;
function lightMap() {
  if (lightOf) return lightOf;
  const box = [-300, -200, RW_END + 600, 900];
  const c = canvas(box[2] * LIGHT_K, box[3] * LIGHT_K);
  const g = c.getContext('2d');
  g.scale(LIGHT_K, LIGHT_K);
  g.translate(-box[0], -box[1]);
  const [x0, y0, w, h] = box;
  // Column by column: the ambient for where it is, darker going down.
  for (let x = x0; x < x0 + w; x += 20) {
    const ri = riseW(x);
    const mi = mireW(x);
    const gr = greenW(x);
    const ta = taigaW(x);
    const top = blend(blend(blend([255, 238, 214], [228, 236, 200], mi), [196, 214, 176], gr), [236, 240, 246], ta);
    const low = blend(blend(blend([210, 184, 170], [150, 170, 140], mi), [120, 140, 112], gr), [176, 186, 200], ta);
    void ri;
    g.fillStyle = vgrad(g, y0, y0 + h, [[0, rgb(top)], [(200 - y0) / h, rgb(top)], [(440 - y0) / h, rgb(blend(top, low, 0.5))], [(620 - y0) / h, rgb(low)], [1, rgb(blend(low, [60, 70, 60], 0.5))]]);
    g.fillRect(x, y0, 21, h);
  }
  // Under each floor's lip the ground falls into shade, down to its waterline; the water in front one even shade along the whole Mire.
  // Nov 23, later: these were rects 20 past each end, multiplied, down through the water, so overlaps went twice as dark and the gaps
  // stayed light: hard vertical stripes over the water. Now `darken` (an overlap is no darker) and the map is softened once at the end.
  g.globalCompositeOperation = 'darken';
  for (const [a, b, y, k] of GROUND) {
    if (!SOLID.has(k)) continue;
    const bottom = footOf(a) === FOOT_WET ? WF : 640;
    g.fillStyle = vgrad(g, y + 14, y + 150, [[0, '#ffffff'], [0.25, '#a8b4a0'], [1, '#7c8a78']]);
    g.fillRect(a, y + 14, b - a, bottom - y - 14);
  }
  g.fillStyle = vgrad(g, WF, WF + 160, [[0, '#d0d8c4'], [1, '#8a9884']]);
  g.fillRect(x0, WF, MIRE_END - x0, 400);
  // The camp's pit: dark from just under its lips.
  g.fillStyle = vgrad(g, GREEN_Y - 10, GREEN_Y + 90, [[0, '#d8d8c8'], [1, '#303428']]);
  g.fillRect(HOLE[0] - 20, GREEN_Y - 10, HOLE[1] - HOLE[0] + 40, 400);
  g.globalCompositeOperation = 'multiply';
  // Nov 23, third look (the War Room's way: occlusion where things meet): soft shade under everything built over the ground or the water,
  // the boardwalks, the deck, the lodge's platform, the camp's stand, the high walk, the rings, the bough; and the high walk's shadow
  // falling on the low way under it.
  for (const [a, b, y, k] of [...GROUND.filter(([, , , k]) => THIN_K.has(k)), ...UPPER]) {
    const under = groundAt((a + b) / 2);
    const fy = under >= WATER ? WF : under;
    glow(g, '40,52,60', (a + b) / 2, y + 10, (b - a) * 0.6, 0.45, 12);
    glow(g, '40,52,60', (a + b) / 2, fy, (b - a) * 0.62, Math.max(0.15, 0.5 - (fy - y) / 400), 14);
  }
  glow(g, '30,40,48', LODGE.x + LODGE.w / 2, MIRE_Y + 8, LODGE.w * 0.8, 0.55, 18);
  glow(g, '30,40,48', LODGE.x + LODGE.w / 2, WF, LODGE.w * 0.9, 0.4, 22);
  glow(g, '30,40,48', NEST_TREE.x, GREEN_Y - 4, 110, 0.5, 14);
  glow(g, '30,40,48', KAPOK.x, GREEN_Y - 6, 170, 0.5, 18);
  for (const p of CAMP_PROPS) if (p.k !== 'fire') glow(g, '40,46,40', p.x, p.y - 2, 50, 0.45, 8);
  // The trunks' shadows, leaning left (the sun's on the right), long and soft, under the canopy.
  const r = seeded(6611);
  for (let x = RX(1200); x < RX(5000); x += 60 + r() * 120) {
    const d = jungleW(x);
    g.fillStyle = `rgba(${(150 + 60 * (1 - d)) | 0},${(170 + 50 * (1 - d)) | 0},${(150 + 50 * (1 - d)) | 0},.55)`;
    g.beginPath();
    g.moveTo(x, -100);
    g.lineTo(x + 26, -100);
    g.lineTo(x - 60, 460);
    g.lineTo(x - 100, 460);
    g.closePath();
    g.fill();
  }
  g.globalCompositeOperation = 'lighter';
  // Sun flecks on the floors through the canopy, warm.
  for (let x = RX(1200); x < RX(5000); x += 18 + r() * 40) {
    const fl = GROUND.find(([a, b]) => x > a && x < b);
    const y = fl ? fl[2] : WATER;
    const a = 0.25 * jungleW(x) * r();
    glow(g, '255,232,170', x, y - 6 - r() * 40, 20 + r() * 30, a, 8 + r() * 10);
  }
  // The Rise's dawn and the Grey Wood's sun from the right.
  for (let x = -200; x < RISE_FADE[1]; x += 80) glow(g, '255,200,140', x + 40, 300, 160, 0.12 * riseW(x), 120);
  for (let x = RX(5100); x < RW_END + 200; x += 90) glow(g, '255,236,200', x, 220, 160, 0.12 * taigaW(x), 120);
  // The camp's fires.
  for (const p of CAMP_PROPS) if (p.k === 'fire') glow(g, '255,170,90', p.x, p.y - 24, 190, 0.5, 120);
  // The lodge's window and door.
  glow(g, '255,190,120', LODGE.x + 93, MIRE_Y - 54, 70, 0.4, 60);
  glow(g, '255,190,120', LODGE.door, MIRE_Y, 60, 0.25, 14);
  riseClear(g, box, '255,255,255');
  pitClear(g, box, '255,255,255');
  // Softened once (a bake, not a frame), so no shade ends on a hard line.
  const soft = canvas(c.width, c.height);
  const s = soft.getContext('2d');
  s.filter = 'blur(2px)';
  s.drawImage(c, 0, 0);
  return (lightOf = { c: soft, box });
}
// The warm light added over the multiplied map (Nov 23, later, Adrian: the War Room's shaders and light; the map alone only darkened, so
// the jungle read flat and grey): sun flecks on the floors and the water, a pool of light where each shaft lands, the camp's fires, the
// lodge's window, the Rise's dawn and the Grey Wood's sun low on the floors. Black where nothing adds. Baked once like the map.
let glowOf = null;
function glowMap() {
  if (glowOf) return glowOf;
  const box = [-300, -200, RW_END + 600, 900];
  const c = canvas(box[2] * LIGHT_K, box[3] * LIGHT_K);
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.scale(LIGHT_K, LIGHT_K);
  g.translate(-box[0], -box[1]);
  g.globalCompositeOperation = 'lighter';
  const r = seeded(4041);
  const floorAt = (x) => GROUND.find(([a, b, , k]) => x > a && x < b && SOLID.has(k))?.[2] ?? WATER;
  for (let x = RX(1100); x < RX(5100); x += 24 + r() * 50) {
    const y = floorAt(x);
    glow(g, '255,226,150', x, y - 2, 18 + r() * 34, 0.22 * jungleW(x) * r(), 5 + r() * 6);
    if (r() < 0.3) glow(g, '255,232,170', x, y - 30 - r() * 60, 10 + r() * 14, 0.1 * jungleW(x), 10 + r() * 14);
  }
  for (const x of RAYS) {
    const y = floorAt(x - 50);
    glow(g, '255,232,170', x - 50, y, 110, 0.3 * jungleW(x), 14);
    glow(g, '255,240,200', x - 50, y, 40, 0.25 * jungleW(x), 6);
  }
  for (let x = -200; x < RISE_FADE[1]; x += 120) glow(g, '255,170,110', x, WATER - 30, 220, 0.12 * riseW(x), 90);
  for (let x = RX(5100); x < RW_END + 200; x += 110) glow(g, '255,220,170', x, RY(215), 180, 0.1 * taigaW(x), 60);
  for (const p of CAMP_PROPS) if (p.k === 'fire') {
    glow(g, '255,150,70', p.x, p.y - 20, 170, 0.35, 90);
    glow(g, '255,200,120', p.x, p.y - 6, 60, 0.4, 20);
  }
  glow(g, '255,180,100', LODGE.x + 93, MIRE_Y - 54, 60, 0.35, 50);
  glow(g, '255,180,100', LODGE.door, MIRE_Y - 10, 50, 0.25, 20);
  riseClear(g, box, '0,0,0');
  pitClear(g, box, '0,0,0');
  return (glowOf = { c, box });
}
// Nov 29 (Adrian: the step out of Ken's fight must be unseen): the Rise's own ground is baked with its own light (kenrise.js), so over it
// both maps do nothing (white multiplied, black added); this light takes over past it.
// Nov 30: past cliff 1 too, which stands in the open in the Rise's dawn.
// Dec 1: the whole way down stands in the dawn, to just before the Mire's bank.
const RISE_LIT = [1420 + DESCENT, 1700 + DESCENT];
// Dec 12: the Kill Pit's picture past the road's end has its own light (killpit.js), so both maps do nothing over it.
function pitClear(g, [x0, y0, w, h], rgb) {
  g.globalCompositeOperation = 'source-over';
  const a = PIT_SEAM - 220;
  const f = g.createLinearGradient(a, 0, PIT_SEAM, 0);
  for (let k = 0; k <= 8; k++) f.addColorStop(k / 8, `rgba(${rgb},${smooth(k / 8).toFixed(3)})`);
  g.fillStyle = f;
  g.fillRect(a, y0, x0 + w - a, h);
}
function riseClear(g, [x0, y0, , h], rgb) {
  g.globalCompositeOperation = 'source-over';
  const f = g.createLinearGradient(RISE_LIT[0], 0, RISE_LIT[1], 0);
  for (let k = 0; k <= 8; k++) f.addColorStop(k / 8, `rgba(${rgb},${(1 - smooth(k / 8)).toFixed(3)})`);
  g.fillStyle = f;
  g.fillRect(x0, y0, RISE_LIT[1] - x0, h);
}
function drawLight(g, view) {
  const L = lightMap();
  const [bx, by, bw, bh] = L.box;
  const l = Math.max(bx, view.l - 20);
  const t = Math.max(by, view.t - 20);
  const r = Math.min(bx + bw, view.l + view.w + 20);
  const b = Math.min(by + bh, view.t + view.h + 20);
  if (r <= l || b <= t) return;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, (l - bx) * LIGHT_K, (t - by) * LIGHT_K, (r - l) * LIGHT_K, (b - t) * LIGHT_K, l, t, r - l, b - t);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(glowMap().c, (l - bx) * LIGHT_K, (t - by) * LIGHT_K, (r - l) * LIGHT_K, (b - t) * LIGHT_K, l, t, r - l, b - t);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Over everyone ----------
// The canopy hanging in from the top of the screen and the near leaves along its bottom, each a strip that repeats exactly, a little faster
// than the world; dark, so they don't fight the floors. The kapok's front, so you walk inside its hollow. Mist, motes, fireflies, drips.
const STRIP_W = 1400;
// A pointed leaf from (x, y), `len` long, `wid` wide, pointing at angle `a`.
function pleaf(g, c, x, y, len, wid, a) {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const tx = x + ca * len;
  const ty = y + sa * len;
  const mx = x + ca * len * 0.45;
  const my = y + sa * len * 0.45;
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(mx - sa * wid, my + ca * wid, tx, ty);
  g.quadraticCurveTo(mx + sa * wid, my - ca * wid, x, y);
  g.fill();
}
// The canopy overhead (Nov 23, later: it was rows of dark ellipses and chains of beans): a dark mass of foliage along the top whose lower
// edge is made of leaves, hanging sprays of pointed leaves with some caught by the light through them (gold-green), palm fronds, lianas
// looping down with leaves on them, aerial roots straight down. Every shape is painted again a strip's width either side, so it tiles.
const canopyStrip = (k) =>
  sprite(`rwcanopy${k}`, [0, 0, STRIP_W, 190], (g) => {
    const r = seeded(k ? 991 : 4471);
    const dark = [10, 22, 15];
    const shapes = [];
    // The mass's lower edge, wandering.
    const edgeY = (x) => 26 + 14 * Math.sin((x / STRIP_W) * TAU * 3) + 9 * Math.sin((x / STRIP_W) * TAU * 7 + 1.3) + 5 * Math.sin((x / STRIP_W) * TAU * 17);
    for (let x = 0; x < STRIP_W; x += 22 + r() * 30) {
      const y = edgeY(x);
      const n = 6 + Math.floor(r() * 6);
      const leaves = [];
      for (let q = 0; q < n; q++) {
        const a = Math.PI / 2 + (r() - 0.5) * 2.2;
        leaves.push([x + (r() - 0.5) * 24, y - 4 + r() * 8, 16 + r() * 26, 4 + r() * 5, a, r()]);
      }
      shapes.push(['spray', leaves]);
    }
    // Long hanging sprays here and there, lower down.
    for (let x = r() * 120; x < STRIP_W; x += 90 + r() * 160) {
      const len = 36 + r() * 64;
      const sway = (r() - 0.5) * 30;
      const leaves = [];
      for (let u = 0.15; u < 1; u += 0.07 + r() * 0.06) {
        const px = x + sway * u * u;
        const py = edgeY(x) + len * u;
        for (const d of [-1, 1]) leaves.push([px, py, 10 + r() * 12 * (1 - u * 0.5), 3 + r() * 3, Math.PI / 2 + d * (0.6 + r() * 0.5), r()]);
      }
      shapes.push(['hang', [x, edgeY(x), sway, len], leaves]);
    }
    // Palm fronds hanging in.
    for (let x = r() * 300; x < STRIP_W; x += 260 + r() * 300) shapes.push(['frond', x, edgeY(x) - 6, (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.6), 70 + r() * 50]);
    // Aerial roots and lianas.
    for (let x = r() * 60; x < STRIP_W; x += 40 + r() * 90) shapes.push(r() < 0.5 ? ['root', x, edgeY(x), 60 + r() * 110] : ['liana', x, edgeY(x), (r() - 0.5) * 120, 80 + r() * 90, r()]);
    const paint = (dx) => {
      g.fillStyle = rgb(dark);
      g.beginPath();
      g.moveTo(dx - 10, 0);
      for (let x = -10; x <= STRIP_W + 10; x += 10) g.lineTo(dx + x, edgeY(x));
      g.lineTo(dx + STRIP_W + 10, 0);
      g.fill();
      for (const s of shapes) {
        if (s[0] === 'root') {
          seg(g, rgb([20, 26, 16]), 1.3, [[dx + s[1], s[2]], [dx + s[1] + 2, s[2] + s[3]]]);
          ell(g, rgb([34, 40, 24]), dx + s[1] + 2, s[2] + s[3], 1.4, 2.2);
        } else if (s[0] === 'liana') {
          const [, x, y, sw, len, t] = s;
          curve(g, rgb([20, 28, 16]), 2, dx + x, y, dx + x + sw * 0.5, y + len * 1.4, dx + x + sw, y);
          for (let u = 0.2; u < 0.85; u += 0.16) {
            const px = dx + x + sw * u;
            const py = y + len * 1.4 * 2 * u * (1 - u);
            pleaf(g, rgb(blend(dark, [40, 70, 40], t)), px, py, 8, 3, Math.PI / 2 + (u - 0.5));
          }
        } else if (s[0] === 'frond') {
          const [, x, y, d, len] = s;
          const ex = x + d * len * 0.6;
          const ey = y + len;
          curve(g, rgb([16, 26, 16]), 1.6, dx + x, y, dx + x + d * len * 0.5, y + len * 0.2, dx + ex, ey);
          for (let u = 0.1; u < 1; u += 0.07) {
            const px = dx + mix(mix(x, x + d * len * 0.5, u), mix(x + d * len * 0.5, ex, u), u);
            const py = mix(mix(y, y + len * 0.2, u), mix(y + len * 0.2, ey, u), u);
            for (const q of [-1, 1]) pleaf(g, rgb(blend(dark, [30, 50, 30], u * 0.6)), px, py, 18 * (1 - u * 0.6), 2.2, Math.PI / 2 + q * 0.5 + d * 0.3);
          }
        } else {
          if (s[0] === 'hang') curve(g, rgb([18, 26, 16]), 1.4, dx + s[1][0], s[1][1], dx + s[1][0] + s[1][2] * 0.3, s[1][1] + s[1][3] * 0.5, dx + s[1][0] + s[1][2], s[1][1] + s[1][3]);
          for (const [x, y, len, wid, a, t] of s[s.length - 1]) {
            // Most leaves dark; some lit through from above (the sun behind them), a few with a lit rim.
            const c = t < 0.62 ? blend(dark, [26, 46, 28], t) : t < 0.88 ? blend([46, 78, 40], [92, 124, 52], (t - 0.62) * 3) : [130, 150, 64];
            pleaf(g, rgb(c), dx + x, y, len, wid, a);
          }
        }
      }
    };
    for (const dx of [-STRIP_W, 0, STRIP_W]) paint(dx);
  });
const frontStrip = (taiga) =>
  sprite(`rwnear${taiga}`, [0, 0, STRIP_W, 130], (g) => {
    const r = seeded(taiga ? 5121 : 3113);
    const c = taiga ? '#0e1612' : '#0a160e';
    g.fillStyle = c;
    for (let x = -30; x < STRIP_W + 30; x += 10 + r() * 30) {
      const t = r();
      const h = 40 + r() * 80;
      if (taiga) {
        if (t < 0.5) for (let q = 0; q < 6; q++) seg(g, c, 2, [[x, 130], [x + (r() - 0.5) * 30, 130 - h * (0.5 + r() * 0.5)]]);
        else ell(g, c, x, 124, 30 + r() * 20, 14 + r() * 10);
      } else if (t < 0.35) {
        // A giant leaf.
        g.save();
        g.translate(x, 130);
        g.rotate((r() - 0.5) * 1.2);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(-h * 0.5, -h * 0.4, -h * 0.3, -h, 0, -h * 1.2);
        g.bezierCurveTo(h * 0.3, -h, h * 0.5, -h * 0.4, 0, 0);
        g.fill();
        g.restore();
      } else if (t < 0.7) {
        for (let q = 0; q < 5; q++) curve(g, c, 3, x, 130, x + (q - 2) * 10, 130 - h, x + (q - 2) * 24, 130 - h * 0.6);
      } else ell(g, c, x, 124, 26 + r() * 30, 18 + r() * 14);
    }
  });
// The kapok's front (Nov 23, later, Adrian: it read as a grey slab): the trunk's near wall, as wide as the trunk behind it and flaring to the
// floor, the hollow cut through it, two near buttresses, its top fading into the trunk, so you walk through the tree, not past a wall.
// The hollow's front over you as you walk through (Nov 23, third look: only up to just over the arch, so whoever's on the ring round the
// kapok above stays in sight), shaded like the trunk.
const kapokFront = () =>
  sprite('rwkapokfront', [KAPOK.x - 130, GREEN_Y - 150, 260, 158], (g) => {
    const x = KAPOK.x;
    const y = GREEN_Y;
    const r = seeded(7);
    const hole = [[x - 46, y + 6], [x - 42, y - 66], [x - 32, y - 90], [x - 12, y - 108], [x + 10, y - 110], [x + 30, y - 92], [x + 42, y - 60], [x + 46, y + 6]];
    g.save();
    g.beginPath();
    g.rect(x - 64, y - 200, 128, 220);
    g.moveTo(hole[hole.length - 1][0], hole[hole.length - 1][1]);
    for (let i = hole.length - 2; i >= 0; i--) g.lineTo(hole[i][0], hole[i][1]);
    g.closePath();
    g.clip('evenodd');
    // Only the trunk's foot round the arch (Nov 23, fifth look: its own fins didn't line up with the roots behind), the trunk's width.
    kapokTrunk(g, x, y - 150, y + 6, 80, r);
    g.restore();
    // The charred rim round the hole; moss at its foot.
    g.strokeStyle = '#1a120c';
    g.lineWidth = 5;
    g.beginPath();
    hole.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.stroke();
    g.strokeStyle = 'rgba(70,44,26,.8)';
    g.lineWidth = 1.4;
    g.stroke();
    for (let k = 0; k < 10; k++) ell(g, rgb(MOSS[1], 0.8), x - 90 + r() * 180, y - 2 - r() * 10, 8, 3);
    // Its top fades into the trunk behind.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = vgrad(g, y - 150, y - 118, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x - 130, y - 150, 260, 32);
    g.globalCompositeOperation = 'source-over';
  });

export function drawRootLogs(g, camp, l, right, now) {
  drawLogs(g, camp, l, right, now);
}
export function drawRootOver(g, road, view, now, me, camp) {
  const vx = view.l + view.w / 2;
  // The kapok's front over you, on the play line, before the light so it's lit with everything.
  if (KAPOK.x + 140 > view.l && KAPOK.x - 140 < view.l + view.w) stamp(g, kapokFront());
  // The front of the ferns the road ends in (Dec 7), over you, parting as you push in.
  if (END_FERNS + 160 > view.l && END_FERNS - 160 < view.l + view.w) onPlane(g, vx, -6, () => drawFernClump(g, END_FERNS, groundAt(END_FERNS), true, me ? fernLean(me.x, END_FERNS) : 0, now));
  drawPitRim(g, vx, view.l, view.l + view.w);
  drawCliffOver(g, view.l, view.l + view.w, me, now);
  // Dec 9 (Adrian): the crocs always in front, over the trees, ferns and cloud; lit with everything.
  drawCrocs(g, view.l, view.l + view.w, now, camp, me);
  drawLight(g, view);
  // Dec 10 (Adrian: his fight and this start looked different): over the Rise the fight's own light (kenrise.js), its sun where the
  // drifting sky has it, handing over to the jungle's as you walk off.
  const ri = riseW(vx);
  if (ri > 0.004) {
    const [dx, dy] = riseDrift({ ...view, t: view.t + RISE_LIFT });
    const sun = riseSunPos();
    g.save();
    g.translate(0, -RISE_LIFT);
    drawRiseLightAt(g, view, now, vx, ri, sun.x + dx, sun.y + dy);
    g.restore();
  }
  // Dec 12: on the Kill Pit's lip the jungle's air, canopy and corners go as the pit's come in (client.js draws its over).
  const out = 1 - pitK(vx);
  if (out < 0.004) return;
  g.globalAlpha = out;
  g.globalCompositeOperation = 'lighter';
  // Dec 6 (Adrian: "particles don't follow the screen", Area 11 the reference): every mote, firefly, drop and drip has its own home in
  // the world (`motes`), so the camera moves past them; each only bobs round it or falls through its own cell.
  // Sun motes and pollen drifting in the light.
  motes(view, 520, 420, 5, (x, y, i) => {
    g.fillStyle = `rgba(255,240,190,${(0.25 + 0.25 * Math.sin(now / 400 + i)).toFixed(3)})`;
    g.fillRect(x + Math.sin(now / 1300 + i) * 18 + Math.sin(now / 3700 + i * 2.1) * 10, y + Math.sin(now / 1900 + i * 1.3) * 12, 1.4, 1.4);
  });
  // Fireflies in the Green's shade, low over its floor.
  motes(view, 300, 130, 1, (x0, y0, i) => {
    const gr = greenW(x0);
    if (gr < 0.05) return;
    const x = x0 + Math.sin(now / 1700 + i) * 40;
    const y = y0 + Math.sin(now / 1100 + i * 2) * 30;
    const k = Math.max(0, Math.sin(now / 500 + i * 1.7));
    puff(g, '255,220,120', x, y, 8, 0.5 * k * gr, 8);
    g.fillStyle = `rgba(255,240,170,${(k * gr).toFixed(3)})`;
    g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
  }, GREEN_Y - 300, GREEN_Y - 40);
  g.globalCompositeOperation = 'source-over';
  // Nov 23, third look (Adrian: rain, but only a really tiny bit, under the tall trees over the swamp): a thin drizzle sifting down through
  // the canopy over the Mire, slanting a hair, each drop a short pale streak; rings where they land on the water (drawWater). Each drop
  // falls down its own column of the world, thinning out where the drizzle ends.
  if (drizzleAt(vx) > 0.02 || drizzleAt(view.l) > 0.02 || drizzleAt(view.l + view.w) > 0.02) {
    g.strokeStyle = 'rgba(214,232,226,.32)';
    g.lineWidth = 0.8;
    g.beginPath();
    motes(view, 140, 360, 1, (x, y0, i) => {
      if (hash(i * 3.1) > drizzleAt(x)) return;
      const d = ((now / 1000) * (300 + (i % 5) * 40) + hash(i) * 360) % 360;
      const y = Math.floor(y0 / 360) * 360 + d;
      g.moveTo(x - d * 0.08, y);
      g.lineTo(x - d * 0.08 - 2, y + 9);
    }, -Infinity, WATER);
    g.stroke();
  }
  // Drips from the canopy, now and then.
  g.globalAlpha = out;
  g.fillStyle = 'rgba(214,236,224,.7)';
  motes(view, 330, 640, 1, (x, y0, i) => {
    if (jungleW(x) < 0.2) return;
    g.fillRect(x, Math.floor(y0 / 640) * 640 + ((now / 1400 + hash(i)) % 1) * 600, 1, 4);
  }, -Infinity, WATER);
  // The canopy overhead.
  const k = 1.15;
  // Nov 30: it starts at the forest's edge, inside the wall's leaves, not by where the camera is; its start is cut ragged, like leaves.
  const c0 = edgeSX(vx) - 40;
  if (c0 < view.l + view.w) {
    const ox = -(((view.l * (k - 1)) % STRIP_W) + STRIP_W) % STRIP_W;
    g.save();
    g.beginPath();
    g.moveTo(view.l + view.w + 20, view.t - 20);
    for (let y = view.t - 20; y <= view.t + 220; y += 8) g.lineTo(c0 + 26 * Math.sin((y - view.t) / 9) * Math.sin((y - view.t) / 31 + 1) + 0.25 * (y - view.t), y);
    g.lineTo(view.l + view.w + 20, view.t + 220);
    g.closePath();
    g.clip();
    g.globalAlpha = out;
    for (let x = view.l + ox - STRIP_W; x < view.l + view.w; x += STRIP_W) stamp(g, canopyStrip(0), x, view.t - 10);
    g.restore();
  }
  // Dec 6 (Adrian: the grass and reeds along the screen's bottom and the mist over everyone rode with the camera; "remove that"): the near
  // strips and the near fog are gone (the far fog behind the floors stays, fixed to the world).
  // The corners: the fight's on the Rise, the jungle's past it.
  g.globalAlpha = (1 - ri) * out;
  g.drawImage(vigSprite(), view.l, view.t, view.w, view.h);
  g.globalAlpha = 1;
  drawRiseVig(g, view, ri);
  void road;
  void me;
}
const vigSprite = () =>
  sprite('rwvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 70, 50, 128, 70, 165);
    f.addColorStop(0, 'rgba(6,14,10,0)');
    f.addColorStop(0.55, 'rgba(6,14,10,.14)');
    f.addColorStop(1, 'rgba(6,14,10,.56)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });

// ---------- Emman's ferns: the clump Area 7 ends in and Area 8's film opens out of (Dec 7, Adrian: "through the ferns") ----------
// One recipe both sides, so it's the same plant: the back (killpit.js `lipDress`'s seven tall fronds and a monstera) behind whoever walks
// through, the front (low fronds and leaf clusters) over them. Baked once each; `lean` bends it about its foot so it parts for you.
const FERN_W = 300;
const FERN_H = 110;
const fernBakes = new Map();
function fernBake(front, dark) {
  const key = `${front}${dark}`;
  if (fernBakes.has(key)) return fernBakes.get(key);
  const S = 4;
  const c = canvas(FERN_W * S, FERN_H * S);
  const g = c.getContext('2d');
  g.setTransform(S, 0, 0, S, (FERN_W / 2) * S, (FERN_H - 12) * S);
  const r = seeded(front ? 6161 : 6262);
  if (front) {
    for (let k = 0; k < 6; k++) fern(g, -70 + k * 28 + r() * 8, 2, 22 + r() * 10, r);
    for (let k = 0; k < 5; k++) leafCluster(g, -76 + k * 36 + r() * 10, -1, 8 + r() * 5, r);
  } else {
    for (let k = 0; k < 7; k++) fern(g, -40 + k * 14, 2, 36 + r() * 18, r);
    monstera(g, 60, 2, 34, r);
  }
  // Darkened to a light drawn before it (the film's lip), as his hide's ferns are.
  if (dark) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(18,30,30,${dark})`;
    g.fillRect(0, 0, c.width, c.height);
  }
  fernBakes.set(key, c);
  return c;
}
export function drawFernClump(g, x, y, front, lean = 0, now = 0, dark = 0) {
  const sway = Math.sin(now / 1500) * 0.8;
  g.save();
  if (lean) g.transform(1, 0, lean, 1, -lean * y, 0);
  g.drawImage(fernBake(front, dark), x - FERN_W / 2 + sway, y + 12 - FERN_H, FERN_W, FERN_H);
  g.restore();
}
// How the clump bends for someone at x walking right through it at cx: pushed ahead while they're in it, a swing back after.
export function fernLean(x, cx) {
  const d = x - cx;
  if (d < -70) return 0;
  if (d < 70) return -0.24 * (1 - Math.abs(d) / 70);
  return 0.08 * Math.sin((d - 70) / 12) * Math.exp(-(d - 70) / 40);
}
// Where Rootwater ends in them: on the last rock, the goal just inside.
const END_FERNS = RX(6625);

// Area 8's Kill Pit stands at Rootwater's end and paints with the same jungle (killpit.js, Nov 24).
export const JUNGLE = { LEAF, MUD, MOSS, BARK, STONE, KC, FLOWER, rgb, blend, ell, seg, fillPts, curve, puff, contact, pleaf, bush, ear, heli, palmetto, fern, splitLeaf, leafCluster, climber, monstera, cane, bromeliad, mushroom, trunkBark, mossOn, liana, kapokTrunk, kapokFin, kapok, fig, palm, treefern, snag, canopyStrip, frontStrip, raySprite, vigSprite, STRIP_W, END: RW_END, topSprite, edge, SHOULDER };
