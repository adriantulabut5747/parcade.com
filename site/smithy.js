// Lantern Row's swordsmith's, inside (Dec 11, Adrian: the tall inn made a blacksmith's you can enter, something entertaining inside; his
// picks: you strike with the master, gear levels for it, a wardrobe piece and coins hidden for explorers). The room is far left of the
// road (campaign.js `SMITHY`), held still between the bars like Vador's (client.js `smithyCam`).
// Dec 11, later (Adrian: "no creativity, not 2.5D"; the five flaws I listed; no second floor, the chest on a cabinet you jump up to, a
// good chest that fits): the room is a cut-away box in 2.5D (depth.js, a room's camera `OVER` its floor, the camera's x the room's
// middle): the back wall deep (ZB), the floor's top running from it to its cut front edge (ZF), both side walls carried back in
// perspective, every prop a block with its top and the side facing the middle. Materials kept apart: cool grey plaster, dark timber,
// red-ochre clay, blue-grey steel, grey beaten earth, pale straw; the fire the one warm thing. Under the hood a sacred rope with its
// paper; the cat asleep on the hearth's warm lip; the blade's stages on the wall; the moon through a high window onto the cabinet.
//   drawSmithyRoom (under everyone): the room baked once at the zoom's pixels, the shadows the fire throws of everyone (floor and wall),
//     the apprentice at the box bellows, Ikkan on his block, the steel, the cabinet's chests (`own`), the cat.
//   drawSmithyOver (over everyone): the light map multiplied over the room and everyone in it; then, untouched, the coals, flames and
//     sparks breathing with the bellows, the moon's shaft, steam off the trough, motes; the near dark last.
//   createStrike: the strike with the master, played (J only, so a phone needs nothing more).
// The master is Ikkan (named in subtitles only); his apprentice never talks. Every look, line, number and sound mine, unseen.
import { INK, outlined, stamp } from './heroes.js';
import { sniperBody, stand } from './sniper.js';
import { folkBody } from './folk.js';
import { hiSprite } from './outfit.js';
import { canvas, glow, ringPrompt, keycap } from './paint.js';
import { drawSubtitle } from './rescue.js';
import { play } from './audio.js';
import { pr, sOf, OVER } from './depth.js';
import { SMITHY as S } from './campaign.js';

// Wide enough for both side walls and the cabinet whole (1.6 cropped them).
export const SMITHY_ZOOM = 1.35;
export const MASTER = 'Ikkan';
const NOP = () => {};
const FLOOR = 420;
const H = S.ceil;
const W = S.w;
// The room's own camera: still, its x the room's middle, as high over the floor as a road's (docs/2.5d.md "Rooms").
const VX = W / 2;
const VYL = -OVER;
const P = (x, y, z) => pr(VX, x, y, z, VYL);
// The back wall's depth, the floor's cut front edge; the side walls' x (the room's walls in the rules stand at 24 and w - 40).
const ZB = 64;
const ZF = -16;
const LW = 18;
const RW = W - 34;
const BOX = [-30, -H - 70, W + 60, H + 110];

