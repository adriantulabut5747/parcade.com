// THE CROWN on the page (Area 1, Nov 16; docs/club.md): the rooms baked in tiles at the zoom (crownrooms.js), the camera that rides the
// rope down the shaft tight and opens out on each floor, the live layer behind the play plane (the crowd, the mirror ball and the coloured
// spots, the roulette wheel, the chandelier, candles and dying bulbs, the slots' lights, snow past the windows, the cellar's casks and the
// hole in its wall), the rope through your harness, your scripted moves drawn smoothly between the room's steps (the bound, the plant and
// the kick through the glass, the landing, the hatch, the cut), his men while they're busy, and over everything only small things (dust in
// the light, smoke, the shards, a dark foreground strip, a faint vignette; docs/art-upgrade.md). Rules in club.js. Every shot, timing,
// colour and effect here is mine, unconfirmed.
import { sprite, stamp, stampHero } from './heroes.js';
import { clubJoints, INK, GOLD } from './sniper.js';
import { play } from './audio.js';
import { addShake } from './fx.js';
import { BANDS, BOUND, PASS_BOUND, CEIL, CELLAR, CRASH, CLIP, CUT, FLIP, FLOOR, ROPE_TOP, SLAB, ZOOM, STATES, BLAST_X, BLAST_AT, MINE_FROM, scriptAt, ACTS } from './club.js';
import { paintBand, LIGHTS, TOP, BOTTOM, SIDE, glow, crownMark } from './crownrooms.js';
import { drawCrowd, drawClubMan, drawKnockedOut, panic, resetCrowd } from './clubfolk.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => u * u * (3 - 2 * u);
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// ---------- Which floor the camera is on ----------
// cb: the room's club state (camp.cb). After the blast, the cellar until you're through the hole, then the mine's own camera.
export function bandOfView(road, cb, x) {
  if (!road?.club) return -1;
  if (!cb) return 0;
  if (cb.s === STATES.indexOf('done')) return x < BLAST_X + 120 ? CELLAR : -1;
  return cb.b;
}
const bandRight = (i, cb) => (i === CELLAR && !cb?.bl ? BLAST_X + 60 : BANDS[i].x1 + 60);
const bandLeft = (i) => BANDS[i].x0 - (i === CELLAR ? 40 : 60);
// The normal view's left edge on a floor: inside the band, so nothing past it is ever drawn.
export function roadView(road, cb, x, view) {
  const i = bandOfView(road, cb, x);
  if (i < 0) return null;
  const L = bandLeft(i);
  const R = bandRight(i, cb);
  return view.w >= R - L ? (L + R) / 2 - view.w / 2 : clamp(x - view.w / 2, L, R - view.w);
}

// ---------- The camera ----------
const cam = { x: 0, y: 0, z: ZOOM, band: -2, at: 0, punch: 0, dip: 0 };
let crashAt = -1e9;
let landAt = -1e9;
export function camera(road, cb, you, f, view, now, mix) {
  const i = bandOfView(road, cb, you[0]);
  if (i < 0) {
    // Into the mine: the zoom lets go over a few steps, then the road's own camera.
    if (cam.band === -1 || cam.band === -2) return null;
    cam.z += (1 - cam.z) * 0.06;
    cam.x += (you[0] + view.w * 0.12 - cam.x) * 0.1;
    cam.y += (view.t + view.h / 2 - cam.y) * 0.08;
    if (Math.abs(cam.z - 1) < 0.01) {
      cam.band = -1;
      return null;
    }
    return { x: cam.x, y: cam.y, z: cam.z, high: 200 };
  }
  const b = BANDS[i];
  const s = cb ? STATES[cb.s] : 'down';
  let z = ZOOM;
  const vw = () => view.w / z;
  const vh = () => view.h / z;
  const roomY = () => FLOOR + 44 - vh() / 2;
  let x;
  let y;
  if (s === 'down') {
    const stop = b.kind === 'pass' ? FLOOR - 120 : b.stop;
    // Tight on the shaft while you bound down it; opening out onto the room as you come level with it.
    const k = b.kind === 'cellar' ? 0 : ease(span(you[1], stop - 320, stop - 20));
    z = lerp(b.kind === 'pass' ? 1.55 : 1.85, ZOOM, k);
    const px = b.kind === 'pass' ? b.glass + 140 : b.rope + 70;
    x = lerp(px, b.rope + vw() * 0.27, k);
    y = lerp(you[1] + 20, roomY(), k);
    if (b.kind === 'pass') y = you[1] - 10;
  } else if (s === 'hold' || s === 'flip') {
    // You on the line a quarter of the way in, the room opening out past the glass.
    x = b.rope + vw() * 0.27;
    y = roomY();
  } else if (s === 'crash') {
    const t = cb.t + mix;
    x = lerp(b.rope + vw() * 0.27, you[0] + vw() * 0.15, ease(span(t, CRASH.kick - 4, CRASH.rise)));
    y = roomY();
    // In close on the glass as he hits it, then out.
    z = ZOOM + 0.14 * Math.sin(Math.PI * span(t, CRASH.plant, CRASH.fly + 6));
  } else if (s === 'clip') {
    const t = cb.t + mix;
    x = you[0];
    y = lerp(roomY(), you[1] - 40, ease(span(t, CLIP.open, CLIP.drop)));
    z = lerp(ZOOM, 1.7, ease(span(t, CLIP.open, CLIP.drop)));
  } else if (s === 'cut' || (s === 'fall' && i === CELLAR)) {
    x = you[0] + 160;
    y = Math.max(roomY() - 60, Math.min(roomY(), you[1] + 30));
    z = 1.5;
  } else {
    // On foot: a little ahead of you, the room's height held.
    x = you[0] + f * 70;
    y = roomY();
  }
  // Kicks: the landing's.
  const land = now - landAt;
  const kick = land < 420 ? Math.sin(land / 40) * Math.exp(-land / 140) * 4 : 0;
  // Inside the band.
  const L = bandLeft(i) + vw() / 2;
  const R = bandRight(i, cb) - vw() / 2;
  x = R > L ? clamp(x, L, R) : (L + R) / 2;
  if (cam.band !== i) {
    // A new floor: straight there, out of the dark.
    if (cam.band >= 0 && cam.band !== i) cam.dip = now;
    Object.assign(cam, { x, y, z, band: i });
  } else {
    const kx = s === 'down' ? 0.25 : s === 'foot' ? 0.12 : 0.18;
    cam.x += (x - cam.x) * kx;
    cam.y += (y - cam.y) * (s === 'down' || s === 'clip' ? 0.3 : 0.14);
    cam.z += (z - cam.z) * 0.12;
  }
  return { x: cam.x, y: cam.y + kick, z: cam.z, high: 1700, up: true };
}

