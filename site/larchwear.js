// Larchfall's villagers dressed one by one (Dec 11, Adrian: "all unique, no same faces, no cheap personality or looks, everyone detailed,
// their own clothes, bags on some, nets on some"). folk.js hands a look here when it has `top`: the same ink body (black limbs, mitten hands,
// round head, drawFace's eyes), with real clothes over it. A look (larchfolk.js LOOKS) can say:
//   skin [lit, shade] · h (height) · belly · top: tunic | vest | jerkin | bodice | coat | smock | robe · c1 (garment), c2 (shirt or blouse),
//   trim (an embroidered band) · pat: check | stripe · patch · sleeve: long | rolled | puff | fur (furc) · low: trousers | breeches | skirt,
//   lc (legs), sock, boots: tall | wrap (bc) · belt | sash · apron + apronK: bib | waist | leather · braces · mantle (fur) · shawl · scarf ·
//   cloak · gear: satchel net quiver basket coil horn flask knife pouch keys pendant herbs · soot · flour
//   hair + hc · hat + hatc (+ feather) · beard: stub | full | long | mous | chin (+ bcol) · brow: bushy | stern | kind | flat · old (lines) ·
//   freckles · rosy · scar · plaster: cheek | nose · pipe · glasses · flower
// Every shape and colour here is mine, unseen by Adrian.
import { O, TAU, INK, lerp, inked, limb, hand, shoe, headPath, drawFace, torsoPath, angOf, stand, walkPose, sniperBody, STRIDE } from './sniper.js';

const T = O.torso;
const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), r, 0, TAU);
  g.fill();
};
const line = (g, c, w, pts, dash) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (dash) g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  if (dash) g.setLineDash([]);
};
const path = (g, pts) => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const ink = (g, fill, pts, w = 1.1) => inked(g, fill, () => path(g, pts), w);
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const dk = (c, f = 0.74) => `rgb(${rgb(c).map((v) => Math.round(v * f)).join(',')})`;
const lt = (c, f = 0.25) => `rgb(${rgb(c).map((v) => Math.round(v + (255 - v) * f)).join(',')})`;
const STITCH = [0.9, 0.9];

// A cloth tube along a limb's joints (trousers, socks, boots, sleeves): ink first, the colour over it, one piece through the bend.
function cloth(g, pts, fill, w) {
  line(g, INK, w + 1.8, pts);
  line(g, fill, w, pts);
}
const at = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- Legs ----------
function legs(g, P, r, L) {
  for (const i of [1, 0]) {
    const leg = r.legs[i];
    const hp = r.hips[i];
    const near = i === 0;
    limb(g, O.limbW, [hp, leg.j, leg.e], near);
    const sh = (c) => (near ? c : dk(c, 0.72));
    const w = O.limbW;
    if (L.low === 'trousers') cloth(g, [hp, leg.j, at(leg.j, leg.e, 0.86)], sh(L.lc), w + 1.5);
    else if (L.low === 'breeches') {
      if (L.sock) cloth(g, [at(leg.j, leg.e, 0.05), at(leg.j, leg.e, 0.9)], sh(L.sock), w + 0.6);
      cloth(g, [hp, leg.j, at(leg.j, leg.e, 0.12)], sh(L.lc), w + 2);
      if (L.sock) line(g, 'rgba(0,0,0,.2)', 0.5, [at(leg.j, leg.e, 0.35), at(leg.j, leg.e, 0.36)]);
    } else if (L.low === 'skirt' && L.sock) cloth(g, [leg.j, at(leg.j, leg.e, 0.9)], sh(L.sock), w + 0.4);
    if (L.boots === 'tall') {
      const bc = sh(L.bc ?? '#3a2a1e');
      cloth(g, [at(leg.j, leg.e, 0.22), leg.e], bc, w + 1.4);
      cloth(g, [at(leg.j, leg.e, 0.18), at(leg.j, leg.e, 0.3)], near ? lt(L.bc ?? '#3a2a1e', 0.12) : bc, w + 2.4);
    } else if (L.boots === 'wrap') {
      const wc = sh(L.bc ?? '#8a7a5e');
      cloth(g, [at(leg.j, leg.e, 0.1), leg.e], wc, w + 1.1);
      const a = angOf(leg.j, leg.e);
      const n = [-Math.sin(a) * 2.6, Math.cos(a) * 2.6];
      for (const u of [0.25, 0.45, 0.65, 0.85]) {
        const p = at(leg.j, leg.e, u);
        line(g, 'rgba(30,20,12,.45)', 0.55, [[p[0] - n[0], p[1] - n[1] + 1], [p[0] + n[0], p[1] + n[1] - 1]]);
      }
    }
    shoe(g, leg.e, P.feet[i].ang || 0, near);
  }
}

// ---------- Below the waist: a skirt, or the coat's or smock's hem over the legs ----------
function hemOf(r, u) {
  const hem = r.legs.map((L) => [lerp(L.j[0], L.e[0], u), lerp(L.j[1], L.e[1], u) + 1]);
  return hem[0][0] > hem[1][0] ? [hem[0], hem[1]] : [hem[1], hem[0]];
}
function skirt(g, P, r, L, u, fill, opts = {}) {
  const [a, b] = hemOf(r, u);
  const flare = opts.flare ?? 3;
  const hl = [r.hip[0] + r.R(-O.bot - 0.3, -1)[0], r.hip[1] + r.R(-O.bot - 0.3, -1)[1]];
  const hr = [r.hip[0] + r.R(O.bot + 0.3, -1)[0], r.hip[1] + r.R(O.bot + 0.3, -1)[1]];
  const shapeP = () => {
    g.moveTo(hl[0], hl[1]);
    g.lineTo(hr[0], hr[1]);
    g.quadraticCurveTo(a[0] + flare - 0.5, lerp(hr[1], a[1], 0.6), a[0] + flare, a[1]);
    g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 1.2, b[0] - flare, b[1]);
    g.quadraticCurveTo(b[0] - flare + 0.5, lerp(hl[1], b[1], 0.6), hl[0], hl[1]);
    g.closePath();
  };
  inked(g, fill, shapeP, 1.5);
  g.save();
  g.beginPath();
  shapeP();
  g.clip();
  // Folds, the back in shade, a stripe or check, the embroidered hem.
  ell(g, 'rgba(0,0,0,.2)', b[0] - 1, lerp(hl[1], b[1], 0.6), 4.5, 14);
  if (opts.pat === 'stripe') for (let x = b[0] - 6; x < a[0] + 6; x += 2.4) line(g, 'rgba(0,0,0,.16)', 0.8, [[x, hl[1]], [x + (x - r.hip[0]) * 0.2, a[1] + 3]]);
  for (const k of [0.3, 0.62]) line(g, 'rgba(0,0,0,.22)', 0.6, [at(hl, hr, k), [lerp(b[0], a[0], k), lerp(b[1], a[1], k) - 0.5]]);
  if (opts.trim) {
    const y0 = Math.min(a[1], b[1]) - 2.6;
    g.fillStyle = opts.trim;
    g.fillRect(b[0] - 6, y0, a[0] - b[0] + 12, 2.2);
    line(g, 'rgba(255,244,220,.75)', 0.5, Array.from({ length: 12 }, (_, i) => [b[0] - 4 + i * ((a[0] - b[0] + 8) / 11), y0 + (i % 2 ? 0.4 : 1.8)]));
  }
  if (opts.lining) line(g, opts.lining, 1.6, [[hr[0] - 0.2, hr[1] + 2], [a[0] + flare - 0.8, a[1] - 0.5]]);
  g.restore();
  if (opts.apron) {
    const top = at(hl, hr, 0.42);
    ink(g, opts.apron, [top, hr, [a[0] + flare - 0.5, a[1] - 1.6], [lerp(b[0], a[0], 0.45), Math.max(a[1], b[1]) - 1.2]], 1);
    if (opts.lace) line(g, 'rgba(255,255,255,.55)', 0.6, [[lerp(b[0], a[0], 0.47), Math.max(a[1], b[1]) - 2.2], [a[0] + flare - 1, a[1] - 2.6]], [0.6, 0.8]);
  }
}