const TAU = Math.PI * 2;
const hash = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const vg = (g, y0, y1, ...c) => {
  const p = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((s, i) => p.addColorStop(i / (c.length - 1), s));
  return p;
};
const hg = (g, x0, x1, ...c) => {
  const p = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((s, i) => p.addColorStop(i / (c.length - 1), s));
  return p;
};
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const ln = (g, c, w, ...p) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
  g.lineCap = 'butt';
};
const path = (g, pts) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const poly = (g, fill, pts, w = 0) => {
  path(g, pts);
  g.fillStyle = fill;
  g.fill();
  if (w) {
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.stroke();
  }
};
// Drawing on the plane at depth z: local units, scaled toward the camera's eye.
function plane(g, z, fn) {
  const s = sOf(z);
  g.save();
  g.translate(VX * (1 - s), VYL * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}
// A block from x0 to x1, top to bottom (y), z0 (front) to z1 (back): the side facing the middle, its top seen from above, its front.
// c: { front, top, side } fills (a function (g, bounds) => fill may stand in for any), detail(g) draws on the front's plane.
function block(g, x0, x1, top, bot, z0, z1, c, detail) {
  const fl = (f, b) => (typeof f === 'function' ? f(g, b) : f);
  if (x1 < VX || x0 > VX) {
    const x = x1 < VX ? x1 : x0;
    poly(g, fl(c.side, x), [P(x, top, z0), P(x, top, z1), P(x, bot, z1), P(x, bot, z0)], 1.2);
  }
  poly(g, fl(c.top, top), [P(x0, top, z1), P(x1, top, z1), P(x1, top, z0), P(x0, top, z0)], 1.2);
  plane(g, z0, () => {
    outlined(g, fl(c.front, [x0, top, x1, bot]), () => g.rect(x0, top, x1 - x0, bot - top), 1.4);
    detail?.(g);
  });
}

const WOOD = ['#4a3424', '#2e2016', '#160f0a'];
const PLASTER = ['#8a8680', '#6e6a64', '#4e4a46'];
const CLAY = ['#9a5a38', '#7a442a', '#4a2818'];
const STEEL = ['#8a94a4', '#56606e', '#2c323c'];
const EARTH = ['#4a4642', '#38342f', '#24211e'];

// A plank or post on a plane: shaded across, grain, an inked edge.
function plank(g, x, y, w, h, c = WOOD, r = Math.random) {
  const v = h > w;
  outlined(g, v ? hg(g, x, x + w, c[1], c[0], c[2]) : vg(g, y, y + h, c[0], c[1], c[2]), () => g.rect(x, y, w, h), 1.1);
  g.fillStyle = 'rgba(0,0,0,.25)';
  if (v) for (let k = 0; k < Math.max(1, w / 5); k++) g.fillRect(x + 1.5 + r() * (w - 3), y + 2, 0.7, h - 4);
  else for (let k = 0; k < Math.max(1, h / 5); k++) g.fillRect(x + 2, y + 1.5 + r() * (h - 3), w - 4, 0.7);
}

// ---------- The room, baked ----------
function paintRoom(g) {
  const r = seeded(6611);
  const hx = S.hearth;
  // ---- The back wall (on its plane, ZB): a board wainscot, cool plaster in a dark frame, soot climbing from the hood. ----
  plane(g, ZB, () => {
    g.fillStyle = vg(g, -H, 0, PLASTER[2], PLASTER[1], PLASTER[0]);
    g.fillRect(LW, -H - 20, RW - LW, H + 20);
    for (let k = 0; k < 50; k++) ell(g, r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,250,240,.05)', LW + r() * (RW - LW), -H + r() * (H - 70), 10 + r() * 30, 5 + r() * 12);
    // Straw in the plaster where it's worn.
    for (let k = 0; k < 60; k++) {
      const x = LW + r() * (RW - LW);
      const y = -H + 20 + r() * (H - 100);
      ln(g, 'rgba(200,180,130,.2)', 0.8, x, y, x + (r() - 0.5) * 8, y + (r() - 0.5) * 3);
    }
    const soot = g.createRadialGradient(hx, -150, 10, hx, -210, 170);
    soot.addColorStop(0, 'rgba(14,10,8,.9)');
    soot.addColorStop(0.5, 'rgba(14,10,8,.45)');
    soot.addColorStop(1, 'rgba(14,10,8,0)');
    g.fillStyle = soot;
    g.fillRect(hx - 200, -H - 20, 400, H - 40);
    // The wainscot: dark boards to 64, a rail over them.
    for (let x = LW; x < RW; x += 20) plank(g, x, -64, 20, 64, ['#3a2a1e', '#261a12', '#120c08'], r);
    plank(g, LW, -70, RW - LW, 7, WOOD, r);
    // Posts and the beams of the frame.
    for (const x of [LW, 150, 236, 384, 470, 596, RW - 12]) plank(g, x, -H, 12, H - 70, WOOD, r);
    plank(g, LW, -H, RW - LW, 12, WOOD, r);
    plank(g, LW, -150, RW - LW, 7, WOOD, r);
    // ---- On the wall: the shrine shelf over the door end; its rope and paper; a lamp, two cups. ----
    const sx = S.shrine;
    plank(g, sx - 34, -188, 68, 6, WOOD, r);
    outlined(g, vg(g, -218, -188, '#6a5038', '#3a2a1c'), () => g.rect(sx - 13, -216, 26, 28), 1.2);
    poly(g, '#241a12', [[sx - 19, -216], [sx, -228], [sx + 19, -216]], 1.2);
    outlined(g, '#c9a24a', () => g.rect(sx - 4, -210, 8, 13), 0.8);
    for (const cx of [sx - 26, sx + 24]) outlined(g, '#ece6d6', () => g.roundRect(cx - 3, -196, 6, 8, 1.4), 0.8);
    rope(g, sx - 36, sx + 36, -180, 12);
    // ---- The tool wall over the anvil: tongs and hammers on pegs, their steel blue against the plaster. ----
    plank(g, 392, -144, 74, 5, WOOD, r);
    for (let k = 0; k < 5; k++) {
      const x = 400 + k * 14;
      if (k % 2 === 0) {
        ln(g, '#22262c', 2, x, -139, x - 2, -100);
        ln(g, '#22262c', 2, x + 4, -139, x + 6, -100);
      } else {
        ln(g, '#5a3e28', 2.4, x, -139, x, -108);
        outlined(g, vg(g, -114, -104, STEEL[0], STEEL[2]), () => g.rect(x - 5, -113, 10, 8), 0.9);
      }
    }
    // ---- A blade's road, left to right on a board: the raw bar, drawn out, the clay on it, quenched, polished. ----
    plank(g, 480, -138, 108, 5, WOOD, r);
    const stage = [['#3a3c42', '#22242a', 0], ['#5a5e66', '#2e3036', 0.4], ['#9a8a6a', '#5a4e38', 0.7], ['#6e7480', '#3a3e46', 0.9], ['#c8d2e0', '#7a8494', 1]];
    stage.forEach(([a, b, curve], i) => {
      const y = -132 + i * 7;
      outlined(g, hg(g, 486, 586, a, b), () => {
        g.moveTo(486, y);
        g.quadraticCurveTo(536, y - 3 * curve, 586 - (1 - curve) * 40, y - 1 - 2 * curve);
        g.lineTo(586 - (1 - curve) * 40, y + 2);
        g.quadraticCurveTo(536, y + 2 - 2 * curve, 486, y + 3);
        g.closePath();
      }, 0.7);
      if (curve === 1) ln(g, 'rgba(240,248,255,.6)', 0.8, 492, y + 0.5, 580, y - 1.4);
    });
    // ---- The high window: a lattice, the night through it, the moon's edge. ----
    const [wx, wy, ww, wh] = [616, -214, 50, 34];
    outlined(g, '#0e1422', () => g.rect(wx - 3, wy - 3, ww + 6, wh + 6), 1.4);
    g.fillStyle = vg(g, wy, wy + wh, '#3a4e78', '#22304e');
    g.fillRect(wx, wy, ww, wh);
    ell(g, 'rgba(230,236,255,.85)', wx + ww - 10, wy + 10, 7, 7);
    for (let x = wx + 6; x < wx + ww; x += 8) plank(g, x, wy, 2.4, wh, ['#3a2a1e', '#261a12', '#120c08'], r);
    plank(g, wx - 4, wy + wh / 2 - 1, ww + 8, 3, ['#3a2a1e', '#261a12', '#120c08'], r);
    // ---- The blade rack on the wall by the cabinet: finished swords in plain wood, laid on pegs. ----
    for (const y of [-118, -98, -78]) {
      for (const x of [604, 664]) plank(g, x, y, 4, 6, WOOD, r);
      outlined(g, hg(g, 600, 672, '#c8b48a', '#e4d6b4', '#a8946a'), () => g.roundRect(598, y - 4, 76, 5, 2.4), 0.9);
      ln(g, '#6a5a3a', 1, 622, y - 4, 622, y + 1);
    }
  });
  // ---- The side walls, carried back from the cut front to the back wall: plaster, the wainscot, the frame; the street door on the left. ----
  for (const [x, dir] of [[LW, 1], [RW, -1]]) {
    const q = (y0, y1, z0, z1) => [P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0)];
    poly(g, PLASTER[2], q(-H, 0, ZF, ZB), 0);
    poly(g, '#2a1d14', q(-64, 0, ZF, ZB), 0);
    for (let z = ZF; z < ZB; z += 8) {
      const [a, b] = [P(x, -64, z), P(x, 0, z)];
      ln(g, 'rgba(0,0,0,.35)', 0.8, a[0], a[1], b[0], b[1]);
    }
    // Turning away from the light: the walls darker than the back.
    poly(g, 'rgba(8,10,16,.32)', q(-H, 0, ZF, ZB), 0);
    for (const z of [ZF + 2, 24, ZB - 2]) {
      const [a, b] = [P(x, -H, z), P(x, 0, z)];
      ln(g, INK, 5, a[0], a[1], b[0], b[1]);
      ln(g, WOOD[1], 3.4, a[0], a[1], b[0], b[1]);
    }
    for (const y of [-H, -150, -70]) {
      const [a, b] = [P(x, y, ZF), P(x, y, ZB)];
      ln(g, INK, 4.4, a[0], a[1], b[0], b[1]);
      ln(g, WOOD[1], 3, a[0], a[1], b[0], b[1]);
    }
    if (dir > 0) {
      // The street door: sliding boards, the lanterns' light through their gaps.
      const d = q(-100, 0, 8, 46);
      poly(g, '#ffb860', d, 1.4);
      g.save();
      path(g, d);
      g.clip();
      for (let z = 8; z < 46; z += 5) {
        const [a, b] = [P(x, -100, z + 0.6), P(x, 0, z + 0.6)];
        const [c2, e] = [P(x, -100, z + 4.2), P(x, 0, z + 4.2)];
        poly(g, '#3a281a', [a, c2, e, b], 0);
      }
      g.restore();
      const [t0, t1] = [P(x, -106, 4), P(x, -106, 50)];
      ln(g, INK, 6, t0[0], t0[1], t1[0], t1[1]);
      ln(g, WOOD[0], 4, t0[0], t0[1], t1[0], t1[1]);
    }
  }
  // ---- The floor: beaten earth from the back wall to the cut front, stones under the trough, the hearth's scorch, the master's mat. ----
  const fq = [P(LW, 0, ZB), P(RW, 0, ZB), P(RW, 0, ZF), P(LW, 0, ZF)];
  poly(g, vg(g, P(0, 0, ZB)[1], P(0, 0, ZF)[1], EARTH[2], EARTH[1], EARTH[0]), fq, 0);
  g.save();
  path(g, fq);
  g.clip();
  for (let k = 0; k < 90; k++) {
    const z = ZF + r() * (ZB - ZF);
    const [x, y] = P(LW + r() * (RW - LW), 0, z);
    ell(g, r() < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(160,150,140,.08)', x, y, 5 + r() * 14, 0.8 + r() * 1.6);
  }
  // Scorch and charcoal dust round the hearth, scale round the anvil.
  for (const [x, rx2, a] of [[hx, 110, 0.5], [S.anvil, 50, 0.35]]) {
    const [cx, cy] = P(x, 0, 20);
    ell(g, `rgba(10,8,6,${a})`, cx, cy, rx2, 9);
  }
  for (let k = 0; k < 30; k++) {
    const [x, y] = P(S.anvil - 50 + r() * 100, 0, -10 + r() * 30);
    g.fillStyle = 'rgba(90,96,108,.5)';
    g.fillRect(x, y, 1.6, 0.8);
  }
  // Flat stones under the trough.
  for (let i = 0; i < 4; i++) {
    const x0 = S.trough - 56 + i * 28;
    poly(g, i % 2 ? '#56534e' : '#4e4b46', [P(x0 + 1, 0, 50), P(x0 + 27, 0, 50), P(x0 + 27, 0, 8), P(x0 + 1, 0, 8)], 0.8);
  }
  // His straw mat.
  poly(g, vg(g, -6, 6, '#b8a068', '#8a7444'), [P(S.master - 26, 0, 10), P(S.master + 30, 0, 10), P(S.master + 30, 0, -10), P(S.master - 26, 0, -10)], 1);
  for (let k = -24; k < 30; k += 4) {
    const [a, b] = [P(S.master + k, 0, 10), P(S.master + k, 0, -10)];
    ln(g, 'rgba(80,60,30,.45)', 0.7, a[0], a[1], b[0], b[1]);
  }
  g.restore();
  // The front edge: its lit lip, the earth cut below it.
  const [fl0, fl1] = [P(LW, 0, ZF), P(RW, 0, ZF)];
  g.fillStyle = vg(g, fl0[1], fl0[1] + 30, '#2a2622', '#0c0a08');
  g.fillRect(fl0[0], fl0[1], fl1[0] - fl0[0], 30);
  ln(g, 'rgba(210,190,160,.28)', 1, fl0[0], fl0[1] + 0.5, fl1[0], fl1[1] + 0.5);
  // ---- The props, back to front. ----
  // Charcoal heaped in two hooped tubs against the back wall by the cabinet.
  for (const [x, z, w, hgt] of [[606, 42, 34, 26], [638, 26, 30, 22]]) {
    block(g, x, x + w, -hgt, 0, z, z + 14, { front: (gg) => vg(gg, -hgt, 0, '#6a4a30', '#3a2818'), top: '#14100c', side: '#2a1c12' }, (gg) => {
      for (let k = 6; k < w; k += 7) ln(gg, 'rgba(0,0,0,.35)', 0.8, x + k, -hgt + 2, x + k, -2);
      for (const y of [-hgt + 4, -6]) outlined(gg, vg(gg, y, y + 3, STEEL[1], STEEL[2]), () => gg.rect(x - 1, y, w + 2, 3), 0.6);
    });
    for (let k = 0; k < 16; k++) {
      const [cx, cy] = P(x + 3 + hash(k + x) * (w - 6), -hgt - 2 - hash(k * 2 + x) * 4, z + 2 + hash(k * 3 + x) * 10);
      ell(g, k % 3 ? '#1e1a18' : '#2e2a28', cx, cy, 2.6, 1.8);
      ell(g, 'rgba(150,160,180,.25)', cx - 0.6, cy - 0.8, 1, 0.5);
    }
  }
  // The floor lamp by the door.
  const lx = 64;
  block(g, lx - 8, lx + 8, -42, -6, 30, 40, { front: (gg) => vg(gg, -42, -6, '#fff0c0', '#f0b860'), top: '#3a2a1c', side: '#c08840' }, (gg) => {
    for (const x of [lx - 8, lx + 6]) plank(gg, x, -46, 2.4, 46, WOOD, r);
    ln(gg, 'rgba(90,60,30,.6)', 0.8, lx, -42, lx, -6);
  });
  // The box bellows: a long chest of planks, its lid seen from above, the piston's slot and rod out of its right end.
  const bx0 = S.bellows - 48;
  const bx1 = S.bellows + 42;
  block(g, bx0, bx1, -58, 0, 14, 46, { front: (gg) => vg(gg, -58, 0, '#6a4a32', '#3a281a'), top: (gg) => vg(gg, P(0, -58, 46)[1], P(0, -58, 14)[1], '#4a3424', '#6a4c34'), side: '#2e2016' }, (gg) => {
    for (let x = bx0 + 12; x < bx1; x += 15) ln(gg, 'rgba(0,0,0,.35)', 0.8, x, -56, x, -2);
    for (const y of [-46, -14]) {
      outlined(gg, vg(gg, y, y + 5, '#2a2c32', '#121418'), () => gg.rect(bx0 - 1, y, bx1 - bx0 + 2, 5), 0.9);
      for (let x = bx0 + 6; x < bx1; x += 14) ell(gg, '#6a6e78', x, y + 2.5, 1.2, 1.2);
    }
    outlined(gg, '#100a06', () => gg.rect(bx1 - 22, -36, 18, 8), 0.9);
    ln(gg, 'rgba(255,220,170,.18)', 1, bx0, -57, bx1, -57);
  });
  // The air pipe from the bellows into the hearth's side, low.
  plane(g, 26, () => {
    outlined(g, vg(g, -24, -14, '#5a4a40', '#2a2420'), () => g.rect(bx1, -24, S.hearth - 60 - bx1, 10), 1.1);
    for (const x of [bx1 + 10, S.hearth - 70]) outlined(g, '#2a2c32', () => g.rect(x, -26, 4, 14), 0.8);
  });
  // The flue up through the dark, then the hood: clay over a frame, banded, blackened, a rope across its mouth.
  block(g, hx - 18, hx + 18, -H - 60, -176, 30, 44, { front: (gg) => vg(gg, -H - 60, -176, '#1a1410', '#3a2a20'), top: '#140e0a', side: '#120c08' });
  const hood = (z) => [P(hx - 56, -112, z), P(hx + 56, -112, z), P(hx + 20, -176, z), P(hx - 20, -176, z)];
  // Its side toward the middle, then its face.
  {
    const s = hx + 56 < VX ? 1 : -1;
    const [a, b, c2, d] = [P(hx + 56 * s, -112, 20), P(hx + 56 * s, -112, 50), P(hx + 20 * s, -176, 50), P(hx + 20 * s, -176, 20)];
    poly(g, '#3a2418', [a, b, c2, d], 1.2);
  }
  poly(g, vg(g, P(0, -176, 20)[1], P(0, -112, 20)[1], '#2a1a12', CLAY[1], CLAY[0]), hood(20), 1.6);
  g.save();
  path(g, hood(20));
  g.clip();
  plane(g, 20, () => {
    for (let y = -168; y < -112; y += 12) {
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(hx - 60, y, 120, 1.4);
      g.fillStyle = 'rgba(255,220,180,.07)';
      g.fillRect(hx - 60, y + 1.4, 120, 1);
    }
    for (let k = 0; k < 6; k++) {
      const x = hx - 40 + r() * 80;
      ln(g, 'rgba(30,14,8,.45)', 0.8, x, -170, x + (r() - 0.5) * 10, -150, x + (r() - 0.5) * 14, -130);
    }
    g.fillStyle = vg(g, -176, -140, 'rgba(10,6,4,.7)', 'rgba(10,6,4,0)');
    g.fillRect(hx - 60, -180, 120, 40);
    // Two iron hoops round it.
    for (const y of [-160, -124]) {
      const half = 20 + ((y + 176) / 64) * 36;
      outlined(g, vg(g, y, y + 4, STEEL[1], STEEL[2]), () => g.rect(hx - half, y, half * 2, 4), 0.9);
    }
  });
  g.restore();
  plane(g, 18, () => rope(g, hx - 70, hx + 70, -110, 18));
  // The hearth: a low box of red clay, its top a trough of coals seen from above (drawSmithyOver lights them), soot down its face.
  block(g, hx - 62, hx + 62, -44, 0, 8, 54, {
    front: (gg) => vg(gg, -44, 0, CLAY[0], CLAY[1], CLAY[2]),
    top: (gg) => vg(gg, P(0, -44, 54)[1], P(0, -44, 8)[1], '#5a3422', '#8a5034'),
    side: '#4a2818',
  }, (gg) => {
    for (const y of [-32, -20, -8]) {
      gg.fillStyle = 'rgba(0,0,0,.2)';
      gg.fillRect(hx - 62, y, 124, 1.4);
      gg.fillStyle = 'rgba(255,220,180,.08)';
      gg.fillRect(hx - 62, y + 1.4, 124, 1);
    }
    for (let k = 0; k < 7; k++) {
      const x = hx - 54 + r() * 108;
      ln(gg, 'rgba(30,14,8,.5)', 0.8, x, -42 + r() * 8, x + (r() - 0.5) * 8, -28 + r() * 10, x + (r() - 0.5) * 14, -14 + r() * 8);
    }
    gg.fillStyle = vg(gg, -44, -26, 'rgba(14,8,6,.65)', 'rgba(14,8,6,0)');
    gg.fillRect(hx - 62, -44, 124, 18);
    // The tuyere's mouth on the left end, where the pipe goes in.
    outlined(gg, '#140a06', () => gg.rect(hx - 62, -22, 8, 8), 0.8);
  });
  // The coal bed in the top: a dark trough the live fire fills.
  poly(g, '#1a0c06', [P(hx - 48, -44, 46), P(hx + 48, -44, 46), P(hx + 48, -44, 16), P(hx - 48, -44, 16)], 1);
  // The quench trough: planks banded in iron, its water seen from above.
  const t0 = S.trough - 46;
  const t1 = S.trough + 46;
  block(g, t0, t1, -30, 0, 12, 44, { front: (gg) => vg(gg, -30, 0, '#5a402c', '#2e2016'), top: (gg) => vg(gg, P(0, -30, 44)[1], P(0, -30, 12)[1], '#3e2c1e', '#5a402c'), side: '#22170f' }, (gg) => {
    for (let x = t0 + 14; x < t1; x += 16) ln(gg, 'rgba(0,0,0,.35)', 0.8, x, -28, x, -2);
    for (const y of [-25, -9]) outlined(gg, vg(gg, y, y + 4, STEEL[1], STEEL[2]), () => gg.rect(t0 - 1, y, t1 - t0 + 2, 4), 0.8);
  });
  poly(g, vg(g, P(0, -30, 40)[1], P(0, -30, 16)[1], '#0e1620', '#1c2a38'), [P(t0 + 4, -30, 40), P(t1 - 4, -30, 40), P(t1 - 4, -30, 16), P(t0 + 4, -30, 16)], 0.8);
  // The anvil: a block of steel on a stump sunk in the floor, low; its face catching the light.
  const ax = S.anvil;
  block(g, ax - 20, ax + 20, -14, 0, -8, 8, { front: (gg) => vg(gg, -14, 0, '#5a4430', '#2a1d14'), top: '#4a3424', side: '#22170f' });
  block(g, ax - 17, ax + 17, -27, -14, -6, 6, { front: (gg) => vg(gg, -27, -14, STEEL[0], STEEL[1], STEEL[2]), top: (gg) => vg(gg, P(0, -27, 6)[1], P(0, -27, -6)[1], '#a8b2c2', '#7a8494'), side: STEEL[2] });
  // His block to sit on.
  block(g, S.master - 11, S.master + 11, -12, 0, -6, 6, { front: (gg) => vg(gg, -12, 0, '#5a4430', '#2a1d14'), top: '#6a5038', side: '#22170f' });
  // A bucket and ladle by the anvil.
  block(g, ax - 52, ax - 36, -18, 0, 4, 16, { front: (gg) => vg(gg, -18, 0, '#6a5038', '#3a2a1c'), top: '#1c2630', side: '#2a1d14' }, (gg) => ln(gg, '#3a2a1c', 1.6, ax - 46, -18, ax - 34, -32));
  // ---- The cabinet: a tall chest of iron-bound drawers in the corner, a floor (`cabinet`) at its top. ----
  const cb = S.cabinet;
  const cy = cb.y - FLOOR;
  block(g, cb.x, cb.x + cb.w, cy, 0, -14, 14, {
    front: (gg) => vg(gg, cy, 0, '#5a3a24', '#3a2414', '#24160c'),
    top: (gg) => vg(gg, P(0, cy, 14)[1], P(0, cy, -14)[1], '#3e2a1a', '#6a4a30'),
    side: (gg) => vg(gg, cy, 0, '#2a1a10', '#160e08'),
  }, (gg) => {
    // Drawers of different sizes, iron corner plates, ring pulls, a lock plate on the big one.
    const rows = [[cy + 6, 22, 2], [cy + 30, 22, 1], [cy + 54, 30, 2], [cy + 86, 36, 1]];
    for (const [y, h, n] of rows) {
      const dw = (cb.w - 8) / n;
      for (let i = 0; i < n; i++) {
        const x = cb.x + 4 + i * dw;
        outlined(gg, vg(gg, y, y + h, '#6a4628', '#4a2e18'), () => gg.rect(x + 1, y, dw - 2, h - 2), 1);
        ell(gg, '#1c1c20', x + dw / 2, y + h / 2 - 1, 3.2, 3.2);
        ell(gg, '#6a707c', x + dw / 2, y + h / 2 - 1, 2, 2);
        ell(gg, '#1c1c20', x + dw / 2, y + h / 2 - 1, 1, 1);
      }
    }
    for (const [x, y] of [[cb.x, cy], [cb.x + cb.w - 10, cy], [cb.x, -10], [cb.x + cb.w - 10, -10]]) {
      outlined(gg, vg(gg, y, y + 10, '#3a3e46', '#16181c'), () => gg.rect(x, y, 10, 10), 0.8);
      ell(gg, '#8a909c', x + 5, y + 5, 1.2, 1.2);
    }
    outlined(gg, vg(gg, cy + 60, cy + 76, '#4a4e58', '#1c1e24'), () => gg.rect(cb.x + cb.w / 2 - 8, cy + 60, 16, 16), 0.9);
    ln(gg, 'rgba(255,230,190,.2)', 1, cb.x + 1, cy + 1, cb.x + cb.w - 1, cy + 1);
  });
  // ---- The cut-away's front beam across the top: the room seen as through a doorway, its frame dark. ----
  plane(g, ZF, () => {
    plank(g, -30, -H - 64, W + 60, 22, ['#2e2016', '#1e140c', '#0e0906'], r);
    for (const x of [-30, W + 12]) plank(g, x, -H - 64, 18, H + 64 + 40, ['#2e2016', '#1e140c', '#0e0906'], r);
  });
}

// A sacred rope across x0..x1 at y, sagging, with paper zigzags hanging off it.
function rope(g, x0, x1, y, sag) {
  g.strokeStyle = INK;
  g.lineWidth = 5.4;
  g.beginPath();
  g.moveTo(x0, y);
  g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  g.stroke();
  g.strokeStyle = '#d8c890';
  g.lineWidth = 3.6;
  g.stroke();
  g.strokeStyle = 'rgba(110,90,40,.7)';
  g.lineWidth = 0.9;
  const at = (u) => [x0 + (x1 - x0) * u, y + 2 * u * (1 - u) * sag * 2];
  for (let u = 0.02; u < 0.99; u += 0.035) {
    const [x, yy] = at(u);
    g.beginPath();
    g.moveTo(x - 1.5, yy - 1.6);
    g.lineTo(x + 1.5, yy + 1.6);
    g.stroke();
  }
  for (const u of [0.2, 0.4, 0.6, 0.8]) {
    const [x, yy] = at(u);
    // Folded paper cut in a zigzag: four steps down, each set to the other side.
    for (let k = 0; k < 4; k++) {
      const ox = k % 2 ? 1.6 : -1.6;
      outlined(g, k % 2 ? '#e8e2d2' : '#f8f4ea', () => g.rect(x + ox - 1.6, yy + 2 + k * 4.4, 3.2, 4.6), 0.5);
    }
  }
}
const roomSprite = (k) => hiSprite('smithyroom2', [BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]], k, (g) => (g.translate(0, FLOOR), paintRoom(g)));

