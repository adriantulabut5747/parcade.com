// The Grand Hotel's front (Dec 5, Adrian: "the hotel should be facing here ... a new front face ... keep the sign GRAND HOTEL ... make
// this the most coolest building ever ... mysterious ... dont add humans"; of my three he picked the black Deco tower, and the sign GRAND
// over HOTEL, the same sign the roof scene shows from behind). Seen from the get-off's cliff foot (hotelcliff.js), over the rim.
// The same building as factory.js's back: five storeys of STOREY, FACADE_W wide, its roof things (tank, motor house, chimney, mast) the
// back's mirrored, the sign where the roof has it, which from here is left of the middle. So the front is built round the sign's axis:
// a tower bay under it (the doors at its foot, a tall glass slot up its middle to the War Room storey, a stepped crown the sign stands
// over), a lower wing to its right, a narrow one to its left. Dark stone, gold inlay up every pier, steel windows, a terrace on the
// cliff's edge. Few lights: the slot's foot (the lobby), four windows, the doors' fan, two lamps; the sign's bulbs.
// Every shape, colour, number, which windows are lit, the crown relief (the Boss's mark from his crates) mine, unseen.
// Dec 5, later (Adrian: the shot "so boring and dead", make people curious, want to go there; of my three he picked C "The Secret
// Floor" with A's searchlights): two searchlights on a railed platform on the roof left of HOTEL's H (his place), worked by hand (his:
// "make it look like people are using 2"; they're going on the roof for the climb later): holds, slow pans, a jerk and a correction,
// one swings down onto the camera and flares it. C (mine, unseen): the War Room's glass lantern on the roof turning a cold gold, its
// flash when it faces us; a blind that drops in one lit window as the camera arrives (`blind`); the cellar's warm breath off a vent on
// the terrace; the sign and the doors' light lying on the snow. Every shape, number and timing mine.
import { sprite, stamp } from './heroes.js';
import { seeded, vgrad, hgrad, glow } from './paint.js';
import { FACADE_W, STOREY, FLOORS, ROOF, ON, NEON, SIGN, SIGN_ROWS, paintRoofOnly } from './factory.js';

const W = FACADE_W;
const TAU = Math.PI * 2;
const GOLD = '#c9a24a';
const GOLD_LIT = '#e8c878';
const SNOW = '#c3cfe2';
// The sign's axis from the front, and its columns' middles.
const STEP = NEON.w / 5;
export const SIGN_L = W - NEON.x - NEON.w;
export const AXIS = SIGN_L + NEON.w / 2;
export const signCol = (i) => SIGN_L + STEP * (i + 0.5);
// The tower bay under the sign, its stepped crown (each step's half width and top), the wings' attic.
const TOWER = [AXIS - 222, AXIS + 222];
const CROWN = [[222, ON - 22], [170, ON - 28], [116, ON - 34], [62, ON - 40]];
const ATTIC = ON - 20;
// Window bays: [x0, x1] per bay, left wing, the tower's two each side of the slot, the right wing.
const SLOT = [AXIS - 40, AXIS + 40];
const BAYS = [
  [62, 140],
  [TOWER[0] + 22, TOWER[0] + 96], [TOWER[0] + 112, SLOT[0] - 20],
  [SLOT[1] + 20, TOWER[1] - 112], [TOWER[1] - 96, TOWER[1] - 22],
];
for (let x = TOWER[1] + 46; x + 96 < W - 50; x += 128) BAYS.push([x, x + 96]);
// Lit windows: [storey 2-5, bay]; the War Room's drapes on the top storey (one gap lit). The one that dims now and then is LIT[1].
export const LIT = [[3, 1], [4, 6], [3, 5], [4, 8]];
// Dec 5, latest (his pick B): storeys 1-2 one ballroom, a tall arched window in every bay but the two beside the portal (BALL; how
// bright each is, BALL_LIT); the tower stands forward by SIDE, its right side face showing.
const BALL = [0, 1, 4, 5, 6, 7, 8];
const BALL_LIT = [0.7, 1, 0.55, 0.85, 1, 0.6, 0.8];
const BALL_SPRING = -166;
const ballBox = (b) => {
  const [x0, x1] = BAYS[b];
  return { x: x0 + 6, w: x1 - x0 - 12 };
};
const SIDE = 34;
const storeyTop = (s) => -STOREY * s;
const winBox = (s, b) => {
  const [x0, x1] = BAYS[b];
  const top = storeyTop(s) + 18;
  return { x: x0 + 6, y: top, w: x1 - x0 - 12, h: 70 };
};
// Where the live light goes, in the sprite's units: windows, the slot's foot, the doors, the lamps.
export const GLOWS = {
  wins: LIT.map(([s, b]) => winBox(s, b)),
  lobby: [AXIS, -150],
  doors: [AXIS, -84],
  lamps: [AXIS - 128, AXIS + 128].map((x) => [x, -60]),
};
export const BOX = [-40, SIGN.top - 80, W + 80, -(SIGN.top - 80) + 100];
// The searchlights' platform on the left wing's roof (its deck's top, its ends), each lamp's pivot; the lantern on the right of the
// tower (its middle, the glass's top and foot); the window whose blind drops (LIT[0]); the cellar vent on the terrace.
const DECK = { y: ATTIC - 22, x0: 46, x1: 150 };
const LAMP = [[72, DECK.y - 30], [124, DECK.y - 30]];
const LANT = { x: TOWER[1] + 90, top: ATTIC - 50, foot: ATTIC - 12 };
const VENT = [W - 250, -24];

