// Area 19, Kalpe's Gorge Rig, rebuilt in 2.5D with the War Room's light (Dec 11, Adrian: "revamp the whole Kalpe battle arena", platforms,
// textures, background and light first; Lantern Row's decks as the reference for the 3D; the War Room's shaders and shadows).
// His calls: keep the fight and its layout, rebuild every texture, the background and the light, the War Room's light map, no intro yet.
// Mine, unseen: the look (his direction C's backlit gorge with A's weathered materials, B's lacquer and gold only on his bell frame), the
// gorge opening behind the rig onto the valley with the dawn low behind its far ranges, every piece, colour and number here.
// One camera over the arena's middle (depth.js numbers, VX 480), as on Ken's Rise and the Five Eaves. Fighters stand on z = 0; the floors'
// tops run DZ back and forth; their hangers, rails and the great line are on the back plane ZH. Physics untouched.
// Baked once (bakeRigArena): the sky, the far valley at half the bake's pixels, the gorge's walls, then the rig on its own layer lit by a
// light map multiplied over it and the lanterns' warmth added (masked to it), then the lanterns' paper and the mist under everything.
import { MAPS } from './sim.js';
import { DZ, DUCT_DZ, VY, pr, sOf } from './depth.js';

const RIG = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
const [SAG, CLIFF, PLANK, RISE, POST, BELL, MAST, BEAM] = MAPS[RIG].platforms;

const VX = 480;
const P = (x, y, z = 0) => pr(VX, x, y, z);
const yz = (y, z) => VY + (y - VY) * sOf(z);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mix = (a, b, u) => a + (b - a) * u;
const TAU = Math.PI * 2;

// The back plane: hangers, rails, the mast, the great line. Tower legs at ZB (back) and ZF (front).
export const ZH = DZ - 3;
const ZB = DZ - 5;
const ZF = -(DZ - 5);
// The sun, just under the valley's far rim behind the rig: everything is lit from behind and a little right.
export const SUN = { x: 700, y: 352 };
// The gorge's mist, which everything below the rig fades into.
const MIST = [156, 150, 178];
const FOOT = 600;

// The great line, from the top of his mast to the old pine on the far crest. Everything hung in the rig takes its rope from it.
export const LINE = { x0: MAST.x + MAST.w - 9, y0: 98, cx: 540, cy: 214, x1: 982, y1: 128 };
const quadAt = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * c + t * t * b;
export function lineY(x) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (quadAt(LINE.x0, LINE.cx, LINE.x1, m) < x) lo = m;
    else hi = m;
  }
  return quadAt(LINE.y0, LINE.cy, LINE.y1, lo);
}
export const MAST_TOP = { x: LINE.x0, y: LINE.y0 };

// Paper lanterns: [x, y of the body's middle, z, where the cord is tied (y)]. The stone lantern's window is the last.
export const LANTERNS = [
  { x: MAST.x + MAST.w - 18, y: MAST.y + 34, z: -DZ + 4, tie: MAST.y + 12 },
  { x: BELL.x + BELL.w - 24, y: BELL.y + 38, z: -DZ + 4, tie: BELL.y + 17 },
  { x: 672, y: 258, z: ZH, tie: null },
  { x: POST.x + 18, y: POST.y - 20, z: ZH, tie: POST.y - 34 },
];
export const STONE = { x: CLIFF.x + 70, y: CLIFF.y, z: DZ - 5 };
// Dark hollows in the gorge's walls, where his people watch from (rig.js `setRigWatch`).
export const HOLLOWS = [[42, 168], [48, 306], [112, 246], [928, 206], [926, 338], [880, 270]];

// ---------- Small painters ----------

function poly(g, pts, fill) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
function vgrad(g, y0, y1, stops) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(clamp01(u), c);
  return f;
}
function hgrad(g, x0, x1, stops) {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  for (const [u, c] of stops) f.addColorStop(clamp01(u), c);
  return f;
}
// A soft round light (or shade) squashed to an ellipse; the whole circle is filled, so no box shows.
function glow(g, rgb, x, y, rx, ry, a) {
  if (rx <= 0 || ry <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  f.addColorStop(0, `rgba(${rgb},${a})`);
  f.addColorStop(0.45, `rgba(${rgb},${a * 0.5})`);
  f.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = f;
  g.beginPath();
  g.arc(0, 0, rx, 0, TAU);
  g.fill();
  g.restore();
}
const rgb = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mixC = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
// How far into the mist a height is (0 up in the rig, 1 gone).
const misted = (y) => clamp01((y - 300) / 260) ** 1.3 * 0.92;
const fogged = (c, y) => mixC(c, MIST, misted(y));
// A smooth wander (sum of sines), made once per piece so a chained line never zigzags.
function wander(r, amp, periods = [140, 61, 27]) {
  const w = periods.map((p) => [TAU / (p * (0.8 + r() * 0.4)), r() * TAU, amp * (0.6 + r() * 0.4) * (p / periods[0]) ** 0.6]);
  return (x) => w.reduce((s, [k, ph, a]) => s + Math.sin(x * k + ph) * a, 0);
}

// The faces of a block the camera sees, from z0 (its front) to z1 (its back): sides (including tops), then the front cap. pts: outline at
// z = 0, world units. Each side: { q, n } with n the outward normal in x, y.
function block(pts, z0, z1) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  const sg = Math.sign(area) || 1;
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const n = [(sg * dy) / len, (-sg * dx) / len];
    if (n[0] * (VX - a[0]) + n[1] * (VY - a[1]) <= 0) continue;
    out.push({ q: [P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)], n, a, b });
  }
  return { sides: out, cap: pts.map(([x, y]) => P(x, y, z0)) };
}

// ---------- Rope ----------

// A twisted hemp rope through screen points a, c (control), b: its dark underside, the hemp, a lit top from the dawn behind, the lay.
function rope(g, a, c, b, w = 2.2, fade = 0) {
  const tone = mixC([168, 146, 110], MIST, fade);
  const dark = mixC([46, 34, 24], MIST, fade * 0.8);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const path = (dx, dy) => {
    g.beginPath();
    g.moveTo(a[0] + dx, a[1] + dy);
    g.quadraticCurveTo(c[0] + dx, c[1] + dy, b[0] + dx, b[1] + dy);
  };
  g.strokeStyle = rgba(dark, 0.85);
  g.lineWidth = w + 1.2;
  path(0, 0.4);
  g.stroke();
  g.strokeStyle = rgb(tone);
  g.lineWidth = w;
  path(0, 0);
  g.stroke();
  if (w >= 1.6) {
    g.strokeStyle = rgba(mixC([255, 222, 170], MIST, fade), 0.55);
    g.lineWidth = Math.max(0.6, w * 0.32);
    path(0, -w * 0.3);
    g.stroke();
  }
  if (w >= 2) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - a[0], c[1] - a[1]) * 0.25;
    g.strokeStyle = rgba(dark, 0.45);
    g.lineWidth = 0.7;
    g.beginPath();
    for (let s = 3; s < len - 2; s += 4.5) {
      const t = s / len;
      const x = quadAt(a[0], c[0], b[0], t);
      const y = quadAt(a[1], c[1], b[1], t);
      g.moveTo(x - w * 0.35, y - w * 0.42);
      g.lineTo(x + w * 0.35, y + w * 0.42);
    }
    g.stroke();
  }
  g.lineCap = 'butt';
}
const straight = (g, a, b, w, fade) => rope(g, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, w, fade);
// A hanger: hung from a at its top to b, the slightest belly.
const hanger = (g, a, b, w = 1.7) => rope(g, a, [(a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2], b, w, misted(b[1]) * 0.6);
// Rope wound round a timber where two meet: a few turns, lit on top, each its own tone.
function lash(g, x, y, w, turns = 3, ang = 0, fade = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  for (let i = 0; i < turns; i++) {
    const yy = (i - (turns - 1) / 2) * 2.4;
    g.fillStyle = rgb(mixC(i % 2 ? [150, 128, 94] : [178, 156, 118], MIST, fade));
    g.fillRect(-w / 2 - 1.2, yy - 1, w + 2.4, 2);
    g.fillStyle = rgba(mixC([60, 44, 30], MIST, fade), 0.6);
    g.fillRect(-w / 2 - 1.2, yy + 0.7, w + 2.4, 0.5);
  }
  g.restore();
}

// ---------- Timber ----------

// Weathered cedar: silver-brown on what faces up and back toward the dawn, darker and cooler on the fronts.
const CEDAR_TOP = [150, 124, 98];
const CEDAR_FRONT = [74, 60, 52];
const CEDAR_SIDE = [96, 74, 58];
const CEDAR_DARK = [36, 28, 26];

// A square timber standing from yt to yb on plane z, w wide and w deep, fading into the mist as it goes down.
function post(g, x, yt, yb, z, w = 10, tone = CEDAR_FRONT) {
  const { sides, cap } = block([[x - w / 2, yt], [x + w / 2, yt], [x + w / 2, yb], [x - w / 2, yb]], z - w / 2, z + w / 2);
  for (const f of sides) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    const warm = f.n[0] > 0;
    const c = warm ? [112, 86, 64] : CEDAR_SIDE;
    poly(g, f.q, vgrad(g, yz(yt, z), yz(yb, z) + 0.01, [[0, rgb(fogged(c, yt))], [1, rgb(fogged(c, yb))]]));
  }
  const [a, , b] = [cap[0], cap[1], cap[2]];
  g.fillStyle = vgrad(g, a[1], b[1], [[0, rgb(fogged(tone, yt))], [1, rgb(fogged(tone, yb))]]);
  g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  // A lit edge down the side toward the sun, and a long check in the grain.
  g.fillStyle = vgrad(g, a[1], b[1], [[0, rgba([236, 196, 150], 0.38)], [0.6, rgba([236, 196, 150], 0.1)], [1, rgba([236, 196, 150], 0)]]);
  g.fillRect(b[0] - 1.6, a[1], 1.2, b[1] - a[1]);
  g.fillStyle = rgba(CEDAR_DARK, 0.45);
  g.fillRect(a[0] + (b[0] - a[0]) * 0.38, a[1] + 6, 0.7, Math.min(70, (b[1] - a[1]) * 0.4));
}
// A horizontal timber on plane z from x0 to x1, h high, its top seen (lit from behind), its front darker.
function beam(g, x0, x1, y, h, z, d = 4, fade = misted(y)) {
  const { sides, cap } = block([[x0, y], [x1, y], [x1, y + h], [x0, y + h]], z - d, z + d);
  for (const f of sides) {
    if (f.n[1] < -0.5) poly(g, f.q, rgb(mixC(mixC(CEDAR_TOP, [196, 160, 120], 0.25), MIST, fade)));
    else if (Math.abs(f.n[0]) > 0.5) poly(g, f.q, rgb(mixC([120, 96, 74], MIST, fade)));
  }
  poly(g, cap, vgrad(g, cap[0][1], cap[2][1], [[0, rgb(mixC(CEDAR_SIDE, MIST, fade))], [1, rgb(mixC(CEDAR_DARK, MIST, fade))]]));
}
// A round pole from screen a to b (a brace): dark body, lit upper edge.
function pole(g, a, b, w, fade = 0) {
  g.lineCap = 'round';
  g.strokeStyle = rgb(mixC(CEDAR_DARK, MIST, fade));
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.strokeStyle = rgb(mixC([104, 82, 64], MIST, fade));
  g.lineWidth = w * 0.55;
  g.beginPath();
  g.moveTo(a[0], a[1] - w * 0.15);
  g.lineTo(b[0], b[1] - w * 0.15);
  g.stroke();
  g.strokeStyle = rgba(mixC([220, 186, 140], MIST, fade), 0.35);
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(a[0], a[1] - w * 0.36);
  g.lineTo(b[0], b[1] - w * 0.36);
  g.stroke();
  g.lineCap = 'butt';
}

