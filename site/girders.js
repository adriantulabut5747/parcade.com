// Area 1's start (Nov 27, Adrian): the Sniper lands on the roof of The Boss's new tower, going up on the mountain above his hotel, half
// built. You move a little, a rocket off the far range takes the plane, Harrow calls: no more air support. Under the roof, the second
// storey, two of his men; the ground floor is open snow, and a man knocked down onto it doesn't get up (campaign.js `fatalDrop`).
// His: the roof landing, the building site, the plane going up after you move a little, a rocket you can see, Harrow's call, the two men on
// the second storey, a fall to the ground floor ending them (not you), only the start changing. Mine, unseen: every shape, colour, number,
// the crane, the scaffold, the tarps, the lights, the plane's path and the rocket's.
// The floors are the road's (campaign.js `site` floors); snow.js calls in here for their slabs, the frame behind them, the light and the sky.
// Nov 28 (Adrian): taller (five storeys), the builder's hoist on its left end (mast tied to every slab, an open cage that rides it, drawn
// live from the room's `hs`), the next storey's jump form standing on the roof's right end (a wall, campaign.js `SITE_FORM`), the plane
// flying on (no rocket), a scope glint on a far ridge a breath after you land (his pick). Every look and number of those mine, unseen.
import { play } from './audio.js';
import { sprite, stamp } from './heroes.js';
import { DZ, drawTop, onPlane, quad, sides } from './depth.js';
import { canvas, glow, hgrad, line, mix, seeded, vgrad } from './paint.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GROUND = 420;
// A slab's front: the concrete edge, then the steel beam under it.
const SLAB_T = 10;
const BEAM_T = 9;
// Where the frame stands back on its floor (2.5D): the columns and the wall at the back edge, the scaffold just behind the play line.
const BACK_Z = DZ - 1.5;
const SCAFF_Z = 3;
const CRANE_Z = 70;
const STEEL = '#2c3346';
const STEEL_LIT = '#7b88a6';
const STEEL_DEEP = '#151a26';
const CONC = '#8d96ab';
const CONC_SH = '#5d667c';
const WARM = '255,196,120';

const siteFloors = (road) => road.platforms.filter((p) => p.site);
// The building's footprint and its storeys, from the road's floors.
export function siteOf(road) {
  const fl = siteFloors(road);
  if (!fl.length) return null;
  const x0 = Math.min(...fl.map((p) => p.x));
  const x1 = Math.max(...fl.map((p) => p.x + p.w));
  return { x0, x1, floors: fl.slice().sort((a, b) => a.y - b.y), crane: road.snow.crane ?? x1 - 120, hoist: road.lifts?.find((l) => l.hoist) ?? null, form: road.snow.form ?? null };
}
// The tower camera (client.js `siteCam`): how far over the road's view it may look, and where it puts the top of the picture for feet at
// y (holdY's framing at zoom 1), so the opening film can land on that same frame (drop.js).
export const SITE_HIGH = 640;
export const siteTop = (view, y) => Math.max(view.t - SITE_HIGH, Math.min(view.t, y - view.h * 0.16 - view.h / 2));

