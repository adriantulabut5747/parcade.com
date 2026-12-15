// The Bell Loft (Dec 14): a PvP map, Tether's. Adrian's calls: Greenwood's floors as they are (his, over "a new map can't reuse an old
// layout"), whose map it is (Tether), the place (The Bell Loft, picked from three), 2.5D, nothing floating, the boss arenas as the bar.
// Everything else here is mine, unseen by him: every shape, number, colour and sound.
//
// Dec 15 (g10: "lets try making it look rooftops instead"): the same floors, now rooftops in a town at night. Later on Dec 15 (g10:
// "remove those lavas make it fogs like were at a really high place those logs, make em buildings, some are under construction, for
// the middle one, make it a building too"): no street and no fire under them, only fog far below, the town's tallest tops standing out
// of it; the two low decks are the flat roofs of two buildings, the left ledge a chimney stack's cap, the right one a stack of crates;
// the beams are the floors of each building's new storey going up (steel and poured concrete on the left, brick and a precast floor on
// the right); the top floor is the cornice of an old stone bell tower that fills the middle behind them, its bell in the open belfry.
// Tether's silk is strung across in front of the tower (the `free` row: a fresh Down drops through it). The drop between the two low
// roofs is still the drop (sim.js unchanged): the tower's wall closes it behind, and the fog takes whoever falls.
// Lights: the moon high on the right, the fog's cool light from below, Tether's lamp.
//
// `bakeBellLoft` is the arena's picture (handed in by client.js, art.js `setArenaBake`): sky and town, every floor in 2.5D
// (docs/2.5d.md, depth.js numbers). `drawLoftLive` the bell swinging under the headstock, the web sagging and rippling under feet,
// the cocoons, the fog drifting, dust, pigeons, the chimney's smoke. `note` reads the snapshot: a knockout tolls the bell (three times when it
// leaves someone on their last life), landings ripple the web, a drop through it springs the strands. `drawLoftOver` the baked light
// over everyone (the War Room's way: one map multiplied, one added): the fog's light from below, the moon from above, Tether's lamp.
// No new rules: the map is Greenwood's in sim.js.
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad } from './paint.js';
import { DZ, DUCT_DZ, drawTop, onPlane, pr, sOf, yAt } from './depth.js';
import { MAPS, W } from './sim.js';
import { play, playAt } from './audio.js';

export const LOFT_MAP = MAPS.findIndex((m) => m.name === 'The Bell Loft');
const PL = MAPS[LOFT_MAP].platforms;
const [DECK_L, DECK_R, SILL_L, SILL_R, BEAM_L, BEAM_R, WEB, HEAD] = PL;
const VX = W / 2;
const P = (x, y, z) => pr(VX, x, y, z);
// Where the fog closes over the streets far below (art.js LAVA_Y, the fall line, is under it): no street, no fire, only fog.
const MIST = 470;
// How far down every wall is painted (into the fog).
const FOOT = 600;
// The moon, high on the right over the town: the night's one cool light.
const MOON = { x: 792, y: 94, r: 42 };
// The bell tower in the middle, its face set back behind the floors (the top floor is its cornice, out over the wall on corbels).
const TOWER = { x0: 338, x1: 622, z: DZ + 6 };
// Its open belfry under the cornice, the bell hung inside it, behind the web.
const BELFRY = { x0: 402, x1: 558, y1: 262 };
const STONE = ['#55545a', '#504f55', '#59585d', '#4c4b51', '#535257'];
const BELL = { x: 480, y: HEAD.y + 26, z: TOWER.z + 12, h: 90, w: 112 };
// Tether's things on the left beam's back: the lamp, the spools; the winch on the right beam.
const LAMP = { x: 112, z: 11 };
const LAMP_AT = () => P(LAMP.x, BEAM_L.y - 13, LAMP.z);

const r255 = (c) => Math.max(0, Math.min(255, Math.round(c)));
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const tint = (c, k, to = [0, 0, 0]) => {
  const a = hex(c);
  return `rgb(${r255(mix(a[0], to[0], k))},${r255(mix(a[1], to[1], k))},${r255(mix(a[2], to[2], k))})`;
};
function fillPoly(g, pts, c) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}
// A canvas painted in world units at the bake's resolution.
function tex(w, h, q, fn) {
  const c = canvas(w * q, h * q);
  const t = c.getContext('2d');
  t.scale(q, q);
  fn(t);
  return c;
}

// ---------- Materials, painted flat (Areas 1-4's style): shapes and bands, no noise ----------

const OAK = { top: '#ad8152', face: '#8a5d32', dark: '#55361e', grain: '#3e2a18', lite: '#c89a62' };
const SILK = '232,226,206';

// Oak, grain along its length, the odd check and knot; `char(x)` 0 to 1 burns it (black, crazed, embers in the cracks low down).
function oak(t, w, h, r, o = {}) {
  t.fillStyle = o.base ?? OAK.face;
  t.fillRect(0, 0, w, h);
  for (let y = 0.8; y < h; y += 1.3 + r() * 1.2) {
    t.strokeStyle = r() < 0.55 ? `rgba(62,42,24,${0.18 + r() * 0.2})` : `rgba(190,150,100,${0.06 + r() * 0.08})`;
    t.lineWidth = 0.5 + r() * 0.7;
    t.beginPath();
    const ph = r() * TAU;
    const amp = 0.3 + r() * 0.7;
    t.moveTo(0, y);
    for (let x = 6; x <= w + 6; x += 6) t.lineTo(x, y + Math.sin(x * 0.03 + ph) * amp);
    t.stroke();
  }
  // Checks: long dark splits that taper.
  const checks = Math.round((w / 90) * (o.checks ?? 1));
  for (let i = 0; i < checks; i++) {
    const x0 = r() * w;
    const len = 30 + r() * 70;
    const y0 = h * (0.25 + r() * 0.5);
    t.fillStyle = 'rgba(30,20,12,.7)';
    t.beginPath();
    t.moveTo(x0, y0);
    t.quadraticCurveTo(x0 + len / 2, y0 - 1.1 + r() * 0.4, x0 + len, y0 + (r() - 0.5) * 1.5);
    t.quadraticCurveTo(x0 + len / 2, y0 + 1.1, x0, y0);
    t.fill();
  }
  for (let i = 0; i < Math.round(w / 140); i++) {
    const x = r() * w;
    const y = h * (0.3 + r() * 0.4);
    t.fillStyle = 'rgba(48,32,18,.8)';
    t.beginPath();
    t.ellipse(x, y, 3.5, 1.6, 0, 0, TAU);
    t.fill();
    t.strokeStyle = 'rgba(48,32,18,.35)';
    t.lineWidth = 0.6;
    t.beginPath();
    t.ellipse(x, y, 6.5, 2.8, 0, 0, TAU);
    t.stroke();
  }
  // Long bold grain lines, a few, drawn like the boss arenas' timbers.
  for (let i = 0; i < Math.round(w / 40); i++) {
    const y = h * (0.15 + r() * 0.7);
    const x0 = r() * w;
    const len = 40 + r() * 90;
    t.strokeStyle = 'rgba(40,26,14,.45)';
    t.lineWidth = 0.9;
    t.beginPath();
    t.moveTo(x0, y);
    t.bezierCurveTo(x0 + len * 0.3, y - 1.5, x0 + len * 0.7, y + 1.5, x0 + len, y + (r() - 0.5) * 2);
    t.stroke();
  }
  // A rounded arris: a warm lit band along the top, the lower half falling into shade.
  if (!o.noEdge) {
    t.fillStyle = 'rgba(255,214,150,.26)';
    t.fillRect(0, 0, w, Math.min(3, h * 0.18));
    t.fillStyle = 'rgba(255,214,150,.08)';
    t.fillRect(0, Math.min(3, h * 0.18), w, 2);
    t.fillStyle = vgrad(t, h * 0.5, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]);
    t.fillRect(0, h * 0.5, w, h * 0.5);
  }
  if (o.char) {
    for (let x = 0; x < w; x += 2) {
      const k = clamp01(o.char(x));
      if (k <= 0) continue;
      t.fillStyle = `rgba(26,20,17,${Math.min(0.94, k * 1.1)})`;
      t.fillRect(x, 0, 2.4, h);
    }
    // Crazing: the burnt wood's squares, embers glowing low in the worst of it.
    for (let y = 1; y < h - 1; y += 3.4 + r() * 1.4) {
      for (let x = 0; x < w; x += 4 + r() * 4) {
        const k = o.char(x);
        if (k < 0.55) continue;
        t.strokeStyle = r() < k * 0.45 * (y / h + 0.3) ? `rgba(255,${110 + r() * 60},40,${0.35 + r() * 0.35})` : 'rgba(8,6,5,.55)';
        t.lineWidth = 0.6;
        t.beginPath();
        t.moveTo(x, y);
        t.lineTo(x + 3 + r() * 3, y + (r() - 0.5) * 0.8);
        t.stroke();
      }
    }
  }
}

// ---------- Blocks: the front, the side facing the middle carried round from it, the top seen from above ----------