// A deck's top seen from above: courses of boards along x, butt joints staggered, each board its own tone, the back courses catching the
// dawn behind, worn paler down the middle line, the front nosing the brightest line. x0..x1 at height y, z from -dz to dz.
function boards(g, r, x0, x1, y, dz = DZ, n = 5, base = CEDAR_TOP) {
  poly(g, [P(x0, y, dz), P(x1, y, dz), P(x1, y, -dz), P(x0, y, -dz)], rgb(CEDAR_DARK));
  const bw = (2 * dz) / n;
  for (let i = 0; i < n; i++) {
    const za = dz - i * bw - 0.3;
    const zb = za - bw + 0.75;
    const back = 1 - i / (n - 1);
    let xa = x0 - (i % 2 ? 0 : 8 + r() * 30);
    while (xa < x1) {
      const xb = Math.min(x1, xa + 34 + r() * 56);
      const a = Math.max(x0, xa);
      const v = (r() - 0.5) * 16;
      const c = mixC([base[0] + v, base[1] + v * 0.9, base[2] + v * 0.8], [212, 172, 126], back * 0.35);
      poly(g, [P(a + 0.35, y, za), P(xb - 0.35, y, za), P(xb - 0.35, y, zb), P(a + 0.35, y, zb)], rgb(c));
      // Grain: two long strokes along the board, and now and then a knot.
      g.strokeStyle = rgba([70, 52, 38], 0.3);
      g.lineWidth = 0.45;
      g.beginPath();
      for (let k = 0; k < 2; k++) {
        const zg = mix(zb, za, 0.25 + r() * 0.5);
        const [gx0, gy0] = P(a + 3 + r() * 8, y, zg);
        const [gx1, gy1] = P(xb - 3 - r() * 8, y, zg);
        g.moveTo(gx0, gy0);
        g.quadraticCurveTo((gx0 + gx1) / 2, gy0 + (r() - 0.5) * 0.8, gx1, gy1);
      }
      g.stroke();
      if (r() < 0.25) {
        const [kx, ky] = P(mix(a, xb, 0.2 + r() * 0.6), y, (za + zb) / 2);
        g.fillStyle = rgba([60, 44, 32], 0.55);
        g.beginPath();
        g.ellipse(kx, ky, 1.6, 0.6, 0, 0, TAU);
        g.fill();
      }
      // The board's back edge catches the light; its front a hairline of shadow.
      const [lx0, ly] = P(a + 0.35, y, za - 0.2);
      const [lx1] = P(xb - 0.35, y, za - 0.2);
      g.fillStyle = rgba([255, 226, 180], 0.18 + back * 0.22);
      g.fillRect(lx0, ly, lx1 - lx0, 0.6);
      xa = xb;
    }
  }
  // Worn down the middle line, where everyone stands.
  const [wa, wy0] = P(x0 + 8, y, 4.5);
  const [wb, wy1] = P(x1 - 8, y, -4.5);
  g.fillStyle = hgrad(g, wa, wb, [[0, 'rgba(255,232,196,0)'], [0.15, 'rgba(255,232,196,.08)'], [0.85, 'rgba(255,232,196,.08)'], [1, 'rgba(255,232,196,0)']]);
  g.fillRect(wa, wy0, wb - wa, wy1 - wy0);
}

// The beam under a deck's front: its face, a nosing along its crest (the floor's brightest line, dulling and brightening along it), checks
// in the grain, bolts by the posts; its end grain where an end faces the middle. h: its height.
function header(g, r, x0, x1, y, h, posts = [], lacquer = false) {
  const pts = [[x0, y], [x1, y], [x1, y + h], [x0, y + h]];
  const { sides, cap } = block(pts, -DZ, DZ);
  for (const f of sides) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    poly(g, f.q, rgb(lacquer ? [58, 40, 30] : [118, 94, 72]));
    // End grain: rings as soft darker arcs, a check.
    g.strokeStyle = rgba([60, 44, 32], 0.5);
    g.lineWidth = 0.5;
    const [fa, fb, fc, fd] = f.q;
    g.beginPath();
    for (let k = 1; k < 3; k++) {
      const u = k / 3;
      g.moveTo(mix(fa[0], fd[0], u), mix(fa[1], fd[1], u) + 1);
      g.lineTo(mix(fb[0], fc[0], u), mix(fb[1], fc[1], u) - 1);
    }
    g.stroke();
  }
  const [a, , b] = [cap[0], cap[1], cap[2]];
  const top = lacquer ? [44, 30, 24] : CEDAR_FRONT;
  g.fillStyle = vgrad(g, a[1], b[1], [[0, rgb(mixC(top, [150, 120, 96], 0.25))], [0.35, rgb(top)], [1, rgb(mixC(top, CEDAR_DARK, 0.7))]]);
  g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  if (lacquer) {
    // His bell frame: black lacquer, one gold band low on it, worn through at the corners.
    g.fillStyle = hgrad(g, a[0], b[0], [[0, 'rgba(176,138,64,.55)'], [0.08, 'rgba(214,170,82,.9)'], [0.5, 'rgba(232,192,104,.95)'], [0.92, 'rgba(214,170,82,.9)'], [1, 'rgba(176,138,64,.55)']]);
    g.fillRect(a[0] + 2, b[1] - 4.2, b[0] - a[0] - 4, 1.6);
  } else {
    const wv = wander(r, 0.5, [60, 23]);
    g.strokeStyle = rgba(CEDAR_DARK, 0.4);
    g.lineWidth = 0.6;
    g.beginPath();
    for (const fy of [0.45, 0.72]) {
      const yy = mix(a[1], b[1], fy);
      let x = a[0] + 4 + r() * 20;
      while (x < b[0] - 8) {
        const len = 18 + r() * 40;
        const xe = Math.min(b[0] - 4, x + len);
        g.moveTo(x, yy + wv(x));
        g.quadraticCurveTo((x + xe) / 2, yy + wv(x) + (r() - 0.5), xe, yy + wv(xe));
        x = xe + 6 + r() * 26;
      }
    }
    g.stroke();
  }
  // The nosing: brightest where the dawn behind reaches over, never one ruled bar.
  const wv2 = wander(r, 0.22, [90, 37]);
  for (let x = a[0] + 0.5; x < b[0] - 0.5; x += 3) {
    const k = 0.55 + 0.3 * Math.sin(x * 0.043 + 1.3) * Math.sin(x * 0.011);
    g.fillStyle = `rgba(255,232,190,${(lacquer ? 0.55 : 0.75) * k})`;
    g.fillRect(x, a[1] - 0.4 + wv2(x), 3.3, 1.2);
  }
  for (const px of posts) {
    const [bx] = P(px, y, -DZ);
    for (const by of [a[1] + h * 0.38, a[1] + h * 0.7]) {
      g.fillStyle = '#1c1a1c';
      g.beginPath();
      g.arc(bx, by, 1.3, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(220,200,170,.5)';
      g.fillRect(bx - 0.6, by - 1.2, 1.2, 0.5);
    }
  }
}

// ---------- The towers ----------

// The bays of a tower's bracing, each its own height, down into the mist.
const BAYS = [[14, 74, 62, 88, 70, 84, 66, 90], [14, 68, 86, 64, 80, 92, 70]];
function tower(g, r, pl, bays) {
  const xs = [pl.x + 7, pl.x + pl.w - 7];
  const ys = [];
  let y = pl.y + bays[0];
  for (let i = 1; y < FOOT; i++) {
    ys.push(y);
    y += bays[i % bays.length] ?? 80;
  }
  ys.push(FOOT);
  const at = (x, yy, z) => P(x, yy, z);
  // Back plane: legs, ledgers, crossed braces in each bay, lashed.
  for (const x of xs) post(g, x, pl.y + 6, FOOT, ZB, 10);
  for (let i = 0; i < ys.length - 1; i++) {
    const [y0, y1] = [ys[i], ys[i + 1]];
    const f = misted((y0 + y1) / 2);
    pole(g, at(xs[0] + 4, y0 + 4, ZB), at(xs[1] - 4, y1 - 2, ZB), 3.6, f);
    pole(g, at(xs[1] - 4, y0 + 4, ZB), at(xs[0] + 4, y1 - 2, ZB), 3.6, f);
    if (i) beam(g, xs[0] - 2, xs[1] + 2, y0 - 3, 6, ZB, 2.6);
    const [mx, my] = at((xs[0] + xs[1]) / 2, (y0 + y1) / 2 + 1, ZB);
    lash(g, mx, my, 4, 3, 0.7, f);
  }
  for (let i = 1; i < ys.length - 1; i++) for (const x of xs) lash(g, ...at(x, ys[i], ZB), 11, 3, 0, misted(ys[i]));
  // The side facing the middle: one long brace a bay, lashed at both ends.
  const sx = xs[1] + 5;
  for (let i = 0; i < ys.length - 1; i++) {
    const [y0, y1] = [ys[i], ys[i + 1]];
    const f = misted((y0 + y1) / 2);
    const a = at(sx, y0 + 6, i % 2 ? ZF + 3 : ZB - 3);
    const b = at(sx, y1 - 4, i % 2 ? ZB - 3 : ZF + 3);
    pole(g, a, b, 3.2, f);
  }
  // Front plane: legs, a few ledgers, knee braces up under the deck.
  for (const x of xs) post(g, x, pl.y + 6, FOOT, ZF, 11);
  for (let i = 2; i < ys.length - 1; i += 2) beam(g, xs[0] - 2, xs[1] + 2, ys[i] - 3, 6, ZF, 2.6);
  for (let i = 2; i < ys.length - 1; i += 2) for (const x of xs) lash(g, ...at(x, ys[i], ZF), 12, 3, 0, misted(ys[i]));
  const kneeY = pl.y + 40;
  pole(g, at(xs[0] + 5, kneeY, ZF), at(xs[0] + 22, pl.y + 13, ZF), 3.4);
  pole(g, at(xs[1] - 5, kneeY, ZF), at(xs[1] - 22, pl.y + 13, ZF), 3.4);
  for (const x of xs) lash(g, ...at(x, kneeY, ZF), 12, 2);
  return xs;
}

