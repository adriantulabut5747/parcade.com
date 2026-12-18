// Rods' fight, "The Fishery" (Nov 28). Adrian's: a big upgrade, 2.5D, brick like Area 11's drains, real things to stand on (William's bench,
// Kalpe's rig), not floating rocks; you drop onto the water onto a boat, Rods in the other; the water sinks and shows the fight's floors; his
// flood floats the boats back up (sim.js `boatY`). Mine, unseen: everything drawn here, every number.
//
// A drain basin under the town, drained to its sump (the water at 492, `FLOOD_FROM`): the far wall (z 300) in Area 11's brick, its big culvert
// in the middle and the vault's end ring over it; the side walls running back to it; two piers at the middle depth; the water's floor with the
// wall in it. His things on the play line, each on its own supports down into the water (docs/2.5d.md: a block's side is its front carried
// round the corner; higher floors further back; posts at the front and back, open between): the jetty on brick piers, his open gutting stall
// on it (its roof a floor), the hoist's beam on two trestles over it, the cage staging on piles over your boat (the cages stacked at its
// back), the net rack on poles over his (the nets hung down its back), the wall crane's jib, the lamp gantry on brackets under the drain
// mouth you leave by. Every wet thing has the high-water mark the film's water left (HIGH: 160 since Nov 30, up by the vault). The boats are live: they settle and float.
// Over it all the War Room's light: a small map multiplied over the world and everyone in it, warm lamps added, the grate's cold shaft.
import { latestSprite, sprite, stamp } from './heroes.js';
import { TAU, canvas, clamp01, glow, mix, seeded, vgrad } from './paint.js';
import { DZ, VY, drawTop, onPlane, pr, sOf } from './depth.js';
import { JUNGLE as J } from './rootwater.js';
import { h2, vn } from './mossart.js';
import { brickFace, brickTop, brickWall } from './sunkart.js';
import { FLOOD_END, FLOOD_HOLD, FLOOD_RISE, FLOOD_WARN, MAPS, floodLevel } from './sim.js';
import { HIGH } from './fishfilm.js';

const { rgb, blend, ell, seg, fillPts, curve, puff } = J;
const MAP = MAPS.find((m) => m.name === 'Harry’s Grotto');
const PL = MAP.platforms;
export const BOATS = PL.filter((p) => p.boat);
const [JETTY, STALL, CAGES, RACK, HOIST] = PL.slice(2);
// Dec 10: the gantry and the jib are no longer floors (sim.js); only their lamps stay, on the walls, so the light is unchanged.
const GANTRY = { x: 800, y: 195, w: 140 };
const JIB = { x: 20, y: 195, w: 140 };
export const WATER_Y = 492;
// Where the film's water stood when you dropped in (fishfilm.js): everything under it is wet and slimed.
export { HIGH };
const BACK_Z = 300;
const MID_Z = 150;
const WALL_L = -40;
const WALL_R = 1000;
const D = 2 * DZ;

// ---------- Colours ----------
const BR = [[74, 38, 27], [102, 55, 37], [128, 72, 48], [152, 98, 68]];
const TB = [[34, 24, 17], [62, 44, 30], [98, 72, 47], [146, 110, 74]];
const IRON = [[18, 18, 20], [38, 37, 38], [70, 66, 62], [112, 104, 94]];
const RUST = [124, 62, 30];
const SLIME = [30, 46, 26];
const HEMP = [205, 191, 148];
const STONE = [[60, 58, 52], [96, 92, 80], [138, 130, 112], [186, 176, 152]];

const sharpOf = (g) => Math.max(0.75, Math.min(2, Math.round((g.getTransform().a || 1) * 4) / 4));
// An offscreen picture of a world box at sharpness q.
function off(box, q, paint) {
  const c = canvas(box[2] * q, box[3] * q);
  const x = c.getContext('2d');
  x.scale(q, q);
  x.translate(-box[0], -box[1]);
  paint(x);
  c.box = box;
  return c;
}
const P = (vx, x, y, z) => pr(vx, x, y, z);
// A top baked flat (row 0 its back, at zb; its last row the front, at zf), laid in strips each scaled for its depth (depth.js drawTop, for
// tops not centred on the play line).
function topAt(g, vx, c, y, zf, zb, n = 12) {
  const [bx, , bw, bh] = c.box;
  const k = c.height / bh;
  for (let j = 0; j < n; j++) {
    const t0 = (j * bh) / n;
    const t1 = ((j + 1) * bh) / n;
    const z0 = zb - (t0 / bh) * (zb - zf);
    const z1 = zb - (t1 / bh) * (zb - zf);
    const s = sOf((z0 + z1) / 2);
    const y0 = VY + (y - VY) * sOf(z0);
    const y1 = VY + (y - VY) * sOf(z1);
    g.drawImage(c, 0, t0 * k, c.width, (t1 - t0) * k, vx + (bx - vx) * s, y0, bw * s, y1 - y0 + (j < n - 1 ? 0.5 : 0));
  }
}
function quadPts(g, c, pts) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}