function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
const rect = (g, x, y, w, h, fill) => ((g.fillStyle = fill), g.fillRect(x, y, w, h));
const stroke = (g, c, lw, pts) => {
  g.strokeStyle = c;
  g.lineWidth = lw;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.stroke();
};
// Snow lying on a ledge from x0 to x1 at y: a lip that swells and thins (never one even bar), lit along its top, its shadow under it,
// short icicles here and there.
function snowLip(g, r, x0, x1, y, d = 3, ice = true) {
  const n = Math.max(2, Math.round((x1 - x0) / 6));
  const lift = (u) => Math.max(0, Math.sin(Math.PI * u)) ** 0.6 * d * (0.7 + 0.3 * Math.sin(u * 9 + x0));
  g.fillStyle = 'rgba(4,6,12,.4)';
  g.fillRect(x0, y, x1 - x0, 2.2);
  g.beginPath();
  g.moveTo(x0 - 1, y + 0.8);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    g.lineTo(x0 + (x1 - x0) * u, y - lift(u));
  }
  g.lineTo(x1 + 1, y + 0.8);
  g.closePath();
  g.fillStyle = SNOW;
  g.fill();
  g.strokeStyle = 'rgba(244,248,255,.75)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 1; i < n; i++) {
    const u = i / n;
    g.lineTo(x0 + (x1 - x0) * u, y - lift(u) + 0.3);
  }
  g.stroke();
  if (!ice) return;
  g.fillStyle = 'rgba(190,206,232,.55)';
  for (let x = x0 + 3 + r() * 8; x < x1 - 3; x += 7 + r() * 16) {
    const l = 2 + r() * 6;
    g.beginPath();
    g.moveTo(x - 1, y + 0.8);
    g.lineTo(x + 1, y + 0.8);
    g.lineTo(x, y + 0.8 + l);
    g.fill();
  }
}
// A pier: dark stone, the moon down its left edge, its right in shade, two gold inlay lines the full height.
function pier(g, x0, x1, top, bot, inlay = true) {
  const w = x1 - x0;
  rect(g, x0, top, w, bot - top, '#262a33');
  rect(g, x0, top, Math.min(3, w * 0.2), bot - top, 'rgba(150,170,210,.2)');
  rect(g, x1 - Math.min(5, w * 0.3), top, Math.min(5, w * 0.3), bot - top, 'rgba(4,6,12,.38)');
  if (!inlay || w < 14) return;
  for (const ix of [x0 + 4, x1 - 5.5]) rect(g, ix, top + 4, 1.2, bot - top - 4, 'rgba(201,162,74,.5)');
  rect(g, x0 + 4, top + 4, 0.5, bot - top - 4, 'rgba(255,230,170,.35)');
}
// A Deco spandrel between two windows: a sunk panel, three nested chevrons in gold, its top caught by the moon.
function spandrel(g, x0, x1, y0, y1) {
  rect(g, x0, y0, x1 - x0, y1 - y0, '#14171e');
  rect(g, x0, y0, x1 - x0, 1.4, 'rgba(4,6,12,.6)');
  rect(g, x0, y1 - 1, x1 - x0, 1, 'rgba(150,170,210,.14)');
  const cx = (x0 + x1) / 2;
  const h = y1 - y0;
  for (let k = 0; k < 3; k++) {
    const dw = (x1 - x0) * (0.38 - k * 0.1);
    const yy = y0 + h * (0.28 + k * 0.12);
    stroke(g, `rgba(201,162,74,${0.42 - k * 0.08})`, 1, [[cx - dw, yy], [cx, yy + h * 0.32], [cx + dw, yy]]);
  }
}
// A steel window in a deep reveal: dark glass with the moon's sheen, or lit (a lamp's warmth, a blind half down, the drapes' edges;
// nobody in it). Bronze mullions, a stone sill under snow.
function windowAt(g, r, w, lit, drapes = false) {
  const { x, y, w: ww, h } = w;
  rect(g, x - 3, y - 3, ww + 6, h + 6, '#0d1016');
  if (lit) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#f6c77e'], [0.5, '#e5a456'], [1, '#b8763a']]);
    g.fillRect(x, y, ww, h);
    if (drapes) {
      // The War Room: heavy drapes drawn, a hand's width of light between them.
      rect(g, x, y, ww / 2 - 4, h, '#2a1712');
      rect(g, x + ww / 2 + 4, y, ww / 2 - 4, h, '#2a1712');
      for (let k = 0; k < 4; k++) rect(g, x + 3 + k * ((ww / 2 - 8) / 4), y, 1, h, 'rgba(0,0,0,.35)');
      for (let k = 0; k < 4; k++) rect(g, x + ww / 2 + 7 + k * ((ww / 2 - 8) / 4), y, 1, h, 'rgba(0,0,0,.35)');
      rect(g, x + ww / 2 - 4, y, 1, h, 'rgba(255,220,160,.6)');
    } else {
      // A blind a third down, a lampshade's silhouette low in the room, the far wall's corner.
      rect(g, x, y, ww, h * 0.32, '#c08542');
      rect(g, x, y + h * 0.32, ww, 1.2, 'rgba(60,30,10,.5)');
      rect(g, x + ww * 0.62, y + h * 0.32, 1, h * 0.68, 'rgba(90,50,20,.25)');
      poly(g, [[x + ww * 0.22, y + h * 0.66], [x + ww * 0.36, y + h * 0.66], [x + ww * 0.4, y + h * 0.78], [x + ww * 0.18, y + h * 0.78]], 'rgba(120,64,24,.55)');
      rect(g, x + ww * 0.285, y + h * 0.78, 1.4, h * 0.22, 'rgba(90,50,20,.5)');
    }
  } else {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#18202e'], [0.55, '#0c111b'], [1, '#090c13']]);
    g.fillRect(x, y, ww, h);
    // The moon's sheen: one soft diagonal across the upper left.
    poly(g, [[x, y + h * 0.1], [x + ww * 0.45, y], [x + ww * 0.7, y], [x, y + h * 0.55]], 'rgba(130,152,196,.1)');
  }
  // The reveal's shadow along its top and right (the moon is up on the left).
  rect(g, x, y, ww, 4, 'rgba(0,0,0,.45)');
  rect(g, x + ww - 3, y, 3, h, 'rgba(0,0,0,.35)');
  // Mullions: one up the middle, a transom, three thin bars in the head.
  const mc = lit ? '#4a3418' : '#5e4a2c';
  rect(g, x + ww / 2 - 1, y, 2, h, mc);
  rect(g, x, y + h * 0.3, ww, 1.6, mc);
  for (let k = 1; k < 4; k++) rect(g, x + (ww * k) / 4 - 0.4, y, 0.8, h * 0.3, mc);
  rect(g, x - 3, y - 3, 1.2, h + 6, 'rgba(150,170,210,.22)');
  // The sill.
  rect(g, x - 6, y + h + 2, ww + 12, 4, '#2e333d');
  rect(g, x - 6, y + h + 6, ww + 12, 1.5, 'rgba(0,0,0,.5)');
  snowLip(g, r, x - 6, x + ww + 6, y + h + 2, 2.6);
}

