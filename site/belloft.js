// The Bell Loft (Dec 14): a PvP map, Tether's. Adrian's calls: Greenwood's floors as they are (his, over "a new map can't reuse an old
// layout"), whose map it is (Tether), the place (The Bell Loft, picked from three), 2.5D, nothing floating, the boss arenas as the bar.
// Everything else here is mine, unseen by him: every shape, number, colour and sound.
//
// A burnt-out bell tower at night. The fire took the floors below; what's left: the belfry deck in two halves on stone piers, the
// shaft between them glowing with the coals (art.js's band, THEMES), the stub walls of the sides with their window sills, the bell
// frame's beams on their posts, Tether's silk strung across the shaft (the `free` row: a fresh Down drops through it), and the
// headstock the bell hangs from, on its A-frames. The back wall's louvred arch lets the moon in; the sides are broken away to the night,
// so a fighter knocked off the side flies out into it.
//
// `bakeBellLoft` is the arena's picture (handed in by client.js, art.js `setArenaBake`): sky, the back wall, the shaft, every floor in
// 2.5D (docs/2.5d.md, depth.js numbers). `drawLoftLive` the bell swinging under the headstock, the web sagging and rippling under feet,
// the cocoons, embers, dust, pigeons. `note` reads the snapshot: a knockout tolls the bell (three times when it leaves someone on their
// last life), landings ripple the web, a drop through it springs the strands. `drawLoftOver` the baked light over everyone (the War
// Room's way: one map multiplied, one added): the coals from below, the moon down the middle, Tether's lamp on the left beam.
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
// The back wall's plane, the arch in that plane's own units.
const WALL_Z = 220;
const ARCH = { x: 480, spring: 200, r: 110, sill: 420 };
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

const STONE = ['#6d675f', '#625c54', '#58534c', '#7a736a', '#5e5850', '#686158'];
// Dec 14, round two (g10: "push it further"): warm stone in front where you stand, cool blue-grey stone far back, so the floors
// separate from the wall the way Ken's Rise's rock separates from its sky.
const STONE_NEAR = ['#8d7f6c', '#83755f', '#978975', '#7c6f5f', '#8a7c68', '#9a8b73'];
// The crag under the left ledge: the tower's own bedrock, darker and browner than the dressed stone.
const CRAG = ['#76685a', '#6a5d4f', '#807060', '#5f5447', '#72675c'];
const STONE_FAR = ['#5d6070', '#565a6a', '#666a7c', '#51556a', '#5f6272', '#6a6c7c'];
const MORTAR = '#24211d';
const OAK = { top: '#ad8152', face: '#8a5d32', dark: '#55361e', grain: '#3e2a18', lite: '#c89a62' };
const CHAR = '#1a1411';
const SILK = '232,226,206';

// Dressed stone in courses, laid inside the piece's own edges. `soot(x, y)` 0 to 1 darkens it where the fire licked; `cap` a sill stone
// of that height on top.
function ashlar(t, w, h, r, o = {}) {
  // Dec 14 (Adrian: "textures are bad"): painted like the boss arenas' rock, big uneven stones each with a lit top facet, a shaded
  // foot, chisel planes and an ink edge, the mortar sunk in shadow; `scale` sizes the stones, `plaster` leaves patches of old render.
  const k = o.scale ?? 1;
  t.fillStyle = '#141210';
  t.fillRect(0, 0, w, h);
  let y = o.cap ?? 0;
  while (y < h) {
    const ch = (16 + r() * 10) * k;
    let x = -r() * 40 * k;
    while (x < w) {
      const bw = (26 + r() * 46) * k;
      // Each stone a little off true: its own height and sag inside the course.
      const sh = ch * (0.86 + r() * 0.12);
      // Round seven ("dont just put straight lines"): the courses wander, and every edge is hand-cut, bowed and knocked.
      const sy = y + (ch - sh) * r() + Math.sin(x * 0.013 + y * 0.07) * 2.2 * k;
      const j = () => (r() - 0.5) * 3.6 * k;
      const c = (o.round ?? 2.2) * k * (0.8 + r() * 0.9);
      const bow = () => (r() - 0.5) * 2.6 * k;
      const pts = [
        [x + c + j(), sy + 0.6 + j() * 0.4],
        [x + bw * 0.36, sy + 0.4 + bow()],
        [x + bw * 0.68, sy + 0.4 + bow()],
        [x + bw - c + j(), sy + 0.6 + j() * 0.4],
        [x + bw - 0.8, sy + c + j()],
        [x + bw - 0.8 + bow(), sy + sh * 0.5],
        [x + bw - 0.8 + j() * 0.3, sy + sh - c + j()],
        [x + bw - c + j(), sy + sh - 0.6],
        [x + bw * 0.6, sy + sh - 0.4 + bow()],
        [x + bw * 0.3, sy + sh - 0.4 + bow()],
        [x + c + j(), sy + sh - 0.6],
        [x + 0.8, sy + sh - c + j()],
        [x + 0.8 + bow(), sy + sh * 0.5],
        [x + 0.8 + j() * 0.3, sy + c + j()],
      ];
      const pal = o.palette ?? STONE;
      const tone = pal[Math.floor(r() * pal.length)];
      const path = () => {
        t.beginPath();
        t.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) t.lineTo(pts[i][0], pts[i][1]);
        t.closePath();
      };
      path();
      t.fillStyle = tint(tone, r() * 0.18);
      t.fill();
      t.save();
      path();
      t.clip();
      // The lit top plane, the shaded foot, one or two chisel planes across the face.
      const top = sh * (0.22 + r() * 0.12);
      fillPoly(t, [[x, sy], [x + bw, sy], [x + bw - 3 * k, sy + top], [x + 3 * k + r() * bw * 0.2, sy + top + (r() - 0.5) * 3 * k]], `rgba(255,238,206,${o.lit ?? 0.13})`);
      t.fillStyle = vgrad(t, sy + sh * 0.55, sy + sh, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.34)']]);
      t.fillRect(x, sy + sh * 0.55, bw, sh * 0.45);
      if (o.lit) {
        // Rounded over like a boulder: a lit left shoulder, the right side turning away into shade.
        t.fillStyle = `rgba(255,238,206,${o.lit * 0.5})`;
        t.fillRect(x, sy, 3 * k, sh * 0.7);
        t.fillStyle = 'rgba(0,0,0,.22)';
        t.fillRect(x + bw - 4 * k, sy + sh * 0.2, 4 * k, sh * 0.8);
      }
      for (let i = 0, n = 1 + (r() < 0.5 ? 1 : 0); i < n; i++) {
        const px = x + bw * (0.2 + r() * 0.6);
        const dark = r() < 0.5;
        fillPoly(t, [[px, sy + top], [px + bw * (0.15 + r() * 0.2), sy + top], [px + bw * (0.05 + r() * 0.15), sy + sh]], dark ? 'rgba(0,0,0,.1)' : 'rgba(255,240,210,.05)');
      }
      // Pits and lichen specks, a few, never a noise.
      for (let i = 0; i < 3; i++) {
        t.fillStyle = r() < 0.7 ? 'rgba(20,18,15,.35)' : 'rgba(140,150,110,.22)';
        t.beginPath();
        t.ellipse(x + r() * bw, sy + top + r() * (sh - top), (0.8 + r() * 1.6) * k, (0.6 + r()) * k, 0, 0, TAU);
        t.fill();
      }
      if (r() < 0.12) {
        t.strokeStyle = 'rgba(12,10,9,.7)';
        t.lineWidth = 0.9;
        t.beginPath();
        let px = x + bw * (0.25 + r() * 0.5);
        t.moveTo(px, sy);
        for (let i = 1; i <= 4; i++) t.lineTo((px += (r() - 0.5) * 8 * k), sy + (sh * i) / 4);
        t.stroke();
      }
      t.restore();
      // A chipped corner now and then, then the ink edge round the stone.
      if (r() < 0.3) {
        const at = pts[[0, 3, 7, 10][Math.floor(r() * 4)]];
        const s2 = (3 + r() * 4) * k;
        fillPoly(t, [[at[0], at[1]], [at[0] + (at[0] > x + bw / 2 ? -s2 : s2), at[1]], [at[0], at[1] + (at[1] > sy + sh / 2 ? -s2 * 0.8 : s2 * 0.8)]], '#141210');
      }
      path();
      t.strokeStyle = 'rgba(14,12,10,.8)';
      t.lineWidth = 1.1;
      t.stroke();
      x += bw;
    }
    y += ch;
  }
  if (o.plaster) {
    // Old render over the stone in ragged patches, inked, lit along their upper edges, stone showing where it has fallen.
    for (let i = 0; i < o.plaster; i++) {
      const px = r() * w;
      const py = h * (0.08 + r() * 0.6);
      const pw = 150 + r() * 130;
      const ph = 90 + r() * 90;
      const pts = [];
      for (let a = 0; a < 18; a++) {
        const u = (a / 18) * TAU;
        const rr = 0.55 + r() * 0.55;
        pts.push([px + Math.cos(u) * pw * 0.5 * rr, py + Math.sin(u) * ph * 0.5 * rr]);
      }
      t.save();
      t.beginPath();
      t.moveTo(pts[0][0], pts[0][1]);
      for (const [qx, qy] of pts) t.lineTo(qx, qy);
      t.closePath();
      t.fillStyle = vgrad(t, py - ph / 2, py + ph / 2, [[0, '#8c8476'], [1, '#6f685c']]);
      t.fill();
      t.strokeStyle = 'rgba(14,12,10,.75)';
      t.lineWidth = 1.1;
      t.stroke();
      t.clip();
      // Its own grain: blotches, and stone showing through where bits have fallen.
      for (let k = 0; k < 14; k++) {
        t.fillStyle = r() < 0.5 ? 'rgba(60,54,46,.18)' : 'rgba(170,160,140,.12)';
        t.beginPath();
        t.ellipse(px + (r() - 0.5) * pw, py + (r() - 0.5) * ph, 6 + r() * 18, 3 + r() * 9, r() * 3, 0, TAU);
        t.fill();
      }
      t.strokeStyle = 'rgba(255,240,214,.22)';
      t.lineWidth = 2;
      t.beginPath();
      t.moveTo(pts[10][0], pts[10][1]);
      for (let a = 11; a < 18; a++) t.lineTo(pts[a][0], pts[a][1]);
      t.stroke();
      // Hairline cracks, and a damp tide line low down.
      t.strokeStyle = 'rgba(30,26,22,.45)';
      t.lineWidth = 0.7;
      for (let c2 = 0; c2 < 3; c2++) {
        t.beginPath();
        let cx = px + (r() - 0.5) * pw * 0.6;
        let cy = py - ph * 0.3;
        t.moveTo(cx, cy);
        for (let m = 0; m < 4; m++) t.lineTo((cx += (r() - 0.5) * 14), (cy += 6 + r() * 8));
        t.stroke();
      }
      t.fillStyle = 'rgba(40,36,30,.25)';
      t.fillRect(px - pw, py + ph * 0.25, pw * 2, ph);
      t.restore();
    }
  }
  if (o.cap) {
    // The sill stone: one long dressed piece, its front edge rounded and lit, a drip groove under its lip.
    t.fillStyle = MORTAR;
    t.fillRect(0, 0, w, o.cap + 1.5);
    let x = 0;
    while (x < w) {
      const bw = Math.min(w - x, 60 + r() * 50);
      t.fillStyle = tint('#7e776c', r() * 0.12);
      t.beginPath();
      t.roundRect(x + 0.6, 0, bw - 1.2, o.cap, [1, 1, 2.5, 2.5]);
      t.fill();
      x += bw;
    }
    t.fillStyle = 'rgba(255,240,210,.22)';
    t.fillRect(0, 0, w, 1.6);
    t.fillStyle = 'rgba(255,240,210,.08)';
    t.fillRect(0, 1.6, w, 2);
    t.fillStyle = 'rgba(0,0,0,.28)';
    t.fillRect(0, o.cap - 2, w, 2);
    // The cap's shade on the wall under it.
    t.fillStyle = vgrad(t, o.cap, o.cap + 9, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    t.fillRect(0, o.cap, w, 9);
  }
  if (o.glow) {
    // The coals' heat climbing the foot of the stone: warm in the mortar first, then the faces.
    // `glow.at` is where the coals' surface meets the stone; the warmth runs `glow.reach` up from there and on down under it.
    const g1 = o.glow.at;
    const g0 = g1 - o.glow.reach;
    t.fillStyle = vgrad(t, g0, g1, [[0, 'rgba(255,120,40,0)'], [0.6, 'rgba(255,110,36,.2)'], [1, 'rgba(255,140,50,.42)']]);
    t.fillRect(0, g0, w, o.glow.reach);
    t.fillStyle = 'rgba(255,140,50,.42)';
    t.fillRect(0, g1, w, h - g1);
  }
  if (o.soot) {
    for (let x = 0; x < w; x += 3) {
      const k = o.soot(x);
      if (k <= 0.01) continue;
      const top = h * (1 - k) * (0.85 + r() * 0.3);
      t.fillStyle = vgrad(t, top, h, [[0, 'rgba(14,11,9,0)'], [0.5, `rgba(14,11,9,${0.35 * k})`], [1, `rgba(14,11,9,${0.75 * k})`]]);
      t.fillRect(x, top, 3.6, h - top);
    }
  }
}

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

