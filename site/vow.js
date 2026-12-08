// Area 20's arena, The Vow (Adrian, Nov 14: their shrine, burning; a cliff fight with a big cherry in the middle; Mae and Kalpe both die
// here, so it should carry the most feeling of any map). The mountain shrine where they married, on a peak standing out of the cloud
// sea a little before sunrise: her moon setting behind the hall on the left, his dawn coming up behind the torii on the right, and the
// cherry they married under between the two. Every heart they lose, the hall burns further (`setVowBurn`); the cherry never catches.
// The area opens on Kalpe's rig and you walk on to the right to here, at the same height (VOW_CLIMB), so `bakeClimb` paints that whole
// way as one picture. Everything is drawn at fixed world places (no view-dependent loops), so the walk's picture and the arena's match.
// bakeVow paints the still picture once; drawVowLive and drawVowFront are the cheap live layers (stamped sprites, short paths, gradients
// made once). Mine, unconfirmed: every shape, colour, prop and number here.
import { H, MAPS, VOW_CLIMB } from './sim.js';
import { INK, outlined, sprite, stamp } from './heroes.js';
import { KIT, LAVA_Y, clanCrest } from './art.js';
import { FALL_TILE, fallSheet, mistPuff } from './crossing.js';

export const VOW_MAP = MAPS.findIndex((m) => m.name === 'The Vow');
const [COURT, HEAD, VERANDA, RIDGE, BRINK, NUKI, KASAGI, LIMB_L, LIMB_LOW, LIMB_HIGH] = MAPS[VOW_MAP].platforms;
const { dx: DX, dy: DY, flights: FLIGHTS } = VOW_CLIMB;
const CLIFF = MAPS.find((m) => m.name === 'The Gorge Rig').platforms[1];

const SHAKE = 24;
const STONE = ['#8d8a82', '#5a5a58', '#2c2f34', '#15181d'];
const LAC = ['#8a3424', '#5e2016', '#2e0e0a'];
const DARK = ['#3a2a20', '#21160f', '#0e0906'];
const BLOSSOM = ['#f6d6dc', '#e8aebd', '#c27f94', '#84506a'];
const GILT = ['#f0cf78', '#c9a24a', '#7a5a1e'];
const TRUNK = 470;

function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const vfade = (g, y0, y1, ...stops) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
  return f;
};
const hfade = (g, x0, x1, ...stops) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c));
  return f;
};

// The whole world the climb and the arena share, so every loop below is the same whichever part is being painted.
const WORLD = { l: DX - 640, r: 1500, t: -700, b: DY + H + 80 };

// ---------- Sky ----------

// Sunrise (Adrian, Nov 14: morning, no moon, the sun in the middle of the cherry). The rig's night stays behind the tall mountain, so
// the two skies never meet. Mine: the colours.
const SUN = { x: 480, y: 190, r: 46 };
const DAWN_SKY = ['#1d2c50', '#2e3f66', '#55597a', '#9a6d74', '#de8f62', '#f6b46e', '#ffd29a'];
function sky(g, left, top, wide, tall) {
  g.fillStyle = vfade(g, -300, 470, ...DAWN_SKY);
  g.fillRect(left, top, wide, tall);
  // The whole sky warms toward the sun.
  const warm = g.createRadialGradient(SUN.x, SUN.y, 20, SUN.x, SUN.y, 900);
  warm.addColorStop(0, 'rgba(255,214,150,.55)');
  warm.addColorStop(0.35, 'rgba(250,160,90,.22)');
  warm.addColorStop(1, 'rgba(240,130,80,0)');
  g.fillStyle = warm;
  g.fillRect(left, top, wide, tall);
  const r = seeded(70411);
  // Long thin cloud, lit from under, brightest near the sun.
  for (let i = 0; i < 34; i++) {
    const x = lerp(WORLD.l, WORLD.r, r());
    const y = 40 + r() * 320;
    const near = clamp01(1 - Math.hypot(x - SUN.x, (y - SUN.y) * 2) / 900);
    g.fillStyle = `rgba(255,${190 + Math.floor(near * 50)},${140 + Math.floor(near * 60)},${0.1 + r() * 0.12 + near * 0.25})`;
    g.beginPath();
    g.ellipse(x, y, 70 + r() * 170, 2 + r() * 4, -0.02, 0, Math.PI * 2);
    g.fill();
  }
}

// The sun coming up behind the cherry: rays, a halo and the disc, all before the canopy so the blossom stands dark against it.
function sun(g) {
  const { x, y, r } = SUN;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(255,220,160,.05)';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.1;
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, 1100, a, a + 0.07 + (i % 3) * 0.03);
    g.fill();
  }
  g.restore();
  const halo = g.createRadialGradient(x, y, r * 0.8, x, y, r * 5);
  halo.addColorStop(0, 'rgba(255,240,200,.85)');
  halo.addColorStop(0.3, 'rgba(255,200,130,.35)');
  halo.addColorStop(1, 'rgba(255,170,100,0)');
  g.fillStyle = halo;
  g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  g.fillStyle = vfade(g, y - r, y + r, '#fffbea', '#fff0c4', '#ffd890');
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

// The sun coming through the blossom: drawn over the canopy, so its edges and petals glow.
function sunThrough(g) {
  const { x, y, r } = SUN;
  g.save();
  g.globalCompositeOperation = 'screen';
  const glow = g.createRadialGradient(x, y, r * 0.5, x, y, r * 6);
  glow.addColorStop(0, 'rgba(255,228,170,.6)');
  glow.addColorStop(0.25, 'rgba(255,190,140,.25)');
  glow.addColorStop(1, 'rgba(255,170,130,0)');
  g.fillStyle = glow;
  g.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
  g.restore();
}

// The far cloud sea to the horizon, peaks standing out of it, the near tops caught orange.
function farSea(g) {
  const { peak } = KIT;
  const r = seeded(51229);
  for (let x = WORLD.l; x < WORLD.r; x += 150 + r() * 170) peak(g, r, x, 468, 220 + r() * 200, 70 + r() * 120, 1180, '#4c3c3a', '#161c2c', '#e09a6a');
  // Cloud tops at the foot of the far peaks, lit from the right. The cloud sea itself is the theme's, live.
  for (let i = 0; i < 50; i++) {
    const x = lerp(WORLD.l, WORLD.r, r());
    const y = 462 + r() * 14;
    const warm = clamp01((x + 200) / 1300);
    g.fillStyle = `rgba(${170 + warm * 70},${120 + warm * 40},${108 + warm * 6},${0.25 + r() * 0.3})`;
    g.beginPath();
    g.ellipse(x, y, 60 + r() * 110, 6 + r() * 9, 0, Math.PI, Math.PI * 2);
    g.fill();
  }
  // Two far shrines of their clan on other peaks: a pin of light each.
  for (const [x, y] of [[620, 404], [-260, 412]]) {
    g.fillStyle = 'rgba(30,34,48,.7)';
    g.beginPath();
    g.moveTo(x - 9, y);
    g.quadraticCurveTo(x, y - 6, x + 9, y);
    g.fill();
    g.fillRect(x - 5, y, 10, 5);
    g.fillStyle = 'rgba(255,214,140,.8)';
    g.fillRect(x - 1, y + 1, 2, 2);
  }
}

// ---------- The mountain ----------

// The rig's far gorge wall, as rig.js has its edge (rig coordinates), carried into this world.
const RIG_WALL = [[1040, 44], [1004, 52], [990, 74], [976, 112], [960, 152], [968, 220], [952, 300], [960, 360], [946, 410], [952, 450], [938, 500], [946, 570]].map(([x, y]) => [x + DX, y + DY]);
// The mountain's outline (Adrian, Nov 14: tall, no slope, a cliff on the right): from the rig's far wall it rises past the top of the
// screen, runs across above it, and comes down a sheer face to the last ledge; then the gap you leap, the stair head, the cleft, the
// court's pillar, the gap, the brink, and its sheer face down into the cloud.
const LAST = FLIGHTS[FLIGHTS.length - 1];
const FACE = [[-150, WORLD.t], [-138, -420], [-152, -260], [-128, -120], [-142, 20], [-118, 140], [-130, 260], [-112, 360], [LAST.x + LAST.w, LAST.y]];
const SKYLINE = [[-872, -80], [-866, -300], [-880, -520], [-870, WORLD.t], ...FACE];
function massifPath(g) {
  g.moveTo(RIG_WALL[0][0], RIG_WALL[0][1]);
  for (const [x, y] of SKYLINE) g.lineTo(x, y);
  g.lineTo(LAST.x + LAST.w + 8, LAST.y + 50);
  g.lineTo(LAST.x + LAST.w + 20, WORLD.b);
  g.lineTo(HEAD.x - 16, WORLD.b);
  g.lineTo(HEAD.x - 6, HEAD.y + 50);
  g.lineTo(HEAD.x, HEAD.y);
  g.lineTo(HEAD.x + HEAD.w, HEAD.y);
  g.lineTo(HEAD.x + HEAD.w + 6, HEAD.y + 40);
  g.lineTo(HEAD.x + HEAD.w + 16, HEAD.y + 150);
  g.lineTo(COURT.x - 12, HEAD.y + 140);
  g.lineTo(COURT.x - 4, COURT.y + 36);
  g.lineTo(COURT.x, COURT.y);
  g.lineTo(COURT.x + COURT.w, COURT.y);
  g.lineTo(COURT.x + COURT.w + 6, COURT.y + 44);
  g.lineTo(COURT.x + COURT.w + 22, COURT.y + 180);
  g.lineTo(BRINK.x - 14, BRINK.y + 170);
  g.lineTo(BRINK.x - 6, BRINK.y + 38);
  g.lineTo(BRINK.x, BRINK.y);
  g.lineTo(BRINK.x + BRINK.w, BRINK.y);
  g.lineTo(BRINK.x + BRINK.w + 8, BRINK.y + 30);
  g.lineTo(BRINK.x + BRINK.w + 14, BRINK.y + 120);
  g.lineTo(BRINK.x + BRINK.w + 30, BRINK.y + 300);
  g.lineTo(BRINK.x + BRINK.w + 60, WORLD.b);
  g.lineTo(RIG_WALL[RIG_WALL.length - 1][0], WORLD.b);
  for (let i = RIG_WALL.length - 1; i >= 0; i--) g.lineTo(RIG_WALL[i][0], RIG_WALL[i][1]);
  g.closePath();
}
export { massifPath };