// ---------- The light map: baked once at half size, in the room's own (projected) places ----------
// The moon's shaft from the high window onto the cabinet's top: its four corners, room-local.
const WIN = () => [P(616, -214, ZB), P(666, -214, ZB)];
const SHAFT = () => {
  const [a, b] = WIN();
  const cb = S.cabinet;
  return [a, b, P(cb.x + cb.w + 6, cb.y - FLOOR, 0), P(cb.x - 4, cb.y - FLOOR, 0)];
};
let light = null;
function bakeLight() {
  if (light) return light;
  const k = 0.5;
  light = canvas(Math.ceil(BOX[2] * k), Math.ceil(BOX[3] * k));
  const g = light.getContext('2d');
  g.scale(k, k);
  g.translate(-BOX[0], -BOX[1]);
  // The room's own dark, cool.
  g.fillStyle = 'rgb(92,90,110)';
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'lighter';
  const [hx, hy] = P(S.hearth, -44, 30);
  glow(g, '255,140,60', hx, hy - 20, 230, 0.85, 150);
  glow(g, '240,110,50', hx, hy - 60, 380, 0.5, 230);
  glow(g, '255,170,90', hx, 0, 300, 0.55, 30);
  glow(g, '255,170,90', S.anvil, -20, 150, 0.45, 70);
  // The shrine's lamp, the floor lamp, the door's street light.
  const [sx, sy] = P(S.shrine + 22, -196, ZB);
  glow(g, '255,200,130', sx, sy, 60, 0.55, 50);
  const [lx, ly] = P(64, -24, 35);
  glow(g, '255,196,130', lx, ly, 90, 0.6, 70);
  const [dx, dy] = P(LW, -50, 27);
  glow(g, '255,180,100', dx + 20, dy, 70, 0.55, 70);
  // The moon: cold down its shaft, a pool on the cabinet's top.
  g.fillStyle = 'rgba(110,130,200,.55)';
  path(g, SHAFT());
  g.fill();
  const cb = S.cabinet;
  glow(g, '150,170,230', cb.x + cb.w / 2, cb.y - FLOOR - 4, 50, 0.6, 14);
  return light;
}