// A burn that bites in from one end, ragged: 1 at the end, gone `reach` in.
const burnFrom = (end, reach, r, w) => {
  const jag = Array.from({ length: 64 }, () => r());
  return (x) => {
    const d = end === 'r' ? w - x : x;
    const j = jag[Math.floor(Math.abs(x) / 3) % 64];
    return clamp01((reach - d - j * 14) / 16);
  };
};

// ---------- The back: sky, the land below, the tower's back wall with its arch ----------

// The bake's own transform and the sky's box, so the arch can paint the sky again inside its opening.
let SKY_AT = null;
function sky(g, left, top0, wide, tall) {
  g.fillStyle = vgrad(g, top0, top0 + tall, [[0, '#0a1222'], [0.45, '#13203a'], [0.8, '#1d2c48'], [1, '#26324c']]);
  g.fillRect(left, top0, wide, tall);
  const r = seeded(77);
  for (let i = 0; i < 260; i++) {
    const x = left + r() * wide;
    const y = top0 + r() * tall * 0.75;
    const a = 0.25 + r() * 0.6;
    g.fillStyle = `rgba(235,230,210,${a * (r() < 0.12 ? 1 : 0.55)})`;
    const s = r() < 0.1 ? 1.5 : 0.9;
    g.fillRect(x, y, s, s);
  }
  // The moon, low behind the arch: seen through its broken louvres.
  glow(g, '200,210,235', 492, 70, 150, 0.35);
  g.fillStyle = '#f2ecd6';
  g.beginPath();
  g.arc(492, 70, 25, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(190,186,168,.55)';
  for (const [dx, dy, rr] of [[-7, -5, 6], [6, 4, 4.5], [-2, 9, 3.5], [9, -8, 3]]) {
    g.beginPath();
    g.arc(492 + dx, 70 + dy, rr, 0, TAU);
    g.fill();
  }
  // Far hills and the town far below them, its lamps: only where the tower's sides are broken away.
  const hills = (base, amp, col, seed) => {
    const rr = seeded(seed);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(left, top0 + tall);
    let x = left;
    let y = base;
    g.lineTo(x, y);
    while (x < left + wide) {
      x += 30 + rr() * 50;
      y = base - amp * (0.3 + rr() * 0.7) * (0.6 + 0.4 * Math.sin(x * 0.006 + seed));
      g.lineTo(x, y);
    }
    g.lineTo(left + wide, top0 + tall);
    g.closePath();
    g.fill();
  };
  hills(330, 60, '#18223a', 3);
  hills(390, 50, '#121a2e', 9);
  const rl = seeded(21);
  for (let i = 0; i < 90; i++) {
    const x = left + rl() * wide;
    if (x > 60 && x < 900) continue;
    const y = 400 + rl() * 110;
    glow(g, '255,190,110', x, y, 4, 0.5);
    g.fillStyle = 'rgba(255,214,150,.85)';
    g.fillRect(x, y, 1.3, 1.3);
  }
  g.fillStyle = vgrad(g, 380, 560, [[0, 'rgba(30,40,60,0)'], [1, 'rgba(30,40,60,.6)']]);
  g.fillRect(left, 380, wide, 180);
}

// The back wall's outline in its own plane: broken away raggedly at both sides, whole across the middle.
function wallEdge(side, r) {
  const pts = [];
  const base = side < 0 ? -30 : 990;
  for (let y = -160; y <= FOOT + 200; y += 26 + r() * 30) {
    // Broken further in high up, where nothing held it.
    const inset = y < 250 ? 40 * clamp01((250 - y) / 300) : 0;
    pts.push([base - side * (inset + r() * 26) + side * (r() < 0.2 ? 14 : 0), y]);
  }
  return pts;
}

function backWall(g, q, left, top0, wide, tall) {
  const r = seeded(4401);
  const L = wallEdge(-1, r);
  const R = wallEdge(1, r);
  onPlane(g, VX, WALL_Z, () => {
    // The wall's thickness at its broken ends: a darker reveal just outside the face.
    g.save();
    g.beginPath();
    g.moveTo(L[0][0] - 10, L[0][1]);
    for (const [x, y] of L) g.lineTo(x - 9, y);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0] + 9, R[i][1]);
    g.closePath();
    g.fillStyle = '#1e1b19';
    g.fill();
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (const [x, y] of L) g.lineTo(x, y);
    for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    g.clip();
    const x0 = -120;
    const w = 1200;
    const y0 = -200;
    const h = FOOT + 340;
    const c = tex(w, h, q * 0.82, (t) => ashlar(t, w, h, seeded(5), { scale: 2.3, plaster: 4, palette: STONE_FAR }));
    g.drawImage(c, x0, y0, w, h);
    // Weather: damp streaks down from the broken top, the wall darker the higher it goes, out of the fire's reach.
    g.fillStyle = vgrad(g, -200, 380, [[0, 'rgba(10,12,20,.55)'], [1, 'rgba(10,12,20,0)']]);
    g.fillRect(x0, y0, w, 580);
    for (let i = 0; i < 26; i++) {
      const sx = x0 + 60 + r() * (w - 120);
      if (Math.abs(sx - 480) < 150) continue;
      const len = 120 + r() * 260;
      const sw = 10 + r() * 26;
      const sy = -40 + r() * 120;
      g.fillStyle = vgrad(g, sy, sy + len, [[0, `rgba(16,18,22,${0.25 + r() * 0.2})`], [1, 'rgba(16,18,22,0)']]);
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + sw * 0.5, sy + len * 0.6, sx + sw * 0.2, sy + len);
      g.lineTo(sx + sw * 0.8, sy + len);
      g.quadraticCurveTo(sx + sw, sy + len * 0.5, sx + sw, sy);
      g.fill();
    }
    // The soot of the fire up the middle, from the shaft to the arch.
    for (let x = 300; x < 660; x += 4) {
      const k = Math.exp(-(((x - 480) / 120) ** 2));
      const top1 = 380 - 260 * k * (0.8 + r() * 0.3);
      g.fillStyle = vgrad(g, top1, FOOT + 120, [[0, 'rgba(12,10,9,0)'], [0.4, `rgba(12,10,9,${0.45 * k})`], [1, `rgba(12,10,9,${0.85 * k})`]]);
      g.fillRect(x, top1, 4.6, FOOT + 120 - top1);
    }
    // The old floors' joist sockets, burnt stubs in some.
    for (const [y, xs] of [[470, [330, 400, 470, 540, 610]], [640, [360, 450, 540]]]) {
      for (const x of xs) {
        g.fillStyle = '#0c0a09';
        g.fillRect(x - 9, y - 10, 18, 20);
        g.fillStyle = 'rgba(255,240,210,.08)';
        g.fillRect(x - 9, y + 10, 18, 2);
        if (r() < 0.6) {
          g.fillStyle = CHAR;
          g.fillRect(x - 7, y - 8, 14, 16);
          g.fillStyle = 'rgba(255,120,40,.3)';
          g.fillRect(x - 3, y + 2, 5, 1);
        }
      }
    }
    // Iron tie plates: the wall held together after the fire.
    for (const x of [150, 810]) {
      // A round cast plate with a rust run under it, the tie rod's squared end in its boss.
      g.fillStyle = 'rgba(96,44,22,.35)';
      g.beginPath();
      g.moveTo(x - 6, 306);
      g.quadraticCurveTo(x - 2, 350, x - 4, 372);
      g.lineTo(x + 3, 372);
      g.quadraticCurveTo(x + 4, 346, x + 7, 306);
      g.fill();
      g.fillStyle = '#1c1a18';
      g.beginPath();
      g.arc(x, 300, 15, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,236,200,.12)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(x, 300, 13.5, Math.PI * 1.05, Math.PI * 1.85);
      g.stroke();
      g.fillStyle = '#2c2825';
      g.fillRect(x - 4.5, 295.5, 9, 9);
      g.fillStyle = 'rgba(255,236,200,.16)';
      g.fillRect(x - 4.5, 295.5, 9, 1.4);
    }
    // Two lancets, moon-blue slits.
    for (const x of [200, 760]) {
      g.fillStyle = '#16131a';
      g.beginPath();
      g.moveTo(x - 15, 300);
      g.lineTo(x - 15, 170);
      g.quadraticCurveTo(x, 140, x + 15, 170);
      g.lineTo(x + 15, 300);
      g.closePath();
      g.fill();
      g.fillStyle = '#2a3a5a';
      g.beginPath();
      g.moveTo(x - 9, 296);
      g.lineTo(x - 9, 174);
      g.quadraticCurveTo(x, 152, x + 9, 174);
      g.lineTo(x + 9, 296);
      g.closePath();
      g.fill();
      // The night sky through the slit too, stars and all.
      if (SKY_AT) {
        g.save();
        g.clip();
        const was = g.getTransform();
        const [base, ...box] = SKY_AT;
        g.setTransform(base);
        sky(g, ...box);
        g.setTransform(was);
        g.fillStyle = 'rgba(120,150,210,.12)';
        g.fillRect(x - 9, 150, 18, 150);
        g.restore();
      }
      g.fillStyle = 'rgba(255,240,210,.14)';
      g.fillRect(x - 15, 300, 30, 3);
    }
    archOpening(g, r);
    // A long crack down from the arch's left shoulder.
    g.strokeStyle = 'rgba(10,9,8,.75)';
    g.lineWidth = 1.6;
    g.beginPath();
    let cx = ARCH.x - ARCH.r - 14;
    let cy = ARCH.spring + 30;
    g.moveTo(cx, cy);
    for (let i = 0; i < 9; i++) g.lineTo((cx += (r() - 0.65) * 18), (cy += 14 + r() * 12));
    g.stroke();
    // Big, soft changes of tone across the masonry (patches of re-pointing, damp, old limewash), so it isn't one even sheet of stone.
    for (let i = 0; i < 18; i++) {
      const bx = -80 + r() * 1120;
      const by = -120 + r() * 760;
      const rr = 60 + r() * 140;
      const lite = r() < 0.4;
      const f = g.createRadialGradient(bx, by, 0, bx, by, rr);
      f.addColorStop(0, lite ? 'rgba(190,180,160,.07)' : 'rgba(8,8,12,.22)');
      f.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = f;
      g.fillRect(bx - rr, by - rr, rr * 2, rr * 2);
    }
    // Round three (g10: "variations"): two places the facing stones have fallen out, the rubble core of the wall showing, one high
    // on the left, one low on the right; and a long settlement crack wandering down the right side.
    for (const [hx, hy, hw, hh, seed] of [[70, 268, 170, 120, 931], [626, 486, 120, 80, 937]]) {
      const rr = seeded(seed);
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        const k = 0.7 + rr() * 0.4;
        pts.push([hx + Math.cos(a) * hw * 0.5 * k, hy + Math.sin(a) * hh * 0.5 * k]);
      }
      g.save();
      pathOf(g, pts);
      g.fillStyle = '#16151b';
      g.fill();
      g.clip();
      // Loose core stones of every size, scattered, the bigger ones drawn last so they sit on the small.
      const bits = [];
      for (let i = 0; i < (hw * hh) / 70; i++) bits.push([hx + (rr() - 0.5) * hw, hy + (rr() - 0.5) * hh, 4 + rr() ** 2 * 12]);
      bits.sort((a, b) => a[2] - b[2]);
      for (const [cx, cy, rad] of bits) stone(g, cx, cy, rad, rr, STONE_FAR);
      // The broken stones' edges throw shade into the hole from above.
      g.fillStyle = vgrad(g, hy - hh / 2, hy, [[0, 'rgba(6,6,10,.75)'], [1, 'rgba(6,6,10,0)']]);
      g.fillRect(hx - hw, hy - hh / 2, hw * 2, hh / 2);
      g.restore();
      pathOf(g, pts);
      g.strokeStyle = 'rgba(10,9,8,.85)';
      g.lineWidth = 1.6;
      g.stroke();
      // The broken edge's lit lip along the bottom of the hole.
      g.strokeStyle = 'rgba(210,214,232,.22)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(...pts[1]);
      for (let i = 2; i < 8; i++) g.lineTo(...pts[i]);
      g.stroke();
    }
    g.strokeStyle = 'rgba(8,8,10,.8)';
    g.lineWidth = 2;
    g.beginPath();
    let kx = 700;
    let ky = -60;
    g.moveTo(kx, ky);
    for (let i = 0; i < 22; i++) {
      kx += (r() - 0.45) * 22;
      ky += 14 + r() * 14;
      g.lineTo(kx, ky);
      if (r() < 0.2) {
        g.moveTo(kx, ky);
        g.lineTo(kx + 18 + r() * 16, ky + 10 + r() * 10);
        g.moveTo(kx, ky);
      }
    }
    g.stroke();
    // Round five (g10: "dont stop until its 10"): the wall built in parts, not one sheet: a moulded string course at the arch's sill,
    // two pilasters (the right one broken off high), limewash surviving in the upper left, copper green run down under the bell.
    {
      const ry = ARCH.sill + 8;
      // A worn moulding: its top edge wanders and is knocked out in places, its blocks jointed at uneven spacings.
      const edge = [];
      for (let x = -200; x <= 1200; x += 14) edge.push([x, ry + (r() - 0.5) * 1.6 + (r() < 0.08 ? 4 : 0)]);
      g.fillStyle = '#4c4f60';
      g.beginPath();
      g.moveTo(-200, ry + 16);
      for (const [x, y] of edge) g.lineTo(x, y);
      g.lineTo(1200, ry + 16 + (r() - 0.5));
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(200,210,236,.32)';
      g.lineWidth = 2;
      g.beginPath();
      for (const [x, y] of edge) g.lineTo(x, y + 1);
      g.stroke();
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(-200, ry + 12, 1400, 4);
      g.strokeStyle = 'rgba(10,9,8,.7)';
      g.lineWidth = 1;
      for (let x = -200 + r() * 40; x < 1200; x += 40 + r() * 70) {
        g.beginPath();
        g.moveTo(x, ry + 1);
        g.lineTo(x + (r() - 0.5) * 3, ry + 15);
        g.stroke();
      }
      g.fillStyle = vgrad(g, ry + 16, ry + 40, [[0, 'rgba(4,4,10,.5)'], [1, 'rgba(4,4,10,0)']]);
      g.fillRect(-200, ry + 16, 1400, 24);
      for (const [px, pw, ptop] of [[262, 54, -220], [716, 42, 70]]) {
        // Its shadow cast on the wall to its right, then its blocks, each hand-cut: long and short in turn, faces off true.
        g.fillStyle = 'rgba(4,4,10,.28)';
        g.fillRect(px + pw, ptop + 6, 16, ry - ptop - 6);
        let by = ptop;
        let n = 0;
        while (by < ry) {
          const bh = Math.min(ry - by, 20 + r() * 14);
          const jx = () => (r() - 0.5) * 3;
          const lo = n++ % 2 ? 2 : 0;
          const pts = [[px + lo + jx(), by + jx() * 0.5], [px + pw * 0.5, by + (r() - 0.5) * 1.5], [px + pw - lo + jx(), by + jx() * 0.5], [px + pw - lo + jx(), by + bh], [px + lo + jx(), by + bh]];
          g.beginPath();
          g.moveTo(...pts[0]);
          for (const q2 of pts.slice(1)) g.lineTo(...q2);
          g.closePath();
          g.fillStyle = vgrad(g, by, by + bh, [[0, tint('#5a5d6e', r() * 0.16)], [1, '#474a59']]);
          g.fill();
          g.save();
          g.clip();
          g.fillStyle = 'rgba(200,210,236,.18)';
          g.fillRect(px, by, 3 + r() * 2, bh);
          g.fillRect(px, by, pw, 2.5);
          g.fillStyle = 'rgba(0,0,0,.3)';
          g.fillRect(px + pw - 6, by, 6, bh);
          g.restore();
          g.strokeStyle = 'rgba(10,9,8,.85)';
          g.lineWidth = 1.2;
          g.stroke();
          by += bh;
        }
        if (ptop > -100) {
          // Broken off: a ragged top, a few fallen blocks' sockets.
          fillPoly(g, [[px - 2, ptop - 1], [px + pw * 0.3, ptop + 10], [px + pw * 0.55, ptop + 2], [px + pw + 2, ptop + 14], [px + pw + 2, ptop - 2]], '#1c1a22');
        }
      }
      const lw = g.createRadialGradient(150, 40, 10, 150, 40, 230);
      lw.addColorStop(0, 'rgba(190,186,170,.22)');
      lw.addColorStop(1, 'rgba(190,186,170,0)');
      g.fillStyle = lw;
      g.fillRect(-100, -200, 500, 480);
      for (let i = 0; i < 7; i++) {
        const sx = 410 + i * 24 + r() * 10;
        const len = 60 + r() * 120;
        g.fillStyle = vgrad(g, ry + 16, ry + 16 + len, [[0, 'rgba(80,150,120,.45)'], [1, 'rgba(80,150,120,0)']]);
        g.fillRect(sx, ry + 16, 3 + r() * 5, len);
      }
    }
    // Ivy come in from outside: down from the arch, along the broken right edge, round the left lancet. Greens the night needed.
    ivy(g, [[ARCH.x - ARCH.r - 20, ARCH.spring - ARCH.r + 10], [ARCH.x - ARCH.r - 40, ARCH.spring + 40], [ARCH.x - ARCH.r - 30, ARCH.spring + 150]], 61, 60);
    ivy(g, [[ARCH.x + ARCH.r + 10, ARCH.spring - ARCH.r - 10], [ARCH.x + ARCH.r + 26, ARCH.spring - 20]], 62, 30);
    ivy(g, [[R[2][0] - 6, R[2][1]], [R[5][0] - 30, R[5][1] + 20], [R[8][0] - 40, R[8][1] + 60], [R[10][0] - 20, R[10][1] + 90]], 63, 80);
    ivy(g, [[200 + 18, 140], [200 + 30, 230], [200 + 12, 320]], 64, 40);
    // Round six: the wall in zones, not one blue sheet. Damp moss green low on the left, warm ochre stain round the arch,
    // a cold navy bloom high on the right (Dec 14: was violet; no purple but VI), soot climbing from the coals.
    for (const [x, y, rad, rgb, a] of [
      [90, 380, 260, '70,120,70', 0.34],
      [480, 330, 300, '160,110,60', 0.2],
      [860, 60, 280, '60,86,140', 0.3],
      [960, 420, 200, '60,110,96', 0.24],
    ]) {
      const z = g.createRadialGradient(x, y, 0, x, y, rad);
      z.addColorStop(0, `rgba(${rgb},${a})`);
      z.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = z;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 9; i++) {
      const sx = 330 + r() * 340;
      const top = 120 + r() * 160;
      g.fillStyle = vgrad(g, top, ARCH.sill + 6, [[0, 'rgba(6,5,8,0)'], [1, `rgba(6,5,8,${0.12 + r() * 0.14})`]]);
      g.beginPath();
      g.moveTo(sx, ARCH.sill + 6);
      g.quadraticCurveTo(sx + 8 + r() * 10, (top + ARCH.sill) / 2, sx + (r() - 0.5) * 30, top);
      g.lineTo(sx + 14 + r() * 20, ARCH.sill + 6);
      g.fill();
    }
    // Night air between us and the far wall: it sits back behind the timbers.
    // Dec 14 (g10: "background should be silent"): the far wall drops well back, darker, lower in contrast, so the floors lead.
    g.fillStyle = 'rgba(22,28,52,.52)';
    g.fillRect(-200, -300, 1360, FOOT + 500);
    // Hung on the wall, in front of the haze so their colour carries: Tether's old guild banner, torn, on an iron rod; and on
    // the right an iron sconce with a guttering candle, the one warm light up high.
    banner(g, 40, 132, 6, 258, 301);
    sconce(g, 850, 196);
    g.fillStyle = 'rgba(22,28,52,.3)';
    g.fillRect(-200, -300, 1360, FOOT + 500);
    g.restore();
  });
}