// ---------- A slab (snow.js drawSnowFloors calls this for each `site` floor) ----------
// Poured concrete on a steel beam: its top seen (formwork joints, snow blown into the far corner, rebar where the pour stops), its front
// the concrete edge over the beam's flange, its ends the same carried round the corner (`sides`). The unfinished end (`open`) ragged, rebar
// out of it, a drip of ice.
const slabShape = (pl) => {
  const x0 = pl.x;
  const x1 = pl.x + pl.w;
  const y = pl.y;
  const t = SLAB_T + BEAM_T;
  // Chamfered corners so no end meets the top on a ruled corner.
  return [[x0 + 2, y], [x1 - 2, y], [x1, y + 2], [x1, y + t - 2], [x1 - 3, y + t], [x0 + 3, y + t], [x0, y + t - 2], [x0, y + 2]];
};
const topSprite = (pl) =>
  sprite(`sitetop${pl.x},${pl.y},${pl.w}`, [pl.x - 2, 0, pl.w + 4, 2 * DZ], (g) => {
    const r = seeded(pl.x * 5 + pl.y * 3 + 11);
    const x0 = pl.x - 2;
    const x1 = pl.x + pl.w + 2;
    const T = 2 * DZ;
    g.beginPath();
    g.moveTo(x0 + 4, 0);
    g.lineTo(x1 - 4, 0);
    g.quadraticCurveTo(x1, 0, x1, 4);
    g.lineTo(x1, T - 3);
    g.quadraticCurveTo(x1, T, x1 - 3, T);
    g.lineTo(x0 + 3, T);
    g.quadraticCurveTo(x0, T, x0, T - 3);
    g.lineTo(x0, 4);
    g.quadraticCurveTo(x0, 0, x0 + 4, 0);
    g.closePath();
    g.fillStyle = vgrad(g, 0, T, [[0, '#7a8398'], [0.5, '#949db1'], [1, '#a7afc1']]);
    g.fill();
    g.save();
    g.clip();
    // Big: the pour in patches, each its own tone, soft-edged, never a stripe.
    for (let x = x0 + r() * 30; x < x1; x += 40 + r() * 70) {
      const w = 30 + r() * 70;
      g.fillStyle = r() < 0.5 ? 'rgba(40,48,70,.13)' : 'rgba(220,228,244,.12)';
      g.beginPath();
      g.ellipse(x, 4 + r() * (T - 8), w, 3 + r() * 5, 0, 0, TAU);
      g.fill();
    }
    // The formwork's board joints printed in the concrete, faint, slanting a touch.
    for (let x = x0 + 30 + r() * 30; x < x1 - 10; x += 60 + r() * 50) {
      g.strokeStyle = 'rgba(40,46,64,.22)';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(x, 1);
      g.quadraticCurveTo(x + 1.5, T / 2, x + 0.5 + (r() - 0.5) * 2, T - 1);
      g.stroke();
    }
    // The path everyone walks: scuffed darker along the middle, boot prints in the dust.
    for (let x = x0 + 8 + r() * 20; x < x1 - 8; x += 30 + r() * 60) {
      g.fillStyle = 'rgba(52,58,80,.2)';
      g.beginPath();
      g.ellipse(x, DZ + (r() - 0.5) * 3, 12 + r() * 30, 2 + r() * 1.5, 0, 0, TAU);
      g.fill();
    }
    // Snow blown in against the back edge and into the corners, a few loose drifts on the open part.
    g.fillStyle = 'rgba(236,242,252,.9)';
    g.beginPath();
    g.moveTo(x0, 0);
    for (let x = x0; x <= x1; x += 10) g.lineTo(x, 2.5 + Math.sin(x * 0.05) * 1.4 + Math.sin(x * 0.13) * 0.8 + (pl.site === 'roof' ? 1.6 : 0));
    g.lineTo(x1, 0);
    g.closePath();
    g.fill();
    for (const [cx, d] of [[x0, 1], [x1, -1]]) {
      g.beginPath();
      g.ellipse(cx + d * 6, 4, 14, 7, 0, 0, TAU);
      g.fill();
    }
    for (let x = x0 + 40 + r() * 60; x < x1 - 30; x += 90 + r() * 120) {
      if (r() < 0.4) continue;
      g.fillStyle = 'rgba(112,128,168,.4)';
      g.beginPath();
      g.ellipse(x + 3, 5 + r() * (T - 10) + 1, 10 + r() * 14, 1.6, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(244,248,255,.85)';
      g.beginPath();
      g.ellipse(x, 5 + r() * (T - 10), 8 + r() * 12, 1.3, 0, 0, TAU);
      g.fill();
    }
    // Small: grit, a dropped bolt or two, glints of frost.
    for (let x = x0; x < x1; x += 2 + r() * 6) {
      if (r() < 0.55) continue;
      g.fillStyle = r() < 0.5 ? 'rgba(40,46,62,.35)' : 'rgba(240,246,255,.55)';
      g.fillRect(x, r() * T, 0.9, 0.9);
    }
    // The back edge catches the moon; the front edge the brightest line (carried on down the front's chamfer).
    g.fillStyle = 'rgba(214,222,238,.7)';
    g.fillRect(x0, 0, x1 - x0, 1);
    g.fillStyle = 'rgba(236,242,252,.95)';
    g.fillRect(x0, T - 1.2, x1 - x0, 1.2);
    g.restore();
  });
// The front on the plane z = -DZ: the concrete edge (chipped, rained down, a frost line along its top), the beam's flange under it with its
// bolts and a lit lip, rebar out of an unfinished end.
const frontSprite = (pl) =>
  sprite(`siteface${pl.x},${pl.y},${pl.w}`, [pl.x - 30, pl.y - 6, pl.w + 60, SLAB_T + BEAM_T + 30], (g) => {
    const r = seeded(pl.x * 13 + pl.y + 7);
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const y = pl.y;
    const yb = y + SLAB_T;
    const yf = yb + BEAM_T;
    // The concrete edge, its ends rounded off.
    g.beginPath();
    g.moveTo(x0 + 3, y);
    g.lineTo(x1 - 3, y);
    g.quadraticCurveTo(x1, y, x1, y + 3);
    g.lineTo(x1, yb);
    g.lineTo(x0, yb);
    g.lineTo(x0, y + 3);
    g.quadraticCurveTo(x0, y, x0 + 3, y);
    g.closePath();
    g.fillStyle = vgrad(g, y, yb, [[0, '#a3abbe'], [0.35, CONC], [1, '#6c7489']]);
    g.fill();
    g.save();
    g.clip();
    // Rain streaks down from the top, chips out of the edge, the form tie holes in a loose row.
    for (let x = x0 + r() * 12; x < x1; x += 6 + r() * 16) {
      g.fillStyle = `rgba(30,36,52,${(0.08 + r() * 0.14).toFixed(2)})`;
      g.fillRect(x, y + 1, 1 + r() * 1.6, 3 + r() * (SLAB_T - 3));
    }
    for (let x = x0 + 20 + r() * 30; x < x1 - 10; x += 50 + r() * 80) {
      g.fillStyle = 'rgba(30,36,52,.5)';
      g.beginPath();
      g.arc(x, y + SLAB_T * 0.55, 1, 0, TAU);
      g.fill();
    }
    for (let x = x0 + 10 + r() * 40; x < x1 - 10; x += 70 + r() * 120) {
      const w = 4 + r() * 8;
      g.fillStyle = '#5a6278';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.lineTo(x + w * 0.6, y + 2 + r() * 2);
      g.closePath();
      g.fill();
    }
    g.restore();
    // A frost line along the edge's top, thicker in dips.
    g.fillStyle = 'rgba(240,246,255,.9)';
    g.beginPath();
    g.moveTo(x0 + 2, y - 0.5);
    for (let x = x0 + 2; x <= x1 - 2; x += 8) g.lineTo(x, y + 1 + Math.max(0, Math.sin(x * 0.07 + pl.y)) * 1.4);
    g.lineTo(x1 - 2, y - 0.5);
    g.closePath();
    g.fill();
    // The beam: a dark flange, set in a little from the slab's ends, its bottom edge lit by the snow below.
    const bi = 4;
    g.fillStyle = STEEL;
    g.beginPath();
    g.moveTo(x0 + bi, yb);
    g.lineTo(x1 - bi, yb);
    g.lineTo(x1 - bi, yf - 2);
    g.quadraticCurveTo(x1 - bi, yf, x1 - bi - 2, yf);
    g.lineTo(x0 + bi + 2, yf);
    g.quadraticCurveTo(x0 + bi, yf, x0 + bi, yf - 2);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(10,12,20,.55)';
    g.fillRect(x0 + bi, yb, x1 - x0 - bi * 2, 2.2);
    g.fillStyle = 'rgba(140,156,190,.55)';
    g.fillRect(x0 + bi + 2, yf - 1.4, x1 - x0 - bi * 2 - 4, 1.1);
    for (let x = x0 + 26; x < x1 - 20; x += 54 + (r() < 0.5 ? 0 : 6)) {
      for (const dy of [3.2, 6.2]) {
        g.fillStyle = '#4a5470';
        g.beginPath();
        g.arc(x, yb + dy, 0.9, 0, TAU);
        g.fill();
      }
    }
    // A rust run off a few bolts.
    for (let i = 0; i < pl.w / 140; i++) {
      const x = x0 + 30 + r() * (pl.w - 60);
      g.fillStyle = 'rgba(122,72,46,.4)';
      g.fillRect(x, yb + 4, 1, 4 + r() * 6);
    }
    // Rebar out of the end where the next pour will go (`open`: 'l', 'r' or both), bent a touch, a cap of snow on each.
    for (const d of pl.open ?? '') {
      const ex = d === 'l' ? x0 : x1;
      const s = d === 'l' ? -1 : 1;
      for (let k = 0; k < 4; k++) {
        const yy = y + 2 + k * 2.4;
        const len = 9 + r() * 14;
        const bend = (r() - 0.5) * 5;
        line(g, '#3c3a3e', 1.3, [[ex, yy], [ex + s * len * 0.6, yy + bend * 0.3], [ex + s * len, yy + bend]]);
        g.fillStyle = 'rgba(236,242,252,.9)';
        g.fillRect(ex + s * len - (s < 0 ? 1.5 : 0), yy + bend - 1.4, 1.5, 1);
      }
      // An icicle off the beam's end.
      g.fillStyle = 'rgba(206,222,246,.85)';
      g.beginPath();
      g.moveTo(ex - s * 7, yf);
      g.lineTo(ex - s * 4, yf);
      g.lineTo(ex - s * 5.6, yf + 7 + r() * 5);
      g.closePath();
      g.fill();
    }
    // Icicles along the beam's foot.
    for (let x = x0 + 14 + r() * 30; x < x1 - 10; x += 34 + r() * 60) {
      const len = 3 + r() * 7;
      g.fillStyle = 'rgba(206,222,246,.8)';
      g.beginPath();
      g.moveTo(x - 1.2, yf - 0.5);
      g.lineTo(x + 1.2, yf - 0.5);
      g.lineTo(x, yf + len);
      g.closePath();
      g.fill();
    }
  });
// The faces of the block the camera sees past the front (its turned ends): the front's own colours carried round, concrete over steel.
export function drawSlab(g, pl, vx, road) {
  const pts = slabShape(pl);
  for (const f of sides(vx, pts)) {
    const yMid = (f.a[1] + f.b[1]) / 2;
    const steel = yMid > pl.y + SLAB_T;
    const lit = clamp(-f.n[0] * 0.8 - f.n[1] * 0.5 + 0.2, 0, 1);
    quad(g, f.q, steel ? (lit > 0.4 ? '#3a4258' : STEEL) : lit > 0.4 ? CONC : CONC_SH);
  }
  drawTop(g, vx, topSprite(pl), pl.y, 48);
  onPlane(g, vx, -DZ, () => stamp(g, frontSprite(pl)));
  if (pl.site === 'roof' && road?.snow.form) drawForm(g, pl, road.snow.form, vx);
}

// ---------- The frame behind the play line (snow.js drawSnowWorld, before the floors) ----------
// Each storey between its floor and the slab over it: steel columns at the back edge, cross bracing in the open bays, a block wall going up
// in the others (courses half laid, a mortar tub), tarps lashed over two bays, the festoon of work bulbs under the slab. Over the roof the
// next storey's columns already stand, a beam across two of them. The scaffold up the left end, boards and toe-boards, a ladder.
const COL_W = 7;
const bays = (s) => {
  const out = [];
  const n = Math.max(2, Math.round((s.x1 - s.x0) / 110));
  for (let i = 0; i <= n; i++) out.push(Math.round(mix(s.x0 + 10, s.x1 - 10, i / n)));
  return out;
};
const storeys = (s) => {
  // [floor y, ceiling y or null (open), x0, x1]: the ground floor under the lowest slab, each slab up to the one over it.
  const out = [];
  const fl = s.floors;
  const low = fl[fl.length - 1];
  out.push([GROUND, low.y + SLAB_T + BEAM_T, low.x, low.x + low.w]);
  for (let i = fl.length - 1; i > 0; i--) {
    const up = fl[i - 1];
    out.push([fl[i].y, up.y + SLAB_T + BEAM_T, Math.max(fl[i].x, up.x), Math.min(fl[i].x + fl[i].w, up.x + up.w)]);
  }
  return out;
};
const backSprite = (s) =>
  sprite(`siteback${s.x0},${s.x1},${s.floors.map((p) => p.y).join()}`, [s.x0 - 110, s.floors[0].y - 130, s.x1 - s.x0 + 190, GROUND - s.floors[0].y + 450], (g) => {
    const r = seeded(s.x0 * 3 + 101);
    const cols = bays(s);
    for (const [fy, cy, a, b] of storeys(s)) {
      const inBay = cols.filter((x) => x >= a - 2 && x <= b + 2);
      for (let i = 0; i < inBay.length - 1; i++) {
        const xa = inBay[i] + COL_W / 2;
        const xb = inBay[i + 1] - COL_W / 2;
        const kind = (i * 7 + fy) % 5;
        if (kind === 0 || kind === 3) {
          // A block wall going up: full courses at the bottom, a ragged top, a gap left for a window.
          const top = cy + (fy - cy) * (0.25 + r() * 0.35);
          const ch = 7;
          for (let yy = fy - ch, row = 0; yy > top; yy -= ch, row++) {
            const off = row % 2 ? 9 : 0;
            for (let x = xa - off; x < xb; x += 18) {
              const x0 = Math.max(xa, x);
              const x1 = Math.min(xb, x + 17);
              if (x1 - x0 < 3) continue;
              const v = 0.82 + r() * 0.18;
              g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(98 * v)},${Math.round(116 * v)})`;
              g.fillRect(x0, yy, x1 - x0, ch - 1.2);
              g.fillStyle = 'rgba(200,210,230,.25)';
              g.fillRect(x0, yy, x1 - x0, 0.8);
            }
          }
          // The window gap's lintel, waiting.
          const wx = (xa + xb) / 2;
          g.fillStyle = 'rgba(10,14,24,.85)';
          g.fillRect(wx - 14, top, 28, Math.max(0, fy - 8 - top - 18));
          // Snow along the top course.
          g.fillStyle = 'rgba(232,240,252,.85)';
          g.fillRect(xa, top - 1, xb - xa, 1.6);
        } else if (kind === 1) {
          // A tarp lashed over the bay, sagging between its ties, a fold or two, torn at a corner.
          const sag = 6 + r() * 6;
          g.fillStyle = vgrad(g, cy, fy, [[0, '#3b4a5e'], [1, '#2a3646']]);
          g.beginPath();
          g.moveTo(xa, cy + 4);
          g.quadraticCurveTo((xa + xb) / 2, cy + 4 + sag, xb, cy + 4);
          g.lineTo(xb - 2, fy - 10);
          g.quadraticCurveTo((xa + xb) / 2, fy - 4, xa + 6, fy - 16);
          g.closePath();
          g.fill();
          for (let k = 0; k < 3; k++) {
            const fx = mix(xa, xb, 0.25 + k * 0.25) + (r() - 0.5) * 8;
            line(g, 'rgba(10,16,26,.4)', 1, [[fx, cy + 8], [fx + (r() - 0.5) * 6, fy - 14]]);
            line(g, 'rgba(120,140,170,.25)', 1, [[fx + 1.5, cy + 8], [fx + 1.5 + (r() - 0.5) * 6, fy - 14]]);
          }
          for (const x of [xa + 2, xb - 2]) line(g, '#1a1d24', 1, [[x, cy + 4], [x + (x < xb - 4 ? -3 : 3), cy + 1]]);
        } else {
          // Open: cross bracing (two flats bolted at the middle), the night through it.
          const yt = cy + 3;
          const yb = fy - 2;
          for (const [p, q] of [[[xa, yt], [xb, yb]], [[xa, yb], [xb, yt]]]) {
            line(g, STEEL_DEEP, 3, [p, q]);
            line(g, 'rgba(120,136,170,.5)', 1, [[p[0], p[1] - 1], [q[0], q[1] - 1]]);
          }
          g.fillStyle = '#3c4560';
          g.beginPath();
          g.arc((xa + xb) / 2, (yt + yb) / 2, 2.2, 0, TAU);
          g.fill();
        }
      }
      // The columns: an H in section, its flange lit down the moon's side, snow caught on the cap plate, a bolted base plate.
      for (const x of inBay) column(g, x, cy, fy, r);
    }
    // Over the roof: the next storey's columns standing bare, a beam slung across two, a bundle of rebar leaning.
    const roof = s.floors[0];
    const rc = cols.filter((x) => x > roof.x + 4 && x < (s.form ? s.form.x - 14 : roof.x + roof.w - 4));
    rc.forEach((x, i) => {
      const h = 70 + ((i * 37) % 3) * 22 + r() * 10;
      column(g, x, roof.y - h, roof.y, r, true);
    });
    if (rc.length > 1) {
      const xa = rc[0];
      const xb = rc[1];
      const yy = roof.y - 66;
      g.fillStyle = STEEL;
      g.fillRect(xa - 3, yy, xb - xa + 6, 7);
      g.fillStyle = STEEL_LIT;
      g.fillRect(xa - 3, yy, xb - xa + 6, 1.2);
      g.fillStyle = 'rgba(236,242,252,.9)';
      g.fillRect(xa - 2, yy - 1.4, xb - xa + 4, 1.6);
    }
    if (s.hoist) hoistMast(g, s, r);
    else scaffold(g, s, r);
  });
function column(g, x, top, foot, r, bare = false) {
  const w = COL_W;
  g.fillStyle = STEEL;
  g.fillRect(x - w / 2, top, w, foot - top);
  g.fillStyle = STEEL_LIT;
  g.fillRect(x - w / 2, top, 1.4, foot - top);
  g.fillStyle = STEEL_DEEP;
  g.fillRect(x - 0.6, top, 1.2, foot - top);
  g.fillRect(x + w / 2 - 1, top, 1, foot - top);
  // Bolted splice plates now and then, a base plate on its floor.
  for (let yy = top + 22 + r() * 20; yy < foot - 16; yy += 46 + r() * 30) {
    g.fillStyle = '#3d4660';
    g.fillRect(x - w / 2 - 1.2, yy, w + 2.4, 6);
    g.fillStyle = 'rgba(160,174,206,.45)';
    g.fillRect(x - w / 2 - 1.2, yy, w + 2.4, 0.9);
  }
  g.fillStyle = '#262c3c';
  g.fillRect(x - w / 2 - 3, foot - 2.4, w + 6, 2.4);
  if (bare) {
    // A cap plate with snow on it, and the lifting lug they hung it by.
    g.fillStyle = '#3d4660';
    g.fillRect(x - w / 2 - 1.5, top - 2, w + 3, 2.4);
    g.fillStyle = 'rgba(240,246,255,.95)';
    g.beginPath();
    g.ellipse(x, top - 2.4, w / 2 + 2, 1.8, 0, Math.PI, TAU);
    g.fill();
    g.strokeStyle = '#3d4660';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x, top - 5, 2.2, Math.PI, TAU);
    g.stroke();
  }
}
// Up the building's left end, a tube-and-fitting scaffold: standards, ledgers every storey and a half, a brace, boards with toe-boards, a
// ladder through a trap, a sheet of netting hung off the top lift stirring in the wind (live).
function scaffold(g, s, r) {
  const xa = s.x0 - 44;
  const xb = s.x0 - 6;
  const top = s.floors[0].y - 70;
  const tube = (p, q, w = 1.8) => {
    line(g, '#3e4658', w, [p, q]);
    line(g, 'rgba(176,190,220,.5)', 0.7, [[p[0] - 0.5, p[1] - 0.5], [q[0] - 0.5, q[1] - 0.5]]);
  };
  for (const x of [xa, xb]) tube([x, GROUND], [x, top]);
  for (let yy = GROUND - 36; yy > top; yy -= 36) {
    tube([xa - 4, yy], [xb + 4, yy]);
    // Fittings where they cross.
    for (const x of [xa, xb]) {
      g.fillStyle = '#596278';
      g.fillRect(x - 1.8, yy - 1.8, 3.6, 3.6);
    }
  }
  // A brace across the whole face.
  tube([xa, GROUND - 6], [xb, top + 30], 1.4);
  // Boards at each floor's height and one between, a toe-board, snow on them.
  for (const yy of [...s.floors.map((p) => p.y), (GROUND + s.floors[s.floors.length - 1].y) / 2]) {
    g.fillStyle = '#6a5236';
    g.fillRect(xa - 5, yy - 3, xb - xa + 10, 3);
    g.fillStyle = '#4a3824';
    g.fillRect(xa - 5, yy - 9, xb - xa + 10, 4);
    g.fillStyle = 'rgba(240,246,255,.9)';
    g.fillRect(xa - 4, yy - 4, xb - xa + 8, 1.4);
    g.fillRect(xa - 4, yy - 10, xb - xa + 8, 1.2);
  }
  // The ladder.
  const lx = (xa + xb) / 2;
  for (const d of [-4, 4]) line(g, '#5a4630', 1.4, [[lx + d, GROUND], [lx + d * 0.9, s.floors[s.floors.length - 1].y - 14]]);
  for (let yy = GROUND - 8; yy > s.floors[s.floors.length - 1].y - 10; yy -= 8) line(g, '#5a4630', 1.1, [[lx - 4, yy], [lx + 4, yy]]);
  void r;
}

// ---------- The builder's hoist (Nov 28, Adrian: an elevator on the tower's left, hollow, no walls) ----------
// Its mast: a square lattice behind the cage, from out of the clouds below the cliff to a section over the roof, a rack down its face for
// the cage's pinions, tied back to every slab's end and bolted to the rock at the ground floor. In the frame's own depth (backSprite).
const MAST_HW = 11;
function hoistMast(g, s, r) {
  const h = s.hoist;
  const cx = h.x + h.w / 2;
  const top = h.high - 92;
  const foot = GROUND + 300;
  const xa = cx - MAST_HW;
  const xb = cx + MAST_HW;
  // The ties first, behind the mast: two flats from it back to each slab's end, and an anchor to the rock under the ground floor.
  for (const y of [...s.floors.map((p) => p.y + 13), GROUND + 46]) {
    for (const dy of [-3, 3]) line(g, '#262c3c', 2, [[xb, y + dy * 2], [s.x0 + 4, y + dy]]);
    line(g, 'rgba(150,166,204,.35)', 0.7, [[xb, y - 7], [s.x0 + 4, y - 4]]);
    g.fillStyle = '#3d4660';
    g.fillRect(s.x0 - 1, y - 6, 5, 12);
  }
  // The bracing zigzag in sections, a frame at each joint with snow on it, then the chords.
  g.strokeStyle = '#2a3142';
  g.lineWidth = 1.1;
  g.beginPath();
  for (let y = top, k = 0; y < foot; y += 22, k++) {
    g.moveTo(k % 2 ? xa : xb, y);
    g.lineTo(k % 2 ? xb : xa, y + 22);
  }
  g.stroke();
  for (let y = top; y < foot; y += 66) {
    g.fillStyle = '#2c3346';
    g.fillRect(xa - 1, y - 1.5, xb - xa + 2, 3);
    g.fillStyle = 'rgba(236,242,252,.75)';
    g.beginPath();
    g.ellipse(cx + (r() - 0.5) * 6, y - 1.5, 4 + r() * 6, 1.1, 0, Math.PI, TAU);
    g.fill();
  }
  for (const x of [xa, xb]) {
    line(g, STEEL_DEEP, 2.6, [[x, top], [x, foot]]);
    line(g, 'rgba(150,166,204,.5)', 0.8, [[x - 1, top], [x - 1, foot]]);
  }
  // The rack down the middle: a dark bar, its teeth catching the moon.
  g.fillStyle = '#1c212e';
  g.fillRect(cx - 2, top + 4, 4, foot - top);
  g.fillStyle = 'rgba(170,184,214,.45)';
  for (let y = top + 6; y < foot; y += 3) g.fillRect(cx - 2, y, 1.2, 1);
  // The cap over the top section, snow on it.
  g.fillStyle = '#3d4660';
  g.fillRect(xa - 3, top - 4, xb - xa + 6, 5);
  g.fillStyle = 'rgba(240,246,255,.95)';
  g.beginPath();
  g.ellipse(cx, top - 4, MAST_HW + 3, 2.2, 0, Math.PI, TAU);
  g.fill();
}
// The cage: an open deck in worn ochre paint (no walls, Adrian), its plate seen from above, the drive under it (two motors either side of
// the rack), an amber beacon that turns while it moves. Live: drawn where the room says it is (`hs`).
const DECK_T = 7;
const hoistTop = (h) =>
  sprite(`hoisttop${h.x},${h.w}`, [h.x - 1, 0, h.w + 2, 2 * DZ], (g) => {
    const x0 = h.x - 1;
    const x1 = h.x + h.w + 1;
    const T = 2 * DZ;
    g.beginPath();
    g.roundRect(x0, 0, x1 - x0, T, 3);
    g.fillStyle = vgrad(g, 0, T, [[0, '#5b6070'], [1, '#7b8192']]);
    g.fill();
    g.save();
    g.clip();
    // Checker plate: little raised bars, each lit on its top.
    for (let y = 2, row = 0; y < T - 1; y += 3.2, row++) {
      for (let x = x0 + 2 + (row % 2) * 2.5; x < x1 - 2; x += 5) {
        g.fillStyle = 'rgba(28,32,44,.4)';
        g.fillRect(x, y + 0.6, 2.6, 0.8);
        g.fillStyle = 'rgba(200,210,228,.35)';
        g.fillRect(x, y, 2.6, 0.6);
      }
    }
    // Snow packed into the back corners, a boot-worn middle, the front edge lit.
    g.fillStyle = 'rgba(236,242,252,.9)';
    for (const [cx, d] of [[x0, 1], [x1, -1]]) {
      g.beginPath();
      g.ellipse(cx + d * 5, 3, 10, 5, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(30,34,46,.18)';
    g.beginPath();
    g.ellipse((x0 + x1) / 2, DZ, (x1 - x0) * 0.3, 3, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(236,242,252,.9)';
    g.fillRect(x0, T - 1.1, x1 - x0, 1.1);
    g.restore();
  });
// Its front on z = -DZ, y 0 at the deck's top: the painted channel, chipped to the steel, a frost line; under it the drive.
const hoistFront = (h) =>
  sprite(`hoistfront${h.x},${h.w}`, [h.x - 4, -3, h.w + 8, 46], (g) => {
    const r = seeded(Math.abs(h.x) * 7 + 5);
    const x0 = h.x;
    const x1 = h.x + h.w;
    const cx = (x0 + x1) / 2;
    // The drive hung under the deck: a frame, two motors either side of the rack, the gearbox between them.
    g.fillStyle = '#20252f';
    g.beginPath();
    g.moveTo(x0 + 8, DECK_T);
    g.lineTo(x1 - 8, DECK_T);
    g.lineTo(cx + 18, DECK_T + 12);
    g.lineTo(cx - 18, DECK_T + 12);
    g.closePath();
    g.fill();
    for (const d of [-1, 1]) {
      g.fillStyle = '#2c3346';
      g.beginPath();
      g.roundRect(cx + d * 9 - 7, DECK_T + 10, 14, 16, 3);
      g.fill();
      g.fillStyle = 'rgba(150,166,204,.45)';
      g.fillRect(cx + d * 9 - 6, DECK_T + 11, 1, 14);
      g.fillStyle = 'rgba(10,12,18,.5)';
      for (let y = DECK_T + 13; y < DECK_T + 24; y += 2.4) g.fillRect(cx + d * 9 - 5, y, 10, 0.8);
    }
    g.fillStyle = '#3a3f4c';
    g.beginPath();
    g.roundRect(cx - 3, DECK_T + 12, 6, 18, 2);
    g.fill();
    // The deck's edge: a painted steel channel, its ends rounded, chips through to the steel, a rust run, frost along the top.
    g.beginPath();
    g.roundRect(x0, 0, x1 - x0, DECK_T, 2.5);
    g.fillStyle = vgrad(g, 0, DECK_T, [[0, '#c29a48'], [0.4, '#9a7a36'], [1, '#5e4a22']]);
    g.fill();
    g.save();
    g.clip();
    for (let x = x0 + 3 + r() * 8; x < x1 - 3; x += 7 + r() * 12) {
      g.fillStyle = `rgba(40,44,56,${(0.25 + r() * 0.3).toFixed(2)})`;
      g.beginPath();
      g.ellipse(x, 1.5 + r() * (DECK_T - 3), 1 + r() * 2.2, 0.6 + r() * 0.8, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(110,64,36,.45)';
    g.fillRect(x0 + h.w * 0.62, 3, 1, DECK_T);
    g.restore();
    g.fillStyle = 'rgba(240,246,255,.9)';
    g.beginPath();
    g.moveTo(x0 + 2, -0.4);
    for (let x = x0 + 2; x <= x1 - 2; x += 6) g.lineTo(x, 0.8 + Math.max(0, Math.sin(x * 0.11)) * 1.1);
    g.lineTo(x1 - 2, -0.4);
    g.closePath();
    g.fill();
    // Icicles off the frame.
    for (const x of [x0 + 10, cx + 22, x1 - 12]) {
      g.fillStyle = 'rgba(206,222,246,.8)';
      g.beginPath();
      g.moveTo(x - 1.2, DECK_T);
      g.lineTo(x + 1.2, DECK_T);
      g.lineTo(x, DECK_T + 4 + r() * 5);
      g.closePath();
      g.fill();
    }
  });
// Where the cage was last frame and when it last moved, for the beacon.
const cage = { y: null, at: -1e9 };
function drawHoist(g, s, camp, vx, now) {
  const h = s.hoist;
  const y = camp?.hs?.[0] ?? h.low;
  if (cage.y !== null && cage.y !== y) cage.at = now;
  cage.y = y;
  const x0 = h.x;
  const x1 = h.x + h.w;
  const pts = [[x0 + 2, y], [x1 - 2, y], [x1, y + 2], [x1, y + DECK_T - 2], [x1 - 2.5, y + DECK_T], [x0 + 2.5, y + DECK_T], [x0, y + DECK_T - 2], [x0, y + 2]];
  // Its turned ends: the front's paint carried round the corner, the underside in the dark.
  for (const f of sides(vx, pts)) quad(g, f.q, f.n[1] > 0.5 ? '#3a3f4c' : f.n[0] < 0 ? '#7a6230' : '#5e4a22');
  drawTop(g, vx, hoistTop(h), y, 12);
  onPlane(g, vx, -DZ, () => {
    stamp(g, hoistFront(h), 0, y);
    const bx = (x0 + x1) / 2;
    const by = y + DECK_T + 6;
    // The beacon on the drive's frame, turning while it moves and a moment after.
    const on = now - cage.at < 600;
    if (on) glow(g, '255,170,60', bx, by, 14, 0.35 + 0.45 * Math.abs(Math.sin(((now / 260) % 1) * Math.PI)));
    g.fillStyle = on ? '#ffc46a' : '#6b5426';
    g.beginPath();
    g.arc(bx, by, 1.8, 0, TAU);
    g.fill();
  });
}

// ---------- The jump form (Nov 28) ----------
// The next storey's core going up on the roof's right end: plywood faces on steel walers, a work deck on top with its rail, a lamp on a
// post over it, snow drifted at its foot so it doesn't meet the roof on a line. Solid: the room's `risers` (campaign.js `SITE_FORM`).
const FORM_H = 228;
const formFront = (f, y) =>
  sprite(`siteform${f.x},${y}`, [f.x - 14, y - FORM_H - 44, f.w + 24, FORM_H + 50], (g) => {
    const r = seeded(Math.abs(f.x) * 3 + 17);
    const x0 = f.x;
    const x1 = f.x + f.w;
    const top = y - FORM_H;
    g.beginPath();
    g.moveTo(x0 + 3, top);
    g.lineTo(x1 - 3, top);
    g.quadraticCurveTo(x1, top, x1, top + 3);
    g.lineTo(x1, y);
    g.lineTo(x0, y);
    g.lineTo(x0, top + 3);
    g.quadraticCurveTo(x0, top, x0 + 3, top);
    g.closePath();
    g.fillStyle = vgrad(g, top, y, [[0, '#8a7656'], [0.5, '#76654a'], [1, '#5c4f3c']]);
    g.fill();
    g.save();
    g.clip();
    // Each sheet its own tone, soft joints between them, wet stains run down the faces.
    for (let yy = top, k = 0; yy < y; yy += 58, k++) {
      g.fillStyle = k % 2 ? 'rgba(255,236,200,.05)' : 'rgba(20,16,10,.08)';
      g.fillRect(x0, yy, f.w, 58);
      g.fillStyle = 'rgba(30,24,16,.3)';
      g.beginPath();
      g.ellipse((x0 + x1) / 2, yy, f.w * 0.6, 0.7, 0, 0, TAU);
      g.fill();
    }
    for (let x = x0 + 3 + r() * 6; x < x1 - 2; x += 5 + r() * 9) {
      g.fillStyle = `rgba(40,30,20,${(0.06 + r() * 0.1).toFixed(2)})`;
      g.fillRect(x, top + r() * FORM_H * 0.8, 1 + r(), 10 + r() * 40);
    }
    // The walers: steel channels across, lit on top, a tie nut at each end, snow on them.
    for (const wy of [top + 34, top + 110, top + 186]) {
      g.fillStyle = STEEL;
      g.fillRect(x0 - 1, wy, f.w + 2, 6);
      g.fillStyle = STEEL_LIT;
      g.fillRect(x0 - 1, wy, f.w + 2, 1);
      for (const x of [x0 + 9, x1 - 9]) {
        g.fillStyle = '#4a5470';
        g.beginPath();
        g.arc(x, wy + 3, 1.6, 0, TAU);
        g.fill();
      }
      g.fillStyle = 'rgba(240,246,255,.9)';
      g.beginPath();
      g.ellipse(x0 + f.w * (0.3 + r() * 0.4), wy - 0.3, 8 + r() * 10, 1.4, 0, Math.PI, TAU);
      g.fill();
    }
    g.restore();
    // The work deck on top: boards jutting past the faces, a rail on posts, the lamp on its post leaning out over the roof.
    g.fillStyle = '#4a3824';
    g.fillRect(x0 - 6, top - 3, f.w + 12, 4);
    g.fillStyle = 'rgba(240,246,255,.95)';
    g.fillRect(x0 - 5, top - 4.4, f.w + 10, 1.6);
    for (const x of [x0 - 4, (x0 + x1) / 2, x1 + 4]) line(g, '#3e4658', 1.4, [[x, top - 3], [x, top - 26]]);
    line(g, '#3e4658', 1.4, [[x0 - 5, top - 25], [x1 + 5, top - 25]]);
    line(g, '#3e4658', 1, [[x0 - 5, top - 14], [x1 + 5, top - 14]]);
    line(g, '#2c3346', 1.6, [[x0 + 6, top - 3], [x0 + 6, top - 36], [x0 - 4, top - 38]]);
    g.fillStyle = '#2c3346';
    g.beginPath();
    g.roundRect(x0 - 12, top - 42, 10, 7, 2);
    g.fill();
    g.fillStyle = '#ffe3b0';
    g.fillRect(x0 - 11, top - 36, 8, 1.6);
    // The drift at its foot, round clumps, so it never meets the roof on a line.
    g.fillStyle = 'rgba(236,242,252,.95)';
    for (let x = x0 - 6; x < x1 + 6; x += 7) {
      g.beginPath();
      g.ellipse(x, y - 1, 6 + r() * 4, 3 + r() * 3, 0, Math.PI, TAU);
      g.fill();
    }
  });
const formLamp = (f, y) => [f.x - 7, y - FORM_H - 34];
function drawForm(g, pl, f, vx) {
  const y = pl.y;
  const top = y - FORM_H;
  const pts = [[f.x + 3, top], [f.x + f.w - 3, top], [f.x + f.w, top + 3], [f.x + f.w, y], [f.x, y], [f.x, top + 3]];
  // Its turned end: the plywood carried round the corner, darker away from the moon.
  for (const q of sides(vx, pts)) quad(g, q.q, q.n[0] < 0 ? '#6e5e44' : '#4c4132');
  onPlane(g, vx, -DZ, () => stamp(g, formFront(f, y)));
}

// ---------- The crane, far back (snow.js drawSnowWorld) ----------
// A tower crane rooted below the mountain's lip behind the building: a lattice mast, the slewing ring and cab, the jib out over the road
// with its trolley, the counter-jib with its concrete blocks, the A-frame and its pendant ties. Its hook hangs live (drawSiteLive).
const MAST_W = 26;
// Low enough that the jib shows across the top of the screen over the tower (at -170 only the mast showed, the hook in the open sky).
// Nov 28: the tower is taller, so the jib stands this far over its roof.
const JIB_OVER = 170;
const jibOf = (s) => s.floors[0].y - JIB_OVER;
const JIB_R = 640;
const JIB_L = 210;
const craneSprite = (cx, JIB_Y) =>
  sprite(`sitecrane${cx},${JIB_Y}`, [cx - JIB_L - 60, JIB_Y - 90, JIB_L + JIB_R + 120, GROUND - JIB_Y + 200], (g) => {
    const lattice = (x0, y0, x1, y1, w, n) => {
      // A square-section lattice between two points: two chords, its zigzag.
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const nx = (-dy / len) * w;
      const ny = (dx / len) * w;
      const A = [x0, y0];
      const B = [x1, y1];
      const A2 = [x0 + nx, y0 + ny];
      const B2 = [x1 + nx, y1 + ny];
      line(g, '#1f2533', 2.2, [A, B]);
      line(g, '#1f2533', 2.2, [A2, B2]);
      g.strokeStyle = '#2a3142';
      g.lineWidth = 1.1;
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const p = [mix(A[0], B[0], u), mix(A[1], B[1], u)];
        const q = [mix(A2[0], B2[0], u), mix(A2[1], B2[1], u)];
        if (i % 2) {
          g.moveTo(p[0], p[1]);
          g.lineTo(q[0], q[1]);
        } else {
          g.moveTo(q[0], q[1]);
          g.lineTo(p[0], p[1]);
        }
        if (i < n) {
          const u2 = (i + 1) / n;
          g.moveTo(i % 2 ? q[0] : p[0], i % 2 ? q[1] : p[1]);
          g.lineTo(i % 2 ? mix(A[0], B[0], u2) : mix(A2[0], B2[0], u2), i % 2 ? mix(A[1], B[1], u2) : mix(A2[1], B2[1], u2));
        }
      }
      g.stroke();
      // The moon down the left chord.
      line(g, 'rgba(150,166,204,.45)', 0.8, [[A[0] - 0.8, A[1]], [B[0] - 0.8, B[1]]]);
    };
    // The mast, its foot lost below in the dark.
    lattice(cx - MAST_W / 2, GROUND + 180, cx - MAST_W / 2, JIB_Y + 14, -MAST_W, 34);
    // The slewing ring and the cab on the jib's right.
    g.fillStyle = '#222838';
    g.fillRect(cx - MAST_W / 2 - 4, JIB_Y + 8, MAST_W + 8, 8);
    g.fillStyle = '#2c3346';
    g.beginPath();
    g.roundRect(cx + MAST_W / 2 + 1, JIB_Y + 6, 22, 20, 3);
    g.fill();
    g.fillStyle = 'rgba(255,214,150,.75)';
    g.fillRect(cx + MAST_W / 2 + 5, JIB_Y + 10, 14, 8);
    g.fillStyle = 'rgba(240,246,255,.9)';
    g.fillRect(cx + MAST_W / 2 + 1, JIB_Y + 5, 22, 1.6);
    // The jib out over the road, thinning to its tip, and the counter-jib back over the building.
    lattice(cx, JIB_Y, cx + JIB_R, JIB_Y + 4, 14, 44);
    lattice(cx, JIB_Y, cx - JIB_L, JIB_Y + 2, 12, 14);
    // The counterweights: concrete blocks slung in the counter-jib's end, its chords running over them, in the night's shade (Nov 27,
    // rating: pale and hung below the jib, they read as boxes floating).
    for (let k = 0; k < 3; k++) {
      const bx = cx - JIB_L + 14 + k * 14;
      const by = JIB_Y + 4;
      g.fillStyle = k % 2 ? '#3f4659' : '#474e62';
      g.beginPath();
      g.roundRect(bx, by, 13, 22, 1.5);
      g.fill();
      g.fillStyle = 'rgba(12,15,24,.45)';
      g.fillRect(bx + 9, by, 4, 22);
      g.fillStyle = 'rgba(150,166,204,.35)';
      g.fillRect(bx, by, 1, 22);
    }
    line(g, '#1f2533', 2, [[cx - JIB_L + 10, JIB_Y + 4], [cx - JIB_L + 10, JIB_Y + 28], [cx - JIB_L + 58, JIB_Y + 28], [cx - JIB_L + 58, JIB_Y + 4]]);
    // The A-frame over the mast and its ties to both jibs.
    const apex = [cx + 2, JIB_Y - 72];
    line(g, '#1f2533', 2.4, [[cx - 10, JIB_Y], apex, [cx + 14, JIB_Y]]);
    line(g, '#2a3142', 1, [apex, [cx + JIB_R * 0.62, JIB_Y + 1]]);
    line(g, '#2a3142', 1, [apex, [cx + JIB_R * 0.3, JIB_Y]]);
    line(g, '#2a3142', 1, [apex, [cx - JIB_L + 20, JIB_Y]]);
    // Snow caught here and there along the jib's top chord, in drifts of its own length (Nov 27, rating: even dashes read as a ruled line).
    const sr = seeded(cx * 7 + 3);
    g.fillStyle = 'rgba(214,224,242,.7)';
    for (let x = cx - JIB_L + sr() * 30; x < cx + JIB_R - 30; x += 30 + sr() * 70) {
      const w = 6 + sr() * 22;
      const y = JIB_Y - 0.6 + ((x - cx) / JIB_R) * 4 * (x > cx ? 1 : 0.5);
      g.beginPath();
      g.ellipse(x + w / 2, y, w / 2, 1, 0, Math.PI, TAU);
      g.fill();
    }
  });
// Where the trolley runs out on the jib, and its hook's line hangs from (world, before the crane's depth).
const TROLLEY = 0.34;
export const craneHook = (cx, JIB_Y) => [cx + JIB_R * TROLLEY, JIB_Y + 8 + 4 * TROLLEY];

// ---------- The plane (Nov 27) and the glint (Nov 28) ----------
// The transport that dropped you on its pass over the shoulder, small and high, its nav lights blinking, flying on (Nov 28, Adrian: it
// isn't shot down any more). Drawn far off: it keeps its place on the screen, nothing in the world hides it.
// When the pass started (page clock); null: not this road, or not yet. `pinged`: the glint's sound played.
const sky = { t0: null, pinged: false };
export const startSky = (now) => Object.assign(sky, { t0: now, pinged: false });
export const stopSky = () => Object.assign(sky, { t0: null, pinged: false });
export const skyState = () => sky;
// Across the screen 0-1 and its height in the world at time t on its pass (slowly, left to right, a gentle climb).
const PASS_MS = 26000;
// It starts well onto the screen (Nov 27, rating: from off the left a quick player had it hit off screen), so the hit is in sight.
const planeAt = (t) => [0.16 + (t / PASS_MS) * 0.9, 74 - (t / PASS_MS) * 26];
const planeSprite = () =>
  sprite('siteplane', [-34, -12, 68, 24], (g) => {
    // Side-on, heading right: high wing, four engines under it, the tail up, the ramp's line under the tail.
    g.fillStyle = '#1a2030';
    g.beginPath();
    g.moveTo(-30, 1);
    g.quadraticCurveTo(-26, -5, -14, -5);
    g.lineTo(18, -5);
    g.quadraticCurveTo(28, -5, 31, 0);
    g.quadraticCurveTo(28, 4, 18, 4);
    g.lineTo(-16, 4);
    g.quadraticCurveTo(-26, 4, -30, 1);
    g.closePath();
    g.fill();
    // The tail fin and plane.
    g.beginPath();
    g.moveTo(-22, -4);
    g.lineTo(-29, -12);
    g.lineTo(-24, -12);
    g.lineTo(-14, -4);
    g.closePath();
    g.fill();
    // The wing seen edge on, a touch of its top in the moon, engines hung under.
    g.fillStyle = '#242b3e';
    g.fillRect(-6, -6.5, 20, 2.2);
    g.fillStyle = 'rgba(160,176,214,.6)';
    g.fillRect(-6, -6.8, 20, 0.8);
    g.fillStyle = '#141924';
    for (const x of [-2, 8]) g.fillRect(x, -4.4, 5, 2.4);
    // Cockpit glass, a strip of lit portholes.
    g.fillStyle = 'rgba(255,214,150,.55)';
    for (let x = -12; x < 14; x += 4) g.fillRect(x, -1.6, 1.4, 1.2);
    g.fillStyle = 'rgba(170,190,230,.7)';
    g.fillRect(24, -3, 4, 1.6);
  });
// The far range the rocket climbs from: off the right of the screen, low.
const launchFrom = (l, w) => [l + w * 0.86, 300];
// `fire`: only the fire's light, drawn again over the night's light map (snow.js drawSnowOver) so the blast glows instead of reading as an
// ember; everything else is drawn once, behind the floors.
export function drawPlaneSky(g, l, right, now) {
  if (sky.t0 === null) return;
  const w = right - l;
  const t = now - sky.t0;
  const [pu, py] = planeAt(t);
  if (pu > 1.1) return;
  const px = l + w * pu;
  // The plane on its pass, a faint vapour behind its engines, its lights: red port, white tail, a blink.
  g.globalAlpha = 0.95;
  stamp(g, planeSprite(), px, py);
  g.globalAlpha = 1;
  for (let i = 1; i < 6; i++) glow(g, '200,212,236', px - 30 - i * 9, py - 2, 3 + i, 0.05 * (1 - i / 6));
  if (now % 1300 < 120) glow(g, '255,90,70', px + 2, py + 3, 5, 0.9);
  if ((now + 650) % 1300 < 120) glow(g, '255,255,255', px - 29, py - 11, 5, 0.9);
}
// The glint (Nov 28, Adrian's pick: someone on a far ridge is watching you land; Area 4's far-station sniper). A breath after you land a
// scope catches the moon on the slopes to the right: a pin of light that flares to a thin cross, holds, trembles once, and is gone. Far
// off, so it keeps its place on the screen like the plane. Over the night's light, so it shines. Timings mine.
const GLINT_AT = 2600;
const GLINT_MS = 1800;
function drawGlint(g, view, now) {
  if (sky.t0 === null) return;
  const t = now - sky.t0 - GLINT_AT;
  if (t < 0 || t > GLINT_MS) return;
  if (!sky.pinged) {
    sky.pinged = true;
    play('glint');
  }
  const u = t < 260 ? (t / 260) ** 0.6 : t > GLINT_MS - 500 ? (GLINT_MS - t) / 500 : 1;
  const tw = 0.86 + 0.14 * Math.sin(t / 55) * Math.sin(t / 140);
  const x = view.l + view.w * 0.86;
  const y = view.t + view.h * 0.5;
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,232,180', x, y, 30 * u, 0.35 * u);
  glow(g, '255,244,220', x, y, 8 * u, 0.8 * u * tw);
  g.fillStyle = `rgba(255,248,230,${(0.85 * u * tw).toFixed(3)})`;
  // The flare's two thin arms, the long one level (a lens's streak), tapering.
  for (const [rx, ry] of [[26 * u * tw, 0.7], [0.7, 10 * u * tw]]) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------- The world behind the floors (snow.js drawSnowWorld) ----------
export function drawSiteBack(g, road, l, right, vx, now) {
  const s = siteOf(road);
  if (!s) return;
  // Only over the tower's stretch: the films further down the road (climb.js, brutefilm.js) draw this road too.
  if (l < s.x1 + 1500) drawPlaneSky(g, l, right, now);
  if (s.crane - JIB_L - 80 < right && s.crane + JIB_R + 80 > l) onPlane(g, vx, CRANE_Z, () => {
    stamp(g, craneSprite(s.crane, jibOf(s)));
    drawHook(g, s, now);
  });
  if (s.x1 + 100 < l || s.x0 - 100 > right) return;
  onPlane(g, vx, BACK_Z, () => stamp(g, backSprite(s)));
}
// Over the night's light (snow.js drawSnowOver): the blast's light again, so it glows.
export function drawSiteOver(g, road, view, now) {
  const s = siteOf(road);
  if (s && view.l < s.x1 + 1500) drawGlint(g, view, now);
}

// The crane's hook on its line, swinging slow, a bundle of beams slung under it, snow on top; the aviation light at the jib's tip.
// In the crane's own depth (drawSiteBack), so it hangs behind the tower's frame.
const HOOK_LEN = 66;
function drawHook(g, s, now) {
  const [hx, hy] = craneHook(s.crane, jibOf(s));
  const len = HOOK_LEN;
  const sw = Math.sin(now / 2300) * 0.05 + Math.sin(now / 900) * 0.01;
  const bx = hx + Math.sin(sw) * len;
  const by = hy + Math.cos(sw) * len;
  line(g, '#151a26', 1, [[hx - 1.5, hy], [bx - 1.5, by]]);
  line(g, '#151a26', 1, [[hx + 1.5, hy], [bx + 1.5, by]]);
  g.fillStyle = '#1f2533';
  g.fillRect(hx - 6, hy - 4, 12, 6);
  // The block and hook, then the slings and the bundle of beams, snow on its top.
  g.save();
  g.translate(bx, by);
  g.rotate(sw);
  g.fillStyle = '#c9a43a';
  g.fillRect(-4, 0, 8, 9);
  g.strokeStyle = '#2a2a2a';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(0, 13, 3, -0.4, Math.PI);
  g.stroke();
  line(g, '#2a2a2a', 0.8, [[0, 15], [-22, 28]]);
  line(g, '#2a2a2a', 0.8, [[0, 15], [22, 28]]);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = k % 2 ? '#2c3346' : '#353d52';
    g.fillRect(-30, 28 + k * 4, 60, 4);
  }
  g.fillStyle = 'rgba(240,246,255,.9)';
  g.fillRect(-29, 27, 58, 1.4);
  g.restore();
  // The aviation light at the jib's tip.
  if (now % 1800 < 900) glow(g, '255,80,60', s.crane + JIB_R - 4, jibOf(s) + 6, 7, 0.9);
}

// ---------- Live, on the floors (snow.js drawSnowLive) ----------
// The crane's hook swinging slow on its line with a bundle of beams slung under it; the festoon's bulbs swaying under each slab; the tarps
// breathing; the netting off the scaffold's top lift; the aviation light on the crane's jib.
const BULB_Z = DZ - 4;
export function drawSiteLive(g, road, camp, l, right, vx, now) {
  const s = siteOf(road);
  if (!s) return;
  if (s.x1 + 100 < l || s.x0 - 100 > right) return;
  if (s.hoist) drawHoist(g, s, camp, vx, now);
  onPlane(g, vx, BULB_Z, () => {
    // The festoon under each slab: a cable in swags between the columns, a bulb at each low point.
    for (const [fy, cy, a, b] of storeys(s)) {
      void fy;
      const y0 = cy + 4;
      const pts = [];
      // Soft swags, faint (Nov 27, rating: dark and sharp it read as a zigzag stitched along the slab).
      for (let x = a + 8; x <= b - 8; x += 3) pts.push([x, y0 + Math.sin(((x - a - 8) / 55) * Math.PI) ** 2 * 6]);
      line(g, 'rgba(18,22,32,.5)', 0.7, pts);
      for (let x = a + 8 + 27; x < b - 8; x += 55) {
        const sw = Math.sin(now / 700 + x * 0.1) * 0.8;
        const yb = y0 + 8;
        line(g, '#121620', 0.6, [[x, yb - 1], [x + sw, yb + 3]]);
        glow(g, WARM, x + sw, yb + 5, 9, 0.5);
        g.fillStyle = '#ffe3b0';
        g.beginPath();
        g.arc(x + sw, yb + 5, 1.6, 0, TAU);
        g.fill();
      }
    }
  });
  // The netting off the scaffold's top lift, stirring (no scaffold with the hoist, Nov 28).
  if (!s.hoist) onPlane(g, vx, SCAFF_Z, () => {
    const xa = s.x0 - 50;
    const xb = s.x0 - 4;
    const top = s.floors[0].y - 70;
    const st = Math.sin(now / 1300) * 4 + Math.sin(now / 470) * 1.2;
    g.fillStyle = 'rgba(30,44,58,.55)';
    g.beginPath();
    g.moveTo(xa, top);
    g.lineTo(xb, top);
    g.quadraticCurveTo(xb + st, top + 40, xb + st * 0.5, top + 74);
    g.lineTo(xa + st * 0.8, top + 70);
    g.quadraticCurveTo(xa + st, top + 36, xa, top);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(120,140,170,.18)';
    g.lineWidth = 0.6;
    for (let k = 1; k < 6; k++) {
      g.beginPath();
      g.moveTo(mix(xa, xb, k / 6), top);
      g.quadraticCurveTo(mix(xa, xb, k / 6) + st, top + 40, mix(xa, xb, k / 6) + st * 0.6, top + 72);
      g.stroke();
    }
  });
}

// ---------- The light (snow.js lightMap) ----------
// Multiplied: dark under each slab, darkest at the back; the ground floor the darkest, under everything. Added: the festoons' warm pools on
// each storey's floor, the work lamp by the way out, the crane cab's window.
export function siteShade(g, road) {
  const s = siteOf(road);
  if (!s) return;
  // Each a sheet that fades out at both ends and its foot (docs/2.5d.md rule 6: a box of shade showed its edges down the snow).
  const FADE = 46;
  for (const [fy, cy, a, b] of storeys(s)) {
    const w = b - a + FADE * 2;
    const h = fy + 24 - cy;
    const c = canvas(w, h);
    const k = c.getContext('2d');
    k.fillStyle = vgrad(k, 0, h, [[0, '#7c84a8'], [0.55, '#959dbe'], [1, '#c4cae2']]);
    k.fillRect(0, 0, w, h);
    k.globalCompositeOperation = 'destination-out';
    k.fillStyle = hgrad(k, 0, w, [[0, 'rgba(0,0,0,1)'], [(FADE * 1.4) / w, 'rgba(0,0,0,0)'], [1 - (FADE * 1.4) / w, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    k.fillRect(0, 0, w, h);
    k.fillStyle = vgrad(k, 0, h, [[0, 'rgba(0,0,0,0)'], [(fy - cy - 10) / h, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    k.fillRect(0, 0, w, h);
    g.drawImage(c, a - FADE, cy, w, h);
  }
}
export function siteGlow(g, road) {
  const s = siteOf(road);
  if (!s) return;
  // The form's lamp over the roof.
  if (s.form) {
    const [lx, ly] = formLamp(s.form, s.floors[0].y);
    glow(g, WARM, lx, ly + 6, 60, 0.45, 40);
    glow(g, WARM, lx + 30, s.floors[0].y - 4, 150, 0.4, 14);
  }
  for (const [fy, cy, a, b] of storeys(s)) {
    for (let x = a + 35; x < b - 8; x += 55) {
      glow(g, WARM, x, cy + 14, 40, 0.4, 30);
      glow(g, WARM, x, fy - 2, 46, 0.32, 10);
    }
  }
}