// A block at [x0, x1] from y0 down to y1, front at zf, back at zb. `face(t, w, h, S)` paints the front wider by the side's depth S at
// each end (docs/2.5d.md: a side is the front carried round the corner), so stones and grain turn the corner unbroken.
function block(g, q, b, face) {
  const { x0, x1, y0, y1, zf, zb } = b;
  const w = x1 - x0;
  const h = y1 - y0;
  const S = zb - zf;
  const c = tex(w + 2 * S, h, q, (t) => face(t, w + 2 * S, h, S));
  const right = x1 < VX;
  const left = x0 > VX;
  if (right || left) {
    const xs = right ? x1 : x0;
    const n = Math.max(4, Math.ceil(S / 1.5));
    for (let i = 0; i < n; i++) {
      const za = zf + (S * i) / n;
      const zz = zf + (S * (i + 1)) / n;
      const zm = (za + zz) / 2;
      const ax = P(xs, y0, za)[0];
      const bx = P(xs, y0, zz)[0];
      const col = right ? S + w + (S * i) / n : S - (S * (i + 1)) / n;
      const sy0 = yAt(y0, zm);
      const sy1 = yAt(y1, zm);
      g.drawImage(c, col * q, 0, (S / n) * q, h * q, Math.min(ax, bx) - 0.2, sy0, Math.abs(bx - ax) + 0.5, sy1 - sy0);
    }
    // The side turned from the light a little: one sheet, fading toward the corner so no ruled line shows there.
    const a = P(xs, y0, zf);
    const bb = P(xs, y0, zb);
    g.save();
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(bb[0], bb[1]);
    g.lineTo(...P(xs, y1, zb));
    g.lineTo(...P(xs, y1, zf));
    g.closePath();
    g.clip();
    const f = g.createLinearGradient(a[0], 0, bb[0], 0);
    f.addColorStop(0, 'rgba(10,9,12,.08)');
    f.addColorStop(1, 'rgba(10,9,12,.34)');
    g.fillStyle = f;
    g.fillRect(Math.min(a[0], bb[0]) - 1, yAt(y0, zb) - 1, Math.abs(bb[0] - a[0]) + 2, yAt(y1, zf) - yAt(y0, zb) + 2);
    g.restore();
  }
  const [fx0, fy0] = P(x0, y0, zf);
  const [fx1, fy1] = P(x1, y1, zf);
  // Round three (g10: "dont just put straight lines"): `rough` bites the face's edges in, so nothing reads as a ruled box.
  const edge = b.rough ? roughPts(fx0, fy0, fx1, fy1, b.rough, seeded(b.seed ?? Math.round(x0 * 7 + y0))) : null;
  g.save();
  if (edge) {
    pathOf(g, edge);
    g.clip();
  }
  g.drawImage(c, S * q, 0, w * q, h * q, fx0, fy0, fx1 - fx0, fy1 - fy0);
  g.restore();
  if (b.ink !== false) {
    g.strokeStyle = 'rgba(12,9,7,.85)';
    g.lineWidth = 1.2;
    if (edge) {
      pathOf(g, edge);
      g.stroke();
    } else g.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  }
}
// A rectangle's outline walked in short steps, each pushed in by up to `amp` (the top edge, where feet go, only a little), the odd
// corner chipped deeper.
function roughPts(x0, y0, x1, y1, amp, r) {
  const pts = [];
  const side = (ax, ay, bx, by, a) => {
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.ceil(len / 8));
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const d = i === 0 && r() < 0.45 ? amp * (1.5 + r() * 1.5) : r() * a;
      pts.push([ax + (bx - ax) * u + nx * d, ay + (by - ay) * u + ny * d]);
    }
  };
  side(x0, y0, x1, y0, Math.min(1.2, amp * 0.3));
  side(x1, y0, x1, y1, amp);
  side(x1, y1, x0, y1, amp);
  side(x0, y1, x0, y0, amp);
  return pts;
}
function pathOf(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
// A floor's top, painted flat as seen from above (row 0 its back edge), laid in strips for depth (depth.js drawTop).
function top(g, q, x0, w, y, paint, dz = DZ) {
  const c = tex(w, dz * 2, q, (t) => paint(t, w, dz * 2));
  c.box = [x0, 0, w, dz * 2];
  drawTop(g, VX, c, y, 24);
}

// Boards along the floor, six courses front to back (docs/2.5d.md), worn pale where everyone stands; `char(x)` burns them.
function deckBoards(t, w, d, r, char) {
  t.fillStyle = '#2c2016';
  t.fillRect(0, 0, w, d);
  const rows = 6;
  for (let k = 0; k < rows; k++) {
    const y = (k * d) / rows;
    let x = -r() * 60;
    while (x < w) {
      const bl = 44 + r() * 80;
      const zMid = DZ - (y + d / rows / 2);
      const worn = Math.abs(zMid) < 7 ? 0.1 : 0;
      // Round eleven: boards of different lives: most oak, a few silvered grey from weather, one now and then newer and redder.
      const kind = r();
      const tone = kind < 0.12 ? '#9a8f7c' : kind > 0.92 ? '#b8784a' : OAK.top;
      t.fillStyle = tint(tone, r() * 0.24 - 0.04 - worn, worn ? [214, 190, 150] : [0, 0, 0]);
      t.fillRect(x + 0.7, y + 0.5, bl - 1.4, d / rows - 1);
      if (r() < 0.3) {
        t.fillStyle = 'rgba(52,32,16,.5)';
        t.beginPath();
        t.ellipse(x + 8 + r() * (bl - 16), y + d / rows / 2, 1.6, 0.9, 0, 0, TAU);
        t.fill();
      }
      t.fillStyle = 'rgba(255,236,200,.07)';
      t.fillRect(x + 0.7, y + 0.5, bl - 1.4, 0.6);
      // grain and the nail pairs at the joists
      t.fillStyle = 'rgba(70,46,26,.28)';
      for (let gy = y + 1.4; gy < y + d / rows - 1; gy += 1.6) t.fillRect(x + 2, gy, bl - 4, 0.45);
      t.fillStyle = 'rgba(28,22,18,.75)';
      for (const nx of [x + 3.5, x + bl - 4.5]) {
        t.fillRect(nx, y + 1.2, 0.9, 0.9);
        t.fillRect(nx, y + d / rows - 2.4, 0.9, 0.9);
      }
      x += bl;
    }
  }
  t.fillStyle = 'rgba(0,0,0,.25)';
  for (let k = 1; k < rows; k++) t.fillRect(0, (k * d) / rows - 0.5, w, 0.7);
  if (char) {
    for (let x = 0; x < w; x += 2) {
      const k = clamp01(char(x));
      if (k <= 0) continue;
      t.fillStyle = `rgba(24,18,15,${Math.min(0.92, k)})`;
      // A burnt edge that wanders across the courses.
      t.fillRect(x, 0, 2.2, d);
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * w;
      if (char(x) < 0.6) continue;
      t.strokeStyle = `rgba(255,${120 + r() * 50},50,${0.25 + r() * 0.3})`;
      t.lineWidth = 0.5;
      t.beginPath();
      const y = r() * d;
      t.moveTo(x, y);
      t.lineTo(x + 2 + r() * 4, y + (r() - 0.5) * 2);
      t.stroke();
    }
  }
}

// ---------- Rooftops (Dec 15, g10: "lets try making it look rooftops instead") ----------
// Same floors as before. The two low decks are the flat roofs of two buildings, the left ledge the top of a big brick chimney stack,
// the right one the top of a stack of crates; above them, each building's new storey going up; the bell tower behind in the middle.

// Old red brick (the left building, the stack), a browner, older brick under the right building's render.
const BRICK = ['#8a4a36', '#7f432f', '#93523c', '#79412f', '#8d4d38', '#9a5841'];
const BRICK_OLD = ['#6c5547', '#634e42', '#765e50', '#5c483e', '#705a4c'];
const PLASTER = '#8a8170';
const COPING = '#9a9182';

// Brick in courses, a hair off true brick by brick, flattened with big soft patches of weather and repair so it reads as one wall
// and not as wallpaper.
function bricks(t, w, h, r, o = {}) {
  const pal = o.palette ?? BRICK;
  const ch = o.course ?? 6.4;
  const bl = o.len ?? 17;
  t.fillStyle = o.mortar ?? '#4a3027';
  t.fillRect(0, 0, w, h);
  let row = 0;
  for (let y = 0; y < h; y += ch, row++) {
    let x = -((row * 8.5) % bl) - r() * 2;
    while (x < w) {
      const l = bl * (0.86 + r() * 0.28);
      t.fillStyle = tint(pal[Math.floor(r() * pal.length)], r() * 0.12 - 0.04);
      t.fillRect(x + 0.7, y + 0.7 + (r() - 0.5) * 0.5, l - 1.4, ch - 1.3);
      x += l;
    }
  }
  for (let i = 0; i < Math.max(4, (w * h) / 2600); i++) {
    const px = r() * w;
    const py = r() * h;
    const rad = 16 + r() * 36;
    const dark = r() < 0.65;
    const gr = t.createRadialGradient(px, py, 0, px, py, rad);
    gr.addColorStop(0, dark ? 'rgba(34,20,16,.24)' : 'rgba(214,176,146,.10)');
    gr.addColorStop(1, dark ? 'rgba(34,20,16,0)' : 'rgba(214,176,146,0)');
    t.fillStyle = gr;
    t.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
}
// A crack that steps down the mortar joints.
function brickCrack(t, x, y, n, r, dir = 1) {
  t.strokeStyle = 'rgba(16,10,8,.7)';
  t.lineWidth = 1;
  t.beginPath();
  t.moveTo(x, y);
  for (let i = 0; i < n; i++) {
    x += dir * (4 + r() * 6);
    t.lineTo(x, y);
    y += 6.4;
    t.lineTo(x, y);
  }
  t.stroke();
}
// Shade from the top down: the eaves' shadow and the soot.
function shadeTop(t, w, h, reach, a) {
  t.fillStyle = vgrad(t, 0, reach, [[0, `rgba(12,8,8,${a})`], [1, 'rgba(12,8,8,0)']]);
  t.fillRect(0, 0, w, reach);
}
// A top-floor window, only its upper half above the fog: a brick arch over it, the glass dark with the fog's pale light low in it.
function windowTop(t, x, y, w, h, r, o = {}) {
  // The recess.
  t.fillStyle = '#17110f';
  t.fillRect(x - 2, y, w + 4, h);
  // Sashes: two panes a side, the bars dark, the glass catching the fog low down.
  const gl = o.lit
    ? vgrad(t, y, y + h, [[0, '#7a4a22'], [0.5, '#c88a40'], [1, '#e8b060']])
    : vgrad(t, y, y + h, [[0, '#1d2230'], [0.6, '#252a36'], [1, '#4a5470']]);
  t.fillStyle = gl;
  t.fillRect(x, y + 2, w, h - 2);
  t.fillStyle = '#20150f';
  t.fillRect(x + w / 2 - 1, y + 2, 2, h);
  t.fillRect(x, y + h * 0.48, w, 1.6);
  // One pane cracked, one gone.
  if (o.broken) {
    t.fillStyle = '#0d0a0a';
    fillPoly(t, [[x + w / 2 + 1, y + 2], [x + w, y + 2], [x + w, y + h * 0.3], [x + w * 0.7, y + h * 0.42], [x + w / 2 + 1, y + h * 0.2]], '#0d0a0a');
  }
  t.fillStyle = 'rgba(200,214,240,.16)';
  fillPoly(t, [[x + 2, y + 3], [x + 7, y + 3], [x + 2, y + 10]], 'rgba(200,214,240,.16)');
  if (o.arch) {
    // A segmental arch of bricks set on end.
    const cx = x + w / 2;
    const R = w * 0.85;
    const cy = y + R * 0.92;
    for (let i = 0; i <= 8; i++) {
      const a0 = -Math.PI / 2 - 0.62 + (i * 1.24) / 9;
      const a1 = a0 + 1.24 / 9 - 0.02;
      t.fillStyle = tint(BRICK[Math.floor(r() * BRICK.length)], 0.08 + r() * 0.1);
      t.beginPath();
      t.arc(cx, cy, R + 7, a0, a1);
      t.arc(cx, cy, R, a1, a0, true);
      t.closePath();
      t.fill();
    }
  } else {
    // A plain stone lintel.
    t.fillStyle = '#8f8676';
    t.fillRect(x - 5, y - 6, w + 10, 6);
    t.fillStyle = 'rgba(255,240,214,.18)';
    t.fillRect(x - 5, y - 6, w + 10, 1);
  }
}

function sky(g, left, top0, wide, tall) {
  g.fillStyle = vgrad(g, top0, top0 + tall, [[0, '#0a1124'], [0.32, '#16223e'], [0.55, '#2a3760'], [0.7, '#3d4670'], [1, '#3a3e60']]);
  g.fillRect(left, top0, wide, tall);
  // The last of the dusk, low in the west behind the mountains: a rose-amber band that the ranges stand up against, the moon
  // rising opposite. Ken's Rise has its sun; this has the day just gone.
  glow(g, '255,136,104', left + 40, 330, 640, 0.42, 210);
  glow(g, '255,190,140', left, 352, 380, 0.3, 90);
  glow(g, '196,118,170', left + 380, 300, 560, 0.16, 180);
  const r = seeded(77);
  for (let i = 0; i < 150; i++) {
    const x = left + r() * wide;
    const y = top0 + r() * tall * 0.55;
    const a = 0.18 + r() * 0.4;
    g.fillStyle = `rgba(230,228,215,${a * (r() < 0.1 ? 1 : 0.5)})`;
    const s = r() < 0.08 ? 1.4 : 0.8;
    g.fillRect(x, y, s, s);
  }
  // The moon, big and high on the right: the one cool light.
  const { x: mx, y: my, r: mr } = MOON;
  glow(g, '150,170,215', mx, my, 260, 0.22);
  glow(g, '200,212,236', mx, my, mr * 2.6, 0.26);
  g.save();
  g.beginPath();
  g.arc(mx, my, mr, 0, TAU);
  g.clip();
  g.fillStyle = '#e4dfcc';
  g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  // The seas: soft irregular patches, low in contrast.
  for (const [dx, dy, rad, ph, al] of [[-11, -7, 13, 0.4, 0.2], [9, 7, 10, 2.1, 0.18], [-3, 17, 7, 4, 0.14], [15, -15, 6, 1.3, 0.12], [-18, 9, 6, 3.2, 0.1]]) {
    g.fillStyle = `rgba(150,148,136,${al})`;
    for (const k of [1, 0.7]) {
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * TAU;
        const rr = rad * k * (1 + 0.24 * Math.sin(3 * a + ph) + 0.12 * Math.sin(5 * a + ph * 2));
        const px = mx + dx + Math.cos(a) * rr * 1.25;
        const py = my + dy + Math.sin(a) * rr * 0.85;
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.fill();
    }
  }
  const limb = g.createRadialGradient(mx + mr * 0.35, my - mr * 0.35, mr * 0.4, mx, my, mr * 1.05);
  limb.addColorStop(0, 'rgba(120,120,130,0)');
  limb.addColorStop(1, 'rgba(120,124,140,.45)');
  g.fillStyle = limb;
  g.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
  g.restore();
  // Thin cloud drawn out in long soft streaks, feathered in passes, catching the moon near it.
  const rc = seeded(31);
  for (const [cx, cy, len, th] of [[600, 128, 560, 11], [960, 176, 320, 8], [170, 78, 440, 9], [320, 200, 280, 7], [60, 140, 380, 12], [250, 36, 300, 7]]) {
    const near = Math.max(0.28, clamp01(1 - Math.hypot(cx - mx, cy - my) / 460));
    const hump = Array.from({ length: 13 }, () => 0.6 + rc() * 0.8);
    for (const [k, al] of [[2, 0.07], [1.3, 0.1], [0.7, 0.14]]) {
      g.fillStyle = `rgba(${Math.round(mix(44, 130, near))},${Math.round(mix(56, 140, near))},${Math.round(mix(86, 170, near))},${al * (1 + near)})`;
      g.beginPath();
      g.moveTo(cx - len / 2, cy);
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        g.lineTo(cx - len / 2 + u * len, cy - Math.sin(u * Math.PI) ** 0.7 * th * k * hump[i]);
      }
      for (let i = 12; i >= 0; i--) {
        const u = i / 12;
        g.lineTo(cx - len / 2 + u * len, cy + Math.sin(u * Math.PI) * th * k * 0.3);
      }
      g.closePath();
      g.fill();
    }
  }
  // Mountains far off across the fog, their snow caught by the moon: how high up we are.
  mountains(g, left, wide);
  // Far below: the town under a sea of fog, flat to the horizon, the moon laid on it; only the tallest tops stand out of it.
  const sea = 372;
  g.fillStyle = vgrad(g, sea - 60, sea, [[0, 'rgba(60,72,104,0)'], [1, 'rgba(60,72,104,.45)']]);
  g.fillRect(left, sea - 60, wide, 60);
  g.fillStyle = '#26304a';
  for (const [x, w, h, kind] of [[-30, 22, 50, 'spire'], [16, 34, 20, 'flat'], [262, 28, 30, 'gable'], [300, 16, 44, 'spire'], [862, 40, 22, 'flat'], [946, 18, 54, 'spire'], [990, 36, 26, 'gable']]) {
    const b = sea + 12;
    const t = b - h;
    g.beginPath();
    g.moveTo(x, b);
    if (kind === 'spire') {
      g.lineTo(x, t + h * 0.45);
      g.lineTo(x + w / 2, t - h * 0.6);
      g.lineTo(x + w, t + h * 0.45);
    } else if (kind === 'gable') {
      g.lineTo(x, t + 8);
      g.lineTo(x + w / 2, t - 4);
      g.lineTo(x + w, t + 8);
    } else {
      g.lineTo(x, t);
      g.lineTo(x + w, t);
    }
    g.lineTo(x + w, b);
    g.closePath();
    g.fill();
  }
  g.fillStyle = vgrad(g, sea - 8, top0 + tall, [[0, 'rgba(92,104,136,0)'], [0.04, 'rgba(92,104,136,.9)'], [0.2, '#5d6886'], [1, '#4a5470']]);
  g.fillRect(left, sea - 8, wide, top0 + tall - sea + 8);
  glow(g, '190,204,236', MOON.x - 40, sea + 6, 420, 0.3, 16);
  glow(g, '170,186,222', MOON.x - 80, sea + 20, 260, 0.2, 10);
  // The town under the fog shows only as its light: warm patches where the streets glow up through it, far off and soft.
  for (const [x, y, rx, al] of [[60, sea + 14, 260, 0.38], [330, sea + 20, 170, 0.26], [800, sea + 12, 220, 0.3], [1000, sea + 18, 160, 0.26]]) {
    glow(g, '255,150,80', x, y, rx, al, rx * 0.22);
  }
  // A few windows still lit in the far tops that stand out of it.
  for (const [x, y] of [[-20, sea - 8], [24, sea - 2], [272, sea - 6], [303, sea - 14], [872, sea], [952, sea - 18], [1000, sea - 6]]) {
    g.fillStyle = 'rgba(255,190,110,.55)';
    g.fillRect(x, y, 1.6, 2);
  }
  // Long low swells on the fog's top, each feathered, a little lighter than the fog under it.
  const rf = seeded(43);
  for (let i = 0; i < 9; i++) {
    const cx = left + rf() * wide;
    const cy = sea + 4 + rf() * 40;
    const len = 160 + rf() * 260;
    for (const [k, al] of [[1, 0.06], [0.5, 0.08]]) {
      g.fillStyle = `rgba(150,162,196,${al})`;
      g.beginPath();
      g.moveTo(cx - len / 2, cy);
      for (let u = 0; u <= 1.001; u += 0.1) g.lineTo(cx - len / 2 + u * len, cy - Math.sin(u * Math.PI) ** 0.8 * 7 * k);
      g.closePath();
      g.fill();
    }
  }
}
function mountains(g, left, wide) {
  const r = seeded(91);
  for (const [base, amp, col, snow, k] of [[372, 230, '#3a4670', 0.22, 0], [372, 160, '#2e3a5e', 0.28, 1], [372, 84, '#232c48', 0.16, 2]]) {
    const pts = [];
    let x = left - 40;
    let y = base - amp * 0.3;
    while (x < left + wide + 60) {
      const up = r() < 0.5;
      x += 30 + r() * 60;
      y = up ? base - amp * (0.5 + r() * 0.5) : base - amp * (0.1 + r() * 0.35);
      pts.push([x, y]);
    }
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(left - 40, base + 10);
    for (const [px, py] of pts) g.lineTo(px, py);
    g.lineTo(left + wide + 60, base + 10);
    g.closePath();
    g.fill();
    // Snow on each high peak: the lit face toward the moon, a jagged lower edge.
    for (let i = 0; i < pts.length; i++) {
      const [px, py] = pts[i];
      if (py > base - amp * 0.55) continue;
      const a = pts[i - 1] ?? [px - 40, base];
      const b = pts[i + 1] ?? [px + 40, base];
      const d = 0.28 + r() * 0.12;
      const la = [mix(px, a[0], d), mix(py, a[1], d)];
      const lb = [mix(px, b[0], d * 1.2), mix(py, b[1], d * 1.2)];
      fillPoly(g, [[px, py], lb, [mix(px, lb[0], 0.6), lb[1] - 3], [mix(px, lb[0], 0.3), lb[1] + 2], [px, mix(py, lb[1], 0.8)], [mix(px, la[0], 0.5), la[1] - 2], la], `rgba(176,190,224,${snow})`);
      fillPoly(g, [[px, py], lb, [mix(px, lb[0], 0.4), lb[1] + 1], [px + 1, mix(py, lb[1], 0.7)]], `rgba(220,228,246,${snow * 1.2})`);
    }
    // Haze up from the fog over each range.
    g.fillStyle = vgrad(g, base - amp, base, [[0, 'rgba(60,72,104,0)'], [1, `rgba(60,72,104,${0.5 - k * 0.1})`]]);
    g.fillRect(left, base - amp, wide, amp);
  }
}
// The near fog, over the walls' feet: everything under the roofs goes into it.
function fogBank(g, left, wide, bottom) {
  g.fillStyle = vgrad(g, MIST - 36, MIST + 70, [[0, 'rgba(80,92,122,0)'], [0.45, 'rgba(80,92,122,.62)'], [1, 'rgba(78,88,116,.97)']]);
  g.fillRect(left, MIST - 36, wide, 106);
  g.fillStyle = '#4e5874';
  g.fillRect(left, MIST + 70, wide, bottom - MIST - 70);
  glow(g, '170,184,220', MOON.x - 120, MIST + 6, 520, 0.16, 26);
  // The town's light coming up through the fog from far below: warm, low and soft.
  for (const [x, rx, al] of [[60, 220, 0.34], [480, 300, 0.3], [900, 240, 0.28]]) glow(g, '255,146,78', x, MIST + 60, rx, al, 60);
}

// The left ledge: the top of a broad chimney stack that rises from the street behind the left building. A stone cap to stand on,
// a corbelled course under it, soot down from the top, a crack, an iron tie plate, and two pots at the back, one with a cowl.
// An iron cat ladder fixed up the stack's face for the sweep, from the fog to just under the cap; one rung gone, one bent, rust weeping
// down from each bracket.
function catLadder(g) {
  const z = -DZ + 3;
  const x0 = SILL_L.x + 26, x1 = x0 + 13, yt = SILL_L.y + 18, yb = FOOT;
  const pp = (x, y) => P(x, y, z);
  // Rust stains under the wall brackets, drawn first, on the brick.
  for (let y = yt + 6; y < yb; y += 46) {
    for (const x of [x0 - 3, x1 + 1]) {
      const [a, b] = pp(x, y);
      const [, c] = pp(x, y + 26);
      g.fillStyle = vgrad(g, b, c, [[0, 'rgba(120,60,30,.35)'], [1, 'rgba(120,60,30,0)']]);
      g.fillRect(a, b, 2.4, c - b);
    }
  }
  const rail = (x) => {
    const [a, b] = pp(x, yt);
    const [, d] = pp(x, yb);
    g.fillStyle = '#24262a';
    g.fillRect(a - 1.2, b, 2.4, d - b);
    g.fillStyle = 'rgba(190,204,236,.25)';
    g.fillRect(a + 0.6, b, 0.7, d - b);
  };
  rail(x0);
  rail(x1);
  g.strokeStyle = '#2c2e33';
  g.lineWidth = 1.4;
  let k = 0;
  for (let y = yt + 4; y < yb; y += 9, k++) {
    if (k === 7) continue;
    const [a, b] = pp(x0, y);
    const [c, d] = pp(x1, y);
    g.beginPath();
    g.moveTo(a, b);
    if (k === 3) g.quadraticCurveTo((a + c) / 2, b + 3, c, d);
    else g.lineTo(c, d);
    g.stroke();
  }
  // Wall brackets, and the hoop at the top to step off onto the cap.
  for (let y = yt + 6; y < yb; y += 46) {
    for (const x of [x0 - 3, x1 + 1]) {
      const [a, b] = pp(x, y);
      g.fillStyle = '#1c1d20';
      g.fillRect(a, b - 1, 2.4, 2.4);
    }
  }
}

function chimneyStack(g, q, pl) {
  const r = seeded(501);
  const bx0 = pl.x + 8;
  const bx1 = pl.x + pl.w - 8;
  const by0 = pl.y + 14;
  block(g, q, { x0: bx0, x1: bx1, y0: by0, y1: FOOT, zf: -DZ + 4, zb: DZ - 2, rough: 1.2, seed: 502 }, (t, w, h, S) => {
    bricks(t, w, h, r);
    shadeTop(t, w, h, 70, 0.6);
    brickCrack(t, S + w * 0.6, 8, 7, r, -1);
  });
  // The corbel: one course stepped out.
  block(g, q, { x0: pl.x + 4, x1: pl.x + pl.w - 4, y0: pl.y + 8, y1: pl.y + 14, zf: -DZ + 2, zb: DZ, rough: 0.8, seed: 503 }, (t, w, h) => {
    bricks(t, w, h, seeded(504), { course: 6 });
    t.fillStyle = 'rgba(10,6,6,.45)';
    t.fillRect(0, 0, w, h);
    t.fillStyle = 'rgba(0,0,0,.4)';
    t.fillRect(0, h - 1.5, w, 1.5);
  });
  // The cap: big stone slabs, worn, lit on top.
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + 8, zf: -DZ, zb: DZ, rough: 1.2, seed: 505 }, (t, w, h) => {
    t.fillStyle = COPING;
    t.fillRect(0, 0, w, h);
    let x = 0;
    while (x < w) {
      const l = 44 + r() * 30;
      t.fillStyle = tint(COPING, r() * 0.16 - 0.04);
      t.fillRect(x + 0.6, 0, l - 1.2, h);
      t.fillStyle = 'rgba(20,16,14,.6)';
      t.fillRect(x + l - 0.6, 0, 1.2, h);
      x += l;
    }
    t.fillStyle = 'rgba(255,244,222,.22)';
    t.fillRect(0, 0, w, 1.4);
    t.fillStyle = vgrad(t, h * 0.4, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.38)']]);
    t.fillRect(0, h * 0.4, w, h * 0.6);
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => {
    t.fillStyle = tint(COPING, -0.08, [255, 255, 255]);
    t.fillRect(0, 0, w, d);
    let x = 0;
    const rr = seeded(506);
    while (x < w) {
      const l = 44 + rr() * 30;
      t.fillStyle = tint(COPING, rr() * 0.12 - 0.1, [255, 248, 230]);
      t.fillRect(x + 0.6, 0.6, l - 1.2, d - 1.2);
      t.fillStyle = 'rgba(40,34,30,.5)';
      t.fillRect(x + l - 0.6, 0, 1.2, d);
      // Weather: soot settled in the joints' lee, a worn pale path along the front where feet go.
      t.fillStyle = 'rgba(50,44,40,.22)';
      t.fillRect(x + l - 9, 0.6, 8, d - 1.2);
      t.fillStyle = 'rgba(255,248,232,.08)';
      t.fillRect(x + 2, d * 0.55, l - 12, d * 0.3);
      x += l;
    }
    t.fillStyle = 'rgba(0,0,0,.22)';
    t.fillRect(0, 0, w, 3);
  });
  pot(g, pl.x + 150, pl.y, 22, 9.5, 511, false);
  pot(g, pl.x + 178, pl.y, 17, 8.5, 513, true);
}
// A clay chimney pot standing at the back of the cap: tapered, a collar at the top, lit on its right by the moon.
function pot(g, x, y, h, rw, seed, cowl) {
  const z = DZ - 5;
  onPlane(g, VX, z, () => {
    const body = () => {
      g.beginPath();
      g.moveTo(x - rw, y);
      g.lineTo(x - rw * 0.72, y - h);
      g.lineTo(x + rw * 0.72, y - h);
      g.lineTo(x + rw, y);
      g.closePath();
    };
    body();
    const f = g.createLinearGradient(x - rw, 0, x + rw, 0);
    f.addColorStop(0, '#5e3220');
    f.addColorStop(0.55, '#97553a');
    f.addColorStop(0.85, '#b9744f');
    f.addColorStop(1, '#7a4029');
    g.fillStyle = f;
    g.fill();
    g.fillStyle = 'rgba(20,12,10,.45)';
    g.fillRect(x - rw, y - h * 0.35, rw * 2, h * 0.35);
    // The collar.
    g.fillStyle = '#8a4c32';
    g.fillRect(x - rw * 0.86, y - h - 3, rw * 1.72, 4);
    g.fillStyle = 'rgba(255,220,190,.25)';
    g.fillRect(x - rw * 0.86, y - h - 3, rw * 1.72, 1);
    g.fillStyle = '#120c0a';
    g.beginPath();
    g.ellipse(x, y - h - 3, rw * 0.66, 1.6, 0, 0, TAU);
    g.fill();
    if (cowl) {
      // An iron cowl: a hood on a short neck, turned with the wind.
      g.fillStyle = '#24211f';
      g.fillRect(x - 1.5, y - h - 9, 3, 7);
      g.beginPath();
      g.moveTo(x - 7, y - h - 8);
      g.quadraticCurveTo(x - 2, y - h - 17, x + 7, y - h - 12);
      g.lineTo(x + 6, y - h - 7);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(190,206,236,.35)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 4, y - h - 12);
      g.quadraticCurveTo(x, y - h - 16, x + 6, y - h - 12);
      g.stroke();
    }
    body();
    g.strokeStyle = 'rgba(14,8,6,.8)';
    g.lineWidth = 1;
    g.stroke();
  });
}
const POT_SMOKE = { x: 40 + 150, y: 345 - 25, z: DZ - 5 };