function massif(g) {
  g.beginPath();
  massifPath(g);
  g.fillStyle = vfade(g, -400, DY + 620, '#3a3f4c', '#343a46', '#262b35', '#1a1e26', '#10131a', '#090b10');
  g.fill();
  g.save();
  g.clip();
  const r = seeded(33071);
  // Strata, dipping toward the gorge, and broken faces catching the dawn.
  g.strokeStyle = 'rgba(2,4,8,.42)';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let y = WORLD.t; y < WORLD.b; y += 14 + r() * 20) {
    let x = RIG_WALL[0][0] - 120;
    let at = y;
    g.moveTo(x, at);
    while (x < BRINK.x + BRINK.w + 80) {
      const run = 20 + r() * 46;
      x += run;
      at -= run * 0.1 + (r() - 0.5) * 5;
      if (r() < 0.2) g.moveTo(x, at);
      else g.lineTo(x, at);
    }
  }
  g.stroke();
  for (let i = 0; i < 90; i++) {
    const x = lerp(-900, 960, r());
    const y = lerp(-500, DY + 520, r());
    const w = 10 + r() * 34;
    g.fillStyle = `rgba(${200 + Math.floor(r() * 40)},${150 + Math.floor(r() * 40)},${110 + Math.floor(r() * 30)},${0.03 + r() * 0.08})`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w, y + w * 0.6);
    g.lineTo(x + w * 0.2, y + w * 1.5);
    g.closePath();
    g.fill();
  }
  // The deep cleft between the stair head and the court, and the gap to the brink: darker, colder.
  const gaps = [[HEAD.x + HEAD.w, COURT.x], [COURT.x + COURT.w, BRINK.x], [LAST.x + LAST.w, HEAD.x]];
  [CLIFF_AT, ...FLIGHTS].forEach((pl, i, all) => all[i + 1] && gaps.push([pl.x + pl.w, all[i + 1].x]));
  for (const [x0, x1] of gaps) {
    g.fillStyle = hfade(g, x0 - 20, x1 + 20, 'rgba(4,6,10,0)', 'rgba(4,6,10,.7)', 'rgba(4,6,10,0)');
    g.fillRect(x0 - 20, 420, x1 - x0 + 40, 300);
  }
  g.restore();
  // The sunrise down the cliff's face and on the tops.
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(255,196,130,.7)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(FACE[0][0], FACE[0][1]);
  for (const [x, y] of FACE) g.lineTo(x, y);
  g.stroke();
  g.strokeStyle = 'rgba(255,200,140,.75)';
  g.beginPath();
  g.moveTo(BRINK.x + BRINK.w, BRINK.y);
  g.lineTo(BRINK.x + BRINK.w + 8, BRINK.y + 30);
  g.lineTo(BRINK.x + BRINK.w + 14, BRINK.y + 120);
  g.stroke();
  wall(g);
}

// ---------- The wall's face (Adrian, Nov 14: pitch C, the falls in a cleft between buttresses) ----------
// The falls come out of a cave mouth high in the wall and drop through the gap between the first two ledges, so the live water never
// covers a floor. Mine: every place and shape.
const FALL = { x: (FLIGHTS[0].x + FLIGHTS[0].w + FLIGHTS[1].x) / 2, lip: 78 };
// Buttresses standing proud of the face: [left edge, right edge], top to bottom.
const BUTTRESSES = [
  [[-800, -700], [-790, 40], [-806, 200], [-792, 330], [-800, 520]],
  [[-596, -700], [-588, 60], [-598, 220], [-590, 520]],
  [[-330, -700], [-318, 120], [-326, 300], [-318, 520]],
];
const BUTT_W = [96, 104, 92];
function moss(g, r, x, y, s) {
  g.fillStyle = '#1f2b1c';
  g.beginPath();
  g.ellipse(x, y, 10 * s, 5 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#3c5232';
  g.beginPath();
  g.ellipse(x - 2 * s, y - 2 * s, 7 * s, 2.6 * s, 0, 0, Math.PI * 2);
  g.fill();
  if (r() < 0.5) {
    g.fillStyle = '#6a7e4a';
    g.fillRect(x - 3 * s, y - 4 * s, 2, 1.4);
  }
}
function vine(g, r, x, y, len) {
  g.strokeStyle = '#22301e';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x, y);
  const sway = (r() - 0.5) * 16;
  g.quadraticCurveTo(x + sway, y + len * 0.6, x + sway * 0.4, y + len);
  g.stroke();
  g.fillStyle = '#3a4e2e';
  for (let k = 1; k < len / 9; k++) {
    const u = (k * 9) / len;
    const vx = lerp(x, x + sway * 0.4, u) + sway * Math.sin(u * Math.PI) * 0.5;
    g.beginPath();
    g.ellipse(vx + (k % 2 ? 3 : -3), y + k * 9, 3, 1.6, k % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
    g.fill();
  }
}
function wall(g) {
  const r = seeded(60917);
  g.save();
  g.beginPath();
  massifPath(g);
  g.clip();
  // Cool shadow on the left, the sunrise warming the right.
  g.fillStyle = hfade(g, RIG_WALL[0][0], LAST.x + LAST.w, 'rgba(6,10,22,.4)', 'rgba(6,10,22,.1)', 'rgba(255,170,110,0)', 'rgba(255,170,110,.14)');
  g.fillRect(RIG_WALL[0][0] - 40, WORLD.t, LAST.x + LAST.w - RIG_WALL[0][0] + 80, WORLD.b - WORLD.t);
  // The cleft the water has cut: a deep recess, wet and cold.
  const cl = FALL.x;
  g.fillStyle = hfade(g, cl - 70, cl + 70, 'rgba(4,8,14,0)', 'rgba(4,8,14,.75)', 'rgba(8,16,26,.85)', 'rgba(4,8,14,.75)', 'rgba(4,8,14,0)');
  g.beginPath();
  g.moveTo(cl - 60, WORLD.t);
  g.lineTo(cl + 50, WORLD.t);
  g.lineTo(cl + 44, FALL.lip);
  g.lineTo(cl + 34, WORLD.b);
  g.lineTo(cl - 40, WORLD.b);
  g.lineTo(cl - 52, FALL.lip);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(150,186,220,.14)';
  g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const x = cl + (r() < 0.5 ? -1 : 1) * (32 + r() * 16);
    const y = lerp(FALL.lip - 200, 460, r());
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 3, y + 20 + r() * 50);
  }
  g.stroke();
  // Buttresses: a lighter front plane, a sunlit right edge, a shadow cast on the face to their left.
  BUTTRESSES.forEach((edge, i) => {
    const w = BUTT_W[i];
    g.fillStyle = hfade(g, edge[0][0] - 40, edge[0][0], 'rgba(2,4,8,0)', 'rgba(2,4,8,.45)');
    g.beginPath();
    g.moveTo(edge[0][0] - 36, edge[0][1]);
    for (const [x, y] of edge) g.lineTo(x - 36, y);
    for (let k = edge.length - 1; k >= 0; k--) g.lineTo(edge[k][0], edge[k][1]);
    g.fill();
    const shape = () => {
      g.moveTo(edge[0][0], edge[0][1]);
      for (const [x, y] of edge) g.lineTo(x, y);
      for (let k = edge.length - 1; k >= 0; k--) g.lineTo(edge[k][0] + w + ((k * 7) % 11) - 5, edge[k][1]);
      g.closePath();
    };
    outlined(g, hfade(g, edge[0][0], edge[0][0] + w, '#2a303b', '#3e4452', '#4a4c56'), shape, 2);
    g.save();
    g.beginPath();
    shape();
    g.clip();
    g.strokeStyle = 'rgba(2,4,8,.4)';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let y = -400; y < 520; y += 26 + r() * 30) {
      const x = edge[0][0] + r() * w * 0.4;
      g.moveTo(x, y);
      g.lineTo(x + w * (0.3 + r() * 0.4), y - 4 + r() * 8);
    }
    g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,190,130,.45)';
    g.lineWidth = 2;
    g.beginPath();
    for (let k = 0; k < edge.length; k++) g.lineTo(edge[k][0] + w + ((k * 7) % 11) - 5, edge[k][1]);
    g.stroke();
    // Moss up the edges nearest the water, vines off the higher shelves.
    for (let y = 40; y < 420; y += 22 + r() * 30) moss(g, r, edge[0][0] + 4 + r() * 10, y, 0.8 + r() * 0.5);
    for (let k = 0; k < 3; k++) vine(g, r, edge[0][0] + 14 + r() * (w - 28), 20 + r() * 160, 40 + r() * 70);
  });
  g.restore();
  // The cave mouth the falls pour from, a lip of rock, and the rope with paper streamers across it.
  outlined(g, vfade(g, FALL.lip - 50, FALL.lip, '#020406', '#0b1420'), () => g.ellipse(cl, FALL.lip - 16, 34, 30, 0, Math.PI, 0), 1.6);
  g.fillStyle = '#0b1420';
  g.fillRect(cl - 34, FALL.lip - 17, 68, 17);
  outlined(g, vfade(g, FALL.lip, FALL.lip + 18, '#6e6a62', '#2a2e36'), () => {
    g.moveTo(cl - 46, FALL.lip);
    g.lineTo(cl + 46, FALL.lip);
    g.lineTo(cl + 38, FALL.lip + 14);
    g.lineTo(cl - 40, FALL.lip + 12);
    g.closePath();
  }, 1.6);
  for (let k = 0; k < 7; k++) moss(g, r, cl - 42 + k * 14, FALL.lip + 2, 0.7);
  for (let k = 0; k < 4; k++) vine(g, r, cl - 44 + k * 4 + (k > 1 ? 74 : 0), FALL.lip + 10, 30 + r() * 50);
  const rope = FALL.lip - 40;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(cl - 40, rope);
  g.quadraticCurveTo(cl, rope + 16, cl + 40, rope);
  g.stroke();
  g.strokeStyle = '#c9b07a';
  g.lineWidth = 3.6;
  g.stroke();
  for (const u of [0.22, 0.5, 0.78]) {
    const x = cl - 40 + u * 80;
    const y = rope + 32 * u * (1 - u) + 3;
    g.fillStyle = '#f1ecdf';
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x - 2, y);
    g.lineTo(x + 3, y);
    g.lineTo(x + 3, y + 5);
    g.lineTo(x - 3, y + 5);
    g.lineTo(x - 3, y + 10);
    g.lineTo(x + 2, y + 10);
    g.lineTo(x + 2, y + 15);
    g.lineTo(x - 2, y + 15);
    g.closePath();
    g.fill();
    g.stroke();
  }
  // A shelf high between the second and third buttress, with pines.
  const shelf = { l: -488, r: -334, y: 168 };
  outlined(g, vfade(g, shelf.y, shelf.y + 26, '#5a5650', '#1c2028'), () => {
    g.moveTo(shelf.l, shelf.y);
    g.lineTo(shelf.r, shelf.y - 4);
    g.lineTo(shelf.r - 10, shelf.y + 18);
    g.lineTo(shelf.l + 20, shelf.y + 22);
    g.closePath();
  }, 1.6);
  g.fillStyle = 'rgba(2,4,8,.35)';
  g.fillRect(shelf.l + 14, shelf.y + 22, shelf.r - shelf.l - 30, 14);
  KIT.bentPine(g, shelf.l + 30, shelf.y, 28, '#0d141c');
  KIT.bentPine(g, shelf.r - 30, shelf.y - 3, 20, '#0d141c');
  for (let k = 0; k < 5; k++) vine(g, r, shelf.l + 30 + k * 26, shelf.y + 18, 30 + r() * 60);
  // A niche cut in the third buttress: a small stone figure in a red cloth, a candle lit for him.
  const n = { x: BUTTRESSES[2][1][0] + BUTT_W[2] / 2, y: 268 };
  outlined(g, '#0a0e14', () => {
    g.moveTo(n.x - 20, n.y);
    g.lineTo(n.x - 20, n.y - 34);
    g.arc(n.x, n.y - 34, 20, Math.PI, 0);
    g.lineTo(n.x + 20, n.y);
    g.closePath();
  }, 1.6);
  const candle = g.createRadialGradient(n.x + 10, n.y - 10, 2, n.x + 10, n.y - 10, 40);
  candle.addColorStop(0, 'rgba(255,200,120,.55)');
  candle.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = candle;
  g.fillRect(n.x - 30, n.y - 50, 80, 60);
  outlined(g, vfade(g, n.y - 40, n.y, '#9a968c', '#4a4c50'), () => {
    g.ellipse(n.x - 3, n.y - 12, 9, 12, 0, 0, Math.PI * 2);
  }, 1.2);
  outlined(g, vfade(g, n.y - 40, n.y - 22, '#a8a498', '#5a5a5a'), () => g.arc(n.x - 3, n.y - 29, 7, 0, Math.PI * 2), 1.2);
  outlined(g, LAC[0], () => {
    g.moveTo(n.x - 10, n.y - 21);
    g.lineTo(n.x + 4, n.y - 21);
    g.lineTo(n.x - 3, n.y - 11);
    g.closePath();
  }, 1);
  g.fillStyle = '#e8dcc0';
  g.fillRect(n.x + 9, n.y - 9, 3, 8);
  g.fillStyle = '#ffd890';
  g.beginPath();
  g.ellipse(n.x + 10.5, n.y - 12, 1.6, 3, 0, 0, Math.PI * 2);
  g.fill();
  outlined(g, '#4a4c50', () => g.rect(n.x - 22, n.y, 44, 5), 1.2);
}