// ---------- Surfaces, painted in world numbers on a front ----------
// The wet: darker under the high-water mark, slime in a ragged band at it, weed hanging; the mark itself a thin pale tide line.
function wet(g, xa, xb, ya, yb, s) {
  if (yb <= HIGH - 6) return;
  const top = (x) => HIGH + (vn(x / 23, s) - 0.5) * 3;
  // Nov 30: the mark is up by the vault now (his entrance's flood), so most faces sit wholly under it: lighter there, or the basin goes black.
  g.fillStyle = ya > HIGH + 20 ? 'rgba(10,14,10,.26)' : 'rgba(10,14,10,.42)';
  g.beginPath();
  for (let x = xa; x <= xb + 3; x += 3) g.lineTo(x, Math.max(ya, top(x)));
  g.lineTo(xb + 3, yb);
  g.lineTo(xa, yb);
  g.fill();
  g.fillStyle = rgb(SLIME, 0.55);
  g.beginPath();
  for (let x = xa; x <= xb + 3; x += 3) g.lineTo(x, Math.max(ya, top(x)));
  for (let x = xb + 3; x >= xa; x -= 3) g.lineTo(x, Math.max(ya, top(x) + 5 + 7 * vn(x / 9, s + 1)));
  g.fill();
  for (let x = xa + 2; x < xb; x += 3 + h2(x, s) * 5) {
    if (vn(x / 15, s + 2) < 0.62) continue;
    const len = 6 + h2(x, s + 3) * 16;
    curve(g, rgb(blend(SLIME, [52, 70, 38], h2(x, s + 4)), 0.6), 0.9, x, top(x) + 6, x + 1.5, top(x) + len * 0.5, x - 0.5, top(x) + len);
  }
  for (let x = xa; x < xb; x += 5) if (vn(x / 31, s + 5) > 0.4) seg(g, 'rgba(206,222,190,.35)', 0.8, [[x, top(x) - 0.4], [x + 5, top(x + 5) - 0.4]]);
  // Still running wet: dark streaks down from the mark.
  for (let x = xa + h2(s, 7) * 20; x < xb; x += 14 + h2(x, s + 6) * 26) {
    g.fillStyle = vgrad(g, HIGH, Math.min(yb, HIGH + 60), [[0, 'rgba(6,10,8,.3)'], [1, 'rgba(6,10,8,0)']]);
    g.fillRect(x, HIGH + 4, 2 + h2(x, s + 8) * 3, Math.min(yb, HIGH + 60) - HIGH);
  }
}
// Timber: boards along x (a beam or a deck's fascia) or a post's grain down it; tarred, wet, bolted.
function timber(g, xa, xb, ya, yb, s, o = {}) {
  g.save();
  g.beginPath();
  g.rect(xa, ya - 1, xb - xa, yb - ya + 2);
  g.clip();
  timberIn(g, xa, xb, ya, yb, s, o);
  g.restore();
}
function timberIn(g, xa, xb, ya, yb, s, o) {
  const v = o.vertical;
  g.fillStyle = rgb(TB[0]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  const r = seeded(Math.abs(Math.round(s * 7)) + 3);
  if (v) {
    const c = blend(TB[1], TB[2], 0.3 + h2(s, 1) * 0.4);
    g.fillStyle = rgb(c);
    g.fillRect(xa + 0.8, ya, xb - xa - 1.6, yb - ya);
    for (let x = xa + 1.6; x < xb - 1; x += 1.6 + r() * 1.4) seg(g, rgb(blend(c, TB[0], 0.4 + r() * 0.3), 0.6), 0.6, [[x, ya], [x + (r() - 0.5), (ya + yb) / 2], [x, yb]]);
    g.fillStyle = 'rgba(255,226,180,.14)';
    g.fillRect(xa + 1, ya, 1.2, yb - ya);
    g.fillStyle = 'rgba(6,4,2,.35)';
    g.fillRect(xb - 2.2, ya, 1.4, yb - ya);
    for (let y = ya + 10 + r() * 30; y < yb - 6; y += 40 + r() * 60) ell(g, 'rgba(14,10,6,.55)', (xa + xb) / 2 + (r() - 0.5) * 2, y, 1.4, 2.4);
  } else {
    const rows = Math.max(1, Math.round((yb - ya) / (o.plank ?? 9)));
    const h = (yb - ya) / rows;
    for (let k = 0; k < rows; k++) {
      const y0 = ya + k * h;
      for (let x = xa - r() * 60; x < xb; ) {
        const w = 40 + r() * 70;
        const c = blend(TB[1], TB[2], 0.25 + r() * 0.5);
        g.fillStyle = rgb(c);
        g.fillRect(x + 0.7, y0 + 0.7, w - 1.4, h - 1.4);
        for (let j = 0; j < 3; j++) {
          const gy = y0 + 1.5 + r() * (h - 3);
          seg(g, rgb(blend(c, TB[0], 0.45), 0.5), 0.6, [[x + 2, gy], [x + w * 0.5, gy + (r() - 0.5) * 1.4], [x + w - 2, gy]]);
        }
        g.fillStyle = rgb(blend(c, [255, 232, 196], 0.14));
        g.fillRect(x + 0.7, y0 + 0.7, w - 1.4, 1);
        if (r() < 0.5) {
          ell(g, rgb(IRON[0]), x + 4, y0 + h / 2, 1.3, 1.3);
          ell(g, rgb(IRON[0]), x + w - 4, y0 + h / 2, 1.3, 1.3);
          g.fillStyle = vgrad(g, y0 + h / 2, y0 + h / 2 + 14, [[0, rgb(RUST, 0.35)], [1, rgb(RUST, 0)]]);
          g.fillRect(x + 3.4, y0 + h / 2, 1.4, 14);
        }
        x += w;
      }
    }
    g.fillStyle = 'rgba(6,4,2,.4)';
    g.fillRect(xa, yb - 2, xb - xa, 2);
  }
  wet(g, xa, xb, ya, yb, s);
}
// Iron: dark plate with rust bleeding down from its rivets.
function iron(g, xa, xb, ya, yb, s) {
  g.fillStyle = rgb(IRON[1]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  g.fillStyle = 'rgba(200,190,170,.16)';
  g.fillRect(xa, ya, xb - xa, 1);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(xa, yb - 1.5, xb - xa, 1.5);
  for (let x = xa + 4; x < xb - 2; x += 9) {
    ell(g, rgb(IRON[3]), x, ya + 3, 0.9, 0.9);
    if (h2(x, s) < 0.4) {
      g.fillStyle = vgrad(g, ya + 3, yb + 10, [[0, rgb(RUST, 0.5)], [1, rgb(RUST, 0)]]);
      g.fillRect(x - 0.7, ya + 3, 1.4, yb - ya + 6);
    }
  }
}
// Brick: Area 11's own, then the wet and the slime.
function brick(g, xa, xb, ya, yb, s) {
  brickWall(g, xa, xb, ya, yb, s, { render: 0 });
  g.fillStyle = vgrad(g, ya, yb, [[0, 'rgba(255,222,176,.05)'], [0.5, 'rgba(8,5,3,0)'], [1, 'rgba(8,5,3,.4)']]);
  g.fillRect(xa, ya, xb - xa, yb - ya);
  wet(g, xa, xb, ya, yb, s);
}

// ---------- A block in perspective ----------
// o: { x0, x1, yt, yb, zf, zb, front(g, xa, xb, yt, yb), top(g, a, b, T) }. The side the camera sees is the front carried round the corner
// (painted on past the end by its depth and laid on the side in thin strips), shaded; then the top; then the front.
function block(g, vx, q, o) {
  const zf = o.zf ?? -DZ;
  const zb = o.zb ?? DZ;
  const d = zb - zf;
  const box = [o.x0 - d - 2, o.yt - (o.over ?? 4), o.x1 - o.x0 + 2 * d + 4, o.yb - o.yt + (o.over ?? 4) + 2];
  const tex = off(box, q, (t) => o.front(t, box[0], box[0] + box[2], o.yt, o.yb));
  const right = vx > o.x1;
  const left = vx < o.x0;
  if ((right || left) && !o.noSide) {
    const ex = right ? o.x1 : o.x0;
    const n = Math.max(3, Math.ceil(d / 3));
    for (let i = 0; i < n; i++) {
      const z0 = zf + (d * i) / n;
      const z1 = zf + (d * (i + 1)) / n;
      const zm = (z0 + z1) / 2;
      const u0 = z0 - zf;
      const u1 = z1 - zf;
      const sx = right ? ex + u0 : ex - u1;
      const X0 = P(vx, ex, 0, right ? z0 : z1)[0];
      const X1 = P(vx, ex, 0, right ? z1 : z0)[0];
      const Ya = P(vx, ex, box[1], zm)[1];
      const Yb = P(vx, ex, box[1] + box[3], zm)[1];
      g.drawImage(tex, (sx - box[0]) * q, 0, (u1 - u0) * q, tex.height, Math.min(X0, X1), Ya, Math.abs(X1 - X0) + 0.6, Yb - Ya);
    }
    const a = P(vx, ex, o.yt, zf);
    const b = P(vx, ex, o.yt, zb);
    const c = P(vx, ex, o.yb, zb);
    const e = P(vx, ex, o.yb, zf);
    quadPts(g, `rgba(6,8,12,${o.dark ?? (right ? 0.22 : 0.3)})`, [a, b, c, e]);
    // The near corner softened, never a ruled line.
    quadPts(g, 'rgba(255,230,190,.06)', [a, P(vx, ex, o.yt, zf + d * 0.15), P(vx, ex, o.yb, zf + d * 0.15), e]);
  }
  if (o.top) {
    const w = o.x1 - o.x0;
    const t = off([o.x0, 0, w, d], q, (x) => o.top(x, o.x0, o.x1, d));
    t.box = [o.x0, 0, w, d];
    topAt(g, vx, t, o.yt, zf, zb, Math.max(4, Math.round(d / 2)));
  }
  onPlane(g, vx, zf, () => g.drawImage(tex, (o.x0 - box[0]) * q, 0, (o.x1 - o.x0) * q, tex.height, o.x0, box[1], o.x1 - o.x0, box[3]));
}
const post = (g, vx, q, x, w, yt, yb, z, s, wood = true) =>
  block(g, vx, q, { x0: x - w / 2, x1: x + w / 2, yt, yb, zf: z - w / 2, zb: z + w / 2, front: (t, a, b, ya, yb2) => (wood ? timber(t, a, b, ya, yb2, s, { vertical: true }) : iron(t, a, b, ya, yb2, s)), top: wood ? (t, a, b, T) => {
    t.fillStyle = rgb(TB[2]);
    t.fillRect(a, 0, b - a, T);
    ell(t, rgb(TB[1]), (a + b) / 2, T / 2, (b - a) * 0.3, T * 0.3);
  } : null });

// ---------- Tops, seen from above (row 0 the back) ----------
// Deck boards across the jetty, gaps between, worn and wet down the middle, nail rows, grime at the back.
function deckTop(g, a, b, T, s) {
  const r = seeded(s);
  g.fillStyle = rgb(TB[0]);
  g.fillRect(a, 0, b - a, T);
  for (let x = a; x < b; ) {
    const w = 8 + r() * 4;
    const c = blend(TB[2], TB[3], r() * 0.5);
    g.fillStyle = vgrad(g, 0, T, [[0, rgb(blend(c, TB[0], 0.5))], [0.45, rgb(c)], [1, rgb(blend(c, [255, 236, 200], 0.12))]]);
    g.fillRect(x + 0.6, 0, w - 1.2, T);
    seg(g, rgb(blend(c, TB[0], 0.35), 0.6), 0.6, [[x + w * 0.4, 0], [x + w * 0.45, T]]);
    ell(g, rgb(IRON[0], 0.8), x + w / 2, 4, 0.8, 0.6);
    ell(g, rgb(IRON[0], 0.8), x + w / 2, T - 4, 0.8, 0.6);
    if (r() < 0.06) {
      g.fillStyle = 'rgba(6,4,2,.8)';
      g.fillRect(x + 0.6, T * 0.3, w - 1.2, T * 0.25);
    }
    x += w;
  }
  for (let x = a + r() * 20; x < b; x += 16 + r() * 22) ell(g, 'rgba(30,36,30,.35)', x, T * (0.4 + r() * 0.3), 6 + r() * 14, 2 + r() * 2);
  g.fillStyle = vgrad(g, 0, 9, [[0, 'rgba(10,8,6,.6)'], [1, 'rgba(10,8,6,0)']]);
  g.fillRect(a, 0, b - a, 9);
  g.fillStyle = vgrad(g, T - 6, T, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(255,240,210,.45)']]);
  g.fillRect(a, T - 6, b - a, 6);
}
// Planks along the length (a beam's walkway, the staging's deck).
function plankTop(g, a, b, T, s) {
  const r = seeded(s);
  const n = Math.max(2, Math.round(T / 7));
  for (let k = 0; k < n; k++) {
    const y0 = (k * T) / n;
    const c = blend(TB[2], TB[3], 0.15 + r() * 0.5);
    g.fillStyle = rgb(blend(c, TB[0], 0.35 * (1 - k / n)));
    g.fillRect(a, y0, b - a, T / n);
    g.fillStyle = 'rgba(6,4,2,.6)';
    g.fillRect(a, y0, b - a, 0.7);
    for (let x = a + r() * 50; x < b; x += 40 + r() * 60) seg(g, 'rgba(6,4,2,.6)', 0.8, [[x, y0], [x, y0 + T / n]]);
  }
  g.fillStyle = vgrad(g, T - 5, T, [[0, 'rgba(255,240,210,0)'], [1, 'rgba(255,240,210,.45)']]);
  g.fillRect(a, T - 5, b - a, 5);
}
// The stall's tarred roof: felt in strips over boards, battens, a patch, its ridge low at the back.
function roofTop(g, a, b, T) {
  g.fillStyle = vgrad(g, 0, T, [[0, '#14110e'], [0.5, '#2a2520'], [1, '#3c352c']]);
  g.fillRect(a, 0, b - a, T);
  for (let x = a + 14; x < b; x += 22) seg(g, 'rgba(0,0,0,.5)', 1.6, [[x, 0], [x, T]]);
  for (let x = a + 15; x < b; x += 22) seg(g, 'rgba(255,240,210,.12)', 0.7, [[x, 0], [x, T]]);
  fillPts(g, 'rgba(70,62,50,.6)', [[a + 60, 8], [a + 84, 7], [a + 86, 20], [a + 58, 21]]);
  g.fillStyle = 'rgba(255,240,210,.2)';
  g.fillRect(a, T - 3, b - a, 3);
}

// ---------- The far wall, the side walls, the water's floor ----------
// The far wall, in its own plane (z 300) in plane numbers: the culvert in the middle, two lesser drain mouths, pilasters and string courses,
// the vault's end ring, his nets and floats hung on it, a ladder, the tide lines. Darker and cooler than anything you stand on.
const CULVERT = { x: 480, w: 230, top: 210 };
function farWall(g, xa, xb, ya) {
  brickWall(g, xa, xb, ya, WATER_Y + 4, 41, { render: 1 });
  const r = seeded(77);
  // Pilasters at the piers' lines and string courses: a tall face is built, not tiled.
  for (const x of [-180, 150, 810, 1140]) {
    g.fillStyle = 'rgba(255,222,180,.06)';
    g.fillRect(x, ya, 44, WATER_Y - ya);
    seg(g, 'rgba(10,6,4,.45)', 4, [[x + 46, ya], [x + 46, WATER_Y]]);
  }
  for (const y of [120, 300]) {
    g.fillStyle = 'rgba(8,5,3,.45)';
    g.fillRect(xa, y + 8, xb - xa, 6);
    g.fillStyle = rgb(blend(STONE[2], BR[1], 0.4));
    g.fillRect(xa, y, xb - xa, 8);
    g.fillStyle = 'rgba(255,240,214,.25)';
    g.fillRect(xa, y, xb - xa, 1);
  }
  // The vault's end ring: two courses of brick on edge round a half circle, the wall inside it darker.
  const cx = 480;
  const rr = 620;
  const cy = 300;
  g.save();
  g.beginPath();
  g.arc(cx, cy, rr, Math.PI, 0);
  g.closePath();
  g.fillStyle = 'rgba(6,6,8,.35)';
  g.fill();
  g.restore();
  for (let a = Math.PI; a < TAU; a += 0.018) {
    for (const [k, w] of [[0, 18], [20, 14]]) {
      const c = blend(BR[1], BR[h2(a * 100, k) < 0.5 ? 0 : 2], 0.4);
      g.save();
      g.translate(cx + Math.cos(a) * (rr + k), cy + Math.sin(a) * (rr + k));
      g.rotate(a + Math.PI / 2);
      g.fillStyle = rgb(c);
      g.fillRect(-5, -w, 9.4, w - 1);
      g.restore();
    }
  }
  // The culvert: a deep arched mouth, its ring of headers, the dark inside going back to a faint far light, its lip slimed.
  const { x, w, top } = CULVERT;
  const hw = w / 2;
  const mouth = (gg) => {
    gg.beginPath();
    gg.moveTo(x - hw, WATER_Y + 4);
    gg.lineTo(x - hw, top + hw);
    gg.arc(x, top + hw, hw, Math.PI, 0);
    gg.lineTo(x + hw, WATER_Y + 4);
    gg.closePath();
  };
  g.save();
  mouth(g);
  g.fillStyle = vgrad(g, top, WATER_Y, [[0, '#050505'], [1, '#0c1210']]);
  g.fill();
  g.clip();
  for (let k = 1; k < 6; k++) {
    const s = 1 - k * 0.14;
    g.strokeStyle = `rgba(90,70,52,${(0.28 - k * 0.04).toFixed(3)})`;
    g.lineWidth = 6 * s;
    g.beginPath();
    g.moveTo(x - hw * s, WATER_Y);
    g.lineTo(x - hw * s, top + hw + (1 - s) * 140);
    g.arc(x, top + hw + (1 - s) * 140, hw * s, Math.PI, 0);
    g.lineTo(x + hw * s, WATER_Y);
    g.stroke();
  }
  glow(g, '120,150,120', x, WATER_Y - 60, 50, 0.3, 40);
  g.restore();
  for (let a = Math.PI; a <= TAU + 0.01; a += 0.075) {
    g.save();
    g.translate(x + Math.cos(a) * (hw + 9), top + hw + Math.sin(a) * (hw + 9));
    g.rotate(a + Math.PI / 2);
    g.fillStyle = rgb(blend(BR[2], BR[h2(a * 50) < 0.5 ? 0 : 3], 0.35));
    g.fillRect(-4.2, -9, 8, 18);
    g.restore();
  }
  // Two lesser mouths with their grilles, each with a stain down the wall.
  for (const [mx, my, mr] of [[150, 380, 34], [810, 380, 34]]) {
    g.fillStyle = vgrad(g, my, WATER_Y, [[0, 'rgba(60,74,40,.4)'], [1, 'rgba(60,74,40,0)']]);
    g.fillRect(mx - mr * 0.6, my, mr * 1.2, WATER_Y - my);
    ell(g, rgb(BR[0]), mx, my, mr + 7, mr + 7);
    ell(g, '#060606', mx, my, mr, mr);
    g.strokeStyle = rgb(IRON[2]);
    g.lineWidth = 2.2;
    for (let k = -3; k <= 3; k++) {
      const gx = mx + k * mr * 0.27;
      const hy = Math.sqrt(Math.max(0, mr * mr - (gx - mx) ** 2));
      g.beginPath();
      g.moveTo(gx, my - hy);
      g.lineTo(gx, my + hy);
      g.stroke();
    }
  }
  // An iron ladder up the wall, his nets hung on pegs, a string of floats.
  for (const lx of [300, 318]) seg(g, rgb(IRON[2]), 2, [[lx, 140], [lx, WATER_Y]]);
  for (let y = 150; y < WATER_Y; y += 14) seg(g, rgb(IRON[2]), 1.6, [[300, y], [318, y]]);
  for (const [nx, ny, nw] of [[600, 150, 120], [-60, 160, 140], [990, 150, 120]]) {
    for (let k = 0; k < 9; k++) {
      const u = k / 8;
      curve(g, rgb(HEMP, 0.35), 1, nx + u * nw, ny, nx + u * nw + 6, ny + 70, nx + u * nw * 0.9 + 10, ny + 130);
    }
    for (let k = 0; k < 6; k++) {
      const y = ny + 20 + k * 20;
      curve(g, rgb(HEMP, 0.25), 0.8, nx, y, nx + nw / 2, y + 12, nx + nw, y);
    }
    seg(g, rgb(TB[1]), 3, [[nx - 6, ny], [nx + nw + 6, ny]]);
    for (let k = 0; k < 5; k++) ell(g, '#8a5a30', nx + 10 + k * (nw / 5), ny + 3, 4, 3);
  }
  // The tide lines: the great flood's at the mark, his fights' lesser ones under it.
  for (const [ty, a] of [[HIGH + 10, 0.3], [HIGH + 90, 0.16], [HIGH + 180, 0.12]]) {
    g.fillStyle = `rgba(14,20,12,${a})`;
    g.beginPath();
    for (let x2 = xa; x2 <= xb + 8; x2 += 8) g.lineTo(x2, ty + (vn(x2 / 40, ty) - 0.5) * 6);
    g.lineTo(xb + 8, WATER_Y + 4);
    g.lineTo(xa, WATER_Y + 4);
    g.fill();
  }
  void r;
}
// A side wall's face, painted flat (its plane x is the wall's line; u runs from the back (0) forward), courses level.
function sideWallFace(g, u0, u1, ya, s) {
  brickWall(g, u0, u1, ya, WATER_Y + 4, s, { render: 1 });
  for (const y of [120, 300]) {
    g.fillStyle = rgb(blend(STONE[2], BR[1], 0.4));
    g.fillRect(u0, y, u1 - u0, 8);
    g.fillStyle = 'rgba(8,5,3,.45)';
    g.fillRect(u0, y + 8, u1 - u0, 6);
  }
  for (const [ty, a] of [[HIGH + 10, 0.3], [HIGH + 130, 0.16]]) {
    g.fillStyle = `rgba(14,20,12,${a})`;
    g.fillRect(u0, ty, u1 - u0, WATER_Y + 4 - ty);
  }
}
// The basin's side walls, from the far wall forward past the screen, in strips (each its depth), the brick's courses converging on the eye.
function sideWall(g, vx, q, X, top) {
  const z0 = BACK_Z;
  const z1 = -140;
  const L = z0 - z1;
  const tex = off([0, top, L, WATER_Y + 4 - top], q * 0.75, (t) => sideWallFace(t, 0, L, top, X > 480 ? 53 : 59));
  const n = 60;
  for (let i = 0; i < n; i++) {
    const za = z0 - (L * i) / n;
    const zb = z0 - (L * (i + 1)) / n;
    const zm = (za + zb) / 2;
    const xa = P(vx, X, 0, za)[0];
    const xb = P(vx, X, 0, zb)[0];
    const ya = P(vx, X, top, zm)[1];
    const yb = P(vx, X, WATER_Y + 4, zm)[1];
    g.drawImage(tex, (i / n) * tex.width, 0, tex.width / n + 1, tex.height, Math.min(xa, xb), ya, Math.abs(xb - xa) + 0.8, yb - ya);
  }
  // Darker going back, lighter where the lamps reach the near end.
  const corner = (z, y) => P(vx, X, y, z);
  quadPts(g, 'rgba(6,8,10,.35)', [corner(z0, top), corner(z1, top), corner(z1, WATER_Y + 4), corner(z0, WATER_Y + 4)]);
}

// ---------- His things on the play line ----------
const jettyFront = (t, a, b, yt, yb) => {
  timber(t, a, b, yt - 4, yt + 6, 11, { plank: 10 });
  timber(t, a, b, yt + 6, yb, 12, { plank: 7 });
};
function drawJetty(g, vx, q) {
  const { x, y, w } = JETTY;
  // Cross-bracing at the back, then the brick piers down into the water, then the deck.
  for (let k = 0; k < 2; k++) {
    const xa = x + 16 + k * (w / 2);
    onPlane(g, vx, 12, () => {
      seg(g, rgb(TB[0]), 5, [[xa, y + 16], [xa + w / 2 - 32, WATER_Y]]);
      seg(g, rgb(TB[0]), 5, [[xa + w / 2 - 32, y + 16], [xa, WATER_Y]]);
      seg(g, rgb(TB[2], 0.5), 1, [[xa, y + 15], [xa + w / 2 - 32, WATER_Y - 1]]);
    });
  }
  for (const px of [x + 6, x + w / 2 - 15, x + w - 36]) block(g, vx, q, { x0: px, x1: px + 30, yt: y + 12, yb: WATER_Y + 30, zf: -13, zb: 13, front: (t, a, b, yt, yb) => brick(t, a, b, yt, yb, px), top: null });
  block(g, vx, q, { x0: x, x1: x + w, yt: y, yb: y + 14, front: jettyFront, top: (t, a, b, T) => deckTop(t, a, b, T, 31) });
}
// The deck's rail at its back edge (docs/2.5d.md), broken where the stall stands.
function jettyRail(g, vx) {
  const { x, y, w } = JETTY;
  onPlane(g, vx, DZ - 2, () => {
    const posts = [x + 8, (x + STALL.x) / 2 + 3, STALL.x - 2, STALL.x + STALL.w + 2, (STALL.x + STALL.w + x + w) / 2 - 3, x + w - 8];
    for (const px of posts) {
      g.fillStyle = rgb(TB[0]);
      g.fillRect(px - 3, y - 31, 6, 31);
      g.fillStyle = rgb(TB[2], 0.6);
      g.fillRect(px - 3, y - 31, 1.4, 31);
    }
    for (const [a, b] of [[posts[0], posts[2]], [posts[3], posts[5]]]) {
      for (const [h, t] of [[33, 4.5], [17, 3]]) {
        g.fillStyle = rgb(TB[1]);
        g.fillRect(a - 3, y - h, b - a + 6, t);
        g.fillStyle = 'rgba(255,230,190,.2)';
        g.fillRect(a - 3, y - h, b - a + 6, 1);
      }
    }
    // His bollards and a coil of line by them.
    for (const bx of [x + 30, x + w - 30]) {
      fillPts(g, rgb(IRON[1]), [[bx - 6, y], [bx - 5, y - 12], [bx - 7, y - 15], [bx + 7, y - 15], [bx + 5, y - 12], [bx + 6, y]]);
      g.fillStyle = 'rgba(220,200,170,.2)';
      g.fillRect(bx - 5, y - 15, 2, 15);
    }
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = rgb(blend(HEMP, TB[1], 0.2 + k * 0.1));
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x + w - 56, y - 3 - k * 1.6, 11 - k, 3.4, 0, 0, TAU);
      g.stroke();
    }
  });
}
// What stands at the jetty's back, behind the play line (z DZ - 5): a barrel of salt, his fish crates stacked, a bait pail. Contact shadows.
function barrel(g, x, y, s) {
  ell(g, 'rgba(6,4,2,.45)', x, y, 15, 2.6);
  const w = 12;
  const h = 26;
  fillPts(g, '#0b0a0a', [[x - w - 1.5, y], [x - w - 3.5, y - h / 2], [x - w - 1.5, y - h - 1], [x + w + 1.5, y - h - 1], [x + w + 3.5, y - h / 2], [x + w + 1.5, y]]);
  for (let k = -3; k <= 3; k++) {
    const c = blend(TB[2], TB[3], 0.2 + h2(k, s) * 0.5);
    const xa = x + (k / 3.5) * w;
    fillPts(g, rgb(blend(c, TB[0], Math.abs(k) * 0.08)), [[xa - 1.8, y - 0.5], [xa * 1 - 2.6 * Math.sign(k) * 0.5 - 1.8, y - h / 2], [xa - 1.8, y - h], [xa + 1.6, y - h], [xa + 1.6 + 1.3 * Math.sign(k), y - h / 2], [xa + 1.6, y - 0.5]]);
  }
  for (const hy of [4, h / 2, h - 4]) seg(g, rgb(IRON[1]), 2, [[x - w - (hy === h / 2 ? 3 : 1.5), y - hy], [x + w + (hy === h / 2 ? 3 : 1.5), y - hy]]);
  ell(g, rgb(TB[3]), x, y - h, w + 0.5, 3);
  ell(g, 'rgba(230,226,210,.5)', x, y - h - 0.5, w - 3, 1.8);
}
function crate(g, x, y, w, h, s) {
  g.fillStyle = 'rgba(6,4,2,.4)';
  g.fillRect(x - 2, y - 1, w + 4, 3);
  g.fillStyle = '#0b0a0a';
  g.fillRect(x - 1, y - h - 1, w + 2, h + 2);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = rgb(blend(TB[2], TB[3], h2(k, s) * 0.6));
    g.fillRect(x, y - h + (k * h) / 3 + 0.6, w, h / 3 - 1.2);
  }
  g.fillStyle = 'rgba(255,236,200,.22)';
  g.fillRect(x, y - h, w, 1);
  seg(g, 'rgba(10,6,4,.6)', 1, [[x + 3, y - h + 3], [x + w - 3, y - 3]]);
}
function jettyDress(g, vx) {
  const { x, y, w } = JETTY;
  onPlane(g, vx, DZ - 5, () => {
    barrel(g, x + 48, y, 1);
    crate(g, x + w - 76, y, 34, 16, 2);
    crate(g, x + w - 70, y - 16, 28, 14, 3);
    fillPts(g, rgb(IRON[2]), [[x + 66, y], [x + 68, y - 12], [x + 82, y - 12], [x + 84, y]]);
    ell(g, 'rgba(150,170,150,.6)', x + 75, y - 12, 7, 1.6);
  });
}

