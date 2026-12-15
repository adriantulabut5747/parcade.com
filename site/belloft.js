// The Bell Loft (Dec 14): a PvP map, Tether's. Adrian's calls: Greenwood's floors as they are (his, over "a new map can't reuse an old
// layout"), whose map it is (Tether), the place (The Bell Loft, picked from three), 2.5D, nothing floating, the boss arenas as the bar.
// Everything else here is mine, unseen by him: every shape, number, colour and sound.
//
// Dec 15 (g10: "lets try making it look rooftops instead"): the same floors, now rooftops in a town at night. The two low decks are the
// flat roofs of two buildings with the street burning between them (art.js's band, THEMES); the left ledge is the stone cap of a
// broad chimney stack, the right one the top of a stack of crates; the beams are scaffold walkways on posts; Tether's silk is strung
// across the street between them (the `free` row: a fresh Down drops through it); a bell hangs in its timber frame on top. Behind, two
// flat layers of the town's roofs and chimneys and a big moon. Two lights only: the moon high on the right, the fire below.
//
// `bakeBellLoft` is the arena's picture (handed in by client.js, art.js `setArenaBake`): sky and town, every floor in 2.5D
// (docs/2.5d.md, depth.js numbers). `drawLoftLive` the bell swinging under the headstock, the web sagging and rippling under feet,
// the cocoons, embers, dust, pigeons, the chimney's smoke. `note` reads the snapshot: a knockout tolls the bell (three times when it
// leaves someone on their last life), landings ripple the web, a drop through it springs the strands. `drawLoftOver` the baked light
// over everyone (the War Room's way: one map multiplied, one added): the fire from below, the moon from above, Tether's lamp.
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
// art.js LAVA_Y: the coals' band.
const COALS = 492;
// How far down every pier and wall is painted (under the band).
const FOOT = 600;
// The moon, high on the right over the town: the night's one cool light.
const MOON = { x: 792, y: 94, r: 42 };
// The bell: hung from the headstock's middle, a little back so the web runs in front of it.
const BELL = { x: 480, y: HEAD.y + 26, z: 10, h: 90, w: 112 };
// Tether's things on the left beam's back: the lamp, the spools; the winch on the right beam.
const LAMP = { x: 112, z: 11 };
const LAMP_AT = () => P(LAMP.x, BEAM_L.y - 13, LAMP.z);
// The A-frames under the headstock's ends: apex under its end, feet on the beam.
const FRAMES = [
  { top: [HEAD.x + 16, HEAD.y + 26], feet: [BEAM_L.x + BEAM_L.w - 92, BEAM_L.x + BEAM_L.w - 14], z: 9 },
  { top: [HEAD.x + HEAD.w - 16, HEAD.y + 26], feet: [BEAM_R.x + 14, BEAM_R.x + 92], z: 9 },
];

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
// Same floors as before. The two low decks are the flat roofs of two buildings with the burning street between them; the left ledge
// is the top of a big brick chimney stack, the right one the top of a stack of crates; the beams are scaffold walkways; the bell
// frame stands on top. Two lights only: the moon high on the right, the fire in the street below.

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
// A top-floor window, only its upper half above the street's glow: a brick arch over it, the glass dark with the fire in it.
function windowTop(t, x, y, w, h, r, o = {}) {
  // The recess.
  t.fillStyle = '#17110f';
  t.fillRect(x - 2, y, w + 4, h);
  // Sashes: two panes a side, the bars dark, the glass catching the fire low down.
  const gl = vgrad(t, y, y + h, [[0, '#1d2230'], [0.6, '#2a2228'], [1, '#6a3422']]);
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
  g.fillStyle = vgrad(g, top0, top0 + tall, [[0, '#0b1325'], [0.4, '#15213a'], [0.62, '#26345a'], [1, '#33395a']]);
  g.fillRect(left, top0, wide, tall);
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
  for (const [cx, cy, len, th] of [[600, 128, 560, 11], [960, 176, 320, 8], [170, 78, 440, 9], [320, 200, 280, 7]]) {
    const near = clamp01(1 - Math.hypot(cx - mx, cy - my) / 460);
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
  // The town: two flat layers of roofs and chimneys, the far one paler in the haze; a few windows still lit.
  skyline(g, left, wide, top0 + tall, 318, 64, '#27324d', 5, 0.1);
  g.fillStyle = vgrad(g, 250, 470, [[0, 'rgba(44,54,80,0)'], [1, 'rgba(44,54,80,.5)']]);
  g.fillRect(left, 250, wide, 220);
  skyline(g, left, wide, top0 + tall, 378, 54, '#192236', 11, 0.12);
  // Smoke and heat haze low down where the street burns.
  g.fillStyle = vgrad(g, 340, 500, [[0, 'rgba(60,48,58,0)'], [1, 'rgba(70,52,56,.55)']]);
  g.fillRect(left, 340, wide, 160);
}

// One layer of the town against the sky: houses of different widths, pitched, flat and mansard roofs, ridges sagging a little,
// chimneys leaning a little, here and there a lit window. One church spire in the far layer.
function skyline(g, left, wide, bottom, base, amp, col, seed, lit) {
  const r = seeded(seed);
  const wins = [];
  g.fillStyle = col;
  let x = left - 30;
  while (x < left + wide + 30) {
    const w = 34 + r() * 72;
    const eave = base - r() * amp;
    const kind = r();
    const ridge = eave - 10 - r() * 16;
    const roofAt = (px) => {
      const u = (px - x) / w;
      if (kind < 0.45) return mix(eave, ridge, 1 - Math.abs(u - 0.5) * 2) + Math.sin(u * Math.PI) * 1.2;
      if (kind < 0.8) return eave;
      return u < 0.12 ? mix(eave, eave - 10, u / 0.12) : u > 0.88 ? mix(eave - 10, eave, (u - 0.88) / 0.12) : eave - 10;
    };
    g.beginPath();
    g.moveTo(x, bottom);
    for (let px = x; px <= x + w + 0.1; px += w / 12) g.lineTo(px, roofAt(px));
    g.lineTo(x + w, bottom);
    g.closePath();
    g.fill();
    // A parapet lip on the flat ones.
    if (kind >= 0.45 && kind < 0.8) g.fillRect(x - 1, eave - 2, w + 2, 2);
    const nc = r() < 0.65 ? 1 + (r() < 0.35 ? 1 : 0) : 0;
    for (let i = 0; i < nc; i++) {
      const cx = x + 6 + r() * (w - 18);
      const cw = 5 + r() * 6;
      const chh = 9 + r() * 12;
      const lean = (r() - 0.5) * 1.6;
      const foot = roofAt(cx + cw / 2) + 3;
      g.beginPath();
      g.moveTo(cx, foot);
      g.lineTo(cx + lean, foot - chh);
      g.lineTo(cx + cw + lean, foot - chh);
      g.lineTo(cx + cw, foot);
      g.fill();
      for (let k = 0; k < 1 + Math.floor(r() * 2); k++) g.fillRect(cx + lean + 1 + k * 3, foot - chh - 3, 2, 3);
    }
    if (r() < lit) wins.push([x + 6 + r() * (w - 12), eave + 8 + r() * 26]);
    x += w - 1;
  }
  if (seed === 5) {
    // The spire, left of the middle, behind the left scaffold.
    const sx = 205;
    g.beginPath();
    g.moveTo(sx - 13, bottom);
    g.lineTo(sx - 13, 262);
    g.lineTo(sx - 9, 255);
    g.lineTo(sx - 1, 178);
    g.lineTo(sx + 1, 178);
    g.lineTo(sx + 9, 255);
    g.lineTo(sx + 13, 262);
    g.lineTo(sx + 13, bottom);
    g.fill();
    g.fillRect(sx - 0.6, 168, 1.2, 11);
    g.fillRect(sx - 3, 171, 6, 1.2);
  }
  for (const [wx, wy] of wins) {
    glow(g, '255,190,120', wx + 1.5, wy + 2, 7, 0.25);
    g.fillStyle = 'rgba(255,206,140,.7)';
    g.fillRect(wx, wy, 3, 4);
  }
}

// The left ledge: the top of a broad chimney stack that rises from the street behind the left building. A stone cap to stand on,
// a corbelled course under it, soot down from the top, a crack, an iron tie plate, and two pots at the back, one with a cowl.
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
      // Each hole's edge: the render's thickness, lit along the bottom where the fire is, dark on the top.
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
    windowTop(t, at(o.win), 448 - (pl.y + 11), 30, 60, r, { arch: !o.render, broken: o.render });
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

// An old shop sign on two posts at the back of the right scaffold, above head height: a painted board, faded and peeling.
function shopSign(g) {
  const x0 = 748;
  const x1 = 866;
  const y0 = 176;
  const y1 = 218;
  const r = seeded(721);
  onPlane(g, VX, DZ, () => {
    for (const px of [758, 852]) {
      g.fillStyle = '#3e2c1c';
      g.fillRect(px, y0 - 6, 5, BEAM_R.y - y0 + 6);
      g.fillStyle = 'rgba(190,206,236,.22)';
      g.fillRect(px + 3.6, y0 - 6, 1.2, BEAM_R.y - y0 + 6);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(px, y1, 5, 10);
    }
  });
  onPlane(g, VX, DZ - 1, () => {
    // The board, a little warped.
    const edge = () => {
      g.beginPath();
      g.moveTo(x0, y0 + 1);
      g.quadraticCurveTo((x0 + x1) / 2, y0 - 1, x1, y0 + 2);
      g.lineTo(x1, y1);
      g.quadraticCurveTo((x0 + x1) / 2, y1 + 2, x0, y1 - 1);
      g.closePath();
    };
    edge();
    g.fillStyle = '#273a36';
    g.fill();
    g.save();
    edge();
    g.clip();
    // Its planks, and the paint gone in patches to bare grey wood.
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (const y of [y0 + 14, y0 + 28]) g.fillRect(x0, y, x1 - x0, 1);
    for (let i = 0; i < 7; i++) {
      // Flakes of paint gone: angular, longer along the grain.
      const px = x0 + r() * (x1 - x0);
      const py = y0 + r() * (y1 - y0);
      const fw = 4 + r() * 10;
      const fh = 1.5 + r() * 3;
      fillPoly(g, [[px - fw, py], [px - fw * 0.3, py - fh], [px + fw * 0.6, py - fh * 0.6], [px + fw, py + fh * 0.2], [px + fw * 0.2, py + fh], [px - fw * 0.6, py + fh * 0.7]], 'rgba(112,100,84,.5)');
    }
    // The border and the lettering, faded.
    g.strokeStyle = 'rgba(214,196,150,.2)';
    g.lineWidth = 1.2;
    g.strokeRect(x0 + 4, y0 + 4, x1 - x0 - 8, y1 - y0 - 8);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 15px serif';
    g.fillStyle = 'rgba(214,198,152,.34)';
    g.fillText('ROPEWALK', (x0 + x1) / 2, y0 + 17);
    g.font = 'bold 6.5px serif';
    g.fillStyle = 'rgba(214,198,152,.26)';
    g.fillText('SILK  ·  TWINE  ·  CORD', (x0 + x1) / 2, y0 + 31);
    // The moon along its top, shade along its foot.
    g.fillStyle = 'rgba(200,214,240,.22)';
    g.fillRect(x0, y0 - 2, x1 - x0, 3);
    g.fillStyle = vgrad(g, y1 - 12, y1 + 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]);
    g.fillRect(x0, y1 - 12, x1 - x0, 14);
    g.restore();
    edge();
    g.strokeStyle = 'rgba(14,10,8,.85)';
    g.lineWidth = 1.2;
    g.stroke();
    // Bolts through to the posts.
    g.fillStyle = '#1a1816';
    for (const px of [760.5, 854.5]) for (const py of [y0 + 8, y1 - 8]) g.fillRect(px - 1, py - 1, 2.2, 2.2);
  });
}

