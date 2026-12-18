// Area 3's end, The Boss's speakeasy (Nov 17, Adrian: "Last Call", docs/hotel.md): his hideout past the winery's cellar wall, in the same
// brick. Adrian's layout (his sketch, Nov 17): the wall you blow on the left; the door his men come through; a gap with a short bridge over
// it; the long table where all the talk happens; the door he runs out of; a second gap; two layers at most. Mine, unconfirmed: everything
// it's made of. Left to right: the breach in the brick; the men's oak door under an iron gallery; the old cistern under the room with its
// catwalk bridge, the end planks long gone, black water far down; the green silk bay with a gold frame (what the winery's hole glimpses);
// the long walnut table under a hanging oak cask beam with two green lamps; the mirrored back bar, THE CROWN in gilt, the gin at its right
// end (the hidden chest); the smugglers' door under a bottle shelf; the drain; his contraband casks. Over it all three brick barrel bays on
// piers, the hotel's footings in section above.
// The chase's basement is basement.js.
// Imports only paint.js and cellar.js (art.js bakes the fight's picture from here), never a body: the bodies are lastcall.js's.
import { canvas, glow, light, ink, line, oval, poly, seeded, vgrad, hgrad, mix, TAU, INK } from './paint.js';
import { BRASS, brickWall, brickFill, weather, cask, rack, crate, stencil, caged, TB, TF, DUCT_BACK, DUCT_FRONT, parquetTop } from './cellar.js';
import { yAt, sOf, roomVY, DZ } from './depth.js';

const FONT = (s, w = 800) => `${w} ${s}px Sora, system-ui, sans-serif`;
const WALNUT = '#3a2214';
const WALNUT_D = '#22140c';
const SILK = '#16281e';
const GILT = '#c9a24a';

// The room in arena units (sim.js 'The Speakeasy' holds the floors; this is what they're drawn as).
export const SP = {
  F: 420,
  // The left wall in section (the one you blow), the breach through it, its sill.
  WL: [-46, 30],
  SILL: 404,
  WR: [940, 1010],
  SPRING: 220,
  CROWN: 96,
  piers: [300, 640],
  // Nov 17 (Adrian: one floor in the middle, the table and the chandelier on it, all centred under THE CROWN; nothing else to stand on):
  // the cistern runs from the breach to the floor, the drain from the floor to the right wall. The men's door, its gallery, the bridge and
  // the landing past the drain are gone.
  gap1: [30, 240],
  table: [420, 610, 385],
  // The Boss sits at the right end, the Illusionist's (empty) chair at the left (Adrian, Nov 17, third pass).
  bossChair: 628,
  euanChair: 404,
  beam: [460, 570, 310],
  lamps: [482, 548],
  bar: [392, 630],
  gin: [594, 630],
  // His door (Nov 27, Adrian: taller): 110 high, the bottle shelf over its keystone.
  doorR: [686, 746, 310],
  shelf: [660, 780, 283],
  gap2: [790, 940],
  // The cistern's water and the drain's dark, far down.
  WATER: 520,
  sconces: [[300, 286], [640, 286]],
  gramophone: 444,
};
const F = SP.F;
const bayEdges = [SP.WL[1], ...SP.piers, SP.WR[0]];

// The breach once blown: ragged, from the sill up, through the wall's whole thickness.
export const BREACH = (() => {
  const r = seeded(4310);
  const top = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    top.push([mix(SP.WL[0] - 4, SP.WL[1] + 4, u) + (i % 12 ? (r() - 0.5) * 5 : 0), 312 - Math.sin(u * Math.PI) * 18 - r() * 16]);
  }
  return top;
})();