// A building under a flat roof: its front wall from the roof down into the street's glow, its corner toward the street, a cornice or
// an eave, the roof's boards on top.
function building(g, q, pl, o) {
  const r = seeded(o.seed);
  const toR = pl.x + pl.w < VX;
  const wx0 = pl.x;
  const wx1 = pl.x + pl.w;
  block(g, q, { x0: wx0, x1: wx1, y0: pl.y + 11, y1: FOOT, zf: -DZ + 3, zb: DZ, rough: 1.3, seed: o.seed + 1 }, (t, w, h, S) => {
    const at = (x) => S + (x - wx0);
    if (o.render) {
      // Old lime render on older brick, fallen away in patches.
      bricks(t, w, h, r, { palette: BRICK_OLD, mortar: '#3c2e27' });
      const holes = [];
      for (const [hx, hy, hw, hh] of o.holes) {
        const pts = [];
        for (let i = 0; i < 7; i++) {
          const a = ((i + r() * 0.5) / 7) * TAU;
          const k = 0.6 + r() * 0.5;
          pts.push([at(hx) + Math.cos(a) * hw * k, hy + Math.sin(a) * hh * k]);
        }
        holes.push(pts);
      }
      t.beginPath();
      t.rect(0, 0, w, h);
      for (const pts of holes) {
        t.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts) t.lineTo(p[0], p[1]);
        t.closePath();
      }
      t.fillStyle = PLASTER;
      t.fill('evenodd');
      // The render's own weather: big soft blooms, a lighter band where rain runs off the eave.
      for (let i = 0; i < 9; i++) {
        const px = r() * w;
        const py = r() * h;
        const rad = 20 + r() * 40;
        const gr = t.createRadialGradient(px, py, 0, px, py, rad);
        gr.addColorStop(0, r() < 0.6 ? 'rgba(60,52,44,.22)' : 'rgba(230,220,200,.12)');
        gr.addColorStop(1, 'rgba(60,52,44,0)');
        t.fillStyle = gr;
        t.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }
      // Each hole's edge: the render's thickness, lit along the bottom by the fog's light, dark on the top.
      for (const pts of holes) {
        t.strokeStyle = 'rgba(24,18,14,.65)';
        t.lineWidth = 1.2;
        t.beginPath();
        t.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts) t.lineTo(p[0], p[1]);
        t.closePath();
        t.stroke();
        t.strokeStyle = 'rgba(236,222,196,.35)';
        t.lineWidth = 0.8;
        t.beginPath();
        for (let i = 1; i <= 3; i++) t.lineTo(pts[i][0], pts[i][1] + 1);
        t.stroke();
      }
      // Hairline cracks.
      t.strokeStyle = 'rgba(40,32,26,.5)';
      t.lineWidth = 0.7;
      for (const [cx, cy] of o.cracks) {
        t.beginPath();
        let x = at(cx);
        let y = cy;
        t.moveTo(x, y);
        for (let i = 0; i < 6; i++) {
          x += (r() - 0.4) * 9;
          y += 4 + r() * 5;
          t.lineTo(x, y);
        }
        t.stroke();
      }
      // A ghost sign left of the window: the rope-maker's name painted on the render long ago, mostly weathered off.
      {
        const sx = at(wx0 + 10), sy = 16, sw = 68, sh = 30;
        t.save();
        t.beginPath();
        t.rect(sx, sy, sw, sh);
        t.clip();
        t.fillStyle = 'rgba(58,40,34,.55)';
        t.fillRect(sx, sy, sw, sh);
        t.fillStyle = 'rgba(214,196,160,.55)';
        t.textAlign = 'center';
        t.textBaseline = 'middle';
        t.font = 'bold 8px serif';
        t.fillText('TETHER & SON', sx + sw / 2, sy + 10);
        t.font = 'bold 7px serif';
        t.fillText('ROPE & RIGGING', sx + sw / 2, sy + 22);
        t.fillStyle = 'rgba(214,196,160,.4)';
        t.fillRect(sx + 6, sy + 16, sw - 12, 0.8);
        // Weathered: the render's own colour flaking back over the paint, heaviest where rain runs down.
        for (let i = 0; i < 70; i++) {
          const fx = sx + r() * sw, fy = sy + r() * sh;
          const fw = 1 + r() * 7, fh = 0.8 + r() * 3;
          t.fillStyle = `rgba(138,129,112,${0.4 + r() * 0.5})`;
          fillPoly(t, [[fx, fy], [fx + fw, fy + r() * 1.5], [fx + fw * 0.8, fy + fh], [fx + r() * 2, fy + fh * 0.9]], t.fillStyle);
        }
        for (let i = 0; i < 6; i++) {
          t.fillStyle = 'rgba(138,129,112,.45)';
          t.fillRect(sx + r() * sw, sy, 1 + r() * 2, sh);
        }
        t.restore();
        t.textAlign = 'start';
        t.textBaseline = 'alphabetic';
      }
      // Small timber brackets under the eave.
      for (let x = at(wx0) + 14; x < at(wx1) - 6; x += 31) {
        t.fillStyle = '#3a2a1c';
        fillPoly(t, [[x, 0], [x + 5, 0], [x + 5, 7], [x + 2, 7]], '#3a2a1c');
        t.fillStyle = 'rgba(0,0,0,.35)';
        t.fillRect(x + 5, 1, 3, 7);
      }
    } else {
      bricks(t, w, h, r);
      brickCrack(t, at(o.crack), 18, 4, r, 1);
    }
    shadeTop(t, w, h, 22, 0.55);
    const wh = o.box ? 40 : 60;
    windowTop(t, at(o.win), 448 - (pl.y + 11), 30, wh, r, { arch: !o.render, broken: o.render, lit: o.lit });
    // Under the lit window, someone still lives here: a window box of geraniums, the trailing stems hanging over its front.
    if (o.box) {
      const bx = at(o.win) - 5, by = 448 - (pl.y + 11) + wh, bw = 40;
      for (let i = 0; i < 14; i++) {
        const fx = bx + 3 + r() * (bw - 6), fy = by - 2 - r() * 7;
        fillPoly(t, [[fx, fy - 2.4], [fx + 2.2, fy], [fx + 0.6, fy + 2.2], [fx - 2, fy + 0.8], [fx - 1.6, fy - 1.6]], r() < 0.5 ? '#3c5a30' : '#2f4a28');
      }
      for (let i = 0; i < 6; i++) {
        const fx = bx + 4 + r() * (bw - 8), fy = by - 6 - r() * 5;
        fillPoly(t, [[fx, fy - 1.8], [fx + 1.8, fy - 0.4], [fx + 1.2, fy + 1.6], [fx - 1.2, fy + 1.6], [fx - 1.8, fy - 0.4]], r() < 0.6 ? '#b8443a' : '#d86a52');
      }
      t.fillStyle = '#4a3020';
      t.fillRect(bx, by, bw, 7);
      t.fillStyle = 'rgba(255,214,160,.22)';
      t.fillRect(bx, by, bw, 1);
      t.fillStyle = 'rgba(0,0,0,.3)';
      t.fillRect(bx, by + 5, bw, 2);
      t.fillStyle = 'rgba(0,0,0,.25)';
      t.fillRect(bx + 1, by + 7, bw - 2, 3);
      t.strokeStyle = '#2f4a28';
      t.lineWidth = 0.8;
      for (const sx of [bx + 6, bx + 31]) {
        let x = sx, y = by + 6;
        t.beginPath();
        t.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (r() - 0.5) * 4;
          y += 4 + r() * 2;
          t.lineTo(x, y);
          fillPoly(t, [[x, y - 1.6], [x + 1.8, y], [x, y + 1.6], [x - 1.8, y]], '#355230');
        }
        t.stroke();
      }
    }
    // A downpipe on the corner, its brackets.
    if (o.pipe) {
      const px = at(o.pipe);
      t.fillStyle = '#25282c';
      t.fillRect(px, 0, 4, h);
      t.fillStyle = 'rgba(190,206,236,.22)';
      t.fillRect(px + 2.6, 0, 1, h);
      for (let y = 10; y < h; y += 30) {
        t.fillStyle = '#1b1d20';
        t.fillRect(px - 1.5, y, 7, 2.5);
      }
    }
  });
  // The roof's edge: a stone cornice on the brick one, a timber eave board on the rendered one.
  block(g, q, { x0: wx0, x1: wx1, y0: pl.y, y1: pl.y + 11, zf: -DZ, zb: DZ, rough: 1.1, seed: o.seed + 2 }, (t, w, h) => {
    if (o.render) {
      oak(t, w, h, seeded(o.seed + 3), { base: '#5e4430', checks: 1 });
      // A lead flashing over its top.
      t.fillStyle = '#4b5058';
      t.fillRect(0, 0, w, 3);
      t.fillStyle = 'rgba(200,214,236,.3)';
      t.fillRect(0, 0, w, 0.8);
      return;
    }
    t.fillStyle = COPING;
    t.fillRect(0, 0, w, h);
    let x = 0;
    while (x < w) {
      const l = 36 + r() * 26;
      t.fillStyle = tint(COPING, r() * 0.14 - 0.03);
      t.fillRect(x + 0.6, 0, l - 1.2, h);
      t.fillStyle = 'rgba(22,18,16,.55)';
      t.fillRect(x + l - 0.6, 0, 1.2, h);
      x += l;
    }
    // A moulding: a lit roll on top, a sunk line, the undercut in shadow.
    t.fillStyle = 'rgba(255,244,222,.24)';
    t.fillRect(0, 0, w, 1.6);
    t.fillStyle = 'rgba(20,16,14,.4)';
    t.fillRect(0, 4, w, 1);
    t.fillStyle = vgrad(t, h * 0.55, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    t.fillRect(0, h * 0.55, w, h * 0.45);
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => {
    deckBoards(t, w, d, seeded(o.seed + 9));
    if (o.grey) {
      t.fillStyle = 'rgba(128,128,134,.28)';
      t.fillRect(0, 0, w, d);
    }
    // The boards dark at the back, where the roof runs on into shadow.
    t.fillStyle = vgrad(t, 0, d * 0.4, [[0, 'rgba(10,8,8,.35)'], [1, 'rgba(10,8,8,0)']]);
    t.fillRect(0, 0, w, d * 0.4);
  });
}

// The right ledge: crates, two columns of two. The left column stands on the right building's roof, the right one, past the roof's
// end, on a lower neighbour's, so the tops come level at the ledge and the roof's end shows plainly under them.
function crateStack(g, q, pl) {
  block(g, q, { x0: 834, x1: 918, y0: 466, y1: FOOT, zf: -DZ + 3, zb: DZ, rough: 1.2, seed: 641 }, (t, w, h) => {
    bricks(t, w, h, seeded(642), { palette: BRICK_OLD });
    shadeTop(t, w, h, 16, 0.5);
  });
  crate(g, q, 834, 918, 410, 466, -DZ, DZ, 643, { base: '#73502e', tag: false });
  crate(g, q, 726, 812, 384, pl.y + 75, -DZ + 2, DZ, 633, { base: '#6c4829', tag: false });
  crate(g, q, pl.x, 830, pl.y, 384, -DZ, DZ, 621, { mark: true });
  crate(g, q, 830, pl.x + pl.w, pl.y, 410, -DZ, DZ, 627, { base: '#7c5632', lid: '#946a40' });
  // A rope round the top right crate, knotted on its front.
  const [ax, ay] = P(872, pl.y + 1, -DZ);
  const [bx, by] = P(872, 410, -DZ);
  g.strokeStyle = '#b89c6a';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(ax, ay);
  g.bezierCurveTo(ax + 3, ay + 20, bx - 3, by - 30, bx, by);
  g.stroke();
  g.strokeStyle = 'rgba(60,44,24,.6)';
  g.lineWidth = 0.8;
  g.setLineDash([2, 2]);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = '#a88c5c';
  g.beginPath();
  g.ellipse(ax + 1, ay + 24, 4, 3, 0.4, 0, TAU);
  g.fill();
}

// ---------- The tower crane behind the right storey (round one, Dec 15: g10 "plain and boring") ----------

// Far back, standing up out of the fog: a lattice mast, the cab, the jib out over the town toward the tower, the counter-jib with its
// weights, a load of bricks on the hook. Moon-lit on its right edges, a red light at each tip and on top. Muted yellow under the haze.
const CRANE = { x: 960, z: 260, top: 130 };
function crane(g) {
  const { x, z, top: yt } = CRANE;
  const s = sOf(z);
  const col = '#4c4834';
  const lit = 'rgba(200,206,226,.35)';
  const at = (wx, wy) => P(wx, wy, z);
  const line = (a, b, w, c) => {
    g.strokeStyle = c;
    g.lineWidth = w * s;
    g.beginPath();
    g.moveTo(...at(...a));
    g.lineTo(...at(...b));
    g.stroke();
  };
  // The mast: two chords, the lacing zigzag between them.
  const mw = 16;
  for (const dx of [0, mw]) line([x + dx, MIST + 40], [x + dx, yt + 18], 2.4, col);
  for (let y = MIST + 30, k = 0; y > yt + 22; y -= 16, k++) {
    line([x, y], [x + mw, y - 16], 1.1, col);
    line([x, y], [x + mw, y], 0.9, col);
  }
  line([x + mw, MIST + 40], [x + mw, yt + 18], 0.9, lit);
  // The jib, a long triangle-section boom out to the left; the counter-jib short to the right; the tie bars up to the peak.
  const jx = 600;
  const cx = x + 120;
  line([jx, yt + 18], [cx, yt + 18], 2.2, col);
  line([jx, yt + 8], [x, yt + 8], 1.2, col);
  for (let wx = jx; wx < x; wx += 14) line([wx, yt + 18], [wx + 7, yt + 8], 0.9, col);
  line([jx, yt + 18], [cx, yt + 18], 0.8, lit);
  line([x + mw / 2, yt - 26], [jx + 40, yt + 8], 1, col);
  line([x + mw / 2, yt - 26], [cx - 6, yt + 16], 1, col);
  line([x + 2, yt + 18], [x + mw / 2, yt - 26], 1.6, col);
  line([x + mw - 2, yt + 18], [x + mw / 2, yt - 26], 1.6, col);
  // The counterweights, and the cab under the slewing ring with its one lit pane.
  const [wx0, wy0] = at(cx - 34, yt + 18);
  const [wx1, wy1] = at(cx - 6, yt + 42);
  fillPoly(g, [[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]], '#38362e');
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(wx0, wy0 + (wy1 - wy0) * 0.5, wx1 - wx0, 0.8);
  const [kx0, ky0] = at(x - 14, yt + 20);
  const [kx1, ky1] = at(x + 6, yt + 36);
  fillPoly(g, [[kx0, ky0], [kx1, ky0], [kx1, ky1], [kx0, ky1]], '#4a4632');
  g.fillStyle = 'rgba(255,196,120,.55)';
  g.fillRect(kx0 + 2, ky0 + 3, (kx1 - kx0) * 0.55, (ky1 - ky0) * 0.4);
  // The trolley out on the jib, its cable down to a pallet of bricks on the hook.
  const tx = 770;
  const ty = 262;
  line([tx, yt + 18], [tx, ty - 8], 0.7, 'rgba(30,30,34,.9)');
  line([tx + 2, yt + 18], [tx + 2, ty - 8], 0.7, 'rgba(30,30,34,.9)');
  const [hx, hy] = at(tx + 1, ty - 8);
  g.fillStyle = '#2a2824';
  g.fillRect(hx - 2 * s, hy, 4 * s, 5 * s);
  line([tx + 1, ty - 3], [tx - 14, ty + 4], 0.6, 'rgba(30,30,34,.8)');
  line([tx + 1, ty - 3], [tx + 16, ty + 4], 0.6, 'rgba(30,30,34,.8)');
  const [px0, py0] = at(tx - 16, ty + 4);
  const [px1, py1] = at(tx + 18, ty + 18);
  fillPoly(g, [[px0, py0], [px1, py0], [px1, py1], [px0, py1]], '#5a3c30');
  g.fillStyle = 'rgba(20,14,12,.45)';
  for (let k = 1; k < 3; k++) g.fillRect(px0, py0 + ((py1 - py0) * k) / 3, px1 - px0, 0.6);
  g.fillStyle = '#3a2c1e';
  g.fillRect(px0 - 1, py1 - 2, px1 - px0 + 2, 2.5);
  g.fillStyle = 'rgba(200,206,226,.25)';
  g.fillRect(px1 - 1.5, py0, 1.5, py1 - py0);
  // The haze between here and it.
  for (const [lx, ly] of [[jx, yt + 18], [x + mw / 2, yt - 26], [cx, yt + 18]]) {
    const [rx, ry] = at(lx, ly);
    glow(g, '255,60,40', rx, ry, 9, 0.7);
    g.fillStyle = '#ff6a50';
    g.fillRect(rx - 1, ry - 1, 2, 2);
  }
}

// ---------- The bell tower in the middle (Dec 15, g10: "for the middle one, make it a building too ... no hole or visible gap") ----------

// Old ashlar in courses, each stone its own shade and a hair off true, rain run down it in long streaks (no round stains), the edges
// of each course caught a little by the moon.
function ashlar(t, w, h, r, o = {}) {
  const ch = o.course ?? 13.5;
  t.fillStyle = '#3a3a40';
  t.fillRect(0, 0, w, h);
  let row = 0;
  for (let y = 0; y < h; y += ch, row++) {
    let x = -r() * 34;
    while (x < w) {
      const l = 24 + r() * 34;
      // Round ten: a few stones that aren't the first build's: warmer sandstone repairs, a sooted one, lichen low down.
      const kind = o.mixed ? r() : 1;
      const base = kind < 0.07 ? '#625a52' : kind < 0.11 ? '#454349' : STONE[Math.floor(r() * STONE.length)];
      t.fillStyle = tint(base, r() * 0.1 - 0.04);
      t.fillRect(x + 0.6, y + 0.6 + (r() - 0.5) * 0.4, l - 1.2, ch - 1.1);
      if (o.mixed && y > h * 0.45 && r() < 0.16) {
        t.fillStyle = `rgba(84,102,64,${0.12 + r() * 0.12})`;
        t.fillRect(x + 0.6 + r() * l * 0.3, y + ch * 0.4, l * (0.3 + r() * 0.5), ch * 0.6);
      }
      if (o.mixed && r() < 0.06) {
        const cx = r() < 0.5 ? x + 0.6 : x + l - 0.6;
        const sd = cx === x + 0.6 ? 1 : -1;
        fillPoly(t, [[cx, y + 0.6], [cx + sd * (3 + r() * 4), y + 0.6], [cx, y + 3 + r() * 4]], '#2e2e34');
      }
      t.fillStyle = 'rgba(226,230,240,.04)';
      t.fillRect(x + 0.6, y + 0.6, l - 1.2, 0.8);
      x += l;
    }
  }
  for (let i = 0; i < w / 9; i++) {
    const x = r() * w;
    const y = r() * h * 0.8;
    const len = 30 + r() * 120;
    const sw = 2 + r() * 7;
    t.fillStyle = vgrad(t, y, y + len, [[0, 'rgba(24,24,28,.16)'], [1, 'rgba(24,24,28,0)']]);
    t.fillRect(x, y, sw, len);
  }
}

// The tower: its face set back behind the floors, from under the cornice down into the fog. The open belfry with the bell's beam,
// a string course, one lancet, quoins at the corners, the moon on its right.
// Round eight of the Dec 15 rate loop: the tower's slate spire, standing on the tower behind the cornice, so the middle has a shape
// you know at a glance. Two faces, the right one in the moon; slates laid in pointed courses; an iron weathervane cut as a spider.
function spire(g) {
  const z = TOWER.z + 4;
  const base = HEAD.y + 6;
  const ap = [VX, 64];
  const L = [TOWER.x0 + 14, base], R = [TOWER.x1 - 14, base];
  const pp = ([x, y]) => P(x, y, z);
  const r = seeded(931);
  const face = (a, b, c, col) => fillPoly(g, [pp(a), pp(b), pp(c)], col);
  // The hip runs from the apex down to the base's middle: the left face in shadow, the right in the moon.
  const mid = [VX + 18, base];
  face(L, ap, mid, '#2e323f');
  face(mid, ap, R, '#485064');
  // Slate courses: rows of pointed slates, each a little different in tone, the joints staggered.
  for (let y = base - 6; y > ap[1] + 8; y -= 6) {
    const u = (base - y) / (base - ap[1]);
    const xl = mix(L[0], ap[0], u), xr = mix(R[0], ap[0], u), xm = mix(mid[0], ap[0], u);
    let x = xl + ((y / 6) % 2) * 5;
    while (x < xr - 4) {
      const w = 9 + r() * 3;
      const lit = x + w / 2 > xm;
      const c = tint(lit ? '#4c5468' : '#30343f', r() * 0.12 - 0.05);
      fillPoly(g, [pp([x, y]), pp([Math.min(x + w, xr), y]), pp([Math.min(x + w, xr), y + 4]), pp([x + w / 2, y + 6]), pp([x, y + 4])], c);
      x += w;
    }
    const [a0, a1] = [pp([xl, y + 6]), pp([xr, y + 6])];
    g.strokeStyle = 'rgba(10,12,20,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(...a0);
    g.lineTo(...a1);
    g.stroke();
  }
  // The hip's lead roll caught by the moon, the outer edges inked.
  g.strokeStyle = 'rgba(200,212,240,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(...pp(mid));
  g.lineTo(...pp(ap));
  g.lineTo(...pp(R));
  g.stroke();
  g.strokeStyle = 'rgba(8,10,16,.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(...pp(L));
  g.lineTo(...pp(ap));
  g.stroke();
  // A small lucarne on the lit face: a gabled slot, dark inside.
  const lc = [VX + 52, base - 34];
  fillPoly(g, [pp([lc[0] - 9, lc[1] + 14]), pp([lc[0] - 9, lc[1]]), pp([lc[0], lc[1] - 9]), pp([lc[0] + 9, lc[1]]), pp([lc[0] + 9, lc[1] + 14])], '#3a4258');
  fillPoly(g, [pp([lc[0] - 5, lc[1] + 14]), pp([lc[0] - 5, lc[1] + 2]), pp([lc[0], lc[1] - 3]), pp([lc[0] + 5, lc[1] + 2]), pp([lc[0] + 5, lc[1] + 14])], '#141822');
  // The finial and the vane: an iron rod, a ball-less knop, the arrow, and Tether's spider riding it.
  const [tx, ty] = pp(ap);
  const s = sOf(z);
  g.save();
  g.translate(tx, ty);
  g.scale(s * 1.5, s * 1.5);
  g.shadowColor = 'rgba(190,204,236,.55)';
  g.shadowBlur = 3;
  g.strokeStyle = '#15171c';
  g.fillStyle = '#15171c';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, -30);
  g.stroke();
  fillPoly(g, [[-3, -8], [0, -13], [3, -8], [0, -6]], '#15171c');
  // The cardinal arms.
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-9, -16);
  g.lineTo(9, -16);
  g.stroke();
  // The arrow, swung a little off true.
  g.save();
  g.translate(0, -26);
  g.rotate(-0.12);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-15, 0);
  g.lineTo(15, 0);
  g.stroke();
  fillPoly(g, [[15, 0], [9, -3.5], [10, 0], [9, 3.5]], '#15171c');
  fillPoly(g, [[-15, 0], [-19, -4], [-13, -1], [-19, 4]], '#15171c');
  // The spider: body and head, eight bent legs.
  fillPoly(g, [[-2, -2], [2, -2], [3, -5], [0, -8], [-3, -5]], '#15171c');
  fillPoly(g, [[-1.6, -8], [1.6, -8], [1, -10.4], [-1, -10.4]], '#15171c');
  g.lineWidth = 0.8;
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const yy = -3.5 - k * 1.3;
      g.beginPath();
      g.moveTo(sd * 2, yy);
      g.lineTo(sd * (6 + k * 0.6), yy - 3 + k * 0.6);
      g.lineTo(sd * (8 + k), yy + 1.5 + k * 0.8);
      g.stroke();
    }
  }
  g.restore();
  // The moon on the rod's right edge.
  g.strokeStyle = 'rgba(200,212,240,.4)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(0.9, -2);
  g.lineTo(0.9, -30);
  g.stroke();
  g.restore();
}