// The arch: a voussoir ring, the louvres (the top ones broken out, the moon through them), its sill.
function archOpening(g, r) {
  const { x, spring, r: R, sill } = ARCH;
  const hole = () => {
    g.beginPath();
    g.moveTo(x - R, sill);
    g.lineTo(x - R, spring);
    g.arc(x, spring, R, Math.PI, 0);
    g.lineTo(x + R, sill);
    g.closePath();
  };
  // The ring of wedge stones round it.
  for (let i = 0; i <= 12; i++) {
    const a0 = Math.PI + (Math.PI * i) / 13;
    const a1 = Math.PI + (Math.PI * (i + 1)) / 13;
    const r0 = R + 2;
    const r1 = R + 22 + (i % 2) * 4;
    g.fillStyle = tint(STONE[i % STONE.length], 0.04 + r() * 0.1);
    g.beginPath();
    g.moveTo(x + Math.cos(a0 + 0.012) * r0, spring + Math.sin(a0 + 0.012) * r0);
    g.lineTo(x + Math.cos(a0 + 0.012) * r1, spring + Math.sin(a0 + 0.012) * r1);
    g.lineTo(x + Math.cos(a1 - 0.012) * r1, spring + Math.sin(a1 - 0.012) * r1);
    g.lineTo(x + Math.cos(a1 - 0.012) * r0, spring + Math.sin(a1 - 0.012) * r0);
    g.closePath();
    g.fill();
  }
  for (const s of [-1, 1]) {
    for (let y = spring; y < sill; y += 22) {
      g.fillStyle = tint(STONE[(y / 22) % 5 | 0], 0.06 + r() * 0.08);
      g.fillRect(x + s * (R + 1) - (s < 0 ? 20 + (y % 44 ? 6 : 0) : 0), y + 1, 20 + (y % 44 ? 6 : 0), 20);
    }
  }
  g.save();
  hole();
  g.fillStyle = '#0b0f1c';
  g.fill();
  g.clip();
  // Sky through it: the same night sky, painted again inside the opening (clearing it would clear the sky too), the moon in it.
  if (SKY_AT) {
    const was = g.getTransform();
    const [base, ...box] = SKY_AT;
    g.setTransform(base);
    sky(g, ...box);
    g.setTransform(was);
  }
  // The reveal: the wall's thickness, seen a little from above at the sill and down the jambs.
  g.fillStyle = '#2b2724';
  g.fillRect(x - R, spring - R, 9, sill - spring + R);
  g.fillRect(x + R - 9, spring - R, 9, sill - spring + R);
  // Louvres: slanted boards; the top rows broken out, a few hanging.
  for (let y = spring - R + 34, k = 0; y < sill - 8; y += 21, k++) {
    const broken = y < spring + 12;
    for (let s = 0; s < 2; s++) {
      const xa = s ? x + 2 : x - R + 9;
      const xb = s ? x + R - 9 : x - 2;
      if (broken && (k + s) % 3 !== 0) {
        // A stub left in the jamb.
        g.fillStyle = '#3c2a1a';
        const sx = s ? xb - 10 : xa;
        g.fillRect(sx, y, 10, 7);
        continue;
      }
      if (broken) {
        // One hanging off its last nail.
        g.save();
        g.translate(s ? xb : xa, y + 3);
        g.rotate(s ? 0.9 : -0.9);
        g.fillStyle = '#4a3420';
        g.fillRect(s ? -60 : 0, -3, 60, 7);
        g.restore();
        continue;
      }
      // Round seven: weathered boards, not ruled bars: each sags, warps a little, has a split end; now and then one is gone.
      if (r() < 0.14) continue;
      const sag = 1 + r() * 2.5;
      const tilt = (r() - 0.5) * 3;
      const ya = y + tilt;
      const yb = y - tilt;
      const cut = (r() - 0.5) * 6;
      g.fillStyle = ['#4c3622', '#57402a', '#43301e', '#5a4530'][Math.floor(r() * 4)];
      g.beginPath();
      g.moveTo(xa + (s ? cut : 0), ya);
      g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + sag, xb - (s ? 0 : cut), yb);
      g.lineTo(xb - (s ? 0 : cut) + (s ? 0 : 2), yb + 9);
      g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + 9 + sag, xa + (s ? cut : 0), ya + 9);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255,226,170,.16)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(xa + (s ? cut : 0), ya + 0.7);
      g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + sag + 0.7, xb - (s ? 0 : cut), yb + 0.7);
      g.stroke();
      g.strokeStyle = 'rgba(20,14,8,.5)';
      g.lineWidth = 0.7;
      for (let gi = 0; gi < 2; gi++) {
        const gy = 3 + gi * 3 + r();
        g.beginPath();
        g.moveTo(xa + 6 + r() * 20, ya + gy + sag * 0.3);
        g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + gy + sag, xb - 6 - r() * 20, yb + gy + sag * 0.3);
        g.stroke();
      }
      g.fillStyle = 'rgba(16,10,6,.75)';
      g.beginPath();
      g.moveTo(xa + 4, (ya + yb) / 2 + 10 + sag);
      g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + 13 + sag, xb - 4, yb + 10);
      g.lineTo(xb - 4, yb + 12);
      g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + 15 + sag, xa + 4, ya + 12);
      g.fill();
    }
  }
  // No mullion: it read as a rope hung off the clapper, straight down behind the bell.
  g.restore();
  // The sill: moonlit stone.
  g.fillStyle = '#7d776c';
  g.fillRect(x - R - 12, sill - 2, R * 2 + 24, 7);
  g.fillStyle = 'rgba(220,226,240,.25)';
  g.fillRect(x - R - 12, sill - 2, R * 2 + 24, 1.6);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x - R - 12, sill + 5, R * 2 + 24, 4);
}

