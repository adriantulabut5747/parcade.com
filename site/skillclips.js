// The second skills' clips (Dec 16): every hero's second skill played on the game's own bodies, one clip each, as in the preview Adrian
// signed off ("keep those preview too"). World units are the game's: a 960 x 540 stage, feet on the floor at FY. Everything is a function
// of the clip's clock T (ms), so replay, slow motion and stills all draw the same frame. The pick screen plays them on L (client.js),
// and second.js draws the skills in a fight with the same pieces (crate, spool, spear, fish, ...). Made in the scratchpad preview.
import { drawStun, drawBigNet, drawSnare, drawBear, drawTurret, darkness, drawEffects, setFxView } from './fx.js';
import { BEAR, BEAR_ROAR, BIG_FOLLOW, BIG_LAND, BIG_LIE, BIG_WIND, TURRET_WARM } from './sim.js';
import { SYN, addSounds as addAudio, hasSound, play } from './audio.js';
import { stand, STATES, O } from './sniper.js';
import { setSpriteScale, drawBrolly, stampHero } from './heroes.js';
import { CASTS, REST_NEAR, REST_FAR } from './casts.js';
import { addKenStates } from './ken.js';
import { addEmmanStates } from './emman.js';
import { addMossStates } from './moss.js';
import { addRodsStates } from './rods.js';
import { addWilliamStates } from './william.js';
import { addMaeStates } from './mae.js';
import { addShadeStates } from './shade.js';
import { addSeedeaStates } from './seedea.js';
import { addKalpeStates } from './kalpe.js';

const TAU = Math.PI * 2;
const FY = 430;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const eout = (t) => 1 - (1 - cl(t)) ** 3;
const ein = (t) => cl(t) ** 2;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const INK = '#0b0a09';
const CREAM = '#f3e1b0';
const BLUE = '#4da3ff';
const RED = '#ff5a4d';
const H = { SNIPER: 0, TRAPPER: 1, NINJA: 2, SPRINTER: 3, SHIFTER: 4, SANTA: 5, DUSK: 6, AQUILLES: 7, ILLUSIONIST: 8, POACHER: 9, ANGLER: 10, HANDLER: 11, BOURBON: 12, RIME: 13, TETHER: 14, SHADE: 15, SEEDEA: 16, CASSIO: 17, DEXTAR: 18, VI: 19, MAE: 20 };
const PC = {
  Fx: { drawStun, drawBigNet, drawSnare, drawBear, drawTurret, darkness, drawEffects, setFxView },
  Sim: { BEAR, BEAR_ROAR, BIG_FOLLOW, BIG_LAND, BIG_LIE, BIG_WIND, TURRET_WARM },
  Audio: { SYN, addSounds: addAudio, hasSound, play },
  stand, STATES, O, setSpriteScale, drawBrolly, stampHero, CASTS, REST_NEAR, REST_FAR,
  addKenStates, addEmmanStates, addMossStates, addRodsStates, addWilliamStates, addMaeStates, addShadeStates, addSeedeaStates, addKalpeStates,
};
const STEP = 1000 / 30;