// The falls, live: two sheets scrolling at two speeds (Area 18's), a curl off the lip, mist where it goes into the cloud.
function falls(g, t, low) {
  const top = FALL.lip + 4;
  const x = FALL.x;
  g.fillStyle = 'rgba(215,228,240,.6)';
  g.beginPath();
  g.moveTo(x - 26, FALL.lip - 2);
  g.quadraticCurveTo(x, FALL.lip - 8, x + 26, FALL.lip - 2);
  g.lineTo(x + 24, top + 6);
  g.lineTo(x - 24, top + 6);
  g.closePath();
  g.fill();
  g.save();
  g.beginPath();
  g.rect(x - 40, top, 80, LAVA_Y + 40 - top);
  g.clip();
  for (const [w, seed, a, speed, dx] of [[56, 41, 0.55, 0.22, 0], [38, 67, 0.8, 0.34, 2]]) {
    const off = (t * speed) % FALL_TILE;
    const sheet = fallSheet(w, seed, a);
    for (let y = top - FALL_TILE + off; y < LAVA_Y + 40; y += FALL_TILE) stamp(g, sheet, x + dx, y);
  }
  g.restore();
  for (let k = 0; k < (low ? 5 : 10); k++) {
    const u = (((t * 0.0002 + k / 10) % 1) + 1) % 1;
    g.save();
    g.globalAlpha = 0.5 * Math.sin(u * Math.PI);
    g.translate(x + Math.sin(k * 2.3 + t * 0.0008) * 26 * (0.5 + u), LAVA_Y + 30 - u * 100);
    const s = 0.5 + u * 0.7;
    g.scale(s * 1.3, s);
    stamp(g, mistPuff());
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- The way in ----------

// The rig's far ledge, in this world.
const CLIFF_AT = { x: CLIFF.x + DX, y: CLIFF.y + DY, w: CLIFF.w };
// A ledge of the mountain's rock: worn top, broken underside.
function ledge(g, pl, seed) {
  const { x, y, w } = pl;
  const r = seeded(seed);
  const under = [];
  const parts = Math.max(5, Math.round(w / 16));
  for (let i = 0; i <= parts; i++) under.push([x + (w * i) / parts, y + 18 + r() * 22 + Math.sin((i / parts) * Math.PI) * 26]);
  const shape = () => {
    g.moveTo(x - 2, y);
    g.lineTo(x + w + 2, y);
    for (let i = parts; i >= 0; i--) g.lineTo(under[i][0], under[i][1]);
    g.closePath();
  };
  outlined(g, vfade(g, y, y + 70, '#b9aa8e', '#6a6560', '#2a3038', '#141920'), shape, 2);
  g.fillStyle = 'rgba(255,240,206,.55)';
  g.fillRect(x, y - 0.4, w, 1.6);
  g.fillStyle = '#5d6b55';
  for (let i = 0; i < w / 22; i++) {
    const tx = x + 6 + r() * (w - 12);
    g.beginPath();
    g.moveTo(tx - 3, y + 1);
    g.lineTo(tx, y - 3 - r() * 2);
    g.lineTo(tx + 3, y + 1);
    g.fill();
  }
}
// Their rope bridge over the last gap, cut: one end hangs off each side. You leap it.
function cutBridge(g) {
  const a = { x: LAST.x + LAST.w - 4, y: LAST.y + 3 };
  const b = { x: HEAD.x + 4, y: HEAD.y + 3 };
  for (const [p, s] of [[a, 1], [b, -1]]) {
    for (const k of [0, 5]) {
      g.strokeStyle = INK;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(p.x, p.y + k);
      g.quadraticCurveTo(p.x + s * 10, p.y + 40, p.x + s * 4, p.y + 86 + k * 2);
      g.stroke();
      g.strokeStyle = '#a08a66';
      g.lineWidth = 2;
      g.stroke();
    }
    for (let i = 1; i < 5; i++) {
      const yy = p.y + i * 17;
      g.save();
      g.translate(p.x + s * (5 + Math.sin(i) * 2), yy);
      g.rotate(s * (0.15 + i * 0.05));
      outlined(g, i % 2 ? '#6e5236' : '#a3835c', () => g.rect(-9, -2, 18, 5), 1.1);
      g.restore();
    }
    outlined(g, '#3a2a1a', () => g.rect(p.x - 3, p.y - 22, 6, 24), 1.2);
  }
}
// A stone post at the gap with their crest cut in it: their ground starts here.
function marker(g, x, foot) {
  const stone = hfade(g, x - 10, x + 10, '#3a3e44', '#8a8780', '#2a2e34');
  outlined(g, stone, () => {
    g.moveTo(x - 9, foot);
    g.lineTo(x - 8, foot - 50);
    g.lineTo(x, foot - 58);
    g.lineTo(x + 8, foot - 50);
    g.lineTo(x + 9, foot);
    g.closePath();
  }, 1.6);
  clanCrest(g, x, foot - 36, 6, 'rgba(18,14,10,.75)', '#6a6862');
}
function walk(g) {
  for (const [i, pl] of FLIGHTS.entries()) ledge(g, pl, 811 + i * 37);
  smallTorii(g, FLIGHTS[0].x + 100, FLIGHTS[0].y);
  stoneLantern(g, FLIGHTS[1].x + 16, FLIGHTS[1].y);
  stoneLantern(g, FLIGHTS[1].x + FLIGHTS[1].w - 16, FLIGHTS[1].y);
  KIT.bentPine(g, FLIGHTS[2].x + FLIGHTS[2].w - 16, FLIGHTS[2].y + 1, 34, '#0d141c');
  marker(g, LAST.x + 30, LAST.y);
  cutBridge(g);
}
function stoneLantern(g, x, foot, s = 1) {
  g.save();
  g.translate(x, foot);
  g.scale(s, s);
  const stone = hfade(g, -14, 14, '#3a3e44', '#8a8780', '#2a2e34');
  outlined(g, stone, () => g.rect(-10, -7, 20, 7), 1.4);
  outlined(g, stone, () => g.rect(-4, -26, 8, 19), 1.4);
  outlined(g, stone, () => g.rect(-9, -31, 18, 5), 1.4);
  outlined(g, stone, () => g.rect(-7, -44, 14, 13), 1.4);
  outlined(g, stone, () => {
    g.moveTo(-15, -44);
    g.quadraticCurveTo(-7, -49, 0, -55);
    g.quadraticCurveTo(7, -49, 15, -44);
    g.closePath();
  }, 1.4);
  outlined(g, stone, () => g.arc(0, -58, 3, 0, Math.PI * 2), 1.2);
  // The window, lit: its glow is the live layer's.
  g.fillStyle = '#ffd890';
  g.fillRect(-4, -41, 8, 7);
  g.restore();
}
function smallTorii(g, x, foot) {
  const half = 30;
  for (const s of [-1, 1]) outlined(g, hfade(g, x + s * half - 4, x + s * half + 4, LAC[2], LAC[0], LAC[1]), () => g.rect(x + s * half - 4, foot - 96, 8, 96), 1.4);
  outlined(g, LAC[1], () => g.rect(x - half - 8, foot - 78, half * 2 + 16, 6), 1.2);
  outlined(g, DARK[1], () => {
    g.moveTo(x - half - 16, foot - 104);
    g.quadraticCurveTo(x, foot - 98, x + half + 16, foot - 104);
    g.lineTo(x + half + 12, foot - 96);
    g.lineTo(x - half - 12, foot - 96);
    g.closePath();
  }, 1.4);
}

// ---------- The hall on its stage ----------

// The stage: the veranda's deck on timber posts. The ones over the stair head stand on its rock; the ones over the cleft run down
// into the cloud, braced.
function stage(g) {
  const deckY = VERANDA.y;
  const { x, w } = VERANDA;
  const posts = [x + 2, x + 40, x + 78, x + 116, x + w - 10];
  const onRock = (px) => px > HEAD.x + 4 && px + 9 < HEAD.x + HEAD.w - 4;
  for (const px of posts) outlined(g, hfade(g, px, px + 9, DARK[2], DARK[0], DARK[1]), () => g.rect(px, deckY + 8, 9, (onRock(px) ? HEAD.y : 700) - deckY - 8), 1.4);
  outlined(g, vfade(g, deckY + 40, deckY + 47, DARK[0], DARK[2]), () => g.rect(x - 2, deckY + 40, w + 4, 7), 1.2);
  const deep = posts.filter((px) => !onRock(px));
  if (deep.length > 1) {
    const [a, b] = [deep[0], deep[deep.length - 1]];
    for (const ty of [deckY + 140, deckY + 230]) outlined(g, vfade(g, ty, ty + 7, DARK[0], DARK[2]), () => g.rect(a - 3, ty, b - a + 15, 7), 1.2);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(a + 4, deckY + 147);
    g.lineTo(b + 4, deckY + 230);
    g.stroke();
    g.strokeStyle = DARK[1];
    g.lineWidth = 3;
    g.stroke();
  }
  // The deck, its board ends and its gilded edge: the veranda you stand on.
  outlined(g, vfade(g, deckY - 1, deckY + 10, '#a08060', '#6a4c34', '#3a2818'), () => g.rect(x, deckY - 1, w, 11), 1.6);
  g.fillStyle = 'rgba(255,236,196,.6)';
  g.fillRect(x + 2, deckY - 0.5, w - 4, 1.4);
  outlined(g, vfade(g, deckY + 9, deckY + 13, GILT[0], GILT[2]), () => g.rect(x - 2, deckY + 9, w + 4, 3), 1);
  g.strokeStyle = 'rgba(30,20,10,.5)';
  g.lineWidth = 1;
  g.beginPath();
  for (let sx = x + 16; sx < x + w - 4; sx += 16) {
    g.moveTo(sx, deckY);
    g.lineTo(sx, deckY + 8);
  }
  g.stroke();
}

// The panels of the hall's front: [left, right]. The middle one is the door, hung with their crest.
const HALL = { l: 86, r: 226, eave: 258, ridge: RIDGE.y };
export const PANELS = [[HALL.l + 6, 128], [130, 182], [184, HALL.r - 6]];
function hall(g) {
  const { l, r, eave } = HALL;
  const foot = VERANDA.y;
  // The back wall in shade, then the pillars and the shoji between them.
  outlined(g, vfade(g, eave, foot, '#2a1c14', '#160e09'), () => g.rect(l, eave, r - l, foot - eave), 1.6);
  PANELS.forEach(([a, b], i) => {
    const top = eave + 18;
    if (i === 1) {
      // The doorway: dark inside, a curtain with the crest.
      g.fillStyle = '#0c0705';
      g.fillRect(a, top, b - a, foot - top);
      outlined(g, vfade(g, top, top + 38, '#2a1610', '#1a0d08'), () => {
        g.moveTo(a + 1, top);
        g.lineTo(b - 1, top);
        g.lineTo(b - 1, top + 36);
        g.lineTo((a + b) / 2 + 2, top + 38);
        g.lineTo((a + b) / 2 + 2, top + 8);
        g.lineTo((a + b) / 2 - 2, top + 8);
        g.lineTo((a + b) / 2 - 2, top + 38);
        g.lineTo(a + 1, top + 36);
        g.closePath();
      }, 1.2);
      clanCrest(g, a + (b - a) * 0.27, top + 22, 7, GILT[0], '#1a0d08');
      clanCrest(g, a + (b - a) * 0.73, top + 22, 7, GILT[0], '#1a0d08');
      // The shrine's bell rope, red and cream twisted, from the eave.
      g.lineCap = 'round';
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo((a + b) / 2, eave + 4);
      g.lineTo((a + b) / 2, foot - 12);
      g.stroke();
      g.strokeStyle = '#9a3a2a';
      g.lineWidth = 4;
      g.stroke();
      g.strokeStyle = 'rgba(240,226,190,.8)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let y = eave + 8; y < foot - 14; y += 6) {
        g.moveTo((a + b) / 2 - 2, y);
        g.lineTo((a + b) / 2 + 2, y + 3);
      }
      g.stroke();
      g.lineCap = 'butt';
      outlined(g, vfade(g, eave + 4, eave + 20, GILT[0], GILT[2]), () => g.arc((a + b) / 2, eave + 12, 8, 0, Math.PI * 2), 1.4);
      return;
    }
    // Paper screens, lit warm from inside (their flicker is live), on a lattice.
    g.fillStyle = vfade(g, top, foot, '#f6d79a', '#e6b46e');
    g.fillRect(a, top, b - a, foot - top - 4);
    g.strokeStyle = 'rgba(58,32,16,.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = a + (b - a) / 4; x < b - 2; x += (b - a) / 4) {
      g.moveTo(x, top);
      g.lineTo(x, foot - 4);
    }
    for (let y = top + 12; y < foot - 6; y += 12) {
      g.moveTo(a, y);
      g.lineTo(b, y);
    }
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.strokeRect(a, top, b - a, foot - top - 4);
  });
  for (const px of [l, 128, 182, r - 8]) outlined(g, hfade(g, px, px + 8, LAC[2], LAC[0], LAC[1]), () => g.rect(px, eave, 8, foot - eave), 1.4);
  outlined(g, vfade(g, eave, eave + 18, DARK[0], DARK[2]), () => g.rect(l - 4, eave, r - l + 8, 18), 1.4);
  outlined(g, vfade(g, eave + 7, eave + 10, GILT[0], GILT[2]), () => g.rect(l - 4, eave + 7, r - l + 8, 3), 0.8);
}