// His gutting stall: back posts and its plank back with shelves, the table, the knives; then the roof; the front posts come after the deck.
function stallBack(g, vx, q) {
  const { x, y, w } = STALL;
  const base = JETTY.y;
  onPlane(g, vx, 14, () => {
    timber(g, x + 2, x + w - 2, y + 8, base, 21, { plank: 8 });
    g.fillStyle = 'rgba(6,4,2,.45)';
    g.fillRect(x + 2, y + 8, w - 4, base - y - 8);
    // Shelves: jars, a tin, a bait tub, a whetstone.
    for (const sy of [y + 26, y + 44]) {
      g.fillStyle = rgb(TB[2]);
      g.fillRect(x + 10, sy, w - 20, 3);
      for (let k = 0; k < 6; k++) {
        const jx = x + 18 + k * 17 + h2(k, sy) * 4;
        const jh = 6 + h2(k, sy + 1) * 5;
        g.fillStyle = h2(k, sy + 2) < 0.5 ? 'rgba(120,140,110,.7)' : 'rgba(150,110,70,.75)';
        g.fillRect(jx, sy - jh, 7, jh);
        g.fillStyle = 'rgba(240,240,220,.3)';
        g.fillRect(jx + 1, sy - jh + 1, 1.2, jh - 2);
      }
    }
    // Knives and a gaff on a rail.
    for (let k = 0; k < 4; k++) {
      const kx = x + 24 + k * 9;
      seg(g, '#c8c2b4', 1.2, [[kx, y + 54], [kx, y + 62]]);
      seg(g, rgb(TB[0]), 2, [[kx, y + 50], [kx, y + 54]]);
    }
    curve(g, rgb(IRON[2]), 1.6, x + w - 30, y + 48, x + w - 20, y + 50, x + w - 24, y + 62);
  });
  // The table across the back, a fish on it and a pail under it.
  block(g, vx, q, { x0: x + 14, x1: x + w - 14, yt: base - 22, yb: base - 18, zf: 6, zb: 14, front: (t, a, b, yt, yb) => timber(t, a, b, yt, yb, 23, { plank: 4 }), top: (t, a, b, T) => plankTop(t, a, b, T, 24) });
  onPlane(g, vx, 10, () => {
    for (const lx of [x + 18, x + w - 18]) {
      g.fillStyle = rgb(TB[0]);
      g.fillRect(lx - 2, base - 18, 4, 18);
    }
    fillPts(g, '#7c8a86', [[x + 40, base - 23], [x + 52, base - 26], [x + 66, base - 24], [x + 72, base - 28], [x + 72, base - 20], [x + 66, base - 23], [x + 52, base - 21]]);
    g.fillStyle = 'rgba(230,236,226,.4)';
    g.fillRect(x + 46, base - 25, 18, 1);
    fillPts(g, rgb(IRON[2]), [[x + 84, base], [x + 86, base - 12], [x + 100, base - 12], [x + 102, base]]);
  });
  for (const px of [x + 4, x + w - 4]) post(g, vx, q, px, 6, y + 8, base, 11, px);
}
function stallRoof(g, vx, q) {
  const { x, y, w } = STALL;
  block(g, vx, q, { x0: x, x1: x + w, yt: y, yb: y + 10, front: (t, a, b, yt, yb) => {
    timber(t, a, b, yt - 4, yb, 25, { plank: 7 });
    t.fillStyle = 'rgba(10,8,6,.5)';
    t.fillRect(a, yt - 4, b - a, 2.5);
  }, top: roofTop });
  // The lantern hung under it, at its back.
  onPlane(g, vx, 8, () => lanternBody(g, x + w / 2, y + 14));
}
const stallFront = (g, vx, q) => {
  for (const px of [STALL.x + 4, STALL.x + STALL.w - 4]) post(g, vx, q, px, 6, STALL.y + 8, JETTY.y, -11, px + 5);
};
// A caged lantern: its hook, brass cap, glass and the cage over it (its flame is live).
function lanternBody(g, x, y) {
  seg(g, rgb(IRON[1]), 1.2, [[x, y - 6], [x, y]]);
  fillPts(g, '#5a4a30', [[x - 5, y + 4], [x, y], [x + 5, y + 4]]);
  g.fillStyle = 'rgba(255,214,140,.55)';
  g.fillRect(x - 4, y + 4, 8, 11);
  g.strokeStyle = rgb(IRON[0]);
  g.lineWidth = 1;
  for (const lx of [x - 4, x, x + 4]) {
    g.beginPath();
    g.moveTo(lx, y + 4);
    g.lineTo(lx, y + 15);
    g.stroke();
  }
  g.fillStyle = '#3c3020';
  g.fillRect(x - 5, y + 15, 10, 2.4);
}
// The hoist: a trestle at each end of the beam (front and back legs splayed), the beam and its walkway, the block and an empty hook.
function hoistLegs(g, vx, q, z) {
  const { x, y, w } = HOIST;
  for (const lx of [x + 6, x + w - 6]) {
    for (const k of [-1, 1]) {
      onPlane(g, vx, z, () => {
        const top = [lx, y + 12];
        const foot = [lx + k * 14, JETTY.y];
        seg(g, rgb(TB[0]), 6.5, [top, foot]);
        seg(g, rgb(TB[2]), 4.2, [[top[0] - 0.6, top[1]], [foot[0] - 0.6, foot[1]]]);
        seg(g, 'rgba(255,230,190,.18)', 1, [[top[0] - 2, top[1]], [foot[0] - 2, foot[1]]]);
      });
    }
    onPlane(g, vx, z, () => {
      seg(g, rgb(TB[1]), 4, [[lx - 10, y + 82], [lx + 10, y + 82]]);
      seg(g, 'rgba(255,230,190,.15)', 1, [[lx - 10, y + 80.5], [lx + 10, y + 80.5]]);
    });
  }
}
function hoistBeam(g, vx, q) {
  const { x, y, w } = HOIST;
  block(g, vx, q, { x0: x, x1: x + w, yt: y, yb: y + 13, front: (t, a, b, yt, yb) => {
    timber(t, a, b, yt - 3, yb, 41, { plank: 16 });
    for (let bx = a + 20; bx < b; bx += 48) {
      t.fillStyle = rgb(IRON[1]);
      t.fillRect(bx, yt + 1, 5, yb - yt - 2);
      ell(t, rgb(IRON[3]), bx + 2.5, yt + 4, 0.9, 0.9);
      ell(t, rgb(IRON[3]), bx + 2.5, yb - 4, 0.9, 0.9);
    }
  }, top: (t, a, b, T) => plankTop(t, a, b, T, 42) });
  onPlane(g, vx, 10, () => {
    const bx = x + w - 22;
    fillPts(g, rgb(IRON[1]), [[bx - 5, y + 14], [bx + 5, y + 14], [bx + 4, y + 28], [bx - 4, y + 28]]);
    ell(g, rgb(IRON[2]), bx, y + 21, 3, 3);
    for (let k = 0; k < 4; k++) ell(g, rgb(IRON[2]), bx, y + 31 + k * 4, 1.4, 2.2);
    curve(g, rgb(IRON[2]), 2, bx, y + 46, bx + 6, y + 52, bx + 1, y + 54);
  });
}
// The cage staging over your boat, the rack over his: piles front and back, a deck, cross-braces; cages stacked at its back, nets down its back.
function pileOf(g, vx, q, x, yt, z, s) {
  post(g, vx, q, x, 8, yt, WATER_Y + 30, z, s);
}
function stagingBack(g, vx, q, pl, s) {
  const xs = [pl.x + 6, pl.x + pl.w - 6];
  onPlane(g, vx, 14, () => {
    seg(g, rgb(TB[0]), 4, [[xs[0], pl.y + 14], [xs[1], pl.y + 120]]);
    seg(g, rgb(TB[0]), 4, [[xs[1], pl.y + 14], [xs[0], pl.y + 120]]);
    seg(g, rgb(TB[1]), 4, [[xs[0], pl.y + 120], [xs[1], pl.y + 120]]);
  });
  for (const px of xs) pileOf(g, vx, q, px, pl.y + 8, 14, px + s);
}
function stagingDeck(g, vx, q, pl, s) {
  block(g, vx, q, { x0: pl.x, x1: pl.x + pl.w, yt: pl.y, yb: pl.y + 10, front: (t, a, b, yt, yb) => timber(t, a, b, yt - 3, yb, s, { plank: 6 }), top: (t, a, b, T) => plankTop(t, a, b, T, s + 1) });
}
// The front piles, drawn after the boats (they stand in front of them).
function stagingFront(g, vx, q, pl, s) {
  for (const px of [pl.x + 6, pl.x + pl.w - 6]) pileOf(g, vx, q, px, pl.y + 10, -14, px + s + 3);
}
// A fish-trap cage: an iron box of mesh, a funnel in its face, a cork float tied on.
function cage(g, x, y, w, h, s) {
  g.fillStyle = 'rgba(10,10,10,.35)';
  g.fillRect(x, y - h, w, h);
  g.strokeStyle = 'rgba(150,146,134,.5)';
  g.lineWidth = 0.6;
  for (let k = 3; k < w; k += 4) {
    g.beginPath();
    g.moveTo(x + k, y - h);
    g.lineTo(x + k, y);
    g.stroke();
  }
  for (let k = 3; k < h; k += 4) {
    g.beginPath();
    g.moveTo(x, y - k);
    g.lineTo(x + w, y - k);
    g.stroke();
  }
  g.strokeStyle = rgb(IRON[0]);
  g.lineWidth = 1.8;
  g.strokeRect(x, y - h, w, h);
  g.strokeStyle = 'rgba(220,210,190,.3)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x, y - h);
  g.lineTo(x + w, y - h);
  g.stroke();
  ell(g, 'rgba(6,6,6,.7)', x + w / 2, y - h / 2, h * 0.24, h * 0.24);
  g.strokeStyle = 'rgba(150,146,134,.6)';
  g.beginPath();
  g.ellipse(x + w / 2, y - h / 2, h * 0.36, h * 0.36, 0, 0, TAU);
  g.stroke();
  if (h2(s, 3) < 0.6) {
    ell(g, '#9a6234', x + w - 4, y - h - 2, 3.4, 2.4);
    seg(g, rgb(HEMP, 0.7), 0.8, [[x + w - 4, y - h], [x + w - 6, y - h + 4]]);
  }
}
function cagesDressing(g, vx) {
  const { x, y } = CAGES;
  onPlane(g, vx, 11, () => {
    cage(g, x + 8, y, 44, 20, 1);
    cage(g, x + 56, y, 46, 20, 2);
    cage(g, x + 20, y - 20, 42, 18, 3);
    cage(g, x + 64, y - 20, 34, 16, 4);
  });
}
// The nets hung over the rack's back bar in deep folds, corks along their heads, leads along their feet.
function rackNets(g, vx) {
  const { x, y, w } = RACK;
  onPlane(g, vx, 13, () => {
    const foot = (u) => y + 92 + Math.sin(u * 9) * 8 + Math.sin(u * 23) * 3;
    g.fillStyle = 'rgba(40,36,26,.35)';
    g.beginPath();
    g.moveTo(x + 4, y + 8);
    for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(x + 4 + u * (w - 8), foot(u));
    g.lineTo(x + w - 4, y + 8);
    g.fill();
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      const xx = x + 4 + u * (w - 8);
      curve(g, rgb(HEMP, 0.42), 0.8, xx, y + 8, xx + Math.sin(k) * 4, (y + foot(u)) / 2, xx + Math.sin(k * 1.7) * 3, foot(u));
    }
    for (let j = 1; j < 9; j++) {
      g.strokeStyle = rgb(HEMP, 0.28);
      g.lineWidth = 0.7;
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.05) g.lineTo(x + 4 + u * (w - 8), y + 8 + (foot(u) - y - 8) * (j / 9) + Math.sin(u * 14 + j) * 1.5);
      g.stroke();
    }
    for (let u = 0.04; u < 1; u += 0.12) ell(g, '#9a6234', x + 4 + u * (w - 8), y + 10, 3.6, 2.4);
    for (let u = 0.06; u < 1; u += 0.14) ell(g, rgb(IRON[1]), x + 4 + u * (w - 8), foot(u) + 1, 2.2, 1.6);
  });
}
// The wall crane: its mast in the water against the left wall, the jib out from it, a brace under, the stay over, the block at its tip.
// Dec 10: the jib is no floor now; only the mast and its lamp are drawn (`arm` keeps the old picture).
function drawJib(g, vx, q, arm = false) {
  const { x, y, w } = JIB;
  const mx = x - 12;
  post(g, vx, q, mx, 14, y - 50, WATER_Y + 30, 0, 61);
  if (!arm) return onPlane(g, vx, 10, () => lanternBody(g, mx + 4, y - 40));
  onPlane(g, vx, -2, () => {
    seg(g, rgb(TB[0]), 6, [[mx + 4, y + 110], [x + 70, y + 12]]);
    seg(g, rgb(TB[2]), 3.6, [[mx + 4, y + 109], [x + 70, y + 11]]);
    seg(g, rgb(IRON[1]), 2, [[mx + 2, y - 44], [x + w - 6, y - 1]]);
    // The block and tackle at the tip, a hook down to the water's height of old.
    const tx = x + w - 10;
    fillPts(g, rgb(IRON[1]), [[tx - 4, y + 13], [tx + 4, y + 13], [tx + 3, y + 25], [tx - 3, y + 25]]);
    ell(g, rgb(IRON[2]), tx, y + 19, 2.4, 2.4);
    seg(g, rgb(HEMP, 0.85), 1.1, [[tx - 1, y + 25], [tx - 1, y + 76]]);
    seg(g, rgb(HEMP, 0.85), 1.1, [[tx + 1.5, y + 25], [tx + 1.5, y + 76]]);
    curve(g, rgb(IRON[2]), 2, tx, y + 76, tx + 6, y + 84, tx, y + 86);
  });
  block(g, vx, q, { x0: x, x1: x + w, yt: y, yb: y + 12, front: (t, a, b, yt, yb) => timber(t, a, b, yt - 3, yb, 62, { plank: 15 }), top: (t, a, b, T) => plankTop(t, a, b, T, 63) });
  onPlane(g, vx, 10, () => lanternBody(g, mx + 4, y - 40));
}
// The ledge under the drain mouth (Nov 29, Adrian: the "metal overhang catwalk" made white flooring like the drains' walks, here and on
// Area 13's road out): the drains' pale coping on a brick ledge built out of the wall behind, three corbel courses stepping back into it
// under the lip, its rail at the back, the lamp on its post.
const LEDGE_ZB = 20;
// `to`: where its brick ends (the fight: its floor's end; 0 on Area 13's road, where the drains' first walk is drawn in its place).
function drawGantry(g, vx, q, to = GANTRY.x + GANTRY.w) {
  const { x, y } = GANTRY;
  const w = to - x;
  const p = { x0: x, x1: x + w, y, rp: 0, w, u: 1, plain: true, dry: true };
  // `to` 0: Area 13's road, whose own walk is drawn here instead; only the lamp stays.
  if (to > x) {
  for (let k = 2; k >= 0; k--) {
    const yt = y + 40 + k * 9;
    block(g, vx, q, { x0: x, x1: x + w, yt, yb: yt + 10, zf: -DZ + 9 * (k + 1), zb: LEDGE_ZB, over: 0, front: (t, a, b, ya, yb) => {
      brick(t, a, b, ya - 4, yb + 4, 72 + k);
      t.fillStyle = `rgba(8,5,3,${0.08 + k * 0.1})`;
      t.fillRect(a, ya - 4, b - a, yb - ya + 8);
      t.fillStyle = 'rgba(255,230,190,.14)';
      t.fillRect(a, ya, b - a, 1);
    }, top: null, dark: 0.4 });
  }
  block(g, vx, q, { x0: x, x1: x + w, yt: y, yb: y + 42, zb: LEDGE_ZB, over: 10, front: (t, a, b, yt, yb) => brickFace(t, { ...p, x0: a }, a, b, yb), top: (t, a, b, T) => {
    // The back, where it runs into the wall: the same coping, grimy; the walked front is the drains' own.
    t.fillStyle = vgrad(t, 0, T - D, [[0, '#2a241c'], [1, '#6e6656']]);
    t.fillRect(a, 0, b - a, T - D);
    t.save();
    t.translate(0, T - D);
    brickTop(t, p);
    t.restore();
  } });
  onPlane(g, vx, DZ - 2, () => {
    for (const px of [x + 4, x + GANTRY.w / 2, x + GANTRY.w - 4]) seg(g, rgb(IRON[1]), 2.4, [[px, y], [px, y - 30]]);
    seg(g, rgb(IRON[1]), 2.4, [[x + 4, y - 30], [x + GANTRY.w - 4, y - 30]]);
    seg(g, rgb(IRON[1]), 1.6, [[x + 4, y - 16], [x + GANTRY.w - 4, y - 16]]);
    seg(g, 'rgba(210,200,180,.25)', 0.7, [[x + 4, y - 31], [x + GANTRY.w - 4, y - 31]]);
  });
  }
  onPlane(g, vx, 12, () => {
    // With no ledge under it (Dec 10), its post stands on an iron bracket out of the wall.
    if (to <= x) {
      const px = x + GANTRY.w - 10;
      seg(g, rgb(IRON[1]), 3, [[px - 16, y], [px + 6, y]]);
      seg(g, rgb(IRON[1]), 2.2, [[px + 4, y + 22], [px - 12, y + 1]]);
    }
    seg(g, rgb(IRON[1]), 3, [[x + GANTRY.w - 10, y], [x + GANTRY.w - 10, y - 46]]);
    curve(g, rgb(IRON[1]), 2.2, x + GANTRY.w - 10, y - 46, x + GANTRY.w - 10, y - 56, x + GANTRY.w - 22, y - 56);
    lanternBody(g, x + GANTRY.w - 22, y - 50);
  });
}
// The drain mouth in the right wall over the gantry, where you go out once he's absorbed: a round brick culvert end, dark, a trickle.
function drainMouth(g, vx, q) {
  block(g, vx, q, { x0: 790, x1: WALL_R + 20, yt: 30, yb: WATER_Y + 30, zf: LEDGE_ZB, zb: 80, over: 0, front: (t, a, b, yt, yb) => {
    brick(t, a, b, yt, yb, 97);
    t.fillStyle = 'rgba(14,18,24,.6)';
    t.fillRect(a, yt, b - a, yb - yt);
    t.fillStyle = vgrad(t, yt, yt + 80, [[0, 'rgba(6,6,8,.7)'], [1, 'rgba(6,6,8,0)']]);
    t.fillRect(a, yt, b - a, 80);
  }, dark: 0.5 });
  onPlane(g, vx, LEDGE_ZB, () => {
    const cx = 910;
    const cy = 118;
    ell(g, rgb(BR[0]), cx, cy, 52, 58);
    for (let a = 0; a < TAU; a += 0.16) {
      g.save();
      g.translate(cx + Math.cos(a) * 46, cy + Math.sin(a) * 52);
      g.rotate(a + Math.PI / 2);
      g.fillStyle = rgb(blend(BR[2], BR[h2(a * 31) < 0.5 ? 0 : 3], 0.4));
      g.fillRect(-4, -6, 8, 12);
      g.restore();
    }
    ell(g, '#050505', cx, cy, 38, 44);
    g.fillStyle = vgrad(g, cy + 30, GANTRY.y, [[0, 'rgba(60,74,40,.5)'], [1, 'rgba(60,74,40,0)']]);
    g.fillRect(cx - 10, cy + 40, 20, GANTRY.y - cy - 40);
  });
}
// Stone cradles the boats settle on, one near each end; wet to the top (they were under all along).
function cradles(g, vx, q) {
  for (const b of BOATS) {
    for (const cx of [b.x + 36, b.x + b.w - 56]) {
      block(g, vx, q, { x0: cx, x1: cx + 22, yt: b.y + 30, yb: WATER_Y + 30, zf: -9, zb: 9, front: (t, a, bb, yt, yb) => {
        t.fillStyle = rgb(STONE[1]);
        t.fillRect(a, yt, bb - a, yb - yt);
        for (let y = yt + 10; y < yb; y += 12) seg(t, rgb(STONE[0]), 1, [[a, y], [bb, y + (h2(y, cx) - 0.5) * 2]]);
        t.fillStyle = 'rgba(10,14,10,.5)';
        t.fillRect(a, yt, bb - a, yb - yt);
        t.fillStyle = rgb(SLIME, 0.6);
        t.fillRect(a, yt, bb - a, 4);
      }, top: null });
      // A timber chock on it, shaped to the hull.
      onPlane(g, vx, -9, () => {
        fillPts(g, rgb(TB[1]), [[cx - 2, b.y + 31], [cx + 24, b.y + 31], [cx + 22, b.y + 36], [cx, b.y + 36]]);
        g.fillStyle = 'rgba(255,230,190,.15)';
        g.fillRect(cx - 2, b.y + 31, 26, 1);
      });
    }
  }
}