// The sign from the front: the lattice behind, then each letter a box: its return (depth) in shade, its gold face packed with bulbs,
// snow on every upward face. Lit, the halo is live (drawFrontLive).
function frontSign(g, r) {
  const base = SIGN.base;
  const top = SIGN.top;
  const x0 = SIGN_L;
  const x1 = SIGN_L + NEON.w;
  const mid = base - SIGN.row + 2;
  // The lattice seen through the letters' gaps: posts, chords, braces, dark against the halo.
  for (let k = 0; k <= 10; k++) stroke(g, '#1c1f25', 2.2, [[x0 + (NEON.w * k) / 10, ON - 4], [x0 + (NEON.w * k) / 10, top + 4]]);
  for (const y of [base + 2, mid, top + 4]) stroke(g, '#20232a', 2.4, [[x0, y], [x1, y]]);
  for (let k = 0; k < 10; k++) stroke(g, '#1a1d22', 1.2, [[x0 + (NEON.w * k) / 10, base + 2], [x0 + (NEON.w * (k + 1)) / 10, mid]]);
  for (let k = 0; k < 10; k += 2) stroke(g, '#1a1d22', 1.2, [[x0 + (NEON.w * k) / 10, mid], [x0 + (NEON.w * (k + 1)) / 10, top + 4]]);
  // The catwalks under each row: a channel, its grating's lit edge.
  for (const y of [base + 2, mid]) {
    rect(g, x0 - 8, y, NEON.w + 16, 4, '#191c21');
    rect(g, x0 - 8, y, NEON.w + 16, 0.8, 'rgba(255,214,150,.3)');
  }
  g.save();
  g.font = `900 ${SIGN.font}px Sora, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  SIGN_ROWS.forEach((letters, row) => {
    const by = base - (1 - row) * SIGN.row;
    for (let i = 0; i < letters.length; i++) {
      const cx = signCol(i);
      const L = letters[i];
      // The return: the box's depth, down and right, in shade; its far edge warm from the bulbs.
      g.fillStyle = '#16120c';
      for (let d = 3; d >= 1; d--) g.fillText(L, cx + d, by + d * 0.7);
      g.fillStyle = 'rgba(255,190,110,.25)';
      g.fillText(L, cx + 3.4, by + 2.6);
      // Snow on its tops: the glyph lifted, so only its upward faces show over the face.
      g.fillStyle = SNOW;
      g.fillText(L, cx, by - 2.2);
      // The face: dark gold, bulbs on a grid inside it, a bright rim.
      g.fillStyle = '#a8792e';
      g.fillText(L, cx, by);
      g.save();
      g.beginPath();
      g.rect(cx - STEP / 2, by - SIGN.font, STEP, SIGN.font + 4);
      g.clip();
      g.globalCompositeOperation = 'source-atop';
      for (let yy = by - 2; yy > by - SIGN.font * 0.78; yy -= 6.4)
        for (let xx = cx - STEP / 2 + ((Math.round(yy) / 6.4) % 2 ? 3.2 : 0); xx < cx + STEP / 2; xx += 6.4) {
          g.fillStyle = 'rgba(255,236,190,.95)';
          g.beginPath();
          g.arc(xx, yy, 1.5, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(255,214,140,.35)';
          g.beginPath();
          g.arc(xx, yy, 2.8, 0, TAU);
          g.fill();
        }
      g.restore();
      g.strokeStyle = 'rgba(70,46,14,.9)';
      g.lineWidth = 1.2;
      g.strokeText(L, cx, by);
    }
  });
  g.restore();
}

// The searchlights' platform: a steel deck on legs over the roof, a rail along its front, a ladder down its left end, each lamp's
// pedestal and yoke (the drums are live: they turn). Snow on the deck and the rail.
function lampDeck(g, r) {
  const { y, x0, x1 } = DECK;
  for (const x of [x0 + 6, (x0 + x1) / 2, x1 - 8]) rect(g, x, y, 3, ATTIC - y + 4, '#1c1f26');
  stroke(g, '#1a1d23', 1, [[x0 + 6, ATTIC], [(x0 + x1) / 2 + 3, y + 3], [x1 - 8, ATTIC]]);
  for (let k = 0; k < 4; k++) stroke(g, '#252830', 1.4, [[x0 - 8 + k * 0.5, ATTIC + 2 - k * 6.5], [x0 - 2 + k * 0.5, ATTIC + 2 - k * 6.5]]);
  stroke(g, '#2a2d34', 1.2, [[x0 - 9, ATTIC + 4], [x0 - 6, y - 12]]);
  stroke(g, '#2a2d34', 1.2, [[x0 - 1, ATTIC + 4], [x0 + 2, y - 12]]);
  rect(g, x0, y, x1 - x0, 4, '#23262e');
  rect(g, x0, y + 4, x1 - x0, 1.4, 'rgba(0,0,0,.5)');
  snowLip(g, r, x0, x1, y, 2.6);
  for (const [lx, ly] of LAMP) {
    rect(g, lx - 6, y - 4, 12, 4, '#2a2d34');
    rect(g, lx - 2, ly + 6, 4, y - ly - 10, '#1e2128');
    rect(g, lx - 2, ly + 6, 1, y - ly - 10, 'rgba(150,170,210,.25)');
    // The yoke's fork either side of the drum's pivot.
    stroke(g, '#2c2f37', 2.2, [[lx - 13, ly - 2], [lx - 13, ly + 7], [lx + 13, ly + 7], [lx + 13, ly - 2]]);
  }
  // The rail in front, chest high on a man (the lamps' feet behind it).
  for (let x = x0; x <= x1; x += 13) rect(g, x, y - 15, 1.6, 15, '#2a2d34');
  rect(g, x0 - 1, y - 16, x1 - x0 + 2, 2, '#30343c');
  rect(g, x0 - 1, y - 8, x1 - x0 + 2, 1.2, '#262a31');
  snowLip(g, r, x0 - 1, x1 + 1, y - 16, 1.6, false);
}

// The War Room's glass lantern on the roof: a stone drum, eight bronze-ribbed panes (dark glass; the turning light inside is live), a
// lead cap, a gold finial. Its foot goes behind the attic.
function lantern(g, r) {
  const { x, top, foot } = LANT;
  const hw = 24;
  rect(g, x - hw - 6, foot, hw * 2 + 12, 16, '#22262e');
  rect(g, x - hw - 6, foot, hw * 2 + 12, 1.2, 'rgba(201,162,74,.6)');
  snowLip(g, r, x - hw - 7, x + hw + 7, foot, 3, false);
  g.fillStyle = vgrad(g, top, foot, [[0, '#1c2433'], [1, '#0e131d']]);
  g.fillRect(x - hw, top, hw * 2, foot - top);
  // Ribs: the middle ones wide apart, the side ones bunched (the octagon turning away).
  for (const u of [-1, -0.92, -0.7, -0.38, 0, 0.38, 0.7, 0.92, 1]) rect(g, x + u * hw - 0.8, top, 1.6, foot - top, '#5e4a2c');
  rect(g, x - hw, top + (foot - top) * 0.55, hw * 2, 1.2, '#5e4a2c');
  poly(g, [[x - hw, top + 6], [x - hw * 0.4, top], [x - hw * 0.1, top], [x - hw, top + 22]], 'rgba(130,152,196,.12)');
  // The cap: a shallow ogee dome in lead, its rim gold, the finial.
  rect(g, x - hw - 3, top - 3, hw * 2 + 6, 3, '#30343c');
  rect(g, x - hw - 3, top - 1, hw * 2 + 6, 1, GOLD);
  g.fillStyle = '#262a32';
  g.beginPath();
  g.moveTo(x - hw - 1, top - 3);
  g.quadraticCurveTo(x - hw * 0.9, top - 22, x, top - 26);
  g.quadraticCurveTo(x + hw * 0.9, top - 22, x + hw + 1, top - 3);
  g.fill();
  snowLip(g, r, x - hw * 0.8, x + hw * 0.6, top - 19, 3.4, false);
  rect(g, x - 1, top - 38, 2, 12, GOLD);
  g.fillStyle = GOLD_LIT;
  g.beginPath();
  g.arc(x, top - 39, 2.4, 0, TAU);
  g.fill();
}

// The beam, baked once pointing along +x from the lens: three nested cones so its edges are soft, fading out along its length.
export const beamSprite = () =>
  sprite('hf-beam', [0, -110, 1000, 220], (g) => {
    for (const [w, a] of [[1, 0.35], [0.66, 0.45], [0.34, 0.6]]) {
      const f = g.createLinearGradient(0, 0, 1000, 0);
      f.addColorStop(0, `rgba(255,244,222,${a})`);
      f.addColorStop(0.35, `rgba(240,236,226,${a * 0.45})`);
      f.addColorStop(1, 'rgba(230,232,240,0)');
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, -5 * w - 2);
      g.lineTo(1000, -110 * w);
      g.lineTo(1000, 110 * w);
      g.lineTo(0, 5 * w + 2);
      g.closePath();
      g.fill();
    }
  });
// Each lamp worked by a man: [screen angle (-PI/2 straight up), toward the camera 0-1, ms to get there, ms held]. Both loops 24 s. A
// pans the valley, jerks, corrects, sweeps over the sign and swings down onto us; B searches the sky right, crosses A, checks the cliff.
const AIMS = [
  [[-1.95, 0, 0, 2400], [-2.62, 0, 2600, 1500], [-2.78, 0, 700, 600], [-2.7, 0, 400, 1400], [-1.3, 0, 3400, 1800], [-1.62, 0.95, 1300, 1700], [-1.85, 0, 1200, 3500]],
  [[-1.1, 0, 0, 3000], [-0.75, 0, 2800, 1200], [-1.45, 0, 2200, 2400], [-2.25, 0, 3000, 900], [-2.4, 0, 500, 1800], [-1.2, 0, 3600, 2600]],
];
const AIM_LOOP = AIMS.map((l) => l.reduce((s, k) => s + k[2] + k[3], 0));
function aimOf(i, now) {
  const list = AIMS[i];
  let u = (((now + i * 9100) % AIM_LOOP[i]) + AIM_LOOP[i]) % AIM_LOOP[i];
  for (let j = 0; j < list.length; j++) {
    const [a, tilt, mv, hold] = list[j];
    const [pa, pt] = list[(j + list.length - 1) % list.length];
    if (u < mv + hold) {
      // Cranked by hand: an ease over, a little past, and back; while held, the man's small hunting.
      const p = Math.min(1, u / Math.max(1, mv));
      const e = p * p * (3 - 2 * p);
      const over = Math.sin(Math.PI * Math.max(0, (p - 0.6) / 0.4)) * 0.07 * (a - pa);
      const hunt = 0.014 * Math.sin(now / 530 + i * 2) + 0.007 * Math.sin(now / 170 + i);
      return [pa + (a - pa) * e + over + hunt, pt + (tilt - pt) * e];
    }
    u -= mv + hold;
  }
  return [list[0][0], 0];
}

// The arch of a ballroom window as a path: up its sides from y1 to the spring, round the top.
function archPath(g, x, w, y1, grow = 0) {
  const rr = w / 2 + grow;
  g.beginPath();
  g.moveTo(x - grow, y1);
  g.lineTo(x - grow, BALL_SPRING);
  g.arc(x + w / 2, BALL_SPRING, rr, Math.PI, 0);
  g.lineTo(x + w + grow, y1);
  g.closePath();
}
// A ballroom window: a deep stone reveal, gold glass lit from inside (lit 0-1), a chandelier hanging in its head, heavy drapes caught
// back at its sides, the glazing in bronze (fan bars in the arch), a gold keystone. Nobody in it.
function ballWindow(g, r, { x, w }, i) {
  const lit = BALL_LIT[i];
  const y1 = -4;
  const cx = x + w / 2;
  archPath(g, x, w, y1, 5);
  g.fillStyle = '#0c0f15';
  g.fill();
  archPath(g, x, w, y1);
  g.save();
  g.clip();
  g.fillStyle = vgrad(g, BALL_SPRING - w / 2, y1, [[0, '#5a3a18'], [0.3, '#c98a42'], [0.75, '#e8b060'], [1, '#8a5a26']]);
  g.fillRect(x, BALL_SPRING - w / 2, w, y1 - BALL_SPRING + w / 2);
  g.fillStyle = `rgba(10,8,6,${(0.75 * (1 - lit)).toFixed(3)})`;
  g.fillRect(x, BALL_SPRING - w / 2, w, y1 - BALL_SPRING + w / 2);
  // The far wall's pilasters and the floor's shine, faint.
  for (const u of [0.18, 0.82]) rect(g, x + w * u - 2, BALL_SPRING - 10, 4, y1 - BALL_SPRING + 10, 'rgba(90,52,18,.35)');
  rect(g, x, -44, w, 2, 'rgba(255,230,170,.25)');
  // The chandelier: a dark crown of arms, its lamps bright, a chain up into the arch.
  const ky = BALL_SPRING - 4;
  rect(g, cx - 0.6, BALL_SPRING - w / 2, 1.2, ky - BALL_SPRING + w / 2 - 6, 'rgba(40,24,10,.8)');
  g.fillStyle = 'rgba(40,24,10,.85)';
  g.beginPath();
  g.ellipse(cx, ky, w * 0.3, 5, 0, 0, Math.PI);
  g.fill();
  poly(g, [[cx - 4, ky - 8], [cx + 4, ky - 8], [cx + 2, ky + 9], [cx - 2, ky + 9]], 'rgba(40,24,10,.85)');
  for (let k = -3; k <= 3; k++) {
    g.fillStyle = 'rgba(255,240,200,.95)';
    g.beginPath();
    g.arc(cx + k * w * 0.09, ky - 1 + Math.abs(k) * 0.6, 1.5, 0, TAU);
    g.fill();
  }
  // The drapes: dark bronze cloth caught back at each side, a swag across the head.
  for (const sd of [-1, 1]) {
    const ex = sd < 0 ? x : x + w;
    g.fillStyle = '#24160d';
    g.beginPath();
    g.moveTo(ex, BALL_SPRING - w / 2);
    g.lineTo(ex + sd * -w * 0.24, BALL_SPRING - 6);
    g.quadraticCurveTo(ex + sd * -w * 0.1, -70, ex + sd * -w * 0.2, y1);
    g.lineTo(ex, y1);
    g.fill();
    rect(g, ex + sd * -w * 0.16 - 1, -80, 2, 4, GOLD);
  }
  g.restore();
  // The glazing: three bars up, transoms, the fan in the head.
  const mc = '#3e2c14';
  for (const u of [0.25, 0.5, 0.75]) rect(g, x + w * u - 0.8, BALL_SPRING, 1.6, y1 - BALL_SPRING, mc);
  for (let y = BALL_SPRING + 26; y < y1; y += 30) rect(g, x, y, w, 1.4, mc);
  rect(g, x, BALL_SPRING - 1, w, 2, mc);
  for (let k = 1; k < 6; k++) {
    const a = Math.PI + (k / 6) * Math.PI;
    stroke(g, mc, 1.2, [[cx, BALL_SPRING], [cx + Math.cos(a) * w / 2, BALL_SPRING + Math.sin(a) * w / 2]]);
  }
  g.strokeStyle = mc;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(cx, BALL_SPRING, w * 0.18, Math.PI, 0);
  g.stroke();
  // The reveal's lit left edge and shaded head, the gold keystone and the arch's gold line.
  g.strokeStyle = 'rgba(201,162,74,.55)';
  g.lineWidth = 1.2;
  archPath(g, x, w, y1, 5);
  g.stroke();
  rect(g, x - 5, BALL_SPRING, 1.2, y1 - BALL_SPRING, 'rgba(150,170,210,.22)');
  poly(g, [[cx - 6, BALL_SPRING - w / 2 - 10], [cx + 6, BALL_SPRING - w / 2 - 10], [cx + 4, BALL_SPRING - w / 2 + 2], [cx - 4, BALL_SPRING - w / 2 + 2]], GOLD);
  snowLip(g, r, cx - 7, cx + 7, BALL_SPRING - w / 2 - 10, 2, false);
}
// The penthouse along a wing, from a to c: glass set back under the attic's shadow, bronze mullions, the War Room's drapes inside with
// warm light between some; a slim rail along storey 4's ledge in front.
function penthouse(g, r, a, c) {
  const top = ROOF;
  const bot = storeyTop(4) - 3;
  rect(g, a, top, c - a, bot - top, '#0a0d14');
  g.fillStyle = vgrad(g, top, bot, [[0, '#0c1019'], [0.5, '#141b2a'], [1, '#0e131d']]);
  g.fillRect(a + 2, top + 8, c - a - 4, bot - top - 8);
  for (let x = a + 2; x < c - 8; x += 22) {
    const w = Math.min(22, c - 2 - x);
    if (r() < 0.32) {
      g.fillStyle = vgrad(g, top + 8, bot, [[0, '#7a4a1c'], [1, '#c98a46']]);
      g.fillRect(x + 3, top + 10, w - 6, bot - top - 10);
      rect(g, x + 3, top + 10, (w - 6) * 0.35, bot - top - 10, '#2a1712');
      rect(g, x + 3 + (w - 6) * 0.65, top + 10, (w - 6) * 0.35, bot - top - 10, '#2a1712');
    } else poly(g, [[x, top + 20], [x + w * 0.5, top + 8], [x + w * 0.8, top + 8], [x, top + 50]], 'rgba(130,152,196,.1)');
    rect(g, x - 0.8, top + 8, 1.6, bot - top - 8, '#5e4a2c');
  }
  rect(g, a, top + 8 + (bot - top - 8) * 0.7, c - a, 1.2, '#5e4a2c');
  g.fillStyle = vgrad(g, top, top + 22, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(a, top, c - a, 22);
  for (let x = a + 2; x < c; x += 6) rect(g, x, bot - 14, 1, 14, '#2c3038');
  rect(g, a, bot - 15, c - a, 1.6, '#3a3f48');
  rect(g, a, bot - 15, c - a, 0.6, 'rgba(201,162,74,.5)');
  snowLip(g, r, a, c, bot - 15, 1.4, false);
}
// The tower's right side face, standing forward of the wing: its front's stone carried round the corner, in shade, the top receding a
// little, every floor's course and the ballroom's gold head going round with it; the crown's steps the same.
function towerSide(g, r) {
  const x0 = TOWER[1] + 6;
  const x1 = x0 + SIDE;
  const top = CROWN[0][1];
  g.fillStyle = vgrad(g, top, 0, [[0, '#13161c'], [1, '#0b0d11']]);
  g.beginPath();
  g.moveTo(x0, top);
  g.lineTo(x1, top + 5);
  g.lineTo(x1, 0);
  g.lineTo(x0, 0);
  g.fill();
  rect(g, x0, top, 1.6, -top, 'rgba(201,162,74,.45)');
  for (const s of [1, 2, 3, 4]) {
    const y = storeyTop(s);
    poly(g, [[x0, y - 3], [x1, y - 2], [x1, y + 1], [x0, y + 1]], '#252931');
    if (s === 2) rect(g, x0, y - 3, SIDE, 1, 'rgba(201,162,74,.4)');
    snowLip(g, r, x0, x1, y - 3, 1.4, false);
  }
  // A slit window per storey up the side, dark.
  for (let s = 3; s <= FLOORS; s++) {
    rect(g, x0 + 12, storeyTop(s) + 24, 9, 58, '#06080c');
    rect(g, x0 + 12, storeyTop(s) + 24, 9, 2, 'rgba(0,0,0,.6)');
  }
  rect(g, x0, ROOF - 10, SIDE, 2, 'rgba(201,162,74,.45)');
  snowLip(g, r, x0, x1, top, 2.6);
}

// The doors at the tower's foot: a tall portal stepping in three times (gold on every step's edge), bronze doors, a sunburst fan over
// them lit from inside, a flat canopy under snow, sconces either side.
function portal(g, r) {
  const cx = AXIS;
  const steps = [[78, -118], [66, -112], [54, -106]];
  for (const [i, [hw, top]] of steps.entries()) {
    rect(g, cx - hw, top, hw * 2, -top, i % 2 ? '#1b1e25' : '#22262e');
    rect(g, cx - hw, top, 1.2, -top, 'rgba(201,162,74,.55)');
    rect(g, cx + hw - 1.2, top, 1.2, -top, 'rgba(201,162,74,.4)');
    rect(g, cx - hw, top, hw * 2, 1.2, 'rgba(201,162,74,.55)');
    rect(g, cx + hw - 6, top, 6, -top, 'rgba(0,0,0,.3)');
  }
  // The opening: the fan over the doors.
  const ow = 42;
  const fy = -74;
  g.fillStyle = vgrad(g, -100, fy, [[0, '#7a4c1e'], [1, '#e6a95a']]);
  g.fillRect(cx - ow, -100, ow * 2, 100 + fy);
  g.save();
  g.beginPath();
  g.rect(cx - ow, -100, ow * 2, 100 + fy);
  g.clip();
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI + (k / 12) * Math.PI;
    stroke(g, '#3a2810', 1.6, [[cx, fy], [cx + Math.cos(a) * 60, fy + Math.sin(a) * 60]]);
  }
  for (const rr of [10, 20]) {
    g.strokeStyle = '#3a2810';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(cx, fy, rr, Math.PI, 0);
    g.stroke();
  }
  g.restore();
  rect(g, cx - ow, fy, ow * 2, 2.4, '#4a3418');
  // The doors: two bronze leaves, gold bars, the light along their meeting and under them.
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? cx - ow : cx;
    g.fillStyle = hgrad(g, x0, x0 + ow, s < 0 ? [[0, '#2a1f12'], [1, '#3e2e18']] : [[0, '#36281a'], [1, '#22190f']]);
    g.fillRect(x0, fy + 2.4, ow, -fy - 2.4);
    for (let k = 1; k < 4; k++) rect(g, x0 + (ow * k) / 4, fy + 8, 1, -fy - 14, 'rgba(201,162,74,.45)');
    rect(g, x0 + 4, fy + 6, ow - 8, 0.8, 'rgba(201,162,74,.5)');
    rect(g, x0 + 4, -10, ow - 8, 0.8, 'rgba(201,162,74,.4)');
    rect(g, s < 0 ? cx - 6 : cx + 3, -42, 3, 10, GOLD);
  }
  rect(g, cx - 0.8, fy + 2.4, 1.6, -fy - 2.4, 'rgba(255,200,120,.75)');
  rect(g, cx - ow, -1.4, ow * 2, 1.4, 'rgba(255,200,120,.6)');
  // The canopy: a thin flat slab on two rods, a gold edge, snow on it.
  const cy = -122;
  rect(g, cx - 96, cy, 192, 6, '#1a1d23');
  rect(g, cx - 96, cy + 4, 192, 1.2, GOLD);
  rect(g, cx - 96, cy + 6, 192, 2, 'rgba(0,0,0,.5)');
  for (const s of [-1, 1]) stroke(g, '#2a2d33', 1, [[cx + s * 90, cy], [cx + s * 60, cy - 40]]);
  snowLip(g, r, cx - 98, cx + 98, cy, 4.2);
  // Sconces: bronze bodies with a frosted shade each side of the portal.
  for (const s of [-1, 1]) {
    const sx = cx + s * 100;
    rect(g, sx - 2, -78, 4, 14, '#3a2c18');
    poly(g, [[sx - 5, -92], [sx + 5, -92], [sx + 4, -76], [sx - 4, -76]], '#f0cf8e');
    rect(g, sx - 5, -93, 10, 1.4, '#4a3418');
  }
}

// The terrace on the cliff's edge: a balustrade the whole width (its posts, rail and caps), two lamp standards by the axis, then the
// retaining wall going down into the rock.
function terrace(g, r) {
  // The retaining wall: big rough blocks, darker down to where the rock takes over.
  g.fillStyle = vgrad(g, 0, 100, [[0, '#1d212a'], [1, '#121620']]);
  g.fillRect(-30, 0, W + 60, 100);
  for (let y = 4, row = 0; y < 100; y += 18 + r() * 6, row++)
    for (let x = -30 + (row % 2) * 24 - r() * 20; x < W + 30; x += 44 + r() * 30) {
      rect(g, x, y, 1.3, 16, 'rgba(0,0,0,.35)');
      rect(g, x, y, 40, 1.1, 'rgba(0,0,0,.3)');
      rect(g, x + 1.3, y + 1.1, 1, 14, 'rgba(150,170,210,.07)');
    }
  // The balustrade: plinth, balusters, rail.
  rect(g, -20, -6, W + 40, 6, '#2a2f38');
  for (let x = -16; x < W + 16; x += 9) {
    g.fillStyle = '#262a33';
    g.beginPath();
    g.moveTo(x, -6);
    g.quadraticCurveTo(x - 2.6, -12, x, -17);
    g.lineTo(x + 4, -17);
    g.quadraticCurveTo(x + 6.6, -12, x + 4, -6);
    g.fill();
    rect(g, x, -16, 1, 10, 'rgba(150,170,210,.18)');
  }
  for (let x = -20; x < W + 20; x += 118) rect(g, x, -22, 12, 22, '#2e333d');
  rect(g, -22, -22, W + 44, 5, '#323844');
  rect(g, -22, -22, W + 44, 1, 'rgba(150,170,210,.3)');
  rect(g, -22, -17, W + 44, 1.4, 'rgba(0,0,0,.45)');
  snowLip(g, r, -22, W + 22, -22, 3.4);
  // The lamp standards: a fluted post, a globe.
  for (const lx of [AXIS - 128, AXIS + 128]) {
    rect(g, lx - 6, -30, 12, 8, '#2a2f38');
    rect(g, lx - 2, -54, 4, 26, '#20242b');
    rect(g, lx - 2, -54, 1, 26, 'rgba(201,162,74,.5)');
    g.fillStyle = '#f2d494';
    g.beginPath();
    g.arc(lx, -60, 6, 0, TAU);
    g.fill();
    rect(g, lx - 3, -67, 6, 1.6, '#3a2c18');
    snowLip(g, r, lx - 7, lx + 7, -30, 2, false);
  }
}

// The whole front, baked once: the roof things behind the attic (the back's own, mirrored), the sign, the wall and everything on it,
// the night over it, then what's lit.
export const frontSprite = () =>
  sprite('hotelfront1', BOX, (g) => {
    const r = seeded(5150);
    // Behind: the back's roof things seen from this side (paintRoofOnly: deck, tank, motor house, cowls, crates, chimney, extractor; no
    // sign, glass or skylight), mirrored, the night over them.
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    paintRoofOnly(g);
    g.restore();
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(8,12,26,.55)';
    g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
    g.restore();
    frontSign(g, r);
    lampDeck(g, r);
    lantern(g, r);
    // The wall: dark stone; the tower bay stands forward (Dec 5, latest, his pick B): a shade lighter, its right side face showing (the
    // camera is right of it in both films), its shadow thrown onto the wing past that.
    g.fillStyle = vgrad(g, ROOF, 0, [[0, '#20242c'], [0.6, '#1a1e25'], [1, '#14171d']]);
    g.fillRect(0, ROOF, W, -ROOF);
    g.fillStyle = hgrad(g, TOWER[1] + SIDE, TOWER[1] + SIDE + 70, [[0, 'rgba(0,0,0,.62)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(TOWER[1] + SIDE, ROOF, 70, -ROOF);
    g.fillStyle = vgrad(g, ROOF, 0, [[0, '#2c313b'], [1, '#1b1f26']]);
    g.fillRect(TOWER[0], ROOF, TOWER[1] - TOWER[0], -ROOF);
    rect(g, TOWER[0] - 6, ROOF, 3, -ROOF, 'rgba(150,170,210,.22)');
    // Storeys 3-4, the rooms: a window per bay per storey, a spandrel under each (storey 3's sits on the ballroom's arches).
    for (let s = 3; s <= 4; s++)
      for (let b = 0; b < BAYS.length; b++) {
        const w = winBox(s, b);
        spandrel(g, w.x - 2, w.x + w.w + 2, w.y + w.h + 9, storeyTop(s - 1) + 16);
        windowAt(g, r, w, LIT.some(([ls, lb]) => ls === s && lb === b));
      }
    // Storey 5 in the tower: the War Room's own windows, drapes drawn.
    for (let b = 1; b <= 4; b++) windowAt(g, r, winBox(5, b), true, true);
    // Storeys 1-2, the ballroom: one tall arched window per bay, gold glass, except beside the portal.
    for (const [i, b] of BALL.entries()) ballWindow(g, r, ballBox(b), i);
    for (const b of [2, 3]) {
      const [x0, x1] = BAYS[b];
      spandrel(g, x0, x1, -210, -136);
    }
    // The slot up the tower: glass storeys 3-5, warm at its foot over the portal going dark, dim warm again at the top (the War Room).
    const [s0, s1] = SLOT;
    const st = ROOF + 22;
    const sb = -140;
    rect(g, s0 - 6, st - 6, s1 - s0 + 12, sb - st + 12, '#0b0d12');
    g.fillStyle = vgrad(g, st, sb, [[0, '#6a4420'], [0.12, '#2a1c12'], [0.35, '#0e1119'], [0.72, '#121520'], [0.9, '#5a3a1c'], [1, '#c98a46']]);
    g.fillRect(s0, st, s1 - s0, sb - st);
    for (let k = 1; k < 5; k++) rect(g, s0 + ((s1 - s0) * k) / 5 - 0.8, st, 1.6, sb - st, '#3a2c18');
    for (let s = 2; s <= FLOORS; s++) {
      const y = storeyTop(s - 1) - 4;
      if (y > sb) continue;
      rect(g, s0 - 6, y - 5, s1 - s0 + 12, 9, '#1c2028');
      rect(g, s0 - 6, y - 5, s1 - s0 + 12, 1.2, GOLD);
      rect(g, s0 - 6, y + 3, s1 - s0 + 12, 1, 'rgba(0,0,0,.5)');
      snowLip(g, r, s0 - 6, s1 + 6, y - 5, 2.4);
    }
    // Fins either side of the slot, the full height, gold-edged.
    for (const x of [s0 - 18, s1 + 6]) pier(g, x, x + 12, ROOF - 8, -118);
    // Floor courses on the wings: under the penthouse, under storey 4, and the ballroom's head (no course through the ballroom).
    for (const s of [2, 3, 4]) {
      const y = storeyTop(s);
      for (const [a, c] of [[52, TOWER[0] - 6], [TOWER[1] + 6, W - 52]]) {
        rect(g, a, y - 3, c - a, s === 4 ? 6 : 4, '#292d36');
        if (s === 2) rect(g, a, y - 3, c - a, 1, GOLD);
        snowLip(g, r, a, c, y - 3, 1.8, false);
      }
    }
    // Piers between every bay and at the corners, the tower's own two broad; on the wings they stop under the penthouse's glass.
    const piers = [[0, 52], [140, 160]];
    for (let b = 1; b < BAYS.length - 1; b++) {
      const a = BAYS[b][1];
      const c = BAYS[b + 1][0];
      if (c - a > 4 && !(a < SLOT[1] && c > SLOT[0])) piers.push([a + 2, c - 2]);
    }
    piers.push([TOWER[0] - 6, TOWER[0] + 16], [TOWER[1] - 16, TOWER[1] + 6], [W - 52, W]);
    const wing = ([a, c]) => (c < TOWER[0] || a > TOWER[1] + 6) && a > 0 && c < W;
    for (const p of piers) pier(g, p[0], p[1], wing(p) ? storeyTop(4) : ROOF, 0, p[1] - p[0] > 12);
    // The penthouse on both wings: glass set back under the attic, behind a rail on storey 4's ledge.
    for (const [a, c] of [[52, TOWER[0] - 6], [TOWER[1] + 6, W - 52]]) penthouse(g, r, a, c);
    // The tower's side face: its front carried round the corner, narrower and in shade, every course and inlay going on round.
    // The attic: the wings' parapet, a gold course along it; over the tower the crown stepping up toward the sign, each step edged in
    // gold, snow on every one; the Boss's crown in relief on the top step's face over a sunburst.
    rect(g, 0, ATTIC, W, ROOF - ATTIC, '#232730');
    rect(g, 0, ROOF - 10, W, 2, GOLD);
    rect(g, 0, ROOF - 8, W, 1.4, 'rgba(0,0,0,.5)');
    for (let x = 8; x < W; x += 22) rect(g, x, ATTIC + 6, 10, ROOF - ATTIC - 20, 'rgba(10,12,18,.45)');
    snowLip(g, r, -4, W + 4, ATTIC, 4);
    // The corner pylons rise a step.
    for (const [a, c] of [[0, 52], [W - 52, W]]) {
      rect(g, a, ATTIC - 14, c - a, 14, '#2a2e37');
      rect(g, a, ATTIC - 14, c - a, 1.2, GOLD);
      snowLip(g, r, a - 2, c + 2, ATTIC - 14, 3.4);
    }
    for (const [hw, top] of CROWN) {
      g.fillStyle = vgrad(g, top, ROOF, [[0, '#2a2e37'], [1, '#1d2028']]);
      g.fillRect(AXIS - hw, top, hw * 2, ROOF - top);
      rect(g, AXIS - hw, top, hw * 2, 1.4, GOLD_LIT);
      rect(g, AXIS - hw, top, 1.2, ROOF - top, 'rgba(201,162,74,.5)');
      rect(g, AXIS + hw - 1.2, top, 1.2, ROOF - top, 'rgba(201,162,74,.35)');
      rect(g, AXIS + hw - 8, top, 8, ROOF - top, 'rgba(0,0,0,.25)');
      snowLip(g, r, AXIS - hw - 2, AXIS + hw + 2, top, 3.2);
    }
    towerSide(g, r);
    // The sunburst and the crown on the top step.
    const cy = ROOF - 12;
    for (let k = 0; k <= 14; k++) {
      const a = Math.PI + (k / 14) * Math.PI;
      stroke(g, 'rgba(201,162,74,.55)', 1, [[AXIS + Math.cos(a) * 10, cy + Math.sin(a) * 10], [AXIS + Math.cos(a) * 46, cy + Math.sin(a) * 30]]);
    }
    poly(g, [[AXIS - 16, cy], [AXIS - 16, cy - 14], [AXIS - 8, cy - 7], [AXIS, cy - 18], [AXIS + 8, cy - 7], [AXIS + 16, cy - 14], [AXIS + 16, cy]], GOLD);
    rect(g, AXIS - 16, cy - 2, 32, 2, '#8a6a2a');
    for (const x of [-16, 0, 16]) {
      g.fillStyle = GOLD_LIT;
      g.beginPath();
      g.arc(AXIS + x, cy - (x ? 15 : 19), 1.8, 0, TAU);
      g.fill();
    }
    portal(g, r);
    terrace(g, r);
    // The night over it: deeper low down (the fog's dark and the rim's shadow), a little to the right.
    g.save();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = vgrad(g, ROOF, 100, [[0, 'rgba(8,12,28,.12)'], [0.7, 'rgba(8,12,28,.3)'], [1, 'rgba(4,6,14,.55)']]);
    g.fillRect(0, ROOF, W, 100 - ROOF);
    g.fillStyle = hgrad(g, 0, W, [[0, 'rgba(6,9,24,0)'], [1, 'rgba(6,9,24,.25)']]);
    g.fillRect(-40, BOX[1], W + 80, BOX[3]);
    g.restore();
  });

// The live light over the front: at(x, y) puts a sprite point in the world, k is the sprite's scale there; now ms; dim 0-1 (the fog).
// The sign's bulbs (one column sputters now and then), the windows (LIT[1] goes dark a moment every so often: someone's lamp, never
// someone), the lobby, the doors' fan, the lamps. Dec 5, later: the searchlights, the lantern, the vent's breath, the light on the snow;
// blind: ms since LIT[0]'s blind started down (null: up).
export function drawFrontLive(g, light, at, k, now, dim, blind = null) {
  const a = 1 - dim * 0.55;
  // The searchlights: the beam (shorter and wider the more it faces us), the drum turned on its yoke, the lens, and the flare when
  // it swings onto the camera.
  for (let i = 0; i < 2; i++) {
    const [ang, tilt] = aimOf(i, now);
    const [px, py] = at(...LAMP[i]);
    const len = (1 - 0.82 * tilt) * 2.4 * k;
    g.save();
    g.translate(px, py);
    g.rotate(ang);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, (0.5 + 0.2 * tilt) * a);
    g.scale(len, (1.7 + 1.2 * tilt) * k);
    stamp(g, beamSprite(), 0, 0);
    g.restore();
    g.save();
    g.translate(px, py);
    g.rotate(ang);
    g.scale(k, k);
    rect(g, -12, -10, 26, 20, '#1d2027');
    rect(g, -12, -10, 26, 3, 'rgba(150,170,210,.3)');
    rect(g, -16, -6, 4, 12, '#15171c');
    rect(g, 10, -11, 4, 22, '#2c2f37');
    g.fillStyle = '#fff4dc';
    g.beginPath();
    g.ellipse(14, 0, 2 + 9 * tilt, 9.5, 0, 0, TAU);
    g.fill();
    g.restore();
    const [fx, fy] = at(LAMP[i][0] + Math.cos(ang) * 14, LAMP[i][1] + Math.sin(ang) * 14);
    light(g, '255,240,214', fx, fy, (14 + 40 * tilt) * k, 0.8 * a);
    if (tilt > 0.05) light(g, '255,244,226', fx, fy, (60 + 2000 * tilt ** 3) * k, (0.25 + 0.55 * tilt * tilt) * a);
  }
  // The lantern: a light inside turning slowly, a bright band crossing the panes, cold gold; a flash when it faces us.
  const ph = (now / 5200) * TAU;
  const face = 0.5 + 0.5 * Math.cos(ph);
  const [ox, oy] = at(LANT.x, (LANT.top + LANT.foot) / 2);
  light(g, "255,226,172", ox, oy, 40 * k, (0.25 + 0.35 * face) * a, 28 * k);
  if (Math.sin(ph) > -0.2) {
    const [bx, by] = at(LANT.x + 22 * Math.sin(ph), (LANT.top + LANT.foot) / 2);
    light(g, '255,236,196', bx, by, 6 * k, (0.25 + 0.5 * face) * a, 22 * k);
  }
  if (face > 0.9) light(g, '255,232,190', ox, oy, 240 * k, (face - 0.9) * 4 * a, 9 * k);
  // The blind: down fast with a small bounce, a line of light under it after.
  let shut = 0;
  if (blind !== null && blind >= 0) {
    const u = Math.min(1, blind / 340);
    shut = u * u * (2.4 - 1.4 * u);
    const bounce = u < 1 ? 0 : 0.08 * Math.abs(Math.sin((blind - 340) / 70)) * Math.max(0, 1 - (blind - 340) / 420);
    const w = GLOWS.wins[0];
    const [bx, by] = at(w.x, w.y);
    const h = w.h * (shut - bounce);
    g.fillStyle = '#2a1b10';
    g.fillRect(bx, by, w.w * k, h * k);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let yy = 8; yy < h; yy += 8) g.fillRect(bx, by + yy * k, w.w * k, 0.8 * k);
    g.fillStyle = 'rgba(255,200,130,.75)';
    if (h < w.h) g.fillRect(bx, by + h * k, w.w * k, Math.max(1, (w.h - h) * 0.15) * k);
  }
  // The cellar's breath off the vent on the terrace: warm under, puffs drifting up and off with the wind.
  const [vx0, vy0] = at(...VENT);
  light(g, '255,150,80', vx0, vy0, 34 * k, 0.2 * a, 12 * k);
  for (let j = 0; j < 6; j++) {
    const u = ((now / 4200 + j / 6) % 1);
    const [sx, sy] = at(VENT[0] + u * 60 + Math.sin(now / 900 + j) * 6, VENT[1] - u * 130);
    glow(g, '138,128,124', sx, sy, (12 + 34 * u) * k, 0.22 * Math.sin(Math.PI * u) * a);
  }
  // The light lying on the snow: the sign's along the attic and the crown, the doors' on the terrace.
  const [ax, ay] = at(SIGN_L + NEON.w / 2, ATTIC);
  light(g, '255,196,110', ax, ay, NEON.w * 0.7 * k, 0.14 * a, 14 * k);
  const [tx, ty] = at(AXIS, -24);
  light(g, '255,184,110', tx, ty, 230 * k, 0.18 * a, 16 * k);
  const sput = now % 6100 < 700 ? (Math.floor(now / 70) % 3 === 0 ? 0.25 : 1) : 1;
  for (let i = 0; i < 5; i++) {
    const on = i === 3 ? sput : 1;
    for (let row = 0; row < 2; row++) {
      const [px, py] = at(signCol(i), SIGN.base - (1 - row) * SIGN.row - 30);
      light(g, '255,196,110', px, py, 46 * k, 0.28 * a * on, 34 * k);
    }
  }
  const [hx, hy] = at(AXIS, (SIGN.base + SIGN.top) / 2);
  light(g, '255,180,96', hx, hy, NEON.w * 0.75 * k, 0.22 * a * (0.9 + 0.1 * sput), 110 * k);
  for (const [j, w] of GLOWS.wins.entries()) {
    const off = j === 1 && now % 9300 > 8200 ? 0.15 : j === 0 ? 1 - 0.8 * shut : 1;
    const [px, py] = at(w.x + w.w / 2, w.y + w.h / 2);
    light(g, '255,190,120', px, py, 70 * k, 0.26 * a * off, 60 * k);
  }
  // The ballroom's arches glowing out over the terrace, each its own brightness; the penthouse's warm gaps, faint.
  for (const [i, b] of BALL.entries()) {
    const { x, w } = ballBox(b);
    const [px, py] = at(x + w / 2, -90);
    light(g, '255,186,104', px, py, 56 * k, 0.2 * BALL_LIT[i] * a, 110 * k);
  }
  for (const [x0, x1] of [[52, TOWER[0] - 6], [TOWER[1] + 6, W - 52]]) {
    const [px, py] = at((x0 + x1) / 2, ROOF + 50);
    light(g, '255,190,120', px, py, ((x1 - x0) / 2) * k, 0.08 * a, 40 * k);
  }
  // The tower floodlit from its canopy: thin washes up the slot's fins and the tower's piers, a soft one on the crown under the sign.
  for (const x of [SLOT[0] - 12, SLOT[1] + 12, TOWER[0] + 5, TOWER[1] - 5]) {
    const [px, py] = at(x, -330);
    light(g, '255,200,130', px, py, 16 * k, 0.1 * a, 210 * k);
  }
  const [cx, cy] = at(AXIS, ROOF - 20);
  light(g, '255,196,120', cx, cy, 200 * k, 0.14 * a, 40 * k);
  const [lx, ly] = at(...GLOWS.lobby);
  light(g, '255,170,90', lx, ly, 90 * k, 0.3 * a, 70 * k);
  const [dx, dy] = at(...GLOWS.doors);
  light(g, '255,184,104', dx, dy, 120 * k, 0.32 * a, 70 * k);
  for (const p of GLOWS.lamps) {
    const [px, py] = at(...p);
    light(g, '255,214,150', px, py, 40 * k, 0.55 * a, 40 * k);
    light(g, '255,190,120', px, py, 12 * k, 0.8 * a);
  }
}