// ---------- Time helpers ----------
// Keys [[t, v, ease?]]; the ease named on a key shapes the run into it: 'io' (default), 'lin', 'out', 'in', 'hold'.
function key(keys, T) {
  if (T <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (T > t1) continue;
    const [t0, v0] = keys[i - 1];
    const u = (T - t0) / (t1 - t0 || 1);
    const k = e === 'lin' ? u : e === 'out' ? eout(u) : e === 'in' ? ein(u) : e === 'hold' ? 0 : sm(u);
    return lerp(v0, v1, k);
  }
  return keys[keys.length - 1][1];
}
// Game speed (per 30 Hz step) of a track at T.
const vel = (fn, T) => (fn(T + 20) - fn(T - 20)) / 40 * STEP;
// A jump: height above the floor at T for a hop of peak h from t0 lasting d ms.
const hop = (T, t0, d, h) => { const u = (T - t0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
// Time since a hit, while the game's own hit pose plays (480 ms).
const since = (T, t0, ms = 480) => (T >= t0 && T < t0 + ms ? T - t0 : undefined);
const castU = (T, t0, ms) => (T >= t0 && T < t0 + ms ? (T - t0) / ms : undefined);

// ---------- Heroes ----------
// a: { h, x, y, f, c, vx, vy, ground, cast: [g, t0], kit, noGun, flash, alpha, rot, piv, flip, skin, netted, t }
function hero(g, T, a) {
  const y = a.y ?? FY;
  const ground = a.ground ?? y >= FY - 0.5;
  const cast = a.cast && castU(T, a.cast[1], PC.CASTS[a.cast[0]].ms);
  const o = {
    id: a.id ?? a.h + (a.c === RED ? 100 : 0), hero: a.h, color: a.c || BLUE, f: a.f || 1, x: a.x, y, vx: a.vx || 0, vy: a.vy || 0, ground,
    gun: 0, alpha: a.alpha ?? 1, t: a.t ?? T, j: 0, label: '', cast: cast !== undefined ? { g: a.cast[0], u: cast } : undefined,
    kit: a.kit, noGun: a.noGun || (cast !== undefined && !PC.CASTS[a.cast[0]].gun), flash: a.flash || 0, flashGun: 0, netted: a.netted, skin: a.skin, ghost: a.ghost,
  };
  for (const k of ['cs', 'ci', 'pose', 'hitAgo', 'stun', 'dash', 'throwing', 'bare']) if (a[k] !== undefined) o[k] = a[k];
  if (a.shadow !== false && !a.flip) contact(g, a.x, a.floor ?? FY, FY - y, a.big || 1);
  g.save();
  if (a.above) {
    // Nothing below the floor's top (a slung gun when lying back).
    g.beginPath();
    g.rect(a.x - 80, y - 140, 160, FY + 0.8 - (y - 140));
    g.clip();
  }
  if (a.clipY) {
    // Only the band between two heights (sinking into, or coloured above, a line).
    g.beginPath();
    g.rect(a.x - 90, a.clipY[0], 180, a.clipY[1] - a.clipY[0]);
    g.clip();
  }
  if (a.flip) {
    // Upside down under a floor: the feet on the underside at y.
    g.translate(a.x, y);
    g.scale(1, -1);
    g.translate(-a.x, -y);
  }
  if (a.rot || a.sx || a.sy) {
    const p = a.piv || [a.x, y - 14];
    g.translate(p[0], p[1]);
    if (a.rot) g.rotate(a.rot);
    g.scale(a.sx || 1, a.sy || 1);
    g.translate(-p[0], -p[1]);
  }
  PC.stampHero(g, o);
  g.restore();
}
// Their shade on the floor, smaller and fainter the higher they are.
function contact(g, x, fy, up, big = 1) {
  const k = cl(1 - up / 160);
  if (k <= 0) return;
  g.fillStyle = `rgba(0,0,0,${0.32 * k})`;
  g.beginPath();
  g.ellipse(x, fy + 1, 15 * big * (0.6 + 0.4 * k), 3.2, 0, 0, TAU);
  g.fill();
}

// ---------- Particles, worked out from their start so any frame can be drawn ----------
// P: { n, x, y, seed, sp: [lo, hi] px/s, ang: centre (rad), spread, g (px/s²), life: [lo, hi] s, size: [lo, hi], kind, color(s), drag,
//      floor (y they settle on), delay (s, spread over), spin, grow, alpha }
function burst(g, T, t0, P) {
  const age0 = (T - t0) / 1000;
  if (age0 < 0) return;
  const cols = Array.isArray(P.color) ? P.color : [P.color];
  for (let i = 0; i < P.n; i++) {
    const r = (k) => hash(i + 1, P.seed * 7 + k);
    const age = age0 - (P.delay || 0) * r(9);
    const life = lerp(P.life[0], P.life[1], r(1));
    if (age < 0 || age > life) continue;
    const u = age / life;
    const a = (P.ang ?? -Math.PI / 2) + (r(2) - 0.5) * (P.spread ?? TAU);
    const sp = lerp(P.sp[0], P.sp[1], r(3));
    const dr = P.drag ?? 0;
    const go = dr ? (1 - Math.exp(-dr * age)) / dr : age;
    let x = P.x + (P.w ? (r(8) - 0.5) * P.w : 0) + Math.cos(a) * sp * go;
    let y = P.y + Math.sin(a) * sp * go + 0.5 * (P.g || 0) * age * age;
    let vx = Math.cos(a) * sp * Math.exp(-dr * age);
    let vy = Math.sin(a) * sp * Math.exp(-dr * age) + (P.g || 0) * age;
    let rest = false;
    if (P.floor !== undefined && y > P.floor) {
      y = P.floor;
      rest = true;
      vx = vy = 0;
    }
    const s = lerp(P.size[0], P.size[1], r(4)) * (1 + (P.grow || 0) * u);
    const fade = P.fade === 'end' ? 1 - sm((u - 0.7) / 0.3) : (1 - u) ** (P.fadeP ?? 1.2);
    const al = (P.alpha ?? 1) * fade;
    const col = cols[Math.floor(r(5) * cols.length)];
    const spin = (P.spin ?? 6) * (r(6) - 0.5) * (rest ? Math.min(age, 0.4) : age) + r(7) * TAU;
    PIECES[P.kind](g, x, y, s, col, al, spin, vx, vy, i + P.seed * 31);
  }
}
const PIECES = {
  // A soft puff that grows and thins.
  dust(g, x, y, s, c, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(${c},${0.5 * a})`);
    gr.addColorStop(0.6, `rgba(${c},${0.22 * a})`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.fill();
  },
  // A broken chip: four or five corners, a lit face and a shadow face, an ink edge. c is [lit, dark].
  chip(g, x, y, s, c, a, spin, vx, vy, id) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(spin);
    const n = 4 + (id % 2);
    const pts = [];
    for (let k = 0; k < n; k++) {
      const an = (k / n) * TAU + hash(id, k) * 0.9;
      const rr = s * (0.6 + 0.5 * hash(id, k + 9));
      pts.push([Math.cos(an) * rr, Math.sin(an) * rr * 0.8]);
    }
    g.beginPath();
    pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)));
    g.closePath();
    g.fillStyle = c[1];
    g.fill();
    g.lineWidth = Math.max(0.8, s * 0.28);
    g.strokeStyle = INK;
    g.stroke();
    g.beginPath();
    g.moveTo(...pts[0]);
    g.lineTo(...pts[1]);
    g.lineTo(0, 0);
    g.closePath();
    g.fillStyle = c[0];
    g.fill();
    g.restore();
  },
  // A hot fleck: a white-hot head with a soft glow and a tail that tapers back along its way, cooling to the colour as it fades.
  spark(g, x, y, s, c, a, spin, vx, vy) {
    const v = Math.hypot(vx, vy) || 1;
    const L = Math.min(14, 1.5 + v * 0.02) * s;
    const ux = vx / v, uy = vy / v, px = -uy, py = ux;
    const w = s * 0.55;
    const al = Math.min(1, a * 1.3);
    g.globalAlpha = al * 0.35;
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, s * 1.6, 0, TAU);
    g.fill();
    const lg = g.createLinearGradient(x, y, x - ux * L, y - uy * L);
    lg.addColorStop(0, '#fffdf2');
    lg.addColorStop(0.3, c);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = al;
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(x + px * w, y + py * w);
    g.quadraticCurveTo(x + ux * w * 1.4, y + uy * w * 1.4, x - px * w, y - py * w);
    g.lineTo(x - ux * L, y - uy * L);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  },
  // A drop of liquid stretched along its way, with a glint.
  drop(g, x, y, s, c, a, spin, vx, vy) {
    const v = Math.hypot(vx, vy);
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    if (v > 1) g.rotate(Math.atan2(vy, vx));
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, s * (1 + Math.min(1.6, v / 260)), s * 0.8, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.beginPath();
    g.arc(s * 0.3, -s * 0.3, s * 0.28, 0, TAU);
    g.fill();
    g.restore();
  },
  // A thin splinter of wood.
  splinter(g, x, y, s, c, a, spin) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(spin);
    // A sliver pointed at both ends, a touch bent.
    g.beginPath();
    g.moveTo(-s * 1.7, 0);
    g.quadraticCurveTo(-s * 0.4, -s * 0.55, s * 1.7, -s * 0.1);
    g.quadraticCurveTo(s * 0.2, s * 0.45, -s * 1.7, 0);
    g.closePath();
    g.lineWidth = 0.5;
    g.strokeStyle = 'rgba(11,10,9,.7)';
    g.stroke();
    g.fillStyle = c;
    g.fill();
    g.restore();
  },
  // A sliver of ice: clear, with a bright edge.
  shard(g, x, y, s, c, a, spin) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(spin);
    g.beginPath();
    g.moveTo(0, -s);
    g.lineTo(s * 0.45, 0);
    g.lineTo(0, s * 0.7);
    g.lineTo(-s * 0.4, 0);
    g.closePath();
    g.fillStyle = 'rgba(190,235,255,.55)';
    g.fill();
    g.strokeStyle = 'rgba(240,252,255,.95)';
    g.lineWidth = 0.9;
    g.stroke();
    g.restore();
  },
  // A strip of ribbon fluttering (c is [face, edge]).
  ribbon(g, x, y, s, c, a, spin) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(spin);
    g.scale(1, Math.cos(spin * 3));
    g.fillStyle = c[0];
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-s * 1.4, -s * 0.35);
    g.quadraticCurveTo(0, -s * 0.9, s * 1.4, -s * 0.35);
    g.lineTo(s * 1.4, s * 0.35);
    g.quadraticCurveTo(0, -s * 0.2, -s * 1.4, s * 0.35);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  },
  // A single raindrop line.
  rain(g, x, y, s, c, a, spin, vx, vy) {
    const v = Math.hypot(vx, vy) || 1;
    g.strokeStyle = c;
    g.globalAlpha = a;
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - (vx / v) * s, y - (vy / v) * s);
    g.stroke();
    g.globalAlpha = 1;
  },
};
const STONE = [['#b9ad97', '#7d7262'], ['#a69a84', '#6d6354'], ['#c8bda7', '#8a7f6d']];
const DUSTC = '196,180,150';

// A one-off flash: a soft hot core and a few tapered, slightly bent tongues of light of uneven length (no ruled rays), shrinking as
// they fade. dir (radians) aims it like a muzzle flash; without it the tongues go all round.
function flash(g, T, t0, x, y, size, color = '255,240,200', ms = 140, dir) {
  const u = (T - t0) / ms;
  if (u < 0 || u > 1) return;
  const a = (1 - u) ** 1.4;
  const R = size * (0.55 + 0.6 * eout(u));
  const gr = g.createRadialGradient(x, y, 0, x, y, R);
  gr.addColorStop(0, `rgba(255,255,250,${a})`);
  gr.addColorStop(0.25, `rgba(${color},${0.75 * a})`);
  gr.addColorStop(0.6, `rgba(${color},${0.22 * a})`);
  gr.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, R, 0, TAU);
  g.fill();
  const n = dir === undefined ? 7 : 5;
  const shrink = 1 - sm((u - 0.25) / 0.75);
  for (let k = 0; k < n; k++) {
    const h = (j) => hash(k + 1, t0 * 0.37 + j);
    const an = dir === undefined ? (k / n) * TAU + h(1) * 0.7 + t0 : dir + (k - (n - 1) / 2) * 0.32 + (h(1) - 0.5) * 0.2;
    const main = dir !== undefined && k === (n - 1) / 2;
    const L = size * (main ? 1.5 : 0.55 + 0.75 * h(2)) * (0.7 + 0.5 * eout(u)) * shrink;
    if (L < 1) continue;
    const w = size * (main ? 0.24 : 0.12 + 0.08 * h(3)) * shrink;
    const bend = (h(4) - 0.5) * 0.5;
    const c = Math.cos(an), s2 = Math.sin(an), px = -s2, py = c;
    const r0 = size * 0.12;
    const tx = x + c * L, ty = y + s2 * L;
    const mx = x + c * L * 0.45 + px * L * bend * 0.3, my = y + s2 * L * 0.45 + py * L * bend * 0.3;
    const lg = g.createLinearGradient(x, y, tx, ty);
    lg.addColorStop(0, `rgba(255,253,240,${0.95 * a})`);
    lg.addColorStop(0.5, `rgba(${color},${0.7 * a})`);
    lg.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(x + c * r0 + px * w, y + s2 * r0 + py * w);
    g.quadraticCurveTo(mx + px * w * 0.6, my + py * w * 0.6, tx, ty);
    g.quadraticCurveTo(mx - px * w * 0.6, my - py * w * 0.6, x + c * r0 - px * w, y + s2 * r0 - py * w);
    g.closePath();
    g.fill();
  }
}
// A round from a gun: a hot slug and a fading streak behind it.
function round(g, x, y, dir, len = 26, w = 3, hot = '255,214,120') {
  const gr = g.createLinearGradient(x, y, x - dir * len, y);
  gr.addColorStop(0, `rgba(${hot},.95)`);
  gr.addColorStop(1, `rgba(${hot},0)`);
  g.strokeStyle = gr;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x - dir * len, y);
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, w * 1.5 + 1, w * 0.8 + 1, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#fff4d0';
  g.beginPath();
  g.ellipse(x, y, w * 1.5, w * 0.8, 0, 0, TAU);
  g.fill();
}
// The air behind something fast: a soft tapered smear, a little bowed, brightest at the thing and gone at the tail (no ruled lines).
function wake(g, x, y, dir, len, w, a = 0.2, rgb = '255,240,215', bow = 0.06) {
  if (len < 2 || a <= 0) return;
  const tx = x - dir * len;
  const lg = g.createLinearGradient(x, y, tx, y);
  lg.addColorStop(0, `rgba(${rgb},${a})`);
  lg.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = lg;
  g.beginPath();
  g.moveTo(x, y - w);
  g.quadraticCurveTo(x - dir * len * 0.5, y - w * 0.6 + len * bow * 0.2, tx, y + len * bow * 0.15);
  g.quadraticCurveTo(x - dir * len * 0.5, y + w * 0.6 + len * bow * 0.2, x, y + w);
  g.closePath();
  g.fill();
}
// Hit: the struck one goes white for a moment (the game flashes them).
function hitFlash(T, t0) {
  return T >= t0 && T < t0 + 90;
}

// ---------- The stage ----------
// The hall: big broken stone blocks, warm lamp light from the top left, a stone floor with a lit lip. Drawn once per size into a canvas.
let BG = null;
function stage(g, unit) {
  g.drawImage(hall(unit), 0, 0, 960, 540);
}
// The hall baked (960 by 540, floor top at FY), for the clips and for the bag's live preview (gearpreview.js).
function hall(unit) {
  // Baked once at the sharpest zoom any clip needs (capped at 4096 px wide), and only again if the canvas grows past it.
  unit = Math.min(unit, 4096 / 960);
  if (!BG || BG.unit < unit) {
    const c = document.createElement('canvas');
    c.width = Math.round(960 * unit);
    c.height = Math.round(540 * unit);
    const h = c.getContext('2d');
    h.setTransform(unit, 0, 0, unit, 0, 0);
    paintHall(h);
    BG = { c, unit };
  }
  return BG.c;
}
function stonePoly(h, x0, y0, x1, y1, seed) {
  // A block whose edges wander a little and whose corners are knocked off.
  const j = (k, a) => (hash(seed, k) - 0.5) * a;
  const pts = [
    [x0 + 3 + j(1, 2), y0 + j(2, 1.5)], [lerp(x0, x1, 0.5) + j(3, 6), y0 + j(4, 2)], [x1 - 3 + j(5, 2), y0 + j(6, 1.5)],
    [x1 + j(7, 1.5), y0 + 3], [x1 + j(8, 2), lerp(y0, y1, 0.5) + j(9, 3)], [x1 + j(10, 1.5), y1 - 3],
    [x1 - 3 + j(11, 2), y1 + j(12, 1.5)], [lerp(x0, x1, 0.45) + j(13, 6), y1 + j(14, 2)], [x0 + 3 + j(15, 2), y1 + j(16, 1.5)],
    [x0 + j(17, 1.5), y1 - 3], [x0 + j(18, 2), lerp(y0, y1, 0.5) + j(19, 3)], [x0 + j(20, 1.5), y0 + 3],
  ];
  h.beginPath();
  pts.forEach((p, k) => (k ? h.lineTo(...p) : h.moveTo(...p)));
  h.closePath();
}
function paintHall(h) {
  // The wall's base tone with the lamp's warmth from the top left.
  const lamp = h.createRadialGradient(170, 40, 20, 300, 160, 900);
  lamp.addColorStop(0, '#5a4f42');
  lamp.addColorStop(0.45, '#3a342d');
  lamp.addColorStop(1, '#1f1c19');
  h.fillStyle = lamp;
  h.fillRect(0, 0, 960, FY);
  // Courses of blocks, each its own shade, lit along its top and left, darker under.
  let y = -6;
  let row = 0;
  while (y < FY - 4) {
    const rh = 30 + hash(row, 3) * 10;
    let x = -30 - hash(row, 5) * 60;
    let k = 0;
    while (x < 980) {
      const w = 46 + hash(row, k + 10) * 46;
      const x0 = x + 2;
      const x1 = x + w - 2;
      const y0 = y + 2;
      const y1 = Math.min(FY - 2, y + rh - 2);
      const seed = row * 31 + k;
      const lit = cl(1 - Math.hypot((x0 + x1) / 2 - 170, (y0 + y1) / 2 - 40) / 1000);
      const tone = 0.75 + 0.5 * hash(seed, 1);
      const base = [58, 51, 43].map((v) => Math.round(v * tone * (0.55 + 0.7 * lit)));
      stonePoly(h, x0, y0, x1, y1, seed);
      const gr = h.createLinearGradient(x0, y0, x1 * 0.2 + x0 * 0.8, y1);
      gr.addColorStop(0, `rgb(${base.map((v) => v + 16).join(',')})`);
      gr.addColorStop(1, `rgb(${base.map((v) => Math.max(0, v - 10)).join(',')})`);
      h.fillStyle = gr;
      h.fill();
      h.lineWidth = 2.2;
      h.strokeStyle = 'rgba(8,7,6,.85)';
      h.stroke();
      // Lit top edge.
      h.strokeStyle = `rgba(255,226,170,${0.05 + 0.16 * lit})`;
      h.lineWidth = 1.2;
      h.beginPath();
      h.moveTo(x0 + 5, y0 + 2.2);
      h.lineTo(x1 - 6, y0 + 2.2 + (hash(seed, 2) - 0.5) * 1.5);
      h.stroke();
      // Pits and a crack or two.
      for (let p = 0; p < 4; p++) {
        const px = lerp(x0 + 6, x1 - 6, hash(seed, p + 20));
        const py = lerp(y0 + 6, y1 - 6, hash(seed, p + 30));
        h.fillStyle = `rgba(0,0,0,${0.12 + 0.1 * hash(seed, p)})`;
        h.beginPath();
        h.ellipse(px, py, 1.2 + hash(seed, p + 40) * 2.2, 0.8 + hash(seed, p + 50), hash(seed, p) * 3, 0, TAU);
        h.fill();
      }
      if (hash(seed, 60) > 0.55) {
        h.strokeStyle = 'rgba(0,0,0,.35)';
        h.lineWidth = 1;
        h.beginPath();
        let cx = lerp(x0 + 10, x1 - 10, hash(seed, 61));
        let cy = y0 + 4;
        h.moveTo(cx, cy);
        for (let s = 0; s < 4; s++) {
          cx += (hash(seed, 70 + s) - 0.5) * 12;
          cy += (y1 - y0) / 5;
          h.lineTo(cx, cy);
        }
        h.stroke();
      }
      x += w;
      k++;
    }
    y += rh;
    row++;
  }
  // Soot toward the floor and the far edges.
  const soot = h.createLinearGradient(0, FY - 140, 0, FY);
  soot.addColorStop(0, 'rgba(0,0,0,0)');
  soot.addColorStop(1, 'rgba(0,0,0,.42)');
  h.fillStyle = soot;
  h.fillRect(0, FY - 140, 960, 140);
  const side = h.createLinearGradient(0, 0, 960, 0);
  side.addColorStop(0, 'rgba(0,0,0,0)');
  side.addColorStop(0.7, 'rgba(0,0,0,.05)');
  side.addColorStop(1, 'rgba(0,0,0,.4)');
  h.fillStyle = side;
  h.fillRect(0, 0, 960, FY);
  floorSlab(h, -10, 970);
}
// A run of floor: a lit lip, then the face of the slabs, cut at uneven joints, dark below.
function floorSlab(h, x0, x1, top = FY) {
  h.fillStyle = '#2a2520';
  h.fillRect(x0, top, x1 - x0, 540 - top);
  let x = x0;
  let k = 0;
  while (x < x1) {
    const w = Math.min(x1 - x, 90 + hash(k, x0) * 80);
    const seed = 900 + k + x0;
    stonePoly(h, x + 1, top + 1, x + w - 1, top + 34, seed);
    const gr = h.createLinearGradient(0, top, 0, top + 34);
    gr.addColorStop(0, '#6e6354');
    gr.addColorStop(0.2, '#5a5045');
    gr.addColorStop(1, '#3b342d');
    h.fillStyle = gr;
    h.fill();
    h.strokeStyle = 'rgba(8,7,6,.9)';
    h.lineWidth = 2;
    h.stroke();
    for (let p = 0; p < 5; p++) {
      h.fillStyle = `rgba(0,0,0,${0.15 + 0.1 * hash(seed, p)})`;
      h.beginPath();
      h.ellipse(x + 6 + hash(seed, p + 3) * (w - 12), top + 9 + hash(seed, p + 8) * 20, 1 + hash(seed, p + 13) * 2, 0.7, 0, 0, TAU);
      h.fill();
    }
    x += w;
    k++;
  }
  // The lip that catches the light, and the ink line the game draws on floors.
  h.fillStyle = 'rgba(255,230,180,.16)';
  h.fillRect(x0, top + 1, x1 - x0, 2);
  h.fillStyle = INK;
  h.fillRect(x0, top - 1, x1 - x0, 2);
  const deep = h.createLinearGradient(0, top + 30, 0, 540);
  deep.addColorStop(0, 'rgba(0,0,0,.2)');
  deep.addColorStop(1, 'rgba(0,0,0,.75)');
  h.fillStyle = deep;
  h.fillRect(x0, top + 30, x1 - x0, 540 - top - 30);
}
// A stone ledge or block drawn over the hall: its top at y, from x0 to x1, down to y1.
function block(g, x0, x1, y, y1, seed = 1) {
  // Mortar behind, then courses of cut stones, lit along their tops, a lit lip on the top course.
  stonePoly(g, x0, y, x1, y1, seed);
  g.fillStyle = '#16130f';
  g.fill();
  g.save();
  g.clip();
  let yy = y;
  let row = 0;
  while (yy < y1) {
    const rh = 20 + hash(seed + row, 3) * 10;
    let xx = x0 - hash(seed, row) * 30;
    let k = 0;
    while (xx < x1) {
      const w = 26 + hash(seed + row, k + 5) * 34;
      const sd = seed * 97 + row * 13 + k;
      stonePoly(g, xx + 1.2, yy + 1.2, xx + w - 1.2, yy + rh - 1.2, sd);
      const tn = 0.8 + 0.4 * hash(sd, 1);
      const top = row === 0 ? 1.25 : 1;
      const gr = g.createLinearGradient(xx, yy, xx + w * 0.3, yy + rh);
      gr.addColorStop(0, `rgb(${[112, 101, 87].map((v) => Math.round(v * tn * top)).join(',')})`);
      gr.addColorStop(1, `rgb(${[64, 57, 49].map((v) => Math.round(v * tn)).join(',')})`);
      g.fillStyle = gr;
      g.fill();
      g.lineWidth = 1.4;
      g.strokeStyle = 'rgba(8,7,6,.9)';
      g.stroke();
      g.fillStyle = 'rgba(255,230,180,.14)';
      g.fillRect(xx + 4, yy + 2.2, w - 10, 1.2);
      for (let p = 0; p < 3; p++) {
        g.fillStyle = `rgba(0,0,0,${0.15 + 0.12 * hash(sd, p)})`;
        g.beginPath();
        g.ellipse(xx + 5 + hash(sd, p + 3) * (w - 10), yy + 5 + hash(sd, p + 8) * (rh - 10), 0.8 + hash(sd, p + 13) * 1.6, 0.7, 0, 0, TAU);
        g.fill();
      }
      xx += w;
      k++;
    }
    yy += rh;
    row++;
  }
  const sh = g.createLinearGradient(0, y, 0, y1);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = sh;
  g.fillRect(x0 - 4, y, x1 - x0 + 8, y1 - y);
  g.restore();
  stonePoly(g, x0, y, x1, y1, seed);
  g.lineWidth = 2.4;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = 'rgba(255,230,180,.22)';
  g.fillRect(x0 + 4, y + 1.6, x1 - x0 - 8, 1.6);
}

// ---------- Status marks over a head, in the game's ink style ----------
function mark(g, x, y, kind, a = 1, T = 0) {
  if (a <= 0.01) return;
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  // A dark disc with a cream ring.
  g.fillStyle = 'rgba(12,10,9,.82)';
  g.beginPath();
  g.arc(0, 0, 11, 0, TAU);
  g.fill();
  g.strokeStyle = CREAM;
  g.lineWidth = 1.4;
  g.stroke();
  g.strokeStyle = CREAM;
  g.fillStyle = CREAM;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (kind === 'nogun') {
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-6, -2);
    g.lineTo(5, -2);
    g.lineTo(5, 1);
    g.lineTo(-1, 1);
    g.lineTo(-2, 5);
    g.lineTo(-5, 5);
    g.lineTo(-4, 1);
    g.lineTo(-6, 1);
    g.closePath();
    g.stroke();
  } else if (kind === 'noskill') {
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(2, -7);
    g.lineTo(-3, 1);
    g.lineTo(1, 1);
    g.lineTo(-2, 7);
    g.stroke();
  } else if (kind === 'slow') {
    g.lineWidth = 1.8;
    for (const dx of [-3, 2]) {
      g.beginPath();
      g.moveTo(dx + 2, -5);
      g.lineTo(dx - 2, 0);
      g.lineTo(dx + 2, 5);
      g.stroke();
    }
    return g.restore();
  } else if (kind === 'flip') {
    // Two arrows chasing round: left and right swapped.
    const s = T * 0.006;
    g.lineWidth = 1.8;
    for (const k of [0, Math.PI]) {
      g.beginPath();
      g.arc(0, 0, 6, s + k, s + k + 2.2);
      g.stroke();
      const ex = Math.cos(s + k + 2.2) * 6;
      const ey = Math.sin(s + k + 2.2) * 6;
      const tx = -Math.sin(s + k + 2.2);
      const ty = Math.cos(s + k + 2.2);
      g.beginPath();
      g.moveTo(ex + tx * 3 - ty * 2.4, ey + ty * 3 + tx * 2.4);
      g.lineTo(ex, ey);
      g.lineTo(ex + tx * 3 + ty * 2.4, ey + ty * 3 - tx * 2.4);
      g.stroke();
    }
    return g.restore();
  } else if (kind === 'nojump') {
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, 6);
    g.lineTo(0, -3);
    g.moveTo(-4, 0);
    g.lineTo(0, -4);
    g.lineTo(4, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(-5, 6);
    g.lineTo(5, 6);
    g.stroke();
    return g.restore();
  }
  // The slash.
  g.strokeStyle = '#e0503f';
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(-7, 7);
  g.lineTo(7, -7);
  g.stroke();
  g.restore();
}

// ---------- Sounds ----------
// New sounds go through the game's own synth and mix (audio.js), added once; the game's existing sounds play by name.
export function addSounds() {
  const A = PC.Audio;
  if (!A.addSounds || A.hasSound('s2ricochet')) return;
  const { tone, swell, noise, plateHit, bandSweep, motor, click } = A.SYN;
  const ac = () => A.SYN.ac;
  // A sung vowel: a sawtooth with vibrato through two vowel formants, rising in and fading.
  const voice = (n, dur, delay, vol, f1 = 760, f2 = 1180) => {
    const c = ac();
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(n, t);
    const lfo = c.createOscillator();
    lfo.frequency.value = 5.6;
    const lg = c.createGain();
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(n * 0.022, t + dur * 0.5);
    lfo.connect(lg).connect(o.frequency);
    const v = c.createGain();
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(vol, t + 0.12);
    v.gain.setValueAtTime(vol, t + dur * 0.7);
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [f, q, k] of [[f1, 9, 1], [f2, 11, 0.6], [2600, 14, 0.18]]) {
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = q;
      const kg = c.createGain();
      kg.gain.value = k;
      o.connect(bp).connect(kg).connect(v);
    }
    v.connect(A.SYN.bus);
    o.start(t);
    lfo.start(t);
    o.stop(t + dur);
    lfo.stop(t + dur);
  };
  A.addSounds({
    // Sniper: the heavy round off the stone: a hard tick, a whining tail that falls and wobbles, grit.
    s2ricochet: () => (click(0, 0.5), noise(0.06, 0.4, 4200, 0, 'bandpass', 1.4), tone(3400, 1300, 0.42, 'sine', 0.12, 0.01), tone(3520, 1240, 0.42, 'sine', 0.08, 0.012), noise(0.18, 0.18, 1600, 0.02)),
    s2heavyshot: () => (tone(160, 42, 0.36, 'sawtooth', 0.42), noise(0.32, 0.7, 1500), click(0, 0.5), noise(0.5, 0.12, 600, 0.05)),
    // Kalpe: nine iron caltrops bouncing on stone.
    s2caltrops: () => [0, 0.05, 0.09, 0.14, 0.2, 0.24, 0.31, 0.37, 0.45, 0.52, 0.6].forEach((d, i) => (tone(2300 + (i % 4) * 340, 1900 + (i % 3) * 300, 0.05, 'triangle', 0.11 - i * 0.006, d + 0.12), click(d + 0.12, 0.1))),
    s2spike: () => (click(0, 0.35), tone(1800, 1500, 0.04, 'triangle', 0.08), tone(240, 120, 0.1, 'sine', 0.25)),
    // Sprinter: a long scuff along the stone, grit kicked up.
    s2slide: () => {
      // Cloth and boot rubber dragged over stone: a low rush under a grain of short scrapes that thin out as he slows.
      bandSweep(0.85, 0.32, 1700, 420, 0, 0.9);
      noise(0.8, 0.1, 380);
      for (let k = 0; k < 16; k++) noise(0.03 + Math.random() * 0.03, 0.09 * (1 - k / 18), 1800 + Math.random() * 1600, 0.04 + k * 0.048, 'bandpass', 3);
      tone(90, 60, 0.12, 'sine', 0.25, 0.02);
    },
    s2slidestop: () => (noise(0.16, 0.16, 900, 0, 'bandpass', 1.6), tone(110, 70, 0.08, 'sine', 0.12)),
    s2trip: () => (click(0, 0.35), noise(0.08, 0.3, 1400, 0, 'bandpass', 1.4), tone(180, 90, 0.12, 'triangle', 0.18, 0.02), noise(0.12, 0.12, 2200, 0.05, 'highpass')),
    s2thud: () => (tone(110, 45, 0.28, 'sine', 0.75), noise(0.3, 0.4, 600), click(0.01, 0.25), noise(0.4, 0.1, 300, 0.08), tone(70, 40, 0.2, 'sine', 0.3, 0.12)),
    // Shifter: a wet suction as he sticks, a peel when he lets go.
    s2cling: () => (tone(120, 380, 0.12, 'sine', 0.35), noise(0.12, 0.3, 700, 0, 'bandpass', 2.5), tone(900, 300, 0.08, 'sine', 0.12, 0.08)),
    s2peel: () => (noise(0.16, 0.3, 1400, 0, 'bandpass', 2.4), tone(500, 1300, 0.08, 'sine', 0.12), tone(260, 90, 0.2, 'sine', 0.2, 0.05)),
    // Santa: the spool spinning out, the ribbon cinched with a sleigh-bell jingle, the snap free.
    s2spool: () => [0, 0.06, 0.12, 0.18, 0.24, 0.3].forEach((d, i) => (click(d, 0.12), tone(900 + i * 40, 940 + i * 40, 0.03, 'triangle', 0.04, d))),
    s2spooldrop: () => (tone(520, 420, 0.05, 'triangle', 0.08), click(0, 0.15), tone(480, 380, 0.04, 'triangle', 0.05, 0.22), click(0.22, 0.08)),
    s2wrap: () => (bandSweep(0.4, 0.3, 1200, 3600, 0, 2), bandSweep(0.3, 0.22, 1600, 4000, 0.2, 2), [0, 0.05, 0.11, 0.16].forEach((d) => (tone(2640, 2600, 0.25, 'sine', 0.05, 0.42 + d), tone(3960, 3900, 0.18, 'sine', 0.03, 0.42 + d))), click(0.42, 0.2)),
    s2ribbonsnap: () => (click(0, 0.5), noise(0.06, 0.4, 3000, 0, 'highpass'), bandSweep(0.5, 0.18, 2800, 900, 0.02, 1.4)),
    // Dusk: she sinks into ink (a deep glug), the slick hiss as she slides, the rise (a wet pull up).
    s2melt: () => (tone(220, 60, 0.4, 'sine', 0.45), noise(0.4, 0.25, 500, 0, 'bandpass', 1.8), tone(500, 180, 0.12, 'sine', 0.12, 0.1), tone(380, 140, 0.12, 'sine', 0.1, 0.22)),
    s2inkslide: () => {
      // A wet glide: a soft low rush, the ink's surface lapping in small bubbles along the way.
      bandSweep(1.2, 0.16, 500, 1100, 0, 1.2);
      noise(1.2, 0.05, 260);
      for (let k = 0; k < 9; k++) tone(180 + Math.random() * 160, 420 + Math.random() * 260, 0.05, 'sine', 0.07, 0.08 + k * 0.12 + Math.random() * 0.04);
    },
    s2shadow: () => (noise(0.35, 0.22, 700, 0, 'bandpass', 1.1), tone(260, 90, 0.4, 'sine', 0.22), tone(520, 180, 0.25, 'sine', 0.06, 0.05)),
    s2rise: () => (tone(70, 260, 0.35, 'sine', 0.45), noise(0.35, 0.25, 600, 0, 'bandpass', 1.4), tone(300, 900, 0.12, 'sine', 0.1, 0.22)),
    // Aquilles: a heavy spear's whoosh, the thud into a body with a bronze ring, then it clattering down.
    s2spear: () => (bandSweep(0.5, 0.4, 300, 1200, 0, 1), noise(0.3, 0.12, 500)),
    s2spearhit: () => (tone(110, 40, 0.3, 'sine', 0.8), noise(0.2, 0.5, 900), plateHit(420, 0.9, 0.1, 0.01)),
    s2clatter: () => [0, 0.18, 0.3, 0.38].forEach((d, i) => (tone(420 - i * 30, 300, 0.07, 'triangle', 0.2 - i * 0.04, d), noise(0.05, 0.2 - i * 0.04, 1400, d))),
    // Euan: the card flicked and spinning, the swap (two pops and a little rising shimmer).
    s2card: () => (noise(0.05, 0.32, 3400, 0, 'bandpass', 1.8), [0, 0.05, 0.1, 0.15, 0.2, 0.25].forEach((d) => noise(0.02, 0.08, 5200, d + 0.04, 'bandpass', 4))),
    s2swap: () => (noise(0.3, 0.5, 900), tone(240, 90, 0.18, 'sine', 0.3), noise(0.25, 0.35, 1100, 0.07), [0, 0.06, 0.12, 0.18].forEach((d, i) => tone([1046, 1318, 1568, 2093][i], [1046, 1318, 1568, 2093][i], 0.3, 'sine', 0.06, 0.1 + d))),
    // Rods: the reel screaming as the plank comes in, the plank slapped onto the floor's edge.
    s2reel: () => [0, 0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.36, 0.4, 0.44, 0.48].forEach((d) => (click(d, 0.1), tone(1300, 1200, 0.02, 'square', 0.02, d))),
    s2plankset: () => (tone(160, 70, 0.3, 'sine', 0.7), noise(0.18, 0.5, 1100), click(0, 0.4), tone(330, 240, 0.12, 'triangle', 0.15), noise(0.4, 0.08, 2400, 0.08, 'bandpass', 1)),
    s2plankbreak: () => (click(0, 0.6), tone(700, 120, 0.25, 'sawtooth', 0.12), noise(0.35, 0.45, 1800), [0.05, 0.11, 0.18].forEach((d) => click(d, 0.3))),
    // Bourbon: one spike bursting up through the floor, a crumble back down.
    s2spikeup: () => (tone(90, 34, 0.32, 'sine', 0.55), noise(0.22, 0.4, 900), click(0, 0.3), noise(0.15, 0.2, 2200, 0.03, 'bandpass', 1)),
    s2crumble: () => (noise(0.7, 0.3, 700), [0, 0.07, 0.15, 0.24, 0.33, 0.45].forEach((d, i) => click(d, 0.2 - i * 0.02)), tone(80, 40, 0.5, 'sine', 0.3)),
    // Rime: frost racing out over the stone (a crackle climbing), the hiss and squeal of boots sliding on ice.
    s2freeze: () => (bandSweep(0.6, 0.25, 2500, 7000, 0, 2), [0, 0.04, 0.09, 0.13, 0.19, 0.24, 0.3, 0.37, 0.44].forEach((d, i) => tone(3000 + i * 260, 2800 + i * 260, 0.04, 'sine', 0.05, d)), tone(1900, 1880, 0.8, 'sine', 0.025, 0.2)),
    s2iceslide: () => (bandSweep(1.2, 0.18, 5000, 2200, 0, 3), tone(1400, 1100, 0.18, 'triangle', 0.06, 0.1), tone(1500, 1200, 0.16, 'triangle', 0.05, 0.55)),
    // Tether: the anchor driven into stone, the line paying out, the yank back.
    s2anchor: () => (click(0, 0.5), plateHit(1300, 0.35, 0.08), click(0.12, 0.45), plateHit(1400, 0.3, 0.06, 0.12), tone(220, 120, 0.15, 'sine', 0.3, 0.12)),
    s2yank: () => (noise(0.05, 0.5, 2600, 0, 'highpass'), tone(180, 1100, 0.16, 'sawtooth', 0.12), bandSweep(0.5, 0.3, 3000, 900, 0.05, 1.4), [0.1, 0.16, 0.22, 0.28, 0.34].forEach((d) => click(d, 0.15))),
    // Seedea: a wordless three-note song, sung "ah", with a shimmer like light on water.
    s2siren: () => ([[440, 0, 0.55], [523, 0.5, 0.55], [659, 1.0, 0.75]].forEach(([n, d, l]) => voice(n, l, d, 0.16)), [0, 0.3, 0.6, 0.9, 1.2].forEach((d, i) => tone(2093 + i * 120, 2093 + i * 120, 0.5, 'sine', 0.012, d))),
    s2sirenbreak: () => (noise(0.12, 0.3, 3200, 0, 'bandpass', 1.2), tone(1400, 400, 0.18, 'sine', 0.08)),
    // Cassio: the engine blipped twice and held wide open, and the blast's thump.
    s2rev: () => (motor([[0, 70], [0.15, 160], [0.3, 110], [0.5, 230], [1.1, 260], [1.5, 90]], 0.16, 'sawtooth', 0, 900), motor([[0, 35], [0.15, 80], [0.3, 55], [0.5, 115], [1.1, 130], [1.5, 45]], 0.18, 'square', 0, 500), noise(1.5, 0.08, 400)),
    s2roarblast: () => (tone(90, 30, 0.5, 'sine', 0.7), noise(0.6, 0.45, 600), bandSweep(0.7, 0.2, 1200, 300, 0, 1)),
    // Dextar: steel meeting a round: a bright shing that rings, a spark crack.
    s2parry: () => (click(0, 0.6), noise(0.05, 0.4, 6000, 0, 'highpass'), plateHit(1760, 1.1, 0.09), tone(5200, 4200, 0.2, 'sine', 0.05)),
    // Vi: a glassy swirl that turns over on itself, two notes swapping places.
    s2mindflip: () => ([[880, 1320], [1320, 880]].forEach(([a, b], i) => (tone(a, b, 0.6, 'sine', 0.09, i * 0.04), tone(a * 1.006, b * 1.006, 0.6, 'sine', 0.06, i * 0.04))), bandSweep(0.6, 0.12, 600, 3000, 0, 3), tone(220, 330, 0.5, 'triangle', 0.05)),
    // Mae: the cloud gathering (a soft low roll), the rain.
    s2cloud: () => (swell(55, 1.4, 0.3), noise(1.4, 0.1, 300), bandSweep(1.2, 0.08, 400, 900, 0.2, 1)),
    s2rain: () => (bandSweep(2.6, 0.16, 3800, 3000, 0, 0.6), noise(2.6, 0.06, 900), [0.2, 0.35, 0.5, 0.7, 0.9, 1.1, 1.3, 1.6, 1.8, 2.1, 2.3].forEach((d, i) => tone(1800 + (i % 3) * 400, 900, 0.04, 'sine', 0.035, d))),
    s2smallhop: () => (tone(300, 420, 0.06, 'sine', 0.08), noise(0.08, 0.12, 1800, 0, 'bandpass', 1.5)),
    // Shifter: a soft pop into smoke, the crate set down; a knock as a round hits it; the boards bursting.
    s2poof: () => (noise(0.3, 0.4, 900, 0, 'bandpass', 0.8), tone(400, 140, 0.18, 'sine', 0.25)),
    s2crateset: () => (tone(130, 70, 0.14, 'sine', 0.5), noise(0.1, 0.35, 700, 0, 'bandpass', 1.4), click(0, 0.3), tone(260, 200, 0.07, 'triangle', 0.12, 0.02)),
    s2cratehit: () => (click(0, 0.6), noise(0.08, 0.45, 1600, 0, 'bandpass', 1.6), tone(220, 120, 0.12, 'triangle', 0.3), noise(0.15, 0.12, 3200, 0.03, 'highpass')),
    s2cratebreak: () => (click(0, 0.6), tone(180, 60, 0.3, 'sawtooth', 0.15), noise(0.4, 0.5, 1500), [0.04, 0.09, 0.15, 0.22, 0.3].forEach((d, i) => (click(d, 0.3 - i * 0.04), tone(320 - i * 25, 240, 0.05, 'triangle', 0.1, d))), noise(0.3, 0.2, 700, 0.05)),
    // Rods: the sidearm swish, a wet slap on the stone, a boot squeak as they go, the fish flopping.
    s2fishthrow: () => (bandSweep(0.3, 0.3, 500, 1700, 0, 1.2), noise(0.05, 0.12, 2500, 0.02, 'bandpass', 3)),
    s2fishslap: () => (noise(0.09, 0.6, 1200, 0, 'bandpass', 1.1), tone(160, 70, 0.1, 'sine', 0.35), noise(0.2, 0.15, 3600, 0.02, 'highpass')),
    s2slip: () => (tone(1500, 2300, 0.09, 'sine', 0.06), noise(0.12, 0.18, 2400, 0, 'bandpass', 4)),
    s2flop: () => (noise(0.05, 0.3, 1100, 0, 'bandpass', 1.4), tone(140, 90, 0.05, 'sine', 0.15), noise(0.04, 0.18, 1300, 0.12, 'bandpass', 1.4)),
    // Mae: the grip drawn off her back, the umbrella whirring as it turns, a hard thwack, the catch and the slide back into place.
    s2draw: () => (noise(0.16, 0.18, 2200, 0, 'bandpass', 2), tone(700, 900, 0.06, 'triangle', 0.05, 0.1)),
    s2parasol: () => (noise(0.5, 0.12, 900), [0, 0.07, 0.14, 0.21, 0.28, 0.35].forEach((d, i) => noise(0.05, 0.2 - i * 0.02, 1400, d, 'bandpass', 2.4)), bandSweep(0.4, 0.16, 600, 1500, 0, 1)),
    s2parasolhit: () => (tone(120, 50, 0.22, 'sine', 0.7), click(0, 0.6), noise(0.12, 0.45, 1300), tone(520, 380, 0.08, 'triangle', 0.12)),
    s2catch: () => (click(0, 0.45), tone(340, 260, 0.06, 'triangle', 0.15), noise(0.06, 0.2, 2000, 0, 'bandpass', 2)),
    s2resling: () => (noise(0.18, 0.15, 2000, 0, 'bandpass', 1.8), click(0.16, 0.25)),
    // Shade: the light going out across the room (a breath, a low fall), and coming back.
    s2dark: () => (noise(0.6, 0.35, 900, 0, 'bandpass', 0.9), tone(300, 60, 0.8, 'sine', 0.3), swell(49, 2.4, 0.22)),
    s2light: () => (noise(0.25, 0.18, 1400, 0, 'bandpass', 1), tone(120, 360, 0.3, 'sine', 0.12)),
  });
}
export function sfx(name) {
  try {
    if (PC.Audio.hasSound(name)) PC.Audio.play(name);
  } catch (e) {}
}

// ---------- The clips ----------
// Each: hero, name, dur (ms), cues [[ms, sound]], and draw(g, T). The caster is always blue, the enemy red.
const CLIPS = [];
const clip = (c) => CLIPS.push(c);

// 1. Sniper: Ricochet Round. The round leaves level, cracks off the end wall and comes back past him into the one creeping up behind.
clip({
  hero: H.SNIPER, who: 'Sniper', name: 'Ricochet Round', dur: 3600,
  line: 'One heavy round that bounces off the first wall or floor it meets and carries on. Whoever it hits gets a rifle-size shove.',
  cues: [[900, 'equip'], [1250, 's2heavyshot'], [1580, 's2ricochet'], [2190, 'hitbig']],
  cam: [110, 790],
  draw(g, T) {
    const FIRE = 1250, WALL = 760, MX = 432, Y = FY - 31, BOUNCE = FIRE + (WALL - MX) / 1.28;
    const HIT = BOUNCE + (WALL - 226) / 1.1;
    // The end wall.
    block(g, WALL, 980, 120, FY + 2, 41);
    // The one creeping up behind him, then shoved.
    const ex = (t) => key([[0, 90], [1500, 200, 'lin'], [HIT, 212, 'out'], [HIT + 500, 160, 'out']], t);
    const hit = T >= HIT;
    hero(g, T, { h: H.NINJA, c: RED, x: ex(T), f: 1, vx: T < 1500 ? 3 : hit && T < HIT + 400 ? -5 : 0, y: FY - hop(T, HIT, 380, 10), ground: !(T > HIT && T < HIT + 380), hitAgo: since(T, HIT) });
    // He turns to look once it's gone past him. The heavy round kicks him back a step.
    const f = T > BOUNCE + 260 ? -1 : 1;
    const kick = T >= FIRE && T < FIRE + 240 ? Math.min(2, Math.floor((T - FIRE) / 80)) : undefined;
    hero(g, T, { h: H.SNIPER, x: 400 - 2.5 * sm((T - FIRE) / 120) + 2.5 * sm((T - FIRE - 300) / 500), f, cast: [H.SNIPER, 880], cs: kick !== undefined ? 'kick' : undefined, ci: kick });
    // Muzzle: a forward tongue of flame, then a curl of smoke drifting up off the barrel and a brass case spun out over his shoulder.
    flash(g, T, FIRE, MX, Y, 22, '255,214,140', 110, 0);
    burst(g, T, FIRE + 30, { n: 7, x: MX + 4, y: Y, seed: 11, sp: [12, 46], ang: -0.25, spread: 1.1, g: -40, life: [0.7, 1.4], size: [3, 6], grow: 2.2, kind: 'dust', color: '205,200,190', drag: 2.4, alpha: 0.7 });
    burst(g, T, FIRE + 40, { n: 1, x: MX - 22, y: Y - 3, seed: 12, sp: [110, 130], ang: -2.2, spread: 0.2, g: 900, life: [0.7, 0.8], size: [1.4, 1.4], kind: 'chip', color: [['#e8c35a', '#9a7428']], floor: FY, fade: 'end', spin: 30 });
    if (T >= FIRE && T < BOUNCE) round(g, MX + (T - FIRE) * 1.28, Y, 1, Math.min(40, (T - FIRE) * 1.28), 3.6);
    if (T >= BOUNCE && T < HIT) round(g, WALL - 2 - (T - BOUNCE) * 1.1, Y, -1, 44, 3.6);
    // The crack off the wall: a hot star, sparks back out, stone chips and grit.
    flash(g, T, BOUNCE, WALL - 2, Y, 34, '255,200,120', 160);
    burst(g, T, BOUNCE, { n: 16, x: WALL - 2, y: Y, seed: 3, sp: [180, 520], ang: Math.PI, spread: 1.8, g: 900, life: [0.15, 0.4], size: [1, 1.8], kind: 'spark', color: ['#ffe9a8', '#ffc061', '#fff'] });
    burst(g, T, BOUNCE, { n: 9, x: WALL - 2, y: Y, seed: 4, sp: [80, 240], ang: Math.PI - 0.3, spread: 1.6, g: 1200, life: [0.6, 1.1], size: [1.6, 3.2], kind: 'chip', color: STONE, floor: FY, fade: 'end', spin: 14 });
    burst(g, T, BOUNCE, { n: 6, x: WALL - 4, y: Y, seed: 5, sp: [20, 60], ang: Math.PI, spread: 2, life: [0.5, 0.9], size: [6, 10], grow: 1.4, kind: 'dust', color: DUSTC, drag: 2 });
    // A pale scar left on the stone.
    if (T > BOUNCE) {
      g.fillStyle = `rgba(230,215,185,${0.45 * (1 - sm((T - BOUNCE - 1400) / 600))})`;
      g.beginPath();
      g.ellipse(WALL + 1, Y, 2, 4, 0, 0, TAU);
      g.fill();
    }
    flash(g, T, HIT, 228, Y, 24, '255,120,90', 120);
    burst(g, T, HIT, { n: 7, x: 226, y: Y, seed: 6, sp: [60, 180], ang: Math.PI, spread: 1.4, g: 600, life: [0.2, 0.45], size: [1, 1.6], kind: 'spark', color: ['#ffd27a', '#fff'] });
    burst(g, T, HIT + 380, { n: 5, x: 200, y: FY - 2, seed: 7, sp: [20, 70], ang: -Math.PI / 2, spread: 2.6, life: [0.5, 0.8], size: [5, 9], grow: 1.2, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 2. Ken: Big Throw (g10's pick from his fight). The net whirled overhead, its shadow chasing the enemy, then down on them.
clip({
  hero: H.TRAPPER, who: 'Ken', name: 'Big Throw', dur: 5200,
  cam: [170, 800],
  line: 'The big net whirled overhead and thrown high. Its shadow follows the nearest enemy for 1 s, stops, and it lands 0.6 s later. Anyone under it is held 1 s.',
  cues: [[500, 'bigwhirl'], [1400, 'bigheave'], [2900, 'bignetland'], [2950, 'netcatch']],
  draw(g, T) {
    const T0 = 500;
    const n = { t: (T - T0) / STEP, y: FY, c: 0 };
    const LAND = T0 + PC.Sim.BIG_LAND * STEP;
    const LOCK = T0 + (PC.Sim.BIG_WIND + PC.Sim.BIG_FOLLOW) * STEP;
    // The enemy runs back and forth, then makes a break for it too late.
    const ex = (t) => key([[0, 700], [900, 620], [1700, 760], [2300, 650], [LAND - 120, 600, 'lin'], [LAND, 590, 'out']], t);
    const caught = T >= LAND && T < LAND + 1000;
    const nx = T < LOCK ? ex(T) : ex(LOCK);
    n.c = caught ? 1 : 0;
    n.cx = ex(T);
    const ken = { x: 230, y: FY, f: 1 };
    const whirling = T >= T0 && T < LAND;
    if (T >= T0 && T < LAND + PC.Sim.BIG_LIE * STEP + 40 && n.t < PC.Sim.BIG_LAND + PC.Sim.BIG_LIE) {
      if (T >= LAND) PC.Fx.drawBigNet(g, n, nx, T, ken);
    }
    hero(g, T, { h: H.TRAPPER, x: 230, f: 1, kit: whirling ? { k: 'whirl', u: 0 } : undefined, noGun: whirling });
    hero(g, T, { h: H.SNIPER, c: RED, x: ex(T), f: vel(ex, T) > 0 ? 1 : -1, vx: caught ? 0 : vel(ex, T), netted: caught });
    if (caught) PC.Fx.drawSnare(g, ex(T), FY, Math.max(1, Math.round((LAND + 1000 - T) / STEP)), T, 30);
    if (T >= T0 && T < LAND) PC.Fx.drawBigNet(g, n, nx, T, ken);
    burst(g, T, LAND, { n: 10, x: nx, y: FY - 2, w: 120, seed: 8, sp: [30, 90], ang: -Math.PI / 2, spread: 2.4, life: [0.5, 0.9], size: [7, 12], grow: 1.3, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 3. Kalpe: Caltrops. A handful of iron spikes scattered over the floor; the one who runs into them is slowed and can't dash.
const caltrop = (g, x, y, s, rot, glint) => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // Three of its four points show: a low tripod, one point up.
  const arm = (a, L, w) => {
    g.beginPath();
    g.moveTo(Math.cos(a - 1.4) * w, Math.sin(a - 1.4) * w);
    g.lineTo(Math.cos(a) * L, Math.sin(a) * L);
    g.lineTo(Math.cos(a + 1.4) * w, Math.sin(a + 1.4) * w);
    g.closePath();
  };
  for (const [a, L, lit] of [[-Math.PI / 2, s * 1.25, '#9aa0a6'], [Math.PI * 0.85, s, '#5a5f66'], [Math.PI * 0.15, s, '#767c84'], [Math.PI / 2 + 0.2, s * 0.55, '#3d4147']]) {
    arm(a, L, s * 0.32);
    g.fillStyle = lit;
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.fillStyle = '#2b2e33';
  g.beginPath();
  g.arc(0, 0, s * 0.3, 0, TAU);
  g.fill();
  if (glint > 0) {
    g.fillStyle = `rgba(255,255,255,${glint})`;
    g.beginPath();
    g.arc(0, -s * 1.05, 1.1, 0, TAU);
    g.fill();
  }
  g.restore();
};
clip({
  hero: H.NINJA, who: 'Kalpe', name: 'Caltrops', dur: 4400,
  cam: [180, 760],
  line: 'Scatters iron spikes over a short patch of floor ahead for 6 s. Anyone who steps on it is slowed 1 s and can\'t dash while on it.',
  cues: [[420, 'swish'], [560, 's2caltrops'], [1820, 's2spike'], [2120, 's2spike'], [2480, 's2spike']],
  draw(g, T) {
    const T0 = 560;
    const pieces = [];
    for (let i = 0; i < 9; i++) {
      const lx = 400 + i * 17 + (hash(i, 2) - 0.5) * 14;
      const air = 360 + hash(i, 3) * 160;
      pieces.push({ lx, air, rot0: hash(i, 4) * 6, s: 7 + hash(i, 5) * 1.6, ly: FY - 3 - hash(i, 6) * 1.5 });
    }
    // The patch fades at its end (shown short here: the clip is 4 s).
    const left = 1 - sm((T - 3900) / 400);
    for (const [i, p] of pieces.entries()) {
      const u = (T - T0 - i * 22) / p.air;
      if (u < 0) continue;
      let x, y, r;
      if (u < 1) {
        // Out of his hand, an arc down, a little bounce.
        x = lerp(292, p.lx, u);
        y = lerp(FY - 30, p.ly, u) - Math.sin(u * Math.PI) * (46 + hash(i, 7) * 24);
        r = p.rot0 + u * 9;
      } else {
        const b = (T - T0 - i * 22 - p.air) / 160;
        x = p.lx + Math.min(1, b) * (hash(i, 8) - 0.3) * 6;
        y = p.ly - (b < 1 ? Math.sin(b * Math.PI) * 5 : 0);
        r = p.rot0 + 9 + Math.min(1, b) * 0.6;
        r = b >= 1 ? (hash(i, 9) - 0.5) * 0.5 : r;
      }
      g.globalAlpha = left;
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.beginPath();
      g.ellipse(x, FY + 0.5, p.s, 1.4, 0, 0, TAU);
      g.fill();
      const glint = u > 1 ? cl(Math.sin(T / 300 + i * 2.1) * 2 - 1.2) : 0;
      caltrop(g, x, y, p.s, r, glint);
      g.globalAlpha = 1;
    }
    // Shade runs in from the right, onto the spikes: his feet catch, he limps through slowed.
    const ex = (t) => key([[0, 1000], [1700, 560, 'lin'], [3300, 370, 'lin'], [3800, 342, 'out']], t);
    const on = T > 1780 && T < 3300;
    const bob = on ? Math.abs(Math.sin(T / 120)) * 2 : 0;
    // Each spike he treads on jolts him: the game's own flinch for a moment, a hitch in the step.
    const ouch = [1820, 2120, 2480].map((t) => since(T, t, 200)).find((v) => v !== undefined);
    hero(g, T, { h: H.SHADE, c: RED, x: ex(T), y: FY - bob * 0.6, f: -1, vx: vel(ex, T), hitAgo: ouch !== undefined ? 80 + ouch * 0.8 : undefined });
    if (on || (T > 3300 && T < 3700)) mark(g, ex(T), FY - 70, 'slow', on ? 1 : 1 - (T - 3300) / 400);
    for (const t of [1820, 2120, 2480]) burst(g, T, t, { n: 3, x: ex(t) - 4, y: FY - 3, seed: t, sp: [30, 80], ang: -Math.PI / 2, spread: 1.6, g: 600, life: [0.25, 0.45], size: [0.8, 1.4], kind: 'spark', color: ['#e9eef3', '#fff'] });
    hero(g, T, { h: H.NINJA, x: 260, f: 1, cast: ['s2toss', 340] });
  },
});

// 4. Sprinter: Slide Tackle. Down into a long slide under a shot and through the enemy's legs.
clip({
  hero: H.SPRINTER, who: 'Sprinter', name: 'Slide Tackle', dur: 4200,
  cam: [255, 775, 0.24],
  line: 'A long low slide along the floor: he passes under shots, and anyone he hits is swept off their feet.',
  cues: [[560, 's2slide'], [640, 'shot'], [760, 'shot'], [855, 's2trip'], [1290, 's2thud'], [1460, 's2slidestop']],
  draw(g, T) {
    const GO = 560, DOWN = 680, STOP = 1450, HIT = 855;
    const sx = (t) => key([[0, 40], [GO, 300, 'lin'], [STOP, 700, 'out']], t);
    const x = sx(T);
    const EX = 600;
    // The skid: a dark scuff rubbed into the floor's top behind him, pale scratches in it, fading as it dries.
    if (T > DOWN - 40) {
      const x1 = Math.min(x - 4, sx(Math.min(T, STOP)) - 4);
      const fade = 1 - sm((T - STOP - 900) / 1400);
      g.save();
      g.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const yy = FY - 0.6 + k * 0.55;
        g.strokeStyle = `rgba(28,22,16,${(0.32 - k * 0.04) * fade})`;
        g.lineWidth = 2.6 - k * 0.35;
        g.beginPath();
        let first = true;
        for (let px = 318 + k * 3; px < x1; px += 9) {
          const py = yy + (hash(px, k + 3) - 0.5) * 0.9;
          first ? g.moveTo(px, py) : g.lineTo(px, py);
          first = false;
        }
        g.stroke();
      }
      for (let k = 0; k < 9; k++) {
        const p0 = 330 + hash(k, 41) * 300;
        if (p0 > x1 - 10) continue;
        const len = 10 + hash(k, 42) * 26;
        g.strokeStyle = `rgba(236,222,196,${0.32 * fade})`;
        g.lineWidth = 0.6;
        g.beginPath();
        g.moveTo(p0, FY + 0.2 + hash(k, 43) * 1.2);
        g.quadraticCurveTo(p0 + len * 0.5, FY + 0.4 + hash(k, 44), Math.min(x1, p0 + len), FY + 0.3 + hash(k, 45) * 1.2);
        g.stroke();
      }
      g.restore();
    }
    // Dust off his heel and hip the whole way, rolling up and back behind him.
    for (let t0 = DOWN - 40; t0 < Math.min(T, STOP + 60); t0 += 45) {
      const k = (t0 - DOWN) / 45;
      const sp = 1 - sm((t0 - DOWN) / (STOP - DOWN));
      burst(g, T, t0, { n: 2, x: sx(t0) - 2, y: FY - 2, seed: 200 + k, sp: [20, 70 + 80 * sp], ang: -Math.PI / 2 - 1.0, spread: 0.9, life: [0.7, 1.3], size: [4, 8], grow: 2.2, kind: 'dust', color: DUSTC, drag: 2.2, alpha: 0.55 + 0.35 * sp, g: -14 });
    }
    // Grit spraying off his lead boot as he goes down.
    burst(g, T, DOWN, { n: 9, x: sx(DOWN) + 16, y: FY - 1, seed: 33, sp: [90, 200], ang: -0.35, spread: 0.6, g: 900, life: [0.3, 0.6], size: [1, 2.2], kind: 'chip', color: STONE, floor: FY, fade: 'end' });
    // The enemy, shooting at standing height, then swept: up and over onto their front, a while down, then up again.
    const fall = cl((T - HIT) / 430);
    const LAND = HIT + 430;
    const UP = 2650;
    const rise = cl((T - UP) / 620);
    let rot = 0, ey = FY, fx = EX, cs, ci;
    if (T >= HIT) {
      // Getting up the way people do: a push up onto the hands first, then the feet drawn in under them and up,
      // so they stand nearer where their chest was, not swung up stiff about the heels.
      const push = sm((T - UP) / 200), up = cl((T - UP - 200) / 420);
      rot = T < UP ? -(Math.PI / 2 - 0.06) * ein(fall) : -(Math.PI / 2 - 0.06 - 0.3 * push) * (1 - eout(up));
      ey = FY - hop(T, HIT, 430, 13) - 3 * push * (1 - up);
      fx = EX + 11 * eout(fall) - 17 * sm(up);
      if (T < LAND) [cs, ci] = ['s2trip', Math.min(5, Math.floor(fall * 6))];
      else if (T < UP) [cs, ci] = ['s2prone', Math.floor(T / 140) % 4 === 0 ? 1 : 0];
      else if (rise < 1) [cs, ci] = ['crouch', Math.max(0, 7 - Math.floor(cl((T - UP - 200) / 420) * 8))];
      // Lying on the stone, not sunk into it: lift the body by half its depth as it tips over.
      ey -= 7 * Math.sin(-rot);
    }
    const shooting = T < HIT;
    hero(g, T, { h: H.RIME, c: RED, x: fx, y: ey, f: -1, rot, piv: [fx, ey], cs, ci, noGun: !shooting && T < UP + 470, hitAgo: T >= HIT && T < HIT + 50 ? 20 : undefined, flash: [640, 760].some((t) => T >= t && T < t + 80) ? 1 : 0, shadow: rot > -0.3 });
    // Their shade while flat: long and low under the body.
    if (T >= HIT && rot < -0.3) {
      const L = 34 * Math.sin(-rot);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.ellipse(fx - L / 2, FY + 1, L / 2 + 6, 3, 0, 0, TAU);
      g.fill();
    }
    // Dazed stars over their head while down.
    if (T > LAND + 100 && T < UP) PC.Fx.drawStun(g, fx - 30, FY + 46, T);
    // The shots, level from the gun, passing over him.
    for (const t0 of [640, 760]) if (T >= t0 && T < t0 + 600) round(g, EX - 26 - (T - t0) * 1.25, FY - 27, -1, 30, 2.6);
    // The sweep: a puff and stone grit where his boot meets their feet; a long cloud as they land flat.
    burst(g, T, HIT, { n: 7, x: EX - 2, y: FY - 3, seed: 30, sp: [30, 110], ang: -Math.PI / 2 + 0.4, spread: 1.6, life: [0.4, 0.8], size: [4, 7], grow: 1.6, kind: 'dust', color: DUSTC, drag: 2.4 });
    burst(g, T, HIT, { n: 8, x: EX, y: FY - 3, seed: 31, sp: [60, 180], ang: -Math.PI / 2, spread: 1.8, g: 900, life: [0.4, 0.8], size: [1.2, 2.4], kind: 'chip', color: STONE, floor: FY, fade: 'end' });
    burst(g, T, LAND, { n: 12, x: EX - 8, y: FY - 2, w: 44, seed: 34, sp: [20, 80], ang: -Math.PI / 2, spread: 2.8, life: [0.6, 1.1], size: [6, 11], grow: 1.5, kind: 'dust', color: DUSTC, drag: 2 });
    // Sprinter: the run, down into the slide, the judder along the stone, up out of it and round to face them.
    let pc, pi, f = 1;
    if (T >= GO && T < DOWN) [pc, pi] = ['s2slide', Math.min(4, Math.floor(((T - GO) / (DOWN - GO)) * 5))];
    else if (T >= DOWN && T < STOP) [pc, pi] = ['s2slide', 5 + (Math.floor(T / 55) % 4)];
    else if (T >= STOP && T < STOP + 420) [pc, pi] = ['s2up', Math.min(9, Math.floor(((T - STOP) / 420) * 10))];
    if (T > STOP + 900) f = -1;
    hero(g, T, { h: H.SPRINTER, x, f, cs: pc, ci: pi, vx: T < GO ? 7 : 0, noGun: !!pc, above: true });
    // A last puff as he pulls up.
    burst(g, T, STOP - 60, { n: 6, x: sx(STOP) + 10, y: FY - 2, seed: 35, sp: [20, 60], ang: -Math.PI / 2 + 0.5, spread: 1.6, life: [0.5, 0.9], size: [5, 9], grow: 1.4, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 5. Shifter: Prop Disguise. He ducks, a puff, and he's a wooden crate for 3 s: he can't shoot; two hits break it. The enemy walks up,
// puts one round into it, turns away; the crate bursts and he's standing behind them.
function crate(g, x, s, crack, shake, peek, T) {
  // A small packing crate standing on the floor at x: three boards a side, bowed a little and chipped at the corners, corner posts,
  // a diagonal brace, grain, nail heads, the gaps dark. Lit from the top left. His eyes glint in the gap between the top boards.
  const W = 34 * s, Hh = 30 * s;
  const x0 = x - W / 2, y0 = FY - Hh;
  const j = (k, a) => (hash(k, 77) - 0.5) * a;
  g.save();
  g.translate(shake, 0);
  // Shade under it.
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.ellipse(x, FY + 1, W * 0.62, 3, 0, 0, TAU);
  g.fill();
  // The dark inside showing in the gaps.
  g.fillStyle = '#140e09';
  g.beginPath();
  g.moveTo(x0 + 1, FY);
  g.lineTo(x0 + 1.5, y0 + 1);
  g.quadraticCurveTo(x, y0 - 0.6, x0 + W - 1.5, y0 + 1);
  g.lineTo(x0 + W - 1, FY);
  g.closePath();
  g.fill();
  // Three boards, each its own tone, with bowed, chipped edges.
  const bh = Hh / 3;
  for (let b = 0; b < 3; b++) {
    const ya = y0 + b * bh + 1.2, yb = y0 + (b + 1) * bh - 1.2;
    const tone = 0.86 + 0.28 * hash(b, 5);
    g.beginPath();
    g.moveTo(x0 + 2 + j(b, 1.4), ya + 1.2);
    g.quadraticCurveTo(x, ya - 0.7 + j(b + 3, 1), x0 + W - 2 + j(b + 6, 1.4), ya + 0.6);
    g.lineTo(x0 + W - 1.4, ya + 2.2);
    g.lineTo(x0 + W - 1.6 + j(b + 9, 1), yb - 1);
    g.quadraticCurveTo(x + 3, yb + 0.8, x0 + 2.4, yb);
    g.lineTo(x0 + 1.4, yb - 2);
    g.closePath();
    const gr = g.createLinearGradient(x0, ya, x0 + W * 0.7, yb);
    gr.addColorStop(0, `rgb(${[196, 150, 96].map((v) => Math.round(v * tone)).join(',')})`);
    gr.addColorStop(1, `rgb(${[132, 92, 54].map((v) => Math.round(v * tone)).join(',')})`);
    g.fillStyle = gr;
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = INK;
    g.stroke();
    // Grain: long soft curves along the board, a knot on one.
    g.strokeStyle = 'rgba(70,42,20,.45)';
    g.lineWidth = 0.6;
    for (let k = 0; k < 3; k++) {
      const yy = lerp(ya + 2, yb - 2, (k + 0.5) / 3) + j(b * 7 + k, 1.2);
      g.beginPath();
      g.moveTo(x0 + 4, yy);
      g.bezierCurveTo(x0 + W * 0.35, yy + j(k + b, 2.4), x0 + W * 0.65, yy - j(k + b + 2, 2.4), x0 + W - 4, yy + j(k + b + 5, 1.4));
      g.stroke();
    }
    if (b === 1) {
      g.fillStyle = 'rgba(70,42,20,.6)';
      g.beginPath();
      g.ellipse(x0 + W * 0.68, (ya + yb) / 2, 1.8 * s, 1 * s, 0.2, 0, TAU);
      g.fill();
    }
    // Lamp light on the board's top edge.
    g.strokeStyle = 'rgba(255,230,180,.35)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x0 + 4, ya + 1.6);
    g.quadraticCurveTo(x, ya + 0.4, x0 + W - 6, ya + 1.4);
    g.stroke();
  }
  // Corner posts and the brace, a darker wood laid over the boards.
  const post = (px) => {
    g.beginPath();
    g.moveTo(px - 2.6 * s, FY);
    g.lineTo(px - 2.2 * s + j(px, 0.8), y0);
    g.lineTo(px + 2.4 * s, y0 + 0.4);
    g.lineTo(px + 2.6 * s + j(px + 1, 0.8), FY);
    g.closePath();
    const gr = g.createLinearGradient(px - 3, 0, px + 3, 0);
    gr.addColorStop(0, '#a8763f');
    gr.addColorStop(1, '#6a4422');
    g.fillStyle = gr;
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = INK;
    g.stroke();
  };
  post(x0 + 3 * s);
  post(x0 + W - 3 * s);
  g.save();
  g.beginPath();
  g.rect(x0 + 5.5 * s, y0, W - 11 * s, Hh);
  g.clip();
  g.beginPath();
  g.moveTo(x0 + 4 * s, FY - 2);
  g.quadraticCurveTo(x - 2, (FY + y0) / 2 + 1, x0 + W - 4 * s, y0 + 3);
  g.lineTo(x0 + W - 4 * s, y0 + 8 * s);
  g.quadraticCurveTo(x + 2, (FY + y0) / 2 + 6, x0 + 4 * s, FY + 3);
  g.closePath();
  const br = g.createLinearGradient(x0, FY, x0 + W, y0);
  br.addColorStop(0, '#7e5228');
  br.addColorStop(1, '#a87a44');
  g.fillStyle = br;
  g.fill();
  g.lineWidth = 1.2;
  g.strokeStyle = INK;
  g.stroke();
  g.restore();
  // Nail heads.
  g.fillStyle = '#2a2622';
  for (const [nx, ny] of [[3, 4], [3, Hh - 4], [W - 3, 4], [W - 3, Hh - 4], [3, Hh / 2], [W - 3, Hh / 2]]) {
    g.beginPath();
    g.arc(x0 + nx * (nx > 5 ? 1 : s), y0 + ny, 0.9, 0, TAU);
    g.fill();
  }
  // His eyes in the top gap, blinking, glancing.
  if (peek > 0) {
    const blink = T % 1700 > 1580 ? 0.2 : 1;
    const look = Math.sin(T / 520) * 1.2;
    g.globalAlpha = peek;
    for (const dx of [-3.4, 3.4]) {
      const ex = x - 3 + dx + look;
      const ey = y0 + bh + 0.1;
      const gl = g.createRadialGradient(ex, ey, 0, ex, ey, 5);
      gl.addColorStop(0, 'rgba(255,250,230,.35)');
      gl.addColorStop(1, 'rgba(255,250,230,0)');
      g.fillStyle = gl;
      g.beginPath();
      g.arc(ex, ey, 5, 0, TAU);
      g.fill();
      g.fillStyle = '#f6f0e0';
      g.beginPath();
      g.ellipse(ex, ey, 1.6, 0.9 * blink, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#1a1410';
      g.beginPath();
      g.arc(ex + look * 0.3, ey, 0.6 * blink, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // The hit: a pale splintered pock, bent cracks branching out of it.
  if (crack > 0) {
    const cx = x0 + W * 0.7, cy = y0 + Hh * 0.45;
    g.fillStyle = '#e8c890';
    g.beginPath();
    for (let k = 0; k < 7; k++) {
      const an = (k / 7) * TAU;
      const rr = (k % 2 ? 1.4 : 3) * crack;
      k ? g.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr) : g.moveTo(cx + rr, cy);
    }
    g.closePath();
    g.fill();
    g.fillStyle = '#1a1008';
    g.beginPath();
    g.arc(cx, cy, 1.3 * crack, 0, TAU);
    g.fill();
    g.strokeStyle = `rgba(20,12,6,${0.85 * crack})`;
    g.lineWidth = 0.8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - 2, cy);
    g.quadraticCurveTo(cx - 8, cy - 2, cx - 13 * crack, cy + 1);
    g.moveTo(cx + 1, cy - 2);
    g.quadraticCurveTo(cx + 3, cy - 6, cx + 2, cy - 9 * crack);
    g.moveTo(cx - 7, cy - 1.4);
    g.quadraticCurveTo(cx - 9, cy + 3, cx - 8, cy + 6 * crack);
    g.stroke();
  }
  g.restore();
}
// One board flying off when it bursts: a bowed plank, turning, landing and coming to rest.
function board(g, x, y, L, rot, a) {
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.rotate(rot);
  g.beginPath();
  g.moveTo(-L / 2, -2.4);
  g.quadraticCurveTo(0, -3.2, L / 2, -2);
  g.lineTo(L / 2 - 1.5, 0.4);
  g.lineTo(L / 2 + 0.5, 2.2);
  g.quadraticCurveTo(0, 3, -L / 2 + 1, 2.4);
  g.lineTo(-L / 2 - 0.6, 0.2);
  g.closePath();
  const gr = g.createLinearGradient(0, -3, 0, 3);
  gr.addColorStop(0, '#c4925a');
  gr.addColorStop(1, '#7a4e28');
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 1.1;
  g.strokeStyle = INK;
  g.stroke();
  g.restore();
}
clip({
  hero: H.SHIFTER, who: 'Shifter', name: 'Prop Disguise', dur: 5000,
  cam: [250, 700, 0.24],
  line: 'Ducks into a puff and becomes a wooden crate for 3 s. He can\'t shoot while hidden, and 2 hits break it early.',
  cues: [[420, 's2poof'], [470, 's2crateset'], [1700, 'shot'], [1880, 's2cratehit'], [3500, 's2cratebreak'], [4000, 'shot'], [4180, 'hit']],
  draw(g, T) {
    const DUCK = 300, POOF = 460, AIM = 1700, HIT = 1880, OUT = POOF + 3040, SHOOT = 4000;
    const SX = 380;
    // The enemy: comes in looking, stops short of the crate, puts a round in it, then turns and walks off the way they came.
    const ex = (t) => key([[0, 760], [1500, 470, 'out'], [2500, 470], [2700, 480], [OUT + 200, 560, 'lin'], [SHOOT + 180, 580, 'lin'], [SHOOT + 400, 594, 'out']], t);
    const ef = T < 2550 ? -1 : 1;
    const eHit = since(T, SHOOT + 180, 300);
    hero(g, T, { h: H.NINJA, c: RED, x: ex(T), f: ef, vx: vel(ex, T), flash: T >= AIM && T < AIM + 70 ? 1 : 0, hitAgo: eHit, y: FY - hop(T, SHOOT + 180, 220, 7) });
    if (T >= AIM && T < HIT) round(g, lerp(ex(AIM) - 26, SX + 12, (T - AIM) / (HIT - AIM)), FY - 22, -1, 22, 2.4);
    flash(g, T, AIM, ex(AIM) - 26, FY - 25, 12, undefined, 80, Math.PI);
    // Shifter: ducking, then gone into the crate, then out of it.
    const hidden = T >= POOF && T < OUT;
    if (!hidden) {
      let cs, ci;
      if (T >= DUCK && T < POOF) [cs, ci] = ['crouch', Math.min(7, Math.floor(((T - DUCK) / (POOF - DUCK)) * 8))];
      else if (T >= OUT && T < OUT + 300) [cs, ci] = ['land', 8 + Math.min(3, Math.floor((T - OUT) / 75))];
      hero(g, T, { h: H.SHIFTER, x: SX, f: 1, cs, ci, noGun: T >= DUCK && T < OUT + 300, flash: T >= SHOOT && T < SHOOT + 70 ? 1 : 0 });
    }
    if (T >= SHOOT && T < SHOOT + 180) round(g, lerp(SX + 26, ex(SHOOT + 180) - 8, (T - SHOOT) / 180), FY - 25, 1, 24, 2.4);
    flash(g, T, SHOOT, SX + 26, FY - 25, 14, undefined, 90, 0);
    flash(g, T, SHOOT + 180, ex(SHOOT + 180) - 6, FY - 26, 16, '255,120,90', 110);
    if (hidden) {
      // It lands with a little settle, shudders on the hit, and his eyes peek between the boards now and then.
      const set = cl((T - POOF) / 180);
      const s = 1 + 0.08 * Math.sin(set * Math.PI) * (1 - set);
      const shake = T >= HIT && T < HIT + 220 ? Math.sin((T - HIT) / 18) * 2.2 * (1 - (T - HIT) / 220) : 0;
      const peekOn = (T > POOF + 500 && T < 1400) || (T > 2700 && T < OUT - 200);
      const peek = peekOn ? 0.9 : 0;
      const crack = T >= HIT ? eout(cl((T - HIT) / 120)) : 0;
      g.save();
      g.translate(SX, FY);
      g.scale(s, 2 - s);
      g.translate(-SX, -FY);
      crate(g, SX, 1, crack, shake, peek, T);
      g.restore();
    }
    // The puff it appears in: grey smoke rolling out and up, a few sparks of grit.
    burst(g, T, POOF - 30, { n: 16, x: SX, y: FY - 16, w: 26, seed: 600, sp: [30, 110], ang: -Math.PI / 2, spread: 3.2, life: [0.5, 0.95], size: [8, 14], grow: 1.5, kind: 'dust', color: '200,196,188', drag: 3, fadeP: 1.5 });
    burst(g, T, HIT, { n: 8, x: SX + 9, y: FY - 16, seed: 601, sp: [60, 170], ang: 0.3, spread: 1.8, g: 800, life: [0.3, 0.6], size: [1.2, 2.2], kind: 'splinter', color: '#d8b07a', floor: FY, fade: 'end', spin: 14 });
    // The burst: smoke, splinters and four boards thrown off, landing and lying a moment.
    burst(g, T, OUT, { n: 14, x: SX, y: FY - 16, w: 26, seed: 602, sp: [40, 130], ang: -Math.PI / 2, spread: 3.4, life: [0.5, 0.9], size: [8, 13], grow: 1.4, kind: 'dust', color: '200,196,188', drag: 3, fadeP: 1.6 });
    burst(g, T, OUT, { n: 14, x: SX, y: FY - 16, w: 20, seed: 603, sp: [90, 240], ang: -Math.PI / 2, spread: 2.8, g: 900, life: [0.5, 0.9], size: [1.4, 2.6], kind: 'splinter', color: ['#d8b07a', '#a07040'], floor: FY, fade: 'end', spin: 16 });
    if (T >= OUT) {
      const v = (T - OUT) / 1000;
      const a = 1 - sm((T - OUT - 900) / 400);
      for (let k = 0; k < 4; k++) {
        const vx = (k < 2 ? -1 : 1) * (60 + 50 * hash(k, 90));
        const vy = -(150 + 90 * hash(k, 91));
        const tl = (-2 * vy) / 900 * 0.92;
        const tt = Math.min(v, tl);
        const x = SX + (k - 1.5) * 8 + vx * tt * (v > tl ? 1 : 1);
        const y = Math.min(FY - 2.2, FY - 18 + vy * tt + 450 * tt * tt);
        const rot = v < tl ? (k % 2 ? 1 : -1) * v * 9 : Math.round(((k % 2 ? 1 : -1) * tl * 9) / Math.PI) * Math.PI;
        board(g, x + (v > tl ? vx * 0.08 * (1 - Math.exp(-(v - tl) * 8)) : 0), y, 18 + 6 * hash(k, 92), rot, a);
      }
    }
  },
});

// 6. Santa: Ribbon Wrap. A spool of satin ribbon thrown spinning; it whips round the first enemy and binds their arms to their sides for
// 1.5 s (no shooting), the spool dropping off empty; then they burst it.
const RIB = { face: '#d63a30', lit: '#f0705f', back: '#8c201b', gold: '#e8c35a' };
// A wooden spool side on: two turned flanges and the ribbon wound between, thinner as it pays out. spin turns the wound bands.
function spool(g, x, y, tumble, spin, left) {
  g.save();
  g.translate(x, y);
  g.rotate(tumble);
  g.scale(0.62, 0.62);
  const r = 2.6 + 4.2 * left;
  // The wound ribbon: lit across its top, dark under, the turns slanting past.
  const gr = g.createLinearGradient(0, -r, 0, r);
  gr.addColorStop(0, RIB.lit);
  gr.addColorStop(0.35, RIB.face);
  gr.addColorStop(1, RIB.back);
  g.fillStyle = gr;
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-5.4, -r);
  g.quadraticCurveTo(0, -r - 0.8, 5.4, -r);
  g.lineTo(5.4, r);
  g.quadraticCurveTo(0, r + 0.8, -5.4, r);
  g.closePath();
  g.fill();
  g.stroke();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(60,8,6,.45)';
  g.lineWidth = 0.7;
  for (let k = -2; k <= 2; k++) {
    const yy = (((k * 3.4 + spin * 9) % 17) + 17) % 17 - 8.5;
    g.beginPath();
    g.moveTo(-6, yy - 1.2);
    g.quadraticCurveTo(0, yy + 0.4, 6, yy + 1.2);
    g.stroke();
  }
  g.strokeStyle = RIB.gold;
  g.lineWidth = 0.8;
  for (const sx of [-4.7, 4.7]) {
    g.beginPath();
    g.moveTo(sx, -r);
    g.lineTo(sx, r);
    g.stroke();
  }
  g.restore();
  // The flanges: turned wood, lit on their faces, a dark rim, a little grain.
  for (const sx of [-1, 1]) {
    const fx = sx * 6.2;
    const wg = g.createLinearGradient(fx - 2.4, -9, fx + 2.4, 9);
    wg.addColorStop(0, '#d7a46c');
    wg.addColorStop(0.5, '#a8743f');
    wg.addColorStop(1, '#6c4523');
    g.fillStyle = wg;
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(fx, 0, 2.5, 8.6, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.strokeStyle = 'rgba(70,40,18,.55)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.ellipse(fx, 0, 1.3, 5.6, 0, -1.2, 1.4);
    g.stroke();
    g.fillStyle = 'rgba(255,236,200,.5)';
    g.beginPath();
    g.ellipse(fx - 0.7, -3.6, 0.7, 2.2, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}
// A length of satin ribbon through points pts [[x, y]], w wide, twisting along its length: the bright face, the darker back where it
// turns over, a gold edge, a sheen where it faces the light. ph shifts the twist.
function ribbonStrip(g, pts, w, ph, alpha = 1, rate = 0.55) {
  if (pts.length < 2) return;
  g.save();
  g.globalAlpha *= alpha;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const tw0 = Math.cos(ph + i * rate);
    const tw1 = Math.cos(ph + (i + 1) * rate);
    const h0 = (w / 2) * Math.max(0.12, Math.abs(tw0));
    const h1 = (w / 2) * Math.max(0.12, Math.abs(tw1));
    const front = tw0 + tw1 > 0;
    g.fillStyle = front ? RIB.face : RIB.back;
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x0, y0 - h0);
    g.lineTo(x1, y1 - h1);
    g.lineTo(x1, y1 + h1);
    g.lineTo(x0, y0 + h0);
    g.closePath();
    g.fill();
    if (front && Math.abs(tw0) > 0.75) {
      g.fillStyle = 'rgba(255,190,170,.45)';
      g.fillRect(Math.min(x0, x1), Math.min(y0, y1) - h0 * 0.55, Math.abs(x1 - x0) + 0.4, h0 * 0.45);
    }
    g.strokeStyle = 'rgba(11,10,9,.85)';
    g.beginPath();
    g.moveTo(x0, y0 - h0);
    g.lineTo(x1, y1 - h1);
    g.moveTo(x0, y0 + h0);
    g.lineTo(x1, y1 + h1);
    g.stroke();
    if (front) {
      g.strokeStyle = RIB.gold;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x0, y0 + h0 * 0.62);
      g.lineTo(x1, y1 + h1 * 0.62);
      g.stroke();
    }
  }
  g.restore();
}
// The binding: turns of ribbon round the body between the hips and the chest. side 1 draws the turns' front halves (over the body),
// -1 their backs (under it). k 0-1 how much is wound on. out 0-1 fading as it bursts.
function wrapTurns(g, x, k, side, T, out) {
  const TURNS = 2.6;
  const n = 80;
  const top = FY - 36;
  const bot = FY - 12;
  const pts = [];
  const lim = Math.floor(n * k);
  for (let i = 0; i <= lim; i++) {
    const th = (i / n) * TURNS * TAU;
    const y = lerp(bot, top, i / n) + Math.cos(th) * 3.2 + Math.sin(T / 120 + i) * 0.25;
    pts.push([x + Math.sin(th) * 14, y, Math.cos(th)]);
  }
  let run = [];
  const flush = () => {
    if (run.length > 1) ribbonStrip(g, run, 6.2, side > 0 ? 0 : Math.PI, side > 0 ? 1 - out : (1 - out) * 0.9, 0);
    run = [];
  };
  for (const p of pts) {
    if (Math.sign(p[2] || 1) === side) run.push([p[0], p[1]]);
    else {
      if (run.length) run.push([p[0], p[1]]);
      flush();
    }
  }
  flush();
}
// The bow on their chest: two loops with their folds, the knot, two tails cut in a V.
function bow(g, x, y, s, sway) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  for (const d of [-1, 1]) {
    // A tail.
    g.fillStyle = d < 0 ? RIB.face : RIB.back;
    g.beginPath();
    g.moveTo(0, 1);
    g.quadraticCurveTo(d * 3 + sway, 6, d * 4.5 + sway * 1.4, 11);
    g.lineTo(d * 2.6 + sway * 1.4, 10.2);
    g.lineTo(d * 1.8 + sway * 1.4, 12);
    g.quadraticCurveTo(d * 1 + sway, 6, -d * 0.8, 1.5);
    g.closePath();
    g.fill();
    g.stroke();
    // A loop, lit across its top, a fold line inside.
    const lg = g.createLinearGradient(0, -6, 0, 4);
    lg.addColorStop(0, RIB.lit);
    lg.addColorStop(0.5, RIB.face);
    lg.addColorStop(1, RIB.back);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(d * 4, -7, d * 10, -6, d * 9.5, -1);
    g.bezierCurveTo(d * 9, 3, d * 4, 3, 0, 0);
    g.fill();
    g.stroke();
    g.strokeStyle = 'rgba(90,12,10,.6)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(d * 1.5, -0.5);
    g.quadraticCurveTo(d * 5, -2.5, d * 7.5, -1.2);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
  }
  g.fillStyle = RIB.face;
  g.beginPath();
  g.ellipse(0, 0, 2.6, 2.9, 0, 0, TAU);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,200,180,.6)';
  g.beginPath();
  g.ellipse(-0.7, -1, 0.9, 1, 0, 0, TAU);
  g.fill();
  g.restore();
}
clip({
  hero: H.SANTA, who: 'Santa', name: 'Ribbon Wrap', dur: 4400,
  cam: [250, 720, 0.24],
  line: 'Throws a ribbon spool; the first enemy it hits has their arms bound and can\'t shoot for 1.5 s. They can still move and dash.',
  cues: [[600, 's2spool'], [1040, 's2wrap'], [1440, 's2spooldrop'], [2900, 's2ribbonsnap']],
  draw(g, T) {
    const THROW = 600, HIT = 1040, WRAP = 380, FREE = 2900;
    const SX = 330, EX = 610;
    const hand = [SX + 22, FY - 28];
    const wrapK = cl((T - HIT) / WRAP);
    const bound = T >= HIT && T < FREE;
    const out = cl((T - FREE) / 160);
    const ex = EX + (bound ? Math.sin((T - HIT) / 70) * 1.2 : 0);
    // Their pose: shooting; bound and twisting against it; arms bursting out; the gun back up.
    let cs, ci;
    if (bound && wrapK > 0.35) [cs, ci] = ['s2bound', Math.floor(T / 85) % 8];
    else if (T >= FREE && T < FREE + 480) [cs, ci] = ['hit', Math.min(5, Math.floor((T - FREE) / 80))];
    const shoot = T > 200 && T < HIT;
    const flashOn = shoot && (T - 200) % 300 < 70;
    // The backs of the turns, then them, then the fronts and the bow.
    if (T >= HIT && out < 1) wrapTurns(g, ex, wrapK, -1, T, out);
    hero(g, T, { h: H.CASSIO, c: RED, x: ex, f: -1, cs, ci, noGun: T >= HIT && T < FREE + 480, flash: flashOn ? 1 : 0 });
    if (T >= HIT && out < 1) wrapTurns(g, ex, wrapK, 1, T, out);
    if (wrapK >= 1 && out < 1) {
      const b = cl((T - HIT - WRAP) / 160);
      const pop = b < 1 ? eout(b) * (1 + 0.25 * Math.sin(b * Math.PI)) : 1;
      bow(g, ex - 2, FY - 27, pop * (1 - out), Math.sin(T / 160) * 0.8);
    }
    if (bound && wrapK >= 1) mark(g, ex, FY - 78, 'nogun', cl((T - HIT - WRAP) / 150));
    if (T >= FREE && T < FREE + 300) mark(g, ex, FY - 78, 'nogun', 1 - (T - FREE) / 300);
    // Their shots before it lands.
    for (let t0 = 200; t0 < HIT; t0 += 300) if (T >= t0 && T < t0 + 420) round(g, ex - 26 - (T - t0) * 1.2, FY - 25, -1, 26, 2.4);
    // Santa: the underhand toss.
    hero(g, T, { h: H.SANTA, x: SX, f: 1, cast: ['s2spool', THROW - 286] });
    // The spool in flight, spinning, a length of ribbon paying out behind it and fluttering.
    if (T >= THROW && T < HIT) {
      const u = (T - THROW) / (HIT - THROW);
      const x = lerp(hand[0], ex - 14, u);
      const y = lerp(hand[1], FY - 24, u) - Math.sin(u * Math.PI) * 26;
      const tail = [];
      const L = 18 + 46 * u;
      for (let k = 0; k <= 12; k++) {
        const s2 = k / 12;
        const back = s2 * L;
        const uu = Math.max(0, u - back / (ex - 14 - hand[0]));
        tail.push([x - back, lerp(hand[1], FY - 24, uu) - Math.sin(uu * Math.PI) * 26 + Math.sin(T / 45 - s2 * 7) * 3.5 * s2]);
      }
      ribbonStrip(g, tail, 4.6, T / 60);
      spool(g, x, y, T / 70, T / 30, 1 - u * 0.25);
    }
    // Whipping round them as it winds on, then dropping off empty and rolling to a stop.
    if (T >= HIT && T < HIT + WRAP) {
      const th = wrapK * 2.6 * TAU;
      const sx2 = ex + Math.sin(th) * 15;
      const sy2 = lerp(FY - 11, FY - 35, wrapK) + Math.cos(th) * 3;
      if (Math.cos(th) > 0) spool(g, sx2, sy2, th * 0.3, T / 20, 0.75 - 0.75 * wrapK);
    }
    if (T >= HIT + WRAP) {
      const v = (T - HIT - WRAP) / 1000;
      const fallT = 0.28;
      const y = v < fallT ? FY - 35 + 0.5 * 900 * v * v : FY - 5.6 - hop(T, HIT + WRAP + fallT * 1000, 220, 7);
      const x = ex + 16 + Math.min(v, 0.9) * 40 * (1 - Math.min(v, 0.9) / 1.8);
      spool(g, x, Math.min(y, FY - 5.6), Math.PI / 2 + v * 2, 0, 0);
    }
    // The burst: the turns and the bow go in pieces.
    burst(g, T, FREE, { n: 14, x: ex, y: FY - 26, seed: 50, sp: [90, 250], ang: -Math.PI / 2, spread: 3.4, g: 520, life: [0.7, 1.2], size: [3, 5], kind: 'ribbon', color: [[RIB.face], [RIB.back], [RIB.face]], drag: 1.6, spin: 10, floor: FY - 1, fade: 'end' });
    if (T >= FREE && T < FREE + 1100) {
      const v = (T - FREE) / 1000;
      const by = Math.min(FY - 4, FY - 27 - 170 * v + 0.5 * 700 * v * v);
      bow(g, ex - 2 - 50 * v, by, 0.9, Math.sin(v * 12) * 2);
    }
  },
});

// 7. Dusk: Ink Slip. In her shadow form she melts into a low wave of her own ink (the same ink as her wave: black, dry-brush cream
// streaks, a wet rim, drops off the crest), slides under the enemy's fire with her pale eyes riding its front, and rises out of it further on.
const DINK = '#050506';
const DCREAM = '236,230,218';
function slickPath(g, x, H, L, T, s) {
  g.moveTo(x - L, 0.6);
  g.bezierCurveTo(x - L * 0.72, -H * 0.18 + Math.sin(T / 140 + s) * 0.6, x - L * 0.42, -H * 0.86, x - 9, -H);
  g.quadraticCurveTo(x + 3, -H * 1.06, x + 8.5, -H * 0.62);
  g.quadraticCurveTo(x + 11.5, -H * 0.16, x + 5, 0.6);
  for (let i = 1; i < 8; i++) {
    const px = lerp(x + 5, x - L, i / 8);
    g.lineTo(px, 0.6 + Math.abs(Math.sin(i * 2.3 + T / 90)) * 0.5);
  }
  g.closePath();
}
function inkSlick(g, x, H, L, T, eyes) {
  g.save();
  g.translate(0, FY);
  // Thinner veils trailing behind, as her wave has.
  for (const [back, hk, al] of [[30, 0.55, 0.1], [15, 0.78, 0.22]]) {
    g.fillStyle = `rgba(5,5,6,${al})`;
    g.beginPath();
    slickPath(g, x - back, H * hk, L * 0.9, T + back * 30, back);
    g.fill();
  }
  g.fillStyle = DINK;
  g.beginPath();
  slickPath(g, x, H, L, T, 0);
  g.fill();
  // A thin cold edge so the black reads off the dark stone.
  g.strokeStyle = `rgba(${DCREAM},.16)`;
  g.lineWidth = 0.9;
  g.stroke();
  g.save();
  g.clip();
  // Dry-brush streaks up its back toward the crest.
  g.lineCap = 'round';
  for (let k = 0; k < 10; k++) {
    const x0 = x - L * (0.3 + 0.65 * hash(k, 2)) + ((T * 0.04 + k * 7) % 12);
    const x1 = x - 14 + hash(k, 6) * 12;
    const y1 = -H * (0.5 + 0.45 * hash(k, 5));
    g.strokeStyle = `rgba(${DCREAM},${0.04 + 0.08 * hash(k, 7)})`;
    g.lineWidth = 0.4 + hash(k, 1) * 0.9;
    g.beginPath();
    g.moveTo(x0, 1);
    g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1 * 0.5, x1, y1);
    g.stroke();
  }
  // The wet sheen along the crest.
  g.strokeStyle = `rgba(${DCREAM},.34)`;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - 20, -H * 0.86);
  g.quadraticCurveTo(x - 8, -H * 1.0, x + 2, -H * 0.93);
  g.stroke();
  g.restore();
  // The rim down its face, broken like a brush running dry.
  g.strokeStyle = `rgba(${DCREAM},.26)`;
  g.lineWidth = 0.8;
  g.setLineDash([6, 3, 2, 4]);
  g.lineDashOffset = -T * 0.05;
  g.beginPath();
  g.moveTo(x + 7.5, -H * 0.7);
  g.quadraticCurveTo(x + 10.5, -H * 0.2, x + 5.5, -0.4);
  g.stroke();
  g.setLineDash([]);
  // Her eyes riding the front, pale and level; a slow blink.
  if (eyes > 0) {
    const bl = T % 1900 > 1780 ? 0.15 : 1;
    for (const [dx, dy] of [[-4.2, 0], [1.2, 0.3]]) {
      const ex = x + dx, ey = -H * 0.6 + dy;
      const gl = g.createRadialGradient(ex, ey, 0, ex, ey, 5);
      gl.addColorStop(0, `rgba(240,242,246,${0.22 * eyes})`);
      gl.addColorStop(1, 'rgba(240,242,246,0)');
      g.fillStyle = gl;
      g.beginPath();
      g.arc(ex, ey, 5, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(244,246,250,${0.96 * eyes})`;
      g.beginPath();
      g.ellipse(ex, ey, 1.6, 1.15 * bl, -0.1, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}
// What it leaves on the stone: blots and a wet streak, drying from where she passed first.
function inkTrail(g, x0, x1, T, tAt) {
  g.save();
  for (let k = 0; k < 26; k++) {
    const px = x0 + hash(k, 71) * (x1 - x0 + 40) - 20;
    if (px > x1) continue;
    const age = T - tAt(px);
    const a = 0.85 * (1 - sm((age - 500) / 1600));
    if (a <= 0.01 || age < 0) continue;
    const rx = 1 + hash(k, 72) * 3.2;
    g.fillStyle = `rgba(5,5,6,${a})`;
    g.beginPath();
    g.ellipse(px, FY + 0.6, rx, 0.55 + rx * 0.18, 0, 0, TAU);
    g.fill();
  }
  g.lineCap = 'round';
  g.setLineDash([14, 4, 5, 6]);
  for (let px = x0; px < x1 - 10; px += 18) {
    const age = T - tAt(px);
    const a = 0.5 * (1 - sm((age - 300) / 1200));
    if (a <= 0.01) continue;
    g.strokeStyle = `rgba(5,5,6,${a})`;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px, FY + 0.4);
    g.quadraticCurveTo(px + 9, FY + 0.9, Math.min(x1 - 10, px + 18), FY + 0.5);
    g.stroke();
    g.strokeStyle = `rgba(${DCREAM},${a * 0.25})`;
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(px + 2, FY + 0.1);
    g.lineTo(Math.min(x1 - 12, px + 12), FY + 0.1);
    g.stroke();
  }
  g.setLineDash([]);
  g.restore();
}
// The pool she becomes: a thin wet film on the stone, with a swell at its front where she is, her eyes in it.
// top(px) is the height of the ink above the floor; drawn as one shape so the film and the swell are one liquid.
function inkPool(g, x0, x1, T, sx, sH, eyes) {
  if (x1 - x0 < 2) return;
  const film = (px) => 2.8 * sm((px - x0) / 7) * sm((x1 - px) / 5) * (0.85 + 0.15 * Math.sin(px * 0.21 + T / 170));
  const swell = (px) => {
    if (sH <= 0.2) return 0;
    const u = (px - sx) / 46;
    if (u < -1 || px > sx + 10) return 0;
    // A long low back and a steep, rounded front lip.
    if (u <= 0) return sH * Math.pow(sm(1 + u), 1.7);
    return sH * Math.sqrt(Math.max(0, 1 - ((px - sx) / 10) ** 2));
  };
  const top = (px) => Math.max(film(px), swell(px));
  const xs = [];
  for (let px = x0; px < x1; px += 1.5) xs.push(px);
  xs.push(x1);
  g.save();
  // The pool lying on the floor's top face: a flat, ragged, glossy blot, deeper toward the swell.
  const deep = (px) => (4.2 + 0.8 * Math.sin(px * 0.37 + 1.3) + 0.5 * Math.sin(px * 0.91)) * Math.sqrt(sm((px - x0) / 10) * sm((x1 - px) / 8));
  g.beginPath();
  g.moveTo(x0, FY + 0.6);
  for (const px of xs) g.lineTo(px, FY + 0.6 - 0.9 * Math.sin(px * 0.5) * sm((px - x0) / 10) * sm((x1 - px) / 8));
  for (let i = xs.length - 1; i >= 0; i--) g.lineTo(xs[i], FY + 0.6 + deep(xs[i]));
  g.closePath();
  const pg = g.createLinearGradient(0, FY, 0, FY + 6);
  pg.addColorStop(0, '#0b0b0e');
  pg.addColorStop(1, '#030304');
  g.fillStyle = pg;
  g.fill();
  // The lamp mirrored in it, a soft streak, and its wet edge against the stone.
  g.save();
  g.clip();
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, `rgba(${DCREAM},0)`);
  mg.addColorStop(0.5, `rgba(${DCREAM},.2)`);
  mg.addColorStop(1, `rgba(${DCREAM},0)`);
  g.fillStyle = mg;
  g.beginPath();
  g.ellipse((x0 + x1) / 2 - 4, FY + 2.6, (x1 - x0) * 0.32, 0.9, 0, 0, TAU);
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const [i, px] of xs.entries()) (i ? g.lineTo : g.moveTo).call(g, px, FY + 1.2 + deep(px));
  g.stroke();
  g.beginPath();
  g.moveTo(x0, FY + 0.9);
  for (const px of xs) g.lineTo(px, FY + 0.6 - top(px));
  g.lineTo(x1, FY + 0.9);
  g.closePath();
  const gr = g.createLinearGradient(0, FY - sH - 2, 0, FY + 1);
  gr.addColorStop(0, '#16161b');
  gr.addColorStop(0.45, '#060608');
  gr.addColorStop(1, '#020203');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  // Dry-brush streaks running back over the swell, as on her wave.
  if (sH > 2) {
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const bx = sx - 6 - hash(k, 3) * 40 + ((T * 0.03 + k * 9) % 10);
      const y1 = FY - swell(bx) * (0.35 + 0.5 * hash(k, 4));
      g.strokeStyle = `rgba(${DCREAM},${0.05 + 0.08 * hash(k, 7)})`;
      g.lineWidth = 0.4 + hash(k, 1) * 0.8;
      g.beginPath();
      g.moveTo(bx - 16, FY);
      g.quadraticCurveTo(bx - 6, y1 + 2, bx + 2, y1);
      g.stroke();
    }
  }
  g.restore();
  // The lamp caught along its wet top: brightest on the swell's shoulder, a thin line along the film.
  g.lineCap = 'round';
  g.strokeStyle = `rgba(${DCREAM},.3)`;
  g.lineWidth = 0.8;
  g.beginPath();
  let on = false;
  for (const px of xs) {
    const h = top(px);
    if (h > 1.2 && px > x0 + 6 && px < x1 - 4) { const yy = FY + 0.9 - h; on ? g.lineTo(px, yy) : g.moveTo(px, yy); on = true; } else on = false;
  }
  g.stroke();
  if (sH > 3) {
    const gl = g.createLinearGradient(sx - 26, 0, sx + 4, 0);
    gl.addColorStop(0, `rgba(${DCREAM},0)`);
    gl.addColorStop(0.7, `rgba(${DCREAM},.5)`);
    gl.addColorStop(1, `rgba(${DCREAM},0)`);
    g.strokeStyle = gl;
    g.lineWidth = 1.2;
    g.beginPath();
    for (let px = sx - 26; px <= sx + 3; px += 1.5) (px === sx - 26 ? g.moveTo : g.lineTo).call(g, px, FY + 1.6 - top(px));
    g.stroke();
  }
  // Her eyes riding in the swell's face, pale and level; a slow blink.
  if (eyes > 0 && sH > 4) {
    const bl = T % 1900 > 1780 ? 0.15 : 1;
    for (const dx of [-5.5, 0.5]) {
      const ex = sx + dx, ey = FY - sH * 0.55;
      const glw = g.createRadialGradient(ex, ey, 0, ex, ey, 6);
      glw.addColorStop(0, `rgba(240,242,246,${0.25 * eyes})`);
      glw.addColorStop(1, 'rgba(240,242,246,0)');
      g.fillStyle = glw;
      g.beginPath();
      g.arc(ex, ey, 6, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(244,246,250,${0.96 * eyes})`;
      g.beginPath();
      g.ellipse(ex, ey, 1.75, 1.2 * bl, -0.08, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}
clip({
  hero: H.DUSK, who: 'Dusk', name: 'Ink Slip', dur: 4600,
  cam: [250, 760, 0.24],
  line: 'Ink wells up her body and she sinks into a pool of it; the pool slides along the floor for 1.2 s under the enemy\'s fire, then she rises out of it and the ink drains off her.',
  cues: [[360, 's2shadow'], [720, 's2melt'], [980, 's2inkslide'], [1100, 'shot'], [1400, 'shot'], [1700, 'shot'], [2180, 's2rise'], [3300, 's2light']],
  draw(g, T) {
    const WELL = 360, SINK = 720, GO = 980, STOP = 2180, UP = STOP + 360, LIGHT = 3300;
    const X0 = 330, X1 = 600;
    const px = (t) => key([[0, X0], [GO, X0, 'in'], [STOP, X1, 'out']], t);
    const tAt = (x) => {
      let lo = GO, hi = STOP;
      for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; px(m) < x ? (lo = m) : (hi = m); }
      return lo;
    };
    const x = px(T);
    const EX = 720;
    // The enemy firing at standing height; the rounds go over the pool.
    for (const t0 of [1100, 1400, 1700]) if (T >= t0 && T < t0 + 700) round(g, EX - 26 - (T - t0) * 1.1, FY - 25, -1, 28, 2.6);
    hero(g, T, { h: H.AQUILLES, c: RED, x: EX, f: -1, flash: [1100, 1400, 1700].some((t) => T >= t && T < t + 70) ? 1 : 0 });
    if (T > GO) inkTrail(g, X0 - 10, Math.min(x - 40, X1 - 40), T, tAt);
    // How deep she is in the ink (0 standing on the floor, 1 gone under), and how far up her the ink has climbed.
    const down = T < STOP ? ein(cl((T - SINK) / 260)) : 1 - eout(cl((T - STOP) / 360));
    const climb = sm((T - WELL) / 380) * (1 - sm((T - LIGHT) / 520));
    // The pool: wells out from her feet, carries her, then draws back into her feet as she stands.
    const spread = sm((T - WELL) / 380) * (1 - sm((T - UP - 80) / 420));
    const sH = 15 * cl((T - SINK - 80) / 220) * (1 - cl((T - STOP - 60) / 260)) + (T > GO && T < STOP ? Math.sin(T / 120) * 0.8 : 0);
    const back = T > GO ? 54 : 0;
    // Dusk: ink climbing her from the feet, sinking straight down into the pool, rising out of it, the ink draining off from the head down.
    if (down < 0.99) {
      const sink = down * 60;
      const crouch = T >= SINK - 120 && T < SINK + 120 ? ['crouch', Math.min(7, Math.floor(((T - SINK + 120) / 240) * 8))]
        : T >= UP && T < UP + 240 ? ['crouch', Math.max(0, 7 - Math.floor(((T - UP) / 240) * 8))] : [];
      const o = { h: H.DUSK, x, y: FY + sink, f: 1, noGun: T >= SINK - 160 && T < UP + 200, shadow: down < 0.1, floor: FY };
      if (crouch.length) [o.cs, o.ci] = crouch;
      const line = FY + sink - 58 * climb;
      hero(g, T, { ...o, clipY: [FY - 200, Math.min(FY + 0.6, line + 0.5)] });
      hero(g, T, { ...o, skin: true, shadow: false, clipY: [line, FY + 0.6] });
      // The wet edge where the ink meets her, catching light.
      if (climb > 0.04 && climb < 0.98 && line < FY) {
        g.strokeStyle = `rgba(${DCREAM},.28)`;
        g.lineWidth = 0.7;
        g.beginPath();
        g.moveTo(x - 9, line + 0.5);
        g.quadraticCurveTo(x, line + 1.6 + Math.sin(T / 90), x + 9, line + 0.3);
        g.stroke();
      }
      // Runs of ink sliding down her as she comes up, and as it lets go of her.
      const runs = (T > STOP && T < UP + 300) || (T > LIGHT && T < LIGHT + 700);
      if (runs) {
        g.fillStyle = DINK;
        for (let d = 0; d < 5; d++) {
          const dx = x - 9 + d * 4.5 + hash(d, 81) * 2;
          const top = Math.max(line, FY + sink - 50 + hash(d, 82) * 20);
          const ph = ((T / 380 + hash(d, 84)) % 1) * (FY - top);
          const y0 = top + ph, len = Math.min(3 + 5 * hash(d, 83), FY - 1 - y0);
          if (len < 1) continue;
          g.beginPath();
          g.moveTo(dx - 0.8, y0);
          g.quadraticCurveTo(dx - 1.1, y0 + len * 0.7, dx, y0 + len);
          g.quadraticCurveTo(dx + 1.1, y0 + len * 0.7, dx + 0.8, y0);
          g.fill();
        }
      }
    }
    if (spread > 0.01) inkPool(g, x - (24 + back * sm((T - GO) / 300)) * spread - (T > GO && T < STOP + 300 ? 6 : 0), x + 20 * spread + (sH > 1 ? 4 : 0), T, x + 3, Math.max(0, sH), cl((T - SINK - 200) / 160) * (1 - cl((T - STOP) / 140)));
    // The pool's surface closing over her: a ring of drops thrown up, then her going under.
    burst(g, T, SINK + 200, { n: 12, x: X0 + 2, y: FY - 2, seed: 60, sp: [40, 120], ang: -Math.PI / 2, spread: 2.2, g: 760, life: [0.3, 0.6], size: [1, 2.2], kind: 'drop', color: DINK, floor: FY - 1 });
    // Drops thrown off the swell as it runs.
    for (let t0 = GO + 60; t0 < Math.min(T, STOP); t0 += 120) burst(g, T, t0, { n: 2, x: px(t0) - 2, y: FY - 13, seed: 300 + t0, sp: [40, 100], ang: -Math.PI / 2 - 0.7, spread: 0.9, g: 700, life: [0.3, 0.55], size: [0.8, 1.5], kind: 'drop', color: DINK, floor: FY - 1 });
    burst(g, T, STOP + 40, { n: 12, x: X1, y: FY - 6, seed: 61, sp: [50, 140], ang: -Math.PI / 2, spread: 1.8, g: 800, life: [0.35, 0.7], size: [1.1, 2.3], kind: 'drop', color: DINK, floor: FY - 1 });
    burst(g, T, LIGHT + 260, { n: 10, x: X1, y: FY - 20, seed: 62, sp: [10, 50], ang: Math.PI / 2, spread: 2.4, g: 600, life: [0.3, 0.6], size: [0.9, 1.8], kind: 'drop', color: DINK, floor: FY - 1 });
  },
});

// 8. Aquilles: Spear Throw. Drawn off his back and thrown hard; the first enemy is shoved and stunned 0.5 s.
function spear(g, x, y, rot, wob) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // Ash shaft with grain, a bronze leaf head, a bronze butt-spike.
  g.strokeStyle = INK;
  g.lineWidth = 4.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-40, wob * 0.4);
  g.quadraticCurveTo(-10, wob, 18, 0);
  g.stroke();
  g.strokeStyle = '#a77a49';
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = 'rgba(255,230,190,.45)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(-36, wob * 0.4 - 0.8);
  g.quadraticCurveTo(-10, wob - 0.8, 14, -0.8);
  g.stroke();
  g.fillStyle = '#d9a441';
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(16, 0);
  g.quadraticCurveTo(24, -5.5, 34, 0);
  g.quadraticCurveTo(24, 5.5, 16, 0);
  g.fill();
  g.stroke();
  g.fillStyle = '#9c6c22';
  g.beginPath();
  g.moveTo(17, 0.4);
  g.quadraticCurveTo(24, 4.6, 33, 0.4);
  g.closePath();
  g.fill();
  g.fillStyle = '#d9a441';
  g.beginPath();
  g.moveTo(-40, wob * 0.4 - 2);
  g.lineTo(-47, wob * 0.4);
  g.lineTo(-40, wob * 0.4 + 2);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
clip({
  hero: H.AQUILLES, who: 'Aquilles', name: 'Spear Throw', dur: 3800,
  cam: [170, 820],
  line: 'A slow, heavy spear thrown straight ahead: a big shove and a 0.5 s stun on the first enemy it hits.',
  cues: [[560, 's2spear'], [1290, 's2spearhit'], [1500, 's2clatter']],
  draw(g, T) {
    const REL = 560, HIT = 1290;
    const ex = (t) => key([[0, 690], [HIT, 690], [HIT + 450, 770, 'out']], t);
    hero(g, T, { h: H.VI, c: RED, x: ex(T), f: -1, y: FY - hop(T, HIT, 360, 14), vx: T > HIT && T < HIT + 360 ? 6 : 0, hitAgo: since(T, HIT) });
    if (T > HIT + 360 && T < HIT + 860) PC.Fx.drawStun(g, ex(T), FY, T);
    flash(g, T, HIT, 676, FY - 28, 30, '255,190,110', 160);
    // The thrown spear leaves the hand past his head: drawn behind him for its first moment, then out in front, with a soft wake.
    const flying = T >= REL && T < HIT;
    const sp = () => {
      const u = (T - REL) / (HIT - REL);
      const x = lerp(262, 660, u);
      const y = FY - 40 + 6 * eout(Math.min(1, u * 4)) - Math.sin(u * Math.PI) * 8;
      wake(g, x - 40, y, 1, Math.min(110, (T - REL) * 0.6), 2.6, 0.2);
      spear(g, x, y, -0.06 + u * 0.12, Math.sin(T / 35) * 1.6 * (1 - u));
    };
    if (flying && T < REL + 70) sp();
    hero(g, T, { h: H.AQUILLES, x: 230, f: 1, cast: ['s2over', 269] });
    if (flying && T >= REL + 70) sp();
    // It bounces off them and clatters to the floor, then lies there.
    if (T >= HIT) {
      const u = cl((T - HIT) / 520);
      const x = 664 - eout(u) * 40;
      const b = Math.abs(Math.sin(u * Math.PI * 1.6)) * (1 - u) * 26;
      const y = lerp(FY - 34, FY - 4, ein(Math.min(1, u * 1.3))) - b;
      const r = lerp(-0.1, Math.PI + 0.05, eout(u)) * (u < 1 ? 1 : 1);
      spear(g, x, y, u < 1 ? r : Math.PI + 0.05, 0);
      burst(g, T, HIT + 300, { n: 5, x: x, y: FY - 2, seed: 70, sp: [20, 60], ang: -Math.PI / 2, spread: 2.6, life: [0.4, 0.8], size: [5, 8], grow: 1.2, kind: 'dust', color: DUSTC, drag: 2 });
    }
    burst(g, T, HIT, { n: 8, x: 676, y: FY - 28, seed: 71, sp: [80, 220], ang: 0, spread: 1.6, g: 700, life: [0.2, 0.4], size: [1, 1.6], kind: 'spark', color: ['#ffd27a', '#fff'] });
  },
});

// 9. Illusionist: Switcheroo. A card flicked straight out; where it hits, the two of them swap places in smoke.
function card(g, x, y, T) {
  g.save();
  g.translate(x, y);
  g.scale(Math.cos(T / 28), 1);
  g.rotate(0.15);
  g.fillStyle = '#f2ead8';
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.roundRect(-5, -7, 10, 14, 1.6);
  g.fill();
  g.stroke();
  g.fillStyle = '#b32b2b';
  g.beginPath();
  g.moveTo(0, -3.6);
  g.lineTo(2.6, 0);
  g.lineTo(0, 3.6);
  g.lineTo(-2.6, 0);
  g.closePath();
  g.fill();
  g.restore();
}
function smokeCloud(g, T, t0, x, seed) {
  burst(g, T, t0, { n: 18, x, y: FY - 26, seed, sp: [50, 150], ang: -Math.PI / 2, spread: TAU, life: [0.55, 1.0], size: [13, 21], grow: 1.3, kind: 'dust', color: '205,200,215', drag: 3.5, fadeP: 1.6 });
  burst(g, T, t0, { n: 6, x, y: FY - 26, seed: seed + 1, sp: [90, 200], ang: -Math.PI / 2, spread: TAU, life: [0.25, 0.45], size: [1, 1.6], kind: 'spark', color: ['#e9d9ff', '#fff'], drag: 4 });
}
clip({
  hero: H.ILLUSIONIST, who: 'Euan', name: 'Switcheroo', dur: 3800,
  cam: [170, 750],
  line: 'Flicks one card straight ahead; if it hits an enemy, the two of you swap places. Medium range.',
  cues: [[600, 's2card'], [1030, 's2swap']],
  draw(g, T) {
    const FLICK = 600, HIT = 1030, SWAP = 1100;
    const swapped = T >= SWAP;
    const ux = swapped ? 680 : 240;
    const ex = swapped ? 240 : 680;
    // The enemy, confused after: looks one way, then the other.
    const ef = swapped ? (T < 1700 ? -1 : T < 2200 ? 1 : -1) : -1;
    hero(g, T, { h: H.SEEDEA, c: RED, x: ex, f: swapped ? ef : -1, flash: !swapped && T > 200 && T % 400 < 60 ? 1 : 0 });
    hero(g, T, { h: H.ILLUSIONIST, x: ux, f: swapped ? -1 : 1, cast: ['s2flick', FLICK - 200] });
    if (T >= FLICK && T < HIT) card(g, lerp(262, 664, (T - FLICK) / (HIT - FLICK)), FY - 30, T);
    smokeCloud(g, T, HIT, 680, 80);
    smokeCloud(g, T, HIT, 240, 82);
    // The card, spent, fluttering down where it hit.
    if (T >= HIT) {
      const u = (T - HIT) / 1600;
      if (u < 1) {
        g.globalAlpha = 1 - sm((u - 0.8) / 0.2);
        card(g, 680 + Math.sin(u * 9) * 12, lerp(FY - 30, FY - 3, Math.min(1, u * 1.3)), 0);
        g.globalAlpha = 1;
      }
    }
  },
});

// 10. Emman: the bear (g10's pick). A cage drops at the far end of the enemy's floor; the bear charges once and runs off.
clip({
  hero: H.POACHER, who: 'Emman', name: 'The Bear', dur: 6000,
  cam: [230, 940],
  line: 'A cage drops at the far end of the enemy\'s floor; the bear charges once, throws whoever it hits, then runs off. 3 shots send it away.',
  cues: [[300, 'whistle'], [1100, 'cagedrop'], [1700, 'roar'], [2500, 'growl'], [3300, 'maul'], [3360, 'hitbig'], [3900, 'skid']],
  setup() {
    return { b: { id: 7001 + Math.floor(Math.random() * 1000), st: 0, t: 0, f: -1, g: true, hp: 3, x: 880, y: FY, wx: 880, wy: FY, vx: 0 } };
  },
  draw(g, T, S) {
    const b = S.b;
    const DROP = 600, OPEN = 1700, RUN = 2400, HIT = 3300, SKID = 3800, FLEE = 4400;
    const bx = (t) => key([[0, 880], [RUN, 880], [HIT, 560, 'in'], [SKID, 490, 'lin'], [FLEE, 468, 'out'], [FLEE + 300, 468], [6000, 1100, 'in']], t);
    if (T < DROP) b.st = -1;
    else if (T < OPEN - 600) Object.assign(b, { st: PC.Sim.BEAR.HANG, t: (T - DROP) / STEP });
    else if (T < OPEN) Object.assign(b, { st: PC.Sim.BEAR.FALL, t: (T - (OPEN - 600)) / STEP });
    else if (T < RUN) Object.assign(b, { st: PC.Sim.BEAR.ROAR, t: Math.min(PC.Sim.BEAR_ROAR - 1, (T - OPEN) / STEP), f: -1 });
    else if (T < SKID) Object.assign(b, { st: PC.Sim.BEAR.RUN, t: 99 + (T - RUN) / STEP, f: -1 });
    else if (T < FLEE) Object.assign(b, { st: PC.Sim.BEAR.SKID, t: 99, f: -1 });
    else Object.assign(b, { st: PC.Sim.BEAR.FLEE, t: 99, f: 1 });
    b.x = bx(T);
    b.vx = vel(bx, T);
    // The enemy: shooting the cage, then thrown up and back over Emman's way.
    const thrown = T >= HIT;
    const tu = cl((T - HIT) / 900);
    const ex = thrown ? lerp(560, 372, eout(tu)) : 560;
    const ey = thrown ? FY - Math.sin(tu * Math.PI) * 90 : FY;
    // Thrown: tumbling end over end, then a heavy landing on his feet and a daze.
    const down = T - HIT - 900;
    const ecs = thrown && tu < 1 ? 'tumble' : down >= 0 && down < 260 ? 'land' : down >= 260 && down < 1500 ? 'stun' : undefined;
    const eci = ecs === 'land' ? 8 + Math.min(3, Math.floor(down / 65)) : ecs === 'stun' ? Math.floor(down / 140) % 8 : 0;
    hero(g, T, { h: H.SANTA, c: RED, x: ex, y: ey, f: 1, flash: !thrown && T > 1800 && T % 350 < 60 ? 1 : 0, rot: thrown && tu < 1 ? -sm(tu) * TAU : 0, piv: [ex, ey - 16], ground: !thrown || tu >= 1, cs: ecs, ci: eci, hitAgo: since(T, HIT, 200) });
    if (ecs === 'stun') PC.Fx.drawStun(g, ex, FY, T);
    if (thrown) burst(g, T, HIT + 900, { n: 8, x: 372, y: FY - 2, seed: 91, sp: [40, 120], ang: -Math.PI / 2, spread: 2.6, life: [0.5, 0.9], size: [6, 10], grow: 1.3, kind: 'dust', color: DUSTC, drag: 2.2 });
    if (!thrown) for (let t0 = 1800; t0 < HIT; t0 += 700) if (T >= t0 && T < t0 + 300) round(g, 586 + (T - t0) * 1.2, FY - 25, 1, 26, 2.4);
    if (b.st >= 0) PC.Fx.drawBear(g, b, b.x, FY, FY, T);
    hero(g, T, { h: H.POACHER, x: 300, f: 1, kit: T >= 300 && T < 1300 ? { k: 'whistle', u: (T - 300) / 1000 } : undefined, noGun: T >= 300 && T < 1300 });
    burst(g, T, HIT, { n: 10, x: 560, y: FY - 4, seed: 90, sp: [40, 140], ang: -Math.PI / 2, spread: 2.4, life: [0.5, 0.9], size: [7, 12], grow: 1.3, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 11. Rods: Slippery Catch. A sidearm throw of a fresh fish from his catch; it slaps down at the running enemy's feet and they go over
// on their back for 0.6 s. The fish flops on the stone and lies there gleaming.
function fish(g, x, y, rot, bend, wet) {
  // A river fish side on, about a hand and a half long: a tapering body that bends with the flop, a forked tail, the dorsal and belly
  // fins, a silver belly under a dark mottled back, a gill line, a round eye, a wet sheen along it.
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(1.3, 1.3);
  const L = 15;
  const by = (u) => Math.sin(u * Math.PI) * 0 + bend * (u - 0.5) * (u - 0.5) * 10;
  const top = [], bot = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const xx = L * 0.55 - u * L;
    const hgt = 4.4 * Math.sin(Math.min(1, u * 1.25 + 0.08) * Math.PI) ** 0.8 + 0.4;
    top.push([xx, by(u) - hgt * 0.9]);
    bot.push([xx, by(u) + hgt]);
  }
  const tx = -L * 0.45, ty = by(1);
  // Tail.
  g.beginPath();
  g.moveTo(tx + 1, ty - 0.6);
  g.quadraticCurveTo(tx - 3, ty - 3, tx - 5.5, ty - 5.2 + bend * 0.8);
  g.quadraticCurveTo(tx - 4, ty, tx - 5.5, ty + 5.2 + bend * 0.8);
  g.quadraticCurveTo(tx - 3, ty + 3, tx + 1, ty + 0.6);
  g.closePath();
  g.fillStyle = '#5c6a5a';
  g.fill();
  g.lineWidth = 1.1;
  g.strokeStyle = INK;
  g.stroke();
  // Dorsal and belly fins.
  g.fillStyle = '#56624f';
  g.beginPath();
  g.moveTo(top[3][0], top[3][1] + 0.5);
  g.quadraticCurveTo(top[4][0], top[4][1] - 3.4, top[6][0], top[6][1] + 0.3);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(bot[5][0], bot[5][1] - 0.4);
  g.quadraticCurveTo(bot[6][0], bot[6][1] + 2.6, bot[7][0] + 1, bot[7][1] - 0.3);
  g.closePath();
  g.fill();
  g.stroke();
  // Body.
  const body = () => {
    g.beginPath();
    g.moveTo(...top[0]);
    for (let i = 1; i < top.length; i++) g.lineTo(...top[i]);
    for (let i = bot.length - 1; i >= 0; i--) g.lineTo(...bot[i]);
    g.closePath();
  };
  body();
  const gr = g.createLinearGradient(0, -4.5, 0, 4.6);
  gr.addColorStop(0, '#3e4c3e');
  gr.addColorStop(0.45, '#7f8c78');
  gr.addColorStop(0.7, '#c9cfc4');
  gr.addColorStop(1, '#e8ebe2');
  g.fillStyle = gr;
  g.fill();
  g.save();
  g.clip();
  // Mottling on the back, a faint pink stripe along the flank.
  g.fillStyle = 'rgba(30,38,28,.55)';
  for (let k = 0; k < 7; k++) {
    g.beginPath();
    g.ellipse(L * 0.35 - k * 2.2, -2.6 + hash(k, 3) * 1.4, 0.7, 0.5, 0, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(214,140,150,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(L * 0.4, 0.2);
  g.quadraticCurveTo(0, by(0.5) + 0.6, -L * 0.42, by(0.95) + 0.2);
  g.stroke();
  // The wet sheen.
  g.strokeStyle = `rgba(255,255,255,${0.35 + 0.35 * wet})`;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(L * 0.3, -2.4);
  g.quadraticCurveTo(0, by(0.5) - 3.2, -L * 0.3, by(0.85) - 2);
  g.stroke();
  g.restore();
  body();
  g.lineWidth = 1.3;
  g.strokeStyle = INK;
  g.stroke();
  // Gill and eye.
  g.strokeStyle = 'rgba(11,10,9,.7)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(L * 0.32, -2.6);
  g.quadraticCurveTo(L * 0.24, 0, L * 0.32, 2.8);
  g.stroke();
  g.fillStyle = '#f2ecd8';
  g.beginPath();
  g.arc(L * 0.43, -0.9, 1.2, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(L * 0.44, -0.9, 0.6, 0, TAU);
  g.fill();
  g.restore();
}
clip({
  hero: H.ANGLER, who: 'Rods', name: 'Slippery Catch', dur: 4400,
  cam: [240, 720, 0.24],
  line: 'Throws a fresh fish from his catch. The first enemy it hits slips and falls on their back for 0.6 s.',
  cues: [[600, 's2fishthrow'], [1040, 's2fishslap'], [1060, 's2slip'], [1300, 's2thud'], [1500, 's2flop'], [1900, 's2flop']],
  draw(g, T) {
    const CAST = 420, REL = CAST + 230, HIT = 1040, DOWN = HIT + 260, UP = DOWN + 600, RISEMS = 420;
    const RX = 320;
    // The enemy running at him; feet go out from under them at the fish, over onto their back, a moment down, then up.
    const ex = (t) => key([[0, 760], [HIT, 590, 'lin'], [DOWN, 568, 'out']], t);
    const x = ex(T);
    const fall = cl((T - HIT) / (DOWN - HIT));
    const rise = cl((T - UP) / RISEMS);
    let rot = 0, cs, ci, hy = 0;
    if (T >= HIT) {
      // Pivot at the hip: the legs swing forward and up, the hip drops to the floor, the back lands flat.
      rot = (Math.PI / 2 - 0.08) * ein(fall) * (1 - ein(rise));
      hy = 10 * ein(fall) * (1 - ein(rise));
      if (T < DOWN) [cs, ci] = ['hit', Math.min(5, Math.floor(fall * 6))];
      else if (T < UP) [cs, ci] = ['hit', 5];
      else if (rise < 1) [cs, ci] = ['crouch', Math.min(7, Math.floor(rise * 8))];
    }
    const ey = FY + hy - hop(T, HIT, 160, 5) + 3 * Math.sin(rot);
    hero(g, T, { h: H.SNIPER, c: RED, x, y: ey, f: -1, vx: T < HIT ? -7 : 0, rot, piv: [x, ey - 16], cs, ci, noGun: T >= HIT && T < UP + RISEMS + 120, shadow: rot < 0.3, hitAgo: since(T, HIT, 160) });
    if (T >= HIT && rot >= 0.3) {
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.beginPath();
      g.ellipse(x + 10, FY + 1, 22, 3, 0, 0, TAU);
      g.fill();
    }
    if (T > DOWN + 60 && T < UP) PC.Fx.drawStun(g, x + 28, FY + 26, T);
    // Water off the fish as it hits, a wet smear where their boot skated, a few drops left on the stone.
    burst(g, T, HIT, { n: 12, x: x - 4, y: FY - 3, seed: 700, sp: [60, 200], ang: -Math.PI / 2, spread: 2.6, g: 900, life: [0.3, 0.6], size: [0.9, 1.8], kind: 'drop', color: 'rgba(200,225,240,.85)', floor: FY, fade: 'end' });
    if (T >= HIT) {
      const wa = 0.3 * (1 - sm((T - HIT - 2200) / 800));
      const wl = 26 * eout(cl((T - HIT) / 260));
      const wg = g.createLinearGradient(590 - wl, 0, 590 + 4, 0);
      wg.addColorStop(0, 'rgba(150,180,200,0)');
      wg.addColorStop(1, `rgba(150,180,200,${wa})`);
      g.fillStyle = wg;
      g.beginPath();
      g.ellipse(590 - wl / 2, FY + 1.2, wl / 2 + 3, 1.8, 0, 0, TAU);
      g.fill();
    }
    // Rods: reaches into his catch, swings it back and slings it sidearm.
    hero(g, T, { h: H.ANGLER, x: RX, f: 1, cast: ['s2fish', CAST], noGun: T >= CAST && T < CAST + 620 });
    // The fish: flipping end over end in flight, then flopping on the floor, then lying still, the tail twitching.
    if (T >= REL && T < HIT) {
      const u = (T - REL) / (HIT - REL);
      const fx = lerp(RX + 20, 592, u);
      const fy = lerp(FY - 30, FY - 4, u) - Math.sin(u * Math.PI) * 30;
      fish(g, fx, fy, -u * TAU * 1.5, Math.sin(T / 40) * 0.6, 1);
    } else if (T >= HIT) {
      const t = T - HIT;
      const flopY = hop(T, HIT, 300, 14) + hop(T, HIT + 460, 240, 8) + hop(T, HIT + 860, 180, 4);
      // Squirted out from under the boot, skidding on ahead of them.
      const fx = 586 - 66 * eout(cl(t / 900));
      const lie = t > 1100;
      const rot = lie ? 0.06 : Math.sin(t / 70) * 0.5 * (1 - cl(t / 1100));
      const bend = lie ? Math.sin(t / 160) * 0.25 * (t % 1800 < 400 ? 1 : 0.2) : Math.sin(t / 45) * 0.9;
      fish(g, fx, FY - 4.4 - flopY, rot, bend, 1 - cl((t - 2000) / 1500) * 0.6);
      for (const t0 of [HIT + 300, HIT + 700]) burst(g, T, t0, { n: 5, x: fx, y: FY - 2, seed: t0, sp: [40, 110], ang: -Math.PI / 2, spread: 2.2, g: 900, life: [0.25, 0.45], size: [0.8, 1.4], kind: 'drop', color: 'rgba(200,225,240,.8)', floor: FY, fade: 'end' });
    }
  },
});
function plank(g, x0, y, len, rot, cracks, piv) {
  g.save();
  g.translate(piv[0], piv[1]);
  g.rotate(rot);
  g.translate(-piv[0], -piv[1]);
  // Grey-brown driftwood, worn smooth, its grain running long, a knot, darker where it's wet.
  const th = 10;
  g.beginPath();
  g.moveTo(x0, y);
  g.quadraticCurveTo(x0 + len * 0.5, y - 1.5, x0 + len - 4, y + 0.5);
  g.quadraticCurveTo(x0 + len + 2, y + th * 0.5, x0 + len - 6, y + th);
  g.quadraticCurveTo(x0 + len * 0.5, y + th + 1.5, x0, y + th - 0.5);
  g.closePath();
  const gr = g.createLinearGradient(0, y, 0, y + th);
  gr.addColorStop(0, '#b3a185');
  gr.addColorStop(0.3, '#9a8668');
  gr.addColorStop(1, '#5f503d');
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(60,45,30,.5)';
  g.lineWidth = 0.8;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.moveTo(x0, y + 2 + k * 2.2);
    for (let s = 0; s <= 8; s++) g.lineTo(x0 + (s / 8) * len, y + 2 + k * 2.2 + Math.sin(s * 1.3 + k) * 0.7);
    g.stroke();
  }
  g.fillStyle = '#4e3f2e';
  g.beginPath();
  g.ellipse(x0 + len * 0.62, y + 5, 3, 1.8, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(30,40,45,.35)';
  g.fillRect(x0 + len * 0.7, y, len * 0.3, th + 2);
  g.fillStyle = 'rgba(255,240,210,.35)';
  g.fillRect(x0 + 2, y + 0.6, len - 10, 1);
  // Cracks from the shots.
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  for (const c of cracks) {
    g.beginPath();
    g.moveTo(c, y);
    g.lineTo(c + 3, y + 4);
    g.lineTo(c - 1, y + 7);
    g.lineTo(c + 2, y + th);
    g.stroke();
  }
  g.restore();
  g.restore();
}

// 12. William: the turret (g10's pick). Tossed down, it unfolds in 2 s and fires every 1.5 s.
clip({
  hero: H.HANDLER, who: 'William', name: 'Turret', dur: 5600,
  cam: [170, 820],
  line: 'Throws down a little turret: 2 s to unfold, then a shot every 1.5 s at the nearest enemy. 4 hits break it; it lasts 10 s.',
  cues: [[420, 'turrettoss'], [1100, 'turretdeploy'], [1150, 'unfold'], [3200, 'turretfire'], [3420, 'hit'], [4700, 'turretfire'], [4920, 'hit']],
  draw(g, T) {
    const TOSS = 520, LAND = 1100, X = 380;
    const shots = [3200, 4700];
    // The enemy: stung twice, stepping back.
    const ex = (t) => key([[0, 740], [3420, 740], [3600, 760], [4920, 760], [5100, 782]], t);
    hero(g, T, { h: H.SPRINTER, c: RED, x: ex(T), f: -1, y: FY - hop(T, 3420, 220, 8) - hop(T, 4920, 220, 8), hitAgo: since(T, 3420) ?? since(T, 4920) });
    for (const t of [3420, 4920]) {
      flash(g, T, t, ex(t) - 8, FY - 25, 18, '255,120,90', 110);
      burst(g, T, t, { n: 5, x: ex(t) - 8, y: FY - 25, seed: t, sp: [60, 160], ang: 0, spread: 1.4, g: 600, life: [0.2, 0.35], size: [1, 1.5], kind: 'spark', color: ['#ffd27a', '#fff'] });
    }
    const u = {
      g: T >= LAND, f: 1, a: 0, hp: 4, t: 300,
      c: T < LAND ? PC.Sim.TURRET_WARM : Math.max(0, PC.Sim.TURRET_WARM - ((T - LAND) / STEP) * 1.5),
    };
    if (T >= TOSS) {
      let x = X, y = FY;
      if (T < LAND) {
        const k = (T - TOSS) / (LAND - TOSS);
        x = lerp(244, X, k);
        y = lerp(FY - 30, FY, k) - Math.sin(k * Math.PI) * 60;
      }
      PC.Fx.drawTurret(g, u, x, y, T);
    }
    for (const t of shots) {
      flash(g, T, t, X + 22, FY - 22, 16, undefined, undefined, 0);
      if (T >= t && T < t + 220) round(g, lerp(X + 24, ex(t) - 10, (T - t) / 220), FY - 22, 1, 24, 2.4);
    }
    burst(g, T, LAND, { n: 6, x: X, y: FY - 2, w: 20, seed: 130, sp: [20, 70], ang: -Math.PI / 2, spread: 2.6, life: [0.4, 0.7], size: [5, 9], grow: 1.2, kind: 'dust', color: DUSTC, drag: 2 });
    hero(g, T, { h: H.HANDLER, x: 220, f: 1, kit: T >= 300 && T < 900 ? { k: 'toss', u: (T - 300) / 600 } : undefined, noGun: T >= 300 && T < 900 });
  },
});

// 13. Bourbon: Stone Spike. His fist on the floor; a row of broken stone spikes bursts up toward the enemy and pops them up.
function spike(g, x, h, seed, k) {
  // A shard of rock torn up through the floor: a ragged, slightly bent silhouette (every edge broken into short uneven runs, never a
  // ruled side or a round lump), split down a crooked ridge into a lit face and a shade face, with strata, a rim of light, and rubble.
  if (k <= 0) return;
  const r = (j) => hash(seed, j);
  const H0 = h * k;
  const w = 10 + r(1) * 6;
  const lean = (r(2) - 0.5) * 9;
  const bend = (r(3) - 0.5) * 5;
  // Along a side: t 0 base to 1 tip; the edge bows out a little and breaks into steps.
  const side = (dir, n) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const bow = Math.sin(t * Math.PI) * (2 + r(40 + i + dir * 9) * 2.2);
      const step = (r(60 + i + dir * 13) - 0.5) * 2.4 * (1 - t);
      const half = w * (dir < 0 ? 1 : 0.85) * (1 - t) ** 0.9;
      pts.push([x + dir * (half + bow * (1 - t) + step) + lean * t + bend * Math.sin(t * Math.PI), FY + 1 - H0 * t]);
    }
    return pts;
  };
  const Ls = side(-1, 6);
  const Rs = side(1, 6).reverse();
  // A split tip on some: two points with a notch.
  const tip = [x + lean, FY - H0];
  const tip2 = r(7) > 0.5 ? [x + lean + 3.5, FY - H0 * 0.88] : null;
  const out = [...Ls.slice(0, -1), tip, ...(tip2 ? [[x + lean + 1.6, FY - H0 * 0.84], tip2] : []), ...Rs.slice(1)];
  // The crooked ridge from the tip down to the base.
  const ridge = [tip];
  for (let i = 1; i <= 4; i++) {
    const t = 1 - i / 4;
    ridge.push([x + lean * t + (r(80 + i) - 0.35) * 4 + w * 0.12, FY + 1 - H0 * t]);
  }
  const poly = (pts) => {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    g.closePath();
  };
  const tn = 0.86 + 0.28 * r(6);
  const c = (rr, gg, bb, a = 1) => `rgba(${Math.round(rr * tn)},${Math.round(gg * tn)},${Math.round(bb * tn)},${a})`;
  g.save();
  g.lineJoin = 'round';
  // Lit face: lighter toward the tip where the lamp catches it.
  poly([...Ls.slice(0, -1), ...ridge]);
  let gr = g.createLinearGradient(0, FY, 0, FY - H0);
  gr.addColorStop(0, c(104, 94, 80));
  gr.addColorStop(1, c(170, 156, 132));
  g.fillStyle = gr;
  g.fill();
  // Shade face.
  poly([...ridge.slice().reverse(), ...(tip2 ? [[x + lean + 1.6, FY - H0 * 0.84], tip2] : []), ...Rs.slice(1)]);
  gr = g.createLinearGradient(0, FY, 0, FY - H0);
  gr.addColorStop(0, c(46, 41, 35));
  gr.addColorStop(1, c(88, 79, 66));
  g.fillStyle = gr;
  g.fill();
  // Strata: short bent bands across the lit face, and a few pits.
  g.strokeStyle = c(70, 62, 52, 0.55);
  g.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    const t = 0.2 + i * 0.22 + r(90 + i) * 0.08;
    const yy = FY - H0 * t;
    const xl = x - w * (1 - t) * 0.8 + lean * t;
    g.beginPath();
    g.moveTo(xl, yy + 1.5);
    g.quadraticCurveTo(xl + w * 0.3 * (1 - t), yy - 0.8, x + lean * t + w * 0.1, yy + 0.5);
    g.stroke();
  }
  for (let p = 0; p < 3; p++) {
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.beginPath();
    g.ellipse(x - w * 0.3 + r(p + 20) * w * 0.5 + lean * 0.3, FY - H0 * (0.15 + 0.45 * r(p + 30)), 1 + r(p + 33) * 0.6, 0.7, 0.3, 0, TAU);
    g.fill();
  }
  // A rim of lamp light down the lit edge.
  g.strokeStyle = 'rgba(236,224,196,.5)';
  g.lineWidth = 1;
  g.beginPath();
  Ls.slice(2).forEach((p, i) => (i ? g.lineTo(p[0] + 0.9, p[1]) : g.moveTo(p[0] + 0.9, p[1])));
  g.lineTo(tip[0], tip[1] + 1);
  g.stroke();
  // Ink outline and the ridge.
  poly(out);
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 0.9;
  g.strokeStyle = 'rgba(11,10,9,.55)';
  g.beginPath();
  ridge.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.stroke();
  // Moss low on the shady flank (Bourbon's own stone).
  if (r(5) > 0.4) {
    g.fillStyle = 'rgba(96,120,60,.7)';
    g.beginPath();
    g.moveTo(x + w * 0.15, FY - 1);
    g.quadraticCurveTo(x + w * 0.45, FY - H0 * 0.28, x + w * 0.7, FY - 1);
    g.closePath();
    g.fill();
  }
  // Broken floor heaped at its foot.
  for (let i = 0; i < 4; i++) {
    const bx = x + (r(100 + i) - 0.5) * w * 2.4;
    const s2 = 1.4 + r(110 + i) * 1.8;
    g.fillStyle = c(120, 108, 92);
    g.beginPath();
    g.moveTo(bx - s2, FY + 1);
    g.lineTo(bx - s2 * 0.4, FY - s2 * 0.9);
    g.lineTo(bx + s2 * 0.7, FY - s2 * 0.6);
    g.lineTo(bx + s2, FY + 1);
    g.closePath();
    g.fill();
    g.lineWidth = 0.9;
    g.strokeStyle = INK;
    g.stroke();
  }
  g.restore();
}
clip({
  hero: H.BOURBON, who: 'Bourbon', name: 'Stone Spike', dur: 3800,
  cam: [170, 720],
  line: 'A line of short stone spikes bursts out of the floor ahead, about half a floor long. Anyone on it is popped straight up a little; a jump clears it.',
  cues: [[600, 'slam'], [700, 's2spikeup'], [840, 's2spikeup'], [980, 's2spikeup'], [1120, 's2spikeup'], [1260, 's2spikeup'], [2900, 's2crumble']],
  draw(g, T) {
    const N = 8, T0 = 680, GAP = 70;
    const xs = [...Array(N)].map((_, i) => 300 + i * 46);
    const POP = T0 + 6 * GAP;
    hero(g, T, { h: H.ILLUSIONIST, c: RED, x: key([[0, 586], [POP, 586], [POP + 560, 656, 'out']], T), y: FY - hop(T, POP, 560, 52), f: -1, vy: T > POP && T < POP + 560 ? (T - POP - 280) / 30 : 0, flash: T < POP && T % 420 < 60 && T > 200 ? 1 : 0, hitAgo: since(T, POP), cs: T >= POP + 560 && T < POP + 820 ? 'land' : undefined, ci: 4 + Math.min(3, Math.floor((T - POP - 560) / 65)) });
    for (let i = 0; i < N; i++) {
      const t0 = T0 + i * GAP;
      const up = eout((T - t0) / 110);
      const down = sm((T - 2900 - i * 30) / 360);
      const k = up * (1 - down) * (1 + 0.12 * Math.exp(-(((T - t0 - 110) / 60) ** 2)));
      spike(g, xs[i], 36 + hash(i, 4) * 22, i + 3, k);
      burst(g, T, t0, { n: 6, x: xs[i], y: FY - 4, seed: 140 + i, sp: [60, 200], ang: -Math.PI / 2, spread: 1.8, g: 1100, life: [0.4, 0.8], size: [1.4, 2.8], kind: 'chip', color: STONE, floor: FY, fade: 'end' });
      burst(g, T, t0, { n: 3, x: xs[i], y: FY - 4, seed: 150 + i, sp: [20, 60], ang: -Math.PI / 2, spread: 2.4, life: [0.5, 0.9], size: [7, 11], grow: 1.3, kind: 'dust', color: DUSTC, drag: 2 });
      burst(g, T, 2900 + i * 30, { n: 4, x: xs[i], y: FY - 14, seed: 160 + i, sp: [20, 70], ang: -Math.PI / 2, spread: 2.4, g: 900, life: [0.4, 0.7], size: [1.6, 3], kind: 'chip', color: STONE, floor: FY, fade: 'end' });
      // Cracks spidered out from each spike's foot, bent and branching, fading.
      if (T > t0) {
        g.strokeStyle = `rgba(11,10,9,${0.6 * (1 - sm((T - 2900) / 600))})`;
        g.lineWidth = 0.9;
        g.lineCap = 'round';
        const q = (j) => hash(i + 40, j);
        g.beginPath();
        g.moveTo(xs[i] - 6, FY + 2);
        g.quadraticCurveTo(xs[i] - 12 - q(1) * 4, FY + 3 + q(2) * 3, xs[i] - 18 - q(3) * 5, FY + 6 + q(4) * 2);
        g.moveTo(xs[i] + 5, FY + 2);
        g.quadraticCurveTo(xs[i] + 10 + q(5) * 4, FY + 5, xs[i] + 17 + q(6) * 5, FY + 4 + q(7) * 4);
        g.moveTo(xs[i] + 10 + q(5) * 2, FY + 4);
        g.quadraticCurveTo(xs[i] + 12, FY + 7, xs[i] + 11 + q(8) * 3, FY + 9);
        g.stroke();
      }
    }
    hero(g, T, { h: H.BOURBON, x: 220, f: 1, kit: T >= 400 && T < 1000 ? { k: 'pound', u: (T - 400) / 600 } : undefined, noGun: T >= 400 && T < 1000 });
    burst(g, T, 600, { n: 7, x: 246, y: FY - 3, seed: 170, sp: [30, 90], ang: -Math.PI / 2, spread: 2.6, life: [0.5, 0.9], size: [7, 12], grow: 1.3, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 14. Rime: Black Ice. A breath on the horn: a strip of clear ice races out over the floor; the enemy can't stop or turn on it.
function iceStrip(g, x0, x1, T, a) {
  if (x1 <= x0 + 1 || a <= 0) return;
  g.save();
  g.globalAlpha = a;
  // A glaze over the stone: thin at both ends, lumpy along its top where it froze in runs, clear and dark through its body with a
  // pale band under the top, frost sugaring the rim, hairline cracks that branch and bend, and soft glints that drift with the light.
  const th = (x) => (3.6 + Math.sin(x * 0.13) * 0.6 + Math.sin(x * 0.041 + 2) * 0.5 + hash(Math.floor(x / 5), 2) * 0.35) * sm((x - x0) / 22) * sm((x1 - x) / 12);
  const top = (x) => FY - th(x);
  const pts = [];
  for (let x = x0; x <= x1; x += 2.5) pts.push([x, top(x)]);
  pts.push([x1, top(x1)]);
  const body = () => {
    g.beginPath();
    g.moveTo(x0, FY + 0.5);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(x1, FY + 0.5);
    // Underside: soaked into the floor's lip, wavy.
    for (let x = x1; x >= x0; x -= 5) g.lineTo(x, FY + 2.5 + Math.sin(x * 0.2) * 0.8 * sm((x - x0) / 22) * sm((x1 - x) / 12));
    g.closePath();
  };
  body();
  const gr = g.createLinearGradient(0, FY - 5, 0, FY + 4);
  gr.addColorStop(0, 'rgba(200,236,248,.85)');
  gr.addColorStop(0.3, 'rgba(110,170,200,.62)');
  gr.addColorStop(0.7, 'rgba(40,80,105,.55)');
  gr.addColorStop(1, 'rgba(20,45,62,.35)');
  g.fillStyle = gr;
  g.fill();
  // A long soft sheen across it, sliding slowly.
  g.save();
  body();
  g.clip();
  const sx = x0 + (((T * 0.05) % (x1 - x0 + 160)) - 80);
  const sh = g.createLinearGradient(sx - 60, 0, sx + 60, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0)');
  sh.addColorStop(0.5, 'rgba(255,255,255,.28)');
  sh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sh;
  g.fillRect(x0, FY - 8, x1 - x0, 12);
  // Hairline cracks: bent, branching, pale.
  g.strokeStyle = 'rgba(230,248,255,.5)';
  g.lineWidth = 0.55;
  g.lineCap = 'round';
  for (let k = 0; k * 34 < x1 - x0 - 20; k++) {
    const cx = x0 + 16 + k * 34 + hash(k, 3) * 16;
    const r = (j) => hash(k + 7, j);
    g.beginPath();
    g.moveTo(cx, top(cx) + 0.6);
    g.quadraticCurveTo(cx + 3 + r(1) * 3, FY - 0.5, cx + 2 + r(2) * 6, FY + 2.2);
    g.moveTo(cx + 2 + r(1) * 2, FY - 1.2);
    g.quadraticCurveTo(cx + 6 + r(3) * 4, FY - 1.8 + r(4), cx + 10 + r(5) * 6, FY - 0.6 + r(6));
    g.stroke();
  }
  g.restore();
  // The ink edge only along the top, broken where the light catches it.
  g.strokeStyle = 'rgba(11,10,9,.7)';
  g.lineWidth = 1.2;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.strokeStyle = 'rgba(240,252,255,.9)';
  g.lineWidth = 0.8;
  g.beginPath();
  let on = false;
  for (const [x, y] of pts) {
    const lit = hash(Math.floor(x / 9), 5) > 0.3;
    if (lit && !on) g.moveTo(x, y + 0.6);
    else if (lit) g.lineTo(x, y + 0.6);
    on = lit;
  }
  g.stroke();
  // Frost sugar along the rim.
  for (let x = x0 + 4; x < x1 - 3; x += 3.2) {
    const h = hash(Math.floor(x * 3), 8);
    if (h < 0.45) continue;
    g.fillStyle = `rgba(250,253,255,${0.35 + 0.45 * hash(Math.floor(x * 3), 9)})`;
    g.beginPath();
    g.arc(x + h * 2, top(x) - 0.4 - h * 0.8, 0.35 + h * 0.45, 0, TAU);
    g.fill();
  }
  // Glints: a soft glow with a small curved four-point star.
  for (let k = 0; k < 3; k++) {
    const gx = x0 + (((T * 0.09 + k * 150) % (x1 - x0 + 60)) - 30);
    if (gx < x0 + 6 || gx > x1 - 6) continue;
    const gy = top(gx) + 0.5;
    const tw = 0.6 + 0.4 * Math.sin(T / 90 + k * 2);
    const gl = g.createRadialGradient(gx, gy, 0, gx, gy, 5);
    gl.addColorStop(0, `rgba(255,255,255,${0.7 * tw})`);
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl;
    g.beginPath();
    g.arc(gx, gy, 5, 0, TAU);
    g.fill();
    const L = 3.2 * tw;
    g.fillStyle = `rgba(255,255,255,${0.9 * tw})`;
    g.beginPath();
    g.moveTo(gx, gy - L);
    g.quadraticCurveTo(gx + 0.3, gy - 0.3, gx + L, gy);
    g.quadraticCurveTo(gx + 0.3, gy + 0.3, gx, gy + L * 0.6);
    g.quadraticCurveTo(gx - 0.3, gy + 0.3, gx - L, gy);
    g.quadraticCurveTo(gx - 0.3, gy - 0.3, gx, gy - L);
    g.fill();
  }
  g.restore();
}
clip({
  hero: H.RIME, who: 'Rime', name: 'Black Ice', dur: 4400,
  cam: [170, 760],
  line: 'Freezes a strip of floor ahead for 6 s: anyone on it slides and can\'t stop or turn quickly.',
  cues: [[420, 's2freeze'], [1830, 's2iceslide'], [2600, 'bump']],
  draw(g, T) {
    const T0 = 480, X0 = 238, X1 = 720;
    const front = lerp(X0, X1, eout((T - T0) / 520));
    const a = 1 - sm((T - 4000) / 400);
    iceStrip(g, X0, T > T0 ? front : X0, T, a);
    // Frost mist rolling off it as it forms.
    for (let k = 0; k < 6; k++) burst(g, T, T0 + k * 80, { n: 3, x: lerp(X0, X1, k / 6) + 20, y: FY - 4, seed: 180 + k, sp: [10, 40], ang: -Math.PI / 2, spread: 2.2, life: [0.8, 1.4], size: [8, 14], grow: 1.4, kind: 'dust', color: '210,235,245', drag: 1.5, alpha: 0.7 });
    // The enemy runs on, tries to stop and turn: keeps going, legs out, arms up.
    const ON = 1830;
    const ex = (t) => key([[0, 1010], [ON, 720, 'lin'], [ON + 900, 330, 'lin'], [ON + 1300, 300, 'out'], [4400, 300]], t);
    const sliding = T > ON && T < ON + 900;
    const turn = T > ON + 250;
    const x = ex(T);
    // On the ice: feet gone, arms windmilling (the game's own teeter), sliding on; then a skid to a stop off the end.
    const ecs = sliding ? 'teeter' : T > ON + 900 && T < ON + 1300 ? 'skid' : undefined;
    const eci = sliding ? Math.floor(T / 48) % 10 : Math.min(7, Math.floor((T - ON - 900) / 50));
    hero(g, T, { h: H.TETHER, c: RED, x, f: turn && T < ON + 1300 ? 1 : -1, vx: sliding ? 0 : vel(ex, T), rot: sliding ? -0.08 + Math.sin(T / 90) * 0.07 : 0, piv: [x, FY], cs: ecs, ci: eci });
    if (sliding) {
      // Ice spray kicked up off the heels, and a scuffed wet line drawn behind them.
      burst(g, T, ON + 60, { n: 14, x, y: FY - 2, seed: 190, sp: [30, 90], ang: -Math.PI / 2 + 0.5, spread: 1.4, g: 500, life: [0.25, 0.55], size: [1.4, 2.6], kind: 'shard', color: '#eef9ff', delay: 0.7 });
      wake(g, x + 6, FY - 1.2, -1, Math.min(60, (T - ON) * 0.12), 0.9, 0.35, '235,250,255', 0);
    }
    if (T > ON - 200 && T < ON + 1300) mark(g, x, FY - 72, 'slow', cl((T - ON) / 150) * (1 - sm((T - ON - 1100) / 200)));
    // The palm hits: a ring of frost breath and a spray of ice grains off the floor.
    burst(g, T, T0 - 20, { n: 8, x: 240, y: FY - 3, seed: 175, sp: [20, 70], ang: -Math.PI / 2, spread: 2.6, life: [0.6, 1.1], size: [5, 9], grow: 1.6, kind: 'dust', color: '220,240,250', drag: 2.2, alpha: 0.8 });
    burst(g, T, T0 - 20, { n: 12, x: 240, y: FY - 2, seed: 176, sp: [60, 150], ang: -Math.PI / 2, spread: 2.4, g: 700, life: [0.3, 0.6], size: [1.2, 2.2], kind: 'shard', color: '#f2fbff' });
    hero(g, T, { h: H.RIME, x: 220, f: 1, cast: ['s2frost', 176] });
  },
});

// 15. Tether: Safety Line. A thread anchored where she stands; knocked off the edge, it yanks her back once.
clip({
  hero: H.TETHER, who: 'Tether', name: 'Safety Line', dur: 5200,
  cam: [320, 920],
  line: 'Anchors a thread where you stand. For 6 s, the first time you\'re knocked off or fall, it yanks you back.',
  cues: [[420, 's2anchor'], [1500, 'shot'], [1700, 'hitbig'], [2400, 's2yank'], [3050, 'land']],
  draw(g, T) {
    const EDGE = 640, AX = 380;
    // The floor ends at EDGE: a drop beyond, the enemy on the far ledge.
    g.fillStyle = '#0a0a0b';
    g.fillRect(EDGE, FY - 1, 980 - EDGE, 540 - FY);
    const dk = g.createLinearGradient(0, FY, 0, 540);
    dk.addColorStop(0, 'rgba(40,36,32,.6)');
    dk.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = dk;
    g.fillRect(EDGE, FY - 1, 980 - EDGE, 540 - FY);
    block(g, EDGE - 22, EDGE + 2, FY - 0.5, 540, 71);
    block(g, 800, 980, 330, 540, 72);
    // Her path: anchors, runs to the edge, is shot off, falls, is yanked back along the line, lands by the anchor.
    const HIT = 1700, YANK = 2400, BACK = 3050;
    let x, y, rot = 0, vx = 0;
    if (T < 900) x = AX;
    else if (T < HIT) {
      x = key([[900, AX], [1450, 610, 'lin'], [HIT, 618]], T);
      vx = T < 1450 ? 6 : 0;
    }
    if (T < HIT) y = FY;
    else if (T < YANK) {
      const u = (T - HIT) / (YANK - HIT);
      x = 618 + u * 80;
      y = FY - Math.sin(u * Math.PI * 0.5) * 30 + ein(u) * 120;
      rot = u * 1.2;
    } else {
      const u = cl((T - YANK) / (BACK - YANK));
      const e = eout(u);
      x = lerp(698, AX + 30, e);
      y = lerp(FY + 90, FY, e) - Math.sin(e * Math.PI) * 70;
      rot = 1.2 * (1 - e) - Math.sin(e * Math.PI) * 0.6;
    }
    const ground = T < HIT || T >= BACK;
    // The anchor: a steel piton driven into the stone, a ring on it.
    const pinA = 1 - sm((T - 3600) / 300);
    if (T >= 420 && pinA > 0) {
      g.save();
      g.globalAlpha = pinA;
      const d = T < 560 ? 1 - (T - 420) / 140 : 0;
      g.fillStyle = '#b9c0c8';
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(AX - 2, FY - 8 - d * 8);
      g.lineTo(AX + 2, FY - 8 - d * 8);
      g.lineTo(AX + 1, FY + 4);
      g.lineTo(AX - 1, FY + 4);
      g.closePath();
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(AX, FY - 11 - d * 8, 3.4, 0, TAU);
      g.stroke();
      g.restore();
      burst(g, T, 560, { n: 4, x: AX, y: FY - 2, seed: 200, sp: [40, 120], ang: -Math.PI / 2, spread: 2, g: 800, life: [0.2, 0.4], size: [1, 1.5], kind: 'spark', color: ['#fff', '#ffe4a8'] });
    }
    // The thread from the anchor's ring to her belt: slack, then taut, then reeled in.
    if (T >= 560 && T < 3300) {
      const bx = x;
      const by = y - 20;
      const taut = T >= YANK - 80 && T < BACK;
      const slack = taut ? 0 : Math.min(40, Math.abs(bx - AX) * 0.25);
      g.strokeStyle = taut ? 'rgba(220,240,255,.95)' : 'rgba(220,240,255,.6)';
      g.lineWidth = taut ? 1.5 : 1;
      g.beginPath();
      g.moveTo(AX, FY - 11);
      g.quadraticCurveTo((AX + bx) / 2, Math.max(FY - 11, by) + slack, bx, by);
      g.stroke();
      if (taut && T < YANK + 120) flash(g, T, YANK, bx, by, 20, '200,230,255', 120);
    }
    hero(g, T, { h: H.SHIFTER, c: RED, x: 870, y: 330, floor: 330, f: -1, flash: T >= 1500 && T < 1580 ? 1 : 0 });
    if (T >= 1500 && T < HIT) round(g, lerp(846, 630, (T - 1500) / 200), 330 - 25 + ((T - 1500) / 200) * 80, -1, 24, 2.4);
    flash(g, T, HIT, 624, FY - 26, 22, '255,120,90', 120);
    // Knocked off: curled and spinning as she falls; yanked: stretched back toward the line; then the landing crouch.
    const tcs = T >= HIT && T < YANK ? 'tumble' : T >= BACK && T < BACK + 260 ? 'land' : undefined;
    const tci = tcs === 'land' ? 8 + Math.min(3, Math.floor((T - BACK) / 65)) : 0;
    hero(g, T, { h: H.TETHER, x, y, f: 1, vx, ground, rot, piv: [x, y - 18], cast: [H.TETHER, 300], cs: tcs, ci: tci, hitAgo: since(T, HIT, 200), floor: x > EDGE ? 600 : FY });
    burst(g, T, BACK, { n: 6, x: AX + 30, y: FY - 2, seed: 210, sp: [20, 70], ang: -Math.PI / 2, spread: 2.6, life: [0.4, 0.8], size: [6, 10], grow: 1.2, kind: 'dust', color: DUSTC, drag: 2 });
  },
});

// 16. Shade: darkness (g10's pick). Every enemy's screen goes black for 2.5 s; only eyes show. Seen from the enemy's screen.
function eyes(g, x, y, T, a, f = 1) {
  if (a <= 0) return;
  const blink = (T % 2600) > 2480 ? 0.15 : 1;
  g.save();
  g.globalAlpha = a;
  for (const dx of [-4, 4]) {
    const ex = x + dx * f;
    const gr = g.createRadialGradient(ex, y, 0, ex, y, 10);
    gr.addColorStop(0, 'rgba(210,235,255,.55)');
    gr.addColorStop(1, 'rgba(210,235,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(ex, y, 10, 0, TAU);
    g.fill();
    g.fillStyle = '#eaf4ff';
    g.beginPath();
    g.ellipse(ex, y, 2.6, 1.7 * blink, f * 0.15, 0, TAU);
    g.fill();
  }
  g.restore();
}
clip({
  hero: H.SHADE, who: 'Shade', name: 'Darkness', dur: 4800,
  cam: [190, 830],
  line: 'Every enemy\'s screen goes dark for 2.5 s. They see only eyes, shots and a little light round themselves. This is their view.',
  cues: [[600, 's2dark'], [1400, 'heartbeat'], [2000, 'shot'], [2200, 'whisper'], [2700, 'heartbeat'], [3500, 's2light']],
  draw(g, T) {
    const DARK = 700, LIGHT = 3450;
    // Shade walks round behind the one in the dark.
    const sx = (t) => key([[0, 260], [DARK + 300, 260], [3200, 760, 'lin'], [4800, 760]], t);
    const sf = T < 3300 ? 1 : -1;
    // As his hand presses down the dark spills from the palm, rolling out low and wide before it takes the room.
    burst(g, T, 430, { n: 14, x: 280, y: FY - 18, seed: 261, sp: [30, 120], ang: 0.2, spread: 1.7, g: 20, life: [0.7, 1.2], size: [8, 14], grow: 2.6, kind: 'dust', color: '70,82,104', drag: 1.5, delay: 0.35, alpha: 0.5 });
    burst(g, T, 440, { n: 18, x: 280, y: FY - 18, seed: 260, sp: [30, 110], ang: 0.25, spread: 1.6, g: 30, life: [0.6, 1.1], size: [7, 12], grow: 2.4, kind: 'dust', color: '4,4,8', drag: 1.6, delay: 0.35, alpha: 1 });
    // He doesn't walk through the blinded enemy: a quiet hop over him on the way past.
    const hu = (sx(T) - 488) / 144, over = hu > 0 && hu < 1 ? Math.sin(hu * Math.PI) : 0;
    hero(g, T, { h: H.SHADE, x: sx(T), y: FY - 60 * over, ground: over === 0, vy: over ? (hu < 0.5 ? -6 : 6) : 0, f: sf, vx: vel(sx, T), cast: ['s2snuff', 100] });
    // The victim turns round and round, shooting blind.
    const vf = T < 1800 ? -1 : T < 2600 ? 1 : -1;
    hero(g, T, { h: H.SNIPER, c: RED, x: 560, f: vf, flash: T >= 2000 && T < 2080 ? 1 : 0 });
    if (T >= 2000 && T < 2600) round(g, 586 + (T - 2000) * 1.2, FY - 25, 1, 28, 2.4);
    const a = sm((T - DARK) / 260) * (1 - sm((T - LIGHT) / 300));
    if (a > 0) {
      // Black with a little light round the one in the dark (Fx.darkness is the game's own), then the eyes and the shot on top.
      PC.Fx.darkness(g, a, 560, FY - 24);
      g.globalAlpha = 1;
      eyes(g, sx(T) + sf * 3, FY - 38, T, a, sf);
      if (T >= 2000 && T < 2600) round(g, 586 + (T - 2000) * 1.2, FY - 25, 1, 28, 2.4);
      if (T >= 2000 && T < 2080) flash(g, T, 2000, 590, FY - 25, 14);
    }
  },
});

// 17. Seedea: Siren Song. A short wordless song at the nearest enemy: they walk toward her for 1.2 s; a dash breaks it.
clip({
  hero: H.SEEDEA, who: 'Seedea', name: 'Siren Song', dur: 4000,
  cam: [180, 760],
  line: 'A short song at the nearest enemy: they walk toward her for 1.2 s. They can still shoot, and a dash breaks it.',
  cues: [[500, 's2siren'], [2060, 'dash'], [2060, 's2sirenbreak']],
  draw(g, T) {
    const SING = 500, PULL = 820, BREAK = 2060;
    // The song: three soft strands winding out from her toward them, crossing and parting like light on water, with pale rings
    // riding out along them. While they're held, the strands reach right to their head.
    if (T >= SING && T < BREAK + 220) {
      const ex0 = key([[0, 680], [PULL, 680], [BREAK, 560, 'lin']], T);
      const reach = eout((T - SING) / 380);
      const fade = T > BREAK ? 1 - (T - BREAK) / 220 : sm((T - SING) / 200);
      const X0 = 266, Y0 = FY - 40, X1 = ex0 - 4, Y1 = FY - 50;
      g.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const N = 36;
        for (let pass = 0; pass < 2; pass++) {
          g.strokeStyle = pass ? `rgba(200,248,236,${0.55 * fade})` : `rgba(110,220,200,${0.14 * fade})`;
          g.lineWidth = pass ? 1.4 : 5;
          g.beginPath();
          for (let i = 0; i <= N; i++) {
            const t = (i / N) * reach;
            const x = lerp(X0, X1, t);
            const amp = 3 + 9 * Math.sin(t * Math.PI);
            const y = lerp(Y0, Y1, t) - Math.sin(t * Math.PI) * 10 + Math.sin(t * 5.5 - T / 200 + k * 2.1) * amp * (0.7 + 0.3 * Math.sin(T / 300 + k));
            i ? g.lineTo(x, y) : g.moveTo(x, y);
          }
          g.stroke();
        }
      }
      for (let k = 0; k < 7; k++) {
        const t0 = SING + k * 220;
        const u = (T - t0) / 900;
        if (u < 0 || u > 1 || t0 > BREAK) continue;
        const x = lerp(X0 + 6, X1, u);
        const y = lerp(Y0, Y1, u) - Math.sin(u * Math.PI) * 10;
        const r = 8 + u * 16;
        const al = Math.sin(u * Math.PI) * 0.7 * fade;
        g.strokeStyle = `rgba(110,220,200,${al * 0.35})`;
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(x, y, r * 0.4, r, 0, -1.1, 1.1);
        g.stroke();
        g.strokeStyle = `rgba(225,255,248,${al})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(x, y, r * 0.4, r, 0, -1.1, 1.1);
        g.stroke();
      }
    }
    // The enemy, drawn in step by step, leaning back against it, then dashing free.
    const ex = (t) => key([[0, 680], [PULL, 680], [BREAK, 560, 'lin'], [BREAK + 220, 680, 'out'], [4000, 680]], t);
    const pulled = T > PULL && T < BREAK;
    const x = ex(T);
    hero(g, T, { h: H.HANDLER, c: RED, x, f: T > BREAK && T < BREAK + 220 ? 1 : -1, vx: pulled ? -2.5 : T > BREAK && T < BREAK + 220 ? 12 : 0, dash: T > BREAK && T < BREAK + 220 ? true : undefined, piv: [x, FY], flash: pulled && T % 500 < 60 ? 1 : 0 });
    if (pulled) {
      // A thin shimmer at their head where the song holds them.
      const a = cl((T - PULL) / 150);
      g.fillStyle = `rgba(170,240,225,${0.5 * a})`;
      for (let k = 0; k < 4; k++) {
        const an = T / 300 + k * 1.6;
        g.beginPath();
        g.arc(x + Math.cos(an) * 12, FY - 62 + Math.sin(an) * 3, 1.4, 0, TAU);
        g.fill();
      }
    }
    if (T > BREAK && T < BREAK + 260) for (let k = 0; k < 3; k++) wake(g, x - 8, FY - 14 - k * 11, 1, 46 * (1 - (T - BREAK) / 260), 3, 0.28);
    burst(g, T, BREAK, { n: 10, x: 560, y: FY - 36, seed: 220, sp: [60, 180], ang: Math.PI, spread: 2.4, life: [0.3, 0.6], size: [2, 3.4], kind: 'shard', color: '#fff', drag: 2 });
    hero(g, T, { h: H.SEEDEA, x: 250, f: 1, cast: ['s2sing', SING - 80] });
  },
});

