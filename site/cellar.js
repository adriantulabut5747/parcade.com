// Area 3's winery, the art (Nov 17; docs/hotel.md, the winery section; the film and the part you play are winery.js). Two places:
//  THE STAIR  the winery's stair down from the Counting House (Adrian, Nov 17: through the door it's the winery at once; the door the same
//             as the Counting House's), seen in section: three storeys of landings round an open well, the flights zigzagging across the
//             back wall, old brick over oak stave wainscot, bottle racks, casks on cradles, crates, caged bulbs, the CROWN's name painted on
//             the brick, a cask hoist over the well. No bottom storey and no door down there (Adrian): the well goes on down through the
//             cellar's vault as the hoist's shaft (SHAFT), so the rope drops you straight into the cellar.
//  THE CELLAR The Boss's wine cellar under it: THE CROWN's cellar kept (Adrian, Nov 17: "keep it, enhance it"): brick barrel vaults on
//             piers, casks on cradles, diamond bottle bins, the tasting table and its candles, the patched end wall with DO NOT TOUCH and
//             light in its cracks; now with voussoirs, stone imposts and plinths, soot and saltpetre, damp streaks, wet flagstones with
//             puddles, chalk on the casks, bottles catching the light, hanging bulbs that swing, drips, dust, a rat.
// Baked once per sharpness (`px`); the live layer is glows, flames, drips and a few lines. Interior rule (CLAUDE.md, Interiors): the cellar
// is the War Room's height, floor 0, ceiling CE.CEIL -235, played at camera y -110, zoom 1.45. Every shape, colour and spot here is mine,
// unconfirmed.
import { canvas, glow, light, ink, line, oval, poly, seeded, vgrad, hgrad, mix, TAU, INK } from './paint.js';
import { OVER, ROOM_BACK, ROOM_FRONT, DUCT_BACK, DUCT_FRONT, sOf } from './depth.js';

// 2.5D (Nov 22, Adrian: Area 3 like Areas 1 and 2; docs/2.5d.md "Rooms"): every floor's top runs from y + TB (the wall's foot) to y + TF
// (its near edge), you on its middle line y. The order in every bake: the wall and what's on it, then the top painted over the wall's
// foot, then what stands in the room, then the near edge and the cut under it. A post at the front of a deck (z -12) meets the floor at
// y + POST_FOOT. Thin pieces (the speakeasy's beam) use depth.js's DUCT_BACK / DUCT_FRONT.
export const TB = ROOM_BACK;
export const TF = ROOM_FRONT;
export const POST_FOOT = OVER * (sOf(-12) - 1);
// And one at the back of it (z +12).
export const BACK_FOOT = OVER * (sOf(12) - 1);
export { DUCT_BACK, DUCT_FRONT };
// The stair's landings are walkways (Nov 22, Adrian: too wide, make them thinner): 8 each way, a top about 11.5 deep, LB to LF.
const LB = OVER * (sOf(8) - 1);
const LF = OVER * (sOf(-8) - 1);
// Flagstones seen from above: three courses front to back (the far one thinner), each flag its own tone with a worn lit near lip and dark
// joints, the trodden middle a touch paler in patches, grit and salt, the wall's foot in shadow, puddles ([x, half width]) with the
// lamps' sheen in them, and the near edge the brightest line in the picture. Mine.
// lip: the bright line along the near edge (0 where a worn nosing is laid over it, Nov 28: no ruled line the length of a room).
export function flagTop(g, r, x0, x1, y, puddles = [], back = TB, front = TF, lip = 0.75) {
  const b = y + back;
  const f = y + front;
  const d = f - b;
  // Lighter than the walls: the room's light map takes it down to about a third.
  g.fillStyle = vgrad(g, b, f, [[0, '#2a2119'], [0.45, '#4a3e30'], [1, '#62533f']]);
  g.fillRect(x0, b, x1 - x0, d);
  const rows = [0, 0.27, 0.6, 1];
  for (let i = 0; i < 3; i++) {
    const y0 = b + d * rows[i];
    const y1 = b + d * rows[i + 1];
    for (let x = x0 - r() * 40; x < x1; ) {
      const w = 34 + r() * 40;
      const a = Math.max(x, x0);
      const e = Math.min(x + w, x1);
      const t = r();
      g.fillStyle = t < 0.3 ? 'rgba(0,0,0,.22)' : t < 0.6 ? 'rgba(255,236,200,.07)' : t < 0.8 ? 'rgba(70,90,80,.14)' : 'rgba(110,70,40,.12)';
      g.fillRect(a, y0, e - a, y1 - y0);
      // The flag's near lip worn and catching the light, its far joint dark; a chipped corner now and then.
      g.fillStyle = 'rgba(255,232,196,.16)';
      g.fillRect(a, y1 - 0.9, e - a, 0.6);
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(a, y0, e - a, 0.5);
      if (x > x0) g.fillRect(x - 0.3, y0, 0.7, y1 - y0);
      if (r() < 0.2) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(x + 0.4, y1 - 2.2, 3 + r() * 3, 1.6);
      }
      if (r() < 0.12) line(g, 'rgba(0,0,0,.45)', 0.5, [[a + w * 0.3, y0 + 0.5], [a + w * 0.4, (y0 + y1) / 2], [a + w * 0.36, y1 - 0.5]]);
      x += w;
    }
  }
  // Where everyone walks: paler, in patches, never a stripe.
  for (let x = x0 + r() * 30; x < x1; x += 30 + r() * 50) {
    g.fillStyle = 'rgba(255,236,206,.035)';
    g.beginPath();
    g.ellipse(x, y + (r() - 0.5) * 3, 10 + r() * 18, 2.2 + r() * 1.4, 0, 0, TAU);
    g.fill();
  }
  for (let i = 0; i < (x1 - x0) / 7; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(0,0,0,.3)' : 'rgba(226,220,200,.1)';
    g.fillRect(x0 + r() * (x1 - x0), b + 1 + r() * (d - 2), 0.6 + r() * 1.4, 0.5);
  }
  for (const [px, pw] of puddles) {
    if (px + pw < x0 || px - pw > x1) continue;
    // Nov 28: a wet patch with soft edges (a hard oval read as a lid), darker in its middle, the room's light lying on it in streaks.
    glow(g, '6,9,12', px, y + 1, pw * 1.5, 0.5, 4.5);
    glow(g, '6,9,12', px - pw * 0.3, y, pw * 0.8, 0.35, 2.4);
    line(g, 'rgba(230,220,196,.2)', 0.6, [[px - pw * 0.6, y + 0.6], [px + pw * 0.1, y + 0.6]]);
    line(g, 'rgba(255,214,150,.16)', 0.5, [[px + pw * 0.2, y - 0.6], [px + pw * 0.7, y - 0.6]]);
  }
  // The wall's foot in shadow, the near edge lit.
  g.fillStyle = vgrad(g, b, b + 5, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, b, x1 - x0, 5);
  if (lip > 0) {
    g.fillStyle = `rgba(240,222,184,${lip})`;
    g.fillRect(x0, f - 1.1, x1 - x0, 1.1);
  }
}
// Oak boards seen from above (a gallery, a landing's deck): six courses running along it, butt joints, grain, the back in shadow, the
// near edge lit. Mine.
export function boardTop(g, r, x0, x1, y, wood = ['#1e1209', '#33200f', '#4a2e18']) {
  const b = y + TB;
  const f = y + TF;
  const d = f - b;
  g.fillStyle = vgrad(g, b, f, [[0, wood[0]], [0.5, wood[1]], [1, wood[2]]]);
  g.fillRect(x0, b, x1 - x0, d);
  for (let k = 0; k < 6; k++) {
    const y0 = b + (d * k) / 6;
    const y1 = b + (d * (k + 1)) / 6;
    line(g, 'rgba(0,0,0,.5)', 0.5, [[x0, y0], [x1, y0]]);
    for (let x = x0 + r() * 90; x < x1; x += 60 + r() * 90) {
      line(g, 'rgba(0,0,0,.45)', 0.6, [[x, y0], [x, y1]]);
      if (r() < 0.5) oval(g, 'rgba(0,0,0,.4)', x + 3, (y0 + y1) / 2, 0.5, 0.4);
    }
    if (r() < 0.6) {
      g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,214,170,.04)';
      const gx = x0 + r() * (x1 - x0);
      g.fillRect(gx, y0 + 0.3, 30 + r() * 60, y1 - y0 - 0.3);
    }
  }
  for (let k = 0; k < (x1 - x0) / 5; k++) {
    const gx = x0 + r() * (x1 - x0);
    const gy = b + 0.8 + r() * (d - 1.6);
    line(g, r() < 0.6 ? 'rgba(0,0,0,.2)' : 'rgba(255,214,170,.06)', 0.4, [[gx, gy], [gx + 6 + r() * 20, gy + (r() - 0.5) * 0.4]]);
  }
  g.fillStyle = vgrad(g, b, b + 4, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, b, x1 - x0, 4);
  g.fillStyle = 'rgba(255,224,176,.6)';
  g.fillRect(x0, f - 1, x1 - x0, 1);
}
// Walnut herringbone seen from above (The Boss's side): drawn flat 32 deep and squeezed into the top, so the blocks foreshorten; each
// block its own tone, a waxed sheen band across the middle, the back in shadow, the near edge lit. Mine.
// b, f, d (Dec 15, the Speakeasy): a floor deeper than a room's, its back and near edge on screen and its depth in world units.
export function parquetTop(g, r, x0, x1, y, b = y + TB, f = y + TF, d = 32) {
  g.save();
  g.beginPath();
  g.rect(x0, b, x1 - x0, f - b);
  g.clip();
  g.fillStyle = '#20120a';
  g.fillRect(x0, b, x1 - x0, f - b);
  g.translate(0, b);
  g.scale(1, (f - b) / d);
  const L = 14;
  const W = 4.6;
  const tones = ['#3e2416', '#4a2c1a', '#36200f', '#442818', '#2e1a0e'];
  for (let cx = x0 - 20; cx < x1 + 20; cx += L * 0.7071 * 2) {
    for (let cy = -20, k = 0; cy < d + 20; cy += W * 1.4142, k++) {
      for (const s of [-1, 1]) {
        g.save();
        g.translate(cx + (s > 0 ? L * 0.7071 : 0), cy);
        g.rotate((s * Math.PI) / 4);
        g.fillStyle = tones[Math.floor(r() * tones.length)];
        g.fillRect(0, 0, L - 0.5, W - 0.5);
        g.fillStyle = 'rgba(255,214,170,.06)';
        g.fillRect(0, 0, L - 0.5, 0.5);
        g.restore();
      }
      void k;
    }
  }
  g.restore();
  // The wax catching the lamps across the middle; the back dark; the near edge lit.
  g.fillStyle = vgrad(g, b, f, [[0, 'rgba(0,0,0,.55)'], [0.35, 'rgba(0,0,0,.12)'], [0.6, 'rgba(255,214,160,.07)'], [1, 'rgba(0,0,0,.05)']]);
  g.fillRect(x0, b, x1 - x0, f - b);
  g.fillStyle = 'rgba(244,226,190,.7)';
  g.fillRect(x0, f - 1.1, x1 - x0, 1.1);
}
// The cut under a floor's near edge: a dressed stone kerb h deep (joints, chips, lit along its top), then the footing falling into black.
export function kerb(g, r, x0, x1, y, h = 14, down = 110) {
  const f = y + TF;
  // Darker than the top: it's outside the light map, and the edge above it must stay the brightest line.
  g.fillStyle = vgrad(g, f, f + h, [[0, '#2e271f'], [0.3, '#221c16'], [1, '#110d0a']]);
  g.fillRect(x0, f, x1 - x0, h);
  for (let x = x0 + 10 + r() * 20; x < x1 - 6; x += 28 + r() * 18) line(g, 'rgba(0,0,0,.55)', 0.8, [[x, f + 1], [x - 0.6, f + h]]);
  for (let i = 0; i < (x1 - x0) / 24; i++) {
    g.fillStyle = r() < 0.55 ? 'rgba(0,0,0,.3)' : 'rgba(255,230,190,.07)';
    g.fillRect(x0 + r() * (x1 - x0), f + 2 + r() * (h - 4), 2 + r() * 5, 1);
  }
  g.fillStyle = 'rgba(255,232,196,.16)';
  g.fillRect(x0, f + 0.2, x1 - x0, 0.8);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0, f + h, x1 - x0, 1.6);
  g.fillStyle = vgrad(g, f + h, f + h + down, [[0, '#0a0706'], [1, '#000']]);
  g.fillRect(x0, f + h + 1.6, x1 - x0, down);
}

const FONT = (s, w = 800) => `${w} ${s}px Sora, system-ui, sans-serif`;
const BRASS = '#b88a3e';
const WAL = '#2a1a12';