// A deck's back rail: posts at the back edge, two timber rails, the rope lashing at each post. Behind whoever stands there.
function backRail(g, x0, x1, y, posts) {
  for (const px of posts) post(g, px, y - 33, y, ZH + 0.5, 6, [96, 78, 62]);
  beam(g, x0, x1, y - 34, 4.2, ZH, 2);
  beam(g, x0, x1, y - 18, 3.2, ZH, 1.6);
  for (const px of posts) {
    lash(g, ...P(px, y - 32, ZH - 3), 7, 2);
    lash(g, ...P(px, y - 16.5, ZH - 3), 7, 2);
  }
}

// ---------- A walkway hung from the line: slats across two stringers, a hand rope at the back ----------

function walkway(g, r, pl, postsAt) {
  const { x, y, w } = pl;
  const x0 = x - 2;
  const x1 = x + w + 2;
  // The front stringer under the slat ends, with its end turned toward the middle.
  const { sides, cap } = block([[x0 - 2, y + 3], [x1 + 2, y + 3], [x1 + 2, y + 10], [x0 - 2, y + 10]], -DZ + 2, -DZ + 7);
  for (const f of sides) if (Math.abs(f.n[0]) > 0.5) poly(g, f.q, rgb([104, 82, 64]));
  poly(g, cap, vgrad(g, cap[0][1], cap[2][1], [[0, rgb([92, 74, 60])], [1, rgb(CEDAR_DARK)]]));
  // The slats, across from back to front, each its own width, tone and set; under them the bearers' shade, so a gap reads as a dark seam,
  // never sky.
  const under = [P(x0, y, DZ - 1), P(x1, y, DZ - 1), P(x1, y + 2.5, -DZ + 1), P(x0, y + 2.5, -DZ + 1)];
  poly(g, under, rgb([46, 36, 32]));
  let sx = x0;
  const slats = [];
  while (sx < x1 - 2) {
    const sw = Math.min(x1 - sx, 8.5 + r() * 3);
    slats.push([sx, sw, (r() - 0.5) * 1.6]);
    sx += sw + 0.5 + r() * 0.5;
  }
  for (const [sx0, sw, dz] of slats) {
    const zb = DZ - 0.5 + dz * 0.4;
    const zf = -DZ + 0.8 + dz;
    const v = (r() - 0.5) * 22;
    const c = [CEDAR_TOP[0] + v, CEDAR_TOP[1] + v * 0.9, CEDAR_TOP[2] + v * 0.8];
    const q = [P(sx0, y, zb), P(sx0 + sw, y, zb), P(sx0 + sw, y, zf), P(sx0, y, zf)];
    poly(g, q, vgrad(g, q[0][1], q[2][1], [[0, rgb(mixC(c, [214, 176, 132], 0.45))], [1, rgb(mixC(c, CEDAR_FRONT, 0.25))]]));
    // Its end toward us: the slat's thickness.
    const [ea, ey] = P(sx0, y, zf);
    const [eb] = P(sx0 + sw, y, zf);
    g.fillStyle = rgb(mixC(c, CEDAR_DARK, 0.55));
    g.fillRect(ea, ey, eb - ea, 2.4);
    g.fillStyle = 'rgba(255,230,190,.28)';
    g.fillRect(ea + 0.3, ey - 0.2, eb - ea - 0.6, 0.6);
    // One line of grain down its length.
    g.strokeStyle = rgba([80, 60, 44], 0.35);
    g.lineWidth = 0.45;
    g.beginPath();
    const gxz = sx0 + sw * (0.3 + r() * 0.4);
    g.moveTo(...P(gxz, y, zb - 2));
    g.lineTo(...P(gxz + (r() - 0.5) * 1.5, y, zf + 2));
    g.stroke();
  }
  // Rope lashed round the stringer at every few slats.
  for (let i = 2 + Math.floor(r() * 3); i < slats.length - 1; i += 5 + Math.floor(r() * 4)) {
    const [lx, ly] = P(slats[i][0] + slats[i][1] / 2, y + 6.5, -DZ + 2);
    lash(g, lx, ly, 2.2, 2, Math.PI / 2);
  }
  // The back rail: posts, a hand rope and a lower rope, laced down to the slats.
  for (const px of postsAt) post(g, px, y - 34, y + 2, ZH + 1, 6, [96, 78, 62]);
  for (const [ry, wd] of [[y - 32, 2.4], [y - 17, 1.8]]) {
    for (let i = 0; i < postsAt.length - 1; i++) {
      const a = P(postsAt[i], ry, ZH);
      const b = P(postsAt[i + 1], ry, ZH);
      const sag = Math.min(4, (postsAt[i + 1] - postsAt[i]) * 0.025);
      rope(g, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2], b, wd);
    }
  }
  g.strokeStyle = 'rgba(150,128,96,.7)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 0; i < postsAt.length - 1; i++) {
    const [p0, p1] = [postsAt[i], postsAt[i + 1]];
    const n = Math.max(1, Math.round((p1 - p0) / 15));
    for (let k = 1; k < n; k++) {
      const lx = mix(p0, p1, k / n);
      const sag = Math.min(4, (p1 - p0) * 0.025) * 2 * Math.sin((Math.PI * k) / n) * 0.5;
      const [ax, ay] = P(lx, y - 32 + sag, ZH);
      const [bx, by] = P(lx + (k % 2 ? 5 : -5), y, ZH + 1);
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
    }
  }
  g.stroke();
  for (const px of postsAt) {
    lash(g, ...P(px, y - 32, ZH - 2.5), 7, 2);
    lash(g, ...P(px, y - 17, ZH - 2.5), 7, 2);
  }
  // At each end, a stay from the post's head down to the front stringer's end: the bridle that carries the front.
  const ends = [[postsAt[0], x0 - 1], [postsAt.at(-1), x1 + 1]];
  for (const [px, ex] of ends) {
    straight(g, P(px, y - 33, ZH), P(ex, y + 5, -DZ + 4), 1.3);
    lash(g, ...P(ex, y + 6, -DZ + 4), 4, 2, Math.PI / 2);
  }
}

// ---------- The bell frame: his. Black lacquer with one gold band, his mark, the bell's iron under it ----------

function bellFrame(g, r, pl) {
  const { x, y, w } = pl;
  boards(g, r, x - 3, x + w + 3, y, DZ, 5, [128, 104, 84]);
  header(g, r, x - 3, x + w + 3, y, 17, [x + 10, x + w - 10], true);
  // His mark on the front, in gold: a four-point star in a ring.
  const [mx, my] = P(x + w / 2, y + 7.5, -DZ);
  g.strokeStyle = 'rgba(222,180,92,.85)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.arc(mx, my, 4.6, 0, TAU);
  g.stroke();
  g.fillStyle = 'rgba(236,196,108,.95)';
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const b = (i * Math.PI) / 2 - Math.PI / 2;
    g.lineTo(mx + Math.cos(b) * 3.6, my + Math.sin(b) * 3.6);
    g.lineTo(mx + Math.cos(b + Math.PI / 4) * 1, my + Math.sin(b + Math.PI / 4) * 1);
  }
  g.fill();
  // The bell's iron strap under the middle, and the eyes on its back corners the hangers tie to.
  const [hx, hy] = P(x + w / 2, y + 17, 0);
  g.fillStyle = '#26262a';
  g.fillRect(hx - 6, hy - 1, 12, 4);
  g.fillStyle = 'rgba(210,190,160,.4)';
  g.fillRect(hx - 6, hy - 1, 12, 0.7);
  for (const ex of [x + 6, x + w - 6]) {
    const [ix, iy] = P(ex, y - 1, ZH);
    g.strokeStyle = '#2c2c30';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(ix, iy - 2.4, 2.2, 0, TAU);
    g.stroke();
  }
}

// ---------- The balance log ----------

