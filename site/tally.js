// Area 3's tally room, the art (Adrian, Nov 22; the play is tallyroom.js, the winery's cellar is cellar.js). Through an arch at the cellar's
// left end, where the cart goes: a high brick store with an old cistern open in its floor at the far end, and over its near half a gallery
// of books where Seddy, the Boss's bookkeeper, keeps his ledgers, with the Boss's vault in its wall. Adrian's: the room off the left side,
// no J to go in, the cart and its two men in it, the gap they can fall into, crates up to the gallery, the gallery a books section (good
// book walls, not too many), the chest on the cart (a winery chest, not the coin chest), the vault, the War Room's light. Every shape,
// colour, number and spot here is mine, unseen by him.
// Interiors rule (CLAUDE.md): the cellar's height, floor 0, ceiling CE.CEIL -235, played at camera y -110, zoom 1.45. The room is baked
// bright and its light map (`bakeTallyLight`) multiplied over it and everyone in it, the War Room's way (hotel.js `bakeWarLight`).
import { canvas, glow, light, ink, line, oval, seeded, vgrad, hgrad, TAU, INK } from './paint.js';
import { CE, BRASS, keep, brickWall, weather, cask, contact, crate, bay, pier, FONT, TB, TF, POST_FOOT, flagTop, boardTop, kerb, nosing, stoneFront } from './cellar.js';
import { OVER, sOf } from './depth.js';
// 2.5D: the gallery's rail stands on its near edge (z -14); a post at the back of the deck (z +11) meets the floor at BACK_FOOT.
const RAIL_FOOT = OVER * (sOf(-14) - 1);
const BACK_FOOT = OVER * (sOf(11) - 1);

export const LR = {
  // The far wall's face; the floor's broken edge (the cistern is open from L to here).
  L: -1000,
  GAP: -760,
  // The wall between this room and the cellar (its other face is the cellar's CE.L), and the arch through it (floor to the crown).
  DIV: [-56, -20],
  ARCH: 136,
  // The gallery: from x0 to the dividing wall, its floor; its posts; the crate stack you climb to it (x0, x1, height).
  GAL: [-430, -56, -100],
  POSTS: [-424, -250],
  CRATE: [-482, -436, 40],
  // The cart parked by the cistern, the chest on its bed in place of the second cask (Adrian, Nov 22: so the cart isn't too tall).
  CART: -700,
  CHEST: [-684, -26],
  // The iron lantern hanging over the cart on its chain (x, the chain's length from the vault).
  LANTERN: [-648, 96],
  // The gallery's books (two cases), Seddy's chair, his desk and its green lamp, the vault (door centre and radius), the lamp over it.
  SHELVES: [[-420, -354], [-238, -178]],
  CHAIR: -334,
  DESK: [-312, -250],
  LAMP: [-262, -126],
  // 2.5D (Nov 22): raised 10 so the whole door sits over the gallery's back edge.
  VAULT: [-118, -144, 32],
  VLAMP: [-118, -196],
  // The cistern's water, far down.
  WATER: 236,
};
export const tallyFloors = () => [
  [LR.CRATE[0], LR.CRATE[1], -LR.CRATE[2]],
  [LR.GAL[0], LR.GAL[1], LR.GAL[2]],
];
const OAK = '#4a2e18';
const OAK_D = '#2e1c10';
const OAK_L = '#6a4426';
const STEEL = '#3c3f46';
const STEEL_D = '#1e2026';

