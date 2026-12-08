// Area 18's road, Every Blade (Adrian, Nov 14; docs/crossing.md): out of Mae's pond over the crane you felled, through her garden, up the
// valley, over the gorge to the foot of Kalpe's rig. This file draws what only that road has: the wreck going under, the garden's lanterns,
// the smoke, Kalpe running past with Mae, the rope walks the bell cuts, the waterfall into the gorge, his clan's houses and the rest of the
// dressing, and the road's floors. The rules are blades.js's. Mae's own arena at its start is art.js's (eavesWorldSprite), the rig's timbers
// far off are rig.js's.
// Baked sprites; the live layer is stamps and short paths, no gradients per frame. Every number and everything drawn here is mine, unconfirmed.
// art.js imports this file and this file imports art.js, so nothing of art.js's is touched until a function runs.
import { H } from './sim.js';
import { CREAM, GOLD, INK, outlined, sprite, stamp, star } from './heroes.js';
import { EAVES_KIT, KIT, LAVA_Y, clanCrest, eavesArmArt, eavesTowerArt } from './art.js';
import { RIG_KIT } from './rig.js';
import { CLOUD_LIFE, CLOUD_R, DROP, PLANK, plankAt } from './blades.js';

const MOONLIT = '#fff0cb';
const LACQUER = ['#3a2c20', '#21170f', '#0e0906'];

// ---------- The wreck ----------
// Where the crane's parts came to rest in the film: rescue.js's own flights, worked out once and written down here, because that file can't
// be loaded from this one. Each tower section is a slice of the tower's picture by height [y0, y1], lying on its side at x, y, angle.
const TOWER_BOX = [700, 76, 262, 456];
const ARM_BOX = [372, 40, 600, 132];
const BANDS = [
  [318, 390, 900, 514, 1.52],
  [243, 318, 991, 508, 1.63],
  [168, 243, 1090, 504, 1.44],
  [76, 168, 1201, 496, 1.33],
];
// The arm, drawn level, its upper chord on the road's floor (455): where its picture's top left lands in the world.
const ARM_AT = { x: 792, y: 414 };
const LOG_X = [762, 884, 902, 904, 912, 928, 935, 951, 957, 965, 992, 1009, 1021, 1088, 1118, 1155, 1172, 1179, 1183, 1194, 1202, 1206, 1266, 1298];
// What's still burning, on the stumps and the debris in the water.
const FIRES = [[748, 458, 0.9], [912, 450, 0.8], [900, 440, 0.6], [1021, 484, 0.5], [1202, 484, 0.5], [1298, 484, 0.45]];

function log(g, len, thick = 9) {
  const { fadeV } = EAVES_KIT;
  outlined(g, fadeV(g, -thick / 2, thick / 2, '#8a6240', '#33200f'), () => g.roundRect(-len / 2, -thick / 2, len, thick, thick / 2), 1.6);
  g.fillStyle = 'rgba(244,226,176,.28)';
  g.fillRect(-len / 2 + 3, -thick / 2 + 1, len - 6, 1.2);
  outlined(g, '#c9a472', () => g.ellipse(len / 2 - 2, 0, 2.2, thick / 2 - 1.4, 0, 0, Math.PI * 2), 1);
}
// A log you stand on, its top lit: about its middle.
const logSprite = (len, thick) =>
  sprite(`crossing-log${len},${thick}`, [-len / 2 - 4, -thick / 2 - 4, len + 8, thick + 8], (g) => {
    log(g, len, thick);
    g.fillStyle = MOONLIT;
    g.globalAlpha = 0.85;
    g.fillRect(-len / 2 + 5, -thick / 2 + 0.2, len - 10, 1.8);
  });

const wreckSprite = () =>
  sprite('crossing-wreck2', [650, 360, 790, 200], (g) => {
    const r = EAVES_KIT.seeded(7717);
    const tw = sprite('crossing-tower', TOWER_BOX, (tg) => eavesTowerArt(tg, false));
    const k = tw.width / TOWER_BOX[2];
    for (const [y0, y1, x, y, a] of BANDS) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.drawImage(tw, 0, (y0 - TOWER_BOX[1]) * k, tw.width, (y1 - y0) * k, TOWER_BOX[0] - 830, (y0 - y1) / 2, TOWER_BOX[2], y1 - y0);
      g.restore();
    }
    // The stumps of the tower's legs, where the cask went up.
    for (const [x, top, lean] of [[748, 452, -0.12], [912, 444, 0.1]]) {
      g.save();
      g.translate(x, LAVA_Y + 6);
      g.rotate(lean);
      const h = LAVA_Y + 6 - top;
      outlined(g, '#1b130d', () => {
        g.moveTo(-5, 0);
        g.lineTo(-5, -h + 6);
        g.lineTo(-2, -h);
        g.lineTo(0, -h + 7);
        g.lineTo(3, -h + 2);
        g.lineTo(5, -h + 9);
        g.lineTo(5, 0);
        g.closePath();
      }, 1.8);
      g.fillStyle = '#e3c48c';
      g.fillRect(-2.5, -h + 3, 1.2, 6);
      g.restore();
    }
    for (const [i, x] of LOG_X.entries()) {
      g.save();
      g.translate(x, LAVA_Y - 5 - (i % 5 === 0 ? 6 : 0) + r() * 2);
      g.rotate((r() - 0.5) * 0.5);
      log(g, 34 + r() * 40);
      g.restore();
    }
    // The jam's lower timbers, caught on the near stump. The top one, the floor, is live.
    for (const [x, y, len, thick, a] of [[748, 489, 92, 10, 0.04], [766, 486, 66, 9, -0.06]]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      log(g, len, thick);
      g.restore();
    }
  });

const flameSprite = () =>
  sprite('crossing-flame', [-9, -21, 18, 24], (g) => {
    for (const [c, s] of [['#b8461a', 1], ['#ff9a2e', 0.72], [CREAM, 0.4]]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, -19 * s);
      g.quadraticCurveTo(8 * s, -6 * s, 4.4 * s, 0);
      g.quadraticCurveTo(0, 2.4 * s, -4.4 * s, 0);
      g.quadraticCurveTo(-8 * s, -6 * s, 0, -19 * s);
      g.fill();
    }
  });

// The wreck's floors, each where the room has it: the jam, the arm in its six pieces (a slice of the arm's picture each, the ends with the
// first and last), the three logs bobbing. `sn`: how far each has gone down, -1 under.
function drawWreck(g, road, camp, now) {
  const sinks = road.platforms.filter((pl) => pl.sink);
  const sn = camp?.sn ?? sinks.map(() => 0);
  const arm = sprite('crossing-arm', ARM_BOX, eavesArmArt);
  const k = arm.width / ARM_BOX[2];
  sinks.forEach((pl, i) => {
    if (sn[i] < 0) return;
    const dy = sn[i];
    if (pl.sink === 'jam') stamp(g, logSprite(112, 11), 745, 481.5 + dy);
    else if (pl.sink === 'log') stamp(g, logSprite(76, 12), pl.x + pl.w / 2, pl.y + 6 + dy + (dy ? 0 : Math.sin(now * 0.003 + pl.x) * 1.2));
    else {
      const x0 = pl.seg === 0 ? ARM_AT.x : pl.x;
      const x1 = pl.seg === 5 ? ARM_AT.x + ARM_BOX[2] : pl.x + pl.w;
      g.drawImage(arm, (x0 - ARM_AT.x) * k, 0, (x1 - x0) * k, arm.height, x0, ARM_AT.y + dy, x1 - x0, ARM_BOX[3]);
      g.fillStyle = MOONLIT;
      g.globalAlpha = 0.85;
      g.fillRect(pl.x + 2, pl.y + 0.2, pl.w - 4, 1.8);
      g.globalAlpha = 1;
    }
  });
}

