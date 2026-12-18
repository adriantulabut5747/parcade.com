// Lantern Row's foliage painter (Dec 17, the whole-road revamp; mine, unseen by Adrian). Before it, every crown was a pile of filled ovals
// with a leafy fringe, so up close you saw the ovals ("puffballs"), and the stair's trees and pines were stacked flat coins.
// Here a crown is a crowd of round clumps in depth, and every leaf takes its tone from where it sits on its clump and in the whole crown
// (the moon high on the right), seven steps from deep shade to a moonlit tip. Nothing inside a crown is ever an outlined or filled shape
// you can see. Everything is baked once by its caller (townleaves.js, town.js, townroofs.js).
const TAU = Math.PI * 2;
const MOON = [0.46, -0.74, 0.49];

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mixHex = (a, b, u) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * u));

// Seven tones from a palette of three or four ([shade, mid, lit, tip]).
const ramps = new Map();
function rampOf(pal) {
  const key = pal.join();
  let t = ramps.get(key);
  if (!t) {
    const [dark, mid, lit, tip = mixHex(lit, '#dfe6da', 0.25)] = pal;
    t = [mixHex(dark, '#04070d', 0.5), mixHex(dark, '#04070d', 0.18), mixHex(dark, mid, 0.4), mixHex(dark, mid, 0.85), mixHex(mid, lit, 0.4), lit, tip];
    ramps.set(key, t);
  }
  return t;
}

const leafPath = (g, x, y, len, wid, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const tx = x + c * len;
  const ty = y + s * len;
  const mx = x + c * len * 0.45;
  const my = y + s * len * 0.45;
  g.moveTo(x, y);
  g.quadraticCurveTo(mx - s * wid, my + c * wid, tx, ty);
  g.quadraticCurveTo(mx + s * wid, my - c * wid, x, y);
};

// One clump: { x, y, rad, fl (its height over its width), up (how far the whole crown lights it, about -0.4 to 0.4) }.
// `o.len`, `o.wid` a leaf, `o.droop` how far leaves hang (0 none, 1 straight down), `o.fill` how thick the crowd is.
export function tuft(g, r, c, pal, o = {}) {
  const ramp = rampOf(pal);
  const len = o.len ?? 6;
  const wid = o.wid ?? 2.6;
  const R = c.rad;
  const H = R * (c.fl ?? 1);
  // Its body in shade, small enough that leaves always cover its edge.
  g.fillStyle = ramp[0];
  g.beginPath();
  g.ellipse(c.x, c.y, R * 0.8, H * 0.8, 0, 0, TAU);
  g.fill();
  const n = Math.round(((R * H * Math.PI) / (len * wid)) * 1.7 * (o.fill ?? 1)) + 6;
  const lots = ramp.map(() => []);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    const nx = Math.cos(a) * d;
    const ny = Math.sin(a) * d;
    const nz = Math.sqrt(Math.max(0, 1 - d * d));
    const lit = nx * MOON[0] + ny * MOON[1] + nz * MOON[2] + (c.up ?? 0) + (r() - 0.5) * 0.34;
    // The tone: most of a crown sits in the two or three middle steps, the tips few.
    const k = Math.max(0, Math.min(6, Math.floor(1.6 + lit * 4.1)));
    let dir = a + (r() - 0.5) * 1.5;
    if (o.droop) dir = dir + (Math.PI / 2 - Math.atan2(Math.sin(dir), Math.cos(dir))) * o.droop;
    lots[k].push([c.x + nx * R * 0.96, c.y + ny * H * 0.96, len * (0.65 + r() * 0.65), wid * (0.75 + r() * 0.5), dir]);
  }
  lots.forEach((lot, k) => {
    if (!lot.length) return;
    g.fillStyle = ramp[k];
    g.beginPath();
    for (const l of lot) leafPath(g, ...l);
    g.fill();
  });
}

