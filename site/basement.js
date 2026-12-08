// Area 4's chase, the world (Nov 18, fourth pass, Adrian: more variety, a real basement you run through room by room, his men surprised
// as he barges past, nothing out of nowhere; "don't save space"; triple A, the War Room's light). One long run from the smugglers' door
// you kicked in to his way out, floor 0, through ten rooms, each its own walls, floor, lamps and light:
//   tunnel   the bottle tunnel (brick vault, racks he pulls bottles off, the cask on its wedge)
//   pantry   limewashed brick, joists hung with onions and hams, shelves of preserves, the tall shelf he drags down, the open hatch
//   kitchen  white tile and green plaster, the range with the chef's stockpot, the pan rack, the sink, the steel table; swinging doors in
//   cold     the cold store: frosted boards, the meat rail and its carcasses, ice blocks, a strip curtain in
//   hall     the service hallway: wainscot and green damask, sconces in a row, the washroom door, the runner rug, a coat stand
//   cards    the card room: oxblood damask, the green lamp over the poker table, the bar cabinet, cigar smoke
//   laundry  whitewash and damp, coppers, the mangle, sheets and his cash on the lines, a barred window's moonlight
//   junk     the junk room (paintings, the piano under a sheet, the long-case clock, the dress form, a crate pyramid)
//   boiler   soot brick, the riveted boiler and its firebox, the pipes, the steam line, the gauge and its valve; the gate out of it
//   coal     rough stone, coal heaps, the chute, the lantern by his way out
// The world is baked in chunks (`bakeBasement`); its light is one low map multiplied over the world and everyone in it (`basementLight`,
// the War Room's way, hotel.js `bakeWarLight`), the lamps drawn on top untouched (`drawBasementGlow`). What he uses is live in chaseprops.js;
// the rules are chase.js. Every room, shape, spot, colour and number mine, unseen by Adrian.
import { canvas, glow, light, ink, line, oval, seeded, vgrad, hgrad, mix, TAU } from './paint.js';
import { cask, contact, flagTop, boardTop, parquetTop, kerb, TB, TF } from './cellar.js';
import { roomVY, sOf, yAt } from './depth.js';
import { lampBeam } from './hotel.js';

const FONT = (s, w = 800) => `${w} ${s}px Sora, system-ui, sans-serif`;
const GILT = '#c9a24a';
const BRASS = '#b88a3e';
const IRON = '#26262a';
export const CW = 56;
export const CH = 48;

// ---------- The layout ----------
// HEAD is the doorways' head; BACK is where the back wall meets the floor (2.5D, Nov 22: the room rule, the floor's top from BACK to
// TF with everyone on its middle line 0; was -22 to 0 with everyone on the front edge).
export const BM = { L: -40, R: 7860, DOOR: 7760, CEIL: -235, HEAD: -112, BACK: TB, GATE_X: 7060 };
export const ROOMS = [
  { k: 'tunnel', a: BM.L, b: 760 },
  { k: 'pantry', a: 760, b: 1460 },
  { k: 'kitchen', a: 1460, b: 2340 },
  { k: 'cold', a: 2340, b: 3060 },
  { k: 'hall', a: 3060, b: 3860 },
  { k: 'cards', a: 3860, b: 4620 },
  { k: 'laundry', a: 4620, b: 5420 },
  { k: 'junk', a: 5420, b: 6260 },
  { k: 'boiler', a: 6260, b: 7060 },
  { k: 'coal', a: 7060, b: BM.DOOR },
];
// The walls between the rooms (each a doorway).
export const WALLS = ROOMS.slice(1).map((r) => r.a);
export const roomAt = (x) => ROOMS.find((r) => x < r.b) ?? ROOMS[ROOMS.length - 1];
export const HATCH = [1250, 1320];
// The washroom's door in the hall's back wall (it opens, chase.js).
export const WC = [3270, 3314];
// The bottle cells on the racks he pulls from: [x, y] of the bottle's end.
export const GRABS = [[327, -45], [559, -45]];
// Crate columns: [first x, crates high per column].
const cols = ([x0, hs], seed) => hs.map((n, i) => [x0 + i * CW, x0 + (i + 1) * CW, -n * CH, 'crates', n, seed + i]);
// [left, right, top, kind, ...]: what's always in the way. What he knocks down is the chase's (chase.js `dynamic`).
export const SOLIDS = [
  [478, 532, -40, 'crates2'],
  [880, 950, -30, 'sacks'],
  [2120, 2210, -36, 'steel'],
  [2470, 2530, -34, 'ice'],
  [2890, 2950, -68, 'ice'],
  [5600, 5664, -34, 'trunk'],
  ...cols([6040, [1, 2, 1]], 6040),
  [6760, 6824, -40, 'bin'],
];
// What you'd stand on at x from SOLIDS alone: the highest top, the floor (0), or Infinity over the hatch.
export function topAt(x) {
  if (x > HATCH[0] && x < HATCH[1]) return Infinity;
  let y = 0;
  for (const [a, b, t] of SOLIDS) if (x > a && x < b) y = Math.min(y, t);
  return y;
}
// The lamps: [x, y, kind]. bulb (bare on a cord), cage (caged), pendant (enamel shade), sconce (on the wall), std (the standard lamp).
// The card room's green lamp, the coal store's lantern and the boiler's firebox are live (chase.js), their light added there.
export const LAMPS = [
  [180, -132, 'bulb'], [610, -132, 'bulb'],
  [1000, -150, 'bulb'], [1380, -146, 'bulb'],
  [1640, -150, 'pendant'], [2060, -150, 'pendant'],
  [2580, -186, 'cage'], [2850, -186, 'cage'],
  [3170, -86, 'sconce'], [3390, -86, 'sconce'], [3610, -86, 'sconce'], [3800, -86, 'sconce'],
  [4780, -158, 'bulb'], [5290, -158, 'bulb'],
  [5530, -140, 'bulb'], [5880, -150, 'bulb'], [6228, -92, 'std'],
  [6900, -184, 'cage'],
  [7190, -176, 'cage'], [7470, -176, 'bulb'],
];
export const GREEN_LAMP = [4200, BM.CEIL, 122];
export const LANTERN = [7560, -56];
export const FIREBOX = [6372, -46];
export const WINDOW = [4960, 5040, -218, -176];
export const BOILER = [6286, 6458];