// ---------- The bake: each floor in tiles at the zoom, only the current floor kept ----------
const TILE = 512;
const tiles = new Map();
let tilesOf = '';
function tileK(q) {
  return Math.min(2, q * ZOOM);
}
function tile(i, tx, ty, k) {
  const key = `${tx},${ty}`;
  let c = tiles.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = Math.ceil(TILE * k);
  c.height = Math.ceil(TILE * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-tx * TILE, -ty * TILE);
  g.beginPath();
  g.rect(tx * TILE, ty * TILE, TILE, TILE);
  g.clip();
  g.fillStyle = '#050405';
  g.fillRect(tx * TILE, ty * TILE, TILE, TILE);
  paintBand(g, i, [tx * TILE, ty * TILE, (tx + 1) * TILE, (ty + 1) * TILE]);
  tiles.set(key, c);
  return c;
}
// Behind everything on a floor: black past the band, then the tiles the lens can see; one more tile baked ahead each frame so walking
// on never waits for a whole tile.
export function drawBack(g, i, cb, lens, view, q) {
  const k = tileK(q);
  const sig = `${i}|${k}`;
  if (sig !== tilesOf) {
    tiles.clear();
    tilesOf = sig;
  }
  const l = lens ? lens.l : view.l;
  const t = lens ? lens.t : view.t;
  const w = lens ? view.w / lens.z : view.w;
  const h = lens ? view.h / lens.z : view.h;
  g.fillStyle = '#030203';
  g.fillRect(l - 20, t - 20, w + 40, h + 40);
  const L = bandLeft(i) - SIDE;
  const R = BANDS[i].x1 + SIDE;
  const x0 = Math.max(L, l);
  const x1 = Math.min(R, l + w);
  const y0 = Math.max(TOP, t);
  const y1 = Math.min(BOTTOM, t + h);
  for (let ty = Math.floor(y0 / TILE); ty * TILE < y1; ty++) {
    for (let tx = Math.floor(x0 / TILE); tx * TILE < x1; tx++) g.drawImage(tile(i, tx, ty, k), tx * TILE, ty * TILE, TILE, TILE);
  }
  // Ahead: the next tile out past whichever edge is nearest the band's end.
  for (const [ax, ay] of [[x1 + TILE * 0.5, (y0 + y1) / 2], [x0 - TILE * 0.5, (y0 + y1) / 2], [(x0 + x1) / 2, y1 + TILE * 0.4]]) {
    if (ax < L || ax > R || ay < TOP || ay > BOTTOM) continue;
    const key = `${Math.floor(ax / TILE)},${Math.floor(ay / TILE)}`;
    if (!tiles.has(key)) {
      tile(i, Math.floor(ax / TILE), Math.floor(ay / TILE), k);
      break;
    }
  }
  void cb;
}

// ---------- Small baked pieces for the live layer ----------
const glowSprite = (rgb) =>
  sprite(`crglow${rgb}`, [-64, -64, 128, 128], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 64);
    f.addColorStop(0, `rgba(${rgb},.55)`);
    f.addColorStop(0.35, `rgba(${rgb},.2)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-64, -64, 128, 128);
  });
const beamSprite = (rgb) =>
  sprite(`crbeam${rgb}`, [-60, 0, 120, 300], (g) => {
    const f = g.createLinearGradient(0, 0, 0, 300);
    f.addColorStop(0, `rgba(${rgb},.3)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(-6, 0);
    g.lineTo(6, 0);
    g.lineTo(60, 300);
    g.lineTo(-60, 300);
    g.closePath();
    g.fill();
  });
const puffSprite = () =>
  sprite('crpuff', [-16, -16, 32, 32], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 16);
    f.addColorStop(0, 'rgba(225,220,210,.5)');
    f.addColorStop(1, 'rgba(225,220,210,0)');
    g.fillStyle = f;
    g.fillRect(-16, -16, 32, 32);
  });
const vignetteSprite = () =>
  sprite('crvig', [0, 0, 256, 144], (g) => {
    const f = g.createRadialGradient(128, 72, 40, 128, 72, 150);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(0.65, 'rgba(0,0,0,.12)');
    f.addColorStop(1, 'rgba(0,0,0,.55)');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 144);
  });
// The mirror ball: facets lit on one side.
const ballSprite = () =>
  sprite('crball', [-20, -20, 40, 40], (g) => {
    g.fillStyle = '#5a5e66';
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.fill();
    for (let a = -7; a <= 7; a++) {
      for (let k = -7; k <= 7; k++) {
        const x = a * 2.2;
        const y = k * 2.2;
        if (x * x + y * y > 240) continue;
        const lit = 0.35 + 0.65 * Math.max(0, (x + y * 0.4 + 10) / 22);
        g.fillStyle = `rgba(${Math.round(200 * lit + 40)},${Math.round(205 * lit + 40)},${Math.round(215 * lit + 40)},1)`;
        g.fillRect(x - 1, y - 1, 1.9, 1.9);
      }
    }
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.stroke();
  });