// A whole crown in the ellipse (cx, cy, rx, ry): clumps laid over it unevenly, back and high ones first, nothing past its edge.
export function crown(g, r, cx, cy, rx, ry, pal, o = {}) {
  const S = Math.sqrt(rx * ry);
  const n = Math.max(3, Math.min(17, Math.round(4 + (rx * ry) / 520)));
  const ls = Math.min(1.45, Math.max(0.6, S / 46));
  const list = [];
  for (let k = 0; k < n; k++) {
    // Spread by the golden angle so no two fall on each other, then knocked about.
    const u = (k + 0.5) / n;
    const a = k * 2.39996 + (r() - 0.5) * 0.9;
    const d = Math.sqrt(u) * (0.74 + (r() - 0.5) * 0.14);
    const rad = S * (0.3 + r() * 0.17) * (1.14 - d * 0.42);
    list.push({ x: cx + Math.cos(a) * rx * d, y: cy + Math.sin(a) * ry * d, rad: Math.min(rad, rx * 0.6), fl: Math.min(1, Math.max(0.34, (ry / rx) * 1.25)) * (0.8 + r() * 0.24) });
  }
  const ex = Math.max(...list.map((c) => Math.abs(c.x - cx) + c.rad));
  const ey = Math.max(...list.map((c) => Math.abs(c.y - cy) + c.rad * c.fl));
  const fx = Math.min(1, rx / ex);
  const fy = Math.min(1, ry / ey);
  for (const c of list) {
    c.x = cx + (c.x - cx) * fx;
    c.y = cy + (c.y - cy) * fy;
    c.up = ((c.x - cx) / rx) * 0.2 - ((c.y - cy) / ry) * 0.3 - 0.06;
  }
  list.sort((p, q) => p.y + p.rad * 0.25 - (q.y + q.rad * 0.25));
  for (const c of list) tuft(g, r, c, pal, { len: 6.4 * ls, wid: 2.9 * ls, ...o });
}

// ---------- Wood ----------
// A trunk or limb along pts (foot first), w0 to w1 wide: bark in four tones across it, plates and cracks along it, the moon down its right.
export function wood(g, r, pts, w0, w1, o = {}) {
  const tone = o.tone ?? ['#120b08', '#2a1c14', '#46321f', '#75593c'];
  // A smooth line through the points.
  const P = [];
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const m = Math.max(3, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 7));
    for (let j = 0; j < m; j++) {
      const t = j / m;
      const h = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      P.push([h(0), h(1)]);
    }
  }
  P.push(at(pts.length - 1));
  const N = P.length;
  const rim = P.map(([x, y], i) => {
    const [ax, ay] = P[Math.max(0, i - 1)];
    const [bx, by] = P[Math.min(N - 1, i + 1)];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const u = i / (N - 1);
    let w = (w0 + (w1 - w0) * u ** 0.8) / 2;
    if (o.roots) w *= 1 + 0.95 * Math.max(0, 1 - u * 9) ** 2;
    w *= 1 + (r() - 0.5) * 0.12;
    // The normal, always to the moon's side (right, or up for a level limb).
    let nx = -(by - ay) / l;
    let ny = (bx - ax) / l;
    if (nx * 0.7 - ny * 0.7 < 0) (nx = -nx), (ny = -ny);
    return { x, y, nx, ny, w };
  });
  const band = (a, b, c) => {
    g.fillStyle = c;
    g.beginPath();
    rim.forEach((p, i) => (i ? g.lineTo(p.x + p.nx * p.w * a, p.y + p.ny * p.w * a) : g.moveTo(p.x + p.nx * p.w * a, p.y + p.ny * p.w * a)));
    for (let i = N - 1; i >= 0; i--) g.lineTo(rim[i].x + rim[i].nx * rim[i].w * b, rim[i].y + rim[i].ny * rim[i].w * b);
    g.closePath();
    g.fill();
  };
  band(-1, 1, tone[0]);
  band(-0.45, 0.98, tone[1]);
  band(0.2, 0.96, tone[2]);
  // Bark: short dark cracks with a lit lip, along the grain, uneven.
  if (w0 > 5) {
    g.lineCap = 'round';
    for (let i = 1; i < N - 2; i += 1) {
      const p = rim[i];
      const q = rim[Math.min(N - 1, i + 1 + Math.floor(r() * 2))];
      for (let k = 0; k < Math.round(p.w / 3.2); k++) {
        const s = (r() * 2 - 1) * 0.82;
        if (r() < 0.35) continue;
        g.strokeStyle = 'rgba(8,5,4,.55)';
        g.lineWidth = 0.7 + r() * 0.7;
        g.beginPath();
        g.moveTo(p.x + p.nx * p.w * s, p.y + p.ny * p.w * s);
        g.lineTo(q.x + q.nx * q.w * (s + (r() - 0.5) * 0.2), q.y + q.ny * q.w * (s + (r() - 0.5) * 0.2));
        g.stroke();
        if (s > 0 && r() < 0.5) {
          g.strokeStyle = tone[3];
          g.globalAlpha = 0.35;
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(p.x + p.nx * p.w * (s + 0.12), p.y + p.ny * p.w * (s + 0.12));
          g.lineTo(q.x + q.nx * q.w * (s + 0.12), q.y + q.ny * q.w * (s + 0.12));
          g.stroke();
          g.globalAlpha = 1;
        }
      }
    }
    g.lineCap = 'butt';
  }
  // The moon's thin edge, broken, never a ruled line.
  g.strokeStyle = 'rgba(196,208,232,.4)';
  g.lineWidth = Math.max(0.7, w0 * 0.07);
  for (let i = 0; i < N - 1; i++) {
    if (r() < 0.3) continue;
    const [p, q] = [rim[i], rim[i + 1]];
    g.beginPath();
    g.moveTo(p.x + p.nx * p.w * 0.93, p.y + p.ny * p.w * 0.93);
    g.lineTo(q.x + q.nx * q.w * 0.93, q.y + q.ny * q.w * 0.93);
    g.stroke();
  }
}