// 18. Cassio: Engine Roar. Revs the bike: a blast of noise and exhaust ahead shoves them a little, cuts their running skill, no skills 2 s.
clip({
  hero: H.CASSIO, who: 'Cassio', name: 'Engine Roar', dur: 4200,
  cam: [150, 800],
  line: 'Revs the engine: a blast of noise and exhaust ahead. Enemies in front get a light shove, any skill they have running ends, and they can\'t use skills for 2 s.',
  cues: [[400, 's2rev'], [1300, 's2roarblast'], [1360, 'smokebomb']],
  draw(g, T) {
    const REV = 400, BLAST = 1300;
    // Euan's copies are out (his own skill); the blast puts them out and shoves him.
    const ex = (t) => key([[0, 660], [BLAST + 120, 660], [BLAST + 500, 700, 'out']], t);
    const x = ex(T);
    if (T < BLAST + 140) {
      for (const [dx, al] of [[-70, 0.55], [70, 0.55]]) hero(g, T, { h: H.ILLUSIONIST, c: RED, x: x + dx, f: -1, alpha: al, id: 900 + dx });
    }
    smokeCloud(g, T, BLAST + 140, x - 70, 230);
    smokeCloud(g, T, BLAST + 140, x + 70, 232);
    hero(g, T, { h: H.ILLUSIONIST, c: RED, x, f: -1, y: FY - hop(T, BLAST + 120, 300, 10), piv: [x, FY], skin: T < BLAST + 140, hitAgo: since(T, BLAST + 120) });
    if (T > BLAST + 120 && T < BLAST + 2200) mark(g, x, FY - 76, 'noskill', cl((T - BLAST - 120) / 150) * (1 - sm((T - BLAST - 2000) / 200)));
    // The blast: a wall of pressure, heat shimmer and dust rolling along the floor ahead of the bike.
    if (T > BLAST && T < BLAST + 700) {
      const u = (T - BLAST) / 700;
      const fx = lerp(320, 760, eout(u));
      for (let k = 0; k < 3; k++) {
        g.strokeStyle = `rgba(255,236,200,${(1 - u) * (0.35 - k * 0.09)})`;
        g.lineWidth = 3 - k;
        g.beginPath();
        g.ellipse(fx - k * 22, FY - 30, 12 + k * 4, 38 - k * 6, 0, -1.3, 1.3);
        g.stroke();
      }
    }
    for (let k = 0; k < 6; k++) burst(g, T, BLAST + k * 50, { n: 3, x: 330 + k * 60, y: FY - 3, seed: 240 + k, sp: [60, 160], ang: -0.25, spread: 0.6, life: [0.5, 0.9], size: [7, 13], grow: 1.5, kind: 'dust', color: DUSTC, drag: 2.4 });
    // Exhaust: thick grey from the pipe behind, more as he opens it up.
    for (let k = 0; k < 14; k++) {
      const t0 = REV + k * 90;
      burst(g, T, t0, { n: 2, x: 200, y: FY - 12, seed: 250 + k, sp: [40, 110], ang: Math.PI + 0.35, spread: 0.6, g: -60, life: [0.7, 1.2], size: [6, 10], grow: 1.8, kind: 'dust', color: '120,118,122', drag: 1.6, alpha: k > 8 ? 1 : 0.7 });
    }
    // He sits the bike, rocking with the revs.
    const rock = T > REV && T < BLAST + 300 ? Math.sin(T / 45) * 0.6 : 0;
    hero(g, T, { h: H.CASSIO, x: 270, f: 1, skin: true, y: FY + rock, vx: 0 });
  },
});