// ---------- Painting helpers (bakes only) ----------
const rgb = (c, k = 1) => `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)})`;
// Brick at a man's scale: courses ch high, bricks cw long, each its own tone, mortar, a chipped corner now and then.
function bricks(g, r, x0, y0, x1, y1, base, o = {}) {
  const ch = o.ch ?? 6.5;
  const cw = o.cw ?? 15;
  // Kept inside its box (Nov 22, Adrian: bricks stuck out past the coppers' base): each course's staggered ends used to overhang.
  g.save();
  g.beginPath();
  g.rect(x0, y0, x1 - x0, y1 - y0);
  g.clip();
  g.fillStyle = o.mortar ?? rgb(base, 0.42);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  let row = 0;
  for (let y = y0; y < y1; y += ch, row++) {
    for (let x = x0 - (row % 2) * (cw / 2) - r() * 2; x < x1; x += cw) {
      const k = (o.lo ?? 0.74) + r() * (o.spread ?? 0.36);
      const w = cw - 1.2;
      const h = ch - 1.2;
      g.fillStyle = r() < (o.odd ?? 0.05) ? rgb([base[0] * 0.7, base[1] * 0.8, base[2] * 0.9], k) : rgb(base, k);
      g.fillRect(x + 0.6, y + 0.6, w, h);
      g.fillStyle = 'rgba(255,236,210,.07)';
      g.fillRect(x + 0.6, y + 0.6, w, 0.8);
      g.fillStyle = 'rgba(0,0,0,.2)';
      g.fillRect(x + 0.6, y + h - 0.3, w, 0.9);
      if (r() < 0.05) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.beginPath();
        g.moveTo(x + 0.6, y + 0.6);
        g.lineTo(x + 3 + r() * 3, y + 0.6);
        g.lineTo(x + 0.6, y + 2 + r() * 2);
        g.fill();
      }
    }
  }
  g.restore();
}
// Grime from above and below: dark toward the ceiling and the floor, a few long stains.
function grime(g, r, x0, x1, top, bot, a = 0.5, streaks = 0.03) {
  g.fillStyle = vgrad(g, top, bot, [[0, `rgba(0,0,0,${a})`], [0.35, 'rgba(0,0,0,0)'], [0.8, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${a * 0.7})`]]);
  g.fillRect(x0, top, x1 - x0, bot - top);
  for (let i = 0; i < (x1 - x0) * streaks; i++) {
    const x = x0 + r() * (x1 - x0);
    const h = 30 + r() * 110;
    const y = top + r() * 30;
    g.fillStyle = vgrad(g, y, y + h, [[0, 'rgba(14,10,8,.32)'], [1, 'rgba(14,10,8,0)']]);
    g.fillRect(x, y, 2 + r() * 9, h);
  }
}
// Plaster with a colour, its patches, hairline cracks and damp bloom low down.
function plaster(g, r, x0, y0, x1, y1, base, damp = 0.4) {
  g.fillStyle = rgb(base);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < (x1 - x0) / 9; i++) {
    const k = 0.9 + r() * 0.16;
    g.fillStyle = rgb(base, k).replace('rgb', 'rgba').replace(')', ',.5)');
    oval(g, g.fillStyle, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 6 + r() * 18, 4 + r() * 10);
  }
  for (let i = 0; i < (x1 - x0) / 120; i++) {
    let x = x0 + r() * (x1 - x0);
    let y = y0 + r() * (y1 - y0) * 0.6;
    const pts = [[x, y]];
    for (let k = 0; k < 5; k++) pts.push([(x += (r() - 0.5) * 10), (y += 4 + r() * 8)]);
    line(g, 'rgba(0,0,0,.28)', 0.5, pts);
  }
  if (damp > 0) {
    for (let i = 0; i < (x1 - x0) / 90; i++) {
      const x = x0 + r() * (x1 - x0);
      glow(g, '60,52,30', x, y1 - 6, 20 + r() * 40, damp * 0.6, 14 + r() * 20);
    }
  }
}
// Wallpaper: a ground and a repeating damask motif (a lozenge with a flower), a faint stripe, a seam every roll.
function damask(g, r, x0, y0, x1, y1, ground, motif) {
  g.fillStyle = rgb(ground);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = motif;
  for (let y = y0 + 6, row = 0; y < y1; y += 22, row++) {
    for (let x = x0 + (row % 2) * 13; x < x1; x += 26) {
      g.beginPath();
      g.moveTo(x, y - 7);
      g.quadraticCurveTo(x + 5, y - 2, x, y + 7);
      g.quadraticCurveTo(x - 5, y - 2, x, y - 7);
      g.fill();
      oval(g, motif, x - 4.5, y + 1, 1.6, 1.2, 0.5);
      oval(g, motif, x + 4.5, y + 1, 1.6, 1.2, -0.5);
      g.fillRect(x - 0.3, y + 7, 0.6, 3);
    }
  }
  for (let x = x0 + 30; x < x1; x += 60) {
    g.fillStyle = 'rgba(0,0,0,.12)';
    g.fillRect(x, y0, 0.6, y1 - y0);
  }
  g.fillStyle = vgrad(g, y0, y1, [[0, 'rgba(0,0,0,.35)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Where it has lifted at the seams and gone brown.
  for (let i = 0; i < (x1 - x0) / 160; i++) glow(g, '60,40,20', x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 14 + r() * 20, 0.25);
}
// Wainscot: panels of dark wood with a lit moulding, a chair rail on top, a skirting board.
function wainscot(g, r, x0, x1, top, wood) {
  g.fillStyle = vgrad(g, top, BM.BACK, [[0, rgb(wood, 1.05)], [1, rgb(wood, 0.55)]]);
  g.fillRect(x0, top, x1 - x0, BM.BACK - top);
  for (let x = x0 + 8; x < x1 - 30; x += 46) {
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 1;
    g.strokeRect(x, top + 9, 38, BM.BACK - top - 20);
    g.strokeStyle = 'rgba(255,220,170,.12)';
    g.lineWidth = 0.6;
    g.strokeRect(x + 1.5, top + 10.5, 35, BM.BACK - top - 23);
    for (let k = 0; k < 3; k++) line(g, 'rgba(0,0,0,.12)', 0.5, [[x + 6 + r() * 26, top + 12], [x + 6 + r() * 26, BM.BACK - 13]]);
  }
  ink(g, rgb(wood, 1.15), () => g.rect(x0, top - 3, x1 - x0, 4), 0.8);
  g.fillStyle = 'rgba(255,226,180,.25)';
  g.fillRect(x0, top - 3, x1 - x0, 0.8);
  g.fillStyle = rgb(wood, 0.45);
  g.fillRect(x0, BM.BACK - 6, x1 - x0, 6);
}
// 2.5D (Nov 22, Adrian: Area 4 like Areas 1-3; docs/2.5d.md "Rooms"): each room's floor is a top seen from above, from the wall's foot
// (TB) to its near edge (TF), everyone on its middle line (0). Lighter than the walls: the light map takes it down. In each room's
// material, big shapes first (courses, slabs), then joints, then wear; the wall's foot in shadow; the near edge the brightest line. Mine.
function floor(g, r, x0, x1, kind) {
  const b = TB;
  const f = TF;
  const d = f - b;
  if (kind === 'flags') return flagTop(g, r, x0, x1, 0, [[300, 14], [640, 10]]);
  if (kind === 'boards') return boardTop(g, r, x0, x1, 0, ['#2a1a0e', '#4a321c', '#6a4a2a']);
  if (kind === 'parquet') return parquetTop(g, r, x0, x1, 0);
  if (kind === 'herring') {
    parquetTop(g, r, x0, x1, 0);
    // Oak, not walnut: the hall's floor warmer and paler, worn down the middle where the staff walk.
    g.fillStyle = 'rgba(150,96,48,.22)';
    g.fillRect(x0, b, x1 - x0, d);
  } else if (kind === 'checker') {
    // Black and white tile in four courses, each tile foreshortened; the grout dark; the floor wiped in arcs, a grease trail by the range.
    const rows = 4;
    for (let row = 0; row < rows; row++) {
      const ya = b + (d * row) / rows;
      const yb = b + (d * (row + 1)) / rows;
      for (let x = x0 - (((x0 % 16) + 16) % 16); x < x1; x += 16) {
        const dark = ((Math.round(x / 16) + row) & 1) === 0;
        g.fillStyle = dark ? '#26262a' : '#d4cebc';
        g.fillRect(x, ya, 16, yb - ya);
        g.fillStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.18)';
        g.fillRect(x + 0.5, yb - 0.9, 15, 0.6);
        if (r() < 0.06) line(g, 'rgba(0,0,0,.45)', 0.4, [[x + 3 + r() * 6, ya + 0.4], [x + 6 + r() * 6, yb - 0.4]]);
      }
      line(g, 'rgba(40,36,30,.7)', 0.5, [[x0, ya], [x1, ya]]);
    }
    for (let x = x0 - (((x0 % 16) + 16) % 16); x < x1; x += 16) line(g, 'rgba(40,36,30,.6)', 0.5, [[x, b], [x, f]]);
    for (let i = 0; i < (x1 - x0) / 80; i++) oval(g, 'rgba(255,255,255,.05)', x0 + r() * (x1 - x0), (r() - 0.5) * 8, 14 + r() * 20, 2.4);
    for (let i = 0; i < (x1 - x0) / 60; i++) oval(g, 'rgba(70,46,20,.28)', x0 + r() * (x1 - x0), (r() - 0.5) * 12, 4 + r() * 9, 1.4);
  } else if (kind === 'concrete') {
    // Cold store: poured slabs in bays with saw-cut joints, frost thick at the wall's foot and in the corners, a wet trail down the middle.
    g.fillStyle = vgrad(g, b, f, [[0, '#7e8a94'], [0.5, '#66707a'], [1, '#78828a']]);
    g.fillRect(x0, b, x1 - x0, d);
    for (let x = x0 + 40 + r() * 40; x < x1; x += 90 + r() * 30) {
      line(g, 'rgba(20,26,32,.6)', 0.7, [[x, b], [x - 1.5, f]]);
      g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.05)';
      g.fillRect(x + 1, b, 88, d);
    }
    line(g, 'rgba(20,26,32,.5)', 0.6, [[x0, b + d * 0.5], [x1, b + d * 0.5]]);
    g.fillStyle = vgrad(g, b, b + 7, [[0, 'rgba(226,238,248,.55)'], [1, 'rgba(226,238,248,0)']]);
    g.fillRect(x0, b, x1 - x0, 7);
    for (let i = 0; i < (x1 - x0) / 40; i++) oval(g, 'rgba(226,238,248,.22)', x0 + r() * (x1 - x0), b + 2 + r() * d * 0.6, 6 + r() * 16, 1.2 + r());
    for (let x = x0 + r() * 30; x < x1; x += 26 + r() * 40) oval(g, 'rgba(30,40,50,.18)', x, (r() - 0.5) * 3, 8 + r() * 12, 1.6);
  } else if (kind === 'stone') {
    // The laundry's wet stone: big slabs in two courses falling to a drain channel along the middle, puddles with the window's moon in them.
    g.fillStyle = vgrad(g, b, f, [[0, '#4c4c48'], [0.5, '#62605a'], [1, '#76736a']]);
    g.fillRect(x0, b, x1 - x0, d);
    for (const [ya, yb] of [[b, -1.5], [1.5, f]]) {
      for (let x = x0 - r() * 30; x < x1; ) {
        const w = 40 + r() * 46;
        g.fillStyle = r() < 0.4 ? 'rgba(0,0,0,.14)' : r() < 0.7 ? 'rgba(255,250,236,.06)' : 'rgba(90,110,120,.1)';
        g.fillRect(Math.max(x, x0), ya, w, yb - ya);
        if (x > x0) line(g, 'rgba(0,0,0,.45)', 0.6, [[x, ya], [x - 0.8, yb]]);
        g.fillStyle = 'rgba(255,248,230,.14)';
        g.fillRect(Math.max(x, x0), yb - 0.8, w, 0.5);
        x += w;
      }
    }
    // The channel: a dark slot with a lit far lip, iron grates every so often.
    g.fillStyle = '#1a1c1e';
    g.fillRect(x0, -1.5, x1 - x0, 3);
    g.fillStyle = 'rgba(200,214,230,.22)';
    g.fillRect(x0, -1.5, x1 - x0, 0.5);
    for (let x = x0 + 60; x < x1; x += 160) {
      ink(g, '#2e3034', () => g.rect(x, -2.2, 18, 4.4), 0.4);
      for (let k = 2; k < 18; k += 3) line(g, '#121314', 0.6, [[x + k, -1.8], [x + k, 1.8]]);
    }
    for (let i = 0; i < (x1 - x0) / 70; i++) {
      const px = x0 + r() * (x1 - x0);
      const py = (r() < 0.5 ? -1 : 1) * (4 + r() * 4);
      oval(g, 'rgba(14,18,24,.4)', px, py, 8 + r() * 14, 1.8);
      line(g, 'rgba(190,206,230,.3)', 0.5, [[px - 4, py - 0.4], [px + 4, py - 0.4]]);
    }
  } else if (kind === 'iron') {
    // Boiler room: riveted chequer plate in sheets; soot, scale and rust blooms; a lit near lip on each sheet.
    g.fillStyle = vgrad(g, b, f, [[0, '#34343a'], [0.5, '#46464e'], [1, '#55555e']]);
    g.fillRect(x0, b, x1 - x0, d);
    for (let x = x0 - (((x0 % 44) + 44) % 44); x < x1; x += 44) {
      for (const [ya, yb] of [[b, b + d / 2], [b + d / 2, f]]) {
        for (let y = ya + 1.6, k = 0; y < yb - 1; y += 2.2, k++) {
          for (let xx = x + 3 + (k & 1) * 3; xx < x + 41; xx += 6) {
            g.fillStyle = 'rgba(0,0,0,.4)';
            g.fillRect(xx, y, 2.2, 0.6);
            g.fillStyle = 'rgba(255,255,255,.08)';
            g.fillRect(xx, y - 0.4, 2.2, 0.4);
          }
        }
        line(g, 'rgba(0,0,0,.65)', 0.7, [[x, ya], [x, yb]]);
        line(g, 'rgba(0,0,0,.5)', 0.5, [[x, ya], [x + 44, ya]]);
        for (const xx of [x + 3, x + 41]) for (const yy of [ya + 1, yb - 1]) oval(g, '#6a6a72', xx, yy, 0.8, 0.5);
      }
    }
    for (let i = 0; i < (x1 - x0) / 50; i++) oval(g, r() < 0.5 ? 'rgba(150,70,30,.16)' : 'rgba(0,0,0,.25)', x0 + r() * (x1 - x0), b + r() * d, 8 + r() * 18, 2 + r() * 2);
  } else if (kind === 'dust') {
    // Coal store: old boards under a skin of coal dust, swept clear in a path down the middle, lumps kicked to the sides.
    boardTop(g, r, x0, x1, 0, ['#141215', '#221f22', '#2e2a2c']);
    g.fillStyle = 'rgba(10,10,12,.5)';
    g.fillRect(x0, b, x1 - x0, d * 0.32);
    g.fillRect(x0, f - d * 0.22, x1 - x0, d * 0.22);
    for (let i = 0; i < (x1 - x0) / 3; i++) {
      const y = r() < 0.5 ? b + r() * d * 0.35 : f - r() * d * 0.25;
      g.fillStyle = r() < 0.12 ? 'rgba(190,200,220,.35)' : '#0c0c0e';
      g.fillRect(x0 + r() * (x1 - x0), y, 1 + r() * 1.6, 0.8 + r() * 0.8);
    }
  }
  if (kind === 'herring' || kind === 'flags') return;
  // The wall's foot in shadow; the near edge the brightest line.
  g.fillStyle = vgrad(g, b, b + 5, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, b, x1 - x0, 5);
  g.fillStyle = 'rgba(244,228,196,.72)';
  g.fillRect(x0, f - 1.1, x1 - x0, 1.1);
}
// The cut under a floor's near edge (TF down): the slab's thickness in its own stuff (a stone kerb, a timber fascia over joist ends,
// steel), then the dark of the cellar under it.
const CUT = 12;
function floorFront(g, r, x0, x1, kind) {
  const f = TF;
  if (kind === 'flags' || kind === 'stone' || kind === 'concrete' || kind === 'checker') return kerb(g, r, x0, x1, 0, CUT, BOT);
  if (kind === 'snow') {
    // The yard's snow: its crust over the cobbles' edge, a lobed cornice.
    g.fillStyle = vgrad(g, f, f + CUT, [[0, '#8a98b4'], [0.4, '#3a4660'], [1, '#141a28']]);
    g.fillRect(x0, f, x1 - x0, CUT);
    g.fillStyle = '#c8d4ea';
    for (let x = x0; x < x1; x += 9 + r() * 8) oval(g, '#c8d4ea', x, f + 0.6, 6 + r() * 4, 1.6 + r() * 1.4);
    g.fillStyle = 'rgba(240,246,255,.8)';
    g.fillRect(x0, f - 0.8, x1 - x0, 1);
  } else if (kind === 'iron') {
    g.fillStyle = vgrad(g, f, f + CUT, [[0, '#3a3a42'], [0.3, '#24242a'], [1, '#101014']]);
    g.fillRect(x0, f, x1 - x0, CUT);
    for (let x = x0 + 6; x < x1; x += 14) oval(g, '#56565e', x, f + 3, 0.9, 0.9);
    g.fillStyle = 'rgba(255,255,255,.14)';
    g.fillRect(x0, f + 0.3, x1 - x0, 0.7);
  } else {
    // Timber: the edge board (fascia) with its grain, joist ends under it.
    const tone = { boards: '#3a2614', herring: '#3a2412', parquet: '#2a160c', dust: '#1c1a1c' }[kind] ?? '#3a2614';
    g.fillStyle = tone;
    g.fillRect(x0, f, x1 - x0, 5);
    g.fillStyle = 'rgba(255,220,170,.12)';
    g.fillRect(x0, f + 0.3, x1 - x0, 0.7);
    for (let x = x0 + r() * 40; x < x1; x += 40 + r() * 70) line(g, 'rgba(0,0,0,.5)', 0.5, [[x, f], [x, f + 5]]);
    g.fillStyle = '#0e0a08';
    g.fillRect(x0, f + 5, x1 - x0, CUT - 5);
    for (let x = x0 + 8; x < x1; x += 24) {
      g.fillStyle = 'rgba(80,56,36,.6)';
      g.fillRect(x, f + 5, 6, 5);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x, f + 9.4, 6, 0.6);
    }
  }
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(x0, f + CUT, x1 - x0, 1.6);
  g.fillStyle = vgrad(g, f + CUT, BOT, [[0, '#0a0706'], [1, '#000']]);
  g.fillRect(x0, f + CUT + 1.6, x1 - x0, BOT);
}
// A stencil in paint.
function stencil(g, x, y, text, s, c) {
  g.save();
  g.font = FONT(s, 900);
  g.textAlign = 'center';
  g.fillStyle = c;
  g.fillText(text, x, y);
  g.restore();
}
// A pipe along the wall from a to b at y (or down from y0 to y1 at x), with brackets and joints.
function pipeH(g, x0, x1, y, w = 4, c = '#3a3a40') {
  ink(g, c, () => g.rect(x0, y - w / 2, x1 - x0, w), 0.8);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x0, y - w / 2 + 0.6, x1 - x0, 0.7);
  for (let x = x0 + 30; x < x1; x += 70) ink(g, '#2a2a2e', () => g.rect(x - 2, y - w / 2 - 1.5, 4, w + 3), 0.5);
}
function pipeV(g, x, y0, y1, w = 4, c = '#3a3a40') {
  ink(g, c, () => g.rect(x - w / 2, y0, w, y1 - y0), 0.8);
  g.fillStyle = 'rgba(255,255,255,.12)';
  g.fillRect(x - w / 2 + 0.6, y0, 0.7, y1 - y0);
}
function web(g, x, y, d) {
  g.strokeStyle = 'rgba(210,210,200,.22)';
  g.lineWidth = 0.4;
  for (let k = 0; k < 5; k++) {
    const a = (k / 4) * (Math.PI / 2);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + d * Math.cos(a) * 24, y + Math.sin(a) * 24);
    g.stroke();
  }
  for (let ring = 8; ring <= 22; ring += 7) {
    g.beginPath();
    for (let k = 0; k <= 4; k++) {
      const a = (k / 4) * (Math.PI / 2);
      const px = x + d * Math.cos(a) * ring;
      const py = y + Math.sin(a) * ring;
      if (k) g.quadraticCurveTo(x + d * Math.cos(a - 0.2) * ring * 0.85, y + Math.sin(a - 0.2) * ring * 0.85, px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
  }
}
// A framed picture: a frame (gilt or black), a sepia or painted face, a glint.
function frame(g, x, y, w, h, kind, gilt = true) {
  ink(g, gilt ? '#7a5a22' : '#1a1410', () => g.rect(x - 3, y - 3, w + 6, h + 6), 0.9);
  const sky = { sepia: ['#6a5a44', '#3a3024'], land: ['#2a3a44', '#6a6448'], sea: ['#1c2c3c', '#3c5a66'], face: ['#24180f', '#3c2a1a'], poster: ['#d8cca8', '#b8a880'] }[kind];
  g.fillStyle = vgrad(g, y, y + h, [[0, sky[0]], [1, sky[1]]]);
  g.fillRect(x, y, w, h);
  if (kind === 'sepia') {
    oval(g, 'rgba(30,20,12,.7)', x + w / 2, y + h * 0.45, w * 0.18, h * 0.2);
    g.fillStyle = 'rgba(30,20,12,.7)';
    g.beginPath();
    g.ellipse(x + w / 2, y + h, w * 0.36, h * 0.34, 0, Math.PI, 0);
    g.fill();
  } else if (kind === 'land') {
    g.fillStyle = '#2c3a22';
    g.beginPath();
    g.moveTo(x, y + h * 0.7);
    g.quadraticCurveTo(x + w * 0.3, y + h * 0.5, x + w * 0.6, y + h * 0.64);
    g.quadraticCurveTo(x + w * 0.8, y + h * 0.74, x + w, y + h * 0.58);
    g.lineTo(x + w, y + h);
    g.lineTo(x, y + h);
    g.fill();
  } else if (kind === 'sea') {
    for (let k = 0; k < 4; k++) line(g, 'rgba(200,220,220,.25)', 0.6, [[x + w * 0.1, y + h * (0.62 + k * 0.08)], [x + w * 0.9, y + h * (0.6 + k * 0.08)]]);
    g.fillStyle = '#d8ccb0';
    g.beginPath();
    g.moveTo(x + w * 0.45, y + h * 0.6);
    g.lineTo(x + w * 0.52, y + h * 0.22);
    g.lineTo(x + w * 0.62, y + h * 0.58);
    g.fill();
  } else if (kind === 'face') {
    g.fillStyle = '#100c08';
    g.beginPath();
    g.ellipse(x + w / 2, y + h * 1.02, w * 0.42, h * 0.4, 0, Math.PI, 0);
    g.fill();
    oval(g, '#c8a888', x + w / 2, y + h * 0.42, w * 0.2, h * 0.2);
  } else if (kind === 'poster') {
    // A fight bill: two red bands, a black panel, lines of print.
    g.fillStyle = '#9a2a20';
    g.fillRect(x + 2, y + 3, w - 4, h * 0.14);
    g.fillRect(x + 2, y + h * 0.82, w - 4, h * 0.1);
    g.fillStyle = '#1a1410';
    g.fillRect(x + w * 0.2, y + h * 0.28, w * 0.6, h * 0.3);
    for (let k = 0; k < 4; k++) g.fillRect(x + w * 0.15, y + h * (0.64 + k * 0.04), w * (0.7 - (k % 2) * 0.2), 0.8);
    stencil(g, x + w / 2, y + h * 0.13, 'FRIDAY', w * 0.16, '#f2e6c8');
  }
  g.fillStyle = 'rgba(60,40,10,.2)';
  g.fillRect(x, y, w, h);
  line(g, 'rgba(255,255,255,.18)', 0.7, [[x + w * 0.7, y + 2], [x + w - 2, y + h * 0.35]]);
}
function shelfBoard(g, x0, x1, y, wood = '#5a3a20') {
  ink(g, wood, () => g.rect(x0, y, x1 - x0, 3.2), 0.7);
  g.fillStyle = 'rgba(255,226,180,.18)';
  g.fillRect(x0, y, x1 - x0, 0.7);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x0, y + 3.2, x1 - x0, 3);
}
// A jar of preserves: glass, the fruit's colour, a cloth top tied with string, a paper label.
function jar(g, r, x, y, h) {
  const fill = ['#a83a24', '#c86a2a', '#6a8a2a', '#8a2a48', '#c8a03a', '#3a5a22'][Math.floor(r() * 6)];
  const w = h * 0.62;
  g.fillStyle = 'rgba(200,220,210,.25)';
  g.beginPath();
  g.roundRect(x - w / 2, y - h, w, h, 1.6);
  g.fill();
  g.fillStyle = fill;
  g.fillRect(x - w / 2 + 0.7, y - h * 0.82, w - 1.4, h * 0.8);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(x - w / 2 + 1, y - h + 2, 0.8, h - 3);
  g.fillStyle = '#e8dcc0';
  g.fillRect(x - w / 2 - 0.5, y - h - 1.6, w + 1, 2.2);
  g.fillStyle = '#efe6d0';
  g.fillRect(x - w * 0.3, y - h * 0.5, w * 0.6, h * 0.24);
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.roundRect(x - w / 2, y - h, w, h, 1.6);
  g.stroke();
}
function bottle(g, x, y, h, c = '#1c4a2a') {
  ink(g, c, () => g.roundRect(x - h * 0.16, y - h * 0.68, h * 0.32, h * 0.68, 1), 0.5);
  ink(g, c, () => g.rect(x - h * 0.06, y - h, h * 0.12, h * 0.34), 0.4);
  g.fillStyle = 'rgba(255,255,255,.3)';
  g.fillRect(x - h * 0.1, y - h * 0.62, 0.6, h * 0.5);
}
// A sack, tied at the neck, a stencil on it.
function sack(g, x, y, w, h, word, tone = '#b8a888') {
  ink(g, tone, () => {
    g.moveTo(x - w / 2, y);
    g.quadraticCurveTo(x - w / 2 - 3, y - h * 0.6, x - w * 0.3, y - h);
    g.quadraticCurveTo(x, y - h - 4, x + w * 0.3, y - h);
    g.quadraticCurveTo(x + w / 2 + 3, y - h * 0.6, x + w / 2, y);
    g.closePath();
  }, 0.9);
  g.fillStyle = vgrad(g, y - h, y, [[0, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,.3)']]);
  g.fill();
  for (let k = 0; k < 3; k++) line(g, 'rgba(0,0,0,.18)', 0.5, [[x - w * 0.3 + k * w * 0.25, y - h * 0.8], [x - w * 0.25 + k * w * 0.22, y - 2]]);
  if (word) stencil(g, x, y - h * 0.4, word, Math.min(6, w * 0.22), 'rgba(90,40,30,.75)');
}

// ---------- The rooms ----------
// The vault over the tunnel: an arch from pier to pier, its ring of voussoirs, the rock-dark soffit.
function vault(g, r, a, b, base) {
  const spring = -170;
  const ry = 52;
  // The soffit above the arch (the band less the arch's opening): brick in shadow.
  g.save();
  g.beginPath();
  g.rect(a, BM.CEIL - 60, b - a, spring - BM.CEIL + 60);
  g.ellipse((a + b) / 2, spring, (b - a) / 2, ry, 0, 0, TAU);
  g.clip('evenodd');
  bricks(g, r, a, BM.CEIL - 60, b, spring, base, { lo: 0.4, spread: 0.2 });
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(a, BM.CEIL - 60, b - a, spring - BM.CEIL + 60);
  g.restore();
  // The arch's opening: the wall behind under it (drawn already); the ring.
  g.strokeStyle = '#5c5044';
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse((a + b) / 2, spring, (b - a) / 2 - 2, ry - 2, 0, Math.PI, 0);
  g.stroke();
  for (let k = 1; k < 24; k++) {
    const t = Math.PI + (k / 24) * Math.PI;
    const cx = (a + b) / 2;
    const ix = cx + Math.cos(t) * ((b - a) / 2 - 4.5);
    const iy = spring + Math.sin(t) * (ry - 4.5);
    const ox = cx + Math.cos(t) * ((b - a) / 2 + 0.5);
    const oy = spring + Math.sin(t) * (ry + 0.5);
    line(g, 'rgba(0,0,0,.45)', 0.6, [[ix, iy], [ox, oy]]);
  }
  g.strokeStyle = 'rgba(255,226,180,.12)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.ellipse((a + b) / 2, spring, (b - a) / 2 - 4.5, ry - 4.5, 0, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
}
// A wine rack in a bay: an oak frame with shelves of bottle ends. empty: [x, y] cells left dark (the bottles he takes are live).
function wineRack(g, r, x0, x1, y0, y1, empty = []) {
  ink(g, '#3a2414', () => g.rect(x0, y0, x1 - x0, y1 - y0), 1.2);
  g.fillStyle = '#0c0806';
  g.fillRect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6);
  for (let y = y0 + 8; y < y1 - 3; y += 9) {
    for (let x = x0 + 7, i = 0; x < x1 - 4; x += 8.5, i++) {
      const bx = x + ((y / 9) & 1) * 2;
      if (empty.some(([ex, ey]) => Math.abs(ex - bx) < 4.3 && Math.abs(ey - y) < 4)) continue;
      if (r() < 0.07) continue;
      const green = r() < 0.65;
      oval(g, green ? '#16301a' : '#3a1210', bx, y, 3.4, 3.4);
      oval(g, green ? '#0a160c' : '#1a0806', bx, y, 1.8, 1.8);
      oval(g, green ? 'rgba(170,220,150,.45)' : 'rgba(230,150,120,.4)', bx - 1.2, y - 1.3, 0.9, 0.7);
      if (r() < 0.12) g.fillStyle = 'rgba(200,200,190,.15)', g.fillRect(bx - 3, y - 4, 6, 1.2);
    }
    shelfBoard(g, x0 + 3, x1 - 3, y + 4.2, '#3e2614');
  }
  for (const x of [x0 + (x1 - x0) / 3, x0 + ((x1 - x0) * 2) / 3]) ink(g, '#3a2414', () => g.rect(x - 1.5, y0, 3, y1 - y0), 0.6);
  ink(g, '#4a2e18', () => g.rect(x0 - 2, y0 - 5, x1 - x0 + 4, 6), 1);
  g.fillStyle = 'rgba(255,214,150,.22)';
  g.fillRect(x0 - 2, y0 - 5, x1 - x0 + 4, 1);
  // Chalk on the frame: the year and the bin.
  stencil(g, (x0 + x1) / 2, y0 - 9, r() < 0.5 ? 'BIN 12' : 'BIN 7', 5, 'rgba(236,232,220,.4)');
}
function tunnel(g, r, a, b) {
  bricks(g, r, a, BM.CEIL - 60, b, BM.BACK, [128, 74, 54]);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.55, 0.04);
  const piers = [a, 160, 460, b];
  for (let i = 0; i + 1 < piers.length; i++) vault(g, r, piers[i] + 10, piers[i + 1] - 10, [110, 64, 46]);
  for (const x of [160, 460]) {
    bricks(g, r, x - 12, -176, x + 12, BM.BACK, [138, 82, 60], { cw: 12 });
    g.fillStyle = hgrad(g, x - 12, x + 12, [[0, 'rgba(0,0,0,.5)'], [0.35, 'rgba(255,220,180,.05)'], [1, 'rgba(0,0,0,.6)']]);
    g.fillRect(x - 12, -176, 24, 176 + BM.BACK);
    ink(g, '#6a5e50', () => g.rect(x - 15, -180, 30, 7), 0.8);
  }
  pipeH(g, a, b, -206, 5, '#3c3a38');
  wineRack(g, r, 182, 442, -152, -26, [GRABS[0]]);
  wineRack(g, r, 482, 742, -152, -26, [GRABS[1]]);
  // The first bay: casks lying three and two, chalk on the heads.
  for (let j = 0; j < 3; j++) cask(g, r, 22 + j * 40, BM.BACK - 18, 18, j === 1 ? '41' : null, j === 2);
  for (let j = 0; j < 2; j++) cask(g, r, 42 + j * 40, BM.BACK - 52, 18, j ? '44' : null);
  stencil(g, 310, -180, 'B4', 11, 'rgba(232,214,160,.3)');
  stencil(g, 612, -180, 'NO LIGHTS', 7, 'rgba(232,214,160,.25)');
  web(g, 172, -170, 1);
  web(g, 448, -170, -1);
  floor(g, r, a, b, 'flags');
  // His smugglers' door at the end wall, kicked in: the frame, the leaf hanging off its top hinge, splinters.
  ink(g, '#1a120c', () => g.rect(a, BM.CEIL - 60, 18, -BM.CEIL + 60 + BM.BACK), 1);
  g.save();
  g.translate(a + 16, -128);
  g.rotate(0.32);
  ink(g, '#3a2414', () => g.rect(0, 0, 10, 118), 1.1);
  for (const y of [14, 92]) ink(g, '#1c1c20', () => g.rect(-1, y, 12, 4), 0.5);
  g.restore();
  for (let k = 0; k < 6; k++) line(g, '#4a3420', 1.2, [[a + 24 + k * 7, -2], [a + 30 + k * 7, -4 - (k % 3)]]);
}
function pantry(g, r, a, b) {
  bricks(g, r, a, BM.CEIL - 60, b, BM.BACK, [176, 166, 146], { lo: 0.86, spread: 0.18 });
  // The limewash over it, flaked off in patches.
  g.fillStyle = 'rgba(214,208,190,.62)';
  g.fillRect(a, BM.CEIL, b - a, BM.BACK - BM.CEIL);
  for (let i = 0; i < (b - a) / 70; i++) {
    const x = a + r() * (b - a);
    const y = BM.CEIL + 20 + r() * 160;
    g.save();
    g.beginPath();
    // A patch where the wash has flaked: ragged, a few bricks wide.
    g.moveTo(x - 6 - r() * 6, y);
    for (let k = 1; k <= 7; k++) {
      const t = (k / 8) * TAU;
      g.lineTo(x + Math.cos(t) * (6 + r() * 8), y + Math.sin(t) * (3 + r() * 5));
    }
    g.closePath();
    g.clip();
    bricks(g, r, x - 30, y - 20, x + 30, y + 20, [150, 96, 70], { lo: 0.8, spread: 0.2 });
    g.restore();
  }
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.45, 0.02);
  glow(g, '70,80,40', a + 120, BM.BACK - 8, 140, 0.35, 30);
  // The joists, and what hangs from them: onions, garlic, hams, a string of sausages.
  g.fillStyle = '#2a1a10';
  g.fillRect(a, BM.CEIL - 60, b - a, 64);
  for (let x = a + 20; x < b; x += 62) {
    ink(g, '#4a3020', () => g.rect(x, BM.CEIL - 4, 14, 16), 0.8);
    g.fillStyle = 'rgba(255,220,170,.12)';
    g.fillRect(x, BM.CEIL + 10, 14, 1);
  }
  const hang = [[848, 'onion'], [910, 'ham'], [1030, 'garlic'], [1160, 'sausage'], [1210, 'ham'], [1420, 'onion']];
  for (const [x, k] of hang) {
    line(g, '#8a7450', 0.8, [[x, BM.CEIL + 10], [x, BM.CEIL + 30]]);
    if (k === 'onion' || k === 'garlic') {
      for (let j = 0; j < 7; j++) {
        const yy = BM.CEIL + 34 + j * 7;
        oval(g, k === 'onion' ? '#a8642a' : '#e8e0c8', x + (j % 2 ? 2.5 : -2.5), yy, 3.6, 3.2);
        oval(g, 'rgba(255,255,255,.2)', x + (j % 2 ? 1.5 : -3.5), yy - 1, 1, 1);
      }
      line(g, '#6a5a30', 1, [[x, BM.CEIL + 80], [x + 1, BM.CEIL + 88]]);
    } else if (k === 'ham') {
      ink(g, '#7a3a24', () => {
        g.moveTo(x - 2, BM.CEIL + 30);
        g.quadraticCurveTo(x - 11, BM.CEIL + 54, x - 6, BM.CEIL + 72);
        g.quadraticCurveTo(x + 2, BM.CEIL + 80, x + 8, BM.CEIL + 68);
        g.quadraticCurveTo(x + 9, BM.CEIL + 48, x + 2, BM.CEIL + 30);
        g.closePath();
      }, 0.9);
      g.fillStyle = 'rgba(255,220,180,.2)';
      g.fillRect(x - 4, BM.CEIL + 42, 2, 20);
      for (let k2 = 0; k2 < 4; k2++) line(g, '#d8c8a0', 0.6, [[x - 7, BM.CEIL + 44 + k2 * 7], [x + 7, BM.CEIL + 46 + k2 * 7]]);
    } else {
      for (let j = 0; j < 5; j++) {
        const yy = BM.CEIL + 32 + j * 9;
        ink(g, '#6a2a1a', () => g.roundRect(x - 2.5, yy, 5, 8, 2.5), 0.6);
      }
    }
  }
  // Shelves of preserves along the back wall.
  for (const [x0, x1] of [[786, 1010], [1124, 1236]]) {
    for (const x of [x0, x1 - 4]) ink(g, '#4a3020', () => g.rect(x, -196, 4, 196 + BM.BACK), 0.7);
    for (const y of [-58, -104, -150, -194]) {
      shelfBoard(g, x0, x1, y);
      for (let x = x0 + 8; x < x1 - 8; x += 8 + r() * 4) {
        const q = r();
        if (q < 0.55) jar(g, r, x, y, 10 + r() * 6);
        else if (q < 0.7) ink(g, '#6a6a70', () => g.rect(x - 3, y - 9, 7, 9), 0.5);
        else if (q < 0.8) ink(g, '#8a6a40', () => g.ellipse(x, y - 5, 6, 5, 0, Math.PI, 0), 0.6);
        else if (q < 0.9) bottle(g, x, y, 16, '#3a2a10');
        else ink(g, '#c8a060', () => g.roundRect(x - 6, y - 7, 12, 7, 3), 0.6);
      }
    }
  }
  // On the floor: a crock of pickles, a bread bin, a scale, a mousetrap.
  ink(g, '#8a7a5a', () => g.roundRect(1104, BM.BACK - 22, 18, 22, 3), 0.8);
  ink(g, '#3a3a30', () => g.rect(1104, BM.BACK - 24, 18, 3), 0.5);
  ink(g, '#2a3a2a', () => g.roundRect(1244, BM.BACK - 26, 28, 20, 2), 0.8);
  ink(g, BRASS, () => g.rect(796, BM.BACK - 6, 12, 4), 0.5);
  stencil(g, 1180, -214, 'DRY GOODS', 7, 'rgba(60,40,30,.5)');
  floor(g, r, a, b, 'boards');
}
function kitchen(g, r, a, b) {
  // Plaster above, tile below with a dark green band, a frieze line. Everything at a man's height (the range at his waist).
  plaster(g, r, a, BM.CEIL - 60, b, -96, [148, 160, 132], 0);
  grime(g, r, a, b, BM.CEIL - 60, -96, 0.5, 0.05);
  g.fillStyle = '#a8a496';
  g.fillRect(a, -96, b - a, BM.BACK + 96);
  for (let y = -96, row = 0; y < BM.BACK; y += 6, row++) {
    for (let x = a - (row % 2) * 6; x < b; x += 12) {
      g.fillStyle = `rgb(${210 + Math.floor(r() * 14)},${206 + Math.floor(r() * 12)},${192 + Math.floor(r() * 10)})`;
      g.fillRect(x + 0.5, y + 0.5, 11, 5);
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fillRect(x + 1.5, y + 1, 4, 0.7);
    }
  }
  g.fillStyle = '#1e4a32';
  g.fillRect(a, -102, b - a, 6);
  g.fillStyle = 'rgba(255,255,255,.25)';
  g.fillRect(a, -102, b - a, 1);
  grime(g, r, a, b, -96, BM.BACK, 0.25, 0.02);
  // Grease behind the range.
  glow(g, '40,30,20', 1790, -70, 130, 0.5, 50);
  // The hood and its flue.
  ink(g, '#2a2a2c', () => {
    g.moveTo(1692, -100);
    g.lineTo(1712, -130);
    g.lineTo(1868, -130);
    g.lineTo(1888, -100);
    g.closePath();
  }, 1.2);
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.fillRect(1712, -129, 156, 2);
  ink(g, '#1e1e20', () => g.rect(1692, -100, 196, 4), 0.8);
  pipeV(g, 1790, BM.CEIL - 60, -130, 22, '#2a2a2c');
  for (const y of [-220, -190, -160]) ink(g, '#1a1a1c', () => g.rect(1777, y, 26, 4), 0.5);
  // The range at a man's waist: black iron, two ovens, the firebox's slit between, a brass rail.
  ink(g, '#1c1c1e', () => g.rect(1700, -50, 180, 50 + BM.BACK), 1.4);
  g.fillStyle = vgrad(g, -50, BM.BACK, [[0, 'rgba(255,255,255,.12)'], [0.25, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.3)']]);
  g.fillRect(1700, -50, 180, 50 + BM.BACK);
  ink(g, '#2a2a2e', () => g.rect(1694, -54, 192, 5), 1);
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(1694, -54, 192, 0.8);
  for (const [x, w] of [[1708, 60], [1812, 60]]) {
    ink(g, '#141416', () => g.roundRect(x, -44, w, 18, 2), 0.9);
    line(g, BRASS, 1.4, [[x + 8, -41], [x + w - 8, -41]]);
  }
  ink(g, '#141416', () => g.rect(1778, -44, 26, 14), 0.8);
  g.fillStyle = '#ff7a2a';
  for (let k = 0; k < 4; k++) g.fillRect(1782 + k * 5.5, -40, 2.6, 6);
  line(g, BRASS, 1.6, [[1696, -48], [1884, -48]]);
  // The stockpot and a pan on the hob, a kettle at the back (the steam is live).
  ink(g, '#8a8a90', () => g.roundRect(1776, -70, 32, 16, 3), 1.1);
  g.fillStyle = 'rgba(255,255,255,.28)';
  g.fillRect(1779, -68, 2.4, 12);
  ink(g, '#6a6a70', () => g.rect(1773, -72, 38, 3), 0.8);
  for (const x of [1770, 1810]) ink(g, '#6a6a70', () => g.rect(x, -66, 4, 4), 0.5);
  ink(g, '#2a2a2c', () => g.ellipse(1846, -56, 14, 3, 0, 0, TAU), 0.8);
  line(g, '#2a2a2c', 2, [[1860, -56], [1878, -60]]);
  ink(g, '#b87a3a', () => g.roundRect(1716, -66, 20, 12, [6, 6, 2, 2]), 0.8);
  line(g, '#b87a3a', 1.4, [[1736, -62], [1742, -66]]);
  // Shelf of plates and cups.
  shelfBoard(g, 1490, 1650, -132, '#e8e0c8');
  for (let x = 1498; x < 1600; x += 10) {
    for (let k = 0; k < 4; k++) ink(g, '#f0ece0', () => g.ellipse(x, -134 - k * 2.4, 4.6, 1.2, 0, 0, TAU), 0.4);
  }
  for (let x = 1610; x < 1648; x += 9) ink(g, '#f0ece0', () => g.roundRect(x - 3, -142, 6, 8, 1.5), 0.4);
  // The sink at his waist: a white basin on legs, a brass tap, a drying rack over it, a bucket. The pans' rail over it (pans live).
  ink(g, '#e0dcd0', () => g.rect(1944, -52, 92, 16), 1.1);
  g.fillStyle = 'rgba(0,0,0,.15)';
  g.fillRect(1944, -39, 92, 3);
  for (const x of [1950, 2028]) ink(g, '#2a2a2c', () => g.rect(x, -36, 4, 36 + BM.BACK), 0.6);
  line(g, BRASS, 2, [[1990, -52], [1990, -64], [1999, -64], [1999, -59]]);
  ink(g, '#2a2a2c', () => g.rect(1936, -96, 108, 3), 0.7);
  for (const x of [1940, 2040]) ink(g, '#2a2a2c', () => g.rect(x - 1.5, -98, 3, 8), 0.5);
  ink(g, '#6a6a70', () => g.roundRect(2044, BM.BACK - 16, 16, 16, 2), 0.7);
  // The ticket rail with orders, the knife strip, the chalkboard.
  line(g, '#8a8a90', 1.4, [[1500, -110], [1660, -110]]);
  for (let x = 1508; x < 1650; x += 14 + r() * 10) {
    g.fillStyle = '#efe6d0';
    g.fillRect(x, -109, 8, 12 + r() * 6);
    for (let k = 0; k < 3; k++) g.fillStyle = 'rgba(30,30,30,.5)', g.fillRect(x + 1.5, -105 + k * 3, 5, 0.6);
  }
  ink(g, '#1a1a1c', () => g.rect(2070, -92, 50, 4), 0.5);
  for (let k = 0; k < 5; k++) {
    const x = 2074 + k * 10;
    ink(g, '#c8c8cc', () => g.rect(x, -88, 2.4, 14 + (k % 2) * 4), 0.4);
    ink(g, '#3a2414', () => g.rect(x - 0.5, -96, 3.4, 8), 0.4);
  }
  ink(g, '#1a2420', () => g.rect(2180, -196, 70, 50), 1.2);
  g.strokeStyle = 'rgba(230,230,220,.55)';
  g.lineWidth = 0.6;
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.moveTo(2186, -186 + k * 9);
    for (let x = 2186; x < 2240; x += 4) g.lineTo(x, -186 + k * 9 + Math.sin(x * 0.7 + k) * 1.2);
    g.stroke();
  }
  stencil(g, 2215, -200, 'TONIGHT', 6, 'rgba(230,230,220,.7)');
  pipeH(g, a, b, -222, 6, '#3a3a40');
  floor(g, r, a, b, 'checker');
}
function cold(g, r, a, b) {
  // Boards painted off-white, frost thick toward the ceiling and the corners.
  g.fillStyle = '#bcc6cc';
  g.fillRect(a, BM.CEIL - 60, b - a, BM.BACK - BM.CEIL + 60);
  for (let x = a; x < b; x += 11) {
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,20,40'},${(0.03 + r() * 0.05).toFixed(3)})`;
    g.fillRect(x, BM.CEIL - 60, 11, BM.BACK - BM.CEIL + 60);
    line(g, 'rgba(20,40,60,.4)', 0.6, [[x, BM.CEIL - 60], [x, BM.BACK]]);
  }
  for (let i = 0; i < (b - a) * 0.8; i++) {
    const x = a + r() * (b - a);
    const y = BM.CEIL + Math.pow(r(), 2.2) * 200;
    g.fillStyle = `rgba(240,248,255,${(0.2 + r() * 0.5).toFixed(3)})`;
    g.fillRect(x, y, 1 + r() * 2, 1);
  }
  g.fillStyle = vgrad(g, BM.CEIL, BM.CEIL + 60, [[0, 'rgba(240,248,255,.6)'], [1, 'rgba(240,248,255,0)']]);
  g.fillRect(a, BM.CEIL, b - a, 60);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.25, 0.015);
  // The insulated door hung open against the wall, its latch and hinges.
  ink(g, '#9aa6ae', () => g.rect(a + 12, -150, 62, 150 + BM.BACK), 1.4);
  g.strokeStyle = 'rgba(0,0,0,.3)';
  g.strokeRect(a + 18, -144, 50, 138 + BM.BACK);
  ink(g, '#5a5a62', () => g.roundRect(a + 58, -82, 14, 8, 2), 0.7);
  for (const y of [-136, -40]) ink(g, '#4a4a52', () => g.rect(a + 10, y, 12, 8), 0.6);
  // The rail: a steel bar on hangers from the ceiling.
  ink(g, '#5a6066', () => g.rect(a + 30, -210, b - a - 50, 5), 0.9);
  g.fillStyle = 'rgba(255,255,255,.25)';
  g.fillRect(a + 30, -210, b - a - 50, 1);
  for (let x = a + 60; x < b - 20; x += 130) line(g, '#4a5056', 2, [[x, BM.CEIL], [x, -210]]);
  ink(g, '#4a5056', () => g.rect(a + 26, -214, 6, 12), 0.6);
  // Crates of fish on ice, milk churns, a thermometer reading low, the drain.
  for (const x of [2610, 2660]) {
    ink(g, '#6a5a44', () => g.rect(x, BM.BACK - 22, 46, 22), 0.9);
    for (let k = 0; k < 5; k++) ink(g, '#8a9aa6', () => g.ellipse(x + 6 + k * 9, BM.BACK - 24, 5, 2, 0.3, 0, TAU), 0.4);
    oval(g, 'rgba(230,240,250,.7)', x + 23, BM.BACK - 22, 22, 2.5);
    stencil(g, x + 23, BM.BACK - 8, 'ICE', 6, 'rgba(230,230,220,.5)');
  }
  for (const x of [2990, 3016]) {
    ink(g, '#9aa2a8', () => g.roundRect(x, BM.BACK - 40, 18, 40, [4, 4, 1, 1]), 0.9);
    ink(g, '#7a8288', () => g.rect(x + 4, BM.BACK - 46, 10, 6), 0.6);
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fillRect(x + 3, BM.BACK - 36, 1.5, 30);
  }
  ink(g, '#e8e8e0', () => g.ellipse(2760, -150, 9, 9, 0, 0, TAU), 0.8);
  line(g, '#2a6aaa', 1, [[2760, -150], [2754, -155]]);
  stencil(g, 2760, -134, '28°', 5, 'rgba(30,40,50,.7)');
  stencil(g, 2700, -218, 'KEEP SHUT', 7, 'rgba(40,60,80,.45)');
  floor(g, r, a, b, 'concrete');
  ink(g, '#1a1c1e', () => g.rect(2740, -14, 40, 6), 0.6);
  for (let x = 2744; x < 2778; x += 4) line(g, '#3a3c40', 1, [[x, -13], [x, -9]]);
}
function hall(g, r, a, b) {
  damask(g, r, a, BM.CEIL - 60, b, -66, [44, 70, 54], 'rgba(150,170,110,.22)');
  // Picture rail and cornice; the ceiling's plaster above.
  plaster(g, r, a, BM.CEIL - 60, b, -196, [120, 116, 100], 0);
  ink(g, '#d8d0b8', () => g.rect(a, -200, b - a, 5), 0.8);
  ink(g, '#4a3020', () => g.rect(a, -196, b - a, 3), 0.6);
  grime(g, r, a, b, BM.CEIL - 60, -66, 0.45, 0.01);
  wainscot(g, r, a, b, -66, [86, 54, 32]);
  // The doors in its wall: the washroom's (live), and two shut, panelled, numbered.
  for (const [x, n] of [[3470, '3'], [3690, '4']]) {
    ink(g, '#1a120c', () => g.rect(x - 4, -110, 52, 110 + BM.BACK), 1);
    ink(g, '#5a3a22', () => g.rect(x, -106, 44, 106 + BM.BACK), 1);
    for (const [y, h] of [[-100, 36], [-58, 30]]) {
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1;
      g.strokeRect(x + 6, y, 32, h);
      g.strokeStyle = 'rgba(255,220,170,.12)';
      g.strokeRect(x + 7.5, y + 1.5, 29, h - 3);
    }
    oval(g, BRASS, x + 37, -56, 2.2, 2.2);
    ink(g, BRASS, () => g.rect(x + 17, -118, 10, 6), 0.5);
    stencil(g, x + 22, -113.5, n, 5, '#1a120c');
    g.fillStyle = 'rgba(255,200,130,.4)';
    g.fillRect(x, BM.BACK - 1.5, 44, 1.5);
  }
  ink(g, '#1a120c', () => g.rect(WC[0] - 4, -110, WC[1] - WC[0] + 8, 110 + BM.BACK), 1);
  // Photographs in black frames, a little crooked; a hall table with the telephone.
  for (const [x, y, w, h] of [[3130, -180, 22, 28], [3210, -170, 18, 22], [3360, -176, 26, 20], [3580, -182, 20, 26], [3620, -170, 16, 20], [3780, -176, 22, 28]]) {
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.rotate((r() - 0.5) * 0.06);
    frame(g, -w / 2, -h / 2, w, h, 'sepia', false);
    g.restore();
  }
  ink(g, '#4a2e18', () => g.rect(3556, -44, 60, 5), 0.9);
  for (const x of [3560, 3608]) ink(g, '#3a2414', () => g.rect(x, -39, 4, 39 + BM.BACK), 0.6);
  ink(g, '#1a1a1c', () => g.roundRect(3570, -56, 18, 12, 2), 0.8);
  line(g, '#1a1a1c', 1.6, [[3572, -58], [3586, -58]]);
  ink(g, '#1a1a1c', () => g.ellipse(3579, -60, 9, 2.6, 0, 0, TAU), 0.6);
  // Sconce plates (the shades and bulbs are live).
  for (const [x, y, k] of LAMPS) if (k === 'sconce') ink(g, BRASS, () => g.roundRect(x - 4, y + 2, 8, 12, 3), 0.6);
  floor(g, r, a, b, 'herring');
}
function cards(g, r, a, b) {
  damask(g, r, a, BM.CEIL - 60, b, -78, [112, 34, 30], 'rgba(30,8,6,.35)');
  plaster(g, r, a, BM.CEIL - 60, b, -206, [50, 34, 28], 0);
  // A coffered ceiling, dark.
  for (let x = a + 10; x < b; x += 80) {
    ink(g, '#2a1810', () => g.rect(x, BM.CEIL - 4, 70, 14), 0.8);
    g.fillStyle = 'rgba(255,200,150,.05)';
    g.fillRect(x + 3, BM.CEIL + 7, 64, 1);
  }
  ink(g, '#3a2414', () => g.rect(a, -208, b - a, 5), 0.8);
  grime(g, r, a, b, BM.CEIL - 60, -78, 0.55, 0.02);
  wainscot(g, r, a, b, -78, [58, 30, 20]);
  frame(g, 3960, -190, 46, 64, 'poster', false);
  frame(g, 4398, -186, 40, 56, 'poster', false);
  frame(g, 4296, -182, 54, 36, 'land');
  // The coat rack with two fedoras and a coat.
  line(g, '#2a1a10', 2.4, [[3912, BM.BACK], [3912, -100]]);
  line(g, '#2a1a10', 1.6, [[3902, BM.BACK], [3912, BM.BACK - 8], [3922, BM.BACK]]);
  for (const [dx, y] of [[-8, -96], [8, -92]]) {
    ink(g, '#141416', () => g.ellipse(3912 + dx, y, 11, 3, 0, 0, TAU), 0.7);
    ink(g, '#141416', () => g.roundRect(3912 + dx - 7, y - 10, 14, 10, [5, 5, 1, 1]), 0.7);
    g.fillStyle = '#5a1a14';
    g.fillRect(3912 + dx - 7, y - 4, 14, 2);
  }
  ink(g, '#2a2620', () => {
    g.moveTo(3906, -86);
    g.lineTo(3896, -40);
    g.lineTo(3918, -36);
    g.lineTo(3916, -86);
    g.closePath();
  }, 0.9);
  // The bar cabinet: bottles, a decanter, glasses, a brass rail.
  ink(g, '#3a1c10', () => g.rect(4446, -116, 110, 116 + BM.BACK), 1.2);
  ink(g, '#2a140a', () => g.rect(4452, -110, 98, 56), 0.8);
  for (const y of [-84, -56]) shelfBoard(g, 4452, 4550, y, '#4a2a18');
  for (let x = 4460; x < 4546; x += 9) bottle(g, x, -84, 16 + r() * 8, ['#1c4a2a', '#5a2a10', '#c8a06a', '#2a2a30'][Math.floor(r() * 4)]);
  for (let x = 4462; x < 4520; x += 12) {
    g.fillStyle = 'rgba(220,235,245,.4)';
    g.fillRect(x - 2.5, -64, 5, 8);
  }
  ink(g, 'rgba(200,150,60,.8)', () => g.ellipse(4532, -63, 6, 7, 0, 0, TAU), 0.6);
  line(g, BRASS, 1.6, [[4446, -44], [4556, -44]]);
  // The small safe in the corner, gold dial.
  ink(g, '#1a1a1e', () => g.roundRect(4570, -48, 38, 48 + BM.BACK, 2), 1.1);
  oval(g, GILT, 4589, -30, 4, 4);
  oval(g, '#1a1a1e', 4589, -30, 1.6, 1.6);
  // An ashtray stand.
  line(g, BRASS, 1.4, [[4040, BM.BACK], [4040, -44]]);
  ink(g, '#2a2a2c', () => g.ellipse(4040, -44, 7, 2, 0, 0, TAU), 0.6);
  floor(g, r, a, b, 'parquet');
  // The rug under the table.
  g.fillStyle = '#5a1a14';
  g.fillRect(4080, TB + 2, 250, TF - TB - 4);
  g.strokeStyle = GILT;
  g.lineWidth = 0.8;
  g.strokeRect(4084, TB + 4, 242, TF - TB - 8);
  for (let x = 4096; x < 4320; x += 16) oval(g, 'rgba(200,160,80,.4)', x, 0, 3, 2.4);
  g.fillStyle = vgrad(g, TB + 2, TF - 2, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(255,220,180,.05)']]);
  g.fillRect(4080, TB + 2, 250, TF - TB - 4);
}
function laundry(g, r, a, b) {
  plaster(g, r, a, BM.CEIL - 60, b, BM.BACK, [176, 172, 158], 0.8);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.35, 0.05);
  // The high window: an iron grate over frosted glass (the night's light keeps its own colour, basementLight).
  const [w0, w1, wt, wb] = WINDOW;
  ink(g, '#1a1c20', () => g.rect(w0 - 6, wt - 6, w1 - w0 + 12, wb - wt + 12), 1.2);
  g.fillStyle = vgrad(g, wt, wb, [[0, '#7a8aa8'], [1, '#4a5a78']]);
  g.fillRect(w0, wt, w1 - w0, wb - wt);
  for (let x = w0 + 8; x < w1; x += 10) line(g, '#141618', 2, [[x, wt], [x, wb]]);
  line(g, '#141618', 2, [[w0, (wt + wb) / 2], [w1, (wt + wb) / 2]]);
  ink(g, '#8a8676', () => g.rect(w0 - 8, wb + 4, w1 - w0 + 16, 4), 0.6);
  // Water stain down from the window.
  g.fillStyle = vgrad(g, wb, wb + 120, [[0, 'rgba(70,60,30,.35)'], [1, 'rgba(70,60,30,0)']]);
  g.fillRect(w0 + 20, wb, 30, 120);
  pipeH(g, a, b, -224, 5, '#4a4a50');
  pipeV(g, 4650, -224, BM.BACK, 4, '#4a4a50');
  // The coppers on one brick base, wooden lids, their fire holes.
  bricks(g, r, 4656, -48, 4768, BM.BACK, [140, 80, 58], { cw: 10, ch: 5 });
  for (const [x, w] of [[4660, 52], [4720, 44]]) {
    ink(g, '#b8743a', () => g.roundRect(x, -66, w, 20, [3, 3, 8, 8]), 1.1);
    g.fillStyle = 'rgba(255,220,170,.35)';
    g.fillRect(x + 4, -64, w - 8, 2);
    ink(g, '#6a4a2a', () => g.ellipse(x + w / 2, -67, w / 2, 3, 0, 0, TAU), 0.8);
    ink(g, '#1a0e08', () => g.roundRect(x + w / 2 - 6, -34, 12, 10, [5, 5, 0, 0]), 0.6);
  }
  // Washboards, the soap shelf, the ironing board (the man at it is live).
  for (const [x, t] of [[4778, -0.1], [4794, 0.06]]) {
    g.save();
    g.translate(x, BM.BACK);
    g.rotate(t);
    ink(g, '#8a6a44', () => g.rect(-7, -48, 14, 48), 0.8);
    ink(g, '#a8a8a8', () => g.rect(-5, -38, 10, 24), 0.5);
    for (let y = -36; y < -14; y += 2.4) line(g, 'rgba(0,0,0,.3)', 0.5, [[-5, y], [5, y]]);
    g.restore();
  }
  shelfBoard(g, 4840, 4940, -150, '#6a5034');
  for (let x = 4848; x < 4934; x += 13) {
    ink(g, ['#c8b090', '#a83a2a', '#e8e0c8'][Math.floor(r() * 3)], () => g.rect(x - 5, -162, 10, 12), 0.5);
  }
  stencil(g, 4890, -154, 'SOAP', 4, 'rgba(60,40,20,.7)');
  ink(g, '#d8d0c0', () => g.roundRect(4880, -42, 66, 5, 2.5), 0.9);
  line(g, '#3a3a40', 1.6, [[4892, BM.BACK], [4930, -38]]);
  line(g, '#3a3a40', 1.6, [[4930, BM.BACK], [4892, -38]]);
  for (let k = 0; k < 6; k++) {
    g.fillStyle = '#9cb07a';
    g.fillRect(4888 + k * 8, -45, 6, 3);
  }
  // The mangle: a cast-iron frame, two rollers, the big wheel.
  ink(g, '#1e2022', () => g.rect(5180, -84, 6, 84 + BM.BACK), 0.8);
  ink(g, '#1e2022', () => g.rect(5250, -84, 6, 84 + BM.BACK), 0.8);
  for (const y of [-74, -62]) ink(g, '#d8d0c0', () => g.roundRect(5184, y, 68, 10, 5), 0.8);
  g.strokeStyle = '#1e2022';
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(5270, -68, 18, 0, TAU);
  g.stroke();
  for (let k = 0; k < 6; k++) line(g, '#1e2022', 1.4, [[5270, -68], [5270 + Math.cos((k / 6) * TAU) * 18, -68 + Math.sin((k / 6) * TAU) * 18]]);
  oval(g, '#3a3a40', 5270, -68, 3, 3);
  line(g, '#1e2022', 1.4, [[5270 + 18, -68], [5294, -60]]);
  // Hooks for the lines (the lines, sheets and cash are live).
  for (const x of [a + 30, b - 30]) {
    ink(g, '#3a3a40', () => g.rect(x - 2, -214, 4, 8), 0.5);
    ink(g, '#3a3a40', () => g.rect(x - 2, -186, 4, 8), 0.5);
  }
  floor(g, r, a, b, 'stone');
  ink(g, '#1a1c1e', () => g.ellipse(5010, -10, 12, 3, 0, 0, TAU), 0.6);
}
function junk(g, r, a, b) {
  bricks(g, r, a, BM.CEIL - 60, b, BM.BACK, [118, 80, 60]);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.6, 0.03);
  ink(g, '#2a1a10', () => g.rect(a, BM.CEIL - 6, b - a, 10), 0.9);
  for (let x = a + 10; x < b; x += 40) ink(g, '#22140c', () => g.rect(x, BM.CEIL - 2, 10, 8), 0.5);
  // Rolled carpets in the corner.
  for (const [x, h, c] of [[a + 12, 110, '#6a2a20'], [a + 24, 96, '#2a3a4a'], [a + 34, 120, '#6a5a2a']]) {
    ink(g, c, () => g.roundRect(x, BM.BACK - h, 9, h, 4), 0.8);
    for (let y = BM.BACK - h + 8; y < BM.BACK - 4; y += 11) line(g, 'rgba(0,0,0,.3)', 0.6, [[x, y], [x + 9, y + 2]]);
  }
  // Paintings: hung, and leaning on each other.
  frame(g, 5478, -206, 54, 34, 'land');
  frame(g, 5558, -196, 30, 40, 'face');
  frame(g, 5680, -200, 42, 30, 'sea');
  for (const [x, w, h, k, t] of [[5672, 44, 46, 'sea', -0.16], [5686, 36, 38, 'land', -0.08], [5704, 26, 50, 'face', 0.05]]) {
    g.save();
    g.translate(x + w / 2, BM.BACK);
    g.rotate(t);
    frame(g, -w / 2, -h, w, h, k);
    g.restore();
  }
  // The piano under its dust sheet, its legs and pedals under the hem.
  const px = 5480;
  g.fillStyle = vgrad(g, -82, 0, [[0, '#9c968a'], [1, '#5a564c']]);
  g.beginPath();
  g.moveTo(px - 4, BM.BACK);
  g.lineTo(px, -60);
  g.quadraticCurveTo(px + 20, -82, px + 44, -78);
  g.quadraticCurveTo(px + 70, -80, px + 84, -64);
  g.lineTo(px + 88, BM.BACK);
  g.closePath();
  g.fill();
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 1.1;
  g.stroke();
  for (let k = 1; k < 6; k++) line(g, 'rgba(0,0,0,.18)', 0.8, [[px + k * 14, -70], [px + k * 14 + 3, BM.BACK]]);
  ink(g, BRASS, () => g.rect(px + 38, BM.BACK - 4, 8, 2), 0.4);
  // The dress form with a tape over its shoulders.
  const dx = 5750;
  ink(g, '#7a6a58', () => {
    g.moveTo(dx - 4, -96);
    g.quadraticCurveTo(dx - 18, -90, dx - 14, -72);
    g.quadraticCurveTo(dx - 10, -62, dx - 13, -52);
    g.lineTo(dx + 13, -52);
    g.quadraticCurveTo(dx + 10, -62, dx + 14, -72);
    g.quadraticCurveTo(dx + 18, -90, dx + 4, -96);
    g.closePath();
  }, 1);
  line(g, '#1a1410', 1.6, [[dx, -52], [dx, BM.BACK - 6]]);
  line(g, '#1a1410', 1.4, [[dx - 10, BM.BACK], [dx, BM.BACK - 6], [dx + 10, BM.BACK]]);
  line(g, '#c8b048', 1, [[dx - 10, -86], [dx - 6, -70]]);
  line(g, '#c8b048', 1, [[dx + 10, -86], [dx + 6, -66]]);
  // A bicycle hung high.
  for (const x of [5740, 5776]) {
    g.strokeStyle = '#1a1a1e';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x, -160, 13, 0, TAU);
    g.stroke();
  }
  line(g, '#5a1a14', 1.6, [[5740, -160], [5756, -174], [5772, -174], [5776, -160]]);
  line(g, '#5a1a14', 1.6, [[5756, -174], [5760, -160], [5740, -160]]);
  // Suitcases by where the clock stood; chairs on a table; the gramophone (its record turns live).
  for (const [x, y, w, h, c] of [[5830, BM.BACK, 34, 14, '#5a3a22'], [5834, BM.BACK - 14, 28, 12, '#2a3a44'], [5832, BM.BACK - 26, 24, 10, '#6a2a20']]) {
    ink(g, c, () => g.roundRect(x, y - h, w, h, 2), 0.8);
    ink(g, '#1a1410', () => g.rect(x + w / 2 - 4, y - h - 3, 8, 3), 0.5);
  }
  ink(g, '#3a2414', () => g.rect(5880, -40, 96, 5), 1);
  for (const x of [5884, 5968]) ink(g, '#3a2414', () => g.rect(x, -35, 4, 35 + BM.BACK), 0.6);
  for (const [x, y, f, flip] of [[5900, -40, 1, false], [5932, -40, -1, false], [5916, -76, 1, true]]) {
    g.save();
    g.translate(x, y);
    g.scale(f, flip ? -1 : 1);
    ink(g, '#3a2414', () => g.rect(-9, -16, 18, 3), 0.8);
    ink(g, '#3a2414', () => g.rect(6, -36, 3, 36), 0.7);
    ink(g, '#3a2414', () => g.rect(-9, -16, 2.6, 16), 0.6);
    ink(g, '#3a2414', () => g.rect(3, -16, 2.6, 16), 0.6);
    g.restore();
  }
  ink(g, '#2a1a10', () => g.rect(5944, -52, 22, 12), 0.8);
  ink(g, BRASS, () => {
    g.moveTo(5958, -52);
    g.quadraticCurveTo(5960, -68, 5972, -84);
    g.lineTo(5984, -76);
    g.quadraticCurveTo(5968, -70, 5962, -52);
    g.closePath();
  }, 0.8);
  // A tall mirror leaning, its silver gone in patches (the glint is live).
  ink(g, '#5a3a1a', () => g.rect(5994, -96, 30, 96 + BM.BACK), 1.2);
  g.fillStyle = vgrad(g, -92, BM.BACK, [[0, '#3a4248'], [1, '#1a1e20']]);
  g.fillRect(5998, -92, 22, 92 + BM.BACK - 4);
  for (let k = 0; k < 5; k++) oval(g, 'rgba(0,0,0,.4)', 6000 + r() * 18, -80 + r() * 60, 2 + r() * 3, 1.5 + r() * 2);
  // Crates stacked to the ceiling behind the pyramid; the standard lamp (its bulb is live).
  for (let x = 6030; x < 6214; ) {
    const w = 26 + Math.floor(r() * 3) * 6;
    let y = BM.BACK;
    for (let k = 0; k < 9; k++) {
      const h = 18 + r() * 10;
      const tone = 0.6 + r() * 0.3;
      ink(g, `rgb(${Math.round(110 * tone)},${Math.round(78 * tone)},${Math.round(46 * tone)})`, () => g.rect(x, y - h, w, h), 0.7);
      y -= h;
      if (y < BM.CEIL + 30) break;
    }
    x += w + 1;
  }
  line(g, BRASS, 1.4, [[6228, BM.BACK], [6228, -86]]);
  ink(g, BRASS, () => g.ellipse(6228, BM.BACK - 1, 8, 2, 0, 0, TAU), 0.5);
  ink(g, '#6a3a24', () => {
    g.moveTo(6218, -86);
    g.lineTo(6222, -100);
    g.lineTo(6234, -100);
    g.lineTo(6238, -86);
    g.closePath();
  }, 0.8);
  for (let x = 6218; x <= 6238; x += 2) line(g, GILT, 0.5, [[x, -86], [x, -82]]);
  for (const x of [a + 40, b - 50]) web(g, x, BM.CEIL + 6, x < (a + b) / 2 ? 1 : -1);
  floor(g, r, a, b, 'boards');
}
function boiler(g, r, a, b) {
  bricks(g, r, a, BM.CEIL - 60, b, BM.BACK, [104, 66, 50], { lo: 0.6 });
  // Soot: black from the top, thickest over the boiler.
  g.fillStyle = vgrad(g, BM.CEIL, -60, [[0, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, BM.CEIL - 60, b - a, 175 + 60);
  glow(g, '0,0,0', 6370, -150, 200, 0.7, 120);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.4, 0.05);
  // Lime streaks where the pipes have wept.
  for (const x of [6520, 6700, 6960]) {
    g.fillStyle = vgrad(g, -200, -40, [[0, 'rgba(220,220,200,.25)'], [1, 'rgba(220,220,200,0)']]);
    g.fillRect(x, -200, 3, 160);
  }
  // Lagged pipes along the ceiling (pale bandaged), bare pipes under them.
  ink(g, '#c8c0a8', () => g.rect(a, -226, b - a, 12), 0.9);
  for (let x = a; x < b; x += 9) line(g, 'rgba(0,0,0,.18)', 0.6, [[x, -226], [x + 4, -214]]);
  for (let x = a + 40; x < b; x += 90) ink(g, '#5a5a60', () => g.rect(x, -228, 4, 16), 0.5);
  pipeH(g, a, b, -204, 5, '#4a3a30');
  pipeH(g, 6480, b, -190, 4, '#5a4a3a');
  // The boiler: a riveted drum on a brick seat, the firebox doors (their glow is live), gauges, the stack.
  const [b0, b1] = BOILER;
  bricks(g, r, b0 - 6, -40, b1 + 6, BM.BACK, [130, 74, 54], { cw: 10, ch: 5 });
  ink(g, '#2a2a2e', () => g.roundRect(b0, -190, b1 - b0, 156, 28), 1.6);
  g.fillStyle = hgrad(g, b0, b1, [[0, 'rgba(0,0,0,.5)'], [0.3, 'rgba(255,230,200,.1)'], [0.45, 'rgba(255,230,200,.04)'], [1, 'rgba(0,0,0,.55)']]);
  g.fillRect(b0 + 2, -188, b1 - b0 - 4, 152);
  for (let y = -176; y < -40; y += 30) {
    line(g, 'rgba(0,0,0,.5)', 1.2, [[b0 + 4, y], [b1 - 4, y]]);
    for (let x = b0 + 10; x < b1 - 6; x += 7) oval(g, '#4a4a52', x, y + 3, 0.9, 0.9);
  }
  ink(g, '#1a1a1c', () => g.rect(6340, -64, 64, 30), 1);
  for (const x of [6344, 6376]) {
    ink(g, '#2a2a2e', () => g.rect(x, -60, 28, 22), 0.8);
    ink(g, '#141416', () => g.rect(x + 18, -52, 6, 3), 0.4);
  }
  pipeV(g, 6400, BM.CEIL - 60, -190, 26, '#1e1e22');
  for (const [x, y] of [[6310, -170], [6430, -150]]) {
    ink(g, BRASS, () => g.ellipse(x, y, 9, 9, 0, 0, TAU), 0.8);
    oval(g, '#e8e0c8', x, y, 7, 7);
    line(g, '#1a1a1c', 0.9, [[x, y], [x + 4, y - 4]]);
  }
  ink(g, 'rgba(200,220,220,.4)', () => g.rect(6440, -120, 5, 40), 0.6);
  // The steam line: down from the ceiling to a broken flange over the floor (the jet is live).
  pipeV(g, 6490, -204, -88, 8, '#5a4a3a');
  ink(g, '#3a3028', () => g.rect(6482, -92, 16, 6), 0.8);
  for (let k = 0; k < 4; k++) oval(g, '#6a6a70', 6484 + k * 4, -89, 0.8, 0.8);
  // The big gauge on the wall (its needle is live), its pipe to the line.
  ink(g, BRASS, () => g.ellipse(6560, -150, 17, 17, 0, 0, TAU), 1);
  oval(g, '#e8e0c8', 6560, -150, 14, 14);
  g.strokeStyle = '#9a2a20';
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(6560, -150, 11, -0.4, 0.75);
  g.stroke();
  for (let k = 0; k <= 8; k++) {
    const t = Math.PI * 0.8 + (k / 8) * Math.PI * 1.4;
    line(g, '#1a1a1c', 0.6, [[6560 + Math.cos(t) * 10, -150 + Math.sin(t) * 10], [6560 + Math.cos(t) * 13, -150 + Math.sin(t) * 13]]);
  }
  line(g, '#5a4a3a', 2.4, [[6543, -150], [6496, -150]]);
  // The valve's stem pipe (the wheel is live).
  pipeV(g, 6620, -190, BM.BACK, 6, '#5a4a3a');
  // Tool board, coal shovel, a bucket.
  ink(g, '#4a3420', () => g.rect(6860, -150, 80, 60), 0.9);
  for (let k = 0; k < 5; k++) {
    const x = 6870 + k * 15;
    line(g, '#8a8a90', 2, [[x, -142], [x, -112 + (k % 2) * 6]]);
    ink(g, '#8a8a90', () => g.ellipse(x, -142, 3, 2, 0, 0, TAU), 0.4);
  }
  g.save();
  g.translate(6720, BM.BACK);
  g.rotate(-0.2);
  line(g, '#5a3a20', 2.2, [[0, 0], [0, -70]]);
  ink(g, '#3a3a40', () => g.rect(-7, -6, 14, 14), 0.7);
  g.restore();
  ink(g, '#3a3a40', () => g.roundRect(6980, BM.BACK - 20, 20, 20, 2), 0.7);
  stencil(g, 6700, -232, 'DANGER', 8, 'rgba(200,60,40,.45)');
  floor(g, r, a, b, 'iron');
}
// Rough stone, blackened: rounded blocks of mixed size in uneven courses.
function rubble(g, r, x0, y0, x1, y1) {
  g.fillStyle = '#1c1a1a';
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let y = y0; y < y1; ) {
    const h = 10 + r() * 12;
    for (let x = x0 - r() * 10; x < x1; ) {
      const w = 14 + r() * 26;
      const k = 0.7 + r() * 0.4;
      g.fillStyle = rgb([70, 66, 64], k);
      g.beginPath();
      g.roundRect(x + 1, y + 1, w - 2, h - 2, 4);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.06)';
      g.fillRect(x + 3, y + 2, w - 8, 1.2);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(x + 2, y + h - 3, w - 4, 1.6);
      x += w;
    }
    y += h;
  }
}
// A heap of coal against the wall: lumps with a glint here and there.
function coalHeap(g, r, cx, w, h) {
  g.fillStyle = '#0c0c0e';
  g.beginPath();
  g.moveTo(cx - w / 2, BM.BACK + 2);
  g.quadraticCurveTo(cx - w * 0.2, BM.BACK - h * 1.3, cx, BM.BACK - h);
  g.quadraticCurveTo(cx + w * 0.2, BM.BACK - h * 1.3, cx + w / 2, BM.BACK + 2);
  g.fill();
  for (let i = 0; i < w * h * 0.02; i++) {
    const u = r() - 0.5;
    const x = cx + u * w * 0.9;
    const top = BM.BACK - h * (1 - Math.abs(u) * 2) ** 0.8;
    const y = top + r() * (BM.BACK - top);
    oval(g, r() < 0.5 ? '#18181c' : '#222226', x, y, 1.6 + r() * 2.4, 1.2 + r() * 1.8, r());
    if (r() < 0.2) oval(g, 'rgba(200,210,230,.45)', x - 0.8, y - 0.8, 0.6, 0.5);
  }
}
function coal(g, r, a, b) {
  rubble(g, r, a, BM.CEIL - 60, b, BM.BACK);
  g.fillStyle = 'rgba(8,8,10,.45)';
  g.fillRect(a, BM.CEIL - 60, b - a, BM.BACK - BM.CEIL + 60);
  grime(g, r, a, b, BM.CEIL - 60, BM.BACK, 0.6, 0.02);
  ink(g, '#1a1410', () => g.rect(a, BM.CEIL - 8, b - a, 12), 0.9);
  for (let x = a + 20; x < b; x += 70) ink(g, '#24180e', () => g.rect(x, BM.CEIL - 2, 12, 14), 0.6);
  coalHeap(g, r, 7160, 120, 46);
  coalHeap(g, r, 7430, 160, 64);
  coalHeap(g, r, 7600, 90, 30);
  // The chute: a sheet-iron duct down from the street, its mouth over the floor (its gate and chain are live).
  ink(g, '#2a2a2e', () => {
    g.moveTo(7270, BM.CEIL - 60);
    g.lineTo(7330, BM.CEIL - 60);
    g.lineTo(7330, -168);
    g.lineTo(7318, -150);
    g.lineTo(7282, -150);
    g.lineTo(7270, -168);
    g.closePath();
  }, 1.2);
  for (let y = BM.CEIL - 40; y < -160; y += 22) {
    line(g, 'rgba(0,0,0,.5)', 1, [[7270, y], [7330, y]]);
    for (let x = 7274; x < 7330; x += 8) oval(g, '#4a4a52', x, y + 2, 0.7, 0.7);
  }
  stencil(g, 7300, -190, 'COAL', 7, 'rgba(200,190,170,.35)');
  // A barrow and shovels; the lantern's hook.
  ink(g, '#3a3a40', () => {
    g.moveTo(7364, -30);
    g.lineTo(7404, -30);
    g.lineTo(7398, -12);
    g.lineTo(7370, -12);
    g.closePath();
  }, 0.9);
  oval(g, '#1a1a1c', 7406, -10, 7, 7);
  line(g, '#5a3a20', 2, [[7364, -30], [7340, -18]]);
  for (const [x, t] of [[7480, -0.25], [7500, -0.18]]) {
    g.save();
    g.translate(x, BM.BACK);
    g.rotate(t);
    line(g, '#5a3a20', 2, [[0, 0], [0, -64]]);
    ink(g, '#3a3a40', () => g.rect(-6, -4, 12, 12), 0.6);
    g.restore();
  }
  ink(g, '#2a2a2e', () => g.rect(LANTERN[0] - 1.5, LANTERN[1] - 24, 3, 6), 0.5);
  line(g, '#2a2a2e', 1.2, [[LANTERN[0], LANTERN[1] - 19], [LANTERN[0] + 3, LANTERN[1] - 14]]);
  floor(g, r, a, b, 'dust');
}
const PAINT = { tunnel, pantry, kitchen, cold, hall, cards, laundry, junk, boiler, coal };
const FLOOR_OF = { tunnel: 'flags', pantry: 'boards', kitchen: 'checker', cold: 'concrete', hall: 'herring', cards: 'parquet', laundry: 'stone', junk: 'boards', boiler: 'iron', coal: 'dust' };