function tower(g, q) {
  const r = seeded(511);
  const { x0, x1, z } = TOWER;
  const y0 = HEAD.y + 24;
  block(g, q, { x0, x1, y0, y1: FOOT, zf: z, zb: z + 2, rough: 0.9, seed: 512 }, (t, w, h, S) => {
    ashlar(t, w, h, r, { mixed: true });
    const at = (x) => S + x - x0;
    const yy = (y) => y - y0;
    // Quoins: long and short stones up each corner, paler than the walling.
    for (const side of [0, 1]) {
      for (let y = 0, k = 0; y < h; y += 13.5, k++) {
        const l = k % 2 ? 16 : 28;
        const x = side ? w - S - l : S;
        t.fillStyle = tint('#626167', r() * 0.08 - 0.02);
        t.fillRect(x + 0.6, y + 0.8, l - 1.2, 12);
        t.fillStyle = 'rgba(230,234,244,.07)';
        t.fillRect(x + 0.6, y + 0.8, l - 1.2, 0.9);
      }
    }
    // The belfry: open dark, the back wall's louvres faint in the moon coming through, the bell's oak beam across the top.
    const bx = at(BELFRY.x0);
    const bw = BELFRY.x1 - BELFRY.x0;
    const bh = yy(BELFRY.y1);
    t.fillStyle = vgrad(t, 0, bh, [[0, '#07080c'], [1, '#121520']]);
    t.fillRect(bx, 0, bw, bh);
    for (let k = 0; k < 7; k++) {
      const ly = 26 + k * 11;
      t.fillStyle = 'rgba(110,124,160,.10)';
      t.fillRect(bx + 26, ly, bw - 52, 2.2);
      t.fillStyle = 'rgba(0,0,0,.4)';
      t.fillRect(bx + 26, ly + 2.2, bw - 52, 1.6);
    }
    // A lantern hung inside on the right, the ringer's: its warm light low on the floor and up the jambs, behind the bell.
    const lg = t.createRadialGradient(bx + bw - 30, bh - 30, 2, bx + bw - 30, bh - 30, bw * 0.7);
    lg.addColorStop(0, 'rgba(255,170,80,.55)');
    lg.addColorStop(0.35, 'rgba(200,110,50,.22)');
    lg.addColorStop(1, 'rgba(120,60,30,0)');
    t.fillStyle = lg;
    t.fillRect(bx, 0, bw, bh);
    t.fillStyle = '#1a1410';
    t.fillRect(bx + bw - 31, 13, 1, bh - 56);
    t.fillRect(bx + bw - 36, bh - 44, 11, 3);
    t.fillStyle = '#ffc070';
    t.fillRect(bx + bw - 34.5, bh - 41, 8, 11);
    t.fillStyle = '#fff0c8';
    t.fillRect(bx + bw - 32, bh - 38, 3, 6);
    t.fillStyle = '#1a1410';
    t.fillRect(bx + bw - 36, bh - 30, 11, 2);
    t.fillStyle = '#2c2016';
    t.fillRect(bx, 4, bw, 9);
    t.fillStyle = 'rgba(255,230,190,.08)';
    t.fillRect(bx, 4, bw, 1);
    // An old orb web filling the belfry's lower left corner, Tether's own: radials fanned from the corner, a spiral laid across them,
    // one sector torn out; the lantern across the belfry just catching the threads.
    {
      const ox = bx + 1, oy = bh - 1, R = 46;
      const spokes = 9;
      const ang = (k) => -Math.PI / 2 + (k / (spokes - 1)) * (Math.PI / 2);
      t.strokeStyle = 'rgba(214,206,186,.28)';
      t.lineWidth = 0.55;
      t.beginPath();
      for (let k = 0; k < spokes; k++) {
        const a = ang(k);
        const rr = R * (0.85 + r() * 0.2);
        t.moveTo(ox, oy);
        t.lineTo(ox + Math.cos(a) * rr, oy + Math.sin(a) * rr);
      }
      t.stroke();
      t.strokeStyle = 'rgba(224,214,190,.22)';
      t.lineWidth = 0.45;
      t.beginPath();
      for (let ring = 8; ring < R; ring += 4.2) {
        for (let k = 0; k < spokes - 1; k++) {
          if (ring > 26 && k >= 5 && k <= 6) continue;
          const a0 = ang(k), a1 = ang(k + 1);
          const r0 = ring + k * 0.35, r1 = ring + (k + 1) * 0.35;
          const mx2 = ox + Math.cos((a0 + a1) / 2) * (r0 + r1) / 2 * 0.94, my2 = oy + Math.sin((a0 + a1) / 2) * (r0 + r1) / 2 * 0.94;
          t.moveTo(ox + Math.cos(a0) * r0, oy + Math.sin(a0) * r0);
          t.quadraticCurveTo(mx2, my2, ox + Math.cos(a1) * r1, oy + Math.sin(a1) * r1);
        }
      }
      t.stroke();
      // The torn sector's loose ends, drifting.
      t.strokeStyle = 'rgba(224,214,190,.2)';
      t.beginPath();
      t.moveTo(ox + Math.cos(ang(5)) * 30, oy + Math.sin(ang(5)) * 30);
      t.quadraticCurveTo(ox + 30, oy - 20, ox + 36, oy - 12);
      t.stroke();
    }
    // Its reveals: the wall's thickness, lit on the left jamb (the moon is right and behind), dark on the right.
    t.fillStyle = 'rgba(150,160,186,.16)';
    t.fillRect(bx, 0, 7, bh);
    t.fillStyle = 'rgba(0,0,0,.45)';
    t.fillRect(bx + bw - 7, 0, 7, bh);
    // The sill under it, and the string course lower down: a projecting band, lit on top, shadow under.
    for (const [sy, sx, sw] of [[bh, bx - 10, bw + 20], [yy(332), 0, w]]) {
      t.fillStyle = '#66656a';
      t.fillRect(sx, sy, sw, 7);
      t.fillStyle = 'rgba(236,238,246,.14)';
      t.fillRect(sx, sy, sw, 1.2);
      t.fillStyle = vgrad(t, sy + 7, sy + 15, [[0, 'rgba(10,10,14,.4)'], [1, 'rgba(10,10,14,0)']]);
      t.fillRect(sx, sy + 7, sw, 8);
    }
    // The tower clock between the belfry and the string course: a weathered dial in a stone ring, stopped.
    {
      const cx = at(VX), cy = yy(298), R = 21;
      // The ring: dressed voussoirs, lit on the moon side, a soot drip under it.
      t.fillStyle = vgrad(t, cy + R, cy + R + 40, [[0, 'rgba(14,14,20,.35)'], [1, 'rgba(14,14,20,0)']]);
      t.fillRect(cx - 6, cy + R, 12, 40);
      for (let k = 0; k < 16; k++) {
        const a0 = (k / 16) * TAU, a1 = ((k + 1) / 16) * TAU;
        const p = [];
        for (const [a, rr] of [[a0, R + 6], [a1, R + 6], [a1, R], [a0, R]]) p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
        fillPoly(t, p, tint('#6a696f', r() * 0.1 - 0.04));
      }
      t.strokeStyle = 'rgba(10,10,14,.5)';
      t.lineWidth = 0.8;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        t.beginPath();
        t.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        t.lineTo(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6));
        t.stroke();
      }
      // The dial: old enamel gone the colour of bone, stained down from the top.
      t.save();
      t.beginPath();
      t.arc(cx, cy, R, 0, TAU);
      t.clip();
      t.fillStyle = vgrad(t, cy - R, cy + R, [[0, '#7a766c'], [0.6, '#9a9484'], [1, '#8a8474']]);
      t.fillRect(cx - R, cy - R, R * 2, R * 2);
      for (let k = 0; k < 7; k++) {
        const sx = cx - R + r() * R * 2;
        t.fillStyle = `rgba(60,52,40,${0.08 + r() * 0.1})`;
        t.fillRect(sx, cy - R, 0.8 + r() * 1.4, R * (0.6 + r()));
      }
      t.fillStyle = 'rgba(0,0,0,.25)';
      t.fillRect(cx - R, cy - R, R * 2, 5);
      t.restore();
      // Hour marks: short iron bars, the twelve doubled; one has dropped off.
      t.strokeStyle = '#2a2622';
      for (let k = 0; k < 12; k++) {
        if (k === 4) continue;
        const a = (k / 12) * TAU - Math.PI / 2;
        t.lineWidth = k % 3 ? 1 : 1.8;
        t.beginPath();
        t.moveTo(cx + Math.cos(a) * (R - 2.5), cy + Math.sin(a) * (R - 2.5));
        t.lineTo(cx + Math.cos(a) * (R - (k % 3 ? 5.5 : 7)), cy + Math.sin(a) * (R - (k % 3 ? 5.5 : 7)));
        t.stroke();
      }
      // Hands stopped near ten to two, the minute hand bent a touch.
      t.fillStyle = '#1e1a16';
      fillPoly(t, [[cx - 1.4, cy + 1], [cx - 12, cy - 6.5], [cx - 11, cy - 8.2], [cx + 1, cy - 1]], '#1e1a16');
      fillPoly(t, [[cx - 1, cy + 1.2], [cx + 7, cy - 12], [cx + 9.6, cy - 16.5], [cx + 8.4, cy - 17], [cx + 1, cy - 1]], '#1e1a16');
      t.fillStyle = '#3a342c';
      t.fillRect(cx - 1.6, cy - 1.6, 3.2, 3.2);
      // A crack across the dial, and the moon catching the ring's right edge.
      t.strokeStyle = 'rgba(30,26,22,.6)';
      t.lineWidth = 0.6;
      t.beginPath();
      t.moveTo(cx + R * 0.7, cy - R * 0.7);
      t.lineTo(cx + 4, cy + 3);
      t.lineTo(cx + 1, cy + 9);
      t.lineTo(cx - 5, cy + R * 0.9);
      t.stroke();
      t.strokeStyle = 'rgba(200,210,236,.35)';
      t.lineWidth = 1.2;
      t.beginPath();
      t.arc(cx, cy, R + 6, -1.1, 0.6);
      t.stroke();
    }
    // Ivy up the tower's lower left corner: irregular leaf clusters on wandering stems, thinning as it climbs.
    {
      const base = h, x0i = S + 6;
      t.strokeStyle = 'rgba(40,52,30,.8)';
      t.lineWidth = 0.9;
      for (let k = 0; k < 4; k++) {
        let x = x0i + k * 9 + r() * 6, y = base;
        const top = yy(372) - k * 16 - r() * 20;
        t.beginPath();
        t.moveTo(x, y);
        while (y > top) {
          y -= 5 + r() * 4;
          x += (r() - 0.45) * 6;
          t.lineTo(x, y);
          if (r() < 0.92) {
            const n = 3 + ((r() * 3) | 0);
            for (let j = 0; j < n; j++) {
              const lx = x + (r() - 0.5) * 12, ly = y + (r() - 0.5) * 8, sz = 2.6 + r() * 3.4 * (y - top) / (base - top + 1);
              const shade = r();
              fillPoly(t, [[lx, ly - sz], [lx + sz * 0.9, ly - sz * 0.1], [lx + sz * 0.3, ly + sz * 0.8], [lx - sz * 0.6, ly + sz * 0.4], [lx - sz * 0.8, ly - sz * 0.5]],
                shade < 0.3 ? '#3e5232' : shade < 0.75 ? '#33462a' : '#4a6038');
            }
          }
        }
        t.stroke();
      }
    }
    // One lancet under the string course, dark, a pointed head of two stones.
    const lx = at(VX - 7);
    const ly = yy(352);
    // Lit from inside: the stair's lamp, the glass leaded in small panes.
    const lw = vgrad(t, ly, ly + 60, [[0, '#d49a50'], [1, '#8a5428']]);
    t.fillStyle = lw;
    t.fillRect(lx, ly + 10, 14, 50);
    fillPoly(t, [[lx, ly + 10], [lx + 7, ly], [lx + 14, ly + 10]], '#d49a50');
    t.strokeStyle = 'rgba(40,24,12,.7)';
    t.lineWidth = 0.7;
    t.beginPath();
    t.moveTo(lx + 7, ly + 2);
    t.lineTo(lx + 7, ly + 60);
    for (let k = 1; k < 6; k++) {
      t.moveTo(lx, ly + 10 + k * 9);
      t.lineTo(lx + 14, ly + 10 + k * 9);
    }
    t.stroke();
    t.strokeStyle = 'rgba(160,166,184,.35)';
    t.lineWidth = 1.4;
    t.beginPath();
    t.moveTo(lx - 2, ly + 11);
    t.lineTo(lx + 7, ly - 2);
    t.lineTo(lx + 16, ly + 11);
    t.stroke();
    // Under the cornice the wall is in its shadow; the moon from the right lifts that side.
    shadeTop(t, w, h, 30, 0.6);
    const m = t.createLinearGradient(0, 0, w, 0);
    m.addColorStop(0, 'rgba(0,0,0,.16)');
    m.addColorStop(1, 'rgba(150,166,204,.07)');
    t.fillStyle = m;
    t.fillRect(0, 0, w, h);
    // Set back behind the floors: the night's haze over it, so it stays quiet behind them.
    t.fillStyle = 'rgba(34,42,64,.28)';
    t.fillRect(0, 0, w, h);
  });
  // Corbels under the cornice, each side of the belfry: three stepped stones out from the wall.
  for (const x of [348, 376, 572, 600]) {
    block(g, q, { x0: x, x1: x + 12, y0: y0, y1: y0 + 18, zf: -DZ + 4, zb: z, rough: 0.6, seed: 520 + x, ink: true }, (t, w, h) => {
      t.fillStyle = '#6a696e';
      t.fillRect(0, 0, w, h);
      t.fillStyle = 'rgba(10,10,14,.35)';
      t.fillRect(0, h * 0.5, w, 1);
      t.fillStyle = vgrad(t, 0, h, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]);
      t.fillRect(0, 0, w, h);
    });
  }
}