// 19. Dextar: Parry. The rapier out for half a second: the round that hits him goes back the way it came.
function rapier(g, x, y, ang, gleam) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(38, 0);
  g.stroke();
  g.strokeStyle = '#dfe6ee';
  g.lineWidth = 1.4;
  g.stroke();
  if (gleam >= 0) {
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(gleam * 34, 0);
    g.lineTo(gleam * 34 + 6, 0);
    g.stroke();
  }
  // Cup hilt.
  g.fillStyle = '#c9a54a';
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.arc(2, 0, 4.4, -Math.PI / 2, Math.PI / 2);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
clip({
  hero: H.DEXTAR, who: 'Dextar', name: 'Parry', dur: 3600,
  cam: [220, 790],
  line: 'Draws the rapier for 0.5 s: a bullet, hook, net or knife that hits him goes back at its sender; anyone touching him is stunned 0.5 s.',
  cues: [[700, 'shot'], [820, 'knife'], [1060, 's2parry'], [1420, 'hit']],
  draw(g, T) {
    const SHOT = 700, UP = 820, PARRY = 1060, BACK = 1420;
    const ex = (t) => key([[0, 700], [BACK, 700], [BACK + 300, 730, 'out']], t);
    hero(g, T, { h: H.TRAPPER, c: RED, x: ex(T), f: -1, flash: T >= SHOT && T < SHOT + 80 ? 1 : 0, y: FY - hop(T, BACK, 240, 10) });
    if (T >= SHOT && T < PARRY) round(g, lerp(676, 324, (T - SHOT) / (PARRY - SHOT)), FY - 25, -1, 28, 2.6);
    if (T >= PARRY && T < BACK) round(g, lerp(330, 684, (T - PARRY) / (BACK - PARRY)), FY - 25, 1, 34, 3.2, '255,236,160');
    const guard = T >= UP && T < UP + 500;
    hero(g, T, { h: H.DEXTAR, x: 300, f: 1, noGun: guard || (T >= UP - 60 && T < UP + 560), cast: ['s2guard', UP - 80] });
    if (T >= UP - 60 && T < UP + 560) {
      // Up and across in front of him, a quick flick at the moment it lands.
      const k = sm((T - UP + 60) / 90) * (1 - sm((T - UP - 470) / 90));
      const flick = T > PARRY - 30 && T < PARRY + 110 ? Math.sin(((T - PARRY + 30) / 140) * Math.PI) * 0.6 : 0;
      const ang = lerp(0.9, -1.0, k) - flick;
      rapier(g, lerp(310, 317, k), lerp(FY - 26, FY - 24, k), ang, T > PARRY && T < PARRY + 220 ? (T - PARRY) / 220 : -1);
    }
    flash(g, T, PARRY, 330, FY - 26, 34, '255,240,180', 170);
    burst(g, T, PARRY, { n: 14, x: 330, y: FY - 26, seed: 260, sp: [160, 420], ang: 0, spread: 2.4, g: 900, life: [0.15, 0.35], size: [1, 1.8], kind: 'spark', color: ['#fff', '#ffe9a8', '#ffd060'] });
    flash(g, T, BACK, 686, FY - 26, 20, '255,120,90', 110);
  },
});