function balanceLog(g, r, pl) {
  const { x, y, w } = pl;
  const R = 7;
  const x0 = x - 2;
  const x1 = x + w + 2;
  const [bx0, by0] = P(x0, y, DUCT_DZ);
  const [bx1] = P(x1, y, DUCT_DZ);
  const [fx0, fy] = P(x0, y, -DUCT_DZ);
  const [fx1] = P(x1, y, -DUCT_DZ);
  const bot = yz(y + R * 1.7, -DUCT_DZ);
  // The body: round, the dawn on its top from behind, dark under, a log's ends rounded off.
  const body = () => {
    g.beginPath();
    g.moveTo(bx0 + 3, by0);
    g.lineTo(bx1 - 3, by0);
    g.quadraticCurveTo(fx1 + 2, fy, fx1 - 1, bot - 2);
    g.quadraticCurveTo(fx1 - 3, bot + 0.5, fx1 - 6, bot);
    g.lineTo(fx0 + 6, bot);
    g.quadraticCurveTo(fx0 + 3, bot + 0.5, fx0 + 1, bot - 2);
    g.quadraticCurveTo(fx0 - 2, fy, bx0 + 3, by0);
    g.closePath();
  };
  body();
  g.fillStyle = vgrad(g, by0, bot, [[0, rgb([196, 166, 128])], [0.3, rgb([132, 104, 80])], [0.62, rgb([78, 60, 48])], [1, rgb([30, 24, 22])]]);
  g.fill();
  g.save();
  body();
  g.clip();
  // Bark: long wandering fissures along it, a few knots.
  g.strokeStyle = 'rgba(34,24,18,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const yy = mix(fy, bot, 0.2 + i * 0.13);
    let xx = fx0 + r() * 20;
    while (xx < fx1 - 6) {
      const len = 10 + r() * 26;
      g.moveTo(xx, yy + (r() - 0.5));
      g.quadraticCurveTo(xx + len / 2, yy + (r() - 0.5) * 1.6, Math.min(fx1, xx + len), yy + (r() - 0.5));
      xx += len + 4 + r() * 10;
    }
  }
  g.stroke();
  for (const kx of [x + w * 0.3, x + w * 0.72]) {
    g.fillStyle = 'rgba(40,28,20,.7)';
    g.beginPath();
    g.ellipse(kx, mix(fy, bot, 0.45), 2.2, 1.4, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(220,190,150,.35)';
    g.fillRect(kx - 1.6, mix(fy, bot, 0.45) - 1.6, 3.2, 0.6);
  }
  g.restore();
  // The crest, where the feet go: the brightest line, broken.
  for (let xx = bx0 + 4; xx < bx1 - 4; xx += 3) {
    const k = 0.6 + 0.35 * Math.sin(xx * 0.07) * Math.sin(xx * 0.019 + 1);
    g.fillStyle = `rgba(255,234,196,${0.7 * k})`;
    g.fillRect(xx, by0 + 1.2, 3.2, 1);
  }
  // Rope wound round it in three places, and the iron rings the hangers tie to.
  for (const lx of [x + 16, x + w * 0.52, x + w - 18]) {
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? '#9a8462' : '#b8a07a';
      g.fillRect(lx + k * 2.2 - 4, by0 + 0.5, 2, bot - by0 - 1);
      g.fillStyle = 'rgba(50,36,26,.5)';
      g.fillRect(lx + k * 2.2 - 2.3, by0 + 0.5, 0.4, bot - by0 - 1);
    }
  }
  for (const ex of [x + 6, x + w - 6]) {
    const [ix, iy] = P(ex, y - 1, 0);
    g.strokeStyle = '#2c2c30';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(ix, iy - 2.2, 2, 0, TAU);
    g.stroke();
  }
}

// ---------- The far ledge: a shelf of the gorge's own rock, growing out of the right wall ----------

function ledge(g, r, pl) {
  const { x, y, w } = pl;
  // Its section at z = 0: the top to the wall, a rounded shoulder at the front left, the underside curving back up into the wall.
  const under = [[x - 3, y + 5], [x - 2, y + 14], [x + 4, y + 26], [x + 14, y + 38], [x + 30, y + 48], [x + 50, y + 58], [x + 74, y + 72], [x + 96, y + 92], [x + 118, y + 118], [x + 136, y + 150]];
  const pts = [[x + 2, y], [x + w + 46, y - 2], [x + w + 46, y + 150], ...under.slice().reverse(), [x - 2, y + 1.5]];
  const { sides } = block(pts, -DZ, DZ);
  const wv = wander(r, 3, [44, 17]);
  // The end facing the middle: the front's rock carried round the corner, cooler.
  for (const f of sides) {
    if (f.n[1] < -0.5 || f.n[0] > -0.3) continue;
    poly(g, f.q, vgrad(g, y, y + 140, [[0, rgb([88, 82, 92])], [0.3, rgb([66, 64, 78])], [0.65, rgb([48, 48, 64])], [1, rgb([38, 40, 54])]]));
  }
  // The front face: rock in big planes, lit faintly from the left by the sky, the dawn's rim on the shoulder, darker into the underside.
  const front = under.map(([ux, uy]) => P(ux, uy, -DZ));
  const face = [P(x - 2, y + 1.5, -DZ), P(x + w + 46, y - 2, -DZ), P(x + w + 46, y + 150, -DZ), ...front.slice().reverse()];
  poly(g, face, vgrad(g, y, y + 140, [[0, rgb([112, 104, 108])], [0.3, rgb([84, 80, 92])], [0.65, rgb([58, 58, 74])], [1, rgb([44, 46, 60])]]));
  g.save();
  poly(g, face, 'rgba(0,0,0,0)');
  g.clip();
  // Facets: a few big planes, each a little lighter or darker, edges wandering.
  for (const [cx, cy, s, tone] of [[x + 10, y + 22, 22, 'rgba(150,140,150,.16)'], [x + 40, y + 34, 26, 'rgba(20,22,34,.22)'], [x + 70, y + 52, 30, 'rgba(140,130,146,.1)'], [x + 24, y + 42, 14, 'rgba(18,20,30,.28)'], [x + 100, y + 80, 34, 'rgba(18,20,30,.22)']]) {
    const k = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + r() * 0.5;
      k.push(P(cx + Math.cos(a) * s * (0.7 + r() * 0.5), cy + Math.sin(a) * s * 0.55 * (0.7 + r() * 0.5), -DZ));
    }
    poly(g, k, tone);
  }
  // A crack or two following the planes, not ruled.
  g.strokeStyle = 'rgba(14,14,22,.6)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const [cx, cy] of [[x + 30, y + 14], [x + 66, y + 22]]) {
    let [px, py] = [cx, cy];
    g.moveTo(...P(px, py, -DZ));
    for (let k = 0; k < 4; k++) {
      px += 2 + r() * 6;
      py += 5 + r() * 6;
      g.lineTo(...P(px, py, -DZ));
    }
  }
  g.stroke();
  g.restore();
  // The top: the same stone, lit from behind, moss and lichen in soft patches at the back, worn down the middle.
  const back = [];
  const fr = [];
  for (let k = 0; k <= 12; k++) {
    const xx = mix(x - 2, x + w + 46, k / 12);
    back.push(P(xx, y + (k === 0 ? 1 : 0), DZ));
    fr.push(P(xx, y + (k === 0 ? 1.5 : 0) + Math.max(-0.5, Math.min(1, wv(xx) * 0.3)), -DZ));
  }
  const topPoly = [...back, ...fr.slice().reverse()];
  poly(g, topPoly, vgrad(g, back[0][1], fr[0][1], [[0, rgb([176, 158, 140])], [0.5, rgb([128, 118, 112])], [1, rgb([104, 98, 100])]]));
  g.save();
  poly(g, topPoly, 'rgba(0,0,0,0)');
  g.clip();
  // Moss along the back, where nobody walks: one soft band that swells and thins, never spots.
  const mw = wander(r, 3, [70, 29]);
  const mossB = [];
  const mossF = [];
  for (let k = 0; k <= 16; k++) {
    const xx = mix(x - 2, x + w + 46, k / 16);
    mossB.push(P(xx, y, DZ));
    mossF.push(P(xx, y, DZ - 5 - Math.max(0, mw(xx) + 2)));
  }
  poly(g, [...mossB, ...mossF.slice().reverse()], vgrad(g, mossB[0][1], mossF[0][1] + 3, [[0, 'rgba(96,108,70,.75)'], [1, 'rgba(96,108,70,0)']]));
  g.restore();
  // The shoulder along the front edge: the top's stone rounding over, its crest the floor's brightest line, its shade under it, moss
  // cushions hanging over in a few places.
  // One band along the whole edge (never per-column strips, which stair-step), its depth swelling and thinning.
  const crest = [];
  const foot = [];
  for (let xx = x - 1; xx <= x + w + 46; xx += 3) {
    const [sx, sy] = P(xx, y + Math.max(-0.5, Math.min(1, wv(xx) * 0.3)), -DZ);
    crest.push([sx, sy]);
    foot.push([sx, sy + 5 + Math.sin(xx * 0.09) * 1.8 + Math.sin(xx * 0.031 + 2) * 1.6]);
  }
  const cy = crest[0][1];
  poly(g, [...crest, ...foot.slice().reverse()], vgrad(g, cy - 1, cy + 8, [[0, rgb([168, 156, 146])], [0.3, rgb([122, 114, 116])], [0.75, rgb([84, 80, 92])], [1, 'rgba(84,80,92,0)']]));
  g.strokeStyle = 'rgba(255,236,204,.55)';
  g.lineWidth = 0.9;
  g.lineJoin = 'round';
  g.beginPath();
  crest.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.stroke();
}

// Where the ledge goes into the wall: the wall's own rock swells out over its root (a buttress with the wall's rim), so the shelf grows out of
// it instead of stopping on a line. Drawn over the lit rig, in the wall's tones.
function ledgeRoot(g, r) {
  const { x, y, w } = CLIFF;
  const T = WALL_TONE[3];
  const wv = wander(r, 2.5, [40, 17]);
  // Down the near wall's own edge from above the ledge, bulging out over its last few units, then back in under it.
  const pts = [[964, y - 90]];
  for (let yy = y - 80; yy <= y + 180; yy += 6) {
    const bulge = Math.exp(-(((yy - (y + 6)) / 34) ** 2)) * 12;
    pts.push([957 - bulge + wv(yy), yy]);
  }
  // Only as far in as the ledge reaches (its back end, x 996): past that the wall's own buttresses show, which a wider cover hid in a box.
  pts.push([1014, y + 180], [1006, y + 90], [1012, y + 10], [990, y - 40], [968, y - 80]);
  poly(g, pts, vgrad(g, -200, 560, [[0, rgb(T.top)], [0.55, rgb(mixC(T.top, T.low, 0.6))], [0.85, rgb(mixC(T.low, MIST, 0.5))], [1, rgb(MIST)]]));
  // Its edge catches the sky as the wall's rim does; its foot sinks into the ledge's top in a soft shade.
  g.strokeStyle = 'rgba(196,160,170,.28)';
  g.lineWidth = 1.4;
  g.beginPath();
  pts.slice(1, -5).forEach(([px, py], i) => (i ? g.lineTo(px + 0.8, py) : g.moveTo(px + 0.8, py)));
  g.stroke();
  void w;
  const [sx, sy] = P(x + w - 8, y, 4);
  glow(g, '10,10,22', sx, sy, 14, 5, 0.5);
}