// ---------- The two new storeys going up (g10: "those logs, make em buildings, some are under construction") ----------

// A steel column, rust-red primer, at the back of the roof under the new floor: flanges catching the light, a base plate bolted down.
function steelColumn(g, q, x, yTop, yBot, seed) {
  block(g, q, { x0: x, x1: x + 12, y0: yTop, y1: yBot, zf: DZ - 9, zb: DZ - 1, ink: true }, (t, w, h) => {
    t.fillStyle = '#5e2c20';
    t.fillRect(0, 0, w, h);
    t.fillStyle = '#7a3a28';
    t.fillRect(0, 0, w * 0.3, h);
    t.fillStyle = 'rgba(0,0,0,.3)';
    t.fillRect(w * 0.7, 0, w * 0.3, h);
    t.fillStyle = 'rgba(255,214,180,.16)';
    t.fillRect(0.6, 0, 1, h);
    const r = seeded(seed);
    for (let i = 0; i < 5; i++) {
      t.fillStyle = 'rgba(40,20,14,.35)';
      t.fillRect(r() * w, r() * h, 1 + r() * 2, 6 + r() * 20);
    }
  });
  const [bx, by] = P(x - 4, yBot, DZ - 5);
  const s = sOf(DZ - 5);
  g.fillStyle = '#2a2422';
  g.fillRect(bx, by - 3 * s, 20 * s, 3 * s);
  g.fillStyle = '#121010';
  g.fillRect(bx + 1.5 * s, by - 4.4 * s, 2.4 * s, 1.6 * s);
  g.fillRect(bx + 16 * s, by - 4.4 * s, 2.4 * s, 1.6 * s);
}
// A new concrete floor's top: screeded flat, pale where the moon finds it, trowel strokes straight, a damp darker patch at the back.
function concreteTop(t, w, d, r, base) {
  t.fillStyle = base;
  t.fillRect(0, 0, w, d);
  for (let i = 0; i < w / 6; i++) {
    t.fillStyle = r() < 0.5 ? 'rgba(30,30,34,.06)' : 'rgba(240,240,236,.06)';
    t.fillRect(r() * w, r() * d, 8 + r() * 30, 0.8 + r() * 1.4);
  }
  // Last night's rain lying in the low spots: a darker wet rim, the water showing the sky, the moon's streak across it.
  for (let k = 0; k < 2; k++) {
    const cx = w * (0.22 + k * 0.45 + r() * 0.12), cy = d * (0.35 + r() * 0.3), rx = 16 + r() * 16, ry = d * (0.16 + r() * 0.08);
    const pts = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + r() * 0.3;
      const k2 = 0.7 + r() * 0.4;
      pts.push([cx + Math.cos(a) * rx * k2, cy + Math.sin(a) * ry * k2]);
    }
    fillPoly(t, pts.map(([x, y]) => [cx + (x - cx) * 1.25, cy + (y - cy) * 1.3]), 'rgba(40,40,46,.2)');
    t.save();
    t.beginPath();
    t.moveTo(...pts[0]);
    for (const p of pts) t.lineTo(...p);
    t.closePath();
    t.clip();
    t.fillStyle = vgrad(t, cy - ry, cy + ry, [[0, '#2c3554'], [1, '#4a5880']]);
    t.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4);
    t.fillStyle = 'rgba(214,222,244,.5)';
    t.fillRect(cx + rx * 0.1, cy - ry * 0.25, rx * 0.7, 0.9);
    t.fillStyle = 'rgba(214,222,244,.25)';
    t.fillRect(cx - rx * 0.2, cy + ry * 0.15, rx * 0.5, 0.7);
    t.restore();
  }
  t.fillStyle = vgrad(t, 0, d * 0.5, [[0, 'rgba(14,14,18,.32)'], [1, 'rgba(14,14,18,0)']]);
  t.fillRect(0, 0, w, d * 0.5);
  t.fillStyle = 'rgba(255,250,240,.14)';
  t.fillRect(0, d - 2, w, 1.4);
}
const SLAB = 22;
const NEW_BRICK = ['#7a4a3a', '#704234', '#80503e', '#6a3f31'];
// Left: the brick building's new storey, half done. A slab poured on timber shuttering that's still on its edge; two steel columns at the
// back standing on the stack's cap and the roof; the bars for the next columns still standing up out of the slab.
function newStoreyLeft(g, q) {
  const pl = BEAM_L;
  const cols = [pl.x + 8, pl.x + pl.w - 20];
  steelColumn(g, q, cols[0], pl.y + SLAB, SILL_L.y, 471);
  steelColumn(g, q, cols[1], pl.y + SLAB, DECK_L.y, 473);
  const r = seeded(477);
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + SLAB, zf: -DZ, zb: DZ, rough: 0.8, seed: 478 }, (t, w, h, S) => {
    // Shuttering: three boards on edge, raw pine, with soldiers (upright battens) and their wedges every so often.
    for (let k = 0; k < 3; k++) {
      t.fillStyle = tint('#9a7848', k * 0.06 + r() * 0.06);
      t.fillRect(0, (k * h) / 3, w, h / 3 - 0.6);
      t.fillStyle = 'rgba(50,34,18,.3)';
      for (let gx = r() * 20; gx < w; gx += 14 + r() * 26) t.fillRect(gx, (k * h) / 3 + 1 + r() * 4, 10 + r() * 30, 0.5);
    }
    for (let x = S + 10 + r() * 10; x < w - S - 6; x += 42 + r() * 20) {
      t.fillStyle = '#6a4e2c';
      t.fillRect(x, -1, 6, h + 1);
      t.fillStyle = 'rgba(255,230,180,.14)';
      t.fillRect(x, -1, 1, h + 1);
      t.fillStyle = '#4a3620';
      fillPoly(t, [[x + 6, h - 6], [x + 13, h - 2], [x + 6, h - 2]], '#4a3620');
    }
    // Grout that ran over the top board as it was poured.
    t.fillStyle = 'rgba(150,148,142,.75)';
    t.fillRect(0, 0, w, 2.4);
    for (let x = r() * 30; x < w; x += 20 + r() * 50) t.fillRect(x, 2, 2 + r() * 4, 2 + r() * 6);
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => concreteTop(t, w, d, seeded(479), '#8c8a84'));
  tarp(g, cols[0] + 12, cols[1], pl.y + SLAB);
  // Starter bars at the back over each column, a little bent, tied with wire.
  for (const cx of cols) {
    for (let k = 0; k < 4; k++) {
      const x = cx + 1 + k * 3.4;
      const [ax, ay] = P(x, pl.y, DZ - 4);
      const [bx, by] = P(x + (k - 1.5) * 0.8, pl.y - 20 - (k % 2) * 4, DZ - 4);
      g.strokeStyle = '#5a321e';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
      g.strokeStyle = 'rgba(255,200,160,.18)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(ax - 0.5, ay);
      g.lineTo(bx - 0.5, by);
      g.stroke();
    }
    const [tx, ty] = P(cx, pl.y - 9, DZ - 4);
    g.fillStyle = 'rgba(150,150,150,.6)';
    g.fillRect(tx, ty, 13, 1);
  }
}
// A canvas sheet tied up under the floor's back edge between the columns, weathered green, sagging, the folds hanging straight down.
function tarp(g, x0, x1, y) {
  const z = DZ - 4;
  const r = seeded(491);
  const n = 14;
  const hem = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    hem.push([mix(x0, x1, u), y + 16 + Math.sin(u * Math.PI) * 7 + (r() - 0.5) * 4 + (u > 0.75 ? (u - 0.75) * 30 : 0)]);
  }
  const pts = [P(x0, y, z), P(x1, y, z), ...hem.reverse().map(([x, yy]) => P(x, yy, z))];
  g.save();
  pathOf(g, pts);
  g.clip();
  const [ax] = P(x0, y, z);
  const [bx] = P(x1, y, z);
  const f = g.createLinearGradient(ax, 0, bx, 0);
  for (let i = 0; i <= 10; i++) f.addColorStop(i / 10, i % 2 ? '#3c4a3a' : '#4a5a46');
  g.fillStyle = f;
  g.fillRect(ax - 2, P(x0, y, z)[1] - 2, bx - ax + 4, 80);
  g.fillStyle = vgrad(g, P(x0, y, z)[1], P(x0, y + 60, z)[1], [[0, 'rgba(0,0,0,.45)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
  g.fillRect(ax - 2, P(x0, y, z)[1] - 2, bx - ax + 4, 80);
  g.restore();
  g.strokeStyle = 'rgba(14,16,14,.7)';
  g.lineWidth = 1;
  pathOf(g, pts);
  g.stroke();
  // Its ties at the corners and the middle.
  for (const x of [x0 + 4, (x0 + x1) / 2, x1 - 4]) {
    const [tx, ty] = P(x, y, z);
    g.fillStyle = '#a89470';
    g.fillRect(tx - 1, ty - 1, 2, 5);
  }
}

// Right: the rendered building's new storey, in brick. Two piers at the back built up to a precast floor, the wall from the left one
// only started, racked back in steps, the last course still open; the floor's far end out over the crates on a builder's steel prop.
function newStoreyRight(g, q) {
  const pl = BEAM_R;
  const r = seeded(481);
  const yb = DECK_R.y;
  const zf = DZ - 9;
  const x0 = pl.x + 8;
  const x1 = pl.x + 70;
  // The wall's top course, stepping down a course every half brick from the left pier.
  const topAt = (x) => {
    const u = x - x0;
    if (u < 20) return pl.y + SLAB;
    return Math.min(yb, pl.y + SLAB + Math.floor((u - 20) / 8.5 + 1) * 6.4);
  };
  block(g, q, { x0, x1, y0: pl.y + SLAB, y1: yb, zf, zb: DZ - 1, ink: false }, (t, w, h, S) => {
    t.save();
    t.beginPath();
    t.moveTo(0, h);
    for (let x = 0; x <= w; x += 1) t.lineTo(x, topAt(x0 + x - S) - pl.y - SLAB);
    t.lineTo(w, h);
    t.closePath();
    t.clip();
    bricks(t, w, h, r, { palette: NEW_BRICK, mortar: '#4a3a32' });
    t.fillStyle = vgrad(t, 0, h, [[0, 'rgba(30,36,56,.2)'], [1, 'rgba(0,0,0,.35)']]);
    t.fillRect(0, 0, w, h);
    t.restore();
  });
  // Mortar squeezed out along the open top course.
  for (let x = x0 + 20; x < x1; x += 8.5) {
    const [sx, sy] = P(x, topAt(x), zf);
    g.fillStyle = 'rgba(168,160,146,.5)';
    g.fillRect(sx, sy - 0.6, 8.5 * sOf(zf), 1.2);
  }
  for (const [px, seed] of [[pl.x + 8, 483], [pl.x + 70, 485]]) {
    block(g, q, { x0: px, x1: px + 18, y0: pl.y + SLAB, y1: yb, zf: DZ - 11, zb: DZ - 1, rough: 0.6, seed }, (t, w, h) => {
      bricks(t, w, h, seeded(seed), { palette: NEW_BRICK, mortar: '#4a3a32' });
      t.fillStyle = 'rgba(255,240,220,.08)';
      t.fillRect(0, 0, 2, h);
      shadeTop(t, w, h, 14, 0.5);
    });
  }
  // The prop: a steel tube and its screw, a head plate under the floor, the foot on a board across the crate's lid.
  const px = pl.x + pl.w - 22;
  block(g, q, { x0: px, x1: px + 5, y0: pl.y + SLAB, y1: SILL_R.y, zf: DZ - 6, zb: DZ - 1, ink: true }, (t, w, h) => {
    t.fillStyle = '#3a4048';
    t.fillRect(0, 0, w, h);
    t.fillStyle = 'rgba(210,222,240,.3)';
    t.fillRect(0.8, 0, 0.8, h);
    t.fillStyle = '#23272c';
    t.fillRect(-1, h * 0.55, w + 2, 4);
  });
  for (const [y, wd] of [[pl.y + SLAB + 2, 14], [SILL_R.y, 18]]) {
    const [bx, by] = P(px + 2.5 - wd / 2, y, DZ - 4);
    g.fillStyle = y === SILL_R.y ? '#5e4428' : '#2a2e34';
    g.fillRect(bx, by - 2.5, wd, 2.5);
  }
  // The precast slab: a smooth grey edge with its lifting eyes still in, a steel angle along the top.
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + SLAB, zf: -DZ, zb: DZ, rough: 0.5, seed: 487 }, (t, w, h, S) => {
    t.fillStyle = vgrad(t, 0, h, [[0, '#86847e'], [1, '#5e5c58']]);
    t.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 80) {
      t.fillStyle = 'rgba(20,20,22,.5)';
      t.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < w / 5; i++) {
      t.fillStyle = r() < 0.5 ? 'rgba(20,20,24,.1)' : 'rgba(240,240,236,.07)';
      t.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
    t.fillStyle = '#3c4046';
    t.fillRect(0, 0, w, 4);
    t.fillStyle = 'rgba(210,222,240,.3)';
    t.fillRect(0, 0, w, 0.9);
    for (const x of [S + 46, w - S - 52]) {
      t.strokeStyle = '#2a2a2c';
      t.lineWidth = 1.4;
      t.beginPath();
      t.moveTo(x, 8);
      t.lineTo(x + 3, 4);
      t.lineTo(x + 6, 8);
      t.stroke();
    }
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => concreteTop(t, w, d, seeded(489), '#85837e'));
}

// A builder's work light on a tripod at the back of the right storey, turned down onto the new wall: a warm pool on the floor.
// A festoon of work bulbs strung under the right slab's back edge, pier to prop: the builders' light, left on.
const FEST = { x0: 706, x1: 846, y: BEAM_R.y + SLAB + 2, z: DZ - 4, sag: 14, n: 7 };
function festoonAt(u) {
  const { x0, x1, y, z, sag } = FEST;
  return P(mix(x0, x1, u), y + Math.sin(u * Math.PI) * sag, z);
}
function festoon(g) {
  g.strokeStyle = '#1c1a18';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let i = 0; i <= 24; i++) {
    const [x, y] = festoonAt(i / 24);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  const r = seeded(881);
  for (let i = 1; i < FEST.n; i++) {
    const [x, y] = festoonAt(i / FEST.n);
    const dead = i === 4;
    g.fillStyle = '#26241f';
    g.fillRect(x - 1, y, 2, 2.4);
    g.fillStyle = dead ? '#4a4640' : '#ffd38a';
    fillPoly(g, [[x - 1.6, y + 2.4], [x + 1.6, y + 2.4], [x + 1.9, y + 4.6], [x, y + 6.2 + r() * 0.4], [x - 1.9, y + 4.6]], g.fillStyle);
    if (!dead) {
      g.fillStyle = 'rgba(255,250,230,.9)';
      g.fillRect(x - 0.5, y + 3.2, 1, 1.4);
    }
  }
}
const WORK = { x: 730, z: 10 };
function workLight(g) {
  const [x, y] = P(WORK.x, BEAM_R.y, WORK.z);
  const s = sOf(WORK.z);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.strokeStyle = '#22252a';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-9, 0);
  g.lineTo(0, -26);
  g.lineTo(9, 0);
  g.moveTo(0, -26);
  g.lineTo(2, 0);
  g.stroke();
  g.fillStyle = '#2c3036';
  fillPoly(g, [[-8, -34], [6, -36], [8, -24], [-6, -22]], '#2c3036');
  g.fillStyle = '#fff2c8';
  fillPoly(g, [[-6, -24.5], [7.5, -26], [6.5, -24], [-5.5, -22.6]], '#fff2c8');
  g.restore();
}