// The roof: a great sweep of cypress shingle from the ridge out over the stage, the eaves turned up at the corners, crossed boards
// at both ends of the ridge, logs along it, and their crest on the gable.
function roof(g) {
  const { eave } = HALL;
  const ridge = RIDGE.y;
  const e0 = 14;
  const e1 = 274;
  const shape = () => {
    g.moveTo(e0 - 6, eave - 18);
    g.quadraticCurveTo(e0 + 30, eave - 2, e0 + 60, eave - 4);
    g.lineTo(e1 - 60, eave - 4);
    g.quadraticCurveTo(e1 - 30, eave - 2, e1 + 6, eave - 18);
    g.lineTo(e1 - 18, eave - 26);
    g.quadraticCurveTo(RIDGE.x + RIDGE.w + 10, ridge + 30, RIDGE.x + RIDGE.w, ridge + 6);
    g.lineTo(RIDGE.x, ridge + 6);
    g.quadraticCurveTo(RIDGE.x - 10, ridge + 30, e0 + 18, eave - 26);
    g.closePath();
  };
  outlined(g, vfade(g, ridge, eave, '#3a2c24', '#241a14', '#140e0a'), shape, 2);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  g.strokeStyle = 'rgba(4,2,0,.5)';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = ridge + 12; y < eave; y += 5) {
    g.moveTo(e0 - 10, y);
    g.lineTo(e1 + 10, y);
  }
  g.stroke();
  // Moonlight on the left of the slope, the dawn on the right.
  g.fillStyle = hfade(g, e0, e1, 'rgba(200,206,226,.16)', 'rgba(200,206,226,0)', 'rgba(255,170,110,0)', 'rgba(255,170,110,.2)');
  g.fillRect(e0 - 10, ridge, e1 - e0 + 20, eave - ridge);
  g.restore();
  // The eave's thick edge and the rafter ends under it.
  outlined(g, vfade(g, eave - 8, eave, '#4a3a2e', '#20160f'), () => {
    g.moveTo(e0 - 6, eave - 18);
    g.quadraticCurveTo(e0 + 30, eave - 2, e0 + 60, eave - 4);
    g.lineTo(e1 - 60, eave - 4);
    g.quadraticCurveTo(e1 - 30, eave - 2, e1 + 6, eave - 18);
    g.lineTo(e1 + 4, eave - 12);
    g.quadraticCurveTo(e1 - 30, eave + 4, e1 - 60, eave + 3);
    g.lineTo(e0 + 60, eave + 3);
    g.quadraticCurveTo(e0 + 30, eave + 4, e0 - 4, eave - 12);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#d8c49a';
  for (let x = e0 + 64; x < e1 - 60; x += 9) g.fillRect(x, eave + 4, 4, 3);
  // The gable under the ridge, with the crest in gold.
  outlined(g, vfade(g, ridge + 6, ridge + 46, '#2c1e16', '#170e09'), () => {
    g.moveTo(145 - 46, ridge + 44);
    g.lineTo(145, ridge + 10);
    g.lineTo(145 + 46, ridge + 44);
    g.closePath();
  }, 1.4);
  g.strokeStyle = GILT[1];
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(145 - 40, ridge + 42);
  g.lineTo(145, ridge + 14);
  g.lineTo(145 + 40, ridge + 42);
  g.stroke();
  clanCrest(g, 145, ridge + 32, 9, GILT[0], '#170e09');
  // The ridge: a gilded cap you can stand on, logs across it, crossed boards at its ends.
  for (const x of [RIDGE.x + 34, RIDGE.x + 68, RIDGE.x + 102, RIDGE.x + 136]) outlined(g, vfade(g, ridge - 7, ridge, '#6a4e36', '#2e2016'), () => g.roundRect(x - 6, ridge - 7, 12, 8, 3), 1.2);
  outlined(g, vfade(g, ridge - 1, ridge + 8, GILT[0], GILT[1], GILT[2]), () => g.rect(RIDGE.x - 2, ridge - 1, RIDGE.w + 4, 8), 1.6);
  g.fillStyle = 'rgba(255,246,214,.75)';
  g.fillRect(RIDGE.x, ridge - 0.5, RIDGE.w, 1.4);
  for (const [x, s] of [[RIDGE.x + 6, -1], [RIDGE.x + RIDGE.w - 6, 1]]) {
    g.lineCap = 'round';
    for (const k of [-1, 1]) {
      g.strokeStyle = INK;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x - k * 8, ridge + 2);
      g.lineTo(x + k * 12 + s * 4, ridge - 34);
      g.stroke();
      g.strokeStyle = DARK[0];
      g.lineWidth = 4.4;
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  // Wind bells under the corners.
  for (const x of [e0 + 22, e1 - 22]) {
    g.strokeStyle = 'rgba(30,20,12,.9)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, eave - 14);
    g.lineTo(x, eave + 2);
    g.stroke();
    outlined(g, vfade(g, eave, eave + 8, GILT[0], GILT[2]), () => {
      g.moveTo(x - 5, eave + 9);
      g.quadraticCurveTo(x - 5, eave + 1, x, eave + 1);
      g.quadraticCurveTo(x + 5, eave + 1, x + 5, eave + 9);
      g.closePath();
    }, 1);
  }
}

// ---------- The cherry ----------

// Each limb is a platform's own top: flat over its width, thickening into the trunk. [platform, where it joins the trunk, how thick there].
const LIMBS = [
  [LIMB_L, { x: 452, y: 300 }, 22],
  [LIMB_LOW, { x: 494, y: 372 }, 20],
  [LIMB_HIGH, { x: 492, y: 252 }, 20],
];
function bark(g, x0, y0, x1, y1) {
  return vfade(g, y0, y1, '#4a3428', '#2a1c14', '#120c08');
}
function limb(g, pl, join, thick) {
  const { x, y, w } = pl;
  const toLeft = join.x < x;
  const tip = toLeft ? x + w : x;
  const root = toLeft ? x : x + w;
  outlined(g, bark(g, 0, y - 2, 0, y + thick + 30), () => {
    g.moveTo(tip, y);
    g.lineTo(root, y);
    g.quadraticCurveTo(lerp(root, join.x, 0.5), y, join.x, join.y - thick * 0.6);
    g.lineTo(join.x, join.y + thick * 0.6);
    g.quadraticCurveTo(lerp(root, join.x, 0.4), y + thick * 0.9, root, y + thick * 0.8);
    g.quadraticCurveTo(lerp(root, tip, 0.5), y + thick * 0.5, tip, y + 7);
    g.closePath();
  }, 1.8);
  // A thin twig carrying on past the end, curling up so it never reads as more floor.
  const out = toLeft ? 1 : -1;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(tip, y + 3);
  g.quadraticCurveTo(tip + out * 18, y + 2, tip + out * 26, y - 24);
  g.stroke();
  g.strokeStyle = '#2a1c14';
  g.lineWidth = 2.2;
  g.stroke();
  g.lineCap = 'butt';
  // The worn top you stand on.
  g.fillStyle = 'rgba(232,206,170,.62)';
  g.fillRect(x + 1, y - 0.4, w - 2, 1.6);
  g.strokeStyle = 'rgba(8,4,2,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = x + 12; k < x + w - 6; k += 17) {
    g.moveTo(k, y + 4);
    g.lineTo(k + 8, y + 7);
  }
  g.stroke();
}
// The trunk (Adrian, Nov 15: no crown, a smoother trunk): one tapering shape from flared roots, a gentle S up past the limbs, then a fork
// into two boughs that run up into the blossom. Bark is long soft furrows inside it, the dawn on its right side; a straw rope round it.
function trunkPath(g, foot) {
  const T = TRUNK;
  g.moveTo(T - 72, foot);
  g.quadraticCurveTo(T - 30, foot - 6, T - 27, foot - 40);
  g.bezierCurveTo(T - 24, foot - 90, T - 20, foot - 140, T - 19, foot - 190);
  g.bezierCurveTo(T - 18, foot - 240, T - 30, foot - 280, T - 60, foot - 318);
  g.quadraticCurveTo(T - 70, foot - 330, T - 56, foot - 330);
  g.bezierCurveTo(T - 40, foot - 312, T - 14, foot - 272, T + 2, foot - 250);
  g.bezierCurveTo(T + 18, foot - 276, T + 44, foot - 312, T + 64, foot - 332);
  g.quadraticCurveTo(T + 80, foot - 334, T + 72, foot - 318);
  g.bezierCurveTo(T + 46, foot - 290, T + 26, foot - 250, T + 24, foot - 200);
  g.bezierCurveTo(T + 22, foot - 150, T + 26, foot - 90, T + 28, foot - 40);
  g.quadraticCurveTo(T + 34, foot - 6, T + 78, foot);
  g.closePath();
}
function trunk(g) {
  const foot = COURT.y;
  const T = TRUNK;
  // Roots first, so the trunk's foot sits over them: long, rounded, running out over the stones.
  for (const [s, len] of [[-1, 70], [-1, 44], [1, 76], [1, 50]]) {
    outlined(g, hfade(g, T - 80, T + 80, '#1a120c', '#3a2a20', '#2a1c14'), () => {
      g.moveTo(T + s * 18, foot - 18);
      g.bezierCurveTo(T + s * len * 0.45, foot - 15, T + s * len * 0.75, foot - 5, T + s * len, foot);
      g.lineTo(T + s * 18, foot);
      g.closePath();
    }, 1.4);
  }
  outlined(g, hfade(g, T - 64, T + 64, '#120c08', '#33241a', '#4e3a2c', '#5e4634', '#24180f'), () => trunkPath(g, foot), 2.2);
  g.save();
  g.beginPath();
  trunkPath(g, foot);
  g.clip();
  // Long soft furrows, following the grain up into each bough.
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(8,4,2,.5)';
  g.lineWidth = 1.3;
  g.beginPath();
  for (const k of [-14, -5, 4, 13]) {
    g.moveTo(T + k * 1.6, foot - 6);
    g.bezierCurveTo(T + k * 1.1, foot - 110, T + k, foot - 200, T + k * 0.5 + (k < 0 ? -30 : 30), foot - 320);
  }
  for (const [x0, y0, x1, y1] of [[-22, -60, -16, -130], [16, -80, 20, -150], [-8, -150, -14, -220], [10, -170, 18, -240]]) {
    g.moveTo(T + x0, foot + y0);
    g.quadraticCurveTo(T + (x0 + x1) / 2 + 3, foot + (y0 + y1) / 2, T + x1, foot + y1);
  }
  g.stroke();
  // The dawn along its right side, and a softer lift on the left bough.
  g.strokeStyle = 'rgba(255,186,128,.16)';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(T + 26, foot - 20);
  g.bezierCurveTo(T + 22, foot - 120, T + 20, foot - 220, T + 60, foot - 322);
  g.stroke();
  g.strokeStyle = 'rgba(255,214,170,.22)';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(255,214,170,.1)';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(T - 20, foot - 230);
  g.bezierCurveTo(T - 26, foot - 270, T - 40, foot - 300, T - 56, foot - 318);
  g.stroke();
  // Two old knots.
  for (const [x, y, rx, ry] of [[-6, -120, 4.4, 6.4], [12, -205, 3.4, 5]]) {
    g.fillStyle = 'rgba(8,4,2,.55)';
    g.beginPath();
    g.ellipse(T + x, foot + y, rx, ry, 0.1, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,200,150,.18)';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(T + x + 0.6, foot + y - 0.6, rx + 1.6, ry + 1.8, 0.1, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.restore();
  // The rope: thick twisted straw, with zigzag papers hanging from it. The tree is the shrine's own.
  const ry = foot - 60;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(T - 30, ry - 4);
  g.quadraticCurveTo(T, ry + 8, T + 31, ry - 4);
  g.stroke();
  g.strokeStyle = '#cdb67e';
  g.lineWidth = 7.6;
  g.stroke();
  g.strokeStyle = 'rgba(90,70,30,.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = T - 26; x < T + 28; x += 6) {
    const yy = ry - 4 + 12 * (1 - ((x - T) / 31) ** 2) * 0.5;
    g.moveTo(x - 2, yy - 3);
    g.lineTo(x + 3, yy + 3);
  }
  g.stroke();
  g.lineCap = 'butt';
  for (const x of [T - 16, T + 2, T + 19]) {
    const top = ry + 4;
    outlined(g, '#f2ecdc', () => {
      g.moveTo(x - 3, top);
      g.lineTo(x + 3, top);
      g.lineTo(x + 3, top + 6);
      g.lineTo(x + 7, top + 6);
      g.lineTo(x + 7, top + 13);
      g.lineTo(x + 1, top + 13);
      g.lineTo(x + 1, top + 20);
      g.lineTo(x - 5, top + 20);
      g.lineTo(x - 5, top + 13);
      g.lineTo(x - 1, top + 13);
      g.lineTo(x - 1, top + 6);
      g.lineTo(x - 3, top + 6);
      g.closePath();
    }, 0.9);
  }
}
// One clump of blossom: a soft mass with lit flowers on its top, catching the dawn on the right and the moon on the left.
function clump(g, r, x, y, s, depth) {
  const [lit, mid, deep, shade] = BLOSSOM;
  g.fillStyle = depth ? shade : deep;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    g.moveTo(x + Math.cos(a) * s * 0.5 + s * 0.55, y + Math.sin(a) * s * 0.4);
    g.arc(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.4, s * 0.55, 0, Math.PI * 2);
  }
  g.fill();
  g.fillStyle = depth ? deep : mid;
  for (let k = 0; k < 8; k++) {
    g.beginPath();
    g.arc(x + (r() - 0.5) * s * 1.3, y - s * 0.15 + (r() - 0.6) * s * 0.7, s * (0.22 + r() * 0.18), 0, Math.PI * 2);
    g.fill();
  }
  for (let k = 0; k < (depth ? 6 : 16); k++) {
    const fx = x + (r() - 0.5) * s * 1.4;
    const fy = y - s * 0.3 + (r() - 0.8) * s * 0.5;
    const warm = clamp01((fx - 300) / 400);
    g.fillStyle = depth ? 'rgba(232,176,192,.5)' : warm > 0.5 ? '#ffe2d6' : lit;
    g.beginPath();
    g.arc(fx, fy, 1.6 + r() * 2.4, 0, Math.PI * 2);
    g.fill();
  }
}
// Clumps kept clear of every limb's top, so you always see where you can stand.
const CANOPY_BACK = [[300, 210, 46], [360, 170, 52], [430, 80, 60], [520, 70, 58], [600, 120, 54], [660, 160, 46], [700, 230, 40], [250, 250, 34], [470, 40, 50], [380, 60, 44], [580, 50, 40], [690, 300, 30], [330, 120, 38], [640, 250, 36]];
const CANOPY_MID = [[408, 96, 30], [538, 90, 32], [472, 120, 26], [322, 312, 28], [410, 300, 26], [610, 380, 26], [660, 372, 22], [570, 228, 30], [650, 226, 28], [420, 156, 30], [530, 160, 30], [360, 236, 30], [600, 300, 26], [700, 186, 30], [270, 296, 20]];
function canopy(g, list, depth) {
  const r = seeded(depth ? 9011 : 9029);
  for (const [x, y, s] of list) clump(g, r, x, y, s, depth);
}
// Two little wooden plaques on one red thread, hung side by side from the left limb.
function plaques(g) {
  const y0 = LIMB_L.y + 8;
  const at = [LIMB_L.x + 46, LIMB_L.x + 64];
  g.strokeStyle = '#b8402e';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(at[0], y0);
  g.lineTo(at[0], y0 + 18);
  g.moveTo(at[1], y0);
  g.lineTo(at[1], y0 + 18);
  g.moveTo(at[0], y0 + 26);
  g.quadraticCurveTo((at[0] + at[1]) / 2, y0 + 32, at[1], y0 + 26);
  g.stroke();
  for (const x of at) {
    outlined(g, vfade(g, y0 + 18, y0 + 30, '#d8b888', '#a07c52'), () => {
      g.moveTo(x - 6, y0 + 21);
      g.lineTo(x, y0 + 17);
      g.lineTo(x + 6, y0 + 21);
      g.lineTo(x + 6, y0 + 30);
      g.lineTo(x - 6, y0 + 30);
      g.closePath();
    }, 1);
  }
}
function fallenPetals(g) {
  const r = seeded(4021);
  for (const pl of [COURT, HEAD, BRINK, VERANDA, LIMB_L, LIMB_LOW, LIMB_HIGH]) {
    const n = pl === COURT ? 60 : 10;
    for (let i = 0; i < n; i++) {
      const near = pl === COURT ? TRUNK + (r() - 0.5) * (r() * 380) : pl.x + r() * pl.w;
      if (near < pl.x + 2 || near > pl.x + pl.w - 2) continue;
      g.fillStyle = r() < 0.5 ? BLOSSOM[0] : BLOSSOM[1];
      g.fillRect(near, pl.y - 1 + r() * 2, 2 + r() * 2, 1.2);
    }
  }
}