// A scaffold walkway: boards laid two thick on a round ledger pole, the pole lashed to the posts with rope.
function beamBlock(g, q, pl, seed) {
  const r = seeded(seed);
  const lash = [pl.x + 7, pl.x + pl.w - 18];
  block(g, q, { x0: pl.x + 3, x1: pl.x + pl.w - 3, y0: pl.y + 10, y1: pl.y + 21, zf: -DZ + 5, zb: DZ - 5, rough: 0.5, seed: seed + 2 }, (t, w, h, S) => {
    // Round: lit along its top by the moon, falling away into shade underneath.
    t.fillStyle = vgrad(t, 0, h, [[0, '#6e5034'], [0.3, '#8e6a44'], [0.6, '#6a4c30'], [1, '#2e2014']]);
    t.fillRect(0, 0, w, h);
    t.strokeStyle = 'rgba(40,26,14,.45)';
    t.lineWidth = 0.7;
    for (let i = 0; i < w / 14; i++) {
      const x = r() * w;
      const y = 2 + r() * (h - 4);
      t.beginPath();
      t.moveTo(x, y);
      t.quadraticCurveTo(x + 8, y + (r() - 0.5) * 2, x + 16 + r() * 20, y + (r() - 0.5));
      t.stroke();
    }
    // The lashings: rope wound round where the posts are.
    for (const lx of lash) {
      const x = S + (lx - pl.x - 3) - 2;
      t.fillStyle = '#8e7a54';
      t.fillRect(x, -1, 15, h + 2);
      t.strokeStyle = '#5c4a30';
      t.lineWidth = 1;
      for (let k = 0; k < 6; k++) {
        t.beginPath();
        t.moveTo(x + k * 2.6, -1);
        t.lineTo(x + k * 2.6 + 3, h + 1);
        t.stroke();
      }
      t.fillStyle = 'rgba(230,214,170,.25)';
      t.fillRect(x, 0, 15, 1.4);
    }
  });
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + 10, zf: -DZ, zb: DZ, rough: 1.2, seed }, (t, w, h, S) => {
    oak(t, w, h, r, { checks: 1.2, base: '#8f6438' });
    // Two boards thick, their ends not quite flush.
    t.fillStyle = 'rgba(30,20,12,.6)';
    t.fillRect(0, h * 0.48, w, 1);
    for (let x = S + 60 + r() * 40; x < w - S - 20; x += 70 + r() * 60) {
      t.fillStyle = 'rgba(24,16,10,.7)';
      t.fillRect(x, 0, 1.2, h * 0.48);
      t.fillRect(x + 20 + r() * 20, h * 0.5, 1.2, h * 0.5);
    }
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => {
    t.fillStyle = '#2a1d12';
    t.fillRect(0, 0, w, d);
    // Scaffold boards along it, four across, each its own length and shade, butted end to end.
    const rows = 4;
    for (let k = 0; k < rows; k++) {
      const y = (k * d) / rows;
      let x = -r() * 50;
      while (x < w) {
        const bl = 70 + r() * 90;
        t.fillStyle = tint(OAK.top, r() * 0.22 - 0.06);
        t.fillRect(x + 0.6, y + 0.5, bl - 1.2, d / rows - 1);
        t.fillStyle = 'rgba(70,46,26,.25)';
        for (let gy = y + 1.6; gy < y + d / rows - 1; gy += 1.8) t.fillRect(x + 2, gy, bl - 4, 0.45);
        t.fillStyle = 'rgba(255,236,200,.08)';
        t.fillRect(x + 0.6, y + 0.5, bl - 1.2, 0.6);
        x += bl;
      }
    }
    t.fillStyle = 'rgba(0,0,0,.22)';
    t.fillRect(0, 0, w, 3);
  });
}