// A wall between two rooms, side on: its cut face over the doorway, a lintel, the casing down both jambs, each room's dark on its side.
function partition(g, r, x, left, right) {
  const k = right.k;
  g.fillStyle = hgrad(g, x - 70, x, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
  g.fillRect(x - 70, BM.CEIL - 60, 70, 60 - BM.CEIL + BM.BACK);
  g.fillStyle = hgrad(g, x, x + 70, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x, BM.CEIL - 60, 70, 60 - BM.CEIL + BM.BACK);
  // The wall's cut face above the head.
  bricks(g, r, x - 14, BM.CEIL - 60, x + 14, BM.HEAD, [92, 62, 48], { cw: 9, ch: 5, lo: 0.6 });
  g.fillStyle = hgrad(g, x - 14, x + 14, [[0, 'rgba(0,0,0,.6)'], [0.5, 'rgba(0,0,0,.1)'], [1, 'rgba(0,0,0,.6)']]);
  g.fillRect(x - 14, BM.CEIL - 60, 28, BM.HEAD - BM.CEIL + 60);
  const casing = { kitchen: '#d8d0b8', cold: '#8a949c', hall: '#5a3a22', cards: '#3a1c10', laundry: '#8a8676', junk: '#4a3420', boiler: '#2a2a2e', coal: '#2a2a2e', pantry: '#5a3a22' }[k];
  if (k === 'laundry') {
    // An arch instead of a flat head.
    ink(g, '#8a8676', () => {
      g.moveTo(x - 16, BM.HEAD + 14);
      g.quadraticCurveTo(x, BM.HEAD - 10, x + 16, BM.HEAD + 14);
      g.lineTo(x + 16, BM.HEAD + 4);
      g.quadraticCurveTo(x, BM.HEAD - 20, x - 16, BM.HEAD + 4);
      g.closePath();
    }, 0.9);
  } else ink(g, k === 'boiler' || k === 'coal' ? '#4a4a50' : '#6a5e50', () => g.rect(x - 17, BM.HEAD - 8, 34, 9), 1);
  for (const s of [-1, 1]) {
    ink(g, casing, () => g.rect(x + s * 14 - 2.5, BM.HEAD, 5, -BM.HEAD), 0.8);
    g.fillStyle = 'rgba(255,240,210,.12)';
    g.fillRect(x + s * 14 - 2, BM.HEAD, 1, -BM.HEAD);
  }
  if (k === 'coal') {
    // The gate's slot over the doorway, its guides down the jambs (the gate is live).
    ink(g, '#141416', () => g.rect(x - 20, BM.HEAD - 30, 40, 22), 1);
    for (const s of [-1, 1]) ink(g, '#3a3a40', () => g.rect(x + s * 10 - 2, BM.HEAD, 4, -BM.HEAD), 0.6);
  }
  if (k === 'kitchen') stencil(g, x, BM.HEAD - 14, 'KITCHEN', 5, 'rgba(232,214,160,.45)');
  if (k === 'cold') stencil(g, x, BM.HEAD - 14, 'COLD', 5, 'rgba(200,220,240,.5)');
  void left;
}
// The end wall and the night past it: his way out (the leaf is live, chaseprops.js), the hotel's back yard under snow.
function outside(g, r) {
  const d = BM.DOOR;
  g.fillStyle = vgrad(g, BM.CEIL - 60, 0, [[0, '#0a1020'], [0.6, '#1a2440'], [1, '#2a3858']]);
  g.fillRect(d, BM.CEIL - 60, BM.R + 120 - d, 60 - BM.CEIL);
  // A far wall of the yard, a lit window in it, the snow coming down past it (live).
  g.fillStyle = '#121a2c';
  g.fillRect(d + 40, -150, 200, 150);
  g.fillStyle = 'rgba(255,190,120,.7)';
  g.fillRect(d + 80, -110, 14, 20);
  for (let i = 0; i < 40; i++) oval(g, 'rgba(230,238,250,.5)', d + 20 + r() * 200, BM.CEIL + r() * 220, 0.8, 0.8);
  // The doorway's reveal: the night darkening into the wall's thickness, ragged, never a line (Nov 22, Adrian).
  for (let y = BM.CEIL - 60; y < TB; y += 4) {
    const w = 26 + 8 * Math.sin(y / 17) + r() * 6;
    g.fillStyle = hgrad(g, d, d + w, [[0, 'rgba(8,8,12,.9)'], [1, 'rgba(8,8,12,0)']]);
    g.fillRect(d, y, w, 4.4);
  }
  // Snow on the ground, piled against the wall's foot.
  g.fillStyle = vgrad(g, TB, TF, [[0, '#8a98b6'], [0.5, '#b4c2dc'], [1, '#d2deee']]);
  g.fillRect(d, TB, BM.R + 120 - d, TF - TB);
  // Drifts in lobes, a trodden path to the door with his prints in it.
  const r2 = seeded(77);
  for (let x = d + 20; x < BM.R + 120; x += 18 + r2() * 20) oval(g, 'rgba(236,242,252,.5)', x, TB + 3 + r2() * 4, 10 + r2() * 12, 1.6);
  for (let x = d + 16; x < BM.R + 100; x += 13) oval(g, 'rgba(60,74,104,.45)', x, (x / 13) % 2 < 1 ? -1.6 : 1.6, 2.6, 1);
  g.fillStyle = '#d8e2f2';
  g.beginPath();
  g.moveTo(d + 14, BM.BACK);
  g.quadraticCurveTo(d + 30, BM.BACK - 14, d + 60, BM.BACK);
  g.fill();
  // The wall: its cut face above the doorway, the stone frame, frost on the night side.
  bricks(g, r, d - 14, BM.CEIL - 60, d + 14, BM.HEAD, [80, 74, 70], { cw: 9, ch: 5, lo: 0.6 });
  g.fillStyle = hgrad(g, d - 14, d + 14, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(120,150,200,.25)']]);
  g.fillRect(d - 14, BM.CEIL - 60, 28, BM.HEAD - BM.CEIL + 60);
  ink(g, '#4a4640', () => g.rect(d - 17, BM.HEAD - 8, 34, 9), 1);
  for (const s2 of [-1, 1]) ink(g, '#4a4640', () => g.rect(d + s2 * 14 - 3, BM.HEAD, 6, -BM.HEAD), 0.8);
  g.fillStyle = 'rgba(230,240,255,.6)';
  g.fillRect(d + 11, BM.HEAD, 1.4, -BM.HEAD);
  floorFront(g, r, d, BM.R + 120, 'snow');
}
// What's always in the way: blocks BZ deep each way standing on the floor's middle line (2.5D, Nov 22), like the War Room's table:
// a soft footprint, the back (legs) at +BZ, the top seen from above (you stand on its middle line, the collision top), the front face on
// the near plane, what sits on top at its middle. Rooms bake flat across, so a plane at depth z only scales y about the room's camera.
const BZ = 12;
const VYR = roomVY(0);
function atZ(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(0, VYR * (1 - s));
  g.scale(1, s);
  fn();
  g.restore();
}
// A block's top from its back edge to its near edge: base fill darker at the back, `paint(y0, y1)` for the material, the near lip lit.
function blockTop(g, a, b, t, cols, paint) {
  const y0 = yAt(t, BZ, VYR);
  const y1 = yAt(t, -BZ, VYR);
  g.fillStyle = vgrad(g, y0, y1, [[0, cols[0]], [1, cols[1]]]);
  g.fillRect(a, y0, b - a, y1 - y0);
  paint?.(y0, y1);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(a, y0, b - a, 0.6);
  g.fillStyle = 'rgba(255,240,210,.6)';
  g.fillRect(a, y1 - 0.9, b - a, 0.9);
}
function footprint(g, a, b) {
  g.save();
  g.translate((a + b) / 2, 0.5);
  g.scale(1, 0.26);
  glow(g, '0,0,0', 0, 0, (b - a) * 0.72 + 10, 0.6);
  g.restore();
}
function solidArt(g, r, s) {
  const [a, b, t, kind] = s;
  footprint(g, a, b);
  if (kind === 'crates' || kind === 'crates2') {
    const [ta, tb] = kind === 'crates' ? [a, b] : [a + 4, b - 4];
    if (kind === 'crates2') blockTop(g, a, b, -22, ['#4a3420', '#7a5a38']);
    blockTop(g, ta, tb, t, ['#5a4028', '#9a7448'], (y0, y1) => {
      for (let k = 1; k < 4; k++) line(g, 'rgba(0,0,0,.4)', 0.5, [[ta, y0 + ((y1 - y0) * k) / 4], [tb, y0 + ((y1 - y0) * k) / 4]]);
      for (const x of [ta + 3, tb - 3]) for (let k = 0; k < 4; k++) oval(g, '#2a2018', x, y0 + ((y1 - y0) * (k + 0.5)) / 4, 0.6, 0.4);
      oval(g, 'rgba(0,0,0,.18)', (ta + tb) / 2 + (r() - 0.5) * 10, (y0 + y1) / 2, 8, 1.6);
    });
    atZ(g, -BZ, () => {
      if (kind === 'crates') for (let n = 0; n < s[4]; n++) bigCrate(g, a, -n * CH, CW, CH, s[5] * 13 + n, false);
      else {
        bigCrate(g, a, 0, b - a, 22, 4781, false);
        bigCrate(g, a + 4, -22, b - a - 8, 18, 4782, false);
      }
    });
    // A bottle or a tin left on the top crate, on its middle.
    if (r() < 0.6) ink(g, '#1c3a24', () => g.roundRect(ta + 10, t - 10, 4, 10, 1), 0.5);
    else ink(g, '#6a6a70', () => g.rect(tb - 18, t - 7, 9, 7), 0.5);
  } else if (kind === 'sacks') {
    // Two rows: the back one darker and higher in the picture, the front on the near half.
    atZ(g, 7, () => {
      for (const [dx, w, h, word] of [[6, 30, 20, 'OATS'], [36, 32, 22, 'FLOUR']]) sack(g, a + dx, 0, w, h, word, '#8a7c62');
    });
    atZ(g, -6, () => {
      for (const [dx, y, w, h, word] of [[12, 0, 30, 18, 'FLOUR'], [42, 0, 32, 20, 'SUGAR'], [26, -16, 30, 16, 'FLOUR']]) sack(g, a + dx, y, w, h, word);
    });
  } else if (kind === 'steel') {
    // The kitchen's steel table: back legs, the brushed top, the front rim and legs, the pot shelf; the board and onion on its middle.
    atZ(g, BZ, () => {
      for (const x of [a + 3, b - 6]) ink(g, '#4a4e52', () => g.rect(x, t + 4, 3, -t - 4), 0.6);
    });
    blockTop(g, a, b, t, ['#6a6e74', '#b8bcc2'], (y0, y1) => {
      for (let k = 0; k < 9; k++) line(g, 'rgba(255,255,255,.12)', 0.4, [[a + 2, y0 + ((y1 - y0) * k) / 9 + 0.6], [b - 2, y0 + ((y1 - y0) * k) / 9 + 0.6]]);
      g.fillStyle = 'rgba(255,240,220,.16)';
      g.fillRect(a + (b - a) * 0.3, y0, (b - a) * 0.25, y1 - y0);
    });
    atZ(g, -BZ, () => {
      ink(g, '#a8acb0', () => g.rect(a, t, b - a, 4), 1);
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.fillRect(a, t, b - a, 0.8);
      for (const x of [a + 3, b - 6]) ink(g, '#6a6e72', () => g.rect(x, t + 4, 3, -t - 4), 0.6);
      ink(g, '#6a6e72', () => g.rect(a + 2, -10, b - a - 4, 3), 0.6);
    });
    ink(g, '#8a8a90', () => g.roundRect(a + 14, -18, 24, 12, 2), 0.7);
    ink(g, '#b87a3a', () => g.roundRect(a + 50, -15, 22, 9, 2), 0.7);
    ink(g, '#8a6a44', () => g.rect(a + 20, t - 3, 34, 3), 0.6);
    oval(g, '#e8d8b8', a + 30, t - 5, 4, 2.4);
    ink(g, '#c8c8cc', () => g.rect(a + 58, t - 2, 16, 2), 0.4);
  } else if (kind === 'ice') {
    const n = Math.round(-t / 34);
    blockTop(g, a + 1, b - 1, t, ['rgba(150,190,220,.9)', 'rgba(220,240,252,.95)'], (y0, y1) => {
      for (let i = 0; i < 4; i++) line(g, 'rgba(255,255,255,.45)', 0.5, [[a + 6 + r() * 30, y0 + r() * (y1 - y0)], [a + 16 + r() * 30, y0 + r() * (y1 - y0)]]);
      g.fillStyle = 'rgba(255,255,255,.5)';
      g.fillRect(a + 3, y0 + 1, b - a - 6, 0.8);
    });
    atZ(g, -BZ, () => {
      for (let k = 0; k < n; k++) {
        const y = -k * 34;
        g.fillStyle = 'rgba(170,210,235,.9)';
        g.fillRect(a + 1, y - 33, b - a - 2, 32);
        g.fillStyle = 'rgba(255,255,255,.4)';
        g.fillRect(a + 3, y - 31, b - a - 6, 2);
        g.fillRect(a + 4, y - 28, 2, 24);
        g.fillStyle = 'rgba(80,130,170,.3)';
        g.fillRect(a + 1, y - 10, b - a - 2, 9);
        g.strokeStyle = '#2a4a5a';
        g.lineWidth = 0.9;
        g.strokeRect(a + 1, y - 33, b - a - 2, 32);
        for (let i = 0; i < 6; i++) line(g, 'rgba(255,255,255,.35)', 0.5, [[a + 6 + r() * 40, y - 30 + r() * 20], [a + 10 + r() * 40, y - 20 + r() * 16]]);
      }
    });
    // Sawdust round its foot.
    for (let i = 0; i < 24; i++) g.fillStyle = 'rgba(200,170,110,.6)', g.fillRect(a - 4 + r() * (b - a + 8), 6 + r() * 5, 1.4, 1);
  } else if (kind === 'trunk') {
    blockTop(g, a, b, t, ['#1c2620', '#3a4a3e'], (y0, y1) => {
      for (const x of [a + 12, b - 12]) {
        g.fillStyle = '#4a3420';
        g.fillRect(x - 2.5, y0, 5, y1 - y0);
      }
      for (const x of [a, b - 6]) for (const y of [y0, y1 - 4]) ink(g, BRASS, () => g.rect(x, y, 6, 4), 0.4);
    });
    atZ(g, -BZ, () => {
      ink(g, '#2c3a30', () => g.roundRect(a, t, b - a, -t, 3), 1.3);
      g.fillStyle = 'rgba(255,255,255,.05)';
      g.fillRect(a + 2, t + 2, b - a - 4, 3);
      for (const x of [a + 12, b - 12]) ink(g, '#4a3420', () => g.rect(x - 2.5, t, 5, -t), 0.6);
      line(g, '#1a1410', 1, [[a, t + 9], [b, t + 9]]);
      for (const [x, y] of [[a, t], [b - 6, t], [a, -6], [b - 6, -6]]) ink(g, BRASS, () => g.rect(x, y, 6, 6), 0.5);
      ink(g, '#c8b48a', () => g.roundRect(a + 24, t + 14, 14, 9, 2), 0.5);
    });
  } else if (kind === 'bin') {
    blockTop(g, a, b, t, ['#0e0e10', '#1e1e22']);
    coalHeapOn(g, r, a + 2, b - 2, t + 2);
    atZ(g, -BZ, () => {
      ink(g, '#3a2a1c', () => g.rect(a, t, b - a, -t), 1.1);
      for (let y = t + 8; y < 0; y += 8) line(g, 'rgba(0,0,0,.4)', 0.8, [[a, y], [b, y]]);
      g.fillStyle = 'rgba(255,220,170,.25)';
      g.fillRect(a, t, b - a, 0.8);
    });
  }
}
function coalHeapOn(g, r, a, b, t) {
  for (let i = 0; i < (b - a) * 0.6; i++) {
    const x = a + r() * (b - a);
    oval(g, r() < 0.5 ? '#141416' : '#222226', x, t - r() * 5, 2 + r() * 2, 1.5 + r() * 1.5);
    if (r() < 0.2) oval(g, 'rgba(200,210,230,.4)', x - 0.6, t - 4, 0.5, 0.5);
  }
}
// A crate (w x h): planks, a frame, a brace, a stencil, a thing left on the top one.
export function bigCrate(g, x, y1, w, h, seed, top) {
  const r = seeded(seed);
  const tone = 0.8 + r() * 0.35;
  const c = (v) => Math.round(v * tone);
  g.fillStyle = vgrad(g, y1 - h, y1, [[0, `rgb(${c(140)},${c(100)},${c(62)})`], [1, `rgb(${c(96)},${c(66)},${c(40)})`]]);
  g.fillRect(x, y1 - h, w, h);
  for (let k = 1; k < 5; k++) line(g, 'rgba(0,0,0,.28)', 0.6, [[x + (w * k) / 5, y1 - h + 4], [x + (w * k) / 5, y1 - 4]]);
  g.strokeStyle = `rgb(${c(166)},${c(124)},${c(78)})`;
  g.lineWidth = 3.4;
  g.strokeRect(x + 2.2, y1 - h + 2.2, w - 4.4, h - 4.4);
  line(g, `rgb(${c(156)},${c(116)},${c(72)})`, 3, r() < 0.5 ? [[x + 4, y1 - 4], [x + w - 4, y1 - h + 4]] : [[x + 4, y1 - h + 4], [x + w - 4, y1 - 4]]);
  const word = ['CROWN', 'OLIVE', 'FRAGILE', '', 'THIS SIDE UP', '', 'No. ' + (10 + Math.floor(r() * 80)), 'GLASS'][Math.floor(r() * 8)];
  if (word && h > 16) stencil(g, x + w / 2, y1 - h / 2 + 2, word, word.length > 7 ? 4.2 : 6, word === 'FRAGILE' || word === 'GLASS' ? 'rgba(180,50,40,.75)' : 'rgba(20,14,8,.7)');
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 1.1;
  g.strokeRect(x, y1 - h, w, h);
  if (top) {
    g.fillStyle = 'rgba(240,222,184,.75)';
    g.fillRect(x, y1 - h - 0.6, w, 1.8);
    const q = r();
    if (q < 0.2) ink(g, '#1c3a24', () => g.roundRect(x + 8, y1 - h - 11, 4, 10, 1), 0.5);
    else if (q < 0.35) ink(g, '#6a6a70', () => g.rect(x + w - 16, y1 - h - 7, 9, 7), 0.5);
  }
}

// ---------- The bake ----------
const PAD = 60;
const BOT = 60;
// How far one room fades into the next past their wall.
const BLEND = 40;
// One room on its own canvas over [b0, b1] (what this piece needs of it), its floor's near edge with it, and past its wall the last
// BLEND of it mirrored, so the next room has something to fade in over.
function roomLayer(room, k, x0, x1, top) {
  const { a, b } = room;
  let b0 = Math.max(a, x0 - 2);
  const b1 = Math.min(b + BLEND, x1 + 2);
  if (b1 > b) b0 = Math.min(b0, b - BLEND);
  b0 = Math.max(a, b0);
  const c = canvas(Math.ceil((b1 - b0) * k), Math.ceil((BOT - top) * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-b0, -top);
  g.save();
  g.beginPath();
  g.rect(Math.max(a, b0), top, Math.min(b, b1) - Math.max(a, b0), BOT - top);
  g.clip();
  PAINT[room.k](g, seeded(4409 + a), a, b);
  const r = seeded(991 + a);
  for (const [s0, s1] of [[a, Math.min(b, HATCH[0])], [Math.max(a, HATCH[1]), b]]) if (s1 > s0) floorFront(g, r, s0, s1, FLOOR_OF[room.k]);
  g.restore();
  if (b1 > b) {
    // Copy [b - BLEND, b] flipped into [b, b + BLEND], in the canvas's pixels.
    const pb = (b - b0) * k;
    const pw = BLEND * k;
    const t = canvas(Math.ceil(pw), c.height);
    t.getContext('2d').drawImage(c, pb - pw, 0, pw, c.height, 0, 0, pw, c.height);
    g.setTransform(-1, 0, 0, 1, 2 * pb, 0);
    g.drawImage(t, pb - pw, 0, pw, c.height);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { c, b0, b1 };
}
// The alpha a room comes in with over [a, a + BLEND]: a soft ramp whose middle wanders up the wall (slow swings and small jags), with
// blotches of each side reaching past it, so the seam is never a line. Same for every piece (seeded by a), cached.
const masks = new Map();
function blendMask(a, k, top) {
  const key = a + ':' + k;
  if (masks.has(key)) return masks.get(key);
  const H = BOT - top;
  const c = canvas(Math.ceil(BLEND * k), Math.ceil(H * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  const r = seeded(a * 7 + 3);
  const p1 = r() * 6;
  const p2 = r() * 6;
  for (let y = 0; y < H; y += 3) {
    const j = 7 * Math.sin((y + top) / 31 + p1) + 4 * Math.sin((y + top) / 11 + p2) + (r() - 0.5) * 3;
    const m = BLEND / 2 + j;
    const grd = g.createLinearGradient(m - 13, 0, m + 13, 0);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = grd;
    g.fillRect(0, y, BLEND, 3.4);
  }
  // Blotches: this room reaching back past the ramp, and the last one's reaching into it.
  for (let i = 0; i < H / 18; i++) {
    const y = r() * H;
    const rr = 4 + r() * 7;
    if (r() < 0.5) {
      g.globalCompositeOperation = 'source-over';
      glow(g, '0,0,0', 4 + r() * 12, y, rr, 0.9, rr * (0.6 + r()));
    } else {
      g.globalCompositeOperation = 'destination-out';
      glow(g, '0,0,0', BLEND - 4 - r() * 12, y, rr, 0.9, rr * (0.6 + r()));
    }
  }
  g.globalCompositeOperation = 'source-over';
  masks.set(key, c);
  return c;
}
// What crosses each threshold, both ways, thinning out with distance: frost out of the cold store, flour out of the pantry, grit off
// the tunnel's flags, wet out of the laundry, soot and coal dust out of the boiler room and the coal store, snow in through his door.
// On the floor's top (squashed blobs and specks), a little up the wall's foot. Drawn from the wall's x alone, so pieces agree.
const SPILL = {
  760: [['grit', 1]],
  1460: [['flour', -1], ['flour', 1]],
  2340: [['frost', -1], ['frost', 1]],
  3060: [['frost', -1], ['wet', 1]],
  3860: [['dust', -1], ['dust', 1]],
  4620: [['wet', -1], ['wet', 1]],
  5420: [['wet', -1], ['dust', 1]],
  6260: [['soot', -1], ['soot', 1]],
  7060: [['coal', -1], ['coal', 1]],
  [BM.DOOR]: [['snow', -1]],
};
const SPILL_LOOK = {
  grit: ['rgba(60,48,36,.5)', 'rgba(110,96,80,.5)', 70, 0],
  flour: ['rgba(236,230,214,.45)', 'rgba(255,250,240,.6)', 90, 0],
  frost: ['rgba(200,222,240,.38)', 'rgba(236,246,255,.7)', 110, 1],
  wet: ['rgba(10,14,20,.34)', 'rgba(180,200,224,.35)', 80, 0],
  dust: ['rgba(30,20,14,.22)', 'rgba(90,70,50,.3)', 50, 0],
  soot: ['rgba(10,8,8,.4)', 'rgba(40,36,36,.5)', 90, 1],
  coal: ['rgba(8,8,10,.5)', 'rgba(150,160,180,.4)', 110, 0],
  snow: ['rgba(200,212,232,.85)', 'rgba(248,252,255,.9)', 150, 1],
};
function spill(g, x) {
  for (const [kind, dir] of SPILL[x] ?? []) {
    const [blob, speck, reach, wall] = SPILL_LOOK[kind];
    const r = seeded(x * 3 + dir + 11);
    const n = Math.round(reach / 6);
    for (let i = 0; i < n; i++) {
      // Thicker by the door, thinning: distance weighted toward it.
      const u = r() ** 1.7;
      const cx = x + dir * u * reach;
      const cy = TB + 2 + r() * (TF - TB - 3);
      const w = (kind === 'snow' ? 16 : 9) * (1 - u * 0.7) * (0.5 + r());
      g.fillStyle = blob;
      g.beginPath();
      for (let k = 0; k < 9; k++) {
        const t = (k / 9) * TAU;
        const rr = w * (0.6 + r() * 0.5);
        g.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 0.22);
      }
      g.closePath();
      g.fill();
    }
    for (let i = 0; i < n * 5; i++) {
      const u = r() ** 1.5;
      g.fillStyle = speck;
      g.fillRect(x + dir * u * reach * 1.1, TB + 1 + r() * (TF - TB - 2), 0.6 + r() * 1.2, 0.5 + r() * 0.5);
    }
    if (wall) {
      // Up the wall's foot and the jamb: frost feathers, snow caught in the brick, soot.
      for (let i = 0; i < n * 3; i++) {
        const u = r() ** 1.6;
        const h = (1 - u) * (kind === 'snow' ? 120 : 60) * r();
        g.fillStyle = speck;
        g.fillRect(x + dir * (u * reach * 0.6 + 2), TB - h, 0.6 + r(), 0.6 + r() * 0.6);
      }
      g.fillStyle = hgrad(g, x + dir * reach * 0.5, x, [[0, blob.replace(/[\d.]+\)$/, '0)')], [1, blob.replace(/[\d.]+\)$/, '.18)')]]);
      g.fillRect(Math.min(x, x + dir * reach * 0.5), BM.HEAD, reach * 0.5, TB - BM.HEAD);
    }
    if (kind === 'snow') {
      // Drifts blown in: long lobes across the top from the sill, a tongue curling round the jamb's foot.
      for (let i = 0; i < 5; i++) {
        const len = 30 + r() * 70;
        const cy = TB + 3 + r() * (TF - TB - 6);
        g.fillStyle = 'rgba(214,224,240,.8)';
        g.beginPath();
        g.moveTo(x, cy - 2.4);
        g.quadraticCurveTo(x - len * 0.5, cy - 3.4 - r() * 2, x - len, cy);
        g.quadraticCurveTo(x - len * 0.5, cy + 2.6, x, cy + 2.4);
        g.closePath();
        g.fill();
        line(g, 'rgba(255,255,255,.7)', 0.4, [[x - 2, cy - 2.2], [x - len * 0.6, cy - 2.4]]);
      }
    }
  }
}
// One piece of the basement, x0 to x1, at the film's sharpness.
export function bakeBasement(px, x0, x1) {
  const top = BM.CEIL - PAD;
  const box = [x0, top, x1 - x0, BOT - top];
  const k = Math.min(px, 2.2);
  const c = canvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  g.fillStyle = '#050303';
  g.fillRect(box[0], box[1], box[2], box[3]);
  // Each room on its own layer, blended into the one before it over a ragged band (Nov 22, Adrian: no straight cuts between rooms).
  ROOMS.forEach((room, i) => {
    if (room.b + BLEND < x0 || room.a > x1) return;
    const L = roomLayer(room, k, x0, x1, top);
    const fade = i > 0 ? Math.min(L.b1, room.a + BLEND) : room.a;
    if (fade > room.a && fade > L.b0) {
      const m = blendMask(room.a, k, top);
      const t = canvas(L.c.width, L.c.height);
      const tg = t.getContext('2d');
      tg.drawImage(L.c, 0, 0);
      tg.globalCompositeOperation = 'destination-in';
      tg.drawImage(m, (room.a - L.b0) * k, 0);
      g.drawImage(t, 0, 0, (fade - L.b0) * k, L.c.height, L.b0, top, fade - L.b0, BOT - top);
    }
    const s0 = Math.max(L.b0, fade);
    if (L.b1 > s0) g.drawImage(L.c, (s0 - L.b0) * k, 0, (L.b1 - s0) * k, L.c.height, s0, top, L.b1 - s0, BOT - top);
  });
  for (const w of [...WALLS, BM.DOOR]) if (w > x0 - 140 && w < x1 + 140) spill(g, w);
  ROOMS.forEach((room, i) => {
    if (!i || room.a < x0 - 80 || room.a > x1 + 80) return;
    partition(g, seeded(77 + room.a), room.a, ROOMS[i - 1], room);
  });
  if (x1 > BM.DOOR - 80) outside(g, seeded(5));
  // The hatch: the hole, a ladder down into the dark, the lid thrown back.
  if (HATCH[1] > x0 && HATCH[0] < x1) {
    g.fillStyle = '#020101';
    g.fillRect(HATCH[0], BM.BACK + 2, HATCH[1] - HATCH[0], BOT);
    // The far rim: the boards' cut ends lit across the back of the hole.
    g.fillStyle = '#4a321c';
    g.fillRect(HATCH[0], BM.BACK + 2, HATCH[1] - HATCH[0], 2.4);
    g.fillStyle = 'rgba(255,220,170,.3)';
    g.fillRect(HATCH[0], BM.BACK + 4, HATCH[1] - HATCH[0], 0.6);
    for (const x of [HATCH[0] + 22, HATCH[0] + 46]) line(g, '#3a2414', 2, [[x, BM.BACK + 4], [x, 50]]);
    for (let y = -8; y < 50; y += 9) line(g, '#3a2414', 1.6, [[HATCH[0] + 22, y], [HATCH[0] + 46, y]]);
    g.fillStyle = vgrad(g, 0, 40, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.9)']]);
    g.fillRect(HATCH[0], 0, HATCH[1] - HATCH[0], 40);
    ink(g, '#4a3020', () => {
      g.moveTo(HATCH[0] + 2, BM.BACK + 2);
      g.lineTo(HATCH[0] - 10, -72);
      g.lineTo(HATCH[0] - 3, -74);
      g.lineTo(HATCH[0] + 8, BM.BACK + 2);
      g.closePath();
    }, 1);
    ink(g, '#1c1c20', () => g.ellipse(HATCH[0] - 4, -40, 3, 3, 0, 0, TAU), 0.5);
  }
  for (const s of SOLIDS) {
    if (s[1] < x0 - 10 || s[0] > x1 + 10) continue;
    solidArt(g, seeded(s[0]), s);
  }
  return { c, box };
}

// ---------- The light (the War Room's way) ----------
// One low map of the whole basement multiplied over the world, the props and everyone: each room's own dark (its colour), cones and pools
// under its lamps, the range's fire, the window's moon, the boiler's firebox, the far door's cold. Lamps that move or go out are live.
const LB = [BM.L - 80, BM.CEIL - PAD, BM.R + 200 - (BM.L - 80), BOT - (BM.CEIL - PAD)];
const LK = 0.3;
const AMBIENT = { tunnel: [86, 68, 58], pantry: [86, 82, 74], kitchen: [112, 104, 92], cold: [78, 96, 120], hall: [74, 62, 54], cards: [62, 48, 44], laundry: [86, 92, 106], junk: [78, 64, 56], boiler: [74, 52, 42], coal: [70, 70, 80] };
function cone(g, rgbs, x, y0, w0, y1, w1, a) {
  for (const [s, k] of [[1, 0.3], [0.72, 0.35], [0.45, 0.35]]) {
    g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(${rgbs},${a * k})`], [1, `rgba(${rgbs},${a * k * 0.3})`]]);
    g.beginPath();
    g.moveTo(x - w0 * s, y0);
    g.lineTo(x + w0 * s, y0);
    g.lineTo(x + w1 * s, y1);
    g.lineTo(x - w1 * s, y1);
    g.closePath();
    g.fill();
  }
}
let lightMap = null;
export function basementLight() {
  if (lightMap) return lightMap;
  const c = canvas(Math.ceil(LB[2] * LK), Math.ceil(LB[3] * LK));
  const g = c.getContext('2d');
  g.scale(LK, LK);
  g.translate(-LB[0], -LB[1]);
  // Each room's dark, blended across its doorway.
  const stops = [];
  ROOMS.forEach((room, i) => {
    const col = rgb(AMBIENT[room.k]);
    const a = (Math.max(room.a, LB[0]) - LB[0]) / LB[2];
    const b = (Math.min(room.b, LB[0] + LB[2]) - LB[0]) / LB[2];
    const e = 40 / LB[2];
    stops.push([i ? a + e : 0, col], [i < ROOMS.length - 1 ? b - e : 1, col]);
  });
  g.fillStyle = hgrad(g, LB[0], LB[0] + LB[2], stops);
  g.fillRect(LB[0], LB[1], LB[2], LB[3]);
  // The walls between: a band of deeper dark, the doorway's head shadow.
  g.fillStyle = 'rgba(0,0,0,.25)';
  for (const x of WALLS) g.fillRect(x - 16, LB[1], 32, BM.HEAD - LB[1]);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of LAMPS) {
    if (k === 'sconce') {
      glow(g, '255,180,110', x, y + 4, 120, 0.42, 80);
      glow(g, '255,200,140', x, y - 30, 60, 0.4, 40);
      glow(g, '255,190,120', x, -8, 80, 0.3, 14);
    } else if (k === 'std') {
      glow(g, '255,186,116', x, y + 10, 140, 0.45, 100);
      glow(g, '255,200,140', x, -6, 70, 0.4, 14);
    } else {
      const col = k === 'cage' ? '170,200,240' : k === 'pendant' ? '255,214,160' : '255,190,120';
      const st = k === 'pendant' ? 0.95 : k === 'cage' ? 0.7 : 0.75;
      cone(g, col, x, y + 6, k === 'pendant' ? 18 : 12, 8, k === 'pendant' ? 150 : 130, st);
      glow(g, col, x, y + 40, 200, 0.32, 150);
      glow(g, col, x, -6, 130, 0.55, 20);
    }
  }
  // The range's fire low on the kitchen's floor, the card room's lamp at rest, the window's moon, the firebox, the lantern, the far door.
  glow(g, '255,150,70', 1790, -30, 150, 0.45, 50);
  cone(g, '200,230,170', GREEN_LAMP[0], GREEN_LAMP[1] + GREEN_LAMP[2] + 12, 24, 4, 140, 0.95);
  glow(g, '200,220,160', GREEN_LAMP[0], -30, 160, 0.4, 40);
  const [w0, w1, wt, wb] = WINDOW;
  g.save();
  g.globalAlpha = 0.6;
  g.fillStyle = 'rgba(150,170,220,.6)';
  g.beginPath();
  g.moveTo(w0, wb);
  g.lineTo(w1, wt);
  g.lineTo(w1 - 130, 0);
  g.lineTo(w0 - 210, 0);
  g.closePath();
  g.fill();
  g.restore();
  glow(g, '150,170,220', (w0 + w1) / 2 - 120, -10, 160, 0.3, 30);
  glow(g, '255,120,50', FIREBOX[0], FIREBOX[1], 200, 0.45, 90);
  glow(g, '255,170,100', LANTERN[0], LANTERN[1] + 20, 150, 0.32, 110);
  glow(g, '130,160,210', BM.DOOR + 10, -60, 120, 0.3, 90);
  g.globalCompositeOperation = 'source-over';
  // What keeps its own light: the lit window, the night outside his door.
  g.fillStyle = '#ffffff';
  g.fillRect(w0, wt, w1 - w0, wb - wt);
  // The night past his door, coming in through it soft (no edge).
  g.fillStyle = hgrad(g, BM.DOOR - 30, BM.DOOR + 50, [[0, 'rgba(200,214,240,0)'], [0.5, 'rgba(200,214,240,.55)'], [1, 'rgb(200,214,240)']]);
  g.fillRect(BM.DOOR - 30, LB[1], LB[0] + LB[2] - BM.DOOR + 30, LB[3]);
  return (lightMap = { c, box: LB });
}
// The map multiplied over whatever is drawn in world space so far.
export function drawBasementLight(g) {
  const L = basementLight();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(L.c, L.box[0], L.box[1], L.box[2], L.box[3]);
  g.globalCompositeOperation = 'source-over';
}

// ---------- Live ----------
const near = (x, camX, w = 620) => Math.abs(x - camX) < w;
// Behind everyone, lit by the map: steam off the pots and the coppers, the clock-less junk room's small life, the boiler's leaks, drips.
export function drawBasementLive(g, t, camX) {
  if (near(1800, camX)) {
    // The stockpot's steam and the pan's: soft puffs rising, curling, gone under the hood.
    for (const [x, n, s] of [[1792, 7, 1], [1846, 4, 0.7]]) {
      for (let k = 0; k < n; k++) {
        const u = (t / 2200 + k / n) % 1;
        const px = x + Math.sin(t / 700 + k * 2.1) * 6 * u + u * 4;
        oval(g, `rgba(235,235,230,${(0.22 * s * Math.sin(u * Math.PI)).toFixed(3)})`, px, -74 - u * 30, (4 + u * 12) * s, (3 + u * 7) * s);
      }
    }
  }
  if (near(4700, camX)) {
    for (const x of [4686, 4742]) {
      for (let k = 0; k < 5; k++) {
        const u = (t / 2600 + k / 5 + x) % 1;
        oval(g, `rgba(235,235,230,${(0.18 * Math.sin(u * Math.PI)).toFixed(3)})`, x + Math.sin(t / 900 + k) * 6, -70 - u * 70, 6 + u * 16, 4 + u * 10);
      }
    }
  }
  if (near(5960, camX)) {
    // The gramophone's record turning, the birdcage turning on its hook, the mirror's glint going down.
    oval(g, '#0e0e10', 5955, -53, 9, 2);
    const ga = t / 300;
    oval(g, 'rgba(255,240,200,.5)', 5955 + Math.cos(ga) * 6, -53 + Math.sin(ga) * 1.2, 1, 0.5);
    const bs = Math.sin(t / 1400) * 0.05;
    const cx = 5800 + Math.sin(bs) * 70;
    line(g, '#0e0c0a', 1, [[5800, BM.CEIL], [cx, -176]]);
    ink(g, '#5a5446', () => {
      g.moveTo(cx - 13, -138);
      g.quadraticCurveTo(cx - 14, -174, cx, -176);
      g.quadraticCurveTo(cx + 14, -174, cx + 13, -138);
      g.closePath();
    }, 1);
    for (let k = -2; k <= 2; k++) line(g, 'rgba(0,0,0,.25)', 0.6, [[cx + k * 4, -172], [cx + k * 5, -138]]);
    const my = -88 + ((t / 30) % 120);
    if (my < -8) line(g, 'rgba(255,240,210,.35)', 1.4, [[5998, my], [6014, my - 10]]);
  }
  if (near(6600, camX)) {
    // Steam weeping from the joints.
    for (const [x, y] of [[6560, -190], [6780, -204], [6410, -212]]) {
      for (let k = 0; k < 4; k++) {
        const u = (t / 1500 + k / 4 + x) % 1;
        oval(g, `rgba(220,220,215,${(0.16 * (1 - u)).toFixed(3)})`, x + u * 18, y - u * 14, 3 + u * 9, 2 + u * 6);
      }
    }
  }
  // Drips off pipes and ceilings, a ring where each lands.
  for (const [k, x] of [520, 1180, 2760, 4980, 5240, 6520, 6950, 7380].entries()) {
    if (!near(x, camX)) continue;
    const p = ((t + k * 1300) % 3900) / 3900;
    if (p < 0.4) {
      g.fillStyle = 'rgba(200,220,220,.55)';
      g.fillRect(x, -200 + 200 * (p / 0.4) ** 2, 1, 2.4);
    } else if (p < 0.7) {
      const u = (p - 0.4) / 0.3;
      g.strokeStyle = `rgba(170,200,200,${(0.35 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 0.6;
      g.beginPath();
      g.ellipse(x, -4, 2 + u * 9, 0.6 + u * 1.2, 0, 0, TAU);
      g.stroke();
    }
  }
}
// Over everyone, before the light: mist on the cold store's floor, smoke hanging in the card room, the laundry's damp haze, coal dust.
export function drawBasementOver(g, t, camX) {
  if (near(2700, camX, 760)) {
    for (let k = 0; k < 14; k++) {
      const x = 2360 + ((k * 61 + t * 0.012 * (k % 2 ? 1 : -1)) % 700 + 700) % 700;
      oval(g, 'rgba(225,238,250,.12)', x, -4 - (k % 3) * 3, 40 + (k % 4) * 14, 6 + (k % 3) * 2);
    }
  }
  if (near(4240, camX, 760)) {
    for (let k = 0; k < 9; k++) {
      const x = 3880 + ((k * 97 + t * 0.006) % 740);
      const y = -150 - (k % 3) * 18 + Math.sin(t / 2300 + k) * 4;
      oval(g, 'rgba(210,205,195,.07)', x, y, 60 + (k % 3) * 20, 7);
    }
  }
  if (near(5000, camX, 760)) {
    for (let k = 0; k < 6; k++) {
      const x = 4640 + ((k * 131 + t * 0.008) % 780);
      oval(g, 'rgba(230,232,236,.06)', x, -120 + (k % 3) * 30, 70, 20);
    }
  }
  // Motes drifting where the light is.
  for (let k = 0; k < 46; k++) {
    const u = (t / 16000 + k * 0.137) % 1;
    const x = camX - 330 + ((k * 97) % 660) - u * 60;
    const y = -220 + ((k * 53) % 210) + Math.sin(t / 1300 + k) * 6;
    g.fillStyle = `rgba(255,236,200,${(0.12 + 0.2 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(x, y, 1, 1);
  }
}
// After the light (untouched by it): the lamps themselves, their beams and the dust in them, the range's firebox, the window's beam.
export function drawBasementGlow(g, t, camX) {
  for (const [x, y, k] of LAMPS) {
    if (!near(x, camX, 640)) continue;
    const f = 0.92 + 0.08 * Math.sin(t / 113 + x) * Math.sin(t / 271 + x);
    if (k === 'bulb' || k === 'cage') {
      const sw = Math.sin(t / 1700 + x) * 0.04;
      const ex = x + Math.sin(sw) * 60;
      line(g, '#0e0c0a', 1, [[x, BM.CEIL], [ex, y - 6]]);
      if (k === 'cage') {
        ink(g, '#2a2c30', () => g.rect(ex - 3.5, y - 9, 7, 4), 0.6);
        oval(g, '#e8f2ff', ex, y, 3.6, 4.6);
        for (const dx of [-3, 0, 3]) line(g, '#2a2c30', 0.7, [[ex + dx, y - 5], [ex + dx * 1.4, y + 5]]);
        light(g, '200,225,255', ex, y, 22, 0.55 * f);
        lampBeam(g, ex, y + 4, 180, 0.07 * f, t, -sw, 0.8);
      } else {
        oval(g, '#fff1c8', ex, y, 3.4, 4.4);
        light(g, '255,226,170', ex, y, 20, 0.6 * f);
        lampBeam(g, ex, y + 4, -y - 4, 0.06 * f, t, -sw, 0.75);
      }
    } else if (k === 'pendant') {
      const sw = Math.sin(t / 2100 + x) * 0.03;
      const ex = x + sw * 80;
      line(g, '#141416', 1.2, [[x, BM.CEIL], [ex, y - 4]]);
      ink(g, '#2a4a34', () => {
        g.moveTo(ex - 16, y + 6);
        g.quadraticCurveTo(ex - 14, y - 4, ex - 4, y - 6);
        g.lineTo(ex + 4, y - 6);
        g.quadraticCurveTo(ex + 14, y - 4, ex + 16, y + 6);
        g.closePath();
      }, 1.1);
      oval(g, 'rgba(255,240,200,.95)', ex, y + 6.4, 7, 2);
      light(g, '255,214,150', ex, y + 8, 26, 0.5 * f);
      lampBeam(g, ex, y + 8, -y - 8, 0.1 * f, t, -sw, 1);
    } else if (k === 'sconce') {
      ink(g, '#e8dcc0', () => {
        g.moveTo(x - 7, y);
        g.lineTo(x - 4, y - 12);
        g.lineTo(x + 4, y - 12);
        g.lineTo(x + 7, y);
        g.closePath();
      }, 0.8);
      g.fillStyle = 'rgba(255,214,150,.75)';
      g.fillRect(x - 5, y - 10, 10, 9);
      light(g, '255,200,140', x, y - 6, 28, 0.45 * f);
      light(g, '255,190,120', x, y - 30, 22, 0.12 * f, 36);
    } else if (k === 'std') {
      light(g, '255,200,130', x, y + 4, 24, 0.5 * f);
    }
  }
  if (near(1790, camX, 640)) {
    const fl = 0.7 + 0.3 * Math.sin(t / 90) * Math.sin(t / 37);
    light(g, '255,130,50', 1792, -37, 26, 0.45 * fl, 8);
    light(g, '255,150,70', 1790, -30, 120, 0.08 * fl, 30);
  }
  if (near(5000, camX, 700)) {
    // Moonlight down through the window's bars, dust turning in it.
    const [w0, w1, wt, wb] = WINDOW;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.05;
    g.fillStyle = '#9ab0e0';
    g.beginPath();
    g.moveTo(w0, wb);
    g.lineTo(w1, wt + 10);
    g.lineTo(w1 - 130, 0);
    g.lineTo(w0 - 210, 0);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    for (let i = 0; i < 18; i++) {
      const s = (i * 0.6180339) % 1;
      const d = (s + t * 0.00004 * (1 + s)) % 1;
      const x = mix(w0 + 20, w0 - 150, d) + Math.sin(t / 1700 + i) * 10 + ((i * 0.7548776) % 1) * 60;
      const y = mix(wb, -10, d);
      g.fillStyle = `rgba(210,225,255,${(0.35 * Math.sin(d * Math.PI)).toFixed(3)})`;
      g.fillRect(x, y, 0.9, 0.9);
    }
    g.restore();
  }
}
// The near plane: the doorways' jambs going past faster than the room, a few near things along the bottom and from the top, dark with a
// rim of their room's light so they read as near, never as holes.
const NEAR_TOP = [[880, 'onions'], [1980, 'ladle'], [2620, 'hook'], [4980, 'sheet'], [6460, 'pipe'], [7300, 'chain']];
const NEAR_BOT = [[420, 'casks'], [1110, 'sacks'], [1860, 'pot'], [2780, 'crate'], [3500, 'bench'], [4300, 'chair'], [5200, 'basket'], [5700, 'crates'], [6650, 'coal'], [7440, 'coal']];
export function drawBasementFront(g, camX, top) {
  const P = 0.35;
  const at = (x) => x + (x - camX) * P;
  for (const x of WALLS) {
    const sx = at(x);
    if (Math.abs(sx - camX) > 900) continue;
    g.fillStyle = '#070506';
    g.fillRect(sx - 9, top - 300, 18, 700);
    g.fillStyle = 'rgba(255,220,170,.09)';
    g.fillRect(sx + (sx < camX ? 8 : -9), top - 300, 1.2, 700);
  }
  for (const [x, k] of NEAR_TOP) {
    const sx = at(x);
    if (Math.abs(sx - camX) > 900) continue;
    g.fillStyle = '#060405';
    if (k === 'onions') for (let j = 0; j < 6; j++) oval(g, '#060405', sx + (j % 2 ? 4 : -4), top + 10 + j * 9, 5, 4.4);
    else if (k === 'ladle') {
      g.fillRect(sx - 1, top - 40, 2, 70);
      oval(g, '#060405', sx, top + 34, 7, 5);
    } else if (k === 'hook') {
      g.fillRect(sx - 1.5, top - 40, 3, 60);
      g.strokeStyle = '#060405';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(sx + 5, top + 24, 6, Math.PI, Math.PI * 2.6);
      g.stroke();
    } else if (k === 'sheet') {
      g.beginPath();
      g.moveTo(sx - 30, top - 40);
      g.lineTo(sx + 30, top - 40);
      g.quadraticCurveTo(sx + 26, top + 30, sx + 34, top + 46);
      g.lineTo(sx - 26, top + 40);
      g.closePath();
      g.fill();
    } else if (k === 'pipe') g.fillRect(sx - 9, top - 300, 18, 700);
    else if (k === 'chain') for (let j = 0; j < 10; j++) oval(g, '#060405', sx, top - 20 + j * 6, 2, 3.4);
  }
  for (const [x, k] of NEAR_BOT) {
    const sx = at(x);
    if (Math.abs(sx - camX) > 900) continue;
    g.fillStyle = '#060405';
    const y = 12;
    g.beginPath();
    if (k === 'casks' || k === 'pot') {
      g.ellipse(sx, y + 22, 34, 30, 0, 0, TAU);
      g.ellipse(sx + 40, y + 28, 28, 26, 0, 0, TAU);
    } else if (k === 'sacks' || k === 'coal') {
      g.moveTo(sx - 50, y + 60);
      g.quadraticCurveTo(sx - 30, y - 8, sx, y + 2);
      g.quadraticCurveTo(sx + 30, y - 12, sx + 52, y + 60);
    } else if (k === 'chair') {
      g.rect(sx - 20, y + 4, 40, 6);
      g.rect(sx + 14, y - 40, 6, 60);
      g.rect(sx - 20, y + 4, 5, 60);
    } else if (k === 'bench') g.rect(sx - 50, y + 6, 100, 8);
    else g.rect(sx - 34, y - 2, 68, 70);
    g.fill();
    g.fillStyle = 'rgba(255,220,170,.07)';
    g.fillRect(sx - 30, y - 2, 60, 1);
  }
}
// Rats along the floor: one bolts off ahead of you when you come near, into a crack, gone.
const RATS = [560, 1180, 2066, 3070, 4470, 5480, 6130, 7300];
export function makeRats() {
  const rats = RATS.map((x) => ({ x, run: -1 }));
  return {
    step(dt, meX) {
      for (const r of rats) {
        if (r.run < 0 && meX > r.x - 210) r.run = 0;
        if (r.run >= 0 && r.run < 900) {
          r.run += dt;
          r.x += 300 * (dt / 1000);
        }
      }
    },
    reset(fromX) {
      rats.forEach((r, i) => {
        if (RATS[i] >= fromX) Object.assign(r, { x: RATS[i], run: -1 });
      });
    },
    draw(g, t) {
      for (const r of rats) {
        if (r.run >= 900) continue;
        const a = r.run < 0 ? 1 : 1 - Math.max(0, (r.run - 600) / 300);
        g.save();
        g.globalAlpha = a;
        const hop = r.run >= 0 ? Math.abs(Math.sin(r.run / 40)) * 2 : 0;
        const sniff = r.run < 0 ? Math.sin(t / 90) * 0.6 : 0;
        ink(g, '#2a2420', () => g.ellipse(r.x, -4 - hop, 7, 3.6, 0, 0, TAU), 0.7);
        ink(g, '#2a2420', () => g.ellipse(r.x + 6 + sniff, -5 - hop, 3.4, 2.4, 0.2, 0, TAU), 0.6);
        oval(g, '#3a302a', r.x + 3, -8 - hop, 1.6, 1.6);
        oval(g, 'rgba(255,220,160,.8)', r.x + 7 + sniff, -6 - hop, 0.6, 0.6);
        line(g, '#4a3a34', 0.7, [[r.x - 7, -3 - hop], [r.x - 14, -2 + Math.sin(t / 120) * 2], [r.x - 19, -4]]);
        g.restore();
      }
    },
  };
}
