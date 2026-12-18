// The second skills in a fight (Dec 16): what each hero's own L skill looks and sounds like in PvP and Practice. The rules are sim.js
// (castSecond, moveSeconds); the pieces (crate, spool, spear, fish, spikes, ice, rapier, ...) are the preview clips' own drawings from
// skillclips.js, so a fight shows what Adrian signed off ("keep those preview too"). Anything those pieces paint with a gradient is
// baked once into a sprite and stamped (no gradient per frame, CLAUDE.md).
import { sprite, stamp, drawBrolly } from './heroes.js';
import { play } from './audio.js';
import { addShake, darkness, fxBurst as burst, fxRing as ring, fxEffect as effect, positionOf } from './fx.js';
import * as Clip from './skillclips.js';
import {
  PH, SNIPER, NINJA, SANTA, AQUILLES, ILLUSIONIST, ANGLER, BOURBON, RIME, TETHER, MAE,
  CRATE2_STEPS, WRAP_STEPS, INK2_STEPS, SLIDE2_STEPS, SPIKE_RISE, PARRY_STEPS,
} from './sim.js';

const STEP_MS = 1000 / 30;
const FY = Clip.FY;
const TAU = Math.PI * 2;
const INK = '#0b0a09';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (t) => {
  t = cl(t);
  return t * t * (3 - 2 * t);
};
const hash = (a, b = 0) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const lerp = (a, b, t) => a + (b - a) * t;

// Ready the clips' poses, casts and sounds once (skillclips.js), without taking over the game's view or sprite scale.
let ready = false;
function init() {
  if (ready) return;
  ready = true;
  Clip.init(false);
  Clip.addSounds();
}
export function warm() {
  init();
}

// ---------- Sounds and one-off effects ----------
export const FX = new Set(['s2rico', 's2ricochet', 's2caltrops', 's2spikes', 's2ice', 's2slide', 's2crate', 's2ink', 's2throw', 's2wrap', 's2spearhit', 's2swap', 's2slip', 's2trip', 's2prick', 's2spikehit', 's2anchor', 's2yank', 's2dark', 's2darkout', 's2darkback', 's2siren', 's2roar', 's2muted', 's2parry', 's2deflect', 's2parried', 's2flip', 's2parasol', 's2parasolhit', 's2catch', 's2cratehit', 's2cratebreak']);
const THROW_SOUND = { [SANTA]: 's2spool', [AQUILLES]: 's2spear', [ILLUSIONIST]: 's2card', [ANGLER]: 's2fishthrow' };
const SOUND = {
  s2rico: 's2heavyshot', s2ricochet: 's2ricochet', s2caltrops: 's2caltrops', s2ice: 's2freeze', s2slide: 's2slide', s2crate: 's2crateset',
  s2ink: 's2melt', s2wrap: 's2wrap', s2spearhit: 's2spearhit', s2swap: 's2swap', s2slip: 's2fishslap', s2trip: 's2trip', s2anchor: 's2anchor',
  s2yank: 's2yank', s2dark: 's2dark', s2darkback: 's2light', s2siren: 's2siren', s2roar: 's2rev', s2deflect: 's2parry', s2parried: 'hit',
  s2flip: 's2mindflip', s2parasol: 's2parasol', s2parasolhit: 's2parasolhit', s2catch: 's2catch', s2cratehit: 's2cratehit',
  s2cratebreak: 's2cratebreak', s2spikehit: 'hit',
};
const later = (ms, fn) => setTimeout(fn, ms);
const DUST = ['#a89a86', '#7d7264'];
const WOOD = ['#b98a55', '#8a5f34', '#d9b07a'];
const SPARK = ['#ffffff', '#ffe9a8', '#ffd060'];
// A small soft puff (not fx.js's big smoke: these skills stay light on the eye).
const puff = (x, y, n, colors) => burst(x, y, n, 1.6, colors, 4.5, 16, -0.03, 0, 'smoke');

