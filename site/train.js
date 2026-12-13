// Area 1's train (Nov 28, Adrian: "make this train the most epic one, the best looking one ... this is what sets standards"; the War
// Room's light; triple A; go crazy, follow the theme). The layout is trainmap.js, the room campaign.js TRAIN_ROAD.
// The train never moves in the world: the night goes past it. Everything around it lives on a route that slides left at V world units a
// second (a thing fixed to the ground at route position R is at world x R - t V), so it can loop and so a viaduct reaches the
// engine first and sweeps back down the train the way it would. The far range and the Grand Hotel crawl, the ridges glide, the woods
// rush, the track-side streaks. The route, in seconds: pine forest, a stone viaduct over a gorge (the ground drops away under the gaps),
// a cliff ledge past the frozen falls, then open slopes with the power line marching to the hotel and searchlights on the far slopes, and round again.
// The cars are 2.5D blocks to docs/2.5d.md (top seen, front on -DZ, ends live and painted as the front carried round), black lacquer and
// gold like the Boss himself. The dining car and the saloon are cut away (their near wall a skirt and a cornice) since you fight inside
// them: the far wall's windows show the night streaming by. One baked light map over the train and everyone on it, multiplied, with warm
// light added (the War Room's way): the moon from the upper left, the dining car's lamps, the saloon's, the van's lantern and brazier,
// the firebox. (The tunnel is gone, Dec 6, Adrian: it fought the drop onto the cliff.)
// His: the train, its cars and what happens in each (trainmap.js), the moving background as the showpiece, black and gold, the War Room's
// light. Mine, unseen: every shape, colour, number, the route and everything on it.
import { stampHero, sprite, stamp } from './heroes.js';
import { canvas, clamp01, glow, light, mix, seeded, vgrad, hgrad } from './paint.js';
import { DZ, VY, drawTop, onPlane, pr, sOf, sides } from './depth.js';
import { CARS, CRATES, CRATE_H, DECK, RAIL, SALOON, ROOMS, HATCH_W, hatchOf, carOf, BIGS, RAILED, railX, CARD_X, ROOM_MEN } from './trainmap.js';
import * as Side from './sidetrain.js';
import { warmCliff } from './hotelcliff.js';
import { MAFIA, STEPS_PER_SEC } from './sim.js';
import { play } from './audio.js';
import { V, fract, smooth, L, segR, segEnd, wrap, weightAt, drawClouds, drawSkyLife, drawSearchlights, drawFireworks, drawTown, drawRival,
  drawElk, inElkField, drawWolves, drawCable, drawCarRoad, drawSignalBoxes, sbClear, warmLand } from './trainland.js';

const TAU = Math.PI * 2;
// shift: seconds added to the route clock (dev stills; offtrain.js brakes the train with it). hotel: offtrain.js pins the hotel so its camera
// can travel to it ({ x, y, s, cx, cy, p }: where it stood and the frame's middle then, p its parallax); seen: where it was drawn last.
// cliff: offtrain.js's cliff (Nov 28, latest): { back, near, hides } drawn behind the track and under the near edge, route units.
// peek: a room's key whose closed side the film opens (the get-off looks into the Boss's study).
// at: the route clock itself in seconds, set by a film each frame (Dec 5: offtrain.js's land ran on performance.now while the world drew on
// the frame's clock, and the land jittered a few pixels a frame under the camera); null runs it on now + shift.
// vx: the projection's centre, set by a film that moves its own camera (offtrain.js: its camera's middle; looking up past the road's view
// the picture's middle wasn't the camera's, and every aim at a thing on a plane missed).
export const trainDev = { shift: 0, hotel: null, seen: null, cliff: null, peek: null, at: null, vx: null };
const routeT = (now) => trainDev.at ?? now / 1000 + trainDev.shift;
// The opening film (drop.js) stands the lookout up until its knife; from then on he lies here.
export const trainState = { lookoutDown: true };
const D = 2 * DZ;

// ---------- The route (trainland.js: its stretches and the land going past) ----------
const VIADUCT = [segR('viaduct'), segEnd('viaduct')];
// The world x span (at time t) of a route interval, the copy nearest the train.
function spanAt([a, b], t) {
  const s = t * V;
  let k = Math.round((s + 2300 - (a + b) / 2) / L);
  return [a + k * L - s, b + k * L - s];
}

// ---------- Palette ----------
const P = {
  lac: '#14161b',
  lac2: '#1b1e25',
  lacHi: '#2b303a',
  lacSky: '#3a4458',
  gold: '#a8843f',
  goldHi: '#dcb873',
  roof: '#22262e',
  roofTop: '#39404c',
  snow: '#dde4ee',
  snowSh: '#9aa8c0',
  steel: '#2a2f37',
  steelHi: '#48505d',
  iron: '#0e1014',
  wood: '#5b4631',
  woodDk: '#3b2d1f',
  woodHi: '#7d6445',
  bark: '#3a2a1c',
  barkHi: '#54402b',
  cut: '#b89466',
  cutDk: '#86684a',
  warm: '#f3c878',
  velvet: '#4a1d1b',
  velvetDk: '#351312',
  ember: '#f08a3a',
};