// ======================================================================================================================================
// THE STAIR. Side on: landing k's floor at y LV[k]; landings 0 and 2 on the left of the well, 1 on the right; B3 has one on each side.
// ======================================================================================================================================
export const SW = {
  W: 290,
  WELL: 40,
  LV: [0, 150, 300],
  // The rope's anchor: the iron post at the well end of the top landing's rail.
  anchor: [-40, -24],
  // Nov 28 (Adrian: the Counting House dropped, you come out of the hotel's second vent onto the top floor): the vent high in the top
  // storey's back wall, where you land out of it, where its kicked grille lies, and the top floor's play framing (vent.js hands over on
  // it, winery.js plays it). Spots mine.
  // Its face right against the left end wall, under the ceiling slab, so the duct comes straight through the wall into it.
  vent: { x0: -284, x1: -214, y0: -146, y1: -110 },
  landX: -170,
  grilleX: -140,
  // Dec 1 (Adrian: zoom out on the top floor): floor to ceiling, as the War Room fits between the bars.
  topY: -88,
  topZ: 1.8,
  // The flights across the back wall: [x0, y0, x1, y1].
  flights: [[-120, 0, 216, 150], [196, 150, -140, 300]],
  // Caged bulbs on the back wall over each landing: [x, y, on].
  bulbs: [[-140, -96, 1], [120, 54, 1], [-170, 204, 1], [176, 204, 1]],
  top: -190,
  // Under B3: its slab, then the well goes on down as the hoist's shaft into the cellar.
  bottom: 330,
};
// Where the well comes down through the cellar's vault (cellar x of the well's middle), and the move between the two pictures:
// stair x = cellar x + dx, stair y = cellar y + dy. The stair's bottom (SW.bottom) sits on the top of the cellar's picture.
export const SHAFT = { x: 574, w: 80, dx: -574, dy: 625 };
const side = (k) => (k === 1 ? 1 : -1);
// Each storey's landings: [x0, x1, y]. B3 has one each side of the well.
const LANDINGS = [
  [-SW.W - 10, -SW.WELL, SW.LV[0]],
  [SW.WELL, SW.W + 10, SW.LV[1]],
  [-SW.W - 10, -SW.WELL, SW.LV[2]],
  [SW.WELL, SW.W + 10, SW.LV[2]],
];