export function trigger(f, now) {
  init();
  const name = f.k === 's2throw' ? THROW_SOUND[f.h] : SOUND[f.k];
  if (name) Clip.sfx(name);
  const { x, y } = f;
  const dir = f.f || 1;
  switch (f.k) {
    case 's2rico':
      burst(x + dir * 18, y - 25, 8, 6, SPARK, 2.4, 12, 0.05, dir, 'streak');
      addShake(3);
      break;
    case 's2ricochet':
      burst(x, y, 12, 7, SPARK, 2.6, 14, 0.1, -dir, 'streak');
      ring(x, y, 3, 24, '#fff2c8', 200, 3);
      addShake(2);
      break;
    case 's2spikes':
      Clip.sfx('slam');
      for (let i = 0; i < 4; i++) later(80 + i * 70, () => Clip.sfx('s2spikeup'));
      addShake(4);
      for (let i = 0; i < 6; i++) burst(lerp(f.x0, f.x1, i / 5), y - 3, 3, 4, DUST, 3, 16, 0.12, 0, 'dust');
      break;
    case 's2ice':
      for (let i = 0; i < 6; i++) burst(lerp(f.x0, f.x1, i / 5), y - 2, 1, 1.2, ['#dff4ff', '#b8d8ea'], 4, 22, -0.01, 0, 'dust');
      break;
    case 's2slide':
      burst(x, y - 2, 6, 3, DUST, 3, 16, 0.1, -dir, 'dust');
      break;
    case 's2crate':
      puff(x, y - PH / 2, 6, ['#d8d3de', '#a8a2b4']);
      break;
    case 's2cratehit':
      burst(x, y - 14, 6, 4, WOOD, 2.4, 14, 0.2, 0, 'chip');
      break;
    case 's2cratebreak':
      burst(x, y - 14, 16, 6, WOOD, 3.2, 22, 0.22, 0, 'plank');
      puff(x, y - 16, 4, ['#cfc8bd', '#9d968b']);
      addShake(2);
      break;
    case 's2ink':
      burst(x, y - 3, 10, 3.4, ['#0b0b0d', '#1b1a20'], 2.2, 16, 0.2, 0, 'drop');
      break;
    case 's2wrap':
      ring(x, y, 4, 22, '#f0705f', 220, 2);
      break;
    case 's2spearhit':
      burst(x, y, 10, 6, SPARK, 2.4, 14, 0.1, dir, 'streak');
      addShake(4);
      break;
    case 's2swap':
      puff(x, y, 5, ['#e1d6ef', '#a99bc0']);
      if (f.tx !== undefined) puff(f.tx, f.ty, 5, ['#e1d6ef', '#a99bc0']);
      break;
    case 's2slip':
      later(120, () => Clip.sfx('s2slip'));
      burst(x, y + 10, 8, 3, ['#cfe6f2', '#9fc4d8'], 1.8, 14, 0.2, 0, 'drop');
      break;
    case 's2trip':
      burst(x, y + 8, 7, 3, DUST, 3, 16, 0.1, dir, 'dust');
      later(260, () => Clip.sfx('s2thud'));
      break;
    case 's2prick':
      burst(x, y - 2, 4, 3, ['#dcdcdc', '#fff'], 1.4, 8, 0.2, 0, 'spark');
      break;
    case 's2spikehit':
      burst(x, y - 2, 6, 3, DUST, 3, 14, 0.12, 0, 'dust');
      break;
    case 's2anchor':
      burst(x, y - 1, 5, 3, SPARK, 1.4, 10, 0.2, 0, 'spark');
      break;
    case 's2yank':
      ring(x, y, 4, 26, '#dcefff', 220, 2.4);
      break;
    case 's2roar':
      later(140, () => Clip.sfx('s2roarblast'));
      burst(x + dir * 22, y + 8, 8, 3.4, ['#8f8a84', '#6d6963'], 5, 20, -0.02, dir, 'dust');
      addShake(5);
      break;
    case 's2deflect':
      burst(x, y, 12, 7, SPARK, 2, 12, 0.12, -dir, 'streak');
      ring(x, y, 3, 26, '#fff0b8', 170, 3);
      break;
    case 's2parried':
      burst(x, y, 6, 4, SPARK, 1.6, 10, 0.1, 0, 'spark');
      break;
    case 's2flip':
      if (f.tx !== undefined) flipWave(x, y - 30, f.tx, f.ty);
      break;
    case 's2parasolhit':
      burst(x, y, 8, 4, ['#ffffff', '#e9e1d2'], 1.8, 12, 0.1, dir, 'streak');
      addShake(2);
      break;
    case 's2catch':
      ring(x, y, 3, 16, '#f2eadc', 160, 2);
      break;
  }
}