// ---------- Live, behind the play plane ----------
let lastNow = 0;
let roadStart = 0;
const hatchOpen = new Map();
let cutAt = -1e9;
let boomAt = -1e9;
const shards = [];
const motes = [];
const bursts = [];
const koAt = new Map();
let lastBr = [];
let rkSeen = 0;
export function reset(now = 0) {
  tiles.clear();
  tilesOf = '';
  resetCrowd();
  hatchOpen.clear();
  shards.length = 0;
  motes.length = 0;
  bursts.length = 0;
  koAt.clear();
  lastBr = [];
  rkSeen = 0;
  cutAt = -1e9;
  boomAt = -1e9;
  crashAt = -1e9;
  roadStart = now;
  Object.assign(cam, { band: -2, dip: 0 });
}
// The film's boom: the hole is there from now on.
export const blown = (now) => (boomAt = now);
const flick = (kind, now, seed) => {
  if (kind === 'candle') return 0.75 + 0.15 * Math.sin(now / 70 + seed) + 0.1 * Math.sin(now / 23 + seed * 3);
  if (kind === 'buzz') return (now + seed * 911) % 5200 < 160 ? 0.3 + 0.7 * (Math.floor(now / 40) % 2) : 1;
  if (kind === 'dying') {
    const c = (now + seed * 300) % 7000;
    if (c < 900) return Math.floor(c / 70) % 3 ? 0.08 : 0.9;
    if (c < 1600) return 0.05;
    return 0.85 + 0.1 * Math.sin(now / 50);
  }
  return 1;
};
// A wedge of light from a lamp, for the dance floor's spots (behind everyone, faint).
function sweep(g, x, y, ang, rgb, a) {
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.rotate(ang);
  stamp(g, beamSprite(rgb));
  g.restore();
}
// cb: the room's club state. snap: the snapshot (bullets, players). you: your drawn spot.
export function drawLive(g, road, i, cb, snap, now, mix, you) {
  const dt = Math.min(60, Math.max(0, now - lastNow));
  lastNow = now;
  const b = BANDS[i];
  // Panic: the first bullet on the floor (anyone's), or a man coming to.
  if (snap?.u?.some((u) => u.x > b.glass && u.x < b.x1)) panic(i, now);
  if (cb?.men?.some((m) => m[4] === i && m[2] >= 0)) panic(i, now);
  // The lights that flicker or die, and their glow on what's round them.
  for (const [lx, ly, r, rgb, kind] of LIGHTS[b.key] ?? []) {
    const k = flick(kind, now, lx);
    g.globalAlpha = 0.6 * k;
    g.save();
    g.translate(lx, ly);
    g.scale(r / 64, r / 64);
    stamp(g, glowSprite(rgb));
    g.restore();
  }
  g.globalAlpha = 1;
  if (b.key === 'office') drawOfficeLive(g, b, now);
  else if (b.key === 'casino') drawCasinoLive(g, b, now);
  else if (b.key === 'reno') drawRenoLive(g, b, now);
  else if (b.key === 'lounge') drawLoungeLive(g, b, now);
  else if (b.key === 'dance') drawDanceLive(g, b, now, cb);
  else if (b.key === 'cellar') drawCellarLive(g, b, now, cb, snap);
  // Snow past the outer windows.
  if (i !== CELLAR) {
    g.fillStyle = 'rgba(240,244,250,.75)';
    for (let k = 0; k < 26; k++) {
      const x = b.x1 + 50 + ((k * 37.3 + now * 0.012 * (1 + (k % 3) * 0.4)) % (SIDE - 40));
      const y = -200 + ((k * 61.7 + now * 0.05 * (1 + (k % 4) * 0.2)) % 600);
      g.fillRect(x, y, 1.6, 1.6);
    }
  }
  // The pane, broken: what's left in its frame and the shards on the floor.
  if (i !== CELLAR && cb?.gb?.[i]) {
    g.fillStyle = 'rgba(200,220,240,.3)';
    g.beginPath();
    g.moveTo(b.glass - 2.5, CEIL + 4);
    g.lineTo(b.glass + 2.5, CEIL + 4);
    g.lineTo(b.glass + 2, CEIL + 40);
    g.lineTo(b.glass - 2, CEIL + 22);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(b.glass - 2.5, FLOOR);
    g.lineTo(b.glass + 2.5, FLOOR);
    g.lineTo(b.glass + 1, FLOOR - 30);
    g.lineTo(b.glass - 2.5, FLOOR - 12);
    g.closePath();
    g.fill();
    for (let k = 0; k < 18; k++) {
      const sx = b.glass + 8 + ((k * 23.7) % 150);
      g.fillStyle = k % 3 ? 'rgba(220,235,250,.55)' : 'rgba(255,255,255,.8)';
      g.fillRect(sx, FLOOR - 1.5, 2 + (k % 3), 1.2);
    }
  }
  // The hatch, open once you've gone through it.
  if (b.hatch !== undefined) {
    const at = hatchOpen.get(i);
    const hy = i === 1 ? FLOOR - 128 : FLOOR;
    const u = at ? ease(clamp((now - at) / 260, 0, 1)) : 0;
    if (u > 0) {
      g.fillStyle = '#020202';
      g.fillRect(b.hatch - 24, hy - 1, 48, 4);
      g.save();
      g.translate(b.hatch + 24, hy);
      g.rotate(-u * 1.7);
      g.fillStyle = '#2a2420';
      g.fillRect(-48, -4, 48, 5);
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.strokeRect(-48, -4, 48, 5);
      g.restore();
    }
  }
  drawCrowd(g, i, now, dt);
  // Men out cold, where they dropped.
  for (const ko of cb?.ko ?? []) {
    if (ko[4] !== i) continue;
    if (!koAt.has(ko[3])) koAt.set(ko[3], now);
    drawKnockedOut(g, ko, now, koAt.get(ko[3]));
  }
  // Wine and wood from casks shot to bits.
  drawBursts(g, now, dt);
  // Behind the cellar's wall, until it's blown, nothing of the mine shows.
  const open = cb?.bl || (boomAt > 0 && now >= boomAt);
  if (i === CELLAR && !open) {
    g.fillStyle = '#050304';
    g.fillRect(BLAST_X + 48, TOP, 600, BOTTOM - TOP);
  }
  if (i === CELLAR && open) drawHole(g, now);
  void road;
  void mix;
  void you;
}