// Tether's things: his lamp (amber glass, his colour), silk spools; a winch drum on the right beam.
function lamp(g) {
  const [x, y] = P(LAMP.x, BEAM_L.y, LAMP.z);
  const s = sOf(LAMP.z);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#1e1b19';
  g.fillRect(-7, -3, 14, 3);
  g.fillRect(-6, -21, 12, 2);
  g.fillStyle = '#ffb24a';
  g.fillRect(-5, -19, 10, 16);
  g.fillStyle = '#ffe3a0';
  g.fillRect(-2, -15, 4, 8);
  g.fillStyle = '#1e1b19';
  g.fillRect(-6, -19, 1.5, 16);
  g.fillRect(4.5, -19, 1.5, 16);
  g.beginPath();
  g.moveTo(-6, -21);
  g.lineTo(0, -27);
  g.lineTo(6, -21);
  g.fill();
  g.strokeStyle = '#1e1b19';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(0, -29, 3, 0, TAU);
  g.stroke();
  g.restore();
}
function spool(g, x, y, z, rr = 7) {
  const [sx, sy] = P(x, y, z);
  const s = sOf(z);
  g.save();
  g.translate(sx, sy);
  g.scale(s, s);
  // On its side: two flanges, silk wound between.
  g.fillStyle = '#4a3420';
  g.beginPath();
  g.ellipse(-8, -rr, 2.5, rr, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#d8d0bc';
  g.fillRect(-8, -rr * 1.7, 16, rr * 1.4);
  g.fillStyle = 'rgba(120,110,95,.35)';
  for (let k = 0; k < 6; k++) g.fillRect(-8, -rr * 1.7 + k * 2.2, 16, 0.7);
  g.fillStyle = '#5a4028';
  g.beginPath();
  g.ellipse(8, -rr, 3, rr, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#2a1e14';
  g.beginPath();
  g.ellipse(8, -rr, 1.2, 2, 0, 0, TAU);
  g.fill();
  g.restore();
}
function winch(g) {
  const x = BEAM_R.x + BEAM_R.w - 40;
  const [sx, sy] = P(x, BEAM_R.y, 11);
  const s = sOf(11);
  g.save();
  g.translate(sx, sy);
  g.scale(s, s);
  g.fillStyle = '#26221f';
  g.fillRect(-16, -18, 3, 18);
  g.fillRect(13, -18, 3, 18);
  g.fillStyle = '#6a4a2c';
  g.fillRect(-13, -15, 26, 11);
  g.fillStyle = 'rgba(232,226,206,.7)';
  for (let k = 0; k < 5; k++) g.fillRect(-13, -14 + k * 2, 26, 0.8);
  g.strokeStyle = '#26221f';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(16, -10);
  g.lineTo(23, -10);
  g.lineTo(23, -2);
  g.stroke();
  g.restore();
}

// A crate: a boarded box with its frame boards, a diagonal brace, nails, and Tether's spool painted on the side; rough-edged.
function crate(g, q, x0, x1, y0, y1, zf, zb, seed, o = {}) {
  const r = seeded(seed);
  const base = o.base ?? '#8a6238';
  block(g, q, { x0, x1, y0, y1, zf, zb, rough: 1.6, seed }, (t, w, h, S) => {
    t.fillStyle = '#20160e';
    t.fillRect(0, 0, w, h);
    // The boards, each its own shade, grain along it.
    const n = Math.max(3, Math.round(h / 13));
    for (let i = 0; i < n; i++) {
      const by = (i * h) / n;
      const bh = h / n - 1;
      t.fillStyle = tint(base, r() * 0.2 - 0.05);
      t.fillRect(0, by + 0.5, w, bh);
      t.fillStyle = 'rgba(255,226,170,.12)';
      t.fillRect(0, by + 0.5, w, 1);
      t.strokeStyle = 'rgba(50,32,16,.35)';
      t.lineWidth = 0.6;
      for (let k = 0; k < 3; k++) {
        t.beginPath();
        const gy = by + 2 + r() * (bh - 4);
        t.moveTo(0, gy);
        t.bezierCurveTo(w * 0.3, gy + (r() - 0.5) * 3, w * 0.6, gy + (r() - 0.5) * 3, w, gy + (r() - 0.5) * 2);
        t.stroke();
      }
    }
    // The frame: boards round each face, darker, lit on top, and the brace corner to corner.
    for (const [fx, fw] of [[0, S], [S, w - 2 * S]]) {
      if (fw <= 0) continue;
      const fb = 7;
      t.fillStyle = tint(base, 0.28);
      t.fillRect(fx, 0, fw, fb);
      t.fillRect(fx, h - fb, fw, fb);
      t.fillRect(fx, 0, fb, h);
      t.fillRect(fx + fw - fb, 0, fb, h);
      t.save();
      t.beginPath();
      t.rect(fx + fb, fb, fw - 2 * fb, h - 2 * fb);
      t.clip();
      t.strokeStyle = tint(base, 0.3);
      t.lineWidth = 7;
      t.beginPath();
      t.moveTo(fx + fb, h - fb);
      t.lineTo(fx + fw - fb, fb);
      t.stroke();
      t.restore();
      t.fillStyle = 'rgba(255,226,170,.16)';
      t.fillRect(fx, 0, fw, 1.2);
      t.fillStyle = 'rgba(0,0,0,.3)';
      t.fillRect(fx, h - 2, fw, 2);
      t.fillStyle = '#1c1612';
      for (const [nx, ny] of [[fx + 3, 3], [fx + fw - 5, 3], [fx + 3, h - 5], [fx + fw - 5, h - 5]]) t.fillRect(nx, ny, 1.6, 1.6);
    }
    // Round eleven: crates that have been used: knots in the boards, one board split with dark showing through, scuffed pale
    // corners, a soot kiss, and on the plain one a paper shipping tag tacked on, its corner curling.
    for (let i = 0; i < 4; i++) {
      const kx = S + r() * (w - 2 * S);
      const ky = 10 + r() * (h - 20);
      t.fillStyle = 'rgba(48,30,14,.55)';
      t.beginPath();
      t.ellipse(kx, ky, 2.6 + r() * 2, 1.6 + r(), 0, 0, TAU);
      t.fill();
      t.strokeStyle = 'rgba(48,30,14,.3)';
      t.lineWidth = 0.6;
      t.beginPath();
      t.ellipse(kx, ky, 6 + r() * 3, 3 + r(), 0, 0, TAU);
      t.stroke();
    }
    {
      const cy = 9 + r() * (h - 24);
      const cx0 = S + 10 + r() * (w - 2 * S) * 0.3;
      t.strokeStyle = '#140d07';
      t.lineWidth = 1.6;
      t.beginPath();
      t.moveTo(cx0, cy);
      for (let x = cx0; x < cx0 + 34; x += 6) t.lineTo(x, cy + (r() - 0.5) * 2.4);
      t.stroke();
    }
    t.fillStyle = 'rgba(230,206,160,.16)';
    for (const [cx, cy] of [[S + 2, 2], [w - S - 10, 2], [S + 2, h - 10]]) t.fillRect(cx, cy, 8 + r() * 4, 7);
    const soot = t.createRadialGradient(w - S - 6, h, 0, w - S - 6, h, h * 0.8);
    soot.addColorStop(0, 'rgba(14,9,6,.45)');
    soot.addColorStop(1, 'rgba(14,9,6,0)');
    t.fillStyle = soot;
    t.fillRect(0, 0, w, h);
    if (!o.mark && o.tag !== false) {
      const tx = S + (w - 2 * S) * 0.26;
      const ty = h * 0.3;
      t.save();
      t.translate(tx, ty);
      t.rotate(-0.08);
      t.fillStyle = '#c9b98e';
      t.beginPath();
      t.moveTo(0, 0);
      t.lineTo(30, 0);
      t.lineTo(30, 17);
      t.quadraticCurveTo(26, 22, 22, 20);
      t.lineTo(0, 20);
      t.closePath();
      t.fill();
      t.fillStyle = 'rgba(90,70,40,.35)';
      t.fillRect(0, 14, 30, 6);
      t.strokeStyle = 'rgba(60,40,20,.7)';
      t.lineWidth = 0.9;
      for (const ly of [6, 10, 14]) {
        t.beginPath();
        t.moveTo(4, ly);
        t.lineTo(26 - (ly === 14 ? 8 : 0), ly);
        t.stroke();
      }
      t.fillStyle = '#1c1612';
      t.fillRect(13.5, 1.5, 2, 2);
      t.restore();
    }
    // The mark: a spool and a thread, Tether's, painted quick and worn.
    if (o.mark) {
      const mx = S + (w - 2 * S) * 0.62;
      const my = h * 0.52;
      t.strokeStyle = 'rgba(232,226,206,.5)';
      t.lineWidth = 2;
      t.beginPath();
      t.ellipse(mx, my, 7, 9, 0, 0, TAU);
      t.moveTo(mx - 9, my - 9);
      t.lineTo(mx + 9, my - 9);
      t.moveTo(mx - 9, my + 9);
      t.lineTo(mx + 9, my + 9);
      t.moveTo(mx + 7, my);
      t.quadraticCurveTo(mx + 18, my + 6, mx + 22, my - 4);
      t.stroke();
    }
    // Shade low down.
    t.fillStyle = vgrad(t, h * 0.5, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    t.fillRect(0, h * 0.5, w, h * 0.5);
  });
  top(g, q, x0, x1 - x0, y0, (t, w, d) => {
    t.fillStyle = '#20160e';
    t.fillRect(0, 0, w, d);
    let x = 0;
    while (x < w) {
      const bw = 12 + r() * 8;
      t.fillStyle = tint(o.lid ?? '#a07648', r() * 0.18);
      t.fillRect(x + 0.6, 0.5, Math.min(bw, w - x) - 1.2, d - 1);
      t.fillStyle = 'rgba(60,40,20,.3)';
      t.fillRect(x + 3, 1, 0.6, d - 2);
      x += bw;
    }
    t.fillStyle = tint(o.lid ?? '#a07648', 0.3);
    t.fillRect(0, 0, w, 3);
    t.fillRect(0, d - 3, w, 3);
    t.fillStyle = 'rgba(255,236,200,.14)';
    t.fillRect(0, d - 3, w, 1);
  }, (zb - zf) / 2);
}

export function bakeBellLoft(g, view, left, top0, wide, tall) {
  const q = g.getTransform().a;
  sky(g, left, top0, wide, tall);
  crane(g);
  // Back to front: the tower behind everything, the right storey's back wall, the chimney stack and the crates, the two buildings,
  // then the new storeys' columns and floors over them, and the fog over every wall's foot.
  spire(g);
  tower(g, q);
  chimneyStack(g, q, SILL_L);
  catLadder(g);
  crateStack(g, q, SILL_R);
  building(g, q, DECK_L, { seed: 71, win: 236, crack: 318, pipe: 368, lit: true, box: true });
  building(g, q, DECK_R, {
    seed: 79,
    render: true,
    grey: true,
    win: 678,
    lit: true,
    holes: [[612, 32, 15, 9], [792, 44, 24, 11], [748, 12, 10, 6]],
    cracks: [[640, 4], [762, 18]],
  });
  newStoreyRight(g, q);
  newStoreyLeft(g, q);
  fogBank(g, left, wide, top0 + tall);
  lamp(g);
  spool(g, 142, BEAM_L.y, 12);
  spool(g, 162, BEAM_L.y, 12, 6);
  spool(g, 152, BEAM_L.y - 12, 12, 5.5);
  winch(g);
  workLight(g);
  festoon(g);
  HEAD_C = null;
}

// The headstock, baked on its own: drawn live after the bell, which hangs behind its front.
let HEAD_C = null;
const HB = [HEAD.x - 10, HEAD.y - 14, HEAD.w + 20, 46];
function headSprite(q) {
  const c = canvas(HB[2] * q, HB[3] * q);
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, -HB[0] * q, -HB[1] * q);
  const r = seeded(611);
  // The tower's cornice: long stones, a lit roll along the top, a sunk line, the undercut in shadow; the founder's year cut in.
  block(g, q, { x0: HEAD.x, x1: HEAD.x + HEAD.w, y0: HEAD.y, y1: HEAD.y + 24, zf: -DZ, zb: DZ, rough: 1.2, seed: 613 }, (t, w, h, S) => {
    t.fillStyle = '#8a877f';
    t.fillRect(0, 0, w, h);
    let x = -r() * 20;
    while (x < w) {
      const l = 44 + r() * 30;
      t.fillStyle = tint('#8e8b83', r() * 0.14 - 0.04);
      t.fillRect(x + 0.6, 0, l - 1.2, h);
      t.fillStyle = 'rgba(20,20,24,.55)';
      t.fillRect(x + l - 0.6, 0, 1.2, h);
      x += l;
    }
    for (let i = 0; i < w / 10; i++) {
      const sx = r() * w;
      t.fillStyle = vgrad(t, 6, h, [[0, 'rgba(24,24,28,.18)'], [1, 'rgba(24,24,28,0)']]);
      t.fillRect(sx, 6, 2 + r() * 5, h - 6);
    }
    t.fillStyle = 'rgba(244,246,252,.3)';
    t.fillRect(0, 0, w, 1.6);
    t.fillStyle = 'rgba(20,20,24,.45)';
    t.fillRect(0, 6, w, 1.2);
    t.fillStyle = vgrad(t, h * 0.6, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
    t.fillRect(0, h * 0.6, w, h * 0.4);
    t.font = `bold ${Math.round(h * 0.36)}px serif`;
    t.textBaseline = 'middle';
    t.fillStyle = 'rgba(30,30,34,.4)';
    t.fillText('ANNO · MDCCXII', S + w * 0.36, h * 0.6);
    t.fillStyle = 'rgba(240,240,246,.1)';
    t.fillText('ANNO · MDCCXII', S + w * 0.36 + 0.6, h * 0.6 + 0.8);
  });
  top(g, q, HEAD.x, HEAD.w, HEAD.y, (t, w, d) => {
    // The roof's flags: big pale slabs, joints running back, the front row the lightest.
    t.fillStyle = '#4a4844';
    t.fillRect(0, 0, w, d);
    for (let k = 0; k < 2; k++) {
      let x = -r() * 30;
      while (x < w) {
        const l = 40 + r() * 36;
        t.fillStyle = tint('#9a978f', r() * 0.12 - 0.04 + (1 - k) * 0.12);
        t.fillRect(x + 0.6, (k * d) / 2 + 0.5, l - 1.2, d / 2 - 1);
        x += l;
      }
    }
    t.fillStyle = 'rgba(0,0,0,.22)';
    t.fillRect(0, 0, w, 4);
  });
  return c;
}

// ---------- The bell ----------

let BELL_C = null;
function bellSprite(q) {
  const { w, h } = BELL;
  const pad = 8;
  const c = canvas((w + pad * 2) * q, (h + pad * 2) * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(pad + w / 2, pad);
  // Profile: crown, shoulder, waist, the sound bow flaring to the lip.
  const half = (u) => {
    if (u < 0.08) return 0.26 + u * 1.5;
    if (u < 0.22) return 0.38 + (u - 0.08) * 0.5;
    if (u < 0.75) return 0.45 + (u - 0.22) * 0.12;
    return 0.51 + (u - 0.75) ** 1.6 * 3.2;
  };
  const path = () => {
    g.beginPath();
    g.moveTo(-half(0) * w, 8);
    for (let u = 0; u <= 1.0001; u += 0.02) g.lineTo(-half(u) * w, 8 + u * (h - 8));
    for (let u = 1; u >= 0; u -= 0.02) g.lineTo(half(u) * w, 8 + u * (h - 8));
    // A domed crown, not a flat lid.
    g.quadraticCurveTo(0, -1, -half(0) * w, 8);
    g.closePath();
  };
  // The canons on the crown.
  g.fillStyle = '#5a3c14';
  g.beginPath();
  g.roundRect(-14, 0, 28, 10, 3);
  g.fill();
  path();
  const f = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  f.addColorStop(0, '#3e2a0e');
  f.addColorStop(0.22, '#8a6024');
  f.addColorStop(0.4, '#c9984a');
  f.addColorStop(0.5, '#e6bd70');
  f.addColorStop(0.62, '#a87a34');
  f.addColorStop(1, '#3a260c');
  g.fillStyle = f;
  g.fill();
  // Bands cast round it, the lip's bead, old green in the low folds.
  g.save();
  path();
  g.clip();
  for (const [u, th, a] of [[0.2, 2, 0.35], [0.24, 1, 0.25], [0.7, 1.6, 0.3], [0.74, 1, 0.22]]) {
    g.fillStyle = `rgba(40,26,8,${a})`;
    g.fillRect(-w, 8 + u * (h - 8), w * 2, th);
    g.fillStyle = 'rgba(255,230,160,.2)';
    g.fillRect(-w, 8 + u * (h - 8) + th, w * 2, 0.8);
  }
  g.fillStyle = 'rgba(90,124,98,.22)';
  g.fillRect(-w, 8 + 0.76 * (h - 8), w * 2, 4);
  // Patina: verdigris run down from under each band, where the rain got in through the louvres.
  const pr2 = seeded(71);
  for (const u of [0.22, 0.25, 0.72]) {
    for (let i = 0; i < 9; i++) {
      const sx = (pr2() - 0.5) * w * 0.95;
      const sy = 8 + u * (h - 8) + 2;
      const len = 6 + pr2() * (u < 0.5 ? 34 : 18);
      const sw = 1.2 + pr2() * 2.6;
      g.fillStyle = vgrad(g, sy, sy + len, [[0, 'rgba(96,150,124,.55)'], [0.5, 'rgba(84,134,112,.3)'], [1, 'rgba(84,134,112,0)']]);
      g.beginPath();
      g.moveTo(sx - sw / 2, sy);
      g.lineTo(sx + sw / 2, sy);
      g.lineTo(sx + sw * 0.15, sy + len);
      g.lineTo(sx - sw * 0.15, sy + len);
      g.closePath();
      g.fill();
    }
  }
  // Green bloom in the waist's hollow and round the crown.
  g.fillStyle = 'rgba(90,140,116,.16)';
  g.fillRect(-w, 8, w * 2, 6);
  g.fillStyle = 'rgba(255,240,200,.18)';
  g.fillRect(-w * 0.12, 10, w * 0.05, h * 0.62);
  g.restore();
  // The mouth: the dark inside under the lip, seen a little from above.
  g.fillStyle = '#1a1006';
  g.beginPath();
  g.ellipse(0, h - 1, half(1) * w - 2, 5, 0, Math.PI, TAU);
  g.fill();
  g.fillStyle = '#7a5420';
  g.beginPath();
  g.ellipse(0, h, half(1) * w, 3.2, 0, 0, Math.PI);
  g.fill();
  c.pad = pad;
  return c;
}

// ---------- Live: the snapshot ----------

const st = {
  lives: new Map(),
  onWeb: new Map(),
  bodies: [],
  ripples: [],
  swings: [],
  tolls: [],
  dust: [],
  birds: [],
  birdsAt: -1e9,
  kick: [],
  livesSum: -1,
};
// Called each frame with the newest snapshot `b`, the one before `a` and how far between (client.js `positionOf` for your own).
export function note(b, a, mix01, now, positionOf) {
  const bodies = [];
  let sum = 0;
  for (const p of b.p) {
    sum += Math.max(0, p.lives);
    const was = st.lives.get(p.id);
    if (was !== undefined && p.lives < was) knocked(now, p.lives === 1);
    st.lives.set(p.id, p.lives);
    if (p.lives <= 0 || p.hero === null) continue;
    const q = a?.p?.find((o) => o.id === p.id) || p;
    const at = positionOf?.(p.id);
    const x = at ? at.x : mix(q.x, p.x, mix01);
    const y = at ? at.y : mix(q.y, p.y, mix01);
    bodies.push({ x, y });
    const on = Math.abs(y - WEB.y) < 2.5 && x > WEB.x && x < WEB.x + WEB.w;
    const prev = st.onWeb.get(p.id);
    if (on && prev === false) ripple(x, 5, now);
    if (!on && prev === true && y > WEB.y + 2 && x > WEB.x && x < WEB.x + WEB.w) {
      // Down through the silk: the strands part and spring back.
      ripple(x, -9, now, true);
      playAt('loftsilk', (x - VX) / VX, 0.7);
    }
    st.onWeb.set(p.id, on);
  }
  st.bodies = bodies;
  // A new round (everyone's lives back up): the pigeons go out of the arch.
  if (sum > st.livesSum && st.livesSum >= 0) startBirds(now);
  if (st.livesSum < 0) startBirds(now);
  st.livesSum = sum;
}
function knocked(now, last) {
  const n = last ? 3 : 1;
  st.swings.push({ at: now, a: last ? 0.2 : 0.12 });
  for (let k = 0; k < n; k++) st.tolls.push(now + 160 + k * 900);
  st.kick.push(now);
}
function ripple(x, a, now, torn = false) {
  st.ripples.push({ x, a, at: now, torn });
  if (st.ripples.length > 12) st.ripples.shift();
}
function startBirds(now) {
  if (now - st.birdsAt < 3000) return;
  st.birdsAt = now;
  const r = seeded(Math.floor(now) % 9973);
  st.birds = Array.from({ length: 6 }, (_, i) => ({ x: BELL.x + (r() - 0.5) * 260, side: i % 2 ? 1 : -1, d: 0.6 + r() * 0.8, at: now + i * 110 + r() * 160, ph: r() * TAU }));
  play('flap');
}
// Whether anything moves (thumbs and stills draw the rest pose).
export function resetLoft() {
  st.lives.clear();
  st.onWeb.clear();
  st.ripples.length = 0;
  st.swings.length = 0;
  st.tolls.length = 0;
  st.dust.length = 0;
  st.birds = [];
  st.kick.length = 0;
  st.livesSum = -1;
}

// ---------- Live: drawing ----------

const bellAngle = (now) => {
  let a = Math.sin(now / 2300) * 0.012;
  for (const s of st.swings) {
    const t = (now - s.at) / 1000;
    if (t < 0) continue;
    a += s.a * Math.exp(-t / 3.2) * Math.sin(t * TAU / 1.8);
  }
  return a;
};
// The web's sag at x: feet press it down, landings ripple out along it, a drop through springs it up.
function sag(x, now) {
  const u = (x - WEB.x) / WEB.w;
  if (u <= 0 || u >= 1) return 0;
  const pin = Math.sqrt(Math.sin(Math.PI * u));
  let d = 0;
  for (const b of st.bodies) if (Math.abs(b.y - WEB.y) < 3) d += 2.6 * Math.exp(-(((x - b.x) / 42) ** 2));
  for (const r of st.ripples) {
    const t = now - r.at;
    if (t > 1400) continue;
    const dx = Math.abs(x - r.x);
    d += r.a * Math.exp(-t / 380) * Math.cos((dx - t * 0.42) * 0.09) * Math.exp(-dx / 170) * (dx < t * 0.42 + 20 ? 1 : 0);
  }
  return d * pin;
}

function drawWeb(g, now) {
  const x0 = WEB.x;
  const x1 = WEB.x + WEB.w;
  const step = 8;
  const pts = [];
  for (let x = x0; x <= x1 + 0.1; x += step) pts.push([x, sag(x, now)]);
  const zs = [-DUCT_DZ, -2.2, 2.2, DUCT_DZ];
  const at = (x, s, z) => P(x, WEB.y + s, z);
  // Under it: loose threads hanging in loops, swaying.
  g.strokeStyle = `rgba(${SILK},.22)`;
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const xa = x0 + 40 + i * 52;
    const xb = xa + 34 + (i % 3) * 14;
    const dz = (i % 3) - 1;
    const hang = 9 + ((i * 7) % 13) + Math.sin(now / 1300 + i) * 2;
    const [ax, ay] = at(xa, sag(xa, now), dz * 3);
    const [bx, by] = at(xb, sag(xb, now), dz * 3);
    g.moveTo(ax, ay);
    g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + hang, bx, by);
  }
  g.stroke();
  // A thin sheet of silk between the back and front cables, so the floor reads as a floor.
  g.fillStyle = `rgba(${SILK},.12)`;
  g.beginPath();
  for (const [i, [x, s]] of pts.entries()) {
    const [sx, sy] = at(x, s, zs[0]);
    if (i) g.lineTo(sx, sy);
    else g.moveTo(sx, sy);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const [sx, sy] = at(pts[i][0], pts[i][1] + 1.5, zs[3]);
    g.lineTo(sx, sy);
  }
  g.closePath();
  g.fill();
  // The front edge's thickness: the silk bunched into a rope, a shadowed underside below it.
  g.strokeStyle = 'rgba(20,18,16,.35)';
  g.lineWidth = 2.2;
  g.beginPath();
  for (const [i, [x, s]] of pts.entries()) {
    const [sx, sy] = at(x, s + 2.2, zs[3]);
    if (i) g.lineTo(sx, sy);
    else g.moveTo(sx, sy);
  }
  g.stroke();
  // The cross threads between the cables, zigzag across the width (the floor you stand on).
  g.strokeStyle = `rgba(${SILK},.5)`;
  g.lineWidth = 0.65;
  g.beginPath();
  for (let k = 0; k < zs.length - 1; k++) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [xa, sa] = pts[i];
      const [xb, sb] = pts[i + 1];
      const [ax, ay] = at(xa, sa, zs[k + (i % 2)]);
      const [bx, by] = at(xb, sb, zs[k + 1 - (i % 2)]);
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
    }
  }
  g.stroke();
  // The cables, back to front, brighter at the front and where the moon falls down the middle.
  // Each one a twisted silk rope: a shadowed underside, the body, then the twist picked out in short lit strokes.
  for (const [k, z] of zs.entries()) {
    const line = (dy) => {
      g.beginPath();
      for (const [i, [x, s]] of pts.entries()) {
        const [sx, sy] = at(x, s + dy, z);
        if (i) g.lineTo(sx, sy);
        else g.moveTo(sx, sy);
      }
    };
    const lw = 1.3 + k * 0.55;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(18,16,14,.4)';
    g.lineWidth = lw + 1.2;
    line(0.8);
    g.stroke();
    g.strokeStyle = `rgba(${SILK},${0.55 + k * 0.13})`;
    g.lineWidth = lw;
    line(0);
    g.stroke();
    g.strokeStyle = `rgba(255,252,240,${0.35 + k * 0.12})`;
    g.lineWidth = Math.max(0.6, lw * 0.45);
    g.setLineDash([2.5, 3.5]);
    g.lineDashOffset = k * 1.7;
    line(-lw * 0.2);
    g.stroke();
    g.setLineDash([]);
  }
  g.lineCap = 'butt';
  // Glints: dew on the front ropes catching the moon, each one breathing.
  for (let i = 0; i < 7; i++) {
    const x = x0 + 30 + ((i * 137) % (WEB.w - 60));
    const z = i % 2 ? zs[3] : zs[2];
    const a = 0.25 + 0.55 * Math.max(0, Math.sin(now / 700 + i * 2.3));
    const [sx, sy] = at(x, sag(x, now), z);
    g.fillStyle = `rgba(255,250,236,${a})`;
    g.fillRect(sx - 0.8, sy - 0.8, 1.6, 1.6);
    g.fillStyle = `rgba(255,250,236,${a * 0.45})`;
    g.fillRect(sx - 3, sy - 0.35, 6, 0.7);
    g.fillRect(sx - 0.35, sy - 3, 0.7, 6);
  }
  g.strokeStyle = 'rgba(244,240,226,.35)';
  g.lineWidth = 1.1;
  g.beginPath();
  for (const [i, [x, s]] of pts.entries()) {
    if (Math.abs(x - VX) > 120) continue;
    const [sx, sy] = at(x, s, -DUCT_DZ);
    if (Math.abs(x - VX) > 112) g.moveTo(sx, sy);
    else g.lineTo(sx, sy);
  }
  g.stroke();
  // Anchors: fans from each end, down to the new floor and across to the tower's corner.
  g.strokeStyle = `rgba(${SILK},.4)`;
  g.lineWidth = 0.6;
  g.beginPath();
  for (const s of [-1, 1]) {
    const ex = s < 0 ? x0 : x1;
    const beam = s < 0 ? BEAM_L : BEAM_R;
    const tx0 = s < 0 ? TOWER.x0 + 4 : TOWER.x1 - 4;
    for (const z of [-DUCT_DZ, 0, DUCT_DZ]) {
      const [ax, ay] = at(ex, 0, z);
      for (const [tx, ty, tz] of [
        [ex + s * 60, beam.y, z * 1.6],
        [ex + s * 110, beam.y, z * 1.4],
        [s < 0 ? beam.x + 30 : beam.x + beam.w - 30, beam.y, z],
        [tx0, WEB.y - 46, TOWER.z],
        [tx0, WEB.y + 22, TOWER.z],
      ]) {
        const [bx, by] = P(tx, ty, tz);
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
      }
    }
    // Stays from the cables' middles up to the headstock, a few each side.
    for (let i = 1; i <= 3; i++) {
      const x = s < 0 ? HEAD.x + 8 + i * 24 : HEAD.x + HEAD.w - 8 - i * 24;
      const wx = s < 0 ? x0 + 60 + i * 34 : x1 - 60 - i * 34;
      const [ax, ay] = at(wx, sag(wx, now), 0);
      const [bx, by] = P(x, HEAD.y + 24, 0);
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
    }
  }
  g.stroke();
  // A drop through: the parted strands' ends curling back for a moment.
  for (const r of st.ripples) {
    if (!r.torn) continue;
    const t = now - r.at;
    if (t > 650) continue;
    const k = 1 - t / 650;
    g.strokeStyle = `rgba(${SILK},${0.6 * k})`;
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const [ax, ay] = at(r.x + side * (6 + i * 2), 0, -4 + i * 1.6);
      g.moveTo(ax, ay);
      g.quadraticCurveTo(ax + side * 8 * k, ay + 10 * k, ax + side * 3, ay + 16 * k + 2);
    }
    g.stroke();
  }
}