// ---------- The garden ----------
// The pergola the lanterns hang from: lacquered posts and a beam over the whole walk.
const pergolaSprite = (a, b) =>
  sprite(`crossing-pergola${a},${b}`, [a - 10, 300, b - a + 20, 124], (g) => {
    const { fadeV, seeded, eavesFloor } = EAVES_KIT;
    // Five posts down onto the walk's boards.
    for (let k = 0; k <= 4; k++) outlined(g, fadeV(g, 316, 421, LACQUER[0], LACQUER[2]), () => g.rect(a + ((b - a) * k) / 4 - 3, 316, 6, 105), 1.4);
    outlined(g, fadeV(g, 312, 318, LACQUER[0], LACQUER[2]), () => g.rect(a - 8, 312, b - a + 16, 6), 1.4);
    // Its top is a floor, so it's polished boards like every floor of hers.
    eavesFloor(g, seeded(a), { x: a - 10, y: 306, w: b - a + 20 });
  });

// A paper lantern, warm, its glow baked in. Its middle at (0, 0).
const lanternSprite = () =>
  sprite('crossing-lantern', [-26, -30, 52, 56], (g) => {
    const glow = g.createRadialGradient(0, 0, 2, 0, 0, 26);
    glow.addColorStop(0, 'rgba(255,190,110,.35)');
    glow.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = glow;
    g.fillRect(-26, -26, 52, 52);
    outlined(g, '#d8553a', () => g.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2), 1.6);
    g.fillStyle = 'rgba(255,214,150,.55)';
    g.fillRect(-4, -9, 8, 18);
    g.strokeStyle = 'rgba(80,20,10,.5)';
    g.lineWidth = 1;
    for (const y of [-5, 0, 5]) {
      g.beginPath();
      g.moveTo(-8.5, y);
      g.lineTo(8.5, y);
      g.stroke();
    }
    outlined(g, INK, () => g.rect(-5, -15, 10, 4), 1);
    outlined(g, INK, () => g.rect(-5, 11, 10, 4), 1);
  });

// Her hairpin, dropped on the path: a gold pin with a red bead.
const hairpinSprite = () =>
  sprite('crossing-hairpin', [-12, -8, 24, 10], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-9, -1);
    g.lineTo(8, -3);
    g.stroke();
    g.strokeStyle = GOLD;
    g.lineWidth = 1.4;
    g.stroke();
    outlined(g, '#d8553a', () => g.arc(-8, -2, 2.6, 0, Math.PI * 2), 1.2);
  });

// ---------- The gorge ----------
// One rope high over the gorge from a mast on the first tower to one on the cliff. The low beams hang from it.
const LINE = { x0: 10010, y0: 70, cy: 120, x1: 12170, y1: 50 };
const lineY = (x) => {
  const t = Math.max(0, Math.min(1, (x - LINE.x0) / (LINE.x1 - LINE.x0)));
  return (1 - t) * (1 - t) * LINE.y0 + 2 * t * (1 - t) * LINE.cy + t * t * LINE.y1;
};
const mastSprite = (x, top, foot) => sprite(`crossing-mast${x}`, [x - 12, top - 10, 24, foot - top + 12], (g) => RIG_KIT.timber(g, x - 6, top - 4, 12, foot - top + 4, true));
// A walk's post, standing on the tower at each end; the rails tie to its top.
const RAIL = 30;
const postSprite = () => sprite('crossing-post', [-6, -RAIL - 6, 12, RAIL + 10], (g) => RIG_KIT.timber(g, -3, -RAIL - 2, 6, RAIL + 4, true));
// One plank of a walk, about its middle.
const plankSprite = () =>
  sprite('crossing-plank', [-PLANK / 2 - 2, -3, PLANK + 4, 12], (g) => {
    outlined(g, '#6e5236', () => g.rect(-PLANK / 2 + 1, -1, PLANK - 2, 8), 1.4);
    g.strokeStyle = 'rgba(30,20,10,.5)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = -PLANK / 2 + 12; x < PLANK / 2; x += 12) {
      g.moveTo(x, 0);
      g.lineTo(x, 6);
    }
    g.stroke();
    g.fillStyle = 'rgba(255,240,203,.6)';
    g.fillRect(-PLANK / 2 + 3, -0.6, PLANK - 6, 1.4);
  });

function ropeLine(g, pts, w = 2) {
  for (const [c, lw] of [[INK, w + 2], ['#a08a66', w]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
}

// The bell's walks, from the room's angle (`wk`: [angle, steps left before the rope goes]). Level they're a bridge between two posts;
// cut, they swing on the far post and hang down the tower as a ladder, the near rails trailing.
function drawWalks(g, road, camp, l, right, now) {
  (road.walks ?? []).forEach((w, i) => {
    if (w.x > right + 40 || w.x + w.w + 40 < l) return;
    const [a, warn, drop] = camp?.wk?.[i] ?? [0, 0, 0];
    const n = w.w / PLANK;
    const far = w.x + w.w;
    stamp(g, postSprite(), far + 4, w.y);
    stamp(g, postSprite(), w.x - 4, w.y);
    // Cut and fallen: only its posts, a torn rope end on each.
    if (drop < 0 || drop > 0) {
      ropeLine(g, [[far + 4, w.y - RAIL], [far + 1, w.y - RAIL + 18]], 2);
      ropeLine(g, [[w.x - 4, w.y - RAIL], [w.x - 1, w.y - RAIL + 14]], 2);
    }
    if (drop < 0) return;
    // Torn off, it drops away into the clouds, planks spilling.
    if (drop > 0) {
      const u = drop / DROP;
      g.globalAlpha = Math.max(0, 1 - u * 1.2);
      for (let k = 0; k < n; k++) {
        const c = plankAt(w, k, a);
        g.save();
        g.translate(c.x - u * 20 * (k % 2 ? 1 : -1), c.y + drop * drop * 0.32 + k * drop * 0.6);
        g.rotate(u * (k % 2 ? 2.4 : -1.8));
        stamp(g, plankSprite());
        g.restore();
      }
      g.globalAlpha = 1;
      return;
    }
    const up = [-Math.sin(a), -Math.cos(a)];
    const rail = (k) => {
      const c = plankAt(w, k, a);
      const d = [-Math.cos(a), Math.sin(a)];
      return [c.x + d[0] * (PLANK / 2) + up[0] * RAIL, c.y + d[1] * (PLANK / 2) + up[1] * RAIL];
    };
    const pts = [[far + 4, w.y - RAIL]];
    for (let k = 0; k < n; k++) pts.push(rail(k));
    // Tied to the near post until it's cut.
    if (a === 0) pts.push([w.x - 4, w.y - RAIL]);
    ropeLine(g, pts, 2);
    g.strokeStyle = 'rgba(160,138,102,.8)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < n; k++) {
      const c = plankAt(w, k, a);
      const [rx, ry] = rail(k);
      g.moveTo(c.x, c.y);
      g.lineTo(rx, ry);
    }
    g.stroke();
    // The planks hang level from the rails, so a cut walk reads as a rope ladder, its planks the rungs you stand on.
    for (let k = 0; k < n; k++) {
      const c = plankAt(w, k, a);
      stamp(g, plankSprite(), c.x, c.y);
    }
    // The bell has rung: a blade's glint on the near post, brighter as the rope goes.
    if (warn > 0) {
      const u = 1 - warn / w.warn;
      star(g, w.x - 4, w.y - RAIL + 2, 5 + u * 9 + Math.sin(now * 0.05) * 2, CREAM);
      if (u > 0.6) {
        g.strokeStyle = CREAM;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(w.x - 4 - 140 * (1 - u), w.y - RAIL - 60 * (1 - u));
        g.lineTo(w.x - 4, w.y - RAIL + 2);
        g.stroke();
      }
    }
  });
}

// ---------- Floors ----------
// Stone down into the water: squared blocks for the landing, rough rock up the valley, at the gorge's lip and the cliff.
function stone(g, pl, rough) {
  const { fadeV, seeded } = EAVES_KIT;
  const r = seeded((pl.x + 1000) * 17 + pl.y);
  const { x, y, w } = pl;
  const foot = LAVA_Y + 16;
  const out = rough ? 6 + r() * 10 : 2;
  outlined(g, fadeV(g, y, foot, rough ? '#4b5057' : '#585d66', '#11141a'), () => {
    g.moveTo(x - 3, y + 4);
    g.quadraticCurveTo(x - 2, y - 1, x + 6, y);
    g.lineTo(x + w - 6, y);
    g.quadraticCurveTo(x + w + 2, y - 1, x + w + 3, y + 4);
    g.lineTo(x + w + 3 + out, foot);
    g.lineTo(x - 3 - (pl.cliff ? 0 : out), foot);
    g.closePath();
  }, 2.2);
  g.strokeStyle = 'rgba(0,0,0,.32)';
  g.lineWidth = 1.1;
  g.beginPath();
  if (rough) {
    for (let cx = x + 20 + r() * 30; cx < x + w - 14; cx += 46 + r() * 60) {
      g.moveTo(cx, y + 6);
      g.lineTo(cx + (r() - 0.5) * 16, y + 26 + r() * 30);
      g.lineTo(cx + (r() - 0.5) * 24, y + 60 + r() * 40);
    }
  } else {
    for (let cy = y + 16, row = 0; cy < foot; cy += 18, row++) {
      g.moveTo(x - 1, cy);
      g.lineTo(x + w + 1, cy);
      for (let cx = x + 18 + (row % 2) * 18; cx < x + w - 6; cx += 36) {
        g.moveTo(cx, cy - 18);
        g.lineTo(cx, cy);
      }
    }
  }
  g.stroke();
  g.fillStyle = MOONLIT;
  g.fillRect(x + 4, y + 0.6, w - 8, 2.8);
  if (!rough) return;
  // Grass along the top, dark.
  g.strokeStyle = '#1f442d';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let tx = x + 10 + r() * 18; tx < x + w - 8; tx += 14 + r() * 30) {
    for (const d of [-2.4, 0, 2.6]) {
      g.moveTo(tx + d, y + 1);
      g.lineTo(tx + d * 2.2, y - 5 - r() * 3);
    }
  }
  g.stroke();
}