function drawOfficeLive(g, b, now) {
  // The ceiling fan, turning slowly.
  const fx = b.x0 + 642;
  const fy = CEIL + 32;
  for (let k = 0; k < 3; k++) {
    const a = now / 900 + (k * TAU) / 3;
    const w = Math.cos(a) * 46;
    g.fillStyle = '#2a1a10';
    g.beginPath();
    g.ellipse(fx + w / 2, fy, Math.abs(w) / 2 + 2, 2.6, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = '#b48a3a';
  g.beginPath();
  g.arc(fx, fy, 4, 0, TAU);
  g.fill();
  // The phone on its side table, ringing for the first few seconds.
  const px = -8900;
  const ring = now - roadStart < 3200 && now % 700 < 420;
  const s = ring ? Math.sin(now / 18) * 1.2 : 0;
  g.fillStyle = '#2a1a0e';
  g.fillRect(px - 18, FLOOR - 40, 36, 40);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.strokeRect(px - 18, FLOOR - 40, 36, 40);
  g.fillStyle = '#141214';
  g.beginPath();
  g.ellipse(px + s, FLOOR - 46, 11, 6, 0, 0, TAU);
  g.fill();
  g.stroke();
  g.fillStyle = '#efe6d2';
  g.beginPath();
  g.arc(px + s, FLOOR - 47, 3.4, 0, TAU);
  g.fill();
  // The money counter spinning, a cigar smouldering in the ashtray on the desk.
  const cx = b.x0 + 640 + 70;
  g.fillStyle = 'rgba(160,190,130,.85)';
  for (let k = 0; k < 4; k++) g.fillRect(cx - 12 + ((now / 30 + k * 6) % 24), FLOOR - 92, 3, 6);
  smoke(g, b.x0 + 640 - 60, FLOOR - 74, now, 5);
}
function drawCasinoLive(g, b, now) {
  // The chandelier: a gold frame with crystal drops that catch the light, swaying a touch.
  const cx = b.x0 + 700;
  const sw = Math.sin(now / 1900) * 0.02;
  g.save();
  g.translate(cx, CEIL + 40);
  g.rotate(sw);
  g.strokeStyle = '#c49a3c';
  g.lineWidth = 1.6;
  for (const [w, y] of [[60, 24], [42, 38], [24, 50]]) {
    g.beginPath();
    g.ellipse(0, y, w, 4, 0, 0, TAU);
    g.stroke();
  }
  line2(g, '#c49a3c', 1.4, 0, 0, 0, 56);
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * TAU;
    const ring = k % 3;
    const w = [60, 42, 24][ring];
    const y = [24, 38, 50][ring];
    const x = Math.cos(a) * w;
    const tw = (Math.sin(now / 180 + k * 1.7) + 1) / 2;
    g.fillStyle = `rgba(255,${230 + Math.round(tw * 25)},${190 + Math.round(tw * 60)},${0.5 + tw * 0.5})`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 1.6, y + 5);
    g.lineTo(x, y + 9);
    g.lineTo(x - 1.6, y + 5);
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 0.5;
  g.scale(1.2, 0.9);
  stamp(g, glowSprite('255,226,170'), 0, 34);
  g.restore();
  g.globalAlpha = 1;
  // The roulette wheel on its table, spinning, the ball running round against it.
  const wx = b.x0 + 480 + 36;
  const wy = FLOOR - 70;
  const spin = now / 400;
  g.fillStyle = '#5a1a14';
  g.beginPath();
  g.ellipse(wx, wy, 24, 6, 0, 0, TAU);
  g.fill();
  for (let k = 0; k < 12; k++) {
    const a = spin + (k * TAU) / 12;
    g.fillStyle = k % 2 ? '#141214' : '#9a1c1c';
    g.beginPath();
    g.ellipse(wx + Math.cos(a) * 16, wy + Math.sin(a) * 4, 3.4, 1.4, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = '#c49a3c';
  g.beginPath();
  g.ellipse(wx, wy, 5, 1.6, 0, 0, TAU);
  g.fill();
  const ba = -now / 260;
  g.fillStyle = '#f6f2e8';
  g.beginPath();
  g.arc(wx + Math.cos(ba) * 21, wy + Math.sin(ba) * 5, 1.4, 0, TAU);
  g.fill();
  // The slots: reels blurring, the bulbs round the top chasing.
  for (let k = 0; k < 4; k++) {
    const mx = b.glass + 330 + k * 56;
    for (let r = 0; r < 3; r++) {
      const y = FLOOR - 89 + ((now / 25 + r * 7 + k * 3) % 18);
      g.fillStyle = ['#9a1c1c', '#c49a3c', '#1d4a34'][(r + k) % 3];
      g.fillRect(mx + 9 + r * 10, Math.min(y, FLOOR - 74), 6, 3);
    }
    for (let d = 0; d < 6; d++) {
      const on = (Math.floor(now / 140) + d + k) % 3 === 0;
      g.fillStyle = on ? '#ffe9a8' : '#5a4a2a';
      g.fillRect(mx + 4 + d * 7, FLOOR - 113, 3, 3);
    }
  }
  smoke(g, -6150 + 12, FLOOR - 128 - 34, now, 1);
}
function drawRenoLive(g, b, now) {
  // The one bulb on its cord, swinging a little and dying now and then; the plastic sheet breathing; the radio playing to nobody.
  const bx = b.glass + 520;
  const sw = Math.sin(now / 1300) * 0.08;
  const k = flick('dying', now, bx);
  const ex = bx + Math.sin(sw) * 100;
  const ey = CEIL + Math.cos(sw) * 105;
  line2(g, '#1a1a1a', 1, bx, CEIL, ex, ey);
  g.fillStyle = k > 0.5 ? '#fff6dc' : '#6a6458';
  g.beginPath();
  g.arc(ex, ey + 4, 4.6, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.stroke();
  for (let s = 0; s < 3; s++) {
    const x0 = b.glass + 220 + s * 40;
    g.fillStyle = 'rgba(220,230,235,.12)';
    g.beginPath();
    g.moveTo(x0, CEIL + 4);
    for (let y = CEIL + 4; y <= FLOOR - 40; y += 20) g.lineTo(x0 + Math.sin(now / 900 + y / 50 + s) * 4, y);
    g.lineTo(x0 + 36 + Math.sin(now / 900 + s) * 4, FLOOR - 40);
    g.lineTo(x0 + 36, CEIL + 4);
    g.closePath();
    g.fill();
  }
  const rx = b.glass + 320;
  for (let n = 0; n < 3; n++) {
    const u = ((now / 2400 + n / 3) % 1);
    g.globalAlpha = Math.sin(u * Math.PI) * 0.7;
    g.fillStyle = '#e8dcb8';
    g.font = '700 9px Sora, sans-serif';
    g.textAlign = 'center';
    g.fillText(n % 2 ? '♪' : '♫', rx + Math.sin(u * 6 + n) * 8, FLOOR - 56 - u * 40);
  }
  g.globalAlpha = 1;
}
function drawLoungeLive(g, b, now) {
  // Candles on the tables, the footlights along the stage, the curtain's slow sway, smoke in the singer's spot.
  for (const cx of [-3060, -2330]) candle(g, cx, FLOOR - 52, now);
  for (let x = -2915; x < -2390; x += 26) {
    const k = 0.7 + 0.3 * Math.sin(now / 300 + x);
    g.fillStyle = `rgba(255,214,140,${0.7 * k})`;
    g.fillRect(x, FLOOR - 30, 8, 3);
    g.globalAlpha = 0.25 * k;
    stamp(g, glowSprite('255,214,140'), x + 4, FLOOR - 40);
    g.globalAlpha = 1;
  }
  smoke(g, -2700, FLOOR - 80, now, 3, 0.5);
  void b;
}
// The dance floor: the mirror ball and its sparks crossing the walls, two spots sweeping, the checkerboard lighting in patterns.
function drawDanceLive(g, b, now, cb) {
  const bx = -300;
  const by = CEIL + 70;
  line2(g, '#6a6a6a', 1, bx, CEIL, bx, by - 16);
  const rot = now / 1600;
  // The sparks: points of light from the ball, on the back wall and the floor's top, turning with it.
  for (let k = 0; k < 140; k++) {
    const a = (k * 2.399 + rot) % TAU;
    const d = 90 + ((k * 53) % 620);
    const x = bx + Math.cos(a) * d * 1.3;
    const y = by + Math.sin(a) * d * 0.5 + 70;
    if (x < b.glass || x > b.x1 || y < CEIL + 10 || y > FLOOR - 2) continue;
    const tw = (Math.sin(now / 90 + k) + 1) / 2;
    const c = k % 7 === 0 ? '255,200,120' : k % 11 === 0 ? '150,230,220' : '255,250,232';
    g.fillStyle = `rgba(${c},${0.35 + tw * 0.55})`;
    g.fillRect(x - 1.5, y - 1, 3.4, 2.4);
  }
  g.save();
  g.translate(bx, by);
  g.rotate(rot * 0.3);
  stamp(g, ballSprite());
  g.restore();
  g.globalAlpha = 0.35;
  stamp(g, glowSprite('235,240,255'), bx, by);
  g.globalAlpha = 1;
  // The spots: red-gold and teal, crossing (no purple).
  const quiet = cb?.men?.some((m) => m[4] === 4 && m[2] >= 0);
  const a1 = Math.sin(now / 1700) * 0.55;
  const a2 = Math.sin(now / 1300 + 2) * 0.55;
  sweep(g, -650, CEIL + 10, a1, '255,170,90', quiet ? 0.25 : 0.7);
  sweep(g, -100, CEIL + 10, a2, '120,220,210', quiet ? 0.2 : 0.6);
  sweep(g, -1250, CEIL + 30, Math.sin(now / 2100) * 0.3, '255,214,150', 0.45);
  sweep(g, -920, CEIL + 30, Math.sin(now / 1800 + 1) * 0.3, '255,150,110', 0.4);
  // The floor's tiles lighting in waves on the dance floor (the strip of floor top behind everyone).
  for (let x = -690; x < 60; x += 26) {
    const w = Math.sin(x / 70 - now / 260) * 0.5 + 0.5;
    const c = Math.floor((x + now / 6) / 104) % 3;
    g.fillStyle = [`rgba(255,190,90,${w * 0.32})`, `rgba(120,220,210,${w * 0.25})`, `rgba(255,230,180,${w * 0.3})`][(c + 3) % 3];
    g.fillRect(x + 2, FLOOR - 24, 22, 7);
    g.fillRect(x - 2, FLOOR - 9, 22, 7);
  }
  // Footlights on the stage.
  for (let x = b.glass + 20; x < -760; x += 24) {
    g.fillStyle = 'rgba(255,220,150,.8)';
    g.fillRect(x, FLOOR - 30, 8, 3);
  }
  smoke(g, -400, FLOOR - 40, now, 6, 0.35);
}
function drawCellarLive(g, b, now, cb, snap) {
  for (const [cx, cy] of [[1548, FLOOR - 50], [1572, FLOOR - 50]]) candle(g, cx, cy, now);
  // The caged bulb in the vault, dying.
  const k = flick('dying', now, 2480);
  line2(g, '#1a1a1a', 1, 2480, 60, 2480, 76);
  g.fillStyle = k > 0.5 ? '#fff0c8' : '#5a5040';
  g.beginPath();
  g.arc(2480, 80, 4, 0, TAU);
  g.fill();
  g.strokeStyle = '#3a3a3a';
  g.lineWidth = 0.8;
  for (let a = 0; a < 4; a++) {
    g.beginPath();
    g.moveTo(2480 + Math.cos(a * 1.57) * 6, 74);
    g.lineTo(2480 + Math.cos(a * 1.57) * 6, 86);
    g.stroke();
  }
  // Drips from the vault.
  for (let d = 0; d < 6; d++) {
    const x = 1000 + d * 410;
    const u = ((now / 1600 + d * 0.37) % 1);
    g.fillStyle = `rgba(200,210,220,${0.6 * (1 - u)})`;
    g.fillRect(x, 90 + u * (FLOOR - 92), 1.2, 3);
  }
  // A rat, along the back of the floor.
  const rx = 1200 + ((now / 9) % 1900);
  const ry = FLOOR - 21;
  g.fillStyle = '#1a1412';
  g.beginPath();
  g.ellipse(rx, ry, 6, 2.8, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.arc(rx + 6, ry - 0.5, 2.2, 0, TAU);
  g.fill();
  line2(g, '#1a1412', 0.8, rx - 6, ry, rx - 14, ry + 1 + Math.sin(now / 80) * 1.5);
  // The accident board: tally marks for everyone gone tonight.
  const co = cb?.co ?? 0;
  g.fillStyle = '#9a1c1c';
  g.font = '900 16px Sora, sans-serif';
  g.textAlign = 'center';
  g.fillText('0', 1990, 186);
  g.strokeStyle = '#2a2018';
  g.lineWidth = 0.8;
  for (let n = 0; n < Math.min(co, 20); n++) {
    const x = 1976 + (n % 10) * 3 + Math.floor(n / 10) * 0;
    const y = 190 + Math.floor(n / 10) * 3;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (n % 5 === 4 ? -12 : 0), y + (n % 5 === 4 ? 2 : 2.4));
    g.stroke();
  }
  // Casks shot to bits burst in wine.
  const rk = snap?.camp?.rk ?? 0;
  if (rk > rkSeen && lastBr.length) {
    const gone = lastBr.filter((o) => !(snap.camp.br ?? []).some((n) => n.id === o.id));
    for (const o of gone) burstAt(o.x, o.y - 16, now);
  }
  rkSeen = rk;
  lastBr = snap?.camp?.br ?? [];
}
function line2(g, c, w, x0, y0, x1, y1) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}
function candle(g, x, y, now) {
  g.fillStyle = '#efe6d2';
  g.fillRect(x - 1.6, y - 8, 3.2, 8);
  const f = Math.sin(now / 60 + x) * 0.6;
  g.fillStyle = '#ffcf6a';
  g.beginPath();
  g.ellipse(x + f * 0.4, y - 11, 1.6, 3.2, f * 0.1, 0, TAU);
  g.fill();
  g.fillStyle = '#fff6d8';
  g.beginPath();
  g.ellipse(x + f * 0.3, y - 10.5, 0.8, 1.6, 0, 0, TAU);
  g.fill();
  g.globalAlpha = 0.35 + 0.1 * Math.sin(now / 70 + x);
  stamp(g, glowSprite('255,180,90'), x, y - 10);
  g.globalAlpha = 1;
}
// Smoke rising from a point: n puffs drifting up and fading.
function smoke(g, x, y, now, n, a = 0.4) {
  for (let k = 0; k < n; k++) {
    const u = ((now / 3200 + k / n) % 1);
    g.globalAlpha = a * Math.sin(u * Math.PI) * 0.6;
    g.save();
    g.translate(x + Math.sin(u * 5 + k) * 8 + u * 6, y - u * 70);
    const s = 0.4 + u * 1.2;
    g.scale(s, s);
    stamp(g, puffSprite());
    g.restore();
  }
  g.globalAlpha = 1;
}
// A cask on the floor, rolling (art.js calls this for the cellar's rollers).
const caskSprite = () =>
  sprite('crcask', [-20, -20, 40, 40], (g) => {
    g.fillStyle = '#4a2c16';
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.fill();
    g.fillStyle = '#6a4222';
    g.beginPath();
    g.arc(0, 0, 12, 0, TAU);
    g.fill();
    g.strokeStyle = '#2a2a2e';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 14.5, 0, TAU);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      g.beginPath();
      g.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
      g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      g.stroke();
    }
    g.fillStyle = '#2a1a0e';
    g.beginPath();
    g.arc(0, 0, 2.2, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, 0, 16, 0, TAU);
    g.stroke();
  });
export function drawCask(g, b, mix) {
  g.save();
  g.translate(b.x + b.vx * mix, b.y - 16);
  g.rotate(((b.x + b.vx * mix) / 16) % TAU);
  stamp(g, caskSprite());
  g.restore();
}
function burstAt(x, y, now) {
  play('barrelboom');
  play('glass');
  addShake(4);
  for (let k = 0; k < 34; k++) {
    const a = -Math.PI * (0.1 + 0.8 * ((k * 0.618) % 1));
    const v = 1.5 + ((k * 7) % 10) * 0.35;
    bursts.push({ x, y, vx: Math.cos(a) * v * (k % 2 ? 1 : -1), vy: Math.sin(a) * v - 1, life: 900 + (k % 5) * 120, born: now, c: k % 4 ? '#7a0f1c' : '#a8722e', s: k % 4 ? 2.2 : 3.4 });
  }
}
function drawBursts(g, now, dt) {
  for (let k = bursts.length - 1; k >= 0; k--) {
    const p = bursts[k];
    const age = now - p.born;
    if (age > p.life) {
      bursts.splice(k, 1);
      continue;
    }
    p.x += p.vx * dt * 0.06;
    p.y += p.vy * dt * 0.06;
    p.vy += 0.12 * dt * 0.06;
    if (p.y > FLOOR) {
      p.y = FLOOR;
      p.vy *= -0.2;
      p.vx *= 0.6;
    }
    g.globalAlpha = 1 - age / p.life;
    g.fillStyle = p.c;
    g.fillRect(p.x, p.y, p.s, p.s);
  }
  g.globalAlpha = 1;
}
// The cellar's wall once it's blown: a ragged hole with the mine's warm dark beyond, rubble heaped on the floor.
const holeSprite = () =>
  sprite('crhole', [BLAST_X - 110, CEIL - 40, 220, FLOOR - CEIL + 60], (g) => {
    const cx = BLAST_X + 10;
    g.fillStyle = '#0c0806';
    g.beginPath();
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const a = Math.PI + (k / 16) * Math.PI;
      const r = 1 + 0.14 * Math.sin(k * 2.7) + 0.08 * Math.cos(k * 5.1);
      pts.push([cx + Math.cos(a) * 66 * r, FLOOR - 8 + Math.sin(a) * 200 * r]);
    }
    g.moveTo(cx - 70, FLOOR);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.lineTo(cx + 70, FLOOR);
    g.closePath();
    g.fill();
    // Light from the mine beyond.
    glow(g, '255,190,110', cx + 40, FLOOR - 70, 110, 0.4, 120);
    for (let k = 0; k < 9; k++) {
      g.fillStyle = '#ffd35c';
      g.fillRect(cx - 30 + ((k * 23) % 90), FLOOR - 160 + ((k * 41) % 120), 1.6, 1.6);
    }
    // Broken brick round the edge.
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) g.lineTo(p[0], p[1]);
    g.stroke();
    for (const p of pts) {
      g.fillStyle = '#5a3a28';
      g.fillRect(p[0] - 5, p[1] - 3, 9, 5);
      g.strokeRect(p[0] - 5, p[1] - 3, 9, 5);
    }
    // The rubble.
    for (let k = 0; k < 26; k++) {
      const x = cx - 100 + ((k * 37) % 190);
      const h = 3 + ((k * 13) % 9);
      g.fillStyle = k % 3 ? '#4a2e20' : '#6a4a34';
      g.beginPath();
      g.moveTo(x - 6, FLOOR);
      g.lineTo(x - 3, FLOOR - h);
      g.lineTo(x + 4, FLOOR - h - 2);
      g.lineTo(x + 7, FLOOR);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });
