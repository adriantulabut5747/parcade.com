// King Henry's palace, far off over Larchfall's big fall (Nov 30, Adrian: his drawing, copied, centred on the Great Falls; then:
// Parcademy's colours, dark with pops of yellow, more contrast, the towers taller, the dome most of all, "grand"). Henry is Number 11,
// Area 30's fight, so the palace flies Parcademy's swallowtails. Drawn in the drawing's own coordinates (its picture is 1080 wide: the
// dome's axis at 598, the terrace's weir at 636) and baked once, sharper than the backdrop; larchfall.js `drawLarchBack` lays it over
// the falls' layer, and the big fall leaves through the terrace's weir. Colours, light, banners, lamps and the terrace mine, unseen.
import { canvas, glow, vgrad, hgrad, seeded, mix, TAU } from './paint.js';

const PI = Math.PI;
// World units per drawing pixel, and where the drawing's axis and weir land in the falls' layer (larchvista.js: the fall at 1200, 103).
export const HENRY_S = 0.235;
const CX = 1200;
const SILL = 103;
// The part of the drawing baked: x -40 to 1250, y -170 to 750 (the trees at the wall's foot whole).
const X0 = -40;
const Y0 = -170;
const RW = 1290;
const RH = 920;

// Dark stone, gold trim, black slate (Parcademy's black and gold).
const STONE = '#3a3733';
const STONE_HI = '#5e574c';
const TRIM = '#a8853c';
const STONE_SH = '#2a2827';
const SLATE = '#24262f';
const SLATE_HI = '#3d414e';
const SLATE_SH = '#15161c';
const GOLD = '#e2b650';
const GLASS = '#191b26';
const LEAF = ['#1a3030', '#203a34', '#28443a'];
const BODY = [[0, '#141316'], [0.28, '#232127'], [0.62, '#3a3631'], [0.86, '#584d3c'], [1, '#302d2a']];

// The terrace's edge bows out round the fountain, so its line is never straight: y at x (drawing units).
function terraceY(x) {
  const t = Math.min(1, Math.max(0, (x - 10) / 1180));
  return 618 + 84 * t * (1 - t);
}
const TREE = ['#1d3535', '#24403c', '#2b4a40'];
const TREE_GOLD = ['#6e6430', '#877636'];
// A far tree, whole (Dec 5, Adrian: full, clean, with trunks): a trunk, then a pine's three tiers or a broadleaf's three puffs, the sun
// side lit. Also larchvista.js's crags and towns.
export function farTree(g, x, y, h, col, lit, round = false) {
  const tw = Math.max(0.7, h * 0.07);
  const th = h * (round ? 0.42 : 0.26);
  g.fillStyle = '#33282a';
  g.fillRect(x - tw / 2, y - th, tw, th);
  const tri = (pts, fill) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) g.lineTo(px, py);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const dot = (cx, cy, rad, fill) => {
    g.beginPath();
    g.arc(cx, cy, rad, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  };
  if (round) {
    dot(x - h * 0.17, y - h * 0.5, h * 0.22, col);
    dot(x + h * 0.17, y - h * 0.52, h * 0.22, col);
    dot(x, y - h * 0.66, h * 0.28, col);
    if (lit) dot(x + h * 0.1, y - h * 0.74, h * 0.15, lit);
    return;
  }
  for (let k = 0; k < 3; k++) {
    const yb = y - h * (0.2 + k * 0.25);
    const yt = yb - h * (0.44 - k * 0.04);
    const w = h * (0.3 - k * 0.065);
    tri([[x - w, yb], [x, yt], [x + w, yb]], col);
    if (lit) tri([[x, yt], [x + w, yb], [x + w * 0.2, yb]], lit);
  }
}