// ---------- The torso, in its own frame (hip at 0,0, leaning; up is -y, front is +x) ----------
function torsoFrame(g, P, r, fn) {
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  fn();
  g.restore();
}
function pattern(g, L) {
  if (L.pat === 'check') {
    for (let x = -8; x < 8; x += 2.6) line(g, 'rgba(0,0,0,.2)', 0.7, [[x, -16], [x, 2]]);
    for (let y = -15; y < 2; y += 2.6) line(g, 'rgba(255,255,255,.13)', 0.7, [[-8, y], [8, y]]);
  } else if (L.pat === 'stripe') for (let x = -8; x < 8; x += 2.2) line(g, 'rgba(0,0,0,.16)', 0.7, [[x, -16], [x, 2]]);
}
function torso(g, P, r, L) {
  torsoFrame(g, P, r, () => {
    // Back things first: the cloak's top, the quiver, the net, the basket.
    if (L.gear?.includes('quiver')) quiver(g);
    if (L.gear?.includes('basket')) basket(g);
    if (L.gear?.includes('net')) netRoll(g);
    if (L.belly) g.scale(L.belly, 1);
    const c1 = L.c1;
    const under = L.top === 'bodice' || L.top === 'vest' || L.top === 'jerkin' ? L.c2 : c1;
    g.beginPath();
    torsoPath(g);
    g.fillStyle = under;
    g.fill();
    g.save();
    g.clip();
    if (L.top === 'bodice') {
      ink(g, c1, [[-8, 2], [-6.6, -8.6], [-2.6, -8.2], [1, -7.4], [6.4, -9.6], [8, 2]], 0.9);
      line(g, lt(L.c2, 0.4), 0.6, [[4.4, -8.4], [5.6, -6.8], [4.5, -5.4], [5.8, -3.8], [4.7, -2.3], [5.9, -0.9]]);
      line(g, 'rgba(0,0,0,.25)', 0.5, [[-1, -7.6], [-0.8, 1]]);
      for (const y of [-12, -10.5]) line(g, 'rgba(0,0,0,.12)', 0.5, [[-4, y], [4.5, y - 0.4]]);
    } else if (L.top === 'vest') {
      ink(g, c1, [[-8, 2], [-6, -15], [0.6, -15.4], [3.8, -6.6], [6.2, -1.4], [8, 2]], 0.9);
      for (const k of [0, 1, 2, 3]) {
        const p = [lerp(3.6, 6.3, k / 3.3), lerp(-6.8, -0.4, k / 3)];
        ell(g, INK, p[0], p[1], 0.9, 0.9);
        ell(g, L.btn ?? '#c9a24a', p[0] - 0.1, p[1] - 0.1, 0.6, 0.6);
      }
      ell(g, 'rgba(255,255,255,.12)', -2.5, -11, 2, 3, 0.3);
    } else if (L.top === 'jerkin') {
      ink(g, c1, [[-8, 2], [-6.5, -14], [-1, -14.6], [3, -11], [5.4, -5], [6.4, 2]], 0.9);
      line(g, 'rgba(255,230,190,.32)', 0.5, [[2.4, -10.6], [4.8, -5], [5.6, 1]], STITCH);
      line(g, 'rgba(255,230,190,.28)', 0.5, [[-6, -12.6], [-1.4, -13.4]], STITCH);
      for (const y of [-9.4, -7, -4.6]) line(g, '#2a1a10', 0.6, [[2.5 + (y + 11) * 0.25, y], [4.4 + (y + 11) * 0.22, y - 0.6]]);
    } else if (L.top === 'coat') {
      ink(g, dk(c1, 0.82), [[1, -14.8], [5.4, -14.1], [5.8, -8.6], [3.6, -6.2]], 0.8);
      ink(g, L.c2, [[1.4, -14.6], [4.6, -14.2], [3, -10.4]], 0.6);
      for (const y of [-5, -2.2]) {
        ell(g, INK, 5.5, y, 0.95, 0.95);
        ell(g, L.btn ?? '#9a8a6a', 5.4, y - 0.1, 0.62, 0.62);
      }
    } else if (L.top === 'smock') {
      for (const y of [-12.2, -10.8, -9.4]) line(g, 'rgba(0,0,0,.2)', 0.5, Array.from({ length: 9 }, (_, i) => [-5 + i * 1.3, y + (i % 2) * 0.7]));
      for (const x of [-3, 0.5, 4]) line(g, 'rgba(0,0,0,.14)', 0.6, [[x, -8.6], [x * 1.25, 1]]);
    } else if (L.top === 'robe') {
      line(g, L.c2 ?? '#f2ece0', 1.4, [[-O.top * 0.5, -T + 0.4], [O.top * 0.6, -T * 0.5]]);
      line(g, 'rgba(0,0,0,.4)', 0.9, [[O.top * 0.7, -T + 0.2], [-O.bot * 0.1, -T * 0.35]]);
    } else if (L.top === 'tunic') {
      // A V at the neck, laced.
      ink(g, L.skin[1], [[1.2, -14.8], [4.8, -14.2], [3, -9.6]], 0.7);
      line(g, '#e6dcc4', 0.55, [[1.9, -13.4], [3.9, -12.2], [2.2, -11.2], [3.4, -10.2]]);
    }
    pattern(g, L.top === 'vest' || L.top === 'jerkin' || L.top === 'bodice' ? { pat: null } : L);
    // Light from the front, shade at the back.
    ell(g, 'rgba(0,0,0,.24)', -O.bot * 1.15, -T * 0.4, O.bot * 0.7, T * 0.9);
    ell(g, 'rgba(255,255,255,.12)', O.top * 0.55, -T * 0.78, 2.2, 3.2, 0.3);
    if (L.trim && L.top !== 'bodice') {
      g.fillStyle = L.trim;
      g.fillRect(-8, -1.6, 16, 2.4);
      line(g, 'rgba(255,244,220,.7)', 0.45, Array.from({ length: 10 }, (_, i) => [-7 + i * 1.6, i % 2 ? -1.2 : 0.4]));
    }
    if (L.patch) {
      const [px, py, pc] = L.patch;
      g.fillStyle = pc;
      g.fillRect(px, py, 3.6, 3.2);
      g.strokeStyle = 'rgba(255,240,210,.5)';
      g.lineWidth = 0.4;
      g.setLineDash([0.6, 0.6]);
      g.strokeRect(px + 0.4, py + 0.4, 2.8, 2.4);
      g.setLineDash([]);
    }
    if (L.apron && L.apronK !== 'waist') {
      const ac = L.apron;
      ink(g, ac, [[-0.4, -11.6], [5.2, -11.8], [7.2, 2], [-0.4, 2]], 0.9);
      if (L.apronK === 'leather') {
        line(g, 'rgba(255,230,190,.3)', 0.45, [[0.4, -10.8], [4.6, -11], [6.2, 1]], STITCH);
        ell(g, 'rgba(0,0,0,.2)', 3, -4, 2, 1.4, 0.4);
        ell(g, 'rgba(0,0,0,.14)', 4.4, -8, 1.2, 0.9);
      } else {
        ink(g, dk(ac, 0.9), [[1.2, -6.6], [5.2, -6.8], [5.5, -3.6], [1.3, -3.4]], 0.6);
        line(g, 'rgba(0,0,0,.12)', 0.5, [[2, -10], [2.6, 1]]);
      }
    }
    if (L.soot) for (const [x, y, a] of [[3, -9, 1.6], [-2, -5, 2.2], [4.5, -2, 1.2], [-4, -11, 1.4]]) ell(g, 'rgba(24,20,18,.32)', x, y, a, a * 0.7);
    if (L.flour) {
      g.fillStyle = 'rgba(255,252,240,.6)';
      for (let k = 0; k < 18; k++) g.fillRect(-6 + ((k * 7) % 13), -13 + ((k * 5) % 14), 0.7, 0.7);
    }
    g.restore();
    g.beginPath();
    torsoPath(g);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    if (L.top === 'vest' || L.top === 'jerkin' || L.top === 'coat') ink(g, '#ece4d0', [[0.4, -14.9], [3.4, -14.6], [2.6, -12.6]], 0.6);
    if (L.braces) for (const x of [3.6]) line(g, L.braces, 1.1, [[x + 1.4, -3], [x - 1.8, -14.4]]);
    if (L.belt) {
      inked(g, L.belt, () => g.roundRect(-O.bot - 0.4, -3.8, O.bot * 2 + 0.8, 2.6, 0.6), 1);
      inked(g, '#a89a7a', () => g.roundRect(3.6, -4.2, 2.6, 3.4, 0.5), 0.7);
      ell(g, L.belt, 4.9, -2.5, 0.7, 1);
    }
    if (L.sash) {
      inked(g, L.sash, () => g.roundRect(-O.bot - 0.4, -4.4, O.bot * 2 + 0.8, 3.6, 1), 1.1);
      ink(g, L.sash, [[-6.4, -2.6], [-5.4, -2.4], [-6.2, 6.5], [-8, 6]], 0.9);
      ink(g, dk(L.sash, 0.85), [[-5.6, -2.4], [-4.8, -2.2], [-4.4, 5], [-5.9, 5.6]], 0.8);
    }
    if (L.mantle) mantle(g, L.mantle);
    if (L.shawl) shawl(g, L.shawl);
    if (L.scarf) scarf(g, L.scarf);
    gearFront(g, L);
  });
}