function drawHole(g, now) {
  stamp(g, holeSprite());
  // Dust still hanging in the light through it.
  smoke(g, BLAST_X + 10, FLOOR - 40, now, 4, 0.3);
}

// ---------- Over the play plane: small things only ----------
// A dark foreground strip along the bottom: each floor's own silhouettes, a faint rim on their tops.
const FRONT_W = 1400;
// Kept under 38 units, so it only ever covers what's under the floor's line, never a floor's top or anyone's feet (docs/art-upgrade.md).
const frontSprite = (key) =>
  sprite(`crfront2${key}`, [0, -44, FRONT_W, 56], (g) => {
    const r = (n) => (Math.sin(n * 91.7) + 1) / 2;
    g.fillStyle = '#030203';
    const rim = (draw) => {
      g.strokeStyle = 'rgba(255,214,150,.2)';
      g.lineWidth = 1;
      g.beginPath();
      draw();
      g.stroke();
    };
    for (let x = 50, n = 0; x < FRONT_W - 80; x += 200 + r(n) * 240, n++) {
      // No round shapes in the cellar's: down there they read as holes in the floor.
      const kind = key === 'cellar' ? (n % 2 ? 'bucket' : 'bottle') : key === 'reno' ? (n % 2 ? 'bucket' : 'sheet') : ['chair', 'table', 'rope', 'lamp'][n % 4];
      g.beginPath();
      if (kind === 'chair') {
        g.roundRect(x - 22, -36, 44, 48, 9);
        g.fill();
        rim(() => g.arc(x, -27, 22, Math.PI * 1.15, Math.PI * 1.85));
      } else if (kind === 'table') {
        g.ellipse(x, -18, 50, 7, 0, 0, TAU);
        g.rect(x - 4, -18, 8, 30);
        g.fill();
        rim(() => g.ellipse(x, -19, 48, 6, 0, Math.PI, TAU));
      } else if (kind === 'rope') {
        g.rect(x - 3, -30, 6, 42);
        g.rect(x + 117, -30, 6, 42);
        g.ellipse(x, -32, 6, 6, 0, 0, TAU);
        g.ellipse(x + 120, -32, 6, 6, 0, 0, TAU);
        g.fill();
        g.strokeStyle = '#1a0606';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x, -26);
        g.quadraticCurveTo(x + 60, -6, x + 120, -26);
        g.stroke();
        rim(() => (g.arc(x, -32, 6, Math.PI, TAU), g.moveTo(x + 126, -32), g.arc(x + 120, -32, 6, 0, Math.PI, true)));
      } else if (kind === 'lamp') {
        // A table lamp's shade, its warm top edge.
        g.moveTo(x - 16, -18);
        g.lineTo(x + 16, -18);
        g.lineTo(x + 10, -34);
        g.lineTo(x - 10, -34);
        g.closePath();
        g.fill();
        g.fillRect(x - 2, -18, 4, 30);
        rim(() => (g.moveTo(x - 10, -34), g.lineTo(x + 10, -34)));
      } else if (kind === 'cask') {
        g.ellipse(x, -4, 46, 34, 0, 0, TAU);
        g.fill();
        rim(() => g.ellipse(x, -5, 44, 32, 0, Math.PI * 1.15, Math.PI * 1.85));
      } else if (kind === 'bottle') {
        for (let k = 0; k < 3; k++) {
          g.rect(x + k * 12 - 4, -26 + k * 3, 9, 38);
          g.rect(x + k * 12 - 1, -36 + k * 3, 3, 10);
        }
        g.fill();
      } else if (kind === 'bucket') {
        g.rect(x - 18, -22, 36, 34);
        g.fill();
        rim(() => (g.moveTo(x - 18, -22), g.lineTo(x + 18, -22)));
      } else {
        g.moveTo(x - 60, 12);
        g.quadraticCurveTo(x - 30, -34, x, -30);
        g.quadraticCurveTo(x + 30, -34, x + 60, 12);
        g.fill();
      }
    }
    g.fillRect(0, 2, FRONT_W, 12);
  });
