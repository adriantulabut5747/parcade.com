// Area 14, The Drowned Way: what art.js and drownway.js share. The road's picture is drownway.js's (Nov 29: Rods' brick, then Shade's
// black); here the vault's line, which Rods' rings hang from, and (Nov 29, later; Adrian: "gate looks bad, plates looks bad ... check the
// boat, and revamp it, both boat! check boxes, revemp them!") every piece of the road that moves or is touched: the gates, the plates,
// the catch crates, his powder keg, the raft and the wreck, each a 2.5D block on the play line with its side carried round the corner
// and its top seen; and the live lights the baked light map can't know about (`LIVE`: the raft's lantern, lit gate lamps, the keg's
// blast), which drownway.js adds after its map. Every shape, colour and number mine.
import { DZ, VY, drawTop, onPlane, sOf } from './depth.js';
import { moss, rockFaces } from './canalart.js';
import { stone } from './homefall.js';
import { sprite, stamp } from './heroes.js';
import { vn } from './mossart.js';
import { TAU, glow, hgrad, seeded, vgrad } from './paint.js';
import { JUNGLE as J } from './rootwater.js';

const { rgb, blend, ell, seg, fillPts, curve } = J;
const h2 = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---------- Live lights, gathered while the road is drawn and added over the light map (drownway.js) ----------
// [x, y, r, rgb, a]. A blast's light is fx.js's FLASHES.
export const LIVE = [];

// The vault's underside: well clear of every floor and ring near x (a jump never meets it), smoothed, a bay rising between each pair of
// piers. Low (90) where nothing is high.
const STEP = 20;
const LINES = new Map();
export function drownRoof(road, x) {
  let L = LINES.get(road);
  if (!L) {
    const x0 = -900;
    const n = Math.ceil((road.end + 1800) / STEP);
    const raw = Array.from({ length: n }, (_, i) => {
      const at = x0 + i * STEP;
      let m = 90;
      for (const p of road.platforms) if (at > p.x - 240 && at < p.x + p.w + 240) m = Math.min(m, p.y - 235);
      for (const r of road.rings ?? []) if (Math.abs(at - r.x) < 170) m = Math.min(m, r.y - 105);
      return m;
    });
    const sm = raw.map((_, i) => {
      let s = 0;
      for (let k = -9; k <= 9; k++) s += raw[Math.max(0, Math.min(n - 1, i + k))];
      return s / 19;
    });
    L = { x0, sm };
    LINES.set(road, L);
  }
  const f = (x - L.x0) / STEP;
  const i = Math.max(0, Math.min(L.sm.length - 2, Math.floor(f)));
  const u = Math.max(0, Math.min(1, f - i));
  const bay = Math.sin(Math.PI * ((((x - 116) % 233) + 233) % 233) / 233);
  const v = L.sm[i] + (L.sm[i + 1] - L.sm[i]) * u - 24 * bay * (0.6 + 0.6 * vn(Math.floor((x - 116) / 233), 81));
  return Math.max(v, roofDip(road, x)) + (vn(x / 41, 82) - 0.5) * 4;
}
// Dec 5 (Adrian: "add some roofs on those gates like the entrance on Bourbon's gate"): the vault comes down onto each gatehouse's
// lintel and onto Shade's doorway, as Bourbon's rock comes down onto his gates (mossart.js `dipAt`), so none stands free in the hall.
// The vault is on its own plane (-DZ - 4, nearer than the gates), so the lintel's top is carried onto that plane before it's met.
// drownway.js draws the vault again over each gate (`drawGateHoods`), since the gates are drawn after it.
export const HOODS = (road) => [...(road.gates ?? []), ...(road.bars ?? [])];
export const HOOD_R = 280;
function roofDip(road, x) {
  let v = -1e9;
  for (const q of HOODS(road)) {
    const d = Math.abs(x - q.x);
    if (d > HOOD_R) continue;
    const y = q.y - GH - HEAD + 4 - Math.max(0, (d - 64) / 58) ** 1.9 * 34;
    v = Math.max(v, VY + (y - VY) / sOf(-DZ - 4));
  }
  return v;
}