// Burnt timbers fallen into the shaft, their feet in the coals.
function shaftWreck(g, q) {
  const r = seeded(812);
  const logs = [
    [WALL_Z - 60, 360, 610, 470, 420, 14],
    [WALL_Z - 110, 610, 600, 520, 455, 12],
    [WALL_Z - 150, 410, 560, 480, 500, 11],
    [70, 430, 600, 540, 520, 13],
  ];
  for (const [z, xa, ya, xb, yb, th] of logs) {
    const len = Math.hypot(xb - xa, yb - ya);
    const c = tex(len, th, q, (t) => oak(t, len, th, r, { base: '#2a1e16', char: (x) => 0.75 + 0.25 * Math.sin(x * 0.2) }));
    onPlane(g, VX, z, () => {
      g.save();
      g.translate(xa, ya);
      g.rotate(Math.atan2(yb - ya, xb - xa));
      g.drawImage(c, 0, -th / 2, len, th);
      // The snapped end, splintered.
      g.fillStyle = '#120e0b';
      fillPoly(g, [[len - 2, -th / 2], [len + 7, -th / 4], [len + 3, 0], [len + 9, th / 3], [len - 2, th / 2]], '#120e0b');
      g.restore();
    });
  }
}

// ---------- The floors ----------

function beamBlock(g, q, pl, seed) {
  const r = seeded(seed);
  const inner = pl.x + pl.w < VX ? 'r' : 'l';
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + 22, zf: -DZ, zb: DZ, rough: 1.8, seed }, (t, w, h, S) => {
    oak(t, w, h, r, { checks: 1.6, char: (x) => (inner === 'r' ? clamp01((x - (w - S - 60)) / 120) * 0.55 : clamp01((S + 60 - x) / 120) * 0.55) });
    // Iron straps where the posts meet it.
    for (const px of [S + 7, S + w - 2 * S - 18]) {
      t.fillStyle = '#25221f';
      t.fillRect(px, 0, 11, h);
      t.fillStyle = 'rgba(255,240,220,.12)';
      t.fillRect(px, 0, 11, 1);
      t.fillStyle = '#111';
      t.fillRect(px + 3, 6, 2, 2);
      t.fillRect(px + 6, h - 8, 2, 2);
    }
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => {
    oak(t, w, d, seeded(seed + 1), { base: OAK.top, checks: 0.8, noEdge: true });
    // Its front edge rounded over (the shoulder), the back in shade.
    t.fillStyle = 'rgba(255,232,180,.16)';
    t.fillRect(0, d - 3, w, 2);
    t.fillStyle = 'rgba(0,0,0,.18)';
    t.fillRect(0, 0, w, 4);
    t.fillStyle = 'rgba(150,140,125,.18)';
    for (let i = 0; i < 26; i++) t.fillRect(seeded(seed + i)() * w, 4 + ((i * 7) % (d - 8)), 4, 1);
  });
}

function deckBlock(g, q, pl, seed) {
  const r = seeded(seed);
  const toR = pl.x + pl.w < VX;
  const inner = toR ? pl.x + pl.w : pl.x;
  // The stone pier under it, set back a little under the fascia.
  const px0 = toR ? pl.x + 16 : pl.x + 22;
  const px1 = toR ? pl.x + pl.w - 22 : pl.x + pl.w - 16;
  block(g, q, { x0: px0, x1: px1, y0: pl.y + 16, y1: FOOT, zf: -10, zb: DZ - 2, rough: 3, seed }, (t, w, h, S) =>
    ashlar(t, w, h, r, { scale: 1.4, palette: STONE_NEAR, lit: 0.22, round: 1.4, glow: { at: COALS - pl.y - 16 + 6, reach: 70 }, soot: (x) => clamp01(1 - Math.abs(px0 - S + x - inner) / 120) * 0.9 }),
  );
  // Joist ends out of the pier's inner face, burnt short.
  for (let i = 0; i < 3; i++) {
    const zj = -6 + i * 7;
    const xa = toR ? px1 : px0;
    const len = 18 + ((seed + i * 13) % 17);
    const xb = toR ? xa + len : xa - len;
    const y = pl.y + 18;
    const a = P(xa, y, zj);
    const b2 = P(xb, y + 2, zj);
    const c2 = P(xb, y + 11, zj);
    const d2 = P(xa, y + 11, zj);
    fillPoly(g, [a, b2, c2, d2], '#22180f');
    fillPoly(g, [b2, [b2[0] + (toR ? 4 : -4), b2[1] + 4], c2], '#120d0a');
    g.fillStyle = 'rgba(255,130,50,.45)';
    g.fillRect(Math.min(b2[0], c2[0]) - 1, b2[1] + 5, 2, 1);
  }
  // Boards snapped at the inner end, hanging down into the shaft (below the floor's own edge: nothing to stand on).
  for (let i = 0; i < 4; i++) {
    const zb2 = -12 + i * 7.5;
    const ang = (toR ? 1 : -1) * (1.05 + ((seed * 7 + i * 31) % 40) / 100);
    const len = 22 + ((seed + i * 17) % 20);
    const [ax, ay] = P(inner, pl.y + 2, zb2);
    g.save();
    g.translate(ax, ay);
    g.rotate(ang);
    g.fillStyle = i % 2 ? '#3a2818' : '#2c1e12';
    g.fillRect(toR ? 0 : -len, -2.2, len, 5);
    g.fillStyle = CHAR;
    g.fillRect(toR ? len - 8 : -len, -2.2, 8, 5);
    fillPoly(g, toR ? [[len, -2.2], [len + 6, 0], [len, 2.8]] : [[-len, -2.2], [-len - 6, 0], [-len, 2.8]], '#140f0b');
    g.restore();
  }
  // The fascia: the deck's edge beam, the boards' ends over it.
  const char = burnFrom(toR ? 'r' : 'l', 46, seeded(seed + 3), pl.w);
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + 16, zf: -DZ, zb: DZ, rough: 1.6, seed: seed + 5 }, (t, w, h, S) => {
    oak(t, w, h, r, { checks: 1.2, char: (x) => char(x - S) * 1.1 });
    // The boards' ends along the top.
    t.fillStyle = 'rgba(30,22,15,.5)';
    t.fillRect(0, 5.5, w, 1);
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => deckBoards(t, w, d, seeded(seed + 9), char));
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

// Old silk in the frame's corners: soft drapes, never a pattern (CLAUDE.md: Tether's look stays original).
function drapes(g) {
  const sag = (a, b, z, d, al) => {
    const [ax, ay] = P(a[0], a[1], z);
    const [bx, by] = P(b[0], b[1], z);
    g.strokeStyle = `rgba(${SILK},${al})`;
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + d, bx, by);
    g.stroke();
  };
  for (const s of [-1, 1]) {
    const f = FRAMES[s < 0 ? 0 : 1];
    for (let k = 0; k < 7; k++) sag([f.top[0], f.top[1] + 4 + k * 3], [f.feet[s < 0 ? 0 : 1] + s * -10, BEAM_L.y - 6 - k * 6], f.z, 6 + k * 2, 0.12 + (k % 3) * 0.05);
  }
}

// ---------- The bake ----------