// A veranda: Mae's own boards, on two lacquered posts.
function veranda(g, pl) {
  const { fadeV, seeded, eavesFloor } = EAVES_KIT;
  for (const px of [pl.x + 14, pl.x + pl.w - 20]) outlined(g, fadeV(g, pl.y + 6, pl.y + 76, LACQUER[0], LACQUER[2]), () => g.rect(px, pl.y + 6, 6, 70), 1.6);
  outlined(g, LACQUER[1], () => g.rect(pl.x + 6, pl.y + 7, pl.w - 12, 4), 1.4);
  eavesFloor(g, seeded((pl.x + 1000) * 13 + pl.y), pl);
}

// Hung from the great line by a rope at each end.
function beam(g, pl) {
  for (const x of [pl.x + 6, pl.x + pl.w - 6]) RIG_KIT.rope(g, x, lineY(x), x, (lineY(x) + pl.y) / 2, x, pl.y - 2, 1.8, '#8a7656');
  RIG_KIT.timber(g, pl.x, pl.y - 1, pl.w, 12, true);
  g.fillStyle = 'rgba(255,240,203,.6)';
  g.fillRect(pl.x + 5, pl.y - 0.4, pl.w - 10, 1.4);
}
// A timber tower up out of the mist: one braced pair of legs, or two under a long deck.
function tower(g, pl) {
  const legs = pl.w > 180 ? [[pl.x + 14, pl.x + 84], [pl.x + pl.w - 84, pl.x + pl.w - 14]] : [[pl.x + 12, pl.x + pl.w - 12]];
  for (const xs of legs) RIG_KIT.tower(g, xs, pl.y, [H + 30, H + 30]);
  RIG_KIT.deck(g, pl, 14);
}

// A stone lantern, Mae's kind: a base, a post, the light box lit, a cap. Its foot at (x, y).
function stoneLantern(g, x, y) {
  outlined(g, '#4b5057', () => g.rect(x - 9, y - 8, 18, 8), 1.4);
  outlined(g, '#585d66', () => g.rect(x - 4, y - 30, 8, 22), 1.4);
  outlined(g, '#4b5057', () => g.rect(x - 11, y - 50, 22, 20), 1.4);
  g.fillStyle = 'rgba(255,200,120,.8)';
  g.fillRect(x - 5, y - 46, 10, 12);
  outlined(g, '#3a3f47', () => {
    g.moveTo(x - 17, y - 50);
    g.quadraticCurveTo(x, y - 66, x + 17, y - 50);
    g.closePath();
  }, 1.6);
}

const TAU = Math.PI * 2;
// ---------- Kalpe's cliff top (duel.js draws it too, so the road's last stretch and the film's first frame match) ----------
// A wind-bent pine at the lip, leaning out over the gorge, lit on the sun's side.
export function cliffPine(g, x, rim) {
  g.strokeStyle = INK;
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, rim);
  g.quadraticCurveTo(x + 4, rim - 60, x + 40, rim - 110);
  g.moveTo(x + 8, rim - 46);
  g.quadraticCurveTo(x + 36, rim - 58, x + 76, rim - 56);
  g.stroke();
  g.strokeStyle = '#2a1c16';
  g.lineWidth = 7;
  g.stroke();
  g.strokeStyle = 'rgba(255,160,100,.4)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x + 3, rim - 2);
  g.quadraticCurveTo(x + 7, rim - 60, x + 42, rim - 108);
  g.stroke();
  g.lineCap = 'butt';
  for (const [px, py, w] of [[x + 44, rim - 116, 44], [x + 10, rim - 90, 30], [x + 70, rim - 92, 26], [x + 72, rim - 64, 22], [x + 28, rim - 104, 20]]) {
    outlined(g, '#16211c', () => g.ellipse(px, py, w, 8, 0.05, 0, TAU), 1.6);
    g.fillStyle = 'rgba(40,58,44,.9)';
    g.beginPath();
    g.ellipse(px - 2, py - 2, w * 0.82, 4, 0.05, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,180,120,.3)';
    g.beginPath();
    g.ellipse(px + w * 0.2, py - 4, w * 0.6, 2.2, 0.05, 0, TAU);
    g.fill();
  }
}
// The cliff top's stone lantern, still burning from the night.
export function cliffLantern(g, x, foot) {
  const stone = '#3c4048';
  outlined(g, stone, () => g.rect(x - 9, foot - 6, 18, 6), 1.4);
  outlined(g, stone, () => g.rect(x - 3.5, foot - 22, 7, 16), 1.4);
  outlined(g, stone, () => g.rect(x - 8, foot - 26, 16, 4), 1.4);
  outlined(g, stone, () => g.rect(x - 6, foot - 37, 12, 11), 1.4);
  outlined(g, stone, () => {
    g.moveTo(x - 13, foot - 37);
    g.quadraticCurveTo(x - 6, foot - 41, x, foot - 46);
    g.quadraticCurveTo(x + 6, foot - 41, x + 13, foot - 37);
    g.closePath();
  }, 1.4);
  // Still burning from the night, low.
  g.fillStyle = '#2a1608';
  g.fillRect(x - 3.5, foot - 35, 7, 7);
  g.fillStyle = 'rgba(255,190,110,.75)';
  g.fillRect(x - 2, foot - 33, 4, 4);
  g.fillStyle = 'rgba(255,170,100,.3)';
  g.fillRect(x + 6, foot - 40, 2, 34);
}