// ---------- Shared: a block on the play line ----------
// A thing `dz` deep each way: its side (the front carried round the corner, `side`, darker) laid in thin slices from the back, then the
// front at -dz. Slices about a pixel and a half apart wherever it stands, so the side reads as a face, not a stack of edges. `mid` runs
// between the back half and the front half (what stands inside the block's depth, like a gate's bars in their grooves).
// zc: the depth of its middle (0, the play line, unless said).
function block(g, vx, x, y, front, side, dz, mid, zc = 0) {
  const n = Math.max(2, Math.min(14, Math.ceil((Math.abs(x - vx) * (sOf(zc - dz) - sOf(zc + dz))) / 1.4)));
  let done = !mid;
  for (let i = 0; i < n; i++) {
    const z = zc + dz - (2 * dz * i) / n;
    if (!done && z <= zc) {
      mid();
      done = true;
    }
    onPlane(g, vx, z, () => stamp(g, side, x, y));
  }
  if (!done) mid();
  onPlane(g, vx, zc - dz, () => stamp(g, front, x, y));
}
// A soft shadow on a floor's top where something stands on it (drawn before it).
const footShade = (g, vx, x, y, w, a = 0.5) => onPlane(g, vx, 0, () => glow(g, '0,0,0', x, y - 0.5, w, a, 5));
// The cave's own rough stone (Dec 17, Adrian: no more brick) and Shade's black, the same two the floors and walls are.
const BRICK = [[34, 42, 36], [58, 68, 56], [82, 92, 74], [112, 120, 94]];
const COPE = { lit: [206, 210, 172], top: [142, 148, 118], mid: [104, 112, 90], dark: [62, 72, 60], seam: [26, 32, 28] };
const SH = { seam: [6, 8, 9], dark: [22, 26, 28], mid: [50, 56, 58], lit: [86, 94, 94], sun: [132, 140, 138] };
const IRON = ['#0c0b0a', '#1f1d1b', '#37332f', '#57514a', '#857c70'];
const BRASS = ['#3a2a10', '#7a5a22', '#c49a46', '#f0d088'];
const RUST = 'rgba(150,76,36,.5)';
const darken = (g, box, a) => {
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(6,5,4,${a})`;
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.restore();
};

// ---------- The gates (Adrian: "look at those gates they doesnt even look connected at alll") ----------
// One gatehouse, all of it on the play line where the bars stop you: two piers standing on the floor, a lintel laid across them with a
// keystone and a cornice, the winch on top with its chains going down into the lintel, the portcullis running in grooves in the piers'
// inner faces and up into the lintel, a stone sill on the floor with the slot its spikes drop into. Rough mossy stone in Rods'
// half, Shade's black stone in hers. Its feet at (0, 0).
export const GATE_OPEN = 40;
const PIER = 26;
const GH = 228;
const HEAD = 34;
// Gate 1's piers (Dec 17): hewn from the cave's own rock and left rough, cracked across, moss down them; a broad stone for cap and foot.
function roughPier(g, r, x0, x1, side) {
  const s = r() * 50;
  const E = (y, d) => (d < 0 ? x0 : x1) + d * (1.5 + (vn(y / 17, s + d) - 0.5) * 7 + (vn(y / 6, s + d + 4) - 0.5) * 3);
  g.save();
  g.beginPath();
  for (let y = -GH + 6; y <= 0; y += 4) g.lineTo(E(y, -1), y);
  for (let y = 0; y >= -GH + 6; y -= 4) g.lineTo(E(y, 1), y);
  g.clip();
  rockFaces(g, x0 - 8, x1 + 8, -GH, 0, Math.round(s * 100) + 7, { tone: [BRICK[1], BRICK[2], BRICK[3], [176, 182, 144]], grain: 190, big: 0.62, moss: 0.1 });
  g.fillStyle = hgrad(g, x0 - 4, x1 + 4, [[0, 'rgba(236,232,176,.16)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(3,6,5,.6)']]);
  g.fillRect(x0 - 8, -GH, x1 - x0 + 16, GH);
  g.restore();
  // Its edges: dark on the shaded side, caught on the lit one, so it stands off the rock behind.
  const edge = (d) => Array.from({ length: Math.floor((GH - 10) / 5) }, (_, i) => [E(-GH + 8 + i * 5, d), -GH + 8 + i * 5]);
  seg(g, 'rgba(5,9,7,.8)', 2, edge(-1));
  seg(g, 'rgba(5,9,7,.9)', 2.4, edge(1));
  seg(g, 'rgba(214,220,170,.34)', 1.2, edge(-1).map(([a, b]) => [a + 1.8, b]));
  stone(g, 0, -GH + 7, x1 - x0 + 13, 17, BRICK[3], r, 0.2);
  stone(g, 0, -5, x1 - x0 + 15, 19, blend(BRICK[1], BRICK[3], 0.4), r, 0.16);
  moss(g, 0, -GH + 1, 42, 8, r, 36);
  for (let k = 0; k < 4; k++) moss(g, (r() - 0.5) * 20, -GH + 50 + k * 44 + r() * 20, 22, 6, r, 16 + r() * 20);
  moss(g, 0, -14, 38, 6, r, 10);
  if (side) darken(g, [x0 - 16, -GH - 12, x1 - x0 + 32, GH + 18], 0.5);
}
function pierPaint(g, dark, seed, side) {
  const r = seeded(seed);
  const x0 = -PIER / 2;
  const x1 = PIER / 2;
  // Plinth and cap: wider, chamfered, so the pier stands on something and carries something.
  const plinth = (y0, h, out) => {
    fillPts(g, dark ? rgb(blend(SH.mid, SH.dark, 0.3)) : rgb(COPE.mid), [[x0 - out, y0 + h], [x1 + out, y0 + h], [x1 + out, y0 + 3], [x1 + out - 3, y0], [x0 - out + 3, y0], [x0 - out, y0 + 3]]);
    seg(g, dark ? rgb(SH.sun, 0.35) : rgb(COPE.lit, 0.8), 1, [[x0 - out + 3, y0 + 0.6], [x1 + out - 3, y0 + 0.6]]);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.fillRect(x0 - out, y0 + h - 3, x1 - x0 + 2 * out, 3);
  };
  if (!dark) return roughPier(g, r, x0, x1, side);
  // Shaft: her big blocks, then quoins standing proud of both edges, long and short by turns.
  const bh = dark ? 21 : 17;
  for (let y = -GH + 12, n = 0; y < -18; y += bh, n++) {
    const bw = dark ? 26 : 17;
    for (let x = x0 + (n % 2 ? -bw / 2 : 0); x < x1; x += bw) {
      const a = Math.max(x, x0);
      const b = Math.min(x + bw - 1, x1);
      if (b <= a) continue;
      const t = r();
      g.fillStyle = dark ? rgb(blend(SH.dark, SH.mid, 0.25 + t * 0.5)) : rgb(blend(BRICK[1], BRICK[3], 0.15 + t * 0.55));
      g.fillRect(a, y + 0.9, b - a, bh - 1.8);
      g.fillStyle = dark ? 'rgba(200,210,210,.1)' : 'rgba(220,224,170,.2)';
      g.fillRect(a, y + 0.9, b - a, 1);
    }
    g.fillStyle = dark ? rgb(SH.seam) : 'rgba(14,20,16,.9)';
    g.fillRect(x0, y, x1 - x0, 0.9);
  }
  for (let y = -GH + 14, n = 0; y < -22; y += 19, n++) {
    for (const d of [-1, 1]) {
      const w = (n + (d > 0 ? 1 : 0)) % 2 ? 9 : 15;
      const qx = d < 0 ? x0 - 1.5 : x1 + 1.5 - w;
      const t = r();
      fillPts(g, dark ? rgb(blend(SH.mid, SH.lit, 0.15 + t * 0.4)) : rgb(blend(COPE.dark, COPE.top, 0.35 + t * 0.4)), [[qx, y + 0.8], [qx + w, y + 0.8], [qx + w, y + 17], [qx, y + 17.4]]);
      g.fillStyle = dark ? 'rgba(210,220,220,.16)' : 'rgba(255,248,230,.5)';
      g.fillRect(qx, y + 0.8, w, 1.2);
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(qx, y + 15.6, w, 1.6);
    }
  }
  // The groove in each face the portcullis runs in, an iron guide in it.
  for (const d of [-1, 1]) {
    const gx = d < 0 ? x0 + 2 : x1 - 5;
    g.fillStyle = 'rgba(4,3,2,.75)';
    g.fillRect(gx, -GH + 10, 3, GH - 26);
    g.fillStyle = IRON[3];
    g.fillRect(gx + 1, -GH + 10, 1, GH - 26);
  }
  plinth(-18, 18, 3);
  plinth(-GH + 2, 11, 2);
  // Light from the open side, dark into the far edge; damp up from the foot.
  g.fillStyle = hgrad(g, x0 - 3, x1 + 3, [[0, 'rgba(255,230,190,.08)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,3,2,.4)']]);
  g.fillRect(x0 - 3, -GH, x1 - x0 + 6, GH);
  g.fillStyle = vgrad(g, -70, 0, [[0, 'rgba(14,20,14,0)'], [1, dark ? 'rgba(4,6,6,.45)' : 'rgba(20,26,16,.45)']]);
  g.fillRect(x0 - 3, -70, x1 - x0 + 6, 70);
  if (side) {
    darken(g, [x0 - 4, -GH - 4, x1 - x0 + 8, GH + 6], 0.5);
    // The top of its cap catches the light.
    g.fillStyle = dark ? rgb(SH.lit) : rgb(COPE.top);
    g.fillRect(x0 - 2, -GH + 2, x1 - x0 + 4, 2.5);
  }
}
const pierSprite = (dark, seed, side) => sprite(`dg-pier${dark}${seed}${side}`, [-PIER / 2 - 16, -GH - 12, PIER + 32, GH + 18], (g) => pierPaint(g, dark, seed, side));
const HEAD_W = GATE_OPEN + PIER + 10;
function headPaint(g, dark, side) {
  const r = seeded(dark ? 71 : 17);
  const top = -GH - HEAD;
  // The lintel: five dressed stones, the keystone standing up out of the middle, a cornice along the top.
  const tone = (t) => (dark ? rgb(blend(SH.dark, SH.lit, 0.2 + t * 0.45)) : rgb(blend(COPE.dark, COPE.top, 0.3 + t * 0.45)));
  const cuts = [-HEAD_W, -HEAD_W * 0.62, -14, 14, HEAD_W * 0.62, HEAD_W];
  for (let i = 0; i < 5; i++) {
    const a = cuts[i] + 0.7;
    const b = cuts[i + 1] - 0.7;
    const key = i === 2;
    const yt = key ? top - 10 : top + 6;
    fillPts(g, tone(key ? 0.75 : r()), [[a, -GH + 1], [b, -GH + 1], [b + (key ? 3 : 0), yt], [a - (key ? 3 : 0), yt]]);
    g.fillStyle = dark ? 'rgba(210,220,220,.14)' : 'rgba(255,248,230,.45)';
    g.fillRect(a - (key ? 3 : 0), yt, b - a + (key ? 6 : 0), 1.3);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(a, -GH - 3, b - a, 4);
    if (!key && r() < 0.6) seg(g, dark ? rgb(SH.seam, 0.8) : rgb(COPE.seam, 0.6), 0.8, [[a + 6 + r() * 10, yt + 3], [a + 10 + r() * 14, yt + 12 + r() * 8]]);
  }
  // Rods' fish cut in the keystone, or her smoke-curl.
  g.strokeStyle = dark ? 'rgba(190,198,200,.4)' : 'rgba(70,52,34,.7)';
  g.lineWidth = 1.4;
  g.beginPath();
  if (dark) {
    g.moveTo(-6, top + 6);
    g.bezierCurveTo(-9, top - 4, 6, top - 5, 4, top + 2);
    g.bezierCurveTo(2, top + 6, -3, top + 3, -1, top);
  } else {
    g.ellipse(-1, top + 2, 5, 2.6, 0, 0, TAU);
    g.moveTo(4, top + 2);
    g.lineTo(8, top - 1);
    g.lineTo(8, top + 5);
    g.closePath();
  }
  g.stroke();
  // Cornice: a projecting course, its underside in shadow.
  fillPts(g, tone(0.85), [[-HEAD_W - 5, top + 6], [HEAD_W + 5, top + 6], [HEAD_W + 3, top], [-HEAD_W - 3, top]]);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(-HEAD_W - 4, top + 6, HEAD_W * 2 + 8, 2.5);
  g.fillStyle = dark ? 'rgba(210,220,220,.22)' : 'rgba(255,250,236,.6)';
  g.fillRect(-HEAD_W - 3, top, HEAD_W * 2 + 6, 1.2);
  // The slot the portcullis rises into.
  g.fillStyle = 'rgba(3,2,2,.85)';
  g.fillRect(-GATE_OPEN + 2, -GH - 1, GATE_OPEN * 2 - 4, 4);
  g.fillStyle = vgrad(g, top, -GH + 2, [[0, 'rgba(255,230,190,.06)'], [1, 'rgba(4,3,2,.3)']]);
  g.fillRect(-HEAD_W - 5, top - 10, HEAD_W * 2 + 10, HEAD + 12);
  if (!dark) for (const [mx, mw, hang] of [[-HEAD_W * 0.7, 46, 40], [-HEAD_W * 0.2, 30, 14], [HEAD_W * 0.35, 40, 22], [HEAD_W * 0.86, 34, 44]]) moss(g, mx, top + 2, mw, 9, r, hang);
  if (side) {
    darken(g, [-HEAD_W - 6, top - 12, HEAD_W * 2 + 12, HEAD + 14], 0.45);
    g.fillStyle = dark ? rgb(SH.lit) : rgb(COPE.top);
    g.fillRect(-HEAD_W - 3, top, HEAD_W * 2 + 6, 2);
    g.fillRect(-17, top - 10, 34, 2);
  }
}
const headSprite = (dark, side) => sprite(`dg-head${dark}${side}`, [-HEAD_W - 7, -GH - HEAD - 14, HEAD_W * 2 + 14, HEAD + 16], (g) => headPaint(g, dark, side));
// The portcullis: flat iron bars spiked at the foot in a riveted frame of three straps, rust run down from the rivets.
const barsSprite = () =>
  sprite('dg-bars', [-GATE_OPEN, -GH - 4, GATE_OPEN * 2, GH + 5], (g) => {
    for (let x = -GATE_OPEN + 5; x < GATE_OPEN; x += 10) {
      fillPts(g, IRON[0], [[x - 2.6, -GH - 2], [x + 2.6, -GH - 2], [x + 2.6, -11], [x, 0], [x - 2.6, -11]]);
      g.fillStyle = hgrad(g, x - 1.8, x + 1.8, [[0, IRON[2]], [0.45, IRON[4]], [1, IRON[1]]]);
      g.fillRect(x - 1.8, -GH - 2, 3.6, GH - 10);
      fillPts(g, IRON[3], [[x - 1.6, -11], [x + 1.6, -11], [x, -2]]);
      g.fillStyle = RUST;
      g.fillRect(x - 1, -GH * 0.62, 1.4, 30 + h2(x, 3) * 40);
    }
    for (const y of [-30, -GH * 0.52, -GH + 26]) {
      g.fillStyle = IRON[0];
      g.fillRect(-GATE_OPEN, y - 4.5, GATE_OPEN * 2, 9);
      g.fillStyle = vgrad(g, y - 3.5, y + 3.5, [[0, IRON[4]], [0.4, IRON[3]], [1, IRON[1]]]);
      g.fillRect(-GATE_OPEN + 0.5, y - 3.5, GATE_OPEN * 2 - 1, 7);
      for (let x = -GATE_OPEN + 5; x < GATE_OPEN; x += 10) {
        ell(g, IRON[0], x, y, 1.9, 1.9);
        ell(g, IRON[4], x - 0.4, y - 0.4, 1, 1);
        g.fillStyle = RUST;
        g.fillRect(x - 0.5, y + 3.5, 1.1, 6 + h2(x, y) * 8);
      }
    }
  });
// A small iron lantern hung from a bracket: lit gold while its plate is down.
function gateLamp(g, x, y, on) {
  seg(g, IRON[1], 2, [[x, y - 14], [x, y - 8]]);
  fillPts(g, IRON[1], [[x - 4.5, y - 8], [x + 4.5, y - 8], [x + 3, y - 10.5], [x - 3, y - 10.5]]);
  // Out, its glass still holds a little of the light round it: smoked amber, not a hole.
  g.fillStyle = on ? '#ffd98a' : '#5a4a32';
  g.fillRect(x - 3.4, y - 8, 6.8, 9);
  if (on) {
    ell(g, '#fff4d0', x, y - 3.5, 1.6, 2.6);
    glow(g, '255,200,110', x, y - 4, 22, 0.55);
  }
  for (const d of [-3.8, 0, 3.8]) seg(g, IRON[0], 1, [[x + d, y - 8], [x + d, y + 1]]);
  fillPts(g, IRON[1], [[x - 4.5, y + 1], [x + 4.5, y + 1], [x + 2.5, y + 3], [x - 2.5, y + 3]]);
}
// Nov 29, later (Adrian: "why are those gate not facing me? ... when im entering the right pillar should overlap me so that it looks like
// im in the middle of the pillars"): the gatehouse stands across the walk on the slant, its left pier at the back of the walk, its right
// pier at the front, the portcullis and the lintel running between them, so their faces turn to you as you come, and the right pier is
// drawn after the fighters (`drawDrownGateFront`): you walk through between the two. Straight across, a gate on a walk this shallow would
// be one pier and a sliver of bars. The bars still stop you on the play line, at the gate's x, where the slant crosses it.
const PX = 46;
const GPZ = 10;
const PDZ = 6;
const slant = (x) => (-x * GPZ) / PX;
// A sprite's columns s0..s1 laid along the slant in thin upright slices, each at its own depth; rows y0..y1 of it, moved by dy.
function slanted(g, vx, c, s0, s1, k, y, y0, y1, dy = 0) {
  const [bx, by, bw] = c.box;
  const q = c.width / bw;
  const n = Math.max(6, Math.ceil(((s1 - s0) * k) / 5));
  for (let i = 0; i < n; i++) {
    const a = s0 + ((s1 - s0) * i) / n;
    const b = s0 + ((s1 - s0) * (i + 1)) / n;
    onPlane(g, vx, slant(((a + b) / 2) * k), () => g.drawImage(c, (a - bx) * q, (y0 - by) * q, (b - a) * q, (y1 - y0) * q, a * k, y + y0 + dy, (b - a) * k + 0.7, y1 - y0));
  }
}
// The sill: a band of pale stone on the floor's top along the slant, the slot the spikes drop into down its middle.
function sill(g, vx, y, dark) {
  const at = (x, z) => [vx + (x - vx) * sOf(z), VY + (y - VY) * sOf(z)];
  const band = (x0, x1, dz, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    for (const [x, d] of [[x0, dz], [x1, dz], [x1, -dz], [x0, -dz]]) g.lineTo(...at(x, slant(x) + d));
    g.fill();
  };
  band(-PX, PX, 4.5, dark ? rgb(SH.mid) : rgb(COPE.mid));
  band(-PX, PX, 3.6, dark ? rgb(SH.lit) : rgb(COPE.top));
  band(-PX + 12, PX - 12, 1, 'rgba(3,2,2,.85)');
}
// shut 0 (up) to 1 (down); lit: one per plate, whether it's held. Everything but the front pier.
export function drawDrownGate(g, vx, gate, shut, lit, dark) {
  const { x, y } = gate;
  const rise = (1 - shut) * (GH - 34);
  g.save();
  g.translate(x, 0);
  const v = vx - x;
  sill(g, v, y, dark);
  onPlane(g, v, GPZ, () => glow(g, '0,0,0', -PX, y - 0.5, PIER, 0.55, 5));
  onPlane(g, v, -GPZ, () => glow(g, '0,0,0', PX, y - 0.5, PIER, 0.55, 5));
  block(g, v, -PX, y, pierSprite(dark, 2, false), pierSprite(dark, 2, true), PDZ, null, GPZ);
  // The portcullis between them, rising into the lintel; its shadow on the sill while it's down.
  if (rise < GH) slanted(g, v, barsSprite(), -GATE_OPEN, GATE_OPEN, (PX - PIER / 2) / GATE_OPEN, y, -GH + rise, 1, -rise);
  const head = headSprite(dark, false);
  slanted(g, v, head, -HEAD_W - 7, HEAD_W + 7, (PX + PIER / 2 + 6) / (HEAD_W + 7), y, head.box[1], head.box[1] + head.box[3]);
  // The winch on top, in the middle: two cheeks, the drum turning as the bars go, its chains down into the lintel; a lamp a plate.
  const wy = y - GH - HEAD - 12;
  onPlane(g, v, 0, () => {
    for (const d of [-1, 1]) for (let k = wy + 8; k < y - GH - HEAD + 2; k += 4) ell(g, IRON[(k | 0) % 8 ? 2 : 3], d * 6.5, k, 1.1, 1.8);
    for (const d of [-1, 1]) fillPts(g, IRON[1], [[d * 15, y - GH - HEAD + 1], [d * 9, y - GH - HEAD + 1], [d * 10, wy - 4], [d * 14, wy - 4]]);
    ell(g, IRON[0], 0, wy, 12.5, 12.5);
    ell(g, IRON[2], 0, wy, 10.5, 10.5);
    const turn = shut * 7;
    for (let a = 0; a < 6; a++) {
      const t = turn + (a * TAU) / 6;
      seg(g, IRON[4], 1.6, [[Math.cos(t) * 3, wy + Math.sin(t) * 3], [Math.cos(t) * 9.5, wy + Math.sin(t) * 9.5]]);
    }
    ell(g, BRASS[2], 0, wy, 3, 3);
  });
  lit.forEach((on, i) => {
    const lx = lit.length === 1 ? 28 : i ? 28 : -28;
    onPlane(g, v, slant(lx) - 2, () => gateLamp(g, lx, y - GH - HEAD + 16, on));
    if (on) LIVE.push([x + lx, y - GH - HEAD + 12, 90, '255,196,110', 0.5]);
  });
  g.restore();
}
// The barricade's doorway (Dec 5, Adrian: the flat rock arch looked bad, make it the gatehouse's 3D with a roof, like Bourbon's gate):
// the gatehouse's piers, sill and lintel on the slant in her stone, the passage dark between them and the door (art.js's, or what the keg
// left of it) standing in it. No winch, no lamps. Its front pier is drawDrownGateFront's, after the fighters.
const passSprite = () =>
  sprite('dg-pass', [-GATE_OPEN, -GH - 2, GATE_OPEN * 2, GH + 3], (g) => {
    g.fillStyle = vgrad(g, -GH, 0, [[0, '#010202'], [1, '#0a0f0e']]);
    g.fillRect(-GATE_OPEN, -GH - 2, GATE_OPEN * 2, GH + 3);
  });
export function drawDrownDoorway(g, vx, b, door) {
  const { x, y } = b;
  g.save();
  g.translate(x, 0);
  const v = vx - x;
  sill(g, v, y, true);
  onPlane(g, v, GPZ, () => glow(g, '0,0,0', -PX, y - 0.5, PIER, 0.55, 5));
  onPlane(g, v, -GPZ, () => glow(g, '0,0,0', PX, y - 0.5, PIER, 0.55, 5));
  block(g, v, -PX, y, pierSprite(true, 2, false), pierSprite(true, 2, true), PDZ, null, GPZ);
  const k = (PX - PIER / 2) / GATE_OPEN;
  slanted(g, v, passSprite(), -GATE_OPEN, GATE_OPEN, k, y, -GH, 1);
  slanted(g, v, door, -GATE_OPEN, GATE_OPEN, k, y, -GH, 1);
  const head = headSprite(true, false);
  slanted(g, v, head, -HEAD_W - 7, HEAD_W + 7, (PX + PIER / 2 + 6) / (HEAD_W + 7), y, head.box[1], head.box[1] + head.box[3]);
  g.restore();
}
// The front pier, drawn after the fighters so it stands in front of whoever is passing through.
export function drawDrownGateFront(g, vx, gate, dark) {
  g.save();
  g.translate(gate.x, 0);
  block(g, vx - gate.x, PX, gate.y, pierSprite(dark, 4, false), pierSprite(dark, 4, true), PDZ, null, -GPZ);
  g.restore();
}

// ---------- The plates (Adrian: "plates looks bad") ----------
// A cast-iron pressure plate let into a stone frame on the floor's top, where you stand: diamond tread, a brass rim, Rods' hook in brass
// in the middle, a bolt at each corner. Up, it stands a finger proud of the frame and shows its edge; held down, it sits flush and its
// brass lights gold.
const PZ = 8;
const plateFrame = (w, dark) =>
  sprite(`dp-frame${w}${dark}`, [-w / 2 - 7, 0, w + 14, 2 * PZ + 4], (g) => {
    const T = 2 * PZ + 4;
    const r = seeded(w + (dark ? 9 : 0));
    g.fillStyle = dark ? rgb(SH.mid) : rgb(COPE.mid);
    g.fillRect(-w / 2 - 7, 0, w + 14, T);
    for (let x = -w / 2 - 7; x < w / 2 + 7; x += 16 + r() * 10) {
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(x, 0, 0.8, 2.2);
      g.fillRect(x + 4, T - 2.2, 0.8, 2.2);
    }
    g.fillStyle = vgrad(g, 0, T, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(255,248,230,.2)']]);
    g.fillRect(-w / 2 - 7, 0, w + 14, T);
    // The well the plate sits in.
    g.fillStyle = '#080605';
    g.fillRect(-w / 2 - 1, 1.6, w + 2, T - 3.2);
  });
const plateTop = (w, down) =>
  sprite(`dp-top${w}${down}`, [-w / 2, 0, w, 2 * PZ], (g) => {
    const T = 2 * PZ;
    g.fillStyle = vgrad(g, 0, T, [[0, '#2a2723'], [1, '#4c4740']]);
    g.fillRect(-w / 2, 0, w, T);
    // Diamond tread in rows, seen from above.
    for (let row = 0; row < 4; row++) {
      for (let x = -w / 2 + 4 + (row % 2) * 4; x < w / 2 - 3; x += 8) seg(g, 'rgba(150,140,124,.5)', 1, [[x - 1.6, 2.5 + row * 3.6], [x + 1.6, 4.4 + row * 3.6]]);
    }
    // Brass rim, the hook in the middle, bolts.
    const b = down ? ['#a8781e', '#ffd35c'] : [BRASS[1], BRASS[2]];
    g.strokeStyle = b[0];
    g.lineWidth = 1.6;
    g.strokeRect(-w / 2 + 1, 1, w - 2, T - 2);
    g.strokeStyle = b[1];
    g.lineWidth = 0.7;
    g.strokeRect(-w / 2 + 1.6, 1.4, w - 3.2, T - 3);
    ell(g, '#1a1714', 0, T / 2, 10, T / 2 - 2);
    ell(g, b[0], 0, T / 2, 8.5, T / 2 - 3.2);
    g.strokeStyle = down ? '#fff1b8' : '#2a2014';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(1.5, T / 2 + 0.6, 2.8, -0.5, Math.PI * 0.9);
    g.moveTo(4.3, T / 2 - 0.5);
    g.lineTo(4.3, T / 2 - 4.5);
    g.stroke();
    for (const [x, y] of [[-w / 2 + 5, 4], [w / 2 - 5, 4], [-w / 2 + 5, T - 4], [w / 2 - 5, T - 4]]) {
      ell(g, IRON[0], x, y, 1.9, 1.5);
      ell(g, b[1], x - 0.3, y - 0.3, 0.9, 0.7);
    }
    if (down) glow(g, '255,210,110', 0, T / 2, w * 0.45, 0.35, T);
  });
const plateLip = (w) =>
  sprite(`dp-lip${w}`, [-w / 2, -3, w, 3], (g) => {
    g.fillStyle = IRON[1];
    g.fillRect(-w / 2, -3, w, 3);
    g.fillStyle = BRASS[1];
    g.fillRect(-w / 2, -3, w, 0.9);
  });
export function drawDrownPlate(g, vx, p, down, dark) {
  g.save();
  g.translate(p.x, 0);
  const v = vx - p.x;
  drawTop(g, v, plateFrame(p.w, dark), p.y - 0.4, 4);
  if (!down) onPlane(g, v, -PZ, () => stamp(g, plateLip(p.w), 0, p.y));
  drawTop(g, v, plateTop(p.w, down), p.y - (down ? 0.3 : 2.6), 4);
  g.restore();
  if (down) LIVE.push([p.x, p.y - 6, 60, '255,206,120', 0.35]);
}

// ---------- Rods' catch crates (Adrian: "check boxes, revemp them!") ----------
// Slatted fish boxes of grey-brown oak, end battens and iron corners, his fish burnt in, a rope becket on the end, a waterline at the
// foot; from above, the slats of the lid with the catch glinting through the gaps. A block CZ deep each way. Feet at (0, 0).
const CS = 30;
const CZ = 10;
function crateFront(g, side) {
  const r = seeded(side ? 77 : 41);
  const x0 = -CS / 2;
  const x1 = CS / 2;
  g.fillStyle = '#1b120b';
  g.fillRect(x0 - 0.8, -CS - 0.8, CS + 1.6, CS + 0.8);
  // Three planks with grain, each its own tone, a gap between.
  for (let i = 0; i < 3; i++) {
    const y0 = -CS + 1 + i * 9.6;
    g.fillStyle = rgb(blend([92, 66, 42], [150, 116, 78], 0.25 + r() * 0.5 - i * 0.08));
    g.fillRect(x0 + 0.6, y0, CS - 1.2, 8.4);
    g.fillStyle = 'rgba(255,236,200,.22)';
    g.fillRect(x0 + 0.6, y0, CS - 1.2, 0.9);
    g.strokeStyle = 'rgba(40,24,12,.45)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 0; k < 2; k++) {
      const gy = y0 + 2.5 + k * 3 + r();
      g.moveTo(x0 + 2, gy);
      g.bezierCurveTo(x0 + 9, gy - 1.2, x0 + 18, gy + 1.2, x1 - 2, gy - 0.4);
    }
    g.stroke();
  }
  // End battens and the iron corners, nails down the battens.
  for (const d of [-1, 1]) {
    const bx = d < 0 ? x0 : x1 - 5;
    g.fillStyle = '#6a4a2c';
    g.fillRect(bx, -CS, 5, CS);
    g.fillStyle = 'rgba(255,236,200,.18)';
    g.fillRect(bx + (d < 0 ? 0 : 4), -CS, 1, CS);
    const ex = d < 0 ? x0 - 0.6 : x1 + 0.6;
    const ix = (k) => (d < 0 ? x0 + k : x1 - k);
    for (const cy of [-CS, -5]) {
      fillPts(g, IRON[1], [[ex, cy], [ix(7), cy], [ix(7), cy + 2], [ix(2), cy + 2], [ix(2), cy + 5], [ex, cy + 5]]);
      ell(g, IRON[4], ix(1.6), cy + 1.6, 0.7, 0.7);
    }
    for (const ny of [-CS + 9, -CS + 19]) ell(g, '#2a221c', ix(2.5), ny, 0.8, 0.8);
  }
  // His fish, burnt in.
  g.fillStyle = 'rgba(30,16,6,.75)';
  g.beginPath();
  g.ellipse(-1.5, -CS / 2 - 0.5, 5.4, 2.6, 0, 0, TAU);
  g.moveTo(3.5, -CS / 2 - 0.5);
  g.lineTo(7, -CS / 2 - 3.4);
  g.lineTo(7, -CS / 2 + 2.4);
  g.closePath();
  g.fill();
  // The becket: a rope loop through the batten.
  g.strokeStyle = '#2a1e12';
  g.lineWidth = 2.6;
  g.beginPath();
  g.arc(x1 - 2.5, -CS + 11, 3.2, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.2;
  g.stroke();
  // Sat in the wet: dark at the foot.
  g.fillStyle = vgrad(g, -9, 0, [[0, 'rgba(12,24,20,0)'], [1, 'rgba(12,24,20,.55)']]);
  g.fillRect(x0, -9, CS, 9);
  if (side) darken(g, [x0 - 1, -CS - 1, CS + 2, CS + 1], 0.42);
}
const crateFrontSprite = (side) => sprite(`dc-front${side}`, [-CS / 2 - 1.5, -CS - 1.5, CS + 3, CS + 2], (g) => crateFront(g, side));
const crateTop = () =>
  sprite('dc-top', [-CS / 2, 0, CS, 2 * CZ], (g) => {
    const T = 2 * CZ;
    g.fillStyle = '#120c08';
    g.fillRect(-CS / 2, 0, CS, T);
    // The catch under the slats: a silver flank or two.
    ell(g, '#8e9aa0', -4, T * 0.5, 7, 2);
    ell(g, '#c8d2d4', -6, T * 0.46, 3, 0.7);
    ell(g, '#7c868a', 6, T * 0.62, 6, 1.8);
    for (let i = 0; i < 4; i++) {
      const y0 = 0.5 + i * (T / 4);
      g.fillStyle = rgb(blend([104, 76, 48], [176, 142, 100], 0.3 + i * 0.16));
      g.fillRect(-CS / 2 + 0.5, y0, CS - 1, T / 4 - 1.6);
      g.fillStyle = 'rgba(255,240,210,.25)';
      g.fillRect(-CS / 2 + 0.5, y0 + T / 4 - 2.4, CS - 1, 0.7);
    }
    for (const d of [-1, 1]) {
      g.fillStyle = '#7a5634';
      g.fillRect(d < 0 ? -CS / 2 : CS / 2 - 5, 0, 5, T);
      ell(g, IRON[3], d * (CS / 2 - 2.5), 2.5, 0.8, 0.6);
      ell(g, IRON[3], d * (CS / 2 - 2.5), T - 2.5, 0.8, 0.6);
    }
  });
// One crate at (x, its foot's y), wherever it is: on a floor, flying on the line, landing behind you.
export function drawDrownCrate(g, vx, x, y) {
  g.save();
  g.translate(x, 0);
  const v = vx - x;
  footShade(g, v, 0, y, CS * 0.7, 0.45);
  block(g, v, 0, y, crateFrontSprite(false), crateFrontSprite(true), CZ);
  drawTop(g, v, crateTop(), y - CS, 4);
  onPlane(g, v, -CZ, () => stamp(g, crateFrontSprite(false), 0, y));
  g.restore();
}
// A stack of them for the walks (the `catch` prop): two below, one on top, a hand net leaning, a basket of the catch.
export function paintCatchStack(g) {
  const at = (x, y) => {
    g.save();
    g.translate(x, y);
    crateFront(g, false);
    g.restore();
  };
  // The basket, wicker, fish tails over its rim.
  fillPts(g, '#3a2a16', [[-44, -20], [-24, -20], [-26, 0], [-42, 0]]);
  for (let y = -18; y < 0; y += 3) seg(g, y % 6 ? '#8a6a3e' : '#6a4e2c', 1.4, [[-43.5 + (y + 20) * 0.08, y], [-24.5 - (y + 20) * 0.08, y]]);
  for (const [x, a] of [[-38, -0.5], [-32, 0.3], [-28, -0.2]]) {
    g.save();
    g.translate(x, -21);
    g.rotate(a);
    fillPts(g, '#9aa6aa', [[0, 0], [-3, -7], [0, -5], [3, -7]]);
    g.restore();
  }
  at(-3, 0);
  at(27, 0);
  at(12, -30);
  // The hand net, leaning on the stack.
  seg(g, '#5a3e22', 2.2, [[44, 0], [30, -70]]);
  g.strokeStyle = '#2a1e12';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(27, -80, 9, 12, -0.4, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(210,196,150,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = -2; k <= 2; k++) {
    g.moveTo(27 + k * 3.5, -91);
    g.quadraticCurveTo(28 + k * 3, -72, 32 + k * 1.5, -60);
  }
  g.stroke();
}

// ---------- His powder keg (Adrian: hook the barrel, throw it on the door) ----------
// Oak staves bowed out between iron hoops, an oxblood band with his hook stencilled pale, a bung and a fuse, a rope sling round its belly
// for the hook. Its middle at (0, 0).
const kegSprite = () =>
  sprite('dk-keg', [-16, -24, 32, 42], (g) => {
    const half = (y) => 10.5 + 2.6 * (1 - (y / 16) ** 2);
    const shape = () => {
      g.beginPath();
      g.moveTo(-half(-16), -16);
      for (let y = -16; y <= 16; y += 2) g.lineTo(-half(y), y);
      for (let y = 16; y >= -16; y -= 2) g.lineTo(half(y), y);
      g.closePath();
    };
    g.save();
    g.scale(1.08, 1.06);
    shape();
    g.fillStyle = '#1a100a';
    g.fill();
    g.restore();
    shape();
    g.fillStyle = hgrad(g, -13, 13, [[0, '#3e2614'], [0.32, '#9a6a3c'], [0.55, '#7a5230'], [1, '#2e1c0e']]);
    g.fill();
    g.save();
    shape();
    g.clip();
    for (const sx of [-0.66, -0.33, 0, 0.33, 0.66]) {
      g.strokeStyle = 'rgba(30,16,6,.5)';
      g.lineWidth = 0.7;
      g.beginPath();
      for (let y = -16; y <= 16; y += 2) (y === -16 ? g.moveTo : g.lineTo).call(g, sx * half(y), y);
      g.stroke();
    }
    g.fillStyle = '#6a1e14';
    g.fillRect(-14, -5, 28, 10);
    g.fillStyle = 'rgba(255,220,190,.18)';
    g.fillRect(-14, -5, 28, 1);
    g.strokeStyle = 'rgba(236,222,190,.85)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0.5, 0.6, 2.8, -0.5, Math.PI * 0.9);
    g.moveTo(3.3, -0.5);
    g.lineTo(3.3, -4);
    g.stroke();
    for (const y of [-13, -8.5, 8.5, 13]) {
      g.fillStyle = IRON[0];
      g.fillRect(-15, y - 1.4, 30, 2.8);
      g.fillStyle = IRON[3];
      g.fillRect(-15, y - 1.4, 30, 0.8);
    }
    g.fillStyle = hgrad(g, -14, 14, [[0, 'rgba(0,0,0,.4)'], [0.3, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]);
    g.fillRect(-15, -17, 30, 34);
    g.restore();
    // The head, seen a little from above, the bung and the fuse.
    ell(g, '#2a1a0e', 0, -16, 10.5, 2.6);
    ell(g, '#6a4628', 0, -16.4, 9.2, 1.9);
    ell(g, '#1a100a', 3, -16.4, 2, 0.9);
    curve(g, '#cdbb8a', 1.2, 3, -16.6, 6, -21, 2, -22.5);
    // The sling.
    g.strokeStyle = '#2a1e12';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-13.5, -2);
    g.quadraticCurveTo(0, 4, 13.5, -2);
    g.stroke();
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1;
    g.stroke();
  });
// turn: how far it's rolled. lit: the fuse burning (in his hands and in the air).
export function drawDrownKeg(g, x, y, turn = 0, lit = false) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  stamp(g, kegSprite());
  if (lit) {
    const t = performance.now();
    glow(g, '255,190,90', 2, -23, 8 + Math.sin(t / 30) * 2, 0.9, undefined, true);
    ell(g, '#fff6d0', 2, -23, 1.5, 1.5);
  }
  g.restore();
  if (lit) LIVE.push([x, y, 70, '255,180,90', 0.4]);
}

// ---------- The raft (Adrian: "check the boat, and revamp it, both boat!") ----------
// Pine logs lashed under a deck of split planks laid across them: the planks seen from above, the near log as the front, the log ends
// round the corner, a pole at the back corner with his lantern on a crook, a coil of line and a bucket on the deck, ripples where it sits.
// Its deck's left end at (x, y); it moves, so it's drawn at 0 and shifted (perspective doesn't change under a shift of both).
const RZ = 12;
const raftDeck = (w) =>
  sprite(`dr-deck${w}`, [0, 0, w, 2 * RZ], (g) => {
    const T = 2 * RZ;
    const r = seeded(w * 3 + 1);
    g.fillStyle = '#140c06';
    g.fillRect(0, 0, w, T);
    for (let x = 1; x < w - 1; ) {
      const pw = 9 + r() * 4;
      const pr = Math.min(pw - 1.4, w - 1 - x);
      g.fillStyle = rgb(blend([96, 66, 38], [168, 128, 84], 0.25 + r() * 0.55));
      g.fillRect(x, 0.6 + r() * 0.8, pr, T - 1.6);
      g.fillStyle = 'rgba(255,240,210,.25)';
      g.fillRect(x, T - 3, pr, 0.8);
      seg(g, 'rgba(50,30,14,.4)', 0.6, [[x + pw * 0.4, 2], [x + pw * 0.45 + (r() - 0.5) * 2, T - 3]]);
      ell(g, '#2a221a', x + pw / 2 - 0.7, 3, 0.7, 0.5);
      ell(g, '#2a221a', x + pw / 2 - 0.7, T - 4, 0.7, 0.5);
      x += pw;
    }
    // Lashings at both ends and the middle.
    for (const lx of [7, w / 2, w - 7]) {
      g.fillStyle = '#2a1e12';
      g.fillRect(lx - 2.2, 0, 4.4, T);
      g.fillStyle = '#d8c08a';
      g.fillRect(lx - 1.4, 0, 2.8, T);
      for (let y = 1; y < T; y += 3) seg(g, '#8a7448', 0.6, [[lx - 1.4, y], [lx + 1.4, y + 1.6]]);
    }
    g.fillStyle = vgrad(g, 0, T, [[0, 'rgba(0,0,0,.35)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(255,240,210,.12)']]);
    g.fillRect(0, 0, w, T);
  });
const raftFront = (w) =>
  sprite(`dr-front${w}`, [-10, -2, w + 20, 20], (g) => {
    // The plank ends along the deck's edge, then the near log, barked, under it.
    for (let x = 1; x < w - 1; x += 11) {
      g.fillStyle = h2(x, 1) < 0.5 ? '#5a3c20' : '#6e4a28';
      g.fillRect(x, -1.6, 10, 2.6);
    }
    g.fillStyle = vgrad(g, 0.6, 14.6, [[0, '#8a6038'], [0.45, '#5a3a1e'], [1, '#22140a']]);
    g.beginPath();
    g.roundRect(-3, 0.6, w + 6, 14, 7);
    g.fill();
    g.strokeStyle = 'rgba(30,16,6,.6)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let x = 4; x < w; x += 9 + h2(x, 2) * 8) {
      g.moveTo(x, 3 + h2(x, 3) * 2);
      g.lineTo(x + 6, 4 + h2(x, 4) * 3);
    }
    g.stroke();
    g.fillStyle = 'rgba(255,236,200,.2)';
    g.fillRect(2, 2, w - 4, 1.2);
    // Weed and the wet up the log's foot.
    g.fillStyle = 'rgba(30,54,40,.55)';
    g.fillRect(-2, 10, w + 4, 4.6);
    for (let x = 6; x < w; x += 13) curve(g, 'rgba(70,110,70,.7)', 1.2, x, 13, x + 2, 16, x - 1, 18);
  });
// A log end round the corner: its rings, bark round them.
const logEndSprite = () =>
  sprite('dr-logend', [-8, -8, 16, 16], (g) => {
    ell(g, '#2a180a', 0, 0, 7.4, 7.4);
    ell(g, '#c0925a', 0, 0, 6, 6);
    g.strokeStyle = 'rgba(110,70,34,.7)';
    g.lineWidth = 0.6;
    for (const rr of [1.6, 3.2, 4.6]) {
      g.beginPath();
      g.arc(0.3, 0.2, rr, 0, TAU);
      g.stroke();
    }
    seg(g, 'rgba(60,34,14,.7)', 0.8, [[0, 0], [4, -3]]);
  });
function raftDressing(g, w, y, now) {
  // The pole at the back corner, his lantern on its crook swinging a little.
  const sw = Math.sin(now / 900) * 0.08;
  g.fillStyle = '#3a2412';
  g.fillRect(10, y - 84, 4.5, 84);
  g.fillStyle = 'rgba(255,236,200,.2)';
  g.fillRect(10, y - 84, 1.2, 84);
  seg(g, '#3a2412', 3, [[12, y - 82], [24, y - 86], [30, y - 80]]);
  g.save();
  g.translate(30, y - 80);
  g.rotate(sw);
  seg(g, IRON[1], 1, [[0, 0], [0, 7]]);
  fillPts(g, IRON[1], [[-5, 7], [5, 7], [3.5, 4.5], [-3.5, 4.5]]);
  g.fillStyle = '#ffd98a';
  g.fillRect(-4, 7, 8, 10);
  ell(g, '#fff4d0', 0, 12, 1.7, 3);
  for (const d of [-4, 0, 4]) seg(g, IRON[0], 1, [[d, 7], [d, 17]]);
  fillPts(g, IRON[1], [[-5, 17], [5, 17], [3, 19.5], [-3, 19.5]]);
  g.restore();
  glow(g, '255,200,110', 30 + sw * 14, y - 68, 30, 0.6);
  // A coil of his line, a bucket.
  g.strokeStyle = '#2a1e12';
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(w - 34, y - 3, 10, 3.6, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.3;
  g.stroke();
  g.beginPath();
  g.ellipse(w - 34, y - 4.5, 6, 2.2, 0, 0, TAU);
  g.stroke();
  fillPts(g, '#4a3a2a', [[w - 62, y], [w - 50, y], [w - 49, y - 13], [w - 63, y - 13]]);
  for (const by of [y - 3, y - 10]) seg(g, IRON[2], 1.2, [[w - 63, by], [w - 49, by]]);
  ell(g, '#16120e', w - 56, y - 13, 7, 1.8);
}
export function drownRaft(g, vx, x, y, w, now = performance.now()) {
  g.save();
  g.translate(x, 0);
  const v = vx - x;
  // Ripples round it, widening off its ends, and its shadow in the water.
  onPlane(g, v, 0, () => {
    glow(g, '0,0,0', w / 2, y + 12, w / 2 + 10, 0.45, 6);
    for (let k = 0; k < 3; k++) {
      const u = ((now / 1400 + k / 3) % 1 + 1) % 1;
      g.strokeStyle = `rgba(196,222,210,${(0.3 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(w / 2, y + 12, w / 2 + 8 + u * 30, 3 + u * 6, 0, 0, TAU);
      g.stroke();
    }
  });
  // The log ends on the end facing the middle of the screen, back to front, then the deck, its dressing, the front.
  const end = v > w / 2 ? w + 1 : -1;
  for (const z of [RZ - 3, RZ * 0.3, -RZ * 0.35]) onPlane(g, v, z, () => stamp(g, logEndSprite(), end, y + 7));
  drawTop(g, v, raftDeck(w), y, 4);
  onPlane(g, v, RZ - 4, () => raftDressing(g, w, y, now));
  onPlane(g, v, -RZ, () => {
    stamp(g, raftFront(w), 0, y);
    stamp(g, logEndSprite(), end, y + 7.6);
  });
  g.restore();
  LIVE.push([x + 30, y - 66, 170, '255,196,110', 0.6]);
}