// ---------- Over the shoulders ----------
function mantle(g, c) {
  // A fur collar: one smooth rounded mass (no spikes: Adrian, Dec 5), lit on top.
  inked(g, c, () => {
    g.moveTo(-7.4, -8.4);
    g.quadraticCurveTo(-8.6, -14.6, -3.2, -16.4);
    g.quadraticCurveTo(1.6, -17.6, 5.6, -15.2);
    g.quadraticCurveTo(7.6, -13.4, 6.4, -10.8);
    g.quadraticCurveTo(3.4, -11.6, 1.6, -11.2);
    g.quadraticCurveTo(-2.4, -10.6, -4, -8.6);
    g.quadraticCurveTo(-5.6, -7.4, -7.4, -8.4);
    g.closePath();
  }, 1.2);
  ell(g, lt(c, 0.25), -1.6, -15.2, 3.6, 1.2, -0.1);
  ell(g, 'rgba(0,0,0,.18)', -5.4, -10.4, 1.8, 1.4);
}
function shawl(g, c) {
  ink(g, c, [[3.8, -10.4], [1.2, -15.6], [-5.2, -14.6], [-7.6, -11], [-7.4, -2], [-3.6, -8.4], [0.6, -9.8]], 1);
  line(g, dk(c, 0.7), 0.5, [[-7.2, -2.6], [-7.8, -0.8]]);
  for (let k = 0; k < 5; k++) {
    const p = at([-7.4, -2], [-3.6, -8.4], k / 4);
    line(g, dk(c, 0.75), 0.5, [p, [p[0] - 0.6, p[1] + 1.4]]);
  }
  line(g, 'rgba(255,255,255,.18)', 0.5, [[-4.6, -14], [0.6, -14.8]]);
  inked(g, dk(c, 0.88), () => g.ellipse(4, -10, 1.6, 1.3, 0, 0, TAU), 0.8);
}
function scarf(g, c) {
  inked(g, c, () => g.roundRect(-5.2, -16.6, 10.8, 3.6, 1.6), 1);
  ink(g, c, [[2.4, -14], [4.4, -14], [5.6, -6], [3.4, -6.2]], 0.9);
  line(g, dk(c, 0.7), 0.5, [[3.6, -5.8], [3.5, -4.6]]);
  line(g, dk(c, 0.7), 0.5, [[5.2, -5.6], [5.3, -4.4]]);
  for (const y of [-12, -9]) line(g, 'rgba(0,0,0,.2)', 0.6, [[2.8, y], [5, y - 0.2]]);
}