export function drawOver(g, road, i, cb, view, lens, now) {
  const b = BANDS[i];
  const l = lens ? lens.l : view.l;
  const t = lens ? lens.t : view.t;
  const w = lens ? view.w / lens.z : view.w;
  const h = lens ? view.h / lens.z : view.h;
  // Dust in the light, drifting.
  g.fillStyle = 'rgba(255,232,190,.5)';
  for (let k = 0; k < 34; k++) {
    const fx = (k * 0.618034) % 1;
    const fy = (k * 0.414214 + 0.17) % 1;
    const x = l + ((fx * w + now * 0.005 * (1 + (k % 3)) + Math.sin(now / 2100 + k) * 16) % w);
    const y = t + ((fy * h + now * 0.003 * (1 + (k % 2))) % h);
    g.globalAlpha = 0.18 + 0.3 * Math.abs(Math.sin(now / 1500 + k));
    g.fillRect(x, y, 1.2, 1.2);
  }
  g.globalAlpha = 1;
  // Shards from the glass and anything else flying.
  drawShards(g, now);
  // The foreground strip, only on a floor (not in the shaft).
  if (cb && STATES[cb.s] !== 'down') {
    const sp = frontSprite(b.key);
    const fx = l * 1.3;
    const off = ((fx % FRONT_W) + FRONT_W) % FRONT_W;
    for (let x = l - off / 1.3; x < l + w; x += FRONT_W) {
      g.save();
      g.translate(x, t + h + 6);
      stamp(g, sp);
      g.restore();
    }
  }
  // A faint vignette (screen space, baked).
  g.globalAlpha = 0.85;
  g.drawImage(vignetteSprite(), l - 2, t - 2, w + 4, h + 4);
  g.globalAlpha = 1;
  // Into a new floor: out of the dark.
  const d = now - cam.dip;
  if (cam.dip && d < 360) {
    g.globalAlpha = 1 - ease(d / 360);
    g.fillStyle = '#000';
    g.fillRect(l - 10, t - 10, w + 20, h + 20);
    g.globalAlpha = 1;
  }
  void road;
}