// 20. Vi: Mind Flip. Fingers to her temple; the nearest enemy's left and right swap for 1.5 s.
clip({
  hero: H.VI, who: 'Vi', name: 'Mind Flip', dur: 4000,
  cam: [200, 880],
  line: 'The nearest enemy\'s left and right swap for 1.5 s. A small violet swirl over their head shows it.',
  cues: [[600, 's2mindflip']],
  draw(g, T) {
    const CAST = 600, ON = 820, OFF = 2320;
    // They run at her; flipped, they run away instead, stop, try again, go the wrong way, and come back once it wears off.
    const ex = (t) => key([[0, 860], [ON, 640, 'lin'], [ON + 500, 740, 'lin'], [ON + 700, 740], [ON + 1100, 800, 'lin'], [OFF, 800], [4000, 560, 'lin']], t);
    const v = vel(ex, T);
    const x = ex(T);
    const f = T < ON ? -1 : T < OFF ? (v > 0.5 ? 1 : v < -0.5 ? -1 : (Math.floor(T / 260) % 2 ? 1 : -1)) : -1;
    hero(g, T, { h: H.ANGLER, c: RED, x, f, vx: v });
    if (T > ON - 100 && T < OFF + 250) {
      const a = cl((T - ON + 100) / 160) * (1 - sm((T - OFF) / 250));
      // A violet swirl, a thin ring of light round it.
      g.save();
      g.globalAlpha = a;
      const hg = g.createRadialGradient(x, FY - 72, 6, x, FY - 72, 20);
      hg.addColorStop(0, 'rgba(190,140,255,.45)');
      hg.addColorStop(1, 'rgba(190,140,255,0)');
      g.fillStyle = hg;
      g.beginPath();
      g.arc(x, FY - 72, 20, 0, TAU);
      g.fill();
      g.restore();
      mark(g, x, FY - 72, 'flip', a, T);
    }
    // Her thought sent at them: a soft violet wave that bends up and over, rings of it riding out along it and opening as they go.
    if (T > CAST - 40 && T < ON + 160) {
      const u = cl((T - CAST + 40) / (ON - CAST + 40));
      const fade = 1 - sm((T - ON) / 160);
      const P0 = [276, FY - 44], P2 = [x - 6, FY - 64], P1 = [(P0[0] + P2[0]) / 2, FY - 108];
      const at = (t) => [lerp(lerp(P0[0], P1[0], t), lerp(P1[0], P2[0], t), t), lerp(lerp(P0[1], P1[1], t), lerp(P1[1], P2[1], t), t)];
      const head = eout(u);
      // The wave itself: a wobbling ribbon, thickest at its head, thinning back to her.
      const N = 40;
      for (let i = 1; i <= N; i++) {
        const t1 = (i / N) * head, t0 = ((i - 1) / N) * head;
        const [x1, y1] = at(t1), [x0, y0] = at(t0);
        const w = 1 + 3.6 * (i / N);
        const wob = Math.sin(t1 * 26 - T / 40) * 2.6 * (i / N);
        g.lineCap = 'round';
        g.strokeStyle = `rgba(170,110,255,${0.18 * (i / N) * fade})`;
        g.lineWidth = w * 3;
        g.beginPath();
        g.moveTo(x0, y0 + wob * 0.8);
        g.lineTo(x1, y1 + wob);
        g.stroke();
        g.strokeStyle = `rgba(214,180,255,${0.85 * (0.3 + 0.7 * (i / N)) * fade})`;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x0, y0 + wob * 0.8);
        g.lineTo(x1, y1 + wob);
        g.stroke();
      }
      // Rings riding out along it: crescents that open as they travel.
      for (let k = 0; k < 4; k++) {
        const t = head - k * 0.12;
        if (t <= 0.02) continue;
        const [rx, ry] = at(t);
        const [qx, qy] = at(Math.max(0, t - 0.02));
        const an = Math.atan2(ry - qy, rx - qx);
        const R = 6 + 10 * t;
        g.strokeStyle = `rgba(232,212,255,${0.85 * (1 - k * 0.2) * fade})`;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(rx, ry, R, an - 1, an + 1);
        g.stroke();
      }
      const [hx, hy] = at(head);
      const gl = g.createRadialGradient(hx, hy, 0, hx, hy, 14);
      gl.addColorStop(0, `rgba(240,225,255,${0.8 * fade})`);
      gl.addColorStop(1, 'rgba(190,140,255,0)');
      g.fillStyle = gl;
      g.beginPath();
      g.arc(hx, hy, 14, 0, TAU);
      g.fill();
    }
    hero(g, T, { h: H.VI, x: 260, f: 1, cast: ['s2temple', CAST - 560] });
  },
});