// ---------- Small helpers ----------
const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};
function band(g, x0, x1, y0, y1, stops) {
  g.fillStyle = vgrad(g, y0, y1, stops);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
// A snow lip along a top edge: rounded, swelling and thinning, the brightest line, a soft shade under it.
function snowLip(g, x0, x1, y, seed, deep = 4) {
  const r = seeded(seed);
  const pts = [];
  for (let x = x0; x <= x1 + 0.1; x += 6) pts.push([x, y + deep * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.021 + r() * 0.4)))]);
  g.fillStyle = 'rgba(10,14,24,.35)';
  g.beginPath();
  g.moveTo(x0, y);
  for (const [x, yy] of pts) g.lineTo(x, yy + 3);
  g.lineTo(x1, y);
  g.fill();
  g.fillStyle = P.snowSh;
  g.beginPath();
  g.moveTo(x0, y - 1);
  for (const [x, yy] of pts) g.lineTo(x, yy);
  g.lineTo(x1, y - 1);
  g.fill();
  g.fillStyle = P.snow;
  g.beginPath();
  g.moveTo(x0, y - 1.5);
  for (const [x, yy] of pts) g.lineTo(x, yy - 1.4);
  g.lineTo(x1, y - 1.5);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.fillRect(x0 + 2, y - 1.6, x1 - x0 - 4, 1);
  // A few icicles off the lip.
  for (let x = x0 + 8 + r() * 20; x < x1 - 6; x += 18 + r() * 40) {
    const h = 3 + r() * 7;
    g.fillStyle = 'rgba(214,228,242,.8)';
    g.beginPath();
    g.moveTo(x - 1.4, y + 2);
    g.lineTo(x + 1.4, y + 2);
    g.lineTo(x, y + 2 + h);
    g.fill();
  }
}
function rivets(g, x0, x1, y, step = 14) {
  for (let x = x0; x <= x1; x += step) {
    g.fillStyle = 'rgba(0,0,0,.55)';
    g.fillRect(x, y + 0.6, 1.6, 1.6);
    g.fillStyle = 'rgba(150,160,180,.35)';
    g.fillRect(x, y, 1.2, 1.2);
  }
}
// Lacquer: the black paint with the night sky in it (a cool band of reflection high, dark low), panel joints, a gold line or two.
// Nov 28, /rate (mine): plain sides beside Ken's Rise, and the gold lines ruled the whole car's length. Now each panel is its own: a bevel
// lit on its left, a soft moon sheen, rain streaks and soot from the engine down from its top, its lining a gold rule top and bottom that
// turns its corners at the panel's ends, so the line breaks at every joint.
function lacquer(g, x0, x1, y0, y1, seed, o = {}) {
  band(g, x0, x1, y0, y1, [[0, P.lacSky], [0.14, P.lacHi], [0.4, P.lac2], [1, P.lac]]);
  const r = seeded(seed);
  const pw = o.panel ?? 64;
  const h = y1 - y0;
  for (let x = x0; x < x1 - 8; x += pw) {
    const xa = x;
    const xb = Math.min(x1, x + pw);
    if (x > x0) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x - 0.6, y0 + 3, 1.2, h - 6);
      g.fillStyle = 'rgba(130,145,175,.16)';
      g.fillRect(x + 0.6, y0 + 3, 1, h - 6);
    }
    // The sheen: a soft upright patch where the moon catches the curve of the panel, its own width and height.
    const sx = xa + 6 + r() * (xb - xa) * 0.3;
    const sw = 6 + r() * 10;
    g.fillStyle = hgrad(g, sx, sx + sw, [[0, 'rgba(160,176,206,0)'], [0.4, 'rgba(160,176,206,.09)'], [1, 'rgba(160,176,206,0)']]);
    g.fillRect(sx, y0 + 3, sw, h * (0.55 + r() * 0.35));
    // Rain and soot streaks run down from the top, thin and broken.
    for (let k = 0; k < 4; k++) {
      const tx = xa + 3 + r() * (xb - xa - 6);
      g.fillStyle = `rgba(0,0,0,${(0.1 + r() * 0.12).toFixed(2)})`;
      g.fillRect(tx, y0 + 2, 0.8, h * (0.2 + r() * 0.5));
    }
    if (o.lines !== false && xb - xa > 20) {
      // The lining: two rules, each turning down (or up) at the panel's ends in a small round corner.
      g.strokeStyle = P.gold;
      g.lineWidth = 1.1;
      g.beginPath();
      const la = xa + 5;
      const lb = xb - 5;
      g.moveTo(la, y0 + 10);
      g.arcTo(la, y0 + 6, la + 4, y0 + 6, 3);
      g.lineTo(lb - 4, y0 + 6);
      g.arcTo(lb, y0 + 6, lb, y0 + 10, 3);
      g.moveTo(la, y1 - 13);
      g.arcTo(la, y1 - 9, la + 4, y1 - 9, 3);
      g.lineTo(lb - 4, y1 - 9);
      g.arcTo(lb, y1 - 9, lb, y1 - 13, 3);
      g.stroke();
      g.fillStyle = 'rgba(255,230,170,.3)';
      g.fillRect(la + 3, y0 + 5.6, lb - la - 6, 0.5);
    }
  }
  // Soot carried back off the engine along the roof line, grime low down, frost in the corners.
  g.fillStyle = vgrad(g, y0, y0 + 10, [[0, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, y0, x1 - x0, 10);
  g.fillStyle = vgrad(g, y1 - 16, y1, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x0, y1 - 16, x1 - x0, 16);
  for (const [cx, d] of [[x0, 1], [x1, -1]]) {
    g.fillStyle = 'rgba(200,214,236,.14)';
    g.beginPath();
    g.ellipse(cx + d * 3, y1 - 3, 9, 6, 0, Math.PI, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(200,214,236,.1)';
  g.fillRect(x0, y0, 4, h);
}
// A car's lettering in gold, small, with a dark shadow.
function letters(g, text, x, y, size = 9) {
  g.font = `italic 700 ${size}px Sora, sans-serif`;
  g.textAlign = 'center';
  if ('letterSpacing' in g) g.letterSpacing = '2px';
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillText(text, x + 0.8, y + 0.8);
  g.fillStyle = P.goldHi;
  g.fillText(text, x, y);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.textAlign = 'left';
}

// ---------- The sky and the far world (baked tiles slid by the clock) ----------
const SKY_H = 900;
const skySprite = () =>
  sprite('tr-sky', [0, 0, 4, SKY_H], (g) => {
    g.fillStyle = vgrad(g, 0, SKY_H, [[0, '#03060d'], [0.35, '#081022'], [0.62, '#132036'], [0.78, '#1b2a44'], [1, '#0c1322']]);
    g.fillRect(0, 0, 4, SKY_H);
  });
const STAR_W = 700;
const starSprite = () =>
  sprite('tr-stars', [0, 0, STAR_W, 380], (g) => {
    const r = seeded(91);
    for (let i = 0; i < 170; i++) {
      const b = r();
      g.fillStyle = `rgba(230,236,250,${(0.25 + b * 0.6).toFixed(2)})`;
      const s = b > 0.93 ? 1.8 : b > 0.7 ? 1.2 : 0.8;
      g.fillRect(r() * STAR_W, r() * 380, s, s);
    }
  });
const moonSprite = () =>
  sprite('tr-moon', [-150, -150, 300, 300], (g) => {
    const f = g.createRadialGradient(0, 0, 26, 0, 0, 150);
    f.addColorStop(0, 'rgba(220,228,245,.28)');
    f.addColorStop(0.35, 'rgba(180,196,230,.1)');
    f.addColorStop(1, 'rgba(180,196,230,0)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, 150, 0, TAU);
    g.fill();
    g.fillStyle = '#eee7d2';
    g.beginPath();
    g.arc(0, 0, 27, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(160,150,128,.32)';
    for (const [x, y, s] of [[-8, -6, 7], [9, 7, 5], [4, -12, 3.5], [-12, 9, 4]]) {
      g.beginPath();
      g.arc(x, y, s, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.beginPath();
    g.arc(-6, -6, 20, Math.PI * 0.9, Math.PI * 1.6);
    g.arc(-4, -4, 16, Math.PI * 1.6, Math.PI * 0.9, true);
    g.fill();
  });
// A range tile: ridged peaks (tileable), each lit on its moon (left) flank down to a wandering spine, snow lying in its gullies,
// hazed toward their feet. No straight edges: every boundary is built from jittered points.
const TILE = 1600;
function rangeSprite(key, seed, base, amp, body, lit, snowC, haze, h) {
  return sprite(key, [0, 0, TILE, h], (g) => {
    const r = seeded(seed);
    const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
    const ridge = (x, k, p) => 1 - Math.abs(Math.sin((Math.PI * k * x) / TILE + p));
    // Whole cycles over the tile, so it repeats without a seam.
    const at = (x) => base - amp * (0.55 * ridge(x, 3, ph[0]) ** 1.6 + 0.3 * ridge(x, 7, ph[1]) ** 2 + 0.12 * ridge(x, 16, ph[2]) + 0.05 * ridge(x, 41, ph[3]));
    const pts = [];
    for (let x = 0; x <= TILE; x += 4) pts.push([x, at(x)]);
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(0, h);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(TILE, h);
    g.closePath();
    g.fill();
    g.save();
    g.clip();
    // The tops: local highs with some height over their neighbours.
    const tops = [];
    for (let i = 3; i < pts.length - 3; i++) if (pts[i][1] < pts[i - 3][1] && pts[i][1] <= pts[i + 3][1]) tops.push(i);
    for (const i of tops) {
      for (const k of [-TILE, 0, TILE]) {
        // Seeded per top, so its copies either side of the tile are the same shape (no seam).
        const r = seeded(seed * 977 + i);
        const [px, py] = pts[i];
        // Down the left flank to its valley.
        let j = i;
        while (j > 0 && pts[j - 1][1] >= pts[j][1] - 0.01) j--;
        const vx0 = pts[j][0];
        if (px - vx0 < 12) continue;
        // The spine: down from the top, wandering, leaning right.
        const spine = [];
        let sx = px;
        for (let y = py; y <= h; y += 12) {
          spine.push([sx + k, y]);
          sx += 3 + (r() - 0.5) * 9;
        }
        g.fillStyle = lit;
        g.beginPath();
        for (let q = j; q <= i; q++) g.lineTo(pts[q][0] + k, pts[q][1]);
        for (const p of spine) g.lineTo(p[0], p[1]);
        g.lineTo(vx0 + k, h);
        g.closePath();
        g.fill();
        // Snow from the top down the lit flank, its lower edge running down in gullies; less on the shaded side.
        const deep = Math.min(90, (base - py) * 0.5);
        g.fillStyle = snowC;
        g.beginPath();
        const flank = [];
        for (let q = Math.max(j, i - Math.ceil(deep * 1.4 / 4)); q <= i; q++) flank.push(pts[q]);
        for (const [x, y] of flank) g.lineTo(x + k, y);
        const sh = Math.min(pts.length - 1, i + Math.ceil(deep * 0.5 / 4));
        for (let q = i; q <= sh; q++) g.lineTo(pts[q][0] + k, pts[q][1]);
        for (let q = flank.length - 1; q >= 0; q -= 2) {
          const [x, y] = flank[q];
          const u = q / Math.max(1, flank.length - 1);
          const tooth = (q % 6 < 2 ? 1 : 0.35) * deep * (0.25 + 0.75 * u) * (0.6 + r() * 0.5);
          g.lineTo(x + k + 2, y + tooth);
        }
        g.closePath();
        g.fill();
      }
    }
    g.fillStyle = vgrad(g, base - amp, h, [[0, 'rgba(0,0,0,0)'], [0.6, haze], [1, haze]]);
    g.fillRect(0, 0, TILE, h);
    g.restore();
  });
}
const farSprite = () => rangeSprite('tr-far', 7, 300, 230, '#1a2438', '#27344d', 'rgba(170,186,214,.55)', 'rgba(26,38,60,.75)', 520);
const ridgeSprite = () => rangeSprite('tr-ridge', 29, 340, 140, '#111a2a', '#17233a', 'rgba(120,138,170,.4)', 'rgba(14,22,36,.65)', 520);
// The Grand Hotel on its peak, far ahead and lit gold: the target, getting nearer as you go forward.
// Nov 28, /rate (mine): it read as a flat box with a grid of dots on a dark trapezoid. Now the mountain is faceted (moonlit planes on the
// left, broad snow fields, rock ribs, hazed to its feet) and the hotel has volume: a lit front, its right end turned away in shade, a
// mansard roof with dormers and snow, a centre pavilion with the sign's glow, the two towers (the searchlights' spots, TOWERS in
// trainland.js), floors of windows that vary, the terraces down the rock and the drive winding up with its lamps.
const hotelSprite = () =>
  sprite('tr-hotel', [-560, -270, 1120, 610], (g) => {
    const r = seeded(5);
    // A broad summit the hotel stands on (Nov 28, /rate round 2: on a sharp peak its terraces stuck out past the rock and floated).
    const ridge = [[-560, 340], [-380, 150], [-300, 60], [-210, 10], [-152, -80], [-122, -132], [-100, -160], [-70, -167], [72, -166], [100, -150], [128, -104], [150, -40], [210, 4], [300, 40], [420, 160], [560, 340]];
    const poly = (pts, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
      g.closePath();
      g.fill();
    };
    // The mountain's body, then its facets: the moon (left) on the faces falling to the left, the right in shade.
    poly([...ridge, [560, 340]], '#111827');
    g.save();
    g.beginPath();
    g.moveTo(ridge[0][0], ridge[0][1]);
    for (const p of ridge.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.clip();
    for (const f of [
      [[-40, -172], [-96, -150], [-150, -84], [-210, 10], [-300, 60], [-380, 150], [-560, 340], [-330, 340], [-170, 120], [-90, -40]],
      [[-300, 60], [-380, 150], [-470, 260], [-360, 240], [-250, 120]],
      [[150, -40], [210, 4], [300, 40], [250, 120], [170, 60]],
    ])
      poly(f, '#1b2539');
    for (const f of [
      [[-40, -172], [-90, -40], [-130, 60], [-40, -60], [10, -130]],
      [[96, -112], [60, -20], [120, 60], [150, -40]],
    ])
      poly(f, '#151e30');
    // Broad snow on the lit faces, ragged at its lower edge, and fainter fields lower down.
    g.fillStyle = 'rgba(176,192,220,.42)';
    for (const f of [
      [[-40, -172], [-96, -150], [-150, -84], [-120, -70], [-136, -40], [-100, -52], [-86, -96], [-60, -110], [-62, -140]],
      [[-210, 10], [-250, 34], [-232, 52], [-200, 40], [-186, 64], [-170, 30]],
      [[-300, 60], [-340, 104], [-318, 110], [-300, 96], [-282, 118], [-270, 84]],
    ])
      poly(f, 'rgba(176,192,220,.42)');
    // Rock ribs down the faces: dark seams, each lit on its left.
    for (const [x0, y0, x1, y1] of [[-70, -120, -150, 40], [-150, -40, -250, 150], [-230, 60, -330, 240], [40, -120, 110, 40], [140, -10, 230, 150]]) {
      g.strokeStyle = 'rgba(8,12,20,.55)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2, x1, y1);
      g.stroke();
      g.strokeStyle = 'rgba(150,166,200,.16)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x0 - 2, y0);
      g.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1 - 2, y1);
      g.stroke();
    }
    // Haze up from its feet into the range in front, so it never ends on a line.
    g.fillStyle = vgrad(g, -80, 340, [[0, 'rgba(26,38,60,0)'], [0.5, 'rgba(26,38,60,.55)'], [1, 'rgba(26,38,60,.92)']]);
    g.fillRect(-560, -80, 1120, 420);
    // The drive and the terraces stay inside the rock's outline (round 3: drawn after the clip they stuck out past it as black shelves).
    // The drive winding up the left face to the terrace, its lamps a string of warm points.
    const drive = [[-300, 150], [-180, 112], [-250, 70], [-150, 30], [-200, -14], [-110, -60], [-150, -100], [-80, -140]];
    g.strokeStyle = 'rgba(8,12,20,.7)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(drive[0][0], drive[0][1]);
    for (const p of drive.slice(1)) g.lineTo(p[0], p[1]);
    g.stroke();
    g.strokeStyle = 'rgba(190,204,228,.28)';
    g.lineWidth = 0.9;
    g.stroke();
    for (let i = 0; i < drive.length - 1; i++) {
      const [ax, ay] = drive[i];
      const [bx, by] = drive[i + 1];
      for (let u = 0.15; u < 1; u += 0.33) {
        const x = mix(ax, bx, u);
        const y = mix(ay, by, u) - 2;
        g.fillStyle = 'rgba(255,214,150,.16)';
        g.beginPath();
        g.arc(x, y, 4, 0, TAU);
        g.fill();
        g.fillStyle = '#f1c983';
        g.fillRect(x - 0.7, y - 0.7, 1.4, 1.4);
      }
    }
    // The terraces stepping down the rock under it: dressed walls, snow on their copings (a wavy cap, never a rule), a lamp at each end.
    // Each inside the rock at its height: the top one the summit's own edge, the lower two cut into the left face, running into the rock.
    for (const [x0, x1, y, h] of [[-98, 98, -163, 20], [-116, -6, -142, 14], [-128, -40, -120, 12]]) {
      g.fillStyle = '#182133';
      g.beginPath();
      g.moveTo(x0 + 4, y);
      g.lineTo(x1, y);
      g.lineTo(x1 + 6, y + h);
      g.lineTo(x0 - 4, y + h);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(120,136,168,.18)';
      g.fillRect(x0 + 2, y + 2, 3, h - 3);
      g.fillStyle = 'rgba(200,212,232,.6)';
      g.beginPath();
      g.moveTo(x0 + 3, y + 1);
      for (let x = x0 + 3; x <= x1; x += 6) g.lineTo(x, y - 0.6 - Math.abs(Math.sin(x * 0.17)) * 1.2);
      g.lineTo(x1, y + 1);
      g.closePath();
      g.fill();
      for (const x of [x0 + 6, x1 - 4]) {
        g.fillStyle = 'rgba(255,214,150,.2)';
        g.beginPath();
        g.arc(x, y - 3, 5, 0, TAU);
        g.fill();
        g.fillStyle = '#f6d397';
        g.fillRect(x - 0.8, y - 4, 1.6, 1.6);
      }
    }
    g.restore();
    // The hotel. Its right end turned away (a narrow face in shade), then the front, lit faintly from the left by the moon.
    const F0 = -72;
    const F1 = 62;
    const TOP = -214;
    const FOOT = -164;
    poly([[F1, TOP], [F1 + 12, TOP - 5], [F1 + 12, FOOT - 4], [F1, FOOT]], '#090d15');
    g.fillStyle = hgrad(g, F0, F1, [[0, '#1b2433'], [0.4, '#141b28'], [1, '#0f141f']]);
    g.fillRect(F0, TOP, F1 - F0, FOOT - TOP);
    // The mansard: a dark slate slope with its own end turned away, dormers, snow along its top.
    poly([[F0 - 3, TOP], [F1 + 3, TOP], [F1 - 5, TOP - 12], [F0 + 5, TOP - 12]], '#1c2433');
    poly([[F1 + 3, TOP], [F1 + 14, TOP - 5], [F1 + 8, TOP - 15], [F1 - 5, TOP - 12]], '#111723');
    g.fillStyle = 'rgba(200,212,232,.55)';
    g.beginPath();
    g.moveTo(F0 + 5, TOP - 12);
    for (let x = F0 + 5; x <= F1 - 5; x += 5) g.lineTo(x, TOP - 13 - Math.abs(Math.sin(x * 0.3)) * 1.2);
    g.lineTo(F1 - 5, TOP - 11);
    g.lineTo(F0 + 5, TOP - 11);
    g.closePath();
    g.fill();
    for (let x = F0 + 10; x < F1 - 8; x += 13) {
      if (x > -20 && x < 14) continue;
      g.fillStyle = '#0c111b';
      g.fillRect(x - 3, TOP - 9, 6, 7);
      g.fillStyle = r() < 0.6 ? '#e9b65d' : '#3a3428';
      g.fillRect(x - 1.5, TOP - 7, 3, 3.5);
    }
    // Floors of windows: each its own light (warm, bright, a few dark), sills faint, a string course between floors that fades out.
    for (let row = 0; row < 4; row++) {
      const y = TOP + 6 + row * 11;
      for (let x = F0 + 5; x < F1 - 3; x += 7.6) {
        if (x > -18 && x < 12) continue;
        const v = r();
        g.fillStyle = v < 0.22 ? '#1a1f28' : v < 0.34 ? '#ffe7b0' : v < 0.8 ? '#e3ad57' : '#b98a46';
        g.fillRect(x, y, 3.2, 5.2);
        if (v >= 0.22) {
          g.fillStyle = 'rgba(255,206,130,.08)';
          g.fillRect(x - 1.5, y + 5.2, 6, 2.5);
        }
      }
      if (row) {
        g.fillStyle = hgrad(g, F0, F1, [[0, 'rgba(150,166,200,0)'], [0.15, 'rgba(150,166,200,.14)'], [0.85, 'rgba(150,166,200,.1)'], [1, 'rgba(150,166,200,0)']]);
        g.fillRect(F0, y - 2.5, F1 - F0, 0.8);
      }
    }
    // The ground floor's arcade, brighter: arched windows along the terrace.
    for (let x = F0 + 6; x < F1 - 6; x += 10) {
      g.fillStyle = '#f0c27a';
      g.beginPath();
      g.moveTo(x, FOOT - 1);
      g.lineTo(x, FOOT - 6);
      g.arc(x + 2.5, FOOT - 6, 2.5, Math.PI, TAU);
      g.lineTo(x + 5, FOOT - 1);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(255,200,120,.12)';
    g.fillRect(F0 - 6, FOOT - 2, F1 - F0 + 12, 6);
    // The centre pavilion, standing proud: its own lit left edge, a pediment, the sign's warm glow under it, the entrance lit bright.
    const C0 = -18;
    const C1 = 12;
    g.fillStyle = '#161e2c';
    g.fillRect(C0, TOP - 10, C1 - C0, FOOT - TOP + 10);
    g.fillStyle = 'rgba(150,166,200,.22)';
    g.fillRect(C0, TOP - 10, 1.2, FOOT - TOP + 10);
    poly([[C0 - 3, TOP - 10], [C1 + 3, TOP - 10], [(C0 + C1) / 2, TOP - 22]], '#1c2433');
    g.fillStyle = 'rgba(200,212,232,.6)';
    poly([[C0 - 3, TOP - 10], [(C0 + C1) / 2, TOP - 22], [(C0 + C1) / 2 - 2, TOP - 19], [C0, TOP - 9.5]], 'rgba(200,212,232,.55)');
    for (let row = 0; row < 4; row++)
      for (const x of [C0 + 5, C0 + 13, C0 + 21]) {
        g.fillStyle = row === 0 ? '#ffe7b0' : '#e9b65d';
        g.fillRect(x, TOP - 3 + row * 11, 3.4, 6);
      }
    g.fillStyle = 'rgba(255,214,150,.2)';
    g.beginPath();
    g.ellipse((C0 + C1) / 2, TOP - 6, 22, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ffd98e';
    g.fillRect(C0 + 4, TOP - 7.5, C1 - C0 - 8, 2);
    g.fillStyle = '#fff1c8';
    g.fillRect(C0 + 8, FOOT - 9, C1 - C0 - 16, 9);
    // The towers: each a lit face and a turned shaded side, windows, copper (dull green) roofs with snow on the moon's side.
    for (const tx of [-60, 28]) {
      g.fillStyle = '#151c29';
      g.fillRect(tx, -240, 22, 30);
      g.fillStyle = '#0b0f18';
      g.fillRect(tx + 16, -240, 6, 30);
      g.fillStyle = 'rgba(150,166,200,.2)';
      g.fillRect(tx, -240, 1, 30);
      poly([[tx - 3, -238], [tx + 11, -258], [tx + 25, -238]], '#2c3d3b');
      poly([[tx + 11, -258], [tx + 25, -238], [tx + 16, -238]], '#1b2827');
      poly([[tx - 3, -238], [tx + 11, -258], [tx + 8, -250], [tx + 2, -241]], 'rgba(200,212,232,.5)');
      for (const x of [tx + 5, tx + 12]) {
        g.fillStyle = '#e9b65d';
        g.fillRect(x, -233, 3, 4);
        g.fillStyle = r() < 0.5 ? '#e9b65d' : '#1a1f28';
        g.fillRect(x, -224, 3, 4);
      }
    }
    // The light it throws on the snow under it.
    const f = g.createRadialGradient(0, -180, 10, 0, -180, 140);
    f.addColorStop(0, 'rgba(240,190,110,.1)');
    f.addColorStop(1, 'rgba(240,190,110,0)');
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, -180, 140, 0, TAU);
    g.fill();
  });

// A layer slid by the clock: p is how much of the train's speed (and the camera's pan) it has. Dec 13 (speed, the same picture): drawn
// from its first painted row (`topRow`), not from the empty sky over its peaks.
function slide(g, view, c, p, t, y, w = TILE) {
  const shift = ((((t * V + view.l) * p) % w) + w) % w;
  const r0 = topRow(c);
  const [bx, by, bw, bh] = c.box;
  const k = c.height / bh;
  for (let x = view.l - shift - w; x < view.l + view.w + w; x += w)
    if (x + w > view.l && x < view.l + view.w) g.drawImage(c, 0, r0, c.width, c.height - r0, x + bx, y + by + r0 / k, bw, bh - r0 / k);
}
// A sprite's first row with any paint (a pixel above it, for its soft edge), read once off a copy (the sprite itself is never read).
const topRows = new WeakMap();
function topRow(c) {
  let r = topRows.get(c);
  if (r === undefined) {
    const t = canvas(c.width, c.height);
    const tg = t.getContext('2d');
    tg.drawImage(c, 0, 0);
    const d = new Uint32Array(tg.getImageData(0, 0, c.width, c.height).data.buffer);
    let y = 0;
    for (; y < c.height; y++) {
      let any = false;
      for (let i = y * c.width, e = i + c.width; i < e && !any; i++) any = d[i] >>> 24 > 0;
      if (any) break;
    }
    r = Math.max(0, Math.min(c.height - 1, y - 1));
    topRows.set(c, r);
  }
  return r;
}

// ---------- The route's stretches, at their depths ----------
// A pine, baked once per size and tone.
const pineSprite = (h, tone, k) =>
  sprite(`tr-pine-${h}-${k}-${tone[0]}`, [-h * 0.36, -h, h * 0.72, h + 2], (g) => {
    const w = h * 0.34;
    const r = seeded(h * 13 + k * 7);
    g.fillStyle = tone[0];
    g.fillRect(-1.5, -h * 0.18, 3, h * 0.18 + 2);
    for (let i = 0; i < 5; i++) {
      const y0 = -h + (i * h) / 6;
      const ww = w * (0.35 + i * 0.16);
      g.fillStyle = tone[0];
      g.beginPath();
      g.moveTo(0, y0 - 4);
      g.lineTo(ww, y0 + h / 4.2);
      g.lineTo(-ww, y0 + h / 4.2);
      g.fill();
      // Snow on its upper boughs, more on the moon's side.
      g.fillStyle = tone[1];
      g.beginPath();
      g.moveTo(0, y0 - 3);
      g.lineTo(-ww * (0.7 + r() * 0.2), y0 + h / 5.4);
      g.lineTo(-ww * 0.2, y0 + h / 7);
      g.lineTo(ww * 0.4, y0 + h / 5.8);
      g.closePath();
      g.fill();
    }
  });
const FAR_PINE = ['#0f1828', 'rgba(110,128,160,.55)'];
const MID_PINE = ['#0b121f', 'rgba(150,168,198,.6)'];
const NEAR_PINE = ['#080d16', 'rgba(170,188,215,.55)'];
// A row of pines on a layer (p), standing on a ground line at y, seeded by their place so they never reshuffle.
function pineRow(g, view, t, p, y, step, hs, tone, alpha, seedK) {
  if (alpha <= 0.01) return;
  const c = (t * V + view.l) * p;
  const vx = view.l + view.w / 2;
  const rc = vx + t * V;
  const i0 = Math.floor((c - 80) / step);
  const i1 = Math.ceil((c + view.w + 80) / step);
  g.globalAlpha = alpha;
  for (let i = i0; i <= i1; i++) {
    const r = seeded(((i % 9973) + 9973) * 7 + seedK);
    if (r() < 0.18) continue;
    const x = view.l + i * step + r() * step * 0.7 - c;
    if (seedK === 1 && inElkField(rc + (x - vx) / p)) continue;
    const h = hs[Math.floor(r() * hs.length)];
    stamp(g, pineSprite(h, tone, seedK % 3), x, y + r() * 10);
  }
  g.globalAlpha = 1;
}
// The gorge under the viaduct: walls falling away, the frozen river far below, mist.
const GORGE_W = 1400;
const gorgeSprite = () =>
  sprite('tr-gorge', [0, 0, GORGE_W, 520], (g) => {
    g.fillStyle = vgrad(g, 0, 520, [[0, '#0f1828'], [0.5, '#0a111e'], [1, '#05080f']]);
    g.fillRect(0, 0, GORGE_W, 520);
    const r = seeded(41);
    // Far wall: slabs of rock stepping down, lit on their left.
    for (let x = -100; x < GORGE_W + 100; x += 90 + r() * 120) {
      const top = 30 + r() * 80;
      const w = 80 + r() * 140;
      g.fillStyle = '#121c2e';
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x + w * 0.4, top - 10);
      g.lineTo(x + w, top + 14);
      g.lineTo(x + w * 0.9, 520);
      g.lineTo(x + w * 0.05, 520);
      g.fill();
      g.fillStyle = 'rgba(130,150,184,.16)';
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x + w * 0.4, top - 10);
      g.lineTo(x + w * 0.2, 520);
      g.lineTo(x + w * 0.05, 520);
      g.fill();
    }
    // The river, frozen, glinting under the moon.
    g.fillStyle = '#1d2b44';
    g.fillRect(0, 150, GORGE_W, 22);
    g.fillStyle = 'rgba(190,210,240,.55)';
    for (let x = 0; x < GORGE_W; x += 26 + r() * 40) g.fillRect(x, 156 + r() * 10, 10 + r() * 30, 1.2);
    g.fillStyle = vgrad(g, 40, 220, [[0, 'rgba(140,160,196,0)'], [0.55, 'rgba(140,160,196,.42)'], [1, 'rgba(140,160,196,0)']]);
    g.fillRect(0, 40, GORGE_W, 180);
  });
// The frozen falls on the cliff the ledge runs along: columns of ice in ragged lengths, lit blue, the cliff dark round them.
const FALLS_W = 1100;
// The frozen falls, in a real cliff: a ragged top, lit facets, strata, the lip notched where the water came over, columns in clusters of
// their own lengths, a dark recess behind them, the sides dying away so no tile edge shows.
const FALL_LIP = [400, 700];
// The cliff's top line (sprite units); the wolves sit on it.
const fallsTop = (x) => {
  const [a, b] = FALL_LIP;
  const notch = x > a - 40 && x < b + 40 ? 46 * Math.sin(((x - a + 40) / (b - a + 80)) * Math.PI) : 0;
  return -40 + Math.abs(Math.sin(x * 0.0072)) * 70 + Math.sin(x * 0.031) * 9 + notch;
};
const fallsSprite = () =>
  sprite('tr-falls', [0, -80, FALLS_W, 700], (g) => {
    const r = seeded(17);
    const [lipX0, lipX1] = FALL_LIP;
    const topAt = fallsTop;
    const pts = [];
    for (let x = 0; x <= FALLS_W; x += 12) pts.push([x, topAt(x) + (r() - 0.5) * 6]);
    g.fillStyle = '#101827';
    g.beginPath();
    g.moveTo(0, 620);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(FALLS_W, 620);
    g.fill();
    g.save();
    g.clip();
    // The cliff's faces: irregular tall facets scattered (never on a grid), each a jittered polygon a shade lighter or darker, a few
    // ledges holding snow. Low contrast, so it reads as one rock.
    for (let i = 0; i < 46; i++) {
      const cx = -40 + r() * (FALLS_W + 80);
      const cy = topAt(cx) + 40 + r() * 460;
      const w = 30 + r() * 60;
      const hh = 70 + r() * 150;
      const lean = (r() - 0.5) * 20;
      g.fillStyle = r() < 0.55 ? `rgba(120,140,178,${(0.05 + r() * 0.07).toFixed(3)})` : `rgba(0,0,0,${(0.08 + r() * 0.12).toFixed(3)})`;
      g.beginPath();
      const n = 6;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + r() * 0.5;
        g.lineTo(cx + Math.cos(a) * w * (0.6 + r() * 0.4) + Math.sin(a) * lean, cy + Math.sin(a) * hh * 0.5 * (0.7 + r() * 0.3));
      }
      g.closePath();
      g.fill();
    }
    for (let i = 0; i < 12; i++) {
      const x0 = r() * FALLS_W;
      const y0 = topAt(x0) + 60 + r() * 380;
      const len = 30 + r() * 60;
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.beginPath();
      g.moveTo(x0, y0 + 1);
      g.quadraticCurveTo(x0 + len / 2, y0 + 5, x0 + len, y0 + 1);
      g.lineTo(x0 + len, y0 + 3);
      g.quadraticCurveTo(x0 + len / 2, y0 + 9, x0, y0 + 3);
      g.fill();
      g.fillStyle = 'rgba(200,214,236,.35)';
      g.beginPath();
      g.moveTo(x0 + 2, y0 + 1);
      g.quadraticCurveTo(x0 + len / 2, y0 - 3, x0 + len - 2, y0 + 1);
      g.quadraticCurveTo(x0 + len / 2, y0 + 2, x0 + 2, y0 + 1);
      g.fill();
    }
    g.fillStyle = 'rgba(4,8,16,.6)';
    g.beginPath();
    g.moveTo(lipX0 - 10, topAt(lipX0) + 8);
    g.quadraticCurveTo((lipX0 + lipX1) / 2, topAt((lipX0 + lipX1) / 2) + 30, lipX1 + 10, topAt(lipX1) + 8);
    g.lineTo(lipX1 - 20, 600);
    g.lineTo(lipX0 + 20, 600);
    g.fill();
    g.restore();
    g.fillStyle = 'rgba(214,224,240,.85)';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) g.lineTo(x, y - 1);
    for (let k = pts.length - 1; k >= 0; k--) {
      const [x, y] = pts[k];
      g.lineTo(x, y + 3 + Math.abs(Math.sin(x * 0.05)) * (x > lipX0 && x < lipX1 ? 2 : 7));
    }
    g.fill();
    // The frozen fall: one sheet out of the notch, fanning as it drops, its edges ragged with icicles. Fluting of uneven widths and
    // tones (never even stripes), wavy bulge bands where it piled, lit on the moon's side, and a cone of ice at its foot.
    {
      const mid = (lipX0 + lipX1) / 2;
      const top = topAt(mid) + 2;
      const foot = 590;
      const edge = (side, y) => {
        const u = (y - top) / (foot - top);
        return mid + side * (95 + u * 70 + Math.sin(y * 0.045 + side) * 8 + Math.sin(y * 0.13 + side * 2) * 3);
      };
      const ys = [];
      for (let y = top; y <= foot; y += 8) ys.push(y);
      const sheet = () => {
        g.beginPath();
        for (const y of ys) g.lineTo(edge(-1, y), y);
        for (let k = ys.length - 1; k >= 0; k--) g.lineTo(edge(1, ys[k]), ys[k]);
        // Its top follows the notch's own lip, never a ruled line.
        for (let x = edge(1, top); x >= edge(-1, top); x -= 6) g.lineTo(x, Math.max(top - 30, Math.min(top + 10, topAt(x) + 2)));
        g.closePath();
      };
      g.fillStyle = hgrad(g, mid - 170, mid + 170, [[0, '#dbe8f5'], [0.35, '#b2c9e2'], [0.7, '#89a6c8'], [1, '#5d7aa2']]);
      sheet();
      g.fill();
      g.save();
      sheet();
      g.clip();
      // Fluting: soft vertical bands, each its own width and tone, wandering a little down the fall.
      for (let x = mid - 180; x < mid + 180; x += 6 + r() * 16) {
        const w = 3 + r() * 9;
        const lightBand = r() < 0.5;
        g.fillStyle = lightBand ? `rgba(255,255,255,${(0.08 + r() * 0.16).toFixed(3)})` : `rgba(40,64,100,${(0.06 + r() * 0.12).toFixed(3)})`;
        const ph = r() * 6;
        const y0 = top + r() * 60;
        const y1 = foot - r() * 120;
        g.beginPath();
        for (let y = y0; y <= y1; y += 14) g.lineTo(x + Math.sin(y * 0.02 + ph) * 3 + ((y - top) / (foot - top)) * (x - mid) * 0.45, y);
        for (let y = y1; y >= y0; y -= 14) g.lineTo(x + w + Math.sin(y * 0.02 + ph) * 3 + ((y - top) / (foot - top)) * (x + w - mid) * 0.45, y);
        g.closePath();
        g.fill();
      }
      // Bulge bands: a wavy lit lip with a shade under it, at uneven heights.
      for (let y = top + 50 + r() * 30; y < foot - 40; y += 55 + r() * 60) {
        const L0 = edge(-1, y);
        const W0 = edge(1, y) - L0;
        const l = L0 + W0 * r() * 0.4;
        const rr2 = l + W0 * (0.3 + r() * 0.4);
        g.fillStyle = 'rgba(30,52,86,.3)';
        g.beginPath();
        for (let x = l; x <= rr2; x += 10) g.lineTo(x, y + 4 + Math.sin(x * 0.07 + y) * 3);
        for (let x = rr2; x >= l; x -= 10) g.lineTo(x, y + 12 + Math.sin(x * 0.05 + y) * 4);
        g.fill();
        g.fillStyle = 'rgba(250,252,255,.45)';
        g.beginPath();
        for (let x = l; x <= rr2; x += 10) g.lineTo(x, y + Math.sin(x * 0.07 + y) * 3);
        for (let x = rr2; x >= l; x -= 10) g.lineTo(x, y + 3 + Math.sin(x * 0.07 + y) * 3);
        g.fill();
      }
      g.restore();
      // Ragged icicle fringes down both edges.
      for (const side of [-1, 1]) {
        for (let y = top + 20; y < foot - 30; y += 10 + r() * 16) {
          const x = edge(side, y);
          const len = 10 + r() * 34;
          g.fillStyle = side < 0 ? 'rgba(220,234,248,.85)' : 'rgba(120,148,186,.8)';
          g.beginPath();
          g.moveTo(x - 2.5, y);
          g.lineTo(x + 2.5, y);
          g.lineTo(x + side * (1 + r() * 3), y + len);
          g.fill();
        }
      }
      g.fillStyle = 'rgba(206,224,242,.8)';
      g.beginPath();
      g.moveTo(mid - 230, 612);
      g.quadraticCurveTo(mid - 120, foot - 20, mid - 10, foot - 30);
      g.quadraticCurveTo(mid + 110, foot - 24, mid + 240, 612);
      g.fill();
    }
    for (let k = 0; k < 18; k++) {
      const ix = r() < 0.5 ? r() * (lipX0 - 40) : lipX1 + 40 + r() * (FALLS_W - lipX1 - 40);
      const iy = topAt(ix) + 4;
      for (let j = 0; j < 3; j++) {
        g.fillStyle = 'rgba(214,230,246,.75)';
        g.beginPath();
        g.moveTo(ix + j * 4, iy);
        g.lineTo(ix + j * 4 + 3, iy);
        g.lineTo(ix + j * 4 + 1.5, iy + 6 + r() * 14);
        g.fill();
      }
    }
    g.fillStyle = 'rgba(190,212,236,.55)';
    g.beginPath();
    g.ellipse((lipX0 + lipX1) / 2, 596, 200, 14, 0, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = hgrad(g, 0, FALLS_W, [[0, 'rgba(0,0,0,0)'], [0.16, 'rgba(0,0,0,1)'], [0.84, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(0, -80, FALLS_W, 700);
    g.globalCompositeOperation = 'source-over';
  });
// A pylon of the power line to the hotel (wires.js's line, far off): a lattice with its back face in shade.
const pylonSprite = () =>
  sprite('tr-pylon', [-40, -280, 80, 284], (g) => {
    for (const [dx, c, w] of [[4, '#0b111c', 1.4], [0, '#141d2e', 1.8]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-26 + dx, 0);
      g.lineTo(-6 + dx, -270);
      g.lineTo(6 + dx, -270);
      g.lineTo(26 + dx, 0);
      for (let y = -20; y > -260; y -= 26) {
        const k = 1 + y / 290;
        g.moveTo(-6 - 20 * k + dx, y);
        g.lineTo(6 + 20 * k + dx, y - 26);
        g.moveTo(6 + 20 * k + dx, y);
        g.lineTo(-6 - 20 * k + dx, y - 26);
      }
      g.moveTo(-34 + dx, -236);
      g.lineTo(34 + dx, -236);
      g.moveTo(-26 + dx, -200);
      g.lineTo(26 + dx, -200);
      g.stroke();
    }
    g.fillStyle = 'rgba(220,60,40,.9)';
    g.fillRect(-1.5, -276, 3, 3);
  });

// ---------- The ground beside the track (route-fixed, full speed) ----------
const GROUND_Y = RAIL + 8;
const TRACK_W = 420;
// The embankment's top: snow over ballast, the trampled shoulder, the drift line at the back; its front the cut slope down.
const bankTop = () =>
  sprite('tr-banktop', [0, 0, TRACK_W, 2 * 60], (g) => {
    const r = seeded(3);
    g.fillStyle = vgrad(g, 0, 120, [[0, '#8f9db5'], [0.3, '#b9c5d8'], [0.7, '#c9d3e3'], [1, '#d9e1ec']]);
    g.fillRect(0, 0, TRACK_W, 120);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = 'rgba(70,84,110,.18)';
      g.beginPath();
      g.ellipse(r() * TRACK_W, 20 + r() * 90, 18 + r() * 40, 3 + r() * 3, 0, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(40,46,58,.5)';
      g.fillRect(r() * TRACK_W, 40 + r() * 70, 2 + r() * 3, 1.5);
    }
  });
const bankFront = () =>
  sprite('tr-bankfront', [0, 0, TRACK_W, 420], (g) => {
    g.fillStyle = vgrad(g, 0, 420, [[0, '#2a364d'], [0.12, '#1a2335'], [0.5, '#0e1420'], [1, '#070a10']]);
    g.fillRect(0, 0, TRACK_W, 420);
    const r = seeded(19);
    // Rock knuckling through the snow of the cutting, lit on its left, packed snow in its joints.
    for (let i = 0; i < 9; i++) {
      const x = r() * TRACK_W;
      const y = 22 + r() * 120;
      const w = 30 + r() * 60;
      g.fillStyle = '#141b29';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w * 0.6, y - 6);
      g.lineTo(x + w, y + 10);
      g.lineTo(x + w * 0.8, y + 30);
      g.lineTo(x + w * 0.1, y + 26);
      g.fill();
      g.fillStyle = 'rgba(150,168,200,.22)';
      g.fillRect(x + 2, y + 1, w * 0.5, 2);
    }
    g.fillStyle = '#c8d2e2';
    g.beginPath();
    g.moveTo(0, 0);
    for (let x = 0; x <= TRACK_W; x += 10) g.lineTo(x, 6 + Math.abs(Math.sin(x * 0.05)) * 5);
    g.lineTo(TRACK_W, 0);
    g.fill();
  });
// The viaduct's deck and its arches going down into the gorge.
const ARCH = 210;
const archSprite = () =>
  sprite('tr-arch', [0, -6, ARCH, 560], (g) => {
    const r = seeded(23);
    g.fillStyle = '#20293a';
    g.fillRect(0, 0, ARCH, 26);
    g.fillStyle = vgrad(g, 0, 26, [[0, '#4a566c'], [1, '#262f40']]);
    g.fillRect(0, 0, ARCH, 6);
    g.fillStyle = '#c9d3e3';
    g.fillRect(0, -4, ARCH, 4);
    // The pier and the arch's soffit, voussoirs round it.
    g.fillStyle = '#18202f';
    g.beginPath();
    g.moveTo(0, 26);
    g.lineTo(ARCH, 26);
    g.lineTo(ARCH, 560);
    g.lineTo(ARCH - 46, 560);
    g.lineTo(ARCH - 46, 120);
    g.quadraticCurveTo(ARCH / 2, 40, 46, 120);
    g.lineTo(46, 560);
    g.lineTo(0, 560);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 1;
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      g.beginPath();
      g.moveTo(ARCH / 2 + Math.cos(a) * 64, 124 + Math.sin(a) * 84);
      g.lineTo(ARCH / 2 + Math.cos(a) * 80, 124 + Math.sin(a) * 100);
      g.stroke();
    }
    // Courses on the pier, quiet, lit on the left face.
    for (let y = 140; y < 560; y += 22) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(0, y, 46, 1);
      g.fillRect(ARCH - 46, y, 46, 1);
    }
    g.fillStyle = 'rgba(150,170,205,.24)';
    g.fillRect(0, 26, 10, 534);
    g.fillRect(ARCH - 46, 26, 10, 534);
    g.fillStyle = 'rgba(214,226,240,.55)';
    for (let y = 150; y < 520; y += 66) g.fillRect(0, y, 46, 2);
    g.fillStyle = vgrad(g, 200, 560, [[0, 'rgba(8,12,20,0)'], [1, 'rgba(8,12,20,.75)']]);
    g.fillRect(0, 200, ARCH, 360);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = 'rgba(214,226,240,.7)';
      g.fillRect(r() * ARCH, 26 + r() * 4, 6 + r() * 14, 1.5);
    }
  });
// ---------- The cars ----------
const W_R = 13;
const WHEEL_Y = RAIL - W_R;
const wheelSprite = (k) =>
  sprite(`tr-wheel${k}`, [-W_R - 1, -W_R - 1, 2 * W_R + 2, 2 * W_R + 2], (g) => {
    g.fillStyle = '#07080b';
    g.beginPath();
    g.arc(0, 0, W_R, 0, TAU);
    g.fill();
    g.strokeStyle = '#3b414c';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, W_R - 2.5, 0, TAU);
    g.stroke();
    g.strokeStyle = '#2a2f38';
    g.lineWidth = 1.6;
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * TAU + (k / 6) * (TAU / 6);
      g.beginPath();
      g.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
      g.lineTo(Math.cos(a) * (W_R - 3), Math.sin(a) * (W_R - 3));
      g.stroke();
    }
    g.fillStyle = '#58606d';
    g.beginPath();
    g.arc(0, 0, 3, 0, TAU);
    g.fill();
    // The moon's glint on the tyre.
    g.strokeStyle = 'rgba(200,214,236,.45)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, W_R - 0.6, Math.PI * 1.05, Math.PI * 1.45);
    g.stroke();
  });
// The underframe and the two bogies of a car (on the front plane), from its body's foot down to the wheels.
function underSprite(car, foot) {
  return sprite(`tr-under-${car.k}`, [car.x - 4, foot - 2, car.w + 8, RAIL - foot + 6], (g) => {
    const x0 = car.x + 10;
    const x1 = car.x + car.w - 10;
    g.fillStyle = '#0a0c10';
    g.fillRect(x0, foot, x1 - x0, 10);
    g.fillStyle = 'rgba(120,130,150,.18)';
    g.fillRect(x0, foot, x1 - x0, 1);
    // Equipment hung under the middle: the brake cylinder, a tank, rods.
    g.fillStyle = '#121419';
    rr(g, car.x + car.w * 0.38, foot + 8, 46, 12, 3);
    g.fill();
    rr(g, car.x + car.w * 0.55, foot + 8, 30, 14, 6);
    g.fill();
    g.strokeStyle = '#1d2128';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(car.x + 70, foot + 14);
    g.lineTo(car.x + car.w - 70, foot + 14);
    g.stroke();
    for (const bx of [car.x + 62, car.x + car.w - 62]) {
      g.fillStyle = '#181b21';
      rr(g, bx - 36, WHEEL_Y - 9, 72, 13, 3);
      g.fill();
      g.fillStyle = 'rgba(140,150,170,.22)';
      g.fillRect(bx - 34, WHEEL_Y - 9, 68, 1);
      // Springs.
      g.strokeStyle = '#2b3039';
      g.lineWidth = 1.4;
      for (const s of [-1, 1]) {
        g.beginPath();
        for (let k = 0; k < 5; k++) g.lineTo(bx + s * 6 + (k % 2 ? 3 : -3), WHEEL_Y - 9 - k * 2.2);
        g.stroke();
      }
    }
  });
}
// The car's dressing that never changes, painted flat in world units and laid on the front plane.
const frontCache = new Map();

// ---------- Car painters: each draws its front face (z = -DZ plane, world units), its top (seen from above) and its ends ----------
// van: the brake van. Its back deck (`deck` long) with a rail at the back edge and the brazier; the body with the roof you land on.
const VAN = carOf('van');
// Nov 28, later (Adrian): the open car behind the van, where you land.
const DROP = carOf('drop');
const FLAT = carOf('flat');
const DINING = carOf('dining');
const PARLOUR = carOf('parlour');
// The two royal cars (Nov 28, Adrian: the dining car "cheap and short", taller and more elegant, and a second one, similar but different).
// Mine, unseen: the dining car in oxblood damask and walnut, arched windows, red drapes, a laid table under two chandeliers and the card
// table at its front; the parlour in bottle-green stripe and ebony, square windows under fanlights, green drapes, a grand piano at its
// back, a sofa, the bar and its mirror at its front, one big chandelier, roof ventilators, three-axle bogies.
// Nov 28, later: the saloon is the third (his study: walnut, tooled leather, navy drapes).
const ROYAL = (car) => car.k === 'dining' || car.k === 'parlour' || car.k === 'saloon';
const CUTAWAY = (car) => ROYAL(car) || car.k === 'saloon';
const LOOK = {
  // Nov 28, later: the chandeliers moved clear of the hatch (its shaft comes down the middle).
  dining: { wall: '#4a1a17', wallDk: '#33100e', wood: '#3a2416', woodHi: '#6a4428', drape: '#6e1f1a', drapeDk: '#43110e', n: 5, ww: 50, dado: 32, chand: [0.23, 0.68] },
  parlour: { wall: '#173a2e', wallDk: '#0e271f', wood: '#1c1512', woodHi: '#47362a', drape: '#1f4c3b', drapeDk: '#10302a', n: 4, ww: 66, dado: 40, skip: 3, chand: [0.28] },
  saloon: { wall: '#3a2818', wallDk: '#2a1c10', wood: '#1e140b', woodHi: '#4e3420', drape: '#1c2a44', drapeDk: '#111a2c', n: 4, ww: 54, dado: 34, skip: 1, chand: [] },
};
// The far wall's glass: the saloon's low lights, the dining car's tall arches, the parlour's windows with a fanlight over each.
const winBox = (car) =>
  car.k === 'dining' ? { y: car.top + 30, h: 54, arch: true } : car.k === 'parlour' ? { y: car.top + 36, h: 46, fan: 14 } : { y: car.top + 26, h: 32 };
function winPath(g, car, wx, ww) {
  const b = winBox(car);
  if (b.arch) {
    g.moveTo(wx, b.y + b.h);
    g.lineTo(wx, b.y + ww / 2);
    g.arc(wx + ww / 2, b.y + ww / 2, ww / 2, Math.PI, 0);
    g.lineTo(wx + ww, b.y + b.h);
    g.closePath();
  } else g.roundRect(wx, b.y, ww, b.h, car.k === 'saloon' ? 5 : 2);
  if (b.fan) g.roundRect(wx, b.y - b.fan - 4, ww, b.fan, 2);
}
const OPEN = carOf('open');
const ENGINE = carOf('engine');
const BODY_FOOT = DECK + 12;

function paintVanFront(g) {
  const c = VAN;
  const bx = c.x + c.deck;
  lacquer(g, bx, c.x + c.w, c.top, BODY_FOOT, 3, { panel: 52 });
  // Its door, the windows (dim: nobody's in), the lettering.
  g.fillStyle = '#07080b';
  rr(g, bx + 10, c.top + 16, 26, BODY_FOOT - c.top - 18, 2);
  g.fill();
  g.strokeStyle = P.gold;
  g.lineWidth = 1;
  g.stroke();
  for (const wx of [bx + 76, bx + 150, bx + 236]) {
    g.fillStyle = '#0a0d14';
    rr(g, wx, c.top + 16, 30, 20, 3);
    g.fill();
    g.fillStyle = 'rgba(120,140,180,.18)';
    g.fillRect(wx + 2, c.top + 17, 12, 2);
    g.strokeStyle = P.gold;
    g.lineWidth = 1;
    rr(g, wx, c.top + 16, 30, 20, 3);
    g.stroke();
  }
  letters(g, 'B·V 07', bx + 200, BODY_FOOT - 16, 8);
  for (const wx of [bx + 76, bx + 150, bx + 236]) {
    g.fillStyle = 'rgba(240,170,90,.16)';
    g.fillRect(wx + 3, c.top + 26, 24, 8);
  }
  // Handrails along the side, on stand-off brackets, gold.
  g.strokeStyle = P.gold;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(bx + 44, c.top + 44);
  g.lineTo(bx + 64, c.top + 44);
  g.moveTo(c.x + c.w - 20, c.top + 14);
  g.lineTo(c.x + c.w - 20, BODY_FOOT - 8);
  g.stroke();
  g.fillStyle = 'rgba(255,230,170,.4)';
  g.fillRect(c.x + c.w - 21, c.top + 14, 0.6, BODY_FOOT - c.top - 22);
  // Grab irons up the back end of the body, beside the door.
  for (let y = c.top + 18; y < BODY_FOOT - 6; y += 11) {
    g.fillStyle = '#0a0b0e';
    g.fillRect(bx + 2, y, 7, 1.6);
  }
  // The red tail lamp at the back corner, in its deep housing.
  g.fillStyle = '#0a0b0e';
  rr(g, bx - 10, c.top + 10, 9, 12, 2);
  g.fill();
  g.fillStyle = '#d23a2a';
  g.beginPath();
  g.arc(bx - 5.5, c.top + 16, 3, 0, TAU);
  g.fill();
  g.fillStyle = '#ff9a80';
  g.fillRect(bx - 6.5, c.top + 15, 1.5, 1.5);
  // The brake wheel on its column at the deck's back edge.
  g.strokeStyle = '#2b3039';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(c.x + 58, DECK);
  g.lineTo(c.x + 58, DECK - 28);
  g.stroke();
  g.strokeStyle = '#4a515d';
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(c.x + 58, DECK - 30, 8, 2.6, 0, 0, TAU);
  g.stroke();
  // The roof's overhang and its lip of snow.
  g.fillStyle = P.roof;
  g.fillRect(bx - 4, c.top - 2, c.w - c.deck + 8, 6);
  snowLip(g, bx - 4, c.x + c.w + 4, c.top, 11);
  // The deck: its sill, a step down at the back.
  g.fillStyle = '#0d0f13';
  g.fillRect(c.x, DECK, c.deck, 12);
  g.fillStyle = P.gold;
  g.fillRect(c.x, DECK + 3, c.deck, 1);
  snowLip(g, c.x, c.x + c.deck, DECK, 12, 3);
  g.fillStyle = '#1a1d23';
  g.fillRect(c.x + 4, DECK + 12, 16, 3);
  g.fillRect(c.x + 4, DECK + 20, 16, 3);
}
// Nov 28 (Adrian: the crate car "looks so cheap", upgrade everything; /rate). Mine, unseen: a fish-belly side sill (a deep riveted girder
// dropping between the trucks, web stiffeners, stake pockets), framed crates (boards each their own tone and grain, a frame with nail
// heads, a brace, steel bands with seals, corner irons, a stencil and a tag on the big faces), chains lashing each stack to the deck, the
// top row under a roped tarp (no zigzag hem), tops with drifts, rope and a lashing ring.
function paintFlatFront(g, car, num = 'F · 12') {
  const x0 = car.x;
  const x1 = car.x + car.w;
  const b0 = x0 + 104;
  const b1 = x1 - 104;
  const sm = (u) => u * u * (3 - 2 * u);
  const belly = (x) => BODY_FOOT + 11 * sm(clamp01((x - b0) / 40)) * sm(clamp01((b1 - x) / 40));
  // The girder: its web in shade, the top flange lit by the moon, the belly's bottom flange catching a little light from the snow.
  g.fillStyle = vgrad(g, DECK, BODY_FOOT + 11, [[0, '#30353f'], [0.25, '#1d2128'], [1, '#0d0f13']]);
  g.beginPath();
  g.moveTo(x0, DECK);
  g.lineTo(x1, DECK);
  for (let x = x1; x >= x0; x -= 4) g.lineTo(x, belly(x));
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(150,164,192,.35)';
  g.fillRect(x0 + 1, DECK + 3.2, car.w - 2, 1);
  for (let x = x0; x < x1; x += 4) {
    g.fillStyle = 'rgba(120,132,156,.3)';
    g.fillRect(x, belly(x) - 1.6, 4, 1);
  }
  // Web stiffeners, each a narrow plate lit on its left, between the flanges.
  for (let x = x0 + 26; x < x1 - 20; x += 38) {
    const yb = belly(x + 2) - 2;
    g.fillStyle = '#262a33';
    g.fillRect(x, DECK + 5, 4, yb - DECK - 5);
    g.fillStyle = 'rgba(150,164,192,.22)';
    g.fillRect(x, DECK + 5, 0.8, yb - DECK - 5);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x + 4, DECK + 5, 1, yb - DECK - 5);
  }
  // Rivets along both flanges, the lower row following the belly.
  for (let x = x0 + 6; x < x1 - 4; x += 9) {
    for (const y of [DECK + 6, belly(x) - 4]) {
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(x, y + 0.6, 1.5, 1.5);
      g.fillStyle = 'rgba(160,172,196,.4)';
      g.fillRect(x, y, 1.1, 1.1);
    }
  }
  // Stake pockets hung on the top flange, each a little iron box, dark inside, a lit rim.
  for (let x = x0 + 16; x < x1 - 12; x += 64) {
    g.fillStyle = '#16191f';
    rr(g, x - 1, DECK + 2, 9, 8, 1.5);
    g.fill();
    g.fillStyle = '#050608';
    g.fillRect(x + 1.5, DECK + 3, 4, 3);
    g.fillStyle = 'rgba(170,182,206,.4)';
    g.fillRect(x - 1, DECK + 2, 9, 0.8);
  }
  // The car's number in gold on the belly, small; frost along the bottom flange.
  letters(g, num, (b0 + b1) / 2, BODY_FOOT + 7, 7);
  snowLip(g, x0, x1, DECK, car.x + 5, 3);
}
// A crate's face (the fronts, and the ends carried round the corner: x 0, a narrow w). Boards across, each its own tone and grain, a
// frame round them with nail heads, a brace, two steel bands with their seals, iron at the corners; a stencil and a tag on a big face.
// `top`: the top row, under the tarp.
function paintCrate(g, x, w, y, h, top, seed) {
  const r = seeded(seed + 3);
  const tones = ['#6d5639', '#5f4a31', '#78603f', '#665136', '#58452e'];
  // Boards.
  const bh = h / 5;
  for (let k = 0; k < 5; k++) {
    const by = y + k * bh;
    g.fillStyle = tones[(k + seed) % tones.length];
    g.fillRect(x, by, w, bh + 0.5);
    // Grain: long thin streaks, a knot now and then.
    for (let m = 0; m < Math.max(2, w / 22); m++) {
      const gx = x + r() * w;
      const gy = by + 1.5 + r() * (bh - 3);
      g.fillStyle = 'rgba(30,20,10,.22)';
      g.fillRect(gx, gy, 8 + r() * 22, 0.6);
    }
    if (r() < 0.35 && w > 40) {
      g.fillStyle = 'rgba(30,18,8,.55)';
      g.beginPath();
      g.ellipse(x + 10 + r() * (w - 20), by + bh / 2, 2, 1.3, 0, 0, TAU);
      g.fill();
    }
    // The seam under the board: dark gap, a lit lip on the board below.
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, by + bh - 0.8, w, 0.8);
    g.fillStyle = 'rgba(230,200,150,.12)';
    g.fillRect(x, by + bh, w, 0.6);
  }
  // The frame round the face: darker boards, lit along the top and left (the moon), nail heads at the corners and along it.
  const fw = Math.min(5, w * 0.14);
  g.fillStyle = P.woodDk;
  g.fillRect(x, y, w, fw);
  g.fillRect(x, y + h - fw, w, fw);
  g.fillRect(x, y, fw, h);
  g.fillRect(x + w - fw, y, fw, h);
  g.fillStyle = 'rgba(220,196,150,.22)';
  g.fillRect(x, y, w, 0.8);
  g.fillRect(x, y, 0.8, h);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x + fw, y + fw, w - fw * 2, 1);
  for (const [nx, ny] of [[x + fw / 2, y + fw / 2], [x + w - fw / 2, y + fw / 2], [x + fw / 2, y + h - fw / 2], [x + w - fw / 2, y + h - fw / 2]]) {
    g.fillStyle = '#2a2a2c';
    g.fillRect(nx - 0.8, ny - 0.8, 1.6, 1.6);
  }
  // The brace: one board corner to corner inside the frame, its own lit edge.
  if (w > 40) {
    const up = seed % 2 ? 1 : -1;
    const ax = x + fw;
    const bx = x + w - fw;
    const ay = up > 0 ? y + h - fw - 3 : y + fw + 3;
    const byy = up > 0 ? y + fw + 3 : y + h - fw - 3;
    g.strokeStyle = '#4f3c27';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, byy);
    g.stroke();
    g.strokeStyle = 'rgba(220,196,150,.2)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(ax, ay - 2);
    g.lineTo(bx, byy - 2);
    g.stroke();
  }
  // A stencil and a tag on the big faces only.
  if (w > 60) {
    g.font = '700 6px Sora, sans-serif';
    g.textAlign = 'center';
    if ('letterSpacing' in g) g.letterSpacing = '1.5px';
    g.fillStyle = 'rgba(14,10,6,.55)';
    g.fillText(seed % 3 ? 'GRAND HOTEL' : 'FRAGILE', x + w / 2, y + h * 0.62);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.textAlign = 'left';
    if (seed % 2 === 0) {
      const tx = x + w - fw - 15;
      const ty = y + fw + 4;
      g.fillStyle = '#c9bfa6';
      g.save();
      g.translate(tx, ty);
      g.rotate(0.12);
      g.fillRect(0, 0, 10, 7);
      g.fillStyle = 'rgba(60,50,40,.5)';
      g.fillRect(2, 2, 6, 0.6);
      g.fillRect(2, 4, 4, 0.6);
      g.restore();
    }
  }
  // Two steel bands round it, a seal on each, catching the moon.
  // Out at the ends of a big face, so the stencil sits clear between them.
  for (const u of w > 80 ? [0.11, 0.89] : w > 40 ? [0.22, 0.78] : [0.5]) {
    const sx = x + w * u;
    g.fillStyle = '#3e434c';
    g.fillRect(sx - 1.2, y, 2.4, h);
    g.fillStyle = 'rgba(190,200,220,.35)';
    g.fillRect(sx - 1.2, y, 0.7, h);
    g.fillStyle = '#5a606b';
    g.fillRect(sx - 2, y + h * 0.7, 4, 3.5);
  }
  // Iron at the corners.
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    g.fillStyle = '#23262c';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + dx * 7, cy);
    g.lineTo(cx + dx * 7, cy + dy * 2);
    g.lineTo(cx + dx * 2, cy + dy * 2);
    g.lineTo(cx + dx * 2, cy + dy * 7);
    g.lineTo(cx, cy + dy * 7);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(170,180,200,.4)';
    g.fillRect(cx + dx * 3.5 - 0.5, cy + dy * 1 - 0.5, 1, 1);
  }
  // Its foot in shade, frost in the bottom corners.
  g.fillStyle = vgrad(g, y + h - 8, y + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x, y + h - 8, w, 8);
  if (top) tarp(g, x, w, y, h, seed);
}
// The tarp: canvas pulled over the top and down the face, its edge hanging in soft swags between the ties, folds as soft light and
// dark, the ropes from each tie down the face, the snow along the top. Nov 28, later: one over a whole stack's top row.
function tarp(g, x, w, y, h, seed) {
  const ties = Math.max(2, Math.round(w / 30));
  const hem = (u) => 13 + 4 * Math.abs(Math.sin(u * Math.PI * ties));
  g.fillStyle = vgrad(g, y - 1, y + 18, [[0, '#3a4452'], [0.5, '#2b333f'], [1, '#222831']]);
  g.beginPath();
  g.moveTo(x - 3, y - 1);
  g.lineTo(x + w + 3, y - 1);
  for (let k = 0; k <= 24; k++) {
    const u = 1 - k / 24;
    g.lineTo(x - 3 + u * (w + 6), y + hem(u));
  }
  g.closePath();
  g.fill();
  for (let k = 0; k < ties * 2; k++) {
    const fx = x + ((k + 0.5) / (ties * 2)) * w;
    g.fillStyle = k % 2 ? 'rgba(10,12,18,.25)' : 'rgba(150,166,196,.14)';
    g.beginPath();
    g.ellipse(fx, y + 7, 2.2, 6, 0, 0, TAU);
    g.fill();
  }
  // The hem's own lit edge.
  g.strokeStyle = 'rgba(150,166,196,.28)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let k = 0; k <= 24; k++) {
    const u = k / 24;
    g.lineTo(x - 3 + u * (w + 6), y + hem(u) - 0.5);
  }
  g.stroke();
  // The ties: an eyelet at each, a rope down the face to the band's foot.
  for (let k = 0; k <= ties; k++) {
    const tx = x - 1 + (k / ties) * (w + 2);
    g.fillStyle = '#8a8f98';
    g.beginPath();
    g.arc(tx, y + 13, 1.1, 0, TAU);
    g.fill();
    g.strokeStyle = '#7a6544';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(tx, y + 13);
    g.quadraticCurveTo(tx + (k < ties / 2 ? 2 : -2), y + h * 0.6, tx + (k < ties / 2 ? 3 : -3), y + h - 2);
    g.stroke();
  }
  snowLip(g, x - 3, x + w + 3, y, seed + 4, 3);
}
// Chains from the top of each stack down to the deck's stake pockets, either side, slack links catching the moon.
function lashings(g) {
  for (const [x, w, n] of CRATES) {
    const top = DECK - CRATE_H * n;
    // A stack flush with the car's end gets no chain on that side (it would hang over the gap).
    // Nov 28, later: nor where its neighbour stands (the load is packed; chains only drop into the well).
    const open = (b) => b > FLAT.x + 4 && b < FLAT.x + FLAT.w - 4 && !CRATES.some(([x2, w2]) => b > x2 && b < x2 + w2);
    for (const [ax, bx] of [[x + 5, x - 10], [x + w - 5, x + w + 10]].filter(([, b]) => open(b))) {
      const ay = top + 18;
      const by = DECK + 4;
      const len = Math.hypot(bx - ax, by - ay);
      const steps = Math.floor(len / 3.2);
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const px = mix(ax, bx, u) + Math.sin(u * Math.PI) * 2;
        const py = mix(ay, by, u);
        g.fillStyle = '#2b2f37';
        g.beginPath();
        g.ellipse(px, py, k % 2 ? 0.9 : 1.6, k % 2 ? 1.6 : 1, 0, 0, TAU);
        g.fill();
        if (k % 2 === 0) {
          g.fillStyle = 'rgba(180,190,212,.45)';
          g.fillRect(px - 1, py - 0.8, 0.8, 0.8);
        }
      }
      // The hook at its foot, in the pocket.
      g.fillStyle = '#1a1d23';
      g.fillRect(bx - 2, by - 2, 4, 4);
    }
  }
}
// Nov 28, later (Adrian: "lots of crates"): each row of a stack is several crates of its own widths, the rows staggered like brickwork,
// one tarp roped over the stack's top row.
function crateCuts(x, w, row, seed) {
  const r = seeded(seed);
  const n = Math.max(1, Math.round(w / 60));
  const step = w / n;
  const cuts = [];
  for (let k = row % 2 ? 0.5 : 1; k < n; k++) cuts.push(x + (k + (r() - 0.5) * 0.35) * step);
  return [x, ...cuts.filter((c) => c > x + 24 && c < x + w - 24), x + w];
}
// Nov 28, later (Adrian: "add variations on those boxes, like the crown, Parcademy, etc"): the Boss's freight from every house he runs.
// Mine, unseen: which kinds, their looks, the order. `plank` the hotel's crate above; the rest below. Each piece's kind is fixed by its
// stack, row and place, so an end carried round the corner is the same kind as the front piece at that corner.
const LOAD = ['plank', 'crown', 'wine', 'academy', 'strong', 'plank', 'keg', 'crown', 'academy', 'wine', 'strong', 'plank'];
// Spread so no piece matches its neighbour, across the stacks' seams too (searched, Nov 28).
const loadOf = (i, k, m) => LOAD[(i + k + m * 2) % LOAD.length];
// A stencil, shrunk to fit the face.
function stencil(g, text, cx, cy, maxW, fill, size = 6, font = '700') {
  g.textAlign = 'center';
  if ('letterSpacing' in g) g.letterSpacing = '1px';
  let s = size;
  g.font = `${font} ${s}px Sora, sans-serif`;
  while (s > 3.5 && (g.measureText?.(text).width ?? 0) > maxW) g.font = `${font} ${(s -= 0.5)}px Sora, sans-serif`;
  g.fillStyle = fill;
  g.fillText(text, cx, cy);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.textAlign = 'left';
}
// A face's edge: lit along the top and left (the moon), dark along the bottom and right, its foot in shade.
function faceEdge(g, x, y, w, h) {
  g.fillStyle = 'rgba(220,226,240,.2)';
  g.fillRect(x, y, w, 0.8);
  g.fillRect(x, y, 0.8, h);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x, y + h - 1, w, 1);
  g.fillRect(x + w - 1, y, 1, h);
  g.fillStyle = vgrad(g, y + h - 8, y + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x, y + h - 8, w, 8);
}
function cornerCaps(g, x, y, w, h, fill, lit) {
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + dx * 6, cy);
    g.lineTo(cx, cy + dy * 6);
    g.closePath();
    g.fill();
    g.fillStyle = lit;
    g.fillRect(cx + dx * 1.5 - 0.5, cy + dy * 1.5 - 0.5, 1, 1);
  }
}
// The Crown's: black lacquer, a gilt rule inset, gilt corners, the crown and the name.
function crownCase(g, x, w, y, h) {
  g.fillStyle = P.lac2;
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(58,68,88,.35)';
  g.fillRect(x + 2, y + 2, w - 4, h * 0.35);
  g.strokeStyle = P.gold;
  g.lineWidth = 0.9;
  g.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
  cornerCaps(g, x, y, w, h, P.gold, 'rgba(255,240,200,.7)');
  if (w > 26) {
    const cx = x + w / 2;
    const cy = y + h * (w > 56 ? 0.4 : 0.5);
    g.fillStyle = P.goldHi;
    g.beginPath();
    g.moveTo(cx - 7, cy + 3);
    g.lineTo(cx - 7, cy - 3);
    g.lineTo(cx - 3.5, cy);
    g.lineTo(cx, cy - 5);
    g.lineTo(cx + 3.5, cy);
    g.lineTo(cx + 7, cy - 3);
    g.lineTo(cx + 7, cy + 3);
    g.closePath();
    g.fill();
    g.fillStyle = P.gold;
    g.fillRect(cx - 7, cy + 3.6, 14, 1.4);
    if (w > 56) stencil(g, 'THE CROWN', cx, y + h * 0.74, w - 14, P.gold, 5.5);
  }
  faceEdge(g, x, y, w, h);
}
// The Winery's: open slats, straw between them, the necks of bottles in gold foil showing over the top slat, a burned stamp.
function wineCrate(g, x, w, y, h, seed) {
  const r = seeded(seed + 17);
  g.fillStyle = '#1a120b';
  g.fillRect(x, y, w, h);
  for (let k = 0; k < w / 3; k++) {
    g.strokeStyle = k % 2 ? 'rgba(150,124,70,.55)' : 'rgba(110,90,52,.6)';
    g.lineWidth = 0.7;
    g.beginPath();
    const sx = x + r() * w;
    const sy = y + 4 + r() * (h - 8);
    g.moveTo(sx, sy);
    g.lineTo(sx + 4 + r() * 6, sy + (r() - 0.5) * 4);
    g.stroke();
  }
  // Bottle necks in the gap under the top board.
  if (w > 26)
    for (let bx = x + 8; bx < x + w - 8; bx += 9) {
      g.fillStyle = '#16241a';
      g.fillRect(bx, y + 5, 4, 8);
      g.fillStyle = P.gold;
      g.fillRect(bx - 0.4, y + 4, 4.8, 3);
      g.fillStyle = 'rgba(255,236,190,.5)';
      g.fillRect(bx, y + 4, 1, 3);
    }
  // Three slats, gaps between, two posts.
  const tones = ['#7a6142', '#6b5439', '#806746'];
  for (const [k, sy, sh] of [[0, y, 4], [1, y + 14, 12], [2, y + h - 14, 14]]) {
    g.fillStyle = tones[(k + seed) % 3];
    g.fillRect(x, sy, w, sh);
    g.fillStyle = 'rgba(240,210,160,.14)';
    g.fillRect(x, sy, w, 0.7);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, sy + sh - 0.8, w, 0.8);
  }
  g.fillStyle = P.woodDk;
  g.fillRect(x, y, 5, h);
  g.fillRect(x + w - 5, y, 5, h);
  if (w > 50) stencil(g, 'THE WINERY', x + w / 2, y + h - 5, w - 16, 'rgba(30,16,6,.7)', 5.5, 'italic 700');
  faceEdge(g, x, y, w, h);
}
// Parcademy's: a field case in drab paint, a darker frame, two steel latches, the chevrons and the name stencilled pale.
function academyCase(g, x, w, y, h) {
  g.fillStyle = '#3d4233';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#2c3025';
  g.fillRect(x, y, w, 4);
  g.fillRect(x, y + h - 4, w, 4);
  g.fillRect(x, y, 4, h);
  g.fillRect(x + w - 4, y, 4, h);
  g.fillStyle = 'rgba(190,200,170,.12)';
  g.fillRect(x + 4, y + 4, w - 8, 1);
  for (const u of w > 50 ? [0.22, 0.78] : [0.5]) {
    const lx = x + w * u;
    g.fillStyle = '#5a5f66';
    g.fillRect(lx - 3, y + 1, 6, 7);
    g.fillStyle = '#20232a';
    g.fillRect(lx - 1, y + 4, 2, 2);
  }
  if (w > 26) {
    const cx = x + w / 2;
    g.strokeStyle = 'rgba(214,206,170,.6)';
    g.lineWidth = 1.4;
    for (const dy of [0, 4]) {
      g.beginPath();
      g.moveTo(cx - 6, y + h * 0.3 + dy);
      g.lineTo(cx, y + h * 0.3 + dy + 4);
      g.lineTo(cx + 6, y + h * 0.3 + dy);
      g.stroke();
    }
    if (w > 50) stencil(g, 'PARCADEMY', cx, y + h * 0.78, w - 14, 'rgba(214,206,170,.6)', 6);
  }
  faceEdge(g, x, y, w, h);
}
// The Counting House's: an iron strongbox, riveted all round, a brass lock plate, the house's name small.
function strongBox(g, x, w, y, h) {
  g.fillStyle = vgrad(g, y, y + h, [[0, '#30353e'], [1, '#1d2026']]);
  g.fillRect(x, y, w, h);
  g.fillStyle = '#16191e';
  g.fillRect(x + 4, y + 4, w - 8, 1);
  g.fillRect(x + 4, y + h - 5, w - 8, 1);
  for (let rx = x + 4; rx < x + w - 2; rx += 7)
    for (const ry of [y + 2.2, y + h - 3.2]) {
      g.fillStyle = 'rgba(190,200,220,.4)';
      g.fillRect(rx, ry, 1.2, 1.2);
    }
  if (w > 26) {
    const cx = x + w / 2;
    const cy = y + h * 0.42;
    g.fillStyle = P.gold;
    rr(g, cx - 6, cy - 7, 12, 14, 2);
    g.fill();
    g.fillStyle = 'rgba(255,236,190,.5)';
    g.fillRect(cx - 5, cy - 6, 10, 0.8);
    g.fillStyle = '#0a0b0e';
    g.beginPath();
    g.arc(cx, cy - 1, 1.6, 0, TAU);
    g.fill();
    g.fillRect(cx - 0.7, cy - 1, 1.4, 4);
    if (w > 60) stencil(g, 'COUNTING HOUSE', cx, y + h - 9, w - 14, 'rgba(200,206,220,.45)', 5);
  }
  cornerCaps(g, x, y, w, h, '#454b56', 'rgba(220,228,240,.5)');
  faceEdge(g, x, y, w, h);
}
// Kegs on their sides in a cradle: staves, iron hoops, the dark between them.
function kegs(g, x, w, y, h, seed) {
  g.fillStyle = '#0d0b09';
  g.fillRect(x, y, w, h);
  const n = Math.max(1, Math.round(w / 56));
  const kw = w / n;
  for (let k = 0; k < n; k++) {
    const kx = x + k * kw + 1;
    const ww = kw - 2;
    g.fillStyle = vgrad(g, y + 3, y + h - 3, [[0, '#6e5434'], [0.35, '#8a6a42'], [1, '#4a3822']]);
    g.beginPath();
    g.moveTo(kx + 3, y + 6);
    g.quadraticCurveTo(kx + ww / 2, y + 1, kx + ww - 3, y + 6);
    g.lineTo(kx + ww - 3, y + h - 6);
    g.quadraticCurveTo(kx + ww / 2, y + h - 1, kx + 3, y + h - 6);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(30,18,8,.45)';
    g.lineWidth = 0.6;
    for (let s = 1; s < 5; s++) {
      const sy = y + (s / 5) * h;
      g.beginPath();
      g.moveTo(kx + 3, sy);
      g.quadraticCurveTo(kx + ww / 2, sy + (s < 2.5 ? -1.5 : 1.5), kx + ww - 3, sy);
      g.stroke();
    }
    for (const u of [0.16, 0.84, 0.5]) {
      const hx = kx + ww * u;
      g.fillStyle = '#26292f';
      g.fillRect(hx - 1.5, y + 3, 3, h - 6);
      g.fillStyle = 'rgba(190,200,220,.3)';
      g.fillRect(hx - 1.5, y + 3, 0.8, h - 6);
    }
    if (ww > 40 && (k + seed) % 2 === 0) stencil(g, 'Nº 7', kx + ww * 0.33, y + h / 2 + 2, ww * 0.25, 'rgba(24,14,6,.6)', 5);
  }
  faceEdge(g, x, y, w, h);
}
// Nov 28, later (Adrian, on the big cars: "add more mixed kinds and not just those, add a lot of them that vary on our world"): freight
// from every place in the world, each its own house style. Mine, unseen: which places, every look.
// Larchfall's timber: pale larch boards standing upright, a branded tree in a ring, the village's name burnt in.
function larchCrate(g, x, w, y, h, seed) {
  const r = seeded(seed + 41);
  for (let bx = x; bx < x + w; bx += 9) {
    const v = 0.85 + r() * 0.3;
    g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(118 * v)},${Math.round(76 * v)})`;
    g.fillRect(bx, y, Math.min(9, x + w - bx), h);
    g.fillStyle = 'rgba(40,24,10,.35)';
    g.fillRect(bx, y, 0.8, h);
    g.fillStyle = 'rgba(60,36,14,.18)';
    g.fillRect(bx + 2 + r() * 4, y + r() * h * 0.6, 0.6, h * 0.4);
  }
  g.fillStyle = '#6b5233';
  g.fillRect(x, y + 4, w, 4);
  g.fillRect(x, y + h - 8, w, 4);
  if (w > 30) {
    const cx = x + w / 2;
    const cy = y + h * 0.45;
    g.strokeStyle = 'rgba(40,22,8,.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(cx, cy, Math.min(10, h * 0.22), 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(40,22,8,.75)';
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.moveTo(cx - 6 + k * 1.5, cy + 6 - k * 3.5);
      g.lineTo(cx, cy - 1 - k * 3.5);
      g.lineTo(cx + 6 - k * 1.5, cy + 6 - k * 3.5);
      g.fill();
    }
    if (w > 60) stencil(g, 'LARCHFALL', cx, y + h - 11, w - 14, 'rgba(40,22,8,.65)', 5.5);
  }
  faceEdge(g, x, y, w, h);
}
// Vador's forge: dark oak behind heavy iron straps, round rivet heads, the hammer over the anvil burnt in, his name.
function forgeCrate(g, x, w, y, h) {
  g.fillStyle = vgrad(g, y, y + h, [[0, '#3b2c1f'], [1, '#24190f']]);
  g.fillRect(x, y, w, h);
  for (let by = y + 8; by < y + h - 4; by += 9) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(x, by, w, 0.8);
  }
  for (const sy of [y + 2, y + h - 9]) {
    g.fillStyle = '#2a2d33';
    g.fillRect(x, sy, w, 7);
    g.fillStyle = 'rgba(190,200,220,.28)';
    g.fillRect(x, sy, w, 1);
    for (let rx = x + 5; rx < x + w - 3; rx += 10) {
      g.fillStyle = '#545b66';
      g.beginPath();
      g.arc(rx, sy + 3.5, 1.5, 0, TAU);
      g.fill();
    }
  }
  if (w > 30) {
    const cx = x + w / 2;
    const cy = y + h * 0.5;
    g.fillStyle = 'rgba(12,8,4,.8)';
    g.fillRect(cx - 9, cy + 1, 18, 4);
    g.fillRect(cx - 5, cy + 5, 10, 4);
    g.fillRect(cx - 12, cy - 1, 6, 2);
    g.save();
    g.translate(cx + 2, cy - 6);
    g.rotate(-0.6);
    g.fillRect(-1, -2, 2, 12);
    g.fillRect(-4.5, -5, 9, 4);
    g.restore();
    if (w > 66) stencil(g, 'VADOR · FORGE', cx, y + h - 11, w - 14, 'rgba(220,180,110,.5)', 5);
  }
  faceEdge(g, x, y, w, h);
}
// Rods' Fishery: a slatted box painted the harbour's grey-blue, gaps showing dark, salt rime crusted white low down, a fish stencil.
function fishBox(g, x, w, y, h, seed) {
  g.fillStyle = '#0d1116';
  g.fillRect(x, y, w, h);
  const tones = ['#4a5a66', '#55666f', '#435260'];
  for (let k = 0, sy = y; sy < y + h - 2; k++, sy += h / 5) {
    g.fillStyle = tones[(k + seed) % 3];
    g.fillRect(x, sy, w, h / 5 - 2.4);
    g.fillStyle = 'rgba(200,220,236,.14)';
    g.fillRect(x, sy, w, 0.7);
  }
  g.fillStyle = vgrad(g, y + h * 0.55, y + h, [[0, 'rgba(230,238,244,0)'], [1, 'rgba(230,238,244,.45)']]);
  g.fillRect(x, y + h * 0.55, w, h * 0.45);
  if (w > 30) {
    const cx = x + w / 2;
    const cy = y + h * 0.4;
    g.fillStyle = 'rgba(232,238,240,.65)';
    g.beginPath();
    g.ellipse(cx - 2, cy, 9, 3.6, 0, 0, TAU);
    g.moveTo(cx + 6, cy);
    g.lineTo(cx + 12, cy - 4);
    g.lineTo(cx + 12, cy + 4);
    g.fill();
    if (w > 60) stencil(g, 'THE FISHERY', cx, y + h - 8, w - 14, 'rgba(232,238,240,.55)', 5.5);
  }
  faceEdge(g, x, y, w, h);
}
// Lantern Row's: deep red lacquer in a black frame, a gold paper lantern on it, the street's name.
function lanternCase(g, x, w, y, h) {
  g.fillStyle = vgrad(g, y, y + h, [[0, '#7a2620'], [1, '#4e1612']]);
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,200,170,.12)';
  g.fillRect(x + 3, y + 3, w - 6, h * 0.3);
  g.strokeStyle = '#120808';
  g.lineWidth = 3;
  g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  if (w > 26) {
    const cx = x + w / 2;
    const cy = y + h * 0.44;
    g.fillStyle = '#dcb873';
    g.beginPath();
    g.ellipse(cx, cy, 6, 8, 0, 0, TAU);
    g.fill();
    g.strokeStyle = '#7a5a26';
    g.lineWidth = 0.6;
    for (const dx of [0, 3]) {
      g.beginPath();
      g.ellipse(cx, cy, dx + 0.5, 8, 0, 0, TAU);
      g.stroke();
    }
    g.fillStyle = '#120808';
    g.fillRect(cx - 3, cy - 10, 6, 2);
    g.fillRect(cx - 3, cy + 8, 6, 2);
    if (w > 62) stencil(g, 'LANTERN ROW', cx, y + h - 7, w - 14, 'rgba(240,206,140,.7)', 5.5);
  }
  faceEdge(g, x, y, w, h);
}
// A tea chest: pale plywood, tin strips along every edge, the hill's leaf and its name stamped in red ink.
function teaChest(g, x, w, y, h, seed) {
  const r = seeded(seed + 77);
  g.fillStyle = '#a08a62';
  g.fillRect(x, y, w, h);
  for (let k = 0; k < w / 6; k++) {
    g.fillStyle = `rgba(90,66,36,${(0.08 + r() * 0.1).toFixed(2)})`;
    g.fillRect(x + r() * w, y + r() * h, 10 + r() * 20, 0.7);
  }
  g.fillStyle = '#8f949c';
  g.fillRect(x, y, w, 3);
  g.fillRect(x, y + h - 3, w, 3);
  g.fillRect(x, y, 3, h);
  g.fillRect(x + w - 3, y, 3, h);
  g.fillStyle = 'rgba(240,244,250,.35)';
  g.fillRect(x, y, w, 0.8);
  if (w > 28) {
    const cx = x + w / 2;
    const cy = y + h * 0.42;
    g.fillStyle = 'rgba(140,30,24,.7)';
    g.beginPath();
    g.ellipse(cx, cy, 4, 8, 0.6, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(160,226,190,.5)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(cx - 4, cy + 5);
    g.lineTo(cx + 4, cy - 5);
    g.stroke();
    if (w > 56) stencil(g, 'HILL TEA', cx, y + h - 8, w - 14, 'rgba(140,30,24,.7)', 6);
  }
  faceEdge(g, x, y, w, h);
}
// The Cable House's reel: a wooden drum on its side in a cradle, its flange planked, steel cable wound on it, the hub's bolt.
function cableReel(g, x, w, y, h) {
  g.fillStyle = '#0c0d10';
  g.fillRect(x, y, w, h);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const R = Math.min(w, h) / 2 - 2;
  g.fillStyle = '#2b2f37';
  g.beginPath();
  g.arc(cx, cy + 1, R, 0, TAU);
  g.fill();
  g.fillStyle = vgrad(g, cy - R, cy + R, [[0, '#7a6142'], [1, '#4a3822']]);
  g.beginPath();
  g.arc(cx, cy, R - 1, 0, TAU);
  g.fill();
  g.save();
  g.beginPath();
  g.arc(cx, cy, R - 1, 0, TAU);
  g.clip();
  for (let k = -4; k <= 4; k++) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(cx + k * (R / 4) - 0.5, cy - R, 1, R * 2);
  }
  g.restore();
  g.strokeStyle = 'rgba(240,220,180,.18)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cy, R - 1.5, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = k % 2 ? '#40454f' : '#5a606b';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(cx, cy, R * 0.55 + k * 2.2, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#16181c';
  g.beginPath();
  g.arc(cx, cy, R * 0.25, 0, TAU);
  g.fill();
  g.fillStyle = '#a8843f';
  g.beginPath();
  g.arc(cx, cy, 2.6, 0, TAU);
  g.fill();
  // The cradle's chocks under it.
  g.fillStyle = '#3b2d1f';
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + d * R * 0.4, y + h);
    g.lineTo(cx + d * R * 0.95, y + h);
    g.lineTo(cx + d * R * 0.75, y + h - 10);
    g.fill();
  }
  if (w > 80) stencil(g, 'CABLE HOUSE', cx, cy + R * 0.5, R * 1.1, 'rgba(30,20,8,.6)', 5);
}
// The Boss's luggage: a steamer trunk in leather, wooden ribs, brass corners and lock, labels from the places he's stayed.
function steamerTrunk(g, x, w, y, h, seed) {
  const r = seeded(seed + 9);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#6a4630'], [1, '#3e2819']]);
  g.fillRect(x, y, w, h);
  for (const u of [0.25, 0.75]) {
    g.fillStyle = '#7d5a37';
    g.fillRect(x + w * u - 3, y, 6, h);
    g.fillStyle = 'rgba(255,220,170,.18)';
    g.fillRect(x + w * u - 3, y, 1, h);
  }
  g.fillStyle = '#7d5a37';
  g.fillRect(x, y + h * 0.45, w, 4);
  // Labels: oval and square, cream, red, teal and gold, a little crooked.
  const cols = ['#e8dcc0', '#b8473a', '#3f7d78', '#d6b06a'];
  for (let k = 0; k < Math.min(4, Math.floor(w / 22)); k++) {
    g.save();
    g.translate(x + 8 + r() * (w - 20), y + 6 + r() * (h - 18));
    g.rotate((r() - 0.5) * 0.5);
    g.fillStyle = cols[(k + seed) % 4];
    if (r() < 0.5) {
      g.beginPath();
      g.ellipse(0, 0, 6, 4, 0, 0, TAU);
      g.fill();
    } else g.fillRect(-5, -4, 10, 8);
    g.fillStyle = 'rgba(40,24,12,.5)';
    g.fillRect(-3, -0.5, 6, 0.8);
    g.restore();
  }
  cornerCaps(g, x, y, w, h, '#b08a46', 'rgba(255,240,200,.7)');
  g.fillStyle = '#b08a46';
  g.fillRect(x + w / 2 - 4, y + h * 0.45 - 3, 8, 9);
  faceEdge(g, x, y, w, h);
}
// Grain from the mill: sacks piled, each a soft lump with its tie and a stitched seam, flour dust on them.
function sacks(g, x, w, y, h, seed) {
  const r = seeded(seed + 23);
  g.fillStyle = '#16120c';
  g.fillRect(x, y, w, h);
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const n = Math.max(1, Math.round(w / 34));
  const sw = w / n;
  for (let row = 0; row < 2; row++)
    for (let k = 0; k < n + row; k++) {
      const sx = x + k * sw - (row ? sw / 2 : 0);
      const sy = y + (row ? 2 : h / 2 - 1);
      const sh = h / 2 + 1;
      g.fillStyle = `rgb(${Math.round(140 + r() * 20)},${Math.round(122 + r() * 18)},${Math.round(90 + r() * 14)})`;
      g.beginPath();
      g.roundRect(sx + 1, sy, sw - 2, sh, 9);
      g.fill();
      g.fillStyle = 'rgba(255,250,236,.25)';
      g.fillRect(sx + 5, sy + 2, sw * 0.4, 1.4);
      g.fillStyle = 'rgba(60,44,24,.4)';
      g.fillRect(sx + sw / 2, sy + 3, 0.8, sh - 6);
    }
  g.restore();
  if (w > 60) stencil(g, 'MILL · Nº 3', x + w / 2, y + h - 6, w - 20, 'rgba(60,40,20,.6)', 5);
  faceEdge(g, x, y, w, h);
}
// The herbalist's: a low-sided crate, bundles of dried herbs standing in it, their stems tied, a hand-lettered card.
function herbCrate(g, x, w, y, h, seed) {
  const r = seeded(seed + 61);
  g.fillStyle = '#120f0a';
  g.fillRect(x, y, w, h);
  for (let bx = x + 6; bx < x + w - 6; bx += 10) {
    const hh = h * (0.45 + r() * 0.25);
    const top = y + h * 0.62 - hh;
    g.fillStyle = r() < 0.5 ? '#4f6a3a' : '#6a7a45';
    g.beginPath();
    g.ellipse(bx, top + hh * 0.35, 5, hh * 0.38, (r() - 0.5) * 0.3, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(200,220,160,.2)';
    g.fillRect(bx - 2, top + 3, 1.2, hh * 0.4);
    g.fillStyle = '#7a6544';
    g.fillRect(bx - 1, top + hh * 0.7, 2, hh * 0.4);
  }
  g.fillStyle = '#6b5236';
  g.fillRect(x, y + h * 0.6, w, h * 0.4);
  g.fillStyle = 'rgba(240,210,160,.15)';
  g.fillRect(x, y + h * 0.6, w, 0.8);
  if (w > 40) {
    g.fillStyle = '#d8ccae';
    g.fillRect(x + w / 2 - 9, y + h * 0.7, 18, 9);
    g.fillStyle = 'rgba(60,40,20,.6)';
    g.fillRect(x + w / 2 - 6, y + h * 0.7 + 3, 12, 0.7);
    g.fillRect(x + w / 2 - 6, y + h * 0.7 + 5.5, 8, 0.7);
  }
  faceEdge(g, x, y, w, h);
}
const PAINT = { larch: larchCrate, forge: forgeCrate, fish: fishBox, lantern: lanternCase, tea: teaChest, reel: cableReel, trunk: steamerTrunk, sack: sacks, herb: herbCrate };

// ---------- The big crate cars (Nov 28, later, Adrian: "full and tall and fills up the whole car", three of them, longer) ----------
// The load one height end to end: four rows of pieces of their own widths, staggered like brickwork, a few big pieces two rows high (a
// cable reel, a stack of the Boss's trunks, a big case), the top row under roped tarps in three runs with bare lids between. Every kind
// from the world (PAINT above and the old LOAD). Mine, unseen: the layout rule, the kinds' order.
// Nov 28, latest: three rows (the cars are the crate car's height now).
const BIG_ROWS = 3;
const BIG_LOAD = ['plank', 'larch', 'crown', 'fish', 'academy', 'tea', 'wine', 'forge', 'strong', 'lantern', 'keg', 'herb', 'sack', 'trunk', 'plank', 'larch', 'crown', 'tea', 'fish', 'forge'];
const BIG_TALL = ['reel', 'trunk', 'crown', 'forge', 'reel', 'lantern'];
const bigLayouts = new Map();
function bigPieces(car) {
  if (bigLayouts.has(car.k)) return bigLayouts.get(car.k);
  const ci = BIGS.indexOf(car);
  const r = seeded(car.x + 11);
  const rh = (DECK - car.top) / BIG_ROWS;
  const out = [];
  const talls = [];
  for (let x = car.x + 70 + r() * 90; x < car.x + car.w - 170; x += 210 + r() * 170) talls.push([Math.round(x), Math.round(90 + r() * 24), r() < 0.5 ? 0 : 1]);
  talls.forEach(([x, w, row], i) => out.push({ x, w, y: DECK - rh * (row + 2), h: rh * 2, kind: BIG_TALL[(i + ci * 2) % BIG_TALL.length], seed: ci * 50 + i }));
  let n = 0;
  for (let k = 0; k < BIG_ROWS; k++) {
    const y = DECK - rh * (k + 1);
    let spans = [[car.x, car.x + car.w]];
    for (const [x, w, row] of talls)
      if (k === row || k === row + 1) spans = spans.flatMap(([a, b]) => (x >= b || x + w <= a ? [[a, b]] : [[a, x], [x + w, b]].filter(([p, q]) => q - p > 1)));
    let last = '';
    for (const [a, b] of spans) {
      const cuts = crateCuts(a, b - a, k, ci * 31 + k * 7 + Math.round(a));
      for (let m = 0; m < cuts.length - 1; m++) {
        let kind = BIG_LOAD[(n * 7 + k * 3 + ci * 5) % BIG_LOAD.length];
        if (kind === last) kind = BIG_LOAD[(n * 7 + k * 3 + ci * 5 + 1) % BIG_LOAD.length];
        last = kind;
        out.push({ x: cuts[m], w: cuts[m + 1] - cuts[m], y, h: rh, kind, seed: ci * 97 + k * 13 + m, row: k });
        n++;
      }
    }
  }
  bigLayouts.set(car.k, out);
  return out;
}
// Where the top row's tarps run: three runs with a bare stretch of lids between each.
const tarpRuns = (car) => {
  const r = seeded(car.x + 5);
  const a = car.w * (0.3 + r() * 0.08);
  const b = car.w * (0.64 + r() * 0.08);
  return [[car.x, car.x + a], [car.x + a + 56, car.x + b], [car.x + b + 56, car.x + car.w]];
};
// The kind of the piece at a point on a big car's front (stray rounds: a Winery case bleeds).
function bigKindAt(x, y) {
  const car = BIGS.find((c) => x >= c.x && x <= c.x + c.w);
  return car ? bigPieces(car).find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h)?.kind ?? null : null;
}
function paintBigFront(g, car, num) {
  paintFlatFront(g, car, num);
  const rh = (DECK - car.top) / BIG_ROWS;
  for (const p of bigPieces(car)) paintPiece(g, p.x, p.w, p.y, p.h, p.kind, p.seed);
  // /rate, round 1 (mine): every piece at full value read as a patchwork quilt. The load sinks into shade toward the deck and away from
  // the top row's tarps, so the top stays the brightest line and the face reads as one mass.
  g.fillStyle = vgrad(g, car.top + rh, DECK, [[0, 'rgba(6,8,14,0)'], [0.5, 'rgba(6,8,14,.22)'], [1, 'rgba(6,8,14,.5)']]);
  g.fillRect(car.x, car.top + rh, car.w, DECK - car.top - rh);
  for (const [i, [a, b]] of tarpRuns(car).entries()) tarp(g, a, b - a, car.top, rh, car.x + i * 3);
  // The bare lids between the tarps: their front edge lit, snow along it.
  const runs = tarpRuns(car);
  for (let i = 0; i < runs.length - 1; i++) snowLip(g, runs[i][1] + 3, runs[i + 1][0] - 3, car.top, car.x + i, 3);
  // Binding chains down the face where the tarps meet, to the deck's stake pockets.
  for (const [, b] of runs.slice(0, -1))
    for (let yy = car.top + 16; yy < DECK - 2; yy += 3.4) {
      const x = b + 26 + Math.sin(yy * 0.05) * 1.4;
      const odd = Math.round((yy - car.top) / 3.4) % 2;
      g.fillStyle = '#2c313a';
      g.beginPath();
      g.ellipse(x, yy, odd ? 0.9 : 1.6, 1.9, 0, 0, TAU);
      g.fill();
      if (!odd) {
        g.fillStyle = 'rgba(170,182,204,.45)';
        g.fillRect(x - 1.4, yy - 1.2, 0.8, 1.6);
      }
    }
}
// From above: the tarps' runs, and between them the bare crate lids, planks running front to back, snow on them.
function bigTop(g, x, w, car) {
  const runs = tarpRuns(car);
  runs.forEach(([a, b], i) => crateTop(g, a, b - a, 80 + i + BIGS.indexOf(car) * 5));
  const r = seeded(car.x + 3);
  for (let i = 0; i < runs.length - 1; i++) {
    const a = runs[i][1];
    const b = runs[i + 1][0];
    for (let lx = a; lx < b; lx += 7) {
      const v = 0.85 + r() * 0.3;
      g.fillStyle = `rgb(${Math.round(98 * v)},${Math.round(78 * v)},${Math.round(54 * v)})`;
      g.fillRect(lx, 0, Math.min(7, b - lx) - 0.6, D);
    }
    g.fillStyle = 'rgba(214,224,238,.85)';
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.ellipse(a + r() * (b - a), 2 + r() * 5, 8 + r() * 10, 2.5 + r() * 2, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(244,248,252,1)';
    g.fillRect(a, D - 2.2, b - a, 2.2);
  }
  void x;
  void w;
}
// A big car's ends: each row's end piece carried round the corner.
function bigEnd(h, w, hh, car, left) {
  const ps = bigPieces(car);
  const ex = left ? car.x + 1 : car.x + car.w - 1;
  const rh = hh / BIG_ROWS;
  for (let k = 0; k < BIG_ROWS; k++) {
    const p = ps.find((q) => q.row === k && ex >= q.x && ex <= q.x + q.w);
    if (p) paintPiece(h, 0, w, hh - rh * (k + 1), rh, p.kind, p.seed);
  }
  tarp(h, 0, w, 0, rh, car.x + 9);
}
export function paintPiece(g, x, w, y, h, kind, seed) {
  if (PAINT[kind]) return PAINT[kind](g, x, w, y, h, seed);
  if (kind === 'crown') return crownCase(g, x, w, y, h);
  if (kind === 'wine') return wineCrate(g, x, w, y, h, seed);
  if (kind === 'academy') return academyCase(g, x, w, y, h);
  if (kind === 'strong') return strongBox(g, x, w, y, h);
  if (kind === 'keg') return kegs(g, x, w, y, h, seed);
  paintCrate(g, x, w, y, h, false, seed);
}
const pieceCuts = (i, k) => crateCuts(CRATES[i][0], CRATES[i][1], k, i * 7 + k + 1);
function paintCratesFront(g) {
  CRATES.forEach(([x, w, n], i) => {
    for (let k = 0; k < n; k++) {
      const y = DECK - CRATE_H * (k + 1);
      const cuts = pieceCuts(i, k);
      for (let m = 0; m < cuts.length - 1; m++) paintPiece(g, cuts[m], cuts[m + 1] - cuts[m], y, CRATE_H, loadOf(i, k, m), i * 11 + k * 3 + m);
      if (k === n - 1) tarp(g, x, w, y, CRATE_H, i * 11 + k);
    }
  });
  lashings(g);
}
// The dining car and the saloon: their near wall is cut away (you fight inside); a skirt under the floor, posts at the ends, the cornice.
// A gilt crest: a laurel wreath round the Boss's star.
function crest(g, cx, cy, s = 1) {
  g.strokeStyle = P.gold;
  g.lineWidth = 1.2 * s;
  g.beginPath();
  g.arc(cx, cy, 5.5 * s, 0, TAU);
  g.stroke();
  g.fillStyle = P.gold;
  for (let k = 0; k < 10; k++) {
    if (k === 0 || k === 5) continue;
    const a = Math.PI / 2 + (k / 10) * TAU;
    g.beginPath();
    g.ellipse(cx + Math.cos(a) * 7.4 * s, cy + Math.sin(a) * 7.4 * s, 2.2 * s, 1 * s, a + Math.PI / 2, 0, TAU);
    g.fill();
  }
  g.fillStyle = P.goldHi;
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k / 10) * TAU;
    const r = (k % 2 ? 1.5 : 3.6) * s;
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.fill();
}
// The royal cars' roof edge and frieze: the eave, a gilt-ruled frieze with dentils, the cartouche in its middle, snow on the eave.
function cornice(g, car) {
  const top = car.top;
  const x0 = car.x;
  const x1 = car.x + car.w;
  const mid = (x0 + x1) / 2;
  g.fillStyle = P.roof;
  g.fillRect(x0 - 5, top - 2, car.w + 10, 8);
  g.fillStyle = 'rgba(170,186,214,.2)';
  g.fillRect(x0 - 5, top - 2, car.w + 10, 1);
  lacquer(g, x0 - 2, x1 + 2, top + 6, top + 20, 31 + car.w, { lines: false, panel: 115 });
  g.fillStyle = P.gold;
  g.fillRect(x0 - 2, top + 6, car.w + 4, 1.2);
  g.fillRect(x0 - 2, top + 18.6, car.w + 4, 1.4);
  for (let x = x0 + 6; x < x1 - 8; x += 7) {
    if (Math.abs(x + 1.6 - mid) < 24) continue;
    g.fillStyle = P.gold;
    g.fillRect(x, top + 9.5, 3.2, 4.5);
    g.fillStyle = 'rgba(255,236,190,.45)';
    g.fillRect(x, top + 9.5, 3.2, 0.8);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x, top + 13.4, 3.2, 0.7);
  }
  // The cartouche in the frieze's middle.
  g.fillStyle = P.lac;
  g.beginPath();
  g.ellipse(mid, top + 12.5, 19, 5.6, 0, 0, TAU);
  g.fill();
  g.strokeStyle = P.gold;
  g.lineWidth = 1.2;
  g.stroke();
  crest(g, mid, top + 12.5, 0.55);
  snowLip(g, x0 - 5, x1 + 5, top, 21 + car.w);
}
// The royal cars' near side: a deep cornice with gilt dentils and a cartouche, the drape hung in swags under it with a gold fringe,
// curtains drawn back at both ends like a box at the opera, fluted end pilasters with gilt capitals, the skirt with two crests.
function paintRoyalFront(g, car) {
  const L = LOOK[car.k];
  const top = car.top;
  const x0 = car.x;
  const x1 = car.x + car.w;
  cornice(g, car);
  const mid = (x0 + x1) / 2;
  // The pelmet's swags, a fringe along each foot and a tassel where two meet.
  const n = Math.round((car.w - 20) / 48);
  const sw = (car.w - 20) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + 10 + i * sw;
    const b = a + sw;
    g.fillStyle = L.drape;
    g.beginPath();
    g.moveTo(a, top + 19);
    g.quadraticCurveTo((a + b) / 2, top + 36, b, top + 19);
    g.closePath();
    g.fill();
    g.fillStyle = L.drapeDk;
    g.beginPath();
    g.moveTo(a + 4, top + 20);
    g.quadraticCurveTo((a + b) / 2, top + 29, b - 4, top + 20);
    g.quadraticCurveTo((a + b) / 2, top + 25, a + 4, top + 20);
    g.fill();
    g.strokeStyle = P.gold;
    g.lineWidth = 1.6;
    g.setLineDash([1.2, 1.4]);
    g.beginPath();
    g.moveTo(a + 1, top + 20.5);
    g.quadraticCurveTo((a + b) / 2, top + 37, b - 1, top + 20.5);
    g.stroke();
    g.setLineDash([]);
    if (i > 0) {
      g.fillStyle = P.gold;
      g.fillRect(a - 0.8, top + 19, 1.6, 7);
      g.beginPath();
      g.ellipse(a, top + 28, 2, 3.2, 0, 0, TAU);
      g.fill();
      g.fillStyle = P.goldHi;
      g.fillRect(a - 0.8, top + 26, 0.8, 3);
    }
  }
  // The curtains drawn back at each end, tied with a gold cord two thirds down.
  const tie = DECK - 40;
  for (const [cx, d] of [[x0 + 10, 1], [x1 - 10, -1]]) {
    g.fillStyle = L.drape;
    g.beginPath();
    g.moveTo(cx, top + 19);
    g.lineTo(cx + d * 18, top + 19);
    g.quadraticCurveTo(cx + d * 6, top + 52, cx + d * 5, tie);
    g.quadraticCurveTo(cx + d * 4, DECK - 14, cx + d * 13, DECK);
    g.lineTo(cx, DECK);
    g.closePath();
    g.fill();
    g.strokeStyle = L.drapeDk;
    g.lineWidth = 1.4;
    for (const f of [0.35, 0.7]) {
      g.beginPath();
      g.moveTo(cx + d * 18 * f, top + 20);
      g.quadraticCurveTo(cx + d * (2 + 4 * f), top + 50, cx + d * 3.5 * f, tie);
      g.quadraticCurveTo(cx + d * 3 * f, DECK - 14, cx + d * 11 * f, DECK);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,220,170,.14)';
    g.fillRect(cx + (d > 0 ? 1 : -3), top + 22, 2, tie - top - 24);
    g.fillStyle = P.gold;
    g.beginPath();
    g.ellipse(cx + d * 4, tie, 5, 2, 0, 0, TAU);
    g.fill();
    g.fillRect(cx + d * 6 - 0.7, tie, 1.4, 8);
    g.beginPath();
    g.ellipse(cx + d * 6, tie + 10, 1.8, 3, 0, 0, TAU);
    g.fill();
  }
  // The end pilasters: fluted lacquer, a gilt capital and base.
  for (const x of [x0 - 2, x1 - 10]) {
    g.fillStyle = vgrad(g, top, BODY_FOOT, [[0, P.lacHi], [1, P.lac]]);
    g.fillRect(x, top + 19, 12, BODY_FOOT - top - 19);
    for (const fx of [3, 7]) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(x + fx, top + 28, 1, DECK - top - 36);
      g.fillStyle = 'rgba(170,186,214,.16)';
      g.fillRect(x + fx + 1, top + 28, 0.8, DECK - top - 36);
    }
    g.fillStyle = P.gold;
    g.fillRect(x - 2, top + 20, 16, 4);
    g.fillRect(x - 1, DECK - 7, 14, 4);
    g.fillStyle = P.goldHi;
    g.fillRect(x - 2, top + 20, 16, 0.9);
    g.fillRect(x - 1, DECK - 7, 14, 0.8);
    g.strokeStyle = P.gold;
    g.lineWidth = 1;
    for (const sx of [x - 1, x + 13]) {
      g.beginPath();
      g.arc(sx, top + 25.5, 1.8, 0, TAU);
      g.stroke();
    }
  }
  // The skirt: lacquer, a gold rule, the name between two crests, gilt steps at the ends.
  lacquer(g, x0, x1, DECK, BODY_FOOT + 4, 9 + car.w, { lines: false, panel: 90 });
  g.fillStyle = P.gold;
  g.fillRect(x0 + 2, DECK + 2, car.w - 4, 1.2);
  g.fillRect(x0 + 2, BODY_FOOT + 2.4, car.w - 4, 0.8);
  // Nov 28, later (Adrian: a crown crest, no words).
  crownCrest(g, mid, DECK + 9, 0.36);
  for (const cx of [x0 + 70, x1 - 70]) crest(g, cx, DECK + 8.5, 0.7);
  for (const sx of [x0 + 16, x1 - 32]) {
    g.fillStyle = P.lac2;
    g.fillRect(sx, BODY_FOOT + 4, 16, 5);
    g.fillStyle = P.gold;
    g.fillRect(sx, BODY_FOOT + 8, 16, 1);
  }
}
function paintOpenFront(g, car = OPEN, num = 'F · 14') {
  paintFlatFront(g, car, num);
  // Low stanchions at the back edge are on the top; here, a lashing ring or two.
  for (let x = car.x + 40; x < car.x + car.w - 20; x += 110) {
    g.strokeStyle = '#4a5260';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x, DECK + 6, 3, 0, TAU);
    g.stroke();
  }
}
// Nov 28, later: what rides along the open car's back edge (mine): the Crown's case with Parcademy's on it, a coil of rope, the
// Winery's crate and a strongbox; nothing near the lookout's spot or the front end.
const dropLoad = () =>
  sprite('tr-dropload', [DROP.x + 96, DECK - 80, 380, 82], (g) => {
    const x = DROP.x;
    paintPiece(g, x + 104, 58, DECK - 36, 36, 'crown', 3);
    paintPiece(g, x + 112, 42, DECK - 64, 28, 'academy', 4);
    paintPiece(g, x + 164, 34, DECK - 26, 26, 'strong', 5);
    g.strokeStyle = '#7a6544';
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.ellipse(x + 222, DECK - 6 - k * 2.4, 14 - k, 4, 0, 0, TAU);
      g.stroke();
    }
    paintPiece(g, x + 392, 62, DECK - 38, 38, 'wine', 6);
    paintPiece(g, x + 404, 40, DECK - 64, 26, 'crown', 7);
  });
// Car 6's load (Nov 28, latest, Adrian: the last car "should have some few crates there, so its not that boring"): two lashed clusters
// along its back edge, clear of the goal at its front. Mine.
const openLoad = () =>
  sprite('tr-openload', [OPEN.x + 20, DECK - 92, 360, 94], (g) => {
    const x = OPEN.x;
    paintPiece(g, x + 34, 66, DECK - 44, 44, 'plank', 21);
    paintPiece(g, x + 44, 46, DECK - 76, 32, 'crown', 22);
    paintPiece(g, x + 104, 40, DECK - 28, 28, 'keg', 23);
    paintPiece(g, x + 248, 58, DECK - 40, 40, 'academy', 24);
    paintPiece(g, x + 258, 38, DECK - 66, 26, 'strong', 25);
    g.strokeStyle = '#7a6544';
    g.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.ellipse(x + 326, DECK - 5 - k * 2.4, 13 - k, 4, 0, 0, TAU);
      g.stroke();
    }
  });
// The engine and its tender: black, gold bands, the cab's warm window, the firebox, the stack, the lamp.
const TENDER_W = 300;
function paintEngineFront(g) {
  const c = ENGINE;
  const tx = c.x;
  lacquer(g, tx, tx + TENDER_W, 360, BODY_FOOT, 45, { panel: 75 });
  g.fillStyle = '#0c0d10';
  g.beginPath();
  g.moveTo(tx + 4, 362);
  g.quadraticCurveTo(tx + TENDER_W / 2, 330, tx + TENDER_W - 4, 362);
  g.fill();
  g.fillStyle = 'rgba(150,160,180,.18)';
  for (let k = 0; k < 30; k++) g.fillRect(tx + 20 + ((k * 37) % (TENDER_W - 40)), 348 + ((k * 13) % 12), 3, 2);
  snowLip(g, tx + 30, tx + 110, 346, 51, 3);
  letters(g, 'THE BOSS', tx + TENDER_W / 2, 400, 11);
  const ex = tx + TENDER_W + 40;
  const ew = c.w - TENDER_W - 40;
  // Cab.
  lacquer(g, ex, ex + 130, c.top, BODY_FOOT, 46, { panel: 60 });
  g.fillStyle = P.roof;
  g.fillRect(ex - 8, c.top - 4, 146, 8);
  snowLip(g, ex - 8, ex + 138, c.top - 4, 47);
  g.fillStyle = P.warm;
  rr(g, ex + 70, c.top + 18, 40, 32, 3);
  g.fill();
  g.fillStyle = 'rgba(80,40,10,.55)';
  g.fillRect(ex + 70, c.top + 38, 40, 12);
  // The driver, his back to the train, his cap.
  g.fillStyle = '#1c130c';
  g.beginPath();
  g.arc(ex + 92, c.top + 34, 7, 0, TAU);
  g.fill();
  g.fillRect(ex + 84, c.top + 39, 16, 11);
  g.fillRect(ex + 84, c.top + 26, 16, 3);
  g.strokeStyle = P.gold;
  g.lineWidth = 1.2;
  rr(g, ex + 70, c.top + 18, 40, 32, 3);
  g.stroke();
  // The firebox door, glowing.
  g.fillStyle = '#2a1006';
  g.fillRect(ex + 14, 384, 40, 26);
  g.fillStyle = P.ember;
  g.fillRect(ex + 18, 388, 32, 18);
  g.fillStyle = '#ffd08a';
  g.fillRect(ex + 26, 392, 16, 8);
  // Boiler: a long drum lit along its top, gold bands, the dome, the stack.
  const by = 344;
  const bh = 62;
  g.fillStyle = vgrad(g, by, by + bh, [[0, '#4a5466'], [0.18, '#232833'], [0.6, '#111317'], [1, '#07080a']]);
  g.fillRect(ex + 130, by, ew - 170, bh);
  g.beginPath();
  g.ellipse(ex + ew - 40, by + bh / 2, 18, bh / 2, 0, -Math.PI / 2, Math.PI / 2);
  g.fill();
  g.fillStyle = '#16191f';
  g.beginPath();
  g.ellipse(ex + ew - 38, by + bh / 2, 13, bh / 2 - 6, 0, 0, TAU);
  g.fill();
  g.fillStyle = P.gold;
  for (let k = 0; k < 4; k++) g.fillRect(ex + 180 + k * 80, by, 3, bh);
  g.fillStyle = '#0d0f13';
  rr(g, ex + 260, by - 20, 36, 22, 8);
  g.fill();
  g.fillStyle = P.gold;
  g.fillRect(ex + 260, by - 2, 36, 2);
  // The stack.
  g.fillStyle = vgrad(g, by - 70, by, [[0, '#262b35'], [1, '#0b0c0f']]);
  g.beginPath();
  g.moveTo(ex + ew - 104, by);
  g.lineTo(ex + ew - 98, by - 56);
  g.lineTo(ex + ew - 108, by - 70);
  g.lineTo(ex + ew - 64, by - 70);
  g.lineTo(ex + ew - 74, by - 56);
  g.lineTo(ex + ew - 68, by);
  g.fill();
  g.fillStyle = P.gold;
  g.fillRect(ex + ew - 108, by - 70, 44, 2);
  snowLip(g, ex + 140, ex + ew - 120, by, 49, 3);
  // The headlamp in its deep housing.
  g.fillStyle = '#0c0d10';
  rr(g, ex + ew - 34, by - 18, 22, 20, 4);
  g.fill();
  g.fillStyle = '#ffeec2';
  g.beginPath();
  g.arc(ex + ew - 23, by - 8, 5, 0, TAU);
  g.fill();
  // The red buffer beam and the cowcatcher.
  g.fillStyle = '#5a1a16';
  g.fillRect(ex + ew - 30, 408, 30, 12);
  g.fillStyle = '#0a0b0e';
  g.beginPath();
  g.moveTo(ex + ew - 24, 420);
  g.lineTo(ex + ew + 28, RAIL);
  g.lineTo(ex + ew - 24, RAIL);
  g.fill();
  // The running board along its foot, the big drivers are live.
  g.fillStyle = '#0d0f13';
  g.fillRect(ex + 130, by + bh, ew - 160, 6);
  g.fillStyle = P.gold;
  g.fillRect(ex + 130, by + bh + 1, ew - 160, 1);
}
const FRONTS = {
  van: [paintVanFront, VAN.top - 30, BODY_FOOT + 8],
  flat: [(g) => (paintFlatFront(g, FLAT), paintCratesFront(g)), DECK - Math.max(...CRATES.map((c) => c[2])) * CRATE_H - 20, BODY_FOOT + 16],
  dining: [(g) => paintRoyalFront(g, DINING), DINING.top - 20, BODY_FOOT + 10],
  parlour: [(g) => paintRoyalFront(g, PARLOUR), PARLOUR.top - 20, BODY_FOOT + 10],
  ...Object.fromEntries(BIGS.map((c, i) => [c.k, [(g) => paintBigFront(g, c, `F · ${15 + i}`), c.top - 24, BODY_FOOT + 16]])),
  saloon: [(g) => paintRoyalFront(g, SALOON), SALOON.top - 20, BODY_FOOT + 10],
  open: [(g) => paintOpenFront(g), DECK - 20, BODY_FOOT + 8],
  drop: [(g) => paintOpenFront(g, DROP, 'F · 09'), DECK - 20, BODY_FOOT + 8],
  engine: [paintEngineFront, ENGINE.top - 100, RAIL + 4],
};
const frontSprite = (car) => {
  const [paint, y0, y1] = FRONTS[car.k];
  const ext = car.k === 'engine' ? 40 : 10;
  return sprite(`tr-front-${car.k}`, [car.x - 10, y0, car.w + 10 + ext, y1 - y0], paint);
};

// ---------- Tops (seen from above, box [x, 0, w, 2 DZ], row 0 the back edge) ----------
function topSprite(key, x, w, paint) {
  return sprite(`tr-top-${key}`, [x - 3, 0, w + 6, D], (g) => paint(g, x, w));
}
// A roof: tar-black sheets with standing seams running front to back, a walkway of boards down the middle (where everyone stands),
// drifts of snow banked at the back, the front edge lit.
function roofTop(g, x, w, seed) {
  const r = seeded(seed);
  g.fillStyle = vgrad(g, 0, D, [[0, '#4b5466'], [0.4, '#353c48'], [1, '#2b313b']]);
  g.fillRect(x - 3, 0, w + 6, D);
  for (let sx = x + 10; sx < x + w; sx += 22) {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(sx, 0, 1.2, D);
    g.fillStyle = 'rgba(170,186,214,.12)';
    g.fillRect(sx + 1.2, 0, 1, D);
  }
  // The walkway boards.
  g.fillStyle = '#4a3c2c';
  g.fillRect(x + 4, DZ - 5, w - 8, 10);
  for (let bx = x + 4; bx < x + w - 4; bx += 9) {
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(bx, DZ - 5, 1, 10);
  }
  g.fillStyle = 'rgba(255,230,190,.12)';
  g.fillRect(x + 4, DZ - 5, w - 8, 1);
  // Snow: drifts at the back, a dusting in the seams, a trodden track on the walkway in patches.
  for (let k = 0; k < Math.ceil(w / 60); k++) {
    const cx = x + r() * w;
    g.fillStyle = 'rgba(214,224,238,.85)';
    g.beginPath();
    g.ellipse(cx, 3 + r() * 4, 20 + r() * 40, 3 + r() * 3, 0, 0, TAU);
    g.fill();
  }
  for (let k = 0; k < Math.ceil(w / 30); k++) {
    g.fillStyle = 'rgba(214,224,238,.45)';
    g.fillRect(x + r() * w, r() * D, 6 + r() * 16, 1.5);
  }
  g.fillStyle = 'rgba(232,238,246,.95)';
  g.fillRect(x - 3, D - 2.5, w + 6, 2.5);
}
function deckTop(g, x, w, seed) {
  // Boards running the car's length, each its own tone, their butt joints staggered, iron lashing rings let into them, snow in patches
  // and packed along the back, the front edge the brightest line (Nov 28: the deck must read as the floor).
  const r = seeded(seed);
  g.fillStyle = '#4e3e2c';
  g.fillRect(x - 3, 0, w + 6, D);
  const bh = D / 6;
  for (let k = 0; k < 6; k++) {
    const by = k * bh;
    for (let bx = x - 3 - r() * 60; bx < x + w + 3; ) {
      const len = 70 + r() * 110;
      const v = 0.85 + r() * 0.3;
      g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(72 * v)},${Math.round(50 * v)})`;
      g.fillRect(Math.max(x - 3, bx), by + 0.6, Math.min(len, x + w + 3 - bx) - 0.8, bh - 0.6);
      bx += len;
    }
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x - 3, by, w + 6, 0.6);
  }
  g.fillStyle = 'rgba(255,230,190,.08)';
  for (let k = 0; k < 6; k++) g.fillRect(x - 3, k * bh + 0.6, w + 6, 0.5);
  for (let rx = x + 30; rx < x + w - 20; rx += 90 + r() * 40) {
    g.strokeStyle = '#1e2127';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(rx, D * 0.7, 3, 1.2, 0, 0, TAU);
    g.stroke();
  }
  for (let k = 0; k < Math.ceil(w / 45); k++) {
    g.fillStyle = 'rgba(214,224,238,.82)';
    g.beginPath();
    g.ellipse(x + r() * w, r() < 0.6 ? 3 : D - 6, 10 + r() * 30, 2 + r() * 2.5, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(244,248,252,.95)';
  g.fillRect(x - 3, D - 2.2, w + 6, 2.2);
}
function crateTop(g, x, w, seed) {
  // The tarp from above: canvas with soft folds front to back, ropes over it at the ties, snow drifted against the back in rounded
  // heaps and swept thin at the front, the front edge the brightest line (Nov 28: the crate tops must read as floors).
  const r = seeded(seed);
  g.fillStyle = vgrad(g, 0, D, [[0, '#3a4452'], [1, '#2c343f']]);
  g.fillRect(x - 3, 0, w + 6, D);
  for (let k = 0; k < Math.round(w / 12); k++) {
    g.fillStyle = k % 2 ? 'rgba(10,12,18,.18)' : 'rgba(150,166,196,.12)';
    g.fillRect(x + (k / Math.round(w / 12)) * w, 0, 4 + r() * 3, D);
  }
  g.fillStyle = 'rgba(214,224,238,.92)';
  for (let k = 0; k < Math.ceil(w / 26); k++) {
    g.beginPath();
    g.ellipse(x + 6 + r() * (w - 12), 3 + r() * 4, 10 + r() * 14, 3.5 + r() * 3, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(206,216,232,.4)';
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.ellipse(x + 4 + r() * (w - 8), D * 0.55 + r() * 9, 5 + r() * 9, 1, 0, 0, TAU);
    g.fill();
  }
  const ties = Math.max(2, Math.round(w / 30));
  for (let k = 1; k < ties; k++) {
    const tx = x + (k / ties) * w;
    g.fillStyle = '#7a6544';
    g.fillRect(tx - 0.6, 0, 1.2, D);
    g.fillStyle = 'rgba(230,210,170,.25)';
    g.fillRect(tx - 0.6, 0, 0.5, D);
  }
  g.fillStyle = 'rgba(244,248,252,1)';
  g.fillRect(x - 3, D - 2.2, w + 6, 2.2);
}
const TOPS = [
  { y: VAN.top, x: VAN.x + VAN.deck, w: VAN.w - VAN.deck, s: () => topSprite('van', VAN.x + VAN.deck, VAN.w - VAN.deck, (g, x, w) => roofTop(g, x, w, 5)) },
  { y: DECK, x: VAN.x, w: VAN.deck, s: () => topSprite('vandeck', VAN.x, VAN.deck, (g, x, w) => deckTop(g, x, w, 6)) },
  { y: DECK, x: DROP.x, w: DROP.w, s: () => topSprite('drop', DROP.x, DROP.w, (g, x, w) => deckTop(g, x, w, 4)) },
  { y: DECK, x: FLAT.x, w: FLAT.w, s: () => topSprite('flat', FLAT.x, FLAT.w, (g, x, w) => deckTop(g, x, w, 7)) },
  ...CRATES.map(([x, w, n], i) => ({ y: DECK - CRATE_H * n, x, w, crate: true, s: () => topSprite(`crate${i}`, x, w, (g, xx, ww) => crateTop(g, xx, ww, 40 + i)) })),
  { y: DINING.top, x: DINING.x, w: DINING.w, s: () => topSprite('dining', DINING.x, DINING.w, (g, x, w) => royalRoof(g, x, w, 9, false)) },
  { y: DECK, x: DINING.x, w: DINING.w, inner: 'dining', s: () => topSprite('diningfloor', DINING.x, DINING.w, (g, x, w) => innerFloor(g, x, w, 'dining')) },
  { y: PARLOUR.top, x: PARLOUR.x, w: PARLOUR.w, s: () => topSprite('parlour', PARLOUR.x, PARLOUR.w, (g, x, w) => royalRoof(g, x, w, 12, true)) },
  { y: DECK, x: PARLOUR.x, w: PARLOUR.w, inner: 'parlour', s: () => topSprite('parlourfloor', PARLOUR.x, PARLOUR.w, (g, x, w) => innerFloor(g, x, w, 'parlour')) },
  ...BIGS.map((c) => ({ y: c.top, x: c.x, w: c.w, crate: true, s: () => topSprite(c.k, c.x, c.w, (g, x, w) => bigTop(g, x, w, c)) })),
  { y: SALOON.top, x: SALOON.x, w: SALOON.w, s: () => topSprite('saloon-glass', SALOON.x, SALOON.w, (g, x, w) => glassRoof(g, x, w)) },
  { y: DECK, x: SALOON.x, w: SALOON.w, inner: 'saloon', s: () => topSprite('saloonfloor', SALOON.x, SALOON.w, (g, x, w) => innerFloor(g, x, w, 'saloon')) },
  { y: DECK, x: OPEN.x, w: OPEN.w, s: () => topSprite('open', OPEN.x, OPEN.w, (g, x, w) => deckTop(g, x, w, 8)) },
];
// The floor inside: the dining car's oak and a red runner, the saloon's parquet and a rug in gold.
// A royal car's roof: the tar sheets and walkway, a gilt edge along its front and back; the parlour's with domed ventilators down its back.
function royalRoof(g, x, w, seed, vents) {
  roofTop(g, x, w, seed);
  g.fillStyle = P.gold;
  g.fillRect(x - 3, D - 4, w + 6, 1.2);
  g.fillRect(x - 3, 0.5, w + 6, 1);
  if (!vents) return;
  for (let vx = x + 40; vx < x + w - 20; vx += 76) {
    g.fillStyle = '#14161b';
    g.beginPath();
    g.ellipse(vx, 6, 9, 3.6, 0, 0, TAU);
    g.fill();
    g.strokeStyle = P.gold;
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = 'rgba(150,166,196,.35)';
    g.beginPath();
    g.ellipse(vx - 2, 5, 4, 1.4, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(232,238,246,.9)';
    g.beginPath();
    g.ellipse(vx + 1, 3.6, 6, 1.4, 0, 0, TAU);
    g.fill();
  }
}
// The saloon's glass roof (Nov 28, latest, Adrian: "make the roof of that into glass ... the glass where i jumped breaks"): a gilt frame,
// mullions front to back, panes of night with the lamplight under them and the sky's sheen across, snow banked on the back bar. Mine.
function glassRoof(g, x, w) {
  g.fillStyle = '#0f1520';
  g.fillRect(x - 3, 0, w + 6, D);
  // The room's lamplight coming up through it, warmest in the middle.
  g.fillStyle = 'rgba(214,150,82,.16)';
  g.fillRect(x + w * 0.2, 4, w * 0.6, D - 8);
  g.fillStyle = 'rgba(214,150,82,.12)';
  g.fillRect(x + w * 0.35, 6, w * 0.3, D - 12);
  // The sky's sheen: long pale slants, a few panes catching more.
  const r = seeded(141);
  for (let k = 0; k < 9; k++) {
    const sx = x + 20 + r() * (w - 60);
    const sw = 10 + r() * 26;
    g.fillStyle = `rgba(170,190,224,${(0.08 + r() * 0.12).toFixed(3)})`;
    g.beginPath();
    g.moveTo(sx, 1);
    g.lineTo(sx + sw, 1);
    g.lineTo(sx + sw - 8, D - 1);
    g.lineTo(sx - 8, D - 1);
    g.fill();
  }
  // Mullions and the frame.
  g.fillStyle = P.gold;
  for (let mx = x + 26; mx < x + w - 10; mx += 26) g.fillRect(mx - 0.7, 0, 1.4, D);
  g.fillRect(x - 3, D / 2 - 0.6, w + 6, 1.2);
  g.fillStyle = '#1a1c22';
  g.fillRect(x - 3, 0, w + 6, 2.4);
  g.fillRect(x - 3, D - 3.4, w + 6, 3.4);
  g.fillStyle = P.goldHi;
  g.fillRect(x - 3, D - 3.4, w + 6, 1);
  g.fillRect(x - 3, 2.4, w + 6, 0.8);
  // Snow along the back bar, in drifts.
  g.fillStyle = 'rgba(221,228,238,.9)';
  for (let k = 0; k < 7; k++) {
    g.beginPath();
    g.ellipse(x + 30 + r() * (w - 60), 2.5, 10 + r() * 16, 2 + r() * 1.4, 0, 0, TAU);
    g.fill();
  }
}
// Through the glass: a jagged hole where you came down, the panes round it starred, and shards falling into the room for a moment.
function glassBreak(g, vx, now) {
  if (!glassAt) return;
  const [gx, at] = glassAt;
  const y = SALOON.top;
  const r = seeded(gx);
  const pts = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * TAU;
    const rr = 15 + r() * 9;
    pts.push(pr(vx, gx + Math.cos(a) * rr, y, Math.max(-DZ + 2, Math.min(DZ - 2, Math.sin(a) * rr * 0.62))));
  }
  g.fillStyle = '#07080b';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts.slice(1)) g.lineTo(q[0], q[1]);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(214,150,82,.35)';
  g.fill();
  // Cracks running out from the hole.
  g.strokeStyle = 'rgba(214,226,246,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 9; k++) {
    const a = r() * TAU;
    const r0 = 18 + r() * 4;
    const r1 = r0 + 12 + r() * 22;
    const z0 = Math.max(-DZ + 1, Math.min(DZ - 1, Math.sin(a) * r0 * 0.6));
    const z1 = Math.max(-DZ + 1, Math.min(DZ - 1, Math.sin(a) * r1 * 0.6));
    const p0 = pr(vx, gx + Math.cos(a) * r0, y, z0);
    const p1 = pr(vx, gx + Math.cos(a) * r1, y, z1);
    g.moveTo(p0[0], p0[1]);
    g.lineTo(p1[0], p1[1]);
  }
  g.stroke();
  // Shards: tumbling slivers falling to the floor and gone in 0.9 s.
  const e = (now - at) / 1000;
  if (e > 0.9) return;
  for (let k = 0; k < 16; k++) {
    const q = seeded(gx + k * 13);
    const sx = gx + (q() - 0.5) * 40 + (q() - 0.5) * 60 * e;
    const sy = y + 4 + q() * 30 * e + 520 * e * e;
    if (sy > DECK) continue;
    const [px, py] = pr(vx, sx, sy, (q() - 0.5) * DZ);
    const a = q() * TAU + e * (6 + q() * 10);
    const l = 2 + q() * 4;
    g.strokeStyle = `rgba(214,230,250,${(0.9 * (1 - e)).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(px - Math.cos(a) * l, py - Math.sin(a) * l);
    g.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    g.stroke();
  }
}
// The royal cars' little stacks (Nov 28, latest, Adrian: "a really really really short one, do 2 of em each car" either side of the
// hatch, the smoke "really subtle"): squat iron pots with a gilt band at the roof's back, a thin wisp torn back by the wind. Mine.
function chimneys(g, vx, car, now) {
  const h = hatchOf(car);
  for (const [k, x] of [[0, h - 56], [1, h + HATCH_W + 56]]) {
    const [sx, sy] = pr(vx, x, car.top, DZ - 7);
    g.fillStyle = '#0c0d10';
    g.fillRect(sx - 3.5, sy - 9, 7, 9);
    g.fillRect(sx - 5, sy - 11, 10, 2.6);
    g.fillStyle = P.gold;
    g.fillRect(sx - 3.5, sy - 5, 7, 1);
    g.fillStyle = 'rgba(221,228,238,.85)';
    g.fillRect(sx - 5, sy - 11.6, 10, 1);
    for (let j = 0; j < 5; j++) {
      const u = fract(now / (1900 + k * 300) + j / 5 + k * 0.37);
      g.fillStyle = `rgba(160,170,190,${(0.13 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.arc(sx - u * 70, sy - 13 - u * 10 - Math.sin(u * 5 + j) * 2, 2 + u * 7, 0, TAU);
      g.fill();
    }
  }
}
// The rail right of the hatch (Nov 28, latest, Adrian: barriers so you can't skip the rooms): brass posts front and back with two bars and
// a crown finial; it folds flat over 0.45 s once the room's men are out. A gold arrow bobs over the hatch until someone goes through it.
function railAndArrow(g, vx, car, now) {
  const i = RAILED.indexOf(car);
  if (i < 0) return;
  if (campNow?.rl?.[i] && !railAt.has(car.k)) {
    railAt.set(car.k, now);
    play('clank');
  }
  const down = railAt.has(car.k) ? Math.min(1, (now - railAt.get(car.k)) / 450) : 0;
  const a = (1 - (1 - down) ** 3) * (Math.PI / 2);
  const x = railX(car);
  const y = car.top;
  // Folds toward you (the train's way), round its foot.
  const at = (hh, z) => pr(vx, x + Math.sin(a) * hh, y - Math.cos(a) * hh, z);
  g.strokeStyle = P.gold;
  g.lineWidth = 2;
  g.beginPath();
  for (const z of [-DZ + 3, DZ - 3]) {
    const [x0, y0] = at(0, z);
    const [x1, y1] = at(30, z);
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
  }
  for (const hh of [14, 27]) {
    const [x0, y0] = at(hh, -DZ + 3);
    const [x1, y1] = at(hh, DZ - 3);
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
  }
  g.stroke();
  g.strokeStyle = P.goldHi;
  g.lineWidth = 0.8;
  g.beginPath();
  const [hx0, hy0] = at(27.6, -DZ + 3);
  const [hx1, hy1] = at(27.6, DZ - 3);
  g.moveTo(hx0, hy0);
  g.lineTo(hx1, hy1);
  g.stroke();
  // The finial: a small crown on the front post.
  const [fx, fy] = at(33, -DZ + 3);
  g.fillStyle = P.goldHi;
  g.beginPath();
  g.moveTo(fx - 3.5, fy + 2);
  g.lineTo(fx - 3.5, fy - 2);
  g.lineTo(fx - 1.7, fy);
  g.lineTo(fx, fy - 3);
  g.lineTo(fx + 1.7, fy);
  g.lineTo(fx + 3.5, fy - 2);
  g.lineTo(fx + 3.5, fy + 2);
  g.fill();
  if (hatchAt.has(car.k) || !you || Math.abs(you[0] - car.x - car.w / 2) > 700) return;
  // The arrow: down at the hatch, a dark edge, no glow.
  const [ax, ay] = pr(vx, hatchOf(car) + HATCH_W / 2, y - 34 - Math.abs(Math.sin(now / 260)) * 7, 0);
  g.beginPath();
  g.moveTo(ax - 7, ay - 8);
  g.lineTo(ax + 7, ay - 8);
  g.lineTo(ax + 7, ay - 1);
  g.lineTo(ax + 12, ay - 1);
  g.lineTo(ax, ay + 10);
  g.lineTo(ax - 12, ay - 1);
  g.lineTo(ax - 7, ay - 1);
  g.closePath();
  g.fillStyle = P.goldHi;
  g.fill();
  g.strokeStyle = '#1a1206';
  g.lineWidth = 1.6;
  g.stroke();
}
// The rifle's chest in the parlour (Nov 28, latest, Adrian: "add a chest on one of the rooms (second room) inside just add a rifle"): the
// Boss's black case with gilt bands and corners; open, its lid stands back and the empty cradle shows. Mine.
function rifleChest(g, vx, now) {
  const x = PARLOUR.x + 70;
  const open = !!campNow?.cs?.[0];
  onPlane(g, vx, 4, () => {
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.beginPath();
    g.ellipse(x, DECK, 26, 3, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#121318';
    g.fillRect(x - 22, DECK - 18, 44, 18);
    g.fillStyle = P.gold;
    for (const bx of [x - 14, x + 12]) g.fillRect(bx, DECK - 18, 2, 18);
    g.fillRect(x - 22, DECK - 18, 44, 1.2);
    for (const cx of [x - 22, x + 19]) {
      g.fillRect(cx, DECK - 4, 3, 4);
      g.fillRect(cx, DECK - 18, 3, 3);
    }
    if (open) {
      // The lid back on its hinges, the red lining and the empty cradle.
      g.fillStyle = '#121318';
      g.beginPath();
      g.moveTo(x - 22, DECK - 18);
      g.lineTo(x + 22, DECK - 18);
      g.lineTo(x + 20, DECK - 34);
      g.lineTo(x - 20, DECK - 34);
      g.fill();
      g.fillStyle = '#5a1a18';
      g.fillRect(x - 18, DECK - 31, 36, 11);
      g.fillStyle = P.gold;
      g.fillRect(x - 20, DECK - 34, 40, 1.2);
      g.fillStyle = '#2a0e0d';
      g.fillRect(x - 19, DECK - 19, 38, 2);
    } else {
      // Shut: a domed lid, a gilt hasp, the room's lamplight along its top.
      g.fillStyle = '#17181e';
      g.beginPath();
      g.moveTo(x - 22, DECK - 18);
      g.quadraticCurveTo(x, DECK - 30, x + 22, DECK - 18);
      g.fill();
      g.fillStyle = P.gold;
      g.fillRect(x - 2, DECK - 22, 4, 6);
      g.strokeStyle = 'rgba(255,196,120,.5)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 18, DECK - 20);
      g.quadraticCurveTo(x, DECK - 29.5, x + 18, DECK - 20);
      g.stroke();
      // A slow gleam on the hasp so it reads as something to open.
      const u = fract(now / 2200);
      if (u < 0.2) light(g, '255,224,160', x, DECK - 19, 6, 0.6 * Math.sin((u / 0.2) * Math.PI));
    }
  });
}
function parlourFloor(g, x, w) {
  const r = seeded(75);
  g.fillStyle = '#4a3020';
  g.fillRect(x - 3, 0, w + 6, D);
  for (let bx = x - 6; bx < x + w + 6; bx += 8) {
    for (let y = 0; y < D; y += 8) {
      const up = (Math.floor((bx - x) / 8) + y / 8) % 2;
      g.fillStyle = up ? 'rgba(0,0,0,.18)' : 'rgba(255,220,170,.05)';
      g.fillRect(bx, y, 8, 4);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(bx, y + (up ? 4 : 0), 8, 0.6);
      g.fillRect(bx + (up ? 0 : 4), y, 0.6, 8);
    }
  }
  for (let k = 0; k < w / 20; k++) {
    g.fillStyle = 'rgba(255,230,190,.06)';
    g.fillRect(x + r() * w, r() * D, 10 + r() * 20, 1);
  }
  g.fillStyle = '#1c3d31';
  g.fillRect(x + 14, DZ - 10, w - 28, 20);
  g.fillStyle = '#12291f';
  g.fillRect(x + 20, DZ - 6, w - 40, 12);
  g.strokeStyle = P.gold;
  g.lineWidth = 1;
  g.strokeRect(x + 17, DZ - 8, w - 34, 16);
  for (let fx = x + 30; fx < x + w - 30; fx += 22) {
    g.fillStyle = 'rgba(168,132,63,.55)';
    g.beginPath();
    g.ellipse(fx, DZ, 4, 2, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(220,200,150,.6)';
  for (let fy = DZ - 9; fy < DZ + 10; fy += 2) {
    g.fillRect(x + 11, fy, 3, 0.8);
    g.fillRect(x + w - 14, fy, 3, 0.8);
  }
  g.fillStyle = 'rgba(255,220,160,.1)';
  g.fillRect(x - 3, 0, w + 6, D);
}
function innerFloor(g, x, w, k) {
  if (k === 'parlour') return parlourFloor(g, x, w);
  const r = seeded(k === 'dining' ? 71 : 73);
  g.fillStyle = k === 'dining' ? '#5b4029' : '#4c3220';
  g.fillRect(x - 3, 0, w + 6, D);
  for (let y = 3; y < D; y += 4) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x - 3, y, w + 6, 0.7);
  }
  for (let k2 = 0; k2 < w / 12; k2++) {
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(x + r() * w, Math.floor(r() * 8) * 4, 0.7, 4);
  }
  g.fillStyle = k === 'dining' ? '#6e1f1a' : '#3a1414';
  g.fillRect(x + 8, DZ - 8, w - 16, 16);
  g.fillStyle = P.gold;
  g.fillRect(x + 8, DZ - 8, w - 16, 1);
  g.fillRect(x + 8, DZ + 7, w - 16, 1);
  g.fillStyle = 'rgba(255,220,160,.12)';
  g.fillRect(x - 3, 0, w + 6, D);
}

// ---------- Ends: the front carried round the corner, laid on the end quad (an affine fit of its trapezoid) ----------
function endFace(g, q, paint, key, w = D, h = 40) {
  // q: front top, front bottom, back bottom, back top (screen = world here).
  const [a, b, , d] = q;
  const c = sprite(key, [0, 0, w, h], paint);
  g.save();
  g.transform((d[0] - a[0]) / w, (d[1] - a[1]) / w, (b[0] - a[0]) / h, (b[1] - a[1]) / h, a[0], a[1]);
  g.drawImage(c, 0, 0, w, h);
  g.restore();
}
// A block's visible end face, painted by `paint(g, w, h)` in a w x h box (w the depth, h the face's height), shaded by which way it faces.
// `only` ('l' or 'r'): draw that end alone (a crate stack's side shows only where it stands over its neighbour).
function drawEnds(g, vx, x0, x1, y0, y1, paint, key, only) {
  const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (const f of sides(vx, pts)) {
    if (Math.abs(f.n[0]) < 0.9) continue;
    const left = f.n[0] < 0;
    if (only && only !== (left ? 'l' : 'r')) continue;
    // Order the quad so it runs top-front, bottom-front, bottom-back, top-back.
    const [qa, qb, qc, qd] = f.q;
    const top = f.a[1] < f.b[1] ? [qa, qb, qc, qd] : [qb, qa, qd, qc];
    endFace(g, top, (h) => {
      paint(h, D, y1 - y0, left);
      // Shade: the end facing away from the moon is darker, and it darkens going back.
      h.fillStyle = hgrad(h, 0, D, [[0, `rgba(4,6,12,${left ? 0.1 : 0.3})`], [1, `rgba(4,6,12,${left ? 0.35 : 0.55})`]]);
      h.fillRect(0, 0, D, y1 - y0);
    }, `${key}-${left ? 'l' : 'r'}`, D, y1 - y0);
  }
}
const lacEnd = (seed, door) => (h, w, hh) => {
  lacquer(h, 0, w, 0, hh, seed, { panel: 100 });
  if (door) {
    h.fillStyle = '#07080b';
    h.fillRect(w / 2 - 6, hh * 0.18, 12, hh * 0.78);
    h.fillStyle = P.gold;
    h.fillRect(w / 2 - 6, hh * 0.18, 12, 0.8);
  }
};
// A row at a time, so a three-row side is three crates, not one tall one.
// Nov 28, later: each row the kind of the front piece at that corner (the front carried round).
const crateEnd = (i, side) => (h, w, hh) => {
  for (let y = 0; y < hh - 1; y += CRATE_H) {
    const k = CRATES[i][2] - 1 - y / CRATE_H;
    const m = side === 'l' ? 0 : pieceCuts(i, k).length - 2;
    paintPiece(h, 0, w, y, CRATE_H, loadOf(i, k, m), i * 11 + k * 3 + m);
  }
};
// ---------- Live state: who's where, the rooms' hatches and doors, how far each room shows ----------
let you = null;
let bodies = [];
// When each hatch swung open, each door burst open (`${k}0` the back, `${k}1` the front), and how far each room shows its inside.
const hatchAt = new Map();
const doorAt = new Map();
const inside = new Map();
// Nov 28, latest: where you went through the saloon's glass roof [x, ms]; when each royal car's rail went down; the room's snapshot.
let glassAt = null;
const railAt = new Map();
let campNow = null;
let seenAt = 0;
// Route seconds where play starts (and the knife drop lands): Dec 5, Adrian: the route ran on the page's clock, so the landing came
// anywhere, the tunnel too (gone since Dec 6). Early in the forest (trainland.js SEG).
export const LAND_S = 4;
export function resetTrain() {
  trainState.lookoutDown = true;
  trainDev.shift = LAND_S - performance.now() / 1000;
  trainDev.at = null;
  trainDev.vx = null;
  trainDev.hotel = null;
  trainDev.cliff = null;
  trainDev.peek = null;
  Side.resetSide();
  Side.resetStrays();
  lastX.clear();
  lastY.clear();
  hatchAt.clear();
  doorAt.clear();
  inside.clear();
  glassAt = null;
  railAt.clear();
}
// The page tells the art where you are and where everyone is (client.js drawRoadWorld).
export function trainSees(me, list) {
  you = me;
  bodies = list;
}
const lastX = new Map();
const lastY = new Map();
const FADE_S = 0.3;
function watch(now) {
  const all = [...(you ? [{ id: 'you', x: you[0], y: you[1] }] : []), ...bodies];
  for (const p of all) {
    const key = p.id ?? p;
    const was = lastX.get(key) ?? p.x;
    const wasY = lastY.get(key) ?? p.y;
    lastX.set(key, p.x);
    lastY.set(key, p.y);
    for (const c of ROOMS) {
      const h = hatchOf(c);
      // Nov 28, latest (Adrian): the saloon's roof is glass; it breaks wherever you come down through it.
      const glass = c === SALOON;
      if (!hatchAt.has(c.k) && wasY <= c.top && p.y > c.top && (glass ? p.x > c.x + 6 && p.x < c.x + c.w - 6 : p.x > h && p.x < h + HATCH_W)) {
        hatchAt.set(c.k, now);
        if (glass) glassAt = [Math.round(p.x), now];
        play(glass ? 'glass' : 'hatch');
      }
      if (p.y <= c.top || p.y > DECK + 30) continue;
      for (const [i, x, d] of [[0, c.x, -1], [1, c.x + c.w, 1]]) {
        if (!doorAt.has(c.k + i) && (was - x) * d <= 0 && (p.x - x) * d > 0) {
          doorAt.set(c.k + i, now);
          play('slam');
        }
      }
    }
  }
  // You inside a room: its closed side fades away; out of it, back.
  const dt = Math.min(0.1, Math.max(0, (now - seenAt) / 1000));
  seenAt = now;
  for (const c of ROOMS) {
    const inRoom = trainDev.peek === c.k || (!!you && you[0] > c.x && you[0] < c.x + c.w && you[1] > c.top + 2 && you[1] <= DECK + 2);
    const v = inside.get(c.k) ?? 0;
    inside.set(c.k, inRoom ? Math.min(1, v + dt / FADE_S) : Math.max(0, v - dt / FADE_S));
  }
}

// ---------- Drawing a car ----------
let Q = 1;
// ---------- The royal cars' far wall (Nov 28): baked once per car ----------
function pilaster(h, L, px, y0, y1) {
  h.fillStyle = L.wood;
  h.fillRect(px - 4, y0, 8, y1 - y0);
  h.fillStyle = 'rgba(0,0,0,.45)';
  h.fillRect(px - 1.6, y0 + 6, 0.8, y1 - y0 - 12);
  h.fillRect(px + 1, y0 + 6, 0.8, y1 - y0 - 12);
  h.fillStyle = L.woodHi;
  h.fillRect(px - 4, y0, 1, y1 - y0);
  h.fillStyle = P.gold;
  h.fillRect(px - 6, y0, 12, 3);
  h.fillRect(px - 5, y1 - 4, 10, 3);
  h.fillStyle = P.goldHi;
  h.fillRect(px - 6, y0, 12, 0.8);
}
// A drape hung at a window's head: a swag across, a gold fringe under it, the sides drawn back and tied with gold cord.
function windowDrapes(h, L, b, wx, ww) {
  const hy = b.y - (b.fan ? b.fan + 7 : 3);
  const foot = b.y + b.h + 3;
  const tie = b.y + b.h * 0.62;
  for (const [ex, d] of [[wx - 6, 1], [wx + ww + 6, -1]]) {
    h.fillStyle = L.drape;
    h.beginPath();
    h.moveTo(ex, hy);
    h.lineTo(ex + d * 13, hy);
    h.quadraticCurveTo(ex + d * 7, tie - 10, ex + d * 7, tie);
    h.quadraticCurveTo(ex + d * 6, foot - 8, ex + d * 9, foot);
    h.lineTo(ex, foot);
    h.closePath();
    h.fill();
    h.strokeStyle = L.drapeDk;
    h.lineWidth = 1.2;
    h.beginPath();
    h.moveTo(ex + d * 6, hy + 2);
    h.quadraticCurveTo(ex + d * 4, tie - 8, ex + d * 4, tie);
    h.quadraticCurveTo(ex + d * 3.5, foot - 8, ex + d * 5, foot);
    h.stroke();
    h.fillStyle = P.gold;
    h.beginPath();
    h.ellipse(ex + d * 6, tie, 4, 1.6, 0, 0, TAU);
    h.fill();
    h.fillRect(ex + d * 8 - 0.6, tie, 1.2, 6);
  }
  h.fillStyle = L.drape;
  h.beginPath();
  h.moveTo(wx - 8, hy - 1);
  h.lineTo(wx + ww + 8, hy - 1);
  h.quadraticCurveTo(wx + ww / 2, hy + 18, wx - 8, hy - 1);
  h.fill();
  h.strokeStyle = P.gold;
  h.lineWidth = 1.4;
  h.setLineDash([1, 1.4]);
  h.beginPath();
  h.moveTo(wx - 7, hy);
  h.quadraticCurveTo(wx + ww / 2, hy + 19, wx + ww + 7, hy);
  h.stroke();
  h.setLineDash([]);
  h.fillStyle = P.gold;
  h.fillRect(wx - 9, hy - 3, ww + 18, 2.2);
}
function royalWall(h, car, top) {
  const L = LOOK[car.k];
  const b = winBox(car);
  const x0 = car.x;
  const x1 = car.x + car.w;
  const dado = DECK - L.dado;
  const wins = windowsOf(car);
  const bay = car.w / L.n;
  h.fillStyle = L.wall;
  h.fillRect(x0, top, car.w, DECK - top + 2);
  if (car.k === 'dining') {
    // Damask: a lozenge repeat in the darker red, a gold fleck in each.
    for (let y = top + 18, row = 0; y < dado; y += 12, row++)
      for (let x = x0 + (row % 2) * 8; x < x1; x += 16) {
        h.fillStyle = L.wallDk;
        h.beginPath();
        h.moveTo(x, y - 5);
        h.lineTo(x + 3.6, y);
        h.lineTo(x, y + 5);
        h.lineTo(x - 3.6, y);
        h.fill();
        h.fillStyle = 'rgba(168,132,63,.35)';
        h.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
  } else if (car.k === 'saloon') {
    // Tooled leather in squares, a gilt tack at each corner.
    for (let y = top + 16; y < dado; y += 13)
      for (let x = x0; x < x1; x += 13) {
        h.fillStyle = L.wallDk;
        h.fillRect(x + 1.5, y + 1.5, 10, 10);
        h.fillStyle = 'rgba(255,220,170,.06)';
        h.fillRect(x + 1.5, y + 1.5, 10, 0.8);
        h.fillStyle = 'rgba(168,132,63,.45)';
        h.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
  } else {
    // Regency stripe: broad dark bands, a thin gold pinstripe between.
    for (let x = x0; x < x1; x += 14) {
      h.fillStyle = L.wallDk;
      h.fillRect(x, top, 6, dado - top);
      h.fillStyle = 'rgba(168,132,63,.3)';
      h.fillRect(x + 9.5, top, 0.6, dado - top);
    }
  }
  // The ceiling cove: dark wood, gilt dentils, its shadow down the wall.
  h.fillStyle = vgrad(h, top + 14, top + 44, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  h.fillRect(x0, top + 14, car.w, 30);
  h.fillStyle = L.wood;
  h.fillRect(x0, top, car.w, 14);
  h.fillStyle = L.woodHi;
  h.fillRect(x0, top + 11.5, car.w, 1.5);
  h.fillStyle = P.gold;
  for (let x = x0 + 3; x < x1 - 3; x += 6) h.fillRect(x, top + 6, 3, 3.5);
  h.fillRect(x0, top + 13.5, car.w, 1.2);
  for (let i = 1; i < L.n; i++) pilaster(h, L, x0 + i * bay, top + 15, dado - 3);
  // The windows: cut through to the night, gilt frames and glazing bars, sills.
  h.globalCompositeOperation = 'destination-out';
  h.beginPath();
  for (const [wx, ww] of wins) winPath(h, car, wx, ww);
  h.fill();
  h.globalCompositeOperation = 'source-over';
  for (const [wx, ww] of wins) {
    h.beginPath();
    winPath(h, car, wx, ww);
    h.strokeStyle = P.gold;
    h.lineWidth = 2.6;
    h.stroke();
    h.strokeStyle = 'rgba(255,236,190,.4)';
    h.lineWidth = 0.6;
    h.stroke();
    h.fillStyle = P.gold;
    h.fillRect(wx + ww / 2 - 0.7, b.y + (b.arch ? 2 : 0), 1.4, b.h);
    if (b.arch) h.fillRect(wx, b.y + ww / 2, ww, 1.2);
    if (b.fan) for (let k = 1; k < 4; k++) h.fillRect(wx + (k * ww) / 4 - 0.5, b.y - b.fan - 4, 1, b.fan);
    h.fillStyle = L.woodHi;
    h.fillRect(wx - 4, b.y + b.h, ww + 8, 3);
    h.fillStyle = 'rgba(0,0,0,.4)';
    h.fillRect(wx - 4, b.y + b.h + 3, ww + 8, 1.5);
    windowDrapes(h, L, b, wx, ww);
  }
  // The wainscot: raised panels under the dado rail, gold beading; the skirting.
  h.fillStyle = L.wood;
  h.fillRect(x0, dado, car.w, DECK - dado + 2);
  const n = Math.round((car.w - 8) / 48);
  const pw = (car.w - 8) / n;
  for (let i = 0; i < n; i++) {
    const pa = x0 + 6 + i * pw;
    const pb = pa + pw - 5;
    const ya = dado + 5;
    const yb = DECK - 9;
    h.fillStyle = 'rgba(0,0,0,.28)';
    h.fillRect(pa, ya, pb - pa, yb - ya);
    h.fillStyle = L.woodHi;
    h.fillRect(pa, ya, pb - pa, 1);
    h.fillRect(pa, ya, 1, yb - ya);
    h.fillStyle = 'rgba(0,0,0,.55)';
    h.fillRect(pa, yb - 1, pb - pa, 1);
    h.fillRect(pb - 1, ya, 1, yb - ya);
    h.strokeStyle = 'rgba(168,132,63,.55)';
    h.lineWidth = 0.7;
    h.strokeRect(pa + 3.5, ya + 3.5, pb - pa - 7, yb - ya - 7);
  }
  h.fillStyle = L.woodHi;
  h.fillRect(x0, dado - 3, car.w, 3);
  h.fillStyle = P.gold;
  h.fillRect(x0, dado - 3.6, car.w, 1);
  h.fillRect(x0, dado, car.w, 0.8);
  h.fillStyle = '#0d0907';
  h.fillRect(x0, DECK - 5, car.w, 5);
  h.fillStyle = P.gold;
  h.fillRect(x0, DECK - 5.6, car.w, 0.8);
  // Sconces on the pilasters: two gilt arms, a fringed shade on each.
  for (let i = 1; i < L.n; i++) {
    const px = x0 + i * bay;
    const sy = b.y + b.h * 0.42;
    h.strokeStyle = P.gold;
    h.lineWidth = 1.2;
    h.beginPath();
    h.moveTo(px, sy + 8);
    h.quadraticCurveTo(px - 7, sy + 8, px - 7, sy);
    h.moveTo(px, sy + 8);
    h.quadraticCurveTo(px + 7, sy + 8, px + 7, sy);
    h.stroke();
    for (const sx of [px - 7, px + 7]) {
      h.fillStyle = '#ffe9c0';
      h.beginPath();
      h.moveTo(sx - 3.6, sy);
      h.lineTo(sx + 3.6, sy);
      h.lineTo(sx + 2, sy - 5.5);
      h.lineTo(sx - 2, sy - 5.5);
      h.fill();
      h.fillStyle = P.gold;
      h.fillRect(sx - 3.6, sy - 0.6, 7.2, 0.9);
    }
  }
  if (car.k === 'saloon') return studyProps(h, car, top, L);
  (car.k === 'dining' ? diningProps : parlourProps)(h, car, top, L);
  (car.k === 'dining' ? diningMore : parlourMore)(h, car, top, L);
}
// A chair seen from behind the table: its tall back, the upholstery, gilt finials.
function chairBack(h, L, cx, y0, y1) {
  h.fillStyle = L.wood;
  h.fillRect(cx - 6, y0, 12, y1 - y0);
  h.fillStyle = L.drape;
  rr(h, cx - 4, y0 + 2.5, 8, y1 - y0 - 6, 2);
  h.fill();
  h.fillStyle = 'rgba(255,220,170,.14)';
  h.fillRect(cx - 4, y0 + 2.5, 8, 1);
  h.fillStyle = P.gold;
  h.fillRect(cx - 6.5, y0 - 2, 2, 2.5);
  h.fillRect(cx + 4.5, y0 - 2, 2, 2.5);
}
function diningProps(h, car, top, L) {
  const x0 = car.x;
  const x1 = car.x + car.w;
  // The long table laid for dinner: chairs behind it, a white cloth with a scalloped hem, plates, glasses, a candelabrum. Nov 29: moved
  // right of the card game (their table and chairs are live, `roomLife`).
  const ta = x0 + DINE_A;
  const tb = x0 + DINE_B;
  for (let cx = ta + 22; cx < tb - 10; cx += 34) chairBack(h, L, cx, DECK - 62, DECK - 34);
  h.fillStyle = L.wood;
  h.fillRect(ta + 6, DECK - 22, 4, 22);
  h.fillRect(tb - 10, DECK - 22, 4, 22);
  h.fillStyle = '#e6dfcc';
  h.beginPath();
  h.moveTo(ta, DECK - 37);
  h.lineTo(tb, DECK - 37);
  h.lineTo(tb, DECK - 24);
  for (let x = tb; x > ta; x -= 10) h.quadraticCurveTo(x - 5, DECK - 19, x - 10, DECK - 24);
  h.closePath();
  h.fill();
  h.fillStyle = 'rgba(0,0,0,.14)';
  h.fillRect(ta, DECK - 33, tb - ta, 9);
  h.fillStyle = P.gold;
  h.fillRect(ta, DECK - 24.5, tb - ta, 0.8);
  for (let x = ta + 18; x < tb - 10; x += 34) {
    h.fillStyle = '#f4efe2';
    h.beginPath();
    h.ellipse(x, DECK - 37.5, 6, 1.4, 0, 0, TAU);
    h.fill();
    h.strokeStyle = 'rgba(220,230,240,.7)';
    h.lineWidth = 0.8;
    h.beginPath();
    h.moveTo(x + 10, DECK - 37);
    h.lineTo(x + 10, DECK - 41);
    h.stroke();
    h.fillStyle = 'rgba(120,20,24,.85)';
    h.fillRect(x + 8.6, DECK - 44, 2.8, 3);
  }
  const cm = (ta + tb) / 2;
  h.fillStyle = P.gold;
  h.fillRect(cm - 1, DECK - 54, 2, 17);
  h.fillRect(cm - 4, DECK - 38.5, 8, 1.5);
  h.strokeStyle = P.gold;
  h.lineWidth = 1.2;
  h.beginPath();
  h.moveTo(cm - 9, DECK - 52);
  h.quadraticCurveTo(cm - 9, DECK - 46, cm, DECK - 46);
  h.quadraticCurveTo(cm + 9, DECK - 46, cm + 9, DECK - 52);
  h.stroke();
  for (const cx of [cm - 9, cm, cm + 9]) {
    const cy = cx === cm ? DECK - 54 : DECK - 52;
    h.fillStyle = '#efe6cf';
    h.fillRect(cx - 0.9, cy - 6, 1.8, 6);
    h.fillStyle = '#ffd98a';
    h.beginPath();
    h.ellipse(cx, cy - 8, 1.2, 2.2, 0, 0, TAU);
    h.fill();
  }
  diningExtras(h, car, top, L);
}
function parlourProps(h, car, top, L) {
  const x0 = car.x;
  const x1 = car.x + car.w;
  // The bar in the last bay: a gilt mirror, glass shelves of bottles, the counter with a brass foot rail.
  const ba = x0 + 3 * (car.w / L.n) + 8;
  const bb = x1 - 16;
  const my0 = top + 26;
  const my1 = DECK - 44;
  h.fillStyle = vgrad(h, my0, my1, [[0, '#2a3a40'], [0.5, '#1b272c'], [1, '#232f33']]);
  h.fillRect(ba, my0, bb - ba, my1 - my0);
  h.fillStyle = 'rgba(255,226,180,.1)';
  h.beginPath();
  h.moveTo(ba + 14, my0);
  h.lineTo(ba + 34, my0);
  h.lineTo(ba + 6, my1);
  h.lineTo(ba, my1);
  h.fill();
  h.strokeStyle = P.gold;
  h.lineWidth = 3;
  h.strokeRect(ba, my0, bb - ba, my1 - my0);
  h.strokeStyle = P.goldHi;
  h.lineWidth = 0.7;
  h.strokeRect(ba + 2, my0 + 2, bb - ba - 4, my1 - my0 - 4);
  crest(h, (ba + bb) / 2, my0 - 2, 0.6);
  const glass = ['#8a5a1e', '#1f4a2c', 'rgba(200,214,226,.55)', '#3a1410', '#a8742a', '#26402e'];
  const r = seeded(83);
  for (const sy of [my0 + 24, my1 - 6]) {
    h.fillStyle = 'rgba(200,220,230,.4)';
    h.fillRect(ba + 4, sy, bb - ba - 8, 1.2);
    for (let x = ba + 8; x < bb - 8; x += 6 + r() * 3) {
      const bh = 9 + r() * 6;
      h.fillStyle = glass[Math.floor(r() * glass.length)];
      h.fillRect(x, sy - bh, 4, bh);
      h.fillRect(x + 1.2, sy - bh - 4, 1.6, 4);
      h.fillStyle = 'rgba(255,240,210,.35)';
      h.fillRect(x + 0.6, sy - bh + 1, 0.7, bh - 2);
    }
  }
  h.fillStyle = L.woodHi;
  h.fillRect(ba - 6, DECK - 40, bb - ba + 12, 4);
  h.fillStyle = P.gold;
  h.fillRect(ba - 6, DECK - 40, bb - ba + 12, 0.8);
  // The counter's front in mahogany, lighter than the ebony panelling behind it.
  h.fillStyle = vgrad(h, DECK - 36, DECK - 5, [[0, '#4a2a1a'], [1, '#2a170e']]);
  h.fillRect(ba - 3, DECK - 36, bb - ba + 6, 31);
  for (let x = ba; x < bb - 10; x += 22) {
    h.strokeStyle = 'rgba(168,132,63,.6)';
    h.lineWidth = 0.8;
    h.strokeRect(x + 2, DECK - 32, 18, 22);
  }
  h.fillStyle = P.goldHi;
  h.fillRect(ba - 3, DECK - 10, bb - ba + 6, 1.6);
  // A palm in a brass pot beside the bar.
  const px = ba - 13;
  h.fillStyle = P.gold;
  h.beginPath();
  h.moveTo(px - 7, DECK - 18);
  h.lineTo(px + 7, DECK - 18);
  h.lineTo(px + 5, DECK - 5);
  h.lineTo(px - 5, DECK - 5);
  h.fill();
  h.strokeStyle = '#163a22';
  h.lineWidth = 2;
  for (const [a, l] of [[-2.4, 22], [-2, 26], [-1.6, 28], [-1.2, 24], [-0.8, 20], [-2.8, 16], [-0.4, 15]]) {
    h.beginPath();
    h.moveTo(px, DECK - 18);
    h.quadraticCurveTo(px + Math.cos(a) * l * 0.5, DECK - 18 + Math.sin(a) * l * 0.9, px + Math.cos(a) * l, DECK - 18 + Math.sin(a) * l * 0.6);
    h.stroke();
  }
  // The grand piano at the back end, its lid up: black lacquer, gold edges, the keys, its bench.
  const pa = x0 + 48;
  const pt = DECK - 40;
  h.fillStyle = '#0b0c10';
  h.beginPath();
  h.moveTo(pa, pt);
  h.lineTo(pa + 64, pt);
  h.quadraticCurveTo(pa + 98, pt, pa + 100, pt + 7);
  h.quadraticCurveTo(pa + 98, pt + 13, pa + 80, pt + 13);
  h.lineTo(pa, pt + 13);
  h.closePath();
  h.fill();
  h.fillStyle = P.gold;
  h.fillRect(pa, pt + 12, 80, 0.9);
  h.fillStyle = '#121419';
  h.beginPath();
  h.moveTo(pa + 10, pt);
  h.lineTo(pa + 90, pt - 26);
  h.lineTo(pa + 94, pt - 23);
  h.lineTo(pa + 26, pt);
  h.fill();
  h.strokeStyle = P.gold;
  h.lineWidth = 0.8;
  h.beginPath();
  h.moveTo(pa + 10, pt);
  h.lineTo(pa + 90, pt - 26);
  h.stroke();
  h.strokeStyle = '#2b303a';
  h.lineWidth = 1;
  h.beginPath();
  h.moveTo(pa + 60, pt);
  h.lineTo(pa + 62, pt - 15);
  h.stroke();
  h.fillStyle = 'rgba(160,176,206,.18)';
  h.fillRect(pa + 2, pt + 1, 70, 1);
  h.fillStyle = '#efe9da';
  h.fillRect(pa - 6, pt + 2, 8, 4);
  h.fillStyle = '#0b0c10';
  for (const lx of [pa + 4, pa + 46, pa + 86]) {
    h.fillRect(lx - 2, pt + 13, 4.5, DECK - 6 - pt - 13);
    h.fillStyle = P.gold;
    h.fillRect(lx - 2.4, DECK - 7, 5.2, 2.2);
    h.fillStyle = '#0b0c10';
  }
  // The sofa in cognac leather, button tufted, rolled arms; a side table and its lamp.
  const sa = x0 + SOFA_A;
  const sb = x0 + SOFA_B;
  h.fillStyle = '#5e3219';
  rr(h, sa, DECK - 44, sb - sa, 22, 5);
  h.fill();
  h.fillStyle = '#6e3c1f';
  rr(h, sa - 4, DECK - 26, sb - sa + 8, 12, 3);
  h.fill();
  for (const ax of [sa - 8, sb - 4]) {
    h.fillStyle = '#6e3c1f';
    rr(h, ax, DECK - 36, 12, 22, 5);
    h.fill();
    h.fillStyle = 'rgba(255,220,170,.16)';
    h.fillRect(ax + 2, DECK - 35, 8, 1);
  }
  h.fillStyle = 'rgba(0,0,0,.4)';
  for (let x = sa + 8; x < sb - 4; x += 10)
    for (const y of [DECK - 38, DECK - 30]) {
      h.beginPath();
      h.arc(x + (y === DECK - 30 ? 5 : 0), y, 0.9, 0, TAU);
      h.fill();
    }
  h.fillStyle = 'rgba(255,220,170,.14)';
  h.fillRect(sa + 3, DECK - 43, sb - sa - 6, 1);
  h.fillStyle = '#0b0907';
  for (const lx of [sa, sb - 3]) h.fillRect(lx, DECK - 14, 3, 9);
  const lt = x0 + 150;
  h.fillStyle = L.wood;
  h.fillRect(lt - 8, DECK - 26, 16, 3);
  h.fillRect(lt - 1, DECK - 23, 2, 18);
  h.fillRect(lt - 6, DECK - 6, 12, 2);
  h.fillStyle = P.gold;
  h.fillRect(lt - 0.8, DECK - 40, 1.6, 14);
  h.fillStyle = '#ffe3a8';
  h.beginPath();
  h.moveTo(lt - 8, DECK - 38);
  h.lineTo(lt + 8, DECK - 38);
  h.lineTo(lt + 5, DECK - 47);
  h.lineTo(lt - 5, DECK - 47);
  h.fill();
  h.fillStyle = P.gold;
  h.fillRect(lt - 8, DECK - 38.5, 16, 1);
}
// A chandelier hung from the ceiling between the far wall and the floor's middle: gilt ring and arms, candles, crystal drops.
const chandSprite = (s) =>
  sprite(`tr-chand-${s}`, [-24 * s, 0, 48 * s, 44 * s], (g) => {
    g.scale(s, s);
    g.strokeStyle = P.gold;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 12);
    g.stroke();
    g.fillStyle = P.gold;
    g.beginPath();
    g.ellipse(0, 14, 3, 2.4, 0, 0, TAU);
    g.fill();
    g.fillRect(-1, 14, 2, 16);
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(0, 26, 18, 3.4, 0, 0, Math.PI);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 20, 10, 2.2, 0, 0, Math.PI);
    g.stroke();
    for (const [x, y] of [[-18, 26], [-9, 28.8], [0, 29.4], [9, 28.8], [18, 26], [-10, 20], [10, 20]]) {
      g.fillStyle = '#efe6cf';
      g.fillRect(x - 0.8, y - 5, 1.6, 4);
      g.fillStyle = P.gold;
      g.fillRect(x - 1.8, y - 1.4, 3.6, 1.4);
      g.fillStyle = '#ffdc90';
      g.beginPath();
      g.ellipse(x, y - 6.5, 1.1, 2, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(230,240,255,.8)';
    for (let k = -4; k <= 4; k++) {
      const x = k * 4.2;
      const y = 26 + Math.sqrt(Math.max(0, 1 - (x / 18) ** 2)) * 3.4;
      g.fillRect(x - 0.5, y + 1, 1, 3 + (k % 2 ? 0 : 2));
    }
    g.fillStyle = P.gold;
    g.beginPath();
    g.moveTo(-2.5, 30);
    g.lineTo(2.5, 30);
    g.lineTo(0, 38);
    g.fill();
    g.fillStyle = 'rgba(230,240,255,.85)';
    g.beginPath();
    g.ellipse(0, 40, 1.4, 2.2, 0, 0, TAU);
    g.fill();
  });
const chandsOf = (car) => LOOK[car.k].chand.map((f) => car.x + car.w * f);
function chandeliers(g, vx, car, t) {
  const s = car.k === 'parlour' ? 1.35 : 1.15;
  onPlane(g, vx, DZ * 0.3, () => {
    chandsOf(car).forEach((x, i) => {
      // They sway a little with the train.
      g.save();
      g.translate(x, car.top + 14);
      g.rotate(Math.sin(t * 1.7 + i * 2) * 0.035);
      stamp(g, chandSprite(s), 0, 0);
      g.restore();
    });
  });
}
let warmed = false;
// The back wall of a cut-away car, on the plane z = DZ: its windows show the night streaming past (they're holes into the sky we drew).
function backWall(g, vx, car, top, t, now) {
  onPlane(g, vx, DZ - 0.5, () => {
    const s = sprite(`tr-back-${car.k}`, [car.x, top, car.w, DECK - top + 2], (h) => {
      royalWall(h, car, top);
    });
    stamp(g, s);
  });
}
const windowsOf = (car) => {
  const out = [];
  const L = LOOK[car.k];
  const n = L ? L.n : car.k === 'saloon' ? 4 : 6;
  const ww = L ? L.ww : car.k === 'saloon' ? 70 : 48;
  for (let i = 0; i < n; i++) {
    const wx = car.x + ((i + 0.5) * car.w) / n - ww / 2;
    if (L && L.skip === i) continue;
    out.push([wx, ww]);
  }
  return out;
};
// What you see through a cut-away car's far windows: the night going by, at the track-side trees' speed.
function throughWindows(g, vx, car, top, t, view) {
  const b = winBox(car);
  const y0 = b.y - (b.fan ? b.fan + 4 : 0);
  const y1 = b.y + b.h;
  onPlane(g, vx, DZ - 0.6, () => {
    g.save();
    g.beginPath();
    for (const [wx, ww] of windowsOf(car)) winPath(g, car, wx, ww);
    g.clip();
    g.fillStyle = vgrad(g, y0 - 8, y1 + 4, [[0, '#1d2a45'], [0.6, '#243250'], [1, '#2d3a55']]);
    g.fillRect(car.x, y0 - 8, car.w, y1 - y0 + 14);
    g.fillStyle = '#8f9cb5';
    g.fillRect(car.x, y1 - 6, car.w, 10);
    g.fillStyle = 'rgba(230,236,248,.7)';
    const sh = Math.max(9, (y1 - y0) * 0.45);
    for (let k = 0; k < car.w / 37; k++) g.fillRect(car.x + ((k * 97) % car.w), y0 + 3 + ((k * 13) % sh), 1, 1);
    const c = t * V * 0.9;
    for (let i = Math.floor((car.x + c) / 34) - 1; i < Math.ceil((car.x + car.w + c) / 34) + 1; i++) {
      const r = seeded(((i % 5000) + 5000) * 3 + 9);
      const x = i * 34 - c + r() * 20;
      g.fillStyle = '#0a1120';
      g.beginPath();
      g.moveTo(x, y1 - 44);
      g.lineTo(x + 12, y1 + 4);
      g.lineTo(x - 12, y1 + 4);
      g.fill();
    }
    // The royal cars' glass: a faint slant of the room's lamplight across each pane.
    if (ROYAL(car)) {
      g.fillStyle = 'rgba(255,226,180,.07)';
      for (const [wx, ww] of windowsOf(car)) {
        g.beginPath();
        g.moveTo(wx + ww * 0.25, y0);
        g.lineTo(wx + ww * 0.5, y0);
        g.lineTo(wx + ww * 0.2, y1);
        g.lineTo(wx - ww * 0.05, y1);
        g.fill();
      }
    }
    g.restore();
  });
}
function drawCar(g, vx, car, t, now, view) {
  // The engine's drivers and every bogie's wheels turn with the speed.
  const spin = Math.floor(((t * V) / W_R / (TAU / 6)) * 6) % 6;
  if (CUTAWAY(car)) {
    const top = car.k === 'saloon' ? 318 : car.top;
    throughWindows(g, vx, car, top, t, view);
    backWall(g, vx, car, top, t, now);
    if (ROYAL(car)) chandeliers(g, vx, car, t);
  }
  // Under the body first (on the front plane), then the top, then the ends, then the front.
  const foot = car.k === 'engine' ? 420 : BODY_FOOT;
  onPlane(g, vx, -DZ, () => stamp(g, underSprite(car, foot)));
  const wheels = car.k === 'engine' ? [car.x + 60, car.x + TENDER_W - 60, car.x + car.w - 50] : [car.x + 62, car.x + car.w - 62];
  onPlane(g, vx, -DZ - 1, () => {
    // The parlour rides on three-axle bogies (mine).
    for (const bx of wheels) for (const dx of car.k === 'parlour' ? [-26, 0, 26] : [-22, 22]) stamp(g, wheelSprite(spin), bx + dx, WHEEL_Y);
    if (car.k === 'engine') drivers(g, car, t);
  });
  for (const top of TOPS) if (top.x >= car.x - 1 && top.x < car.x + car.w) drawTop(g, vx, top.s(), top.y, top.crate ? 6 : 8);
  // Ends.
  const endsOf = {
    van: [[VAN.x + VAN.deck, VAN.top, VAN.x + VAN.w, BODY_FOOT, lacEnd(3, true), 'van']],
    engine: [[ENGINE.x, 360, ENGINE.x + TENDER_W, BODY_FOOT, lacEnd(45), 'tender'], [ENGINE.x + TENDER_W + 40, ENGINE.top, ENGINE.x + TENDER_W + 170, BODY_FOOT, lacEnd(46), 'cab']],
    // Each stack's side down to its neighbour's top (or the deck), only where it stands higher.
    flat: CRATES.flatMap(([x, w, n], i) =>
      [['l', x], ['r', x + w]].map(([s, e]) => {
        const nb = CRATES.find(([x2, w2]) => (s === 'l' ? x2 + w2 : x2) === e);
        return [x, DECK - CRATE_H * n, x + w, nb ? DECK - CRATE_H * nb[2] : DECK, crateEnd(i, s), `crate${i}${s}`, s];
      }),
    ).filter((e) => e[3] > e[1]),
  }[car.k] ?? (car.k.startsWith('big') ? [[car.x, car.top, car.x + car.w, DECK, (h, w, hh, left) => bigEnd(h, w, hh, car, left), car.k]] : null);
  for (const [x0, y0, x1, y1, paint, key, only] of endsOf ?? []) drawEnds(g, vx, x0, x1, y0, y1, paint, `tr-end-${key}`, only);
  // The cut-away cars' end walls, seen from inside (their inner faces), with the doors.
  if (CUTAWAY(car)) innerEnds(g, vx, car, now);
  onPlane(g, vx, -DZ, () => stamp(g, frontSprite(car)));
  carLive(g, vx, car, t, now);
}
// The engine's big drivers and the rods between them.
function drivers(g, car, t) {
  const ex = car.x + TENDER_W + 40;
  const a = (t * V) / 24;
  for (const wx of [ex + 150, ex + 230, ex + 310]) {
    g.fillStyle = '#07080a';
    g.beginPath();
    g.arc(wx, RAIL - 24, 24, 0, TAU);
    g.fill();
    g.strokeStyle = P.gold;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(wx, RAIL - 24, 21, 0, TAU);
    g.stroke();
    g.strokeStyle = '#3a404b';
    g.lineWidth = 1.8;
    for (let k = 0; k < 8; k++) {
      const s = a + (k * TAU) / 8;
      g.beginPath();
      g.moveTo(wx + Math.cos(s) * 4, RAIL - 24 + Math.sin(s) * 4);
      g.lineTo(wx + Math.cos(s) * 20, RAIL - 24 + Math.sin(s) * 20);
      g.stroke();
    }
  }
  const cx = Math.cos(a) * 12;
  const cy = Math.sin(a) * 12;
  g.strokeStyle = '#9aa2ae';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(ex + 150 + cx, RAIL - 24 + cy);
  g.lineTo(ex + 310 + cx, RAIL - 24 + cy);
  g.stroke();
  g.strokeStyle = '#5a616c';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ex + 310 + cx, RAIL - 24 + cy);
  g.lineTo(ex + 380, RAIL - 30);
  g.stroke();
}
// A cut-away car's end walls from the inside, and the saloon's doors bursting open.
function innerEnds(g, vx, car, now) {
  const top = car.k === 'saloon' ? 318 : car.top;
  for (const [x, side] of [[car.x, 1], [car.x + car.w, -1]]) {
    // Inside (the camera's middle within the car from this end) you see the wall's inner face; outside, its outer face, lacquer.
    const inner = (vx - x) * side > 0;
    const q = [pr(vx, x, top + 6, -DZ), pr(vx, x, DECK, -DZ), pr(vx, x, DECK, DZ), pr(vx, x, top + 6, DZ)];
    const open = doorAt.get(car.k + (side > 0 ? 0 : 1)) ?? 0;
    endFace(g, q, (h) => {
      if (inner) {
        h.fillStyle = LOOK[car.k]?.wallDk ?? (car.k === 'saloon' ? P.velvetDk : '#2a180f');
        h.fillRect(0, 0, D, DECK - top);
        if (ROYAL(car)) {
          // A royal car's end: the cove at its head, the wainscot at its foot, gilt rules.
          h.fillStyle = LOOK[car.k].wood;
          h.fillRect(0, 0, D, 8);
          h.fillRect(0, DECK - top - LOOK[car.k].dado, D, LOOK[car.k].dado);
          h.fillStyle = P.gold;
          h.fillRect(0, DECK - top - LOOK[car.k].dado - 1, D, 1);
        }
        h.fillStyle = P.gold;
        h.fillRect(0, 4, D, 1);
      } else {
        lacquer(h, 0, D, 0, DECK - top, 13, { panel: 100 });
        h.fillStyle = 'rgba(4,6,12,.3)';
        h.fillRect(0, 0, D, DECK - top);
      }
      // The doorway's dark.
      h.fillStyle = '#07080b';
      h.fillRect(D / 2 - 9, 14, 18, DECK - top - 20);
      h.fillStyle = P.gold;
      h.fillRect(D / 2 - 10, 13, 20, 1);
    }, `tr-end-${car.k}-${side}-${inner ? 'in' : 'out'}`, D, DECK - top - 6);
    // The door leaf: shut in its frame, or swung out into the gap.
    const u = open ? clamp01((now - open) / 220) : 0;
    const swing = (u < 1 ? 1 - (1 - u) ** 3 : 1) * 1.35;
    const hz = DZ / 2 - 9;
    const wz = 18;
    const out = -side;
    const tipX = x + out * Math.sin(swing) * wz;
    const tipZ = hz + Math.cos(swing) * wz;
    const yA = top + 20;
    const yB = DECK - 2;
    const pts = [pr(vx, x, yA, hz - DZ / 2), pr(vx, tipX, yA, tipZ - DZ / 2), pr(vx, tipX, yB, tipZ - DZ / 2), pr(vx, x, yB, hz - DZ / 2)];
    g.fillStyle = '#1a1d23';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.fill();
    g.strokeStyle = P.gold;
    g.lineWidth = 1;
    g.stroke();
    // Its two raised panels (gilt bead), the moon on its edge, the brass handle.
    const at = (u, v) => {
      const top0 = [pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u];
      const bot0 = [pts[3][0] + (pts[2][0] - pts[3][0]) * u, pts[3][1] + (pts[2][1] - pts[3][1]) * u];
      return [top0[0] + (bot0[0] - top0[0]) * v, top0[1] + (bot0[1] - top0[1]) * v];
    };
    g.strokeStyle = 'rgba(168,132,63,.75)';
    g.lineWidth = 0.8;
    for (const [v0, v1] of [[0.08, 0.46], [0.54, 0.92]]) {
      const q = [at(0.2, v0), at(0.8, v0), at(0.8, v1), at(0.2, v1)];
      g.beginPath();
      g.moveTo(q[0][0], q[0][1]);
      for (const c of q.slice(1)) g.lineTo(c[0], c[1]);
      g.closePath();
      g.stroke();
    }
    const e0 = at(1, 0);
    const e1 = at(1, 1);
    g.strokeStyle = 'rgba(170,186,214,.35)';
    g.beginPath();
    g.moveTo(e0[0], e0[1]);
    g.lineTo(e1[0], e1[1]);
    g.stroke();
    const kn = at(0.85, 0.52);
    g.fillStyle = P.goldHi;
    g.fillRect(kn[0] - 1, kn[1] - 1, 2, 2);
  }
}
// What moves on a car: the van's brazier and lantern, its stovepipe smoke, the bodies of the men the film took, the saloon's shards.
function carLive(g, vx, car, t, now) {
  if (car.k === 'van') {
    // The rail at the deck's back edge.
    g.strokeStyle = P.gold;
    g.lineWidth = 1.6;
    const r0 = pr(vx, VAN.x + 3, DECK - 22, DZ - 1);
    const r1 = pr(vx, VAN.x + VAN.deck, DECK - 22, DZ - 1);
    g.beginPath();
    g.moveTo(r0[0], r0[1]);
    g.lineTo(r1[0], r1[1]);
    for (let k = 0; k < 3; k++) {
      const x = VAN.x + 3 + (k * (VAN.deck - 3)) / 2;
      const a = pr(vx, x, DECK - 22, DZ - 1);
      const b = pr(vx, x, DECK, DZ - 1);
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    }
    g.stroke();
    // The stovepipe at the roof's back, its smoke torn back by the wind.
    const [sx, sy] = pr(vx, VAN.x + 120, VAN.top, DZ - 4);
    g.fillStyle = '#0c0d10';
    g.fillRect(sx - 3, sy - 22, 6, 22);
    g.fillRect(sx - 5, sy - 24, 10, 3);
    for (let k = 0; k < 7; k++) {
      const u = fract(now / 1400 + k / 7);
      g.fillStyle = `rgba(150,160,180,${(0.28 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.arc(sx - u * 150, sy - 24 - u * 18 - Math.sin(u * 6 + k) * 3, 4 + u * 12, 0, TAU);
      g.fill();
    }
  }
  if (car.k === 'drop') {
    // Nov 28, later (Adrian: you land here now): the brazier the three stood at on its back end, the load along its back edge.
    const [bx, by] = pr(vx, DROP.x + 38, DECK, DZ - 9);
    g.fillStyle = '#0b0c0f';
    g.beginPath();
    g.moveTo(bx - 9, by - 14);
    g.lineTo(bx + 9, by - 14);
    g.lineTo(bx + 6, by);
    g.lineTo(bx - 6, by);
    g.fill();
    for (let k = 0; k < 3; k++) {
      const f = Math.sin(now / 70 + k * 2) * 2;
      g.fillStyle = k === 2 ? '#ffd08a' : P.ember;
      g.beginPath();
      g.moveTo(bx - 7 + k * 4, by - 14);
      g.quadraticCurveTo(bx - 8 + k * 5 - 6, by - 26 - k * 3 + f, bx - 2 + k * 3, by - 30 - k * 2 + f);
      g.quadraticCurveTo(bx + k * 3, by - 22, bx + 4 + k * 2, by - 14);
      g.fill();
    }
    light(g, '255,150,60', bx, by - 20, 26, 0.35);
    onPlane(g, vx, DZ - 4, () => stamp(g, dropLoad()));
    // The man the film took: the lookout, where the knife found him.
    if (trainState.lookoutDown) for (const [x, y, f] of [[DROP.x + 300, DECK, 1]]) {
      // As client.js drawDowned lays them: on their back, feet toward where they fell from.
      const d = -f;
      g.save();
      g.translate(x - d * 16, y - 7);
      g.rotate((d * Math.PI) / 2);
      stampHero(g, { hero: MAFIA, color: '#4da3ff', x: 0, y: 0, f, vx: 0, ground: true, t: 0, gun: 0, alpha: 1 });
      g.restore();
    }
  }
  if (RAILED.includes(car)) {
    hatchLid(g, vx, car, now);
    chimneys(g, vx, car, now);
    railAndArrow(g, vx, car, now);
  }
  if (car === SALOON) glassBreak(g, vx, now);
  if (car === DINING || car === PARLOUR) roomLife(g, vx, car, now);
  if (car === PARLOUR) rifleChest(g, vx, now);
  if (car === OPEN) onPlane(g, vx, DZ - 4, () => stamp(g, openLoad()));
}

// ---------- The rooms closed (Nov 28, Adrian: "upgrading the cars with the interiors") ----------
// His: the way in is the hatch in the roof's middle; inside, the room shows (the closed car fades); outside you see the car's outside, a
// few windows, mostly wall and decoration, royal; a crown crest, no words; the only shafts of light come in at the hatch and at a door
// once it's open; a door at each end that bursts open when someone is pushed (or walks) through it; the rooms furnished like the home
// of the man who owns the train. Mine, unseen: every shape, the crest, the shafts, the fade (0.3 s), the furniture.
// The Boss's crown over his star in a laurel cartouche, gilt.
function crownCrest(g, cx, cy, s = 1) {
  // Ribbon scrolls under the cartouche.
  g.strokeStyle = P.gold;
  g.lineWidth = 1.4 * s;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx, cy + 15 * s);
    g.quadraticCurveTo(cx + d * 16 * s, cy + 22 * s, cx + d * 28 * s, cy + 14 * s);
    g.quadraticCurveTo(cx + d * 33 * s, cy + 10 * s, cx + d * 29 * s, cy + 7 * s);
    g.stroke();
  }
  // Laurel up both sides.
  for (const d of [-1, 1])
    for (let k = 0; k < 8; k++) {
      const a = Math.PI / 2 - d * (0.42 + k * 0.33);
      g.fillStyle = k % 2 ? P.gold : P.goldHi;
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * 24 * s, cy + Math.sin(a) * 18.5 * s, 3.8 * s, 1.5 * s, a + d * 1.1, 0, TAU);
      g.fill();
    }
  g.fillStyle = P.lac;
  g.beginPath();
  g.ellipse(cx, cy, 20 * s, 15 * s, 0, 0, TAU);
  g.fill();
  g.strokeStyle = P.gold;
  g.lineWidth = 2.2 * s;
  g.stroke();
  g.strokeStyle = 'rgba(255,236,190,.55)';
  g.lineWidth = 0.6 * s;
  g.beginPath();
  g.ellipse(cx, cy, 16.6 * s, 12 * s, 0, 0, TAU);
  g.stroke();
  // The sheen on the lacquer inside, high on the left.
  g.fillStyle = 'rgba(160,176,206,.12)';
  g.beginPath();
  g.ellipse(cx - 6 * s, cy - 5 * s, 8 * s, 4 * s, -0.4, 0, TAU);
  g.fill();
  // His star.
  g.fillStyle = P.goldHi;
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k / 10) * TAU;
    const r = (k % 2 ? 3 : 7.5) * s;
    g.lineTo(cx + Math.cos(a) * r, cy + 1 * s + Math.sin(a) * r);
  }
  g.fill();
  // The crown over the cartouche: five points, a pearl on each, the band set with three stones.
  const by = cy - 13 * s;
  const peaks = [11, 8, 14, 8, 11];
  g.fillStyle = P.gold;
  g.beginPath();
  g.moveTo(cx - 15 * s, by);
  peaks.forEach((h, i) => {
    const px = cx + (i - 2) * 7 * s;
    if (i) g.lineTo(px - 3.5 * s, by - 5 * s);
    g.lineTo(px, by - h * s);
  });
  g.lineTo(cx + 15 * s, by);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,236,190,.45)';
  g.fillRect(cx - 14 * s, by - 4.5 * s, 2 * s, 4 * s);
  g.fillStyle = P.goldHi;
  g.fillRect(cx - 16 * s, by - 1 * s, 32 * s, 4 * s);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(cx - 16 * s, by + 2.4 * s, 32 * s, 0.8 * s);
  peaks.forEach((h, i) => {
    g.fillStyle = '#efe6cf';
    g.beginPath();
    g.arc(cx + (i - 2) * 7 * s, by - h * s - 1 * s, 1.5 * s, 0, TAU);
    g.fill();
  });
  for (const [dx, c] of [[-8, '#6e1f1a'], [0, '#1f4a34'], [8, '#6e1f1a']]) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(cx + dx * s, by + 1 * s, 1.8 * s, 1.3 * s, 0, 0, TAU);
    g.fill();
  }
}
// A raised panel on the lacquer: a bevel lit on its top and left, a gilt bead inside.
function raisedPanel(g, x0, y0, x1, y1) {
  if (x1 - x0 < 12) return;
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = 'rgba(150,166,196,.14)';
  g.fillRect(x0, y0, x1 - x0, 1);
  g.fillRect(x0, y0, 1, y1 - y0);
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.fillRect(x0, y1 - 1, x1 - x0, 1);
  g.fillRect(x1 - 1, y0, 1, y1 - y0);
  g.strokeStyle = P.gold;
  g.lineWidth = 0.9;
  g.beginPath();
  g.roundRect(x0 + 3.5, y0 + 3.5, x1 - x0 - 7, y1 - y0 - 7, 2.5);
  g.stroke();
  // A small rosette at the panel's middle, gold.
  g.fillStyle = P.gold;
  g.beginPath();
  g.arc((x0 + x1) / 2, (y0 + y1) / 2, 1.8, 0, TAU);
  g.fill();
}
// The near side's windows: few, small, lit from inside, the curtains half drawn. The saloon's (his private car) shuttered.
const extWins = (car) => {
  const ww = car.k === 'saloon' ? 40 : car.k === 'dining' ? 46 : 52;
  return [0.2, 0.8].map((f) => [car.x + car.w * f - ww / 2, ww]);
};
function extWinPath(g, car, wx, ww, y0, y1) {
  if (car.k === 'dining') {
    g.moveTo(wx, y1);
    g.lineTo(wx, y0 + ww / 2);
    g.arc(wx + ww / 2, y0 + ww / 2, ww / 2, Math.PI, 0);
    g.lineTo(wx + ww, y1);
    g.closePath();
  } else g.roundRect(wx, y0, ww, y1 - y0, car.k === 'saloon' ? 8 : 2);
}
// A brass carriage lamp on its bracket, lit.
function carriageLamp(g, x, y) {
  g.strokeStyle = P.gold;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x, y + 14);
  g.quadraticCurveTo(x, y + 6, x + 1, y + 2);
  g.stroke();
  g.fillStyle = '#3a2c18';
  g.fillRect(x - 4, y - 8, 8, 11);
  g.fillStyle = '#ffe0a0';
  g.fillRect(x - 2.8, y - 6.6, 5.6, 8);
  g.fillStyle = P.gold;
  g.fillRect(x - 5, y - 10, 10, 2.2);
  g.fillRect(x - 5, y + 2.6, 10, 1.6);
  g.beginPath();
  g.moveTo(x - 3, y - 10);
  g.lineTo(x, y - 14);
  g.lineTo(x + 3, y - 10);
  g.fill();
}
const extBox = (car) => [car.x - 8, car.top - 20, car.w + 16, BODY_FOOT + 10 - (car.top - 20)];
// The closed car's near side, lit already (it's drawn over the light map, over everyone inside): the cornice, a body of black lacquer and
// gold mouldings, the crest in the middle, a window each side, carriage lamps at the ends, the skirt.
const extSprite = (car) =>
  sprite(`tr-ext-${car.k}`, extBox(car), (g) => {
    const L = LOOK[car.k];
    const top = car.top;
    const x0 = car.x;
    const x1 = car.x + car.w;
    const mid = (x0 + x1) / 2;
    const wy0 = top + 32;
    const wy1 = DECK - 32;
    lacquer(g, x0, x1, top + 18, BODY_FOOT + 4, 77 + car.w, { lines: false, panel: car.w + 1 });
    cornice(g, car);
    // The waist rail and the dado rail, gilt, broken by the windows' frames.
    g.fillStyle = P.gold;
    g.fillRect(x0 + 2, wy0 - 9, car.w - 4, 1.2);
    g.fillRect(x0 + 2, wy1 + 6, car.w - 4, 1.4);
    g.fillStyle = 'rgba(255,236,190,.4)';
    g.fillRect(x0 + 2, wy1 + 6, car.w - 4, 0.5);
    const wins = extWins(car);
    // Raised panels between everything, upper and lower, and the crest on the middle one.
    const cuts = [[x0 + 14, x0 + 14], ...wins.map(([wx, ww]) => [wx - 8, wx + ww + 8]), [mid - 42, mid + 42], [x1 - 14, x1 - 14]].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i][1] + 8;
      const b = cuts[i + 1][0] - 8;
      raisedPanel(g, a, wy0 - 3, b, wy1 + 1);
    }
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = (i === 0 ? x0 + 14 : cuts[i][1]) + 4;
      const b = (i === cuts.length - 2 ? x1 - 14 : cuts[i + 1][0]) - 4;
      raisedPanel(g, a, wy1 + 10, b, DECK - 2);
    }
    for (const [wx, ww] of wins) raisedPanel(g, wx - 4, wy1 + 10, wx + ww + 4, DECK - 2);
    raisedPanel(g, mid - 34, wy1 + 10, mid + 34, DECK - 2);
    crownCrest(g, mid, (wy0 + wy1) / 2 + 4, car.k === 'saloon' ? 0.9 : 1.15);
    // Fluted pilasters at the ends with gilt capitals.
    for (const x of [x0 - 2, x1 - 10]) {
      g.fillStyle = vgrad(g, top, BODY_FOOT, [[0, P.lacHi], [1, P.lac]]);
      g.fillRect(x, top + 18, 12, BODY_FOOT - top - 18);
      for (const fx of [3, 7]) {
        g.fillStyle = 'rgba(0,0,0,.5)';
        g.fillRect(x + fx, top + 26, 1, DECK - top - 32);
        g.fillStyle = 'rgba(170,186,214,.16)';
        g.fillRect(x + fx + 1, top + 26, 0.8, DECK - top - 32);
      }
      g.fillStyle = P.gold;
      g.fillRect(x - 2, top + 18, 16, 4);
      g.fillRect(x - 1, DECK - 6, 14, 3);
      g.fillStyle = P.goldHi;
      g.fillRect(x - 2, top + 18, 16, 0.9);
    }
    // The skirt: two rules, a small crest at each end.
    g.fillStyle = P.gold;
    g.fillRect(x0 + 2, DECK + 2, car.w - 4, 1.2);
    g.fillRect(x0 + 2, BODY_FOOT + 2.4, car.w - 4, 0.8);
    for (const cx of [x0 + 60, x1 - 60]) crest(g, cx, DECK + 8.5, 0.7);
    // The moon's light on the whole side (the light map doesn't reach it: it's drawn after): a cool dark over what's painted.
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, top - 20, BODY_FOOT + 10, [[0, 'rgba(10,14,30,.22)'], [0.6, 'rgba(8,10,24,.36)'], [1, 'rgba(4,6,14,.55)']]);
    g.fillRect(x0 - 8, top - 20, car.w + 16, BODY_FOOT + 30 - top);
    g.globalCompositeOperation = 'source-over';
    // The windows, after the dark: they give light. Warm glass, the room's lamps blurred behind, curtains half drawn, a gilt frame.
    for (const [wx, ww] of wins) {
      g.save();
      g.beginPath();
      extWinPath(g, car, wx, ww, wy0, wy1);
      g.clip();
      g.fillStyle = vgrad(g, wy0, wy1, [[0, '#f6d394'], [0.6, '#e2a95e'], [1, '#a8682e']]);
      g.fillRect(wx, wy0, ww, wy1 - wy0);
      g.fillStyle = 'rgba(255,246,220,.6)';
      g.beginPath();
      g.ellipse(wx + ww * 0.5, wy0 + (wy1 - wy0) * 0.35, ww * 0.18, 4, 0, 0, TAU);
      g.fill();
      if (car.k === 'saloon') {
        // Shutters: gilt louvres, a thin light between each.
        for (let y = wy0 + 2; y < wy1; y += 4) {
          g.fillStyle = '#2a1c0e';
          g.fillRect(wx, y, ww, 2.8);
          g.fillStyle = P.gold;
          g.fillRect(wx, y + 2.2, ww, 0.6);
        }
      } else {
        for (const [ex, d] of [[wx, 1], [wx + ww, -1]]) {
          g.fillStyle = L.drape;
          g.beginPath();
          g.moveTo(ex, wy0 - 2);
          g.lineTo(ex + d * ww * 0.36, wy0 - 2);
          g.quadraticCurveTo(ex + d * ww * 0.18, (wy0 + wy1) / 2, ex + d * ww * 0.3, wy1);
          g.lineTo(ex, wy1);
          g.fill();
          g.strokeStyle = L.drapeDk;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(ex + d * ww * 0.16, wy0);
          g.quadraticCurveTo(ex + d * ww * 0.08, (wy0 + wy1) / 2, ex + d * ww * 0.14, wy1);
          g.stroke();
        }
      }
      // The glass's cool sheen across the warm.
      g.fillStyle = 'rgba(170,190,225,.16)';
      g.beginPath();
      g.moveTo(wx + ww * 0.6, wy0);
      g.lineTo(wx + ww * 0.85, wy0);
      g.lineTo(wx + ww * 0.45, wy1);
      g.lineTo(wx + ww * 0.2, wy1);
      g.fill();
      g.restore();
      g.beginPath();
      extWinPath(g, car, wx, ww, wy0, wy1);
      g.strokeStyle = '#7d6230';
      g.lineWidth = 3.2;
      g.stroke();
      g.strokeStyle = 'rgba(255,230,170,.45)';
      g.lineWidth = 0.7;
      g.stroke();
      g.fillStyle = '#7d6230';
      g.fillRect(wx + ww / 2 - 0.7, wy0 + (car.k === 'dining' ? 3 : 0), 1.4, wy1 - wy0);
      // The sill and the snow on it.
      g.fillStyle = '#5b4a2c';
      g.fillRect(wx - 5, wy1, ww + 10, 3);
      snowLip(g, wx - 5, wx + ww + 5, wy1, 13 + wx, 2.5);
      // Its light on the lacquer under it.
      g.fillStyle = vgrad(g, wy1 + 3, wy1 + 18, [[0, 'rgba(243,190,110,.1)'], [1, 'rgba(243,190,110,0)']]);
      g.beginPath();
      g.ellipse(wx + ww / 2, wy1 + 3, ww * 0.62, 15, 0, 0, Math.PI);
      g.fill();
    }
    for (const x of [x0 + 26, x1 - 26]) carriageLamp(g, x, wy0 + 8);
  });
// The closed car's ends from outside: lacquer, the door shut in its frame (gilt) or open on the dark.
const extEnd = (open) => (h, w, hh, left) => {
  lacquer(h, 0, w, 0, hh, 91, { panel: 100 });
  const o = open[left ? 0 : 1];
  h.fillStyle = o ? '#06070a' : '#1d2028';
  h.fillRect(w / 2 - 9, 12, 18, hh - 16);
  h.strokeStyle = P.gold;
  h.lineWidth = 1;
  h.strokeRect(w / 2 - 9, 12, 18, hh - 16);
  if (!o) {
    h.fillStyle = P.goldHi;
    h.fillRect(w / 2 + 5, hh * 0.55, 2, 3);
  }
  h.fillStyle = 'rgba(6,8,18,.35)';
  h.fillRect(0, 0, w, hh);
};

// The shafts (his: the light comes in only at the hatch and at a door once it's open): moonlight, baked once a room height.
const hatchShaft = (hh) =>
  sprite(`tr-shaft-${hh}`, [-80, 0, 160, hh + 10], (g) => {
    // A wedge leaning right going down (the moon is high on the left), soft at its sides, brightest under the hatch; its pool on the floor.
    const lean = 18;
    for (let k = 0; k < 7; k++) {
      const f = k / 6;
      const a = 10 + f * 16;
      const b = 26 + f * 34;
      g.fillStyle = vgrad(g, 0, hh, [[0, `rgba(176,196,236,${0.05 - f * 0.005})`], [0.75, `rgba(160,180,224,${0.025 - f * 0.002})`], [1, 'rgba(160,180,224,.01)']]);
      g.beginPath();
      g.moveTo(-a, 0);
      g.lineTo(a, 0);
      g.lineTo(lean + b, hh);
      g.lineTo(lean - b, hh);
      g.fill();
    }
    const pool = g.createRadialGradient(lean, hh, 2, lean, hh, 60);
    pool.addColorStop(0, 'rgba(196,212,246,.4)');
    pool.addColorStop(1, 'rgba(196,212,246,0)');
    g.fillStyle = pool;
    g.save();
    g.translate(lean, hh);
    g.scale(1, 0.14);
    g.translate(-lean, -hh);
    g.fillRect(lean - 62, hh - 62, 124, 124);
    g.restore();
  });
const doorShaft = (hh) =>
  sprite(`tr-doorshaft-${hh}`, [0, 0, 170, hh + 6], (g) => {
    // In at the doorway (x 0, its height), fanning down across the floor into the room.
    for (let k = 0; k < 6; k++) {
      const f = k / 5;
      g.fillStyle = hgrad(g, 0, 130, [[0, `rgba(170,190,232,${0.05 - f * 0.006})`], [0.6, 'rgba(160,180,224,.015)'], [1, 'rgba(160,180,224,0)']]);
      g.beginPath();
      g.moveTo(0, 16 + f * 8);
      g.lineTo(0, hh);
      g.lineTo(130 - f * 40, hh);
      g.lineTo(40 - f * 14, hh - 22 + f * 8);
      g.fill();
    }
    g.fillStyle = hgrad(g, 0, 110, [[0, 'rgba(196,212,246,.16)'], [1, 'rgba(196,212,246,0)']]);
    g.fillRect(0, hh - 3, 110, 4);
  });
function shafts(g, vx, c, now, k) {
  const hh = DECK - c.top;
  g.globalCompositeOperation = 'lighter';
  const at = hatchAt.get(c.k);
  if (at != null) {
    const u = clamp01((now - at) / 500);
    g.globalAlpha = k * u;
    const hx = c === SALOON && glassAt ? glassAt[0] : hatchOf(c) + HATCH_W / 2;
    stamp(g, hatchShaft(hh - 18), hx + 3, c.top + 18);
    // Dust turning in it.
    g.fillStyle = 'rgba(220,230,250,.55)';
    for (let i = 0; i < 12; i++) {
      const r = seeded(i * 7 + 3);
      const ph = fract(r() + now / (5200 + r() * 3000));
      const y = c.top + 8 + ph * (hh - 14);
      const x = hx + (y - c.top) * 0.16 + (r() - 0.5) * (20 + ph * 50) + Math.sin(now / 900 + i) * 3;
      g.fillRect(x, y, 1.1, 1.1);
    }
  }
  for (const [i, x, d] of [[0, c.x, 1], [1, c.x + c.w, -1]]) {
    const o = doorAt.get(c.k + i);
    if (o == null) continue;
    g.globalAlpha = k * clamp01((now - o) / 400);
    g.save();
    g.translate(x, c.top);
    g.scale(d, 1);
    stamp(g, doorShaft(hh));
    g.restore();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
// Over everyone, before anything else of the train's: each room either shows its inside (with its shafts) or its closed side.
function roomsOver(g, vx, l, right, now) {
  for (const c of ROOMS) {
    if (c.x + c.w < l - 40 || c.x > right + 40) continue;
    const k = inside.get(c.k) ?? 0;
    if (k > 0.01) shafts(g, vx, c, now, k);
    if (k > 0.99) continue;
    g.globalAlpha = 1 - k;
    const open = [doorAt.has(c.k + 0), doorAt.has(c.k + 1)];
    drawEnds(g, vx, c.x, c.x + c.w, c.top + 4, BODY_FOOT, extEnd(open), `tr-ext-end-${c.k}-${+open[0]}${+open[1]}`);
    onPlane(g, vx, -DZ, () => stamp(g, extSprite(c)));
    g.globalAlpha = 1;
  }
}
// The hatch on a room's roof: a gilt coaming round a lacquer lid with a ring, a thread of the room's light round its edge; once someone
// drops through, the lid swings back on its hinge and stays open.
function hatchLid(g, vx, car, now) {
  const y = car.top;
  const x0 = hatchOf(car) + 8;
  const x1 = hatchOf(car) + HATCH_W - 8;
  const z0 = -7;
  const z1 = 7;
  const quad = (pts) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
  };
  const flat = (a, b, za, zb) => quad([pr(vx, a, y, za), pr(vx, b, y, za), pr(vx, b, y, zb), pr(vx, a, y, zb)]);
  flat(x0 - 4, x1 + 4, z0 - 3, z1 + 3);
  g.fillStyle = '#1a1c22';
  g.fill();
  g.strokeStyle = P.gold;
  g.lineWidth = 1.2;
  g.stroke();
  const at = hatchAt.get(car.k);
  const u = at == null ? 0 : clamp01((now - at) / 280);
  flat(x0, x1, z0, z1);
  g.fillStyle = u > 0 ? '#120c08' : '#2a1a0e';
  g.fill();
  if (u > 0) {
    // Open: the room's lamplight down the hole, brightest at its far lip (the near rim hides the near side).
    flat(x0 + 3, x1 - 3, z0 + 2, z1 - 4);
    g.fillStyle = `rgba(214,150,82,${(0.45 * u).toFixed(3)})`;
    g.fill();
    flat(x0, x1, z0, z0 + 2.5);
    g.fillStyle = '#0a0806';
    g.fill();
  }
  if (u === 0) {
    // Shut: the room's light in a thread round the lid.
    g.strokeStyle = 'rgba(255,196,120,.7)';
    g.lineWidth = 0.8;
    g.stroke();
  }
  // The lid, hinged on its right edge: it flips up and over and lies open on the roof beside the hole.
  const a = (1 - (1 - u) ** 3) * Math.PI;
  const W = x1 - x0;
  const fx = x1 - Math.cos(a) * W;
  const ty = y - Math.sin(a) * W;
  quad([pr(vx, x1, y, z0), pr(vx, fx, ty, z0), pr(vx, fx, ty, z1), pr(vx, x1, y, z1)]);
  g.fillStyle = u > 0.5 ? '#3a2a1a' : P.lac2;
  g.fill();
  g.strokeStyle = P.gold;
  g.lineWidth = 1;
  g.stroke();
  const [rx, ry] = pr(vx, (x1 + fx) / 2, (y + ty) / 2, 0);
  g.strokeStyle = P.goldHi;
  g.lineWidth = 1.1;
  g.beginPath();
  g.ellipse(rx, ry, 3.2, 1.4, 0, 0, TAU);
  g.stroke();
}

// The saloon as his study (Nov 28, mine): low bookcases and a globe, his portrait over the desk, a green-shaded lamp, a candlestick
// telephone and his papers, the wing chair, the safe, a drinks cabinet, the iron stove with its glow, his coat and hat on the stand.
function studyProps(h, car, top, L) {
  const x0 = car.x;
  const x1 = car.x + car.w;
  const r = seeded(141);
  // Low bookcases under the first window: shelves of spines, each its own height and colour, gilt titles.
  const spines = ['#4a1a17', '#173a2e', '#2a2c3a', '#5a3c22', '#3a1414', '#1c2a44', '#4e3a1a'];
  for (const [ba, bb] of [[x0 + 24, x0 + 106]]) {
    h.fillStyle = L.wood;
    h.fillRect(ba, DECK - 40, bb - ba, 40);
    h.fillStyle = L.woodHi;
    h.fillRect(ba - 2, DECK - 42, bb - ba + 4, 3);
    for (const sy of [DECK - 22, DECK - 4]) {
      for (let x = ba + 3; x < bb - 4; ) {
        const w = 2.6 + r() * 2.4;
        const bh = 11 + r() * 5;
        h.fillStyle = spines[Math.floor(r() * spines.length)];
        h.fillRect(x, sy - bh, w, bh);
        h.fillStyle = 'rgba(168,132,63,.7)';
        h.fillRect(x, sy - bh + 3, w, 0.7);
        x += w + 0.4;
      }
      h.fillStyle = L.woodHi;
      h.fillRect(ba, sy, bb - ba, 1.6);
    }
  }
  // The globe on its stand on the bookcase.
  const gx = x0 + 88;
  const gy = DECK - 54;
  h.fillStyle = '#3a4a3a';
  h.beginPath();
  h.arc(gx, gy, 9, 0, TAU);
  h.fill();
  h.fillStyle = '#6a5a34';
  for (const [dx, dy, rw, rh] of [[-3, -3, 4, 3], [3, 2, 3, 4], [-1, 5, 3, 2]]) {
    h.beginPath();
    h.ellipse(gx + dx, gy + dy, rw, rh, 0.4, 0, TAU);
    h.fill();
  }
  h.strokeStyle = P.gold;
  h.lineWidth = 1;
  h.beginPath();
  h.arc(gx, gy, 11, -2.6, 0.6);
  h.stroke();
  h.fillStyle = P.gold;
  h.fillRect(gx - 1, gy + 9, 2, 3);
  h.fillRect(gx - 5, gy + 12, 10, 1.6);
  // His portrait over the desk, in the bay without a window, small enough to sit between the pelmet and the desk (the room is 102 high):
  // a heavy gilt frame, the man in his dark suit, the hat, the mustache, a red tie.
  // Nov 28, latest: 6 higher, its bottom rail clear of the desk (behind it, it read as the man himself sat at the desk).
  const px = x0 + 186;
  const py = top + 32;
  h.fillStyle = P.gold;
  h.fillRect(px - 17, py, 34, 30);
  h.fillStyle = P.goldHi;
  h.fillRect(px - 17, py, 34, 1);
  h.fillStyle = '#7d6230';
  h.fillRect(px - 17, py + 28.6, 34, 1.4);
  h.fillStyle = '#16100c';
  h.fillRect(px - 13.5, py + 3.5, 27, 23);
  h.fillStyle = '#2a1e16';
  h.fillRect(px - 13.5, py + 3.5, 27, 8);
  h.fillStyle = '#c99a78';
  h.beginPath();
  h.arc(px, py + 12.5, 5, 0, TAU);
  h.fill();
  h.fillStyle = '#0b0907';
  h.fillRect(px - 6, py + 5.5, 12, 3);
  h.fillRect(px - 8, py + 8, 16, 1.2);
  h.fillRect(px - 4, py + 14, 8, 1.8);
  h.beginPath();
  h.moveTo(px - 11, py + 26.5);
  h.quadraticCurveTo(px - 9, py + 18, px, py + 18);
  h.quadraticCurveTo(px + 9, py + 18, px + 11, py + 26.5);
  h.fill();
  h.fillStyle = '#e6dfcc';
  h.beginPath();
  h.moveTo(px - 2.4, py + 18);
  h.lineTo(px + 2.4, py + 18);
  h.lineTo(px, py + 23.5);
  h.fill();
  h.fillStyle = '#6e1f1a';
  h.fillRect(px - 0.8, py + 19.5, 1.6, 5);
  // The wing chair behind the desk, off to the portrait's right so it doesn't hide it: oxblood leather, button tufted, gilt nails.
  const cx = x0 + 228;
  h.fillStyle = '#4a1a17';
  h.beginPath();
  h.moveTo(cx - 16, DECK - 26);
  h.quadraticCurveTo(cx - 17, DECK - 54, cx, DECK - 56);
  h.quadraticCurveTo(cx + 17, DECK - 54, cx + 16, DECK - 26);
  h.fill();
  h.fillStyle = 'rgba(0,0,0,.4)';
  for (const [dx, dy] of [[-6, -48], [6, -48], [0, -42]]) {
    h.beginPath();
    h.arc(cx + dx, DECK + dy, 0.9, 0, TAU);
    h.fill();
  }
  h.fillStyle = 'rgba(255,220,170,.14)';
  h.fillRect(cx - 10, DECK - 53, 14, 1);
  // The desk: walnut, a tooled green top, drawers with brass pulls; on it the lamp, the telephone, papers, the ashtray and its cigar.
  const da = x0 + 140;
  const db = x0 + 250;
  h.fillStyle = L.woodHi;
  h.fillRect(da - 3, DECK - 38, db - da + 6, 4);
  h.fillStyle = '#1f4a34';
  h.fillRect(da + 4, DECK - 38.6, db - da - 8, 1.4);
  h.fillStyle = vgrad(h, DECK - 34, DECK, [[0, '#4a2a1a'], [1, '#24140c']]);
  h.fillRect(da, DECK - 34, db - da, 30);
  for (const [xa, xb] of [[da + 4, da + 34], [db - 34, db - 4]])
    for (const y of [DECK - 30, DECK - 20, DECK - 10]) {
      h.strokeStyle = 'rgba(168,132,63,.55)';
      h.lineWidth = 0.8;
      h.strokeRect(xa, y, xb - xa, 8);
      h.fillStyle = P.goldHi;
      h.fillRect((xa + xb) / 2 - 2, y + 3.5, 4, 1.2);
    }
  h.fillStyle = 'rgba(0,0,0,.45)';
  h.fillRect(da + 38, DECK - 30, db - da - 76, 26);
  const lx = da + 18;
  h.fillStyle = P.gold;
  h.fillRect(lx - 1, DECK - 52, 2, 14);
  h.fillRect(lx - 5, DECK - 40, 10, 2);
  h.fillStyle = '#1f5a3a';
  h.beginPath();
  h.moveTo(lx - 12, DECK - 50);
  h.lineTo(lx + 12, DECK - 50);
  h.quadraticCurveTo(lx + 10, DECK - 57, lx, DECK - 57);
  h.quadraticCurveTo(lx - 10, DECK - 57, lx - 12, DECK - 50);
  h.fill();
  h.fillStyle = 'rgba(255,232,170,.8)';
  h.fillRect(lx - 11, DECK - 50, 22, 1.4);
  h.fillStyle = '#efe6cf';
  for (const [dx, w, a] of [[38, 18, -0.08], [50, 14, 0.12]]) {
    h.save();
    h.translate(da + dx, DECK - 39);
    h.rotate(a);
    h.fillRect(-w / 2, -1.2, w, 1.4);
    h.restore();
  }
  const tx = db - 22;
  h.fillStyle = '#0b0c10';
  h.fillRect(tx - 1.2, DECK - 56, 2.4, 17);
  h.fillRect(tx - 5, DECK - 40, 10, 2);
  h.beginPath();
  h.ellipse(tx, DECK - 57, 3.6, 1.8, 0, 0, TAU);
  h.fill();
  h.fillRect(tx + 4, DECK - 52, 2, 7);
  h.fillStyle = P.gold;
  h.fillRect(tx - 5, DECK - 40.5, 10, 0.6);
  h.fillStyle = '#3a3e46';
  h.beginPath();
  h.ellipse(db - 8, DECK - 39, 5, 1.4, 0, 0, TAU);
  h.fill();
  h.fillStyle = '#5a3c22';
  h.fillRect(db - 14, DECK - 41, 9, 1.8);
  h.fillStyle = P.ember;
  h.fillRect(db - 15, DECK - 41, 1.4, 1.8);
  // The safe, under the third window: dark steel, a gilt dial and handle, his crest on the door.
  const sx = x0 + 292;
  h.fillStyle = '#20242b';
  rr(h, sx, DECK - 46, 38, 44, 3);
  h.fill();
  h.strokeStyle = P.gold;
  h.lineWidth = 1;
  h.strokeRect(sx + 3, DECK - 43, 32, 38);
  h.fillStyle = P.goldHi;
  h.beginPath();
  h.arc(sx + 13, DECK - 26, 5, 0, TAU);
  h.fill();
  h.fillStyle = '#20242b';
  h.beginPath();
  h.arc(sx + 13, DECK - 26, 2.2, 0, TAU);
  h.fill();
  h.fillStyle = P.gold;
  h.fillRect(sx + 25, DECK - 32, 2, 12);
  crest(h, sx + 19, DECK - 37, 0.35);
  // The drinks cabinet beside it: doors open on decanters, two glasses on top.
  const ka = x0 + 340;
  h.fillStyle = L.wood;
  h.fillRect(ka, DECK - 44, 36, 44);
  h.fillStyle = '#0d0907';
  h.fillRect(ka + 4, DECK - 40, 28, 22);
  for (const [dx, c, bh] of [[8, 'rgba(168,110,40,.85)', 12], [16, 'rgba(200,214,226,.55)', 14], [24, 'rgba(120,30,24,.85)', 11]]) {
    h.fillStyle = c;
    h.fillRect(ka + dx - 2.5, DECK - 19 - bh, 5, bh);
    h.fillRect(ka + dx - 1, DECK - 23 - bh, 2, 4);
  }
  h.strokeStyle = 'rgba(168,132,63,.6)';
  h.strokeRect(ka + 4, DECK - 14, 28, 10);
  h.fillStyle = 'rgba(200,214,226,.6)';
  h.fillRect(ka + 8, DECK - 49, 4, 5);
  h.fillRect(ka + 22, DECK - 49, 4, 5);
  // The iron stove in the last bay: its pipe up through the ceiling, the fire behind its grate.
  const ox = x0 + 430;
  h.fillStyle = '#121418';
  h.fillRect(ox - 4, top + 14, 8, DECK - 52 - top - 14);
  h.fillStyle = P.gold;
  h.fillRect(ox - 5, DECK - 70, 10, 1.4);
  h.fillStyle = '#16181d';
  rr(h, ox - 15, DECK - 52, 30, 46, 4);
  h.fill();
  h.fillStyle = '#e8862e';
  h.fillRect(ox - 9, DECK - 32, 18, 12);
  h.fillStyle = '#ffd08a';
  h.fillRect(ox - 6, DECK - 26, 12, 5);
  h.fillStyle = '#16181d';
  for (let k = 0; k < 4; k++) h.fillRect(ox - 9 + k * 5.5, DECK - 32, 1.4, 12);
  h.fillStyle = P.gold;
  h.fillRect(ox - 16, DECK - 53, 32, 2);
  h.fillRect(ox - 13, DECK - 6, 4, 6);
  h.fillRect(ox + 9, DECK - 6, 4, 6);
  // His coat and hat on the stand by the front door.
  const hx = x0 + 476;
  h.fillStyle = '#2a1c10';
  h.fillRect(hx - 1, DECK - 72, 2, 70);
  h.fillRect(hx - 8, DECK - 3, 16, 2);
  h.fillStyle = '#16171c';
  h.beginPath();
  h.moveTo(hx - 3, DECK - 66);
  h.quadraticCurveTo(hx - 12, DECK - 60, hx - 11, DECK - 22);
  h.lineTo(hx + 9, DECK - 22);
  h.quadraticCurveTo(hx + 10, DECK - 60, hx + 3, DECK - 66);
  h.fill();
  h.fillStyle = 'rgba(160,176,206,.12)';
  h.fillRect(hx - 9, DECK - 58, 2, 34);
  h.fillStyle = '#0b0c10';
  h.beginPath();
  h.ellipse(hx, DECK - 72, 10, 2, 0, 0, TAU);
  h.fill();
  rr(h, hx - 6, DECK - 80, 12, 8, 3);
  h.fill();
  h.fillStyle = '#6e1f1a';
  h.fillRect(hx - 6, DECK - 74.5, 12, 1.6);
}
// More life in the dining car (Nov 28, mine): wine on ice by the table's end, roses and a fruit bowl on the cloth, small oval portraits on
// the pilasters over the sconces.
function diningMore(h, car, top, L) {
  const x0 = car.x;
  const ta = x0 + DINE_A;
  const tb = x0 + DINE_B;
  for (const fx of [ta + 50, tb - 50]) {
    h.fillStyle = 'rgba(200,214,226,.6)';
    h.fillRect(fx - 2, DECK - 44, 4, 7);
    for (const [dx, dy] of [[-2.5, -46], [2, -47], [0, -49], [-1, -45], [3, -45]]) {
      h.fillStyle = '#9a1c22';
      h.beginPath();
      h.arc(fx + dx, DECK + dy, 1.8, 0, TAU);
      h.fill();
    }
    h.fillStyle = '#1f4a2c';
    h.fillRect(fx - 4, DECK - 45, 2, 1);
    h.fillRect(fx + 3, DECK - 44, 2, 1);
  }
  const bx = (ta + tb) / 2 + 30;
  h.fillStyle = P.gold;
  h.beginPath();
  h.ellipse(bx, DECK - 38, 8, 2, 0, 0, Math.PI);
  h.fill();
  for (const [dx, dy, c] of [[-4, -40, '#a8742a'], [0, -41, '#6e1f1a'], [4, -40, '#5a7a2a'], [-1, -43, '#3a1430']]) {
    h.fillStyle = c === '#3a1430' ? '#4a1a17' : c;
    h.beginPath();
    h.arc(bx + dx, DECK + dy, 2.4, 0, TAU);
    h.fill();
  }
  const ix = x0 + 164;
  h.fillStyle = P.gold;
  h.fillRect(ix - 1, DECK - 30, 2, 28);
  h.fillRect(ix - 6, DECK - 3, 12, 2);
  h.fillStyle = '#9aa2ae';
  h.beginPath();
  h.moveTo(ix - 7, DECK - 42);
  h.lineTo(ix + 7, DECK - 42);
  h.lineTo(ix + 5, DECK - 29);
  h.lineTo(ix - 5, DECK - 29);
  h.fill();
  h.fillStyle = 'rgba(230,240,255,.6)';
  h.fillRect(ix - 6, DECK - 42, 12, 2);
  h.fillStyle = '#1a2a1a';
  h.fillRect(ix - 1.6, DECK - 54, 3.2, 13);
  h.fillRect(ix - 0.8, DECK - 58, 1.6, 4);
  h.fillStyle = P.gold;
  h.fillRect(ix - 1.6, DECK - 49, 3.2, 3);
  const bay = car.w / L.n;
  for (let i = 1; i < L.n; i++) {
    const px = x0 + i * bay;
    const py = top + 30;
    h.fillStyle = P.gold;
    h.beginPath();
    h.ellipse(px, py, 7, 9, 0, 0, TAU);
    h.fill();
    h.fillStyle = '#1a1210';
    h.beginPath();
    h.ellipse(px, py, 5, 7, 0, 0, TAU);
    h.fill();
    h.fillStyle = '#c99a78';
    h.beginPath();
    h.arc(px, py - 1, 2.4, 0, TAU);
    h.fill();
    h.fillStyle = '#0b0907';
    h.fillRect(px - 3.6, py + 2.5, 7.2, 3.5);
  }
}
// More life in the parlour (Nov 28, mine): a low table before the sofa with a chess game left half played, a cigar box and two glasses;
// a cat asleep on the sofa's arm; his newspaper on the cushion.
function parlourMore(h, car, top, L) {
  const x0 = car.x;
  const sa = x0 + SOFA_A;
  const sb = x0 + SOFA_B;
  const ca = sa + 28;
  const cb = sb - 28;
  h.fillStyle = L.wood;
  h.fillRect(ca, DECK - 18, cb - ca, 3);
  h.fillRect(ca + 4, DECK - 15, 2, 10);
  h.fillRect(cb - 6, DECK - 15, 2, 10);
  h.fillStyle = P.gold;
  h.fillRect(ca, DECK - 18.5, cb - ca, 0.7);
  const bx = ca + 12;
  for (let k = 0; k < 6; k++) {
    h.fillStyle = k % 2 ? '#efe6cf' : '#2a1a10';
    h.fillRect(bx + k * 3, DECK - 19.5, 3, 1.2);
  }
  for (const [dx, c, ph] of [[2, '#efe6cf', 4], [7, '#0b0c10', 3], [12, '#efe6cf', 3], [15, '#0b0c10', 5]]) {
    h.fillStyle = c;
    h.fillRect(bx + dx, DECK - 19.5 - ph, 1.6, ph);
  }
  h.fillStyle = '#5a3c22';
  h.fillRect(cb - 30, DECK - 22, 12, 4);
  h.fillStyle = P.gold;
  h.fillRect(cb - 30, DECK - 22, 12, 0.8);
  h.fillStyle = 'rgba(168,110,40,.8)';
  h.fillRect(cb - 12, DECK - 23, 3, 5);
  h.fillRect(cb - 7, DECK - 23, 3, 5);
  // The cat, curled on the left arm, grey with a lighter chest, its tail round its nose.
  const kx = sa - 2;
  const ky = DECK - 38;
  h.fillStyle = '#3a3e46';
  h.beginPath();
  h.ellipse(kx, ky, 8, 4.2, 0, 0, TAU);
  h.fill();
  h.beginPath();
  h.arc(kx + 6, ky - 1, 3.2, 0, TAU);
  h.fill();
  h.beginPath();
  h.moveTo(kx + 4.6, ky - 3.4);
  h.lineTo(kx + 5.6, ky - 6.4);
  h.lineTo(kx + 7, ky - 3.8);
  h.moveTo(kx + 7.4, ky - 3.6);
  h.lineTo(kx + 9, ky - 6);
  h.lineTo(kx + 9.4, ky - 2.6);
  h.fill();
  h.strokeStyle = '#2a2d33';
  h.lineWidth = 1.6;
  h.beginPath();
  h.moveTo(kx - 7, ky + 1);
  h.quadraticCurveTo(kx, ky + 6, kx + 6, ky + 2.4);
  h.stroke();
  h.fillStyle = 'rgba(200,210,224,.25)';
  h.fillRect(kx - 5, ky - 3.6, 8, 1);
  h.fillStyle = '#e6dfcc';
  h.save();
  h.translate(sb - 26, DECK - 27);
  h.rotate(-0.12);
  h.fillRect(-9, -1.5, 18, 3);
  h.fillStyle = 'rgba(0,0,0,.3)';
  for (let k = 0; k < 4; k++) h.fillRect(-8 + k * 4, -0.8, 3, 0.5);
  h.restore();
}

// ---------- The rooms alive (Nov 29, Adrian: the dining car "dead and unalive", "add more decorations", the men busy) ----------
// The long table's ends (from the car's back end), right of the card game since Nov 29.
const DINE_A = 196;
// The parlour's sofa, 24 further right since Nov 29 so the man asleep on it has the front door close behind him.
const SOFA_A = 194;
const SOFA_B = 324;
const DINE_B = 418;
// Baked on the dining car's back wall: a coat stand by the long table (two coats, two fedoras), a gramophone on its cabinet by the
// front door. Mine.
function diningExtras(h, car, top, L) {
  const sx = car.x + 184;
  h.fillStyle = L.woodHi;
  h.fillRect(sx - 1, DECK - 66, 2, 62);
  h.fillRect(sx - 7, DECK - 4, 14, 2);
  h.fillStyle = P.gold;
  h.fillRect(sx - 1.5, DECK - 68, 3, 3);
  for (const [d, c] of [[-1, '#22201e'], [1, '#3a3430']]) {
    h.fillStyle = c;
    h.beginPath();
    h.moveTo(sx + d * 1, DECK - 62);
    h.quadraticCurveTo(sx + d * 9, DECK - 56, sx + d * 8, DECK - 26);
    h.lineTo(sx + d * 2, DECK - 28);
    h.closePath();
    h.fill();
  }
  for (const [d, dy] of [[-1, -70], [1, -66]]) {
    h.fillStyle = '#16171b';
    h.beginPath();
    h.ellipse(sx + d * 6, DECK + dy + 4, 7, 1.6, 0, 0, TAU);
    h.fill();
    rr(h, sx + d * 6 - 4.5, DECK + dy - 2, 9, 6, 2.5);
    h.fill();
    h.fillStyle = '#5a1a18';
    h.fillRect(sx + d * 6 - 4.5, DECK + dy + 2, 9, 1.4);
  }
  // The gramophone: a walnut cabinet, the turntable, a brass horn opening toward the room.
  const gx = car.x + 482;
  h.fillStyle = L.wood;
  h.fillRect(gx - 12, DECK - 24, 24, 20);
  h.fillStyle = L.woodHi;
  h.fillRect(gx - 13, DECK - 26, 26, 2.5);
  h.strokeStyle = 'rgba(168,132,63,.6)';
  h.lineWidth = 0.7;
  h.strokeRect(gx - 9.5, DECK - 21.5, 19, 14);
  h.fillStyle = '#0b0b0d';
  h.fillRect(gx - 9, DECK - 28, 18, 2);
  h.fillStyle = P.gold;
  h.fillRect(gx + 4, DECK - 34, 1.4, 7);
  h.fillStyle = vgrad(h, DECK - 60, DECK - 34, [[0, '#d9b45e'], [1, '#8a6a2a']]);
  h.beginPath();
  h.moveTo(gx + 4, DECK - 33);
  h.quadraticCurveTo(gx - 2, DECK - 40, gx - 10, DECK - 60);
  h.quadraticCurveTo(gx - 22, DECK - 52, gx - 20, DECK - 42);
  h.quadraticCurveTo(gx - 8, DECK - 40, gx + 4, DECK - 31);
  h.fill();
  h.fillStyle = 'rgba(40,24,8,.55)';
  h.beginPath();
  h.ellipse(gx - 15, DECK - 51, 3.5, 9, 0.5, 0, TAU);
  h.fill();
}
// A side chair, its sitter facing d: the back behind him, a red seat, turned legs.
const sideChair = (d) =>
  sprite(`tr-chair${d}`, [-14, -50, 28, 52], (g) => {
    const L = LOOK.dining;
    g.fillStyle = L.wood;
    g.fillRect(-d * 11 - 1.5, -48, 3, 48);
    g.fillRect(d * 7 - 1.2, -17, 2.4, 17);
    g.fillRect(-d * 11, -19, d * 19, 3);
    g.fillStyle = L.drape;
    rr(g, Math.min(-d * 10, d * 8), -21, 18, 3, 1.4);
    g.fill();
    rr(g, -d * 11 - 2.5, -44, 5, 20, 2);
    g.fill();
    g.fillStyle = P.gold;
    g.fillRect(-d * 11 - 2, -50, 4, 2.2);
    g.fillStyle = 'rgba(255,220,170,.16)';
    g.fillRect(Math.min(-d * 10, d * 8), -21, 18, 0.8);
  });
// The card table (relative to its middle on the deck): green baize, the pot of chips, cash, cards face down and turned, a bottle and two
// glasses, an ashtray with a cigar in it.
const cardSet = () =>
  sprite('tr-cards', [-44, -62, 88, 64], (g) => {
    g.fillStyle = '#2a1a10';
    g.fillRect(-40, -34, 80, 6);
    g.fillRect(-34, -28, 4, 28);
    g.fillRect(30, -28, 4, 28);
    g.fillStyle = '#1f4a34';
    g.fillRect(-38, -36, 76, 3);
    g.fillStyle = 'rgba(160,220,180,.18)';
    g.fillRect(-38, -36, 76, 0.8);
    g.fillStyle = P.gold;
    g.fillRect(-40, -33, 80, 0.8);
    // The pot: chips stacked in the middle, a few spilled.
    const chip = ['#9a1c22', '#efe6cf', '#c9a24a', '#1a1a1e'];
    [[-6, 5], [-2, 7], [2, 4], [6, 3]].forEach(([cx, n], k) => {
      for (let i = 0; i < n; i++) {
        g.fillStyle = chip[(k + i) % 4];
        g.fillRect(cx - 1.8, -37.6 - i * 1.2, 3.6, 1.1);
      }
    });
    g.fillStyle = '#9cb07a';
    g.fillRect(9, -37.4, 7, 1.4);
    g.fillRect(10, -38.6, 6, 1.2);
    g.fillStyle = '#efe6cf';
    for (const [cx, w] of [[-20, 5], [-15, 4], [-26, 4]]) g.fillRect(cx, -37.2, w, 1.2);
    g.fillStyle = '#9a1c22';
    g.fillRect(-15, -37.2, 1.2, 1.2);
    // The bottle and the glasses, half full.
    g.fillStyle = '#26402e';
    g.fillRect(19, -50, 5, 14);
    g.fillRect(20.5, -56, 2, 6);
    g.fillStyle = 'rgba(255,240,210,.35)';
    g.fillRect(19.6, -49, 0.8, 11);
    for (const cx of [-31, 27]) {
      g.fillStyle = 'rgba(220,232,244,.55)';
      g.fillRect(cx, -42, 4, 6);
      g.fillStyle = 'rgba(200,130,40,.85)';
      g.fillRect(cx + 0.4, -39.4, 3.2, 3);
    }
    g.fillStyle = '#3a3a40';
    g.beginPath();
    g.ellipse(-10, -36.6, 4, 1.2, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#5a3c22';
    g.fillRect(-12, -38.2, 6, 1.4);
  });
const BENCH_X = 28;
// Live in the dining car and the parlour, on the men's own plane so they sit on their seats: the card game's chairs and table and the
// cigar's smoke; the piano's bench. Mine.
function roomLife(g, vx, car, now) {
  if (car === DINING) {
    const tx = car.x + CARD_X;
    for (const [dx, f] of ROOM_MEN.dining.slice(0, 2)) stamp(g, sideChair(f), car.x + dx, DECK);
    stamp(g, cardSet(), tx, DECK);
    for (let k = 0; k < 5; k++) {
      const u = fract(now / 3400 + k / 5);
      g.fillStyle = `rgba(214,220,230,${(0.26 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.arc(tx - 7 + Math.sin(u * 5 + k) * 3 * u, DECK - 39 - u * 46, 0.8 + u * 4, 0, TAU);
      g.fill();
    }
    return;
  }
  const bx = car.x + BENCH_X;
  g.fillStyle = '#0b0c10';
  g.fillRect(bx - 8, DECK - 22, 16, 4);
  g.fillRect(bx - 7, DECK - 18, 2, 13);
  g.fillRect(bx + 5, DECK - 18, 2, 13);
  g.fillStyle = P.gold;
  g.fillRect(bx - 8, DECK - 22, 16, 0.8);
  g.fillRect(bx - 7.4, DECK - 6, 2.8, 1.6);
  g.fillRect(bx + 4.6, DECK - 6, 2.8, 1.6);
}

// ---------- The track and the ground under it ----------
function drawGround(g, vx, view, t) {
  const l = view.l - 60;
  const right = view.l + view.w + 60;
  const s = t * V;
  const [va, vb] = spanAt(VIADUCT, t);
  // The gorge far down under everything (it shows only where the viaduct runs).
  if (vb > l && va < right) {
    g.save();
    g.beginPath();
    g.rect(Math.max(l, va), GROUND_Y, Math.min(right, vb) - Math.max(l, va), 900);
    g.clip();
    slide(g, view, gorgeSprite(), 0.35, t, GROUND_Y - 60, GORGE_W);
    // The viaduct's arches, fixed to the route.
    onPlane(g, vx, 4, () => {
      for (let x = Math.floor((l + s) / ARCH) * ARCH - s; x < right; x += ARCH) stamp(g, archSprite(), x, GROUND_Y - 2);
    });
    g.restore();
  }
  // The embankment everywhere else: its top (seen from above, in strips) and its front falling away.
  const segs = [[l, Math.min(right, va)], [Math.max(l, vb), right]].filter(([a, b]) => b > a);
  for (const [a, b] of segs) {
    g.save();
    g.beginPath();
    g.rect(a, GROUND_Y - 40, b - a, 900);
    g.clip();
    const top = bankTop();
    const front = bankFront();
    for (let x = Math.floor((a + s) / TRACK_W) * TRACK_W - s; x < b; x += TRACK_W) {
      drawBank(g, vx, top, x);
      onPlane(g, vx, -60, () => stamp(g, front, x, GROUND_Y));
    }
    g.restore();
    // Its front edge: the snow's shoulder, swelling and dipping, lit along its crest, its shade on the cut below.
    {
      const yF = VY + (GROUND_Y - VY) * sOf(-60);
      const edge = (x) => yF + Math.sin((x + s) * 0.021) * 2.2 + Math.sin((x + s) * 0.057 + 1) * 1.2;
      const x0 = Math.floor(a / 8) * 8;
      g.fillStyle = 'rgba(6,9,16,.45)';
      g.beginPath();
      g.moveTo(x0, edge(x0));
      for (let x = x0; x <= b + 8; x += 8) g.lineTo(x, edge(x) + 9 + Math.abs(Math.sin((x + s) * 0.013)) * 5);
      for (let x = Math.ceil((b + 8) / 8) * 8; x >= x0; x -= 8) g.lineTo(x, edge(x));
      g.fill();
      g.fillStyle = '#c4cfe0';
      g.beginPath();
      g.moveTo(x0, edge(x0) - 3);
      for (let x = x0; x <= b + 8; x += 8) g.lineTo(x, edge(x) - 3);
      for (let x = Math.ceil((b + 8) / 8) * 8; x >= x0; x -= 8) g.lineTo(x, edge(x) + 3 + Math.abs(Math.sin((x + s) * 0.04)) * 3);
      g.fill();
      g.strokeStyle = 'rgba(240,245,252,.85)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = x0; x <= b + 8; x += 8) (x === x0 ? g.moveTo(x, edge(x) - 3) : g.lineTo(x, edge(x) - 3));
      g.stroke();
    }
    // The abutment where the viaduct meets the bank: a dressed stone end.
    for (const ex of [va, vb]) if (ex > a - 30 && ex < b + 30) onPlane(g, vx, -10, () => stamp(g, abutSprite(), ex, GROUND_Y));
  }
  if (vb > l && va < right) {
    const a = Math.max(l, va);
    const b = Math.min(right, vb);
    const [pa] = pr(vx, a, 0, -34);
    const [pb] = pr(vx, b, 0, -34);
    onPlane(g, vx, -34, () => {
      const top = RAIL + 2;
      g.fillStyle = '#273041';
      g.fillRect(a, top, b - a, 26);
      g.fillStyle = 'rgba(0,0,0,.35)';
      for (let x = Math.floor((a + s) / 46) * 46 - s; x < b; x += 46) g.fillRect(x, top + 4, 1.2, 22);
      g.fillStyle = 'rgba(150,170,205,.22)';
      g.fillRect(a, top + 4, b - a, 2);
      g.fillStyle = '#cdd7e6';
      g.fillRect(a - 2, top - 3, b - a + 4, 5);
      g.fillStyle = 'rgba(255,255,255,.7)';
      g.fillRect(a - 2, top - 3, b - a + 4, 1);
    });
    void pa;
    void pb;
  }
  // Ballast and sleepers under the rails (route-fixed), then the rails (still).
  const [s0, s1] = [pr(vx, l, RAIL + 2, -20), pr(vx, right, RAIL + 2, 20)];
  g.fillStyle = '#2a2d33';
  g.beginPath();
  const bl = [pr(vx, l, RAIL + 3, -22), pr(vx, right, RAIL + 3, -22), pr(vx, right, RAIL + 3, 22), pr(vx, l, RAIL + 3, 22)];
  g.moveTo(bl[0][0], bl[0][1]);
  for (const p of bl.slice(1)) g.lineTo(p[0], p[1]);
  g.fill();
  void s0;
  void s1;
  const step = 26;
  for (let x = Math.floor((l + s) / step) * step - s; x < right; x += step) {
    const a = pr(vx, x, RAIL + 3, -19);
    const b = pr(vx, x + 9, RAIL + 3, -19);
    const c = pr(vx, x + 9, RAIL + 3, 19);
    const d = pr(vx, x, RAIL + 3, 19);
    g.fillStyle = '#3b3028';
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(c[0], c[1]);
    g.lineTo(d[0], d[1]);
    g.fill();
  }
  for (const z of [10, -10]) {
    const a = pr(vx, l, RAIL, z);
    const b = pr(vx, right, RAIL, z);
    g.strokeStyle = '#1b1e24';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(a[0], a[1] + 1);
    g.lineTo(b[0], b[1] + 1);
    g.stroke();
    g.strokeStyle = '#8d97a8';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  }
}
// The bank's top laid in strips from its back (z BANK_BACK, past the track-side pines' feet) to its near edge (z -60).
const BANK_BACK = 120;
function drawBank(g, vx, c, x) {
  const n = 6;
  for (let j = 0; j < n; j++) {
    const z0 = BANK_BACK - (j * (BANK_BACK + 60)) / n;
    const z1 = BANK_BACK - ((j + 1) * (BANK_BACK + 60)) / n;
    const y0 = VY + (GROUND_Y - VY) * sOf(z0);
    const y1 = VY + (GROUND_Y - VY) * sOf(z1);
    const sm = sOf((z0 + z1) / 2);
    g.drawImage(c, 0, (j * c.height) / n, c.width, c.height / n, vx + (x - vx) * sm, y0, TRACK_W * sm + 1, y1 - y0 + 0.5);
  }
}
const abutSprite = () =>
  sprite('tr-abut', [-30, -10, 60, 440], (g) => {
    g.fillStyle = '#273042';
    g.fillRect(-26, 0, 52, 440);
    for (let y = 8; y < 440; y += 20) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(-26, y, 52, 1);
    }
    g.fillStyle = 'rgba(160,180,210,.2)';
    g.fillRect(-26, 0, 6, 440);
    g.fillStyle = '#d4dde9';
    g.fillRect(-28, -6, 56, 6);
    g.fillStyle = vgrad(g, 120, 440, [[0, 'rgba(6,9,15,0)'], [1, 'rgba(6,9,15,.8)']]);
    g.fillRect(-26, 120, 52, 320);
  });

// The backdrop's veil (drawTrainWorld): baked once, a column stretched across the screen. Numbers mine.
// Nov 28, latest: it starts at -900, clear, reaching its old 0.12 at -400 (the get-off's crane looks up past -400; the old top was a line).
const VEIL_Y = [-900, 800];
const veilSprite = () =>
  sprite('tr-veil', [0, VEIL_Y[0], 4, VEIL_Y[1] - VEIL_Y[0]], (g) => {
    const at = (y) => (y - VEIL_Y[0]) / (VEIL_Y[1] - VEIL_Y[0]);
    const c = (a) => `rgba(5,8,16,${a})`;
    g.fillStyle = vgrad(g, VEIL_Y[0], VEIL_Y[1], [[0, c(0)], [at(-400), c(0.12)], [at(120), c(0.2)], [at(260), c(0.44)], [at(360), c(0.58)], [at(448), c(0.55)], [at(470), c(0.22)], [1, c(0.22)]]);
    g.fillRect(0, VEIL_Y[0], 4, VEIL_Y[1] - VEIL_Y[0]);
  });
// ---------- What the page calls ----------
// Behind everyone: the night, the land going past, the track, the cars and what's on them.
export function drawTrainWorld(g, view, camp, now, mix = 0) {
  Q = g.getTransform().a || 1;
  const t = routeT(now);
  const l = view.l;
  const right = view.l + view.w;
  const vx = trainDev.vx ?? (l + right) / 2;
  const rc = vx + t * V;
  campNow = camp;
  watch(now);
  if (!warmed) {
    warmed = true;
    warmLand();
    warmCliff();
    Side.usePainter({ piece: (h, x, w, y, hh, k) => paintPiece(h, x, w, y, hh, k, Math.round(x)), lacquer, snowLip });
    Side.usePieces(bigKindAt);
  }
  // Side by side (sidetrain.js): the room's parts as they start; its sprites baked on the parlour's roof, before the film needs them.
  Side.sideSees(camp?.sd, now, t);
  if (!sideWarm && vx > PARLOUR.x - 200) {
    sideWarm = true;
    Side.warmSide();
  }
  // Sky, stars, the moon (high on the left, nearly still).
  g.drawImage(skySprite(), l - 20, view.t - 200, view.w + 40, SKY_H);
  const st = starSprite();
  const sx = (view.l * 0.02 + t * 2) % STAR_W;
  for (let x = l - sx - STAR_W; x < right + STAR_W; x += STAR_W) if (x + STAR_W > l && x < right) stamp(g, st, x, view.t - 150);
  const moonX = l + view.w * 0.2 - view.l * 0.01;
  stamp(g, moonSprite(), moonX, view.t + 70 + (420 - view.t) * 0.05);
  drawClouds(g, view, t);
  drawSkyLife(g, view, t);
  // The far range and the hotel, nearer the further forward you are; its party: searchlights and fireworks.
  slide(g, view, farSprite(), 0.02, t, 60);
  const prog = clamp01((vx - 200) / 6400);
  const pin = trainDev.hotel;
  const vcy = view.t + view.h / 2;
  const hs = pin ? pin.s : 0.55 + prog * 0.5;
  const hx = pin ? pin.x + (vx - pin.cx) * (1 - pin.p) : l + view.w * (0.82 - prog * 0.14);
  const hy = pin ? pin.y + (vcy - pin.cy) * (1 - pin.p) : 250 + (1 - prog) * 30;
  trainDev.seen = { x: hx, y: hy, s: hs, cx: vx, cy: vcy };
  drawSearchlights(g, hx, hy, hs, t);
  g.save();
  g.translate(hx, hy);
  g.scale(hs, hs);
  stamp(g, hotelSprite());
  g.restore();
  drawFireworks(g, hx, hy, hs, t, view.t);
  // The ridges, then the stretch's own things.
  const wf = weightAt('forest', rc) + weightAt('slopes', rc) * 0.6;
  const wv = weightAt('viaduct', rc);
  const wfa = weightAt('falls', rc);
  const ws = weightAt('slopes', rc);
  const wvl = weightAt('valley', rc, 3500);
  slide(g, view, ridgeSprite(), 0.12, t, 150);
  // The valley: the town across it, then the rival on the far shore; the cable car's span over the gorge.
  drawTown(g, view, vx, rc, t, wvl, moonX);
  drawRival(g, view, vx, rc, t, wvl);
  drawCable(g, view, vx, rc, t);
  if (ws > 0.01) {
    g.globalAlpha = ws;
    const c = (t * V + view.l) * 0.3;
    for (let i = Math.floor((c - 100) / 380); i <= Math.ceil((c + view.w + 100) / 380); i++) stamp(g, pylonSprite(), view.l + i * 380 - c, 330 + Math.sin(i * 1.7) * 12);
    // The line between them.
    g.strokeStyle = 'rgba(10,16,26,.8)';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = Math.floor((c - 100) / 380); i <= Math.ceil((c + view.w + 100) / 380); i++) {
      const x = view.l + i * 380 - c;
      const y = 330 + Math.sin(i * 1.7) * 12 - 236;
      const y2 = 330 + Math.sin((i + 1) * 1.7) * 12 - 236;
      g.moveTo(x - 30, y);
      g.quadraticCurveTo(x + 190, (y + y2) / 2 + 40, x + 350, y2);
    }
    g.stroke();
    g.globalAlpha = 1;
  }
  drawElk(g, view, vx, rc, t);
  pineRow(g, view, t, 0.3, 360, 46, [70, 90, 110], FAR_PINE, wf, 1);
  drawCarRoad(g, view, vx, rc, t, ws);
  if (wfa > 0.01) {
    g.globalAlpha = wfa;
    const p = 0.45;
    const c = (t * V + view.l) * p;
    const mid = (segR('falls') + segEnd('falls')) / 2;
    const X = (mid - 700) * p + 700 - FALLS_W / 2;
    for (let k = Math.floor((c - X - L * p) / (L * p)); k <= Math.ceil((c - X + view.w) / (L * p)); k++) {
      const x = view.l + X + k * L * p - c;
      if (x + FALLS_W > view.l && x < view.l + view.w) {
        stamp(g, fallsSprite(), x, 60);
        drawWolves(g, [118, 146, 176].map((u) => [x + u, 60 + fallsTop(u) - 1]), t);
      }
    }
    g.globalAlpha = 1;
  }
  pineRow(g, view, t, 0.55, 400, 40, [90, 120, 150], MID_PINE, wf * (1 - wv), 2);
  // The signal boxes, then the track-side pines behind the train at full speed (not on the viaduct, on the valley's
  // shelf or at a signal box).
  drawSignalBoxes(g, vx, view, rc, t);
  Side.drawSideBack(g, view, vx, t, now);
  trainDev.cliff?.back(g, view, vx, t * V);
  {
    const s = t * V;
    const step = 150;
    const pines = [];
    for (let i = Math.floor((l + s - 200) / step); i <= Math.ceil((right + s + 200) / step); i++) {
      const x = i * step - s;
      const R = wrap(i * step);
      if ((R > VIADUCT[0] - 60 && R < VIADUCT[1] + 60)) continue;
      if (sbClear(R) || weightAt('valley', R, 600) > 0.2 || trainDev.cliff?.hides(i * step)) continue;
      const fade = Side.pineFade(i * step, t, now);
      if (fade <= 0) continue;
      const r = seeded(((i % 7919) + 7919) * 5 + 3);
      if (r() < 0.35 && weightAt('forest', R) + weightAt('slopes', R) < 0.5) continue;
      if (r() < 0.25) continue;
      const h = 140 + r() * 90;
      pines.push([Math.round(h / 20) * 20, x + r() * 80, fade]);
    }
    onPlane(g, vx, 90, () => {
      for (const [h, x, a] of pines) {
        g.globalAlpha = a;
        stamp(g, pineSprite(h, NEAR_PINE, 2), x, GROUND_Y - 2);
      }
      g.globalAlpha = 1;
    });
  }
  drawGround(g, vx, view, t);
  trainDev.cliff?.near(g, view, vx, t * V);
  // Nov 28 (Adrian: the background pulls the eye and the train's floors are hard to read): a cool dark veil over everything behind the
  // train, heaviest at the train's height (the bright snow band, the near pines), lighter up the sky and over the bank in front.
  g.drawImage(veilSprite(), l - 30, VEIL_Y[0], view.w + 60, VEIL_Y[1] - VEIL_Y[0]);
  // Their train and its fog are long gone by the get-off's cliff (and its fog would hide the wall).
  if (!trainDev.cliff?.side()) Side.drawSideTrain(g, view, vx, t, now);
  // The cars, the one furthest from the screen's middle first, so nearer ends lap over.
  const order = CARS.filter((c) => c.x + c.w + 120 > l && c.x - 120 < right).sort((a, b) => Math.abs(b.x + b.w / 2 - vx) - Math.abs(a.x + a.w / 2 - vx));
  for (const c of order) drawCar(g, vx, c, t, now, view);
  // Couplers between the cars.
  for (let i = 0; i < CARS.length - 1; i++) {
    const a = CARS[i].x + CARS[i].w;
    const b = CARS[i + 1].x;
    if (b < l - 20 || a > right + 20) continue;
    const sag = Math.sin(t * 3 + i) * 1.2;
    const p0 = pr(vx, a, DECK + 22, 0);
    const p1 = pr(vx, b, DECK + 22, 0);
    g.strokeStyle = '#08090c';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(p0[0], p0[1]);
    g.quadraticCurveTo((p0[0] + p1[0]) / 2, p0[1] + 4 + sag, p1[0], p1[1]);
    g.stroke();
    g.strokeStyle = '#4a515d';
    g.lineWidth = 1.2;
    g.stroke();
  }
  // Side by side: stray rounds in our crates.
  onPlane(g, vx, -DZ, () => Side.drawStrays(g, vx, now, you));
}

let sideWarm = false;

// ---------- The light (the War Room's way): baked once, multiplied over the train and everyone, warm light added ----------
const LK = 0.25;
let MAPS = null;
// Nov 28, latest: up to -1400 for the get-off's crane to the hotel over the cliff (offtrain.js).
const BOX = [-600, -1400, 9400, 2800];
function lightMaps() {
  if (MAPS) return MAPS;
  const [bx, by, bw, bh] = BOX;
  const M = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const A = canvas(Math.ceil(bw * LK), Math.ceil(bh * LK));
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  for (const h of [m, a]) {
    h.scale(LK, LK);
    h.translate(-bx, -by);
  }
  // Moonlit night: cool, brighter high, deep under the cars and between them.
  const at = (y) => (y - by) / bh;
  m.fillStyle = vgrad(m, by, by + bh, [[0, 'rgb(186,196,224)'], [at(200), 'rgb(176,188,218)'], [at(330), 'rgb(160,172,206)'], [at(420), 'rgb(134,146,182)'], [at(RAIL), 'rgb(100,110,142)'], [at(520), 'rgb(70,78,104)'], [at(800), 'rgb(44,50,68)'], [1, 'rgb(40,46,64)']]);
  m.fillRect(bx, by, bw, bh);
  m.globalCompositeOperation = 'multiply';
  // Under every car body and in the cut-away cars' depths.
  for (const c of CARS) {
    glow(m, '70,76,96', c.x + c.w / 2, RAIL - 8, c.w * 0.6, 0.7, 26);
    if (CUTAWAY(c)) glow(m, '120,110,110', c.x + c.w / 2, DECK - 30, c.w * 0.5, 0.4, 40);
  }
  m.globalCompositeOperation = 'lighten';
  // The moon's light along every top (the brightest lines) and on the left of everything.
  for (const top of TOPS) if (!top.inner) for (let x = top.x + 10; x < top.x + top.w; x += 40) glow(m, '214,222,240', x, top.y - 6, 60, 0.6, 30);
  glow(m, '250,210,170', DROP.x + 34, DECK - 20, 120, 0.8, 80);
  glow(m, '250,226,190', ENGINE.x + TENDER_W + 120, 390, 150, 0.8, 90);
  // Enough light on every floor to see a man by.
  for (const top of TOPS) if (!top.inner) for (let x = top.x + 20; x < top.x + top.w; x += 70) glow(m, '210,214,226', x, top.y - 22, 80, 0.5, 40);
  // Nov 28, later (Adrian: the rooms closed, the light in them only at the hatch and the doors): each room dimmed whole, then its lamps
  // turned low (warm, enough to see a man by), and the hatch's moonlight down the middle to its pool on the floor. The doors' light, which
  // comes and goes, is drawn live (shafts).
  m.globalCompositeOperation = 'multiply';
  for (const c of ROOMS) {
    m.fillStyle = 'rgb(140,128,132)';
    m.fillRect(c.x + 2, c.top + 6, c.w - 4, DECK - c.top - 4);
  }
  m.globalCompositeOperation = 'lighten';
  for (const c of ROOMS) {
    for (let x = c.x + 45; x < c.x + c.w; x += 90) glow(m, '170,142,118', x, DECK - 40, 90, 0.7, 60);
    for (const x of chandsOf(c)) glow(m, '190,160,124', x, c.top + 36, 80, 0.7, 50);
    const hx = hatchOf(c) + HATCH_W / 2;
    glow(m, '196,208,238', hx + 9, (c.top + DECK) / 2, 40, 0.75, 30);
    glow(m, '214,224,248', hx + 18, DECK - 10, 64, 0.9, 40);
  }
  glow(m, '200,150,100', SALOON.x + 158, DECK - 46, 50, 0.8, 30);
  glow(m, '210,140,90', SALOON.x + 430, DECK - 26, 50, 0.8, 30);
  // Warm, added. Dec 13 (speed; his "so so so laggy" train): every glow's extent is kept (`AR`) so `drawLight` adds this map only over
  // them, not the whole screen (the rest of it is black, which adds nothing).
  const AR = [];
  const ag = (rgb, x, y, r, al, ry = r) => {
    AR.push([x - r, y - ry, x + r, y + ry]);
    glow(a, rgb, x, y, r, al, ry);
  };
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  // The rooms' lamps, low; the study's desk lamp and its stove.
  for (const c of ROOMS) {
    for (const x of chandsOf(c)) ag('255,190,110', x, c.top + 40, 70, 0.12, 40);
    for (let x = c.x + 45; x < c.x + c.w; x += 90) ag('255,170,80', x, DECK - 36, 80, 0.1, 50);
  }
  ag('255,190,110', SALOON.x + 158, DECK - 46, 40, 0.18, 26);
  ag('255,120,40', SALOON.x + 430, DECK - 26, 46, 0.28, 30);
  ag('255,120,40', DROP.x + 34, DECK - 22, 110, 0.32, 70);
  ag('230,50,30', VAN.x + VAN.deck - 6, VAN.top + 16, 40, 0.35, 34);
  ag('255,140,60', ENGINE.x + TENDER_W + 80, 396, 120, 0.3, 70);
  ag('255,236,190', ENGINE.x + ENGINE.w - 20, 336, 60, 0.3, 40);
  const soft = (c, px) => {
    const s = canvas(c.width, c.height);
    const h = s.getContext('2d');
    h.filter = `blur(${px}px)`;
    h.drawImage(c, 0, 0);
    return s;
  };
  // The blur (6 map pixels, 24 units) carries light past a glow's edge: 3 of its spreads (72) and a little more.
  const PAD = 80;
  const xs = [];
  for (const [x0, , x1] of AR.map((e) => [e[0] - PAD, 0, e[2] + PAD]).sort((p, q) => p[0] - q[0])) {
    const last = xs.at(-1);
    if (last && x0 <= last[1]) last[1] = Math.max(last[1], x1);
    else xs.push([x0, x1]);
  }
  const band = [Math.min(...AR.map((e) => e[1])) - PAD, Math.max(...AR.map((e) => e[3])) + PAD];
  MAPS = { M: soft(M, 4), A: soft(A, 6), xs, band };
  return MAPS;
}
function drawLight(g, v) {
  const L2 = lightMaps();
  const [bx, by, bw, bh] = BOX;
  const l = Math.max(bx, v.l - 20);
  const tt = Math.max(by, v.t - 20);
  const r = Math.min(bx + bw, v.l + v.w + 20);
  const b = Math.min(by + bh, v.t + v.h + 20);
  if (r <= l || b <= tt) return;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L2.M, (l - bx) * LK, (tt - by) * LK, (r - l) * LK, (b - tt) * LK, l, tt, r - l, b - tt);
  // The warm light only where it's lit (`lightMaps`: `xs` side by side, never overlapping, so nothing is added twice).
  g.globalCompositeOperation = 'lighter';
  const y0 = Math.max(tt, L2.band[0]);
  const y1 = Math.min(b, L2.band[1]);
  if (y1 > y0) {
    for (const [xa, xb] of L2.xs) {
      const x0 = Math.max(l, xa);
      const x1 = Math.min(r, xb);
      if (x1 > x0) g.drawImage(L2.A, (x0 - bx) * LK, (y0 - by) * LK, (x1 - x0) * LK, (y1 - y0) * LK, x0, y0, x1 - x0, y1 - y0);
    }
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- Over everyone ----------
const vignette = () =>
  sprite('tr-vig', [0, 0, 320, 180], (g) => {
    const f = g.createRadialGradient(160, 90, 70, 160, 90, 200);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(1, 'rgba(0,2,8,.6)');
    g.fillStyle = f;
    g.fillRect(0, 0, 320, 180);
  });
const puffSprite = () =>
  sprite('tr-puff', [-32, -32, 64, 64], (g) => {
    const f = g.createRadialGradient(0, 0, 2, 0, 0, 32);
    f.addColorStop(0, 'rgba(210,218,232,.55)');
    f.addColorStop(0.6, 'rgba(180,190,210,.2)');
    f.addColorStop(1, 'rgba(180,190,210,0)');
    g.fillStyle = f;
    g.fillRect(-32, -32, 64, 64);
  });
// Over the world and everyone on it: the light, steam off the engine, sparks off the wheels, snow torn back
// by the wind, the near world rushing past under the frame, the corners down.
export function drawTrainOver(g, seen, camp, now) {
  const t = routeT(now);
  const l = seen.l;
  const right = seen.l + seen.w;
  const vx = trainDev.vx ?? (l + right) / 2;
  drawLight(g, seen);
  // The rooms: their shafts when you're in one, their closed sides over everyone inside otherwise.
  roomsOver(g, vx, l, right, now);
  Side.drawSideOver(g, seen, vx, t, now);
  // Steam from the stack, torn back over the train; sparks off the wheels now and then.
  const st = [ENGINE.x + ENGINE.w - 86, 266];
  if (st[0] - 1200 < right) {
    for (let k = 0; k < 14; k++) {
      const u = fract(now / 2200 + k / 14);
      const x = st[0] - u * 1100 - Math.sin(k) * 20;
      if (x < l - 80 || x > right + 80) continue;
      const y = st[1] - u * 80 - Math.sin(u * 5 + k) * 10;
      g.globalAlpha = 0.9 * (1 - u) * Math.min(1, u * 8);
      const s = 0.6 + u * 2.6;
      g.save();
      g.translate(x, y);
      g.scale(s, s * 0.8);
      stamp(g, puffSprite());
      g.restore();
    }
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 6; i++) {
    const k = Math.floor(now / 140) + i * 31;
    const r = seeded(k);
    if (r() > 0.4) continue;
    const car = CARS[Math.floor(r() * 6)];
    const x = car.x + 40 + r() * (car.w - 80);
    if (x < l || x > right) continue;
    const u = (now % 140) / 140;
    light(g, '255,200,120', x - u * 30, RAIL - 2 - u * 6, 8, 0.7 * (1 - u));
  }
  // Snow torn back by the wind: streaks, pinned to the train's frame (never the screen), each its own speed.
  g.strokeStyle = 'rgba(232,238,248,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let c = Math.floor((l - 100) / 120); c <= Math.floor((right + 100) / 120); c++) {
    for (let k = 0; k < 2; k++) {
      const r = seeded(((c % 4000) + 4000) * 3 + k);
      const sp = 900 + r() * 700;
      const x0 = c * 120 + r() * 120;
      const ph = fract(r() + ((t - Side.sideHeld(now)) * sp) / 2400);
      const x = x0 + 1200 - ph * 2400;
      if (x < l - 40 || x > right + 40) continue;
      const y = seen.t + r() * seen.h + ph * 60;
      g.moveTo(x, y);
      g.lineTo(x + 10 + r() * 18, y - 1.5);
    }
  }
  g.stroke();
  // The near world under the frame: snowbanks and posts flicking past, darker than anything.
  const s = t * V * 1.6;
  const near = seen.t + seen.h;
  if (near > GROUND_Y + 30) {
    const [va, vb] = spanAt(VIADUCT, t);
    for (let i = Math.floor((l + s - 200) / 260); i <= Math.ceil((right + s + 200) / 260); i++) {
      const r = seeded(((i % 6007) + 6007) * 11);
      const x = i * 260 - s + r() * 100;
      const R = wrap(x / 1.6 + t * V);
      if (x > va && x < vb) continue;
      void R;
      g.fillStyle = '#04060b';
      g.beginPath();
      g.ellipse(x, near + 30, 120 + r() * 120, 60 + r() * 30, 0, 0, TAU);
      g.fill();
    }
  }
  g.drawImage(vignette(), l - 10, seen.t - 10, seen.w + 20, seen.h + 20);
}