// ---------- Effects the room sends (k starts with 'cl') ----------
export const FX = new Set(['clstartle', 'clkick', 'clcrash', 'cllandhard', 'clbrake', 'clbound', 'clclear', 'clhatch', 'clclip', 'clcut', 'clwindow', 'clpane', 'clko']);
function shardsAt(x, y, n, dir, now, colors = ['#e8f2ff', '#bcd2ee', '#ffffff', '#8aa6c8']) {
  for (let k = 0; k < n; k++) {
    const a = (dir > 0 ? 0 : Math.PI) + (((k * 0.618) % 1) - 0.5) * 1.6;
    const v = 2 + ((k * 7) % 9) * 0.55;
    shards.push({ x, y: y + ((k * 13) % 50) - 25, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: (k * 1.3) % TAU, vr: ((k % 5) - 2) * 0.15, s: 1.5 + (k % 4), c: colors[k % colors.length], born: now, life: 900 + (k % 6) * 150 });
  }
}
function drawShards(g, now) {
  const slow = now - crashAt < 380 ? 0.25 : 1;
  for (let k = shards.length - 1; k >= 0; k--) {
    const p = shards[k];
    const age = now - p.born;
    if (age > p.life) {
      shards.splice(k, 1);
      continue;
    }
    const dt = 16 * slow;
    p.x += p.vx * dt * 0.06;
    p.y += p.vy * dt * 0.06;
    p.vy += 0.16 * dt * 0.06;
    p.r += p.vr * slow;
    if (p.y > FLOOR) {
      p.y = FLOOR;
      p.vy *= -0.25;
      p.vx *= 0.5;
      p.vr *= 0.5;
    }
    g.save();
    g.globalAlpha = Math.min(1, (p.life - age) / 300);
    g.translate(p.x, p.y);
    g.rotate(p.r);
    g.fillStyle = p.c;
    g.beginPath();
    g.moveTo(-p.s, -p.s * 0.4);
    g.lineTo(p.s, 0);
    g.lineTo(-p.s * 0.3, p.s * 0.6);
    g.closePath();
    g.fill();
    g.restore();
  }
}
export function trigger(f, now) {
  const { x, y } = f;
  if (f.k === 'clstartle') {
    play('gunsup');
    // What he was holding goes flying.
    shardsAt(x, y + 14, 8, f.f || 1, now, ['#f4efe2', '#b8322a', '#9cb07a', '#e8f2ff']);
  } else if (f.k === 'clkick') {
    play('swoosh');
    play('ropetaut');
  } else if (f.k === 'clcrash') {
    crashAt = now;
    play('glass');
    play('crash');
    addShake(9);
    shardsAt(x, y, 46, 1, now);
    shardsAt(x, y, 10, -1, now);
    const i = BANDS.findIndex((b) => b.glass === x);
    if (i >= 0) panic(i, now);
  } else if (f.k === 'cllandhard') {
    landAt = now;
    play(f.big ? 'heavyland' : 'thud');
    addShake(f.big ? 7 : 4);
    shardsAt(x, y - 2, 10, 1, now, ['rgba(200,190,170,.7)', 'rgba(150,140,120,.6)']);
    shardsAt(x, y - 2, 10, -1, now, ['rgba(200,190,170,.7)', 'rgba(150,140,120,.6)']);
  } else if (f.k === 'clbrake') {
    play('ropetaut');
    play('creak');
    addShake(2);
  } else if (f.k === 'clbound') {
    play('step');
  } else if (f.k === 'clclear') {
    play('line');
  } else if (f.k === 'clhatch') {
    play('hatch');
    const i = BANDS.findIndex((b) => b.hatch === x);
    if (i >= 0) hatchOpen.set(i, now);
  } else if (f.k === 'clclip') {
    play('clank');
  } else if (f.k === 'clcut') {
    cutAt = now;
    play('knife');
    play('chainsnap');
  } else if (f.k === 'clwindow') {
    play('glass');
    addShake(4);
    shardsAt(x, y, 30, 1, now);
    shardsAt(x + 10, y, 12, 1, now, ['#ffffff', '#eef3f8']);
  } else if (f.k === 'clpane') {
    play('glass');
    shardsAt(x, y, 22, f.f || 1, now);
  } else if (f.k === 'clko') {
    play('ko');
    addShake(3);
  }
  return true;
}