// A long cloth banner hanging from a rod pinned into the wall at both ends: deep oxblood (Dec 14: was plum; no purple but VI) with a gold border and Tether's spool,
// sagging folds shaded across it, its hem torn to rags and one corner burnt.
function banner(g, x0, x1, top, bot, seed) {
  const r = seeded(seed);
  const w = x1 - x0;
  const hem = [];
  for (let x = x0; x <= x1 + 0.1; x += w / 9) hem.push([x, bot - (x === x0 ? 0 : r() * 44) - (x > x0 + w * 0.7 ? 30 : 0)]);
  const shape = () => {
    g.beginPath();
    g.moveTo(x0 + 2, top + 8);
    g.lineTo(x1 - 2, top + 8);
    for (let i = hem.length - 1; i >= 0; i--) {
      const [hx, hy] = hem[i];
      g.lineTo(hx, hy);
      if (i) g.lineTo(hx - w / 18, hy - 10 - r() * 16);
    }
    g.closePath();
  };
  g.save();
  shape();
  g.fillStyle = vgrad(g, top, bot, [[0, '#5c2622'], [0.6, '#4a1d1a'], [1, '#2c1210']]);
  g.fill();
  g.clip();
  // Folds: vertical light and dark bands that wander, never ruled.
  for (let i = 0; i < 5; i++) {
    const fx = x0 + w * (0.1 + i * 0.2) + (r() - 0.5) * 8;
    const fold = g.createLinearGradient(fx - 10, 0, fx + 10, 0);
    fold.addColorStop(0, 'rgba(0,0,0,0)');
    fold.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.3)' : 'rgba(236,190,150,.12)');
    fold.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fold;
    g.beginPath();
    g.moveTo(fx - 10, top);
    g.quadraticCurveTo(fx + 6, (top + bot) / 2, fx - 6, bot);
    g.lineTo(fx + 14, bot);
    g.quadraticCurveTo(fx + 18, (top + bot) / 2, fx + 10, top);
    g.fill();
  }
  // Gold border and Tether's spool, a little faded.
  g.strokeStyle = 'rgba(214,170,80,.75)';
  g.lineWidth = 3;
  g.strokeRect(x0 + 7, top + 14, w - 14, bot - top);
  const cx = (x0 + x1) / 2;
  const cy = top + 92;
  g.fillStyle = 'rgba(214,170,80,.8)';
  g.beginPath();
  g.ellipse(cx, cy, 20, 26, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#4a1d1a';
  g.fillRect(cx - 13, cy - 14, 26, 28);
  g.strokeStyle = 'rgba(214,170,80,.8)';
  g.lineWidth = 1.6;
  for (let k = -10; k <= 10; k += 4) {
    g.beginPath();
    g.moveTo(cx - 13, cy + k);
    g.lineTo(cx + 13, cy + k + 2);
    g.stroke();
  }
  // Burnt corner: charred brown into black.
  const burn = g.createRadialGradient(x1, bot - 20, 0, x1, bot - 20, 46);
  burn.addColorStop(0, 'rgba(10,6,4,.95)');
  burn.addColorStop(0.6, 'rgba(60,30,12,.6)');
  burn.addColorStop(1, 'rgba(60,30,12,0)');
  g.fillStyle = burn;
  g.fillRect(x1 - 50, bot - 70, 60, 80);
  g.restore();
  shape();
  g.strokeStyle = '#140c0a';
  g.lineWidth = 1.6;
  g.stroke();
  // A few threads hanging from the rags.
  g.strokeStyle = 'rgba(122,72,54,.7)';
  g.lineWidth = 0.9;
  for (const [hx, hy] of hem.slice(1, -1)) {
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(hx + (r() - 0.5) * 6, hy + 6 + r() * 12);
    g.stroke();
  }
  // The rod and its two wall pins.
  g.fillStyle = '#2a2622';
  g.fillRect(x0 - 10, top, w + 20, 7);
  g.fillStyle = 'rgba(200,210,236,.3)';
  g.fillRect(x0 - 10, top, w + 20, 1.5);
  for (const px of [x0 - 6, x1 + 6]) {
    g.fillStyle = '#1a1714';
    g.beginPath();
    g.arc(px, top + 3.5, 5, 0, TAU);
    g.fill();
  }
}

// An iron wall sconce: a plate bolted to the stone, a curled arm, a dish with a candle stub and its wax run down.
function sconce(g, x, y) {
  g.fillStyle = '#211e1c';
  g.fillRect(x - 8, y - 6, 16, 40);
  g.fillStyle = '#0e0c0b';
  for (const by of [y, y + 26]) {
    g.beginPath();
    g.arc(x, by, 2.2, 0, TAU);
    g.fill();
  }
  g.strokeStyle = '#211e1c';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x, y + 30);
  g.quadraticCurveTo(x + 30, y + 34, x + 30, y + 8);
  g.stroke();
  g.fillStyle = '#2a2622';
  g.beginPath();
  g.ellipse(x + 30, y + 6, 13, 4, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#d9cfb4';
  g.fillRect(x + 25, y - 16, 10, 20);
  g.fillStyle = 'rgba(80,60,40,.35)';
  g.fillRect(x + 31, y - 16, 4, 20);
  g.fillStyle = '#e8dfc4';
  g.beginPath();
  g.moveTo(x + 25, y - 2);
  g.quadraticCurveTo(x + 22, y + 8, x + 24, y + 14);
  g.lineTo(x + 27, y + 3);
  g.fill();
  // Warmth on the stone round it (the flame itself moves, so it's drawn live).
  glow(g, '255,190,110', x + 30, y - 24, 150, 0.32);
}

// Ivy along a path of points: a dark stem wandering between them, leaves off it on short stalks, each leaf a few shades of green,
// lit blue-white by the moon on its upper edge.
function ivy(g, path, seed, leaves) {
  const r = seeded(seed);
  const pts = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = path[i];
    const [bx, by] = path[i + 1];
    for (let u = 0; u < 1; u += 0.05) pts.push([mix(ax, bx, u) + Math.sin(u * 9 + i) * 8, mix(ay, by, u)]);
  }
  pts.push(path[path.length - 1]);
  g.strokeStyle = '#1f2a1a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(...pts[0]);
  for (const p of pts) g.lineTo(...p);
  g.stroke();
  const greens = ['#2f5a34', '#3d6b3a', '#4a7a40', '#2a4a30', '#58864a'];
  for (let i = 0; i < leaves; i++) {
    const [px, py] = pts[Math.floor(r() * pts.length)];
    const a = r() * TAU;
    const d = 5 + r() * 12;
    const lx = px + Math.cos(a) * d;
    const ly = py + Math.sin(a) * d;
    const s2 = 6 + r() * 6;
    g.strokeStyle = '#24321e';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(lx, ly);
    g.stroke();
    g.save();
    g.translate(lx, ly);
    g.rotate(a + Math.PI / 2 + (r() - 0.5));
    g.fillStyle = greens[Math.floor(r() * greens.length)];
    g.beginPath();
    g.moveTo(0, -s2);
    g.quadraticCurveTo(s2 * 1.1, -s2 * 0.2, 0, s2);
    g.quadraticCurveTo(-s2 * 1.1, -s2 * 0.2, 0, -s2);
    g.fill();
    g.strokeStyle = 'rgba(10,16,8,.7)';
    g.lineWidth = 0.6;
    g.stroke();
    g.fillStyle = 'rgba(190,220,240,.22)';
    g.fillRect(-s2 * 0.5, -s2 * 0.7, s2 * 0.5, 0.9);
    g.restore();
  }
}

// The coals light everything from below, so each floor throws its shadow up the wall behind it, widening and fading as it climbs.
function coalShadows(g) {
  const L = [VX, COALS + 60];
  const up = (x, y, k) => [L[0] + (x - L[0]) * k, L[1] + (y - L[1]) * k];
  for (const pl of [BEAM_L, BEAM_R, SILL_L, SILL_R, HEAD]) {
    for (let i = 0; i < 6; i++) {
      const k = 1.08 + i * 0.1;
      const a = up(pl.x, pl.y + 10, 1.0);
      const b = up(pl.x + pl.w, pl.y + 10, 1.0);
      const c = up(pl.x + pl.w, pl.y + 10, k);
      const d = up(pl.x, pl.y + 10, k);
      g.fillStyle = `rgba(8,10,22,${0.2 - i * 0.025})`;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.lineTo(...c);
      g.lineTo(...d);
      g.closePath();
      g.fill();
    }
  }
}

// ---------- Round three: the right side made of other things (g10, Dec 14: "make the one into a crate, the other something",
// asymmetric, not the same pair side by side) ----------