// ---------- The court, the stair head, the brink ----------

// Flagstones with a lit edge: the court, the stair head and the brink are one rock.
function paving(g, pl) {
  const { x, y, w } = pl;
  outlined(g, vfade(g, y - 1, y + 9, '#a49e90', '#6a6660', '#34363a'), () => g.rect(x, y - 1, w, 9), 1.6);
  g.strokeStyle = 'rgba(10,10,12,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (let sx = x + 22; sx < x + w - 4; sx += 22 + ((sx * 7) % 13)) {
    g.moveTo(sx, y);
    g.lineTo(sx, y + 8);
  }
  g.stroke();
  g.fillStyle = 'rgba(255,240,214,.62)';
  g.fillRect(x + 1, y - 0.5, w - 2, 1.5);
}
// A stone guardian at the stair head; the pair face each other, one mouth open, one shut.
function guardian(g, x, foot, f, open) {
  g.save();
  g.translate(x, foot);
  g.scale(f, 1);
  const stone = hfade(g, -16, 16, '#3a3c40', '#8a877e', '#2c2e32');
  outlined(g, stone, () => g.rect(-14, -10, 28, 10), 1.4);
  outlined(g, stone, () => {
    g.moveTo(-12, -10);
    g.quadraticCurveTo(-14, -30, -4, -36);
    g.quadraticCurveTo(4, -48, 12, -42);
    g.quadraticCurveTo(16, -34, 12, -28);
    g.lineTo(10, -10);
    g.closePath();
  }, 1.4);
  // The mane in curls, the eye, the mouth.
  g.strokeStyle = 'rgba(20,20,22,.6)';
  g.lineWidth = 1;
  for (const [cx, cy] of [[-4, -34], [-8, -26], [-4, -20]]) {
    g.beginPath();
    g.arc(cx, cy, 3, 0, Math.PI * 1.5);
    g.stroke();
  }
  g.fillStyle = '#121214';
  g.fillRect(6, -40, 3, 2.4);
  g.fillRect(8, open ? -33 : -32, 6, open ? 3 : 1.2);
  g.restore();
}
function brinkPine(g) {
  const x = BRINK.x + BRINK.w - 6;
  const y = BRINK.y;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(x, y + 2);
  g.quadraticCurveTo(x + 16, y - 20, x + 52, y - 34);
  g.stroke();
  g.strokeStyle = '#2a1f18';
  g.lineWidth = 5;
  g.stroke();
  g.lineCap = 'butt';
  for (const [px, py, w] of [[x + 54, y - 40, 26], [x + 30, y - 32, 18], [x + 66, y - 30, 16]]) {
    outlined(g, '#16221c', () => g.ellipse(px, py, w, 6, -0.1, 0, Math.PI * 2), 1.4);
    g.fillStyle = 'rgba(255,190,130,.4)';
    g.beginPath();
    g.ellipse(px + 3, py - 3, w * 0.8, 2.2, -0.1, 0, Math.PI * 2);
    g.fill();
  }
}