// ---------- The wreck under the rings ----------
// Rods' old boat, holed, stern down in the water and bow up: clinker strakes, a stove-in side with the ribs showing, the gunwale, a stump
// of mast with a torn net hung off it and a dead lantern, weed down the hull, a rat on the bow. It rocks a little; it's cut at the
// waterline and its reflection is under it.
const wreckSprite = () =>
  sprite('dw-wreck', [-130, -112, 260, 132], (g) => {
    const r = seeded(331);
    const keel = (x) => 16 - 4 * Math.sin(((x + 120) / 240) * Math.PI);
    const rail = (x) => -36 - (x > 60 ? ((x - 60) / 60) ** 2 * 18 : 0);
    const hull = () => {
      g.beginPath();
      g.moveTo(-118, rail(-118) + 4);
      for (let x = -118; x <= 112; x += 6) g.lineTo(x, rail(x));
      g.quadraticCurveTo(128, rail(112) - 6, 118, -10);
      g.quadraticCurveTo(100, keel(100) + 2, 70, keel(70));
      for (let x = 70; x >= -112; x -= 6) g.lineTo(x, keel(x));
      g.quadraticCurveTo(-124, 6, -118, rail(-118) + 4);
      g.closePath();
    };
    g.fillStyle = '#0e0905';
    hull();
    g.fill();
    g.save();
    hull();
    g.clip();
    // Clinker strakes, each lapped over the one below, worn grey.
    const at = (x, i) => rail(x) + 3 + i * ((keel(x) - rail(x) - 3) / 7);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = rgb(blend([62, 46, 30], [124, 100, 72], 0.2 + r() * 0.4 + i * 0.04));
      g.beginPath();
      for (let x = -130; x <= 130; x += 6) (x === -130 ? g.moveTo : g.lineTo).call(g, x, at(x, i));
      for (let x = 130; x >= -130; x -= 6) g.lineTo(x, at(x, i + 1) - 0.6);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(255,236,200,.16)';
      g.lineWidth = 0.8;
      g.beginPath();
      for (let x = -130; x <= 130; x += 6) (x === -130 ? g.moveTo : g.lineTo).call(g, x, at(x, i) + 0.6);
      g.stroke();
    }
    for (let x = -100; x < 110; x += 24) for (let i = 0; i < 6; i++) ell(g, 'rgba(40,30,22,.8)', x + i * 0.6, at(x, i) + 3, 0.8, 0.8);
    // Stove in: black inside, the ribs across it, splintered ends.
    fillPts(g, '#050302', [[-46, -26], [-18, -30], [-4, -16], [-12, -2], [-38, 0], [-52, -12]]);
    for (const x of [-42, -30, -18]) {
      g.fillStyle = '#5a4028';
      g.fillRect(x, -28, 3.4, 26);
      g.fillStyle = 'rgba(255,236,200,.2)';
      g.fillRect(x, -28, 1, 26);
    }
    for (const [x, y, a] of [[-46, -26, -0.6], [-18, -30, 0.5], [-4, -16, 0.9], [-38, 0, -1.8]]) fillPts(g, '#8a6a46', [[x, y], [x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a + 0.4) * 4, y + Math.sin(a + 0.4) * 4]]);
    // Weed and slime, darker toward the water.
    for (let x = -112; x < 110; x += 9 + r() * 8) curve(g, 'rgba(60,100,70,.75)', 1.4 + r(), x, rail(x) + 8 + r() * 10, x + 3, keel(x) - 6, x - 2 + r() * 4, keel(x) + 4);
    g.fillStyle = vgrad(g, -30, 18, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(6,12,10,.7)']]);
    g.fillRect(-130, -60, 260, 80);
    g.restore();
    // The gunwale, broken short of the stern.
    g.beginPath();
    for (let x = -90; x <= 114; x += 6) (x === -90 ? g.moveTo : g.lineTo).call(g, x, rail(x));
    for (const [c, w] of [['#1a120a', 6], ['#a07a4e', 3.4], ['rgba(255,240,210,.4)', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
    fillPts(g, '#a07a4e', [[-90, rail(-90) - 1.5], [-98, rail(-98) - 6], [-94, rail(-90) + 2]]);
    // The stem post at the bow, his colour on it, faded.
    seg(g, '#1a120a', 6, [[112, rail(112)], [120, rail(112) - 14]]);
    seg(g, '#8a6640', 3.6, [[112, rail(112)], [120, rail(112) - 14]]);
    fillPts(g, '#b8a050', [[113, rail(112) - 3], [117, rail(112) - 10], [119, rail(112) - 8], [115, rail(112) - 1]]);
    // The mast stump, leaning, the torn net off it and a dead lantern.
    seg(g, '#1a120a', 7, [[10, rail(10)], [-6, -100]]);
    seg(g, '#7a5634', 4.4, [[10, rail(10)], [-6, -100]]);
    seg(g, 'rgba(255,236,200,.3)', 1, [[8.6, rail(10)], [-7.4, -100]]);
    g.strokeStyle = 'rgba(200,186,140,.55)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 7; k++) {
      g.moveTo(-4 - k * 0.4, -92 + k * 9);
      g.quadraticCurveTo(-24 - k * 3, -84 + k * 10, -40 - k * 4, -60 + k * 8);
    }
    for (let k = 0; k < 6; k++) {
      g.moveTo(-6 - k * 6, -90 + k * 5);
      g.quadraticCurveTo(-14 - k * 6, -60 + k * 2, -10 - k * 7, -34 + k);
    }
    g.stroke();
    seg(g, IRON[1], 1, [[-2, -82], [-2, -70]]);
    fillPts(g, IRON[1], [[-6, -70], [2, -70], [1, -60], [-5, -60]]);
    g.fillStyle = '#1e1a16';
    g.fillRect(-5, -68, 6, 7);
  });
export function drawDrownWreck(g, vx, w, z, water, now) {
  const rock = Math.sin(now / 1900 + w.x) * 0.012;
  const bob = Math.sin(now / 1300 + w.x) * 1.4;
  const tilt = w.tilt * 0.5 + rock;
  onPlane(g, vx, z, () => {
    // Its reflection first, then the boat cut at the line.
    g.save();
    g.beginPath();
    g.rect(w.x - 160, water, 320, 70);
    g.clip();
    g.globalAlpha = 0.2;
    g.translate(w.x, water - 10 - bob);
    g.scale(1, -0.7);
    g.rotate(tilt);
    stamp(g, wreckSprite());
    g.restore();
    g.save();
    g.beginPath();
    g.rect(w.x - 160, water - 220, 320, 221);
    g.clip();
    g.translate(w.x, water + 10 + bob);
    g.rotate(tilt);
    stamp(g, wreckSprite());
    // The rat on the bow, now and then turning to look round.
    const f = Math.sin(now / 2300 + 1) > 0.5 ? -1 : 1;
    g.translate(100, -53);
    ell(g, '#2a221c', 0, 0, 6, 3.6);
    ell(g, '#3a3028', f * 5, -1.6, 3.2, 2.4);
    ell(g, '#5a4a40', f * 4.6, -4, 1.2, 1.4);
    curve(g, '#4a3a32', 0.9, -f * 5, 1, -f * 12, -1 + Math.sin(now / 300) * 2, -f * 16, 4);
    ell(g, '#e8d8c0', f * 7.4, -2, 0.6, 0.6);
    g.restore();
    // Where it meets the water: a lap of foam.
    for (let k = 0; k < 2; k++) {
      const u = ((now / 1700 + k * 0.5) % 1 + 1) % 1;
      g.strokeStyle = `rgba(200,224,212,${(0.35 * (1 - u)).toFixed(3)})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(w.x - 6, water + 1, 118 + u * 30, 2 + u * 4, 0, 0, TAU);
      g.stroke();
    }
  });
}