// The shore the start's rock stands off (Adrian, Nov 14: land, not an island): Mae's own grey stone running on out of sight, moss and
// grass on top, its right end the rock's, a small shrine and a stone lantern on it.
function shore(g, pl) {
  const { fadeV, seeded } = EAVES_KIT;
  const r = seeded(9911);
  const { x, y, w } = pl;
  const end = x + w + 26;
  outlined(g, fadeV(g, y, LAVA_Y + 14, '#5c6066', '#15181d'), () => {
    g.moveTo(x - 30, y);
    g.lineTo(end - 8, y);
    g.quadraticCurveTo(end, y - 1, end + 2, y + 4);
    g.quadraticCurveTo(end + 8, y + 40, end + 10, LAVA_Y + 14);
    g.lineTo(x - 30, LAVA_Y + 14);
    g.closePath();
  }, 2.2);
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(x - 30, LAVA_Y - 16, w + 70, 30);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1;
  g.beginPath();
  for (let cx = x + 30 + r() * 40; cx < end - 30; cx += 70 + r() * 90) {
    g.moveTo(cx, y + 6);
    g.lineTo(cx + (r() - 0.5) * 18, y + 30 + r() * 20);
    g.lineTo(cx + (r() - 0.5) * 26, y + 60);
  }
  g.stroke();
  g.fillStyle = 'rgba(70,96,60,.6)';
  for (let mx = x; mx < end - 20; mx += 18 + r() * 40) {
    g.beginPath();
    g.ellipse(mx, y + 3 + r() * 3, 5 + r() * 9, 1.8, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#1f442d';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let tx = x + 8; tx < end - 40; tx += 12 + r() * 26) {
    for (const d of [-2.4, 0, 2.6]) {
      g.moveTo(tx + d, y + 1);
      g.lineTo(tx + d * 2.2, y - 5 - r() * 4);
    }
  }
  g.stroke();
  g.fillStyle = MOONLIT;
  g.fillRect(x - 30, y + 0.5, end - x + 22, 1.4);
  // A roadside shrine: a little roofed box on a post, a lit candle in it.
  const sx = x + w - 380;
  outlined(g, LACQUER[1], () => g.rect(sx - 3, y - 34, 6, 34), 1.4);
  outlined(g, '#2a2f3a', () => g.rect(sx - 13, y - 56, 26, 22), 1.6);
  g.fillStyle = 'rgba(255,190,110,.75)';
  g.fillRect(sx - 2, y - 50, 4, 8);
  outlined(g, '#141b2c', () => {
    g.moveTo(sx - 22, y - 54);
    g.quadraticCurveTo(sx, y - 72, sx + 22, y - 54);
    g.closePath();
  }, 1.6);
  stoneLantern(g, x + w - 560, y);
}

// The cliff top past the bell's last walk (Adrian, Nov 15: grass, so the road runs straight into the film, where you walk on grass): the
// same rough rock, then the duel's cliff top on it, lit warm from the sunrise on the right: a moss edge, tufts of curved grass with lit
// tips, a few cream and red flowers, dark shrubs, stones, a small bent pine, and at the end what the film opens on: its stone lantern and
// the path going on up two low steps. Placement mine.
const STEP_UP = [80, 155];
function meadow(g, pl, goal) {
  const r = EAVES_KIT.seeded((pl.x + 1000) * 23);
  const { x, y, w } = pl;
  stone(g, pl, true);
  const end = x + w;
  // The path's two low steps past the goal, as the film has them (duel.js STEPS), 10 up each.
  const gy = (px) => (px < goal + STEP_UP[0] ? y : px < goal + STEP_UP[1] ? y - 10 : y - 20);
  for (const [k, sx] of STEP_UP.entries()) {
    outlined(g, EAVES_KIT.fadeV(g, y - 10 * (k + 1), y + 30, '#4b5057', '#2a2e35'), () => g.rect(goal + sx, y - 10 * (k + 1), end - goal - sx + 4, 10 * (k + 1) + 2), 1.6);
  }
  g.lineJoin = 'round';
  g.strokeStyle = '#2f3d2c';
  g.lineWidth = 3;
  g.beginPath();
  for (let px = x; px <= end; px += 4) (px === x ? g.moveTo(px, gy(px) + 1) : g.lineTo(px, gy(px) + 1));
  g.stroke();
  g.strokeStyle = 'rgba(255,178,120,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let px = x; px <= end; px += 4) (px === x ? g.moveTo(px, gy(px)) : g.lineTo(px, gy(px)));
  g.stroke();
  // Moss patches over the rock's top.
  for (let i = 0; i < w / 26; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(110,128,80,.24)' : 'rgba(190,170,110,.18)';
    g.beginPath();
    g.ellipse(x + r() * w, y + 4 + r() * 50, 2 + r() * 6, 1 + r() * 2.5, 0, 0, TAU);
    g.fill();
  }
  // Shrubs, round and dark, their tops caught by the glow; clear of the lantern and the pine.
  for (let sx = x + 120; sx < end - 40; sx += 90 + r() * 150) {
    if (Math.abs(sx - (goal - 150)) < 50 || Math.abs(sx - (goal - 330)) < 60) continue;
    const s = 5 + r() * 6;
    for (let k = 0; k < 4; k++) {
      const bx = sx + (k - 1.5) * s * 0.8;
      const by = gy(sx) - s * (0.6 + r() * 0.5);
      outlined(g, '#16211a', () => g.arc(bx, by, s * (0.7 + r() * 0.3), 0, TAU), 1.2);
      g.fillStyle = 'rgba(255,170,110,.22)';
      g.beginPath();
      g.arc(bx + s * 0.25, by - s * 0.3, s * 0.4, 0, TAU);
      g.fill();
    }
  }
  // Grass: thin at the rock's edge by the bell, thicker on toward the path.
  for (let px = x + 6; px < end - 4; px += 9 + r() * 18 + Math.max(0, 1 - (px - x) / 500) * 30) {
    const fy = gy(px) + 1;
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const h = 3 + r() * 6;
      const lean = (r() - 0.3) * 4;
      g.strokeStyle = r() < 0.5 ? '#56653f' : '#3e4c30';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(px + k * 1.4, fy);
      g.quadraticCurveTo(px + k * 1.4, fy - h * 0.6, px + k * 1.4 + lean, fy - h);
      g.stroke();
      g.fillStyle = 'rgba(255,196,130,.5)';
      g.fillRect(px + k * 1.4 + lean - 0.4, fy - h, 0.9, 0.9);
    }
    if (r() < 0.16) {
      g.fillStyle = r() < 0.6 ? '#efe2c4' : '#c8503c';
      g.fillRect(px + 2, fy - 4 - r() * 3, 1.6, 1.6);
    }
  }
  // Stones in the grass.
  for (let sx = x + 60; sx < end - 20; sx += 110 + r() * 160) {
    const s = 3 + r() * 2.5;
    outlined(g, '#2a2c34', () => g.ellipse(sx, gy(sx) - s * 0.4, s * 1.5, s, 0, Math.PI, 0), 1.2);
    g.fillStyle = 'rgba(255,180,120,.4)';
    g.fillRect(sx - s * 0.4, gy(sx) - s * 1.3, s * 1.1, 0.8);
  }
  // As the film has them behind you: a small bent pine, then the stone lantern by the path.
  KIT.bentPine(g, goal - 330, y, 70, '#0d141c');
  cliffLantern(g, goal - 150, y);
}