// The stone lantern at the back of the ledge, dressed stone lit from behind, its window lit (the window's glow comes after the light map).
function stoneLantern(g, x, foot, z) {
  const s = sOf(z);
  const [cx, cy] = P(x, foot, z);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  const stone = (pts, light = 0.3) => {
    poly(g, pts, hgrad(g, -14, 14, [[0, '#30323e'], [0.55, '#5a5a62'], [1, '#6e6866']]));
    g.fillStyle = `rgba(255,224,180,${light})`;
    g.fillRect(pts[0][0] + 0.5, pts[0][1], pts[1][0] - pts[0][0] - 1, 0.8);
  };
  // Contact shade on the ledge.
  g.fillStyle = 'rgba(20,20,30,.45)';
  g.beginPath();
  g.ellipse(0, 0.5, 13, 2.4, 0, 0, TAU);
  g.fill();
  stone([[-10, -6], [10, -6], [11, 0], [-11, 0]]);
  stone([[-3.5, -22], [3.5, -22], [4, -6], [-4, -6]], 0.15);
  stone([[-9, -26], [9, -26], [9, -22], [-9, -22]]);
  stone([[-6.5, -38], [6.5, -38], [6.5, -26], [-6.5, -26]], 0.2);
  g.fillStyle = '#1a1410';
  g.fillRect(-3.6, -35, 7.2, 7);
  poly(g, [[-15, -38], [-6, -42], [0, -47], [6, -42], [15, -38], [12, -36.5], [-12, -36.5]], hgrad(g, -15, 15, [[0, '#2e303c'], [0.6, '#5c5a62'], [1, '#76706c']]));
  g.fillStyle = 'rgba(255,224,180,.45)';
  g.fillRect(-12, -38.6, 24, 0.8);
  g.fillStyle = '#4a4a52';
  g.beginPath();
  g.arc(0, -49, 2.6, 0, TAU);
  g.fill();
  g.restore();
}

// A paper lantern, lit from inside: drawn after the light map so it glows (the light map's warmth is its light on everything round it).
function paperLantern(g, l) {
  const s = sOf(l.z);
  const [cx, cy] = P(l.x, l.y, l.z);
  if (l.tie != null) {
    const [tx, ty] = P(l.x, l.tie, l.z);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(cx, cy - 8 * s);
    g.stroke();
  } else {
    const [tx, ty] = P(l.x, lineY(l.x), ZH);
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(tx, ty + 1);
    g.lineTo(cx, cy - 8 * s);
    g.stroke();
  }
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.fillStyle = '#1c1816';
  g.fillRect(-3.4, -9, 6.8, 2.2);
  g.fillRect(-3.4, 6.8, 6.8, 2.2);
  const body = g.createRadialGradient(-0.5, -0.5, 0.5, 0, 0, 7.5);
  body.addColorStop(0, '#fff3cc');
  body.addColorStop(0.5, '#ffd08a');
  body.addColorStop(1, '#d9873e');
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(0, 0, 5.4, 7, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(150,80,30,.45)';
  g.lineWidth = 0.5;
  for (const yy of [-4.6, -1.6, 1.6, 4.6]) {
    const half = 5.4 * Math.sqrt(1 - (yy / 7) ** 2);
    g.beginPath();
    g.moveTo(-half, yy);
    g.quadraticCurveTo(0, yy + 0.7, half, yy);
    g.stroke();
  }
  g.fillStyle = '#8a2a20';
  g.fillRect(-0.5, 9, 1, 4);
  g.restore();
}

// ---------- The sky ----------

// Night with the dawn coming up behind the valley: navy overhead, an orange band low between the gorge's walls (Adrian, Nov 14: still
// night at 5:30, no sun showing). duel.js maps its own sky through these too, so its cliff top matches.
export const SKY_STOPS = [[-320, '#040817'], [-140, '#08112c'], [20, '#121d3e'], [150, '#272a4c'], [235, '#523852'], [300, '#9a5540'], [352, '#d98a4e'], [400, '#eaa866']];
let skyFill = null;
export const setRigArenaSky = (f) => (skyFill = f);

function paintSky(g, r, left, top, wide, tall) {
  g.fillStyle = skyFill ? skyFill(g) : vgrad(g, -320, 400, SKY_STOPS.map(([y, c]) => [(y + 320) / 720, c]));
  g.fillRect(left, top, wide, tall);
  glow(g, '255,140,76', SUN.x, SUN.y, 860, 360, 0.34);
  glow(g, '255,180,110', SUN.x, SUN.y + 6, 420, 150, 0.42);
  glow(g, '255,214,152', SUN.x, SUN.y + 14, 170, 52, 0.5);
  paintSkyLife(g, r, left, top, wide);
}
// The stars and the long thin clouds (duel.js's cliff top has the same ones over its own fill).
function paintSkyLife(g, r, left, top, wide) {
  // Stars, high, thinning toward the glow.
  for (let i = 0; i < wide / 8; i++) {
    const x = left + r() * wide;
    const y = top + r() * Math.max(10, 240 - top);
    const away = clamp01(Math.hypot(x - SUN.x, (y - SUN.y) * 1.5) / 560 - 0.35);
    const a = (0.18 + r() * 0.62) * clamp01((230 - y) / 300) * away;
    if (a < 0.03) continue;
    const big = r() < 0.1;
    g.fillStyle = `rgba(232,236,248,${a.toFixed(3)})`;
    g.fillRect(x, y, big ? 1.8 : 1.1, big ? 1.8 : 1.1);
  }
  // A few long thin clouds, one body each, their undersides lit from the dawn below, the ends feathered.
  for (let i = 0; i < Math.max(4, wide / 260); i++) {
    const cx = left + r() * wide;
    const cy = -40 + r() * 250;
    const len = 160 + r() * 340;
    const th = 4 + r() * 8;
    const warm = clamp01(1 - Math.abs(cx - SUN.x) / 900) * clamp01((cy + 80) / 320);
    const top = wander(r, th * 0.5, [90, 37, 15]);
    const shape = (k) => {
      g.beginPath();
      g.moveTo(cx - len / 2, cy);
      for (let x = cx - len / 2; x <= cx + len / 2; x += 6) {
        const u = (x - (cx - len / 2)) / len;
        g.lineTo(x, cy - th * Math.sin(Math.PI * u) ** 0.7 * k - Math.max(0, top(x)) * Math.sin(Math.PI * u) * k);
      }
      for (let x = cx + len / 2; x >= cx - len / 2; x -= 10) {
        const u = (x - (cx - len / 2)) / len;
        g.lineTo(x, cy + th * 0.3 * Math.sin(Math.PI * u));
      }
      g.closePath();
    };
    const fe = (c, a) => hgrad(g, cx - len / 2, cx + len / 2, [[0, `rgba(${c},0)`], [0.22, `rgba(${c},${a})`], [0.78, `rgba(${c},${a})`], [1, `rgba(${c},0)`]]);
    shape(1);
    g.fillStyle = fe('40,38,72', 0.5);
    g.fill();
    shape(0.38);
    g.fillStyle = fe('255,150,100', (0.12 + warm * 0.5).toFixed(3));
    g.fill();
  }
}

export { paintSkyLife, poly, vgrad, hgrad, glow, wander, ridge, mistBank, conifer, rgb, mixC };

// ---------- The far valley (painted at half the bake's pixels, then softened) ----------

function ridge(g, r, left, wide, base, amp, fill, rimA) {
  const n = wander(r, 1, [380, 170, 72, 31]);
  const pts = [];
  for (let x = left - 40; x <= left + wide + 40; x += 6) pts.push([x, base - amp * (0.5 + 0.42 * n(x))]);
  g.beginPath();
  g.moveTo(left - 40, 600);
  for (const [x, y] of pts) g.lineTo(x, y);
  g.lineTo(left + wide + 40, 600);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  // The dawn's rim on its crest, strongest over the glow.
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const a = rimA * Math.exp(-Math.abs(x - SUN.x) / 340);
    if (a < 0.02) continue;
    g.strokeStyle = `rgba(255,190,130,${a.toFixed(3)})`;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x, y + 0.4);
    g.lineTo(pts[i + 1][0], pts[i + 1][1] + 0.4);
    g.stroke();
  }
  return pts;
}
function mistBank(g, left, wide, y, h, rgbS, a) {
  g.fillStyle = vgrad(g, y - h, y + h, [[0, `rgba(${rgbS},0)`], [0.5, `rgba(${rgbS},${a})`], [1, `rgba(${rgbS},0)`]]);
  g.fillRect(left, y - h, wide, h * 2);
}
// A conifer in silhouette: tiers of ragged boughs, each its own width.
function conifer(g, r, x, y, h, color) {
  g.fillStyle = color;
  const tiers = 3 + Math.floor(r() * 3);
  g.beginPath();
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const yb = y - h * t0 * 0.9;
    const w = h * 0.34 * (1 - t0 * 0.75) * (0.85 + r() * 0.3);
    g.moveTo(x - w, yb);
    g.lineTo(x - w * 0.15, yb - h * 0.34);
    g.lineTo(x, yb - h * (0.42 + r() * 0.06));
    g.lineTo(x + w * 0.15, yb - h * 0.34);
    g.lineTo(x + w, yb);
    g.closePath();
  }
  g.fill();
  g.fillRect(x - h * 0.03, y - h * 0.1, h * 0.06, h * 0.12);
}
// Five roofs far down in the valley mist: Mae's pagoda, seen from his rig, and a lamp in it.
function farPagoda(g, x, base) {
  g.fillStyle = 'rgba(70,52,74,.85)';
  g.fillRect(x - 5, base - 50, 10, 50);
  for (let i = 0; i < 5; i++) {
    const w = 19 - i * 2.8;
    const y = base - 9 - i * 10;
    g.beginPath();
    g.moveTo(x - w - 3, y - 1);
    g.quadraticCurveTo(x - w * 0.5, y - 2.4, x, y - 7);
    g.quadraticCurveTo(x + w * 0.5, y - 2.4, x + w + 3, y - 1);
    g.lineTo(x + w * 0.7, y + 1.2);
    g.lineTo(x - w * 0.7, y + 1.2);
    g.closePath();
    g.fill();
  }
  g.fillRect(x - 0.6, base - 64, 1.2, 10);
  g.fillStyle = 'rgba(255,214,140,.85)';
  g.fillRect(x - 0.8, base - 25, 1.6, 2);
}
function paintFar(g, r, left, wide) {
  ridge(g, r, left, wide, 352, 46, vgrad(g, 300, 360, [[0, 'rgb(150,100,106)'], [1, 'rgb(214,148,118)']]), 0.7);
  mistBank(g, left, wide, 352, 14, '236,168,128', 0.45);
  ridge(g, r, left, wide, 374, 34, vgrad(g, 330, 380, [[0, 'rgb(108,76,96)'], [1, 'rgb(178,122,112)']]), 0.45);
  farPagoda(g, 304, 378);
  g.fillStyle = 'rgba(80,60,84,.7)';
  for (const [x, w] of [[262, 16], [282, 12], [334, 18], [356, 12], [380, 20]]) {
    g.beginPath();
    g.moveTo(x - w / 2 - 3, 378);
    g.quadraticCurveTo(x, 371, x + w / 2 + 3, 378);
    g.lineTo(x + w / 2, 383);
    g.lineTo(x - w / 2, 383);
    g.closePath();
    g.fill();
  }
  mistBank(g, left, wide, 372, 12, '220,150,122', 0.5);
  const c = ridge(g, r, left, wide, 398, 28, vgrad(g, 360, 410, [[0, 'rgb(62,52,78)'], [1, 'rgb(122,94,106)']]), 0.25);
  // Pines along the near ridge, black against the glow, every one its own.
  for (let i = 0; i < c.length; i += 1 + Math.floor(r() * 3)) {
    const [x, y] = c[i];
    if (r() < 0.35) continue;
    conifer(g, r, x, y + 2, 5 + r() * 6, 'rgba(50,42,66,.9)');
  }
  // The valley's mist sea, glowing where the dawn is under it.
  g.fillStyle = vgrad(g, 392, 480, [[0, 'rgba(214,156,132,0)'], [0.4, 'rgba(206,150,134,.6)'], [1, 'rgba(170,146,164,.95)']]);
  g.fillRect(left, 392, wide, 220);
  glow(g, '255,190,140', SUN.x, 404, 420, 40, 0.35);
}

