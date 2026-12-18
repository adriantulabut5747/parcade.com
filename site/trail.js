// The campaign map: one long painted world you drag sideways, with a road through every stop.
// The world is a canvas under plain buttons, so scrolling is the browser's own and costs nothing per frame.
import { CLOTHES, CREAM, GOLD, INK, LOCKED_SLOT, SLOTS, WEAR0, clothesIcon, getWear, setWear } from './heroes.js';
import { BOSS_INFO, REGIONS, ROSTER, STOPS, canPlay, isDev, medalOf, medalPoints, medalRoad, ownedGear, ownsCloth, rankOf, unlockedHeroes } from './campaign.js';
import { board, cardsMissing, myFriends, myMail, myName, news as liveNews, onAccountChange, openStartCard, signedIn } from './account.js';
import { createCard, isOnline, seenText } from './playercard.js';
import { NEWS } from './news.js';
import { BOSS_SETS, DIFFICULTIES, RUNES, bossSetOf, pieceTier, chestsFound, levelIn, ownsRune, runeOf } from './campaign.js';
import { INFO, levelled, statsAt } from './gearinfo.js';
import { createPreview } from './gearpreview.js';
import { runeIcon } from './runes.js';
import { LIVES, MAFIA, MAPS, SNIPER } from './sim.js';
import { GEAR, gearIcon, lockIcon } from './gear.js';
import { KIT } from './art.js';
import { mechPortrait } from './mech.js';
import { cardFlip, drawStance, fillBossCard, idleYou, rankLine } from './bosscard.js';
import { PARKER } from './parker.js';
import { drawShopCard } from './shopcard.js';
import { paintEventCard } from './rosewindow.js';
import { runBackRoom } from './backroom.js';
import { frameEl, frameOf } from './frames.js';

const WORLD_H = 620;
function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

// The Hit List (Dec 8, Adrian): one card per area in a row you scroll sideways, grouped by region, a side quest's card after its stop.
function layout() {
  const nodes = [];
  const spans = [];
  let at = 0;
  for (const region of REGIONS) {
    const first = nodes.length;
    for (const s of region.stops) nodes.push({ kind: s.kind, i: at++, region });
    spans.push({ region, first, last: nodes.length - 1 });
  }
  // Side quests (Nov 27, Adrian: a branch off the road): the stop whose road has a hidden `then`.
  const sides = nodes.filter((n) => STOPS[n.i].road?.then?.hidden).map((n) => ({ kind: 'side', i: n.i, of: n, region: n.region, name: STOPS[n.i].road.then.name }));
  return { nodes, spans, sides };
}

// ---------- Painting the regions ----------

function band(g, x0, x1, stops) {
  const fill = g.createLinearGradient(0, 0, 0, WORLD_H);
  stops.forEach((c, i) => fill.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = fill;
  g.fillRect(x0, 0, x1 - x0, WORLD_H);
}

function ridge(g, r, x0, x1, base, height, step, color, sharp = true) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x0, WORLD_H);
  g.lineTo(x0, base);
  for (let x = x0; x < x1; ) {
    const across = step * (0.6 + r() * 0.8);
    const up = height * (0.5 + r() * 0.6);
    if (sharp) {
      g.lineTo(x + across / 2, base - up);
      g.lineTo(x + across, base - up * 0.15);
    } else g.quadraticCurveTo(x + across / 2, base - up, x + across, base - up * 0.2);
    x += across;
  }
  g.lineTo(x1, base);
  g.lineTo(x1, WORLD_H);
  g.closePath();
  g.fill();
}

function disc(g, x, y, radius, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
}

// A broad mossy tree: trunk, clumps of leaves lit from above, vines hanging off it.
function broadleaf(g, r, x, base, h) {
  g.fillStyle = '#0b1a12';
  g.beginPath();
  g.moveTo(x - 6, base);
  g.quadraticCurveTo(x - 2, base - h * 0.4, x - 3, base - h * 0.62);
  g.lineTo(x + 3, base - h * 0.62);
  g.quadraticCurveTo(x + 2, base - h * 0.4, x + 6, base);
  g.closePath();
  g.fill();
  const cy = base - h * 0.72;
  const blobs = [];
  for (let i = 0; i < 7; i++) blobs.push([x + (r() - 0.5) * h * 0.62, cy + (r() - 0.5) * h * 0.3, h * (0.13 + r() * 0.08)]);
  for (const [bx, by, br] of blobs) disc(g, bx, by, br, '#10301f');
  for (const [bx, by, br] of blobs) disc(g, bx + br * 0.15, by - br * 0.3, br * 0.62, '#1f5134');
  for (const [bx, by, br] of blobs) disc(g, bx + br * 0.25, by - br * 0.5, br * 0.28, '#3e7a4c');
  g.strokeStyle = '#173a26';
  g.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const vx = x + (r() - 0.5) * h * 0.5;
    const top = cy + h * 0.08;
    g.beginPath();
    g.moveTo(vx, top);
    g.quadraticCurveTo(vx + 4, top + 20, vx - 1, top + 26 + r() * 40);
    g.stroke();
  }
}

// Bourbon's idol: a block of old stone with his two horns, moss on top.
function idol(g, x, base) {
  g.fillStyle = '#4c5650';
  g.fillRect(x - 11, base - 34, 22, 34);
  g.fillStyle = '#323b36';
  g.fillRect(x + 3, base - 34, 8, 34);
  g.strokeStyle = '#6b746a';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 8, base - 32);
  g.quadraticCurveTo(x - 22, base - 40, x - 18, base - 56);
  g.moveTo(x + 8, base - 32);
  g.quadraticCurveTo(x + 22, base - 40, x + 18, base - 56);
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = '#3f7a48';
  g.fillRect(x - 12, base - 36, 24, 4);
  disc(g, x - 4, base - 22, 2, '#1a1f1c');
  disc(g, x + 5, base - 22, 2, '#1a1f1c');
}

// A bat, wings up.
function bat(g, x, y, s, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x - 4 * s, y - 5 * s, x - 10 * s, y - 3 * s);
  g.quadraticCurveTo(x - 7 * s, y - 1 * s, x - 6 * s, y + 2 * s);
  g.quadraticCurveTo(x - 3 * s, y, x, y + 2 * s);
  g.quadraticCurveTo(x + 3 * s, y, x + 6 * s, y + 2 * s);
  g.quadraticCurveTo(x + 7 * s, y - 1 * s, x + 10 * s, y - 3 * s);
  g.quadraticCurveTo(x + 4 * s, y - 5 * s, x, y);
  g.fill();
}

// Stars in the top of a night sky: many faint, a few bright with a cross of light.
function stars(g, r, x0, x1, bottom, count) {
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = r() * bottom * (0.4 + r() * 0.6);
    const big = r() < 0.08;
    g.fillStyle = big ? 'rgba(255,246,220,.95)' : `rgba(236,232,214,${0.3 + r() * 0.5})`;
    g.fillRect(x, y, big ? 2 : 1.2, big ? 2 : 1.2);
    if (big) {
      g.fillStyle = 'rgba(255,246,220,.35)';
      g.fillRect(x - 3, y + 0.5, 8, 1);
      g.fillRect(x + 0.5, y - 3, 1, 8);
    }
  }
}

// A moon with a soft halo and faint seas.
function moon(g, x, y, rad, halo) {
  const h = g.createRadialGradient(x, y, rad, x, y, rad * halo);
  h.addColorStop(0, 'rgba(240,232,200,.32)');
  h.addColorStop(1, 'rgba(240,232,200,0)');
  g.fillStyle = h;
  g.fillRect(x - rad * halo, y - rad * halo, rad * halo * 2, rad * halo * 2);
  disc(g, x, y, rad, '#efe7c8');
  disc(g, x - rad * 0.3, y - rad * 0.2, rad * 0.22, 'rgba(170,160,130,.35)');
  disc(g, x + rad * 0.25, y + rad * 0.3, rad * 0.3, 'rgba(170,160,130,.28)');
  disc(g, x + rad * 0.35, y - rad * 0.35, rad * 0.12, 'rgba(170,160,130,.3)');
}

// A gear: square teeth, a hollow ring with six spokes, a brass pin, lit along the top.
function gear(g, cx, cy, rad, turn) {
  const teeth = Math.round(rad / 7);
  g.fillStyle = '#2b2117';
  g.beginPath();
  for (let k = 0; k < teeth * 4; k++) {
    const a = turn + (k / (teeth * 4)) * Math.PI * 2;
    const rr = k % 4 < 2 ? rad : rad * 0.85;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  disc(g, cx, cy, rad * 0.64, '#0c0906');
  g.strokeStyle = '#2b2117';
  g.lineWidth = rad * 0.12;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = turn + (k * Math.PI) / 3;
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * rad * 0.64, cy + Math.sin(a) * rad * 0.64);
  }
  g.stroke();
  g.strokeStyle = 'rgba(214,160,86,.35)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, rad * 0.8, -Math.PI * 0.85, -Math.PI * 0.15);
  g.stroke();
  disc(g, cx, cy, rad * 0.18, '#3a2c1d');
  disc(g, cx, cy, rad * 0.07, '#b8873a');
}

// A tower: a body with a cone roof, lit windows, and a thin rim of moonlight on the moon's side (side: -1 left, 1 right).
function tower(g, x, base, w, top, roof, body, rim, windows, side = -1) {
  g.fillStyle = body;
  g.fillRect(x - w / 2, top, w, base - top);
  g.fillStyle = rim;
  g.fillRect(side > 0 ? x + w / 2 - 2 : x - w / 2, top, 2, base - top);
  g.fillStyle = '#05070c';
  g.beginPath();
  g.moveTo(x - w / 2 - 5, top + 1);
  g.lineTo(x, top - roof);
  g.lineTo(x + w / 2 + 5, top + 1);
  g.closePath();
  g.fill();
  g.strokeStyle = rim;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x + side * (w / 2 + 5), top + 1);
  g.lineTo(x, top - roof);
  g.stroke();
  for (const [wy, lit] of windows) arch(g, x, wy, Math.max(3, w * 0.14), 9, lit);
}

// A lit arched window with a small warm glow, or a dark one.
function arch(g, x, y, w, h, lit) {
  if (lit) disc(g, x, y + h * 0.4, w * 2.6, 'rgba(255,190,90,.12)');
  g.fillStyle = lit ? '#ffcf6a' : '#0a0e16';
  g.beginPath();
  g.moveTo(x - w / 2, y + h);
  g.lineTo(x - w / 2, y + w / 2);
  g.arc(x, y + w / 2, w / 2, Math.PI, 0);
  g.lineTo(x + w / 2, y + h);
  g.closePath();
  g.fill();
}

// Battlements along the top of a wall.
function merlons(g, x0, x1, y, color) {
  g.fillStyle = color;
  for (let x = x0; x < x1 - 4; x += 10) g.fillRect(x, y - 6, 6, 6);
}