// One of Mae's stone posts in the pond: a squared column into the water, capped with her polished boards. Water all round it.
function perch(g, pl) {
  const { fadeV, seeded, eavesFloor } = EAVES_KIT;
  const { x, y, w } = pl;
  outlined(g, fadeV(g, y, LAVA_Y + 16, '#585d66', '#11141a'), () => g.rect(x + 14, y + 6, w - 28, LAVA_Y + 10 - y), 2);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.lineWidth = 1;
  g.beginPath();
  for (let cy = y + 24; cy < LAVA_Y; cy += 20) {
    g.moveTo(x + 15, cy);
    g.lineTo(x + w - 15, cy);
  }
  g.stroke();
  outlined(g, LACQUER[1], () => g.rect(x + 4, y + 6, w - 8, 6), 1.4);
  eavesFloor(g, seeded((x + 1000) * 7), pl);
  // Their crest on the post, small.
  clanCrest(g, x + w / 2, y + 40, 9);
}

// A rock pillar up out of the valley's stream: narrow, ragged, grass on top.
function pillar(g, pl) {
  const { fadeV, seeded } = EAVES_KIT;
  const r = seeded((pl.x + 1000) * 31);
  const { x, y, w } = pl;
  outlined(g, fadeV(g, y, LAVA_Y + 16, '#4b5057', '#11141a'), () => {
    g.moveTo(x - 2, y + 4);
    g.quadraticCurveTo(x, y - 1, x + 8, y);
    g.lineTo(x + w - 8, y);
    g.quadraticCurveTo(x + w, y - 1, x + w + 2, y + 4);
    for (let py = y + 30; py < LAVA_Y + 16; py += 30) g.lineTo(x + w - 8 + (r() - 0.5) * 12, py);
    g.lineTo(x + 12 + (r() - 0.5) * 10, LAVA_Y + 16);
    for (let py = LAVA_Y - 14; py > y + 10; py -= 30) g.lineTo(x + 6 + (r() - 0.5) * 12, py);
    g.closePath();
  }, 2.2);
  g.fillStyle = MOONLIT;
  g.fillRect(x + 4, y + 0.6, w - 8, 2.8);
  g.strokeStyle = '#1f442d';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let tx = x + 8; tx < x + w - 6; tx += 10 + r() * 14) {
    g.moveTo(tx, y + 1);
    g.lineTo(tx + (r() - 0.5) * 4, y - 5 - r() * 3);
  }
  g.stroke();
}

const kindOf = (pl) => (pl.pergola ? 'pergola' : pl.meadow ? 'meadow' : pl.shore ? 'shore' : pl.perch ? 'perch' : pl.pillar ? 'pillar' : pl.beam ? 'beam' : pl.tower ? 'tower' : pl.board ? 'board' : pl.quay ? 'quay' : 'rock');
export const crossingFloor = (road, pl) => {
  const kind = kindOf(pl);
  // The lanterns' frame: its posts stand on the walk under it, its beam is the floor.
  if (kind === 'pergola') return pergolaSprite(pl.x + 10, pl.x + pl.w - 10);
  const top = kind === 'beam' ? Math.min(lineY(pl.x), lineY(pl.x + pl.w)) - 4 : kind === 'shore' || kind === 'meadow' ? pl.y - 90 : pl.y - 12;
  const bottom = kind === 'beam' ? pl.y + 24 : kind === 'board' ? pl.y + 80 : H + 36;
  const pad = kind === 'shore' ? 40 : kind === 'meadow' ? 60 : 24;
  return sprite(`crossing-${kind}${pl.x},${pl.y},${pl.w}`, [pl.x - pad, top, pl.w + pad * 2, bottom - top], (g) =>
    kind === 'shore' ? shore(g, pl) : kind === 'meadow' ? meadow(g, pl, road.goal.x) : kind === 'perch' ? perch(g, pl) : kind === 'pillar' ? pillar(g, pl) : kind === 'beam' ? beam(g, pl) : kind === 'tower' ? tower(g, pl) : kind === 'board' ? veranda(g, pl) : stone(g, pl, kind === 'rock'));
};

// ---------- Behind the floors and the props ----------
export function drawCrossingBack(g, road, camp, l, right, now) {
  if (l < 1440 && right > 650) stamp(g, wreckSprite());
  drawDressing(g, l, right);
  if (l < 5390 && right > 5350) stamp(g, hairpinSprite(), 5370, 419);
  if (right < LINE.x0 - 20 || l > LINE.x1 + 20) return;
  stamp(g, mastSprite(LINE.x0, LINE.y0, 270));
  stamp(g, mastSprite(LINE.x1, LINE.y1, 195));
  ropeLine(g, Array.from({ length: 41 }, (_, i) => {
    const x = LINE.x0 + ((LINE.x1 - LINE.x0) * i) / 40;
    return [x, lineY(x)];
  }), 3.6);
}

// ---------- His clan's land: houses and dressing (Adrian, Nov 14: ninja houses like Area 17's, more to look at) ----------
// Everything here is scenery: night blue and dark like Mae's hall, so it never reads as a floor. Baked once each; the live bits (petals,
// fireflies, the waterwheel) are a few short paths. Spots, sizes and colours mine.
const NIGHT = ['#141b2e', '#0a0f1c'];
const ROOF = ['#1a2238', '#0b101c'];

// A paper window: a frame and its grid, lit warm or dark.
function shoji(g, x, y, w, h, lit) {
  g.fillStyle = lit ? 'rgba(255,200,130,.55)' : 'rgba(120,130,150,.18)';
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(10,12,20,.8)';
  g.lineWidth = 1.2;
  g.strokeRect(x, y, w, h);
  g.beginPath();
  for (let k = 1; k < 3; k++) {
    g.moveTo(x + (w * k) / 3, y);
    g.lineTo(x + (w * k) / 3, y + h);
  }
  for (let k = 1; k < 4; k++) {
    g.moveTo(x, y + (h * k) / 4);
    g.lineTo(x + w, y + (h * k) / 4);
  }
  g.stroke();
}