// ---------- The gorge's walls ----------

// One rock wall seen end on: `pts` from the outer top round its crest to its inner edge and down. d: 0 the nearest. side -1 left, 1 right.
const WALLS = {
  [-1]: [
    [[-60, 222], [150, 226], [200, 250], [226, 282], [218, 326], [242, 372], [236, 420], [250, 600]],
    [[-60, 130], [60, 140], [118, 168], [146, 210], [138, 262], [160, 310], [150, 360], [170, 420], [164, 600]],
    [[-80, 30], [20, 40], [52, 66], [70, 104], [62, 160], [84, 214], [74, 280], [92, 340], [80, 400], [96, 460], [90, 600]],
    [[-60, -420], [-4, -420], [6, -120], [16, -30], [24, 40], [14, 120], [28, 196], [14, 262], [26, 330], [12, 400], [24, 470], [16, 600]],
  ],
  [1]: [
    [[1020, 250], [860, 256], [812, 274], [794, 302], [802, 338], [786, 380], [794, 420], [780, 600]],
    [[1040, 172], [930, 178], [882, 202], [860, 238], [868, 282], [850, 330], [860, 380], [846, 430], [852, 600]],
    [[1060, 82], [990, 86], [948, 112], [924, 150], [932, 200], [914, 256], [924, 318], [906, 372], [918, 430], [902, 600]],
    [[1100, -420], [1062, -420], [1054, -60], [1042, 18], [1008, 50], [994, 84], [982, 118], [968, 152], [962, 230], [954, 330], [958, 410], [950, 470], [956, 600]],
  ],
};
const WALL_TONE = [
  { top: [74, 60, 82], low: [104, 84, 98], rim: 0.5 },
  { top: [44, 40, 62], low: [70, 62, 82], rim: 0.48 },
  { top: [24, 26, 42], low: [44, 44, 62], rim: 0.42 },
  { top: [11, 14, 26], low: [24, 26, 40], rim: 0.34 },
];
function wallPiece(g, r, raw, side, d, left, wide) {
  const outer = side < 0 ? left - 60 : left + wide + 60;
  const pts = [];
  raw.forEach(([x, y], i) => {
    const px = i === 0 ? (side < 0 ? Math.min(x, outer) : Math.max(x, outer)) : x;
    pts.push([px, y]);
    const next = raw[i + 1];
    if (!next || i === 0) return;
    const parts = Math.ceil(Math.hypot(next[0] - x, next[1] - y) / 14);
    for (let k = 1; k < parts; k++) pts.push([mix(x, next[0], k / parts) + (r() - 0.5) * (5 - d), mix(y, next[1], k / parts) + (r() - 0.5) * 4]);
  });
  const T = WALL_TONE[d];
  const yTop = Math.min(...pts.map((p) => p[1]));
  const shape = () => {
    g.beginPath();
    g.moveTo(outer, pts[0][1]);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(outer, 620);
    g.closePath();
  };
  shape();
  g.fillStyle = vgrad(g, Math.max(yTop, -200), 560, [[0, rgb(T.top)], [0.55, rgb(mixC(T.top, T.low, 0.6))], [0.85, rgb(mixC(T.low, MIST, 0.5))], [1, rgb(MIST)]]);
  g.fill();
  g.save();
  shape();
  g.clip();
  // Big planes of rock: a few lighter, a few darker, never in a grid.
  const inner = (y) => {
    let best = pts[1];
    for (const p of pts) if (Math.abs(p[1] - y) < Math.abs(best[1] - y) && p[1] >= pts[1][1] - 1) best = p;
    return best[0];
  };
  for (let i = 0; i < 9 + (3 - d) * 3; i++) {
    const y = yTop + 20 + r() * (480 - yTop);
    const ix = inner(y);
    const x = ix + side * (10 + r() * (d === 3 ? 260 : 60));
    const s = 26 + r() * (d === 3 ? 70 : 34);
    const tilt = 0.25 * side;
    const k = [];
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * TAU + r() * 0.5;
      const ex = Math.cos(a) * s * (0.7 + r() * 0.4);
      const ey = Math.sin(a) * s * 0.38 * (0.7 + r() * 0.4);
      k.push([x + ex, y + ey + ex * tilt]);
    }
    poly(g, k, r() < 0.5 ? `rgba(160,140,170,${(0.035 + r() * 0.04).toFixed(3)})` : `rgba(4,6,14,${(0.05 + r() * 0.07).toFixed(3)})`);
  }
  // Gullies: tapered dark clefts running down and out from the edge.
  for (let i = 0; i < 3 + d; i++) {
    const y0 = yTop + 30 + r() * (380 - yTop);
    const ix = inner(y0);
    const len = 34 + r() * 60;
    const ox = ix + side * (4 + r() * 10);
    // Broad and soft: a cleft is a shaded fold in the rock, never a knife cut.
    const wd = 7 + r() * 6;
    poly(g, [[ox, y0], [ox + side * (wd + 4), y0 + len * 0.25], [ox + side * (wd + 14 + r() * 10), y0 + len], [ox + side * 6, y0 + len * 0.6], [ox - side * 2, y0 + len * 0.2]], `rgba(4,6,14,${(0.1 + d * 0.035).toFixed(3)})`);
  }
  // A wide screen sees far along the near wall: buttresses stepping back from the edge, each turning a faint face to the dawn with a cleft
  // behind it, so the face is never one flat dark plane.
  if (d === 3) {
    // The edge's line without its jitter, so the buttresses run smooth.
    const edge = raw.slice(1);
    const smooth = (y) => {
      for (let i = 0; i < edge.length - 1; i++) if (y <= edge[i + 1][1]) return mix(edge[i][0], edge[i + 1][0], clamp01((y - edge[i][1]) / (edge[i + 1][1] - edge[i][1])));
      return edge.at(-1)[0];
    };
    const span = Math.abs(outer - smooth(300));
    for (let off = 90 + r() * 50, n = 0; off < span; off += 130 + r() * 130, n++) {
      const top = yTop + 40 + r() * 200;
      const lean = (r() - 0.5) * 0.3;
      const w0 = wander(r, 6, [170, 67]);
      const rw = (y) => w0(y) + (y - top) * lean;
      const face = 12 + r() * 10;
      const lit = [];
      const cleft = [];
      for (let y = top; y <= 600; y += 10) {
        const taper = clamp01((y - top) / 60);
        const x = smooth(y) + side * (off + rw(y));
        lit.push([x, y, face * taper, 6 + 4 * taper]);
        cleft.push([x, y]);
      }
      const fade = (y) => clamp01(1 - (y - top) / 420);
      poly(g, [...lit.map(([x, y]) => [x, y]), ...lit.slice().reverse().map(([x, y, w]) => [x - side * w, y])], 'rgba(150,132,166,.1)');
      poly(g, [...cleft, ...lit.slice().reverse().map(([x, y, , c]) => [x + side * c, y + 4])], 'rgba(3,4,12,.22)');
      // Its edge catches a little of the sky, high up only.
      for (let i = 0; i < lit.length - 1; i++) {
        const a = 0.2 * fade(lit[i][1]) * clamp01((lit[i][1] - top) / 30);
        if (a < 0.02) continue;
        poly(g, [[lit[i][0], lit[i][1]], [lit[i + 1][0], lit[i + 1][1]], [lit[i + 1][0] - side * 1.4, lit[i + 1][1]], [lit[i][0] - side * 1.4, lit[i][1]]], `rgba(196,150,150,${a.toFixed(3)})`);
      }
    }
  }
  // The rim on the edge toward the gorge: the dawn behind catching it, wandering in width, brightest high, dying into the mist.
  const ww = wander(r, 2.4, [90, 33, 13]);
  const rimC = side < 0 ? '236,170,124' : '196,160,170';
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    if (y > 500) break;
    const width = Math.max(0.8, (3.5 + ww(y)) * (d === 3 ? 1.3 : 1 - (3 - d) * 0.15));
    const a = T.rim * (side < 0 ? 1 : 0.6) * clamp01(1 - (y - yTop) / 420) * (0.6 + 0.4 * Math.sin(y * 0.05 + x));
    if (a < 0.02) continue;
    poly(g, [[x, y], [nx, ny], [nx + side * width, ny + 1], [x + side * width, y + 1]], `rgba(${rimC},${a.toFixed(3)})`);
  }
  g.restore();
  // The crest catches the most, where the sky is behind it.
  g.strokeStyle = `rgba(255,186,132,${(T.rim * 0.8).toFixed(3)})`;
  g.lineWidth = 1.2;
  g.lineJoin = 'round';
  g.beginPath();
  let on = false;
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i];
    if (y > yTop + 90) break;
    if (on) g.lineTo(x, y);
    else g.moveTo(x, y);
    on = true;
  }
  g.stroke();
  // Pines along the crest and clinging to the edge, darker than the rock.
  const pc = rgb(mixC(T.top, [0, 0, 6], 0.45));
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (y > yTop + (d === 3 ? 300 : 36) || r() > (d === 3 ? 0.07 : 0.3)) continue;
    conifer(g, r, x - side * 2, y + 2, (d === 3 ? 20 : 9 + d * 2) + r() * 10, pc);
  }
  return pts;
}
// A dark hollow in a wall for the watchers: soft-edged, deepest in the middle.
function hollow(g, r, x, y) {
  glow(g, '10,12,26', x, y + 1, 15, 8, 0.4);
  const k = [];
  for (let j = 0; j < 9; j++) {
    const a = (j / 9) * TAU;
    k.push([x + Math.cos(a) * (6 + r() * 3.5), y + Math.sin(a) * (3 + r() * 2) - (a > Math.PI ? 1 : 0)]);
  }
  poly(g, k, 'rgba(10,12,24,.4)');
}
// The old pine on the far crest that holds the great line: a leaning trunk, flat pads of needles, dark, lit from behind on their tops.
function crestPine(g, r, x, y) {
  const trunk = [[x - 3, y + 8], [x + 3, y + 8], [x + 1, y - 18], [x - 14, y - 44], [x - 22, y - 60], [x - 26, y - 58], [x - 18, y - 42], [x - 5, y - 20]];
  poly(g, trunk, '#17141a');
  g.strokeStyle = '#17141a';
  g.lineCap = 'round';
  for (const [a, b, w] of [[[x - 6, y - 24], [x - 40, y - 30], 3], [[x - 14, y - 42], [x + 12, y - 52], 2.6], [[x - 20, y - 54], [x - 52, y - 62], 2.2]]) {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(...a);
    g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4, ...b);
    g.stroke();
  }
  g.lineCap = 'butt';
  for (const [px, py, w] of [[x - 42, y - 34, 26], [x + 12, y - 56, 20], [x - 52, y - 66, 24], [x - 22, y - 66, 22], [x - 12, y - 40, 16]]) {
    // A pad: one dark silhouette with needles round its edge, then its top lit from behind.
    g.fillStyle = '#121a1a';
    g.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI + (i / 18) * Math.PI;
      const rr = w * (0.86 + r() * 0.22);
      g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.32);
    }
    for (let i = 0; i <= 10; i++) g.lineTo(px + w - (i / 10) * 2 * w, py + 3 + Math.sin(i * 1.7) * 1.4);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(236,176,120,.22)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(px, py, w * 0.9, w * 0.29, 0, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }
}