// ---------- The torii on the brink ----------

const POSTS = [NUKI.x + 10, NUKI.x + NUKI.w - 24];
function torii(g) {
  const foot = BRINK.y;
  const top = KASAGI.y + 20;
  for (const px of POSTS) {
    outlined(g, hfade(g, px, px + 14, LAC[2], LAC[0], LAC[1], LAC[2]), () => g.rect(px, top, 14, foot - top), 1.8);
    outlined(g, vfade(g, foot - 22, foot, '#1a1412', '#0a0806'), () => g.rect(px - 2, foot - 22, 18, 22), 1.4);
    g.fillStyle = 'rgba(255,190,130,.22)';
    g.fillRect(px + 10, top + 2, 2, foot - top - 24);
  }
  // The tie beam through both posts, ends showing: you can stand on it.
  outlined(g, vfade(g, NUKI.y - 1, NUKI.y + 10, LAC[0], LAC[1], LAC[2]), () => g.rect(NUKI.x - 4, NUKI.y - 1, NUKI.w + 8, 11), 1.6);
  g.fillStyle = 'rgba(255,214,170,.55)';
  g.fillRect(NUKI.x - 2, NUKI.y - 0.5, NUKI.w + 4, 1.4);
  // The plaque between the beams, with the crest.
  const cx = (POSTS[0] + POSTS[1] + 14) / 2;
  outlined(g, LAC[1], () => g.rect(cx - 4, top - 6, 8, NUKI.y - top + 6), 1.2);
  outlined(g, '#120b07', () => g.rect(cx - 13, top + 6, 26, 32), 1.4);
  outlined(g, GILT[1], () => g.rect(cx - 10, top + 9, 20, 26), 1);
  outlined(g, '#120b07', () => g.rect(cx - 8, top + 11, 16, 22), 0.8);
  clanCrest(g, cx, top + 22, 6.4, GILT[0], '#120b07');
  // The red band under the top beam, then the top beam itself, black, its ends sweeping up.
  outlined(g, vfade(g, KASAGI.y + 12, KASAGI.y + 21, LAC[0], LAC[2]), () => g.rect(KASAGI.x + 6, KASAGI.y + 12, KASAGI.w - 12, 9), 1.4);
  outlined(g, vfade(g, KASAGI.y - 2, KASAGI.y + 13, '#3a302c', '#16110e', '#080605'), () => {
    g.moveTo(KASAGI.x - 12, KASAGI.y - 12);
    g.quadraticCurveTo(KASAGI.x + 6, KASAGI.y - 1, KASAGI.x + 24, KASAGI.y);
    g.lineTo(KASAGI.x + KASAGI.w - 24, KASAGI.y);
    g.quadraticCurveTo(KASAGI.x + KASAGI.w - 6, KASAGI.y - 1, KASAGI.x + KASAGI.w + 12, KASAGI.y - 12);
    g.lineTo(KASAGI.x + KASAGI.w + 8, KASAGI.y + 4);
    g.quadraticCurveTo(KASAGI.x + KASAGI.w - 8, KASAGI.y + 12, KASAGI.x + KASAGI.w - 26, KASAGI.y + 13);
    g.lineTo(KASAGI.x + 26, KASAGI.y + 13);
    g.quadraticCurveTo(KASAGI.x + 8, KASAGI.y + 12, KASAGI.x - 8, KASAGI.y + 4);
    g.closePath();
  }, 1.8);
  g.fillStyle = 'rgba(255,214,170,.6)';
  g.fillRect(KASAGI.x + 2, KASAGI.y - 0.5, KASAGI.w - 4, 1.4);
}

// ---------- The whole still picture ----------

// Everything at its fixed place; `left`..`tall` only say what the canvas can see.
function paintVow(g, left, top, wide, tall) {
  sky(g, left, top, wide, tall);
  sun(g);
  farSea(g);
  // The back of the cherry's canopy, behind the hall's roof line and the mountain.
  massif(g);
  walk(g);
  stage(g);
  canopy(g, CANOPY_BACK, true);
  hall(g);
  roof(g);
  for (const pl of [COURT, HEAD, BRINK]) paving(g, pl);
  guardian(g, HEAD.x + 20, HEAD.y, 1, true);
  guardian(g, HEAD.x + HEAD.w - 20, HEAD.y, -1, false);
  stoneLantern(g, COURT.x + 24, COURT.y);
  stoneLantern(g, COURT.x + COURT.w - 24, COURT.y);
  trunk(g);
  for (const [pl, join, thick] of LIMBS) limb(g, pl, join, thick);
  canopy(g, CANOPY_MID, false);
  sunThrough(g);
  plaques(g);
  torii(g);
  brinkPine(g);
  fallenPetals(g);
}

export function bakeVow(g, view, r, left, top, wide, tall) {
  paintVow(g, left, top, wide, tall);
}

// ---------- The climb's picture ----------

// The whole way in as one canvas: the rig's own picture where its fight was (so the area opens exactly where Area 19 ended), clipped
// to the left of the gorge wall, and this world everywhere else. rigPic is bakeArena's picture of the rig for the same view.
// Same sharpness as the arena's, so nothing changes when the camera hands over.
export function bakeClimb(view, q, rigPic) {
  const qq = q;
  const box = { l: DX + view.l - SHAKE, t: view.t - SHAKE, r: view.l + view.w + SHAKE, b: DY + view.t + view.h + SHAKE };
  const c = document.createElement('canvas');
  c.width = Math.round((box.r - box.l) * qq);
  c.height = Math.round((box.b - box.t) * qq);
  const g = c.getContext('2d', { alpha: false });
  g.scale(qq, qq);
  g.translate(-box.l, -box.t);
  paintVow(g, box.l, box.t, box.r - box.l, box.b - box.t);
  const rig = { l: DX + view.l - SHAKE, t: DY + view.t - SHAKE, w: view.w + SHAKE * 2, h: view.h + SHAKE * 2 };
  g.save();
  g.beginPath();
  g.rect(rig.l, rig.t, rig.w, rig.h);
  massifPath(g);
  g.clip('evenodd');
  g.drawImage(rigPic, rig.l, rig.t, rig.w, rig.h);
  g.restore();
  c.box = box;
  return c;
}
export function drawClimb(g, pic) {
  const { box } = pic;
  g.drawImage(pic, box.l, box.t, box.r - box.l, box.b - box.t);
}

// ---------- The live layer ----------

// How far the hall has burned: 0 untouched, 3 all of it. The fight sets it from their hearts; Practice can ask with &burn=N.
let burn = (() => {
  try {
    return Math.max(0, Math.min(3, Number(new URLSearchParams(location.search).get('burn')) || 0));
  } catch {
    return 0;
  }
})();
let shown = burn;
// Area 20's entrance lights the hall before the fight (tea.js: Mae shoots the lantern on its eave), so the fight's own burn never goes under that.
let lit = 0;
export const setVowBurn = (n) => (burn = Math.max(n, lit));
// 0 puts the fire out at once (a new attempt starts on an unburned hall); more starts it, and it grows in from there.
export function lightVow(n) {
  lit = n;
  burn = n ? Math.max(burn, n) : 0;
  if (!n) shown = 0;
}
// Hearts they've lost together (of 8) to how far it's burned. Mine.
export const burnOf = (lost) => (lost >= 6 ? 3 : lost >= 4 ? 2 : lost >= 2 ? 1 : 0);