// ---------- The backdrop and the water's floor ----------
const back = (vx, q, view) => {
  const key = `${Math.round(vx)},${q}`;
  if (back.key === key) return back.c;
  // The far wall in its plane; its x runs as wide as the plane needs to cover the screen.
  const s = sOf(BACK_Z);
  const xa = vx - (view.w / 2 + 200) / s;
  const xb = vx + (view.w / 2 + 200) / s;
  const ya = VY + (view.t - 100 - VY) / s;
  const wall = off([xa, ya, xb - xa, WATER_Y + 4 - ya], q * 0.75, (g) => farWall(g, xa, xb, ya));
  back.key = key;
  back.c = { wall, xa, ya, xb };
  return back.c;
};
function drawFar(g, vx, q, view, left, top, wide, tall) {
  const { wall, xa, ya, xb } = back(vx, q, view);
  const s = sOf(BACK_Z);
  const sy = (y) => VY + (y - VY) * s;
  const sx = (x) => vx + (x - vx) * s;
  const yWater = sy(WATER_Y);
  g.fillStyle = '#07090a';
  g.fillRect(left, top, wide, tall);
  g.drawImage(wall, sx(xa), sy(ya), (xb - xa) * s, (WATER_Y + 4 - ya) * s);
  // The water's floor from the far wall forward: dark, the wall upside down in it, broken into slow ripples, lighter toward the far wall.
  g.fillStyle = vgrad(g, yWater, WATER_Y + 60, [[0, '#18241f'], [0.5, '#0f1815'], [1, '#081010']]);
  g.fillRect(left, yWater, wide, WATER_Y + 80 - yWater);
  const depth = WATER_Y - yWater;
  // The wall mirrored under its foot, squashed (a plane seen from above), each band nudged sideways a little: slow ripples.
  const hw = WATER_Y + 4 - ya;
  const kk = wall.height / hw;
  const squash = 0.55;
  const rows = 28;
  g.globalAlpha = 0.28;
  for (let i = 0; i < rows; i++) {
    const d0 = (depth * i) / rows;
    const d1 = (depth * (i + 1)) / rows;
    const p0 = WATER_Y - d1 / (squash * s);
    const p1 = WATER_Y - d0 / (squash * s);
    if (p0 < ya) break;
    const Y0 = yWater + d0;
    const Y1 = yWater + d1;
    g.save();
    g.translate(0, Y0 + Y1);
    g.scale(1, -1);
    g.drawImage(wall, 0, (p0 - ya) * kk, wall.width, (p1 - p0) * kk, sx(xa) + Math.sin(i * 1.9) * 2.5 * (1 - i / rows), Y0, (xb - xa) * s, Y1 - Y0 + 0.6);
    g.restore();
  }
  g.globalAlpha = 1;
  // Long lit streaks on the water under the culvert's faint light and the lamps.
  for (let k = 0; k < 26; k++) {
    const y = yWater + depth * (0.05 + 0.9 * (k / 26) ** 1.4);
    const x = vx + (h2(k, 4) - 0.5) * 700;
    seg(g, `rgba(170,190,170,${(0.05 + 0.08 * h2(k, 5)).toFixed(3)})`, 0.8, [[x - 20 - h2(k, 6) * 40, y], [x + 20 + h2(k, 7) * 40, y]]);
  }
  // The side walls.
  sideWall(g, vx, q, WALL_L, VY + (view.t - 80 - VY) / sOf(-140));
  sideWall(g, vx, q, WALL_R, VY + (view.t - 80 - VY) / sOf(-140));
  // Two piers at the middle depth holding the vault, iron rings, rope; softer than the play line.
  for (const px of [120, 840]) {
    block(g, vx, q * 0.6, { x0: px - 34, x1: px + 34, yt: -300, yb: WATER_Y + 40, zf: MID_Z - 34, zb: MID_Z + 34, over: 0, front: (t, a, b, yt, yb) => {
      brick(t, a, b, yt, yb, px + 9);
      t.fillStyle = 'rgba(14,18,22,.38)';
      t.fillRect(a, yt, b - a, yb - yt);
    }, top: null });
    onPlane(g, vx, MID_Z - 35, () => {
      g.strokeStyle = rgb(IRON[2]);
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(px, HIGH + 30, 6, 7, 0, 0, TAU);
      g.stroke();
      curve(g, rgb(HEMP, 0.5), 1.4, px, HIGH + 37, px + (px < 480 ? 60 : -60), HIGH + 90, px + (px < 480 ? 130 : -130), WATER_Y);
    });
  }
}
// Haze over the backdrop so it sits behind the floors; blurred a little in place.
function soften(g, px) {
  const c = g.canvas;
  const t = canvas(c.width, c.height);
  const tg = t.getContext('2d');
  tg.filter = `blur(${(px * (g.getTransform().a || 1)).toFixed(2)}px)`;
  tg.drawImage(c, 0, 0);
  const m = g.getTransform();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'copy';
  g.drawImage(t, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.setTransform(m);
}

// ---------- The arena's picture (art.js bakeArena, handed in by client.js) ----------
let frontPiles = null;
// Everything standing in the basin, in a picture of its own as well (Nov 29): the flood's streams pour from the walls behind it, so they're
// drawn over the arena and then this is laid back over them where they fall (`drawStreams`).
let fore = null;
export function bakeFishery(g0, view, left, top, wide, tall, o = {}) {
  const vx = view.l + view.w / 2;
  const q = sharpOf(g0);
  drawFar(g0, vx, q, view, left, top, wide, tall);
  soften(g0, 1.6);
  g0.fillStyle = vgrad(g0, top, WATER_Y, [[0, 'rgba(8,10,14,.6)'], [0.55, 'rgba(14,20,22,.34)'], [1, 'rgba(12,18,18,.24)']]);
  g0.fillRect(left, top, wide, WATER_Y - top);
  drainMouth(g0, vx, q);
  const m = g0.getTransform();
  const fc = canvas(g0.canvas.width, g0.canvas.height);
  const g = fc.getContext('2d');
  g.setTransform(m);
  // Back to front: the backs of things, the high floors, then down to the jetty and the cradles.
  hoistLegs(g, vx, q, 11);
  stagingBack(g, vx, q, CAGES, 81);
  stagingBack(g, vx, q, RACK, 91);
  rackNets(g, vx);
  drawGantry(g, vx, q, o.ledgeTo ?? GANTRY.x);
  drawJib(g, vx, q);
  hoistBeam(g, vx, q);
  stagingDeck(g, vx, q, CAGES, 83);
  cagesDressing(g, vx);
  stagingDeck(g, vx, q, RACK, 93);
  stallBack(g, vx, q);
  drawJetty(g, vx, q);
  jettyRail(g, vx);
  jettyDress(g, vx);
  stallRoof(g, vx, q);
  stallFront(g, vx, q);
  hoistLegs(g, vx, q, -11);
  cradles(g, vx, q);
  g0.save();
  g0.setTransform(1, 0, 0, 1, 0, 0);
  g0.drawImage(fc, 0, 0);
  g0.restore();
  fore = { c: fc, a: m.a, d: m.d, e: m.e, f: m.f, vx };
  // The front piles go over the boats, so they're a picture of their own.
  frontPiles = [[CAGES, 85], [RACK, 95]].map(([pl, s]) => off([pl.x - 40, pl.y, pl.w + 80, WATER_Y + 50 - pl.y], q, (f) => stagingFront(f, vx, q, pl, s)));
  frontPiles.vx = vx;
}

// ---------- The boats (live: they settle and float) ----------
// A clinker boat seen from vx: its far gunwale, the floorboards (the floor, z ±12), the near side's strakes (tarred, one painted band, his
// red ochre, yours a faded grey-blue), the rounded ends. Baked once at rest; drawn moved down or up with the water.
const BEAM = 12;
function paintBoat(g, vx, b, i) {
  const { x, y, w } = b;
  const band = i === 0 ? [92, 108, 116] : [150, 70, 44];
  const sheer = (xx, z) => {
    const u = clamp01((xx - x) / w);
    const e = Math.max(0, Math.abs(u - 0.5) * 2 - 0.55) / 0.45;
    return y - 4 - 15 * e * e + (z > 0 ? -2 : 0);
  };
  // The keel rockers up into a raked stem and sternpost, so her ends come to a point at the sheer, never cut square.
  const keel = (xx) => {
    const u = (xx - x + 8) / (w + 16);
    const k = Math.max(0, 1 - (Math.abs(u - 0.5) * 2) ** 2.4) ** 0.6;
    return mix(sheer(xx, -1) + 1, y + 34, k);
  };
  const ends = [x - 8, x + w + 8];
  const xs = [];
  for (let xx = ends[0]; xx <= ends[1] + 0.1; xx += 4) xs.push(Math.min(xx, ends[1]));
  // Her beam narrows to nothing at the stem and the sternpost, so both gunwales meet there (a boat, not a box).
  const bp = (xx) => Math.sqrt(Math.max(0, 1 - Math.abs(((xx - ends[0]) / (ends[1] - ends[0])) * 2 - 1) ** 3));
  const far = xs.map((xx) => P(vx, xx, sheer(xx, 1), BEAM * bp(xx)));
  const nearTop = xs.map((xx) => P(vx, xx, sheer(xx, -1), -BEAM * bp(xx)));
  // Her inside: the far side's planking, then the floorboards, both kept within her gunwales.
  const inside = [...far, ...nearTop.slice().reverse()];
  quadPts(g, rgb(blend(TB[1], TB[0], 0.35)), inside);
  g.save();
  g.beginPath();
  inside.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  const farFoot = xs.map((xx) => P(vx, xx, y, BEAM * bp(xx)));
  quadPts(g, rgb(blend(TB[2], TB[1], 0.4)), [...far, ...farFoot.slice().reverse()]);
  for (let xx = x + 14; xx < x + w - 10; xx += 16) seg(g, rgb(TB[0], 0.8), 2, [P(vx, xx, sheer(xx, 1) + 1, BEAM * bp(xx) - 1), P(vx, xx, y, BEAM * bp(xx) - 1)]);
  const top = off([x - 8, 0, w + 16, 2 * BEAM], 2, (tt) => {
    plankTop(tt, x - 8, x + w + 8, 2 * BEAM, 300 + i);
    tt.fillStyle = 'rgba(0,0,0,.25)';
    tt.fillRect(x - 8, 0, w + 16, 4);
  });
  top.box = [x - 8, 0, w + 16, 2 * BEAM];
  drawTop(g, vx, top, y, 10);
  g.restore();
  seg(g, rgb(TB[3], 0.7), 1.2, far);
  // Thwarts: two seats across at the far side's height (only their far ends show above the floor).
  for (const tx of [x + w * 0.3, x + w * 0.66]) {
    quadPts(g, rgb(TB[2]), [P(vx, tx - 8, y - 6, BEAM), P(vx, tx + 8, y - 6, BEAM), P(vx, tx + 8, y - 3, BEAM - 3), P(vx, tx - 8, y - 3, BEAM - 3)]);
  }
  // The near side: strakes overlapping down from the gunwale, each with its lit lower edge; the painted band; the keel.
  const near = (xx, v) => P(vx, xx, mix(sheer(xx, -1), keel(xx), v), -BEAM * bp(xx));
  const outline = [...xs.map((xx) => near(xx, 0)), ...xs.slice().reverse().map((xx) => near(xx, 1))];
  quadPts(g, rgb(TB[0]), outline);
  const strakes = 5;
  for (let k = 0; k < strakes; k++) {
    const v0 = k / strakes;
    const v1 = (k + 1) / strakes;
    const c = k === 1 ? band : blend(TB[1], TB[0], k * 0.12);
    const pts = [...xs.map((xx) => near(xx, v0 + 0.01)), ...xs.slice().reverse().map((xx) => near(xx, v1))];
    quadPts(g, rgb(c), pts);
    seg(g, rgb(blend(c, [255, 236, 200], 0.25)), 0.9, xs.map((xx) => near(xx, v1 - 0.03)));
    seg(g, 'rgba(0,0,0,.45)', 0.8, xs.map((xx) => near(xx, v0 + 0.01)));
  }
  // Worn paint and wet: the band flaking, weed at the waterline she sat at.
  for (let xx = x + 6; xx < x + w; xx += 7) if (h2(xx, i) < 0.3) quadPts(g, rgb(TB[0], 0.7), [near(xx, 0.22), near(xx + 4, 0.22), near(xx + 3, 0.36), near(xx, 0.38)]);
  seg(g, rgb(SLIME, 0.8), 2, xs.map((xx) => near(xx, 0.82)));
  // The gunwale's cap along the top, lit; rowlocks.
  seg(g, rgb(TB[0]), 3.2, xs.map((xx) => near(xx, -0.04)));
  seg(g, rgb(TB[3]), 1.4, xs.map((xx) => near(xx, -0.06)));
  for (const rx of [x + w * 0.42, x + w * 0.58]) {
    const p = near(rx, -0.06);
    g.strokeStyle = rgb(IRON[2]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(p[0], p[1] - 2.5, 2.4, Math.PI, 0);
    g.stroke();
  }
  // Her name? No: a ring bolt at the bow for the painter.
  const bow = near(i === 0 ? x + 6 : x + w - 6, 0.3);
  g.strokeStyle = rgb(IRON[2]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(bow[0], bow[1], 2.2, 0, TAU);
  g.stroke();
  // What's in her (at the back, out of the way): yours oars and a bailer; his a fish box, a coil and a net heaped at the bow.
  onPlane(g, vx, BEAM - 3, () => {
    if (i === 0) {
      seg(g, rgb(TB[3]), 2.4, [[x + 30, y - 4], [x + w - 40, y - 7]]);
      fillPts(g, rgb(TB[2]), [[x + w - 40, y - 7], [x + w - 18, y - 10], [x + w - 16, y - 5], [x + w - 40, y - 4]]);
      fillPts(g, rgb(IRON[2]), [[x + 40, y], [x + 42, y - 7], [x + 54, y - 7], [x + 56, y]]);
    } else {
      fillPts(g, rgb(TB[2]), [[x + 30, y], [x + 30, y - 12], [x + 62, y - 12], [x + 62, y]]);
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(x + 30, y - 12, 32, 2);
      for (let k = 0; k < 3; k++) {
        g.strokeStyle = rgb(HEMP, 0.9);
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(x + 86, y - 2 - k * 1.5, 10 - k, 3, 0, 0, TAU);
        g.stroke();
      }
      const nx = x + w - 50;
      fillPts(g, rgb(blend(HEMP, TB[1], 0.4), 0.9), [[nx - 10, y], [nx, y - 12], [nx + 18, y - 14], [nx + 32, y - 6], [nx + 34, y]]);
      for (let k = 0; k < 6; k++) curve(g, rgb(HEMP, 0.6), 0.7, nx - 6 + k * 6, y, nx + k * 5, y - 10, nx + 6 + k * 5, y - 2);
      for (let k = 0; k < 4; k++) ell(g, '#9a6234', nx + 2 + k * 8, y - 10 + (k % 2) * 3, 2.6, 1.8);
    }
  });
}
// His lantern pole at the stern of his boat (its flame is live, `boatLamp`).
const POLE = 30;
const boatSprite = (vx, i) =>
  sprite(`fishboat${i},${Math.round(vx)}`, [BOATS[i].x - 40, BOATS[i].y - 90, BOATS[i].w + 80, 140], (g) => {
    paintBoat(g, vx, BOATS[i], i);
    if (i === 1) {
      const sx = BOATS[1].x + BOATS[1].w - 14;
      onPlane(g, vx, 8, () => {
        seg(g, rgb(TB[0]), 3, [[sx, BOATS[1].y - 2], [sx - 4, BOATS[1].y - POLE - 40]]);
        curve(g, rgb(TB[0]), 2, sx - 4, BOATS[1].y - POLE - 40, sx - 8, BOATS[1].y - POLE - 48, sx - 18, BOATS[1].y - POLE - 46);
        lanternBody(g, sx - 18, BOATS[1].y - POLE - 40);
      });
    }
  });
export const boatLamp = (y) => [BOATS[1].x + BOATS[1].w - 32, y - POLE - 28];
// Where the boats' decks are this frame: from the room (`bt`, while afloat), else at rest.
export const boatYs = (bt) => BOATS.map((b, i) => bt?.[i] ?? b.y);
// The boats and the piles in front of them; the mooring lines from each to its staging, slack at rest, taut afloat; the lamps' flames.
// ---------- His flood's streams (Nov 29, Adrian: where the water fell from looked weird) ----------
// Mine: they pour from the mouths the walls really have, at their depth, behind everything standing in the basin: the two grilled mouths
// in the far wall (a jet between each pair of bars), the culvert (brimming over its sill in ropes of water), the drain mouth high in the
// right headwall (arcing out and down its face, behind the gantry). Each is several strands, narrow where they leave and spreading, twisting
// as they fall, the gaps between letting the brick through; a curling crest at the lip, drops flung off, foam and mist at the foot.
// [x, y where it leaves, depth, kind, strands: [offset at the lip, width at the lip, width at the foot]], kind's drift toward the room.
const STREAMS = [
  { x: 150, y: 400, z: BACK_Z, kind: 'bars', bend: 0, strands: [[-19, 3, 7], [-6, 4, 10], [7, 4, 9], [20, 3, 6]] },
  { x: 810, y: 400, z: BACK_Z, kind: 'bars', bend: 0, strands: [[-19, 3, 6], [-6, 4, 9], [7, 4, 10], [20, 3, 7]] },
  { x: 480, y: 424, z: BACK_Z, kind: 'brim', bend: 0, strands: [[-92, 6, 12], [-70, 14, 20], [-44, 7, 11], [-16, 18, 26], [14, 9, 13], [40, 16, 22], [66, 6, 9], [88, 11, 16]] },
  { x: 912, y: 158, z: 30, kind: 'mouth', bend: -16, strands: [[-11, 10, 9], [1, 18, 17], [13, 7, 8]] },
];
// How hard the water pours (0-1) and where it stands, from the room's floods: the streams start in the warning, run while it rises and
// stands, thin as it drains.
function pourOf(floods) {
  let pour = 0;
  let level = WATER_Y;
  for (const fd of floods?.list ?? []) {
    const k = fd.t - 1 + floods.mix;
    const w = clamp01(k / FLOOD_WARN);
    const hold = FLOOD_WARN + FLOOD_RISE;
    pour = Math.max(pour, k < FLOOD_WARN ? w * w : k < hold ? 1 : k < hold + FLOOD_HOLD ? 0.45 : 0);
    level = Math.min(level, floodLevel(fd, Math.min(k, FLOOD_END)));
  }
  return { pour, level };
}
function drawStreams(g, vx, now, floods) {
  const { pour, level } = pourOf(floods);
  if (pour < 0.02) return;
  const boxes = [];
  for (const [i, q] of STREAMS.entries()) {
    const sc = sOf(q.z);
    const x = vx + (q.x - vx) * sc;
    const y0 = VY + (q.y - VY) * sc;
    const fall = level - y0;
    if (fall <= 2) continue;
    const far = q.z > 100;
    const fat = 0.35 + 0.65 * pour;
    const alpha = (far ? 0.7 : 0.9) * Math.min(1, 0.4 + pour);
    let lo = x;
    let hi = x;
    for (const [n, [off, w0, w1]] of q.strands.entries()) {
      const seed = i * 13 + n;
      const ys = [];
      for (let y = 0; y < fall; y += 7) ys.push(y);
      ys.push(fall);
      // The strand's middle and half width at y below the lip: it bows out as it leaves, sways, swells and pinches.
      const mid = (y) => {
        const u = clamp01(y / Math.max(40, fall));
        return x + off * sc * (1 + 0.12 * u) + q.bend * sc * Math.sqrt(u) + (Math.sin(y * 0.03 - now * 0.009 + seed) * 0.8 + Math.sin(y * 0.09 - now * 0.017 + seed * 3) * 0.4) * sc * (0.3 + u);
      };
      const half = (y) => {
        const u = clamp01(y / Math.max(60, fall));
        return (mix(w0, w1, u) / 2) * sc * fat * (1 + 0.22 * Math.sin(y * 0.08 - now * 0.012 + seed * 2));
      };
      const left = ys.map((y) => [mid(y) - half(y), y0 + y]);
      const right = ys.map((y) => [mid(y) + half(y), y0 + y]);
      lo = Math.min(lo, ...left.map((p) => p[0]));
      hi = Math.max(hi, ...right.map((p) => p[0]));
      g.globalAlpha = alpha * 0.55;
      g.fillStyle = far ? '#163f3a' : '#1f5450';
      g.beginPath();
      for (const [px, py] of left) g.lineTo(px - 1.1, py);
      for (let m = right.length - 1; m >= 0; m--) g.lineTo(right[m][0] + 1.1, right[m][1]);
      g.fill();
      g.globalAlpha = alpha * 0.78;
      g.fillStyle = far ? '#4f8d83' : '#6aa89c';
      g.beginPath();
      for (const [px, py] of left) g.lineTo(px + 0.4, py);
      for (let m = right.length - 1; m >= 0; m--) g.lineTo(right[m][0] - 0.4, right[m][1]);
      g.fill();
      // Its lit side, and white runs sliding down inside it.
      g.globalAlpha = alpha;
      g.strokeStyle = far ? 'rgba(190,226,218,.55)' : 'rgba(214,240,232,.85)';
      g.lineWidth = 1.1 * sc;
      g.beginPath();
      for (const [px, py] of left) g.lineTo(px + 1, py);
      g.stroke();
      g.lineWidth = 1.2 * sc;
      g.beginPath();
      // Two lanes of them, the second fainter-spaced, so it reads as falling water and not a ribbon.
      for (const [lane, gap] of [[0, 31], [1, 43]]) {
        const sp = 0.34 + h2(seed, 1 + lane) * 0.24;
        for (let y = (now * sp + h2(seed, 2 + lane) * gap) % gap; y < fall - 3; y += gap) {
          const len = 8 + h2(seed + Math.floor(y), 3) * 14;
          const dx = (h2(seed, 4 + lane) - 0.5) * 1.5 * half(y);
          g.moveTo(mid(y) + dx, y0 + y);
          g.lineTo(mid(Math.min(fall, y + len)) + dx, y0 + Math.min(fall, y + len));
        }
      }
      g.stroke();
      // The crest where it leaves (flat and faint over the culvert's long sill, Dec 6: it read as blobs along the stall's roof).
      g.fillStyle = far ? 'rgba(206,232,226,.75)' : 'rgba(232,246,242,.92)';
      if (q.kind === 'brim') g.globalAlpha = alpha * 0.4;
      g.beginPath();
      g.ellipse(mid(1), y0 + 1.5 * sc, half(0) + 1.4, (q.kind === 'brim' ? 1 : 2.6) * sc, 0, Math.PI, 0);
      g.fill();
    }
    // Dec 6: no brim line along the culvert's sill (it showed across the stall's roof in front of it); the strands' crests carry it.
    // Drops flung off it on the way down.
    g.fillStyle = '#cfe8e2';
    for (let d = 0; d < 9; d++) {
      const per = 380 + h2(i, d) * 420;
      const u = ((now + h2(d, i) * per) % per) / per;
      g.globalAlpha = alpha * (1 - u) * 0.9;
      const px = x + (h2(i + d, 7) - 0.5) * (hi - lo) + (h2(d, 8) - 0.5) * 26 * u * sc;
      g.fillRect(px, y0 + fall * (0.2 + 0.8 * u * u), 1.3, 2.6 * Math.max(0.6, sc));
    }
    // The foot: foam heaping and bursting, mist off it.
    const span = hi - lo + 18 * sc;
    const puffs = Math.round(span / 7);
    for (let k = 0; k < puffs; k++) {
      const per = 300 + h2(k, i + 3) * 300;
      const u = ((now + h2(k, i + 5) * per) % per) / per;
      const px = lo - 9 * sc + ((k + h2(k, i + 4)) / puffs) * span;
      g.globalAlpha = alpha * Math.sin(u * Math.PI);
      g.fillStyle = k % 3 ? '#e4f2ee' : '#9cc8be';
      g.beginPath();
      g.ellipse(px, level - u * 5 * sc, (2.5 + u * 6) * Math.max(0.6, sc), (1.6 + u * 2.4) * Math.max(0.6, sc), 0, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    glow(g, '206,228,222', (lo + hi) / 2, level - 8, (hi - lo) * 0.7 + 16, 0.26 * pour, 20);
    boxes.push([lo - 26, y0 - 10, hi - lo + 52, fall + 24]);
  }
  // What stands in front of them, back over them.
  if (fore && Math.abs(fore.vx - vx) < 1)
    for (const [bx, by, bw, bh] of boxes) g.drawImage(fore.c, fore.a * bx + fore.e, fore.d * by + fore.f, fore.a * bw, fore.d * bh, bx, by, bw, bh);
}

export function drawFisheryLive(g, view, now, ys = boatYs(), floods = null) {
  const vx = view.l + view.w / 2;
  drawStreams(g, vx, now, floods);
  BOATS.forEach((b, i) => {
    const dy = ys[i] - b.y;
    // ys.dx: Rods' entrance rows his boat in (Dec 5); no painter while it's moving.
    const dx = ys.dx?.[i] ?? 0;
    stamp(g, boatSprite(vx, i), dx, dy);
    if (dx) return;
    // The painter to the staging's front pile.
    const pl = i === 0 ? CAGES : RACK;
    const from = P(vx, i === 0 ? b.x + 6 : b.x + b.w - 6, ys[i] + 9, -BEAM);
    const to = P(vx, i === 0 ? pl.x + 6 : pl.x + pl.w - 6, pl.y + 60, -14);
    const slack = Math.max(0, 30 + dy * 0.6);
    curve(g, rgb(HEMP, 0.85), 1.2, from[0], from[1], (from[0] + to[0]) / 2, Math.max(from[1], to[1]) + slack, to[0], to[1]);
  });
  if (frontPiles && Math.abs(frontPiles.vx - vx) < 1) for (const c of frontPiles) g.drawImage(c, c.box[0], c.box[1], c.box[2], c.box[3]);
  drawFlames(g, lampsOf(vx, now, ys));
}
// The lamps: stall, gantry, crane, his boat. [x, y, k] (k its strength, flickering), seen from vx.
export function lampsOf(vx, now, ys = boatYs()) {
  const fl = (x, y) => 0.84 + 0.1 * Math.sin(now / 83 + x) * Math.sin(now / 31 + y) + 0.06 * Math.sin(now / 410 + x);
  const at = (x, y, z) => P(vx, x, y, z);
  return [
    [...at(STALL.x + STALL.w / 2, STALL.y + 24, 8), fl(1, 2)],
    [...at(GANTRY.x + GANTRY.w - 22, GANTRY.y - 40, 12), fl(3, 4)],
    [...at(JIB.x - 8, JIB.y - 30, 10), fl(5, 6) * 0.8],
    [...at(boatLamp(ys[1])[0] + (ys.dx?.[1] ?? 0), boatLamp(ys[1])[1], 8), fl(7, 8)],
  ];
}
function drawFlames(g, lamps) {
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of lamps) {
    puff(g, '255,178,90', x, y, 26 * k, 0.34);
    puff(g, '255,226,160', x, y, 8 * k, 0.7);
    puff(g, '255,246,220', x, y, 3 * k, 0.9);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- Over everyone: the vault's near ring, the light, the shaft, the motes ----------
// The near arch of the vault across the top of the screen (z -60), with the street grate in its crown.
const NEAR_Z = -60;
export const nearArch = (vx, view) =>
  latestSprite('fishnear', `fishnear${Math.round(vx)},${Math.round(view.w)}`, [view.l - 120, view.t - 120, view.w + 240, 360], (g) => {
    onPlane(g, vx, NEAR_Z, () => {
      const s = sOf(NEAR_Z);
      const half = (view.w / 2 + 160) / s;
      // Nov 30: raised 70 (Adrian: a higher roof, room over the flood his entrance starts in).
      const crown = -140;
      const spring = 115;
      const yAt2 = (x) => crown + (spring - crown) * ((x - 480) / half) ** 2;
      const pts = [];
      for (let x = 480 - half; x <= 480 + half; x += 6) pts.push([x, yAt2(x)]);
      // The ring's face: voussoirs, and the dark soffit above them.
      g.fillStyle = '#0b0a09';
      g.beginPath();
      g.moveTo(480 - half, crown - 200);
      for (const [x, y] of pts) g.lineTo(x, y - 24);
      g.lineTo(480 + half, crown - 200);
      g.fill();
      for (let i = 0; i < pts.length - 1; i += 2) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[Math.min(pts.length - 1, i + 2)];
        const c = blend(BR[1], BR[h2(i, 9) < 0.5 ? 0 : 2], 0.4);
        fillPts(g, rgb(blend(c, [10, 10, 12], 0.35)), [[x0, y0 - 24], [x1, y1 - 24], [x1, y1], [x0, y0]]);
        seg(g, 'rgba(8,5,3,.6)', 1, [[x1, y1 - 24], [x1, y1]]);
      }
      g.strokeStyle = 'rgba(255,226,186,.12)';
      g.lineWidth = 1;
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x, y);
      g.stroke();
      // The grate: iron bars over a bright opening in the crown, its middle gone where you came through (fishfilm.js, Nov 29), two
      // bars left bent down into the light.
      g.fillStyle = 'rgba(210,220,214,.5)';
      g.fillRect(450, crown - 30, 60, 8);
      for (let x = 452; x < 510; x += 6) {
        if (x > 462 && x < 496) continue;
        g.fillStyle = rgb(IRON[0]);
        g.fillRect(x, crown - 32, 2.4, 12);
      }
      for (const [x, a] of [[466, -0.5], [494, 0.42]]) {
        g.save();
        g.translate(x, crown - 30);
        g.rotate(a);
        g.fillStyle = rgb(IRON[0]);
        g.fillRect(-1.2, 0, 2.4, 16);
        g.restore();
      }
    });
  });
// The War Room's light: a small map of the basin's light (dark up in the vault, the grate's cold shaft, the play line lit enough to fight
// by, the water dark), multiplied over everything; the lamps' warm light added in boxes round them.
const LK = 0.25;
let M = null;
let A = null;
let ambKey = '';
let amb = null;
// A light canvas of at least w x h, kept and only ever grown (a moving camera's zoom asked for four new ones a frame), its w x h cleared.
const room = (c, w, h) => {
  if (!c || c.width < w || c.height < h) return canvas(Math.max(w, c?.width ?? 0), Math.max(h, c?.height ?? 0));
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  return c;
};
let C = null;
let S = null;
let mapW = 0;
let mapH = 0;
// flooded: Rods' entrance has the basin full (its own water does the dark under the surface, so no water band dark here).
function ambient(eye, flooded = false) {
  const key = `${Math.round(eye.l)},${Math.round(eye.t)},${Math.round(eye.w)},${Math.round(eye.h)},${flooded}`;
  if (ambKey === key) return amb;
  const w = Math.round(eye.w * LK + 2);
  const h = Math.round(eye.h * LK + 2);
  const c = (C = room(C, w, h));
  const m = c.getContext('2d');
  m.setTransform(LK, 0, 0, LK, 0, 0);
  m.translate(-eye.l, -eye.t);
  const stop = (y, col) => [clamp01((y - eye.t) / eye.h), rgb(col)];
  // Dec 5, lamplit noir (Adrian's pick): the dark deeper (the vault near black, the play line at about two thirds), so the lamps' pools
  // and the grate's cold shaft carry the picture; still light enough to fight by anywhere.
  const low = flooded ? [stop(WATER_Y, [166, 168, 166]), stop(eye.t + eye.h, [150, 154, 154])] : [stop(WATER_Y, [74, 86, 90]), stop(eye.t + eye.h, [24, 30, 34])];
  m.fillStyle = vgrad(m, eye.t, eye.t + eye.h, [stop(eye.t, [26, 28, 34]), stop(110, [96, 100, 108]), stop(230, [182, 182, 182]), stop(430, [172, 172, 168]), ...low].sort((a, b) => a[0] - b[0]));
  m.fillRect(eye.l, eye.t, eye.w, eye.h);
  // The grate's shaft: a cold column down through the middle onto the jetty.
  glow(m, '206,222,226', 480, 250, 130, 0.75, 320);
  // The basin's far corners dark, sized to the view so a close shot isn't swallowed by them.
  glow(m, '14,16,20', eye.l, 200, eye.w * 0.2, 0.5, 460);
  glow(m, '14,16,20', eye.l + eye.w, 200, eye.w * 0.2, 0.5, 460);
  S = room(S, w, h);
  const sg = S.getContext('2d');
  sg.filter = 'blur(5px)';
  sg.drawImage(c, 0, 0, w, h, 0, 0, w, h);
  ambKey = key;
  amb = { c: S, w, h };
  return amb;
}
const vig = () =>
  sprite('fishvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 76, 40, 128, 76, 168);
    f.addColorStop(0, 'rgba(3,4,5,0)');
    f.addColorStop(0.5, 'rgba(3,4,5,.28)');
    f.addColorStop(1, 'rgba(3,4,5,.86)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
// The mist on the water: soft uneven puffs along a band, one tile (noir, Dec 5).
const mistSprite = () =>
  sprite('fishmist', [0, 0, 1200, 80], (g) => {
    for (let i = 0; i < 22; i++) {
      const x = (i + h2(i, 31) * 0.8) * (1200 / 22);
      const r = 60 + h2(i, 32) * 70;
      for (const dx of [0, 1200, -1200]) glow(g, '190,198,196', x + dx, 46 + (h2(i, 33) - 0.5) * 14, r, 0.5 + h2(i, 34) * 0.3, 14 + h2(i, 35) * 10);
    }
  });
// The shaft itself, drawn over everything in soft light, motes turning in it.
const shaftSprite = () =>
  sprite('fishshaft', [-90, -100, 180, 560], (g) => {
    const f = g.createLinearGradient(-90, 0, 90, 0);
    f.addColorStop(0, 'rgba(214,228,226,0)');
    f.addColorStop(0.5, 'rgba(214,228,226,.16)');
    f.addColorStop(1, 'rgba(214,228,226,0)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(-26, -100);
    g.lineTo(26, -100);
    g.lineTo(90, 460);
    g.lineTo(-90, 460);
    g.fill();
    const fade = g.createLinearGradient(0, 260, 0, 460);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = fade;
    g.fillRect(-90, 260, 180, 200);
  });
// o.arch false: the caller draws the near ring itself (Area 13 fades it); o.fade [x0, x1]: the light gone by x1 (multiply by white, add
// nothing), so the drains' own light can take over there (huntart.js).
const RAMP = [];
const ramp = (c) =>
  (RAMP[c] ??= (() => {
    const k = canvas(64, 1);
    const x = k.getContext('2d');
    for (let i = 0; i < 64; i++) {
      const u = i / 63;
      x.fillStyle = `rgba(${c ? '255,255,255' : '0,0,0'},${(u * u * (3 - 2 * u)).toFixed(3)})`;
      x.fillRect(i, 0, 1, 1);
    }
    return k;
  })());
// Its pictures made ahead, while Harry's film is still in the shaft (its first frame is under the Loading mark).
export const warmFisheryOver = (view) => [nearArch(view.l + view.w / 2, view), vig(), mistSprite(), shaftSprite()];
export function drawFisheryOver(g, eye, view, now, lamps, o = {}) {
  if (o.arch !== false) stamp(g, nearArch(view.l + view.w / 2, view));
  const w = Math.ceil(eye.w * LK) + 2;
  const h = Math.ceil(eye.h * LK) + 2;
  if (mapW !== w || mapH !== h) {
    M = room(M, w, h);
    A = room(A, w, h);
    [mapW, mapH] = [w, h];
  }
  const m = M.getContext('2d');
  const a = A.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = 'source-over';
  const am = ambient(eye, !!o.flooded);
  m.drawImage(am.c, 0, 0, am.w, am.h, 0, 0, am.w, am.h);
  a.setTransform(1, 0, 0, 1, 0, 0);
  a.globalCompositeOperation = 'source-over';
  a.fillStyle = '#000';
  a.fillRect(0, 0, w, h);
  for (const c of [m, a]) {
    c.scale(LK, LK);
    c.translate(-eye.l, -eye.t);
  }
  a.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of lamps) {
    glow(m, '255,214,164', x, y + 30, 280 * k, 0.9, 230 * k);
    glow(a, '255,132,46', x, y + 24, 190 * k, 0.24 * k, 160 * k);
    glow(a, '255,176,90', x, y, 64 * k, 0.28 * k, 58 * k);
  }
  if (o.fade) {
    const [f0, f1] = o.fade;
    for (const [c, k] of [[m, 1], [a, 0]]) {
      c.globalCompositeOperation = 'source-over';
      c.drawImage(ramp(k), f0, eye.t, f1 - f0, eye.h);
      c.fillStyle = k ? '#fff' : '#000';
      c.fillRect(f1, eye.t, eye.l + eye.w - f1 + 8, eye.h);
    }
  }
  for (const c of [m, a]) c.setTransform(1, 0, 0, 1, 0, 0);
  if (!o.fade) m.drawImage(vig(), 0, 0, w, h);
  // A thin mist lying on the water (noir, Dec 5): two layers drifting apart, under the light map so only the lamps show it up.
  for (const [sp, al, dy] of [[0.006, 0.2, -18], [-0.0045, 0.14, -40]]) {
    const off = ((now * sp) % 1200 + 1200) % 1200;
    g.globalAlpha = al;
    for (let x = eye.l - ((((eye.l + off) % 1200) + 1200) % 1200); x < eye.l + eye.w; x += 1200) g.drawImage(mistSprite(), x, WATER_Y + dy - 40, 1200, 80);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(M, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  g.globalCompositeOperation = 'lighter';
  // The warm layer added once, whole (Dec 5, Adrian: on the right, where two lamps' boxes overlapped, their edges showed and flickered
  // with the flames).
  if (lamps.length) g.drawImage(A, 0, 0, w, h, eye.l, eye.t, w / LK, h / LK);
  stamp(g, shaftSprite(), 480, -70);
  // Motes in the shaft and drips off the vault.
  for (let i = 0; i < 26; i++) {
    const u = ((now / (9000 + i * 300) + h2(i, 1)) % 1 + 1) % 1;
    const x = 480 + (h2(i, 2) - 0.5) * 60 * (0.4 + u) + Math.sin(now / 1300 + i) * 6;
    const y = -110 + u * 430;
    g.fillStyle = `rgba(230,236,226,${(0.5 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.fillRect(x, y, 1.4, 1.4);
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 6; i++) {
    const per = 1400 + i * 370;
    const u = ((now + i * 811) % per) / per;
    const x = [70, 260, 640, 700, 880, 420][i];
    const y = mix(60 + (i % 3) * 30, WATER_Y, u * u);
    g.fillStyle = 'rgba(200,220,214,.55)';
    g.fillRect(x, y, 1.2, 3.5);
  }
}