// A heap of fallen stone, built back to front in layers: big rounded blocks, lit up on their top-left, turning away into shade,
// inked, warmer and brighter toward the coals. `hump(x)` 0 to 1 shapes the heap's top between `yTop` and FOOT.
function rubble(g, x0, x1, yTop, seed, hump = () => 1) {
  const r = seeded(seed);
  for (const z of [DZ + 4, DZ - 6, -2, -DZ + 2]) {
    onPlane(g, VX, z, () => {
      const front = z < 0;
      for (let row = 0; row < 9; row++) {
        let x = x0 - r() * 20;
        while (x < x1) {
          const rad = (front ? 9 : 13) + r() * (front ? 14 : 18);
          const cx = x + rad;
          const u = clamp01((cx - x0) / (x1 - x0));
          const top = mix(FOOT, yTop, hump(u));
          const cy = FOOT - row * (rad * 1.1) - r() * 6;
          x += rad * (1.3 + r() * 0.6);
          if (cy - rad * 0.7 < top || cx > x1) continue;
          stone(g, cx, cy, rad, r);
        }
      }
    });
  }
}
// One rounded stone: an irregular outline, a lit top-left shoulder, its foot in shade, an ink edge, the coals' heat low down.
function stone(g, cx, cy, rad, r, pal = STONE_NEAR) {
  // Dec 14 (g10: "all those circular kinda rocks are bad looking"): no blobs. Each stone is a broken block: a wide, low
  // box with one or two corners sheared off at an angle, straight fractured edges meeting at hard corners, and three planes
  // painted flat like Ken's Rise's rock: a lit top, a mid front face, a dark side turning away. Fracture lines, chips.
  const w = rad * (1.25 + r() * 0.55);
  const h = rad * (0.62 + r() * 0.38);
  const tilt = (r() - 0.5) * 0.35;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const y0 = cy - h / 2;
  const y1 = cy + h / 2;
  const jt = () => (r() - 0.5) * rad * 0.18;
  // Corners clockwise from top-left; shear one or two of them off.
  const cut = [r() < 0.6, r() < 0.45, r() < 0.2, r() < 0.3];
  const cs = () => rad * (0.25 + r() * 0.35);
  const pts = [];
  const tl = [x0 + jt(), y0 + jt() + tilt * w * 0.5];
  const tr = [x1 + jt(), y0 + jt() - tilt * w * 0.5];
  const br = [x1 + jt(), y1 + jt() * 0.4];
  const bl = [x0 + jt(), y1 + jt() * 0.4];
  const corner = (c, prev, next, k) => {
    if (!cut[k]) return pts.push(c);
    const a = cs();
    const b = cs();
    const dp = Math.hypot(prev[0] - c[0], prev[1] - c[1]);
    const dn = Math.hypot(next[0] - c[0], next[1] - c[1]);
    pts.push([c[0] + ((prev[0] - c[0]) * a) / dp, c[1] + ((prev[1] - c[1]) * a) / dp]);
    pts.push([c[0] + ((next[0] - c[0]) * b) / dn, c[1] + ((next[1] - c[1]) * b) / dn]);
  };
  corner(tl, bl, tr, 0);
  // A step knocked out of the top edge on bigger stones.
  if (rad > 18 && r() < 0.5) {
    const sx = mix(tl[0], tr[0], 0.35 + r() * 0.3);
    const sy = mix(tl[1], tr[1], 0.5);
    pts.push([sx, sy], [sx + rad * 0.12, sy + rad * 0.14]);
  }
  corner(tr, tl, br, 1);
  corner(br, tr, bl, 2);
  corner(bl, br, tl, 3);
  const shape = () => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
  };
  const heat = clamp01((cy - (COALS - 90)) / 90);
  const tone = pal[Math.floor(r() * pal.length)];
  // Its shadow on what it sits on: a flat dark wedge to the lower right, not a round pool.
  g.fillStyle = 'rgba(6,5,6,.35)';
  g.beginPath();
  g.moveTo(bl[0] + w * 0.2, bl[1] - 1);
  g.lineTo(br[0] + rad * 0.3, br[1] - 2);
  g.lineTo(br[0] + rad * 0.12, br[1] + rad * 0.14);
  g.lineTo(bl[0] + w * 0.25, bl[1] + rad * 0.1);
  g.closePath();
  g.fill();
  shape();
  g.fillStyle = tint(tone, 0.08 + r() * 0.08);
  g.fill();
  g.save();
  shape();
  g.clip();
  // The three planes. The top plane's lower edge and the side plane's inner edge are straight cuts at an angle.
  const ty = y0 + h * (0.28 + r() * 0.16);
  const sx = x1 - w * (0.18 + r() * 0.14);
  g.fillStyle = tint(tone, -0.16, [255, 238, 210]);
  g.beginPath();
  g.moveTo(x0 - rad, y0 - rad);
  g.lineTo(x1 + rad, y0 - rad);
  g.lineTo(sx + rad * 0.1, ty - h * 0.08 + tilt * 4);
  g.lineTo(x0 - rad, ty + h * 0.06);
  g.closePath();
  g.fill();
  g.fillStyle = tint(tone, 0.42);
  g.beginPath();
  g.moveTo(sx + rad * 0.1, ty - h * 0.08 + tilt * 4);
  g.lineTo(x1 + rad, y0 - rad);
  g.lineTo(x1 + rad, y1 + rad);
  g.lineTo(sx - rad * 0.08, y1 + rad);
  g.closePath();
  g.fill();
  // Soft fall-off down the front face into the stone's foot.
  g.fillStyle = vgrad(g, ty, y1 + 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.28)']]);
  g.fillRect(x0 - 2, ty, w + 4, y1 - ty + 4);
  // Fractures: straight runs with one kink, a hair of light on their upper lip.
  for (let i = 0, n = rad > 14 ? 1 + Math.floor(r() * 2) : r() < 0.4 ? 1 : 0; i < n; i++) {
    const fx = x0 + w * (0.15 + r() * 0.6);
    const fy = ty + (y1 - ty) * r() * 0.3;
    const kx = fx + (r() - 0.5) * rad * 0.5;
    const ky = fy + (y1 - fy) * (0.4 + r() * 0.3);
    const ex = kx + (r() - 0.5) * rad * 0.4;
    g.strokeStyle = 'rgba(14,11,9,.75)';
    g.lineWidth = Math.max(0.8, rad * 0.05);
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(kx, ky);
    g.lineTo(ex, y1 + 2);
    g.stroke();
    g.strokeStyle = 'rgba(255,238,210,.18)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(fx - 1, fy - 0.8);
    g.lineTo(kx - 1, ky - 0.8);
    g.stroke();
  }
  // Pits and a lichen fleck.
  for (let i = 0; i < 3; i++) {
    g.fillStyle = r() < 0.75 ? 'rgba(18,14,12,.4)' : 'rgba(130,150,100,.35)';
    g.fillRect(x0 + r() * w, ty + r() * (y1 - ty), 1 + r() * rad * 0.08, 1 + r() * 1.2);
  }
  if (heat > 0) {
    g.fillStyle = vgrad(g, cy - rad, cy + rad, [[0, 'rgba(255,120,40,0)'], [1, `rgba(255,120,40,${0.45 * heat})`]]);
    g.fillRect(cx - w, cy - rad, w * 2, rad * 2);
  }
  g.restore();
  shape();
  g.strokeStyle = 'rgba(12,10,8,.9)';
  g.lineWidth = Math.max(1, rad * 0.05);
  g.lineJoin = 'miter';
  g.stroke();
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
    if (!o.mark) {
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

// A barrel stood on end: staves bellied out, iron hoops, lit on its left, the coals warm on its foot.
function barrel(g, x, yTop, yBot, z, rad, seed) {
  const r = seeded(seed);
  onPlane(g, VX, z, () => {
    const h = yBot - yTop;
    const body = () => {
      g.beginPath();
      g.moveTo(x - rad * 0.86, yTop);
      g.quadraticCurveTo(x - rad * 1.08, yTop + h / 2, x - rad * 0.86, yBot);
      g.lineTo(x + rad * 0.86, yBot);
      g.quadraticCurveTo(x + rad * 1.08, yTop + h / 2, x + rad * 0.86, yTop);
      g.closePath();
    };
    body();
    const f = g.createLinearGradient(x - rad, 0, x + rad, 0);
    f.addColorStop(0, '#6a4626');
    f.addColorStop(0.3, '#a8784a');
    f.addColorStop(0.55, '#7a5230');
    f.addColorStop(1, '#2e1e10');
    g.fillStyle = f;
    g.fill();
    g.save();
    body();
    g.clip();
    // Staves.
    g.strokeStyle = 'rgba(30,20,10,.55)';
    g.lineWidth = 0.9;
    for (let i = -3; i <= 3; i++) {
      const sx = x + i * rad * 0.27;
      g.beginPath();
      g.moveTo(sx * 0.98 + x * 0.02, yTop);
      g.quadraticCurveTo(x + (sx - x) * 1.2, yTop + h / 2, sx * 0.98 + x * 0.02, yBot);
      g.stroke();
    }
    // Hoops.
    for (const u of [0.12, 0.3, 0.7, 0.88]) {
      const hy = yTop + h * u;
      g.fillStyle = '#26211d';
      g.fillRect(x - rad * 1.2, hy - 2, rad * 2.4, 4);
      g.fillStyle = 'rgba(255,230,190,.22)';
      g.fillRect(x - rad * 0.7, hy - 2, rad * 0.5, 1);
    }
    g.fillStyle = vgrad(g, yBot - h * 0.5, yBot, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.4)']]);
    g.fillRect(x - rad * 1.2, yBot - h * 0.5, rad * 2.4, h * 0.5);
    g.restore();
    body();
    g.strokeStyle = 'rgba(12,9,7,.85)';
    g.lineWidth = 1.1;
    g.stroke();
    // Its top: the head, seen from just above.
    g.fillStyle = '#5a3c20';
    g.beginPath();
    g.ellipse(x, yTop, rad * 0.86, rad * 0.22, 0, 0, TAU);
    g.fill();
    g.stroke();
    if (r() < 2) {
      g.fillStyle = 'rgba(255,236,200,.15)';
      g.beginPath();
      g.ellipse(x - rad * 0.2, yTop - 1, rad * 0.5, rad * 0.1, 0, 0, TAU);
      g.fill();
    }
  });
}

// The right sill: Tether's stores. Two crates of silk side by side at the sill's height (one taller, set forward), a small one and a
// barrel stood in front on the heap of fallen stone they're piled on.
function storesSill(g, q, pl) {
  rubble(g, pl.x - 14, pl.x + pl.w + 20, pl.y + 46, 601, (u) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.2)));
  // Under the crates: a timber pallet on the heap, so they sit on something.
  block(g, q, { x0: pl.x + 2, x1: pl.x + pl.w - 4, y0: pl.y + 72, y1: pl.y + 84, zf: -DZ + 2, zb: DZ, rough: 1.4, seed: 611 }, (t, w, h) =>
    oak(t, w, h, seeded(612), { base: '#4a3220', checks: 1 }),
  );
  crate(g, q, pl.x + 4, pl.x + 96, pl.y, pl.y + 72, -DZ + 3, DZ, 621, { mark: true });
  crate(g, q, pl.x + 96, pl.x + pl.w - 2, pl.y, pl.y + 72, -DZ, DZ - 2, 627, { base: '#7c5632', lid: '#946a40' });
  // A rope round the right crate, knotted on its front.
  const [ax, ay] = P(pl.x + 150, pl.y + 1, -DZ);
  const [bx, by] = P(pl.x + 150, pl.y + 72, -DZ);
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
  g.ellipse(ax + 1, ay + 26, 4, 3, 0.4, 0, TAU);
  g.fill();
  // In front, down on the heap: a small crate askew and a barrel.
  g.save();
  const [cx, cy] = P(pl.x + 40, pl.y + 112, -DZ - 6);
  g.translate(cx, cy);
  g.rotate(-0.12);
  g.translate(-cx, -cy);
  crate(g, q, pl.x + 14, pl.x + 66, pl.y + 92, pl.y + 132, -DZ - 12, -DZ + 8, 631, { base: '#6e4a2a' });
  g.restore();
  barrel(g, pl.x + 170, pl.y + 96, pl.y + 150, -DZ - 8, 19, 641);
}

// The right deck: an old iron-strapped door laid flat as a landing, one end on a barrel, the rest on the heap of the burnt floor.
function doorLanding(g, q, pl, seed) {
  const r = seeded(seed);
  rubble(g, pl.x + 40, pl.x + pl.w + 10, pl.y + 22, seed + 1, (u) => 0.85 - 0.25 * u);
  barrel(g, pl.x + 34, pl.y + 14, COALS + 6, 0, 22, seed + 2);
  // The door's thickness: two layers of boards, the iron straps' ends wrapped round it, scorched at the shaft end.
  const char = burnFrom('l', 40, seeded(seed + 3), pl.w);
  block(g, q, { x0: pl.x, x1: pl.x + pl.w, y0: pl.y, y1: pl.y + 13, zf: -DZ, zb: DZ, rough: 1.4, seed: seed + 4 }, (t, w, h, S) => {
    oak(t, w, h, r, { base: '#6a4a2c', checks: 1.4, char: (x) => char(x - S) });
    t.fillStyle = 'rgba(20,14,9,.6)';
    t.fillRect(0, h / 2, w, 1);
    for (const u of [0.18, 0.5, 0.82]) {
      const sx = S + (w - 2 * S) * u;
      t.fillStyle = '#2a2623';
      t.fillRect(sx - 7, 0, 14, h);
      t.fillStyle = 'rgba(255,236,200,.2)';
      t.fillRect(sx - 7, 0, 14, 1);
      t.fillStyle = 'rgba(120,56,24,.35)';
      t.fillRect(sx - 6, h - 3, 12, 3);
    }
  });
  top(g, q, pl.x, pl.w, pl.y, (t, w, d) => {
    // Its planks run its length; three straps across with their studs; the ring handle; a scorched end.
    t.fillStyle = '#24180f';
    t.fillRect(0, 0, w, d);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const by = (i * d) / n;
      t.fillStyle = tint('#9c7046', r() * 0.16);
      t.fillRect(0, by + 0.5, w, d / n - 1);
      t.strokeStyle = 'rgba(60,40,20,.35)';
      t.lineWidth = 0.5;
      t.beginPath();
      t.moveTo(0, by + 3);
      t.bezierCurveTo(w * 0.3, by + 2, w * 0.7, by + 5, w, by + 3);
      t.stroke();
    }
    for (const u of [0.18, 0.5, 0.82]) {
      const sx = w * u;
      t.fillStyle = '#2e2a26';
      t.fillRect(sx - 7, 0, 14, d);
      t.fillStyle = 'rgba(255,236,200,.18)';
      t.fillRect(sx - 7, 0, 1.4, d);
      t.fillStyle = '#18140f';
      for (let k = 0; k < 4; k++) {
        t.beginPath();
        t.arc(sx, 4 + (k * (d - 8)) / 3, 1.5, 0, TAU);
        t.fill();
      }
      t.fillStyle = 'rgba(110,50,22,.3)';
      t.fillRect(sx + 7, d * 0.3, 5, d * 0.5);
    }
    t.strokeStyle = '#1c1814';
    t.lineWidth = 2;
    t.beginPath();
    t.ellipse(w * 0.66, d / 2, 6, 4, 0, 0, TAU);
    t.stroke();
    for (let x = 0; x < w; x += 2) {
      const k = char(x);
      if (k <= 0) continue;
      t.fillStyle = `rgba(20,14,10,${0.85 * k})`;
      t.fillRect(x, 0, 2.2, d);
    }
  });
}