// Oak stave wainscot along a storey's wall: upright boards with a moulded top rail, darker toward the floor.
function wainscot(g, r, x0, x1, y) {
  const h = 46;
  g.fillStyle = vgrad(g, y - h, y, [[0, '#4a2c18'], [0.2, '#3a2214'], [1, '#1c100a']]);
  g.fillRect(x0, y - h, x1 - x0, h);
  for (let x = x0 + 9; x < x1; x += 9 + r() * 3) {
    line(g, 'rgba(0,0,0,.45)', 0.8, [[x, y - h + 6], [x, y]]);
    line(g, 'rgba(255,214,160,.05)', 0.6, [[x + 1, y - h + 6], [x + 1, y]]);
  }
  ink(g, '#5a361e', () => g.rect(x0, y - h - 3, x1 - x0, 7), 1);
  g.fillStyle = 'rgba(255,214,150,.18)';
  g.fillRect(x0, y - h - 3, x1 - x0, 1.2);
  // Scuffed by casks rolled past.
  for (let i = 0; i < (x1 - x0) / 50; i++) {
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x0 + r() * (x1 - x0), y - 10 - r() * 20, 4 + r() * 10, 1 + r() * 2);
  }
}
// A bottle rack on the wall: an oak frame, a diamond lattice, bottle ends catching the light.
function rack(g, r, x0, x1, y1, h) {
  ink(g, '#2a1a0e', () => g.rect(x0, y1 - h, x1 - x0, h), 1.2);
  g.save();
  g.beginPath();
  g.rect(x0 + 3, y1 - h + 3, x1 - x0 - 6, h - 6);
  g.clip();
  g.fillStyle = '#0c0806';
  g.fillRect(x0, y1 - h, x1 - x0, h);
  for (let y = y1 - h; y < y1; y += 5) {
    for (let x = x0 + 3; x < x1; x += 5) {
      if (r() < 0.8) {
        const green = r() < 0.6;
        const bx = x + (Math.round((y - y1) / 5) % 2) * 2.5;
        oval(g, green ? '#13200e' : '#2a0e0a', bx, y + 2.5, 2, 2);
        if (r() < 0.5) oval(g, green ? 'rgba(160,200,140,.35)' : 'rgba(220,140,120,.3)', bx - 0.7, y + 1.8, 0.6, 0.6);
      }
    }
  }
  for (let k = -10; k < 14; k++) {
    line(g, '#3e2614', 2.6, [[x0 + k * 16, y1 - h], [x0 + k * 16 + h, y1]]);
    line(g, '#3e2614', 2.6, [[x0 + k * 16 + h, y1 - h], [x0 + k * 16, y1]]);
  }
  g.restore();
  ink(g, '#4a2e18', () => g.rect(x0 - 2, y1 - h - 5, x1 - x0 + 4, 6), 1.1);
  g.fillStyle = 'rgba(255,214,150,.2)';
  g.fillRect(x0 - 2, y1 - h - 5, x1 - x0 + 4, 1);
}
// A wooden crate (Nov 28, second pass: a block, not a flat face): its slatted top seen from above with the bottles' foil caps in their
// cells, the front in three boards with gaps between, corner battens, a stencil, a shadow on the floor. No necks sticking up (they read
// as gold dashes floating over the rail).
function crate(g, x, y1, w, h, word = 'CROWN') {
  const top = 4;
  oval(g, 'rgba(0,0,0,.45)', x + w / 2, y1 + 0.6, w * 0.56, 1.6);
  // The top: dark cells, foil caps in rows, the dividers, its near edge lit.
  g.fillStyle = '#1a120b';
  g.fillRect(x + 1, y1 - h - top, w - 2, top);
  for (let row = 0; row < 2; row++)
    for (let bx = x + 4; bx < x + w - 3; bx += 5) {
      oval(g, '#0e1a0b', bx + row * 2.5, y1 - h - top + 1.2 + row * 1.6, 2, 0.9);
      oval(g, row ? '#a8843c' : '#8a6c30', bx + row * 2.5, y1 - h - top + 1 + row * 1.6, 1.2, 0.5);
    }
  line(g, '#3a2818', 0.8, [[x + 1, y1 - h - top + 2], [x + w - 1, y1 - h - top + 2]]);
  g.fillStyle = 'rgba(255,214,160,.28)';
  g.fillRect(x, y1 - h - 0.6, w, 0.8);
  // The front: three boards, the gaps dark, each board its own tone, grain, then the battens over them.
  g.fillStyle = '#120c07';
  g.fillRect(x, y1 - h, w, h);
  const bh = (h - 2) / 3;
  ['#4a3420', '#423019', '#4e3822'].forEach((c, i) => {
    const by = y1 - h + 0.6 + i * (bh + 0.7);
    g.fillStyle = vgrad(g, by, by + bh, [[0, c], [1, '#2a1c10']]);
    g.fillRect(x + 0.5, by, w - 1, bh);
    g.fillStyle = 'rgba(255,220,170,.1)';
    g.fillRect(x + 0.5, by, w - 1, 0.5);
    line(g, 'rgba(0,0,0,.25)', 0.4, [[x + 3, by + bh * 0.55], [x + w * 0.6, by + bh * 0.5]]);
  });
  for (const bx of [x, x + w - 3]) {
    g.fillStyle = hgrad(g, bx, bx + 3, [[0, '#5a4028'], [1, '#2e2012']]);
    g.fillRect(bx, y1 - h, 3, h);
    oval(g, '#1a1a1c', bx + 1.5, y1 - h + 2, 0.5, 0.5);
    oval(g, '#1a1a1c', bx + 1.5, y1 - 2, 0.5, 0.5);
  }
  g.fillStyle = 'rgba(232,214,160,.42)';
  g.font = FONT(4, 900);
  g.textAlign = 'center';
  g.fillText(word, x + w / 2, y1 - h / 2 + 1.5);
}
// A flight on the back wall (Nov 28, second pass: it read as a ghost ribbon): a real stone stair: the soffit under it in shadow, an oak
// string along it with a lit top, every tread's top seen a little from above and lit, dark risers, worn nosings; balusters from each tread
// up to an oak rail, a newel at each end with the front railings' cap and ball. Back plane: a touch darker than the landings.
function flight(g, r, [x0, y0, x1, y1]) {
  const n = 10;
  const dir = Math.sign(x1 - x0);
  const go = (x1 - x0) / n;
  const rise = (y1 - y0) / n;
  const slope = (y) => y;
  void slope;
  // The soffit: the underside of the flight, from the string's foot down 16, shaded to the wall.
  const under = (x) => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) + rise + 6;
  g.fillStyle = '#1c1714';
  g.beginPath();
  poly(g, [[x0, under(x0) - 6], [x1, under(x1) - 6], [x1, under(x1) + 12], [x0, under(x0) + 12]]);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  poly(g, [[x0, under(x0) + 12], [x1, under(x1) + 12], [x1, under(x1) + 22], [x0, under(x0) + 22]]);
  g.fill();
  // The steps: riser faces dark, tread tops lit, each tread's nosing a lit lip with a worn middle.
  for (let i = 0; i < n; i++) {
    const xa = x0 + go * i;
    const xb = xa + go;
    const ty = y0 + rise * (i + 1);
    const a = Math.min(xa, xb);
    const w = Math.abs(go);
    // Riser (the step's face down to the string).
    g.fillStyle = vgrad(g, ty - rise, ty + 6, [[0, '#2a221b'], [1, '#1a1511']]);
    g.fillRect(a, ty, w, under(xa + go / 2) - ty);
    // Tread top, 3 deep, lit, worn paler in its middle.
    g.fillStyle = vgrad(g, ty - 3, ty, [[0, '#3a3128'], [1, '#5a4d3c']]);
    g.fillRect(a, ty - 3, w, 3);
    g.fillStyle = 'rgba(255,236,200,.08)';
    g.fillRect(a + w * 0.25, ty - 2.4, w * 0.5, 2);
    g.fillStyle = 'rgba(240,222,184,.4)';
    g.fillRect(a, ty - 0.4, w, 0.7);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(a, ty + 0.4, w, 1);
  }
  // The oak string along the outside: 5 deep, its top lit, its foot in shadow.
  const sTop = (x) => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) + rise + 1;
  g.fillStyle = '#3e2615';
  g.beginPath();
  poly(g, [[x0, sTop(x0)], [x1, sTop(x1)], [x1, sTop(x1) + 5], [x0, sTop(x0) + 5]]);
  g.fill();
  line(g, 'rgba(255,214,160,.28)', 0.7, [[x0, sTop(x0)], [x1, sTop(x1)]]);
  line(g, 'rgba(0,0,0,.6)', 0.8, [[x0, sTop(x0) + 5], [x1, sTop(x1) + 5]]);
  // Balusters, rail and newels.
  const rail = (x) => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) - 30 + rise;
  for (let i = 0; i < n; i++) {
    const x = x0 + go * i + go * 0.5;
    const ty = y0 + rise * (i + 1) - 1.5;
    g.fillStyle = '#121214';
    g.fillRect(x - 0.7, rail(x), 1.4, ty - rail(x));
    g.fillStyle = 'rgba(190,190,200,.16)';
    g.fillRect(x - 0.7, rail(x), 0.4, ty - rail(x));
  }
  g.fillStyle = '#4a3020';
  g.beginPath();
  poly(g, [[x0, rail(x0) - 1.6], [x1, rail(x1) - 1.6], [x1, rail(x1) + 1.6], [x0, rail(x0) + 1.6]]);
  g.fill();
  line(g, 'rgba(255,214,150,.3)', 0.6, [[x0, rail(x0) - 1.4], [x1, rail(x1) - 1.4]]);
  line(g, 'rgba(0,0,0,.55)', 0.6, [[x0, rail(x0) + 1.8], [x1, rail(x1) + 1.8]]);
  for (const [nx, ny] of [[x0 + dir * 2, y0 + rise - 1.5], [x1 - dir * 2, y1 - 1.5]]) newel(g, nx, ny, rail(nx), 0.8);
}
// A square iron newel from foot up past the rail's height `top`, its moulded cap and a brass ball on a neck; k scales it (0.8 on the back
// wall). The rail meets it under the cap.
function newel(g, x, foot, top, k = 1) {
  const w = 5.6 * k;
  const capY = top - 3 * k;
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, '#2a2a2e'], [0.3, '#3c3c42'], [0.65, '#18181b'], [1, '#0e0e10']]);
  g.fillRect(x - w / 2, capY, w, foot - capY);
  // The cap: wider, its top lit, a dark band under it.
  g.fillStyle = '#222226';
  g.fillRect(x - w / 2 - 1.2 * k, capY - 2.2 * k, w + 2.4 * k, 2.4 * k);
  g.fillStyle = 'rgba(220,220,230,.35)';
  g.fillRect(x - w / 2 - 1.2 * k, capY - 2.2 * k, w + 2.4 * k, 0.6 * k);
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(x - w / 2, capY + 0.2, w, 0.8 * k);
  // The finial: a neck, a collar, the ball, all brass, lit from the upper left.
  g.fillStyle = '#7a5a28';
  g.fillRect(x - 1.1 * k, capY - 4.2 * k, 2.2 * k, 2.2 * k);
  oval(g, '#8a6a30', x, capY - 4.2 * k, 2 * k, 0.8 * k);
  oval(g, '#6a4a1e', x, capY - 6.9 * k, 2.8 * k, 2.8 * k);
  oval(g, BRASS, x - 0.4 * k, capY - 7.2 * k, 2.3 * k, 2.3 * k);
  oval(g, 'rgba(255,236,190,.75)', x - 1.1 * k, capY - 8 * k, 0.8 * k, 0.7 * k);
}
// A stone corbel under a landing's slab (seen from the front: three stepped courses narrowing down, each with a lit top), its shade on
// the wall to the right. y: the slab's underside.
function corbel(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  poly(g, [[x + 6, y], [x + 16, y + 4], [x + 9, y + 22], [x + 2, y + 20]]);
  g.fill();
  [[7, 6], [5.5, 6], [4, 7]].forEach(([hw, h], i) => {
    const yy = y + i * 6;
    g.fillStyle = vgrad(g, yy, yy + h, [[0, '#4a4136'], [1, '#2a241e']]);
    g.fillRect(x - hw, yy, hw * 2, h);
    g.fillStyle = 'rgba(255,236,200,.16)';
    g.fillRect(x - hw, yy, hw * 2, 0.7);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(x + hw - 1.2, yy, 1.2, h);
  });
}
// A cast-iron column at a landing's well end, from under its slab down to the landing below (its back edge): a flared capital under the
// slab, the shaft lit down one side, a square base with a plinth.
function column(g, x, top, foot) {
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x + 3, top, 6, foot - top);
  g.fillStyle = hgrad(g, x - 3, x + 3, [[0, '#1a1a1d'], [0.3, '#34343a'], [0.6, '#16161a'], [1, '#0b0b0d']]);
  g.fillRect(x - 3, top + 4, 6, foot - top - 8);
  g.fillStyle = '#26262a';
  g.beginPath();
  poly(g, [[x - 7, top], [x + 7, top], [x + 3, top + 5], [x - 3, top + 5]]);
  g.fill();
  g.fillStyle = 'rgba(210,210,220,.25)';
  g.fillRect(x - 7, top, 14, 0.6);
  g.fillStyle = '#222226';
  g.fillRect(x - 5, foot - 5, 10, 5);
  g.fillStyle = 'rgba(210,210,220,.22)';
  g.fillRect(x - 5, foot - 5, 10, 0.6);
  oval(g, 'rgba(0,0,0,.45)', x + 1, foot + 0.4, 8, 1.2);
}
// A landing (Nov 28, second pass: it read as a strip floating on the wall): its flagstone top seen from above (everyone on its middle
// line y), then a dressed stone slab face under the nosing with joints and wear, its shade on the wall below, stone corbels under it
// every 70 or so. The nosing's lit crest is drawn after the stair's dark (`nosing`), so it stays the brightest line.
const SLAB = 9;
function landing(g, r, x0, x1, y) {
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  flagTop(g, r, a, b, y, [], LB, LF);
  const f = y + LF;
  // The slab's shade on the wall under it, soft.
  g.fillStyle = vgrad(g, f + SLAB, f + SLAB + 14, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, f + SLAB, b - a, 14);
  // Corbels from the wall, under the slab (not in the well, not past the wall).
  for (let x = a + 34; x < b - 20; x += 66 + r() * 14) if (Math.abs(x) > SW.WELL + 16) corbel(g, x, f + SLAB);
  // The face: dressed stone, darker toward its foot, joints that lean a hair, chips and salt.
  g.fillStyle = vgrad(g, f, f + SLAB, [[0, '#3a3128'], [0.5, '#2a231c'], [1, '#18140f']]);
  g.fillRect(a, f, b - a, SLAB);
  for (let x = a + 18 + r() * 14; x < b - 6; x += 34 + r() * 22) {
    const lean = (r() - 0.5) * 0.8;
    line(g, 'rgba(0,0,0,.55)', 0.7, [[x, f + 2.4], [x + lean, f + SLAB]]);
    line(g, 'rgba(255,232,196,.07)', 0.5, [[x + 0.8, f + 2.4], [x + 0.8 + lean, f + SLAB]]);
  }
  for (let i = 0; i < (b - a) / 14; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(0,0,0,.28)' : 'rgba(226,220,200,.06)';
    g.fillRect(a + r() * (b - a), f + 3 + r() * (SLAB - 4), 1 + r() * 4, 0.6 + r() * 0.8);
  }
  // The slab's end at the well: its face carried round (the same stone, darker), rounded at the top.
  const end = Math.abs(a) === SW.WELL ? a : Math.abs(b) === SW.WELL ? b : null;
  if (end !== null) {
    const s = end === a ? -1 : 1;
    g.fillStyle = '#1a1612';
    g.beginPath();
    poly(g, [[end, f + 1], [end + s * 2.6, f + 2.6], [end + s * 2.6, f + SLAB - 0.4], [end, f + SLAB]]);
    g.fill();
  }
}
// The nosing: a rounded stone lip along the landing's front, painted after the dark: a lit crest that brightens and dulls along it
// (worn by feet, chipped), its round going into shade, the dark under it. Never one ruled line. Rounded off at the well end.
function nosing(g, r, x0, x1, y, bright = 1, front = LF) {
  const f = y + front;
  const w = x1 - x0;
  g.fillStyle = vgrad(g, f - 0.8, f + 3, [[0, `rgba(236,222,190,${0.7 * bright})`], [0.35, `rgba(150,132,104,${0.55 * bright})`], [0.75, 'rgba(40,32,24,.8)'], [1, 'rgba(10,8,6,.9)']]);
  g.fillRect(x0, f - 0.8, w, 3.8);
  // Wear: long soft dull patches and a few bright scuffs along the crest; chips as dark nicks.
  const ph = r() * 10;
  for (let x = x0; x < x1; x += 6) {
    const k = 0.5 + 0.5 * Math.sin(x / 37 + ph) * Math.sin(x / 91 + ph * 2);
    g.fillStyle = `rgba(0,0,0,${(0.28 * (1 - k)).toFixed(3)})`;
    g.fillRect(x, f - 0.8, 6.3, 1.4);
  }
  for (let i = 0; i < w / 40; i++) {
    const x = x0 + r() * w;
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(x, f - 0.6, 1.5 + r() * 2.5, 1.2);
    g.fillStyle = 'rgba(255,240,210,.25)';
    g.fillRect(x + 3 + r() * 6, f - 0.7, 4 + r() * 8, 0.5);
  }
  // Rounded ends where the slab ends in the well.
  for (const [ex, s] of [[x0, 1], [x1, -1]]) {
    if (Math.abs(ex) !== SW.WELL) continue;
    g.fillStyle = 'rgba(10,8,6,.85)';
    g.beginPath();
    g.moveTo(ex, f - 0.8);
    g.quadraticCurveTo(ex, f + 1.4, ex + s * 0.1, f + 3);
    g.lineTo(ex + s * 1.6, f + 3);
    g.quadraticCurveTo(ex + s * 1.6, f, ex + s * 2.4, f - 0.8);
    g.closePath();
    g.fill();
  }
}
// A wall seen end on in section (the stair's two end walls): brick ends in courses with long and short headers, a lit arris on the
// stair's side, darker going in.
function endWall(g, r, x, y0, w, h, lit) {
  g.fillStyle = '#120d0a';
  g.fillRect(x, y0, w, h);
  for (let y = y0, row = 0; y < y0 + h; y += 5, row++) {
    for (let xx = x + (row % 2 ? -4 : 0); xx < x + w; xx += 8) {
      const a = Math.max(x, xx);
      const e = Math.min(x + w, xx + 7.3);
      if (e <= a) continue;
      g.fillStyle = brickFill(r);
      g.fillRect(a, y + 0.35, e - a, 4.3);
    }
  }
  g.fillStyle = hgrad(g, x, x + w, lit < 0 ? [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.7)']] : [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,.2)']]);
  g.fillRect(x, y0, w, h);
  g.fillStyle = 'rgba(255,220,180,.14)';
  g.fillRect(lit < 0 ? x + w - 1 : x, y0, 1, h);
  // Dec 1 (Adrian: a ruled seam where it met the back wall, once the rope's camera pulled back): the corner bonded, every other course
  // reaching past the joint into the back wall, and the back wall shaded into the corner. Mine.
  const j = lit > 0 ? x + w : x;
  const d = lit > 0 ? 1 : -1;
  g.fillStyle = hgrad(g, j, j + d * 16, [[0, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(Math.min(j, j + d * 16), y0, 16, h);
  for (let y = y0, row = 0; y < y0 + h; y += 5, row++) {
    if (row % 2) continue;
    const tw = 3 + (row % 4 ? 0.8 : 0);
    g.fillStyle = brickFill(r);
    g.fillRect(Math.min(j, j + d * tw), y + 0.35, tw, 4.3);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(Math.min(j, j + d * tw), y + 0.35, tw, 4.3);
  }
}
// A chain along a path (points): links every 2.6, alternately face on (an open oval) and edge on (a bar), lit on top.
function chain(g, pts) {
  let carry = 0;
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const ang = Math.atan2(by - ay, bx - ax);
    for (let d = carry; d < len; d += 2.6, k++) {
      const x = ax + ((bx - ax) * d) / len;
      const y = ay + ((by - ay) * d) / len;
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      if (k % 2) {
        g.fillStyle = '#16161a';
        g.fillRect(-1.8, -0.5, 3.6, 1);
      } else {
        g.strokeStyle = '#26262b';
        g.lineWidth = 0.7;
        g.beginPath();
        g.ellipse(0, 0, 1.9, 1.1, 0, 0, TAU);
        g.stroke();
        g.strokeStyle = 'rgba(200,200,210,.3)';
        g.lineWidth = 0.35;
        g.beginPath();
        g.ellipse(0, 0, 1.9, 1.1, 0, Math.PI, TAU);
        g.stroke();
      }
      g.restore();
      carry = d + 2.6 - len;
    }
  }
}
// A forged cargo hook hanging from (x, y): an eye, the shank, the bill curling up, lit down its left.
function hook(g, x, y) {
  g.strokeStyle = '#1e1e22';
  g.lineWidth = 2.4;
  g.beginPath();
  g.ellipse(x, y + 2, 1.6, 2, 0, 0, TAU);
  g.moveTo(x, y + 4);
  g.lineTo(x, y + 9);
  g.bezierCurveTo(x, y + 15, x + 7, y + 15, x + 6.5, y + 9);
  g.stroke();
  g.strokeStyle = 'rgba(200,200,210,.3)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(x - 0.8, y + 4);
  g.lineTo(x - 0.8, y + 10);
  g.stroke();
}
function caged(g, x, y) {
  ink(g, '#1a1a1c', () => g.rect(x - 3, y - 14, 6, 6), 0.8);
  line(g, '#1a1a1c', 1.6, [[x, y - 8], [x, y - 4]]);
  oval(g, '#fff3cc', x, y + 3, 4, 5);
  g.strokeStyle = '#1a1a1c';
  g.lineWidth = 0.9;
  for (const dx of [-5, -1.8, 1.8, 5]) {
    g.beginPath();
    g.moveTo(x + dx * 0.6, y - 4);
    g.quadraticCurveTo(x + dx * 1.2, y + 3, x + dx * 0.5, y + 10);
    g.stroke();
  }
  g.beginPath();
  g.ellipse(x, y + 1, 5.6, 1.6, 0, 0, TAU);
  g.stroke();
}
function stencil(g, x, y, text, s = 14, c = 'rgba(232,214,160,.55)') {
  g.save();
  g.font = FONT(s, 900);
  g.textAlign = 'center';
  g.fillStyle = c;
  g.fillText(text, x, y);
  g.fillStyle = 'rgba(40,24,16,.7)';
  const w = g.measureText(text).width;
  for (let k = 0; k < 6; k++) g.fillRect(x - w / 2 + ((k * 0.37) % 1) * w, y - s * ((k * 0.61) % 0.8), 1.5, 1);
  g.restore();
}
function pipeV(g, x, y0, y1, w, c, hl) {
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, '#0e0c0a'], [0.35, c], [0.55, hl], [1, '#0e0c0a']]);
  g.fillRect(x - w / 2, y0, w, y1 - y0);
  for (let y = y0 + 30; y < y1; y += 90) ink(g, '#1a1816', () => g.rect(x - w / 2 - 2, y, w + 4, 4), 0.6);
}
// Nov 28: down past SW.bottom to just over the cellar's arch rings (CROWN_BOT), so the vault's crown between them is masonry.
const CROWN_BOT = 384;
const STAIR_BOX = [-SW.W - 30, SW.top, SW.W * 2 + 60, CROWN_BOT - SW.top];
// Dec 6 (Adrian: the vent's hand-off into the winery hitched): one bake per sharpness, shared by vent.js and winery.js, so the winery's
// first frame doesn't stop for them.
// Kept while it's at least as sharp (Dec 13): a slow PC's quality stepping down used to rebuild it mid-film, which slowed it more.
export function keep(bake) {
  let at = 0;
  let got = null;
  return (px) => (at >= px ? got : ((at = px), (got = bake(px))));
}
export const bakeStair = keep(stairBake);
export const bakeStairFront = keep(stairFrontBake);
export const bakeCellar = keep(cellarBake);
function stairBake(px) {
  const box = STAIR_BOX;
  const k = Math.min(px, 3200 / box[3]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(4601);
  const L = -SW.W;
  const R = SW.W;
  g.fillStyle = '#0c0b0a';
  g.fillRect(box[0], box[1], box[2], box[3]);
  // Back wall: the cellar's old brick, sooty up high, salt low; oak stave wainscot along every storey.
  brickWall(g, r, L, SW.top, R, SW.LV[2]);
  weather(g, r, L, R, SW.top, SW.LV[2]);
  // 2.5D: the wainscot ends at each landing's back edge.
  for (const [a, b, y] of LANDINGS) wainscot(g, r, Math.max(L, a), Math.min(R, b), y + LB);
  // His name painted on the brick over the well, faded.
  stencil(g, 140, -112, 'THE CROWN', 15, 'rgba(232,206,150,.42)');
  stencil(g, 140, -98, 'WINERY · 1921', 7, 'rgba(232,206,150,.36)');
  // A copper wine line down the right, a cable at the left.
  pipeV(g, R - 14, SW.top, SW.LV[2], 5, '#6a3a20', '#c27a48');
  pipeV(g, L + 18, SW.top, SW.LV[2], 3, '#2a2a2c', '#5a5a5e');
  // Where the old back-wall door stood: a second rack, taller.
  rack(g, r, -268, -206, -2, 92);
  // The top landing: a rack by the door, a slate of what went down today.
  rack(g, r, -184, -132, -2, 84);
  ink(g, '#2a2a2c', () => g.rect(-120, -96, 30, 36), 1);
  ink(g, '#4a3420', () => g.rect(-122, -98, 34, 3), 0.6);
  g.fillStyle = 'rgba(236,232,220,.5)';
  g.font = FONT(3.6, 700);
  g.textAlign = 'left';
  ['1947  ////', '1955  //', '1961  ///'].forEach((t, i) => g.fillText(t, -117, -86 + i * 8));
  // B2 (the chess landing): a rack against the far wall; B3 right: the big rack.
  rack(g, r, 236, 282, 148, 64);
  rack(g, r, 150, 276, 298, 82);
  // The flights, on the back wall: 2.5D, so a step at height y is drawn at y + LB (they come down onto each landing's back edge).
  g.save();
  g.translate(0, LB);
  for (const f of SW.flights) flight(g, r, f);
  g.restore();
  // The landings' tops and slabs, then what stands on them at the back of the top (about 4 up: z +6).
  for (const [a, b, y] of LANDINGS) landing(g, r, a, b, y);
  // Every landing stands on something (Nov 28): an iron column under each upper one's well end, down to B3.
  column(g, -SW.WELL - 7, SW.LV[0] + LF + SLAB, SW.LV[2] + LB);
  column(g, SW.WELL + 7, SW.LV[1] + LF + SLAB, SW.LV[2] + LB);
  g.save();
  g.translate(0, -4);
  crate(g, 46, 150, 34, 20);
  // B3, left: casks on a cradle; right: a stack of crates, a hand truck.
  ink(g, '#2e1c10', () => g.rect(-276, 288, 96, 12), 1);
  for (const [cx, cy] of [[-254, 266], [-206, 266], [-230, 230]]) cask(g, r, cx, cy, 19, cy < 250 ? '55' : null);
  crate(g, 62, 300, 38, 22);
  crate(g, 66, 278, 32, 20, '1955');
  line(g, '#2a2a2c', 2, [[124, 298], [112, 240]]);
  line(g, '#2a2a2c', 2, [[134, 298], [122, 240]]);
  oval(g, '#1a1a1c', 130, 296, 5, 5);
  g.restore();
  // Level marks.
  stencil(g, 272, 88, 'B2', 16);
  stencil(g, -248, 196, 'B3', 18);
  // The cask hoist over the well (Nov 28, second pass: it read as a stick and a loop): a riveted I-beam hung from the ceiling on two
  // straps, a trolley on its bottom flange, the pulley block with its sheave, the load chain straight down to the hook, the hand chain
  // in a slack loop.
  {
    const by = SW.top + 40;
    for (const hx of [-52, 52]) {
      g.fillStyle = '#18181b';
      g.fillRect(hx - 2, SW.top + 30, 4, 11);
      oval(g, '#3a3a40', hx, SW.top + 33, 0.7, 0.7);
    }
    g.fillStyle = '#222226';
    g.fillRect(-60, by, 120, 2.4);
    g.fillStyle = '#121214';
    g.fillRect(-58, by + 2.4, 116, 4.2);
    g.fillStyle = '#2a2a2e';
    g.fillRect(-60, by + 6.6, 120, 2.4);
    g.fillStyle = 'rgba(210,210,220,.28)';
    g.fillRect(-60, by + 6.6, 120, 0.6);
    g.fillRect(-60, by, 120, 0.5);
    for (let x = -54; x <= 54; x += 9) oval(g, '#3a3a40', x, by + 4.5, 0.6, 0.6);
    const tx = 20;
    for (const wx of [tx - 4, tx + 4]) {
      oval(g, '#2e2e34', wx, by + 6.2, 2.2, 2.2);
      oval(g, 'rgba(210,210,220,.3)', wx - 0.6, by + 5.6, 0.7, 0.7);
    }
    g.fillStyle = '#202024';
    g.fillRect(tx - 6, by + 8, 12, 4);
    g.fillStyle = hgrad(g, tx - 5, tx + 5, [[0, '#2a2a2e'], [0.4, '#3e3e44'], [1, '#141416']]);
    g.fillRect(tx - 5, by + 12, 10, 14);
    oval(g, '#121214', tx, by + 19, 3.4, 3.4);
    oval(g, '#4a4a50', tx, by + 19, 1, 1);
    chain(g, [[tx + 1, by + 26], [tx + 1, by + 66]]);
    hook(g, tx + 1, by + 66);
    const loop = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      loop.push([mix(tx - 4, tx - 9, u), by + 24 + Math.sin(u * Math.PI) * 30]);
    }
    chain(g, loop);
  }
  // Cobwebs in the top corners.
  g.strokeStyle = 'rgba(220,220,210,.14)';
  g.lineWidth = 0.5;
  for (const [x, s] of [[L, 1], [R, -1]]) {
    for (let kk = 0; kk < 6; kk++) {
      g.beginPath();
      g.moveTo(x, SW.top + 40 + kk * 6);
      g.quadraticCurveTo(x + s * (12 + kk * 5), SW.top + 40 + kk * 3, x + s * (8 + kk * 8), SW.top + 30);
      g.stroke();
    }
  }
  // The ceiling slab over everything.
  g.fillStyle = '#0c0b0a';
  g.fillRect(L - 30, SW.top, SW.W * 2 + 60, 40);
  line(g, INK, 1.4, [[L, SW.top + 40], [R, SW.top + 40]]);
  // Walls in section (Nov 28, second pass: no hatching): the two end walls seen end on in brick. Dec 1: under the dark and the pools,
  // as the back wall is, so the two meet at the same value.
  endWall(g, r, L - 30, SW.top, 30, CROWN_BOT - SW.top, 1);
  endWall(g, r, R, SW.top, 30, CROWN_BOT - SW.top, -1);
  // Dark: the whole stair taken down hard, light back in pools round the bulbs and the door's lamps.
  g.fillStyle = 'rgba(4,3,5,.54)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of SW.bulbs) {
    glow(g, '255,186,110', x, y + 30, 170, 0.22, 140);
    glow(g, '255,214,150', x, y + 4, 50, 0.3);
  }
  g.restore();
  // The landings' nosings over the dark: the brightest edges in the picture, worn along their length.
  for (const [a, b, y] of LANDINGS) nosing(g, r, Math.max(L, a), Math.min(R, b), y, 1.25);
  // Under B3, down to the cellar's arches: the vault's crown in brick under a stone string course, darker going down; the well goes on
  // through it as the hoist's shaft, its sides dressed stone quoins, black going down.
  {
    const c0 = SW.LV[2] + LF + SLAB;
    for (const [x0, x1] of [[L - 30, -SW.WELL], [SW.WELL, R + 30]]) {
      brickWall(g, r, x0, c0, x1, CROWN_BOT);
      g.fillStyle = vgrad(g, c0, CROWN_BOT, [[0, 'rgba(4,3,3,.6)'], [1, 'rgba(4,3,3,.88)']]);
      g.fillRect(x0, c0, x1 - x0, CROWN_BOT - c0);
    }
    g.fillStyle = vgrad(g, SW.LV[2] + LF, CROWN_BOT, [[0, '#0c0907'], [1, '#030202']]);
    g.fillRect(-SW.WELL, SW.LV[2] + LF + 2, SW.WELL * 2, CROWN_BOT - SW.LV[2] - LF - 2);
    for (let y = c0, i = 0; y < CROWN_BOT; y += 9, i++) {
      for (const s2 of [-1, 1]) {
        const w = i % 2 ? 6 : 10;
        const x = s2 < 0 ? -SW.WELL - w : SW.WELL;
        g.fillStyle = `rgba(${s2 < 0 ? '58,52,44' : '40,36,30'},${(1 - (y - c0) / (CROWN_BOT - c0) * 0.7).toFixed(2)})`;
        g.fillRect(x, y + 0.4, w, 8.2);
      }
    }
    g.fillStyle = 'rgba(255,230,190,.12)';
    g.fillRect(-SW.WELL - 0.6, c0, 0.8, CROWN_BOT - c0);
    // Dec 1: no ruled edge where this picture stops over the cellar's arches; it goes down into the vault's dark.
    g.fillStyle = vgrad(g, CROWN_BOT - 46, CROWN_BOT, [[0, 'rgba(3,2,2,0)'], [1, 'rgba(3,2,2,.97)']]);
    g.fillRect(box[0], CROWN_BOT - 46, box[2], 46);
  }
  // The vent you come out of (Nov 28, second pass: it read as an empty picture frame): soot fanned up the brick over it, the duct's
  // inside in perspective (its left side and top lit by the bulb, the far end black, dust on its floor with the scuffs where you went
  // out), a riveted steel flange round it; the grille is gone (the vent film draws it in place first).
  {
    const V = SW.vent;
    const w = V.x1 - V.x0;
    const h = V.y1 - V.y0;
    g.fillStyle = vgrad(g, V.y0 - 34, V.y0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    g.beginPath();
    poly(g, [[V.x0 + 4, V.y0 - 4], [V.x1 - 4, V.y0 - 4], [V.x1 + 10, V.y0 - 34], [V.x0 - 10, V.y0 - 34]]);
    g.fill();
    const bx0 = V.x0 + 13;
    const bx1 = V.x1 - 9;
    const by0 = V.y0 + 8;
    const by1 = V.y1 - 7;
    g.fillStyle = '#030303';
    g.fillRect(V.x0, V.y0, w, h);
    const face = (pts, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      poly(g, pts);
      g.fill();
    };
    face([[V.x0, V.y0], [V.x1, V.y0], [bx1, by0], [bx0, by0]], vgrad(g, V.y0, by0, [[0, '#1c1d20'], [1, '#0a0a0b']]));
    face([[V.x0, V.y0], [bx0, by0], [bx0, by1], [V.x0, V.y1]], hgrad(g, V.x0, bx0, [[0, '#202226'], [1, '#0b0b0d']]));
    face([[V.x1, V.y0], [bx1, by0], [bx1, by1], [V.x1, V.y1]], '#070708');
    face([[V.x0, V.y1], [bx0, by1], [bx1, by1], [V.x1, V.y1]], vgrad(g, by1, V.y1, [[0, '#0e0e0d'], [1, '#2c2a26']]));
    g.fillStyle = vgrad(g, by0, by1, [[0, '#050506'], [1, '#0a0a0b']]);
    g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    for (const k of [0.33, 0.66]) {
      line(g, 'rgba(0,0,0,.5)', 0.6, [[mix(V.x0, V.x1, k), V.y0], [mix(bx0, bx1, k), by0]]);
      line(g, 'rgba(0,0,0,.35)', 0.6, [[mix(V.x0, V.x1, k), V.y1], [mix(bx0, bx1, k), by1]]);
    }
    for (let i = 0; i < 5; i++) line(g, 'rgba(10,9,8,.55)', 1.2, [[V.x0 + 8 + i * 11, V.y1 - 0.8], [V.x0 + 12 + i * 10, by1 + 1.5]]);
    const fl = 5;
    face([[V.x0 - fl, V.y0 - fl], [V.x1 + fl, V.y0 - fl], [V.x1, V.y0], [V.x0, V.y0]], '#24252a');
    face([[V.x0 - fl, V.y0 - fl], [V.x0, V.y0], [V.x0, V.y1], [V.x0 - fl, V.y1 + fl]], '#1e1f23');
    face([[V.x1 + fl, V.y0 - fl], [V.x1 + fl, V.y1 + fl], [V.x1, V.y1], [V.x1, V.y0]], '#141517');
    face([[V.x0 - fl, V.y1 + fl], [V.x0, V.y1], [V.x1, V.y1], [V.x1 + fl, V.y1 + fl]], '#101113');
    g.fillStyle = 'rgba(220,224,232,.16)';
    g.fillRect(V.x0 - fl, V.y0 - fl, w + fl * 2, 0.6);
    for (let x = V.x0 - 2; x <= V.x1 + 2; x += (w + 4) / 6) for (const y of [V.y0 - 2.5, V.y1 + 2.5]) oval(g, '#5a5c62', x, y, 0.8, 0.8);
    for (const x of [V.x0 - 2.5, V.x1 + 2.5]) oval(g, '#5a5c62', x, (V.y0 + V.y1) / 2, 0.8, 0.8);
    // Its shade on the brick under it.
    g.fillStyle = vgrad(g, V.y1 + fl, V.y1 + fl + 8, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(V.x0 - fl + 2, V.y1 + fl, w + fl * 2, 8);
  }
  // Nov 28: no side door (it led to the Counting House, dropped); the left end wall is whole, the vent's duct comes through it.
  for (const [x, y] of SW.bulbs) caged(g, x, y);
  return { c, box };
}
// The near plane: each landing's front railing (iron balusters, an oak handrail) and the post at its well end, where the rope ties.
function stairFrontBake(px) {
  const box = STAIR_BOX;
  const k = Math.min(px, 3200 / box[3]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  for (const [x0, x1, y] of LANDINGS) {
    void x1;
    const s2 = x0 < 0 ? -1 : 1;
    const a = s2 * SW.WELL;
    const b = s2 * (SW.W - 6);
    const foot = y + LF;
    const top = y - 28.5;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    // The shoe rail: a flat iron bar along the nosing, its shadow on the crest and face.
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(lo, foot + 0.4, hi - lo, 1.4);
    g.fillStyle = '#1c1c20';
    g.fillRect(lo, foot - 2.2, hi - lo, 2.4);
    g.fillStyle = 'rgba(210,210,220,.22)';
    g.fillRect(lo, foot - 2.2, hi - lo, 0.5);
    // Balusters, evenly spaced from newel to newel: square bars, lit down their left side, a collar at the middle rail.
    const n = Math.round((hi - lo) / 12);
    for (let i = 1; i < n; i++) {
      const x = mix(a, b, i / n);
      g.fillStyle = '#131315';
      g.fillRect(x - 0.9, top + 3, 1.8, foot - 2.2 - top - 3);
      g.fillStyle = 'rgba(200,200,210,.22)';
      g.fillRect(x - 0.9, top + 3, 0.5, foot - 2.2 - top - 3);
      g.fillStyle = '#26262a';
      g.fillRect(x - 1.4, y - 9.2, 2.8, 1.4);
    }
    // The middle rail.
    g.fillStyle = '#18181b';
    g.fillRect(lo, y - 8.8, hi - lo, 1.6);
    g.fillStyle = 'rgba(210,210,220,.16)';
    g.fillRect(lo, y - 8.8, hi - lo, 0.4);
    // The oak handrail: a rounded top lit, the body, a dark underside, its shadow on the balusters' heads.
    g.fillStyle = INK;
    g.fillRect(lo, top - 0.4, hi - lo, 4.4);
    g.fillStyle = vgrad(g, top, top + 3.6, [[0, '#6a4428'], [0.35, '#4a3020'], [1, '#26170c']]);
    g.fillRect(lo, top, hi - lo, 3.6);
    g.fillStyle = 'rgba(255,220,170,.38)';
    g.fillRect(lo, top + 0.3, hi - lo, 0.6);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(lo, top + 4, hi - lo, 1.2);
    // The newels over the rail's ends: the well one bolted down the slab's face on a flange, the wall one on the shoe rail.
    newel(g, a, foot + SLAB - 2, top);
    g.fillStyle = '#26262a';
    g.fillRect(a - 4.2, foot + 1.5, 8.4, SLAB - 3.5);
    g.fillStyle = 'rgba(210,210,220,.2)';
    g.fillRect(a - 4.2, foot + 1.5, 8.4, 0.5);
    for (const by of [foot + 3.2, foot + SLAB - 3.4]) oval(g, '#4a4a50', a, by, 0.8, 0.8);
    newel(g, b, foot, top);
  }
  return { c, box };
}
// The bulbs' glare, flickering: cheap stamps. t: ms.
export function drawStairLive(g, t) {
  SW.bulbs.forEach(([x, y], i) => {
    const f = 0.85 + 0.15 * Math.sin(t / (90 + i * 23) + i * 4) * Math.sin(t / 370 + i);
    const off = i === 2 && Math.sin(t / 1900) > 0.93 && Math.sin(t / 47) > 0 ? 0.25 : 1;
    light(g, '255,214,150', x, y + 3, 18, 0.55 * f * off);
    light(g, '255,190,110', x, y + 20, 60, 0.07 * f * off, 50);
  });
}
// ======================================================================================================================================
// THE CELLAR. Floor at 0, ceiling at CEIL; you come in through the door at the left end, the wall to blow is the right end (WALL).
// ======================================================================================================================================
export const CE = {
  L: -20,
  CEIL: -235,
  SPRING: -150,
  door: [34, 96],
  doorH: 104,
  piers: [176, 436, 696, 956, 1216, 1476],
  // The end wall in section: its face at WALL, its back at WALL + WALL_T. The charges go on its face.
  WALL: 1640,
  WALL_T: 46,
  // Casks you can stand on (a stillage, the big tun's cradle top), and the cover: the bottle bin you hide behind.
  stillage: [244, 424, -100],
  tun: [1004, 1166],
  table: [770, 902],
  bins: [[500, 640], [1336, 1440]],
  press: [1500, 1580],
  // Hanging bulbs: [x, on] (0 off, 1 on, 2 dying).
  // The dead one sits off the hoist's shaft (SHAFT.x), where the rope comes down.
  bulbs: [[306, 1], [656, 0], [836, 1], [1086, 2], [1346, 0], [1560, 1]],
  candles: [[808, -58], [866, -60]],
  drips: [[706, -232], [1260, -228]],
  // The last between the table and the tun (Nov 29): inkwatch.js's second reflection.
  puddles: [[710, 54, 9], [1258, 40, 7], [140, 30, 6], [948, 46, 7]],
};
CE.R = CE.WALL + CE.WALL_T;

// One brick, its colour picked from a dark old range; some scorched, some salt-bloomed. f (0..1): the wall's colour field where it sits.
function brickFill(r, f = 0.5) {
  const k = 0.74 + r() * 0.26 + (f - 0.5) * 0.42;
  const hue = r();
  if (hue < 0.07) return `rgb(${Math.round(44 * k)},${Math.round(30 * k)},${Math.round(24 * k)})`;
  if (hue < 0.15) return `rgb(${Math.round(84 * k)},${Math.round(60 * k)},${Math.round(46 * k)})`;
  if (hue < 0.3) return `rgb(${Math.round(82 * k)},${Math.round(40 * k)},${Math.round(28 * k)})`;
  return `rgb(${Math.round(72 * k)},${Math.round(42 * k)},${Math.round(31 * k)})`;
}
// Big soft fields across a wall (Nov 28, Adrian: the winery's texture flat): stretches redder, stretches duller, never a repeat.
const field = (x, y) => Math.max(0, Math.min(1, 0.5 + 0.24 * Math.sin(x / 83 + y / 140) + 0.16 * Math.sin(x / 37 - y / 61 + 1.7) + 0.1 * Math.sin(x / 211 + 2.3)));
function brickWall(g, r, x0, y0, x1, y1, ch = 5, cw = 12) {
  // The mortar, set back from the faces.
  g.fillStyle = '#1a110b';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  for (let y = y0; y < y1; y += ch) {
    const off = Math.floor((y - y0) / ch) % 2 ? cw / 2 : 0;
    for (let x = x0 - off; x < x1; x += cw) {
      const w = cw - 0.9;
      const h = ch - 0.9;
      const bx = x + 0.45;
      const by = y + 0.45;
      g.fillStyle = brickFill(r, field(x, y));
      g.fillRect(bx, by, w, h);
      // Each brick a little block: its top and left catch the light, its bottom and right turn away; the mortar under it in its shadow.
      g.fillStyle = 'rgba(255,214,170,.13)';
      g.fillRect(bx, by, w, 0.7);
      g.fillStyle = 'rgba(255,214,170,.05)';
      g.fillRect(bx, by, 0.6, h);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(bx, by + h - 0.8, w, 0.8);
      g.fillStyle = 'rgba(0,0,0,.14)';
      g.fillRect(bx + w - 0.6, by, 0.6, h);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(bx + 0.6, by + h, w, 0.45);
      const t = r();
      if (t < 0.16) {
        // A face worn soft: paler in the middle.
        g.fillStyle = 'rgba(255,220,190,.05)';
        g.fillRect(bx + w * 0.2, by + 1, w * 0.55, h - 2);
      } else if (t < 0.2) {
        // Spalled: a chunk of face gone, its lower lip lit.
        const sx = bx + 1 + r() * (w - 5);
        const sw = 2 + r() * 3;
        g.fillStyle = 'rgba(0,0,0,.32)';
        g.fillRect(sx, by + 0.8, sw, h - 1.6);
        g.fillStyle = 'rgba(255,214,170,.1)';
        g.fillRect(sx, by + h - 1.2, sw, 0.5);
      }
    }
  }
  g.restore();
}
// Soot up the walls; rising damp from the floor, a darker tide with a salt line along its top (painted, a shape, not specks); damp
// streaks down from the vault.
function weather(g, r, x0, x1, top, bot) {
  g.fillStyle = vgrad(g, top, bot, [[0, 'rgba(0,0,0,.55)'], [0.45, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, top, x1 - x0, bot - top);
  const ph = r() * 10;
  const tide = (x) => 18 + 7 * Math.sin(x / 53 + ph) + 5 * Math.sin(x / 19 + ph * 2) + 4 * Math.sin(x / 131);
  const edge = () => {
    g.beginPath();
    g.moveTo(x0, bot);
    for (let x = x0; x <= x1 + 4; x += 4) g.lineTo(x, bot - tide(x));
    g.lineTo(x1, bot);
    g.closePath();
  };
  edge();
  g.fillStyle = vgrad(g, bot - 34, bot, [[0, 'rgba(10,12,10,.2)'], [1, 'rgba(10,12,10,.38)']]);
  g.fill();
  for (const [dy, a, w] of [[0, 0.06, 4], [0, 0.07, 1.6]]) {
    g.strokeStyle = `rgba(226,220,200,${a})`;
    g.lineWidth = w;
    g.beginPath();
    for (let x = x0; x <= x1; x += 4) g[x === x0 ? 'moveTo' : 'lineTo'](x, bot - tide(x) + dy + Math.sin(x / 7) * 0.6);
    g.stroke();
  }
  for (let i = 0; i < (x1 - x0) / 9; i++) {
    const x = x0 + r() * (x1 - x0);
    g.fillStyle = `rgba(226,220,200,${(0.05 + r() * 0.08).toFixed(3)})`;
    g.fillRect(x, bot - tide(x) - r() * 3, 2 + r() * 8, 0.8 + r() * 1.5);
  }
  for (let i = 0; i < (x1 - x0) / 90; i++) {
    const x = x0 + r() * (x1 - x0);
    const h = 60 + r() * 140;
    const w = 4 + r() * 12;
    g.fillStyle = vgrad(g, top, top + h, [[0, 'rgba(10,14,12,.42)'], [1, 'rgba(10,14,12,0)']]);
    g.fillRect(x, top, w, h);
    // The streak's wet edge catching light.
    g.fillStyle = vgrad(g, top, top + h * 0.8, [[0, 'rgba(255,230,200,.07)'], [1, 'rgba(255,230,200,0)']]);
    g.fillRect(x + w - 0.8, top, 0.6, h * 0.8);
  }
}
// A cask lying on its side, its head toward us: staves, hoops, chalk, a spigot or a bung.
function cask(g, r, cx, cy, rr, chalk = null, tap = false) {
  oval(g, 'rgba(0,0,0,.4)', cx + 2, cy + 3, rr * 0.84, rr);
  ink(g, '#3a2210', () => g.ellipse(cx, cy, rr * 0.84, rr, 0, 0, TAU), 1.4);
  // Staves fanning out at the rim, the head's boards across.
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rr * 0.84, rr, 0, 0, TAU);
  g.clip();
  for (let k = -5; k <= 4; k++) {
    g.fillStyle = k % 2 ? 'rgba(255,220,180,.05)' : 'rgba(0,0,0,.1)';
    g.fillRect(cx + k * rr * 0.19, cy - rr, rr * 0.19, rr * 2);
    line(g, 'rgba(0,0,0,.35)', 0.6, [[cx + k * rr * 0.19, cy - rr], [cx + k * rr * 0.19, cy + rr]]);
  }
  g.fillStyle = vgrad(g, cy - rr, cy + rr, [[0, 'rgba(255,200,140,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  g.restore();
  // The chime (the head's edge) and its hoop, iron, a rust bloom.
  g.strokeStyle = '#1e1e22';
  g.lineWidth = rr * 0.12;
  g.beginPath();
  g.ellipse(cx, cy, rr * 0.78, rr * 0.94, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(160,90,50,.35)';
  g.lineWidth = rr * 0.05;
  g.beginPath();
  g.ellipse(cx, cy, rr * 0.78, rr * 0.94, 0, 3.6, 4.6);
  g.stroke();
  g.strokeStyle = 'rgba(255,214,150,.42)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.ellipse(cx, cy, rr * 0.8, rr * 0.96, 0, 3.7, 5.1);
  g.stroke();
  // The head sits in the chime: a dark ring just inside it.
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = rr * 0.05;
  g.beginPath();
  g.ellipse(cx, cy, rr * 0.7, rr * 0.86, 0, 0, TAU);
  g.stroke();
  if (tap) {
    ink(g, BRASS, () => g.rect(cx - 1.5, cy + rr * 0.45, 3, 6), 0.6);
    ink(g, BRASS, () => g.rect(cx - 3, cy + rr * 0.45 + 5, 6, 2), 0.5);
  } else oval(g, '#1a0e06', cx, cy + rr * 0.5, 1.6, 1.6);
  if (chalk) {
    g.save();
    g.fillStyle = 'rgba(236,232,220,.6)';
    g.font = FONT(Math.max(3.5, rr * 0.24), 700);
    g.textAlign = 'center';
    g.translate(cx, cy - rr * 0.12);
    g.rotate((r() - 0.5) * 0.15);
    g.fillText(chalk, 0, 0);
    g.restore();
  }
}
// A hard flattened shadow under a prop.
function contact(g, x, w, a = 0.6) {
  g.save();
  g.translate(x, -1);
  g.scale(1, 0.12);
  glow(g, '0,0,0', 0, 0, w, a);
  g.restore();
}

function bay(g, r, x0, x1) {
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  // The vault going away over the arch: dark, the brick's courses curving.
  g.save();
  g.beginPath();
  g.moveTo(x0, CE.SPRING);
  g.quadraticCurveTo(mid, CE.CEIL - 70, x1, CE.SPRING);
  g.lineTo(x1, CE.CEIL - 40);
  g.lineTo(x0, CE.CEIL - 40);
  g.closePath();
  g.clip();
  g.fillStyle = '#150d09';
  g.fillRect(x0, CE.CEIL - 40, x1 - x0, CE.SPRING - CE.CEIL + 40);
  g.strokeStyle = 'rgba(96,54,36,.5)';
  g.lineWidth = 0.6;
  for (let k = 1; k < 7; k++) {
    g.beginPath();
    g.moveTo(x0, CE.SPRING - k * 2);
    g.quadraticCurveTo(mid, CE.CEIL - 70 + k * 12, x1, CE.SPRING - k * 2);
    g.stroke();
  }
  g.restore();
  // The arch's soffit: its thickness seen from below, lit from the room, going dark up into the vault (Nov 28).
  g.save();
  g.beginPath();
  g.moveTo(x0, CE.SPRING);
  g.quadraticCurveTo(mid, CE.CEIL - 70, x1, CE.SPRING);
  g.lineTo(x1, CE.CEIL - 40);
  g.lineTo(x0, CE.CEIL - 40);
  g.closePath();
  g.clip();
  for (const [dy, c, w] of [[7, '#2a1912', 9], [3, '#3c2418', 4], [1, 'rgba(255,200,150,.12)', 1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, CE.SPRING - dy * 0.3);
    g.quadraticCurveTo(mid, CE.CEIL - 70 - dy, x1, CE.SPRING - dy * 0.3);
    g.stroke();
  }
  g.restore();
  // The arch ring: voussoirs, each a brick set radially, with a keystone of dressed stone.
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mid + u * u * x1;
    const by = (1 - u) * (1 - u) * CE.SPRING + 2 * (1 - u) * u * (CE.CEIL - 70) + u * u * CE.SPRING;
    const tx = 2 * (1 - u) * (mid - x0) + 2 * u * (x1 - mid);
    const ty = 2 * (1 - u) * (CE.CEIL - 70 - CE.SPRING) + 2 * u * (CE.SPRING - (CE.CEIL - 70));
    const a = Math.atan2(ty, tx);
    g.save();
    g.translate(bx, by);
    g.rotate(a);
    const key = i === n / 2;
    ink(g, key ? '#6a6252' : brickFill(r, 0.62), () => g.rect(-half / n - 0.3, -11, (half * 2) / n + 0.6, key ? 15 : 11), 0.4);
    // Each voussoir's outer end lit, its inner end in shadow.
    g.fillStyle = 'rgba(255,214,170,.1)';
    g.fillRect(-half / n, -11, (half * 2) / n, 0.8);
    g.restore();
  }
  // The arch's soffit edge, catching the light from below.
  g.strokeStyle = 'rgba(255,200,140,.16)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x0, CE.SPRING + 1);
  g.quadraticCurveTo(mid, CE.CEIL - 69, x1, CE.SPRING + 1);
  g.stroke();
  void half;
}
function pier(g, r, x) {
  const w = 30;
  const top = CE.SPRING + 8;
  // The pier stands out from the wall: its shadow on the wall either side.
  g.fillStyle = hgrad(g, x - w / 2 - 22, x - w / 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x - w / 2 - 22, top, 22, -top);
  g.fillStyle = hgrad(g, x + w / 2, x + w / 2 + 30, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x + w / 2, top, 30, -top);
  brickWall(g, r, x - w / 2, top, x + w / 2, 0, 5, 10);
  // Quoins (Nov 28): dressed stone up both arrises, long and short in turn, so the pier's edge is stone, not a drawn line.
  for (let y = top, i = 0; y < -14; y += 13, i++) {
    for (const [ex, s] of [[x - w / 2, 1], [x + w / 2, -1]]) {
      const len = (i + (s > 0 ? 0 : 1)) % 2 ? 12 : 7;
      const bx = s > 0 ? ex : ex - len;
      const hgt = Math.min(12.4, -14 - y);
      g.fillStyle = r() < 0.5 ? '#4e4639' : '#585043';
      g.fillRect(bx, y + 0.6, len, hgt);
      g.fillStyle = 'rgba(255,240,210,.14)';
      g.fillRect(bx, y + 0.6, len, 0.8);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(bx, y + hgt - 0.2, len, 0.8);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(s > 0 ? bx + len - 0.6 : bx, y + 0.6, 0.6, hgt);
      if (r() < 0.3) {
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(bx + r() * (len - 3), y + 2 + r() * 6, 2.5, 1.2);
      }
    }
  }
  // Rounded into the light: both arrises dark, the face lit across its middle.
  g.fillStyle = hgrad(g, x - w / 2, x + w / 2, [[0, 'rgba(0,0,0,.4)'], [0.12, 'rgba(0,0,0,.08)'], [0.45, 'rgba(255,220,180,.04)'], [0.85, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(x - w / 2, top, w, -top);
  // The impost: a dressed stone block the arches spring from, its shadow down the pier; the plinth at its foot.
  g.fillStyle = vgrad(g, CE.SPRING + 9, CE.SPRING + 22, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x - w / 2, CE.SPRING + 9, w, 13);
  ink(g, '#5c5446', () => g.rect(x - w / 2 - 5, CE.SPRING - 2, w + 10, 11), 1.1);
  g.fillStyle = 'rgba(255,240,210,.16)';
  g.fillRect(x - w / 2 - 5, CE.SPRING - 2, w + 10, 1.4);
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.fillRect(x - w / 2 - 5, CE.SPRING + 6, w + 10, 3);
  ink(g, '#4a4438', () => g.rect(x - w / 2 - 4, -14, w + 8, 14), 1.1);
  g.fillStyle = 'rgba(255,240,210,.12)';
  g.fillRect(x - w / 2 - 4, -14, w + 8, 1.2);
  g.fillStyle = vgrad(g, -14, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
  g.fillRect(x - w / 2 - 4, -14, w + 8, 14);
}

// The floor's front (Nov 28): the block under the floor's top, two courses of dressed stone with staggered joints going down into the
// dark, its lip worn round. Replaces the kerb's one dark course and the black under it.
export function stoneFront(g, r, x0, x1, y, down = 90) {
  const f = y + TF;
  const rows = [[f, 12], [f + 12, 13], [f + 25, 14]];
  rows.forEach(([ry, h], i) => {
    for (let x = x0 - (i % 2 ? 22 : 0) - r() * 20; x < x1; ) {
      const w = 34 + r() * 30;
      const a = Math.max(x, x0);
      const e = Math.min(x + w, x1);
      const t = r();
      g.fillStyle = t < 0.35 ? '#2c251e' : t < 0.7 ? '#332a21' : '#3a3026';
      g.fillRect(a, ry, e - a, h);
      g.fillStyle = 'rgba(255,232,196,.1)';
      g.fillRect(a, ry + 0.4, e - a, 0.8);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(a, ry + h - 0.9, e - a, 0.9);
      if (x > x0) g.fillRect(x - 0.4, ry, 0.9, h);
      if (r() < 0.25) {
        g.fillStyle = 'rgba(0,0,0,.3)';
        g.fillRect(a + r() * (e - a - 6), ry + 2 + r() * (h - 5), 3 + r() * 4, 1.4);
      }
      x += w;
    }
  });
  // Wet down from the floor in places, the joints darker.
  for (let x = x0 + r() * 40; x < x1; x += 40 + r() * 70) {
    const w = 6 + r() * 16;
    g.fillStyle = vgrad(g, f, f + 30, [[0, 'rgba(6,8,8,.35)'], [1, 'rgba(6,8,8,0)']]);
    g.fillRect(x, f, w, 30);
  }
  // Going down into the dark under the room.
  g.fillStyle = vgrad(g, f, f + 40, [[0, 'rgba(0,0,0,.2)'], [1, 'rgba(0,0,0,.95)']]);
  g.fillRect(x0, f, x1 - x0, 40);
  g.fillStyle = '#000';
  g.fillRect(x0, f + 39.5, x1 - x0, down);
}

function cellarBake(px) {
  const box = [CE.L - 60, CE.CEIL - 60, CE.R + 180 - (CE.L - 60), 120 - (CE.CEIL - 60)];
  const k = Math.min(px, 4600 / box[2]);
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(5521);
  const x0 = CE.L;
  const x1 = CE.WALL;
  // Over the vault: the hotel's foundations, black.
  g.fillStyle = '#060404';
  g.fillRect(box[0], box[1], box[2], box[3]);
  // The back wall in brick, the bays' arches over it, the piers between.
  brickWall(g, r, x0, CE.CEIL - 40, x1, 0);
  weather(g, r, x0, x1, CE.CEIL - 40, 0);
  const edges = [x0, ...CE.piers, x1];
  for (let i = 0; i + 1 < edges.length; i++) bay(g, r, edges[i], edges[i + 1]);
  for (const x of CE.piers) pier(g, r, x);
  // The cask hoist's shaft up through the crown of the vault (the stair's well above it): dark brick, an oak collar round its mouth.
  {
    const s0 = SHAFT.x - SHAFT.w / 2;
    const s1 = SHAFT.x + SHAFT.w / 2;
    const mouth = CE.CEIL + 6;
    g.fillStyle = vgrad(g, box[1], mouth, [[0, '#050303'], [1, '#120c09']]);
    g.fillRect(s0, box[1], SHAFT.w, mouth - box[1]);
    for (let y = box[1] + 4; y < mouth; y += 6) for (const sx of [s0, s1 - 10]) line(g, 'rgba(80,48,32,.35)', 0.6, [[sx, y], [sx + 10, y]]);
    for (const sx of [s0, s1]) line(g, INK, 1.2, [[sx, box[1]], [sx, mouth]]);
    ink(g, '#3a2414', () => g.rect(s0 - 8, mouth - 4, SHAFT.w + 16, 9), 1.2);
    g.fillStyle = 'rgba(255,214,150,.22)';
    g.fillRect(s0 - 8, mouth + 4, SHAFT.w + 16, 1);
    for (const sx of [s0 - 4, s1 + 4]) oval(g, '#4a4a4e', sx, mouth, 1.2, 1.2);
  }
  // Each lamp has blackened the vault over it.
  for (const [bx, on] of CE.bulbs) glow(g, '0,0,0', bx, CE.CEIL + 14, 46, on ? 0.5 : 0.35, 70);
  wallFoot(g, r, x0, x1);
  // The door at the left end (his men's way out to the loading bay), its stone surround.
  const [d0, d1] = CE.door;
  g.fillStyle = vgrad(g, -CE.doorH, 0, [[0, '#2a2418'], [1, '#141008']]);
  g.fillRect(d0, -CE.doorH, d1 - d0, CE.doorH);
  glow(g, '255,200,130', (d0 + d1) / 2, -CE.doorH + 26, 40, 0.4);
  ink(g, null, () => g.rect(d0, -CE.doorH, d1 - d0, CE.doorH), 1.4);
  for (let y = -CE.doorH; y < 0; y += 13) for (const x of [d0 - 8, d1]) ink(g, (y / 13) % 2 ? '#5a5244' : '#4c4538', () => g.rect(x, y, 8, 13), 0.7);
  // 2.5D: the floor's top over the wall's foot; everything after this stands in the room.
  flagTop(g, r, x0, x1, 0, CE.puddles.map(([px, pw]) => [px, pw * 0.5]), TB, TF, 0);
  // The lit bulbs in the wet flags (Nov 28): a long soft streak under each down the floor's top, the candles' smaller.
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [bx, on] of CE.bulbs) {
    if (!on) continue;
    const a = on === 2 ? 0.5 : 1;
    glow(g, '255,206,150', bx, TB + (TF - TB) * 0.62, 7, 0.34 * a, (TF - TB) * 0.5);
    glow(g, '255,214,160', bx, (TB + TF) / 2, 34, 0.13 * a, 9);
  }
  glow(g, '255,190,120', 836, TB + (TF - TB) * 0.6, 22, 0.14, 8);
  g.restore();
  // The door's light spilling onto the flags in front of it.
  glow(g, '255,200,130', (d0 + d1) / 2, TB + 4, 50, 0.16, 6);
  ink(g, '#5c5446', () => g.rect(d0 - 10, -CE.doorH - 10, d1 - d0 + 20, 10), 1);
  // A slate board by the door: the vintages, in chalk.
  ink(g, '#2a2a2c', () => g.rect(116, -140, 46, 58), 1.2);
  ink(g, '#4a3420', () => g.rect(114, -142, 50, 3), 0.6);
  g.fillStyle = 'rgba(236,232,220,.55)';
  g.font = FONT(4, 700);
  g.textAlign = 'left';
  ['1921  ////', '1934  ///', '1947  //', '1955  ////', '1961  /'].forEach((t, i) => g.fillText(t, 120, -128 + i * 9));
  // A hook with a lantern (cold) and an apron.
  line(g, '#1a1a1c', 1.2, [[140, -168], [140, -160]]);
  ink(g, '#2a2420', () => g.roundRect(134, -160, 12, 16, 2), 0.8);
  // What stands in the room throws its shadow on the wall behind it, away from the nearest lit bulb.
  for (const [a, b, top] of [[CE.stillage[0] - 6, CE.stillage[1] + 6, CE.stillage[2] - 8], [CE.bins[0][0], CE.bins[0][1], -156], [CE.bins[1][0], CE.bins[1][1], -156], [CE.table[0], CE.table[1], -66], [CE.tun[0] + 10, CE.tun[1] - 10, -156], [CE.press[0] - 8, CE.press[1] + 8, -108]]) {
    const cx = (a + b) / 2;
    const lit = CE.bulbs.filter(([, on]) => on).reduce((n, [bx]) => (Math.abs(bx - cx) < Math.abs(n - cx) ? bx : n), 1e9);
    const dx = Math.max(-14, Math.min(14, (cx - lit) * 0.08));
    glow(g, '0,0,0', cx + dx, top / 2 + 6, (b - a) / 2 + 20, 0.55, -top / 2 + 16);
  }
  // The stillage: casks three high on timber cradles (you can stand on its top beam).
  const [s0, s1, sTop] = CE.stillage;
  contact(g, (s0 + s1) / 2, 120);
  for (const yy of [-6, -48, -92]) ink(g, '#3a2414', () => g.rect(s0 - 6, yy, s1 - s0 + 12, 7), 1.1);
  for (const xx of [s0, s1 - 8]) ink(g, '#2e1c10', () => g.rect(xx, sTop, 8, -sTop), 1);
  for (let i = 0; i < 4; i++) cask(g, r, s0 + 24 + i * 44, -26, 19, ['42', '43', '45', '42'][i], i === 1);
  for (let i = 0; i < 4; i++) cask(g, r, s0 + 24 + i * 44, -69, 19, i === 2 ? 'XX' : null);
  ink(g, '#4a2e18', () => g.rect(s0 - 6, sTop, s1 - s0 + 12, 8), 1.2);
  g.fillStyle = 'rgba(255,214,150,.25)';
  g.fillRect(s0 - 6, sTop, s1 - s0 + 12, 1.2);
  // Diamond bins full of bottles, their ends catching the light.
  for (const [b0, b1] of CE.bins) {
    const h = 150;
    contact(g, (b0 + b1) / 2, 90);
    ink(g, '#2a1a0e', () => g.rect(b0, -h, b1 - b0, h), 1.4);
    g.save();
    g.beginPath();
    g.rect(b0 + 4, -h + 4, b1 - b0 - 8, h - 8);
    g.clip();
    g.fillStyle = '#0c0806';
    g.fillRect(b0, -h, b1 - b0, h);
    for (let y = -h; y < 0; y += 6) {
      for (let x = b0 + 3; x < b1; x += 6) {
        if (r() < 0.82) {
          const green = r() < 0.6;
          oval(g, green ? '#13200e' : '#2a0e0a', x + (y / 6) % 2 * 3, y + 3, 2.5, 2.5);
          if (r() < 0.5) oval(g, green ? 'rgba(160,200,140,.35)' : 'rgba(220,140,120,.3)', x + (y / 6) % 2 * 3 - 0.8, y + 2.2, 0.7, 0.7);
          // Dust on some.
          if (r() < 0.2) oval(g, 'rgba(200,190,170,.18)', x + (y / 6) % 2 * 3, y + 3, 2.4, 2.4);
        }
      }
    }
    for (let k = -8; k < 12; k++) {
      line(g, '#3e2614', 3.4, [[b0 + k * 22, -h], [b0 + k * 22 + h, 0]]);
      line(g, '#3e2614', 3.4, [[b0 + k * 22 + h, -h], [b0 + k * 22, 0]]);
      line(g, 'rgba(255,200,140,.08)', 0.8, [[b0 + k * 22 + 1, -h], [b0 + k * 22 + h + 1, 0]]);
    }
    g.restore();
    ink(g, '#4a2e18', () => g.rect(b0 - 3, -h - 6, b1 - b0 + 6, 7), 1.2);
  }
  // The tasting table: an oak board, a decanter, glasses, a ledger, two candles in bottles (their flames are live).
  const [t0, t1] = CE.table;
  contact(g, (t0 + t1) / 2, 90);
  ink(g, '#3a2210', () => g.rect(t0, -46, t1 - t0, 8), 1.2);
  g.fillStyle = 'rgba(255,214,150,.22)';
  g.fillRect(t0, -46, t1 - t0, 1.2);
  for (const lx of [t0 + 8, t1 - 14]) ink(g, '#2a1808', () => g.rect(lx, -38, 6, 38), 0.8);
  line(g, '#2a1808', 3, [[t0 + 11, -12], [t1 - 11, -12]]);
  ink(g, 'rgba(120,20,30,.7)', () => {
    g.moveTo(838, -46);
    g.quadraticCurveTo(830, -50, 832, -58);
    g.lineTo(836, -66);
    g.lineTo(840, -66);
    g.lineTo(844, -58);
    g.quadraticCurveTo(846, -50, 838, -46);
  }, 0.7);
  for (const gx of [784, 794, 852]) {
    line(g, 'rgba(230,240,250,.6)', 0.7, [[gx, -46], [gx, -50]]);
    ink(g, 'rgba(200,220,240,.18)', () => g.ellipse(gx, -54, 3, 4, 0, 0, TAU), 0.5);
  }
  oval(g, 'rgba(110,14,24,.8)', 852, -53, 2.2, 1.2);
  ink(g, '#2a1e14', () => g.rect(876, -50, 16, 4), 0.6);
  for (const [cx, cyy] of CE.candles) {
    ink(g, '#16240f', () => g.roundRect(cx - 3, cyy + 1, 6, -cyy - 47, 1.2), 0.6);
    ink(g, '#e8dcc0', () => g.rect(cx - 1.4, cyy - 4, 2.8, 6), 0.4);
    // Wax run down the bottle.
    line(g, 'rgba(232,220,192,.8)', 1.2, [[cx - 2, cyy + 2], [cx - 2.4, cyy + 6]]);
  }
  // The big tun: a cask the size of a room's door, CROWN carved on its head, 1921 in chalk, on a stone cradle.
  const [u0, u1] = CE.tun;
  const um = (u0 + u1) / 2;
  contact(g, um, 120);
  {
    const a = u0 + 6;
    const w = u1 - u0 - 12;
    ink(g, '#4a4438', () => g.rect(a, -22, w, 22), 1.2);
    g.fillStyle = '#5c5446';
    g.fillRect(a + 1, -21.4, w - 2, 4);
    g.fillStyle = 'rgba(255,240,210,.16)';
    g.fillRect(a + 1, -21.4, w - 2, 0.9);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(a + 1, -17.6, w - 2, 0.8);
    for (let x = a + 14 + r() * 10; x < a + w - 6; x += 22 + r() * 14) line(g, 'rgba(0,0,0,.45)', 0.8, [[x, -17], [x, -1]]);
    line(g, 'rgba(0,0,0,.35)', 0.7, [[a + 1, -9], [a + w - 1, -9]]);
    g.fillStyle = vgrad(g, -17, 0, [[0, 'rgba(255,230,190,.05)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(a + 1, -17, w - 2, 17);
  }
  cask(g, r, um, -86, 66, null, true);
  g.save();
  g.translate(um, -100);
  g.strokeStyle = 'rgba(200,160,90,.45)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-14, 6);
  g.lineTo(-14, -2);
  g.lineTo(-7, 3);
  g.lineTo(0, -8);
  g.lineTo(7, 3);
  g.lineTo(14, -2);
  g.lineTo(14, 6);
  g.closePath();
  g.stroke();
  g.fillStyle = 'rgba(236,232,220,.5)';
  g.font = FONT(8, 700);
  g.textAlign = 'center';
  g.fillText('1921', 0, 28);
  g.restore();
  // The press: an old screw press, its basket and beam.
  const [p0, p1] = CE.press;
  contact(g, (p0 + p1) / 2, 60);
  ink(g, '#2a1a0e', () => g.rect(p0, -14, p1 - p0, 14), 1.1);
  for (let x = p0 + 8; x < p1 - 6; x += 7) line(g, '#3e2614', 3, [[x, -14], [x, -54]]);
  line(g, '#1e1e22', 2.4, [[p0 + 6, -30], [p1 - 6, -30]]);
  line(g, '#1e1e22', 2.4, [[p0 + 6, -48], [p1 - 6, -48]]);
  ink(g, '#2a1a0e', () => g.rect(p0 - 4, -102, 8, 102), 1);
  ink(g, '#2a1a0e', () => g.rect(p1 - 4, -102, 8, 102), 1);
  ink(g, '#3a2414', () => g.rect(p0 - 8, -108, p1 - p0 + 16, 8), 1);
  line(g, '#4a4a50', 4, [[(p0 + p1) / 2, -100], [(p0 + p1) / 2, -56]]);
  for (let y = -98; y < -58; y += 4) line(g, '#1a1a1c', 0.8, [[(p0 + p1) / 2 - 2, y], [(p0 + p1) / 2 + 2, y + 2]]);
  line(g, '#5a5a60', 2, [[(p0 + p1) / 2 - 24, -84], [(p0 + p1) / 2 + 24, -88]]);
  // Two casks stacked against the end wall, a crate of straw.
  cask(g, r, 1604, -22, 20, 'B');
  ink(g, '#4a3420', () => g.rect(1440, -26, 44, 26), 1);
  for (let i = 0; i < 12; i++) line(g, 'rgba(210,180,100,.6)', 0.6, [[1444 + r() * 36, -26], [1442 + r() * 40, -30 - r() * 6]]);
  // DO NOT TOUCH, chalked on the back wall by the end wall, an arrow to it.
  g.save();
  g.translate(1594, -128);
  g.rotate(-0.05);
  g.fillStyle = 'rgba(240,236,224,.6)';
  g.font = FONT(9, 800);
  g.textAlign = 'center';
  g.fillText('DO NOT', 0, 0);
  g.fillText('TOUCH', 0, 11);
  g.strokeStyle = 'rgba(240,236,224,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-14, 20);
  g.lineTo(24, 22);
  g.lineTo(18, 17);
  g.moveTo(24, 22);
  g.lineTo(18, 27);
  g.stroke();
  g.restore();
  // The end wall in section (the brick you blow), and past it The Boss's side, black for now.
  paintEndWall(g, r, x1);
  // The left end wall in section.
  g.fillStyle = '#100a08';
  g.fillRect(box[0], CE.CEIL - 60, x0 - box[0], 200);
  // The dark and the lamps' pools are no longer baked in (Nov 22, Adrian: the War Room's light): bakeCellarLight is multiplied over the
  // cellar and everyone in it, live.
  // The floor's front (Nov 28): dressed stone down into the dark, its worn lip; the light map lights both, so the lip is bright only
  // where a lamp is (no ruled line the length of the room).
  g.fillStyle = '#000';
  g.fillRect(box[0], TF, box[2], box[1] + box[3] - TF);
  stoneFront(g, r, x0 - 60, x1, 0);
  nosing(g, r, x0 - 60, x1, 0, 0.8, TF);
  return { c, box };
}
// Where the wall meets the floor's back edge (2.5D, Nov 22): a course of dark dressed stone along the wall's foot, its joints, salt bloom,
// the soot shadow; the floor's top covers the wall below it.
function wallFoot(g, r, x0, x1, y = 0) {
  const b = y + TB;
  ink(g, '#2e2620', () => g.rect(x0, b - 9, x1 - x0, 9), 0.8);
  g.fillStyle = 'rgba(255,230,190,.07)';
  g.fillRect(x0, b - 9, x1 - x0, 0.8);
  for (let x = x0 + 8 + r() * 10; x < x1; x += 26 + r() * 18) line(g, 'rgba(0,0,0,.5)', 0.8, [[x, b - 9], [x, b]]);
  for (let i = 0; i < (x1 - x0) / 10; i++) {
    g.fillStyle = `rgba(226,220,200,${(0.04 + r() * 0.08).toFixed(3)})`;
    g.fillRect(x0 + r() * (x1 - x0), b - 7 + r() * 5, 2 + r() * 8, 0.8);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x0, b - 2, x1 - x0, 2);
}
// The cellar's light (Nov 22, Adrian: the War Room's shaders and lighting): a low-res map multiplied over the cellar and everyone in it
// (hotel.js bakeWarLight's way): a cool dark between the bulbs, warm pools under the lit ones, the candles on the table, the door's
// light; it covers the floor's top (2.5D) but not its near edge, so that stays the brightest line. Past the end wall nothing is touched.
let cellarLight = null;
export function bakeCellarLight() {
  if (cellarLight) return cellarLight;
  // From the arch on (Nov 22, Adrian: a weird dark band before the vault): the tally room's own map covers left of CE.L + 4; both over
  // the same strip took it down twice.
  const box = [CE.L + 4, CE.CEIL - 60, CE.WALL + 4 - (CE.L + 4), 60 - CE.CEIL + TF + 60];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  // Nov 28: a cool dark (slate, no purple), deeper up in the vault and down the floor's front.
  g.fillStyle = 'rgb(70,78,92)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.fillStyle = vgrad(g, CE.CEIL - 60, CE.SPRING, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(box[0], CE.CEIL - 60, box[2], CE.SPRING - CE.CEIL + 60);
  g.fillStyle = vgrad(g, TF, TF + 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  g.fillRect(box[0], TF, box[2], 60);
  g.globalCompositeOperation = 'lighter';
  // The play line lifted a little the length of the room, so a dark coat reads against the wall.
  g.fillStyle = vgrad(g, -80, TF, [[0, 'rgba(60,52,44,0)'], [0.5, 'rgba(60,52,44,.6)'], [1, 'rgba(60,52,44,.3)']]);
  g.fillRect(box[0], -80, box[2], 80 + TF);
  for (const [bx, on] of CE.bulbs) {
    if (!on) continue;
    const a = on === 2 ? 0.55 : 1;
    glow(g, '255,176,100', bx, -96, 200, 0.45 * a, 150);
    // The wall washed in a scallop under the bulb, hot near it; the pool on the floor; the floor's front catching it.
    glow(g, '255,196,130', bx, -70, 84, 0.75 * a, 120);
    glow(g, '255,224,180', bx, -120, 40, 0.8 * a, 38);
    glow(g, '255,210,150', bx, 0, 140, 0.85 * a, 20);
    glow(g, '255,200,140', bx, TF + 8, 120, 0.45 * a, 14);
  }
  glow(g, '255,160,80', 836, -60, 170, 0.6, 110);
  glow(g, '255,206,150', 836, -50, 60, 0.5);
  const [d0, d1] = CE.door;
  glow(g, '255,200,130', (d0 + d1) / 2, -50, 90, 0.35, 70);
  // His side's light in the end wall's cracks.
  glow(g, '255,214,140', CE.WALL - 6, -90, 50, 0.3, 90);
  g.globalCompositeOperation = 'source-over';
  return (cellarLight = { c, box });
}
export function relightCellar(g) {
  const L = bakeCellarLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}
// The end wall in section: brick from the floor up to the vault, solid footing above it, his side past it (black: the page lights it).
function paintEndWall(g, r, x1) {
  g.fillStyle = '#0c0806';
  g.fillRect(x1, CE.CEIL - 60, CE.WALL_T, 80 - CE.CEIL);
  brickWall(g, r, x1, -196, x1 + CE.WALL_T, TF, 5, 10);
  g.fillStyle = vgrad(g, -196, -150, [[0, 'rgba(12,8,6,1)'], [1, 'rgba(12,8,6,0)']]);
  g.fillRect(x1, -196, CE.WALL_T, 46);
  // Patched: newer brick in its lower half, paler mortar, a crack running up through it.
  g.fillStyle = 'rgba(170,140,118,.08)';
  g.fillRect(x1, -140, CE.WALL_T, 140 + TF);
  line(g, 'rgba(0,0,0,.6)', 1, [[x1 + 4, -12], [x1 + 12, -40], [x1 + 8, -70], [x1 + 20, -104], [x1 + 16, -132]]);
  line(g, INK, 1.4, [[x1, -196], [x1, TF]]);
  // Nov 28: the room's light map stops at its face, so the section showed bright beside the lit room (the charges' close-ups).
  g.fillStyle = 'rgba(8,5,4,.78)';
  g.fillRect(x1, -196, CE.WALL_T, 196 + TF);
  g.fillStyle = '#020101';
  g.fillRect(x1 + CE.WALL_T, CE.CEIL - 60, 220, 80 - CE.CEIL);
  void r;
}

// ---------- The cellar's live layer ----------
// A hanging bulb: the cord from the vault, the cage, its light; sway in radians (the blast sets them swinging).
export function drawHangBulb(g, x, on, sway, t, i) {
  const top = CE.CEIL - 6;
  const len = 92;
  const bx = x + Math.sin(sway) * len;
  const by = top + Math.cos(sway) * len;
  line(g, '#0e0c0a', 1, [[x, top], [bx, by]]);
  ink(g, '#1a1a1c', () => g.rect(bx - 2.5, by - 2, 5, 5), 0.6);
  let f = 0;
  if (on === 1) f = 0.88 + 0.12 * Math.sin(t / 113 + i) * Math.sin(t / 331 + i * 2);
  else if (on === 2) f = Math.sin(t / 1300 + i) > 0.6 && Math.sin(t / 61) > -0.2 ? 0.15 : 0.75 + 0.2 * Math.sin(t / 90);
  oval(g, f ? '#fff1c8' : '#3a3428', bx, by + 9, 3.6, 4.6);
  g.strokeStyle = '#1a1a1c';
  g.lineWidth = 0.8;
  for (const dx of [-4, 0, 4]) {
    g.beginPath();
    g.moveTo(bx + dx * 0.5, by + 3);
    g.quadraticCurveTo(bx + dx * 1.1, by + 9, bx + dx * 0.4, by + 15);
    g.stroke();
  }
  if (f) {
    light(g, '255,226,170', bx, by + 9, 16, 0.6 * f);
    // The pool it throws, moving with it (one stamp, no gradient made here).
    light(g, '255,186,110', bx + (bx - x) * 0.8, -40, 150, 0.06 * f, 70);
  }
  return [bx, by + 9];
}
// A candle flame: a teardrop that leans and flickers, its glow.
export function drawFlame(g, x, y, t, i, wind = 0) {
  const f = 0.8 + 0.2 * Math.sin(t / 47 + i * 3) * Math.sin(t / 133 + i);
  const lean = Math.sin(t / 290 + i) * 0.8 + wind;
  const h = 6 * f;
  light(g, '255,170,80', x, y - 3, 40, 0.18 * f);
  g.fillStyle = '#ffcf70';
  g.beginPath();
  g.moveTo(x - 1.6, y);
  g.quadraticCurveTo(x - 2, y - h * 0.5, x + lean, y - h);
  g.quadraticCurveTo(x + 2, y - h * 0.5, x + 1.6, y);
  g.closePath();
  g.fill();
  oval(g, '#fff6e0', x, y - 1.4, 0.8, 1.6);
}
// The near plane: two slim piers, dark with a faint rim, scrolling past faster than the room (parallax k). Full height, so they never hang.
// The hole once the wall is blown: a ragged gap through the end wall from the floor up, The Boss's side lit warm past it. u 0-1 settles.
const HOLE = (() => {
  const r = seeded(77);
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([CE.WALL - 4 + (i / 10) * (CE.WALL_T + 8) + (i % 10 ? (r() - 0.5) * 4 : 0), -118 - Math.sin((i / 10) * Math.PI) * 16 - r() * 14]);
  return pts;
})();
// His side, baked once: a dark green silk wall over walnut panelling, a gold frame, a parquet floor, the light of a lamp out of shot.
let beyond = null;
function beyondPic() {
  if (beyond) return beyond;
  const box = [CE.WALL, -210, 300, 240];
  const k = 2;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const r = seeded(9091);
  const x0 = box[0];
  const x1 = box[0] + box[2];
  g.fillStyle = vgrad(g, -210, 0, [[0, '#070b08'], [1, '#132018']]);
  g.fillRect(x0, -210, box[2], 210);
  for (let x = x0; x < x1; x += 7) line(g, 'rgba(0,0,0,.18)', 0.6, [[x, -210], [x, -70]]);
  // A gold-framed picture (dark, only its frame catches the light), a rail, the walnut wainscot.
  ink(g, '#8a6a2a', () => g.rect(CE.R + 70, -150, 58, 44), 1.2);
  ink(g, '#14120e', () => g.rect(CE.R + 75, -145, 48, 34), 0.8);
  g.fillStyle = BRASS;
  g.fillRect(x0, -76, box[2], 2.4);
  for (let x = x0; x < x1; x += 40) {
    ink(g, '#3a2416', () => g.rect(x + 3, -70, 34, 64), 0.8);
    g.strokeStyle = 'rgba(217,180,90,.35)';
    g.lineWidth = 0.6;
    g.strokeRect(x + 7, -66, 26, 56);
  }
  // The skirting at the wall's foot, then the floor's top in 2.5D (herringbone), its near edge and the cut under it.
  ink(g, '#24160c', () => g.rect(x0, TB - 8, box[2], 8), 0.6);
  g.fillStyle = 'rgba(255,214,160,.12)';
  g.fillRect(x0, TB - 8, box[2], 0.8);
  parquetTop(g, r, x0, x1, 0);
  g.fillStyle = '#2a1a10';
  g.fillRect(x0, TF, box[2], 30 - TF);
  // The lamp's light (out of shot, to the right) warming it all.
  g.save();
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,130', x1 - 40, -70, 200, 0.35, 140);
  glow(g, '255,220,160', x1 - 30, -90, 60, 0.3);
  g.restore();
  // Dark at its edges, as rooms are past a hole.
  g.fillStyle = hgrad(g, x0, x0 + 80, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, -210, 80, 240);
  g.fillStyle = vgrad(g, -210, -120, [[0, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, -210, box[2], 90);
  void r;
  return (beyond = { c, box });
}
export function drawHole(g, t, a = 1) {
  const pic = beyondPic();
  const [bx, by, bw, bh] = pic.box;
  g.save();
  g.globalAlpha = a;
  // The gap through the wall from the floor up, and everything past the wall's back face.
  g.beginPath();
  g.moveTo(CE.WALL - 6, 20);
  for (const p of HOLE) g.lineTo(p[0], p[1]);
  g.lineTo(CE.R + 4, by);
  g.lineTo(bx + bw, by);
  g.lineTo(bx + bw, by + bh);
  g.closePath();
  g.clip();
  g.drawImage(pic.c, bx, by, bw, bh);
  light(g, '255,206,140', CE.R + 160, -70, 110, 0.18 + 0.02 * Math.sin(t / 400), 90);
  g.restore();
  // Its ragged edge: broken brick ends round the top of the gap.
  line(g, INK, 1.4, HOLE);
  for (let i = 0; i < HOLE.length - 1; i++) ink(g, i % 2 ? '#5a3a28' : '#4a2e20', () => g.rect(HOLE[i][0] - 2.5, HOLE[i][1] - 3.5, 5 + (i % 3), 3.5), 0.5);
  // Rubble heaped on the floor at its foot, both sides.
  for (let i = 0; i < 12; i++) ink(g, i % 3 ? '#4a2e20' : '#5a3a28', () => g.rect(CE.WALL - 30 + ((i * 37) % 90), -3 - ((i * 13) % 5), 6 + (i % 3) * 2, 3 + (i % 2)), 0.5);
}
// The beams of his light through the hole into the dust: one wedge, baked once.
let beam = null;
export function drawBeams(g, t, a) {
  if (a <= 0.01) return;
  if (!beam) {
    beam = canvas(600, 160);
    const b = beam.getContext('2d');
    const f = b.createLinearGradient(600, 0, 0, 0);
    f.addColorStop(0, 'rgba(255,214,150,.6)');
    f.addColorStop(1, 'rgba(255,214,150,0)');
    b.fillStyle = f;
    b.beginPath();
    b.moveTo(600, 62);
    b.lineTo(600, 98);
    b.lineTo(0, 160);
    b.lineTo(0, 0);
    b.closePath();
    b.fill();
    b.globalCompositeOperation = 'destination-in';
    const e = b.createLinearGradient(0, 0, 0, 160);
    e.addColorStop(0, 'rgba(0,0,0,0)');
    e.addColorStop(0.5, 'rgba(0,0,0,1)');
    e.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = e;
    b.fillRect(0, 0, 600, 160);
  }
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  for (const [ang, k] of [[-0.14, 0.8], [0.04, 1], [0.18, 0.6]]) {
    g.globalAlpha = 0.17 * a * k * (0.85 + 0.15 * Math.sin(t / 700 + ang * 9));
    g.save();
    g.translate(CE.WALL + 20, -70);
    g.rotate(ang);
    g.drawImage(beam, -600, -80, 600, 160);
    g.restore();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = op;
}
export { BRASS, WAL, brickWall, brickFill, weather, cask, contact, rack, crate, stencil, wainscot, caged, bay, pier, FONT, nosing };