// ---------- Pieces ----------
// A barrel bay over the back wall between two piers: the vault going away, the arch ring in voussoirs, a dressed keystone.
function bay(g, r, x0, x1) {
  const mid = (x0 + x1) / 2;
  const cy = SP.CROWN - 70;
  g.save();
  g.beginPath();
  g.moveTo(x0, SP.SPRING);
  g.quadraticCurveTo(mid, cy, x1, SP.SPRING);
  g.lineTo(x1, -80);
  g.lineTo(x0, -80);
  g.closePath();
  g.clip();
  g.fillStyle = vgrad(g, -40, SP.SPRING, [[0, '#040303'], [1, '#100a08']]);
  g.fillRect(x0, -80, x1 - x0, SP.SPRING + 80);
  g.strokeStyle = 'rgba(86,48,32,.32)';
  g.lineWidth = 0.7;
  for (let k = 1; k < 10; k++) {
    g.beginPath();
    g.moveTo(x0, SP.SPRING - k * 3);
    g.quadraticCurveTo(mid, cy + k * 14, x1, SP.SPRING - k * 3);
    g.stroke();
  }
  // Damp streaks down the soffit, saltpetre in the courses.
  for (let i = 0; i < 9; i++) {
    const x = x0 + r() * (x1 - x0);
    g.fillStyle = vgrad(g, SP.CROWN - 10, SP.SPRING, [[0, 'rgba(160,170,150,.06)'], [1, 'rgba(160,170,150,0)']]);
    g.fillRect(x, SP.CROWN - 10, 3 + r() * 6, SP.SPRING - SP.CROWN);
  }
  g.restore();
  const n = Math.round((x1 - x0) / 7);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mid + u * u * x1;
    const by = (1 - u) * (1 - u) * SP.SPRING + 2 * (1 - u) * u * cy + u * u * SP.SPRING;
    const tx = 2 * (1 - u) * (mid - x0) + 2 * u * (x1 - mid);
    const ty = 2 * (1 - u) * (cy - SP.SPRING) + 2 * u * (SP.SPRING - cy);
    g.save();
    g.translate(bx, by);
    g.rotate(Math.atan2(ty, tx));
    const key = i === Math.round(n / 2);
    ink(g, key ? '#6e6656' : brickFill(r), () => g.rect(-(x1 - x0) / n / 2 - 0.3, -13, (x1 - x0) / n + 0.6, key ? 18 : 13), 0.45);
    g.restore();
  }
  g.strokeStyle = 'rgba(255,200,140,.18)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x0, SP.SPRING + 1);
  g.quadraticCurveTo(mid, cy + 1, x1, SP.SPRING + 1);
  g.stroke();
}
// A pier the bays spring from: brick, a stone impost, a plinth; it goes on down into the cistern where the floor isn't.
function pier(g, r, x, foot) {
  const w = 30;
  g.fillStyle = hgrad(g, x - w / 2 - 24, x - w / 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.38)']]);
  g.fillRect(x - w / 2 - 24, SP.SPRING + 8, 24, foot - SP.SPRING - 8);
  g.fillStyle = hgrad(g, x + w / 2, x + w / 2 + 32, [[0, 'rgba(0,0,0,.48)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x + w / 2, SP.SPRING + 8, 32, foot - SP.SPRING - 8);
  brickWall(g, r, x - w / 2, SP.SPRING + 8, x + w / 2, foot, 5, 10);
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, 'rgba(0,0,0,.45)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.52)']]);
  g.fillRect(x - w / 2, SP.SPRING + 8, w, foot - SP.SPRING - 8);
  ink(g, null, () => g.rect(x - w / 2, SP.SPRING + 8, w, foot - SP.SPRING - 8), 1.2);
  // 2.5D (Nov 22, second pass): the pier stands proud of the wall; its side toward the room's middle shows, in shadow, its courses running
  // back to the wall.
  {
    const d = x < 515 ? 1 : -1;
    const sx = x + (d * w) / 2;
    g.fillStyle = '#1c120c';
    g.beginPath();
    g.moveTo(sx, SP.SPRING + 8);
    g.lineTo(sx + d * 6, SP.SPRING + 4);
    g.lineTo(sx + d * 6, foot + TB);
    g.lineTo(sx, foot + TB + 3);
    g.closePath();
    g.fill();
    for (let y = SP.SPRING + 12; y < foot + TB; y += 5) line(g, 'rgba(0,0,0,.4)', 0.5, [[sx, y + 0.5], [sx + d * 6, y - 0.4]]);
  }
  ink(g, '#5c5446', () => g.rect(x - w / 2 - 5, SP.SPRING - 2, w + 10, 11), 1.1);
  g.fillStyle = 'rgba(255,240,210,.13)';
  g.fillRect(x - w / 2 - 5, SP.SPRING - 2, w + 10, 1.4);
  if (foot === F) {
    ink(g, '#4a4438', () => g.rect(x - w / 2 - 4, F - 14, w + 8, 14), 1.1);
    g.fillStyle = 'rgba(255,240,210,.1)';
    g.fillRect(x - w / 2 - 4, F - 14, w + 8, 1.2);
  }
}
// Walnut wainscot with raised panels, a brass rail along its top, scuffs at boot height.
function panelling(g, r, x0, x1, top = F - 66) {
  g.fillStyle = vgrad(g, top, F, [[0, '#3e2416'], [0.25, WALNUT], [1, '#160d08']]);
  g.fillRect(x0, top, x1 - x0, F - top);
  const n = Math.max(1, Math.round((x1 - x0) / 38));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const px = x0 + i * w;
    ink(g, '#2e1a0f', () => g.rect(px + 4, top + 8, w - 8, F - top - 20), 0.8);
    g.fillStyle = vgrad(g, top + 8, F - 12, [[0, 'rgba(255,200,140,.08)'], [1, 'rgba(0,0,0,.25)']]);
    g.fillRect(px + 7, top + 11, w - 14, F - top - 26);
    g.strokeStyle = 'rgba(217,180,90,.22)';
    g.lineWidth = 0.6;
    g.strokeRect(px + 8.5, top + 12.5, w - 17, F - top - 29);
    // The grain.
    for (let k = 0; k < 4; k++) line(g, 'rgba(0,0,0,.18)', 0.5, [[px + 10 + r() * (w - 20), top + 14], [px + 10 + r() * (w - 20), F - 16]]);
  }
  ink(g, BRASS, () => g.rect(x0, top - 3, x1 - x0, 3.4), 0.8);
  g.fillStyle = 'rgba(255,236,190,.45)';
  g.fillRect(x0, top - 3, x1 - x0, 0.9);
  ink(g, '#120a06', () => g.rect(x0, F - 9, x1 - x0, 9), 0.8);
  for (let i = 0; i < (x1 - x0) / 30; i++) {
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x0 + r() * (x1 - x0), F - 22 - r() * 16, 3 + r() * 8, 1 + r() * 1.5);
  }
}
// Dark green silk in panels between gilt beads: a damask that only shows where the light rakes it.
function silk(g, r, x0, x1, y0, y1) {
  g.fillStyle = vgrad(g, y0, y1, [[0, '#0a120d'], [0.6, SILK], [1, '#0e1a13']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.strokeStyle = 'rgba(120,160,120,.07)';
  g.lineWidth = 0.7;
  for (let y = y0 + 6; y < y1; y += 22) {
    for (let x = x0 + ((y / 22) % 2) * 11; x < x1; x += 22) {
      g.beginPath();
      g.moveTo(x, y - 7);
      g.quadraticCurveTo(x + 6, y, x, y + 7);
      g.quadraticCurveTo(x - 6, y, x, y - 7);
      g.stroke();
      oval(g, 'rgba(140,180,130,.05)', x, y, 1.2, 1.2);
    }
  }
  for (let x = x0; x < x1; x += 4) line(g, 'rgba(0,0,0,.08)', 0.5, [[x, y0], [x, y1]]);
  g.restore();
  for (const x of [x0 + 1, x1 - 1]) line(g, GILT, 1.2, [[x, y0], [x, y1]]);
  void r;
}
// A gilt frame on the wall; inside, dark oil (a vineyard at night, its rows only a gleam). Original, mine.
function picture(g, r, x, y, w, h) {
  oval(g, 'rgba(0,0,0,.4)', x + w / 2 + 3, y + h + 4, w * 0.55, 4);
  ink(g, '#8a6a2a', () => g.rect(x - 5, y - 5, w + 10, h + 10), 1.2);
  g.strokeStyle = 'rgba(255,230,160,.4)';
  g.lineWidth = 0.7;
  g.strokeRect(x - 3, y - 3, w + 6, h + 6);
  g.fillStyle = vgrad(g, y, y + h, [[0, '#0d1418'], [0.55, '#1a1c16'], [1, '#0e0a08']]);
  g.fillRect(x, y, w, h);
  oval(g, 'rgba(240,226,180,.4)', x + w * 0.72, y + h * 0.22, 2.4, 2.4);
  g.fillStyle = '#0a0806';
  g.beginPath();
  g.moveTo(x, y + h * 0.62);
  g.quadraticCurveTo(x + w * 0.35, y + h * 0.45, x + w * 0.6, y + h * 0.55);
  g.quadraticCurveTo(x + w * 0.8, y + h * 0.6, x + w, y + h * 0.5);
  g.lineTo(x + w, y + h);
  g.lineTo(x, y + h);
  g.closePath();
  g.fill();
  for (let k = 0; k < 6; k++) line(g, 'rgba(160,140,90,.18)', 0.6, [[x + 4 + k * (w / 6), y + h], [x + w * 0.45 + k * 3, y + h * 0.62]]);
  void r;
}
// His door (Nov 27, Adrian: taller, better): an oak door with strap hinges and a speakeasy grille, set back in a dressed stone surround,
// the stone carried round into the reveal (the far jamb and the arch's underside seen, lit off the room), a worn sill at its foot
// (doorSill, painted after the floor). Behind it, a stair down into the dark. Mine, unseen: all of it.
const REV = 5; // the far jamb's face, seen from the room's middle
const SOF = 4; // the arch's underside
const DSC = 6; // the leaf's and the stair's sprites, pixels per unit
const FB = F + TB; // the wall's foot: the floor's back edge
const FOOT = FB - 6; // the sill's top: the leaf stands on it, the skirting stops at it
// Dec 15 (Adrian: "make the floor ... thicker? wider? so that the pool table moves a lil farther ... more space on the front area"): the
// one floor runs deeper toward us than a room's 16 (his call here), back edge kept at the wall, near edge at z FZ; the billiard table's
// feet set back behind where everyone walks (z TZ). Both ends in true perspective about the room's middle (VXR), as Lantern Row's are.
const FZ = -32;
const VYR = roomVY(F);
const FF = yAt(F, FZ, VYR); // the floor's near edge on screen
const zY = (z) => yAt(F, z, VYR);
const VXR = 515;
const zX = (x, z) => VXR + (x - VXR) * sOf(z);
// Dec 15, later (Adrian: "higher those legs"): the front feet just behind the walking line (z 2), the apron thinner.
const TZ = [2, 10];
// The round-headed opening from a to b, its crown at top, down to the wall's foot.
function archPath(g, a, b, top) {
  const rr = (b - a) / 2;
  g.moveTo(a, FOOT);
  g.lineTo(a, top + rr);
  g.arc((a + b) / 2, top + rr, rr, Math.PI, TAU);
  g.lineTo(b, FOOT);
  g.closePath();
}
// The leaf's opening: in from the outer one by the reveal.
const innerOf = (x0, x1, top) => [x0, x1 - REV, top + SOF];
function door(g, r, x0, x1, top) {
  const mid = (x0 + x1) / 2;
  const rr = (x1 - x0) / 2;
  const spring = top + rr;
  const stone = ['#5a5244', '#544c3f', '#61584a', '#4e463a'];
  // Quoins, long and short in turn, courses of slightly uneven height that land on the springing; the plinths deeper.
  const n = Math.max(3, Math.round((FB - spring) / 13));
  const ys = [FB];
  for (let i = 1; i < n; i++) ys.push(FB - ((FB - spring) * i) / n + (r() - 0.5) * 2.4);
  ys.push(spring);
  for (let i = 0; i < n; i++) {
    const y0 = ys[i + 1];
    const y1 = ys[i];
    for (const side of [-1, 1]) {
      const w = (i === 0 ? 16 : (i + (side > 0 ? 1 : 0)) % 2 ? 15 : 10) + (r() - 0.5) * 2;
      const x = side < 0 ? x0 - w : x1;
      ink(g, stone[(i * 2 + (side > 0 ? 1 : 0) + Math.floor(r() * 2)) % 4], () => g.roundRect(x, y0 + 0.6, w, y1 - y0 - 1.2, 1.8), 0.7);
      g.fillStyle = 'rgba(255,230,190,.16)';
      g.fillRect(x + 1.4, y0 + 1.4, w - 2.8, 0.9);
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(x + 1.4, y1 - 2.4, w - 2.8, 1);
      g.fillRect(x + w - 2.2, y0 + 2, 0.9, y1 - y0 - 4.4);
      g.fillStyle = 'rgba(255,230,190,.08)';
      g.fillRect(x + 1.2, y0 + 2, 0.9, y1 - y0 - 4.4);
      if (r() < 0.4) line(g, 'rgba(0,0,0,.25)', 0.5, [[x + w * 0.3, y0 + 3], [x + w * 0.5, y0 + 5 + r() * 3]]);
    }
  }
  // The voussoirs, long and short in turn, a projecting keystone; mortar between them; each with its lit edge toward the opening.
  const nv = Math.round((Math.PI * (rr + 6)) / 8.5) | 1;
  for (let i = 0; i < nv; i++) {
    const a0 = Math.PI + (i / nv) * Math.PI + 0.012;
    const a1 = Math.PI + ((i + 1) / nv) * Math.PI - 0.012;
    const key = i === (nv - 1) / 2;
    const out = rr + (key ? 17 : i % 2 ? 10 : 13.5);
    ink(g, key ? '#6e6656' : stone[i % 4], () => {
      g.arc(mid, spring, out, a0, a1);
      g.arc(mid, spring, key ? rr - 2 : rr, a1, a0, true);
      g.closePath();
    }, 0.6);
    g.strokeStyle = 'rgba(255,230,190,.16)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(mid, spring, out - 1.2, a0 + 0.03, a1 - 0.03);
    g.stroke();
  }
  // The reveal: the far jamb and the arch's underside, the same stone carried round the corner, lit off the room; its joints follow
  // the quoins' courses and the voussoirs' wedges.
  const [ix0, ix1, itop] = innerOf(x0, x1, top);
  g.save();
  g.beginPath();
  archPath(g, x0, x1, top);
  g.clip();
  g.fillStyle = hgrad(g, x0, x1, [[0, '#2e281f'], [0.75, '#4e4536'], [1, '#6a5e4a']]);
  g.fillRect(x0, top - 1, x1 - x0, FOOT - top + 1);
  for (const y of ys.slice(1, -1)) line(g, 'rgba(0,0,0,.4)', 0.6, [[x1 - REV, y + 0.4], [x1, y]]);
  for (let i = 1; i < nv; i++) {
    const a = Math.PI + (i / nv) * Math.PI;
    line(g, 'rgba(0,0,0,.35)', 0.6, [[mid + Math.cos(a) * rr, spring + Math.sin(a) * rr], [mid + Math.cos(a) * (rr - SOF), spring + Math.sin(a) * (rr - SOF) + 1]]);
  }
  g.restore();
  // The leaf, then the shadows the surround throws into the recess: the near jamb's down its hinge side, the arch's along its head.
  doorLeaf(g, x0, x1, top);
  g.save();
  g.beginPath();
  archPath(g, ix0, ix1, itop);
  g.clip();
  g.fillStyle = hgrad(g, ix0, ix0 + 9, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(ix0, itop, 9, FOOT - itop);
  const irr = (ix1 - ix0) / 2;
  g.fillStyle = vgrad(g, itop, itop + irr + 10, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(ix0, itop, ix1 - ix0, irr + 10);
  g.restore();
}
// The worn stone sill at his door's foot, lying on the floor's top (the edge's rounded shoulder at its front, its shadow on the parquet).
function doorSill(g, x0, x1) {
  const a = x0 - 19;
  const b = x1 + 18;
  const y0 = FOOT;
  const y1 = FB + 3.5;
  // Its shadow on the parquet, then the stone: the skirting stops at its ends.
  g.fillStyle = 'rgba(0,0,0,.42)';
  g.beginPath();
  g.ellipse((a + b) / 2, y1 + 1.2, (b - a) / 2 + 2, 2.2, 0, 0, TAU);
  g.fill();
  ink(g, '#4a4236', () => g.roundRect(a, y0 - 0.4, b - a, y1 - y0 + 0.8, [2.4, 2.4, 2.8, 2.8]), 0.7);
  g.fillStyle = vgrad(g, y0, y1, [[0, '#6a5e4c'], [0.35, '#5a5042'], [1, '#353026']]);
  g.beginPath();
  g.roundRect(a + 0.6, y0 + 0.3, b - a - 1.2, y1 - y0 - 0.4, [2, 2, 2.4, 2.4]);
  g.fill();
  // The top's lit edge, the hollow worn in it under the door, two joints, the shoulder rounding into the shade at the front.
  line(g, 'rgba(255,230,190,.3)', 0.7, [[a + 2, y0 + 0.9], [b - 2, y0 + 0.9]]);
  oval(g, 'rgba(0,0,0,.18)', x0 + (x1 - x0) * 0.45, y0 + 2.2, (x1 - x0) * 0.32, 1.1);
  for (const jx of [x0 - 2, x1 + 1]) line(g, 'rgba(0,0,0,.45)', 0.6, [[jx, y0 + 0.6], [jx + 0.4, y1 - 0.6]]);
  line(g, 'rgba(255,230,190,.14)', 0.6, [[a + 2.4, y1 - 2.6], [b - 2.4, y1 - 2.6]]);
}

// The leaf, baked once at DSC: planks of their own tone and grain, two strap hinges ending in curled tips, studs, the grille at eye
// height, a ring pull, a darker foot where boots kicked it.
let leafPic = null;
function leafSprite(w, h, rr) {
  if (leafPic) return leafPic;
  const c = canvas(w * DSC, h * DSC);
  const g = c.getContext('2d');
  g.scale(DSC, DSC);
  const r = seeded(7720);
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(0, rr);
  g.arc(rr, rr, rr, Math.PI, TAU);
  g.lineTo(w, h);
  g.closePath();
  g.clip();
  const tones = ['#4a2c18', '#54331d', '#472a17', '#50301b', '#583720'];
  const widths = [11, 10.5, 12, 10, 11.5];
  const k = w / widths.reduce((s, v) => s + v, 0);
  let x = 0;
  widths.forEach((pw, i) => {
    pw *= k;
    g.fillStyle = vgrad(g, 0, h, [[0, tones[i]], [0.8, tones[(i + 2) % 5]], [1, '#2a180c']]);
    g.fillRect(x, 0, pw, h);
    // Grain running the plank's length, wandering a little; a knot or two.
    for (let j = 0; j < 3; j++) {
      const gx = x + pw * (0.2 + 0.3 * j) + (r() - 0.5);
      g.strokeStyle = 'rgba(20,10,4,.28)';
      g.lineWidth = 0.4;
      g.beginPath();
      g.moveTo(gx, 0);
      for (let y = 8; y <= h; y += 8) g.lineTo(gx + Math.sin(y / 13 + i * 2 + j) * 0.8, y);
      g.stroke();
    }
    if (r() < 0.7) {
      const ky = 18 + r() * (h - 36);
      oval(g, 'rgba(20,10,4,.4)', x + pw * (0.3 + r() * 0.4), ky, 1.4, 2.2);
      oval(g, 'rgba(120,80,40,.25)', x + pw * 0.5, ky - 0.6, 0.6, 1);
    }
    // The seam: a dark gap, the next plank's lit edge.
    if (i) {
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(x - 0.4, 0, 0.8, h);
      g.fillStyle = 'rgba(255,210,160,.12)';
      g.fillRect(x + 0.4, 0, 0.6, h);
    }
    x += pw;
  });
  // A darker, scuffed foot.
  g.fillStyle = vgrad(g, h - 16, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(0, h - 16, w, 16);
  for (let i = 0; i < 5; i++) line(g, 'rgba(160,120,80,.18)', 0.5, [[w * (0.3 + r() * 0.5), h - 4 - r() * 8], [w * (0.35 + r() * 0.5), h - 3 - r() * 8]]);
  // Strap hinges: iron bands from the hinge side, pointed curled tips, studs.
  for (const y of [rr + 1, h - 20]) {
    const e = w * 0.82;
    ink(g, '#1e1e22', () => {
      g.moveTo(-1, y);
      g.lineTo(e - 5, y + 0.4);
      g.quadraticCurveTo(e + 1, y - 1.5, e + 3, y + 2);
      g.quadraticCurveTo(e + 1, y + 5.5, e - 5, y + 3.8);
      g.lineTo(-1, y + 4.2);
      g.closePath();
    }, 0.6);
    g.fillStyle = 'rgba(200,200,210,.14)';
    g.fillRect(0, y + 0.6, e - 6, 0.6);
    for (let sx = 4; sx < e - 3; sx += 7.5) {
      oval(g, '#5e5e66', sx, y + 2.1, 0.9, 0.9);
      oval(g, 'rgba(255,255,255,.3)', sx - 0.3, y + 1.8, 0.35, 0.35);
    }
    // The pintle's knuckle at the hinge edge.
    ink(g, '#2a2a30', () => g.roundRect(-0.5, y - 1.5, 2.6, 7.2, 1), 0.5);
  }
  // The grille: a sliding panel at eye height behind three iron bars, its frame studded.
  {
    const gw = 15;
    const gh = 9;
    const gx = w * 0.52 - gw / 2;
    const gy = h - 45;
    ink(g, '#1e1e22', () => g.roundRect(gx - 2.2, gy - 2.2, gw + 4.4, gh + 4.4, 1.6), 0.6);
    g.fillStyle = '#070505';
    g.fillRect(gx, gy, gw, gh);
    g.fillStyle = 'rgba(255,190,120,.06)';
    g.fillRect(gx, gy + gh - 2, gw, 2);
    for (let b = 1; b <= 3; b++) {
      const bx = gx + (gw * b) / 4;
      line(g, '#3a3a42', 1.2, [[bx, gy - 0.5], [bx, gy + gh + 0.5]]);
      line(g, 'rgba(255,255,255,.18)', 0.35, [[bx - 0.35, gy], [bx - 0.35, gy + gh]]);
    }
    for (const [sx, sy] of [[gx - 1.1, gy - 1.1], [gx + gw + 1.1, gy - 1.1], [gx - 1.1, gy + gh + 1.1], [gx + gw + 1.1, gy + gh + 1.1]]) oval(g, '#5e5e66', sx, sy, 0.7, 0.7);
  }
  // The ring pull on a rose, the keyhole under it.
  {
    const kx = w - 9;
    const ky = h - 44;
    oval(g, '#1e1e22', kx, ky, 3.2, 3.2);
    oval(g, '#4a4a52', kx, ky, 1.6, 1.6);
    g.strokeStyle = BRASS;
    g.lineWidth = 1.1;
    g.beginPath();
    g.ellipse(kx, ky + 4.4, 3.2, 3.8, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(255,240,200,.35)';
    g.lineWidth = 0.4;
    g.beginPath();
    g.arc(kx, ky + 4.4, 3.2, Math.PI * 1.1, Math.PI * 1.5);
    g.stroke();
    ink(g, '#0a0808', () => {
      g.ellipse(kx, ky + 12, 0.9, 0.9, 0, 0, TAU);
      g.rect(kx - 0.45, ky + 12, 0.9, 2.2);
    }, 0);
  }
  leafPic = c;
  return c;
}
// Behind it: a stone stair going down and away into the dark, a lamp far down at its foot. Baked once, the leaf's size.
// Dec 13 (Adrian: the stair "doesn't fit our 2D", and Area 4 doesn't start down a hallway): a film can give what's really behind it
// instead, lastcall.js's view into Area 4's bottle tunnel (`setDoorInside`); the stair is only the fallback.
let insideOf = null;
export const setDoorInside = (fn) => (insideOf = fn);
let stairPic = null;
function stairSprite(w, h) {
  if (stairPic) return stairPic;
  const c = canvas(w * DSC, h * DSC);
  const g = c.getContext('2d');
  g.scale(DSC, DSC);
  g.fillStyle = '#0b0807';
  g.fillRect(0, 0, w, h);
  const vx = w * 0.6;
  const vy = h - 46;
  // The far end: a small arch of black, the lamp's warmth on its floor.
  const fw = 9;
  const fh = 16;
  light(g, '255,170,90', vx, vy + fh * 0.4, 18, 0.35, 12);
  // Side walls: courses converging on the far end.
  for (const [ex, sx] of [[0, vx - fw / 2], [w, vx + fw / 2]]) {
    g.fillStyle = ex ? '#0e0a08' : '#1a130e';
    g.beginPath();
    g.moveTo(ex, 0);
    g.lineTo(sx, vy - fh / 2);
    g.lineTo(sx, vy + fh / 2);
    g.lineTo(ex, h);
    g.closePath();
    g.fill();
    for (let k = 1; k < 7; k++) {
      const y = (h * k) / 7;
      line(g, 'rgba(0,0,0,.45)', 0.5, [[ex, y], [sx, vy - fh / 2 + (fh * k) / 7]]);
    }
  }
  g.fillStyle = '#030202';
  g.beginPath();
  g.roundRect(vx - fw / 2, vy - fh / 2, fw, fh, [fw / 2, fw / 2, 0, 0]);
  g.fill();
  // The stair: treads going down toward the far end, their nosings catching the room's light, nearer ones wider and lighter.
  for (let k = 0; k < 7; k++) {
    const u = 1 - (k / 7) ** 0.8;
    const y = mix(vy + fh / 2, h, u);
    const half = mix(fw / 2, w / 2 + 2, u);
    const cx = mix(vx, w / 2, u);
    g.fillStyle = `rgba(110,92,70,${(0.08 + 0.4 * u * u).toFixed(3)})`;
    g.fillRect(cx - half, y - 0.4 - 1.6 * u, half * 2, 0.4 + 1.6 * u);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(cx - half, y, half * 2, 0.6 + u);
  }
  // Dark closing in round the opening's edges.
  g.fillStyle = hgrad(g, 0, w, [[0, 'rgba(0,0,0,.55)'], [0.25, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(0, 0, w, h);
  g.fillStyle = vgrad(g, 0, h * 0.5, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(0, 0, w, h * 0.5);
  stairPic = c;
  return c;
}
// The leaf, shut in the bake or swinging in a film (open 0-1: hinged on its left, it swings away into the stair, foreshortened, its
// free edge shrinking with the distance, its thickness showing, darker as it turns from the room's light). Sprites only: no gradient
// made per frame.
// shade: a film's live draw takes it down to the baked room's dark.
export function doorLeaf(g, x0, x1, top, open = 0, shade = 0) {
  const [ix0, ix1, itop] = innerOf(x0, x1, top);
  const w = ix1 - ix0;
  const h = FOOT - itop;
  const rr = w / 2;
  const leaf = leafSprite(w, h, rr);
  g.save();
  g.beginPath();
  archPath(g, ix0, ix1, itop);
  g.clip();
  if (open <= 0) {
    g.drawImage(leaf, ix0, itop, w, h);
    if (shade) {
      g.fillStyle = `rgba(4,3,5,${shade})`;
      g.fillRect(ix0, itop, w, h);
    }
    g.restore();
    return;
  }
  g.drawImage(insideOf?.(w, h) ?? stairSprite(w, h), ix0, itop, w, h);
  const th = Math.min(1, open) * 1.35;
  const cw = w * Math.cos(th);
  const sn = Math.sin(th);
  const eye = F - 40;
  const N = 12;
  const sw = leaf.width / N;
  let ex = ix0;
  let et = itop;
  let eh = h;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    const ks = 1 - 0.14 * sn * u;
    const t0 = eye - (eye - itop) * ks;
    ex = ix0 + (cw * i) / N;
    et = t0;
    eh = h * ks;
    g.drawImage(leaf, i * sw, 0, sw, leaf.height, ex, t0, cw / N + 0.35, eh);
  }
  // Turned from the light: darker the further round it goes.
  g.fillStyle = `rgba(4,3,5,${(1 - (1 - shade) * (1 - 0.55 * sn)).toFixed(3)})`;
  g.fillRect(ix0, itop, Math.max(0, cw), h);
  // Its thickness at the free edge.
  const tw = 2.6 * sn;
  if (tw > 0.2) {
    g.fillStyle = '#1a0f08';
    g.fillRect(ix0 + cw, et, tw, eh);
  }
  g.restore();
}
// The floor in a stretch, 2.5D (Nov 22, Adrian: Area 3 like Areas 1 and 2): a dark stone skirting at the wall's foot, then the floor's
// top seen from above (walnut herringbone, everyone on its middle line F), (Dec 15: the rug that lay under the table gone with it; was deep red, a gold border,
// fringe at its ends), the table's shadow on it.
function floor(g, r, x0, x1) {
  const b = F + TB;
  const [xb0, xb1, xf0, xf1] = [zX(x0, DZ), zX(x1, DZ), zX(x0, FZ), zX(x1, FZ)];
  ink(g, '#2a241c', () => g.rect(xb0, b - 7, xb1 - xb0, 7), 0.8);
  g.fillStyle = 'rgba(255,220,180,.08)';
  g.fillRect(xb0, b - 7, xb1 - xb0, 0.8);
  for (let x = xb0 + 10 + r() * 10; x < xb1 - 6; x += 34 + r() * 14) line(g, 'rgba(0,0,0,.5)', 0.8, [[x, b - 7], [x, b]]);
  g.save();
  g.beginPath();
  g.moveTo(xb0, b);
  g.lineTo(xb1, b);
  g.lineTo(xf1, FF);
  g.lineTo(xf0, FF);
  g.closePath();
  g.clip();
  parquetTop(g, r, xf0, xf1, F, b, FF, DZ - FZ);
  g.restore();
}
// A gap: walls of old brick going down to black water far below (the cistern), or a drain's throat with a torn grate.
// The floor's front (Nov 17, later): a dressed stone coping lit along its top, joints and chips, and the footing under it falling away
// into black, so the one floor reads as the thing you stand on.
// Dec 15 (/rate: one ruled cream line ran the whole near edge): the coping's lit crests and the curbs', each its own stone with its own
// sag, laid down by floorFront and drawn again after the room's dark (copeLight) so they stay the brightest lines.
let copeLit = [];
let copeFace = [];
// A stone's own tone (Dec 15, /rate: the coping stones were too alike): hex lightened or darkened by k, warmed (+) or cooled (-) by warm.
const tone = (hex, k, warm = 0) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.max(0, Math.min(255, Math.round(v * (1 + k) + (i === 0 ? warm : i === 2 ? -warm : 0)))));
  return `rgb(${c})`;
};
function copeLight(g) {
  // Round 2: each stone's rounded shoulder lit from the lamps, fading down its face, so the coping reads as stone, not a dashed rule.
  for (const [a, b, d, lam, rad, k, warm] of copeFace) {
    // Round 4: the stone's own tone shown over the dark too (the dark pass evened them out): a darker or a paler, warmer or cooler face.
    g.fillStyle = k < 0 ? `rgba(6,4,3,${(-k * 1.1).toFixed(3)})` : `rgba(${warm < 0 ? '200,206,200' : '236,210,170'},${(k * 0.34).toFixed(3)})`;
    g.beginPath();
    g.roundRect(a + 0.9, FF + 1.6, b - a - 1.8, d - 2, rad);
    g.fill();
    g.fillStyle = vgrad(g, FF - 1.4, FF + d, [[0, `rgba(255,222,180,${(0.2 + 0.26 * lam).toFixed(3)})`], [0.3, `rgba(255,214,170,${(0.09 + 0.12 * lam).toFixed(3)})`], [1, 'rgba(255,214,170,0)']]);
    g.beginPath();
    g.roundRect(a + 0.9, FF - 1, b - a - 1.8, d + 0.6, rad);
    g.fill();
  }
  for (const [p, q, sag, a, w] of copeLit) {
    g.strokeStyle = `rgba(255,232,196,${a.toFixed(3)})`;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...p);
    g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + sag, ...q);
    g.stroke();
  }
}
function floorFront(g, r, xa, xb) {
  const f = FF;
  copeLit = [];
  copeFace = [];
  // Dec 15: the near edge in perspective, its corners further out than the floor's ends (the play line's are exact).
  const x0 = zX(xa, FZ);
  const x1 = zX(xb, FZ);
  // Nov 27 (/rate: the coping was one ruled bar, its ends plain posts): the footing tucked in under the coping's ends.
  brickWall(g, r, x0 + 4, f + 9, x1 - 4, f + 140, 5, 12);
  g.fillStyle = vgrad(g, f + 9, f + 150, [[0, 'rgba(0,0,0,.6)'], [0.45, 'rgba(0,0,0,.86)'], [1, 'rgba(0,0,0,.98)']]);
  g.fillRect(x0 + 4, f + 9, x1 - x0 - 8, 320);
  // Coping blocks of their own length and depth: a rounded shoulder from a lit crest to a dark underside, then the dressed face; the
  // joints dark, the corners eased, the end blocks rounding off into the gaps.
  const blocks = [];
  for (let x = x0; x < x1 - 4; ) {
    const len = Math.min(x1 - x, 26 + r() * 20);
    blocks.push([x, x1 - x - len < 14 ? x1 : x + len, 8.4 + r() * 3.2]);
    x = blocks[blocks.length - 1][1];
  }
  for (const [a, b, d] of blocks) {
    const endL = a === x0;
    const endR = b === x1;
    const rad = [endL ? 4 : 1.4, endR ? 4 : 1.4, endR ? 3 : 1.6, endL ? 3 : 1.6];
    // Each stone its own bed: lighter or darker, now and then a warmer or a cooler one; a weathered one darker down its face.
    const k = (r() - 0.5) * 0.5;
    const warm = r() < 0.3 ? 7 + r() * 5 : r() < 0.25 ? -6 - r() * 4 : 0;
    ink(g, tone('#3e352a', k, warm), () => g.roundRect(a + 0.4, f - 1.4, b - a - 0.8, d + 1.4, rad), 0.7);
    g.fillStyle = vgrad(g, f - 1.4, f + d, [[0, tone('#8a7c64', k, warm)], [0.12, tone('#76695a', k, warm)], [0.26, tone('#5c5142', k, warm)], [0.42, tone('#4a4034', k, warm)], [1, tone('#2a221a', k, warm)]]);
    g.beginPath();
    g.roundRect(a + 0.9, f - 1, b - a - 1.8, d + 0.6, rad.map((v) => Math.max(0.5, v - 0.6)));
    g.fill();
    if (r() < 0.35) {
      const wx = a + (b - a) * (0.2 + r() * 0.5);
      g.fillStyle = 'rgba(10,8,6,.22)';
      g.beginPath();
      g.ellipse(wx, f + d * 0.62, (b - a) * (0.16 + r() * 0.12), d * 0.32, 0, 0, TAU);
      g.fill();
    }
    // A spalled corner on some: a chunk off the top of one end, its broken face in shade.
    if (r() < 0.3) {
      const left = r() < 0.5;
      const cx = left ? a + 0.9 : b - 0.9;
      const s2 = left ? 1 : -1;
      g.fillStyle = 'rgba(12,9,7,.75)';
      g.beginPath();
      g.moveTo(cx, f - 1);
      g.lineTo(cx + s2 * (3 + r() * 3), f - 1);
      g.quadraticCurveTo(cx + s2 * 2.2, f + 1.2, cx, f + 2.6 + r() * 1.5);
      g.closePath();
      g.fill();
    }
    // A worn dip in the shoulder on some, where the crest's light breaks.
    const dip = r() < 0.4 ? a + (b - a) * (0.25 + r() * 0.5) : null;
    // The crest: the brightest line, stopping short of each joint, brighter under the lamps; its own sag (copeLight draws it).
    const lam = Math.max(0, 1 - Math.abs((a + b) / 2 - VXR) / 440);
    const lit = lam * (0.5 + r() * 0.8) * (1 + k);
    copeFace.push([a, b, d, lit, rad.map((v) => Math.max(0.5, v - 0.6)), k, warm]);
    const ca = 0.16 + 0.32 * lam * (0.75 + r() * 0.5) + r() * 0.08;
    const pa = [a + (endL ? 4 : 1.6), f - 0.7 + (r() - 0.5) * 0.4];
    const pb = [b - (endR ? 4 : 1.6), f - 0.7 + (r() - 0.5) * 0.4];
    const sag = (r() - 0.5) * 0.9;
    if (dip === null) copeLit.push([pa, pb, sag, ca, 0.7 + r() * 0.3]);
    else {
      copeLit.push([pa, [dip - 2.5, f - 0.5], sag * 0.5, ca, 0.8]);
      copeLit.push([[dip + 2.5, f - 0.5], pb, sag * 0.5, ca * 0.85, 0.7]);
      oval(g, 'rgba(0,0,0,.32)', dip, f + 0.5, 2.8, 0.9);
    }
    // Chips in the crest and the face.
    for (let k = 0; k < (b - a) / 18; k++) {
      const cx = a + 4 + r() * (b - a - 8);
      oval(g, 'rgba(0,0,0,.3)', cx, f + 0.6 + r() * 1.5, 1 + r() * 1.6, 0.5);
    }
    if (r() < 0.5) line(g, 'rgba(0,0,0,.28)', 0.5, [[a + (b - a) * (0.3 + r() * 0.4), f + 3], [a + (b - a) * (0.35 + r() * 0.4), f + d - 2]]);
    // Its shade on the brick under it, in two soft bands, following its own foot.
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(a + 1.5, f + d, b - a - 3, 3.2);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(a + 2.5, f + d + 3.2, b - a - 5, 3.6);
  }
  // The top's ends: a stone curb along each, leaning back toward the room's middle (depth.js's camera), rounding into the coping.
  // Its back corner is pulled in toward the camera's middle like the War Room's (depth.js), so the end leans; past it, the gap's dark.
  // Dec 15: the top is cut on its true slant now (floor()), so only the curb is drawn here.
  // Dec 15 (/rate: each end was one flat grey bar): laid as three dressed stones of their own length, each from a lit inner arris to a
  // dark outer one, dark joints, the front one rounding into the coping.
  for (const [ex, d, xe] of [[x0, 1, xa], [x1, -1, xb]]) {
    const back = zX(xe, DZ);
    const at = (u, w) => [back + (ex - back) * u + d * w, F + TB + (f - 1 - F - TB) * u];
    const cuts = [0, 0.28 + r() * 0.08, 0.6 + r() * 0.08, 1];
    for (let k = 0; k < 3; k++) {
      const u0 = cuts[k] + (k ? 0.012 : 0);
      const u1 = cuts[k + 1] - (k < 2 ? 0.012 : 0);
      const w0 = 5.4 + u0 * 1.8;
      const w1 = 5.4 + u1 * 1.8;
      const quad = (o0, o1) => {
        g.moveTo(...at(u0, o0 * w0));
        g.lineTo(...at(u0, o1 * w0));
        g.lineTo(...at(u1, o1 * w1));
        g.lineTo(...at(u1, o0 * w1));
        g.closePath();
      };
      // Round 4 (/rate: plain): each its own tone, the outer arris in shade, a lit inner shoulder, chips, a hairline crack on some.
      const kk = (k === 1 ? -0.18 : 0.08) + (r() - 0.5) * 0.24;
      const warm = r() < 0.35 ? 6 + r() * 4 : 0;
      ink(g, tone('#554c3e', kk, warm), () => quad(0, 1), 0.6);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.beginPath();
      quad(0, 0.38);
      g.fill();
      g.fillStyle = `rgba(255,226,186,${(0.07 + r() * 0.05).toFixed(3)})`;
      g.beginPath();
      quad(0.66, 0.95);
      g.fill();
      for (let c = 0; c < 1 + Math.floor(r() * 2); c++) oval(g, 'rgba(0,0,0,.3)', ...at(u0 + (u1 - u0) * (0.2 + r() * 0.6), w0 * (0.45 + r() * 0.4)), 0.9 + r() * 0.8, 0.45);
      if (r() < 0.45) {
        const uc = u0 + (u1 - u0) * (0.3 + r() * 0.4);
        line(g, 'rgba(0,0,0,.35)', 0.45, [at(uc, w0 * 0.15), at(uc + 0.03, w0 * 0.55), at(uc + 0.015, w0 * 0.9)]);
      }
      copeLit.push([at(u0 + 0.02, w0 - 0.9), at(u1 - 0.02, w1 - 0.9), (r() - 0.5) * 0.5, (0.17 + 0.07 * k + r() * 0.07) * (1 + kk), 0.6]);
    }
    ink(g, tone('#554c3e', (r() - 0.5) * 0.2), () => {
      g.moveTo(...at(0.97, 0));
      g.lineTo(...at(0.97, 7.2));
      g.quadraticCurveTo(ex + d * 3, f - 1.6, ex + d * 0.5, f + 1);
      g.closePath();
    }, 0.6);
    copeLit.push([at(0.975, 6.2), [ex + d * 2.4, f - 0.9], -0.3, 0.2, 0.6]);
  }
}
function gap(g, r, x0, x1, kind) {
  // A void: the far wall of the shaft only just there, falling away into black; cold air in it.
  const b = F + TB;
  g.fillStyle = '#000';
  g.fillRect(x0, b, x1 - x0, 300);
  g.save();
  g.globalAlpha = 0.35;
  brickWall(g, r, x0, b, x1, F + 90, 5, 12);
  g.restore();
  g.fillStyle = vgrad(g, b, F + 80, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,1)']]);
  g.fillRect(x0, b, x1 - x0, F + 80 - b);
  // 2.5D: the far rim's coping along the wall's foot, seen from above, its lip lit.
  // Nov 27: kept dark, no lit lip, so the far rim doesn't read as somewhere to stand.
  for (let x = x0; x < x1; x += 20) ink(g, (x / 20) % 2 ? '#2e2a22' : '#28241e', () => g.roundRect(x + 0.4, b - 3, 19.2, 5, 1.2), 0.6);
  glow(g, '120,140,150', (x0 + x1) / 2, F + 70, (x1 - x0) * 0.6, 0.06, 26);
  // The sides of the shaft, in shadow, and their coping at the floor.
  for (const [sx, d] of [[x0, 1], [x1, -1]]) {
    g.fillStyle = hgrad(g, sx, sx + d * 14, [[0, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(Math.min(sx, sx + d * 14), b, 14, 240);
  }
  void kind;
}
// The drain's grate (Dec 15: out of gap(), drawn after the floor's front so it hangs off the near edge's corner).
function drainGrate(g, x0) {
  {
    // The drain's grate, torn open (Nov 27: was a fan of loose bars): one iron grate hanging off the near lip on its hinge, swung down
    // and a little twisted, its frame and bars in perspective, the far half in the dark.
    const hx = zX(x0, FZ) + 4;
    const P = (u, v) => [hx + u * 46 - v * 6, FF - 1 + v * 40 + u * 6];
    const quad = (u0, v0, u1, v1) => {
      const [a, b2, c, d2] = [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
      g.moveTo(...a);
      g.lineTo(...b2);
      g.lineTo(...c);
      g.lineTo(...d2);
      g.closePath();
    };
    ink(g, null, () => quad(0, 0, 1, 1), 2.4);
    g.strokeStyle = '#2a2a30';
    g.lineWidth = 1.4;
    g.beginPath();
    quad(0, 0, 1, 1);
    g.stroke();
    for (let k = 1; k < 7; k++) line(g, '#222228', 1.1, [P(k / 7, 0), P(k / 7, 1)]);
    line(g, '#222228', 1.2, [P(0, 0.5), P(1, 0.5)]);
    line(g, 'rgba(255,230,190,.16)', 0.5, [P(0.02, 0.02), P(0.98, 0.02)]);
    for (const u of [0.15, 0.85]) ink(g, '#2a2a30', () => g.roundRect(P(u, 0)[0] - 2.5, FF - 3, 5, 3.4, 1), 0.5);
    g.fillStyle = vgrad(g, FF + 10, FF + 50, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.8)']]);
    g.fillRect(hx - 4, FF + 10, 60, 40);
  }
}
// Under the floor (Nov 22, second pass, Adrian: the boss's arena didn't look 3D, lacked detail): the floor is a stone slab on an arcade of
// brick arches standing in the cistern, whose black water runs the room's width under the gaps and the slab; through the arches the far
// wall goes down into the dark. Dressed voussoirs and keystones, piers with stone footings and cutwaters, wet bands and weed at the
// waterline, the piers' dark reflections. The lamps' reflections are drawn after the room's dark (reflections()). Mine.
const ARC = [240, 377, 515, 653, 790];
function undercroft(g, r, bottom) {
  const s0 = FF + 12;
  const W = SP.WATER;
  const a = SP.gap1[1];
  const b = SP.gap2[0];
  // Dec 15: its ends flush with the coping's near corners (quoins() dresses them).
  const xL = zX(a, FZ);
  const xR = zX(b, FZ);
  // Through the arches, in perspective (depth.js's camera over the room's middle): the water's surface running back under the floor to
  // the far wall, two more rows of piers going into the dark, each standing in its own reflection.
  const VX = 515;
  const at = (y, z) => -300 + (y + 300) * (1000 / (1000 + z));
  const ax = (x, z) => VX + (x - VX) * (1000 / (1000 + z));
  const far = at(W, 110);
  g.fillStyle = '#020202';
  g.fillRect(xL, s0, xR - xL, W - s0);
  g.save();
  g.globalAlpha = 0.22;
  brickWall(g, r, a, s0, b, far, 4, 10);
  g.restore();
  g.fillStyle = vgrad(g, far, W, [[0, '#020504'], [0.5, '#061009'], [1, '#0c1a14']]);
  g.fillRect(xL, far, xR - xL, W - far);
  for (let i = 0; i < 70; i++) {
    const u = r();
    const y = far + (W - far) * u * u;
    const x = a + r() * (b - a);
    line(g, `rgba(150,180,170,${(0.03 + u * 0.08).toFixed(3)})`, 0.5, [[x, y], [x + 3 + u * 14, y]]);
  }
  for (const [z, c, k] of [[80, '#0a0807', 0.25], [40, '#120d0a', 0.45]]) {
    const wl = at(W, z);
    for (const px of ARC) {
      const x = ax(px, z);
      const w = 22 * (1000 / (1000 + z));
      g.fillStyle = c;
      g.fillRect(x - w / 2, s0, w, wl - s0);
      g.fillStyle = `rgba(255,214,160,${(0.06 * k).toFixed(3)})`;
      g.fillRect(px < VX ? x + w / 2 - 1 : x - w / 2, s0, 1, wl - s0);
      g.fillStyle = `rgba(0,0,0,${(0.5 * k + 0.2).toFixed(3)})`;
      g.fillRect(x - w / 2, wl, w, (wl - s0) * 0.35);
    }
    g.fillStyle = `rgba(0,0,0,${(0.5 - k * 0.5).toFixed(3)})`;
    g.fillRect(xL, s0, xR - xL, wl - s0);
  }
  g.fillStyle = vgrad(g, s0, far + 10, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,.2)']]);
  g.fillRect(xL, s0, xR - xL, far + 10 - s0);
  // The water, wall to wall, and its ripples.
  g.fillStyle = vgrad(g, W, bottom, [[0, '#0a1712'], [0.35, '#050b09'], [1, '#010202']]);
  g.fillRect(SP.WL[1], W, SP.WR[0] - SP.WL[1], bottom - W);
  for (let i = 0; i < 90; i++) {
    const x = SP.WL[1] + r() * (SP.WR[0] - SP.WL[1]);
    const y = W + 2 + r() * r() * (bottom - W - 4);
    line(g, `rgba(150,180,170,${(0.04 + r() * 0.08).toFixed(3)})`, 0.6, [[x, y], [x + 5 + r() * 16, y]]);
  }
  line(g, 'rgba(170,200,190,.3)', 0.8, [[SP.WL[1], W + 0.5], [SP.WR[0], W + 0.5]]);
  // The arcade.
  const spring = s0 + 32;
  const bays = [];
  for (let i = 0; i + 1 < ARC.length; i++) bays.push([ARC[i] + 11, ARC[i + 1] - 11]);
  g.save();
  g.beginPath();
  g.rect(xL, s0, xR - xL, W + 4 - s0);
  for (const [l, e] of bays) {
    const m = (l + e) / 2;
    g.moveTo(l, W + 4);
    g.lineTo(l, spring);
    g.ellipse(m, spring, (e - l) / 2, spring - s0 - 7, 0, Math.PI, Math.PI * 2);
    g.lineTo(e, W + 4);
    g.closePath();
  }
  g.clip('evenodd');
  brickWall(g, r, xL, s0, xR, W + 4, 5, 10);
  g.fillStyle = vgrad(g, s0, W + 4, [[0, 'rgba(0,0,0,.3)'], [0.15, 'rgba(0,0,0,.1)'], [0.7, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,.7)']]);
  g.fillRect(xL, s0, xR - xL, W + 4 - s0);
  // Wet near the water, weed at the line.
  g.fillStyle = 'rgba(8,14,10,.55)';
  g.fillRect(xL, W - 14, xR - xL, 18);
  g.fillStyle = 'rgba(70,100,60,.35)';
  g.fillRect(xL, W - 3, xR - xL, 2);
  g.restore();
  // The slab's shadow on the arch faces under its lip.
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(xL, s0, xR - xL, 3);
  // Voussoirs round each arch, a keystone at the crown, the intrados catching the light from above.
  for (const [l, e] of bays) {
    const m = (l + e) / 2;
    const rx = (e - l) / 2;
    const ry = spring - s0 - 7;
    const n = 15;
    for (let k = 0; k <= n; k++) {
      const t = Math.PI + (k / n) * Math.PI;
      const px = m + Math.cos(t) * (rx + 3.5);
      const py = spring + Math.sin(t) * (ry + 3.5);
      g.save();
      g.translate(px, py);
      g.rotate(Math.atan2(Math.sin(t) * rx, Math.cos(t) * ry) + Math.PI / 2);
      const key = k === (n - 1) / 2 + 0.5 || k === Math.round(n / 2);
      g.fillStyle = key ? '#5e5648' : k % 2 ? '#4a4336' : '#403a2f';
      g.fillRect(-((Math.PI * rx) / n) / 2 - 0.3, -3.5, (Math.PI * rx) / n + 0.6, key ? 9 : 7);
      g.fillStyle = 'rgba(0,0,0,.45)';
      g.fillRect(-((Math.PI * rx) / n) / 2 - 0.3, -3.5, 0.5, 7);
      g.restore();
    }
    g.strokeStyle = 'rgba(255,214,160,.16)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(m, spring, rx - 0.4, ry - 0.4, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
  }
  // The piers: an impost course at the springing, the edge toward the lamps lit, a stone footing with a cutwater in the water.
  for (const px of ARC) {
    const lit = px < 515 ? 1 : -1;
    g.fillStyle = '#4a4336';
    g.fillRect(px - 13, spring - 3, 26, 5);
    g.fillStyle = 'rgba(255,232,196,.14)';
    g.fillRect(px - 13, spring - 3, 26, 0.8);
    g.fillStyle = 'rgba(255,214,160,.12)';
    g.fillRect(lit > 0 ? px + 9.6 : px - 11, spring + 2, 1.4, W - spring - 6);
    g.fillStyle = '#2c2720';
    g.beginPath();
    g.moveTo(px - 13, W - 10);
    g.lineTo(px + 13, W - 10);
    g.lineTo(px + 13, W + 3);
    g.lineTo(px, W + 7);
    g.lineTo(px - 13, W + 3);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,232,196,.12)';
    g.fillRect(px - 13, W - 10, 26, 0.8);
    g.fillStyle = vgrad(g, W + 4, W + 34, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(px - 12, W + 4, 24, 30);
  }
  // The cistern's iron ladder, from the gap's coping into the water.
  for (const lx of [SP.gap1[1] - 26, SP.gap1[1] - 14]) line(g, '#1a1a1c', 1.6, [[lx, F + TB + 2], [lx, W + 4]]);
  for (let y = F + TB + 8; y < W; y += 9) line(g, '#1a1a1c', 1.2, [[SP.gap1[1] - 26, y], [SP.gap1[1] - 14, y]]);
}
// Dec 15 (/rate: the floor's front ended on a hard vertical cut into the cistern and the drain): each corner of the slab's face dressed
// in quoins, long and short stones in turn laid inside an even outer arris, fading into the dark with the arcade.
function quoins(g, r) {
  const y0 = FF + 10;
  const y1 = SP.WATER + 3;
  for (const [ex, d] of [[zX(SP.gap1[1], FZ), 1], [zX(SP.gap2[0], FZ), -1]]) {
    let k = 0;
    for (let y = y0; y < y1; y += 8, k++) {
      const w = k % 2 ? 9 : 15;
      const x = d > 0 ? ex : ex - w;
      ink(g, k % 2 ? '#3d372d' : '#463f33', () => g.roundRect(x + 0.3, y + 0.3, w - 0.6, 7.4, 1), 0.5);
      g.fillStyle = 'rgba(255,226,186,.08)';
      g.fillRect(x + 1, y + 0.8, w - 2, 0.7);
      if (r() < 0.4) oval(g, 'rgba(0,0,0,.25)', x + w * (0.3 + r() * 0.4), y + 3 + r() * 3, 1.4, 0.6);
    }
    g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.15)'], [0.4, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,.85)']]);
    g.fillRect(d > 0 ? ex : ex - 15, y0, 15, y1 - y0);
  }
}
// The lamps, the candles, the sconces and the bar broken into streaks on the water; drawn after the room's dark so they glow. Mine.
function reflections(g, r) {
  const W = SP.WATER;
  const cx = (SP.table[0] + SP.table[1]) / 2;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [x, a, w0] of [[SP.lamps[0], 1, 5], [SP.lamps[1], 1, 5], [cx, 0.7, 4], [SP.sconces[0][0], 0.5, 4], [SP.sconces[1][0], 0.5, 4], [(SP.bar[0] + SP.bar[1]) / 2, 0.3, 30]]) {
    const onPier = ARC.some((px) => Math.abs(px - x) < 16);
    for (let k = onPier ? 0 : -9; k < 16; k++) {
      // k < 0: further back on the water, under the floor, thinner and closer together.
      const y = k < 0 ? W + k * 2.4 + r() * 0.8 : W + 2 + k * 3.4 + r() * 1.4;
      const w = Math.max(2, w0 + k * 0.9 + r() * 5);
      g.fillStyle = `rgba(255,${190 + Math.round(r() * 30)},120,${(a * 0.42 * (1 - Math.abs(k) / 16)).toFixed(3)})`;
      g.fillRect(x - w / 2 + (r() - 0.5) * 5, y, w, k < 0 ? 0.6 : 0.9);
    }
  }
  // The room's light spilling under the floor: a warm pool on the water in each arch, cooler further back.
  for (let i = 0; i + 1 < ARC.length; i++) {
    const m = (ARC[i] + ARC[i + 1]) / 2;
    glow(g, '255,186,120', m, W - 4, (ARC[i + 1] - ARC[i]) * 0.42, 0.16, 16);
    glow(g, '120,170,150', m, W - 22, (ARC[i + 1] - ARC[i]) * 0.32, 0.08, 12);
  }
  // The floor's lit edge, upside down and broken.
  for (let x = SP.gap1[1]; x < SP.gap2[0]; x += 9 + r() * 14) {
    g.fillStyle = `rgba(240,220,180,${(0.05 + r() * 0.07).toFixed(3)})`;
    g.fillRect(x, W + 3 + r() * 3, 4 + r() * 9, 0.7);
  }
  g.restore();
}
// The decanter (Nov 17, Adrian: the flat red blob didn't fit; Nov 27 brandy): cut crystal, a wide belly part full of amber, a long neck, a
// ball stopper; facets catching the lamps. Its foot's middle at x, y, upright (a film turns it about there). Flat fills only: films draw it
// live. fill 0-1 of the belly; stopper false once it's pulled. Drawn at 0.75 (Nov 27): full size it towered over a hand holding it.
export function decanterArt(g, x, y, fill = 0.62, stopper = true, k = 0.75) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  decanterAt(g, 0, 0, fill, stopper);
  g.restore();
}
function decanterAt(g, x, y, fill, stopper) {
  const body = () => {
    g.moveTo(x - 3, y);
    g.quadraticCurveTo(x - 9, y - 1, x - 8.4, y - 7);
    g.quadraticCurveTo(x - 7.6, y - 12, x - 2, y - 14);
    g.lineTo(x - 1.6, y - 22);
    g.lineTo(x + 1.6, y - 22);
    g.lineTo(x + 2, y - 14);
    g.quadraticCurveTo(x + 7.6, y - 12, x + 8.4, y - 7);
    g.quadraticCurveTo(x + 9, y - 1, x + 3, y);
    g.closePath();
  };
  g.beginPath();
  body();
  g.fillStyle = 'rgba(200,215,230,.12)';
  g.fill();
  if (fill > 0) {
    const top = y - 13.4 * fill;
    g.save();
    g.beginPath();
    body();
    g.clip();
    g.fillStyle = '#5a2c0a';
    g.fillRect(x - 10, top, 20, y - top);
    g.fillStyle = 'rgba(160,80,20,.6)';
    g.fillRect(x - 10, top, 20, (y - top) * 0.45);
    g.fillStyle = 'rgba(255,190,110,.35)';
    g.fillRect(x - 6, top + 1, 1.2, (y - top) * 0.7);
    g.restore();
    oval(g, '#b8701e', x, top, 7.6 * Math.min(1, 0.55 + fill * 0.7), 0.8);
    oval(g, 'rgba(255,220,170,.45)', x - 2, top - 0.1, 2, 0.3);
  }
  g.beginPath();
  body();
  g.strokeStyle = 'rgba(225,235,245,.7)';
  g.lineWidth = 0.55;
  g.stroke();
  for (const k of [-4.5, -1.5, 1.5, 4.5]) line(g, 'rgba(230,240,250,.22)', 0.35, [[x + k * 0.6, y - 13], [x + k, y - 1]]);
  line(g, 'rgba(255,255,255,.7)', 0.5, [[x - 6.6, y - 10], [x - 7.2, y - 4]]);
  if (stopper) {
    ink(g, 'rgba(210,225,240,.5)', () => g.ellipse(x, y - 24, 2.4, 2.4, 0, 0, TAU), 0.5);
    oval(g, 'rgba(255,255,255,.7)', x - 0.8, y - 24.8, 0.6, 0.6);
  }
}
// A brandy glass: a round bowl on a short stem, fill 0-1. Its foot's middle at x, y. Flat fills only.
export function brandyGlass(g, x, y, fill = 0.45) {
  const bowl = () => {
    g.moveTo(x - 2.6, y - 11.4);
    g.quadraticCurveTo(x - 5.2, y - 7.6, x - 3.4, y - 4.6);
    g.quadraticCurveTo(x, y - 2.6, x + 3.4, y - 4.6);
    g.quadraticCurveTo(x + 5.2, y - 7.6, x + 2.6, y - 11.4);
  };
  oval(g, 'rgba(225,235,245,.32)', x, y - 0.4, 2.6, 0.7);
  line(g, 'rgba(235,242,250,.7)', 0.7, [[x, y - 0.6], [x, y - 3.4]]);
  g.beginPath();
  bowl();
  g.fillStyle = 'rgba(190,210,230,.12)';
  g.fill();
  if (fill > 0) {
    const top = y - 3.4 - 5 * fill;
    g.save();
    g.beginPath();
    bowl();
    g.closePath();
    g.clip();
    g.fillStyle = '#6a3410';
    g.fillRect(x - 6, top, 12, y - top);
    g.restore();
    oval(g, '#b8701e', x, top, 3.6 * (0.8 + 0.2 * fill), 0.5);
  }
  g.beginPath();
  bowl();
  g.strokeStyle = 'rgba(230,240,250,.7)';
  g.lineWidth = 0.45;
  g.stroke();
  line(g, 'rgba(255,255,255,.7)', 0.45, [[x - 3.4, y - 9.4], [x - 3.8, y - 6.6]]);
}
// The Boss's billiard table (Dec 15, Adrian: "make it into a billiard board instead so that its more entertaining"; the same size as the
// long table it replaces, oversize on purpose, so the fight's floor and the films' places stay). In 2.5D the War Room's way: the baize
// seen from above inside a mahogany rail (everyone stands on its middle line ty), six pockets with brass rims, pearl sights on the rails;
// an apron with a gold inlay (the hanging pockets dropped at /rate: they read as extra legs); six turned legs, the back three dark. The racked balls
// and the cue ball are a draft (they go live later, pushed by feet). No purple ball (house rule: purple is VI's). Mine, unseen.
const BALL_R = 2.3;
const BALLS = ['#d8a82c', '#2c4c96', '#a82a20', '#2a6a5c', '#c8641e', '#2f6a3a', '#6a1c18', '#141414'];
function table(g, r, noCue = false) {
  const [t0, t1, ty] = SP.table;
  const tb = ty + TB;
  const tf = ty + TF;
  const a0 = t0 - 7;
  const a1 = t1 + 7;
  const mid = (t0 + t1) / 2;
  const AP = 4.6;
  const fb = tb + 2.6;
  const ff = tf - 3.2;
  // Dec 15: its feet set back on the floor (TZ), behind where everyone walks; its shadow there.
  const footF = zY(TZ[0]);
  const footB = zY(TZ[1]);
  oval(g, 'rgba(0,0,0,.5)', mid, (footF + footB) / 2, (t1 - t0) * 0.58, (footF - footB) / 2 + 2.5);
  // The back legs in the table's shadow.
  for (const lx of [t0 + 12, mid - 3, t1 - 19]) {
    g.fillStyle = '#100804';
    g.fillRect(lx, tb + 6, 7, footB - tb - 6);
  }
  // The near legs: heavy, turned, a collar under the apron, a bulb, a ball foot.
  // Dec 15 (/rate: at the corners leg and pocket read as one blob): stepped in clear of the corner pockets.
  for (const lx of [t0 + 10, mid, t1 - 10]) {
    const y0 = tf + AP;
    const y1 = footF;
    oval(g, 'rgba(0,0,0,.5)', lx, y1, 6, 1.4);
    // Turned: a collar, a neck, the vase's belly, a ring at the ankle, a ball foot ([u down the leg, half width]).
    const prof = [[0, 4.4], [0.1, 4.4], [0.14, 2.8], [0.22, 3.2], [0.38, 4.8], [0.52, 5.2], [0.66, 3.6], [0.76, 2.3], [0.8, 3.3], [0.84, 2.3], [0.88, 3.6], [0.97, 3.6], [1, 2.8]];
    const P = (u, w) => [lx + w, y0 + (y1 - y0) * u];
    ink(g, '#2e140a', () => {
      g.moveTo(...P(0, -4.4));
      for (const [u, w] of prof) g.lineTo(...P(u, w));
      for (const [u, w] of [...prof].reverse()) g.lineTo(...P(u, -w));
      g.closePath();
    }, 0.7);
    // The lamps' gleam down its near flank, and a dark core on the far one, following the turning.
    g.strokeStyle = 'rgba(255,206,160,.22)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const [k, [u, w]] of prof.entries()) g[k ? 'lineTo' : 'moveTo'](...P(u, (lx < VXR ? 1 : -1) * w * 0.45));
    g.stroke();
    for (const u of [0.14, 0.76, 0.84]) line(g, 'rgba(0,0,0,.45)', 0.5, [P(u, -2.4), P(u, 2.4)]);
  }
  // The apron: polished mahogany, a gold inlay line.
  ink(g, vgrad(g, tf, tf + AP, [[0, '#5a2a14'], [0.4, '#3e1c0c'], [1, '#22100a']]), () => g.roundRect(a0, tf - 1, a1 - a0, AP + 1, [0, 0, 3, 3]), 0.9);
  line(g, 'rgba(201,162,74,.5)', 0.5, [[a0 + 3, tf + 2], [a1 - 3, tf + 2]]);
  // The rail's top, darker toward the back.
  g.fillStyle = vgrad(g, tb - 1, tf, [[0, '#2a1208'], [1, '#5e2c16']]);
  g.beginPath();
  g.roundRect(a0, tb - 1, a1 - a0, tf - tb + 1, 2.5);
  g.fill();
  // The baize: darker toward the back, the cushions' noses along its edges, the head string and the two spots in faint chalk.
  g.fillStyle = vgrad(g, fb, ff, [[0, '#10301e'], [1, '#22583a']]);
  g.fillRect(t0, fb, t1 - t0, ff - fb);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(t0, fb, t1 - t0, 1.1);
  g.fillRect(t0, fb, 1.4, ff - fb);
  g.fillRect(t1 - 1.4, fb, 1.4, ff - fb);
  g.fillStyle = '#2c6a46';
  g.fillRect(t0, ff - 1, t1 - t0, 1);
  const head = t0 + (t1 - t0) * 0.25;
  const foot = t1 - (t1 - t0) * 0.25;
  line(g, 'rgba(230,240,220,.1)', 0.5, [[head, fb + 1], [head, ff - 1.2]]);
  for (const sx of [head, foot]) oval(g, 'rgba(230,240,220,.25)', sx, ty, 0.7, 0.45);
  // Six pockets on the rail's corners and middles, brass rims, black mouths.
  for (const [px, py] of [[t0 - 1.5, fb - 0.6], [mid, fb - 1.2], [t1 + 1.5, fb - 0.6], [t0 - 1.5, ff + 0.6], [mid, ff + 1], [t1 + 1.5, ff + 0.6]]) {
    oval(g, '#8a6a2a', px, py, 4.2, 2.2);
    oval(g, '#050302', px, py, 3.3, 1.6);
  }
  // Pearl sights on the rails, three each side of the middle pockets.
  for (let k = 1; k < 8; k++) {
    if (k === 4) continue;
    const sx = t0 + ((t1 - t0) * k) / 8;
    oval(g, 'rgba(236,226,200,.8)', sx, tf - 1.6, 0.8, 0.45);
    oval(g, 'rgba(236,226,200,.35)', sx, tb + 0.6, 0.7, 0.35);
  }
  // The near edge: the brightest line on the table.
  g.fillStyle = 'rgba(255,200,150,.22)';
  g.fillRect(a0, tf - 0.8, a1 - a0, 0.8);
  void r;
  // A game left half played (Dec 15, Adrian: "scramble that pool, like they were playing"; the racked triangle read as a heap): ten balls
  // left where they stopped, one at a middle pocket's lip, the cue ball among them. [along the bed 0-1, back to front 0-1, number].
  const LEFT = [[0.47, 0.06, 2], [0.88, 0.14, 14], [0.5, 0.22, 10], [0.62, 0.3, 1], [0.17, 0.36, 6], [0.83, 0.46, 12], [0.31, 0.56, 0], [0.72, 0.62, 3], [0.56, 0.72, 8], [0.38, 0.86, 5], [0.66, 0.9, 11]];
  // noCue (Dec 17, Behind the Wall): the film rolls its own cue ball.
  for (const [u, v, num] of LEFT) if (num || !noCue) ball(g, t0 + 6 + (t1 - t0 - 12) * u, fb + 2.6 + (ff - fb - 3.4) * v, num);
}
// One ball standing on the baize at x, y (its foot): its shadow, the ball shaded from the lamps above, a stripe or a number spot.
export function ball(g, x, y, num) {
  oval(g, 'rgba(0,0,0,.4)', x + 0.5, y + 0.2, BALL_R + 0.4, 0.8);
  const cy = y - BALL_R;
  const c = num === 0 ? '#ece6d4' : BALLS[(num - 1) % 8];
  if (num > 8) {
    ink(g, '#ece6d4', () => g.arc(x, cy, BALL_R, 0, TAU), 0.35);
    g.save();
    g.beginPath();
    g.arc(x, cy, BALL_R - 0.2, 0, TAU);
    g.clip();
    g.fillStyle = c;
    g.fillRect(x - BALL_R, cy - 1, BALL_R * 2, 2);
    g.restore();
  } else {
    ink(g, c, () => g.arc(x, cy, BALL_R, 0, TAU), 0.35);
    if (num) oval(g, '#ece6d4', x - 0.2, cy + 0.1, 0.75, 0.7);
  }
  oval(g, 'rgba(0,0,0,.28)', x + 0.4, cy + 0.9, BALL_R * 0.8, BALL_R * 0.45);
  oval(g, 'rgba(255,255,255,.75)', x - 0.8, cy - 0.9, 0.6, 0.45);
}
// Dec 15 (Adrian: "you may remove the chair too, were redoing the cutscene anyway"): the wing chairs are gone from the room, the
// fight and the films. The films still call this for whoever sat in one (sitter(g, f), side on facing f, feet at 0) until they're
// redone; a turned-away chair (a 0) drew no sitter, so it draws nothing now.
export function drawWingChair(g, x, a, sitter = null, y = F) {
  const side = Math.sin((Math.abs(a) * Math.PI) / 2);
  if (!sitter || side <= 0.02) return;
  g.save();
  g.translate(x, y);
  g.scale(side, 1);
  sitter(g, a >= 0 ? -1 : 1);
  g.restore();
}

// ---------- The room ----------
// o.whole: the wall not blown yet (the film before the blast). Fills the given rectangle; the room is the arena's middle.
export function bakeSpeakeasy(g, view, r, left, top, wide, tall, o = {}) {
  const R = left + wide;
  const B = top + tall;
  // Past both ends: the hotel's footings and the earth, black-brown; the cellar past the breach (dark brick).
  g.fillStyle = '#060404';
  g.fillRect(left, top, wide, tall);
  brickWall(g, r, left, 60, SP.WL[0], F, 5, 12);
  g.fillStyle = 'rgba(2,1,1,.82)';
  g.fillRect(left, 60, SP.WL[0] - left, F - 60);
  // The back wall, floor to the vault, in brick; soot and saltpetre over it.
  const x0 = SP.WL[1];
  const x1 = SP.WR[0];
  brickWall(g, r, x0, 60, x1, F + 220, 5, 12);
  weather(g, r, x0, x1, 60, F);
  // Over the vault's crown: the hotel's footings in section, big dressed stones fading up into black.
  for (let y = -120; y < 70; y += 26) for (let x = left - ((y / 26) % 2) * 30; x < R; x += 60) ink(g, `rgba(${30 + r() * 12},${26 + r() * 10},${22 + r() * 8},1)`, () => g.rect(x, y, 59, 25), 0.6);
  g.fillStyle = vgrad(g, -120, 80, [[0, 'rgba(2,1,1,1)'], [1, 'rgba(2,1,1,.55)']]);
  g.fillRect(left, -120, wide, 200);
  for (let i = 0; i + 1 < bayEdges.length; i++) bay(g, r, bayEdges[i], bayEdges[i + 1]);

  // Left bay: green silk over walnut (what the winery's hole glimpsed), a gold frame. It goes on down into the cistern as brick.
  silk(g, r, x0 + 6, SP.piers[0] - 16, 232, F - 70);
  picture(g, r, 182, 262, 54, 40);
  panelling(g, r, x0, SP.piers[0] - 15);

  // Middle bay: the mirrored back bar, THE CROWN in gilt, shelves of bottles, the gin at its right end, the gramophone on the counter.
  backBar(g, r);
  // Right bay: brick, the smugglers' door, the bottle shelf over it, a damask panel with a small gold frame, crates.
  silk(g, r, 790, 930, 240, F - 70);
  picture(g, r, 836, 268, 40, 30);
  panelling(g, r, 772, x1);
  panelling(g, r, SP.piers[1] + 15, 680);

  for (const [i, px] of SP.piers.entries()) pier(g, r, px, i === 0 ? F + 160 : F);
  // His door, under the contact shadow so its foot sits in the wall's.
  door(g, r, ...SP.doorR);
  // Nov 17, later (Adrian: the first boss, the most epic): where the wall meets the floor, a contact shadow, so the room sits on it.
  g.fillStyle = vgrad(g, F - 60, F + TB, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(x0, F - 60, x1 - x0, 60 + TB);

  // The bottle shelf over the smugglers' door on iron brackets.
  {
    const [a, b, y] = SP.shelf;
    for (const bx of [a + 12, b - 12]) {
      line(g, INK, 3, [[bx, y + 6], [bx + 10, y + 26]]);
      line(g, '#2a2c30', 1.6, [[bx, y + 6], [bx + 10, y + 26]]);
    }
    for (let x = a + 4; x < b - 4; x += 4.6) {
      const tall = 9 + r() * 4;
      const c = r() < 0.5 ? '#13200e' : r() < 0.6 ? '#2a0e0a' : '#2a2214';
      ink(g, c, () => g.roundRect(x, y - tall, 3.6, tall, 1), 0.5);
      ink(g, c, () => g.rect(x + 1.1, y - tall - 4, 1.4, 4), 0.4);
      if (r() < 0.6) line(g, 'rgba(255,230,190,.35)', 0.5, [[x + 1, y - tall + 2], [x + 1, y - 3]]);
      if (r() < 0.4) ink(g, '#e8dcc0', () => g.rect(x + 0.4, y - tall * 0.6, 2.8, 3), 0.2);
    }
    ink(g, '#4a2c18', () => g.rect(a, y, b - a, 7), 1.3);
    g.fillStyle = 'rgba(255,214,150,.26)';
    g.fillRect(a, y, b - a, 1);
  }

  // The cistern, the one floor, the drain (2.5D: the floor's top painted over the wall's foot), the table standing on it.
  // Dec 15: both voids first, so the floor's near corners (out past its ends in perspective) lie over them.
  gap(g, r, ...SP.gap1, 'cistern');
  gap(g, r, ...SP.gap2, 'drain');
  floor(g, r, SP.gap1[1], SP.gap2[0]);
  floorFront(g, r, SP.gap1[1], SP.gap2[0]);
  doorSill(g, SP.doorR[0], SP.doorR[1]);
  undercroft(g, r, B);
  quoins(g, r);
  drainGrate(g, SP.gap2[0]);
  // Dec 15 (Adrian: the table and chairs didn't fit): a billiard table, no chairs in the fight. The films still draw theirs live.
  table(g, r, o.noCue);

  // The left wall in section, whole or blown, and the right wall in section.
  wallL(g, r, o.whole);
  brickWall(g, r, SP.WR[0], 60, SP.WR[1], F + 14, 5, 10);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(SP.WR[0], 60, SP.WR[1] - SP.WR[0], F - 46);
  line(g, INK, 1.4, [[SP.WR[0], 60], [SP.WR[0], F + 14]]);
  g.fillStyle = '#050303';
  g.fillRect(SP.WR[1], 60, R - SP.WR[1], F - 46);

  // Dark: the room taken down hard; the light comes back round the lamps, the bar, the sconces, and in baked pools.
  g.fillStyle = 'rgba(4,3,5,.6)';
  g.fillRect(left, top, wide, tall);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const lx of SP.lamps) glow(g, '255,200,120', lx, F - 30, 130, 0.22, 70);
  glow(g, '255,186,110', (SP.bar[0] + SP.bar[1]) / 2, 300, 210, 0.16, 110);
  for (const [sx, sy] of SP.sconces) glow(g, '255,190,120', sx, sy + 20, 130, 0.17, 110);
  glow(g, '150,190,180', (SP.gap1[0] + SP.gap1[1]) / 2, SP.WATER, 120, 0.05, 20);
  // Nov 17, later: each sconce washes the brick under it; the lamps and the candles shine in the polished floor; the bar's glow on it.
  for (const [sx, sy] of SP.sconces) glow(g, '255,176,104', sx, sy + 70, 46, 0.12, 120);
  for (const lx of SP.lamps) glow(g, '255,214,150', lx, F + 2, 64, 0.3, 9);
  glow(g, '255,200,130', (SP.table[0] + SP.table[1]) / 2, F + 2, 150, 0.12, 10);
  // Dec 15 (/rate): the deeper floor's front half under the lamps' spill too, so the near edge doesn't sit on a black stripe.
  glow(g, '255,196,130', VXR, (F + FF) / 2 + 4, 330, 0.1, 16);
  glow(g, '255,190,120', (SP.bar[0] + SP.bar[1]) / 2, F - 2, 260, 0.08, 10);
  // The lamps on the table's top.
  for (const lx of SP.lamps) glow(g, '255,224,170', lx, SP.table[2], 40, 0.14, 8);
  g.restore();
  // The vault taken down toward its crown, so the eye stays on the floor and the table.
  g.fillStyle = vgrad(g, SP.CROWN - 40, SP.SPRING + 50, [[0, 'rgba(2,1,1,.62)'], [1, 'rgba(2,1,1,0)']]);
  g.fillRect(left, SP.CROWN - 40, wide, SP.SPRING - SP.CROWN + 90);

  // The floors' fronts over the dark: the brightest lines in the picture, so every place to stand reads.
  reflections(g, r);
  // 2.5D: on the near edges; the beam's is drawn live with it.
  copeLight(g);
  g.fillStyle = 'rgba(255,200,150,.12)';
  g.fillRect(SP.table[0] - 6, SP.table[2] + TF - 1.2, SP.table[1] - SP.table[0] + 12, 1.4);
}
// The mirrored back bar along the middle bay: a walnut cabinet, the mirror with THE CROWN, two glass shelves of bottles, the gin at the
// right end (clear and blue, in front of the hidden chest), the till, the gramophone on the counter.
function backBar(g, r) {
  const [a, b] = SP.bar;
  const ct = F - 60;
  // The mirror in a walnut frame with a gilt bead; it only shows the dark room and the lamps' gleam.
  ink(g, WALNUT, () => g.rect(a, 236, b - a, ct - 236), 1.4);
  g.fillStyle = vgrad(g, 244, ct - 6, [[0, '#0c0e10'], [0.5, '#16181a'], [1, '#0a0b0c']]);
  g.fillRect(a + 8, 244, b - a - 16, ct - 252);
  for (let k = 0; k < 5; k++) line(g, 'rgba(220,230,240,.05)', 6, [[a + 40 + k * 46, ct - 6], [a + 70 + k * 46, 244]]);
  g.strokeStyle = GILT;
  g.lineWidth = 0.8;
  g.strokeRect(a + 8.5, 244.5, b - a - 17, ct - 253);
  // THE CROWN in gilt on the glass, the crown over it.
  g.save();
  g.font = `italic 900 13px Tourney, Sora, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.fillStyle = 'rgba(201,162,74,.75)';
  g.fillText('THE CROWN', (a + b) / 2, 268);
  g.strokeStyle = 'rgba(201,162,74,.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  const cx = (a + b) / 2;
  g.moveTo(cx - 9, 254);
  g.lineTo(cx - 9, 248);
  g.lineTo(cx - 4.5, 251);
  g.lineTo(cx, 245);
  g.lineTo(cx + 4.5, 251);
  g.lineTo(cx + 9, 248);
  g.lineTo(cx + 9, 254);
  g.closePath();
  g.stroke();
  g.restore();
  // Two glass shelves of bottles across the mirror; the gin's end of them clear and blue-grey.
  for (const sy of [302, 336]) {
    for (let x = a + 12; x < b - 12; x += 5.2) {
      const gin = x > SP.gin[0] - 2;
      const tall = 10 + r() * 6;
      const c = gin ? (r() < 0.5 ? 'rgba(170,190,200,.55)' : 'rgba(120,150,170,.6)') : r() < 0.4 ? '#13200e' : r() < 0.5 ? '#2a0e0a' : r() < 0.5 ? '#3a2410' : '#1e1612';
      ink(g, c, () => g.roundRect(x, sy - tall, 4, tall, 1.2), 0.5);
      ink(g, c, () => g.rect(x + 1.2, sy - tall - 4, 1.6, 4.5), 0.4);
      line(g, gin ? 'rgba(255,255,255,.45)' : 'rgba(255,230,190,.3)', 0.6, [[x + 1, sy - tall + 2], [x + 1, sy - 2]]);
      if (r() < 0.5) ink(g, gin ? '#d8dccc' : '#e8dcc0', () => g.rect(x + 0.5, sy - tall * 0.55, 3, 3.4), 0.2);
    }
    ink(g, 'rgba(200,220,230,.3)', () => g.rect(a + 8, sy, b - a - 16, 1.6), 0.5);
    for (const bx of [a + 30, b - 30]) ink(g, BRASS, () => g.rect(bx, sy + 1.6, 2, 4), 0.4);
  }
  // A small brass plate on the gin's end: GIN.
  ink(g, '#8a6a2a', () => g.rect(SP.gin[0] + 8, 340, 20, 6), 0.5);
  g.fillStyle = '#1a1208';
  g.font = FONT(4.6, 900);
  g.textAlign = 'center';
  g.fillText('GIN', SP.gin[0] + 18, 345);
  // The counter: walnut, a brass foot rail, panelled front.
  // 2.5D (Nov 22, second pass): the counter's top seen from above, polished walnut, the mirror's glow in it, its lit front edge.
  g.fillStyle = vgrad(g, ct - 9, ct, [[0, '#1c0f08'], [0.6, '#3e2414'], [1, '#5a3620']]);
  g.fillRect(a - 6, ct - 9, b - a + 12, 9);
  for (let k = 0; k < 6; k++) line(g, 'rgba(255,214,160,.08)', 0.5, [[a + 20 + k * 37, ct - 4], [a + 46 + k * 37, ct - 4.4]]);
  ink(g, '#4a2c18', () => g.rect(a - 6, ct, b - a + 12, 7), 1.3);
  g.fillStyle = 'rgba(255,224,176,.55)';
  g.fillRect(a - 6, ct - 0.4, b - a + 12, 1);
  panelling(g, r, a, b, ct + 7);
  line(g, BRASS, 2, [[a, F - 8], [b, F - 8]]);
  // The till at its left end; the gramophone at the near end of the counter, its brass horn toward the room.
  ink(g, '#2a2c30', () => g.roundRect(a + 14, ct - 14, 22, 14, 2), 0.9);
  for (let k = 0; k < 4; k++) oval(g, '#e8dcc0', a + 18 + k * 4.6, ct - 9, 1.1, 1.1);
  // Fourth pass (Adrian, Nov 17: the flat gold cone didn't fit): a black-lacquered gramophone with gilt trim, the room's black and gold.
  const gx = SP.gramophone;
  ink(g, WALNUT, () => g.rect(gx - 10, ct - 8, 20, 8), 0.9);
  line(g, GILT, 0.5, [[gx - 8.5, ct - 2.5], [gx + 8.5, ct - 2.5]]);
  line(g, '#2a1a10', 1.2, [[gx + 10, ct - 4.5], [gx + 13, ct - 4.5], [gx + 13, ct - 2]]); // the crank
  oval(g, '#0b0b0c', gx - 1, ct - 8.6, 8.5, 1.3); // the record on its platter
  oval(g, GILT, gx - 1, ct - 8.7, 1.4, 0.4);
  line(g, BRASS, 1.1, [[gx + 6, ct - 8.5], [gx + 6.5, ct - 13], [gx + 5, ct - 17]]); // the tone arm up into the horn's throat
  // The horn: narrow at the throat, flaring to a bell turned up and toward the room.
  const M = [gx - 4, ct - 31];
  g.beginPath();
  g.moveTo(gx + 5.8, ct - 17);
  g.quadraticCurveTo(gx + 0.5, ct - 27.5, gx + 2.3, ct - 35);
  g.lineTo(gx - 10.3, ct - 27);
  g.quadraticCurveTo(gx - 2, ct - 25, gx + 4.2, ct - 17.5);
  g.closePath();
  g.fillStyle = '#16120e';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.9;
  g.stroke();
  for (const k of [0.3, 0.7]) line(g, 'rgba(201,162,74,.45)', 0.4, [[gx + 5, ct - 17.2], [mix(gx + 2.3, gx - 10.3, k), mix(ct - 35, ct - 27, k)]]);
  ink(g, '#050403', () => g.ellipse(M[0], M[1], 7.5, 3, -0.57, 0, TAU), 0.6);
  g.strokeStyle = GILT;
  g.lineWidth = 0.7;
  g.beginPath();
  g.ellipse(M[0], M[1], 7.5, 3, -0.57, 0, TAU);
  g.stroke();
}
// The left wall in section: brick through its thickness; blown, the breach from the sill up, rubble both sides, the cellar past it dark.
function wallL(g, r, whole) {
  const [a, b] = SP.WL;
  brickWall(g, r, a, 60, b, F + 14, 5, 10);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(a, 60, b - a, F - 46);
  line(g, INK, 1.4, [[b, 60], [b, F + 14]]);
  if (whole) return;
  g.save();
  g.beginPath();
  g.moveTo(a - 6, SP.SILL);
  for (const p of BREACH) g.lineTo(p[0], p[1]);
  g.lineTo(b + 6, SP.SILL);
  g.closePath();
  g.fillStyle = '#0b0705';
  g.fill();
  g.clip();
  // The cellar past it: its brick, one of its bulbs far off.
  brickWall(g, r, a - 60, 280, b + 10, SP.SILL, 5, 12);
  g.fillStyle = 'rgba(0,0,0,.62)';
  g.fillRect(a - 60, 280, b - a + 70, SP.SILL - 280);
  glow(g, '255,186,110', a - 10, 330, 60, 0.2);
  g.restore();
  line(g, INK, 1.5, BREACH);
  for (let i = 0; i < BREACH.length - 1; i++) ink(g, i % 2 ? '#5a3a28' : '#4a2e20', () => g.rect(BREACH[i][0] - 2.5, BREACH[i][1] - 3.5, 5 + (i % 3), 3.5), 0.5);
  // The sill: broken brick heaped through the gap and spilling onto the floor.
  // Nov 22: only on the sill (it used to spill past it, lying in the air over the cistern).
  for (let i = 0; i < 22; i++) {
    const x = a - 8 + ((i * 41) % (b - a + 10));
    const y = SP.SILL + 2 - 2 - ((i * 13) % 6);
    ink(g, i % 3 ? '#4a2e20' : '#5a3a28', () => g.rect(x, y, 5 + (i % 3) * 2, 3 + (i % 2)), 0.5);
  }
  ink(g, '#3a2418', () => g.rect(a - 4, SP.SILL, b - a + 8, F - SP.SILL), 0.8);
}

// ---------- Its live layer (the fight and the films) ----------
// The lamps under the beam swaying a hair, their pools; the sconces; motes in the light; smoke hanging under the vault;
// drips into the cistern with rings; the men's door (open 0-1, from the fight's Call or a film).
export function drawSpeakLive(g, now, o = {}) {
  const t = now;
  const pw = o.power ?? 1;
  // The beam on its chains, the two green-shaded lamps under it.
  const [b0, b1, by] = SP.beam;
  for (const cx of [b0 + 12, b1 - 12]) {
    line(g, '#1a1a1c', 1.4, [[cx, SP.CROWN + 30], [cx, by + DUCT_BACK]]);
    for (let y = SP.CROWN + 34; y < by + DUCT_BACK; y += 5) oval(g, 'rgba(120,120,126,.35)', cx, y, 0.9, 1.6);
  }
  // 2.5D, thin like the vents (Adrian, Nov 22): its top seen from above (oak, grain, the back dark, the near edge lit), its face under it,
  // iron straps where the chains hold it. No gradient made here.
  const bt = by + DUCT_BACK;
  const bf = by + DUCT_FRONT;
  g.fillStyle = '#2e1a0c';
  g.fillRect(b0 - 6, bt, b1 - b0 + 12, bf - bt);
  g.fillStyle = '#4a2c18';
  g.fillRect(b0 - 6, bt + (bf - bt) * 0.4, b1 - b0 + 12, (bf - bt) * 0.6);
  for (let x = b0; x < b1; x += 17) line(g, 'rgba(0,0,0,.3)', 0.5, [[x, by - 1], [x + 11, by - 0.6]]);
  g.fillStyle = 'rgba(255,224,170,.55)';
  g.fillRect(b0 - 6, bf - 0.9, b1 - b0 + 12, 0.9);
  g.fillStyle = '#3a2212';
  g.fillRect(b0 - 6, bf, b1 - b0 + 12, 9 - DUCT_FRONT);
  for (let x = b0; x < b1; x += 12) line(g, 'rgba(0,0,0,.3)', 0.6, [[x, bf + 1], [x + 6, by + 8]]);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(b0 - 6, by + 8.4, b1 - b0 + 12, 0.8);
  for (const cx of [b0 + 12, b1 - 12]) {
    g.fillStyle = '#1e1e22';
    g.fillRect(cx - 2.5, bt, 5, by + 9 - bt);
  }
  // The hoist's block and hook hanging off its middle.
  ink(g, '#2a2c30', () => g.roundRect((b0 + b1) / 2 - 4, by + 9, 8, 10, 2), 0.8);
  g.strokeStyle = '#2a2c30';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc((b0 + b1) / 2, by + 23, 3, -0.3, Math.PI + 0.6);
  g.stroke();
  SP.lamps.forEach((lx, i) => {
    // A film that shot this one down draws it itself (lastcall.js fallenLamp).
    if (o.lampOff === i) return;
    const { sw, ex, ey } = speakLamp(i, t, o.swing);
    const ly = by + 9;
    line(g, '#141416', 1, [[lx, ly], [ex, ey]]);
    ink(g, '#1d4a32', () => {
      g.moveTo(ex - 11, ey + 8);
      g.quadraticCurveTo(ex - 10, ey, ex - 4, ey - 1);
      g.lineTo(ex + 4, ey - 1);
      g.quadraticCurveTo(ex + 10, ey, ex + 11, ey + 8);
      g.closePath();
    }, 1.1);
    g.fillStyle = 'rgba(120,200,150,.18)';
    g.fillRect(ex - 8, ey + 1, 16, 1);
    const fl = (0.92 + 0.08 * Math.sin(t / 97 + i * 2) * Math.sin(t / 311 + i)) * pw;
    // A cut supply (a film's `power` 0-1, Dec 12): the filament cools from white through orange to a dull ember.
    oval(g, pw > 0.99 ? 'rgba(255,240,200,.95)' : `rgba(255,${Math.round(110 + 130 * pw)},${Math.round(40 + 160 * pw)},${(0.25 + 0.7 * Math.sqrt(pw)).toFixed(3)})`, ex, ey + 8.6, 5, 1.6);
    cone(g, ex, ey + 9, SP.table[2] - ey - 9, 30, 0.2 * fl);
    light(g, '255,214,150', ex, ey + 10, 22, 0.5 * fl, 10);
    light(g, '255,200,130', ex + sw * 60, SP.table[2] - 2, 70, 0.16 * fl, 14);
  });
  // The sconces on the piers: brass arms, frosted tulips.
  SP.sconces.forEach(([sx, sy], i) => {
    line(g, BRASS, 1.6, [[sx, sy + 10], [sx, sy]]);
    for (const d of [-1, 1]) {
      line(g, BRASS, 1.2, [[sx, sy + 6], [sx + d * 8, sy + 2]]);
      ink(g, pw > 0.99 ? 'rgba(255,236,200,.85)' : `rgba(${Math.round(120 + 135 * pw)},${Math.round(100 + 136 * pw)},${Math.round(80 + 120 * pw)},.85)`, () => g.ellipse(sx + d * 8, sy - 2, 2.6, 3.6, 0, 0, TAU), 0.6);
    }
    light(g, '255,214,160', sx, sy - 2, 30, 0.3 * pw * (0.94 + 0.06 * Math.sin(t / 151 + i)), 26);
  });
  // Dust and smoke hanging in the lamps' light, drifting toward the breach.
  for (let k = 0; k < 26; k++) {
    const u = (t / 14000 + k * 0.137) % 1;
    const x = 360 + ((k * 97) % 300) - u * 70 * (o.whole ? 0.2 : 1);
    const y = 250 + ((k * 53) % 150) + Math.sin(t / 1300 + k) * 6;
    oval(g, `rgba(255,226,180,${(0.18 + 0.2 * Math.sin(u * Math.PI)).toFixed(3)})`, x, y, 0.55, 0.55);
  }
  for (let k = 0; k < 5; k++) {
    const u = (t / 26000 + k * 0.2) % 1;
    glow(g, '120,110,100', 300 + k * 110 + Math.sin(t / 5000 + k) * 30, 200 + Math.sin(k * 2.1) * 20, 90, 0.05 * Math.sin(u * Math.PI), 22);
  }
  // Drips off the cistern's coping, rings on the water.
  for (let k = 0; k < 3; k++) {
    const p = ((t + k * 1700) % 5100) / 5100;
    const x = SP.gap1[0] + 70 + k * 52;
    if (p < 0.5) {
      const y = F + 10 + (SP.WATER - F - 10) * (p / 0.5) ** 2;
      g.fillStyle = 'rgba(200,220,220,.55)';
      g.fillRect(x, y, 1, 2.4);
    } else {
      const u = (p - 0.5) / 0.5;
      g.strokeStyle = `rgba(170,200,200,${(0.3 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 0.6;
      g.beginPath();
      g.ellipse(x, SP.WATER + 1, 3 + u * 16, 0.8 + u * 2, 0, 0, TAU);
      g.stroke();
    }
  }
  drawLever(g, o.lever ?? 0);
  // His men's door, open while two of them come through (a film).
  if ((o.door ?? 0) > 0) {
    doorLeaf(g, ...SP.doorR, o.door, 0.55);
    light(g, '255,206,140', (SP.doorR[0] + SP.doorR[1]) / 2, F - 30, 50, 0.4 * o.door, 40);
  }
}
// Dec 6 (Adrian: the outro's emergency lever): on the wall between his door and the drain, an iron box under a cream plate with a red
// band, the handle up (u 0) or pulled down (u 1), swinging out toward you on the way. Mine: its look and place.
export const LEVER = [768, F - 26];
export const leverTip = (u) => [LEVER[0] + 1.5, mix(LEVER[1] - 8, LEVER[1] + 8, u)];
function drawLever(g, u) {
  const [x, y] = LEVER;
  ink(g, '#d8ccb0', () => g.rect(x - 3.5, y - 15, 7, 4.5), 0.4);
  g.fillStyle = '#9a2a22';
  g.fillRect(x - 3.5, y - 13.4, 7, 1.4);
  ink(g, '#24252a', () => g.roundRect(x - 5, y - 8, 10, 16, 1.5), 0.8);
  g.fillStyle = 'rgba(255,230,190,.12)';
  g.fillRect(x - 4, y - 7, 1, 14);
  g.fillStyle = '#0a0a0c';
  g.fillRect(x - 0.8, y - 6, 1.6, 12);
  const [tx, ty] = leverTip(u);
  line(g, '#4a4c52', 1.6, [[x, y], [tx, ty]]);
  ink(g, '#9a2a22', () => g.ellipse(tx, ty, 2.2, 2.2, 0, 0, TAU), 0.6);
}
// Lamp i's swing at t and where its shade hangs (ex, ey: the shade's top; the bulb is 8.6 under it). Shared with lastcall.js's dinner.
export function speakLamp(i, t, swing = 0) {
  const j = jolt(t);
  const sw = Math.sin(t / 2300 + i) * 0.03 + (swing ?? 0) * Math.sin(t / 260 + i) + 0.32 * j * Math.sin((t - joltAt) / 230 + i * 0.7);
  const lx = SP.lamps[i];
  const ly = SP.beam[2] + 9;
  return { sw, ex: lx + Math.sin(sw) * 22, ey: ly + Math.cos(sw) * 22 };
}
// Dec 15 (the dinner's light map, lastcall.js): what gives light, drawn again over a multiplied light map so it isn't darkened with the
// room: each bulb, its cone with dust turning in it, the candles, the sconces. Mine.
// pw (Dec 17, Behind the Wall's blink): the supply, 0 off to 1, a little over 1 for the pop as it comes back.
export function drawSpeakGlow(g, t, swing = 0, pw = 1) {
  for (let i = 0; i < SP.lamps.length; i++) {
    const { ex, ey } = speakLamp(i, t, swing);
    const fl = (0.92 + 0.08 * Math.sin(t / 97 + i * 2) * Math.sin(t / 311 + i)) * pw;
    if (fl < 0.01) continue;
    cone(g, ex, ey + 9, SP.table[2] - ey - 9, 30, 0.09 * fl);
    light(g, '255,224,170', ex, ey + 9, 14, 0.7 * fl, 6);
    light(g, '255,214,150', ex, ey + 14, 34, 0.22 * fl, 18);
    for (let k = 0; k < 14; k++) {
      const u = (t / 9000 + k * 0.071 + i * 0.37) % 1;
      const d = SP.table[2] - ey - 12;
      const y = ey + 12 + u * d;
      const x = ex + Math.sin(k * 2.3 + t / 1700) * (4 + 13 * u) + Math.sin(t / 900 + k) * 2;
      oval(g, `rgba(255,232,190,${(0.5 * Math.sin(u * Math.PI)).toFixed(3)})`, x, y, 0.45, 0.45);
    }
  }
  if (pw > 0.01) for (const [sx, sy] of SP.sconces) light(g, '255,220,170', sx, sy - 2, 18, 0.35 * Math.min(1, pw), 16);
}
// Nov 17, later (Adrian: the first boss, the most epic): a life lost anywhere in the fight shakes the room. The lamps swing, the candles
// gutter, dust sifts down off the vault (client.js calls speakJolt). jolt(t): 1 at the hit, easing to 0 over JOLT_MS. Mine, all of it.
const JOLT_MS = 3200;
let joltAt = -1e9;
export const speakJolt = (now) => (joltAt = now);
// t < joltAt: a film's clock (from 0) after the fight's page clock jolted; no jolt, or it blows up.
const jolt = (t) => (t < joltAt ? 0 : Math.max(0, 1 - (t - joltAt) / JOLT_MS) ** 2);

// Over everyone in the fight (rect: the world the camera shows): the dust off the vault after a jolt, a few slow curls of smoke, and the
// corners taken down. No gradient made per frame.
export function drawSpeakOver(g, rect, now) {
  const t = now;
  const s = (t - joltAt) / 1000;
  if (s < JOLT_MS / 1000) {
    for (let k = 0; k < 40; k++) {
      const delay = ((k * 53) % 600) / 1000;
      const u = s - delay;
      if (u <= 0) continue;
      const x = SP.gap1[1] + ((k * 137) % (SP.gap2[0] - SP.gap1[1])) + Math.sin(u * 3 + k) * 4;
      const y = SP.SPRING - 30 + ((k * 29) % 40) + 160 * u * u;
      if (y > F) continue;
      g.fillStyle = `rgba(214,196,170,${(0.55 * (1 - u / 2.6)).toFixed(3)})`;
      g.fillRect(x, y, 1.2, 1.6);
    }
    for (let k = 0; k < 4; k++) glow(g, '150,132,112', 300 + k * 120, SP.SPRING - 10 + s * 30, 40 + s * 30, 0.16 * Math.max(0, 1 - s / 2.4), 14 + s * 10);
  }
  for (let k = 0; k < 4; k++) {
    const u = ((t / 30000 + k * 0.29) % 1);
    glow(g, '160,150,140', rect.l + ((k * 0.37 + u * 0.5) % 1) * rect.w, 250 + k * 34 - u * 20, 110, 0.035 * Math.sin(u * Math.PI), 18);
  }
  // Nov 27 (/rate): the near wing chair and side table are gone: they hung over the cistern and the drain with nothing under them.
  // The corners down.
  g.drawImage(vignette(), rect.l, rect.t, rect.w, rect.h);
}
let vignetteC = null;
function vignette() {
  if (vignetteC) return vignetteC;
  vignetteC = canvas(256, 256);
  const c = vignetteC.getContext('2d');
  const f = c.createRadialGradient(128, 136, 70, 128, 128, 182);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(1, 'rgba(0,0,0,.62)');
  c.fillStyle = f;
  c.fillRect(0, 0, 256, 256);
  return vignetteC;
}

// A lamp's light falling in a cone through the smoke, baked once (no gradient made per frame).
let coneC = null;
function cone(g, x, y, h, w, a) {
  if (!coneC) {
    coneC = canvas(128, 256);
    const c = coneC.getContext('2d');
    const f = c.createLinearGradient(0, 0, 0, 256);
    f.addColorStop(0, 'rgba(255,214,150,.9)');
    f.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = f;
    c.beginPath();
    c.moveTo(56, 0);
    c.lineTo(72, 0);
    c.lineTo(128, 256);
    c.lineTo(0, 256);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = 'destination-in';
    const e = c.createLinearGradient(0, 0, 128, 0);
    e.addColorStop(0, 'rgba(0,0,0,0)');
    e.addColorStop(0.5, 'rgba(0,0,0,1)');
    e.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = e;
    c.fillRect(0, 0, 128, 256);
  }
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.drawImage(coneC, x - w, y, w * 2, h);
  g.globalAlpha = 1;
  g.globalCompositeOperation = op;
}
// The gin's end of the back bar swinging out on its hidden hinge (u 0-1), the chest in the niche behind it, its lid (lid 0-1).
export function drawGinNiche(g, u, lid = 0, t = 0) {
  if (u <= 0) return;
  const [a, b] = SP.gin;
  const top = 290;
  const bot = SP.F - 60;
  g.fillStyle = '#060404';
  g.fillRect(a, top, b - a, bot - top);
  brickWall(g, seeded(77), a, top, b, bot, 4, 9);
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(a, top, b - a, bot - top);
  // The chest: dark oak, iron corners, a brass lock plate with a crown.
  const cx = (a + b) / 2;
  const cy = bot - 2;
  ink(g, '#2a1a0e', () => g.rect(cx - 14, cy - 14, 28, 14), 1);
  for (const x of [cx - 14, cx + 11]) ink(g, '#1c1c20', () => g.rect(x, cy - 14, 3, 14), 0.4);
  g.save();
  g.translate(cx - 14, cy - 14);
  g.rotate(-lid * 1.2);
  ink(g, '#3a2414', () => g.roundRect(0, -7, 28, 7, [3, 3, 0, 0]), 1);
  g.restore();
  ink(g, GILT, () => g.rect(cx - 2.5, cy - 12, 5, 5), 0.4);
  if (lid > 0.3) light(g, '255,214,150', cx, cy - 16, 26, 0.5 * lid, 14);
  // The shelf section swung out toward us on its hinge (squeezed).
  g.save();
  g.translate(b, top);
  g.scale(1 - Math.min(1, u) * 0.86, 1);
  g.fillStyle = WALNUT;
  g.fillRect(-(b - a), 0, b - a, bot - top);
  for (const sy of [302 - top, 336 - top]) {
    for (let x = -(b - a) + 3; x < -3; x += 5.2) ink(g, 'rgba(150,175,190,.6)', () => g.roundRect(x, sy - 13, 4, 13, 1.2), 0.5);
    ink(g, 'rgba(200,220,230,.3)', () => g.rect(-(b - a), sy, b - a, 1.6), 0.5);
  }
  ink(g, null, () => g.rect(-(b - a), 0, b - a, bot - top), 1.2);
  g.restore();
  void t;
}