// The near dark: the corners down, the top black.
let near = null;
function nearSprite() {
  if (near) return near;
  near = canvas(Math.ceil(BOX[2] / 2), Math.ceil(BOX[3] / 2));
  const g = near.getContext('2d');
  g.scale(0.5, 0.5);
  g.translate(-BOX[0], -BOX[1]);
  const v = g.createRadialGradient(W / 2, -H / 2, H * 0.45, W / 2, -H / 2, W * 0.64);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = v;
  g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  return near;
}

// ---------- The people ----------
// Ikkan: white work robe, black cap of his craft, grey brows, sleeves tied back; on his block facing the anvil (left).
const IKKAN = { robe: ['#ece6d6', '#aaa290'], sash: '#2a2622', hair: 'crop', hc: '#c4c0b8', brow: 'grey', lines: true, tasuki: '#3a3632', skin: '#d29e72', face: 'focus', w: 1.06 };
// His apprentice: indigo, a twisted towel round his head, legs bare to the knee.
const BOY = { short: true, legs: '#2a2e38', robe: ['#3d5d86', '#22344e'], sash: '#c9a25e', hair: 'hachi', band: '#e6dfcc', hc: '#1c1916', tasuki: '#b8402e', skin: '#e4b48a', h: 0.96 };

// A body drawn once per pose and kept (bodies are dear), at the room's pixels.
function bodySprite(key, k, paint) {
  return hiSprite(`smb|${key}`, [-40, -80, 80, 86], k, paint);
}
// The master: u is his hammer's lift 0 (on the steel) to 1 (raised).
const masterFrames = 5;
function masterSprite(k, fr) {
  const u = fr / (masterFrames - 1);
  return bodySprite(`m${fr}`, k, (g) => {
    g.scale(-1, 1);
    // Far hand holds the tongs to the anvil, near hand the small hammer.
    folkBody(g, 'smith', IKKAN, 0, 'sit', NOP, { hands: [[16, -14], [12 - u * 3, -20 - u * 12]], face: 'focus', lean: 0.18 });
    ln(g, '#1a1a1c', 2, 16, -14, 40, -20);
    const hx = 12 - u * 3;
    const hy = -20 - u * 12;
    ln(g, '#5a3e28', 2.2, hx, hy, hx + 14, hy + 2 - u * 6);
    outlined(g, '#4a4c52', () => g.rect(hx + 12, hy - 3 - u * 6, 6, 9), 0.9);
    // The black cap of his craft, tall, folded.
    g.save();
    g.translate(1, -55);
    outlined(g, '#16161a', () => {
      g.moveTo(-7, 3);
      g.quadraticCurveTo(-7, -6, -2, -12);
      g.lineTo(5, -11);
      g.quadraticCurveTo(7, -3, 7, 3);
      g.quadraticCurveTo(0, 5, -7, 3);
      g.closePath();
    }, 1.1);
    ln(g, 'rgba(200,210,230,.25)', 1, -3, -8, 3, -9.5);
    g.restore();
  });
}
// The apprentice at the bellows' rod (left of him), facing left: u 0 the rod in, 1 out.
const boyFrames = 6;
function boySprite(k, fr) {
  const u = 0.5 - 0.5 * Math.cos((fr / boyFrames) * TAU);
  return bodySprite(`b${fr}`, k, (g) => {
    g.scale(-1, 1);
    const hx = 16 + u * 10;
    folkBody(g, 'boy', BOY, 0, 'stand', NOP, { hands: [[hx, -22], [hx + 2, -21]], lean: 0.18 - u * 0.12, face: 'focus' });
  });
}