// ---------- The room, baked once per sharpness ----------
export const bakeTally = keep(tallyBake);
function tallyBake(px) {
  const box = [LR.L - 50, CE.CEIL - 60, LR.DIV[1] + 6 - (LR.L - 50), LR.WATER + 60 - (CE.CEIL - 60)];
  const k = Math.min(px, 4200 / box[2]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(4417);
  const x0 = LR.L;
  const x1 = LR.DIV[0];
  // Dec 8 (Adrian: a black square by the vault): the dark stops at the dividing wall's face; past it the cellar shows, not a black bar.
  g.fillStyle = '#060404';
  g.fillRect(box[0], box[1], LR.DIV[1] - box[0], box[3]);
  // The back wall, its bays and piers (the cellar's build, so the two read as one cellar).
  brickWall(g, r, x0, CE.CEIL - 40, x1, 0);
  weather(g, r, x0, x1, CE.CEIL - 40, 0);
  const edges = [x0, LR.GAP, LR.GAL[0], x1];
  for (let i = 0; i + 1 < edges.length; i++) bay(g, r, edges[i], edges[i + 1]);
  pier(g, r, LR.GAL[0]);
  cistern(g, r);
  floor(g, r, LR.GAP, LR.DIV[1]);
  // 2.5D (Nov 22, Adrian: Area 3 like Areas 1 and 2): what stands against the wall first (its feet go behind the floor's top), the
  // flagstones' top over the wall's foot, then what stands in the room on the middle line.
  lowStore(g, r);
  // The gallery's wall up there: its panelling, the books, the vault's frame (the deck's top covers their feet).
  galleryWall(g, r);
  flagTop(g, r, LR.GAP, LR.DIV[1] + 6, 0, [], TB, TF, 0);
  // Down here, in the room: the crates you climb, the cask by the cistern, sacks of cork; the gallery's back posts.
  standing(g, r);
  // The gallery: its deck seen from above, his chair and desk on it, the fascia, the front posts and braces.
  gallery(g, r);
  // The dividing wall in section over the arch, with the arch's dressed stone; the cellar's floor edge runs on through it.
  divider(g, r);
  // The far wall in section, and black past it.
  g.fillStyle = '#0c0806';
  g.fillRect(box[0], CE.CEIL - 60, x0 - box[0], LR.WATER + 60 - CE.CEIL + 60);
  line(g, INK, 1.4, [[x0, CE.CEIL - 40], [x0, LR.WATER + 40]]);
  // The floor's front over everything: the brightest line in the picture, its slab, and the broken end over the cistern.
  floorFront(g, r);
  return { c, box };
}

// The old cistern: the floor stops in a broken edge; under it a brick shaft into black water. A rusted grate hangs off the edge on one
// hinge, a chain runs down into the water, a stencil warns you off.
function cistern(g, r) {
  const a = LR.L;
  const b = LR.GAP;
  // The shaft's back wall going down, darker as it goes.
  brickWall(g, r, a, TB, b, LR.WATER + 40, 5, 12);
  g.fillStyle = vgrad(g, TB, LR.WATER + 20, [[0, 'rgba(0,0,0,.35)'], [0.5, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,.95)']]);
  g.fillRect(a, TB, b - a, LR.WATER + 20 - TB);
  // Its far rim (2.5D): the coping along the wall's foot seen from above, lit on its lip; the courses under it going down.
  for (let x = a; x < b; x += 22) ink(g, (x / 22) % 2 ? '#4c4538' : '#433d31', () => g.rect(x, TB - 3, 22, 5), 0.6);
  g.fillStyle = 'rgba(255,232,196,.18)';
  g.fillRect(a, TB + 1.4, b - a, 0.7);
  g.fillStyle = vgrad(g, TB + 2, TB + 12, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, TB + 2, b - a, 10);
  // Damp: streaks down the shaft, salt bloom near the water.
  for (let i = 0; i < 12; i++) {
    const x = a + 10 + r() * (b - a - 20);
    g.fillStyle = vgrad(g, 12, 12 + 60 + r() * 90, [[0, 'rgba(10,14,12,.5)'], [1, 'rgba(10,14,12,0)']]);
    g.fillRect(x, 12, 3 + r() * 6, 140);
  }
  // The water: black with a cold sheen line and a few glints.
  g.fillStyle = '#05080a';
  g.fillRect(a, LR.WATER, b - a, 60);
  line(g, 'rgba(150,176,190,.35)', 1, [[a, LR.WATER], [b, LR.WATER]]);
  for (let i = 0; i < 9; i++) line(g, 'rgba(160,186,200,.18)', 0.7, [[a + 14 + i * 26, LR.WATER + 4 + (i % 3) * 3], [a + 26 + i * 26, LR.WATER + 4 + (i % 3) * 3]]);
  // The chain from a ring in the wall down into the water.
  g.strokeStyle = '#1a1a1c';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(a + 48, TB + 4);
  g.quadraticCurveTo(a + 56, LR.WATER * 0.6, a + 52, LR.WATER + 4);
  g.stroke();
  for (let y = TB + 6; y < LR.WATER; y += 5) oval(g, 'rgba(140,110,80,.35)', a + 48 + Math.sin(y / 40) * 4 + (y / LR.WATER) * 4, y, 0.9, 1.6);
  ink(g, '#2a2a2c', () => g.arc(a + 48, TB + 2, 3, 0, TAU), 0.8);
  // The grate, torn off its frame: hanging from one hinge at the broken edge, down into the shaft.
  g.save();
  g.translate(b - 6, 6);
  g.rotate(1.25);
  ink(g, null, () => g.rect(0, -2, 70, 34), 1.4);
  for (let k = 0; k <= 70; k += 7) line(g, '#3a2a20', 1.4, [[k, -2], [k, 32]]);
  for (const yy of [-2, 15, 32]) line(g, '#4a3424', 1.8, [[0, yy], [70, yy]]);
  line(g, 'rgba(255,190,130,.18)', 0.7, [[0, -2.6], [70, -2.6]]);
  g.restore();
  // KEEP BACK in old paint on the far wall over the shaft.
  g.save();
  g.translate(a + 120, -40);
  g.rotate(-0.03);
  g.fillStyle = 'rgba(214,190,140,.4)';
  g.font = FONT(10, 900);
  g.textAlign = 'center';
  g.fillText('CISTERN', 0, 0);
  g.font = FONT(7, 800);
  g.fillText('KEEP BACK', 0, 11);
  g.restore();
}
// Where the wall meets the floor's back edge (2.5D, Nov 22): a course of dark stone along the wall's foot, its joints, salt bloom, the
// soot shadow; the floor's top covers the wall below it.
function floor(g, r, a, b) {
  ink(g, '#2e2620', () => g.rect(a, TB - 9, b - a, 9), 0.8);
  g.fillStyle = 'rgba(255,230,190,.07)';
  g.fillRect(a, TB - 9, b - a, 0.8);
  for (let x = a + 8 + r() * 10; x < b; x += 26 + r() * 18) line(g, 'rgba(0,0,0,.5)', 0.8, [[x, TB - 9], [x, TB]]);
  for (let i = 0; i < (b - a) / 10; i++) {
    g.fillStyle = `rgba(226,220,200,${(0.04 + r() * 0.08).toFixed(3)})`;
    g.fillRect(a + r() * (b - a), TB - 7 + r() * 5, 2 + r() * 8, 0.8);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(a, TB - 2, b - a, 2);
}
// The floor's near edge and the kerb under it; at the cistern, the flags snapped off in a ragged line across the whole top, a lip of
// them hanging, bits fallen into the shaft.
function floorFront(g, r) {
  const a = LR.GAP;
  const b = LR.DIV[1] + 6;
  // Nov 28: the cellar's stone front, the light map lights its lip (no ruled bright line).
  stoneFront(g, r, a, b, 0);
  nosing(g, r, a, b, 0, 0.8, TF);
  // Nov 22, second pass (Adrian: the zigzag read badly): each course of flags snapped at its own place, its broken end showing as a
  // narrow face of rough stone, a crack running back into the last whole flag, the kerb broken under it, chunks fallen into the shaft.
  const d = TF - TB;
  const rows = [[0, 0.27, 9], [0.27, 0.6, 2], [0.6, 1, 6]];
  for (const [u0, u1, end] of rows) {
    const y0 = TB + d * u0;
    const y1 = TB + d * u1;
    g.fillStyle = '#070505';
    g.fillRect(a - 16, y0, end + 16, y1 - y0 + 0.3);
    g.fillStyle = '#241a12';
    g.fillRect(a + end - 3, y0 + 0.4, 3, y1 - y0 - 0.4);
    g.fillStyle = 'rgba(255,232,196,.22)';
    g.fillRect(a + end - 3, y0 + 0.4, 3, 0.6);
  }
  line(g, 'rgba(0,0,0,.55)', 0.6, [[a + 9, TB + d * 0.1], [a + 18, TB + d * 0.3], [a + 15, TB + d * 0.5]]);
  g.fillStyle = '#070505';
  g.fillRect(a - 16, TF, 21, 10);
  g.fillStyle = '#1c150f';
  g.fillRect(a + 5, TF, 2.4, 9);
  for (const [x, y, s] of [[a - 8, TF + 26, 3], [a - 2, TF + 40, 2], [a - 12, TF + 60, 2.4]]) ink(g, '#3a2e22', () => g.rect(x, y, s * 2, s), 0.6);
}
// Under the gallery and by the cistern: what a store keeps.
function lowStore(g, r) {
  // A low stillage of casks against the back wall under the gallery.
  const s0 = -400;
  const s1 = -276;
  contact(g, (s0 + s1) / 2, 80);
  ink(g, '#3a2414', () => g.rect(s0 - 4, -6, s1 - s0 + 8, 6), 1);
  for (let i = 0; i < 3; i++) cask(g, r, s0 + 22 + i * 40, -24, 17, ['31', '29', '34'][i], i === 1);
  // A bottle rack beside it, half full, a few dusty.
  const b0 = -258;
  const b1 = -196;
  contact(g, (b0 + b1) / 2, 50);
  ink(g, '#2a1a0e', () => g.rect(b0, -60, b1 - b0, 60), 1.2);
  g.save();
  g.beginPath();
  g.rect(b0 + 3, -57, b1 - b0 - 6, 54);
  g.clip();
  g.fillStyle = '#0c0806';
  g.fillRect(b0, -60, b1 - b0, 60);
  for (let y = -57; y < -3; y += 6) for (let x = b0 + 4; x < b1 - 2; x += 6) {
    if (r() < 0.6) {
      const green = r() < 0.6;
      oval(g, green ? '#13200e' : '#2a0e0a', x, y + 3, 2.5, 2.5);
      if (r() < 0.5) oval(g, green ? 'rgba(160,200,140,.35)' : 'rgba(220,140,120,.3)', x - 0.8, y + 2.2, 0.7, 0.7);
    }
  }
  for (let x = b0 + 10; x < b1; x += 14) line(g, '#3e2614', 1.6, [[x, -57], [x, -3]]);
  g.restore();
  // Sacks of cork leaning by the posts, a hand truck against the wall.
  line(g, '#1e1e22', 2, [[-110, 0], [-96, -52]]);
  line(g, '#1e1e22', 2, [[-100, 0], [-86, -52]]);
  ink(g, '#2a2a2c', () => g.arc(-104, -4, 4, 0, TAU), 0.8);
}
// In the room, on the middle line: the gallery's back posts (z +11), sacks of cork, the cask by the cistern, the crates you climb.
function standing(g, r) {
  const [a, b, y] = LR.GAL;
  for (const px of LR.POSTS) {
    ink(g, '#3a342a', () => g.rect(px - 5, BACK_FOOT - 9, 10, 9), 0.8);
    ink(g, OAK_D, () => g.rect(px - 3.5, y + TB + 4, 7, BACK_FOOT - 9 - y - TB - 4), 0.9);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(px - 3.5, y + TB + 4, 7, BACK_FOOT - 9 - y - TB - 4);
  }
  // The deck's shadow on the flags under it, soft at both ends (Dec 8: it stopped on a ruled line at the arch).
  const fe = 40 / (b - a);
  g.fillStyle = hgrad(g, a, b, [[0, 'rgba(0,0,0,0)'], [fe, 'rgba(0,0,0,.3)'], [1 - fe, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, TB, b - a, TF - TB);
  void r;
  for (const [x, w] of [[-170, 22], [-150, 18]]) {
    contact(g, x, w * 0.7, 0.5);
    ink(g, '#6a5a40', () => g.roundRect(x - w / 2, -26, w, 26, [8, 8, 2, 2]), 1);
    line(g, 'rgba(0,0,0,.3)', 0.6, [[x - w / 2 + 3, -18], [x + w / 2 - 3, -17]]);
  }
  // A cask by the cistern's edge, its head stove in; spilt straw.
  contact(g, LR.GAP + 40, 24, 0.5);
  cask(g, r, LR.GAP + 40, -20, 19, 'X');
  for (let i = 0; i < 14; i++) line(g, 'rgba(210,180,100,.5)', 0.6, [[LR.GAP + 64 + r() * 50, -1 + (r() - 0.5) * 12], [LR.GAP + 62 + r() * 54, -3 - r() * 4 + (r() - 0.5) * 12]]);
  contact(g, (LR.CRATE[0] + LR.CRATE[1]) / 2, 34);
  climbCrate(g);
}
// The gallery's wall: panelled oak to the rail height, the brick over it, the books, the vault's frame in dressed stone, the lamp's bracket.
// Drawn before the floor, so the deck's top (gallery) covers their feet.
function galleryWall(g, r) {
  const [a, b, y] = LR.GAL;
  g.fillStyle = vgrad(g, y - 44, y, [[0, '#3a2414'], [1, '#22140a']]);
  g.fillRect(a, y - 44, b - a, 44);
  for (let x = a + 6; x < b; x += 28) {
    ink(g, null, () => g.rect(x, y - 38, 22, 32), 0.6);
    g.strokeStyle = 'rgba(255,214,160,.06)';
    g.lineWidth = 0.6;
    g.strokeRect(x + 2, y - 36, 18, 28);
  }
  ink(g, OAK, () => g.rect(a, y - 46, b - a, 4), 0.8);
  for (const [s0, s1] of LR.SHELVES) bookcase(g, r, s0, s1, y);
  const [vx, vy, vr] = LR.VAULT;
  // Nothing of it below the gallery's back edge (Adrian, Nov 22; 2.5D: the deck's top runs in front of the wall).
  g.save();
  g.beginPath();
  g.rect(vx - 80, CE.CEIL - 60, 160, y + TB - (CE.CEIL - 60));
  g.clip();
  // Nov 22, second pass (Adrian: cracks and a weird dark round the vault): dressed wedges that fill the whole ring, joints thin, each
  // stone lit on its upper face, a contact shadow just inside where the steel frame sits.
  const r0 = vr + 6;
  const r1 = vr + 21;
  for (let i = 0; i < 18; i++) {
    const a0 = (i / 18) * TAU;
    const a1 = ((i + 1) / 18) * TAU;
    g.fillStyle = i % 3 === 0 ? '#5e5648' : i % 2 ? '#554d40' : '#4c4538';
    g.beginPath();
    g.arc(vx, vy, r1, a0, a1);
    g.arc(vx, vy, r0, a1, a0, true);
    g.closePath();
    g.fill();
    const mid = (a0 + a1) / 2;
    g.fillStyle = `rgba(255,236,206,${(0.1 * Math.max(0, -Math.sin(mid))).toFixed(3)})`;
    g.fill();
    line(g, 'rgba(0,0,0,.45)', 0.6, [[vx + Math.cos(a0) * r0, vy + Math.sin(a0) * r0], [vx + Math.cos(a0) * r1, vy + Math.sin(a0) * r1]]);
  }
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.arc(vx, vy, r1, 0, TAU);
  g.stroke();
  ink(g, STEEL_D, () => g.arc(vx, vy, vr + 6, 0, TAU), 1.6);
  g.strokeStyle = 'rgba(255,240,210,.12)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(vx, vy, vr + 5, Math.PI * 1.1, Math.PI * 1.7);
  g.stroke();
  g.restore();
  const [lx, ly] = LR.VLAMP;
  ink(g, '#1e1e22', () => g.roundRect(lx - 4, ly - 14, 8, 10, 1.5), 0.8);
  for (const sy of [ly - 11, ly - 7]) oval(g, '#5a5e66', lx, sy, 0.8, 0.8);
  line(g, INK, 2.6, [[lx, ly - 6], [lx, ly - 2]]);
  line(g, '#2a2a2e', 1.4, [[lx, ly - 6], [lx, ly - 2]]);
}
// The gallery in 2.5D (Nov 22): its oak deck seen from above (you and Seddy on its middle line), his chair and desk standing on it, the
// fascia under the near edge with the joists' ends, the front posts (z -12) on stone plinths down to the floor with knee braces.
function gallery(g, r) {
  const [a, b, y] = LR.GAL;
  const fa = y + TF;
  // Under the deck: dark going back.
  g.fillStyle = vgrad(g, fa + 11, fa + 50, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, fa + 11, b - a, 40);
  boardTop(g, r, a, b, y);
  readingChair(g, LR.CHAIR, y);
  desk(g, r, y);
  frontPosts(g);
  // The fascia (Nov 28): a moulded oak beam, its cap rounded into the light, a bead under it, the face in long boards with their grain,
  // a drip shadow at its foot; lit where the lamps are, worn along its crest, never one ruled bright bar.
  g.fillStyle = vgrad(g, fa, fa + 11, [[0, '#5a3a20'], [0.22, '#3e2614'], [0.3, '#2a180c'], [0.38, '#4a2e18'], [1, '#2e1c10']]);
  g.fillRect(a, fa, b - a, 11);
  const ph = r() * 10;
  for (let x = a; x < b; x += 5) {
    const k = 0.5 + 0.5 * Math.sin(x / 41 + ph) * Math.sin(x / 97 + ph * 2);
    g.fillStyle = `rgba(255,214,160,${(0.1 + 0.16 * k).toFixed(3)})`;
    g.fillRect(x, fa - 0.4, 5.3, 1.1);
    g.fillStyle = `rgba(0,0,0,${(0.2 * (1 - k)).toFixed(3)})`;
    g.fillRect(x, fa + 4.2, 5.3, 6.6);
  }
  for (let x = a + 30 + r() * 40; x < b; x += 90 + r() * 70) line(g, 'rgba(0,0,0,.5)', 0.7, [[x, fa + 4], [x, fa + 10.6]]);
  for (let i = 0; i < (b - a) / 14; i++) {
    const x = a + r() * (b - a);
    line(g, 'rgba(0,0,0,.22)', 0.5, [[x, fa + 5 + r() * 4], [x + 8 + r() * 14, fa + 5 + r() * 4]]);
  }
  g.fillStyle = vgrad(g, fa + 11, fa + 15, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, fa + 11, b - a, 4);
}
// A tall bookcase of ledgers and books: oak sides and cornice, five shelves, spines in leather colours with gold bands, a few leaning, a
// gap here and there, a ledger lying flat. Mine.
function bookcase(g, r, x0, x1, y) {
  const top = y - 112;
  contact(g, (x0 + x1) / 2, (x1 - x0) * 0.6, 0.5);
  ink(g, '#140c06', () => g.rect(x0, top, x1 - x0, y - top), 1.4);
  const SPINES = ['#5a1a16', '#3a2a18', '#1e3420', '#4a3a22', '#2a2030', '#6a4a24', '#1a1a20', '#4a1c1c'];
  const rows = 5;
  const h = (y - top - 8) / rows;
  for (let i = 0; i < rows; i++) {
    const sy = top + 6 + (i + 1) * h;
    let x = x0 + 4;
    while (x < x1 - 6) {
      if (r() < 0.06) {
        x += 6 + r() * 6;
        continue;
      }
      const w = 2.6 + r() * 3.2;
      const bh = h * (0.62 + r() * 0.3);
      const lean = r() < 0.07 ? 0.25 : 0;
      const col = SPINES[Math.floor(r() * SPINES.length)];
      g.save();
      g.translate(x, sy - 1.6);
      g.rotate(lean);
      ink(g, col, () => g.rect(0, -bh, w, bh), 0.4);
      g.fillStyle = 'rgba(255,220,150,.55)';
      g.fillRect(0.3, -bh + 2, w - 0.6, 0.6);
      if (r() < 0.6) g.fillRect(0.3, -bh * 0.3, w - 0.6, 0.5);
      g.fillStyle = 'rgba(255,240,210,.08)';
      g.fillRect(0, -bh, 0.6, bh);
      g.restore();
      x += w + 0.4 + lean * 6;
    }
    if (i === 2) {
      ink(g, '#3a2a18', () => g.rect(x1 - 26, sy - 6, 20, 4.4), 0.5);
      ink(g, '#4a1c1c', () => g.rect(x1 - 24, sy - 10, 18, 4), 0.5);
    }
    ink(g, OAK, () => g.rect(x0 + 2, sy - 1.6, x1 - x0 - 4, 3), 0.6);
    g.fillStyle = 'rgba(255,214,160,.16)';
    g.fillRect(x0 + 2, sy - 1.6, x1 - x0 - 4, 0.6);
  }
  // The case's sides and cornice, oak, catching the light down one edge.
  for (const sx of [x0, x1 - 4]) ink(g, OAK, () => g.rect(sx, top, 4, y - top), 0.8);
  ink(g, OAK_L, () => g.rect(x0 - 3, top - 6, x1 - x0 + 6, 7), 1);
  g.fillStyle = 'rgba(255,220,170,.2)';
  g.fillRect(x0 - 3, top - 6, x1 - x0 + 6, 1);
  // Brass label holders on the shelves: LEDGERS by year.
  g.fillStyle = 'rgba(255,214,140,.5)';
  g.font = FONT(2.6, 800);
  g.textAlign = 'center';
  for (let i = 0; i < rows; i++) g.fillText(String(1921 + i * 3 + (x0 > -300 ? 15 : 0)), (x0 + x1) / 2, top + 6 + (i + 1) * h + 2.2);
}
function readingChair(g, x, y) {
  contact(g, x, 24, 0.5);
  // Side on, facing right: the back, the seat, the rolled arm, the stubby legs; oxblood leather, brass studs.
  ink(g, '#2a1210', () => g.roundRect(x - 16, y - 46, 9, 40, 3), 1.2);
  ink(g, '#4a1a16', () => g.roundRect(x - 14, y - 20, 28, 9, 3), 1.2);
  ink(g, '#3a1612', () => g.roundRect(x + 6, y - 28, 9, 17, 4), 1.1);
  for (let k = 0; k < 6; k++) oval(g, BRASS, x - 13 + k * 0.4, y - 42 + k * 6, 0.6, 0.6);
  for (const lx of [x - 12, x + 10]) ink(g, '#1a0e08', () => g.rect(lx, y - 11, 3, 11), 0.6);
  g.fillStyle = 'rgba(255,214,170,.16)';
  g.fillRect(x - 14, y - 20, 26, 0.8);
  // The ledger left on its arm.
  ink(g, '#e6dcc6', () => g.rect(x + 3, y - 31, 12, 2), 0.4);
  ink(g, '#3a2a18', () => g.rect(x + 3, y - 29.4, 12, 1.4), 0.4);
}
function desk(g, r, y) {
  const [d0, d1] = LR.DESK;
  contact(g, (d0 + d1) / 2, 40, 0.55);
  ink(g, OAK, () => g.rect(d0, y - 36, d1 - d0, 6), 1.2);
  g.fillStyle = 'rgba(255,214,160,.24)';
  g.fillRect(d0, y - 36, d1 - d0, 1);
  ink(g, OAK_D, () => g.rect(d0 + 2, y - 30, 18, 30), 1);
  for (const dy of [-26, -16, -6]) {
    line(g, 'rgba(0,0,0,.5)', 0.6, [[d0 + 3, y + dy + 8], [d0 + 19, y + dy + 8]]);
    oval(g, BRASS, d0 + 11, y + dy + 3.6, 1, 0.8);
  }
  ink(g, OAK_D, () => g.rect(d1 - 5, y - 30, 4, 30), 0.8);
  // On it: the blotter, a stack of ledgers, the adding machine, the inkwell and pen.
  ink(g, '#1e3020', () => g.rect(d0 + 18, y - 37.6, 22, 1.6), 0.4);
  for (let i = 0; i < 3; i++) ink(g, ['#4a1c1c', '#3a2a18', '#1e3420'][i], () => g.rect(d0 + 2 + i * 0.6, y - 40 - i * 3.6, 16, 3.6), 0.5);
  ink(g, '#2a2a2e', () => g.roundRect(d0 + 22, y - 44, 13, 7, [3, 1, 1, 1]), 0.8);
  for (let k = 0; k < 4; k++) oval(g, '#d8d0c0', d0 + 24.6 + k * 2.6, y - 41, 0.7, 0.7);
  line(g, '#3a3a3e', 1, [[d0 + 35, y - 42], [d0 + 39, y - 47]]);
  ink(g, '#101012', () => g.roundRect(d1 - 22, y - 40, 5, 4, 1), 0.5);
  line(g, '#e6dcc6', 0.7, [[d1 - 20, y - 40], [d1 - 16, y - 48]]);
  // The banker's lamp: brass stem, a green glass shade (the glow under it is live).
  const [lx, ly] = LR.LAMP;
  ink(g, BRASS, () => g.rect(lx - 6, y - 38.6, 12, 2.4), 0.6);
  line(g, '#8a6a2a', 1.4, [[lx, y - 37], [lx, ly + 2]]);
  ink(g, '#1e5a36', () => {
    g.moveTo(lx - 11, ly + 3);
    g.quadraticCurveTo(lx - 10, ly - 4, lx, ly - 4.6);
    g.quadraticCurveTo(lx + 10, ly - 4, lx + 11, ly + 3);
    g.closePath();
  }, 1);
  g.fillStyle = 'rgba(200,255,220,.25)';
  g.fillRect(lx - 7, ly - 3, 8, 0.8);
  void r;
}
// The dividing wall over the arch in section: brick, its dressed arch stones along the opening's crown, quoins down to the springing.
function divider(g, r) {
  const [a, b] = LR.DIV;
  const crown = -LR.ARCH;
  g.fillStyle = '#100a08';
  g.fillRect(a, CE.CEIL - 60, b - a, crown - CE.CEIL + 60);
  brickWall(g, r, a, CE.CEIL - 40, b, crown, 5, 10);
  g.fillStyle = vgrad(g, CE.CEIL - 40, crown, [[0, 'rgba(0,0,0,.65)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(a, CE.CEIL - 40, b - a, crown - CE.CEIL + 40);
  // The arch stones: the soffit seen edge on, a row of dressed blocks, the keystone a touch proud.
  // Nov 22, second pass (they read as three loose blocks): the arch's soffit as one dressed lintel course flush with the wall, its joints
  // faint, only its underside catching the cellar's light.
  // Dec 8 (Adrian: it looked unfinished, a flat grey slab): three dressed stones, each its own tone, a lit top arris and a soft shade
  // at its foot, hairline joints, the middle one a keystone standing a touch proud; the brick over it shaded where it sits.
  g.fillStyle = vgrad(g, crown - 10, crown - 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(a, crown - 10, b - a, 8);
  const sw = (b - a) / 3;
  ['#5a5144', '#665c4c', '#544b3f'].forEach((tone, i) => {
    const k = i === 1 ? 1.5 : 0;
    const x = a + i * sw + 0.4;
    const w = sw - 0.8;
    g.fillStyle = vgrad(g, crown - 2 - k, crown + 10 + k, [[0, tone], [0.7, tone], [1, '#2e2820']]);
    g.fillRect(x, crown - 2 - k, w, 12 + 2 * k);
    g.fillStyle = 'rgba(255,236,206,.16)';
    g.fillRect(x, crown - 2 - k, w, 0.8);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(x + w - 1, crown - 2 - k, 1, 12 + 2 * k);
  });
  g.fillStyle = 'rgba(255,230,190,.22)';
  g.fillRect(a, crown + 9.2, b - a, 0.8);
  line(g, INK, 1.4, [[a, CE.CEIL - 40], [a, crown + 10]]);
  line(g, INK, 1.4, [[b, CE.CEIL - 40], [b, crown + 10]]);
  // Under it, the passage's far side: dark brick, a draught of the cellar's warmer light.
  brickWall(g, r, a, crown + 10, b, TB, 5, 12);
  g.fillStyle = vgrad(g, crown + 10, TB, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,.08)']]);
  g.fillRect(a, crown + 10, b - a, TB - crown - 10);
  // The passage's reveals in shade either side, so its far wall reads set back behind the opening (Dec 8).
  g.fillStyle = hgrad(g, a, b, [[0, 'rgba(0,0,0,.5)'], [0.3, 'rgba(0,0,0,0)'], [0.75, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(a, crown + 10, b - a, TB - crown - 10);
  glow(g, '255,200,130', b, -50, 40, 0.18);
}

// ---------- The light (the War Room's way): a low-res map multiplied over the room and everyone in it ----------
let lightMap = null;
export function bakeTallyLight() {
  if (lightMap) return lightMap;
  const box = [LR.L - 50, CE.CEIL - 10, LR.DIV[1] + 4 - (LR.L - 50), LR.WATER + 20 - (CE.CEIL - 10)];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  // A cool dark between the lamps, darker down the cistern and under the gallery's deck.
  // Nov 28: slate, no purple; the floor's front going dark under the room.
  g.fillStyle = 'rgb(72,80,94)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.fillStyle = vgrad(g, TF, TF + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(LR.GAP, TF, box[0] + box[2] - LR.GAP, 60);
  g.fillStyle = vgrad(g, 0, LR.WATER, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.8)']]);
  g.fillRect(LR.L, 0, LR.GAP - LR.L, LR.WATER + 20);
  // Under the deck: one sheet, faded out over its last 40 to the arch (Dec 8: it stopped on a ruled edge there).
  {
    const [u0, u1, uy] = [LR.GAL[0] - 20, LR.GAL[1], LR.GAL[2] + TF + 8];
    const sh = canvas((u1 - u0) * k, 70 * k);
    const sg = sh.getContext('2d');
    sg.scale(k, k);
    sg.translate(-u0, -uy);
    sg.fillStyle = vgrad(sg, uy, uy + 70, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    sg.fillRect(u0, uy, u1 - u0, 70);
    sg.globalCompositeOperation = 'destination-out';
    sg.fillStyle = hgrad(sg, u1 - 40, u1, [[0, 'rgba(0,0,0,0)'], [1, '#000']]);
    sg.fillRect(u1 - 40, uy, 40, 70);
    g.drawImage(sh, u0, uy, u1 - u0, 70);
  }
  g.globalCompositeOperation = 'lighter';
  // The play line lifted a little, so the guards' dark coats read against the wall (Nov 28).
  g.fillStyle = vgrad(g, -80, TF, [[0, 'rgba(60,52,44,0)'], [0.5, 'rgba(60,52,44,.6)'], [1, 'rgba(60,52,44,.3)']]);
  g.fillRect(LR.GAP, -80, box[0] + box[2] - LR.GAP, 80 + TF);
  // The lantern over the cart: a warm pool on the floor and the cart, a wide soft halo.
  const [lx, len] = LR.LANTERN;
  const ly = CE.CEIL + len;
  glow(g, '255,176,96', lx, ly + 10, 210, 0.5, 170);
  glow(g, '255,200,130', lx, -20, 170, 0.55, 60);
  glow(g, '255,214,160', lx, ly + 8, 70, 0.55);
  // The caged bulb under the gallery, by the bottle rack.
  glow(g, '255,186,110', -250, -60, 120, 0.45, 80);
  glow(g, '255,200,130', -250, -10, 90, 0.4, 30);
  // The banker's lamp: a green-gold pool on the desk and his chair, a little up the books.
  const [bx, by] = LR.LAMP;
  glow(g, '210,230,150', bx, by + 20, 120, 0.5, 70);
  glow(g, '255,220,150', bx - 30, LR.GAL[2] - 30, 90, 0.35, 50);
  // The lamp over the vault.
  glow(g, '255,190,120', LR.VLAMP[0], LR.VLAMP[1] + 30, 110, 0.5, 90);
  glow(g, '255,206,150', LR.VAULT[0], LR.VAULT[1], 70, 0.25);
  // The cellar's light through the arch, and a cold breath off the cistern's water.
  glow(g, '255,200,130', LR.DIV[1], -60, 110, 0.4, 80);
  glow(g, '120,150,170', (LR.L + LR.GAP) / 2, LR.WATER - 10, 140, 0.3, 40);
  // The lantern's and the caged bulb's pools on the floor and its front.
  glow(g, '255,210,150', lx, 0, 130, 0.5, 18);
  glow(g, '255,200,140', lx, TF + 8, 110, 0.3, 14);
  glow(g, '255,200,140', -250, TF + 8, 90, 0.25, 14);
  g.globalCompositeOperation = 'source-over';
  return (lightMap = { c, box });
}
export function relightTally(g) {
  const L = bakeTallyLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Live ----------
// The lantern on its chain (sway in radians), its flame and halo; the banker's lamp's glow; the caged bulb; the sconce. After the light map,
// so the lamps themselves read untouched.
export function drawTallyLamps(g, now, sway) {
  const [x, len] = LR.LANTERN;
  const top = CE.CEIL - 4;
  const lx = x + Math.sin(sway) * len;
  const ly = top + Math.cos(sway) * len;
  g.strokeStyle = '#141210';
  g.lineWidth = 1.4;
  g.setLineDash([2, 1.2]);
  g.beginPath();
  g.moveTo(x, top);
  g.lineTo(lx, ly - 10);
  g.stroke();
  g.setLineDash([]);
  g.save();
  g.translate(lx, ly);
  g.rotate(-sway);
  const f = 0.86 + 0.14 * Math.sin(now / 71) * Math.sin(now / 233);
  light(g, '255,190,110', 0, 6, 34, 0.42 * f);
  ink(g, '#1a1816', () => {
    g.moveTo(-6, -8);
    g.lineTo(6, -8);
    g.lineTo(4, -12);
    g.lineTo(-4, -12);
    g.closePath();
  }, 0.9);
  ink(g, 'rgba(255,214,150,.55)', () => g.rect(-5, -8, 10, 14), 0.9);
  for (const sx of [-5, 0, 5]) line(g, '#1a1816', 1, [[sx, -8], [sx, 6]]);
  ink(g, '#1a1816', () => g.rect(-6, 6, 12, 2.4), 0.8);
  oval(g, '#fff0c0', 0, 0, 1.6 * f, 3 * f);
  g.restore();
  // The bulb under the gallery, the banker's lamp, the sconce.
  const b = 0.92 + 0.08 * Math.sin(now / 97 + 1);
  oval(g, '#fff1c8', -250, LR.GAL[2] + 18, 3, 3.8);
  line(g, '#141210', 1, [[-250, LR.GAL[2] + 10], [-250, LR.GAL[2] + 14]]);
  light(g, '255,214,160', -250, LR.GAL[2] + 18, 16, 0.5 * b);
  const [bx, by] = LR.LAMP;
  light(g, '220,240,170', bx, by + 4, 22, 0.3);
  oval(g, '#fff6d8', bx, by + 3, 4, 0.8);
  const [vx, vy] = LR.VLAMP;
  ink(g, '#1e1e22', () => {
    g.moveTo(vx - 7, vy + 5);
    g.quadraticCurveTo(vx - 6, vy - 2, vx, vy - 2.4);
    g.quadraticCurveTo(vx + 6, vy - 2, vx + 7, vy + 5);
    g.closePath();
  }, 0.9);
  oval(g, '#ffe9b8', vx, vy + 5.6, 2.4, 1.6);
  light(g, '255,214,160', vx, vy + 6, 18, 0.45 * b);
  return [lx, ly];
}
// The gallery's front posts (z -12) on their plinths, with their knee braces: nearer than the play line, so drawn again over you.
function frontPosts(g) {
  const fa = LR.GAL[2] + TF;
  for (const px of LR.POSTS) {
    ink(g, '#4a4438', () => g.rect(px - 7, POST_FOOT - 12, 14, 12), 1);
    g.fillStyle = 'rgba(255,240,210,.1)';
    g.fillRect(px - 7, POST_FOOT - 12, 14, 1.2);
    ink(g, OAK, () => g.rect(px - 4.5, fa + 10, 9, POST_FOOT - 12 - fa - 10), 1.1);
    g.fillStyle = hgrad(g, px - 4.5, px + 4.5, [[0, 'rgba(255,214,160,.14)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    g.fillRect(px - 4.5, fa + 10, 9, POST_FOOT - 12 - fa - 10);
    for (const s of [-1, 1]) line(g, OAK_D, 3, [[px + s * 4, fa + 34], [px + s * 24, fa + 11]]);
  }
}
// The crate you climb, standing on the middle line: drawn again over you while your feet are below its top (Adrian, Dec 8: walking past
// it you looked to be stepping on it).
function climbCrate(g) {
  const [c0, c1, ch] = LR.CRATE;
  const ct = -ch;
  g.fillStyle = vgrad(g, ct + TB, ct + TF, [[0, '#2e2014'], [1, '#5a4028']]);
  g.fillRect(c0, ct + TB, c1 - c0, TF - TB);
  for (let k = 1; k < 4; k++) line(g, 'rgba(0,0,0,.5)', 0.6, [[c0, ct + TB + ((TF - TB) * k) / 4], [c1, ct + TB + ((TF - TB) * k) / 4]]);
  for (const sx of [c0 + 2, c1 - 4]) ink(g, '#3a2818', () => g.rect(sx, ct + TB, 2, TF - TB), 0.4);
  g.fillStyle = 'rgba(255,224,176,.6)';
  g.fillRect(c0, ct + TF - 1, c1 - c0, 1);
  ink(g, '#4a3420', () => g.rect(c0, ct + TF, c1 - c0, ch), 1);
  for (let k = 1; k < 4; k++) line(g, 'rgba(0,0,0,.4)', 0.7, [[c0 + 2, ct + TF + (ch * k) / 4], [c1 - 2, ct + TF + (ch * k) / 4]]);
  line(g, '#3a2818', 2.4, [[c0 + 3, ct + TF + 2], [c1 - 3, TF - 2]]);
  g.fillStyle = 'rgba(232,214,160,.45)';
  g.font = FONT(4, 900);
  g.textAlign = 'center';
  g.fillText('WINERY', (c0 + c1) / 2, ct + TF + ch / 2 + 1.5);
  g.fillStyle = 'rgba(255,214,160,.14)';
  g.fillRect(c0, ct + TF, c1 - c0, 0.8);
}
// Over you and the men, under the light (tallyroom.js drawRail): the front posts always, the crate while you (y: your feet) are below its top.
export function drawTallyFront(g, y) {
  g.save();
  frontPosts(g);
  if (y > -LR.CRATE[2] + 1) climbCrate(g);
  g.restore();
}
// The gallery's balustrade, over anyone up there: an oak rail on turned balusters, a newel at each end.
export function drawTallyRail(g) {
  // 2.5D (Nov 22): on the deck's near edge (z -14), so its feet sit on the deck's front and you stand behind it.
  const [a, b, gy] = LR.GAL;
  const y = gy + RAIL_FOOT;
  const top = y - 22;
  for (let x = a + 8; x < b - 4; x += 9) {
    line(g, INK, 2.6, [[x, y], [x, top + 2]]);
    line(g, OAK_L, 1.4, [[x, y], [x, top + 2]]);
    oval(g, OAK, x, y - 8, 1.6, 1.2);
  }
  for (const x of [a + 3, b - 3]) ink(g, OAK, () => g.rect(x - 3, top - 2, 6, -top + y), 1);
  ink(g, OAK, () => g.rect(a, top - 2, b - a, 4), 1.1);
  g.fillStyle = 'rgba(255,220,170,.25)';
  g.fillRect(a, top - 2, b - a, 0.8);
}
// Dust in the lamps' light and a few drips into the cistern (fixed by time, so a held frame holds).
export function drawTallyAir(g, now, cam) {
  if (cam.x - 600 > LR.DIV[1]) return;
  g.fillStyle = 'rgba(255,236,200,.5)';
  for (const [lx, ly] of [[LR.LANTERN[0], -60], [-250, -50], [LR.LAMP[0], -150]]) {
    for (let i = 0; i < 9; i++) {
      const ph = i * 2.39 + lx;
      const x = lx + Math.sin(now / 4100 + ph) * 60 + Math.sin(now / 1700 + ph * 3) * 8;
      const y = ly + Math.cos(now / 5300 + ph * 1.7) * 44;
      g.globalAlpha = Math.max(0, 0.22 + 0.22 * Math.sin(now / 900 + ph));
      g.fillRect(x, y, 0.9, 0.9);
    }
  }
  g.globalAlpha = 1;
  // Rings on the cistern's water from a drip off the broken edge.
  const u = (now % 2600) / 2600;
  g.strokeStyle = `rgba(170,196,210,${(0.35 * (1 - u)).toFixed(3)})`;
  g.lineWidth = 0.6;
  g.beginPath();
  g.ellipse(LR.GAP - 30, LR.WATER, 2 + u * 16, 0.6 + u * 2, 0, 0, TAU);
  g.stroke();
}

// ---------- The chest on the cart (Adrian: a winery chest, not the coin chest) ----------
// An oak wine strongbox: staved like a cask's head on its end panels, iron straps, brass corners, THE CROWN's mark burnt into the front, a
// padlocked hasp with a wax seal. open 0-1 swings the lid back; coins glint inside while there are any (full). x is its middle, y its base.
export function drawChest(g, x, y, open = 0, full = true, now = 0) {
  const w = 30;
  const h = 15;
  oval(g, 'rgba(0,0,0,.45)', x, y - 0.5, w * 0.55, 1.6);
  ink(g, '#5a3818', () => g.roundRect(x - w / 2, y - h, w, h, 1.5), 1.2);
  g.save();
  g.beginPath();
  g.rect(x - w / 2, y - h, w, h);
  g.clip();
  for (let k = 1; k < 6; k++) line(g, 'rgba(0,0,0,.3)', 0.5, [[x - w / 2 + k * 5, y - h], [x - w / 2 + k * 5, y]]);
  g.fillStyle = vgrad(g, y - h, y, [[0, 'rgba(255,214,150,.18)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x - w / 2, y - h, w, h);
  g.restore();
  for (const sx of [x - w / 2 + 5, x + w / 2 - 7]) ink(g, '#1e1e22', () => g.rect(sx, y - h, 2, h), 0.4);
  for (const [cx, cy] of [[x - w / 2, y - h], [x + w / 2 - 3, y - h], [x - w / 2, y - 3], [x + w / 2 - 3, y - 3]]) ink(g, BRASS, () => g.rect(cx, cy, 3, 3), 0.4);
  // The brand: a crown burnt in, dark.
  g.strokeStyle = 'rgba(30,14,6,.75)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(x - 5, y - 4);
  g.lineTo(x - 5, y - 9);
  g.lineTo(x - 2.4, y - 6.4);
  g.lineTo(x, y - 10);
  g.lineTo(x + 2.4, y - 6.4);
  g.lineTo(x + 5, y - 9);
  g.lineTo(x + 5, y - 4);
  g.closePath();
  g.stroke();
  // The lid: closed, a domed oak lid with a strap; open, swung back on its hinges, the inside dark and the coins catching the light.
  if (open > 0.02) {
    if (full) {
      ink(g, '#1a0e06', () => g.rect(x - w / 2 + 2, y - h - 2, w - 4, 3), 0.5);
      for (let i = 0; i < 9; i++) {
        const cx = x - w / 2 + 5 + i * 2.6;
        oval(g, i % 3 ? '#d9a441' : '#ffd35c', cx, y - h - 1 - (i % 2) * 1.2, 1.6, 1);
      }
      const tw = 0.5 + 0.5 * Math.sin(now / 160);
      light(g, '255,214,120', x + 3, y - h - 2, 12, 0.3 * open * tw);
    }
    g.save();
    g.translate(x + w / 2, y - h);
    g.rotate(-1.9 * open);
    ink(g, '#4a2e14', () => g.roundRect(-w, -5, w, 5, [3, 3, 0, 0]), 1.1);
    ink(g, '#1e1e22', () => g.rect(-w + 4, -5, 2, 5), 0.4);
    g.restore();
  } else {
    ink(g, '#4a2e14', () => g.roundRect(x - w / 2 - 1, y - h - 5, w + 2, 5.5, [3, 3, 0, 0]), 1.1);
    g.fillStyle = 'rgba(255,214,150,.22)';
    g.fillRect(x - w / 2 + 1, y - h - 4.6, w - 2, 0.8);
    ink(g, '#1e1e22', () => g.rect(x - 1.4, y - h - 5, 2.8, 6), 0.4);
    // The hasp, its padlock, the seal.
    ink(g, '#3a3a40', () => g.roundRect(x - 2, y - h + 0.4, 4, 4.4, 0.8), 0.5);
    oval(g, '#8a1414', x + 4, y - h + 2.6, 1.6, 1.6);
  }
}

// ---------- The vault ----------
// The door in its frame. st: { open 0-1 (the swing toward us on its left hinge), bolts 0-1 (drawn back), dial (radians), wheel (radians),
// items: what's still inside ({ coins }) }. While closed, the lock window under the dial shows its five pins (pins: their heights,
// 0 down to 1 set; mark: the gold mark's place on each, 0-1; set: which are set).
export function drawVault(g, now, st) {
  const [vx, vy, vr] = LR.VAULT;
  const open = st.open ?? 0;
  // Inside: a recess lined in green baize, a shelf, a small bulb, the Cellar Coat on its hanger and the Courier's Satchel on its hook
  // (Dec 14, Adrian: the vault's two new pieces), bare once taken.
  if (open > 0.001) {
    ink(g, '#0a0c0a', () => g.arc(vx, vy, vr - 1, 0, TAU), 1);
    g.save();
    g.beginPath();
    g.arc(vx, vy, vr - 2, 0, TAU);
    g.clip();
    g.fillStyle = vgrad(g, vy - vr, vy + vr, [[0, '#1a2a1c'], [1, '#0a120c']]);
    g.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
    light(g, '255,224,170', vx, vy - vr + 8, 40, 0.45 * open);
    ink(g, '#3a2414', () => g.rect(vx - vr, vy + 20, vr * 2, 4), 0.6);
    // The rail and its hanger.
    line(g, BRASS, 1.2, [[vx - 26, vy - 24], [vx + 26, vy - 24]]);
    if (st.items?.coat) hungCoat(g, vx - 9, vy - 24);
    else line(g, '#8a8a90', 0.8, [[vx - 9, vy - 24], [vx - 15, vy - 18], [vx - 3, vy - 18], [vx - 9, vy - 24]]);
    oval(g, '#8a8a90', vx + 16, vy - 14, 1.4, 1.4);
    if (st.items?.satchel) hungSatchel(g, vx + 16, vy - 14);
    // The coins (150, Nov 22): stacks on the shelf.
    if (st.items?.coins) for (const [cx, n] of [[vx - 20, 5], [vx - 13, 7], [vx - 6, 4], [vx + 4, 6]]) {
      for (let k = 0; k < n; k++) ink(g, k % 2 ? '#d9a441' : '#ffd35c', () => g.rect(cx - 2.6, vy + 19 - k * 1.3, 5.2, 1.3), 0.3);
    }
    g.restore();
    g.fillStyle = vgrad(g, vy - vr, vy - vr + 20, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(vx - vr, vy - vr, vr * 2, 20);
  }
  // The door: on its hinge at the frame's left, swinging toward us, so it narrows to its edge and then shows its back.
  const hx = vx - vr;
  const c = Math.cos(open * Math.PI * 0.62);
  g.save();
  g.translate(hx, vy);
  g.scale(Math.max(0.05, Math.abs(c)), 1);
  g.translate(-hx, -vy);
  const face = c > 0;
  // The door's thickness: a steel rim seen as the door turns.
  if (open > 0.02) ink(g, '#5a5e66', () => g.ellipse(vx + 6 * (1 - c), vy, vr + 1, vr + 1, 0, 0, TAU), 1.2);
  ink(g, face ? STEEL : '#2a2c30', () => g.arc(vx, vy, vr, 0, TAU), 1.6);
  g.save();
  g.beginPath();
  g.arc(vx, vy, vr, 0, TAU);
  g.clip();
  g.fillStyle = vgrad(g, vy - vr, vy + vr, [[0, 'rgba(255,255,255,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
  g.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
  for (const rr of [vr - 5, vr - 14]) {
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(vx, vy, rr, 0, TAU);
    g.stroke();
  }
  g.restore();
  if (face) {
    // Rivets round the rim, a brushed band, the bolts at the edge (drawn back as it unlocks), the spoked wheel, the dial.
    for (let i = 0; i < 20; i++) oval(g, '#6a6e76', vx + Math.cos((i / 20) * TAU) * (vr - 2.6), vy + Math.sin((i / 20) * TAU) * (vr - 2.6), 0.9, 0.9);
    const bolts = st.bolts ?? 0;
    for (const ang of [-0.5, 0, 0.5]) {
      const out = (1 - bolts) * 5;
      g.save();
      g.translate(vx, vy);
      g.rotate(ang);
      ink(g, '#8a8e96', () => g.rect(vr - 6 + out - 4, -2.4, 8, 4.8), 0.6);
      g.restore();
    }
    g.save();
    g.translate(vx - 14, vy);
    g.rotate(st.wheel ?? 0);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 4);
      line(g, INK, 3, [[-9, 0], [9, 0]]);
      line(g, '#9a9ea6', 1.6, [[-9, 0], [9, 0]]);
    }
    for (let k = 0; k < 8; k++) oval(g, '#c9a14e', Math.cos((k / 8) * TAU) * 9, Math.sin((k / 8) * TAU) * 9, 1.2, 1.2);
    ink(g, '#5a5e66', () => g.arc(0, 0, 3, 0, TAU), 0.8);
    g.restore();
    // The dial: brass, ticked, its index at the top.
    ink(g, '#b88a3e', () => g.arc(vx + 12, vy - 8, 8, 0, TAU), 1);
    g.save();
    g.translate(vx + 12, vy - 8);
    g.rotate(st.dial ?? 0);
    for (let k = 0; k < 20; k++) {
      g.rotate(TAU / 20);
      line(g, k % 5 ? 'rgba(40,24,8,.6)' : '#1a0e04', 0.5, [[0, -7.6], [0, k % 5 ? -6.4 : -5.6]]);
    }
    ink(g, '#8a6a2a', () => g.arc(0, 0, 3.4, 0, TAU), 0.6);
    line(g, '#fff1b8', 0.8, [[0, -3], [0, -1]]);
    g.restore();
    oval(g, '#ff5a4d', vx + 12, vy - 17.2, 0.6, 0.8);
    // The lock window under the dial: five pins behind glass, the shear line across them.
    lockWindow(g, vx + 12, vy + 12, st);
  }
  g.restore();
}
// The lock window in the door's face (centre cx, cy): a brass plate with five slots, a pin in each riding up and down with a gold mark on
// it, the cream shear line across; a set pin sits on the line, its mark lit. Small: the puzzle's camera is right on it.
export const PIN_N = 5;
export function lockWindow(g, cx, cy, st) {
  const W = 22;
  const H = 12;
  ink(g, '#8a6a2a', () => g.roundRect(cx - W / 2 - 1.6, cy - H / 2 - 1.6, W + 3.2, H + 3.2, 1.4), 0.7);
  ink(g, '#0c0a08', () => g.rect(cx - W / 2, cy - H / 2, W, H), 0.5);
  const sw = W / PIN_N;
  for (let i = 0; i < PIN_N; i++) {
    const sx = cx - W / 2 + i * sw + sw / 2;
    const set = st.set?.[i];
    const p = set ? 0.5 : st.pins?.[i] ?? 0;
    // The pin: a brass bar whose top rides between the window's bottom and top.
    const top = cy + H / 2 - 2 - p * (H - 4);
    ink(g, set ? '#e2b85a' : '#a8843c', () => g.rect(sx - 1.4, top, 2.8, cy + H / 2 - top), 0.35);
    // Its gold mark (where it has to be stopped): rides with the pin.
    const m = top + 1.2;
    line(g, set ? '#fff1b8' : '#ffd35c', 0.7, [[sx - 1.4, m], [sx + 1.4, m]]);
    if (set) light(g, '255,214,120', sx, cy, 4, 0.5);
    // Slot sides.
    if (i) line(g, 'rgba(255,214,150,.18)', 0.3, [[sx - sw / 2, cy - H / 2], [sx - sw / 2, cy + H / 2]]);
  }
  // The shear line.
  line(g, 'rgba(255,241,184,.85)', 0.4, [[cx - W / 2, cy - 0.6], [cx + W / 2, cy - 0.6]]);
  g.fillStyle = 'rgba(255,255,255,.07)';
  g.fillRect(cx - W / 2, cy - H / 2, W, 2);
}
// The Cellar Coat on its hanger: black wool to the knee, open on its wine lining, the collar up.
function hungCoat(g, x, y) {
  line(g, '#8a8a90', 0.8, [[x, y], [x - 6, y + 5], [x + 6, y + 5], [x, y]]);
  ink(g, '#1f1f25', () => {
    g.moveTo(x - 7, y + 5);
    g.lineTo(x + 7, y + 5);
    g.lineTo(x + 11, y + 22);
    g.lineTo(x + 8, y + 23);
    g.lineTo(x + 7.5, y + 14);
    g.lineTo(x + 8.5, y + 38);
    g.lineTo(x - 8.5, y + 38);
    g.lineTo(x - 7.5, y + 14);
    g.lineTo(x - 8, y + 23);
    g.lineTo(x - 11, y + 22);
    g.closePath();
  }, 1);
  ink(g, '#6a1d28', () => g.rect(x - 0.6, y + 7, 2.2, 31), 0.4);
  for (const k of [12, 18, 24]) oval(g, '#2c2c33', x - 2.2, y + k, 0.7, 0.7);
  ink(g, '#1f1f25', () => {
    g.moveTo(x - 5, y + 4);
    g.lineTo(x - 3, y + 1);
    g.lineTo(x, y + 6);
    g.lineTo(x + 3, y + 1);
    g.lineTo(x + 5, y + 4);
  }, 0.5);
}
// The Courier's Satchel on its hook: dark leather, a deep flap, the brass buckle, the strap looped over the hook.
function hungSatchel(g, x, y) {
  line(g, '#3a2a20', 1, [[x - 6, y + 9], [x, y], [x + 6, y + 9]]);
  ink(g, '#231915', () => g.roundRect(x - 8, y + 8, 16, 12, [1.5, 1.5, 3, 3]), 1);
  ink(g, '#2e211a', () => g.roundRect(x - 8.4, y + 7.6, 16.8, 8.4, [1.5, 1.5, 3, 3]), 0.9);
  ink(g, '#c9a24a', () => g.roundRect(x - 1.5, y + 13.4, 3, 2.2, 0.4), 0.4);
}