// Tether's silk wound thick round the right beam: two lumpy bundles (a big one by the winch, a smaller one by the left post), each a
// soft mass with its strands crossing over it, shaded under, a few loose ends hanging.
function silkWrap(g, pl) {
  const r = seeded(951);
  for (const [cx, wide] of [[pl.x + pl.w - 64, 64], [pl.x + 46, 30]]) {
    const z = -DZ - 1;
    const top = [];
    const bot = [];
    for (let i = 0; i <= 8; i++) {
      const x = cx - wide / 2 + (i * wide) / 8;
      const bulge = Math.sin((i / 8) * Math.PI);
      top.push(P(x, pl.y - 2 - bulge * (3 + r() * 2), z));
      bot.push(P(x, pl.y + 24 + bulge * (4 + r() * 2), z));
    }
    const mass = () => {
      g.beginPath();
      g.moveTo(...top[0]);
      for (const p of top) g.lineTo(...p);
      for (let i = bot.length - 1; i >= 0; i--) g.lineTo(...bot[i]);
      g.closePath();
    };
    mass();
    const f = g.createLinearGradient(0, top[4][1], 0, bot[4][1]);
    f.addColorStop(0, 'rgba(240,236,222,.9)');
    f.addColorStop(0.5, 'rgba(206,200,184,.85)');
    f.addColorStop(1, 'rgba(120,114,104,.85)');
    g.fillStyle = f;
    g.fill();
    g.save();
    mass();
    g.clip();
    g.lineWidth = 0.6;
    for (let k = 0; k < wide * 0.7; k++) {
      const x0 = top[0][0] + r() * (top[8][0] - top[0][0]);
      const lean = (r() - 0.5) * 40;
      g.strokeStyle = r() < 0.5 ? 'rgba(255,255,248,.45)' : 'rgba(90,86,78,.35)';
      g.beginPath();
      g.moveTo(x0, top[4][1] - 4);
      g.lineTo(x0 + lean, bot[4][1] + 4);
      g.stroke();
    }
    g.restore();
    mass();
    g.strokeStyle = 'rgba(30,28,26,.6)';
    g.lineWidth = 0.9;
    g.stroke();
    for (let k = 0; k < 3; k++) {
      const p = bot[2 + k * 2];
      g.strokeStyle = 'rgba(232,226,206,.45)';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(...p);
      g.quadraticCurveTo(p[0] + 4, p[1] + 10, p[0] - 2 + r() * 6, p[1] + 14 + r() * 16);
      g.stroke();
    }
  }
}