// ---------- The chests on the cabinet (`own`: the room draws them) ----------
// The armour's: a long chest in black lacquer, its corners and lock in brass, a crest in gold on the lid, a red cord round it. Open: the
// lid thrown back, gold light inside.
function lacquerChest(g, x, y, open) {
  const w = 40;
  const h = 20;
  const x0 = x - w / 2;
  const top = y - h;
  block(g, x0, x0 + w, top, y, -8, 8, {
    front: (gg) => vg(gg, top, y, '#2a2a30', '#141418', '#08080a'),
    top: open ? '#1a0e06' : (gg) => vg(gg, P(0, top, 8)[1], P(0, top, -8)[1], '#1c1c22', '#3a3a44'),
    side: '#0c0c0e',
  }, (gg) => {
    // Brass at the corners, a lock plate, the lacquer's shine.
    for (const [cx, cy] of [[x0, top], [x0 + w - 7, top], [x0, y - 7], [x0 + w - 7, y - 7]]) outlined(gg, vg(gg, cy, cy + 7, '#e8c870', '#9a7a30'), () => gg.rect(cx, cy, 7, 7), 0.7);
    outlined(gg, vg(gg, top + 6, top + 16, '#e8c870', '#9a7a30'), () => gg.roundRect(x - 4, top + 6, 8, 9, 2), 0.8);
    ell(gg, '#3a2a10', x, top + 11, 1, 2);
    ln(gg, 'rgba(255,255,255,.18)', 1, x0 + 3, top + 2, x0 + w - 4, top + 2);
    // The cord.
    if (!open) {
      ln(gg, '#a8281e', 2, x0 + 12, top, x0 + 12, y);
      ln(gg, '#a8281e', 2, x0 + w - 12, top, x0 + w - 12, y);
      ell(gg, '#c83a2a', x0 + w - 12, y - 4, 2.2, 3);
    }
  });
  if (open) {
    // The lid up and back, gold inside.
    plane(g, 8, () => {
      outlined(g, vg(g, top - 18, top, '#3a3a44', '#16161a'), () => g.rect(x0, top - 16, w, 16), 1.2);
      ell(g, '#d8b04a', x, top - 8, 4, 4);
    });
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,210,120', x, top - 2, 24, 0.5, 10);
    g.globalCompositeOperation = 'source-over';
  } else {
    // The crest on the lid: three blades in a ring, in gold.
    const [cx, cy] = P(x, top, 0);
    g.strokeStyle = '#d8b04a';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(cx, cy, 5, 2.4, 0, 0, TAU);
    g.stroke();
    for (const a of [0, 2.1, 4.2]) ln(g, '#d8b04a', 0.9, cx, cy, cx + Math.cos(a) * 4, cy + Math.sin(a) * 1.9);
  }
}
// The coins': a little money box of dark wood bound in iron, a slot in its lid. Open: coins catching the light.
function moneyBox(g, x, y, open) {
  const w = 18;
  const h = 13;
  const x0 = x - w / 2;
  const top = y - h;
  block(g, x0, x0 + w, top, y, -6, 6, { front: (gg) => vg(gg, top, y, '#5a3a22', '#2e1c10'), top: open ? '#120a06' : '#3e2818', side: '#1c1008' }, (gg) => {
    for (const yy of [top + 2, y - 4]) outlined(gg, vg(gg, yy, yy + 2.6, '#5a5e68', '#22252a'), () => gg.rect(x0, yy, w, 2.6), 0.6);
    ell(gg, '#8a909c', x, top + h / 2, 1.4, 1.4);
  });
  if (open) {
    for (let k = 0; k < 7; k++) {
      const [cx, cy] = P(x - 6 + (k % 4) * 4, top - 1 - Math.floor(k / 4) * 2, (k % 3) - 1);
      ell(g, '#e8c870', cx, cy, 2, 1);
    }
  } else {
    const [a, b] = [P(x - 5, top, 0), P(x + 5, top, 0)];
    ln(g, '#0a0604', 1.4, a[0], a[1], b[0], b[1]);
  }
}

// ---------- Live ----------
function tongue(g, x, y, w, h, lean, c) {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w * 0.6 + lean * 0.4, y - h * 0.6, x + lean, y - h);
  g.quadraticCurveTo(x + w * 0.6 + lean * 0.4, y - h * 0.6, x + w, y);
  g.closePath();
  g.fill();
}

// The steel: a bar on the anvil, in the coals, or held up; its heat 0 (dark) to 1 (white).
function steelColor(h) {
  if (h < 0.3) return [`rgb(${60 + h * 300},${40 + h * 40},${36})`, 0];
  if (h < 0.6) return [`rgb(${200 + (h - 0.3) * 160},${60 + (h - 0.3) * 220},30)`, (h - 0.3) * 2];
  if (h < 0.85) return [`rgb(255,${126 + (h - 0.6) * 380},${40 + (h - 0.6) * 200})`, 0.6 + (h - 0.6)];
  return [`rgb(255,${220 + (h - 0.85) * 200},${90 + (h - 0.85) * 900})`, 1];
}
function drawSteel(g, x, y, ang, heat, len = 34) {
  const [c, glowK] = steelColor(heat);
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  if (glowK > 0) {
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,150,60', len / 2, 0, len * 0.8, 0.35 * glowK, 14);
    g.globalCompositeOperation = 'source-over';
  }
  outlined(g, c, () => {
    g.moveTo(0, -1.4);
    g.lineTo(len - 5, -1.8);
    g.quadraticCurveTo(len, -0.6, len + 2, 1.4);
    g.lineTo(0, 1.6);
    g.closePath();
  }, 0.9);
  g.restore();
}

// The shadows the fire throws: on the floor, long and away from the hearth; up the back wall, tall and soft. x: who, in the room.
function fireShadow(g, x, h, k = 1) {
  const d = x - S.hearth;
  const dir = Math.sign(d) || 1;
  const len = clamp(Math.abs(d) * 0.35, 14, 120);
  g.fillStyle = `rgba(6,4,4,${(0.5 * k).toFixed(3)})`;
  g.beginPath();
  g.ellipse(x + (dir * len) / 2, 2, len / 2 + 8, 3.4, 0, 0, TAU);
  g.fill();
  // Up the wall: a grown, soft figure where the light would throw it.
  const wx = x + d * 0.55;
  const [px, py] = P(wx, -h * 1.5, ZB);
  const [, fy] = P(wx, 0, ZB);
  const grd = g.createLinearGradient(0, py, 0, fy);
  grd.addColorStop(0, 'rgba(6,4,4,0)');
  grd.addColorStop(0.3, `rgba(6,4,4,${(0.34 * k).toFixed(3)})`);
  grd.addColorStop(1, `rgba(6,4,4,${(0.16 * k).toFixed(3)})`);
  g.fillStyle = grd;
  g.beginPath();
  g.ellipse(px, (py + fy) / 2, 10 + Math.abs(d) * 0.03, (fy - py) / 2, 0, 0, TAU);
  g.fill();
}