const SCENES = {
  // The mountains at first light, the same as the arena: dark rock, snow, and the sun low in a gap.
  peak(g, r, x0, x1) {
    band(g, x0, x1, ['#0d1a2e', '#2b4664', '#c2905a', '#ffd387', '#ffedc8']);
    const cx = x0 + (x1 - x0) * 0.62;
    disc(g, cx, 300, 92, 'rgba(255,233,170,.35)');
    disc(g, cx, 300, 44, '#fffbe8');
    // The same snowy peaks as the arena, carried on into the wood next door.
    for (let x = x0 - 100; x < x1; x += 120 + r() * 90) KIT.peak(g, r, x, 410, 190 + r() * 90, 170 + r() * 90, cx, '#d9c3a2', '#7f8a99', '#fff3da');
    g.fillStyle = 'rgba(255,226,180,.18)';
    g.fillRect(x0, 300, x1 - x0, 110);
    ridge(g, r, x0, x1, 440, 150, 90, '#4e5c6e');
    ridge(g, r, x0, x1, 490, 130, 120, '#1c2532');
    g.fillStyle = 'rgba(255,240,210,.9)';
    for (let x = x0; x < x1; x += 30 + r() * 30) disc(g, x, 505 + r() * 24, 22 + r() * 18, r() < 0.5 ? '#fff0d0' : '#f2d2a4');
  },
  // Emman's pine slopes under the pass's peaks (morning, fog, deer), turning into Bourbon's mossy grove at the far end (Nov 7, Adrian: green, like the real places, no tree taller than the mountains).
  wood(g, r, x0, x1) {
    const w = x1 - x0;
    band(g, x0, x1, ['#0d1a2e', '#264654', '#7aa197', '#e2d9a8', '#a9bb8c']);
    const sunX = x0 + w * 0.22;
    const glow = g.createRadialGradient(sunX, 230, 6, sunX, 230, 300);
    glow.addColorStop(0, 'rgba(255,244,206,.75)');
    glow.addColorStop(0.3, 'rgba(255,236,180,.22)');
    glow.addColorStop(1, 'rgba(255,236,180,0)');
    g.fillStyle = glow;
    g.fillRect(x0, 0, w, WORLD_H);
    // The pass's peaks, further off now and pale with distance. Everything below stays well under them.
    for (let x = x0 - 120; x < x1; x += 140 + r() * 110) KIT.peak(g, r, x, 360, 220 + r() * 120, 170 + r() * 80, sunX, '#c9d3cf', '#8fa1a6', '#f5f6ef');
    g.fillStyle = 'rgba(214,226,206,.42)';
    g.fillRect(x0, 270, w, 100);
    for (let i = 0; i < w / 260; i++) KIT.hawk(g, x0 + r() * w, 150 + r() * 60, 0.5 + r() * 0.3, 'rgba(30,44,46,.7)');
    // Forest over forest down the slopes, each row nearer and darker, fog lying between.
    const fog = (y, a) => {
      g.fillStyle = `rgba(230,236,214,${a})`;
      for (let x = x0 - 60; x < x1; x += 150) {
        g.beginPath();
        g.ellipse(x + r() * 80, y + r() * 10, 130, 11, 0, 0, Math.PI * 2);
        g.fill();
      }
    };
    KIT.pineLine(g, r, x0, w, 372, 46, 11, '#7b9a8e');
    fog(372, 0.34);
    KIT.pineLine(g, r, x0, w, 400, 62, 14, '#557a6d');
    // Meadows catching the sun, with deer and a bull elk.
    for (let x = x0 + 60 + r() * 80; x < x0 + w * 0.6; x += 230 + r() * 120) {
      const mw = 60 + r() * 40;
      g.fillStyle = '#9fae76';
      g.beginPath();
      g.ellipse(x, 402, mw, 8, 0, Math.PI, 0);
      g.fill();
      KIT.deer(g, x - mw * 0.35, 402, 0.38, 1, false, '#3b4a36', false);
      KIT.deer(g, x + mw * 0.15, 402, 0.36, -1, true, '#3b4a36', false);
      if (r() < 0.6) KIT.deer(g, x + mw * 0.55, 402, 0.44, -1, true, '#2e3a2c', true);
    }
    fog(410, 0.28);
    KIT.pineLine(g, r, x0, w, 444, 84, 19, '#33584b');
    // Light through the trees from the sun's side.
    for (let x = x0 + r() * 80; x < x1; x += 120 + r() * 120) {
      g.fillStyle = 'rgba(255,246,206,.07)';
      g.beginPath();
      g.moveTo(x, 130);
      g.lineTo(x + 26, 130);
      g.lineTo(x + 110, 480);
      g.lineTo(x + 60, 480);
      g.closePath();
      g.fill();
    }
    // A row of tall pines near you: their tops still sit far under the peaks.
    const grove = x0 + w * 0.6;
    for (let x = x0 - 20 + r() * 30; x < grove; x += 60 + r() * 50) KIT.tallPine(g, r, x, 500, 120 + r() * 50, 46 + r() * 14, KIT.MID_PINE);
    if (w > 300) KIT.owl(g, x0 + w * 0.3, 420, 0.6);

    // Bourbon's grove: the green deepens, the pines give way to broad mossy trees over black water.
    const tint = g.createLinearGradient(grove - 120, 0, grove + 80, 0);
    tint.addColorStop(0, 'rgba(10,32,20,0)');
    tint.addColorStop(1, 'rgba(10,32,20,.6)');
    g.fillStyle = tint;
    g.fillRect(grove - 120, 300, x1 - grove + 120, WORLD_H - 300);
    for (let x = grove - 10; x < x1 + 30; x += 50 + r() * 40) broadleaf(g, r, x, 478, 120 + r() * 50);
    // Black water with a mossy edge.
    g.fillStyle = '#06110c';
    g.beginPath();
    g.moveTo(grove - 40, WORLD_H);
    for (let x = grove - 40; x <= x1 + 10; x += 20) g.lineTo(x, 478 + Math.sin(x * 0.05) * 2);
    g.lineTo(x1 + 10, WORLD_H);
    g.closePath();
    g.fill();
    g.fillStyle = '#2f6b47';
    for (let x = grove - 30; x < x1; x += 14 + r() * 20) g.fillRect(x, 476 + r() * 3, 8 + r() * 14, 2);
    // His stone idol, horned, standing in the shallows.
    if (w > 300) idol(g, x0 + w * 0.82, 482);
    // Fireflies.
    g.fillStyle = 'rgba(214,240,140,.9)';
    for (let i = 0; i < w / 18; i++) {
      const x = grove + r() * (x1 - grove);
      if (x < x1) g.fillRect(x, 340 + r() * 130, 1.8, 1.8);
    }
  },
  // Rods' caves (Nov 6, Adrian: a dark water cave, no sky): black water under a low stone roof, lit only by sunbeams through holes in it.
  cave(g, r, x0, x1) {
    band(g, x0, x1, ['#030506', '#091214', '#10232a', '#071316']);
    ridge(g, r, x0, x1, 360, 110, 120, '#0c1b1f', false);
    ridge(g, r, x0, x1, 420, 90, 90, '#081316', false);
    g.fillStyle = '#0d3236';
    g.beginPath();
    g.moveTo(x0, 440);
    for (let x = x0; x <= x1; x += 30) g.lineTo(x, 440 + Math.sin(x * 0.011) * 8);
    g.lineTo(x1, WORLD_H);
    g.lineTo(x0, WORLD_H);
    g.closePath();
    g.fill();
    // Sunbeams through the roof, each lighting a pool on the water.
    for (let x = x0 + 50 + r() * 50; x < x1 - 40; x += 130 + r() * 90) {
      const w = 12 + r() * 14;
      g.fillStyle = 'rgba(255,214,140,.15)';
      g.beginPath();
      g.moveTo(x, 70);
      g.lineTo(x + w, 70);
      g.lineTo(x + w + 46, 448);
      g.lineTo(x - 8, 448);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(255,220,150,.3)';
      g.beginPath();
      g.ellipse(x + w / 2 + 20, 450, w * 2.4, 7, 0, 0, Math.PI * 2);
      g.fill();
      disc(g, x + w / 2, 72, w * 0.75, 'rgba(255,240,200,.85)');
    }
    g.fillStyle = 'rgba(200,240,235,.3)';
    for (let i = 0; i < (x1 - x0) / 20; i++) g.fillRect(x0 + r() * (x1 - x0), 456 + r() * 70, 10 + r() * 30, 1.6);
    // The roof, low and toothed, with glow-worms in it.
    g.fillStyle = '#020304';
    g.beginPath();
    g.moveTo(x0, 0);
    g.lineTo(x1, 0);
    for (let x = x1; x >= x0; x -= 24) {
      const y = 78 + Math.sin(x * 0.02) * 14 + r() * 12;
      g.lineTo(x, y);
      if (r() < 0.4) {
        g.lineTo(x - 6, y + 18 + r() * 40);
        g.lineTo(x - 12, y);
      }
    }
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(150,240,214,.85)';
    for (let i = 0; i < (x1 - x0) / 6; i++) g.fillRect(x0 + r() * (x1 - x0), 14 + r() * 62, 1.6, 1.6);
    // Stalagmites standing out of the water.
    g.fillStyle = '#050b0c';
    for (let x = x0 + r() * 40; x < x1; x += 40 + r() * 70) {
      const h = 30 + r() * 70;
      const w = 8 + r() * 10;
      g.beginPath();
      g.moveTo(x - w, 470);
      g.lineTo(x, 470 - h);
      g.lineTo(x + w, 470);
      g.closePath();
      g.fill();
    }
  },
  // William's workshop, down in the caves (Nov 7, Adrian asked for it cleaner): riveted walls, one furnace in the middle, a pair of gears, one pipe run, his crane and cage, lamps in a row.
  workshop(g, r, x0, x1) {
    const w = x1 - x0;
    const mid = x0 + w * 0.5;
    band(g, x0, x1, ['#050403', '#100c08', '#1a140e', '#0a0806']);
    // The back wall: tidy riveted plates.
    for (let y = 130; y < 450; y += 62) {
      for (let x = x0 - 60 + (((y - 130) / 62) % 2) * 45; x < x1; x += 90) {
        g.fillStyle = '#17110c';
        g.fillRect(x + 2, y + 2, 86, 58);
        g.fillStyle = '#2c2218';
        for (const [rx, ry] of [[6, 6], [80, 6], [6, 52], [80, 52]]) g.fillRect(x + rx, y + ry, 2, 2);
      }
    }
    // The furnace's heat, the warmest light in the place.
    const heat = g.createRadialGradient(mid, 430, 10, mid, 430, 280);
    heat.addColorStop(0, 'rgba(255,150,50,.4)');
    heat.addColorStop(0.4, 'rgba(230,110,30,.12)');
    heat.addColorStop(1, 'rgba(230,110,30,0)');
    g.fillStyle = heat;
    g.fillRect(x0, 150, w, 320);
    // Two big gears meshing on the left.
    const gx = x0 + w * 0.18;
    gear(g, gx, 250, 62, 0.1);
    gear(g, gx + 92, 322, 38, 0.4);
    // One pipe run under the roof, flanges evenly spaced, and two drops into the furnace.
    for (const px of [mid - 74, mid + 74]) {
      g.fillStyle = '#2b2118';
      g.fillRect(px - 5, 140, 10, 250);
      g.fillStyle = '#4a3826';
      g.fillRect(px - 5, 140, 2, 250);
    }
    g.fillStyle = '#2b2118';
    g.fillRect(x0, 136, w, 12);
    g.fillStyle = '#4a3826';
    g.fillRect(x0, 136, w, 2);
    g.fillStyle = '#8a6a3a';
    for (let x = x0 + 40 - ((x0 + 40) % 80); x < x1; x += 80) g.fillRect(x, 133, 6, 18);
    // A pressure gauge on the right drop.
    disc(g, mid + 74, 230, 11, '#8a6a3a');
    disc(g, mid + 74, 230, 8.5, '#e8dcbc');
    g.strokeStyle = '#1a120a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(mid + 74, 230);
    g.lineTo(mid + 79, 225);
    g.stroke();
    // The furnace: a brick dome with a chimney up into the pipe, its mouth burning.
    g.fillStyle = '#1e150e';
    g.fillRect(mid - 14, 148, 28, 200);
    g.beginPath();
    g.moveTo(mid - 62, 452);
    g.lineTo(mid - 62, 360);
    g.quadraticCurveTo(mid, 300, mid + 62, 360);
    g.lineTo(mid + 62, 452);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,170,80,.18)';
    g.lineWidth = 1;
    g.beginPath();
    for (let y = 372; y < 452; y += 14) {
      g.moveTo(mid - 60, y);
      g.lineTo(mid + 60, y);
    }
    g.stroke();
    const fire = g.createLinearGradient(0, 392, 0, 452);
    fire.addColorStop(0, '#ffd27a');
    fire.addColorStop(1, '#e0601c');
    g.fillStyle = fire;
    g.beginPath();
    g.moveTo(mid - 28, 452);
    g.lineTo(mid - 28, 412);
    g.arc(mid, 412, 28, Math.PI, 0);
    g.lineTo(mid + 28, 452);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,210,120,.85)';
    for (let i = 0; i < 12; i++) g.fillRect(mid - 50 + r() * 100, 360 + r() * 50, 1.6, 1.6);
    // His crane, with the cage hanging off it.
    const cx = x0 + w * 0.76;
    g.fillStyle = '#1c150e';
    g.fillRect(cx - 6, 148, 12, 304);
    g.fillRect(cx - 6, 168, 96, 10);
    g.fillStyle = '#3a2c1c';
    g.fillRect(cx + 4, 148, 2, 304);
    g.beginPath();
    g.moveTo(cx + 6, 178);
    g.lineTo(cx + 6, 214);
    g.lineTo(cx + 40, 178);
    g.closePath();
    g.fill();
    g.fillStyle = '#6a5640';
    for (let y = 180; y < 236; y += 7) g.fillRect(cx + 79, y, 3, 4);
    g.fillStyle = '#2a2017';
    g.fillRect(cx + 56, 236, 50, 5);
    g.fillRect(cx + 56, 292, 50, 5);
    g.fillStyle = '#4a3a28';
    for (let k = 0; k < 6; k++) g.fillRect(cx + 58 + k * 9, 241, 2.5, 51);
    // The floor, lit near the fire.
    g.fillStyle = '#0b0806';
    g.fillRect(x0, 452, w, WORLD_H - 452);
    g.fillStyle = '#3a2c1c';
    g.fillRect(x0, 452, w, 2);
    // A workbench under the gears, lamp on it.
    const bx = gx - 40;
    g.fillStyle = '#1a130c';
    g.fillRect(bx, 424, 96, 8);
    g.fillRect(bx + 6, 432, 6, 20);
    g.fillRect(bx + 84, 432, 6, 20);
    disc(g, bx + 70, 418, 16, 'rgba(255,190,90,.14)');
    disc(g, bx + 70, 420, 3.5, '#ffd88a');
    // The cave roof over it all, and lamps hung in a row.
    g.fillStyle = '#020202';
    g.beginPath();
    g.moveTo(x0, 0);
    g.lineTo(x1, 0);
    for (let x = x1; x >= x0 - 30; x -= 30) g.lineTo(x, 108 + Math.sin(x * 0.017) * 8 + r() * 6);
    g.closePath();
    g.fill();
    for (let x = x0 + 55 - ((x0 + 55) % 110); x < x1; x += 110) {
      g.fillStyle = '#1a140d';
      g.fillRect(x, 110, 1.5, 70);
      g.fillStyle = 'rgba(255,200,110,.05)';
      g.beginPath();
      g.moveTo(x - 6, 184);
      g.lineTo(x + 7, 184);
      g.lineTo(x + 40, 452);
      g.lineTo(x - 39, 452);
      g.closePath();
      g.fill();
      disc(g, x, 184, 14, 'rgba(255,190,90,.14)');
      disc(g, x + 0.75, 184, 3.5, '#ffd88a');
    }
  },
  dojo(g, r, x0, x1) {
    band(g, x0, x1, ['#05070e', '#0e1626', '#1b2a42', '#0a111c']);
    disc(g, x0 + (x1 - x0) * 0.62, 118, 62, '#e9e2c0');
    disc(g, x0 + (x1 - x0) * 0.62 + 16, 108, 12, 'rgba(180,170,140,.5)');
    ridge(g, r, x0, x1, 380, 120, 130, '#101b2c', false);
    for (const at of [0.25, 0.76]) {
      const cx = x0 + (x1 - x0) * at;
      for (let k = 0; k < 3; k++) {
        const y = 380 - k * 56;
        const half = 92 - k * 22;
        g.fillStyle = '#060a12';
        g.beginPath();
        g.moveTo(cx - half, y);
        g.quadraticCurveTo(cx - half * 0.5, y - 10, cx - half * 0.34, y - 26);
        g.lineTo(cx + half * 0.34, y - 26);
        g.quadraticCurveTo(cx + half * 0.5, y - 10, cx + half, y);
        g.closePath();
        g.fill();
        g.fillRect(cx - half * 0.6, y, half * 1.2, 34);
        g.fillStyle = '#e8a74a';
        g.fillRect(cx - 10, y + 10, 20, 16);
      }
    }
    g.fillStyle = '#16321f';
    for (let x = x0; x < x1; x += 22 + r() * 38) {
      g.fillRect(x, 0, 7, WORLD_H);
      for (let y = 40 + r() * 40; y < WORLD_H; y += 74) {
        g.fillStyle = '#0a1c11';
        g.fillRect(x - 1, y, 9, 3);
        g.fillStyle = '#16321f';
      }
    }
    g.fillStyle = 'rgba(255,196,212,.85)';
    for (let i = 0; i < (x1 - x0) / 24; i++) g.fillRect(x0 + r() * (x1 - x0), r() * 500, 4, 2.5);
  },
  sun(g, r, x0, x1) {
    band(g, x0, x1, ['#3a1d08', '#9a5316', '#ec9f3a', '#ffd577', '#c98a34']);
    const cx = x0 + (x1 - x0) * 0.5;
    disc(g, cx, 250, 140, 'rgba(255,233,160,.35)');
    disc(g, cx, 250, 104, '#fff0b8');
    ridge(g, r, x0, x1, 360, 70, 190, '#b9772a', false);
    // A ring of old arches: the Sun Road's arena.
    g.fillStyle = '#5a3412';
    const ax = x0 + (x1 - x0) * 0.72;
    g.fillRect(ax, 250, 300, 130);
    g.fillStyle = '#ffd577';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(ax + 14 + i * 48, 380);
      g.lineTo(ax + 14 + i * 48, 306);
      g.arc(ax + 30 + i * 48, 306, 16, Math.PI, 0);
      g.lineTo(ax + 46 + i * 48, 380);
      g.closePath();
      g.fill();
    }
    ridge(g, r, x0, x1, 420, 60, 230, '#8f5a1e', false);
    ridge(g, r, x0, x1, 490, 60, 280, '#5e3812', false);
  },
  // The Academy (Nov 7, Adrian: a castle academy, at night): Parcademy's school on a lake under the moon, its halls lit gold.
  academy(g, r, x0, x1) {
    const w = x1 - x0;
    const cx = x0 + w * 0.5;
    const mx = x0 + w * 0.84;
    band(g, x0, x1, ['#02050b', '#07101f', '#0f1d33', '#16243a', '#070b12']);
    stars(g, r, x0, x1, 300, w / 4);
    moon(g, mx, 100, 24, 4);
    ridge(g, r, x0, x1, 404, 70, 160, '#0b1424', false);
    ridge(g, r, x0, x1, 422, 36, 110, '#08101c', false);
    const lake = 432;
    g.fillStyle = '#050a13';
    g.fillRect(x0, lake, w, WORLD_H - lake);
    const body = '#111a2a';
    const rim = '#3a4a68';
    // The keep in the middle: tallest, with the clock.
    tower(g, cx, 352, 44, 172, 72, body, rim, [[226, false], [262, true], [300, true]], 1);
    disc(g, cx, 196, 12, '#c9a24a');
    disc(g, cx, 196, 9.5, '#efe3c0');
    g.strokeStyle = '#1a140a';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(cx, 196);
    g.lineTo(cx, 189);
    g.moveTo(cx, 196);
    g.lineTo(cx + 5, 198);
    g.stroke();
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx, 100);
    g.lineTo(cx, 86);
    g.stroke();
    g.fillStyle = '#c9a24a';
    g.beginPath();
    g.moveTo(cx, 86);
    g.lineTo(cx + 12, 89);
    g.lineTo(cx, 92);
    g.closePath();
    g.fill();
    // The great hall either side of it, a row of tall lit windows.
    g.fillStyle = body;
    g.fillRect(cx - 104, 286, 208, 70);
    g.fillStyle = '#070b13';
    g.beginPath();
    g.moveTo(cx - 110, 288);
    g.lineTo(cx - 90, 262);
    g.lineTo(cx + 90, 262);
    g.lineTo(cx + 110, 288);
    g.closePath();
    g.fill();
    g.fillStyle = rim;
    g.fillRect(cx - 90, 262, 180, 1.5);
    for (const dx of [-80, -52, 52, 80]) arch(g, cx + dx, 298, 10, 30, true);
    // Towers stepping down to the sides.
    for (const s of [-1, 1]) tower(g, cx + s * 132, 360, 34, 230, 54, body, rim, [[248, s > 0], [284, true], [320, s < 0]], 1);
    // The curtain wall in front, banners and the lit gate.
    g.fillStyle = '#0d1522';
    g.fillRect(cx - 176, 352, 352, lake - 352);
    merlons(g, cx - 176, cx + 176, 352, '#0d1522');
    g.fillStyle = rim;
    g.fillRect(cx - 176, 352, 352, 1.2);
    arch(g, cx, 394, 30, 38, true);
    for (const dx of [-92, -56, 56, 92]) {
      g.fillStyle = '#16110a';
      g.fillRect(cx + dx - 6, 356, 12, 30);
      g.beginPath();
      g.moveTo(cx + dx - 6, 386);
      g.lineTo(cx + dx, 392);
      g.lineTo(cx + dx + 6, 386);
      g.fill();
      g.strokeStyle = '#c9a24a';
      g.lineWidth = 1;
      g.strokeRect(cx + dx - 4, 359, 8, 24);
      // The crown on each banner: they're his.
      g.fillStyle = '#c9a24a';
      g.beginPath();
      g.moveTo(cx + dx - 3, 372);
      g.lineTo(cx + dx - 3, 366);
      g.lineTo(cx + dx - 1.5, 369);
      g.lineTo(cx + dx, 365);
      g.lineTo(cx + dx + 1.5, 369);
      g.lineTo(cx + dx + 3, 366);
      g.lineTo(cx + dx + 3, 372);
      g.closePath();
      g.fill();
    }
    for (const s of [-1, 1]) tower(g, cx + s * 178, lake, 40, 300, 56, body, rim, [[322, true], [362, s < 0], [398, true]], 1);
    // The castle's lights and the moon on the water.
    for (let i = 0; i < 70; i++) {
      const x = cx - 180 + r() * 360;
      const y = lake + 4 + r() * 70;
      g.fillStyle = `rgba(255,200,110,${0.08 + r() * 0.22})`;
      g.fillRect(x, y, 6 + r() * 22, 1.4);
    }
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(240,232,200,${0.15 + r() * 0.3})`;
      g.fillRect(mx - 14 + r() * 28 - (i % 3) * 4, lake + 6 + i * 3.2, 10 + r() * 16, 1.2);
    }
    // A causeway in from the left with lanterns, and dark pines on the far shore.
    const cw = cx - 196;
    if (cw > x0) {
      g.fillStyle = '#0a1220';
      g.fillRect(x0, 422, cw - x0, 10);
      g.fillStyle = '#050a13';
      for (let x = x0 + 10; x < cw - 10; x += 40) {
        g.beginPath();
        g.arc(x + 20, 440, 13, Math.PI, 0);
        g.lineTo(x + 33, 432);
        g.lineTo(x + 7, 432);
        g.fill();
      }
      for (let x = cw - 20; x > x0; x -= 46) {
        g.fillStyle = '#0a1220';
        g.fillRect(x, 404, 2, 18);
        disc(g, x + 1, 402, 9, 'rgba(255,190,90,.16)');
        disc(g, x + 1, 402, 2.4, '#ffd88a');
      }
    }
    for (let x = cx + 210; x < x1; x += 14 + r() * 16) KIT.bentPine(g, x, 432, 26 + r() * 22, '#060b14');
    g.fillStyle = 'rgba(170,190,220,.05)';
    for (let x = x0; x < x1; x += 120) {
      g.beginPath();
      g.ellipse(x + r() * 60, 436 + r() * 10, 110, 7, 0, 0, Math.PI * 2);
      g.fill();
    }
  },
  // Nightfall (Nov 7, Adrian: a castle again, but mostly trees, at real midnight): a black castle on a crag deep in the forest, under a full moon.
  night(g, r, x0, x1) {
    const w = x1 - x0;
    band(g, x0, x1, ['#010205', '#03060d', '#070d18', '#0a1220', '#020306']);
    stars(g, r, x0, x1, 330, w / 3);
    const mx = x0 + w * 0.26;
    moon(g, mx, 118, 34, 5);
    g.fillStyle = 'rgba(8,12,22,.6)';
    g.beginPath();
    g.ellipse(mx + 10, 132, 70, 5, 0, 0, Math.PI * 2);
    g.ellipse(mx - 30, 104, 46, 3.5, 0, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 6; i++) bat(g, mx + 50 + r() * 120, 80 + r() * 90, 0.7 + r() * 0.5, '#05070c');
    // The crag and its castle, far off over the trees.
    const cx = x0 + w * 0.64;
    g.fillStyle = '#060a12';
    g.beginPath();
    g.moveTo(cx - 190, 430);
    g.quadraticCurveTo(cx - 110, 330, cx - 70, 316);
    g.lineTo(cx + 70, 306);
    g.quadraticCurveTo(cx + 120, 330, cx + 190, 430);
    g.closePath();
    g.fill();
    const body = '#070b14';
    const rim = '#2c3854';
    g.fillStyle = body;
    g.fillRect(cx - 90, 268, 160, 50);
    merlons(g, cx - 90, cx + 70, 268, body);
    tower(g, cx - 82, 318, 18, 236, 42, body, rim, [[256, false]], -1);
    tower(g, cx - 40, 312, 26, 188, 62, body, rim, [[206, true], [244, false], [280, true]], -1);
    tower(g, cx + 4, 302, 34, 148, 84, body, rim, [[170, false], [204, true], [246, false]], -1);
    tower(g, cx + 50, 306, 22, 212, 50, body, rim, [[230, true]], -1);
    arch(g, cx - 64, 286, 6, 14, true);
    arch(g, cx + 26, 280, 6, 14, false);
    // Mist, then the forest coming up in rows, darker as it nears.
    const mist = (y, a) => {
      g.fillStyle = `rgba(150,170,200,${a})`;
      for (let x = x0 - 60; x < x1; x += 140) {
        g.beginPath();
        g.ellipse(x + r() * 70, y + r() * 10, 130, 10, 0, 0, Math.PI * 2);
        g.fill();
      }
    };
    KIT.pineLine(g, r, x0, w, 392, 50, 12, '#0a1322');
    mist(392, 0.07);
    KIT.pineLine(g, r, x0, w, 428, 72, 16, '#070e19');
    mist(430, 0.06);
    KIT.pineLine(g, r, x0, w, 466, 92, 21, '#04080f');
    // Bare, twisted trees in front, and tall black pines: none reach the castle.
    g.strokeStyle = '#020305';
    g.lineCap = 'round';
    const branch = (x, y, a, len, wd) => {
      if (wd < 1.2) return;
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(ex, ey);
      g.stroke();
      branch(ex, ey, a - 0.5 - r() * 0.35, len * 0.72, wd * 0.66);
      branch(ex, ey, a + 0.45 + r() * 0.35, len * 0.68, wd * 0.66);
    };
    for (let x = x0 + 40 + r() * 40; x < x1; x += 150 + r() * 120) branch(x, 520, -Math.PI / 2 + (r() - 0.5) * 0.3, 54 + r() * 20, 11);
    g.lineCap = 'butt';
    const pine = { bark: ['#14161b', '#05060a'], dark: '#03060b', lit: '#0e1726' };
    for (let x = x0 + 80 + r() * 60; x < x1; x += 140 + r() * 110) KIT.tallPine(g, r, x, 520, 150 + r() * 40, 50 + r() * 14, pine);
    // Will-o'-wisps low between the trees, and an owl awake.
    for (let i = 0; i < w / 60; i++) {
      const x = x0 + r() * w;
      const y = 400 + r() * 90;
      disc(g, x, y, 6, 'rgba(255,200,110,.1)');
      disc(g, x, y, 1.4, 'rgba(255,214,140,.9)');
    }
    if (w > 300) {
      KIT.owl(g, x0 + w * 0.12, 470, 0.7);
      disc(g, x0 + w * 0.12 - 3, 470 - 11, 1.2, '#ffd88a');
      disc(g, x0 + w * 0.12 + 3, 470 - 11, 1.2, '#ffd88a');
    }
  },
  storm(g, r, x0, x1) {
    band(g, x0, x1, ['#0a141a', '#1c333f', '#38596a', '#142530']);
    ridge(g, r, x0, x1, 330, 190, 130, '#a7c6d4');
    ridge(g, r, x0, x1, 370, 150, 110, '#4f7486');
    const fx = x0 + (x1 - x0) * 0.5;
    g.fillStyle = 'rgba(214,240,250,.75)';
    g.fillRect(fx, 150, 52, 300);
    g.fillStyle = 'rgba(120,180,205,.8)';
    for (let i = 0; i < 9; i++) g.fillRect(fx + 3 + i * 5.4, 150 + r() * 80, 2, 220);
    ridge(g, r, x0, x1, 450, 60, 80, '#1b2f3a');
    g.strokeStyle = 'rgba(220,240,250,.28)';
    g.lineWidth = 1.5;
    for (let i = 0; i < (x1 - x0) / 7; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = r() * 500;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 7, y + 22);
      g.stroke();
    }
    g.strokeStyle = '#fff6d6';
    g.lineWidth = 3;
    g.beginPath();
    let bx = x0 + (x1 - x0) * 0.2;
    let by = 0;
    g.moveTo(bx, by);
    while (by < 210) {
      bx += (r() - 0.5) * 50;
      by += 26 + r() * 22;
      g.lineTo(bx, by);
    }
    g.stroke();
  },
  // VI's home, the one purple place on the map.
  drift(g, r, x0, x1) {
    band(g, x0, x1, ['#08021a', '#22094a', '#4a1f8c', '#16063a']);
    g.fillStyle = '#e6d0ff';
    for (let i = 0; i < (x1 - x0) / 12; i++) g.fillRect(x0 + r() * (x1 - x0), r() * 300, 1.6, 1.6);
    for (let i = 0; i < (x1 - x0) / 85; i++) {
      const x = x0 + r() * (x1 - x0);
      const y = 110 + r() * 340;
      const w = 34 + r() * 86;
      g.fillStyle = '#1c0b3e';
      g.beginPath();
      g.moveTo(x - w, y);
      g.lineTo(x + w, y);
      g.lineTo(x + w * 0.4, y + 18 + r() * 12);
      g.lineTo(x, y + 38 + r() * 26);
      g.lineTo(x - w * 0.5, y + 16 + r() * 8);
      g.closePath();
      g.fill();
      g.fillStyle = '#c79cff';
      g.fillRect(x - w, y - 2, w * 2, 3);
    }
  },
};

// Each region's ground and ink (Dec 7, Adrian: "too dead, needs more color"): muted washes, no purple. The Hit List's region names and card edges use the ink.
const HUB_TINT = {
  peak: ['#18222c', '#86a9c2'],
  wood: ['#14211a', '#7fae88'],
  cave: ['#11222a', '#6fb0b4'],
  workshop: ['#251a12', '#d08b4f'],
  dojo: ['#261518', '#d97a7e'],
  academy: ['#221d12', '#d9b04a'],
};
export const hubTint = (look) => HUB_TINT[look] ?? ['#121315', '#a3a09a'];
// The painted land (before Dec 7), kept for reference: SCENES and the regions' looks are unused now.
// eslint-disable-next-line no-unused-vars
function paintLand(canvas, map, done, unit) {
  const g = canvas.getContext('2d', { alpha: false });
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  const scale = Math.min(1.5, unit * dpr);
  canvas.width = Math.round(map.width * scale);
  canvas.height = Math.round(WORLD_H * scale);
  g.scale(scale, scale);
  // Each land is painted a little past its edges on its own canvas, then faded in over the one before, so they blend instead of meeting at a seam.
  const FADE = 160;
  const last = map.spans.length - 1;
  for (const [k, s] of map.spans.entries()) {
    const a = k ? s.x0 - FADE / 2 : s.x0;
    const b = k === last ? s.x1 : s.x1 + FADE / 2;
    const off = document.createElement('canvas');
    off.width = Math.ceil((b - a) * scale);
    off.height = canvas.height;
    const o = off.getContext('2d');
    o.scale(scale, scale);
    o.translate(-a, 0);
    SCENES[s.region.look](o, seeded(811 + k * 137), a, b);
    if (k) {
      const fade = o.createLinearGradient(a, 0, a + FADE, 0);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      o.globalCompositeOperation = 'destination-in';
      o.fillStyle = fade;
      o.fillRect(a, 0, b - a, WORLD_H);
    }
    g.drawImage(off, a, 0, off.width / scale, WORLD_H);
  }
  // Dark at the top and bottom, so the rail, the region names and the corner boxes read over any land.
  for (const [from, to, near, far] of [[0, 130, 0, 130], [WORLD_H - 150, WORLD_H, WORLD_H, WORLD_H - 150]]) {
    const shade = g.createLinearGradient(0, near, 0, far);
    shade.addColorStop(0, 'rgba(6,7,8,.72)');
    shade.addColorStop(1, 'rgba(6,7,8,0)');
    g.fillStyle = shade;
    g.fillRect(0, from, map.width, to - from);
  }
  // The road: stone slabs on a dark bed ahead of you, gold slabs behind.
  const trace = (upTo) => {
    const { nodes } = map;
    g.beginPath();
    g.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i <= upTo; i++) {
      const a = nodes[i - 1];
      const b = nodes[i];
      g.bezierCurveTo((a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y);
    }
  };
  const all = map.nodes.length - 1;
  const reached = map.nodes.findIndex((n) => n.i === done);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.save();
  g.translate(0, 7);
  trace(all);
  g.strokeStyle = 'rgba(0,0,0,.42)';
  g.lineWidth = 22;
  g.stroke();
  g.restore();
  trace(all);
  g.strokeStyle = INK;
  g.lineWidth = 21;
  g.stroke();
  g.strokeStyle = '#231e15';
  g.lineWidth = 16;
  g.stroke();
  const slabs = (color) => {
    g.lineCap = 'butt';
    g.setLineDash([15, 3]);
    g.strokeStyle = color;
    g.lineWidth = 13;
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'round';
  };
  slabs('#5b4e36');
  trace(reached < 0 ? all : reached);
  g.strokeStyle = '#a2600d';
  g.lineWidth = 16;
  g.stroke();
  slabs(GOLD);
  // The light line along the top edge, the same as every raised piece.
  g.save();
  g.translate(0, -5);
  trace(reached < 0 ? all : reached);
  g.strokeStyle = CREAM;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  // Side quests: a narrower spur of the same slabs, gold once its stop is reached.
  for (const s of map.sides) {
    const a = s.of;
    const spur = () => {
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.bezierCurveTo(a.x, a.y + (s.y - a.y) * 0.7, s.x - 20, s.y, s.x, s.y);
    };
    spur();
    g.strokeStyle = INK;
    g.lineWidth = 15;
    g.stroke();
    g.strokeStyle = '#231e15';
    g.lineWidth = 11;
    g.stroke();
    g.lineCap = 'butt';
    g.setLineDash([11, 3]);
    g.strokeStyle = done >= s.i ? GOLD : '#5b4e36';
    g.lineWidth = 9;
    g.stroke();
    g.setLineDash([]);
    g.lineCap = 'round';
  }
}

// ---------- The buttons on top ----------

const CAVE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20c0-8 4-14 9-14s9 6 9 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M9 20c0-4 1.4-7 3-7s3 3 3 7" fill="currentColor"/></svg>';
const SHIELD_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 9 11v11c0 10 6.5 17 15 20 8.5-3 15-10 15-20V11z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
const TICK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEST_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10q0-5 9-5t9 5v9H3zM3 11h18M12 9v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const COIN_ICON ='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 15v18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';

// tools: the client's portrait(), hero list and what to do on Play or on choosing the gear for L.
export function createTrail(tools) {
  const { $, portrait, HEROES, gunFor, DIFFICULTIES, onDiff, onBrowse, onPlay, onGear, onWear, onRune, onEvent } = tools;
  // The Boss (Area 2) isn't one of the heroes.
  const heroOf = (h) => (h !== MAFIA && HEROES[h]) || BOSS_INFO;
  const map = layout();
  const squad = $('squad');
  const diffBox = $('diff');
  let save = null;
  // You go by your name, never "Sniper" (Adrian, Dec 9).
  const whoName = (id) => (id === SNIPER ? save?.name || 'You' : heroOf(id).name);
  let picked = 0;
  let pickedSide = false;
  // An unbuilt stop is never cleared, and is seen only as the next one (the dev name has `done` past them all).
  const beat = (i) => chapter === 1 && i < save.done && STOPS[i].open;
  const seenAt = (i) => beat(i) || (chapter === 1 && i === save.done);
  const playable = (i) => chapter === 1 && canPlay(i, save.done);
  // Dec 17 (Adrian: "it should be the same layout as one, just locked"): Chapter 2 is Play's page drawn over the same thirty places, every
  // one locked and numbered 31 to 60. No name, picture or boss of it shows anywhere. Only `setView` turns it on; leaving puts Chapter 1 back.
  let chapter = 1;
  let chapterOnePick = [0, false];
  const areaNo = (i) => STOPS[i].area + (chapter === 2 ? STOPS.length : 0);
  // Where the dev name last was on the map, so it doesn't open at the far end every time. This browser only.
  const DEV_AT = 'parcade-dev-at';

  // mech: Mech William's stop shows the suit, not William.
  const face = (c, hero, dark = false, gun, mech = false) => {
    const g = c.getContext('2d');
    if (mech) mechPortrait(g, '#ffc94d');
    else portrait(g, hero, '#ffc94d', 0, gun);
    if (dark) {
      // A silhouette: who it is stays a surprise, and it's painted once rather than filtered on every scroll.
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#17140f';
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-over';
    }
  };

  // ---------- Play's areas: "Acts" (Dec 15, Adrian: "go with your picks, lets go and fix all the flaws"; my pick of three) ----------
  // The chapter's six regions as plates along the top (five areas each: progress and points), the open region's five areas as tall
  // cards (the picked one wide, its boss standing in it), and one foot: the picked area's line, what you win, the difficulty as a medal
  // track (the one you'll play ringed, your best here lit; L steps it), a side quest's key and one main button. A / D walk the cards and
  // on across regions, W / S change region, J plays. Before it (Dec 12): one long list (Card and Path dropped the same day).
  const KIND = { fight: 'Boss', road: 'Road', side: 'Side quest' };
  const SHOTS = 19;
  const hub = $('trail');
  const areas = hub.querySelector('.hub-map');
  const nameOf = (stop) => (stop.kind === 'fight' ? (stop.name ?? heroOf(stop.hero).name) : (stop.name ?? stop.road?.name ?? 'The road'));
  const sideOf = (n) => map.sides.find((x) => x.of === n);
  const ICON = {
    done: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    locked: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="11" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  };
  // Where a stop stands for you: cleared, next (your furthest open one), open but not built yet, or locked.
  const stateOf = (i) => (beat(i) ? 'done' : seenAt(i) ? (STOPS[i].open ? 'next' : 'soon') : 'locked');
  const STATE_WORD = { done: 'Cleared', next: 'Next', soon: 'Soon', locked: 'Locked' };
  const TIERS = Object.keys(DIFFICULTIES);
  const regionOf = (i) => map.spans.find((s) => i >= s.first && i <= s.last);
  // A region opens once you reach its first area.
  const regionOpen = (s) => seenAt(s.first) || beat(s.first);
  // Whether a stop gives a medal: a fight you win, or a built road (and The Boss, who runs; campaign.js `medalRoad`).
  const scores = (i, side) => !side && (medalRoad(STOPS[i]) || (STOPS[i].kind === 'fight' && !STOPS[i].flees));

  // Dec 17 (Adrian's pick C, "Route"; PC only, a phone keeps Spotlight): the chapter runs down a rail on the left, its tabs and progress
  // on the rail's head (`setView`), every area listed under its region's header, scrolling (Dec 17, later, his: "put all the areas there just make it scrollable").
  const wide = !document.documentElement.classList.contains('touch');
  if (wide) areas.querySelector('.ac-strip').prepend(areas.querySelector('.as-prog'));
  // The regions: a plate each, its name, how many of its areas you've cleared, its points, a thin bar.
  const regionKeys = map.spans.map((s) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ac-region' });
    b.innerHTML = `<b class="ac-region-name"></b><span class="ac-region-meta"><span class="ac-region-count"></span><span class="ac-region-pts"></span></span><i class="ac-region-bar"><i></i></i>`;
    b.addEventListener('click', () => (onBrowse(), openRegion(s)));
    $('ac-regions').append(b);
    return { s, b };
  });
  // The areas: a card each (all thirty built once; only the open region's show). Its still, its medal, a side quest's tag, its number,
  // name and kind. Locked: a lock, the number, and on the first one only what opens it.
  const cards = map.nodes.map((n) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ac-card as-browse' });
    b.innerHTML = `<span class="as-thumb"></span><i class="ac-gem lb-gem" hidden></i><span class="ac-sq" hidden>Side quest</span><span class="ac-words"><b class="ac-num"></b><span class="ac-name"></span><small class="ac-kind"></small></span>`;
    b.addEventListener('click', () => (onBrowse(), select(n.i)));
    $('ac-cards').append(b);
    return { n, b };
  });
  // Route (PC): one list, 1 to 30, each region's header over its own areas.
  if (wide) {
    for (const { s, b } of regionKeys) {
      const group = Object.assign(document.createElement('div'), { className: 'ac-group' });
      group.append(b, ...cards.filter(({ n }) => n.i >= s.first && n.i <= s.last).map((c) => c.b));
      $('ac-cards').append(group);
    }
    $('ac-regions').remove();
  }
  // The picked area kept in view in that list, with its whole region and header where they fit; `middle` when the page opens.
  function showRow(row = cards[picked]?.b, middle = false) {
    const list = $('ac-cards');
    if (!wide || !row || !list.clientHeight) return;
    const group = row.closest('.ac-group');
    const el = group.offsetHeight < list.clientHeight - 60 ? group : row;
    const top = el.getBoundingClientRect().top - list.getBoundingClientRect().top;
    const room = list.clientHeight - el.offsetHeight;
    const by = middle ? top - room / 2 : top < 6 ? top - 6 : top > room - 40 ? top - room + 40 : 0;
    if (by) list.scrollBy({ top: by, behavior: middle || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  // The difficulty: five gems, one per medal (Dec 15, mine: the medal track). The one you'll play ringed, your best on this area lit;
  // a click or L sets it for the whole campaign, as the difficulty box does (client.js `onDiff`).
  // The pre-fight carries the same track (its own gems, filled together).
  // Dec 16 (Adrian's pick A): on a boss with a set, the Spotlight's track is the reward track too: each difficulty a card with the piece it
  // wins, its gem in the corner, its name under it; a tick on the ones you have, a lock and a dimmed piece on the rest (`pieces`).
  const makeTrack = (host, pieces = false) =>
    TIERS.map((tier) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ac-tier' });
      b.setAttribute('role', 'radio');
      b.innerHTML = `<i class="lb-gem medal-${tier}"></i>${pieces ? `<canvas class="ac-piece" width="128" height="128" hidden></canvas><small class="ac-tier-name">${DIFFICULTIES[tier].label}</small>` : ''}`;
      b.addEventListener('click', () => pickTier(tier));
      host.append(b);
      return { tier, b };
    });
  const trackKeys = makeTrack($('ac-track'), true);
  const pfTrackKeys = makeTrack($('pf-track'));

  // A thumbnail (Dec 12, Adrian: "keep the area thumbnail images"): the area's still once reached; a reached boss with no still yet, him
  // drawn small (once, when it shows: drawStance sizes to the box); locked, a lock.
  function setThumb(el, stop, how) {
    const still = how !== 'locked' && stop.area <= SHOTS;
    el.className = `as-thumb${how === 'locked' ? ' locked' : ''}`;
    el.style.backgroundImage = still ? `url('shots/area-${stop.area}.jpg')` : '';
    el.dataset.boss = !still && how !== 'locked' && stop.kind === 'fight' ? STOPS.indexOf(stop) : '';
    if (how === 'locked') el.innerHTML = ICON.locked;
    else if (!el.dataset.boss) el.textContent = '';
  }
  function paintThumbs() {
    for (const el of areas.querySelectorAll('.as-thumb[data-boss]:not([data-boss=""])')) {
      if (el.dataset.drawn === el.dataset.boss || !el.getClientRects().length) continue;
      el.dataset.drawn = el.dataset.boss;
      const c = Object.assign(document.createElement('canvas'), { className: 'as-thumb-boss' });
      el.replaceChildren(c);
      paintStance(c, STOPS[+el.dataset.boss], true);
    }
  }

  // A region's area to open on: where you're up to if it's there, else its last one you've reached, else its first.
  function openRegion(s) {
    if (!regionOpen(s)) return;
    let at = s.first;
    for (let i = s.first; i <= s.last; i++) if (seenAt(i)) at = i;
    select(at);
    focusPicked();
  }
  // A / D: the next card, on into the next region while it's open.
  function stepPick(dx) {
    const to = picked + dx;
    // Route lists the locked ones too, so its keys walk onto them.
    if (to < 0 || to >= STOPS.length || (!wide && regionOf(to) !== regionOf(picked) && !regionOpen(regionOf(to)))) return false;
    select(to);
    return true;
  }
  function stepTier(dx) {
    const at = TIERS.indexOf(save.diff ?? 'medium');
    const to = TIERS[Math.max(0, Math.min(TIERS.length - 1, at + dx))];
    if (to !== save.diff) pickTier(to);
    (document.activeElement?.closest('#pf-track') ? pfTrackKeys : trackKeys).find((t) => t.tier === to).b.focus({ preventScroll: true });
  }
  function pickTier(tier) {
    save = onDiff(tier);
    refresh();
    fillTrack();
    fillGo();
    if (!pf.hidden) fillPrefight();
  }

  // Keys over the areas (keyboard and pad; client.js's `navKey` turns a key into a move, remaps included), by place, as Spotlight stacks
  // them (the track up left, the regions over the strip, the cards at the foot): on the cards A / D walk them (on across regions), W goes
  // up to the regions, S to the main button. On the regions A / D open the next, W goes up to the track, S back to the cards. On the track
  // A / D change it, S comes back down. From the main button W goes back to the cards. J on a card presses the main button
  // (client.js `pressFocused`).
  addEventListener(
    'keydown',
    (e) => {
      // Only on the home itself: the pane stays 'areas' after Fight, and in play this ate WASD and the arrows (Dec 12).
      if (hub.hidden || document.body.dataset.screen !== 'map' || paneOpen() !== 'areas' || [...document.querySelectorAll('.overlay:not(#trail)')].some((o) => !o.hidden && o.getClientRects().length)) return;
      const d = tools.navKey?.(e);
      if (!d || e.target.closest?.('.hub-tabs, .as-head')) return;
      const [dx, dy] = d;
      const t = e.target;
      const toDetail = () => [$('trail-go'), $('as-side'), trackKeys.find((k) => k.b.tabIndex === 0).b].find((b) => !b.hidden).focus({ preventScroll: true });
      // Route (PC): the rail goes up and down (W / S walk the stops, on across regions), D crosses to the words; there W / S go between
      // the track and the main key, A comes back to the rail ("A goes back a column").
      if (wide) {
        if (t.closest?.('#ac-track')) {
          if (dx) stepTier(dx);
          else if (dy > 0) toDetail();
          else return;
        } else if (t.closest?.('.ac-region')) {
          let j = regionKeys.findIndex((r) => r.b === t.closest('.ac-region')) + dy;
          while (dy && regionKeys[j] && !regionOpen(regionKeys[j].s)) j += dy;
          if (dx > 0) toDetail();
          else if (dy && regionKeys[j]) (openRegion(regionKeys[j].s), regionKeys[j].b.focus({ preventScroll: true }), showRow(regionKeys[j].b));
          else return;
        } else if (t.closest?.('#as-detail')) {
          if (dx < 0) focusPicked();
          else if (dy < 0 && !$('ac-diff').classList.contains('off')) trackKeys.find((k) => k.b.tabIndex === 0).b.focus({ preventScroll: true });
          else return;
        } else if (dy) (stepPick(dy), focusPicked());
        else if (dx > 0) toDetail();
        else return;
        e.preventDefault();
        e.stopImmediatePropagation();
        onBrowse();
        return;
      }
      if (t.closest?.('#ac-track')) {
        if (dx) stepTier(dx);
        else if (dy > 0) regionKeys.find((r) => r.s === regionOf(picked)).b.focus({ preventScroll: true });
        else return;
      } else if (t.closest?.('#ac-regions')) {
        const k = regionKeys.findIndex((r) => r.b === t.closest('.ac-region'));
        const r = regionKeys[k + dx];
        if (dx && r && regionOpen(r.s)) (openRegion(r.s), r.b.focus({ preventScroll: true }));
        else if (dy > 0) focusPicked();
        else if (dy < 0 && !$('ac-diff').classList.contains('off')) trackKeys.find((k) => k.b.tabIndex === 0).b.focus({ preventScroll: true });
        else if (!dx) return;
      } else if (t.closest?.('#as-detail')) {
        if (dy < 0) focusPicked();
        else return;
      } else if (dx) {
        stepPick(dx);
        focusPicked();
      } else if (dy < 0) regionKeys.find((r) => r.s === regionOf(picked)).b.focus({ preventScroll: true });
      else ([$('trail-go'), $('as-side'), trackKeys.find((k) => k.b.tabIndex === 0).b].find((b) => !b.hidden)).focus({ preventScroll: true });
      e.preventDefault();
      e.stopImmediatePropagation();
      onBrowse();
    },
    true,
  );
  function focusPicked() {
    cards[picked]?.b.focus({ preventScroll: true });
  }

  // The picked card marked, its region's cards shown, its region's plate lit.
  function markPicked() {
    if (!save) return;
    const s = regionOf(picked);
    for (const c of cards) {
      const on = c.n.i === picked;
      c.b.hidden = !wide && (c.n.i < s.first || c.n.i > s.last);
      // A side quest's card names the quest while it's the one picked.
      const side = sideOf(c.n);
      if (side && seenAt(c.n.i)) {
        const [, name, kind] = c.b.querySelector('.ac-words').children;
        name.textContent = on && pickedSide ? side.name : nameOf(STOPS[c.n.i]);
        kind.textContent = on && pickedSide ? 'Side quest' : KIND[STOPS[c.n.i].kind];
      }
      c.b.classList.toggle('picked', on);
      c.b.classList.toggle('side-on', on && pickedSide);
      c.b.setAttribute('aria-current', on ? 'true' : 'false');
    }
    for (const r of regionKeys) {
      const on = r.s === s;
      r.b.classList.toggle('on', on);
      r.b.setAttribute('aria-current', on ? 'true' : 'false');
    }
  }

  // The track for the picked area: the one you'll play ringed, your best here lit, and one line: its name, its medal and what it adds
  // to your points here (or that it's your best already), then what it's like.
  // The boss's set on the picked stop, if it has one (campaign.js BOSS_SETS); a piece's slot and number; whether it's yours.
  const setHere = () => (pickedSide || STOPS[picked]?.kind !== 'fight' || !playable(picked) ? null : (BOSS_SETS.find((b) => b.areas.includes(STOPS[picked].area)) ?? null));
  const pieceOf = (set, tier) => set?.cloth.find((id) => pieceTier(id) === tier) ?? null;
  const partOf = (id) => { const [, k, n] = id.match(/^([a-z]+)(\d+)$/); return [k, Number(n)]; };
  const ownPiece = (id) => save.closet.includes(id);
  function fillTrack() {
    const now = save.diff ?? null;
    const gives = scores(picked, pickedSide);
    const best = gives && beat(picked) ? medalOf(save, picked) : null;
    const set = setHere();
    $('ac-track').classList.toggle('pieces', !!set);
    $('ac-diff').classList.toggle('pieces', !!set);
    $('ac-diff-hint').hidden = !set;
    // A win takes that difficulty's piece and every easier one (campaign.js `earnSets`); the words and the lit tiles say so.
    if (set) $('ac-diff-hint').textContent = `Beat ${set.boss}: that piece and every easier one`;
    const nowAt = TIERS.indexOf(now);
    for (const { tier, b } of [...trackKeys, ...pfTrackKeys]) {
      const d = DIFFICULTIES[tier];
      // The Spotlight's card shows the piece; the pre-fight's track stays gems.
      const art = b.querySelector('.ac-piece');
      const id = art ? pieceOf(set, tier) : null;
      if (art) {
        art.hidden = !id;
        if (id && art.dataset.id !== id) {
          art.dataset.id = id;
          clothesIcon(art, ...partOf(id));
        }
      }
      b.classList.toggle('got', !!id && ownPiece(id));
      b.classList.toggle('shut', !!id && !ownPiece(id));
      b.classList.toggle('gets', !!id && !ownPiece(id) && TIERS.indexOf(tier) <= nowAt);
      // The difficulty's colours ride on the card, for its reward plate (ink.css `.ac-track.pieces`).
      b.classList.toggle(`medal-${tier}`, !!art);
      b.classList.toggle('on', tier === now);
      b.classList.toggle('won', tier === best);
      b.setAttribute('aria-checked', String(tier === now));
      const piece = id ? `, wins ${CLOTHES[partOf(id)[0]][partOf(id)[1]].name}${ownPiece(id) ? ', yours' : ''}` : '';
      b.setAttribute('aria-label', `${d.label}, ${d.medal} medal${tier === best ? ', your best here' : ''}${piece}`);
      b.title = `${d.label} · ${d.medal}`;
      b.tabIndex = tier === (now ?? 'medium') ? 0 : -1;
    }
    // Under the track (Dec 16, reworded): the medal and what it's worth, then on a boss with a set the piece it wins, then how they fight.
    const line = $('ac-track-line');
    const head = document.createElement('b');
    const about = document.createElement('span');
    let win = null;
    if (!now) {
      head.textContent = 'Pick one';
      about.textContent = 'How hard the bosses and the men on the roads fight.';
    } else {
      const d = DIFFICULTIES[now];
      const pts = (n) => `${n} ${n === 1 ? 'pt' : 'pts'}`;
      const up = best ? TIERS.indexOf(now) - TIERS.indexOf(best) : 1;
      const gain = !gives ? 'no medal here' : !best ? `${d.medal} medal · ${pts(d.pts)}` : up > 0 ? `${d.medal} medal · +${pts(d.pts - DIFFICULTIES[best].pts)}` : up === 0 ? `${d.medal} medal · your best` : `your best here is ${DIFFICULTIES[best].medal}`;
      head.textContent = `${d.label} · ${gain}`;
      about.textContent = d.blurb;
      const id = pieceOf(set, now);
      if (id) {
        const name = CLOTHES[partOf(id)[0]][partOf(id)[1]].name;
        win = document.createElement('em');
        win.className = `ac-track-win${ownPiece(id) ? ' got' : ''}`;
        const fresh = set.cloth.filter((p) => !ownPiece(p) && TIERS.indexOf(pieceTier(p)) <= nowAt).sort((a, b) => TIERS.indexOf(pieceTier(a)) - TIERS.indexOf(pieceTier(b)));
        const from = fresh.length ? DIFFICULTIES[pieceTier(fresh[0])].label : '';
        win.textContent = !fresh.length ? `${name} · yours`
          : fresh.length === 1 ? `Wins the ${CLOTHES[partOf(fresh[0])[0]][partOf(fresh[0])[1]].name}`
          : fresh.length === set.cloth.length ? `Wins the whole set, all ${fresh.length} pieces`
          : `Wins ${fresh.length} pieces, ${from} to ${d.label}`;
      }
    }
    line.replaceChildren(...[head, win, about].filter(Boolean));
    // The pre-fight's line keeps to the medal: its track has no pieces.
    $('pf-track-line').replaceChildren(head.cloneNode(true), about.cloneNode(true));
    // Beside what you win: the boss's set, its headgear for a picture, how much of it is yours.
    $('as-set').hidden = !set;
    if (set) {
      const art = $('as-set-art');
      if (art.dataset.id !== set.cloth[0]) {
        art.dataset.id = set.cloth[0];
        clothesIcon(art, ...partOf(set.cloth[0]));
      }
      $('as-set-label').textContent = `Set · ${set.cloth.filter(ownPiece).length} of ${set.cloth.length}`;
      $('as-set-name').textContent = set.name;
    }
  }

  // The main button: only when there's something to do; its word by kind and whether you've done it; its name says the difficulty too.
  function fillGo() {
    const go = $('trail-go');
    const can = playable(picked);
    const fight = STOPS[picked].kind === 'fight' && !pickedSide;
    go.hidden = !can;
    go.disabled = !can;
    go.textContent = fight ? (beat(picked) ? 'Fight again' : 'Fight') : beat(picked) && !pickedSide ? 'Run again' : 'Run';
    go.setAttribute('aria-label', `${go.textContent} on ${DIFFICULTIES[save.diff ?? 'medium'].label}`);
  }

  // A boss in his stance, lit, or his dark shape (the player card's medal cells use it).
  function paintStance(c, stop, lit) {
    drawStance(c, stop.hero, { mech: !!stop.mech, duo: stop.also != null, flip: !cardFlip(stop.hero) });
    if (lit) return;
    const g = c.getContext('2d');
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#2e281e';
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
  }

  // The area's name on one line (Dec 15, Adrian: "if it exceed the font size adapts and smaller itself", PC, tablet and phone): drawn
  // at its full size first, then shrunk by as much as it overflows its box (ink.css `.ac-title`: as wide as the room left of the boss).
  function fitTitle() {
    const t = $('trail-name');
    t.style.fontSize = '';
    if (!t.getClientRects().length || t.scrollWidth <= t.clientWidth) return;
    const full = parseFloat(getComputedStyle(t).fontSize);
    t.style.fontSize = `${Math.floor((full * t.clientWidth * 0.97) / t.scrollWidth)}px`;
  }
  // Tourney arrives after the first measure: measure again once it's in.
  document.fonts?.ready.then(() => save && fitTitle());

  // The picked area's boss (a fight you've reached): drawn in his stance, standing over the strip on the right.
  let areaBoss = null;
  // The pick and region last shown, so the rise-ins (`select`) play only on a change.
  let lastShown = null;
  let lastRegion = null;
  function drawAreaBoss() {
    const c = $('as-boss');
    c.hidden = areaBoss === null;
    if (areaBoss === null || !c.getClientRects().length) return;
    // Route (PC): he faces right, into the words beside him; Spotlight (a phone): left, at the name.
    drawStance(c, areaBoss.hero, { mech: areaBoss.mech, duo: areaBoss.duo, flip: wide ? cardFlip(areaBoss.hero) : !cardFlip(areaBoss.hero), air: [0.5, 0.25] });
  }

  // The picked area: its card, and the foot. side: the side quest under stop i (Area 11's hidden cave) rather than the stop.
  function select(i, side = false) {
    picked = i;
    pickedSide = side && map.sides.some((s) => s.i === i);
    if (isDev(save) && chapter === 1)
      try {
        localStorage.setItem(DEV_AT, i);
      } catch {}
    const stop = STOPS[i];
    const can = playable(i);
    const seen = seenAt(i);
    const fight = stop.kind === 'fight' && !pickedSide;
    const boss = fight && seen ? heroOf(stop.hero) : null;
    const road = pickedSide ? stop.road.then : stop.road;
    const known = pickedSide ? can : seen;
    const st = pickedSide ? (can ? 'next' : 'locked') : stateOf(i);
    // The kicker: number, kind (not on a locked one: its number is the title then), state.
    $('as-no').textContent = `Area ${areaNo(i)}`;
    $('as-no').hidden = !known;
    $('as-kind').textContent = known ? KIND[pickedSide ? 'side' : stop.kind] : '';
    $('as-kind').hidden = !known;
    $('as-stamp').textContent = pickedSide && can ? 'Open' : STATE_WORD[st];
    $('as-stamp').className = `as-stamp ${st}`;
    // The name, big over the picture; a locked one is only its number.
    $('trail-name').textContent = !known ? `Area ${areaNo(i)}` : pickedSide ? road.name : stop.mech ? `Mech ${heroOf(stop.hero).name}` : nameOf(stop);
    $('trail-name').classList.toggle('ink-kv', misreads($('trail-name').textContent));
    // The picture behind everything: the area's still once reached (a side quest's area's too); else a dark stage, the boss on it.
    const still = known && stop.area <= SHOTS;
    // A new picture crossfades over the old one (ink.css `.ac-still`), the old one goes once it's covered.
    const look = chapter === 2 ? 'shade' : !known ? 'locked' : still ? `shots/area-${stop.area}.jpg` : 'dark';
    const was = $('ac-still');
    if (was.dataset.look !== look) {
      const pic = document.createElement('i');
      pic.id = 'ac-still';
      pic.className = `ac-still${still ? '' : chapter === 2 ? ' shade' : known ? ' dark' : ' locked'}`;
      pic.dataset.look = look;
      if (still) pic.style.backgroundImage = `url('${look}')`;
      was.removeAttribute('id');
      was.after(pic);
      setTimeout(() => was.remove(), 450);
    }
    // The words and the boss rise in again, only when the pick changes (ink.css `.anew`).
    const replay = (el) => (el.classList.remove('anew'), void el.offsetWidth, el.classList.add('anew'));
    if (`${i}${pickedSide}` !== lastShown) [$('as-detail'), $('as-boss')].forEach(replay);
    if (!wide && regionOf(i) !== lastRegion) replay($('ac-cards'));
    lastShown = `${i}${pickedSide}`;
    lastRegion = regionOf(i);
    $('trail-text').textContent = pickedSide
      ? can
        ? road.tip
        : `Reach Area ${stop.area} to find it.`
      : !seen
        ? chapter === 2 && i === 0
          ? 'Opens once Chapter 1 is done.'
          : `Clear Area ${areaNo(Math.max(0, i - 1))} to open it.`
        : !stop.open
          ? 'This area is on its way.'
          : fight && stop.also != null
            ? `Walk to their shrine and defeat ${stop.name} together.`
            : fight
              ? `Defeat ${boss.full} and absorb the power of ${boss.skill}.`
              : `${stop.road.tip}${stop.road.checks.length ? ' Reach the gate at the far end.' : ''}`;
    // The boss stands big on the right.
    areaBoss = chapter === 2 ? { hero: PARKER } : fight && seen ? { hero: stop.hero, mech: !!stop.mech, duo: stop.also != null } : null;
    // What you win (a fight) or what your L is locked to (a road).
    const shown = fight ? stop.hero : pickedSide ? null : stop.as;
    $('as-win').hidden = !known || shown == null;
    if (known && shown != null) {
      $('as-win-art').innerHTML = gearIcon(shown);
      $('as-win-label').textContent = fight ? (beat(i) ? 'Gear · yours' : 'Gear') : stop.own ? 'Your own gear' : 'L locked to';
      $('as-win-name').textContent = GEAR[shown][1];
    }
    // A side quest here: its own key beside the main one, and from it, the way back to its area.
    const sq = map.sides.find((s) => s.i === i);
    $('as-side').hidden = !sq || !playable(i);
    if (sq) $('as-side').textContent = pickedSide ? `Back to Area ${stop.area}` : `Side quest: ${sq.name}`;
    // The difficulty and the one main button, only when there's something to do.
    $('ac-diff').classList.toggle('off', !can); // kept in place, unseen (ink.css), so the words keep their height
    fillTrack();
    fillGo();
    markPicked();
    showRow();
    requestAnimationFrame(() => (paintThumbs(), drawAreaBoss(), fitTitle()));
  }
  $('as-side').addEventListener('click', () => (onBrowse(), select(picked, !pickedSide)));

  // Your face at the top bar's far right, in what you wear.
  // Drawn whole off screen, then only his head (x 18-50, y 17-49 of 72) fills the circle: the whole body reads as nothing at 38 px.
  const avatarBody = Object.assign(document.createElement('canvas'), { width: 576, height: 576 });
  const drawAvatar = () => {
    face(avatarBody, SNIPER);
    const c = $('hub-avatar');
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(avatarBody, 144, 136, 256, 256, 0, 0, c.width, c.height);
    frameEl($('hub-avatar-box'), frameOf(save.wear));
  };

  function refresh() {
    const diff = save.diff ?? 'medium';
    $('trail-diff').className = `hub-chip medal-${diff}`;
    $('trail-diff').innerHTML = `<i class="lb-gem"></i><span class="hub-chip-words"><small>Difficulty</small><b>${DIFFICULTIES[diff].label}</b></span>`;
    drawAvatar();
    $('hub-coins').innerHTML = `<i class="lb-coin"></i>${(save.coins ?? 0).toLocaleString('en')}`;
    $('hub-dev').hidden = !isDev(save);
    // Your rank by your name, from your medals.
    const points = medalPoints(save);
    const r = rankOf(points);
    $('hub-rank-gem').className = `lb-gem${r ? ` medal-${r.tier}` : ''}`;
    $('hub-rank').textContent = `${r ? r.label : 'Unranked'} · ${points} pt${points === 1 ? '' : 's'}`;
    $('hub-you-name').textContent = save.name || 'You';
    $('hub-you-name').classList.toggle('ink-kv', misreads(save.name || 'You'));
    // Play names where you're up to: the furthest area, or the chapter done.
    const next = STOPS[save.done];
    $('hub-play-area').textContent = next ? `Area ${next.area}` : 'Chapter 1';
    $('hub-play-name').textContent = next ? nameOf(next) : 'Cleared';
    $('hub-play-name').classList.toggle('ink-kv', misreads($('hub-play-name').textContent));
    // Play's areas: each card's state, still, name and medal; each region's count and points.
    for (const c of cards) {
      const i = c.n.i;
      const stop = STOPS[i];
      const st = stateOf(i);
      const known = st !== 'locked';
      // By class: the picked card also holds the boss's canvas.
      const [thumb, gem, sq, words] = ['.as-thumb', '.ac-gem', '.ac-sq', '.ac-words'].map((q) => c.b.querySelector(q));
      setThumb(thumb, stop, known ? 'stop' : 'locked');
      for (const s of ['done', 'next', 'soon', 'locked']) c.b.classList.toggle(s, s === st);
      const [num, name, kind] = words.children;
      num.textContent = areaNo(i);
      // Locked: no name, no kind; the first one says what opens it.
      // No "The" on the strip (Adrian, Dec 15: "too long and unnecessary"); the title above keeps it.
      name.textContent = known ? (stop.mech ? `Mech ${heroOf(stop.hero).name}` : nameOf(stop)).replace(/^The /, '') : '';
      kind.textContent = known ? `${KIND[stop.kind]}${st === 'next' ? ' · Next' : st === 'soon' ? ' · Soon' : ''}` : i === (chapter === 2 ? 0 : save.done + 1) ? `After Area ${areaNo(i) - 1}` : 'Locked';
      const m = st === 'done' && scores(i, false) ? medalOf(save, i) : null;
      gem.className = `ac-gem lb-gem${DIFFICULTIES[m] ? ` medal-${m}` : ''}`;
      gem.hidden = !DIFFICULTIES[m];
      gem.title = DIFFICULTIES[m] ? `${DIFFICULTIES[m].medal} medal` : '';
      const side = sideOf(c.n);
      sq.hidden = !side || !playable(i);
      c.b.setAttribute('aria-label', `Area ${areaNo(i)}${known ? `: ${name.textContent}, ${KIND[stop.kind]}` : ''}, ${STATE_WORD[st].toLowerCase()}${DIFFICULTIES[m] ? `, ${DIFFICULTIES[m].medal} medal` : ''}${sq.hidden ? '' : ', has a side quest'}`);
    }
    for (const { s, b } of regionKeys) {
      const open = regionOpen(s);
      let won = 0;
      let pts = 0;
      for (let i = s.first; i <= s.last; i++) {
        if (beat(i)) won++;
        if (beat(i) && scores(i, false)) pts += DIFFICULTIES[medalOf(save, i)]?.pts ?? 0;
      }
      const all = s.last - s.first + 1;
      const [name, meta, bar] = b.children;
      const title = chapter === 2 ? `Areas ${areaNo(s.first)} to ${areaNo(s.last)}` : s.region.name;
      name.textContent = title.replace(/^The /, '');
      meta.children[0].textContent = `${won}/${all}`;
      meta.children[1].textContent = pts ? `${pts} ${pts === 1 ? 'pt' : 'pts'}` : '';
      bar.firstElementChild.style.width = `${(100 * won) / all}%`;
      b.disabled = !open;
      b.classList.toggle('locked', !open);
      b.classList.toggle('done', won === all);
      b.setAttribute('aria-label', `${title}: ${open ? `${won} of ${all} cleared${pts ? `, ${pts} points` : ''}` : 'locked'}`);
    }
    const doneCount = Math.min(save.done, STOPS.length);
    const here = chapter === 2 ? [0, 0] : [doneCount, points];
    $('as-count').textContent = `${here[0]} of ${STOPS.length} cleared`;
    $('as-pts').textContent = `${here[1]} ${here[1] === 1 ? 'pt' : 'pts'}`;
    $('as-bar').style.width = `${(100 * here[0]) / STOPS.length}%`;
    $('hub-progress').textContent = `Chapter 1 · ${doneCount} of ${STOPS.length} cleared`;
    drawNext();
    refreshDots();
    markPicked();
  }

  // ---------- The Lobby's views (Dec 11, Adrian: "like a real video game home"; Ink) ----------
  // 'lobby': you in the middle, your things left, the board and the modes right. 'areas' (Play): the chapter's areas, the poster and
  // Fight. 'ch2': the same page, all locked. 'pvp', 'practice': their panel. Back (K) goes home to the lobby. The still behind is the area you're up to, or on
  // 'areas' the picked one. Layout and words mine, from his picks.
  const hereArea = () => STOPS[Math.min(save.done, STOPS.length - 1)].area;
  // You, standing, drawn once at the size on screen (a slow breath is CSS's, so nothing redraws per frame).
  const drawLobbyYou = () => {
    const c = $('hub-you');
    if (save && c.getClientRects().length) idleYou(c);
    drawNext();
    drawShopCard($('hub-shop-card'));
    drawEventCard();
  };
  // The next fight's card over Play on a PC (Dec 12, his pick, kept off the middle so the fight behind shows): the boss on his lit
  // stage, a road's still, or the chapter done. Drawn when it shows (fillBossCard sizes to the box).
  function drawNext() {
    const c = $('hub-next');
    if (!save || !c.getClientRects().length) return;
    const done = save.done >= STOPS.length;
    const stop = STOPS[Math.min(save.done, STOPS.length - 1)];
    const boss = !done && stop.kind === 'fight';
    c.classList.toggle('road', !boss);
    c.style.setProperty('--still', `url('shots/area-${Math.min(stop.area, SHOTS)}.jpg')`);
    if (boss) fillBossCard(c, stop.hero, { mech: !!stop.mech, duo: stop.also != null });
    const name = done ? 'Cleared' : nameOf(stop);
    $('hub-next-area').textContent = done ? 'Chapter 1' : `Area ${stop.area} · Up next`;
    $('hub-next-name').textContent = name;
    $('hub-next-name').classList.toggle('ink-kv', misreads(name));
    $('hub-next-line').textContent = done ? 'Replay any area' : boss ? rankLine(stop.hero) : 'Road';
    $('hub-play').setAttribute('aria-label', `Play: ${$('hub-next-area').textContent}, ${name}`);
  }
  // Dec 12 (Adrian: "I don't want them taking fullscreen, none should, including the play button"): the Lobby stays laid out as it is
  // (data-view stays 'lobby') and a view opens as a modal over it, dimmed behind: data-pane names it ('areas', 'friends', 'pvp',
  // 'practice'). The Lobby behind is inert while one is open; the chapter tabs ride in the areas' page.
  const dim = Object.assign(document.createElement('div'), { className: 'hub-dim' });
  dim.addEventListener('click', () => setView('lobby'));
  hub.querySelector('.hub-mid').append(dim);
  // Dec 13 (Adrian: "instead of modal, make them look fullscreen when i click pvp, do the same on the play modal, use the background we
  // have"): Play and PvP fill the screen, PvP over the Back Room (backroom.js); the other views stay modals.
  const roomCanvas = Object.assign(document.createElement('canvas'), { className: 'hub-room' });
  roomCanvas.setAttribute('aria-hidden', 'true');
  hub.querySelector('.hub-mid').append(roomCanvas);
  const backRoom = runBackRoom(roomCanvas);
  const chapterTabs = hub.querySelector('.hub-tabs');
  const lobbyParts = () => [hub.querySelector('.hub-top'), ...hub.querySelectorAll('.hub-mid > :is(.hub-side, .hub-stage, .hub-modes, .hub-board, .hub-cards)')];
  const paneOpen = () => hub.dataset.pane ?? null;
  function setView(v) {
    const to = v === 'ch2' ? 2 : 1;
    if (v === 'ch2') v = 'areas';
    if (to !== chapter) {
      if (to === 2) chapterOnePick = [picked, pickedSide];
      chapter = to;
      [picked, pickedSide] = to === 2 ? [0, false] : chapterOnePick;
      lastShown = lastRegion = null;
      refresh();
    }
    hub.dataset.view = 'lobby';
    if (v === 'lobby') delete hub.dataset.pane;
    else hub.dataset.pane = v;
    const pane = v === 'lobby' ? null : v === 'areas' ? 'map' : v;
    for (const p of hub.querySelectorAll('.hub-pane')) p.hidden = p.dataset.pane !== pane;
    for (const el of lobbyParts()) el.inert = v !== 'lobby';
    if (pane === 'map') areas.querySelector(wide ? '.ac-strip' : '.as-head').prepend(chapterTabs);
    else hub.querySelector('.hub-top').insertBefore(chapterTabs, hub.querySelector('.hub-meta'));
    for (const t of hub.querySelectorAll('.hub-tab')) {
      const on = pane === 'map' && t.dataset.pane === (chapter === 2 ? 'ch2' : 'map');
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', String(on));
    }
    hub.classList.remove('show-board');
    // Play's Spotlight covers the screen with its own picture (Dec 15), so the Back Room runs only behind PvP.
    if (v === 'pvp') requestAnimationFrame(() => backRoom.start());
    if (v === 'areas') {
      select(picked, pickedSide);
      fit();
      showRow(undefined, true);
      focusPicked();
    } else {
      if (v === 'lobby') (drawLobbyYou(), showNews(newsAt), countOnline(), $('hub-play').focus({ preventScroll: true }), requestAnimationFrame(() => boardStale && fillBoard()));
      if (v === 'friends') fillFriends();
      else hub.querySelector(`.hub-pane[data-pane='${v}'] :is(input, .key-gold, .hub-go, button)`)?.focus({ preventScroll: true });
    }
  }
  for (const tab of hub.querySelectorAll('.hub-tab')) tab.addEventListener('click', () => setView(tab.dataset.pane === 'map' ? 'areas' : tab.dataset.pane));
  for (const b of hub.querySelectorAll('.hub-mode')) b.addEventListener('click', () => (onBrowse(), setView(b.dataset.view)));
  for (const b of hub.querySelectorAll('.hub-back-btn')) b.addEventListener('click', () => setView('lobby'));
  $('hub-play').addEventListener('click', () => {
    onBrowse();
    select(Math.min(save.done, STOPS.length - 1));
    setView('areas');
  });
  $('hub-clothes').addEventListener('click', () => openSquad('clothes'));
  // No rune found yet (Dec 12, Adrian): the button is locked and shakes instead of opening.
  $('hub-runes').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (!b.classList.contains('locked')) return openSquad('runes');
    b.classList.remove('shake');
    void b.offsetWidth;
    b.classList.add('shake');
  });

  // ---------- Your card and theirs (Dec 11, playercard.js): your plate opens yours, a board row theirs ----------
  const card = createCard({
    getSave: () => save,
    setBehind,
    onRename: () => $('trail-you').click(),
    onAccount: () => $('account-open').click(),
    onFriends: () => (paneOpen() === 'friends' && fillFriends(), countOnline()),
    paintBoss: paintStance,
    areaName: nameOf,
    faceOf: (wear) => faceOf(wear),
    // Your border (frames.js): into your wear, so the board and others' view of your card get it; null takes it off.
    onFrame: (id) => {
      const { frame, ...w } = save.wear;
      save = onWear(id ? { ...w, frame: id } : w);
      drawAvatar();
      fillYou(boardKind, null);
      return save;
    },
    still: (stop) => (stop.area <= SHOTS ? `url('shots/area-${stop.area}.jpg')` : ''),
  });
  $('hub-card-open').addEventListener('click', () => card.open(null));

  // ---------- Friends (Dec 11, his pick): who you've added, who's online, Invite; find anyone's card by name ----------
  const ROOM_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const touchScreen = () => document.documentElement.classList.contains('touch');
  // Invite: a new room's link to your clipboard (a phone's share sheet), then into that room to wait for them.
  async function invite(btn) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => ROOM_LETTERS[n % ROOM_LETTERS.length]).join('');
    const url = `${location.origin}${location.pathname}?room=${code}`;
    try {
      if (touchScreen() && navigator.share) await navigator.share({ title: 'Parcade', text: `Join my Parcade room: ${code}`, url });
      else await navigator.clipboard.writeText(url);
      btn.textContent = 'Link copied';
    } catch {
      btn.textContent = `Room ${code}`;
    }
    setTimeout(() => (location.href = url), 900);
  }
  async function fillFriends() {
    const rows = $('friend-rows');
    const note = $('friend-note');
    rows.replaceChildren();
    if (!signedIn()) {
      note.textContent = 'Sign in to keep a friends list.';
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'key key-gold', textContent: 'Sign in' });
      b.addEventListener('click', () => $('account-open').click());
      const li = document.createElement('li');
      li.className = 'friend-empty';
      li.append(b);
      return rows.append(li);
    }
    note.textContent = 'Loading your friends.';
    const list = await myFriends();
    if (paneOpen() !== 'friends') return;
    if (!list) return void (note.textContent = cardsMissing() ? 'Friends open soon.' : 'Your friends could not be loaded. Check your connection.');
    note.textContent = list.length ? '' : 'No friends yet. Open a card from the leaderboard and add them.';
    rows.replaceChildren(
      ...list.map((f) => {
        const li = document.createElement('li');
        const on = isOnline(f.last_seen);
        li.classList.toggle('online', on);
        const r = rankOf(f.points);
        li.innerHTML = `<i class="friend-dot"></i><span class="friend-words"><b></b><small></small></span><i class="rank-badge${r ? ` medal-${r.tier}` : ''}"></i><em class="num"></em>`;
        li.querySelector('b').textContent = f.name;
        li.querySelector('b').classList.toggle('ink-kv', misreads(f.name));
        li.querySelector('small').textContent = [f.title, seenText(f.last_seen)].filter(Boolean).join(' · ');
        li.querySelector('em').textContent = `${f.points} pts`;
        const view = Object.assign(document.createElement('button'), { type: 'button', className: 'key key-small', textContent: 'Card' });
        view.addEventListener('click', () => card.open(f.name));
        li.append(view);
        if (on) {
          const inv = Object.assign(document.createElement('button'), { type: 'button', className: 'key key-small key-gold', textContent: 'Invite' });
          inv.addEventListener('click', () => invite(inv));
          li.append(inv);
        }
        return li;
      }),
    );
  }
  $('hub-friends').addEventListener('click', () => (onBrowse(), setView('friends')));
  // How many of your friends are in the game now, on the Friends key; checked as the Lobby opens and each minute while it shows.
  const onlineTag = Object.assign(document.createElement('small'), { className: 'hub-online', hidden: true });
  $('hub-friends').append(onlineTag);
  let onlineAsk = 0;
  async function countOnline() {
    const n = ++onlineAsk;
    const list = signedIn() ? await myFriends() : null;
    if (n !== onlineAsk) return;
    const on = list?.filter((f) => isOnline(f.last_seen)).length ?? 0;
    if (boardWho === 'friends' && !hub.hidden && !paneOpen()) fillBoard();
    onlineTag.hidden = !on;
    onlineTag.textContent = `${on} online`;
    $('hub-friends').setAttribute('aria-label', on ? `Friends, ${on} online` : 'Friends');
  }
  setInterval(() => !paneOpen() && !hub.hidden && !document.hidden && countOnline(), 60000);
  $('find-player').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('find-name').value.trim();
    if (name) card.open(name);
  });

  // ---------- The shop (Dec 11, his: real money later): greyed, "Coming soon" ----------
  // Dec 12: on a PC its card bottom left opens it (the chip's gone there); a phone keeps the chip.
  const shop = $('shop-soon');
  let shopFrom = null;
  const openShop = (e) => {
    shopFrom = e.currentTarget;
    setBehind(true);
    shop.hidden = false;
    $('shop-back').focus({ preventScroll: true });
  };
  $('hub-shop').addEventListener('click', openShop);
  $('hub-shop-card').addEventListener('click', openShop);
  const closeShop = () => {
    shop.hidden = true;
    setBehind(false);
    shopFrom?.focus({ preventScroll: true });
  };
  $('shop-back').addEventListener('click', closeShop);
  shop.addEventListener('click', (e) => e.target === shop && closeShop());

  // ---------- The event under the shop (Dec 14; vesper.js): Vesper, the Moth Queen. Its own level, kept apart from the campaign's ----------
  // Any level, as often as you like; the rewards for beating her come later (docs/vesper.md). Layout and words mine.
  const EVENT_DIFF = 'parcade-event-diff';
  const ev = $('vesper-event');
  let evFrom = null;
  let evPick = null;
  try {
    evPick = localStorage.getItem(EVENT_DIFF);
  } catch {}
  for (const [tier, d] of Object.entries(DIFFICULTIES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `event-level medal-${tier}`;
    b.dataset.diff = tier;
    b.setAttribute('role', 'radio');
    b.append(Object.assign(document.createElement('i'), { className: 'lb-gem' }), Object.assign(document.createElement('b'), { textContent: d.label }));
    b.addEventListener('click', () => (evPick === tier ? goEvent() : pickEvent(tier)));
    $('event-levels').append(b);
  }
  function pickEvent(tier) {
    evPick = DIFFICULTIES[tier] ? tier : 'medium';
    for (const b of $('event-levels').children) {
      b.classList.toggle('picked', b.dataset.diff === evPick);
      b.setAttribute('aria-checked', b.dataset.diff === evPick);
    }
    $('event-go').textContent = `Fight on ${DIFFICULTIES[evPick].label}`;
  }
  const openEvent = (e) => {
    evFrom = e?.currentTarget ?? $('hub-event-card');
    pickEvent(evPick ?? save?.diff ?? 'medium');
    setBehind(true);
    ev.hidden = false;
    $('event-go').focus({ preventScroll: true });
  };
  const closeEvent = (back = true) => {
    ev.hidden = true;
    setBehind(false);
    if (back) evFrom?.focus({ preventScroll: true });
  };
  function goEvent() {
    try {
      localStorage.setItem(EVENT_DIFF, evPick);
    } catch {}
    closeEvent(false);
    onEvent?.(evPick);
  }
  $('hub-event').addEventListener('click', openEvent);
  $('hub-event-card').addEventListener('click', openEvent);
  $('event-back').addEventListener('click', () => closeEvent());
  $('event-go').addEventListener('click', goEvent);
  ev.addEventListener('click', (e) => e.target === ev && closeEvent());
  // Its picture, painted when it shows at a new size.
  function drawEventCard() {
    const c = $('hub-event-card').querySelector('.hub-event-art');
    if (!c || !c.getClientRects().length) return;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (c.width === w && c.height === h) return;
    Object.assign(c, { width: w, height: h });
    paintEventCard(c);
  }

  // ---------- News (Dec 11, his pick; news.js): one item at a time, the next every 8 s unless you're on it; a dot until the newest is seen ----------
  // Dec 12 (his): the news comes from Supabase's news table (schema.sql: add a row, no upload); news.js until it answers, or offline.
  const NEWS_SEEN = 'parcade-news-seen';
  let newsAt = 0;
  let items = NEWS;
  let newsDots = [];
  function setNews(list) {
    items = list;
    newsDots = items.map((n, i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-news-pip' });
      b.setAttribute('aria-label', n.title);
      b.addEventListener('click', () => showNews(i));
      return b;
    });
    $('hub-news-dots').replaceChildren(...newsDots);
    $('hub-news').hidden = !items.length;
  }
  setNews(NEWS);
  liveNews().then((rows) => {
    if (rows?.length) (setNews(rows.map((r) => ({ at: String(r.at), tag: r.tag, title: r.title, text: r.body, area: r.area }))), showNews(0));
    loadMail();
  });
  function showNews(i) {
    if (!items.length) return;
    newsAt = (i + items.length) % items.length;
    const n = items[newsAt];
    const seen = localStorage.getItem(NEWS_SEEN) ?? '';
    $('hub-news-tag').textContent = n.tag;
    $('hub-news-at').textContent = new Date(`${n.at}T12:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' });
    $('hub-news-title').textContent = n.title;
    $('hub-news-text').textContent = n.text;
    $('hub-news-card').querySelector('.hub-dot').hidden = n.at <= seen;
    $('hub-news-card').classList.toggle('go', n.area != null);
    const card = $('hub-news-card');
    // Its picture: the area it's about, else the one you're up to.
    card.style.setProperty('--news-still', `url('shots/area-${Math.min(n.area ?? (save ? hereArea() : 1), SHOTS)}.jpg')`);
    card.classList.remove('turn');
    void card.offsetWidth;
    card.classList.add('turn');
    newsDots.forEach((b, k) => b.classList.toggle('on', k === newsAt));
    // Shown once, it's seen: the dot doesn't come back next visit.
    if (n.at > seen) localStorage.setItem(NEWS_SEEN, n.at);
  }
  setInterval(() => {
    // Only on the home itself (Dec 18: it turned on under every fight, a dropped frame each time).
    if (document.body.dataset.screen === 'map' && !paneOpen() && !hub.hidden && !document.hidden && !$('hub-news').matches(touchScreen() ? ':focus-within' : ':hover, :focus-within')) showNews(newsAt + 1);
  }, 8000);
  // Dec 14 (Adrian: "swiping there should move next or previous"): a sideways swipe on the card turns it; the tap that ends a swipe
  // doesn't open its area.
  let swipeX = null;
  let swiped = false;
  $('hub-news-card').addEventListener('pointerdown', (e) => ((swipeX = e.clientX), (swiped = false)));
  $('hub-news-card').addEventListener('pointerup', (e) => {
    const dx = swipeX == null ? 0 : e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) < 30) return;
    swiped = true;
    showNews(newsAt + (dx < 0 ? 1 : -1));
  });
  $('hub-news-card').addEventListener('click', () => {
    if (swiped) return void (swiped = false);
    const n = items[newsAt];
    const i = n.area == null ? -1 : STOPS.findIndex((s) => s.area === n.area);
    if (i < 0 || !seenAt(i)) return;
    select(i);
    setView('areas');
  });

  // ---------- Mail (Dec 12, Adrian): hearts on your card, who added you, and the news, newest first; a dot until you open it ----------
  const MAIL_SEEN = 'parcade-mail-seen';
  const mail = $('mail');
  let letters = [];
  async function loadMail() {
    const people = (await myMail()) ?? [];
    const news = items.map((n) => ({ kind: 'news', at: `${n.at}T12:00`, n }));
    letters = [...people, ...news].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const newest = letters[0] ? Date.parse(letters[0].at) : 0;
    $('hub-mail').querySelector('.hub-dot').hidden = newest <= +(localStorage.getItem(MAIL_SEEN) ?? 0);
  }
  function fillMail() {
    const day = (at) => new Date(at).toLocaleDateString('en', { month: 'short', day: 'numeric' });
    const rows = letters.map((m) => {
      const li = document.createElement('li');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: `mail-row mail-${m.kind}` });
      b.innerHTML = '<i class="mail-ico" aria-hidden="true"></i><span class="mail-words"><b></b><small></small></span><em></em>';
      const [, words, at] = b.children;
      words.firstChild.textContent = m.kind === 'news' ? m.n.title : m.name;
      words.lastChild.textContent = m.kind === 'news' ? m.n.text : m.kind === 'heart' ? 'Gave your card a heart.' : 'Added you as a friend.';
      at.textContent = day(m.at);
      b.addEventListener('click', () => {
        if (m.kind !== 'news') return void card.open(m.name);
        const i = m.n.area == null ? -1 : STOPS.findIndex((s) => s.area === m.n.area);
        if (i < 0 || !seenAt(i)) return;
        closeMail();
        select(i);
        setView('areas');
      });
      li.append(b);
      return li;
    });
    if (!signedIn()) {
      const li = Object.assign(document.createElement('li'), { className: 'mail-note' });
      li.textContent = 'Sign in to get hearts and friend adds here.';
      rows.unshift(li);
    }
    $('mail-rows').replaceChildren(...rows);
  }
  $('hub-mail').addEventListener('click', async () => {
    setBehind(true);
    mail.hidden = false;
    $('mail-back').focus({ preventScroll: true });
    fillMail();
    await loadMail();
    if (!mail.hidden) fillMail();
    if (letters[0]) localStorage.setItem(MAIL_SEEN, String(Date.parse(letters[0].at)));
    $('hub-mail').querySelector('.hub-dot').hidden = true;
  });
  const closeMail = () => {
    mail.hidden = true;
    setBehind(false);
    $('hub-mail').focus({ preventScroll: true });
  };
  $('mail-back').addEventListener('click', closeMail);
  mail.addEventListener('click', (e) => e.target === mail && closeMail());

  // ---------- Ping (Dec 12, Adrian): the round trip to the game server, top right ----------
  // One tiny no-cors request to the Worker every 5 s, only while the Lobby shows and the tab is in front (it answers 404 at once; a few
  // hundred bytes, nothing per frame). The best of the last three, so the first (DNS and TLS) and odd spikes don't show.
  const PING_URL = location.port === '8766' ? `http://${location.hostname}:8787/` : 'https://parcade.adriantulabut5747.workers.dev/';
  const pings = [];
  async function ping() {
    if (hub.hidden || document.hidden) return;
    const t = performance.now();
    const ok = await fetch(PING_URL, { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => false);
    pings.push(ok ? performance.now() - t : Infinity);
    if (pings.length > 3) pings.shift();
    const ms = Math.min(...pings);
    const bars = ms < 80 ? 3 : ms < 160 ? 2 : ms < Infinity ? 1 : 0;
    const el = $('hub-ping');
    el.dataset.bars = bars;
    el.lastChild.textContent = ms < Infinity ? `${Math.round(ms)} ms` : 'Offline';
    el.setAttribute('aria-label', ms < Infinity ? `Ping ${Math.round(ms)} ms` : 'Offline');
  }
  ping();
  setInterval(ping, 5000);

  // ---------- Red dots (Dec 11, his pick): something in Bag, Clothes or Runes you haven't looked at yet ----------
  // Per device. The first time, everything you already own counts as seen (no dots for old things).
  const SEEN = 'parcade-seen';
  const ownedNow = {
    gear: () => ownedGear(save.done).map(String),
    clothes: () => [...(save.closet ?? [])],
    runes: () => Object.keys(RUNES).filter((id) => ownsRune(save, id)),
  };
  const DOT_KEY = { gear: 'trail-bag', clothes: 'hub-clothes', runes: 'hub-runes' };
  const readSeen = () => {
    try {
      return JSON.parse(localStorage.getItem(SEEN));
    } catch {
      return null;
    }
  };
  function refreshDots() {
    $('hub-runes').classList.toggle('locked', !ownedNow.runes().length);
    let seen = readSeen();
    if (!seen) {
      seen = Object.fromEntries(Object.entries(ownedNow).map(([k, f]) => [k, f()]));
      localStorage.setItem(SEEN, JSON.stringify(seen));
    }
    for (const k in ownedNow) {
      const fresh = ownedNow[k]().some((x) => !seen[k]?.includes(x));
      $(DOT_KEY[k]).querySelector('.hub-dot').hidden = !fresh;
    }
  }
  function markSeen(k) {
    const seen = readSeen() ?? {};
    seen[k] = ownedNow[k]();
    localStorage.setItem(SEEN, JSON.stringify(seen));
    refreshDots();
  }

  // The start screen, once a page load (his): the logo over the still, "Press any key". The first key, click or tap only lifts it.
  const title = $('hub-title');
  // Signed out (Dec 17, Adrian): the press opens the sign-in card over the still, words gone, and the Lobby comes once it closes.
  function lift(e) {
    if (title.hidden || title.classList.contains('asking')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (title.classList.contains('ask')) return title.classList.replace('ask', 'asking'), openStartCard();
    title.hidden = true;
    onBrowse();
    $('hub-play').focus({ preventScroll: true });
  }
  addEventListener('keydown', lift, true);
  addEventListener('pointerdown', lift, true);
  new MutationObserver(() => {
    if (!$('account').hidden || !title.classList.contains('asking')) return;
    title.classList.remove('asking');
    title.hidden = true;
    onBrowse();
    $('hub-play').focus({ preventScroll: true });
  }).observe($('account'), { attributes: true, attributeFilter: ['hidden'] });
  // On a phone the leaderboard and the bag open as panels from the top bar.
  for (const b of hub.querySelectorAll('.hub-phone')) b.addEventListener('click', () => hub.classList.toggle(`show-${b.dataset.show}`));
  $('hub-dev-open').addEventListener('click', () => {
    const menu = $('hub-dev-menu');
    menu.hidden = !menu.hidden;
    $('hub-dev-open').setAttribute('aria-expanded', String(!menu.hidden));
  });

  // ---------- Your bag (Adrian, Nov 8): opened by Fight, by E, or by the Bag button ----------
  // You always look like the Sniper. The bag holds his rifle and the gear of every boss you've absorbed, and only that: gear you haven't taken stays out of sight.
  // Pick a slot (K or L), then a piece of gear for it. Gear already in the other slot swaps over.

  const owned = (h) => unlockedHeroes(save.done).includes(h);
  // The slot the next pick goes into.
  let slot = 'l';
  // Opened mid-fight or mid-road (Dec 10, Adrian): `ingame` is the call back on close; `lockedL` the road's L when it's locked.
  let ingame = null;
  let lockedL = null;

  function fillSquadSlot(el, g, on) {
    el.classList.toggle('empty', g === null);
    el.classList.toggle('picking', on);
    el.setAttribute('aria-pressed', String(on));
    el.querySelector('.slot-icon').innerHTML = g === null ? '' : gearIcon(g);
    el.querySelector('.slot-name').textContent = g === null ? 'Empty' : GEAR[g][1];
  }

  // The card under the slots describes `g`, the gear you're on.
  // What each slot really holds: a road's locked L wins, and gear on K equal to it puts the rifle back on K (campaign.js `loadout`). The
  // Pass (lockedL SNIPER) keeps the plain rifle on K and nothing on L.
  const allLocked = () => lockedL === SNIPER;
  const inK = () => (allLocked() || (lockedL !== null && save.gearK === lockedL) ? SNIPER : save.gearK);
  const inL = () => (allLocked() ? null : lockedL ?? (save.gear === inK() ? null : save.gear));
  function showGear(g) {
    const shown = g ?? inK() ?? inL();
    fillSquadSlot($('squad-k'), inK(), shown === inK());
    fillSquadSlot($('squad-l'), inL(), shown === inL());
    $('squad-k').classList.toggle('locked', allLocked());
    $('squad-l').classList.toggle('locked', lockedL !== null);
    // A new piece opens on your own level; the level row only looks (Dec 12, Adrian: "what level you are aiming").
    if (shown !== detailOf) peek = levelIn(save, (detailOf = shown));
    showDetail(shown);
    for (const tile of $('squad-roster').children) {
      const h = Number(tile.dataset.h);
      tile.classList.toggle('browsing', h === g);
      tile.classList.toggle('on-k', h === inK());
      tile.classList.toggle('on-l', h === inL());
    }
  }

  // The detail side (Dec 12): icon, name, skill and role; what it does, a line each; the level row I-V (yours marked); the numbers at
  // that level, gold where they differ from yours; where it came from.
  let detailOf = null;
  let peek = 1;
  // The training floor under the numbers (Dec 12): the plain Sniper using it at the level you're looking at; phones too since Dec 14.
  const preview = createPreview($('squad-preview'));
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  function showDetail(h) {
    const [who, name, skill, , roles] = GEAR[h];
    // Whose it was and where: Big Juno's grenades come off his road fight in Area 1 (`brute`), every other piece off its boss's stop.
    const from = h === MAFIA ? STOPS.find((st) => st.road?.brute) : STOPS.find((st) => st.kind === 'fight' && st.hero === h);
    $('squad-skill').innerHTML = `<span class="card-icon">${gearIcon(h)}</span><span class="squad-skill-words"><b></b><small></small><small class="squad-from"></small></span>`;
    $('squad-skill').querySelector('b').textContent = name;
    $('squad-skill').querySelector('small').textContent = [skill, ...roles].join(' · ');
    $('squad-skill').querySelector('.squad-from').textContent = from && h !== SNIPER ? `From ${who} · Area ${from.area}` : '';
    $('squad-does').replaceChildren(...(INFO[h]?.does ?? []).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    const mine = levelIn(save, h);
    const lv = $('squad-lv');
    lv.hidden = !levelled(h);
    lv.replaceChildren(
      Object.assign(document.createElement('span'), { className: 'squad-lv-label', textContent: 'Level' }),
      ...ROMAN.map((r, i) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', tabIndex: -1, textContent: r, className: `${i + 1 === peek ? 'on' : ''}${i + 1 === mine ? ' mine' : ''}` });
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(i + 1 === peek));
        b.setAttribute('aria-label', `Level ${i + 1}${i + 1 === mine ? ', yours' : ''}`);
        b.addEventListener('click', () => {
          peek = i + 1;
          showDetail(h);
          lv.querySelector('.on')?.focus({ preventScroll: true });
        });
        return b;
      }),
    );
    $('squad-stats').replaceChildren(
      ...statsAt(h, levelled(h) ? peek : 1, mine).flatMap(([label, text, changed]) => [
        Object.assign(document.createElement('dt'), { textContent: label }),
        Object.assign(document.createElement('dd'), { textContent: text, className: changed ? 'up' : '' }),
      ]),
    );
    $('squad-cd').textContent = '';
    const shut = allLocked() || h === lockedL;
    // Gear you carry can only change places, and only when both slots are free to.
    const held = h === inK() || h === inL();
    const stuck = held && (lockedL !== null || inK() === null || inL() === null);
    $('squad-act').disabled = shut || stuck;
    $('squad-act').textContent = shut ? 'Locked here' : stuck ? 'Carrying' : held ? 'Swap' : 'Equip';
    preview.show(h, levelled(h) ? peek : 1);
  }

  // Gear into the picked slot. Already in the other one, the two swap; K is never left empty.
  function equip(h) {
    if (allLocked() || h === lockedL) return (showGear(h), ($('squad-cd').textContent = allLocked() ? 'Gear stays as it is on this road.' : 'L stays locked on this road.'));
    const k = slot === 'k' ? h : save.gearK === h ? save.gear : save.gearK;
    const l = slot === 'l' ? h : save.gear === h ? save.gearK : save.gear;
    if (k === null || (k === save.gearK && l === save.gear)) return showGear(h);
    save = onGear({ gearK: k, gear: l });
    showGear(h);
  }

  // J or a click on gear asks which slot it replaces (Dec 13, Adrian): K and L with what each holds, a locked one shut; J puts it in.
  const ask = $('slot-ask');
  let asking = null;
  function askSlot(h) {
    if (allLocked()) return equip(h);
    asking = h;
    $('slot-ask-gear').textContent = GEAR[h][1];
    for (const b of ask.querySelectorAll('[data-slot]')) {
      const k = b.dataset.slot === 'k';
      fillSquadSlot(b, k ? inK() : inL(), false);
      b.disabled = !k && lockedL !== null;
      b.classList.toggle('on-it', (k ? inK() : inL()) === h);
    }
    ask.hidden = false;
    // Focus starts on the slot it isn't in yet: L, unless L is locked or already holds it.
    const [kb, lb] = ask.querySelectorAll('[data-slot]');
    (lb.disabled || inL() === h ? kb : lb).focus({ focusVisible: true });
  }
  function closeAsk() {
    if (ask.hidden) return;
    ask.hidden = true;
    $('squad-roster').querySelector(`[data-h='${asking}']`)?.focus({ preventScroll: true });
    asking = null;
  }
  for (const b of ask.querySelectorAll('[data-slot]'))
    b.addEventListener('click', () => {
      const h = asking;
      slot = b.dataset.slot;
      closeAsk();
      equip(h);
    });
  $('slot-ask-close').addEventListener('click', closeAsk);
  ask.addEventListener('click', (e) => e.target === ask && closeAsk());

  // A slot shows what it holds.
  $('squad-k').addEventListener('click', () => showGear(inK()));
  $('squad-l').addEventListener('click', () => inL() !== null && showGear(inL()));
  // A phone's top bar holds them (Dec 14, Adrian: "the top bar has so many space"), so the pieces get the height.
  if (touchScreen()) squad.querySelector('.squad-title').after(squad.querySelector('.squad-slots'));
  // A finger has no hover: a tap on a tile shows the piece, and this key puts it on. (A key's or a pad's press comes with detail 0.)
  // It takes the focus by hand: Safari never gives it to a tapped button, and coming back to the page would show the old one again.
  const tapped = (e) => touchScreen() && e.detail > 0 && (e.currentTarget.focus({ preventScroll: true }), true);
  $('squad-act').addEventListener('click', () => (tab === 'runes' ? carryRune(runeShown) : askSlot(detailOf)));

  // Gear, Clothes or Runes, each its own (Dec 12, Adrian: no tabs).
  function openSquad(t = 'gear') {
    squad.classList.add('loadout');
    slot = lockedL === null ? 'l' : 'k';
    setBehind(true);
    squad.hidden = false;
    setTab(t);
    focusRoster();
  }

  // ---------- Clothes (Adrian, Nov 8; laid out again Dec 14: you big on the left, every piece in one view, no parts to open) ----------
  // Dec 15 (Adrian): the six slots side by side, a new piece below the one you started in. One press wears it; a tick marks what's on.
  // Landing on a piece tries it on; J or a tap puts it on. Pieces you haven't found are dark shapes under a lock.
  // The dev name (Parcore) or ?campaign=1&wardrobe=1 lends you every piece. Never saved as found.
  const lendAll = new URLSearchParams(location.search).has('wardrobe');
  const hasCloth = (k, i) => lendAll || isDev(save) || ownsCloth(save.closet, k, i);
  // A boss's piece (BOSS_SETS, a piece a difficulty since Dec 16) says who to beat, and on what, instead of where to look.
  const clothWords = (k, i) => {
    if (hasCloth(k, i)) return CLOTHES[k][i];
    const b = bossSetOf(`${k}${i}`);
    if (b) return { name: 'Not earned yet', line: `Beat ${b.boss} on ${DIFFICULTIES[pieceTier(k)].label} or harder to earn the ${b.name.replace(/^The /, '')}'s ${SLOTS[k].toLowerCase()}.` };
    return { name: 'Not found yet', line: 'Look for it in a chest.' };
  };
  let tab = 'gear';

  function showCloth(k, i) {
    const mine = hasCloth(k, i);
    const { name, line } = clothWords(k, i);
    idleYou($('squad-you'), mine ? { ...save.wear, [k]: i } : save.wear);
    $('squad-skill').textContent = name;
    $('squad-text').textContent = line;
    $('squad-cd').textContent = save.wear[k] === i ? 'Wearing' : '';
    for (const tile of $('squad-roster').querySelectorAll('button')) {
      tile.classList.toggle('browsing', tile.dataset.k === k && Number(tile.dataset.i) === i);
      tile.classList.toggle('worn', save.wear[tile.dataset.k] === Number(tile.dataset.i));
    }
  }

  function wearCloth(k, i) {
    if (hasCloth(k, i) && save.wear[k] !== i) save = onWear({ ...save.wear, [k]: i });
    showCloth(k, i);
  }

  // A column a slot, its pieces down it. The gun's is shut for now, nothing in it to press (Adrian, Dec 14: "locked for now").
  // A null is a piece taken out (heroes.js CLOTHES): never shown.
  const CLOTH_PARTS = Object.keys(CLOTHES).filter((k) => k !== LOCKED_SLOT).map((k) => [k, CLOTHES[k].flatMap((c, i) => (c ? [i] : []))]);
  function fillClothes() {
    const all = CLOTH_PARTS.flatMap(([k, list]) => list.map((i) => hasCloth(k, i)));
    $('squad-count').textContent = `${all.filter(Boolean).length} / ${all.length}`;
    $('squad-roster').replaceChildren(
      ...CLOTH_PARTS.map(([k, list]) => {
        const row = Object.assign(document.createElement('div'), { className: 'squad-row' });
        row.append(Object.assign(document.createElement('small'), { textContent: SLOTS[k] }), ...list.map((i) => clothTile(k, i)));
        return row;
      }),
      Object.assign(document.createElement('div'), {
        className: 'squad-row shut',
        innerHTML: `<small>${SLOTS[LOCKED_SLOT]}</small><span class="gear-tile squad-cloth shut" role="img" aria-label="Locked"><canvas class="gear-svg" width="192" height="192"></canvas><i>${lockIcon()}</i></span>`,
      }),
    );
    clothesIcon($('squad-roster').querySelector('.squad-row.shut canvas'), LOCKED_SLOT, 0);
    const [k, list] = CLOTH_PARTS[0];
    showCloth(k, list.includes(save.wear[k]) ? save.wear[k] : list[0]);
  }
  function clothTile(k, i) {
    const mine = hasCloth(k, i);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `gear-tile squad-cloth${mine ? '' : ' shut'}`;
    tile.dataset.k = k;
    tile.dataset.i = i;
    tile.setAttribute('aria-label', `${SLOTS[k]}: ${clothWords(k, i).name}`);
    const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 192, height: 192 });
    clothesIcon(art, k, i);
    tile.append(art);
    if (!mine) tile.insertAdjacentHTML('beforeend', `<i>${lockIcon()}</i>`);
    // A boss's piece wears its difficulty's gem on its lock: that's what earns it.
    if (!mine && bossSetOf(`${k}${i}`)) tile.insertAdjacentHTML('beforeend', `<b class="boss-gem medal-${pieceTier(k)}" aria-hidden="true"></b>`);
    tile.addEventListener('focus', () => showCloth(k, i));
    tile.addEventListener('click', () => wearCloth(k, i));
    return tile;
  }

  // ---------- Runes (Dec 1; laid out again Dec 14 with the live floors, Adrian: "to show how runes works") ----------
  // One slot. J or a click puts one on; on the one you carry, takes it off. One you haven't found stays a dark shape, its floor shut.
  let runeShown = null;
  function showRune(id) {
    runeShown = id;
    const mine = ownsRune(save, id);
    const on = save.rune === id;
    $('squad-skill').textContent = mine ? RUNES[id].name : 'Not found yet';
    $('squad-text').textContent = mine ? RUNES[id].line : 'Look for it in a rune chest.';
    $('squad-cd').textContent = on ? 'Carrying' : '';
    $('squad-act').textContent = on ? 'Take off' : 'Carry';
    // Runes stay as they are in a fight or on a road (Dec 10, Adrian).
    $('squad-act').hidden = !mine;
    $('squad-act').disabled = !!ingame;
    $('squad-preview').classList.toggle('shut', !mine);
    preview.show(mine ? id : null);
    for (const tile of $('squad-roster').children) {
      tile.classList.toggle('browsing', tile.dataset.r === id);
      tile.classList.toggle('worn', tile.dataset.r === save.rune);
    }
  }
  function carryRune(id) {
    if (ownsRune(save, id) && !ingame) save = onRune(save.rune === id ? null : id);
    showRune(id);
  }
  function fillRunes() {
    const all = Object.keys(RUNES);
    $('squad-count').textContent = `${all.filter((id) => ownsRune(save, id)).length} / ${all.length}`;
    $('squad-roster').replaceChildren(
      ...all.map((id) => {
        const mine = ownsRune(save, id);
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `gear-tile squad-cloth${mine ? '' : ' shut'}`;
        tile.dataset.r = id;
        tile.setAttribute('aria-label', mine ? `Rune: ${RUNES[id].name}` : 'Rune: not found yet');
        const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 192, height: 192 });
        runeIcon(art, id);
        tile.append(art);
        if (!mine) tile.insertAdjacentHTML('beforeend', `<i>${lockIcon()}</i>`);
        tile.addEventListener('focus', () => showRune(id));
        tile.addEventListener('click', (e) => (tapped(e) ? showRune(id) : carryRune(id)));
        return tile;
      }),
    );
    showRune(save.rune ?? all.find((id) => ownsRune(save, id)) ?? all[0]);
  }

  function setTab(t) {
    tab = t;
    if (save && !ingame) markSeen(t);
    $('squad-title').firstChild.textContent = { gear: 'Gear ', clothes: 'Clothes ', runes: 'Runes ' }[t];
    squad.dataset.tab = t;
    for (const id of ['squad-does', 'squad-stats']) $(id).hidden = t !== 'gear';
    $('squad-preview').hidden = t === 'clothes';
    $('squad-preview').classList.remove('shut');
    if (t === 'clothes') preview.show(null);
    $('squad-text').hidden = t === 'gear';
    if (t !== 'gear') $('squad-lv').hidden = true;
    squad.classList.toggle('dressing', t !== 'gear');
    squad.querySelector('.squad-slots').hidden = t !== 'gear';
    $('squad-you-box').hidden = t !== 'clothes';
    $('squad-act').hidden = t === 'clothes';
    $('squad-roster').setAttribute('aria-label', t === 'clothes' ? 'Your clothes: pick one to wear' : t === 'runes' ? 'Your runes: pick one to carry' : 'Your gear: pick one for L');
    if (t === 'clothes') fillClothes();
    else if (t === 'runes') fillRunes();
    else fillGear();
  }

  function focusRoster() {
    // Focus starts on what you're showing: the arrows only walk the grid (Adrian, Nov 8).
    ($('squad-roster').querySelector('.browsing') ?? $('squad-roster').querySelector('button') ?? $('squad-close')).focus();
  }

  // Every piece (Dec 12, Adrian): yours first, then the rest as dark shapes under a lock, never named, never opened.
  const ALL_GEAR = [SNIPER, MAFIA, ...ROSTER.filter((h) => h !== SNIPER)];
  function fillGear() {
    const mine = ALL_GEAR.filter(owned);
    $('squad-count').textContent = `${mine.length} / ${ALL_GEAR.length}`;
    $('squad-roster').replaceChildren(
      ...mine.map((h) => {
        const hero = HEROES[h];
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'gear-tile squad-hero';
        tile.dataset.h = h;
        tile.setAttribute('aria-label', `${GEAR[h][1]}: ${hero.skill}${save.fresh.includes(h) ? ', new' : ''}`);
        tile.innerHTML = `${gearIcon(h)}<span class="gear-badge"></span>`;
        if (save.fresh.includes(h)) tile.append(Object.assign(document.createElement('span'), { className: 'new-tag', textContent: 'New' }));
        // Walking onto gear only shows it; J or a click asks which slot it goes in (a tap shows it, Equip asks).
        tile.addEventListener('focus', () => showGear(h));
        tile.addEventListener('click', (e) => (tapped(e) ? showGear(h) : askSlot(h)));
        return tile;
      }),
    );
    for (const h of ALL_GEAR.filter((h) => !owned(h))) $('squad-roster').append(Object.assign(document.createElement('span'), { className: 'ink-empty squad-shut', innerHTML: `${gearIcon(h)}<i>${lockIcon()}</i>` }));
    showGear(save.gear ?? save.gearK);
  }

  function closeSquad() {
    if (squad.hidden) return;
    closeAsk();
    squad.hidden = true;
    preview.show(null);
    setBehind(false);
    drawAvatar();
    drawLobbyYou();
    // Area 7's end opens it over black (client.js); the map comes back with it closed.
    document.body.classList.remove('bag-dark');
    if (!ingame) return;
    const done = ingame;
    ingame = null;
    lockedL = null;
    pf.before(squad);
    done(save);
  }

  // ---------- The pre-fight (Tale of the Tape, Dec 8) ----------
  // Adrian's: you vs the boss, Gear / Clothes / Runes, Fight. Gear asks slot 1 or 2, then lists every piece; Clothes asks the part;
  // Runes opens at once; in a pop-up A goes back a column (the slots sit left of the list, so the arrows do it). Rows and words mine.
  const pf = $('prefight');
  const pop = $('pf-pop');
  // Tourney's K and V read as H and U: those names in Sora.
  const misreads = (name) => /[KV]/.test(name);
  const setName = (el, name) => {
    el.textContent = name;
    el.classList.toggle('ink-kv', misreads(name));
  };
  const gearName = (h) => (h === null || h === undefined ? 'Empty' : GEAR[h][1]);
  let popKind = null;
  let popAt = null;

  function fillPrefight() {
    const stop = STOPS[picked];
    const foe = heroOf(stop.hero);
    setName($('pf-foe-name'), stop.mech ? `Mech ${foe.name}` : foe.name);
    // "the Trapper · 20 on the list"
    const rank = rankLine(stop.hero);
    $('pf-foe-sub').innerHTML = '';
    $('pf-foe-sub').append(foe.title ?? '', ...(rank ? [Object.assign(document.createElement('span'), { textContent: ` · ${rank}` })] : []));
    const diff = save.diff ?? 'medium';
    $('pf-diff').className = `end-diff medal-${diff}`;
    $('pf-diff').lastChild.textContent = DIFFICULTIES[diff].label;
    fillKit();
    $('pf-area').textContent = stop.area;
    const place = stop.name ?? heroOf(stop.hero).name;
    $('pf-place').textContent = place ? `· ${place} ·` : '';
    const lives = stop.lives ?? LIVES;
    $('pf-foe-lives').innerHTML = '<i class="on"></i>'.repeat(lives);
    $('pf-lives-n').textContent = `${lives} lives`;
    if (!pf.hidden) fillBossCard(pf.querySelector('.ink-card'), stop.hero, { mech: !!stop.mech, duo: stop.also != null });
  }

  // A gear tile (Ink, Dec 10): the piece in a well with its key beside it, its name, its skill and wait; J or a click opens its modal.
  function kitCard({ key, art, name, skill, empty = false, open }) {
    const card = document.createElement('button');
    card.type = 'button';
    card.addEventListener('click', open);
    card.className = `pf-card${empty ? ' empty' : ''}`;
    card.innerHTML = '<span class="pf-card-top"><span class="pf-card-art"></span></span><b class="pf-card-name"></b><small class="pf-card-skill"></small>';
    const [top, words, line] = card.children;
    const pic = top.firstChild;
    if (key) top.insertAdjacentHTML('beforeend', `<kbd>${key}</kbd>`);
    if (typeof art === 'string') pic.innerHTML = art;
    else if (art) pic.append(art);
    words.textContent = name;
    line.textContent = skill ?? '';
    return card;
  }

  function fillKit() {
    const gearCard = (h, key, at) =>
      h === null || h === undefined
        ? kitCard({ key, art: lockIcon(), name: 'Empty', skill: 'Nothing on this slot', empty: true, open: () => openPop('gear', at) })
        : kitCard({ key, art: gearIcon(h), name: GEAR[h][1], skill: `${GEAR[h][2]} · ${GEAR[h][3]}`, open: () => openPop('gear', at) });
    const rune = runeOf(save);
    let stone = null;
    if (rune) {
      stone = document.createElement('canvas');
      stone.width = stone.height = 128;
      runeIcon(stone, rune);
    }
    $('pf-mine').replaceChildren(
      gearCard(save.gearK, 'K', 'k'),
      gearCard(save.gear, 'L', 'l'),
      rune
        ? kitCard({ art: stone, name: RUNES[rune].name, skill: RUNES[rune].line, open: () => openPop('runes') })
        : kitCard({ art: lockIcon(), name: 'No rune', skill: 'Find one in a rune chest.', empty: true, open: () => openPop('runes') }),
    );
  }

  function openPrefight() {
    setBehind(true);
    pf.hidden = false;
    fillPrefight();
    $('pf-go').focus({ preventScroll: true });
  }

  function closePrefight() {
    pf.hidden = true;
    // Opened over black at an area's end (client.js, Areas 5 and 7): the map comes back with it closed.
    document.body.classList.remove('bag-dark');
    setBehind(false);
    drawAvatar();
  }

  // The modal's parts row (clothes only): gear opens on its slot from the tile, runes have none.
  function popSlots() {
    const choices = popKind === 'clothes' ? Object.entries(SLOTS) : [];
    $('pf-pop-slots').hidden = !choices.length;
    $('pf-pop-slots').replaceChildren(
      ...choices.map(([id, label]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `pf-slot${id === popAt ? ' on' : ''}`;
        b.dataset.at = id;
        b.textContent = label;
        if (id === LOCKED_SLOT) {
          b.disabled = true;
          b.setAttribute('aria-label', `${label}: locked`);
          b.insertAdjacentHTML('beforeend', lockIcon());
        }
        b.addEventListener('click', () => {
          popAt = id;
          popSlots();
          popItems();
          ($('pf-pop-items').querySelector('.worn') ?? $('pf-pop-items').firstElementChild)?.focus();
        });
        return b;
      }),
    );
  }

  // The piece the modal is showing; Equip (or J on its tile) puts it on.
  let shown = null;
  function showPiece(p) {
    shown = p;
    $('pf-pop-name').innerHTML = '';
    $('pf-pop-name').append(p.name, ...(p.sub ? [Object.assign(document.createElement('span'), { textContent: ` ${p.sub}` })] : []));
    $('pf-pop-text').textContent = p.text;
    $('pf-pop-why').textContent = p.why ?? '';
    const equip = $('pf-pop-equip');
    equip.disabled = !!(p.locked || p.blocked || (p.worn && !p.again));
    equip.textContent = p.worn ? (p.again ? 'Take off' : 'Equipped') : 'Equip';
  }

  // state: worn (this slot's), locked (not found), blocked (on the other slot: shown greyed, never swapped; Adrian, Dec 10).
  function popTile(art, label, state, piece, use) {
    const { worn = false, locked = false, blocked = '' } = state;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `gear-tile pf-item${worn ? ' worn' : ''}${locked || blocked ? ' locked' : ''}`;
    tile.setAttribute('aria-label', label);
    const box = Object.assign(document.createElement('span'), { className: 'pf-item-art' });
    if (typeof art === 'string') box.innerHTML = art;
    else box.append(art);
    tile.append(box);
    if (locked || blocked) tile.insertAdjacentHTML('beforeend', `<span class="gear-lock">${lockIcon()}</span>`);
    if (worn || blocked) tile.insertAdjacentHTML('beforeend', `<span class="pf-tag${worn ? ' on' : ''}">${worn ? 'Equipped' : `On ${blocked}`}</span>`);
    const p = { ...piece, worn, locked, blocked, use };
    const show = () => showPiece(p);
    tile.addEventListener('focus', show);
    tile.addEventListener('pointerenter', show);
    tile.addEventListener('click', () => {
      show();
      if (!$('pf-pop-equip').disabled) putOn(tile);
    });
    return tile;
  }

  function putOn(tile) {
    if (!shown || $('pf-pop-equip').disabled) return;
    const at = tile ? [...$('pf-pop-items').children].indexOf(tile) : [...$('pf-pop-items').children].findIndex((t) => t.matches(':focus, :hover'));
    shown.use();
    popSlots();
    popItems();
    const back = $('pf-pop-items').children[Math.max(0, at)];
    back?.focus();
    back?.dispatchEvent(new Event('pointerenter'));
    fillPrefight();
  }

  function popItems() {
    let tiles = [];
    if (popKind === 'gear') {
      const on = popAt === 'k' ? save.gearK : save.gear;
      const other = popAt === 'k' ? save.gear : save.gearK;
      const otherKey = popAt === 'k' ? 'L' : 'K';
      tiles = [...ROSTER, MAFIA].filter(owned).map((h) => {
        const [, name, skill, cd, , text] = GEAR[h];
        const blocked = h === other && h !== on ? otherKey : '';
        return popTile(gearIcon(h), `${name}: ${skill}`, { worn: h === on, blocked }, { name, sub: `${skill} · ${cd}`, text, why: blocked ? `It’s on ${otherKey}. Change ${otherKey} first.` : '' }, () => {
          slot = popAt;
          equip(h);
        });
      });
    } else if (popKind === 'clothes') {
      const k = popAt;
      tiles = CLOTHES[k].flatMap((c, i) => (c ? [i] : [])).map((i) => {
        const mine = hasCloth(k, i);
        const { name, line } = clothWords(k, i);
        const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 96, height: 96 });
        clothesIcon(art, k, i);
        return popTile(art, `${SLOTS[k]}: ${name}`, { worn: save.wear[k] === i, locked: !mine }, { name, text: line }, () => {
          if (save.wear[k] !== i) save = onWear({ ...save.wear, [k]: i });
        });
      });
    } else {
      tiles = Object.keys(RUNES).map((id) => {
        const mine = ownsRune(save, id);
        const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 96, height: 96 });
        runeIcon(art, id);
        return popTile(art, mine ? `Rune: ${RUNES[id].name}` : 'Rune: not found yet', { worn: save.rune === id, locked: !mine }, { name: mine ? RUNES[id].name : 'Not found yet', text: mine ? RUNES[id].line : 'Look for it in a rune chest.', again: true }, () => {
          save = onRune(save.rune === id ? null : id);
        });
      });
    }
    $('pf-pop-items').replaceChildren(...tiles);
    const first = $('pf-pop-items').querySelector('.worn') ?? $('pf-pop-items').firstElementChild;
    first?.dispatchEvent(new Event('pointerenter'));
  }

  // at: the slot to open on (a gear tile's own); by default L.
  function openPop(kind, at) {
    popKind = kind;
    popAt = at ?? (kind === 'gear' ? 'l' : kind === 'clothes' ? 'cap' : null);
    const k = popAt === 'k';
    $('pf-pop-title').textContent = kind === 'gear' ? `Skill ${k ? 1 : 2}` : { clothes: 'Clothes', runes: 'Runes' }[kind];
    $('pf-pop-key').hidden = kind !== 'gear';
    $('pf-pop-key').textContent = k ? 'K' : 'L';
    $('pf-pop-note').textContent = kind === 'gear' ? (k ? 'Your first gear' : 'Your second gear') : kind === 'runes' ? 'One rune at a time' : '';
    popSlots();
    popItems();
    pf.inert = true;
    pop.hidden = false;
    ($('pf-pop-items').querySelector('.worn') ?? $('pf-pop-items').firstElementChild)?.focus();
  }

  function closePop() {
    pop.hidden = true;
    pf.inert = false;
    fillPrefight();
    if (popKind === 'gear') $('pf-mine').children[popAt === 'k' ? 0 : 1]?.focus();
    else $(`pf-${popKind}`).focus();
  }

  for (const kind of ['clothes', 'runes']) $(`pf-${kind}`).addEventListener('click', () => openPop(kind));
  $('pf-pop-back').addEventListener('click', closePop);
  $('pf-pop-equip').addEventListener('click', () => putOn(null));
  pop.addEventListener('click', (e) => e.target === pop && closePop());
  $('pf-go').addEventListener('click', () => {
    closePrefight();
    onPlay(picked);
  });
  $('pf-back').addEventListener('click', () => {
    closePrefight();
    $('trail-go').focus();
  });

  // ---------- The difficulty, asked once and changeable from the chip ----------

  for (const [tier, d] of Object.entries(DIFFICULTIES)) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `diff-card medal-${tier}`;
    card.dataset.diff = tier;
    const medal = Object.assign(document.createElement('span'), { className: 'diff-medal' });
    const name = Object.assign(document.createElement('b'), { textContent: d.label });
    const text = Object.assign(document.createElement('span'), { className: 'diff-blurb', textContent: d.blurb });
    // Ink (Dec 10, the mockup's): the gem, the name, the medal and its points in gold, then what it's like.
    const earns = Object.assign(document.createElement('small'), { textContent: `${d.medal} · ${d.pts} ${d.pts === 1 ? 'pt' : 'pts'}` });
    card.append(medal, name, earns, text);
    // Ink (Dec 10, the mockup's): landing on a card picks it and names it on the gold button; J (or a second click) confirms.
    card.addEventListener('focus', () => pickDiff(tier));
    card.addEventListener('click', () => (diffPick === tier ? setDiff(tier) : pickDiff(tier)));
    $('diff-cards').append(card);
  }
  let diffPick = 'medium';
  function pickDiff(tier) {
    diffPick = tier;
    for (const c of $('diff-cards').children) c.classList.toggle('picked', c.dataset.diff === tier);
    $('diff-go').textContent = DIFFICULTIES[tier].label;
    // A phone's cards have no room for what each is like: the picked one's line shows under them (Dec 15).
    $('diff-about').textContent = DIFFICULTIES[tier].blurb;
  }
  function setDiff(tier) {
    save = onDiff(tier);
    closeDiff();
    refresh();
    select(picked);
    // Asked by a Play (the home page asks only when you first set off): carry on.
    if (playAfterDiff) {
      playAfterDiff = false;
      play();
    }
  }
  $('diff-go').addEventListener('click', () => setDiff(diffPick));

  function openDiff(first) {
    const now = save.diff ?? 'medium';
    pickDiff(now);
    $('diff-back').hidden = first;
    setBehind(true);
    diffBox.hidden = false;
    $('diff-cards').querySelector('.picked').focus({ preventScroll: true });
  }

  function closeDiff() {
    diffBox.hidden = true;
    setBehind(false);
    $('trail-go').focus({ preventScroll: true });
  }

  $('trail-diff').addEventListener('click', () => openDiff(false));
  $('diff-back').addEventListener('click', closeDiff);
  diffBox.addEventListener('click', (e) => {
    if (e.target === diffBox && !$('diff-back').hidden) closeDiff();
  });

  // While a box is open, nothing behind it can be reached by key or by a screen reader.
  function setBehind(off) {
    for (const el of [hub.querySelector('.hub-top'), hub.querySelector('.hub-mid')]) el.inert = off;
    // Back from a box opened over a modal view: the Lobby behind that view stays asleep.
    if (!off && paneOpen()) for (const el of lobbyParts()) el.inert = true;
  }

  // Close keeps everything (each pick is saved as it's made).
  $('squad-close').addEventListener('click', () => {
    const wasIn = ingame;
    closeSquad();
    if (!wasIn) (paneOpen() === 'areas' ? $('trail-go') : $('hub-play')).focus();
  });
  squad.addEventListener('click', (e) => {
    if (e.target === squad) $('squad-close').click();
  });

  // A new screen size redraws the poster's boss and you at it, and fits the area's name again.
  function fit() {
    if (!save) return;
    drawAreaBoss();
    fitTitle();
    drawLobbyYou();
  }

  // Roads lock L to the boss you just beat, and with less than two pieces of gear there's nothing to choose: both skip the bag.
  // The difficulty is asked the first time you set off (Dec 7: the home page opens on the map, so it can't ask on arrival).
  let playAfterDiff = false;
  function play() {
    if (!save.diff) {
      playAfterDiff = true;
      return openDiff(true);
    }
    if (pickedSide) return onPlay(picked, 1);
    // Every boss fight opens on the pre-fight (Dec 8); a road keeps its locked L and goes straight in.
    if (STOPS[picked].kind === 'fight') openPrefight();
    else onPlay(picked);
  }

  // ---------- The leaderboard (Dec 8) ----------
  // Adrian's: Medals (each boss's best medal, Bronze 1 to Crimson 5, summed) and Playtime, both public. Mine: the rank badge beside
  // each name (your points' rank, campaign.js `rankOf`), the top 50 scrolling, you pinned at the foot, guests shown their own points.
  let boardKind = 'medals';
  // Dec 12, Adrian: "a filtering system on friends, and that would show friends instead of the current leaderboard".
  let boardWho = 'all';
  let boardAsk = 0;
  // Asked for while hidden: filled the next time the Lobby shows.
  let boardStale = true;
  const boardTabs = [...document.querySelectorAll('.hub-board-tabs button')];
  const boardWhoKeys = [...document.querySelectorAll('.hub-board-filter button')];
  const boardRows = document.querySelector('.hub-board-rows');
  const boardNote = document.querySelector('.hub-board-note');
  const you = document.querySelector('.hub-board-you');
  const played = (secs) => `${Math.floor(secs / 3600)}h ${String(Math.floor(secs / 60) % 60).padStart(2, '0')}m`;
  const scoreText = (kind, n) => (kind === 'time' ? played(n) : `${n} pt${n === 1 ? '' : 's'}`);
  const rankBadge = (points) => {
    const r = rankOf(points);
    const i = document.createElement('i');
    i.className = r ? `rank-badge medal-${r.tier}` : 'rank-badge';
    if (r) i.title = r.label;
    return i;
  };
  const cell = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  // Each player's face in what they wear (Dec 12, Adrian: "a profile photo, their name, rank together with the points"): the top bar's
  // head crop, drawn once per outfit. A row with no wear yet (before supabase/schema.sql's Dec 12 board part is run) wears nothing.
  const faces = new Map();
  // At 4x the old 72: the card shows it at 64 px, a 32 px crop read blurred there (Dec 13).
  const faceBody = Object.assign(document.createElement('canvas'), { width: 288, height: 288 });
  const faceOf = (wear) => {
    // Clothes only: the border goes on over the face's box (frames.js).
    const w = Object.fromEntries(Object.keys(WEAR0).map((k) => [k, Number.isInteger(wear?.[k]) ? wear[k] : 0]));
    const key = JSON.stringify(w);
    if (!faces.has(key)) {
      const kept = getWear();
      setWear(w);
      face(faceBody, SNIPER);
      setWear(kept);
      const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
      c.getContext('2d').drawImage(faceBody, 72, 68, 128, 128, 0, 0, 128, 128);
      faces.set(key, c.toDataURL());
    }
    return faces.get(key);
  };
  const faceCell = (wear, online) => {
    const f = Object.assign(document.createElement('span'), { className: online ? 'hub-face online' : 'hub-face' });
    f.append(Object.assign(document.createElement('img'), { src: faceOf(wear), alt: '' }));
    frameEl(f, frameOf(wear));
    return f;
  };
  // Name over the rank (gem and its name), as the player card puts them.
  const whoCell = (name, points) => {
    const w = Object.assign(document.createElement('span'), { className: 'hub-who' });
    const b = cell('b', name);
    // Tourney's K and V misread: such a name in Sora (CLAUDE.md).
    b.classList.toggle('ink-kv', misreads(name));
    const r = points == null ? null : rankOf(points);
    const small = document.createElement('small');
    small.append(rankBadge(points ?? 0), r ? r.label : 'Unranked');
    w.append(b, small);
    return w;
  };

  function fillYou(kind, row) {
    const mine = medalPoints(save);
    const [place, f, name, score] = you.children;
    place.textContent = row ? `#${row.place}` : 'You';
    f.firstChild.src = faceOf(save.wear);
    frameEl(f, frameOf(save.wear));
    const pts = kind === 'medals' ? row?.score ?? mine : row?.points ?? mine;
    const r = rankOf(pts);
    name.replaceChildren(rankBadge(pts), r ? r.label : 'Unranked');
    score.textContent = kind === 'medals' ? scoreText(kind, pts) : row ? scoreText(kind, row.score) : '–';
  }

  const boardRow = (kind, r) => {
    const li = document.createElement('li');
    li.classList.toggle('me', !!r.me);
    if (r.place <= 3) li.dataset.top = r.place;
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-row' });
    b.setAttribute('aria-label', `${r.name}'s card`);
    // points: their medal points on either tab (the Playtime tab's from the Dec 12 SQL; before it, no rank there).
    const pts = kind === 'medals' ? r.score : r.points;
    b.append(cell('span', r.place), faceCell(r.me ? save.wear : r.wear, r.online), whoCell(r.name, pts), cell('em', r.score == null ? '–' : scoreText(kind, r.score)));
    b.addEventListener('click', () => card.open(r.me ? null : r.name, r));
    li.append(b);
    return li;
  };
  const emptyRow = (text) => {
    const li = Object.assign(document.createElement('li'), { className: 'empty' });
    li.textContent = text;
    return li;
  };

  // Friends and you, ranked among yourselves on the tab's score.
  function friendRows(kind, list, mine) {
    const score = (f) => (kind === 'medals' ? f.points : f.secs ?? null);
    const rows = list.map((f) => ({ name: f.name, wear: f.wear, points: f.points, score: score(f), online: isOnline(f.last_seen) }));
    rows.push({
      name: myName() ?? save.name ?? 'You',
      wear: save.wear,
      points: medalPoints(save),
      score: kind === 'medals' ? mine?.score ?? medalPoints(save) : mine?.score ?? 0,
      me: true,
    });
    rows.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.name.localeCompare(b.name));
    rows.forEach((r, i) => (r.place = i && rows[i - 1].score === r.score ? rows[i - 1].place : i + 1));
    return rows;
  }

  // Dec 14 (Adrian: "it will only start getting resources when i open it"): nothing is asked for or drawn while the board isn't on
  // the screen (the Lobby not up, or a layout that hides it).
  const boardShows = () => !!document.querySelector('.hub-board')?.getClientRects().length;
  async function fillBoard() {
    if (!boardShows()) return void (boardStale = true);
    boardStale = false;
    const ask = ++boardAsk;
    const kind = boardKind;
    const who = boardWho;
    fillYou(kind, null);
    const [rows, pals] = await Promise.all([board(kind), who === 'friends' && signedIn() ? myFriends() : null]);
    if (ask !== boardAsk) return;
    const mine = rows?.find((r) => r.me) ?? null;
    fillYou(kind, mine);
    if (who === 'friends') {
      boardRows.replaceChildren(
        ...(!signedIn()
          ? [emptyRow('Sign in to see your friends here.')]
          : !pals
            ? [emptyRow(cardsMissing() ? 'Friends open soon.' : 'Friends could not be loaded.')]
            : [...friendRows(kind, pals, mine).map((r) => boardRow(kind, r)), ...(pals.length ? [] : [emptyRow('Pick a name on Everyone to add a friend.')])]),
      );
    } else {
      boardRows.replaceChildren(...(rows ?? []).filter((r) => r.place <= 100).map((r) => boardRow(kind, r)));
      // The places still open, quiet, so a short board reads as a board and not an empty box.
      for (let k = boardRows.children.length; rows && k < 5; k++) {
        const li = Object.assign(document.createElement('li'), { className: 'ghost' });
        li.append(cell('span', k + 1), Object.assign(document.createElement('span'), { className: 'hub-face' }), cell('b', 'Open'), cell('em', ''));
        boardRows.append(li);
      }
    }
    // Offline says so; a guest's "sign in" is a quiet line a PC shows only while the board is hovered (Dec 12, his).
    boardNote.textContent = !rows ? 'Rankings need a connection.' : !signedIn() ? 'Sign in to be ranked.' : '';
    boardNote.dataset.kind = !rows ? 'off' : 'guest';
  }

  boardWhoKeys.forEach((key) =>
    key.addEventListener('click', () => {
      boardWho = key.dataset.f;
      for (const k of boardWhoKeys) {
        k.classList.toggle('on', k === key);
        k.setAttribute('aria-pressed', String(k === key));
      }
      boardRows.scrollTop = 0;
      fillBoard();
    }),
  );
  boardTabs.forEach((tab, i) =>
    tab.addEventListener('click', () => {
      boardKind = i ? 'time' : 'medals';
      for (const t of boardTabs) {
        t.classList.toggle('on', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      }
      fillBoard();
    }),
  );
  onAccountChange(() => (fillBoard(), loadMail(), paneOpen() === 'friends' && fillFriends()));
  you.addEventListener('click', () => card.open(null));

  return {
    fit,
    // at: the stop to open on, when it isn't your furthest one (straight after a road, replayed or not).
    // first: the page's own first open, which shows the start screen.
    open(next, at, first = false) {
      save = next;
      chapter = 1;
      const after = at !== undefined;
      if (!after) {
        let last = NaN;
        try {
          last = +localStorage.getItem(DEV_AT);
        } catch {}
        at = isDev(save) ? (Number.isInteger(last) ? last : 0) : save.done;
      }
      refresh();
      fillBoard();
      closeSquad();
      select(Math.min(at, STOPS.length - 1));
      setView(after ? 'areas' : 'lobby');
      if (first) title.hidden = false;
    },
    play,
    // Open one of the Lobby's views straight away, past the start screen (Dec 13: the hero select's X back into PvP).
    pane(v) {
      title.hidden = true;
      setView(v);
    },
    // The end screen's Change gear (Dec 8): the pre-fight of the stop open() just picked.
    prefight() {
      if (STOPS[picked]?.kind === 'fight') openPrefight();
    },
    // L over Play's areas: the difficulty one step harder, round to Easy after Legend (Dec 15; it cycled List / Card / Path before).
    view() {
      if (hub.hidden || chapter === 2 || paneOpen() !== 'areas' || !diffBox.hidden || !pf.hidden) return false;
      pickTier(TIERS[(TIERS.indexOf(save.diff ?? 'medium') + 1) % TIERS.length]);
      return true;
    },
    // The in-fight bag (Dec 10, Adrian): E or its button in a fight or on a road. Gear and clothes change, runes don't; `done(save)` on close.
    // lock: the road's L gear when it's locked, else null.
    bagInGame(next, lock, done) {
      if (ingame) return closeSquad();
      save = next;
      ingame = done;
      lockedL = lock;
      document.body.append(squad);
      openSquad();
    },
    // The event's panel (Vesper), back out of her fight: its levels, the one you played picked.
    event() {
      title.hidden = true;
      openEvent();
    },
    // E or the Bag button: look at your gear and swap what's on K or L.
    bag() {
      if (!diffBox.hidden || !pf.hidden) return;
      if (!squad.hidden) return closeSquad();
      openSquad();
    },
  };
}