export function bakeHenry(px) {
  const s = HENRY_S;
  const c = canvas(Math.ceil(RW * s * px), Math.ceil(RH * s * px));
  const g = c.getContext('2d');
  g.scale(s * px, s * px);
  g.translate(-X0, -Y0);
  const { wins, weir } = paint(g);
  // Dec 5 (Adrian picked "dusk silhouette"): his drawing's shape kept, painted like the far land. Baked at its layer's softness, one
  // slate-navy fall from top to foot with the drawing's light and shade faint in it, the low sun rimming its tops in gold, a dozen
  // windows burning, the fog of the crags it stands on at its foot.
  const k = canvas(c.width, c.height);
  const q = k.getContext('2d');
  q.drawImage(c, 0, 0);
  q.globalCompositeOperation = 'source-in';
  q.fillStyle = vgrad(q, 0, k.height, [[0, '#4a5578'], [0.5, '#56628a'], [0.8, '#5e6c92'], [1, '#6a789c']]);
  q.fillRect(0, 0, k.width, k.height);
  q.globalCompositeOperation = 'luminosity';
  q.globalAlpha = 0.16;
  q.drawImage(c, 0, 0);
  q.globalAlpha = 1;
  // The rim: what's left of the shape once it's moved down and left, so only its top and right edges, faded out below the roofs.
  const d = Math.max(1, px);
  const rim = canvas(k.width, k.height);
  const o = rim.getContext('2d');
  o.drawImage(c, 0, 0);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = '#f0c46a';
  o.fillRect(0, 0, k.width, k.height);
  o.globalCompositeOperation = 'destination-out';
  o.drawImage(c, -d, d * 1.4);
  o.globalCompositeOperation = 'destination-in';
  o.fillStyle = vgrad(o, 0, k.height, [[0, '#000'], [0.45, 'rgba(0,0,0,.6)'], [0.62, 'rgba(0,0,0,0)']]);
  o.fillRect(0, 0, k.width, k.height);
  q.globalCompositeOperation = 'source-atop';
  q.globalAlpha = 0.8;
  q.drawImage(rim, 0, 0);
  q.globalAlpha = 1;
  // The foot in the crags' fog.
  q.fillStyle = vgrad(q, k.height * 0.55, k.height, [[0, 'rgba(146,166,202,0)'], [1, 'rgba(150,170,204,.45)']]);
  q.fillRect(0, 0, k.width, k.height);
  q.globalCompositeOperation = 'source-over';
  q.scale(s * px, s * px);
  q.translate(-X0, -Y0);
  // The weir stays water, pale in the fog, so the big fall leaves through it.
  q.beginPath();
  weir.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  q.closePath();
  q.fillStyle = 'rgba(206,220,240,.7)';
  q.fill();
  // A dozen windows lit, picked across the front.
  const r = seeded(3301);
  for (let n = 0; n < 12 && wins.length; n++) {
    const [x, top, w, h] = wins.splice(Math.floor(r() * wins.length), 1)[0];
    q.fillStyle = '#ffd47a';
    q.fillRect(x - w / 2, top + h * 0.15, w, h * 0.85);
    glow(q, '255,196,110', x, top + h * 0.5, w * 2 + 8, 0.35);
  }
  // The trees at both ends and along the wall's foot, in the land's own colours and fog (larchvista.js `falls3`), drawn after the
  // silhouette so they read as the crag's wood, whole, trunks and all. Layer units here.
  const ox = CX + (X0 - 598) * s;
  const oy = SILL + (Y0 - 636) * s;
  const tc = canvas(k.width, k.height);
  const t = tc.getContext('2d');
  t.scale(px, px);
  t.translate(-ox, -oy);
  const L = (x) => CX + (x - 598) * s;
  const Y = (y) => SILL + (y - 636) * s;
  const trees = [];
  // Dec 5 (Adrian: the trees floated): the ground they stand on. A wooded knoll at each end, rising from the wall's foot to the palace's
  // corner and easing down over the terrace, and a bank of earth along the wall's foot; every tree's foot is inside one of them.
  const foot = (x) => terraceY(x) + 70;
  const knoll = (x0, x1, inward) => (x) => {
    const u = (x - x0) / (x1 - x0);
    const toward = inward > 0 ? u : 1 - u;
    const rise = toward <= 1 ? toward : Math.max(0, 1 - (toward - 1) * 2.5);
    return mix(foot(x), 512, Math.sin((Math.min(1, rise) * PI) / 2)) + 3 * Math.sin(x / 9);
  };
  t.fillStyle = TREE[0];
  for (const [x0, x1, inward] of [[-6, 140, 1], [1040, 1212, -1]]) {
    const top = knoll(x0, x1, inward);
    const a = inward > 0 ? x0 - 20 : x0 - 66;
    const b = inward > 0 ? x1 + 66 : x1 + 20;
    t.beginPath();
    for (let x = a; x <= b; x += 4) t.lineTo(L(x), Y(top(x)));
    t.lineTo(L(b), Y(foot(b)));
    for (let x = b; x >= a; x -= 6) t.lineTo(L(x), Y(foot(x) + 14 * Math.min(1, (x - a) / 50, (b - x) / 50)));
    t.fill();
    for (let n = 0; n < 22; n++) {
      const x = mix(x0, x1, r());
      trees.push([L(x), Y(mix(top(x) + 8, foot(x) + 6, r())), 13 + r() * 10, r() < 0.3]);
    }
  }
  // The bank thins to nothing at its ends and either side of the weir, so the big fall leaves clear.
  for (const [a, b] of [[-40, 470], [726, 1250]]) {
    const k = (x) => Math.min(1, (x - a) / 70, (b - x) / 70);
    t.beginPath();
    for (let x = a; x <= b; x += 6) t.lineTo(L(x), Y(foot(x) - k(x) * (14 + 4 * Math.sin(x / 13) + 3 * Math.sin(x / 5))));
    for (let x = b; x >= a; x -= 6) t.lineTo(L(x), Y(foot(x) + k(x) * (16 + 3 * Math.sin(x / 7))));
    t.fill();
  }
  for (const [dy, hs, step] of [[-4, 0.85, 30], [3, 1, 24]]) {
    for (let x = -30; x < 1240; x += step * (0.6 + r() * 0.8)) {
      if (Math.abs(x - 598) < 135) continue;
      trees.push([L(x), Y(terraceY(x) + 70) + dy + r() * 3, (11 + r() * 8) * hs, r() < 0.35]);
    }
  }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h, round] of trees) farTree(t, x, y, h, r() < 0.2 ? TREE_GOLD[r() < 0.5 ? 0 : 1] : TREE[Math.floor(r() * 3)], r() < 0.7 ? 'rgba(255,206,140,.3)' : null, round);
  t.globalCompositeOperation = 'source-atop';
  t.fillStyle = 'rgba(112,134,184,.2)';
  t.fillRect(ox, oy, RW * s, RH * s);
  t.fillStyle = 'rgba(146,164,200,.31)';
  t.fillRect(ox, oy, RW * s, RH * s);
  q.setTransform(1, 0, 0, 1, 0, 0);
  q.drawImage(tc, 0, 0);
  return { c: k, x: CX + (X0 - 598) * s, y: SILL + (Y0 - 636) * s, W: RW * s, H: RH * s };
}