// The cat on the hearth's warm lip: asleep, breathing, the tail's tip moving; startled up for a moment by a strike.
function drawCat(g, x, y, now, startled) {
  const breathe = Math.sin(now / 900) * 0.6;
  const up = startled > 0 ? Math.sin(Math.min(1, startled) * Math.PI) : 0;
  g.save();
  g.translate(x, y - up * 6);
  outlined(g, '#2a2420', () => g.ellipse(0, -5 - breathe * 0.3, 11, 5.4 + breathe * 0.4, 0, 0, TAU), 1);
  outlined(g, '#2a2420', () => g.arc(-9, -7 - up * 4, 4.4, 0, TAU), 1);
  for (const dx of [-12, -7]) {
    outlined(g, '#2a2420', () => {
      g.moveTo(dx - 1.6, -10 - up * 4);
      g.lineTo(dx, -14.6 - up * 5);
      g.lineTo(dx + 1.6, -10 - up * 4);
      g.closePath();
    }, 0.8);
  }
  if (up > 0.3) {
    ell(g, '#d8c050', -10.6, -7.6 - up * 4, 0.8, 0.8);
    ell(g, '#d8c050', -7.6, -7.6 - up * 4, 0.8, 0.8);
  } else ln(g, '#0a0806', 0.7, -11.6, -7, -9.6, -7);
  const flick = Math.sin(now / 700) * 3;
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(9, -3);
  g.quadraticCurveTo(15, -2, 12 + flick, -8 - up * 6);
  g.stroke();
  g.strokeStyle = '#2a2420';
  g.lineWidth = 2;
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = 'rgba(255,170,90,.18)';
  g.beginPath();
  g.ellipse(-2, -8, 8, 2, 0, 0, TAU);
  g.fill();
  g.restore();
}

// Where the film says things are (createStrike sets it while it plays).
let film = null;

// camp: the room's state; you: [x, y] or null.
export function drawSmithyRoom(g, road, view, now, quality, camp, you) {
  const rx = road.shop.room.x;
  const k = Math.min(3, Math.round(quality * SMITHY_ZOOM * 2) / 2);
  g.fillStyle = '#030202';
  g.fillRect(view.l - 30, view.t - 30, view.w + 60, view.h + 60);
  stamp(g, roomSprite(k), rx);
  const st = film?.state(now);
  g.save();
  g.translate(rx, FLOOR);
  // The fire's shadows of everyone, before anyone stands on them.
  fireShadow(g, S.boy, 50);
  fireShadow(g, S.master, 40);
  if (you && you[1] > FLOOR - 30) fireShadow(g, you[0] - rx, 52);
  // The cat on the hearth's front-right corner.
  // On the bellows' lid, warm from the hearth beside it (never on the coals).
  const [catX, catY] = P(S.bellows - 14, -58, 30);
  drawCat(g, catX, catY, now, st?.startle ? (now - st.startle) / 500 : 0);
  // The chests on the cabinet.
  (road.chests ?? []).forEach((c, i) => {
    if (!c.own || c.x < rx || c.x > rx + W) return;
    (c.coins ? moneyBox : lacquerChest)(g, c.x - rx, c.y - FLOOR, !!camp?.cs?.[i]);
  });
  g.restore();
  // The apprentice pumps on his own, harder when the film has you pumping.
  const pump = st?.pump ?? (Math.sin(now / 520) > 0.2 ? (now / 900) % 1 : 0);
  const bf = Math.floor(pump * boyFrames) % boyFrames;
  stamp(g, boySprite(k, bf), rx + S.boy, FLOOR);
  // The rod he's working, out of the bellows' right end.
  const hu = 0.5 - 0.5 * Math.cos((bf / boyFrames) * TAU);
  ln(g, INK, 4.2, rx + S.bellows + 30, FLOOR - 30, rx + S.boy - 14 - hu * 10, FLOOR - 22);
  ln(g, '#7a5a38', 2.4, rx + S.bellows + 30, FLOOR - 30, rx + S.boy - 14 - hu * 10, FLOOR - 22);
  // The master: tapping now and then while he waits; the film drives him while it plays.
  const tap = st?.tap ?? (Math.max(0, Math.sin(now / 260)) * (Math.sin(now / 4000) > 0.3 ? 1 : 0));
  stamp(g, masterSprite(k, Math.round(clamp(tap, 0, 1) * (masterFrames - 1))), rx + S.master, FLOOR - 2);
  // The steel: on the anvil while he works it, in the coals while it heats, up and into the trough to quench.
  const steel = st?.steel ?? { at: 'anvil', heat: 0.22 + 0.05 * Math.sin(now / 900) };
  if (steel.at === 'anvil') drawSteel(g, rx + S.anvil - 18, FLOOR - 27.5, -0.03, steel.heat);
  else if (steel.at === 'coals') {
    const [cx, cy] = P(S.hearth - 22, -44, 30);
    drawSteel(g, rx + cx, FLOOR + cy, 0, steel.heat);
  } else if (steel.at === 'air') drawSteel(g, steel.x, steel.y, steel.a, steel.heat);
}

export function drawSmithyOver(g, road, view, now) {
  const t = now / 1000;
  const rx = road.shop.room.x;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(bakeLight(), rx + BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]);
  g.globalCompositeOperation = 'source-over';
  const st = film?.state(now);
  // The fire breathes with the bellows: brighter on each push, hotter while the film has you pumping.
  const pump = st?.pump ?? (Math.sin(now / 520) > 0.2 ? (now / 900) % 1 : 0);
  const push = Math.max(0, Math.sin(pump * TAU));
  const heat = (st?.fire ?? 0.5) * 0.6 + push * 0.4;
  g.save();
  g.translate(rx, FLOOR);
  // The coals in the hearth's top, seen from above: a bed of embers, brighter on each push.
  const bed = [P(S.hearth - 46, -44, 44), P(S.hearth + 46, -44, 44), P(S.hearth + 46, -44, 18), P(S.hearth - 46, -44, 18)];
  g.save();
  path(g, bed);
  g.clip();
  const [bx, by] = P(S.hearth, -44, 30);
  const bedGlow = g.createRadialGradient(bx, by, 2, bx, by, 60);
  bedGlow.addColorStop(0, `rgba(255,${200 + Math.round(heat * 40)},120,1)`);
  bedGlow.addColorStop(0.5, 'rgba(240,110,40,1)');
  bedGlow.addColorStop(1, 'rgba(120,30,10,1)');
  g.fillStyle = bedGlow;
  g.fillRect(bx - 60, by - 20, 120, 40);
  for (let i = 0; i < 46; i++) {
    const [x, y] = P(S.hearth - 44 + hash(i + 3) * 88, -44, 19 + hash(i) * 24);
    const w = 3.4 + hash(i + 7) * 3;
    const hh = 1.4 + hash(i + 8) * 0.9;
    const a = hash(i + 9) * 0.8;
    const lit = 0.5 + 0.5 * Math.sin(t * (1.2 + hash(i) * 2) + i * 2.3);
    ell(g, '#1c0c06', x, y, w, hh, a);
    // Its edge catching the fire under it.
    g.strokeStyle = `rgba(255,${140 + Math.round(lit * 80)},60,${(0.35 + lit * 0.4 + heat * 0.2).toFixed(2)})`;
    g.lineWidth = 0.8;
    g.beginPath();
    g.ellipse(x, y, w, hh, a, 0, TAU);
    g.stroke();
  }
  g.restore();
  const [hx, top] = P(S.hearth, -44, 30);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,140,60', hx, top - 10, 150 + heat * 90, 0.2 + heat * 0.22, 90);
  glow(g, '255,190,110', hx, top, 60, 0.42 + heat * 0.3, 12);
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) {
    const x = hx + (i - 3) * 12;
    const f = (0.6 + 0.4 * Math.sin(t * (8 + i * 1.7) + i * 2)) * (0.7 + heat * 0.8);
    const lean = Math.sin(t * 4 + i * 1.3) * 2;
    tongue(g, x, top, 6, 16 * f, lean, '#e8541a');
    tongue(g, x, top, 4, 11 * f, lean * 0.8, '#ff9a2e');
    tongue(g, x, top, 2, 6 * f, lean * 0.5, '#ffe28a');
  }
  // Sparks up into the hood, more on each push.
  for (let i = 0; i < 10 + Math.round(heat * 10); i++) {
    const u = (t * (0.6 + hash(i) * 0.5) + hash(i + 9)) % 1;
    g.fillStyle = `rgba(255,${170 + Math.round(hash(i + 3) * 70)},80,${((1 - u) * 0.9).toFixed(2)})`;
    g.fillRect(hx + (hash(i + 5) - 0.5) * 70 + Math.sin(t * 3 + i) * 5, top - 4 - u * 60, 1.5, 1.5);
  }
  // Smoke drawn up into the hood's mouth, thin.
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.25 + i / 5) % 1;
    g.fillStyle = `rgba(60,54,52,${(0.08 * Math.sin(u * Math.PI)).toFixed(3)})`;
    g.beginPath();
    g.arc(hx + Math.sin(t * 0.8 + i * 1.7) * (6 + u * 10), top - 14 - u * 50, 5 + u * 10, 0, TAU);
    g.fill();
  }
  // The moon down its shaft: a cold sheen, motes turning in it.
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(120,140,200,.08)';
  path(g, SHAFT());
  g.fill();
  g.globalCompositeOperation = 'source-over';
  const [s0, s1, s2] = SHAFT();
  for (let i = 0; i < 10; i++) {
    const u = (t / (9 + hash(i) * 6) + hash(i + 2)) % 1;
    const v = hash(i * 3.1);
    const x = lerp(lerp(s0[0], s1[0], v), lerp(s2[0], s1[0], v * 0.3) - 30 * (1 - v), u);
    const y = lerp(s0[1], s2[1], u);
    g.fillStyle = '#e2ecff';
    g.globalAlpha = Math.sin(u * Math.PI) * 0.45;
    g.fillRect(x, y, 1.4, 1.4);
  }
  g.globalAlpha = 1;
  // The fire shivering on the trough's water.
  for (let i = 0; i < 5; i++) {
    const [x, y] = P(S.trough - 30 + i * 13 + Math.sin(t * 1.3 + i) * 3, -30, 22 + (i % 2) * 8);
    g.fillStyle = `rgba(255,${150 + i * 12},80,${(0.25 + 0.2 * Math.sin(t * 3 + i * 1.7) * (0.5 + heat)).toFixed(2)})`;
    g.fillRect(x - 4, y, 8 + Math.sin(t * 2 + i) * 2, 0.9);
  }
  // Strike sparks off the anvil (the film's, or the master's own taps), bouncing once on the floor.
  for (const s of st?.sparks ?? []) {
    const a = (now - s.at) / 520;
    if (a < 0 || a > 1) continue;
    for (let i = 0; i < s.n; i++) {
      const ang = -Math.PI * (0.12 + hash(i + s.at) * 0.76);
      const d = a * (30 + hash(i * 3 + s.at) * 60);
      let y = -28 + Math.sin(ang) * d + a * a * 60;
      if (y > -1) y = -1 - (y + 1) * 0.3;
      g.fillStyle = `rgba(255,${200 + Math.round(hash(i) * 50)},120,${(1 - a).toFixed(2)})`;
      g.fillRect(S.anvil - 6 + Math.cos(ang) * d, y, 1.8, 1.8);
    }
  }
  // Steam off the trough after a quench.
  if (st?.steam) {
    const a = (now - st.steam) / 2200;
    if (a > 0 && a < 1) {
      for (let i = 0; i < 8; i++) {
        const u = (a + i / 8) % 1;
        const [x, y] = P(S.trough - 10 + Math.sin(i * 2 + a * 4) * 14, -30, 28);
        g.fillStyle = `rgba(220,214,206,${(0.22 * (1 - a) * Math.sin(u * Math.PI)).toFixed(3)})`;
        g.beginPath();
        g.arc(x, y - u * 70, 8 + u * 16, 0, TAU);
        g.fill();
      }
    }
  }
  // Motes in the hearth's light.
  for (let i = 0; i < 10; i++) {
    const u = (t / (10 + hash(i) * 7) + hash(i + 2)) % 1;
    g.fillStyle = '#ffd8a0';
    g.globalAlpha = Math.sin(u * Math.PI) * 0.5;
    g.fillRect(hx - 140 + hash(i * 3.1) * 280, -20 - u * 150, 1.4, 1.4);
  }
  g.globalAlpha = 1;
  // The shrine lamp's flame.
  const [fx, fy] = P(S.shrine + 24, -196, ZB);
  ell(g, '#ffd27a', fx, fy + Math.sin(t * 9) * 0.3, 1.4, 2.4);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,200,120', fx, fy, 16, 0.35 + 0.05 * Math.sin(t * 11), 16);
  g.globalCompositeOperation = 'source-over';
  g.restore();
  g.drawImage(nearSprite(), rx + BOX[0], FLOOR + BOX[1], BOX[2], BOX[3]);
}