// ---------- A pine's pad ----------
// A shelf of needle fans: each fan a burst of needles up and out from its twig; the shelf's underside in shade with the twigs showing, its
// top rounded and moonlit, its edge all needles.
const NEEDLE = ['#12251d', '#24483a', '#4d7a5c', '#86a988'];
export function pinePad(g, r, x, y, w, pal = NEEDLE) {
  const ramp = rampOf(pal);
  const R = w / 2;
  const H = Math.max(5, w * 0.2);
  // Twigs under it.
  g.strokeStyle = '#1a110b';
  g.lineWidth = Math.max(0.8, w * 0.02);
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.moveTo(x, y + H * 0.5);
    g.quadraticCurveTo(x + (k - 2) * R * 0.2, y + H * 0.2, x + (k - 2) * R * 0.38, y - H * 0.1);
    g.stroke();
  }
  // Shade: low, uneven, its hem hanging needles.
  g.fillStyle = ramp[0];
  g.beginPath();
  g.ellipse(x, y + H * 0.04, R * 0.84, H * 0.4, 0, 0, TAU);
  g.fill();
  const fans = [];
  const n = Math.round(w * 0.62) + 8;
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1;
    // The shelf's dome at u; v 0 at its hem, 1 at its crest.
    const top = Math.sqrt(1 - u * u * 0.94);
    const v = r();
    fans.push({ x: x + u * R * 0.9, y: y + H * 0.3 - v * H * 1.15 * top, v, u, top });
  }
  fans.sort((a, b) => a.v - b.v);
  const L = Math.max(3.6, Math.min(8, w * 0.1));
  g.lineCap = 'round';
  for (const f of fans) {
    const lit = f.v * 0.85 * f.top + f.u * 0.16 + (r() - 0.5) * 0.28;
    const k = Math.max(0, Math.min(6, Math.floor(0.7 + lit * 5.4)));
    g.strokeStyle = ramp[k];
    g.lineWidth = 0.95;
    g.beginPath();
    for (let j = 0; j < 8; j++) {
      const a = -Math.PI / 2 + (j / 7 - 0.5) * 2.7 + f.u * 0.4 + (r() - 0.5) * 0.25;
      const l = L * (0.7 + r() * 0.5);
      g.moveTo(f.x, f.y);
      g.lineTo(f.x + Math.cos(a) * l, f.y + Math.sin(a) * l * 0.85);
    }
    g.stroke();
  }
  g.lineCap = 'butt';
}

// A cloud-pruned pine: `pts` its trunk, `pads` [x, y, width, the trunk point its limb leaves from].
export function cloudPine(g, r, pts, w, pads, pal) {
  for (const [px, py, pw, j = 1] of pads) {
    const [bx, by] = pts[Math.min(pts.length - 1, j)];
    if (Math.hypot(px - bx, py - by) < 8) continue;
    wood(g, r, [[bx, by], [(bx + px) / 2, (by + py) / 2 + 5], [px, py + pw * 0.07]], Math.max(2.4, w * 0.4), Math.max(1.3, w * 0.16));
  }
  wood(g, r, pts, w, w * 0.34, { roots: true });
  for (const [px, py, pw] of [...pads].sort((a, b) => a[1] - b[1])) pinePad(g, r, px, py, pw, pal);
}