// Vi's wave from her temple to whoever she flipped: a thin violet ribbon running out, rings riding along it.
function flipWave(x0, y0, x1, y1) {
  effect(420, (g, p) => {
    const head = sm(p / 0.6);
    const fade = 1 - sm((p - 0.6) / 0.4);
    const at = (t) => [lerp(x0, x1, t), lerp(y0, y1, t) - Math.sin(t * Math.PI) * 22];
    g.lineCap = 'round';
    for (const [col, w] of [[`rgba(170,110,255,${0.22 * fade})`, 7], [`rgba(220,190,255,${0.85 * fade})`, 2]]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i <= 18; i++) {
        const t = (i / 18) * head;
        const [x, y] = at(t);
        const wob = Math.sin(t * 24 - p * 30) * 2.4 * t;
        i ? g.lineTo(x, y + wob) : g.moveTo(x, y + wob);
      }
      g.stroke();
    }
    const [hx, hy] = at(head);
    g.strokeStyle = `rgba(235,215,255,${fade})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(hx, hy, 5 + 8 * head, -1, 1);
    g.stroke();
  });
}

// Which cast each second skill plays on its caster (casts.js; the clips' own moves).
const THROW_CAST = { [SANTA]: 's2spool', [AQUILLES]: 's2over', [ILLUSIONIST]: 's2flick', [ANGLER]: 's2fish' };
const CAST = { s2rico: SNIPER, s2caltrops: 's2toss', s2ice: 's2frost', s2dark: 's2snuff', s2flip: 's2temple', s2parry: 's2guard', s2siren: 's2sing', s2anchor: TETHER, s2parasol: 's2parasol', s2catch: 's2catch' };
export function castOf(f) {
  if (f.k === 's2throw') return THROW_CAST[f.h];
  return CAST[f.k];
}

// ---------- Baked pieces ----------
const crateSprite = (crack) => sprite('s2crate' + crack, [-26, FY - 42, 52, 48], (g) => Clip.crate(g, 0, 1, crack ? 0.6 : 0, 0, 0, 0));
const spoolSprite = (i) => sprite('s2spool' + i, [-16, -16, 32, 32], (g) => Clip.spool(g, 0, 0, 0, (i / 4) * TAU, 1));
const spearSprite = () => sprite('s2spear', [-52, -10, 92, 20], (g) => Clip.spear(g, 0, 0, 0, 0));
const fishSprite = () => sprite('s2fish', [-30, -16, 60, 32], (g) => Clip.fish(g, 0, 0, 0, 0, 1));
const spikeSprite = (i) => sprite('s2spike' + i, [-22, FY - 66, 44, 72], (g) => Clip.spike(g, 0, 40 + hash(i, 4) * 18, i + 3, 1));
const iceSprite = (len) => sprite('s2ice' + len, [-4, FY - 12, len + 8, 16], (g) => Clip.iceStrip(g, 0, len, 0, 1));
const poolSprite = () => sprite('s2pool', [-38, FY - 28, 70, 32], (g) => Clip.inkPool(g, -30, 24, 0, 3, 11, 1));
const bowSprite = () => sprite('s2bow', [-12, -12, 24, 24], (g) => Clip.bow(g, 0, 0, 1, 0));
const brollySprite = () => sprite('s2brolly', [-16, -36, 32, 70], (g) => {
  g.scale(0.9, 0.9);
  g.translate(0, 26);
  drawBrolly(g, '#4da3ff', false);
});
// A soft pale glow behind each eye in the dark.
const glowSprite = () => sprite('s2glow', [-11, -11, 22, 22], (g) => {
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 10);
  gr.addColorStop(0, 'rgba(210,235,255,.55)');
  gr.addColorStop(1, 'rgba(210,235,255,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, 10, 0, TAU);
  g.fill();
});

// Drawn turned about a point (sprites are baked level).
function stampAt(g, c, x, y, rot = 0, sx = 1, sy = 1) {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  stamp(g, c, 0, 0);
  g.restore();
}

// ---------- The world: under the fighters ----------
// a, b: the two snapshots either side of now, mix between them.
export function drawBack(g, a, b, mix, now) {
  if (!b.ln && !b.yk && !b.p.some((p) => p.tl > 0)) return;
  init();
  for (const ln of b.ln ?? []) drawLine(g, ln, mix, now);
  // Tether's anchor and its slack thread to her belt while the line is set.
  for (const p of b.p) {
    if (!(p.tl > 0) || p.lives <= 0) continue;
    const at = positionOf(p.id);
    anchorPin(g, p.tax, p.tay);
    if (at) thread(g, p.tax, p.tay - 11, at.x, at.y - 20, false);
  }
  for (const k of b.yk ?? []) {
    const at = positionOf(k.o);
    anchorPin(g, k.x, k.y);
    if (at) thread(g, k.x, k.y - 11, at.x, at.y - 20, true);
  }
}

function drawLine(g, ln, mix, now) {
  const age = ln.full - ln.t + mix;
  const left = ln.t - mix;
  const fade = cl(left / 10);
  const span = ln.x1 - ln.x0;
  const owner = positionOf(ln.o);
  // From the end nearer whoever made it.
  const fromLeft = !owner || Math.abs(owner.x - ln.x0) <= Math.abs(owner.x - ln.x1);
  g.save();
  g.globalAlpha = fade;
  if (ln.k === NINJA) {
    const n = Math.max(3, Math.round(span / 13));
    for (let i = 0; i < n; i++) {
      const s = 7 + hash(ln.id, i) * 1.6;
      const lx = ln.x0 + ((i + 0.5) / n) * span + (hash(ln.id, i + 20) - 0.5) * 6;
      const u = cl((age - i * 0.5) / 9);
      if (u <= 0) continue;
      const ox = owner ? owner.x : lx;
      const x = u < 1 ? lerp(ox, lx, u) : lx;
      const y = ln.y - 3 - (u < 1 ? Math.sin(u * Math.PI) * 30 : 0) - (1 - u) * 26;
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.beginPath();
      g.ellipse(lx, ln.y + 0.5, s * u, 1.3, 0, 0, TAU);
      g.fill();
      const glint = u >= 1 ? cl(Math.sin(now / 300 + i * 2.1) * 2 - 1.2) : 0;
      Clip.caltrop(g, x, y, s, u < 1 ? u * 9 : (hash(ln.id, i + 40) - 0.5) * 0.5, glint);
    }
  } else if (ln.k === BOURBON) {
    const n = Math.max(2, Math.round(span / 22));
    for (let i = 0; i < n; i++) {
      const j = fromLeft ? i : n - 1 - i;
      const t0 = (i / n) * SPIKE_RISE;
      const up = 1 - (1 - cl((age - t0) / 3)) ** 3;
      const down = sm((8 - left) / 8);
      const k = up * (1 - down);
      if (k <= 0.01) continue;
      const x = ln.x0 + ((j + 0.5) / n) * span;
      g.save();
      g.translate(x, ln.y);
      g.scale(1, k);
      stamp(g, spikeSprite(j % 6), 0, -FY);
      g.restore();
    }
  } else if (ln.k === RIME) {
    const L = Math.round(span);
    const reveal = 1 - (1 - cl(age / 15)) ** 3;
    g.save();
    g.beginPath();
    if (fromLeft) g.rect(ln.x0 - 6, ln.y - 20, span * reveal + 12, 30);
    else g.rect(ln.x1 - span * reveal - 6, ln.y - 20, span * reveal + 12, 30);
    g.clip();
    stamp(g, iceSprite(L), ln.x0, ln.y - FY);
    // A soft glint drifting along it.
    const gx = ln.x0 + ((now / 1600 + hash(ln.id, 3)) % 1) * span;
    g.strokeStyle = 'rgba(240,250,255,.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(gx - 6, ln.y - 2.6);
    g.quadraticCurveTo(gx, ln.y - 3.4, gx + 6, ln.y - 2.6);
    g.stroke();
    g.restore();
  }
  g.restore();
}

// The steel piton driven into the stone, a ring on it.
function anchorPin(g, x, y) {
  g.fillStyle = '#b9c0c8';
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x - 2, y - 8);
  g.lineTo(x + 2, y - 8);
  g.lineTo(x + 1, y + 1);
  g.lineTo(x - 1, y + 1);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(x, y - 11, 3.4, 0, TAU);
  g.stroke();
}
function thread(g, x0, y0, x1, y1, taut) {
  const slack = taut ? 0 : Math.min(40, Math.abs(x1 - x0) * 0.25);
  g.strokeStyle = taut ? 'rgba(220,240,255,.95)' : 'rgba(220,240,255,.55)';
  g.lineWidth = taut ? 1.5 : 1;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + slack, x1, y1);
  g.stroke();
}

// ---------- The world: over the fighters ----------
export function drawFront(g, a, b, mix, now) {
  if (!b.ts && !b.ps) return;
  init();
  for (const nb of b.ts ?? []) {
    const na = a.ts?.find((o) => o.id === nb.id) || nb;
    const x = lerp(na.x, nb.x, mix);
    const y = lerp(na.y, nb.y, mix);
    const f = Math.sign(nb.vx) || 1;
    if (nb.k === SANTA) stampAt(g, spoolSprite(Math.floor(now / 40) % 4), x, y, (now / 70) * f);
    else if (nb.k === AQUILLES) stampAt(g, spearSprite(), x, y, 0.04 * Math.sin(now / 60), f, 1);
    else if (nb.k === ILLUSIONIST) Clip.card(g, x, y, now);
    else if (nb.k === ANGLER) stampAt(g, fishSprite(), x, y, -(now / 1000) * TAU * 1.5 * f, f, 1);
  }
  for (const nb of b.ps ?? []) {
    const na = a.ps?.find((o) => o.id === nb.id) || nb;
    const x = lerp(na.x, nb.x, mix);
    const y = lerp(na.y, nb.y, mix);
    const t = nb.t - 1 + mix;
    // Spinning out, slower as it turns, the other way home.
    const spin = (t < 37 ? t : 37 - (t - 37) * 0.7) * 0.72 * nb.f;
    stampAt(g, brollySprite(), x, y, spin);
  }
}

// ---------- The fighters ----------
// Down on the floor (tripped, slipped, speared): when it started, for the fall's frames.
const downAt = new Map();
const wrapAt = new Map();
const parasolOut = (snap, id) => !!snap.ps?.some((u) => u.o === id);

// The look's second-skill poses. Runs every frame on the reused look, so it sets or clears each key.
export function look(o, p, snap, now) {
  o.cs = undefined;
  o.ci = 0;
  o.bare = false;
  // The poses below must exist before a body asks for one: it can get here a frame ahead of the skill's effect (Dec 17: that frame threw).
  if (p.dn > 0 || p.sd > 0 || p.rw > 0) init();
  if (p.dn > 0 && p.dk) {
    let at = downAt.get(p.id);
    if (!at || now - at > (p.dn + 4) * STEP_MS + 600) downAt.set(p.id, (at = now));
    const ms = now - at;
    if (ms < 200) [o.cs, o.ci] = ['s2trip', Math.min(5, Math.floor(ms / 34))];
    else [o.cs, o.ci] = ['s2prone', Math.floor(now / 140) % 4 === 0 ? 1 : 0];
    o.noGun = true;
  } else downAt.delete(p.id);
  if (p.sd > 0) {
    const e = SLIDE2_STEPS - p.sd;
    [o.cs, o.ci] = e < 5 ? ['s2slide', e] : ['s2slide', 5 + (Math.floor(now / 55) % 4)];
    o.noGun = true;
  }
  if (p.rw > 0) {
    [o.cs, o.ci] = ['s2bound', Math.floor(now / 85) % 8];
    o.noGun = true;
  }
  // Mae with her parasol out of her hand.
  if (p.hero === MAE && parasolOut(snap, p.id)) o.bare = true;
}

// The hero drawn as something else, or wrapped: true when drawn here.
export function drawHero(g, o, p, x, y, now, stampHero) {
  if (p.pd > 0) {
    // Shifter as a crate: a shake when it's struck.
    const shake = p.pdh > 0 && (CRATE2_STEPS - p.pd) % 30 < 4 ? Math.sin(now / 20) * 1.5 : 0;
    stamp(g, crateSprite(p.pdh > 0 ? 1 : 0), x + shake, y - FY);
    // His eyes in the gap now and then.
    if (Math.floor(now / 900 + p.id) % 3 === 0) {
      g.fillStyle = '#f3e1b0';
      for (const dx of [-3, 3]) {
        g.beginPath();
        g.ellipse(x + dx + (p.f || 1) * 2, y - 21, 1.2, 0.8, 0, 0, TAU);
        g.fill();
      }
    }
    return true;
  }
  if (p.ik > 0) {
    // Dusk down in the ink: sinking in, the pool running with her, and up again.
    const e = INK2_STEPS - p.ik;
    const down = Math.min(cl(e / 5), cl(p.ik / 6));
    const f = p.f || 1;
    if (down < 0.99) {
      g.save();
      g.beginPath();
      g.rect(x - 60, y - 200, 120, 200.6);
      g.clip();
      const y0 = o.y;
      o.y = y + down * 60;
      o.noGun = true;
      stampHero(g, o);
      o.y = y0;
      g.restore();
    }
    g.save();
    g.translate(x, 0);
    g.scale(f * (0.4 + 0.6 * down), 1);
    g.globalAlpha *= 0.4 + 0.6 * down;
    stamp(g, poolSprite(), 0, y - FY);
    g.restore();
    return true;
  }
  if (p.rw > 0) {
    // Santa's ribbon round their middle: the turns behind, the body, the turns in front and the bow.
    let at = wrapAt.get(p.id);
    if (!at || p.rw >= WRAP_STEPS - 1) wrapAt.set(p.id, (at = now - (WRAP_STEPS - p.rw) * STEP_MS));
    const k = cl((now - at) / 220);
    const out = cl((4 - p.rw) / 4);
    g.save();
    g.translate(0, y - FY);
    Clip.wrapTurns(g, x, k, -1, now, out);
    g.restore();
    stampHero(g, o);
    g.save();
    g.translate(0, y - FY);
    Clip.wrapTurns(g, x, k, 1, now, out);
    g.restore();
    if (k > 0.6 && out < 1) stampAt(g, bowSprite(), x - 2, y - 27, Math.sin(now / 160) * 0.1, 1 - out, 1 - out);
    return true;
  }
  wrapAt.delete(p.id);
  return false;
}

// Over the hero: Dextar's rapier, Vi's flip, Seedea's song, Cassio's roar's mute.
export function drawOver(g, o, p, x, y, now, snap) {
  const f = p.f || 1;
  if (p.py > 0) {
    const e = PARRY_STEPS - p.py;
    const k = sm(e / 3) * (1 - sm((e - 12) / 3));
    g.save();
    g.translate(x, 0);
    g.scale(f, 1);
    Clip.rapier(g, lerp(10, 17, k), lerp(y - 26, y - 24, k), lerp(0.9, -1.0, k), -1);
    g.restore();
  }
  if (p.mf > 0) {
    // Two arrows chasing round over the head: left and right swapped.
    const hy = y - PH - 14;
    const r = 9;
    const a0 = now / 260;
    g.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const a = a0 + i * Math.PI;
      g.strokeStyle = INK;
      g.lineWidth = 3.6;
      g.beginPath();
      g.ellipse(x, hy, r, r * 0.45, 0, a, a + 2.2);
      g.stroke();
      g.strokeStyle = '#d8bcff';
      g.lineWidth = 1.6;
      g.stroke();
      const tx = x + Math.cos(a + 2.2) * r;
      const ty = hy + Math.sin(a + 2.2) * r * 0.45;
      g.fillStyle = '#d8bcff';
      g.beginPath();
      g.arc(tx, ty, 2.2, 0, TAU);
      g.fill();
    }
  }
  if (p.sg > 0) {
    // The song's strands from her to their head, and a shimmer where it holds them.
    const by = positionOf(p.sgo);
    if (by) songStrands(g, by.x, by.y - 40, x, y - 44, now);
    g.fillStyle = 'rgba(170,240,225,.5)';
    for (let k = 0; k < 4; k++) {
      const an = now / 300 + k * 1.6;
      g.beginPath();
      g.arc(x + Math.cos(an) * 12, y - PH - 8 + Math.sin(an) * 3, 1.4, 0, TAU);
      g.fill();
    }
  }
  if (p.ns > 0) mutedMark(g, x, y - PH - 16, now);
}

function songStrands(g, x0, y0, x1, y1, now) {
  g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    for (let pass = 0; pass < 2; pass++) {
      g.strokeStyle = pass ? 'rgba(200,248,236,.5)' : 'rgba(110,220,200,.13)';
      g.lineWidth = pass ? 1.3 : 5;
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const amp = 3 + 8 * Math.sin(t * Math.PI);
        const x = lerp(x0, x1, t);
        const y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 10 + Math.sin(t * 5.5 - now / 200 + k * 2.1) * amp;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
  }
}

// No skills for a moment (Cassio's roar): a small spark mark with a bar across it.
function mutedMark(g, x, y, now) {
  const a = 0.75 + 0.25 * Math.sin(now / 160);
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x, y, 7.5, 0, TAU);
  g.fill();
  g.fillStyle = '#f3e1b0';
  g.beginPath();
  g.moveTo(x + 1, y - 5);
  g.lineTo(x - 3, y + 0.5);
  g.lineTo(x, y + 0.5);
  g.lineTo(x - 1, y + 5);
  g.lineTo(x + 3, y - 0.5);
  g.lineTo(x, y - 0.5);
  g.closePath();
  g.fill();
  g.strokeStyle = '#ff5a4d';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 5, y + 5);
  g.quadraticCurveTo(x, y + 0.6, x + 5, y - 5);
  g.stroke();
  g.restore();
}

// ---------- Shade's darkness, on the screens of everyone but her ----------
export function drawDark(g, b, myId, at, mix, now) {
  if (!b.dk || !at) return;
  let a = 0;
  for (const d of b.dk) {
    if (d.o === myId) continue;
    const t = d.t + mix;
    a = Math.max(a, t < d.w ? t / d.w : t < d.w + d.d ? 1 : 1 - (t - d.w - d.d) / d.l);
  }
  if (a <= 0) return;
  init();
  // All black but a small hole round you (fx.js, Shade's boss snuff).
  darkness(g, a, at.x, at.y - 26);
  // Only their eyes.
  for (const p of b.p) {
    if (p.id === myId || p.lives <= 0 || p.hero === null || p.iv > 0 || p.pd > 0 || p.ik > 0) continue;
    const q = positionOf(p.id);
    if (!q) continue;
    eyes(g, q.x + (p.f || 1) * 3, q.y - 38, now + p.id * 700, a, p.f || 1);
  }
}

function eyes(g, x, y, T, a, f) {
  const blink = T % 2600 > 2480 ? 0.15 : 1;
  g.save();
  g.globalAlpha = a;
  for (const dx of [-4, 4]) {
    const ex = x + dx * f;
    stamp(g, glowSprite(), ex, y);
    g.fillStyle = '#eaf4ff';
    g.beginPath();
    g.ellipse(ex, y, 2.6, 1.7 * blink, f * 0.15, 0, TAU);
    g.fill();
  }
  g.restore();
}

// ---------- The pick screen's look at L (Dec 16, Adrian: "keep those preview too") ----------
// While L's slot is focused, the big picture plays that hero's second-skill clip from the preview, on a loop, with its sounds the first time round.
// start: when the slot got focus, so each look starts the clip from the top.
let shown = null;
export function preview(g, hero, start, now, sound = true) {
  init();
  const ci = Clip.CLIPS.findIndex((c) => c.hero === hero);
  if (ci < 0) return false;
  const c = Clip.CLIPS[ci];
  if (!shown || shown.ci !== ci || shown.start !== start) shown = { ci, start, S: c.setup?.() ?? {}, last: -1, loop: -1 };
  const t = Math.max(0, now - start);
  const loop = Math.floor(t / c.dur);
  const T = t - loop * c.dur;
  // A new loop starts fresh (the clips keep a little state of their own) and its cues sound again.
  if (loop !== shown.loop) Object.assign(shown, { loop, last: -1, S: loop ? (c.setup?.() ?? {}) : shown.S });
  if (sound && !loop) for (const [at, name] of c.cues ?? []) if (at > shown.last && at <= T) Clip.sfx(name);
  shown.last = T;
  // The seat's box is taller than the clip: the clip fills its width (a sliver cut off each side), sits a little low, and its top and
  // bottom fade into the seat so the hall has no hard edges.
  const cv = g.canvas;
  const unit = Math.min(cv.width / (960 * 0.92), cv.height / 540);
  const fh = 540 * unit;
  const ox = (cv.width - 960 * unit) / 2;
  const oy = Math.round((cv.height - fh) * 0.62);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  // The clip's hall is bigger than its camera, so it's held to the frame.
  g.save();
  g.beginPath();
  g.rect(ox, oy, 960 * unit, fh);
  g.clip();
  Clip.frame(g, unit, ci, T, shown.S, ox, oy);
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  if (!edges || edges.w !== cv.width || edges.h !== cv.height) {
    const top = g.createLinearGradient(0, oy, 0, oy + fh * 0.3);
    top.addColorStop(0, 'rgba(14,11,8,1)');
    top.addColorStop(1, 'rgba(14,11,8,0)');
    const bot = g.createLinearGradient(0, oy + fh * 0.86, 0, oy + fh);
    bot.addColorStop(0, 'rgba(14,11,8,0)');
    bot.addColorStop(1, 'rgba(14,11,8,1)');
    edges = { w: cv.width, h: cv.height, top, bot };
  }
  g.fillStyle = edges.top;
  g.fillRect(0, oy - 1, cv.width, fh * 0.3 + 1);
  g.fillStyle = edges.bot;
  g.fillRect(0, oy + fh * 0.86, cv.width, fh * 0.14 + 1);
  return true;
}
let edges = null;