// A square post from the beam's underside down to the floor under it.
function post(g, q, x, yTop, yBot, z, wide, seed) {
  const r = seeded(seed);
  block(g, q, { x0: x, x1: x + wide, y0: yTop, y1: yBot, zf: z - 5, zb: z + 5, rough: 1, seed }, (t, w, h) => {
    t.save();
    t.translate(w, 0);
    t.rotate(Math.PI / 2);
    oak(t, h, w, r, { checks: 0.6, noEdge: true });
    t.restore();
    // The foot darker where it sits in grime, the head where it meets the beam.
    t.fillStyle = vgrad(t, h - 10, h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
    t.fillRect(0, h - 10, w, 10);
  });
}
// A brace: a squared timber from a to b, at depth z.
function brace(g, a, b, z, th = 6) {
  const pa = P(a[0], a[1], z);
  const pb = P(b[0], b[1], z);
  const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
  const nx = -Math.sin(ang) * (th / 2) * sOf(z);
  const ny = Math.cos(ang) * (th / 2) * sOf(z);
  fillPoly(g, [[pa[0] - nx, pa[1] - ny], [pb[0] - nx, pb[1] - ny], [pb[0] + nx, pb[1] + ny], [pa[0] + nx, pa[1] + ny]], '#5e4128');
  g.strokeStyle = 'rgba(255,226,170,.16)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(pa[0] - nx, pa[1] - ny);
  g.lineTo(pb[0] - nx, pb[1] - ny);
  g.stroke();
  g.strokeStyle = 'rgba(20,12,6,.5)';
  g.beginPath();
  g.moveTo(pa[0] + nx, pa[1] + ny);
  g.lineTo(pb[0] + nx, pb[1] + ny);
  g.stroke();
}

function frameUnder(g, q, beam, below, seed) {
  // Posts 7 in from each end; each down to whatever floor is under it.
  const at = [beam.x + 7, beam.x + beam.w - 18];
  for (const [k, x] of at.entries()) {
    const floor = below.find((f) => x > f.x && x + 11 < f.x + f.w) ?? below[0];
    // Back posts first (z +11, 10 wide), then the front ones (z -11, 11 wide).
    post(g, q, x + 0.5, beam.y + 22, floor.y, DZ - 5, 10, seed + k);
  }
  for (const [k, x] of at.entries()) {
    const floor = below.find((f) => x > f.x && x + 11 < f.x + f.w) ?? below[0];
    post(g, q, x, beam.y + 22, floor.y, -(DZ - 5), 11, seed + 10 + k);
    // Knee braces up to the beam.
    const dir = k === 0 ? 1 : -1;
    const px = k === 0 ? x + 11 : x;
    brace(g, [px, beam.y + 46], [px + dir * 24, beam.y + 22], -(DZ - 5), 5);
  }
}

// An A-frame under one end of the headstock: two raking legs on the beam, a tie across, the apex under the headstock's end.
function aFrame(g, f) {
  const [ax, ay] = f.top;
  const [fa, fb] = f.feet;
  const y = BEAM_L.y;
  brace(g, [ax - 4, ay], [fa, y], f.z, 9);
  brace(g, [ax + 4, ay], [fb, y], f.z, 9);
  const tieY = ay + (y - ay) * 0.55;
  const lx = mix(ax - 4, fa, 0.55);
  const rx = mix(ax + 4, fb, 0.55);
  brace(g, [lx - 6, tieY], [rx + 6, tieY], f.z - 1, 6);
  // Iron at the apex and the feet.
  for (const [x, yy] of [[ax, ay + 4], [fa, y - 4], [fb, y - 4]]) {
    const [sx, sy] = P(x, yy, f.z - 4);
    g.fillStyle = '#24211e';
    g.fillRect(sx - 6, sy - 4, 12, 8);
    g.fillStyle = 'rgba(255,240,220,.15)';
    g.fillRect(sx - 6, sy - 4, 12, 1);
  }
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
    // Shade low down and the coals' warmth on its underside.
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
  // Back to front: the sign behind the right scaffold, the scaffolds and the bell frame's legs, the chimney stack and the crates,
  // then the two buildings in front of their feet.
  shopSign(g);
  beamBlock(g, q, BEAM_L, 31);
  beamBlock(g, q, BEAM_R, 37);
  for (const f of FRAMES) aFrame(g, f);
  chimneyStack(g, q, SILL_L);
  crateStack(g, q, SILL_R);
  building(g, q, DECK_L, { seed: 71, win: 236, crack: 318, pipe: 368 });
  building(g, q, DECK_R, {
    seed: 79,
    render: true,
    grey: true,
    win: 678,
    holes: [[612, 32, 15, 9], [792, 44, 24, 11], [748, 12, 10, 6]],
    cracks: [[640, 4], [762, 18]],
  });
  // The scaffolds' posts last, standing on the tops under them.
  frameUnder(g, q, BEAM_L, [SILL_L, DECK_L], 91);
  frameUnder(g, q, BEAM_R, [DECK_R, SILL_R], 95);
  lamp(g);
  spool(g, 142, BEAM_L.y, 12);
  spool(g, 162, BEAM_L.y, 12, 6);
  spool(g, 152, BEAM_L.y - 12, 12, 5.5);
  winch(g);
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
  block(g, q, { x0: HEAD.x, x1: HEAD.x + HEAD.w, y0: HEAD.y, y1: HEAD.y + 24, zf: -DZ, zb: DZ, rough: 1.8, seed: 613 }, (t, w, h, S) => {
    oak(t, w, h, r, { checks: 2, base: '#74522f' });
    // Round eight: an old beam, not a box: adze scallops along it, the founder's year cut in, and its middle smoked dark
    // where the bell has hung over the coals for a century.
    for (let x = 4; x < w - 10; x += 16 + r() * 14) {
      const sc = t.createRadialGradient(x + 8, h * 0.4, 0, x + 8, h * 0.4, 12);
      sc.addColorStop(0, 'rgba(255,230,190,.08)');
      sc.addColorStop(1, 'rgba(0,0,0,.08)');
      t.fillStyle = sc;
      t.beginPath();
      t.ellipse(x + 8, h * 0.45, 9 + r() * 5, h * 0.36, 0, 0, TAU);
      t.fill();
    }
    const smoke = t.createRadialGradient(w / 2, h, 0, w / 2, h, w * 0.32);
    smoke.addColorStop(0, 'rgba(12,8,6,.55)');
    smoke.addColorStop(1, 'rgba(12,8,6,0)');
    t.fillStyle = smoke;
    t.fillRect(0, 0, w, h);
    t.font = `bold ${Math.round(h * 0.42)}px serif`;
    t.textBaseline = 'middle';
    t.fillStyle = 'rgba(20,12,6,.55)';
    t.fillText('ANNO · MDCCXII', S + w * 0.13, h * 0.52);
    t.fillStyle = 'rgba(255,226,180,.1)';
    t.fillText('ANNO · MDCCXII', S + w * 0.13 + 0.6, h * 0.52 + 0.8);
    // Iron: the straps that hold the bell's crown, bolts.
    for (const x of [S + w / 2 - S - 40, S + w / 2 - S + 26, S + 10, S + w - 2 * S - 22]) {
      t.fillStyle = '#23201d';
      t.fillRect(x, 0, 14, h);
      t.fillStyle = 'rgba(255,240,220,.14)';
      t.fillRect(x, 0, 14, 1.2);
      t.fillStyle = '#0e0d0c';
      t.fillRect(x + 3, 5, 2.4, 2.4);
      t.fillRect(x + 8.5, h - 8, 2.4, 2.4);
      // Rust bleeding down out of the strap into the wood.
      t.fillStyle = vgrad(t, h * 0.5, h, [[0, 'rgba(120,56,24,0)'], [1, 'rgba(120,56,24,.35)']]);
      t.fillRect(x + 2, h * 0.5, 10, h * 0.5);
    }
  });
  top(g, q, HEAD.x, HEAD.w, HEAD.y, (t, w, d) => {
    oak(t, w, d, seeded(612), { base: '#90704a', checks: 1, noEdge: true });
    t.fillStyle = 'rgba(255,232,180,.16)';
    t.fillRect(0, d - 3, w, 2);
    t.fillStyle = 'rgba(0,0,0,.2)';
    t.fillRect(0, 0, w, 4);
    for (const x of [w / 2 - 40, w / 2 + 26, 10, w - 22]) {
      t.fillStyle = '#2a2622';
      t.fillRect(x, 0, 14, d);
    }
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
  // Glints: dew on the front ropes catching the moon and the coals, each one breathing.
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
  // Anchors: fans from each end, down to the beam and up to the frame.
  g.strokeStyle = `rgba(${SILK},.4)`;
  g.lineWidth = 0.6;
  g.beginPath();
  for (const s of [-1, 1]) {
    const ex = s < 0 ? x0 : x1;
    const beam = s < 0 ? BEAM_L : BEAM_R;
    const f = FRAMES[s < 0 ? 0 : 1];
    for (const z of [-DUCT_DZ, 0, DUCT_DZ]) {
      const [ax, ay] = at(ex, 0, z);
      for (const [tx, ty, tz] of [
        [ex + s * 60, beam.y, z * 1.6],
        [ex + s * 110, beam.y, z * 1.4],
        [s < 0 ? beam.x + 30 : beam.x + beam.w - 30, beam.y, z],
        [f.top[0] + s * 4, f.top[1] + 6, f.z - 3],
        [mix(f.top[0], f.feet[s < 0 ? 1 : 0], 0.4), mix(f.top[1], beam.y, 0.4), f.z - 2],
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
  { x: mix(FRAMES[0].top[0], FRAMES[0].feet[0], 0.55) + 18, y: mix(FRAMES[0].top[1], BEAM_L.y, 0.55) + 3, z: 8, len: 12, seed: 3 },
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

// Embers up out of the shaft, each on its own loop (no state).
function drawEmbers(g, now, near) {
  const n = near ? 9 : 34;
  for (let i = 0; i < n; i++) {
    const seed = i * 97.13 + (near ? 500 : 0);
    const per = 4200 + ((i * 733) % 2600);
    const u = ((now + seed * 61) % per) / per;
    const z = near ? -120 - ((i * 37) % 80) : -20 + ((i * 53) % 140);
    const x0 = 400 + ((i * 131) % 160);
    const x = x0 + Math.sin(u * 7 + i) * 18 + (u * (i % 2 ? 30 : -30));
    const y = COALS + 10 - u * (near ? 420 : 330);
    const [sx, sy] = P(x, y, z);
    const a = (u < 0.1 ? u / 0.1 : 1) * (1 - u) * (0.55 + 0.45 * Math.sin(now / 90 + i));
    const s = sOf(z) * (near ? 2.2 : 1.2);
    g.fillStyle = `rgba(255,${150 + ((i * 29) % 80)},70,${a})`;
    g.fillRect(sx, sy, s, s);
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
  drawEmbers(g, now, false);
  // A thread of smoke from the plain chimney pot, leaning off with the wind.
  for (let i = 0; i < 7; i++) {
    const per = 5200 + i * 260;
    const u = ((now + i * 811) % per) / per;
    const [sx, sy] = P(POT_SMOKE.x + u * 46 + Math.sin(u * 5 + i) * 4, POT_SMOKE.y - u * 70, POT_SMOKE.z);
    glow(g, '120,122,140', sx, sy, 5 + u * 16, 0.16 * Math.sin(u * Math.PI), 4 + u * 12);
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
  m.fillStyle = vgrad(m, -60, COALS, [[0, 'rgb(108,116,170)'], [0.55, 'rgb(142,144,182)'], [1, 'rgb(160,146,150)']]);
  m.fillRect(bx, by, bw, bh);
  m.globalCompositeOperation = 'lighter';
  // The moon, high on the right: a broad cool wash, strongest up there, fading down and to the left.
  const [mx, my] = P(MOON.x, MOON.y, 60);
  glow(m, '64,66,74', mx, my, 560, 0.8, 470);
  glow(m, '40,42,48', mx - 140, my + 160, 360, 0.6, 260);
  // The coals: warm up from the shaft, strongest on what faces it.
  glow(m, '150,90,50', VX, COALS + 10, 330, 1, 230);
  glow(m, '110,60,30', VX, COALS - 40, 160, 0.9, 120);
  // Tether's lamp on the left beam.
  const [lx, ly] = LAMP_AT();
  glow(m, '140,100,50', lx, ly, 120, 1, 90);
  // Dark: the top corners, under the decks' fascias and the beams.
  m.globalCompositeOperation = 'multiply';
  for (const [x, y, r, k] of [[-60, -40, 400, 0.5], [1020, -40, 300, 0.2]]) glow(m, '60,60,80', x, y, r, k, r * 0.8);
  for (const pl of [DECK_L, DECK_R]) glow(m, '70,66,72', pl.x + pl.w / 2, pl.y + 46, pl.w * 0.6, 0.7, 26);
  for (const pl of [BEAM_L, BEAM_R]) glow(m, '80,76,82', pl.x + pl.w / 2, pl.y + 34, pl.w * 0.55, 0.5, 16);
  glow(m, '70,70,80', VX, HEAD.y + 40, 200, 0.4, 20);
  // Added: the coals' glow, the lamp's, the moon's faint blue in the shaft.
  a.fillStyle = '#000';
  a.fillRect(bx, by, bw, bh);
  a.globalCompositeOperation = 'lighter';
  glow(a, '255,110,40', VX, COALS + 20, 280, 0.55, 150);
  glow(a, '255,140,60', VX, COALS - 10, 120, 0.4, 60);
  glow(a, '255,160,70', lx, ly - 4, 60, 0.5, 46);
  glow(a, '255,190,110', lx, ly - 4, 16, 0.6, 14);
  // The street's fire up the two walls that face it.
  glow(a, '255,120,50', DECK_L.x + DECK_L.w, COALS - 20, 90, 0.35, 70);
  glow(a, '255,120,50', DECK_R.x, COALS - 20, 90, 0.35, 70);
  glow(a, '30,36,56', MOON.x, MOON.y + 60, 240, 0.35, 200);
  // Round three (g10: "shading, lighting"): the coals catch every underside and inner end that faces them, a warm rim along each
  // floor's lower edge, strongest nearest the shaft; the moon's cool rim along the tops of the beams and the headstock.
  for (const [pl, th] of [[DECK_L, 11], [DECK_R, 11], [SILL_L, 0], [SILL_R, 0], [BEAM_L, 21], [BEAM_R, 21], [HEAD, 24]]) {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const x = pl.x + ((i + 0.5) * pl.w) / n;
      const near = clamp01(1 - Math.abs(x - VX) / 420);
      if (th) glow(a, '255,120,44', x, pl.y + th + 2, pl.w / n, 0.12 + 0.4 * near * near, 5);
    }
    const inner = pl.x + pl.w < VX ? pl.x + pl.w : pl.x > VX ? pl.x : null;
    if (inner !== null && pl.y > 400) glow(a, '255,130,50', inner, pl.y + 30, 50, 0.3, 60);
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
// Over the fighters and the coals' front: the light, the smoke and nearest embers, the floors' lit tops, the grade, the vignette.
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
  // Smoke off the coals: soft plumes climbing and leaning, thinning out as they rise.
  for (let i = 0; i < 6; i++) {
    const per = 7000 + ((i * 911) % 4000);
    const u = ((now + i * 1777) % per) / per;
    const x = VX - 150 + ((i * 97) % 300) + Math.sin(u * 5 + i) * 18 + u * 30;
    const y = COALS - 10 - u * 260;
    glow(g, '90,80,92', x, y, 30 + u * 60, 0.18 * Math.sin(u * Math.PI), 22 + u * 46);
  }
  drawEmbers(g, now, true);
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
  // Round nine: a grade over everything, the way Ken's Rise glows: cool violet held in the top, warm amber lifted from the
  // coals, gently, so both lights read as one night.
  g.save();
  g.globalCompositeOperation = 'soft-light';
  g.fillStyle = vgrad(g, eye.t, eye.t + eye.h, [[0, 'rgba(120,110,200,.35)'], [0.5, 'rgba(128,128,128,0)'], [1, 'rgba(255,150,70,.4)']]);
  g.fillRect(eye.l, eye.t, eye.w, eye.h);
  g.restore();
  g.drawImage(VIG(), eye.l, eye.t, eye.w, eye.h);
}