// The left ledge (g10, Dec 14: "rework the left ledge"): not a built block any more but the rock the tower stands on, broken up
// through the floor: a crag of big rounded masses stacked and cracked, built back to front for its thickness, one dressed slab
// left on top to stand on, rubble against its foot. Different in kind from the crates opposite.
function crag(g, q, pl) {
  const r = seeded(4711);
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  // Its outline in each layer: the top straight enough to stand on, the sides bulging and stepping in as they go down.
  const outline = (z, inset) => {
    const rr = seeded(4721);
    const L = [];
    const R = [];
    for (let y = pl.y + 8; y <= FOOT; y += 18) {
      const u = (y - pl.y) / (FOOT - pl.y);
      L.push([x0 + inset - 6 + Math.sin(u * 7 + 1) * 10 + rr() * 10 - u * 10, y]);
      R.push([x1 - inset + 4 + Math.sin(u * 5 + 2) * 12 - rr() * 10 - u * 28, y]);
    }
    return [[x0 + inset, pl.y + 2], [x1 - inset, pl.y + 2], ...R, ...L.reverse()];
  };
  for (const [z, inset, dark] of [[DZ + 2, 6, 0.55], [2, 2, 0.3], [-DZ + 1, 0, 0]]) {
    onPlane(g, VX, z, () => {
      const pts = outline(z, inset);
      g.save();
      pathOf(g, pts);
      g.fillStyle = '#231e1a';
      g.fill();
      g.clip();
      // The masses: big ones first, smaller in front and in the gaps, so it reads as rock heaped and fused, never courses.
      const bits = [];
      for (let i = 0; i < 16; i++) bits.push([x0 + r() * pl.w, pl.y + 10 + r() * (FOOT - pl.y), 32 + r() * 30]);
      for (let i = 0; i < 12; i++) bits.push([x0 + r() * pl.w, pl.y + 14 + r() * (FOOT - pl.y), 10 + r() * 14]);
      bits.sort((a, b) => b[2] - a[2]);
      for (const [cx, cy, rad] of bits) stone(g, cx, cy, rad, r, CRAG);
      // Long cracks running down through several masses.
      g.strokeStyle = 'rgba(10,8,7,.85)';
      g.lineWidth = 1.6;
      for (let k = 0; k < 1; k++) {
        let cx = x0 + 30 + r() * (pl.w - 60);
        let cy = pl.y + 14;
        g.beginPath();
        g.moveTo(cx, cy);
        for (let i = 0; i < 9; i++) g.lineTo((cx += (r() - 0.5) * 22), (cy += 12 + r() * 16));
        g.stroke();
      }
      // Its far layers in shade; the coals' heat on its foot, soot on the side that faces the shaft.
      if (dark) {
        g.fillStyle = `rgba(10,10,16,${dark})`;
        g.fillRect(x0 - 40, pl.y - 10, pl.w + 80, FOOT - pl.y + 20);
      }
      g.fillStyle = vgrad(g, COALS - 110, COALS + 10, [[0, 'rgba(255,120,40,0)'], [1, 'rgba(255,120,40,.4)']]);
      g.fillRect(x0 - 40, COALS - 110, pl.w + 80, FOOT - COALS + 110);
      const sh = g.createLinearGradient(x1 - 70, 0, x1, 0);
      sh.addColorStop(0, 'rgba(14,11,9,0)');
      sh.addColorStop(1, 'rgba(14,11,9,.45)');
      g.fillStyle = sh;
      g.fillRect(x1 - 70, pl.y, 90, FOOT - pl.y);
      // Shade under the slab on top.
      g.fillStyle = vgrad(g, pl.y + 8, pl.y + 30, [[0, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(x0 - 40, pl.y + 8, pl.w + 80, 22);
      g.restore();
      pathOf(g, pts);
      g.strokeStyle = 'rgba(10,8,7,.9)';
      g.lineWidth = 1.4;
      g.stroke();
    });
  }
  // The slab on top: one long dressed stone, broken off at the shaft end, its front edge lit by the moon, chipped.
  block(g, q, { x0: x0 - 4, x1: x1 - 8, y0: pl.y, y1: pl.y + 11, zf: -DZ, zb: DZ, rough: 2.2, seed: 4731 }, (t, w, h) => {
    t.fillStyle = vgrad(t, 0, h, [[0, '#a89a86'], [0.5, '#8d7f6c'], [1, '#5e5246']]);
    t.fillRect(0, 0, w, h);
    t.fillStyle = 'rgba(220,226,240,.25)';
    t.fillRect(0, 0, w, 1.6);
    const rs = seeded(4733);
    for (let i = 0; i < 18; i++) {
      t.fillStyle = rs() < 0.6 ? 'rgba(30,24,20,.3)' : 'rgba(255,240,214,.12)';
      t.fillRect(rs() * w, 2 + rs() * (h - 4), 2 + rs() * 8, 1);
    }
  });
  top(g, q, x0 - 4, pl.w - 4, pl.y, (t, w, d) => {
    // Flags of different sizes, worn smooth in the middle, a big crack across one, ink in the joints.
    t.fillStyle = '#2a241f';
    t.fillRect(0, 0, w, d);
    const rs = seeded(4741);
    let x = 0;
    while (x < w) {
      const bw = Math.min(w - x, 40 + rs() * 70);
      const split = rs() < 0.5 ? d * (0.3 + rs() * 0.4) : 0;
      for (const [y0, y1] of split ? [[0, split], [split, d]] : [[0, d]]) {
        t.fillStyle = tint('#a49682', rs() * 0.16);
        t.beginPath();
        t.roundRect(x + 0.8, y0 + 0.6, bw - 1.6, y1 - y0 - 1.2, 2);
        t.fill();
        t.fillStyle = 'rgba(255,244,220,.1)';
        t.fillRect(x + 2, y1 - 3, bw - 4, 1.5);
      }
      x += bw;
    }
    t.strokeStyle = 'rgba(14,12,10,.7)';
    t.lineWidth = 0.8;
    t.beginPath();
    t.moveTo(w * 0.42, 0);
    t.lineTo(w * 0.47, d * 0.4);
    t.lineTo(w * 0.44, d);
    t.stroke();
  });
}

export function bakeBellLoft(g, view, left, top0, wide, tall) {
  const q = g.getTransform().a;
  SKY_AT = [g.getTransform(), left, top0, wide, tall];
  sky(g, left, top0, wide, tall);
  backWall(g, q, left, top0, wide, tall);
  coalShadows(g);
  shaftWreck(g, q);
  // Higher floors further back: the beams and their frames first, then the sills, then the deck in front.
  beamBlock(g, q, BEAM_L, 31);
  beamBlock(g, q, BEAM_R, 37);
  silkWrap(g, BEAM_R);
  for (const f of FRAMES) aFrame(g, f);
  drapes(g);
  crag(g, q, SILL_L);
  storesSill(g, q, SILL_R);
  // Fallen stone heaped against the left sill's foot, so it isn't a box standing on nothing.
  rubble(g, SILL_L.x - 20, DECK_L.x + 30, SILL_L.y + 50, 701, (u) => 1 - 0.45 * u);
  deckBlock(g, q, DECK_L, 71);
  doorLanding(g, q, DECK_R, 79);
  // The beams' posts last, standing on the tops under them.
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
  st.birds = Array.from({ length: 6 }, (_, i) => ({ x: ARCH.x + (r() - 0.5) * 160, side: i % 2 ? 1 : -1, d: 0.6 + r() * 0.8, at: now + i * 110 + r() * 160, ph: r() * TAU }));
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
    const z = WALL_Z - 30 - t * 260;
    const x = b.x + b.side * t * t * 160 * b.d;
    const y = ARCH.sill - 30 - t * 150 - t * t * 60;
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
  // The sconce's candle flame on the far wall, guttering.
  {
    const [fx, fy] = P(880, 176, WALL_Z);
    const k = sOf(WALL_Z);
    const fl = 1 + 0.18 * Math.sin(now / 90) + 0.1 * Math.sin(now / 37);
    glow(g, '255,170,90', fx, fy - 6 * k, 22 * k * fl, 0.5);
    g.fillStyle = '#ffd88a';
    g.beginPath();
    g.ellipse(fx + Math.sin(now / 140) * k, fy - 6 * k, 3 * k, 7 * k * fl, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff4d0';
    g.beginPath();
    g.ellipse(fx, fy - 4 * k, 1.4 * k, 3.4 * k, 0, 0, TAU);
    g.fill();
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
  // The moon down through the arch: a soft cone widening to the deck's inner ends, built up in layers so its edges feather.
  const [ax, ay] = P(ARCH.x, ARCH.spring, WALL_Z);
  for (let k = 0; k < 7; k++) {
    const sp = 30 + k * 16;
    m.beginPath();
    m.moveTo(ax - sp, ay - 60);
    m.lineTo(ax + sp, ay - 60);
    m.lineTo(VX + sp * 2.4, COALS);
    m.lineTo(VX - sp * 2.4, COALS);
    m.closePath();
    m.fillStyle = vgrad(m, ay - 60, COALS, [[0, 'rgba(16,17,20,.9)'], [0.6, 'rgba(10,11,14,.8)'], [1, 'rgba(4,4,6,.4)']]);
    m.fill();
  }
  glow(m, '90,90,96', VX, 140, 200, 0.7, 150);
  // The coals: warm up from the shaft, strongest on what faces it.
  glow(m, '150,90,50', VX, COALS + 10, 330, 1, 230);
  glow(m, '110,60,30', VX, COALS - 40, 160, 0.9, 120);
  // Tether's lamp on the left beam.
  const [lx, ly] = LAMP_AT();
  glow(m, '140,100,50', lx, ly, 120, 1, 90);
  // The sconce's candle up on the far right wall.
  const [cx2, cy2] = P(880, 176, WALL_Z);
  glow(m, '130,96,60', cx2, cy2, 90, 0.9, 80);
  // Dark: the top corners, under the decks' fascias and the beams.
  m.globalCompositeOperation = 'multiply';
  for (const [x, y, r, k] of [[-60, -40, 380, 0.45], [1020, -40, 380, 0.45]]) glow(m, '60,60,80', x, y, r, k, r * 0.8);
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
  glow(a, '255,150,70', cx2, cy2, 50, 0.4, 44);
  glow(a, '255,200,120', cx2, cy2 - 3, 12, 0.6, 12);
  glow(a, '30,40,60', VX, 220, 140, 0.5, 180);
  // Round three (g10: "shading, lighting"): the coals catch every underside and inner end that faces them, a warm rim along each
  // floor's lower edge, strongest nearest the shaft; the moon's cool rim along the tops of the beams and the headstock.
  for (const [pl, th] of [[DECK_L, 16], [DECK_R, 13], [SILL_L, 0], [SILL_R, 72], [BEAM_L, 22], [BEAM_R, 22], [HEAD, 24]]) {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const x = pl.x + ((i + 0.5) * pl.w) / n;
      const near = clamp01(1 - Math.abs(x - VX) / 420);
      if (th) glow(a, '255,120,44', x, pl.y + th + 2, pl.w / n, 0.12 + 0.4 * near * near, 5);
    }
    const inner = pl.x + pl.w < VX ? pl.x + pl.w : pl.x > VX ? pl.x : null;
    if (inner !== null) glow(a, '255,130,50', inner, pl.y + 30, 50, 0.35, 60);
  }
  for (const pl of [BEAM_L, BEAM_R, HEAD]) glow(a, '120,140,190', pl.x + pl.w / 2, pl.y, pl.w * 0.55, 0.18, 3);
}
// Gradients for drawLoftOver, made once (world coordinates never move here): the moonbeams' and each floor's lit surface.
let BEAM_F = null;
const SURF_F = [];
// The night grade as a 1 x 64 strip, stretched over whatever the camera sees.
const GRADE = (() => {
  let c = null;
  return () => {
    if (c) return c;
    c = canvas(1, 64);
    const g = c.getContext('2d');
    g.fillStyle = vgrad(g, 0, 64, [[0, 'rgba(70,100,170,.35)'], [0.5, 'rgba(128,128,128,0)'], [1, 'rgba(255,150,70,.4)']]);
    g.fillRect(0, 0, 1, 64);
    return c;
  };
})();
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
// Over the fighters and the coals' front: the light, the nearest embers, the near silk in the top corners, the vignette.
export function drawLoftOver(g, eye, now) {
  if (!LM) bakeLight();
  const [bx, by] = BOX;
  const sx = (eye.l - bx) * LK;
  const sy = (eye.t - by) * LK;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LM, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(LA, sx, sy, eye.w * LK, eye.h * LK, eye.l, eye.t, eye.w, eye.h);
  // Moonbeams down through the arch: long soft shafts, slowly breathing, the dust in them lit (round five: the light Ken's Rise has).
  const [mx, my] = P(ARCH.x, ARCH.spring - 40, WALL_Z);
  for (let k = 0; k < 24; k++) {
    // Each shaft is three nested passes, wide and faint to narrow and brighter, so its edges melt instead of ruling a line.
    const i = k % 8;
    const pass = Math.floor(k / 8);
    const sp = -95 + i * 26 + ((i * 37) % 11) + Math.sin(now / 3100 + i * 1.7) * 6;
    const wdt = (8 + ((i * 5) % 4) * 7) * [3.2, 1.8, 0.8][pass];
    const a = (0.022 + 0.012 * Math.sin(now / 2300 + i * 2.1)) * [0.6, 1, 1.4][pass];
    BEAM_F ??= vgrad(g, my, 470, [[0, 'rgb(170,190,240)'], [0.7, 'rgba(150,170,230,.5)'], [1, 'rgba(150,170,230,0)']]);
    g.fillStyle = BEAM_F;
    g.globalAlpha = a;
    g.beginPath();
    g.moveTo(mx + sp * 0.35 - wdt * 0.3, my);
    g.lineTo(mx + sp * 0.35 + wdt * 0.3, my);
    g.lineTo(VX + sp * 1.9 + wdt / 2, 470);
    g.lineTo(VX + sp * 1.9 - wdt / 2, 470);
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  // Smoke off the coals: soft plumes climbing and leaning, thinning out as they rise.
  for (let i = 0; i < 9; i++) {
    const per = 7000 + ((i * 911) % 4000);
    const u = ((now + i * 1777) % per) / per;
    const x = VX - 150 + ((i * 97) % 300) + Math.sin(u * 5 + i) * 18 + u * 30;
    const y = COALS - 10 - u * 260;
    glow(g, '92,88,84', x, y, 30 + u * 60, 0.24 * Math.sin(u * Math.PI), 22 + u * 46);
  }
  drawEmbers(g, now, true);
  // Motes turning in the moon's cone.
  for (let i = 0; i < 22; i++) {
    const per = 9000 + ((i * 577) % 5000);
    const u = ((now + i * 4111) % per) / per;
    const x = VX - 120 + ((i * 89) % 240) + Math.sin(u * TAU + i) * 20;
    const y = 120 + u * 320;
    g.fillStyle = `rgba(210,220,240,${0.18 * Math.sin(u * Math.PI)})`;
    g.fillRect(x, y, 1.4, 1.4);
  }
  // Near silk, out of focus, drifting in the top corners.
  g.strokeStyle = 'rgba(200,196,184,.1)';
  g.lineWidth = 2.4;
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(now / 2100 + i) * 10;
    const x = i < 2 ? eye.l - 20 + i * 70 : eye.l + eye.w + 20 - (i - 2) * 70;
    g.moveTo(x, eye.t - 10);
    g.quadraticCurveTo(x + (i < 2 ? 80 : -80) + sway, eye.t + 60, x + (i < 2 ? 190 : -190), eye.t - 10);
  }
  g.stroke();
  // Depth: things nearer than the fighters, dark and soft, only in the corners where nobody plays: a charred joist end low on the
  // left over the coals, a chain hanging at the top right swaying a little.
  g.save();
  for (let k = 0; k < 3; k++) {
    g.fillStyle = `rgba(6,5,8,${k === 2 ? 0.9 : 0.25})`;
    const e = (2 - k) * 2.5;
    g.beginPath();
    g.moveTo(eye.l - 20, 478 - e);
    g.lineTo(eye.l + 70 + e, 494 - e);
    g.lineTo(eye.l + 82 + e, 508);
    g.lineTo(eye.l + 64 + e, 522 + e);
    g.lineTo(eye.l - 20, 512 + e);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(255,120,40,.35)';
  g.fillRect(eye.l + 60, 510, 14, 2);
  const sw = Math.sin(now / 1700) * 4;
  g.strokeStyle = 'rgba(6,5,8,.88)';
  g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i < 14; i++) {
    const y = -14 + i * 11;
    const x = 936 + sw * (i / 14);
    if (i % 2) g.ellipse(x, y, 2.5, 6, 0, 0, TAU);
    else g.ellipse(x, y, 5, 4, 0, 0, TAU);
  }
  g.stroke();
  // Round eight: a bell rope in the near top-left, out of the dark above, its sally (the striped woollen grip ringers hold)
  // swinging slow. (A burnt newel post low on the right read as a glitch line at the frame's edge, so it's gone.)
  const rs = Math.sin(now / 2100 + 1) * 5;
  const rx = eye.l + 26;
  g.strokeStyle = 'rgba(30,22,16,.95)';
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(rx, eye.t - 10);
  g.quadraticCurveTo(rx + rs * 0.3, 60, rx + rs, 150);
  g.stroke();
  g.strokeStyle = 'rgba(170,180,220,.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(rx - 1.4, eye.t - 10);
  g.quadraticCurveTo(rx - 1.4 + rs * 0.3, 60, rx - 1.4 + rs, 150);
  g.stroke();
  g.save();
  g.translate(rx + rs, 150);
  g.rotate(-rs * 0.01);
  for (let i = 0; i < 7; i++) {
    const y = i * 6;
    const wv = 9 - Math.abs(i - 3) * 0.9;
    g.fillStyle = ['#7a2230', '#cfc3a8', '#2b3d6b'][i % 3];
    g.beginPath();
    g.ellipse(0, y + 3, wv, 3.6, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(2, 0, 8, 42);
  g.strokeStyle = 'rgba(8,6,6,.9)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(0, 21, 9.5, 22, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(30,22,16,.95)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, 42);
  g.quadraticCurveTo(4, 60, -2, 74);
  g.stroke();
  g.restore();
  g.restore();
  // Dec 14 (g10: "give contrast on that platform, they should be visible"): every floor you stand on gets a lit walking
  // surface and a bright front lip, and a dark seam under its edge, so the platforms read first against the quiet wall.
  g.save();
  for (const [n, pl] of [DECK_L, DECK_R, SILL_L, SILL_R, BEAM_L, BEAM_R, HEAD].entries()) {
    const a = P(pl.x, pl.y, -DZ);
    const b = P(pl.x + pl.w, pl.y, -DZ);
    const c = P(pl.x + pl.w, pl.y, DZ);
    const d = P(pl.x, pl.y, DZ);
    g.globalCompositeOperation = 'lighter';
    SURF_F[n] ??= vgrad(g, Math.min(c[1], d[1]), a[1], [[0, 'rgba(90,70,44,.10)'], [1, 'rgba(150,112,64,.26)']]);
    g.fillStyle = SURF_F[n];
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
  // Round nine: a grade over everything, the way Ken's Rise glows: cool night navy held in the top (Dec 14: was violet; no
  // purple but VI), warm amber lifted from the coals, gently, so both lights read as one night. Baked once as a strip.
  g.save();
  g.globalCompositeOperation = 'soft-light';
  g.drawImage(GRADE(), eye.l, eye.t, eye.w, eye.h);
  g.restore();
  g.drawImage(VIG(), eye.l, eye.t, eye.w, eye.h);
}