let COCOON_C = null;
function cocoonSprite(q) {
  const c = canvas(14 * q, 30 * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  g.fillStyle = '#cfc6b0';
  g.beginPath();
  g.ellipse(7, 15, 6, 13, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(90,80,64,.4)';
  g.beginPath();
  g.ellipse(9, 16, 3.5, 11, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(244,238,222,.7)';
  g.lineWidth = 0.6;
  for (let k = 0; k < 9; k++) {
    g.beginPath();
    g.moveTo(1.5, 5 + k * 2.6);
    g.quadraticCurveTo(7, 7 + k * 2.6 + (k % 2 ? 2 : -1), 12.5, 4 + k * 2.6);
    g.stroke();
  }
  return c;
}
const COCOONS = [
  { x: HEAD.x + 30, y: HEAD.y + 24, z: 12, len: 10, seed: 1 },
  { x: HEAD.x + HEAD.w - 46, y: HEAD.y + 24, z: 12, len: 16, seed: 2 },
  { x: BEAM_L.x + BEAM_L.w - 52, y: BEAM_L.y + SLAB, z: 8, len: 12, seed: 3 },
];
function drawCocoons(g, now, q) {
  COCOON_C ??= cocoonSprite(q);
  for (const c of COCOONS) {
    let a = Math.sin(now / 900 + c.seed * 2) * 0.05;
    for (const k of st.kick) {
      const t = now - k;
      if (t >= 0 && t < 3000) a += 0.32 * Math.exp(-t / 800) * Math.sin(t / 170 + c.seed);
    }
    const [sx, sy] = P(c.x, c.y, c.z);
    const s = sOf(c.z);
    g.save();
    g.translate(sx, sy);
    g.rotate(a);
    g.scale(s, s);
    g.strokeStyle = `rgba(${SILK},.6)`;
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, c.len);
    g.stroke();
    g.drawImage(COCOON_C, -7, c.len - 1, 14, 30);
    g.restore();
  }
}

function drawDust(g, now) {
  st.dust = st.dust.filter((d) => now - d.at < 2600);
  g.fillStyle = 'rgba(214,200,176,.55)';
  for (const d of st.dust) {
    const t = now - d.at;
    const [sx, sy] = P(d.x + Math.sin(t / 300 + d.x) * 4, d.y + t * d.v, d.z);
    g.globalAlpha = 1 - t / 2600;
    g.fillRect(sx, sy, 1.2, 1.2);
  }
  g.globalAlpha = 1;
}
function drawBirds(g, now) {
  for (const b of st.birds) {
    const t = (now - b.at) / 1000;
    if (t < 0 || t > 2.6) continue;
    // Off the headstock where they roost, up and out toward us over the street.
    const z = 4 - t * 150;
    const x = b.x + b.side * t * t * 160 * b.d;
    const y = HEAD.y - 4 - t * 70 - t * t * 40;
    const [sx, sy] = P(x, y, z);
    const s = sOf(z) * 1.3;
    const flap = Math.sin(now / 45 + b.ph);
    g.save();
    g.translate(sx, sy);
    g.scale(s * b.side, s);
    g.fillStyle = '#2a2a30';
    g.beginPath();
    g.ellipse(0, 0, 6, 3, -0.2, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-2, -1);
    g.lineTo(-6, -1 - 8 * flap);
    g.lineTo(3, -1);
    g.moveTo(-1, 0);
    g.lineTo(-4, -6 * flap + 2);
    g.lineTo(4, 0);
    g.fill();
    g.beginPath();
    g.arc(5.5, -1.5, 2.2, 0, TAU);
    g.fill();
    g.restore();
  }
}

// The bell's tolls, as they come due.
function ring(now) {
  while (st.tolls.length && st.tolls[0] <= now) {
    const t = st.tolls.shift();
    if (now - t < 300) play('loftbell');
    // Each toll shakes a little dust down off the beams and the headstock.
    for (let i = 0; i < 26; i++) {
      const src = [BEAM_L, BEAM_R, HEAD][i % 3];
      st.dust.push({ at: t, x: src.x + ((i * 53) % src.w), y: src.y + 24, z: -8 + ((i * 7) % 20), v: 0.05 + ((i * 13) % 10) / 200 });
    }
    st.lastToll = t;
  }
}

// After the arena's picture, before the fighters.
export function drawLoftLive(g, view, now) {
  const q = Math.max(1, g.getTransform().a);
  ring(now);
  // Fog drifting slow across the tower's foot, behind everyone.
  for (let i = 0; i < 6; i++) {
    const x = ((i * 271 + now * (0.006 + (i % 3) * 0.003)) % 1500) - 270;
    const y = MIST - 18 + (i % 3) * 14 + Math.sin(now / 4100 + i) * 4;
    glow(g, '150,162,196', x, y, 240 + (i % 2) * 90, 0.16, 16 + (i % 3) * 5);
  }
  // A thread of smoke from the plain chimney pot, leaning off with the wind.
  for (let i = 0; i < 7; i++) {
    const per = 5200 + i * 260;
    const u = ((now + i * 811) % per) / per;
    const [sx, sy] = P(POT_SMOKE.x + u * 46 + Math.sin(u * 5 + i) * 4, POT_SMOKE.y - u * 70, POT_SMOKE.z);
    glow(g, '120,122,140', sx, sy, 5 + u * 16, 0.16 * Math.sin(u * Math.PI), 4 + u * 12);
  }
  // The lamp's flame breathing: a soft warm pulse over the baked glow, never steady. Dust turning slow in the belfry lantern's light.
  {
    const [lx, ly] = LAMP_AT();
    const fl = 0.5 + 0.3 * Math.sin(now / 90) * Math.sin(now / 237 + 1.3) + 0.2 * Math.sin(now / 53);
    g.save();
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,150,60', lx, ly - 4, 34, 0.08 + fl * 0.08, 28);
    for (let i = 0; i < 9; i++) {
      const t = now / 1000 + i * 3.1;
      const x = 520 + Math.sin(t * 0.21 + i) * 20 + Math.sin(t * 0.7) * 3;
      const y = 224 + Math.cos(t * 0.17 + i * 2) * 18;
      const [px, py] = P(x, y, TOWER.z - 2);
      const a = 0.18 + 0.22 * Math.max(0, Math.sin(t * 0.9 + i));
      g.fillStyle = `rgba(255,214,160,${a})`;
      g.fillRect(px, py, 1, 1);
    }
    g.restore();
  }
  // Two bats out over the town, crossing the moon now and then on a lazy looping path, wings beating out of step.
  for (let i = 0; i < 2; i++) {
    const per = 16000 + i * 3700;
    const u = ((now + i * 6100) % per) / per;
    if (u > 0.55) continue;
    const v = u / 0.55;
    const x = mix(1010, 640, v) + Math.sin(v * 9 + i) * 18;
    const y = MOON.y + 16 - Math.sin(v * Math.PI) * 22 + Math.sin(v * 23 + i * 2) * 6 + i * 16;
    const beat = Math.sin(now / 55 + i * 1.7);
    const span = 8 + i;
    g.fillStyle = 'rgba(14,14,22,.9)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - span * 0.5, y - 2 - beat * 3);
    g.lineTo(x - span, y - beat * 4);
    g.lineTo(x - span * 0.6, y + 1);
    g.lineTo(x - 1, y + 1.6);
    g.lineTo(x + 1, y + 1.6);
    g.lineTo(x + span * 0.6, y + 1);
    g.lineTo(x + span, y - beat * 4);
    g.lineTo(x + span * 0.5, y - 2 - beat * 3);
    g.closePath();
    g.fill();
  }
  // Moths at the lights: a few round Tether's lamp, two at the work bulbs. Small pale wings flicking open and shut on wandering loops.
  {
    const [lx, ly] = LAMP_AT();
    const [fx, fy] = festoonAt(0.5);
    for (const [cx, cy, n, seed] of [[lx, ly - 6, 3, 0], [fx, fy + 6, 2, 7]]) {
      for (let i = 0; i < n; i++) {
        const t = now / 1000 + (seed + i) * 2.3;
        const x = cx + Math.sin(t * (1.3 + i * 0.4)) * (10 + i * 4) + Math.sin(t * 3.1 + i) * 3;
        const y = cy + Math.cos(t * (1.7 + i * 0.3)) * (7 + i * 2) + Math.sin(t * 4.3) * 2;
        const flap = Math.abs(Math.sin(t * 24 + i));
        g.fillStyle = 'rgba(236,224,196,.85)';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 2.2, y - 1.4 * flap - 0.3);
        g.lineTo(x - 1.6, y + 0.8);
        g.closePath();
        g.moveTo(x, y);
        g.lineTo(x + 2.2, y - 1.4 * flap - 0.3);
        g.lineTo(x + 1.6, y + 0.8);
        g.closePath();
        g.fill();
      }
    }
  }
  // The bell, swinging from the headstock; the clapper's ball just under the lip, lagging.
  BELL_C ??= bellSprite(q);
  const ang = bellAngle(now);
  const [px, py] = P(BELL.x, BELL.y - 24, BELL.z);
  const s = sOf(BELL.z);
  g.save();
  g.translate(px, py);
  g.rotate(ang);
  g.scale(s, s);
  const pad = BELL_C.pad;
  g.drawImage(BELL_C, -BELL.w / 2 - pad, 24 - pad - 8, BELL.w + pad * 2, BELL.h + pad * 2);
  g.rotate(-ang * 0.45);
  g.fillStyle = '#2e2010';
  g.beginPath();
  g.arc(0, 24 + BELL.h - 4, 6, 0, TAU);
  g.fill();
  g.restore();
  // The headstock in front of the bell's crown.
  HEAD_C ??= headSprite(q);
  g.drawImage(HEAD_C, HB[0], HB[1], HB[2], HB[3]);
  drawCocoons(g, now, q);
  drawWeb(g, now);
  drawDust(g, now);
  drawBirds(g, now);
  st.kick = st.kick.filter((k) => now - k < 3000);
}
// The rest pose for a still picture (the map tab's thumb): bell, headstock, web, cocoons.
export function drawLoftStill(g) {
  const was = st.bodies;
  st.bodies = [];
  drawLoftLive(g, null, 0);
  st.bodies = was;
}

// ---------- The light over everyone ----------

const BOX = [-420, -160, 1800, 820];
const LK = 0.25;
let LM = null;
let LA = null;
function bakeLight() {
  const [bx, by, bw, bh] = BOX;
  LM = canvas(bw * LK, bh * LK);
  LA = canvas(bw * LK, bh * LK);
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const c of [m, a]) c.setTransform(LK, 0, 0, LK, -bx * LK, -by * LK);
  // Night: cool and low everywhere.
  m.fillStyle = vgrad(m, -60, MIST, [[0, 'rgb(108,116,170)'], [0.55, 'rgb(142,146,184)'], [1, 'rgb(156,162,192)']]);
  m.fillRect(bx, by, bw, bh);
  m.globalCompositeOperation = 'lighter';
  // The moon, high on the right: a broad cool wash, strongest up there, fading down and to the left.
  const [mx, my] = P(MOON.x, MOON.y, 60);
  glow(m, '64,66,74', mx, my, 560, 0.8, 470);
  glow(m, '40,42,48', mx - 140, my + 160, 360, 0.6, 260);
  // The fog below gives back a little of the moon, cool, onto every underside.
  glow(m, '40,44,56', VX + 80, MIST + 20, 620, 0.8, 140);
  // Tether's lamp on the left beam.
  const [lx, ly] = LAMP_AT();
  glow(m, '140,100,50', lx, ly, 120, 1, 90);
  // Dark: the top corners, under the decks' fascias and the beams.
  m.globalCompositeOperation = 'multiply';
  for (const [x, y, r, k] of [[-60, -40, 340, 0.35], [1020, -40, 300, 0.2]]) glow(m, '60,60,80', x, y, r, k, r * 0.8);
  for (const pl of [DECK_L, DECK_R]) glow(m, '70,66,72', pl.x + pl.w / 2, pl.y + 46, pl.w * 0.6, 0.7, 26);
  for (const pl of [BEAM_L, BEAM_R]) glow(m, '80,76,82', pl.x + pl.w / 2, pl.y + 34, pl.w * 0.55, 0.5, 16);
  glow(m, '70,70,80', VX, HEAD.y + 40, 200, 0.4, 20);
  // Added: the lamp's, the moon's faint blue round it and on the fog.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  glow(a, '255,160,70', lx, ly - 4, 60, 0.5, 46);
  glow(a, '255,190,110', lx, ly - 4, 16, 0.6, 14);
  glow(m, '140,100,50', lx, ly, 90, 0.6, 70);
  // The work light's pool on the right storey's floor and its new wall, warm against the cool.
  const [wx, wy] = P(WORK.x, BEAM_R.y - 24, WORK.z);
  glow(m, '150,110,60', wx - 30, wy + 20, 150, 0.9, 80);
  glow(a, '255,170,90', wx - 30, wy + 26, 120, 0.4, 36);
  glow(a, '255,210,150', wx, wy, 14, 0.7, 10);
  // The ringer's lantern in the belfry, catching the bell's edges; the stair's lit lancet; the left building's lit window.
  glow(a, '255,150,70', 528, 228, 80, 0.45, 60);
  glow(a, '255,150,70', VX + 20, 292, 56, 0.16, 26);
  glow(a, '255,150,70', VX, 380, 40, 0.3, 50);
  glow(a, '255,150,70', 251, 470, 44, 0.3, 30);
  glow(a, '255,140,60', 693, 470, 34, 0.18, 24);
  for (let i = 1; i < FEST.n; i++) {
    if (i === 4) continue;
    const [x, y] = festoonAt(i / FEST.n);
    glow(a, '255,170,90', x, y + 4, 16, 0.4, 14);
  }
  // The dusk's last light low in the west, behind the left-hand ranges (round thirteen).
  glow(a, '130,64,26', -40, 260, 460, 0.7, 170);
  glow(a, '96,52,40', 200, 230, 360, 0.4, 140);
  // The dusk catches the tower's west face: a warm wash down its left edge, fading into the stone and down into the fog.
  {
    const x0 = P(TOWER.x0, 0, TOWER.z)[0];
    glow(a, '150,80,40', x0 + 12, 290, 34, 0.45, 120);
  }
  // The town's light rising through the fog from far below: low, warm, soft, strongest in the gaps between the buildings.
  for (const [x, rx, al] of [[40, 200, 0.5], [480, 260, 0.55], [930, 200, 0.45]]) glow(a, '150,74,30', x, MIST + 70, rx, al, 70);
  glow(a, '30,36,56', MOON.x, MOON.y + 60, 240, 0.35, 200);
  glow(a, '36,42,60', MOON.x - 100, MIST + 10, 480, 0.4, 40);
  // The fog's cool light, faint, along each floor's lower edge (it was the street's fire before Dec 15).
  for (const [pl, th] of [[DECK_L, 11], [DECK_R, 11], [BEAM_L, SLAB], [BEAM_R, SLAB], [HEAD, 24]]) {
    const n = 8;
    for (let i = 0; i < n; i++) glow(a, '90,104,140', pl.x + ((i + 0.5) * pl.w) / n, pl.y + th + 2, pl.w / n, 0.12, 4);
  }
  // The moon's cool rim along every top, brighter the nearer it is to the moon.
  for (const pl of [BEAM_L, BEAM_R, HEAD, SILL_L, SILL_R, DECK_L, DECK_R]) {
    const k = clamp01(1 - Math.hypot(pl.x + pl.w / 2 - MOON.x, pl.y - MOON.y) / 900);
    glow(a, '120,140,190', pl.x + pl.w / 2, pl.y, pl.w * 0.55, 0.08 + 0.2 * k, 3);
  }
}
const VIG = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(256, 144);
    const g = c.getContext('2d');
    const f = g.createRadialGradient(128, 70, 40, 128, 72, 150);
    f.addColorStop(0, 'rgba(4,5,10,0)');
    f.addColorStop(0.6, 'rgba(4,5,10,.12)');
    f.addColorStop(1, 'rgba(4,5,10,.6)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
    return c;
  };
})();
// Over the fighters: the light, the near fog, the floors' lit tops, the grade, the vignette.
export function drawLoftOver(g, eye, now) {
  if (!LM) bakeLight();
  const [bx, by] = BOX;
  const sx = (eye.l - bx) * LK;
  const sy = (eye.t - by) * LK;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LM, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(LA, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  g.globalCompositeOperation = 'source-over';
  // Fog in front, low, drifting across under the roofs: we're far up, and the streets are under it.
  for (let i = 0; i < 7; i++) {
    const x = ((i * 337 - now * (0.009 + (i % 3) * 0.004)) % 1600 + 1600) % 1600 - 300;
    const y = MIST + 12 + (i % 4) * 16 + Math.sin(now / 3700 + i * 1.7) * 5;
    glow(g, '160,172,204', x, y, 260 + (i % 3) * 80, 0.22, 18 + (i % 2) * 8);
  }
  // Dec 14 (g10: "give contrast on that platform, they should be visible"): every floor you stand on gets a lit walking
  // surface and a bright front lip, and a dark seam under its edge, so the platforms read first against the quiet wall.
  g.save();
  for (const pl of [DECK_L, DECK_R, SILL_L, SILL_R, BEAM_L, BEAM_R, HEAD]) {
    const a = P(pl.x, pl.y, -DZ);
    const b = P(pl.x + pl.w, pl.y, -DZ);
    const c = P(pl.x + pl.w, pl.y, DZ);
    const d = P(pl.x, pl.y, DZ);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = vgrad(g, Math.min(c[1], d[1]), a[1], [[0, 'rgba(90,70,44,.10)'], [1, 'rgba(150,112,64,.26)']]);
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.lineTo(...c);
    g.lineTo(...d);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,214,150,.55)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(a[0], a[1] + 0.5);
    g.lineTo(b[0], b[1] + 0.5);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(6,4,4,.55)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(a[0], a[1] - 0.6);
    g.lineTo(b[0], b[1] - 0.6);
    g.stroke();
  }
  g.restore();
  // Round nine (and the Dec 15 rate loop's eighth): a grade over everything: cool violet held in the top, the town's warmth low in the fog.
  g.save();
  g.globalCompositeOperation = 'soft-light';
  g.fillStyle = vgrad(g, eye.t, eye.t + eye.h, [[0, 'rgba(96,104,230,.42)'], [0.45, 'rgba(128,128,128,0)'], [0.8, 'rgba(200,170,160,.12)'], [1, 'rgba(255,160,100,.34)']]);
  g.fillRect(eye.l, eye.t, eye.w, eye.h);
  g.restore();
  // Round fifteen: the nearest roofs, right under the camera at the frame's bottom corners, dark and soft against the fog, so the
  // eye reads depth from the very front to the mountains. A parapet with two pots on the left, an iron railing's end on the right.
  g.save();
  g.filter = 'blur(2px)';
  g.fillStyle = '#12141c';
  const bl = eye.l, br = eye.l + eye.w, bb = eye.t + eye.h;
  g.beginPath();
  g.moveTo(bl - 10, bb + 10);
  g.lineTo(bl - 10, bb - 34);
  g.lineTo(bl + 96, bb - 38);
  g.lineTo(bl + 104, bb - 30);
  g.lineTo(bl + 120, bb + 10);
  g.closePath();
  g.fill();
  for (const [x, w, h] of [[bl + 22, 14, 26], [bl + 44, 12, 20]]) {
    g.beginPath();
    g.moveTo(x, bb - 36);
    g.lineTo(x + 1, bb - 36 - h);
    g.lineTo(x + w - 1, bb - 36 - h);
    g.lineTo(x + w, bb - 36);
    g.closePath();
    g.fill();
    g.fillRect(x - 1.5, bb - 38 - h, w + 3, 3);
  }
  g.strokeStyle = '#12141c';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(br + 10, bb - 26);
  g.lineTo(br - 120, bb - 22);
  for (let x = br - 110; x < br; x += 18) {
    g.moveTo(x, bb - 25);
    g.lineTo(x, bb + 10);
  }
  g.stroke();
  // A warm rim of the town's light along the parapet's top edge.
  g.filter = 'none';
  g.strokeStyle = 'rgba(255,170,110,.22)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(bl, bb - 34);
  g.lineTo(bl + 96, bb - 38);
  g.stroke();
  g.restore();
  g.drawImage(VIG(), eye.l, eye.t, eye.w, eye.h);
}