// A curved roof from the front: ridge, hips falling concave to eaves turned up at the tips, tiles down its face.
function sweepRoof(g, ra, rb, y, ea, eb, ey, under) {
  const { fadeV } = EAVES_KIT;
  outlined(g, fadeV(g, y, under, ROOF[0], ROOF[1]), () => {
    g.moveTo(ra, y);
    g.lineTo(rb, y);
    g.quadraticCurveTo(rb + (eb - rb) * 0.35, ey - 3, eb, ey);
    g.quadraticCurveTo(eb + 10, ey - 2, eb + 14, ey - 12);
    g.quadraticCurveTo(eb + 12, under, eb - 4, under);
    g.lineTo(ea + 4, under);
    g.quadraticCurveTo(ea - 12, under, ea - 14, ey - 12);
    g.quadraticCurveTo(ea - 10, ey - 2, ea, ey);
    g.quadraticCurveTo(ra - (ra - ea) * 0.35, ey - 3, ra, y);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.lineWidth = 1;
  g.beginPath();
  for (let px = ea + 8; px < eb - 4; px += 7) {
    const u = (px - ea) / (eb - ea);
    g.moveTo(ra + (rb - ra) * u, y + 3);
    g.lineTo(px, ey + 1);
  }
  g.stroke();
  g.strokeStyle = 'rgba(244,226,176,.12)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(ra, y + 1);
  g.lineTo(rb, y + 1);
  g.stroke();
}

// A clan house: storeys of dark boards and paper windows, a sweeping roof on each, their crest under the top ridge. Its foot at (x, foot),
// w wide, `n` storeys, on a dark bank running down into the water. A `loft`: a little lookout on top with a lamp.
const houseSprite = (x, foot, w, n, loft = false) =>
  sprite(`crossing-house${x},${foot},${w},${n}`, [x - w / 2 - 50, foot - n * 82 - 90, w + 100, n * 82 + 100 + LAVA_Y + 12 - foot], (g) => {
    const { fadeV, seeded } = EAVES_KIT;
    const r = seeded(x * 3 + n);
    outlined(g, fadeV(g, foot - 6, LAVA_Y + 10, '#1a2030', '#080b12'), () => {
      g.moveTo(x - w / 2 - 44, LAVA_Y + 10);
      g.quadraticCurveTo(x - w / 2 - 30, foot - 4, x - w / 2, foot - 2);
      g.lineTo(x + w / 2, foot - 2);
      g.quadraticCurveTo(x + w / 2 + 30, foot - 4, x + w / 2 + 44, LAVA_Y + 10);
      g.closePath();
    }, 1.6);
    let y = foot;
    let half = w / 2;
    for (let k = 0; k < n; k++) {
      const top = y - 64;
      outlined(g, fadeV(g, top, y, NIGHT[0], NIGHT[1]), () => g.rect(x - half, top, half * 2, y - top), 1.6);
      for (let px = x - half + 14; px + 26 < x + half - 8; px += 36) shoji(g, px, top + 14, 24, 32, r() < 0.4);
      g.fillStyle = '#1a2236';
      for (let px = x - half; px <= x + half + 1; px += 36) g.fillRect(px - 2.5, top, 5, y - top);
      sweepRoof(g, x - half + 18, x + half - 18, top - 16, x - half - 16, x + half + 16, top + 2, top + 10);
      y = top - 16;
      half *= 0.78;
    }
    // The ridge, its curled ends, the crest under it.
    outlined(g, '#1e273d', () => g.rect(x - half - 6, y - 6, half * 2 + 12, 8), 1.6);
    for (const f of [-1, 1]) {
      outlined(g, '#141b2c', () => {
        const ex = x + f * (half + 6);
        g.moveTo(ex - f * 6, y + 2);
        g.quadraticCurveTo(ex + f * 4, y - 8, ex, y - 18);
        g.quadraticCurveTo(ex + f * 10, y - 22, ex + f * 12, y - 12);
        g.quadraticCurveTo(ex + f * 6, y - 8, ex + f * 4, y + 2);
        g.closePath();
      }, 1.6);
    }
    clanCrest(g, x, y + 22, 8);
    if (!loft) return;
    outlined(g, fadeV(g, y - 46, y - 6, NIGHT[0], NIGHT[1]), () => g.rect(x - 16, y - 46, 32, 40), 1.6);
    g.fillStyle = 'rgba(255,200,120,.75)';
    g.fillRect(x - 8, y - 38, 16, 14);
    sweepRoof(g, x - 8, x + 8, y - 60, x - 26, x + 26, y - 46, y - 40);
  });

// A torii: two black posts, the tie beam, the top beam curving up at its ends. Its feet at (x, foot).
const toriiSprite = (x, foot) =>
  sprite(`crossing-torii${x},${foot}`, [x - 90, foot - 170, 180, 176], (g) => {
    const { fadeV } = EAVES_KIT;
    for (const px of [x - 52, x + 52]) outlined(g, fadeV(g, foot - 150, foot, LACQUER[0], LACQUER[2]), () => g.rect(px - 6, foot - 150, 12, 150), 1.8);
    outlined(g, LACQUER[1], () => g.rect(x - 66, foot - 128, 132, 10), 1.6);
    outlined(g, fadeV(g, foot - 166, foot - 144, LACQUER[0], LACQUER[2]), () => {
      g.moveTo(x - 84, foot - 162);
      g.quadraticCurveTo(x, foot - 150, x + 84, foot - 162);
      g.lineTo(x + 78, foot - 146);
      g.quadraticCurveTo(x, foot - 138, x - 78, foot - 146);
      g.closePath();
    }, 1.8);
    g.fillStyle = 'rgba(244,226,176,.3)';
    g.fillRect(x - 70, foot - 158, 140, 1.4);
    outlined(g, '#1a1410', () => g.rect(x - 12, foot - 142, 24, 20), 1.2);
    clanCrest(g, x, foot - 132, 7);
  });

// Bamboo: a stand of tall jointed stalks and their leaves, dark green under the moon. Its foot at (x, foot).
const bambooSprite = (x, foot) =>
  sprite(`crossing-bamboo${x},${foot}`, [x - 60, foot - 300, 120, 304], (g) => {
    const r = EAVES_KIT.seeded(x);
    for (let k = 0; k < 7; k++) {
      const bx = x - 40 + k * 13 + r() * 6;
      const top = foot - 220 - r() * 70;
      const lean = (r() - 0.5) * 16;
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(bx, foot);
      g.lineTo(bx + lean, top);
      g.stroke();
      g.strokeStyle = k % 2 ? '#2c4a34' : '#355a3e';
      g.lineWidth = 4;
      g.stroke();
      g.fillStyle = INK;
      for (let jy = foot - 30; jy > top + 10; jy -= 34) g.fillRect(bx + lean * ((foot - jy) / (foot - top)) - 3, jy, 6, 1.6);
      g.fillStyle = '#2a4a32';
      for (let ly = top; ly < top + 90; ly += 14) {
        const lx = bx + lean * ((foot - ly) / (foot - top));
        g.beginPath();
        g.ellipse(lx + (k % 2 ? 10 : -10), ly, 11, 2.6, k % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

// A cherry: a dark crooked trunk, pink blossom in clumps. Its foot at (x, foot). Petals fall from it live.
const cherrySprite = (x, foot) =>
  sprite(`crossing-cherry${x},${foot}`, [x - 120, foot - 240, 240, 244], (g) => {
    const r = EAVES_KIT.seeded(x + 5);
    outlined(g, '#1b130d', () => {
      g.moveTo(x - 8, foot);
      g.bezierCurveTo(x - 2, foot - 60, x - 26, foot - 110, x - 4, foot - 150);
      g.lineTo(x + 8, foot - 146);
      g.bezierCurveTo(x - 10, foot - 110, x + 14, foot - 60, x + 8, foot);
      g.closePath();
    }, 2);
    g.lineCap = 'round';
    g.strokeStyle = '#1b130d';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x - 6, foot - 120);
    g.quadraticCurveTo(x - 50, foot - 140, x - 80, foot - 170);
    g.moveTo(x, foot - 140);
    g.quadraticCurveTo(x + 40, foot - 170, x + 76, foot - 180);
    g.stroke();
    g.lineCap = 'butt';
    for (const [cx, cy, s] of [[-80, -176, 30], [-40, -200, 36], [10, -206, 40], [60, -186, 32], [-10, -170, 30], [86, -160, 22], [-96, -150, 20]]) {
      outlined(g, '#c97a92', () => g.arc(x + cx, foot + cy, s, 0, Math.PI * 2), 2);
      for (let k = 0; k < 9; k++) {
        g.fillStyle = r() < 0.5 ? '#f2b8c8' : '#a85c74';
        g.beginPath();
        g.arc(x + cx + (r() - 0.5) * s * 1.4, foot + cy + (r() - 0.5) * s * 1.2, 3 + r() * 5, 0, Math.PI * 2);
        g.fill();
      }
    }
  });

// A clan banner: a tall pole, a long dark cloth with the crest in gold. Its foot at (x, foot).
const bannerSprite = (x, foot) =>
  sprite(`crossing-banner${x},${foot}`, [x - 6, foot - 170, 40, 174], (g) => {
    outlined(g, LACQUER[1], () => g.rect(x - 2.5, foot - 168, 5, 168), 1.4);
    outlined(g, GOLD, () => g.arc(x, foot - 168, 3, 0, Math.PI * 2), 1);
    outlined(g, '#16121a', () => g.rect(x + 3, foot - 160, 26, 92), 1.6);
    g.fillStyle = '#7a2a22';
    g.fillRect(x + 3, foot - 160, 26, 8);
    clanCrest(g, x + 16, foot - 120, 8);
  });

// A straw dummy on a post, his men's practice: two kunai still in it.
const dummySprite = (x, foot) =>
  sprite(`crossing-dummy${x},${foot}`, [x - 24, foot - 74, 48, 78], (g) => {
    outlined(g, LACQUER[1], () => g.rect(x - 2.5, foot - 70, 5, 70), 1.4);
    outlined(g, LACQUER[1], () => g.rect(x - 20, foot - 54, 40, 5), 1.4);
    outlined(g, '#8a7244', () => g.ellipse(x, foot - 40, 11, 16, 0, 0, Math.PI * 2), 1.6);
    outlined(g, '#8a7244', () => g.arc(x, foot - 64, 8, 0, Math.PI * 2), 1.6);
    g.strokeStyle = 'rgba(40,28,12,.6)';
    g.lineWidth = 1;
    g.beginPath();
    for (const dy of [-48, -40, -32]) {
      g.moveTo(x - 9, foot + dy);
      g.lineTo(x + 9, foot + dy);
    }
    g.stroke();
    for (const [kx, ky, a] of [[x + 4, foot - 44, -0.4], [x - 3, foot - 62, 0.3]]) {
      g.save();
      g.translate(kx, ky);
      g.rotate(a);
      outlined(g, '#b8bcc6', () => g.rect(0, -1.2, 10, 2.4), 1);
      outlined(g, INK, () => g.rect(10, -1.6, 7, 3.2), 0.8);
      g.restore();
    }
  });

// A watchtower behind the dawn rock: four timber legs, a railed platform, a little roof, a lamp lit.
const watchSprite = (x, foot) =>
  sprite(`crossing-watch${x},${foot}`, [x - 50, foot - 260, 100, 264], (g) => {
    for (const px of [x - 30, x + 30]) RIG_KIT.timber(g, px - 4, foot - 200, 8, 200, true);
    g.strokeStyle = LACQUER[1];
    g.lineWidth = 3;
    g.beginPath();
    for (let y = foot - 40; y > foot - 200; y -= 50) {
      g.moveTo(x - 30, y);
      g.lineTo(x + 30, y - 40);
      g.moveTo(x + 30, y);
      g.lineTo(x - 30, y - 40);
    }
    g.stroke();
    RIG_KIT.timber(g, x - 40, foot - 204, 80, 8, true);
    outlined(g, NIGHT[0], () => g.rect(x - 32, foot - 236, 64, 32), 1.6);
    g.fillStyle = 'rgba(255,200,120,.8)';
    g.fillRect(x - 6, foot - 228, 12, 14);
    sweepRoof(g, x - 14, x + 14, foot - 254, x - 40, x + 40, foot - 238, foot - 232);
  });

// Where everything stands. Houses and trees stand on the far bank, their feet behind the floors.
const HOUSES = [[1960, 400, 220, 1], [2450, 400, 280, 2], [3210, 400, 240, 2, true], [4340, 400, 380, 2], [5480, 400, 240, 1], [7130, 400, 280, 2, true]];
const TORII = [[1990, 420], [5500, 420]];
const BAMBOO = [[2205, 496], [3435, 496], [6435, 496], [7955, 496], [8985, 496]];
const CHERRY = [[2695, 496], [5245, 496]];
const BANNERS = [[1880, 420], [2590, 420], [3330, 420], [4130, 420], [4555, 420], [5610, 420], [5820, 345]];
const DUMMIES = [[5980, 345], [6700, 345], [8200, 345]];
const WATCH = [9550, 270];
const WHEEL = { x: 7375, y: 480, r: 30 };

function drawDressing(g, l, right) {
  const near = (x, w = 200) => x + w > l && x - w < right;
  for (const [x, foot, w, n, loft] of HOUSES) if (near(x, w)) stamp(g, houseSprite(x, foot, w, n, loft));
  for (const [x, foot] of CHERRY) if (near(x, 140)) stamp(g, cherrySprite(x, foot));
  for (const [x, foot] of BAMBOO) if (near(x, 80)) stamp(g, bambooSprite(x, foot));
  if (near(WATCH[0], 60)) stamp(g, watchSprite(WATCH[0], WATCH[1]));
  for (const [x, foot] of TORII) if (near(x, 100)) stamp(g, toriiSprite(x, foot));
  for (const [x, foot] of BANNERS) if (near(x, 40)) stamp(g, bannerSprite(x, foot));
  for (const [x, foot] of DUMMIES) if (near(x, 30)) stamp(g, dummySprite(x, foot));
}

// The live dressing: blossom falling off the cherries, fireflies over the water, the waterwheel by the valley house turning.
const PETAL_COLORS = ['#f2b8c8', '#e89aae'];
const FLIES = Array.from({ length: 18 }, (_, i) => [((i * 977) % 1000) / 1000, ((i * 571) % 1000) / 1000, i * 1.7]);
function drawDressingLive(g, l, right, now) {
  for (const [cx, foot] of CHERRY) {
    if (cx + 300 < l || cx - 300 > right) continue;
    for (let k = 0; k < 10; k++) {
      const u = ((now * 0.00012 + k * 0.137) % 1 + 1) % 1;
      const x = cx - 90 + ((k * 53) % 180) + u * 140 + Math.sin(now * 0.002 + k) * 10;
      const y = foot - 200 + u * 230;
      g.fillStyle = PETAL_COLORS[k % 2];
      g.globalAlpha = 0.85 * (1 - u * 0.6);
      g.beginPath();
      g.ellipse(x, y, 3, 1.6, now * 0.003 + k, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  // Fireflies between the garden and the gorge, wherever you are.
  if (right > 1800 && l < 10500) {
    for (const [fx, fy, ph] of FLIES) {
      const x = l + fx * (right - l) + Math.sin(now * 0.0007 + ph) * 30;
      const y = 300 + fy * 170 + Math.sin(now * 0.0011 + ph * 2) * 14;
      g.globalAlpha = 0.35 + 0.35 * Math.sin(now * 0.004 + ph);
      g.fillStyle = '#f2e39c';
      g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
    }
    g.globalAlpha = 1;
  }
  if (WHEEL.x + 60 > l && WHEEL.x - 60 < right) {
    const a = now * 0.0012;
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(WHEEL.x, WHEEL.y, WHEEL.r, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#5a4026';
    g.lineWidth = 3;
    g.stroke();
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const b = a + (k * Math.PI) / 4;
      g.moveTo(WHEEL.x, WHEEL.y);
      g.lineTo(WHEEL.x + Math.cos(b) * (WHEEL.r + 6), WHEEL.y + Math.sin(b) * (WHEEL.r + 6));
    }
    g.stroke();
    outlined(g, LACQUER[1], () => g.arc(WHEEL.x, WHEEL.y, 5, 0, Math.PI * 2), 1.2);
  }
}

// ---------- The waterfall (Adrian, Nov 14: no water suddenly becoming clouds; then: smoother) ----------
// The river runs under the dawn rock and pours off the gorge's lip into the cloud sea: art.js draws the water left of x and the clouds
// right of it, and this the fall between them. Two sheets scroll down at two speeds; each is a seamless tile (its streaks wrap top to
// bottom) with soft sides, so nothing jumps or shows an edge. A curl over the lip, white mist where it meets the clouds.
export const FALL_TILE = 160;
export const fallSheet = (w, seed, a) =>
  sprite(`crossing-fall${w},${seed}`, [-w / 2, 0, w, FALL_TILE], (g) => {
    const r = EAVES_KIT.seeded(seed);
    const s = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    s.addColorStop(0, 'rgba(190,210,230,0)');
    s.addColorStop(0.2, `rgba(205,222,238,${a * 0.7})`);
    s.addColorStop(0.5, `rgba(225,236,246,${a})`);
    s.addColorStop(0.8, `rgba(205,222,238,${a * 0.7})`);
    s.addColorStop(1, 'rgba(190,210,230,0)');
    g.fillStyle = s;
    g.fillRect(-w / 2, 0, w, FALL_TILE);
    g.lineCap = 'round';
    for (let k = 0; k < w / 3; k++) {
      const x = -w / 2 + 4 + r() * (w - 8);
      const y = r() * FALL_TILE;
      const len = 30 + r() * 60;
      g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.45})`;
      g.lineWidth = 1 + r() * 1.4;
      // Drawn twice, a tile apart, so a streak running off the bottom comes back in at the top.
      for (const dy of [0, -FALL_TILE]) {
        g.beginPath();
        g.moveTo(x, y + dy);
        g.lineTo(x, y + dy + len);
        g.stroke();
      }
    }
  });
export const mistPuff = () =>
  sprite('crossing-mistpuff', [-40, -40, 80, 80], (g) => {
    const p = g.createRadialGradient(0, 0, 2, 0, 0, 40);
    p.addColorStop(0, 'rgba(240,244,248,.9)');
    p.addColorStop(0.6, 'rgba(225,232,240,.45)');
    p.addColorStop(1, 'rgba(220,228,236,0)');
    g.fillStyle = p;
    g.fillRect(-40, -40, 80, 80);
  });
export function drawWaterfall(g, x, t) {
  const top = LAVA_Y - 3;
  // Over the lip: the river's edge bending down.
  g.fillStyle = 'rgba(215,228,240,.55)';
  g.beginPath();
  g.moveTo(x - 34, top - 2);
  g.quadraticCurveTo(x - 6, top - 5, x + 4, top + 6);
  g.lineTo(x - 2, top + 12);
  g.quadraticCurveTo(x - 12, top + 2, x - 34, top + 3);
  g.closePath();
  g.fill();
  // Only below the lip: the tiles scroll in from above it.
  g.save();
  g.beginPath();
  g.rect(x - 40, top + 4, 90, 300);
  g.clip();
  for (const [w, seed, a, speed, dx] of [[64, 31, 0.55, 0.19, 6], [44, 57, 0.8, 0.3, 4]]) {
    const off = (t * speed) % FALL_TILE;
    const sheet = fallSheet(w, seed, a);
    for (let k = -1; k < 2; k++) stamp(g, sheet, x + dx, top + 4 + off + k * FALL_TILE);
  }
  g.restore();
  // Mist where it goes into the clouds, and spray rising off it.
  for (let k = 0; k < 9; k++) {
    const u = (((t * 0.0002 + k / 9) % 1) + 1) % 1;
    g.save();
    g.globalAlpha = 0.55 * Math.sin(u * Math.PI);
    g.translate(x + 6 + Math.sin(k * 2.3 + t * 0.0008) * 22 * (0.5 + u), LAVA_Y + 34 - u * 90);
    const s = 0.45 + u * 0.6;
    g.scale(s * 1.3, s);
    stamp(g, mistPuff());
    g.restore();
  }
  g.globalAlpha = 1;
}

// The gorge's low beams (`crumble`, the room's crack clocks in `cr`): shaking harder until they let go, then dropping away; back once
// mended. Not baked with the other floors (art.js skips `crumble` ones).
function drawBeams(g, road, camp, l, right, now) {
  let i = -1;
  for (const pl of road.platforms) {
    if (!pl.crumble) continue;
    i++;
    if (pl.x + pl.w < l || pl.x > right) continue;
    const s = camp?.cr?.[i] ?? 0;
    const fell = -s;
    if (s < 0 && fell > 24) continue;
    g.save();
    if (s < 0) {
      g.globalAlpha = 1 - fell / 24;
      g.translate(0, fell * fell * 0.5);
    } else if (s > 0) g.translate(Math.sin(now * 0.09) * 2.4 * (s / pl.wait), (s / pl.wait) ** 2 * 3);
    stamp(g, crossingFloor(road, pl));
    g.restore();
  }
}

// ---------- The live layer ----------
export function drawCrossingLive(g, road, camp, l, right, tick, mix, now) {
  if (l < 1440 && right > 650) {
    const flame = flameSprite();
    FIRES.forEach(([x, y, s], i) => {
      const flick = 0.75 + 0.25 * Math.abs(Math.sin(now * 0.011 + i * 1.9));
      g.save();
      g.translate(x, y);
      g.scale(s * (0.92 + 0.08 * Math.sin(now * 0.019 + i)), s * flick * 1.1);
      stamp(g, flame);
      g.restore();
    });
  }
  if (l < 1800) drawWreck(g, road, camp, now);
  (road.lanterns ?? []).forEach((ln, i) => {
    if (!(camp?.lu?.[i] ?? 1) || ln.x < l || ln.x > right) return;
    const sway = Math.sin(now * 0.0016 + i * 1.7) * 2;
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(ln.x, 316);
    g.lineTo(ln.x + sway, ln.y - 14);
    g.stroke();
    stamp(g, lanternSprite(), ln.x + sway, ln.y);
  });
  // A swap man's log, where your shot landed, dropping away.
  for (const [x, y, t] of camp?.sl ?? []) {
    g.save();
    g.globalAlpha = Math.max(0, 1 - t / 45);
    g.translate(x, y - 16 + t * t * 0.08);
    g.rotate(0.4 + t * 0.12);
    stamp(g, logSprite(40, 12));
    g.restore();
  }
  drawDressingLive(g, l, right, now);
  drawBeams(g, road, camp, l, right, now);
  drawWalks(g, road, camp, l, right, now);
}

// ---------- Over everyone: the smoke ----------
// A soft grey puff, baked once; each cloud is a few of them, drawn over whoever is inside, so they're hidden (the room doesn't hide them).
const puffSprite = () =>
  sprite('crossing-puff', [-40, -40, 80, 80], (g) => {
    const p = g.createRadialGradient(0, 0, 4, 0, 0, 40);
    p.addColorStop(0, 'rgba(150,152,160,.95)');
    p.addColorStop(0.6, 'rgba(110,112,122,.7)');
    p.addColorStop(1, 'rgba(90,92,104,0)');
    g.fillStyle = p;
    g.fillRect(-40, -40, 80, 80);
  });
const PUFFS = [[-40, -18, 0.9], [-10, -34, 1.1], [26, -20, 1], [0, -8, 1.2], [44, -6, 0.8], [-52, -2, 0.7], [16, -52, 0.8]];
export function drawCrossingOver(g, road, camp, now) {
  for (const [x, y, t] of camp?.sm ?? []) {
    const life = Math.min(1, t / 4) * Math.min(1, (CLOUD_LIFE - t) / 25);
    const grow = 0.7 + 0.3 * Math.min(1, t / 10);
    PUFFS.forEach(([dx, dy, s], i) => {
      const drift = Math.sin(now * 0.0012 + i * 2.1) * 4;
      g.save();
      g.globalAlpha = life * 0.92;
      g.translate(x + (dx * CLOUD_R) / 60 + drift, y + dy - t * 0.05);
      g.scale(s * grow, s * grow);
      stamp(g, puffSprite());
      g.restore();
    });
  }
  g.globalAlpha = 1;
}
