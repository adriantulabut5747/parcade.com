// Area 1 after the sewer (Nov 28, Adrian: "the truck depot", his sketch): the manhole comes up in the Boss's truck depot at night in the
// snow. Left, the truck garage, cut away so you see in (his: the one interior you see): a black truck with the gold crest, two of his men
// at cards on a cable reel by a burning drum, a bulb on a cord; over its left half a second storey (decoration, his), a sign on the roof.
// Behind the yard a plain brick warehouse, windows only along its top (his). Right, the guards' hut, one storey, two small high windows
// (his), and the two crates against it (his: the way out). The lamp post lights the garage's apron and never the manhole (his): its
// right lamp is dead. My extras he picked: the steam off the cover, the yard's clutter, the company's name over the garage, the cat.
// Nov 28, later (Adrian: "i dont like the colors of the buildings", bigger, wider, more life, "triple a", the War Room's light; second
// pass, mine, unseen): one palette for the whole yard, night navy against warm light: the warehouse in dark old brick (pilasters, a corbel
// table, arched windows, a stone string course, a ghost sign, a loading door and its hoist, a water tower), the garage in black steel
// cladding with gold trim, the hut in pale render with a steel door, the crates in timber; every face's light baked into it (moon from
// the left, occlusion under every coping and at every foot, the lamp's and the windows' spill on the brick, `bake`); block ends painted
// in the front's material carried round the corner (`endTex`). Life: crows on the parapet that go when you come, the Boss's flag, the
// hoist's hook, a man pacing behind the office blind, a set flickering in the hut, the bulb swinging, the card players breathing, gusts
// off the roofs, drips, Juno's searchlight over the sky. Layout numbers are campaign.js `DEPOT` (the rest is laid out from them, `lay`);
// snow.js calls in here. The light map (`depotShade`, `depotGlow`) holds only what lies on the play line; light on the back walls is baked
// into them, so nothing slides as the camera follows you (Adrian, Nov 28, later: it follows you everywhere here).
import { play } from './audio.js';
import { mafiaBody } from './boss.js';
import { sprite, stamp } from './heroes.js';
import { DZ, VY, drawTop, onPlane, pr, sOf } from './depth.js';
import { glow, hgrad, line, mix, seeded, vgrad } from './paint.js';
import { stand } from './sniper.js';

const TAU = Math.PI * 2;
const G = 420;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dep = (road) => road?.snow?.depot ?? null;
// How much the camera is at the depot, 0 to 1, easing over 600 at each end (snow.js lowers its mist under the yard wall's foot).
export const depotAt = (road, x) => {
  const d = dep(road);
  if (!d) return 0;
  return clamp(Math.min((x - d.x0 + 600) / 600, (d.store[1] + 900 - x) / 600), 0, 1);
};
export const inDepot = (road, x) => {
  const d = dep(road);
  return !!d && x > d.x0 - 30 && x < d.store[1] + 310;
};
// Where you are (snow.js `drawSnowOver` passes it): the crows watch for you.
let youX = -1e9;
export const noteDepot = (me) => {
  if (me) youX = me.x;
};

// Depths (0 the play line, + further back): the warehouse just behind the yard's back edge, its upper tier set back; the garage's inside
// back wall well behind; the truck between; the men and the clutter at the back of the floor.
const STORE_Z = DZ + 2;
const STORE_D = 46;
const UPPER_Z = 50;
const BACK_Z = 66;
const TRUCK_Z = 38;
const MEN_Z = 6;
const LAMP_Z = DZ - 3;
const OFFICE_Z = 26;
const SIGN_Z = -4;
const CLUT_Z = 11;
const STORE_Y = 96;
const UPPER_Y = 22;
const LAMP_H = 248;

// Everything else laid out from campaign.js DEPOT.
const lays = new WeakMap();
function lay(d) {
  let o = lays.get(d);
  if (o) return o;
  const h = d.hut;
  const [s0, s1] = d.store;
  const mid = (d.men[0][0] + d.men[1][0]) / 2;
  const pier = [];
  for (let x = s0; x < s1 - 60; x += 300) pier.push(x);
  pier.push(s1 - 18);
  // Two arched windows to a bay, lit here and there; the bay with the loading door has none.
  const doorBay = 2;
  const wins = [];
  for (let i = 0; i + 1 < pier.length; i++) {
    if (i === doorBay) continue;
    const a = pier[i] + 18;
    const b = pier[i + 1];
    for (const u of [0.3, 0.7]) wins.push([Math.round(mix(a, b, u) - 13), (i * 2 + (u > 0.5 ? 1 : 0)) % 5 === 1]);
  }
  // Dec 6 (Adrian picked it): the big arch behind the yard is a working loading bay (`loadingBay`), not bricked up.
  const bayI = 1;
  const ba = pier[bayI] + 44;
  const bb = pier[bayI + 1] - 26;
  const upper = [s0 + 330, s0 + 930];
  const uwins = [];
  for (let x = upper[0] + 40; x < upper[1] - 40; x += 74) uwins.push([x, uwins.length === 3 || uwins.length === 6]);
  o = {
    office: [d.x0 + 24, d.x0 + 384],
    officeY: d.roof - 92,
    sign: [d.cut + 160, d.wall - 26],
    signY: d.roof - 42,
    truck: d.cut + 46,
    barrel: d.men[0][0] - 40,
    reel: mid,
    bulb: [mid, d.roof + 66],
    pier,
    wins,
    door: (pier[doorBay] + pier[doorBay + 1]) / 2 + 9,
    ghost: [pier[0] + 24, pier[1] + 4],
    upper,
    uwins,
    tank: s1 - 110,
    flag: upper[0] + 36,
    hutWin: [h.x + 36, h.x + h.w - 66],
    hutWinY: h.top + 24,
    hutDoor: h.x + 150,
    // Dec 6: the forklift parked left of the loading bay, by the woodpile, so the bay shows (it stood in front of it).
    fork: d.man - 40,
    pallets: d.man + 238,
    crows: [h.x + 20, h.x + 48, h.x + 90, h.x + 118],
    bayI,
    bay: { a: ba, b: bb, mid: (ba + bb) / 2, rad: (bb - ba) / 2, top: STORE_Y + 92, cy: STORE_Y + 92 + (bb - ba) / 2 },
  };
  lays.set(d, o);
  return o;
}

// Snow, the same values as the road's (snow.js).
const SNOW = ['#f6f9fd', '#dfe8f5', '#b9c8df', '#8e9fc0'];
const WARM = '255,190,120';

// ---------- Small painting helpers ----------
function fill(g, c, pts) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();
}
function ell(g, c, x, y, rx, ry, a = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU);
  g.fill();
}
function rect(g, c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function rrect(g, c, x, y, w, h, rad) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, Math.min(rad, w / 2, h / 2));
  g.fill();
}
// Light baked onto what's already painted (the sprite's own pixels only): `fn` paints shade and glow over it.
function bake(g, fn) {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  fn();
  g.restore();
}
// A rounded cap of snow along a top edge, from x0 to x1 at y (its lumps swell and thin, its crest the brightest line, a blue underside
// curling over the edge, icicles hanging off it). docs/2.5d.md "The edge".
// Dec 5 (Adrian: the snow's look): the cap swells in long drifts and medium lumps, sags over the edge in a lobe now and then (its own shade
// under it on the wall), and the icicles hang in a few clusters, one long and its neighbours short, never an even comb (docs/2.5d.md).
function snowCap(g, x0, x1, y, r, { deep = 5, ice = 0.25, over = 3 } = {}) {
  const ph = r() * 60;
  const top = [];
  const low = [];
  for (let x = x0 - over; x <= x1 + over; x += 2) {
    const u = (x - x0 + over) / (x1 - x0 + over * 2);
    const end = Math.min(1, u * 9, (1 - u) * 9);
    const h = (deep * 0.55 + deep * 0.3 * Math.sin(x * 0.06 + ph) + deep * 0.22 * Math.sin(x * 0.019 + ph * 0.3) + deep * 0.4 * Math.max(0, Math.sin(x * 0.0083 + ph)) ** 3) * end;
    const sag = Math.max(0, Math.sin(x * 0.023 + ph * 1.7)) ** 6 * deep * 0.55 * end;
    top.push([x, y - h * 0.55]);
    low.push([x, y + h * 0.42 + 0.6 + sag]);
  }
  const back = low.slice().reverse();
  // Its shade on what it sits on, soft: two thin bands under the underside.
  fill(g, 'rgba(8,12,26,.16)', [...low.map(([x, yy]) => [x, yy - 0.5]), ...back.map(([x, yy]) => [x, yy + 4.5])]);
  fill(g, 'rgba(8,12,26,.18)', [...low.map(([x, yy]) => [x, yy - 0.5]), ...back.map(([x, yy]) => [x, yy + 2])]);
  fill(g, SNOW[3], [...top.map(([x, yy]) => [x, yy + 1.4]), ...back.map(([x, yy]) => [x, yy + 1.2])]);
  fill(g, SNOW[2], [...top.map(([x, yy]) => [x, yy + 0.8]), ...back]);
  fill(g, SNOW[1], [...top, ...back.map(([x, yy]) => [x, mix(yy, y, 0.62)])]);
  line(g, SNOW[0], 1.1, top.map(([x, yy]) => [x, yy + 0.5]));
  // Icicles: only where a slow field says the eave drips, in clusters of one to three.
  for (let x = x0 + 4 + r() * 10; x < x1 - 4; ) {
    const field = 0.5 + 0.5 * Math.sin(x * 0.029 + ph) * Math.sin(x * 0.0097 + ph * 0.6);
    if (field < 1 - ice * 0.9 || r() < 0.3) {
      x += 6 + r() * 10;
      continue;
    }
    const n = 1 + Math.floor(r() * 3);
    const k0 = Math.floor(r() * n);
    let xx = x;
    for (let k = 0; k < n && xx < x1 - 3; k++) {
      const len = (k === k0 ? 6 + r() * 12 : 2 + r() * 5) * clamp(deep / 5, 0.55, 1.4);
      const w = 0.9 + len * 0.07;
      const yy = (low[Math.round((xx - x0 + over) / 2)]?.[1] ?? y) - 0.6;
      const bend = (r() - 0.5) * 1.2;
      fill(g, 'rgba(196,214,240,.92)', [[xx - w, yy], [xx + w, yy], [xx + bend * 0.5 + 0.25, yy + len * 0.6], [xx + bend, yy + len]]);
      line(g, 'rgba(255,255,255,.75)', 0.5, [[xx - w * 0.4, yy + 0.4], [xx + bend * 0.4 - 0.2, yy + len * 0.55]]);
      xx += 2.2 + r() * 2.6;
    }
    x = xx + 18 + r() * 34;
  }
}
// A soft drift against a foot: lumps, lit crest, blue where it falls toward you.
function drift(g, x0, x1, y, h, r) {
  const top = [];
  for (let x = x0; x <= x1; x += 3) {
    const u = (x - x0) / (x1 - x0);
    const env = Math.sin(Math.PI * u) ** 0.6;
    top.push([x, y - h * env * (0.75 + 0.25 * Math.sin(x * 0.09 + r() * 0.2))]);
  }
  g.fillStyle = vgrad(g, y - h, y + 2, [[0, SNOW[1]], [0.6, SNOW[2]], [1, SNOW[3]]]);
  g.beginPath();
  g.moveTo(x0 - 4, y + 2);
  for (const [x, yy] of top) g.lineTo(x, yy);
  g.lineTo(x1 + 4, y + 2);
  g.closePath();
  g.fill();
  line(g, SNOW[0], 1, top.map(([x, yy]) => [x, yy + 0.6]));
}
// A depth strip drawn like a floor's top (depth.js drawTop), but from z0 (its last row, nearest) to z1 (row 0, furthest).
function band(g, vx, c, y, z0, z1, n = 16) {
  const [bx, , bw, bh] = c.box;
  const k = c.height / bh;
  for (let j = 0; j < n; j++) {
    const t0 = (j * bh) / n;
    const t1 = ((j + 1) * bh) / n;
    const za = z1 - ((z1 - z0) * t0) / bh;
    const zb = z1 - ((z1 - z0) * t1) / bh;
    const s = sOf((za + zb) / 2);
    const y0 = VY + (y - VY) * sOf(za);
    const y1 = VY + (y - VY) * sOf(zb);
    g.drawImage(c, 0, t0 * k, c.width, (t1 - t0) * k, vx + (bx - vx) * s, y0, bw * s, y1 - y0 + (j < n - 1 ? 0.5 : 0));
  }
}
// A block's end facing the middle of the screen, from depth z0 (its corner with the front) to z1, between heights y0 and y1 at x, painted
// with `tex` (a sprite [0, 0, z1 - z0, y1 - y0], u running back from the corner): the front's material carried round the corner, never a
// plain fill (Adrian, Nov 25). `dir` -1 for a left end (seen when the camera's to its left), 1 for a right end.
function endTex(g, vx, x, y0, y1, z0, z1, dir, tex, base) {
  if ((vx - x) * dir <= 0) return;
  const a = pr(vx, x, y0, z0);
  const b = pr(vx, x, y0, z1);
  const c = pr(vx, x, y1, z0);
  const e = pr(vx, x, y1, z1);
  g.save();
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.lineTo(e[0], e[1]);
  g.lineTo(c[0], c[1]);
  g.closePath();
  g.fillStyle = base;
  g.fill();
  g.clip();
  const zw = z1 - z0;
  const h = y1 - y0;
  g.transform((b[0] - a[0]) / zw, (b[1] - a[1]) / zw, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]);
  g.drawImage(tex, 0, 0, zw, h);
  g.restore();
}