const glowSprite = (rad, rgb) =>
  sprite(`vow-glow${rad}${rgb}`, [-rad, -rad, rad * 2, rad * 2], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    f.addColorStop(0, `rgba(${rgb},.55)`);
    f.addColorStop(0.4, `rgba(${rgb},.18)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-rad, -rad, rad * 2, rad * 2);
  });
// A paper lantern on a cord: its top is the hang point.
const lanternSprite = () =>
  sprite('vow-lantern', [-10, -2, 20, 34], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 6);
    g.stroke();
    outlined(g, DARK[1], () => g.rect(-5, 5, 10, 3), 1);
    outlined(g, vfade(g, 8, 28, '#ffe6b0', '#f2b866', '#d88a3e'), () => g.ellipse(0, 18, 8, 10, 0, 0, Math.PI * 2), 1.4);
    g.strokeStyle = 'rgba(120,60,20,.6)';
    g.lineWidth = 0.8;
    for (const y of [12, 18, 24]) {
      g.beginPath();
      g.ellipse(0, y, 7.6 * Math.sin(Math.acos((y - 18) / 10)), 1.4, 0, 0, Math.PI);
      g.stroke();
    }
    outlined(g, DARK[1], () => g.rect(-4, 27, 8, 3), 1);
  });
// Flames: six frames of one tongue, cream at the heart.
const FLAME_FRAMES = 6;
const flameSprite = (i) =>
  sprite(`vow-flame${i}`, [-16, -52, 32, 54], (g) => {
    const lean = Math.sin((i / FLAME_FRAMES) * Math.PI * 2) * 5;
    const tall = 40 + Math.cos((i / FLAME_FRAMES) * Math.PI * 2 + 1) * 6;
    for (const [w, h, c] of [[12, tall, '#c8401a'], [9, tall * 0.78, '#ff8a26'], [5, tall * 0.5, '#ffe0a0']]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-w, 0);
      g.quadraticCurveTo(-w * 1.1, -h * 0.45, lean, -h);
      g.quadraticCurveTo(w * 1.1, -h * 0.45, w, 0);
      g.quadraticCurveTo(0, w * 0.4, -w, 0);
      g.fill();
    }
  });
const smokeSprite = () =>
  sprite('vow-smoke', [-40, -40, 80, 80], (g) => {
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 40);
    f.addColorStop(0, 'rgba(34,30,34,.55)');
    f.addColorStop(0.6, 'rgba(34,30,34,.25)');
    f.addColorStop(1, 'rgba(34,30,34,0)');
    g.fillStyle = f;
    g.fillRect(-40, -40, 80, 80);
  });
// A burned-through screen: black paper, its torn edge still glowing.
const charSprite = (w, h, seed) =>
  sprite(`vow-char${w},${h},${seed}`, [-2, -2, w + 4, h + 4], (g) => {
    const r = seeded(seed);
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push([(w * i) / 10, h * (0.05 + r() * 0.25)]);
    g.fillStyle = '#120a06';
    g.beginPath();
    g.moveTo(0, h);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    g.strokeStyle = '#ff9a3a';
    g.lineWidth = 1.6;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  });

// Where things hang and burn. Lanterns: [hang x, hang y]. Fires: [x, foot, size, from what burn].
const LANTERNS = [[22, HALL.eave - 12], [266, HALL.eave - 12], [LIMB_L.x + 18, LIMB_L.y + 10], [LIMB_HIGH.x + LIMB_HIGH.w - 22, LIMB_HIGH.y + 10], [LIMB_LOW.x + LIMB_LOW.w - 18, LIMB_LOW.y + 9]];
const STONE_LIGHTS = [[COURT.x + 24, COURT.y - 38], [COURT.x + COURT.w - 24, COURT.y - 38], [FLIGHTS[1].x + 16, FLIGHTS[1].y - 38], [FLIGHTS[1].x + FLIGHTS[1].w - 16, FLIGHTS[1].y - 38]];
const FIRES = [
  [PANELS[0][0] + 12, VERANDA.y - 4, 0.8, 0.6],
  [32, HALL.eave - 12, 0.7, 0.8],
  [PANELS[0][1] - 10, VERANDA.y - 6, 1, 1.4],
  [PANELS[2][0] + 14, VERANDA.y - 4, 0.9, 1.7],
  [PANELS[2][1] - 8, VERANDA.y - 4, 1.1, 1.9],
  [70, HALL.eave - 30, 1, 2],
  [VERANDA.x - 30, VERANDA.y - 2, 0.8, 2.2],
  [210, HALL.eave - 26, 1.1, 2.4],
  [110, RIDGE.y + 24, 1.2, 2.6],
  [180, RIDGE.y + 22, 1.1, 2.7],
  [RIDGE.x + 2, RIDGE.y - 4, 0.9, 2.8],
  [RIDGE.x + RIDGE.w - 2, RIDGE.y - 4, 0.9, 2.9],
  [262, HALL.eave - 16, 1, 2.9],
];
const FLIES = Array.from({ length: 16 }, (_, i) => ({ x: 280 + ((i * 97) % 420), y: 200 + ((i * 61) % 200), d: i * 1.7 }));
const PETALS = Array.from({ length: 70 }, (_, i) => ({ x: 240 + ((i * 131) % 520), y: ((i * 83) % 560) - 20, v: 0.25 + ((i * 37) % 10) / 22, s: 1.4 + (i % 4) * 0.5, d: i * 0.9 }));
const EMBERS = Array.from({ length: 60 }, (_, i) => ({ x: 20 + ((i * 53) % 260), y: 250 + ((i * 71) % 100), v: 0.6 + ((i * 29) % 10) / 9, d: i * 1.3 }));
let lastT = 0;

// Behind everyone: lights, the fire, the petals.
export function drawVowLive(g, view, t, low) {
  const dt = Math.min(50, lastT ? t - lastT : 16);
  lastT = t;
  shown += (burn - shown) * Math.min(1, dt / 1400);
  const b = shown;
  falls(g, t, low);
  // The shoji glow, breathing; brighter and redder as the fire gets inside.
  PANELS.forEach(([a, z], i) => {
    if (i === 1) return;
    g.globalAlpha = 0.12 + Math.sin(t * 0.004 + i * 2) * 0.05 + Math.min(1, b) * 0.2;
    g.fillStyle = b > 0.5 ? '#ff8a3a' : '#ffd890';
    g.fillRect(a, HALL.eave + 18, z - a, VERANDA.y - HALL.eave - 22);
  });
  g.globalAlpha = 1;
  // Screens burned through, one after another.
  PANELS.forEach(([a, z], i) => {
    const at = i === 0 ? 1.2 : i === 2 ? 1.8 : 2.4;
    if (b < at) return;
    g.globalAlpha = clamp01((b - at) / 0.4);
    stamp(g, charSprite(Math.round(z - a), VERANDA.y - HALL.eave - 22, 300 + i * 17), a, HALL.eave + 18);
  });
  g.globalAlpha = 1;
  // Lantern light, a flicker each.
  // Their tea as the entrance left it (tea.js draws it itself while the film runs).
  if (teaLeft) drawTea(g, t, teaLeft);
  for (const [i, [x, y]] of STONE_LIGHTS.entries()) {
    g.globalAlpha = 0.7 + Math.sin(t * 0.006 + i * 1.7) * 0.15;
    stamp(g, glowSprite(26, '255,200,120'), x, y);
  }
  for (const [i, [x, y]] of LANTERNS.entries()) {
    // The two on the hall's eaves burn away when the roof goes.
    if (i < 2 && b > 2.2) continue;
    // The left one is the one Mae shoots to start it (tea.js): gone once the hall's lit.
    if (i === 0 && lit > 0) continue;
    const sway = Math.sin(t * 0.0016 + i * 1.9) * 0.08;
    g.globalAlpha = 0.8 + Math.sin(t * 0.007 + i) * 0.12;
    stamp(g, glowSprite(40, '255,190,110'), x + Math.sin(sway) * 18, y + 18);
    g.globalAlpha = 1;
    g.save();
    g.translate(x, y);
    g.rotate(sway);
    stamp(g, lanternSprite(), 0, 0);
    g.restore();
  }
  g.globalAlpha = 1;
  // Fireflies round the cherry while it's quiet.
  if (b < 1) {
    for (const f of low ? FLIES.slice(0, 6) : FLIES) {
      const x = f.x + Math.sin(t * 0.0007 + f.d) * 30;
      const y = f.y + Math.cos(t * 0.0009 + f.d * 1.3) * 18;
      g.globalAlpha = (0.4 + Math.sin(t * 0.004 + f.d * 3) * 0.4) * (1 - b);
      g.fillStyle = '#f6e9a0';
      g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
  }
  if (b > 0.05) fire(g, t, b, low);
  // Petals, always: drifting toward the dawn, faster and wilder in the fire's heat.
  const wind = 0.25 + b * 0.25;
  for (const p of low ? PETALS.slice(0, 26) : PETALS) {
    p.y += p.v * (dt / 16);
    p.x += (wind + Math.sin(t * 0.001 + p.d) * 0.35) * (dt / 16);
    if (p.y > 560 || p.x > view.l + view.w + 40) {
      p.y = 20 + ((p.d * 53) % 80);
      p.x = 260 + ((p.d * 97 + t * 0.01) % 460);
    }
    g.fillStyle = p.d % 3 < 1 ? BLOSSOM[1] : BLOSSOM[0];
    g.save();
    g.translate(p.x, p.y);
    g.rotate(t * 0.002 + p.d);
    g.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
    g.restore();
  }
}

// The hall burning: smoke first, then the flames take one place after another, embers going up, the sky going red behind it.
let redSky = null;
function fire(g, t, b, low) {
  if (!redSky) {
    redSky = g.createRadialGradient(140, 260, 30, 140, 260, 520);
    redSky.addColorStop(0, 'rgba(255,110,40,.45)');
    redSky.addColorStop(0.5, 'rgba(200,60,20,.14)');
    redSky.addColorStop(1, 'rgba(200,60,20,0)');
  }
  g.globalAlpha = clamp01(b / 3) * (0.85 + Math.sin(t * 0.005) * 0.15);
  g.fillStyle = redSky;
  g.fillRect(-380, -260, 1040, 820);
  // Smoke from the roof, rolling up and away to the right.
  const puffs = low ? 6 : 12;
  for (let i = 0; i < puffs * Math.min(1, b); i++) {
    const age = ((t * 0.00012 + i / puffs) % 1);
    const x = 120 + age * (260 + b * 120) + Math.sin(t * 0.0005 + i) * 20;
    const y = HALL.eave - 40 - age * 330;
    g.globalAlpha = (1 - age) * Math.min(1, b) * 0.9;
    g.save();
    g.translate(x, y);
    g.scale(0.7 + age * 2.4, 0.7 + age * 2);
    stamp(g, smokeSprite(), 0, 0);
    g.restore();
  }
  // The flames.
  for (const [i, [x, foot, size, from]] of FIRES.entries()) {
    if (b < from) continue;
    const grow = clamp01((b - from) / 0.5);
    const frame = Math.floor(t / 70 + i * 2) % FLAME_FRAMES;
    g.globalAlpha = 0.5 + grow * 0.5;
    stamp(g, glowSprite(44, '255,130,50'), x, foot - 16);
    g.globalAlpha = 1;
    g.save();
    g.translate(x, foot);
    const s = size * (0.4 + grow * 0.6) * (1 + Math.sin(t * 0.013 + i) * 0.08);
    g.scale(s, s);
    stamp(g, flameSprite(frame), 0, 0);
    g.restore();
  }
  // Embers going up off the hall.
  const n = Math.round((low ? 20 : 60) * clamp01(b / 2.5));
  for (let i = 0; i < n; i++) {
    const e = EMBERS[i];
    const age = (t * 0.00008 * e.v + e.d * 0.13) % 1;
    g.globalAlpha = (1 - age) * 0.9;
    g.fillStyle = i % 3 ? '#ffb24a' : '#ffe2a0';
    g.fillRect(e.x + age * 140 + Math.sin(t * 0.003 + e.d) * 10, e.y - age * 420, 2, 2);
  }
  g.globalAlpha = 1;
}

// Over everyone: a few petals passing close, and once the fire is high, embers and a haze of smoke along the top.
export function drawVowFront(g, view, t, low) {
  const b = shown;
  for (let i = 0; i < (low ? 4 : 9); i++) {
    const u = ((t * 0.00006 * (1 + (i % 3) * 0.3) + i / 9) % 1);
    const x = view.l - 40 + u * (view.w + 80);
    const y = 60 + ((i * 97) % 380) + Math.sin(t * 0.0012 + i) * 30 + u * 60;
    g.fillStyle = i % 2 ? BLOSSOM[0] : BLOSSOM[1];
    g.save();
    g.translate(x, y);
    g.rotate(t * 0.003 + i);
    g.fillRect(-3, -1.3, 6, 2.6);
    g.restore();
  }
  if (b < 2) return;
  g.globalAlpha = clamp01(b - 2) * 0.45;
  for (let i = 0; i < (low ? 3 : 6); i++) {
    const x = ((t * 0.02 + i * 230) % (view.w + 300)) + view.l - 150;
    g.save();
    g.translate(x, view.t + 40 + (i % 3) * 30);
    g.scale(3.4, 1.2);
    stamp(g, smokeSprite(), 0, 0);
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- Their tea (Area 20's entrance, tea.js, Nov 15) ----------
// Under the cherry, where Mae had her guests: a low lacquer table, three cushions, a clay pot, the cups, a paper floor lantern, the
// Illusionist's card in the trunk and the ink Dusk left on the stones. The film moves them; the fight keeps them as the film left them
// (`setVowTea`). Baked at 4x on their own, not at the arena's sprite scale, so the film's close-ups stay sharp. Mine, unconfirmed: every prop.
export const TEA = { table: { l: 392, r: 448 }, andon: 300, card: { x: 442, y: 358 }, stain: { l: 304, r: 376 }, top: COURT.y - 16 };
const PROP_RES = 4;
const props = new Map();
function prop(key, box, paint) {
  let c = props.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(box[2] * PROP_RES);
    c.height = Math.ceil(box[3] * PROP_RES);
    const g = c.getContext('2d');
    g.scale(PROP_RES, PROP_RES);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    props.set(key, c);
  }
  return c;
}
// The table: slab legs with gold feet, black-red lacquer, a gold rim, the dawn caught in it. Origin: the middle of its foot.
const tableSprite = () =>
  prop('tea-table', [-31, -17, 62, 18], (g) => {
    for (const x of [-25, 20]) {
      outlined(g, hfade(g, x, x + 5, '#2a1410', '#120806'), () => g.rect(x, -11, 5, 11), 1.1);
      g.fillStyle = GILT[1];
      g.fillRect(x - 0.5, -1.4, 6, 1.4);
    }
    outlined(g, '#1a0c08', () => g.rect(-26, -12, 52, 2.4), 1);
    outlined(g, vfade(g, -16, -11, '#5a2016', '#2a0c08', '#120504'), () => g.roundRect(-29, -16, 58, 5, 1.2), 1.4);
    g.fillStyle = 'rgba(255,214,170,.55)';
    g.fillRect(-27, -15.6, 54, 0.7);
    g.fillStyle = GILT[0];
    g.fillRect(-29, -11.6, 58, 0.8);
    g.fillStyle = 'rgba(255,230,200,.16)';
    for (const x of [-18, 6]) {
      g.beginPath();
      g.moveTo(x, -15.3);
      g.lineTo(x + 5, -15.3);
      g.lineTo(x + 3, -11.9);
      g.lineTo(x - 2, -11.9);
      g.fill();
    }
  });
// A kneeling cushion: night-blue silk, gold piping, a tassel at each corner.
const cushionSprite = () =>
  prop('tea-cushion', [-17, -6, 34, 7], (g) => {
    outlined(g, vfade(g, -5, 0, '#2c3550', '#141a2a'), () => g.roundRect(-15, -5, 30, 5, 2), 1.2);
    g.strokeStyle = GILT[1];
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-13, -4.2);
    g.lineTo(13, -4.2);
    g.stroke();
    g.fillStyle = 'rgba(200,210,240,.15)';
    g.fillRect(-12, -4.9, 24, 0.6);
    for (const x of [-15, 15]) outlined(g, GILT[0], () => g.arc(x, -2.5, 1, 0, Math.PI * 2), 0.5);
  });
// A tall cup, cream glaze with a dark glaze run from the rim; `up` false stands it upside down, waiting.
export const cupSprite = (up = true) =>
  prop(`tea-cup${up ? 1 : 0}`, [-4, -7, 8, 8], (g) => {
    if (!up) {
      g.translate(0, -6);
      g.scale(1, -1);
    }
    outlined(g, hfade(g, -3.4, 3.4, '#cfc3a8', '#f2e8d2', '#b8aa8c'), () => {
      g.moveTo(-2.2, 0);
      g.lineTo(-3.2, -6);
      g.lineTo(3.2, -6);
      g.lineTo(2.2, 0);
      g.closePath();
    }, 0.9);
    g.fillStyle = '#6a3a22';
    g.beginPath();
    g.moveTo(-3.2, -6);
    g.lineTo(3.2, -6);
    g.lineTo(3, -4.4);
    g.quadraticCurveTo(0.8, -3.2, -0.4, -4.6);
    g.quadraticCurveTo(-1.8, -3.6, -3, -4.6);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,250,236,.7)';
    g.fillRect(-2.6, -5.9, 2.2, 0.5);
  });
// The clay pot: a round red-brown body, the spout to the left, a stick handle out to the right (held from there). Origin: its foot.
export const POT_GRIP = [9.2, -7];
export const POT_SPOUT = [-9, -8.7];
export const potSprite = () =>
  prop('tea-pot', [-10, -13, 21, 14], (g) => {
    outlined(g, '#2a120a', () => {
      g.moveTo(3, -5);
      g.lineTo(9, -8);
      g.lineTo(9.8, -6.4);
      g.lineTo(4, -3.6);
      g.closePath();
    }, 0.9);
    outlined(g, '#4a1c10', () => {
      g.moveTo(-4, -4);
      g.quadraticCurveTo(-7, -5, -9, -8.4);
      g.lineTo(-8, -9.2);
      g.quadraticCurveTo(-6, -7, -3.6, -6.6);
      g.closePath();
    }, 0.9);
    outlined(g, vfade(g, -9, 0, '#8a3a24', '#5a2414', '#2a0e06'), () => g.ellipse(0, -4.4, 5.4, 4.4, 0, 0, Math.PI * 2), 1);
    outlined(g, '#3a160c', () => g.ellipse(0, -8.6, 3.4, 1.1, 0, 0, Math.PI * 2), 0.8);
    outlined(g, GILT[1], () => g.arc(0, -10.2, 1, 0, Math.PI * 2), 0.6);
    g.fillStyle = 'rgba(255,220,190,.45)';
    g.beginPath();
    g.ellipse(-2, -6.4, 1.6, 0.9, -0.5, 0, Math.PI * 2);
    g.fill();
  });
// The paper floor lantern: four legs, a lacquer frame, paper with its fibres showing, a bail to carry it by. Origin: its foot.
export const ANDON_BAIL = -38;
export const andonSprite = (on = true) =>
  prop(`tea-andon${on ? 1 : 0}`, [-10, -40, 20, 41], (g) => {
    for (const x of [-7, 5.4]) outlined(g, '#1e0e08', () => g.rect(x, -5, 1.6, 5), 0.8);
    outlined(g, on ? vfade(g, -30, -5, '#fff0c8', '#ffcf80', '#f0a050') : '#c8b896', () => g.rect(-7, -30, 14, 25), 1.2);
    g.strokeStyle = on ? 'rgba(170,90,30,.32)' : 'rgba(80,60,40,.4)';
    g.lineWidth = 0.35;
    g.beginPath();
    for (let y = -28; y < -5; y += 2.3) {
      g.moveTo(-7, y);
      g.lineTo(7, y + 0.4);
    }
    for (const x of [-4.6, -2, 2.6, 5]) {
      g.moveTo(x, -30);
      g.lineTo(x + 0.4, -5);
    }
    g.stroke();
    g.strokeStyle = '#2a140a';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(0, -30);
    g.lineTo(0, -5);
    g.moveTo(-7, -17.5);
    g.lineTo(7, -17.5);
    g.stroke();
    outlined(g, '#2a140a', () => g.rect(-8.4, -32, 16.8, 2.6), 0.9);
    outlined(g, '#2a140a', () => g.rect(-8, -6, 16, 1.8), 0.8);
    g.strokeStyle = INK;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-6, -32);
    g.quadraticCurveTo(0, -42, 6, -32);
    g.stroke();
    g.strokeStyle = '#6a4a2a';
    g.lineWidth = 0.9;
    g.stroke();
  });
// The Illusionist's card: a cream face with a red mark, or a slate back with a gold rule and his half mask in gold.
export const cardSprite = (face) =>
  prop(`tea-card${face ? 1 : 0}`, [-3, -4.4, 6, 8.8], (g) => {
    outlined(g, face ? '#f4ead2' : '#1c212c', () => g.roundRect(-2.6, -4, 5.2, 8, 0.7), 0.6);
    if (face) {
      outlined(g, '#c43a3a', () => {
        g.moveTo(0, -1.8);
        g.lineTo(1.3, 0);
        g.lineTo(0, 1.8);
        g.lineTo(-1.3, 0);
        g.closePath();
      }, 0.4);
      return;
    }
    g.strokeStyle = GILT[1];
    g.lineWidth = 0.35;
    g.strokeRect(-1.9, -3.3, 3.8, 6.6);
    g.fillStyle = GILT[0];
    g.beginPath();
    g.moveTo(-1.4, -0.6);
    g.quadraticCurveTo(0, -1.6, 1.4, -0.6);
    g.quadraticCurveTo(0.4, 0.8, 0, 0.2);
    g.quadraticCurveTo(-0.4, 0.8, -1.4, -0.6);
    g.fill();
  });
const steamSprite = () =>
  prop('tea-steam', [-6, -6, 12, 12], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 6);
    f.addColorStop(0, 'rgba(255,250,240,.6)');
    f.addColorStop(1, 'rgba(255,250,240,0)');
    g.fillStyle = f;
    g.fillRect(-6, -6, 12, 12);
  });
// Wisps off something hot at (x, y), a = how hot.
export function steam(g, t, x, y, a) {
  for (let i = 0; i < 3; i++) {
    const u = (t / 2400 + i / 3 + x * 0.013) % 1;
    const sc = 0.5 + u * 1.3;
    g.globalAlpha = a * 0.34 * Math.sin(Math.PI * u);
    g.save();
    g.translate(x + Math.sin(t / 700 + i * 2 + u * 3) * (1.5 + u * 3), y - u * 22);
    g.scale(sc, sc * 1.3);
    stamp(g, steamSprite(), 0, 0);
    g.restore();
  }
  g.globalAlpha = 1;
}
// The props in state s: stain (0-1), cushions [x], cups [{x, up, steam}], pot (x on the table, or null while it's in a hand), card (stuck in
// the trunk), wob (its quiver), andon ({x, rot, lit} or null).
export function drawTea(g, t, s) {
  const foot = COURT.y;
  if (s.stain > 0) {
    const { l, r } = TEA.stain;
    g.globalAlpha = s.stain;
    g.fillStyle = '#05060c';
    g.beginPath();
    g.ellipse((l + r) / 2, foot + 0.6, (r - l) / 2, 2.6, 0, 0, Math.PI * 2);
    g.fill();
    // Where it ran into the joints between the stones.
    g.fillRect(l + 6, foot - 0.2, 4, 3);
    g.fillRect(r - 22, foot - 0.2, 3, 3.4);
    g.globalAlpha = s.stain * 0.55;
    g.fillStyle = '#3c5288';
    g.fillRect(l + 20, foot - 1.1, (r - l) * 0.5, 0.7);
    g.globalAlpha = 1;
  }
  for (const x of s.cushions ?? []) stamp(g, cushionSprite(), x, foot);
  if (s.andon) drawAndon(g, t, s.andon);
  stamp(g, tableSprite(), (TEA.table.l + TEA.table.r) / 2, foot);
  for (const c of s.cups ?? []) stamp(g, cupSprite(c.up !== false), c.x, TEA.top);
  if (s.pot != null) stamp(g, potSprite(), s.pot, TEA.top);
  for (const c of s.cups ?? []) if (c.steam) steam(g, t, c.x, TEA.top - 6, c.steam);
  if (s.pot != null) steam(g, t, s.pot + POT_SPOUT[0] + 1, TEA.top + POT_SPOUT[1], 0.7);
  if (s.card) {
    // In the bark: only the half that's still out shows.
    const { x, y } = TEA.card;
    g.save();
    g.translate(x, y);
    g.rotate(-0.38 + (s.wob ?? 0));
    g.beginPath();
    g.rect(-8, -8, 8.4, 16);
    g.clip();
    stamp(g, cardSprite(false), -2.2, 0);
    g.restore();
    g.strokeStyle = 'rgba(0,0,0,.55)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x + 0.6, y - 3.6);
    g.lineTo(x + 1.4, y + 3.4);
    g.stroke();
  }
}
// The floor lantern a: x, y (its foot, the court if none), rot (rocking on its foot), lit (0-1), with its light round it.
export function drawAndon(g, t, a) {
  const y = a.y ?? COURT.y;
  g.globalAlpha = a.lit * (0.75 + Math.sin(t * 0.011) * 0.12 + Math.sin(t * 0.027) * 0.06);
  stamp(g, glowSprite(40, '255,190,110'), a.x, y - 18);
  g.globalAlpha = 1;
  g.save();
  g.translate(a.x, y);
  if (a.rot) {
    g.translate(0, -2);
    g.rotate(a.rot);
    g.translate(0, 2);
  }
  stamp(g, andonSprite(a.lit > 0.5), 0, 0);
  g.restore();
}
// What the fight shows once the film's done (null: nothing; the film draws its own).
let teaLeft = null;
export const setVowTea = (s) => (teaLeft = s);