// 21. Mae: Downpour. Her umbrella up; a small rain cloud sits over the enemy's floor for 3 s: anyone under it jumps half as high.
function cloud(g, x, y, k, T) {
  if (k <= 0) return;
  g.save();
  g.globalAlpha = k;
  const lobes = [[-58, 6, 22], [-34, -6, 26], [-6, -12, 30], [24, -6, 26], [50, 4, 22], [0, 8, 26], [-28, 10, 20], [30, 10, 20]];
  // Body, with a darker heavy underside and lit tops.
  for (const [pass, col] of [[0, '#2f3338'], [1, '#4a5058'], [2, '#6a7079']]) {
    g.fillStyle = col;
    g.beginPath();
    for (const [dx, dy, r] of lobes) {
      const rr = r * (0.55 + 0.45 * k) * (pass === 0 ? 1.06 : pass === 1 ? 0.95 : 0.6);
      const yy = y + dy + Math.sin(T / 600 + dx) * 1.5 - (pass === 2 ? r * 0.35 : 0);
      g.moveTo(x + dx + rr, yy);
      g.arc(x + dx, yy, rr, 0, TAU);
    }
    g.fill();
  }
  // The heavy wet underside: a soft dark belly, no hard edge.
  const ug = g.createRadialGradient(x, y + 16, 8, x, y + 16, 70);
  ug.addColorStop(0, 'rgba(20,22,26,.55)');
  ug.addColorStop(1, 'rgba(20,22,26,0)');
  g.fillStyle = ug;
  g.beginPath();
  g.ellipse(x, y + 16, 70, 12, 0, 0, TAU);
  g.fill();
  g.restore();
}
clip({
  hero: H.MAE, who: 'Mae', name: 'Parasol Throw', dur: 4400,
  cam: [190, 760, 0.12],
  line: 'Draws her folded umbrella off her back and throws it spinning. The first enemy it hits is knocked back a step and stunned 0.5 s; it comes back to her hand.',
  cues: [[420, 's2draw'], [700, 's2parasol'], [1080, 's2parasolhit'], [1900, 's2catch'], [2280, 's2resling']],
  draw(g, T) {
    const CAST = 400, REL = CAST + 0.56 * 620, HIT = 1080, CATCH = 1900, SLING = CATCH + 380;
    const MX = 260;
    const hand = [MX + 20, FY - 33];
    // The enemy: walking in, hit square, knocked back a step, a moment dazed, then the gun up again.
    const ex = (t) => key([[0, 720], [HIT, 610, 'lin'], [HIT + 200, 624, 'out']], t);
    const x = ex(T);
    const STUN = 500;
    let cs, ci;
    if (T >= HIT && T < HIT + 400) [cs, ci] = ['hit', Math.min(5, Math.floor((T - HIT) / 70))];
    else if (T >= HIT + 400 && T < HIT + 400 + STUN) [cs, ci] = ['stun', Math.floor(T / 90) % 8];
    hero(g, T, { h: H.AQUILLES, c: RED, x, f: -1, vx: T < HIT ? -5 : 0, cs, ci, hitAgo: since(T, HIT, 200), y: FY - hop(T, HIT, 200, 6), noGun: T >= HIT && T < HIT + 900 });
    if (T >= HIT + 300 && T < HIT + 400 + STUN) PC.Fx.drawStun(g, x, FY - 10, T);
    flash(g, T, HIT, x - 8, FY - 30, 18, '255,236,200', 120);
    burst(g, T, HIT, { n: 6, x: x - 8, y: FY - 30, seed: 800, sp: [80, 180], ang: Math.PI, spread: 2, g: 500, life: [0.18, 0.35], size: [1, 1.6], kind: 'spark', color: ['#fff', '#ffe9c0'] });
    // Mae: reaches over her shoulder for the grip, whips it forward; later the catch out in front and it back over her shoulder.
    const held = T >= REL && T < SLING;
    let cast;
    if (T < CATCH - 120) cast = ['s2parasol', CAST];
    else cast = ['s2catch', CATCH - 120];
    hero(g, T, { h: H.MAE, x: MX, f: 1, cast, bare: held, noGun: T >= CAST && T < SLING + 300 });
    // Its path: out level and spinning into their chest; off them up and back in a high loop, slowing, into her hand.
    const at = (t) => {
      if (t < HIT) {
        const u = (t - REL) / (HIT - REL);
        return [lerp(hand[0] + 4, ex(HIT) - 10, u), lerp(hand[1], FY - 30, u) - Math.sin(u * Math.PI) * 10, u];
      }
      const u = (t - HIT) / (CATCH - HIT);
      const e = sm(u);
      return [lerp(ex(HIT) - 14, hand[0] + 2, e), lerp(FY - 32, hand[1] + 2, u) - Math.sin(u * Math.PI) * 70, u];
    };
    const spinAt = (t) => (t < HIT ? (t - REL) / 1000 * 22 : ((HIT - REL) / 1000) * 22 - ((t - HIT) / 1000) * 14 * (1 - 0.4 * ((t - HIT) / (CATCH - HIT))));
    const brolly = (x0, y0, a, al) => {
      // The folded wagasa, turned about its middle (the game's own drawing has the grip at the origin, tip 55 up).
      g.save();
      g.globalAlpha = al;
      g.translate(x0, y0);
      g.rotate(a);
      g.scale(0.9, 0.9);
      g.translate(0, 26);
      // A faint warm edge of lamplight so the black paper reads on dark stone.
      g.shadowColor = 'rgba(255,236,210,.55)';
      g.shadowBlur = 5;
      PC.drawBrolly(g, BLUE, false);
      g.restore();
    };
    if (T >= REL && T < CATCH) {
      const [bx, by] = at(T);
      // A soft swirl of air round it, and two faint after-images for the spin.
      const ga = g.createRadialGradient(bx, by, 0, bx, by, 22);
      ga.addColorStop(0, 'rgba(240,235,225,.16)');
      ga.addColorStop(1, 'rgba(240,235,225,0)');
      g.fillStyle = ga;
      g.beginPath();
      g.arc(bx, by, 22, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(240,235,225,.3)';
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      for (const k of [0, Math.PI]) {
        const a0 = spinAt(T) + k + Math.PI / 2;
        g.beginPath();
        g.arc(bx, by, 24, a0 - 0.9, a0 - 0.1);
        g.stroke();
      }
      for (const [d, al] of [[28, 0.18], [14, 0.32]]) {
        const [px, py] = at(Math.max(REL, T - d));
        brolly(px, py, spinAt(Math.max(REL, T - d)), al);
      }
      brolly(bx, by, spinAt(T), 1);
    }
    // In her hand after the catch, tip forward, until it goes back over her shoulder.
    if (T >= CATCH && T < SLING - 140) {
      const k = cl((T - CATCH) / 120);
      brolly(hand[0] + 6 - 4 * k, hand[1] - 4 * k, lerp(1.4, 0.6, k), 1);
    }
  },
});

// The new moves for the casts, added to the game's own table (casts.js) once.
// ---------- Poses of our own, on the shared body (sniper.js STATES; a pose faces right, feet at 0) ----------
function addPoses() {
  const S = PC.STATES;
  if (!S || S.s2slide) return;
  const O = PC.O;
  const LEG = O.thigh + O.shin;
  const st = () => PC.stand();
  const mixP = (A, B, t) => {
    const P = st();
    for (const k of ['hx', 'hy', 'lean', 'tilt']) P[k] = lerp(A[k] || 0, B[k] || 0, t);
    P.feet = A.feet.map((f, i) => ({ x: lerp(f.x, B.feet[i].x, t), y: lerp(f.y, B.feet[i].y, t), ang: lerp(f.ang, B.feet[i].ang, t), st: t > 0.5 ? B.feet[i].st : f.st }));
    P.arms = A.arms.map((a, i) => [lerp(a[0], B.arms[i][0], t), lerp(a[1], B.arms[i][1], t)]);
    P.pist = A.pist.map((v, i) => lerp(v, B.pist[i], t));
    P.hands = (t < 0.5 ? A : B).hands || ['fist', 'fist'];
    P.face = (t < 0.5 ? A : B).face;
    P.free = true;
    return P;
  };
  // Sprinter's slide. k 0 dropping in, 1 flat out: down on his hip leaning well back, the lead leg straight out along the floor with
  // the toe up, the trailing knee up, the far hand trailing on the floor behind, the near arm up for balance. j: a small judder.
  const slide = (k, j = 0) => {
    const P = st();
    const e = sm(cl((k - 0.15) / 0.85));
    P.hx = lerp(0, -1.5, k);
    // Down on the hip: the seat just off the floor, the back well over but clear of the pack.
    P.hy = lerp(-O.hipH + 1.5, -3.6, e) + j * 0.35;
    P.lean = lerp(0.42, -0.95, e) + j * 0.03;
    // The head kept level and forward, eyes on the target, not thrown back with the body.
    P.tilt = lerp(0, 0.36, e);
    P.feet = [
      // The lead leg out along the floor, heel down and the toe up, the knee soft.
      { x: lerp(8, 15.6, e), y: lerp(0, 0, e), ang: lerp(0.1, -0.5, e), st: false },
      // The trailing leg folded under it, shin flat, the sole turned up behind.
      { x: lerp(-6, 3.4, e), y: lerp(-3, -0.2, e), ang: lerp(0.6, 1.45, e), st: false },
    ];
    // The far hand back and down, skimming the floor for balance; the near arm out ahead.
    P.arms = [[lerp(0.3, 2.1, k), 0.9], [lerp(-1.1, -0.62, e) + j * 0.05, lerp(0.86, 0.96, e)]];
    P.pist = [lerp(0.9, 1.95, e) + j * 0.06, lerp(0.9, 0.86, e), -0.5];
    P.hands = ['open', 'open'];
    P.free = true;
    P.face = 'grit';
    P.vx = 9;
    return P;
  };
  const crouch = S.crouch[1];
  Object.assign(S, {
    s2slide: [9, (i) => (i < 5 ? slide(sm(i / 4)) : slide(1, [1, -1, 0.5, -0.5][i - 5]))],
    // Up out of the slide: through a deep crouch, then the crouch's own rise.
    s2up: [10, (i) => (i < 4 ? mixP(slide(1), crouch(0), sm(i / 3)) : crouch((i - 4) / 5))],
    // Swept off their feet: the legs gone out behind, arms flung forward.
    s2trip: [6, (i) => {
      const P = st();
      const u = i / 5;
      P.hy = -O.hipH;
      P.feet = [{ x: lerp(-4, -10, u), y: P.hy + LEG * 0.75 + O.ankleH, ang: 0.9, st: false }, { x: lerp(-7, -13, u), y: P.hy + LEG * 0.65 + O.ankleH, ang: 1.1, st: false }];
      P.arms = [[2.4, 0.92], [lerp(2.0, 2.6, u), 0.92]];
      P.pist = [lerp(2.2, 2.7, u), 0.92, -0.9];
      P.hands = ['open', 'open'];
      P.face = 'hurt';
      P.free = true;
      P.air = true;
      P.lean = 0.25;
      return P;
    }],
    // Flat on their front (the page turns them over): arms out ahead, legs together.
    s2prone: [4, (i) => {
      const P = st();
      P.hy = -O.hipH + 1;
      P.feet = [{ x: 1.5, y: -0.5, ang: 0.9, st: false }, { x: -1.5, y: -1, ang: 1.1, st: false }];
      P.arms = [[2.85 + (i % 2) * 0.05, 0.96], [2.7, 0.96]];
      P.pist = [2.95 - (i % 2) * 0.04, 0.96, -1.4];
      P.hands = ['open', 'open'];
      P.face = 'ko';
      P.free = true;
      P.lean = 0;
      return P;
    }],
    // Wrapped: the arms bound to the sides, twisting against it. ph 0-1 round the struggle.
    s2bound: [8, (i) => {
      const ph = (i / 8) * TAU;
      const P = st();
      P.lean = 0.07 * Math.sin(ph);
      P.tilt = -0.1 * Math.sin(ph + 0.8);
      P.hy += 0.6 * Math.abs(Math.sin(ph));
      P.feet = [{ x: 4 + Math.sin(ph) * 1.2, y: 0, ang: 0, st: true }, { x: -3 + Math.sin(ph + 1.6) * 1.2, y: 0, ang: 0, st: true }];
      P.arms = [[0.06, 0.72], [-0.1 + 0.08 * Math.sin(ph), 0.72]];
      P.pist = [0.12 - 0.08 * Math.sin(ph), 0.72, 1.1];
      P.hands = ['fist', 'fist'];
      P.face = 'worried';
      P.free = true;
      return P;
    }],
  });
}
function addCasts() {
  const C = PC.CASTS;
  if (C.s2toss) return;
  const RN = PC.REST_NEAR;
  const RF = PC.REST_FAR;
  // Every move is the whole body: a wind-up that loads the far side (the off arm swung across, a dip on bent knees, a squash), the
  // release driven from the legs with the off arm thrown back against it (a stretch), a follow-through, and a settle.
  // Kalpe's scatter: a low sidearm sweep from behind the hip, the handful let go flat and wide.
  C.s2toss = { ms: 420, frames: 12, arm: 'far', keys: [[0, RN], [0.25, [-0.9, 0.86]], [0.5, [1.25, 0.98]], [0.7, [1.5, 0.95]], [1, RN]], far: [[0, RF], [0.25, [0.75, 0.85]], [0.5, [-0.95, 0.9]], [0.75, [-0.7, 0.88]], [1, RF]], lean: [[0, 0], [0.25, -0.08], [0.5, 0.28], [0.7, 0.2], [1, 0]], dip: [[0, 0], [0.25, 3], [0.5, 4.5], [0.75, 2], [1, 0]], sq: [[0, 0], [0.25, 0.05], [0.5, -0.06], [0.68, 0.02], [1, 0]], open: 0.45, face: 'focus' };
  // Aquilles' throw: the spear cocked back over the shoulder with the off hand sighting the target, then whipped overhand off a long step.
  C.s2over = { ms: 560, frames: 14, arm: 'far', keys: [[0, [-2.7, 0.95]], [0.3, [-2.95, 0.98]], [0.52, [1.9, 0.98]], [0.7, [1.3, 0.97]], [1, RN]], far: [[0, [1.3, 0.9]], [0.3, [1.5, 0.95]], [0.52, [-0.8, 0.9]], [0.75, [-0.6, 0.88]], [1, RF]], lean: [[0, -0.12], [0.3, -0.2], [0.52, 0.36], [0.7, 0.3], [1, 0]], tilt: [[0, 0], [0.3, -0.08], [0.52, 0.06], [1, 0]], dip: [[0, 1], [0.3, 2], [0.52, 5], [0.75, 3], [1, 0]], sq: [[0, 0], [0.3, 0.06], [0.5, -0.08], [0.62, 0.04], [1, 0]], face: 'grit' };
  // Euan's flick: the card lifted to the chin between two fingers, a half-turn away, then snapped out flat from the shoulder.
  C.s2flick = { ms: 400, frames: 12, arm: 'near', keys: [[0, RN], [0.25, [2.2, 0.55]], [0.5, [1.65, 0.98]], [0.75, [1.55, 0.95]], [1, RN]], far: [[0, RF], [0.25, [0.4, 0.7]], [0.5, [-0.6, 0.88]], [1, RF]], lean: [[0, 0], [0.25, -0.07], [0.5, 0.16], [1, 0]], tilt: [[0, 0], [0.25, -0.06], [0.5, 0.05], [1, 0]], sq: [[0, 0], [0.25, 0.03], [0.5, -0.04], [0.7, 0], [1, 0]], open: 0.5, face: 'focus' };
  // Seedea sings: a hand drawn in to the chest on the breath, the chin up, then the hand opening out toward them as she leans in.
  C.s2sing = { ms: 1500, frames: 16, arm: 'near', keys: [[0, RN], [0.12, [0.9, 0.48]], [0.45, [1.45, 0.92]], [0.85, [1.55, 0.95]], [1, RN]], far: [[0, RF], [0.15, [-0.5, 0.7]], [0.5, [-0.8, 0.86]], [0.85, [-0.75, 0.86]], [1, RF]], lean: [[0, 0], [0.12, -0.1], [0.5, 0.1], [0.85, 0.12], [1, 0]], tilt: [[0, 0], [0.12, -0.18], [0.5, -0.1], [1, 0]], sq: [[0, 0], [0.12, 0.03], [0.3, -0.03], [1, 0]], open: 0.1, farOpen: [0.1, 0.95], face: 'focus' };
  // Mae: the umbrella swung up overhead, a little give in the knees as it opens, then held with the off arm loose.
  C.s2brolly = { ms: 3900, frames: 16, arm: 'near', keys: [[0, RN], [0.05, [2.9, 0.92]], [0.95, [2.9, 0.92]], [1, RN]], far: [[0, RF], [0.06, [-0.35, 0.85]], [0.95, [-0.3, 0.86]], [1, RF]], lean: [[0, 0], [0.05, -0.06], [0.1, -0.02], [1, 0]], dip: [[0, 0], [0.04, 0], [0.07, 2.2], [0.12, 0.3], [1, 0]], sq: [[0, 0], [0.07, 0.05], [0.12, -0.02], [0.16, 0], [1, 0]], face: 'calm' };
  // Santa's spool: wound back low behind him, the off hand out at the target, then slung three-quarter from a step, the body following it.
  C.s2spool = { ms: 520, frames: 14, arm: 'far', keys: [[0, RN], [0.25, [-1.6, 0.95]], [0.32, [-1.75, 0.97]], [0.55, [1.7, 0.98]], [0.72, [1.4, 0.95]], [1, RN]], far: [[0, RF], [0.25, [1.2, 0.85]], [0.55, [-0.9, 0.9]], [0.8, [-0.6, 0.88]], [1, RF]], lean: [[0, 0], [0.3, -0.14], [0.55, 0.3], [0.75, 0.2], [1, 0]], dip: [[0, 0], [0.3, 2], [0.55, 4], [0.8, 2], [1, 0]], sq: [[0, 0], [0.3, 0.05], [0.55, -0.07], [0.7, 0.03], [1, 0]], open: 0.55, face: 'effort' };
  // Rime's Black Ice: the hand lifted, then down onto one knee with the palm slapped flat to the floor, held while the frost runs out.
  C.s2frost = { ms: 800, frames: 14, arm: 'near', keys: [[0, RN], [0.18, [2.4, 0.8]], [0.38, [0.22, 1]], [0.75, [0.25, 1]], [1, RN]], far: [[0, RF], [0.18, [0.5, 0.8]], [0.38, [-1.0, 0.9]], [0.75, [-0.9, 0.9]], [1, RF]], lean: [[0, 0], [0.18, -0.08], [0.38, 0.5], [0.75, 0.44], [1, 0]], dip: [[0, 0], [0.18, -1], [0.38, 10], [0.75, 9], [1, 0]], sq: [[0, 0], [0.18, -0.05], [0.38, 0.09], [0.5, 0.03], [0.85, 0], [1, 0]], open: 0.15, face: 'grit' };
  // Shade's Darkness: an open hand held out level at them, then pressed slowly down as he bows into the dark.
  C.s2guard = { ms: 700, frames: 12, arm: 'near', keys: [[0, RN], [0.14, [1.75, 0.95]], [0.4, [1.8, 0.96]], [0.5, [1.95, 0.98]], [0.86, [1.75, 0.95]], [1, RN]], far: [[0, RF], [0.14, [-0.8, 0.85]], [0.86, [-0.85, 0.85]], [1, RF]], lean: [[0, 0], [0.14, 0.2], [0.4, 0.2], [0.5, 0.28], [0.86, 0.18], [1, 0]], dip: [[0, 0], [0.14, 4], [0.5, 5], [0.86, 4], [1, 0]], sq: [[0, 0], [0.14, 0.03], [0.5, 0.05], [1, 0]], open: 0.1, face: 'grit' };
  C.s2fish = { ms: 620, frames: 14, arm: 'near', keys: [[0, RN], [0.18, [0.3, 0.8]], [0.36, [-1.3, 0.96]], [0.45, [-1.45, 0.97]], [0.62, [1.45, 0.98]], [0.78, [1.25, 0.95]], [1, RN]], far: [[0, RF], [0.36, [1.0, 0.85]], [0.62, [-0.8, 0.88]], [0.85, [-0.6, 0.86]], [1, RF]], lean: [[0, 0], [0.18, 0.12], [0.4, -0.16], [0.62, 0.3], [0.8, 0.2], [1, 0]], dip: [[0, 0], [0.18, 3], [0.4, 2.5], [0.62, 4.5], [0.85, 2], [1, 0]], sq: [[0, 0], [0.4, 0.05], [0.62, -0.07], [0.75, 0.03], [1, 0]], open: 0.4, face: 'effort' };
  C.s2parasol = { ms: 620, frames: 14, arm: 'far', keys: [[0, RF], [0.3, [2.75, 0.9]], [0.42, [2.85, 0.92]], [0.56, [1.6, 0.98]], [0.72, [1.45, 0.96]], [1, RF]], far: [[0, RN], [0.3, [-0.6, 0.85]], [0.56, [-0.9, 0.88]], [0.8, [-0.5, 0.86]], [1, RN]], lean: [[0, 0], [0.3, -0.14], [0.42, -0.16], [0.56, 0.3], [0.75, 0.18], [1, 0]], dip: [[0, 0], [0.3, 1], [0.56, 4], [0.8, 2], [1, 0]], sq: [[0, 0], [0.3, 0.04], [0.56, -0.07], [0.7, 0.03], [1, 0]], open: 0.35, face: 'focus' };
  C.s2catch = { ms: 760, frames: 14, arm: 'far', keys: [[0, RF], [0.16, [1.55, 0.98]], [0.5, [1.5, 0.96]], [0.66, [2.8, 0.9]], [0.8, [2.75, 0.9]], [1, RF]], far: [[0, RN], [0.16, [-0.5, 0.85]], [0.8, [-0.4, 0.85]], [1, RN]], lean: [[0, 0], [0.16, 0.08], [0.26, -0.1], [0.5, -0.02], [0.7, -0.06], [1, 0]], dip: [[0, 0], [0.16, 0.5], [0.26, 3], [0.4, 1], [0.7, 0.5], [1, 0]], sq: [[0, 0], [0.26, 0.05], [0.4, 0], [1, 0]], face: 'calm' };
  C.s2snuff = { ms: 900, frames: 14, arm: 'near', keys: [[0, RN], [0.25, [1.5, 0.98]], [0.5, [1.55, 0.98]], [0.75, [0.5, 0.92]], [1, RN]], far: [[0, RF], [0.25, [-0.5, 0.8]], [0.75, [-0.7, 0.85]], [1, RF]], lean: [[0, 0], [0.25, -0.08], [0.5, -0.06], [0.75, 0.16], [1, 0]], dip: [[0, 0], [0.25, -0.6], [0.5, -0.6], [0.75, 3], [1, 0]], sq: [[0, 0], [0.25, -0.04], [0.5, -0.03], [0.75, 0.05], [1, 0]], open: 0.12, face: 'calm' };
  // Vi's Mind Flip: two fingers to the temple, the head tipped as she reaches in, then the hand thrust out at them.
  C.s2temple = { ms: 700, frames: 14, arm: 'near', keys: [[0, RN], [0.2, [2.5, 0.66]], [0.6, [2.5, 0.66]], [0.8, [1.65, 0.98]], [1, RN]], far: [[0, RF], [0.2, [-0.4, 0.8]], [0.8, [-0.9, 0.9]], [1, RF]], lean: [[0, 0], [0.2, -0.06], [0.6, -0.04], [0.8, 0.2], [1, 0]], tilt: [[0, 0], [0.2, 0.1], [0.6, 0.12], [0.8, -0.04], [1, 0]], sq: [[0, 0], [0.6, 0.03], [0.8, -0.05], [1, 0]], open: 0.65, face: 'focus' };
}

// ---------- Drawing a frame ----------
let unitNow = 0;
let MAXZ = 1;
// own: a page of its own (the preview), which may set the fx view and the sprite scale. In the game (`own` false) neither is touched:
// the game's view and scale stay the game's.
let ready = false;
let own = false;
export function init(alone = false) {
  own = alone;
  if (ready) return;
  ready = true;
  if (own) PC.Fx.setFxView({ l: 0, t: 0, w: 960, h: 540 });
  for (const k of ['addKenStates', 'addEmmanStates', 'addMossStates', 'addRodsStates', 'addWilliamStates', 'addMaeStates', 'addShadeStates', 'addSeedeaStates', 'addKalpeStates']) PC[k]?.();
  addCasts();
  addPoses();
  MAXZ = Math.max(...CLIPS.map((c) => cam(c).Z));
}
// Each clip's camera: the world from x0 to x1 fills the frame, with the floor a set share up from the bottom.
function cam(c) {
  const [x0, x1, below = 0.2] = c.cam || [150, 810];
  const Z = 960 / (x1 - x0);
  const Hv = 540 / Z;
  return { Z, x0, y0: FY + below * Hv - Hv };
}
const VIG = new WeakMap();
// ox, oy: where the frame's top left sits on the canvas (the pick screen centres it in a taller box).
export function frame(g, unit, ci, T, S, ox = 0, oy = 0) {
  const c = CLIPS[ci];
  const v0 = cam(c);
  const u = unit * v0.Z;
  // One sprite scale for every clip, the sharpest any clip needs: a new clip with a closer camera used to throw away every baked
  // sprite and the hall and bake them again, a freeze of up to 1.4 s each time a clip started.
  const top = unit * MAXZ;
  if (own && unitNow !== top) {
    unitNow = top;
    PC.setSpriteScale(top);
  }
  g.setTransform(u, 0, 0, u, ox - v0.x0 * u, oy - v0.y0 * u);
  stage(g, top);
  c.draw(g, T, S);
  if (own) PC.Fx.drawEffects?.(g, T);
  g.setTransform(unit, 0, 0, unit, ox, oy);
  // A soft vignette so the stage reads like the game's view.
  if (!VIG.has(g)) {
    const v = g.createRadialGradient(480, 260, 260, 480, 270, 640);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.35)');
    VIG.set(g, v);
  }
  g.fillStyle = VIG.get(g);
  g.fillRect(0, 0, 960, 540);
}

export { CLIPS, FY, hall, block, crate, spool, ribbonStrip, wrapTurns, bow, inkSlick, inkPool, spear, card, smokeCloud, fish, spike, iceStrip, eyes, rapier, cloud, caltrop, contact };