// ---------- Materials ----------
// Brick courses in soft patches (a smooth field, never a box with an edge), thicker toward the top where the light catches.
const brickField = (x, y, top) => 0.5 + 0.3 * Math.sin(x * 0.013 + y * 0.021) * Math.sin(x * 0.0051 - y * 0.012) + 0.25 * Math.exp(-(y - top) / 50);
// Dec 5 (Adrian: "not satisfied on the texture"): every brick its own faint tone (large: the field; medium: patches of darker, newer
// bricks where it was mended; small: each brick, a lit top arris on some, a spalled face on a few), joints that read without ruling.
const patchField = (x, y) => Math.sin(x * 0.009 + 1.1) * Math.sin(y * 0.013 + x * 0.004) > 0.55;
function bricks(g, x0, x1, y0, y1, r, a = 0.16) {
  for (let y = y0 + 2; y < y1; y += 5.5) {
    const row = Math.round((y - y0) / 5.5);
    // The bed joint, broken: a run of dark mortar per few bricks, never one ruled line across the wall.
    for (let x = x0 - r() * 30; x < x1; x += 30 + r() * 50) rect(g, `rgba(14,8,7,${(a * (0.5 + r() * 0.5)).toFixed(3)})`, x, y + 4.9, 24 + r() * 30, 0.9);
    for (let x = x0 + (row % 2) * 6; x < x1; x += 12) {
      const k = r();
      const f = brickField(x, y, y0);
      const t = (r() - 0.5) * 2;
      const patch = patchField(x, y);
      const al = a * (0.3 + 0.7 * f) * (0.35 + Math.abs(t)) * (patch ? 1.5 : 1);
      const c = patch ? '22,12,12' : t > 0.35 ? '150,98,78' : t < -0.35 ? '18,10,9' : '96,60,48';
      rect(g, `rgba(${c},${al.toFixed(3)})`, x + 0.6, y + 0.5, 10.8, 4.4);
      rect(g, `rgba(14,8,7,${(a * 0.6).toFixed(3)})`, x, y + 0.5, 0.7, 4.4);
      if (k > 0.86) rect(g, `rgba(196,150,124,${(a * 0.9).toFixed(3)})`, x + 0.8, y + 0.6, 10.2, 0.9);
      if (k < 0.025) {
        fill(g, `rgba(10,6,6,${(a * 2.2).toFixed(3)})`, [[x + 2, y + 1], [x + 9, y + 1.2], [x + 8, y + 4.4], [x + 3.4, y + 4]]);
        line(g, `rgba(170,120,96,${(a * 1.8).toFixed(3)})`, 0.6, [[x + 3.4, y + 4.3], [x + 8, y + 4.6]]);
      }
    }
  }
}
// The warehouse's brick: old, dark, cool in the night; the light is baked on after.
const BRICK = [[0, '#5b3d35'], [0.3, '#4f342e'], [1, '#3b2824']];
// Black steel cladding (the garage): broad shallow ribs, lit soft on the moon's flank only where the light finds them, laps between sheets
// that wander, streaks of rust from the fixings, grime splashed up from the yard.
// Dec 5 (Adrian: "plain dark panels"): sheets a metre or so wide, each its own tone (a few replaced, newer and bluer, one older and
// browner), the corrugation as a real profile (a lit crest on the moon's side, a dark trough, the light swelling and fading along the wall
// in a slow field so it never reads as stripes), the sheets' laps across with a row of screw heads, rust blooming from a few screws and
// running down, a dent or two catching the light on its lower lip, grime splashed up from the yard.
function cladding(g, x0, x1, y0, y1, r, dark = 0) {
  g.fillStyle = vgrad(g, y0, y1, [[0, dark ? '#2e3540' : '#38404c'], [0.6, dark ? '#262c36' : '#2e3540'], [1, '#1a1e25']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Sheets: a tone each.
  for (let x = x0; x < x1; ) {
    const w = 28 + r() * 16;
    const t = r();
    const c = t < 0.15 ? '60,80,120' : t > 0.88 ? '90,60,40' : t < 0.55 ? '0,0,0' : '160,176,206';
    rect(g, `rgba(${c},${(t < 0.15 || t > 0.88 ? 0.12 : 0.06).toFixed(3)})`, x, y0, Math.min(w, x1 - x), y1 - y0);
    x += w;
  }
  for (let x = x0 + 2; x < x1; x += 6) {
    const k = 0.5 + 0.5 * Math.sin(x * 0.011 + 0.7) * Math.sin(x * 0.0037);
    g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(176,192,222,${(0.08 + 0.14 * k).toFixed(3)})`], [0.7, `rgba(176,192,222,${(0.03 + 0.05 * k).toFixed(3)})`], [1, 'rgba(176,192,222,0)']]);
    g.fillRect(x, y0, 1.4, y1 - y0);
    g.fillStyle = vgrad(g, y0, y1, [[0, `rgba(2,4,8,${(0.18 + 0.14 * k).toFixed(3)})`], [1, 'rgba(2,4,8,.12)']]);
    g.fillRect(x + 3, y0, 1.8, y1 - y0);
  }
  // Laps across, each with its screws; rust off a few of them.
  for (let y = y0 + 44 + r() * 20; y < y1 - 24; y += 56 + r() * 26) {
    const pts = [];
    for (let x = x0; x <= x1; x += 20) pts.push([x, y + Math.sin(x * 0.03) * 0.6]);
    line(g, 'rgba(2,4,8,.5)', 1.2, pts);
    line(g, 'rgba(170,186,214,.2)', 0.8, pts.map(([x, yy]) => [x, yy - 1.2]));
    for (let x = x0 + 4; x < x1; x += 12) {
      ell(g, 'rgba(190,200,220,.4)', x, y + 2.4, 0.8, 0.8);
      if (r() < 0.1) {
        ell(g, 'rgba(130,60,24,.4)', x, y + 3, 2.4, 1.6);
        g.fillStyle = vgrad(g, y + 3, y + 30, [[0, 'rgba(130,60,24,.35)'], [1, 'rgba(130,60,24,0)']]);
        g.fillRect(x - 0.8, y + 3, 1.6 + r(), 20 + r() * 20);
      }
    }
  }
  // Dents: a shade above, a lit lip below.
  for (let k = 0; k < (x1 - x0) / 120; k++) {
    const dx = x0 + 20 + r() * (x1 - x0 - 40);
    const dy = y0 + 30 + r() * (y1 - y0 - 70);
    const w = 6 + r() * 8;
    ell(g, 'rgba(2,4,8,.2)', dx, dy, w, w * 0.4);
    g.strokeStyle = 'rgba(180,196,226,.16)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(dx, dy, w * 0.9, w * 0.38, 0, 0.35, Math.PI - 0.35);
    g.stroke();
  }
  // Grime splashed up from the yard, uneven along the foot.
  for (let x = x0; x < x1; x += 20) {
    const h = 24 + 14 * Math.sin(x * 0.02) + r() * 10;
    g.fillStyle = vgrad(g, y1 - h, y1, [[0, 'rgba(14,12,10,0)'], [1, 'rgba(14,12,10,.5)']]);
    g.fillRect(x, y1 - h, 20.5, h);
  }
}
// A gold trim band (the Boss's colours), dulled by the weather.
function goldTrim(g, x0, x1, y, h = 3) {
  g.fillStyle = vgrad(g, y, y + h, [[0, '#d4ae58'], [1, '#8a6a2a']]);
  g.fillRect(x0, y, x1 - x0, h);
  rect(g, 'rgba(6,6,8,.5)', x0, y + h, x1 - x0, 1);
}
// Pale cement render (the guards' hut): patched, damp tongues from the coping, splash at the foot.
const RENDER = [[0, '#b4aa94'], [0.55, '#9f9682'], [1, '#776f60']];

// ---------- The warehouse behind the yard ----------
// Big shapes: bays between pilasters, a corbel table under the parapet, a stone string course under the windows, a plinth; medium: the
// arched windows (only along the top, his), the loading door and its hoist, the ghost of an old painted name, soot tongues from the
// parapet, downpipes; small: courses in patches, sills, a few stains. Then the light: moon from the left and on the parapet, dark under
// the coping and toward the foot, the lamp's spill at its left end, each lit window's spill on the brick under it.
function archWindow(g, x, y, w, h, lit, r) {
  const arch = (dx, dy, ww, hh) => {
    g.beginPath();
    g.moveTo(x + dx, y + dy + hh);
    g.lineTo(x + dx, y + dy + ww / 2);
    g.arc(x + dx + ww / 2, y + dy + ww / 2, ww / 2, Math.PI, 0);
    g.lineTo(x + dx + ww, y + dy + hh);
    g.closePath();
  };
  // Voussoirs: a ring of lighter brick round the head, the keystone pale.
  g.fillStyle = '#6a4a3e';
  arch(-4, -4, w + 8, h + 4);
  g.fill();
  rect(g, '#8c8276', x + w / 2 - 2.5, y - 5, 5, 6);
  g.fillStyle = '#1d1514';
  arch(-1, -1, w + 2, h + 1);
  g.fill();
  if (lit) {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#ffdc9a'], [0.6, '#f0b064'], [1, '#d88c44']]);
    arch(0, 0, w, h);
    g.fill();
    // Dec 5 (Adrian): no one at the glass. A shelf of boxes and the room's darker back corner.
    g.fillStyle = hgrad(g, x, x + w, [[0, 'rgba(120,64,26,0)'], [1, 'rgba(120,64,26,.35)']]);
    g.fillRect(x, y, w, h);
    rect(g, 'rgba(120,70,30,.4)', x, y + h * 0.7, w * 0.5, 2);
  } else {
    g.fillStyle = vgrad(g, y, y + h, [[0, '#24304a'], [1, '#111827']]);
    arch(0, 0, w, h);
    g.fill();
    // The moon in the glass, one soft slant.
    g.save();
    arch(0, 0, w, h);
    g.clip();
    fill(g, 'rgba(160,182,224,.16)', [[x + w * 0.1, y], [x + w * 0.5, y], [x + w * 0.1, y + h], [x - w * 0.3, y + h]]);
    g.restore();
  }
  // Glazing bars.
  rect(g, '#1d1514', x + w / 2 - 0.8, y + 2, 1.6, h - 2);
  for (const k of [0.45, 0.75]) rect(g, '#1d1514', x, y + h * k, w, 1.4);
  // Stone sill, its snow and the stain it leaves.
  g.fillStyle = vgrad(g, y + h + 4, y + h + 54, [[0, 'rgba(16,10,10,.3)'], [1, 'rgba(16,10,10,0)']]);
  g.fillRect(x + 2, y + h + 4, w - 4, 50);
  rect(g, '#7e766c', x - 4, y + h, w + 8, 4);
  rect(g, 'rgba(10,8,8,.5)', x - 4, y + h + 4, w + 8, 1);
  snowCap(g, x - 4, x + w + 4, y + h, r, { deep: 3, ice: 0.35, over: 0 });
}
// The loading bay (Dec 6, Adrian picked it from three wall ideas, "that wall is boring"): the big arch behind the yard opened again. Its
// head glazed as a fanlight, a steel roller shutter from a drum at the springing pulled half down, the store lit warm under it (the Boss's
// crates and sacks, a bulb on a cord), a concrete dock at the sill's height with a steel nosing and two rubber bumpers. Kept dim (a
// backdrop). Every part and number mine.
function loadingBay(g, B, r) {
  const { a, b, mid, rad, top, cy } = B;
  const dock = G - 30;
  const sb = cy + 42;
  const path = (inset = 0) => {
    g.beginPath();
    g.moveTo(a + inset, dock);
    g.lineTo(a + inset, cy);
    g.arc(mid, cy, rad - inset, Math.PI, 0);
    g.lineTo(b - inset, dock);
    g.closePath();
  };
  g.save();
  path();
  g.clip();
  // Inside: the store's back wall far in, warm and dim, its floor running back from the dock's edge.
  g.fillStyle = vgrad(g, top, dock, [[0, '#120c09'], [0.55, '#241811'], [1, '#3e2c1c']]);
  g.fillRect(a, top, b - a, dock - top);
  g.fillStyle = vgrad(g, dock - 9, dock, [[0, '#5c4128'], [1, '#86643c']]);
  g.fillRect(a, dock - 9, b - a, 9);
  // Stacks of the Boss's crates and a few sacks on the floor, their tops catching the bulb.
  for (const [dx, w, h, k, up] of [[10, 48, 40, 1, 0], [14, 36, 26, 0, 40], [62, 30, 18, 0, 0], [b - a - 66, 52, 34, 1, 0], [b - a - 36, 26, 20, 0, 0]]) {
    const x = a + dx;
    const y1 = dock - 7 - up;
    const y0 = y1 - h;
    // Faces toward the bulb, lit warm; the far wall behind them stays dark, so they stand off it.
    g.fillStyle = vgrad(g, y0, y1, [[0, '#7a5a38'], [0.6, '#5e4429'], [1, '#3a2a1a']]);
    g.fillRect(x, y0, w, y1 - y0);
    rect(g, 'rgba(255,214,150,.55)', x, y0, w, 1.4);
    rect(g, 'rgba(255,214,150,.12)', x, y0 + 1.4, 2, y1 - y0 - 1.4);
    rect(g, 'rgba(10,6,4,.5)', x + w - 3, y0, 3, y1 - y0);
    for (let y = y0 + 8; y < y1 - 2; y += 9) rect(g, 'rgba(10,6,4,.3)', x, y, w, 0.8);
    if (k) {
      const cx = x + w / 2;
      const yy = y0 + 14;
      fill(g, 'rgba(10,6,4,.45)', [[cx - 8, yy + 4], [cx + 8, yy + 4], [cx + 9, yy - 5], [cx + 4, yy], [cx, yy - 7], [cx - 4, yy], [cx - 9, yy - 5]]);
    }
  }
  for (const [dx, w] of [[96, 22], [114, 18]]) {
    ell(g, '#5a4430', a + dx, dock - 12, w / 2, 6);
    ell(g, 'rgba(255,206,140,.18)', a + dx - 2, dock - 16, w / 3, 1.6);
  }
  // A bulb on a cord, hung just inside, under the shutter's rail.
  line(g, '#120d0a', 1, [[mid + 18, sb + 2], [mid + 18, sb + 9]]);
  ell(g, '#ffe3a8', mid + 18, sb + 11, 2.6, 3);
  // The reveals: the wall's thickness, the left in shade, the right lit a little by the bulb.
  g.fillStyle = hgrad(g, a, a + 12, [[0, 'rgba(4,2,2,.6)'], [1, 'rgba(4,2,2,0)']]);
  g.fillRect(a, top, 12, dock - top);
  g.fillStyle = hgrad(g, b - 8, b, [[0, 'rgba(255,190,120,0)'], [1, 'rgba(255,190,120,.1)']]);
  g.fillRect(b - 8, cy, 8, dock - cy);
  // The fanlight in the head: old glass holding the night sky, warmer low down from the store; slim iron bars in two rings, more of them
  // in the outer ring, so it reads as small panes and never as a wheel; each pane a touch its own; a soft sheen of the moon across it.
  g.fillStyle = vgrad(g, top, cy, [[0, '#262c3c'], [0.6, '#2c2a30'], [1, '#4a3826']]);
  g.fillRect(a, top, b - a, cy - top);
  const rings = [rad * 0.38, rad * 0.7];
  for (let k = 0; k < 14; k++) {
    for (const [r0, r1] of [[0, rings[0]], [rings[0], rings[1]], [rings[1], rad]]) {
      const t0 = Math.PI + (k / 14) * Math.PI;
      const t1 = Math.PI + ((k + 1) / 14) * Math.PI;
      const v = r() - 0.5;
      g.fillStyle = v > 0 ? `rgba(170,186,220,${(v * 0.07).toFixed(3)})` : `rgba(6,6,12,${(-v * 0.12).toFixed(3)})`;
      g.beginPath();
      g.arc(mid, cy, r1, t0, t1);
      g.arc(mid, cy, r0, t1, t0, true);
      g.closePath();
      g.fill();
    }
  }
  g.save();
  g.translate(mid, cy);
  g.rotate(-0.5);
  g.fillStyle = hgrad(g, -rad, rad, [[0, 'rgba(170,190,230,0)'], [0.3, 'rgba(170,190,230,.09)'], [0.42, 'rgba(170,190,230,0)']]);
  g.fillRect(-rad * 1.2, -rad * 1.2, rad * 2.4, rad * 2.4);
  g.restore();
  g.strokeStyle = '#2b2420';
  g.lineWidth = 1.6;
  const spoke = (t, r0, r1 = rad) => {
    g.beginPath();
    g.moveTo(mid + Math.cos(t) * r0, cy + Math.sin(t) * r0);
    g.lineTo(mid + Math.cos(t) * r1, cy + Math.sin(t) * r1);
    g.stroke();
  };
  for (let k = 1; k < 7; k++) spoke(Math.PI + (k / 7) * Math.PI, rings[0]);
  for (let k = 1; k < 4; k++) spoke(Math.PI + (k / 4) * Math.PI, rad * 0.1, rings[0]);
  for (let k = 1; k < 14; k += 2) spoke(Math.PI + (k / 14) * Math.PI, rings[1]);
  for (const rr of rings) {
    g.beginPath();
    g.arc(mid, cy, rr, Math.PI, 0);
    g.stroke();
  }
  g.lineWidth = 3;
  g.strokeStyle = '#211b18';
  g.beginPath();
  g.arc(mid, cy, rad - 1.5, Math.PI, 0);
  g.stroke();
  // The bars catch the moon on their upper left.
  g.strokeStyle = 'rgba(190,200,226,.14)';
  g.lineWidth = 0.7;
  for (const rr of rings) {
    g.beginPath();
    g.arc(mid, cy - 0.8, rr, Math.PI * 1.08, Math.PI * 1.5);
    g.stroke();
  }
  // The shutter: corrugated slats, lit by the moon on the left, a few dents and a run of rust, its bottom rail lit from under by the store.
  g.fillStyle = hgrad(g, a, b, [[0, '#3c3f48'], [0.5, '#30333b'], [1, '#23252b']]);
  g.fillRect(a, cy + 6, b - a, sb - cy - 6);
  for (let y = cy + 8; y < sb; y += 4.6) {
    rect(g, 'rgba(6,6,10,.45)', a, y + 3, b - a, 1.1);
    rect(g, 'rgba(180,196,226,.1)', a, y, b - a, 0.9);
  }
  for (const k of [3, 6]) rect(g, 'rgba(150,160,180,.1)', a, cy + 8 + k * 4.6, b - a, 3.4);
  ell(g, 'rgba(150,156,170,.1)', mid, sb - 6, 16, 5);
  for (let k = 0; k < 3; k++) ell(g, 'rgba(6,6,10,.22)', a + 30 + r() * (b - a - 60), cy + 14 + r() * (sb - cy - 24), 5 + r() * 6, 2.4);
  g.fillStyle = vgrad(g, cy + 12, sb, [[0, 'rgba(120,54,20,0)'], [1, 'rgba(120,54,20,.28)']]);
  g.fillRect(b - 40, cy + 12, 3, sb - cy - 12);
  rect(g, '#15161a', a, sb, b - a, 4);
  rect(g, 'rgba(255,200,130,.55)', a, sb + 4, b - a, 1);
  rect(g, '#2a2c33', mid - 7, sb - 5, 14, 3);
  g.restore();
  // The drum's housing across the springing, and the shutter's guides down both jambs.
  g.fillStyle = vgrad(g, cy - 3, cy + 8, [[0, '#4a4d56'], [0.4, '#30333b'], [1, '#1a1b20']]);
  g.fillRect(a - 4, cy - 3, b - a + 8, 11);
  g.fillStyle = vgrad(g, cy + 8, cy + 16, [[0, 'rgba(4,4,8,.45)'], [1, 'rgba(4,4,8,0)']]);
  g.fillRect(a, cy + 8, b - a, 8);
  for (const x of [a - 7, b + 1]) {
    g.fillStyle = hgrad(g, x, x + 6, [[0, '#454852'], [1, '#1c1d22']]);
    g.fillRect(x, cy - 6, 6, 17);
    for (const y of [cy - 2, cy + 6]) ell(g, 'rgba(190,200,220,.35)', x + 3, y, 0.9, 0.9);
  }
  snowCap(g, a - 7, b + 7, cy - 3, r, { deep: 3, ice: 0.3, over: 0 });
  for (const x of [a, b - 5]) {
    g.fillStyle = hgrad(g, x, x + 5, [[0, '#3a3d45'], [1, '#18191e']]);
    g.fillRect(x, cy + 8, 5, dock - cy - 8);
  }
  // The keystone over the head.
  fill(g, '#7e6152', [[mid - 5, top - 8], [mid + 5, top - 8], [mid + 3.5, top + 3], [mid - 3.5, top + 3]]);
  line(g, 'rgba(200,170,150,.3)', 0.8, [[mid - 5, top - 7.6], [mid + 5, top - 7.6]]);
  // The dock: concrete to the yard, a steel nosing on its edge, worn in the middle where the forks run, two rubber bumpers, damp at its foot.
  const d0 = a - 14;
  const d1 = b + 14;
  g.fillStyle = vgrad(g, dock, G, [[0, '#66615a'], [0.5, '#504c47'], [1, '#34322f']]);
  g.fillRect(d0, dock, d1 - d0, G - dock);
  for (let x = d0 + 6; x < d1 - 4; x += 18 + r() * 26) {
    g.fillStyle = vgrad(g, dock + 4, G, [[0, 'rgba(10,10,14,0)'], [1, 'rgba(10,10,14,.3)']]);
    g.fillRect(x, dock + 4, 3 + r() * 8, G - dock - 4);
  }
  line(g, 'rgba(20,18,18,.5)', 0.8, [[mid - 50, dock + 10], [mid - 42, dock + 19], [mid - 44, G - 4]]);
  g.fillStyle = vgrad(g, dock - 2, dock + 3, [[0, '#8a8c92'], [1, '#3a3c42']]);
  g.fillRect(d0, dock - 2, d1 - d0, 5);
  rect(g, 'rgba(255,200,130,.45)', a, dock - 2, b - a, 0.9);
  for (const x of [a + 6, b - 18]) {
    rect(g, '#121214', x, dock + 5, 12, 15);
    rect(g, 'rgba(150,156,170,.25)', x, dock + 5, 12, 1);
    rect(g, 'rgba(0,0,0,.4)', x + 1, dock + 20, 12, 2);
  }
  for (const [x0, x1] of [[d0 - 2, a + 30], [b - 26, d1 + 2]]) snowCap(g, x0, x1, dock - 2, r, { deep: 3, ice: 0.2, over: 0 });
  g.fillStyle = vgrad(g, G - 7, G, [[0, 'rgba(10,10,16,0)'], [1, 'rgba(10,10,16,.4)']]);
  g.fillRect(d0, G - 7, d1 - d0, 7);
  drift(g, d0 - 8, d0 + 46, G, 9, r);
  drift(g, mid - 30, mid + 4, G, 3, r);
  drift(g, b - 34, d1 + 8, G, 11, r);
}
const storeSprite = (d, L) =>
  sprite(`depotstore4${d.store},${d.lamp}`, [d.store[0] - 6, STORE_Y - 16, d.store[1] - d.store[0] + 12, G - STORE_Y + 18], (g) => {
    const r = seeded(4412);
    const [x0, x1] = d.store;
    const Y = STORE_Y;
    g.fillStyle = vgrad(g, Y, G, BRICK);
    g.fillRect(x0, Y, x1 - x0, G - Y);
    // Bays sunk a brick behind the pilasters: a shade along their left edge, light along their right (the moon's left).
    for (let i = 0; i + 1 < L.pier.length; i++) {
      const a = L.pier[i] + 18;
      const b = L.pier[i + 1];
      g.fillStyle = vgrad(g, Y + 30, G - 30, [[0, 'rgba(12,6,6,.14)'], [1, 'rgba(12,6,6,.04)']]);
      g.fillRect(a, Y + 30, b - a, G - 60 - Y);
      g.fillStyle = hgrad(g, a, a + 10, [[0, 'rgba(8,4,4,.32)'], [1, 'rgba(8,4,4,0)']]);
      g.fillRect(a, Y + 30, 10, G - 60 - Y);
    }
    // Tall blind arches, bricked up long ago (windows only along the top, his): a ring of lighter brick, the infill sunk and darker, a
    // shade under the ring.
    for (let i = 1; i + 1 < L.pier.length; i++) {
      if (L.pier[i] < L.door && L.pier[i + 1] > L.door) continue;
      const a = L.pier[i] + 18 + 26;
      const b = L.pier[i + 1] - 26;
      const top = Y + 92;
      const rad = (b - a) / 2;
      const arch = (inset) => {
        g.beginPath();
        g.moveTo(a + inset, G - 30);
        g.lineTo(a + inset, top + rad);
        g.arc(a + rad, top + rad, rad - inset, Math.PI, 0);
        g.lineTo(b - inset, G - 30);
        g.closePath();
      };
      // The ring: a header course of bricks radiating round the head, each its own tone, the joints dark between them.
      const cy = top + rad;
      const n = Math.round((Math.PI * (rad + 3)) / 6);
      for (let k = 0; k < n; k++) {
        const a0 = Math.PI + (k / n) * Math.PI;
        const a1 = Math.PI + ((k + 1) / n) * Math.PI - 0.012;
        const t = r();
        g.fillStyle = t < 0.3 ? '#5a3c33' : t < 0.8 ? '#664538' : '#76503f';
        g.beginPath();
        g.arc(a + rad, cy, rad + 7, a0, a1);
        g.arc(a + rad, cy, rad - 0.5, a1, a0, true);
        g.closePath();
        g.fill();
      }
      for (const sx of [a - 7, b - 0.5]) {
        for (let y = cy; y < G - 30; y += 5.5) rect(g, r() < 0.5 ? '#5e4036' : '#684639', sx, y + 0.4, 7.5, 4.8);
      }
      // The loading bay's opening is drawn after the wall's brick (`loadingBay`), so the brick isn't laid over its shutter.
      if (i === L.bayI) continue;
      g.fillStyle = vgrad(g, top, G - 30, [[0, '#271a18'], [1, '#33231f']]);
      arch(0);
      g.fill();
      g.save();
      arch(0);
      g.clip();
      // The infill: newer, darker brick in its own bond, set back; the head and the left reveal in shade.
      bricks(g, a, b, top, G - 30, r, 0.24);
      g.fillStyle = vgrad(g, top, top + rad + 40, [[0, 'rgba(4,2,4,.55)'], [1, 'rgba(4,2,4,0)']]);
      g.fillRect(a, top, b - a, rad + 40);
      g.fillStyle = hgrad(g, a, a + 14, [[0, 'rgba(4,2,4,.5)'], [1, 'rgba(4,2,4,0)']]);
      g.fillRect(a, top, 14, G - top);
      g.fillStyle = hgrad(g, b - 6, b, [[0, 'rgba(150,120,110,0)'], [1, 'rgba(150,120,110,.12)']]);
      g.fillRect(b - 6, top, 6, G - top);
      g.restore();
      fill(g, '#7e6152', [[a + rad - 5, top - 8], [a + rad + 5, top - 8], [a + rad + 3.5, top + 3], [a + rad - 3.5, top + 3]]);
      line(g, 'rgba(200,170,150,.3)', 0.8, [[a + rad - 5, top - 7.6], [a + rad + 5, top - 7.6]]);
      // Its sill: a stone ledge across the foot, snow lying on it.
      g.fillStyle = vgrad(g, G - 34, G - 29, [[0, '#7c746a'], [1, '#544e47']]);
      g.fillRect(a - 9, G - 34, b - a + 18, 5);
      rect(g, 'rgba(6,4,4,.45)', a - 9, G - 29, b - a + 18, 1.4);
      snowCap(g, a - 9, b + 9, G - 34, r, { deep: 4, ice: 0.3, over: 0 });
    }
    bricks(g, x0, x1, Y + 26, G - 30, r, 0.18);
    // Soot and damp from the parapet in soft tongues.
    for (let x = x0 + 20; x < x1; x += 40 + r() * 70) {
      const w = 14 + r() * 30;
      const h = 40 + r() * 110;
      g.fillStyle = vgrad(g, Y + 22, Y + 22 + h, [[0, 'rgba(10,6,8,.3)'], [1, 'rgba(10,6,8,0)']]);
      g.beginPath();
      g.ellipse(x, Y + 22, w / 2, h, 0, 0, Math.PI);
      g.fill();
    }
    // The ghost of an old painted name across the first bay: cream letters worn to the brick.
    g.save();
    g.font = '800 30px Sora, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(214,200,170,.1)';
    const gx = (L.ghost[0] + L.ghost[1]) / 2;
    g.fillText('BONDED', gx, Y + 104);
    g.fillText('WAREHOUSE', gx, Y + 138);
    g.font = '700 11px Sora, sans-serif';
    g.fillText('EST.  1921', gx, Y + 158);
    g.restore();
    // Worn off brick by brick (whole bricks on the courses, never oval blots).
    for (let k = 0; k < 110; k++) {
      const row = Math.floor(r() * 16);
      const bx = L.ghost[0] + Math.floor(r() * ((L.ghost[1] - L.ghost[0]) / 12)) * 12 + (row % 2) * 6;
      rect(g, 'rgba(78,52,44,.55)', bx + 0.6, Y + 78 + row * 5.5 + 0.5, 10.8 * (r() < 0.3 ? 0.5 : 1), 4.4);
    }
    // Pilasters: rounded light across them, their own courses, a stone cap under the corbels.
    for (const p of L.pier.slice(0, -1)) {
      g.fillStyle = hgrad(g, p, p + 18, [[0, '#7e5a4c'], [0.25, '#64453a'], [1, '#3a2722']]);
      g.fillRect(p, Y, 18, G - Y);
      for (let y = Y + 26; y < G - 30; y += 11) rect(g, 'rgba(14,8,6,.2)', p + 1, y, 16, 0.8);
      rect(g, '#80776b', p - 2, Y + 20, 22, 5);
    }
    // The corbel table: a stepped course under the coping, its teeth in shadow.
    rect(g, '#553a31', x0, Y + 6, x1 - x0, 14);
    for (let x = x0 + 4; x < x1; x += 9) {
      rect(g, '#6a4a3e', x, Y + 13, 5, 6);
      rect(g, 'rgba(8,4,4,.55)', x, Y + 19, 5, 1.6);
    }
    rect(g, 'rgba(8,4,4,.4)', x0, Y + 20, x1 - x0, 2);
    // The string course under the windows: dressed stone, a lit top, a drip shadow.
    const sc = Y + 62;
    g.fillStyle = vgrad(g, sc, sc + 7, [[0, '#8e867a'], [1, '#625c53']]);
    g.fillRect(x0, sc, x1 - x0, 7);
    rect(g, 'rgba(8,6,6,.45)', x0, sc + 7, x1 - x0, 2);
    // The windows, only along the top.
    for (const [x, lit] of L.wins) archWindow(g, x, Y + 30, 26, 30, lit, r);
    // The loading door: a lintel, two plank leaves (one ajar on a dark slot), the hoist beam over it from the parapet.
    const dx = L.door;
    rect(g, '#1a1210', dx - 26, Y + 26, 52, 64);
    for (const [a, b, c] of [[dx - 24, dx - 2, '#4a3426'], [dx + 4, dx + 24, '#3c2a1f']]) {
      g.fillStyle = hgrad(g, a, b, [[0, c], [1, '#2a1d15']]);
      g.fillRect(a, Y + 28, b - a, 60);
      for (let x = a + 5; x < b; x += 5.5) rect(g, 'rgba(10,6,4,.35)', x, Y + 28, 0.8, 60);
      line(g, '#20160f', 2, [[a + 2, Y + 32], [b - 2, Y + 84]]);
    }
    rect(g, '#8a8276', dx - 30, Y + 22, 60, 6);
    rect(g, '#7e766c', dx - 30, Y + 88, 60, 4);
    snowCap(g, dx - 30, dx + 30, Y + 88, r, { deep: 3, ice: 0.4, over: 0 });
    g.fillStyle = '#1c1a1c';
    g.fillRect(dx - 3, Y - 6, 6, 30);
    fill(g, '#1c1a1c', [[dx - 3, Y - 4], [dx + 3, Y - 4], [dx + 3, Y + 4], [dx + 32, Y + 4], [dx + 32, Y - 1]]);
    // Downpipes at two pilasters: brackets, a shoe, ice off it.
    for (const p of [L.pier[1], L.pier[3]].filter(Boolean)) {
      const px = p + 6;
      rect(g, '#1c1e25', px, Y + 20, 6, G - Y - 26);
      rect(g, 'rgba(150,164,196,.28)', px + 1, Y + 20, 1.4, G - Y - 26);
      for (let y = Y + 50; y < G - 20; y += 56) rect(g, '#121318', px - 1.5, y, 9, 2.4);
      fill(g, '#1c1e25', [[px - 1, G - 8], [px + 6, G - 8], [px + 13, G - 3], [px + 13, G], [px - 1, G]]);
      fill(g, 'rgba(206,224,248,.85)', [[px + 8, G - 3], [px + 13, G - 3], [px + 12, G + 1], [px + 8, G + 1]]);
    }
    // Plinth: blue engineering brick, wet near the snow.
    g.fillStyle = vgrad(g, G - 30, G, [[0, '#353234'], [1, '#222024']]);
    g.fillRect(x0, G - 30, x1 - x0, 30);
    rect(g, 'rgba(170,170,186,.22)', x0, G - 30, x1 - x0, 1.2);
    for (let x = x0 + 10; x < x1; x += 30 + r() * 50) {
      g.fillStyle = vgrad(g, G - 26, G, [[0, 'rgba(8,10,16,0)'], [1, 'rgba(8,10,16,.35)']]);
      g.fillRect(x, G - 26, 8 + r() * 16, 26);
    }
    loadingBay(g, L.bay, r);
    // The light. Moon from the left, falling off to the right; dark under the coping and toward the foot behind the clutter; warm from
    // the lamp at the left end and from each lit window down the brick under it.
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.14)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,14,.22)']]);
      g.fillRect(x0, Y, x1 - x0, G - Y);
      g.fillStyle = vgrad(g, Y + 20, Y + 70, [[0, 'rgba(4,4,10,.42)'], [1, 'rgba(4,4,10,0)']]);
      g.fillRect(x0, Y + 20, x1 - x0, 50);
      g.fillStyle = vgrad(g, G - 130, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.4)']]);
      g.fillRect(x0, G - 130, x1 - x0, 130);
      glow(g, WARM, d.lamp - 30, LAMP_H + 40, 190, 0.42, 150);
      glow(g, WARM, d.lamp - 30, LAMP_H + 10, 70, 0.4, 50);
      for (const [x, lit] of L.wins) if (lit) {
        glow(g, WARM, x + 13, Y + 66, 46, 0.32, 40);
        glow(g, WARM, x + 13, Y + 46, 30, 0.28, 30);
      }
      glow(g, WARM, L.door - 6, Y + 60, 44, 0.12, 40);
      // The bay: the store's warmth under the shutter, on the dock's edge and up into the fanlight.
      const B = L.bay;
      glow(g, WARM, B.mid, G - 40, B.rad + 10, 0.62, 26);
      glow(g, WARM, B.mid + 18, B.cy + 50, 60, 0.3, 26);
      glow(g, WARM, B.mid, G - 26, B.rad + 30, 0.22, 14);
    });
    // Parapet coping and its snow; the moon on it.
    g.fillStyle = vgrad(g, Y, Y + 7, [[0, '#7a736c'], [1, '#4e4844']]);
    g.fillRect(x0 - 4, Y, x1 - x0 + 8, 7);
    rect(g, 'rgba(10,6,6,.5)', x0 - 4, Y + 7, x1 - x0 + 8, 2);
    snowCap(g, x0 - 4, x1 + 4, Y, r, { deep: 6, ice: 0.4 });
    drift(g, x0 - 6, x0 + 170, G, 12, r);
    drift(g, x0 + 240, x0 + 330, G, 8, r);
    drift(g, x1 - 190, x1 + 6, G, 14, r);
  });
const upperSprite = (L) =>
  sprite(`depotupper3${L.upper}`, [L.upper[0] - 6, UPPER_Y - 16, L.upper[1] - L.upper[0] + 12, STORE_Y - UPPER_Y + 62], (g) => {
    const r = seeded(5521);
    const [x0, x1] = L.upper;
    const y1 = STORE_Y + 40;
    g.fillStyle = vgrad(g, UPPER_Y, y1, [[0, '#4f352f'], [1, '#3c2925']]);
    g.fillRect(x0, UPPER_Y, x1 - x0, y1 - UPPER_Y);
    bricks(g, x0, x1, UPPER_Y + 20, y1, r, 0.15);
    rect(g, '#4e352e', x0, UPPER_Y + 6, x1 - x0, 10);
    for (let x = x0 + 4; x < x1; x += 9) {
      rect(g, '#644639', x, UPPER_Y + 10, 5, 5);
      rect(g, 'rgba(8,4,4,.5)', x, UPPER_Y + 15, 5, 1.4);
    }
    for (const [x, lit] of L.uwins) archWindow(g, x, UPPER_Y + 28, 20, 24, lit, r);
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.14)'], [1, 'rgba(4,6,14,.24)']]);
      g.fillRect(x0, UPPER_Y, x1 - x0, y1 - UPPER_Y);
      g.fillStyle = vgrad(g, UPPER_Y + 14, UPPER_Y + 50, [[0, 'rgba(4,4,10,.38)'], [1, 'rgba(4,4,10,0)']]);
      g.fillRect(x0, UPPER_Y + 14, x1 - x0, 36);
      for (const [x, lit] of L.uwins) if (lit) glow(g, WARM, x + 10, UPPER_Y + 60, 36, 0.3, 34);
    });
    g.fillStyle = vgrad(g, UPPER_Y, UPPER_Y + 6, [[0, '#7a736c'], [1, '#4e4844']]);
    g.fillRect(x0 - 4, UPPER_Y, x1 - x0 + 8, 6);
    snowCap(g, x0 - 4, x1 + 4, UPPER_Y, r, { deep: 6, ice: 0.35 });
  });
// Roofs seen from above: snow over felt, wind lumps, a drift against what stands behind, the edge's lip the brightest line.
const roofSprite = (key, x0, x1, deep, seed) =>
  sprite(`depotroof${key}${x0},${x1}`, [x0, 0, x1 - x0, 2 * deep], (g) => {
    const r = seeded(seed);
    const T = 2 * deep;
    g.fillStyle = vgrad(g, 0, T, [[0, '#93a4c2'], [0.4, '#bccadf'], [1, '#dfe7f3']]);
    g.fillRect(x0, 0, x1 - x0, T);
    // Dec 5: big drifts first (long, low, a lit windward face and a blue lee), then a few ripples; no rows of white streaks.
    for (let x = x0 - r() * 80; x < x1; x += 140 + r() * 220) {
      const w = 90 + r() * 160;
      const t = T * (0.35 + r() * 0.45);
      ell(g, 'rgba(96,116,160,.22)', x + w * 0.1, t + 2.2, w, T * 0.18);
      ell(g, 'rgba(236,242,250,.45)', x, t, w * 0.9, T * 0.14);
    }
    for (let x = x0 + r() * 40; x < x1; x += 60 + r() * 120) {
      const w = 10 + r() * 26;
      const t = 3 + r() * (T - 6);
      line(g, 'rgba(110,128,170,.3)', 0.8, [[x - w, t + 0.8], [x - w * 0.3, t + 0.2], [x + w * 0.4, t + 0.6], [x + w, t + 1.4]]);
    }
    g.fillStyle = vgrad(g, 0, T * 0.35, [[0, 'rgba(60,76,118,.5)'], [1, 'rgba(60,76,118,0)']]);
    g.fillRect(x0, 0, x1 - x0, T * 0.35);
    rect(g, '#ffffff', x0, T - 1.2, x1 - x0, 1.2);
  });
// Brick carried round a corner (the warehouse's ends).
const brickEnd = (zw, h, lit) =>
  sprite(`depotbrickend${zw},${h},${lit}`, [0, 0, zw, h], (g) => {
    const r = seeded(zw * 7 + h);
    g.fillStyle = vgrad(g, 0, h, lit ? [[0, '#5e4038'], [1, '#3e2b26']] : [[0, '#3a2723'], [1, '#261a18']]);
    g.fillRect(0, 0, zw, h);
    bricks(g, 0, zw, 26, h - 30, r, 0.2);
    g.fillStyle = hgrad(g, 0, zw, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,4,10,.35)']]);
    g.fillRect(0, 0, zw, h);
    rect(g, '#5e5650', 0, 0, zw, 6);
    g.fillStyle = vgrad(g, h - 30, h, [[0, '#2e2b2e'], [1, '#1e1c20']]);
    g.fillRect(0, h - 30, zw, 30);
  });
// The water tower on the warehouse's roof: four steel legs braced in an X, a timber tank in hoops, its cone roof under snow, a ladder.
const tankSprite = (L) =>
  sprite(`depottank${L.tank}`, [L.tank - 50, STORE_Y - 150, 100, 156], (g) => {
    const r = seeded(99);
    const x = L.tank;
    const top = STORE_Y - 110;
    const foot = STORE_Y;
    for (const lx of [-32, -12, 12, 32]) {
      const a = lx < 0 ? -1 : 1;
      line(g, Math.abs(lx) > 20 ? '#1b1c22' : '#24262d', 3, [[x + lx, foot], [x + lx * 0.8, top + 52]]);
      void a;
    }
    for (const [y0, y1] of [[foot, foot - 24], [foot - 24, top + 52]]) {
      line(g, '#1b1c22', 1.2, [[x - 31, y0], [x + 30, y1]]);
      line(g, '#1b1c22', 1.2, [[x + 31, y0], [x - 30, y1]]);
      line(g, '#24262d', 1.6, [[x - 31, y1], [x + 31, y1]]);
    }
    // The tank: staves lit from the left, hoops curving round it.
    g.fillStyle = hgrad(g, x - 34, x + 34, [[0, '#6a5240'], [0.25, '#5a4434'], [0.7, '#3a2b21'], [1, '#241a14']]);
    g.fillRect(x - 34, top, 68, 54);
    for (let k = -30; k <= 30; k += 6) rect(g, 'rgba(10,6,4,.25)', x + k, top, 0.8, 54);
    for (const hy of [top + 8, top + 22, top + 36, top + 50]) {
      g.strokeStyle = '#17171b';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, hy - 3, 34, 4, 0, 0.05, Math.PI - 0.05);
      g.stroke();
    }
    ell(g, '#1c1612', x, top + 54, 34, 4);
    // The cone, its snow, the finial.
    fill(g, '#2a2420', [[x - 38, top + 2], [x + 38, top + 2], [x + 3, top - 30], [x - 3, top - 30]]);
    fill(g, SNOW[1], [[x - 38, top + 2], [x - 4, top - 30], [x + 4, top - 30], [x + 18, top - 12], [x + 6, top - 4], [x - 6, top + 2]]);
    line(g, SNOW[0], 1, [[x - 38, top + 1.5], [x - 4, top - 29.5]]);
    fill(g, SNOW[2], [[x - 38, top + 2], [x + 38, top + 2], [x + 30, top + 5], [x - 30, top + 6]]);
    rect(g, '#1b1c22', x - 1, top - 40, 2, 12);
    // The ladder up its side.
    line(g, '#1b1c22', 1, [[x + 26, foot], [x + 26, top + 2]]);
    line(g, '#1b1c22', 1, [[x + 32, foot], [x + 32, top + 2]]);
    for (let y = foot - 4; y > top; y -= 6) line(g, '#1b1c22', 0.8, [[x + 26, y], [x + 32, y]]);
    bake(g, () => glow(g, '170,190,236', x - 30, top + 10, 30, 0.14, 50));
    void r;
  });

// ---------- The garage ----------
// The inside, on the back wall: block painted two-tone (a dark green-grey dado, cream over it), courses only in patches, a pegboard of
// tools, chains on hooks, tyres stacked, a bench with a vice and a radio, a high window full of night, the hose, a calendar; then the bulb's
// light baked on, warm round it and falling away into dark corners.
const insideSprite = (d, L) =>
  sprite(`depotin3${d.cut},${d.wall}`, [d.cut - 10, d.roof + 4, d.wall - d.cut + 20, G - d.roof], (g) => {
    const r = seeded(7781);
    const x0 = d.cut;
    const x1 = d.wall;
    g.fillStyle = vgrad(g, d.roof, G, [[0, '#7a7466'], [0.55, '#8c8574'], [1, '#6c6658']]);
    g.fillRect(x0 - 10, d.roof - 10, x1 - x0 + 20, G - d.roof + 14);
    g.fillStyle = vgrad(g, G - 70, G, [[0, '#3c4842'], [1, '#2c3530']]);
    g.fillRect(x0 - 10, G - 70, x1 - x0 + 20, 70);
    rect(g, '#c9a24a', x0 - 10, G - 72, x1 - x0 + 20, 2.4);
    for (let y = d.roof + 6; y < G; y += 14) {
      const row = Math.round((y - d.roof) / 14);
      for (let x = x0 - 10 + (row % 2) * 16; x < x1 + 10; x += 32) {
        if (r() < 0.45) continue;
        rect(g, 'rgba(20,16,12,.16)', x, y, 0.8, 14);
        rect(g, 'rgba(20,16,12,.18)', x, y + 13.2, 32, 0.8);
      }
    }
    // Roof trusses in silhouette along the top.
    for (let x = x0 + 30; x < x1; x += 110) {
      line(g, '#2a2620', 3, [[x, d.roof + 8], [x + 55, d.roof + 26], [x + 110, d.roof + 8]]);
      line(g, '#2a2620', 1.4, [[x + 55, d.roof + 8], [x + 55, d.roof + 26]]);
    }
    rect(g, '#2a2620', x0 - 10, d.roof + 4, x1 - x0 + 20, 6);
    // High window: night, frost in its corners, a bar.
    const wx = x0 + 200;
    rect(g, '#2a251f', wx - 3, d.roof + 34, 76, 28);
    g.fillStyle = vgrad(g, d.roof + 37, d.roof + 59, [[0, '#1c2538'], [1, '#121827']]);
    g.fillRect(wx, d.roof + 37, 70, 22);
    for (const fx of [wx, wx + 70]) fill(g, 'rgba(210,224,246,.55)', [[fx, d.roof + 59], [fx + (fx === wx ? 7 : -7), d.roof + 59], [fx, d.roof + 53]]);
    rect(g, '#2a251f', wx + 34, d.roof + 37, 2, 22);
    // A calendar and a clock by the bench.
    rect(g, '#e8e0cc', x1 - 196, G - 128, 22, 30);
    rect(g, '#9a2a1e', x1 - 196, G - 128, 22, 7);
    for (let k = 0; k < 4; k++) rect(g, 'rgba(40,30,20,.3)', x1 - 193, G - 116 + k * 4.4, 16, 1);
    ell(g, '#2a2724', x1 - 230, G - 120, 9, 9);
    ell(g, '#e8e0cc', x1 - 230, G - 120, 7, 7);
    line(g, '#2a2724', 1, [[x1 - 230, G - 120], [x1 - 230, G - 125]]);
    line(g, '#2a2724', 1, [[x1 - 230, G - 120], [x1 - 226, G - 118]]);
    // The pegboard over the bench, its tools as dark shapes with a warm lit edge.
    const pb = [x1 - 160, G - 132, 120, 52];
    rect(g, '#8b7656', pb[0], pb[1], pb[2], pb[3]);
    for (let y = pb[1] + 4; y < pb[1] + pb[3]; y += 6) for (let x = pb[0] + 4; x < pb[0] + pb[2]; x += 6) rect(g, 'rgba(30,22,14,.32)', x, y, 1, 1);
    const tool = (x, y, h, w) => {
      rect(g, '#2a2724', x, y, w, h);
      rect(g, 'rgba(255,200,130,.35)', x, y, 0.8, h);
    };
    tool(pb[0] + 8, pb[1] + 6, 32, 3);
    tool(pb[0] + 16, pb[1] + 6, 26, 2.4);
    tool(pb[0] + 23, pb[1] + 6, 22, 2.4);
    ell(g, '#2a2724', pb[0] + 46, pb[1] + 20, 10, 10);
    ell(g, '#8b7656', pb[0] + 46, pb[1] + 20, 5.5, 5.5);
    fill(g, '#2a2724', [[pb[0] + 66, pb[1] + 6], [pb[0] + 98, pb[1] + 6], [pb[0] + 98, pb[1] + 16], [pb[0] + 70, pb[1] + 14]]);
    tool(pb[0] + 106, pb[1] + 8, 36, 4);
    // The bench: top, a vice, a radio with its dial lit, legs, a can under it.
    const by = G - 60;
    rect(g, '#3a2c1e', x1 - 170, by, 140, 7);
    rect(g, 'rgba(255,200,130,.4)', x1 - 170, by, 140, 1.2);
    rect(g, '#2a2018', x1 - 164, by + 7, 5, 53);
    rect(g, '#2a2018', x1 - 42, by + 7, 5, 53);
    rect(g, '#23252c', x1 - 160, by - 10, 22, 10);
    rect(g, '#3b2a1c', x1 - 100, by - 14, 26, 14);
    rect(g, '#ffcf7a', x1 - 96, by - 10, 10, 3);
    ell(g, '#1b1b1f', x1 - 80, by - 6, 2.4, 2.4);
    rect(g, '#5b2a1a', x1 - 128, G - 18, 13, 18);
    // Chains on hooks, the hose coiled, tyres stacked at the left end.
    for (const [cx, n] of [[x0 + 50, 10], [x0 + 64, 8]]) for (let k = 0; k < n; k++) ell(g, k % 2 ? '#2f3036' : '#4a4b52', cx + (k % 2) * 0.8, d.roof + 76 + k * 5, 2, 3);
    g.strokeStyle = '#1e2a1c';
    g.lineWidth = 2.4;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.ellipse(x0 + 120, d.roof + 90, 14 - k, 10 - k * 0.6, 0, 0, TAU);
      g.stroke();
    }
    for (let k = 0; k < 4; k++) {
      ell(g, '#16171b', x0 + 26, G - 8 - k * 12, 22, 7);
      ell(g, '#2c2d33', x0 + 26, G - 10 - k * 12, 20, 5);
      ell(g, '#0d0e11', x0 + 26, G - 10 - k * 12, 9, 2.4);
    }
    // The bulb's light, the corners in the dark.
    bake(g, () => {
      g.fillStyle = 'rgba(14,16,26,.46)';
      g.fillRect(x0 - 10, d.roof - 10, x1 - x0 + 20, G - d.roof + 14);
      glow(g, '255,196,120', L.bulb[0], L.bulb[1] + 30, 300, 0.75, 170);
      glow(g, '255,210,150', L.bulb[0], L.bulb[1] + 10, 110, 0.5, 80);
      glow(g, '255,130,50', L.barrel, G - 30, 120, 0.4, 80);
    });
  });
// The floor inside, from the yard's back edge to the back wall: concrete, oil, a drain channel, wet where the truck came in.
const insideFloor = (d, L) =>
  sprite(`depotinfloor3${d.cut},${d.wall}`, [d.cut - 8, 0, d.wall - d.cut + 16, 48], (g) => {
    const r = seeded(3301);
    g.fillStyle = vgrad(g, 0, 48, [[0, '#3c3833'], [1, '#5b564e']]);
    g.fillRect(d.cut - 8, 0, d.wall - d.cut + 16, 48);
    for (let k = 0; k < 5; k++) ell(g, 'rgba(14,12,10,.22)', L.truck + 30 + r() * 200, 14 + r() * 24, 22 + r() * 30, 2 + r() * 2);
    rect(g, '#2a2724', d.cut, 30, d.wall - d.cut, 3);
    for (let x = d.cut; x < d.wall; x += 6) rect(g, 'rgba(120,110,96,.4)', x, 30, 1, 3);
    bake(g, () => glow(g, '255,190,120', L.reel, 30, 220, 0.4, 40));
    g.fillStyle = vgrad(g, 0, 8, [[0, 'rgba(8,6,4,.6)'], [1, 'rgba(8,6,4,0)']]);
    g.fillRect(d.cut - 8, 0, d.wall - d.cut + 16, 8);
  });
// The Boss's truck, nose left (Dec 5, Adrian: "a dark flat shape with little to read on it"): still black and gold, but every part reads.
// The box in ribbed steel panels, each rib lit on the moon's side, a top rail and a rubbing strip; the gold band, the name and the crown
// big enough to read; the rear doors with their locking bars and hinges, lit warm by the bulb beside them. The cab rounded, its door, handle
// and step, the glass holding the bulb's reflection, a chrome grille, bumper and headlamp, a mirror; a fuel tank under the cab's back;
// wheels with a lit sidewall, a chrome hub and nuts; a mudflap; the chassis in shadow, wet under it. Then the light: the moon down its
// top edges from the left, the bulb's warmth on its back third, dark low down and under it.
const truckSprite = (L) =>
  sprite(`depottruck4${L.truck}`, [L.truck - 14, G - 116, 276, 122], (g) => {
    const r = seeded(611);
    const x = L.truck;
    const bx = x + 92;
    const bw = 158;
    const top = G - 108;
    const foot = G - 28;
    // Under it all: the chassis rails and the wet floor's dark.
    ell(g, 'rgba(4,5,8,.6)', x + 125, G + 0.5, 128, 3.4);
    rect(g, '#0b0c10', x + 4, G - 30, 246, 8);
    // The box: ribbed steel panels, a base tone that changes a little panel to panel.
    for (let p = 0; p < 4; p++) {
      const px = bx + (p * bw) / 4;
      const t = r() * 0.06;
      g.fillStyle = vgrad(g, top, foot, [[0, `rgb(${46 + t * 100},${52 + t * 100},${66 + t * 100})`], [0.12, '#2c3241'], [0.7, '#20252f'], [1, '#14171e']]);
      g.fillRect(px, top, bw / 4 + 0.6, foot - top);
    }
    for (let k = 0; k < 15; k++) {
      const rx = bx + 6 + k * 10.4;
      rect(g, 'rgba(150,168,204,.2)', rx, top + 6, 1.2, foot - top - 12);
      rect(g, 'rgba(4,5,8,.45)', rx + 1.2, top + 6, 1.6, foot - top - 12);
    }
    // Panel seams with rivet rows, a top rail lit along its face, a rubbing strip low down.
    for (let p = 1; p < 4; p++) {
      const sx = bx + (p * bw) / 4;
      rect(g, '#0c0e13', sx - 0.6, top, 1.4, foot - top);
      for (let y = top + 6; y < foot - 4; y += 7) ell(g, 'rgba(170,184,210,.4)', sx + 2, y, 0.6, 0.6);
    }
    g.fillStyle = vgrad(g, top, top + 6, [[0, '#7a8498'], [0.4, '#3c4454'], [1, '#1a1e26']]);
    g.fillRect(bx - 1, top, bw + 2, 6);
    g.fillStyle = vgrad(g, foot - 10, foot, [[0, '#3a4252'], [1, '#12141a']]);
    g.fillRect(bx - 1, foot - 10, bw + 2, 10);
    rect(g, 'rgba(180,192,214,.35)', bx - 1, foot - 10, bw + 2, 0.8);
    // The gold band, the name, the crown.
    g.fillStyle = vgrad(g, G - 50, G - 46, [[0, '#e2bc62'], [1, '#8a6a2a']]);
    g.fillRect(bx + 4, G - 50, bw - 34, 3.4);
    g.save();
    g.font = '800 13px Sora, sans-serif';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(4,4,6,.6)';
    g.fillText('CROWNLINE', bx + 64, G - 57);
    g.fillStyle = '#d8b25a';
    g.fillText('CROWNLINE', bx + 63.4, G - 57.6);
    g.restore();
    const cx0 = bx + 64;
    fill(g, '#d8b25a', [[cx0 - 9, G - 72], [cx0 + 9, G - 72], [cx0 + 10, G - 82], [cx0 + 5, G - 77], [cx0, G - 85], [cx0 - 5, G - 77], [cx0 - 10, G - 82]]);
    rect(g, 'rgba(255,236,180,.5)', cx0 - 9, G - 72, 18, 0.7);
    // The rear doors at the box's back: a seam, two locking bars with their handles, hinges, the light over them.
    const dx = bx + bw - 30;
    rect(g, '#0c0e13', dx, top + 6, 1.2, foot - top - 16);
    for (const lx of [dx + 9, dx + 21]) {
      g.fillStyle = hgrad(g, lx - 1.4, lx + 1.4, [[0, '#9aa2b2'], [1, '#3a3f4a']]);
      g.fillRect(lx - 1.4, top + 8, 2.8, foot - top - 20);
      rect(g, '#1a1c22', lx - 3, top + 14, 6, 2.4);
      rect(g, '#1a1c22', lx - 3, foot - 22, 6, 2.4);
      line(g, '#a8b0c0', 1.4, [[lx, G - 66], [lx - 6, G - 58]]);
    }
    for (const hy of [top + 12, G - 66, foot - 18]) rect(g, '#5a6070', bx + bw - 3, hy, 3, 5);
    // The cab.
    const cab = () => {
      g.beginPath();
      g.moveTo(x + 90, G - 98);
      g.lineTo(x + 34, G - 98);
      g.quadraticCurveTo(x + 18, G - 97, x + 14, G - 74);
      g.lineTo(x + 6, G - 66);
      g.quadraticCurveTo(x - 2, G - 60, x - 2, G - 46);
      g.lineTo(x - 2, G - 30);
      g.lineTo(x + 90, G - 30);
      g.closePath();
    };
    g.fillStyle = vgrad(g, G - 98, G - 30, [[0, '#3a4252'], [0.1, '#2a3040'], [0.55, '#1e232e'], [1, '#111419']]);
    cab();
    g.fill();
    // The moon along the cab's roof and hood (left), a soft sheen down its flank.
    line(g, 'rgba(190,204,232,.55)', 1.2, [[x + 34, G - 97.4], [x + 88, G - 97.4]]);
    g.strokeStyle = 'rgba(190,204,232,.4)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x + 34, G - 97.4);
    g.quadraticCurveTo(x + 18.6, G - 96.4, x + 14.6, G - 74);
    g.lineTo(x + 6.4, G - 65.6);
    g.quadraticCurveTo(x - 1.4, G - 60, x - 1.4, G - 46);
    g.stroke();
    g.save();
    cab();
    g.clip();
    g.fillStyle = hgrad(g, x - 2, x + 90, [[0, 'rgba(150,170,210,.14)'], [0.4, 'rgba(150,170,210,0)']]);
    g.fillRect(x - 2, G - 98, 92, 70);
    g.restore();
    // Glass: the side window with the bulb's light in it and a slant of the night.
    fill(g, '#0e1320', [[x + 36, G - 92], [x + 82, G - 92], [x + 82, G - 72], [x + 24, G - 72], [x + 28, G - 86]]);
    g.save();
    fill(g, 'rgba(0,0,0,0)', [[x + 36, G - 92], [x + 82, G - 92], [x + 82, G - 72], [x + 24, G - 72], [x + 28, G - 86]]);
    g.clip();
    g.fillStyle = hgrad(g, x + 24, x + 82, [[0, 'rgba(120,140,190,.1)'], [0.7, 'rgba(255,190,120,.1)'], [1, 'rgba(255,190,120,.35)']]);
    g.fillRect(x + 24, G - 92, 58, 20);
    fill(g, 'rgba(170,190,230,.22)', [[x + 44, G - 92], [x + 52, G - 92], [x + 40, G - 72], [x + 32, G - 72]]);
    fill(g, 'rgba(170,190,230,.12)', [[x + 56, G - 92], [x + 59, G - 92], [x + 47, G - 72], [x + 44, G - 72]]);
    g.restore();
    rect(g, '#0b0c10', x + 56, G - 92, 1.6, 20);
    // The door: its seam, a chrome handle, the crest, the step under it.
    line(g, 'rgba(4,5,8,.8)', 1, [[x + 30, G - 72], [x + 30, G - 32], [x + 84, G - 32], [x + 84, G - 92]]);
    line(g, 'rgba(150,168,204,.25)', 0.6, [[x + 31, G - 72], [x + 31, G - 33]]);
    rect(g, '#b8c0d0', x + 74, G - 66, 7, 1.6);
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(x + 56, G - 52, 8, 0, TAU);
    g.stroke();
    fill(g, '#d8b25a', [[x + 50, G - 49], [x + 62, G - 49], [x + 63, G - 56], [x + 59, G - 53], [x + 56, G - 58], [x + 53, G - 53], [x + 49, G - 56]]);
    g.fillStyle = vgrad(g, G - 34, G - 30, [[0, '#6a7282'], [1, '#2a2e38']]);
    g.fillRect(x + 44, G - 34, 34, 3);
    // Mirror on its arm.
    line(g, '#14161c', 1.4, [[x + 30, G - 84], [x + 22, G - 92]]);
    rrect(g, '#1e2230', x + 18, G - 100, 6, 11, 2);
    rect(g, 'rgba(200,214,240,.4)', x + 19, G - 99, 1.2, 9);
    // The nose: grille bars in chrome, the bumper, a headlamp with its ring and glint, a marker lamp.
    g.fillStyle = hgrad(g, x - 2, x + 6, [[0, '#a6aebe'], [1, '#4a505e']]);
    g.fillRect(x - 2, G - 58, 8, 24);
    for (let k = 0; k < 6; k++) rect(g, '#1a1c22', x - 1, G - 56 + k * 3.8, 6, 1.6);
    g.fillStyle = vgrad(g, G - 36, G - 29, [[0, '#d4dae6'], [0.4, '#8a92a4'], [1, '#3a3f4a']]);
    g.fillRect(x - 8, G - 36, 32, 7);
    ell(g, '#3a3f4b', x + 7, G - 63, 5, 5);
    ell(g, '#c8ccd6', x + 7, G - 63, 3.4, 3.4);
    ell(g, '#ffffff', x + 6, G - 64.4, 1.2, 1.2);
    ell(g, '#c2410f', x + 86, G - 96, 1.4, 1.4);
    // The fuel tank under the cab's back: a silver drum on its side, straps.
    g.fillStyle = vgrad(g, G - 38, G - 24, [[0, '#c8ceda'], [0.35, '#8a92a4'], [1, '#2e323c']]);
    g.fillRect(x + 92, G - 38, 32, 14);
    for (const sx of [x + 98, x + 118]) rect(g, '#1a1c22', sx, G - 38, 2, 14);
    // Mudflap behind the back wheels, the crown on it.
    rect(g, '#0e0f13', x + 232, G - 26, 12, 22);
    fill(g, 'rgba(200,162,74,.6)', [[x + 234, G - 14], [x + 242, G - 14], [x + 243, G - 19], [x + 240, G - 17], [x + 238, G - 21], [x + 236, G - 17], [x + 233, G - 19]]);
    // Wheels: the tyre with a lit sidewall arc, a chrome hub, its nuts; the arch's shadow over the top.
    const wheel = (cx, dual) => {
      if (dual) ell(g, '#08090b', cx + 5, G - 15, 15, 15);
      ell(g, '#0d0e12', cx, G - 15, 15, 15);
      g.strokeStyle = 'rgba(150,164,196,.35)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(cx, G - 15, 12.5, Math.PI * 1.05, Math.PI * 1.55);
      g.stroke();
      ell(g, '#22252d', cx, G - 15, 9, 9);
      g.fillStyle = hgrad(g, cx - 7, cx + 7, [[0, '#c2c8d4'], [0.5, '#7a8292'], [1, '#2e323c']]);
      g.beginPath();
      g.arc(cx, G - 15, 7, 0, TAU);
      g.fill();
      ell(g, '#1a1c22', cx, G - 15, 2.4, 2.4);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        ell(g, '#3a3f4a', cx + Math.cos(a) * 4.6, G - 15 + Math.sin(a) * 4.6, 0.9, 0.9);
      }
      fill(g, 'rgba(4,5,8,.6)', [[cx - 17, G - 30], [cx + 17, G - 30], [cx + 14, G - 24], [cx - 14, G - 24]]);
    };
    wheel(x + 38, false);
    wheel(x + 172, true);
    wheel(x + 212, true);
    // The light: the moon from the left over all its upper edges, the bulb warm on the back third, dark low down.
    bake(g, () => {
      g.fillStyle = hgrad(g, x - 14, x + 262, [[0, 'rgba(150,170,214,.1)'], [0.45, 'rgba(0,0,0,0)'], [0.75, 'rgba(255,180,110,.08)'], [1, 'rgba(255,180,110,.3)']]);
      g.fillRect(x - 14, G - 116, 276, 122);
      glow(g, '255,190,120', x + 262, G - 64, 110, 0.35, 70);
      g.fillStyle = vgrad(g, G - 40, G, [[0, 'rgba(2,3,6,0)'], [1, 'rgba(2,3,6,.45)']]);
      g.fillRect(x - 14, G - 40, 276, 46);
    });
    // The road's wet on the concrete under it, a few drips.
    for (let k = 0; k < 6; k++) ell(g, 'rgba(10,12,16,.4)', x + 20 + r() * 220, G + 1, 6 + r() * 10, 1.5);
    for (let k = 0; k < 5; k++) ell(g, 'rgba(200,214,240,.5)', x + 20 + r() * 220, G - 29 + r() * 3, 0.6, 1.2);
  });
// The second storey (decoration, his): an office over the garage's left half in the same black cladding, one window lit behind a blind
// (a man paces behind it, live), one dark; a steel stovepipe.
const officeSprite = (d, L) =>
  sprite(`depotoffice3${L.office}`, [L.office[0] - 6, L.officeY - 40, L.office[1] - L.office[0] + 12, d.roof - L.officeY + 46], (g) => {
    const r = seeded(9191);
    const [x0, x1] = L.office;
    const Y = L.officeY;
    cladding(g, x0, x1, Y, d.roof + 4, r, 1);
    const win = (wx, lit) => {
      rect(g, '#14161b', wx - 4, Y + 28, 66, 40);
      rect(g, 'rgba(176,192,222,.32)', wx - 4, Y + 28, 66, 0.9);
      rect(g, 'rgba(176,192,222,.18)', wx - 4, Y + 28, 0.9, 40);
      if (lit) {
        g.fillStyle = vgrad(g, Y + 32, Y + 64, [[0, '#ffd894'], [1, '#e9a654']]);
        g.fillRect(wx, Y + 32, 58, 32);
        for (let k = 0; k < 11; k++) rect(g, 'rgba(150,90,40,.42)', wx, Y + 33 + k * 2.9, 58, 1.1);
      } else {
        g.fillStyle = vgrad(g, Y + 32, Y + 64, [[0, '#1a2132'], [1, '#0f141f']]);
        g.fillRect(wx, Y + 32, 58, 32);
        fill(g, 'rgba(150,170,210,.14)', [[wx + 10, Y + 32], [wx + 22, Y + 32], [wx + 8, Y + 64], [wx - 2 + 2, Y + 64]]);
      }
      rect(g, '#14161b', wx + 28, Y + 32, 2, 32);
      g.fillStyle = vgrad(g, Y + 32, Y + 38, [[0, 'rgba(2,3,6,.5)'], [1, 'rgba(2,3,6,0)']]);
      g.fillRect(wx, Y + 32, 58, 6);
      rect(g, '#5e5a52', wx - 6, Y + 66, 70, 3);
      snowCap(g, wx - 6, wx + 64, Y + 66, r, { deep: 3, ice: 0.3, over: 0 });
    };
    win(x0 + 60, true);
    win(x0 + 240, false);
    goldTrim(g, x0, x1, Y + 8, 2.4);
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.1)'], [1, 'rgba(4,6,14,.2)']]);
      g.fillRect(x0, Y, x1 - x0, d.roof - Y + 4);
      glow(g, WARM, x0 + 89, Y + 76, 70, 0.32, 44);
    });
    g.fillStyle = vgrad(g, Y, Y + 6, [[0, '#6a6660'], [1, '#3e3a36']]);
    g.fillRect(x0 - 4, Y, x1 - x0 + 8, 6);
    snowCap(g, x0 - 4, x1 + 4, Y, r, { deep: 6, ice: 0.35 });
    rect(g, '#25272e', x0 + 170, Y - 32, 8, 32);
    rect(g, 'rgba(160,170,196,.3)', x0 + 170, Y - 32, 1.4, 32);
    rect(g, '#1a1c22', x0 + 167, Y - 35, 14, 4);
    snowCap(g, x0 + 167, x0 + 181, Y - 35, r, { deep: 3, ice: 0 });
  });
// Black cladding carried round a corner (the office's and the garage's ends).
const cladEnd = (zw, h, dark) =>
  sprite(`depotcladend${zw},${h},${dark}`, [0, 0, zw, h], (g) => {
    cladding(g, 0, zw, 0, h, seeded(zw + h), 1);
    g.fillStyle = `rgba(2,4,8,${dark ? 0.4 : 0.15})`;
    g.fillRect(0, 0, zw, h);
  });
// The company's name on a board on the roof (a front for the Boss): black, gold letters and border, two gooseneck lamps over it, their
// light baked down its face.
const signSprite = (L) =>
  sprite(`depotsign3${L.sign}`, [L.sign[0] - 8, L.signY - 24, L.sign[1] - L.sign[0] + 16, 74], (g) => {
    const [x0, x1] = L.sign;
    const y = L.signY;
    const r = seeded(222);
    for (const lx of [x0 + 30, x1 - 30]) {
      rect(g, '#1b1d23', lx - 2, y + 30, 4, 20);
      line(g, '#1b1d23', 1.4, [[lx, y + 30], [lx + 14, y + 46]]);
    }
    rect(g, '#0e0f12', x0, y, x1 - x0, 32);
    g.strokeStyle = '#b8933f';
    g.lineWidth = 1.4;
    g.strokeRect(x0 + 3, y + 3, x1 - x0 - 6, 26);
    g.save();
    g.fillStyle = '#e0bc66';
    g.font = '800 17px Sora, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CROWNLINE  HAULAGE', (x0 + x1) / 2 + 10, y + 17);
    g.restore();
    const cx = x0 + 22;
    fill(g, '#e0bc66', [[cx - 8, y + 22], [cx + 8, y + 22], [cx + 9, y + 10], [cx + 4, y + 16], [cx, y + 8], [cx - 4, y + 16], [cx - 9, y + 10]]);
    bake(g, () => {
      for (const sx of [x0 + 60, x1 - 60]) glow(g, '255,214,150', sx, y + 2, 70, 0.45, 24);
    });
    snowCap(g, x0, x1, y, r, { deep: 4, ice: 0.3, over: 1 });
    for (const lx of [x0 + 50, x1 - 70]) {
      g.strokeStyle = '#1b1d23';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(lx, y);
      g.quadraticCurveTo(lx, y - 18, lx + 11, y - 16);
      g.stroke();
      fill(g, '#24262d', [[lx + 6, y - 19], [lx + 18, y - 17], [lx + 17, y - 11], [lx + 7, y - 13]]);
      ell(g, '#ffe2a8', lx + 12, y - 12, 2.6, 1.3);
    }
  });
// The front, where the garage's left bay is still walled: black cladding, its roller door down (the other trucks are in there), a gold
// number over it, snow drifted against its foot.
const frontWallSprite = (d) =>
  sprite(`depotfront3${d.x0},${d.cut}`, [d.x0 - 4, d.roof - 2, d.cut - d.x0 + 18, G - d.roof + 6], (g) => {
    const r = seeded(8123);
    cladding(g, d.x0, d.cut + 12, d.roof + 12, G, r);
    const dx0 = d.x0 + 34;
    const dx1 = d.cut - 24;
    rect(g, '#141519', dx0 - 6, d.roof + 46, dx1 - dx0 + 12, G - d.roof - 46);
    rect(g, '#d4ae58', dx0 - 6, d.roof + 46, dx1 - dx0 + 12, 2);
    for (let y = d.roof + 50; y < G - 2; y += 7) {
      g.fillStyle = vgrad(g, y, y + 7, [[0, '#5a5f6c'], [0.5, '#454a56'], [1, '#2e313a']]);
      g.fillRect(dx0, y, dx1 - dx0, 7);
      rect(g, 'rgba(200,210,230,.18)', dx0, y, dx1 - dx0, 0.8);
    }
    rect(g, '#1f2128', dx0, G - 8, dx1 - dx0, 8);
    for (let x = dx0 + 20; x < dx1; x += 40 + r() * 30) {
      g.fillStyle = vgrad(g, G - 50, G, [[0, 'rgba(70,40,20,0)'], [1, 'rgba(70,40,20,.32)']]);
      g.fillRect(x, G - 50, 6 + r() * 10, 50);
    }
    g.save();
    g.fillStyle = '#d4ae58';
    g.font = '800 20px Sora, sans-serif';
    g.textAlign = 'center';
    g.fillText('1', (dx0 + dx1) / 2, d.roof + 38);
    g.restore();
    goldTrim(g, d.x0, d.cut + 12, d.roof + 14, 3);
    bake(g, () => {
      g.fillStyle = vgrad(g, d.roof + 12, d.roof + 60, [[0, 'rgba(4,4,10,.45)'], [1, 'rgba(4,4,10,0)']]);
      g.fillRect(d.x0, d.roof + 12, d.cut - d.x0 + 12, 48);
      g.fillStyle = hgrad(g, d.x0, d.cut, [[0, 'rgba(150,170,214,.1)'], [1, 'rgba(0,0,0,0)']]);
      g.fillRect(d.x0, d.roof + 12, d.cut - d.x0 + 12, G - d.roof);
    });
    drift(g, d.x0 - 4, d.cut + 14, G, 10, r);
  });
// A cut through a wall (the garage seen inside): concrete in section, a lit edge on the moon's side, a dark one on the other.
function section(g, x0, x1, y0, y1) {
  g.fillStyle = hgrad(g, x0, x1, [[0, '#6e685c'], [0.3, '#575249'], [1, '#36322d']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = hgrad(g, x0, x0 + 4, [[0, 'rgba(230,220,200,.3)'], [1, 'rgba(230,220,200,0)']]);
  g.fillRect(x0, y0, 4, y1 - y0);
}
const pierSprite = (d, x0, x1, key) =>
  sprite(`depotpier3${key}${x0}`, [x0 - 4, d.roof - 6, x1 - x0 + 8, G - d.roof + 10], (g) => {
    const r = seeded(x0);
    section(g, x0, x1, d.roof + 12, G);
    for (let y = d.roof + 20; y < G; y += 13) rect(g, 'rgba(20,16,12,.24)', x0 + 1, y, x1 - x0 - 2, 0.8);
    // Its outer skin: the black cladding on the face side, gold under the fascia.
    rect(g, '#2b313b', key === 'r' ? x1 - 4 : x0, d.roof + 12, 4, G - d.roof - 12);
    g.fillStyle = vgrad(g, G - 30, G, [[0, 'rgba(20,16,10,0)'], [1, 'rgba(20,16,10,.5)']]);
    g.fillRect(x0, G - 30, x1 - x0, 30);
    if (key === 'r') {
      bake(g, () => glow(g, WARM, x0, G - 80, 30, 0.3, 90));
      drift(g, x1 - 6, x1 + 4, G, 6, r);
    }
  });
// The roof slab's front: a black fascia with the gold pinstripe, the roof's snow curled over it and its icicles.
const roofEdgeSprite = (d) =>
  sprite(`depotroofedge3${d.x0},${d.wall}`, [d.x0 - 6, d.roof - 8, d.wall - d.x0 + 14, 36], (g) => {
    const r = seeded(4040);
    g.fillStyle = vgrad(g, d.roof, d.roof + 14, [[0, '#2e333c'], [1, '#191c22']]);
    g.fillRect(d.x0 - 2, d.roof, d.wall - d.x0 + 6, 14);
    goldTrim(g, d.x0 - 2, d.wall + 4, d.roof + 9, 1.6);
    rect(g, 'rgba(4,4,6,.55)', d.x0 - 2, d.roof + 14, d.wall - d.x0 + 6, 1.4);
    snowCap(g, d.x0 - 2, d.wall + 4, d.roof, r, { deep: 7, ice: 0.55 });
  });

// ---------- The yard's floor ----------
// Its top: concrete inside the garage, outside packed snow over the asphalt, two slushy ruts out of the garage that curve away and fade,
// the guards' path from the hut to the garage along the back, the plough's ridge, the manhole: an iron cover set back a touch off true,
// the snow melted round it in a wet black ring where the sewer's warmth comes up, a drain grate.
const topSprite = (d, pl) =>
  sprite(`depottop3${pl.x},${pl.w}`, [pl.x - 2, 0, pl.w + 4, 2 * DZ], (g) => {
    const r = seeded(7272);
    const T = 2 * DZ;
    const x0 = pl.x - 2;
    const x1 = pl.x + pl.w + 2;
    const L = lay(d);
    g.fillStyle = vgrad(g, 0, T, [[0, '#b2c0d8'], [0.2, '#cad6ea'], [0.7, '#dbe4f2'], [1, '#e8eef8']]);
    g.fillRect(x0, 0, x1 - x0, T);
    // Inside the garage: concrete, swept, oil smears where the truck stands.
    g.fillStyle = vgrad(g, 0, T, [[0, '#4a4640'], [1, '#6b665c']]);
    g.fillRect(x0, 0, d.wall - x0, T);
    for (let k = 0; k < 5; k++) {
      const x = L.truck + 20 + r() * 220;
      const t = 6 + r() * (T - 12);
      ell(g, 'rgba(14,12,10,.22)', x, t, 18 + r() * 26, 1.6 + r() * 1.4, (r() - 0.5) * 0.08);
    }
    g.fillStyle = hgrad(g, d.wall - 40, d.wall + 30, [[0, 'rgba(160,176,206,0)'], [1, 'rgba(160,176,206,.7)']]);
    g.fillRect(d.wall - 40, 0, 70, T);
    // Ruts out of the garage, curving toward the back as the trucks turned for the gate behind the warehouse.
    const far = d.crates[0][0] - 60;
    for (const [t, w] of [[12, 5], [24, 6]]) {
      for (let x = d.wall - 10; x < far; x += 4) {
        const u = (x - d.wall) / (far - d.wall);
        const a = (1 - u) * 0.55 + 0.12;
        const yy = t * (1 - u * 0.75) + Math.sin(x * 0.01) * 1.2 + 1;
        ell(g, `rgba(54,62,82,${a.toFixed(2)})`, x, yy, 4, w * (1 - u * 0.4) * 0.5);
        ell(g, `rgba(120,134,164,${(a * 0.6).toFixed(2)})`, x, yy - w * 0.25, 3, 0.6);
      }
    }
    // The guards' prints along the back, hut to garage and back again.
    for (let x = d.wall + 40, k = 0; x < d.hut.x; x += 7 + r() * 3, k++) ell(g, 'rgba(96,112,148,.4)', x, 5 + (k % 2) * 2.4 + Math.sin(x * 0.02), 1.8, 0.9);
    // Packed snow lumps, the plough's ridge along the back with lit crests.
    for (let x = d.wall + r() * 20; x < x1; x += 20 + r() * 40) {
      const w = 16 + r() * 36;
      ell(g, 'rgba(118,138,180,.4)', x + w * 0.15, 4.4, w, 2.2);
      ell(g, 'rgba(252,253,255,.95)', x, 3, w * 0.9, 2.2);
    }
    for (let x = d.wall + 10; x < x1; x += 8 + r() * 14) {
      if (r() < 0.45) continue;
      const t = 8 + r() * (T - 12);
      ell(g, 'rgba(140,156,190,.36)', x, t, 1.6 + r() * 2, 0.9);
    }
    const gx = d.wall + 34;
    rect(g, '#262a33', gx, 6, 22, 9);
    for (let k = 0; k < 6; k++) rect(g, '#5a6070', gx + 2 + k * 3.4, 7, 1.2, 7);
    const mx = d.man;
    const mz = DZ;
    // Dec 5 (Adrian: "make the hole bigger"): everything 18/13 of what it was (manhole.js RX).
    const K = 18 / 13;
    ell(g, 'rgba(70,82,108,.6)', mx, mz, 24 * K, 13 * K);
    ell(g, '#2a303d', mx, mz, 20 * K, 11 * K);
    ell(g, 'rgba(20,24,32,.9)', mx + 1.5, mz + 0.4, 14 * K, 8 * K);
    ell(g, '#3a3e48', mx, mz, 13 * K, 7.6 * K);
    g.strokeStyle = 'rgba(16,18,24,.8)';
    g.lineWidth = 0.7;
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      g.ellipse(mx, mz, (13 * K * k) / 4, (7.6 * K * k) / 4, 0, 0, TAU);
      g.stroke();
    }
    for (let k = -4; k <= 4; k++) line(g, 'rgba(16,18,24,.7)', 0.6, [[mx + k * 3.2, mz - 7 * K * Math.sqrt(1 - (k / 5.5) ** 2)], [mx + k * 3.2, mz + 7 * K * Math.sqrt(1 - (k / 5.5) ** 2)]]);
    g.strokeStyle = 'rgba(170,182,206,.45)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(mx, mz, 13 * K, 7.6 * K, 0, Math.PI * 1.05, Math.PI * 1.7);
    g.stroke();
    for (let k = 0; k < 14; k++) {
      const a = r() * TAU;
      ell(g, 'rgba(150,166,198,.55)', mx + Math.cos(a) * (22 + r() * 8) * K, mz + Math.sin(a) * (12 + r() * 3) * K, 2 + r() * 3, 0.9);
    }
    for (let k = 0; k < 4; k++) ell(g, 'rgba(96,112,148,.6)', mx + 20 * K + k * 6, mz + (k % 2 ? 2 : -2), 2, 1.1);
    rect(g, 'rgba(236,243,252,.9)', d.wall, 0, x1 - d.wall, 1);
    rect(g, '#ffffff', d.wall, T - 1.3, x1 - d.wall, 1.3);
    rect(g, 'rgba(160,150,130,.6)', x0, T - 1.2, d.wall - x0, 1.2);
  });
// Its front: a concrete kerb with the snow's shoulder over it, a wall of coursed rubble under it (rounded stones of every size, deep soft
// joints, frost caught on a few, two drains with their icicles and rust), the plinth, then the mountain's rock going down into the dark.
// Its right end dies away into the walk's rock.
const frontSprite = (d, pl) =>
  sprite(`depotfronty3${pl.x},${pl.w}`, [pl.x - 6, G - 10, pl.w + 70, 150], (g) => {
    const r = seeded(1919);
    const x0 = pl.x;
    const x1 = pl.x + pl.w;
    const RW = 92;
    g.fillStyle = vgrad(g, G + RW - 10, G + 140, [[0, '#2c3242'], [0.5, '#1b1f2b'], [1, '#0d1018']]);
    g.beginPath();
    g.moveTo(x0 - 6, G + RW - 8);
    for (let x = x0; x <= x1 + 60; x += 20) g.lineTo(x, G + RW - 6 + Math.sin(x * 0.05) * 3 + r() * 3);
    g.lineTo(x1 + 60, G + 140);
    g.lineTo(x0 - 6, G + 140);
    g.closePath();
    g.fill();
    for (let x = x0 + 30; x < x1 + 40; x += 40 + r() * 50) line(g, 'rgba(5,7,12,.5)', 1, [[x, G + RW], [x + 8 + r() * 10, G + 140]]);
    // The wall: dark joints first, then each stone rounded, lit on its top and left, shaded under.
    // Dec 5 (Adrian: "not satisfied on the texture"; the pill-shaped stones read as blue plastic): dressed granite, laid in courses of
    // uneven height. Each stone its own polygon (corners off true, one chamfered now and then), its own tone from a slow field (lighter in
    // drifts, never per row), a lit top bevel, a dark lower lip and its shadow on the joint; a few with a pitched face; frost on a few ledges.
    g.fillStyle = vgrad(g, G + 8, G + RW, [[0, '#17181d'], [1, '#101116']]);
    g.fillRect(x0 - 2, G + 8, x1 - x0 + 2, RW - 8);
    const tone = (x, y) => 0.5 + 0.28 * Math.sin(x * 0.011 + y * 0.03) * Math.sin(x * 0.0043 + 1.7) + 0.18 * Math.sin(x * 0.027 - y * 0.05);
    for (let yy = G + 11; yy < G + RW - 9; ) {
      const h = Math.min(9 + Math.floor(r() * 4) * 2.5, G + RW - 9 - yy);
      for (let x = x0 - 2 - r() * 30; x < x1; ) {
        const w = Math.min(16 + r() * 34, x1 - x);
        const j = () => (r() - 0.5) * 1.8;
        const L0 = x + 1.8 + j();
        const R0 = x + w - 1.8 + j();
        const T0 = yy + 1.5 + j() * 0.6;
        const B0 = yy + h - 1.6 + j() * 0.6;
        const ch = r() < 0.3 ? 2.5 + r() * 3 : 1.2;
        const pts = [[L0 + ch, T0], [R0 - 1.2, T0 + j() * 0.4], [R0, T0 + 1.2], [R0 + j() * 0.5, B0 - 1], [R0 - 1.4, B0], [L0 + 1.2, B0 + j() * 0.4], [L0, B0 - 1.2], [L0 + j() * 0.4, T0 + ch]];
        const k = clamp(tone(x + w / 2, yy) + (r() - 0.5) * 0.6, 0, 1);
        // Granite of a few kinds: grey, a warmer buff, a cold blue-grey.
        const hue = r();
        const [hr, hg, hb] = hue < 0.25 ? [10, 4, -6] : hue > 0.8 ? [-6, -2, 8] : [0, 0, 0];
        const c0 = `rgb(${Math.round(60 + 60 * k + hr)},${Math.round(60 + 56 * k + hg)},${Math.round(66 + 52 * k + hb)})`;
        const c1 = `rgb(${Math.round(40 + 34 * k + hr)},${Math.round(40 + 32 * k + hg)},${Math.round(46 + 30 * k + hb)})`;
        g.fillStyle = vgrad(g, T0, B0, [[0, c0], [0.55, c1], [1, '#2a2b32']]);
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts) g.lineTo(p[0], p[1]);
        g.closePath();
        g.fill();
        // Hewn: the face in two planes, the upper left catching the light, the lower right turned away.
        const sx = L0 + (R0 - L0) * (0.35 + r() * 0.35);
        fill(g, 'rgba(190,196,214,.1)', [[L0 + ch, T0 + 0.5], [sx + 3, T0 + 0.5], [sx - 2, B0 - 0.5], [L0 + 0.5, B0 - 1.5], [L0 + 0.5, T0 + ch]]);
        fill(g, 'rgba(6,6,10,.16)', [[sx + 3, T0 + 0.5], [R0 - 0.5, T0 + 1.5], [R0 - 0.5, B0 - 1], [sx - 2, B0 - 0.5]]);
        // A pitched (rock-faced) stone: a broken boss in the middle, lit on its upper left.
        if (r() < 0.3 && w > 26) {
          const bx = L0 + w * (0.3 + r() * 0.2);
          const bw = w * (0.3 + r() * 0.2);
          fill(g, 'rgba(170,174,190,.3)', [[bx, T0 + h * 0.3], [bx + bw * 0.6, T0 + h * 0.18], [bx + bw, T0 + h * 0.4], [bx + bw * 0.8, T0 + h * 0.7], [bx + bw * 0.2, T0 + h * 0.66]]);
          fill(g, 'rgba(6,6,10,.4)', [[bx + bw * 0.2, T0 + h * 0.66], [bx + bw * 0.8, T0 + h * 0.7], [bx + bw, T0 + h * 0.4], [bx + bw * 0.95, T0 + h * 0.75], [bx + bw * 0.25, T0 + h * 0.8]]);
        }
        line(g, `rgba(206,212,228,${(0.16 + 0.14 * k).toFixed(3)})`, 0.9, [[L0 + ch, T0 + 0.6], [R0 - 1.4, T0 + 0.7]]);
        line(g, 'rgba(180,186,204,.12)', 0.8, [[L0 + 0.6, T0 + ch], [L0 + 0.6, B0 - 1.6]]);
        line(g, 'rgba(2,2,6,.7)', 1.3, [[L0 + 1.5, B0 + 0.6], [R0 - 1.2, B0 + 0.6]]);
        // A few small things on the face: a dark fleck or two, a quartz glint, a rust weep.
        if (r() < 0.4) ell(g, 'rgba(14,14,20,.3)', L0 + r() * w * 0.8, T0 + 2 + r() * (h - 5), 1 + r() * 2, 0.6 + r());
        if (r() < 0.12) {
          g.fillStyle = vgrad(g, T0 + 2, B0 + 10, [[0, 'rgba(110,56,26,.3)'], [1, 'rgba(110,56,26,0)']]);
          g.fillRect(L0 + w * 0.5, T0 + 2, 1.6, h + 8);
        }
        if (r() < 0.22) fill(g, 'rgba(224,234,250,.75)', [[L0 + ch + 2, T0 + 0.4], [R0 - 4, T0 + 0.4], [R0 - 7 - r() * 5, T0 + 2.6], [L0 + ch + 5, T0 + 2.8]]);
        x += w;
      }
      yy += h;
    }
    for (let x = x0 + 30 + r() * 40; x < x1 - 30; x += 50 + r() * 110) {
      const w = 6 + r() * 16;
      const h = 20 + r() * 50;
      g.fillStyle = vgrad(g, G + 10, G + 10 + h, [[0, 'rgba(8,10,18,.32)'], [1, 'rgba(8,10,18,0)']]);
      g.fillRect(x, G + 10, w, h);
      if (r() < 0.4) fill(g, 'rgba(206,222,246,.55)', [[x + w * 0.4, G + 11], [x + w * 0.6, G + 11], [x + w * 0.5, G + 18 + r() * 16]]);
    }
    for (const dx of [d.man - 40, d.x0 + 520]) {
      const yy = G + 44;
      rect(g, 'rgba(120,60,30,.24)', dx - 3, yy + 3, 6, 40);
      rect(g, '#1b1d24', dx - 5, yy - 3, 10, 6);
      for (let n = 0; n < 4; n++) {
        const ix = dx - 3 + n * 2;
        const len = 5 + r() * 14;
        fill(g, 'rgba(205,222,245,.88)', [[ix - 1, yy + 3], [ix + 1, yy + 3], [ix, yy + 3 + len]]);
      }
    }
    // The light on the wall: the lamp's and the bay's warmth along its top at the garage end, dark further down.
    bake(g, () => {
      glow(g, WARM, d.lamp - 40, G + 10, 170, 0.32, 40);
      glow(g, WARM, d.wall - 120, G + 10, 220, 0.26, 36);
      // Dec 5 (Adrian: the bottom rows faded into the dark): only a touch darker toward the foot, so every course reads.
      g.fillStyle = vgrad(g, G + 40, G + RW, [[0, 'rgba(2,4,10,0)'], [1, 'rgba(2,4,10,.16)']]);
      g.fillRect(x0 - 6, G + 40, x1 - x0 + 70, RW - 40);
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.08)'], [0.5, 'rgba(0,0,0,0)']]);
      g.fillRect(x0 - 6, G + 8, x1 - x0 + 70, RW);
    });
    rect(g, '#2c303b', x0 - 2, G + RW - 6, x1 - x0 + 2, 8);
    rect(g, 'rgba(205,216,236,.25)', x0 - 2, G + RW - 6, x1 - x0 + 2, 1.2);
    g.fillStyle = vgrad(g, G, G + 10, [[0, '#8e95a6'], [1, '#5c6272']]);
    g.fillRect(x0 - 2, G, x1 - x0 + 4, 10);
    rect(g, 'rgba(8,10,16,.6)', x0 - 2, G + 10, x1 - x0 + 4, 2);
    snowCap(g, d.wall + 2, x1 + 2, G + 1, r, { deep: 6, ice: 0.35 });
    rect(g, 'rgba(200,190,170,.5)', x0 - 2, G, d.wall - x0 + 2, 1.2);
    const edge = [];
    for (let y = G + 4; y <= G + 140; y += 10) edge.push([x1 - 26 + Math.sin(y * 0.09) * 6 + r() * 5 - (y - G) * 0.08, y]);
    g.save();
    g.beginPath();
    g.moveTo(edge[0][0], edge[0][1]);
    for (const [ex, ey] of edge) g.lineTo(ex, ey);
    g.lineTo(x1 + 64, G + 140);
    g.lineTo(x1 + 64, G + 4);
    g.closePath();
    g.fillStyle = vgrad(g, G, G + 140, [[0, '#2e3548'], [0.5, '#222839'], [1, '#121621']]);
    g.fill();
    g.clip();
    for (let k = 0; k < 6; k++) {
      const fx = x1 - 30 + k * 16 + r() * 8;
      const fy = G + 10 + r() * 70;
      fill(g, `rgba(${k % 2 ? '120,136,176' : '6,8,14'},${k % 2 ? 0.22 : 0.3})`, [[fx, fy], [fx + 14 + r() * 8, fy + 6], [fx + 10, fy + 40 + r() * 30], [fx - 4, fy + 34]]);
      line(g, 'rgba(150,166,204,.35)', 1, [[fx, fy], [fx - 4, fy + 34]]);
      ell(g, 'rgba(220,232,248,.7)', fx + 6, fy + 1, 6, 1.3);
    }
    g.restore();
    line(g, 'rgba(6,8,14,.7)', 1.4, edge);
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = hgrad(g, x1 + 22, x1 + 64, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]);
    g.fillRect(x1 + 22, G + 10, 44, 140);
    g.restore();
    drift(g, x1 - 40, x1 + 46, G + 6, 9, r);
  });

// ---------- Crates and the hut: blocks with a top, a front and the end facing the middle ----------
// Timber crates: planks of weathered pine stained dark, frame battens worn pale at the edges, a brace, stencils in black paint.
function crateFace(g, x0, x1, y0, y1, r, big) {
  g.fillStyle = vgrad(g, y0, y1, [[0, '#8a6c48'], [0.6, '#74583a'], [1, '#56402a']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const n = big ? 7 : 4;
  const ph = (y1 - y0) / n;
  for (let k = 0; k < n; k++) {
    const t = r();
    rect(g, `rgba(${t < 0.5 ? '40,26,14' : '170,130,90'},${(0.06 + t * 0.08).toFixed(3)})`, x0, y0 + k * ph, x1 - x0, ph);
    if (k) {
      rect(g, 'rgba(24,14,6,.55)', x0, y0 + k * ph, x1 - x0, 1);
      rect(g, 'rgba(200,160,110,.2)', x0, y0 + k * ph + 1, x1 - x0, 0.8);
    }
    // Dec 5: grain that wanders along each plank, a knot or two with its rings, darker toward the plank's ends where the weather got in.
    const py = y0 + k * ph;
    for (let j = 0; j < 4; j++) {
      const gy = py + ph * (0.18 + j * 0.22 + (r() - 0.5) * 0.08);
      const pts = [];
      const ph2 = r() * 9;
      for (let x = x0 + 7; x <= x1 - 7; x += 5) pts.push([x, gy + Math.sin(x * 0.09 + ph2) * 0.7 + Math.sin(x * 0.023 + ph2) * 0.9]);
      line(g, `rgba(${j % 2 ? '50,30,14' : '190,150,104'},${(0.2 + r() * 0.14).toFixed(3)})`, 0.7, pts);
    }
    if (r() < 0.6) {
      const kx = x0 + 14 + r() * (x1 - x0 - 28);
      const ky = py + ph * (0.35 + r() * 0.3);
      ell(g, 'rgba(46,28,14,.55)', kx, ky, 2.4, 1.3);
      g.strokeStyle = 'rgba(46,28,14,.22)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.ellipse(kx, ky, 4.4, 2.2, 0, 0, TAU);
      g.stroke();
    }
    g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(30,18,8,.18)'], [0.15, 'rgba(30,18,8,0)'], [0.85, 'rgba(30,18,8,0)'], [1, 'rgba(30,18,8,.2)']]);
    g.fillRect(x0, py, x1 - x0, ph);
  }
  for (const [a, b] of [[x0, x0 + 7], [x1 - 7, x1]]) {
    g.fillStyle = hgrad(g, a, b, [[0, '#a2845c'], [1, '#7a5c3c']]);
    g.fillRect(a, y0, b - a, y1 - y0);
    rect(g, 'rgba(24,14,6,.5)', b - 0.8, y0, 0.8, y1 - y0);
  }
  rect(g, '#9a7c54', x0, y0, x1 - x0, 6);
  rect(g, '#6a4e32', x0, y1 - 6, x1 - x0, 6);
  g.strokeStyle = '#8c6e4a';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x0 + 7, y1 - 6);
  g.lineTo(x1 - 7, y0 + 6);
  g.stroke();
  line(g, 'rgba(24,14,6,.5)', 0.8, [[x0 + 9, y1 - 3.5], [x1 - 4, y0 + 8]]);
  // Nail heads down the battens and the rails, a rust weep under a few; worn pale arrises on the battens.
  for (let y = y0 + 3; y < y1 - 2; y += ph) {
    for (const nx of [x0 + 3.5, x1 - 3.5]) {
      ell(g, 'rgba(30,30,34,.75)', nx, y + 1.5, 0.9, 0.9);
      if (r() < 0.3) {
        g.fillStyle = vgrad(g, y + 2, y + 10, [[0, 'rgba(110,50,20,.35)'], [1, 'rgba(110,50,20,0)']]);
        g.fillRect(nx - 0.5, y + 2, 1, 8);
      }
    }
  }
  for (const ex of [x0 + 0.5, x1 - 7.5]) {
    for (let y = y0 + 4; y < y1 - 4; y += 6 + r() * 14) rect(g, 'rgba(214,180,130,.35)', ex, y, 0.8, 2 + r() * 5);
  }
  // The stencils: black paint through a stencil, its bridges left in, a soft overspray round it, worn off in places.
  const sten = (a) => {
    g.fillStyle = `rgba(16,12,10,${a})`;
    if (big) {
      const cx = (x0 + x1) / 2;
      const cy = y0 + (y1 - y0) * 0.36;
      fill(g, g.fillStyle, [[cx - 10, cy + 5], [cx + 10, cy + 5], [cx + 11, cy - 6], [cx + 5, cy], [cx, cy - 8], [cx - 5, cy], [cx - 11, cy - 6]]);
      g.font = '700 8px Sora, sans-serif';
      g.textAlign = 'center';
      g.fillText('No. 7', cx, cy + 18);
    } else {
      for (const ax of [x0 + 15, x1 - 15]) fill(g, g.fillStyle, [[ax, y0 + 9], [ax + 4, y0 + 14], [ax + 1.4, y0 + 14], [ax + 1.4, y0 + 24], [ax - 1.4, y0 + 24], [ax - 1.4, y0 + 14], [ax - 4, y0 + 14]]);
    }
  };
  g.save();
  for (const [ox, oy] of [[-0.8, 0], [0.8, 0.4], [0, -0.8]]) {
    g.translate(ox, oy);
    sten(0.12);
    g.translate(-ox, -oy);
  }
  sten(0.6);
  g.restore();
  if (big) {
    const cx = (x0 + x1) / 2;
    const cy = y0 + (y1 - y0) * 0.36;
    for (let k = 0; k < 5; k++) rect(g, 'rgba(130,100,66,.55)', cx - 12 + r() * 24, cy - 6 + r() * 26, 1 + r() * 3, 0.9);
  }
  bake(g, () => {
    g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(160,180,224,.1)'], [1, 'rgba(4,6,14,.16)']]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = vgrad(g, y0 + 6, y0 + 20, [[0, 'rgba(4,4,10,.3)'], [1, 'rgba(4,4,10,0)']]);
    g.fillRect(x0, y0 + 6, x1 - x0, 14);
  });
  g.fillStyle = vgrad(g, y1 - 10, y1, [[0, 'rgba(206,222,246,0)'], [1, 'rgba(206,222,246,.4)']]);
  g.fillRect(x0, y1 - 10, x1 - x0, 10);
  snowCap(g, x0, x1, y0 + 1, r, { deep: 4, ice: 0.4, over: 1 });
}
const crateFront = (x, w, h) =>
  sprite(`depotcrate4${x},${w},${h}`, [x - 4, G - h - 8, w + 8, h + 12], (g) => {
    crateFace(g, x, x + w, G - h, G, seeded(x), h > 50);
    drift(g, x - 4, x + w + 4, G + 1, 5, seeded(x + 1));
  });
const crateEnd = (zw, h, lit) =>
  sprite(`depotcrateend${zw},${h},${lit}`, [0, 0, zw, h], (g) => {
    const r = seeded(zw * 3 + h);
    g.fillStyle = vgrad(g, 0, h, lit ? [[0, '#7a5e3e'], [1, '#4e3a26']] : [[0, '#56422c'], [1, '#382a1c']]);
    g.fillRect(0, 0, zw, h);
    const n = h > 50 ? 7 : 4;
    for (let k = 0; k < n; k++) {
      const py = (k * h) / n;
      if (k) rect(g, 'rgba(24,14,6,.5)', 0, py, zw, 1);
      for (let j = 0; j < 3; j++) {
        const gy = py + (h / n) * (0.25 + j * 0.25);
        const ph = r() * 9;
        const pts = [];
        for (let x = 0; x <= zw; x += 4) pts.push([x, gy + Math.sin(x * 0.12 + ph) * 0.6]);
        line(g, `rgba(${j % 2 ? '40,24,12' : '170,130,90'},${(0.1 + r() * 0.08).toFixed(3)})`, 0.5, pts);
      }
    }
    for (const [a, b] of [[0, 6], [zw - 6, zw]]) rect(g, lit ? '#8e7050' : '#5e4630', a, 0, b - a, h);
    rect(g, lit ? '#8e7050' : '#5e4630', 0, 0, zw, 5);
    g.fillStyle = hgrad(g, 0, zw, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,4,10,.3)']]);
    g.fillRect(0, 0, zw, h);
  });
// Dec 6 (Adrian: "the snow shouldn't look like this, it breaks our 3D"): the top was snow from edge to edge with a pale oval on it, a
// white board laid on the box. Now the lid's boards with the snow lying on them: an uneven blanket short of the back and the ends (wood
// round it), its shade on the wood, bluer where it rounds off at its rim, carried to the front where the front's cap rolls over. Mine.
const crateTop = (x, w) =>
  sprite(`depotcratetop4${x},${w}`, [x - 1, 0, w + 2, 2 * DZ], (g) => {
    const r = seeded(x * 3);
    const T = 2 * DZ;
    // The lid: boards across, the far ones darker, dark gaps between them.
    g.fillStyle = vgrad(g, 0, T, [[0, '#4a3826'], [1, '#7a6044']]);
    g.fillRect(x - 1, 0, w + 2, T + 1);
    for (let y = 0; y < T; y += 6.4) {
      rect(g, `rgba(${r() < 0.5 ? '40,26,14' : '170,130,90'},${(0.08 + r() * 0.1).toFixed(3)})`, x - 1, y + 1, w + 2, 5.4);
      rect(g, 'rgba(20,12,6,.6)', x - 1, y, w + 2, 0.9);
    }
    // The blanket's outline: the back rim wanders 2 to 6 in, the ends 2 to 5 in at the back, closing to the corners at the front.
    const ph = r() * 9;
    const back = [];
    for (let xx = x + 4; xx <= x + w - 4; xx += 4) back.push([xx, 3.2 + 1.6 * Math.sin(xx * 0.21 + ph) + 1.1 * Math.sin(xx * 0.07 + ph * 2)]);
    const end = (sx, dir) => {
      const out = [];
      for (let y = 4; y <= T + 1; y += 4) out.push([sx + dir * (0.6 + 3.4 * (1 - y / (T + 1)) * (0.7 + 0.3 * Math.sin(y * 0.5 + ph))), y]);
      return out;
    };
    const pts = [...end(x, 1).reverse(), ...back, ...end(x + w, -1)];
    const path = () => {
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.closePath();
    };
    // Its shade on the wood, then the snow, deepest and brightest toward the front.
    g.strokeStyle = 'rgba(10,8,12,.45)';
    g.lineWidth = 2.4;
    path();
    g.stroke();
    g.fillStyle = vgrad(g, 0, T, [[0, '#a3b3cf'], [0.35, '#cbd6e8'], [1, '#eef3fa']]);
    path();
    g.fill();
    // Rounding off at its rim: bluer just inside the edge.
    g.save();
    path();
    g.clip();
    g.strokeStyle = 'rgba(96,116,160,.4)';
    g.lineWidth = 3.2;
    path();
    g.stroke();
    g.restore();
  });
// The hut: pale cement render on block, patched, damp running from the coping; a steel door with a caged lamp over it; two small high
// windows lit, barred, one with a man's head behind it, the other with a set flickering (live); a junction box and conduit; a downpipe;
// a slate plinth; a drift along its foot. Light baked: the door lamp's pool on the render, dark under the coping, the moon on its left.
const hutFront = (h, L) =>
  sprite(`depothut3${h.x},${h.w},${h.top}`, [h.x - 6, h.top - 10, h.w + 12, G - h.top + 14], (g) => {
    const r = seeded(3131);
    const x0 = h.x;
    const x1 = h.x + h.w;
    g.fillStyle = vgrad(g, h.top, G, RENDER);
    g.fillRect(x0, h.top, h.w, G - h.top);
    // Weather on the render as one smooth field (never boxes or stripes): darker where the damp sits, a few block courses where the
    // render has thinned; a faint scuff line at shoulder height where they lean.
    for (let x = x0; x < x1; x += 4) {
      const k = 0.5 + 0.5 * Math.sin(x * 0.021 + 1.3) * Math.sin(x * 0.0067 + 0.4);
      g.fillStyle = vgrad(g, h.top + 8, G - 24, [[0, `rgba(40,36,30,${(0.06 + 0.16 * k).toFixed(3)})`], [0.5, `rgba(40,36,30,${(0.04 * k).toFixed(3)})`], [1, 'rgba(40,36,30,.08)']]);
      g.fillRect(x, h.top + 8, 4, G - h.top - 32);
    }
    for (let y = h.top + 50; y < G - 30; y += 12) {
      for (let x = x0 + (Math.round(y / 12) % 2) * 14; x < x1; x += 28) {
        if (r() < 1 - 0.5 * Math.max(0, Math.sin(x * 0.012 + y * 0.03))) continue;
        rect(g, 'rgba(50,44,36,.12)', x, y, 28, 0.8);
        rect(g, 'rgba(50,44,36,.1)', x, y, 0.8, 12);
      }
    }
    g.fillStyle = vgrad(g, G - 74, G - 60, [[0, 'rgba(40,36,30,0)'], [0.5, 'rgba(40,36,30,.1)'], [1, 'rgba(40,36,30,0)']]);
    g.fillRect(x0, G - 74, h.w, 14);
    // Dec 5 (Adrian: the textures): where the render has blown off, the block shows (an uneven hole, its courses, a lit lower lip);
    // hairline cracks running from the corners of openings; damp rising from the plinth to a wavering tide line.
    for (const [cx, cy, w, hh] of [[x0 + 54, G - 56, 40, 18], [x0 + 238, h.top + 66, 26, 20]]) {
      const pts = [];
      // A ragged hole: many points, deep bites, its top edge flatter where the render broke along a course.
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU;
        const rr = (k % 5 === 2 ? 0.7 : 0.84 + r() * 0.2) * (Math.sin(a) < 0 ? 0.82 : 1);
        pts.push([cx + Math.cos(a) * w * 0.5 * rr * (1 + 0.18 * Math.sin(a * 2 + cx)), cy + Math.sin(a) * hh * 0.5 * rr]);
      }
      fill(g, '#6e6758', pts);
      g.save();
      fill(g, 'rgba(0,0,0,0)', pts);
      g.clip();
      for (let y = cy - hh; y < cy + hh; y += 8) {
        rect(g, 'rgba(34,30,24,.5)', cx - w, y, w * 2, 0.9);
        for (let x = cx - w + (Math.round(y / 8) % 2) * 9; x < cx + w; x += 18) rect(g, 'rgba(34,30,24,.45)', x, y, 0.9, 8);
      }
      g.fillStyle = vgrad(g, cy - hh / 2, cy + hh / 2, [[0, 'rgba(20,16,12,.45)'], [0.5, 'rgba(20,16,12,0)']]);
      g.fillRect(cx - w, cy - hh, w * 2, hh * 2);
      g.restore();
      line(g, 'rgba(236,228,206,.4)', 0.9, pts.slice(1, 8));
      line(g, 'rgba(30,26,20,.6)', 0.9, [...pts.slice(8), pts[0]]);
    }
    const crack = (x, y, dx, dy, n) => {
      const pts = [[x, y]];
      for (let k = 0; k < n; k++) pts.push([pts[k][0] + dx * (0.6 + r() * 0.8) + (r() - 0.5) * 3, pts[k][1] + dy * (0.6 + r() * 0.8)]);
      line(g, 'rgba(36,30,24,.55)', 0.7, pts);
      line(g, 'rgba(230,222,200,.25)', 0.5, pts.map(([px, py]) => [px + 0.6, py + 0.7]));
    };
    for (const wx of L.hutWin) crack(wx + 26, L.hutWinY + 22, 3, 6, 5);
    crack(L.hutDoor + 46, G - 92, 4, -4, 3);
    crack(x0 + 6, h.top + 20, 5, 5, 6);
    const tide = [];
    for (let x = x0; x <= x1; x += 6) tide.push([x, G - 38 - 5 * Math.sin(x * 0.031) - 4 * Math.sin(x * 0.011 + 2) - r() * 2]);
    fill(g, 'rgba(46,42,34,.22)', [...tide, [x1, G - 24], [x0, G - 24]]);
    line(g, 'rgba(60,54,42,.35)', 1, tide);
    // The steel door: frame, panel, a kick plate, a small wired window, the handle.
    const dx = L.hutDoor;
    rect(g, '#22262c', dx - 3, G - 92, 50, 92);
    g.fillStyle = vgrad(g, G - 88, G, [[0, '#46505a'], [1, '#2e353d']]);
    g.fillRect(dx, G - 88, 44, 88);
    rect(g, 'rgba(200,214,232,.18)', dx + 1, G - 87, 1.2, 86);
    rect(g, '#252a31', dx + 4, G - 20, 36, 16);
    rect(g, '#1a1d22', dx + 13, G - 76, 18, 18);
    g.fillStyle = vgrad(g, G - 74, G - 60, [[0, '#ffd690'], [1, '#e8a052']]);
    g.fillRect(dx + 15, G - 74, 14, 14);
    for (let k = 1; k < 4; k++) rect(g, 'rgba(40,30,20,.5)', dx + 15 + k * 3.5, G - 74, 0.6, 14);
    rect(g, '#c9a24a', dx + 36, G - 46, 5, 2.4);
    rect(g, '#2a2f36', dx - 6, G - 98, 56, 6);
    snowCap(g, dx - 6, dx + 50, G - 98, r, { deep: 3, ice: 0.5, over: 0 });
    // Its caged lamp.
    rect(g, '#1a1c22', dx + 18, G - 112, 8, 4);
    ell(g, '#ffe6b0', dx + 22, G - 104, 4, 4);
    for (let k = -1; k <= 1; k++) line(g, '#1a1c22', 0.8, [[dx + 22 + k * 3, G - 108], [dx + 22 + k * 3.6, G - 100]]);
    // Plinth: slate, its lit top edge, splash.
    g.fillStyle = vgrad(g, G - 24, G, [[0, '#3c4048'], [1, '#262930']]);
    g.fillRect(x0, G - 24, h.w, 24);
    rect(g, 'rgba(220,226,236,.3)', x0, G - 24, h.w, 1.2);
    for (let x = x0 + 6; x < x1; x += 14 + r() * 22) rect(g, 'rgba(14,16,20,.25)', x, G - 18 + r() * 8, 4 + r() * 10, 2 + r() * 6);
    // A vent grille low on the wall, rust running from it.
    const vx0 = x1 - 100;
    rect(g, '#2a2c30', vx0, G - 64, 26, 14);
    for (let k = 0; k < 5; k++) rect(g, '#6a6c70', vx0 + 2, G - 62 + k * 2.4, 22, 1);
    g.fillStyle = vgrad(g, G - 50, G - 20, [[0, 'rgba(110,50,20,.35)'], [1, 'rgba(110,50,20,0)']]);
    g.fillRect(vx0 + 7, G - 50, 10, 30);
    // Windows.
    for (const [i, wx] of L.hutWin.entries()) {
      const wy = L.hutWinY;
      rect(g, '#22262c', wx - 3, wy - 3, 30, 24);
      g.fillStyle = vgrad(g, wy, wy + 18, [[0, '#ffd690'], [1, '#e79c4c']]);
      g.fillRect(wx, wy, 24, 18);
      if (i === 0) {
        // Dec 5 (Adrian: no head at the window): a roller blind half down, its hem and pull.
        g.fillStyle = vgrad(g, wy, wy + 9, [[0, '#c98a44'], [1, '#b47436']]);
        g.fillRect(wx, wy, 24, 9);
        rect(g, 'rgba(60,30,10,.6)', wx, wy + 9, 24, 1.2);
        line(g, 'rgba(60,30,10,.7)', 0.6, [[wx + 12, wy + 10], [wx + 12, wy + 13]]);
      } else {
        g.fillStyle = vgrad(g, wy, wy + 18, [[0, '#d8e0ee'], [1, '#9aa8c2']]);
        g.fillRect(wx, wy, 24, 18);
      }
      for (let k = 1; k < 4; k++) rect(g, '#1c1e22', wx + k * 6 - 0.6, wy, 1.4, 18);
      rect(g, '#6e6e68', wx - 4, wy + 20, 32, 3);
      snowCap(g, wx - 4, wx + 28, wy + 20, r, { deep: 3, ice: 0.35, over: 0 });
      g.fillStyle = vgrad(g, wy + 23, wy + 80, [[0, 'rgba(40,44,50,.3)'], [1, 'rgba(40,44,50,0)']]);
      g.fillRect(wx + 3, wy + 23, 18, 57);
    }
    // A stencilled number, black on the render.
    g.save();
    g.fillStyle = 'rgba(20,20,22,.7)';
    g.font = '800 26px Sora, sans-serif';
    g.fillText('2', x0 + 92, L.hutWinY + 22);
    g.restore();
    rect(g, '#2b2d33', x0 + 118, G - 120, 24, 30);
    rect(g, 'rgba(170,176,196,.3)', x0 + 118, G - 120, 24, 1.2);
    rect(g, '#d8b25a', x0 + 126, G - 109, 7, 7);
    rect(g, '#24262c', x0 + 128, h.top + 8, 3.4, G - 120 - h.top - 8);
    const px = x1 - 14;
    rect(g, '#1e2026', px, h.top + 8, 5, G - h.top - 14);
    rect(g, 'rgba(160,170,196,.3)', px + 1, h.top + 8, 1.2, G - h.top - 14);
    for (let y = h.top + 40; y < G - 20; y += 50) rect(g, '#15161b', px - 1.5, y, 8, 2.4);
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(160,180,224,.12)'], [1, 'rgba(4,6,16,.28)']]);
      g.fillRect(x0, h.top, h.w, G - h.top);
      g.fillStyle = vgrad(g, h.top + 6, h.top + 50, [[0, 'rgba(4,6,14,.4)'], [1, 'rgba(4,6,14,0)']]);
      g.fillRect(x0, h.top + 6, h.w, 44);
      g.fillStyle = vgrad(g, G - 60, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.3)']]);
      g.fillRect(x0, G - 60, h.w, 60);
      glow(g, WARM, dx + 22, G - 96, 90, 0.45, 70);
      glow(g, WARM, dx + 22, G - 40, 70, 0.3, 50);
      for (const wx of L.hutWin) glow(g, WARM, wx + 12, L.hutWinY + 28, 30, 0.3, 26);
    });
    g.fillStyle = vgrad(g, h.top, h.top + 7, [[0, '#7c7a74'], [1, '#4e4c48']]);
    g.fillRect(x0 - 3, h.top, h.w + 6, 7);
    rect(g, 'rgba(10,8,6,.5)', x0 - 3, h.top + 7, h.w + 6, 2);
    snowCap(g, x0 - 3, x1 + 3, h.top + 1, r, { deep: 7, ice: 0.5 });
    drift(g, x0 + 80, dx - 6, G + 1, 10, r);
    drift(g, dx + 52, x1 + 6, G + 1, 13, r);
  });
const hutEnd = (zw, h, lit) =>
  sprite(`depothutend${zw},${h},${lit}`, [0, 0, zw, h], (g) => {
    const r = seeded(zw * 5 + h);
    g.fillStyle = vgrad(g, 0, h, lit ? [[0, '#a69c86'], [1, '#6c6556']] : [[0, '#6c6556'], [1, '#433e35']]);
    g.fillRect(0, 0, zw, h);
    for (let k = 0; k < 3; k++) ell(g, 'rgba(40,40,40,.1)', r() * zw, 20 + r() * (h - 50), 6 + r() * 8, 10 + r() * 12);
    rect(g, lit ? '#7c7a74' : '#4e4c48', 0, 0, zw, 7);
    g.fillStyle = vgrad(g, 6, 40, [[0, 'rgba(4,6,14,.35)'], [1, 'rgba(4,6,14,0)']]);
    g.fillRect(0, 6, zw, 34);
    g.fillStyle = vgrad(g, h - 24, h, [[0, '#3c4048'], [1, '#262930']]);
    g.fillRect(0, h - 24, zw, 24);
    g.fillStyle = hgrad(g, 0, zw, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(4,4,10,.3)']]);
    g.fillRect(0, 0, zw, h);
  });
// What stands on the hut's roof, at its back: a stovepipe (its smoke live), a radio mast and its guys, a water tank on a stand.
const hutRoofSprite = (h) =>
  sprite(`depothutroof3${h.x},${h.w}`, [h.x - 4, h.top - 76, h.w + 8, 80], (g) => {
    const r = seeded(77);
    const sx = h.x + h.w - 40;
    rect(g, '#22242a', sx, h.top - 30, 7, 30);
    rect(g, 'rgba(170,176,196,.35)', sx, h.top - 30, 1.2, 30);
    fill(g, '#17181d', [[sx - 4, h.top - 30], [sx + 11, h.top - 30], [sx + 8, h.top - 35], [sx - 1, h.top - 35]]);
    snowCap(g, sx - 4, sx + 11, h.top - 34, r, { deep: 3, ice: 0 });
    const mx = h.x + 26;
    line(g, '#26282e', 2, [[mx, h.top], [mx, h.top - 72]]);
    for (const [a, len] of [[h.top - 60, 10], [h.top - 46, 14], [h.top - 32, 8]]) line(g, '#26282e', 1.2, [[mx - len / 2, a], [mx + len / 2, a]]);
    line(g, 'rgba(30,32,40,.6)', 0.6, [[mx, h.top - 70], [mx - 22, h.top]]);
    line(g, 'rgba(30,32,40,.6)', 0.6, [[mx, h.top - 70], [mx + 30, h.top]]);
    g.strokeStyle = '#26282e';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(mx, h.top - 10);
    g.quadraticCurveTo(mx + 60, h.top - 2, h.x + 130, h.top + 2);
    g.stroke();
    // The tank on its stand.
    const tx = h.x + 190;
    for (const lx of [-14, 14]) line(g, '#1e2026', 2, [[tx + lx, h.top], [tx + lx * 0.8, h.top - 14]]);
    g.fillStyle = hgrad(g, tx - 18, tx + 18, [[0, '#5a6070'], [0.4, '#40454f'], [1, '#22252c']]);
    g.fillRect(tx - 18, h.top - 34, 36, 20);
    ell(g, '#2a2e36', tx, h.top - 14, 18, 2.4);
    snowCap(g, tx - 18, tx + 18, h.top - 34, r, { deep: 4, ice: 0.3 });
  });
// The power line's feed (Nov 28: the line starts here now the tower's gone): a bracket over the hut's far end, two insulators on its arm.
const FEED_DX = -12;
export const depotFeed = (road) => {
  const h = dep(road)?.hut;
  return h ? [[h.x + h.w + FEED_DX - 6, h.top - 30], [h.x + h.w + FEED_DX + 6, h.top - 30]] : null;
};
const feedSprite = (h) =>
  sprite(`depotfeed${h.x},${h.w}`, [h.x + h.w + FEED_DX - 12, h.top - 40, 24, 44], (g) => {
    const x = h.x + h.w + FEED_DX;
    rect(g, '#22242a', x - 1.6, h.top - 34, 3.2, 36);
    rect(g, 'rgba(170,176,196,.35)', x - 1.6, h.top - 34, 1, 36);
    rect(g, '#2a2c33', x - 9, h.top - 28, 18, 2.6);
    for (const ix of [x - 6, x + 6]) {
      ell(g, '#3a4a5a', ix, h.top - 29.4, 2, 1.6);
      ell(g, '#8aa0b4', ix - 0.5, h.top - 30, 1, 0.8);
    }
    line(g, '#22242a', 1, [[x, h.top - 22], [x + 8, h.top - 28]]);
  });
const hutTop = (h) =>
  sprite(`depothuttop3${h.x},${h.w}`, [h.x - 3, 0, h.w + 6, 2 * DZ], (g) => {
    const r = seeded(h.x);
    const T = 2 * DZ;
    g.fillStyle = vgrad(g, 0, T, [[0, '#a6b5d0'], [0.5, '#cfd9eb'], [1, '#e8eef8']]);
    g.fillRect(h.x - 3, 0, h.w + 6, T);
    for (let x = h.x + r() * 30; x < h.x + h.w; x += 90 + r() * 110) {
      const w = 50 + r() * 70;
      const t = T * (0.3 + r() * 0.5);
      ell(g, 'rgba(100,120,164,.22)', x + w * 0.1, t + 1.6, w, T * 0.16);
      ell(g, 'rgba(244,247,252,.5)', x, t, w * 0.85, T * 0.12);
    }
    // The cat's prints along it.
    for (let x = h.x + 30, k = 0; x < h.x + h.w - 10; x += 9, k++) ell(g, 'rgba(110,126,160,.45)', x, 12 + (k % 2) * 2, 1.1, 0.7);
    ell(g, 'rgba(70,86,128,.4)', h.x + h.w - 36, 6, 14, 3);
    rect(g, '#ffffff', h.x - 3, T - 1.2, h.w + 6, 1.2);
  });

// ---------- The yard's clutter, at the back of the floor ----------
// The lamp post: a cast-iron post, two swan-neck arms, the left lamp lit, the right one dead with its glass cracked.
const lampSprite = (d) =>
  sprite(`depotlamp3${d.lamp}`, [d.lamp - 56, LAMP_H - 14, 112, G - LAMP_H + 18], (g) => {
    const r = seeded(31);
    const x = d.lamp;
    fill(g, '#1c1f26', [[x - 8, G], [x + 8, G], [x + 6, G - 16], [x - 6, G - 16]]);
    g.fillStyle = hgrad(g, x - 3.4, x + 3.4, [[0, '#4a5262'], [0.35, '#2a2f3a'], [1, '#14171d']]);
    g.fillRect(x - 3.4, LAMP_H, 6.8, G - 16 - LAMP_H);
    for (let k = 0; k < 3; k++) rect(g, 'rgba(10,12,16,.45)', x - 2 + k * 2, LAMP_H + 6, 0.7, G - 26 - LAMP_H);
    rect(g, '#1c1f26', x - 5, G - 60, 10, 4);
    for (const dir of [-1, 1]) {
      g.strokeStyle = '#262a33';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(x, LAMP_H + 6);
      g.quadraticCurveTo(x + dir * 18, LAMP_H - 8, x + dir * 38, LAMP_H + 2);
      g.stroke();
      const hx = x + dir * 40;
      const hy = LAMP_H + 12;
      fill(g, '#1a1c22', [[hx - 8, hy - 8], [hx + 8, hy - 8], [hx + 5, hy - 12], [hx - 5, hy - 12]]);
      fill(g, dir < 0 ? '#ffe2a8' : '#2a2f3c', [[hx - 7, hy - 8], [hx + 7, hy - 8], [hx + 5, hy + 2], [hx - 5, hy + 2]]);
      if (dir > 0) {
        line(g, 'rgba(170,182,210,.5)', 0.6, [[hx - 3, hy - 7], [hx + 2, hy - 1], [hx - 1, hy + 2]]);
        line(g, 'rgba(170,182,210,.5)', 0.6, [[hx + 2, hy - 1], [hx + 5, hy - 4]]);
      }
      snowCap(g, hx - 6, hx + 6, hy - 12, r, { deep: 3, ice: 0.3, over: 0 });
    }
    fill(g, '#1a1c22', [[x - 3, LAMP_H], [x + 3, LAMP_H], [x, LAMP_H - 10]]);
    bake(g, () => glow(g, WARM, x - 40, LAMP_H + 30, 30, 0.5, 60));
    drift(g, x - 14, x + 14, G, 5, r);
  });
// A drum, standing.
// Dec 5: round (a lit band, a dark flank), rolled hoops lit on top, the rim, a dent, paint chipped to rust at the foot.
function drum(g, cx, c, r) {
  ell(g, 'rgba(4,6,12,.5)', cx + 1, G, 10, 1.8);
  g.fillStyle = hgrad(g, cx - 8, cx + 8, [[0, c[1]], [0.25, c[0]], [0.4, c[1]], [0.85, c[2]], [1, '#0c0c10']]);
  g.fillRect(cx - 8, G - 26, 16, 26);
  for (const yy of [G - 19, G - 9]) {
    rect(g, 'rgba(10,8,8,.5)', cx - 8, yy + 1, 16, 1.2);
    rect(g, 'rgba(200,210,226,.18)', cx - 8, yy, 16, 0.8);
  }
  ell(g, 'rgba(8,8,10,.35)', cx + 3, G - 14 + r() * 6, 2.6, 3.4);
  g.fillStyle = vgrad(g, G - 6, G, [[0, 'rgba(110,52,20,0)'], [1, 'rgba(110,52,20,.55)']]);
  g.fillRect(cx - 8, G - 6, 16, 6);
  ell(g, c[2], cx, G - 26, 8, 2);
  g.strokeStyle = 'rgba(200,210,226,.3)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.ellipse(cx, G - 26, 8, 2, 0, Math.PI, TAU);
  g.stroke();
  snowCap(g, cx - 8, cx + 8, G - 26, r, { deep: 4, ice: 0.2, over: 0 });
}
// The pump and the plough blade by the garage, two drums by the cover, the forklift parked at the back with its forks down, a stack of
// pallets, the tyres with chains over them, a shovel stood in the bank by the crates.
const clutterSprite = (d, L) =>
  sprite(`depotclutter4${d.man},${d.wall}`, [d.wall - 4, G - 96, d.crates[0][0] - d.wall + 8, 102], (g) => {
    const r = seeded(919);
    const px = d.wall + 18;
    g.fillStyle = hgrad(g, px - 7, px + 7, [[0, '#9a3424'], [0.4, '#7a2a1e'], [1, '#4a1810']]);
    g.fillRect(px - 7, G - 40, 14, 40);
    rect(g, '#1d1f25', px - 5, G - 34, 10, 8);
    rect(g, '#d8b25a', px - 3, G - 32, 6, 2);
    g.strokeStyle = '#121318';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px + 7, G - 28);
    g.quadraticCurveTo(px + 16, G - 10, px + 10, G - 4);
    g.stroke();
    snowCap(g, px - 8, px + 8, G - 40, r, { deep: 3, ice: 0.3, over: 0 });
    // The guards' woodpile for the stove: split logs stacked end on between two posts, a tarp half off it, snow on top.
    const bx = d.lamp + 40;
    // Dec 5 (Adrian: the props): the dark gaps between the logs first, then each end its own size, some split to a wedge, bark round it,
    // end grain with a ring or two and a check, darker the older; packed unevenly, never a grid.
    rect(g, '#140e0a', bx + 1, G - 45, 72, 45);
    for (const px2 of [bx - 2, bx + 72]) {
      g.fillStyle = hgrad(g, px2, px2 + 5, [[0, '#4a3624'], [1, '#22180f']]);
      g.fillRect(px2, G - 48 - (px2 > bx ? 2 : 0), 5, 48);
    }
    const logs = [];
    for (let row = 0, cy = G - 5.5; cy > G - 42; row++) {
      let cx = bx + 4 + (row % 2) * 3 + r() * 2;
      let big = 0;
      while (cx < bx + 70) {
        const rr = 3.6 + r() * 3;
        if (cx + rr > bx + 71) break;
        logs.push([cx + rr, cy - (r() - 0.5) * 2 - (rr - 4.6) * 0.5, rr, rr > 5 && r() < 0.35 ? Math.PI * (0.8 + r() * 0.4) : null]);
        cx += rr * 2 + 0.2;
        big = Math.max(big, rr);
      }
      cy -= big * 1.75;
    }
    for (const [cx, cy, rr, split] of logs) {
      const old = r();
      if (split === null) {
        ell(g, old < 0.3 ? '#2e2016' : '#4a3220', cx, cy, rr + 0.9, rr + 0.8);
        g.fillStyle = hgrad(g, cx - rr, cx + rr, old < 0.3 ? [[0, '#8a6a46'], [1, '#5e4630']] : [[0, '#c69a64'], [1, '#93683e']]);
        g.beginPath();
        g.ellipse(cx, cy, rr, rr * 0.96, 0, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(110,70,34,.45)';
        g.lineWidth = 0.5;
        g.beginPath();
        g.ellipse(cx + 0.3, cy + 0.2, rr * 0.55, rr * 0.5, 0, 0, TAU);
        g.stroke();
        ell(g, 'rgba(90,56,26,.6)', cx + 0.4, cy + 0.3, 0.8, 0.8);
        const a = r() * TAU;
        line(g, 'rgba(60,36,18,.55)', 0.5, [[cx + 0.4, cy + 0.3], [cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 0.9]]);
      } else {
        // A split half: its bark on the round side, the two flat faces lit and shaded.
        const a0 = split;
        const p = [[cx, cy], [cx + Math.cos(a0) * rr * 1.1, cy + Math.sin(a0) * rr * 1.1]];
        for (let k = 1; k <= 8; k++) {
          const a = a0 + (k / 8) * Math.PI;
          p.push([cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * 1.1]);
        }
        fill(g, '#3a2818', p.map(([px, py]) => [mix(cx, px, 1.12), mix(cy, py, 1.12)]));
        fill(g, old < 0.3 ? '#8a6a46' : '#c99e68', p);
        line(g, 'rgba(110,70,34,.4)', 0.5, [p[0], p[Math.floor(p.length / 2)]]);
      }
    }
    // Snow caught on the top logs and in the gaps along the front.
    for (const [cx, cy, rr] of logs) if (cy < G - 30 && r() < 0.7) ell(g, 'rgba(226,236,250,.9)', cx - 0.5, cy - rr * 0.8, rr * 0.7, 1.1);
    // Its lid: two boards across the posts, dark under the snow, the shade it throws on the top logs.
    g.fillStyle = vgrad(g, G - 49, G - 45, [[0, '#4a3826'], [1, '#2a1e14']]);
    g.fillRect(bx - 4, G - 49, 84, 4);
    g.fillStyle = vgrad(g, G - 45, G - 36, [[0, 'rgba(6,4,2,.55)'], [1, 'rgba(6,4,2,0)']]);
    g.fillRect(bx + 2, G - 45, 70, 9);
    snowCap(g, bx - 5, bx + 81, G - 49, r, { deep: 5, ice: 0.3, over: 1 });
    // Drums by the cover, one on its side.
    drum(g, d.man + 40, ['#3a5a6a', '#2c4552', '#1a2a33'], r);
    drum(g, d.man + 57, ['#6a3a2a', '#53291d', '#331810'], r);
    g.fillStyle = vgrad(g, G - 16, G, [[0, '#4a5a3a'], [1, '#26301e']]);
    g.fillRect(d.man + 66, G - 16, 26, 16);
    ell(g, '#2a3420', d.man + 92, G - 8, 3, 8);
    snowCap(g, d.man + 66, d.man + 92, G - 16, r, { deep: 3, ice: 0, over: 0 });
    // The forklift, nose left: mast and forks, the overhead guard, the seat, the counterweight, two wheels; mustard and black, the
    // Boss's crown on its flank.
    // Dec 5 (Adrian: the props): worn mustard paint, chipped to black and rust at every edge the forks and boots knock, the moon on its
    // top, dark low down; the mast with its ram and chain, the forks down on the snow, treaded tyres.
    const fx = L.fork;
    ell(g, 'rgba(4,6,12,.5)', fx + 24, G - 0.5, 50, 3);
    for (const mx of [fx - 5, fx + 2]) {
      g.fillStyle = hgrad(g, mx - 1.6, mx + 1.6, [[0, '#3a3e48'], [1, '#16171c']]);
      g.fillRect(mx - 1.6, G - 76, 3.2, 74);
    }
    for (let y = G - 66; y < G - 6; y += 16) line(g, '#16171c', 1.4, [[fx - 5, y], [fx + 2, y]]);
    rect(g, '#5a606c', fx - 2.2, G - 70, 2.4, 40);
    rect(g, 'rgba(220,228,240,.4)', fx - 2.2, G - 70, 0.7, 40);
    for (let k = 0; k < 10; k++) ell(g, k % 2 ? '#2a2c32' : '#4a4d56', fx + 0.4, G - 72 + k * 3.4, 0.9, 1.5);
    g.fillStyle = vgrad(g, G - 5, G - 1, [[0, '#3a3c44'], [1, '#1a1b20']]);
    g.fillRect(fx - 34, G - 5, 32, 3.4);
    rect(g, 'rgba(200,210,226,.3)', fx - 34, G - 5, 32, 0.7);
    rect(g, '#2a2c32', fx - 6, G - 24, 4, 22);
    const bodyPath = () => {
      g.beginPath();
      g.moveTo(fx + 6, G - 9);
      g.lineTo(fx + 6, G - 33);
      g.quadraticCurveTo(fx + 7, G - 37, fx + 12, G - 38);
      g.lineTo(fx + 24, G - 41);
      g.lineTo(fx + 56, G - 41);
      g.quadraticCurveTo(fx + 67, G - 39, fx + 67, G - 26);
      g.lineTo(fx + 67, G - 9);
      g.closePath();
    };
    g.fillStyle = vgrad(g, G - 41, G - 9, [[0, '#b89540'], [0.18, '#9a7a2e'], [0.6, '#7a5e20'], [1, '#3e2e10']]);
    bodyPath();
    g.fill();
    g.save();
    bodyPath();
    g.clip();
    // Chips along its edges and the wheel arches, rust weeping from a few; one panel seam; the crown in faded black.
    for (let k = 0; k < 26; k++) {
      const ex = fx + 6 + r() * 61;
      const ey = r() < 0.5 ? G - 40 + r() * 3 : G - 13 + r() * 4;
      ell(g, r() < 0.6 ? 'rgba(26,20,10,.7)' : 'rgba(110,52,18,.6)', ex, ey, 0.8 + r() * 2.2, 0.6 + r() * 1.2);
    }
    for (let k = 0; k < 4; k++) {
      const ex = fx + 12 + r() * 50;
      g.fillStyle = vgrad(g, G - 38, G - 14, [[0, 'rgba(110,50,16,.35)'], [1, 'rgba(110,50,16,0)']]);
      g.fillRect(ex, G - 38, 1.4, 24);
    }
    line(g, 'rgba(30,22,8,.6)', 0.8, [[fx + 40, G - 41], [fx + 40, G - 9]]);
    g.fillStyle = hgrad(g, fx + 6, fx + 67, [[0, 'rgba(180,196,230,.12)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,6,14,.3)']]);
    g.fillRect(fx + 6, G - 41, 61, 32);
    g.restore();
    line(g, 'rgba(255,232,176,.5)', 0.9, [[fx + 24, G - 40.6], [fx + 56, G - 40.6]]);
    // The counterweight, black, its rounded back lit by the moon.
    g.fillStyle = hgrad(g, fx + 46, fx + 69, [[0, '#2e3038'], [1, '#14151a']]);
    g.beginPath();
    g.moveTo(fx + 47, G - 41);
    g.lineTo(fx + 64, G - 41);
    g.quadraticCurveTo(fx + 70, G - 38, fx + 70, G - 28);
    g.lineTo(fx + 70, G - 14);
    g.lineTo(fx + 56, G - 14);
    g.closePath();
    g.fill();
    line(g, 'rgba(160,176,206,.28)', 0.8, [[fx + 48, G - 40.5], [fx + 63, G - 40.5]]);
    // Seat, wheel, levers.
    fill(g, '#16171b', [[fx + 32, G - 41], [fx + 46, G - 41], [fx + 47, G - 52], [fx + 43, G - 53], [fx + 41, G - 44], [fx + 33, G - 44]]);
    line(g, 'rgba(150,160,184,.3)', 0.6, [[fx + 43, G - 52.5], [fx + 46.5, G - 51.5]]);
    line(g, '#16171b', 1.6, [[fx + 22, G - 41], [fx + 18, G - 52]]);
    g.strokeStyle = '#16171b';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(fx + 17, G - 52, 4.4, 1.4, -0.3, 0, TAU);
    g.stroke();
    for (const [lx, a] of [[fx + 12, -0.2], [fx + 14, -0.05]]) line(g, '#16171b', 0.8, [[lx, G - 40], [lx + Math.sin(a) * 8, G - 48]]);
    // The overhead guard: four posts, a grid of bars (snow on it).
    for (const lx of [fx + 8, fx + 52]) line(g, '#1c1e24', 2.2, [[lx, G - 34], [lx + (lx < fx + 30 ? 4 : 0), G - 78]]);
    rect(g, '#1c1e24', fx + 8, G - 80, 48, 3);
    for (let k = 1; k < 6; k++) rect(g, '#1c1e24', fx + 8 + k * 8, G - 80, 1.2, 3);
    rect(g, 'rgba(160,176,206,.3)', fx + 8, G - 80, 48, 0.7);
    snowCap(g, fx + 8, fx + 56, G - 80, r, { deep: 5, ice: 0.4, over: 1 });
    fill(g, 'rgba(16,12,8,.45)', [[fx + 26, G - 22], [fx + 36, G - 22], [fx + 37, G - 30], [fx + 33, G - 26], [fx + 31, G - 31], [fx + 29, G - 26], [fx + 25, G - 30]]);
    for (const [wx, wr] of [[fx + 16, 9], [fx + 54, 8]]) {
      ell(g, '#0c0d10', wx, G - wr, wr, wr);
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU;
        rect(g, '#1c1d22', wx + Math.cos(a) * (wr - 1) - 0.8, G - wr + Math.sin(a) * (wr - 1) - 0.8, 1.6, 1.6);
      }
      g.fillStyle = hgrad(g, wx - wr * 0.5, wx + wr * 0.5, [[0, '#6a6e7a'], [1, '#2a2d34']]);
      g.beginPath();
      g.arc(wx, G - wr, wr * 0.5, 0, TAU);
      g.fill();
      ell(g, '#1a1b20', wx, G - wr, wr * 0.16, wr * 0.16);
      ell(g, 'rgba(226,236,250,.7)', wx - wr * 0.3, G - wr * 1.85, wr * 0.5, 1);
    }
    // Pallets, three high (Dec 6: six stood over the loading bay's dock and hid the store).
    const pxs = L.pallets;
    ell(g, 'rgba(4,6,12,.5)', pxs + 24, G, 30, 2.4);
    for (let k = 0; k < 3; k++) {
      const y = G - 6 - k * 7;
      const dx = (r() - 0.5) * 3;
      for (const bx2 of [pxs + 2, pxs + 21, pxs + 40]) {
        rect(g, '#1a120b', bx2 + dx - 1, y + 1, 7, 4);
        rect(g, '#4a3824', bx2 + dx, y + 1, 5, 4);
      }
      // The deck: three boards end on, each its own grey-brown, a lit top arris, a dark gap.
      for (let b = 0; b < 3; b++) {
        const t = r();
        rect(g, t < 0.4 ? '#5e4a34' : t < 0.8 ? '#6e583e' : '#7c6a52', pxs + dx + b * 15.6, y - 2, 15, 3);
        rect(g, 'rgba(220,196,160,.25)', pxs + dx + b * 15.6, y - 2, 15, 0.6);
      }
      rect(g, 'rgba(10,6,4,.5)', pxs + dx, y + 1, 46, 1);
    }
    snowCap(g, pxs - 1, pxs + 47, G - 25, r, { deep: 4, ice: 0.3, over: 1 });
    // Tyres with chains.
    const tx = d.crates[0][0] - 30;
    ell(g, 'rgba(4,6,12,.5)', tx, G, 20, 2.4);
    for (let k = 0; k < 2; k++) {
      const yy = G - 6 - k * 10;
      const dx = (r() - 0.5) * 3;
      g.fillStyle = vgrad(g, yy - 6, yy + 6, [[0, '#2a2c33'], [0.5, '#16171c'], [1, '#0c0d10']]);
      g.beginPath();
      g.ellipse(tx + dx, yy, 17, 6, 0, 0, TAU);
      g.fill();
      for (let a = 0.2; a < Math.PI - 0.2; a += 0.28) rect(g, '#0a0a0d', tx + dx + Math.cos(a) * 16 - 0.6, yy + Math.sin(a) * 5.2, 1.2, 1.8);
      ell(g, '#26282f', tx + dx, yy - 2, 15, 4);
      ell(g, '#0b0c0f', tx + dx, yy - 2, 7, 2);
      line(g, 'rgba(170,182,206,.25)', 0.6, [[tx + dx - 14, yy - 3], [tx + dx - 4, yy - 5.6]]);
    }
    for (let k = 0; k < 10; k++) ell(g, k % 2 ? '#3a3c44' : '#5a5d68', tx - 14 + k * 3, G - 18 + Math.sin(k * 0.7) * 3 + k * 1.2, 1.6, 1.2);
    snowCap(g, tx - 15, tx + 15, G - 20, r, { deep: 4, ice: 0, over: 0 });
    line(g, '#3a2a1c', 2, [[tx + 20, G - 2], [tx + 26, G - 44]]);
    fill(g, '#4a505c', [[tx + 16, G - 2], [tx + 25, G - 2], [tx + 23, G + 2], [tx + 17, G + 2]]);
    // The night on all of it: the lamp's warmth on the near pieces, dark at their feet.
    bake(g, () => {
      glow(g, WARM, d.lamp - 20, G - 40, 150, 0.35, 90);
      g.fillStyle = vgrad(g, G - 30, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.35)']]);
      g.fillRect(d.wall - 4, G - 30, d.crates[0][0] - d.wall + 8, 30);
    });
  });
// Cards, coins, a bottle on the cable reel they play on; the burning drum.
const reelSprite = (L) =>
  sprite(`depotreel${L.reel}`, [L.reel - 26, G - 38, 52, 42], (g) => {
    const x = L.reel;
    g.fillStyle = vgrad(g, G - 24, G, [[0, '#6a4a2c'], [1, '#3e2a18']]);
    g.fillRect(x - 10, G - 24, 20, 24);
    ell(g, '#5a3e24', x, G - 24, 22, 4.4);
    ell(g, '#8a6640', x, G - 25, 21, 3.8);
    for (const [cx, a] of [[-10, 0.3], [-4, -0.2], [6, 0.5], [12, 0.1]]) {
      g.save();
      g.translate(x + cx, G - 25.5);
      g.rotate(a);
      rect(g, '#f2ece0', -2, -1.2, 4, 2.4);
      g.restore();
    }
    ell(g, '#d8b25a', x - 1, G - 25.6, 1.6, 0.7);
    ell(g, '#d8b25a', x + 2, G - 26, 1.6, 0.7);
    rect(g, '#2e4a2a', x + 14, G - 37, 4, 12);
    rect(g, 'rgba(220,240,220,.4)', x + 14, G - 37, 1, 12);
  });
const barrelSprite = (L) =>
  sprite(`depotbarrel${L.barrel}`, [L.barrel - 12, G - 32, 24, 34], (g) => {
    const x = L.barrel;
    g.fillStyle = hgrad(g, x - 10, x + 10, [[0, '#5a3020'], [0.5, '#3a1e14'], [1, '#22120c']]);
    g.fillRect(x - 10, G - 30, 20, 30);
    for (const yy of [G - 22, G - 10]) rect(g, 'rgba(8,4,2,.5)', x - 10, yy, 20, 1.6);
    for (const [hx, hy] of [[-5, -16], [2, -14], [-1, -6], [5, -5]]) ell(g, '#ff9a3c', x + hx, G + hy, 1.6, 1.4);
    ell(g, '#1a0d08', x, G - 30, 10, 2.4);
  });
// His two men at cards, drawn once (the game's own body for The Boss's men, in the cold; holding their hands).
const manSprite = (k, f) =>
  sprite(`depotman${k}${f}`, [-40, -100, 80, 104], (g) => {
    const P = stand(0);
    P.arms = [[P.arms[0][0], 0.84], [1.25, 0.6]];
    P.pist = [1.3, 0.6, 0];
    P.face = 'calm';
    P.tilt = k ? 0.04 : -0.06;
    g.save();
    g.scale(f, 1);
    mafiaBody(g, { pose: P, t: 900 + k * 1300, id: k ? 3 : 2, cold: true }, 0, 0, false, { color: k ? '#ff9a4d' : '#ffc94d', warm: false }, null, null, null);
    for (let c = 0; c < 4; c++) {
      g.save();
      g.translate(11, -27);
      g.rotate(-0.5 + c * 0.28);
      g.fillStyle = c % 2 ? '#f2ece0' : '#ffffff';
      g.strokeStyle = '#141414';
      g.lineWidth = 0.5;
      g.beginPath();
      g.rect(-1.6, -5.2, 3.2, 4.6);
      g.fill();
      g.stroke();
      g.restore();
    }
    g.restore();
  });

// ---------- The crowd of buildings (Nov 28, later still, Adrian: the warehouse bigger to the left, another building past it, "alot of
// building and kinda crowded") ----------
// The warehouse's west wing: a full-height block set back behind the garage (z WING_Z, past the garage's back wall), three rows of arched
// windows, the corbel table, a tall brick chimney. Then a grey stone tenement further back and higher (z TEN_Z): a grid of windows, some
// lit, a cornice, a fire escape down its right side, a tank on its roof. Behind all of it a skyline of roofs, chimneys and tanks (z
// SKY_Z), hazed at its foot, the roofs coming down and fading out past the warehouse's far end so the town gives way to the forest.
const WING_Z = 70;
const WING_D = 40;
const TEN_Z = 116;
const TEN_D = 44;
const TEN_Y = -46;
const SKY_Z = 420;
const wingOf = (d) => [d.store[0] - 520, d.store[0]];
const tenOf = (d) => [d.store[0] - 1100, d.store[0] - 480];
const wingSprite = (d) => {
  const [x0, x1] = wingOf(d);
  return sprite(`depotwing${x0},${x1}`, [x0 - 6, UPPER_Y - 150, x1 - x0 + 12, G - UPPER_Y + 156], (g) => {
    const r = seeded(6161);
    const Y = UPPER_Y;
    g.fillStyle = vgrad(g, Y, G, BRICK);
    g.fillRect(x0, Y, x1 - x0, G - Y);
    bricks(g, x0, x1, Y + 22, G, r, 0.17);
    // Pilasters every bay, a corbel table under the coping, a string course under each row of windows.
    for (let p = x0; p < x1 - 20; p += 155) {
      g.fillStyle = hgrad(g, p, p + 16, [[0, '#7e5a4c'], [0.25, '#64453a'], [1, '#3a2722']]);
      g.fillRect(p, Y, 16, G - Y);
    }
    rect(g, '#553a31', x0, Y + 6, x1 - x0, 14);
    for (let x = x0 + 4; x < x1; x += 9) {
      rect(g, '#6a4a3e', x, Y + 13, 5, 6);
      rect(g, 'rgba(8,4,4,.55)', x, Y + 19, 5, 1.6);
    }
    for (const [row, top] of [[0, Y + 34], [1, Y + 102], [2, Y + 170]]) {
      for (let p = x0; p < x1 - 20; p += 155) {
        for (const u of [0.32, 0.68]) {
          const x = Math.round(p + 16 + (155 - 16) * u - 12);
          if (x + 24 > x1 - 4) continue;
          archWindow(g, x, top, 24, 30, (row * 7 + x) % 5 === 1, r);
        }
      }
      g.fillStyle = vgrad(g, top + 30, top + 37, [[0, '#8e867a'], [1, '#625c53']]);
      g.fillRect(x0, top + 30, x1 - x0, 6);
    }
    // The chimney: brick, banded, a blackened crown.
    const cx = x0 + 90;
    g.fillStyle = hgrad(g, cx - 14, cx + 14, [[0, '#6e4c40'], [0.35, '#583c33'], [1, '#2e201c']]);
    g.fillRect(cx - 14, Y - 140, 28, 142);
    bricks(g, cx - 14, cx + 14, Y - 136, Y, r, 0.2);
    for (const by of [Y - 140, Y - 100, Y - 60]) rect(g, '#2c2220', cx - 16, by, 32, 6);
    g.fillStyle = vgrad(g, Y - 140, Y - 110, [[0, 'rgba(6,4,4,.7)'], [1, 'rgba(6,4,4,0)']]);
    g.fillRect(cx - 14, Y - 140, 28, 30);
    snowCap(g, cx - 16, cx + 16, Y - 140, r, { deep: 3, ice: 0.2 });
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.12)'], [1, 'rgba(4,6,14,.2)']]);
      g.fillRect(x0, Y - 150, x1 - x0, G - Y + 150);
      g.fillStyle = vgrad(g, Y + 18, Y + 60, [[0, 'rgba(4,4,10,.4)'], [1, 'rgba(4,4,10,0)']]);
      g.fillRect(x0, Y + 18, x1 - x0, 42);
      // A little warmth up from the garage's sign and the yard.
      g.fillStyle = vgrad(g, Y + 140, d.roof, [[0, 'rgba(255,190,120,0)'], [1, 'rgba(255,190,120,.12)']]);
      g.fillRect(x0, Y + 140, x1 - x0, d.roof - Y - 140);
      // Dec 5: the air between it and the garage.
      g.fillStyle = vgrad(g, Y - 150, G, [[0, 'rgba(58,70,102,.12)'], [1, 'rgba(66,80,114,.26)']]);
      g.fillRect(x0, Y - 150, x1 - x0, G - Y + 150);
    });
    g.fillStyle = vgrad(g, Y, Y + 6, [[0, '#7a736c'], [1, '#4e4844']]);
    g.fillRect(x0 - 4, Y, x1 - x0 + 8, 6);
    snowCap(g, x0 - 4, x1 + 4, Y, r, { deep: 6, ice: 0.35 });
  });
};
// Grey stone (the tenement): ashlar courses in patches, a heavy cornice, a grid of sash windows, a fire escape, its roof tank.
const tenSprite = (d) => {
  const [x0, x1] = tenOf(d);
  return sprite(`depotten${x0},${x1}`, [x0 - 8, TEN_Y - 70, x1 - x0 + 16, G - TEN_Y + 76], (g) => {
    const r = seeded(7171);
    const Y = TEN_Y;
    g.fillStyle = vgrad(g, Y, G, [[0, '#5a5c62'], [0.4, '#4a4c53'], [1, '#34363c']]);
    g.fillRect(x0, Y, x1 - x0, G - Y);
    for (let y = Y + 20; y < G; y += 9) {
      for (let x = x0 + (Math.round(y / 9) % 2) * 14; x < x1; x += 28) {
        if (r() < 1 - 0.55 * (0.5 + 0.5 * Math.sin(x * 0.011 + y * 0.017))) continue;
        rect(g, 'rgba(14,16,22,.16)', x, y, 28, 0.8);
        rect(g, 'rgba(14,16,22,.12)', x, y, 0.8, 9);
      }
    }
    // Dec 5 (Adrian: "an even grid of windows"): the front in three bays, the middle one set forward in paler stone with a pediment
    // over its top storey; windows in pairs inside each bay; the first floor taller with arched heads, the top one squat; every window
    // its own: dark with the sky's slant at its own angle, lit behind a blind at its own height, lit between drawn curtains, curtains
    // closed and glowing, a plant on the sill, one boarded. Which are lit is a scatter, never a pattern. Soot streaks down from the sills.
    const bays = [[x0 + 14, x0 + 196], [x0 + 210, x0 + 404], [x0 + 418, x1 - 74]];
    const mid = bays[1];
    g.fillStyle = hgrad(g, mid[0] - 6, mid[1] + 6, [[0, '#6a6c72'], [0.15, '#5c5e65'], [1, '#45474e']]);
    g.fillRect(mid[0] - 6, Y + 10, mid[1] - mid[0] + 12, G - Y - 10);
    rect(g, 'rgba(2,3,6,.4)', mid[1] + 6, Y + 10, 3, G - Y - 10);
    rect(g, 'rgba(200,206,220,.2)', mid[0] - 6, Y + 10, 1.2, G - Y - 10);
    fill(g, '#727470', [[mid[0] - 10, Y + 16], [mid[1] + 10, Y + 16], [(mid[0] + mid[1]) / 2, Y - 8]]);
    fill(g, 'rgba(2,3,6,.35)', [[mid[0] - 10, Y + 16], [mid[1] + 10, Y + 16], [mid[1] + 10, Y + 19], [mid[0] - 10, Y + 19]]);
    const rows = [[Y + 30, 26], [Y + 86, 32], [Y + 150, 32], [Y + 214, 32], [Y + 276, 40], [Y + 350, 32], [Y + 414, 32]];
    for (const [fl, [wy, wh]] of rows.entries()) {
      for (const [b0, b1] of bays) {
        const n = Math.floor((b1 - b0) / 46 / 2) * 2;
        const step = (b1 - b0) / n;
        for (let i = 0; i < n; i++) {
          const x = Math.round(b0 + step * i + (i % 2 ? -4 : 6) + step / 2 - 10);
          const kind = r();
          const lit = kind < 0.3;
          rect(g, '#16171c', x - 2, wy - 2, 24, wh + 4);
          if (fl === 4) {
            g.fillStyle = '#16171c';
            g.beginPath();
            g.arc(x + 10, wy - 2, 12, Math.PI, 0);
            g.fill();
          }
          const glass = (c0, c1) => {
            g.fillStyle = vgrad(g, wy - (fl === 4 ? 10 : 0), wy + wh, [[0, c0], [1, c1]]);
            g.beginPath();
            g.moveTo(x, wy + wh);
            g.lineTo(x, wy);
            if (fl === 4) g.arc(x + 10, wy, 10, Math.PI, 0);
            else g.lineTo(x + 20, wy);
            g.lineTo(x + 20, wy + wh);
            g.closePath();
            g.fill();
          };
          if (lit) {
            glass('#ffd894', '#e29a50');
            const t = r();
            if (t < 0.4) rect(g, 'rgba(150,90,40,.55)', x, wy, 20, 4 + r() * (wh - 8));
            else if (t < 0.75) {
              fill(g, 'rgba(140,60,40,.6)', [[x, wy], [x + 6, wy], [x + 4, wy + wh], [x, wy + wh]]);
              fill(g, 'rgba(140,60,40,.6)', [[x + 20, wy], [x + 14, wy], [x + 16, wy + wh], [x + 20, wy + wh]]);
            } else rect(g, 'rgba(120,70,30,.4)', x + 2, wy + wh * 0.6, 16, 1.4);
          } else if (kind < 0.38) {
            glass('#a06a3a', '#6a4224');
            for (let k = 0; k < 4; k++) rect(g, 'rgba(60,30,14,.4)', x + 2 + k * 5, wy, 1, wh);
          } else if (kind > 0.97) {
            glass('#1a1c22', '#121318');
            for (let k = 0; k < 3; k++) {
              const by = wy + 4 + k * (wh / 3);
              fill(g, '#4a3a2a', [[x - 1, by], [x + 21, by + (k % 2 ? 2 : -2)], [x + 21, by + 5 + (k % 2 ? 2 : -2)], [x - 1, by + 5]]);
            }
          } else {
            glass('#222a3c', '#121722');
            const sx = 2 + r() * 10;
            fill(g, `rgba(150,170,210,${(0.06 + r() * 0.1).toFixed(3)})`, [[x + sx, wy], [x + sx + 5, wy], [x + sx - 6, wy + wh], [x + sx - 11, wy + wh]]);
          }
          rect(g, '#16171c', x, wy + wh * 0.48, 20, 1.6);
          rect(g, '#16171c', x + 9.4, wy, 1.2, wh);
          if (fl !== 4) rect(g, '#7a7a78', x - 4, wy - 6, 28, 4);
          rect(g, '#6a6a68', x - 3, wy + wh + 1, 26, 3);
          if (r() < 0.12) for (let k = 0; k < 3; k++) ell(g, '#1e2a1a', x + 4 + k * 6, wy + wh - 1, 3, 3);
          g.fillStyle = vgrad(g, wy + wh + 4, wy + wh + 30, [[0, 'rgba(10,12,16,.25)'], [1, 'rgba(10,12,16,0)']]);
          g.fillRect(x + 2 + r() * 6, wy + wh + 4, 4 + r() * 8, 26);
          snowCap(g, x - 3, x + 23, wy + wh + 1, r, { deep: 2.5, ice: 0.3, over: 0 });
        }
      }
      // A string course under the windows of every second storey, broken by the forward bay.
      if (fl % 2 === 0) for (const [b0, b1] of bays) rect(g, 'rgba(10,12,16,.25)', b0 - 8, wy + wh + 12, b1 - b0 + 16, 2);
    }
    // The fire escape down its right side: landings, railings, the zigzag stairs, a ladder at the bottom.
    const fx0 = x1 - 66;
    for (let fl = 0; fl < 7; fl++) {
      const ly = Y + 70 + fl * 62;
      rect(g, '#16171b', fx0, ly, 60, 3);
      for (let x = fx0; x <= fx0 + 60; x += 6) rect(g, '#16171b', x, ly - 14, 1, 14);
      rect(g, '#16171b', fx0, ly - 14, 60, 1.4);
      if (fl < 6) line(g, '#16171b', 1.6, fl % 2 ? [[fx0 + 56, ly + 2], [fx0 + 6, ly + 62]] : [[fx0 + 4, ly + 2], [fx0 + 54, ly + 62]]);
      snowCap(g, fx0, fx0 + 60, ly, r, { deep: 2.5, ice: 0.4, over: 0 });
    }
    // The cornice and the roof's tank.
    rect(g, '#6e6e6c', x0 - 6, Y, x1 - x0 + 12, 10);
    for (let x = x0 - 4; x < x1 + 4; x += 10) rect(g, '#4a4a4a', x, Y + 10, 6, 5);
    rect(g, 'rgba(6,8,12,.5)', x0 - 6, Y + 15, x1 - x0 + 12, 3);
    const tx = x0 + 110;
    for (const lx of [-20, 20]) line(g, '#16171b', 2.4, [[tx + lx, Y], [tx + lx * 0.85, Y - 26]]);
    g.fillStyle = hgrad(g, tx - 26, tx + 26, [[0, '#5e4a3a'], [0.4, '#4a3a2e'], [1, '#2a2019']]);
    g.fillRect(tx - 26, Y - 62, 52, 38);
    for (const hy of [Y - 54, Y - 40, Y - 28]) rect(g, '#16171b', tx - 26, hy, 52, 1.4);
    fill(g, '#2a2420', [[tx - 29, Y - 60], [tx + 29, Y - 60], [tx, Y - 76]]);
    fill(g, SNOW[1], [[tx - 29, Y - 60], [tx, Y - 76], [tx + 10, Y - 70], [tx - 4, Y - 62]]);
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(150,170,214,.14)'], [1, 'rgba(4,6,14,.28)']]);
      g.fillRect(x0 - 8, Y - 70, x1 - x0 + 16, G - Y + 70);
      g.fillStyle = vgrad(g, Y, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.35)']]);
      g.fillRect(x0 - 8, Y, x1 - x0 + 16, G - Y);
      // Dec 5 (Adrian: the fog): the night's air between it and the yard, thicker toward its foot, so it sits well back.
      g.fillStyle = vgrad(g, Y - 70, G, [[0, 'rgba(58,70,102,.22)'], [0.7, 'rgba(66,80,114,.36)'], [1, 'rgba(74,88,124,.5)']]);
      g.fillRect(x0 - 8, Y - 70, x1 - x0 + 16, G - Y + 70);
    });
    snowCap(g, x0 - 6, x1 + 6, Y, r, { deep: 6, ice: 0.4 });
  });
};
// The town behind: roofs at every height, flat with parapets or gabled, chimneys and tanks, a few windows lit; hazed toward its foot. Its
// roofs come down past the warehouse's far end and it fades out there, into the forest.
const skySprite = (d) => {
  const x0 = d.x0 - 900;
  // It stops well inside the warehouse's far end: at its depth it slides toward the camera's middle, and past the end its foot would
  // hang in the sky (the lean-to, the wall and the gate hand over). 360 keeps it hidden with the camera as far right as the bridge.
  const x1 = d.store[1] - 360;
  return sprite(`depotskyline${x0},${x1}`, [x0, -260, x1 - x0, G + 270], (g) => {
    const r = seeded(8282);
    for (let x = x0; x < x1; ) {
      const w = 70 + r() * 120;
      const w2 = Math.min(w, x1 - x);
      const top = 110 + r() * 150;
      const c = r() < 0.5 ? '#232a3c' : '#1f2637';
      g.fillStyle = c;
      if (r() < 0.3 && w2 === w) fill(g, c, [[x, top + 26], [x + w / 2, top - 6], [x + w, top + 26], [x + w, G], [x, G]]);
      else {
        g.fillRect(x, top, w2, G - top);
        rect(g, '#2a3246', x - 2, top, w2 + 2, 4);
      }
      rect(g, 'rgba(170,190,230,.08)', x, top, 3, G - top);
      if (r() < 0.5) {
        const cx = x + 10 + r() * (w2 - 20);
        g.fillStyle = c;
        g.fillRect(cx, top - 26 - r() * 30, 9, 40);
      }
      if (r() < 0.25) {
        const tx = x + 20 + r() * (w2 - 40);
        g.fillStyle = c;
        g.fillRect(tx - 12, top - 30, 24, 20);
        fill(g, c, [[tx - 14, top - 30], [tx + 14, top - 30], [tx, top - 42]]);
        g.fillRect(tx - 10, top - 10, 2, 10);
        g.fillRect(tx + 8, top - 10, 2, 10);
      }
      snowCap(g, x, x + w2, top, r, { deep: 3, ice: 0 });
      for (let y = top + 16; y < G - 60; y += 22) {
        for (let wx = x + 8; wx < x + w2 - 10; wx += 16) {
          if (r() < 0.9) continue;
          rect(g, r() < 0.7 ? 'rgba(255,196,120,.7)' : 'rgba(255,214,160,.45)', wx, y, 6, 8);
        }
      }
      if (w2 < w) break;
      x += w + (r() < 0.2 ? 10 + r() * 20 : -4);
    }
    // Haze: the town's foot in the night's mist, and the whole of it softened a touch.
    g.fillStyle = vgrad(g, -100, G, [[0, 'rgba(60,72,104,.18)'], [0.6, 'rgba(70,84,118,.45)'], [1, 'rgba(84,98,134,.7)']]);
    g.globalCompositeOperation = 'source-atop';
    g.fillRect(x0, -260, x1 - x0, G + 270);
    g.globalCompositeOperation = 'source-over';
  });
};
// Past the warehouse's far end (Nov 28, later still, Adrian: "it should transition well on the next area"): a timber lean-to against the
// end wall, its roof running down to the right, a lit window and a door; then the depot's boundary wall along the back of the walk to a
// brick gate pier with a lantern on it and the iron gate swung open; past it a broken fence and the snow, where the forest starts.
const LEAN_Z = STORE_Z;
const leanOf = (d) => [d.store[1], d.store[1] + 170];
const LEAN_HI = 246;
const LEAN_LO = 300;
const leanSprite = (d) => {
  const [x0, x1] = leanOf(d);
  return sprite(`depotlean${x0}`, [x0 - 4, LEAN_HI - 10, x1 - x0 + 10, G - LEAN_HI + 14], (g) => {
    const r = seeded(4545);
    const roofAt = (x) => mix(LEAN_HI, LEAN_LO, (x - x0) / (x1 - x0));
    g.save();
    fill(g, '#000', [[x0, LEAN_HI], [x1, LEAN_LO], [x1, G], [x0, G]]);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = vgrad(g, LEAN_HI, G, [[0, '#4a3a2c'], [1, '#2e241c']]);
    g.fillRect(x0, LEAN_HI, x1 - x0, G - LEAN_HI);
    g.globalCompositeOperation = 'source-atop';
    for (let x = x0 + 2; x < x1; x += 10) {
      rect(g, r() < 0.5 ? 'rgba(120,90,60,.12)' : 'rgba(10,6,4,.12)', x, LEAN_HI, 10, G - LEAN_HI);
      rect(g, 'rgba(10,6,4,.45)', x + 9, LEAN_HI, 1, G - LEAN_HI);
    }
    // A window lit, a plank door, a stove pipe through the wall.
    const wx = x0 + 34;
    rect(g, '#1a1410', wx - 3, 318, 34, 28);
    g.fillStyle = vgrad(g, 321, 343, [[0, '#ffd690'], [1, '#e39a4c']]);
    g.fillRect(wx, 321, 28, 22);
    rect(g, '#1a1410', wx + 13, 321, 2, 22);
    rect(g, '#1a1410', wx, 331, 28, 1.6);
    const dx = x0 + 100;
    rect(g, '#1a1410', dx - 2, 334, 40, G - 334);
    g.fillStyle = vgrad(g, 336, G, [[0, '#3a2c20'], [1, '#261c14']]);
    g.fillRect(dx, 336, 36, G - 336);
    line(g, '#1a1410', 2, [[dx + 2, 340], [dx + 34, 412]]);
    bake(g, () => {
      g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(4,6,14,.35)'], [1, 'rgba(150,170,214,.05)']]);
      g.fillRect(x0, LEAN_HI, x1 - x0, G - LEAN_HI);
      glow(g, WARM, wx + 14, 360, 50, 0.35, 50);
      g.fillStyle = vgrad(g, G - 40, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.4)']]);
      g.fillRect(x0, G - 40, x1 - x0, 40);
    });
    g.restore();
    // The roof's edge, its snow running down the slope, icicles.
    line(g, '#1c1612', 4, [[x0, LEAN_HI + 1], [x1 + 4, LEAN_LO + 1]]);
    const pts = [];
    for (let x = x0; x <= x1 + 4; x += 3) pts.push([x, roofAt(Math.min(x, x1)) - 3 - 2 * Math.sin(x * 0.08)]);
    fill(g, SNOW[1], [...pts, ...pts.slice().reverse().map(([x, y]) => [x, y + 5])]);
    line(g, SNOW[0], 1.1, pts);
    for (let x = x0 + 14 + r() * 20; x < x1; x += 30 + r() * 40) fill(g, 'rgba(214,228,246,.9)', [[x - 1.2, roofAt(x) + 2], [x + 1.2, roofAt(x) + 2], [x, roofAt(x) + 4 + r() * 10]]);
    drift(g, x0 - 4, x1 + 6, G, 12, r);
  });
};
function drawLean(g, d, vx) {
  const [x0, x1] = leanOf(d);
  // Its roof from above, back to the warehouse's depth, snow on it.
  const q = [pr(vx, x0, LEAN_HI, LEAN_Z), pr(vx, x1, LEAN_LO, LEAN_Z), pr(vx, x1, LEAN_LO, LEAN_Z + STORE_D), pr(vx, x0, LEAN_HI, LEAN_Z + STORE_D)];
  // Dec 5 (rating): its back runs behind the warehouse's face, so with the camera to its left nothing of it shows left of that face (it
  // stuck out over the brick as a point).
  g.save();
  if (vx < x0) {
    const ex = pr(vx, x0, 0, STORE_Z)[0];
    g.beginPath();
    g.rect(ex, -2000, 4000, 4000);
    g.clip();
  }
  g.fillStyle = vgrad(g, Math.min(q[3][1], q[2][1]), Math.max(q[0][1], q[1][1]), [[0, '#8e9fc0'], [0.6, '#b4c3dc'], [1, '#d2dcee']]);
  g.beginPath();
  for (const [px, py] of q) g.lineTo(px, py);
  g.closePath();
  g.fill();
  line(g, SNOW[0], 1, [q[0], q[1]]);
  g.restore();
  endTex(g, vx, x1, LEAN_LO, G, LEAN_Z, LEAN_Z + STORE_D, 1, crateEnd(STORE_D, G - LEAN_LO, 0), '#2e241c');
  onPlane(g, vx, LEAN_Z, () => stamp(g, leanSprite(d)));
}
// The boundary wall, the gate pier and its lantern, the open gate, the broken fence (at the back of the walk).
const GATE_Z = DZ - 3;
const gateOf = (d) => d.store[1] + 260;
const wallSprite = (d) => {
  const [, l1] = leanOf(d);
  const gx = gateOf(d);
  return sprite(`depotbwall${gx}`, [l1 - 4, 300, gx - l1 + 150, 124], (g) => {
    const r = seeded(3939);
    const top = 354;
    g.fillStyle = vgrad(g, top, G, BRICK);
    g.fillRect(l1, top, gx - l1, G - top);
    bricks(g, l1, gx, top + 6, G, r, 0.2);
    rect(g, '#7a736c', l1 - 2, top - 4, gx - l1 + 2, 6);
    snowCap(g, l1 - 2, gx, top - 4, r, { deep: 4, ice: 0.4, over: 0 });
    // The pier: brick, a stone cap, a gold crown plaque, the lantern on top.
    g.fillStyle = hgrad(g, gx, gx + 26, [[0, '#7e5a4c'], [0.3, '#64453a'], [1, '#3a2722']]);
    g.fillRect(gx, 322, 26, G - 322);
    bricks(g, gx, gx + 26, 330, G, r, 0.22);
    rect(g, '#8a8276', gx - 3, 316, 32, 7);
    rect(g, '#6a645c', gx - 1, 312, 28, 5);
    snowCap(g, gx - 3, gx + 29, 313, r, { deep: 4, ice: 0.3, over: 0 });
    rrect(g, '#1a1714', gx + 6, 352, 14, 14, 2);
    fill(g, '#c9a24a', [[gx + 8, 362], [gx + 18, 362], [gx + 19, 356], [gx + 16, 359], [gx + 13, 354], [gx + 10, 359], [gx + 7, 356]]);
    rect(g, '#1a1c22', gx + 9, 300, 8, 3);
    fill(g, '#1a1c22', [[gx + 7, 300], [gx + 19, 300], [gx + 17, 296], [gx + 9, 296]]);
    fill(g, '#ffe2a8', [[gx + 9, 303], [gx + 17, 303], [gx + 16, 311], [gx + 10, 311]]);
    rect(g, '#1a1c22', gx + 12.4, 303, 1.2, 8);
    bake(g, () => {
      glow(g, WARM, gx + 13, 320, 60, 0.45, 50);
      g.fillStyle = vgrad(g, G - 30, G, [[0, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.4)']]);
      g.fillRect(l1, G - 30, gx - l1 + 30, 30);
    });
    // The broken fence past it: three posts leaning, a rail hanging, snow along the foot.
    for (const [px, a] of [[gx + 58, 0.06], [gx + 92, -0.14], [gx + 124, 0.24]]) line(g, '#2e241c', 4, [[px, G], [px + Math.sin(a) * 48, G - 48]]);
    line(g, '#3a2c20', 3, [[gx + 60, G - 36], [gx + 94, G - 40]]);
    line(g, '#3a2c20', 3, [[gx + 95, G - 26], [gx + 118, G - 8]]);
    drift(g, l1 - 4, gx + 34, G, 9, r);
    drift(g, gx + 40, gx + 140, G, 12, r);
  });
};
function drawGate(g, d, vx, now) {
  const gx = gateOf(d) + 26;
  onPlane(g, vx, GATE_Z, () => stamp(g, wallSprite(d)));
  // The gate leaf, swung open back into the yard behind the wall: iron bars in perspective, a lit rail.
  const z0 = GATE_Z;
  const z1 = GATE_Z + 54;
  const ex = gx + 22;
  const P = (u, y) => pr(vx, mix(gx, ex, u), y, mix(z0, z1, u));
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const [ax, ay] = P(u, 330);
    const [bx, by] = P(u, 416);
    line(g, '#17181d', k % 8 ? 1.4 : 2.4, [[ax, ay], [bx, by]]);
  }
  for (const y of [334, 372, 410]) line(g, '#17181d', 2, [P(0, y), P(1, y)]);
  line(g, 'rgba(150,166,204,.35)', 0.8, [P(0, 333), P(1, 333)]);
  void now;
}

// ---------- Drawing ----------
// Juno's searchlight from the bridge, sweeping the sky behind everything (my extra, Nov 28, later): the danger ahead before you see it.
const beamSprite = () =>
  sprite('depotbeam', [0, -90, 1500, 180], (g) => {
    const f = g.createLinearGradient(0, 0, 1500, 0);
    f.addColorStop(0, 'rgba(230,238,255,.9)');
    f.addColorStop(0.4, 'rgba(230,238,255,.35)');
    f.addColorStop(1, 'rgba(230,238,255,0)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, -5);
    g.lineTo(1500, -90);
    g.lineTo(1500, 90);
    g.lineTo(0, 5);
    g.closePath();
    g.fill();
  });
function drawBeam(g, d, vx, now) {
  onPlane(g, vx, 600, () => {
    const a = -Math.PI / 2 - 0.5 + 0.42 * Math.sin(now / 4300);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.07;
    g.translate(d.hut.x + d.hut.w + 700, 360);
    g.rotate(a);
    stamp(g, beamSprite());
    g.restore();
  });
}
// The Boss's flag over the warehouse: black, a gold crown, snapping in the wind.
function drawFlag(g, L, vx, now) {
  onPlane(g, vx, UPPER_Z + 10, () => {
    const x = L.flag;
    const y0 = UPPER_Y - 64;
    line(g, '#1a1b20', 2, [[x, UPPER_Y], [x, y0 - 4]]);
    ell(g, '#c9a24a', x, y0 - 5, 2, 2);
    const pts = [];
    const W = 46;
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push([x + u * W, y0 + Math.sin(now / 260 - u * 5) * 3.2 * u + u * 2]);
    }
    const low = pts.map(([px, py], i) => [px, py + 26 - (i / 8) * 3]);
    fill(g, '#121216', [...pts, ...low.reverse()]);
    const cx = x + 22;
    const cy = y0 + 13 + Math.sin(now / 260 - 2.4) * 1.6;
    fill(g, '#c9a24a', [[cx - 7, cy + 4], [cx + 7, cy + 4], [cx + 8, cy - 4], [cx + 3, cy], [cx, cy - 6], [cx - 3, cy], [cx - 8, cy - 4]]);
  });
}
// Dec 5 (Adrian: "not satisfied on the fog"): mist lying along the warehouse's foot behind the yard's clutter, long soft banks, each on
// its own slow drift with the wind, fading out at the ends of its run (no tiled strip, so no seam). Behind the play line, never over you.
function drawMist(g, d, vx, now) {
  const x0 = d.wall - 80;
  const x1 = d.store[1] + 340;
  const W = x1 - x0;
  onPlane(g, vx, STORE_Z - 4, () => {
    for (let i = 0; i < 12; i++) {
      const sp = 0.005 + ((i * 0.37) % 1) * 0.008;
      const u = ((((i * 0.618) % 1) + (now * sp) / W) % 1 + 1) % 1;
      const edge = Math.min(1, u * 6, (1 - u) * 6);
      const y = G - 14 - ((i * 0.41) % 1) * 40 + Math.sin(now / 3100 + i) * 3;
      glow(g, '150,166,204', x0 + u * W, y, 130 + ((i * 0.53) % 1) * 150, 0.11 * edge, 14 + ((i * 0.29) % 1) * 18);
    }
  });
}
// Before the floors: the searchlight, the warehouse (its upper tier, the water tower, its roofs, its face and ends), then the garage: its
// inside, its roof and storey and sign, its far side.
export function drawDepotBack(g, road, l, right, vx, now) {
  const d = dep(road);
  if (!d || l > d.store[1] + 700 || right < d.x0 - 300) return;
  const L = lay(d);
  drawBeam(g, d, vx, now);
  // The town behind, the tenement, the warehouse's west wing over the garage.
  onPlane(g, vx, SKY_Z, () => stamp(g, skySprite(d)));
  const [t0, t1] = tenOf(d);
  band(g, vx, roofSprite('t', t0 - 6, t1 + 6, 16, 55), TEN_Y, TEN_Z, TEN_Z + TEN_D, 10);
  onPlane(g, vx, TEN_Z, () => stamp(g, tenSprite(d)));
  const [w0, w1] = wingOf(d);
  band(g, vx, roofSprite('w', w0 - 4, w1 + 4, 14, 56), UPPER_Y, WING_Z, WING_Z + WING_D, 10);
  onPlane(g, vx, WING_Z, () => stamp(g, wingSprite(d)));
  // The warehouse: its upper tier's roof, face and ends, the water tower, the lower roof, the face, its ends.
  band(g, vx, roofSprite('u', L.upper[0] - 4, L.upper[1] + 4, 14, 53), UPPER_Y, UPPER_Z, UPPER_Z + 30, 10);
  for (const [x, dir] of [[L.upper[0], -1], [L.upper[1], 1]]) endTex(g, vx, x, UPPER_Y, STORE_Y, UPPER_Z, UPPER_Z + 30, dir, brickEnd(30, STORE_Y - UPPER_Y, dir < 0), dir < 0 ? '#4c342c' : '#2e201b');
  drawFlag(g, L, vx, now);
  onPlane(g, vx, UPPER_Z, () => stamp(g, upperSprite(L)));
  band(g, vx, roofSprite('s', d.store[0] - 4, d.store[1] + 4, 16, 54), STORE_Y, STORE_Z, STORE_Z + STORE_D, 12);
  onPlane(g, vx, STORE_Z + 26, () => stamp(g, tankSprite(L)));
  drawCrows(g, d, L, vx, now);
  for (const [x, dir] of [[d.store[0], -1], [d.store[1], 1]]) endTex(g, vx, x, STORE_Y, G, STORE_Z, STORE_Z + STORE_D, dir, brickEnd(STORE_D, G - STORE_Y, dir < 0), dir < 0 ? '#4c342c' : '#2e201b');
  onPlane(g, vx, STORE_Z, () => {
    stamp(g, storeSprite(d, L));
    // The hoist's hook and chain over the loading door, swaying.
    const hx = L.door + 30;
    const hy = STORE_Y + 4;
    const a = 0.06 * Math.sin(now / 1300) + 0.02 * Math.sin(now / 470);
    const len = 46;
    const ex = hx + Math.sin(a) * len;
    const ey = hy + Math.cos(a) * len;
    for (let k = 0; k < 9; k++) {
      const u = k / 9;
      ell(g, k % 2 ? '#1c1d22' : '#33353c', mix(hx, ex, u), mix(hy, ey, u), 1.3, 2.4, -a);
    }
    g.strokeStyle = '#1c1d22';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(ex, ey + 4, 4, -0.4, Math.PI + 0.6);
    g.stroke();
  });
  drawMist(g, d, vx, now);
  drawLean(g, d, vx);
  // Inside the garage, back to front: the back wall, the floor, the truck.
  onPlane(g, vx, BACK_Z, () => stamp(g, insideSprite(d, L)));
  band(g, vx, insideFloor(d, L), G, DZ, BACK_Z, 12);
  onPlane(g, vx, TRUCK_Z, () => stamp(g, truckSprite(L)));
  // The partition the cut starts at (its face toward you inside, lit warm), and the garage's outer right side in its cladding.
  endTex(g, vx, d.cut + 14, d.roof + 12, G, -DZ, BACK_Z, 1, cladEnd(BACK_Z + DZ, G - d.roof - 12, 0), '#5f574c');
  endTex(g, vx, d.wall, d.roof, G, -DZ, BACK_Z, 1, cladEnd(BACK_Z + DZ, G - d.roof, 1), '#1e2229');
  // The bulb on its cord, swinging a little.
  const sw = 0.05 * Math.sin(now / 1700);
  onPlane(g, vx, 10, () => {
    const [bx, by] = L.bulb;
    const top = d.roof + 14;
    const ex = bx + Math.sin(sw) * (by - top);
    line(g, '#141518', 0.9, [[bx, top], [ex, by - 6]]);
    fill(g, '#2a2c32', [[ex - 7, by], [ex + 7, by], [ex + 3, by - 6], [ex - 3, by - 6]]);
    ell(g, '#ffe6b0', ex, by + 1.5, 2.6, 2);
  });
  // The roof: its top, the office over its left half with its own top, the sign, the slab's cut front.
  band(g, vx, roofSprite('g', d.x0 - 4, d.wall + 6, 20, 51), d.roof, -DZ, BACK_Z, 16);
  band(g, vx, roofSprite('o', L.office[0] - 4, L.office[1] + 4, 10, 52), L.officeY, OFFICE_Z, BACK_Z, 10);
  endTex(g, vx, L.office[1], L.officeY, d.roof, OFFICE_Z, BACK_Z, 1, cladEnd(BACK_Z - OFFICE_Z, d.roof - L.officeY, 1), '#1e2229');
  // Dec 5 (Adrian): the man pacing behind the blind is gone.
  onPlane(g, vx, OFFICE_Z, () => stamp(g, officeSprite(d, L)));
  onPlane(g, vx, SIGN_Z, () => stamp(g, signSprite(L)));
  onPlane(g, vx, -DZ, () => stamp(g, roofEdgeSprite(d)));
}
// After the road's floors: the yard's top and front, the garage's walled bay and its cut piers, the men and their fire, the clutter and
// the lamp post, then the hut and the crates (nearest the middle of the screen last).
export function drawDepot(g, road, l, right, vx, now) {
  const d = dep(road);
  if (!d || l > d.store[1] + 700 || right < d.x0 - 300) return;
  const L = lay(d);
  const yard = road.platforms.find((p) => p.depot === 'yard');
  if (yard) {
    drawTop(g, vx, topSprite(d, yard), G, 48);
    onPlane(g, vx, -DZ, () => stamp(g, frontSprite(d, yard)));
  }
  onPlane(g, vx, -DZ, () => {
    stamp(g, frontWallSprite(d));
    stamp(g, pierSprite(d, d.cut, d.cut + 14, 'l'));
    stamp(g, pierSprite(d, d.wall - 30, d.wall, 'r'));
  });
  onPlane(g, vx, 12, () => stamp(g, barrelSprite(L)));
  onPlane(g, vx, MEN_Z + 2, () => stamp(g, reelSprite(L)));
  // The card players breathing, each on his own clock.
  onPlane(g, vx, MEN_Z, () =>
    d.men.forEach(([x, f], k) => {
      const c = manSprite(k, f);
      const b = 1 + 0.012 * Math.sin(now / (900 + k * 170) + k * 2);
      g.drawImage(c, x + c.box[0], G + c.box[1] * b, c.box[2], c.box[3] * b);
    }),
  );
  onPlane(g, vx, CLUT_Z, () => stamp(g, clutterSprite(d, L)));
  onPlane(g, vx, LAMP_Z, () => stamp(g, lampSprite(d)));
  // Blocks: the hut, then the big crate, then the small one (each hides the one behind it).
  const h = d.hut;
  endTex(g, vx, h.x, h.top, G, -DZ, DZ, -1, hutEnd(2 * DZ, G - h.top, 1), '#8e8574');
  endTex(g, vx, h.x + h.w, h.top, G, -DZ, DZ, 1, hutEnd(2 * DZ, G - h.top, 0), '#554f43');
  drawTop(g, vx, hutTop(h), h.top, 24);
  onPlane(g, vx, DZ - 4, () => stamp(g, hutRoofSprite(h)));
  onPlane(g, vx, -DZ, () => stamp(g, hutFront(h, L)));
  stamp(g, feedSprite(h));
  drawGate(g, d, vx, now);
  for (const [x, w, ht] of d.crates.slice().reverse()) {
    endTex(g, vx, x, G - ht, G, -DZ, DZ, -1, crateEnd(2 * DZ, ht, 1), '#6a5034');
    // An end butted against the next block (the big crate, the hut) is hidden by it.
    if (x + w !== h.x && !d.crates.some(([x2]) => x2 === x + w)) endTex(g, vx, x + w, G - ht, G, -DZ, DZ, 1, crateEnd(2 * DZ, ht, 0), '#3e2e1e');
    drawTop(g, vx, crateTop(x, w), G - ht, 16);
    onPlane(g, vx, -DZ, () => stamp(g, crateFront(x, w, ht)));
  }
}

// ---------- Live ----------
// The cat on the big crate (Nov 28, my extra, his pick): it sits, its tail twitching, until you come close (client.js `depotBeat`), then
// leaps onto the hut's roof, knocking snow off the crate's edge, runs along it and drops off the far end.
let catAt = null;
export const startleCat = (t) => {
  catAt = t;
  if (t != null) play('rustle');
};
const CAT_LEAP = 0.42;
function cat(g, x, y, f, pose, now) {
  // pose 0 sitting, 1 stretched out in a leap or a run.
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const c = '#0d0e12';
  const rim = 'rgba(150,166,200,.6)';
  if (pose === 0) {
    ell(g, c, 0, -5, 5, 5.5);
    ell(g, c, 2.6, -12, 3.4, 3.2);
    fill(g, c, [[0.6, -14], [1.6, -18], [2.8, -14.6]]);
    fill(g, c, [[3.4, -14.6], [4.8, -18], [5.4, -13.6]]);
    ell(g, '#c8d26a', 4, -12.4, 0.7, 0.5);
    g.strokeStyle = c;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-4, -2);
    g.quadraticCurveTo(-10, -2 + Math.sin(now / 300) * 2, -8, -9 + Math.sin(now / 420) * 2);
    g.stroke();
    line(g, rim, 0.7, [[-4.2, -8], [-2, -10.4], [0.6, -14]]);
  } else {
    const s = Math.sin(now / 50) * 1.4;
    ell(g, c, 0, -6, 8, 3.2);
    ell(g, c, 8.4, -8, 3, 2.8);
    fill(g, c, [[7.6, -10], [8.4, -13], [9.6, -10.2]]);
    for (const [lx, a] of [[5, s], [-5, -s]]) line(g, c, 1.4, [[lx, -4], [lx + 3 + a, 0]]);
    line(g, c, 1.4, [[-7, -6], [-13, -9 + s]]);
    line(g, rim, 0.6, [[-6, -9], [6, -9]]);
  }
  g.restore();
}
function drawCat(g, vx, d, now) {
  const [bx, , bh] = d.crates[1];
  const sx = d.cat;
  const sy = G - bh;
  const h = d.hut;
  const t = catAt === null ? -1 : (now - catAt) / 1000;
  if (t > 2.4) return;
  onPlane(g, vx, 2, () => {
    if (t < 0) return cat(g, sx, sy, 1, 0, now);
    for (let k = 0; k < 8; k++) {
      const u = t * 1.6 - k * 0.04;
      if (u < 0 || u > 1) continue;
      const fx = bx + 10 + k * 7;
      g.globalAlpha = 1 - u;
      ell(g, '#e6eef9', fx + u * 4, sy + 2 + u * u * bh, 1.6, 1.4);
    }
    g.globalAlpha = 1;
    if (t < CAT_LEAP) {
      const u = t / CAT_LEAP;
      const x = mix(sx, h.x + 30, u);
      const y = mix(sy, h.top, u) - Math.sin(Math.PI * u) * 34;
      return cat(g, x, y, 1, 1, now);
    }
    const x = h.x + 30 + (t - CAT_LEAP) * 280;
    if (x < h.x + h.w) return cat(g, x, h.top, 1, 1, now);
    const u = (x - h.x - h.w) / 80;
    g.globalAlpha = clamp(1 - u, 0, 1);
    cat(g, x, h.top + u * u * 120, 1, 1, now);
    g.globalAlpha = 1;
  });
}
// Crows on the warehouse's parapet (my extra, Nov 28, later): they shuffle and peck, and when you come within reach they lift off one by
// one and flap away over the roof; once you're long gone they're back.
const crowGone = [];
function crow(g, x, y, f, flap, now, k) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const c = '#0b0c10';
  if (flap < 0) {
    const peck = Math.max(0, Math.sin(now / 700 + k * 2.1)) ** 8 * 2.4;
    ell(g, c, 0, -4, 4.6, 3.2, -0.2);
    ell(g, c, 4, -7 + peck, 2.2, 2);
    fill(g, c, [[5.6, -7.4 + peck], [8.6, -6.6 + peck], [5.8, -6 + peck]]);
    fill(g, c, [[-3, -4], [-8, -2], [-3, -2.4]]);
    line(g, c, 0.7, [[0, -1], [-0.6, 1]]);
    line(g, c, 0.7, [[1.4, -1], [1.6, 1]]);
    line(g, 'rgba(140,156,196,.5)', 0.6, [[-2, -6.6], [2, -7]]);
  } else {
    const w = Math.sin(flap) * 6;
    ell(g, c, 0, 0, 4.4, 2, 0);
    ell(g, c, 4.4, -0.6, 1.8, 1.6);
    fill(g, c, [[-1, -0.5], [-4, -w - 2], [3, -0.5]]);
    fill(g, c, [[-1, 0.5], [-5, -w * 0.4 + 2], [2, 0.5]]);
    fill(g, c, [[-4, 0], [-8, -1], [-8, 1.4]]);
  }
  g.restore();
}
function drawCrows(g, d, L, vx, now) {
  onPlane(g, vx, STORE_Z + 4, () => {
    L.crows.forEach((x, k) => {
      const near = youX > x - 170 && youX < x + 260;
      if (crowGone[k] == null && near) {
        crowGone[k] = now + k * 180;
        if (k === 0) play('rustle');
      }
      if (crowGone[k] != null && !near && now - crowGone[k] > 9000) crowGone[k] = null;
      const t = crowGone[k] == null ? -1 : (now - crowGone[k]) / 1000;
      if (t < 0) return crow(g, x, STORE_Y - 2, k % 2 ? -1 : 1, -1, now, k);
      if (t > 3.2) return;
      const fx = x + t * 120 + t * t * 30;
      const fy = STORE_Y - 2 - t * 70 - Math.sin(t * 3) * 6;
      crow(g, fx, fy, 1, now / 55 + k, now, k);
    });
  });
}
// Steam off the cover's holes, rising and leaning with the wind; the drum's flames and sparks; smoke from the office's pipe, the hut's
// stovepipe and the water tower's vent; gusts lifting the powder off the roofs; drips off the garage's eaves.
function puffs(g, x, y, now, n, period, rise, lean, size, a, seed = 0) {
  for (let i = 0; i < n; i++) {
    const u = ((now / period + i / n + seed) % 1 + 1) % 1;
    glow(g, '226,232,244', x + u * lean + Math.sin(u * 6 + i) * 3, y - u * rise, size * (0.4 + u), a * (1 - u) * Math.min(1, u * 5));
  }
}
// A gust every few seconds: a veil of powder off a roof's edge from x0 to x1 at y, blown right and down, then gone.
function gust(g, x0, x1, y, now, period, seed) {
  const t = ((now + seed) % period) / 1000;
  if (t > 3) return;
  const k = Math.sin((Math.PI * t) / 3);
  for (let i = 0; i < 26; i++) {
    const u = (i * 0.618 + seed * 0.001) % 1;
    const age = t - u * 0.9;
    if (age < 0) continue;
    const px = mix(x0, x1, u) + age * 90 + Math.sin(age * 4 + i) * 6;
    const py = y - 2 + age * age * 14 + Math.sin(i) * 3;
    ell(g, `rgba(236,242,252,${(0.5 * k * Math.max(0, 1 - age / 2.4)).toFixed(2)})`, px, py, 0.6 + (i % 3) * 0.3, 0.6 + (i % 3) * 0.3);
  }
  glow(g, '230,238,250', mix(x0, x1, 0.5) + t * 60, y + t * 8, (x1 - x0) * 0.4, 0.1 * k, 12 + t * 6);
}
const joinDrift = (h) =>
  sprite(`depotjoin${h.x},${h.w}`, [h.x + h.w - 34, G - 14, 90, 22], (g) => drift(g, h.x + h.w - 30, h.x + h.w + 50, G + 4, 11, seeded(5)));
export function drawDepotLive(g, road, l, right, vx, now) {
  const d = dep(road);
  if (!d || l > d.store[1] + 700 || right < d.x0 - 300) return;
  const L = lay(d);
  const h = d.hut;
  onPlane(g, vx, 0, () => puffs(g, d.man, G - 2, now, 6, 3400, 60, 26, 9, 0.22));
  onPlane(g, vx, 12, () => {
    const x = L.barrel;
    const y = G - 30;
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      const s1 = Math.sin(now / (80 + i * 9) + i * 1.7);
      const hh = 18 * (0.6 + 0.3 * s1) * (1 - Math.abs(u - 0.5) * 1.3);
      const fx = x - 8 + u * 16;
      for (const [w, c, k] of [[3.4, '#c2410f', 1], [2.4, '#ff8a2a', 0.72], [1.3, '#ffd35c', 0.42]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(fx - w, y);
        g.quadraticCurveTo(fx - w, y - hh * k * 0.6, fx, y - hh * k);
        g.quadraticCurveTo(fx + w, y - hh * k * 0.6, fx + w, y);
        g.closePath();
        g.fill();
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = (now / 1500 + i / 6) % 1;
      g.fillStyle = `rgba(255,${Math.round(200 - a * 90)},80,${(1 - a).toFixed(2)})`;
      g.fillRect(x - 8 + ((i * 0.37) % 1) * 16 + Math.sin(a * 9 + i) * 4, y - 10 - a * 60, 1.2, 1.2);
    }
    puffs(g, x, y - 20, now, 4, 2600, 50, -10, 8, 0.16, 0.3);
  });
  onPlane(g, vx, OFFICE_Z, () => puffs(g, L.office[0] + 174, L.officeY - 36, now, 5, 4200, 70, 34, 10, 0.2));
  onPlane(g, vx, DZ - 4, () => puffs(g, h.x + h.w - 36, h.top - 36, now, 5, 3800, 60, 30, 8, 0.24, 0.5));
  onPlane(g, vx, STORE_Z + 26, () => puffs(g, L.tank, STORE_Y - 150, now, 4, 5200, 40, 30, 9, 0.12, 0.7));
  onPlane(g, vx, WING_Z, () => puffs(g, wingOf(d)[0] + 90, UPPER_Y - 146, now, 7, 4800, 110, 60, 14, 0.18, 0.4));
  // Gusts off the warehouse's parapet, the garage's roof and the hut's.
  onPlane(g, vx, STORE_Z, () => gust(g, d.store[0] + 100, d.store[1] - 200, STORE_Y, now, 9100, 0));
  onPlane(g, vx, -DZ, () => gust(g, d.x0 + 200, d.wall, d.roof, now, 11300, 4100));
  onPlane(g, vx, -DZ, () => gust(g, h.x + 10, h.x + h.w, h.top, now, 7900, 2300));
  // Drips off the garage's eaves.
  onPlane(g, vx, -DZ, () => {
    for (let i = 0; i < 4; i++) {
      const x = d.cut + 70 + i * 131;
      const u = ((now / (1900 + i * 230) + i * 0.31) % 1);
      const y = d.roof + 18 + (u < 0.7 ? 0 : (u - 0.7) * (u - 0.7) * 2400);
      if (y > G - 4) continue;
      ell(g, 'rgba(214,228,246,.85)', x, y, 0.9, u < 0.7 ? 0.9 + u : 1.6);
    }
  });
  drawCat(g, vx, d, now);
  onPlane(g, vx, -DZ, () => stamp(g, joinDrift(h)));
}

// ---------- Light ----------
// Into snow.js's light map (world space, multiplied over everything and everyone): only what lies near the play line, where the map
// stays true as the camera moves (the back walls carry their own light, baked). The yard a touch darker than the open snow so its lights
// read; the garage's bay dim and cool; the cover's stretch darkest (the dead lamp); occlusion at every block's foot; then, added, the lamp's
// pool on the apron (short of the cover), the bulb, the drum and the bay's warmth spilling out over the yard, the hut's door lamp and
// windows.
export function depotShade(g, road) {
  const d = dep(road);
  if (!d) return;
  const h = d.hut;
  const x0 = d.x0 - 160;
  const x1 = d.store[1] + 460;
  g.fillStyle = hgrad(g, x0, x1, [[0, 'rgba(178,186,220,0)'], [0.08, 'rgba(178,186,220,1)'], [0.92, 'rgba(178,186,220,1)'], [1, 'rgba(178,186,220,0)']]);
  g.fillRect(x0, -200, x1 - x0, G + 400);
  g.fillStyle = hgrad(g, d.cut - 30, d.wall + 20, [[0, 'rgba(120,128,168,0)'], [0.15, 'rgba(120,128,168,1)'], [0.85, 'rgba(120,128,168,1)'], [1, 'rgba(120,128,168,0)']]);
  g.fillRect(d.cut - 30, d.roof + 10, d.wall - d.cut + 50, G - d.roof);
  glow(g, '90,98,144', d.man + 10, G - 40, 160, 0.85, 90);
  glow(g, '110,118,164', h.x + h.w / 2, G - 10, 220, 0.5, 30);
  for (const [x, w] of d.crates) glow(g, '110,118,164', x + w / 2, G - 4, w, 0.5, 14);
  glow(g, '110,118,164', d.lamp + 120, G - 6, 120, 0.3, 14);
}
export function depotGlow(g, road) {
  const d = dep(road);
  if (!d) return;
  const L = lay(d);
  const h = d.hut;
  const lx = d.lamp - 40;
  glow(g, WARM, lx, LAMP_H + 70, 170, 0.62, 150);
  glow(g, WARM, lx - 10, G - 6, 170, 0.75, 44);
  glow(g, WARM, lx + 20, G - 60, 130, 0.4, 80);
  glow(g, '255,186,110', L.bulb[0], L.bulb[1] + 40, 170, 0.62, 120);
  glow(g, '255,140,60', L.barrel, G - 34, 130, 0.62, 90);
  glow(g, '255,170,90', d.wall - 140, G + 2, 320, 0.55, 30);
  glow(g, '255,170,90', d.wall + 20, G + 2, 120, 0.3, 22);
  glow(g, WARM, L.bay.mid, G - 2, L.bay.rad + 30, 0.3, 22);
  glow(g, WARM, L.hutDoor + 22, G - 40, 110, 0.4, 70);
  glow(g, WARM, L.hutDoor + 22, G - 2, 130, 0.45, 26);
  for (const wx of L.hutWin) glow(g, WARM, wx + 12, L.hutWinY + 10, 36, 0.4, 30);
  const gx = gateOf(d) + 13;
  glow(g, WARM, gx, 330, 110, 0.4, 90);
  glow(g, WARM, gx, G - 2, 120, 0.45, 26);
  glow(g, WARM, leanOf(d)[0] + 48, G - 4, 90, 0.3, 22);
}
// Over the light: the bulbs and lit glass glow (a multiply can't brighten), the lamp's cone with the snow falling through it, the drum's
// flicker on the men, the set's blue flicker in the hut's window, the warehouse's lit windows.
const coneSprite = () =>
  sprite('depotcone', [-70, 0, 140, 160], (g) => {
    const f = g.createLinearGradient(0, 0, 0, 160);
    f.addColorStop(0, 'rgba(255,214,150,.9)');
    f.addColorStop(0.6, 'rgba(255,214,150,.35)');
    f.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(-7, 0);
    g.lineTo(7, 0);
    g.lineTo(52, 160);
    g.lineTo(-66, 160);
    g.closePath();
    g.fill();
  });
export function drawDepotOver(g, road, view, now) {
  const d = dep(road);
  if (!d || view.l > d.store[1] + 700 || view.l + view.w < d.x0 - 300) return;
  const L = lay(d);
  const vx = view.l + view.w / 2;
  const lx = d.lamp - 40;
  const ly = LAMP_H + 12;
  const buzz = now % 6100 < 120 ? 0.55 : 1;
  g.globalCompositeOperation = 'lighter';
  onPlane(g, vx, LAMP_Z, () => {
    g.globalAlpha = 0.1 * buzz;
    stamp(g, coneSprite(), lx, ly + 2);
    g.globalAlpha = 1;
    glow(g, '255,214,150', lx, ly - 2, 20, 0.85 * buzz, 13);
    for (let i = 0; i < 16; i++) {
      const u = ((now / (2600 + (i % 4) * 300) + i * 0.137) % 1 + 1) % 1;
      const y = ly + 4 + u * (G - ly - 8);
      const half = 7 + ((y - ly) / 160) * 56;
      const x = lx - 6 + (((i * 0.618) % 1) - 0.5) * 2 * half + Math.sin(now / 700 + i) * 4;
      const sz = 0.7 + ((i * 0.37) % 1) * 0.8;
      ell(g, `rgba(255,236,200,${(0.55 * (1 - u * 0.6) * buzz).toFixed(2)})`, x, y, sz, sz);
    }
  });
  const sw = 0.05 * Math.sin(now / 1700);
  onPlane(g, vx, 10, () => glow(g, '255,220,160', L.bulb[0] + Math.sin(sw) * (L.bulb[1] - d.roof - 14), L.bulb[1] + 2, 18, 0.75, 13));
  onPlane(g, vx, SIGN_Z, () => {
    for (const sx of [L.sign[0] + 62, L.sign[1] - 58]) glow(g, '255,220,160', sx, L.signY - 12, 10, 0.75, 7);
  });
  onPlane(g, vx, OFFICE_Z, () => glow(g, '255,200,130', L.office[0] + 89, L.officeY + 48, 40, 0.16, 22));
  onPlane(g, vx, STORE_Z, () => {
    for (const [x, lit] of L.wins) if (lit) glow(g, '255,200,130', x + 13, STORE_Y + 46, 20, 0.2, 18);
    glow(g, '255,200,130', L.bay.mid, G - 42, L.bay.rad - 10, 0.1, 12);
    glow(g, '255,220,160', L.bay.mid + 18, L.bay.cy + 53, 10, 0.6, 8);
  });
  onPlane(g, vx, UPPER_Z, () => {
    for (const [x, lit] of L.uwins) if (lit) glow(g, '255,200,130', x + 10, UPPER_Y + 42, 16, 0.18, 14);
  });
  onPlane(g, vx, GATE_Z, () => glow(g, '255,214,150', gateOf(d) + 13, 306, 12, 0.8, 10));
  onPlane(g, vx, LEAN_Z, () => glow(g, '255,200,130', leanOf(d)[0] + 48, 332, 22, 0.2, 16));
  const k = 0.85 + 0.12 * Math.sin(now / 110) + 0.06 * Math.sin(now / 41);
  onPlane(g, vx, MEN_Z, () => {
    glow(g, '255,120,40', L.barrel + 20, G - 40, 90 * k, 0.12, 70 * k);
    glow(g, '255,150,60', L.barrel, G - 30, 26, 0.3 * k, 18);
  });
  onPlane(g, vx, -DZ, () => {
    const [w0, w1] = L.hutWin;
    glow(g, '255,200,130', w0 + 12, L.hutWinY + 9, 20, 0.25, 13);
    // The set: a cold flicker that jumps with the picture.
    const tv = 0.18 + 0.1 * Math.sin(now / 90) * Math.sin(now / 37) + (Math.sin(now / 1300) > 0.7 ? 0.12 : 0);
    glow(g, '150,180,240', w1 + 12, L.hutWinY + 9, 24, tv, 15);
    glow(g, '255,220,160', L.hutDoor + 22, G - 104, 12, 0.8, 9);
    glow(g, '255,200,130', L.hutDoor + 22, G - 67, 12, 0.18, 10);
  });
  g.globalCompositeOperation = 'source-over';
}
