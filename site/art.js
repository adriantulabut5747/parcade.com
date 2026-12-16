// The maps: each one's background, platforms and moving hazard. No game rules here.
// The platforms never move; a wider screen only shows more of the world around them.
import { BELL_LOFT, BRUTE_MAP, H, HANDLER, KEN_RISE, KILL_PIT, MOSS_HALL, ROSE_WINDOW, STORM_KEEP, LASER_OVER, MAPS, SCREEN_H, SCREEN_HP, SCREEN_W, SNIPER_GUN, W, WALL_W, laserRows } from './sim.js';
import { drawRuneChest } from './runes.js';
import { babySprite } from './little.js';
export { babySprite, paintBaby } from './little.js';
import { CREAM, GOLD, INK, drawGun, nameInk, outlined, sprite, stamp, typedMs } from './heroes.js';
import { latestSprite, silhouetteSprite, star } from './heroes.js';
import { bakeRig, bakeRigFar, drawRigLive } from './rig.js';
import { drawRigMist } from './rigart.js';
import { bakeVow, drawVowFront, drawVowLive } from './vow.js';
import { bakeVault } from './hotel.js';
import { PHONE, canvas as mkCanvas, glow as softGlow, sawLine, typedWhole, waterRim, waterGlints } from './paint.js';
import { hungTrap } from './trap.js';
import { bakeSpeakeasy } from './speakeasy.js';
import { bakeKenRise, drawRiseFar } from './kenrise.js';
import { bakeKillPit } from './killpit.js';
import { cliffPine, crossingFloor, drawCrossingBack, drawCrossingLive, drawWaterfall } from './crossing.js';
import { drawLarchLive, drawLarchWorld } from './larchfall.js';
import { drawRootFloors, drawRootLive, drawRootLogs, drawRootWorld } from './rootwater.js';
// After rootwater.js and killpit.js (an import order the old clockart.js needed; kept).
import { drawClockWorld } from './clockart.js';
import { drawStationWorld, riding as stationRiding } from './station.js';
import { drawLarchFolk } from './larchfolk.js';
import { drawTownBack, drawTownWorld, townCastle, pine as townPine } from './town.js';
import { drawTownWater } from './townwater.js';
import { drawMineCart, drawMineLive, drawMineWorld, mineBackdrop, mineFloorSprite, mineRoofSprite } from './mine.js';
import { drawSnowFloors, drawSnowLive, drawSnowWorld, snowBackdrop } from './snow.js';
import { drawSnowBoulder } from './wires.js';
import { drawTrainWorld } from './train.js';
import { DZ, drawTop, onPlane, pr, quad, sides, sOf, yAt } from './depth.js';
import { WATER_Y } from './sunkmap.js';
import { DRAIN_PROPS, drainBackdrop, drainCrackedSprite, drainFloorSprite, drainWaySprite, drawDrainShadows, drawDrainWorld, drownedTownBackdrop, ruinPillar, townCornice, wildRockSprite } from './drains.js';
export { drawDrainsOver } from './drains.js';
import { drawDrownCrate, drawDrownDoorway, drawDrownGate, drawDrownGateFront, drawDrownKeg, drawDrownPlate, drawDrownWreck, drownRaft, drownRoof, paintCatchStack } from './drownart.js';
// Area 14 (drownart.js): world drawing put at depth z on its 2.5D road, as it was everywhere else.
const back = (g, road, l, right, z, fn) => (road.drown ? onPlane(g, (l + right) / 2, z, fn) : fn());
import { BABY_FLAT, BABY_FLOWN, BABY_SPEED, BAR_H, BEAM_H, CRUMBLE_STEPS, DROP_HOP, DROP_SHAKE, GATE_H, ROOF_GAP, VAULT_STEPS, WATCH_HALF, logAt } from './campaign.js';
// The card stills (browser-tests/area-cards.mjs): `&empty` draws a place without its people or prompts.
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

export const LAVA_Y = 492;
// Baked past the screen edge, so a camera shake never shows what's behind it.
export const SHAKE_ROOM = 24;
// The camera's height for a picture baked round the screen (the Mech Bay's hall, the Workbench's, Mae's eaves, the summit, the hush hall):
// in 8s, so a gliding camera repaints it every 8 px, not every pixel; the fades move at most 4 px against the screen, well inside the
// SHAKE_ROOM margin each keeps (Dec 13).
const camT = (t) => Math.round(t / 8) * 8;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

// ---------- Everything that never moves is drawn once and reused ----------

function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

function jaggedBand(g, r, view, fromTop, depth, spacing, fill) {
  const left = view.l - SHAKE_ROOM;
  const right = view.l + view.w + SHAKE_ROOM;
  const edge = fromTop ? view.t - SHAKE_ROOM : H + SHAKE_ROOM;
  const way = fromTop ? 1 : -1;
  const base = fromTop ? view.t : H;
  g.beginPath();
  g.moveTo(left, edge);
  for (let x = left; x <= right + spacing; x += spacing) {
    const reach = depth * (0.35 + r() * 0.65);
    g.lineTo(x, base + way * reach);
    g.lineTo(x + spacing / 2, base + way * reach * 0.45);
  }
  g.lineTo(right + spacing, edge);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function pillar(g, view, x, w) {
  const side = g.createLinearGradient(x, 0, x + w, 0);
  side.addColorStop(0, '#1b1410');
  side.addColorStop(0.5, '#33261d');
  side.addColorStop(1, '#15100c');
  g.fillStyle = side;
  g.fillRect(x, view.t - SHAKE_ROOM, w, H - view.t + SHAKE_ROOM * 2);
  g.fillStyle = 'rgba(0,0,0,.28)';
  for (let y = view.t + 22; y < H; y += 44) g.fillRect(x, y, w, 2);
  for (const y of [110, 240, 370]) {
    g.fillStyle = '#6d4a1d';
    g.fillRect(x - 3, y, w + 6, 10);
    g.fillStyle = '#b98a35';
    g.fillRect(x - 3, y, w + 6, 2);
  }
}

// A far-off fall of molten rock, in the extra space a wide screen shows.
function lavaFall(g, view, x, w) {
  const top = view.t - SHAKE_ROOM;
  const glow = g.createLinearGradient(x - 26, 0, x + w + 26, 0);
  glow.addColorStop(0, 'rgba(255,110,20,0)');
  glow.addColorStop(0.5, 'rgba(255,110,20,.26)');
  glow.addColorStop(1, 'rgba(255,110,20,0)');
  g.fillStyle = glow;
  g.fillRect(x - 26, top, w + 52, H - top);
  const body = g.createLinearGradient(x, 0, x + w, 0);
  body.addColorStop(0, '#b3320c');
  body.addColorStop(0.45, '#ff9a22');
  body.addColorStop(0.6, '#ffc64a');
  body.addColorStop(1, '#b3320c');
  g.fillStyle = body;
  g.fillRect(x, top, w, H - top);
}

function banner(g, x, y, h) {
  outlined(
    g,
    '#7a1626',
    () => {
      g.moveTo(x - 24, y);
      g.lineTo(x + 24, y);
      g.lineTo(x + 24, y + h);
      g.lineTo(x, y + h - 16);
      g.lineTo(x - 24, y + h);
      g.closePath();
    },
    2,
  );
  g.strokeStyle = '#c9963a';
  g.lineWidth = 2;
  g.strokeRect(x - 19, y + 5, 38, h - 28);
  // A forge hammer, our own emblem.
  g.save();
  g.translate(x, y + h / 2 - 12);
  g.rotate(-0.6);
  g.fillStyle = '#e3b64b';
  g.fillRect(-2.5, -10, 5, 26);
  g.fillRect(-11, -16, 22, 11);
  g.restore();
}

function chain(g, x, y1, y2) {
  for (let y = y1, odd = 0; y < y2; y += 11, odd ^= 1) {
    g.strokeStyle = '#0d0a08';
    g.lineWidth = 3.5;
    g.beginPath();
    g.ellipse(x, y, odd ? 2 : 4, 6, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#7c6a55';
    g.lineWidth = 1.4;
    g.stroke();
  }
}

function platform(g, pl, r) {
  const big = pl.w > 400;
  const depth = big ? 30 : 22;
  const { x, y, w } = pl;
  // Rough rock hanging below the stonework.
  g.beginPath();
  g.moveTo(x + 8, y + depth - 2);
  const hang = big ? 34 : 24;
  const parts = Math.round(w / 34);
  for (let i = 0; i <= parts; i++) {
    const px = x + 8 + ((w - 16) * i) / parts;
    const edge = Math.min(i, parts - i) / (parts / 2);
    g.lineTo(px, y + depth + (i % 2 ? r() * hang * (0.25 + edge * 0.75) : 2));
  }
  g.lineTo(x + w - 8, y + depth - 2);
  g.closePath();
  g.fillStyle = '#2d2b29';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();

  // The stone block.
  const face = g.createLinearGradient(0, y, 0, y + depth);
  face.addColorStop(0, '#94908a');
  face.addColorStop(1, '#55514c');
  g.beginPath();
  g.roundRect(x, y, w, depth, 7);
  g.fillStyle = face;
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(20,17,14,.55)';
  g.lineWidth = 1.5;
  const bh = (depth - 7) / 2;
  for (let row = 0; row < 2; row++) {
    const ty = y + 7 + row * bh;
    g.beginPath();
    g.moveTo(x, ty);
    g.lineTo(x + w, ty);
    for (let bx = x + (row ? 14 : 34); bx < x + w; bx += 40) {
      g.moveTo(bx, ty);
      g.lineTo(bx, ty + bh);
    }
    g.stroke();
  }
  // The lit top is what makes a platform readable against the fire.
  const lip = g.createLinearGradient(0, y, 0, y + 8);
  lip.addColorStop(0, CREAM);
  lip.addColorStop(0.45, GOLD);
  lip.addColorStop(1, '#c98a1e');
  g.fillStyle = lip;
  g.fillRect(x, y, w, 8);
  g.restore();
  g.beginPath();
  g.roundRect(x, y, w, depth, 7);
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
  // Gold end caps with rivets.
  for (const cx of [x, x + w - 16]) {
    g.beginPath();
    g.roundRect(cx, y, 16, depth, 5);
    g.fillStyle = '#c28d2a';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = CREAM;
    g.beginPath();
    g.arc(cx + 8, y + depth / 2 + 2, 2.4, 0, Math.PI * 2);
    g.fill();
  }
}

// ---------- Greenwood: nothing but forest, wall to wall, with no sky ----------

function flower(g, x, y, size, petals) {
  g.fillStyle = petals;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    g.beginPath();
    g.arc(x + Math.cos(a) * size, y + Math.sin(a) * size, size * 0.72, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#ffd35c';
  g.beginPath();
  g.arc(x, y, size * 0.62, 0, Math.PI * 2);
  g.fill();
}

function trunk(g, x, w, top, bottom, light, dark, r) {
  const side = g.createLinearGradient(x, 0, x + w, 0);
  side.addColorStop(0, dark);
  side.addColorStop(0.45, light);
  side.addColorStop(1, dark);
  g.fillStyle = side;
  g.beginPath();
  g.moveTo(x + w * 0.1, top);
  g.lineTo(x + w * 0.9, top);
  g.quadraticCurveTo(x + w * 0.85, (top + bottom) / 2, x + w * 1.12, bottom);
  g.lineTo(x - w * 0.12, bottom);
  g.quadraticCurveTo(x + w * 0.15, (top + bottom) / 2, x + w * 0.1, top);
  g.closePath();
  g.fill();
  // Bark lines.
  g.strokeStyle = 'rgba(0,0,0,.2)';
  g.lineWidth = Math.max(1, w * 0.035);
  for (let i = 0; i < w / 9; i++) {
    const bx = x + w * 0.15 + r() * w * 0.7;
    const by = top + r() * (bottom - top);
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx + (r() - 0.5) * 4, by + 26 + r() * 50);
    g.stroke();
  }
}

// A leafy mass: overlapping circles, darkest first.
function leaves(g, r, x, y, spread, count, size, colors) {
  for (const color of colors) {
    g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      g.beginPath();
      g.arc(x + (r() - 0.5) * spread, y + (r() - 0.5) * spread * 0.5, size * (0.55 + r() * 0.7), 0, Math.PI * 2);
      g.fill();
    }
  }
}

function forestBackdrop(g, view, r, left, top, wide, tall) {
  const base = g.createLinearGradient(0, top, 0, top + tall);
  base.addColorStop(0, '#0a2c17');
  base.addColorStop(0.45, '#1c6a34');
  base.addColorStop(0.75, '#14562b');
  base.addColorStop(1, '#0a3319');
  g.fillStyle = base;
  g.fillRect(left, top, wide, tall);

  // Row upon row of trees, paler the further away, so the forest looks endless.
  const rows = [
    { step: 74, min: 18, max: 34, light: '#2a7a42', dark: '#1e6535' },
    { step: 118, min: 34, max: 58, light: '#1f6336', dark: '#144a27' },
    { step: 176, min: 58, max: 92, light: '#174d2a', dark: '#0c331b' },
  ];
  for (const row of rows) {
    for (let x = left - 40; x < left + wide + 40; x += row.step * (0.72 + r() * 0.56)) trunk(g, x, row.min + r() * (row.max - row.min), top, H + SHAKE_ROOM, row.light, row.dark, r);
    // Each row of trees has its own leaves among the trunks.
    for (let x = left; x < left + wide; x += 150) leaves(g, r, x + r() * 90, 150 + r() * 240, 120, 5, 26, [row.dark]);
  }

  // Soft shafts of green light falling through the leaves.
  for (let i = 0; i < 7; i++) {
    const x = left + r() * wide;
    g.fillStyle = `rgba(190,255,130,${0.035 + r() * 0.04})`;
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x + 46 + r() * 50, top);
    g.lineTo(x - 40 + r() * 30, H);
    g.lineTo(x - 150 + r() * 30, H);
    g.closePath();
    g.fill();
  }

  // The canopy closes the whole top of the screen.
  for (let x = left - 30; x < left + wide + 60; x += 64) leaves(g, r, x, top + 34 + (view.t - top), 120, 4, 42, ['#0a2c17', '#0e3a1e']);
  for (let x = left - 30; x < left + wide + 60; x += 70) leaves(g, r, x, view.t + 62 + r() * 34, 130, 4, 26, ['#14522a', '#1c6a34', '#2b8a44']);

  // Hanging vines, with a few leaves on each.
  for (let i = 0; i < 18; i++) {
    const x = left + r() * wide;
    const end = view.t + 90 + r() * 180;
    g.strokeStyle = '#0d3a1e';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, view.t);
    g.quadraticCurveTo(x + (r() - 0.5) * 30, (view.t + end) / 2, x + (r() - 0.5) * 20, end);
    g.stroke();
    g.fillStyle = '#2b8a44';
    for (let y = view.t + 40; y < end; y += 24) {
      g.beginPath();
      g.ellipse(x + (r() - 0.5) * 12, y, 7, 3.5, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Bushes and flowers along the forest floor.
  for (let x = left; x < left + wide; x += 52) leaves(g, r, x, 470 + r() * 14, 80, 4, 24, ['#0c3a1d', '#17602f', '#2b8a44']);
  const colors = ['#ffe36b', '#ff8fb0', '#ffffff', '#ffb45c', '#e5a3ff'];
  for (let i = 0; i < wide / 13; i++) flower(g, left + r() * wide, 432 + r() * 54, 2.6 + r() * 3.4, colors[Math.floor(r() * colors.length)]);
}

// The two great trees that carry the platforms, and short boughs between the rows.
function forestFrame(g, platforms, r) {
  const lowest = Math.max(...platforms.map((pl) => pl.y));
  const highest = Math.min(...platforms.map((pl) => pl.y));
  for (const x of [222, 678]) trunk(g, x, 60, highest + 75, H + SHAKE_ROOM, '#6b4a26', '#31210f', r);
  for (const x of [345, 590]) trunk(g, x, 24, highest, highest + 80, '#6b4a26', '#31210f', r);
  for (const x of [120, 190, 770, 840]) trunk(g, x, 18, lowest - 150, lowest - 70, '#6b4a26', '#31210f', r);
}

function logPlatform(g, pl, r) {
  const { x, y, w } = pl;
  const depth = 22;
  const wood = g.createLinearGradient(0, y, 0, y + depth);
  wood.addColorStop(0, '#9a6c35');
  wood.addColorStop(1, '#55361a');
  g.beginPath();
  g.roundRect(x, y, w, depth, 9);
  g.fillStyle = wood;
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(30,16,4,.45)';
  g.lineWidth = 1.5;
  for (let i = 0; i < w / 26; i++) {
    const bx = x + r() * w;
    const by = y + 8 + r() * 12;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(bx + 18 + r() * 26, by + (r() - 0.5) * 3);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
  // Cut log ends, with their rings.
  for (const cx of [x + 9, x + w - 9]) {
    outlined(g, '#d8ad6a', () => g.ellipse(cx, y + depth / 2, 8, depth / 2 - 1, 0, 0, Math.PI * 2), 2);
    g.strokeStyle = '#94682f';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(cx, y + depth / 2, 4, depth / 4, 0, 0, Math.PI * 2);
    g.stroke();
  }
  // Moss along the top is what you stand on, so it's the brightest line in the picture.
  g.beginPath();
  g.moveTo(x + 4, y + 3);
  for (let px = x + 4; px < x + w - 4; px += 11) g.lineTo(px + 5.5, y + 6 + r() * 7), g.lineTo(px + 11, y + 4);
  g.lineTo(x + w - 3, y - 2);
  g.quadraticCurveTo(x + w / 2, y - 4, x + 3, y - 2);
  g.closePath();
  g.fillStyle = '#5fb84a';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#c8f08a';
  g.fillRect(x + 6, y - 1.5, w - 12, 2.5);
  // Tufts and flowers growing on it.
  for (let i = 0; i < w / 42; i++) {
    const fx = x + 14 + r() * (w - 28);
    if (r() < 0.6) {
      g.strokeStyle = '#2b8a44';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(fx, y);
      g.lineTo(fx - 3, y - 9);
      g.moveTo(fx, y);
      g.lineTo(fx + 3, y - 8);
      g.stroke();
    } else {
      flower(g, fx, y - 4, 2.2, ['#ffe36b', '#ff8fb0', '#ffffff'][Math.floor(r() * 3)]);
    }
  }
}

// ---------- Sun Steps: a golden stepped temple against an enormous setting sun ----------

function sunBackdrop(g, view, r, left, top, wide, tall, platforms) {
  const sky = g.createLinearGradient(0, top, 0, H);
  sky.addColorStop(0, '#1b1208');
  sky.addColorStop(0.42, '#5a3510');
  sky.addColorStop(0.72, '#c07a1c');
  sky.addColorStop(1, '#f3b845');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);

  // Rays first, then the sun over them.
  g.fillStyle = 'rgba(255,220,130,.1)';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.13;
    g.beginPath();
    g.moveTo(W / 2, 260);
    g.lineTo(W / 2 + Math.cos(a) * 1200, 260 + Math.sin(a) * 1200);
    g.lineTo(W / 2 + Math.cos(a + 0.2) * 1200, 260 + Math.sin(a + 0.2) * 1200);
    g.closePath();
    g.fill();
  }
  for (const [radius, color] of [
    [250, 'rgba(255,190,70,.2)'],
    [214, 'rgba(255,205,90,.34)'],
    [176, '#ffd35c'],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(W / 2, 260, radius, 0, Math.PI * 2);
    g.fill();
  }

  // Far dunes either side.
  for (const [base, color] of [
    [410, '#8a5a1a'],
    [450, '#6b4412'],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left, H + SHAKE_ROOM);
    for (let x = left; x <= left + wide + 90; x += 90) g.quadraticCurveTo(x + 45, base - 26 - r() * 44, x + 90, base + r() * 16);
    g.lineTo(left + wide + 90, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }

  // The body of the temple, one tier at a time, widest at the bottom. It's darker than the steps so they stand out.
  const tiers = [...platforms].sort((a, b) => a.y - b.y);
  for (const [i, pl] of tiers.entries()) {
    const bottom = i + 1 < tiers.length ? tiers[i + 1].y : H + SHAKE_ROOM;
    const body = g.createLinearGradient(0, pl.y, 0, bottom);
    body.addColorStop(0, '#6e4a1f');
    body.addColorStop(1, '#4e3314');
    g.fillStyle = body;
    g.fillRect(pl.x + 6, pl.y + 8, pl.w - 12, bottom - pl.y);
    g.strokeStyle = 'rgba(25,14,3,.5)';
    g.lineWidth = 1.5;
    for (let row = pl.y + 40, odd = 0; row < bottom; row += 15, odd ^= 1) {
      g.beginPath();
      g.moveTo(pl.x + 6, row);
      g.lineTo(pl.x + pl.w - 6, row);
      for (let bx = pl.x + 6 + (odd ? 22 : 0); bx < pl.x + pl.w - 6; bx += 44) {
        g.moveTo(bx, row);
        g.lineTo(bx, row + 15);
      }
      g.stroke();
    }
  }
  // Fires at the very top, and our own sun mark over the temple door.
  const crown = tiers[0];
  for (const x of [crown.x + 16, crown.x + crown.w - 16]) {
    outlined(g, '#4e3314', () => g.roundRect(x - 7, crown.y - 22, 14, 22, 3), 2);
    outlined(g, '#ff9a2e', () => {
      g.moveTo(x - 9, crown.y - 22);
      g.quadraticCurveTo(x - 12, crown.y - 36, x, crown.y - 48);
      g.quadraticCurveTo(x + 12, crown.y - 36, x + 9, crown.y - 22);
      g.closePath();
    }, 2);
    outlined(g, '#ffe08a', () => g.ellipse(x, crown.y - 29, 4, 8, 0, 0, Math.PI * 2), 1.5);
  }
  outlined(g, '#ffd35c', () => g.arc(W / 2, tiers[1].y - 36, 18, 0, Math.PI * 2), 2.5);
  g.fillStyle = INK;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.fillRect(W / 2 + Math.cos(a) * 22 - 2, tiers[1].y - 36 + Math.sin(a) * 22 - 2, 4, 4);
  }
}

function stepPlatform(g, pl) {
  const { x, y, w } = pl;
  const depth = 26;
  const stone = g.createLinearGradient(0, y, 0, y + depth);
  stone.addColorStop(0, '#d8a94e');
  stone.addColorStop(1, '#94661f');
  g.beginPath();
  g.roundRect(x, y, w, depth, 5);
  g.fillStyle = stone;
  g.fill();
  g.save();
  g.clip();
  // Carved blocks, with a repeating triangle of our own.
  g.strokeStyle = 'rgba(40,22,4,.55)';
  g.lineWidth = 1.5;
  g.fillStyle = 'rgba(40,22,4,.4)';
  for (let bx = x + 8; bx < x + w; bx += 40) {
    g.beginPath();
    g.moveTo(bx, y + 8);
    g.lineTo(bx, y + depth);
    g.stroke();
    g.beginPath();
    g.moveTo(bx + 12, y + depth - 5);
    g.lineTo(bx + 20, y + 11);
    g.lineTo(bx + 28, y + depth - 5);
    g.closePath();
    g.fill();
  }
  const lip = g.createLinearGradient(0, y, 0, y + 8);
  lip.addColorStop(0, CREAM);
  lip.addColorStop(0.45, GOLD);
  lip.addColorStop(1, '#c98a1e');
  g.fillStyle = lip;
  g.fillRect(x, y, w, 8);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(x, y, w, depth, 5);
  g.stroke();
}

function forgeBackdrop(g, view, r, left, top, wide, tall, platforms) {
  const sky = g.createLinearGradient(0, view.t, 0, H);
  sky.addColorStop(0, '#120e0b');
  sky.addColorStop(0.45, '#2e1a12');
  sky.addColorStop(0.72, '#6d2418');
  sky.addColorStop(0.92, '#c2410f');
  sky.addColorStop(1, '#f07a12');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);

  // Far furnace mouth, glowing behind the top platforms.
  const mouth = g.createRadialGradient(W / 2, 330, 20, W / 2, 330, 300);
  mouth.addColorStop(0, 'rgba(255,120,40,.26)');
  mouth.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = mouth;
  g.fillRect(left, top, wide, tall);

  // The extra forge either side, so a player flying off the arena stays in view against something.
  if (view.l < -40) {
    lavaFall(g, view, -74, 24);
    lavaFall(g, view, W + 50, 24);
  }
  jaggedBand(g, r, view, false, 190, 64, '#2b1711');
  jaggedBand(g, r, view, false, 110, 44, '#1e100c');
  jaggedBand(g, r, view, true, 86, 52, '#120b08');

  pillar(g, view, 0, 30);
  pillar(g, view, W - 30, 30);
  for (const x of [300, 660]) chain(g, x, view.t, 70);
  banner(g, 300, 62, 112);
  banner(g, 660, 62, 112);
  for (const pl of platforms) {
    if (pl.y < 200) {
      chain(g, pl.x + 24, view.t, pl.y);
      chain(g, pl.x + pl.w - 24, view.t, pl.y);
    }
  }

  // Keep the fighting area calm, so characters and platforms stay the brightest things in it.
  const calm = g.createLinearGradient(0, 30, 0, 470);
  calm.addColorStop(0, 'rgba(14,8,6,0)');
  calm.addColorStop(0.2, 'rgba(14,8,6,.26)');
  calm.addColorStop(0.8, 'rgba(14,8,6,.26)');
  calm.addColorStop(1, 'rgba(14,8,6,0)');
  g.fillStyle = calm;
  g.fillRect(left, 30, wide, 440);
}

// ---------- The Drift: VI's home, a purple void where everything floats ----------

// A lump of rock, flat on top, jagged below, hanging in the air.
function rockShape(g, x, y, w, depth, r) {
  const parts = Math.max(3, Math.round(w / 22));
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  for (let i = parts; i >= 0; i--) {
    const px = x + (w * i) / parts;
    const edge = 1 - Math.abs(i / parts - 0.5) * 2;
    g.lineTo(px, y + 5 + depth * edge * (0.5 + r() * 0.6) + (i % 2 ? 0 : -depth * 0.14));
  }
  g.closePath();
}

function crystal(g, x, y, h, lean, fill) {
  outlined(g, fill, () => {
    g.moveTo(x - h * 0.22, y);
    g.lineTo(x - h * 0.2 + lean * 0.4, y - h * 0.62);
    g.lineTo(x + lean, y - h);
    g.lineTo(x + h * 0.2 + lean * 0.4, y - h * 0.62);
    g.lineTo(x + h * 0.22, y);
    g.closePath();
  }, 1.8);
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.beginPath();
  g.moveTo(x - h * 0.1, y - 2);
  g.lineTo(x - h * 0.08 + lean * 0.5, y - h * 0.6);
  g.lineTo(x + lean, y - h * 0.94);
  g.closePath();
  g.fill();
}

// A marble column broken off at both ends, and left drifting.
function brokenColumn(g, x, y, w, h, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  const body = g.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, '#5c4d86');
  body.addColorStop(0.45, '#a699cf');
  body.addColorStop(1, '#46386f');
  outlined(g, body, () => {
    g.moveTo(-w / 2, -h / 2 + 4);
    g.lineTo(-w / 6, -h / 2);
    g.lineTo(w / 5, -h / 2 + 7);
    g.lineTo(w / 2, -h / 2 + 2);
    g.lineTo(w / 2, h / 2 - 3);
    g.lineTo(w / 8, h / 2 + 3);
    g.lineTo(-w / 4, h / 2 - 5);
    g.lineTo(-w / 2, h / 2);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(30,18,60,.5)';
  g.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(-w / 2 + (w * i) / 4, -h / 2 + 8);
    g.lineTo(-w / 2 + (w * i) / 4, h / 2 - 8);
    g.stroke();
  }
  g.restore();
}

// Upside-down spires of a palace, hanging far off in the void.
function spire(g, x, top, w, h, color, windows) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - w / 2, top);
  g.lineTo(x + w / 2, top);
  g.lineTo(x + w * 0.3, top + h * 0.5);
  g.lineTo(x, top + h);
  g.lineTo(x - w * 0.3, top + h * 0.5);
  g.closePath();
  g.fill();
  g.fillStyle = windows;
  for (let y = top + 12; y < top + h * 0.56; y += 16) g.fillRect(x - 1.5, y, 3, 7);
}

function driftBackdrop(g, view, r, left, top, wide, tall) {
  const sky = g.createLinearGradient(0, top, 0, H);
  sky.addColorStop(0, '#0a0418');
  sky.addColorStop(0.4, '#1f0b42');
  sky.addColorStop(0.72, '#3d1672');
  sky.addColorStop(1, '#6a2cb0');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);

  // Clouds of colour in the void.
  for (const [x, y, rad, color] of [
    [W * 0.15, 150, 300, 'rgba(120,50,200,.3)'],
    [W * 0.88, 260, 340, 'rgba(180,70,210,.2)'],
    [W * 0.5, 450, 420, 'rgba(150,80,240,.26)'],
    [W * 0.42, 40, 240, 'rgba(70,50,190,.22)'],
  ]) {
    const cloud = g.createRadialGradient(x, y, 0, x, y, rad);
    cloud.addColorStop(0, color);
    cloud.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cloud;
    g.fillRect(left, top, wide, tall);
  }
  for (let i = 0; i < wide / 8; i++) {
    g.fillStyle = `rgba(235,220,255,${0.2 + r() * 0.7})`;
    const size = r() < 0.12 ? 2.4 : 1.2;
    g.fillRect(left + r() * wide, top + r() * (tall * 0.8), size, size);
  }

  // VI's palace, far away and upside down, hanging out of the dark at the top.
  for (const [x, w, h] of [[120, 54, 170], [190, 34, 110], [58, 30, 96], [810, 60, 190], [880, 36, 120], [742, 30, 100], [-120, 44, 130], [W + 120, 44, 140]]) spire(g, x, top, w, h + (view.t - top), '#1a0a36', 'rgba(220,170,255,.55)');

  // The great ring behind the middle island: the eye of the place.
  const cx = W / 2;
  const cy = 262;
  const halo = g.createRadialGradient(cx, cy, 40, cx, cy, 250);
  halo.addColorStop(0, 'rgba(190,120,255,.42)');
  halo.addColorStop(0.55, 'rgba(120,60,220,.16)');
  halo.addColorStop(1, 'rgba(120,60,220,0)');
  g.fillStyle = halo;
  g.fillRect(cx - 260, cy - 260, 520, 520);
  for (const [rad, width, color] of [
    [176, 13, '#2a1250'],
    [176, 7, '#7a48c8'],
    [176, 2, '#e6d0ff'],
    [130, 3, 'rgba(199,156,255,.55)'],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.stroke();
  }
  // Runes around the ring, in shapes of our own.
  g.fillStyle = '#e6d0ff';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.26;
    g.save();
    g.translate(cx + Math.cos(a) * 153, cy + Math.sin(a) * 153);
    g.rotate(a + Math.PI / 2);
    g.fillRect(-1.2, -6, 2.4, 12);
    g.fillRect(-5, i % 2 ? -6 : 3, 10, 2.4);
    g.restore();
  }

  // Far rubble, dim and small, then nearer pieces of the old city that VI keeps in the air.
  for (let i = 0; i < 26; i++) {
    const x = left + r() * wide;
    const y = 30 + r() * 420;
    const w = 8 + r() * 26;
    g.fillStyle = r() < 0.5 ? '#2a1454' : '#361b66';
    g.beginPath();
    rockShape(g, x, y, w, w * 0.5, r);
    g.fill();
  }
  for (const [x, y, w, h, tilt] of [[305, 100, 24, 72, 0.4], [655, 92, 22, 62, -0.5], [20, 130, 26, 80, -0.2], [940, 110, 26, 82, 0.3], [330, 470, 20, 54, 1], [640, 472, 22, 58, -1.1], [-70, 300, 26, 90, 0.2], [1030, 320, 26, 90, -0.3]]) brokenColumn(g, x, y, w, h, tilt);

  // Thin threads of her power, running from island to island around the ring.
  g.setLineDash([3, 7]);
  g.strokeStyle = 'rgba(214,179,255,.5)';
  g.lineWidth = 1.5;
  g.beginPath();
  for (const [x0, y0, x1, y1] of [[255, 345, 105, 270], [705, 345, 855, 270], [105, 270, 255, 195], [855, 270, 705, 195], [255, 195, 400, 120], [705, 195, 560, 120], [255, 345, 400, 420], [705, 345, 560, 420], [480, 270, 480, 420], [480, 270, 480, 120]]) {
    g.moveTo(x0, y0 + 14);
    g.lineTo(x1, y1 + 14);
  }
  g.stroke();
  g.setLineDash([]);

  // Calm over the middle, so the fighters stay the brightest things in it.
  g.fillStyle = 'rgba(10,3,24,.2)';
  g.fillRect(left, 40, wide, 430);
}

function islandPlatform(g, pl, r) {
  const { x, y, w } = pl;
  const depth = Math.min(62, 22 + w * 0.13);
  // Bits that have broken off and hang underneath.
  for (let i = 0; i < 3; i++) {
    const bx = x + w * (0.2 + i * 0.3) + (r() - 0.5) * 16;
    const by = y + depth + 10 + r() * 16;
    const size = 6 + r() * 7;
    outlined(g, '#2e1a56', () => rockShape(g, bx, by, size, size * 0.7, r), 1.6);
  }
  const rock = g.createLinearGradient(0, y, 0, y + depth);
  rock.addColorStop(0, '#5d4596');
  rock.addColorStop(1, '#22123f');
  outlined(g, rock, () => rockShape(g, x + 3, y + 2, w - 6, depth, r), 2.5);
  // Cracks that catch her light.
  g.strokeStyle = 'rgba(214,179,255,.55)';
  g.lineWidth = 1.4;
  for (let i = 0; i < w / 42; i++) {
    const cx = x + 18 + r() * (w - 36);
    g.beginPath();
    g.moveTo(cx, y + 12);
    g.lineTo(cx + (r() - 0.5) * 12, y + 19 + r() * 7);
    g.lineTo(cx + (r() - 0.5) * 16, y + 26 + r() * 10);
    g.stroke();
  }
  // Crystals growing from the underside.
  for (let i = 0; i < w / 60; i++) {
    const cx = x + w * 0.2 + r() * w * 0.6;
    g.save();
    g.translate(cx, y + depth * 0.55);
    g.scale(1, -1);
    crystal(g, 0, 0, 9 + r() * 9, (r() - 0.5) * 5, '#b98cf5');
    g.restore();
  }
  // The walkable top, the brightest line in the picture.
  const top = g.createLinearGradient(0, y - 1, 0, y + 11);
  top.addColorStop(0, '#fffaff');
  top.addColorStop(0.4, '#d9bcff');
  top.addColorStop(1, '#7c4cc8');
  outlined(g, top, () => g.roundRect(x, y - 1, w, 11, 5), 2.5);
  // Small crystals standing at each end, not in the way of anyone's feet.
  crystal(g, x + 9, y, 15, -2, '#c79cff');
  crystal(g, x + w - 9, y, 17, 2, '#c79cff');
  crystal(g, x + 19, y, 8, 1, '#e6d0ff');
}

// ---------- Hidden Dojo: a ninja hideout over still water, at night ----------

function bamboo(g, x, top, bottom, w, color, joint) {
  g.fillStyle = color;
  g.fillRect(x, top, w, bottom - top);
  g.fillStyle = joint;
  for (let y = top + ((x * 7) % 40); y < bottom; y += 42) g.fillRect(x - 0.8, y, w + 1.6, 2.4);
}

// A curved roof with turned-up corners, seen from the side.
function roof(g, x, y, w, h, fill) {
  outlined(g, fill, () => {
    g.moveTo(x - 14, y - 7);
    g.quadraticCurveTo(x + 2, y + 1, x + w * 0.16, y - h * 0.5);
    g.quadraticCurveTo(x + w / 2, y - h * 1.3, x + w * 0.84, y - h * 0.5);
    g.quadraticCurveTo(x + w - 2, y + 1, x + w + 14, y - 7);
    g.quadraticCurveTo(x + w / 2, y + 8, x - 14, y - 7);
    g.closePath();
  }, 2.5);
}

function lantern(g, x, y, size) {
  g.fillStyle = 'rgba(255,170,70,.16)';
  g.beginPath();
  g.arc(x, y, size * 3, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(x, y - size * 2.2);
  g.lineTo(x, y - size);
  g.stroke();
  outlined(g, '#d8341f', () => g.ellipse(x, y, size, size * 1.15, 0, 0, Math.PI * 2), 2);
  g.fillStyle = '#ffb648';
  g.beginPath();
  g.ellipse(x, y, size * 0.5, size * 0.95, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = INK;
  g.fillRect(x - size * 0.55, y - size * 1.22, size * 1.1, size * 0.28);
  g.fillRect(x - size * 0.55, y + size * 0.94, size * 1.1, size * 0.28);
}

// A lit paper window, seen in the wall behind the fighting.
function litWindow(g, x, y, w, h) {
  const glow = g.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, '#e8b35e');
  glow.addColorStop(1, '#b57a32');
  g.fillStyle = glow;
  g.fillRect(x, y, w, h);
  g.strokeStyle = '#3a2412';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i <= 4; i++) {
    g.moveTo(x + (w * i) / 4, y);
    g.lineTo(x + (w * i) / 4, y + h);
  }
  for (let i = 0; i <= 3; i++) {
    g.moveTo(x, y + (h * i) / 3);
    g.lineTo(x + w, y + (h * i) / 3);
  }
  g.stroke();
}

function dojoBackdrop(g, view, r, left, top, wide, tall, map) {
  const sky = g.createLinearGradient(0, top, 0, H);
  sky.addColorStop(0, '#060a1c');
  sky.addColorStop(0.5, '#142440');
  sky.addColorStop(0.82, '#274a62');
  sky.addColorStop(1, '#3d6b7e');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);
  for (let i = 0; i < wide / 14; i++) {
    g.fillStyle = `rgba(225,235,255,${0.2 + r() * 0.6})`;
    g.fillRect(left + r() * wide, top + r() * 200, 1.4, 1.4);
  }

  // A pale moon with a haze round it, off to one side, and thin bars of cloud over it.
  const mx = 618;
  const my = 66;
  const haze = g.createRadialGradient(mx, my, 40, mx, my, 210);
  haze.addColorStop(0, 'rgba(230,240,255,.3)');
  haze.addColorStop(1, 'rgba(230,240,255,0)');
  g.fillStyle = haze;
  g.fillRect(mx - 210, my - 210, 420, 420);
  g.fillStyle = '#f2f1dc';
  g.beginPath();
  g.arc(mx, my, 48, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(190,195,180,.5)';
  for (const [x, y, s] of [[-14, -12, 9], [11, 6, 13], [-17, 17, 6], [20, -20, 5]]) {
    g.beginPath();
    g.arc(mx + x, my + y, s, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = 'rgba(16,28,54,.82)';
  for (const [x, y, w, h] of [[mx - 96, my + 20, 170, 5], [mx - 40, my + 32, 150, 4], [mx - 130, my - 18, 100, 4], [300, 60, 150, 5], [250, 76, 120, 4]]) {
    g.beginPath();
    g.roundRect(x, y, w, h, h / 2);
    g.fill();
  }

  // Layered mountains fading into the mist.
  for (const [base, peak, color] of [
    [330, 150, '#1c3350'],
    [390, 110, '#16293f'],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left, H + SHAKE_ROOM);
    let x = left;
    while (x < left + wide + 120) {
      const rise = base - peak * (0.35 + r() * 0.65);
      g.lineTo(x + 60, rise);
      g.lineTo(x + 120, base - r() * 20);
      x += 120;
    }
    g.lineTo(x, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }

  // Bamboo groves to either side, deep then nearer.
  for (const [count, w, color, joint] of [
    [46, 6, '#16343c', '#0e252c'],
    [30, 9, '#1b4a44', '#113430'],
  ]) {
    for (let i = 0; i < count; i++) {
      const side = i % 2;
      const x = side ? W * 0.72 + r() * (left + wide - W * 0.72) : left + r() * (W * 0.28 - left);
      bamboo(g, x, top, H + SHAKE_ROOM, w, color, joint);
      if (r() < 0.7) {
        g.fillStyle = color;
        for (let k = 0; k < 4; k++) {
          const ly = 40 + r() * 340;
          g.beginPath();
          g.ellipse(x + (side ? -13 : 13), ly, 14, 3, side ? 0.4 : -0.4, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  }

  // A red gate standing in the water, far behind the middle of the arena.
  const gx = W / 2;
  outlined(g, '#6e1a14', () => g.roundRect(gx - 118, 318, 16, 180, 3), 2);
  outlined(g, '#6e1a14', () => g.roundRect(gx + 102, 318, 16, 180, 3), 2);
  outlined(g, '#7e201a', () => g.roundRect(gx - 136, 344, 272, 11, 3), 2);
  outlined(g, '#8a241c', () => {
    g.moveTo(gx - 160, 304);
    g.quadraticCurveTo(gx, 322, gx + 160, 304);
    g.lineTo(gx + 150, 324);
    g.quadraticCurveTo(gx, 338, gx - 150, 324);
    g.closePath();
  }, 2);

  // The hideout: dark timber walls behind every floor, with lit paper windows in them, and pillars between the rows.
  const { platforms: floors } = map;
  const wall = '#1f1a22';
  const blocks = [
    [50, 345, 280, 75],
    [630, 345, 280, 75],
    [240, 195, 480, 75],
    [110, 120, 170, 75],
    [680, 120, 170, 75],
  ];
  for (const [x, y, w, h] of blocks) {
    g.fillStyle = wall;
    g.fillRect(x + 8, y, w - 16, h);
    g.fillStyle = 'rgba(70,52,40,.5)';
    for (let bx = x + 14; bx < x + w - 10; bx += 11) g.fillRect(bx, y, 1.6, h);
    const panes = Math.floor((w - 24) / 66);
    for (let i = 0; i < panes; i++) litWindow(g, x + 20 + i * ((w - 40) / panes), y + 16, 44, 40);
  }
  for (const [x, y0, y1] of [[120, 345, 495], [260, 345, 495], [700, 345, 495], [840, 345, 495], [300, 270, 495], [660, 270, 495], [160, 195, 345], [800, 195, 345]]) {
    const side = g.createLinearGradient(x, 0, x + 12, 0);
    side.addColorStop(0, '#2a1a12');
    side.addColorStop(0.5, '#5c3a22');
    side.addColorStop(1, '#22150e');
    g.fillStyle = side;
    g.fillRect(x, y0, 12, y1 - y0);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.strokeRect(x, y0, 12, y1 - y0);
  }

  // The little hall at the summit, under its own roof.
  g.fillStyle = wall;
  g.fillRect(388, 72, 184, 48);
  litWindow(g, 420, 80, 120, 32);
  for (const x of [380, 568]) {
    g.fillStyle = '#5c3a22';
    g.fillRect(x, 66, 12, 54);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.strokeRect(x, 66, 12, 54);
  }

  // Curved tile roofs over the two high wings and the summit.
  for (const pl of floors.filter((f) => f.y === 195)) roof(g, pl.x, pl.y - 66, pl.w, 26, '#28344c');
  roof(g, 376, 74, 208, 30, '#2e3c58');
  outlined(g, GOLD, () => g.arc(480, 46, 5, 0, Math.PI * 2), 1.8);

  // Lanterns under the eaves.
  for (const [x, y] of [[300, 300], [660, 300], [480, 300], [176, 228], [784, 228], [176, 376], [784, 376], [480, 450]]) lantern(g, x, y, 8);

  // A clan banner of our own: a white circle on deep red.
  for (const x of [196, 764]) {
    outlined(g, '#7a1626', () => {
      g.moveTo(x - 20, 124);
      g.lineTo(x + 20, 124);
      g.lineTo(x + 20, 182);
      g.lineTo(x, 172);
      g.lineTo(x - 20, 182);
      g.closePath();
    }, 2);
    g.strokeStyle = '#f7ecd2';
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(x, 146, 10, 0.4, Math.PI * 1.9);
    g.stroke();
  }

  // The sliding doors, standing on their floors.
  for (const d of map.doors) slidingDoor(g, d.x, d.y);

  // Mist along the water.
  const mist = g.createLinearGradient(0, 400, 0, 495);
  mist.addColorStop(0, 'rgba(180,215,225,0)');
  mist.addColorStop(1, 'rgba(180,215,225,.2)');
  g.fillStyle = mist;
  g.fillRect(left, 400, wide, 95);
}

// A tall sliding door, standing a little open, with warm light behind it.
function slidingDoor(g, x, y) {
  const w = 42;
  const h = 62;
  outlined(g, '#3e2614', () => g.roundRect(x - w / 2 - 5, y - h - 7, w + 10, h + 7, 3), 2.5);
  const light = g.createLinearGradient(0, y - h, 0, y);
  light.addColorStop(0, '#ffe2a0');
  light.addColorStop(1, '#ffb648');
  g.fillStyle = light;
  g.fillRect(x - w / 2, y - h, w, h);
  // The panel, slid partway across the light.
  g.fillStyle = '#f7ecd2';
  g.fillRect(x - w / 2, y - h, w * 0.58, h);
  g.strokeStyle = '#3e2614';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let i = 0; i <= 3; i++) {
    g.moveTo(x - w / 2 + (w * 0.58 * i) / 3, y - h);
    g.lineTo(x - w / 2 + (w * 0.58 * i) / 3, y);
  }
  for (let i = 1; i < 4; i++) {
    g.moveTo(x - w / 2, y - h + (h * i) / 4);
    g.lineTo(x - w / 2 + w * 0.58, y - h + (h * i) / 4);
  }
  g.stroke();
  // Lintel with the clan's mark, so a door reads as a door from across the arena.
  outlined(g, '#7e201a', () => g.roundRect(x - w / 2 - 9, y - h - 13, w + 18, 9, 3), 2);
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(x, y - h - 8.5, 2.6, 0, Math.PI * 2);
  g.fill();
}

function dojoPlatform(g, pl, r) {
  const { x, y, w } = pl;
  const depth = 24;
  // A red-lacquered beam underneath, with blue roof tiles curling along its lower edge.
  const beam = g.createLinearGradient(0, y, 0, y + depth);
  beam.addColorStop(0, '#9c2a1c');
  beam.addColorStop(1, '#4e120c');
  outlined(g, beam, () => {
    g.moveTo(x - 6, y + 6);
    g.lineTo(x + w + 6, y + 6);
    g.lineTo(x + w - 4, y + depth);
    g.lineTo(x + 4, y + depth);
    g.closePath();
  }, 2.5);
  for (let tx = x + 4; tx < x + w - 6; tx += 15) {
    outlined(g, tx % 2 ? '#3a4d6e' : '#2e3f5c', () => g.arc(tx + 7, y + depth, 7, 0, Math.PI), 1.6);
  }
  // Gold studs along the beam.
  g.fillStyle = GOLD;
  for (let sx = x + 14; sx < x + w - 8; sx += 34) {
    g.beginPath();
    g.arc(sx, y + 14, 1.8, 0, Math.PI * 2);
    g.fill();
  }
  // Dark polished boards on top, with their seams.
  const board = g.createLinearGradient(0, y, 0, y + 10);
  board.addColorStop(0, CREAM);
  board.addColorStop(0.35, '#e0b878');
  board.addColorStop(1, '#8a5a30');
  outlined(g, board, () => g.roundRect(x - 3, y - 1, w + 6, 10, 3), 2.5);
  g.strokeStyle = 'rgba(60,32,12,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let bx = x + 12 + r() * 20; bx < x + w - 6; bx += 30 + r() * 26) {
    g.moveTo(bx, y + 2);
    g.lineTo(bx, y + 8);
  }
  g.stroke();
  // Turned-up gold ends, like the corners of a temple roof.
  for (const dir of [-1, 1]) {
    const ex = dir < 0 ? x - 4 : x + w + 4;
    outlined(g, GOLD, () => {
      g.moveTo(ex, y + 1);
      g.quadraticCurveTo(ex + dir * 9, y + 2, ex + dir * 10, y - 8);
      g.quadraticCurveTo(ex + dir * 4, y - 3, ex - dir * 2, y + 8);
      g.closePath();
    }, 1.8);
  }
}

// A paper screen on a wooden frame. Each stage shows more holes, and the last is only the bare frame.
const screenSprite = (hp) =>
  sprite(`screen${hp}`, [-SCREEN_W / 2 - 6, -SCREEN_H - 6, SCREEN_W + 12, SCREEN_H + 8], (g) => {
    const half = SCREEN_W / 2;
    if (hp > 0) {
      const paper = g.createLinearGradient(-half, 0, half, 0);
      paper.addColorStop(0, '#d8c79f');
      paper.addColorStop(0.5, '#fbf3dc');
      paper.addColorStop(1, '#d8c79f');
      g.fillStyle = paper;
      g.fillRect(-half, -SCREEN_H, SCREEN_W, SCREEN_H);
      // Tears and scorch marks as it takes shots.
      g.fillStyle = 'rgba(20,18,26,.9)';
      if (hp < SCREEN_HP) {
        g.beginPath();
        g.moveTo(-half, -44);
        g.lineTo(2, -39);
        g.lineTo(-3, -33);
        g.lineTo(-half, -30);
        g.closePath();
        g.fill();
      }
      if (hp < SCREEN_HP - 1) {
        g.beginPath();
        g.moveTo(half, -22);
        g.lineTo(-2, -19);
        g.lineTo(3, -11);
        g.lineTo(half, -8);
        g.closePath();
        g.fill();
      }
    }
    // The frame and its crosspieces are always there.
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.strokeRect(-half, -SCREEN_H, SCREEN_W, SCREEN_H);
    g.strokeStyle = '#5c3a22';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -SCREEN_H);
    g.lineTo(0, 0);
    for (let i = 1; i < 5; i++) {
      g.moveTo(-half, -SCREEN_H + (SCREEN_H * i) / 5);
      g.lineTo(half, -SCREEN_H + (SCREEN_H * i) / 5);
    }
    g.stroke();
    outlined(g, '#6e4426', () => g.roundRect(-half - 3, -SCREEN_H - 4, SCREEN_W + 6, 5, 1.5), 1.8);
    outlined(g, '#6e4426', () => g.roundRect(-half - 3, -2.5, SCREEN_W + 6, 4, 1.5), 1.8);
  });

export function drawScreens(g, map, hps) {
  const screens = MAPS[map].screens;
  if (!screens) return;
  for (let i = 0; i < screens.length; i++) stamp(g, screenSprite(Math.max(0, Math.ceil(hps?.[i] ?? SCREEN_HP))), screens[i].x, screens[i].y);
}

// view = the part of the world on screen: l, t, w, h. It always covers the whole arena, and more on wide screens.
// bare: the grove without its slabs, for Bourbon's entrance, which draws them itself.
// Arena pictures handed in from outside (`setArenaBake`), for maps whose art can't be imported here.
const BAKES = {};
export const setArenaBake = (map, fn) => (BAKES[map] = fn);
// A map whose bake leaves its live pieces out (The Bell Loft's bell, headstock and web) hands in a still of them for its thumbnail.
const THUMBS = {};
export const setArenaThumb = (map, fn) => (THUMBS[map] = fn);
export function bakeArena(view, q, map = 0, bare = false) {
  split = null;
  const c = document.createElement('canvas');
  c.width = Math.round((view.w + SHAKE_ROOM * 2) * q);
  c.height = Math.round((view.h + SHAKE_ROOM * 2) * q);
  const g = c.getContext('2d', { alpha: !!BAKES[map]?.clear });
  g.scale(q, q);
  g.translate(SHAKE_ROOM - view.l, SHAKE_ROOM - view.t);
  const r = seeded(4217 + map * 991);
  const left = view.l - SHAKE_ROOM;
  const top = view.t - SHAKE_ROOM;
  const wide = view.w + SHAKE_ROOM * 2;
  const tall = view.h + SHAKE_ROOM * 2;
  const { platforms } = MAPS[map];
  if (map === 1) {
    forestBackdrop(g, view, r, left, top, wide, tall);
    forestFrame(g, platforms, r);
    for (const pl of platforms) logPlatform(g, pl, r);
  } else if (map === 2) {
    sunBackdrop(g, view, r, left, top, wide, tall, platforms);
    for (const pl of platforms) stepPlatform(g, pl);
  } else if (map === 3) {
    driftBackdrop(g, view, r, left, top, wide, tall);
    for (const pl of platforms) islandPlatform(g, pl, r);
  } else if (map === 4) {
    dojoBackdrop(g, view, r, left, top, wide, tall, MAPS[map]);
    for (const pl of platforms) dojoPlatform(g, pl, r);
  } else if (map === 5) {
    hollowBackdrop(g, view, r, left, top, wide, tall);
    // Emman's hollow is the mountain's foot now: rock rising out of the fog, the same as the road after it. Nov 15 ("triple A", like
    // Area 3): the main floor a whole cliff, the rest floating ledges with turf on top; props first so the floors cover their feet,
    // then each prop's shadow.
    for (const d of HOLLOW_DRESS) stampProp(g, d);
    for (const pl of platforms) stamp(g, ledgeSprite(pl === platforms[0] ? { ...pl, tower: 1 } : pl, HOLLOW_MAP));
    for (const d of HOLLOW_DRESS) if (SHADOW_OF[d.k]) drawFootShadow(g, d.x + SHADOW_OF[d.k][1], d.y, SHADOW_OF[d.k][0]);
  } else if (map === 6) {
    groveBackdrop(g, view, r, left, top, wide, tall);
    // The same slab sprites Area 7 opens on and his entrance moves around, so they match exactly.
    if (!bare) for (const pl of platforms) stamp(g, ledgeSprite(pl, GROVE_MAP));
  } else if (map === 8) {
    // Nov 28: Rods' map is the Fishery (fishery.js, handed in by client.js); the old grotto stays for anything without it.
    if (BAKES[map]) BAKES[map](g, view, left, top, wide, tall, bare);
    else grottoArena(g, view, r, left, top, wide, tall, platforms);
  } else if (map === 9) {
    // Nov 30: Shade's fight is the Shroud Hall (shroud.js, handed in by client.js); the old cave stays for anything without it.
    if (BAKES[map]) BAKES[map](g, view, left, top, wide, tall, bare);
    else hushArena(g, view, r, left, top, wide, tall, platforms);
  } else if (map === 10) {
    // Dec 5: William's fight in 2.5D (workbench.js, handed in by client.js); the old flat hall stays for anything without it.
    if (BAKES[map]) BAKES[map](g, view, left, top, wide, tall, bare);
    else workbenchArena(g, view, r, left, top, wide, tall, platforms);
  } else if (map === BAY_MAP) {
    mechBayArena(g, view, r, left, top, wide, tall, platforms);
  } else if (map === EAVES_MAP) {
    eavesArena(g, view, r, left, top, wide, tall, platforms, bare);
  } else if (map === RIG_MAP) {
    bakeRig(g, view, r, left, top, wide, tall);
  } else if (map === VOW_MAP) {
    bakeVow(g, view, r, left, top, wide, tall);
  } else if (map === VAULT_MAP) {
    bakeVault(g, view, r, left, top, wide, tall, platforms);
  } else if (map === SPEAK_MAP) {
    bakeSpeakeasy(g, view, r, left, top, wide, tall);
  } else if (map === KEN_RISE) {
    // Area 6, Ken's Rise (Nov 21): his old floors as the top of the Rise over Larchfall, lit (kenrise.js).
    bakeKenRise(g, view, left, top, wide, tall);
  } else if (map === KILL_PIT) {
    // Area 8, the Kill Pit (Nov 24): Hunter's Hollow's floors in Emman's dug pit past Rootwater, lit (killpit.js).
    bakeKillPit(g, view, left, top, wide, tall);
  } else if (map === MOSS_HALL && BAKES[map]) {
    // Area 10, Bourbon's Hall (Nov 26): Area 9's last hall, its floor torn up into the Grove's floors over a dark drop (mosshall.js,
    // handed in by client.js: importing it here closed an import loop through rootwater.js).
    BAKES[map](g, view, left, top, wide, tall, bare);
  } else if (map === BELL_LOFT && BAKES[map]) {
    // Tether's PvP map, The Bell Loft in 2.5D (Dec 14): Greenwood's floors in her burnt bell tower (belloft.js, handed in by client.js).
    BAKES[map](g, view, left, top, wide, tall, bare);
  } else if (map !== 7 && BAKES[map]) {
    // Dec 13: a map whose whole picture is handed in (Seedea's Tide Steps, tidesteps.js; Dec 14, Vesper's Rose Window, rosewindow.js).
    BAKES[map](g, view, left, top, wide, tall, bare);
  } else if (map === 7) {
    dawnBackdrop(g, view, r, left, top, wide, tall, view.l + view.w * SUN_ACROSS);
    ridgeCliffs(g, r, left, wide);
    // The spire under the top middle shelf goes first, then the wide rock under the main floor in front of it.
    rockTower(g, platforms[4], r, 0.7);
    rockTower(g, platforms[0], r, 1);
    for (const pl of platforms) rockLedge(g, pl, r);
  } else {
    forgeBackdrop(g, view, r, left, top, wide, tall, platforms);
    for (const pl of platforms) platform(g, pl, r);
  }
  return c;
}

// A small picture of a map for the map tab, hazard and all. Drawn once.
export function drawMapThumb(canvas, map) {
  const box = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(box.width));
  canvas.height = Math.max(1, Math.round(box.height));
  const view = { l: -70, t: 0, w: 1100, h: 540 };
  const q = Math.max(canvas.width / view.w, canvas.height / view.h);
  const g = canvas.getContext('2d');
  g.drawImage(bakeArena(view, Math.min(1, q * 2), map), (canvas.width - (view.w + SHAKE_ROOM * 2) * q) / 2, canvas.height - (view.h + SHAKE_ROOM * 2) * q, (view.w + SHAKE_ROOM * 2) * q, (view.h + SHAKE_ROOM * 2) * q);
  g.fillStyle = HAZARD_THUMB[map];
  g.fillRect(0, (LAVA_Y + SHAKE_ROOM) * q + (canvas.height - (view.h + SHAKE_ROOM * 2) * q), canvas.width, canvas.height);
  if (THUMBS[map]) {
    g.save();
    g.translate((canvas.width - (view.w + SHAKE_ROOM * 2) * q) / 2 + (SHAKE_ROOM - view.l) * q, canvas.height - (view.h + SHAKE_ROOM * 2) * q + (SHAKE_ROOM - view.t) * q);
    g.scale(q, q);
    THUMBS[map](g);
    g.restore();
  }
  if (MAPS[map].screens) {
    g.save();
    g.translate((canvas.width - (view.w + SHAKE_ROOM * 2) * q) / 2 + (SHAKE_ROOM - view.l) * q, canvas.height - (view.h + SHAKE_ROOM * 2) * q + (SHAKE_ROOM - view.t) * q);
    g.scale(q, q);
    drawScreens(g, map);
    g.restore();
  }
}

// ---------- Hunter's Hollow: pine forest on the mountain's lower slopes, in the morning, over valley fog (Adrian, Nov 6: pine, not autumn) ----------

// A jagged line of far pines, filled down to the floor.
function pineLine(g, r, left, wide, base, height, step, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(left, H + SHAKE_ROOM);
  g.lineTo(left, base);
  for (let x = left; x < left + wide + step; ) {
    const across = step * (0.55 + r() * 0.9);
    const tall = height * (0.55 + r() * 0.6);
    g.lineTo(x + across * 0.5, base - tall);
    g.lineTo(x + across * 0.5 + across * 0.08, base - tall * 0.7);
    g.lineTo(x + across, base - tall * 0.12);
    x += across;
  }
  g.lineTo(left + wide + step, H + SHAKE_ROOM);
  g.closePath();
  g.fill();
}

// One tall pine: a straight trunk and tiers of drooping boughs narrowing to a spike, lit from the right where the sun is.
function tallPine(g, r, x, base, h, w, c) {
  const top = base - h;
  const bark = g.createLinearGradient(x - w * 0.07, 0, x + w * 0.07, 0);
  bark.addColorStop(0, c.bark[1]);
  bark.addColorStop(0.65, c.bark[0]);
  bark.addColorStop(1, c.bark[1]);
  g.fillStyle = bark;
  g.fillRect(x - w * 0.055, top + h * 0.08, w * 0.11, h * 0.92 + SHAKE_ROOM);
  const tiers = Math.max(6, Math.round(h / 30));
  for (let i = 0; i < tiers; i++) {
    const u = (i + 1) / tiers;
    const y = top + u * h * 0.86;
    const half = w * 0.5 * (0.14 + u * 0.86) * (0.88 + r() * 0.24);
    const drop = ((h * 0.86) / tiers) * 1.75;
    const bough = () => {
      g.beginPath();
      g.moveTo(x, y - drop);
      g.quadraticCurveTo(x + half * 0.55, y - drop * 0.35, x + half, y + drop * 0.22);
      for (let k = 1; k < 10; k++) {
        const px = x + half - (2 * half * k) / 10;
        g.lineTo(px, y + (k % 2 ? -drop * 0.04 : drop * 0.16) + r() * 2.5);
      }
      g.lineTo(x - half, y + drop * 0.22);
      g.quadraticCurveTo(x - half * 0.55, y - drop * 0.35, x, y - drop);
      g.closePath();
    };
    g.fillStyle = c.dark;
    bough();
    g.fill();
    // The sunlit right-hand side of each tier.
    g.save();
    bough();
    g.clip();
    g.fillStyle = c.lit;
    g.beginPath();
    g.moveTo(x + half * 0.08, y - drop);
    g.lineTo(x + half * 1.1, y + drop * 0.3);
    g.lineTo(x + half * 0.3, y + drop * 0.05);
    g.closePath();
    g.fill();
    g.restore();
  }
}

// A deer, side on, head down to graze or up and listening. Flat colour: they're far away.
function deer(g, x, y, s, f, up, color, antlers) {
  g.save();
  g.translate(x, y);
  g.scale(f * s, s);
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.beginPath();
  g.ellipse(0, -16, 13, 6.5, 0, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 2.6;
  g.beginPath();
  for (const [lx, bend] of [[-9, -1.5], [-6, 1], [7, -1], [10, 1.2]]) {
    g.moveTo(lx, -13);
    g.lineTo(lx + bend, -1);
  }
  g.stroke();
  // Neck and head.
  g.lineWidth = 4.2;
  g.beginPath();
  g.moveTo(10, -19);
  g.lineTo(up ? 15 : 17, up ? -31 : -9);
  g.stroke();
  g.beginPath();
  g.ellipse(up ? 18 : 19, up ? -32 : -6, 4.6, 2.6, up ? 0.3 : 1.2, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(up ? 14 : 16, up ? -35 : -10);
  g.lineTo(up ? 12 : 13, up ? -40 : -14);
  g.moveTo(-13, -18);
  g.lineTo(-16, -21);
  g.stroke();
  if (antlers) {
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(16, -35);
    g.lineTo(13, -50);
    g.lineTo(8, -56);
    g.moveTo(14, -44);
    g.lineTo(20, -50);
    g.moveTo(13, -50);
    g.lineTo(16, -58);
    g.moveTo(18, -35);
    g.lineTo(22, -48);
    g.lineTo(27, -53);
    g.moveTo(21, -44);
    g.lineTo(15, -51);
    g.stroke();
  }
  g.restore();
}

// A hawk turning high up, wings spread.
function hawk(g, x, y, s, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - 22 * s, y - 3 * s);
  g.quadraticCurveTo(x - 10 * s, y - 7 * s, x - 2 * s, y);
  g.lineTo(x, y + 6 * s);
  g.lineTo(x + 2 * s, y);
  g.quadraticCurveTo(x + 10 * s, y - 7 * s, x + 22 * s, y - 3 * s);
  g.quadraticCurveTo(x + 10 * s, y - 1 * s, x + 2 * s, y + 3 * s);
  g.lineTo(x - 2 * s, y + 3 * s);
  g.quadraticCurveTo(x - 10 * s, y - 1 * s, x - 22 * s, y - 3 * s);
  g.fill();
}

// An owl asleep on a bough, eyes shut against the morning.
function owl(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  outlined(g, '#5b4a3a', () => g.ellipse(0, -11, 7.5, 11, 0, 0, Math.PI * 2), 1.6);
  g.fillStyle = '#c9b89a';
  g.beginPath();
  g.ellipse(0, -7, 4.6, 6.5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#5b4a3a';
  g.beginPath();
  g.moveTo(-7, -18);
  g.lineTo(-5, -25);
  g.lineTo(-2, -19);
  g.moveTo(7, -18);
  g.lineTo(5, -25);
  g.lineTo(2, -19);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-5, -16);
  g.quadraticCurveTo(-3, -14.5, -1.5, -16);
  g.moveTo(1.5, -16);
  g.quadraticCurveTo(3, -14.5, 5, -16);
  g.stroke();
  g.restore();
}

// A hunter's tree stand: a little deck of sawn boards high on a trunk, with a ladder of pegs and a railing. Emman watched the hollow from here.
function treeStand(g, x, base, deck) {
  g.strokeStyle = '#13201a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - 12, base);
  g.lineTo(x - 12, deck);
  g.moveTo(x + 2, base);
  g.lineTo(x + 2, deck);
  for (let y = base - 16; y > deck; y -= 18) {
    g.moveTo(x - 12, y);
    g.lineTo(x + 2, y);
  }
  g.stroke();
  g.fillStyle = '#1d2b23';
  g.fillRect(x - 30, deck - 6, 64, 8);
  g.strokeStyle = '#1a2820';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - 28, deck - 6);
  g.lineTo(x - 28, deck - 30);
  g.lineTo(x + 32, deck - 30);
  g.lineTo(x + 32, deck - 6);
  g.moveTo(x - 30, deck + 2);
  g.lineTo(x - 6, deck + 26);
  g.moveTo(x + 34, deck + 2);
  g.lineTo(x + 10, deck + 26);
  g.stroke();
  // A hide thrown over the rail.
  g.fillStyle = '#2e3226';
  g.beginPath();
  g.moveTo(x + 4, deck - 30);
  g.lineTo(x + 26, deck - 30);
  g.lineTo(x + 24, deck - 12);
  g.quadraticCurveTo(x + 15, deck - 8, x + 6, deck - 13);
  g.closePath();
  g.fill();
}

const NEAR_PINE = { bark: ['#6a4630', '#1c120c'], dark: '#0d211a', lit: '#24503a' };
const MID_PINE = { bark: ['#4b3a30', '#1d1814'], dark: '#183a30', lit: '#2f6249' };

// The morning sun, up over the right of the picture, so the light comes through the trees from there.
function hollowBackdrop(g, view, r, left, top, wide, tall) {
  const sky = g.createLinearGradient(0, top, 0, H);
  sky.addColorStop(0, '#0e2733');
  sky.addColorStop(0.28, '#2f5a66');
  sky.addColorStop(0.52, '#8fb0a6');
  sky.addColorStop(0.7, '#e6dfb2');
  sky.addColorStop(1, '#c9cfa6');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);
  const sunX = left + Math.min(wide, view.w + SHAKE_ROOM * 2) * 0.76;
  const glow = g.createRadialGradient(sunX, 70, 8, sunX, 70, 420);
  glow.addColorStop(0, 'rgba(255,248,214,.9)');
  glow.addColorStop(0.25, 'rgba(255,236,180,.35)');
  glow.addColorStop(1, 'rgba(255,236,180,0)');
  g.fillStyle = glow;
  g.fillRect(left, top, wide, tall);

  // The mountain you came down, far off and pale with distance.
  for (let x = left - 200; x < left + wide; x += 260 + r() * 220) peak(g, r, x, 360, 360 + r() * 200, 170 + r() * 90, sunX, '#c7d2cc', '#8ea2a6', '#f6f7f0');
  g.fillStyle = 'rgba(214,226,206,.42)';
  g.fillRect(left, 250, wide, 130);
  for (let i = 0; i < wide / 900; i++) hawk(g, left + r() * wide, view.t + 60 + r() * 90, 0.8 + r() * 0.4, 'rgba(30,44,46,.75)');

  // Forest over forest down the slopes, each row nearer and darker, with fog lying between them.
  pineLine(g, r, left, wide, 372, 70, 16, '#7b9a8e');
  g.fillStyle = 'rgba(230,236,214,.32)';
  for (let x = left; x < left + wide; x += 230) {
    g.beginPath();
    g.ellipse(x + r() * 120, 372 + r() * 14, 200, 16, 0, 0, Math.PI * 2);
    g.fill();
  }
  pineLine(g, r, left, wide, 404, 96, 22, '#557a6d');
  // A meadow catching the sun, with deer on it and a bull elk on watch.
  for (let x = left + 120 + r() * 300; x < left + wide; x += 700 + r() * 600) {
    const mw = 150 + r() * 120;
    g.fillStyle = '#9fae76';
    g.beginPath();
    g.ellipse(x, 404, mw, 13, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = '#b9c27f';
    g.fillRect(x - mw * 0.7, 400, mw * 1.4, 2);
    deer(g, x - mw * 0.35, 404, 0.62, 1, false, '#3b4a36', false);
    deer(g, x + mw * 0.1, 404, 0.58, -1, true, '#3b4a36', false);
    if (r() < 0.6) deer(g, x + mw * 0.55, 404, 0.74, -1, true, '#2e3a2c', true);
  }
  g.fillStyle = 'rgba(226,232,208,.28)';
  for (let x = left; x < left + wide; x += 260) {
    g.beginPath();
    g.ellipse(x + r() * 130, 412 + r() * 18, 210, 18, 0, 0, Math.PI * 2);
    g.fill();
  }
  pineLine(g, r, left, wide, 446, 130, 30, '#33584b');

  // Shafts of light slanting in from the sun's side.
  for (let x = left + r() * 200; x < left + wide; x += 180 + r() * 260) {
    const beam = g.createLinearGradient(x, view.t, x - 160, 470);
    beam.addColorStop(0, 'rgba(255,246,206,.16)');
    beam.addColorStop(1, 'rgba(255,246,206,0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(x, view.t - 10);
    g.lineTo(x + 30 + r() * 40, view.t - 10);
    g.lineTo(x - 120, 480);
    g.lineTo(x - 190 - r() * 40, 480);
    g.closePath();
    g.fill();
  }

  // The middle row of tall pines, then the great near ones that run off the top of the picture.
  for (let x = left - 30 + r() * 60; x < left + wide + 60; x += 120 + r() * 140) tallPine(g, r, x, 480, 250 + r() * 90, 70 + r() * 30, MID_PINE);
  g.fillStyle = 'rgba(214,224,200,.16)';
  g.fillRect(left, 300, wide, 200);
  let stand = left + 260 + r() * 200;
  for (let x = left - 60 + r() * 80; x < left + wide + 80; x += 230 + r() * 240) {
    tallPine(g, r, x, 500, 560 + r() * 120, 120 + r() * 40, NEAR_PINE);
    if (x > stand) {
      treeStand(g, x + 12, 500, 130 + r() * 40);
      stand += 1400 + r() * 900;
    }
    if (r() < 0.22) owl(g, x - 30 - r() * 20, 150 + r() * 120, 0.9);
  }
  // Ferns and saplings along the foot of the slope, fading into the fog.
  for (let x = left; x < left + wide; x += 24 + r() * 30) {
    const up = 18 + r() * 28;
    g.fillStyle = r() < 0.5 ? '#0f2a20' : '#173a2b';
    g.beginPath();
    g.moveTo(x - 12, 500);
    g.quadraticCurveTo(x - 4, 500 - up, x + (r() - 0.5) * 8, 500 - up - 6);
    g.quadraticCurveTo(x + 4, 500 - up, x + 12, 500);
    g.closePath();
    g.fill();
  }
}

// A hunter's walkway: sawn planks lashed to poles, nothing like the forest's mossy logs.
function plankPlatform(g, pl, r, posts = 30) {
  const { x, y, w } = pl;
  const depth = 14;
  const spots = w > 240 ? [x + 16, x + w / 2, x + w - 16] : [x + 16, x + w - 16];
  for (const px of spots) {
    outlined(g, '#3a2210', () => g.rect(px - 4.5, y + depth - 2, 9, posts), 2);
    g.fillStyle = 'rgba(255,220,160,.2)';
    g.fillRect(px - 2.5, y + depth, 2, posts - 4);
  }
  const wood = g.createLinearGradient(0, y, 0, y + depth);
  wood.addColorStop(0, '#c08a48');
  wood.addColorStop(1, '#6a3f1c');
  g.beginPath();
  g.roundRect(x, y, w, depth, 3);
  g.fillStyle = wood;
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(40,20,6,.75)';
  for (let px = x + 10 + r() * 12; px < x + w - 6; px += 16 + r() * 10) g.fillRect(px, y, 2, depth);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
  // What you stand on is the brightest line in the picture.
  g.fillStyle = '#f7e2ac';
  g.fillRect(x + 3, y + 1.2, w - 6, 2.6);
  // Rope lashings over each pole.
  for (const px of spots) {
    outlined(g, '#e6cf96', () => g.roundRect(px - 7, y + 2.5, 14, depth - 1, 2), 1.5);
    g.strokeStyle = 'rgba(90,60,20,.75)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const dy of [6, 9.5, 13]) {
      g.moveTo(px - 6, y + dy);
      g.lineTo(px + 6, y + dy);
    }
    g.stroke();
  }
}

// ---------- Bourbon's Grove: deep jungle, old stone, and moss over all of it ----------

// A shaggy edge of moss hanging down from a top line, which stays the brightest thing so you can see where to stand.
function mossDrape(g, x, y, w, r, deep = 9) {
  const fill = g.createLinearGradient(0, y, 0, y + deep + 6);
  fill.addColorStop(0, '#8ccf4c');
  fill.addColorStop(1, '#2f6b2a');
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  for (let px = x + w; px > x; ) {
    const across = Math.min(px - x, 7 + r() * 11);
    g.quadraticCurveTo(px - across / 2, y + deep * (0.5 + r() * 0.9) + 3, px - across, y + 3 + r() * 3);
    px -= across;
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = '#dcf79c';
  g.fillRect(x + 3, y + 1.1, w - 6, 2.6);
}

export function hangingVine(g, x, y, long, r) {
  const sway = (r() - 0.5) * 12;
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + sway, y + long / 2, x + sway * 0.4, y + long);
  g.stroke();
  g.strokeStyle = '#4f9a36';
  g.lineWidth = 1.5;
  g.stroke();
  g.fillStyle = '#6fb84a';
  for (let i = 8; i < long; i += 11 + r() * 8) {
    const t = i / long;
    g.beginPath();
    g.ellipse(x + sway * t * (2 - t) * 0.72 + (i % 2 ? 3 : -3), y + i, 3.1, 1.8, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
    g.fill();
  }
}

// Bourbon's land is marked with these: an old stone post, carved with his branching horns.
function paintIdol(g) {
  for (const dir of [-1, 1]) {
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(dir * 10, -96);
    g.lineTo(dir * 26, -124);
    g.moveTo(dir * 20, -112);
    g.lineTo(dir * 38, -114);
    g.moveTo(dir * 24, -120);
    g.lineTo(dir * 18, -136);
    g.stroke();
    g.strokeStyle = '#8c9384';
    g.lineWidth = 4.6;
    g.stroke();
    g.lineCap = 'butt';
  }
  const stone = g.createLinearGradient(-24, 0, 24, 0);
  stone.addColorStop(0, '#50594c');
  stone.addColorStop(0.45, '#a0a896');
  stone.addColorStop(1, '#3f473c');
  outlined(g, stone, () => {
    g.moveTo(-23, 0);
    g.lineTo(-18, -92);
    g.quadraticCurveTo(0, -106, 18, -92);
    g.lineTo(23, 0);
    g.closePath();
  });
  g.fillStyle = INK;
  for (const x of [-7, 7]) {
    g.beginPath();
    g.ellipse(x, -72, 3.4, 5.6, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(20,26,18,.7)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(-15, -50);
  g.lineTo(15, -50);
  g.moveTo(-17, -30);
  g.lineTo(17, -30);
  g.moveTo(-6, -24);
  g.lineTo(3, -8);
  g.stroke();
  const r = seeded(4411);
  mossDrape(g, -19, -98, 38, r, 15);
  mossDrape(g, -24, -7, 48, r, 4);
}

function paintBoulder(g) {
  const stone = g.createLinearGradient(0, -48, 0, 0);
  stone.addColorStop(0, '#8d9586');
  stone.addColorStop(1, '#3d453a');
  outlined(g, stone, () => {
    g.moveTo(-40, 0);
    g.quadraticCurveTo(-44, -30, -18, -42);
    g.quadraticCurveTo(10, -52, 30, -32);
    g.quadraticCurveTo(44, -16, 40, 0);
    g.closePath();
  });
  g.strokeStyle = 'rgba(20,26,18,.6)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-12, -14);
  g.lineTo(2, -24);
  g.lineTo(16, -14);
  g.stroke();
  // Moss laid over the top of it.
  g.fillStyle = '#5fa63c';
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-36, -22);
  g.quadraticCurveTo(-22, -44, 4, -47);
  g.quadraticCurveTo(26, -44, 36, -24);
  g.quadraticCurveTo(26, -18, 20, -27);
  g.quadraticCurveTo(10, -22, 2, -30);
  g.quadraticCurveTo(-8, -20, -16, -28);
  g.quadraticCurveTo(-28, -16, -36, -22);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(220,247,156,.55)';
  g.beginPath();
  g.ellipse(-4, -41, 15, 3, -0.1, 0, Math.PI * 2);
  g.fill();
}

function paintFern(g) {
  for (const [a, long, c] of [[-1.15, 30, '#2f7a30'], [1.15, 30, '#2f7a30'], [-0.62, 38, '#4f9a36'], [0.62, 38, '#4f9a36'], [0, 42, '#79bd48']]) {
    g.save();
    g.rotate(a);
    outlined(g, c, () => {
      g.moveTo(0, 0);
      g.quadraticCurveTo(-8, -long * 0.55, 0, -long);
      g.quadraticCurveTo(8, -long * 0.55, 0, 0);
      g.closePath();
    }, 1.6);
    g.strokeStyle = 'rgba(10,40,14,.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -3);
    g.lineTo(0, -long + 4);
    g.stroke();
    g.restore();
  }
}

// ---------- Area 6, Bourbon's cave (Nov 15, Adrian: a moss cave, his own and like no other area) ----------
// Lit by the moss itself, not the sky (Rods' grotto has the roof hole and the shaft): a green glow deep in the back, glowworm threads,
// glowing shelf fungus, his antler mark cut into the old stone, the grove's roots breaking through the roof. Every shape, colour and
// spot mine, unconfirmed.
export const MC_GLOW = '170,255,190';

// A stalactite (tip below the base) or stalagmite (tip above it), bent a little, round at the tip.
export function mcSpike(g, x, w, base, tip, fill, r) {
  const bend = (r() - 0.5) * w * 0.7;
  const k = 0.4 + r() * 0.25;
  const s = Math.sign(tip - base);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x - w, base - s * 4);
  g.quadraticCurveTo(x - w * 0.3 + bend * 0.5, base + (tip - base) * k, x + bend - 2.5, tip - s * 2);
  g.quadraticCurveTo(x + bend, tip + s * 2, x + bend + 2.5, tip - s * 2);
  g.quadraticCurveTo(x + w * 0.3 + bend * 0.5, base + (tip - base) * k, x + w, base - s * 4);
  g.closePath();
  g.fill();
}

// A column where a stalactite met a stalagmite long ago: wide at both ends, pinched where they joined.
export function mcColumn(g, x, w, top, bottom, fill, r) {
  const waist = top + (bottom - top) * (0.4 + r() * 0.25);
  const pinch = w * (0.22 + r() * 0.16);
  const a = (r() - 0.5) * w * 0.3;
  const b = (r() - 0.5) * w * 0.3;
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x - w, top);
  g.bezierCurveTo(x - w * 0.5 + a, top + (waist - top) * 0.6, x - pinch, waist - 40, x - pinch, waist);
  g.bezierCurveTo(x - pinch, waist + 40, x - w * 0.6 + b, bottom - (bottom - waist) * 0.5, x - w * 1.15, bottom);
  g.lineTo(x + w * 1.15, bottom);
  g.bezierCurveTo(x + w * 0.6 + b, bottom - (bottom - waist) * 0.5, x + pinch, waist + 40, x + pinch, waist);
  g.bezierCurveTo(x + pinch, waist - 40, x + w * 0.5 + a, top + (waist - top) * 0.6, x + w, top);
  g.closePath();
  g.fill();
}

// Moss hanging in a beard: a few thin strands from one spot, light at the tips.
export function mcBeard(g, x, y, long, r, dark = '#1f5a26', light = '#5fae3e') {
  const n = 3 + Math.floor(r() * 3);
  const strands = Array.from({ length: n }, () => [(r() - 0.5) * 9, long * (0.45 + r() * 0.55), (r() - 0.5) * 6]);
  g.lineCap = 'round';
  for (const [dx, len, sway] of strands) {
    for (const [c, lw] of [[dark, 2.6], [light, 1.1]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(x + dx * 0.4, y);
      g.quadraticCurveTo(x + dx + sway, y + len * 0.55, x + dx + sway * 0.4, y + len);
      g.stroke();
    }
    g.fillStyle = '#a6dc6a';
    g.fillRect(x + dx + sway * 0.4 - 0.7, y + len - 1, 1.4, 1.6);
  }
  g.lineCap = 'butt';
}

// A clump of moss draped over a bump of stone: lumpy on top, hanging in lobes underneath, lit along its top.
export function mcClump(g, x, y, w, fill, r) {
  const lobes = Array.from({ length: 3 + Math.floor(r() * 3) }, () => 3 + r() * 7);
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x - w, y + 2);
  g.bezierCurveTo(x - w, y - 7, x + w, y - 7, x + w, y + 2);
  lobes.forEach((d, i) => {
    const a = x + w - (2 * w * i) / lobes.length;
    const b = x + w - (2 * w * (i + 1)) / lobes.length;
    g.bezierCurveTo(a, y + 2 + d * 1.3, b, y + 2 + d * 1.3, b, y + 2);
  });
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(140,210,110,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x - w * 0.8, y - 2);
  g.bezierCurveTo(x - w * 0.5, y - 5.5, x + w * 0.5, y - 5.5, x + w * 0.8, y - 2);
  g.stroke();
}

// A glowworm's thread from the roof: beads of light down it, the brightest at the end.
export function mcGlowworm(g, x, y, long, r) {
  g.strokeStyle = `rgba(${MC_GLOW},.16)`;
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + long);
  g.stroke();
  for (let d = 6 + r() * 6; d < long - 4; d += 6 + r() * 9) {
    g.fillStyle = `rgba(${MC_GLOW},${(0.25 + (d / long) * 0.4).toFixed(2)})`;
    g.fillRect(x - 0.8, y + d, 1.6, 1.6);
  }
  const halo = g.createRadialGradient(x, y + long, 0, x, y + long, 9);
  halo.addColorStop(0, `rgba(${MC_GLOW},.45)`);
  halo.addColorStop(1, `rgba(${MC_GLOW},0)`);
  g.fillStyle = halo;
  g.fillRect(x - 9, y + long - 9, 18, 18);
  g.fillStyle = '#e4ffe8';
  g.beginPath();
  g.arc(x, y + long, 1.7, 0, Math.PI * 2);
  g.fill();
}

// The glowing shelf fungus is gone, on the walls and on the slabs (Adrian, Nov 15: not a fan). Its one random draw stays, so every seeded
// grove keeps the rest of its look exactly.
function mcShelves(g, x, y, dir, size, r) {
  r();
}

// Little glowing caps on stems, growing up from a ledge.
export function mcCaps(g, x, y, n, r, scale = 1) {
  for (let i = 0; i < n; i++) {
    const cx = x + (i - (n - 1) / 2) * 5 * scale + (r() - 0.5) * 3;
    const h = (4 + r() * 6) * scale;
    const cw = (2.6 + r() * 1.8) * scale;
    g.strokeStyle = '#d8eadb';
    g.lineWidth = 1.2 * scale;
    g.beginPath();
    g.moveTo(cx, y);
    g.lineTo(cx + (r() - 0.5) * 2, y - h);
    g.stroke();
    g.fillStyle = '#9cf3c8';
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(cx, y - h, cw, cw * 0.62, 0, Math.PI, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(240,255,244,.8)';
    g.fillRect(cx - cw * 0.4, y - h - cw * 0.4, cw * 0.5, 1);
  }
}

// His mark: the antler, cut into stone, the groove holding a little of his green light.
function mcSigil(g, x, y, s, glow, cut = true) {
  const lines = (p) => {
    p.moveTo(x, y + s);
    p.lineTo(x, y - s * 0.2);
    for (const d of [-1, 1]) {
      p.moveTo(x, y + s * 0.35);
      p.lineTo(x + d * s * 0.55, y - s * 0.15);
      p.lineTo(x + d * s * 0.62, y - s * 0.75);
      p.moveTo(x + d * s * 0.36, y + 0.02 * s);
      p.lineTo(x + d * s * 0.95, y - s * 0.3);
      p.moveTo(x, y - s * 0.2);
      p.lineTo(x + d * s * 0.22, y - s * 0.62);
    }
  };
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (cut) {
    g.strokeStyle = 'rgba(4,10,6,.6)';
    g.lineWidth = Math.max(2.4, s * 0.12);
    g.beginPath();
    lines(g);
    g.stroke();
  } else {
    // Far off: a ring round it and a soft light, so it reads as a mark and not a branch.
    const halo = g.createRadialGradient(x, y, 0, x, y, s * 1.8);
    halo.addColorStop(0, `rgba(157,255,138,${glow * 0.35})`);
    halo.addColorStop(1, 'rgba(157,255,138,0)');
    g.fillStyle = halo;
    g.fillRect(x - s * 1.8, y - s * 1.8, s * 3.6, s * 3.6);
    g.strokeStyle = `rgba(157,255,138,${glow * 0.8})`;
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.arc(x, y + s * 0.05, s * 1.2, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = `rgba(157,255,138,${glow})`;
  g.lineWidth = Math.max(1, s * 0.045);
  g.beginPath();
  lines(g);
  g.stroke();
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}

// A gnarled root of the grove above, pushed down through the roof, moss on its back and hairs off it.
export function mcRoot(g, x, y, long, w, r) {
  const pts = [[x, y]];
  for (let i = 1; i <= 5; i++) pts.push([x + (r() - 0.5) * w * 2.6 + (r() - 0.5) * 30 * (i / 5), y + (long * i) / 5]);
  const path = () => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.lineTo(pts[5][0], pts[5][1]);
  };
  g.lineCap = 'round';
  for (const [c, k] of [['#040b07', 1], ['#24301e', 0.72], ['#3a4a2c', 0.3]]) {
    g.strokeStyle = c;
    // Thick at the roof, thin at the end: three tapering passes.
    for (let seg = 0; seg < 3; seg++) {
      g.save();
      g.beginPath();
      g.rect(x - 200, y + (long * seg) / 3 - 1, 400, long / 3 + 2);
      g.clip();
      g.lineWidth = Math.max(1, w * k * (1 - seg * 0.3));
      path();
      g.stroke();
      g.restore();
    }
  }
  // Hair roots off its sides.
  g.strokeStyle = '#1a2416';
  g.lineWidth = 1.2;
  for (let i = 1; i < 5; i++) {
    const [px, py] = pts[i];
    const d = r() < 0.5 ? -1 : 1;
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo(px + d * 10, py + 4, px + d * (8 + r() * 10), py + 14 + r() * 16);
    g.stroke();
  }
  g.lineCap = 'butt';
  for (let i = 1; i < 4; i++) if (r() < 0.6) mcBeard(g, pts[i][0], pts[i][1], 18 + r() * 30, r);
}

function groveBackdrop(g, view, r, left, top, wide, tall) {
  const right = left + wide;
  const roof = view.t;
  // Dark up under the roof, a green haze deep in the cave, dark again at the water.
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#020a07');
  air.addColorStop(0.28, '#0a2318');
  air.addColorStop(0.58, '#23563c');
  air.addColorStop(0.8, '#2c6646');
  air.addColorStop(1, '#0a2016');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  // The moss's own light, far back: soft pools of green.
  for (let x = left + r() * 160; x < right + 100; x += 360 + r() * 240) {
    const y = 300 + r() * 110;
    const rad = 240 + r() * 160;
    const pool = g.createRadialGradient(x, y, 0, x, y, rad);
    pool.addColorStop(0, 'rgba(150,236,170,.2)');
    pool.addColorStop(1, 'rgba(150,236,170,0)');
    g.fillStyle = pool;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // The far cave: columns, teeth from the roof and the floor, all one hazy green.
  const far = '#2a5a43';
  for (let x = left + 40 + r() * 120; x < right; x += 230 + r() * 210) mcColumn(g, x, 30 + r() * 26, top, LAVA_Y + 30, far, r);
  for (let x = left - 40; x < right + 40; x += 40 + r() * 60) mcSpike(g, x, 12 + r() * 20, top, roof + 40 + r() * 120, far, r);
  for (let x = left - 40; x < right + 40; x += 50 + r() * 80) mcSpike(g, x, 16 + r() * 28, LAVA_Y + 30, 330 + r() * 120, far, r);
  // (His big mark on the far wall is gone, Adrian, Nov 15.)
  // Mist lying low over the black water.
  g.fillStyle = 'rgba(190,245,205,.06)';
  for (let x = left - 60; x < right; x += 150 + r() * 120) {
    g.beginPath();
    g.ellipse(x, 400 + r() * 60, 170 + r() * 90, 22 + r() * 14, 0, 0, Math.PI * 2);
    g.fill();
  }

  // Nearer: darker stone, glowworms down from the roof, shelf fungus on the columns.
  const mid = '#163a2a';
  const cols = [];
  for (let x = left + r() * 200; x < right; x += 300 + r() * 260) {
    const w = 38 + r() * 30;
    mcColumn(g, x, w, top, LAVA_Y + 30, mid, r);
    cols.push([x, w]);
  }
  for (let x = left - 40; x < right + 40; x += 60 + r() * 80) mcSpike(g, x, 18 + r() * 26, top, roof + 50 + r() * 90, mid, r);
  for (let x = left - 40; x < right + 40; x += 80 + r() * 110) mcSpike(g, x, 22 + r() * 30, LAVA_Y + 30, 380 + r() * 90, mid, r);
  // Moss on the columns: a lighter cushion on one shoulder, a beard under it, glowing shelves lower down.
  for (const [x, w] of cols) {
    for (let k = 0; k < 3; k++) {
      const y = 120 + r() * 300;
      const d = r() < 0.5 ? -1 : 1;
      mcClump(g, x + d * w * 0.08, y, w * 0.4, '#245c2c', r);
      mcBeard(g, x + d * w * 0.08, y + 4, 8 + r() * 14, r, '#163f20', '#3f8a32');
    }
    mcShelves(g, x + w * 0.3, 330 + r() * 100, 1, 9 + r() * 4, r, 0.22);
  }
  for (let x = left + r() * 40; x < right; x += 22 + r() * 46) mcGlowworm(g, x, roof + 20 + r() * 50, 30 + r() * 150, r);

  // The grove's roots breaking in through the roof.
  for (let x = left + 60 + r() * 140; x < right; x += 260 + r() * 300) mcRoot(g, x, roof - 10, 120 + r() * 160, 9 + r() * 7, r);

  // Out of the water: stumps of stone with moss on their heads and caps glowing on them.
  const near = '#0a1a12';
  for (let x = left - 20 + r() * 60; x < right + 20; x += 90 + r() * 120) {
    const w = 26 + r() * 30;
    const h = 30 + r() * 46;
    mcSpike(g, x, w, LAVA_Y + 40, LAVA_Y - h, near, r);
    g.fillStyle = '#25602c';
    g.beginPath();
    g.ellipse(x, LAVA_Y - h + 12, w * 0.3, 5, 0, 0, Math.PI * 2);
    g.fill();
    if (r() < 0.5) mcCaps(g, x + (r() - 0.5) * w * 0.4, LAVA_Y - h * 0.5, 2 + Math.floor(r() * 3), r, 0.9);
  }

  // The roof itself, nearly black: a band of rock with teeth down from it and moss hanging off the teeth.
  g.fillStyle = near;
  g.beginPath();
  g.moveTo(left - 10, top - 10);
  for (let x = left - 10; x <= right + 30; x += 30) g.lineTo(x, roof + 6 + r() * 16);
  g.lineTo(right + 30, top - 10);
  g.closePath();
  g.fill();
  for (let x = left - 20; x < right + 20; x += 34 + r() * 50) {
    // Shorter over the middle, where the top floor is.
    const mid3 = Math.abs(x - W / 2) < 260;
    const long = mid3 ? 14 + r() * 30 : 24 + r() * 80;
    mcSpike(g, x, 9 + r() * 16, roof + 10, roof + 10 + long, near, r);
    if (r() < 0.55) mcBeard(g, x, roof + 14 + long * 0.4, 14 + r() * 34, r);
  }
  // A cushion of moss along the roof's lip, catching the green light from below.
  for (let x = left; x < right; x += 30 + r() * 40) mcClump(g, x, roof + 16 + r() * 6, 12 + r() * 10, '#1b4a22', r);

  // The cave's walls at both sides, framing the fight, only seen on wider screens.
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? left - 20 : right + 20;
    const inner = dir < 0 ? -14 : W + 14;
    if (dir < 0 ? left > inner : right < inner) continue;
    g.fillStyle = near;
    g.beginPath();
    g.moveTo(edge, top);
    const pts = [];
    const phase = r() * 6;
    for (let y = top; y <= LAVA_Y + 40; y += 40) pts.push([inner - dir * (40 + Math.sin(y * 0.012 + phase) * 22 + r() * 10), y]);
    // Smooth through the points, so the edge bulges like rock and doesn't zigzag.
    const edgeLine = () => {
      for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      g.lineTo(...pts[pts.length - 1]);
    };
    g.lineTo(...pts[0]);
    edgeLine();
    g.lineTo(edge, LAVA_Y + 40);
    g.closePath();
    g.fill();
    // Moss grown along the wall's edge.
    for (const [c, lw] of [['#163d1d', 9], ['#2a6a2e', 4]]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(...pts[0]);
      edgeLine();
      g.stroke();
    }
    g.lineJoin = 'miter';
    for (const [px, py] of pts) {
      if (py < roof + 40 || py > LAVA_Y - 10) continue;
      if (r() < 0.4) mcBeard(g, px, py + 2, 10 + r() * 20, r);
      else if (r() < 0.35) mcShelves(g, px + dir * 3, py, -dir, 9 + r() * 4, r);
    }
  }
}

// A ledge of the old grove's stone, now under a cave roof: a dark rounded slab with a deep cushion of moss on top, beards of moss and a
// root hanging under it, glowing shelf fungus on its face; the wide ones carry his mark. Nothing else in the game stands on this.
// Kept a sprite per ledge, so a ledge can move (Adrian, Nov 15: his kit will move them).
// face: drawn on the stone under the moss, inside its outline (Area 7's cornice).
function slabPlatform(g, pl, r, face = null) {
  const { x, y, w } = pl;
  // Pick every random first, then draw (art-upgrade.md, pitfalls).
  const n = Math.max(3, Math.round(w / 24));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return [x + 2 + (w - 4) * u + (i && i < n ? (r() - 0.5) * 8 : 0), y + 18 + Math.sin(u * Math.PI) * (10 + w * 0.05) + r() * 7];
  });
  const scallops = [];
  for (let px = x + w + 5; px > x - 5; ) {
    const a = Math.min(px - (x - 5), 8 + r() * 22);
    scallops.push([px, a, 2 + r() * (r() < 0.25 ? 13 : 7), r() * 3]);
    px -= a;
  }
  const cracks = [];
  for (let px = x + 18 + r() * 20; px < x + w - 14; px += 26 + r() * 34) {
    const c = [[px, y + 12]];
    for (let k = 1; k <= 3; k++) c.push([px + (r() - 0.5) * 9, y + 12 + k * (8 + r() * 6)]);
    cracks.push(c);
  }
  const beards = [];
  for (let px = x + 8 + r() * 14; px < x + w - 6; px += 26 + r() * 40) beards.push([px, 8 + r() * (r() < 0.3 ? 44 : 16)]);
  const shelfAt = r() < 0.5 ? -1 : 1;

  const body = () => {
    g.moveTo(x + 1, y + 3);
    g.lineTo(x + w - 1, y + 3);
    g.quadraticCurveTo(x + w + 3, pts[n][1] - 8, pts[n][0], pts[n][1]);
    for (let i = n - 1; i > 0; i--) g.quadraticCurveTo(pts[i][0], pts[i][1] + 3, (pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2 + 3);
    g.lineTo(pts[0][0], pts[0][1]);
    g.quadraticCurveTo(x - 3, pts[0][1] - 8, x + 1, y + 3);
    g.closePath();
  };
  const deep = Math.max(...pts.map((p) => p[1])) - y;

  // A root curling down out of the underside, behind the stone.
  const [rx, ry] = pts[Math.max(1, Math.floor(n * (0.3 + r() * 0.4)))];
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.lineCap = 'round';
  const rootLen = 16 + r() * 22;
  const rootBend = (r() - 0.5) * 24;
  g.beginPath();
  g.moveTo(rx, ry - 4);
  g.bezierCurveTo(rx + rootBend, ry + rootLen * 0.4, rx - rootBend, ry + rootLen * 0.7, rx + rootBend * 0.5, ry + rootLen);
  g.stroke();
  g.strokeStyle = '#4a3a24';
  g.lineWidth = 2;
  g.stroke();
  g.lineCap = 'butt';

  // The stone: dark, a little lighter under the moss, nearly black at the bottom.
  const stone = g.createLinearGradient(0, y, 0, y + deep);
  stone.addColorStop(0, '#5a6a55');
  stone.addColorStop(0.35, '#38463a');
  stone.addColorStop(0.75, '#212b23');
  stone.addColorStop(1, '#121813');
  outlined(g, stone, body);
  g.save();
  g.beginPath();
  body();
  g.clip();
  // Rounded faces between the cracks: each a little lit on its upper left, shaded on its right.
  const edges = [x, ...cracks.map((c) => c[0][0]), x + w];
  for (let i = 0; i < edges.length - 1; i++) {
    const a = edges[i];
    const b = edges[i + 1];
    const face = g.createLinearGradient(a, 0, b, 0);
    face.addColorStop(0, 'rgba(170,200,160,.14)');
    face.addColorStop(0.5, 'rgba(170,200,160,0)');
    face.addColorStop(1, 'rgba(0,0,0,.22)');
    g.fillStyle = face;
    g.fillRect(a, y, b - a, deep + 4);
  }
  // Cracks, each with a pale edge on its lit side.
  for (const [c, lw] of [['rgba(6,10,6,.75)', 1.6], ['rgba(170,200,160,.22)', 0.8]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (const pts2 of cracks) {
      const off = lw < 1 ? -1.4 : 0;
      g.moveTo(pts2[0][0] + off, pts2[0][1]);
      for (const [px, py] of pts2.slice(1)) g.lineTo(px + off, py);
    }
    g.stroke();
  }
  // Lichen and pits.
  for (let i = 0; i < w / 6; i++) {
    const px = x + r() * w;
    const py = y + 14 + r() * (deep - 14);
    g.fillStyle = r() < 0.55 ? 'rgba(196,224,150,.3)' : 'rgba(0,0,0,.3)';
    g.beginPath();
    g.arc(px, py, 0.7 + r() * 1.3, 0, Math.PI * 2);
    g.fill();
  }
  face?.(g, x, y, w);
  // Shadow under the cushion, and moss creeping round the bottom.
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(x - 4, y + 8, w + 8, 7);
  g.fillStyle = '#2a5f2c';
  for (let i = 1; i < n; i++) {
    if (r() < 0.45) continue;
    g.beginPath();
    g.ellipse(pts[i][0], pts[i][1] + 1, 6 + r() * 6, 3.4, 0, Math.PI, 0);
    g.fill();
  }
  g.restore();
  // His mark on the wide ones, below the moss.
  if (w >= 160) mcSigil(g, x + w / 2, y + deep * 0.62, 9, 0.6);
  // Glowing shelf fungus on one end of the face.
  mcShelves(g, shelfAt < 0 ? x + 6 : x + w - 6, y + Math.min(deep - 8, 26), shelfAt, 6.5 + r() * 2, r, 0.42);

  // Beards of moss hanging off the cushion, the long ones past the stone.
  for (const [bx, long] of beards) mcBeard(g, bx, y + 10, long, r);

  // The cushion: deep moss over the top and rounding over both ends, its edge hanging in clumps.
  const cushion = () => {
    g.moveTo(x - 5, y + 6);
    g.quadraticCurveTo(x - 6, y - 1, x + 2, y - 1);
    g.lineTo(x + w - 2, y - 1);
    g.quadraticCurveTo(x + w + 6, y - 1, x + w + 5, y + 6);
    for (const [px, a, d, e] of scallops) g.bezierCurveTo(px - a * 0.05, y + 6 + d * 1.35, px - a * 0.95, y + 6 + d * 1.35, px - a, y + 6 + (px - a <= x - 5 ? 0 : e));
    g.closePath();
  };
  const moss = g.createLinearGradient(0, y - 1, 0, y + 20);
  moss.addColorStop(0, '#b6e866');
  moss.addColorStop(0.22, '#7cc04a');
  moss.addColorStop(0.55, '#47902f');
  moss.addColorStop(1, '#245f25');
  outlined(g, moss, cushion, 2);
  g.save();
  g.beginPath();
  cushion();
  g.clip();
  // Its tufts: light spots high, dark spots low.
  for (let i = 0; i < w / 4; i++) {
    const px = x - 4 + r() * (w + 8);
    const low = r() < 0.5;
    g.fillStyle = low ? 'rgba(18,58,20,.32)' : 'rgba(226,250,160,.3)';
    g.beginPath();
    g.arc(px, low ? y + 8 + r() * 8 : y + 1.5 + r() * 4, 1.2 + r() * 2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // The top stays the brightest line in the picture: where to stand.
  g.fillStyle = '#ecfcbc';
  g.fillRect(x + 1, y - 0.4, w - 2, 2.2);
  g.fillStyle = 'rgba(236,252,188,.35)';
  g.fillRect(x + 3, y + 2, w - 6, 1.4);
  // A few small caps up at one end.
  mcCaps(g, shelfAt < 0 ? x + w - 10 : x + 10, y + 1, 2 + Math.floor(r() * 2), r, 0.8);
}

// ---------- The mountains: first light above a sea of clouds. No moss and no leaves up here ----------

// Where the low sun sits across the screen.
const SUN_ACROSS = 0.5;
const SUN_Y = 205;

const mixColor = (a, b, t) => {
  const n = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join()})`;
};

// One mountain: a jagged outline, the face toward the sun lit, the other in shadow, snow on top.
function peak(g, r, x, base, w, h, sunX, lit, shade, snow) {
  const tx = x + w * (0.38 + r() * 0.24);
  const ty = base - h;
  const slope = (toX) => {
    const pts = [];
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      pts.push([tx + (toX - tx) * t + (r() - 0.5) * w * 0.045, ty + h * t + (r() - 0.5) * h * 0.05]);
    }
    return pts;
  };
  const left = slope(x);
  const right = slope(x + w);
  const line = (pts) => pts.forEach(([a, b]) => g.lineTo(a, b));

  g.fillStyle = shade;
  g.beginPath();
  g.moveTo(x, base);
  line([...left].reverse());
  g.lineTo(tx, ty);
  line(right);
  g.lineTo(x + w, base);
  g.closePath();
  g.fill();

  // The lit face, split from the shadow by a wandering spine.
  const toward = sunX > tx ? 1 : -1;
  const spine = [];
  for (let i = 1; i <= 6; i++) spine.push([tx + (r() - 0.5) * w * 0.12 - toward * w * 0.05 * (i / 6), ty + (h * i) / 6]);
  g.fillStyle = lit;
  g.beginPath();
  g.moveTo(tx, ty);
  line(toward > 0 ? right : left);
  g.lineTo(toward > 0 ? x + w : x, base);
  line([...spine].reverse());
  g.closePath();
  g.fill();

  // Long streaks running down the lit face.
  g.strokeStyle = 'rgba(10,14,22,.16)';
  g.lineWidth = Math.max(1.5, w * 0.008);
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const t = 0.25 + r() * 0.5;
    const sx = tx + toward * w * 0.06 + toward * r() * w * 0.32 * t;
    g.moveTo(sx, ty + h * t);
    g.lineTo(sx + toward * w * 0.06, ty + h * (t + 0.14 + r() * 0.2));
  }
  g.stroke();

  // Snow: a toothed edge across the top of the peak.
  if (!snow) return;
  const cap = 0.26 + r() * 0.1;
  g.fillStyle = snow;
  g.beginPath();
  g.moveTo(tx, ty);
  const lx = tx + (x - tx) * cap;
  const rx = tx + (x + w - tx) * cap;
  g.lineTo(rx, ty + h * cap);
  const teeth = 5;
  for (let i = 1; i < teeth * 2; i++) {
    const px = rx + ((lx - rx) * i) / (teeth * 2);
    g.lineTo(px, ty + h * cap * (i % 2 ? 0.62 + r() * 0.16 : 0.95 + r() * 0.22));
  }
  g.lineTo(lx, ty + h * cap);
  g.closePath();
  g.fill();
  // The snow's shadow side, so the cap has a shape.
  g.save();
  g.clip();
  g.fillStyle = 'rgba(70,92,120,.34)';
  g.fillRect(toward > 0 ? x : tx, ty, toward > 0 ? tx - x : x + w - tx, h);
  g.restore();
}

// A small pine bent by the wind, only there to show how big the rock is.
function bentPine(g, x, y, size, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - size * 0.34, y);
  g.lineTo(x + size * 0.12, y - size * 0.42);
  g.lineTo(x - size * 0.2, y - size * 0.42);
  g.lineTo(x + size * 0.14, y - size * 0.76);
  g.lineTo(x - size * 0.08, y - size * 0.76);
  g.lineTo(x + size * 0.18, y - size * 1.08);
  g.lineTo(x + size * 0.32, y - size * 0.74);
  g.lineTo(x + size * 0.2, y - size * 0.74);
  g.lineTo(x + size * 0.42, y - size * 0.4);
  g.lineTo(x + size * 0.28, y - size * 0.4);
  g.lineTo(x + size * 0.44, y);
  g.closePath();
  g.fill();
}

// The campaign map paints its regions with the arenas' own pieces, so the two match.
export const KIT = { peak, pineLine, tallPine, deer, hawk, owl, bentPine, MID_PINE };

function dawnBackdrop(g, view, r, left, top, wide, tall, sunX) {
  const sky = g.createLinearGradient(0, top, 0, H);
  sky.addColorStop(0, '#0d1a2e');
  sky.addColorStop(0.24, '#23405e');
  sky.addColorStop(0.44, '#6d7c80');
  sky.addColorStop(0.6, '#d29a58');
  sky.addColorStop(0.76, '#ffd083');
  sky.addColorStop(0.92, '#ffedc4');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);

  // The sun's glow and disc, low between the peaks.
  const glow = g.createRadialGradient(sunX, SUN_Y, 10, sunX, SUN_Y, 430);
  glow.addColorStop(0, 'rgba(255,240,190,.95)');
  glow.addColorStop(0.2, 'rgba(255,214,130,.5)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  g.fillStyle = glow;
  g.fillRect(left, top, wide, tall);
  g.fillStyle = '#fffbe8';
  g.beginPath();
  g.arc(sunX, SUN_Y, 30, 0, Math.PI * 2);
  g.fill();

  // Thin high cloud, gold from underneath.
  for (let i = 0; i < wide / 170; i++) {
    const x = left + r() * wide;
    const y = view.t + 44 + r() * 170;
    const len = 70 + r() * 170;
    g.fillStyle = `rgba(255,${200 + Math.floor(r() * 40)},150,${0.1 + r() * 0.14})`;
    g.beginPath();
    g.ellipse(x, y, len, 2.5 + r() * 4, -0.03, 0, Math.PI * 2);
    g.fill();
  }

  for (let x = left - 150; x < left + wide; x += 150 + r() * 170) peak(g, r, x, 470, 300 + r() * 170, 190 + r() * 110, sunX, '#d9b48c', '#8d98a4', '#fff3da');
  g.fillStyle = 'rgba(255,226,170,.3)';
  g.fillRect(left, 372, wide, 110);

  // Light breaking past the far peaks, uneven on purpose: an even fan looks like a poster.
  for (const [a, spread, power] of [[-2.75, 0.05, 0.15], [-2.2, 0.09, 0.11], [-1.05, 0.04, 0.1], [-0.55, 0.1, 0.14], [0.42, 0.13, 0.2], [0.98, 0.07, 0.15], [2.3, 0.11, 0.18], [2.82, 0.06, 0.14]]) {
    const beam = g.createRadialGradient(sunX, SUN_Y, 20, sunX, SUN_Y, 640);
    beam.addColorStop(0, `rgba(255,240,195,${power})`);
    beam.addColorStop(1, 'rgba(255,225,160,0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(sunX, SUN_Y);
    g.lineTo(sunX + Math.cos(a - spread) * 660, SUN_Y + Math.sin(a - spread) * 660);
    g.lineTo(sunX + Math.cos(a + spread) * 660, SUN_Y + Math.sin(a + spread) * 660);
    g.closePath();
    g.fill();
  }

  for (let x = left - 120; x < left + wide; x += 170 + r() * 190) peak(g, r, x, 492, 280 + r() * 170, 130 + r() * 90, sunX, '#94705a', '#4a596c', r() < 0.55 ? '#f6dfba' : null);
  // Mist pooling in the valleys.
  g.fillStyle = 'rgba(255,224,170,.2)';
  for (let x = left; x < left + wide; x += 150) {
    g.beginPath();
    g.ellipse(x + r() * 90, 425 + r() * 34, 170, 15 + r() * 12, 0, 0, Math.PI * 2);
    g.fill();
  }
  // The nearest ridge, with a few bent pines on it.
  for (let x = left - 90; x < left + wide; x += 140 + r() * 170) {
    const w = 230 + r() * 130;
    const h = 50 + r() * 62;
    peak(g, r, x, 500, w, h, sunX, '#4d4140', '#222d3b', null);
    if (r() < 0.75) bentPine(g, x + w * (0.3 + r() * 0.4), 500 - h * (0.32 + r() * 0.3), 13 + r() * 12, '#141b24');
  }
  // Birds far off.
  g.strokeStyle = 'rgba(16,22,32,.7)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < wide / 320; i++) {
    const x = left + r() * wide;
    const y = view.t + 110 + r() * 120;
    const s = 4 + r() * 3;
    g.moveTo(x - s, y - s * 0.4);
    g.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y);
    g.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y - s * 0.4);
  }
  g.stroke();
}

// A stone tower rising out of the clouds to hold up a ledge. `near` runs 0 to 1: the nearer, the darker and clearer.
function rockTower(g, pl, r, near) {
  const inset = Math.min(pl.w * 0.2, 44);
  const x0 = pl.x + inset;
  const x1 = pl.x + pl.w - inset;
  const bottom = H + SHAKE_ROOM;
  const flare = (bottom - pl.y) * 0.07;
  const lit = mixColor('#8d7a6a', '#6e5444', near);
  const mid = mixColor('#5d6876', '#333c49', near);
  const dark = mixColor('#46525f', '#181f2a', near);
  const side = g.createLinearGradient(x0 - flare, 0, x1 + flare, 0);
  side.addColorStop(0, dark);
  side.addColorStop(0.62, mid);
  side.addColorStop(0.94, lit);
  side.addColorStop(1, mixColor('#b89a7c', '#a07c58', near));
  g.fillStyle = side;
  g.beginPath();
  g.moveTo(x0, pl.y + 8);
  g.lineTo(x1, pl.y + 8);
  const rows = Math.max(3, Math.round((bottom - pl.y) / 34));
  for (let i = 1; i <= rows; i++) {
    const t = i / rows;
    g.lineTo(x1 + flare * t + (r() - 0.5) * 11, pl.y + 8 + (bottom - pl.y) * t);
  }
  for (let i = rows; i >= 1; i--) {
    const t = i / rows;
    g.lineTo(x0 - flare * t + (r() - 0.5) * 11, pl.y + 8 + (bottom - pl.y) * t);
  }
  g.closePath();
  g.fill();
  // Layers in the rock, and a few cracks down them.
  g.save();
  g.clip();
  g.strokeStyle = `rgba(8,12,18,${0.2 + near * 0.16})`;
  g.lineWidth = 1.8;
  g.beginPath();
  for (let y = pl.y + 26 + r() * 12; y < bottom; y += 18 + r() * 20) {
    let x = x0 - flare - 4;
    g.moveTo(x, y);
    while (x < x1 + flare) {
      x += 22 + r() * 40;
      g.lineTo(x, y + (r() - 0.5) * 7);
      if (r() < 0.22) {
        x += 14 + r() * 26;
        g.moveTo(x, y + (r() - 0.5) * 7);
      }
    }
  }
  for (let x = x0 + r() * 34; x < x1; x += 34 + r() * 44) {
    const y = pl.y + 24 + r() * 90;
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 12, y + 18 + r() * 30);
    g.lineTo(x + (r() - 0.5) * 16, y + 50 + r() * 46);
  }
  g.stroke();
  g.restore();
}

// One wall of the pass, seen from the gap. `outline` runs from the outer top down to the foot on the sun's side, and is roughened here.
function cliffWall(g, r, outline, outerX, fade) {
  const bottom = H + SHAKE_ROOM;
  const toward = outline[outline.length - 1][0] > outerX ? 1 : -1;
  const edge = [];
  outline.forEach(([x, y], i) => {
    edge.push([x, y]);
    const next = outline[i + 1];
    if (!next) return;
    const parts = Math.ceil(Math.hypot(next[0] - x, next[1] - y) / 26);
    for (let k = 1; k < parts; k++) edge.push([x + ((next[0] - x) * k) / parts + (r() - 0.5) * 15, y + ((next[1] - y) * k) / parts + (r() - 0.5) * 12]);
  });
  const shape = () => {
    g.beginPath();
    g.moveTo(outerX, bottom);
    g.lineTo(outerX, edge[0][1]);
    for (const [x, y] of edge) g.lineTo(x, y);
    g.lineTo(edge[edge.length - 1][0], bottom);
    g.closePath();
  };
  const inner = Math.max(...edge.map(([x]) => x * toward)) * toward;
  const side = g.createLinearGradient(inner - toward * 420, 0, inner, 0);
  side.addColorStop(0, mixColor('#10161f', '#3b4654', fade));
  side.addColorStop(0.58, mixColor('#1f2935', '#4f5b69', fade));
  side.addColorStop(0.86, mixColor('#3f3f49', '#77706f', fade));
  side.addColorStop(1, mixColor('#80634e', '#ad8d70', fade));
  shape();
  g.fillStyle = side;
  g.fill();

  g.save();
  g.clip();
  // Layers of rock tilting down toward the gap.
  g.strokeStyle = 'rgba(5,8,13,.3)';
  g.lineWidth = 2;
  g.beginPath();
  for (let y = 60; y < bottom + 200; y += 15 + r() * 21) {
    let x = inner - toward * 520;
    let at = y;
    g.moveTo(x, at);
    while ((inner - x) * toward > -20) {
      const run = 22 + r() * 56;
      x += toward * run;
      at += run * 0.2 + (r() - 0.5) * 6;
      if (r() < 0.24) g.moveTo(x, at);
      else g.lineTo(x, at);
    }
  }
  g.stroke();
  // Broad lit faces near the gap, each with a shadow beside it, so the wall isn't flat.
  for (let i = 0; i < 16; i++) {
    const x = inner - toward * r() * 170;
    const y = 150 + r() * 330;
    const w = 26 + r() * 54;
    const h = 44 + r() * 90;
    g.fillStyle = `rgba(232,178,122,${0.05 + r() * 0.13})`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + toward * w, y + h * 0.5);
    g.lineTo(x + toward * w * 0.3, y + h);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(5,8,14,.26)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - toward * w * 0.7, y + h * 0.7);
    g.lineTo(x + toward * w * 0.3, y + h);
    g.closePath();
    g.fill();
  }
  // Deep cracks.
  g.strokeStyle = 'rgba(3,5,9,.62)';
  g.lineWidth = 2.4;
  g.beginPath();
  for (let i = 0; i < 12; i++) {
    let x = inner - toward * r() * 390;
    let y = 150 + r() * 260;
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (r() - 0.5) * 24;
      y += 14 + r() * 24;
      g.lineTo(x, y);
    }
  }
  g.stroke();
  g.restore();

  // Sun along the rim of the rock.
  if (!fade) {
    g.strokeStyle = '#f0b878';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.beginPath();
    edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  // Snow lying in drifts along the top, broken by bare rock, and pines that hold on anyway.
  g.fillStyle = fade ? '#f6e6cc' : '#fff4dc';
  for (let i = 0; i < edge.length - 1; ) {
    const run = 2 + Math.floor(r() * 4);
    const end = Math.min(edge.length - 1, i + run);
    if (edge[i][1] < 215 && r() < 0.62) {
      g.beginPath();
      g.moveTo(edge[i][0], edge[i][1] - 1);
      for (let k = i + 1; k <= end; k++) g.lineTo(edge[k][0], edge[k][1] - 1);
      for (let k = end; k >= i; k--) {
        const hang = k === i || k === end ? 1 : 7 + r() * 13;
        g.lineTo(edge[k][0] + (r() - 0.5) * 8, edge[k][1] + hang);
      }
      g.closePath();
      g.fill();
    }
    i = end + 1 + Math.floor(r() * 3);
  }
  edge.forEach(([x, y], i) => {
    if (y < 225 && i % 5 === 2) bentPine(g, x, y + 2, 15 + r() * 15, fade ? '#39424f' : '#0f151e');
  });
}

// The two walls of the pass: a hazy pair behind, a dark pair in front, with the gap left open for the sun.
function ridgeCliffs(g, r, left, wide, walkOut = false) {
  const right = left + wide;
  const mirror = (pts) => pts.map(([x, y]) => [W - x, y]);
  const far = [[-260, 118], [-90, 88], [36, 112], [150, 82], [220, 122], [268, 184], [300, 268], [282, 372], [316, 492]];
  const near = [[-300, 130], [-150, 148], [-20, 128], [64, 162], [168, 138], [262, 150], [318, 190], [340, 246], [316, 312], [292, 372], [276, 430], [288, 500]];
  // On Area 3 the world goes on past the right wall, so it slopes away into the clouds instead of running off the picture.
  const farRight = walkOut ? [[1720, 530], [1500, 390], [1340, 190], ...mirror(far)] : mirror(far);
  const nearRight = walkOut ? [[1950, 530], [1700, 420], [1500, 250], [1380, 150], ...mirror(near)] : mirror(near);
  cliffWall(g, r, far, left, 1);
  cliffWall(g, r, farRight, walkOut ? farRight[0][0] : right, 1);
  g.fillStyle = 'rgba(255,221,165,.16)';
  if (walkOut) g.globalCompositeOperation = 'source-atop';
  g.fillRect(left, 300, wide, 200);
  g.globalCompositeOperation = 'source-over';
  cliffWall(g, r, near, left, 0);
  cliffWall(g, r, nearRight, walkOut ? nearRight[0][0] : right, 0);
}

// A shelf of rock jutting from the cliff: a bright worn edge to stand on, with a broken underside.
// green: the lower slopes, where grass and needles lie on the rock instead of snow.
function rockLedge(g, pl, r, green = false) {
  const { x, y, w } = pl;
  const depth = 20;
  const under = [];
  const parts = Math.max(4, Math.round(w / 19));
  for (let i = 0; i <= parts; i++) under.push([x + 5 + ((w - 10) * i) / parts, y + depth * (0.6 + r() * 0.62)]);
  const shape = () => {
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    for (let i = parts; i >= 0; i--) g.lineTo(under[i][0], under[i][1]);
    g.closePath();
  };
  const face = g.createLinearGradient(0, y, 0, y + depth + 8);
  face.addColorStop(0, green ? '#c2b08e' : '#d1b593');
  face.addColorStop(0.42, green ? '#7a6c5a' : '#8d7562');
  face.addColorStop(1, green ? '#2a3530' : '#303844');
  outlined(g, face, shape);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  g.strokeStyle = 'rgba(14,16,22,.44)';
  g.lineWidth = 1.5;
  g.beginPath();
  for (const dy of [9, 15, 22]) {
    let px = x + 3 + r() * 14;
    while (px < x + w - 8) {
      const len = 13 + r() * 30;
      g.moveTo(px, y + dy + (r() - 0.5) * 3);
      g.lineTo(px + len, y + dy + (r() - 0.5) * 3);
      px += len + 5 + r() * 15;
    }
  }
  g.stroke();
  g.restore();
  // What you stand on is the brightest line in the picture.
  g.fillStyle = '#fff0cb';
  g.fillRect(x + 2, y + 1.2, w - 4, 2.8);
  if (green) return grassTop(g, x, y, w, r, 22);
  // Old snow in the hollows of the top edge.
  g.fillStyle = '#fffaf0';
  for (let px = x + 10 + r() * 22; px < x + w - 22; px += 26 + r() * 46) {
    const len = 10 + r() * 22;
    g.beginPath();
    g.moveTo(px, y + 3.5);
    g.quadraticCurveTo(px + len * 0.5, y + 8 + r() * 5, px + len, y + 3.5);
    g.closePath();
    g.fill();
  }
}

// Moss in the cracks under the top edge, and tufts of grass and fallen needles along it. Nothing taller than a few pixels, so the edge stays clear.
function grassTop(g, x, y, w, r, deep) {
  g.fillStyle = 'rgba(78,120,58,.55)';
  for (let px = x + 6 + r() * 20; px < x + w - 16; px += 22 + r() * 40) {
    const len = 12 + r() * 26;
    g.beginPath();
    g.moveTo(px, y + 4);
    g.quadraticCurveTo(px + len * 0.5, y + 6 + r() * deep * 0.5, px + len, y + 4);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = '#6f9a45';
  g.lineWidth = 1.5;
  g.lineCap = 'round';
  g.beginPath();
  for (let px = x + 8 + r() * 16; px < x + w - 8; px += 14 + r() * 26) {
    for (let k = 0; k < 3; k++) {
      g.moveTo(px + k * 2.2, y + 1.5);
      g.lineTo(px + k * 2.2 + (k - 1) * 2, y - 3 - r() * 3);
    }
  }
  g.stroke();
  g.strokeStyle = '#b48a52';
  g.lineWidth = 1;
  g.beginPath();
  for (let px = x + 10 + r() * 30; px < x + w - 10; px += 30 + r() * 50) {
    g.moveTo(px, y + 2);
    g.lineTo(px + 5, y + 1);
  }
  g.stroke();
  g.lineCap = 'butt';
}

// Solid mountain from the path down into the clouds, for a road: nothing up here stands on stilts.
// The duel's cliff-top grass (crossing.js `meadow`) in the woods' greens, for Area 3 (Adrian, Nov 15): moss on the rock, round dark
// shrubs with their tops in the sun, curved tufts with lit tips, a few cream and red flowers, stones. lush 0 to 1: sparse up on the
// mountain, thick down in Ken's woods.
function tuftGrass(g, x, y, w, r, lush) {
  for (let i = 0; i < w / 30; i++) {
    g.fillStyle = r() < 0.6 ? 'rgba(96,130,70,.3)' : 'rgba(190,170,110,.2)';
    g.beginPath();
    g.ellipse(x + r() * w, y + 5 + r() * 40, 2 + r() * 7, 1 + r() * 2.5, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = 'rgba(78,120,58,.55)';
  for (let px = x + 6 + r() * 20; px < x + w - 16; px += 22 + r() * 40) {
    const len = 12 + r() * 26;
    g.beginPath();
    g.moveTo(px, y + 4);
    g.quadraticCurveTo(px + len * 0.5, y + 6 + r() * 13, px + len, y + 4);
    g.closePath();
    g.fill();
  }
  for (let sx = x + 30 + r() * 60; sx < x + w - 30; sx += 200 - lush * 110 + r() * 150) {
    if (r() > 0.35 + lush * 0.6) continue;
    const s = 4 + r() * 4 + lush * 3;
    for (let k = 0; k < 4; k++) {
      const bx = sx + (k - 1.5) * s * 0.8;
      const by = y + 1 - s * (0.6 + r() * 0.5);
      outlined(g, '#1d3324', () => g.arc(bx, by, s * (0.7 + r() * 0.3), 0, Math.PI * 2), 1.2);
      g.fillStyle = 'rgba(214,232,150,.24)';
      g.beginPath();
      g.arc(bx + s * 0.25, by - s * 0.3, s * 0.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  for (let px = x + 5; px < x + w - 4; px += 7 + r() * (30 - lush * 20)) {
    const fy = y + 1.5;
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const h = 3 + r() * (4 + lush * 4);
      const lean = (r() - 0.3) * 4;
      g.strokeStyle = r() < 0.5 ? '#6a9442' : '#45682f';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(px + k * 1.4, fy);
      g.quadraticCurveTo(px + k * 1.4, fy - h * 0.6, px + k * 1.4 + lean, fy - h);
      g.stroke();
      g.fillStyle = 'rgba(246,240,190,.75)';
      g.fillRect(px + k * 1.4 + lean - 0.4, fy - h, 0.9, 0.9);
    }
    if (r() < 0.08 + lush * 0.1) {
      g.fillStyle = r() < 0.6 ? '#efe2c4' : '#c8503c';
      g.fillRect(px + 2, fy - 4 - r() * 3, 1.8, 1.8);
    }
  }
  for (let sx = x + 50 + r() * 60; sx < x + w - 20; sx += 120 + r() * 180) {
    const s = 3 + r() * 2.5;
    outlined(g, '#55565a', () => g.ellipse(sx, y + 1.5 - s * 0.4, s * 1.5, s, 0, Math.PI, 0), 1.2);
    g.fillStyle = 'rgba(240,232,200,.5)';
    g.fillRect(sx - s * 0.4, y + 1.5 - s * 1.3, s * 1.1, 0.8);
  }
}

// Area 3's floors (Adrian, Nov 15: "make it feel triple A"): a cliff of flat sedimentary slabs, each lit on top and shadowed under, the
// sun's rim down its right side, dark under the lip; a soil and turf cap hanging over the edge, roots and vines down the face, ferns in
// the cracks; tuftGrass on top. The sides stay within 6 of the floor's ends for 80 down, so a house's struts can be driven into them.
function cliffGround(g, pl, r, lush) {
  const { x, y, w } = pl;
  const bottom = LAVA_Y + 34;
  const deep = bottom - y;
  const side = (from, dir) => {
    const pts = [];
    for (let d = 8; d < deep + 7; d += 12) pts.push([from - dir * (2 + r() * 4 + (Math.max(0, d - 80) / deep) * 18), y + Math.min(d, deep)]);
    return pts;
  };
  const right = side(x + w, 1);
  const left = side(x, -1);
  const shape = () => {
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    for (const [a, b] of right) g.lineTo(a, b);
    for (const [a, b] of [...left].reverse()) g.lineTo(a, b);
    g.closePath();
  };
  const face = g.createLinearGradient(0, y, 0, y + 190);
  face.addColorStop(0, '#5e5747');
  face.addColorStop(0.25, '#45463d');
  face.addColorStop(0.6, '#2c342f');
  face.addColorStop(1, '#151d1a');
  outlined(g, face, shape, 2.6);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  // Rock in columns (Nov 15: rows of slabs read as a brick wall): each its own width and shade, dark on its left and lit on its right
  // where the sun is, its top broken off at its own height, cracked across here and there, never in line with its neighbours.
  for (let px = x - 10 - r() * 20; px < x + w + 10; ) {
    const cw = 16 + r() * 30;
    const top = y + 6 + r() * 16;
    const wob = (r() - 0.5) * 6;
    const peak = top + (r() - 0.5) * 3;
    const col = () => {
      g.moveTo(px + 2, top + 5);
      g.lineTo(px + cw * 0.45, peak);
      g.lineTo(px + cw - 2, top + 3);
      g.lineTo(px + cw - 1 + wob, bottom);
      g.lineTo(px + 1 + wob, bottom);
      g.closePath();
    };
    g.fillStyle = r() < 0.5 ? `rgba(255,232,190,${0.03 + r() * 0.08})` : `rgba(4,8,7,${0.05 + r() * 0.14})`;
    g.beginPath();
    col();
    g.fill();
    const across = g.createLinearGradient(px, 0, px + cw, 0);
    across.addColorStop(0, 'rgba(4,7,6,.38)');
    across.addColorStop(0.45, 'rgba(4,7,6,0)');
    across.addColorStop(0.85, 'rgba(255,230,180,.05)');
    across.addColorStop(1, 'rgba(255,230,180,.2)');
    g.fillStyle = across;
    g.beginPath();
    col();
    g.fill();
    // Its broken top catches the light; the gap to the next column is dark.
    g.strokeStyle = 'rgba(255,232,186,.32)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(px + 3, top + 5);
    g.lineTo(px + cw * 0.45, top + 0.5);
    g.lineTo(px + cw - 3, top + 3);
    g.stroke();
    g.strokeStyle = 'rgba(3,6,5,.6)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(px + cw - 1, top + 3);
    g.lineTo(px + cw - 1 + wob, bottom);
    g.stroke();
    for (let cy = top + 18 + r() * 30; cy < bottom - 10; cy += 26 + r() * 50) {
      const tilt = (r() - 0.5) * 8;
      g.strokeStyle = 'rgba(3,6,5,.5)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(px + 2, cy);
      g.lineTo(px + cw - 2, cy + tilt);
      g.stroke();
      g.strokeStyle = 'rgba(255,232,186,.14)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(px + 3, cy + 1.6);
      g.lineTo(px + cw - 3, cy + tilt + 1.6);
      g.stroke();
    }
    px += cw;
  }
  // Moss on the slabs' tops, thinning down the face.
  for (let i = 0; i < w / 22; i++) {
    const my = y + 10 + r() ** 2 * (deep - 20);
    g.fillStyle = `rgba(90,128,62,${0.5 - ((my - y) / deep) * 0.4})`;
    g.beginPath();
    g.ellipse(x + r() * w, my, 5 + r() * 12, 1.6 + r() * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
  // The sun from the right: shade on the left side, warm along the right; dark right under the lip; darker going down into the fog.
  const across = g.createLinearGradient(x, 0, x + w, 0);
  across.addColorStop(0, 'rgba(6,10,12,.42)');
  across.addColorStop(Math.min(0.3, 40 / w), 'rgba(6,10,12,0)');
  across.addColorStop(Math.max(0.7, 1 - 50 / w), 'rgba(255,224,160,0)');
  across.addColorStop(1, 'rgba(255,224,160,.16)');
  g.fillStyle = across;
  g.fillRect(x - 30, y, w + 60, deep);
  const lip = g.createLinearGradient(0, y + 4, 0, y + 36);
  lip.addColorStop(0, 'rgba(8,10,6,.62)');
  lip.addColorStop(1, 'rgba(8,10,6,0)');
  g.fillStyle = lip;
  g.fillRect(x - 30, y, w + 60, 36);
  const down = g.createLinearGradient(0, y + deep * 0.45, 0, bottom);
  down.addColorStop(0, 'rgba(10,22,20,0)');
  down.addColorStop(1, 'rgba(10,22,20,.55)');
  g.fillStyle = down;
  g.fillRect(x - 30, y, w + 60, deep);
  g.restore();
  g.strokeStyle = 'rgba(255,226,170,.4)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x + w - 2, y + 4);
  for (const [a, b] of right.slice(0, 9)) g.lineTo(a - 2.5, b);
  g.stroke();
  // Roots out from under the turf, and vines down the face, some hanging out past its sides.
  g.lineCap = 'round';
  g.strokeStyle = '#3b2a1a';
  g.lineWidth = 1.3;
  g.beginPath();
  for (let px = x + 8 + r() * 30; px < x + w - 8; px += 26 + r() * 60) {
    const len = 8 + r() * 22;
    g.moveTo(px, y + 7);
    g.quadraticCurveTo(px + (r() - 0.5) * 12, y + 7 + len * 0.6, px + (r() - 0.5) * 8, y + 7 + len);
  }
  g.stroke();
  const vine = (vx, len) => {
    g.strokeStyle = '#2f5428';
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(vx, y + 5);
    for (let d = 0; d <= len; d += 6) g.lineTo(vx + Math.sin(d * 0.21 + vx) * 2.2, y + 5 + d);
    g.stroke();
    for (let d = 6; d < len; d += 6 + r() * 4) {
      const lx = vx + Math.sin(d * 0.21 + vx) * 2.2;
      const s = d % 12 < 6 ? 1 : -1;
      outlined(g, r() < 0.5 ? '#5f8f45' : '#4a7838', () => g.ellipse(lx + s * 3.4, y + 5 + d, 3.6, 2, s * 0.6, 0, Math.PI * 2), 1);
    }
  };
  vine(x + 3, 30 + r() * 40 * lush);
  vine(x + w - 3, 34 + r() * 50 * lush);
  for (let i = 0; i < (w / 140) * lush; i++) vine(x + 20 + r() * (w - 40), 18 + r() * 60);
  // Ferns in the cracks.
  for (let i = 0; i < (w / 120) * (0.4 + lush); i++) {
    const fx = x + 16 + r() * (w - 32);
    const fy = y + 26 + r() * Math.min(110, deep - 40);
    for (let k = -2; k <= 2; k++) {
      const a = -Math.PI / 2 + k * 0.42;
      g.strokeStyle = k % 2 ? '#4f7f3c' : '#3b6530';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(fx, fy);
      g.quadraticCurveTo(fx + Math.cos(a) * 6, fy + Math.sin(a) * 9, fx + Math.cos(a) * 11, fy + Math.sin(a) * 8 + 3);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  turfCap(g, x, y, w);
  tuftGrass(g, x, y, w, r, lush);
}

// The turf: dark soil, then the grass over it, its underside in clumps, past the floor's ends a little and rounded over them.
function turfCap(g, x, y, w) {
  const tuft = (px, py, rad) => g.arc(px, py, rad, 0, Math.PI);
  outlined(g, '#3a2a1b', () => {
    g.moveTo(x - 5, y + 2);
    g.lineTo(x + w + 5, y + 2);
    g.quadraticCurveTo(x + w + 6, y + 10, x + w, y + 11);
    for (let px = x + w; px > x; px -= 9) g.lineTo(px, y + 8 + ((px * 7) % 5));
    g.quadraticCurveTo(x - 6, y + 10, x - 5, y + 2);
    g.closePath();
  }, 1.8);
  const turf = g.createLinearGradient(0, y - 3, 0, y + 8);
  turf.addColorStop(0, '#79a24c');
  turf.addColorStop(1, '#3e6330');
  g.fillStyle = turf;
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - 6, y + 3);
  g.quadraticCurveTo(x - 6, y - 2, x, y - 1.5);
  g.lineTo(x + w, y - 1.5);
  g.quadraticCurveTo(x + w + 6, y - 2, x + w + 6, y + 3);
  for (let px = x + w + 3; px > x - 4; px -= 7 + ((px * 13) % 4)) tuft(px, y + 3, 3.6 + ((px * 3) % 2));
  g.closePath();
  g.fill();
  g.stroke();
  // What you stand on is still the brightest line in the picture.
  g.fillStyle = '#eef3c4';
  g.fillRect(x + 1, y - 1, w - 2, 2);
}

// Areas 4 and 5 (Nov 15, "triple A", following Area 3): a floating ledge in Emman's woods. The same rock as cliffGround (columns lit on
// the sun side, dark under the lip) but a block that narrows to a broken point underneath, roots hanging free below it, the turf cap
// and the duel's grass on top. Shapes and colours mine.
function huntLedge(g, pl, r) {
  const { x, y, w } = pl;
  const deep = clamp(w * 0.32, 30, 62);
  const pts = [];
  const n = Math.max(5, Math.round(w / 16));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    // Steep near the ends, deepest a little right of middle, ragged along the bottom.
    const fall = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7;
    pts.push([x + 3 + (w - 6) * u + (r() - 0.5) * 5, y + 8 + fall * deep * (0.75 + r() * 0.35)]);
  }
  const shape = () => {
    g.moveTo(x - 2, y);
    g.lineTo(x + w + 2, y);
    for (let i = n; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  };
  const face = g.createLinearGradient(0, y, 0, y + deep + 10);
  face.addColorStop(0, '#5e5747');
  face.addColorStop(0.4, '#3f4239');
  face.addColorStop(1, '#1a211d');
  outlined(g, face, shape, 2.4);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  // Columns, each dark on its left and lit on its right, with a crack or two across.
  for (let px = x - r() * 14; px < x + w; ) {
    const cw = 12 + r() * 22;
    g.fillStyle = r() < 0.5 ? `rgba(255,232,190,${0.04 + r() * 0.07})` : `rgba(4,8,7,${0.06 + r() * 0.12})`;
    g.fillRect(px, y + 6, cw, deep + 10);
    g.fillStyle = 'rgba(3,6,5,.5)';
    g.fillRect(px + cw - 1.4, y + 8 + r() * 6, 1.4, deep + 6);
    g.fillStyle = 'rgba(255,232,186,.18)';
    g.fillRect(px + cw - 3.4, y + 9, 1, deep * 0.6);
    if (r() < 0.6) {
      const cy = y + 16 + r() * deep * 0.6;
      g.fillStyle = 'rgba(3,6,5,.45)';
      g.fillRect(px + 2, cy, cw - 4, 1.3);
    }
    px += cw;
  }
  const across = g.createLinearGradient(x, 0, x + w, 0);
  across.addColorStop(0, 'rgba(6,10,12,.4)');
  across.addColorStop(0.35, 'rgba(6,10,12,0)');
  across.addColorStop(0.8, 'rgba(255,224,160,0)');
  across.addColorStop(1, 'rgba(255,224,160,.18)');
  g.fillStyle = across;
  g.fillRect(x - 4, y, w + 8, deep + 12);
  const lip = g.createLinearGradient(0, y + 4, 0, y + 24);
  lip.addColorStop(0, 'rgba(8,10,6,.6)');
  lip.addColorStop(1, 'rgba(8,10,6,0)');
  g.fillStyle = lip;
  g.fillRect(x - 4, y, w + 8, 24);
  g.restore();
  // Roots out of the underside, hanging free; a vine or two off the ends.
  g.lineCap = 'round';
  for (let i = 1; i < n; i += 1 + Math.floor(r() * 2)) {
    const [rx, ry] = pts[i];
    const len = 8 + r() * 26;
    g.strokeStyle = '#2a1e13';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(rx, ry - 3);
    g.quadraticCurveTo(rx + (r() - 0.5) * 10, ry + len * 0.6, rx + (r() - 0.5) * 8, ry + len);
    g.stroke();
  }
  for (const [vx, len] of [[x + 2, 22 + r() * 30], [x + w - 2, 26 + r() * 34], [x + w * (0.3 + r() * 0.4), 14 + r() * 24]]) {
    g.strokeStyle = '#2f5428';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(vx, y + 5);
    for (let d = 0; d <= len; d += 6) g.lineTo(vx + Math.sin(d * 0.21 + vx) * 2, y + 5 + d);
    g.stroke();
    for (let d = 6; d < len; d += 7) {
      const s = d % 14 < 7 ? 1 : -1;
      outlined(g, d % 21 < 7 ? '#5f8f45' : '#4a7838', () => g.ellipse(vx + Math.sin(d * 0.21 + vx) * 2 + s * 3.2, y + 5 + d, 3.4, 1.9, s * 0.6, 0, TAU), 1);
    }
  }
  g.lineCap = 'butt';
  g.strokeStyle = 'rgba(255,226,170,.38)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x + w - 1, y + 5);
  g.lineTo(pts[n][0] - 2, pts[n][1] - 2);
  g.stroke();
  turfCap(g, x, y, w);
  tuftGrass(g, x, y, w, r, 0.8);
}
const huntSprite = (pl) => sprite(`hunt${pl.x},${pl.y},${pl.w}`, [pl.x - 30, pl.y - 26, pl.w + 60, 120], (g) => huntLedge(g, pl, seeded((pl.x + 1000) * 17 + pl.y)));

function rockGround(g, pl, r, green = false) {
  const { x, y, w } = pl;
  const bottom = LAVA_Y + 34;
  const rows = Math.max(3, Math.round((bottom - y) / 24));
  const edge = (from, dir) => {
    const pts = [];
    for (let i = 1; i <= rows; i++) pts.push([from - dir * (r() * 7 + (i / rows) * 16), y + ((bottom - y) * i) / rows]);
    return pts;
  };
  const right = edge(x + w, 1);
  const left = edge(x, -1);
  const shape = () => {
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    for (const [a, b] of right) g.lineTo(a, b);
    for (const [a, b] of [...left].reverse()) g.lineTo(a, b);
    g.closePath();
  };
  const face = g.createLinearGradient(0, y, 0, y + 150);
  face.addColorStop(0, green ? '#b8a684' : '#c4a988');
  face.addColorStop(0.1, green ? '#7c6e5a' : '#8d7562');
  face.addColorStop(0.42, green ? '#424a44' : '#4b4a50');
  face.addColorStop(1, green ? '#16221e' : '#1d2531');
  outlined(g, face, shape);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  // Layers tilting along the mountain, broken here and there.
  g.strokeStyle = 'rgba(8,10,16,.36)';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let dy = 13 + r() * 5; dy < bottom - y; dy += 13 + r() * 17) {
    let px = x - 14 - r() * 40;
    let py = y + dy;
    g.moveTo(px, py);
    while (px < x + w + 20) {
      const run = 24 + r() * 60;
      px += run;
      py += (r() - 0.46) * 8;
      if (r() < 0.22) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
  }
  g.stroke();
  // Broad faces catching the sun, each with its shadow.
  for (let i = 0; i < w / 42; i++) {
    const px = x + r() * w;
    const py = y + 16 + r() * 90;
    const pw = 22 + r() * 46;
    const ph = 24 + r() * 56;
    g.fillStyle = `rgba(232,178,122,${0.05 + r() * 0.12})`;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + pw, py + ph * 0.5);
    g.lineTo(px + pw * 0.3, py + ph);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(6,9,14,.24)';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px - pw * 0.6, py + ph * 0.7);
    g.lineTo(px + pw * 0.3, py + ph);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = 'rgba(3,5,9,.6)';
  g.lineWidth = 2.2;
  g.beginPath();
  for (let i = 0; i < w / 90; i++) {
    let px = x + r() * w;
    let py = y + 18 + r() * 40;
    g.moveTo(px, py);
    for (let k = 0; k < 4; k++) {
      px += (r() - 0.5) * 20;
      py += 12 + r() * 20;
      g.lineTo(px, py);
    }
  }
  g.stroke();
  g.restore();
  // What you stand on is the brightest line in the picture.
  g.fillStyle = '#fff0cb';
  g.fillRect(x + 2, y + 1.2, w - 4, 2.8);
  if (green) {
    // Moss creeping down the face from the top.
    g.save();
    g.beginPath();
    shape();
    g.clip();
    g.fillStyle = 'rgba(70,112,52,.38)';
    for (let px = x + r() * 30; px < x + w; px += 30 + r() * 50) {
      g.beginPath();
      g.ellipse(px, y + 10 + r() * 30, 10 + r() * 18, 5 + r() * 9, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    return grassTop(g, x, y, w, r, 26);
  }
  g.fillStyle = '#fffaf0';
  for (let px = x + 12 + r() * 30; px < x + w - 24; px += 40 + r() * 70) {
    const len = 12 + r() * 30;
    g.beginPath();
    g.moveTo(px, y + 3.5);
    g.quadraticCurveTo(px + len * 0.5, y + 9 + r() * 6, px + len, y + 3.5);
    g.closePath();
    g.fill();
  }
}

// ---------- The sea of clouds: what you fall into up here. Two long pictures sliding past each other ----------

const CLOUD_W = 1500;
// Extra width past the repeat, so two strips overlap: edge to edge they leave a thin line.
const CLOUD_OVERLAP = 4;
// fog: the thinner, lower, greener version for the mountain's foot (Adrian, Nov 6: fog down there, fewer clouds).
const cloudStrip = (back, fog) =>
  sprite(`clouds${back}${fog}`, [0, -86, CLOUD_W + CLOUD_OVERLAP, 210], (g) => {
    const r = seeded(back ? 3307 : 8123);
    // Big heaps, each edged with small ones, so the top reads as cloud and not as a row of balls.
    const puffs = [];
    for (let x = 0; x < CLOUD_W; x += 70 + r() * 90) {
      const big = fog ? 14 + r() * 14 : 24 + r() * 20;
      const y = 12 + r() * 12;
      puffs.push([x, y, big]);
      for (let a = -2.7; a < -0.4; a += 0.42) {
        const s = big * (0.3 + r() * 0.22);
        puffs.push([x + Math.cos(a) * big * 0.96, y + Math.sin(a) * big * 0.92, s]);
      }
    }
    puffs.sort((a, b) => a[1] - b[1]);
    // Each ball is lit along its top: the sunlit colour first, then the body again a little lower.
    // 'mist': Kalpe's gorge, the same fog gone cold and grey.
    const grey = fog === 'mist';
    // 'night': Area 14's summit, the cloud sea under the moon.
    const night = fog === 'night';
    // 'dawn': Kalpe's gorge at sunrise, dark cloud lit orange along the tops.
    const dawn = fog === 'dawn';
    const lit = dawn ? (back ? '#a86a4c' : '#e0956a') : night ? (back ? '#7f8aa4' : '#b4bfd6') : grey ? (back ? '#dcded8' : '#f2f3ee') : fog ? (back ? '#dfe7da' : '#f3f6ee') : back ? '#ffdca8' : '#fffdf2';
    const body = g.createLinearGradient(0, -40, 0, 118);
    body.addColorStop(0, dawn ? (back ? '#5a4442' : '#7a5a50') : night ? (back ? '#4e5a78' : '#6e7a98') : grey ? (back ? '#c4c8c3' : '#e2e4de') : fog ? (back ? '#c6d1c3' : '#e4eadf') : back ? '#e2a97c' : '#ffe5ba');
    body.addColorStop(0.3, dawn ? (back ? '#2e2c38' : '#46404a') : night ? (back ? '#2e3854' : '#46516e') : grey ? (back ? '#99a19f' : '#bcc2bf') : fog ? (back ? '#9cae9f' : '#bdcabb') : back ? '#b98a72' : '#f0c998');
    body.addColorStop(1, dawn ? (back ? '#0c1020' : '#161a2c') : night ? (back ? '#0c1222' : '#161e34') : grey ? (back ? '#4e585a' : '#6e787a') : fog ? (back ? '#4f645c' : '#71857b') : back ? '#5c6170' : '#9a8476');
    for (const shift of [-CLOUD_W, 0, CLOUD_W]) {
      for (const [x, y, s] of puffs) {
        if (x + shift + s < 0 || x + shift - s > CLOUD_W + CLOUD_OVERLAP) continue;
        g.fillStyle = lit;
        g.beginPath();
        g.arc(x + shift, y, s, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = body;
        g.beginPath();
        g.arc(x + shift - s * 0.08, y + s * 0.2, s * 0.97, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = body;
    g.fillRect(0, 22, CLOUD_W + CLOUD_OVERLAP, 110);
  });

function drawClouds(g, view, t, back, fog = false) {
  const c = cloudStrip(back, fog);
  const slide = ((t * (back ? 0.006 : -0.012) * (fog ? 0.6 : 1)) % CLOUD_W + CLOUD_W) % CLOUD_W;
  const y = (back ? LAVA_Y - 2 : LAVA_Y + 14) + (fog ? 14 : 0) + Math.sin(t * 0.0007 + (back ? 1 : 0)) * 2.5;
  const left = view.l - SHAKE_ROOM;
  const right = view.l + view.w + SHAKE_ROOM;
  for (let x = Math.floor((left - slide) / CLOUD_W) * CLOUD_W + slide; x < right; x += CLOUD_W) stamp(g, c, x, y);
}

// ---------- A campaign road: floors far past the arena's width, under a slower-moving forest ----------

export const ROAD_DRIFT = 0.2;
// Room behind the start, so you begin well clear of a phone's joystick.
export const ROAD_LEFT = 320;

// One long picture, drawn once, that slides at a fifth of the camera's speed.
export function bakeRoad(view, q, road) {
  const wide = view.w + SHAKE_ROOM * 2 + (road.end + ROAD_LEFT) * ROAD_DRIFT;
  const tall = view.h + SHAKE_ROOM * 2;
  const c = document.createElement('canvas');
  c.width = Math.round(wide * q);
  c.height = Math.round(tall * q);
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  g.translate(0, SHAKE_ROOM - view.t);
  // The sun starts ahead of you and slides past as you climb. Out of Ken's arena it starts where his arena had it: the middle of the screen, with the camera centred on the floor.
  const arenaSun = view.w * SUN_ACROSS + SHAKE_ROOM + (W / 2 - view.w / 2 + ROAD_LEFT) * ROAD_DRIFT;
  if (road.arena === RIDGE_MAP) dawnBackdrop(g, view, seeded(6421), 0, view.t - SHAKE_ROOM, wide, tall, arenaSun);
  else if (road.rock) dawnBackdrop(g, view, seeded(6421), 0, view.t - SHAKE_ROOM, wide, tall, view.w * 0.74);
  // Area 7 (Nov 15): the town he sank, under his cave (drains.js). The grove's own picture has his side walls, meant for the arena only.
  else if (road.arena === GROVE_MAP) (road.sewer ? drownedTownBackdrop : groveBackdrop)(g, view, seeded(5503), 0, view.t - SHAKE_ROOM, wide, tall);
  else if (road.arena === GROTTO_MAP || road.dark) caveBackdrop(g, view, seeded(road.dark ? 5179 : 3371), 0, view.t - SHAKE_ROOM, wide, tall);
  else if (road.town) townBackdrop(g, view, seeded(6151), 0, view.t - SHAKE_ROOM, wide, tall);
  // Area 18: Mae's night and far shore the whole way. Its own moon sits under the first screen's picture, which has hers.
  else if (road.crossing) {
    const r = seeded(7243);
    eavesSky(g, r, 0, view.t - SHAKE_ROOM, wide, tall);
    eavesFar(g, r, 0, wide);
  }
  // Area 14: the escape's canyon at night, the foundry at the end.
  else if (road.search) {
    canyonBackdrop(g, view, seeded(9187), 0, view.t - SHAKE_ROOM, wide, tall);
    // Where the mountain ends in the long picture: the bridgehouse's far wall, standing a little past the middle of the screen.
    const wall = road.search.quay + 430;
    worksMountain(g, seeded(9241), SHAKE_ROOM + view.w * 0.55 + (wall - view.w * 0.55 + ROAD_LEFT) * ROAD_DRIFT, view.t - SHAKE_ROOM + tall);
  }
  // Area 1 (Nov 15): The Drop's night on the mountain (snow.js). Area 2: The Boss's mine (mine.js).
  else if (road.snow) snowBackdrop(g, view, 0, view.t - SHAKE_ROOM, wide, tall);
  // Area 5, Larchfall: larchfall.js draws its own back at its depths, also when the camera climbs; nothing of this shows.
  // Area 20, the Lantern Basin (Dec 7): basin.js draws its own night at its depths; nothing of this shows.
  else if (road.larch || road.basin) {
    g.fillStyle = '#0e1832';
    g.fillRect(0, view.t - SHAKE_ROOM, wide, tall);
  }
  // Area 7, Rootwater: rootwater.js draws its own sky and layers at their depths; nothing of this shows. Area 9 too (killpit.js).
  else if (road.root || road.pit) {
    g.fillStyle = '#1b3326';
    g.fillRect(0, view.t - SHAKE_ROOM, wide, tall);
  }
  else if (road.mine) mineBackdrop(g, view, 0, view.t - SHAKE_ROOM, wide, tall);
  // Area 2's counting house draws its own room (counting.js); nothing of this shows.
  else if (road.bank) {
    g.fillStyle = '#030202';
    g.fillRect(0, view.t - SHAKE_ROOM, wide, tall);
  } else hollowBackdrop(g, view, seeded(9127), 0, view.t - SHAKE_ROOM, wide, tall);
  if (road.arena !== undefined || road.shopStart) {
    // The first screen is the fight's own picture, with the same seed and framing, fading into the long one as you walk out.
    // Area 10 does the same with William's workshop, where Area 9 ended.
    const shown = view.w + SHAKE_ROOM * 2;
    const l = (W - view.w) / 2;
    const first = document.createElement('canvas');
    first.width = Math.round(shown * q);
    first.height = c.height;
    const fg = first.getContext('2d');
    fg.scale(q, q);
    fg.save();
    fg.translate(SHAKE_ROOM - l, SHAKE_ROOM - view.t);
    const r = seeded(4217 + (road.arena ?? 0) * 991);
    if (road.arena === RIDGE_MAP) dawnBackdrop(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall, l + view.w * SUN_ACROSS);
    else if (road.arena === GROVE_MAP) groveBackdrop(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall);
    else if (road.arena === GROTTO_MAP) grottoBack(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall);
    // Area 12: Shade's Hush with its floors left out; the road draws those, because you walk out of them.
    // Area 16 since Dec 5: her Shroud Hall stands in the world (shroud.js drawHallRoad), so nothing here.
    else if (road.arena === HUSH_MAP && road.hall !== undefined);
    else if (road.arena === HUSH_MAP) hushArena(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall, MAPS[HUSH_MAP].platforms, true);
    // Area 18: Mae's sky and far shore. Her hall, tree, rock and bridge stand in the world (eavesWorldSprite), because you walk past them.
    else if (road.arena === EAVES_MAP) eavesArena(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall, MAPS[EAVES_MAP].platforms, true, 'back');
    // Area 15's Mech Bay is a building you walk out of, drawn in the world (drawRoad), so the long picture is all town from the start.
    else if (road.arena === BAY_MAP);
    // Area 14's workshop is the same: a building you walk out of (drawSearchBack).
    else if (road.arena === WORK_MAP);
    else if (road.shopStart) workshopBackdrop(fg, { ...view, l }, seeded(7717), l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall);
    else hollowBackdrop(fg, { ...view, l }, r, l - SHAKE_ROOM, view.t - SHAKE_ROOM, shown, tall);
    fg.restore();
    fg.globalCompositeOperation = 'destination-out';
    const away = fg.createLinearGradient(shown * 0.62, 0, shown, 0);
    away.addColorStop(0, 'rgba(0,0,0,0)');
    away.addColorStop(1, 'rgba(0,0,0,1)');
    fg.fillStyle = away;
    fg.fillRect(0, 0, shown, tall);
    g.drawImage(first, (l + ROAD_LEFT) * ROAD_DRIFT, view.t - SHAKE_ROOM, shown, tall);
  }
  c.wide = wide;
  c.tall = tall;
  // A road that ends in another land gets that land's picture too, sliding the same way over its last stretch.
  const fade = road.jungle ?? road.woods ?? road.river ?? road.cave ?? road.works ?? road.home ?? road.gorge;
  if (fade) {
    const far = view.w + SHAKE_ROOM * 2 + (road.end - fade.from) * ROAD_DRIFT;
    const j = document.createElement('canvas');
    j.width = Math.round(far * q);
    j.height = c.height;
    const jg = j.getContext('2d', { alpha: false });
    jg.scale(q, q);
    jg.translate(0, SHAKE_ROOM - view.t);
    if (road.woods) hollowBackdrop(jg, view, seeded(9127), 0, view.t - SHAKE_ROOM, far, tall);
    else if (road.river) riverBackdrop(jg, view, seeded(3371), 0, view.t - SHAKE_ROOM, far, tall);
    // Area 7's drains: the brick breaks off into raw cave three quarters across the screen when you stand at the goal.
    else if (road.cave && road.sewer) drainBackdrop(jg, view, seeded(3371), 0, view.t - SHAKE_ROOM, far, tall, SHAKE_ROOM + view.w * 0.75 + (road.goal.x - fade.from) * ROAD_DRIFT);
    else if (road.cave) caveBackdrop(jg, view, seeded(3371), 0, view.t - SHAKE_ROOM, far, tall);
    else if (road.works) workshopBackdrop(jg, view, seeded(7717), 0, view.t - SHAKE_ROOM, far, tall);
    else if (road.home) homeBackdrop(jg, view, seeded(8803), 0, view.t - SHAKE_ROOM, far, tall);
    // Area 18 ends at the foot of Kalpe's rig: its sunrise and far ranges.
    else if (road.gorge) bakeRigFar(jg, view, seeded(4217 + RIG_MAP * 991), 0, view.t - SHAKE_ROOM, far, tall);
    else groveBackdrop(jg, view, seeded(5503), 0, view.t - SHAKE_ROOM, far, tall);
    j.wide = far;
    j.tall = tall;
    c.next = j;
  }
  return c;
}

// ---------- The opening scene: the same pass the evening before Area 1, a ledge that ends in a sheer drop ----------

export const SCENE_EDGE = 660;

// mode: 'cliff' is the ledge at dusk, 'dusk' the same sky with no ledge, 'morning' the sky at first light (the walk down to Area 1).
export function bakeCliff(view, q, mode = 'cliff') {
  const c = document.createElement('canvas');
  const wide = view.w + SHAKE_ROOM * 2;
  const tall = view.h + SHAKE_ROOM * 2;
  c.width = Math.round(wide * q);
  c.height = Math.round(tall * q);
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  g.translate(SHAKE_ROOM - view.l, SHAKE_ROOM - view.t);
  const left = view.l - SHAKE_ROOM;
  const top = view.t - SHAKE_ROOM;
  // The sun sits just past the drop, so whoever stands at the edge is black against it.
  dawnBackdrop(g, view, seeded(2207), left, top, wide, tall, SCENE_EDGE + 170);
  // Dusk, not dawn: the same sky burnt red and sinking. No purple, by Adrian's rule.
  const dusk = g.createLinearGradient(0, top, 0, H);
  dusk.addColorStop(0, '#4a2c22');
  dusk.addColorStop(0.5, '#c8784a');
  dusk.addColorStop(1, '#d88a52');
  if (mode !== 'morning') {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = dusk;
    g.fillRect(left, top, wide, tall);
    g.globalCompositeOperation = 'source-over';
  }
  if (mode === 'cliff') rockGround(g, { x: left - 30, y: 420, w: SCENE_EDGE - left + 30 }, seeded(5113));
  return c;
}

// Out of a boss's arena the camera starts centred, the way the fight had it, and eases to its usual spot as you walk to the exit.
const ARENA_OUT = 900;
// How far off the fight's frame a road with `fightFrame` has let go at x: 0 held, 1 the road's own, eased.
export function fightHold(road, x) {
  const ff = road.fightFrame;
  if (!ff) return 1;
  const k = clamp((x - ff[0]) / (ff[1] - ff[0]), 0, 1);
  return k * k * (3 - 2 * k);
}
export function roadCamera(road, x, view) {
  // Area 16: inside the outfitter, the camera keeps to its room (in the middle when the screen is wider than it).
  const room = road.shop?.room;
  if (room && x < room.x + room.w + 200) return view.w >= room.w ? room.x + room.w / 2 - view.w / 2 : clamp(x - view.w / 2, room.x, room.x + room.w - view.w);
  // Area 9: it follows you from the start (Nov 26, later, Adrian), and never looks further left than Emman's fight did.
  if (road.pit) {
    const fight = (W - view.w) / 2;
    // Out of the absorb (Nov 29, Adrian: unnoticeable): you start where you stood across the fight's frame (`enter.at`), so it doesn't
    // move, easing to the road's 0.38 over your first 700 px to the right.
    const e = road.enter;
    const at = e?.at === undefined ? 0.38 : e.at + (0.38 - e.at) * clamp((x - e.x) / 700, 0, 1);
    return clamp(x - view.w * at, fight, Math.max(fight, road.end - view.w));
  }
  // Area 13 (Dec 7, Adrian: its start locked like Area 12's fight): `fightFrame` [x0, x1] holds the fight's own frame while you're left
  // of x0 (in the basin, on his ledge), then eases over to the road's follow by x1, so the way on comes into sight as you go right.
  // client.js `roadCam` holds its height the same way (`fightHold`).
  // Area 18 (Dec 7): the way on is to the left, so x1 < x0: held right of x0, let go by x1, and free to look left of the fight's frame.
  const ff = road.fightFrame;
  if (ff) {
    const fight = (W - view.w) / 2;
    const leftward = ff[1] < ff[0];
    const follow = clamp(x - view.w * (road.lookAhead ?? 0.38), leftward ? road.left ?? -ROAD_LEFT : fight, Math.max(fight, road.end - view.w));
    return fight + (follow - fight) * fightHold(road, x);
  }
  const centre = road.arena !== undefined ? clamp((ARENA_OUT - x) / (ARENA_OUT - W / 2), 0, 1) * view.w * 0.12 : 0;
  // Area 16: down the lift, the cliff it came down is the left edge of the world.
  // Area 1's second half (Nov 16): its hoist tower is behind the start, so the road says where its world begins (`left`).
  const left = road.lift && x > road.lift.walls[0] ? road.lift.left : road.left ?? -ROAD_LEFT;
  // Area 11 (Nov 27): never further left than Bourbon's fight looked, so its first frame is the fight's last.
  if (road.hall) {
    const l = clamp(x - view.w * (road.lookAhead ?? 0.38) - centre, road.left + (W - view.w) / 2, road.end - view.w);
    // Area 16 out of Shade's absorb (Dec 5): the fight's frame (`enter.l`) first, easing to the road's over your first 700 px.
    const e = road.enter;
    return e?.l === undefined ? l : e.l + (l - e.l) * clamp(Math.abs(x - e.x) / 700, 0, 1);
  }
  // Area 1's run (Nov 27): `lookAhead`, how far along the view you stand, less to see more ahead. Area 1's depot (Nov 28): `leanLeft`
  // [x0, x1, at, edge] stands you at `at` of the view by x0; at x1 the view's left edge is at `edge` (or the usual, if that's further
  // right), easing to the usual over the next 400.
  const ll = road.leanLeft;
  const ahead = road.lookAhead ?? 0.38;
  let at = ahead;
  if (ll) {
    // No edge (Rootwater's [x0, x1, at]): the usual look ahead past x1, as before Dec 14 (a missing edge made the camera NaN, stuck).
    const near = ll[3] === undefined ? ahead : Math.min(ahead, (ll[1] - ll[3]) / view.w);
    at = x < ll[1] ? ll[2] + (near - ll[2]) * clamp((x - ll[0]) / (ll[1] - ll[0]), 0, 1) : near + (ahead - near) * clamp((x - ll[1]) / 400, 0, 1);
  }
  // Area 1's walk to the bridge (Nov 29, later): `leanAhead` [x0, x1, at] eases you toward `at` of the view from x0 to x1, so Big Juno at
  // his crate on the far rock comes into sight before you reach the bridge.
  const la = road.leanAhead;
  if (la) at += (la[2] - at) * clamp((x - la[0]) / (la[1] - la[0]), 0, 1);
  return clamp(x - view.w * at - centre, left, Math.max(left, road.end - view.w));
}

export function drawRoadBack(g, back, view, road) {
  waterTown = null;
  // Area 5, Larchfall: the river's water, only where larchfall.js paints it (its gaps); the long water band stays off.
  // Area 7, Rootwater: the same; its water is rootwater.js's.
  // Area 9: the Kill Pit's (its stakes are in killpit.js's picture; past it, nothing under the land).
  // Area 11, The Sunken Steps (Nov 27): its own water, under its floors (sunkart.js).
  // Area 1's train (Nov 28): its own night, moving past (train.js); nothing under the cars but the track.
  // Area 13 (Nov 29): the Fishery and the drains draw their own water (huntart.js), the run from the cage its own (clockart.js).
  // Area 14 (Nov 29): its own (drownway.js).
  // Area 1's Old Drain (Dec 11): its own, Area 14's (olddrain.js).
  if (road.larch || road.root || road.pit || road.sunk || road.train || road.hunt || road.drown || road.drain) {
    theme = road.pit ? THEMES[KILL_PIT] : RIVER_THEME;
    split = null;
    pitMix = 1;
    return;
  }
  // Area 18's store bay (Dec 7): the Workbench's own pit under its floors (storeroom.js draws the grinder). Its Drive Room (Dec 8) too:
  // driveroad.js draws all of it. Dec 8 (Adrian: no orange liquid, grinder only): the fight's own theme, no band, no lava light.
  if (road.store || road.drive) {
    theme = THEMES[10];
    split = null;
    return;
  }
  // Roughly where you are: the camera keeps you this far across the screen.
  const you = view.l + view.w * 0.38;
  const fade = road.jungle ?? road.woods ?? road.river ?? road.cave ?? road.works ?? road.home ?? road.gorge;
  const mix = fade ? clamp((you - fade.from) / (fade.to - fade.from), 0, 1) : 0;
  // Area 12: her mist, candles and water until his door, then a dry canyon with no water at all (Adrian, Nov 7).
  // Area 15: the bay's molten metal under its floors, then the canals' dark water.
  // Switched once the bay is off the screen, so its lamps and chains never blink out in view.
  // Area 16: the bay's until the lift takes you down (the camera is then never left of the cliff).
  if (road.town || road.basin) theme = (road.lift ? view.l < road.lift.left - 5 && !(road.shop && view.l < road.shop.room.x + road.shop.room.w) : you < 1400) ? THEMES[BAY_MAP] : CANAL_THEME;
  // Lantern Row's water is its own (townwater.js, Dec 8).
  if (road.town) waterTown = road;
  // Area 15 walks out of the bay through the shutter that rose in the fight, over the right rack: its tools aren't hung there any more.
  BAY.open = !!(road.town || road.basin);
  // Area 14: his workshop's pit until you're out on the roofs, then the cloud sea.
  if (road.search) theme = you < 1150 ? WORK_IRON : SUMMIT_THEME;
  // Area 18: Mae's pond with her moon on it and the crane's lanterns out, the same dark water up the valley, then the gorge's mist.
  split = null;
  if (road.crossing) {
    craneLit = false;
    split = { x: road.crossing.gorge, left: you < road.crossing.bank ? THEMES[EAVES_MAP] : CANAL_THEME, right: GORGE_THEME };
  }
  // Area 1 (Nov 15, Adrian: no lava): nothing under the mine but the dark (mine.js draws it).
  if (road.mine) {
    theme = MINE_THEME;
    pitMix = 1;
  }
  // Area 1, The Drop: the cloud sea under the mountain (a fall is a mist fall).
  if (road.snow) theme = SUMMIT_THEME;
  if (road.home) {
    theme = THEMES[HUSH_MAP];
    pitMix = mix;
    // Area 16's Shroud Hall (Dec 5) has its ring candles too, where the road moved it.
    floorCandlesOnly = road.hall === undefined;
    candleShift = road.hall ?? 0;
  }
  if (road.woods) {
    // Clouds up high, fog lower down, and both while you're coming down.
    theme = mix < 1 ? THEMES[RIDGE_MAP] : THEMES[HOLLOW_MAP];
    fogMix = mix < 1 ? mix : 0;
  }
  // Area 7: the grove's black water turns into the river's once the river is mostly in view.
  if (road.river) theme = mix > 0.5 ? RIVER_THEME : THEMES[GROVE_MAP];
  // Area 7 since Nov 6: into Rods' cave, where the water goes still and black.
  // Its drains (Nov 15): murky green-brown water with scum on it.
  if (road.cave) theme = mix > 0.5 ? (road.sewer ? SEWER_THEME : THEMES[GROTTO_MAP]) : THEMES[GROVE_MAP];
  if (mix < 1) g.drawImage(back, view.l - SHAKE_ROOM - (view.l + ROAD_LEFT) * ROAD_DRIFT, view.t - SHAKE_ROOM, back.wide, back.tall);
  if (mix > 0) {
    g.globalAlpha = mix;
    g.drawImage(back.next, view.l - SHAKE_ROOM - Math.max(0, you - fade.from) * ROAD_DRIFT, view.t - SHAKE_ROOM, back.next.wide, back.next.tall);
    g.globalAlpha = 1;
  }
}

// A boss's arena at the start of the road after it: the same walls and floors as the fight, but part of the world rather than the backdrop, because you walk out of them.
const arenaCliffSprite = () => sprite('arenacliffs', [-420, 0, 2380, H + SHAKE_ROOM + 4], (g) => ridgeCliffs(g, seeded(4217), -420, 2380, true));
const ledgeSprite = (pl, map) =>
  map === GROTTO_MAP
    ? // Rods' shelves, the same wet stone as his fight.
      sprite(`gledge${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, (pl.y === 420 ? LAVA_Y + 30 : pl.y + 72) - pl.y + 4], (g) => caveLedge(g, pl, seeded((pl.x + 1000) * 19 + pl.y), pl.y === 420))
    : map === GROVE_MAP
    ? // Bourbon's slabs, the same as in his fight.
      sprite(`slab${pl.x},${pl.y},${pl.w}`, [pl.x - 16, pl.y - 14, pl.w + 32, 112], (g) => slabPlatform(g, pl, seeded((pl.x + 1000) * 13 + pl.y)))
    : map === HOLLOW_MAP
    ? // Emman's hollow (Nov 15): Area 3's cliff under the main floor, turfed floating ledges for the rest.
      pl.tower
      ? rockSprite(pl, true, 1)
      : huntSprite(pl)
    : sprite(`ledge${pl.x},${pl.y},${pl.w}${map}`, [pl.x - 50, pl.y - 8, pl.w + 100, pl.tower ? H + SHAKE_ROOM + 12 - pl.y : 44], (g) => {
        const r = seeded((pl.x + 1000) * 13 + pl.y);
        if (pl.tower) rockTower(g, pl, r, pl.tower);
        rockLedge(g, pl, r, map === HOLLOW_MAP || pl.green);
      });

export const groveSlab = (pl) => ledgeSprite(pl, GROVE_MAP);

const rockSprite = (pl, green, lush) =>
  lush === undefined
    ? sprite(`rock${pl.x},${pl.y},${pl.w}${green ? 'g' : ''}`, [pl.x - 22, pl.y - 8, pl.w + 44, LAVA_Y + 46 - pl.y], (g) => rockGround(g, pl, seeded((pl.x + 1000) * 11 + pl.y + 307), green))
    : sprite(`cliff${pl.x},${pl.y},${pl.w},${lush}`, [pl.x - 30, pl.y - 26, pl.w + 60, LAVA_Y + 64 - pl.y], (g) => cliffGround(g, pl, seeded((pl.x + 1000) * 11 + pl.y + 307), lush)); // A floor can start left of 0, and a negative seed gives negative randoms: the layer loop would never end.

// Area 1's dash lesson: a boulder outcrop on the road with a low tunnel through its base. The art spans exactly the roof, the same span where jumping is off (underRoof), and the tunnel's ceiling is ROOF_GAP over the floor.
const ROOF_FLARE = 20;
const ROOF_RISE = 290;
const overhangSprite = (roof) =>
  sprite(`overhang${roof.x},${roof.y},${roof.w}`, [roof.x - ROOF_FLARE, roof.y - ROOF_RISE - 30, roof.w + ROOF_FLARE * 2, ROOF_RISE + 34], (g) => roofRock(g, roof, seeded(roof.x * 7 + 911)));

function roofRock(g, roof, r) {
  const { x, w } = roof;
  const floor = roof.y;
  const low = floor - ROOF_GAP;
  const top = floor - ROOF_RISE;

  // Inside the tunnel: the back wall, darkest in the middle where the daylight doesn't reach.
  const back = g.createLinearGradient(x, 0, x + w, 0);
  back.addColorStop(0, '#3a3a40');
  back.addColorStop(0.18, '#1b1e26');
  back.addColorStop(0.82, '#1b1e26');
  back.addColorStop(1, '#3a3a40');
  g.fillStyle = back;
  g.fillRect(x, low - 6, w, floor - low + 6);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1.5;
  g.beginPath();
  for (let py = low + 8; py < floor - 4; py += 9 + r() * 6) {
    let px = x + r() * 30;
    while (px < x + w - 20) {
      const len = 14 + r() * 40;
      g.moveTo(px, py + (r() - 0.5) * 3);
      g.lineTo(px + len, py + (r() - 0.5) * 3);
      px += len + 10 + r() * 30;
    }
  }
  g.stroke();

  // The outcrop: near-upright sides that lean in a little as they climb, a lumpy top, and a lip over the tunnel that never hangs below `low`.
  const ring = [];
  const sideSteps = 6;
  for (let i = 0; i <= sideSteps; i++) {
    const t = i / sideSteps;
    ring.push([x + 4 + t * t * 46 + (r() - 0.5) * 8, low - 4 - (low - top) * t]);
  }
  const crown = Math.round(w / 34);
  for (let i = 1; i < crown; i++) {
    const t = i / crown;
    ring.push([x + 50 + (w - 100) * t, top - Math.sin(t * Math.PI) * 32 + (r() - 0.5) * 14]);
  }
  for (let i = sideSteps; i >= 0; i--) {
    const t = i / sideSteps;
    ring.push([x + w - 4 - t * t * 46 + (r() - 0.5) * 8, low - 4 - (low - top) * t]);
  }
  // The lip, right to left: rounded at both mouths, uneven in between, always at or above the ceiling.
  const lip = Math.round(w / 16);
  for (let i = lip; i >= 0; i--) {
    const t = i / lip;
    const mouth = Math.max(0, 1 - Math.min(t, 1 - t) * 9);
    ring.push([x + w * t, low - r() * 5 - mouth * mouth * 12]);
  }
  const shape = () => {
    g.moveTo(ring[0][0], ring[0][1]);
    for (const [a, b] of ring) g.lineTo(a, b);
    g.closePath();
  };
  // Sun on the top, shadow toward the base, in the road's own browns and slate.
  const face = g.createLinearGradient(0, top, 0, low);
  face.addColorStop(0, '#c4a988');
  face.addColorStop(0.12, '#8d7562');
  face.addColorStop(0.55, '#4b4a50');
  face.addColorStop(1, '#262c38');
  outlined(g, face, shape);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  // Layers, broken here and there, like the cliffs around it.
  g.strokeStyle = 'rgba(8,10,16,.34)';
  g.lineWidth = 1.8;
  g.beginPath();
  for (let py0 = low - 12 - r() * 6; py0 > top + 10; py0 -= 13 + r() * 17) {
    let px = x - 10;
    let py = py0;
    g.moveTo(px, py);
    while (px < x + w + 10) {
      px += 24 + r() * 56;
      py += (r() - 0.46) * 7;
      if (r() < 0.22) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
  }
  g.stroke();
  // Broad faces catching the sun, each with its shadow.
  for (let i = 0; i < w / 40; i++) {
    const px = x + 10 + r() * (w - 20);
    const py = top + 20 + r() * (low - top - 80);
    const pw = 22 + r() * 44;
    const ph = 24 + r() * 50;
    g.fillStyle = `rgba(232,178,122,${0.05 + r() * 0.12})`;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + pw, py + ph * 0.5);
    g.lineTo(px + pw * 0.3, py + ph);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(6,9,14,.24)';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px - pw * 0.6, py + ph * 0.7);
    g.lineTo(px + pw * 0.3, py + ph);
    g.closePath();
    g.fill();
  }
  // Deep cracks running down from the top.
  g.strokeStyle = 'rgba(3,5,9,.55)';
  g.lineWidth = 2.2;
  g.beginPath();
  for (let i = 0; i < w / 80; i++) {
    let px = x + 20 + r() * (w - 40);
    let py = top + 10 + r() * 50;
    g.moveTo(px, py);
    for (let k = 0; k < 5; k++) {
      px += (r() - 0.5) * 20;
      py += 12 + r() * 22;
      g.lineTo(px, Math.min(py, low - 8));
    }
  }
  g.stroke();
  // The lip is turned away from the sky.
  const shade = g.createLinearGradient(0, low - 34, 0, low);
  shade.addColorStop(0, 'rgba(6,8,14,0)');
  shade.addColorStop(1, 'rgba(6,8,14,.5)');
  g.fillStyle = shade;
  g.fillRect(x - 10, low - 34, w + 20, 36);
  g.restore();
  // Old snow on the top, like the road's own rock.
  g.fillStyle = '#fffaf0';
  for (let i = sideSteps + 2; i < sideSteps + crown - 2; i += 1 + Math.floor(r() * 2)) {
    const [a, b] = ring[i];
    const len = 14 + r() * 22;
    g.beginPath();
    g.moveTo(a - len / 2, b + 2);
    g.quadraticCurveTo(a, b - 3, a + len / 2, b + 2);
    g.quadraticCurveTo(a, b + 6 + r() * 4, a - len / 2, b + 2);
    g.fill();
  }
}

const plankSprite = (pl, mossy) =>
  sprite(`plank${pl.x},${pl.y},${pl.w}${mossy ? 'm' : ''}`, [pl.x - 4, pl.y - 4, pl.w + 8, LAVA_Y + 16 - pl.y], (g) => {
    const r = seeded(pl.x * 7 + pl.y + 991);
    plankPlatform(g, pl, r, LAVA_Y + 8 - pl.y - 14);
    if (mossy) mossDrape(g, pl.x - 1, pl.y, pl.w + 2, r, 8);
  });

// The way into Bourbon's land: two old stone posts, overgrown, with his horns over the gap.
// The way down off the pass: two standing stones, which rise out of the rock once the road is clear.
const STONE_GATE_BOX = [-66, -120, 132, 124];
const stoneGateSprite = () =>
  sprite('stonegate', STONE_GATE_BOX, (g) => {
    for (const dir of [-1, 1]) {
      const stone = g.createLinearGradient(dir * 52 - 12, 0, dir * 52 + 12, 0);
      stone.addColorStop(0, '#39404b');
      stone.addColorStop(1, '#b89b7c');
      outlined(g, stone, () => {
        g.moveTo(dir * 38, 2);
        g.lineTo(dir * 41, -96);
        g.lineTo(dir * 52, -114);
        g.lineTo(dir * 63, -96);
        g.lineTo(dir * 62, 2);
        g.closePath();
      });
      g.fillStyle = '#fff4dc';
      g.beginPath();
      g.moveTo(dir * 44, -98);
      g.lineTo(dir * 52, -113);
      g.lineTo(dir * 61, -98);
      g.lineTo(dir * 52, -103);
      g.closePath();
      g.fill();
    }
  });

// His box: a long footlocker, iron bands and a gold clasp, with height marks scratched into the front like the ones on the road.
const brotherBoxSprite = (opened) =>
  sprite(`brotherbox${opened}`, [-60, -70, 120, 74], (g) => {
    if (opened) {
      const lid = g.createLinearGradient(0, -66, 0, -36);
      lid.addColorStop(0, '#6d4c30');
      lid.addColorStop(1, '#2b1d14');
      outlined(g, lid, () => {
        g.moveTo(-50, -36);
        g.lineTo(-44, -66);
        g.lineTo(44, -66);
        g.lineTo(50, -36);
        g.closePath();
      });
    }
    const wood = g.createLinearGradient(0, -38, 0, 0);
    wood.addColorStop(0, '#7a5636');
    wood.addColorStop(1, '#3a281b');
    outlined(g, wood, () => g.roundRect(-48, -36, 96, 36, 3));
    g.strokeStyle = 'rgba(10,8,6,.5)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-46, -24);
    g.lineTo(46, -24);
    g.moveTo(-46, -12);
    g.lineTo(46, -12);
    g.stroke();
    g.strokeStyle = 'rgba(255,244,220,.65)';
    for (const [x, top] of [[-22, -28], [-16, -24], [-10, -20]]) {
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x, -7);
      g.stroke();
    }
    if (opened) {
      g.fillStyle = '#0b0806';
      g.fillRect(-46, -40, 92, 6);
    } else outlined(g, '#8a6240', () => g.roundRect(-50, -48, 100, 14, 4));
    for (const x of [-36, 28]) outlined(g, '#454b55', () => g.rect(x, opened ? -36 : -48, 8, opened ? 36 : 48), 1.5);
    if (!opened) outlined(g, GOLD, () => g.roundRect(-7, -40, 14, 12, 2), 1.5);
  });

const hisRifleSprite = () =>
  sprite('hisrifle', [-52, -24, 104, 36], (g) => {
    g.scale(1.7, 1.7);
    g.translate(-19, 0);
    drawGun(g, SNIPER_GUN, 0, 0);
  });

const mossGateSprite = () =>
  sprite('mossgate', [-70, -158, 140, 162], (g) => {
    const r = seeded(7719);
    for (const dir of [-1, 1]) {
      g.strokeStyle = INK;
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(dir * 10, -122);
      g.lineTo(dir * 28, -148);
      g.moveTo(dir * 20, -136);
      g.lineTo(dir * 40, -138);
      g.stroke();
      g.strokeStyle = '#8c9384';
      g.lineWidth = 4;
      g.stroke();
      g.lineCap = 'butt';
    }
    for (const x of [-46, 46]) {
      const stone = g.createLinearGradient(x - 12, 0, x + 12, 0);
      stone.addColorStop(0, '#50594c');
      stone.addColorStop(0.45, '#a0a896');
      stone.addColorStop(1, '#3f473c');
      outlined(g, stone, () => g.roundRect(x - 12, -112, 24, 112, 3));
      g.strokeStyle = 'rgba(20,26,18,.65)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (const y of [-84, -56, -28]) {
        g.moveTo(x - 11, y);
        g.lineTo(x + 11, y);
      }
      g.stroke();
      mossDrape(g, x - 14, -7, 28, r, 4);
    }
    outlined(g, '#7f8879', () => g.roundRect(-64, -124, 128, 18, 3));
    mossDrape(g, -65, -125, 130, r, 14);
    hangingVine(g, -24, -108, 42, r);
    hangingVine(g, 26, -108, 30, r);
  });

// A road flag is a tournament standard (Nov 26, Adrian: the old stick and pennant didn't belong): a round stone foot with a bronze ring,
// a turned pole, a crossbar, a fire bowl on top that lights when you reach it, and a swallowtail banner (drawn apart so it sways), black
// and gold once reached, faded slate before. Shapes and colours mine.
const FLAG_BAR = -78;
const roundSide = (g, x0, x1, dark, light) => {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  f.addColorStop(0, dark);
  f.addColorStop(0.38, light);
  f.addColorStop(1, dark);
  return f;
};
// A drum seen a little from above: its front carried round, the top an ellipse.
const drum = (g, rx, y0, y1, side, top) => {
  outlined(g, side, () => {
    g.moveTo(-rx, y0);
    g.lineTo(-rx, y1 - 0.5);
    g.ellipse(0, y1 - 0.5, rx, rx * 0.32, 0, Math.PI, 0, true);
    g.lineTo(rx, y0);
    g.ellipse(0, y0, rx, rx * 0.32, 0, 0, Math.PI);
  }, 1.6);
  outlined(g, top, () => g.ellipse(0, y0, rx, rx * 0.32, 0, 0, Math.PI * 2), 1.4);
};
const flagSprite = (lit) =>
  sprite(`flag2${lit}`, [-20, -98, 40, 102], (g) => {
    const bronze = roundSide(g, -9, 9, '#4a3418', lit ? '#c8964a' : '#8a6a3c');
    drum(g, 12, -5, 0, roundSide(g, -12, 12, '#2c3036', '#6a7078'), '#7c838c');
    drum(g, 7.5, -10, -5, bronze, lit ? '#e0b766' : '#9c8058');
    outlined(g, roundSide(g, -2.4, 2.4, '#22150a', '#7a5532'), () => g.rect(-2.4, FLAG_BAR - 8, 4.8, -10 - (FLAG_BAR - 8)), 1.4);
    // The socket the pole stands in, so it goes into the bronze rather than sitting on it.
    outlined(g, bronze, () => g.ellipse(0, -10, 4.4, 1.5, 0, 0, Math.PI * 2), 1.2);
    for (const y of [-14, -46]) outlined(g, bronze, () => g.roundRect(-3.6, y, 7.2, 3.4, 1.5), 1.2);
    outlined(g, roundSide(g, -16, 16, '#3a2410', '#8a6234'), () => g.roundRect(-16, FLAG_BAR - 1.8, 32, 3.6, 1.8), 1.3);
    for (const x of [-16.5, 16.5]) outlined(g, lit ? GOLD : '#8a6a3c', () => g.arc(x, FLAG_BAR, 2.4, 0, Math.PI * 2), 1.2);
    // The fire bowl.
    outlined(g, bronze, () => {
      g.moveTo(-8, -91);
      g.quadraticCurveTo(-7, -84, 0, -83.5);
      g.quadraticCurveTo(7, -84, 8, -91);
      g.closePath();
    }, 1.4);
    outlined(g, lit ? '#3a1a08' : '#1c1c1e', () => g.ellipse(0, -91, 8, 2.4, 0, 0, Math.PI * 2), 1.2);
    if (!lit) {
      g.fillStyle = '#4a4a4c';
      for (const [x, y] of [[-3, -91.5], [1.5, -91], [4, -91.8]]) g.fillRect(x, y, 2, 1.2);
    }
  });
// The banner, hung from the crossbar at (0, 0).
const bannerSprite = (lit) =>
  sprite(`banner${lit}`, [-16, -4, 32, 46], (g) => {
    const cloth = () => {
      g.moveTo(-12, 0);
      g.lineTo(12, 0);
      g.quadraticCurveTo(12.6, 20, 12, 38);
      g.quadraticCurveTo(5, 33, 0, 30);
      g.quadraticCurveTo(-5, 33, -12, 38);
      g.quadraticCurveTo(-12.6, 20, -12, 0);
      g.closePath();
    };
    const f = g.createLinearGradient(-12, 0, 12, 0);
    const [a, b] = lit ? ['#0e0f12', '#26282d'] : ['#2b3036', '#4d545c'];
    f.addColorStop(0, a);
    f.addColorStop(0.3, b);
    f.addColorStop(0.55, a);
    f.addColorStop(0.8, b);
    f.addColorStop(1, a);
    outlined(g, f, cloth, 1.8);
    const trim = lit ? GOLD : '#7a6848';
    g.save();
    g.beginPath();
    cloth();
    g.clip();
    g.strokeStyle = trim;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-9, 2);
    g.quadraticCurveTo(-9.5, 18, -9, 32);
    g.quadraticCurveTo(-4, 29.5, 0, 26.5);
    g.quadraticCurveTo(4, 29.5, 9, 32);
    g.quadraticCurveTo(9.5, 18, 9, 2);
    g.stroke();
    g.restore();
    // A laurel: two bending sprays of leaves round a gold point.
    for (const s of [-1, 1]) {
      g.fillStyle = trim;
      for (let i = 0; i < 5; i++) {
        const t = (0.62 + i * 0.36) * s;
        const x = Math.sin(t) * 6.2;
        const y = 14 + Math.cos(t) * 6.2;
        g.beginPath();
        g.ellipse(x, y, 2.1, 1, t + Math.PI / 2 + s * 0.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    outlined(g, lit ? CREAM : '#8a7a5a', () => g.arc(0, 14, 1.8, 0, Math.PI * 2), 1);
    // The hem rolled over the bar, and a tassel at each tail.
    outlined(g, lit ? '#2a2c31' : '#3c4248', () => g.roundRect(-12.5, -1.5, 25, 4, 1.6), 1.2);
    for (const x of [-12, 12]) outlined(g, trim, () => g.ellipse(x, 40, 1.4, 2.4, 0, 0, Math.PI * 2), 1);
  });
// Indoors (Dec 7, Adrian: a better indoor checkpoint flag; the shape mine): no open fire under a roof and no wind. An iron tripod stand
// on three curled feet, a slim iron pole with bronze collars, the same banner hanging still from a short bar, and on top a glazed lantern
// that lights when you reach it, smoked dark glass before. Shorter than the road's standard, so it stands under shelves and low decks.
const ROOM_BAR = -60;
const ROOM_LAMP = -74;
const iron = (g, x0, x1) => roundSide(g, x0, x1, '#121316', '#5c616a');
const roomFlagSprite = (lit) =>
  sprite(`roomflag${lit}`, [-22, -96, 44, 101], (g) => {
    const bronze = roundSide(g, -6, 6, '#4a3418', lit ? '#c8964a' : '#8a6a3c');
    const tip = lit ? GOLD : '#8a6a3c';
    // The three legs: two out to the sides, one toward you (lower, it's nearer), each a curl ending on a ball foot.
    const leg = (path, w) => {
      g.lineCap = 'round';
      g.beginPath();
      path();
      g.strokeStyle = INK;
      g.lineWidth = w + 2.6;
      g.stroke();
      g.strokeStyle = '#3c4048';
      g.lineWidth = w;
      g.stroke();
      g.strokeStyle = 'rgba(190,200,215,.35)';
      g.lineWidth = w * 0.35;
      g.stroke();
      g.lineCap = 'butt';
    };
    for (const s of [-1, 1]) leg(() => (g.moveTo(s * 1.5, -17), g.bezierCurveTo(s * 5, -10, s * 12, -8, s * 14, -1.5)), 2.6);
    leg(() => (g.moveTo(0.5, -15), g.quadraticCurveTo(4.5, -7, 3.5, 1.8)), 2.8);
    for (const [fx, fy] of [[-14.5, -1], [14.5, -1], [3.5, 2.2]]) outlined(g, tip, () => g.ellipse(fx, fy, 2.4, 1.9, 0, 0, Math.PI * 2), 1.2);
    // The hub the legs meet in, the pole, its collars.
    outlined(g, iron(g, -2, 2), () => g.rect(-2, ROOM_BAR, 4, -16 - ROOM_BAR), 1.4);
    outlined(g, bronze, () => g.ellipse(0, -17, 4.6, 3.4, 0, 0, Math.PI * 2), 1.3);
    for (const y of [-24, -46]) outlined(g, bronze, () => g.roundRect(-3.3, y, 6.6, 2.8, 1.3), 1.1);
    // The bar the banner hangs from, a ball at each end.
    outlined(g, roundSide(g, -15, 15, '#3a2410', '#8a6234'), () => g.roundRect(-15, ROOM_BAR - 1.6, 30, 3.2, 1.6), 1.3);
    for (const x of [-15.5, 15.5]) outlined(g, tip, () => g.arc(x, ROOM_BAR, 2.2, 0, Math.PI * 2), 1.1);
  });
// The lantern on top, apart so a lit one can go again over a room's light map (drawFlagLamps): a bronze cup, four panes (three seen) in a
// frame, a pyramid cap and a ring.
const roomLampSprite = (lit) =>
  sprite(`roomlamp${lit}`, [-10, -96, 20, 34], (g) => {
    const bronze = roundSide(g, -6, 6, '#4a3418', lit ? '#c8964a' : '#8a6a3c');
    const tip = lit ? GOLD : '#8a6a3c';
    outlined(g, bronze, () => g.ellipse(0, ROOM_BAR - 3.5, 3, 1.4, 0, 0, Math.PI * 2), 1.1);
    outlined(g, bronze, () => {
      g.moveTo(-6, ROOM_LAMP + 9);
      g.lineTo(6, ROOM_LAMP + 9);
      g.quadraticCurveTo(4.5, ROOM_LAMP + 12.5, 0, ROOM_LAMP + 13);
      g.quadraticCurveTo(-4.5, ROOM_LAMP + 12.5, -6, ROOM_LAMP + 9);
    }, 1.2);
    const pane = () => {
      g.moveTo(-5.4, ROOM_LAMP + 9);
      g.lineTo(-6.4, ROOM_LAMP - 6);
      g.lineTo(6.4, ROOM_LAMP - 6);
      g.lineTo(5.4, ROOM_LAMP + 9);
      g.closePath();
    };
    let glass;
    if (lit) {
      glass = g.createRadialGradient(0, ROOM_LAMP + 2, 1, 0, ROOM_LAMP + 1, 9);
      glass.addColorStop(0, '#ffdc8c');
      glass.addColorStop(0.5, '#f2a54a');
      glass.addColorStop(1, '#a85a22');
    } else {
      glass = g.createLinearGradient(-6, 0, 6, 0);
      glass.addColorStop(0, '#151a1f');
      glass.addColorStop(0.5, '#2a323a');
      glass.addColorStop(1, '#12161a');
    }
    outlined(g, glass, pane, 1.4);
    // The back corner's post, thin, behind the flame.
    g.strokeStyle = lit ? 'rgba(60,30,10,.55)' : INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, ROOM_LAMP - 6);
    g.lineTo(0, ROOM_LAMP + 9);
    g.stroke();
    if (lit) {
      // The flame standing in it.
      for (const [c, w, t] of [['#fff0b8', 2.8, -3.5], ['#ffffff', 1.4, -1]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(0, ROOM_LAMP + t);
        g.quadraticCurveTo(w, ROOM_LAMP + 2.5, 0, ROOM_LAMP + 5);
        g.quadraticCurveTo(-w, ROOM_LAMP + 2.5, 0, ROOM_LAMP + t);
        g.fill();
      }
    } else {
      // A cold sheen down the glass, a dead wick.
      g.strokeStyle = 'rgba(170,185,200,.28)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-3.6, ROOM_LAMP + 6);
      g.lineTo(-1.6, ROOM_LAMP - 4);
      g.stroke();
      g.fillStyle = '#4a4a4c';
      g.fillRect(-0.6, ROOM_LAMP + 3, 1.2, 3);
    }
    // The frame's front posts over the glass.
    for (const s of [-1, 1]) outlined(g, bronze, () => (g.moveTo(s * 5.4, ROOM_LAMP + 9), g.lineTo(s * 6.4, ROOM_LAMP - 6), g.lineTo(s * 5.2, ROOM_LAMP - 6), g.lineTo(s * 4.2, ROOM_LAMP + 9), g.closePath()), 1);
    // The cap: a low pyramid with a lit left face, its vent, the ring.
    outlined(g, roundSide(g, -8, 8, '#2a1c0c', lit ? '#b08442' : '#7a5e36'), () => {
      g.moveTo(-8.2, ROOM_LAMP - 6);
      g.lineTo(8.2, ROOM_LAMP - 6);
      g.lineTo(3, ROOM_LAMP - 13);
      g.lineTo(-3, ROOM_LAMP - 13);
      g.closePath();
    }, 1.3);
    outlined(g, bronze, () => g.roundRect(-2.6, ROOM_LAMP - 16, 5.2, 3.4, 1.2), 1.1);
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(0, ROOM_LAMP - 18.5, 2.6, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = tip;
    g.lineWidth = 1.4;
    g.stroke();
  });
// The lantern's light round it, baked once; stamped with a slow flicker.
const roomGlowSprite = () =>
  sprite('roomglow', [-56, -56, 112, 112], (g) => {
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 56);
    f.addColorStop(0, 'rgba(255,200,120,.5)');
    f.addColorStop(0.3, 'rgba(255,170,90,.22)');
    f.addColorStop(1, 'rgba(255,150,70,0)');
    g.fillStyle = f;
    g.fillRect(-56, -56, 112, 112);
  });
// The lit lanterns the last drawRoad drew, for drawFlagLamps.
const litLamps = [];
// Over a room's light map (client.js, after the area's own over): a lit lantern's glow added on. Only light: the lantern itself is never
// stamped again here, or it covers whoever stands in front of the flag (Dec 8).
export function drawFlagLamps(g, now) {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < litLamps.length; i += 2) {
    const [x, y] = [litLamps[i], litLamps[i + 1]];
    g.globalAlpha = 0.8 + Math.sin(now * 0.011 + x) * 0.08 + Math.sin(now * 0.027) * 0.06;
    stamp(g, roomGlowSprite(), x, y + ROOM_LAMP + 1);
  }
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}
export function drawFlag(g, x, y, lit, now, indoor = false) {
  if (indoor) {
    drawFootShadow(g, x, y, 32);
    stamp(g, roomFlagSprite(lit), x, y);
    stamp(g, roomLampSprite(lit), x, y);
    if (lit) litLamps.push(x, y);
    // Still air: only the slowest swing.
    g.save();
    g.translate(x, y + ROOM_BAR);
    g.transform(1, 0, Math.sin(now * 0.0009 + x * 0.013) * 0.025, 1, 0, 0);
    g.scale(0.92, 0.92);
    stamp(g, bannerSprite(lit));
    g.restore();
    return;
  }
  drawFootShadow(g, x, y, 30);
  stamp(g, flagSprite(lit), x, y);
  g.save();
  g.translate(x, y + FLAG_BAR);
  g.transform(1, 0, Math.sin(now * 0.0016 + x * 0.013) * 0.09, 1, 0, 0);
  stamp(g, bannerSprite(lit));
  g.restore();
  if (lit) {
    g.save();
    g.translate(x, y - 91);
    g.scale(0.42, 0.42);
    drawCampFlames(g, 0, 8, now + x);
    g.restore();
  }
}

const gateSprite = () =>
  sprite('gate', [-58, -128, 116, 132], (g) => {
    for (const x of [-44, 44]) outlined(g, '#3a2210', () => g.rect(x - 6, -116, 12, 116), 2.5);
    outlined(g, '#6a3f1c', () => g.roundRect(-54, -122, 108, 14, 3), 2.5);
    g.fillStyle = '#f7e2ac';
    g.fillRect(-51, -120.5, 102, 2.2);
    for (const x of [-44, 44]) outlined(g, '#e6cf96', () => g.roundRect(x - 8, -112, 16, 12, 2), 1.5);
    g.strokeStyle = '#1a0f07';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -108);
    g.lineTo(0, -90);
    g.stroke();
    outlined(g, GOLD, () => g.roundRect(-8, -90, 16, 20, 4), 2);
    g.fillStyle = CREAM;
    g.fillRect(-4, -85, 8, 10);
  });

// ---------- What a road walks past: the life of whoever you just beat ----------

const boards = (g, color, x0, x1, y0, y1, gap) => {
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  g.beginPath();
  for (let y = y0; y < y1; y += gap) {
    g.moveTo(x0, y);
    g.lineTo(x1, y);
  }
  g.stroke();
};

// ---------- Ken's village (Area 3), rebuilt Nov 15 (Adrian: the trappers' own place, no flower boxes; bigger, second storeys, log
// supports so they hang off the cliffs, cages, a bird with eggs on a roof). A trappers' lodge, Ken's own den, a smokehouse shack, and
// their stuff. Shapes, colours and placement mine.
const TAU = Math.PI * 2;

// Rounded logs stacked from y0 down to y1, each with its cut end out past both corners.
function logWall(g, x0, x1, y0, y1) {
  const wall = g.createLinearGradient(0, y0, 0, y1);
  wall.addColorStop(0, '#6e4a28');
  wall.addColorStop(1, '#3e2612');
  outlined(g, wall, () => g.rect(x0, y0, x1 - x0, y1 - y0));
  for (let y = y0; y < y1 - 4; y += 12) {
    g.fillStyle = 'rgba(255,220,160,.12)';
    g.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 2);
    g.fillStyle = 'rgba(18,9,3,.55)';
    g.fillRect(x0 + 2, y + 10, x1 - x0 - 4, 2);
    for (const x of [x0 - 4, x1 + 4]) {
      outlined(g, '#7a5530', () => g.ellipse(x, y + 6, 5, 6, 0, 0, TAU), 1.6);
      g.fillStyle = '#c2925a';
      g.beginPath();
      g.arc(x, y + 6, 2, 0, TAU);
      g.fill();
    }
  }
}

// Rough upright boards, the upper storeys: darker than the logs, so the two read apart.
function plankWall(g, x0, x1, y0, y1) {
  const wall = g.createLinearGradient(0, y0, 0, y1);
  wall.addColorStop(0, '#5a3c22');
  wall.addColorStop(1, '#33200f');
  outlined(g, wall, () => g.rect(x0, y0, x1 - x0, y1 - y0));
  for (let x = x0 + 11; x < x1 - 3; x += 11) {
    g.fillStyle = 'rgba(14,7,2,.6)';
    g.fillRect(x - 0.8, y0 + 2, 1.6, y1 - y0 - 4);
    g.fillStyle = 'rgba(255,220,160,.1)';
    g.fillRect(x + 1, y0 + 2, 1.4, y1 - y0 - 4);
  }
  g.fillStyle = 'rgba(14,7,2,.5)';
  for (let x = x0 + 5; x < x1 - 3; x += 11) g.fillRect(x, y0 + 6, 1.4, 1.4), g.fillRect(x, y1 - 8, 1.4, 1.4);
}

// A steep shingled roof from l to r at the eave, its peak over the middle, barge boards on both edges, moss on the low rows.
function shingleRoof(g, l, r, eave, peak, rng) {
  const cx = (l + r) / 2;
  const roof = g.createLinearGradient(0, peak, 0, eave);
  roof.addColorStop(0, '#4e3620');
  roof.addColorStop(1, '#22160a');
  const shape = () => {
    g.moveTo(l, eave);
    g.lineTo(cx, peak);
    g.lineTo(r, eave);
    g.lineTo(r - 8, eave + 5);
    g.lineTo(l + 8, eave + 5);
    g.closePath();
  };
  outlined(g, roof, shape);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  g.strokeStyle = 'rgba(10,5,2,.5)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let y = peak + 10, row = 0; y < eave + 5; y += 9, row++) {
    g.moveTo(l, y);
    g.lineTo(r, y);
    for (let x = l + (row % 2) * 7; x < r; x += 14) {
      g.moveTo(x, y);
      g.lineTo(x, y + 9);
    }
  }
  g.stroke();
  // A few shingles slipped or gone: nobody here fixes anything.
  g.fillStyle = 'rgba(8,4,1,.7)';
  for (let i = 0; i < 4; i++) g.fillRect(l + 20 + rng() * (r - l - 40), eave - 10 - rng() * (eave - peak) * 0.5, 7, 4);
  g.fillStyle = 'rgba(84,122,60,.6)';
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.ellipse(l + 14 + rng() * (r - l - 28), eave - 2 - rng() * 8, 6 + rng() * 10, 2.5, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  g.strokeStyle = '#7a5432';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(l + 4, eave - 2);
  g.lineTo(cx, peak + 3);
  g.lineTo(r - 4, eave - 2);
  g.stroke();
}

// Two logs crossed over the ridge, sticking up past it.
function gableCross(g, cx, peak) {
  g.lineCap = 'round';
  for (const d of [-1, 1]) {
    for (const [color, width] of [[INK, 7.5], ['#6a4526', 4.5]]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(cx - d * 12, peak + 8);
      g.lineTo(cx + d * 13, peak - 20);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
}

// A barked log strut from (x0, y0) to (x1, y1), rope lashed where it holds the house; its far end goes into the rock.
function strut(g, x0, y0, x1, y1, w = 8) {
  g.lineCap = 'round';
  for (const [color, width] of [[INK, w + 3.5], ['#4e3119', w]]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  g.strokeStyle = 'rgba(255,214,150,.22)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x0 - uy * w * 0.25, y0 + ux * w * 0.25);
  g.lineTo(x1 - uy * w * 0.25, y1 + ux * w * 0.25);
  g.stroke();
  g.lineCap = 'butt';
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let k = 0; k < 3; k++) {
    const cx = x0 + ux * (8 + k * 3.5);
    const cy = y0 + uy * (8 + k * 3.5);
    g.moveTo(cx + uy * (w * 0.6), cy - ux * (w * 0.6));
    g.lineTo(cx - uy * (w * 0.6), cy + ux * (w * 0.6));
  }
  g.stroke();
}

// A pair of antlers from (x, y), each side its tines.
function antlerPair(g, x, y, s) {
  g.lineCap = 'round';
  for (const dir of [-1, 1]) {
    const tines = () => {
      g.beginPath();
      g.moveTo(x + dir * 4 * s, y);
      g.quadraticCurveTo(x + dir * 20 * s, y - 6 * s, x + dir * 28 * s, y - 26 * s);
      g.moveTo(x + dir * 14 * s, y - 4 * s);
      g.lineTo(x + dir * 14 * s, y - 18 * s);
      g.moveTo(x + dir * 22 * s, y - 12 * s);
      g.lineTo(x + dir * 32 * s, y - 16 * s);
      g.moveTo(x + dir * 26 * s, y - 22 * s);
      g.lineTo(x + dir * 22 * s, y - 34 * s);
    };
    g.strokeStyle = INK;
    g.lineWidth = 5 * s;
    tines();
    g.stroke();
    g.strokeStyle = '#eadcbc';
    g.lineWidth = 2.6 * s;
    tines();
    g.stroke();
  }
  g.lineCap = 'butt';
}

// A stag's skull with its antlers, nailed up: (x, y) is the brow.
function antlerSkull(g, x, y, s) {
  antlerPair(g, x, y - 5 * s, s);
  outlined(g, '#e6d9b8', () => {
    g.moveTo(x - 9 * s, y - 3 * s);
    g.quadraticCurveTo(x, y - 12 * s, x + 9 * s, y - 3 * s);
    g.quadraticCurveTo(x + 9 * s, y + 6 * s, x + 4 * s, y + 10 * s);
    g.lineTo(x + 3 * s, y + 20 * s);
    g.quadraticCurveTo(x, y + 23 * s, x - 3 * s, y + 20 * s);
    g.lineTo(x - 4 * s, y + 10 * s);
    g.quadraticCurveTo(x - 9 * s, y + 6 * s, x - 9 * s, y - 3 * s);
    g.closePath();
  }, 1.6);
  g.fillStyle = INK;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + d * 4 * s, y + 1.5 * s, 2.4 * s, 3 * s, d * 0.3, 0, TAU);
    g.ellipse(x + d * 1.4 * s, y + 18 * s, 0.8 * s, 1.4 * s, 0, 0, TAU);
    g.fill();
  }
}

// A wolf's pelt nailed flat to the wall: legs out to four nails, the head at the top, the tail hanging.
function pelt(g, x, y, s) {
  const hide = '#7e7466';
  g.lineCap = 'round';
  for (const [dx, dy] of [[-16, -10], [16, -10], [-15, 15], [15, 15]]) {
    for (const [c, wd] of [[INK, 8 * s], [hide, 5 * s]]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(x + dx * 0.3 * s, y + dy * 0.4 * s);
      g.lineTo(x + dx * s, y + dy * s);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  outlined(g, hide, () => g.ellipse(x + 2 * s, y + 20 * s, 3 * s, 7 * s, 0.2, 0, TAU), 1.2);
  outlined(g, hide, () => g.ellipse(x, y + 1 * s, 9.5 * s, 14 * s, 0, 0, TAU), 1.6);
  for (const d of [-1, 1]) {
    outlined(g, hide, () => {
      g.moveTo(x + d * 2 * s, y - 17 * s);
      g.lineTo(x + d * 5.5 * s, y - 25 * s);
      g.lineTo(x + d * 6 * s, y - 15 * s);
      g.closePath();
    }, 1.2);
  }
  outlined(g, hide, () => g.ellipse(x, y - 16 * s, 5.5 * s, 6.5 * s, 0, 0, TAU), 1.4);
  g.fillStyle = 'rgba(30,26,22,.4)';
  g.beginPath();
  g.ellipse(x, y, 3.5 * s, 12 * s, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(240,232,214,.35)';
  g.beginPath();
  g.ellipse(x, y + 3 * s, 5 * s, 7 * s, 0, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  for (const d of [-1, 1]) g.fillRect(x + d * 2.4 * s - 0.8, y - 17 * s, 1.6, 1.2);
  g.fillStyle = '#9aa3ad';
  for (const [dx, dy] of [[-16, -10], [16, -10], [-15, 15], [15, 15]]) g.fillRect(x + dx * s - 1.2, y + dy * s - 1.2, 2.4, 2.4);
}

// Dark at y0 fading out by y1, across x0..x1: a shadow cast on a wall.
function shadeBand(g, x0, x1, y0, y1, a) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, `rgba(10,5,2,${a})`);
  f.addColorStop(1, 'rgba(10,5,2,0)');
  g.fillStyle = f;
  g.fillRect(x0 + 1, Math.min(y0, y1), x1 - x0 - 2, Math.abs(y1 - y0));
}

// Warm lamplight spilling onto the wall round a window.
function glowAt(g, x, y, rad) {
  const f = g.createRadialGradient(x, y, 2, x, y, rad);
  f.addColorStop(0, 'rgba(255,196,110,.4)');
  f.addColorStop(1, 'rgba(255,196,110,0)');
  g.fillStyle = f;
  g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
}

// A window boarded over from inside, the lamp behind it leaking out between the planks.
function boardedWindow(g, x, y, w, h) {
  outlined(g, '#2e1c0c', () => g.rect(x - 3, y - 3, w + 6, h + 6), 2);
  const glow = g.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, '#ffd884');
  glow.addColorStop(1, '#e08a2e');
  g.fillStyle = glow;
  g.fillRect(x, y, w, h);
  for (const [dy, tilt] of [[h * 0.2, -0.12], [h * 0.55, 0.08], [h * 0.86, -0.05]]) {
    g.save();
    g.translate(x + w / 2, y + dy);
    g.rotate(tilt);
    outlined(g, '#6e4a2a', () => g.roundRect(-w / 2 - 7, -4.5, w + 14, 9, 1.5), 1.6);
    g.fillStyle = '#9aa3ad';
    g.fillRect(-w / 2 - 3, -1, 2, 2);
    g.fillRect(w / 2 + 1, -1, 2, 2);
    g.restore();
  }
}

// A lit window, one shutter hanging off its top hinge.
function shutterWindow(g, x, y, w, h) {
  outlined(g, '#3a2410', () => g.rect(x - 3, y - 3, w + 6, h + 6), 2);
  const glow = g.createLinearGradient(0, y, 0, y + h);
  glow.addColorStop(0, '#ffe39a');
  glow.addColorStop(1, '#f2a23e');
  outlined(g, glow, () => g.rect(x, y, w, h), 1.4);
  g.fillStyle = INK;
  g.fillRect(x + w / 2 - 1, y, 2, h);
  g.fillRect(x, y + h / 2 - 1, w, 2);
  g.save();
  g.translate(x + w + 3, y - 2);
  g.rotate(0.35);
  outlined(g, '#5a3a1c', () => g.rect(0, 0, w * 0.55, h + 4), 1.6);
  g.fillStyle = 'rgba(14,7,2,.5)';
  g.fillRect(w * 0.27, 2, 1.4, h);
  g.restore();
}

// A plank door with iron straps and a ring, in its frame on a stone step. (x, top) is its top left; it stands on y = -14.
function strapDoor(g, x, top, w) {
  const h = -14 - top;
  outlined(g, '#4a2f18', () => g.roundRect(x - 4, top - 4, w + 8, h + 4, [6, 6, 0, 0]), 2);
  const door = g.createLinearGradient(0, top, 0, -14);
  door.addColorStop(0, '#3a2410');
  door.addColorStop(1, '#1f1207');
  outlined(g, door, () => g.roundRect(x, top, w, h, [4, 4, 0, 0]), 1.6);
  g.fillStyle = 'rgba(140,96,50,.35)';
  for (let bx = x + 8; bx < x + w - 2; bx += 8) g.fillRect(bx, top + 3, 1.4, h - 3);
  for (const sy of [top + h * 0.22, top + h * 0.7]) {
    outlined(g, '#3c4048', () => g.rect(x - 1, sy, w * 0.8, 5), 1.2);
    g.fillStyle = '#c4ccd8';
    for (let rx = x + 3; rx < x + w * 0.8 - 2; rx += 7) g.fillRect(rx, sy + 1.8, 1.6, 1.6);
  }
  g.strokeStyle = INK;
  g.lineWidth = 3.2;
  g.beginPath();
  g.arc(x + w - 7, top + h * 0.5, 3.6, 0, TAU);
  g.stroke();
  g.strokeStyle = '#8a8f96';
  g.lineWidth = 1.6;
  g.stroke();
  outlined(g, '#6e6760', () => g.rect(x - 6, -16, w + 12, 6), 1.6);
}

// A lantern on a bracket out from the wall at x.
function wallLantern(g, x, y) {
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + 10, y);
  g.lineTo(x + 10, y + 6);
  g.stroke();
  outlined(g, '#ffd27a', () => g.roundRect(x + 6, y + 6, 8, 11, 2), 1.4);
  outlined(g, '#2a1a0b', () => g.rect(x + 5, y + 4, 10, 3), 1.2);
}

// A raven standing at (x, y), facing dir.
function raven(g, x, y, dir) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-2, 0);
  g.lineTo(-1, -6);
  g.moveTo(3, 0);
  g.lineTo(2, -6);
  g.stroke();
  outlined(g, '#1b1f27', () => {
    g.moveTo(-5, -12);
    g.lineTo(-19, -7);
    g.lineTo(-18, -3);
    g.lineTo(-4, -7);
    g.closePath();
  }, 1.4);
  outlined(g, '#262b35', () => g.ellipse(0, -11, 9.5, 6.5, -0.3, 0, TAU), 1.6);
  g.fillStyle = 'rgba(150,170,200,.28)';
  g.beginPath();
  g.ellipse(-2, -12, 6, 2.6, -0.3, 0, TAU);
  g.fill();
  outlined(g, '#262b35', () => g.arc(8, -18, 4.8, 0, TAU), 1.6);
  outlined(g, '#3a3e46', () => {
    g.moveTo(11.5, -20);
    g.lineTo(20, -17);
    g.lineTo(11.5, -15.2);
    g.closePath();
  }, 1.2);
  g.fillStyle = CREAM;
  g.beginPath();
  g.arc(9.4, -19.2, 1.4, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(9.9, -19.2, 0.7, 0, TAU);
  g.fill();
  g.restore();
}

// A nest of sticks with three blue-green eggs in it; (x, y) is where it sits.
function eggNest(g, x, y) {
  outlined(g, '#3a2814', () => g.ellipse(x, y - 5, 17, 6, 0, 0, TAU), 1.6);
  for (const [ex, ey] of [[-6, -8], [6, -8], [0, -9.5]]) {
    outlined(g, '#a2cfc1', () => g.ellipse(x + ex, y + ey, 3.8, 4.8, 0, 0, TAU), 1.2);
    g.fillStyle = '#4f645a';
    g.fillRect(x + ex - 1, y + ey - 2, 1.2, 1.2);
    g.fillRect(x + ex + 1, y + ey + 0.5, 1, 1);
  }
  outlined(g, '#6a4a2c', () => g.ellipse(x, y - 4, 18, 6, 0, 0, Math.PI), 1.6);
  g.strokeStyle = '#a07a4e';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const [a, b, c, d] of [[-19, -5, -6, 0], [-14, -1, 4, -3], [-2, 1, 16, -4], [8, -1, 21, -7], [-22, -8, -14, -3]]) {
    g.moveTo(x + a, y + b);
    g.lineTo(x + c, y + d);
  }
  g.stroke();
}

// A hare sitting at (x, y), facing right.
function hare(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const fur = '#a4825a';
  outlined(g, fur, () => g.ellipse(-2, -9, 11, 8.5, 0, 0, TAU), 1.6);
  outlined(g, fur, () => g.ellipse(4, -27, 2.4, 8, -0.15, 0, TAU), 1.4);
  outlined(g, fur, () => g.ellipse(8, -27, 2.6, 8.5, 0.25, 0, TAU), 1.4);
  outlined(g, '#b08c62', () => g.arc(7, -15, 6, 0, TAU), 1.6);
  outlined(g, '#f3ead6', () => g.arc(-12.5, -7, 3.2, 0, TAU), 1.2);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(9.5, -16, 1.2, 0, TAU);
  g.fill();
  g.restore();
}

// A grouse sitting at (x, y), facing left.
function grouse(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  outlined(g, '#5a3e26', () => {
    g.moveTo(8, -9);
    g.lineTo(18, -16);
    g.lineTo(19, -10);
    g.closePath();
  }, 1.2);
  outlined(g, '#6e5034', () => g.ellipse(0, -8, 10, 7.5, 0, 0, TAU), 1.6);
  g.fillStyle = 'rgba(243,234,214,.7)';
  for (const [dx, dy] of [[-4, -6], [-1, -3], [2, -7], [4, -3]]) g.fillRect(dx, dy, 1.6, 1.6);
  outlined(g, '#6e5034', () => g.arc(-8, -15, 4.6, 0, TAU), 1.4);
  outlined(g, '#c9a06a', () => {
    g.moveTo(-12, -16);
    g.lineTo(-16, -14.5);
    g.lineTo(-12, -13.5);
    g.closePath();
  }, 1);
  g.fillStyle = '#c8503c';
  g.fillRect(-11, -19.5, 4, 1.6);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(-9.5, -15.6, 1, 0, TAU);
  g.fill();
  g.restore();
}

// A cage hung by its ring at (x, top), whoever's caught inside drawn first.
function hangCage(g, x, top, w, h, inside) {
  g.fillStyle = 'rgba(14,8,3,.6)';
  g.fillRect(x - w / 2, top + 6, w, h - 6);
  inside?.();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  for (let bx = x - w / 2; bx <= x + w / 2 + 0.5; bx += w / 4) {
    g.moveTo(bx, top + 6);
    g.lineTo(bx, top + h);
  }
  g.stroke();
  g.strokeStyle = '#9a958a';
  g.lineWidth = 1.4;
  g.stroke();
  outlined(g, '#5e3a1a', () => g.roundRect(x - w / 2 - 2, top + 2, w + 4, 6, 3), 1.6);
  outlined(g, '#5e3a1a', () => g.roundRect(x - w / 2 - 2, top + h - 3, w + 4, 5, 2), 1.6);
  outlined(g, '#8a8f96', () => g.arc(x, top, 3.2, 0, TAU), 1.2);
}

// A wooden crate with bars, standing at (x, y) top left, w by h.
function crateCage(g, x, y, w, h, inside) {
  g.fillStyle = '#1a1009';
  g.fillRect(x, y, w, h);
  inside?.();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  for (let bx = x + w / 5; bx < x + w - 1; bx += w / 5) {
    g.moveTo(bx, y);
    g.lineTo(bx, y + h);
  }
  g.stroke();
  g.strokeStyle = '#8f8a7e';
  g.lineWidth = 1.4;
  g.stroke();
  for (const ry of [y - 2, y + h - 4]) outlined(g, '#6a4524', () => g.rect(x - 2, ry, w + 4, 6), 1.6);
  for (const cx of [x - 2, x + w - 3]) outlined(g, '#6a4524', () => g.rect(cx, y, 5, h), 1.6);
}

// A trappers' lodge: a log storey on a stone footing, a plank storey jutting out over it and on past the cliff's edge on log struts
// driven into the rock, a steep shingled roof with crossed logs at the ridge. L gives its sizes: ground storey gl..gr, upper ul..ur,
// the cliff's edge at `edge` (the floor's end, from the prop's x). The rock is drawn over the struts' feet.
const LODGE = { gl: -110, gr: 100, ul: -104, ur: 176, edge: 130, hoist: true, nest: true };
const DEN = { gl: -120, gr: 40, ul: -110, ur: 110, edge: 60, skull: true };
function paintLodge(g, L) {
  const rng = seeded(L.ur * 97 + 13);
  const up = -190;
  const jetty = -96;
  // The struts first, from under the jutting storey down into the cliff.
  // Each crosses the cliff's edge below the floor's top, so it goes into the face, not onto the grass.
  strut(g, L.ur - 4, jetty + 4, L.edge - 20, 72, 9);
  strut(g, (L.edge + L.ur) / 2, jetty + 4, L.edge - 12, 70, 7);
  // The chimney, behind the roof.
  const cx0 = L.ul + 18;
  const chim = g.createLinearGradient(cx0, 0, cx0 + 24, 0);
  chim.addColorStop(0, '#6e6760');
  chim.addColorStop(1, '#3d3833');
  outlined(g, chim, () => g.rect(cx0, up - 64, 24, 70));
  g.fillStyle = 'rgba(20,16,12,.45)';
  for (let y = up - 54; y < up; y += 11) g.fillRect(cx0 + 1, y, 22, 1.6);
  outlined(g, '#57514b', () => g.rect(cx0 - 4, up - 70, 32, 8), 2);
  // The ground storey.
  outlined(g, '#5c5650', () => g.rect(L.gl - 4, -16, L.gr - L.gl + 8, 18));
  g.fillStyle = 'rgba(20,16,12,.45)';
  for (let x = L.gl, i = 0; x < L.gr - 8; x += 21, i++) g.fillRect(x + (i % 2) * 8, -9, 2, 9), g.fillRect(x + 12, -16, 2, 7);
  logWall(g, L.gl, L.gr, jetty, -16);
  // The jutting storey's shadow on the logs under it, and the dark where the wall meets the ground.
  shadeBand(g, L.gl, L.gr, jetty, jetty + 22, 0.5);
  shadeBand(g, L.gl, L.gr, -14, -40, 0.4);
  const doorX = L.gr - 58;
  const winR = L.gl + 58;
  glowAt(g, L.gl + 38, -58, 46);
  boardedWindow(g, L.gl + 18, -76, 40, 36);
  if (doorX - winR > 60) pelt(g, (winR + doorX) / 2 - 6, -52, 0.95);
  hungTrap(g, doorX - 16, jetty + 2, doorX - winR > 60 ? 6 : 14);
  strapDoor(g, doorX, -80, 36);
  wallLantern(g, L.gr - 16, -84);
  // The jutting storey's floor beam, the joists' ends along it.
  outlined(g, '#5c3a1e', () => g.rect(L.ul - 6, jetty - 6, L.ur - L.ul + 12, 10), 2);
  for (let x = L.ul + 4; x < L.ur; x += 24) logEnd(g, x, jetty + 1, 3.6);
  plankWall(g, L.ul, L.ur, up, jetty - 6);
  shadeBand(g, L.ul, L.ur, up, up + 18, 0.45);
  g.fillStyle = 'rgba(255,220,160,.14)';
  g.fillRect(L.ur - 7, up + 2, 6, jetty - 8 - up);
  pelt(g, (L.ul + L.edge) / 2, -146, 1);
  glowAt(g, (L.edge + L.ur) / 2 - 1, -145, 40);
  shutterWindow(g, (L.edge + L.ur) / 2 - 12, -160, 22, 30);
  if (L.nest) antlerSkull(g, L.ul + 36, -150, 0.6);
  // The roof.
  const l = L.ul - 14;
  const r = L.ur + 14;
  const eave = up + 4;
  const peak = eave - (r - l) * 0.3;
  const mid = (l + r) / 2;
  shingleRoof(g, l, r, eave, peak, rng);
  gableCross(g, mid, peak);
  if (L.skull) antlerSkull(g, mid, peak + 46, 0.75);
  // In the crossed logs: a raven's nest with its eggs, and the raven keeping watch over them.
  if (L.nest) {
    eggNest(g, mid, peak - 2);
    raven(g, mid + 24, peak + 16, -1);
  }
  // A hoist out of the upper storey, a cage hung off it with a hare in it.
  if (L.hoist) {
    const hx = L.ul - 46;
    strut(g, L.ul - 2, -126, hx + 20, -164, 5);
    logSide(g, hx - 10, L.ul + 4, -170, 4.5);
    outlined(g, '#5e6573', () => g.arc(hx, -163, 4.5, 0, TAU), 1.4);
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(hx, -163);
    g.lineTo(hx, -130);
    g.moveTo(hx + 4.5, -163);
    g.lineTo(L.ul - 4, -128);
    g.stroke();
    hangCage(g, hx, -130, 32, 36, () => hare(g, hx - 2, -97, 0.72));
  }
}

// A smokehouse shack: a log room with a porch on the left, and its smoke room hung out past the cliff's edge (at +90) on struts.
function paintShack(g) {
  const rng = seeded(4471);
  strut(g, 120, -62, 70, 72, 8);
  strut(g, 104, -62, 78, 70, 6);
  // The smoke room: boards, the fire's glow through its slits, meat drying on a line under it.
  plankWall(g, 62, 124, -120, -64);
  for (const sy of [-108, -96]) {
    outlined(g, '#1a0e06', () => g.rect(76, sy, 34, 4), 1.2);
    g.fillStyle = '#f08a22';
    g.fillRect(78, sy + 1, 30, 2);
  }
  outlined(g, '#5c3a1e', () => g.rect(58, -68, 70, 7), 1.8);
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(64, -60);
  g.quadraticCurveTo(76, -54, 88, -60);
  g.stroke();
  for (const [x, len] of [[68, 14], [75, 18], [82, 12]]) outlined(g, '#7a2e1c', () => g.roundRect(x - 2, -58, 4, len, 1.5), 1.1);
  shingleRoof(g, 54, 132, -116, -140, rng);
  // The stovepipe, behind the main roof.
  outlined(g, '#2c2a2a', () => g.rect(-40, -150, 9, 60), 1.6);
  outlined(g, '#3c3a3a', () => g.rect(-44, -156, 17, 6), 1.6);
  // The porch: a lean-to on two posts, the trap rope and a hide hung under it.
  for (const x of [-100, -74]) outlined(g, '#4a2d14', () => g.roundRect(x - 3, -62, 6, 62, 2), 1.8);
  outlined(g, '#3a2614', () => {
    g.moveTo(-60, -76);
    g.lineTo(-112, -58);
    g.lineTo(-110, -52);
    g.lineTo(-60, -66);
    g.closePath();
  }, 2);
  hungTrap(g, -88, -58, 10);
  // The cabin.
  outlined(g, '#5c5650', () => g.rect(-66, -16, 132, 18));
  logWall(g, -62, 62, -88, -16);
  shadeBand(g, -62, 62, -88, -70, 0.45);
  shadeBand(g, -62, 62, -14, -38, 0.4);
  glowAt(g, 28, -55, 36);
  strapDoor(g, -42, -72, 30);
  // A shuttered window, light at the crack.
  outlined(g, '#3a2410', () => g.rect(9, -70, 38, 30), 2);
  for (const x of [11, 29]) outlined(g, '#5a3a1c', () => g.rect(x, -68, 16, 26), 1.4);
  g.fillStyle = '#f2b955';
  g.fillRect(27, -68, 2, 26);
  outlined(g, '#3a2410', () => g.rect(7, -58, 42, 4), 1.2);
  shingleRoof(g, -78, 78, -84, -131, rng);
  antlerSkull(g, 0, -98, 0.55);
  raven(g, 4, -128, -1);
}

// Three crate cages stacked: a hare, a grouse, one under a sack.
function paintCageStack(g) {
  crateCage(g, -54, -44, 50, 44, () => hare(g, -30, -4, 0.85));
  crateCage(g, -2, -38, 52, 38);
  outlined(g, '#a58c60', () => {
    g.moveTo(-6, -40);
    g.quadraticCurveTo(22, -48, 54, -38);
    g.lineTo(52, -8);
    g.quadraticCurveTo(40, -2, 30, -10);
    g.quadraticCurveTo(14, -2, -4, -12);
    g.closePath();
  }, 1.8);
  g.strokeStyle = 'rgba(60,40,16,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(10, -42);
  g.quadraticCurveTo(14, -26, 10, -10);
  g.moveTo(34, -42);
  g.quadraticCurveTo(30, -26, 36, -12);
  g.stroke();
  crateCage(g, -38, -82, 42, 38, () => grouse(g, -14, -46, 0.9));
}

// A post by the path with a stag's skull on it and traps on a crossbar: keep out.
function paintSkullPost(g) {
  outlined(g, '#3e2814', () => g.roundRect(-4.5, -128, 9, 128, 2), 2);
  outlined(g, '#5a3a20', () => g.roundRect(-38, -100, 76, 7, 2), 2);
  hungTrap(g, -27, -94, 12);
  hungTrap(g, 28, -94, 22);
  outlined(g, '#8e2a1e', () => {
    g.moveTo(3, -86);
    g.quadraticCurveTo(14, -80, 22, -70);
    g.lineTo(16, -68);
    g.quadraticCurveTo(10, -74, 3, -78);
    g.closePath();
  }, 1.4);
  antlerSkull(g, 0, -122, 0.8);
}

// Under the smokehouse, down its cliff face (Adrian, Nov 15: a ladder down, more stories, a mountain house, a beehive with bees):
// a pole ladder off the lip to a hung landing with a shed, a woodpile and a water bucket on a rope; a rope ladder to a lower deck with
// the hives; a notched log on down into the fog. Drawn after the floors (`face`), so it's on the rock. Bees are live (`WOODS_SPOTS`).
// Shapes, spots and colours mine.
function poleLadder(g, x0, x1, y0, y1) {
  for (const x of [x0, x1]) outlined(g, '#5e3a1a', () => g.roundRect(x - 2.5, y0, 5, y1 - y0, 2), 1.6);
  for (let y = y0 + 10; y < y1 - 4; y += 13) outlined(g, '#7a5530', () => g.rect(x0, y, x1 - x0, 3), 1.2);
}
function ropeLadder(g, x0, x1, y0, y1, sway) {
  const rope = (x) => {
    g.moveTo(x, y0);
    g.quadraticCurveTo(x + sway, (y0 + y1) / 2, x + sway * 0.6, y1);
  };
  for (const [c, w] of [[INK, 3.4], ['#d8c08a', 1.6]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    rope(x0);
    rope(x1);
    g.stroke();
  }
  for (let y = y0 + 12; y < y1 - 2; y += 14) {
    const u = (y - y0) / (y1 - y0);
    const dx = sway * 2 * u * (1 - u) + sway * 0.6 * u * u;
    outlined(g, '#6e4a28', () => g.roundRect(x0 + dx - 2, y, x1 - x0 + 4, 3.4, 1), 1.2);
  }
}
function deck(g, x0, x1, y) {
  outlined(g, '#5c3a1e', () => g.rect(x0, y, x1 - x0, 8), 2);
  g.fillStyle = 'rgba(255,220,160,.18)';
  g.fillRect(x0 + 2, y + 1.5, x1 - x0 - 4, 1.6);
  for (let x = x0 + 6; x < x1; x += 20) logEnd(g, x, y + 4, 2.8);
}
function skep(g, x, y) {
  const straw = g.createLinearGradient(0, y - 30, 0, y);
  straw.addColorStop(0, '#e2b45a');
  straw.addColorStop(1, '#94621f');
  const dome = () => {
    g.moveTo(x - 14, y);
    g.quadraticCurveTo(x - 17, y - 28, x, y - 30);
    g.quadraticCurveTo(x + 17, y - 28, x + 14, y);
    g.closePath();
  };
  outlined(g, straw, dome);
  g.save();
  g.beginPath();
  dome();
  g.clip();
  g.strokeStyle = 'rgba(70,40,8,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let by = y - 24; by < y; by += 5) {
    g.moveTo(x - 18, by);
    g.quadraticCurveTo(x, by + 2.5, x + 18, by);
  }
  g.stroke();
  g.restore();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(x, y, 4, 3.5, 0, Math.PI, 0);
  g.fill();
}
// A hollow log hive standing on end: a board lid with a stone on it, the bees' slit at the foot.
function logHive(g, x, y) {
  outlined(g, '#5a3a20', () => g.roundRect(x - 11, y - 36, 22, 36, 3));
  g.fillStyle = 'rgba(14,7,2,.5)';
  for (const bx of [-6, 0, 6]) g.fillRect(x + bx, y - 33, 1.4, 30);
  outlined(g, '#6e4a28', () => g.rect(x - 15, y - 42, 30, 6), 1.6);
  outlined(g, '#7d776e', () => g.ellipse(x + 2, y - 46, 8, 5, 0, 0, TAU), 1.4);
  g.fillStyle = INK;
  g.fillRect(x - 5, y - 9, 10, 3);
}
function paintCliffHome(g) {
  // The lower deck's struts and the notched log go in first, the deck over them.
  strut(g, -30, 206, -4, 250, 7);
  strut(g, 84, 206, 56, 252, 7);
  strut(g, -22, 204, -52, 300, 11);
  g.fillStyle = 'rgba(14,7,2,.65)';
  for (let k = 1; k < 7; k++) g.fillRect(-22 - k * 4.3 - 4, 204 + k * 13.7, 8, 2.4);
  // The upper landing: struts into the rock, the deck, a rail at its open end.
  strut(g, -132, 106, -98, 160, 7);
  strut(g, -40, 106, -20, 150, 7);
  deck(g, -144, -18, 100);
  for (const x of [-140, -118]) outlined(g, '#4a2d14', () => g.roundRect(x - 2.5, 76, 5, 26, 2), 1.4);
  outlined(g, '#5e3a1a', () => g.roundRect(-144, 74, 30, 4, 2), 1.4);
  // The shed against the rock, its lean-to roof, a lamp by its door.
  plankWall(g, -112, -78, 60, 100);
  outlined(g, '#1d1208', () => g.rect(-104, 70, 14, 30), 1.6);
  outlined(g, '#3a2614', () => {
    g.moveTo(-70, 50);
    g.lineTo(-120, 58);
    g.lineTo(-119, 64);
    g.lineTo(-70, 57);
    g.closePath();
  }, 2);
  wallLantern(g, -80, 64);
  // Firewood, ends out.
  for (const [x, y] of [[-70, 95], [-61, 95], [-52, 95], [-65.5, 87], [-56.5, 87], [-61, 79]]) logEnd(g, x, y, 4.4);
  // The water hoist: an arm off the rail post, its rope down to a bucket hanging over the drop.
  strut(g, -140, 80, -168, 70, 5);
  outlined(g, '#5e6573', () => g.arc(-164, 72, 4, 0, TAU), 1.2);
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-164, 72);
  g.lineTo(-164, 262);
  g.stroke();
  outlined(g, '#6e4a28', () => {
    g.moveTo(-172, 262);
    g.lineTo(-156, 262);
    g.lineTo(-158, 278);
    g.lineTo(-170, 278);
    g.closePath();
  }, 1.4);
  outlined(g, '#3c4048', () => g.rect(-172, 266, 16, 2.5), 1);
  // The pole ladder off the lip, its tops lashed above the grass.
  poleLadder(g, -66, -48, -20, 102);
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.4;
  g.beginPath();
  for (const x of [-66, -48]) for (const y of [-14, -10]) (g.moveTo(x - 4, y), g.lineTo(x + 4, y + 2));
  g.stroke();
  // The rope ladder down to the hives.
  ropeLadder(g, -36, -22, 104, 202, 5);
  // The lower deck: a bench of two stumps and a board, two straw skeps on it, a log hive at the end.
  deck(g, -40, 98, 200);
  for (const x of [-4, 44]) outlined(g, '#4a2d14', () => g.rect(x - 5, 186, 10, 14), 1.4);
  outlined(g, '#6e4a28', () => g.rect(-14, 182, 68, 5), 1.6);
  skep(g, 4, 182);
  skep(g, 36, 182);
  logHive(g, 76, 200);
}

// Inside the lodge (Adrian, Nov 15: a tiny trappers' den in black, one chest of 100 coins, alive): one room seen side on, x 0..w from the
// room's left, the floor at y 0 (the painter is called with the origin on the floor's left end). Door on the left, the stone hearth, a
// woodpile, a table, the chest on the right under a wall of traps; a beam across the top with meat, herbs and a caged hare hung off it.
// den.js stamps it and draws the live bits (fire, embers, candle, lantern, motes) at the spots named here. Everything mine, unconfirmed.
export const DEN_ROOM = { w: 400, ceil: 220, door: 60, fire: 155, candle: 262, lamp: 214, window: [282, -176, 30, 34], chest: 340 };
// Area 5's leather shop in Larchfall (Nov 21, later, Adrian: the tanner's, enterable, really like the den inside): the den's room, wider,
// its counter, racks and pegs of leather instead of the den's table and chest. den.js draws both.
export const LEATHER_ROOM = { w: 520, ceil: 220, door: 60, fire: 150, candle: 462, candleY: 68, lamp: 300, window: [252, -176, 30, 34], counter: [360, 470] };
export function paintDenRoom(g, R = DEN_ROOM) {
  const { w, ceil } = R;
  const den = R === DEN_ROOM;
  const rng = seeded(8821);
  // The back wall: logs, darker than outside.
  logWall(g, 0, w, -ceil, 0);
  g.fillStyle = 'rgba(14,6,2,.35)';
  g.fillRect(0, -ceil, w, ceil);
  // The window, daylight through it, and its shaft falling to the floor (faint, behind everything in the room).
  const [wx, wy, ww, wh] = R.window;
  const shaft = g.createLinearGradient(0, wy, 0, 0);
  shaft.addColorStop(0, 'rgba(255,236,190,.16)');
  shaft.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = shaft;
  g.beginPath();
  g.moveTo(wx, wy + wh);
  g.lineTo(wx + ww, wy);
  g.lineTo(wx + ww - 90, 0);
  g.lineTo(wx - 110, 0);
  g.closePath();
  g.fill();
  outlined(g, '#2e1c0c', () => g.rect(wx - 3, wy - 3, ww + 6, wh + 6), 2);
  outlined(g, fadeV(g, wy, wy + wh, '#e8f0dc', '#a9c2a0'), () => g.rect(wx, wy, ww, wh), 1.2);
  g.fillStyle = INK;
  g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
  g.fillRect(wx, wy + wh / 2 - 1, ww, 2);
  // The hearth: fieldstone up to the roof, a log mantel, the firebox (den.js lights it).
  const hx = R.fire;
  outlined(g, '#4c4741', () => g.rect(hx - 46, -ceil, 92, ceil));
  for (let y = -10, row = 0; y > -ceil; y -= 16, row++) {
    for (let x = hx - 44 + (row % 2) * 10; x < hx + 40; x += 22) {
      const sw = 18 + rng() * 6;
      outlined(g, ['#6e6760', '#5d5751', '#7a736a'][Math.floor(rng() * 3)], () => g.roundRect(x, y - 13, Math.min(sw, hx + 44 - x), 13, 4), 1.4);
    }
  }
  outlined(g, '#120a06', () => g.roundRect(hx - 30, -58, 60, 58, [18, 18, 0, 0]), 2.4);
  // Soot up the stone over the opening.
  const soot = g.createLinearGradient(0, -120, 0, -58);
  soot.addColorStop(0, 'rgba(10,6,4,0)');
  soot.addColorStop(1, 'rgba(10,6,4,.6)');
  g.fillStyle = soot;
  g.fillRect(hx - 26, -120, 52, 62);
  for (const [x, y] of [[-12, -6], [12, -6], [0, -12]]) logEnd(g, hx + x, y, 5);
  // The pot's hook and chain.
  g.strokeStyle = '#3c4048';
  g.lineWidth = 1.6;
  g.setLineDash([2.5, 2]);
  g.beginPath();
  g.moveTo(hx, -56);
  g.lineTo(hx, -36);
  g.stroke();
  g.setLineDash([]);
  logSide(g, hx - 56, hx + 56, -66, 6);
  if (den) antlerSkull(g, hx, -118, 0.9);
  // On the mantel: a jar, a powder horn, a candle stub.
  outlined(g, '#6a7a6e', () => g.roundRect(hx - 44, -86, 12, 14, 3), 1.4);
  outlined(g, '#e6d9b8', () => g.ellipse(hx + 34, -76, 10, 4, -0.3, 0, TAU), 1.4);
  // The door, inside.
  g.save();
  g.translate(0, 14);
  strapDoor(g, R.door - 19, -104, 38);
  g.restore();
  if (den) hungTrap(g, R.door, -122, 4);
  // The woodpile by the hearth.
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4 - row; k++) logEnd(g, hx + 58 + k * 9 + row * 4.5, -5 - row * 8.5, 4.6);
  if (!den) leatherWares(g, R, hx);
  else {
  // The table: a skinning board, a mug, a knife; the candle on it is den.js's.
  const tx = DEN_ROOM.candle - 26;
  for (const x of [tx + 4, tx + 52]) outlined(g, '#3e2814', () => g.rect(x - 2.5, -40, 5, 40), 1.4);
  outlined(g, '#6a4524', () => g.roundRect(tx - 4, -46, 64, 7, 2), 1.8);
  outlined(g, '#c9a06a', () => g.roundRect(tx + 2, -54, 18, 8, 2), 1.2);
  outlined(g, '#5a3a20', () => g.roundRect(tx + 38, -58, 9, 12, 2), 1.2);
  outlined(g, '#c4ccd8', () => g.rect(tx + 4, -57, 12, 2), 0.8);
  outlined(g, '#e6d9b8', () => g.rect(DEN_ROOM.candle - 2, -60, 5, 14), 1);
  // The stool.
  outlined(g, '#4a2d14', () => g.rect(tx + 66, -22, 4, 22), 1.2);
  outlined(g, '#6a4524', () => g.roundRect(tx + 60, -26, 18, 5, 2), 1.4);
  // The wall over the chest: a wolf's pelt between two traps on pegs.
  pelt(g, DEN_ROOM.chest, -150, 0.9);
  hungTrap(g, DEN_ROOM.chest - 40, -176, 8);
  hungTrap(g, DEN_ROOM.chest + 38, -176, 20);
  // A bearskin on the floor, its head toward the hearth.
  outlined(g, '#3a2a1c', () => {
    g.moveTo(hx + 70, 0);
    g.quadraticCurveTo(hx + 130, -9, hx + 175, -3);
    g.lineTo(hx + 178, 0);
    g.closePath();
  }, 1.4);
  }
  // The beam across the top, and what hangs off it: meat drying, herbs, a hare in a cage.
  logSide(g, -4, w + 4, -ceil + 18, 7);
  if (den) {
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(96, -ceil + 24);
  g.quadraticCurveTo(116, -ceil + 32, 136, -ceil + 24);
  g.stroke();
  for (const [x, len] of [[102, 18], [112, 24], [122, 16], [130, 20]]) outlined(g, '#7a2e1c', () => g.roundRect(x - 2.5, -ceil + 27, 5, len, 2), 1.1);
  for (const x of [196, 232]) {
    g.strokeStyle = '#d8c08a';
    g.beginPath();
    g.moveTo(x, -ceil + 24);
    g.lineTo(x, -ceil + 34);
    g.stroke();
    outlined(g, '#5e7a3e', () => {
      g.moveTo(x - 3, -ceil + 34);
      g.lineTo(x + 3, -ceil + 34);
      g.lineTo(x + 7, -ceil + 58);
      g.lineTo(x - 7, -ceil + 58);
      g.closePath();
    }, 1.2);
  }
  g.strokeStyle = '#d8c08a';
  g.beginPath();
  g.moveTo(352, -ceil + 24);
  g.lineTo(352, -ceil + 36);
  g.stroke();
  hangCage(g, 352, -ceil + 36, 28, 32, () => hare(g, 350, -ceil + 66, 0.62));
  }
  // Corner posts, the floor's planks and the ceiling's dark.
  for (const x of [0, w]) outlined(g, '#4e3119', () => g.roundRect(x - 7, -ceil - 4, 14, ceil + 4, 3), 2);
  outlined(g, fadeV(g, 0, 26, '#5c3a1e', '#2a1a0c'), () => g.rect(-10, 0, w + 20, 26), 2.4);
  g.fillStyle = 'rgba(14,7,2,.6)';
  for (let x = 30; x < w; x += 42) g.fillRect(x, 2, 1.6, 22);
  g.fillStyle = '#c8a070';
  g.fillRect(-8, 0.5, w + 16, 1.6);
  outlined(g, '#1d1208', () => g.rect(-10, -ceil - 16, w + 20, 16), 2.4);
  // Dark toward the corners: the hearth and the window light the middle.
  const dark = g.createRadialGradient(hx + 60, -80, 40, hx + 60, -80, 300);
  dark.addColorStop(0, 'rgba(6,3,1,0)');
  dark.addColorStop(1, 'rgba(6,3,1,.55)');
  g.fillStyle = dark;
  g.fillRect(-10, -ceil - 16, w + 20, ceil + 42);
}

// The leather shop's wares (Nov 21, later): a long counter with a ledger, folded leather, a strop and the candle; behind it jackets on a
// peg rail and caps on a shelf; belts hung in a row; a hide laced in its frame under the window; boots by the hearth; a dummy in a jacket
// by the door; hides hung off the beam. Every shape mine.
const LEA = ['#6a4428', '#7a5232', '#5a3a22', '#8a6038', '#4a3020'];
function leaJacket(g, x, y, col, s = 1) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  outlined(g, col, () => {
    for (const [i, [px, py]] of [[-8, 1], [-15, 6], [-17, 26], [-13, 27], [-11, 11], [-10, 34], [10, 34], [11, 11], [13, 27], [17, 26], [15, 6], [8, 1], [0, 7]].entries()) (i ? g.lineTo(px, py) : g.moveTo(px, py));
    g.closePath();
  }, 1.6);
  outlined(g, '#2e1c0c', () => {
    for (const [i, [px, py]] of [[-8, 1], [0, 7], [8, 1], [4, 0], [0, 4], [-4, 0]].entries()) (i ? g.lineTo(px, py) : g.moveTo(px, py));
    g.closePath();
  }, 1);
  g.fillStyle = 'rgba(0,0,0,.25)';
  g.fillRect(-10, 11, 4, 23);
  g.fillStyle = 'rgba(255,226,190,.16)';
  g.fillRect(4, 10, 4, 22);
  g.fillStyle = '#d8c8a0';
  for (let k = 0; k < 4; k++) g.fillRect(1.4, 10.4 + k * 6, 1.4, 1.4);
  g.restore();
}
function leaCap(g, x, y, col) {
  outlined(g, col, () => {
    g.moveTo(x - 7, y);
    g.quadraticCurveTo(x - 6, y - 9, x, y - 9);
    g.quadraticCurveTo(x + 6, y - 9, x + 7, y);
    g.closePath();
  }, 1.3);
  outlined(g, '#2e1c0c', () => g.rect(x + 2, y - 2, 9, 2.6), 1);
  g.fillStyle = 'rgba(255,226,190,.25)';
  g.fillRect(x - 3, y - 7, 4, 1.4);
}
function leatherWares(g, R, hx) {
  const { ceil } = R;
  const [c0, c1] = R.counter;
  // The peg rail and its jackets, behind the counter.
  outlined(g, '#5e3a1a', () => g.rect(c0 - 10, -150, c1 - c0 + 20, 6), 1.6);
  for (let k = 0; k < 4; k++) {
    const x = c0 + 10 + k * 28;
    outlined(g, '#3e2814', () => g.rect(x - 1.5, -146, 3, 5), 1);
    leaJacket(g, x, -140, LEA[k % LEA.length], 0.95);
  }
  // A shelf of caps over it.
  outlined(g, '#6a4524', () => g.rect(c0 - 6, -176, c1 - c0 + 12, 5), 1.6);
  for (let k = 0; k < 6; k++) leaCap(g, c0 + 8 + k * 19, -176, LEA[(k + 2) % LEA.length]);
  // The counter: a heavy plank top on a boarded front, a ledger, folded leather, a strop, the candle (den.js lights it).
  outlined(g, '#4a2d14', () => g.rect(c0, -48, c1 - c0, 48), 2);
  g.fillStyle = 'rgba(14,7,2,.45)';
  for (let x = c0 + 14; x < c1; x += 14) g.fillRect(x, -44, 1.4, 44);
  outlined(g, '#7a5232', () => g.roundRect(c0 - 6, -54, c1 - c0 + 12, 7, 2), 1.8);
  g.fillStyle = '#c8a070';
  g.fillRect(c0 - 4, -53.4, c1 - c0 + 8, 1.2);
  outlined(g, '#e6d9b8', () => g.rect(c0 + 10, -60, 20, 6), 1.1);
  outlined(g, '#5a2a1a', () => g.rect(c0 + 11, -60, 3, 6), 0.8);
  outlined(g, LEA[1], () => g.roundRect(c0 + 40, -62, 26, 8, 2), 1.2);
  outlined(g, LEA[3], () => g.roundRect(c0 + 44, -67, 18, 5, 2), 1.1);
  outlined(g, '#3a2414', () => g.rect(c0 + 72, -57, 22, 3), 1);
  outlined(g, '#e6d9b8', () => g.rect(R.candle - 2, -68, 5, 14), 1);
  // Belts hung in a row on the wall, buckles catching the light.
  outlined(g, '#5e3a1a', () => g.rect(196, -150, 44, 4), 1.4);
  for (let k = 0; k < 5; k++) {
    const x = 202 + k * 8;
    const len = 44 + (k % 3) * 8;
    outlined(g, LEA[k % LEA.length], () => g.rect(x - 1.6, -146, 3.2, len), 1);
    outlined(g, '#c9a24a', () => g.rect(x - 2.6, -146 + len - 6, 5.2, 4), 0.8);
  }
  // A hide laced in its frame under the window.
  const fx = 272;
  for (const x of [fx - 30, fx + 26]) outlined(g, '#4a2d14', () => g.rect(x, -96, 4, 96), 1.4);
  for (const y of [-98, -26]) outlined(g, '#4a2d14', () => g.rect(fx - 32, y, 64, 4), 1.4);
  outlined(g, '#b0905e', () => {
    g.moveTo(fx - 20, -88);
    g.quadraticCurveTo(fx, -94, fx + 20, -88);
    g.quadraticCurveTo(fx + 24, -60, fx + 18, -32);
    g.quadraticCurveTo(fx, -28, fx - 18, -32);
    g.quadraticCurveTo(fx - 24, -60, fx - 20, -88);
    g.closePath();
  }, 1.2);
  g.strokeStyle = 'rgba(216,192,138,.7)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 7; k++) {
    g.moveTo(fx - 28, -90 + k * 9);
    g.lineTo(fx - 20, -88 + k * 9);
    g.moveTo(fx + 28, -90 + k * 9);
    g.lineTo(fx + 20, -88 + k * 9);
  }
  g.stroke();
  // Boots in pairs by the hearth.
  for (let k = 0; k < 3; k++) {
    const bx = hx + 64 + k * 20;
    for (const d of [0, 7]) outlined(g, LEA[(k + 1) % LEA.length], () => {
      g.moveTo(bx + d, 0);
      g.lineTo(bx + d, -17);
      g.lineTo(bx + d + 5, -17);
      g.lineTo(bx + d + 5, -5);
      g.lineTo(bx + d + 10, -3);
      g.lineTo(bx + d + 10, 0);
      g.closePath();
    }, 1);
  }
  // A dummy in a jacket by the door.
  const dx = R.door + 46;
  outlined(g, '#3e2814', () => g.rect(dx - 2, -70, 4, 70), 1.2);
  outlined(g, '#3e2814', () => g.rect(dx - 12, -3, 24, 3), 1);
  outlined(g, '#8a7a5a', () => g.ellipse(dx, -78, 6, 7, 0, 0, TAU), 1.2);
  leaJacket(g, dx, -70, LEA[0], 1.15);
  // Hides hung off the beam on cords.
  for (const [x, col, len] of [[120, '#9b7a55', 40], [196, '#7a5a3e', 34], [420, '#b0946a', 38], [470, '#6a5a4a', 30]]) {
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, -ceil + 24);
    g.lineTo(x, -ceil + 30);
    g.stroke();
    outlined(g, col, () => {
      g.moveTo(x - 10, -ceil + 30);
      g.lineTo(x + 10, -ceil + 30);
      g.quadraticCurveTo(x + 12, -ceil + 30 + len * 0.6, x + 7, -ceil + 30 + len);
      g.lineTo(x - 7, -ceil + 30 + len);
      g.quadraticCurveTo(x - 12, -ceil + 30 + len * 0.6, x - 10, -ceil + 30);
      g.closePath();
    }, 1.1);
  }
}

// The duel's wind-bent pine (crossing.js), at a cliff's lip.
const paintLipPine = (g) => cliffPine(g, 0, 0);

// A drying net (Dec 6, Adrian: revamp the nets): two rough poles with lashings and a bent crossbar, the net hung off it in a sagging
// diamond mesh, knotted, gathered and tied at the bottom, a row of cork floats along its head rope, a tear mended.
function paintRack(g) {
  for (const [x, lean] of [[-54, 2], [54, -2]]) {
    outlined(g, '#4a2d14', () => {
      g.moveTo(x - 4, 0);
      g.lineTo(x - 3 + lean, -88);
      g.lineTo(x + 3 + lean, -88);
      g.lineTo(x + 4, 0);
      g.closePath();
    }, 1.8);
    g.fillStyle = 'rgba(255,214,160,.2)';
    g.fillRect(x + 1 + lean * 0.5, -86, 2, 84);
    ell2(g, 'rgba(10,8,4,.3)', x, 0, 8, 2);
  }
  outlined(g, '#6a4524', () => {
    g.moveTo(-64, -86);
    g.quadraticCurveTo(0, -90, 64, -88);
    g.lineTo(64, -82);
    g.quadraticCurveTo(0, -84, -64, -80);
    g.closePath();
  }, 1.8);
  for (const x of [-53, 53]) {
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      g.moveTo(x - 5, -88 + k * 2.4);
      g.lineTo(x + 5, -82 + k * 2.4);
    }
    g.stroke();
  }
  // The net: hung from the bar at the top, sagging toward the middle, gathered into a bundle low on the right.
  const top = (u) => -82 + Math.sin(u * Math.PI) * 1.5;
  const bot = (u) => -24 - Math.sin(u * Math.PI) * 10 + u * 6;
  const at = (u, v) => [-46 + u * 92 + (v * v) * (u - 0.5) * -18 + v * 6, top(u) + (bot(u) - top(u)) * v];
  g.lineWidth = 0.9;
  g.strokeStyle = 'rgba(40,28,14,.55)';
  const mesh = (dx, dy) => {
    g.beginPath();
    for (let i = -10; i <= 20; i++) {
      let first = true;
      for (let k = 0; k <= 12; k++) {
        const v = k / 12;
        const u = i / 14 + v * 0.55;
        if (u < 0 || u > 1) {
          first = true;
          continue;
        }
        const [x, y] = at(u, v);
        if (first) g.moveTo(x + dx, y + dy);
        else g.lineTo(x + dx, y + dy);
        first = false;
      }
      first = true;
      for (let k = 0; k <= 12; k++) {
        const v = k / 12;
        const u = i / 14 - v * 0.55 + 0.55;
        if (u < 0 || u > 1) {
          first = true;
          continue;
        }
        const [x, y] = at(u, v);
        if (first) g.moveTo(x + dx, y + dy);
        else g.lineTo(x + dx, y + dy);
        first = false;
      }
    }
    g.stroke();
  };
  mesh(0.6, 0.6);
  g.strokeStyle = '#e2cf9f';
  g.lineWidth = 0.8;
  mesh(0, 0);
  // The foot rope along the bottom, and the gathered bundle tied with a cord.
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  for (let k = 0; k <= 20; k++) {
    const [x, y] = at(k / 20, 1);
    k ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.strokeStyle = '#c8b07a';
  g.lineWidth = 1.4;
  g.stroke();
  outlined(g, '#cdb788', () => g.ellipse(30, -18, 9, 6, 0.3, 0, TAU), 1.4);
  g.strokeStyle = 'rgba(70,50,20,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = -3; k <= 3; k++) {
    g.moveTo(24 + k * 2, -22);
    g.lineTo(28 + k * 2, -13);
  }
  g.stroke();
  g.strokeStyle = '#5a3a20';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(26, -23);
  g.lineTo(31, -12);
  g.stroke();
  // Cork floats along the head rope.
  for (let k = 0; k < 7; k++) {
    const [x, y] = at(0.06 + k * 0.145, 0.04);
    outlined(g, '#b0743c', () => g.ellipse(x, y + 2, 2.6, 3.4, 0, 0, TAU), 1);
    ell2(g, 'rgba(255,220,170,.4)', x + 0.8, y + 0.8, 0.9, 1.2);
  }
  // A mended tear: a darker patch of new twine.
  const [mx, my] = at(0.35, 0.5);
  g.strokeStyle = '#8a7448';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < 3; k++) {
    g.moveTo(mx - 5, my - 4 + k * 3);
    g.lineTo(mx + 5, my - 2 + k * 3);
  }
  g.stroke();
}

function paintCrutch(g) {
  g.save();
  g.rotate(0.16);
  outlined(g, '#c9a06a', () => g.roundRect(-2.5, -44, 5, 44, 1.5), 1.8);
  outlined(g, '#c9a06a', () => g.roundRect(-9, -50, 18, 5, 2), 1.8);
  outlined(g, '#8a6438', () => g.roundRect(-5, -28, 10, 3.6, 1), 1.4);
  g.restore();
}

// Nov 15 ("triple A", Areas 4 and 5): a trappers' ridge tent of patched, weathered canvas. Its front faces you, its long side runs back
// to the right into the sun; the flap is tied open on a warm lamp-lit inside with a bedroll and a fur. Guy ropes to pegs, a trap hung off
// the front pole, a pelt over the ridge. Shapes and colours mine.
export function paintTent(g) {
  const apex = [-6, -104];
  const back = [34, -112];
  const L = -70;
  const R = 58;
  const far = 100;
  // Guy ropes behind everything, out to their pegs.
  g.strokeStyle = '#d8c79c';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const [a, b, c, d] of [[-44, -46, -96, 0], [30, -84, 104, -2], [76, -58, 104, -2]]) {
    g.moveTo(a, b);
    g.lineTo(c, d);
  }
  g.stroke();
  for (const px of [-96, 104]) outlined(g, '#6a4524', () => g.rect(px - 1.5, -8, 3, 9), 1);
  // The side running back, in the sun.
  const side = g.createLinearGradient(0, -112, 0, 0);
  side.addColorStop(0, '#d6be8a');
  side.addColorStop(1, '#9a7e52');
  outlined(g, side, () => {
    g.moveTo(...apex);
    g.lineTo(...back);
    g.lineTo(far, -4);
    g.lineTo(R, 0);
    g.closePath();
  });
  g.save();
  g.beginPath();
  g.moveTo(...apex);
  g.lineTo(...back);
  g.lineTo(far, -4);
  g.lineTo(R, 0);
  g.closePath();
  g.clip();
  // Seams down the side, a patch, sag between the poles, and the old water stains at the hem.
  g.strokeStyle = 'rgba(80,58,30,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (const u of [0.33, 0.66]) {
    g.moveTo(apex[0] + (back[0] - apex[0]) * u, apex[1] + (back[1] - apex[1]) * u);
    g.lineTo(R + (far - R) * u, -4 * u);
  }
  g.stroke();
  g.fillStyle = 'rgba(70,46,20,.16)';
  g.beginPath();
  g.moveTo(20, -98);
  g.quadraticCurveTo(40, -60, 78, -26);
  g.lineTo(90, -40);
  g.quadraticCurveTo(50, -70, 30, -108);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(80,56,28,.3)';
  g.fillRect(R - 6, -14, 60, 14);
  g.restore();
  outlined(g, '#b49a68', () => g.rect(46, -56, 18, 14), 1.2);
  g.strokeStyle = 'rgba(60,40,18,.7)';
  g.setLineDash([2, 2]);
  g.lineWidth = 1;
  g.strokeRect(48, -54, 14, 10);
  g.setLineDash([]);
  // The front: in its own shade, the sun being round the side.
  const front = g.createLinearGradient(0, -104, 0, 0);
  front.addColorStop(0, '#a88a5c');
  front.addColorStop(1, '#6a5232');
  outlined(g, front, () => {
    g.moveTo(L, 0);
    g.lineTo(...apex);
    g.lineTo(R, 0);
    g.closePath();
  });
  // The doorway: dark, then a lamp low inside, a bedroll and a fur on the groundsheet.
  const door = () => {
    g.moveTo(-30, 0);
    g.lineTo(-6, -74);
    g.lineTo(16, 0);
    g.closePath();
  };
  const inside = g.createLinearGradient(0, -74, 0, 0);
  inside.addColorStop(0, '#120a04');
  inside.addColorStop(0.6, '#2e1a0a');
  inside.addColorStop(1, '#6a3a12');
  outlined(g, inside, door, 2);
  g.save();
  g.beginPath();
  door();
  g.clip();
  const lampLight = g.createRadialGradient(4, -12, 1, 4, -12, 30);
  lampLight.addColorStop(0, 'rgba(255,200,110,.75)');
  lampLight.addColorStop(1, 'rgba(255,200,110,0)');
  g.fillStyle = lampLight;
  g.fillRect(-30, -50, 50, 50);
  outlined(g, '#5c3a22', () => g.roundRect(-26, -9, 26, 8, 4), 1.2);
  g.fillStyle = '#7a2a1c';
  g.fillRect(-20, -9, 4, 8);
  outlined(g, '#6a5a48', () => g.ellipse(-4, -3, 12, 3.5, 0, 0, TAU), 1);
  outlined(g, '#ffd27a', () => g.roundRect(6, -16, 6, 9, 1.5), 1);
  g.restore();
  // The flap, pulled back to the left and tied with a cord.
  outlined(g, '#c4a676', () => {
    g.moveTo(-6, -74);
    g.quadraticCurveTo(-30, -40, -50, -28);
    g.quadraticCurveTo(-36, -18, -30, 0);
    g.lineTo(-22, -24);
    g.closePath();
  }, 1.6);
  g.fillStyle = 'rgba(70,46,20,.35)';
  g.beginPath();
  g.moveTo(-10, -66);
  g.quadraticCurveTo(-28, -42, -40, -30);
  g.lineTo(-30, -28);
  g.closePath();
  g.fill();
  g.strokeStyle = '#3a2410';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-46, -34);
  g.lineTo(-38, -24);
  g.stroke();
  // Seams down the front, a stitched patch, the hem darker and a rim of sun down the far edge.
  g.strokeStyle = 'rgba(50,34,14,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-6, -104);
  g.lineTo(-58, -14);
  g.moveTo(-6, -104);
  g.lineTo(42, -16);
  g.stroke();
  outlined(g, '#957848', () => g.rect(22, -40, 16, 13), 1.2);
  g.strokeStyle = 'rgba(40,26,10,.7)';
  g.setLineDash([2, 2]);
  g.lineWidth = 1;
  g.strokeRect(24, -38, 12, 9);
  g.setLineDash([]);
  g.fillStyle = 'rgba(40,24,8,.35)';
  g.beginPath();
  g.moveTo(L + 4, -2);
  g.lineTo(L + 12, -14);
  g.lineTo(R - 12, -14);
  g.lineTo(R - 4, -2);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,236,190,.45)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(apex[0] + 2, apex[1] + 6);
  g.lineTo(R - 3, -2);
  g.stroke();
  // The ridge pole out past the front and back, a pelt thrown over the ridge, a trap on the front pole.
  outlined(g, '#5a3a20', () => {
    g.moveTo(-10, -107);
    g.lineTo(38, -116);
    g.lineTo(38, -112);
    g.lineTo(-10, -103);
    g.closePath();
  }, 1.4);
  outlined(g, '#5a3a20', () => g.rect(-8, -112, 4, 112), 1.6);
  hungTrap(g, -5, -84, 4);
}

// A deer hide laced into a frame of lashed poles to dry, leaning back on a prop. Nov 15 (was a hide on a bar).
function paintHides(g) {
  const pole = (x0, y0, x1, y1) => {
    g.lineCap = 'round';
    for (const [c, wd] of [[INK, 7], ['#6a4526', 4]]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    }
    g.lineCap = 'butt';
  };
  // The prop behind, then the frame: two uprights, a top and a bottom bar, lashed at the corners.
  pole(30, -70, 52, 0);
  pole(-40, 0, -34, -82);
  pole(36, 0, 30, -82);
  pole(-46, -76, 42, -76);
  pole(-44, -18, 42, -18);
  const hide = g.createLinearGradient(-30, 0, 30, 0);
  hide.addColorStop(0, '#9a6a3a');
  hide.addColorStop(0.7, '#c08a52');
  hide.addColorStop(1, '#d4a46a');
  const skin = () => {
    g.moveTo(-22, -70);
    g.quadraticCurveTo(-8, -64, -2, -70);
    g.quadraticCurveTo(6, -64, 20, -70);
    g.lineTo(24, -56);
    g.quadraticCurveTo(18, -44, 22, -30);
    g.lineTo(16, -24);
    g.quadraticCurveTo(0, -30, -16, -24);
    g.lineTo(-24, -30);
    g.quadraticCurveTo(-18, -44, -26, -56);
    g.closePath();
  };
  // The lacing from the hide's edge out to the frame.
  g.strokeStyle = '#e2d2a6';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = -66; y <= -30; y += 7) {
    g.moveTo(-23, y);
    g.lineTo(-36, y - 1);
    g.moveTo(21, y);
    g.lineTo(32, y - 1);
  }
  for (let x = -16; x <= 16; x += 8) {
    g.moveTo(x, -68);
    g.lineTo(x, -76);
    g.moveTo(x, -26);
    g.lineTo(x, -18);
  }
  g.stroke();
  outlined(g, hide, skin, 1.8);
  // The flesh side scraped pale in the middle, the fur showing dark round the edge.
  g.fillStyle = 'rgba(244,220,170,.35)';
  g.beginPath();
  g.ellipse(-1, -47, 11, 15, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(60,34,12,.5)';
  g.lineWidth = 2;
  g.save();
  g.beginPath();
  skin();
  g.clip();
  g.beginPath();
  skin();
  g.stroke();
  g.restore();
  for (const [x, y] of [[-34, -76], [30, -76], [-36, -18], [34, -18]]) {
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - 4, y - 4);
    g.lineTo(x + 4, y + 4);
    g.moveTo(x - 4, y + 4);
    g.lineTo(x + 4, y - 4);
    g.stroke();
  }
  // A scraping knife stuck in the top bar.
  outlined(g, '#c9a06a', () => g.roundRect(8, -92, 4, 10, 1), 1.2);
  outlined(g, '#9aa3ad', () => g.rect(8.5, -84, 3, 8), 1);
}

// Nov 15: the fire's ring and wood only; the flames, embers, glow and steam are live (`drawCampFlames`). A tripod over it holds a
// blackened kettle. Shapes mine.
function paintFire(g) {
  g.fillStyle = 'rgba(14,10,8,.55)';
  g.beginPath();
  g.ellipse(0, -2, 30, 5, 0, 0, TAU);
  g.fill();
  // The tripod's back leg, then the ring of stones with the wood crossed in it.
  g.lineCap = 'round';
  const leg = (x0, y0) => {
    for (const [c, wd] of [[INK, 5], ['#5c3a1e', 2.6]]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(0, -60);
      g.stroke();
    }
  };
  leg(4, -6);
  for (const [x, y, s] of [[-24, -3, 1], [-12, -1, 0.9], [12, -1, 0.9], [24, -3, 1]]) {
    outlined(g, '#5e5a54', () => g.ellipse(x, y - 2, 7 * s, 5 * s, 0, 0, TAU), 1.6);
    g.fillStyle = 'rgba(255,180,90,.35)';
    g.beginPath();
    g.ellipse(x - Math.sign(x) * 2, y - 5, 3.4 * s, 1.6, 0, 0, TAU);
    g.fill();
  }
  for (const [a, b] of [[-0.35, 1], [0.35, -1]]) {
    g.save();
    g.translate(0, -8);
    g.rotate(a);
    outlined(g, '#3a2414', () => g.roundRect(-17, -3.5, 34, 7, 3), 1.4);
    g.fillStyle = '#ff9a3a';
    g.fillRect(b > 0 ? -15 : 11, -2, 4, 4);
    g.restore();
  }
  // Ash and coals at the heart.
  g.fillStyle = '#2a2420';
  g.beginPath();
  g.ellipse(0, -6, 12, 3.5, 0, 0, TAU);
  g.fill();
  for (const [x, y] of [[-6, -7], [2, -6], [7, -7.5], [-1, -8]]) {
    g.fillStyle = '#ff7a24';
    g.fillRect(x, y, 2.4, 1.6);
  }
  leg(-26, 0);
  leg(26, 0);
  g.lineCap = 'butt';
  // The kettle on its chain.
  g.strokeStyle = '#3a3a3e';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(0, -60);
  g.lineTo(0, -46);
  g.stroke();
  outlined(g, '#2c2c30', () => {
    g.moveTo(-9, -44);
    g.quadraticCurveTo(-12, -32, -7, -30);
    g.lineTo(7, -30);
    g.quadraticCurveTo(12, -32, 9, -44);
    g.closePath();
  }, 1.6);
  outlined(g, '#2c2c30', () => g.ellipse(0, -45, 9.5, 2.4, 0, 0, TAU), 1.2);
  g.strokeStyle = 'rgba(200,200,210,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(6, -42);
  g.quadraticCurveTo(9, -36, 6, -32);
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(0, -46, 8, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
}

// The fire alive (Nov 15, Adrian: "make the fire alive"): three layers of licking tongues, each its own height and sway, sparks going up,
// and a flickering warm glow. Only sin() of the clock, so nothing is kept per frame and no gradient is made. Numbers mine.
function drawCampFlames(g, x, y, now) {
  const t = now / 1000;
  const flick = 0.85 + 0.1 * Math.sin(t * 9.1) + 0.06 * Math.sin(t * 23.7);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.45 * flick;
  g.save();
  g.translate(x, y - 16);
  g.scale(1.9, 1.5);
  stamp(g, woodsGlowSprite());
  g.restore();
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const tongue = (dx, h, wd, sway) => {
    g.beginPath();
    g.moveTo(x + dx - wd, y - 8);
    g.quadraticCurveTo(x + dx - wd * 1.1, y - 8 - h * 0.5, x + dx + sway, y - 8 - h);
    g.quadraticCurveTo(x + dx + wd * 1.1, y - 8 - h * 0.45, x + dx + wd, y - 8);
    g.closePath();
  };
  const layer = (color, scale, ink) => {
    for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 5 * scale;
      const h = (16 + (2 - Math.abs(i - 2)) * 7) * scale * (0.8 + 0.22 * Math.sin(t * (7 + i * 1.9) + i * 2.3) + 0.08 * Math.sin(t * 17 + i));
      tongue(dx, h, 5 * scale, Math.sin(t * (3.1 + i) + i) * 4 * scale);
      g.fillStyle = color;
      g.fill();
      if (ink) {
        g.strokeStyle = INK;
        g.lineWidth = 1.4;
        g.stroke();
      }
    }
  };
  layer('#e8561c', 1, true);
  layer('#e8561c', 1, false);
  layer('#ffa53a', 0.72, false);
  layer('#fff0b0', 0.42, false);
  // Sparks going up, each drifting and winking out.
  for (let k = 0; k < 9; k++) {
    const u = (t * (0.5 + (k % 3) * 0.13) + k * 0.37) % 1;
    const sx = x + Math.sin(k * 2.7 + t * 1.3) * 10 * u + (k - 4) * 2;
    const sy = y - 20 - u * 70;
    g.fillStyle = u < 0.5 ? '#ffd27a' : '#ff8a3a';
    g.globalAlpha = (1 - u) * (0.6 + 0.4 * Math.sin(t * 20 + k));
    g.fillRect(sx, sy, 1.8, 1.8);
  }
  g.globalAlpha = 1;
  // Thin smoke off the top, gone before it reaches the floor above.
  for (let k = 0; k < 5; k++) {
    const u = (t * 0.28 + k / 5) % 1;
    g.fillStyle = `rgba(200,204,198,${0.16 * (1 - u) * Math.min(1, u * 5)})`;
    g.beginPath();
    g.arc(x - 6 + u * 10 + Math.sin(t * 1.1 + k * 1.9) * 3 * u, y - 52 - u * 34, 3 + u * 7, 0, TAU);
    g.fill();
  }
  // The kettle steaming.
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.45 + k / 3) % 1;
    g.fillStyle = `rgba(230,232,226,${0.28 * (1 - u)})`;
    g.beginPath();
    g.arc(x + 9 + u * 14 + Math.sin(t * 2 + k) * 2, y - 46 - u * 26, 2 + u * 5, 0, TAU);
    g.fill();
  }
}


// Area 5's fox (Nov 15, Adrian: more like a fox, and you can feed it): the cage is two pictures, its back and floor here (a prop) and its
// bars (`cageBarsSprite`), and the fox is drawn live between them (`drawFox`). Straw, a water dish, a wooden frame, a latched door.
function paintCage(g) {
  outlined(g, '#3a2a1c', () => g.rect(-36, -48, 72, 46), 1.4);
  g.fillStyle = 'rgba(8,5,2,.35)';
  g.fillRect(-36, -48, 72, 46);
  // Straw on its floor.
  g.strokeStyle = '#c9a85a';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const x = -33 + ((i * 37) % 66);
    const a = ((i * 53) % 10) / 10 - 0.5;
    g.moveTo(x, -3);
    g.lineTo(x + 7 * Math.cos(a), -3 - 3 - 2 * Math.sin(a + 1));
  }
  g.stroke();
  outlined(g, '#6e6a62', () => g.ellipse(-24, -4, 7, 2.6, 0, 0, TAU), 1.2);
  g.fillStyle = '#5a8aa0';
  g.fillRect(-29, -6, 10, 1.6);
}
const cageBarsSprite = () =>
  sprite('cagebars', [-42, -56, 84, 60], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.beginPath();
    for (let x = -24; x <= 24; x += 9.6) {
      g.moveTo(x, -46);
      g.lineTo(x, -2);
    }
    g.stroke();
    g.strokeStyle = '#9a958a';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = 'rgba(255,240,210,.5)';
    for (let x = -24; x <= 24; x += 9.6) g.fillRect(x + 0.2, -44, 0.8, 38);
    for (const x of [-35, 35]) outlined(g, fadeV(g, -52, 0, '#7a5432', '#3e2612'), () => g.roundRect(x - 3.5, -52, 7, 52, 1.5), 1.8);
    outlined(g, fadeV(g, -54, -46, '#7a5432', '#4a2d14'), () => g.roundRect(-40, -54, 80, 7, 2), 2);
    outlined(g, fadeV(g, -6, 2, '#6a4524', '#3a2410'), () => g.roundRect(-40, -5, 80, 7, 2), 2);
    // Rope lashing at the corners and the latch on the door's edge.
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 1.4;
    g.beginPath();
    for (const x of [-35, 35])
      for (const y of [-50, -3]) {
        g.moveTo(x - 4, y - 2);
        g.lineTo(x + 4, y + 2);
        g.moveTo(x - 4, y + 2);
        g.lineTo(x + 4, y - 2);
      }
    g.stroke();
    outlined(g, '#8a8f96', () => g.roundRect(26, -30, 8, 5, 1), 1.2);
    // The tag Emman never sold it under.
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(30, -54);
    g.lineTo(34, -44);
    g.stroke();
    outlined(g, CREAM, () => g.rect(30, -44, 9, 7), 1);
  });

// The fox (Nov 15): lying in the straw facing out, head up, a bushy tail with a white tip curled behind, black socks, a bandaged back
// leg. It breathes, blinks, twitches an ear and sways its tail; fed, it eats the fish you gave it, head down, tail going. Drawn with paths
// each frame (one fox). Pose and timings mine.
export function drawFox(g, x, y, now, fed) {
  const t = now / 1000;
  const FUR = '#d9692a';
  const CREAMY = '#f4ead6';
  g.save();
  g.translate(x, y);
  const breathe = 1 + Math.sin(t * 2.1) * 0.035;
  const sway = Math.sin(t * (fed ? 4 : 1.3)) * (fed ? 4 : 2.5);
  // The fish, if you've fed it.
  if (fed) {
    outlined(g, '#9aa8b0', () => g.ellipse(23, -4, 7, 2.8, 0.1, 0, TAU), 1.2);
    outlined(g, '#7a8890', () => {
      g.moveTo(16, -4);
      g.lineTo(12, -7.5);
      g.lineTo(12.5, -0.5);
      g.closePath();
    }, 1);
  }
  // The tail, behind.
  const tail = () => {
    g.moveTo(-14, -17);
    g.quadraticCurveTo(-30, -27, -38 + sway, -12);
    g.quadraticCurveTo(-41 + sway, -2, -30, -3);
    g.quadraticCurveTo(-21, -4, -14, -7);
    g.closePath();
  };
  outlined(g, FUR, tail, 1.6);
  g.save();
  g.beginPath();
  tail();
  g.clip();
  g.fillStyle = CREAMY;
  g.beginPath();
  g.ellipse(-37 + sway, -6, 7, 7, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(80,30,8,.3)';
  g.fillRect(-40 + sway, -16, 26, 3);
  g.restore();
  // The body, breathing; the cream belly under it.
  g.save();
  g.translate(-2, -4);
  g.scale(1, breathe);
  outlined(g, FUR, () => g.ellipse(0, -7, 15, 7.5, 0, 0, TAU), 1.7);
  g.fillStyle = CREAMY;
  g.beginPath();
  g.ellipse(3, -2.6, 10, 2.6, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,220,170,.35)';
  g.beginPath();
  g.ellipse(2, -12, 9, 1.6, 0, 0, TAU);
  g.fill();
  g.restore();
  // The back leg, folded, its bandage; the front legs out in black socks.
  outlined(g, FUR, () => g.ellipse(-11, -6, 6, 4.5, 0.2, 0, TAU), 1.4);
  outlined(g, '#2a1a12', () => g.roundRect(-10, -3.5, 12, 3.5, 1.6), 1.2);
  outlined(g, CREAMY, () => g.roundRect(-8, -5, 6, 5, 1.2), 1);
  g.fillStyle = '#9a3a24';
  g.fillRect(-6, -3.6, 2, 1.8);
  g.lineCap = 'round';
  for (const dx of [0, 4]) {
    for (const [c, wd] of [[INK, 4.6], ['#2a1a12', 2.8]]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(8 + dx, -7);
      g.lineTo(18 + dx, -2);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  // The neck and head: up and looking out, or down at the fish and chewing.
  const eat = fed ? Math.max(0, Math.sin(t * 5)) : 0;
  g.save();
  g.translate(10, -14);
  g.rotate(fed ? 0.55 + eat * 0.12 : Math.sin(t * 0.4) * 0.05);
  outlined(g, FUR, () => g.ellipse(0, -1, 6, 7.5, 0.3, 0, TAU), 1.5);
  g.fillStyle = CREAMY;
  g.beginPath();
  g.ellipse(2.5, 2, 3.4, 5, 0.3, 0, TAU);
  g.fill();
  g.translate(5, -8);
  // Ears: the far one, then the near one, which flicks now and then.
  const flick = t % 4.3 < 0.18 ? Math.sin((t % 4.3) * 35) * 0.35 : 0;
  outlined(g, '#a84c1c', () => {
    g.moveTo(-4, -4);
    g.lineTo(-3, -15);
    g.lineTo(2, -6);
    g.closePath();
  }, 1.3);
  g.save();
  g.translate(2, -5);
  g.rotate(flick);
  outlined(g, FUR, () => {
    g.moveTo(-2, 0);
    g.lineTo(1, -11);
    g.lineTo(5, -1);
    g.closePath();
  }, 1.4);
  g.fillStyle = '#2a1a12';
  g.beginPath();
  g.moveTo(0, -1);
  g.lineTo(1.4, -7);
  g.lineTo(3, -1.5);
  g.closePath();
  g.fill();
  g.restore();
  // The head: round at the back, a long pointed snout, cream cheeks, a black nose.
  outlined(g, FUR, () => {
    g.moveTo(-6, -1);
    g.quadraticCurveTo(-5, -8, 3, -7);
    g.quadraticCurveTo(8, -6, 15, 1);
    g.quadraticCurveTo(12, 4, 5, 4.5);
    g.quadraticCurveTo(-4, 6, -6, -1);
    g.closePath();
  }, 1.6);
  g.fillStyle = CREAMY;
  g.beginPath();
  g.moveTo(-3, 3);
  g.quadraticCurveTo(4, 0.5, 14, 1.4);
  g.quadraticCurveTo(10, 4.4, 4, 4.4);
  g.quadraticCurveTo(-2, 5.2, -3, 3);
  g.closePath();
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(14.6, 0.8, 1.6, 0, TAU);
  g.fill();
  // The eye: amber with a slit, or shut for a blink (and shut while it eats, content).
  const shut = fed ? eat > 0.3 : t % 3.7 < 0.13;
  if (shut) {
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(1.5, -2.4);
    g.quadraticCurveTo(3.6, -1.4, 5.6, -2.6);
    g.stroke();
  } else {
    outlined(g, '#f2b030', () => g.ellipse(3.6, -2.4, 2.2, 1.6, -0.2, 0, TAU), 1);
    g.fillStyle = INK;
    g.fillRect(3.2, -3.8, 1, 2.8);
  }
  g.restore();
  g.restore();
}

// A pile of flat stones: someone marked this road a long time ago.
function paintCairn(g) {
  for (const [x, y, w, h] of [[-19, -12, 38, 13], [-13, -23, 25, 12], [-9, -33, 17, 11], [-5, -41, 10, 9]]) {
    const stone = g.createLinearGradient(0, y, 0, y + h);
    stone.addColorStop(0, '#cdb597');
    stone.addColorStop(1, '#5e5552');
    outlined(g, stone, () => g.roundRect(x, y, w, h, 4), 2);
  }
}

function paintBentPine(g) {
  outlined(g, '#2b211b', () => {
    g.moveTo(-4, 0);
    g.quadraticCurveTo(-8, -26, 8, -48);
    g.lineTo(13, -45);
    g.quadraticCurveTo(0, -24, 5, 0);
    g.closePath();
  }, 2);
  for (const [x, y, w] of [[-10, -32, 42], [-4, -48, 36], [2, -62, 28], [7, -74, 19]]) {
    outlined(g, '#1b2a2b', () => {
      g.moveTo(x, y);
      g.lineTo(x + w * 0.72, y - 16);
      g.lineTo(x + w, y + 2);
      g.quadraticCurveTo(x + w * 0.45, y - 4, x, y);
      g.closePath();
    }, 2);
    g.fillStyle = 'rgba(255,240,205,.8)';
    g.beginPath();
    g.moveTo(x + w * 0.42, y - 8);
    g.lineTo(x + w * 0.72, y - 15);
    g.lineTo(x + w * 0.86, y - 7);
    g.closePath();
    g.fill();
  }
}

function paintCrag(g) {
  const stone = g.createLinearGradient(-60, 0, 60, 0);
  stone.addColorStop(0, '#2b3340');
  stone.addColorStop(0.6, '#5b5656');
  stone.addColorStop(1, '#ad8e72');
  outlined(g, stone, () => {
    g.moveTo(-68, 0);
    g.lineTo(-54, -38);
    g.lineTo(-30, -52);
    g.lineTo(-16, -96);
    g.lineTo(14, -108);
    g.lineTo(32, -70);
    g.lineTo(56, -48);
    g.lineTo(70, 0);
    g.closePath();
  });
  g.strokeStyle = 'rgba(6,8,13,.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-16, -96);
  g.lineTo(-6, -58);
  g.lineTo(-20, -24);
  g.moveTo(14, -108);
  g.lineTo(10, -66);
  g.lineTo(26, -30);
  g.moveTo(-30, -52);
  g.lineTo(-34, -14);
  g.stroke();
  g.fillStyle = '#fff4dc';
  g.beginPath();
  g.moveTo(-16, -96);
  g.lineTo(14, -108);
  g.lineTo(24, -86);
  g.lineTo(10, -92);
  g.lineTo(2, -80);
  g.lineTo(-6, -90);
  g.closePath();
  g.fill();
}

// A standing stone with two sets of scratches cut into it, one always higher than the other.
function paintMarks(g) {
  const stone = g.createLinearGradient(-30, 0, 30, 0);
  stone.addColorStop(0, '#3a414c');
  stone.addColorStop(0.65, '#7b6c60');
  stone.addColorStop(1, '#bda183');
  outlined(g, stone, () => {
    g.moveTo(-30, 0);
    g.lineTo(-25, -74);
    g.lineTo(-8, -96);
    g.lineTo(18, -90);
    g.lineTo(28, -60);
    g.lineTo(32, 0);
    g.closePath();
  });
  g.strokeStyle = '#17120e';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  for (const [x, y] of [[-17, -14], [-16, -25], [-15, -35], [-15, -45], [5, -24], [5, -38], [6, -52], [6, -64], [7, -78]]) {
    g.moveTo(x, y);
    g.lineTo(x + 13, y - 1);
  }
  g.stroke();
  g.lineCap = 'butt';
}

// ---------- Emman's hollow, dressed: his camp around the fight, and the plates and gates of his road ----------

// A round of pine log, seen end on: the bark ring and the rings inside.
function logEnd(g, x, y, rad) {
  outlined(g, '#5a3a20', () => g.arc(x, y, rad, 0, Math.PI * 2), 1.8);
  g.fillStyle = '#d9b47c';
  g.beginPath();
  g.arc(x, y, rad * 0.78, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(120,80,40,.6)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y, rad * 0.5, 0, Math.PI * 2);
  g.moveTo(x + rad * 0.22, y);
  g.arc(x, y, rad * 0.22, 0, Math.PI * 2);
  g.stroke();
}

// A barked pine log lying along the ground, from x0 to x1 with its middle at y.
function logSide(g, x0, x1, y, rad) {
  const bark = g.createLinearGradient(0, y - rad, 0, y + rad);
  bark.addColorStop(0, '#8a6038');
  bark.addColorStop(0.5, '#5c3a1e');
  bark.addColorStop(1, '#2e1c0e');
  outlined(g, bark, () => g.roundRect(x0, y - rad, x1 - x0, rad * 2, rad * 0.5), 1.8);
  g.strokeStyle = 'rgba(20,10,4,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = x0 + 8; x < x1 - 6; x += 13) {
    g.moveTo(x, y - rad * 0.6);
    g.lineTo(x + 6, y - rad * 0.55);
    g.moveTo(x + 4, y + rad * 0.3);
    g.lineTo(x + 11, y + rad * 0.35);
  }
  g.stroke();
}

// Dec 6 (Adrian: revamp the logs, axes and nets). A felling axe, its bit buried in wood: (x, y) is where the bit goes in, `ang` tilts the
// whole axe (0: handle level to the right), `bury` how deep. The old ones stood on their handles with the head up in the air.
function woodAxe(g, x, y, ang, bury = 6, s = 1, f = 1) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  g.rotate(ang);
  g.scale(s, s);
  g.lineJoin = 'round';
  // The handle: hickory, a gentle S to a swelled knob, grain along it, worn dark where it's held.
  const handle = () => {
    g.moveTo(2, -12.5);
    g.bezierCurveTo(14, -14.5, 26, -11.5, 40, -15.5);
    g.quadraticCurveTo(44.5, -16.8, 44.5, -13);
    g.quadraticCurveTo(44, -10, 40, -10.8);
    g.bezierCurveTo(26, -7, 14, -9.5, 2, -8.8);
    g.closePath();
  };
  outlined(g, '#b98b55', handle, 1.5);
  g.save();
  g.beginPath();
  handle();
  g.clip();
  g.fillStyle = 'rgba(255,236,196,.35)';
  g.fillRect(0, -15, 46, 1.6);
  g.strokeStyle = 'rgba(90,56,24,.5)';
  g.lineWidth = 0.5;
  g.beginPath();
  for (const dy of [-11.6, -10.4]) {
    g.moveTo(4, dy);
    g.bezierCurveTo(16, dy - 1.6, 28, dy + 1.2, 42, dy - 3);
  }
  g.stroke();
  g.fillStyle = 'rgba(60,34,14,.3)';
  g.fillRect(30, -17, 12, 9);
  g.restore();
  // The head, above the cut: the poll, the eye round the handle, the cheek flaring down to the bit (in the wood).
  g.save();
  g.beginPath();
  g.rect(-20, -30, 40, 30 - bury + 2);
  g.clip();
  const head = () => {
    g.moveTo(-3.5, -17);
    g.lineTo(4.5, -17);
    g.lineTo(5, -6);
    g.quadraticCurveTo(6.5, 0, 9.5, 4);
    g.quadraticCurveTo(0, 7, -9.5, 4);
    g.quadraticCurveTo(-6.5, 0, -4, -6);
    g.closePath();
  };
  outlined(g, '#5c636b', head, 1.5);
  g.save();
  g.beginPath();
  head();
  g.clip();
  // The bevel ground bright toward the bit, a lit edge on the sun side, the forge-dark poll.
  g.fillStyle = '#a7b0b9';
  g.beginPath();
  g.moveTo(-6.5, -1);
  g.quadraticCurveTo(0, -3, 6.5, -1);
  g.lineTo(10, 6);
  g.lineTo(-10, 6);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)';
  g.fillRect(2.5, -16, 1.6, 15);
  g.fillStyle = 'rgba(20,20,24,.45)';
  g.fillRect(-4, -17, 9, 3.2);
  g.restore();
  g.restore();
  // The cut it sits in: a dark split with a lip of raised fibres.
  g.fillStyle = 'rgba(20,10,4,.75)';
  g.beginPath();
  g.ellipse(0, -bury + 1.5, 8.5, 1.4, 0, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(240,210,160,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-8, -bury + 0.6);
  g.lineTo(8, -bury + 0.6);
  g.stroke();
  g.restore();
}
// A round seen end on, with its bark: rings off centre, radial checks, a lit top edge on the bark; `split` cuts it in half along a face.
function logRound(g, x, y, rad, seed, split = 0) {
  const r = seeded(seed);
  const shape = () => {
    if (split) {
      g.arc(x, y, rad, split > 0 ? -Math.PI / 2 : Math.PI / 2, split > 0 ? Math.PI / 2 : Math.PI * 1.5);
      g.closePath();
    } else g.arc(x, y, rad, 0, TAU);
  };
  outlined(g, '#4a301a', shape, 1.6);
  g.save();
  g.beginPath();
  shape();
  g.clip();
  ell2(g, 'rgba(255,220,170,.22)', x + rad * 0.2, y - rad * 0.55, rad * 0.7, rad * 0.35);
  const cx = x + (r() - 0.5) * rad * 0.25;
  const cy = y + (r() - 0.5) * rad * 0.25;
  ell2(g, split ? '#c9a066' : '#d9b47c', x, y, rad * 0.82, rad * 0.82);
  g.strokeStyle = 'rgba(150,100,50,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 1; k <= 3; k++) {
    g.moveTo(cx + rad * 0.2 * k, cy);
    g.arc(cx, cy, rad * 0.2 * k, 0, TAU);
  }
  g.stroke();
  g.strokeStyle = 'rgba(80,46,20,.6)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (let k = 0; k < 2 + r() * 2; k++) {
    const a = r() * TAU;
    g.moveTo(cx + Math.cos(a) * rad * 0.15, cy + Math.sin(a) * rad * 0.15);
    g.lineTo(cx + Math.cos(a) * rad * 0.8, cy + Math.sin(a) * rad * 0.8);
  }
  g.stroke();
  ell2(g, 'rgba(60,30,10,.35)', x - rad * 0.2, y + rad * 0.5, rad * 0.8, rad * 0.4);
  g.restore();
}
const ell2 = (g, c, x, y, a, b) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, 0, 0, TAU);
  g.fill();
};
// Stacked firewood, end on: rounds and split halves of every size in an uneven pile, two long logs behind, chips at its foot, moss on the
// bottom row, the axe buried in the top round.
function paintTimber(g) {
  ell2(g, 'rgba(10,8,4,.35)', -4, 0, 46, 4);
  logSide(g, -46, 10, -12, 7.5);
  logSide(g, -40, 4, -26, 6.5);
  let seed = 51;
  for (const [x, y, rad] of [[-26, -9, 9.5], [-7, -9.5, 9], [11, -8.5, 8.5], [27, -7.5, 7.5], [-17, -25.5, 8.5], [1, -24.5, 8], [17.5, -22.5, 7], [-8, -39.5, 7.5], [8.5, -38, 7]]) logRound(g, x, y, rad, seed++);
  for (const [x, w] of [[-31, 5], [-12, 4], [24, 6]]) ell2(g, 'rgba(86,128,50,.7)', x, -2, w, 2);
  for (let k = 0; k < 9; k++) {
    const x = -40 + ((k * 37) % 80);
    ell2(g, k % 2 ? '#d9b47c' : '#b88a54', x, 1 - (k % 3) * 0.6, 2.2, 0.9);
  }
  woodAxe(g, 9, -45, -0.35, 5, 0.9);
}

// A cart of empty cages, each with its price tag still hanging off it: he sold everything he caught.
function paintCageCart(g) {
  // Wheels.
  for (const x of [-30, 30]) {
    outlined(g, '#4a2d14', () => g.arc(x, -11, 11, 0, Math.PI * 2), 2);
    g.strokeStyle = '#2a1a0c';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let a = 0; a < Math.PI; a += Math.PI / 3) {
      g.moveTo(x + Math.cos(a) * 10, -11 + Math.sin(a) * 10);
      g.lineTo(x - Math.cos(a) * 10, -11 - Math.sin(a) * 10);
    }
    g.stroke();
    outlined(g, '#8a8f96', () => g.arc(x, -11, 2.5, 0, Math.PI * 2), 1.2);
  }
  outlined(g, '#6a4524', () => g.roundRect(-50, -28, 100, 9, 2), 2);
  outlined(g, '#5a3a20', () => g.roundRect(46, -26, 22, 4, 1), 1.6);
  // Two cages, one on the other, both doors open.
  for (const [x, y, w, h] of [[-44, -70, 48, 42], [-2, -62, 42, 34], [-28, -100, 40, 30]]) {
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    for (let bx = x; bx <= x + w + 0.5; bx += w / 5) {
      g.moveTo(bx, y);
      g.lineTo(bx, y + h);
    }
    g.stroke();
    g.strokeStyle = '#9a958a';
    g.lineWidth = 1.4;
    g.stroke();
    outlined(g, '#5e3a1a', () => g.rect(x - 2, y - 3, w + 4, 5), 1.6);
    outlined(g, '#5e3a1a', () => g.rect(x - 2, y + h - 2, w + 4, 4), 1.6);
    // The tag, on a string from the corner.
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x + w, y + 2);
    g.lineTo(x + w + 5, y + 12);
    g.stroke();
    outlined(g, CREAM, () => {
      g.moveTo(x + w + 1, y + 12);
      g.lineTo(x + w + 9, y + 12);
      g.lineTo(x + w + 11, y + 16);
      g.lineTo(x + w + 9, y + 20);
      g.lineTo(x + w + 1, y + 20);
      g.closePath();
    }, 1.1);
    g.fillStyle = '#7a1c14';
    g.fillRect(x + w + 3, y + 15, 4, 1.4);
  }
}

// Antlers nailed to a post: the trophies of a man who hunted for money.
function paintAntlers(g) {
  outlined(g, '#5a3a20', () => g.roundRect(-4, -96, 8, 96, 2), 2);
  outlined(g, '#6a4524', () => g.roundRect(-11, -76, 22, 14, 3), 1.6);
  for (const [y, s] of [[-80, 1], [-48, 0.75]]) antlerPair(g, 0, y, s);
}

// The post his lantern hangs from. The lantern itself swings, so it's drawn live.
function paintLanternPost(g) {
  outlined(g, '#4a2d14', () => g.roundRect(-3.5, -110, 7, 110, 2), 2);
  outlined(g, '#5e3a1a', () => g.roundRect(-4, -110, 30, 6, 2), 1.8);
  g.strokeStyle = 'rgba(20,10,4,.5)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-2, -100);
  g.lineTo(2, -60);
  g.stroke();
}

// A chopping stump: its roots gripping the ground, the bark split and peeling, the top cut flat with rings, checks and the scars of
// earlier cuts, the axe buried in it; a coil of laid rope at its foot. Dec 6 (Adrian: revamp).
function paintStump(g) {
  ell2(g, 'rgba(10,8,4,.35)', 4, 0, 30, 3.5);
  const body = () => {
    g.moveTo(-23, 0.5);
    g.quadraticCurveTo(-17, -4, -16, -10);
    g.lineTo(-15, -22);
    g.lineTo(15, -22);
    g.lineTo(16, -10);
    g.quadraticCurveTo(18, -3, 25, 0.5);
    g.closePath();
  };
  outlined(g, '#5c3a1e', body, 1.8);
  g.save();
  g.beginPath();
  body();
  g.clip();
  g.fillStyle = 'rgba(255,214,160,.2)';
  g.fillRect(6, -24, 10, 26);
  g.fillStyle = 'rgba(20,10,4,.35)';
  g.fillRect(-24, -24, 12, 26);
  g.strokeStyle = 'rgba(28,14,6,.6)';
  g.lineWidth = 1;
  g.beginPath();
  for (const [x, w] of [[-11, -1], [-4, 1], [3, -0.5], [10, 1.5]]) {
    g.moveTo(x, -21);
    g.quadraticCurveTo(x + w, -10, x + w * 2, 0);
  }
  g.stroke();
  // A strip of bark peeled back, pale wood under it.
  g.fillStyle = '#b08856';
  g.beginPath();
  g.moveTo(1, -20);
  g.quadraticCurveTo(4, -12, 2, -5);
  g.lineTo(6, -6);
  g.quadraticCurveTo(7, -13, 5, -20);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(86,128,50,.75)';
  g.beginPath();
  g.ellipse(-12, -2, 9, 3, 0.2, 0, TAU);
  g.fill();
  g.restore();
  // Root flares into the ground.
  for (const [x0, x1, d] of [[-15, -28, -1], [14, 30, 1], [-4, -12, -1]]) {
    outlined(g, '#4a2e16', () => {
      g.moveTo(x0, -6);
      g.quadraticCurveTo(x0 + d * 4, -1, x1, 1);
      g.lineTo(x0 - d * 3, 1);
      g.closePath();
    }, 1.2);
  }
  // The top: sawn flat, rings, checks, old cuts.
  outlined(g, '#d9b47c', () => g.ellipse(0, -22, 15.5, 4.2, 0, 0, TAU), 1.6);
  g.strokeStyle = 'rgba(150,100,50,.55)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (const k of [0.3, 0.55, 0.8]) g.ellipse(1, -22, 15.5 * k, 4.2 * k, 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(70,40,16,.65)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const [a, b] of [[-8, 2], [5, 9], [-2, -6]]) {
    g.moveTo(a, -22 + (a % 3) * 0.5);
    g.lineTo(b, -23.5 + (b % 2));
  }
  g.stroke();
  ell2(g, 'rgba(255,240,210,.35)', 4, -24, 7, 1);
  woodAxe(g, -2, -22, -0.3, 6, 0.85, -1);
  // The coil of laid rope.
  for (const [cy, rx, ry, c] of [[-2.6, 10, 3.6, '#a88e5c'], [-5, 8.5, 3, '#bba070'], [-7.2, 7, 2.4, '#c8ae7c']]) {
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(30, cy, rx, ry, 0, 0, TAU);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 1.8;
    g.stroke();
    g.strokeStyle = 'rgba(70,50,20,.55)';
    g.lineWidth = 0.7;
    g.setLineDash([1, 1.6]);
    g.stroke();
    g.setLineDash([]);
  }
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(37, -6);
  g.quadraticCurveTo(40, -2, 37.5, 0.5);
  g.stroke();
  g.strokeStyle = '#a88e5c';
  g.lineWidth = 1.8;
  g.stroke();
}

// A short fence of split pine rails, the edge of his camp.
function paintFence(g) {
  for (const x of [-40, 0, 40]) outlined(g, '#5a3a20', () => g.roundRect(x - 3.5, -38, 7, 38, 2), 1.8);
  for (const y of [-30, -16]) outlined(g, '#7a5432', () => g.roundRect(-46, y, 92, 5, 2), 1.6);
}

// Where his camp stands around the fight. The arena bakes them in, and the road after it stands them in the same spots.
export const HOLLOW_DRESS = [
  // Off the far-left floor, so Emman's first trap there stays easy to see (Nov 6).
  { k: 'cagecart', x: 350, y: 420 },
  { k: 'antlers', x: 245, y: 345 },
  { k: 'timber', x: 622, y: 420 },
  { k: 'stump', x: 712, y: 345 },
  { k: 'lanternpost', x: 812, y: 270 },
  // Nov 15: his campfire on the main floor, left of the crows.
  { k: 'fire', x: 440, y: 420 },
];
export const LANTERN = { x: 812 + 22, y: 270 - 104 };

// ---------- The puzzles on his road: plates, the gates they open and the lift they work ----------


// A plate set into the rock: a slab with a carved jaw on it. Pressed, it sinks and the jaw lights up.
const plateSprite = (w, down) =>
  sprite(`plate${w}${down}`, [-w / 2 - 4, -12, w + 8, 18], (g) => {
    const sink = down ? 3 : 0;
    outlined(g, '#38302a', () => g.roundRect(-w / 2 - 2, -4, w + 4, 8, 2), 2);
    const top = g.createLinearGradient(0, -8 + sink, 0, sink);
    top.addColorStop(0, down ? '#c9b48a' : '#a69a8a');
    top.addColorStop(1, down ? '#7a6a52' : '#5e5650');
    outlined(g, top, () => g.roundRect(-w / 2, -8 + sink, w, 8, 2), 1.8);
    g.strokeStyle = down ? GOLD : 'rgba(20,16,12,.7)';
    g.lineWidth = 1.8;
    g.beginPath();
    // A bear trap's open jaw, cut into the stone.
    for (let i = -3; i <= 3; i++) {
      g.moveTo(i * 4.5, -6 + sink);
      g.lineTo(i * 4.5 + 2.2, -2.5 + sink);
    }
    g.moveTo(-w / 2 + 6, -1.5 + sink);
    g.lineTo(w / 2 - 6, -1.5 + sink);
    g.stroke();
  });

function lamp(g, x, y, lit) {
  outlined(g, lit ? '#ffd35c' : '#2c2622', () => g.arc(x, y, 5.5, 0, Math.PI * 2), 2);
  if (lit) {
    g.fillStyle = '#fff6d0';
    g.beginPath();
    g.arc(x - 1.5, y - 1.5, 2, 0, Math.PI * 2);
    g.fill();
  }
}

// A sharpened pine stake, its foot at (x, 0), h tall and w wide: bark down the sides, a pale cut point.
function stake(g, x, h, w, dark = false) {
  const bark = g.createLinearGradient(x, 0, x + w, 0);
  bark.addColorStop(0, dark ? '#24170c' : '#3a2412');
  bark.addColorStop(0.5, dark ? '#5e4024' : '#8f6438');
  bark.addColorStop(1, dark ? '#2a1a0c' : '#46290f');
  outlined(g, bark, () => {
    g.moveTo(x, 0);
    g.lineTo(x, -h + w * 0.9);
    g.lineTo(x + w / 2, -h);
    g.lineTo(x + w, -h + w * 0.9);
    g.lineTo(x + w, 0);
    g.closePath();
  }, 1.8);
  g.fillStyle = dark ? '#a88a62' : '#e2c68f';
  g.beginPath();
  g.moveTo(x + w * 0.2, -h + w * 0.75);
  g.lineTo(x + w / 2, -h + 2);
  g.lineTo(x + w * 0.62, -h + w * 0.75);
  g.closePath();
  g.fill();
}

// Emman's gate (Adrian, Nov 6: "let them open like a door"): a palisade with two doors between thick posts, under a little plank roof.
const GATE_POST = 50;
const LEAF_W = GATE_POST - 8;
const LEAF_H = GATE_H - 8;

// The wall either side of the doors and the posts and roof over them. Drawn behind the doors.
const gateFrameSprite = () =>
  sprite('gatefort', [-124, -GATE_H - 78, 248, GATE_H + 82], (g) => {
    // Palisade wings, stepping down away from the gate, so it reads as a wall with a way through.
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = dir * (GATE_POST + 8 + i * 15) - (dir < 0 ? 15 : 0);
        stake(g, x, GATE_H - 34 - i * 34, 15, i > 1);
      }
      outlined(g, '#c9a874', () => g.rect(dir < 0 ? -GATE_POST - 66 : GATE_POST + 6, -GATE_H * 0.36, 60, 6), 1.4);
    }
    // The posts: thick barked trunks with their cut tops showing.
    for (const dir of [-1, 1]) {
      const bark = g.createLinearGradient(dir * GATE_POST - 11, 0, dir * GATE_POST + 11, 0);
      bark.addColorStop(0, '#2e1c0e');
      bark.addColorStop(0.55, '#8a6038');
      bark.addColorStop(1, '#2e1c0e');
      outlined(g, bark, () => g.roundRect(dir * GATE_POST - 11, -GATE_H - 34, 22, GATE_H + 34, 3), 2.2);
      g.strokeStyle = 'rgba(20,10,4,.45)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let y = -GATE_H - 20; y < -10; y += 24) {
        g.moveTo(dir * GATE_POST - 6, y);
        g.lineTo(dir * GATE_POST + 3, y + 9);
      }
      g.stroke();
    }
    logSide(g, -GATE_POST - 18, GATE_POST + 18, -GATE_H - 26, 10);
    logEnd(g, GATE_POST + 18, -GATE_H - 26, 10);
    // A plank roof over the beam, and the board the lamps hang on.
    const roof = g.createLinearGradient(0, -GATE_H - 76, 0, -GATE_H - 34);
    roof.addColorStop(0, '#7a5432');
    roof.addColorStop(1, '#3a2412');
    outlined(g, roof, () => {
      g.moveTo(-GATE_POST - 34, -GATE_H - 32);
      g.lineTo(0, -GATE_H - 74);
      g.lineTo(GATE_POST + 34, -GATE_H - 32);
      g.lineTo(GATE_POST + 26, -GATE_H - 30);
      g.lineTo(0, -GATE_H - 62);
      g.lineTo(-GATE_POST - 26, -GATE_H - 30);
      g.closePath();
    }, 2);
    g.strokeStyle = 'rgba(20,10,4,.5)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      g.moveTo(-(GATE_POST + 30) * (1 - u), -GATE_H - 32 - 38 * u);
      g.lineTo(-(GATE_POST + 22) * (1 - u), -GATE_H - 30 - 30 * u);
      g.moveTo((GATE_POST + 30) * (1 - u), -GATE_H - 32 - 38 * u);
      g.lineTo((GATE_POST + 22) * (1 - u), -GATE_H - 30 - 30 * u);
    }
    g.stroke();
    // A jaw nailed to the beam: Emman's mark.
    g.save();
    g.translate(0, -GATE_H - 40);
    g.scale(1.4, 1.4);
    g.fillStyle = '#5e6573';
    g.fillRect(-8, -1, 16, 3);
    g.fillStyle = '#c4ccd8';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(i * 2.3 - 1, -1);
      g.lineTo(i * 2.3, -4.5);
      g.lineTo(i * 2.3 + 1, -1);
      g.closePath();
      g.fill();
    }
    g.restore();
    outlined(g, '#5e3a1a', () => g.roundRect(-28, -GATE_H - 20, 56, 14, 3), 1.6);
  });

// One door: four sharpened logs held by two rails and a brace, with iron straps at the hinge side. Hinge at x 0, reaching right. back: the side you see once it's swung open.
const gateLeafSprite = (back) =>
  sprite(`gateleaf${back}`, [-4, -LEAF_H - 14, LEAF_W + 8, LEAF_H + 16], (g) => {
    for (let i = 0; i < 4; i++) stake(g, i * (LEAF_W / 4), LEAF_H - (i % 2) * 7, LEAF_W / 4, back);
    for (const y of [-26, -LEAF_H / 2, -LEAF_H + 34]) {
      outlined(g, back ? '#7a6038' : '#c9a874', () => g.rect(-1, y - 5, LEAF_W + 2, 10), 1.6);
    }
    // The brace, corner to corner between the rails.
    g.save();
    g.beginPath();
    g.rect(0, -LEAF_H + 34, LEAF_W, LEAF_H - 60);
    g.clip();
    outlined(g, back ? '#6a5030' : '#b8955f', () => {
      g.moveTo(0, -31);
      g.lineTo(8, -31);
      g.lineTo(LEAF_W, -LEAF_H + 39);
      g.lineTo(LEAF_W - 8, -LEAF_H + 39);
      g.closePath();
    }, 1.6);
    g.restore();
    if (back) return;
    for (const y of [-26, -LEAF_H + 34]) {
      outlined(g, '#5e6573', () => g.rect(-2, y - 3, 18, 6), 1.2);
      g.fillStyle = '#c4ccd8';
      g.fillRect(10, y - 1, 2.4, 2.4);
    }
  });

// shut runs 0 (wide open) to 1 (closed). Each door turns on its hinge toward you, so it narrows and shows its back. lit: which of its plates are down.
function drawGate(g, gate, shut, lit) {
  const open = 1 - shut;
  stamp(g, gateFrameSprite(), gate.x, gate.y);
  for (const dir of [-1, 1]) {
    const turn = open * 1.3;
    const across = Math.cos(turn);
    g.save();
    g.translate(gate.x + dir * (GATE_POST - 11), gate.y);
    // Mirrored for the right-hand door, so both hinge on their post and meet in the middle.
    g.scale(-dir * across, 1 + Math.sin(turn) * 0.05);
    stamp(g, gateLeafSprite(across < 0.62), 0, 0);
    g.restore();
  }
  lit.forEach((on, i) => lamp(g, gate.x + (i - (lit.length - 1) / 2) * 15, gate.y - GATE_H - 13, on));
}

// A low wall of stakes behind their hideout.
function paintPalisade(g) {
  for (let i = 0; i < 15; i++) stake(g, -110 + i * 15, 92 + ((i * 37) % 3) * 9, 15, true);
  for (const y of [-28, -62]) outlined(g, '#6a5030', () => g.rect(-112, y, 228, 6), 1.4);
}

// A rack of spare bear traps hanging on chains.
function paintTrapRack(g) {
  for (const x of [-40, 40]) outlined(g, '#4a2d14', () => g.roundRect(x - 4, -92, 8, 92, 2), 2);
  outlined(g, '#5e3a1a', () => g.roundRect(-48, -96, 96, 8, 2), 2);
  for (const [x, drop] of [[-22, 30], [0, 18], [22, 34]]) hungTrap(g, x, -88, drop);
}

// The lift: a raft of pine logs on two ropes, hung from a beam on two posts above where it stops at the top.
function drawLift(g, lift, y, lit) {
  const beam = lift.high - 92;
  const left = lift.x - 8;
  const right = lift.x + lift.w + 8;
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  for (const x of [lift.x + 10, lift.x + lift.w - 10]) {
    g.moveTo(x, beam);
    g.lineTo(x, y);
  }
  g.stroke();
  g.strokeStyle = '#e2cf9f';
  g.lineWidth = 2;
  g.stroke();
  for (const x of [left, right]) outlined(g, '#5a3a20', () => g.roundRect(x - 5, beam - 6, 10, lift.high - beam + 6, 2), 2);
  logSide(g, left - 8, right + 8, beam - 4, 7);
  lamp(g, lift.x + lift.w / 2, beam - 4, lit);
  for (let i = 0; i < 3; i++) logSide(g, lift.x, lift.x + lift.w, y + 5 + i * 0.01, 5.5);
  g.fillStyle = '#fff0cb';
  g.fillRect(lift.x + 3, y + 0.5, lift.w - 6, 2.4);
}

// Area 14: each gate's front pier, drawn after the fighters so you pass between its piers (drownart.js).
export function drawGateFronts(g, road, l, right) {
  for (const gate of road.gates ?? []) if (gate.x > l - 120 && gate.x < right + 120) drawDrownGateFront(g, (l + right) / 2, gate, gate.x > 5000);
  for (const b of road.bars ?? []) if (b.x > l - 120 && b.x < right + 120) drawDrownGateFront(g, (l + right) / 2, b, true);
}

// Every puzzle piece on screen, from the room's latest numbers: pz.p plates down, pz.g how shut each gate is, pz.l where each lift is.
function drawPuzzles(g, road, pz, l, right) {
  // Area 14 (Nov 29, later): its own plates and gatehouses, on the play line in 2.5D (drownart.js).
  if (road.drown) {
    const vx = (l + right) / 2;
    road.plates.forEach((p, i) => p.x + p.w > l && p.x - p.w < right && drawDrownPlate(g, vx, p, !!pz?.p[i], p.x > 5000));
    road.gates.forEach((gate, i) => {
      if (gate.x < l - 120 || gate.x > right + 120) return;
      const lit = road.plates.flatMap((p, n) => (p.opens === gate.id ? [!!pz?.p[n]] : []));
      drawDrownGate(g, vx, gate, pz ? pz.g[i] : 1, lit, gate.x > 5000);
    });
    return;
  }
  road.plates.forEach((p, i) => {
    if (p.x + p.w > l && p.x - p.w < right) stamp(g, (road.grate ? stonePlateSprite : plateSprite)(p.w, !!pz?.p[i]), p.x, p.y);
  });
  road.gates.forEach((gate, i) => {
    if (gate.x < l - 60 || gate.x > right + 60) return;
    const lit = road.plates.flatMap((p, n) => (p.opens === gate.id ? [!!pz?.p[n]] : []));
    (road.grate ? drawGrate : drawGate)(g, gate, pz ? pz.g[i] : 1, lit, (fn) => back(g, road, l, right, DZ - 4, fn));
  });
  (road.lifts ?? []).forEach((lift, i) => {
    if (lift.x + lift.w < l || lift.x > right) return;
    const on = road.plates.some((p, n) => p.opens === lift.id && pz?.p[n]);
    drawLift(g, lift, pz ? pz.l[i] : lift.low, on);
  });
}

const PROPS = {
  cairn: [[-22, -44, 44, 48], paintCairn],
  bentpine: [[-14, -94, 52, 98], paintBentPine],
  crag: [[-72, -112, 146, 116], paintCrag],
  marks: [[-34, -100, 70, 104], paintMarks],
  // Area 3, Ken's village (Nov 15): the lodge hangs off a cliff edge 130 right of its x, the den 60 left of it (drawn mirrored), the
  // shack 90 right of it.
  lodge: [[-190, -310, 390, 390], (g) => paintLodge(g, LODGE)],
  den: [[-134, -300, 268, 380], (g) => (g.scale(-1, 1), paintLodge(g, DEN))],
  shack: [[-122, -162, 260, 240], paintShack],
  cliffhome: [[-180, -30, 286, 316], paintCliffHome],
  cagestack: [[-60, -90, 120, 94], paintCageStack],
  skullpost: [[-44, -158, 88, 162], paintSkullPost],
  lippine: [[-26, -132, 128, 136], paintLipPine],
  rack: [[-66, -96, 132, 100], paintRack],
  crutch: [[-16, -56, 40, 60], paintCrutch],
  tent: [[-104, -128, 212, 132], paintTent],
  idol: [[-46, -146, 92, 150], paintIdol],
  boulder: [[-48, -56, 96, 60], paintBoulder],
  fern: [[-46, -48, 92, 50], paintFern],
  hides: [[-56, -98, 116, 102], paintHides],
  fire: [[-34, -66, 68, 70], paintFire],
  stones: [STONE_GATE_BOX, null, stoneGateSprite],
  woodgate: [[-58, -128, 116, 132], null, gateSprite],
  mossgate: [[-70, -158, 140, 162], null, mossGateSprite],
  nest: [[-46, -34, 92, 38], paintNest],
  reeds: [[-34, -72, 68, 74], paintReeds],
  lantern: [[-18, -104, 46, 108], paintLantern],
  fishrack: [[-64, -96, 128, 100], paintFishRack],
  boat: [[-66, -44, 132, 48], paintBoat],
  cage: [[-42, -54, 84, 60], paintCage],
  cagecart: [[-56, -106, 140, 110], paintCageCart],
  antlers: [[-40, -118, 80, 122], paintAntlers],
  timber: [[-48, -76, 90, 80], paintTimber],
  stump: [[-24, -60, 62, 64], paintStump],
  lanternpost: [[-10, -116, 44, 120], paintLanternPost],
  fence: [[-50, -42, 100, 46], paintFence],
  palisade: [[-114, -124, 232, 128], paintPalisade],
  traprack: [[-52, -100, 104, 104], paintTrapRack],
  stalagmite: [[-22, -70, 44, 72], paintStalagmite],
  glowcaps: [[-28, -40, 58, 42], paintGlowcaps],
  marker: [[-20, -64, 40, 66], paintMarker],
  // Area 9: out of Rods' grotto and into William's workshop.
  cavegate: [[-72, -160, 144, 164], null, () => caveGateSprite()],
  daylight: [[-90, -190, 180, 194], paintDaylight],
  kennel: [[-40, -62, 80, 66], paintKennel],
  bench: [[-64, -70, 128, 74], paintBench],
  toolboard: [[-40, -118, 80, 122], paintToolboard],
  crane: [[-84, -338, 108, 342], paintCrane],
  drum: [[-18, -42, 36, 44], paintDrum],
  blueprint: [[-28, -100, 56, 104], paintBlueprint],
  crates: [[-42, -60, 74, 62], paintCrates],
  // Area 10: smoke lying on the floor near Shade.
  // Room round the puffs, so the haze never ends on the sprite's edge.
  smoke: [[-180, -130, 360, 140], paintSmoke],
  pipe: [[-20, -266, 48, 268], paintPipe],
  lamp: [[-22, -160, 64, 164], paintLampPost],
  gearpile: [[-40, -40, 72, 42], paintGearPile],
  // Area 12: William's house.
  speaker: [[-34, -152, 58, 156], paintSpeaker],
  shelf: [[-60, -150, 120, 154], paintShelf],
  car: [[-172, -334, 326, 344], paintCar],
  bowl: [[-20, -14, 48, 16], paintBowl],
  // A pack dog's bowl, no name on it (Area 16, Dec 5).
  dish: [[-20, -14, 48, 16], (g) => paintBowl(g, '')],
  chalkboard: [[-58, -132, 116, 136], paintChalkboard],
  clock: [[-26, -160, 52, 164], paintClock],
  drafting: [[-62, -132, 124, 136], paintDrafting],
  billiard: [[-156, -436, 276, 440], paintBilliard],
  arm: [[-34, -132, 116, 136], paintArm],
  coil: [[-24, -140, 48, 144], paintCoil],
  armjig: [[-42, -172, 112, 176], paintArmJig],
  // Area 15: out of the Mech Bay and through Lantern Row.
  shutter: [[-58, -152, 116, 156], null, () => shutterGateSprite()],
  liftcage: [[-70, -170, 140, 188], paintLiftCage],
  liftfoot: [[-176, -760, 284, 860], paintLiftFoot],
  toro: [[-20, -78, 40, 80], paintToro],
  cart: [[-58, -54, 112, 56], paintCart],
  barrels: [[-36, -86, 72, 88], paintBarrels],
  cups: [[-30, -34, 60, 36], paintCups],
  post: [[-14, -98, 42, 100], paintPost],
  pine: [[-60, -112, 116, 114], paintPine],
  climb: [[-48, -110, 96, 116], paintClimb],
  // Area 7 (Nov 15): the drowned town's ruins and its drains (drains.js).
  ...DRAIN_PROPS,
  // Area 14 (Nov 29): Rods' catch crates stacked on a walk, a net, a basket (drownart.js).
  catch: [[-48, -96, 100, 98], paintCatchStack],
};
const stampProp = (g, p) => {
  const [box, paint, own] = PROPS[p.k];
  stamp(g, own ? own() : sprite(`prop${p.k}`, box, paint), p.x, p.y);
};
// Area 16's lift film draws the same car as the bay's, at its own scale, without the rails (it runs its own the height of the screen).
export const drawLiftCage = (g) => stamp(g, sprite('liftcar', [-70, -162, 140, 174], liftCage));

const logSprite = (held) =>
  sprite(`roadlog${held}`, [-40, -20, 80, 40], (g) => {
    const wood = g.createLinearGradient(0, -14, 0, 14);
    wood.addColorStop(0, '#8f6438');
    wood.addColorStop(1, '#46290f');
    outlined(g, wood, () => g.roundRect(-34, -14, 68, 28, 12));
    g.strokeStyle = 'rgba(25,12,3,.55)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-24, -6);
    g.lineTo(12, -7);
    g.moveTo(-14, 6);
    g.lineTo(24, 5);
    g.stroke();
    outlined(g, '#c9a06a', () => g.ellipse(30, 0, 5, 11.5, 0, 0, Math.PI * 2), 1.8);
    if (!held) return;
    // Ken's net, wrapped round it.
    g.strokeStyle = '#fff1b8';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let x = -34; x <= 26; x += 12) {
      g.moveTo(x, -15);
      g.lineTo(x + 12, 15);
      g.moveTo(x + 12, -15);
      g.lineTo(x, 15);
    }
    g.stroke();
  });

// A boulder off the mountain, for a road with no barrels on it.
const boulderSprite = () =>
  sprite('boulder-roll', [-20, -20, 40, 40], (g) => {
    const stone = g.createLinearGradient(-10, -14, 10, 14);
    stone.addColorStop(0, '#c9b296');
    stone.addColorStop(0.5, '#7c6b5e');
    stone.addColorStop(1, '#333a46');
    outlined(g, stone, () => {
      g.moveTo(-15, -6);
      g.lineTo(-7, -15);
      g.lineTo(6, -15.5);
      g.lineTo(15, -7);
      g.lineTo(16, 5);
      g.lineTo(8, 15);
      g.lineTo(-6, 15.5);
      g.lineTo(-15, 8);
      g.closePath();
    });
    g.strokeStyle = 'rgba(10,12,18,.55)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-8, -7);
    g.lineTo(1, -2);
    g.lineTo(-2, 8);
    g.moveTo(1, -2);
    g.lineTo(10, 2);
    g.stroke();
  });

const barrelSprite = () =>
  sprite('roadbarrel', [-20, -20, 40, 40], (g) => {
    const wood = g.createRadialGradient(-4, -5, 2, 0, 0, 18);
    wood.addColorStop(0, '#a87842');
    wood.addColorStop(1, '#4e2f13');
    outlined(g, wood, () => g.arc(0, 0, 16, 0, Math.PI * 2));
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(-15, -4);
    g.lineTo(15, -4);
    g.moveTo(-15, 5);
    g.lineTo(15, 5);
    g.stroke();
    outlined(g, '#c9a06a', () => g.arc(0, 0, 3, 0, Math.PI * 2), 1.2);
  });

function drawLog(g, log, s, mix) {
  const held = s?.h > 0;
  const { x, y, a, pivotX, pivotY } = logAt(log, (s?.t ?? 0) + (held ? 0 : mix));
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(pivotX, pivotY);
  g.lineTo(x, y - 12);
  g.stroke();
  g.strokeStyle = '#c9a06a';
  g.lineWidth = 2;
  g.stroke();
  g.save();
  g.translate(x, y);
  g.rotate(-a);
  stamp(g, logSprite(held));
  g.restore();
}

// A line someone says (Adrian, Nov 17: simpler, easier to read, more professional): one flat ink card and its tail under a single dark
// edge, the name small and spaced in gold, the words plain cream. Dec 13 (Adrian, on a tablet: "so pixelated and i barely read them"): page
// text over the canvas (ink.css `.say`), not drawn in it: a phone or tablet runs the canvas at half its pixels or less, which blurred the
// letters. Sharp at any quality; the frame that stops drawing one takes it away (`bubblesDone`).
const said = new Map();
const measure = document.createElement('canvas').getContext('2d');
const SAY_PX = 14.5;
const SAY_FONT = `600 ${SAY_PX}px Sora, system-ui, sans-serif`;
const SAY_NAME = '800 9.5px Sora, system-ui, sans-serif';
const SAY_WIDE = 260;
const SAY_TAIL = 11;
// Dec 5 (Adrian: "too big, a lil smaller").
const SAY_K = 0.8;
// The smallest its words get on a phone, in CSS pixels; a tablet's a fifth more.
const SAY_TOUCH = 15;

function makeBubble(text, who) {
  measure.font = SAY_FONT;
  const lines = [];
  let row = '';
  for (const word of text.split(' ')) {
    const longer = row ? `${row} ${word}` : word;
    if (row && measure.measureText(longer).width > SAY_WIDE) {
      lines.push(row);
      row = word;
    } else row = longer;
  }
  lines.push(row);
  const wide = Math.max(...lines.map((l) => measure.measureText(l).width));
  measure.font = SAY_NAME;
  const label = measure.measureText(who.toUpperCase()).width + who.length * 1.6;
  const [el, name, words, typed, toCome] = ['div', 'b', 'p', 'span', 'span'].map((t) => document.createElement(t));
  const [svg, tail] = ['svg', 'path'].map((t) => document.createElementNS('http://www.w3.org/2000/svg', t));
  el.className = 'say';
  name.textContent = who.toUpperCase();
  name.style.color = nameInk(who);
  toCome.className = 'to-come';
  svg.setAttribute('viewBox', `0 0 ${SAY_PX} ${SAY_PX}`);
  svg.append(tail);
  words.append(typed, toCome);
  el.append(name, words, svg);
  document.getElementById('game').after(el);
  // w, h in the card's own units (its words at SAY_PX).
  return { el, typed, toCome, tail, text: lines.join('\n'), w: Math.max(wide, label) + 24, h: 27 + lines.length * 19, shown: -1, px: 0, d: '' };
}

// age: ms since the line began, to type it on (left out, it shows whole).
export function drawBubble(g, text, who, x, y, view, alpha, age) {
  // A bubble stays its full reading time (CLAUDE.md), so what's left of it is that less its age.
  if (age != null) sawLine(Math.max(1600, 900 + text.length * 62) - age, typedMs(text) - age, text);
  const key = `${who}|${text}`;
  if (!said.has(key)) said.set(key, makeBubble(text, who));
  const b = said.get(key);
  b.drawn = true;
  // Where the canvas would have put it, in CSS pixels.
  const m = g.getTransform();
  const css = innerWidth / g.canvas.width;
  const X = (v) => (m.a * v + m.e) * css;
  const Y = (v) => (m.d * v + m.f) * css;
  const px = Math.max(SAY_PX * SAY_K * m.a * css, PHONE ? SAY_TOUCH * clamp(innerHeight / 390, 1, 1.2) : 0);
  const k = px / SAY_PX;
  const half = (b.w / 2) * k;
  const left = X(view.l) + half + 6;
  const atX = clamp(X(x), left, Math.max(left, X(view.l + view.w) - half - 6));
  // Clear of the top bar. A voice you've already run past moves up there too, because the joystick sits at the screen's lower corner.
  // A phone's plates are bigger than the world's 54: the card stays under them too (it ran up under the spine on a short phone).
  hudFloor ??= document.getElementById('plates')?.getBoundingClientRect?.().bottom ?? 0;
  const top = Math.max(Y(view.t + 54), hudFloor + 6) + (b.h + SAY_TAIL) * k;
  // Only when the speaker is off screen: a wide bubble nudged in from the edge stays over its speaker (Adrian, Nov 16).
  const atY = x >= view.l && x <= view.l + view.w ? Math.max(Y(y), top) : top;
  if (Math.abs(px - b.px) > 0.2) b.el.style.fontSize = `${(b.px = px)}px`;
  b.el.style.opacity = clamp(alpha, 0, 1);
  // On whole device pixels, so the letters stay sharp as it rides along.
  const dpr = devicePixelRatio || 1;
  b.el.style.transform = `translate(${Math.round(atX * dpr) / dpr}px, ${Math.round((atY - SAY_TAIL * k) * dpr) / dpr}px) translate(-50%, -100%)`;
  // The tail: its root slides along the card's bottom toward the speaker, its tip on him (or as near as the card's edge allows).
  const edge = b.w / 2 - 5;
  const tip = clamp((X(x) - atX) / k, -edge, edge);
  const root = clamp(tip, -edge + 6, edge - 6);
  const d = `M${(root - 6).toFixed(1)} 0 L${tip.toFixed(1)} ${SAY_TAIL} L${(root + 6).toFixed(1)} 0`;
  if (d !== b.d) b.tail.setAttribute('d', (b.d = d));
  const n = age == null || typedWhole(text) ? b.text.length : clamp(Math.floor(age / typedMs(' ')), 0, b.text.length);
  if (n === b.shown) return;
  b.shown = n;
  b.typed.textContent = b.text.slice(0, n);
  b.toCome.textContent = b.text.slice(n);
}

// After each drawn frame (client.js): a bubble this frame didn't draw is gone.
let hudFloor = null;
export function bubblesDone() {
  hudFloor = null;
  for (const [key, b] of said) {
    if (!b.drawn) b.el.remove(), said.delete(key);
    b.drawn = false;
  }
}

// ---------- Area 7, The Sunken Steps: Bourbon's ruins, his little ones, and Angler's river at the end ----------

// A stroke with a dark edge under it, like every other line in the game.
function inked(g, color, width, path) {
  g.lineCap = 'round';
  g.beginPath();
  path();
  g.strokeStyle = INK;
  g.lineWidth = width + 2.2;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
  g.lineCap = 'butt';
}

function smallEyes(g, x, y, flat) {
  for (const dx of [0, 4.8]) {
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(x + dx, y, 1.75, flat ? 0.9 : 2.7, 0, 0, Math.PI * 2);
    g.fill();
    if (flat) continue;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x + dx - 0.5, y - 1.1, 0.6, 0, Math.PI * 2);
    g.fill();
  }
}

// Bourbon's little ones: little.js (Dec 10).

// water: the line the wading ones swim at (Area 11 and its hidden cave), or undefined.
function drawBabies(g, list, l, right, mix, now, water) {
  for (const [x, y, f, st] of list) {
    if (x < l || x > right) continue;
    g.save();
    // Area 9's swimmer (Nov 29, Adrian): only its head and back show, bobbing.
    if (y === water && st !== BABY_FLOWN) {
      const wy = yAt(water, -4);
      const px = x + f * BABY_SPEED * mix;
      g.beginPath();
      g.rect(px - 40, wy - 60, 80, 60);
      g.clip();
      g.translate(px, st === BABY_FLAT ? wy : wy + 13 + Math.sin(now / 150 + x * 0.05) * 1.6);
      g.scale(f, 1);
      stamp(g, babySprite(st === BABY_FLAT ? 2 : Math.floor(now / 160) % 2));
    } else if (st === BABY_FLOWN) {
      g.translate(x, y - 14);
      g.rotate((now / 70) * f);
      stamp(g, babySprite(3), 0, 14);
    } else if (st === BABY_FLAT) stamp(g, babySprite(2), x, y);
    else {
      // A little hop in every step, and the idle ones bounce in place.
      g.translate(x + f * BABY_SPEED * mix, y - Math.abs(Math.sin(now / 150 + x * 0.05)) * 2.2);
      g.scale(f, 1);
      stamp(g, babySprite(Math.floor(x / 6) % 2));
    }
    g.restore();
  }
}

const ruinSprite = (pl) =>
  sprite(`ruin${pl.x},${pl.y},${pl.w}`, [pl.x - 8, pl.y - 4, pl.w + 16, LAVA_Y + 24 - pl.y], (g) => {
    const r = seeded((pl.x + 1000) * 17 + pl.y + 211);
    // Nov 15: the town's own columns, and its cornice on the slab's face (drains.js).
    if (pl.w >= 300) for (const at of [0.2, 0.8]) ruinPillar(g, pl.x + pl.w * at, pl.y + 16, LAVA_Y + 20, r);
    slabPlatform(g, pl, r, (fg, x, y, w) => townCornice(fg, x, y, w, r));
  });

// The way into Angler's river: two tarred dock posts, a beam, and his line hanging from it with a big hook and his yellow float.
const hookGateSprite = () =>
  sprite('hookgate', [-66, -150, 132, 154], (g) => {
    for (const x of [-48, 48]) {
      const wood = g.createLinearGradient(x - 7, 0, x + 7, 0);
      wood.addColorStop(0, '#2a180b');
      wood.addColorStop(0.5, '#7a5230');
      wood.addColorStop(1, '#22140a');
      outlined(g, wood, () => g.roundRect(x - 7, -134, 14, 134, 3), 2.2);
      outlined(g, '#17100a', () => g.rect(x - 7, -24, 14, 24), 2);
      outlined(g, '#e6cf96', () => g.roundRect(x - 9, -120, 18, 13, 2), 1.5);
      g.strokeStyle = 'rgba(90,60,20,.75)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (const dy of [-116, -112.5, -109]) {
        g.moveTo(x - 8, dy);
        g.lineTo(x + 8, dy);
      }
      g.stroke();
    }
    outlined(g, '#6a3f1c', () => g.roundRect(-64, -146, 128, 14, 3), 2.4);
    g.fillStyle = '#f7e2ac';
    g.fillRect(-61, -144.5, 122, 2.2);
    // A fishing net drying over the beam.
    g.strokeStyle = 'rgba(226,207,159,.8)';
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = -40; i <= -8; i += 8) {
      g.moveTo(i, -132);
      g.quadraticCurveTo(i - 3, -112, i + 2, -96 + Math.abs(i + 24) * 0.5);
    }
    for (const y of [-124, -114, -104]) {
      g.moveTo(-42, y);
      g.quadraticCurveTo(-24, y + 5, -6, y);
    }
    g.stroke();
    // His line, his float, his hook.
    g.strokeStyle = '#eef3f8';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(22, -132);
    g.lineTo(22, -80);
    g.stroke();
    outlined(g, '#ffe05a', () => g.ellipse(22, -108, 5, 7.5, 0, 0, Math.PI * 2), 1.4);
    outlined(g, '#d8341f', () => g.ellipse(22, -113, 4.4, 2.6, 0, Math.PI, Math.PI * 2), 1.1);
    inked(g, '#c9d3dc', 3.2, () => {
      g.moveTo(22, -82);
      g.lineTo(22, -62);
      g.quadraticCurveTo(22, -48, 12, -48);
      g.quadraticCurveTo(3, -48, 4, -59);
      g.lineTo(8.5, -63);
    });
    g.fillStyle = 'rgba(255,255,255,.8)';
    g.fillRect(23, -76, 1.3, 12);
  });

// Where the little ones sleep: a bed of moss inside a ring of twigs, three of them curled up into round stones.
function paintNest(g) {
  outlined(g, '#2f6b2a', () => g.ellipse(0, -9, 41, 10, 0, 0, Math.PI * 2), 2);
  for (const [x, y, s] of [[-17, -15, 9.5], [1, -19, 11], [18, -14, 9]]) {
    const stone = g.createLinearGradient(0, y - s, 0, y + s);
    stone.addColorStop(0, '#b3a086');
    stone.addColorStop(1, '#5a4a36');
    outlined(g, stone, () => g.ellipse(x, y, s * 1.1, s, 0, 0, Math.PI * 2), 1.6);
    outlined(g, '#6fb84a', () => g.ellipse(x, y - s * 0.7, s * 0.8, s * 0.32, 0, 0, Math.PI * 2), 1.2);
  }
  // One of them is already sprouting.
  inked(g, '#6fb84a', 1.4, () => {
    g.moveTo(1, -29);
    g.quadraticCurveTo(3, -34, 7, -33);
  });
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(-14, -20);
  g.lineTo(-12, -15);
  g.lineTo(-15, -12);
  g.stroke();
  // The twig rim in front.
  const r = seeded(3301);
  for (let i = 0; i < 13; i++) {
    const x = -40 + i * 6.6;
    inked(g, i % 2 ? '#7a5a34' : '#a07a44', 1.6, () => {
      g.moveTo(x - 5, -3 - r() * 4);
      g.lineTo(x + 7, -8 + r() * 4);
    });
  }
}

function paintReeds(g) {
  const r = seeded(881);
  for (let i = 0; i < 7; i++) {
    const x = -24 + i * 8 + (r() - 0.5) * 4;
    const up = 40 + r() * 26;
    const lean = (r() - 0.5) * 14;
    inked(g, i % 2 ? '#3f6b3a' : '#2c5230', 1.6, () => {
      g.moveTo(x, 0);
      g.quadraticCurveTo(x, -up * 0.6, x + lean, -up);
    });
    if (i % 2 === 0) outlined(g, '#6a4424', () => g.roundRect(x + lean * 0.8 - 2.8, -up + 4, 5.6, 14, 2.8), 1.2);
  }
}

// A lamp on a post at the end of the dock, so whoever is out on the water finds the way back.
function paintLantern(g) {
  outlined(g, '#4a2d14', () => g.roundRect(-4, -98, 8, 98, 2), 2);
  outlined(g, '#5e3a1a', () => g.roundRect(-4, -98, 27, 5, 2), 1.6);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(18, -93);
  g.lineTo(18, -87);
  g.stroke();
  outlined(g, '#2c2a28', () => g.roundRect(11, -88, 14, 4, 1.5), 1.4);
  outlined(g, '#ffcf6a', () => g.roundRect(12, -84, 12, 16, 2), 1.5);
  g.fillStyle = '#fff1b8';
  g.fillRect(16.4, -81, 3.2, 9);
  g.fillStyle = INK;
  g.fillRect(14.6, -84, 1.2, 16);
  g.fillRect(20.2, -84, 1.2, 16);
  outlined(g, '#2c2a28', () => g.roundRect(11, -69, 14, 3.5, 1.5), 1.4);
  outlined(g, '#c9a06a', () => g.ellipse(0, -4, 13, 4.2, 0, 0, Math.PI * 2), 1.4);
  outlined(g, '#a77d4a', () => g.ellipse(0, -6, 7, 2.2, 0, 0, Math.PI * 2), 1);
}

// The day's catch hung up to dry.
function paintFishRack(g) {
  for (const x of [-52, 52]) outlined(g, '#4a2d14', () => g.roundRect(x - 3.5, -88, 7, 88, 2), 2);
  outlined(g, '#5e3a1a', () => g.roundRect(-60, -92, 120, 6, 2), 2);
  for (const [x, long] of [[-34, 30], [-12, 38], [10, 28], [32, 34]]) {
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, -86);
    g.lineTo(x, -78);
    g.stroke();
    const top = -78;
    const scale = g.createLinearGradient(x - 6, 0, x + 6, 0);
    scale.addColorStop(0, '#4f7f88');
    scale.addColorStop(0.5, '#d4e8e8');
    scale.addColorStop(1, '#3f6b72');
    // Tail up, head down.
    outlined(g, '#4f7f88', () => {
      g.moveTo(x, top + 6);
      g.lineTo(x - 5, top);
      g.lineTo(x + 5, top);
      g.closePath();
    }, 1.1);
    outlined(g, scale, () => g.ellipse(x, top + 6 + long / 2, 6.2, long / 2, 0, 0, Math.PI * 2), 1.4);
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(x + 2, top + long, 1.3, 1.8, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// A rowboat pulled up on the dock, an oar across it.
function paintBoat(g) {
  const hull = g.createLinearGradient(0, -32, 0, 0);
  hull.addColorStop(0, '#8a6240');
  hull.addColorStop(1, '#33241a');
  outlined(g, hull, () => {
    g.moveTo(-60, -30);
    g.lineTo(60, -30);
    g.quadraticCurveTo(52, -2, 30, 0);
    g.lineTo(-34, 0);
    g.quadraticCurveTo(-56, -4, -60, -30);
    g.closePath();
  });
  boards(g, 'rgba(20,10,4,.5)', -54, 54, -20, -4, 10);
  outlined(g, '#c9a06a', () => g.roundRect(-62, -35, 124, 6, 2), 1.8);
  outlined(g, '#b5864e', () => g.roundRect(-52, -41, 90, 4, 2), 1.5);
  outlined(g, '#b5864e', () => g.ellipse(46, -39, 11, 4.4, 0, 0, Math.PI * 2), 1.5);
  // His colour on the bow.
  outlined(g, '#ffe05a', () => g.roundRect(40, -28, 12, 6, 2), 1.2);
}

function willow(g, x, base, size, color, r) {
  g.fillStyle = color;
  g.fillRect(x - size * 0.06, base - size, size * 0.12, size);
  g.beginPath();
  g.ellipse(x, base - size, size * 0.62, size * 0.34, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    const sx = x - size * 0.55 + (i * size * 1.1) / 8;
    g.moveTo(sx, base - size);
    g.quadraticCurveTo(sx + (r() - 0.5) * 8, base - size * 0.5, sx + (r() - 0.5) * 10, base - size * (0.1 + r() * 0.25));
  }
  g.stroke();
}

function stiltHut(g, x, base, color) {
  g.fillStyle = color;
  for (const dx of [-16, -4, 10]) g.fillRect(x + dx, base - 20, 3, 22);
  g.fillRect(x - 22, base - 24, 44, 5);
  g.fillRect(x - 18, base - 46, 36, 22);
  g.beginPath();
  g.moveTo(x - 24, base - 46);
  g.lineTo(x, base - 62);
  g.lineTo(x + 24, base - 46);
  g.closePath();
  g.fill();
  // Someone's home.
  g.fillStyle = '#ffcf6a';
  g.fillRect(x - 9, base - 40, 7, 7);
}

// Slow River at dusk: a wide calm river, the sun low over the far bank, willows and huts on stilts, mist on the water.
function riverBackdrop(g, view, r, left, top, wide, tall) {
  const BANK = 338;
  const sky = g.createLinearGradient(0, top, 0, BANK);
  sky.addColorStop(0, '#051116');
  sky.addColorStop(0.45, '#0e2e36');
  sky.addColorStop(0.8, '#2c6467');
  sky.addColorStop(1, '#c9a25e');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, BANK - top + 2);
  const sunX = left + wide * 0.62;
  g.fillStyle = '#ffeabd';
  g.beginPath();
  g.arc(sunX, BANK - 22, 38, 0, Math.PI * 2);
  g.fill();
  // The first stars.
  g.fillStyle = 'rgba(230,245,240,.7)';
  for (let i = 0; i < wide / 40; i++) g.fillRect(left + r() * wide, top + r() * 140, 1.6, 1.6);
  // Far bluffs, then nearer ones.
  for (const [h, color, bump] of [[78, '#1d4a4c', 0.004], [44, '#103033', 0.007]]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left, BANK + 2);
    for (let x = left; x <= left + wide + 40; x += 40) g.lineTo(x, BANK - h * (0.45 + 0.4 * Math.sin(x * bump + h) + r() * 0.15));
    g.lineTo(left + wide + 40, BANK + 2);
    g.closePath();
    g.fill();
  }
  for (let x = left + 60 + r() * 120; x < left + wide; x += 200 + r() * 220) willow(g, x, BANK, 40 + r() * 26, '#0a2225', r);
  for (let x = left + 220 + r() * 160; x < left + wide; x += 520 + r() * 300) stiltHut(g, x, BANK + 4, '#081b1e');

  const water = g.createLinearGradient(0, BANK, 0, H + SHAKE_ROOM);
  water.addColorStop(0, '#6aa59c');
  water.addColorStop(0.16, '#2f6f72');
  water.addColorStop(0.6, '#163e44');
  water.addColorStop(1, '#0a2226');
  g.fillStyle = water;
  g.fillRect(left, BANK, wide, H + SHAKE_ROOM - BANK);
  // The sun on the water: a broken column of gold.
  g.fillStyle = 'rgba(255,226,160,.6)';
  for (let y = BANK + 5; y < 470; y += 6 + r() * 5) {
    const w = (40 - (y - BANK) * 0.16) * (0.5 + r());
    g.fillRect(sunX - w / 2 + (r() - 0.5) * 16, y, Math.max(4, w), 2);
  }
  g.fillStyle = 'rgba(190,240,240,.26)';
  for (let i = 0; i < wide / 14; i++) g.fillRect(left + r() * wide, BANK + 12 + r() * 120, 12 + r() * 36, 1.6);
  g.fillStyle = 'rgba(220,245,240,.07)';
  for (let x = left; x < left + wide; x += 220) {
    g.beginPath();
    g.ellipse(x + r() * 110, BANK + 10 + r() * 22, 170, 15, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Someone far out in a little boat, line in the water.
  const bx = sunX - 170;
  g.fillStyle = '#081b1e';
  g.beginPath();
  g.moveTo(bx - 26, 396);
  g.lineTo(bx + 26, 396);
  g.quadraticCurveTo(bx + 18, 405, bx - 16, 405);
  g.closePath();
  g.fill();
  g.fillRect(bx - 4, 380, 8, 16);
  g.beginPath();
  g.arc(bx, 376, 5, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#081b1e';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(bx + 3, 384);
  g.lineTo(bx + 40, 352);
  g.lineTo(bx + 46, 404);
  g.stroke();
  // Fireflies over the near bank.
  g.fillStyle = 'rgba(240,250,170,.75)';
  for (let i = 0; i < wide / 60; i++) g.fillRect(left + r() * wide, 240 + r() * 200, 2, 2);
  // Willow leaves hanging into the top of the picture, and reeds along the bottom.
  for (let x = left - 20; x < left + wide; x += 80 + r() * 90) {
    const long = 40 + r() * 110;
    g.strokeStyle = '#0b2224';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, view.t - 4);
    g.quadraticCurveTo(x + 6, view.t + long * 0.5, x + (r() - 0.5) * 10, view.t + long);
    g.stroke();
    g.fillStyle = '#123335';
    for (let y = 10; y < long; y += 12) {
      g.beginPath();
      g.ellipse(x + 3 + (y % 24 ? 3 : -3), view.t + y, 2.4, 5, y % 24 ? 0.4 : -0.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.lineWidth = 3;
  for (let x = left; x < left + wide; x += 14 + r() * 20) {
    const up = 22 + r() * 40;
    g.strokeStyle = '#06181b';
    g.beginPath();
    g.moveTo(x, 500);
    g.quadraticCurveTo(x + 3, 500 - up * 0.6, x + (r() - 0.5) * 16, 500 - up);
    g.stroke();
    if (r() < 0.3) {
      g.fillStyle = '#2a1a10';
      g.fillRect(x - 2.5 + (r() - 0.5) * 6, 500 - up - 2, 5, 12);
    }
  }
}

// ---------- Rods' cave (Nov 6, Adrian): the end of Area 7 and his grotto. Dark water, wet stone, no sky: only sunlight through holes in the roof ----------

const STONE_TOP = ['#7d8a83', '#3a4542'];
const STONE_BODY = ['#28312f', '#0d1312'];

// Wet rock walls far off: soft humps, darker the nearer they are.
function caveHumps(g, r, left, wide, base, height, step, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(left, H + SHAKE_ROOM);
  g.lineTo(left, base);
  for (let x = left; x < left + wide + step; ) {
    const across = step * (0.6 + r() * 0.8);
    g.quadraticCurveTo(x + across / 2, base - height * (0.4 + r() * 0.7), x + across, base - height * 0.1 * r());
    x += across;
  }
  g.lineTo(left + wide + step, H + SHAKE_ROOM);
  g.closePath();
  g.fill();
}

// A shaft of sun through a hole in the roof: brightest at the hole, fading to a pool of light on the water.
function sunShaft(g, x, top, w, lean, bottom, strength = 1) {
  const fall = g.createLinearGradient(0, top, 0, bottom);
  fall.addColorStop(0, `rgba(255,232,170,${(0.2 * strength).toFixed(3)})`);
  fall.addColorStop(0.55, `rgba(255,214,140,${(0.09 * strength).toFixed(3)})`);
  fall.addColorStop(1, `rgba(255,206,130,${(0.04 * strength).toFixed(3)})`);
  g.fillStyle = fall;
  g.beginPath();
  g.moveTo(x - w / 2, top);
  g.lineTo(x + w / 2, top);
  g.lineTo(x + w / 2 + lean + w * 0.5, bottom);
  g.lineTo(x - w / 2 + lean - w * 0.5, bottom);
  g.closePath();
  g.fill();
  // A brighter core, so it reads as a beam and not a haze.
  g.fillStyle = `rgba(255,240,200,${(0.06 * strength).toFixed(3)})`;
  g.beginPath();
  g.moveTo(x - w * 0.18, top);
  g.lineTo(x + w * 0.18, top);
  g.lineTo(x + w * 0.3 + lean, bottom);
  g.lineTo(x - w * 0.3 + lean, bottom);
  g.closePath();
  g.fill();
  g.fillStyle = `rgba(255,222,150,${(0.2 * strength).toFixed(3)})`;
  g.beginPath();
  g.ellipse(x + lean, bottom, w * 1.1, 7, 0, 0, Math.PI * 2);
  g.fill();
}

// The hole itself: daylight through ragged rock.
function roofHole(g, x, y, w) {
  const glow = g.createRadialGradient(x, y, 2, x, y, w);
  glow.addColorStop(0, 'rgba(255,248,222,1)');
  glow.addColorStop(0.5, 'rgba(255,226,160,.55)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = glow;
  g.fillRect(x - w, y - w, w * 2, w * 2);
  g.fillStyle = '#fff6dc';
  g.beginPath();
  g.ellipse(x, y, w * 0.42, w * 0.16, 0, 0, Math.PI * 2);
  g.fill();
}

// Glow-worms: tiny pale specks in the roof, some with a thread hanging under them.
function glowWorms(g, r, left, wide, top, deep, count) {
  for (let i = 0; i < count; i++) {
    const x = left + r() * wide;
    const y = top + r() * deep;
    if (r() < 0.3) {
      g.strokeStyle = 'rgba(170,240,220,.16)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + 6 + r() * 16);
      g.stroke();
    }
    g.fillStyle = r() < 0.5 ? 'rgba(170,246,222,.85)' : 'rgba(120,214,196,.6)';
    g.fillRect(x - 0.8, y - 0.8, 1.6 + r(), 1.6 + r());
  }
}

// The cave roof: a dark band with stalactites, its underside at about `low`.
function caveRoof(g, r, left, wide, top, low, holes = []) {
  g.fillStyle = '#030607';
  g.beginPath();
  g.moveTo(left - 20, top);
  g.lineTo(left + wide + 20, top);
  for (let x = left + wide + 20; x >= left - 20; x -= 18 + r() * 14) {
    const y = low + Math.sin(x * 0.017) * 12 + r() * 10;
    // Leave the holes open.
    if (holes.some((h) => Math.abs(x - h.x) < h.w * 0.6)) {
      g.lineTo(x, top + 4);
      continue;
    }
    g.lineTo(x, y);
    if (r() < 0.35) {
      g.lineTo(x - 5, y + 14 + r() * 34);
      g.lineTo(x - 10, y + 2);
    }
  }
  g.closePath();
  g.fill();
  // A wet edge catching the light along the underside.
  g.strokeStyle = 'rgba(120,150,140,.16)';
  g.lineWidth = 1.2;
  g.stroke();
}

// holes: big roof holes as { x, w } with the sun coming in. Without them, smaller ones are scattered along it.
function caveBackdrop(g, view, r, left, top, wide, tall, holes = null) {
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#020405');
  air.addColorStop(0.42, '#08120f');
  air.addColorStop(0.74, '#0f2a2c');
  air.addColorStop(1, '#05100f');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  const shafts = holes ?? [];
  if (!holes) for (let x = left + 80 + r() * 160; x < left + wide; x += 230 + r() * 260) shafts.push({ x, w: 22 + r() * 28, lean: 20 + r() * 50, s: 0.6 + r() * 0.4 });
  for (const h of shafts) sunShaft(g, h.x, view.t + 30, h.w, h.lean ?? 30, 470, h.s ?? 1);
  caveHumps(g, r, left, wide, 330, 110, 150, '#11241f');
  glowWorms(g, r, left, wide, 250, 90, wide / 24);
  caveHumps(g, r, left, wide, 390, 120, 120, '#0b1917');
  // Stalagmites standing in the water, far and near.
  for (const [c, scale] of [['#0b1917', 0.7], ['#060e0d', 1]]) {
    g.fillStyle = c;
    for (let x = left + r() * 60; x < left + wide; x += (60 + r() * 120) * scale) {
      const h = (40 + r() * 90) * scale;
      const w = (10 + r() * 14) * scale;
      g.beginPath();
      g.moveTo(x - w, 480);
      g.quadraticCurveTo(x - w * 0.3, 480 - h * 0.6, x, 480 - h);
      g.quadraticCurveTo(x + w * 0.3, 480 - h * 0.6, x + w, 480);
      g.closePath();
      g.fill();
    }
  }
  caveRoof(g, r, left, wide, top, view.t + 46, shafts.filter((h) => h.w > 40));
  glowWorms(g, r, left, wide, view.t + 8, 40, wide / 10);
  for (const h of shafts) roofHole(g, h.x, view.t + 36, h.w * 0.9);
}

// A shelf of wet stone, lighter on top, with drips hanging under it. `deep` rock goes all the way down into the water.
const filled = (g, fill, path) => {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
};
// face: the front of a 2.5D block (the Cage's tunnel): its top band in the body's stone, no lit rim, the top above carries that.
function caveLedge(g, pl, r, deep = false, face = false) {
  const { x, y, w } = pl;
  const body = g.createLinearGradient(0, y, 0, deep ? LAVA_Y + 20 : y + 46);
  body.addColorStop(0, face ? STONE_TOP[1] : STONE_BODY[0]);
  body.addColorStop(face ? 0.35 : 1, face ? STONE_BODY[0] : STONE_BODY[1]);
  if (face) body.addColorStop(1, STONE_BODY[1]);
  // A 2.5D face has no ink outline (docs/2.5d.md).
  (face ? filled : outlined)(g, body, () => {
    // A face runs up to the top's edge, its upper corners rounded; a flat ledge's band sits on it.
    if (face) {
      g.moveTo(x, y + 4);
      g.quadraticCurveTo(x, y, x + 4, y);
      g.lineTo(x + w - 4, y);
      g.quadraticCurveTo(x + w, y, x + w, y + 4);
    } else {
      g.moveTo(x, y + 4);
      g.lineTo(x + w, y + 4);
    }
    if (deep) {
      g.lineTo(x + w - 6, LAVA_Y + 24);
      g.lineTo(x + 6, LAVA_Y + 24);
    } else {
      // Tapering under the shelf to a few rock teeth.
      const n = Math.max(2, Math.round(w / 40));
      for (let i = n; i >= 0; i--) {
        const px = x + (w * i) / n;
        g.lineTo(px, y + 16 + (i % 2 ? 18 + r() * 16 : 4 + r() * 6));
      }
    }
    g.closePath();
  }, 2);
  // Light catching the wet face, and a few dark seams.
  g.strokeStyle = 'rgba(150,180,170,.12)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let px = x + 10 + r() * 20; px < x + w - 10; px += 26 + r() * 30) {
    g.moveTo(px, y + 14);
    g.lineTo(px + (r() - 0.5) * 8, y + 30 + r() * (deep ? 60 : 8));
  }
  g.stroke();
  const top = g.createLinearGradient(0, y, 0, y + 10);
  top.addColorStop(0, face ? STONE_TOP[1] : STONE_TOP[0]);
  top.addColorStop(1, face ? STONE_BODY[0] : STONE_TOP[1]);
  if (!face) {
    outlined(g, top, () => g.roundRect(x - 1, y, w + 2, 10, 3), 2);
    g.strokeStyle = 'rgba(220,240,230,.32)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x + 4, y + 2);
    g.lineTo(x + w - 4, y + 2);
    g.stroke();
  }
  // Water beading off the lip.
  g.fillStyle = 'rgba(170,220,210,.45)';
  for (let px = x + 8 + r() * 14; px < x + w - 4; px += 22 + r() * 30) g.fillRect(px, y + 12 + r() * 6, 1.4, 2.6);
  // Pale glow-moss in the cracks.
  g.fillStyle = 'rgba(150,230,200,.5)';
  for (let i = 0; i < w / 30; i++) g.fillRect(x + r() * w, y + 6 + r() * 3, 2 + r() * 3, 1.2);
}

// Cracked stone: the same shelf with a web of pale cracks across it, so it can be told apart if you look.
function crackedLedge(g, pl, r) {
  caveLedge(g, pl, r);
  const { x, y, w } = pl;
  g.strokeStyle = 'rgba(214,226,214,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let px = x + 14 + r() * 10; px < x + w - 10; px += 24 + r() * 18) {
    g.moveTo(px, y + 1);
    g.lineTo(px + 4 - r() * 8, y + 6);
    g.lineTo(px + 6 - r() * 12, y + 14);
    g.lineTo(px + 2 - r() * 10, y + 26);
  }
  g.stroke();
}

// The way down at the very end: cut steps on solid rock, so it reads as a path and nothing more.
function wayLedge(g, pl, r) {
  caveLedge(g, pl, r, true);
  const { x, y, w } = pl;
  g.strokeStyle = 'rgba(4,8,8,.8)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let px = x + 34; px < x + w - 20; px += 46) {
    g.moveTo(px, y + 1);
    g.lineTo(px, y + 9);
  }
  g.stroke();
  // Rock layers, wavy and broken, so the long way down reads as cave stone rather than a built wall.
  g.lineWidth = 1.2;
  g.strokeStyle = 'rgba(4,8,8,.55)';
  for (let k = 1; k < 4; k++) {
    let ly = y + 10 + k * 22 + r() * 6 - 3;
    let px = x + 6 + r() * 30;
    while (px < x + w - 12) {
      const run = Math.min(60 + r() * 140, x + w - 6 - px);
      g.beginPath();
      g.moveTo(px, ly);
      for (let q = px + 20; q <= px + run; q += 20) g.lineTo(q, (ly += r() * 4 - 2));
      g.stroke();
      px += run + 12 + r() * 40;
    }
  }
}

const caveSprite = (pl) => sprite(`cave${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, 76], (g) => caveLedge(g, pl, seeded((pl.x + 1000) * 19 + pl.y)));
const crackedSprite = (pl) => sprite(`cracked${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, 76], (g) => crackedLedge(g, pl, seeded((pl.x + 1000) * 23 + pl.y)));
const waySprite = (pl) => sprite(`way${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, LAVA_Y + 30 - pl.y], (g) => wayLedge(g, pl, seeded((pl.x + 1000) * 29 + pl.y)));

// The road's own cave roof and the sun through it: part of the world, so each beam stays over the floor it lights. Drawn in 800-wide pieces.
const ROOF_PIECE = 800;
const roofSprite = (k, mouth) =>
  sprite(`caveroof${k}${mouth ? 'm' : ''}`, [k * ROOF_PIECE - 30, -260, ROOF_PIECE + 60, 330], (g) => {
    const r = seeded(6121 + k * 37);
    const left = k * ROOF_PIECE;
    g.save();
    // The cave mouth: the roof comes down out of the jungle over its first stretch.
    if (mouth) {
      g.beginPath();
      g.moveTo(left - 30, -260);
      g.lineTo(left + ROOF_PIECE + 30, -260);
      g.lineTo(left + ROOF_PIECE + 30, 70);
      g.lineTo(left + 260, 70);
      g.quadraticCurveTo(left + 140, -40, left - 30, -200);
      g.closePath();
      g.clip();
    }
    caveRoof(g, r, left, ROOF_PIECE, -260, 18);
    glowWorms(g, r, left, ROOF_PIECE, -10, 30, 60);
    g.restore();
  });
const beamSprite = (x, floor) =>
  sprite(`cavebeam${x},${floor}`, [x - 90, -20, 220, floor + 30], (g) => {
    sunShaft(g, x, 0, 46, 40, floor, 1.15);
    roofHole(g, x, 4, 34);
  });

function drawCaveWorld(g, road, l, right) {
  const from = road.caveFrom - ROOF_PIECE / 2;
  const first = Math.floor(from / ROOF_PIECE);
  back(g, road, l, right, DZ + 20, () => {
    for (let k = Math.max(first, Math.floor(l / ROOF_PIECE)); k * ROOF_PIECE < right && k * ROOF_PIECE < road.end; k++) stamp(g, roofSprite(k, k === first));
  });
  back(g, road, l, right, DZ - 5, () => {
    for (const b of road.light ?? []) if (b.x + 130 > l && b.x - 90 < right) stamp(g, beamSprite(b.x, b.y));
  });
}

// Cracked floors shake as they go and are gone once they've dropped. The way down caves in at the goal.
function drawCaveFloors(g, road, camp, l, right, now) {
  let i = -1;
  for (const pl of road.platforms) {
    if (!pl.crumble && !pl.way) continue;
    if (pl.crumble) i++;
    if (pl.x + pl.w < l || pl.x > right) continue;
    if (pl.crumble) {
      const s = camp?.cr?.[i] ?? 0;
      if (s < 0) continue;
      const u = s / CRUMBLE_STEPS;
      stamp(g, (road.sewer ? drainCrackedSprite : crackedSprite)(pl), Math.sin(now * 0.09) * 2.2 * u, u * u * 4);
      continue;
    }
    const dp = camp?.dp ?? 0;
    const way = road.sewer ? drainWaySprite(pl, road.sewer.wild) : waySprite(pl);
    if (!dp) {
      stamp(g, way);
      continue;
    }
    // Shaking harder, then a hole where you stood, black all the way down.
    const hole = [road.goal.x - 70, road.goal.x + 46];
    const broke = dp >= DROP_SHAKE;
    const shake = broke ? 0 : Math.sin(now * 0.11) * 2.6 * (dp / DROP_SHAKE);
    g.save();
    if (broke) {
      g.beginPath();
      g.rect(pl.x - 10, -100, hole[0] - pl.x + 10, H + 200);
      g.rect(hole[1], -100, pl.x + pl.w + 10 - hole[1], H + 200);
      g.clip();
    }
    stamp(g, way, shake, 0);
    g.restore();
    if (broke) {
      g.fillStyle = '#020303';
      g.beginPath();
      g.moveTo(hole[0], pl.y);
      g.lineTo(hole[0] + 14, pl.y + 8);
      g.lineTo(hole[0] + 8, LAVA_Y + 30);
      g.lineTo(hole[1] - 6, LAVA_Y + 30);
      g.lineTo(hole[1] - 12, pl.y + 10);
      g.lineTo(hole[1], pl.y);
      g.closePath();
      g.fill();
    } else {
      // Cracks running out from your feet.
      g.strokeStyle = 'rgba(230,236,226,.75)';
      g.lineWidth = 1.4;
      g.beginPath();
      const reach = 10 + (dp / DROP_SHAKE) * 60;
      for (const [dx, dy] of [[-1, 0.2], [1, 0.1], [-0.6, 0.8], [0.7, 0.9]]) {
        g.moveTo(road.goal.x - 12 + shake, pl.y + 2);
        g.lineTo(road.goal.x - 12 + shake + dx * reach * 0.5, pl.y + 4 + dy * 8);
        g.lineTo(road.goal.x - 12 + shake + dx * reach, pl.y + 2 + dy * 18);
      }
      g.stroke();
    }
  }
}

// The way out of Rods' grotto, rising on his shelf after the absorb: a rough rock arch with daylight inside it.
const caveGateSprite = () =>
  sprite('cavegate', [-72, -160, 144, 164], (g) => {
    const r = seeded(9311);
    const glow = g.createRadialGradient(0, -60, 4, 0, -60, 70);
    glow.addColorStop(0, '#fff6dc');
    glow.addColorStop(0.35, '#ffd890');
    glow.addColorStop(0.75, '#a8692c');
    glow.addColorStop(1, '#2a1a0e');
    outlined(g, glow, () => {
      g.moveTo(-34, 0);
      g.lineTo(-36, -84);
      g.quadraticCurveTo(-30, -124, 0, -128);
      g.quadraticCurveTo(30, -124, 36, -84);
      g.lineTo(34, 0);
      g.closePath();
    }, 2);
    // Daylight spilling out over the floor.
    g.fillStyle = 'rgba(255,224,160,.22)';
    g.beginPath();
    g.moveTo(-30, 0);
    g.lineTo(30, 0);
    g.lineTo(60, 4);
    g.lineTo(-60, 4);
    g.closePath();
    g.fill();
    // The rock around it: rough blocks, wet on top.
    const rock = g.createLinearGradient(-70, 0, 70, 0);
    rock.addColorStop(0, '#141b1a');
    rock.addColorStop(0.5, '#3c4845');
    rock.addColorStop(1, '#101615');
    for (const dir of [-1, 1]) {
      outlined(g, rock, () => {
        g.moveTo(dir * 34, 0);
        g.lineTo(dir * 36, -84);
        g.quadraticCurveTo(dir * 30, -124, 0, -128);
        g.lineTo(0, -150);
        g.quadraticCurveTo(dir * 50, -150, dir * 64, -110);
        g.lineTo(dir * 70, -40);
        g.lineTo(dir * 62, 0);
        g.closePath();
      }, 2.2);
    }
    g.strokeStyle = 'rgba(4,8,8,.7)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (const [x, y] of [[-52, -96], [-58, -54], [-46, -22], [50, -104], [56, -62], [46, -26], [-18, -138], [20, -140]]) {
      g.moveTo(x - 8, y);
      g.lineTo(x + 8, y + (r() - 0.5) * 6);
    }
    g.stroke();
    g.strokeStyle = 'rgba(200,230,220,.25)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-46, -138);
    g.quadraticCurveTo(0, -156, 46, -138);
    g.stroke();
    // Drips off the lintel and glow-moss in the joints.
    for (const x of [-22, -6, 12, 28]) {
      g.fillStyle = '#060a0a';
      g.beginPath();
      g.moveTo(x - 4, -127);
      g.lineTo(x, -114 - r() * 6);
      g.lineTo(x + 4, -127);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(150,230,200,.6)';
    for (let i = 0; i < 14; i++) g.fillRect(-64 + r() * 128, -150 + r() * 146, 2 + r() * 2, 1.2);
  });

function paintStalagmite(g) {
  const stone = g.createLinearGradient(-16, 0, 16, 0);
  stone.addColorStop(0, '#111817');
  stone.addColorStop(0.45, '#566360');
  stone.addColorStop(1, '#0e1413');
  outlined(g, stone, () => {
    g.moveTo(-18, 0);
    g.quadraticCurveTo(-9, -24, -4, -52);
    g.lineTo(-1, -66);
    g.lineTo(3, -50);
    g.quadraticCurveTo(10, -22, 18, 0);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(210,235,225,.28)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-6, -8);
  g.quadraticCurveTo(-4, -30, -1.5, -58);
  g.stroke();
  g.strokeStyle = 'rgba(4,8,8,.6)';
  g.beginPath();
  for (const y of [-14, -28, -40]) {
    g.moveTo(-12 + (-y / 66) * 9, y);
    g.lineTo(12 - (-y / 66) * 9, y + 2);
  }
  g.stroke();
}

// Pale cave mushrooms in a cluster: the only cool light down here.
function paintGlowcaps(g) {
  for (const [x, h, s] of [[-14, 14, 1], [-3, 22, 1.3], [9, 12, 0.9], [17, 17, 1.05]]) {
    g.strokeStyle = INK;
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(x, 0);
    g.quadraticCurveTo(x - 1.5, -h / 2, x, -h);
    g.stroke();
    g.strokeStyle = '#c8d8cc';
    g.lineWidth = 1.6;
    g.stroke();
    outlined(g, fadeV(g, -h - 6 * s, -h, '#e6fff4', '#7fd6b8'), () => {
      g.moveTo(x - 7 * s, -h);
      g.quadraticCurveTo(x, -h - 10 * s, x + 7 * s, -h);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.fillRect(x - 3 * s, -h - 5 * s, 2.2 * s, 1.6);
  }
}
const fadeV = (g, y0, y1, a, b) => {
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, a);
  f.addColorStop(1, b);
  return f;
};

// An old standing stone with an arrow cut into it, pointing on and down: the path is meant to look ordinary.
function paintMarker(g) {
  const stone = g.createLinearGradient(-16, 0, 16, 0);
  stone.addColorStop(0, '#1c2423');
  stone.addColorStop(0.5, '#5f6b67');
  stone.addColorStop(1, '#171e1d');
  outlined(g, stone, () => {
    g.moveTo(-15, 0);
    g.lineTo(-13, -48);
    g.quadraticCurveTo(-4, -60, 12, -52);
    g.lineTo(15, 0);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(4,8,8,.85)';
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-7, -38);
  g.lineTo(5, -26);
  g.moveTo(5, -26);
  g.lineTo(-3, -24);
  g.moveTo(5, -26);
  g.lineTo(4, -34);
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = 'rgba(150,230,200,.5)';
  for (const [x, y] of [[-10, -6], [-4, -3], [8, -8], [10, -44]]) g.fillRect(x, y, 3, 1.4);
}

// Water falling from the roof of the grotto, landing with a ring on the surface. Placed from the clock, so nothing is stored.
const DRIPS = [
  [96, 0, 2300],
  [318, 900, 2900],
  [470, 300, 1900],
  [644, 1500, 3300],
  [742, 700, 2600],
  [902, 2000, 3100],
];
function drawDrips(g, view, t) {
  for (const [dx, phase, every] of DRIPS) {
    const x = view.l + ((dx + Math.floor((t + phase) / every) * 137) % view.w);
    const u = ((t + phase) % every) / every;
    const top = view.t + 60;
    if (u < 0.55) {
      const y = top + (LAVA_Y - top) * (u / 0.55) ** 2;
      g.fillStyle = 'rgba(190,232,224,.8)';
      g.fillRect(x - 1, y - 4, 2, 5);
    } else if (u < 0.8) {
      const s = (u - 0.55) / 0.25;
      g.strokeStyle = `rgba(200,240,232,${(0.6 * (1 - s)).toFixed(2)})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(x, LAVA_Y + 2, 4 + s * 16, 1.5 + s * 3, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
}

// Rods' grotto, the arena for Area 8: walls closing in at both sides, a low roof, and the one big hole in the middle of it lighting his pool.
function grottoArena(g, view, r, left, top, wide, tall, platforms) {
  caveBackdrop(g, view, r, left, top, wide, tall, [
    { x: 480, w: 130, lean: 40, s: 1.6 },
    { x: 150, w: 26, lean: 30, s: 0.6 },
    { x: 820, w: 30, lean: 24, s: 0.6 },
  ]);
  // The side walls, rough and wet, framing the fight.
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? left - 10 : left + wide + 10;
    const inner = dir < 0 ? -10 : W + 10;
    const wall = g.createLinearGradient(edge, 0, inner, 0);
    wall.addColorStop(0, '#020405');
    wall.addColorStop(1, '#0d1716');
    g.fillStyle = wall;
    g.beginPath();
    g.moveTo(edge, top);
    for (let y = top; y <= H + SHAKE_ROOM; y += 30) g.lineTo(inner - dir * (8 + r() * 30 + Math.sin(y * 0.02) * 14), y);
    g.lineTo(edge, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }
  // The bottom islands stand on rock down into the water; the rest are shelves.
  for (const pl of platforms) caveLedge(g, pl, r, pl.y === 420);
}

// ---------- The Hush, Shade's lair (Area 11, Nov 7): a cave nobody lives in but her. Cold, still and pale, lit only by old candles ----------
// Adrian asked for "cavey, invisible, ghost". My looks, all of them: carved niches with pale masks watching from the far wall, torn veils hanging
// from the roof, faint hooded shapes standing in the mist that never move, a tall pillar holding her shelf up, chained ledges at the sides,
// her smoke-curl daubed on the rock. The candles are the only warm thing, gold against cold grey, and her entrance puts them out one by one.

// Wall niches: [x, y of the niche's floor]. A pale mask watches from each; the ones with a candle are in HUSH_CANDLES too.
const NICHES = [
  [70, 252],
  [190, 238],
  [300, 254],
  [660, 254],
  [770, 238],
  [890, 252],
];
// Every candle: [x, foot, height]. Their wax is baked into the arena, their flames are drawn live so the entrance can snuff them.
export const HUSH_CANDLES = [
  [150, 420, 17],
  [163, 420, 10],
  [812, 420, 19],
  [798, 420, 11],
  [252, 345, 14],
  [708, 345, 15],
  [36, 270, 12],
  [925, 270, 13],
  [426, 200, 12],
  [534, 200, 15],
  // From here on they stand on the backdrop: Area 16 leaves these out, because its backdrop drifts and they'd float. Nov 30: on the
  // Shroud Hall's two hanging candle rings (shroud.js `crown`), where the old niches' were.
  [334, 158, 8],
  [386, 155, 7],
  [570, 140, 7],
  [630, 143, 9],
  // The first ten stand on floors: the 2.5D pass (Nov 28) moves them to the back of their floor (z DZ - 5); flames and snuffing follow.
].map(([x, foot, h], i) => (i < 10 ? [...pr(W / 2, x, foot, DZ - 5), h * sOf(DZ - 5)] : [x, foot, h]));
const NICHE_CANDLES = 10;
// Area 12 draws the Hush's floors as world sprites; only the candles standing on them come along.
let floorCandlesOnly = false;
// How far a road moved the hall's candles (Area 16, Dec 5).
let candleShift = 0;
// How lit candle i is, 0 to 1. Shade's entrance takes it over while it plays.
let candleLevel = null;
export const setCandles = (fn) => (candleLevel = fn);
// Area 15 (Nov 30, shroud.js): candles put out for good as Shade loses lives (0 to 1), and how far each flame leans as she passes (px).
let candleDim = null;
let candleLean = null;
export const setCandleLook = (dim, lean) => ((candleDim = dim), (candleLean = lean));
export const candleLit = (i) => (candleLevel ? candleLevel(i) : 1) * (candleDim ? candleDim(i) : 1);

const HUSH_TOP = ['#6d7675', '#373f41'];
const HUSH_BODY = ['#1d2426', '#090c0d'];

// A pale mask, the kind she wears: a narrow oval, two slanted slits, a crack.
function hushMask(g, x, y, s, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(s, s);
  const face = g.createLinearGradient(-9, -13, 9, 13);
  face.addColorStop(0, '#d9dcd2');
  face.addColorStop(1, '#8d928a');
  outlined(g, face, () => g.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2), 1.6);
  g.fillStyle = '#05070a';
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(d * 2, -3);
    g.quadraticCurveTo(d * 6, -6, d * 7.4, -2.4);
    g.quadraticCurveTo(d * 5, -1.4, d * 2, -3);
    g.fill();
  }
  g.strokeStyle = 'rgba(40,44,42,.6)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(3, -12);
  g.lineTo(1.4, -6);
  g.lineTo(3.4, -1);
  g.stroke();
  g.restore();
}

// A candle's wax: a pale stub with drips down it and a pool at its foot. The flame is drawn live.
export function candleWax(g, x, foot, h) {
  const w = h > 12 ? 6 : 5;
  g.fillStyle = 'rgba(232,222,196,.55)';
  g.beginPath();
  g.ellipse(x, foot - 1, w + 3, 2.2, 0, 0, Math.PI * 2);
  g.fill();
  const wax = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  wax.addColorStop(0, '#f1e6c8');
  wax.addColorStop(1, '#a89c80');
  outlined(g, wax, () => g.roundRect(x - w / 2, foot - h, w, h, 1.2), 1.4);
  g.fillStyle = '#fff6dc';
  g.fillRect(x - w / 2 + 1, foot - h + 2, 1.2, h * 0.6);
  g.fillRect(x + w / 2 - 1.6, foot - h + 1, 1.2, 3 + (h % 5));
  g.fillStyle = '#1a1410';
  g.fillRect(x - 0.5, foot - h - 3, 1, 3);
}

// A hooded shape standing in the mist, so faint it might not be there. Never moves.
function hushGhost(g, x, foot, h, a) {
  const fade = g.createLinearGradient(0, foot - h, 0, foot);
  fade.addColorStop(0, `rgba(206,218,212,${a.toFixed(3)})`);
  fade.addColorStop(0.7, `rgba(206,218,212,${(a * 0.5).toFixed(3)})`);
  fade.addColorStop(1, 'rgba(206,218,212,0)');
  g.fillStyle = fade;
  g.beginPath();
  const w = h * 0.24;
  g.moveTo(x - w * 0.34, foot - h * 0.78);
  g.quadraticCurveTo(x - w * 0.4, foot - h, x, foot - h);
  g.quadraticCurveTo(x + w * 0.4, foot - h, x + w * 0.34, foot - h * 0.78);
  g.quadraticCurveTo(x + w * 0.9, foot - h * 0.66, x + w, foot);
  g.lineTo(x - w, foot);
  g.quadraticCurveTo(x - w * 0.9, foot - h * 0.66, x - w * 0.34, foot - h * 0.78);
  g.fill();
  // Two pale points where the face would be.
  g.fillStyle = `rgba(230,240,232,${(a * 2.2).toFixed(3)})`;
  g.fillRect(x - 3.4, foot - h * 0.86, 2, 1.2);
  g.fillRect(x + 1.4, foot - h * 0.86, 2, 1.2);
}

// A torn veil hanging from the roof, barely there.
function hushVeil(g, r, x, top, long, w) {
  const a = 0.05 + r() * 0.05;
  g.fillStyle = `rgba(214,220,210,${a.toFixed(3)})`;
  g.beginPath();
  g.moveTo(x - w / 2, top);
  g.lineTo(x + w / 2, top);
  const sway = (r() - 0.5) * 30;
  g.quadraticCurveTo(x + w / 2 + sway, top + long * 0.5, x + w * 0.3 + sway * 0.6, top + long);
  // Torn along the bottom.
  for (let i = 1; i <= 5; i++) g.lineTo(x + w * 0.3 - (w * 0.6 * i) / 5 + sway * 0.6, top + long - (i % 2 ? 10 + r() * 22 : r() * 6));
  g.quadraticCurveTo(x - w / 2 + sway, top + long * 0.5, x - w / 2, top);
  g.fill();
  g.strokeStyle = `rgba(226,232,222,${(a * 1.4).toFixed(3)})`;
  g.lineWidth = 0.8;
  g.stroke();
}

// A cobweb in a corner: threads out from the corner, rungs across them.
function cobweb(g, x, y, dir, size) {
  g.strokeStyle = 'rgba(206,212,206,.2)';
  g.lineWidth = 0.7;
  const spokes = 6;
  g.beginPath();
  for (let i = 0; i <= spokes; i++) {
    const a = (i / spokes) * (Math.PI / 2);
    g.moveTo(x, y);
    g.lineTo(x + dir * Math.cos(a) * size, y + Math.sin(a) * size);
  }
  for (let ring = 1; ring <= 4; ring++) {
    const d = (size * ring) / 4.4;
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * (Math.PI / 2);
      const px = x + dir * Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      if (i === 0) g.moveTo(px, py);
      else g.quadraticCurveTo(x + dir * Math.cos(a - 0.13) * d * 0.86, y + Math.sin(a - 0.13) * d * 0.86, px, py);
    }
  }
  g.stroke();
}

// Her mark, daubed on the rock in grey: a curl of smoke.
function smokeDaub(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.strokeStyle = 'rgba(196,202,204,.42)';
  g.lineWidth = 3.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-14, 10);
  g.bezierCurveTo(-22, -6, 8, -14, 6, -2);
  g.bezierCurveTo(4, 6, -8, 2, -4, -4);
  g.moveTo(10, 12);
  g.bezierCurveTo(20, 6, 14, -6, 22, -10);
  g.stroke();
  g.lineCap = 'butt';
  g.restore();
}

// Area 15, the Hush in 2.5D (Nov 28, docs/2.5d.md): every slab a block of carved stone seen a little from above, its top, its front and
// the end facing the middle of the screen. The arena is still, so the vanishing point is the screen's middle, as on Ken's Rise.
const HVX = W / 2;
const HP = (x, y, z) => pr(HVX, x, y, z);
// Shoulder bands, lit crest to dark underside (the edge rule): a dressed stone edge keeps the shoulder and its shade, no earth band.
const COPE = [[0, 1.6, '#9aa4a0'], [1.6, 3.4, '#6f7a78'], [3.4, 5.4, '#454f51'], [5.4, 7.2, '#262e30']];
const fillPath = (g, fill, path) => {
  g.fillStyle = fill;
  g.beginPath();
  path();
  g.fill();
};
const quadOf = (g, pts, fill) =>
  fillPath(g, fill, () => {
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  });

// A soft shade of a block on what stands behind and below it, faded out at its ends and foot (never a box).
function hushShade(g, x, y, w, down) {
  onPlane(g, HVX, DZ + 6, () => {
    g.save();
    g.translate(x + w / 2, y + 4);
    g.scale(w / 2 + 22, down);
    const rg = g.createRadialGradient(0, 0, 0.2, 0, 0, 1);
    rg.addColorStop(0, 'rgba(0,0,0,.55)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  });
}

// The end of a block facing the middle, painted as its front carried round the corner: the same shoulder bands and frieze run back along
// it, darker going back. `a` to `b` is the end's edge at z = 0 (top to bottom), `dz` how deep the block is each way.
function hushEnd(g, a, b, thick, dz, body) {
  const at = (t) => [a[0] + ((b[0] - a[0]) * t) / thick, a[1] + ((b[1] - a[1]) * t) / thick];
  const strip = (t0, t1, fill, z0 = -dz, z1 = dz) => {
    const [x0, y0] = at(t0);
    const [x1, y1] = at(t1);
    quadOf(g, [HP(x0, y0, z0), HP(x0, y0, z1), HP(x1, y1, z1), HP(x1, y1, z0)], fill);
  };
  strip(0, thick, body);
  for (const [t0, t1, c] of COPE) if (t1 <= thick) strip(t0, t1 + 0.4, c);
  // The frieze's groove carried round.
  const fy = 7.2 + (thick - 7.2) * 0.45;
  strip(fy - 0.7, fy + 0.7, 'rgba(0,0,0,.35)');
  strip(fy + 0.7, fy + 1.4, 'rgba(150,160,156,.12)');
  // Darker going back, in one piece (four soft steps that overlap, each a little darker).
  for (let k = 1; k <= 4; k++) strip(0, thick, 'rgba(4,6,8,.12)', -dz + (2 * dz * k) / 5, dz);
}

// A plain carved block (a post or a pier): its seen ends, then its front. `pts` its outline at z = 0.
function hushBlock(g, pts, dz, front, side) {
  for (const f of sides(HVX, pts, dz)) quad(g, f.q, side);
  onPlane(g, HVX, -dz, () =>
    fillPath(g, front, () => {
      g.moveTo(pts[0][0], pts[0][1]);
      for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
      g.closePath();
    }),
  );
}

// A carved block's coping bands on its front, ends rounded off (a cap, a plinth, the capital).
function copeFront(g, x, y, w, dz, n = 4) {
  onPlane(g, HVX, -dz, () => {
    for (const [t0, t1, c] of COPE.slice(0, n))
      fillPath(g, c, () => {
        g.moveTo(x + t0 * 0.6, y + t0);
        g.lineTo(x + w - t0 * 0.6, y + t0);
        g.lineTo(x + w - t1 * 0.6, y + t1);
        g.lineTo(x + t1 * 0.6, y + t1);
        g.closePath();
      });
  });
}

// A dressed stone post (or a pier into the water): a shaft that widens a little to its foot, laid in courses of different heights, its
// sides seen, lime down it, dark gathered under what it holds; a cap under the slab, and a plinth on the floor or a wet foot in the water.
function hushPost(g, r, px, top, bot, hw, dz, wet) {
  if (!wet) {
    const pb = [[px - hw - 5, bot - 8], [px + hw + 5, bot - 8], [px + hw + 6, bot], [px - hw - 6, bot]];
    hushBlock(g, pb, dz + 3, '#1a2123', '#101517');
    quadOf(g, [HP(px - hw - 5, bot - 8, dz + 3), HP(px + hw + 5, bot - 8, dz + 3), HP(px + hw + 5, bot - 8, -dz - 3), HP(px - hw - 5, bot - 8, -dz - 3)], '#353e40');
    copeFront(g, px - hw - 5, bot - 8, 2 * hw + 10, dz + 3, 2);
  }
  if (!wet) bot -= 7;
  const shaft = [[px - hw, top], [px + hw, top], [px + hw + 2, bot], [px - hw - 2, bot]];
  for (const f of sides(HVX, shaft, dz)) quad(g, f.q, '#0f1416');
  onPlane(g, HVX, -dz, () => {
    const stone = g.createLinearGradient(px - hw - 2, 0, px + hw + 2, 0);
    stone.addColorStop(0, '#0c1012');
    stone.addColorStop(0.35, '#273032');
    stone.addColorStop(0.6, '#1c2426');
    stone.addColorStop(1, '#0a0d0e');
    fillPath(g, stone, () => {
      g.moveTo(shaft[0][0], shaft[0][1]);
      for (const p of shaft.slice(1)) g.lineTo(p[0], p[1]);
      g.closePath();
    });
    g.save();
    g.beginPath();
    g.moveTo(shaft[0][0], shaft[0][1]);
    for (const p of shaft.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.clip();
    // Courses, each its own height, the joint a dark seam with a lit lip under it.
    for (let y = top + 10 + r() * 8; y < bot - 6; y += 16 + r() * 14) {
      g.fillStyle = 'rgba(0,0,0,.4)';
      g.fillRect(px - hw - 3, y, 2 * hw + 6, 1);
      g.fillStyle = 'rgba(160,172,168,.09)';
      g.fillRect(px - hw - 3, y + 1, 2 * hw + 6, 0.8);
    }
    const lime = g.createLinearGradient(0, top, 0, top + (bot - top) * 0.7);
    lime.addColorStop(0, 'rgba(196,206,200,.12)');
    lime.addColorStop(1, 'rgba(196,206,200,0)');
    g.fillStyle = lime;
    g.fillRect(px - hw * 0.6 + (r() - 0.5) * hw * 0.4, top, hw * 0.8, (bot - top) * 0.7);
    const occ = g.createLinearGradient(0, top, 0, top + 14);
    occ.addColorStop(0, 'rgba(0,0,0,.6)');
    occ.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = occ;
    g.fillRect(px - hw - 3, top, 2 * hw + 6, 14);
    if (wet) {
      // Wet and dark below the tide mark, the mark itself a pale wavering line.
      const wl = LAVA_Y - 16;
      const wg = g.createLinearGradient(0, wl, 0, bot);
      wg.addColorStop(0, 'rgba(0,0,0,.2)');
      wg.addColorStop(1, 'rgba(0,0,0,.6)');
      g.fillStyle = wg;
      g.fillRect(px - hw - 4, wl, 2 * hw + 8, bot - wl);
      g.strokeStyle = 'rgba(190,204,200,.22)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = px - hw - 4; x <= px + hw + 4; x += 4) g.lineTo(x, wl + Math.sin(x * 0.5) * 1.2);
      g.stroke();
    }
    g.restore();
  });
  // The cap under the slab, then the plinth on the floor.
  const cap = [[px - hw - 4, top], [px + hw + 4, top], [px + hw + 3, top + 6], [px - hw - 3, top + 6]];
  hushBlock(g, cap, dz + 2, '#1e2628', '#121719');
  copeFront(g, px - hw - 4, top, 2 * hw + 8, dz + 2, 3);
}

// A slab of old carved stone: a worn flagged top seen from above, a rounded coping on its front edge, a frieze along its face that turns
// the corner onto the end facing the middle, cracks, and the candles' warm light on its top.
export function hushSlab(g, pl, r, thick) {
  const { x, y, w } = pl;
  const x1 = x + w;
  const pts = [[x, y], [x1, y], [x1 - 5, y + thick], [x + 5, y + thick]];
  hushShade(g, x, y + thick, w, 30);
  // The end facing the middle (or both, for a slab across it), behind the front.
  for (const f of sides(HVX, pts)) {
    const right = f.a[0] > x + w / 2 || f.b[0] > x + w / 2;
    const top = right ? [x1, y] : [x, y];
    const bot = right ? [x1 - 5, y + thick] : [x + 5, y + thick];
    if (Math.abs(f.n[0]) > 0.5) hushEnd(g, top, bot, thick, DZ, right ? '#141a1c' : '#161c1e');
  }
  // The top: flagstones in two courses front to back, joints running back to the vanishing point, the trodden middle a little paler.
  const back = (px) => HP(px, y, DZ);
  const front = (px) => HP(px, y, -DZ);
  const topQ = [back(x), back(x1), front(x1), front(x)];
  const tg = g.createLinearGradient(0, topQ[0][1], 0, topQ[2][1]);
  tg.addColorStop(0, '#30383a');
  tg.addColorStop(0.55, '#4f5859');
  tg.addColorStop(1, '#646d6c');
  quadOf(g, topQ, tg);
  g.save();
  g.beginPath();
  g.moveTo(topQ[0][0], topQ[0][1]);
  for (const p of topQ.slice(1)) g.lineTo(p[0], p[1]);
  g.closePath();
  g.clip();
  // Each flag barely different, big ones first.
  const zMid = 3 + r() * 4;
  for (const [z0, z1, off] of [[zMid, DZ, 0], [-DZ, zMid, 21]]) {
    let px = x - off - r() * 20;
    while (px < x1) {
      const fw = 34 + r() * 30;
      const tone = r() < 0.5 ? `rgba(0,0,0,${(0.03 + r() * 0.06).toFixed(3)})` : `rgba(200,210,206,${(0.02 + r() * 0.04).toFixed(3)})`;
      quadOf(g, [HP(px, y, z1), HP(px + fw, y, z1), HP(px + fw, y, z0), HP(px, y, z0)], tone);
      // The joint: a dark seam with a lit hairline on its far side.
      const [ax, ay] = HP(px + fw, y, z1);
      const [bx, by] = HP(px + fw, y, z0);
      g.strokeStyle = 'rgba(0,0,0,.38)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
      g.stroke();
      g.strokeStyle = 'rgba(170,180,176,.12)';
      g.beginPath();
      g.moveTo(ax + 1, ay);
      g.lineTo(bx + 1, by);
      g.stroke();
      px += fw;
    }
  }
  // The course joint along the floor, wandering a hair.
  g.strokeStyle = 'rgba(0,0,0,.32)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let px = x; px <= x1; px += 12) {
    const [qx, qy] = HP(px, y, zMid + Math.sin(px * 0.07) * 0.6);
    if (px === x) g.moveTo(qx, qy);
    else g.lineTo(qx, qy);
  }
  g.stroke();
  // The trodden middle, a faint paler band where everyone stands (no stripe).
  const [, wy0] = HP(x, y, 5);
  const [, wy1] = HP(x, y, -5);
  const worn = g.createLinearGradient(0, wy0, 0, wy1);
  worn.addColorStop(0, 'rgba(200,208,204,0)');
  worn.addColorStop(0.5, 'rgba(200,208,204,.07)');
  worn.addColorStop(1, 'rgba(200,208,204,0)');
  g.fillStyle = worn;
  g.fillRect(x - 20, wy0, w + 40, wy1 - wy0);
  // Hairline cracks across the top.
  g.strokeStyle = 'rgba(0,0,0,.4)';
  g.lineWidth = 0.7;
  for (let i = 0; i < Math.max(1, Math.round(w / 180)); i++) {
    const cx = x + 20 + r() * (w - 40);
    g.beginPath();
    let [qx, qy] = HP(cx, y, DZ - 2);
    g.moveTo(qx, qy);
    for (let z = DZ - 6; z > -DZ; z -= 6) {
      [qx, qy] = HP(cx + (r() - 0.5) * 9, y, z);
      g.lineTo(qx, qy);
    }
    g.stroke();
  }
  // The candles' warm light pooled on the top.
  for (const [cx, foot] of HUSH_CANDLES.slice(0, NICHE_CANDLES)) {
    if (cx < x - 4 || cx > x1 + 4 || Math.abs(foot - HP(cx, y, DZ - 5)[1]) > 1) continue;
    g.save();
    g.translate(cx, foot + 6);
    g.scale(1, 0.3);
    const warm = g.createRadialGradient(0, 0, 1, 0, 0, 70);
    warm.addColorStop(0, 'rgba(255,196,120,.22)');
    warm.addColorStop(1, 'rgba(255,196,120,0)');
    g.fillStyle = warm;
    g.fillRect(-70, -70, 140, 140);
    g.restore();
  }
  g.restore();
  // The front, on the near plane: old dressed stone, worn. The body in blocks of different lengths (each barely its own tone), its foot
  // worn ragged, the rounded coping on top (its crest the brightest line, chipped here and there), the frieze worn away in places, lime
  // washed down the face, cracks, and the candles' warm light on it.
  onPlane(g, HVX, -DZ, () => {
    const foot = [];
    for (let px = x1 - 5; px >= x + 5; px -= 9) foot.push([px, y + thick + Math.sin(px * 0.09 + w) * 0.8 + (r() - 0.5) * 1.4]);
    foot.push([x + 5, y + thick - 0.5]);
    const face = () => {
      g.moveTo(x, y);
      g.lineTo(x1, y);
      g.lineTo(x1 - 2, y + thick * 0.55);
      for (const [px, py] of foot) g.lineTo(px, py);
      g.lineTo(x + 2, y + thick * 0.55);
      g.closePath();
    };
    const body = g.createLinearGradient(0, y, 0, y + thick + 1);
    body.addColorStop(0, '#263032');
    body.addColorStop(0.5, HUSH_BODY[0]);
    body.addColorStop(1, HUSH_BODY[1]);
    fillPath(g, body, face);
    g.save();
    g.beginPath();
    face();
    g.clip();
    // Blocks: big shapes first, each barely different, the joints leaning a hair and stopping short.
    const fy = y + 7.2 + (thick - 7.2) * 0.45;
    let bx = x - r() * 40;
    while (bx < x1) {
      const bw = 52 + r() * 70;
      g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${(0.04 + r() * 0.08).toFixed(3)})` : `rgba(170,182,180,${(0.02 + r() * 0.04).toFixed(3)})`;
      g.fillRect(bx, y + 7, bw, thick);
      const jx = bx + bw;
      const lean = (r() - 0.5) * 2;
      const stop = y + thick - r() * 4;
      g.strokeStyle = 'rgba(0,0,0,.42)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(jx, y + 7.5);
      g.lineTo(jx + lean, stop);
      g.stroke();
      g.strokeStyle = 'rgba(160,172,168,.1)';
      g.beginPath();
      g.moveTo(jx + 1.1, y + 8);
      g.lineTo(jx + 1.1 + lean, stop);
      g.stroke();
      bx = jx;
    }
    // Its shade under the coping.
    const sh = g.createLinearGradient(0, y + 7, 0, y + 13);
    sh.addColorStop(0, 'rgba(0,0,0,.45)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(x, y + 7, w, 6);
    // The frieze: a groove, then carved diamonds, worn shallow or gone in patches.
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(x + 4, fy - 0.7, w - 8, 1.4);
    let wear = 1;
    for (let px = x + 12; px < x1 - 10; px += 16) {
      const py = fy + 3.5;
      if (py + 3 > y + thick - 1) break;
      wear = Math.max(0, Math.min(1, wear + (r() - 0.5) * 0.7));
      if (wear < 0.25) continue;
      g.fillStyle = `rgba(0,0,0,${(0.16 * wear).toFixed(3)})`;
      g.beginPath();
      g.moveTo(px - 3.5, py);
      g.lineTo(px, py - 3);
      g.lineTo(px + 3.5, py);
      g.lineTo(px, py + 3);
      g.closePath();
      g.fill();
    }
    // Lime washed down the face from the coping, thin and pale, dying out.
    for (let i = 0; i < Math.max(1, Math.round(w / 150)); i++) {
      const sx = x + 10 + r() * (w - 20);
      const sw = 5 + r() * 10;
      const len = thick * (0.4 + r() * 0.6);
      const lime = g.createLinearGradient(0, y + 6, 0, y + 6 + len);
      lime.addColorStop(0, 'rgba(196,206,200,.08)');
      lime.addColorStop(1, 'rgba(196,206,200,0)');
      g.fillStyle = lime;
      g.beginPath();
      g.moveTo(sx - sw / 2, y + 6);
      g.quadraticCurveTo(sx - sw * 0.3, y + 6 + len * 0.6, sx + (r() - 0.5) * 2, y + 6 + len);
      g.quadraticCurveTo(sx + sw * 0.3, y + 6 + len * 0.6, sx + sw / 2, y + 6);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.5)';
    g.lineWidth = 1;
    for (let i = 0; i < Math.max(1, Math.round(w / 160)); i++) {
      const cx = x + 20 + r() * (w - 40);
      g.beginPath();
      g.moveTo(cx, y + 7);
      g.lineTo(cx + (r() - 0.5) * 8, y + thick * 0.5);
      g.lineTo(cx + (r() - 0.5) * 12, y + thick - 2);
      g.stroke();
    }
    // The candles above warm the face under them.
    for (const [cx, cf] of HUSH_CANDLES.slice(0, NICHE_CANDLES)) {
      if (cx < x - 4 || cx > x1 + 4 || Math.abs(cf - HP(cx, y, DZ - 5)[1]) > 1) continue;
      const warm = g.createRadialGradient(cx, y, 2, cx, y, 44);
      warm.addColorStop(0, 'rgba(255,190,110,.07)');
      warm.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = warm;
      g.fillRect(cx - 44, y, 88, thick + 2);
    }
    // Dark gathered along the worn foot.
    const low = g.createLinearGradient(0, y + thick - 6, 0, y + thick + 1);
    low.addColorStop(0, 'rgba(0,0,0,0)');
    low.addColorStop(1, 'rgba(0,0,0,.4)');
    g.fillStyle = low;
    g.fillRect(x, y + thick - 6, w, 8);
    g.restore();
    // The coping swells and thins a little along the edge, its ends rounded off.
    for (const [t0, t1, c] of COPE) {
      fillPath(g, c, () => {
        g.moveTo(x + t0 * 0.5, y + t0);
        for (let px = x; px <= x1; px += 6) g.lineTo(Math.min(x1, Math.max(x + t1 * 0.5, px)), y + t1 + Math.sin(px * 0.045 + w) * 0.35);
        g.lineTo(x1 - t1 * 0.5, y + t1);
        g.lineTo(x1 - t0 * 0.5, y + t0);
        g.closePath();
      });
    }
    // The crest, broken where the edge is chipped: a bite out of the coping, dark inside, lit along its lower lip.
    const chips = [];
    for (let px = x + 18 + r() * 60; px < x1 - 14; px += 90 + r() * 130) chips.push([px, 6 + r() * 9, 1 + r() * 1.3]);
    g.fillStyle = 'rgba(232,238,230,.55)';
    let from = x + 1.5;
    for (const [cx, cw] of [...chips, [x1 - 1.5, 0]]) {
      g.fillRect(from, y - 0.4, cx - from, 1.1);
      from = cx + cw;
    }
    for (const [cx, cw, cd] of chips) {
      fillPath(g, '#3c4547', () => {
        g.moveTo(cx - 0.5, y - 0.6);
        g.quadraticCurveTo(cx + cw * 0.3, y + cd * 1.1, cx + cw * 0.55, y + cd);
        g.quadraticCurveTo(cx + cw * 0.85, y + cd * 0.7, cx + cw + 0.5, y - 0.6);
        g.closePath();
      });
    }
  });
}

// The pillar under her shelf, standing in the water: tall, carved in rings that curve round it (seen a little from above), cracked.
function hushPillar(g, pl, r) {
  const cx = pl.x + pl.w / 2;
  // Its capital shows under the shelf's front (20 deep).
  const top = pl.y + 21;
  const bottom = LAVA_Y + 24;
  const stone = g.createLinearGradient(cx - 34, 0, cx + 34, 0);
  stone.addColorStop(0, '#07090a');
  stone.addColorStop(0.42, '#262e30');
  stone.addColorStop(1, '#07090a');
  fillPath(g, stone, () => {
    g.moveTo(cx - 22, top);
    g.lineTo(cx + 22, top);
    g.lineTo(cx + 32, bottom);
    g.lineTo(cx - 32, bottom);
    g.closePath();
  });
  // The capital, a block of its own under the shelf.
  hushBlock(g, [[cx - 40, top - 2], [cx + 40, top - 2], [cx + 36, top + 12], [cx - 36, top + 12]], 12, '#20282a', '#121719');
  copeFront(g, cx - 40, top - 2, 80, 12);
  hushBlock(g, [[cx - 27, top + 12], [cx + 27, top + 12], [cx + 25, top + 17], [cx - 25, top + 17]], 4, '#182022', '#0e1213');
  copeFront(g, cx - 27, top + 12, 54, 4, 2);
  onPlane(g, HVX, -4, () => {
    const occ = g.createLinearGradient(0, top + 17, 0, top + 34);
    occ.addColorStop(0, 'rgba(0,0,0,.55)');
    occ.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = occ;
    g.fillRect(cx - 26, top + 17, 52, 17);
  });
  for (let y = top + 40; y < bottom; y += 52) {
    const half = 22 + ((y - top) / (bottom - top)) * 10;
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(0,0,0,.55)';
    g.beginPath();
    g.ellipse(cx, y, half, 3.2, 0, 0, Math.PI);
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(190,200,196,.09)';
    g.beginPath();
    g.ellipse(cx, y + 2, half, 3.2, 0, 0.15, Math.PI - 0.15);
    g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx + 6, top + 20);
  g.lineTo(cx - 3, top + 70);
  g.lineTo(cx + 8, top + 120);
  g.lineTo(cx + 1, top + 160);
  g.stroke();
  smokeDaub(g, cx - 2, top + 110, 0.8);
}

// A short ledge hung from the roof on four chains, two at its back edge and two at its front, each ending in a ring let into the stone.
function hushChains(g, pl, roof, z, skip = null) {
  for (const cx of [pl.x + 12, pl.x + pl.w - 12]) {
    if (cx === skip) continue;
    const [tx, ty] = HP(cx, roof, z);
    const [bx, by] = HP(cx, pl.y - 1, z);
    const s = sOf(z);
    g.lineWidth = 2 * s;
    for (const [c, dx] of [['#1a1e20', 0], ['rgba(150,160,158,.35)', -0.6]]) {
      g.strokeStyle = c;
      g.beginPath();
      for (let y = ty; y < by - 2; y += 7 * s) {
        const f = (y - ty) / (by - ty || 1);
        const lx = tx + (bx - tx) * f + dx;
        g.moveTo(lx, y);
        g.lineTo(lx + (Math.floor((y - ty) / (7 * s)) % 2 ? 1.6 : -1.6) * s, Math.min(by, y + 6 * s));
      }
      g.stroke();
    }
    g.strokeStyle = '#2a3032';
    g.lineWidth = 1.4 * s;
    g.beginPath();
    g.ellipse(bx, by, 3 * s, 1.4 * s, 0, 0, Math.PI * 2);
    g.stroke();
  }
}

// The Hush's floors and everything standing on or under them, back to front (higher floors further back). Area 16 draws these as part
// of the world, because you walk out of them.
// `wallL`: the left ledge's left end is set into a wall (Area 15's Shroud Hall), so no chains there; `wallR` the right ledge's right
// end (Area 16's road leaves the hall through its right wall).
export function hushStructure(g, r, roof, platforms, niches = true, wallL = false, wallR = false) {
  const [floor, mid, left2, right2, high] = platforms;
  hushPillar(g, high, r);
  hushSlab(g, high, r, 20);
  for (const pl of [left2, right2]) {
    const skip = wallL && pl === left2 ? pl.x + 12 : wallR && pl === right2 ? pl.x + pl.w - 12 : null;
    hushChains(g, pl, roof, DZ - 3, skip);
    hushSlab(g, pl, r, 20);
    hushChains(g, pl, roof, -(DZ - 3), skip);
  }
  // The floor below stands on two piers into the water, and the middle floor on three short posts on it.
  for (const px of [floor.x + 90, floor.x + floor.w - 90]) hushPost(g, r, px, floor.y + 28, LAVA_Y + 24, 20, 12, true);
  hushSlab(g, floor, r, 30);
  for (const px of [mid.x + 40, mid.x + mid.w / 2, mid.x + mid.w - 40]) {
    if (Math.abs(px - 480) < 30) continue;
    // Its foot's shade on the floor's top.
    const [fx, fy] = HP(px, floor.y, 0);
    g.save();
    g.translate(fx, fy);
    g.scale(1, 0.28);
    const sh = g.createRadialGradient(0, 0, 2, 0, 0, 22);
    sh.addColorStop(0, 'rgba(0,0,0,.5)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.fillRect(-22, -22, 44, 44);
    g.restore();
    hushPost(g, r, px, mid.y + 22, floor.y, 7, 7, false);
  }
  hushSlab(g, mid, r, 24);
  // The candles stand at the back of their floors (their spots are moved there in HUSH_CANDLES).
  for (const [cx, foot, h] of niches ? HUSH_CANDLES : HUSH_CANDLES.slice(0, NICHE_CANDLES)) candleWax(g, cx, foot, h);
}

function hushArena(g, view, r, left, top, wide, tall, platforms, bare = false) {
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#020304');
  air.addColorStop(0.45, '#090d10');
  air.addColorStop(0.8, '#121a1c');
  air.addColorStop(1, '#050808');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  // A cold pale glow far behind her shelf, from nowhere in particular.
  const glow = g.createRadialGradient(480, 220, 10, 480, 220, 380);
  glow.addColorStop(0, 'rgba(176,196,192,.14)');
  glow.addColorStop(1, 'rgba(176,196,192,0)');
  g.fillStyle = glow;
  g.fillRect(100, -160, 760, 760);
  caveHumps(g, r, left, wide, 300, 120, 160, '#0c1215');
  // The far wall's niches, each with a mask watching.
  for (const [nx, ny] of NICHES) {
    outlined(g, '#040607', () => {
      g.moveTo(nx - 17, ny);
      g.lineTo(nx - 17, ny - 34);
      g.quadraticCurveTo(nx, ny - 58, nx + 17, ny - 34);
      g.lineTo(nx + 17, ny);
      g.closePath();
    }, 2);
    g.strokeStyle = 'rgba(170,180,176,.14)';
    g.lineWidth = 1;
    g.stroke();
    hushMask(g, nx + (r() - 0.5) * 3, ny - 26, 0.95, (r() - 0.5) * 0.3);
  }
  smokeDaub(g, 245, 160, 1.1);
  smokeDaub(g, 718, 150, 0.95);
  caveHumps(g, r, left, wide, 382, 96, 120, '#080c0e');
  // Shapes standing in the mist.
  for (const [gx, gh, ga] of [[60, 96, 0.07], [246, 74, 0.05], [376, 110, 0.06], [598, 86, 0.05], [742, 104, 0.07], [930, 80, 0.05], [-60, 90, 0.05], [1040, 98, 0.06]]) hushGhost(g, gx, 486, gh, ga);
  // Veils from the roof.
  for (let x = left + 40 + r() * 60; x < left + wide; x += 90 + r() * 120) hushVeil(g, r, x, view.t + 34, 110 + r() * 170, 14 + r() * 20);
  // Side walls closing in, like the grotto's.
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? left - 10 : left + wide + 10;
    const inner = dir < 0 ? -20 : W + 20;
    const wall = g.createLinearGradient(edge, 0, inner, 0);
    wall.addColorStop(0, '#010202');
    wall.addColorStop(1, '#0b1012');
    g.fillStyle = wall;
    g.beginPath();
    g.moveTo(edge, top);
    for (let y = top; y <= H + SHAKE_ROOM; y += 30) g.lineTo(inner - dir * (8 + r() * 30 + Math.sin(y * 0.02) * 14), y);
    g.lineTo(edge, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }
  const roof = view.t + 40;
  caveRoof(g, r, left, wide, top, roof);
  cobweb(g, 10, roof + 8, 1, 70);
  cobweb(g, W - 10, roof + 8, -1, 62);
  if (!bare) hushStructure(g, r, roof, platforms);
}

// The live part of the Hush, behind the fighters: the candle flames, mist on the water, pale wisps rising, a bat crossing far off.
const hushGlow = () =>
  sprite('hushglow', [-44, -44, 88, 88], (g) => {
    const glow = g.createRadialGradient(0, 0, 2, 0, 0, 42);
    glow.addColorStop(0, 'rgba(255,214,130,.55)');
    glow.addColorStop(0.4, 'rgba(255,196,110,.16)');
    glow.addColorStop(1, 'rgba(255,196,110,0)');
    g.fillStyle = glow;
    g.fillRect(-44, -44, 88, 88);
  });
const hushFlame = () =>
  sprite('hushflame', [-4, -12, 8, 13], (g) => {
    g.fillStyle = '#ffb94a';
    g.beginPath();
    g.moveTo(0, -12);
    g.quadraticCurveTo(4, -4, 2.6, -0.4);
    g.quadraticCurveTo(0, 1.4, -2.6, -0.4);
    g.quadraticCurveTo(-4, -4, 0, -12);
    g.fill();
    g.fillStyle = '#fff4d0';
    g.beginPath();
    g.ellipse(0, -3, 1.3, 2.8, 0, 0, Math.PI * 2);
    g.fill();
  });
const hushMist = () =>
  sprite('hushmist', [-160, -26, 320, 52], (g) => {
    const m = g.createRadialGradient(0, 0, 4, 0, 0, 160);
    m.addColorStop(0, 'rgba(200,212,208,.22)');
    m.addColorStop(1, 'rgba(200,212,208,0)');
    g.save();
    g.scale(1, 26 / 160);
    g.fillStyle = m;
    g.fillRect(-160, -160, 320, 320);
    g.restore();
  });
const hushWisp = () =>
  sprite('hushwisp', [-10, -12, 20, 44], (g) => {
    const w = g.createRadialGradient(0, 0, 1, 0, 0, 10);
    w.addColorStop(0, 'rgba(232,240,234,.9)');
    w.addColorStop(1, 'rgba(232,240,234,0)');
    g.fillStyle = w;
    g.fillRect(-10, -10, 20, 20);
    const tail = g.createLinearGradient(0, 0, 0, 32);
    tail.addColorStop(0, 'rgba(220,230,224,.35)');
    tail.addColorStop(1, 'rgba(220,230,224,0)');
    g.fillStyle = tail;
    g.beginPath();
    g.moveTo(-4, 0);
    g.quadraticCurveTo(-6, 16, 0, 32);
    g.quadraticCurveTo(5, 16, 4, 0);
    g.fill();
  });

// One bat: wings out and flapping, or folded and hanging upside down. Shared by the arena and Shade's entrance.
export function drawBat(g, x, y, s, flap, hang = false) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#050607';
  g.strokeStyle = 'rgba(150,160,160,.35)';
  g.lineWidth = 0.6;
  g.beginPath();
  if (hang) {
    // Folded, hanging from the rock by its feet.
    g.moveTo(0, -6);
    g.quadraticCurveTo(4.6, -2, 3.2, 5);
    g.lineTo(0, 7.4);
    g.lineTo(-3.2, 5);
    g.quadraticCurveTo(-4.6, -2, 0, -6);
    g.fill();
    g.fillRect(-1.2, -9, 0.8, 3);
    g.fillRect(0.4, -9, 0.8, 3);
  } else {
    const up = flap * 7;
    g.moveTo(0, -2.4);
    for (const d of [1, -1]) {
      g.moveTo(0, -1);
      g.quadraticCurveTo(d * 5, -3 - up, d * 11, -1 - up);
      g.lineTo(d * 9, 1.6 - up * 0.4);
      g.lineTo(d * 7, 0.6 - up * 0.2);
      g.lineTo(d * 5, 2.4);
      g.lineTo(d * 2, 1.2);
      g.closePath();
    }
    g.fill();
    g.beginPath();
    g.ellipse(0, 0, 2.2, 3.2, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-1.8, -2.2);
    g.lineTo(-1.2, -4.6);
    g.lineTo(-0.3, -2.8);
    g.lineTo(0.3, -2.8);
    g.lineTo(1.2, -4.6);
    g.lineTo(1.8, -2.2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

// The candle flames alone. Shade's entrance draws them again over its dark, so the ones still burning stay bright.
export function drawCandleFlames(g, t) {
  const glow = hushGlow();
  const flame = hushFlame();
  g.save();
  g.translate(candleShift, 0);
  for (let i = 0; i < (floorCandlesOnly ? NICHE_CANDLES : HUSH_CANDLES.length); i++) {
    const lit = candleLit(i);
    if (lit <= 0.01) continue;
    const [x, foot, h] = HUSH_CANDLES[i];
    const lean = candleLean ? candleLean(i) : 0;
    const flick = 1 + Math.sin(t * 0.019 + i * 1.7) * 0.08 + Math.sin(t * 0.053 + i * 2.3) * 0.06 - Math.min(0.3, Math.abs(lean) * 0.05);
    const y = foot - h - 2;
    g.globalAlpha = 0.7 * lit * flick;
    stamp(g, glow, x + lean * 0.4, y - 3);
    g.globalAlpha = lit;
    const fh = 13 * flick * (0.5 + lit * 0.5);
    // A lean shears the flame from its wick, so its foot stays put.
    if (lean) {
      g.save();
      g.transform(1, 0, -lean / 13, 1, (lean / 13) * (y + 1), 0);
    }
    g.drawImage(flame, x - 4 + Math.sin(t * 0.011 + i) * 0.6, y - fh + 1, 8, fh);
    if (lean) g.restore();
  }
  g.restore();
  g.globalAlpha = 1;
}

function drawHush(g, view, t, low) {
  const mist = hushMist();
  // The mist lay on the water; with none (Dec 5) it would read as water, so it's gone too.
  for (let i = 0; i < (theme.dry ? 0 : low ? 3 : 6); i++) {
    const spanX = view.w + 400;
    const x = view.l - 200 + ((i * 260 + t * 0.008 * (i % 2 ? 1 : -0.7)) % spanX + spanX) % spanX;
    g.globalAlpha = 0.85;
    stamp(g, mist, x, i < 3 ? 478 + i * 6 : 402 + (i - 3) * 8);
  }
  if (!low) {
    const wisp = hushWisp();
    for (let i = 0; i < 3; i++) {
      const every = 9000 + i * 2300;
      const u = ((t + i * 3100) % every) / every;
      const x = [190, 560, 840][i] + Math.sin(u * 9 + i) * 18;
      g.globalAlpha = Math.sin(u * Math.PI) * 0.4;
      stamp(g, wisp, x, 470 - 330 * u);
    }
  }
  g.globalAlpha = 1;
  // Now and then a bat crosses high up, far off.
  const every = 11000;
  const u = (t % every) / 3600;
  if (u < 1) {
    const lap = Math.floor(t / every);
    const dir = lap % 2 ? -1 : 1;
    const x = dir > 0 ? view.l - 30 + (view.w + 60) * u : view.l + view.w + 30 - (view.w + 60) * u;
    drawBat(g, x, 96 + (lap % 3) * 22 + Math.sin(u * 20) * 6, 0.9, Math.abs(Math.sin(t * 0.03)));
  }
  drawCandleFlames(g, t);
}

// ---------- William's workshop (Area 9, Nov 7): down in the caves, gears, dogs and machines, lit by his own lamps ----------
// Iron and brass under warm lamplight, so it sits with the game's black and gold. Everything that moves is a world sprite, stamped from a cache.

const IRON = ['#7d8186', '#4a4d50', '#25272a'];
const BRASS = ['#f0cf78', '#c9a24a', '#8a6420'];
const WOOD = ['#8a5a32', '#5e3a1e', '#33200f'];
const LAMP = '255,206,128';

// A gear: teeth all round, a rim, spokes and a hub. Drawn once per size and turned as a whole.
function paintGear(g, rad, metal = BRASS, dark = false) {
  const teeth = Math.max(8, Math.round(rad / 6));
  const inner = rad - Math.min(10, rad * 0.16);
  const body = g.createRadialGradient(-rad * 0.3, -rad * 0.3, rad * 0.1, 0, 0, rad);
  body.addColorStop(0, dark ? '#3a3226' : metal[0]);
  body.addColorStop(0.6, dark ? '#221c14' : metal[1]);
  body.addColorStop(1, dark ? '#120e0a' : metal[2]);
  outlined(g, body, () => {
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.5) / teeth) * Math.PI * 2;
      const w = Math.PI / teeth / 2.4;
      g.lineTo(Math.cos(a0 - w) * inner, Math.sin(a0 - w) * inner);
      g.lineTo(Math.cos(a0 - w * 0.6) * rad, Math.sin(a0 - w * 0.6) * rad);
      g.lineTo(Math.cos(a0 + w * 0.6) * rad, Math.sin(a0 + w * 0.6) * rad);
      g.lineTo(Math.cos(a0 + w) * inner, Math.sin(a0 + w) * inner);
      g.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
    }
    g.closePath();
  }, rad > 60 ? 3 : 2.2);
  // Cut-outs between the spokes, so it reads as a wheel and the cave shows through.
  const spokes = rad > 40 ? 5 : 4;
  g.fillStyle = dark ? 'rgba(4,4,4,.9)' : 'rgba(10,8,6,.92)';
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    g.beginPath();
    g.arc(0, 0, inner * 0.78, a + 0.22, a + (Math.PI * 2) / spokes - 0.22);
    g.arc(0, 0, inner * 0.36, a + (Math.PI * 2) / spokes - 0.4, a + 0.4, true);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = dark ? 'rgba(255,214,140,.08)' : 'rgba(255,240,200,.35)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(0, 0, inner - 3, Math.PI * 1.05, Math.PI * 1.6);
  g.stroke();
  outlined(g, dark ? '#2a2218' : metal[1], () => g.arc(0, 0, Math.max(5, rad * 0.16), 0, Math.PI * 2), 2);
  g.fillStyle = INK;
  g.beginPath();
  g.arc(0, 0, Math.max(2, rad * 0.06), 0, Math.PI * 2);
  g.fill();
}
const gearSprite = (rad) => sprite(`gear${rad}`, [-rad - 4, -rad - 4, rad * 2 + 8, rad * 2 + 8], (g) => paintGear(g, rad));

// A lamp's warm pool of light: a cone down from the bulb and a glow on the floor. Baked into the backdrop.
function lampLight(g, x, y, floor, strength = 1) {
  const cone = g.createLinearGradient(0, y, 0, floor);
  cone.addColorStop(0, `rgba(${LAMP},${(0.2 * strength).toFixed(3)})`);
  cone.addColorStop(1, `rgba(${LAMP},0)`);
  g.fillStyle = cone;
  g.beginPath();
  g.moveTo(x - 8, y);
  g.lineTo(x + 8, y);
  g.lineTo(x + 90, floor);
  g.lineTo(x - 90, floor);
  g.closePath();
  g.fill();
  const glow = g.createRadialGradient(x, y, 1, x, y, 46);
  glow.addColorStop(0, `rgba(${LAMP},${(0.55 * strength).toFixed(3)})`);
  glow.addColorStop(1, `rgba(${LAMP},0)`);
  g.fillStyle = glow;
  g.fillRect(x - 46, y - 46, 92, 92);
}

// The workshop as a backdrop: a cave hall propped up with iron, with pipes, chains, far machinery and hanging lamps.
function workshopBackdrop(g, view, r, left, top, wide, tall) {
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#040404');
  air.addColorStop(0.45, '#100c08');
  air.addColorStop(0.78, '#1c150d');
  air.addColorStop(1, '#07090a');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  caveHumps(g, r, left, wide, 300, 120, 170, '#14100b');
  // Far machinery: big still gears in the dark, half sunk in the rock.
  for (let x = left + 120 + r() * 120; x < left + wide; x += 300 + r() * 260) {
    g.save();
    g.translate(x, 210 + r() * 120);
    g.rotate(r() * 6);
    paintGear(g, 40 + r() * 60, BRASS, true);
    g.restore();
  }
  // Girders holding the roof up: dark iron with rivets, a cross brace between each pair.
  for (let x = left + 60 + r() * 80; x < left + wide; x += 220 + r() * 120) {
    g.fillStyle = '#16130f';
    g.fillRect(x - 9, top, 18, 500 - top);
    g.fillStyle = 'rgba(201,162,74,.14)';
    g.fillRect(x - 9, top, 2, 500 - top);
    g.fillStyle = 'rgba(255,220,150,.12)';
    for (let y = top + 20; y < 480; y += 26) g.fillRect(x - 5, y, 2, 2);
    g.strokeStyle = '#120f0b';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, 150);
    g.lineTo(x + 110, 300);
    g.moveTo(x, 300);
    g.lineTo(x + 110, 150);
    g.stroke();
  }
  caveHumps(g, r, left, wide, 400, 90, 120, '#0d0b08');
  // Pipe runs along the walls, with flanges and the odd valve wheel.
  for (const [y, w, c] of [[230, 9, '#3a2e1e'], [262, 6, '#2e2618'], [380, 11, '#2a2218']]) {
    g.fillStyle = c;
    g.fillRect(left, y - w / 2, wide, w);
    g.fillStyle = 'rgba(255,214,140,.12)';
    g.fillRect(left, y - w / 2, wide, 1.5);
    for (let x = left + r() * 90; x < left + wide; x += 70 + r() * 90) {
      g.fillStyle = '#1a140c';
      g.fillRect(x - 2, y - w / 2 - 2, 4, w + 4);
      if (r() < 0.12) {
        g.strokeStyle = 'rgba(201,162,74,.45)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + 20, y - w / 2 - 9, 7, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  // Chains hanging from the dark.
  g.strokeStyle = 'rgba(150,140,120,.22)';
  g.lineWidth = 1.6;
  for (let x = left + r() * 80; x < left + wide; x += 90 + r() * 160) {
    const long = 60 + r() * 150;
    g.beginPath();
    for (let y = view.t + 20; y < view.t + 20 + long; y += 6) {
      g.moveTo(x, y);
      g.lineTo(x + (Math.floor(y / 6) % 2 ? 1.5 : -1.5), y + 5);
    }
    g.stroke();
  }
  caveRoof(g, r, left, wide, top, view.t + 40);
  // Hanging lamps: the only light down here, warm and gold.
  for (let x = left + 100 + r() * 100; x < left + wide; x += 240 + r() * 200) {
    const y = view.t + 70 + r() * 50;
    g.strokeStyle = '#0c0a08';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, view.t + 30);
    g.lineTo(x, y - 8);
    g.stroke();
    lampLight(g, x, y, 470, 0.5 + r() * 0.4);
    g.fillStyle = '#1c1610';
    g.beginPath();
    g.moveTo(x - 10, y - 2);
    g.lineTo(x + 10, y - 2);
    g.lineTo(x + 5, y - 10);
    g.lineTo(x - 5, y - 10);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffe2a0';
    g.beginPath();
    g.arc(x, y + 1, 3.2, 0, Math.PI * 2);
    g.fill();
  }
  // Warm haze low down, over the water.
  const haze = g.createLinearGradient(0, 380, 0, 500);
  haze.addColorStop(0, 'rgba(255,190,110,0)');
  haze.addColorStop(1, 'rgba(255,190,110,.07)');
  g.fillStyle = haze;
  g.fillRect(left, 380, wide, 120);
}

// Rods' grotto without its shelves, for the first screen of Area 9 (the road draws the shelves itself).
function grottoBack(g, view, r, left, top, wide, tall) {
  caveBackdrop(g, view, r, left, top, wide, tall, [
    { x: 480, w: 130, lean: 40, s: 1.6 },
    { x: 150, w: 26, lean: 30, s: 0.6 },
    { x: 820, w: 30, lean: 24, s: 0.6 },
  ]);
  for (const dir of [-1, 1]) {
    const edge = dir < 0 ? left - 10 : left + wide + 10;
    const inner = dir < 0 ? -10 : W + 10;
    const wall = g.createLinearGradient(edge, 0, inner, 0);
    wall.addColorStop(0, '#020405');
    wall.addColorStop(1, '#0d1716');
    g.fillStyle = wall;
    g.beginPath();
    g.moveTo(edge, top);
    for (let y = top; y <= H + SHAKE_ROOM; y += 30) g.lineTo(inner - dir * (8 + r() * 30 + Math.sin(y * 0.02) * 14), y);
    g.lineTo(edge, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }
}

// An iron catwalk: a riveted deck with a brass edge, a truss under it, and legs down into the water for the bottom row.
// hatch: the deck is two trapdoors with yellow and black warning stripes.
function catwalk(g, pl, r, hatch = false) {
  const { x, y, w } = pl;
  const deep = y >= 420;
  const under = deep ? LAVA_Y + 20 : y + 34;
  // Legs.
  g.fillStyle = '#16171a';
  for (let px = x + 14; px < x + w - 8; px += deep ? 110 : 160) {
    g.fillRect(px - 4, y + 8, 8, under - y - 8);
    g.fillStyle = 'rgba(255,214,140,.1)';
    g.fillRect(px - 4, y + 8, 1.5, under - y - 8);
    g.fillStyle = '#16171a';
  }
  // The truss: two rails and cross braces.
  g.strokeStyle = '#202226';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x + 4, y + 26);
  g.lineTo(x + w - 4, y + 26);
  for (let px = x + 6; px < x + w - 20; px += 24) {
    g.moveTo(px, y + 10);
    g.lineTo(px + 24, y + 26);
    g.moveTo(px + 24, y + 10);
    g.lineTo(px, y + 26);
  }
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 1;
  g.stroke();
  // The deck.
  const deck = g.createLinearGradient(0, y, 0, y + 11);
  deck.addColorStop(0, IRON[0]);
  deck.addColorStop(0.4, IRON[1]);
  deck.addColorStop(1, IRON[2]);
  // The deck's front (it's the front of a 2.5D block now): no ink outline (docs/2.5d.md), a thin dark seam along its foot.
  g.fillStyle = deck;
  g.beginPath();
  g.roundRect(x - 1, y, w + 2, 11, 2);
  g.fill();
  g.fillStyle = 'rgba(8,8,10,.7)';
  g.beginPath();
  g.roundRect(x, y + 9.6, w, 1.4, 0.7);
  g.fill();
  if (hatch) {
    // Warning stripes and the seam down the middle of the two doors.
    g.save();
    g.beginPath();
    g.rect(x + 3, y + 2, w - 6, 7);
    g.clip();
    g.fillStyle = 'rgba(201,162,74,.75)';
    for (let px = x - 10; px < x + w; px += 16) {
      g.beginPath();
      g.moveTo(px, y + 9);
      g.lineTo(px + 8, y + 2);
      g.lineTo(px + 14, y + 2);
      g.lineTo(px + 6, y + 9);
      g.closePath();
      g.fill();
    }
    g.restore();
    g.fillStyle = INK;
    g.fillRect(x + w / 2 - 1, y, 2, 11);
    for (const hx of [x + 10, x + w - 14]) {
      outlined(g, BRASS[1], () => g.roundRect(hx, y + 3, 4, 5, 1), 1);
    }
  } else {
    g.fillStyle = 'rgba(255,240,210,.32)';
    g.fillRect(x + 2, y + 1.5, w - 4, 1.5);
    // Rivets, and a brass strip along the lip.
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (let px = x + 8; px < x + w - 4; px += 18) g.fillRect(px, y + 6, 2, 2);
    g.fillStyle = 'rgba(240,207,120,.55)';
    g.fillRect(x + 2, y + 9, w - 4, 1.2);
  }
  // Grime and a few warm glints from the lamps.
  g.fillStyle = 'rgba(255,206,128,.18)';
  for (let i = 0; i < w / 50; i++) g.fillRect(x + r() * w, y + 2 + r() * 2, 3 + r() * 6, 1);
}
const catwalkSprite = (pl, hatch = false) =>
  sprite(`walk${pl.x},${pl.y},${pl.w}${hatch ? 'h' : ''}`, [pl.x - 6, pl.y - 4, pl.w + 12, (pl.y >= 420 ? LAVA_Y + 26 : pl.y + 40) - pl.y + 4], (g) => catwalk(g, pl, seeded((pl.x + 1000) * 17 + pl.y), hatch));

// 2.5D (Nov 28, Adrian: "make Area 13 2.5D, William's stuff first"): the catwalk's deck seen from above, tread plate with rivet rows,
// a brass lip on its near edge and the lamps' warm glints. Baked flat (depth.js drawTop): row 0 the back, the last row the front.
const deckTopSprite = (pl, hatch) =>
  sprite(`walktop${pl.x},${pl.y},${pl.w}${hatch === 'open' ? 'o' : hatch ? 'h' : ''}`, [pl.x - 1, 0, pl.w + 2, 2 * DZ], (g) => {
    const r = seeded((pl.x + 2000) * 13 + pl.y);
    const x0 = pl.x - 1;
    const x1 = pl.x + pl.w + 1;
    const T = 2 * DZ;
    const shape = () => g.roundRect(x0, 0, x1 - x0, T, 4);
    const fill = g.createLinearGradient(0, 0, 0, T);
    fill.addColorStop(0, '#2c2e31');
    fill.addColorStop(0.35, IRON[1]);
    fill.addColorStop(0.85, '#62666b');
    fill.addColorStop(1, IRON[0]);
    g.save();
    g.beginPath();
    shape();
    g.fillStyle = fill;
    g.fill();
    g.clip();
    // Tread plate: little raised bars turned alternately, lit on the lamp side.
    for (let y = 3, row = 0; y < T - 4; y += 4.5, row++) {
      for (let x = x0 + 3 + (row % 2) * 4; x < x1 - 3; x += 8) {
        const d = (Math.floor((x - x0) / 8) + row) % 2 ? 1 : -1;
        g.strokeStyle = 'rgba(0,0,0,.35)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x - 1.6, y + 0.6 + d * 0.9);
        g.lineTo(x + 1.6, y + 0.6 - d * 0.9);
        g.stroke();
        g.strokeStyle = 'rgba(255,236,200,.16)';
        g.beginPath();
        g.moveTo(x - 1.6, y + d * 0.9);
        g.lineTo(x + 1.6, y - d * 0.9);
        g.stroke();
      }
    }
    // Plate joins: rivets only, no ruled seam across the top.
    for (let x = x0 + 70 + r() * 40; x < x1 - 40; x += 90 + r() * 50) {
      for (const y of [4, T / 2, T - 7]) {
        g.fillStyle = 'rgba(0,0,0,.5)';
        g.beginPath();
        g.arc(x + 2.6, y + 0.5, 1.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,240,210,.35)';
        g.beginPath();
        g.arc(x + 2.3, y, 0.8, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (hatch) {
      // The two trapdoors: warning stripes over the middle of the deck, the seam between the doors, a hinge pin at each outer end.
      g.save();
      g.beginPath();
      g.roundRect(pl.x + 4, 7, pl.w - 8, T - 15, 3);
      g.clip();
      g.fillStyle = 'rgba(30,26,20,.85)';
      g.fillRect(pl.x, 7, pl.w, T - 15);
      g.fillStyle = 'rgba(201,162,74,.8)';
      for (let x = pl.x - 20; x < pl.x + pl.w + 10; x += 16) {
        g.beginPath();
        g.moveTo(x, T - 8);
        g.lineTo(x + 10, 7);
        g.lineTo(x + 17, 7);
        g.lineTo(x + 7, T - 8);
        g.closePath();
        g.fill();
      }
      g.restore();
      g.fillStyle = INK;
      g.beginPath();
      g.roundRect(pl.x + pl.w / 2 - 1, 3, 2, T - 7, 1);
      g.fill();
      for (const hx of [pl.x + 8, pl.x + pl.w - 12]) outlined(g, BRASS[1], () => g.roundRect(hx, T / 2 - 4, 4, 8, 1.5), 1);
    }
    // The back edge darkens into the hall; grime and warm glints from his lamps.
    const back = g.createLinearGradient(0, 0, 0, 6);
    back.addColorStop(0, 'rgba(8,8,10,.6)');
    back.addColorStop(1, 'rgba(8,8,10,0)');
    g.fillStyle = back;
    g.fillRect(x0, 0, x1 - x0, 6);
    for (let i = 0; i < pl.w / 30; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(20,16,10,.18)' : 'rgba(255,206,128,.08)';
      g.beginPath();
      g.ellipse(x0 + r() * (x1 - x0), 6 + r() * (T - 12), 3 + r() * 9, 1 + r() * 1.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    // Open: the trapdoors have swung down, leaving the frame round a hole.
    if (hatch === 'open') {
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.roundRect(pl.x + 5, 4, pl.w - 10, T - 9, 3);
      g.fill();
      g.restore();
    }
    // The near edge rounds over into the front (docs/2.5d.md "The edge"): a soft lit shoulder, no rim of its own.
    const lip = g.createLinearGradient(0, T - 5, 0, T);
    lip.addColorStop(0, 'rgba(255,240,210,0)');
    lip.addColorStop(1, 'rgba(255,240,210,.3)');
    g.fillStyle = lip;
    g.beginPath();
    g.roundRect(x0 + 2, T - 5, x1 - x0 - 4, 5, 2);
    g.fill();
  });

// A workshop catwalk as a block: its turned ends in the deck's own iron, the top in perspective, and the catwalk as its front face
// (deck edge, truss, legs) on the near plane. Physics untouched: the play line is the deck's middle.
function drawDeck(g, pl, vx, hatch = false) {
  const { x, y, w } = pl;
  const pts = [[x + 2, y], [x + w - 2, y], [x + w, y + 2], [x + w, y + 9], [x + w - 2, y + 11], [x + 2, y + 11], [x, y + 9], [x, y + 2]];
  for (const f of sides(vx, pts)) quad(g, f.q, f.n[1] > 0.5 ? IRON[2] : f.n[0] < 0 ? '#5a5e62' : IRON[1]);
  // Front first, so the top covers the upper half of its outline and the two meet on one edge.
  if (hatch !== 'open') onPlane(g, vx, -DZ, () => stamp(g, catwalkSprite(pl, hatch)));
  drawTop(g, vx, deckTopSprite(pl, hatch), y, 16);
}

// The Cage's tunnel out of Rods' grotto, 2.5D like the catwalks (Nov 28): wet cave stone seen from above, its back edge broken, pools and
// glow-moss on it, the old ledge as its front. Only the Cage's (`workshop` roads): other cave roads keep their flat floors until their turn.
const stoneTopSprite = (pl) =>
  sprite(`cavetop${pl.x},${pl.y},${pl.w}`, [pl.x - 1, 0, pl.w + 2, 2 * DZ], (g) => {
    const r = seeded((pl.x + 3000) * 7 + pl.y);
    const x0 = pl.x - 1;
    const x1 = pl.x + pl.w + 1;
    const T = 2 * DZ;
    // A broken back edge, so it never meets the wall behind on a ruled line.
    g.beginPath();
    g.moveTo(x0 + 4, T);
    g.quadraticCurveTo(x0, T, x0, T - 4);
    g.lineTo(x0, 6);
    for (let x = x0 + 6; x < x1 - 6; x += 14 + r() * 18) g.lineTo(x, 1 + r() * 4);
    g.lineTo(x1, 6);
    g.lineTo(x1, T - 4);
    g.quadraticCurveTo(x1, T, x1 - 4, T);
    g.closePath();
    const fill = g.createLinearGradient(0, 0, 0, T);
    fill.addColorStop(0, '#1c2422');
    fill.addColorStop(0.5, STONE_TOP[1]);
    fill.addColorStop(1, '#5c6a64');
    g.fillStyle = fill;
    g.fill();
    g.save();
    g.clip();
    // Worn hollows, each with a lit far rim and a dark near one, and a few holding still water.
    for (let i = 0; i < pl.w / 22; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = 6 + r() * (T - 12);
      const rx = 5 + r() * 14;
      const ry = 1.4 + r() * 2.4;
      g.fillStyle = 'rgba(6,10,10,.3)';
      g.beginPath();
      g.ellipse(x, y + 0.6, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = r() < 0.3 ? 'rgba(150,200,190,.28)' : 'rgba(140,160,150,.14)';
      g.beginPath();
      g.ellipse(x, y - 0.4, rx * 0.8, ry * 0.7, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Pale glow-moss in the cracks, thicker toward the back where it's wetter.
    g.fillStyle = 'rgba(150,230,200,.45)';
    for (let i = 0; i < pl.w / 16; i++) {
      const y = 3 + r() ** 1.6 * (T - 8);
      g.beginPath();
      g.ellipse(x0 + r() * (x1 - x0), y, 1 + r() * 2.4, 0.7, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    // The near edge rounding over into the face: a soft wet shoulder, no ruled rim.
    const lip = g.createLinearGradient(0, T - 5, 0, T);
    lip.addColorStop(0, 'rgba(220,240,230,0)');
    lip.addColorStop(1, 'rgba(220,240,230,.26)');
    g.fillStyle = lip;
    g.beginPath();
    g.roundRect(x0 + 3, T - 5, x1 - x0 - 6, 5, 2);
    g.fill();
  });
function drawStone(g, pl, vx) {
  const { x, y, w } = pl;
  const pts = [[x + 3, y], [x + w - 3, y], [x + w, y + 3], [x + w, y + 7], [x + w - 3, y + 10], [x + 3, y + 10], [x, y + 7], [x, y + 3]];
  for (const f of sides(vx, pts)) quad(g, f.q, f.n[0] < 0 ? STONE_TOP[1] : STONE_BODY[0]);
  onPlane(g, vx, -DZ, () => stamp(g, caveFaceSprite(pl)));
  drawTop(g, vx, stoneTopSprite(pl), y, 16);
}
const caveFaceSprite = (pl) => sprite(`caveface${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, 76], (g) => caveLedge(g, pl, seeded((pl.x + 1000) * 19 + pl.y), false, true));
// Props standing on the Cage's and the Area 14 start's 2.5D floors: drawn after the floors, at the back of the top.
// Area 16's stretch past her hall too (Dec 5: the second pack's bowl).
const onDeck = (road, p) => (road.workshop !== undefined && p.x >= road.caveFrom) || (road.shopTo !== undefined && p.x < road.shopTo) || (road.hall !== undefined && p.x < 1500);
const PROP_Z = DZ - 5;

// Area 16's stretch past her Shroud Hall (Dec 5, `ash` floors): the same stone baked in the hall's grey, colour out, alpha kept. Once,
// when the sprite is made.
function ashen(c) {
  const keep = mkCanvas(c.width, c.height);
  keep.getContext('2d').drawImage(c, 0, 0);
  const g = c.getContext('2d');
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'saturation';
  g.fillStyle = '#808080';
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(keep, 0, 0);
  // A touch of the hall's cold, and a step darker.
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(8,12,14,.22)';
  g.fillRect(0, 0, c.width, c.height);
  g.restore();
}
// Area 16, Mechanic Cave (Nov 28, Adrian: all of Area 16 2.5D): her cave's wet stone seen from above, darker at the back, a bright lip
// at the front, pebbles, puddles and a little moss. Baked flat like deckTopSprite.
const caveTopSprite = (pl) =>
  sprite(`cavetop${pl.x},${pl.y},${pl.w}`, [pl.x - 1, 0, pl.w + 2, 2 * DZ], (g) => {
    const r = seeded((pl.x + 3000) * 11 + pl.y);
    const x0 = pl.x - 1;
    const x1 = pl.x + pl.w + 1;
    const T = 2 * DZ;
    const fill = g.createLinearGradient(0, 0, 0, T);
    fill.addColorStop(0, STONE_BODY[1]);
    fill.addColorStop(0.4, STONE_TOP[1]);
    fill.addColorStop(1, '#55635d');
    g.save();
    g.beginPath();
    g.roundRect(x0, 0, x1 - x0, T, 5);
    g.fillStyle = fill;
    g.fill();
    g.clip();
    for (let i = 0; i < pl.w / 9; i++) {
      const px = x0 + r() * (x1 - x0);
      const py = 4 + r() * (T - 8);
      g.fillStyle = r() < 0.5 ? 'rgba(6,10,10,.35)' : 'rgba(170,196,186,.14)';
      g.beginPath();
      g.ellipse(px, py, 1.5 + r() * 4, 0.8 + r() * 1.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Puddles catching the cave's light, and moss in the cracks near the back.
    for (let i = 0; i < pl.w / 120; i++) {
      const px = x0 + 20 + r() * (x1 - x0 - 40);
      g.fillStyle = 'rgba(10,18,20,.55)';
      g.beginPath();
      g.ellipse(px, 12 + r() * 12, 8 + r() * 14, 2.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(200,226,218,.18)';
      g.fillRect(px - 4, 11 + r() * 8, 6, 0.8);
    }
    g.fillStyle = 'rgba(90,120,70,.3)';
    for (let x = x0 + r() * 30; x < x1; x += 30 + r() * 50) g.fillRect(x, 1 + r() * 4, 4 + r() * 10, 1.2);
    const back = g.createLinearGradient(0, 0, 0, 7);
    back.addColorStop(0, 'rgba(4,8,8,.7)');
    back.addColorStop(1, 'rgba(4,8,8,0)');
    g.fillStyle = back;
    g.fillRect(x0, 0, x1 - x0, 7);
    g.restore();
    g.fillStyle = 'rgba(220,240,230,.32)';
    g.beginPath();
    g.roundRect(x0 + 3, T - 2.6, x1 - x0 - 6, 1.6, 0.8);
    g.fill();
    if (pl.ash) ashen(g.canvas);
  });

// One of Area 16's floors as a block (docs/2.5d.md, "Making a platform or a wall"): the top in perspective (stone in her cave, his
// tread plate in his house), one baked face painted past both corners, the front clipped to an outline that leans and wanders, and the
// end the camera sees is that same face carried round the corner (laid live in 16-unit bands, each fitted to the perspective). Physics
// untouched: the play line is the top's middle.
// What a floor is: `home` his rock under a steel deck, else her cave's wet stone; `hang` a slab with a floor under it (it tapers to an
// underside), else it runs down out of sight.
function homeShape(road, pl) {
  const { x, y, w } = pl;
  const home = x >= road.homeFrom;
  const below = road.platforms.find((o) => o !== pl && o.y > y && o.x < x + w && o.x + o.w > x)?.y ?? 0;
  const hang = !home || !!below;
  const foot = hang ? y + (home ? 46 : 52) : H + SHAKE_ROOM;
  const s = (x * 0.013 + y) % 6.28;
  // The corner's x at height t below the top: on the floor's end at the top, then leaning (out down a mesa, in under a slab) and wandering.
  const lean = (t) => (hang ? -Math.max(0, t - 12) * 0.42 : t * 0.05) + clamp(t / 24, 0, 1) * 2.4 * Math.sin(t / 31 + s);
  return { home, hang, below, foot, xL: (yy) => x - lean(yy - y), xR: (yy) => x + w + lean(yy - y) * (hang ? 1 : 0.8) };
}
// The front's outline: down the left corner, a ragged underside if it hangs, up the right.
function homeOutline(pl, sh) {
  const pts = [];
  for (let yy = pl.y - 2; yy < sh.foot; yy += 8) pts.push([sh.xL(yy), yy]);
  if (sh.hang) {
    const r = seeded(pl.x * 7 + pl.y);
    const a = sh.xL(sh.foot);
    const b = sh.xR(sh.foot);
    for (let u = 0; u <= 1.001; u += 1 / Math.max(3, Math.round((b - a) / 26))) pts.push([mix(a, b, u), sh.foot - (u > 0.02 && u < 0.98 ? 2 + r() * 12 : 0)]);
  } else {
    pts.push([sh.xL(sh.foot), sh.foot], [sh.xR(sh.foot), sh.foot]);
  }
  for (let yy = sh.foot - ((sh.foot - pl.y + 2) % 8 || 8); yy >= pl.y - 2; yy -= 8) pts.push([sh.xR(yy), yy]);
  return pts;
}
// A wandering line across the face: gentle swells, never ruled.
const wander = (r, amp) => {
  const a = r() * 6.28;
  const b = r() * 6.28;
  const f = 0.012 + r() * 0.01;
  return (px) => amp * (Math.sin(px * f + a) + 0.5 * Math.sin(px * f * 2.7 + b));
};
function homeFace(g, pl, sh, r) {
  const { x, y, w } = pl;
  const x0 = x - 2 * DZ - 30;
  const x1 = x + w + 2 * DZ + 30;
  const run = (fn, step = 6) => {
    for (let px = x0; px <= x1; px += step) fn(px);
  };
  const band = (top, bot, fill) => {
    g.beginPath();
    g.moveTo(x0, top(x0));
    run((px) => g.lineTo(px, top(px)));
    g.lineTo(x1, bot(x1));
    for (let px = x1; px >= x0; px -= 6) g.lineTo(px, bot(px));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  const P = sh.home
    ? { rock: [[0, '#3d352c'], [0.25, '#2a241d'], [0.7, '#15110d'], [1, '#070605']], bed: ['#463c31', '#30291f', '#3a3127', '#251f18'], lit: 'rgba(255,214,150,.2)', dark: 'rgba(6,4,2,.5)', soft: 'rgba(6,4,2,.28)' }
    : { rock: [[0, '#33403c'], [0.3, '#202927'], [1, '#090d0c']], bed: ['#2c3734', '#222b29', '#29332f', '#1b2321'], lit: 'rgba(190,220,210,.16)', dark: 'rgba(2,6,6,.5)', soft: 'rgba(2,6,6,.28)' };
  const lip = sh.home ? 9 : 8;
  const deep = sh.foot - y;
  // The rock, darkening downwards from the edge.
  const rock = g.createLinearGradient(0, y + lip, 0, sh.foot);
  for (const [u, c] of P.rock) rock.addColorStop(u, c);
  g.fillStyle = rock;
  g.fillRect(x0, y + lip - 2, x1 - x0, deep - lip + 4);
  // Beds of their own tone and thickness, each standing out a little: a lit ledge on its top, its shade under it, joints leaning.
  const w0 = wander(r, 2);
  let top = (px) => y + lip + 3 + w0(px);
  for (let k = 0; ; k++) {
    const th = 22 + r() * 26;
    const wv = wander(r, 3 + r() * 3);
    const t0 = top;
    const sw = 0.006 + r() * 0.006;
    const ph = r() * 6.28;
    const bot = (px) => t0(px) + th * (0.55 + 0.45 * Math.sin(px * sw + ph)) + wv(px) * 0.6;
    if (t0(x) + 6 > sh.foot || k > 14) break;
    g.globalAlpha = 0.55 - Math.min(0.4, k * 0.05);
    band(t0, bot, P.bed[k % 4]);
    g.globalAlpha = 1;
    // The ledge: lit in broken runs of its own length.
    for (let px = x0 + r() * 80; px < x1; px += 90 + r() * 160 + k * 30) {
      const len = 30 + r() * 110;
      g.beginPath();
      g.moveTo(px, t0(px));
      for (let q = px; q <= px + len; q += 6) g.lineTo(q, t0(q) - 0.2);
      for (let q = px + len; q >= px; q -= 6) g.lineTo(q, t0(q) + 1.2 + 1.2 * Math.sin(((q - px) / len) * Math.PI));
      g.closePath();
      g.fillStyle = P.lit;
      g.fill();
    }
    // Its shade on the bed below, soft.
    band(bot, (px) => bot(px) + 4, P.soft);
    // Joints, leaning, each its own length.
    g.strokeStyle = P.dark;
    g.lineWidth = 1.1;
    for (let px = x0 + r() * 60; px < x1; px += 80 + r() * 140) {
      const a = t0(px) + 2;
      const l = th * (0.4 + r() * 0.6);
      const d = (r() < 0.5 ? -1 : 1) * (6 + r() * 10);
      g.beginPath();
      g.moveTo(px, a);
      g.quadraticCurveTo(px + d * 0.3, a + l * 0.5, px + d, a + l);
      g.stroke();
    }
    top = bot;
  }
  if (sh.home) {
    // His knee braces under the deck, bolted into the rock: iron, lit on the lamp side.
    for (let px = x + 30 + r() * 20; px < x + w - 24; px += 110 + r() * 50) {
      const d = r() < 0.5 ? -1 : 1;
      outlined(g, IRON[1], () => {
        g.moveTo(px - 2, y + lip);
        g.lineTo(px + 2, y + lip);
        g.lineTo(px + d * 20 + 2, y + lip + 24);
        g.lineTo(px + d * 20 - 2, y + lip + 24);
        g.closePath();
      }, 1.2);
      outlined(g, IRON[2], () => g.roundRect(px + d * 20 - 5, y + lip + 22, 10, 7, 1.5), 1.2);
      g.fillStyle = BRASS[1];
      g.beginPath();
      g.arc(px + d * 20, y + lip + 25.5, 1.3, 0, Math.PI * 2);
      g.fill();
    }
    // A cable hung along the rock between the braces, in sags.
    g.strokeStyle = '#0d0b09';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let px = x0, n = 0; px < x1; px += 70 + r() * 50, n++) {
      const q = px + 60 + r() * 40;
      g.moveTo(px, y + lip + 14);
      g.quadraticCurveTo((px + q) / 2, y + lip + 22 + r() * 8, q, y + lip + 14);
    }
    g.stroke();
  } else {
    // Moss strands down the shaded rock under the shoulder, and drips.
    for (let px = x0 + r() * 30; px < x1; px += 18 + r() * 40) {
      const l = 6 + r() * 16;
      g.strokeStyle = r() < 0.5 ? 'rgba(80,110,70,.5)' : 'rgba(60,90,60,.4)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(px, y + lip);
      g.quadraticCurveTo(px + 1.5, y + lip + l * 0.6, px - 0.5, y + lip + l);
      g.stroke();
    }
  }
  // The edge: a rounded shoulder (his steel nosing, or her wet stone) swelling and thinning along it, its crest the brightest line,
  // then its shade on the rock in two soft bands.
  const sw = wander(r, sh.home ? 0.6 : 1.6);
  const foot = (px) => y + lip + sw(px);
  const crest = sh.home ? ['#a6aab0', IRON[0], IRON[1], IRON[2], '#16171a'] : ['#b8c8c0', STONE_TOP[0], '#5a6863', STONE_TOP[1], '#141c1a'];
  const at = [0, 0.22, 0.5, 0.78, 1];
  for (let i = 0; i < 4; i++) band((px) => mix(y - 0.5, foot(px), at[i]), (px) => mix(y - 0.5, foot(px), at[i + 1]) + 0.6, crest[i + 1]);
  band((px) => y - 0.5, (px) => y + 1, crest[0]);
  if (sh.home) {
    // The brass nosing strip and its rivets ride the shoulder.
    band((px) => y + 5 + sw(px) * 0.5, (px) => y + 6.6 + sw(px) * 0.5, BRASS[1]);
    g.fillStyle = 'rgba(30,24,14,.6)';
    for (let px = x0 + 8; px < x1; px += 22) g.fillRect(px, y + 2.6, 1.4, 1.4);
  } else {
    // Water beading off the stone's foot.
    g.fillStyle = 'rgba(200,230,220,.35)';
    for (let px = x0 + r() * 30; px < x1; px += 30 + r() * 60) {
      g.beginPath();
      g.ellipse(px, foot(px) + 2, 1, 1.6, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  band(foot, (px) => foot(px) + 3.5, 'rgba(0,0,0,.4)');
  band((px) => foot(px) + 3.5, (px) => foot(px) + 7, 'rgba(0,0,0,.18)');
}
const homeFaceSprite = (road, pl, sh) =>
  sprite(`hface${pl.x},${pl.y},${pl.w}`, [pl.x - 2 * DZ - 30, pl.y - 4, pl.w + 4 * DZ + 60, sh.foot - pl.y + 8], (g) => {
    homeFace(g, pl, sh, seeded((pl.x + 1000) * 31 + pl.y));
    if (pl.ash) ashen(g.canvas);
  });
// His posts from a slab down to the floor under it.
const homePostsSprite = (pl, sh) =>
  sprite(`hposts${pl.x},${pl.y},${pl.w}`, [pl.x, pl.y + 20, pl.w, sh.below - pl.y - 14], (g) => {
    for (const px of [pl.x + 24, pl.x + pl.w - 24]) {
      outlined(g, IRON[1], () => g.rect(px - 4, pl.y + 24, 8, sh.below - pl.y - 24), 1.8);
      g.fillStyle = 'rgba(255,230,180,.18)';
      g.fillRect(px - 2.5, pl.y + 26, 1.5, sh.below - pl.y - 30);
      outlined(g, BRASS[1], () => g.rect(px - 6, sh.below - 6, 12, 6), 1.4);
    }
  });
// The end the camera sees: the face carried round the corner, then the side's own light (no gradient: drawn every frame).
function homeEnd(g, vx, pl, sh, face) {
  const right = pl.x + pl.w < vx;
  if (!right && pl.x <= vx) return;
  const xAt = right ? sh.xR : sh.xL;
  const D = 2 * DZ;
  const k = face.width / face.box[2];
  const front = [];
  const back = [];
  for (let ya = pl.y - 2; ya < sh.foot - 0.01; ya += 16) {
    const yb = Math.min(sh.foot, ya + 16);
    const xa = xAt(ya);
    const O = pr(vx, xa, ya, -DZ);
    const E = pr(vx, xa, ya, DZ);
    const F = pr(vx, xAt(yb), yb, -DZ);
    const U = [(E[0] - O[0]) / D, (E[1] - O[1]) / D];
    const Y = [(F[0] - O[0]) / (yb - ya), (F[1] - O[1]) / (yb - ya)];
    const d = right ? 1 : -1;
    g.save();
    g.transform(d * U[0], d * U[1], Y[0], Y[1], O[0] - d * xa * U[0] - ya * Y[0], O[1] - d * xa * U[1] - ya * Y[1]);
    const sx = right ? xa : xa - D;
    g.drawImage(face, (sx - face.box[0]) * k, (ya - face.box[1]) * k, D * k, (yb - ya + 0.8) * k, sx, ya, D, yb - ya + 0.8);
    g.restore();
    front.push(O);
    back.push(E);
  }
  front.push(pr(vx, xAt(sh.foot), sh.foot, -DZ));
  back.push(pr(vx, xAt(sh.foot), sh.foot, DZ));
  g.beginPath();
  [...front, ...back.reverse()].forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.fillStyle = right ? 'rgba(8,8,14,.22)' : 'rgba(4,4,10,.42)';
  g.fill();
}
// Kept off the platforms themselves: the room uses those.
const HOME_SHAPES = new WeakMap();
function drawHomeBlock(g, road, pl, vx) {
  let sh = HOME_SHAPES.get(pl);
  if (!sh) HOME_SHAPES.set(pl, (sh = homeShape(road, pl)));
  sh.outline ??= homeOutline(pl, sh);
  const face = homeFaceSprite(road, pl, sh);
  if (sh.home && sh.below) onPlane(g, vx, -DZ + 6, () => stamp(g, homePostsSprite(pl, sh)));
  homeEnd(g, vx, pl, sh, face);
  drawTop(g, vx, sh.home ? deckTopSprite(pl, false) : caveTopSprite(pl), pl.y, 16);
  onPlane(g, vx, -DZ, () => {
    g.save();
    g.beginPath();
    sh.outline.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.clip();
    stamp(g, face);
    g.restore();
  });
}

// ---------- The Workbench, William's arena (Area 13, Nov 7) ----------
// His workshop hall over a pit of molten metal. Low on the left his long bench; on the right crates stacked up out of the pit, his crane,
// and the walkway it runs on. An iron post at each side carries a laser eye on every row: his remote fires them. Mine, unconfirmed: all of it.
const LASER_POSTS = [8, 952];
// His door in, on the high left shelf: the one Area 12 ends at. His entrance slides its leaf up.
// Dec 5: where the 2.5D hall shows it, on the wall behind the landing's back edge (workbench.js), so his entrance opens the same door.
export const WORK_DOOR = { x: 161, y: 261, w: 48, h: 88 };
function workDoor(g, { x, y, w, h }) {
  outlined(g, fadeV(g, y - h - 8, y, IRON[1], IRON[2]), () => g.roundRect(x - w / 2 - 7, y - h - 8, w + 14, h + 8, 2), 2.2);
  outlined(g, fadeV(g, y - h, y, IRON[0], IRON[2]), () => g.roundRect(x - w / 2, y - h, w, h, 1), 1.8);
  g.fillStyle = 'rgba(0,0,0,.45)';
  for (let k = 0; k < 4; k++) g.fillRect(x - w / 2 + 3, y - h + 10 + k * 13, w - 6, 2);
  outlined(g, BRASS[1], () => g.arc(x, y - h - 4, 5, 0, Math.PI * 2), 1.4);
}
// His back way out, behind the bench (Adrian picked "The Shutter", Nov 7): a roll-up iron shutter he escapes through at the end of Area 13.
// Bottom at the bench top, so the bench covers its foot. escape.js rolls it up and slams it.
// Dec 5: moved with the fight's layout, 95 right.
export const WORK_SHUTTER = { x: 395, y: 420, w: 56, h: 66 };
function workShutter(g, { x, y, w, h }) {
  const l = x - w / 2;
  // The frame set into the wall, and the drum housing on top.
  outlined(g, fadeV(g, y - h - 6, y, IRON[1], IRON[2]), () => g.roundRect(l - 6, y - h - 6, w + 12, h + 6, 2), 2.2);
  outlined(g, fadeV(g, y - h, y, '#5c6064', '#2c2e31'), () => g.rect(l, y - h, w, h), 1.6);
  g.fillStyle = 'rgba(0,0,0,.42)';
  for (let sy = y - h + 6; sy < y; sy += 6) g.fillRect(l + 1, sy, w - 2, 1.4);
  g.fillStyle = 'rgba(255,240,210,.07)';
  for (let sy = y - h + 7.5; sy < y; sy += 6) g.fillRect(l + 1, sy, w - 2, 1);
  outlined(g, fadeV(g, y - h - 18, y - h - 4, IRON[0], IRON[2]), () => g.roundRect(l - 9, y - h - 18, w + 18, 14, 4), 2);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (const bx of [l - 4, x, l + w + 4]) g.fillRect(bx - 1, y - h - 14, 2, 6);
  // A small barred window: night beyond it.
  outlined(g, '#0c1424', () => g.rect(x - 10, y - h + 14, 20, 9), 1.6);
  g.fillStyle = IRON[2];
  for (const bx of [x - 5, x, x + 5]) g.fillRect(bx - 0.8, y - h + 14, 1.6, 9);
  // The pull handle, and the chain down the right side from its pulley.
  outlined(g, BRASS[1], () => g.roundRect(x - 8, y - 9, 16, 4, 2), 1.4);
  outlined(g, IRON[0], () => g.arc(l + w + 4, y - h - 11, 4, 0, Math.PI * 2), 1.4);
  g.strokeStyle = '#1c1916';
  g.lineWidth = 1.6;
  for (let cy = y - h - 7; cy < y - 18; cy += 5) {
    g.beginPath();
    g.ellipse(l + w + 8, cy, 1.4, 2.4, 0, 0, Math.PI * 2);
    g.stroke();
  }
}

const WORKBENCH_DRESS = [
  { k: 'toolboard', x: 440, y: 420 },
  { k: 'gearpile', x: 120, y: 420 },
  { k: 'crane', x: 966, y: 420 },
];

// The bench is the floor: a thick oak top on iron trestles that go down into the pit, a vise at the far end.
function benchFloor(g, pl, r) {
  const { x, y, w } = pl;
  g.fillStyle = '#141210';
  for (let px = x + 30; px < x + w - 10; px += 140) {
    g.fillRect(px - 5, y + 14, 10, LAVA_Y + 20 - y);
    g.fillStyle = 'rgba(255,190,110,.16)';
    g.fillRect(px - 5, y + 14, 2, LAVA_Y + 20 - y);
    g.fillStyle = '#141210';
  }
  g.strokeStyle = '#1c1916';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x + 20, y + 50);
  g.lineTo(x + w - 20, y + 50);
  g.stroke();
  outlined(g, fadeV(g, y, y + 16, OAK[0], OAK[2]), () => g.roundRect(x - 4, y, w + 8, 16, 2), 2.2);
  g.strokeStyle = 'rgba(30,16,6,.55)';
  g.lineWidth = 1;
  g.beginPath();
  for (let px = x + 40 + r() * 30; px < x + w - 10; px += 60 + r() * 40) {
    g.moveTo(px, y + 2);
    g.lineTo(px, y + 14);
  }
  g.stroke();
  g.fillStyle = 'rgba(255,236,200,.3)';
  g.fillRect(x, y + 1.5, w, 1.5);
  // Scorch marks from his torch.
  g.fillStyle = 'rgba(20,10,4,.35)';
  for (let i = 0; i < 5; i++) g.fillRect(x + 60 + r() * (w - 120), y + 4 + r() * 6, 8 + r() * 14, 2);
  outlined(g, IRON[1], () => g.roundRect(x + w - 34, y - 14, 22, 14, 2), 1.8);
  outlined(g, IRON[0], () => g.roundRect(x + w - 30, y - 22, 14, 8, 1), 1.6);
}

// Crates stacked up out of the pit, the top one the step you stand on.
function crateStack(g, pl, r) {
  const { x, y, w } = pl;
  for (let top = y, row = 0; top < LAVA_Y + 20; top += 38, row++) {
    const shift = row % 2 ? 8 : -4;
    for (let bx = x + shift, k = 0; bx < x + w - 10; bx += w / 2, k++) {
      const bw = Math.min(w / 2, x + w - bx);
      outlined(g, fadeV(g, top, top + 38, WOOD[0], WOOD[2]), () => g.roundRect(bx, top, bw, 38, 1.5), 2);
      g.strokeStyle = 'rgba(30,16,6,.7)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(bx + 3, top + 3);
      g.lineTo(bx + bw - 3, top + 35);
      g.moveTo(bx + 3, top + 19);
      g.lineTo(bx + bw - 3, top + 19);
      g.stroke();
      if (r() < 0.3) {
        g.fillStyle = 'rgba(232,220,192,.45)';
        g.font = '700 7px Sora, sans-serif';
        g.fillText('PARTS', bx + 6, top + 14);
      }
    }
  }
  g.fillStyle = 'rgba(255,236,200,.3)';
  g.fillRect(x + 2, y + 1.5, w - 4, 1.5);
}

// An iron post up the side of the hall with a laser eye on every row, facing in.
function laserPost(g, x, rows) {
  const dir = x < W / 2 ? 1 : -1;
  outlined(g, fadeV(g, 0, H, IRON[1], IRON[2]), () => g.roundRect(x - 7, 40, 14, LAVA_Y + 20 - 40), 2);
  g.fillStyle = 'rgba(255,214,140,.14)';
  g.fillRect(x - 5, 40, 2, LAVA_Y - 20);
  for (const row of rows) {
    const y = row - LASER_OVER;
    outlined(g, IRON[2], () => g.roundRect(x - 9, y - 9, 18, 18, 2), 2);
    outlined(g, BRASS[2], () => g.roundRect(x + dir * 7, y - 5, dir * 7, 10, 1.5), 1.6);
    outlined(g, '#2a1a0a', () => g.arc(x + dir * 12, y, 3, 0, Math.PI * 2), 1.2);
  }
}

function workbenchArena(g, view, r, left, top, wide, tall, platforms) {
  workshopBackdrop(g, view, r, left, top, wide, tall);
  for (const d of WORKBENCH_DRESS) stampProp(g, d);
  workShutter(g, WORK_SHUTTER);
  for (const x of LASER_POSTS) laserPost(g, x, laserRows(platforms));
  workDoor(g, WORK_DOOR);
  const lowest = Math.max(...platforms.map((pl) => pl.y));
  for (const pl of platforms) {
    if (pl.y === lowest) benchFloor(g, pl, r);
    else if (pl.x > W / 2 + 100 && pl.y > 195) crateStack(g, pl, r);
    else {
      // Shelves and walkways hang from the roof on chains.
      if (pl.y <= 195) for (const cx of [pl.x + 10, pl.x + pl.w - 10]) chain(g, cx, top, pl.y + 4);
      catwalk(g, pl, r);
    }
  }
}

// ---------- The Mech Bay, where he built her (Area 14, Nov 7) ----------
// The same foundry as the Workbench, bigger and taller: a riveted hall with roof trusses and skylights onto the night. You come in through the
// gold door on the left, past the empty cradle where she stood, to his bench and Greg's bed on the right. The racks up both walls are wood and
// iron, the safe ground; the pyramid in the middle is riveted steel plate, the stuff Furnace Floor heats. The still picture is baked here;
// everything alive (lamps, chains, sparks, steam, tools) is stamped each frame by drawBay further down. Mine, unconfirmed: all the art.

// The gold foundry door: x is its middle, y its foot. MECH_SPOT: the cradle, where the tarp stands and the mech plants its feet.
export const BAY_DOOR = { x: 196, y: 420, w: 72, h: 128 };
export const MECH_SPOT = { x: 300, y: 420 };
const BAY_MAP = MAPS.findIndex((m) => m.name === 'The Mech Bay');
const BAY_ROOF = 112;
const BAY_PRINT = { x: 676, y: 196, w: 124, h: 150 };
const BAY_CAB = { x: 428, y: 205, w: 104, h: 46, win: [466, 214, 30, 15] };
const BAY_GAUGE = { x: 360, y: 352 };
const BAY_POUR = { x: 906, y: 402 };
// Lamps: where each hangs from the truss, how long its cord is, how far its light reaches.
const BAY_LAMPS = [
  { x: 236, y: BAY_ROOF + 4, cord: 40, reach: 270 },
  { x: 720, y: BAY_ROOF + 4, cord: 46, reach: 260 },
  { x: 480, y: 70, cord: 18, reach: 120 },
];
// Chains hanging loose in the back, and his empty crane hook.
const BAY_CHAINS = [
  [176, 112],
  [690, 66],
  [830, 104],
];
const BAY_HOOK = { x: 132, cord: 104 };
// Tools hung on the racks: from the top rail, and under the high shelf. They rattle when the floor heats.
const BAY_TOOLS = [
  [34, 208, 'wrench'], [58, 208, 'saw'], [90, 208, 'coil'], [36, 284, 'hammer'], [64, 284, 'pliers'], [92, 284, 'file'],
  [870, 208, 'coil'], [900, 208, 'saw'], [926, 208, 'wrench'], [868, 284, 'file'], [896, 284, 'hammer'], [924, 284, 'pliers'],
];
// How deep each of the pyramid's plates is: the floor, the gantry, the cab, the chain steps.
const bayDeck = (pl) => (pl.w > 400 ? 22 : pl.y === 270 ? 16 : pl.y <= 195 ? 10 : 12);

function bayRivets(g, x0, x1, y, step, color = 'rgba(255,226,170,.1)') {
  g.fillStyle = color;
  for (let x = x0; x < x1; x += step) g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
}

// The hall: dark riveted plate walls, iron columns, a truss roof, and a row of grimy skylights onto the navy night.
function bayHall(g, view, r, left, top, wide, tall) {
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#030304');
  air.addColorStop(0.35, '#0c0a08');
  air.addColorStop(0.75, '#16110b');
  air.addColorStop(1, '#2a1607');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  // Skylights high in the roof.
  const sky = g.createLinearGradient(0, 4, 0, 42);
  sky.addColorStop(0, '#0a1430');
  sky.addColorStop(1, '#17284c');
  for (let x = Math.floor((left - 20) / 96) * 96 + 20; x < left + wide; x += 96) {
    g.fillStyle = '#0b0a09';
    g.fillRect(x - 4, 0, 88, 48);
    g.fillStyle = sky;
    g.fillRect(x, 4, 80, 38);
    g.fillStyle = 'rgba(240,236,214,.75)';
    for (let k = 0; k < 3; k++) if (r() < 0.6) g.fillRect(x + 4 + r() * 72, 7 + r() * 30, 1.2, 1.2);
    // Soot and grime down the panes, then the mullions.
    g.fillStyle = 'rgba(6,5,4,.55)';
    for (let k = 0; k < 4; k++) g.fillRect(x + r() * 76, 4, 3 + r() * 8, 8 + r() * 30);
    g.fillStyle = '#0d0c0a';
    for (let k = 1; k < 4; k++) g.fillRect(x + k * 20 - 1.5, 4, 3, 38);
    g.fillRect(x, 22, 80, 2.5);
    g.fillStyle = 'rgba(160,184,220,.12)';
    g.fillRect(x + 2, 5, 16, 1.2);
  }
  // The back wall: big riveted plates, rows offset like brickwork, each a slightly different dark.
  const shades = ['#14110e', '#17130f', '#110e0b', '#15120f'];
  for (let row = 0, y = 124; y < H + SHAKE_ROOM; y += 84, row++) {
    for (let x = Math.floor((left - 120) / 116) * 116 + (row % 2) * 58; x < left + wide; x += 116) {
      g.fillStyle = shades[Math.floor(r() * shades.length)];
      g.fillRect(x, y, 116, 84);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(x, y, 116, 1.5);
      g.fillRect(x, y, 1.5, 84);
      bayRivets(g, x + 6, x + 112, y + 5, 10);
      g.fillStyle = 'rgba(255,214,150,.035)';
      g.fillRect(x + 2, y + 2, 112, 2);
    }
  }
  // The lower wall takes the glow of the pit.
  const pit = g.createLinearGradient(0, 320, 0, LAVA_Y);
  pit.addColorStop(0, 'rgba(255,170,70,0)');
  pit.addColorStop(1, 'rgba(255,170,70,.2)');
  g.fillStyle = pit;
  g.fillRect(left, 320, wide, LAVA_Y - 320 + SHAKE_ROOM);
  // Pipe runs along the wall, with flanges and valve wheels.
  for (const [y, w, c] of [[170, 10, '#2e2416'], [186, 6, '#261e13']]) {
    g.fillStyle = c;
    g.fillRect(left, y - w / 2, wide, w);
    g.fillStyle = 'rgba(255,214,140,.14)';
    g.fillRect(left, y - w / 2, wide, 1.5);
    for (let x = left + r() * 80; x < left + wide; x += 80 + r() * 70) {
      g.fillStyle = '#17110a';
      g.fillRect(x - 2, y - w / 2 - 2, 4, w + 4);
      if (r() < 0.14) {
        g.strokeStyle = 'rgba(201,162,74,.5)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + 18, y - w / 2 - 8, 6, 0, Math.PI * 2);
        g.moveTo(x + 12, y - w / 2 - 8);
        g.lineTo(x + 24, y - w / 2 - 8);
        g.stroke();
      }
    }
  }
  // Iron columns up to the roof, rivets down both flanges.
  for (let x = Math.floor((left - 120) / 230) * 230 + 120; x < left + wide + 30; x += 230) {
    g.fillStyle = '#0e0b09';
    g.fillRect(x - 12, BAY_ROOF, 24, H + SHAKE_ROOM - BAY_ROOF);
    g.fillStyle = '#18140f';
    g.fillRect(x - 5, BAY_ROOF, 10, H + SHAKE_ROOM - BAY_ROOF);
    g.fillStyle = 'rgba(201,162,74,.12)';
    g.fillRect(x - 12, BAY_ROOF, 1.5, H + SHAKE_ROOM - BAY_ROOF);
    g.fillStyle = 'rgba(255,220,150,.12)';
    for (let y = BAY_ROOF + 10; y < H; y += 14) {
      g.fillRect(x - 10, y, 1.6, 1.6);
      g.fillRect(x + 8.4, y, 1.6, 1.6);
    }
    // A knee brace up into the truss.
    g.strokeStyle = '#100d0a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x - 50, BAY_ROOF);
    g.lineTo(x, BAY_ROOF + 46);
    g.lineTo(x + 50, BAY_ROOF);
    g.stroke();
  }
  // The roof truss: two chords and a zigzag of struts between them.
  g.fillStyle = '#0b0908';
  g.fillRect(left, 0, wide, 4);
  if (top < 0) g.fillRect(left, top, wide, -top);
  g.strokeStyle = '#1b1712';
  g.lineWidth = 4;
  g.beginPath();
  const x0 = Math.floor((left - 48) / 48) * 48;
  for (let x = x0; x < left + wide + 48; x += 48) {
    g.moveTo(x, 50);
    g.lineTo(x + 24, BAY_ROOF - 4);
    g.lineTo(x + 48, 50);
    g.moveTo(x + 24, 50);
    g.lineTo(x + 24, BAY_ROOF - 4);
  }
  g.stroke();
  for (const [y, h] of [[46, 7], [BAY_ROOF - 6, 10]]) {
    g.fillStyle = '#16120e';
    g.fillRect(left, y, wide, h);
    g.fillStyle = 'rgba(255,214,140,.16)';
    g.fillRect(left, y, wide, 1.4);
    bayRivets(g, x0 + 6, left + wide, y + h / 2, 12, 'rgba(255,226,170,.16)');
  }
}

// The way in: two riveted leaves, a wheel lock, a dent where he shouldered through, gold light at every seam.
function bayDoor(g) {
  const { x, y, w, h } = BAY_DOOR;
  const l = x - w / 2;
  const t = y - h;
  outlined(g, fadeV(g, t - 16, y, IRON[1], IRON[2]), () => g.roundRect(l - 12, t - 16, w + 24, h + 16, 3), 2.4);
  for (const fx of [l - 7, l + w + 7]) bayRivets(g, fx, fx + 1, t - 6, 1, 'rgba(255,226,170,.25)');
  for (let ry = t - 6; ry < y - 4; ry += 11) bayRivets(g, l - 7, l + w + 12, ry, w + 14, 'rgba(255,226,170,.22)');
  bayRivets(g, l - 4, l + w + 6, t - 9, 9, 'rgba(255,226,170,.22)');
  // The light beyond, showing through every gap.
  g.fillStyle = '#ffd36e';
  g.fillRect(l - 2, t - 2, w + 4, h + 2);
  for (const side of [0, 1]) {
    const lx = side ? x + 1.5 : l + 0.5;
    const lw = w / 2 - 2;
    outlined(g, fadeV(g, t, y, '#5b5f64', '#1d1f22'), () => g.roundRect(lx, t + 1.5, lw, h - 3, 1.5), 1.8);
    // Riveted straps across each leaf.
    for (let k = 0; k < 4; k++) {
      const sy = t + 12 + (k * (h - 26)) / 3;
      g.fillStyle = '#2b2d31';
      g.fillRect(lx + 1, sy, lw - 2, 6);
      g.fillStyle = 'rgba(255,240,210,.16)';
      g.fillRect(lx + 1, sy, lw - 2, 1);
      bayRivets(g, lx + 4, lx + lw - 2, sy + 3, 6, 'rgba(255,226,170,.3)');
    }
    g.fillStyle = 'rgba(255,240,210,.1)';
    g.fillRect(lx + 2, t + 3, 1.5, h - 7);
  }
  // The dent: a dark hollow on the right leaf at shoulder height, a bright scrape round its rim.
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.ellipse(x + 17, t + 54, 8, 11, 0.3, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,236,200,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(x + 17, t + 54, 8, 11, 0.3, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
  // The wheel lock across the seam.
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(x, t + h * 0.52, 13, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = BRASS[1];
  g.lineWidth = 2.6;
  g.stroke();
  g.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI + 0.3;
    g.moveTo(x + Math.cos(a) * 12, t + h * 0.52 + Math.sin(a) * 12);
    g.lineTo(x - Math.cos(a) * 12, t + h * 0.52 - Math.sin(a) * 12);
  }
  g.lineWidth = 1.8;
  g.stroke();
  outlined(g, BRASS[0], () => g.arc(x, t + h * 0.52, 3.5, 0, Math.PI * 2), 1.2);
  // A heavy lintel, and a brass plate with the shop's mark: a gear.
  outlined(g, fadeV(g, t - 26, t - 14, IRON[0], IRON[2]), () => g.roundRect(l - 18, t - 26, w + 36, 12, 2), 2);
  g.save();
  g.translate(x, t - 20);
  paintGear(g, 7);
  g.restore();
}

// The steel plate of the pyramid: diamond tread on top, plate seams with rivets, old scorch rings from the heat to come.
function bayPlate(g, pl, r) {
  const { x, y, w } = pl;
  const thick = bayDeck(pl);
  outlined(g, fadeV(g, y, y + thick, '#8d9196', '#232529'), () => g.roundRect(x - 2, y, w + 4, thick, 2), 2.2);
  g.fillStyle = 'rgba(255,244,222,.42)';
  g.fillRect(x, y + 1.5, w, 1.4);
  g.fillStyle = 'rgba(0,0,0,.34)';
  for (let px = x + 3, k = 0; px < x + w - 4; px += 6, k++) g.fillRect(px, y + 4 + (k % 2), 3, 1.2);
  for (let px = x + 44 + r() * 20; px < x + w - 20; px += 62 + r() * 30) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(px, y + 3, 1.5, thick - 4);
    g.fillStyle = 'rgba(255,236,200,.24)';
    for (let ry = y + 7; ry < y + thick - 2; ry += 5) {
      g.fillRect(px - 4, ry, 1.6, 1.6);
      g.fillRect(px + 4, ry, 1.6, 1.6);
    }
  }
  for (let i = 0; i < Math.max(1, Math.round(w / 150)); i++) {
    const sx = x + 22 + r() * (w - 44);
    const sy = y + thick * 0.6;
    const rx = 9 + r() * 14;
    g.strokeStyle = 'rgba(178,120,50,.3)';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(sx, sy, rx, thick * 0.28, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = 'rgba(28,14,6,.34)';
    g.beginPath();
    g.ellipse(sx, sy, rx * 0.55, thick * 0.16, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = 'rgba(240,207,120,.32)';
  g.fillRect(x, y + thick - 3, w, 1);
}

// The bay floor: the deepest plate, on iron trestles that stand in the molten metal.
function bayFloor(g, pl, r) {
  const { x, y, w } = pl;
  const deep = y + bayDeck(pl);
  for (let px = x + 24; px < x + w - 10; px += 110) {
    g.fillStyle = '#121214';
    g.fillRect(px - 6, deep, 12, LAVA_Y + 20 - deep);
    g.fillStyle = 'rgba(255,190,110,.2)';
    g.fillRect(px - 6, deep, 2, LAVA_Y + 20 - deep);
    g.fillStyle = 'rgba(255,150,60,.35)';
    g.fillRect(px - 6, LAVA_Y - 22, 12, 22);
  }
  g.strokeStyle = '#1a1a1d';
  g.lineWidth = 4;
  g.beginPath();
  for (let px = x + 24; px < x + w - 120; px += 110) {
    g.moveTo(px, deep + 4);
    g.lineTo(px + 110, deep + 44);
    g.moveTo(px + 110, deep + 4);
    g.lineTo(px, deep + 44);
  }
  g.stroke();
  bayPlate(g, pl, r);
}

// The gantry: a box girder on hanger rods, warning chevrons at both ends, a truss under it.
function bayGantry(g, pl, r) {
  const { x, y, w } = pl;
  for (const hx of [x + 8, x + w - 8]) {
    outlined(g, IRON[2], () => g.rect(hx - 2.5, BAY_ROOF, 5, y - BAY_ROOF), 1.4);
    outlined(g, BRASS[2], () => g.roundRect(hx - 5, y - 6, 10, 7, 1.5), 1.2);
  }
  g.strokeStyle = '#202226';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x + 4, y + 34);
  g.lineTo(x + w - 4, y + 34);
  for (let px = x + 6; px < x + w - 20; px += 24) {
    g.moveTo(px, y + 16);
    g.lineTo(px + 24, y + 34);
    g.moveTo(px + 24, y + 16);
    g.lineTo(px, y + 34);
  }
  g.stroke();
  bayPlate(g, pl, r);
  for (const ex of [x - 1, x + w - 25]) {
    g.save();
    g.beginPath();
    g.rect(ex, y + 4, 26, 9);
    g.clip();
    g.fillStyle = INK;
    g.fillRect(ex, y + 4, 26, 9);
    g.fillStyle = 'rgba(201,162,74,.85)';
    for (let px = ex - 12; px < ex + 30; px += 9) {
      g.beginPath();
      g.moveTo(px, y + 13);
      g.lineTo(px + 6, y + 4);
      g.lineTo(px + 10, y + 4);
      g.lineTo(px + 4, y + 13);
      g.closePath();
      g.fill();
    }
    g.restore();
  }
}

// A chain-hung step: a short plate on two chains from the roof, a small truss under it.
function bayStep(g, pl, r) {
  const { x, y, w } = pl;
  const cx = x < W / 2 ? [x + 10, x + 52] : [x + 38, x + w - 10];
  for (const c of cx) chain(g, c, BAY_ROOF, y + 4);
  g.strokeStyle = '#202226';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x + 6, y + 24);
  g.lineTo(x + w - 6, y + 24);
  for (let px = x + 8; px < x + w - 16; px += 20) {
    g.moveTo(px, y + 12);
    g.lineTo(px + 20, y + 24);
  }
  g.stroke();
  bayPlate(g, pl, r);
  for (const c of cx) outlined(g, BRASS[2], () => g.arc(c, y + 2, 3, 0, Math.PI * 2), 1.2);
}

// The crane cab on its trolley: the roof is the top ledge, an iron box under it with a small lit window.
function bayCab(g, pl, r) {
  const { x, y, w, h, win } = BAY_CAB;
  for (const hx of [x + 4, x + w - 4]) outlined(g, IRON[2], () => g.rect(hx - 2.5, BAY_ROOF, 5, pl.y - BAY_ROOF), 1.4);
  // The trolley riding the truss.
  outlined(g, fadeV(g, BAY_ROOF - 2, BAY_ROOF + 12, IRON[0], IRON[2]), () => g.roundRect(x - 6, BAY_ROOF, w + 12, 12, 2), 1.8);
  for (const wx of [x + 6, x + 30, x + w - 30, x + w - 6]) outlined(g, '#2b2d31', () => g.arc(wx, BAY_ROOF + 1, 5, 0, Math.PI * 2), 1.4);
  outlined(g, fadeV(g, y, y + h, '#565a5f', '#1a1c1f'), () => {
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    g.lineTo(x + w - 8, y + h);
    g.lineTo(x + 8, y + h);
    g.closePath();
  }, 2);
  g.fillStyle = 'rgba(240,207,120,.4)';
  g.fillRect(x + 2, y + 2, w - 4, 1.2);
  bayRivets(g, x + 6, x + w - 4, y + 6, 8, 'rgba(255,226,170,.22)');
  bayRivets(g, x + 12, x + w - 10, y + h - 4, 8, 'rgba(255,226,170,.16)');
  // The window: dark until the live layer lights it.
  const [wx, wy, ww, wh] = win;
  outlined(g, '#3a2a14', () => g.roundRect(wx, wy, ww, wh, 2), 1.8);
  g.fillStyle = INK;
  g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
  // His hoist drum under the cab, the hook gone (it hangs by the door).
  outlined(g, IRON[1], () => g.roundRect(x + w / 2 - 14, y + h - 2, 28, 7, 3), 1.6);
  bayPlate(g, pl, r);
}

// A wall rack: iron uprights bolted to the wall, oak shelves on iron brackets, a rail for hanging tools. Wood and iron, not the hot steel.
function bayRack(g, x0, x1) {
  for (const ux of [x0 + 6, x1 - 6]) {
    outlined(g, fadeV(g, 196, 392, IRON[1], IRON[2]), () => g.rect(ux - 4, 196, 8, 196), 1.6);
    bayRivets(g, ux, ux + 1, 200, 1, 'rgba(255,226,170,.3)');
    for (let ry = 206; ry < 390; ry += 16) bayRivets(g, ux, ux + 1, ry, 1, 'rgba(255,226,170,.16)');
  }
  // The rail across the top, with its hooks.
  outlined(g, IRON[1], () => g.roundRect(x0 + 2, 200, x1 - x0 - 4, 5, 1.5), 1.4);
  // Braces from the low shelf back into the wall.
  g.strokeStyle = '#141416';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(x0 + 6, 388);
  g.lineTo(x0 + 40, 357);
  g.moveTo(x1 - 6, 388);
  g.lineTo(x1 - 40, 357);
  g.stroke();
  for (const y of [270, 345]) {
    for (const bx of [x0 + 10, x1 - 10]) {
      outlined(g, IRON[2], () => {
        g.moveTo(bx - 4, y + 10);
        g.lineTo(bx + 4, y + 10);
        g.lineTo(bx, y + 22);
        g.closePath();
      }, 1.2);
    }
    outlined(g, fadeV(g, y, y + 12, OAK[0], OAK[2]), () => g.roundRect(x0 - 3, y, x1 - x0 + 6, 12, 2), 2.2);
    g.strokeStyle = 'rgba(30,16,6,.5)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, y + 6);
    g.lineTo(x0 + 34, y + 6.5);
    g.moveTo(x0 + 44, y + 8);
    g.lineTo(x1, y + 7.5);
    g.stroke();
    g.fillStyle = 'rgba(255,236,200,.32)';
    g.fillRect(x0 - 1, y + 1.5, x1 - x0 + 2, 1.5);
    bayRivets(g, x0 + 4, x1, y + 9, 22, 'rgba(255,226,170,.35)');
  }
}

// The empty cradle where she stood: a base plate, two clamp arms swung open, pistons, and the coupling she was plugged into.
function bayCradle(g) {
  const { x, y } = MECH_SPOT;
  outlined(g, fadeV(g, y - 8, y, IRON[0], IRON[2]), () => g.roundRect(x - 52, y - 8, 104, 8, 2), 2);
  bayRivets(g, x - 48, x + 50, y - 4, 8, 'rgba(255,226,170,.3)');
  // Where her feet go: two brass-rimmed pads, worn bright.
  for (const d of [-1, 1]) {
    outlined(g, '#26282c', () => g.roundRect(x + d * 18 - 12, y - 11, 24, 4, 1.5), 1.4);
    g.fillStyle = 'rgba(240,207,120,.6)';
    g.fillRect(x + d * 18 - 11, y - 11, 22, 1);
  }
  for (const d of [-1, 1]) {
    // The piston, then the arm over it.
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x + d * 30, y - 8);
    g.lineTo(x + d * 46, y - 30);
    g.stroke();
    g.strokeStyle = IRON[1];
    g.lineWidth = 3.5;
    g.stroke();
    g.strokeStyle = BRASS[0];
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x + d * 40, y - 22);
    g.lineTo(x + d * 46, y - 30);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(x + d * 40, y - 7);
    g.lineTo(x + d * 54, y - 46);
    g.lineTo(x + d * 44, y - 54);
    g.stroke();
    g.strokeStyle = fadeV(g, y - 54, y, IRON[0], IRON[2]);
    g.lineWidth = 5.5;
    g.stroke();
    g.lineJoin = 'miter';
    outlined(g, BRASS[1], () => g.roundRect(x + d * 44 - 5, y - 58, 10, 7, 2), 1.4);
    outlined(g, BRASS[2], () => g.arc(x + d * 40, y - 7, 3.5, 0, Math.PI * 2), 1.2);
  }
  // The coupling in the middle, its socket empty.
  outlined(g, IRON[1], () => g.roundRect(x - 8, y - 16, 16, 8, 2), 1.6);
  g.fillStyle = INK;
  for (const px of [x - 4, x, x + 4]) g.fillRect(px - 1, y - 14, 2, 3);
}

// Everything left on the floor: oil, chalk, cables, the tool chest, spare plates, the welding mask, his bench, Greg's bed, the paw prints.
function bayFloorDress(g, r) {
  const { x, y } = MECH_SPOT;
  // A big oil stain where she dripped, glossy, running over the edge of the deck.
  g.fillStyle = 'rgba(6,5,4,.8)';
  g.beginPath();
  g.ellipse(x + 6, y + 3, 64, 3.5, 0, 0, Math.PI * 2);
  g.fill();
  for (const [dx, len] of [[-30, 9], [8, 14], [36, 6]]) {
    g.fillRect(x + dx, y + 3, 3, len);
    g.beginPath();
    g.arc(x + dx + 1.5, y + 3 + len, 2, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(200,190,170,.25)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x - 10, y + 2.5, 30, 1.6, 0, Math.PI * 1.1, Math.PI * 1.9);
  g.stroke();
  // Chalk on the deck: her stance measured out, ticks every few inches.
  g.strokeStyle = CHALK;
  g.fillStyle = CHALK;
  g.lineWidth = 1.2;
  g.beginPath();
  for (let k = -24; k <= 24; k += 8) {
    g.moveTo(x + k, y + 12);
    g.lineTo(x + k, y + 15);
  }
  g.moveTo(x - 24, y + 14);
  g.lineTo(x + 24, y + 14);
  for (const d of [-24, 24]) {
    g.moveTo(x + d, y + 10);
    g.lineTo(x + d, y + 18);
  }
  g.stroke();
  g.font = '600 7px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText('48', x, y + 21);
  // The cables she was plugged into, lying slack from the wall box to the coupling, plugs open.
  const box = { x: BAY_GAUGE.x, y: BAY_GAUGE.y + 14 };
  outlined(g, fadeV(g, box.y, box.y + 30, IRON[1], IRON[2]), () => g.roundRect(box.x - 13, box.y, 26, 30, 2), 1.8);
  bayRivets(g, box.x - 9, box.x + 10, box.y + 4, 6, 'rgba(255,226,170,.3)');
  outlined(g, '#cfc6ae', () => g.arc(BAY_GAUGE.x, BAY_GAUGE.y, 8, 0, Math.PI * 2), 1.6);
  g.strokeStyle = 'rgba(20,16,10,.8)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k <= 6; k++) {
    const a = Math.PI * (0.8 + (k / 6) * 1.4);
    g.moveTo(BAY_GAUGE.x + Math.cos(a) * 6.5, BAY_GAUGE.y + Math.sin(a) * 6.5);
    g.lineTo(BAY_GAUGE.x + Math.cos(a) * 4.5, BAY_GAUGE.y + Math.sin(a) * 4.5);
  }
  g.stroke();
  g.strokeStyle = 'rgba(150,40,20,.8)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(BAY_GAUGE.x, BAY_GAUGE.y, 5.5, Math.PI * 1.95, Math.PI * 2.2);
  g.stroke();
  g.lineCap = 'round';
  for (const [k, sag, c] of [[0, 3, '#1a1a1c'], [1, 5, '#2a2016'], [2, 2, '#111113']]) {
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(box.x - 6 + k * 6, box.y + 30);
    g.quadraticCurveTo(box.x - 10, y + 1, box.x - 30 - k * 4, y - 1 - k);
    g.quadraticCurveTo(x + 40, y + sag - 3, x + 14 + k * 5, y - 3 - k * 1.5);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.stroke();
    outlined(g, BRASS[1], () => g.roundRect(x + 10 + k * 5, y - 6 - k * 1.5, 6, 5, 1.5), 1);
  }
  g.lineCap = 'butt';
  // His rolling tool chest, left open: lid up, two drawers out.
  const cx = 405;
  outlined(g, fadeV(g, y - 40, y, '#3a3c40', '#16171a'), () => g.roundRect(cx - 20, y - 40, 40, 34, 2), 2);
  outlined(g, fadeV(g, y - 58, y - 40, IRON[1], IRON[2]), () => {
    g.moveTo(cx - 20, y - 40);
    g.lineTo(cx - 24, y - 58);
    g.lineTo(cx + 14, y - 60);
    g.lineTo(cx + 20, y - 40);
    g.closePath();
  }, 1.8);
  for (let k = 0; k < 3; k++) {
    const dy = y - 34 + k * 10;
    const out = k === 1 ? 9 : k === 2 ? 4 : 0;
    outlined(g, '#2b2d31', () => g.roundRect(cx - 18 - out, dy, 36, 8, 1), 1.4);
    outlined(g, BRASS[1], () => g.roundRect(cx - 5 - out, dy + 3, 10, 2, 1), 0.8);
  }
  g.strokeStyle = IRON[0];
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - 12, y - 40);
  g.lineTo(cx - 16, y - 50);
  g.moveTo(cx + 2, y - 40);
  g.lineTo(cx + 6, y - 52);
  g.stroke();
  for (const wx of [cx - 14, cx + 14]) outlined(g, INK, () => g.arc(wx, y - 3, 3, 0, Math.PI * 2), 1);
  // The welding mask on its peg.
  outlined(g, IRON[2], () => g.roundRect(441, 334, 6, 4, 1), 1);
  outlined(g, fadeV(g, 338, 372, '#3d3a34', '#141310'), () => {
    g.moveTo(436, 340);
    g.quadraticCurveTo(444, 334, 452, 340);
    g.lineTo(454, 364);
    g.quadraticCurveTo(444, 374, 434, 364);
    g.closePath();
  }, 1.8);
  outlined(g, '#0b0d10', () => g.roundRect(438, 348, 12, 6, 1), 1.2);
  g.fillStyle = 'rgba(240,207,120,.55)';
  g.fillRect(440, 349, 4, 1);
  // Spare plates stacked against the wall: the same riveted, brass-banded plates she wears.
  for (let k = 0; k < 4; k++) {
    const px = 468 + k * 14;
    g.save();
    g.translate(px, y);
    g.rotate(-0.18 + k * 0.03);
    outlined(g, fadeV(g, -50, 0, '#6a6e73', '#24262a'), () => {
      g.moveTo(-4, 0);
      g.quadraticCurveTo(-10, -26, -4, -50 + k * 3);
      g.lineTo(18, -50 + k * 3);
      g.quadraticCurveTo(12, -26, 18, 0);
      g.closePath();
    }, 1.8);
    g.fillStyle = 'rgba(240,207,120,.55)';
    g.fillRect(-6, -40 + k * 3, 22, 2);
    g.fillRect(-6, -10, 22, 2);
    bayRivets(g, 0, 16, -25, 5, 'rgba(255,226,170,.35)');
    g.restore();
  }
  // Greg's bed: a flat cushion, dented where he sleeps, a chewed rope toy. His bowl beside it, his name on it.
  stampProp(g, { k: 'bowl', x: 566, y });
  outlined(g, fadeV(g, y - 10, y, '#7a5636', '#3a2414'), () => g.roundRect(596, y - 10, 46, 10, 5), 1.8);
  g.fillStyle = 'rgba(20,10,4,.4)';
  g.beginPath();
  g.ellipse(619, y - 8, 14, 2, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(232,220,192,.3)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(600, y - 5);
  g.lineTo(638, y - 5);
  g.stroke();
  outlined(g, '#b49a6a', () => g.roundRect(632, y - 15, 12, 4, 2), 1);
  // His bench: oak on iron legs, a job set down half done. A cold mug, half a sandwich, a gear joint in the vise.
  const bx = 660;
  const bw = 134;
  const top = y - 44;
  for (const lx of [bx + 6, bx + bw - 12]) outlined(g, fadeV(g, top, y, IRON[1], IRON[2]), () => g.rect(lx, top + 8, 6, y - top - 8), 1.6);
  outlined(g, WOOD[2], () => g.roundRect(bx + 6, y - 16, bw - 12, 5, 1), 1.4);
  // A box of bolts on the shelf under it.
  outlined(g, '#3a2a14', () => g.roundRect(bx + 20, y - 26, 26, 10, 1), 1.4);
  g.fillStyle = 'rgba(200,190,170,.45)';
  for (let k = 0; k < 7; k++) g.fillRect(bx + 23 + r() * 20, y - 27 - r() * 2, 2, 2);
  outlined(g, fadeV(g, top, top + 10, OAK[0], OAK[2]), () => g.roundRect(bx, top, bw, 10, 2), 2);
  g.fillStyle = 'rgba(255,236,200,.3)';
  g.fillRect(bx + 2, top + 1.5, bw - 4, 1.2);
  g.fillStyle = 'rgba(20,10,4,.35)';
  for (let k = 0; k < 4; k++) g.fillRect(bx + 10 + r() * (bw - 30), top + 4, 6 + r() * 10, 1.5);
  // The mug, cold: no steam, a dark ring of old coffee.
  outlined(g, '#b9b09c', () => g.roundRect(bx + 8, top - 11, 9, 11, 1.5), 1.4);
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.arc(bx + 18, top - 6, 3, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  g.strokeStyle = '#b9b09c';
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = '#2a1a0c';
  g.fillRect(bx + 9, top - 10, 7, 1.6);
  // Half a sandwich on a tin plate.
  outlined(g, IRON[0], () => g.ellipse(bx + 34, top - 1, 11, 2, 0, 0, Math.PI * 2), 1.2);
  outlined(g, '#c8a46a', () => {
    g.moveTo(bx + 26, top - 2);
    g.lineTo(bx + 40, top - 2);
    g.lineTo(bx + 40, top - 9);
    g.quadraticCurveTo(bx + 34, top - 7, bx + 33, top - 4);
    g.quadraticCurveTo(bx + 30, top - 6, bx + 26, top - 2);
    g.closePath();
  }, 1.2);
  g.fillStyle = 'rgba(120,150,70,.7)';
  g.fillRect(bx + 28, top - 4.5, 11, 1);
  // Tools set down mid-job: a spanner, a torch on its side, a gear joint held in the vise.
  g.lineCap = 'round';
  for (const [x0, y0, x1, y1, c, wd] of [[bx + 50, top - 2, bx + 72, top - 4, IRON[0], 2.2], [bx + 78, top - 3, bx + 96, top - 3, BRASS[1], 3.2]]) {
    g.strokeStyle = INK;
    g.lineWidth = wd + 2;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = wd;
    g.stroke();
  }
  g.lineCap = 'butt';
  outlined(g, '#2b2d31', () => g.roundRect(bx + 94, top - 6, 6, 5, 1.5), 1);
  outlined(g, IRON[1], () => g.roundRect(bx + bw - 26, top - 14, 20, 14, 2), 1.8);
  outlined(g, IRON[0], () => g.roundRect(bx + bw - 22, top - 20, 12, 6, 1), 1.4);
  g.save();
  g.translate(bx + bw - 16, top - 26);
  paintGear(g, 9);
  g.restore();
  // Greg's paw prints in the dust from the door, and the dust itself, scuffed where they came through.
  g.fillStyle = 'rgba(170,150,120,.16)';
  g.fillRect(BAY_DOOR.x - 40, y + 0.5, 110, 3);
  g.fillStyle = 'rgba(20,14,8,.7)';
  for (let k = 0; k < 9; k++) {
    const px = BAY_DOOR.x + 34 + k * 7;
    g.beginPath();
    g.ellipse(px, y + 1.2 + (k % 2) * 1.4, 1.6, 0.8, 0, 0, Math.PI * 2);
    g.fill();
  }
  // And his boots, heavier, the last one dragging.
  for (let k = 0; k < 4; k++) g.fillRect(BAY_DOOR.x + 38 + k * 15, y + 0.6 + (k % 2) * 1.6, 6 - (k === 3 ? 0 : 1), 1.2);
  // The door's light lying across the floor in front of it.
  const spill = g.createLinearGradient(BAY_DOOR.x, 0, BAY_DOOR.x + 90, 0);
  spill.addColorStop(0, 'rgba(255,214,120,.5)');
  spill.addColorStop(1, 'rgba(255,214,120,0)');
  g.fillStyle = spill;
  g.fillRect(BAY_DOOR.x - BAY_DOOR.w / 2, y + 0.5, BAY_DOOR.w / 2 + 90, 1.5);
}

// On the walls: the blueprint pinned up big, a calendar with six years of nights crossed off, a photo, the steam vent, the pour spout.
function bayWall(g, r) {
  const { x, y, w, h } = BAY_PRINT;
  blueprint(g, x, y, w, h, r, true);
  // The corner the draught lifts is drawn live; here it's the shadow under it.
  // A calendar: nights crossed off, row on row.
  outlined(g, '#8f8672', () => g.rect(808, 258, 34, 42), 1.4);
  outlined(g, IRON[1], () => g.rect(806, 255, 38, 5), 1.2);
  g.strokeStyle = 'rgba(20,14,8,.75)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      if (row === 5 && col > 2) continue;
      const cx = 812 + col * 6.2;
      const cy = 265 + row * 5.6;
      g.moveTo(cx - 2, cy - 2);
      g.lineTo(cx + 2, cy + 2);
      g.moveTo(cx + 2, cy - 2);
      g.lineTo(cx - 2, cy + 2);
    }
  }
  g.stroke();
  // A photo pinned beside it: night sky, a man and a dog, no faces.
  outlined(g, BRASS[2], () => g.rect(812, 310, 26, 20), 1.4);
  g.fillStyle = '#121d33';
  g.fillRect(815, 313, 20, 14);
  g.fillStyle = '#05070b';
  g.fillRect(815, 324, 20, 3);
  g.beginPath();
  g.arc(821, 318, 1.8, 0, Math.PI * 2);
  g.fill();
  g.fillRect(819.5, 319.5, 3, 5);
  g.beginPath();
  g.ellipse(829, 322.6, 3.4, 1.6, 0, 0, Math.PI * 2);
  g.arc(832, 321, 1.3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = BRASS[0];
  g.fillRect(824, 308.5, 2, 2);
  // The vent the steam comes from.
  outlined(g, IRON[2], () => g.roundRect(778, 136, 26, 16, 2), 1.6);
  g.fillStyle = 'rgba(0,0,0,.7)';
  for (let k = 0; k < 4; k++) g.fillRect(781, 139 + k * 3.4, 20, 1.6);
  // The pour spout through the right wall, under the rack: a lip of iron, crusted.
  outlined(g, fadeV(g, BAY_POUR.y - 10, BAY_POUR.y + 6, IRON[1], IRON[2]), () => {
    g.moveTo(BAY_POUR.x + 40, BAY_POUR.y - 10);
    g.lineTo(BAY_POUR.x - 6, BAY_POUR.y - 6);
    g.lineTo(BAY_POUR.x - 6, BAY_POUR.y + 2);
    g.lineTo(BAY_POUR.x + 40, BAY_POUR.y + 6);
    g.closePath();
  }, 1.8);
  g.fillStyle = 'rgba(255,190,90,.5)';
  g.fillRect(BAY_POUR.x - 5, BAY_POUR.y - 1, 12, 1.5);
}

function mechBayArena(g, view, r, left, top, wide, tall, platforms) {
  bayHall(g, view, r, left, top, wide, tall);
  // Faint pools of lamp light on the back wall; the lamps and their beams are live, so they can flicker and sway.
  for (const l of BAY_LAMPS.slice(0, 2)) {
    const pool = g.createRadialGradient(l.x, l.y + l.cord + 120, 10, l.x, l.y + l.cord + 120, 150);
    pool.addColorStop(0, `rgba(${LAMP},.07)`);
    pool.addColorStop(1, `rgba(${LAMP},0)`);
    g.fillStyle = pool;
    g.fillRect(l.x - 150, l.y + l.cord - 30, 300, 300);
  }
  bayWall(g, r);
  bayDoor(g);
  bayRack(g, 20, 110);
  bayRack(g, 850, 940);
  for (const pl of platforms) {
    if (!pl.hot) continue;
    if (pl.w > 400) bayFloor(g, pl, r);
    else if (pl.y <= 195) bayCab(g, pl, r);
    else if (pl.y === 270) bayGantry(g, pl, r);
    else bayStep(g, pl, r);
  }
  bayCradle(g);
  bayFloorDress(g, r);
}

// The pyramid's five plates white-hot, on a clear canvas the size of the arena's bake. Furnace Floor fades it in over the arena with
// globalAlpha (red, then orange, then white is its alpha climbing), so nothing is made per frame.
export function bakeHotLedges(view, q) {
  const c = document.createElement('canvas');
  c.width = Math.round((view.w + SHAKE_ROOM * 2) * q);
  c.height = Math.round((view.h + SHAKE_ROOM * 2) * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(SHAKE_ROOM - view.l, SHAKE_ROOM - view.t);
  for (const pl of MAPS[BAY_MAP].platforms) {
    if (!pl.hot) continue;
    const { x, y, w } = pl;
    const thick = bayDeck(pl);
    const hot = g.createLinearGradient(0, y, 0, y + thick);
    hot.addColorStop(0, '#fffcee');
    hot.addColorStop(0.3, '#ffd86a');
    hot.addColorStop(0.7, '#ff8a26');
    hot.addColorStop(1, '#b7360c');
    outlined(g, hot, () => g.roundRect(x - 2, y, w + 4, thick, 2), 2.2);
    g.strokeStyle = '#5c1505';
    g.lineWidth = 1.2;
    g.strokeRect(x - 1, y + 0.6, w + 2, thick - 1.2);
    g.fillStyle = '#ffffff';
    g.fillRect(x, y + 1.2, w, 1.8);
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let px = x + 3, k = 0; px < x + w - 4; px += 6, k++) g.fillRect(px, y + 4 + (k % 2), 3, 1.2);
    g.fillStyle = 'rgba(120,28,6,.55)';
    for (let px = x + 50; px < x + w - 20; px += 70) g.fillRect(px, y + 3, 1.5, thick - 4);
  }
  return c;
}

// ---------- William's house (Area 12, Nov 7): where he lives, not where he keeps dogs ----------
// Warmer than his workshop in Area 9: oak and brass over iron, strings of bare bulbs, his blueprints and clocks on every wall,
// and the big plan for his mech pinned up where you can't miss it. Mine, unconfirmed: all of it.

const OAK = ['#9a6a3c', '#6e4724', '#3c2512'];
const PAPER = ['#2f4a5c', '#1d3140', '#0f1c26'];
const CHALK = 'rgba(236,232,220,.7)';

// A blueprint pinned to the wall: steel-blue paper, white lines, a title block. `mech` draws the plan of his big robot.
function blueprint(g, x, y, w, h, r, mech = false) {
  const paper = g.createLinearGradient(x, y, x + w, y + h);
  paper.addColorStop(0, PAPER[0]);
  paper.addColorStop(1, PAPER[2]);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(x + 4, y + 5, w, h);
  g.fillStyle = paper;
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(220,236,244,.12)';
  g.lineWidth = 1;
  g.beginPath();
  for (let gx = x + 10; gx < x + w; gx += 12) {
    g.moveTo(gx, y + 2);
    g.lineTo(gx, y + h - 2);
  }
  for (let gy = y + 10; gy < y + h; gy += 12) {
    g.moveTo(x + 2, gy);
    g.lineTo(x + w - 2, gy);
  }
  g.stroke();
  g.strokeStyle = 'rgba(232,242,248,.6)';
  g.lineWidth = 1.3;
  g.beginPath();
  if (mech) {
    // Him, forty feet tall: a barrel chest, piston arms, a cockpit dome, legs like boilers.
    const cx = x + w / 2;
    const s = h / 200;
    g.rect(cx - 34 * s, y + 46 * s, 68 * s, 60 * s);
    g.moveTo(cx + 18 * s, y + 46 * s);
    g.arc(cx, y + 46 * s, 18 * s, 0, Math.PI, true);
    for (const d of [-1, 1]) {
      g.moveTo(cx + d * 34 * s, y + 54 * s);
      g.lineTo(cx + d * 62 * s, y + 92 * s);
      g.lineTo(cx + d * 58 * s, y + 128 * s);
      g.rect(cx + d * 58 * s - 9 * s, y + 128 * s, 18 * s, 14 * s);
      g.moveTo(cx + d * 16 * s, y + 106 * s);
      g.lineTo(cx + d * 22 * s, y + 150 * s);
      g.lineTo(cx + d * 20 * s, y + 182 * s);
      g.rect(cx + d * 20 * s - 14 * s, y + 182 * s, 28 * s, 8 * s);
    }
    g.moveTo(cx + 12 * s, y + 76 * s);
    g.arc(cx, y + 76 * s, 12 * s, 0, Math.PI * 2);
  } else {
    // A part drawn three ways, with dimension lines.
    for (let k = 0; k < 3; k++) {
      const px = x + 14 + k * ((w - 28) / 3) + (w - 28) / 6;
      const py = y + h * (0.35 + r() * 0.2);
      const pr = 6 + r() * Math.min(18, w / 10);
      g.moveTo(px + pr, py);
      g.arc(px, py, pr, 0, Math.PI * 2);
      g.moveTo(px - pr, py + pr + 8);
      g.lineTo(px + pr, py + pr + 8);
    }
  }
  g.stroke();
  // The title block in the corner, and four pins.
  g.strokeStyle = 'rgba(232,242,248,.45)';
  g.strokeRect(x + w - 40, y + h - 16, 34, 11);
  g.fillStyle = BRASS[1];
  for (const [px, py] of [[x + 4, y + 4], [x + w - 4, y + 4], [x + 4, y + h - 4], [x + w - 4, y + h - 4]]) g.fillRect(px - 1.5, py - 1.5, 3, 3);
}

// A swag of bare bulbs strung between two points: warm dots, a little glow round each. `roof`: hang each end from it on a wire.
function bulbString(g, x0, x1, y, sag, roof = null) {
  g.strokeStyle = '#0a0806';
  g.lineWidth = 1.4;
  g.beginPath();
  if (roof !== null) {
    g.moveTo(x0, roof);
    g.lineTo(x0, y);
    g.moveTo(x1, roof);
    g.lineTo(x1, y);
  }
  g.moveTo(x0, y);
  g.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  g.stroke();
  const n = Math.max(3, Math.round((x1 - x0) / 38));
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const bx = x0 + (x1 - x0) * u;
    const by = y + sag * 4 * u * (1 - u) + 7;
    const glow = g.createRadialGradient(bx, by, 0.5, bx, by, 16);
    glow.addColorStop(0, `rgba(${LAMP},.5)`);
    glow.addColorStop(1, `rgba(${LAMP},0)`);
    g.fillStyle = glow;
    g.fillRect(bx - 16, by - 16, 32, 32);
    g.fillStyle = '#fff0c4';
    g.beginPath();
    g.arc(bx, by, 2.4, 0, Math.PI * 2);
    g.fill();
  }
}

// A wall clock: brass ring, twelve ticks, two hands. He keeps a lot of them, all a little wrong.
function wallClock(g, x, y, rad, r) {
  outlined(g, '#1a150e', () => g.arc(x, y, rad + 4, 0, Math.PI * 2), 2);
  g.strokeStyle = BRASS[1];
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(236,224,196,.75)';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    g.fillRect(x + Math.cos(a) * (rad - 6) - 1, y + Math.sin(a) * (rad - 6) - 1, 2, 2);
  }
  g.strokeStyle = 'rgba(236,224,196,.8)';
  g.lineWidth = 1.6;
  g.beginPath();
  const h = r() * Math.PI * 2;
  const m = r() * Math.PI * 2;
  g.moveTo(x, y);
  g.lineTo(x + Math.cos(h) * rad * 0.5, y + Math.sin(h) * rad * 0.5);
  g.moveTo(x, y);
  g.lineTo(x + Math.cos(m) * rad * 0.8, y + Math.sin(m) * rad * 0.8);
  g.stroke();
}

// The house as a backdrop: a cave he made his home (Adrian, Nov 7: "a house cave", dry, solid rock, like a hero's lair under a mansion).
// The rock stays rock: stalactites, columns, formations, a dry canyon below. What he built is bolted into it: carved niches holding his
// shelves, plans and clocks, girders anchored in the stone, a bank of screens showing his cameras, bulbs strung across, bats in the roof.
function homeBackdrop(g, view, r, left, top, wide, tall) {
  const air = g.createLinearGradient(0, top, 0, top + tall);
  air.addColorStop(0, '#030303');
  air.addColorStop(0.35, '#0e0c0a');
  air.addColorStop(0.7, '#1a1611');
  air.addColorStop(1, '#060505');
  g.fillStyle = air;
  g.fillRect(left, top, wide, tall);
  // Far cave: layers of rock, the further the paler.
  caveHumps(g, r, left, wide, 230, 150, 210, '#16130f');
  // Great columns where a stalactite met a stalagmite, far back in the dark.
  for (let x = left + 120 + r() * 200; x < left + wide; x += 460 + r() * 300) {
    const w = 40 + r() * 50;
    const waist = 0.35 + r() * 0.2;
    const col = g.createLinearGradient(x - w, 0, x + w, 0);
    col.addColorStop(0, '#0b0907');
    col.addColorStop(0.45, '#221d17');
    col.addColorStop(1, '#0b0907');
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x - w, view.t + 20);
    g.quadraticCurveTo(x - w * waist, 260, x - w * 1.2, 470);
    g.lineTo(x + w * 1.2, 470);
    g.quadraticCurveTo(x + w * waist, 260, x + w, view.t + 20);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,214,150,.07)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - w * 0.2, view.t + 40);
    g.quadraticCurveTo(x - w * waist * 0.3, 260, x - w * 0.4, 460);
    g.stroke();
  }
  // The near wall: raw rock with blotches and cracks, warmer low down where his lamps reach.
  const wallTop = view.t + 60;
  g.fillStyle = '#17130f';
  g.beginPath();
  g.moveTo(left, 480);
  for (let x = left; x <= left + wide + 40; x += 40) g.lineTo(x, wallTop + 20 + Math.sin(x * 0.011) * 18 + r() * 14);
  g.lineTo(left + wide + 40, 480);
  g.closePath();
  g.fill();
  for (let i = 0; i < wide / 26; i++) {
    const bx = left + r() * wide;
    const by = wallTop + 30 + r() * (440 - wallTop);
    const s = 8 + r() * 26;
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.28)' : 'rgba(255,220,170,.035)';
    g.beginPath();
    g.moveTo(bx, by - s * 0.5);
    g.lineTo(bx + s, by - s * 0.2);
    g.lineTo(bx + s * 0.7, by + s * 0.5);
    g.lineTo(bx - s * 0.4, by + s * 0.4);
    g.closePath();
    g.fill();
  }
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < wide / 70; i++) {
    let cx = left + r() * wide;
    let cy = wallTop + 40 + r() * 300;
    g.moveTo(cx, cy);
    for (let k = 0; k < 4; k++) g.lineTo((cx += (r() - 0.5) * 30), (cy += 10 + r() * 20));
  }
  g.stroke();
  const warm = g.createLinearGradient(0, wallTop, 0, 470);
  warm.addColorStop(0, 'rgba(255,190,110,0)');
  warm.addColorStop(1, 'rgba(255,190,110,.09)');
  g.fillStyle = warm;
  g.fillRect(left, wallTop, wide, 470 - wallTop);
  // Niches cut into the rock, each framed in steel, each holding one thing of his. One holds the screens, one the plan for the big one.
  let mechDone = false;
  let screensDone = 0;
  // Small and kept in shadow (Adrian, Nov 7: big lit windows didn't belong in a cave).
  const shade = (x, y, w, h) => {
    g.fillStyle = 'rgba(5,4,3,.62)';
    g.fillRect(x - 8, y - 24, w + 16, h + 30);
  };
  for (let x = left + 40 + r() * 60; x < left + wide - 140; x += 260 + r() * 160) {
    const bw = 64 + r() * 30;
    const bt = wallTop + 150 + r() * 40;
    const bb = 400;
    const pick = r();
    if (screensDone < 2 && x > left + 300 + screensDone * wide * 0.45 && pick < 0.35) {
      monitorWall(g, x - 10, bt + 20, bw + 30, Math.min(90, bb - bt - 30), r);
      shade(x - 10, bt + 20, bw + 30, Math.min(90, bb - bt - 30));
      screensDone++;
      continue;
    }
    g.fillStyle = '#0a0806';
    g.beginPath();
    g.moveTo(x, bb);
    g.lineTo(x - 4, bt + 30);
    g.quadraticCurveTo(x + bw / 2, bt - 18 - r() * 12, x + bw + 4, bt + 30);
    g.lineTo(x + bw, bb);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(122,128,134,.4)';
    g.lineWidth = 3;
    g.strokeRect(x + 4, bt + 30, bw - 8, bb - bt - 32);
    g.fillStyle = BRASS[1];
    for (const [px, py] of [[x + 4, bt + 30], [x + bw - 4, bt + 30], [x + 4, bb - 2], [x + bw - 4, bb - 2]]) g.fillRect(px - 2, py - 2, 4, 4);
    if (!mechDone && x > left + wide * 0.25 && pick < 0.6) {
      blueprint(g, x + 12, bt + 36, bw - 24, bb - bt - 50, r, true);
      mechDone = true;
    } else if (pick < 0.55) {
      for (let sy = bt + 70; sy < bb - 10; sy += 40) {
        g.fillStyle = IRON[2];
        g.fillRect(x + 8, sy, bw - 16, 4);
        for (let sx = x + 14; sx < x + bw - 16; sx += 12 + r() * 10) {
          const kind = r();
          g.fillStyle = kind < 0.4 ? 'rgba(201,162,74,.5)' : kind < 0.7 ? 'rgba(120,150,140,.4)' : 'rgba(120,80,46,.6)';
          const hh = 10 + r() * 22;
          if (kind < 0.4) {
            g.beginPath();
            g.arc(sx + 5, sy - 6, 6, 0, Math.PI * 2);
            g.fill();
          } else g.fillRect(sx, sy - hh, 9, hh);
        }
      }
    } else if (pick < 0.8) blueprint(g, x + 12, bt + 40, bw - 24, (bb - bt) * 0.5, r);
    else wallClock(g, x + bw / 2, bt + 70, Math.min(26, bw / 2 - 10), r);
    shade(x, bt, bw, bb - bt);
  }
  // Girders bolted to the roof and slanting down into the far wall, the bolted plate at each end set into rock.
  for (let x = left + 200 + r() * 200; x < left + wide; x += 520 + r() * 260) {
    const y0 = view.t + 46;
    const len = 160 + r() * 80;
    const dir = r() < 0.5 ? -1 : 1;
    g.strokeStyle = '#1e2124';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(x, y0);
    g.lineTo(x + dir * len, y0 + len * 0.55);
    g.stroke();
    g.strokeStyle = 'rgba(201,162,74,.18)';
    g.lineWidth = 1.5;
    g.stroke();
    for (const [px, py] of [[x, y0], [x + dir * len, y0 + len * 0.55]]) {
      g.fillStyle = IRON[1];
      g.fillRect(px - 9, py - 9, 18, 18);
      g.fillStyle = 'rgba(255,230,180,.3)';
      for (const [bx, by] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) g.fillRect(px + bx - 1, py + by - 1, 2, 2);
    }
  }
  // Far gears, dead, half in the dark.
  for (let x = left + 90 + r() * 120; x < left + wide; x += 380 + r() * 300) {
    g.save();
    g.translate(x, wallTop - 20 + r() * 40);
    g.rotate(r() * 6);
    paintGear(g, 30 + r() * 46, BRASS, true);
    g.restore();
  }
  // Stalactites growing down out of the roof rock itself, so none of them hangs in the air (Adrian, Nov 7). Drawn first, so the roof
  // covers their roots.
  for (let x = left + r() * 60; x < left + wide; x += 50 + r() * 90) {
    const long = view.t + 40 - top + 20 + r() * 70;
    const w = 6 + r() * 10;
    const y0 = top;
    const st = g.createLinearGradient(x - w, 0, x + w, 0);
    st.addColorStop(0, '#0a0807');
    st.addColorStop(0.5, '#2a241d');
    st.addColorStop(1, '#0a0807');
    g.fillStyle = st;
    g.beginPath();
    g.moveTo(x - w, y0);
    g.lineTo(x + w, y0);
    g.lineTo(x + 1, y0 + long);
    g.closePath();
    g.fill();
  }
  caveRoof(g, r, left, wide, top, view.t + 40);
  // Bats asleep, hanging from the roof's edge.
  for (let x = left + 80 + r() * 200; x < left + wide; x += 260 + r() * 340) {
    for (let k = 0; k < 2 + Math.floor(r() * 3); k++) drawBat(g, x + k * 14 + r() * 6, view.t + 42, 0.7, 0, true);
  }
  // Bulbs strung across the cave from girder to girder: the warm light the whole place is lit by.
  for (let x = left - 40; x < left + wide; x += 200 + r() * 100) {
    const span = 170 + r() * 120;
    bulbString(g, x, x + span, view.t + 70 + r() * 40, 18 + r() * 16, top);
  }
  for (let x = left + 150 + r() * 100; x < left + wide; x += 380 + r() * 200) lampLight(g, x, view.t + 120, 470, 0.45 + r() * 0.3);
  // The canyon under it all: dry, deep, and dark, with the tops of rocks far below and a little dust hanging in it.
  const deep = g.createLinearGradient(0, 430, 0, H + SHAKE_ROOM);
  deep.addColorStop(0, 'rgba(6,5,4,0)');
  deep.addColorStop(0.35, 'rgba(6,5,4,.85)');
  deep.addColorStop(1, '#020202');
  g.fillStyle = deep;
  g.fillRect(left, 430, wide, H + SHAKE_ROOM - 430);
  for (let x = left; x < left + wide; x += 60 + r() * 80) {
    const h = 14 + r() * 30;
    g.fillStyle = '#0d0b09';
    g.beginPath();
    g.moveTo(x, H + SHAKE_ROOM);
    g.lineTo(x + 10 + r() * 20, H - h);
    g.lineTo(x + 40 + r() * 30, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }
  const dust = g.createLinearGradient(0, 470, 0, 530);
  dust.addColorStop(0, 'rgba(200,170,130,0)');
  dust.addColorStop(0.5, 'rgba(200,170,130,.05)');
  dust.addColorStop(1, 'rgba(200,170,130,0)');
  g.fillStyle = dust;
  g.fillRect(left, 470, wide, 60);
}

// The bank of screens he watches you on: a steel rack bolted to the rock, six screens showing grainy camera views of his own house.
function monitorWall(g, x, y, w, h, r) {
  const glow = g.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.8);
  glow.addColorStop(0, 'rgba(150,200,210,.16)');
  glow.addColorStop(1, 'rgba(150,200,210,0)');
  g.fillStyle = glow;
  g.fillRect(x - w * 0.3, y - h * 0.4, w * 1.6, h * 1.8);
  g.fillStyle = '#111315';
  g.fillRect(x, y, w, h);
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.strokeRect(x, y, w, h);
  const cols = 3;
  const rows = 2;
  const sw = (w - 16) / cols;
  const sh = (h - 30) / rows;
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < rows; k++) {
      const sx = x + 6 + c * (sw + 2);
      const sy = y + 6 + k * (sh + 2);
      g.fillStyle = '#0c1a1e';
      g.fillRect(sx, sy, sw, sh);
      // A camera's view: a floor line, a wall, sometimes a dog or a shape.
      g.strokeStyle = 'rgba(160,214,224,.55)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(sx + 2, sy + sh * 0.72);
      g.lineTo(sx + sw - 2, sy + sh * (0.62 + r() * 0.2));
      g.moveTo(sx + sw * (0.2 + r() * 0.5), sy + 3);
      g.lineTo(sx + sw * (0.25 + r() * 0.5), sy + sh * 0.68);
      g.stroke();
      if (r() < 0.5) {
        g.fillStyle = 'rgba(160,214,224,.5)';
        g.fillRect(sx + sw * (0.3 + r() * 0.4), sy + sh * 0.5, 6, sh * 0.18);
      }
      g.fillStyle = 'rgba(160,214,224,.08)';
      for (let ly = sy + 1; ly < sy + sh; ly += 3) g.fillRect(sx, ly, sw, 1);
      g.fillStyle = '#ff5a3a';
      g.fillRect(sx + sw - 6, sy + 3, 3, 3);
    }
  }
  // A desk under it, and his chair.
  g.fillStyle = IRON[1];
  g.fillRect(x - 6, y + h - 18, w + 12, 6);
  g.fillStyle = '#2a2218';
  g.fillRect(x + w / 2 - 12, y + h - 12, 24, 30);
}

// His floors: a mesa of solid cave rock rising from the canyon, with a steel deck he laid into its top. A shelf with another floor under it
// is a slab of rock bolted to two iron posts standing on that floor, so nothing floats (Adrian, Nov 7).
function homeFloor(g, pl, r, shelf) {
  const { x, y, w } = pl;
  const bottom = H + SHAKE_ROOM + 10;
  const rock = g.createLinearGradient(0, y, 0, shelf ? y + 46 : bottom);
  rock.addColorStop(0, '#3a332b');
  rock.addColorStop(0.3, '#241f19');
  rock.addColorStop(1, '#0b0908');
  if (shelf) {
    for (const px of [x + 22, x + w - 22]) {
      outlined(g, IRON[1], () => g.rect(px - 4, y + 18, 8, shelf - y - 18), 1.8);
      g.fillStyle = BRASS[1];
      g.fillRect(px - 6, shelf - 6, 12, 6);
    }
    outlined(g, rock, () => {
      g.moveTo(x, y + 6);
      g.lineTo(x + w, y + 6);
      const n = Math.max(3, Math.round(w / 34));
      for (let i = n; i >= 0; i--) g.lineTo(x + (w * i) / n, y + 22 + (i % 2 ? 14 + r() * 12 : 2 + r() * 6));
      g.closePath();
    }, 2);
  } else {
    // The mesa widens as it goes down, with a ragged face.
    outlined(g, rock, () => {
      g.moveTo(x, y + 6);
      g.lineTo(x + w, y + 6);
      let px = x + w;
      for (let py = y + 20; py < bottom; py += 22) g.lineTo((px = Math.min(x + w + 22, px + r() * 6 - 1.5)), py);
      g.lineTo(px, bottom);
      px = x;
      const left = [];
      for (let py = y + 20; py < bottom; py += 22) left.push([(px = Math.max(x - 22, px - r() * 6 + 1.5)), py]);
      g.lineTo(left[left.length - 1][0], bottom);
      for (let i = left.length - 1; i >= 0; i--) g.lineTo(...left[i]);
      g.closePath();
    }, 2);
    // Strata, cracks and a few warm highlights from his lamps.
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let py = y + 30 + r() * 10; py < bottom - 10; py += 22 + r() * 18) {
      g.moveTo(x + 4 + r() * 10, py);
      g.lineTo(x + w - 4 - r() * 10, py + (r() - 0.5) * 8);
    }
    for (let i = 0; i < w / 60; i++) {
      let cx = x + 10 + r() * (w - 20);
      let cy = y + 20;
      g.moveTo(cx, cy);
      for (let k = 0; k < 4; k++) g.lineTo((cx += (r() - 0.5) * 14), (cy += 10 + r() * 14));
    }
    g.stroke();
    g.fillStyle = 'rgba(255,214,150,.06)';
    for (let i = 0; i < w / 40; i++) g.fillRect(x + r() * w, y + 18 + r() * 60, 6 + r() * 14, 2);
    // His anchors in the face: a bolted plate and a cable running down into the dark.
    const ax = x + 20 + r() * Math.max(10, w - 40);
    outlined(g, IRON[1], () => g.rect(ax - 7, y + 20, 14, 12), 1.6);
    g.strokeStyle = '#0a0806';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(ax, y + 32);
    g.bezierCurveTo(ax + 8, y + 80, ax - 6, y + 140, ax + 4, bottom);
    g.stroke();
  }
  // The deck: steel tread plate set into the rock, a brass nosing along the front, bolts.
  const deck = g.createLinearGradient(0, y - 1, 0, y + 10);
  deck.addColorStop(0, IRON[0]);
  deck.addColorStop(0.5, IRON[1]);
  deck.addColorStop(1, IRON[2]);
  outlined(g, deck, () => g.roundRect(x - 1, y - 1, w + 2, 10, 2), 2);
  g.fillStyle = 'rgba(255,240,210,.28)';
  g.fillRect(x + 2, y, w - 4, 1.3);
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (let px = x + 6; px < x + w - 6; px += 9) {
    g.fillRect(px, y + 3, 3, 1);
    g.fillRect(px + 4, y + 5, 3, 1);
  }
  g.fillStyle = BRASS[0];
  g.fillRect(x, y + 7, w, 2);
  g.fillStyle = BRASS[2];
  g.fillRect(x, y + 9, w, 1);
}
// shelf: the y of the floor its posts stand on, or 0 for a whole mesa.
const homeFloorSprite = (pl, shelf) =>
  sprite(`hfloor${pl.x},${pl.y},${pl.w},${shelf}`, [pl.x - 30, pl.y - 4, pl.w + 60, shelf ? shelf - pl.y + 8 : H + SHAKE_ROOM + 16 - pl.y], (g) => homeFloor(g, pl, seeded((pl.x + 1000) * 23 + pl.y), shelf));

// The Hush's floors as world sprites, for the start of Area 12. The backdrop's picture drifts as you walk; these can't.
const hushStructureSprite = (t, top = camT(t)) => latestSprite('hushworld', `hushworld${top}`, [-40, top, 1040, LAVA_Y + 40 - top], (g) => hushStructure(g, seeded(4217 + 9 * 991), top + 40, MAPS[9].platforms, false));

// His doors: a steel leaf in a riveted frame, the lock on its face. It slides up into the frame's head once cracked.
const VAULT_W = 64;
const VAULT_H = GATE_H + 18;
// Dec 1 (Adrian: the vault door at the entrance, upgrade it): the frame with bevelled posts, rivets, gold and black chevrons at the
// foot, base plates bolted down, a riveted head with his engraved brass plate and a red warning lamp in a cage on top; the doorway's
// depth in shadow either side of the leaf. Same size as before (the walls are the game's).
const lingrad = (g, x0, y0, x1, y1, stops) => {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
};
const rivet = (g, x, y, r = 1.6) => {
  g.fillStyle = '#0c0d0f';
  g.beginPath();
  g.arc(x + 0.4, y + 0.5, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#6a6f76';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,244,226,.6)';
  g.fillRect(x - r * 0.5, y - r * 0.6, r * 0.6, r * 0.5);
};
function vaultFrame(g, kind) {
  const half = VAULT_W / 2 + 14;
  const H = VAULT_H;
  // The doorway's depth either side of the leaf.
  for (const d of [-1, 1]) {
    const x0 = d < 0 ? -half + 8 : VAULT_W / 2;
    g.fillStyle = lingrad(g, x0, 0, x0 + 6, 0, d < 0 ? [[0, '#050506'], [1, '#18191c']] : [[0, '#18191c'], [1, '#050506']]);
    g.fillRect(x0, -H, 6, H);
  }
  for (const d of [-1, 1]) {
    const x = d * half;
    outlined(g, lingrad(g, x - 8, 0, x + 8, 0, [[0, '#17181b'], [0.28, '#62676e'], [0.5, '#3c4046'], [1, '#121315']]), () => g.rect(x - 8, -H - 2, 16, H + 2), 2.4);
    g.fillStyle = 'rgba(255,240,220,.22)';
    g.fillRect(x - 6.5, -H, 1, H - 30);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x + 5.5, -H, 1.2, H - 30);
    for (let y = -H + 10; y < -36; y += 18) rivet(g, x, y);
    // Chevrons at the foot, gold and black.
    g.save();
    g.beginPath();
    g.rect(x - 7, -32, 14, 28);
    g.clip();
    g.fillStyle = BRASS[1];
    g.fillRect(x - 7, -32, 14, 28);
    g.fillStyle = '#0d0d0e';
    for (let k = -4; k < 6; k++) {
      g.beginPath();
      g.moveTo(x - 8, -32 + k * 8);
      g.lineTo(x + 8, -32 + k * 8 + 10);
      g.lineTo(x + 8, -32 + k * 8 + 14);
      g.lineTo(x - 8, -32 + k * 8 + 4);
      g.closePath();
      g.fill();
    }
    g.fillStyle = 'rgba(255,240,200,.18)';
    g.fillRect(x - 7, -32, 14, 1);
    g.restore();
    // Its base plate, bolted down.
    outlined(g, lingrad(g, 0, -5, 0, 0, [[0, '#4a4e54'], [1, '#141517']]), () => g.rect(x - 12, -5, 24, 5), 1.6);
    rivet(g, x - 8.5, -2.5, 1.3);
    rivet(g, x + 8.5, -2.5, 1.3);
  }
  // The head: riveted, lit along its top, a lip over the leaf.
  outlined(g, lingrad(g, 0, -H - 26, 0, -H + 2, [[0, '#5a5f66'], [0.15, '#3a3e44'], [0.8, '#1e2023'], [1, '#0e0f11']]), () => g.rect(-half - 6, -H - 26, half * 2 + 12, 28), 2.4);
  g.fillStyle = 'rgba(255,240,220,.3)';
  g.fillRect(-half - 4, -H - 24.5, half * 2 + 8, 1);
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.fillRect(-half - 4, -H - 1, half * 2 + 8, 2);
  for (let x = -half; x <= half; x += 13) {
    if (Math.abs(x) < 32) continue;
    rivet(g, x, -H - 19, 1.4);
    rivet(g, x, -H - 7, 1.4);
  }
  // His plate: brass, bevelled, four screws, the words cut in.
  outlined(g, lingrad(g, 0, -H - 19, 0, -H - 6, [[0, BRASS[0]], [0.45, BRASS[1]], [1, BRASS[2]]]), () => g.rect(-29, -H - 19, 58, 13), 1.6);
  g.fillStyle = 'rgba(255,250,220,.5)';
  g.fillRect(-28, -H - 18, 56, 0.8);
  for (const [sx, sy] of [[-26, -H - 16.5], [26, -H - 16.5], [-26, -H - 8.5], [26, -H - 8.5]]) {
    g.fillStyle = BRASS[2];
    g.beginPath();
    g.arc(sx, sy, 1, 0, Math.PI * 2);
    g.fill();
  }
  g.font = '700 8px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const words = kind === 'rings' ? 'W. — BACK' : 'W. — PRIVATE';
  g.fillStyle = 'rgba(255,246,210,.55)';
  g.fillText(words, 0, -H - 11.9);
  g.fillStyle = '#2a1c08';
  g.fillText(words, 0, -H - 12.5);
  // His warning lamp on top, red like his cameras, in its cage.
  outlined(g, '#16171a', () => g.rect(-8, -H - 31, 16, 5), 1.6);
  const dome = g.createRadialGradient(-1.5, -H - 36, 0.5, 0, -H - 33, 7);
  dome.addColorStop(0, '#ffd2c4');
  dome.addColorStop(0.35, '#ff4a32');
  dome.addColorStop(1, '#6a0a06');
  g.fillStyle = dome;
  g.beginPath();
  g.arc(0, -H - 31, 6, Math.PI, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = '#0c0c0d';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, -H - 31, 6.6, Math.PI, 0);
  for (const a of [0.3, 0.5, 0.7]) {
    g.moveTo(0, -H - 37.6);
    g.lineTo(Math.cos(Math.PI * (1 + a)) * 6.6 * (a === 0.5 ? 0 : 1), -H - 31 + Math.sin(Math.PI * (1 + a)) * 6.6);
  }
  g.stroke();
}
// The leaf: a steel slab lit down its left third, a raised plate inset on it, three hinge knuckles on the left, a bolt bar on the
// right, the lock on its face (his rings in a bevelled dial with a ring of ticks, or the window onto his gears), a spoked handle with
// brass knobs, a tread plate at the foot, a scuff or two where hands go.
function vaultLeaf(g, kind) {
  const w = VAULT_W;
  const H = VAULT_H;
  outlined(g, lingrad(g, -w / 2, 0, w / 2, 0, [[0, '#1c1e21'], [0.16, '#4e5359'], [0.36, '#72787f'], [0.62, '#454a50'], [1, '#18191c']]), () => g.rect(-w / 2, -H, w, H), 2.4);
  // A broad sheen across it.
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.beginPath();
  g.moveTo(-w / 2, -H * 0.7);
  g.lineTo(w / 2, -H * 0.95);
  g.lineTo(w / 2, -H * 0.82);
  g.lineTo(-w / 2, -H * 0.57);
  g.closePath();
  g.fill();
  // The raised plate: lit top and left, dark bottom and right.
  const px0 = -w / 2 + 9;
  const px1 = w / 2 - 12;
  const py0 = -H + 10;
  const py1 = -22;
  g.fillStyle = lingrad(g, px0, 0, px1, 0, [[0, '#3e4248'], [0.3, '#62676e'], [1, '#2a2d31']]);
  g.fillRect(px0, py0, px1 - px0, py1 - py0);
  g.fillStyle = 'rgba(255,244,226,.32)';
  g.fillRect(px0, py0, px1 - px0, 1);
  g.fillRect(px0, py0, 1, py1 - py0);
  g.fillStyle = 'rgba(0,0,0,.6)';
  g.fillRect(px0, py1 - 1.2, px1 - px0, 1.2);
  g.fillRect(px1 - 1.2, py0, 1.2, py1 - py0);
  for (const y of [py0 + 5, py1 - 5]) for (let x = px0 + 5; x < px1 - 2; x += 9) rivet(g, x, y, 1.2);
  // Hinge knuckles, a pin cap on each.
  for (const y of [-H * 0.86, -H * 0.5, -H * 0.14]) {
    outlined(g, lingrad(g, -w / 2 - 2, 0, -w / 2 + 6, 0, [[0, '#121315'], [0.45, '#8a9096'], [1, '#202226']]), () => g.rect(-w / 2 - 2, y - 12, 8, 24), 1.6);
    g.fillStyle = '#9aa0a6';
    g.fillRect(-w / 2 - 2, y - 14, 7, 2);
    g.fillRect(-w / 2 - 2, y + 12, 7, 2);
  }
  // The bolt bar down the latch side, its bolt heads.
  g.fillStyle = '#0e0f11';
  g.fillRect(w / 2 - 9, -H + 14, 5, H - 34);
  for (let k = 0; k < 4; k++) {
    const y = -H + 34 + k * ((H - 70) / 3);
    const bolt = g.createRadialGradient(w / 2 - 7.5, y - 1.5, 0.5, w / 2 - 6.5, y, 4);
    bolt.addColorStop(0, '#f2f4f4');
    bolt.addColorStop(0.5, '#9ca2a8');
    bolt.addColorStop(1, '#3a3e44');
    g.fillStyle = bolt;
    g.beginPath();
    g.arc(w / 2 - 6.5, y, 3.6, 0, Math.PI * 2);
    g.fill();
  }
  const cy = -H * 0.52;
  const cx = -2;
  if (kind === 'rings') {
    // The dial's bezel and its ticks.
    const bez = g.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, 32);
    bez.addColorStop(0, '#9aa0a6');
    bez.addColorStop(0.7, '#4a4e54');
    bez.addColorStop(1, '#1a1c1f');
    outlined(g, bez, () => g.arc(cx, cy, 31, 0, Math.PI * 2), 2);
    g.fillStyle = '#0c0d0f';
    g.beginPath();
    g.arc(cx, cy, 27.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,241,184,.75)';
    for (let k = 0; k < 30; k++) {
      const a = (k / 30) * Math.PI * 2;
      const long = k % 5 === 0;
      g.lineWidth = long ? 1.4 : 0.8;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 30.5, cy + Math.sin(a) * 30.5);
      g.lineTo(cx + Math.cos(a) * (long ? 27 : 28.6), cy + Math.sin(a) * (long ? 27 : 28.6));
      g.stroke();
    }
    // His three rings, each domed brass, a groove in it, its cream mark.
    for (const [rad, c0, c1] of [[25, '#e8c470', '#7a5a22'], [17.5, '#d8b25a', '#6a4c1c'], [10, '#c9a24a', '#5a3e16']]) {
      const f = g.createRadialGradient(cx - rad * 0.4, cy - rad * 0.45, rad * 0.1, cx, cy, rad);
      f.addColorStop(0, c0);
      f.addColorStop(1, c1);
      outlined(g, f, () => g.arc(cx, cy, rad, 0, Math.PI * 2), 2);
      g.strokeStyle = 'rgba(0,0,0,.35)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx, cy, rad - 3, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = CREAM;
      g.fillRect(cx - 1.5, cy - rad + 1, 3, 5);
    }
    g.fillStyle = '#2a2d31';
    g.beginPath();
    g.arc(cx, cy, 3.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fillRect(cx - 1.6, cy - 1.8, 1.2, 1.2);
    g.fillStyle = GOLD;
    g.beginPath();
    g.moveTo(cx - 5, cy - 38);
    g.lineTo(cx + 5, cy - 38);
    g.lineTo(cx, cy - 32);
    g.closePath();
    g.fill();
  } else {
    // A window onto its gears, a bevelled bezel, the glass's sheen, and the bell up top.
    outlined(g, '#3a3e44', () => g.roundRect(cx - 27, cy - 43, 54, 86, 6), 2);
    outlined(g, '#0e0c09', () => g.roundRect(cx - 23, cy - 39, 46, 78, 4), 1.6);
    for (const [gx, gy, gr] of [[-10, cy - 22, 12], [8, cy - 6, 10], [-6, cy + 18, 14], [12, cy + 26, 7]]) {
      g.save();
      g.translate(gx + cx, gy);
      paintGear(g, gr, BRASS);
      g.restore();
    }
    g.fillStyle = 'rgba(220,232,240,.12)';
    g.beginPath();
    g.moveTo(cx - 22, cy - 10);
    g.lineTo(cx + 2, cy - 38);
    g.lineTo(cx + 12, cy - 38);
    g.lineTo(cx - 22, cy + 2);
    g.closePath();
    g.fill();
    outlined(g, BRASS[1], () => {
      g.moveTo(cx - 8, cy - 52);
      g.quadraticCurveTo(cx - 8, cy - 64, cx, cy - 64);
      g.quadraticCurveTo(cx + 8, cy - 64, cx + 8, cy - 52);
      g.closePath();
    }, 1.6);
  }
  // The handle: three bars through a domed hub, a brass knob on each end, its shadow on the plate.
  const hy = -H * 0.24;
  for (const [ox, oy, col, lw] of [[1.5, 2, 'rgba(0,0,0,.45)', 4], [0, 0, INK, 4.4], [0, 0, BRASS[1], 2.6]]) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI + 0.3;
      g.moveTo(cx + ox + Math.cos(a) * 16, hy + oy + Math.sin(a) * 16);
      g.lineTo(cx + ox - Math.cos(a) * 16, hy + oy - Math.sin(a) * 16);
    }
    g.stroke();
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 3) * Math.PI + 0.3;
    const kx = cx + Math.cos(a) * 17;
    const ky = hy + Math.sin(a) * 17;
    const knob = g.createRadialGradient(kx - 1.2, ky - 1.2, 0.3, kx, ky, 3.6);
    knob.addColorStop(0, BRASS[0]);
    knob.addColorStop(1, BRASS[2]);
    outlined(g, knob, () => g.arc(kx, ky, 3.4, 0, Math.PI * 2), 1.4);
  }
  const hub = g.createRadialGradient(cx - 2, hy - 2, 0.5, cx, hy, 7);
  hub.addColorStop(0, BRASS[0]);
  hub.addColorStop(0.6, BRASS[1]);
  hub.addColorStop(1, BRASS[2]);
  outlined(g, hub, () => g.arc(cx, hy, 6.5, 0, Math.PI * 2), 1.8);
  // Scuffs where hands go.
  g.strokeStyle = 'rgba(255,244,226,.16)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const [x0, y0, x1, y1] of [[cx + 14, hy - 10, cx + 22, hy - 13], [cx - 20, hy + 6, cx - 13, hy + 3], [cx + 12, hy + 14, cx + 19, hy + 12]]) {
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
  }
  g.stroke();
  // The tread plate at its foot.
  g.fillStyle = lingrad(g, 0, -20, 0, -2, [[0, '#4a4e54'], [1, '#1a1c1f']]);
  g.fillRect(-w / 2 + 3, -19, w - 6, 17);
  g.fillStyle = 'rgba(255,244,226,.22)';
  for (let y = -16, row = 0; y < -3; y += 4, row++) {
    for (let x = -w / 2 + 6 + (row % 2) * 3; x < w / 2 - 5; x += 6) {
      g.save();
      g.translate(x, y);
      g.rotate(row % 2 ? 0.7 : -0.7);
      g.fillRect(-1.6, -0.5, 3.2, 1);
      g.restore();
    }
  }
}
const vaultFrameSprite = (kind) => sprite(`vaultframe${kind}`, [-VAULT_W / 2 - 30, -VAULT_H - 42, VAULT_W + 60, VAULT_H + 46], (g) => vaultFrame(g, kind));
const vaultLeafSprite = (kind) => sprite(`vaultleaf${kind}`, [-VAULT_W / 2 - 3, -VAULT_H - 3, VAULT_W + 6, VAULT_H + 6], (g) => vaultLeaf(g, kind));

// A camera hung from the roof: a rod, a swivel, a body with a lens. Drawn pointing right; turned to where it looks.
const cameraSprite = (broken) =>
  sprite(`camera${broken}`, [-14, -12, 44, 24], (g) => {
    outlined(g, IRON[1], () => g.roundRect(-10, -8, 28, 16, 3), 2);
    g.fillStyle = 'rgba(255,230,180,.25)';
    g.fillRect(-8, -6, 24, 2);
    outlined(g, '#151618', () => g.rect(18, -6, 8, 12), 2);
    outlined(g, broken ? '#2a2c2e' : '#9ad6e6', () => g.arc(26, 0, 4.2, 0, Math.PI * 2), 1.6);
    if (broken) {
      g.strokeStyle = 'rgba(236,240,240,.7)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(23, -3);
      g.lineTo(28, 2);
      g.moveTo(27, -3);
      g.lineTo(24, 3);
      g.stroke();
    } else {
      g.fillStyle = '#ff5a3a';
      g.beginPath();
      g.arc(-5, -3, 1.6, 0, Math.PI * 2);
      g.fill();
    }
  });
const searchlightSprite = () =>
  sprite('searchlight', [-16, -14, 46, 28], (g) => {
    outlined(g, IRON[1], () => {
      g.moveTo(-12, -9);
      g.lineTo(16, -12);
      g.lineTo(16, 12);
      g.lineTo(-12, 9);
      g.closePath();
    }, 2);
    outlined(g, BRASS[1], () => g.rect(16, -13, 6, 26), 2);
    outlined(g, '#fff0c4', () => g.ellipse(23, 0, 3, 11, 0, 0, Math.PI * 2), 1.4);
  });

const beamBoxSprite = () =>
  sprite('beambox', [-10, -8, 20, 16], (g) => {
    outlined(g, IRON[1], () => g.roundRect(-8, -6, 16, 12, 2), 2);
    g.fillStyle = BRASS[1];
    g.fillRect(-8, -1, 16, 2);
  });

// A watcher's cone, flat and faint. Red while it can see you.
function cone(g, x, y, a, reach, sees) {
  g.fillStyle = sees ? 'rgba(255,72,48,.3)' : 'rgba(255,226,160,.11)';
  g.beginPath();
  g.moveTo(x, y);
  g.arc(x, y, reach, a - WATCH_HALF, a + WATCH_HALF);
  g.closePath();
  g.fill();
}

// Steps cut into the rock between two of his floors, each with the same steel tread and brass nosing as his decks.
function stoneStairs(g, s, r) {
  // The steps between the two floors (two for a 75 rise), each 25 up.
  const n = Math.round((s.y - s.to) / 25) - 1;
  const sw = s.w / n;
  // Rising to the left: the same stairs, mirrored about their middle.
  if (s.dir < 0) {
    g.save();
    g.translate(s.x * 2 + s.w, 0);
    g.scale(-1, 1);
  }
  const rock = g.createLinearGradient(0, s.to, 0, H + SHAKE_ROOM);
  rock.addColorStop(0, '#3a332b');
  rock.addColorStop(0.3, '#241f19');
  rock.addColorStop(1, '#0b0908');
  outlined(g, rock, () => {
    g.moveTo(s.x, H + SHAKE_ROOM + 10);
    for (let k = 1; k <= n; k++) {
      g.lineTo(s.x + sw * (k - 1), s.y - 25 * k);
      g.lineTo(s.x + sw * k, s.y - 25 * k);
    }
    g.lineTo(s.x + s.w, s.to + 6);
    g.lineTo(s.x + s.w + 6, H + SHAKE_ROOM + 10);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(0,0,0,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let py = s.y + 20; py < H; py += 24 + r() * 14) {
    g.moveTo(s.x, py);
    g.lineTo(s.x + s.w, py + (r() - 0.5) * 6);
  }
  g.stroke();
  for (let k = 1; k <= n; k++) {
    const x = s.x + sw * (k - 1);
    const y = s.y - 25 * k;
    outlined(g, IRON[1], () => g.roundRect(x - 1, y - 1, sw + 2, 8, 2), 1.6);
    g.fillStyle = BRASS[0];
    g.fillRect(x, y + 5, sw, 2);
  }
  if (s.dir < 0) g.restore();
}
const stairSprite = (s) => sprite(`stairs${s.x},${s.y}`, [s.x - 10, s.to - 6, s.w + 20, H + SHAKE_ROOM + 20 - s.to], (g) => stoneStairs(g, s, seeded((s.x + 1000) * 31 + s.y)));

// Everything in his house that watches you, and his doors.
// roof: where the roof rock is, so everything hanging from it reaches it.
function drawHouse(g, road, camp, l, right, now, roof) {
  const sv = camp?.sv;
  for (const s of road.stairs ?? []) if (s.x + s.w > l && s.x < right) stamp(g, stairSprite(s));
  // Each big gear turns on an axle held by a steel arm from the roof, so none of them hangs in the air.
  for (const gear of road.gears ?? []) {
    if (gear.x + gear.r < l || gear.x - gear.r > right) continue;
    g.fillStyle = IRON[2];
    g.fillRect(gear.x - 4, roof, 8, gear.y - roof);
    g.fillStyle = 'rgba(255,230,180,.18)';
    g.fillRect(gear.x - 4, roof, 1.5, gear.y - roof);
    g.fillStyle = IRON[1];
    g.fillRect(gear.x - 9, roof - 4, 18, 7);
    outlined(g, BRASS[1], () => g.arc(gear.x, gear.y, Math.max(6, gear.r * 0.12), 0, Math.PI * 2), 2);
  }
  // Now and then a bat leaves the roof and crosses the cave, high up.
  const every = 12000;
  const u = (now % every) / 3800;
  if (u < 1) {
    const lap = Math.floor(now / every);
    const dir = lap % 2 ? -1 : 1;
    const span = right - l;
    drawBat(g, dir > 0 ? l + span * u : right - span * u, roof + 50 + (lap % 3) * 24 + Math.sin(u * 22) * 7, 0.9, Math.abs(Math.sin(now * 0.03)));
  }
  (road.vaults ?? []).forEach((v, i) => {
    if (v.x + 80 < l || v.x - 80 > right) return;
    const u = Math.min(1, (sv?.v[i] ?? 0) / VAULT_STEPS);
    g.save();
    g.beginPath();
    g.rect(v.x - VAULT_W, v.y - VAULT_H - 4, VAULT_W * 2, VAULT_H + 6);
    g.clip();
    stamp(g, vaultLeafSprite(v.kind), v.x, v.y - (u * u * (3 - 2 * u)) * (VAULT_H + 4));
    g.restore();
    stamp(g, vaultFrameSprite(v.kind), v.x, v.y);
  });
  (road.beams ?? []).forEach((b, i) => {
    const [x, on] = sv?.b[i] ?? [b.x, 1];
    const lo = b.to !== undefined ? b.x : x;
    const hi = b.to ?? x;
    if (hi + 20 < l || lo - 20 > right) return;
    if (b.to !== undefined) {
      // The track it slides on, roof and floor.
      g.fillStyle = IRON[2];
      g.fillRect(lo - 10, b.y - BEAM_H - 3, hi - lo + 20, 4);
      g.fillRect(lo - 10, b.y - 3, hi - lo + 20, 3);
    }
    if (on) {
      const flick = 0.85 + Math.sin(now / 37 + i) * 0.15;
      g.fillStyle = `rgba(255,60,40,${(0.16 * flick).toFixed(3)})`;
      g.fillRect(x - 5, b.y - BEAM_H, 10, BEAM_H);
      g.fillStyle = `rgba(255,96,70,${(0.9 * flick).toFixed(3)})`;
      g.fillRect(x - 1, b.y - BEAM_H, 2, BEAM_H);
    }
    g.globalAlpha = on ? 1 : 0.6;
    stamp(g, beamBoxSprite(), x, b.y - BEAM_H);
    stamp(g, beamBoxSprite(), x, b.y - 4);
    g.globalAlpha = 1;
  });
  // Area 16's factory draws its own cameras (homeart.js).
  if (!road.factory) (road.watch ?? []).forEach((w, i) => {
    const [x, a, , sees] = sv?.w[i] ?? [w.x, w.a, 0, 0];
    if (w.rail && (w.rail.to < l - 40 || w.x > right + 40)) return;
    if (!w.rail && (x + w.reach < l || x - w.reach > right)) return;
    if (w.rail) {
      // The rail, hung from the roof on brackets.
      g.strokeStyle = IRON[2];
      g.lineWidth = 3;
      g.beginPath();
      for (let hx = w.x - 10; hx < w.rail.to + 20; hx += 170) {
        g.moveTo(hx, roof);
        g.lineTo(hx, w.y - 16);
      }
      g.stroke();
      g.fillStyle = IRON[2];
      g.fillRect(w.x - 20, w.y - 18, w.rail.to - w.x + 40, 5);
      g.fillStyle = 'rgba(255,230,180,.2)';
      for (let rx = w.x - 16; rx < w.rail.to + 20; rx += 40) g.fillRect(rx, w.y - 17, 3, 3);
    } else {
      // A rod up into the roof, with a bolted plate where it meets the rock.
      g.strokeStyle = IRON[2];
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, w.y - 8);
      g.lineTo(x, roof);
      g.stroke();
      g.fillStyle = IRON[1];
      g.fillRect(x - 7, roof - 4, 14, 6);
    }
    cone(g, x, w.y, a, w.reach, sees);
    g.save();
    g.translate(x, w.y);
    g.rotate(a);
    stamp(g, w.rail ? searchlightSprite() : cameraSprite(false));
    g.restore();
  });
}

// ---------- His things (props, drawn at the floor) ----------

function paintSpeaker(g) {
  outlined(g, IRON[1], () => g.rect(-3, -112, 6, 112), 1.8);
  outlined(g, IRON[2], () => g.roundRect(-12, -4, 24, 6, 2), 1.8);
  outlined(g, '#2a2218', () => g.roundRect(-9, -86, 18, 22, 3), 1.8);
  g.fillStyle = '#ff5a3a';
  g.fillRect(-4, -80, 3, 3);
  // The horn, turned to the road.
  const horn = g.createLinearGradient(-26, -140, 10, -110);
  horn.addColorStop(0, BRASS[0]);
  horn.addColorStop(1, BRASS[2]);
  outlined(g, horn, () => {
    g.moveTo(2, -118);
    g.lineTo(-24, -146);
    g.quadraticCurveTo(-30, -128, -20, -108);
    g.lineTo(2, -110);
    g.closePath();
  }, 2);
  g.fillStyle = '#120d06';
  g.beginPath();
  g.ellipse(-22, -127, 4, 18, 0.55, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#0a0806';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, -110);
  g.bezierCurveTo(14, -90, 18, -40, 8, 0);
  g.stroke();
}

function paintShelf(g) {
  for (const x of [-54, 50]) outlined(g, IRON[1], () => g.rect(x, -146, 5, 146), 1.6);
  const r = seeded(811);
  for (let y = -138; y < 0; y += 34) {
    outlined(g, OAK[1], () => g.rect(-56, y, 112, 5), 1.6);
    for (let x = -48; x < 44; ) {
      const k = r();
      const w = 8 + r() * 14;
      const h = 10 + r() * 18;
      if (k < 0.3) {
        // A jar of bolts.
        outlined(g, 'rgba(150,180,170,.55)', () => g.roundRect(x, y - h, w, h, 2), 1.2);
        g.fillStyle = BRASS[2];
        g.fillRect(x + 1, y - h - 2, w - 2, 3);
      } else if (k < 0.55) {
        // Books, spines out.
        for (let b = 0; b < 3; b++) outlined(g, ['#5a2a1a', '#2a3a2a', '#3a2a14'][b], () => g.rect(x + b * 4, y - h, 4, h), 1);
      } else if (k < 0.8) {
        g.save();
        g.translate(x + w / 2, y - w / 2);
        paintGear(g, w / 2, BRASS);
        g.restore();
      } else outlined(g, '#1e1a14', () => g.rect(x, y - h, w, h), 1.4);
      x += w + 4 + r() * 6;
    }
  }
}

// His car, half built: a long bonnet open on a bare engine, one wheel on and one leaning against the jack, panels in primer with only the doors
// painted his dark red, a brass lamp, and a hoist chain coming down from above.
function paintCar(g) {
  // His turntable: a brass disc let into the deck, so he can spin the car round to work on either side.
  outlined(g, IRON[2], () => g.ellipse(-10, -2, 158, 9, 0, 0, Math.PI * 2), 2);
  outlined(g, BRASS[1], () => g.ellipse(-10, -4, 150, 7, 0, 0, Math.PI * 2), 1.8);
  g.strokeStyle = 'rgba(80,56,20,.7)';
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(-10, -4, 112, 5, 0, 0, Math.PI * 2);
  g.moveTo(52, -4);
  g.ellipse(-10, -4, 62, 3, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(255,236,190,.4)';
  g.fillRect(-120, -9, 210, 1.2);
  // The jack stand and the creeper board on the floor.
  outlined(g, IRON[2], () => g.rect(-120, -24, 26, 24), 2);
  outlined(g, IRON[1], () => g.rect(-112, -36, 10, 12), 1.6);
  outlined(g, OAK[1], () => g.roundRect(30, -6, 70, 6, 2), 1.6);
  for (const x of [38, 92]) outlined(g, INK, () => g.arc(x, -1, 2.5, 0, Math.PI * 2), 1);
  // The chassis rail.
  outlined(g, '#2a2c2e', () => g.rect(-128, -46, 250, 10), 2);
  // Body: a long low tourer. Primer grey at the nose, his red on the door.
  const body = g.createLinearGradient(0, -94, 0, -40);
  body.addColorStop(0, '#7a7c7a');
  body.addColorStop(1, '#3e403e');
  outlined(g, body, () => {
    g.moveTo(-132, -48);
    g.lineTo(-132, -70);
    g.quadraticCurveTo(-128, -82, -100, -84);
    g.lineTo(-30, -86);
    g.lineTo(0, -108);
    g.lineTo(56, -110);
    g.lineTo(84, -88);
    g.lineTo(124, -84);
    g.quadraticCurveTo(136, -80, 136, -62);
    g.lineTo(136, -48);
    g.closePath();
  }, 2.2);
  const red = g.createLinearGradient(0, -100, 0, -50);
  red.addColorStop(0, '#8a2a20');
  red.addColorStop(1, '#4a1410');
  outlined(g, red, () => g.rect(-4, -84, 72, 34), 1.8);
  g.fillStyle = 'rgba(255,236,210,.3)';
  g.fillRect(-2, -82, 68, 2);
  outlined(g, BRASS[1], () => g.rect(52, -70, 10, 3), 1);
  // The window, and his steering wheel through it.
  outlined(g, 'rgba(150,180,190,.35)', () => {
    g.moveTo(6, -88);
    g.lineTo(26, -104);
    g.lineTo(52, -105);
    g.lineTo(72, -88);
    g.closePath();
  }, 1.6);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(24, -92, 7, 0, Math.PI * 2);
  g.stroke();
  // The bonnet propped open over a bare engine: block, rocker covers, pipes.
  outlined(g, '#5a5c5a', () => {
    g.moveTo(-100, -86);
    g.lineTo(-118, -128);
    g.lineTo(-36, -118);
    g.lineTo(-32, -88);
    g.closePath();
  }, 2);
  outlined(g, IRON[1], () => g.rect(-112, -128, 3, 44), 1);
  outlined(g, '#3a3c40', () => g.roundRect(-96, -100, 54, 20, 3), 2);
  for (let k = 0; k < 4; k++) outlined(g, BRASS[1], () => g.rect(-92 + k * 13, -106, 9, 7), 1.4);
  g.strokeStyle = BRASS[2];
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-44, -94);
  g.bezierCurveTo(-30, -96, -26, -74, -10, -72);
  g.stroke();
  // A brass headlamp, the grille.
  outlined(g, BRASS[1], () => g.arc(-130, -68, 9, 0, Math.PI * 2), 2);
  outlined(g, '#fff0c4', () => g.arc(-131, -68, 5, 0, Math.PI * 2), 1);
  g.fillStyle = INK;
  for (let y = -78; y < -52; y += 5) g.fillRect(-138, y, 6, 2);
  // The wheel that's on, and the one leaning on the jack.
  const wheel = (x, y, tilt) => {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    outlined(g, '#151515', () => g.arc(0, 0, 22, 0, Math.PI * 2), 2.4);
    outlined(g, '#8a8f96', () => g.arc(0, 0, 11, 0, Math.PI * 2), 2);
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11);
    }
    g.stroke();
    outlined(g, BRASS[1], () => g.arc(0, 0, 3.5, 0, Math.PI * 2), 1.2);
    g.restore();
  };
  wheel(92, -24, 0);
  wheel(-146, -22, -0.25);
  // An empty hub at the front, axle showing.
  outlined(g, '#222', () => g.arc(-80, -36, 8, 0, Math.PI * 2), 2);
  // The hoist chain from the roof down to the bonnet.
  g.strokeStyle = 'rgba(150,140,120,.7)';
  g.lineWidth = 1.6;
  g.beginPath();
  for (let y = -330; y < -120; y += 6) {
    g.moveTo(-74, y);
    g.lineTo(-74 + (Math.floor(y / 6) % 2 ? 1.6 : -1.6), y + 5);
  }
  g.stroke();
  outlined(g, IRON[0], () => {
    g.moveTo(-80, -126);
    g.lineTo(-68, -126);
    g.lineTo(-72, -118);
    g.closePath();
  }, 1.4);
}

function paintBowl(g, name = 'GREG') {
  outlined(g, '#8a8f96', () => {
    g.moveTo(-16, -10);
    g.lineTo(16, -10);
    g.lineTo(12, 0);
    g.lineTo(-12, 0);
    g.closePath();
  }, 1.8);
  g.fillStyle = INK;
  g.font = '700 6px Sora, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (name) g.fillText(name, 0, -5);
  // A bone beside it, gnawed.
  outlined(g, '#efe6d2', () => {
    g.roundRect(14, -4, 10, 3, 1.5);
    g.arc(14, -4, 2.2, 0, Math.PI * 2);
    g.arc(24, -2, 2.2, 0, Math.PI * 2);
  }, 1);
}

// His chalkboard on an easel: sums, a gear train, and a sketch of the big one.
function paintChalkboard(g) {
  for (const [x, a] of [[-40, -0.12], [40, 0.12]]) {
    g.save();
    g.translate(x, 0);
    g.rotate(a);
    outlined(g, OAK[1], () => g.rect(-3, -128, 6, 128), 1.6);
    g.restore();
  }
  outlined(g, OAK[1], () => g.rect(-52, -124, 104, 76), 2.2);
  g.fillStyle = '#1a2420';
  g.fillRect(-47, -119, 94, 66);
  g.strokeStyle = CHALK;
  g.lineWidth = 1;
  g.beginPath();
  // A gear train: three circles touching.
  for (const [cx, cy, cr] of [[-34, -102, 7], [-21, -102, 6], [-10, -96, 4]]) {
    g.moveTo(cx + cr, cy);
    g.arc(cx, cy, cr, 0, Math.PI * 2);
  }
  // Lines of sums.
  for (let k = 0; k < 4; k++) {
    g.moveTo(-42, -84 + k * 8);
    g.lineTo(-8 - (k % 2) * 8, -84 + k * 8);
  }
  // The big one: a boxy body and two arms, circled twice.
  g.rect(8, -108, 22, 20);
  g.moveTo(8, -104);
  g.lineTo(-2, -92);
  g.moveTo(30, -104);
  g.lineTo(40, -92);
  g.moveTo(14, -88);
  g.lineTo(12, -70);
  g.moveTo(24, -88);
  g.lineTo(26, -70);
  g.moveTo(41, -100);
  g.ellipse(19, -94, 26, 22, 0, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = CHALK;
  g.font = '700 7px Sora, sans-serif';
  g.textAlign = 'left';
  g.fillText('= 40 ft', 2, -58);
  outlined(g, OAK[2], () => g.rect(-52, -50, 104, 5), 1.4);
}

// A tall clock, its case open on the works.
function paintClock(g) {
  const oak = g.createLinearGradient(-20, 0, 20, 0);
  oak.addColorStop(0, OAK[2]);
  oak.addColorStop(0.5, OAK[0]);
  oak.addColorStop(1, OAK[2]);
  outlined(g, oak, () => {
    g.moveTo(-18, 0);
    g.lineTo(-18, -112);
    g.lineTo(-22, -116);
    g.lineTo(-22, -146);
    g.quadraticCurveTo(0, -160, 22, -146);
    g.lineTo(22, -116);
    g.lineTo(18, -112);
    g.lineTo(18, 0);
    g.closePath();
  }, 2.2);
  outlined(g, '#efe2c2', () => g.arc(0, -132, 13, 0, Math.PI * 2), 1.8);
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(0, -132);
  g.lineTo(5, -139);
  g.moveTo(0, -132);
  g.lineTo(-2, -122);
  g.stroke();
  // The open case: a pendulum and two gears.
  g.fillStyle = '#0e0a06';
  g.fillRect(-12, -106, 24, 92);
  g.strokeStyle = BRASS[1];
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, -104);
  g.lineTo(4, -40);
  g.stroke();
  outlined(g, BRASS[0], () => g.arc(4, -36, 7, 0, Math.PI * 2), 1.6);
  for (const [gx, gy, gr] of [[-5, -96, 6], [6, -88, 5]]) {
    g.save();
    g.translate(gx, gy);
    paintGear(g, gr, BRASS);
    g.restore();
  }
}

// His drafting table: a tilted board with a plan on it, a lamp on an arm, a stool.
function paintDrafting(g) {
  outlined(g, IRON[1], () => g.rect(-36, -60, 5, 60), 1.6);
  outlined(g, IRON[1], () => g.rect(30, -76, 5, 76), 1.6);
  g.save();
  g.translate(0, -78);
  g.rotate(-0.28);
  outlined(g, OAK[1], () => g.rect(-54, -4, 108, 8), 2);
  blueprint(g, -50, -48, 96, 44, seeded(4441));
  outlined(g, BRASS[1], () => g.rect(-50, 2, 100, 2), 1);
  g.restore();
  // The lamp arm.
  g.strokeStyle = IRON[0];
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(34, -76);
  g.lineTo(40, -108);
  g.lineTo(14, -116);
  g.stroke();
  outlined(g, BRASS[1], () => {
    g.moveTo(6, -122);
    g.lineTo(20, -118);
    g.lineTo(14, -106);
    g.lineTo(2, -110);
    g.closePath();
  }, 1.6);
  // The stool.
  outlined(g, OAK[1], () => g.roundRect(-58, -34, 26, 6, 2), 1.6);
  outlined(g, IRON[1], () => g.rect(-47, -28, 4, 28), 1.4);
}

// His billiard table (Adrian, Nov 7, in place of the bed): dark wood on turned legs, brass pockets, green cloth seen from a little above,
// a game left half played, a cue on the table and one leaning on the end, a rack of spare cues and a low brass lamp over it on a chain.
function paintBilliard(g) {
  // The lamp, hanging from the dark.
  g.strokeStyle = 'rgba(150,140,120,.7)';
  g.lineWidth = 1.4;
  g.beginPath();
  // All the way up into the roof, so it hangs from something (Adrian, Nov 7).
  for (let y = -430; y < -104; y += 6) {
    g.moveTo(0, y);
    g.lineTo(Math.floor(y / 6) % 2 ? 1.4 : -1.4, y + 5);
  }
  g.stroke();
  outlined(g, BRASS[1], () => {
    g.moveTo(-36, -92);
    g.lineTo(-24, -104);
    g.lineTo(24, -104);
    g.lineTo(36, -92);
    g.closePath();
  }, 2);
  const pool = g.createRadialGradient(0, -60, 4, 0, -50, 90);
  pool.addColorStop(0, `rgba(${LAMP},.28)`);
  pool.addColorStop(1, `rgba(${LAMP},0)`);
  g.fillStyle = pool;
  g.beginPath();
  g.moveTo(-32, -92);
  g.lineTo(32, -92);
  g.lineTo(84, -36);
  g.lineTo(-84, -36);
  g.closePath();
  g.fill();
  // Legs, turned, with brass feet.
  for (const x of [-68, -22, 22, 68]) {
    outlined(g, WOOD[2], () => {
      g.moveTo(x - 5, -26);
      g.lineTo(x + 5, -26);
      g.quadraticCurveTo(x + 9, -14, x + 4, -4);
      g.lineTo(x - 4, -4);
      g.quadraticCurveTo(x - 9, -14, x - 5, -26);
      g.closePath();
    }, 1.8);
    outlined(g, BRASS[1], () => g.rect(x - 5, -4, 10, 4), 1.4);
  }
  // The body: dark wood, an apron with a brass inlay line.
  const wood = g.createLinearGradient(0, -40, 0, -24);
  wood.addColorStop(0, WOOD[1]);
  wood.addColorStop(1, WOOD[2]);
  outlined(g, wood, () => g.roundRect(-84, -40, 168, 16, 3), 2.2);
  g.fillStyle = BRASS[1];
  g.fillRect(-78, -31, 156, 1.4);
  // The cloth, seen from a little above: a cushion of wood round green baize.
  outlined(g, WOOD[0], () => g.roundRect(-86, -50, 172, 12, 4), 2);
  const felt = g.createLinearGradient(0, -49, 0, -40);
  felt.addColorStop(0, '#2e7a4a');
  felt.addColorStop(1, '#1c5232');
  g.fillStyle = felt;
  g.fillRect(-78, -48, 156, 7);
  // Six pockets: brass corners, black mouths.
  for (const x of [-80, 0, 80]) {
    outlined(g, BRASS[0], () => g.arc(x, -45, 4.6, 0, Math.PI * 2), 1.4);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, -45, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  // The balls left where the game stopped.
  for (const [x, c] of [[-50, '#f2ead6'], [-18, '#c03a2a'], [-10, '#d9a62a'], [-2, '#1a1a1a'], [14, '#2a5a9a'], [40, '#c03a2a'], [58, '#d9a62a']]) {
    outlined(g, c, () => g.arc(x, -47, 3.4, 0, Math.PI * 2), 1.2);
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.fillRect(x - 1.6, -49.6, 1.4, 1.4);
  }
  // A cue lying across the table toward the white, and one leaning on the end.
  g.lineCap = 'round';
  // One lying on the cloth, lined up behind the white; one leaning on the end of the table.
  for (const [x0, y0, x1, y1] of [[-56, -48, 64, -50], [92, -2, 112, -118]]) {
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.strokeStyle = '#c9a06a';
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = WOOD[2];
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.6);
    g.lineTo(x1, y1);
    g.stroke();
  }
  g.lineCap = 'butt';
  // A wall rack of spare cues on a stand behind the far end.
  outlined(g, WOOD[1], () => g.rect(-118, -112, 6, 112), 1.6);
  outlined(g, WOOD[1], () => g.rect(-132, -104, 34, 6), 1.4);
  for (let k = 0; k < 3; k++) {
    g.strokeStyle = '#c9a06a';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-128 + k * 9, -100);
    g.lineTo(-126 + k * 9, -4);
    g.stroke();
  }
}
// A robot arm of his, three joints on a turntable, holding a part up to the light.
function paintArm(g) {
  outlined(g, IRON[2], () => g.roundRect(-30, -12, 60, 12, 3), 2);
  outlined(g, BRASS[1], () => g.arc(0, -16, 12, Math.PI, 0), 2);
  const joint = (x, y) => outlined(g, BRASS[0], () => g.arc(x, y, 6, 0, Math.PI * 2), 1.8);
  g.lineCap = 'round';
  for (const [a, b, w] of [[[0, -18], [-18, -86], 12], [[-18, -86], [40, -118], 9], [[40, -118], [62, -96], 6]]) {
    g.strokeStyle = INK;
    g.lineWidth = w + 3;
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.stroke();
    g.strokeStyle = '#d27a1e';
    g.lineWidth = w;
    g.stroke();
  }
  g.lineCap = 'butt';
  joint(0, -18);
  joint(-18, -86);
  joint(40, -118);
  // The claw, and the gear in it.
  g.strokeStyle = IRON[0];
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(62, -96);
  g.lineTo(70, -88);
  g.moveTo(62, -96);
  g.lineTo(58, -84);
  g.stroke();
  g.save();
  g.translate(66, -82);
  paintGear(g, 8, BRASS);
  g.restore();
}

// A robot arm still being built (Adrian, Nov 7, in place of the clock): clamped upright in a steel jig, the upper arm plated, the forearm
// only a bare frame with its wires hanging loose, the claw lying on the jig's foot, a work lamp clipped on, sparks' scorch on the plate.
function paintArmJig(g) {
  // The jig: a heavy foot and an upright with clamps.
  outlined(g, IRON[2], () => g.roundRect(-34, -10, 68, 10, 2), 2);
  outlined(g, IRON[1], () => g.rect(-30, -150, 8, 140), 2);
  for (const y of [-128, -76]) {
    outlined(g, IRON[0], () => g.rect(-34, y, 16, 9), 1.6);
    outlined(g, BRASS[1], () => g.rect(-20, y + 2, 10, 5), 1.2);
  }
  // The base turntable, finished.
  outlined(g, IRON[1], () => g.roundRect(-6, -24, 34, 14, 3), 2);
  outlined(g, BRASS[0], () => g.arc(11, -24, 10, Math.PI, 0), 1.8);
  g.lineCap = 'round';
  // The upper arm, plated in his orange, going up from the base.
  g.strokeStyle = INK;
  g.lineWidth = 15;
  g.beginPath();
  g.moveTo(11, -28);
  g.lineTo(4, -96);
  g.stroke();
  g.strokeStyle = '#d27a1e';
  g.lineWidth = 11;
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,.35)';
  for (const t of [0.3, 0.6]) g.fillRect(11 - 7 * t - 6, -28 - 68 * t, 12, 2);
  g.lineCap = 'butt';
  outlined(g, BRASS[0], () => g.arc(4, -98, 8, 0, Math.PI * 2), 2);
  // The forearm: a bare frame of two rails and cross braces, reaching out to the right, no plating yet.
  g.strokeStyle = IRON[0];
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(8, -104);
  g.lineTo(60, -124);
  g.moveTo(8, -92);
  g.lineTo(60, -112);
  for (let k = 0; k < 5; k++) {
    const x = 14 + k * 10;
    g.moveTo(x, -102 - k * 3.8);
    g.lineTo(x + 8, -96 - k * 3.8 - 3);
  }
  g.stroke();
  outlined(g, IRON[1], () => g.arc(62, -118, 5, 0, Math.PI * 2), 1.6);
  // Wires hanging loose out of the frame, red and gold.
  for (const [c, x, sag] of [['#a8452e', 30, 30], [BRASS[1], 42, 42], ['#3a6a8a', 52, 24]]) {
    g.strokeStyle = c;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, -110 + (x - 14) * -0.3);
    g.quadraticCurveTo(x + 6, -110 + sag, x + 14, -70 + sag * 0.2);
    g.stroke();
  }
  // The claw it doesn't have yet, lying on the jig's foot.
  g.strokeStyle = IRON[0];
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(22, -12);
  g.lineTo(32, -20);
  g.lineTo(38, -14);
  g.moveTo(22, -12);
  g.lineTo(34, -8);
  g.stroke();
  // A work lamp clipped to the jig, and its glow on the frame.
  outlined(g, BRASS[1], () => {
    g.moveTo(-26, -150);
    g.lineTo(-8, -158);
    g.lineTo(-4, -146);
    g.lineTo(-20, -142);
    g.closePath();
  }, 1.6);
  const glow = g.createRadialGradient(10, -120, 2, 10, -120, 50);
  glow.addColorStop(0, `rgba(${LAMP},.25)`);
  glow.addColorStop(1, `rgba(${LAMP},0)`);
  g.fillStyle = glow;
  g.fillRect(-40, -170, 100, 100);
}

// A coil of copper on insulators with a brass ring on top: what lights the house.
function paintCoil(g) {
  outlined(g, IRON[2], () => g.roundRect(-18, -14, 36, 14, 3), 2);
  for (const x of [-12, 12]) outlined(g, '#d8d0bc', () => g.rect(x - 3, -26, 6, 12), 1.4);
  const copper = g.createLinearGradient(-10, 0, 10, 0);
  copper.addColorStop(0, '#5a2a10');
  copper.addColorStop(0.5, '#d2803a');
  copper.addColorStop(1, '#5a2a10');
  outlined(g, copper, () => g.rect(-10, -118, 20, 92), 2);
  g.strokeStyle = 'rgba(40,16,4,.6)';
  g.lineWidth = 1;
  g.beginPath();
  for (let y = -114; y < -28; y += 4) {
    g.moveTo(-10, y);
    g.lineTo(10, y + 2);
  }
  g.stroke();
  outlined(g, BRASS[0], () => g.ellipse(0, -128, 20, 8, 0, 0, Math.PI * 2), 2);
  g.fillStyle = '#120d06';
  g.beginPath();
  g.ellipse(0, -128, 9, 3, 0, 0, Math.PI * 2);
  g.fill();
}

// ---------- Props ----------

function paintKennel(g) {
  outlined(g, fadeV(g, -40, 0, WOOD[0], WOOD[2]), () => g.roundRect(-30, -40, 60, 40, 3), 2.2);
  g.strokeStyle = 'rgba(20,12,6,.6)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let y = -32; y < 0; y += 8) {
    g.moveTo(-28, y);
    g.lineTo(28, y);
  }
  g.stroke();
  // An iron roof, bolted on.
  outlined(g, fadeV(g, -58, -36, IRON[0], IRON[2]), () => {
    g.moveTo(-36, -36);
    g.lineTo(0, -58);
    g.lineTo(36, -36);
    g.lineTo(32, -32);
    g.lineTo(0, -52);
    g.lineTo(-32, -32);
    g.closePath();
  }, 2);
  // The dark doorway, and a brass plate over it.
  outlined(g, '#060504', () => {
    g.moveTo(-12, 0);
    g.lineTo(-12, -18);
    g.quadraticCurveTo(0, -32, 12, -18);
    g.lineTo(12, 0);
    g.closePath();
  }, 1.8);
  outlined(g, BRASS[1], () => g.roundRect(-8, -38, 16, 5, 1.5), 1.2);
  // A bowl, scratched floor.
  outlined(g, IRON[1], () => g.ellipse(22, -2, 7, 3, 0, 0, Math.PI * 2), 1.4);
}

function paintBench(g) {
  // Legs and a shelf under the top.
  for (const x of [-52, 48]) outlined(g, fadeV(g, -40, 0, WOOD[1], WOOD[2]), () => g.roundRect(x, -38, 7, 38, 1), 1.8);
  outlined(g, WOOD[2], () => g.roundRect(-52, -16, 106, 5, 1), 1.6);
  outlined(g, fadeV(g, -46, -36, WOOD[0], WOOD[1]), () => g.roundRect(-58, -46, 118, 9, 2), 2);
  // A vise at one end, gears and a spanner on top, a lamp clamped on.
  outlined(g, IRON[1], () => g.roundRect(36, -58, 18, 12, 2), 1.6);
  outlined(g, IRON[0], () => g.roundRect(40, -64, 10, 6, 1), 1.4);
  g.save();
  g.translate(-30, -52);
  paintGear(g, 8);
  g.restore();
  g.save();
  g.translate(-14, -50);
  paintGear(g, 5);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 3.6;
  g.beginPath();
  g.moveTo(0, -48);
  g.lineTo(22, -50);
  g.stroke();
  g.strokeStyle = IRON[0];
  g.lineWidth = 1.8;
  g.stroke();
  // Drawings and a dog's collar left on the bench.
  outlined(g, '#e8dcc0', () => g.roundRect(-44, -50, 12, 3, 1), 1);
  outlined(g, '#d8261c', () => g.ellipse(10, -27, 6, 3, 0, 0, Math.PI * 2), 1.2);
}

function paintToolboard(g) {
  outlined(g, WOOD[2], () => g.roundRect(-3, -110, 6, 110, 1), 1.6);
  outlined(g, fadeV(g, -112, -60, '#4a3622', '#2a1e12'), () => g.roundRect(-36, -112, 72, 54, 2), 2);
  g.fillStyle = 'rgba(0,0,0,.4)';
  for (let x = -30; x < 32; x += 8) for (let y = -106; y < -62; y += 8) g.fillRect(x, y, 1.6, 1.6);
  // Tools hung on it.
  g.lineCap = 'round';
  for (const [x, a, len, c] of [[-24, 0.1, 30, IRON[0]], [-12, -0.05, 26, IRON[0]], [0, 0.04, 34, BRASS[1]], [14, 0, 24, IRON[0]], [26, -0.1, 30, '#8a5a32']]) {
    g.save();
    g.translate(x, -104);
    g.rotate(a);
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, len);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  g.lineCap = 'butt';
  outlined(g, IRON[0], () => g.arc(-24, -74, 4, 0, Math.PI * 2), 1.4);
}

// The crane the cage hangs from: a riveted post, an arm out over the cell, and a pulley at the end of it.
function paintCrane(g) {
  const post = fadeV(g, -330, 0, IRON[1], IRON[2]);
  outlined(g, post, () => g.roundRect(-66, -330, 16, 330, 2), 2.2);
  outlined(g, IRON[2], () => g.roundRect(-78, -12, 40, 12, 2), 2);
  outlined(g, fadeV(g, -320, -306, IRON[0], IRON[2]), () => g.roundRect(-70, -320, 82, 14, 2), 2.2);
  // A brace under the arm.
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-58, -250);
  g.lineTo(-10, -306);
  g.stroke();
  g.strokeStyle = IRON[1];
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = 'rgba(255,220,150,.2)';
  for (let y = -320; y < -10; y += 22) g.fillRect(-62, y, 2, 2);
  // The pulley wheel and a winch handle down the post.
  outlined(g, BRASS[1], () => g.arc(0, -304, 9, 0, Math.PI * 2), 2);
  outlined(g, INK, () => g.arc(0, -304, 2.5, 0, Math.PI * 2), 1);
  outlined(g, BRASS[2], () => g.arc(-58, -120, 10, 0, Math.PI * 2), 2);
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-58, -120);
  g.lineTo(-44, -132);
  g.stroke();
}

function paintDrum(g) {
  outlined(g, fadeV(g, -38, 0, '#5a3a22', '#2a1a0e'), () => g.roundRect(-14, -38, 28, 38, 3), 2);
  g.fillStyle = 'rgba(201,162,74,.55)';
  g.fillRect(-13, -26, 26, 6);
  g.fillStyle = INK;
  for (let x = -12; x < 14; x += 6) g.fillRect(x, -26, 3, 6);
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-14, -12);
  g.lineTo(14, -12);
  g.moveTo(-14, -34);
  g.lineTo(14, -34);
  g.stroke();
  g.fillStyle = 'rgba(255,220,160,.25)';
  g.fillRect(-10, -36, 3, 34);
}

// Plans for a mechanical dog, pinned on an easel: he's his techy guy.
function paintBlueprint(g) {
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-18, 0);
  g.lineTo(-6, -96);
  g.moveTo(18, 0);
  g.lineTo(6, -96);
  g.moveTo(0, -60);
  g.lineTo(0, 0);
  g.stroke();
  outlined(g, '#e6d8b8', () => g.roundRect(-24, -94, 48, 40, 1), 1.8);
  g.strokeStyle = 'rgba(80,52,24,.85)';
  g.lineWidth = 1;
  g.beginPath();
  // The dog: body, head, legs, a gear in its side.
  g.rect(-12, -78, 18, 8);
  g.arc(10, -80, 5, 0, Math.PI * 2);
  for (const x of [-10, -4, 0, 4]) {
    g.moveTo(x, -70);
    g.lineTo(x, -63);
  }
  g.moveTo(-12, -76);
  g.lineTo(-17, -84);
  g.stroke();
  g.beginPath();
  g.arc(-3, -74, 2.6, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = 'rgba(80,52,24,.6)';
  for (let i = 0; i < 4; i++) g.fillRect(-20, -90 + i * 3, 10 + i * 2, 0.8);
  outlined(g, '#d8261c', () => g.arc(-21, -91, 1.6, 0, Math.PI * 2), 0.8);
}

function paintCrates(g) {
  const box = (x, y, w, h) => {
    outlined(g, fadeV(g, y, y + h, WOOD[0], WOOD[1]), () => g.roundRect(x, y, w, h, 1.5), 2);
    g.strokeStyle = 'rgba(30,16,6,.7)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x + 2, y + 2);
    g.lineTo(x + w - 2, y + h - 2);
    g.moveTo(x + 2, y + h / 2);
    g.lineTo(x + w - 2, y + h / 2);
    g.stroke();
  };
  box(-38, -30, 34, 30);
  box(-2, -26, 30, 26);
  box(-24, -56, 30, 26);
  g.fillStyle = 'rgba(232,220,192,.5)';
  g.font = '700 7px Sora, sans-serif';
  g.fillText('PARTS', -32, -10);
}

function paintPipe(g) {
  outlined(g, fadeV(g, -260, 0, '#4a3a24', '#22180c'), () => g.roundRect(-7, -262, 14, 262, 2), 2);
  g.fillStyle = 'rgba(255,214,140,.22)';
  g.fillRect(-5, -262, 2, 262);
  for (const y of [-220, -150, -70, -10]) outlined(g, '#2a2014', () => g.roundRect(-10, y, 20, 6, 1.5), 1.6);
  // A valve wheel and a pressure gauge.
  outlined(g, BRASS[1], () => g.arc(16, -110, 9, 0, Math.PI * 2), 2);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(7, -110);
  g.lineTo(25, -110);
  g.moveTo(16, -119);
  g.lineTo(16, -101);
  g.stroke();
  outlined(g, '#e8dcc0', () => g.arc(-16, -150, 7, 0, Math.PI * 2), 1.8);
  g.strokeStyle = '#d8261c';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(-16, -150);
  g.lineTo(-12, -154);
  g.stroke();
}

function paintLampPost(g) {
  const glow = g.createRadialGradient(10, -128, 1, 10, -128, 30);
  glow.addColorStop(0, `rgba(${LAMP},.7)`);
  glow.addColorStop(1, `rgba(${LAMP},0)`);
  g.fillStyle = glow;
  g.fillRect(-20, -158, 60, 60);
  outlined(g, fadeV(g, -140, 0, IRON[1], IRON[2]), () => g.roundRect(-3, -138, 6, 138, 1), 1.8);
  outlined(g, IRON[1], () => g.roundRect(-3, -140, 16, 4, 1), 1.4);
  outlined(g, '#ffe6a8', () => g.arc(10, -128, 5, 0, Math.PI * 2), 1.6);
  g.strokeStyle = INK;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(5, -128);
  g.lineTo(15, -128);
  g.moveTo(10, -133);
  g.lineTo(10, -123);
  g.stroke();
  outlined(g, IRON[2], () => g.roundRect(-8, -4, 16, 4, 1), 1.4);
}

function paintGearPile(g) {
  for (const [x, y, rad] of [[-18, -10, 12], [6, -12, 14], [20, -6, 8], [-4, -24, 9], [-26, -4, 5]]) {
    g.save();
    g.translate(x, y);
    g.rotate(x * 0.3);
    paintGear(g, rad, rad > 10 ? BRASS : IRON);
    g.restore();
  }
}


// The end of the tunnel out of Rods' grotto: an opening in the rock, bright with daylight. It's the bait: the cage drops on you before you reach it.
function paintDaylight(g) {
  const glow = g.createRadialGradient(0, -80, 6, 0, -80, 100);
  glow.addColorStop(0, 'rgba(255,248,222,1)');
  glow.addColorStop(0.4, 'rgba(255,226,160,.6)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = glow;
  g.fillRect(-90, -190, 180, 194);
  outlined(g, '#fff4d8', () => {
    g.moveTo(-30, 0);
    g.lineTo(-34, -90);
    g.quadraticCurveTo(-26, -136, 0, -142);
    g.quadraticCurveTo(28, -136, 34, -90);
    g.lineTo(30, 0);
    g.closePath();
  }, 0.1);
  const rock = g.createLinearGradient(-80, 0, 80, 0);
  rock.addColorStop(0, '#0a0f0e');
  rock.addColorStop(0.5, '#28312f');
  rock.addColorStop(1, '#0a0f0e');
  for (const dir of [-1, 1]) {
    outlined(g, rock, () => {
      g.moveTo(dir * 30, 0);
      g.lineTo(dir * 34, -90);
      g.quadraticCurveTo(dir * 26, -136, 0, -142);
      g.lineTo(0, -178);
      g.quadraticCurveTo(dir * 66, -176, dir * 80, -120);
      g.lineTo(dir * 86, -30);
      g.lineTo(dir * 74, 0);
      g.closePath();
    }, 2.2);
  }
  // Light spilling across the floor toward you.
  g.fillStyle = 'rgba(255,224,160,.28)';
  g.beginPath();
  g.moveTo(-28, 0);
  g.lineTo(28, 0);
  g.lineTo(-10, 4);
  g.lineTo(-120, 4);
  g.closePath();
  g.fill();
}

// William's big chest (Adrian, Nov 7, in place of the trophy wall): dark oak, iron bands and corners, a brass lock. Open, the lid stands back and
// gold light comes up out of it. Its middle sits CHEST_DX right of the road's `trophy` spot, so you stop just short of it.
export const CHEST_DX = 45;
const chestSprite = (open) =>
  sprite(`chest${open}`, [-50, -90, 100, 94], (g) => {
    // Drawn at full size, shown at about half (Adrian, Nov 7: the big one made no sense).
    g.scale(0.52, 0.52);
    const W2 = 72;
    // The lid: shut, a rounded top over the box; open, the same lid tipped back and seen from below.
    if (open) {
      g.fillStyle = 'rgba(240,207,120,.18)';
      g.beginPath();
      g.moveTo(-W2 + 8, -70);
      g.lineTo(-W2 - 18, -168);
      g.lineTo(W2 + 18, -168);
      g.lineTo(W2 - 8, -70);
      g.closePath();
      g.fill();
      outlined(g, fadeV(g, -150, -70, '#3a2a1a', '#20160d'), () => g.roundRect(-W2, -150, W2 * 2, 70, [16, 16, 3, 3]), 2.6);
      outlined(g, '#c9a24a', () => g.roundRect(-W2 + 10, -140, W2 * 2 - 20, 50, 6), 1.4);
    } else {
      outlined(g, fadeV(g, -122, -70, '#6e4a2a', '#4a3018'), () => g.roundRect(-W2, -122, W2 * 2, 54, [28, 28, 2, 2]), 2.6);
      for (const x of [-W2 + 22, W2 - 30]) outlined(g, fadeV(g, -122, -70, IRON[0], IRON[2]), () => g.roundRect(x, -121, 8, 52, 1), 1.6);
    }
    // The box.
    outlined(g, fadeV(g, -72, 0, '#6e4a2a', '#3a2614'), () => g.roundRect(-W2, -72, W2 * 2, 72, 3), 2.6);
    // Planks, then iron bands and corner plates over them.
    g.strokeStyle = 'rgba(20,12,6,.55)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const y of [-48, -24]) {
      g.moveTo(-W2 + 3, y);
      g.lineTo(W2 - 3, y);
    }
    g.stroke();
    for (const x of [-W2 + 22, W2 - 30]) outlined(g, fadeV(g, -72, 0, IRON[0], IRON[2]), () => g.roundRect(x, -71, 8, 70, 1), 1.6);
    outlined(g, fadeV(g, -76, -64, IRON[0], IRON[2]), () => g.roundRect(-W2 - 3, -76, W2 * 2 + 6, 10, 2), 2);
    for (const x of [-W2 - 2, W2 - 12]) outlined(g, IRON[1], () => g.roundRect(x, -12, 14, 12, 2), 1.4);
    // The lock, hanging open once it's been opened.
    if (open) {
      outlined(g, BRASS[1], () => g.roundRect(-9, -70, 18, 20, 3), 1.6);
      g.fillStyle = 'rgba(255,240,190,.5)';
      g.beginPath();
      g.ellipse(0, -74, W2 - 6, 7, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      outlined(g, BRASS[1], () => g.roundRect(-11, -82, 22, 26, 4), 1.8);
      g.fillStyle = INK;
      g.fillRect(-2, -74, 4, 9);
    }
  });

// The trappers' trunk in Area 5's hideout (Nov 15, Adrian: a chest unlike the coin chest, holding the trapper's hat): a long low footlocker
// covered in hide, two leather straps with iron buckles, iron corner caps, a rope handle, a fur thrown over the lid. Open, the lid stands
// back on a straw-lined inside. Drawn at twice size, shown at half. Look mine.
export const trunkSprite = (open) =>
  sprite(`trunk${open}`, [-34, -66, 68, 70], (g) => {
    g.scale(0.5, 0.5);
    const W = 54;
    const strap = (x, y0, y1) => {
      outlined(g, fadeV(g, y0, y1, '#4a2a14', '#2a160a'), () => g.rect(x - 5, y0, 10, y1 - y0), 1.4);
      outlined(g, '#8a8f96', () => g.roundRect(x - 7, y1 - 22, 14, 10, 2), 1.4);
      g.fillStyle = INK;
      g.fillRect(x - 1, y1 - 20, 2, 6);
    };
    if (open) {
      outlined(g, fadeV(g, -118, -60, '#5a3a20', '#2a180c'), () => g.roundRect(-W, -118, W * 2, 56, [6, 6, 2, 2]), 2.6);
      outlined(g, '#3a2414', () => g.roundRect(-W + 8, -110, W * 2 - 16, 40, 3), 1.4);
      for (const x of [-30, 30]) strap(x, -118, -62);
    }
    // The box, hide over boards, darker at the foot.
    outlined(g, fadeV(g, -60, 0, '#8a6038', '#3e2412'), () => g.roundRect(-W, -60, W * 2, 60, 4), 2.6);
    g.strokeStyle = 'rgba(30,14,4,.35)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const x = -W + 8 + i * 12;
      g.moveTo(x, -56);
      g.quadraticCurveTo(x + 3, -30, x - 2, -4);
    }
    g.stroke();
    if (open) {
      // Straw in it, the hat's gone.
      g.strokeStyle = '#d9b860';
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = -W + 10 + i * 6.4;
        g.moveTo(x, -60);
        g.lineTo(x + ((i * 7) % 5) - 2, -70 - (i % 3) * 3);
      }
      g.stroke();
    } else {
      // The lid, with a fur thrown over it.
      outlined(g, fadeV(g, -84, -58, '#7a5230', '#4a2c16'), () => g.roundRect(-W - 3, -84, W * 2 + 6, 26, [10, 10, 2, 2]), 2.6);
      outlined(g, fadeV(g, -92, -56, '#c08048', '#7a4620'), () => {
        g.moveTo(-W + 6, -84);
        g.quadraticCurveTo(-8, -94, 22, -86);
        g.lineTo(26, -60);
        g.lineTo(18, -52);
        g.lineTo(12, -62);
        g.lineTo(2, -54);
        g.lineTo(-4, -66);
        g.quadraticCurveTo(-30, -70, -W + 4, -64);
        g.closePath();
      }, 2);
      g.strokeStyle = 'rgba(255,230,190,.4)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = -W + 12; x < 18; x += 8) {
        g.moveTo(x, -84);
        g.lineTo(x + 3, -78);
      }
      g.stroke();
      for (const x of [-30, 30]) strap(x, -86, -30);
    }
    for (const x of [-30, 30]) strap(x, -60, 0);
    // Iron corners, and a rope handle on the end.
    for (const [x, y] of [[-W - 2, -10], [W - 12, -10], [-W - 2, -60], [W - 12, -60]]) outlined(g, IRON[1], () => g.roundRect(x, y, 14, 10, 2), 1.4);
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(W + 2, -32, 8, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    g.strokeStyle = '#d8c08a';
    g.lineWidth = 2.2;
    g.stroke();
  });
// Which picture a chest is (roads and Area 3's den).
export const chestSpriteOf = (c) => (c.old ? oldChestSprite : c.mob ? mobChestSprite : c.coins ? coinChestSprite : c.trunk ? trunkSprite : chestSprite);

// The Boss's cash box (Dec 12, Adrian: the Old Drain's chest "should be looking mafia themed", one that fits a bootleggers' drain): a
// squat steel strongbox painted near black green, brass corners and rivets, a brass combination dial on its front, a carry handle on the
// lid. Open, the lid stands back on its green felt over banded bills, loose coins and a gold pocket watch whose chain hangs over the rim.
// Drawn at twice size, shown at half. Look mine.
export const mobChestSprite = (open) =>
  sprite(`mobchest${open}`, [-32, -78, 64, 82], (g) => {
    g.scale(0.5, 0.5);
    const W = 42;
    const STEEL = ['#4b5753', '#2c3532', '#161b19'];
    const rivet = (x, y) => {
      g.fillStyle = BRASS[2];
      g.beginPath();
      g.arc(x, y, 2.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = BRASS[0];
      g.beginPath();
      g.arc(x - 0.6, y - 0.6, 1, 0, Math.PI * 2);
      g.fill();
    };
    // A brass corner piece: an L over the box's corner, rivets in it.
    const corner = (sx, y, down) => {
      const x = sx * W;
      outlined(g, fadeV(g, y - 14, y + 14, BRASS[0], BRASS[2]), () => {
        g.moveTo(x, y);
        g.lineTo(x - sx * 16, y);
        g.lineTo(x - sx * 16, y + (down ? 6 : -6));
        g.lineTo(x - sx * 6, y + (down ? 6 : -6));
        g.lineTo(x - sx * 6, y + (down ? 16 : -16));
        g.lineTo(x, y + (down ? 16 : -16));
        g.closePath();
      }, 1.4);
      rivet(x - sx * 4, y + (down ? 4 : -4));
      rivet(x - sx * 12, y + (down ? 3 : -3));
    };
    if (open) {
      // The lid tipped back, its felt showing; a low glow off the money.
      g.fillStyle = 'rgba(214,226,170,.16)';
      g.beginPath();
      g.moveTo(-W + 6, -48);
      g.lineTo(-W - 12, -126);
      g.lineTo(W + 12, -126);
      g.lineTo(W - 6, -48);
      g.closePath();
      g.fill();
      outlined(g, fadeV(g, -104, -50, STEEL[0], STEEL[2]), () => g.roundRect(-W, -104, W * 2, 52, [5, 5, 2, 2]), 2.6);
      outlined(g, fadeV(g, -98, -58, '#2f4a36', '#1b2c20'), () => g.roundRect(-W + 7, -98, W * 2 - 14, 38, 4), 1.4);
      g.strokeStyle = 'rgba(160,190,150,.18)';
      g.lineWidth = 1;
      g.strokeRect(-W + 11, -94, W * 2 - 22, 30);
      for (const sx of [-1, 1]) corner(sx, -104, true);
    }
    // The box: painted steel, a raised panel on its front, a lit top edge, wear on its corners.
    outlined(g, fadeV(g, -50, 0, STEEL[0], STEEL[2]), () => g.roundRect(-W, -50, W * 2, 50, 3), 2.6);
    g.fillStyle = 'rgba(190,210,200,.12)';
    g.fillRect(-W + 3, -48, W * 2 - 6, 2);
    g.strokeStyle = 'rgba(0,0,0,.45)';
    g.lineWidth = 1.4;
    g.strokeRect(-W + 8, -42, W * 2 - 16, 36);
    g.strokeStyle = 'rgba(190,210,200,.14)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-W + 9, -5);
    g.lineTo(-W + 9, -41);
    g.lineTo(W - 8, -41);
    g.stroke();
    for (const [x, y] of [[-W + 3, -46], [W - 5, -30], [-W + 4, -6], [W - 6, -4]]) {
      g.fillStyle = 'rgba(150,120,80,.35)';
      g.beginPath();
      g.ellipse(x, y, 2.4, 1.4, 0.4, 0, Math.PI * 2);
      g.fill();
    }
    // The dial: a brass ring, its black face ticked, the knob; the handle beside it.
    outlined(g, fadeV(g, -36, -12, BRASS[0], BRASS[2]), () => g.arc(-4, -24, 12, 0, Math.PI * 2), 1.6);
    outlined(g, '#141716', () => g.arc(-4, -24, 8.4, 0, Math.PI * 2), 1);
    g.strokeStyle = 'rgba(236,224,190,.7)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.moveTo(-4 + Math.cos(a) * 6.4, -24 + Math.sin(a) * 6.4);
      g.lineTo(-4 + Math.cos(a) * 8, -24 + Math.sin(a) * 8);
    }
    g.stroke();
    outlined(g, fadeV(g, -28, -20, BRASS[0], BRASS[2]), () => g.arc(-4, -24, 3.6, 0, Math.PI * 2), 1.2);
    outlined(g, fadeV(g, -30, -18, BRASS[0], BRASS[2]), () => g.roundRect(14, -30, 6, 13, 2), 1.3);
    for (const sx of [-1, 1]) corner(sx, 0, false);
    // The rim, brass, riveted; the hinge strap.
    outlined(g, fadeV(g, -54, -46, BRASS[0], BRASS[2]), () => g.roundRect(-W - 2, -54, W * 2 + 4, 7, 2), 1.8);
    for (let x = -W + 6; x < W - 2; x += 14) rivet(x, -50.5);
    if (open) {
      // Bills banded in bundles, stacked over the rim; coins among them; a gold pocket watch, its chain over the front.
      const bundle = (x, y, w, tilt) => {
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        outlined(g, fadeV(g, -5, 5, '#a9b89a', '#6f805f'), () => g.roundRect(-w / 2, -5, w, 10, 1.5), 1.3);
        g.strokeStyle = 'rgba(40,56,36,.45)';
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(-w / 2 + 2, -1.5);
        g.lineTo(w / 2 - 2, -1.5);
        g.moveTo(-w / 2 + 2, 1.5);
        g.lineTo(w / 2 - 2, 1.5);
        g.stroke();
        outlined(g, '#e6d7b0', () => g.rect(-3, -5.5, 6, 11), 1);
        g.restore();
      };
      g.fillStyle = '#1b2c20';
      g.beginPath();
      g.ellipse(0, -52, W - 6, 7, 0, Math.PI, 0);
      g.fill();
      for (const [x, y, w, t] of [[-20, -56, 30, -0.06], [12, -57, 32, 0.05], [-4, -63, 30, 0.02], [20, -65, 26, -0.12], [-24, -64, 22, 0.14], [2, -70, 28, -0.04]]) bundle(x, y, w, t);
      for (const [x, y] of [[-34, -54], [32, -55], [-10, -74], [26, -72]]) {
        outlined(g, fadeV(g, y - 3, y + 3, '#ffe9a0', '#9a6a1c'), () => g.ellipse(x, y, 5, 2.8, 0, 0, Math.PI * 2), 1.1);
      }
      outlined(g, fadeV(g, -80, -66, '#ffe9a0', '#9a6a1c'), () => g.arc(-14, -73, 7, 0, Math.PI * 2), 1.4);
      outlined(g, '#f4ead0', () => g.arc(-14, -73, 4.6, 0, Math.PI * 2), 1);
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-14, -73);
      g.lineTo(-14, -76.4);
      g.moveTo(-14, -73);
      g.lineTo(-11.6, -72);
      g.stroke();
      g.strokeStyle = '#d8b25a';
      g.lineWidth = 1.4;
      g.setLineDash([2, 1.6]);
      g.beginPath();
      g.moveTo(-14, -66);
      g.bezierCurveTo(-18, -56, -26, -48, -22, -36);
      g.stroke();
      g.setLineDash([]);
    } else {
      // The lid: flat topped, a little over the box, its own lit edge, riveted brass along its front, the carry handle on top.
      outlined(g, fadeV(g, -72, -50, STEEL[0], STEEL[2]), () => g.roundRect(-W - 2, -72, W * 2 + 4, 22, [6, 6, 2, 2]), 2.6);
      g.fillStyle = 'rgba(190,210,200,.16)';
      g.fillRect(-W + 2, -70, W * 2 - 4, 2);
      for (const sx of [-1, 1]) corner(sx, -72, true);
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-14, -72);
      g.quadraticCurveTo(-14, -84, 0, -84);
      g.quadraticCurveTo(14, -84, 14, -72);
      g.stroke();
      g.strokeStyle = BRASS[1];
      g.lineWidth = 2.6;
      g.stroke();
      for (const x of [-14, 14]) outlined(g, BRASS[2], () => g.roundRect(x - 4, -74, 8, 4, 1), 1);
    }
  });
// A coin chest (Adrian, Nov 15: smaller than the clothes chests, still wood, rare looking): grained walnut under a domed lid, gold bands
// with rivets, gold corner caps, a gold lock plate set with a green gem. Open, the lid stands back over a heap of coins. Drawn at twice
// size and shown at half for the detail.
export const coinChestSprite = (open) =>
  sprite(`coinchest${open}`, [-30, -72, 60, 76], (g) => {
    g.scale(0.5, 0.5);
    const W = 40;
    const GOLDS = ['#ffe9a0', '#e8b84a', '#9a6a1c'];
    const grain = (x0, x1, y0, y1, seed) => {
      g.strokeStyle = 'rgba(20,10,4,.38)';
      g.lineWidth = 1.1;
      g.beginPath();
      for (let y = y0 + 5, i = 0; y < y1 - 2; y += 6, i++) {
        g.moveTo(x0, y);
        for (let x = x0; x <= x1; x += 6) g.lineTo(x, y + Math.sin(x * 0.17 + seed + i * 1.9) * 1.4);
      }
      g.stroke();
      // A knot or two.
      g.beginPath();
      g.ellipse(x0 + (x1 - x0) * 0.3, (y0 + y1) / 2, 4, 2.2, 0, 0, Math.PI * 2);
      g.ellipse(x0 + (x1 - x0) * 0.74, y0 + (y1 - y0) * 0.35, 3, 1.6, 0, 0, Math.PI * 2);
      g.stroke();
    };
    const rivet = (x, y) => {
      g.fillStyle = GOLDS[2];
      g.beginPath();
      g.arc(x, y, 2.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = GOLDS[0];
      g.beginPath();
      g.arc(x - 0.6, y - 0.6, 1.1, 0, Math.PI * 2);
      g.fill();
    };
    const band = (x, y0, y1) => {
      outlined(g, fadeV(g, y0, y1, GOLDS[0], GOLDS[2]), () => g.roundRect(x - 4, y0, 8, y1 - y0, 1.5), 1.6);
      for (let y = y0 + 6; y < y1 - 3; y += 12) rivet(x, y);
    };
    if (open) {
      // The lid tipped back, its lining showing, and the glow off the coins.
      g.fillStyle = 'rgba(255,214,110,.22)';
      g.beginPath();
      g.moveTo(-W + 6, -50);
      g.lineTo(-W - 14, -132);
      g.lineTo(W + 14, -132);
      g.lineTo(W - 6, -50);
      g.closePath();
      g.fill();
      outlined(g, fadeV(g, -112, -52, '#4a2c16', '#24140a'), () => g.roundRect(-W, -112, W * 2, 58, [14, 14, 3, 3]), 2.6);
      outlined(g, '#7a1e22', () => g.roundRect(-W + 7, -105, W * 2 - 14, 44, 6), 1.4);
      for (const x of [-W + 16, W - 16]) outlined(g, fadeV(g, -112, -54, GOLDS[0], GOLDS[2]), () => g.roundRect(x - 4, -112, 8, 58, 1.5), 1.4);
    }
    // The box: grained walnut.
    outlined(g, fadeV(g, -50, 0, '#7a4e2a', '#3e2412'), () => g.roundRect(-W, -50, W * 2, 50, 3), 2.6);
    grain(-W + 3, W - 3, -50, 0, 1.3);
    if (open) {
      // A heap of coins over the rim.
      const coin = (x, y, s = 1) => {
        outlined(g, fadeV(g, y - 4 * s, y + 4 * s, GOLDS[0], GOLDS[1]), () => g.ellipse(x, y, 6 * s, 3.4 * s, 0, 0, Math.PI * 2), 1.2);
        g.fillStyle = GOLDS[2];
        g.fillRect(x - 2 * s, y - 0.5, 4 * s, 1);
      };
      outlined(g, fadeV(g, -64, -48, GOLDS[1], GOLDS[2]), () => g.ellipse(0, -50, W - 6, 10, 0, Math.PI, 0), 1.6);
      for (const [x, y, s] of [[-24, -52, 1], [-12, -56, 1.1], [2, -60, 1.2], [14, -55, 1.1], [26, -51, 1], [-6, -63, 1], [9, -65, 0.9], [-30, -48, 0.9]]) coin(x, y, s);
      // A glint.
      g.fillStyle = '#fffbe8';
      g.beginPath();
      g.moveTo(4, -76);
      g.lineTo(5.6, -70);
      g.lineTo(11, -68.5);
      g.lineTo(5.6, -67);
      g.lineTo(4, -61);
      g.lineTo(2.4, -67);
      g.lineTo(-3, -68.5);
      g.lineTo(2.4, -70);
      g.closePath();
      g.fill();
    } else {
      // The domed lid, grained too.
      outlined(g, fadeV(g, -84, -48, '#8a5a30', '#4e3018'), () => g.roundRect(-W, -84, W * 2, 36, [22, 22, 2, 2]), 2.6);
      g.save();
      g.beginPath();
      g.roundRect(-W, -84, W * 2, 36, [22, 22, 2, 2]);
      g.clip();
      grain(-W + 3, W - 3, -84, -48, 4.1);
      g.fillStyle = 'rgba(255,230,180,.14)';
      g.fillRect(-W, -80, W * 2, 5);
      g.restore();
      for (const x of [-W + 16, W - 16]) band(x, -83, -49);
    }
    // Gold bands, the rim, corner caps.
    for (const x of [-W + 16, W - 16]) band(x, -49, -1);
    outlined(g, fadeV(g, -54, -45, GOLDS[0], GOLDS[2]), () => g.roundRect(-W - 2, -54, W * 2 + 4, 8, 2), 1.8);
    for (const sx of [-1, 1]) {
      outlined(g, fadeV(g, -14, 0, GOLDS[0], GOLDS[2]), () => {
        g.moveTo(sx * (W + 2), 0);
        g.lineTo(sx * (W + 2), -14);
        g.lineTo(sx * (W - 12), 0);
        g.closePath();
      }, 1.4);
      rivet(sx * (W - 3), -4);
    }
    // The lock plate with its gem; open, the hasp hangs down.
    outlined(g, fadeV(g, -60, -34, GOLDS[0], GOLDS[2]), () => g.roundRect(-9, open ? -46 : -60, 18, open ? 18 : 26, 4), 1.8);
    outlined(g, open ? '#2e7a4a' : '#4ad08a', () => g.arc(0, open ? -37 : -49, 4, 0, Math.PI * 2), 1.2);
    g.fillStyle = 'rgba(255,255,255,.7)';
    g.beginPath();
    g.arc(-1.3, open ? -38.5 : -50.5, 1.3, 0, Math.PI * 2);
    g.fill();
    if (!open) {
      g.fillStyle = INK;
      g.fillRect(-1.5, -42, 3, 6);
    }
  });

// Area 9's chests (Dec 5, Adrian: the coin chest looked bad there and its glow was cut off; an old one that fits): a sea chest left in
// the jungle for years. Silvered planks of uneven tone, one split; iron straps and corners gone to rust, streaks run down the wood under
// them; a rusted hasp and padlock; moss over the lid with strands hanging, a fern at its foot. Its right side is the front carried round
// the corner. Open, the lid lies back, the padlock gone, dull coins inside and a soft round glow that fades out well inside the picture.
// Drawn at twice size, shown at half. Look mine, unseen.
export const oldChestSprite = (open) =>
  sprite(`oldchest${open}`, [-34, -86, 72, 90], (g) => {
    g.scale(0.5, 0.5);
    const W = 40;
    const H = 46;
    const [dx, dy] = [12, -7];
    const PL = [['#a08f72', '#6e604c'], ['#8f7f64', '#625644'], ['#a69678', '#76674f']];
    const IRN = ['#6a625a', '#3e3934', '#221f1c'];
    const RUST = 'rgba(150,84,40,';
    const MOSS = ['#a8ca62', '#6e9c3e', '#3e6a28'];
    const line = (c, w, pts) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
    const ink = (path, w = 2.6) => {
      g.beginPath();
      path();
      g.strokeStyle = INK;
      g.lineWidth = w;
      g.lineJoin = 'round';
      g.stroke();
    };
    // Planks across a clipped face, each its own tone, a worn light top edge, a wavy seam, a little grain.
    const planks = (path, x0, x1, y0, y1, n, k) => {
      g.save();
      g.beginPath();
      path();
      g.clip();
      const h = (y1 - y0) / n;
      for (let i = 0; i < n; i++) {
        const a = y0 + i * h;
        const [c0, c1] = PL[(i + k) % 3];
        g.fillStyle = fadeV(g, a, a + h, c0, c1);
        g.fillRect(x0, a, x1 - x0, h + 0.5);
        g.fillStyle = 'rgba(232,228,206,.22)';
        g.fillRect(x0, a + 1.2, x1 - x0, 1.6);
        if (i) line('rgba(26,22,16,.75)', 1.6, [[x0, a], [x0 + (x1 - x0) * 0.4, a + 0.8], [x1, a - 0.4]]);
        for (const j of [0.35, 0.7]) {
          const y = a + h * j;
          line('rgba(30,26,18,.2)', 1, [[x0 + 4, y], [x0 + (x1 - x0) * 0.3, y + 1.2], [x0 + (x1 - x0) * 0.6, y - 0.6], [x1 - 4, y + 0.6]]);
        }
      }
      g.restore();
    };
    // Iron gone to rust: a dark strap with rust blotches, round rivets, a rust run on the wood under it.
    const strap = (x, y0, y1, w = 7) => {
      g.fillStyle = `${RUST}.32)`;
      g.beginPath();
      g.moveTo(x - w / 2 + 1, y1);
      g.quadraticCurveTo(x - 1, y1 + 7, x + 1, y1 + 3);
      g.lineTo(x + w / 2 - 1, y1);
      g.fill();
      outlined(g, fadeV(g, y0, y1, IRN[0], IRN[2]), () => g.roundRect(x - w / 2, y0, w, y1 - y0, 1.2), 1.6);
      g.fillStyle = `${RUST}.55)`;
      for (let y = y0 + 5; y < y1 - 3; y += 9) {
        g.beginPath();
        g.ellipse(x + (((y * 7) % 5) - 2) * 0.5, y + 2, w * 0.32, 2.2, 0, 0, TAU);
        g.fill();
      }
      for (const y of [y0 + 4, y1 - 4]) {
        g.fillStyle = IRN[2];
        g.beginPath();
        g.arc(x, y, 1.9, 0, TAU);
        g.fill();
        g.fillStyle = IRN[0];
        g.beginPath();
        g.arc(x - 0.5, y - 0.5, 0.8, 0, TAU);
        g.fill();
      }
    };
    // A soft gold light off the coins, fading to nothing well inside the picture (no cut edge).
    if (open) {
      const f = g.createRadialGradient(0, -58, 4, 0, -62, 62);
      f.addColorStop(0, 'rgba(255,214,120,.42)');
      f.addColorStop(0.5, 'rgba(255,196,96,.14)');
      f.addColorStop(1, 'rgba(255,196,96,0)');
      g.fillStyle = f;
      g.fillRect(-66, -130, 132, 132);
    }
    // The fern behind its left foot.
    for (const [a, l] of [[-2.5, 26], [-2.1, 32], [-1.75, 24], [-2.85, 20]]) {
      const ex = -W - 2 + Math.cos(a) * l;
      const ey = Math.sin(a) * l;
      line(MOSS[2], 2.2, [[-W - 2, 0], [(-W - 2 + ex) / 2 - 2, ey / 2 - 4], [ex, ey]]);
      for (let k = 1; k < 6; k++) {
        const u = k / 6;
        const px = -W - 2 + (ex + W + 2) * u;
        const py = ey * u - Math.sin(u * Math.PI) * 4;
        g.fillStyle = k % 2 ? MOSS[1] : MOSS[0];
        g.beginPath();
        g.ellipse(px, py, 4.4 * (1 - u * 0.5), 1.6, a + 1.2, 0, TAU);
        g.ellipse(px, py, 4.4 * (1 - u * 0.5), 1.6, a - 1.2, 0, TAU);
        g.fill();
      }
    }
    // The lid. Open: tipped back past upright, its underside showing, rotten lining; shut: a low curved lid over the box.
    const LID = 26;
    if (open) {
      const top = -H - 52;
      const lidPath = () => g.roundRect(-W + 2, top, W * 2 - 4, 50, [12, 12, 2, 2]);
      planks(lidPath, -W, W, top, top + 50, 3, 1);
      g.fillStyle = 'rgba(16,12,8,.45)';
      g.fillRect(-W + 2, top, W * 2 - 4, 50);
      g.fillStyle = 'rgba(70,40,30,.85)';
      g.beginPath();
      g.roundRect(-W + 9, top + 7, W * 2 - 18, 36, 4);
      g.fill();
      // The lining, torn.
      g.fillStyle = 'rgba(26,18,12,.7)';
      g.beginPath();
      g.moveTo(-W + 20, top + 43);
      g.lineTo(-W + 26, top + 26);
      g.lineTo(-W + 31, top + 34);
      g.lineTo(-W + 36, top + 43);
      g.fill();
      ink(lidPath);
      for (const x of [-W + 14, W - 14]) strap(x, top + 1, top + 49);
      // Moss on its back edge, now on top.
      g.fillStyle = MOSS[1];
      g.beginPath();
      g.ellipse(-8, top + 1, 20, 4.2, 0, 0, TAU);
      g.ellipse(14, top + 2, 12, 3.4, 0, 0, TAU);
      g.fill();
      g.fillStyle = MOSS[0];
      g.beginPath();
      g.ellipse(-10, top - 0.5, 12, 1.8, 0, 0, TAU);
      g.fill();
    }
    // The right side: the front carried round the corner, in shade.
    const sidePath = () => {
      g.moveTo(W, 0);
      g.lineTo(W + dx, dy);
      g.lineTo(W + dx, dy - H);
      g.lineTo(W, -H);
      g.closePath();
    };
    planks(sidePath, W, W + dx, dy - H - 6, 6, 3, 0);
    g.fillStyle = 'rgba(14,12,8,.42)';
    g.beginPath();
    sidePath();
    g.fill();
    ink(sidePath);
    // The box.
    const boxPath = () => g.roundRect(-W, -H, W * 2, H, 2);
    planks(boxPath, -W, W, -H, 0, 3, 0);
    // The split in the middle plank, a sliver of dark through it.
    g.fillStyle = 'rgba(20,16,10,.85)';
    g.beginPath();
    g.moveTo(-26, -28);
    g.lineTo(-14, -26.2);
    g.lineTo(-4, -27.6);
    g.lineTo(6, -26.4);
    g.lineTo(-4, -26.6);
    g.lineTo(-14, -25);
    g.closePath();
    g.fill();
    // Shade gathering at the foot, damp.
    g.fillStyle = fadeV(g, -14, 0, 'rgba(20,24,14,0)', 'rgba(20,24,14,.4)');
    g.fillRect(-W, -14, W * 2, 14);
    ink(boxPath);
    if (open) {
      // The mouth: the inside dark, dull coins heaped in it.
      outlined(g, '#1a140e', () => {
        g.moveTo(-W + 2, -H);
        g.lineTo(-W + 2 + dx * 0.6, -H + dy * 0.9);
        g.lineTo(W + dx - 2, -H + dy * 0.9);
        g.lineTo(W, -H);
        g.closePath();
      }, 2);
      const coin = (x, y, s) => {
        outlined(g, fadeV(g, y - 3 * s, y + 3 * s, '#efd88a', '#b08a3a'), () => g.ellipse(x, y, 5.2 * s, 2.8 * s, 0, 0, TAU), 1.1);
        g.fillStyle = 'rgba(110,80,26,.8)';
        g.fillRect(x - 1.8 * s, y - 0.4, 3.6 * s, 0.9);
      };
      for (const [x, y, s] of [[-26, -H - 1, 0.9], [-14, -H - 3, 1], [-2, -H - 5, 1.1], [11, -H - 3.5, 1], [24, -H - 2, 0.9], [-8, -H - 8, 0.95], [5, -H - 9.5, 0.9], [34, -H - 3, 0.8]]) coin(x, y, s);
      // A soft glint, low.
      g.fillStyle = 'rgba(255,248,220,.8)';
      g.beginPath();
      g.ellipse(2, -H - 7, 3.2, 0.9, 0, 0, TAU);
      g.ellipse(2, -H - 7, 0.9, 3.2, 0, 0, TAU);
      g.fill();
    } else {
      // The shut lid: a low curve, its side carried round too.
      const lidSide = () => {
        g.moveTo(W, -H);
        g.lineTo(W + dx, -H + dy);
        g.quadraticCurveTo(W + dx, -H + dy - LID, W + dx - 6, -H + dy - LID - 2);
        g.lineTo(W - 6, -H - LID - 2);
        g.quadraticCurveTo(W, -H - LID, W, -H);
        g.closePath();
      };
      planks(lidSide, W - 6, W + dx, -H + dy - LID - 4, -H + 2, 2, 2);
      g.fillStyle = 'rgba(14,12,8,.42)';
      g.beginPath();
      lidSide();
      g.fill();
      ink(lidSide);
      const lidPath = () => {
        g.moveTo(-W, -H);
        g.quadraticCurveTo(-W, -H - LID, -W + 10, -H - LID - 2);
        g.lineTo(W - 10, -H - LID - 2);
        g.quadraticCurveTo(W, -H - LID, W, -H);
        g.closePath();
      };
      planks(lidPath, -W, W, -H - LID - 2, -H, 2, 1);
      ink(lidPath);
      for (const x of [-W + 14, W - 14]) strap(x, -H - LID - 1, -H + 1);
      // Moss over the lid: a cushion along its crown, lit on top, strands hanging over the front.
      const mossTop = () => {
        g.moveTo(-W + 4, -H - LID + 4);
        g.quadraticCurveTo(-W + 8, -H - LID - 6, -16, -H - LID - 7);
        g.quadraticCurveTo(0, -H - LID - 10, 14, -H - LID - 6);
        g.quadraticCurveTo(W + 2, -H - LID - 6, W + dx - 4, -H + dy - LID - 2);
        g.quadraticCurveTo(W + 2, -H - LID + 4, 22, -H - LID + 2);
        g.quadraticCurveTo(12, -H - LID + 6, 2, -H - LID + 1);
        g.quadraticCurveTo(-14, -H - LID + 7, -W + 4, -H - LID + 4);
        g.closePath();
      };
      outlined(g, MOSS[1], mossTop, 1.6);
      g.fillStyle = MOSS[0];
      g.beginPath();
      g.ellipse(-12, -H - LID - 5.5, 14, 2, -0.05, 0, TAU);
      g.ellipse(14, -H - LID - 4.5, 8, 1.6, 0.1, 0, TAU);
      g.fill();
      for (const [x, l] of [[-28, 9], [-20, 14], [-6, 7], [6, 11], [26, 8]]) {
        line(MOSS[2], 2, [[x, -H - LID + 3], [x + 1, -H - LID + 3 + l * 0.6], [x - 0.5, -H - LID + 3 + l]]);
        g.fillStyle = MOSS[1];
        g.beginPath();
        g.ellipse(x - 0.5, -H - LID + 3 + l, 1.6, 2.2, 0, 0, TAU);
        g.fill();
      }
    }
    // Rusted straps over the box, and the corner irons.
    for (const x of [-W + 14, W - 14]) strap(x, -H + 1, -1);
    for (const sx of [-1, 1]) {
      outlined(g, fadeV(g, -12, 0, IRN[0], IRN[2]), () => {
        g.moveTo(sx * W, 0);
        g.lineTo(sx * W, -12);
        g.lineTo(sx * (W - 4), -12);
        g.lineTo(sx * (W - 4), -4);
        g.lineTo(sx * (W - 12), -4);
        g.lineTo(sx * (W - 12), 0);
        g.closePath();
      }, 1.4);
    }
    // The hasp: shut, a rusted plate and an old padlock; open, the hasp hangs and the lock is gone.
    outlined(g, fadeV(g, -H - 4, -H + 18, IRN[0], IRN[2]), () => g.roundRect(-7, open ? -H + 2 : -H - 6, 14, open ? 18 : 20, 2), 1.6);
    g.fillStyle = `${RUST}.6)`;
    g.beginPath();
    g.ellipse(2, open ? -H + 12 : -H + 4, 4, 3, 0.3, 0, TAU);
    g.fill();
    if (!open) {
      g.strokeStyle = INK;
      g.lineWidth = 4.2;
      g.beginPath();
      g.arc(0, -H + 12, 5, Math.PI, 0);
      g.stroke();
      g.strokeStyle = IRN[0];
      g.lineWidth = 2;
      g.stroke();
      outlined(g, fadeV(g, -H + 11, -H + 24, '#7a6a52', '#3a3024'), () => g.roundRect(-7, -H + 11, 14, 13, 3), 1.6);
      g.fillStyle = `${RUST}.55)`;
      g.beginPath();
      g.ellipse(-2, -H + 20, 4, 2.4, 0, 0, TAU);
      g.fill();
      g.fillStyle = INK;
      g.fillRect(-1, -H + 15, 2, 5);
    }
    // A clump of moss up the left foot.
    outlined(g, MOSS[2], () => {
      g.moveTo(-W - 3, 1);
      g.quadraticCurveTo(-W - 4, -10, -W + 2, -12);
      g.quadraticCurveTo(-W + 8, -8, -W + 14, 1);
      g.closePath();
    }, 1.4);
    g.fillStyle = MOSS[1];
    g.beginPath();
    g.ellipse(-W + 1, -8, 4, 2, -0.4, 0, TAU);
    g.fill();
  });

// Everything of William's that moves or changes. `camp` is the room's last word on it.
function drawGears(g, road, l, right, now) {
  for (const gear of road.gears ?? []) {
    if (gear.x + gear.r < l || gear.x - gear.r > right) continue;
    g.save();
    g.translate(gear.x, gear.y);
    g.rotate(now * gear.s * 0.06);
    stamp(g, gearSprite(gear.r));
    g.restore();
  }
}
// Area 13's trophy chest: shut until you reach it.
function drawTrophyChest(g, road, camp, l, right) {
  const tr = road.trophy;
  if (tr && tr.x + CHEST_DX + 100 > l && tr.x + CHEST_DX - 100 < right) stamp(g, chestSprite(camp?.ph === 'trophy' || camp?.ph === 'goal' || !!camp?.lt), tr.x + CHEST_DX, tr.y);
}

// ---------- Area 10, The Drowned Way: Rods' rings, crates and raft, the iron grates, the barricade, and Shade's smoke at the end ----------
// My looks, all of them: wet black stone, rusted iron, old fish-crate wood and his brass lantern light, the grotto's palette carried on.

const RODS_IRON = ['#3c4148', '#8a919b'];
const RODS_RUST = 'rgba(150,80,40,.55)';

// A ring hangs on a chain from an iron plate bolted into the vault (Nov 29: the drains' brick; it was a stalactite in the old cave).
// hang: how far over the ring the vault is.
const ringSprite = (hang) =>
  sprite(`hookring${hang}`, [-16, -hang - 8, 32, hang + 30], (g) => {
    const top = -hang;
    outlined(g, RODS_IRON[0], () => g.roundRect(-11, top - 2, 22, 7, 2), 1.6);
    for (const x of [-7, 7]) {
      g.fillStyle = RODS_IRON[1];
      g.fillRect(x - 1, top, 2, 2);
    }
    // Links, flat and edge-on by turns, rust down the lower ones.
    for (let y = top + 6, n = 0; y < -20; y += 8, n++) {
      g.strokeStyle = INK;
      g.lineWidth = 3.4;
      g.beginPath();
      g.ellipse(0, y + 4, n % 2 ? 1.2 : 3.2, 5, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = n % 2 ? '#5a6068' : RODS_IRON[1];
      g.lineWidth = 1.6;
      g.stroke();
    }
    // The eye bolt and the ring, rust in the bottom of it.
    outlined(g, RODS_IRON[0], () => g.roundRect(-4, -18, 8, 9, 2), 1.6);
    for (const [color, width] of [
      [INK, 7],
      [RODS_IRON[1], 3.6],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.arc(0, 2, 11, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = RODS_RUST;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 2, 11, Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 2, 11, Math.PI * 1.15, Math.PI * 1.45);
    g.stroke();
  });

// One of Rods' catch crates: wet slats, iron corners, a rope handle and his fish burnt into the side. Feet at (0, 0).
const rodsCrateSprite = () =>
  sprite('rodscrate', [-19, -34, 38, 36], (g) => {
    const s = CRATE_SIZE;
    const wood = g.createLinearGradient(0, -s, 0, 0);
    wood.addColorStop(0, '#9a7246');
    wood.addColorStop(0.7, '#6a4a2a');
    wood.addColorStop(1, '#3a2614');
    outlined(g, wood, () => g.rect(-s / 2, -s, s, s), 2.2);
    g.strokeStyle = 'rgba(30,16,6,.75)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (const y of [-s * 0.66, -s * 0.33]) {
      g.moveTo(-s / 2 + 1, y);
      g.lineTo(s / 2 - 1, y);
    }
    g.moveTo(-s / 2 + 2, -s + 2);
    g.lineTo(s / 2 - 2, -2);
    g.stroke();
    // Waterline: the bottom has sat in the wet a long time.
    g.fillStyle = 'rgba(10,30,28,.45)';
    g.fillRect(-s / 2 + 1, -6, s - 2, 5);
    // His fish, burnt in.
    g.fillStyle = 'rgba(28,14,4,.8)';
    g.beginPath();
    g.ellipse(-1, -s * 0.5, 6, 3, 0, 0, Math.PI * 2);
    g.moveTo(5, -s * 0.5);
    g.lineTo(9, -s * 0.5 - 3.5);
    g.lineTo(9, -s * 0.5 + 3.5);
    g.closePath();
    g.fill();
    for (const [x, y] of [[-s / 2, -s], [s / 2, -s], [-s / 2, 0], [s / 2, 0]]) {
      outlined(g, RODS_IRON[0], () => g.rect(x - 3, y - 3, 6, 6), 1.2);
    }
    // The rope handle on top.
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(0, -s, 6, Math.PI, 0);
    g.stroke();
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1.6;
    g.stroke();
  });
const CRATE_SIZE = 30;

// Rods' raft: three logs lashed together, a pole at the back with his lantern on it, a coil of line. Its top-left corner at (0, 0).
const raftSprite = (w) =>
  sprite(`rodsraft${w}`, [-6, -96, w + 12, 116], (g) => {
    // The water it sits in, rippling out at the ends.
    g.strokeStyle = 'rgba(191,230,220,.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    for (const [x, y, len] of [[-4, 16, 18], [w - 14, 15, 20], [w * 0.3, 18, 30]]) {
      g.moveTo(x, y);
      g.lineTo(x + len, y);
    }
    g.stroke();
    for (let i = 0; i < 3; i++) logSide(g, 0, w, 3 + i * 0.01 + 4, 6.5);
    logEnd(g, w, 7, 6.5);
    g.fillStyle = '#d8c08a';
    g.fillRect(3, 0.5, w - 6, 2.4);
    // Lashings.
    for (const x of [12, w / 2, w - 12]) {
      g.strokeStyle = INK;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x - 3, 0);
      g.lineTo(x + 3, 13);
      g.stroke();
      g.strokeStyle = '#e2cf9f';
      g.lineWidth = 1.6;
      g.stroke();
    }
    // The pole and his lantern, lit.
    outlined(g, '#4a2f16', () => g.roundRect(8, -78, 6, 80, 2), 1.8);
    outlined(g, '#4a2f16', () => g.rect(10, -80, 18, 4), 1.4);
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(26, -76);
    g.lineTo(26, -66);
    g.stroke();
    const glow = g.createRadialGradient(26, -56, 1, 26, -56, 30);
    glow.addColorStop(0, 'rgba(255,214,130,.55)');
    glow.addColorStop(1, 'rgba(255,214,130,0)');
    g.fillStyle = glow;
    g.fillRect(-4, -86, 60, 60);
    outlined(g, '#6a5a3a', () => g.roundRect(20, -66, 12, 16, 3), 1.6);
    g.fillStyle = '#ffd890';
    g.fillRect(23, -62, 6, 9);
    // A coil of line on the logs.
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(w - 30, -3, 10, 4, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1.4;
    g.stroke();
  });

// The rock arch the barricade is built into. Feet at (0, 0), BAR_H inside.
const ARCH_IN = 34;
// The arch's opening, k in from its edge.
const openingPath = (g, k = 0) => {
  g.beginPath();
  g.moveTo(-ARCH_IN + k, 0);
  g.lineTo(-ARCH_IN - 2 + k, -BAR_H + 40);
  g.quadraticCurveTo(-ARCH_IN + 2 + k, -BAR_H - 6 + k, 0, -BAR_H - 10 + k);
  g.quadraticCurveTo(ARCH_IN - 2 - k, -BAR_H - 6 + k, ARCH_IN + 2 - k, -BAR_H + 40);
  g.lineTo(ARCH_IN - k, 0);
  g.closePath();
};
const archSprite = () =>
  sprite('bararch', [-92, -BAR_H - 60, 184, BAR_H + 64], (g) => {
    const dark = g.createLinearGradient(0, -BAR_H, 0, 0);
    dark.addColorStop(0, '#020303');
    dark.addColorStop(1, '#0a0f0e');
    g.fillStyle = dark;
    openingPath(g);
    g.fill();
    // Nov 29: Shade's black cut stone (it was the cave's rock): big blocks round the opening, a pale wax run from a candle on its sill.
    const rock = g.createLinearGradient(-90, 0, 90, 0);
    rock.addColorStop(0, '#0c0f10');
    rock.addColorStop(0.5, '#323a3c');
    rock.addColorStop(1, '#0a0c0d');
    const r = seeded(4517);
    for (const dir of [-1, 1]) {
      outlined(g, rock, () => {
        g.moveTo(dir * ARCH_IN, 0);
        g.lineTo(dir * (ARCH_IN + 2), -BAR_H + 40);
        g.quadraticCurveTo(dir * (ARCH_IN - 2), -BAR_H - 6, 0, -BAR_H - 10);
        g.lineTo(0, -BAR_H - 56);
        g.quadraticCurveTo(dir * 66, -BAR_H - 52, dir * 84, -BAR_H + 10);
        g.lineTo(dir * 86, 0);
        g.closePath();
      }, 2.2);
      // Its courses, and the voussoirs' joints fanning round the arch.
      g.strokeStyle = 'rgba(2,3,4,.75)';
      g.lineWidth = 1.4;
      g.beginPath();
      for (let y = -26; y > -BAR_H + 30; y -= 26 + r() * 6) {
        g.moveTo(dir * (ARCH_IN + 2), y);
        g.lineTo(dir * 86, y + (r() - 0.5) * 2);
        const jx = dir * (ARCH_IN + 16 + r() * 30);
        g.moveTo(jx, y);
        g.lineTo(jx, y - 24);
      }
      for (let k = 1; k < 5; k++) {
        const a = Math.PI / 2 - dir * (k / 5) * (Math.PI / 2);
        g.moveTo(Math.cos(a) * 40, -BAR_H + 34 - Math.sin(a) * 46);
        g.lineTo(Math.cos(a) * 78, -BAR_H + 34 - Math.sin(a) * 86);
      }
      g.stroke();
      g.strokeStyle = 'rgba(200,210,212,.14)';
      g.beginPath();
      g.moveTo(dir * 50, -BAR_H - 30);
      g.quadraticCurveTo(dir * 74, -BAR_H + 30, dir * 80, -60);
      g.stroke();
    }
    g.fillStyle = 'rgba(226,216,190,.5)';
    g.fillRect(-ARCH_IN - 12, -18, 4, 18);
  });

// The door in her arch (Nov 30, Adrian: the nailed planks looked cheap and out of place). Black oak boards filling the opening, three
// iron strap hinges with forked ends and rivets, a beam dropped across in iron brackets on the jambs, a chain and lock on it, her pale
// mask nailed over the beam. Drawn in the arch's own plane (drawHookWorld), so it never slides off the arch as you walk. Mine, unseen.
const DOOR_OAK = ['#0f0a06', '#21160e', '#2f2117', '#3f2d1e', '#56402c'];
const IRN = ['#0a0909', '#1b1a18', '#302d2a', '#55504a', '#8a8278'];
const DOOR_L = -ARCH_IN - 2;
const STRAPS = [-34, -116, -186];
const BEAM_Y = -100;
const BRACKET_X = 46;
function doorStrap(g, y, len, r) {
  const x1 = DOOR_L + len;
  g.fillStyle = IRN[0];
  g.beginPath();
  g.moveTo(DOOR_L - 3, y - 5.5);
  g.lineTo(x1 - 7, y - 5.5);
  g.lineTo(x1 + 1, y - 9);
  g.lineTo(x1 - 3, y);
  g.lineTo(x1 + 1, y + 9);
  g.lineTo(x1 - 7, y + 5.5);
  g.lineTo(DOOR_L - 3, y + 5.5);
  g.closePath();
  g.fill();
  g.fillStyle = IRN[2];
  g.fillRect(DOOR_L - 2, y - 4.2, len - 6, 8.4);
  g.fillStyle = IRN[3];
  g.fillRect(DOOR_L - 2, y - 4.2, len - 6, 1.2);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(DOOR_L - 2, y + 2.4, len - 6, 1.8);
  // The hinge's knuckle on the jamb side.
  outlined(g, IRN[1], () => g.roundRect(DOOR_L - 6, y - 8, 6, 16, 2), 1.2);
  for (let x = DOOR_L + 7; x < x1 - 6; x += 13.6) {
    g.fillStyle = 'rgba(120,60,26,.3)';
    g.fillRect(x - 0.6, y + 4, 1.2, 4 + r() * 12);
    g.fillStyle = IRN[0];
    g.beginPath();
    g.arc(x + 0.4, y + 0.4, 2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = IRN[4];
    g.beginPath();
    g.arc(x - 0.3, y - 0.4, 1.3, 0, Math.PI * 2);
    g.fill();
  }
}
// An iron bracket bolted to the stone, the beam lying in it.
function doorBracket(g, x, y, bent) {
  g.save();
  g.translate(x, y);
  if (bent) g.rotate(0.35);
  outlined(g, IRN[1], () => g.rect(-5, -11, 10, 21), 1.4);
  g.fillStyle = IRN[3];
  g.fillRect(-4, -10, 8, 1.2);
  for (const by of [-14, 13]) {
    g.fillStyle = IRN[0];
    g.beginPath();
    g.arc(0, by, 2.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = IRN[3];
    g.beginPath();
    g.arc(-0.5, by - 0.5, 1.2, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
// Her mask, pale, no mouth, nailed through the brow.
function doorMask(g, x, y) {
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.beginPath();
  g.ellipse(x + 1.5, y + 2, 9, 12, 0, 0, Math.PI * 2);
  g.fill();
  const m = g.createLinearGradient(0, y - 12, 0, y + 12);
  m.addColorStop(0, '#efece2');
  m.addColorStop(0.6, '#c7c4ba');
  m.addColorStop(1, '#8c8a82');
  g.fillStyle = m;
  g.beginPath();
  g.moveTo(x, y - 12);
  g.bezierCurveTo(x + 10, y - 12, x + 10, y + 2, x, y + 12);
  g.bezierCurveTo(x - 10, y + 2, x - 10, y - 12, x, y - 12);
  g.fill();
  g.fillStyle = '#0b0d0e';
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + d * 1.6, y - 3);
    g.lineTo(x + d * 6.6, y - 4.6);
    g.lineTo(x + d * 6, y - 1.4);
    g.lineTo(x + d * 1.8, y - 0.8);
    g.closePath();
    g.fill();
  }
  g.fillStyle = IRN[0];
  g.beginPath();
  g.arc(x, y - 8, 1.8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(120,60,26,.4)';
  g.fillRect(x - 0.5, y - 6.4, 1, 6);
}
const barDoorSprite = () =>
  sprite('bardoor', [-62, -BAR_H - 14, 124, BAR_H + 18], (g) => {
    const r = seeded(8821);
    g.save();
    openingPath(g, 1);
    g.clip();
    // Five boards, each its own tone, grain down it, a knot or two, a dark seam between.
    const n = 5;
    const bw = (ARCH_IN * 2 + 4) / n;
    for (let i = 0; i < n; i++) {
      const x = DOOR_L + i * bw;
      const t = r();
      const wood = g.createLinearGradient(x, 0, x + bw, 0);
      wood.addColorStop(0, DOOR_OAK[1]);
      wood.addColorStop(0.45, t < 0.4 ? DOOR_OAK[3] : t < 0.8 ? DOOR_OAK[2] : DOOR_OAK[4]);
      wood.addColorStop(1, DOOR_OAK[1]);
      g.fillStyle = wood;
      g.fillRect(x, -BAR_H - 14, bw, BAR_H + 16);
      g.strokeStyle = 'rgba(6,4,2,.5)';
      g.lineWidth = 0.8;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const gx = x + 2 + r() * (bw - 4);
        g.moveTo(gx, -BAR_H - 14);
        g.bezierCurveTo(gx + (r() - 0.5) * 3, -BAR_H * 0.66, gx + (r() - 0.5) * 3, -BAR_H * 0.33, gx + (r() - 0.5) * 2, 2);
      }
      g.stroke();
      if (r() < 0.7) {
        g.beginPath();
        g.ellipse(x + bw / 2 + (r() - 0.5) * 4, -50 - r() * (BAR_H - 90), 1.8, 4.5, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = 'rgba(255,220,170,.07)';
      g.fillRect(x + 0.8, -BAR_H - 14, 1, BAR_H + 16);
      g.fillStyle = '#050302';
      g.fillRect(x + bw - 1, -BAR_H - 14, 1.3, BAR_H + 16);
    }
    for (const y of STRAPS) doorStrap(g, y, ARCH_IN * 2 - 4, r);
    // Set back in the arch: shade under its head and in both reveals, the foot gone dark with wet.
    const head = g.createLinearGradient(0, -BAR_H - 10, 0, 0);
    head.addColorStop(0, 'rgba(0,0,0,.75)');
    head.addColorStop(0.22, 'rgba(0,0,0,.12)');
    head.addColorStop(0.88, 'rgba(0,0,0,.08)');
    head.addColorStop(1, 'rgba(10,16,14,.6)');
    g.fillStyle = head;
    g.fillRect(-62, -BAR_H - 14, 124, BAR_H + 18);
    const side = g.createLinearGradient(DOOR_L, 0, -DOOR_L, 0);
    side.addColorStop(0, 'rgba(0,0,0,.65)');
    side.addColorStop(0.14, 'rgba(0,0,0,0)');
    side.addColorStop(0.88, 'rgba(0,0,0,0)');
    side.addColorStop(1, 'rgba(0,0,0,.5)');
    g.fillStyle = side;
    g.fillRect(-62, -BAR_H - 14, 124, BAR_H + 18);
    g.restore();
    // The beam across, past the opening onto the stone, in its two brackets; a chain round it and a lock.
    const beam = g.createLinearGradient(0, BEAM_Y - 8, 0, BEAM_Y + 8);
    beam.addColorStop(0, DOOR_OAK[4]);
    beam.addColorStop(0.3, DOOR_OAK[3]);
    beam.addColorStop(1, DOOR_OAK[0]);
    outlined(g, beam, () => g.rect(-BRACKET_X - 9, BEAM_Y - 8, BRACKET_X * 2 + 18, 16), 1.6);
    g.strokeStyle = 'rgba(6,4,2,.5)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-BRACKET_X - 6, BEAM_Y - 2);
    g.bezierCurveTo(-20, BEAM_Y - 4, 10, BEAM_Y, BRACKET_X + 6, BEAM_Y - 3);
    g.moveTo(-BRACKET_X - 4, BEAM_Y + 3);
    g.bezierCurveTo(-10, BEAM_Y + 4, 20, BEAM_Y + 2, BRACKET_X + 4, BEAM_Y + 4);
    g.stroke();
    g.fillStyle = 'rgba(255,226,186,.16)';
    g.fillRect(-BRACKET_X - 8, BEAM_Y - 7, BRACKET_X * 2 + 16, 1.2);
    for (const d of [-1, 1]) doorBracket(g, d * BRACKET_X, BEAM_Y, false);
    // The chain: wrapped round the beam either side, sagging in to the lock.
    for (const d of [-1, 1]) {
      for (let k = 0; k <= 6; k++) {
        const u = k / 6;
        g.strokeStyle = k % 2 ? IRN[2] : IRN[3];
        g.lineWidth = 1.8;
        g.beginPath();
        g.ellipse(d * (30 - u * 26), BEAM_Y + 4 + Math.sin(u * Math.PI) * 9 + u * 6, k % 2 ? 1.2 : 3, 2.2, 0.3 * d, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.strokeStyle = IRN[3];
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, BEAM_Y + 13, 4, Math.PI, 0);
    g.stroke();
    outlined(g, '#5e4a24', () => g.roundRect(-6, BEAM_Y + 13, 12, 11, 2), 1.4);
    g.fillStyle = 'rgba(240,208,136,.35)';
    g.fillRect(-5, BEAM_Y + 14, 10, 1.2);
    g.fillStyle = '#0a0806';
    g.fillRect(-0.8, BEAM_Y + 17, 1.6, 4);
    doorMask(g, 0, -166);
  });
// What's left once the keg has blown it in: splintered board ends on the hinge straps, the beam gone, one bracket wrenched askew.
const barStubsSprite = () =>
  sprite('barstubs2', [-62, -BAR_H, 124, BAR_H + 4], (g) => {
    const r = seeded(3391);
    for (const y of STRAPS) {
      const len = 9 + r() * 9;
      outlined(g, DOOR_OAK[2], () => {
        g.moveTo(DOOR_L, y - 13);
        g.lineTo(DOOR_L + len, y - 11);
        g.lineTo(DOOR_L + len - 5, y - 5);
        g.lineTo(DOOR_L + len + 4, y + 1);
        g.lineTo(DOOR_L + len - 3, y + 7);
        g.lineTo(DOOR_L + len + 1, y + 12);
        g.lineTo(DOOR_L, y + 13);
        g.closePath();
      }, 1.2);
      // Charred where it split.
      g.fillStyle = 'rgba(4,3,2,.7)';
      g.fillRect(DOOR_L + len - 5, y - 11, 6, 23);
      doorStrap(g, y, len + 6, r);
    }
    doorBracket(g, -BRACKET_X, BEAM_Y, false);
    doorBracket(g, BRACKET_X, BEAM_Y + 3, true);
  });

// The iron grates Rods' plates lift, in place of Emman's doors: rock posts and a portcullis that slides up into the roof of the frame. Feet at (0, 0).
const GRATE_W = 44;
// Nov 29: in Rods' half its posts are brick piers with stone quoins and a stone lintel; in Shade's (`dark`), her black cut stone.
const GRATE_PIER = 26;
const grateFrameSprite = (dark) =>
  sprite(`grateframe${dark}`, [-84, -GATE_H - 70, 168, GATE_H + 74], (g) => {
    const r = seeded(6627);
    const top = -GATE_H - 40;
    for (const dir of [-1, 1]) {
      const x0 = dir < 0 ? -GRATE_W - GRATE_PIER : GRATE_W;
      outlined(g, dark ? '#15191b' : '#5e3423', () => g.rect(x0, top, GRATE_PIER, -top), 2.2);
      // Courses: brick, or her big cut blocks.
      const bh = dark ? 22 : 8;
      for (let y = top + 2, n = 0; y < -1; y += bh, n++) {
        const bw = dark ? 26 : 13;
        for (let x = x0 + (n % 2 ? -bw / 2 : 0); x < x0 + GRATE_PIER; x += bw) {
          const a = Math.max(x, x0 + 1);
          const b = Math.min(x + bw - 1, x0 + GRATE_PIER - 1);
          if (b <= a) continue;
          const t = r();
          g.fillStyle = dark ? `rgb(${30 + t * 18},${35 + t * 18},${37 + t * 18})` : `rgb(${110 + t * 40},${58 + t * 24},${38 + t * 16})`;
          g.fillRect(a, y + 0.8, b - a, bh - 1.6);
          g.fillStyle = dark ? 'rgba(200,210,210,.14)' : 'rgba(255,226,186,.2)';
          g.fillRect(a, y + 0.8, b - a, 1);
        }
      }
      // Quoins on its outer edge, long and short by turns and standing proud of it, so the edge is never one ruled line.
      const ox = dir < 0 ? x0 : x0 + GRATE_PIER;
      for (let y = top + 4, n = 0; y < -8; y += 18, n++) {
        const w = n % 2 ? 9 : 15;
        const h = 15 + r() * 2;
        const qx = dir < 0 ? ox - 2.5 : ox - w + 2.5;
        g.fillStyle = dark ? '#0a0c0d' : '#2a160e';
        g.fillRect(qx - 0.8, y - 0.8, w + 1.6, h + 1.6);
        g.fillStyle = dark ? `rgb(${44 + r() * 14},${50 + r() * 14},${52 + r() * 14})` : `rgb(${150 + r() * 24},${138 + r() * 20},${112 + r() * 16})`;
        g.fillRect(qx, y, w, h);
        g.fillStyle = dark ? 'rgba(200,210,210,.2)' : 'rgba(255,246,226,.45)';
        g.fillRect(qx, y, w, 1.2);
      }
      // Its light: lit on the inner face, dark on the outer.
      const sh = g.createLinearGradient(x0, 0, x0 + GRATE_PIER, 0);
      sh.addColorStop(0, dir < 0 ? 'rgba(4,3,2,.45)' : 'rgba(255,230,190,.06)');
      sh.addColorStop(1, dir < 0 ? 'rgba(255,230,190,.06)' : 'rgba(4,3,2,.45)');
      g.fillStyle = sh;
      g.fillRect(x0, top, GRATE_PIER, -top);
      // A cap stone on top, wider than the pier.
      outlined(g, dark ? '#3a4244' : '#b2a890', () => g.roundRect(x0 - 4, top - 10, GRATE_PIER + 8, 11, 2), 1.8);
    }
    // The lintel the grate hangs from, with the winch drum.
    outlined(g, dark ? '#2b3234' : '#9c927c', () => g.rect(-GRATE_W - 4, -GATE_H - 22, GRATE_W * 2 + 8, 16), 2);
    g.fillStyle = dark ? 'rgba(200,210,210,.18)' : 'rgba(255,246,226,.4)';
    g.fillRect(-GRATE_W - 2, -GATE_H - 21, GRATE_W * 2 + 4, 1.4);
    outlined(g, RODS_IRON[0], () => g.arc(0, -GATE_H - 14, 9, 0, Math.PI * 2), 1.8);
    g.strokeStyle = RODS_IRON[1];
    g.lineWidth = 1.4;
    g.beginPath();
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
      g.moveTo(Math.cos(a) * 3, -GATE_H - 14 + Math.sin(a) * 3);
      g.lineTo(Math.cos(a) * 8, -GATE_H - 14 + Math.sin(a) * 8);
    }
    g.stroke();
  });
const grateBarsSprite = () =>
  sprite('gratebars', [-GRATE_W, -GATE_H - 4, GRATE_W * 2, GATE_H + 18], (g) => {
    // Upright bars, spiked at the foot, with three crossbars riveted on, and rust running down from every rivet.
    for (let x = -GRATE_W + 7; x < GRATE_W; x += 11) {
      outlined(g, RODS_IRON[0], () => {
        g.moveTo(x - 2.5, -GATE_H);
        g.lineTo(x + 2.5, -GATE_H);
        g.lineTo(x + 2.5, 2);
        g.lineTo(x, 12);
        g.lineTo(x - 2.5, 2);
        g.closePath();
      }, 1.4);
      g.fillStyle = 'rgba(200,210,220,.35)';
      g.fillRect(x - 1.5, -GATE_H + 2, 1, GATE_H);
    }
    for (const y of [-24, -GATE_H * 0.5, -GATE_H + 18]) {
      outlined(g, '#4a5058', () => g.rect(-GRATE_W + 2, y - 4, GRATE_W * 2 - 4, 8), 1.6);
      for (let x = -GRATE_W + 7; x < GRATE_W; x += 11) {
        g.fillStyle = RODS_IRON[1];
        g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
        g.fillStyle = RODS_RUST;
        g.fillRect(x - 0.6, y + 4, 1.2, 8);
      }
    }
  });
function drawGrate(g, gate, shut, lit, bk = (fn) => fn()) {
  bk(() => stamp(g, grateFrameSprite(gate.x > 5000), gate.x, gate.y));
  g.save();
  g.beginPath();
  g.rect(gate.x - GRATE_W, gate.y - GATE_H - 6, GRATE_W * 2, GATE_H + 20);
  g.clip();
  stamp(g, grateBarsSprite(), gate.x, gate.y - (1 - shut) * (GATE_H - 14));
  g.restore();
  // One small lantern a plate, on the lintel: lit while its plate is down.
  bk(() => lit.forEach((on, i) => lamp(g, gate.x + (i - (lit.length - 1) / 2) * 18, gate.y - GATE_H - 34, on)));
}

// A plate in the cave floor: worn stone with a brass hook set in it, gold while it's held down.
const stonePlateSprite = (w, down) =>
  sprite(`splate${w}${down}`, [-w / 2 - 4, -12, w + 8, 18], (g) => {
    const sink = down ? 3 : 0;
    outlined(g, '#141a19', () => g.roundRect(-w / 2 - 2, -4, w + 4, 8, 2), 2);
    const top = g.createLinearGradient(0, -8 + sink, 0, sink);
    top.addColorStop(0, down ? '#9aa69c' : '#6a7670');
    top.addColorStop(1, down ? '#4a5650' : '#2c3532');
    outlined(g, top, () => g.roundRect(-w / 2, -8 + sink, w, 8, 2), 1.8);
    g.strokeStyle = down ? GOLD : '#7a6a42';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(2, -4.5 + sink, 2.6, -Math.PI * 0.55, Math.PI * 0.75);
    g.moveTo(-1, -2.5 + sink);
    g.lineTo(-3, -5 + sink);
    g.moveTo(4.6, -5 + sink);
    g.lineTo(4.6, -8 + sink);
    g.moveTo(-w / 2 + 6, -1.5 + sink);
    g.lineTo(w / 2 - 6, -1.5 + sink);
    g.stroke();
  });

// The way to Shade: a low black tunnel with smoke rolling out over the floor, and two pale points far back in it that may be eyes.
const shadeMouthSprite = () =>
  sprite('shademouth', [-110, -190, 220, 196], (g) => {
    const deep = g.createRadialGradient(0, -70, 6, 0, -70, 90);
    deep.addColorStop(0, '#000000');
    deep.addColorStop(0.6, '#050707');
    deep.addColorStop(1, '#141a19');
    outlined(g, deep, () => {
      g.moveTo(-46, 0);
      g.lineTo(-50, -96);
      g.quadraticCurveTo(-40, -150, 0, -154);
      g.quadraticCurveTo(40, -150, 50, -96);
      g.lineTo(46, 0);
      g.closePath();
    }, 2);
    g.fillStyle = 'rgba(232,236,240,.85)';
    for (const x of [-7, 7]) {
      g.beginPath();
      g.ellipse(x, -92, 1.8, 2.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    const rock = g.createLinearGradient(-100, 0, 100, 0);
    rock.addColorStop(0, '#0f1514');
    rock.addColorStop(0.5, '#3a4643');
    rock.addColorStop(1, '#0c1110');
    for (const dir of [-1, 1]) {
      outlined(g, rock, () => {
        g.moveTo(dir * 46, 0);
        g.lineTo(dir * 50, -96);
        g.quadraticCurveTo(dir * 40, -150, 0, -154);
        g.lineTo(0, -180);
        g.quadraticCurveTo(dir * 76, -176, dir * 94, -120);
        g.lineTo(dir * 104, -40);
        g.lineTo(dir * 92, 0);
        g.closePath();
      }, 2.2);
    }
    // Smoke spilling out across the floor.
    for (const [x, y, rx, a] of [[-30, -10, 46, 0.5], [24, -14, 40, 0.45], [0, -30, 34, 0.35], [-62, -6, 30, 0.3], [64, -8, 32, 0.3]]) {
      const puff = g.createRadialGradient(x, y, 2, x, y, rx);
      puff.addColorStop(0, `rgba(176,182,188,${a})`);
      puff.addColorStop(1, 'rgba(176,182,188,0)');
      g.fillStyle = puff;
      g.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    }
  });

// A low bank of smoke lying on the floor, thicker toward Shade.
function paintSmoke(g) {
  for (const [x, y, rx, a] of [[-80, -12, 60, 0.3], [-20, -20, 70, 0.34], [50, -14, 64, 0.32], [110, -26, 54, 0.26], [0, -46, 50, 0.18]]) {
    const puff = g.createRadialGradient(x, y, 2, x, y, rx);
    puff.addColorStop(0, `rgba(170,176,182,${a})`);
    puff.addColorStop(1, 'rgba(170,176,182,0)');
    g.fillStyle = puff;
    g.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }
}

// The door between Area 9 and Area 10 (Adrian, Nov 7): the end wall of William's room, rock up into the roof, with a riveted steel door in a
// brass-edged frame. Shut until you have your things back; open, the leaf stands swung back against the wall and the cave shows through,
// cold and dark with a drip of teal light. Its foot at (0, 0); the opening is DOOR_W wide.
const DOOR_W = 52;
const DOOR_H = 104;
const shopDoorSprite = (open) =>
  sprite(`shopdoor${open}`, [-80, -H - 60, 160, H + 64], (g) => {
    const r = seeded(5531);
    // The wall: rough rock all the way up, so the room really ends here.
    const rock = g.createLinearGradient(-78, 0, 78, 0);
    rock.addColorStop(0, '#0f1514');
    rock.addColorStop(0.5, '#343f3c');
    rock.addColorStop(1, '#0c1110');
    outlined(g, rock, () => {
      g.moveTo(-60, 0);
      g.lineTo(-72, -DOOR_H - 40);
      g.lineTo(-56, -H - 56);
      g.lineTo(58, -H - 56);
      g.lineTo(74, -DOOR_H - 60);
      g.lineTo(62, 0);
      g.closePath();
    }, 2.2);
    g.strokeStyle = 'rgba(4,8,8,.7)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const y = -DOOR_H - 20 - k * 44 - r() * 12;
      const x = -54 + r() * 30;
      g.moveTo(x, y);
      g.lineTo(x + 30 + r() * 50, y + (r() - 0.5) * 8);
    }
    g.stroke();
    g.fillStyle = 'rgba(150,230,200,.45)';
    for (let i = 0; i < 10; i++) g.fillRect(-56 + r() * 110, -H + r() * (H - DOOR_H - 20), 2.4, 1.2);
    // The way through: black and cold, a little cave light at the bottom.
    const beyond = g.createLinearGradient(0, -DOOR_H, 0, 0);
    beyond.addColorStop(0, '#020404');
    beyond.addColorStop(1, open ? '#123230' : '#020404');
    g.fillStyle = beyond;
    g.fillRect(-DOOR_W / 2, -DOOR_H, DOOR_W, DOOR_H);
    if (open) {
      g.fillStyle = 'rgba(160,220,206,.5)';
      for (const [x, y] of [[-10, -70], [8, -40], [-4, -20]]) g.fillRect(x, y, 1.2, 6);
    }
    // The frame: steel, brass-edged, bolted into the rock.
    for (const [x, y, w, h] of [[-DOOR_W / 2 - 8, -DOOR_H - 8, 8, DOOR_H + 8], [DOOR_W / 2, -DOOR_H - 8, 8, DOOR_H + 8], [-DOOR_W / 2 - 8, -DOOR_H - 12, DOOR_W + 16, 10]]) {
      outlined(g, '#3c4148', () => g.rect(x, y, w, h), 1.8);
    }
    g.strokeStyle = BRASS[1];
    g.lineWidth = 1.4;
    g.strokeRect(-DOOR_W / 2 - 5, -DOOR_H - 9, DOOR_W + 10, DOOR_H + 9);
    g.fillStyle = '#9aa2ab';
    for (let y = -DOOR_H + 6; y < 0; y += 16) for (const x of [-DOOR_W / 2 - 4, DOOR_W / 2 + 4]) g.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
    // His lamp over it, lit once it's open.
    outlined(g, open ? '#ffd890' : '#2c2622', () => g.roundRect(-7, -DOOR_H - 30, 14, 14, 3), 1.6);
    if (open) {
      const glow = g.createRadialGradient(0, -DOOR_H - 23, 2, 0, -DOOR_H - 23, 40);
      glow.addColorStop(0, `rgba(${LAMP},.5)`);
      glow.addColorStop(1, `rgba(${LAMP},0)`);
      g.fillStyle = glow;
      g.fillRect(-40, -DOOR_H - 63, 80, 80);
    }
    // The leaf: shut across the opening, or swung back flat against the wall on the hinge side.
    const leaf = (x, w) => {
      const steel = g.createLinearGradient(x, 0, x + w, 0);
      steel.addColorStop(0, '#5a6068');
      steel.addColorStop(0.5, '#8a919b');
      steel.addColorStop(1, '#4a5058');
      outlined(g, steel, () => g.rect(x, -DOOR_H, w, DOOR_H), 2);
      g.strokeStyle = 'rgba(20,24,28,.55)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (const y of [-DOOR_H * 0.66, -DOOR_H * 0.33]) {
        g.moveTo(x + 2, y);
        g.lineTo(x + w - 2, y);
      }
      g.stroke();
      g.fillStyle = '#c4ccd8';
      for (let y = -DOOR_H + 6; y < 0; y += 14) for (const px of [x + 4, x + w - 4]) g.fillRect(px - 1.1, y - 1.1, 2.2, 2.2);
      g.fillStyle = 'rgba(150,80,40,.5)';
      g.fillRect(x + 3, -10, w - 6, 6);
    };
    if (open) leaf(-DOOR_W / 2 - 22, 14);
    else {
      leaf(-DOOR_W / 2, DOOR_W);
      // The wheel that dogs it shut.
      outlined(g, '#3c4148', () => g.arc(8, -DOOR_H * 0.5, 9, 0, Math.PI * 2), 1.8);
      g.strokeStyle = BRASS[0];
      g.lineWidth = 1.6;
      g.beginPath();
      for (let a = 0; a < Math.PI; a += Math.PI / 3) {
        g.moveTo(8 + Math.cos(a) * 8, -DOOR_H * 0.5 + Math.sin(a) * 8);
        g.lineTo(8 - Math.cos(a) * 8, -DOOR_H * 0.5 - Math.sin(a) * 8);
      }
      g.stroke();
    }
  });

// Rods' old boat, holed and half sunk: the water layer drawn over it hides the rest. Its keel at (0, 0).
const rodsWreckSprite = () =>
  sprite('rodswreck', [-70, -50, 140, 56], (g) => {
    paintBoat(g);
    // Stove in: a black hole in the planks and a snapped gunwale.
    g.fillStyle = '#0a0705';
    g.beginPath();
    g.moveTo(-14, -26);
    g.lineTo(4, -24);
    g.lineTo(10, -12);
    g.lineTo(-2, -6);
    g.lineTo(-16, -12);
    g.closePath();
    g.fill();
    outlined(g, '#c9a06a', () => {
      g.moveTo(-20, -35);
      g.lineTo(-8, -46);
      g.lineTo(-4, -43);
      g.lineTo(-14, -31);
      g.closePath();
    }, 1.6);
    // Weed hanging off the side.
    g.strokeStyle = 'rgba(90,140,110,.8)';
    g.lineWidth = 2;
    g.beginPath();
    for (const x of [-44, -30, 22, 36]) {
      g.moveTo(x, -30);
      g.quadraticCurveTo(x + 4, -18, x - 2, -4);
    }
    g.stroke();
  });


// The dark around you on Shade's stretch: black everywhere but a ring of your own lantern light, which flickers a little.
const DARK = '#020405';
const DARK_R = 560;
const darkSprite = () =>
  sprite('shadedark', [-DARK_R, -DARK_R, DARK_R * 2, DARK_R * 2], (g) => {
    const hole = g.createRadialGradient(0, 0, 120, 0, 0, DARK_R);
    hole.addColorStop(0, 'rgba(2,4,5,0)');
    hole.addColorStop(0.3, 'rgba(2,4,5,.55)');
    hole.addColorStop(0.6, 'rgba(2,4,5,.92)');
    hole.addColorStop(1, DARK);
    g.fillStyle = hole;
    g.fillRect(-DARK_R, -DARK_R, DARK_R * 2, DARK_R * 2);
  });
export function drawShadeDark(g, view, x, y, amount, now) {
  if (amount <= 0) return;
  const s = 1 + Math.sin(now / 95) * 0.015 + Math.sin(now / 37) * 0.008;
  const r = DARK_R * s;
  g.save();
  g.globalAlpha = Math.min(1, amount) * 0.94;
  g.drawImage(darkSprite(), x - r, y - r, r * 2, r * 2);
  g.fillStyle = DARK;
  const l = view.l - SHAKE_ROOM;
  const t = view.t - SHAKE_ROOM;
  const w = view.w + SHAKE_ROOM * 2;
  const h = view.h + SHAKE_ROOM * 2;
  g.fillRect(l, t, w, y - r - t);
  g.fillRect(l, y + r, w, t + h - y - r);
  g.fillRect(l, y - r, x - r - l, r * 2);
  g.fillRect(x + r, y - r, l + w - x - r, r * 2);
  g.restore();
}

// Two pale points in the dark. open runs 0 (shut) to 1.
export function drawEyes(g, x, y, open, f = 1) {
  if (open <= 0) return;
  g.fillStyle = 'rgba(232,238,242,.9)';
  for (const dx of [-5, 5]) {
    g.beginPath();
    g.ellipse(x + dx + f * 2, y, 1.9, 2.8 * open, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// Everything Rods' road moves, from the room's latest numbers: crates (hc), the raft (hr), and the barricade (hb).
function drawHookWorld(g, road, camp, l, right) {
  const vx = (l + right) / 2;
  const now = performance.now();
  for (const w of road.wrecks ?? []) {
    if (road.drown) {
      if (w.x + 160 > l && w.x - 160 < right) drawDrownWreck(g, vx, w, DZ + 24, LAVA_Y - 2, now);
      continue;
    }
    if (w.x + 80 < l || w.x - 80 > right) continue;
    g.save();
    back(g, road, l, right, DZ + 24, () => {
      g.translate(w.x, LAVA_Y + 10);
      g.rotate(w.tilt);
      stamp(g, rodsWreckSprite());
    });
    g.restore();
  }
  for (const r of road.rings) if (r.x + 40 > l && r.x - 40 < right) stamp(g, ringSprite(Math.max(30, Math.round(r.y - yAt(drownRoof(road, r.x), -DZ - 4) + 4))), r.x, r.y);
  (road.bars ?? []).forEach((b, i) => {
    if (b.x + 100 < l || b.x - 100 > right) return;
    // Area 14 (Dec 5): a 2.5D gatehouse round the door, like its plate gates (drownart.js); its front pier goes over the fighters.
    if (road.drown) drawDrownDoorway(g, vx, b, camp?.hb?.[i] ? barStubsSprite() : barDoorSprite());
    // The door in the arch's own plane, so the two stay together from wherever you look.
    back(g, road, l, right, DZ - 4, () => {
      if (!road.drown) {
        stamp(g, archSprite(), b.x, b.y);
        stamp(g, camp?.hb?.[i] ? barStubsSprite() : barDoorSprite(), b.x, b.y);
      }
      // Blown in (Area 14's keg): the arch's mouth scorched, embers in what's left of the door.
      if (camp?.hb?.[i] && road.kegs) {
        softGlow(g, '0,0,0', b.x, b.y - 110, 70, 0.55, 120);
        for (let k = 0; k < 5; k++) softGlow(g, '255,140,50', b.x - 30 + ((k * 37) % 60), b.y - 20 - ((k * 53) % 160), 5, 0.5 + 0.4 * Math.sin(now / 90 + k * 2));
      }
    });
  });
  (road.kegs ?? []).forEach((k, i) => {
    if (!camp?.kg?.[i]?.[0] && k.x + 30 > l && k.x - 30 < right) {
      softGlow(g, '0,0,0', k.x, k.y - 1, 16, 0.5, 4);
      drawDrownKeg(g, k.x, k.y - 17);
    }
  });
  (road.rafts ?? []).forEach((def, i) => {
    const x = camp?.hr?.[i] ?? def.home;
    if (x + def.w + 40 > l && x - 40 < right) road.drown ? drownRaft(g, vx, x, def.y, def.w, now) : stamp(g, raftSprite(def.w), x, def.y);
  });
  const crates = camp?.hc ?? road.crates.map((c) => [c.x, c.y]);
  for (const [x, y] of crates) if (x + 20 > l && x - 20 < right) road.drown ? drawDrownCrate(g, vx, x, y) : stamp(g, rodsCrateSprite(), x, y);
}

const GATE_RISE_STEPS = 30;
const RISE_STEPS = 24;
const RISE_GAP = 10;

// Only what's on screen is drawn, from sprites, so a long road costs no more than a short one.
// ---------- Area 15, Lantern Row: a night town on the canals, its roofs, and the stair to the valley ----------
// Adrian's: night, a long town, shops below and something else upstairs, Japanese bridges in dark lacquered wood (not red), rooftops with gaps.
// Mine: every picture here. The town is all sprites (houses by kind and width, floors by tile), so nothing is drawn shape by shape per frame
// except the lantern cords, which are one curve each.

const LACQ = ['#4a3528', '#2a1c14', '#120b07'];
const TRIM = '#c9a24a';
const TILE = ['#3e4553', '#20252e', '#0c0f14'];
const PLASTER = ['#8e8776', '#5e584b', '#36322a'];
const LIT = ['#ffe6a8', '#f0b65e', '#b07028'];
// Mae's pond water, without her arena's own sky and lilies: the canals are the same water as the Five Eaves.
const CANAL_THEME = { still: true, calm: 0.35, stops: ['#34476a', '#15213a', '#09111f', '#03060d'], rim: '#cdbf94', crust: 'rgba(232,218,172,.07)', bubble: '#9fb0c8', heat: '80,110,160', mote: '#f2e39c' };

const tline = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
  g.lineCap = 'butt';
};
const vfade = (g, y0, y1, ...colors) => {
  const paint = g.createLinearGradient(0, y0, 0, y1);
  colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
  return paint;
};
const hfade = (g, x0, x1, ...colors) => {
  const paint = g.createLinearGradient(x0, 0, x1, 0);
  colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
  return paint;
};

// The long picture behind the town: navy sky thick with stars, the valley's mountains, and roofs behind roofs with a few windows lit.
function townBackdrop(g, view, r, left, top, wide, tall) {
  g.fillStyle = vfade(g, top, H + SHAKE_ROOM, '#03060d', '#08111f', '#101d33', '#18263c');
  g.fillRect(left, top, wide, tall + 40);
  for (let i = 0; i < wide / 7; i++) {
    const y = top + r() * 270;
    g.fillStyle = `rgba(236,232,214,${((0.2 + r() * 0.65) * (1 - (y - top) / 320)).toFixed(3)})`;
    const s = r() < 0.07 ? 2 : 1.2;
    g.fillRect(left + r() * wide, y, s, s);
  }
  // The valley's mountains: far and pale, then nearer and darker.
  for (const [h, base, color, bump] of [[170, 300, '#13213a', 0.0019], [110, 318, '#0d182b', 0.0037]]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left, H + SHAKE_ROOM);
    for (let x = left; x <= left + wide + 40; x += 30) g.lineTo(x, base - h * (0.5 + 0.35 * Math.sin(x * bump + h) + 0.15 * Math.sin(x * bump * 3.1)) - r() * 6);
    g.lineTo(left + wide + 40, H + SHAKE_ROOM);
    g.closePath();
    g.fill();
  }
  // Up on the last ridge, where the road is going: the valley's tiered roofs, small and far, on a hill of their own with pines on its crest
  // (Adrian, Nov 13: it floated). Mist lies in the hollow below it; more drifts live (town.js `drawValleyMist`).
  const px = left + wide - view.w * 0.55;
  for (let k = 0; k < 4; k++) {
    const w = 46 - k * 9;
    const y = 196 - k * 17;
    g.fillStyle = '#0a1322';
    g.fillRect(px - w * 0.32, y, w * 0.64, 17);
    g.beginPath();
    g.moveTo(px - w / 2 - 6, y + 2);
    g.quadraticCurveTo(px - w * 0.3, y - 2, px - w * 0.18, y - 7);
    g.lineTo(px + w * 0.18, y - 7);
    g.quadraticCurveTo(px + w * 0.3, y - 2, px + w / 2 + 6, y + 2);
    g.closePath();
    g.fill();
  }
  // Its spire, and a window lit on each of the two lower roofs.
  g.fillRect(px - 1, 133, 2, 14);
  g.fillStyle = 'rgba(255,214,140,.7)';
  g.fillRect(px - 2, 204, 4, 3);
  g.fillStyle = 'rgba(255,214,140,.45)';
  g.fillRect(px - 1.5, 186, 3, 2.4);
  // The hill, the near range's colour, its top just over the pagoda's foot so it stands in it, a wall along its brow.
  g.fillStyle = '#0d182b';
  g.beginPath();
  g.moveTo(px - 300, 340);
  g.bezierCurveTo(px - 170, 300, px - 90, 214, px - 30, 211);
  g.lineTo(px + 30, 211);
  g.bezierCurveTo(px + 90, 214, px + 190, 300, px + 320, 340);
  g.closePath();
  g.fill();
  g.fillRect(px - 44, 207, 88, 6);
  // Pines on its shoulders.
  for (const [dx, s] of [[-58, 1], [-74, 0.8], [56, 0.9], [70, 1.15], [88, 0.75]]) {
    const top = 211 + Math.abs(dx) * 0.42 - 34 * s;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const y = top + k * 9 * s;
      g.moveTo(px + dx - (6 + k * 3) * s, y + 12 * s);
      g.lineTo(px + dx, y);
      g.lineTo(px + dx + (6 + k * 3) * s, y + 12 * s);
    }
    g.fill();
    g.fillRect(px + dx - 1, top + 30 * s, 2, 8 * s);
  }
  // Mist in the hollow under it, thickest low, so the hill sinks into it.
  const mist = g.createLinearGradient(0, 220, 0, 300);
  mist.addColorStop(0, 'rgba(120,140,172,0)');
  mist.addColorStop(0.55, 'rgba(120,140,172,.16)');
  mist.addColorStop(1, 'rgba(120,140,172,.05)');
  g.fillStyle = mist;
  g.fillRect(px - 420, 220, 840, 80);
  // The castle keep on its hill (town.js), in the middle of the screen when you reach the canals.
  const keep = 5150;
  townCastle(g, left + view.w / 2 + SHAKE_ROOM + (keep - view.w / 2 + ROAD_LEFT) * ROAD_DRIFT, 300);
  // Roofs behind roofs: a far row and a near one, each with a few warm windows.
  for (const [base, scale, color, lit] of [[292, 0.62, '#0f1a2c', 0.3], [322, 1, '#0a111e', 0.45]]) {
    let x = left - 40;
    while (x < left + wide) {
      const w = (70 + r() * 90) * scale;
      roofSilhouette(g, x, base - (16 + r() * 46) * scale, w, color, r, lit);
      x += w + r() * 20 * scale;
    }
  }
}

function roofSilhouette(g, x, top, w, color, r, lit) {
  const eave = w * 0.14;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - eave, top + 16);
  g.quadraticCurveTo(x + w * 0.16, top + 9, x + w * 0.3, top);
  g.lineTo(x + w * 0.7, top);
  g.quadraticCurveTo(x + w * 0.84, top + 9, x + w + eave, top + 16);
  g.lineTo(x + w, top + 16);
  g.lineTo(x + w, H + SHAKE_ROOM);
  g.lineTo(x, H + SHAKE_ROOM);
  g.lineTo(x, top + 16);
  g.closePath();
  g.fill();
  for (let k = 0; k < 3; k++) {
    if (r() > lit) continue;
    g.fillStyle = r() < 0.5 ? 'rgba(255,214,140,.5)' : 'rgba(255,190,110,.32)';
    g.fillRect(x + 6 + r() * Math.max(4, w - 16), top + 24 + r() * 34, 5, 4);
  }
}

// The moon, drawn live so that something can cross it. It drifts slowly back as you walk the 12k.
const MOON_R = 34;
export const townMoon = (view) => ({ x: view.l + view.w * 0.74 - (view.l + ROAD_LEFT) * 0.025, y: view.t + 86, r: MOON_R });
const moonSprite = () =>
  sprite('townmoon', [-MOON_R - 26, -MOON_R - 26, MOON_R * 2 + 52, MOON_R * 2 + 52], (g) => {
    // A faint ring of pale light, then the disc with its seas.
    for (let k = 4; k >= 1; k--) {
      g.fillStyle = `rgba(240,234,210,${(0.025 * k).toFixed(3)})`;
      g.beginPath();
      g.arc(0, 0, MOON_R + 26 - k * 5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = vfade(g, -MOON_R, MOON_R, '#fbf6e6', '#e6dcbe');
    g.beginPath();
    g.arc(0, 0, MOON_R, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(160,150,120,.22)';
    for (const [x, y, s] of [[-10, -8, 9], [8, 6, 7], [-4, 14, 5], [13, -12, 4]]) {
      g.beginPath();
      g.arc(x, y, s, 0, Math.PI * 2);
      g.fill();
    }
  });

// ---------- The houses: a shop below, something else upstairs ----------

// What hangs in each shop's doorway: its colour, and an abstract mark in gold (no writing).
export const NOREN = {
  noodle: ['#2e3440', 'ring'],
  fish: ['#24364a', 'wave'],
  lantern: ['#3a2a1c', 'diamond'],
  tea: ['#3a241e', 'leaf'],
  dye: ['#1c2c48', 'stripe'],
  sweets: ['#4a3a24', 'dots'],
  pottery: ['#3e3026', 'ring'],
  blade: ['#1a1a1c', 'line'],
  bath: ['#2a3a48', 'wave'],
  home: ['#2a2420', null],
};

export function norenMark(g, kind, x, y) {
  g.strokeStyle = TRIM;
  g.fillStyle = TRIM;
  g.lineWidth = 1.6;
  g.beginPath();
  if (kind === 'ring') g.arc(x, y, 5, 0, Math.PI * 2);
  else if (kind === 'wave') {
    g.moveTo(x - 7, y + 1);
    g.quadraticCurveTo(x - 3.5, y - 5, x, y + 1);
    g.quadraticCurveTo(x + 3.5, y + 7, x + 7, y + 1);
  } else if (kind === 'diamond') {
    g.moveTo(x, y - 6);
    g.lineTo(x + 5, y);
    g.lineTo(x, y + 6);
    g.lineTo(x - 5, y);
    g.closePath();
  } else if (kind === 'leaf') {
    g.ellipse(x, y, 3, 6, 0.6, 0, Math.PI * 2);
  } else if (kind === 'stripe') {
    for (const d of [-4, 0, 4]) {
      g.moveTo(x - 6, y + d);
      g.lineTo(x + 6, y + d);
    }
  } else if (kind === 'dots') {
    for (const d of [-5, 0, 5]) g.moveTo(x + d + 2, y), g.arc(x + d, y, 2, 0, Math.PI * 2);
  } else if (kind === 'line') {
    g.moveTo(x, y - 7);
    g.lineTo(x, y + 7);
  }
  if (kind === 'dots') g.fill();
  else g.stroke();
}

// A hanging paper lantern, the town's light. Origin at the top of its cord.
export const townLanternSprite = (pale) =>
  sprite(`chochin${pale ? 1 : 0}`, [-10, -2, 20, 32], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 5);
    g.stroke();
    outlined(g, hfade(g, -8, 8, pale ? '#e8dcc0' : LIT[2], pale ? '#fff8e6' : LIT[0], pale ? '#cbbd9c' : LIT[1]), () => g.ellipse(0, 16, 7.4, 10.4, 0, 0, Math.PI * 2), 1.3);
    g.strokeStyle = 'rgba(90,50,10,.4)';
    g.lineWidth = 0.7;
    g.beginPath();
    for (const y of [10, 14, 18, 22]) {
      const w = 7 * Math.sqrt(1 - ((y - 16) / 10.4) ** 2);
      g.moveTo(-w, y);
      g.lineTo(w, y);
    }
    g.stroke();
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 4.4, 8.8, 2.6, 0.8), 1);
    outlined(g, '#1a1410', () => g.roundRect(-4.4, 25.6, 8.8, 2.6, 0.8), 1);
  });

// A lit paper window: warm paper behind a dark lattice.
export function townShoji(g, x, y, w, h, lit = true) {
  outlined(g, lit ? vfade(g, y, y + h, LIT[0], LIT[1]) : vfade(g, y, y + h, '#5a5446', '#36322a'), () => g.rect(x, y, w, h), 1.6);
  g.strokeStyle = 'rgba(40,24,10,.75)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 1; k < 3; k++) {
    g.moveTo(x + (w * k) / 3, y);
    g.lineTo(x + (w * k) / 3, y + h);
  }
  for (let k = 1; k < 4; k++) {
    g.moveTo(x, y + (h * k) / 4);
    g.lineTo(x + w, y + (h * k) / 4);
  }
  g.stroke();
}

export function steamWisps(g, x, y, r, n = 3) {
  g.fillStyle = 'rgba(230,226,214,.12)';
  for (let k = 0; k < n; k++) {
    g.beginPath();
    g.ellipse(x + (r() - 0.5) * 18, y - k * 12, 9 + k * 4, 5 + k * 2, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// What's on each shop's counter, between y 392 and 420.
export function shopGoods(g, shop, x0, w, r) {
  const mid = x0 + w / 2;
  if (shop === 'noodle') {
    outlined(g, vfade(g, 380, 404, '#6a6e74', '#2a2c30'), () => g.roundRect(mid - 38, 382, 34, 22, 6), 1.6);
    steamWisps(g, mid - 21, 374, r, 3);
    for (let k = 0; k < 3; k++) outlined(g, '#c8b48a', () => g.ellipse(mid + 14 + k * 12, 400 - k * 0, 6, 3, 0, 0, Math.PI * 2), 1);
  } else if (shop === 'fish') {
    outlined(g, '#2a3440', () => g.rect(mid - 50, 396, 100, 8), 1.4);
    for (let k = 0; k < 7; k++) outlined(g, hfade(g, mid - 48 + k * 14, mid - 36 + k * 14, '#e0e6ea', '#7d8a96'), () => g.ellipse(mid - 42 + k * 14, 393, 6, 2.6, 0.2, 0, Math.PI * 2), 0.9);
  } else if (shop === 'lantern') {
    for (let k = 0; k < 4; k++) stamp(g, townLanternSprite(k % 2 === 0), x0 + 30 + k * ((w - 60) / 3), 356);
  } else if (shop === 'tea') {
    for (let k = 0; k < 4; k++) outlined(g, vfade(g, 380, 402, '#6e5a46', '#3a2a1e'), () => g.roundRect(mid - 50 + k * 26, 384 - (k % 2) * 4, 16, 18 + (k % 2) * 4, 4), 1.2);
  } else if (shop === 'dye') {
    const blues = ['#2f4766', '#1c2c48', '#3d5d86', '#26364e'];
    for (let k = 0; k < 6; k++) outlined(g, blues[k % 4], () => g.rect(x0 + 18 + k * ((w - 50) / 6), 356, (w - 60) / 7, 30 + r() * 12), 1);
  } else if (shop === 'sweets') {
    outlined(g, '#2a2420', () => g.rect(mid - 40, 398, 80, 6), 1.4);
    for (let k = 0; k < 6; k++) {
      tline(g, '#a88a5a', 1, mid - 34 + k * 13, 397, mid - 34 + k * 13, 380);
      for (let b = 0; b < 3; b++) outlined(g, ['#e8dcc0', '#c9a87a', '#8aa06a'][b], () => g.arc(mid - 34 + k * 13, 395 - b * 5, 2.6, 0, Math.PI * 2), 0.8);
    }
    steamWisps(g, mid, 376, r, 2);
  } else if (shop === 'pottery') {
    outlined(g, LACQ[1], () => g.rect(x0 + 16, 378, w - 32, 3), 1);
    for (let k = 0; k < 6; k++) {
      const x = x0 + 26 + k * ((w - 52) / 5);
      outlined(g, ['#a8846a', '#6a7a76', '#c8b48a'][k % 3], () => g.ellipse(x, 372 - (k % 2) * 4, 6, 6 + (k % 2) * 3, 0, 0, Math.PI * 2), 1);
      outlined(g, ['#7a5a46', '#c8b48a'][k % 2], () => g.ellipse(x, 396, 8, 4, 0, 0, Math.PI * 2), 1);
    }
  } else if (shop === 'blade') {
    for (let k = 0; k < 4; k++) {
      outlined(g, '#121110', () => g.roundRect(mid - 40, 368 + k * 7, 80, 3, 1), 1);
      outlined(g, TRIM, () => g.rect(mid - 16, 367 + k * 7, 4, 5), 0.8);
    }
  } else if (shop === 'bath') {
    outlined(g, vfade(g, 386, 420, '#6e5034', '#3a2818'), () => g.roundRect(mid - 36, 388, 72, 30, 3), 1.6);
    tline(g, '#1a1410', 2, mid - 36, 396, mid + 36, 396, mid + 36, 408);
    steamWisps(g, mid, 380, r, 4);
  }
}

// The upper storey, 262 to 345.
export function upstairs(g, h, r) {
  const { w, up } = h;
  const bays = Math.max(2, Math.round(w / 110));
  const bw = (w - 16) / bays;
  for (let k = 0; k < bays; k++) {
    const x = 8 + k * bw + 8;
    const ww = bw - 16;
    if (up === 'shutters') {
      outlined(g, vfade(g, 274, 322, LACQ[1], LACQ[2]), () => g.rect(x, 274, ww, 48), 1.6);
      g.fillStyle = 'rgba(0,0,0,.4)';
      for (let y = 280; y < 322; y += 6) g.fillRect(x + 2, y, ww - 4, 1.2);
    } else townShoji(g, x, 276, ww, 44, up !== 'kiln' || k % 2 === 0);
  }
  if (up === 'laundry' || up === 'loft') {
    tline(g, LACQ[1], 2, 6, 284, w - 6, 284);
    const cloth = up === 'loft' ? ['#2f4766', '#1c2c48', '#3d5d86'] : ['#e6dfcc', '#c8c0ac', '#3d5d86', '#a8643e'];
    for (let x = 16; x < w - 20; x += 22 + r() * 18) outlined(g, cloth[Math.floor(r() * cloth.length)], () => g.rect(x, 284, 14 + r() * 8, (up === 'loft' ? 34 : 20) + r() * 10), 1);
  } else if (up === 'nets') {
    g.strokeStyle = 'rgba(200,190,160,.45)';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let x = 10; x < w - 10; x += 7) {
      g.moveTo(x, 300);
      g.quadraticCurveTo(x + 3, 316, x, 340);
    }
    for (let y = 304; y < 340; y += 7) {
      g.moveTo(10, y);
      g.lineTo(w - 10, y);
    }
    g.stroke();
  } else if (up === 'workshop') {
    for (let x = 24; x < w - 20; x += 36) stamp(g, townLanternSprite(x % 72 < 36), x, 282);
  } else if (up === 'screens') {
    // Two shapes behind the paper, kneeling: only shadows.
    g.fillStyle = 'rgba(60,32,12,.45)';
    for (const x of [w * 0.35, w * 0.62]) {
      g.beginPath();
      g.ellipse(x, 306, 7, 10, 0, 0, Math.PI * 2);
      g.ellipse(x, 292, 5, 5, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // The railing along the walkway, behind you: two rails, posts with gold caps.
  for (const y of [328, 337]) outlined(g, LACQ[1], () => g.rect(4, y, w - 8, 3), 1);
  for (let x = 6; x < w; x += Math.max(36, (w - 12) / Math.round((w - 12) / 44))) {
    outlined(g, LACQ[2], () => g.rect(x - 2, 324, 4, 21), 1);
    outlined(g, TRIM, () => g.arc(x, 323, 2.6, 0, Math.PI * 2), 0.8);
  }
}

// A roof seen from the street: a band of dark tiles with round ends at the eave and a ridge with gold-capped ends.
export function tiledRoof(g, x0, x1, eave, ridge, r) {
  const flare = 18;
  g.fillStyle = vfade(g, ridge, eave, TILE[1], TILE[0], TILE[2]);
  g.beginPath();
  g.moveTo(x0 - flare, eave - 6);
  g.quadraticCurveTo(x0 + 10, eave, x0 + 18, ridge);
  g.lineTo(x1 - 18, ridge);
  g.quadraticCurveTo(x1 - 10, eave, x1 + flare, eave - 6);
  g.lineTo(x1 + flare - 4, eave + 2);
  g.lineTo(x0 - flare + 4, eave + 2);
  g.closePath();
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = x0 + 4; x < x1; x += 7) {
    g.moveTo(x, ridge + 2);
    g.lineTo(x + (x - (x0 + x1) / 2) * 0.04, eave - 1);
  }
  g.stroke();
  g.fillStyle = 'rgba(190,200,215,.16)';
  for (let x = x0 + 4; x < x1; x += 7) g.fillRect(x + 1, ridge + 3, 1.2, eave - ridge - 6);
  // Round tile ends along the eave.
  g.fillStyle = TILE[2];
  for (let x = x0 - flare + 6; x < x1 + flare - 4; x += 7) {
    g.beginPath();
    g.arc(x, eave, 2.6, 0, Math.PI * 2);
    g.fill();
  }
  // The ridge, and its ends.
  outlined(g, vfade(g, ridge - 6, ridge + 1, '#4a5260', TILE[2]), () => g.rect(x0 + 12, ridge - 6, x1 - x0 - 24, 7), 1.6);
  for (const x of [x0 + 12, x1 - 12]) {
    outlined(g, TILE[2], () => {
      g.moveTo(x - 6, ridge + 1);
      g.quadraticCurveTo(x, ridge - 14, x + (x < (x0 + x1) / 2 ? -9 : 9), ridge - 13);
      g.lineTo(x + 6, ridge + 1);
      g.closePath();
    }, 1.4);
    tline(g, TRIM, 1, x - 3, ridge - 2, x + (x < (x0 + x1) / 2 ? -6 : 6), ridge - 11);
  }
}

// ---------- Props of the town ----------

function paintToro(g) {
  outlined(g, vfade(g, -74, 0, '#8a8a84', '#3e3f42'), () => {
    g.rect(-14, -6, 28, 6);
    g.rect(-5, -40, 10, 34);
    g.rect(-12, -46, 24, 6);
  }, 1.6);
  outlined(g, vfade(g, -62, -46, LIT[0], LIT[1]), () => g.rect(-8, -60, 16, 14), 1.4);
  tline(g, 'rgba(40,24,10,.7)', 1, 0, -60, 0, -46);
  outlined(g, vfade(g, -72, -60, '#8a8a84', '#3e3f42'), () => {
    g.moveTo(-17, -60);
    g.quadraticCurveTo(-6, -64, 0, -72);
    g.quadraticCurveTo(6, -64, 17, -60);
    g.closePath();
  }, 1.6);
  outlined(g, '#6a6a66', () => g.arc(0, -74, 3, 0, Math.PI * 2), 1.2);
}

function paintCart(g) {
  outlined(g, vfade(g, -30, -18, LACQ[0], LACQ[2]), () => g.rect(-44, -30, 78, 8), 1.6);
  tline(g, INK, 4, 34, -26, 48, -16);
  tline(g, LACQ[0], 2, 34, -26, 48, -16);
  for (const [x, w, c] of [[-38, 26, '#c8b48a'], [-10, 22, '#3d5d86'], [-28, 18, '#a8643e']]) outlined(g, c, () => g.roundRect(x, x === -28 ? -50 : -44, w, 14, 3), 1.3);
  for (const x of [-30, 20]) {
    outlined(g, '#2a1c14', () => g.arc(x, -12, 12, 0, Math.PI * 2), 1.8);
    g.strokeStyle = 'rgba(200,170,110,.5)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      g.moveTo(x, -12);
      g.lineTo(x + Math.cos((k * Math.PI) / 3) * 10, -12 + Math.sin((k * Math.PI) / 3) * 10);
    }
    g.stroke();
  }
}

function paintBarrels(g) {
  for (const [x, y] of [[-17, 0], [17, 0], [0, -28]]) {
    outlined(g, hfade(g, x - 15, x + 15, '#a8946a', '#e2d4ac', '#8c7a54'), () => g.roundRect(x - 15, y - 28, 30, 28, 5), 1.6);
    for (const dy of [-22, -6]) tline(g, '#3a2a18', 1.6, x - 15, y + dy, x + 15, y + dy);
    outlined(g, '#1a1410', () => g.rect(x - 6, y - 18, 12, 8), 1);
    norenMark(g, 'ring', x, y - 14);
  }
}

function paintCups(g) {
  outlined(g, vfade(g, -14, -8, LACQ[0], LACQ[2]), () => g.rect(-26, -14, 52, 5), 1.4);
  for (const x of [-22, 20]) outlined(g, LACQ[2], () => g.rect(x, -9, 3, 9), 1);
  outlined(g, vfade(g, -26, -14, '#5a5248', '#24201c'), () => g.ellipse(-8, -19, 7, 5.4, 0, 0, Math.PI * 2), 1.2);
  tline(g, INK, 1.8, -2, -20, 3, -23);
  for (const x of [6, 15]) outlined(g, '#d8ccb0', () => g.roundRect(x - 3, -21, 6, 6, 1.4), 1);
  g.fillStyle = 'rgba(230,226,214,.18)';
  for (const x of [6, 15]) {
    g.beginPath();
    g.ellipse(x, -26, 2.4, 3.6, 0.2, 0, Math.PI * 2);
    g.fill();
  }
}

function paintPost(g) {
  outlined(g, hfade(g, -6, 6, LACQ[0], LACQ[2]), () => g.rect(-6, -92, 12, 92), 1.6);
  outlined(g, '#2a1c14', () => g.rect(-8, -94, 16, 5), 1.2);
  // A throwing star, deep in the wood, and a strip of dark cloth caught on it. Nobody near.
  g.save();
  g.translate(6, -60);
  g.rotate(0.3);
  star(g, 0, 0, 7, INK);
  star(g, 0, 0, 5.4, '#c8ced8');
  g.restore();
  outlined(g, '#1c2230', () => {
    g.moveTo(8, -58);
    g.quadraticCurveTo(18, -52, 22, -38);
    g.lineTo(18, -37);
    g.quadraticCurveTo(14, -50, 7, -55);
    g.closePath();
  }, 1);
}

function paintPine(g) {
  // Dec 11: town.js's pine (pads, not outlined lenses), at prop size.
  townPine(g, seeded(5511), -4, 0, -96, [[-26, -60, 32], [20, -76, 28], [-4, -98, 24], [26, -40, 20]]);
}

// Lantern Row's storehouse crates, the steps up its walkway (Dec 12: flat boxes with nothing under them). Each its shade on what it
// stands on, a lit top seen from above, its moon side, frame boards round a braced face.
function paintClimb(g) {
  const crates = [[-38, 0, 36], [0, 0, 34], [-20, -36, 34], [-6, -70, 30]];
  // On the deck: one soft shade under the bottom pair, darkest at their feet.
  // The moon is up and right, so the shade leans left along the deck.
  g.fillStyle = 'rgba(4,6,12,.42)';
  g.beginPath();
  g.ellipse(-8, 0.8, 46, 4, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(4,6,12,.4)';
  g.fillRect(-39, -1.2, 74, 2.4);
  crates.forEach(([x, y, size], i) => {
    const top = y - size;
    outlined(g, vfade(g, top, y, '#8a6a44', '#4a3420'), () => g.rect(x, top, size, size), 1.6);
    // Frame boards round the face, the brace across it.
    g.strokeStyle = 'rgba(40,24,10,.55)';
    g.lineWidth = 1;
    g.strokeRect(x + 3.5, top + 3.5, size - 7, size - 7);
    tline(g, 'rgba(30,18,8,.6)', 1.2, x + 4, y - 4, x + size - 4, top + 4);
    // The moon side: the right edge lit, the left in shade.
    g.fillStyle = hfade(g, x, x + size * 0.55, 'rgba(8,8,18,.3)', 'rgba(8,8,18,0)');
    g.fillRect(x + 0.8, top + 0.8, size * 0.55, size - 1.6);
    g.fillStyle = 'rgba(232,214,180,.22)';
    g.fillRect(x + size - 3, top + 1, 1.6, size - 2);
    // Its top, seen from above, where nothing stands on it.
    const covered = crates.some(([cx, cy, cs], j) => j > i && Math.abs(cy - top) < 4 && cx < x + 4 && cx + cs > x + size - 4);
    if (!covered) {
      g.fillStyle = '#9c7c52';
      g.fillRect(x + 1, top - 3, size - 2, 3.2);
      g.fillStyle = 'rgba(244,226,190,.35)';
      g.fillRect(x + 2, top - 3, size - 4, 1);
    }
    // The shade of whatever stands on it, across its top.
    for (const [cx, cy, cs] of crates.slice(i + 1)) {
      if (Math.abs(cy - top) >= 4) continue;
      const a = Math.max(x + 0.8, cx - 3);
      const b = Math.min(x + size - 0.8, cx + cs + 3);
      if (b <= a) continue;
      g.fillStyle = 'rgba(8,6,10,.42)';
      g.fillRect(a, top + 0.8, b - a, 3.5);
      g.fillStyle = 'rgba(8,6,10,.18)';
      g.fillRect(a, top + 4.3, b - a, 3);
    }
  });
}

// The shutter the bay's way out rises as: a steel frame with the shutter rolled up into its drum, the night town showing through.
const SHUTTER_BOX = [-58, -152, 116, 156];
const shutterGateSprite = () =>
  sprite('shuttergate', SHUTTER_BOX, (g) => {
    g.fillStyle = vfade(g, -120, 0, '#0a1322', '#14223a');
    g.fillRect(-40, -122, 80, 122);
    g.fillStyle = 'rgba(255,214,140,.55)';
    for (const [x, y] of [[-26, -40], [-12, -52], [14, -36], [24, -58], [2, -30]]) g.fillRect(x, y, 3, 3);
    g.fillStyle = '#0a111e';
    g.beginPath();
    g.moveTo(-40, -22);
    for (let x = -40; x <= 40; x += 10) g.lineTo(x, -26 - ((x * 7) % 13));
    g.lineTo(40, 0);
    g.lineTo(-40, 0);
    g.closePath();
    g.fill();
    for (const x of [-52, 40]) outlined(g, hfade(g, x, x + 12, '#7d8186', '#25272a'), () => g.rect(x, -136, 12, 136), 2);
    outlined(g, vfade(g, -150, -124, '#7d8186', '#25272a'), () => g.roundRect(-56, -150, 112, 26, 6), 2);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let x = -50; x < 50; x += 6) g.fillRect(x, -146, 1.4, 18);
    g.fillStyle = 'rgba(255,226,170,.25)';
    for (const x of [-46, -16, 16, 46]) {
      g.beginPath();
      g.arc(x, -137, 1.6, 0, Math.PI * 2);
      g.fill();
    }
    // The shutter's bottom edge, just showing under the drum.
    outlined(g, '#4a4d50', () => g.rect(-40, -126, 80, 5), 1.4);
  });

// ---------- Area 16's lift (Adrian, Nov 9): down from the summit bay to the town, instead of walking out of the bay into it ----------

// One steel cage, standing in a doorway: mesh at the back, posts, a lamp, the call box on the right post, its gate folded up. The bay's and
// the yard's are the same cage. Mine: all of it.
function liftCage(g) {
  outlined(g, '#1b1f24', () => g.rect(-38, -112, 76, 112), 1.6);
  // The mesh is its back wall only, faint, so the car reads as open (Adrian, Nov 13: it looked shut).
  g.strokeStyle = 'rgba(125,129,134,.14)';
  g.lineWidth = 1;
  g.beginPath();
  for (let x = -34; x < 38; x += 8) {
    g.moveTo(x, -110);
    g.lineTo(x, -2);
  }
  for (let y = -104; y < 0; y += 8) {
    g.moveTo(-36, y);
    g.lineTo(36, y);
  }
  g.stroke();
  // The lamp, top left, and its warm pool.
  const pool = g.createRadialGradient(-10, -90, 2, -4, -40, 90);
  pool.addColorStop(0, 'rgba(255,214,140,.42)');
  pool.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = pool;
  g.fillRect(-38, -112, 76, 112);
  outlined(g, '#ffd98a', () => g.arc(-22, -98, 4, 0, Math.PI * 2), 1.2);
  // Posts, the head beam, the floor plate.
  for (const x of [-44, 38]) outlined(g, hfade(g, x, x + 6, '#7d8186', '#25272a'), () => g.rect(x, -118, 6, 118), 1.6);
  outlined(g, vfade(g, -124, -112, '#7d8186', '#25272a'), () => g.rect(-46, -124, 92, 12), 1.8);
  outlined(g, vfade(g, -5, 3, '#6b6f74', '#1e2022'), () => g.rect(-46, -5, 92, 8), 1.6);
  // Its floor lit by the lamp, and a gold step edge: you can walk in.
  g.fillStyle = 'rgba(255,214,140,.22)';
  g.fillRect(-38, -14, 76, 9);
  g.fillStyle = 'rgba(255,217,138,.85)';
  g.fillRect(-44, -5, 88, 2);
  // The gate, folded up under the beam.
  g.strokeStyle = '#5a5e63';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let x = -36; x < 38; x += 9) {
    g.moveTo(x, -112);
    g.lineTo(x + 9, -104);
    g.moveTo(x + 9, -112);
    g.lineTo(x, -104);
  }
  g.stroke();
  // The call box: a brass button lit gold.
  outlined(g, '#2e3134', () => g.rect(26, -70, 11, 20), 1.2);
  outlined(g, GOLD, () => g.arc(31.5, -60, 2.8, 0, Math.PI * 2), 1);
  // What holds it (Adrian, Nov 9: it looked like it floated): a steel sling round the car (crosshead, two stiles, a plank under the floor),
  // guide shoes top and bottom clamped on the rails, and three hoist ropes up from the hitch on the crosshead.
  for (const x of [-52, 46]) outlined(g, hfade(g, x, x + 6, '#8a8e93', '#2e3134'), () => g.rect(x, -146, 6, 154), 1.6);
  outlined(g, vfade(g, -150, -138, '#8a8e93', '#2e3134'), () => g.rect(-56, -150, 112, 12), 1.8);
  outlined(g, vfade(g, 2, 9, '#6b6f74', '#1e2022'), () => g.rect(-56, 2, 112, 7), 1.6);
  for (const x of [-34, 28]) outlined(g, '#3a3d41', () => g.rect(x, -138, 6, 14), 1.2);
  for (const y of [-148, -4]) {
    // From the stile out round the rail.
    for (const x of [-LIFT_RAIL - 7, 52]) {
      outlined(g, '#25272a', () => g.rect(x, y, 14, 12), 1.4);
      g.fillStyle = '#c9a24a';
      g.fillRect(x + 6, y + 5, 2, 2);
    }
  }
  outlined(g, '#3a3d41', () => g.rect(-10, -158, 20, 9), 1.4);
  for (const x of [-5, 0, 5]) {
    g.fillStyle = '#c9a24a';
    g.fillRect(x - 1.5, -152, 3, 3);
  }
}
// The guide rails' centres, either side of the car.
export const LIFT_RAIL = 59;
// Two guide rails from `top` to `bottom`, with joint plates every 60, and the hoist ropes from the hitch up to `top`.
function liftRails(g, top, bottom) {
  for (const x of [-LIFT_RAIL - 3, LIFT_RAIL - 3]) {
    outlined(g, hfade(g, x, x + 6, '#9a9ea3', '#3a3d41'), () => g.rect(x, top, 6, bottom - top), 1.4);
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (let y = bottom - 60; y > top; y -= 60) g.fillRect(x - 1, y, 8, 3);
  }
  for (const x of [-5, 0, 5]) tline(g, '#1e2022', 1.6, x, -156, x, top);
}

// In the bay's doorway: rails and ropes up to the shutter's drum.
function paintLiftCage(g) {
  liftRails(g, -166, 4);
  liftCage(g);
}

// The lift's foot in his yard: the mountain coming down to the street on the left, the lift's steel tower standing against it and going up out
// of sight, and the cage at the bottom. The cliff is the world's left edge once you're down (`left` in the road).
function paintLiftFoot(g) {
  const r = seeded(1190);
  const top = -760;
  // The cliff: dark rock, moonlit on its right edge, ledges and cracks.
  const edge = [];
  for (let y = top; y <= 100; y += 40) edge.push([-60 + (r() - 0.5) * 22, y]);
  outlined(g, hfade(g, -176, -40, '#05070c', '#0d1220', '#151b2c'), () => {
    g.moveTo(-176, top);
    for (const [x, y] of edge) g.lineTo(x, y);
    g.lineTo(-176, 100);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(190,204,230,.28)';
  g.lineWidth = 1.4;
  g.beginPath();
  edge.forEach(([x, y], i) => (i ? g.lineTo(x - 2, y) : g.moveTo(x - 2, y)));
  g.stroke();
  for (let y = top + 30; y < 60; y += 50 + r() * 40) tline(g, 'rgba(0,0,0,.5)', 1.4, -170, y, -110 + r() * 40, y + 6 + r() * 10);
  // The tower: two outer columns, X braces between them, a lamp every few braces; the guide rails and ropes inside it.
  for (const x of [-78, 70]) outlined(g, hfade(g, x, x + 8, '#7d8186', '#25272a'), () => g.rect(x, top, 8, top * -1), 1.6);
  for (let y = -170; y > top; y -= 90) {
    tline(g, '#3a3d41', 3, -70, y, 70, y - 90);
    tline(g, '#3a3d41', 3, 70, y, -70, y - 90);
    outlined(g, '#4a4d50', () => g.rect(-78, y - 4, 156, 6), 1.2);
  }
  for (let y = -220; y > top; y -= 270) {
    g.fillStyle = 'rgba(255,214,140,.16)';
    g.beginPath();
    g.arc(86, y, 14, 0, Math.PI * 2);
    g.fill();
    outlined(g, '#ffd98a', () => g.arc(86, y, 3.4, 0, Math.PI * 2), 1);
  }
  // A concrete plinth under the tower, the rails standing on it, the cage on its buffers.
  outlined(g, vfade(g, 0, 40, '#4a4d50', '#1e2022'), () => g.rect(-84, 0, 168, 60), 1.6);
  liftRails(g, top, 2);
  liftCage(g);
  for (const x of [-48, 40]) outlined(g, '#c9a24a', () => g.rect(x, 9, 8, 6), 1.2);
}

// What the bay looks out on, past its end wall, until you take the lift: the summit's night sky, the far peaks, the cloud sea. It hides the
// town, which is far below. Drawn over the world, so the bay's molten metal doesn't run on under the clouds.
const SUMMIT_OUT_W = 1800;
const summitOutSprite = (cam, view = { ...cam, t: camT(cam.t) }) =>
  latestSprite('summitout', `summitout${Math.round(view.t)},${Math.round(view.h)}`, [BAY_END + 24, view.t - SHAKE_ROOM, SUMMIT_OUT_W, view.h + SHAKE_ROOM * 2], (g) => {
    const left = BAY_END + 24;
    const top = view.t - SHAKE_ROOM;
    const tall = view.h + SHAKE_ROOM * 2;
    const r = seeded(9190);
    g.fillStyle = vfade(g, top, top + tall * 0.75, '#060b18', '#0e1930', '#1a2845');
    g.fillRect(left, top, SUMMIT_OUT_W, tall);
    for (let i = 0; i < SUMMIT_OUT_W / 6; i++) {
      g.globalAlpha = 0.25 + r() * 0.65;
      g.fillStyle = r() < 0.15 ? '#fff1d0' : '#dfe7fa';
      const s = 0.6 + r() * 1.2;
      g.fillRect(left + r() * SUMMIT_OUT_W, top + r() * (300 - top), s, s);
    }
    g.globalAlpha = 1;
    farPeaks(g, r, left, SUMMIT_OUT_W);
    cloudSea(g, r, left, SUMMIT_OUT_W, top + tall);
  });
export function drawSummitOut(g, view) {
  if (view.l + view.w > BAY_END + 24) stamp(g, summitOutSprite(view));
}

// The Hidden Valley's gate at the top of the stair: two lacquered pillars, a lower beam, and a top beam that sweeps up at both ends.
const valleyGateSprite = () =>
  sprite('valleygate', [-96, -186, 192, 190], (g) => {
    for (const x of [-62, 52]) {
      outlined(g, '#1a1410', () => g.rect(x - 4, -8, 18, 8), 1.6);
      outlined(g, hfade(g, x, x + 10, LACQ[0], LACQ[2]), () => g.rect(x, -150, 10, 142), 1.8);
      for (const y of [-120, -22]) tline(g, TRIM, 1.4, x, y, x + 10, y);
    }
    outlined(g, vfade(g, -128, -118, LACQ[0], LACQ[2]), () => g.rect(-76, -128, 152, 9), 1.6);
    outlined(g, vfade(g, -170, -150, LACQ[0], LACQ[2]), () => {
      g.moveTo(-92, -170);
      g.quadraticCurveTo(0, -158, 92, -170);
      g.lineTo(86, -152);
      g.quadraticCurveTo(0, -144, -86, -152);
      g.closePath();
    }, 1.8);
    g.strokeStyle = TRIM;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-90, -167);
    g.quadraticCurveTo(0, -155, 90, -167);
    g.stroke();
    // A plaque with their crest: past this gate is their ground (Adrian, Nov 13).
    outlined(g, '#120b07', () => g.rect(-13, -151, 26, 28), 1.4);
    outlined(g, TRIM, () => g.rect(-10, -148, 20, 22), 1);
    outlined(g, '#120b07', () => g.rect(-8, -146, 16, 18), 0.8);
    clanCrest(g, 0, -137, 6.6, TRIM, '#120b07');
    // Two lanterns hung from the lower beam.
    stamp(g, townLanternSprite(false), -40, -119);
    stamp(g, townLanternSprite(false), 40, -119);
  });

// ---------- Mae and Kalpe's crest (Adrian, Nov 13: a clan sign marking their ground, from the end of Lantern Row on; to be reused in later
// areas). Mine, unconfirmed: the design. Her war fan open over his grapple, in a ring. gold: the crest; bg: the surface, cut through for the ribs.
export function clanCrest(g, x, y, r, gold = '#d9b25a', bg = '#120b07') {
  const py = r * 0.22;
  const fr = r * 0.66;
  g.save();
  g.translate(x, y);
  g.lineCap = 'round';
  g.strokeStyle = gold;
  g.lineWidth = Math.max(0.9, r * 0.11);
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = gold;
  g.beginPath();
  g.moveTo(0, py);
  g.arc(0, py, fr, Math.PI * 1.13, Math.PI * 1.87);
  g.closePath();
  g.fill();
  g.strokeStyle = bg;
  g.lineWidth = Math.max(0.6, r * 0.06);
  g.beginPath();
  for (let k = 1; k < 5; k++) {
    const a = Math.PI * (1.13 + 0.148 * k);
    g.moveTo(Math.cos(a) * fr * 0.3, py + Math.sin(a) * fr * 0.3);
    g.lineTo(Math.cos(a) * fr * 0.92, py + Math.sin(a) * fr * 0.92);
  }
  g.stroke();
  g.strokeStyle = gold;
  g.lineWidth = Math.max(0.8, r * 0.1);
  g.beginPath();
  g.moveTo(0, py);
  g.lineTo(0, r * 0.7);
  for (const s of [-1, 1]) {
    g.moveTo(0, r * 0.7);
    g.quadraticCurveTo(s * r * 0.36, r * 0.66, s * r * 0.42, r * 0.36);
  }
  g.stroke();
  g.lineCap = 'butt';
  g.restore();
}

// Their banner: a tall pole with a crossbar, the cloth lashed down the pole (paintClanCloth), on a stone foot. Origin at the foot.
export const BANNER_TOP = -146;
const BANNER_CLOTH = '#141924';
function paintClanPole(g, h = 150) {
  outlined(g, vfade(g, -10, 0, '#8a8a84', '#3e3f42'), () => g.rect(-7, -8, 14, 8), 1.4);
  outlined(g, hfade(g, -2, 2, LACQ[0], LACQ[2]), () => g.rect(-2, -h, 4, h - 8), 1.4);
  outlined(g, LACQ[1], () => g.rect(-2, -h + 3, 30, 3.4), 1.2);
  outlined(g, TRIM, () => g.arc(0, -h - 2, 2.4, 0, Math.PI * 2), 1);
}
// The cloth, its top left corner at the origin: Mae's red at the head, the crest in gold, three gold lozenges down to a fringe.
export function paintClanCloth(g, h = 104, w = 24) {
  outlined(g, vfade(g, 0, h, '#1d2433', BANNER_CLOTH, '#0a0d14'), () => g.rect(0, 0, w, h), 1.4);
  g.fillStyle = '#7d1f2a';
  g.fillRect(0.8, 0.8, w - 1.6, 9);
  g.fillStyle = TRIM;
  g.fillRect(0.8, 9.8, w - 1.6, 1);
  g.strokeStyle = 'rgba(201,162,74,.5)';
  g.lineWidth = 0.8;
  g.strokeRect(2.6, 12.6, w - 5.2, h - 15.2);
  clanCrest(g, w / 2, 26, w * 0.36, TRIM, BANNER_CLOTH);
  for (let k = 0; k < 3; k++) {
    const y = 48 + k * ((h - 60) / 2);
    g.beginPath();
    g.moveTo(w / 2, y - 3);
    g.lineTo(w / 2 + 2.4, y);
    g.lineTo(w / 2, y + 3);
    g.lineTo(w / 2 - 2.4, y);
    g.closePath();
    g.fill();
  }
  g.fillStyle = '#7d1f2a';
  for (let x = 1.5; x < w - 1; x += 3.4) g.fillRect(x, h, 1.6, 4);
}
export const clanPoleSprite = () => sprite('clanpole', [-10, -156, 44, 158], (g) => paintClanPole(g));
export const clanClothSprite = () => sprite('clancloth', [-2, -2, 28, 112], (g) => paintClanCloth(g));
// Straight into a baked picture (Area 17's arena): a shorter one, still.
export function clanBanner(g, x, foot, f = 1) {
  g.save();
  g.translate(x, foot);
  g.scale(0.82 * f, 0.82);
  paintClanPole(g);
  g.translate(2, BANNER_TOP + 4);
  paintClanCloth(g);
  g.restore();
}

// The boundary board at the foot of the stair: two posts, a little roof, a black board with the crest. No writing. Origin at its feet.
export const clanSignSprite = () =>
  sprite('clansign', [-46, -104, 92, 106], (g) => {
    for (const x of [-30, 26]) outlined(g, hfade(g, x, x + 4, LACQ[0], LACQ[2]), () => g.rect(x, -84, 4, 84), 1.4);
    outlined(g, vfade(g, -76, -26, '#1a1410', '#0c0806'), () => g.rect(-36, -76, 72, 48), 1.8);
    outlined(g, TRIM, () => g.rect(-32, -72, 64, 40), 0.9);
    g.fillStyle = '#0c0806';
    g.fillRect(-31, -71, 62, 38);
    clanCrest(g, 0, -52, 14, TRIM, '#0c0806');
    g.fillStyle = TRIM;
    for (const x of [-24, 20]) g.fillRect(x, -53, 4, 2);
    outlined(g, vfade(g, -100, -84, '#3e4553', '#14181e'), () => {
      g.moveTo(-44, -82);
      g.quadraticCurveTo(-20, -90, 0, -100);
      g.quadraticCurveTo(20, -90, 44, -82);
      g.lineTo(40, -78);
      g.lineTo(-40, -78);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(236,232,214,.25)';
    g.fillRect(-36, -82, 72, 1.2);
  });

// What Kalpe and Mae leave behind on the roofs (client.js decides when). A shape that is only a shape: no colour, no name.
export function drawTownShadow(g, hero, x, y, f, alpha = 1, scale = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.scale(scale, scale);
  // A thin edge of moonlight on the side toward the moon, so the shape reads against the night.
  stamp(g, silhouetteSprite(hero, f, 'rgba(214,222,236,.55)'), 1.2, -1.2);
  stamp(g, silhouetteSprite(hero, f));
  g.restore();
}

// ---------- Area 15's first screen: the Mech Bay, as the fight left it ----------

// The bay's hall, wall and door, as one world sprite: it stays where it stood, and past its end wall the town's sky opens up.
const BAY_END = W + 40;
const bayHallSprite = (cam, view = { ...cam, t: camT(cam.t) }) =>
  latestSprite('bayhall', `bayhall${Math.round(view.t)},${Math.round(view.h)}`, [-80, view.t - SHAKE_ROOM, BAY_END + 110, view.h + SHAKE_ROOM * 2], (g) => {
    const top = view.t - SHAKE_ROOM;
    const tall = view.h + SHAKE_ROOM * 2;
    bayBackdrop(g, view, seeded(4217 + BAY_MAP * 991), -80, top, BAY_END + 80, tall);
    // Its end wall: a riveted steel column, the hall's last.
    outlined(g, hfade(g, BAY_END - 10, BAY_END + 26, '#4a4d50', '#25272a', '#0c0d0e'), () => g.rect(BAY_END - 10, top, 36, tall), 2);
    for (let y = top + 20; y < top + tall; y += 28) {
      g.fillStyle = 'rgba(255,226,170,.16)';
      g.beginPath();
      g.arc(BAY_END + 8, y, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  });
function bayBackdrop(g, view, r, left, top, wide, tall) {
  bayHall(g, view, r, left, top, wide, tall);
  for (const l of BAY_LAMPS.slice(0, 2)) {
    const pool = g.createRadialGradient(l.x, l.y + l.cord + 120, 10, l.x, l.y + l.cord + 120, 150);
    pool.addColorStop(0, `rgba(${LAMP},.07)`);
    pool.addColorStop(1, `rgba(${LAMP},0)`);
    g.fillStyle = pool;
    g.fillRect(l.x - 150, l.y + l.cord - 30, 300, 300);
  }
  bayWall(g, r);
  bayDoor(g);
}

// Its racks, floors and cradle, exactly where the fight had them, stamped in the world.
const bayWorldSprite = () =>
  sprite('bayroad', [0, 90, W, LAVA_Y + 46 - 90], (g) => {
    bayRack(g, 20, 110);
    bayRack(g, 850, 940);
    for (const pl of MAPS[BAY_MAP].platforms) {
      if (!pl.hot) continue;
      if (pl.w > 400) bayFloor(g, pl, seeded(5300 + pl.x));
      else if (pl.y <= 195) bayCab(g, pl, seeded(5300 + pl.x));
      else if (pl.y === 270) bayGantry(g, pl, seeded(5300 + pl.x));
      else bayStep(g, pl, seeded(5300 + pl.x));
    }
    bayCradle(g);
    bayFloorDress(g, seeded(5311));
  });
// ---------- Area 3, live (Adrian, Nov 15: "triple A"): contact shadows, chimney smoke, lamplight, sun rays, dust, falling needles, and a
// dark foreground along the bottom of the screen moving faster than the world. Everything baked once; per frame only stamps, a few dozen
// arcs and rects. Spots, counts, colours and speeds mine.
const WOODS_SPOTS = {
  lodge: { smoke: [[-74, -262]], glow: [[-72, -58, 1], [152, -145, 0.8], [94, -72, 0.7]] },
  den: { smoke: [[80, -262]], glow: [[82, -58, 1], [-84, -145, 0.8], [-34, -72, 0.7]] },
  shack: { smoke: [[-35, -156]], glow: [[28, -55, 0.8], [93, -100, 0.6]] },
  cliffhome: { smoke: [], glow: [[-70, 76, 0.6]], bees: [[4, 168], [36, 168], [76, 186]] },
  // Areas 4 and 5 (Nov 15): the tents' lamps, the fire's smoke over everyone (its flames are drawCampFlames).
  tent: { smoke: [], glow: [[0, -14, 0.55]] },
};
// Width and centre offset of the shadow under each prop.
const SHADOW_OF = { tent: [200, 10], fire: [66, 0], timber: [96, -4], cagecart: [130, 6], lanternpost: [24, 0], fence: [100, 0], palisade: [230, 0], cage: [86, 0], idol: [80, 0], boulder: [96, 0], lodge: [250, -5], den: [190, 40], shack: [190, -20], rack: [130, 0], cagestack: [118, 0], skullpost: [70, 0], traprack: [110, 0], hides: [110, 0], stump: [70, 6], antlers: [44, 0], crag: [150, 0], cairn: [56, 0], bentpine: [40, 4], lippine: [44, 4], crutch: [30, 0] };
const shadowSprite = () =>
  sprite('softshadow', [-32, -8, 64, 16], (g) => {
    g.scale(1, 0.25);
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    f.addColorStop(0, 'rgba(6,10,8,.55)');
    f.addColorStop(0.6, 'rgba(6,10,8,.3)');
    f.addColorStop(1, 'rgba(6,10,8,0)');
    g.fillStyle = f;
    g.fillRect(-32, -32, 64, 64);
  });
// Area 7's camp (Nov 23, later, Adrian: Area 9's things in it): a prop with its shadow and, for a fire, its flames, drawn by rootwater.js
// on its floor.
const rootProp = (g, p, now) => {
  const s = SHADOW_OF[p.k];
  if (s) drawFootShadow(g, p.x + s[1], p.y, s[0]);
  stampProp(g, p);
  if (p.k === 'fire') drawCampFlames(g, p.x, p.y, now);
};
export function drawFootShadow(g, x, y, w = 34) {
  g.save();
  g.translate(x, y + 1);
  g.scale(w / 64, 1);
  stamp(g, shadowSprite());
  g.restore();
}
export const woodsGlowSprite = () =>
  sprite('warmglow', [-40, -40, 80, 80], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 40);
    f.addColorStop(0, 'rgba(255,190,100,.6)');
    f.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = f;
    g.fillRect(-40, -40, 80, 80);
  });
// Sun shafts slanting down to the left, baked at half size.
const raySprite = () =>
  sprite('woodsrays', [-360, 0, 560, 330], (g) => {
    const r = seeded(6613);
    for (let i = 0; i < 6; i++) {
      const x0 = -120 + i * 55 + r() * 30;
      const wid = 14 + r() * 30;
      const f = g.createLinearGradient(0, 0, 0, 330);
      f.addColorStop(0, 'rgba(255,240,190,0)');
      f.addColorStop(0.3, `rgba(255,240,190,${0.025 + r() * 0.03})`);
      f.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = f;
      // Five layers, each narrower, so the edges feather out instead of ending in a line.
      for (let k = 0; k < 5; k++) {
        const pad = wid * (0.5 - k * 0.1);
        g.beginPath();
        g.moveTo(x0 - pad, 0);
        g.lineTo(x0 + wid + pad, 0);
        g.lineTo(x0 + (wid + pad) * 1.8 - 190, 330);
        g.lineTo(x0 - pad * 1.8 - 190, 330);
        g.closePath();
        g.fill();
      }
    }
  });
// The foreground: ferns, grass, rocks and pine boughs in near-black along the bottom, their tops caught by the light behind them.
const FRONT_W = 1400;
const frontSprite = () =>
  sprite('woodsfront', [0, -100, FRONT_W, 104], (g) => {
    const r = seeded(7731);
    const dark = '#07110e';
    const rim = 'rgba(170,205,150,.28)';
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(0, 4);
    for (let x = 0; x <= FRONT_W; x += 40) g.lineTo(x, -10 - Math.sin(x * 0.011) * 6 - r() * 6);
    g.lineTo(FRONT_W, 4);
    g.closePath();
    g.fill();
    for (let x = 30 + r() * 60; x < FRONT_W - 40; x += 120 + r() * 180) {
      const kind = r();
      if (kind < 0.4) {
        // A fern: fronds arching out both ways, leaflets along each.
        for (let k = -3; k <= 3; k++) {
          const a = -Math.PI / 2 + k * 0.36 + (r() - 0.5) * 0.2;
          const len = 46 + r() * 40 - Math.abs(k) * 6;
          const ex = x + Math.cos(a) * len;
          const ey = Math.sin(a) * len * 0.9;
          const cx = x + Math.cos(a) * len * 0.5 + k * 6;
          const cy = Math.sin(a) * len * 0.75;
          g.strokeStyle = dark;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x, 0);
          g.quadraticCurveTo(cx, cy, ex, ey);
          g.stroke();
          g.lineWidth = 2.4;
          g.beginPath();
          for (let u = 0.2; u < 0.95; u += 0.09) {
            const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * ex;
            const py = 2 * (1 - u) * u * cy + u * u * ey;
            const leaf = 9 * (1 - u) + 3;
            g.moveTo(px, py);
            g.lineTo(px - leaf * 0.7, py - leaf * 0.5);
            g.moveTo(px, py);
            g.lineTo(px + leaf * 0.7, py - leaf * 0.5);
          }
          g.stroke();
          g.strokeStyle = rim;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(cx, cy - 1);
          g.quadraticCurveTo((cx + ex) / 2, (cy + ey) / 2 - 2, ex, ey - 1);
          g.stroke();
        }
      } else if (kind < 0.75) {
        // Tall grass.
        for (let k = 0; k < 14; k++) {
          const bx = x + (r() - 0.5) * 40;
          const h = 30 + r() * 52;
          const lean = (r() - 0.5) * 30;
          g.strokeStyle = dark;
          g.lineWidth = 2.6;
          g.beginPath();
          g.moveTo(bx, 2);
          g.quadraticCurveTo(bx + lean * 0.3, -h * 0.6, bx + lean, -h);
          g.stroke();
          g.fillStyle = rim;
          g.fillRect(bx + lean - 0.6, -h, 1.4, 1.4);
        }
      } else {
        // A leafy shrub: overlapping round clumps, lit along their tops.
        const n = 5 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) {
          const bx = x + (k - n / 2) * 14 + (r() - 0.5) * 8;
          const s = 14 + r() * 14 - Math.abs(k - n / 2) * 2;
          const by = -s * 0.8 - r() * 16;
          g.fillStyle = dark;
          g.beginPath();
          g.arc(bx, by, s, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = rim;
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(bx, by, s - 1, Math.PI * 1.15, Math.PI * 1.7);
          g.stroke();
        }
        g.fillStyle = dark;
        g.fillRect(x - n * 8, -18, n * 16, 22);
      }
    }
    // Rocks half in the ground.
    for (let x = 80 + r() * 100; x < FRONT_W; x += 260 + r() * 300) {
      const s = 14 + r() * 16;
      g.fillStyle = dark;
      g.beginPath();
      g.ellipse(x, 0, s * 1.5, s, 0, Math.PI, 0);
      g.fill();
      g.strokeStyle = rim;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(x, 0, s * 1.5, s, 0, Math.PI * 1.15, Math.PI * 1.6);
      g.stroke();
    }
  });

// The sun's shafts, once you're down among the pines. Behind the houses and floors (Adrian, Nov 15: too bright, and they lit the stone),
// and faint.
function drawWoodsRays(g, view, now) {
  const light = clamp((view.l + view.w * 0.5 - 2300) / 700, 0, 1);
  if (light <= 0) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = light * (0.24 + 0.04 * Math.sin(now / 2500));
  g.translate(view.l + view.w * 0.62 - ((view.l * 0.1) % 80), view.t);
  g.scale(view.h / 330, view.h / 330);
  stamp(g, raySprite());
  g.restore();
}

export function drawWoodsOver(g, road, view, now) {
  const t = now / 1000;
  const l = view.l - 320;
  const right = view.l + view.w + 320;
  for (const p of road.arena === HOLLOW_MAP ? [...HOLLOW_DRESS, ...road.props] : road.props) {
    const s = WOODS_SPOTS[p.k];
    if (!s || p.x < l || p.x > right) continue;
    for (const [sx, sy] of s.smoke) {
      for (let k = 0; k < 8; k++) {
        const u = (t * 0.16 + k / 8) % 1;
        g.fillStyle = `rgba(214,218,208,${0.3 * (1 - u) * Math.min(1, u * 6)})`;
        g.beginPath();
        g.arc(p.x + sx + u * 36 + Math.sin(t * 0.9 + k * 1.7) * 4 * u, p.y + sy - u * 92, 4 + u * 13, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalCompositeOperation = 'lighter';
    s.glow.forEach(([gx, gy, a], i) => {
      g.globalAlpha = a * (0.4 + 0.08 * Math.sin(t * 7 + i * 2.1) + 0.05 * Math.sin(t * 13.3 + i));
      stamp(g, woodsGlowSprite(), p.x + gx, p.y + gy);
    });
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    // Bees looping round their hives, now and then out wider.
    for (const [bx, by] of s.bees ?? []) {
      for (let k = 0; k < 7; k++) {
        const r = 8 + 10 * (0.5 + 0.5 * Math.sin(t * 0.7 + k * 2.3));
        const a = t * (1.6 + k * 0.23) * (k % 2 ? 1 : -1) + k;
        const x = p.x + bx + Math.cos(a) * r * 1.5;
        const y = p.y + by + Math.sin(a * 1.7) * r * 0.6;
        g.fillStyle = 'rgba(240,244,255,.7)';
        g.fillRect(x - 1, y - 2.6 - (Math.sin(t * 60 + k) > 0 ? 0.6 : 0), 2.4, 1.6);
        g.fillStyle = INK;
        g.fillRect(x - 2, y - 1.2, 4.4, 3);
        g.fillStyle = '#f2c230';
        g.fillRect(x - 1.4, y - 0.6, 1.4, 1.8);
        g.fillRect(x + 0.9, y - 0.6, 1.2, 1.8);
      }
    }
  }
  // Dust in the light, and needles coming down.
  for (let i = 0; i < 40; i++) {
    const a = (i * 0.618) % 1;
    const b = (i * 0.377) % 1;
    const px = view.l + ((a * (view.w + 60) + t * (6 + b * 10)) % (view.w + 60)) - 30;
    const py = view.t + ((((b * view.h + Math.sin(t * 0.5 + i) * 20 - t * (3 + a * 4)) % view.h) + view.h) % view.h);
    g.fillStyle = `rgba(255,244,205,${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2 + i * 3))})`;
    g.fillRect(px, py, 1 + b * 1.4, 1 + b * 1.4);
  }
  g.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const a = (i * 0.7548) % 1;
    const b = (i * 0.5698) % 1;
    const span = view.w + 80;
    const px = view.l - 40 + ((((a * span - t * (14 + a * 10) + Math.sin(t * 1.3 + i) * 18) % span) + span) % span);
    const py = view.t - 20 + ((t * (22 + b * 16) + b * view.h) % (view.h + 40));
    const ang = t * (2 + a * 3) + i;
    g.strokeStyle = i % 3 ? '#b89255' : '#7f9450';
    g.beginPath();
    g.moveTo(px - Math.cos(ang) * 4, py - Math.sin(ang) * 4);
    g.lineTo(px + Math.cos(ang) * 4, py + Math.sin(ang) * 4);
    g.stroke();
  }
  // The foreground, a third again faster than the world.
  const fg = frontSprite();
  const off = (((view.l * 1.35) % FRONT_W) + FRONT_W) % FRONT_W;
  for (let fx = view.l - off; fx < view.l + view.w + 20; fx += FRONT_W) stamp(g, fg, fx, view.t + view.h);
}

// ---------- Area 6, live (Nov 15): spores of his green light drifting up, and the cave's dark foreground along the bottom ----------
// Per frame: 34 rects and one or two stamps. Counts, colours and speeds mine.
const MOSS_FRONT_W = 1300;
const mossFrontSprite = () =>
  sprite('mossfront', [0, -80, MOSS_FRONT_W, 84], (g) => {
    const r = seeded(7741);
    const dark = '#030b07';
    const rim = 'rgba(150,240,180,.3)';
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(0, 4);
    for (let x = 0; x <= MOSS_FRONT_W; x += 36) g.lineTo(x, -6 - Math.sin(x * 0.013) * 5 - r() * 5);
    g.lineTo(MOSS_FRONT_W, 4);
    g.closePath();
    g.fill();
    for (let x = 40 + r() * 60; x < MOSS_FRONT_W - 40; x += 110 + r() * 170) {
      const kind = r();
      if (kind < 0.35) {
        // A stump of stone, its lit edge up one side.
        const w = 16 + r() * 16;
        const h = 34 + r() * 36;
        const lean = (r() - 0.5) * 12;
        g.fillStyle = dark;
        g.beginPath();
        g.moveTo(x - w, 4);
        g.quadraticCurveTo(x - w * 0.3, -h * 0.5, x + lean, -h);
        g.quadraticCurveTo(x + w * 0.3, -h * 0.5, x + w, 4);
        g.closePath();
        g.fill();
        g.strokeStyle = rim;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x + lean, -h + 1);
        g.quadraticCurveTo(x - w * 0.3, -h * 0.5, x - w * 0.8, -4);
        g.stroke();
      } else if (kind < 0.75) {
        // A mound of moss: round clumps, lit along their tops.
        const n = 4 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) {
          const bx = x + (k - n / 2) * 13 + (r() - 0.5) * 6;
          const s = 10 + r() * 10 - Math.abs(k - n / 2) * 1.5;
          const by = -s * 0.6 - r() * 8;
          g.fillStyle = dark;
          g.beginPath();
          g.arc(bx, by, s, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = rim;
          g.lineWidth = 1.1;
          g.beginPath();
          g.arc(bx, by, s - 1, Math.PI * 1.15, Math.PI * 1.75);
          g.stroke();
        }
        g.fillStyle = dark;
        g.fillRect(x - n * 7, -12, n * 14, 16);
      } else {
        // Tall caps on thin stems, their heads glowing.
        for (let k = 0; k < 3 + Math.floor(r() * 3); k++) {
          const bx = x + (r() - 0.5) * 30;
          const h = 18 + r() * 34;
          const cw = 4 + r() * 4;
          g.strokeStyle = dark;
          g.lineWidth = 2.2;
          g.beginPath();
          g.moveTo(bx, 3);
          g.quadraticCurveTo(bx + (r() - 0.5) * 10, -h * 0.5, bx, -h);
          g.stroke();
          const halo = g.createRadialGradient(bx, -h, 0, bx, -h, cw * 3);
          halo.addColorStop(0, `rgba(${MC_GLOW},.3)`);
          halo.addColorStop(1, `rgba(${MC_GLOW},0)`);
          g.fillStyle = halo;
          g.fillRect(bx - cw * 3, -h - cw * 3, cw * 6, cw * 6);
          g.fillStyle = dark;
          g.beginPath();
          g.ellipse(bx, -h, cw, cw * 0.6, 0, Math.PI, 0);
          g.closePath();
          g.fill();
          g.strokeStyle = 'rgba(190,255,215,.75)';
          g.lineWidth = 1.2;
          g.beginPath();
          g.ellipse(bx, -h, cw - 0.6, cw * 0.6 - 0.6, 0, Math.PI * 1.1, Math.PI * 1.9);
          g.stroke();
        }
      }
    }
  });

export function drawMossOver(g, view, now, spores = true) {
  const t = now / 1000;
  // Spores rising slowly through the cave, swaying, each breathing its light in and out. Screen-tied: fine in the arena, off on Area 11's
  // road (Nov 27, Adrian: they followed him; the road has its own, pinned to the world).
  for (let i = 0; spores && i < 34; i++) {
    const a = (i * 0.618) % 1;
    const b = (i * 0.377) % 1;
    const px = view.l + ((a * (view.w + 40) + Math.sin(t * 0.4 + i * 1.7) * 18) % (view.w + 40)) - 20;
    const py = view.t + ((((b * view.h - t * (5 + a * 7)) % view.h) + view.h) % view.h);
    const glow = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.3);
    g.fillStyle = i % 4 ? `rgba(${MC_GLOW},${(0.15 + glow * 0.4).toFixed(2)})` : `rgba(230,255,160,${(0.15 + glow * 0.35).toFixed(2)})`;
    const s = 1 + b * 1.6;
    g.fillRect(px, py, s, s);
  }
  // The foreground, a third again faster than the world.
  const fg = mossFrontSprite();
  const off = (((view.l * 1.35) % MOSS_FRONT_W) + MOSS_FRONT_W) % MOSS_FRONT_W;
  for (let fx = view.l - off; fx < view.l + view.w + 20; fx += MOSS_FRONT_W) stamp(g, fg, fx, view.t + view.h);
}

// Things another module draws for drawRoad, handed over by the page (crown.js's casks: it can't be imported here without a cycle).
export const hooks = { cask: null, rootPit: null };
const MINE_START = 3470;
export function drawRoad(g, road, view, camp, tick, mix, now) {
  litLamps.length = 0;
  // Area 1's train (Nov 28): the night going past, the track, the cars and what's on them (train.js). No flags (Adrian).
  if (road.train) return drawTrainWorld(g, view, camp, now, mix);
  const l = view.l - 60;
  const right = view.l + view.w + 60;
  const at = camp?.at ?? -1;
  if (road.arena === RIDGE_MAP && l < 1960) stamp(g, arenaCliffSprite());
  if (road.arena === HUSH_MAP && road.hall === undefined && l < 1000) stamp(g, hushStructureSprite(view.t));
  // Area 15: the moon, then the Mech Bay you walk out of (the whole hall, in the world, so it ends where its wall ends), then the town.
  if (road.town) {
    stamp(g, moonSprite(), townMoon(view).x, townMoon(view).y);
    drawTownBack(g, road, view);
  }
  if (road.arena === BAY_MAP && l < 1100) {
    stamp(g, bayHallSprite(view));
    stamp(g, bayWorldSprite());
  }
  if (road.town) drawTownWorld(g, road, view, l, right, now);
  if (road.crossing) {
    if (l < 1460) stamp(g, eavesWorldSprite(view));
    drawCrossingBack(g, road, camp, l, right, now);
  }
  if (road.sewer) {
    if (right > road.sewer.mouth - 300) drawDrainWorld(g, road, l, right, now);
  } else if ((road.cave || road.dark) && !road.drown && road.hall === undefined && right > road.caveFrom - 600) {
    // (Area 16 since Dec 5: her hall and stone to his back hall are shroud.js's, under a dark vault, no cave roof.)
    // Area 16: Shade's cave only as far as William's back hall (homeart.js draws his factory past it).
    g.save();
    if (road.factory) {
      g.beginPath();
      g.rect(-1e5, -1e5, 1e5 + 1500, 2e5);
      g.clip();
    }
    drawCaveWorld(g, road, l, right);
    g.restore();
  }
  // Emman's woods (Areas 4 and 5) have their shafts in the backdrop already.
  if (road.meadow && road.arena !== HOLLOW_MAP) drawWoodsRays(g, view, now);
  if (road.mine) drawMineWorld(g, road, camp, l, right, now);
  if (road.snow) drawSnowWorld(g, road, camp, l, right, now);
  // Area 5, Larchfall: its ground, houses, bridges and dressing, baked in chunks at the screen's sharpness.
  // Nov 23 (Adrian, "one place"): Ken's Rise standing in the river past the last island, under Larchfall's own ground (kenrise.js).
  if (road.larch) {
    drawRiseFar(g, l, right);
    drawLarchWorld(g, l, right, g.getTransform().a);
  }
  // Area 7, Rootwater (Nov 23): the water, the trunks behind the road, the rays, Ken's Rise at its start (rootwater.js).
  if (road.root) {
    drawRootWorld(g, road, camp, l, right, now);
  }
  const dress = road.arena === HOLLOW_MAP ? [...HOLLOW_DRESS, ...road.props] : road.props;
  for (const p of dress) {
    const box = PROPS[p.k][0];
    if (!p.face && !onDeck(road, p) && p.x + box[0] + box[2] > l && p.x + box[0] < right) back(g, road, l, right, p.z ?? DZ - 5, () => stampProp(g, p));
  }
  // The door between Area 9 and Area 10: shut in Area 9 until the chest is opened, open on Area 10's side.
  // On the 2.5D catwalks it stands at the back of the deck, after the floors.
  const door = road.door;
  const doorOnDeck = door && onDeck(road, door);
  const drawDoor = () => {
    if (door && door.x + 80 > l && door.x - 80 < right) back(g, road, l, right, DZ - 5, () => stamp(g, shopDoorSprite(!road.capture || !!camp?.lt || camp?.ph === 'goal'), door.x, door.y));
  };
  if (!doorOnDeck) drawDoor();
  // Behind the floors, so a gate that's still rising comes up out of the rock.
  // Area 14's is drownway.js's Veiled Gate (Dec 1).
  if (road.gate !== null && !road.drown && camp?.op !== false && road.goal.x > l && road.goal.x < right) {
    const rise = road.range ? 1 - Math.min(1, (camp?.oa ?? 0) / GATE_RISE_STEPS) : 0;
    stamp(g, gateOf(road.gate), road.goal.x, road.goal.y + rise * 124);
  }
  if (road.gears) back(g, road, l, right, 60, () => drawGears(g, road, l, right, now));
  if (road.search) drawSearchBack(g, road, view, l, right);
  // Area 1's floors are 2.5D blocks with their props on them (snow.js).
  if (road.snow) drawSnowFloors(g, road, l, right, camp, now);
  // Area 7's floors are 2.5D blocks with their hedge and trees, the lodge, the walks, the dam (rootwater.js).
  if (road.root) {
    drawRootFloors(g, road, camp, l, right, now, rootProp);
    // Dec 12: past its end the Kill Pit's picture and its wallow (client.js `drawRootPit`), its left edge fading in over the last rock.
    hooks.rootPit?.(g, view, now);
  }
  let k = 0;
  for (const pl of road.platforms) {
    // Area 18's first floors are in pictures already: Mae's in eavesWorldSprite, the wreck's in crossing.js, drawn live.
    // Area 1's club floors are in crown.js's rooms.
    // Area 11's floors (`sk`) are sunkart.js's.
    // Area 13's Fishery floors are in the Fishery's picture, its drains' are huntart.js's (`fish`, `ht`).
    // Area 16's factory floors (`fac`) are homeart.js's.
    if (pl.fac || pl.fish || pl.ht || road.snow || pl.ck || pl.lf || pl.rw || pl.pit || pl.sk || pl.hall || pl.club !== undefined || pl.bank || pl.crumble || pl.way || pl.hatch || pl.step || pl.sky || pl.deck || pl.drv || pl.dr || pl.x + pl.w < l || pl.x > right || (pl.ledge && (road.arena === HUSH_MAP || road.arena === BAY_MAP || road.arena === WORK_MAP || road.arena === EAVES_MAP)) || (road.town && !pl.ledge) || pl.bs || pl.sink) continue;
    if (!pl.rise) {
      // William's catwalks are 2.5D blocks.
      if (isCatwalk(road, pl)) drawDeck(g, pl, (l + right) / 2);
      else if (road.workshop !== undefined && !pl.ledge && pl.x >= road.caveFrom) drawStone(g, pl, (l + right) / 2);
      else if (road.stealth) drawHomeBlock(g, road, pl, (l + right) / 2);
      else if (!road.drown) stamp(g, floorSprite(road, pl));
      continue;
    }
    // Area 1's way out: the steps come up out of the clouds one after another once the men are gone.
    const u = camp?.op ? Math.min(1, Math.max(0, ((camp.oa ?? 0) - k++ * RISE_GAP) / RISE_STEPS)) : 0;
    if (u > 0) stamp(g, floorSprite(road, pl), 0, (1 - u) ** 2 * (LAVA_Y + 40 - pl.y));
  }
  // The Cage's props (and Area 14's start's) stand at the back of their 2.5D floors.
  // The crane stays on the play line: the cage hangs from its hook.
  if (road.workshop !== undefined || road.shopTo !== undefined || road.hall !== undefined) {
    const vx = (l + right) / 2;
    if (doorOnDeck) onPlane(g, vx, PROP_Z, drawDoor);
    for (const p of dress) {
      const box = PROPS[p.k][0];
      if (p.face || !onDeck(road, p) || p.x + box[0] + box[2] < l - 40 || p.x + box[0] > right + 40) continue;
      if (p.k === 'crane') stampProp(g, p);
      else onPlane(g, vx, PROP_Z, () => stampProp(g, p));
    }
  }
  if (road.sewer) drawDrainShadows(g, road, l, right);
  // Area 3: each prop's shadow on the ground under it. The hollow's own are baked with it.
  if (road.meadow) {
    for (const p of road.props) {
      if (p.k === 'fire' && p.x + 60 > l && p.x - 60 < right) drawCampFlames(g, p.x, p.y, now);
      if (p.k === 'cage' && p.x + 60 > l && p.x - 60 < right) {
        const fox = (road.chests ?? []).findIndex((c) => c.fox);
        drawFox(g, p.x, p.y, now, fox >= 0 && !!camp?.cs?.[fox]);
        stamp(g, cageBarsSprite(), p.x, p.y);
      }
      const s = SHADOW_OF[p.k];
      if (s && p.x + s[0] > l && p.x - s[0] < right) drawFootShadow(g, p.x + s[1], p.y, s[0]);
      // Props built on a floor's face go over the rock.
      if (p.face && p.x + 200 > l && p.x - 200 < right) stampProp(g, p);
    }
  }
  if (road.mine) drawMineLive(g, road, camp, l, right, now, view.l + view.w * 0.38);
  if (road.snow) drawSnowLive(g, road, camp, l, right, now);
  if (road.root) drawRootLive(g, road, camp, l, right, now);
  if (road.larch) {
    drawLarchLive(g, l, right, now);
    // &empty (the card stills, Adrian, Dec 16): the village without its people.
    if (!EMPTY) drawLarchFolk(g, l, right, now);
  }
  if (road.cave) drawCaveFloors(g, road, camp, l, right, now);
  if (road.search) drawSearchLive(g, road, camp, l, right, tick, mix, now);
  if (road.crossing) drawCrossingLive(g, road, camp, l, right, tick, mix, now);
  // Area 13 from the cage on (Nov 29): clockart.js's floors and machines, then his chest.
  if (road.clock && right > road.clock.from) {
    if (!stationRiding(camp)) drawClockWorld(g, road, camp, l, right, now);
    if (road.station) drawStationWorld(g, road, camp, l, right, now);
    drawTrophyChest(g, road, camp, l, right);
  }
  if (road.stealth) drawHouse(g, road, camp, l, right, now, view.t + 44);
  for (const roof of road.roofs ?? []) if (roof.x + roof.w + ROOF_FLARE > l && roof.x - ROOF_FLARE < right) stamp(g, road.mine ? mineRoofSprite(roof, road.roofs.indexOf(roof)) : overhangSprite(roof));
  // Area 9's plates, gates and lift are mossart.js's.
  if (road.plates && !road.moss) drawPuzzles(g, road, camp?.pz, l, right);
  if (road.grab) drawHookWorld(g, road, camp, l, right);
  // Area 13's ride hides the rooms over the tunnel, and every flag of the run stands in one (Dec 7: the hall's floated in the rock).
  // `noFlags` (Dec 8, Adrian, Area 13): the checkpoints still work, their flags aren't drawn.
  const hideFlags = road.noFlags || (road.station && stationRiding(camp));
  // `indoor`: true, or the x a road goes in from (campaign.js): there its flags are the indoor stand.
  const inside = (x) => road.indoor === true || x >= (road.indoor ?? Infinity);
  for (let i = 0; i < road.checks.length && !hideFlags; i++) {
    const c = road.checks[i];
    if (c.x > l - 30 && c.x < right + 30) drawFlag(g, c.x, c.y, i <= at, now, inside(c.x));
  }
  for (const c of road.noFlags ? [] : road.decoys ?? []) if (c.x > l - 30 && c.x < right + 30) drawFlag(g, c.x, c.y, false, now, inside(c.x));
  // Rootwater's swinging logs over its flags (Dec 9, Adrian).
  if (road.root) drawRootLogs(g, camp, l, right, now);
  if (road.box && !road.mine && road.box.x > l && road.box.x < right) {
    stamp(g, brotherBoxSprite(!!camp?.bx), road.box.x, road.box.y);
    if (camp?.bx && !camp.go) stamp(g, hisRifleSprite(), road.box.x, road.box.y - 175 + Math.sin(now / 420) * 4);
  }
  // Secret clothes chests. A `caged` one isn't there until you've been caged.
  (road.chests ?? []).forEach((c, i) => {
    if (c.caged && (!camp || ['walk', 'caught', 'cell'].includes(camp.ph))) return;
    // The fox is fed, not opened: it has no chest (the cage draws it).
    // One with `foes` isn't there until they're out (`cv`); seen coming out, it pops up and calls for you until it's opened.
    if (c.foes) {
      const key = road.name + i;
      if (!camp?.cv?.[i]) return void chestOut.set(key, -1);
      if (chestOut.get(key) === -1) chestOut.set(key, now);
    }
    // `own`: the room draws it itself (Area 2's counting house: the drawer, the coat check).
    if (c.fox || c.own || c.x + 90 < l || c.x - 90 > right) return;
    // A rune chest (Dec 1): its own live magic (runes.js).
    if (c.rune) return void drawRuneChest(g, c, !!camp?.cs?.[i], now);
    const out = c.foes ? chestOut.get(road.name + i) : undefined;
    if (out > 0 && !camp?.cs?.[i]) drawChestCall(g, c, chestSpriteOf(c)(false), now - out, now);
    else stamp(g, chestSpriteOf(c)(!!camp?.cs?.[i]), c.x, c.y);
  });
  road.logs.forEach((log, i) => {
    if (log.x + log.reach + 60 > l && log.x - log.reach - 60 < right) drawLog(g, log, camp?.lg?.[i], mix);
  });
  for (const b of camp?.br ?? []) {
    if (b.x < l || b.x > right) continue;
    // Area 1's cellar casks are crown.js's (the page hands it over, `hooks.cask`).
    if (road.club && hooks.cask && b.x < MINE_START) {
      hooks.cask(g, b, mix);
      continue;
    }
    if (road.mine) {
      drawMineCart(g, b, mix);
      continue;
    }
    // Area 1's rockfall slab (Nov 27): snow-capped boulders off the ridge (wires.js).
    if (road.snow) {
      drawSnowBoulder(g, b, mix);
      continue;
    }
    g.save();
    g.translate(b.x + b.vx * mix, b.y - 16);
    g.rotate((b.x / 16) % (Math.PI * 2));
    stamp(g, road.rock || road.boulders || b.x < road.rockTo ? boulderSprite() : barrelSprite());
    g.restore();
  }
  if (camp?.bb) drawBabies(g, camp.bb, l, right, mix, now, road.sunk ? WATER_Y : undefined);
}

// A hidden chest coming out (Area 5's hideout, Nov 15, Adrian: an animation to draw the eye): when this page saw it come out, per road
// and chest. -1 is "seen hidden".
const chestOut = new Map();
const easeBack = (u) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
// Soft gold rays, baked once; turned and faded live.
const chestRaySprite = () =>
  sprite('chestrays', [-90, -90, 180, 180], (g) => {
    const f = g.createRadialGradient(0, 0, 6, 0, 0, 88);
    f.addColorStop(0, 'rgba(255,226,140,.9)');
    f.addColorStop(0.45, 'rgba(255,200,90,.35)');
    f.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = f;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      g.moveTo(0, 0);
      g.arc(0, 0, 88, a - 0.12, a + 0.12);
      g.closePath();
    }
    g.fill();
    g.fillStyle = f;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.arc(0, 0, 40, 0, TAU);
    g.fill();
  });
// e: ms since it came out. It springs up out of the ground (0.55 s, overshooting), a burst of light and sparks behind it; then, until
// it's opened, slow turning rays, a gentle hop now and then, and a bobbing marker over it. Timings mine.
function drawChestCall(g, c, spr, e, now) {
  const t = now / 1000;
  const pop = clamp(e / 550, 0, 1);
  const burst = Math.max(0, 1 - e / 900);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, Math.min(1, e / 150) * (0.55 + 0.15 * Math.sin(t * 3) + burst * 0.8));
  g.translate(c.x, c.y - 22);
  g.rotate(t * 0.35);
  g.scale(0.85 + burst * 0.7 + 0.05 * Math.sin(t * 3), 0.85 + burst * 0.7 + 0.05 * Math.sin(t * 3));
  stamp(g, chestRaySprite());
  g.restore();
  // Sparks thrown out at the pop, falling back.
  if (e < 1300) {
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI * (0.1 + 0.8 * ((k * 0.618) % 1));
      const v = 90 + ((k * 37) % 60);
      const u = e / 1000;
      g.globalAlpha = Math.max(0, 1 - e / 1300);
      g.fillStyle = k % 3 ? '#ffd86a' : '#fff6d0';
      g.fillRect(c.x + Math.cos(a) * v * u - 1.5, c.y - 20 + Math.sin(a) * v * u + 160 * u * u - 1.5, 3, 3);
    }
    g.globalAlpha = 1;
  }
  // The chest: up out of the ground, then a little hop every few seconds.
  const hop = e > 1500 ? Math.max(0, Math.sin(((e - 1500) / 1000) * Math.PI * 1.6) ** 12) * 5 : 0;
  const k = pop < 1 ? Math.max(0.01, easeBack(pop)) : 1;
  g.save();
  g.translate(c.x, c.y + (1 - pop) * 16 - hop);
  g.scale(k, k);
  stamp(g, spr);
  g.restore();
  // The marker: a cream chevron with an ink edge, bobbing over it.
  if (e > 500) {
    const y = c.y - 64 + Math.sin(t * 4) * 4;
    g.globalAlpha = Math.min(1, (e - 500) / 300);
    outlined(g, CREAM, () => {
      g.moveTo(c.x - 8, y - 6);
      g.lineTo(c.x + 8, y - 6);
      g.lineTo(c.x, y + 4);
      g.closePath();
    }, 2);
    g.globalAlpha = 1;
  }
}

// floorSprite's catwalk branch: the floors drawn as drawDeck instead.
const isCatwalk = (road, pl) =>
  !road.mine && !pl.ledge && !road.search && !road.crossing && !(road.homeFrom !== undefined && pl.x >= road.homeFrom) &&
  ((road.workshop !== undefined && pl.x >= road.workshop) || (road.shopTo !== undefined && pl.x < road.shopTo));

const floorSprite = (road, pl) =>
  road.mine
    ? mineFloorSprite(pl)
    : pl.ledge
    ? ledgeSprite(pl, road.arena)
    : road.search
      ? searchFloor(road, pl)
    : road.crossing
      ? crossingFloor(road, pl)
    : road.homeFrom !== undefined && pl.x >= road.homeFrom
      ? homeFloorSprite(pl, road.platforms.find((o) => o !== pl && o.y > pl.y && o.x < pl.x + pl.w && o.x + o.w > pl.x)?.y ?? 0)
    : (road.workshop !== undefined && pl.x >= road.workshop) || (road.shopTo !== undefined && pl.x < road.shopTo)
      ? catwalkSprite(pl)
    : road.sewer && pl.x >= road.caveFrom
      ? pl.x >= road.sewer.wild
        ? wildRockSprite(pl)
        : drainFloorSprite(pl)
    : road.caveFrom !== undefined && pl.x >= road.caveFrom
      ? caveSprite(pl)
      : road.docksFrom !== undefined && pl.x >= road.docksFrom
      ? plankSprite(pl, false)
      : road.slabs
        ? ruinSprite(pl)
        : pl.shelf
          ? road.meadow
            ? huntSprite(pl)
            : ledgeSprite({ ...pl, green: true }, -1)
          : road.rock || road.stone || pl.x < road.rockTo
            ? // Rock on the lower slopes wears grass instead of snow (Adrian, Nov 6: stone paths down here, no floating planks).
              // Area 3 (`meadow`): the duel's grass on every floor, thickening on the way down.
              rockSprite(pl, road.greenFrom !== undefined && pl.x >= road.greenFrom, road.meadow ? clamp((pl.x - road.greenFrom + 1200) / 1600, 0, 1) : undefined)
            : plankSprite(pl, road.mossFrom !== undefined && pl.x >= road.mossFrom);

const gateOf = (kind) => (kind === 'shutter' ? shutterGateSprite() : kind === 'valley' ? valleyGateSprite() : kind === 'stone' ? stoneGateSprite() : kind === 'moss' ? mossGateSprite() : kind === 'hook' ? hookGateSprite() : kind === 'cave' ? caveGateSprite() : kind === 'shade' ? shadeMouthSprite() : gateSprite());

// The way out of a boss's arena, rising from the floor as his power settles. The road after it opens with it standing in the same spot. rise runs 0 to 1.
export function drawArenaExit(g, exit, rise) {
  const gate = gateOf(exit.gate ?? 'stone');
  g.save();
  g.beginPath();
  // Cut at the floor, and as tall as the gate, so Bourbon's horns aren't clipped.
  g.rect(exit.x + gate.box[0], exit.y + gate.box[1], gate.box[2], 2 - gate.box[1]);
  g.clip();
  stamp(g, gate, exit.x, exit.y - (1 - rise) * gate.box[1]);
  g.restore();
}

// ---------- The moving hazard at the bottom: lava, swamp or quicksand ----------

const THEMES = [
  { stops: ['#ffcf47', '#ff8c16', '#f04a0d', '#a82309'], rim: CREAM, crust: 'rgba(120,22,6,.5)', bubble: '#ffbe46', heat: '255,110,20', mote: '#ffb040' },
  { stops: ['#a6e86a', '#55b84a', '#1f7f3c', '#0c4a24'], rim: '#dcffb4', crust: 'rgba(6,46,22,.5)', bubble: '#a6e86a', heat: '150,255,90', mote: '#e6ff8a' },
  { stops: ['#ffe28f', '#e6ab3c', '#b97a1e', '#7a4d10'], rim: CREAM, crust: 'rgba(92,56,10,.5)', bubble: '#ffd35c', heat: '255,190,70', mote: '#ffe7a8' },
  { stops: ['#d9bcff', '#8a4fe0', '#4a2296', '#1c0a3c'], rim: '#f3e6ff', crust: 'rgba(14,4,34,.55)', bubble: '#c79cff', heat: '170,90,255', mote: '#e6d0ff' },
  { stops: ['#7fc4d4', '#2f6f88', '#143a50', '#081c2c'], rim: '#dff6fb', crust: 'rgba(200,235,245,.16)', bubble: '#a8e0ec', heat: '120,200,220', mote: '#ffe9a0' },
  { clouds: true, fog: true, stops: ['#eef2e6', '#c9d4c6', '#8fa39a', '#3e544e'], rim: CREAM, crust: 'rgba(255,255,255,.3)', bubble: '#eef2e6', heat: '214,232,200', mote: '#f6efb4' },
  // Bourbon's cave (Nov 15): a still black-green pool under the roof, drips off the teeth (`cave`), glowing spores for motes.
  { cave: true, calm: 0.5, stops: ['#5fae86', '#1d5a40', '#0a2a1e', '#020b07'], rim: '#c8f7c8', crust: 'rgba(170,255,190,.1)', bubble: '#8fd8a8', heat: '110,220,120', mote: '#c8ffc0' },
  { clouds: true, stops: ['#fff4da', '#f4d6a5', '#c9a27a', '#7a6c6c'], rim: CREAM, crust: 'rgba(255,255,255,.3)', bubble: '#fff4da', heat: '255,214,140', mote: '#fff0c2' },
  // Rods' grotto: still black water with a cold green edge, and gold dust drifting up through the sun.
  { cave: true, stops: ['#6aa89c', '#1f5450', '#0b2624', '#030c0c'], rim: '#bfe6dc', crust: 'rgba(170,230,215,.12)', bubble: '#7cbcb0', heat: '70,150,140', mote: '#ffe2a0' },
  // Shade's Hush: still black water with mist lying on it, and pale dust drifting up.
  // Dec 5 (Adrian): no water at all, in her fight or Area 16 (`dry`): the dark under the floors, the mist and candles kept.
  { ghost: true, dry: true, stops: ['#9aa6a8', '#3a4448', '#151b1e', '#05080a'], rim: '#c8d2cc', crust: 'rgba(210,220,215,.1)', bubble: '#8a9698', heat: '150,170,170', mote: '#d6ddd6' },
  // William's workshop: a pit of molten metal, whiter and brighter than lava, with dark slag on it and sparks going up.
  // Dec 5 (2.5D pass): deeper, crusted iron, so it reads as a casting pit and not the stock bright lava.
  { stops: ['#e89238', '#a8481a', '#521c0a', '#1c0904'], rim: '#ffd890', crust: 'rgba(26,14,7,.78)', bubble: '#ffb850', heat: '255,150,70', mote: '#ffd890' },
  // William's mech bay: the same molten metal, run hotter and whiter, with heavier slag. `bay`: the hall's live layer runs over it.
  { bay: true, stops: ['#fffbe8', '#ffd76a', '#e88a22', '#6a2a08'], rim: '#fffcef', crust: 'rgba(36,20,10,.68)', bubble: '#fff0b0', heat: '255,200,110', mote: '#fff0c0' },
];
// Mae's Five Eaves (Area 16), placed by name so another new map can't shift it. Dark, still pond water (Adrian, Nov 7: dark water, not
// much motion): `calm` flattens the swell, `still` drops the bubbles, the rim is moonlight, and the motes are fireflies.
const EAVES_MAP = MAPS.findIndex((m) => m.name === 'The Five Eaves');
THEMES[EAVES_MAP] = { eaves: true, still: true, calm: 0.3, stops: ['#34476a', '#15213a', '#09111f', '#03060d'], rim: 'rgba(205,191,148,.32)', crust: 'rgba(232,218,172,.07)', bubble: '#9fb0c8', heat: '80,110,160', mote: '#f2e39c' };
// Kalpe's Gorge Rig (Area 17), by name too: a fall goes into grey mist, not water. `mist` greys the fog, `rig` runs the rig's live layer.
const RIG_MAP = MAPS.findIndex((m) => m.name === 'The Gorge Rig');
// Sunrise (Adrian, Nov 14): `dawn` clouds, dark and lit orange on top.
THEMES[RIG_MAP] = { clouds: true, fog: true, mist: true, dawn: true, rig: true, stops: ['#eef0ea', '#c9cdc8', '#8c9696', '#3c4648'], rim: CREAM, crust: 'rgba(255,255,255,.3)', bubble: '#eef0ea', heat: '200,130,90', mote: '#f2c890' };
// Area 14's road (Adrian, Nov 8): his works and the foundry stand on a summit, so a fall is into the cloud sea under the moon, not lava.
// Area 18's road ends in his gorge: the same mist, without the rig's own live layer.
const GORGE_THEME = { ...THEMES[RIG_MAP], rig: false, gorge: true };
// Area 20, The Vow, by name too: the same dawn cloud sea far below the shrine; `vow` runs its live layers (lanterns, fire, petals).
const VOW_MAP = MAPS.findIndex((m) => m.name === 'The Vow');
THEMES[VOW_MAP] = { ...THEMES[RIG_MAP], rig: false, vow: true, mote: '#f6d0d8' };
// Area 2's vault (Nov 16): no lava, the gold chutes go down into the dark (`pit`: nothing drawn under the floors, no lava light).
const VAULT_MAP = MAPS.findIndex((m) => m.name === 'The Vault');
THEMES[VAULT_MAP] = { ...THEMES[0], pit: true, stops: ['#1a1612', '#0a0806', '#050404', '#000000'], heat: '150,120,90', mote: '#e8d2a0' };
// Area 3's end (Nov 17): The Boss's speakeasy. No lava: the cistern and the drain go down into the dark (`pit`).
const SPEAK_MAP = MAPS.findIndex((m) => m.name === 'The Speakeasy');
THEMES[SPEAK_MAP] = { ...THEMES[VAULT_MAP] };
// Area 7's drains (Nov 15): still sewer water, olive and brown, scum on it, drips off the vault (`cave`). Colours mine.
const SEWER_THEME = { cave: true, calm: 0.5, stops: ['#7d8a5a', '#3c4a2c', '#18200f', '#060904'], rim: '#d6e2b0', crust: 'rgba(200,214,150,.14)', bubble: '#a6b47a', heat: '150,170,90', mote: '#e2e6b0' };
const SUMMIT_THEME = { clouds: true, fog: true, night: true, stops: ['#b4bfd6', '#6e7a98', '#2e3854', '#0c1222'], rim: '#cdd6e8', crust: 'rgba(255,255,255,.2)', bubble: '#b4bfd6', heat: '70,90,140', mote: '#c8d4ec' };
// Tether's Bell Loft (Dec 14): the tower's fallen floors burning down to coals under the web, dark crust over orange, warm light up.
THEMES[BELL_LOFT] = { stops: ['#ff9440', '#d4541c', '#6e200c', '#240a04'], rim: '#ffd8a0', crust: 'rgba(20,10,6,.72)', bubble: '#ffb060', heat: '255,120,40', mote: '#ffb060' };
const HAZARD_THUMB = THEMES.map((theme) => theme.stops[1]);
// Dec 5 (Adrian: "a grinder!"): William's fight has no molten pit; the grinder bed under the floors is workbench.js's, live (`pit`:
// no band, no lava light; cool `heat`, so no warm under-light). Area 18 uses it too (Dec 8); the old iron (`WORK_IRON`) only on the old road.
const WORK_IRON = THEMES[10];
THEMES[10] = { ...WORK_IRON, pit: true, heat: '110,120,140' };
// Slow River's water, for the end of Area 7 and Angler's own arena when it's built.
const RIVER_THEME = { stops: ['#a6dcd2', '#3f8a88', '#1a4a50', '#0a2226'], rim: '#e4f7f2', crust: 'rgba(200,240,235,.16)', bubble: '#a8e0dc', heat: '120,200,200', mote: '#f0f8b0' };
// Area 6, Ken's Rise: no band of anything under it; its river is drawn by kenrise.js over the fight.
THEMES[KEN_RISE] = { ...RIVER_THEME, pit: true };
// Area 8, the Kill Pit (Nov 24): no band of anything under it; the stakes and the trench are killpit.js's.
// Bourbon's Hall: a dark drop under its floors, no lava (mosshall.js draws it).
THEMES[MOSS_HALL] = { pit: true, stops: ['#26302e', '#141c1b', '#080c0c', '#020404'], rim: '#b8b49a', crust: 'rgba(180,190,170,.06)', bubble: '#6e7c74', heat: '90,110,100', mote: '#c4ce78' };
THEMES[KILL_PIT] = { pit: true, stops: ['#8a7254', '#4e3c2a', '#2a1e14', '#0e0a06'], rim: '#d8c8a8', crust: 'rgba(220,200,160,.1)', bubble: '#a08a6a', heat: '120,100,70', mote: '#e8e0b0' };
// Area 1's brute (Nov 26): his bridge is Area 1's road, over its night cloud sea.
THEMES[BRUTE_MAP] = SUMMIT_THEME;
// Seedea's Tide Steps (Dec 13), by name: the open sea under the causeway, a slow swell. Dec 14 (Claude, after Adrian said the
// moonrise art didn't fit the game): retuned to the new sunset bake, slate-blue water, a warm sunlit rim, gold motes.
const TIDE_MAP = MAPS.findIndex((m) => m.name === 'The Tide Steps');
// Dec 15 (Adrian: "reuse the water design ... we have on Ken's Rise"): as Ken's, no band here; tidesteps.js drawTideOver lays Ken's water
// and the palace's reflection over the fight. Mine.
THEMES[TIDE_MAP] = { ...RIVER_THEME, pit: true };
// Vesper's Rose Window (Dec 14): no lava or water under it, only the night over the city (rosewindow.js draws all of it).
THEMES[ROSE_WINDOW] = { pit: true, stops: ['#1e2731', '#111820', '#090c12', '#040506'], rim: '#e9dcc0', crust: 'rgba(233,220,192,.06)', bubble: '#8d8577', heat: '110,110,120', mote: '#e9dcc0' };
// The Storm Keep (Dec 15, stormkeep.js): its own ravine and mist under the bases; no lava band.
THEMES[STORM_KEEP] = { pit: true, stops: ['#2c3850', '#1c2638', '#101724', '#070a10'], rim: '#c8d2e4', crust: 'rgba(200,210,228,.06)', bubble: '#7e889a', heat: '100,110,130', mote: '#c8d2e4' };

let theme = THEMES[0];
let waterTown = null;
// Whether what's below glows like lava or molten metal (orange heat, no clouds or water): the Sniper's warm under-light shows only then
// (Adrian, Nov 15).
export const lavaLit = () => !theme.clouds && !theme.cave && !theme.ghost && !theme.eaves && /^2\d\d,/.test(theme.heat) && Number(theme.heat.split(',')[2]) < 130;
const HOLLOW_MAP = 5;
const GROVE_MAP = 6;
const RIDGE_MAP = 7;
const GROTTO_MAP = 8;
const HUSH_MAP = 9;
// How far a road has come down off the clouds and into the fog, 0 to 1.
let fogMix = 0;
// Area 12: how far into William's dry cave, where the water gives way to a canyon floor, 0 to 1.
let pitMix = 0;
// Area 1's mine: no lava and no lava light under anyone (`heat` keeps `lavaLit` off).
const MINE_THEME = { ...THEMES[0], heat: '150,120,90', mote: '#e8d2a0' };
// Area 18: where the river pours off into the gorge's cloud sea. Water left of `x`, clouds right of it, the waterfall between, so the
// screen never swaps one for the other.
let split = null;
// Rods' Fishery fight (Dec 5, Adrian: its water like his film's): darker, uneven swells, the film's broken rim and glints, no crust. Its own
// copy, so the roads that borrow the grotto's water keep theirs.
const FISH_THEME = { ...THEMES[GROTTO_MAP], film: true, stops: ['#2f625b', '#163c38', '#081d1c', '#030c0c'] };
export const setArtMap = (map) => {
  theme = map === GROTTO_MAP ? FISH_THEME : THEMES[map];
  split = null;
  fogMix = 0;
  pitMix = 0;
  floorCandlesOnly = false;
  candleShift = 0;
  bayReset();
};

// Clouds up on the pass, fog at the mountain's foot, and a mix of the two on the way down.
function drawSky(g, view, t, back) {
  const fog = theme.fog ? 1 : fogMix;
  if (fog < 1) {
    g.globalAlpha = 1 - fog;
    drawClouds(g, view, t, back, false);
  }
  if (fog > 0) {
    // A low haze first, so the fog is a band you look into, not a row of puffs.
    if (back) {
      const kind = theme.dawn ? 3 : theme.night ? 2 : theme.mist ? 1 : 0;
      if (!haze[kind]) {
        const [a, b] = [['214,226,206', '190,206,188'], ['212,216,210', '190,196,192'], ['70,84,116', '22,30,50'], ['130,90,78', '26,30,44']][kind];
        haze[kind] = g.createLinearGradient(0, LAVA_Y - 70, 0, H);
        haze[kind].addColorStop(0, `rgba(${a},0)`);
        haze[kind].addColorStop(0.45, `rgba(${a},.55)`);
        haze[kind].addColorStop(1, `rgba(${b},.9)`);
      }
      g.globalAlpha = fog;
      g.fillStyle = haze[kind];
      g.fillRect(view.l - SHAKE_ROOM, LAVA_Y - 70, view.w + SHAKE_ROOM * 2, H + SHAKE_ROOM - LAVA_Y + 70);
    }
    g.globalAlpha = fog * (back ? 0.8 : 0.72);
    drawClouds(g, view, t, back, theme.dawn ? 'dawn' : theme.night ? 'night' : theme.mist ? 'mist' : true);
  }
  g.globalAlpha = 1;
}
const haze = [];

let quality = 'high';
const embers = Array.from({ length: 26 }, () => ({ x: rand(-120, W + 120), y: rand(0, H), v: rand(0.2, 0.7), s: rand(1.2, 2.8), d: rand(0, 6) }));
const bubbles = Array.from({ length: 7 }, () => ({ x: rand(0, W), t: rand(0, 1), v: rand(0.0035, 0.008), r: rand(4, 9) }));
const surface = (x, t, lift = 0) =>
  theme.film
    ? LAVA_Y - lift +
      Math.sin(x * 0.012 - t * 0.0009) * 3.4 * (0.55 + 0.45 * Math.sin(x * 0.0041 + t * 0.00031)) +
      Math.sin(x * 0.03 + t * 0.002) * 1.8 +
      Math.sin(x * 0.071 - t * 0.0017) * 1.1 * (0.6 + 0.4 * Math.sin(x * 0.0093 - t * 0.0005)) +
      Math.sin(x * 0.19 + t * 0.0061) * 0.4
    : LAVA_Y - lift + (Math.sin(x * 0.018 + t * 0.0013) * 5 + Math.sin(x * 0.047 - t * 0.0009) * 2.4) * (theme.calm ?? 1);

export const setArtQuality = (q) => (quality = q);

// Gradients are made once per map: creating them every frame was a real cost on phones.
function fills(g) {
  if (theme.heatFill) return;
  theme.heatFill = g.createLinearGradient(0, 330, 0, LAVA_Y);
  theme.heatFill.addColorStop(0, `rgba(${theme.heat},0)`);
  theme.heatFill.addColorStop(1, `rgba(${theme.heat},1)`);
  theme.lavaFill = g.createLinearGradient(0, LAVA_Y - 6, 0, H);
  theme.lavaFill.addColorStop(0, theme.stops[0]);
  theme.lavaFill.addColorStop(0.22, theme.stops[1]);
  theme.lavaFill.addColorStop(0.65, theme.stops[2]);
  theme.lavaFill.addColorStop(1, theme.stops[3]);
}

function lavaPath(g, view, t, lift, stepX) {
  const left = view.l - SHAKE_ROOM;
  const right = view.l + view.w + SHAKE_ROOM;
  g.beginPath();
  g.moveTo(left, H + SHAKE_ROOM);
  for (let x = left; x < right + stepX; x += stepX) g.lineTo(x, surface(x, t, lift));
  g.lineTo(right + stepX, H + SHAKE_ROOM);
  g.closePath();
}

// ---------- Things that keep moving in the background of the two new maps ----------

const debrisSprite = (i) =>
  sprite(`debris${i}`, [-26, -26, 52, 52], (g) => {
    const r = seeded(77 + i * 13);
    if (i === 3) return brokenColumn(g, 0, 0, 13, 40, 0.5);
    outlined(g, i === 1 ? '#6a4fa0' : '#4a3280', () => rockShape(g, -16 - i, -6, 32 + i * 2, 18, r), 2);
    g.fillStyle = '#d9bcff';
    g.fillRect(-13 - i, -7, 26 + i * 2, 2.4);
    if (i !== 2) crystal(g, -4, -6, 12, 1, '#c79cff');
  });

const DEBRIS = [
  [130, 66, 0, 0.00052, 0],
  [352, 208, 1, 0.00061, 1.4],
  [608, 216, 2, 0.00047, 2.7],
  [852, 150, 0, 0.00058, 3.9],
  [34, 392, 3, 0.00043, 5.1],
  [928, 402, 1, 0.00055, 0.8],
  [230, 448, 2, 0.00066, 2.1],
  [730, 450, 3, 0.00049, 4.4],
];

const petalSprite = () =>
  sprite('petal', [-5, -4, 10, 8], (g) => {
    g.fillStyle = '#ffc4d4';
    g.beginPath();
    g.ellipse(0, 0, 4, 2.4, 0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(190,70,110,.6)';
    g.fillRect(-1, -0.5, 3, 1);
  });

// Rocks and broken columns that VI keeps in the air, bobbing and turning slowly.
function drawDebris(g, t, low) {
  for (let i = 0; i < (low ? 4 : DEBRIS.length); i++) {
    const [x, y, kind, speed, phase] = DEBRIS[i];
    g.save();
    g.translate(x + Math.sin(t * speed * 0.7 + phase) * 7, y + Math.sin(t * speed * 2 + phase) * 11);
    g.rotate(Math.sin(t * speed + phase) * 0.45);
    stamp(g, debrisSprite(kind));
    g.restore();
  }
}

// Blossom drifting down across the hideout. Nothing but a clock decides where each one is, so there's nothing to keep.
function drawPetals(g, view, t, low) {
  const petal = petalSprite();
  const span = LAVA_Y - view.t;
  for (let i = 0; i < (low ? 8 : 18); i++) {
    const fall = (t * (0.024 + (i % 5) * 0.004) + i * 83) % span;
    const across = ((i * 197 + t * 0.012) % (view.w + 80)) + view.l - 40;
    stamp(g, petal, across + Math.sin(t * 0.0016 + i) * 22, view.t + fall);
  }
}

// ---------- Life in Emman's hollow (Adrian, Nov 6): crows pecking on the floor, a rabbit by its burrow, his lantern swinging ----------
// Only a clock and the last fright decide where everything is, so there's nothing to keep per frame. A shot sends the crows up and the rabbit down its hole.

const CROWS = [
  [512, 420, -1, 0],
  [536, 420, 1, 1.7],
  [561, 420, -1, 3.1],
  [590, 420, 1, 4.4],
  [494, 420, 1, 2.2],
];
const CROW_OUT = 2600;
const CROW_BACK = 16000;
const CROW_LAND = 2200;
const RABBIT_SPOTS = [757, 793, 742, 808, 775];
const RABBIT_HOP = 650;
const RABBIT_EVERY = 4600;
const BURROW_X = 826;
const RABBIT_HIDE = 9000;
const woods = { crows: -1e9, rabbit: -1e9 };

// Something loud happened in the hollow. Birds already in the air carry on; ones on the ground or coming in to land go up again.
export function startle(now) {
  const e = now - woods.crows;
  if (e > CROW_BACK - CROW_LAND || e < 0) woods.crows = now;
  if (now - woods.rabbit > RABBIT_HIDE) woods.rabbit = now;
}

const crowSprite = (pose) =>
  sprite(`crow${pose}`, [-16, -22, 32, 30], (g) => {
    const body = '#15171c';
    if (pose === 'ground' || pose === 'peck') {
      const down = pose === 'peck';
      outlined(g, body, () => g.ellipse(0, -7, 7.5, 5, -0.15, 0, Math.PI * 2), 1.2);
      outlined(g, body, () => {
        g.moveTo(-6, -8);
        g.lineTo(-13, -12);
        g.lineTo(-12, -6);
        g.closePath();
      }, 1.2);
      outlined(g, body, () => g.arc(down ? 7 : 6, down ? -4 : -12, 3.6, 0, Math.PI * 2), 1.2);
      g.fillStyle = '#3a3a34';
      g.beginPath();
      g.moveTo(down ? 9.5 : 9, down ? -3 : -13);
      g.lineTo(down ? 13 : 14, down ? 1 : -12);
      g.lineTo(down ? 9 : 9, down ? -1 : -10.5);
      g.closePath();
      g.fill();
      g.strokeStyle = '#3a3a34';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-1, -3);
      g.lineTo(-2, 0);
      g.moveTo(2, -3);
      g.lineTo(3, 0);
      g.stroke();
      // A green-blue sheen along the back, the only colour a crow has.
      g.strokeStyle = 'rgba(110,150,170,.55)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-5, -10);
      g.quadraticCurveTo(0, -12.5, 4, -10);
      g.stroke();
      return;
    }
    const up = pose === 'up';
    outlined(g, body, () => g.ellipse(0, -8, 7, 3.6, 0, 0, Math.PI * 2), 1.2);
    outlined(g, body, () => g.arc(7, -9, 3, 0, Math.PI * 2), 1.2);
    g.fillStyle = body;
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-3, -9);
    g.quadraticCurveTo(-6, up ? -20 : 2, -14, up ? -18 : 4);
    g.lineTo(2, -8);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-8, -8);
    g.lineTo(-15, -11);
    g.lineTo(-14, -5);
    g.closePath();
    g.fill();
  });

const rabbitSprite = (pose) =>
  sprite(`rabbit${pose}`, [-14, -26, 30, 30], (g) => {
    const fur = '#8a7a66';
    const stretch = pose === 'hop';
    outlined(g, fur, () => g.ellipse(-1, -8, stretch ? 10 : 8, stretch ? 5.5 : 7, stretch ? -0.25 : 0, 0, Math.PI * 2), 1.4);
    outlined(g, '#f1ead8', () => g.arc(-8.5, -9, 2.8, 0, Math.PI * 2), 1.1);
    outlined(g, fur, () => g.ellipse(6, stretch ? -13 : -14, 4.6, 4, 0, 0, Math.PI * 2), 1.4);
    for (const dx of [0, 2.5]) outlined(g, fur, () => g.ellipse(4 + dx, -22, 1.8, 5.5, -0.35 + dx * 0.1, 0, Math.PI * 2), 1.1);
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(7.5, -15, 1.1, 1.5, 0, 0, Math.PI * 2);
    g.fill();
  });

const lanternSprite = () =>
  sprite('hollowlantern', [-12, -4, 24, 32], (g) => {
    outlined(g, '#2a1c12', () => g.roundRect(-8, 2, 16, 4, 1.5), 1.5);
    outlined(g, '#ffcf6a', () => g.roundRect(-6.5, 6, 13, 15, 2), 1.6);
    g.fillStyle = '#fff6d6';
    g.beginPath();
    g.ellipse(0, 14, 2.5, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#2a1c12';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-6.5, 13.5);
    g.lineTo(6.5, 13.5);
    g.stroke();
    outlined(g, '#2a1c12', () => g.roundRect(-8, 21, 16, 4, 1.5), 1.5);
  });

const glowSprite = () =>
  sprite('lanternglow', [-60, -60, 120, 120], (g) => {
    const glow = g.createRadialGradient(0, 0, 4, 0, 0, 58);
    glow.addColorStop(0, 'rgba(255,214,120,.42)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = glow;
    g.fillRect(-60, -60, 120, 120);
  });

function drawCrows(g, t) {
  const e = t - woods.crows;
  for (let i = 0; i < CROWS.length; i++) {
    const [x0, y0, f, phase] = CROWS[i];
    if (e >= 0 && e < CROW_BACK) {
      // Up and away to the right, each a moment after the last; then home again from the same side, gliding in.
      const out = e < CROW_OUT + i * 90;
      const u = out ? clamp((e - i * 90) / CROW_OUT, 0, 1) : clamp((CROW_BACK - e) / CROW_LAND, 0, 1);
      if (!out && u >= 1) continue;
      const x = x0 + (u * u * 620 + u * 90) * (i % 2 ? 1 : 0.85);
      const y = y0 - u * 360 - Math.sin(u * Math.PI) * 30 - i * 9 * u;
      const flap = Math.sin(t / (out ? 45 : 90) + i) > 0;
      g.save();
      g.translate(x, y);
      g.scale(1, 1);
      stamp(g, crowSprite(out || u > 0.15 ? (flap ? 'up' : 'down') : 'ground'), 0, 0);
      g.restore();
      continue;
    }
    const peck = Math.sin(t / 380 + phase * 2.1) > 0.55;
    g.save();
    g.translate(x0 + Math.sin(t / 2100 + phase) * 6, y0);
    g.scale(f, 1);
    stamp(g, crowSprite(peck ? 'peck' : 'ground'), 0, 0);
    g.restore();
  }
}

function drawRabbit(g, t) {
  const y = 420;
  const e = t - woods.rabbit;
  // A burrow under the edge of the rock.
  g.fillStyle = '#0c0f0c';
  g.beginPath();
  g.ellipse(BURROW_X + 4, y + 1, 9, 4.5, 0, Math.PI, 0);
  g.fill();
  const n = Math.floor(t / RABBIT_EVERY);
  const from = RABBIT_SPOTS[n % RABBIT_SPOTS.length];
  const to = RABBIT_SPOTS[(n + 1) % RABBIT_SPOTS.length];
  const into = (t % RABBIT_EVERY) / RABBIT_HOP;
  let x = into < 1 ? from + (to - from) * into : to;
  let f = into < 1 ? Math.sign(to - from) || 1 : n % 2 ? 1 : -1;
  let lift = into < 1 ? Math.abs(Math.sin(into * Math.PI * 3)) * 9 : 0;
  let scale = 1;
  if (e >= 0 && e < RABBIT_HIDE) {
    // Bolts for the hole, gone, then a nose and ears come back up.
    const run = clamp(e / 420, 0, 1);
    if (e < 420) {
      x = x + (BURROW_X - x) * run;
      f = 1;
      lift = Math.abs(Math.sin(run * Math.PI * 2)) * 8;
      scale = 1 - run * 0.4;
    } else if (e < RABBIT_HIDE - 700) return;
    else {
      x = BURROW_X;
      scale = clamp((e - (RABBIT_HIDE - 700)) / 700, 0, 1);
    }
  }
  g.save();
  g.translate(x, y - lift);
  g.scale(f * scale, scale);
  stamp(g, rabbitSprite(lift > 2 ? 'hop' : 'sit'), 0, 0);
  g.restore();
}

function drawLantern(g, t) {
  const swing = Math.sin(t * 0.0021) * 0.16 + Math.sin(t * 0.0057) * 0.04;
  g.save();
  g.translate(LANTERN.x, LANTERN.y);
  g.rotate(swing);
  g.strokeStyle = '#2a1c12';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 10);
  g.stroke();
  stamp(g, glowSprite(), 0, 24);
  stamp(g, lanternSprite(), 0, 8);
  g.restore();
}

// ---------- The Mech Bay alive (Nov 7): lamps, chains, sparks, steam, rattling tools, and the hall answering the fight ----------
// Only a clock and the last kick decide where anything is, so there's nothing to keep per frame, and every picture is a sprite made once.
// The mech calls bayKick('slam' | 'stage' | 'ko', now, x) and setBayHeat(0 to 1) through Furnace Floor; the rest runs by itself.

const BAY = { heat: 0, slam: -1e9, stage: -1e9, ko: -1e9, koX: W / 2 };
// Dec 7: Mech William's fight draws its own long bay (longbay.js); the old one-screen bay's lamps, chains and door stay Area 20's start's.
let longBay = false;
export const setLongBay = (v) => (longBay = v);
export const setBayHeat = (h) => (BAY.heat = clamp(h, 0, 1));
// x: where she went into the pit, for the knockout's splash and steam.
export function bayKick(kind, now, x = W / 2) {
  if (kind === 'slam') BAY.slam = now;
  else if (kind === 'stage') BAY.stage = now;
  else if (kind === 'ko') Object.assign(BAY, { ko: now, koX: x });
}
const bayReset = () => Object.assign(BAY, { heat: 0, slam: -1e9, stage: -1e9, ko: -1e9, open: false });
const bayHash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// How hard the last slam is still shaking the hall: 1, fading to 0.
const bayJolt = (t) => {
  const a = t - BAY.slam;
  return a >= 0 && a < 4000 ? Math.exp(-a / 800) : 0;
};
// How bright a lamp is: 1 is on. A stage change puts every light out for a beat; a slam makes them stutter; the one by the door has a bad wire.
function bayLight(i, t) {
  let v = 1;
  const s = t - BAY.stage;
  if (s >= 0 && s < 900) v = s < 480 ? 0 : s < 560 ? 0.6 : s < 700 ? 0.08 : s < 760 ? 0.8 : s < 840 ? 0.2 : 1;
  const k = t - BAY.slam;
  if (k >= 0 && k < 520 && (Math.floor(k / 65) + i) % 3 === 0) v *= 0.3;
  if (i === 0) {
    const into = t % 4700;
    if (bayHash(Math.floor(t / 4700)) < 0.55 && into < 600) v *= [1, 0.15, 0.9, 0.05, 0.6, 0.1, 1, 0.3, 1, 0.2, 1, 1][Math.floor(into / 50)];
  }
  return v;
}

const bayConeSprite = (reach) =>
  sprite(`baycone${reach}`, [-reach * 0.55, 0, reach * 1.1, reach], (g) => {
    const f = g.createLinearGradient(0, 0, 0, reach);
    f.addColorStop(0, `rgba(${LAMP},.22)`);
    f.addColorStop(1, `rgba(${LAMP},0)`);
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(-7, 0);
    g.lineTo(7, 0);
    g.lineTo(reach * 0.5, reach);
    g.lineTo(-reach * 0.5, reach);
    g.closePath();
    g.fill();
  });
const bayShadeSprite = () =>
  sprite('bayshade', [-14, -3, 28, 16], (g) => {
    outlined(g, fadeV(g, -2, 10, IRON[0], IRON[2]), () => {
      g.moveTo(-4, -2);
      g.lineTo(4, -2);
      g.lineTo(12, 10);
      g.lineTo(-12, 10);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(240,207,120,.5)';
    g.fillRect(-11, 9, 22, 1);
  });
const bayBulbSprite = () =>
  sprite('baybulb', [-22, -8, 44, 40], (g) => {
    const glow = g.createRadialGradient(0, 12, 1, 0, 12, 20);
    glow.addColorStop(0, `rgba(${LAMP},.6)`);
    glow.addColorStop(1, `rgba(${LAMP},0)`);
    g.fillStyle = glow;
    g.fillRect(-22, -8, 44, 40);
    g.fillStyle = '#fff1c4';
    g.beginPath();
    g.arc(0, 12, 3.4, 0, Math.PI * 2);
    g.fill();
  });
const bayChainSprite = (len) =>
  sprite(`baychain${len}`, [-7, -2, 14, len + 14], (g) => {
    chain(g, 0, 4, len);
    for (const [c, w] of [[INK, 3.4], ['#7c6a55', 1.4]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, len + 5, 4.5, 0, Math.PI * 2);
      g.stroke();
    }
  });
// His crane hook, empty: a pulley block and a heavy hook.
const bayHookSprite = () =>
  sprite('bayhook', [-20, -2, 36, 56], (g) => {
    outlined(g, fadeV(g, 0, 16, IRON[0], IRON[2]), () => g.roundRect(-10, 0, 20, 17, 3), 1.8);
    outlined(g, BRASS[1], () => g.arc(0, 7, 4, 0, Math.PI * 2), 1.2);
    for (const [c, w] of [[INK, 7.5], [IRON[1], 4.6], ['rgba(255,240,210,.35)', 1.2]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 16);
      g.lineTo(0, 32);
      g.arc(-8, 32, 8, 0, Math.PI * 0.85);
      g.stroke();
    }
    outlined(g, IRON[1], () => {
      g.moveTo(-17, 34);
      g.lineTo(-13, 28);
      g.lineTo(-11, 36);
      g.closePath();
    }, 1.2);
  });
// The tools on the racks, each hanging from its hook at 0,0.
const bayToolSprite = (kind) =>
  sprite(`baytool${kind}`, [-14, -3, 28, 54], (g) => {
    const bar = (x0, y0, x1, y1, c, w) => {
      g.lineCap = 'round';
      g.strokeStyle = INK;
      g.lineWidth = w + 2;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
      g.lineCap = 'butt';
    };
    if (kind === 'wrench') {
      bar(0, 2, 0, 30, IRON[0], 3.2);
      for (const [c, w] of [[INK, 5.5], [IRON[0], 3]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, 36, 5.5, -Math.PI * 0.3, Math.PI * 1.3, true);
        g.stroke();
      }
    } else if (kind === 'saw') {
      outlined(g, fadeV(g, 0, 12, WOOD[0], WOOD[2]), () => g.roundRect(-6, 0, 12, 12, 3), 1.4);
      g.fillStyle = INK;
      g.fillRect(-2, 3, 4, 5);
      outlined(g, fadeV(g, 12, 46, IRON[0], IRON[1]), () => {
        g.moveTo(-5, 12);
        g.lineTo(5, 12);
        g.lineTo(3, 46);
        g.lineTo(-2, 46);
        g.closePath();
      }, 1.4);
      g.fillStyle = INK;
      for (let y = 15; y < 45; y += 3.4) {
        g.beginPath();
        g.moveTo(-5 + (y - 12) * 0.09, y);
        g.lineTo(-7.5 + (y - 12) * 0.09, y + 1.6);
        g.lineTo(-5 + (y - 12) * 0.09, y + 3);
        g.fill();
      }
    } else if (kind === 'coil') {
      bar(0, 0, 0, 7, IRON[0], 1.6);
      for (const y of [12, 17, 22, 27]) {
        for (const [c, w] of [['#0d0a08', 3.4], ['#7c6a55', 1.4]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.ellipse(0, y, 10 - Math.abs(y - 19) * 0.3, 5, 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
    } else if (kind === 'hammer') {
      bar(0, 2, 0, 30, WOOD[0], 3.4);
      outlined(g, fadeV(g, 28, 38, IRON[0], IRON[2]), () => g.roundRect(-9, 28, 18, 9, 1.5), 1.6);
    } else if (kind === 'pliers') {
      bar(-1, 12, -5, 40, BRASS[2], 2.6);
      bar(1, 12, 5, 40, BRASS[2], 2.6);
      bar(-1, 2, 1, 12, IRON[0], 2.6);
      bar(1, 2, -1, 12, IRON[0], 2.6);
      outlined(g, BRASS[0], () => g.arc(0, 11, 1.8, 0, Math.PI * 2), 0.8);
    } else {
      bar(0, 2, 0, 32, IRON[0], 2.2);
      outlined(g, fadeV(g, 32, 46, WOOD[0], WOOD[2]), () => g.roundRect(-3, 32, 6, 14, 2), 1.2);
    }
  });
// The gold light in the door's seams, round the wheel lock, breathing.
const bayDoorGlowSprite = () => {
  const { w, h } = BAY_DOOR;
  return sprite('baydoorglow', [-w / 2 - 10, -h - 10, w + 20, h + 14], (g) => {
    const l = -w / 2;
    const t = -h;
    const wheel = t + h * 0.52;
    g.lineCap = 'round';
    for (const [lw, c] of [[7, 'rgba(255,214,120,.16)'], [3.5, 'rgba(255,224,150,.4)'], [1.3, '#fff4cf']]) {
      g.strokeStyle = c;
      g.lineWidth = lw;
      g.beginPath();
      g.moveTo(0, t + 3);
      g.lineTo(0, wheel - 17);
      g.moveTo(0, wheel + 17);
      g.lineTo(0, -2);
      g.moveTo(l + 2, t);
      g.lineTo(l + w - 2, t);
      g.moveTo(l + 2, -1);
      g.lineTo(l + w - 2, -1);
      g.moveTo(l, t + 3);
      g.lineTo(l, -3);
      g.moveTo(l + w, t + 3);
      g.lineTo(l + w, -3);
      g.stroke();
    }
  });
};
// The cab's window: lamplight, or the furnace's orange when the floor burns. His empty seat shows through.
const bayWindowSprite = (hot) => {
  const [, , w, h] = BAY_CAB.win;
  return sprite(`baywin${hot ? 1 : 0}`, [0, 0, w, h], (g) => {
    g.fillStyle = hot ? '#ff8a2e' : '#e8b85a';
    g.fillRect(1.5, 1.5, w - 3, h - 3);
    g.fillStyle = hot ? '#ffd2a0' : '#ffe6a8';
    g.fillRect(3, 3, w - 6, 2.5);
    g.fillStyle = 'rgba(30,18,6,.6)';
    g.fillRect(5, h - 7, 7, 5.5);
    g.fillRect(5, h - 12, 2, 6);
    g.fillStyle = INK;
    g.fillRect(w / 2 - 1, 0, 2, h);
  });
};
const bayPuffSprite = (dust) =>
  sprite(`baypuff${dust ? 1 : 0}`, [-32, -32, 64, 64], (g) => {
    const c = dust ? '150,132,104' : '226,222,212';
    const f = g.createRadialGradient(0, 0, 2, 0, 0, 32);
    f.addColorStop(0, `rgba(${c},.85)`);
    f.addColorStop(0.5, `rgba(${c},.4)`);
    f.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = f;
    g.fillRect(-32, -32, 64, 64);
  });
// A strip of heat shimmer: two pale wavy lines, drawn faint and rising.
const bayShimmerSprite = (k) =>
  sprite(`bayshim${k}`, [-120, -8, 240, 16], (g) => {
    g.strokeStyle = 'rgba(255,240,214,.5)';
    g.lineWidth = 1.2;
    for (const dy of [-3, 3]) {
      g.beginPath();
      for (let x = -118; x <= 118; x += 4) g.lineTo(x, dy + Math.sin(x * 0.09 + k * 2 + dy) * 2.5);
      g.stroke();
    }
  });

// Behind the fighters: everything in the hall that moves.
function drawBay(g, view, t, low) {
  const heat = BAY.heat;
  const j = bayJolt(t);
  const ja = t - BAY.slam;
  // The wall glows hotter as the floor does.
  if (heat > 0) {
    g.globalAlpha = heat * 0.35;
    g.fillStyle = theme.heatFill;
    g.fillRect(view.l - SHAKE_ROOM, 330, view.w + SHAKE_ROOM * 2, LAVA_Y - 330);
    g.globalAlpha = 1;
  }
  // The loose chains and his empty hook, swaying gently, hard after a slam.
  const sway = (i, amp) => Math.sin(t * 0.0009 + i * 1.9) * amp + j * Math.sin(ja * 0.008 + i) * 0.16;
  BAY_CHAINS.forEach(([x, len], i) => {
    g.save();
    g.translate(x, BAY_ROOF);
    g.rotate(sway(i, 0.025));
    stamp(g, bayChainSprite(len));
    g.restore();
  });
  g.save();
  g.translate(BAY_HOOK.x, BAY_ROOF);
  g.rotate(sway(5, 0.035));
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, BAY_HOOK.cord);
  g.stroke();
  g.strokeStyle = IRON[0];
  g.lineWidth = 1;
  g.stroke();
  stamp(g, bayHookSprite(), 0, BAY_HOOK.cord);
  g.restore();
  // Tools on the racks: still, then rattling on their hooks as the floor heats, swinging after a slam.
  const rattle = heat * (0.07 + 0.04 * Math.sin(t * 0.013));
  BAY_TOOLS.forEach(([x, y, kind], i) => {
    if (BAY.open && x > W / 2) return;
    g.save();
    g.translate(x, y - heat * Math.abs(Math.sin(t * 0.05 + i * 1.3)) * 1.3);
    g.rotate(Math.sin(t * 0.0011 + i * 2.3) * 0.02 + rattle * Math.sin(t * 0.075 + i * 1.7) + j * Math.sin(ja * 0.011 + i) * 0.18);
    stamp(g, bayToolSprite(kind));
    g.restore();
  });
  // Steam out of the wall vent, slow.
  const puff = bayPuffSprite(false);
  for (let i = 0; i < (low ? 2 : 4); i++) {
    const u = ((t + i * 1300) % 5200) / 5200;
    const s = 0.3 + u * 0.9;
    g.globalAlpha = Math.sin(u * Math.PI) * 0.3;
    g.save();
    g.translate(791 + u * 16 + Math.sin(u * 6 + i) * 5, 136 - u * 70);
    g.scale(s, s);
    stamp(g, puff);
    g.restore();
  }
  g.globalAlpha = 1;
  // The blueprint's loose corner, lifting in the draught. Under it, the wall; the flap shows the paler back of the paper.
  const { x: px, y: py, w: pw, h: ph } = BAY_PRINT;
  const cx = px + pw;
  const cy = py + ph;
  const lift = Math.min(0.75, 0.1 + 0.25 * Math.max(0, Math.sin(t * 0.0013) * Math.sin(t * 0.00071 + 1)) + j * 0.35);
  g.fillStyle = '#120f0c';
  g.beginPath();
  g.moveTo(cx - 22, cy);
  g.lineTo(cx, cy - 22);
  g.lineTo(cx, cy);
  g.closePath();
  g.fill();
  g.fillStyle = '#4a6474';
  g.strokeStyle = 'rgba(232,242,248,.35)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(cx - 22, cy);
  g.lineTo(cx, cy - 22);
  g.lineTo(cx - 22 * lift, cy - 22 * lift);
  g.closePath();
  g.fill();
  g.stroke();
  // The door's seams breathing gold.
  g.globalAlpha = clamp(0.55 + Math.sin(t * 0.0016) * 0.25 + Math.sin(t * 0.0043) * 0.08, 0, 1);
  stamp(g, bayDoorGlowSprite(), BAY_DOOR.x, BAY_DOOR.y);
  // The cab window, going orange in the heat.
  const lit = bayLight(3, t);
  const [wx, wy] = BAY_CAB.win;
  g.globalAlpha = lit * (1 - heat) * (0.85 + Math.sin(t * 0.003) * 0.08);
  stamp(g, bayWindowSprite(false), wx, wy);
  if (heat > 0) {
    g.globalAlpha = lit * heat;
    stamp(g, bayWindowSprite(true), wx, wy);
  }
  g.globalAlpha = 1;
  // The pour: a thin stream of molten metal from the right wall down into the pit, sparks where it lands.
  const { x: ox, y: oy } = BAY_POUR;
  const wob = Math.sin(t * 0.004) * 0.8;
  const fall = LAVA_Y - oy;
  g.fillStyle = '#e88a22';
  g.fillRect(ox - 4 + wob, oy, 8, fall);
  g.fillStyle = '#ffd76a';
  g.fillRect(ox - 2.5 + wob, oy, 5, fall);
  g.fillStyle = '#fff6d6';
  g.fillRect(ox - 0.8 + wob, oy, 1.6, fall);
  g.fillStyle = 'rgba(160,60,10,.45)';
  for (let k = 0; k < 5; k++) g.fillRect(ox - 4 + wob, oy + ((t * 0.12 + k * 19) % fall), 8, 3);
  g.fillStyle = '#ffe08a';
  for (let k = 0; k < (low ? 2 : 5); k++) {
    const u = ((t + k * 170) % 680) / 680;
    g.globalAlpha = 1 - u;
    g.fillRect(ox + (k % 2 ? 1 : -1) * u * (10 + k * 3), LAVA_Y - 6 - Math.sin(u * Math.PI) * (10 + k * 2), 2, 2);
  }
  g.globalAlpha = 1;
  // The gauge by her coupling: idling, then pinned in the red when the floor burns.
  const a = Math.PI * Math.min(2.15, 0.95 + 0.12 * Math.sin(t * 0.0021) + 0.03 * Math.sin(t * 0.017) + heat * 1.1 + j * 0.3);
  g.strokeStyle = INK;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(BAY_GAUGE.x, BAY_GAUGE.y);
  g.lineTo(BAY_GAUGE.x + Math.cos(a) * 6, BAY_GAUGE.y + Math.sin(a) * 6);
  g.stroke();
  // The lamps: cord, beam, dust turning in the beam, bulb, shade. Swaying a little, hard after a slam.
  const motes = low ? 5 : 12;
  BAY_LAMPS.forEach((l, i) => {
    const on = bayLight(i, t);
    g.save();
    g.translate(l.x, l.y);
    g.rotate(Math.sin(t * 0.0008 + i * 2.1) * 0.012 + j * Math.sin(ja * 0.007 + i * 1.3) * 0.1);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, l.cord);
    g.stroke();
    if (on > 0.02) {
      g.globalAlpha = on;
      stamp(g, bayConeSprite(l.reach), 0, l.cord + 8);
      if (i < 2) {
        g.fillStyle = '#ffe9b8';
        for (let k = 0; k < motes; k++) {
          const down = ((k * 53 + t * 0.005) % (l.reach - 30)) + 24;
          const mx = Math.sin(t * 0.00025 * (1 + (k % 3) * 0.3) + k * 2.4) * down * 0.38 * (0.3 + bayHash(k) * 0.7);
          g.globalAlpha = on * 0.45 * (1 - down / l.reach);
          g.fillRect(mx, l.cord + 8 + down, 1.5, 1.5);
        }
      }
      g.globalAlpha = on;
      stamp(g, bayBulbSprite(), 0, l.cord);
      g.globalAlpha = 1;
    }
    stamp(g, bayShadeSprite(), 0, l.cord);
    g.restore();
  });
  // Sparks off the molten metal, rising and dying.
  for (let i = 0; i < (low ? 10 : 24); i++) {
    const period = 2600 + ((i * 733) % 1900);
    const k = t + i * 977;
    const u = (k % period) / period;
    g.globalAlpha = (1 - u) * 0.9;
    g.fillStyle = i % 3 ? '#ffc44a' : '#fff3c4';
    g.fillRect(view.l + bayHash(Math.floor(k / period) * 31 + i) * view.w + Math.sin(u * 7 + i) * 10, LAVA_Y - 4 - u * (150 + bayHash(i) * 140), 1.8, 1.8);
  }
  // Furnace Floor: embers streaming up off the pyramid, weighted by each plate's width, and the air over it shimmering.
  if (heat > 0) {
    for (let i = 0, m = Math.round(heat * (low ? 14 : 34)); i < m; i++) {
      const period = 1300 + ((i * 397) % 900);
      const k = t + i * 613;
      const u = (k % period) / period;
      const lap = Math.floor(k / period);
      const pick = bayHash(lap * 17 + i * 3);
      const [x0, y0, w0] = pick < 0.55 ? [150, 420, 660] : pick < 0.72 ? [300 + (i % 2) * 270, 345, 90] : pick < 0.92 ? [360, 270, 240] : [420, 195, 120];
      g.globalAlpha = heat * (1 - u);
      g.fillStyle = u < 0.3 ? '#fff6d8' : '#ff9a3a';
      g.fillRect(x0 + bayHash(lap * 5 + i) * w0 + Math.sin(u * 9 + i) * 6, y0 - u * 110, 2, 2);
    }
    const rows = [[480, 420], [345, 345], [615, 345], [480, 270], [480, 195], [300, 420]];
    for (let i = 0; i < (low ? 3 : 6); i++) {
      const u = (t * 0.00045 + i / 6) % 1;
      g.globalAlpha = heat * 0.3 * Math.sin(u * Math.PI);
      stamp(g, bayShimmerSprite(i % 2), rows[i][0] + Math.sin(t * 0.002 + i) * 6, rows[i][1] - 8 - u * 46);
    }
  }
  g.globalAlpha = 1;
  // A slam shakes grit and dust down off the truss.
  if (ja >= 0 && ja < 1800) {
    g.fillStyle = '#8a7d68';
    for (let i = 0; i < (low ? 8 : 20); i++) {
      const a2 = ja - bayHash(i * 7) * 300;
      const y = BAY_ROOF + a2 * a2 * 0.00028 + bayHash(i) * 10;
      if (a2 < 0 || y > LAVA_Y) continue;
      g.globalAlpha = 0.9;
      g.fillRect(view.l + bayHash(i * 13 + 1) * view.w, y, 1.6 + (i % 3) * 0.6, 1.6 + (i % 2));
    }
    const dust = bayPuffSprite(true);
    const u = ja / 1800;
    const n = low ? 3 : 6;
    for (let i = 0; i < n; i++) {
      g.globalAlpha = (1 - u) * 0.35;
      g.save();
      g.translate(view.l + ((i + 0.5) / n) * view.w, BAY_ROOF + 6 + u * 40);
      g.scale(0.8 + u * 1.6, 0.6 + u);
      stamp(g, dust);
      g.restore();
    }
    g.globalAlpha = 1;
  }
}

// In front of the fighters: the pit running whiter in the heat, bubbles bursting, and the knockout's surge and steam.
function drawBayFront(g, view, t, low) {
  const heat = BAY.heat;
  if (heat > 0) {
    lavaPath(g, view, t, 0, low ? 32 : 20);
    g.globalAlpha = heat * 0.4;
    g.fillStyle = '#fff2c8';
    g.fill();
    g.globalAlpha = 1;
  }
  // Now and then a bubble bursts and spits sparks.
  const lap = Math.floor(t / 1500);
  const age = t % 1500;
  if (age < 800) {
    const bx = view.l + bayHash(lap * 7 + 3) * view.w;
    const by = surface(bx, t);
    if (age < 220) {
      g.globalAlpha = 1 - age / 220;
      g.strokeStyle = theme.rim;
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(bx, by, 4 + age * 0.04, Math.PI, 0);
      g.stroke();
    }
    g.fillStyle = '#fff0b0';
    g.globalAlpha = 1 - age / 800;
    for (let k = 0; k < (low ? 4 : 8); k++) g.fillRect(bx + (k - 3.5) * 0.05 * age, by - (0.28 + bayHash(lap + k * 3) * 0.16) * age + 0.0006 * age * age, 2, 2);
    g.globalAlpha = 1;
  }
  // The knockout: a surge running both ways from where she went in, molten metal thrown high, then a column of steam over everything.
  const ka = t - BAY.ko;
  if (ka < 0 || ka >= 7000) return;
  const x0 = BAY.koX;
  if (ka < 2600) {
    const fade = 1 - ka / 2600;
    const step = low ? 24 : 14;
    const left = view.l - SHAKE_ROOM;
    const right = view.l + view.w + SHAKE_ROOM;
    g.beginPath();
    g.moveTo(left, H + SHAKE_ROOM);
    for (let x = left; x <= right + step; x += step) {
      const d = Math.abs(x - x0);
      const ring = Math.max(0, 1 - Math.abs(d - ka * 0.32) / 70);
      const mound = Math.max(0, 1 - d / 90) * Math.max(0, 1 - ka / 700);
      g.lineTo(x, surface(x, t) - (ring * 26 + mound * 60) * fade);
    }
    g.lineTo(right + step, H + SHAKE_ROOM);
    g.closePath();
    g.fillStyle = theme.lavaFill;
    g.fill();
    g.strokeStyle = theme.rim;
    g.lineWidth = 2.5;
    g.stroke();
    for (let k = 0; k < (low ? 12 : 28); k++) {
      const a = ka - bayHash(k) * 120;
      const y = LAVA_Y - 6 + (-0.5 - bayHash(k * 5) * 0.55) * a + 0.0009 * a * a;
      if (a < 0 || y > LAVA_Y + 8) continue;
      const sz = 2 + (k % 4);
      g.fillStyle = theme.stops[k % 3];
      g.fillRect(x0 + (bayHash(k * 3 + 1) - 0.5) * 0.7 * a - sz / 2, y - sz / 2, sz, sz);
    }
  }
  const puff = bayPuffSprite(false);
  const life = ka < 5000 ? 1 : 1 - (ka - 5000) / 2000;
  for (let k = 0; k < (low ? 6 : 12); k++) {
    const a = ka - k * 220;
    if (a < 0) continue;
    const u = Math.min(1, a / 5200);
    const s = 1.2 + u * 5 + (k % 3) * 0.4;
    g.globalAlpha = 0.85 * life * Math.min(1, a / 300) * (1 - u * 0.5);
    g.save();
    g.translate(x0 + Math.sin(a * 0.0012 + k * 2) * (12 + u * 50), LAVA_Y - 10 - u * 420 + (k % 4) * 10);
    g.scale(s, s);
    stamp(g, puff);
    g.restore();
  }
  g.globalAlpha = 1;
}

// Drawn behind the fighters, in front of the arena. Off the arena (far along a road), there's nothing to draw.
function drawWoods(g, view, t) {
  if (view.l > W) return;
  // Nov 15: the hollow's campfire (its stones and wood are baked with the arena).
  for (const d of HOLLOW_DRESS) if (d.k === 'fire') drawCampFlames(g, d.x, d.y, t);
  drawLantern(g, t);
  drawRabbit(g, t);
  drawCrows(g, t);
}

// Each side of Area 18's waterfall drawn with its own theme, clipped to its side.
function bothSides(g, view, t, draw, front = false) {
  if (!split) return draw(g, view, t);
  const [l, r] = [view.l - SHAKE_ROOM - 40, view.l + view.w + SHAKE_ROOM + 40];
  if (split.x <= l || split.x >= r) {
    theme = split.x >= r ? split.left : split.right;
    return draw(g, view, t);
  }
  for (const [side, a, b] of [[split.left, l, split.x], [split.right, split.x, r]]) {
    theme = side;
    g.save();
    g.beginPath();
    g.rect(a, view.t - SHAKE_ROOM - 200, b - a, H + 600);
    g.clip();
    draw(g, view, t);
    g.restore();
  }
  if (front) drawWaterfall(g, split.x, t);
}
export const drawLavaBack = (g, view, t) => bothSides(g, view, t, lavaBack);
export const drawLavaFront = (g, view, t) => bothSides(g, view, t, lavaFront, true);
// Area 13's start (Dec 5, Adrian: the same as Area 12): the Fishery fight's own water, drawn where huntart.js asks (up to its seam).
export function drawFishWater(g, view, t, front) {
  const [was, mixWas, splitWas] = [theme, pitMix, split];
  [theme, pitMix, split] = [FISH_THEME, 0, null];
  (front ? lavaFront : lavaBack)(g, view, t);
  [theme, pitMix, split] = [was, mixWas, splitWas];
}

function lavaBack(g, view, t) {
  if (pitMix >= 1 || theme.pit) return;
  // Kalpe's rig (Dec 11, rebuilt): its own mist under the floors, no cloud strip, no heat band, no motes (rigart.js).
  if (theme.rig) {
    drawRigLive(g, view, t, quality === 'low');
    return drawRigMist(g, view, t, true, quality === 'low');
  }
  if (theme.dry) return drawHush(g, view, t, quality === 'low');
  if (theme.eaves && EAVES_ART && !split) return EAVES_ART.back(g, view, t, quality === 'low', craneLit);
  fills(g);
  if (theme === THEMES[3]) drawDebris(g, t, quality === 'low');
  else if (theme === THEMES[4]) drawPetals(g, view, t, quality === 'low');
  const low = quality === 'low';
  g.globalAlpha = 0.15 + Math.sin(t * 0.0018) * 0.04;
  g.fillStyle = theme.heatFill;
  g.fillRect(view.l - SHAKE_ROOM, 330, view.w + SHAKE_ROOM * 2, LAVA_Y - 330);
  g.globalAlpha = 1;

  const count = low ? 12 : embers.length;
  for (let i = 0; i < count; i++) {
    const e = embers[i];
    e.y -= e.v;
    if (e.y < view.t - 5) {
      e.y = LAVA_Y;
      e.x = rand(view.l, view.l + view.w);
    }
    g.globalAlpha = clamp((e.y - view.t) / 300, 0, 0.8);
    g.fillStyle = theme.mote;
    g.fillRect(e.x + Math.sin(t * 0.002 + e.d) * 7, e.y, e.s, e.s);
  }
  g.globalAlpha = 1;

  if (theme.fog && !theme.rig && !theme.night && !theme.gorge && !theme.vow) drawWoods(g, view, t);
  if (theme.vow) drawVowLive(g, view, t, low);
  if (theme.cave) drawDrips(g, view, t);
  if (theme.ghost) drawHush(g, view, t, low);
  if (theme.bay && !longBay) drawBay(g, view, t, low);
  if (theme.eaves) drawEavesSky(g, view, t, low);
  if (theme.clouds) return drawSky(g, view, t, true);
  // Lantern Row's water is all in front (townwater.js): a flat fill here would cover the quay's foot.
  if (theme === CANAL_THEME && waterTown) return;
  lavaPath(g, view, t * 0.8, 12, low ? 32 : 20);
  g.fillStyle = theme.stops[3];
  g.fill();
}

function lavaFront(g, view, t) {
  if (theme === CANAL_THEME && waterTown) return drawTownWater(g, waterTown, view, t, quality === 'low');
  if (theme.rig) return drawRigMist(g, view, t, false, quality === 'low');
  if (theme.vow) drawVowFront(g, view, t, quality === 'low');
  if (theme.clouds) return drawSky(g, view, t, false);
  if (pitMix >= 1 || theme.pit || theme.dry) return;
  if (theme.eaves && EAVES_ART && !split) return EAVES_ART.front(g, view, t, quality === 'low', craneLit);
  fills(g);
  const low = quality === 'low';
  const stepX = low ? 32 : 20;
  lavaPath(g, view, t, 0, stepX);
  // Fading out as William's dry cave comes in.
  g.globalAlpha = 1 - pitMix;
  g.fillStyle = theme.lavaFill;
  g.fill();
  if (theme.film) {
    // His film's surface: a dark line for its thickness, the bright line broken by the light, glints on the face (paint.js).
    const pts = [];
    for (let x = view.l - SHAKE_ROOM; x < view.l + view.w + SHAKE_ROOM + 12; x += low ? 24 : 12) pts.push([x, surface(x, t)]);
    waterRim(g, pts, t, 2.6, 0.4, 2.2, '#020a0a');
    waterRim(g, pts, t, 0, 0.95, 2, theme.rim);
    if (!low) waterGlints(g, view.l - SHAKE_ROOM, view.w + SHAKE_ROOM * 2, t, (x) => surface(x, t), 0.6, theme.rim, 1.4);
  } else {
    g.strokeStyle = theme.rim;
    g.lineWidth = 2.5;
    g.beginPath();
    for (let x = view.l - SHAKE_ROOM; x < view.l + view.w + SHAKE_ROOM + stepX; x += stepX) g.lineTo(x, surface(x, t));
    g.stroke();
  }

  // Cooling crust drifting across (not on his water).
  g.fillStyle = theme.crust;
  const span = view.w + 120;
  for (let i = 0; i < (low || theme.film ? (theme.film ? 0 : 3) : 6); i++) {
    const drift = (i * 190 + t * 0.012 * (i % 2 ? 1 : -1)) % span;
    g.beginPath();
    g.ellipse(view.l - 60 + (drift < 0 ? drift + span : drift), 515 + (i % 3) * 8, 34 + i * 3, 4, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (theme.eaves) drawEavesWater(g, view, t, low);
  const bubbleCount = theme.still ? 0 : low ? 3 : bubbles.length;
  g.lineWidth = 1.5;
  g.fillStyle = theme.bubble;
  g.strokeStyle = theme.rim;
  for (let i = 0; i < bubbleCount; i++) {
    const b = bubbles[i];
    b.t += b.v;
    if (b.t > 1) {
      b.t = 0;
      b.x = rand(view.l, view.l + view.w);
    }
    g.globalAlpha = (1 - b.t) * (1 - pitMix);
    g.beginPath();
    g.arc(b.x, surface(b.x, t) - b.t * 8, b.r * (0.4 + b.t * 0.6), 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.globalAlpha = 1;
  if (theme.bay) drawBayFront(g, view, t, low);
}

// ---------- The Five Eaves, Mae and Kalpe's home (Area 16, Nov 7) ----------
// Adrian's calls: night, lots of stars, a strong moon, meteors; dark water; their home, and they're married, so it shows in the setting.
// Lopsided: their bridge low on the left, their pagoda on the right. Black and gold: dark lacquer and gold trim, never red (as in Area 15's town).
// Mine, unconfirmed: everything drawn here. The married things: two pairs of sandals at the door, his short blade hung beside her spare
// umbrella, a teapot and two cups, two lanterns tied on one cord, the plaque with both their marks, two names cut in the bridge rail, two koi.
// Nov 8 (Adrian): the bridge moved to the middle and the pagoda became a timber crane; the great hall behind is their home now. The moon
// moved over the open water on the left. The married things left: two lanterns on one cord, their crest on the gate (Nov 13, was her mark),
// their banners at the bridge's ends, two names in the rail, two koi.
export const EAVES_MOON = { x: 200, y: 84, r: 46 };
const LACQUER = ['#3a2c20', '#21170f', '#0e0906'];
const MOONLIT = 'rgba(244,226,176,';
const mix = (a, b, u) => a + (b - a) * u;

// bare: without the crane, its floors, lanterns and barrel, for Mae's escape (rescue.js), which draws and drops them itself.
// part (Area 18's road, which walks out of here): 'back' is the sky and far shore alone, 'front' the hall, tree, rock and bridge alone.
// The Five Eaves rebuilt (Dec 11): eaves.js paints the fight's arena, its pond and its moonlight; Area 18's road keeps the old parts below.
let EAVES_ART = null;
export const setEavesArt = (a) => (EAVES_ART = a);
function eavesArena(g, view, r, left, top, wide, tall, platforms, bare = false, part = null) {
  if (EAVES_ART && !part) return EAVES_ART.arena(g, view, left, top, wide, tall, platforms, bare);
  const [rock, deck, gate, ...rest] = platforms;
  const decks = rest.slice(0, 4);
  const hang = rest[4];
  // 'front' paints the sky onto nothing, so what follows gets the same randoms as the fight's picture.
  const sky = part === 'front' ? document.createElement('canvas').getContext('2d') : g;
  eavesSky(sky, r, left, top, wide, tall);
  if (part === 'front') eavesFar(sky, r, left, wide);
  else {
    // Out of focus (2.5D pass, Nov 28, as Ken's Rise's valley): the far shore painted at half the bake's pixels, a softer quarter laid
    // over it, so the sharp floors stand off it. Small layers: full-size ones ran a 2x screen out of canvas memory.
    const q0 = g.getTransform().a;
    const F = mkCanvas((wide * q0) / 2, (tall * q0) / 2);
    const fg = F.getContext('2d');
    fg.setTransform(q0 / 2, 0, 0, q0 / 2, (-left * q0) / 2, (-top * q0) / 2);
    eavesFar(fg, r, left, wide);
    const F2 = mkCanvas(F.width / 3, F.height / 3);
    F2.getContext('2d').drawImage(F, 0, 0, F2.width, F2.height);
    g.drawImage(F, left, top, wide, tall);
    g.globalAlpha = 0.45;
    g.drawImage(F2, left, top, wide, tall);
    g.globalAlpha = 1;
  }
  EAVES_REFL = null;
  if (part === 'back') return;
  // 2.5D pass (Nov 28): the far range hazed so the sharp blocks stand off it; the world on its own layer, the moon's light map multiplied
  // over it and the lanterns' warmth added, both masked to it (Ken's Rise's way), then mirrored in the pond. Area 18's road ('front') stays
  // unlit, drawn straight. Randoms are drawn in the same order either way, so the road's picture still matches the fight's.
  const lit = !part;
  if (lit) {
    g.fillStyle = fadeV(g, 250, 452, 'rgba(40,56,100,0)', 'rgba(52,70,118,.32)');
    g.fillRect(left, 250, wide, 202);
  }
  const q = g.getTransform().a;
  const WL = lit ? mkCanvas(wide * q, tall * q) : null;
  const wg = lit ? WL.getContext('2d') : g;
  if (lit) wg.setTransform(q, 0, 0, q, -left * q, -top * q);
  eavesHall(wg, r);
  eavesTree(wg, r);
  eavesStone(wg, r, rock);
  eavesBridge(wg, r, deck, gate);
  if (!bare) eavesCrane(wg, r, decks, hang);
  // What you stand on is the brightest thing in the picture, as in every other arena (Adrian, Nov 8: floors and scenery read alike).
  // The gate stands on the deck's middle line, so the deck goes down first, then the gate, then its beam.
  eavesFloor(wg, r, deck);
  eavesGate(wg, gate, deck.y);
  for (const pl of bare ? [gate] : [gate, ...decks, hang]) eavesFloor(wg, r, pl);
  // Their banners at both ends of his bridge (Adrian, Nov 13), the cloth toward the gate: at the back of the deck, like every prop.
  onPlane(wg, EAVES_VX, DZ - 5, () => {
    clanBanner(wg, deck.x + 16, deck.y);
    clanBanner(wg, deck.x + deck.w - 16, deck.y, -1);
  });
  eavesRockTop(wg, r, rock);
  if (!bare) {
    // The lanterns hang under the decks' front edges.
    onPlane(wg, EAVES_VX, -DZ + 3, () => {
      for (const spot of EAVES_LANTERNS) stampEavesLantern(wg, spot);
    });
    eavesBarrel(wg);
  }
  if (part) return;
  eavesLight(WL, q, left, top, wide, tall, platforms, bare);
  g.drawImage(WL, left, top, wide, tall);
  // The pond's picture of it: the world over the waterline flipped, half size and smeared, tinted the water's navy, fading with depth.
  const rh = Math.min(240, LAVA_Y - top);
  if (rh > 4) {
    const R = mkCanvas((wide * q) / 2, (rh * q) / 3);
    const rg = R.getContext('2d');
    rg.setTransform(1, 0, 0, -1, 0, R.height);
    rg.drawImage(WL, 0, (LAVA_Y - rh - top) * q, WL.width, rh * q, 0, 0, R.width, R.height);
    rg.setTransform(1, 0, 0, 1, 0, 0);
    rg.globalCompositeOperation = 'source-atop';
    rg.fillStyle = 'rgba(14,24,48,.5)';
    rg.fillRect(0, 0, R.width, R.height);
    rg.globalCompositeOperation = 'destination-in';
    rg.fillStyle = fadeV(rg, 0, R.height, 'rgba(0,0,0,.75)', 'rgba(0,0,0,0)');
    rg.fillRect(0, 0, R.width, R.height);
    EAVES_REFL = { c: R, x: left, w: wide, h: rh };
  }
  const mist = g.createLinearGradient(0, 405, 0, LAVA_Y);
  mist.addColorStop(0, 'rgba(150,170,200,0)');
  mist.addColorStop(1, 'rgba(150,170,200,.12)');
  g.fillStyle = mist;
  g.fillRect(left, 405, wide, LAVA_Y - 405);
}

// A floor's top: polished boards, cream where the moon catches them, with seams and small gold end caps (the dojo's boards, at night).
// 2.5D (Nov 28, Adrian: "make all area 17 into 2.5"): every floor is a block seen a little from above, one camera over the arena's middle
// as on Ken's Rise (depth.js numbers, VX 480): a board top in courses, the end facing the middle, a lacquer fascia with a gold nosing.
// Physics untouched: z = 0 lands on pl.y. Mine, unseen: the board tones, the fascia, the shade under it.
const EAVES_VX = 480;
// Out on Area 18's road (crossing.js reuses this) each floor is seen from its own middle, so nothing far from the arena skews.
let eavesVX = EAVES_VX;
const eP = (x, y, z) => pr(eavesVX, x, y, z);
// box: the world area [x0, y0, x1, y1] it draws in, so the layer is only that big (full-size layers ran a 2x screen out of canvas memory).
function dimmedPlane(g, z, fn, wash, [bx0, by0, bx1, by1]) {
  const m = g.getTransform();
  const dx = Math.floor(m.a * bx0 + m.e);
  const dy = Math.floor(m.d * by0 + m.f);
  const L = mkCanvas(m.a * (bx1 - bx0) + 2, m.d * (by1 - by0) + 2);
  const lg = L.getContext('2d');
  lg.setTransform(m.a, 0, 0, m.d, m.e - dx, m.f - dy);
  onPlane(lg, EAVES_VX, z, () => fn(lg));
  lg.setTransform(1, 0, 0, 1, 0, 0);
  lg.globalCompositeOperation = 'source-atop';
  lg.fillStyle = wash;
  lg.fillRect(0, 0, L.width, L.height);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(L, dx, dy);
  g.restore();
}
const towerBox = (decks) => [decks[0].x - 40, MAST.top - 40, decks[0].x + decks[0].w + 40, LAVA_Y + 40];
function poly(g, pts, fill, edge = 0) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (edge) {
    g.strokeStyle = INK;
    g.lineWidth = edge;
    g.stroke();
  }
}
function eavesFloor(g, r, { x, y, w }) {
  eavesVX = x < -100 || x + w > 1100 ? x + w / 2 : EAVES_VX;
  const x0 = x - 3;
  const x1 = x + w + 3;
  const h = 8;
  // The end facing the middle: the boards' ends in a row, moonlit a little on the left side of the arena.
  for (const f of sides(eavesVX, [[x0, y], [x1, y], [x1, y + h], [x0, y + h]])) {
    if (Math.abs(f.n[0]) < 0.5) continue;
    poly(g, f.q, f.n[0] > 0 ? '#4a301a' : '#5e3e22', 1.4);
    g.strokeStyle = 'rgba(24,12,4,.7)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let k = 1; k < 5; k++) {
      const z = -DZ + (2 * DZ * k) / 5;
      const [ax, ay] = eP(f.a[0], y + 0.5, z);
      const [bx, by] = eP(f.a[0], y + h - 0.5, z);
      g.moveTo(ax, ay);
      g.lineTo(bx, by);
    }
    g.stroke();
  }
  // The top: five courses of boards running along x, back to front, butt joints staggered, each board its own warm tone, a lit back edge.
  const top = [eP(x0, y, DZ), eP(x1, y, DZ), eP(x1, y, -DZ), eP(x0, y, -DZ)];
  poly(g, top, '#2a1a0e', 1.6);
  const n = 5;
  const bw = (2 * DZ) / n;
  for (let i = 0; i < n; i++) {
    const za = DZ - i * bw - 0.35;
    const zb = za - bw + 0.9;
    // Further back is a touch darker (the moon is behind the hall), the front course brightest: the floor's lip is the brightest line.
    const lift = (i / (n - 1)) * 26;
    let xa = x0 - (i % 2 ? 0 : r() * 36);
    while (xa < x1) {
      const xb = Math.min(x1, xa + 40 + r() * 60);
      const a = Math.max(x0, xa);
      const c = 150 + lift + r() * 22;
      poly(g, [eP(a + 0.4, y, za), eP(xb - 0.4, y, za), eP(xb - 0.4, y, zb), eP(a + 0.4, y, zb)], `rgb(${Math.round(Math.min(255, c + 52))},${Math.round(c + 10)},${Math.round(c - 50)})`);
      // Grain: two long faint strokes along the board.
      g.strokeStyle = 'rgba(80,44,16,.28)';
      g.lineWidth = 0.5;
      g.beginPath();
      for (let k = 0; k < 2; k++) {
        const zg = mix(zb, za, 0.25 + r() * 0.5);
        const [gx0, gy0] = eP(a + 3 + r() * 8, y, zg);
        const [gx1, gy1] = eP(xb - 3 - r() * 8, y, zg);
        g.moveTo(gx0, gy0);
        g.lineTo(gx1, gy1);
      }
      g.stroke();
      const [lx0, ly] = eP(a + 0.4, y, za - 0.25);
      const [lx1] = eP(xb - 0.4, y, za - 0.25);
      g.fillStyle = 'rgba(255,240,206,.35)';
      g.fillRect(lx0, ly, lx1 - lx0, 0.7);
      xa = xb;
    }
  }
  // Worn paler down the middle line, where everyone stands.
  const [wa, wy0] = eP(x0 + 6, y, 5);
  const [wb, wy1] = eP(x1 - 6, y, -5);
  g.fillStyle = 'rgba(255,236,196,.08)';
  g.fillRect(wa, wy0, wb - wa, wy1 - wy0);
  // The fascia: black lacquer, a moonlit crest along its top (the brightest line), gold nosing, studs, gold caps at both ends.
  const [fx0, fy0] = eP(x0, y, -DZ);
  const [fx1, fy1] = eP(x1, y + h, -DZ);
  outlined(g, fadeV(g, fy0, fy1, LACQUER[0], LACQUER[2]), () => g.rect(fx0, fy0, fx1 - fx0, fy1 - fy0), 1.8);
  g.fillStyle = `${MOONLIT}.85)`;
  g.fillRect(fx0 + 1, fy0 - 0.3, fx1 - fx0 - 2, 1.3);
  g.fillStyle = BRASS[1];
  g.fillRect(fx0, fy1 - 2.4, fx1 - fx0, 1.4);
  g.fillStyle = BRASS[0];
  for (let sx = fx0 + 9; sx < fx1 - 4; sx += 30) g.fillRect(sx - 1, fy0 + 3, 2, 2);
  for (const ex of [fx0 - 1.5, fx1 - 1.5]) outlined(g, GOLD, () => g.roundRect(ex, fy0 - 1, 3, fy1 - fy0 + 1.5, 1), 1.1);
}

// ---------- The Five Eaves' light (2.5D pass, Nov 28; Ken's Rise's way, at night) ----------
// A low-res light map multiplied over the world layer: cool moonlight, brightest high and toward the moon (upper left), falling off low and
// right; shade under every deck's front and down the crane's middle; darker at the waterline. Then the lanterns' warm pools added. Both
// masked to the world, so the sky stays clean. Mine, unseen: every colour and size.
let EAVES_REFL = null;
const EAVES_LQ = 6;
function eavesLight(WL, q, left, top, wide, tall, platforms, bare) {
  const lw = Math.ceil(wide / EAVES_LQ) + 1;
  const lh = Math.ceil(tall / EAVES_LQ) + 1;
  const M = mkCanvas(lw, lh);
  const A = mkCanvas(lw, lh);
  const mg = M.getContext('2d');
  const ag = A.getContext('2d');
  for (const c of [mg, ag]) c.setTransform(1 / EAVES_LQ, 0, 0, 1 / EAVES_LQ, -left / EAVES_LQ, -top / EAVES_LQ);
  mg.fillStyle = fadeV(mg, top, LAVA_Y + 30, 'rgb(240,238,250)', 'rgb(140,150,200)');
  mg.fillRect(left, top, wide, tall);
  // The moon's side: a wide soft lift over the tree, the rock and the bridge's left half.
  softGlow(mg, '255,250,236', EAVES_MOON.x + 60, EAVES_MOON.y + 260, 520, 0.55, 360);
  mg.globalCompositeOperation = 'multiply';
  const AO = '46,52,96';
  const [rock, deck, gate, ...rest] = platforms;
  const floors = bare ? [deck, gate] : [deck, gate, ...rest.slice(0, 5)];
  for (const pl of floors) {
    // Under its front edge, then a wider, softer shade on whatever is below it.
    softGlow(mg, AO, ...eP(pl.x + pl.w / 2, pl.y + 26, -DZ), pl.w * 0.55, 0.55, 14);
    softGlow(mg, AO, pl.x + pl.w / 2, pl.y + 60, pl.w * 0.7, 0.35, 40);
  }
  // Under the bridge, round the piers; the crane's dark heart; the foot of everything at the water.
  softGlow(mg, AO, deck.x + deck.w / 2, 462, deck.w * 0.5, 0.3, 26);
  if (!bare) softGlow(mg, AO, 830, 320, 80, 0.4, 150);
  softGlow(mg, AO, rock.x + rock.w / 2, LAVA_Y, 60, 0.5, 30);
  mg.fillStyle = fadeV(mg, LAVA_Y - 40, LAVA_Y + 20, 'rgba(70,80,130,0)', 'rgba(70,80,130,.6)');
  mg.fillRect(left, LAVA_Y - 40, wide, 60);
  // Warmth: each lantern's pool on the deck it hangs from and the one below, and a faint cool bounce off the pond on the moon's side.
  ag.fillStyle = '#000';
  ag.fillRect(left, top, wide, tall);
  if (!bare) {
    for (const l of EAVES_LANTERNS) {
      const [lx, ly] = eP(l.x, l.y + 12, -DZ + 3);
      softGlow(ag, '255,156,66', lx, ly, 74, 0.6, 58);
      softGlow(ag, '255,170,80', lx, ly + 62, 56, 0.3, 26);
    }
  }
  softGlow(ag, '120,130,170', EAVES_MOON.x, EAVES_MOON.y + 300, 300, 0.12, 200);
  // The floors' tops keep their warm boards under the cool moon: a soft sheen along each one (the brightest thing you see is where you stand).
  for (const pl of floors) softGlow(ag, '96,74,40', ...eP(pl.x + pl.w / 2, pl.y, 0), pl.w * 0.62, 0.7, 12);
  const tmp = mkCanvas(WL.width, WL.height);
  const tg = tmp.getContext('2d');
  const wg = WL.getContext('2d');
  wg.setTransform(1, 0, 0, 1, 0, 0);
  for (const [L, op] of [[M, 'multiply'], [A, 'lighter']]) {
    tg.globalCompositeOperation = 'copy';
    tg.drawImage(L, 0, 0, lw * EAVES_LQ * q, lh * EAVES_LQ * q);
    tg.globalCompositeOperation = 'destination-in';
    tg.drawImage(WL, 0, 0);
    wg.globalCompositeOperation = op;
    wg.drawImage(tmp, 0, 0);
  }
  wg.globalCompositeOperation = 'source-over';
}
// How lit a fighter at x, y is here (0 shade, 1 lit), for client.js's `litHero`, matching the map above: moonlight that falls off low,
// shade under a floor overhead, warmth near a lantern.
const clamp01e = (v) => Math.max(0, Math.min(1, v));
export const isEavesMap = (m) => m === EAVES_MAP;
export function eavesSun(x, y) {
  if (EAVES_ART) return EAVES_ART.sun(x, y, craneLit);
  let s = 0.62 - clamp01e((y - 250) / 250) * 0.22 + (x < 500 ? 0.1 : 0);
  if (EAVES_MAP >= 0) for (const pl of MAPS[EAVES_MAP].platforms) if (x > pl.x - 4 && x < pl.x + pl.w + 4 && pl.y < y - 34 && pl.y > y - 110) s -= 0.28;
  if (craneLit) for (const l of EAVES_LANTERNS) s += Math.max(0, 1 - Math.hypot(x - l.x, y - l.y - 20) / 100) * 0.45;
  return clamp01e(s);
}

// The rock by the tree: a moonlit stone top seen from above, rounded at its ends, a few flat cracks, its crest the brightest line.
function eavesRockTop(g, r, { x, y, w }) {
  eavesVX = EAVES_VX;
  const rr = seeded(9011);
  // Rims as wandering curves: the back a little lower in the middle, the front swelling and dipping, the ends rounded under.
  const n = 8;
  const back = [];
  const front = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    back.push(eP(mix(x + 6, x + w - 6, u), y + Math.sin(u * Math.PI) * 1.2 + (rr() - 0.5) * 0.8, DZ));
    front.push(eP(mix(x - 2, x + w + 2, u), y + Math.sin(u * 7.3) * 0.9 + (rr() - 0.5) * 0.6, -DZ));
  }
  const rim = new Path2D();
  rim.moveTo(...back[0]);
  for (const p of back.slice(1)) rim.lineTo(...p);
  const br = back[n];
  const fr = front[n];
  rim.bezierCurveTo(br[0] + 9, br[1] + 4, fr[0] + 6, fr[1] - 6, fr[0], fr[1]);
  for (const p of front.slice(0, n).reverse()) rim.lineTo(...p);
  const fl = front[0];
  const bl = back[0];
  rim.bezierCurveTo(fl[0] - 6, fl[1] - 6, bl[0] - 9, bl[1] + 4, bl[0], bl[1]);
  rim.closePath();
  // The top is the stone's brightest face (the moon is high).
  g.fillStyle = fadeV(g, bl[1], fl[1], '#5c6270', '#848a96');
  g.fill(rim);
  g.save();
  g.clip(rim);
  // One big plane tipped away from the moon (right half, darker), its edge a soft curve, not a ruled line.
  g.fillStyle = 'rgba(18,22,34,.26)';
  g.beginPath();
  g.moveTo(...eP(x + w * 0.52, y, DZ + 2));
  g.quadraticCurveTo(...eP(x + w * 0.62, y, 0), ...eP(x + w * 0.74, y, -DZ - 2));
  g.lineTo(...eP(x + w + 12, y, -DZ - 2));
  g.lineTo(...eP(x + w + 12, y, DZ + 2));
  g.closePath();
  g.fill();
  // Crooked cracks, three joints each.
  g.strokeStyle = 'rgba(14,16,24,.5)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (let k = 0; k < 2; k++) {
    let cx = x + 14 + rr() * (w - 28);
    let cz = DZ * (0.3 + rr() * 0.5);
    g.moveTo(...eP(cx, y, cz));
    for (let j = 0; j < 2; j++) {
      cx += (rr() - 0.5) * 9;
      cz -= 3 + rr() * 5;
      g.lineTo(...eP(cx, y, cz));
    }
  }
  g.stroke();
  // A moss mat in the low left hollow, swelling, not dots.
  g.fillStyle = 'rgba(66,104,74,.45)';
  g.beginPath();
  g.moveTo(...eP(x + 2, y, 8));
  g.quadraticCurveTo(...eP(x + 16, y, 14), ...eP(x + 26, y, 4));
  g.quadraticCurveTo(...eP(x + 18, y, -6), ...eP(x + 4, y, -2));
  g.closePath();
  g.fill();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.stroke(rim);
  // The crest follows the front rim, brightest on the moon's (left) side, fading out before the right end.
  g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    g.strokeStyle = `rgba(255,240,203,${(0.9 - (k / n) * 0.7).toFixed(2)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(front[k][0], front[k][1] - 0.6);
    g.lineTo(front[k + 1][0], front[k + 1][1] - 0.6);
    g.stroke();
  }
  g.lineCap = 'butt';
}

// A bright star's crossed glint.
function eavesGlint(g, x, y, len, a) {
  g.strokeStyle = `rgba(255,246,222,${(a * 0.6).toFixed(2)})`;
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(x - len, y);
  g.lineTo(x + len, y);
  g.moveTo(x, y - len);
  g.lineTo(x, y + len);
  g.stroke();
  g.fillStyle = `rgba(255,250,236,${a.toFixed(2)})`;
  g.fillRect(x - 1, y - 1, 2, 2);
}

function eavesSky(g, r, left, top, wide, tall) {
  const sky = g.createLinearGradient(0, top, 0, LAVA_Y);
  sky.addColorStop(0, '#02040b');
  sky.addColorStop(0.4, '#07102a');
  sky.addColorStop(0.78, '#0f1d42');
  sky.addColorStop(1, '#192c55');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);
  // The river of stars, slanting up from the left: a soft glow with no edges, and a dust of points thickest along its middle.
  g.save();
  g.translate(360, 250);
  g.rotate(-0.42);
  for (const [squash, a] of [[0.075, 0.07], [0.03, 0.08]]) {
    g.save();
    g.scale(1, squash);
    const band = g.createRadialGradient(0, 0, 0, 0, 0, 900);
    band.addColorStop(0, `rgba(226,214,180,${a})`);
    band.addColorStop(0.55, `rgba(226,214,180,${a * 0.45})`);
    band.addColorStop(1, 'rgba(226,214,180,0)');
    g.fillStyle = band;
    g.beginPath();
    g.arc(0, 0, 900, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  for (let i = 0; i < 520; i++) {
    const u = (r() * 2 - 1) * 900;
    const v = (r() + r() + r() - 1.5) * 52;
    g.fillStyle = `rgba(240,232,206,${(0.08 + r() * 0.3).toFixed(2)})`;
    g.fillRect(u, v, 1.1, 1.1);
  }
  g.restore();
  // Stars everywhere, more of them higher up: mostly white, some gold, a few cold blue.
  const n = Math.round(wide * 0.32);
  for (let i = 0; i < n; i++) {
    const x = left + r() * wide;
    const y = top + r() ** 1.5 * (420 - top);
    const s = 0.7 + r() * 1.1;
    const c = r();
    const a = (0.3 + r() * 0.6).toFixed(2);
    g.fillStyle = c < 0.6 ? `rgba(255,248,230,${a})` : c < 0.86 ? `rgba(255,226,166,${a})` : `rgba(214,226,255,${a})`;
    g.fillRect(x, y, s, s);
  }
  for (let i = 0; i < 16; i++) eavesGlint(g, left + r() * wide, top + 10 + r() * 230, 4 + r() * 4, 0.5 + r() * 0.4);
  // The moon, big and low behind the pagoda's spire, with its seas and a thin bar of cloud.
  const { x: mx, y: my, r: mr } = EAVES_MOON;
  const halo = g.createRadialGradient(mx, my, mr, mx, my, mr * 4);
  halo.addColorStop(0, 'rgba(255,238,196,.2)');
  halo.addColorStop(1, 'rgba(255,238,196,0)');
  g.fillStyle = halo;
  g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
  const disc = g.createRadialGradient(mx - 14, my - 16, 6, mx, my, mr);
  disc.addColorStop(0, '#fffaea');
  disc.addColorStop(0.7, '#f6e6bc');
  disc.addColorStop(1, '#e3c98c');
  g.fillStyle = disc;
  g.beginPath();
  g.arc(mx, my, mr, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(176,150,100,.28)';
  for (const [dx, dy, s] of [[-16, -10, 13], [12, 4, 16], [-6, 20, 9], [20, -20, 7], [-24, 10, 6]]) {
    g.beginPath();
    g.ellipse(mx + dx, my + dy, s, s * 0.8, 0.3, 0, Math.PI * 2);
    g.fill();
  }
  // Night clouds, moonlit along their tops, brighter near the moon. One thin wisp crosses the moon's lower edge.
  nightCloud(g, r, mx - 90, my + 34, 200, 16, true);
  for (let x = left - 120; x < left + wide + 120; x += 230 + r() * 170) {
    const w = 170 + r() * 170;
    const y = 50 + r() * 160;
    if (Math.abs(x + w / 2 - mx) < w / 2 + mr + 20 && Math.abs(y - my) < mr + 40) continue;
    nightCloud(g, r, x, y, w, 20 + r() * 20, Math.hypot(x + w / 2 - mx, y - my) < 260);
  }
}

// A soft night cloud sitting on a flat base at y: heaps of puffs, a moonlit rim along the top.
function nightCloud(g, r, x, y, w, h, nearMoon) {
  const puffs = [];
  for (let k = 0, n = Math.max(4, Math.round(w / 22)); k < n; k++) {
    const u = (k + 0.5) / n;
    const s = h * (0.45 + Math.sin(u * Math.PI) * 0.75) * (0.8 + r() * 0.4);
    puffs.push([x + u * w, y - s * 0.35, s]);
  }
  g.save();
  g.beginPath();
  g.rect(x - h * 2, y - h * 4, w + h * 4, h * 4 + 3);
  g.clip();
  g.fillStyle = nearMoon ? '#4c5676' : '#2b3657';
  for (const [px, py, s] of puffs) {
    g.beginPath();
    g.arc(px, py - 1.5, s, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = nearMoon ? '#1d2747' : '#121b36';
  for (const [px, py, s] of puffs) {
    g.beginPath();
    g.arc(px - s * 0.12, py + s * 0.14, s * 0.97, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// A mountain range: sharp peaks and soft, curving slopes (two ridgelines of pointed waves and a ripple), lit along the crest, hazy at the foot.
function eavesRange(g, r, left, wide, base, peak, top, foot, rim) {
  const ph = [r() * 6, r() * 6, r() * 6];
  const l1 = 120 + r() * 70;
  const l2 = 48 + r() * 22;
  const crest = (x) => base - peak * (0.62 * (1 - Math.abs(Math.sin(x / l1 + ph[0]))) ** 1.6 + 0.26 * (1 - Math.abs(Math.sin(x / l2 + ph[1]))) + 0.12 * (0.5 + 0.5 * Math.sin(x / 19 + ph[2])));
  const x0 = left - 40;
  const x1 = left + wide + 40;
  const ridge = () => {
    g.moveTo(x0, crest(x0));
    for (let x = x0 + 4; x <= x1; x += 4) g.lineTo(x, crest(x));
  };
  g.fillStyle = fadeV(g, base - peak, base, top, foot);
  g.beginPath();
  ridge();
  g.lineTo(x1, LAVA_Y);
  g.lineTo(x0, LAVA_Y);
  g.closePath();
  g.fill();
  if (rim) {
    g.strokeStyle = `${MOONLIT}${rim})`;
    g.lineWidth = 1.2;
    g.beginPath();
    ridge();
    g.stroke();
  }
  // Haze lying in the valley at its foot.
  g.fillStyle = fadeV(g, base - 50, base + 6, 'rgba(120,140,190,0)', 'rgba(120,140,190,.16)');
  g.fillRect(x0, base - 50, x1 - x0, 56);
}

// The Hidden Valley: three ranges, the far one pale and tall, cloud lying between the ranges; lights of the town you came through; the pond's far bank.
function eavesFar(g, r, left, wide) {
  eavesRange(g, r, left, wide, 405, 240, '#1c2b54', '#121d3c', 0.16);
  for (let x = left - 60; x < left + wide + 60; x += 120 + r() * 120) nightCloud(g, r, x, 392 + r() * 14, 110 + r() * 120, 12 + r() * 10, false);
  eavesRange(g, r, left, wide, 434, 160, '#111c3a', '#0b1428', 0.12);
  eavesRange(g, r, left, wide, 452, 84, '#0a1129', '#060b1c', 0.06);
  for (let i = 0; i < 16; i++) {
    const x = left + 30 + r() * Math.max(60, 400 - left);
    const y = 418 + r() * 22;
    g.fillStyle = `rgba(255,206,120,${(0.4 + r() * 0.5).toFixed(2)})`;
    g.fillRect(x, y, 1.6, 1.6);
  }
  // The water between the bank and the near shore, still and dark, with two koi under it, side by side.
  g.fillStyle = fadeV(g, 446, LAVA_Y + 10, '#0b1426', '#050a16');
  g.fillRect(left, 446, wide, LAVA_Y + 10 - 446);
  g.fillStyle = '#060a14';
  g.beginPath();
  g.moveTo(left, 453);
  for (let x = left; x <= left + wide + 30; x += 30) g.lineTo(x, 447 - r() * 6);
  g.lineTo(left + wide + 30, 453);
  g.closePath();
  g.fill();
  g.strokeStyle = '#08101c';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let x = left + r() * 40; x < left + wide; x += 50 + r() * 90) {
    for (let k = 0; k < 5; k++) {
      const bx = x + k * 3 + r() * 2;
      g.moveTo(bx, 449);
      g.quadraticCurveTo(bx + 2, 438, bx + (r() - 0.3) * 6, 426 + r() * 10);
    }
  }
  g.stroke();
  g.fillStyle = `${MOONLIT}.1)`;
  for (let i = 0; i < 40; i++) g.fillRect(left + r() * wide, 458 + r() * 30, 6 + r() * 16, 1);
  for (const [kx, ky, c, rot] of [[205, 483, 'rgba(232,160,72,.42)', 0.12], [227, 478, 'rgba(240,232,210,.36)', 0.3]]) {
    g.save();
    g.translate(kx, ky);
    g.rotate(rot);
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
    g.moveTo(-8, 0);
    g.lineTo(-14, -3.5);
    g.lineTo(-13, 3.5);
    g.closePath();
    g.fill();
    g.restore();
  }
}

// A round clump of leaves: a heap of balls with a dark edge, shaded, the moon (up and to the right) along the top right of each.
function leafClump(g, r, x, y, s, back) {
  const balls = [[0, 0, 1], [-0.62, 0.22, 0.72], [0.62, 0.2, 0.74], [-0.3, -0.42, 0.66], [0.32, -0.38, 0.64], [0, 0.42, 0.7]].map(([dx, dy, k]) => [x + dx * s, y + dy * s, k * s * (0.9 + r() * 0.2)]);
  const fill = (c, grow, ox = 0, oy = 0, scale = 1) => {
    g.fillStyle = c;
    g.beginPath();
    for (const [bx, by, br] of balls) {
      g.moveTo(bx + ox * br + br * scale + grow, by + oy * br);
      g.arc(bx + ox * br, by + oy * br, br * scale + grow, 0, Math.PI * 2);
    }
    g.fill();
  };
  fill(INK, 2);
  fill(back ? '#0b1a13' : '#0f2419', 0);
  fill(back ? '#10241a' : '#173523', 0, 0.16, -0.18, 0.72);
  fill(back ? '#142c20' : '#1f442d', 0, 0.3, -0.34, 0.42);
  g.strokeStyle = `${MOONLIT}${back ? 0.1 : 0.2})`;
  g.lineWidth = 1.4;
  g.beginPath();
  for (const [bx, by, br] of balls) {
    if (by > y + s * 0.1) continue;
    g.moveTo(bx + Math.cos(-1.9) * (br - 1), by + Math.sin(-1.9) * (br - 1));
    g.arc(bx, by, br - 1, -1.9, -0.5);
  }
  g.stroke();
}

// The old tree on the near bank, leaning out over the bridge's foot, its crown a heap of round clumps. Scenery: nobody stands in it.
function eavesTree(g, r) {
  outlined(g, fadeV(g, 424, LAVA_Y + 20, '#2a2a2e', '#0b0c10'), () => {
    g.moveTo(-320, 432);
    // Nov 28: a wandering rim, not a ruled one.
    for (let bx = -300; bx < 46; bx += 18) g.lineTo(bx, 430 + Math.sin(bx * 0.037) * 1.8 + Math.sin(bx * 0.11) * 0.9);
    g.lineTo(46, 428);
    g.lineTo(64, 452);
    g.lineTo(56, 480);
    g.lineTo(70, LAVA_Y + 20);
    g.lineTo(-320, LAVA_Y + 20);
    g.closePath();
  }, 2);
  g.fillStyle = 'rgba(70,96,60,.5)';
  for (let x = -300; x < 50; x += 14 + r() * 20) g.fillRect(x, 427 + r() * 4, 6 + r() * 8, 2);
  for (const [x, y, s] of [[-140, 430, 22], [-60, 432, 16], [10, 432, 12]]) outlined(g, '#2c2e33', () => g.ellipse(x, y, s, s * 0.45, 0, Math.PI, 0), 1.6);
  outlined(g, '#1b130d', () => {
    g.moveTo(-8, 432);
    g.bezierCurveTo(8, 380, -16, 330, 16, 292);
    g.bezierCurveTo(38, 260, 20, 220, 40, 150);
    g.lineTo(54, 152);
    g.bezierCurveTo(38, 222, 56, 262, 34, 298);
    g.bezierCurveTo(8, 338, 30, 384, 22, 432);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(244,226,176,.18)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(20, 428);
  g.bezierCurveTo(28, 384, 6, 338, 32, 298);
  g.stroke();
  // Boughs out to the clumps.
  g.lineCap = 'round';
  for (const [c, lw] of [[INK, 9], ['#1b130d', 6]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(26, 320);
    g.quadraticCurveTo(70, 296, 104, 252);
    g.moveTo(20, 340);
    g.quadraticCurveTo(-40, 320, -112, 286);
    g.moveTo(30, 250);
    g.quadraticCurveTo(-10, 220, -66, 186);
    g.stroke();
  }
  g.lineCap = 'butt';
  // The crown, back clumps first, then the near ones.
  for (const [x, y, s] of [[-130, 236, 40], [-40, 128, 44], [80, 150, 40], [128, 222, 32]]) leafClump(g, r, x, y, s, true);
  for (const [x, y, s] of [[-150, 290, 30], [-86, 196, 42], [14, 196, 50], [92, 246, 34], [-28, 270, 36], [-6, 104, 34]]) leafClump(g, r, x, y, s, false);
}

// The great hall behind the pagoda (Adrian, Nov 8: the building "really big"): a stone terrace on the far bank, a long lower storey under a
// sweeping roof, an upper storey, and the main roof with a gold ridge and curled ends, high over everything. Darker and cooler than the
// pagoda, so it sits back. Mine, unconfirmed: every shape and size.
function eavesHall(g, r) {
  const x0 = 660;
  const x1 = 1420;
  // Nov 8: pushed back so it never reads as a floor. No terrace, night blue instead of lacquer, no gold, windows only glowing faintly.
  // A storey: dark boards, posts, and a row of paper windows, a few of them lit low.
  const storey = (a, b, y0, y1, win) => {
    outlined(g, fadeV(g, y0, y1, '#141b2e', '#0a0f1c'), () => g.rect(a, y0, b - a, y1 - y0), 1.6);
    for (let px = a + 32; px < b - 20; px += 64) {
      if (r() < 0.45) continue;
      g.globalAlpha = 0.3;
      shoji(g, px, win[0], 34, win[1] - win[0], true);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#1a2236';
    for (let px = a; px <= b; px += 64) g.fillRect(px - 3, y0, 6, y1 - y0);
  };
  storey(x0 + 30, x1 - 30, 240, 452, [290, 340]);
  // A curved roof seen from the front: a ridge line, hips falling away concave to eaves that turn up at the tips.
  const sweep = (ra, rb, y, ea, eb, ey, under) => {
    outlined(g, fadeV(g, y, under, '#1a2238', '#0b101c'), () => {
      g.moveTo(ra, y);
      g.lineTo(rb, y);
      g.quadraticCurveTo(rb + (eb - rb) * 0.35, ey - 4, eb, ey);
      g.quadraticCurveTo(eb + 14, ey - 2, eb + 20, ey - 16);
      g.quadraticCurveTo(eb + 18, under, eb - 6, under);
      g.lineTo(ea + 6, under);
      g.quadraticCurveTo(ea - 18, under, ea - 20, ey - 16);
      g.quadraticCurveTo(ea - 14, ey - 2, ea, ey);
      g.quadraticCurveTo(ra - (ra - ea) * 0.35, ey - 4, ra, y);
      g.closePath();
    }, 2.4);
    // Rows of tiles running down the face.
    g.strokeStyle = 'rgba(0,0,0,.3)';
    g.lineWidth = 1;
    g.beginPath();
    for (let px = ea + 10; px < eb - 4; px += 8) {
      const u = (px - ea) / (eb - ea);
      const topX = ra + (rb - ra) * u;
      g.moveTo(topX, y + 3);
      g.lineTo(px, ey + 2);
    }
    g.stroke();
    // Only a faint moon on the near (left) hip.
    g.strokeStyle = `${MOONLIT}.1)`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(ra, y + 1);
    g.quadraticCurveTo(ra - (ra - ea) * 0.35, ey - 3, ea, ey + 1);
    g.stroke();
  };
  sweep(x0 + 110, x1 - 110, 214, x0 - 20, x1 + 20, 244, 256);
  storey(x0 + 110, x1 - 110, 128, 214, [150, 196]);
  sweep(x0 + 230, x1 - 230, 72, x0 + 40, x1 - 40, 130, 142);
  // The ridge: a heavy beam with a gold line, a gold disc at its middle, and a tall curl at each end.
  const ra = x0 + 222;
  const rb = x1 - 222;
  outlined(g, fadeV(g, 60, 74, '#1e273d', '#0a0d16'), () => g.rect(ra, 60, rb - ra, 14), 2);
  g.fillStyle = `${MOONLIT}.12)`;
  g.fillRect(ra + 2, 60.6, rb - ra - 4, 1.2);
  for (const [ex, f] of [[ra, -1], [rb, 1]]) {
    outlined(g, '#141b2c', () => {
      g.moveTo(ex - f * 10, 74);
      g.quadraticCurveTo(ex + f * 4, 60, ex - f * 2, 40);
      g.quadraticCurveTo(ex + f * 14, 32, ex + f * 18, 44);
      g.quadraticCurveTo(ex + f * 10, 42, ex + f * 10, 52);
      g.quadraticCurveTo(ex + f * 12, 64, ex + f * 6, 74);
      g.closePath();
    }, 2);
  }
  // Mist off the pond over its foot.
  g.fillStyle = fadeV(g, 360, 452, 'rgba(120,140,190,0)', 'rgba(120,140,190,.2)');
  g.fillRect(x0 - 60, 380, x1 - x0 + 120, 72);
}

// A gold onion cap on a rail post.
function giboshi(g, x, y) {
  outlined(g, BRASS[1], () => {
    g.moveTo(x - 4, y);
    g.quadraticCurveTo(x - 6.5, y - 6, x, y - 11);
    g.quadraticCurveTo(x + 6.5, y - 6, x + 4, y);
    g.closePath();
  }, 1.2);
}

// Black lacquered boards with a gold nosing: the bridge deck and the veranda.
function lacquerDeck(g, r, { x, y, w }) {
  outlined(g, fadeV(g, y, y + 12, LACQUER[0], LACQUER[2]), () => g.roundRect(x - 4, y, w + 8, 12, 2), 2.2);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (let bx = x + 14 + r() * 10; bx < x + w - 6; bx += 22 + r() * 10) {
    g.moveTo(bx, y + 2);
    g.lineTo(bx, y + 8);
  }
  g.stroke();
  g.fillStyle = `${MOONLIT}.42)`;
  g.fillRect(x - 2, y + 1, w + 4, 1.4);
  g.fillStyle = BRASS[1];
  g.fillRect(x - 4, y + 9, w + 8, 1.6);
  g.fillStyle = BRASS[0];
  for (let sx = x + 10; sx < x + w; sx += 40) g.fillRect(sx - 1, y + 4.5, 2, 2);
}

// Kalpe's bridge: a lacquered arch on two stone piers, a rail with gold caps, and a gate standing in the middle with her mark on it.
function eavesBridge(g, r, deck, gate) {
  const { x, y, w } = deck;
  const x0 = x + 30;
  const x1 = x + w - 30;
  const y0 = 478;
  const cy = 392;
  const archY = (px) => {
    const u = (px - x0) / (x1 - x0);
    return y0 - 2 * u * (1 - u) * (y0 - cy);
  };
  // 2.5D (Nov 28): the piers are stone blocks (the end facing the middle shows, coursed, the waterline dark), the arch a lacquered rib with
  // its top seen between its back and front faces, the hangers on both faces, the rail at the deck's back edge.
  eavesVX = EAVES_VX;
  for (const px of [x0, x1]) {
    const pts = [[px - 12, 430], [px + 12, 430], [px + 12, 520], [px - 12, 520]];
    for (const f of sides(EAVES_VX, pts)) if (Math.abs(f.n[0]) > 0.5) poly(g, f.q, '#2c2f35', 1.6);
    poly(g, [eP(px - 12, 430, DZ), eP(px + 12, 430, DZ), eP(px + 12, 430, -DZ), eP(px - 12, 430, -DZ)], '#6a6c70', 1.6);
    onPlane(g, EAVES_VX, -DZ, () => {
      outlined(g, fadeV(g, 430, 520, '#4a4c50', '#14161a'), () => g.rect(px - 12, 430, 24, 90), 2);
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 1;
      g.beginPath();
      for (let cy2 = 446; cy2 < 500; cy2 += 16) {
        g.moveTo(px - 11, cy2);
        g.lineTo(px + 11, cy2);
        const jx = px + ((cy2 / 16) % 2 ? -3 : 4);
        g.moveTo(jx, cy2);
        g.lineTo(jx, cy2 + 16);
      }
      g.stroke();
      g.fillStyle = `${MOONLIT}.3)`;
      g.fillRect(px - 11, 430.8, 22, 1.2);
    });
  }
  // The rib's top: from its back face to its front, lit by the moon.
  const rib = [];
  for (let k = 0; k <= 24; k++) {
    const px = mix(x0, x1, k / 24);
    rib.push(eP(px, archY(px) - 5, DZ - 4));
  }
  for (let k = 24; k >= 0; k--) {
    const px = mix(x0, x1, k / 24);
    rib.push(eP(px, archY(px) - 5, -DZ + 4));
  }
  poly(g, rib, '#4a3a2a', 1.6);
  const arch = (lift) => {
    g.beginPath();
    g.moveTo(x0, y0 - lift);
    g.quadraticCurveTo((x0 + x1) / 2, cy - lift, x1, y0 - lift);
  };
  const hangers = (c) => {
    for (let px = x0 + 40; px < x1 - 20; px += 46) outlined(g, c, () => g.rect(px - 3, y + 10, 6, archY(px) - y - 10), 1.4);
  };
  onPlane(g, EAVES_VX, DZ - 4, () => hangers(LACQUER[2]));
  onPlane(g, EAVES_VX, -DZ + 4, () => {
    arch(0);
    g.strokeStyle = INK;
    g.lineWidth = 11;
    g.stroke();
    g.strokeStyle = LACQUER[1];
    g.lineWidth = 7;
    g.stroke();
    arch(3);
    g.strokeStyle = BRASS[1];
    g.lineWidth = 1.4;
    g.stroke();
    hangers(LACQUER[1]);
  });
  // The rail stands behind you, at the deck's back edge.
  g.save();
  const sR = sOf(DZ - 2);
  g.translate(EAVES_VX * (1 - sR), -300 * (1 - sR));
  g.scale(sR, sR);
  for (let px = x + 8; px <= x + w - 8; px += 48) outlined(g, LACQUER[1], () => g.rect(px - 3, y - 22, 6, 22), 1.4);
  outlined(g, fadeV(g, y - 24, y - 19, LACQUER[0], LACQUER[2]), () => g.rect(x + 2, y - 24, w - 4, 5), 1.6);
  outlined(g, LACQUER[1], () => g.rect(x + 2, y - 12, w - 4, 3), 1.2);
  for (const px of [x + 8, x + w - 8]) giboshi(g, px, y - 24);
  // Two names cut into the top rail, too small to read.
  g.strokeStyle = 'rgba(255,226,160,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const bx of [x + w - 92, x + w - 74]) {
    g.moveTo(bx, y - 21);
    for (let k = 1; k <= 6; k++) g.lineTo(bx + k * 2, y - 21 + (k % 2 ? 2 : 0) - (k === 3 ? 1 : 0));
  }
  g.moveTo(x + w - 79, y - 22);
  g.lineTo(x + w - 77, y - 19);
  g.stroke();
  g.restore();
  // Drawn for the randoms only (its boards are under the 2.5D deck, eavesFloor), so everything after keeps the same picture.
  lacquerDeck(g, r, deck);
}

function eavesGate(g, { x, y, w }, floor) {
  const cx = x + w / 2;
  for (const px of [x + 12, x + w - 12]) {
    outlined(g, fadeV(g, y, floor, LACQUER[0], LACQUER[2]), () => g.rect(px - 5, y + 6, 10, floor - y - 6), 2);
    outlined(g, BRASS[2], () => g.rect(px - 7, floor - 6, 14, 6), 1.4);
  }
  // Nov 28: the crossbar and plaque 12 lower, clear of the beam's 2.5D front.
  outlined(g, LACQUER[1], () => g.rect(x - 8, y + 34, w + 16, 6), 1.8);
  g.fillStyle = BRASS[2];
  g.fillRect(x - 8, y + 34, w + 16, 1);
  // Their crest on the plaque (Adrian, Nov 13), where her mark was.
  outlined(g, LACQUER[2], () => g.rect(cx - 11, y + 17, 22, 20), 1.6);
  g.strokeStyle = BRASS[1];
  g.lineWidth = 1;
  g.strokeRect(cx - 9, y + 19, 18, 16);
  clanCrest(g, cx, y + 27, 6.2, BRASS[0], LACQUER[2]);
  // The beam you stand on, its ends turned up.
  outlined(g, fadeV(g, y - 2, y + 9, LACQUER[0], LACQUER[2]), () => {
    g.moveTo(x, y);
    g.lineTo(x + w, y);
    g.quadraticCurveTo(x + w + 12, y, x + w + 18, y - 7);
    g.lineTo(x + w + 16, y + 3);
    g.quadraticCurveTo(x + w + 8, y + 9, x + w - 4, y + 9);
    g.lineTo(x + 4, y + 9);
    g.quadraticCurveTo(x - 8, y + 9, x - 16, y + 3);
    g.lineTo(x - 18, y - 7);
    g.quadraticCurveTo(x - 12, y, x, y);
    g.closePath();
  }, 2);
  g.fillStyle = `${MOONLIT}.45)`;
  g.fillRect(x, y + 0.6, w, 1.4);
  g.fillStyle = BRASS[1];
  g.fillRect(x - 6, y + 6, w + 12, 1.4);
  g.fillStyle = BRASS[0];
  for (const ex of [x - 18, x + w + 18]) {
    g.beginPath();
    g.arc(ex, y - 7, 1.8, 0, Math.PI * 2);
    g.fill();
  }
}

// A stepping stone, wet at the waterline, moss on its shoulder.
function eavesStone(g, r, pl) {
  // 2.5D (Nov 28): a block of stone. The side facing the middle first (darker, banded where the water wets it), then its face at the front.
  // The face itself carried round: the same stone on the back plane, darker (away from the moon), so the side is its material, not a fill.
  const { x, y, w } = pl;
  const box = [x - 40, y - 40, x + w + 40, LAVA_Y + 40];
  dimmedPlane(g, DZ, (lg) => eavesStoneFace(lg, seeded(7717), pl), 'rgba(10,14,30,.5)', box);
  onPlane(g, EAVES_VX, -DZ, () => eavesStoneFace(g, r, pl));
}
function eavesStoneFace(g, r, { x, y, w }) {
  // A boulder (Nov 28, rated): shoulders rounded off the top, flanks bulging out at mid-height and tucking under into the water, never
  // straight; one lit plane on the moon's side, the lower right in its own shade, wet and dark where the pond laps it.
  const foot = LAVA_Y + 14;
  const body = new Path2D();
  body.moveTo(x + 8, y);
  body.lineTo(x + w - 8, y);
  body.quadraticCurveTo(x + w + 1, y, x + w + 4, y + 8);
  body.bezierCurveTo(x + w + 16, y + 26, x + w + 18, y + 54, x + w + 9, foot - 14);
  body.quadraticCurveTo(x + w + 4, foot - 4, x + w + 2, foot);
  body.lineTo(x - 6, foot);
  body.quadraticCurveTo(x - 10, foot - 6, x - 15, foot - 18);
  body.bezierCurveTo(x - 20, y + 50, x - 12, y + 22, x - 4, y + 8);
  body.quadraticCurveTo(x - 1, y, x + 8, y);
  body.closePath();
  g.fillStyle = fadeV(g, y, foot, '#626772', '#1a1d23');
  g.fill(body);
  g.save();
  g.clip(body);
  // The lit plane: up and left, a soft-edged facet whose border curves.
  g.fillStyle = 'rgba(200,210,236,.16)';
  g.beginPath();
  g.moveTo(x - 20, y + 4);
  g.lineTo(x + w * 0.55, y + 4);
  g.quadraticCurveTo(x + w * 0.34, y + 30, x + w * 0.12, y + 58);
  g.quadraticCurveTo(x - 4, y + 66, x - 20, y + 70);
  g.closePath();
  g.fill();
  // The shade plane: lower right.
  g.fillStyle = 'rgba(8,10,20,.3)';
  g.beginPath();
  g.moveTo(x + w + 24, y + 14);
  g.quadraticCurveTo(x + w * 0.62, y + 34, x + w * 0.5, foot + 4);
  g.lineTo(x + w + 24, foot + 4);
  g.closePath();
  g.fill();
  // Wet where the pond laps it: a band whose top wanders, darkest at the water.
  g.fillStyle = fadeV(g, LAVA_Y - 26, LAVA_Y + 6, 'rgba(6,8,16,0)', 'rgba(6,8,16,.55)');
  g.beginPath();
  g.moveTo(x - 30, LAVA_Y - 14);
  for (let bx = x - 30; bx <= x + w + 30; bx += 8) g.lineTo(bx, LAVA_Y - 16 + Math.sin(bx * 0.21) * 3);
  g.lineTo(x + w + 30, foot + 4);
  g.lineTo(x - 30, foot + 4);
  g.closePath();
  g.fill();
  // One crack, curved, forking once.
  g.strokeStyle = 'rgba(0,0,0,.38)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + w * 0.36, y + 6);
  g.quadraticCurveTo(x + w * 0.46, y + 24, x + w * 0.38, y + 40);
  g.quadraticCurveTo(x + w * 0.3, y + 50, x + w * 0.34, y + 60);
  g.moveTo(x + w * 0.42, y + 30);
  g.quadraticCurveTo(x + w * 0.56, y + 36, x + w * 0.6, y + 46);
  g.stroke();
  g.restore();
  // Moss along the shoulder (the same randoms as before, so the rest of the picture keeps its own).
  g.fillStyle = 'rgba(70,96,60,.42)';
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.ellipse(x + 4 + r() * (w * 0.5), y + 3 + r() * 3, 4 + r() * 5, 1.6, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.stroke(body);
}

// A paper panel, lit from inside or dark.
function shoji(g, x, y, w, h, lit) {
  g.fillStyle = lit ? fadeV(g, y, y + h, '#f2c46c', '#b8782e') : '#16120e';
  g.fillRect(x, y, w, h);
  g.strokeStyle = lit ? '#3a2412' : 'rgba(120,96,60,.35)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i <= 4; i++) {
    g.moveTo(x + (w * i) / 4, y);
    g.lineTo(x + (w * i) / 4, y + h);
  }
  for (let i = 0; i <= 3; i++) {
    g.moveTo(x, y + (h * i) / 3);
    g.lineTo(x + w, y + (h * i) / 3);
  }
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.8;
  g.strokeRect(x, y, w, h);
}

// ---------- The crane (Adrian, Nov 8: the pagoda became a crane facing left, its arm holding a platform over the bridge) ----------
// Plain warm timber, rope and a little BOLT, so it stands apart from the night-blue hall behind. Mine, unconfirmed: every shape and size.
const TIMBER = ['#7a5636', '#4a321c', '#24170c'];
const BOLT = '#2c2e33';
const HEMP = '#c9b390';
// Where the tower's legs meet at the top, and the arm's pivot.
const MAST = { top: 96, head: 58 };

// One squared timber from a to b, outlined.
function beam(g, ax, ay, bx, by, w, fill = TIMBER[1]) {
  g.lineCap = 'butt';
  g.strokeStyle = INK;
  g.lineWidth = w + 3;
  g.beginPath();
  g.moveTo(ax, ay);
  g.lineTo(bx, by);
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w;
  g.stroke();
}

function ropeLine(g, ax, ay, bx, by) {
  for (const [c, w] of [[INK, 3], [HEMP, 1.4]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
}

// The joist under a deck: a dark timber with BOLT bolts at its ends.
function joist(g, { x, y, w }) {
  outlined(g, fadeV(g, y + 5, y + 15, TIMBER[1], TIMBER[2]), () => g.rect(x + 2, y + 5, w - 4, 10), 1.8);
  g.fillStyle = BOLT;
  for (const bx of [x + 8, x + w - 10]) g.fillRect(bx, y + 8, 3, 3);
}

// The tower: two legs leaning in from the water to the mast top, braced across between each deck, a deck's joist on every level. Then the
// arm out to the left over the bridge, its counterweight on the right, stays from the king post, and the hoist down to the hanging platform.
function eavesCrane(g, r, decks, hang) {
  // 2.5D (Nov 28): the tower's back pair of legs (dimmed, further from the moon) and its front pair, the decks spanning between them.
  dimmedPlane(g, 11, (lg) => craneTower(lg, decks), 'rgba(8,12,28,.45)', towerBox(decks));
  onPlane(g, EAVES_VX, -11, () => craneTower(g, decks));
  craneArm(g, decks, hang);
}

function craneTower(g, decks) {
  const top = decks[decks.length - 1];
  const cx = top.x + top.w / 2;
  const foot = LAVA_Y + 22;
  const legL = (y) => mix(decks[0].x + 16, cx - 12, (foot - y) / (foot - MAST.top));
  const legR = (y) => mix(decks[0].x + decks[0].w - 16, cx + 12, (foot - y) / (foot - MAST.top));
  // Braces first, behind the legs: an X in every band between two levels.
  const levels = [foot, ...decks.map((d) => d.y + 15), MAST.top + 6];
  for (let i = 0; i < levels.length - 1; i++) {
    const [a, b] = [levels[i], levels[i + 1]];
    beam(g, legL(a), a, legR(b), b, 4, TIMBER[2]);
    beam(g, legR(a), a, legL(b), b, 4, TIMBER[2]);
  }
  beam(g, legL(foot), foot, legL(MAST.top), MAST.top, 9);
  beam(g, legR(foot), foot, legR(MAST.top), MAST.top, 9);
  g.fillStyle = 'rgba(244,226,176,.16)';
  g.beginPath();
  g.moveTo(legL(foot) - 3, foot);
  g.lineTo(legL(MAST.top) - 3, MAST.top);
  g.lineTo(legL(MAST.top) - 1.5, MAST.top);
  g.lineTo(legL(foot) - 1.5, foot);
  g.fill();
  for (const d of decks) joist(g, d);
  // The hoist's drum on the tower, and its rope up to the mast.
  ropeLine(g, cx - 6, MAST.top + 8, cx - 18, top.y - 18);
  outlined(g, BOLT, () => g.arc(cx - 18, top.y - 18, 7, 0, Math.PI * 2), 1.6);
  g.fillStyle = TIMBER[0];
  g.fillRect(cx - 19, top.y - 25, 2, 14);
}

// hoist: the fall rope, hook block, slings and hanging platform too (the escape drops those on their own).
function craneArm(g, decks, hang, hoist = true) {
  const top = decks[decks.length - 1];
  const cx = top.x + top.w / 2;
  // The king post over the mast, and the arm: two chords from the pivot out to the tip over the gate, laced, with a short tail behind.
  const tip = { x: hang.x + hang.w / 2, y: 84 };
  const pivot = { x: cx, y: MAST.top - 4 };
  const tail = { x: cx + 96, y: MAST.top - 2 };
  beam(g, cx, MAST.top + 4, cx, MAST.head, 7);
  const chord = (dy) => (u) => ({ x: mix(tail.x, tip.x, u), y: mix(tail.y + dy, tip.y + dy * 0.4, u) });
  const upper = chord(-8);
  const lower = chord(8);
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.beginPath();
  for (let k = 0; k < 18; k++) {
    const a = (k % 2 ? upper : lower)(k / 18);
    const b = (k % 2 ? lower : upper)((k + 1) / 18);
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
  }
  g.stroke();
  g.strokeStyle = TIMBER[2];
  g.lineWidth = 1.6;
  g.stroke();
  for (const c of [upper, lower]) beam(g, c(0).x, c(0).y, c(1).x, c(1).y, 5, TIMBER[0]);
  g.fillStyle = 'rgba(244,226,176,.3)';
  g.beginPath();
  g.moveTo(upper(0).x, upper(0).y - 2);
  g.lineTo(upper(1).x, upper(1).y - 2);
  g.lineTo(upper(1).x, upper(1).y - 1);
  g.lineTo(upper(0).x, upper(0).y - 1);
  g.fill();
  // Stays from the king post's head to the tip and the tail.
  ropeLine(g, cx, MAST.head, tip.x + 6, tip.y - 6);
  ropeLine(g, cx, MAST.head, tail.x, tail.y - 6);
  outlined(g, BOLT, () => g.arc(pivot.x, pivot.y, 5, 0, Math.PI * 2), 1.6);
  outlined(g, BOLT, () => g.arc(cx, MAST.head, 3.4, 0, Math.PI * 2), 1.4);
  // The counterweight: a lashed stone hanging off the tail.
  ropeLine(g, tail.x - 8, tail.y + 6, tail.x - 8, tail.y + 30);
  outlined(g, fadeV(g, tail.y + 30, tail.y + 62, '#6a6e72', '#24272c'), () => g.roundRect(tail.x - 26, tail.y + 30, 36, 32, 4), 2);
  ropeLine(g, tail.x - 26, tail.y + 44, tail.x + 10, tail.y + 44);
  // The hoist: a sheave at the tip, the fall rope down to the hook block, two slings to the platform's ends. Its rope runs back along the
  // arm to a drum on the tower.
  ropeLine(g, tip.x, tip.y + 6, cx - 6, MAST.top + 8);
  if (hoist) craneHoist(g, tip, hang);
  outlined(g, BOLT, () => g.arc(tip.x, tip.y + 2, 7, 0, Math.PI * 2), 1.6);
}

function craneHoist(g, tip, hang) {
  const block = { x: tip.x, y: hang.y - 46 };
  ropeLine(g, tip.x, tip.y + 6, block.x, block.y);
  for (const sx of [hang.x + 6, hang.x + hang.w - 6]) ropeLine(g, block.x, block.y + 10, sx, hang.y + 2);
  outlined(g, BOLT, () => g.roundRect(block.x - 6, block.y - 4, 12, 14, 2), 1.6);
  g.fillStyle = BRASS[1];
  g.fillRect(block.x - 1, block.y + 1, 2, 6);
  joist(g, hang);
}

// The lanterns under the crane's upper decks, at each end of its joist, bottom up. The two on one cord hang from the first deck's left end.
function eavesLanternSpots(platforms) {
  const [, , , , r1, r2, r3] = platforms;
  const tips = (pl, s) => [{ x: pl.x + 8, y: pl.y + 15, s }, { x: pl.x + pl.w - 8, y: pl.y + 15, s }];
  const [l1, rt1] = tips(r1, 6);
  return [{ ...l1, k: 'twin' }, rt1, ...tips(r2, 5.5), ...tips(r3, 5)];
}
export const EAVES_LANTERNS = EAVES_MAP >= 0 ? eavesLanternSpots(MAPS[EAVES_MAP].platforms) : [];

// Mae's escape (Adrian, Nov 8): a cask of lantern oil on the crane's bottom deck, in plain sight the whole fight. It's scenery: shots pass it.
// Only the escape's rifle shot sets it off. Mine: its look and spot, at the deck's left end, at the height a rifle on the rock lines up with.
export const EAVES_BARREL = { x: 748, y: 420 };
export function eavesBarrel(g, x = EAVES_BARREL.x, y = EAVES_BARREL.y) {
  // A squat cask on its side's end: dark lacquered staves bellied out, two iron hoops, a gold band, a bung, and oil run down one side.
  const staves = () => {
    g.moveTo(x - 8, y);
    g.quadraticCurveTo(x - 12, y - 13, x - 8, y - 26);
    g.lineTo(x + 8, y - 26);
    g.quadraticCurveTo(x + 12, y - 13, x + 8, y);
    g.closePath();
  };
  const side = g.createLinearGradient(x - 11, 0, x + 11, 0);
  side.addColorStop(0, LACQUER[0]);
  side.addColorStop(1, LACQUER[2]);
  outlined(g, side, staves, 2);
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 1;
  g.beginPath();
  for (const dx of [-4, 0, 4]) {
    g.moveTo(x + dx, y - 25);
    g.quadraticCurveTo(x + dx * 1.35, y - 13, x + dx, y - 1);
  }
  g.stroke();
  for (const hy of [y - 21, y - 5]) outlined(g, BOLT, () => g.roundRect(x - 10.5, hy - 1.6, 21, 3.2, 1), 1.2);
  outlined(g, GOLD, () => g.roundRect(x - 11.5, y - 14.5, 23, 3, 1), 1.2);
  g.fillStyle = 'rgba(244,226,176,.28)';
  g.fillRect(x - 7, y - 24, 2, 21);
  outlined(g, TIMBER[1], () => g.roundRect(x - 2.5, y - 30, 5, 4.5, 1), 1.2);
  g.fillStyle = 'rgba(20,12,4,.6)';
  g.fillRect(x + 4, y - 12, 2, 12);
}

// The crane's two halves for the escape, each in world units: the tower with its decks, lanterns and drum; the arm with its king post,
// counterweight, hoist and the hanging platform. Together they draw exactly what the fight's picture has.
const EAVES_PLATS = EAVES_MAP >= 0 ? MAPS[EAVES_MAP].platforms : [];
const CRANE_DECKS = EAVES_PLATS.slice(3, 7);
const CRANE_HANG = EAVES_PLATS[7];
export function eavesTowerArt(g, lanterns = true) {
  const r = seeded(6121);
  // As the fight draws it (2.5D, Nov 28): back legs dimmed, front legs, the decks as blocks, the lanterns under their front edges.
  dimmedPlane(g, 11, (lg) => craneTower(lg, CRANE_DECKS), 'rgba(8,12,28,.45)', towerBox(CRANE_DECKS));
  onPlane(g, EAVES_VX, -11, () => craneTower(g, CRANE_DECKS));
  for (const pl of CRANE_DECKS) eavesFloor(g, r, pl);
  if (lanterns) onPlane(g, EAVES_VX, -DZ + 3, () => {
    for (const spot of EAVES_LANTERNS) stampEavesLantern(g, spot);
  });
}
// The arm without its hoist, and the hoist (rope, block, slings, hanging platform) on its own.
export const eavesArmArt = (g) => craneArm(g, CRANE_DECKS, CRANE_HANG, false);
export function eavesHoistArt(g) {
  craneHoist(g, EAVES_CRANE.tip, CRANE_HANG);
  eavesFloor(g, seeded(6127), CRANE_HANG);
}
// Where the parts sit: the arm's pivot on the mast top, its tip over the gate and its tail over the counterweight.
export const EAVES_CRANE = EAVES_MAP >= 0
  ? (() => {
      const top = CRANE_DECKS[3];
      const cx = top.x + top.w / 2;
      return { decks: CRANE_DECKS, hang: CRANE_HANG, cx, mastTop: MAST.top, head: MAST.head, pivot: { x: cx, y: MAST.top - 4 }, tip: { x: CRANE_HANG.x + CRANE_HANG.w / 2, y: 84 }, tail: { x: cx + 96, y: MAST.top - 2 } };
    })()
  : null;
// For crossing.js (Area 18's road), which starts in this arena and ends at the rig.
export const EAVES_KIT = { eavesFloor, fadeV, seeded };
// Area 18 walks out of Mae's arena, so her hall, tree, rock and bridge stand in the world there: the fight's own picture of them, at the
// fight's framing, the crane gone. The hall is whole here; the fight's screen cut it off.
const eavesWorldSprite = (cam, view = { ...cam, t: camT(cam.t) }) => {
  // As far left as the camera goes, so a wide screen never sees the tree cut off (Adrian, Nov 14).
  const left = Math.min((W - view.w) / 2, -ROAD_LEFT) - SHAKE_ROOM;
  const top = view.t - SHAKE_ROOM;
  return latestSprite('eavesworld', `eavesworld${Math.round(view.w)},${Math.round(view.h)},${Math.round(view.t)}`, [left, top, 1450 - left, view.h + SHAKE_ROOM * 2], (g) =>
    eavesArena(g, { ...view, l: left + SHAKE_ROOM }, seeded(4217 + EAVES_MAP * 991), left, top, view.w + SHAKE_ROOM * 2, view.h + SHAKE_ROOM * 2, MAPS[EAVES_MAP].platforms, true, 'front'));
};
// While the crane lies in the water its lanterns are out, so their light leaves the pond too.
let craneLit = true;
export const setEavesCrane = (on) => (craneLit = on);

// A gold paper lantern on its cord, bright, with no halo of light round it (Area 15's lanterns are the same).
function paperLantern(g, x, y, s) {
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + 5);
  g.stroke();
  const cy = y + 5 + s * 1.25;
  outlined(g, '#f0c35a', () => g.ellipse(x, cy, s, s * 1.25, 0, 0, Math.PI * 2), 1.6);
  g.fillStyle = '#fff0c0';
  g.beginPath();
  g.ellipse(x, cy, s * 0.5, s * 0.95, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(120,70,20,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const k of [-0.5, 0, 0.5]) {
    const half = s * Math.sqrt(1 - k * k);
    g.moveTo(x - half, cy + k * s * 1.25);
    g.lineTo(x + half, cy + k * s * 1.25);
  }
  g.stroke();
  g.fillStyle = INK;
  g.fillRect(x - s * 0.6, cy - s * 1.35, s * 1.2, s * 0.32);
  g.fillRect(x - s * 0.6, cy + s * 1.05, s * 1.2, s * 0.32);
  g.strokeStyle = BRASS[2];
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, cy + s * 1.4);
  g.lineTo(x, cy + s * 2.3);
  g.stroke();
}

const eavesLanternSprite = (k, s) =>
  sprite(`eaveslantern${k}${s}`, k === 'stone' ? [-9, -9, 18, 22] : [-22, -2, 44, s * 6 + 6], (g) => {
    if (k === 'stone') {
      g.fillStyle = '#ffd36a';
      g.fillRect(-7, 0, 14, 18);
      g.fillStyle = '#fff3c8';
      g.fillRect(-4, 4, 8, 10);
      g.strokeStyle = '#2a1a0c';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 18);
      g.moveTo(-7, 9);
      g.lineTo(7, 9);
      g.stroke();
      return;
    }
    if (k !== 'twin') return paperLantern(g, 0, 0, s);
    // One cord, two lanterns tied side by side, with a gold knot where they meet.
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, 4);
    g.moveTo(-s - 1, 4);
    g.lineTo(s + 1, 4);
    g.stroke();
    paperLantern(g, -s - 1, 4, s);
    paperLantern(g, s + 1, 4, s);
    g.fillStyle = BRASS[0];
    g.beginPath();
    g.arc(0, 4, 1.8, 0, Math.PI * 2);
    g.fill();
  });

// Stamps one of EAVES_LANTERNS, lit. The stone lantern's spot is its window.
export function stampEavesLantern(g, { x, y, s, k }) {
  stamp(g, eavesLanternSprite(k ?? 'one', s), x, y);
}

// ---------- Its live layer: stars that twinkle, meteors, and the moon and windows lying on the water ----------

const meteorSprite = () =>
  sprite('meteor', [-124, -3, 128, 6], (g) => {
    const tail = g.createLinearGradient(-120, 0, 0, 0);
    tail.addColorStop(0, 'rgba(255,232,170,0)');
    tail.addColorStop(0.7, 'rgba(255,236,190,.5)');
    tail.addColorStop(1, 'rgba(255,250,236,.95)');
    g.fillStyle = tail;
    g.beginPath();
    g.moveTo(-120, 0);
    g.lineTo(0, -1.3);
    g.lineTo(0, 1.3);
    g.closePath();
    g.fill();
    g.fillStyle = '#fffaf0';
    g.beginPath();
    g.arc(0, 0, 1.7, 0, Math.PI * 2);
    g.fill();
  });

// One meteor with its head at (x, y), travelling at angle `a`, its tail `len` long, at alpha `alpha`. Mae's entrance uses it too.
export function drawMeteor(g, x, y, a, len, alpha) {
  if (alpha <= 0.01 || len < 2) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.rotate(a);
  g.scale(len / 120, 1);
  stamp(g, meteorSprite());
  g.restore();
}

const glintSprite = () => sprite('eavesglint', [-8, -8, 16, 16], (g) => eavesGlint(g, 0, 0, 7, 1));
// [x, y, speed, phase] of the stars that twinkle, kept off the pagoda, the moon and the bamboo.
const TWINKLE = [];
const fract = (v) => v - Math.floor(v);
const METEOR_EVERY = 3400;
const METEOR_LIFE = 900;

// Where meteor k of a period goes and when it starts, from nothing but its number, so there's nothing to keep.
function meteorOf(k, j, view) {
  const h = (n) => fract(Math.sin(k * 127.1 + j * 311.7 + n * 74.7) * 43758.5453);
  const dir = h(4) < 0.72 ? -1 : 1;
  const lo = view.l + 80;
  // Kept off the pagoda and the hall: heading right they start far enough left to burn out before them.
  const hi = dir < 0 ? 540 : 250;
  const a = 0.36 + h(3) * 0.28;
  return { at: k * METEOR_EVERY + h(1) * 1400 + j * 170, x: lo + h(2) * Math.max(40, hi - lo), y: 6 + h(5) * 54, vx: dir * Math.cos(a), vy: Math.sin(a), far: 170 + h(6) * 150 };
}

function drawEavesSky(g, view, t, low) {
  if (view.l > W) return;
  if (!TWINKLE.length) {
    const r = seeded(9001);
    while (TWINKLE.length < 22) {
      const x = -200 + r() * 1360;
      const y = 8 + r() * 200;
      if ((x > 640 && y > 30) || (x < 150 && y > 60) || Math.hypot(x - EAVES_MOON.x, y - EAVES_MOON.y) < EAVES_MOON.r + 30) continue;
      TWINKLE.push([x, y, 0.0008 + r() * 0.0016, r() * 6]);
    }
  }
  const glint = glintSprite();
  for (const [x, y, sp, ph] of TWINKLE) {
    if (x < view.l - 10 || x > view.l + view.w + 10) continue;
    g.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * sp + ph)) ** 3;
    stamp(g, glint, x, y);
  }
  g.globalAlpha = 1;
  const n = Math.floor(t / METEOR_EVERY);
  for (let k = n - 1; k <= n; k++) {
    // Every seventh period is a short shower of four.
    const many = !low && ((k % 7) + 7) % 7 === 3 ? 4 : 1;
    for (let j = 0; j < many; j++) {
      const m = meteorOf(k, j, view);
      const u = (t - m.at) / METEOR_LIFE;
      if (u < 0 || u >= 1) continue;
      const go = 1 - (1 - u) ** 2;
      drawMeteor(g, m.x + m.vx * m.far * go, m.y + m.vy * m.far * go, Math.atan2(m.vy, m.vx), 20 + 90 * Math.sin(u * Math.PI), Math.sin(u * Math.PI) * 0.9);
    }
  }
}

// The moon's road and the house's lights, broken up on the water. Drawn once; the live layer only rocks it a little.
const eavesReflectSprite = () =>
  sprite(craneLit ? 'eavesreflect' : 'eavesreflect-dark', [-260, LAVA_Y - 4, W + 520, 60], (g) => {
    const r = seeded(5150);
    for (let y = LAVA_Y + 2; y < LAVA_Y + 54; y += 3) {
      const w = 8 + r() * 30 * (1 - (y - LAVA_Y) / 70);
      g.fillStyle = `${MOONLIT}${(0.1 + r() * 0.24).toFixed(2)})`;
      g.fillRect(EAVES_MOON.x - w / 2 + (r() - 0.5) * 14, y, w, 1.3);
    }
    for (const spot of EAVES_LANTERNS) {
      for (let y = LAVA_Y + 3; y < LAVA_Y + 40; y += 4) {
        const w = 3 + r() * 8;
        g.fillStyle = `rgba(255,200,110,${(0.08 + r() * 0.2).toFixed(2)})`;
        // The same randoms either way, so the moon's road doesn't move when the lanterns go out.
        const dx = (r() - 0.5) * 6;
        if (craneLit) g.fillRect(spot.x - w / 2 + dx, y, w, 1.2);
      }
    }
    g.fillStyle = 'rgba(244,226,176,.35)';
    for (let i = 0; i < 40; i++) g.fillRect(-240 + r() * (W + 480), LAVA_Y + 4 + r() * 46, 1, 1);
  });

function drawEavesWater(g, view, t, low) {
  if (view.l > W) return;
  // The world mirrored in the pond (baked with the arena), laid in slices that sway apart a little more the deeper they are.
  if (EAVES_REFL) {
    const R = EAVES_REFL;
    const n = low ? 1 : 6;
    const dh = (R.h * 0.55) / n;
    g.globalAlpha = 0.7;
    for (let i = 0; i < n; i++) g.drawImage(R.c, 0, (i * R.c.height) / n, R.c.width, R.c.height / n, R.x + Math.sin(t * 0.0012 + i * 1.7) * (0.6 + i * 0.7), LAVA_Y + 2 + i * dh, R.w, dh + 0.5);
    g.globalAlpha = 1;
  }
  g.globalAlpha = 0.85 + Math.sin(t * 0.0011) * 0.15;
  stamp(g, eavesReflectSprite(), Math.sin(t * 0.0007) * 2, 0);
  g.globalAlpha = 1;
  if (low) return;
  // A slow ring spreading from the rock and each of the bridge's piers.
  g.strokeStyle = '#e8e2c8';
  g.lineWidth = 1;
  [85, 280, 600].forEach((x, i) => {
    const u = fract(t / 4200 + i * 0.37);
    g.globalAlpha = (1 - u) * 0.28;
    g.beginPath();
    g.ellipse(x, LAVA_Y + 3, 26 + u * 46, 3 + u * 4, 0, 0, Math.PI * 2);
    g.stroke();
  });
  g.globalAlpha = 1;
}

// ---------- Area 14's road, "The Search" (Adrian, Nov 8; docs/search.md) ----------
// Out of his workshop by the hatch in its end wall, over the roofs of his works (a vent-blown climb, a sagging tin shed, his ore belts), down
// to the landing outside his shutter where the bridge is tied on, across it broken behind him, up the foundry's ore cableway and over the
// foundry's roofs to the skylight over the bay. The night is the escape's own canyon (escape.js): navy sky and moon, but up on a summit over a cloud sea (Adrian,
// Nov 8: no lava). Steel plates and rivets like his workshop and bay inside, and forge light in every window. Mine, unconfirmed: all of the look.
const WORK_MAP = MAPS.findIndex((m) => m.name === 'The Workbench');
// The workshop's end wall, and the open hatch in it you jump through off the top crate.
const HALL_END = 905;
const HATCH = { x: HALL_END, top: 160, bottom: 262 };
// His buildings are steel outside, like his workshop and the bay inside (Adrian, Nov 8: no bricks): plates, rivets, the moon on them.
const STEEL = ['#2e2a25', '#1c1916', '#0b0a09'];
const SOOT = '#0b0a0c';
const GLOW = ['#ffe6a8', '#ffbf55', '#c97a2c'];
const MOON_EDGE = 'rgba(196,210,236,.42)';

// Riveted plates over a rectangle already filled, the bay's back wall from outside: big plates in rows offset like brickwork, each a
// slightly different dark, black seams, a moonlit lip and a row of warm rivets along each top, rust run down from a few.
function steelPlates(g, x0, y0, x1, y1, r) {
  const pw = 58;
  const ph = 42;
  const shades = ['rgba(255,226,180,.03)', 'rgba(0,0,0,.1)', 'rgba(200,214,240,.025)', 'rgba(0,0,0,.18)'];
  for (let y = y0, row = 0; y < y1; y += ph, row++) {
    const h = Math.min(ph, y1 - y);
    for (let x = x0 - (row % 2) * (pw / 2); x < x1; x += pw) {
      const a = Math.max(x, x0);
      const b = Math.min(x + pw, x1);
      if (b - a < 2) continue;
      g.fillStyle = shades[Math.floor(r() * shades.length)];
      g.fillRect(a, y, b - a, h);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(a, y, b - a, 1.5);
      if (x >= x0) g.fillRect(x, y, 1.5, h);
      g.fillStyle = 'rgba(200,214,240,.07)';
      g.fillRect(a + 1, y + 1.5, b - a - 2, 1.2);
      if (h > 8) bayRivets(g, a + 6, b - 3, y + 5, 10, 'rgba(255,226,170,.16)');
    }
  }
  for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 7000; i++) {
    g.fillStyle = r() < 0.55 ? 'rgba(120,64,30,.14)' : 'rgba(0,0,0,.22)';
    g.fillRect(x0 + r() * (x1 - x0 - 4), y0 + r() * (y1 - y0), 1.5 + r() * 2.5, 14 + r() * 40);
  }
}

// The only windows his buildings have: one high row under the eaves, the bay's skylights seen from outside. Iron frames, four lights and
// a transom each, soot down the glass, lit warm from the hall (a few dark), a riveted sill. `arch` rounds their tops (the foundry).
function clerestory(g, x0, x1, y, h, r, arch = false, wMax = 52) {
  const n = Math.max(1, Math.floor((x1 - x0 - 8) / 66));
  const step = (x1 - x0) / n;
  const w = Math.min(wMax, step - 14);
  for (let k = 0; k < n; k++) {
    const x = x0 + (k + 0.5) * step - w / 2;
    const lit = r() < 0.8;
    const pane = (e) => {
      g.beginPath();
      if (arch) {
        g.moveTo(x - e, y + h + e);
        g.lineTo(x - e, y + w / 2);
        g.arc(x + w / 2, y + w / 2, w / 2 + e, Math.PI, 0);
        g.lineTo(x + w + e, y + h + e);
        g.closePath();
      } else g.rect(x - e, y - e, w + e * 2, h + e * 2);
    };
    pane(4);
    g.fillStyle = '#0b0a09';
    g.fill();
    pane(0);
    g.fillStyle = lit ? fadeV(g, y, y + h, GLOW[0], GLOW[2]) : fadeV(g, y, y + h, '#14203a', '#0a1020');
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(6,5,4,.42)';
    for (let i = 0; i < 3; i++) g.fillRect(x + r() * (w - 6), y, 3 + r() * 6, 6 + r() * h * 0.7);
    g.fillStyle = '#0d0c0a';
    for (let m = 1; m < 4; m++) g.fillRect(x + (m * w) / 4 - 1.2, y, 2.4, h);
    g.fillRect(x, y + h * 0.48, w, 2.2);
    g.fillStyle = lit ? 'rgba(255,250,230,.4)' : 'rgba(160,184,220,.2)';
    g.fillRect(x + 2, y + (arch ? w / 3 : 2), w / 4 - 3, 1.2);
    g.restore();
    outlined(g, IRON[1], () => g.rect(x - 7, y + h + 4, w + 14, 4), 1.1);
    bayRivets(g, x - 3, x + w + 5, y + h + 6, 7, 'rgba(201,162,74,.55)');
  }
}

// What stands on a wall under its windows, the bay's own kit: a truss band under the windows, thick iron columns with riveted flanges,
// pipe runs with flanges and valve wheels, lamps on brackets throwing a cone of light down the plates, and in the bays between columns a
// louvred vent, an extractor fan or a gauge box. `ladder` runs a ladder up the left side to the roof; `quiet` leaves the middle of the wall
// bare (one pipe, nothing between the columns) for his cog.
function wallKit(g, x0, x1, y0, top, bottom, r, ladder = false, quiet = false) {
  // The truss under the windows.
  g.strokeStyle = '#100e0c';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y0);
  g.moveTo(x0, y0 + 16);
  g.lineTo(x1, y0 + 16);
  for (let x = x0 + 4; x < x1 - 20; x += 22) {
    g.moveTo(x, y0);
    g.lineTo(x + 22, y0 + 16);
    g.moveTo(x + 22, y0);
    g.lineTo(x, y0 + 16);
  }
  g.stroke();
  g.fillStyle = 'rgba(255,214,150,.1)';
  g.fillRect(x0, y0 - 1.5, x1 - x0, 1);
  // Columns.
  const cols = [];
  const n = Math.max(1, Math.round((x1 - x0) / 170));
  for (let k = 0; k <= n; k++) cols.push(x0 + 9 + ((x1 - x0 - 18) * k) / n);
  for (const x of cols) {
    g.fillStyle = '#0e0c0a';
    g.fillRect(x - 10, top, 20, bottom - top);
    g.fillStyle = '#1b1713';
    g.fillRect(x - 4, top, 8, bottom - top);
    g.fillStyle = 'rgba(201,162,74,.14)';
    g.fillRect(x - 10, top, 1.5, bottom - top);
    g.fillStyle = 'rgba(255,220,150,.14)';
    for (let y = top + 10; y < bottom; y += 14) {
      g.fillRect(x - 8, y, 1.6, 1.6);
      g.fillRect(x + 6.4, y, 1.6, 1.6);
    }
  }
  // Pipe runs.
  const pipes = [y0 + 54 + r() * 30, ...(r() < 0.6 && !quiet ? [y0 + 120 + r() * 40] : [])];
  pipes.forEach((y, i) => {
    const w = i ? 6 : 10;
    g.fillStyle = i ? '#261e13' : '#2e2416';
    g.fillRect(x0, y - w / 2, x1 - x0, w);
    g.fillStyle = 'rgba(255,214,140,.16)';
    g.fillRect(x0, y - w / 2, x1 - x0, 1.5);
    for (let x = x0 + 10 + r() * 50; x < x1 - 6; x += 64 + r() * 50) {
      g.fillStyle = '#17110a';
      g.fillRect(x - 2, y - w / 2 - 2, 4, w + 4);
      if (r() < 0.2) {
        g.strokeStyle = 'rgba(201,162,74,.6)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + 16, y - w / 2 - 8, 6, 0, Math.PI * 2);
        g.moveTo(x + 10, y - w / 2 - 8);
        g.lineTo(x + 22, y - w / 2 - 8);
        g.moveTo(x + 16, y - w / 2 - 14);
        g.lineTo(x + 16, y - w / 2 - 2);
        g.stroke();
      }
    }
  });
  // Between the columns: a vent, a fan, a gauge, or bare plate.
  for (let k = 0; k < cols.length - 1 && !quiet; k++) {
    const cx = (cols[k] + cols[k + 1]) / 2;
    const cy = pipes[0] + 50 + r() * 40;
    if (cy > LAVA_Y - 50) continue;
    const kind = r();
    if (kind < 0.3) {
      outlined(g, '#121110', () => g.rect(cx - 16, cy - 11, 32, 22), 1.6);
      g.fillStyle = 'rgba(255,214,150,.1)';
      for (let y = cy - 8; y < cy + 10; y += 4) g.fillRect(cx - 14, y, 28, 1.2);
    } else if (kind < 0.55) {
      outlined(g, '#121110', () => g.arc(cx, cy, 15, 0, Math.PI * 2), 1.8);
      g.strokeStyle = '#3a3530';
      g.lineWidth = 4;
      g.beginPath();
      for (let b = 0; b < 4; b++) {
        const a = b * (Math.PI / 2) + r();
        g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
      }
      g.stroke();
      outlined(g, BRASS[2], () => g.arc(cx, cy, 3, 0, Math.PI * 2), 1);
      g.strokeStyle = 'rgba(255,214,150,.18)';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx, cy, 13, 0, Math.PI * 2);
      g.stroke();
    } else if (kind < 0.75) {
      outlined(g, '#2a2620', () => g.roundRect(cx - 12, cy - 14, 24, 28, 2), 1.6);
      outlined(g, '#e8dfc4', () => g.arc(cx, cy - 4, 6, 0, Math.PI * 2), 1.2);
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cx, cy - 4);
      g.lineTo(cx + 4, cy - 7);
      g.stroke();
      g.fillStyle = BRASS[1];
      g.fillRect(cx - 7, cy + 7, 14, 2);
    }
  }
  // Lamps under the truss, each with its cone down the wall.
  for (let k = 0; k < cols.length - 1; k += 2) {
    const lx = (cols[k] + cols[k + 1]) / 2;
    const ly = y0 + 24;
    const cone = g.createLinearGradient(0, ly, 0, ly + 150);
    cone.addColorStop(0, 'rgba(255,206,120,.26)');
    cone.addColorStop(1, 'rgba(255,206,120,0)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(lx - 6, ly + 4);
    g.lineTo(lx + 6, ly + 4);
    g.lineTo(lx + 46, ly + 150);
    g.lineTo(lx - 46, ly + 150);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(lx, y0 + 16);
    g.lineTo(lx, ly - 4);
    g.stroke();
    outlined(g, '#2a2620', () => {
      g.moveTo(lx - 9, ly + 2);
      g.lineTo(lx - 4, ly - 5);
      g.lineTo(lx + 4, ly - 5);
      g.lineTo(lx + 9, ly + 2);
      g.closePath();
    }, 1.4);
    g.fillStyle = GLOW[0];
    g.fillRect(lx - 5, ly + 1, 10, 2.4);
  }
  if (!ladder) return;
  const lx = x0 + 34;
  g.strokeStyle = '#141210';
  g.lineWidth = 2.4;
  g.beginPath();
  for (const dx of [-7, 7]) {
    g.moveTo(lx + dx, top - 6);
    g.lineTo(lx + dx, bottom);
  }
  for (let y = top; y < bottom; y += 8) {
    g.moveTo(lx - 7, y);
    g.lineTo(lx + 7, y);
  }
  g.stroke();
  g.strokeStyle = 'rgba(200,214,240,.16)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(lx - 8, top - 6);
  g.lineTo(lx - 8, bottom);
  g.stroke();
}

// The long picture: the canyon at night, and the foundry across it at the end, a whole works breathing smoke.
function canyonBackdrop(g, view, r, left, top, wide, tall) {
  const sky = g.createLinearGradient(0, top, 0, top + tall * 0.75);
  sky.addColorStop(0, '#060b18');
  sky.addColorStop(0.6, '#0e1930');
  sky.addColorStop(1, '#1a2845');
  g.fillStyle = sky;
  g.fillRect(left, top, wide, tall);
  for (let i = 0; i < wide / 6; i++) {
    g.globalAlpha = 0.25 + r() * 0.65;
    g.fillStyle = r() < 0.15 ? '#fff1d0' : '#dfe7fa';
    const s = 0.6 + r() * 1.2;
    g.fillRect(left + r() * wide, top + r() * (300 - top), s, s);
  }
  g.globalAlpha = 1;
  // A thin moon, where it hung over the bridge.
  const mx = left + view.w * 0.58;
  const my = 70;
  const halo = g.createRadialGradient(mx, my, 6, mx, my, 80);
  halo.addColorStop(0, 'rgba(230,236,255,.14)');
  halo.addColorStop(1, 'rgba(230,236,255,0)');
  g.fillStyle = halo;
  g.fillRect(mx - 80, my - 80, 160, 160);
  g.fillStyle = '#efe8d2';
  g.beginPath();
  g.arc(mx, my, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#0a1326';
  g.beginPath();
  g.arc(mx + 6, my - 3, 12, 0, Math.PI * 2);
  g.fill();
  // Far ridges, then the canyon's walls.
  for (const [base, amp, color] of [
    [300, 70, '#111b31'],
    [350, 45, '#0b1222'],
    [400, 30, '#080d18'],
  ]) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(left, top + tall);
    let y = base;
    for (let x = left; x <= left + wide + 40; x += 40) {
      y = Math.max(base - amp, Math.min(base + amp * 0.3, y + (r() - 0.5) * amp * 0.9));
      g.lineTo(x, y);
    }
    g.lineTo(left + wide, top + tall);
    g.fill();
  }
  farPeaks(g, r, left, wide);
  const fx0 = left + wide - view.w * 0.85;
  // The foundry's summit: a rock shoulder it's built on, going down into the clouds.
  g.fillStyle = '#0b1120';
  g.beginPath();
  g.moveTo(fx0 - 160, top + tall);
  g.lineTo(fx0 - 60, 250);
  g.lineTo(fx0 + 40, 236);
  g.lineTo(left + wide, 230);
  g.lineTo(left + wide, top + tall);
  g.fill();
  foundryFar(g, r, fx0, left + wide, top + tall);
  cloudSea(g, r, left, wide, top + tall);
}

// Peaks standing up out of the cloud sea, moonlit on their left.
function farPeaks(g, r, left, wide) {
  for (let x = left + 80; x < left + wide; x += 260 + r() * 260) {
    const h = 90 + r() * 90;
    const w = 120 + r() * 120;
    g.fillStyle = '#0d1426';
    g.beginPath();
    g.moveTo(x - w / 2, 420);
    g.lineTo(x - w * 0.1, 420 - h);
    g.lineTo(x + w * 0.05, 420 - h + 8);
    g.lineTo(x + w / 2, 420);
    g.fill();
    g.strokeStyle = 'rgba(190,204,230,.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - w / 2 + 10, 420 - 8);
    g.lineTo(x - w * 0.1, 420 - h);
    g.stroke();
  }
}

// Area 14 (Adrian, Nov 8): one big mountain behind his works, from the start to the bridgehouse, with the cloud sea only just showing at its
// foot. Its flank falls away just past `edge`, so the clouds open up over the bridge. Moonlit on the left like the far peaks.
function worksMountain(g, r, edge, bottom) {
  // Nov 13 (Adrian: the old zigzag didn't read as a mountain): one tall summit a little left of the middle, a lower shoulder each side, then
  // the long flank down into the clouds. The skyline is those few points, made jagged by halving each stretch with a random nudge.
  const peak = edge * 0.46;
  let ridge = [
    [-60, 215],
    [edge * 0.13, 158],
    [edge * 0.22, 176],
    [peak - edge * 0.07, 78],
    [peak, 24],
    [peak + edge * 0.08, 72],
    [edge * 0.66, 132],
    [edge * 0.76, 118],
    [edge - 60, 205],
    [edge + 60, 300],
    [edge + 200, 400],
  ];
  for (let pass = 0; pass < 5; pass++) {
    const next = [ridge[0]];
    for (let i = 1; i < ridge.length; i++) {
      const [ax, ay] = ridge[i - 1];
      const [bx, by] = ridge[i];
      const d = bx - ax;
      next.push([(ax + bx) / 2 + (r() - 0.5) * d * 0.12, (ay + by) / 2 + (r() - 0.5) * d * 0.2], ridge[i]);
    }
    ridge = next;
  }
  const face = (color, path) => {
    g.fillStyle = color;
    g.beginPath();
    path();
    g.fill();
  };
  const outline = () => {
    g.moveTo(-60, bottom);
    for (const [x, y] of ridge) g.lineTo(x, y);
    g.lineTo(edge + 200, bottom);
    g.closePath();
  };
  // A spine from a top down to the foot, wandering right: the moon is on the left, so everything right of it is in shade.
  const spine = (x, y, lean) => {
    const pts = [[x, y]];
    for (let yy = y + 26; yy < bottom; yy += 26) {
      x += lean + (r() - 0.5) * 18;
      pts.push([x, yy]);
    }
    return pts;
  };
  const shadeOf = (pts) => () => {
    g.moveTo(pts[0][0], pts[0][1] - 400);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(edge + 300, bottom);
    g.lineTo(edge + 300, pts[0][1] - 400);
    g.closePath();
  };
  const main = spine(peak, 24, 9);
  // The moonlit face, then everything clipped to the mountain.
  face('#1d2843', outline);
  g.save();
  g.beginPath();
  outline();
  g.clip();
  // The shoulders' own shade, fainter, then the summit's deep shade side.
  for (const [x, y] of [[edge * 0.13, 158], [edge * 0.66, 132]]) face('rgba(6,10,22,.38)', shadeOf(spine(x, y, 11)));
  face('#0e1529', shadeOf(main));
  // Snow on the summit only: a ragged line that rises away from the top, with tongues reaching down the gullies.
  const snow = [];
  for (let x = peak - edge * 0.3; x <= peak + edge * 0.27; x += 14 + r() * 10) {
    const tongue = r() < 0.3 ? 26 + r() * 46 : r() * 12;
    snow.push([x, 112 - Math.abs(x - peak) * 0.16 + tongue]);
  }
  const cap = () => {
    g.moveTo(snow[0][0], -400);
    for (const [x, y] of snow) g.lineTo(x, y);
    g.lineTo(snow[snow.length - 1][0], -400);
    g.closePath();
  };
  face('#8c9aba', cap);
  g.save();
  g.beginPath();
  shadeOf(main)();
  g.clip();
  face('#465272', cap);
  g.restore();
  // Rock showing through the snow, and dark gullies running down from the snowline.
  for (let k = 0; k < 9; k++) {
    const x = peak + (r() - 0.5) * edge * 0.36;
    const y = 50 + r() * 60;
    face('rgba(14,20,38,.75)', () => {
      g.moveTo(x, y);
      g.lineTo(x + 6 + r() * 8, y + 14 + r() * 14);
      g.lineTo(x - 4 - r() * 6, y + 10 + r() * 10);
    });
  }
  g.strokeStyle = 'rgba(5,9,20,.5)';
  g.lineWidth = 2;
  for (let k = 0; k < 14; k++) {
    let x = peak + (r() - 0.5) * edge * 0.62;
    let y = 120 + r() * 50 - Math.max(0, 60 - Math.abs(x - peak) * 0.3);
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 4 + r() * 4; s++) {
      x += (r() - 0.3) * 10;
      y += 18 + r() * 12;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  // The moon catches every edge that faces it (the rising ones), brightest on the snow.
  g.lineWidth = 1.6;
  for (let i = 1; i < ridge.length; i++) {
    const [ax, ay] = ridge[i - 1];
    const [bx, by] = ridge[i];
    if (by >= ay) continue;
    g.strokeStyle = by < 110 ? 'rgba(226,234,250,.55)' : 'rgba(190,204,230,.3)';
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
  }
  // A nearer, darker shoulder low down, so it reads as one mass with depth.
  face('#0a1020', () => {
    g.moveTo(-60, bottom);
    let y = 300;
    for (let x = -60; x < edge - 40; x += 60) {
      y = Math.max(250, Math.min(330, y + (r() - 0.5) * 50));
      g.lineTo(x, y);
    }
    g.lineTo(edge + 80, 380);
    g.lineTo(edge + 120, bottom);
  });
  // The clouds, barely: a low line of heaps at its foot.
  for (let x = -40; x < edge + 260; x += 40 + r() * 30) {
    const s = 34 + r() * 18;
    const y = 452 + (r() - 0.5) * 8;
    face('#808ca8', () => g.ellipse(x, y, s, s * 0.5, 0, 0, Math.PI * 2));
    face('#1a2238', () => g.ellipse(x - s * 0.06, y + s * 0.12, s * 0.98, s * 0.48, 0, 0, Math.PI * 2));
  }
  g.fillStyle = '#1a2238';
  g.fillRect(-60, 458, edge + 320, bottom - 458);
}

// The cloud sea under the summits, baked into the backdrop: rows of heaps with moonlit tops, thicker and darker further down.
function cloudSea(g, r, left, wide, bottom) {
  for (const [y, lit, body, step] of [
    [372, '#5c6884', '#2a3450', 46],
    [404, '#6e7a98', '#222c46', 60],
    [440, '#808ca8', '#1a2238', 74],
  ]) {
    for (let x = left - 40; x < left + wide + 60; x += step * (0.7 + r() * 0.6)) {
      const s = step * (0.5 + r() * 0.35);
      const yy = y + (r() - 0.5) * 10;
      g.fillStyle = lit;
      g.beginPath();
      g.ellipse(x, yy, s, s * 0.55, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = body;
      g.beginPath();
      g.ellipse(x - s * 0.06, yy + s * 0.12, s * 0.98, s * 0.52, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = body;
    g.fillRect(left, y + 6, wide, bottom - y);
  }
}

// The foundry across the canyon: a glow over it, a back row of sheds, the great hall with its sawtooth glass, chimneys with their smoke
// leaning off on the wind, a gantry on the roof, and the great door low down, shut, gold at the seams.
function foundryFar(g, r, x0, x1, bottom) {
  const glow = g.createRadialGradient((x0 + x1) / 2, 190, 20, (x0 + x1) / 2, 190, (x1 - x0) * 0.7);
  glow.addColorStop(0, 'rgba(255,160,70,.22)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  g.fillStyle = glow;
  g.fillRect(x0 - 200, 0, x1 - x0 + 400, LAVA_Y);
  // The back row: sheds, a water tower, a few lit windows.
  g.fillStyle = '#100f14';
  for (let x = x0 - 120; x < x1; x += 70 + r() * 40) {
    const h = 150 + r() * 40;
    g.fillRect(x, h, 64, bottom - h);
    g.beginPath();
    for (let t = 0; t < 64; t += 16) {
      g.moveTo(x + t, h);
      g.lineTo(x + t + 12, h - 9);
      g.lineTo(x + t + 12, h);
    }
    g.fill();
    g.fillStyle = 'rgba(255,190,90,.45)';
    for (let k = 0; k < 3; k++) if (r() < 0.7) g.fillRect(x + 6 + k * 19, h + 6, 14, 6);
    g.fillStyle = '#100f14';
  }
  const tower = x0 - 60;
  g.fillRect(tower - 22, 120, 44, 34);
  g.beginPath();
  g.moveTo(tower - 26, 120);
  g.lineTo(tower, 104);
  g.lineTo(tower + 26, 120);
  g.fill();
  g.strokeStyle = '#100f14';
  g.lineWidth = 2;
  g.beginPath();
  for (const s of [-1, 1]) {
    g.moveTo(tower + s * 18, 154);
    g.lineTo(tower + s * 26, 230);
  }
  g.moveTo(tower - 22, 180);
  g.lineTo(tower + 24, 210);
  g.moveTo(tower + 22, 180);
  g.lineTo(tower - 24, 210);
  g.stroke();
  // Smoke off each chimney, leaning away on the wind, lit from under.
  const stacks = [x0 + 110, x0 + 230, x0 + 360, x0 + 520];
  stacks.forEach((cx, i) => {
    const capY = 20 + (i % 2) * 22;
    for (let k = 0; k < 9; k++) {
      const u = k / 9;
      g.fillStyle = `rgba(${k < 2 ? '120,90,70' : '70,74,90'},${(0.32 * (1 - u)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(cx + u * 160 + r() * 10, capY - 10 - u * 40 - r() * 6, 12 + u * 34, 8 + u * 16, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
  // The great hall.
  const roofY = 150;
  g.fillStyle = fadeV(g, roofY, LAVA_Y, '#231a15', '#0c0908');
  g.fillRect(x0, roofY, x1 - x0, bottom - roofY);
  // Sawtooth glass along its roof, each tooth's steep face glowing.
  for (let x = x0; x < x1; x += 34) {
    g.fillStyle = '#1a1411';
    g.beginPath();
    g.moveTo(x, roofY);
    g.lineTo(x + 26, roofY - 16);
    g.lineTo(x + 26, roofY);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,196,96,.75)';
    g.fillRect(x + 23, roofY - 13, 3, 12);
  }
  g.fillStyle = '#05050a';
  g.fillRect(x0, roofY, x1 - x0, 4);
  // Buttresses and tall arched windows between them, all lit.
  for (let x = x0 + 30; x < x1 - 20; x += 64) {
    g.fillStyle = '#0a0807';
    g.fillRect(x - 6, roofY + 4, 12, LAVA_Y - roofY);
    g.fillStyle = 'rgba(255,220,170,.08)';
    g.fillRect(x - 6, roofY + 4, 2, LAVA_Y - roofY);
    g.fillStyle = r() < 0.8 ? 'rgba(255,200,110,.85)' : '#14203a';
    g.fillRect(x + 12, roofY + 22, 26, 16);
    g.fillStyle = 'rgba(10,8,6,.8)';
    for (let m = 1; m < 4; m++) g.fillRect(x + 12 + m * 6.5 - 0.6, roofY + 22, 1.2, 16);
  }
  // Iron band and rivets under the eaves.
  g.fillStyle = '#2a2a2e';
  g.fillRect(x0, roofY + 10, x1 - x0, 6);
  g.fillStyle = 'rgba(201,162,74,.5)';
  for (let x = x0 + 6; x < x1; x += 12) g.fillRect(x, roofY + 12, 1.6, 1.6);
  // Chimneys: steel, iron bands, a lit cap.
  stacks.forEach((cx, i) => {
    const capY = 20 + (i % 2) * 22;
    g.fillStyle = fadeV(g, capY, roofY, '#24262c', '#0e0f12');
    g.fillRect(cx - 13, capY, 26, roofY - capY);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let y = capY + 16; y < roofY; y += 22) g.fillRect(cx - 13, y, 26, 3);
    g.fillStyle = '#1e1b16';
    g.fillRect(cx - 16, capY - 6, 32, 8);
    g.fillStyle = 'rgba(255,154,58,.85)';
    g.fillRect(cx - 10, capY - 4, 20, 3);
  });
  // A gantry along the roof.
  g.strokeStyle = '#0b0a0e';
  g.lineWidth = 2;
  g.beginPath();
  const gx = x0 + 280;
  g.moveTo(gx, roofY - 2);
  g.lineTo(gx, roofY - 52);
  g.lineTo(gx + 150, roofY - 52);
  g.moveTo(gx, roofY - 44);
  g.lineTo(gx + 150, roofY - 44);
  for (let x = gx; x < gx + 150; x += 15) {
    g.moveTo(x, roofY - 52);
    g.lineTo(x + 15, roofY - 44);
  }
  g.moveTo(gx + 110, roofY - 44);
  g.lineTo(gx + 110, roofY - 20);
  g.stroke();
}

// The workshop as the fight left it, in the world: the hall, his shutter, his door, his posts, and the end wall with its hatch.
const workHallSprite = (cam, view = { ...cam, t: camT(cam.t) }) =>
  latestSprite('workhall', `workhall${Math.round(view.t)},${Math.round(view.h)}`, [-80, view.t - SHAKE_ROOM, HALL_END + 120, view.h + SHAKE_ROOM * 2], (g) => {
    const top = view.t - SHAKE_ROOM;
    const tall = view.h + SHAKE_ROOM * 2;
    g.save();
    g.beginPath();
    g.rect(-80, top, HALL_END + 80, tall);
    g.clip();
    workshopBackdrop(g, view, seeded(4217 + WORK_MAP * 991), -80, top, HALL_END + 80, tall);
    for (const d of WORKBENCH_DRESS) if (d.x < HALL_END - 40) stampProp(g, d);
    workShutter(g, WORK_SHUTTER);
    laserPost(g, LASER_POSTS[0], laserRows(MAPS[WORK_MAP].platforms));
    workDoor(g, WORK_DOOR);
    g.restore();
    // The end wall: rock, with the hatch standing open onto the night.
    outlined(g, hfade(g, HALL_END - 4, HALL_END + 34, '#3a3530', '#1c1916', '#0a0908'), () => g.rect(HALL_END - 4, top, 38, tall), 2);
    g.fillStyle = '#0e1930';
    g.fillRect(HALL_END, HATCH.top, 30, HATCH.bottom - HATCH.top);
    g.fillStyle = 'rgba(223,231,250,.7)';
    for (const [x, y] of [[8, 14], [20, 40], [12, 70]]) g.fillRect(HALL_END + x, HATCH.top + y, 1.2, 1.2);
    outlined(g, IRON[2], () => g.rect(HALL_END - 2, HATCH.top - 6, 34, 6), 1.6);
    // The leaf, swung out into the dark.
    outlined(g, fadeV(g, HATCH.top, HATCH.bottom, IRON[0], IRON[2]), () => {
      g.moveTo(HALL_END + 30, HATCH.top);
      g.lineTo(HALL_END + 52, HATCH.top + 10);
      g.lineTo(HALL_END + 52, HATCH.bottom + 6);
      g.lineTo(HALL_END + 30, HATCH.bottom);
      g.closePath();
    }, 1.8);
    outlined(g, BRASS[1], () => g.roundRect(HALL_END + 44, (HATCH.top + HATCH.bottom) / 2, 4, 10, 1.5), 1.2);
  });

// His floors, in the world: the bench, the crates up out of the pit, the walkways on their chains.
const workWorldSprite = () =>
  sprite('workroad', [-10, -160, HALL_END + 20, LAVA_Y + 46 + 160], (g) => {
    const platforms = MAPS[WORK_MAP].platforms;
    const r = seeded(4217 + WORK_MAP * 991 + 5);
    const lowest = Math.max(...platforms.map((pl) => pl.y));
    for (const pl of platforms) {
      if (pl.y === lowest) benchFloor(g, pl, r);
      else if (pl.x > W / 2 + 100 && pl.y > 195) crateStack(g, pl, r);
      else {
        if (pl.y <= 195) for (const cx of [pl.x + 10, pl.x + pl.w - 10]) chain(g, cx, -160, pl.y + 4);
        catwalk(g, pl, r);
      }
    }
  });

// ---------- His works, in the world ----------

// A building under a roof floor, from just under the roof down into the clouds, built like the bay inside: plates, a riveted band under the
// eaves, one high row of windows, the truss, columns, pipes, lamps and kit below. `big` is the foundry: tall arched high windows, his cog
// on a wide wall, and a furnace grille glowing low down.
const blockSprite = (pl, big = false) =>
  sprite(`srblock${pl.x},${pl.y},${pl.w},${+big}`, [pl.x - 6, pl.y + 4, pl.w + 12, LAVA_Y + 46 - pl.y], (g) => {
    const r = seeded(pl.x * 7 + pl.y);
    const x0 = pl.x + 2;
    const x1 = pl.x + pl.w - 2;
    const top = pl.y + 8;
    const bottom = LAVA_Y + 46;
    outlined(g, fadeV(g, top, LAVA_Y, STEEL[1], STEEL[2]), () => g.rect(x0, top, x1 - x0, bottom - top), 2);
    steelPlates(g, x0 + 1, top + 10, x1 - 1, bottom, r);
    const winY = top + 22;
    const winH = big ? 64 : 30;
    clerestory(g, x0 + 12, x1 - 12, winY, winH, r, big, big ? 40 : 52);
    const cog = big && pl.w >= 320;
    wallKit(g, x0, x1, winY + winH + 14, top + 10, bottom, r, !big && pl.w > 260, cog);
    // The band under the eaves.
    outlined(g, fadeV(g, top, top + 10, IRON[1], IRON[2]), () => g.rect(x0 - 1, top, x1 - x0 + 2, 10), 1.4);
    bayRivets(g, x0 + 5, x1 - 3, top + 5, 10, 'rgba(201,162,74,.55)');
    if (cog) {
      g.save();
      g.translate((x0 + x1) / 2, winY + winH + 150);
      g.scale(2.2, 2.2);
      stamp(g, cogSignSprite(0, 0));
      g.restore();
    }
    if (big && !cog) {
      // The furnace behind the wall: a grille low down with its fire showing through.
      const gx = x0 + (x1 - x0) * (0.3 + r() * 0.4);
      const gy = LAVA_Y - 104;
      outlined(g, '#0b0a09', () => g.roundRect(gx - 30, gy, 60, 34, 3), 2);
      const fire = g.createLinearGradient(0, gy, 0, gy + 34);
      fire.addColorStop(0, '#ffcf6a');
      fire.addColorStop(1, '#d9761a');
      g.fillStyle = fire;
      for (let x = gx - 25; x < gx + 25; x += 7) g.fillRect(x, gy + 5, 3.5, 24);
      const glow = g.createRadialGradient(gx, gy + 17, 4, gx, gy + 17, 70);
      glow.addColorStop(0, 'rgba(255,170,70,.3)');
      glow.addColorStop(1, 'rgba(255,170,70,0)');
      g.fillStyle = glow;
      g.fillRect(gx - 70, gy - 53, 140, 140);
    }
    // A downpipe off the gutter, and moonlight on the left edge.
    const dp = x1 - 9;
    g.fillStyle = '#141210';
    g.fillRect(dp - 2.5, top + 10, 5, bottom - top);
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(dp - 2.5, top + 10, 1, bottom - top);
    g.fillStyle = MOON_EDGE;
    g.fillRect(x0, top + 10, 1.4, bottom - top);
  });


// A roof is a deck like the bay's floors inside: tread plate, rivet strips, oil marks, a brass lip, warning chevrons at both ends.
function chevrons(g, x, y, w, h) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = '#141210';
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(201,162,74,.8)';
  for (let px = x - 10; px < x + w + 10; px += 10) {
    g.beginPath();
    g.moveTo(px, y + h);
    g.lineTo(px + 5, y);
    g.lineTo(px + 9, y);
    g.lineTo(px + 4, y + h);
    g.closePath();
    g.fill();
  }
  g.restore();
}
const deckSprite = (pl) =>
  sprite(`srdeck${pl.x},${pl.y},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, 34], (g) => {
    bayPlate(g, pl, seeded(pl.x * 3 + pl.y));
    const thick = bayDeck(pl);
    for (const ex of [pl.x, pl.x + pl.w - 22]) chevrons(g, ex, pl.y + 3, 22, Math.max(4, thick - 6));
  });

// Rusted corrugated tin, bolted to purlins: it's the floor that gives way.
const tinSprite = (pl) =>
  sprite(`srtin${pl.x},${pl.w}`, [pl.x - 4, pl.y - 4, pl.w + 8, 20], (g) => {
    const r = seeded(pl.x * 5 + 3);
    outlined(g, fadeV(g, pl.y, pl.y + 8, '#8e6446', '#4a2e1e'), () => g.rect(pl.x, pl.y, pl.w, 8), 1.6);
    for (let x = pl.x + 2; x < pl.x + pl.w; x += 5) {
      g.fillStyle = 'rgba(255,220,180,.16)';
      g.fillRect(x, pl.y + 1, 1.4, 6);
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(x + 2.5, pl.y + 1, 1.4, 6);
    }
    for (let i = 0; i < pl.w / 14; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(140,60,24,.5)' : 'rgba(40,20,10,.45)';
      g.beginPath();
      g.ellipse(pl.x + r() * pl.w, pl.y + 2 + r() * 5, 2 + r() * 6, 1 + r() * 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#2a1d17';
    for (const x of [pl.x + 6, pl.x + pl.w - 6]) g.fillRect(x - 1, pl.y + 3, 2, 2);
    // The purlin under it.
    g.fillStyle = '#1c1d20';
    g.fillRect(pl.x, pl.y + 8, pl.w, 4);
    g.fillStyle = MOON_EDGE;
    g.fillRect(pl.x, pl.y + 0.5, pl.w, 1);
  });

// The yard under the tin shed: cobbles, a few crates and an anvil-black barrel.
const yardSprite = (pl) =>
  sprite(`sryard${pl.x},${pl.w}`, [pl.x - 4, pl.y - 40, pl.w + 8, LAVA_Y + 46 - pl.y + 40], (g) => {
    const r = seeded(pl.x + 9);
    outlined(g, fadeV(g, pl.y, LAVA_Y + 46, '#2a2724', '#0d0c0b'), () => g.rect(pl.x, pl.y, pl.w, LAVA_Y + 46 - pl.y), 2);
    for (let y = pl.y + 2; y < pl.y + 30; y += 6) {
      for (let x = pl.x + ((y / 6) % 2) * 5; x < pl.x + pl.w - 6; x += 10) {
        g.fillStyle = r() < 0.5 ? '#3a3632' : '#2e2b28';
        g.beginPath();
        g.ellipse(x + 5, y + 2.5, 4.4, 2.4, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.fillStyle = MOON_EDGE;
    g.fillRect(pl.x, pl.y, pl.w, 1.2);
    for (const [cx, s] of [[pl.x + 60, 26], [pl.x + 84, 20], [pl.x + 260, 24]]) {
      outlined(g, fadeV(g, pl.y - s, pl.y, OAK[0], OAK[2]), () => g.rect(cx - s / 2, pl.y - s, s, s), 1.6);
      g.strokeStyle = 'rgba(30,16,6,.6)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cx - s / 2, pl.y - s);
      g.lineTo(cx + s / 2, pl.y);
      g.stroke();
    }
    outlined(g, hfade(g, pl.x + 320, pl.x + 344, IRON[2], IRON[1], IRON[2]), () => g.roundRect(pl.x + 320, pl.y - 30, 24, 30, 3), 1.6);
    g.fillStyle = 'rgba(201,162,74,.6)';
    g.fillRect(pl.x + 320, pl.y - 22, 24, 1.6);
    g.fillRect(pl.x + 320, pl.y - 9, 24, 1.6);
  });

// The tin shed's frame over the yard: columns from the yard up to the purlins, a truss, and the far wall's lit window between.
const shedSprite = (tin, yard) =>
  sprite(`srshed${tin.x}`, [tin.x - 6, tin.y, tin.w + 12, yard.y - tin.y + 2], (g) => {
    const r = seeded(tin.x);
    g.fillStyle = STEEL[2];
    g.fillRect(tin.x, tin.y + 12, tin.w, yard.y - tin.y - 12);
    steelPlates(g, tin.x, tin.y + 12, tin.x + tin.w, yard.y, r);
    clerestory(g, tin.x + 10, tin.x + tin.w - 10, tin.y + 24, 30, r);
    wallKit(g, tin.x, tin.x + tin.w, tin.y + 66, tin.y + 12, yard.y, r);
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    for (let x = tin.x + 6; x <= tin.x + tin.w; x += tin.w / 3) {
      g.moveTo(x, tin.y + 12);
      g.lineTo(x, yard.y);
    }
    g.moveTo(tin.x, tin.y + 40);
    for (let x = tin.x, k = 0; x < tin.x + tin.w; x += 30, k++) g.lineTo(x + 30, tin.y + (k % 2 ? 40 : 14));
    g.stroke();
    g.strokeStyle = '#4a4d50';
    g.lineWidth = 1.6;
    g.stroke();
  });

// His ore belts: rubber over a run of rollers in an iron frame, on lattice legs down into the dark. The cleats move (drawn live).
const BELT_DROP = 34;
const beltSprite = (pl) =>
  sprite(`srbelt${pl.x},${pl.y},${pl.w}`, [pl.x - 10, pl.y - 4, pl.w + 20, LAVA_Y + 46 - pl.y + 4], (g) => {
    g.strokeStyle = '#141518';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = pl.x + 30; x < pl.x + pl.w - 10; x += 110) {
      for (const dx of [-10, 10]) {
        g.moveTo(x + dx, pl.y + 14);
        g.lineTo(x + dx * 1.6, LAVA_Y + 46);
      }
      for (let y = pl.y + 30; y < LAVA_Y; y += 36) {
        g.moveTo(x - 11, y);
        g.lineTo(x + 12, y + 30);
        g.moveTo(x + 11, y);
        g.lineTo(x - 12, y + 30);
      }
    }
    g.stroke();
    // The belt, its end drums, and the side frame with the way it runs picked out in faint gold.
    outlined(g, '#151517', () => g.roundRect(pl.x - 6, pl.y, pl.w + 12, 10, 5), 1.8);
    for (const x of [pl.x - 1, pl.x + pl.w + 1]) outlined(g, IRON[1], () => g.arc(x, pl.y + 5, 5, 0, Math.PI * 2), 1.4);
    outlined(g, fadeV(g, pl.y + 8, pl.y + 16, IRON[0], IRON[2]), () => g.rect(pl.x, pl.y + 8, pl.w, 8), 1.4);
    g.fillStyle = 'rgba(201,162,74,.5)';
    const dir = Math.sign(pl.belt);
    for (let x = pl.x + 20; x < pl.x + pl.w - 14; x += 40) {
      g.beginPath();
      g.moveTo(x - dir * 3, pl.y + 9.5);
      g.lineTo(x + dir * 3, pl.y + 12);
      g.lineTo(x - dir * 3, pl.y + 14.5);
      g.fill();
    }
    g.fillStyle = MOON_EDGE;
    g.fillRect(pl.x, pl.y + 0.5, pl.w, 1);
  });

// The landing outside his shutter: dressed stone flags on a pier that goes down into the canyon.
const quaySprite = (pl) =>
  sprite(`srquay${pl.x},${pl.w}`, [pl.x - 8, pl.y - 4, pl.w + 16, LAVA_Y + 46 - pl.y + 4], (g) => {
    const r = seeded(pl.x + 3);
    outlined(g, fadeV(g, pl.y, LAVA_Y + 46, '#4a4a52', '#121318'), () => {
      g.moveTo(pl.x - 4, pl.y);
      g.lineTo(pl.x + pl.w + 4, pl.y);
      g.lineTo(pl.x + pl.w - 14, LAVA_Y + 46);
      g.lineTo(pl.x + 10, LAVA_Y + 46);
      g.closePath();
    }, 2);
    g.fillStyle = 'rgba(0,0,0,.3)';
    for (let y = pl.y + 14, row = 0; y < LAVA_Y + 40; y += 14, row++) {
      g.fillRect(pl.x, y, pl.w, 1.4);
      for (let x = pl.x + (row % 2) * 20 + 8; x < pl.x + pl.w; x += 40) g.fillRect(x, y - 14, 1.4, 14);
    }
    // The flags on top.
    for (let x = pl.x - 3; x < pl.x + pl.w + 2; x += 30 + Math.floor(r() * 10)) {
      outlined(g, fadeV(g, pl.y - 1, pl.y + 6, '#8a8478', '#55504a'), () => g.rect(x, pl.y - 1, 28, 7), 1.3);
    }
    g.fillStyle = MOON_EDGE;
    g.fillRect(pl.x - 3, pl.y - 0.5, pl.w + 6, 1.2);
  });

// A plank of the bridge: oak slats on the two foot ropes (the ropes are drawn live, unbroken from post to tear).
const ropeBridgeSprite = (pl) =>
  sprite(`bridge${pl.x},${pl.w}`, [pl.x - 4, pl.y - 3, pl.w + 8, 16], (g) => {
    const r = seeded(pl.x * 3 + 77);
    for (let x = pl.x; x < pl.x + pl.w - 3; x += 11) {
      const w = Math.min(9, pl.x + pl.w - x);
      const rot = pl.crumble && r() < 0.5;
      outlined(g, fadeV(g, pl.y, pl.y + 8, rot ? '#6e5a44' : OAK[0], OAK[2]), () => g.rect(x, pl.y + (r() < 0.2 ? 1 : 0), w, 8), 1.4);
      if (rot) {
        g.fillStyle = 'rgba(20,12,4,.55)';
        g.fillRect(x + 2, pl.y + 3, w - 4, 1.2);
      }
    }
    g.fillStyle = 'rgba(255,226,170,.22)';
    g.fillRect(pl.x, pl.y + 1, pl.w, 1);
  });

// An ore bucket hanging still: an iron tub whose rim is the floor. Its hanger up to the cable is drawn with the cable.
const bucketSprite = (pl) =>
  sprite(`bucket${pl.x},${pl.w}`, [pl.x - 4, pl.y - 6, pl.w + 8, 46], (g) => {
    outlined(g, fadeV(g, pl.y, pl.y + 36, IRON[0], IRON[2]), () => {
      g.moveTo(pl.x, pl.y);
      g.lineTo(pl.x + pl.w, pl.y);
      g.lineTo(pl.x + pl.w - 8, pl.y + 36);
      g.lineTo(pl.x + 8, pl.y + 36);
      g.closePath();
    }, 2);
    outlined(g, BRASS[2], () => g.rect(pl.x - 2, pl.y - 2, pl.w + 4, 5), 1.6);
    g.fillStyle = 'rgba(0,0,0,.45)';
    for (let x = pl.x + 10; x < pl.x + pl.w - 6; x += 12) g.fillRect(x, pl.y + 10, 2, 2);
    g.fillStyle = 'rgba(255,214,140,.2)';
    g.fillRect(pl.x + 4, pl.y + 4, pl.w - 8, 1);
  });

// The foundry's long glass roof over its hall: iron glazing bars, the forge light coming up through it.
const glassRoofSprite = (pl) =>
  sprite(`srglass${pl.x},${pl.w}`, [pl.x - 6, pl.y - 4, pl.w + 12, 20], (g) => {
    outlined(g, fadeV(g, pl.y, pl.y + 10, 'rgba(255,214,150,.85)', 'rgba(201,120,44,.9)'), () => g.rect(pl.x, pl.y, pl.w, 10), 1.6);
    g.fillStyle = '#25272a';
    for (let x = pl.x; x <= pl.x + pl.w; x += 24) g.fillRect(x - 1.2, pl.y, 2.4, 10);
    g.fillStyle = 'rgba(255,255,255,.25)';
    for (let x = pl.x + 4; x < pl.x + pl.w; x += 24) g.fillRect(x, pl.y + 2, 6, 1);
    outlined(g, IRON[1], () => g.rect(pl.x - 4, pl.y - 2, pl.w + 8, 3), 1.2);
    outlined(g, IRON[2], () => g.rect(pl.x - 4, pl.y + 10, pl.w + 8, 4), 1.2);
  });

const searchFloor = (road, pl) => {
  const s = road.search;
  if (pl.bucket) return bucketSprite(pl);
  if (pl.plank) return ropeBridgeSprite(pl);
  if (pl.tin) return tinSprite(pl);
  if (pl.yard) return yardSprite(pl);
  if (pl.belt) return beltSprite(pl);
  if (pl.glass) return glassRoofSprite(pl);
  if (pl.x >= s.quay && pl.x < s.quay + 400) return quaySprite(pl);
  return deckSprite(pl);
};

// His machines on the way: a roof vent, a forge stack on his boiler house, the winch house's spark chute, a foundry chimney. Feet at the
// floor (the chute's mouth hangs over its bucket).
const roofVentSprite = () =>
  sprite('srvent', [-16, -20, 32, 22], (g) => {
    outlined(g, fadeV(g, -16, 0, IRON[0], IRON[2]), () => g.roundRect(-12, -14, 24, 14, 2), 1.8);
    outlined(g, IRON[1], () => g.rect(-15, -18, 30, 5), 1.6);
    g.fillStyle = 'rgba(0,0,0,.55)';
    for (const x of [-8, -3, 2, 7]) g.fillRect(x, -11, 2, 9);
    g.fillStyle = BRASS[1];
    g.fillRect(-15, -14, 30, 1.2);
  });
const stackSprite = () =>
  sprite('srstack', [-14, -70, 28, 72], (g) => {
    outlined(g, hfade(g, -9, 9, IRON[2], IRON[0], IRON[2]), () => g.rect(-8, -62, 16, 62), 2);
    outlined(g, BRASS[2], () => g.rect(-11, -68, 22, 7), 1.6);
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let y = -54; y < 0; y += 12) g.fillRect(-8, y, 16, 2);
    g.fillStyle = '#0a0806';
    g.fillRect(-6, -68, 12, 2);
  });
const chimneySprite = () =>
  sprite('srchimney', [-20, -132, 40, 134], (g) => {
    outlined(g, hfade(g, -14, 14, STEEL[2], STEEL[0], STEEL[2]), () => g.rect(-13, -124, 26, 124), 2);
    steelPlates(g, -12, -122, 12, 0, seeded(77));
    for (const y of [-100, -64, -28]) outlined(g, IRON[1], () => g.rect(-15, y, 30, 4), 1.2);
    outlined(g, '#1e1b16', () => g.rect(-17, -132, 34, 9), 1.8);
    g.fillStyle = 'rgba(255,154,58,.75)';
    g.fillRect(-10, -130, 20, 3);
    g.fillStyle = MOON_EDGE;
    g.fillRect(-13, -122, 1.4, 120);
  });
const CHUTE_DROP = 104;
const chuteSprite = () =>
  sprite('srchute', [-16, -CHUTE_DROP - 16, 32, 30], (g) => {
    outlined(g, fadeV(g, -CHUTE_DROP - 12, -CHUTE_DROP + 10, IRON[0], IRON[2]), () => {
      g.moveTo(-12, -CHUTE_DROP - 12);
      g.lineTo(12, -CHUTE_DROP - 12);
      g.lineTo(6, -CHUTE_DROP + 8);
      g.lineTo(-6, -CHUTE_DROP + 8);
      g.closePath();
    }, 2);
    g.fillStyle = '#ffb83a';
    g.fillRect(-4, -CHUTE_DROP + 6, 8, 2);
  });
const steamPuffSprite = () =>
  sprite('srpuff', [-16, -16, 32, 32], (g) => {
    const d = g.createRadialGradient(0, 0, 2, 0, 0, 15);
    d.addColorStop(0, 'rgba(236,232,224,.85)');
    d.addColorStop(1, 'rgba(236,232,224,0)');
    g.fillStyle = d;
    g.fillRect(-16, -16, 32, 32);
  });

// A water tank on legs on his workshop's roof.
const tankSprite = (x, y) =>
  sprite(`srtank${x}`, [x - 34, y - 140, 68, 142], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    for (const s of [-1, 1]) {
      g.moveTo(x + s * 20, y - 74);
      g.lineTo(x + s * 26, y);
    }
    g.moveTo(x - 22, y - 50);
    g.lineTo(x + 25, y - 10);
    g.moveTo(x + 22, y - 50);
    g.lineTo(x - 25, y - 10);
    g.stroke();
    g.strokeStyle = '#4a4d50';
    g.lineWidth = 1.8;
    g.stroke();
    outlined(g, hfade(g, x - 26, x + 26, '#3a2a1e', '#6a4a30', '#2a1d14'), () => g.rect(x - 26, y - 122, 52, 50), 2);
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let sx = x - 20; sx < x + 26; sx += 8) g.fillRect(sx, y - 122, 1.2, 50);
    for (const by of [y - 112, y - 84]) outlined(g, IRON[1], () => g.rect(x - 27, by, 54, 3), 1);
    outlined(g, '#2a2420', () => {
      g.moveTo(x - 30, y - 122);
      g.lineTo(x, y - 138);
      g.lineTo(x + 30, y - 122);
      g.closePath();
    }, 1.8);
    g.fillStyle = MOON_EDGE;
    g.fillRect(x - 26, y - 121, 1.4, 48);
  });

// His sign over the boiler house: a cog in a brass ring.
const cogSignSprite = (x, y) =>
  sprite(`srcog${x}`, [x - 24, y - 24, 48, 48], (g) => {
    outlined(g, BRASS[1], () => {
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const b = a + Math.PI / 10;
        g.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19);
        g.lineTo(x + Math.cos(a + 0.12) * 22, y + Math.sin(a + 0.12) * 22);
        g.lineTo(x + Math.cos(b - 0.12) * 22, y + Math.sin(b - 0.12) * 22);
        g.lineTo(x + Math.cos(b) * 19, y + Math.sin(b) * 19);
      }
      g.closePath();
    }, 1.8);
    outlined(g, STEEL[2], () => g.arc(x, y, 9, 0, Math.PI * 2), 1.6);
    g.fillStyle = BRASS[0];
    g.fillRect(x - 12, y - 18, 8, 1.4);
  });

// Greg's chewed rope toy, dropped mid-bridge.
function paintGregToy(g) {
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 5], ['#c9b390', 3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-9, -3);
    g.quadraticCurveTo(0, -7, 9, -3);
    g.stroke();
  }
  for (const x of [-10, 10]) outlined(g, '#d8261c', () => g.arc(x, -3, 3, 0, Math.PI * 2), 1.2);
}
PROPS.gregtoy = [[-14, -9, 28, 11], paintGregToy];

// Landing, bridge and cableway geometry. The bridge is tied to two iron bollards on the landing's end; its rails run from their tops.
const ANCHOR_X = 3540;
const POST = { x: 3806, top: 372 };
const TORN_X = 5822;
const RAIL_SAG = 26;
const PYLON = { x: 5830, y: 236 };
const WHEEL = { x: 7206, y: 86 };
const cableY = (x) => PYLON.y + ((x - PYLON.x) / (WHEEL.x - PYLON.x)) * (WHEEL.y - PYLON.y);
// A hand rail's height at x, slackening toward the torn end.
const railY = (x, y0) => y0 + RAIL_SAG * ((x - POST.x) / (TORN_X - POST.x)) ** 1.5;

// The bridgehouse: his workshop's big front where it meets the landing (Adrian, Nov 8: bigger, steel, windows only up top). Riveted
// plates, one high row of windows, the bay's kit below it, a stepped gable with his cog in a round light, a chimney, the shutter he went out by (from the other side) with a lamp each
// side, and Greg's bowl. It goes down into the cloud with the landing.
const GATE = { l: 3396, r: 3716, eaves: 150, ridge: 92 };
const gatehouseSprite = () =>
  sprite('srgate', [GATE.l - 16, GATE.ridge - 70, GATE.r - GATE.l + 32, 422 - GATE.ridge + 70], (g) => {
    const r = seeded(3381);
    const mid = (GATE.l + GATE.r) / 2;
    // A chimney off the right of the roof.
    outlined(g, fadeV(g, GATE.ridge - 60, GATE.eaves, STEEL[0], STEEL[2]), () => g.rect(GATE.r - 64, GATE.ridge - 60, 26, GATE.eaves - GATE.ridge + 60), 1.8);
    steelPlates(g, GATE.r - 63, GATE.ridge - 58, GATE.r - 39, GATE.eaves, r);
    outlined(g, '#1e1b16', () => g.rect(GATE.r - 68, GATE.ridge - 66, 34, 8), 1.6);
    // The front: a stepped gable over a wide wall.
    const front = () => {
      g.moveTo(GATE.l, 422);
      g.lineTo(GATE.l, GATE.eaves);
      for (const [dx, y] of [[40, GATE.eaves], [40, GATE.eaves - 18], [80, GATE.eaves - 18], [80, GATE.eaves - 38], [120, GATE.eaves - 38], [120, GATE.ridge]]) g.lineTo(GATE.l + dx, y);
      for (const [dx, y] of [[120, GATE.ridge], [120, GATE.eaves - 38], [80, GATE.eaves - 38], [80, GATE.eaves - 18], [40, GATE.eaves - 18], [40, GATE.eaves]].map(([dx, y]) => [GATE.r - GATE.l - dx, y])) g.lineTo(GATE.l + dx, y);
      g.lineTo(GATE.r, GATE.eaves);
      g.lineTo(GATE.r, 422);
      g.closePath();
    };
    outlined(g, fadeV(g, GATE.ridge, 422, STEEL[0], STEEL[2]), front, 2.2);
    g.save();
    g.beginPath();
    front();
    g.clip();
    steelPlates(g, GATE.l, GATE.ridge, GATE.r, 422, r);
    g.restore();
    // Angle iron along the gable's steps, moonlit.
    g.strokeStyle = '#5a5e64';
    g.lineWidth = 3;
    g.beginPath();
    front();
    g.stroke();
    g.strokeStyle = MOON_EDGE;
    g.lineWidth = 1;
    g.stroke();
    // A storey band, and two storeys of windows either side of the shutter.
    for (const y of [GATE.eaves + 6]) {
      g.fillStyle = '#44484e';
      g.fillRect(GATE.l, y, GATE.r - GATE.l, 4);
      g.fillStyle = 'rgba(200,214,240,.16)';
      g.fillRect(GATE.l, y, GATE.r - GATE.l, 1);
    }
    clerestory(g, GATE.l + 10, GATE.r - 10, GATE.eaves + 22, 30, r);
    wallKit(g, GATE.l, GATE.r, GATE.eaves + 66, GATE.eaves + 10, 420, r);
    // His cog in the gable, and a round window in the middle above the shutter.
    g.save();
    g.translate(mid, GATE.ridge + 34);
    g.scale(1.3, 1.3);
    stamp(g, cogSignSprite(0, 0));
    g.restore();
    g.fillStyle = GLOW[1];
    g.beginPath();
    g.arc(mid, GATE.ridge + 34, 11, 0, Math.PI * 2);
    g.fill();
    // A round light in the gable.
    outlined(g, '#0b0a09', () => g.arc(mid, GATE.ridge + 34, 33, 0, Math.PI * 2), 2);
    // The shutter, set deep in an iron frame, big enough for him and the dog.
    workShutter(g, { x: ANCHOR_X, y: 420, w: 96, h: 128 });
    // Wall lamps by the shutter, lit, with brackets, and their light on the plates.
    for (const x of [ANCHOR_X - 68, ANCHOR_X + 56]) {
      g.strokeStyle = INK;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, 330);
      g.lineTo(x, 318);
      g.lineTo(x + 6, 318);
      g.stroke();
      outlined(g, '#2a2620', () => g.rect(x + 1, 318, 11, 16), 1.4);
      g.fillStyle = GLOW[0];
      g.fillRect(x + 3, 321, 7, 10);
      const pool = g.createRadialGradient(x + 6, 326, 2, x + 6, 326, 56);
      pool.addColorStop(0, 'rgba(255,200,110,.28)');
      pool.addColorStop(1, 'rgba(255,200,110,0)');
      g.fillStyle = pool;
      g.fillRect(x - 50, 270, 112, 112);
    }
    // Greg's bowl by the door.
    outlined(g, '#8a2a1e', () => g.roundRect(ANCHOR_X + 64, 412, 18, 8, 3), 1.4);
    g.fillStyle = '#d8d0c0';
    g.fillRect(ANCHOR_X + 67, 413, 12, 1.4);
  });

// The bollards the bridge is tied to: a near one and a far one, iron, with the ropes' knots on them.
const bollardSprite = () =>
  sprite('srbollard', [POST.x - 14, POST.top - 6, 34, 420 - POST.top + 8], (g) => {
    for (const [dx, far] of [[8, true], [0, false]]) {
      const x = POST.x + dx;
      outlined(g, far ? '#2a2c30' : hfade(g, x - 6, x + 6, IRON[2], IRON[0], IRON[2]), () => g.roundRect(x - 5, POST.top, 10, 420 - POST.top, 3), 1.8);
      outlined(g, far ? '#3a3d42' : IRON[1], () => g.roundRect(x - 7, POST.top - 4, 14, 7, 2), 1.4);
      for (const y of [POST.top + 4, POST.top + 16]) {
        g.fillStyle = far ? '#4a3a26' : '#8a6a44';
        g.fillRect(x - 6, y, 12, 4);
        g.fillStyle = 'rgba(0,0,0,.35)';
        for (let k = -5; k < 6; k += 3) g.fillRect(x + k, y, 1, 4);
      }
    }
  });

// The bridge's foot ropes, unbroken from the bollards to the tear: the planks sit on them, and where planks are missing you see the ropes
// alone, a few broken boards still hanging off them.
const footRopeSprite = (road) =>
  sprite('srfoot', [POST.x - 4, 416, TORN_X - POST.x + 8, 50], (g) => {
    const planks = road.platforms.filter((p) => p.plank && !p.crumble);
    for (const [y, c] of [[424, '#6a5034'], [429, '#8a6a44']]) {
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(POST.x, POST.top + 20);
      g.quadraticCurveTo(POST.x + 10, y, POST.x + 30, y);
      g.lineTo(TORN_X, y);
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = 1.4;
      g.stroke();
    }
    // Broken boards in the gaps.
    const sorted = [...planks].sort((a, b) => a.x - b.x);
    for (let i = 1; i < sorted.length; i++) {
      const a = sorted[i - 1].x + sorted[i - 1].w;
      const b = sorted[i].x;
      if (b - a < 30) continue;
      for (const [x, rot] of [[a + 10, 1.25], [b - 12, -1.4]]) {
        g.save();
        g.translate(x, 429);
        g.rotate(rot);
        outlined(g, fadeV(g, 0, 18, OAK[1], OAK[2]), () => g.rect(-4, 0, 8, 18), 1.2);
        g.restore();
      }
    }
  });

// The cableway: the pylon at the tear, the cable up to the winch house's wheel, and each bucket's hanger.
const cablewaySprite = (road) =>
  sprite('srcable', [PYLON.x - 40, WHEEL.y - 10, WHEEL.x - PYLON.x + 60, LAVA_Y + 30 - WHEEL.y + 10], (g) => {
    const legAt = (s, y) => PYLON.x + s * (8 + 26 * ((y - PYLON.y) / (LAVA_Y + 40 - PYLON.y)));
    for (const [c, w, braces] of [[INK, 9, 6], ['#7d848c', 5, 3]]) {
      g.strokeStyle = c;
      g.lineCap = 'round';
      g.lineWidth = w;
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(legAt(s, LAVA_Y + 40), LAVA_Y + 40);
        g.lineTo(legAt(s, PYLON.y), PYLON.y);
      }
      g.stroke();
      g.lineWidth = braces;
      g.beginPath();
      for (let y = PYLON.y + 14; y < LAVA_Y + 20; y += 40) {
        g.moveTo(legAt(-1, y), y);
        g.lineTo(legAt(1, y + 40), y + 40);
        g.moveTo(legAt(1, y), y);
        g.lineTo(legAt(-1, y + 40), y + 40);
        g.moveTo(legAt(-1, y), y);
        g.lineTo(legAt(1, y), y);
      }
      g.stroke();
    }
    g.lineCap = 'butt';
    g.fillStyle = MOON_EDGE;
    g.beginPath();
    g.moveTo(legAt(-1, LAVA_Y + 40) - 2, LAVA_Y + 40);
    g.lineTo(legAt(-1, PYLON.y) - 2, PYLON.y);
    g.lineTo(legAt(-1, PYLON.y) - 0.6, PYLON.y);
    g.lineTo(legAt(-1, LAVA_Y + 40) - 0.6, LAVA_Y + 40);
    g.fill();
    outlined(g, fadeV(g, PYLON.y - 10, PYLON.y + 4, IRON[0], IRON[2]), () => g.rect(PYLON.x - 18, PYLON.y - 10, 36, 12), 2);
    outlined(g, BRASS[1], () => g.arc(PYLON.x, PYLON.y - 4, 5, 0, Math.PI * 2), 1.4);
    for (const [c, w] of [[INK, 3.4], ['#8a8f96', 1.6]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(PYLON.x, PYLON.y - 2);
      g.lineTo(WHEEL.x, WHEEL.y);
      g.stroke();
    }
    for (const pl of road.platforms) {
      if (!pl.bucket) continue;
      const cx = pl.x + pl.w / 2;
      g.strokeStyle = INK;
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(cx, cableY(cx));
      g.lineTo(cx, pl.y - 18);
      g.moveTo(cx, pl.y - 18);
      g.lineTo(pl.x + 4, pl.y);
      g.moveTo(cx, pl.y - 18);
      g.lineTo(pl.x + pl.w - 4, pl.y);
      g.stroke();
      outlined(g, BRASS[1], () => g.rect(cx - 4, cableY(cx) - 3, 8, 5), 1.2);
    }
  });

// The winch house under its roof, the wheel on its frame, and the chute's arm out over the last buckets.
const winchSprite = (house, chute) =>
  sprite('srwinch', [chute.x - 20, WHEEL.y - 20, house.x + house.w - chute.x + 30, LAVA_Y + 46 - WHEEL.y + 20], (g) => {
    stamp(g, blockSprite(house, false, 0.9));
    g.strokeStyle = '#1c1f24';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(WHEEL.x - 14, house.y);
    g.lineTo(WHEEL.x, WHEEL.y);
    g.lineTo(WHEEL.x + 14, house.y);
    g.stroke();
    outlined(g, BRASS[2], () => g.arc(WHEEL.x, WHEEL.y, 14, 0, Math.PI * 2), 2);
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      g.moveTo(WHEEL.x, WHEEL.y);
      g.lineTo(WHEEL.x + Math.cos(k) * 13, WHEEL.y + Math.sin(k) * 13);
    }
    g.stroke();
    outlined(g, IRON[2], () => g.arc(WHEEL.x, WHEEL.y, 4, 0, Math.PI * 2), 1.4);
    const y = chute.y - CHUTE_DROP - 14;
    outlined(g, fadeV(g, y - 6, y + 6, IRON[0], IRON[2]), () => g.rect(chute.x - 12, y - 6, house.x - chute.x + 16, 12), 1.8);
  });

// Where each roof's kit stands: clear of its ends and its machines. Masts carry a beacon that blinks (drawn live).
const kits = new WeakMap();
const roofKit = (road) => kits.get(road) ?? kits.set(road, roofKitOf(road)).get(road);
const roofKitOf = (road) =>
  road.platforms.flatMap((pl) => {
    if (pl.ledge || pl.bucket || pl.plank || pl.tin || pl.belt || pl.yard || pl.sky || pl.glass || pl.w < 160) return [];
    if (pl.x < HALL_END || (pl.x >= road.search.quay && pl.x < road.search.bridge)) return [];
    const r = seeded(pl.x * 11 + 5);
    const busy = (x) => road.blasts.some((b) => Math.abs(b.x - x) < 50) || (pl.x < 1200 && Math.abs(x - 1060) < 50) || Math.abs(x - road.goal.x) < 80;
    const out = [];
    for (let x = pl.x + 40 + r() * 40; x < pl.x + pl.w - 40; x += 90 + r() * 90) {
      if (busy(x)) continue;
      out.push({ x, y: pl.y, k: ['fan', 'hood', 'mast'][Math.floor(r() * 3)] });
    }
    return out;
  });
const roofKitSprite = (k) =>
  sprite(`srkit${k}`, [-24, -72, 48, 74], (g) => {
    if (k === 'fan') {
      outlined(g, fadeV(g, -18, 0, IRON[0], IRON[2]), () => g.roundRect(-12, -16, 24, 16, 2), 1.6);
      outlined(g, '#2a2c30', () => g.ellipse(0, -16, 13, 5, 0, Math.PI, 0), 1.6);
      g.fillStyle = 'rgba(0,0,0,.5)';
      for (let y = -12; y < -2; y += 3) g.fillRect(-9, y, 18, 1.2);
    } else if (k === 'hood') {
      outlined(g, '#1b1d21', () => {
        g.moveTo(-20, 0);
        g.lineTo(-14, -14);
        g.lineTo(14, -14);
        g.lineTo(20, 0);
        g.closePath();
      }, 1.6);
      g.fillStyle = fadeV(g, -12, 0, GLOW[0], GLOW[2]);
      g.fillRect(-13, -11, 26, 9);
      g.fillStyle = '#0d0c0a';
      for (const x of [-6.5, 0, 6.5]) g.fillRect(x - 0.8, -11, 1.6, 9);
    } else {
      g.strokeStyle = INK;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -62);
      g.moveTo(-8, 0);
      g.lineTo(0, -30);
      g.lineTo(8, 0);
      g.stroke();
      g.strokeStyle = '#5a5e64';
      g.lineWidth = 1.4;
      g.stroke();
      outlined(g, '#2a2620', () => g.rect(-4, -70, 8, 8), 1.4);
    }
  });

// The still parts drawn behind the floors.
function drawSearchBack(g, road, view, l, right) {
  const s = road.search;
  if (l < HALL_END + 140) {
    stamp(g, workHallSprite(view));
    stamp(g, workWorldSprite());
  }
  // His works: a building under each roof, the tin shed's frame over the yard, a tank, his sign, the kit on the roofs.
  const tins = road.platforms.filter((p) => p.tin);
  const yard = road.platforms.find((p) => p.yard);
  for (const pl of road.platforms) {
    if (pl.ledge || pl.x + pl.w < l - 20 || pl.x > right + 20) continue;
    if (pl.x >= HALL_END && pl.x < s.quay && !pl.tin && !pl.belt && !pl.yard) stamp(g, blockSprite(pl));
    if (pl.x >= s.foundry) stamp(g, blockSprite(pl, true));
  }
  if (tins.length && yard && tins[0].x - 20 < right && yard.x + yard.w > l) {
    stamp(g, shedSprite({ x: tins[0].x, y: tins[0].y, w: tins[tins.length - 1].x + tins[tins.length - 1].w - tins[0].x }, yard));
  }
  if (l < 1200 && right > 980) stamp(g, tankSprite(1060, 195));
  for (const k of roofKit(road)) if (k.x > l - 30 && k.x < right + 30) stamp(g, roofKitSprite(k.k), k.x, k.y);
  const boiler = road.blasts.find((b) => b.k === 'stack');
  if (boiler && boiler.x - 140 < right && boiler.x + 140 > l) stamp(g, cogSignSprite(boiler.x - 60, boiler.y + 40));
  // The landing: his workshop's front, the bollards the bridge is tied to, and the foot ropes out to the tear.
  if (ANCHOR_X + 140 > l && ANCHOR_X - 140 < right) stamp(g, gatehouseSprite());
  if (POST.x - 20 < right && TORN_X > l) {
    stamp(g, footRopeSprite(road));
    stamp(g, bollardSprite());
  }
  if (right > PYLON.x - 60 && l < WHEEL.x + 80) stamp(g, cablewaySprite(road));
  const house = road.platforms.find((p) => !p.bucket && p.x > s.bridge && p.x < s.foundry);
  const chute = road.blasts.find((b) => b.k === 'chute');
  if (house && chute && house.x + house.w > l && chute.x - 40 < right) stamp(g, winchSprite(house, chute));
  for (const b of road.blasts) {
    if (b.x < l - 40 || b.x > right + 40) continue;
    stamp(g, b.k === 'vent' ? roofVentSprite() : b.k === 'stack' ? stackSprite() : b.k === 'flare' ? chimneySprite() : chuteSprite(), b.x, b.y);
  }
}

// What moves, drawn over the floors: tin and rotten planks as they give, the belts' cleats, the bridge's rails swaying (and fluttering in a
// gust), its torn end, smoke leaking from the shutter, the skylight, and each machine's warning and blast.
function drawSearchLive(g, road, camp, l, right, tick, mix, now) {
  const gust = road.gusts;
  const gu = gust ? (tick % gust.every) + mix : 0;
  const blowing = gust && gu >= gust.warn && gu < gust.warn + gust.on;
  const flutter = gust && gu < gust.warn + gust.on ? (blowing ? 1 : 0.5) : 0;
  // Floors that give: shaking and sagging as they go, gone once they've dropped, back when they mend.
  let i = -1;
  for (const pl of road.platforms) {
    if (!pl.crumble) continue;
    i++;
    if (pl.x + pl.w < l || pl.x > right) continue;
    const st = camp?.cr?.[i] ?? 0;
    if (st < 0) continue;
    const u = st / CRUMBLE_STEPS;
    stamp(g, pl.tin ? tinSprite(pl) : ropeBridgeSprite(pl), Math.sin(now * 0.09) * 1.8 * u, u * u * (pl.tin ? 7 : 4));
  }
  // The belts' cleats, running the way the belt goes.
  for (const pl of road.platforms) {
    if (!pl.belt || pl.x + pl.w < l || pl.x > right) continue;
    const off = (((tick + mix) * pl.belt) % 18 + 18) % 18;
    g.fillStyle = '#3a3a3e';
    for (let x = pl.x - 4 + off; x < pl.x + pl.w + 4; x += 18) g.fillRect(x, pl.y + 1, 3, 3);
  }
  // The rails: two hand ropes from the bollards' tops, hangers down to the foot ropes, gone at the tear.
  if (POST.x < right && TORN_X > l) {
    const from = Math.max(POST.x, l - 20);
    const to = Math.min(TORN_X, right + 20);
    for (const [y0, c] of [[POST.top + 4, '#8a6a44'], [POST.top + 16, '#6a5034']]) {
      g.strokeStyle = INK;
      g.lineWidth = 3.4;
      g.beginPath();
      for (let x = from; x <= to + 29; x += 30) {
        const xx = Math.min(x, to);
        const y = railY(xx, y0) + Math.sin(now / 900 + xx / 300) * (1 + flutter * 3) * Math.min(1, (xx - POST.x) / 80);
        if (x === from) g.moveTo(xx, y);
        else g.lineTo(xx, y);
      }
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = 1.6;
      g.stroke();
    }
    g.strokeStyle = 'rgba(138,106,68,.8)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let x = Math.ceil((from - POST.x) / 40) * 40 + POST.x + 40; x < to; x += 40) {
      g.moveTo(x, railY(x, POST.top + 16));
      g.lineTo(x, 424);
    }
    g.stroke();
  }
  // The torn third: ropes and a few planks hanging down into the canyon, swinging.
  if (TORN_X + 120 > l && TORN_X - 40 < right) {
    const sway = Math.sin(now / 1100) * 6 + flutter * Math.sin(now / 160) * 3;
    for (const [y0, dx] of [[railY(TORN_X, POST.top + 4), 0], [426, 10]]) {
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(TORN_X + dx, y0);
      g.quadraticCurveTo(TORN_X + 40 + dx, 460, TORN_X + 26 + dx + sway, LAVA_Y + 10);
      g.stroke();
      g.strokeStyle = '#8a6a44';
      g.lineWidth = 1.4;
      g.stroke();
    }
    for (let k = 0; k < 4; k++) {
      const u = 0.25 + k * 0.18;
      g.save();
      g.translate(TORN_X + 50 * u + sway * u, 420 + (LAVA_Y - 420) * u);
      g.rotate(1.2 + Math.sin(now / 700 + k) * 0.15);
      outlined(g, OAK[1], () => g.rect(-4, -8, 8, 16), 1.2);
      g.restore();
    }
  }
  // A thread of smoke still leaking out under the shutter.
  if (ANCHOR_X + 60 > l && ANCHOR_X - 60 < right) {
    for (let k = 0; k < 4; k++) {
      const u = (now / 2600 + k / 4) % 1;
      g.globalAlpha = 0.35 * (1 - u);
      stamp(g, steamPuffSprite(), ANCHOR_X + 6 + u * 30, 418 - u * 90);
    }
    g.globalAlpha = 1;
  }
  for (const [i, k] of roofKit(road).entries()) {
    if (k.k !== 'mast' || k.x < l - 20 || k.x > right + 20) continue;
    const on = (now / 1400 + i * 0.37) % 1 < 0.5;
    g.fillStyle = on ? '#ffcf6a' : '#5a3a18';
    g.fillRect(k.x - 2.5, k.y - 68, 5, 4);
    if (on) {
      g.fillStyle = 'rgba(255,207,106,.18)';
      g.beginPath();
      g.arc(k.x, k.y - 66, 9, 0, Math.PI * 2);
      g.fill();
    }
  }
  drawSkylight(g, road, camp, l, right, now);
  // Each machine: a leak while it warns, then the blast.
  for (const b of road.blasts) {
    if (b.x < l - 60 || b.x > right + 60) continue;
    const u = ((tick + b.at) % b.every) + mix;
    const warn = u < b.warn;
    const on = u >= b.warn && u < b.warn + b.on;
    const k = on ? (u - b.warn) / b.on : 0;
    if (b.k === 'chute') {
      const mouth = b.y - CHUTE_DROP + 8;
      if (warn && u > b.warn - 12) {
        g.fillStyle = '#ffb83a';
        for (let i = 0; i < 3; i++) g.fillRect(b.x - 3 + ((tick * 7 + i * 5) % 7), mouth + ((tick * 3 + i * 11) % 18), 1.6, 1.6);
      }
      if (on) {
        for (let i = 0; i < 26; i++) {
          const s = ((i * 37 + tick * 13) % 100) / 100;
          g.fillStyle = s < 0.5 ? '#fff4d4' : '#ffb32e';
          g.fillRect(b.x - b.w + ((i * 53) % (b.w * 2)), mouth + s * (b.y - mouth), 2, 2);
        }
      }
      continue;
    }
    if (b.k === 'vent') {
      // A vent: wisps and a rattle while it builds, then a column of steam straight up, tall enough to ride.
      const mouth = b.y - 18;
      if (warn && u > b.warn * 0.35) {
        g.globalAlpha = 0.25 + 0.4 * (u / b.warn);
        for (let i = 0; i < 2; i++) stamp(g, steamPuffSprite(), b.x + Math.sin(now / 70 + i * 3) * 4, mouth - 4 - ((u * 3 + i * 9) % 18));
        g.globalAlpha = 1;
      }
      const after = u - b.warn;
      if (after >= 0 && after < b.on + 14) {
        const fade = 1 - Math.max(0, after - b.on) / 14;
        for (let i = 0; i < 9; i++) {
          const s = (i / 9 + after / 12) % 1;
          g.globalAlpha = 0.8 * (1 - s) * fade;
          const size = 0.7 + s * 1.3;
          g.save();
          g.translate(b.x + Math.sin(i * 2.3) * 5 * s, mouth - s * 200);
          g.scale(size, size * 1.3);
          stamp(g, steamPuffSprite());
          g.restore();
        }
        g.globalAlpha = 1;
      }
      continue;
    }
    const mouth = b.y - (b.k === 'flare' ? 130 : 68);
    if (warn && u > b.warn * 0.4) {
      g.globalAlpha = 0.5;
      stamp(g, steamPuffSprite(), b.x + Math.sin(now / 90) * 2, mouth - 6 - (u % 8));
      g.globalAlpha = 1;
    }
    if (!on) continue;
    if (b.k === 'flare') {
      for (let i = 0; i < 6; i++) {
        const s = (i / 6 + k) % 1;
        g.globalAlpha = 1 - s;
        g.fillStyle = i % 2 ? '#ffe28a' : '#ff9a2e';
        g.beginPath();
        g.arc(b.x + Math.sin(i * 2.1 + now / 80) * 6, mouth - s * 50, 9 * (1 - s) + 3, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#ffb32e';
      for (let i = 0; i < 12; i++) g.fillRect(b.x - b.w + ((i * 29 + tick * 5) % (b.w * 2)), mouth + ((i * 41 + tick * 9) % (b.y - mouth)), 1.8, 1.8);
      continue;
    }
    for (let i = 0; i < 7; i++) {
      const s = (i / 7 + k) % 1;
      g.globalAlpha = 0.85 * (1 - s);
      const size = 0.8 + s * 1.6;
      g.save();
      g.translate(b.x + Math.sin(i * 1.7) * 6 * s, mouth - s * 120);
      g.scale(size, size);
      stamp(g, steamPuffSprite());
      g.restore();
    }
    g.globalAlpha = 1;
  }
  // The wind: streaks racing back the way you came while it blows.
  if (blowing) {
    const k = (gu - gust.warn) / gust.on;
    const strength = Math.min(1, k * 5, (1 - k) * 4);
    const span = right - l + 300;
    for (let i = 0; i < 9; i++) {
      const x = right + 100 - ((i * 211 + gu * 34) % span);
      if (x < gust.from - 200 || x > gust.to + 200) continue;
      g.globalAlpha = strength * (0.5 + (i % 3) * 0.2);
      stamp(g, windSprite(), x, 250 + ((i * 47) % 190));
    }
    g.globalAlpha = strength * 0.8;
    g.fillStyle = '#b8a888';
    for (let i = 0; i < 16; i++) {
      const x = right + 50 - ((i * 157 + gu * 22) % span);
      g.fillRect(x, 330 + ((i * 29) % 100) + Math.sin(gu / 4 + i) * 4, 1.6, 1.6);
    }
    g.globalAlpha = 1;
  }
}

// The skylight over the bay, the way in: its forge glow, then, when you stamp, cracks spreading from your feet,
// the glass bowing, and the hole once it goes (`dp` counts the steps since you stopped on it, campaign.js DROP_HOP / dropShake).
function drawSkylight(g, road, camp, l, right, now) {
  const pl = road.platforms.find((p) => p.sky);
  if (!pl || pl.x + pl.w < l || pl.x > right) return;
  const dp = camp?.dp ?? 0;
  const broke = dp >= road.dropShake;
  const cracked = Math.max(0, dp - DROP_HOP - 16) / (road.dropShake - DROP_HOP - 16);
  const cx = pl.x + pl.w / 2;
  const shake = broke ? 0 : Math.sin(now * 0.11) * 1.6 * Math.min(1, cracked);
  // The frame and the curb it stands on.
  g.fillStyle = IRON[2];
  g.fillRect(pl.x - 4, pl.y - 1, pl.w + 8, 14);
  if (broke) {
    g.fillStyle = '#2a1a0c';
    g.fillRect(pl.x, pl.y, pl.w, 10);
    g.fillStyle = 'rgba(255,200,110,.5)';
    g.fillRect(pl.x + 4, pl.y + 2, pl.w - 8, 8);
    g.fillStyle = 'rgba(200,214,232,.75)';
    for (const [x, d] of [[4, 6], [16, 4], [pl.w - 22, 5], [pl.w - 10, 7]]) {
      g.beginPath();
      g.moveTo(pl.x + x, pl.y);
      g.lineTo(pl.x + x + 3, pl.y + d);
      g.lineTo(pl.x + x + 6, pl.y);
      g.fill();
    }
    return;
  }
  // The glass, lit from the bay.
  g.fillStyle = '#ffcf6a';
  g.fillRect(pl.x + shake, pl.y, pl.w, 10);
  g.fillStyle = '#25272a';
  for (const x of [0, pl.w / 3, (pl.w * 2) / 3, pl.w]) g.fillRect(pl.x + x - 1.2 + shake, pl.y, 2.4, 10);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(pl.x + 4 + shake, pl.y + 2, 10, 1);
  // Its warm light up into the night.
  g.fillStyle = 'rgba(255,200,110,.07)';
  g.beginPath();
  g.moveTo(pl.x, pl.y);
  g.lineTo(pl.x - 26, pl.y - 120);
  g.lineTo(pl.x + pl.w + 26, pl.y - 120);
  g.lineTo(pl.x + pl.w, pl.y);
  g.fill();
  if (!cracked) return;
  // Cracks running out from where you came down.
  g.strokeStyle = 'rgba(255,255,255,.9)';
  g.lineWidth = 1.1;
  g.beginPath();
  const reach = Math.min(1, cracked) * 40;
  for (const [dx, dy] of [[-1, 0.2], [1, 0.1], [-0.6, 0.8], [0.7, 0.9], [0.2, 1]]) {
    g.moveTo(cx + shake, pl.y + 3);
    g.lineTo(cx + shake + dx * reach * 0.5, pl.y + 3 + dy * 3);
    g.lineTo(cx + shake + dx * reach, pl.y + 2 + dy * 6);
  }
  g.stroke();
}

// One gust streak, fading in and out along its length.
const windSprite = () =>
  sprite('srwind', [0, -1, 90, 2], (g) => {
    const d = g.createLinearGradient(0, 0, 90, 0);
    d.addColorStop(0, 'rgba(214,224,240,0)');
    d.addColorStop(0.5, 'rgba(214,224,240,.4)');
    d.addColorStop(1, 'rgba(214,224,240,0)');
    g.fillStyle = d;
    g.fillRect(0, -1, 90, 2);
  });