// ---------- Gear on the back (before the torso) and at the belt (after) ----------
function quiver(g) {
  g.save();
  g.translate(-8.6, -8);
  g.rotate(0.32);
  for (const [x, c] of [[-1.4, '#c9b48a'], [0.4, '#8a3b2b'], [1.8, '#e6dcc4']]) {
    line(g, '#8a6a46', 0.8, [[x, -9], [x, -15]]);
    ink(g, c, [[x, -15.5], [x - 1.2, -18.5], [x, -20], [x + 1.2, -18.5]], 0.6);
  }
  inked(g, '#6a4428', () => g.roundRect(-3, -11, 6, 22, 1.6), 1.1);
  g.fillStyle = '#4a2e1a';
  g.fillRect(-3, -9.5, 6, 1.6);
  g.fillRect(-3, 6, 6, 1.4);
  line(g, 'rgba(255,230,190,.3)', 0.5, [[1.6, -8], [1.6, 5]], STITCH);
  g.restore();
}
function netRoll(g) {
  g.save();
  g.translate(-9, -8.5);
  inked(g, '#a08e68', () => g.ellipse(0, 0, 6.2, 8.4, 0.15, 0, TAU), 1.1);
  g.beginPath();
  g.ellipse(0, 0, 6.2, 8.4, 0.15, 0, TAU);
  g.clip();
  for (let k = -16; k < 16; k += 2.4) {
    line(g, 'rgba(40,30,16,.55)', 0.45, [[k, -10], [k + 9, 10]]);
    line(g, 'rgba(40,30,16,.55)', 0.45, [[k, 10], [k + 9, -10]]);
  }
  ell(g, 'rgba(0,0,0,.2)', -3, 2, 3.4, 7);
  g.restore();
  for (const [x, y] of [[-12.6, -3], [-6, 0.4]]) inked(g, '#9a6a3e', () => g.ellipse(x, y, 1.8, 1.2, 0.4, 0, TAU), 0.7);
}
function basket(g) {
  ink(g, '#a4875a', [[-14, -19], [-2.6, -18.4], [-3.4, -1], [-11.6, -1.6]], 1.1);
  g.save();
  g.beginPath();
  path(g, [[-14, -19], [-2.6, -18.4], [-3.4, -1], [-11.6, -1.6]]);
  g.clip();
  for (let y = -17; y < 0; y += 2) line(g, 'rgba(60,40,20,.4)', 0.6, [[-15, y], [-2, y + 0.4]]);
  for (let x = -13; x < -2; x += 2.4) line(g, 'rgba(255,240,200,.16)', 0.5, [[x, -19], [x + 0.6, 0]]);
  g.restore();
  inked(g, '#7a5e38', () => g.roundRect(-14.6, -20.4, 12.6, 2.4, 1), 0.9);
  // Kindling over the rim.
  for (const [x, a] of [[-12, -0.3], [-9, 0.1], [-6, -0.15]]) line(g, '#6a4a2e', 1, [[x, -19], [x + Math.sin(a) * 6, -25]]);
}
function gearFront(g, L) {
  const G = L.gear ?? [];
  if (G.includes('satchel')) {
    line(g, INK, 2.4, [[3.6, -14.6], [-6, -1]]);
    line(g, L.strap ?? '#6a4428', 1.2, [[3.6, -14.6], [-6, -1]]);
    inked(g, L.bag ?? '#7a5434', () => g.roundRect(-11.4, -3, 8.4, 8, 1.6), 1.1);
    ink(g, dk(L.bag ?? '#7a5434', 0.82), [[-11.4, -3], [-3, -3], [-3.4, 1.4], [-11, 1.4]], 0.8);
    inked(g, '#b8a47a', () => g.roundRect(-7.8, 0.4, 1.8, 2, 0.4), 0.5);
    line(g, 'rgba(255,230,190,.25)', 0.45, [[-10.4, 4.2], [-4, 4.2]], STITCH);
  }
  if (G.includes('coil')) {
    g.save();
    g.translate(-4.4, -6.4);
    g.rotate(0.45);
    for (const [w, c] of [[3.8, INK], [2.2, '#b49a6a']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(0, 0, 4.4, 6.8, 0, 0, TAU);
      g.stroke();
    }
    g.strokeStyle = 'rgba(80,56,30,.6)';
    g.lineWidth = 0.5;
    for (let a = 0; a < TAU; a += 0.6) {
      g.beginPath();
      g.moveTo(Math.cos(a) * 3.6, Math.sin(a) * 5.8);
      g.lineTo(Math.cos(a + 0.2) * 5.2, Math.sin(a + 0.2) * 7.8);
      g.stroke();
    }
    g.restore();
  }
  if (G.includes('horn')) {
    line(g, '#3a2a1e', 0.6, [[-5, -3], [-8.4, 1]]);
    inked(g, '#e8dcc0', () => {
      g.moveTo(-6, 0);
      g.quadraticCurveTo(-11.5, 1, -11, 7.6);
      g.lineTo(-9.6, 7.4);
      g.quadraticCurveTo(-9.6, 3, -5.6, 2.4);
      g.closePath();
    }, 0.8);
    ell(g, '#8a6a3a', -10.3, 7.6, 1, 0.6);
    ell(g, '#b08a3e', -5.8, 1.2, 0.8, 1.3);
  }
  if (G.includes('flask')) {
    inked(g, '#b0905a', () => g.arc(-6.4, 4, 2.6, 0, TAU), 0.8);
    inked(g, '#b0905a', () => g.arc(-6.6, 0.2, 1.6, 0, TAU), 0.8);
    inked(g, '#5a3a22', () => g.roundRect(-7.2, -2.2, 1.4, 1.4, 0.3), 0.5);
  }
  if (G.includes('knife')) {
    ink(g, '#4a2e1a', [[0.2, -1.2], [2, -1.2], [0.4, 7.4], [-0.6, 7]], 0.8);
    inked(g, '#8a6a46', () => g.roundRect(0.1, -5.6, 1.8, 3.6, 0.6), 0.6);
    ell(g, '#a8a8a8', 1, -2, 1.4, 0.5);
  }
  if (G.includes('pouch')) {
    inked(g, '#7a5232', () => g.roundRect(3, -2, 4, 4.6, 1.2), 0.8);
    ink(g, '#5e3e24', [[3, -2], [7, -2], [6.4, 0.2], [3.6, 0.2]], 0.6);
  }
  if (G.includes('keys')) {
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(5.4, -0.6, 1.5, 0, TAU);
    g.stroke();
    g.strokeStyle = '#a8a094';
    g.lineWidth = 0.6;
    g.stroke();
    for (const [dx, l] of [[-1, 4], [0.4, 5], [1.6, 3.6]]) {
      line(g, INK, 1.4, [[5.4 + dx * 0.6, 0.6], [5.4 + dx, 0.6 + l]]);
      line(g, '#b0a898', 0.7, [[5.4 + dx * 0.6, 0.6], [5.4 + dx, 0.6 + l]]);
    }
  }
  if (G.includes('pendant')) {
    line(g, '#2a1e14', 0.5, [[-0.6, -14.6], [2.6, -9.6], [4.6, -14.2]]);
    inked(g, '#ece2c8', () => {
      g.moveTo(2, -9.8);
      g.quadraticCurveTo(3.8, -9.6, 3.2, -6.6);
      g.quadraticCurveTo(2.6, -8, 2, -9.8);
      g.closePath();
    }, 0.6);
  }
  if (G.includes('herbs')) for (const [x, c] of [[2, '#5a7a3a'], [3.4, '#7a8a4a'], [4.6, '#4a6a34']]) {
    line(g, c, 0.8, [[x, -5.6], [x + 0.4, -9.4]]);
    ell(g, c, x + 0.5, -9.6, 1, 0.6, -0.5);
    ell(g, c, x - 0.3, -8.2, 0.8, 0.5, 0.5);
  }
}

// ---------- Arms ----------
function sleeve(g, s, arm, L, near) {
  limb(g, O.limbW, [s, arm.j, arm.e], near);
  const base = L.top === 'bodice' || L.top === 'vest' || L.top === 'jerkin' ? L.c2 : L.c1;
  const c = near ? base : dk(base, 0.74);
  const w = O.limbW;
  const kind = L.sleeve ?? 'long';
  if (kind === 'rolled') {
    cloth(g, [s, at(s, arm.j, 1.15)], c, w + 2.2);
    cloth(g, [at(s, arm.j, 0.9), at(arm.j, arm.e, 0.18)], near ? lt(base, 0.12) : c, w + 3);
  } else if (kind === 'puff') {
    cloth(g, [s, at(s, arm.j, 0.7)], c, w + 4);
    cloth(g, [at(s, arm.j, 0.6), arm.j, at(arm.j, arm.e, 0.78)], c, w + 1.6);
  } else {
    cloth(g, [s, arm.j, at(arm.j, arm.e, 0.8)], c, w + (kind === 'wide' ? 3 : 2.2));
    if (kind === 'fur') cloth(g, [at(arm.j, arm.e, 0.62), at(arm.j, arm.e, 0.86)], near ? L.furc : dk(L.furc, 0.75), w + 3.6);
    else line(g, 'rgba(0,0,0,.3)', 0.6, [at(arm.j, arm.e, 0.74), at(arm.j, arm.e, 0.76)]);
  }
}

// ---------- The head ----------
function hairCap(g, rx, ry, fill, front = -0.42, back = 0.1) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * back);
  g.quadraticCurveTo(-rx * 0.4, -ry * 0.25, rx * 0.15, -ry * 0.35);
  g.quadraticCurveTo(rx * 0.7, ry * front - ry * 0.05, rx * 1.2, ry * front);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
}
function hairInside(g, L, rx, ry) {
  const c = L.hc ?? '#2a1e16';
  const k = L.hair;
  if (k === 'bald' || k === 'ring') {
    ell(g, 'rgba(255,255,255,.24)', rx * 0.05, -ry * 0.72, rx * 0.36, ry * 0.12, -0.2);
    if (k === 'ring') {
      // What's left round the back and over the ear: a soft band, rounded at both ends.
      ell(g, c, -rx * 0.98, ry * 0.12, rx * 0.34, ry * 0.5);
      ell(g, c, -rx * 0.62, ry * 0.02, rx * 0.22, ry * 0.2, 0.2);
      ell(g, 'rgba(255,255,255,.18)', -rx * 0.82, -ry * 0.1, rx * 0.12, ry * 0.08);
    }
    return;
  }
  if (k === 'none') return;
  const front = { side: -0.5, shag: -0.22, cowlick: -0.24, curl: -0.36, long: -0.34 }[k] ?? -0.42;
  hairCap(g, rx, ry, c, front, k === 'long' || k === 'tail' || k === 'braid' ? 0.45 : 0.12);
  // A sheen across the crown, and a parting on the slick ones.
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.arc(rx * 0.1, -ry * 0.2, rx * 0.75, -2.3, -1.2);
  g.stroke();
  if (k === 'side') line(g, 'rgba(255,255,255,.3)', 0.5, [[rx * 0.2, -ry * 0.98], [-rx * 0.1, -ry * 0.5]]);
}
function hairOutside(g, L, rx, ry) {
  const c = L.hc ?? '#2a1e16';
  const k = L.hair;
  if (k === 'tail') {
    inked(g, c, () => {
      g.moveTo(-rx * 0.85, -ry * 0.25);
      g.quadraticCurveTo(-rx * 1.55, ry * 0.3, -rx * 1.3, ry * 1.5);
      g.quadraticCurveTo(-rx * 1.0, ry * 0.7, -rx * 0.75, ry * 0.15);
      g.closePath();
    }, 1.1);
    inked(g, L.tie ?? '#5a3a22', () => g.roundRect(-rx * 1.2, -ry * 0.2, 3, 2.2, 0.6), 0.7);
  } else if (k === 'braid') {
    for (let i = 0; i < 6; i++) inked(g, c, () => g.ellipse(-rx * (0.95 + i * 0.05), ry * (0.1 + i * 0.32), 2.4 - i * 0.12, 2.6, 0.25, 0, TAU), 0.9);
    inked(g, L.tie ?? '#8a3b2b', () => g.ellipse(-rx * 1.24, ry * 2.0, 2.2, 1.2, 0.4, 0, TAU), 0.7);
  } else if (k === 'braids2') {
    // Two short plaits from behind the ear to the shoulder, overlapping scales of hair, a ribbon at each end.
    for (const [ox, oy, d] of [[-0.98, 0.2, 0.9], [-0.7, 0.3, 1]]) {
      for (let i = 0; i < 4; i++) inked(g, d < 1 ? dk(c, 0.8) : c, () => g.ellipse(rx * (ox - i * 0.04), ry * (oy + i * 0.26), 2.2, 2.1, 0.3, 0, TAU), 0.8);
      for (let i = 0; i < 3; i++) line(g, 'rgba(0,0,0,.25)', 0.5, [[rx * (ox - i * 0.04) - 1.6, ry * (oy + i * 0.26) + 1.2], [rx * (ox - i * 0.04) + 1.4, ry * (oy + i * 0.26) + 0.4]]);
      inked(g, L.tie ?? '#c9a24a', () => g.ellipse(rx * (ox - 0.17), ry * (oy + 1.06), 1.6, 1, 0.4, 0, TAU), 0.6);
    }
  } else if (k === 'bun') {
    inked(g, c, () => g.arc(-rx * 0.62, -ry * 0.88, 4.6, 0, TAU), 1.2);
    ell(g, 'rgba(255,255,255,.14)', -rx * 0.5, -ry * 1.0, 1.8, 1);
    if (L.pin) {
      line(g, INK, 2, [[-rx * 1.0, -ry * 1.16], [-rx * 0.3, -ry * 0.72]]);
      line(g, L.pin, 1, [[-rx * 1.0, -ry * 1.16], [-rx * 0.3, -ry * 0.72]]);
      inked(g, L.pin, () => g.arc(-rx * 1.0, -ry * 1.16, 1.1, 0, TAU), 0.6);
    }
  } else if (k === 'long') {
    inked(g, c, () => {
      g.moveTo(-rx * 0.4, -ry * 0.95);
      g.quadraticCurveTo(-rx * 1.45, -ry * 0.6, -rx * 1.3, ry * 1.4);
      g.quadraticCurveTo(-rx * 0.9, ry * 1.55, -rx * 0.6, ry * 1.1);
      g.quadraticCurveTo(-rx * 0.85, ry * 0.2, -rx * 0.3, -ry * 0.4);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(255,255,255,.14)', 0.6, [[-rx * 1.05, -ry * 0.3], [-rx * 1.1, ry * 1.0]]);
  } else if (k === 'curl') {
    for (const [x, y, s] of [[-1.02, -0.2, 3.2], [-0.92, -0.72, 3.4], [-0.52, -1.02, 3.4], [0.02, -1.12, 3.2], [0.5, -0.98, 3], [0.86, -0.62, 2.6], [-1.08, 0.36, 2.6]])
      inked(g, c, () => g.arc(rx * x, ry * y, s, 0, TAU), 0.9);
    for (const [x, y] of [[-0.6, -0.95], [0.1, -1.05]]) ell(g, 'rgba(255,255,255,.18)', rx * x, ry * y, 1.2, 0.7);
  } else if (k === 'shag') {
    for (const [x, y, s] of [[-1.05, 0.25, 2.8], [-0.95, 0.6, 2.4], [-1.1, -0.2, 2.6]]) inked(g, c, () => g.ellipse(rx * x, ry * y, s, s * 1.2, 0.3, 0, TAU), 0.9);
  } else if (k === 'cowlick') {
    inked(g, c, () => {
      g.moveTo(-rx * 0.2, -ry * 0.95);
      g.quadraticCurveTo(-rx * 0.1, -ry * 1.45, rx * 0.25, -ry * 1.35);
      g.quadraticCurveTo(rx * 0.05, -ry * 1.15, rx * 0.15, -ry * 0.92);
      g.closePath();
    }, 0.9);
  }
}
// Stubble, age, freckles, a flush, soot and flour: on the skin, clipped to the head.
function skinMarks(g, L, rx, ry) {
  if (L.beard === 'stub' || L.beard === 'full' || L.beard === 'long' || L.beard === 'chin') {
    g.fillStyle = L.beard === 'stub' ? L.stub ?? 'rgba(40,26,16,.26)' : 'rgba(30,20,12,.16)';
    g.beginPath();
    g.moveTo(-rx * 0.9, ry * 0.4);
    g.quadraticCurveTo(-rx * 0.3, ry * 0.95, rx * 0.15, ry * 0.86);
    g.quadraticCurveTo(rx * 0.6, ry * 0.78, rx * 0.95, ry * 0.55);
    g.lineTo(rx * 1.2, ry * 1.3);
    g.lineTo(-rx * 1.2, ry * 1.3);
    g.closePath();
    g.fill();
  }
  if (L.rosy) ell(g, L.rosy === true ? 'rgba(220,90,70,.3)' : L.rosy, rx * 0.62, ry * 0.68, rx * 0.2, ry * 0.11);
  if (L.freckles) {
    g.fillStyle = 'rgba(140,70,30,.55)';
    for (const [x, y] of [[0.5, 0.62], [0.62, 0.7], [0.74, 0.6], [0.56, 0.76], [0.8, 0.72], [0.18, 0.64], [0.1, 0.72]]) g.fillRect(rx * x, ry * y, 0.6, 0.6);
  }
  // A healed slash along the jaw, darker than the skin (a pale one read as a tear, one through the brow as an X).
  if (L.scar) line(g, 'rgba(120,56,40,.6)', 0.8, [[rx * 0.3, ry * 0.97], [rx * 0.78, ry * 0.74]]);
  if (L.soot) {
    ell(g, 'rgba(30,24,20,.3)', rx * 0.72, ry * 0.7, rx * 0.16, ry * 0.08, -0.3);
  }
  if (L.flour) {
    g.fillStyle = 'rgba(255,252,240,.55)';
    for (let k = 0; k < 9; k++) g.fillRect(rx * (-0.4 + ((k * 5) % 11) * 0.12), ry * (-0.6 + ((k * 3) % 7) * 0.18), 0.7, 0.7);
  }
}
function brows(g, L, face, rx, ry) {
  if (!L.brow || (face && face !== 'calm')) return;
  const s = ry / 12;
  // Short flat bars above the eyes (not arcs: arcs under a pale fill read as a second pair of shut eyes).
  const b = { bushy: 0.12, stern: 0.34, kind: -0.24, flat: 0 }[L.brow] ?? 0;
  const by = { bushy: -0.5, stern: 0.1, kind: -0.9, flat: -0.5 }[L.brow] ?? 0;
  const th = L.brow === 'bushy' ? 1.6 : 1;
  const c = L.browc ?? L.hc ?? INK;
  for (const [i, [x, y, w]] of [[-rx * 0.06, ry * 0.42, 1], [rx * 0.46, ry * 0.42, 0.86]].entries()) {
    g.save();
    g.translate(x, y - 3.8 * s + by * s);
    g.rotate(i === 0 ? b : -b);
    const hw = 2.1 * s * w * (L.brow === 'bushy' ? 1.25 : 1);
    g.beginPath();
    g.moveTo(-hw, 0.5 * s * th);
    g.quadraticCurveTo(-hw * 0.2, -0.75 * s * th, hw, -0.1 * s * th);
    g.lineTo(hw * 0.9, 0.45 * s * th);
    g.quadraticCurveTo(0, 0.2 * s * th, -hw, 0.5 * s * th);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (c !== INK) {
      g.strokeStyle = 'rgba(50,40,32,.55)';
      g.lineWidth = 0.45;
      g.stroke();
    }
    g.restore();
  }
}
function lines(g, rx, ry) {
  // Age: one soft fold down the cheek from the nose's side (crow's feet read as whiskers at this size).
  line(g, 'rgba(110,60,36,.4)', 0.55, [[rx * 0.12, ry * 0.6], [rx * 0.06, ry * 0.78], [rx * 0.14, ry * 0.92]]);
  line(g, 'rgba(110,60,36,.25)', 0.5, [[-rx * 0.3, -ry * 0.5], [rx * 0.2, -ry * 0.56]]);
}
function beardOut(g, L, rx, ry) {
  const c = L.bcol ?? L.hc ?? '#3a2a1e';
  if (L.beard === 'full' || L.beard === 'long') {
    // Under the mouth and round the jaw, hanging past the chin; its top stays well below the eyes (a beard up to them reads as a mask).
    const bot = L.beard === 'long' ? 2.2 : 1.42;
    inked(g, c, () => {
      g.moveTo(-rx * 0.62, ry * 0.5);
      g.quadraticCurveTo(-rx * 0.7, ry * (bot - 0.05), rx * 0.08, ry * bot);
      g.quadraticCurveTo(rx * 0.8, ry * (bot - 0.22), rx * 0.92, ry * 0.74);
      g.quadraticCurveTo(rx * 0.55, ry * 0.98, rx * 0.25, ry * 0.97);
      g.quadraticCurveTo(-rx * 0.25, ry * 0.95, -rx * 0.62, ry * 0.5);
      g.closePath();
    }, 1);
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (const x of [-0.25, 0.1, 0.45]) {
      g.moveTo(rx * x, ry * 1.08);
      g.quadraticCurveTo(rx * (x - 0.05), ry * (bot * 0.85), rx * (x * 0.6 + 0.04), ry * (bot - 0.14));
    }
    g.stroke();
    ell(g, 'rgba(0,0,0,.16)', -rx * 0.3, ry * (bot * 0.7), rx * 0.25, ry * 0.3);
  }
  if (L.beard === 'full' || L.beard === 'long' || L.beard === 'mous') {
    // The moustache: two soft lobes under the eyes, drooping at the ends, a shade lighter than the beard.
    const big = L.beard === 'mous' ? 1.3 : 1;
    const mc = L.beard === 'mous' ? c : lt(c, 0.12);
    for (const [x, a] of [[0.12, 0.5], [0.48, -0.5]]) {
      g.save();
      g.translate(rx * x, ry * (0.84 + 0.02 * big));
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, rx * 0.2 * big, ry * 0.095 * big, 0, 0, TAU);
      g.fillStyle = mc;
      g.fill();
      g.strokeStyle = 'rgba(30,20,12,.7)';
      g.lineWidth = 0.6;
      g.stroke();
      g.restore();
    }
  }
  if (L.beard === 'chin') {
    inked(g, c, () => {
      g.moveTo(rx * 0.22, ry * 0.92);
      g.quadraticCurveTo(rx * 0.3, ry * 1.38, rx * 0.48, ry * 1.34);
      g.quadraticCurveTo(rx * 0.64, ry * 1.18, rx * 0.62, ry * 0.9);
      g.closePath();
    }, 0.8);
  }
}
function hood(g, c, rx, ry, back, fur) {
  if (back) {
    inked(g, c, () => {
      g.moveTo(rx * 0.75, -ry * 0.9);
      g.quadraticCurveTo(-rx * 0.3, -ry * 1.6, -rx * 1.3, -ry * 0.5);
      g.quadraticCurveTo(-rx * 1.55, ry * 0.9, -rx * 1.0, ry * 1.5);
      g.lineTo(rx * 0.5, ry * 1.25);
      g.closePath();
    }, 1.3);
    return;
  }
  inked(g, c, () => {
    g.moveTo(rx * 0.98, ry * 0.15);
    g.quadraticCurveTo(rx * 1.05, -ry * 1.15, -rx * 0.2, -ry * 1.28);
    g.quadraticCurveTo(-rx * 0.8, -ry * 1.25, -rx * 1.15, -ry * 0.6);
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.95, -rx * 0.1, -ry * 0.95);
    g.quadraticCurveTo(rx * 0.75, -ry * 0.9, rx * 0.8, ry * 0.15);
    g.closePath();
  }, 1.1);
  line(g, 'rgba(255,255,255,.14)', 0.6, [[-rx * 0.6, -ry * 1.1], [rx * 0.4, -ry * 1.15]]);
  if (fur) line(g, fur, 2, [[rx * 0.92, ry * 0.1], [rx * 0.95, -ry * 0.6], [rx * 0.5, -ry * 1.1]]);
}
function hat(g, L, rx, ry) {
  const c = L.hatc ?? '#4a3a2a';
  const k = L.hat;
  if (k === 'felt') {
    inked(g, c, () => {
      g.moveTo(-rx * 0.78, -ry * 0.6);
      g.quadraticCurveTo(-rx * 0.7, -ry * 1.5, -rx * 0.2, -ry * 1.62);
      g.quadraticCurveTo(rx * 0.1, -ry * 1.45, rx * 0.5, -ry * 1.58);
      g.quadraticCurveTo(rx * 0.8, -ry * 1.3, rx * 0.74, -ry * 0.6);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(0,0,0,.3)', 0.6, [[-rx * 0.15, -ry * 1.55], [-rx * 0.05, -ry * 1.1]]);
    inked(g, L.band ?? '#2a1e14', () => g.roundRect(-rx * 0.8, -ry * 0.86, rx * 1.56, ry * 0.2, 0.5), 0.8);
    if (L.feather) {
      inked(g, L.feather, () => {
        g.moveTo(-rx * 0.62, -ry * 0.82);
        g.quadraticCurveTo(-rx * 1.25, -ry * 1.3, -rx * 1.15, -ry * 1.85);
        g.quadraticCurveTo(-rx * 0.85, -ry * 1.35, -rx * 0.5, -ry * 0.84);
        g.closePath();
      }, 0.8);
      line(g, 'rgba(0,0,0,.35)', 0.4, [[-rx * 0.58, -ry * 0.84], [-rx * 1.12, -ry * 1.78]]);
    }
    inked(g, c, () => g.ellipse(rx * 0.02, -ry * 0.62, rx * 1.38, ry * 0.15, -0.04, 0, TAU), 1.2);
    line(g, 'rgba(255,255,255,.18)', 0.6, [[-rx * 1.1, -ry * 0.7], [rx * 1.1, -ry * 0.74]]);
  } else if (k === 'fur') {
    const f = L.furc ?? '#8a6a46';
    inked(g, c, () => {
      g.moveTo(-rx * 1.02, -ry * 0.35);
      g.quadraticCurveTo(-rx * 1.08, -ry * 1.4, 0, -ry * 1.36);
      g.quadraticCurveTo(rx * 1.08, -ry * 1.4, rx * 1.02, -ry * 0.35);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(0,0,0,.25)', 0.6, [[-rx * 0.1, -ry * 1.34], [-rx * 0.2, -ry * 0.5]]);
    inked(g, f, () => {
      g.moveTo(-rx * 0.9, -ry * 0.55);
      g.quadraticCurveTo(-rx * 1.25, ry * 0.2, -rx * 0.95, ry * 0.75);
      g.quadraticCurveTo(-rx * 0.55, ry * 0.75, -rx * 0.42, ry * 0.15);
      g.lineTo(-rx * 0.4, -ry * 0.4);
      g.closePath();
    }, 1);
    inked(g, f, () => g.roundRect(-rx * 1.12, -ry * 0.68, rx * 2.26, ry * 0.36, ry * 0.18), 1.1);
    ell(g, lt(f, 0.28), rx * 0.1, -ry * 0.6, rx * 0.8, ry * 0.06);
  } else if (k === 'knit') {
    inked(g, c, () => {
      g.moveTo(-rx * 1.04, -ry * 0.3);
      g.quadraticCurveTo(-rx * 1.12, -ry * 1.3, -rx * 0.1, -ry * 1.32);
      g.quadraticCurveTo(rx * 1.0, -ry * 1.3, rx * 1.03, -ry * 0.3);
      g.closePath();
    }, 1.2);
    for (let x = -0.8; x < 0.9; x += 0.22) line(g, 'rgba(0,0,0,.18)', 0.5, [[rx * x, -ry * 1.15], [rx * x * 1.05, -ry * 0.5]]);
    inked(g, dk(c, 0.85), () => g.roundRect(-rx * 1.1, -ry * 0.56, rx * 2.2, ry * 0.3, 1.2), 1);
    if (L.pom) inked(g, L.pom, () => g.arc(-rx * 0.35, -ry * 1.4, 3, 0, TAU), 1);
  } else if (k === 'kerchief') {
    inked(g, c, () => {
      g.moveTo(rx * 0.9, -ry * 0.42);
      g.quadraticCurveTo(rx * 0.9, -ry * 1.3, -rx * 0.2, -ry * 1.24);
      g.quadraticCurveTo(-rx * 1.15, -ry * 1.1, -rx * 1.15, ry * 0.15);
      g.quadraticCurveTo(-rx * 0.4, -ry * 0.25, rx * 0.9, -ry * 0.42);
      g.closePath();
    }, 1.2);
    g.fillStyle = L.dots ?? 'rgba(255,248,230,.7)';
    for (const [x, y] of [[0.4, -0.9], [-0.1, -1.0], [-0.6, -0.8], [-0.9, -0.3], [0.1, -0.6], [-0.4, -0.45], [0.6, -0.6]]) g.fillRect(rx * x, ry * y, 0.9, 0.9);
    ink(g, c, [[-rx * 1.05, ry * 0.0], [-rx * 1.55, ry * 0.25], [-rx * 1.4, ry * 0.6], [-rx * 0.95, ry * 0.25]], 0.9);
    inked(g, dk(c, 0.85), () => g.arc(-rx * 1.05, ry * 0.05, 1.8, 0, TAU), 0.8);
  } else if (k === 'coif') {
    inked(g, c, () => {
      g.moveTo(rx * 0.8, -ry * 0.48);
      g.quadraticCurveTo(rx * 0.95, -ry * 1.5, -rx * 0.3, -ry * 1.42);
      g.quadraticCurveTo(-rx * 1.25, -ry * 1.25, -rx * 1.1, ry * 0.2);
      g.quadraticCurveTo(-rx * 0.3, -ry * 0.35, rx * 0.8, -ry * 0.48);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(0,0,0,.14)', 0.6, [[-rx * 0.5, -ry * 1.3], [-rx * 0.6, -ry * 0.3]]);
    line(g, 'rgba(0,0,0,.14)', 0.6, [[rx * 0.1, -ry * 1.4], [rx * 0.15, -ry * 0.5]]);
  } else if (k === 'flat') {
    inked(g, c, () => {
      g.moveTo(-rx * 1.05, -ry * 0.4);
      g.quadraticCurveTo(-rx * 1.1, -ry * 1.3, rx * 0.1, -ry * 1.22);
      g.quadraticCurveTo(rx * 1.1, -ry * 1.1, rx * 1.15, -ry * 0.55);
      g.lineTo(rx * 1.65, -ry * 0.42);
      g.quadraticCurveTo(rx * 1.2, -ry * 0.3, rx * 0.95, -ry * 0.35);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(0,0,0,.25)', 0.6, [[-rx * 0.6, -ry * 1.05], [rx * 0.9, -ry * 0.55]]);
    if (L.pat === 'check' || L.hatpat) for (let x = -0.8; x < 1; x += 0.3) line(g, 'rgba(0,0,0,.14)', 0.5, [[rx * x, -ry * 1.15], [rx * x, -ry * 0.45]]);
  } else if (k === 'leather') {
    inked(g, c, () => {
      g.moveTo(-rx * 1.04, -ry * 0.1);
      g.quadraticCurveTo(-rx * 1.1, -ry * 1.22, 0, -ry * 1.12);
      g.quadraticCurveTo(rx * 0.95, -ry * 1.1, rx * 0.92, -ry * 0.42);
      g.quadraticCurveTo(0, -ry * 0.55, -rx * 1.04, -ry * 0.1);
      g.closePath();
    }, 1.1);
    line(g, 'rgba(255,230,190,.3)', 0.45, [[-rx * 0.05, -ry * 1.1], [rx * 0.0, -ry * 0.52]], STITCH);
  } else if (k === 'brim') {
    // A soft wide-brimmed hat, the brim drooping at front and back (the fisher's, against sun off the race).
    inked(g, c, () => {
      g.moveTo(-rx * 0.72, -ry * 0.62);
      g.quadraticCurveTo(-rx * 0.75, -ry * 1.42, 0, -ry * 1.44);
      g.quadraticCurveTo(rx * 0.75, -ry * 1.42, rx * 0.72, -ry * 0.62);
      g.closePath();
    }, 1.2);
    if (L.band) inked(g, L.band, () => g.roundRect(-rx * 0.74, -ry * 0.86, rx * 1.48, ry * 0.18, 0.4), 0.7);
    inked(g, c, () => {
      g.moveTo(-rx * 1.6, -ry * 0.28);
      g.quadraticCurveTo(-rx * 1.0, -ry * 0.82, 0, -ry * 0.8);
      g.quadraticCurveTo(rx * 1.1, -ry * 0.82, rx * 1.7, -ry * 0.32);
      g.quadraticCurveTo(rx * 1.1, -ry * 0.56, 0, -ry * 0.58);
      g.quadraticCurveTo(-rx * 1.0, -ry * 0.56, -rx * 1.6, -ry * 0.28);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(255,255,255,.2)', 0.5, [[-rx * 1.1, -ry * 0.66], [rx * 1.1, -ry * 0.68]]);
  } else if (k === 'straw') {
    inked(g, c, () => {
      g.moveTo(-rx * 1.5, -ry * 0.42);
      g.quadraticCurveTo(0, -ry * 2.0, rx * 0.1, -ry * 1.95);
      g.quadraticCurveTo(rx * 0.2, -ry * 2.0, rx * 1.65, -ry * 0.42);
      g.quadraticCurveTo(0, -ry * 0.62, -rx * 1.5, -ry * 0.42);
      g.closePath();
    }, 1.5);
    g.strokeStyle = 'rgba(80,56,24,.45)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (const q of [0.35, 0.65]) {
      g.moveTo(lerp(-rx * 1.5, 0, q), lerp(-ry * 0.42, -ry * 1.95, q));
      g.lineTo(lerp(rx * 1.65, rx * 0.1, q), lerp(-ry * 0.42, -ry * 1.95, q));
    }
    g.stroke();
    if (L.band) line(g, L.band, 1.4, [[-rx * 0.62, -ry * 0.98], [rx * 0.66, -ry * 0.98]]);
  } else if (k === 'rag') {
    // A sweat cloth tied tight round the crown, its knot at the back.
    inked(g, c, () => {
      g.moveTo(-rx * 1.05, -ry * 0.2);
      g.quadraticCurveTo(-rx * 1.0, -ry * 1.25, 0, -ry * 1.18);
      g.quadraticCurveTo(rx * 0.95, -ry * 1.1, rx * 0.95, -ry * 0.4);
      g.quadraticCurveTo(0, -ry * 0.6, -rx * 1.05, -ry * 0.2);
      g.closePath();
    }, 1.1);
    ink(g, c, [[-rx * 1.0, -ry * 0.3], [-rx * 1.5, -ry * 0.1], [-rx * 1.3, ry * 0.25]], 0.8);
  }
  if (k === 'band' || L.band2) {
    // A bandage round the brow, pinned at the back; a spot where it took the knock.
    g.save();
    g.beginPath();
    headPath(g, rx + 0.4, ry + 0.4);
    g.clip();
    g.fillStyle = '#f2ece0';
    g.beginPath();
    g.moveTo(-rx * 1.2, -ry * 0.2);
    g.quadraticCurveTo(0, -ry * 0.62, rx * 1.2, -ry * 0.48);
    g.lineTo(rx * 1.2, -ry * 0.18);
    g.quadraticCurveTo(0, -ry * 0.32, -rx * 1.2, ry * 0.1);
    g.closePath();
    g.fill();
    line(g, 'rgba(0,0,0,.15)', 0.5, [[-rx, -ry * 0.05], [rx, -ry * 0.36]]);
    ell(g, 'rgba(170,80,60,.4)', rx * 0.55, -ry * 0.38, 1.6, 1.1);
    g.restore();
    ink(g, '#f2ece0', [[-rx * 0.9, -ry * 0.12], [-rx * 1.38, -ry * 0.02], [-rx * 1.3, ry * 0.2]], 1);
  }
}
function faceExtras(g, L, rx, ry, lk) {
  if (L.plaster) {
    // One strip of plaster, well inside the face's edge: on the cheek, or across the brow.
    const [px, py, a] = L.plaster === 'brow' ? [rx * 0.12, -ry * 0.12, 0.25] : [rx * 0.6, ry * 0.7, -0.45];
    g.save();
    g.translate(px, py);
    g.rotate(a);
    inked(g, '#e8d4b0', () => g.roundRect(-2.6, -1, 5.2, 2, 0.5), 0.6);
    g.fillStyle = 'rgba(120,90,60,.5)';
    g.fillRect(-1.2, -0.3, 0.6, 0.6);
    g.fillRect(0.6, -0.3, 0.6, 0.6);
    g.restore();
  }
  if (L.glasses) {
    const lx = (lk ?? 0) * rx * 0.1;
    g.strokeStyle = '#2a2420';
    g.lineWidth = 0.9;
    g.beginPath();
    for (const ex of [-rx * 0.06 + lx, rx * 0.46 + lx]) {
      g.moveTo(ex + ry * 0.21, ry * 0.42);
      g.arc(ex, ry * 0.42, ry * 0.21, 0, TAU);
    }
    g.moveTo(-rx * 0.06 + lx + ry * 0.21, ry * 0.38);
    g.lineTo(rx * 0.46 + lx - ry * 0.21, ry * 0.38);
    g.moveTo(-rx * 0.06 + lx - ry * 0.21, ry * 0.38);
    g.lineTo(-rx * 0.7, ry * 0.28);
    g.stroke();
    g.fillStyle = 'rgba(255,250,236,.55)';
    for (const ex of [-rx * 0.06 + lx, rx * 0.46 + lx]) g.fillRect(ex + ry * 0.04, ry * 0.3, ry * 0.08, ry * 0.08);
  }
  if (L.pipe) {
    line(g, INK, 2, [[rx * 0.38, ry * 0.86], [rx * 1.15, ry * 1.06]]);
    line(g, '#5a3a22', 1, [[rx * 0.38, ry * 0.86], [rx * 1.15, ry * 1.06]]);
    inked(g, '#6a4428', () => g.roundRect(rx * 1.08, ry * 0.7, 3.2, 4.2, 1), 0.8);
    ell(g, '#2a1a10', rx * 1.08 + 1.6, ry * 0.72, 1.3, 0.5);
    ell(g, 'rgba(255,150,70,.7)', rx * 1.08 + 1.6, ry * 0.71, 0.6, 0.25);
  }
  if (L.flower) {
    const [x, y] = [-rx * 0.62, -ry * 0.58];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      inked(g, L.flower, () => g.ellipse(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.4, 1, a, 0, TAU), 0.5);
    }
    inked(g, '#e8c048', () => g.arc(x, y, 0.9, 0, TAU), 0.4);
    ell(g, '#4a6a34', x + 2.4, y + 1.8, 1.6, 0.7, 0.6);
  }
  // Sprigs tucked in the bun: rosemary, a yarrow head.
  if (L.herbsHair) for (const [x, y, c] of [[-0.96, -1.02, '#5a7a3a'], [-0.8, -1.18, '#6a8a44'], [-0.42, -1.12, '#e8e0c0']]) {
    line(g, '#4a6a34', 0.6, [[rx * (x + 0.12), -ry * 0.86], [rx * x, ry * y]]);
    ell(g, c, rx * x, ry * y, 1.1, 0.7, -0.6);
  }
}
function headOf(L) {
  return (g, face, blink, lk) => {
    const rx = O.headRx;
    const ry = O.headRy;
    if (L.hat === 'hood') hood(g, L.hatc, rx, ry, true, L.hoodFur);
    if (L.hair === 'long' || L.hair === 'braid' || L.hair === 'tail' || L.hair === 'braids2') hairOutside(g, L, rx, ry);
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = L.skin[0];
    g.fill();
    g.save();
    g.clip();
    ell(g, L.skin[1], -rx * 1.0, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, L.skin[1], 0, ry * 1.08, rx * 0.95, ry * 0.3);
    ell(g, 'rgba(255,240,220,.28)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    hairInside(g, L, rx, ry);
    skinMarks(g, L, rx, ry);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    drawFace(g, face, blink, lk);
    brows(g, L, face, rx, ry);
    if (L.old) lines(g, rx, ry);
    if (L.hair !== 'long' && L.hair !== 'braid' && L.hair !== 'tail' && L.hair !== 'braids2') hairOutside(g, L, rx, ry);
    beardOut(g, L, rx, ry);
    faceExtras(g, L, rx, ry, lk);
    if (L.hat === 'hood') hood(g, L.hatc, rx, ry, false, L.hoodFur);
    else hat(g, L, rx, ry);
  };
}

// The costume sniperBody draws: { back, front, head }. item(g, k, fr) draws what the near hand holds.
function wearCostume(k, L, item, fr, holds) {
  const lower = L.top === 'coat' ? 0.18 : L.top === 'smock' ? -0.05 : L.top === 'robe' ? (L.long ? 0.55 : 0.12) : L.low === 'skirt' ? L.len ?? 0.7 : null;
  return {
    id: 'lw',
    back: (g, P, r) => {
      if (L.cloak) torsoFrame(g, P, r, () => ink(g, L.cloak, [[2.6, -14.6], [-5.6, -15], [-11.6, 2], [-12.6, 14], [-3, 15.4], [-1, 4], [1, -10]], 1.3));
      sleeve(g, r.fS, r.farArm, L, false);
      hand(g, r.farArm.e, O.handR * 0.94, 'fist', angOf(r.farArm.j, r.farArm.e), false);
      legs(g, P, r, L);
      if (lower != null) {
        const fill = L.low === 'skirt' && L.top !== 'coat' && L.top !== 'smock' && L.top !== 'robe' ? L.lc : L.c1;
        skirt(g, P, r, L, lower, fill, {
          trim: L.low === 'skirt' ? L.trim : null,
          pat: L.low === 'skirt' ? L.lpat : null,
          lining: L.top === 'coat' ? L.c2 : null,
          apron: L.apron && L.low === 'skirt' ? L.apron : null,
          lace: L.lace,
          flare: L.top === 'smock' ? 3.6 : 3,
        });
      } else if (L.apron) {
        // An apron hangs from the waist over the breeches: leather to the knee, cloth to the shin.
        const [a] = hemOf(r, L.apronK === 'leather' ? 0.15 : 0.5);
        const top = [r.hip[0] + r.R(-0.4, 1)[0], r.hip[1] + r.R(-0.4, 1)[1]];
        const fr2 = [r.hip[0] + r.R(O.bot + 0.6, 1)[0], r.hip[1] + r.R(O.bot + 0.6, 1)[1]];
        ink(g, L.apron, [top, fr2, [a[0] + 3, a[1]], [a[0] - 5, a[1] + 0.6]], 1.1);
        if (L.apronK === 'leather') line(g, 'rgba(255,230,190,.28)', 0.45, [[fr2[0] - 0.6, fr2[1] + 1], [a[0] + 2, a[1] - 1]], STITCH);
        else line(g, 'rgba(0,0,0,.12)', 0.5, [[top[0] + 2, top[1] + 1], [a[0] - 1.5, a[1] - 0.5]]);
      }
      torso(g, P, r, L);
    },
    front: (g, r) => {
      sleeve(g, r.nS, r.nearArm, L, true);
      if (holds) item(g, k, fr);
      hand(g, r.nearArm.e, O.handR, 'fist', angOf(r.nearArm.j, r.nearArm.e), true);
    },
    head: headOf(L),
  };
}

// One villager, facing right, feet at 0 (folk.js folkBody's way, kept apart from Lantern Row's file). opt: hands [far, near], walk (0-1
// through a stride), face, lean; pose 'stand' | 'walk' | 'sit'. A look's own stoop (`stoop`) adds to the lean.
const costumes = new Map();
function sitPose() {
  const P = stand();
  P.feet = [{ x: 11, y: -7, ang: 0.1, st: false }, { x: 8, y: -7.5, ang: 0.1, st: false }];
  P.lean = -0.04;
  return P;
}
export function wearBody(g, k, L, fr, pose, item, opt = {}) {
  const o = { t: 0 };
  if (pose === 'sit') o.pose = sitPose();
  if (pose === 'walk') o.walkD = (opt.walk ?? (fr ? 0.75 : 0.25)) * STRIDE.walk;
  if (opt.face || opt.lean != null || L.stoop) {
    o.pose = { ...(o.pose ?? (o.walkD != null ? walkPose(o.walkD) : stand())) };
    if (opt.face) o.pose.face = opt.face;
    o.pose.lean = (opt.lean ?? o.pose.lean ?? 0) + (L.stoop ?? 0);
  }
  const key = `${k}|${fr}|${pose}`;
  let C = costumes.get(key);
  if (!C) costumes.set(key, (C = wearCostume(k, L, item, fr, true)));
  g.save();
  if (L.small) g.scale(0.72, 0.72);
  if (L.h) g.scale(L.h, L.h);
  if (pose === 'sit') g.translate(0, -6);
  sniperBody(g, o, 0, 0, false, { color: L.sash ?? L.c1, warm: false, cape: 'none' }, opt.hands ?? null, null, null, C);
  g.restore();
}