// ---------- The light (the War Room's way: multiplied over the rig, the lanterns' warmth added, masked to it) ----------

const LQ = 4;
function lightRig(W, q, left, top, wide, tall) {
  const lw = Math.ceil(wide / LQ) + 1;
  const lh = Math.ceil(tall / LQ) + 1;
  const M = mk(lw, lh);
  const A = mk(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / LQ, 0, 0, 1 / LQ, -left / LQ, -top / LQ);
  // High in the rig the dawn reaches; low down, the gorge's blue; toward the glow behind, warmer.
  mg.fillStyle = vgrad(mg, 60, 560, [[0, 'rgb(250,238,226)'], [0.45, 'rgb(220,208,222)'], [0.8, 'rgb(150,150,190)'], [1, 'rgb(110,116,160)']]);
  mg.fillRect(left, top, wide, tall);
  glow(mg, '255,232,200', SUN.x, 300, 460, 260, 0.35);
  mg.globalCompositeOperation = 'multiply';
  const AO = '60,62,104';
  for (const pl of [MAST, POST, PLANK, RISE, SAG, BELL]) {
    // Under its front edge, then a wider, softer shade on what's below it.
    glow(mg, AO, ...P(pl.x + pl.w / 2, pl.y + 22, -DZ), pl.w * 0.55, 12, 0.55);
    glow(mg, AO, pl.x + pl.w / 2, pl.y + 64, pl.w * 0.7, 40, 0.35);
  }
  // The towers' hearts, under their decks; the bell frame's shade on the long walkway; the log's on the plank.
  glow(mg, AO, MAST.x + MAST.w / 2, MAST.y + 150, 60, 140, 0.32);
  glow(mg, AO, POST.x + POST.w / 2, POST.y + 130, 60, 130, 0.32);
  glow(mg, AO, ...P(BELL.x + BELL.w / 2, SAG.y, 4), 80, 8, 0.3);
  glow(mg, AO, ...P(BEAM.x + BEAM.w / 2, PLANK.y, 4), 54, 7, 0.22);
  glow(mg, AO, CLIFF.x + 60, CLIFF.y + 70, 90, 60, 0.4);
  // Warmth: each lantern's pool on what's round it and on the floor under it; the dawn's sheen on the floors' tops, most on the high ones.
  ag.fillStyle = '#000';
  ag.fillRect(left, top, wide, tall);
  ag.globalCompositeOperation = 'lighter';
  for (const l of LANTERNS) {
    const [lx, ly] = P(l.x, l.y, l.z);
    glow(ag, '255,150,62', lx, ly, 70, 62, 0.55);
    glow(ag, '255,168,80', lx, ly + 54, 60, 26, 0.3);
  }
  {
    const [sx, sy] = P(STONE.x, STONE.y - 31, STONE.z);
    glow(ag, '255,150,62', sx, sy, 56, 46, 0.5);
    glow(ag, '255,168,80', sx, sy + 30, 70, 16, 0.32);
  }
  for (const pl of [MAST, BEAM, POST, BELL, PLANK, RISE, SAG, CLIFF]) {
    const hi = clamp01((440 - pl.y) / 260);
    const near = clamp01(1 - Math.abs(pl.x + pl.w / 2 - SUN.x) / 700);
    glow(ag, '130,84,44', ...P(pl.x + pl.w / 2, pl.y, 6), pl.w * 0.62, 8, 0.35 + hi * 0.25 + near * 0.15);
  }
  const tmp = mk(W.width, W.height);
  const tg = tmp.getContext('2d');
  const wg = W.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * LQ * q, lh * LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(W, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
}
// How lit a fighter at x, y is (0 shade, 1 lit), for client.js's `litHero`: the dawn reaching high in the rig, the shade under a floor
// overhead, warmth near a lantern.
export function rigSun(x, y) {
  let s = 0.42 + clamp01((440 - y) / 260) * 0.38;
  for (const pl of MAPS[RIG].platforms) if (x > pl.x - 4 && x < pl.x + pl.w + 4 && pl.y < y - 34 && pl.y > y - 120) s -= 0.2;
  for (const l of LANTERNS) s += Math.max(0, 1 - Math.hypot(x - l.x, y - l.y - 20) / 90) * 0.35;
  s += Math.max(0, 1 - Math.hypot(x - STONE.x, y - STONE.y + 20) / 80) * 0.3;
  return clamp01(s);
}

// ---------- The world, back to front ----------

function paintRig(g, r) {
  const line = (x) => P(x, lineY(x), ZH);
  // The great line and everything hung from it first: it's at the back.
  // The mast: a timber up from the tall tower's deck to the line, guyed back into the near wall.
  post(g, MAST_TOP.x, MAST_TOP.y - 4, MAST.y + 1, ZH, 8, [88, 70, 56]);
  beam(g, MAST_TOP.x - 12, MAST_TOP.x + 12, MAST_TOP.y + 8, 5, ZH, 2.4, 0);
  for (const [y, wy, wx] of [[MAST_TOP.y + 2, 42, 22], [MAST_TOP.y + 36, 164, 16]]) {
    const a = P(MAST_TOP.x, y, ZH);
    rope(g, a, [(a[0] + wx) / 2, (a[1] + wy) / 2 + 8], [wx, wy], 1.8);
    g.fillStyle = '#2c2c32';
    g.fillRect(wx - 4, wy - 2, 6, 4);
    g.fillStyle = 'rgba(220,200,170,.4)';
    g.fillRect(wx - 4, wy - 2, 6, 0.6);
  }
  const [lx0, ly0] = P(LINE.x0, LINE.y0, ZH);
  const [lcx, lcy] = P(LINE.cx, LINE.cy, ZH);
  const [lx1, ly1] = P(LINE.x1, LINE.y1, ZH);
  rope(g, [lx0, ly0], [lcx, lcy], [lx1, ly1], 4);
  lash(g, lx0, ly0 + 2, 8, 4);
  // Hangers: each from the line (or the thing above) down to the post or eye it carries.
  const hang = (x, yTo, zTo = ZH, from = null) => hanger(g, from ?? line(x), P(x, yTo, zTo));
  hang(BEAM.x + 6, BEAM.y - 3, 0);
  hang(BEAM.x + BEAM.w - 6, BEAM.y - 3, 0);
  hang(BELL.x + 6, BELL.y - 3);
  hang(BELL.x + BELL.w - 6, BELL.y - 3);
  hang(PLANK.x + 4, PLANK.y - 34);
  hang(RISE.x + 4, RISE.y - 34);
  hang(RISE.x + RISE.w - 4, RISE.y - 34);
  hang(SAG.x + SAG.w - 4, SAG.y - 34);
  // The plank's far end hangs from the log's end; the long walkway's left end from the plank above it, its middle from the bell frame.
  hang(PLANK.x + PLANK.w - 4, PLANK.y - 34, ZH, P(BEAM.x + BEAM.w - 6, BEAM.y + 6, 0));
  hang(SAG.x + 4, SAG.y - 34, ZH, P(SAG.x + 4, PLANK.y + 8, -DZ + 5));
  hang(BELL.x + 8, SAG.y - 34, ZH, P(BELL.x + 8, BELL.y + 17, ZH));
  hang(BELL.x + BELL.w - 8, SAG.y - 34, ZH, P(BELL.x + BELL.w - 8, BELL.y + 17, ZH));
  // The towers: back plane, side, front; then their decks.
  tower(g, r, MAST, BAYS[0]);
  tower(g, r, POST, BAYS[1]);
  // A straw target lashed between the tall tower's back legs, three of his stars still in it.
  onZ(g, ZB, () => target(g, MAST.x + MAST.w / 2, MAST.y + 120));
  for (const pl of [MAST, POST]) {
    backRail(g, pl.x - 1, pl.x + pl.w + 1, pl.y, [pl.x + 4, pl.x + pl.w / 2 + 6, pl.x + pl.w - 4]);
    boards(g, r, pl.x - 3, pl.x + pl.w + 3, pl.y);
    header(g, r, pl.x - 3, pl.x + pl.w + 3, pl.y, 13, [pl.x + 7, pl.x + pl.w - 7]);
  }
  // On the decks' backs: his practice swords in a rack on the tall tower, a straw post and a coil of rope on the short one.
  onZ(g, DZ - 6, () => swordRack(g, MAST.x + 26, MAST.y));
  onZ(g, DZ - 6, () => strawPost(g, POST.x + 44, POST.y));
  onZ(g, DZ - 7, () => ropeCoil(g, POST.x + POST.w - 20, POST.y));
  // High to low: the log, the bell frame, the plank and the rise, the long walkway, the ledge.
  balanceLog(g, r, BEAM);
  bellFrame(g, r, BELL);
  walkway(g, r, PLANK, [PLANK.x + 4, PLANK.x + PLANK.w / 2 + 3, PLANK.x + PLANK.w - 4]);
  walkway(g, r, RISE, [RISE.x + 4, RISE.x + RISE.w - 4]);
  walkway(g, r, SAG, [SAG.x + 4, BELL.x + 8, BELL.x + BELL.w - 8, SAG.x + SAG.w - 4]);
  ledge(g, r, CLIFF);
  stoneLantern(g, STONE.x, STONE.y, STONE.z);
}
function onZ(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(VX * (1 - s), VY * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}
// A straw target, three of his stars in it.
function target(g, x, y) {
  g.fillStyle = '#6a5a3c';
  g.beginPath();
  g.arc(x, y, 16, 0, TAU);
  g.fill();
  g.fillStyle = vgrad(g, y - 15, y + 15, [[0, '#d4bd88'], [1, '#8a7650']]);
  g.beginPath();
  g.arc(x, y, 14.6, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(90,64,24,.5)';
  g.lineWidth = 1;
  for (const rr of [10, 5.5]) {
    g.beginPath();
    g.arc(x, y, rr, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#7a2e22';
  g.beginPath();
  g.arc(x, y, 2.2, 0, TAU);
  g.fill();
  for (const [dx, dy, a] of [[-4, -5, 0.3], [6, 2, 0.9], [-1, 8, 0.1]]) {
    g.save();
    g.translate(x + dx, y + dy);
    g.rotate(a);
    g.fillStyle = '#3c4048';
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const b = (i * Math.PI) / 2;
      g.lineTo(Math.cos(b) * 5, Math.sin(b) * 5);
      g.lineTo(Math.cos(b + Math.PI / 4) * 1.4, Math.sin(b + Math.PI / 4) * 1.4);
    }
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(240,226,190,.6)';
    g.fillRect(-0.5, -4.6, 1, 2.2);
    g.restore();
  }
  // Lashed to the legs either side.
  for (const lx of [x - 15, x + 15]) {
    g.fillStyle = '#b09a72';
    g.fillRect(lx - 3, y - 3, 6, 2);
    g.fillRect(lx - 3, y + 1, 6, 2);
  }
}
// Practice swords in a rack: two uprights, a crossbar, three wooden swords leaning in it.
function swordRack(g, x, y) {
  g.fillStyle = 'rgba(16,14,20,.4)';
  g.beginPath();
  g.ellipse(x + 10, y, 18, 2, 0, 0, TAU);
  g.fill();
  for (const px of [x - 2, x + 22]) {
    g.fillStyle = '#4e3e32';
    g.fillRect(px - 1.5, y - 24, 3, 24);
    g.fillStyle = 'rgba(230,196,150,.35)';
    g.fillRect(px + 0.8, y - 24, 0.7, 24);
  }
  g.fillStyle = '#5c4a3a';
  g.fillRect(x - 4, y - 20, 28, 2.4);
  g.fillStyle = 'rgba(236,206,160,.45)';
  g.fillRect(x - 4, y - 20, 28, 0.6);
  for (const [sx, lean] of [[x + 4, -0.16], [x + 10, -0.08], [x + 16, 0.06]]) {
    g.save();
    g.translate(sx, y);
    g.rotate(lean);
    g.fillStyle = '#7a6044';
    g.fillRect(-1, -30, 2, 30);
    g.fillStyle = 'rgba(236,206,160,.5)';
    g.fillRect(0.4, -30, 0.6, 22);
    g.fillStyle = '#2a2220';
    g.fillRect(-1.2, -8, 2.4, 8);
    g.fillRect(-2.6, -9, 5.2, 1.4);
    g.restore();
  }
}
// A straw-wrapped striking post.
function strawPost(g, x, y) {
  g.fillStyle = 'rgba(16,14,20,.4)';
  g.beginPath();
  g.ellipse(x, y, 8, 1.8, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#4a3a2e';
  g.fillRect(x - 2.5, y - 38, 5, 38);
  g.fillStyle = vgrad(g, y - 36, y - 18, [[0, '#d2ba84'], [1, '#9a845a']]);
  g.beginPath();
  g.roundRect(x - 4.5, y - 36, 9, 18, 2.5);
  g.fill();
  g.strokeStyle = 'rgba(110,84,44,.7)';
  g.lineWidth = 0.8;
  for (const yy of [y - 31, y - 23]) {
    g.beginPath();
    g.moveTo(x - 4.5, yy);
    g.lineTo(x + 4.5, yy + 0.8);
    g.stroke();
  }
}
function ropeCoil(g, x, y) {
  g.fillStyle = 'rgba(16,14,20,.4)';
  g.beginPath();
  g.ellipse(x, y, 10, 2, 0, 0, TAU);
  g.fill();
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = i % 2 ? '#9a8462' : '#b8a07a';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(x, y - 1.5 - i * 1.6, 8 - i * 0.6, 2.4, 0, 0, TAU);
    g.stroke();
  }
}

const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};

// art.js bakeArena: g already scaled and moved to the world; left, top, wide, tall the area it covers.
export function bakeRigArena(g, view, r, left, top, wide, tall) {
  const q = g.getTransform().a;
  paintSky(g, r, left, top, wide, tall);
  // The valley, out of focus: at half the bake's pixels, a softer third laid over it (the Five Eaves' way).
  const F = mk((wide * q) / 2, (tall * q) / 2);
  const fg = F.getContext('2d');
  fg.setTransform(q / 2, 0, 0, q / 2, (-left * q) / 2, (-top * q) / 2);
  paintFar(fg, r, left, wide);
  const F2 = mk(F.width / 3, F.height / 3);
  F2.getContext('2d').drawImage(F, 0, 0, F2.width, F2.height);
  g.drawImage(F, left, top, wide, tall);
  g.globalAlpha = 0.5;
  g.drawImage(F2, left, top, wide, tall);
  g.globalAlpha = 1;
  // The gorge's walls, far pieces first, each hazier and warmer the further it is.
  for (let d = 0; d < 4; d++) {
    wallPiece(g, r, WALLS[-1][d], -1, d, left, wide);
    wallPiece(g, r, WALLS[1][d], 1, d, left, wide);
  }
  for (const [x, y] of HOLLOWS) hollow(g, r, x, y);
  {
    const [px, py] = P(LINE.x1, LINE.y1, ZH);
    crestPine(g, r, px + 4, py + 4);
  }
  // The rig on its own layer, lit, then laid over the gorge.
  const WL = mk(wide * q, tall * q);
  const wg = WL.getContext('2d');
  wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  paintRig(wg, r);
  lightRig(WL, q, left, top, wide, tall);
  g.drawImage(WL, left, top, wide, tall);
  ledgeRoot(g, r);
  for (const l of LANTERNS) paperLantern(g, l);
  {
    const [sx, sy] = P(STONE.x, STONE.y - 31.5, STONE.z);
    glow(g, '255,200,120', sx, sy, 6, 5, 0.8);
  }
  // The gorge's mist, rising under everything: cool, warmer toward the glow, the towers' legs going into it.
  g.fillStyle = vgrad(g, 450, 570, [[0, rgba(MIST, 0)], [0.35, rgba(MIST, 0.3)], [0.7, rgba(MIST, 0.66)], [1, rgba(MIST, 0.92)]]);
  g.fillRect(left, 450, wide, Math.max(0, top + tall - 450));
  glow(g, '236,184,150', SUN.x - 60, 510, 520, 50, 0.22);
}

// ---------- The mist that moves (art.js asks for it behind and in front of the fighters) ----------

let puff = null;
function puffSprite() {
  if (puff) return puff;
  const c = mk(256, 48);
  const g = c.getContext('2d');
  g.scale(1, 48 / 256);
  const f = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  f.addColorStop(0, 'rgba(206,202,220,.5)');
  f.addColorStop(0.5, 'rgba(196,192,214,.24)');
  f.addColorStop(1, 'rgba(190,186,210,0)');
  g.fillStyle = f;
  g.beginPath();
  g.arc(128, 128, 128, 0, TAU);
  g.fill();
  puff = c;
  return c;
}
export function drawRigMist(g, view, t, back, low) {
  const c = puffSprite();
  const n = low ? 4 : back ? 8 : 6;
  const span = view.w + 720;
  for (let i = 0; i < n; i++) {
    const speed = (back ? 0.006 : 0.011) * (1 + (i % 3) * 0.35) * (i % 2 ? 1 : -1);
    const x = view.l - 360 + ((((i * 337 + t * speed) % span) + span) % span);
    const y = (back ? 470 : 500) + (i % 3) * (back ? 12 : 14) + Math.sin(t * 0.0004 + i) * 3;
    const w = (back ? 380 : 460) + (i % 4) * 60;
    g.globalAlpha = back ? 0.6 : 0.55;
    g.drawImage(c, x - w / 2, y - w * 0.09, w, w * 0.19);
  }
  g.globalAlpha = 1;
}
