// Lantern Row's market embankment (Dec 12, Adrian's pick "Embankment": the Night Market's giant raised wall made a fitted-stone
// embankment, the floors where they are). Laid over townground.js's wall, which is left as it is (shared with the middle's session):
//  - buttresses along the market's raised wall: battered piers of dressed stone standing out of the face (front a plane nearer than
//    the wall's, the side facing the screen's middle drawn live, a sloped capstone), each casting the moon's shade to its left;
//  - the stairs of two or more steps (up to the market at 1960, down from it at 3990): a stone cheek wall in front of the steps whose
//    coping runs along their inner corners, so the treads read as one stair above it, not blocks stacked; a newel post at its foot.
// Every shape, colour and number here is mine, unseen by Adrian.
import { sprite, stamp } from './heroes.js';
import { seeded } from './paint.js';
import { DZ, OVER, pr, onPlane } from './depth.js';
import { LAVA_Y, townLanternSprite } from './art.js';
import { addTownLight } from './townlight.js';
import { townFloors, townMarks, wallPicture } from './townground.js';
import { WALL_W } from './sim.js';

const FOOT = () => LAVA_Y + 40;
// campaign.js `STEP` (half the old 38 since Dec 17).
const STEP = 19;
const WATER = 492;
// How far a pier stands out of the wall (z), its width at the top and at the foot.
const PROJ = 12;
const P_TOP = 30;
const P_BOT = 52;
// townground.js's stone, so the piers are the wall's own.
const LIT = [96, 101, 112];
const DK = [40, 44, 54];
const MORTAR = '#15171c';
const rgb = (c, k = 1) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v * k)))).join(',')})`;
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const ell = (g, c, x, y, rx, ry) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  g.fill();
};

// One dressed stone: its own tone, a lit top-left edge and a shaded foot, rounded arrises.
function stone(g, r, x, y, w, h, u, k = 1) {
  if (w < 3 || h < 3) return;
  const c = mix(LIT, DK, Math.min(1, u * 0.85));
  g.fillStyle = rgb(c, (0.86 + r() * 0.24) * k);
  g.beginPath();
  g.roundRect(x, y, w, h, 2.4);
  g.fill();
  g.fillStyle = 'rgba(206,212,226,.13)';
  g.beginPath();
  g.roundRect(x + 1.2, y + 0.8, w - 2.4, Math.min(2.2, h * 0.25), 1.2);
  g.fill();
  g.fillStyle = 'rgba(6,8,14,.3)';
  g.beginPath();
  g.roundRect(x + 1.2, y + h - 2.6, w - 2.4, 1.9, 1);
  g.fill();
  if (r() < 0.25) ell(g, 'rgba(96,120,70,.32)', x + r() * w, y + h - 2, 2 + r() * 4, 1.2);
}
// Courses of dressed stone over a shape already clipped: long and short stones by turns at the ends, so corners are quoins.
function ashlar(g, r, x0, x1, y0, y1, top) {
  let row = 0;
  for (let y = y0; y < y1; row++) {
    const h = 14 + r() * 7 + ((y - top) / 260) * 6;
    let x = x0 - (row % 2 ? 0 : 14 + r() * 10);
    while (x < x1) {
      const w = 26 + r() * 34;
      stone(g, r, x + 1, y + 1, w - 2, h - 2, (y - top) / (WATER - top + 40));
      x += w;
    }
    y += h;
  }
}
// The wet foot: darker to the water, a weed line.
function wetFoot(g, r, x0, x1, top) {
  const y = WATER - 34;
  const f = g.createLinearGradient(0, y, 0, WATER + 6);
  f.addColorStop(0, 'rgba(6,10,16,0)');
  f.addColorStop(1, 'rgba(6,10,16,.62)');
  g.fillStyle = f;
  g.fillRect(x0, y, x1 - x0, FOOT() - y);
  for (let x = x0; x < x1; x += 4) ell(g, r() < 0.5 ? 'rgba(52,74,44,.6)' : 'rgba(80,100,52,.45)', x + r() * 3, WATER - 9 - r() * 5, 2.4 + r() * 3, 1.1);
}

// ---------- The piers ----------
const half = (y, H) => (P_TOP + (P_BOT - P_TOP) * Math.max(0, Math.min(1, y / H))) / 2;
// A pier's front in world heights (y0 its capstone's top, the foot H below), x round its middle.
const pierSprite = (y0, H, v) =>
  sprite(`tbpier${y0},${H},${v}`, [-P_BOT / 2 - 6, y0 - 4, P_BOT + 12, H + 8], (g) => {
    const r = seeded(4400 + H * 7 + v * 131);
    const hw0 = half(0, H);
    // Quoins: whole stones the pier's width by turns with three, the long ones standing a little proud, so the edges follow the
    // stones and are never a ruled line (round 3).
    let row = 0;
    for (let y = y0 + 11; y < y0 + H; row++) {
      const h = Math.min(y0 + H - y, 15 + r() * 6 + ((y - y0) / H) * 7);
      const hw = half(y - y0 + h / 2, H) + (row % 2 ? 2.5 + r() * 1.5 : -0.5);
      g.fillStyle = MORTAR;
      g.beginPath();
      g.roundRect(-hw - 0.8, y - 0.4, hw * 2 + 1.6, h + 0.8, 2);
      g.fill();
      const cuts = row % 2 ? [-hw, (r() - 0.5) * 8, hw] : [-hw, -hw * 0.45 + (r() - 0.5) * 4, hw * 0.4 + (r() - 0.5) * 4, hw];
      for (let i = 0; i < cuts.length - 1; i++) stone(g, r, cuts[i] + 1, y + 1, cuts[i + 1] - cuts[i] - 2, h - 2, (y - 228) / (WATER - 228), 1.22);
      // The moon on each stone's right end.
      g.fillStyle = 'rgba(196,204,222,.24)';
      g.beginPath();
      g.roundRect(hw - 2.6, y + 1.5, 1.4, h - 3.5, 0.7);
      g.fill();
      y += h;
    }
    // The shades below go on the stones only.
    g.save();
    g.globalCompositeOperation = 'source-atop';
    // The capstone's shade on the stones under it; the side away from the moon a touch darker.
    const sh = g.createLinearGradient(0, y0 + 10, 0, y0 + 26);
    sh.addColorStop(0, 'rgba(6,8,14,.45)');
    sh.addColorStop(1, 'rgba(6,8,14,0)');
    g.fillStyle = sh;
    g.fillRect(-P_BOT, y0 + 10, P_BOT * 2, 16);
    const sd = g.createLinearGradient(-P_BOT / 2, 0, P_BOT / 2, 0);
    sd.addColorStop(0, 'rgba(6,8,16,.28)');
    sd.addColorStop(0.6, 'rgba(6,8,16,0)');
    g.fillStyle = sd;
    g.fillRect(-P_BOT, y0, P_BOT * 2, H);
    wetFoot(g, r, -P_BOT, P_BOT, 0);
    g.restore();
    // The capstone: a little wider, rounded, its top edge the brightest line.
    const cw = hw0 + 3.5;
    g.fillStyle = rgb(LIT, 0.92);
    g.beginPath();
    g.roundRect(-cw, y0 + 2, cw * 2, 9, 3);
    g.fill();
    g.fillStyle = 'rgba(214,220,232,.4)';
    g.beginPath();
    g.roundRect(-cw + 1.5, y0 + 2.2, cw * 2 - 3, 1.8, 1);
    g.fill();
    g.fillStyle = 'rgba(6,8,14,.4)';
    g.beginPath();
    g.roundRect(-cw + 1, y0 + 9, cw * 2 - 2, 2, 1);
    g.fill();
  });
// Its lantern: an iron plate on the stone, an arm curled up and out, the paper lantern under a little cap. Origin at the plate.
const pierLamp = () =>
  sprite('tblamp', [-18, -12, 36, 54], (g) => {
    g.lineCap = 'round';
    for (const [c, w] of [['#07080c', 4.4], ['#3a3d46', 2.2]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 12);
      g.lineTo(0, -4);
      g.quadraticCurveTo(0, -9, 5, -8);
      g.stroke();
    }
    g.lineCap = 'butt';
    g.fillStyle = '#07080c';
    g.beginPath();
    g.moveTo(-11, 9);
    g.quadraticCurveTo(0, 0, 11, 9);
    g.closePath();
    g.fill();
    stamp(g, townLanternSprite(false), 0, 6);
  });
// The moon's shade a pier throws on the wall to its left: soft, no edge.
const castSprite = (H) =>
  sprite(`tbcast${H}`, [-40, 0, 40, H], (g) => {
    const f = g.createLinearGradient(-40, 0, 0, 0);
    f.addColorStop(0, 'rgba(6,8,16,0)');
    f.addColorStop(0.55, 'rgba(6,8,16,.3)');
    f.addColorStop(1, 'rgba(6,8,16,.56)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, 6);
    g.lineTo(-26, 22);
    g.lineTo(-38, H);
    g.lineTo(0, H);
    g.closePath();
    g.fill();
  });

// ---------- The stairs' cheek walls ----------
// Stairs of two steps or more, from the town's steps (campaign.js `townSteps`): [x0, x1, y at x0, y at x1] along their inner corners.
function stairsOf(road) {
  const st = [...road.town.steps].sort((p, q) => p.x - q.x);
  const out = [];
  for (let i = 0; i < st.length; ) {
    let j = i;
    while (j + 1 < st.length && st[j + 1].x === st[j].x + WALL_W && Math.abs(st[j + 1].top - st[j].top) === STEP) j++;
    if (j > i) {
      const a = st[i];
      const z = st[j];
      out.push(z.top > a.top ? [a.x, z.x + WALL_W, a.top, z.top + STEP] : [a.x, z.x + WALL_W, a.top + STEP, z.top]);
    }
    i = j + 1;
  }
  return out;
}
// Dec 12 (/rate: its coping ran along the inner corners, so each step's front poked over it in a sawtooth): along the nosings, one step
// higher, so the wall hides the steps' fronts and only the treads show above it, as a stair behind its cheek wall does.
const cheekSprite = (road, [x0, x1, ya0, yb0], ya = ya0 - STEP, yb = yb0 - STEP) =>
  sprite(`tbcheek${x0}`, [-24, Math.min(ya, yb) - 26, x1 - x0 + 48, FOOT() - Math.min(ya, yb) + 26], (g) => {
    const r = seeded(5100 + x0);
    const w = x1 - x0;
    const down = yb > ya;
    const top = (x) => ya + ((yb - ya) * x) / w;
    // The face: from the slope down to the foot, a hair past each end.
    // Its upper end toothed into the rough wall, long and short stones by turns (a straight joint read as a ruled seam).
    const up = down ? -4 : w + 4;
    const teeth = [];
    for (let y = top(up) + 6, k = 0; y < FOOT(); y += 16 + ((y * 7) % 5), k++) teeth.push([up + (down ? -1 : 1) * (k % 2 ? 16 : 2), y]);
    const face = () => {
      g.beginPath();
      g.moveTo(-4, top(-4) + 6);
      g.lineTo(w + 4, top(w + 4) + 6);
      if (down) {
        g.lineTo(w + 4, FOOT());
        g.lineTo(-4, FOOT());
        for (const [x, y] of [...teeth].reverse()) {
          g.lineTo(x, y + 16);
          g.lineTo(x, y);
        }
      } else {
        for (const [x, y] of teeth) {
          g.lineTo(x, y);
          g.lineTo(x, y + 16);
        }
        g.lineTo(w + 4, FOOT());
        g.lineTo(-4, FOOT());
      }
      g.closePath();
    };
    g.fillStyle = MORTAR;
    face();
    g.fill();
    g.save();
    face();
    g.clip();
    // The wall's own stones, joint for joint (round 4: ashlar here read as a third kind of stone beside the rough wall).
    g.translate(-x0, 0);
    wallPicture(g, road, Math.min(ya, yb) - 8, x0 - 24, x1 + 24);
    g.translate(x0, 0);
    g.restore();
    // The coping along the slope: long stones, the top edge lit, a shade under.
    const cope = (y0, k) => {
      g.beginPath();
      g.moveTo(-4, top(-4) + y0);
      g.lineTo(w + 4, top(w + 4) + y0);
      g.lineTo(w + 4, top(w + 4) + y0 + k);
      g.lineTo(-4, top(-4) + y0 + k);
      g.closePath();
    };
    g.fillStyle = 'rgba(6,8,14,.4)';
    cope(8, 4);
    g.fill();
    g.fillStyle = rgb(LIT, 0.95);
    cope(-2, 10);
    g.fill();
    g.fillStyle = 'rgba(214,220,232,.38)';
    cope(-2, 1.8);
    g.fill();
    g.strokeStyle = MORTAR;
    g.lineWidth = 1.2;
    for (let x = 30 + r() * 20; x < w - 10; x += 40 + r() * 20) {
      g.beginPath();
      g.moveTo(x, top(x) - 1.5);
      g.lineTo(x, top(x) + 7.5);
      g.stroke();
    }
    // The newel at the stair's foot: a square post, capped.
    const nx = down ? w - 2 : 2;
    const ny = down ? yb : ya;
    g.fillStyle = MORTAR;
    g.beginPath();
    g.roundRect(nx - 12, ny - 20, 24, FOOT() - ny + 20, 2);
    g.fill();
    g.save();
    g.beginPath();
    g.rect(nx - 12, ny - 12, 24, FOOT() - ny + 12);
    g.clip();
    ashlar(g, r, nx - 14, nx + 14, ny - 12, FOOT(), ny - 40);
    wetFoot(g, r, nx - 12, nx + 12, 0);
    g.restore();
    g.fillStyle = rgb(LIT, 0.98);
    g.beginPath();
    g.roundRect(nx - 14, ny - 22, 28, 10, 3);
    g.fill();
    g.fillStyle = 'rgba(214,220,232,.42)';
    g.beginPath();
    g.roundRect(nx - 12.5, ny - 21.8, 25, 2, 1);
    g.fill();
    g.fillStyle = 'rgba(6,8,14,.42)';
    g.beginPath();
    g.roundRect(nx - 12, ny - 12, 24, 3, 1);
    g.fill();
  });

// ---------- Where they go: once per road ----------
function plan(road) {
  if (road.town.bank) return road.town.bank;
  const floors = townFloors(road);
  const drains = townMarks(road).filter((m) => m.k === 'drain').map((m) => m.x);
  const stairs = stairsOf(road);
  const r = seeded(6611);
  const piers = [];
  for (const f of floors) {
    // The market's raised wall only (the yard's and Inn Row's steps are a storey or less).
    if (f.stair || f.y > 320 || f.x1 - f.x0 < 200) continue;
    for (let x = f.x0 + 120 + r() * 60; x < f.x1 - 110; x += 280 + r() * 110) {
      if (drains.some((d) => Math.abs(d - x) < 50) || stairs.some(([a, b]) => x > a - 70 && x < b + 70)) continue;
      piers.push({ x: Math.round(x), y: f.y, H: Math.round(FOOT() - f.y - 30), v: piers.length % 3, lamp: piers.length % 2 === 0 });
    }
  }
  // Dec 17: a lantern on an iron arm on every other pier, its light on the stones and down on the water (the wall was one dead dark band).
  for (const o of piers) if (o.lamp) addTownLight({ x: o.x, y: o.y + 76, r: 130, ry: 96, color: '255,186,108', k: 0.9 });
  road.town.bank = { piers, stairs };
  return road.town.bank;
}

// ---------- Drawing: after townground.js's ground, before the houses ----------
export function drawTownBank(g, road, view) {
  const P = plan(road);
  const vx = view.l + view.w / 2;
  const l = view.l - 80;
  const rt = view.l + view.w + 80;
  for (const o of P.piers) {
    if (o.x + 60 < l || o.x - 60 > rt) continue;
    const vy = o.y - OVER;
    const y0 = o.y + 26;
    onPlane(g, vx, -DZ, () => stamp(g, castSprite(o.H), o.x - half(0, o.H), y0), vy);
    // The side that faces the screen's middle, from the wall out to the pier's front.
    const s = o.x < vx ? 1 : -1;
    const edge = (y) => o.x + s * half(y - y0, o.H);
    const a = pr(vx, edge(y0 + 10), y0 + 10, -DZ - PROJ, vy);
    const b = pr(vx, edge(FOOT()), FOOT(), -DZ - PROJ, vy);
    const c = pr(vx, edge(FOOT()), FOOT(), -DZ, vy);
    const d = pr(vx, edge(y0 + 10), y0 + 10, -DZ, vy);
    g.fillStyle = s > 0 ? '#5e626e' : '#1e2129';
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(c[0], c[1]);
    g.lineTo(d[0], d[1]);
    g.closePath();
    g.fill();
    // The capstone's top, seen from above, back to the wall.
    const cw = half(0, o.H) + 3.5;
    const t1 = pr(vx, o.x - cw, y0 + 2, -DZ - PROJ, vy);
    const t2 = pr(vx, o.x + cw, y0 + 2, -DZ - PROJ, vy);
    const t3 = pr(vx, o.x + cw - 2, y0 - 4, -DZ, vy);
    const t4 = pr(vx, o.x - cw + 2, y0 - 4, -DZ, vy);
    g.fillStyle = '#6a6e7a';
    g.beginPath();
    g.moveTo(t1[0], t1[1]);
    g.lineTo(t2[0], t2[1]);
    g.lineTo(t3[0], t3[1]);
    g.lineTo(t4[0], t4[1]);
    g.closePath();
    g.fill();
    onPlane(g, vx, -DZ - PROJ, () => stamp(g, pierSprite(y0, o.H, o.v), o.x, 0), vy);
    if (o.lamp) onPlane(g, vx, -DZ - PROJ - 6, () => stamp(g, pierLamp(), o.x, y0 + 20), vy);
  }
  for (const s of P.stairs) {
    const [x0, x1, ya, yb] = s;
    if (x1 + 40 < l || x0 - 40 > rt) continue;
    onPlane(g, vx, -DZ - 2, () => stamp(g, cheekSprite(road, s), x0, 0), (ya + yb) / 2 - OVER);
  }
}