// ---------- You and his men, drawn here while the club has them ----------
// The rope from the top of the shaft (or the hatch's ring) to your harness, through the descender, and its tail hanging below you.
function rope(g, ax, ay, hx, hy, tail, now) {
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(hx, hy);
  g.stroke();
  g.strokeStyle = '#d8cfb6';
  g.lineWidth = 1.6;
  g.stroke();
  if (tail > 0) {
    const sw = Math.sin(now / 600) * 6;
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(hx, hy);
    g.quadraticCurveTo(hx - 4 + sw * 0.5, hy + tail * 0.5, hx + sw, hy + tail);
    g.stroke();
    g.strokeStyle = '#b8ae94';
    g.lineWidth = 1.4;
    g.stroke();
  }
}
// Draws the man (or you) if the club has him now; false hands him back to the usual stamp. o: the reused look object.
export function drawHero(g, o, p, snap, now, mix, myId) {
  const cb = snap?.camp?.cb;
  if (!cb) return false;
  if (p.kind === 'club') {
    const m = cb.men.find((n) => n[0] === p.id);
    return m ? drawClubMan(g, m, o.x, o.y, o.f, now) : false;
  }
  if (p.id !== myId) return false;
  const s = STATES[cb.s];
  const b = BANDS[cb.b];
  const t = cb.t + mix;
  const draw = (x, y, f, cs, ci, flipA = 0) => {
    // Both hands on the line, the knife, or the hatch's ring: the pistol stays in its holster.
    Object.assign(o, { x, y, f, cs, ci, ground: cs === 'crouch' || cs === 'kneel', vx: 0, label: '', noGun: cs === 'bound' || cs === 'plant' || cs === 'kneel' || cs === 'cutrope' });
    if (flipA) {
      g.save();
      g.translate(x, y - 18);
      g.rotate(flipA);
      g.translate(-x, -(y - 18));
      stampHero(g, o);
      g.restore();
    } else stampHero(g, o);
    o.cs = null;
  };
  // Where the line meets the descender: his hip's front, mirrored for his facing, then turned with him about his middle (18 up).
  const hipOf = (cs, ci, x, y, f, a = 0) => {
    const j = clubJoints(cs, ci);
    const px = (j.hip[0] + 3.5) * f;
    const dy = j.hip[1] + 4 + 18;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return [x + px * c - dy * sn, y - 18 + px * sn + dy * c];
  };
  const top = ROPE_TOP - 260;
  if (s === 'down') {
    const P = b.kind === 'pass' ? PASS_BOUND : BOUND;
    const u = clamp((cb.bt ?? 0) / P.steps, 0, 1);
    const ci = Math.round(u * 7);
    const [hx, hy] = hipOf('bound', ci, o.x, o.y, -1);
    rope(g, b.rope, top, hx, hy, 110, now);
    draw(o.x, o.y, -1, 'bound', ci);
    return true;
  }
  if (s === 'hold' || s === 'flip') {
    const inv = cb.inv;
    const u = s === 'flip' ? clamp(t / FLIP, 0, 1) : 1;
    const a = s === 'flip' ? (inv ? Math.PI * ease(u) : Math.PI * (1 - ease(u))) : inv ? Math.PI : 0;
    const cs = a > Math.PI / 2 ? 'invert' : 'rappel';
    const ci = Math.floor(now / 330) % 8;
    // Upside down, he's drawn facing the other way and turned over, so he faces the room.
    const f = a > Math.PI / 2 ? -1 : 1;
    const [hx, hy] = hipOf(cs, ci, b.rope, b.stop, f, a);
    rope(g, b.rope, top, hx, hy, a > Math.PI / 2 ? 0 : 90, now);
    draw(b.rope, b.stop, f, cs, ci, a);
    return true;
  }
  if (s === 'crash') {
    const at = scriptAt('crash', cb.b, t);
    let cs = at.pose;
    let ci = 0;
    let f = at.f;
    if (cs === 'plant') ci = Math.min(3, Math.floor(at.u * 4));
    // Through the glass and over in a tuck, a full turn before the landing.
    let roll = 0;
    if (cs === 'tuckin') {
      cs = 'tuck';
      ci = 2;
      roll = Math.PI * 2 * ease(at.u);
    }
    if (cs === 'crouch') ci = Math.min(7, Math.floor(at.u * 8));
    // The turn from the wall to the glass: a quick spin as he kicks.
    let sx = 1;
    if (t >= CRASH.plant && t < CRASH.plant + 4) sx = Math.cos(Math.PI * (1 - (t - CRASH.plant) / 4));
    if (t < CRASH.plant) f = -1;
    if (t < CRASH.slow) {
      const [hx, hy] = hipOf(cs, ci, at.x, at.y, f);
      rope(g, b.rope, top, hx, hy, 60, now);
    } else {
      // Let go: the rope swings back into the shaft on its own.
      const sw = Math.sin((t - CRASH.slow) / 5) * Math.exp(-(t - CRASH.slow) / 30) * 50;
      rope(g, b.rope, top, b.rope + sw, b.stop - 10, 80, now);
    }
    if (sx !== 1) {
      g.save();
      g.translate(at.x, 0);
      g.scale(Math.max(0.15, Math.abs(sx)), 1);
      g.translate(-at.x, 0);
      draw(at.x, at.y, sx < 0 ? -1 : 1, cs, ci);
      g.restore();
    } else draw(at.x, at.y, f, cs, ci, roll);
    return true;
  }
  if (s === 'clip') {
    const at = scriptAt('clip', cb.b, t);
    const hy0 = cb.b === 1 ? FLOOR - 128 : FLOOR;
    const y = hy0 + (at.y - FLOOR);
    if (at.pose === 'kneel') draw(at.x, y, 1, 'kneel', Math.floor(at.u * 6) % 6);
    else {
      const ci = Math.floor(now / 330) % 8;
      const [hx, hy] = hipOf('rappel', ci, at.x, y, 1);
      rope(g, b.hatch, hy0, hx, hy, 40, now);
      draw(at.x, y, 1, 'rappel', ci);
    }
    return true;
  }
  if (s === 'cut') {
    const cutting = t >= CUT.draw;
    const ci = cutting ? Math.min(5, Math.floor(((t - CUT.draw) / (CUT.cut - CUT.draw)) * 6)) : Math.floor(now / 330) % 8;
    const cs = cutting ? 'cutrope' : 'rappel';
    const j = clubJoints(cs, ci);
    rope(g, b.rope, top, b.rope + j.far[0], b.stop + j.far[1], 0, now);
    draw(b.rope, b.stop, 1, cs, ci);
    if (cutting) {
      // The knife in his near hand, up at the line.
      const [nx, ny] = [b.rope + j.near[0], b.stop + j.near[1]];
      g.save();
      g.translate(nx, ny);
      g.rotate(-1.2);
      g.fillStyle = '#d6dae2';
      g.beginPath();
      g.moveTo(0, -2);
      g.lineTo(13, 0);
      g.lineTo(0, 2);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      g.stroke();
      g.fillStyle = '#2a2018';
      g.fillRect(-6, -1.6, 6, 3.2);
      g.restore();
    }
    return true;
  }
  if (s === 'fall' && b.kind === 'cellar') {
    // The cut piece of rope falling with him for a moment.
    const e = now - cutAt;
    if (e < 900) {
      g.globalAlpha = 1 - e / 900;
      rope(g, o.x + 6, o.y - 60 - e * 0.05, o.x + 4, o.y - 30, 0, now);
      g.globalAlpha = 1;
    }
    rope(g, b.rope, top, b.rope + Math.sin(now / 300) * 4, b.stop - 40, 0, now);
    return false;
  }
  return false;
}
// The ACTS list, for anyone who needs a name.
export { ACTS, crownMark, GOLD, MINE_FROM, BLAST_AT, SLAB };