// The room's camera: still, the whole room floor to the back wall's top between the bars.
export const smithyCam = (road) => ({ x: road.shop.room.x + W / 2, y: FLOOR - H / 2 - 18, z: SMITHY_ZOOM });

// ---------- The strike, played ----------
// Beats: he taps twice, you strike on the third. Windows in ms either side of the beat.
const BEAT = 560;
const ROUNDS = 6;
const GOOD = 110;
const OK = 230;
const LINES = {
  heat: 'Pump the bellows. Bring it to gold.',
  burn: 'Too hot. You’ll crack it.',
  strike: 'On my third beat. Never before.',
  quench: 'Watch the red. Wait for it.',
  clean: 'Clean. Someone taught you well.',
  good: 'It will hold. Barely.',
  scrap: 'Scrap. Pump again some other night.',
  free: 'That is worth a blade of yours. Choose one.',
};
// you: myId (the film draws you with the sledge); free: whether a clean blade still earns his free level.
export function createStrike(road, youId, free, done) {
  const rx = road.shop.room.x;
  let start = null;
  let ph = 'in';
  let phAt = 0;
  let heat = 0.25;
  let goldMs = 0;
  let burns = 0;
  let pumpAt = -1e9;
  let pumpU = 0;
  let round = 0;
  let beat0 = 0;
  let hits = [];
  let lastStrike = -1e9;
  let startleAt = 0;
  let quenchAt = 0;
  let quenchScore = 0;
  let steamAt = 0;
  const sparks = [];
  let line = null;
  let result = null;
  let ended = false;
  let lastT = 0;
  const say = (k, t) => (line = { text: LINES[k], at: t, show: Math.max(1700, 900 + LINES[k].length * 55) });
  const go = (p, t) => {
    ph = p;
    phAt = t;
  };
  const score = () => {
    const strikes = hits.reduce((a, b) => a + b, 0);
    const h = Math.max(0, 2 - burns);
    return h + strikes + quenchScore;
  };
  const self = {
    escape: true,
    quick: false,
    takesJ: true,
    tick(now) {
      start ??= now;
      const t = now - start;
      const dt = Math.min(60, t - lastT);
      lastT = t;
      film = self;
      if (ph === 'in' && t > 700) {
        go('heat', t);
        say('heat', t);
      }
      if (ph === 'heat') {
        heat = Math.max(0.15, heat - (dt / 1000) * 0.13);
        if (heat >= 0.62 && heat <= 0.86) goldMs += dt;
        if (heat > 0.97) {
          burns++;
          heat = 0.55;
          play('block');
          say('burn', t);
        }
        if (goldMs > 1500 || t - phAt > 11000) {
          go('lift', t);
          say('strike', t);
        }
      }
      if (ph === 'lift' && t - phAt > 1400) {
        go('strike', t);
        round = 0;
        beat0 = t + 300;
      }
      if (ph === 'strike') {
        const cycle = BEAT * 3 + 260;
        const r0 = beat0 + round * cycle;
        // His two taps.
        for (const b of [0, 1]) {
          const bt = r0 + b * BEAT;
          if (t >= bt && t - dt < bt) {
            play('anvil');
            sparks.push({ at: start + bt, n: 4 });
          }
        }
        // Missed the third beat altogether.
        if (t > r0 + BEAT * 2 + OK && hits.length === round) {
          hits.push(0);
          round++;
        }
        heat = Math.max(0.45, heat - (dt / 1000) * 0.03);
        if (round >= ROUNDS) {
          go('quench', t);
          say('quench', t);
          quenchAt = t + 1800 + Math.random() * 900;
        }
      }
      if (ph === 'quench') {
        // Up out of the anvil, cooling as he holds it over the trough; it reddens at quenchAt.
        heat = Math.max(0.2, 0.75 - ((t - phAt) / 1000) * 0.12);
        if (t > quenchAt + 700) {
          quenchScore = 0;
          steamAt = now;
          play('steam');
          go('result', t);
        }
      }
      if (ph === 'result' && !result) {
        const s = score();
        result = { score: s, kind: s >= 13 ? 'clean' : s >= 8 ? 'good' : 'scrap' };
        say(result.kind === 'clean' && free ? 'free' : result.kind, t + 600);
      }
      if (ph === 'result' && t - phAt > 4200 && !ended) {
        ended = true;
        film = null;
        done(result);
      }
    },
    // J: pump, strike or plunge, by what's happening.
    next(now) {
      if (start === null) return;
      const t = now - start;
      if (ph === 'heat') {
        heat = Math.min(1, heat + 0.09);
        pumpAt = t;
        play('flame');
      } else if (ph === 'strike') {
        if (t - lastStrike < 180 || hits.length > round) return;
        lastStrike = t;
        startleAt = now;
        const cycle = BEAT * 3 + 260;
        const bt = beat0 + round * cycle + BEAT * 2;
        const off = Math.abs(t - bt);
        play('anvil');
        if (t < bt - OK) {
          // Before his beat: a miss, and he says so with a look; the round goes on.
          hits.push(0);
          round++;
          sparks.push({ at: now, n: 3 });
          return;
        }
        const q = off <= GOOD ? 2 : off <= OK ? 1 : 0;
        hits.push(q);
        round++;
        sparks.push({ at: now, n: q === 2 ? 22 : q === 1 ? 12 : 4 });
      } else if (ph === 'quench') {
        const off = t - quenchAt;
        quenchScore = Math.abs(off) <= 260 ? 2 : Math.abs(off) <= 520 ? 1 : 0;
        steamAt = now;
        play('steam');
        go('result', t);
      }
    },
    skip(now) {
      // K walks away from the anvil: no blade, nothing earned.
      if (ended) return;
      ended = true;
      film = null;
      done({ score: 0, kind: 'left' });
    },
    state(now) {
      const t = start === null ? 0 : now - start;
      const pumpLive = ph === 'heat' && t - pumpAt < 360;
      if (pumpLive) pumpU = (pumpU + 0.06) % 1;
      const st = { pump: pumpLive ? pumpU : undefined, fire: ph === 'heat' ? heat : 0.5, sparks, steam: steamAt, startle: startleAt };
      if (ph === 'in' || ph === 'heat') st.steel = { at: 'coals', heat };
      else if (ph === 'lift') {
        const u = ease((t - phAt) / 1200);
        const [cx, cy] = P(S.hearth - 22, -44, 30);
        st.steel = { at: 'air', heat, x: rx + cx + (S.anvil - 18 - cx) * u, y: FLOOR + cy + (-27.5 - cy) * u - Math.sin(u * Math.PI) * 30, a: 0 };
      } else if (ph === 'strike') {
        st.steel = { at: 'anvil', heat };
        const cycle = BEAT * 3 + 260;
        const r0 = beat0 + round * cycle;
        const into = t - r0;
        // His hammer: up between beats, down on his two.
        const ph2 = ((into % BEAT) + BEAT) % BEAT;
        st.tap = into < BEAT * 2 ? 1 - Math.min(1, ph2 / 120) : 0.2;
      } else if (ph === 'quench' || ph === 'result') {
        const u = ease((t - phAt) / 900);
        const into = ph === 'result' ? 1 : 0;
        const x = rx + S.anvil - 24 + (S.trough - 60 - S.anvil + 24) * u;
        st.steel = { at: 'air', heat: ph === 'result' ? 0.12 : heat, x, y: FLOOR - 27 - Math.sin(u * Math.PI) * 26 - (1 - into) * 6 + into * 6, a: into * 0.9 };
      }
      return st;
    },
    hero(g, o, id, now) {
      if (id !== youId) return false;
      // You with the sledge by the anvil. In the strike: wound up over his two taps (the higher the nearer his beat), down hard on J,
      // a small rebound, then up again. Before it, at rest on your shoulder.
      const t = start === null ? 0 : now - start;
      const since = t - lastStrike;
      let ang;
      let dip = 0;
      if (ph === 'strike' && round < ROUNDS) {
        const cycle = BEAT * 3 + 260;
        const into = t - (beat0 + round * cycle);
        const wind = ease(clamp(into / (BEAT * 2), 0, 1));
        ang = lerp(-1.2, -2.6, wind);
      } else ang = ph === 'lift' ? lerp(-0.9, -1.2, ease((t - phAt) / 1200)) : -0.9;
      if (since >= 0 && since < 420) {
        // Down in 70 ms, the head bouncing off the steel, back up by 420.
        const down = since < 70 ? ease(since / 70) : since < 140 ? 1 - 0.12 * Math.sin(((since - 70) / 70) * Math.PI) : 1 - ease((since - 140) / 280);
        ang = lerp(ang, 0.55, down);
        dip = down;
      }
      const P0 = stand();
      P0.lean = 0.04 + dip * 0.2 - (ang < -1.6 ? 0.06 : 0);
      P0.hy += dip * 5;
      P0.feet = [{ x: 6 + dip * 2, y: 0, ang: 0, st: true }, { x: -5 - dip * 2, y: 0, ang: 0, st: true }];
      // Both hands on the haft, swung round the shoulder.
      const sx = 2;
      const sy = -36 + dip * 5;
      const nearH = [sx + Math.cos(ang) * 16, sy + Math.sin(ang) * 16];
      const far = [sx + Math.cos(ang) * 8, sy + Math.sin(ang) * 8];
      g.save();
      g.translate(rx + S.striker, FLOOR);
      sniperBody(g, { t: now, pose: P0 }, 0, 0, false, { color: o.color ?? '#ff5a4d', warm: false, cape: 'none' }, [far, nearH], null, null);
      const hx = sx + Math.cos(ang) * 40;
      const hy = sy + Math.sin(ang) * 40;
      ln(g, INK, 4, far[0] - Math.cos(ang) * 6, far[1] - Math.sin(ang) * 6, hx, hy);
      ln(g, '#7a5a38', 2.4, far[0] - Math.cos(ang) * 6, far[1] - Math.sin(ang) * 6, hx, hy);
      g.save();
      g.translate(hx, hy);
      g.rotate(ang + Math.PI / 2);
      outlined(g, vg(g, -6, 6, STEEL[0], STEEL[2]), () => g.rect(-9, -5, 18, 10), 1.2);
      ln(g, 'rgba(230,240,255,.4)', 1, -8, -4, 8, -4);
      g.restore();
      g.restore();
      return true;
    },
    camera(now) {
      if (start === null) return null;
      const t = now - start;
      const base = smithyCam(road);
      const close = { x: rx + (S.hearth + S.trough) / 2 - 20, y: FLOOR - 70, z: 2.5 };
      const out = ended ? 1 : ph === 'result' ? ease((t - phAt - 2600) / 1400) : 0;
      const into = ease(t / 900) * (1 - out);
      return { x: base.x + (close.x - base.x) * into, y: base.y + (close.y - base.y) * into, z: base.z + (close.z - base.z) * into };
    },
    front() {},
    bars(now) {
      if (start === null) return 0;
      return ease((now - start) / 500) * (ph === 'result' ? 1 - ease((now - start - phAt - 3200) / 900) : 1);
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      if (line && t >= line.at && t < line.at + line.show) drawSubtitle(g, v, MASTER, line.text, t - line.at, line.show);
      if (ph === 'heat') {
        // The heat, as the steel shows it: a thin bar, its gold band where it wants to be.
        const s = v.h / 420;
        const x = v.l + v.w * 0.5 - 70 * s;
        const y = v.t + v.h * 0.2;
        g.fillStyle = 'rgba(16,15,14,.86)';
        g.fillRect(x - 6 * s, y - 6 * s, 152 * s, 22 * s);
        g.strokeStyle = '#050505';
        g.lineWidth = 2 * s;
        g.strokeRect(x - 6 * s, y - 6 * s, 152 * s, 22 * s);
        g.fillStyle = 'rgba(176,132,74,.3)';
        g.fillRect(x + 140 * 0.62 * s, y, 140 * 0.24 * s, 10 * s);
        g.strokeStyle = '#ffd35c';
        g.lineWidth = 1.2 * s;
        g.strokeRect(x + 140 * 0.62 * s, y, 140 * 0.24 * s, 10 * s);
        g.fillStyle = steelColor(heat)[0];
        g.fillRect(x, y + 2 * s, 140 * heat * s, 6 * s);
        // How long you've held it in the gold.
        g.fillStyle = '#ffd35c';
        g.fillRect(x, y + 12 * s, 140 * Math.min(1, goldMs / 1500) * s, 2 * s);
        keycap(g, x + 160 * s, y + 5 * s, 'J', s * 0.9, 0.5 + 0.5 * (Math.sin(now / 120) > 0 ? 1 : 0.6));
      }
      if (ph === 'strike' && round < ROUNDS) {
        // The ring fills toward his third beat.
        const cycle = BEAT * 3 + 260;
        const r0 = beat0 + round * cycle;
        const u = clamp((t - r0) / (BEAT * 2), 0, 1);
        const last = hits.length > round ? hits[round] : null;
        ringPrompt(g, v, 'J', 'Strike', u, { side: 0.26, pop: last === null ? 0 : clamp((t - lastStrike) / 300, 0, 1) });
        // The round's marks so far.
        const s = v.h / 420;
        for (let i = 0; i < ROUNDS; i++) {
          const q = hits[i];
          g.fillStyle = q === undefined ? 'rgba(244,232,200,.25)' : q === 2 ? '#ffd35c' : q === 1 ? '#b0844a' : '#c8503e';
          g.beginPath();
          g.arc(v.l + v.w * 0.26 + (i - (ROUNDS - 1) / 2) * 14 * s, v.t + v.h * 0.6 + 40 * s, 4 * s, 0, TAU);
          g.fill();
        }
      }
      if (ph === 'quench') {
        const u = clamp(1 - Math.abs(t - quenchAt) / 900, 0, 1);
        ringPrompt(g, v, 'J', 'Plunge', u, { side: 0.26 });
      }
    },
    gone: () => ended,
  };
  return self;
}