function paint(g) {
  const r = seeded(3011);
  const lit = [];
  const wins = [];
  let weir;
  const P = (pts, fill) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const L = (pts, col, w) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  };
  const R = (x, y, w, h, fill) => {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  };
  const E = (x, y, rx, ry, fill) => {
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
  };
  const curve = (pts, col, w) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  };
  const archPath = (x, top, w, h) => {
    g.beginPath();
    g.moveTo(x - w / 2, top + h);
    g.lineTo(x - w / 2, top + w / 2);
    g.arc(x, top + w / 2, w / 2, PI, 0);
    g.lineTo(x + w / 2, top + h);
    g.closePath();
  };
  const litFill = (top, h) => vgrad(g, top, top + h, [[0, '#ffe496'], [1, '#f0a038']]);
  // An arched window: a stone surround, a gold keystone, the glass lit or dark, its mullion and transom, a sill.
  const win = (x, top, w, h, on = r() < 0.6) => {
    wins.push([x, top, w, h]);
    on = false;
    archPath(x, top - 2.4, w + 5, h + 2.4);
    g.fillStyle = STONE_HI;
    g.fill();
    archPath(x, top, w, h);
    g.fillStyle = on ? litFill(top, h) : vgrad(g, top, top + h, [[0, '#2a2e40'], [1, GLASS]]);
    g.fill();
    if (!on) {
      g.save();
      archPath(x, top, w, h);
      g.clip();
      P([[x + w * 0.1, top + h], [x + w / 2, top + h * 0.3], [x + w / 2, top + h * 0.55], [x + w * 0.3, top + h]], 'rgba(255,190,120,.12)');
      g.restore();
    }
    const m = on ? 'rgba(110,60,20,.8)' : 'rgba(8,8,14,.8)';
    L([[x, top + 1], [x, top + h]], m, Math.max(0.8, w * 0.06));
    L([[x - w / 2, top + h * 0.55], [x + w / 2, top + h * 0.55]], m, Math.max(0.7, w * 0.05));
    P([[x - 2.5, top - 3.4], [x + 2.5, top - 3.4], [x + 1.8, top + 2], [x - 1.8, top + 2]], TRIM);
    R(x - w / 2 - 3.5, top + h, w + 7, 2.6, STONE_HI);
    R(x - w / 2 - 3.5, top + h + 2.6, w + 7, 1.2, 'rgba(0,0,0,.5)');
    if (on) lit.push([x, top + h * 0.5, w]);
  };
  // A small square-headed window, for dormers and turrets.
  const swin = (x, top, w, h, on = r() < 0.55) => {
    wins.push([x, top, w, h]);
    on = false;
    R(x - w / 2 - 1.6, top - 1.6, w + 3.2, h + 3.2, STONE_HI);
    R(x - w / 2, top, w, h, on ? '#ffd870' : GLASS);
    L([[x, top], [x, top + h]], 'rgba(40,24,10,.7)', 0.7);
    if (on) lit.push([x, top + h / 2, w * 0.8]);
  };
  // A cornice: a stone band with gold along its top, the shadow it throws under it.
  const cornice = (x0, x1, y, h = 4.5) => {
    R(x0 - 3, y, x1 - x0 + 6, h, STONE_HI);
    R(x0 - 3, y, x1 - x0 + 6, 1.4, TRIM);
    R(x0 - 1.5, y + h, x1 - x0 + 3, 2.6, 'rgba(0,0,0,.45)');
  };
  // A balustrade between x0 and x1 standing on y, h tall: rails, turned balusters, piers with a ball on every other one.
  const balus = (x0, x1, y, h = 13, piers = 60) => {
    R(x0, y - h, x1 - x0, h, 'rgba(0,0,0,.3)');
    for (let x = x0 + 3; x < x1 - 2; x += 5.6) {
      P([[x - 1.1, y - 2], [x - 1.8, y - h * 0.4], [x - 0.9, y - h + 3], [x + 0.9, y - h + 3], [x + 1.8, y - h * 0.4], [x + 1.1, y - 2]], STONE_HI);
      L([[x + 1.2, y - 2.5], [x + 1.6, y - h * 0.42]], 'rgba(255,214,150,.3)', 0.6);
    }
    const n = Math.max(1, Math.round((x1 - x0) / piers));
    for (let k = 0; k <= n; k++) {
      const px = x0 + ((x1 - x0) * k) / n;
      R(px - 3, y - h - 1, 6, h + 1, STONE_HI);
      R(px - 3, y - h - 1, 2, h + 1, 'rgba(0,0,0,.35)');
      if (k % 2 === 0) E(px, y - h - 4.6, 3, 3.4, TRIM);
    }
    R(x0 - 1, y - h - 3, x1 - x0 + 2, 3.4, STONE_HI);
    R(x0 - 1, y - h - 3, x1 - x0 + 2, 1.2, TRIM);
    R(x0 - 1, y - 2.4, x1 - x0 + 2, 2.4, STONE_HI);
  };
  // A wall's face, warmer toward its top; `deep` is how far back it stands.
  const face = (x0, x1, y0, y1, deep = 0) => {
    R(x0, y0, x1 - x0, y1 - y0, vgrad(g, y0, y1, [[0, deep ? '#34312d' : '#3e3a34'], [1, deep ? '#242227' : '#2c2a2b']]));
    // The sun catching its right edge.
    R(x1 - 2.4, y0, 2.4, y1 - y0, 'rgba(255,196,120,.16)');
  };
  const course = (x0, x1, y) => {
    R(x0, y, x1 - x0, 2.4, STONE_HI);
    R(x0, y + 2.4, x1 - x0, 1.4, 'rgba(0,0,0,.4)');
  };
  // A finial: a gold spike with a ball on it.
  const finial = (x, y, h) => {
    L([[x, y], [x, y - h]], '#1a1820', 1.6);
    E(x, y - h * 0.45, 2.4, 2.6, GOLD);
    E(x + 0.6, y - h * 0.5, 0.9, 0.9, '#fff0c0');
    P([[x - 1.5, y - h], [x, y - h - 6], [x + 1.5, y - h]], GOLD);
  };
  // Parcademy's swallowtail (art.js `bannerSprite`, small): black, gold trim, a cream point, flying right off a pole on (x, y).
  const banner = (x, y, k = 1) => {
    const top = y - 30 * k;
    L([[x, y], [x, top - 3 * k]], '#1a1820', 1.6);
    E(x, top - 3 * k, 1.8 * k, 1.8 * k, GOLD);
    const fl = [[x, top], [x + 24 * k, top + 2 * k], [x + 18 * k, top + 7 * k], [x + 26 * k, top + 13 * k], [x, top + 14 * k]];
    P(fl, '#0e0d10');
    L([...fl, fl[0]], TRIM, 1.2 * k);
    E(x + 9 * k, top + 7 * k, 2.4 * k, 2.4 * k, '#f2e2b0');
    L([[x + 5 * k, top + 9 * k], [x + 9 * k, top + 11 * k], [x + 13 * k, top + 9 * k]], GOLD, 0.8 * k);
  };
  // A slate cone (a witch's hat: its sides dip in), a flared eave with gold on it, slate courses round its curve, the sun on its right.
  const cone = (cx, base, w, h, flare = 6, flag = 0) => {
    const l = cx - w / 2 - flare;
    const rr = cx + w / 2 + flare;
    const top = base - h;
    const side = () => {
      g.beginPath();
      g.moveTo(l, base);
      g.quadraticCurveTo(l + flare * 1.4, base - 3, cx - w * 0.3, base - h * 0.36);
      g.quadraticCurveTo(cx - w * 0.05, base - h * 0.78, cx, top);
      g.quadraticCurveTo(cx + w * 0.05, base - h * 0.78, cx + w * 0.3, base - h * 0.36);
      g.quadraticCurveTo(rr - flare * 1.4, base - 3, rr, base);
      g.quadraticCurveTo(cx, base + w * 0.12, l, base);
      g.closePath();
    };
    side();
    g.fillStyle = hgrad(g, l, rr, [[0, SLATE_SH], [0.45, SLATE], [0.78, SLATE_HI], [1, '#2a2d38']]);
    g.fill();
    g.save();
    side();
    g.clip();
    for (let k = 1; k < 7; k++) {
      const y = base - h * (k / 7) ** 1.2 * 0.92;
      const hw = (w / 2 + flare) * (1 - (k / 7) ** 0.8) + 1;
      curve([[cx - hw, y], [cx, y + hw * 0.22], [cx + hw, y]], 'rgba(0,0,0,.45)', 0.8);
    }
    P([[cx + w * 0.06, top + 4], [cx + w * 0.3, base - h * 0.36], [rr - 2, base], [cx + w * 0.34, base + 2]], 'rgba(255,196,130,.16)');
    g.restore();
    curve([[cx + 1, top + 3], [cx + w * 0.34, base - h * 0.4], [rr - 1, base - 1]], 'rgba(255,200,130,.35)', 1);
    curve([[l, base], [cx, base + w * 0.12], [rr, base]], TRIM, 1.8);
    if (flag) banner(cx, top + 1, flag);
    else finial(cx, top + 1, Math.min(22, 8 + h * 0.12));
  };
  // A round tower: a cylinder lit from the right, gold courses bending round it, corbels and a cornice ring, then its cone.
  const tower = (cx, w, top, bot, h, o = {}) => {
    const x0 = cx - w / 2;
    R(x0, top, w, bot - top, hgrad(g, x0, x0 + w, BODY));
    for (const y of o.rings ?? []) {
      curve([[x0, y], [cx, y + w * 0.1], [x0 + w, y]], STONE_HI, 2.4);
      curve([[x0, y + 2], [cx, y + 2 + w * 0.1], [x0 + w, y + 2]], 'rgba(0,0,0,.4)', 1);
    }
    for (const [dx, y, ww, hh] of o.wins ?? []) win(cx + dx, y, ww, hh);
    for (let x = x0 + 3; x < x0 + w - 2; x += 6) P([[x - 1.6, top + 2], [x + 1.6, top + 2], [x + 0.8, top + 7], [x - 0.8, top + 7]], 'rgba(0,0,0,.45)');
    g.beginPath();
    g.moveTo(x0 - 3, top - 2);
    g.lineTo(x0 + w + 3, top - 2);
    g.lineTo(x0 + w + 3, top + 2);
    g.quadraticCurveTo(cx, top + 2 + w * 0.1, x0 - 3, top + 2);
    g.closePath();
    g.fillStyle = STONE_HI;
    g.fill();
    cone(cx, top - 2, w + 2, h, o.flare ?? 6, o.flag ?? 0);
  };
  // A hipped or pointed slate roof over x0..x1 from y up to the ridge (ridge 0 wide: a pyramid), with dormers.
  const roof = (x0, x1, y, h, ridge = 0, dormers = []) => {
    const mid = (x0 + x1) / 2;
    P([[x0 - 3, y], [mid - ridge / 2, y - h], [mid + ridge / 2, y - h], [x1 + 3, y]], vgrad(g, y - h, y, [[0, SLATE_HI], [1, SLATE]]));
    P([[mid + ridge / 2, y - h], [x1 + 3, y], [mid + ridge / 2 + (x1 - mid) * 0.2, y]], 'rgba(255,196,130,.12)');
    P([[x0 - 3, y], [mid - ridge / 2, y - h], [x0 + (mid - x0) * 0.35, y]], 'rgba(0,0,0,.3)');
    for (let k = 1; k < 4; k++) L([[x0 + (mid - ridge / 2 - x0) * (k / 4), y - (h * k) / 4], [x1 - (x1 - mid - ridge / 2) * (k / 4), y - (h * k) / 4]], 'rgba(0,0,0,.35)', 0.7);
    if (ridge) L([[mid - ridge / 2, y - h], [mid + ridge / 2, y - h]], TRIM, 1.2);
    else finial(mid, y - h, 12);
    for (const dx of dormers) {
      const dy = y - h * 0.42;
      R(dx - 6, dy, 12, 12, STONE);
      swin(dx, dy + 2, 6, 8);
      P([[dx - 8, dy + 1], [dx, dy - 8], [dx + 8, dy + 1]], SLATE_SH);
      L([[dx - 8, dy + 1], [dx, dy - 8], [dx + 8, dy + 1]], TRIM, 0.8);
    }
  };
  // A pediment: gold raking cornice, a dark tympanum, a hipped roof behind it, a window or a medallion in it.
  const pediment = (x0, x1, base, apex, inner = 'round') => {
    const mid = (x0 + x1) / 2;
    P([[x0 - 4, base + 1], [mid, apex - 10], [x1 + 4, base + 1]], SLATE);
    P([[mid, apex - 10], [x1 + 4, base + 1], [mid + 6, base]], 'rgba(255,196,130,.12)');
    P([[x0 - 5, base + 2], [mid, apex - 3], [x1 + 5, base + 2]], TRIM);
    P([[x0 - 2, base + 1], [mid, apex - 0.5], [x1 + 2, base + 1]], STONE_HI);
    P([[x0 + 3, base], [mid, apex + 4], [x1 - 3, base]], '#33302c');
    P([[x0 + 3, base], [mid, apex + 4], [mid, base]], 'rgba(0,0,0,.2)');
    R(x0 - 5, base, x1 - x0 + 10, 4, STONE_HI);
    R(x0 - 5, base, x1 - x0 + 10, 1.2, TRIM);
    R(x0 - 4, base + 4, x1 - x0 + 8, 2, 'rgba(0,0,0,.45)');
    const cy = base - (base - apex) * 0.36;
    if (inner === 'round') {
      E(mid, cy, 8.5, 8.5, TRIM);
      E(mid, cy, 6, 6, r() < 0.7 ? '#ffd870' : GLASS);
      L([[mid - 6, cy], [mid + 6, cy]], 'rgba(60,30,10,.7)', 0.7);
      L([[mid, cy - 6], [mid, cy + 6]], 'rgba(60,30,10,.7)', 0.7);
      lit.push([mid, cy, 10]);
    } else if (inner === 'window') swin(mid, cy - 7, 9, 12);
    else {
      // The medallion: a gold cartouche with garlands either side.
      E(mid, cy + 1, 13, 11, TRIM);
      E(mid, cy + 1, 8.5, 7.5, '#1a1816');
      E(mid, cy + 1, 4.4, 4.4, '#f2e2b0');
      for (const k of [-1, 1]) {
        g.beginPath();
        g.moveTo(mid + k * 14, cy + 2);
        g.bezierCurveTo(mid + k * 30, cy - 6, mid + k * 46, cy + 10, mid + k * 66, cy + 6);
        g.strokeStyle = TRIM;
        g.lineWidth = 1.6;
        g.stroke();
        for (let q = 0; q < 4; q++) E(mid + k * (24 + q * 12), cy + 3 + Math.sin(q * 1.7) * 2, 2.6, 2, 'rgba(200,160,70,.7)');
      }
    }
  };
  // A column: base, a shaft lit on the right, a gilt capital.
  const column = (x, y0, y1, w = 11) => {
    R(x - w / 2, y0, w, y1 - y0, hgrad(g, x - w / 2, x + w / 2, [[0, '#1c1b1e'], [0.55, '#45403a'], [0.82, '#6e6350'], [1, '#2e2b29']]));
    L([[x - w * 0.12, y0 + 4], [x - w * 0.12, y1 - 4]], 'rgba(0,0,0,.25)', 0.7);
    R(x - w / 2 - 2.6, y0 - 4, w + 5.2, 4.4, TRIM);
    R(x - w / 2 - 1.6, y0, w + 3.2, 1.6, 'rgba(0,0,0,.5)');
    E(x - w / 2 - 1, y0 - 2, 1.6, 1.8, GOLD);
    E(x + w / 2 + 1, y0 - 2, 1.6, 1.8, GOLD);
    R(x - w / 2 - 2.4, y1 - 4, w + 4.8, 4, STONE_HI);
    R(x - w / 2 - 2.4, y1 - 1, w + 4.8, 1, 'rgba(0,0,0,.5)');
  };
  // A cypress: a tall flame, darkest on the left, its tufts, the sun along its right side.
  const cypress = (x, base, h, w) => {
    const pts = [[x - w * 0.3, base], [x - w * 0.5, base - h * 0.3], [x - w * 0.42, base - h * 0.62], [x - w * 0.16, base - h * 0.9], [x, base - h], [x + w * 0.14, base - h * 0.88], [x + w * 0.42, base - h * 0.6], [x + w * 0.5, base - h * 0.28], [x + w * 0.3, base]];
    P(pts, LEAF[0]);
    P([[x, base - h], [x + w * 0.14, base - h * 0.88], [x + w * 0.42, base - h * 0.6], [x + w * 0.5, base - h * 0.28], [x + w * 0.3, base], [x + w * 0.08, base], [x + w * 0.16, base - h * 0.5]], LEAF[2]);
    for (let k = 0; k < h / 9; k++) {
      const y = base - h * 0.08 - r() * h * 0.82;
      const half = w * 0.5 * Math.sin(((base - y) / h) * PI) * 0.9;
      E(x + (r() - 0.35) * half * 1.4, y, 2 + r() * 2.4, 2.6 + r() * 3, r() < 0.5 ? LEAF[1] : '#12262a');
    }
    curve([[x + 0.5, base - h + 2], [x + w * 0.55, base - h * 0.5], [x + w * 0.32, base - 2]], 'rgba(255,200,130,.3)', 1.4);
    E(x, base, w * 0.55, 2.4, 'rgba(0,0,0,.35)');
  };
  // An urn on a pedestal; `plant` puts a clipped cone or a bush in it.
  const urnGrad = (x0, x1) => hgrad(g, x0, x1, [[0, '#1e1c1f'], [0.6, '#4a453e'], [1, '#6a6050']]);
  const urn = (x, base, k = 1, plant = 'bush') => {
    R(x - 9 * k, base - 30 * k, 18 * k, 30 * k, urnGrad(x - 9 * k, x + 9 * k));
    R(x - 11 * k, base - 33 * k, 22 * k, 4 * k, TRIM);
    R(x - 11 * k, base - 3 * k, 22 * k, 3 * k, STONE_HI);
    R(x - 3 * k, base - 40 * k, 6 * k, 7 * k, STONE);
    const top = base - 58 * k;
    P([[x - 18 * k, top], [x + 18 * k, top], [x + 14 * k, top + 8 * k], [x + 5 * k, base - 40 * k], [x - 5 * k, base - 40 * k], [x - 14 * k, top + 8 * k]], urnGrad(x - 18 * k, x + 18 * k));
    R(x - 19 * k, top - 2.5 * k, 38 * k, 3 * k, TRIM);
    if (plant === 'cone') {
      P([[x - 9 * k, top - 2 * k], [x, top - 40 * k], [x + 9 * k, top - 2 * k]], LEAF[1]);
      P([[x, top - 40 * k], [x + 9 * k, top - 2 * k], [x + 2 * k, top - 2 * k]], 'rgba(150,170,100,.25)');
    } else {
      for (let q = 0; q < 9; q++) E(x + (r() - 0.5) * 26 * k, top - 6 * k - r() * 16 * k, (5 + r() * 4) * k, (4 + r() * 3) * k, LEAF[Math.floor(r() * 3)]);
      E(x + 6 * k, top - 16 * k, 5 * k, 4 * k, 'rgba(150,170,100,.25)');
    }
  };
  // A lamp on a post, lit.
  const lamp = (x, y, h = 16) => {
    L([[x, y], [x, y - h]], '#141216', 1.6);
    R(x - 2.6, y - h - 6, 5.2, 6, '#ffd870');
    P([[x - 3.4, y - h - 6], [x, y - h - 10], [x + 3.4, y - h - 6]], '#141216');
    lit.push([x, y - h - 3, 12]);
  };

  // The terrace's edge bows out round the fountain, so its line is never straight: y at x.
  const edge = terraceY;
  const edgePts = (x0, x1, dy = 0) => Array.from({ length: 41 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / 40;
    return [x, edge(x) + dy];
  });

  // ---------- The forecourt, behind everything that stands on it ----------
  // Its ends curve down from the palace's corners into the groves (drawn last), never a slab's corner.
  g.beginPath();
  g.moveTo(60, 500);
  g.lineTo(1074, 500);
  g.bezierCurveTo(1150, 506, 1196, 560, 1190, edge(1190));
  for (const [x, y] of edgePts(1190, 10)) g.lineTo(x, y);
  g.bezierCurveTo(4, 560, 30, 506, 60, 500);
  g.fillStyle = vgrad(g, 500, 640, [[0, '#1e1d22'], [1, '#34312d']]);
  g.fill();
  for (const [rx, ry] of [[250, 44], [205, 34]]) {
    g.beginPath();
    g.ellipse(598, 606, rx, ry, 0, 0, TAU);
    g.strokeStyle = 'rgba(200,160,80,.22)';
    g.lineWidth = 1.4;
    g.stroke();
  }
  for (const k of [-1, 1]) {
    E(598 + k * 340, 596, 170, 24, 'rgba(200,160,80,.3)');
    E(598 + k * 340, 596, 166, 22, '#1c3024');
    E(598 + k * 340, 593, 154, 16, '#28432f');
    // A clipped hedge knot in each lawn.
    g.beginPath();
    g.ellipse(598 + k * 340, 594, 70, 8, 0, 0, TAU);
    g.strokeStyle = '#163024';
    g.lineWidth = 3;
    g.stroke();
    // A gold-gravel walk across each lawn.
    L([[598 + k * 190, 596], [598 + k * 490, 596]], 'rgba(200,160,80,.18)', 3);
  }

  // ---------- Roofs at the back ----------
  roof(252, 398, 292, 50, 70, [292, 352]);
  roof(806, 952, 304, 48, 80, [848, 906]);
  roof(58, 162, 324, 30, 50, [110]);

  // ---------- The slim towers and pavilions beside the dome ----------
  tower(426, 58, 124, 300, 112, { wins: [[0, 140, 12, 26], [0, 196, 12, 26]], rings: [180, 236], flare: 7 });
  face(434, 506, 205, 300, 1);
  win(452, 222, 12, 24);
  win(484, 222, 12, 24);
  cornice(434, 506, 200, 4);
  roof(434, 506, 200, 72, 0, [470]);
  face(694, 762, 208, 300, 1);
  win(712, 226, 12, 24);
  win(744, 226, 12, 24);
  cornice(694, 762, 203, 4);
  roof(694, 762, 203, 66, 0, []);
  face(752, 822, 182, 300, 1);
  for (const x of [766, 787, 808]) win(x, 194, 11, 22);
  cornice(752, 822, 177, 4);
  pediment(752, 822, 177, 138, 'window');
  tower(1043, 48, 196, 330, 98, { wins: [[0, 210, 11, 22], [0, 260, 11, 22]], flare: 5 });
  tower(922, 90, 130, 340, 156, { wins: [[-18, 150, 14, 30], [18, 150, 14, 30], [-18, 212, 14, 30], [18, 212, 14, 30], [-18, 272, 14, 28], [18, 272, 14, 28]], rings: [196, 258, 314], flare: 10, flag: 1.1 });

  // ---------- The dome: a tall drum, a high ribbed dome, a lantern and a spire with the banner ----------
  {
    const x = 598;
    const base = 112;
    const domeTop = 8;
    const rx = 88;
    // The lantern on top: its little dome, the gold ring, columns and lights, then the spire.
    R(x - 18, -26, 36, 32, hgrad(g, x - 18, x + 18, BODY));
    for (const dx of [-9, 0, 9]) {
      R(x + dx - 2.6, -21, 5.2, 20, '#ffd870');
      lit.push([x + dx, -11, 6]);
    }
    for (const dx of [-13.5, -4.5, 4.5, 13.5]) R(x + dx - 1.2, -24, 2.4, 28, '#2e2b28');
    R(x - 21, 4, 42, 4.6, TRIM);
    R(x - 21, -28, 42, 4, TRIM);
    g.beginPath();
    g.ellipse(x, -28, 17, 16, 0, PI, 0);
    g.fillStyle = hgrad(g, x - 17, x + 17, [[0, SLATE_SH], [0.6, SLATE_HI], [1, SLATE]]);
    g.fill();
    for (const u of [-0.5, 0, 0.5]) curve([[x + u * 17, -28], [x + u * 9, -40], [x, -44]], 'rgba(214,170,80,.7)', 1);
    // The spire: a tall needle with a gold orb, the banner flying from it.
    P([[x - 4, -42], [x, -96], [x + 4, -42]], hgrad(g, x - 4, x + 4, [[0, SLATE_SH], [0.7, SLATE_HI], [1, SLATE]]));
    E(x, -62, 4, 4.2, GOLD);
    E(x + 1, -63, 1.4, 1.4, '#fff0c0');
    banner(x, -96, 1.25);
    // The dome itself: taller than a half sphere, ribs of gold, round lights near its foot, the sun along its right.
    const dome = () => {
      g.beginPath();
      g.moveTo(x - rx, base);
      g.bezierCurveTo(x - rx, base - 64, x - rx * 0.42, domeTop + 4, x, domeTop);
      g.bezierCurveTo(x + rx * 0.42, domeTop + 4, x + rx, base - 64, x + rx, base);
      g.closePath();
    };
    dome();
    g.fillStyle = hgrad(g, x - rx, x + rx, [[0, SLATE_SH], [0.35, SLATE], [0.7, SLATE_HI], [0.86, '#4c5262'], [1, SLATE]]);
    g.fill();
    g.save();
    dome();
    g.clip();
    for (let k = -4; k <= 4; k++) {
      const u = k / 4.6;
      const bx = x + Math.sin(u * PI * 0.5) * rx;
      const mx = x + Math.sin(u * PI * 0.5) * rx * 0.9;
      curve([[x + u * 8, domeTop], [mx, domeTop + 30], [bx, base]], 'rgba(214,170,80,.75)', 2.2);
      curve([[x + u * 8 - 1.8, domeTop], [mx - 1.8, domeTop + 30], [bx - 1.8, base]], 'rgba(0,0,0,.45)', 1);
    }
    P([[x + 18, domeTop + 3], [x + rx * 0.72, base - 46], [x + rx, base], [x + rx * 0.55, base]], 'rgba(255,196,130,.12)');
    g.restore();
    for (let k = -3; k <= 3; k++) {
      const u = (k + 0.5) / 4.6;
      if (Math.abs(u) > 0.9) continue;
      const ox = x + Math.sin(u * PI * 0.5) * rx * 0.92;
      const sq = Math.cos(u * PI * 0.5);
      E(ox, base - 18, 7 * sq, 7, TRIM);
      E(ox, base - 18, 4.6 * sq, 4.6, r() < 0.7 ? '#ffd870' : GLASS);
      lit.push([ox, base - 18, 6]);
    }
    // The ring the dome sits on, its gold urns, then the drum: tall arched windows between paired pilasters, curving away at the sides.
    R(x - 102, base - 2, 204, 6, STONE_HI);
    R(x - 102, base - 2, 204, 1.4, TRIM);
    R(x - 100, base + 4, 200, 2.4, 'rgba(0,0,0,.5)');
    for (const dx of [-94, -52, 0, 52, 94]) {
      R(x + dx - 2.6, base - 10, 5.2, 8, STONE_HI);
      E(x + dx, base - 12, 3, 3.2, GOLD);
    }
    const d0 = 118;
    const d1 = 216;
    R(x - 96, d0, 192, d1 - d0, hgrad(g, x - 96, x + 96, BODY));
    for (const [dx, sq] of [[-80, 0.4], [-42, 0.85], [0, 1], [42, 0.85], [80, 0.4]]) win(x + dx, d0 + 18, 18 * sq, 62, Math.abs(dx) < 60 || r() < 0.5);
    curve([[x - 96, d0 + 92], [x, d0 + 104], [x + 96, d0 + 92]], STONE_HI, 2.2);
    for (const dx of [-62, -22, 22, 62]) {
      const sq = 1 - Math.abs(dx) / 120;
      R(x + dx - 4 * sq, d0 + 4, 3 * sq, d1 - d0 - 6, 'rgba(120,108,88,.55)');
      R(x + dx + 1 * sq, d0 + 4, 3 * sq, d1 - d0 - 6, 'rgba(120,108,88,.45)');
      R(x + dx - 1 * sq, d0 + 4, 2 * sq, d1 - d0 - 6, 'rgba(0,0,0,.35)');
    }
    g.beginPath();
    g.moveTo(x - 99, d0);
    g.lineTo(x + 99, d0);
    g.lineTo(x + 99, d0 + 4);
    g.quadraticCurveTo(x, d0 + 14, x - 99, d0 + 4);
    g.closePath();
    g.fillStyle = TRIM;
    g.fill();
  }

  // ---------- The wings ----------
  face(284, 398, 248, 330, 1);
  for (const x of [308, 340, 372]) win(x, 264, 13, 26);
  cornice(284, 398, 244, 4);
  pediment(284, 398, 244, 194, 'window');
  face(250, 398, 330, 502);
  balus(250, 398, 332, 14, 48);
  for (const x of [270, 301, 332, 363]) win(x, 344, 18, 40);
  course(250, 398, 392);
  balus(250, 398, 418, 12, 48);
  const arcade = (x, w, top) => {
    archPath(x, top, w, 502 - top);
    g.fillStyle = vgrad(g, top, 502, [[0, '#101016'], [1, '#2c2018']]);
    g.fill();
    glow(g, '255,180,90', x, 486, w * 0.45, 0.6);
    archPath(x, top - 2, w + 4, 504 - top);
    g.strokeStyle = STONE_HI;
    g.lineWidth = 2.2;
    g.stroke();
  };
  for (const x of [276, 314, 352, 386]) arcade(x, 30, 432);
  face(392, 490, 278, 502);
  balus(392, 490, 280, 13, 50);
  for (const x of [424, 468]) win(x, 312, 22, 60);
  course(392, 490, 384);
  balus(392, 490, 402, 12, 50);
  for (const x of [424, 468]) win(x, 418, 20, 44);
  face(706, 806, 278, 502);
  balus(706, 806, 280, 13, 50);
  for (const x of [728, 774]) win(x, 312, 22, 60);
  course(706, 806, 384);
  balus(706, 806, 402, 12, 50);
  for (const x of [728, 774]) win(x, 418, 20, 44);
  face(800, 946, 336, 502);
  balus(800, 946, 338, 13, 48);
  for (const x of [826, 854, 882, 910]) win(x, 350, 17, 38);
  course(800, 946, 396);
  balus(800, 946, 420, 12, 48);
  for (const x of [830, 870, 910]) arcade(x, 30, 434);
  face(942, 1076, 280, 502);
  pediment(942, 1076, 280, 226, 'round');
  for (const x of [984, 1034]) win(x, 318, 20, 58);
  course(942, 1076, 394);
  balus(942, 1076, 412, 12, 44);
  for (const x of [984, 1034]) win(x, 424, 20, 50);
  for (const x of [942, 1072]) R(x, 284, 4, 218, 'rgba(110,100,84,.45)');
  tower(146, 26, 236, 330, 70, { flare: 4 });
  tower(98, 22, 286, 330, 50, { flare: 3 });
  face(58, 162, 324, 502, 1);
  cornice(58, 162, 322, 4);
  for (const x of [88, 128]) win(x, 352, 16, 36);
  course(58, 162, 404);
  for (const x of [88, 128]) arcade(x, 24, 432);
  tower(208, 104, 216, 502, 150, { wins: [[-20, 240, 15, 34], [18, 240, 15, 34], [-20, 296, 15, 34], [18, 296, 15, 34], [-20, 350, 15, 32], [18, 350, 15, 32], [0, 444, 22, 56]], rings: [284, 340, 392, 432], flare: 11, flag: 1 });
  // The centre throws its shade on what's left of it (the sun is low on the right).
  P([[487, 216], [487, 502], [466, 502], [466, 232]], 'rgba(0,0,0,.25)');
  P([[262, 216], [262, 502], [250, 502], [250, 228]], 'rgba(0,0,0,.25)');
  P([[942, 280], [942, 502], [930, 502], [930, 292]], 'rgba(0,0,0,.25)');

  // ---------- The centre: pediment, colonnade, the round porch ----------
  face(486, 712, 270, 502);
  pediment(486, 712, 260, 206, 'medallion');
  R(484, 262, 230, 14, STONE_HI);
  R(484, 262, 230, 1.4, TRIM);
  R(486, 276, 226, 2.6, 'rgba(0,0,0,.45)');
  win(528, 302, 22, 58);
  win(598, 292, 38, 70, true);
  win(670, 302, 22, 58);
  for (const x of [504, 552, 644, 692]) column(x, 282, 372, 12);
  {
    const x = 598;
    const rx = 118;
    const top = 382;
    const bot = 502;
    const bend = 20;
    g.beginPath();
    g.moveTo(x - rx, top);
    g.quadraticCurveTo(x, top + bend * 2, x + rx, top);
    g.lineTo(x + rx, bot);
    g.quadraticCurveTo(x, bot + bend * 2, x - rx, bot);
    g.closePath();
    g.fillStyle = hgrad(g, x - rx, x + rx, BODY);
    g.fill();
    P([[x - rx - 18, top + 4], [x - rx, top], [x - rx, bot], [x - rx - 18, bot]], 'rgba(0,0,0,.28)');
    // The doors: a gilt arch, two leaves of dark oak, a fanlight blazing.
    archPath(x, 414, 70, bot - 414 + 18);
    g.fillStyle = TRIM;
    g.fill();
    archPath(x, 420, 60, bot - 420 + 18);
    g.fillStyle = '#24180f';
    g.fill();
    g.save();
    archPath(x, 420, 60, bot - 420 + 18);
    g.clip();
    R(x - 30, 420, 60, 28, litFill(420, 28));
    for (let k = -2; k <= 2; k++) L([[x, 450], [x + k * 14, 420]], 'rgba(80,44,14,.85)', 1);
    R(x - 30, 448, 60, 3, '#140e0a');
    for (const dx of [-15, 15]) {
      L([[x + dx - 11, 456], [x + dx + 11, 456], [x + dx + 11, 478], [x + dx - 11, 478], [x + dx - 11, 456]], 'rgba(200,150,60,.45)', 1);
      L([[x + dx - 11, 482], [x + dx + 11, 482], [x + dx + 11, 512], [x + dx - 11, 512]], 'rgba(200,150,60,.45)', 1);
    }
    L([[x, 452], [x, 520]], '#0c0806', 1.6);
    g.restore();
    lit.push([x, 434, 44]);
    for (const u of [-0.9, -0.62, -0.38, 0.38, 0.62, 0.9]) {
      const cx = x + Math.sin((u * PI) / 2) * rx;
      const dip = bend * (1 - u * u);
      column(cx, top + 14 + dip, bot + dip, 13 * (1 - Math.abs(u) * 0.3));
    }
    // The curved entablature and the balustrade on it.
    g.beginPath();
    g.moveTo(x - rx - 4, top - 4);
    g.quadraticCurveTo(x, top + bend * 2 - 4, x + rx + 4, top - 4);
    g.lineTo(x + rx + 4, top + 8);
    g.quadraticCurveTo(x, top + bend * 2 + 8, x - rx - 4, top + 8);
    g.closePath();
    g.fillStyle = STONE_HI;
    g.fill();
    curve([[x - rx - 4, top - 4], [x, top + bend * 2 - 4], [x + rx + 4, top - 4]], TRIM, 1.4);
    curve([[x - rx - 2, top + 8], [x, top + bend * 2 + 8], [x + rx + 2, top + 8]], 'rgba(0,0,0,.5)', 2);
    for (let k = 0; k <= 40; k++) {
      const t = k / 40;
      const bx = (1 - t) * (1 - t) * (x - rx) + 2 * t * (1 - t) * x + t * t * (x + rx);
      const by = (1 - t) * (1 - t) * (top - 4) + 2 * t * (1 - t) * (top + bend * 2 - 4) + t * t * (top - 4);
      P([[bx - 1.1, by], [bx - 1.8, by - 6], [bx - 0.9, by - 11], [bx + 0.9, by - 11], [bx + 1.8, by - 6], [bx + 1.1, by]], k % 10 === 0 ? TRIM : STONE_HI);
    }
    g.beginPath();
    g.moveTo(x - rx - 3, top - 18);
    g.quadraticCurveTo(x, top + bend * 2 - 18, x + rx + 3, top - 18);
    g.lineTo(x + rx + 3, top - 14);
    g.quadraticCurveTo(x, top + bend * 2 - 14, x - rx - 3, top - 14);
    g.closePath();
    g.fillStyle = TRIM;
    g.fill();
  }

  // ---------- The cypresses behind the stairs ----------
  for (const [x, b, h, w] of [[226, 506, 120, 26], [372, 504, 98, 22], [404, 506, 82, 20], [796, 506, 78, 20], [832, 504, 102, 22], [972, 512, 112, 24], [1060, 510, 88, 20]]) cypress(x, b, h, w);

  // ---------- The stairs: two flights curving out and down, steps straight down from the doors ----------
  R(526, 502, 146, 6, STONE_HI);
  for (let k = 0; k < 7; k++) {
    const y = 508 + k * 6;
    const half = 74 + k * 4;
    R(598 - half, y, half * 2, 6, k % 2 ? '#423e37' : '#4c473f');
    R(598 - half, y + 4.6, half * 2, 1.4, 'rgba(0,0,0,.5)');
  }
  const quad = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
  for (const k of [-1, 1]) {
    const N = 28;
    const outer = Array.from({ length: N + 1 }, (_, i) => quad([598 + k * 116, 424], [598 + k * 270, 430], [598 + k * 188, 594], i / N));
    const inner = Array.from({ length: N + 1 }, (_, i) => quad([598 + k * 112, 456], [598 + k * 198, 458], [598 + k * 132, 580], i / N));
    // The sweep's wall under the outer edge, down to the forecourt.
    P([...outer, [outer[N][0], 600], [598 + k * 250, 506], [598 + k * 118, 506]], k < 0 ? '#1e1c20' : '#37332e');
    P([...outer.map(([px, py]) => [px, py + 3]), ...outer.slice().reverse().map(([px, py]) => [px, py + 8])], 'rgba(0,0,0,.35)');
    P([...outer, ...inner.slice().reverse()], '#4a463f');
    for (let i = 1; i < N; i++) {
      L([outer[i], inner[i]], 'rgba(0,0,0,.55)', 1.1);
      L([[outer[i][0], outer[i][1] + 1.4], [inner[i][0], inner[i][1] + 1.4]], 'rgba(255,220,160,.22)', 0.8);
    }
    for (const [side, h] of [[outer, 15], [inner, 13]]) {
      for (let i = 0; i <= N; i++) {
        const [bx, by] = side[i];
        P([[bx - 1.2, by], [bx - 2, by - h * 0.4], [bx - 1, by - h + 2], [bx + 1, by - h + 2], [bx + 2, by - h * 0.4], [bx + 1.2, by]], i % 7 === 0 ? TRIM : STONE_HI);
      }
      L(side.map(([px, py]) => [px, py - h]), STONE_HI, 3.4);
      L(side.map(([px, py]) => [px, py - h - 1]), TRIM, 1.1);
    }
    const [nx, ny] = inner[N];
    urn(nx - k * 4, ny + 6, 0.62, 'cone');
    const [ox, oy] = outer[N];
    R(ox - 6, oy - 20, 12, 24, STONE_HI);
    lamp(ox, oy - 20, 10);
  }

  // ---------- The fountain ----------
  {
    const x = 598;
    const y = 606;
    E(x, y + 4, 162, 22, 'rgba(0,0,0,.4)');
    E(x, y, 160, 20, STONE_HI);
    E(x, y - 1, 160, 2, TRIM);
    E(x, y + 1, 150, 16, '#46607e');
    E(x, y - 1, 140, 12, '#5e7a9a');
    for (let k = 0; k < 6; k++) E(x + (r() - 0.5) * 220, y + (r() - 0.5) * 16, 14 + r() * 20, 1.4, 'rgba(255,226,160,.45)');
    R(x - 9, y - 50, 18, 46, urnGrad(x - 9, x + 9));
    P([[x - 60, y - 56], [x + 60, y - 56], [x + 26, y - 42], [x - 26, y - 42]], urnGrad(x - 60, x + 60));
    E(x, y - 57, 60, 7, TRIM);
    E(x, y - 57, 54, 5, '#6a88a8');
    for (const k of [-1, 1]) curve([[x + k * 58, y - 55], [x + k * 68, y - 40], [x + k * 70, y - 4]], 'rgba(226,238,250,.75)', 3);
    for (let q = -4; q <= 4; q++) L([[x + q * 12, y - 52], [x + q * 13, y - 4]], 'rgba(210,226,244,.3)', 1.6);
    R(x - 6, y - 82, 12, 26, urnGrad(x - 6, x + 6));
    P([[x - 30, y - 88], [x + 30, y - 88], [x + 12, y - 78], [x - 12, y - 78]], STONE_HI);
    E(x, y - 89, 30, 4.4, TRIM);
    E(x, y - 89, 26, 3, '#6a88a8');
    for (const k of [-1, 1]) curve([[x + k * 28, y - 88], [x + k * 36, y - 78], [x + k * 38, y - 60]], 'rgba(226,238,250,.7)', 2);
    L([[x, y - 92], [x, y - 120]], 'rgba(236,244,252,.85)', 3);
    for (const k of [-1, 1]) curve([[x, y - 120], [x + k * 12, y - 128], [x + k * 20, y - 94]], 'rgba(236,244,252,.6)', 1.4);
    // Lit from below: lamps in the basin, gold on the water.
    for (const k of [-1, 1]) lit.push([x + k * 90, y - 2, 30]);
  }

  // ---------- The big urns, the bushes either side, lamps along the walks ----------
  urn(366, 624, 1, 'bush');
  urn(912, 624, 1, 'bush');
  for (const [x, y, n] of [[1028, 560, 7], [160, 556, 6], [470, 548, 3], [728, 548, 3], [1110, 548, 5]]) {
    for (let q = 0; q < n * 2; q++) E(x + (r() - 0.5) * n * 12, y - r() * 20, 7 + r() * 7, 6 + r() * 5, LEAF[Math.floor(r() * 3)]);
    E(x + n * 3, y - 18, 8, 6, 'rgba(150,170,100,.22)');
  }
  for (const x of [120, 300, 450, 746, 896, 1076]) lamp(x, 560, 18);

  // ---------- The terrace wall, bowed; the weir the big fall leaves by; spouts for the small ones ----------
  {
    const depth = 64;
    const front = [...edgePts(10, 1190), ...edgePts(1190, 10, depth).map(([x, y], i, a) => [x + (i === 0 ? 24 : i === a.length - 1 ? -24 : 0), y])];
    P(front, vgrad(g, 620, 700, [[0, '#35322d'], [1, '#17161a']]));
    g.save();
    P(front, 'rgba(0,0,0,0)');
    g.clip();
    // Rusticated courses following the bow, each block its own length, joints staggered.
    for (let row = 0; row < 6; row++) {
      const dy = 8 + row * 11;
      L(edgePts(-20, 1220, dy), 'rgba(0,0,0,.45)', 1.6);
      L(edgePts(-20, 1220, dy + 1.6), 'rgba(255,220,170,.08)', 1);
      for (let x = -20 + (row % 2) * 17 + r() * 10; x < 1220; x += 26 + r() * 22) R(x, edge(x) + dy - 9.4, 1.4, 9.4, 'rgba(0,0,0,.4)');
    }
    // The sun along the wall's right reach.
    P([...edgePts(700, 1190), ...edgePts(1190, 700, depth)], 'rgba(255,190,120,.06)');
    g.restore();
    L(edgePts(4, 1196, -2), STONE_HI, 6);
    L(edgePts(4, 1196, -4.4), TRIM, 1.4);
    L(edgePts(6, 1194, 2), 'rgba(0,0,0,.5)', 2.4);
    for (const x of [60, 200, 340, 860, 1000, 1140]) lamp(x, edge(x) - 4, 12);
    // The weir: the fountain's water over a gilt lip, a sheet widening as it drops into the fall below.
    const top = edge(598);
    const bot = top + depth + 12;
    const w0 = 92;
    const w1 = 104;
    P([[560, 622], [636, 622], [598 + w0, top - 3], [598 - w0, top - 3]], '#5a7898');
    const sheet = [[598 - w0, top - 2], [598 + w0, top - 2], [598 + w1, bot], [598 - w1, bot]];
    weir = sheet;
    P(sheet, vgrad(g, top, bot, [[0, '#f0f6fc'], [0.5, '#c8d8e8'], [1, '#e8f0f8']]));
    g.save();
    P(sheet, 'rgba(0,0,0,0)');
    g.clip();
    for (let k = 0; k < 70; k++) {
      const u = r() - 0.5;
      const y = top + r() * (bot - top);
      L([[598 + u * 2 * w0, y], [598 + u * 2 * w1, y + 10 + r() * 22]], r() < 0.5 ? 'rgba(80,120,170,.45)' : 'rgba(255,255,255,.85)', 1 + r() * 1.4);
    }
    g.restore();
    for (const k of [-1, 1]) {
      R(598 + k * w0 - 7, top - 12, 14, 14, STONE_HI);
      R(598 + k * w0 - 7, top - 12, 14, 1.6, TRIM);
      lamp(598 + k * w0, top - 12, 8);
    }
    L([[598 - w0, top - 2], [598 + w0, top - 2]], 'rgba(255,240,200,.95)', 2.4);
    // Spouts under the wings, where the two thin falls leave (larchvista.js, 1128 and 1278).
    for (const x of [598 + (1128 - CX) / HENRY_S, 598 + (1278 - CX) / HENRY_S]) {
      const y = edge(x);
      E(x, y + 14, 9, 7, TRIM);
      E(x, y + 14, 5.4, 4.4, '#0e0e14');
      curve([[x, y + 16], [x + 4, y + 30], [x + 2, y + depth + 14]], 'rgba(236,244,252,.85)', 6);
    }
  }

  // ---------- Light: the low sun from the right, a little distance, the windows burning through it ----------
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = hgrad(g, X0, X0 + RW, [[0, 'rgba(6,8,20,.22)'], [0.5, 'rgba(6,8,20,.04)'], [1, 'rgba(255,180,110,.08)']]);
  g.fillRect(X0, Y0, RW, RH);
  g.fillStyle = 'rgba(60,74,112,.1)';
  g.fillRect(X0, Y0, RW, RH);
  g.globalCompositeOperation = 'source-over';
  return { wins, weir };
}
