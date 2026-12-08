// The campaign map: one long painted world you drag sideways, with a road through every stop.
// The world is a canvas under plain buttons, so scrolling is the browser's own and costs nothing per frame.
import { CLOTHES, CREAM, clothReady, GOLD, INK, clothesIcon, setWear } from './heroes.js';
import { BOSS_INFO, REGIONS, ROSTER, STOPS, canPlay, isDev, medalPoints, ownedGear, ownsCloth, rankOf, unlockedHeroes } from './campaign.js';
import { board, onAccountChange, signedIn } from './account.js';
import { RUNES, ownsRune } from './campaign.js';
import { runeIcon } from './runes.js';
import { LIVES, MAFIA, MAPS, SNIPER } from './sim.js';
import { GEAR, gearIcon, lockIcon } from './gear.js';
import { KIT } from './art.js';
import { mechPortrait } from './mech.js';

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
const COIN_ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 15v18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';

// tools: the client's portrait(), hero list and what to do on Play or on choosing the gear for L.
export function createTrail(tools) {
  const { $, portrait, HEROES, toneOf, gunFor, DIFFICULTIES, onDiff, onBrowse, onPlay, onGear, onWear, onRune } = tools;
  // The Boss (Area 2) isn't one of the heroes.
  const heroOf = (h) => (h !== MAFIA && HEROES[h]) || BOSS_INFO;
  const map = layout();
  const scroller = $('trail-scroll');
  const world = $('trail-world');
  const squad = $('squad');
  const diffBox = $('diff');
  let save = null;
  let picked = 0;
  let pickedSide = false;
  // An unbuilt stop is never cleared, and is seen only as the next one (the dev name has `done` past them all).
  const beat = (i) => i < save.done && STOPS[i].open;
  const seenAt = (i) => beat(i) || i === save.done;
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

  // The Deck (Dec 8, Adrian: "a card ... the picture a rectangle on it, not the whole one ... horizontal scroll showing maybe 5
  // cards, the one in the middle the biggest ... real cards, 3D"): every area is a playing card, all of them in one row that turns
  // like a carousel. The middle card faces you, biggest, tilting under the mouse with a foil shine; the rest turn away and step back.
  // A card: its area's number in a medallion, the region, a still in a window, the boss standing out of it, a name plate, the words
  // (the middle card holds #trail-card's words and Fight), a back with Parcademy's mark while it's locked.
  const KIND = { fight: 'Boss', road: 'Road', side: 'Side quest' };
  // Dec 8, later (Adrian: "childish ... a mission paper, jittered edges, each one a little different, a few bricks on the sewer, a few
  // rocks on Bourbon"): each card is a sheet of paper. Its torn edge, the photo's tilt, the tape and a few ink marks in a corner are
  // seeded by the area, so every sheet differs a little and keeps its look.
  const INK_MARKS = {
    snow: '<path d="M20 12v16M13 16l14 8M13 24l14-8M62 26v10M57 28.5l10 5M57 33.5l10-5M4 54q30-9 56-2t36-2"/>',
    bricks: '<path d="M6 34h26v10H6zM32 34h26v10H32zM19 44h26v10H19zM45 44h26v10H45zM58 24h26v10H58z"/>',
    pines: '<path d="M18 52 28 14l10 38zM28 52v6M50 52l8-28 8 28zM58 52v6M74 52l6-20 6 20z"/>',
    reeds: '<path d="M20 58q2-24-4-44M34 58q-1-20 6-38M60 58q1-16-3-30M4 58h86"/><ellipse cx="16" cy="12" rx="2.6" ry="7"/><ellipse cx="40" cy="18" rx="2.6" ry="7"/>',
    leaves: '<path d="M14 40q10-22 30-24q-4 22-30 24zM14 40l30-24M56 52q6-16 22-18q-2 16-22 18zM56 52l22-18"/>',
    rocks: '<path d="M6 54q2-16 14-18q12 0 16 18zM38 54q3-26 22-26q16 2 18 26zM74 54q2-8 10-9q8 2 8 9zM2 54h94"/>',
    waves: '<path d="M4 22q8-7 16 0t16 0t16 0M24 38q8-7 16 0t16 0t16 0t16 0M8 54q8-7 16 0t16 0t16 0"/>',
    gears: '<circle cx="28" cy="32" r="14" stroke-width="5" stroke-dasharray="4 4"/><circle cx="28" cy="32" r="6"/><circle cx="62" cy="46" r="9" stroke-width="4" stroke-dasharray="3 3"/><circle cx="62" cy="46" r="3.5"/>',
    lanterns: '<path d="M10 4h80M26 4v8M64 4v12"/><rect x="19" y="12" width="14" height="20" rx="6"/><rect x="57" y="16" width="14" height="20" rx="6"/><path d="M26 32v6M64 36v6"/>',
  };
  // Areas in play order (docs: CLAUDE.md's table); 21 on take their region's.
  const MARK_OF = [, 'snow', 'bricks', 'bricks', 'snow', 'pines', 'pines', 'reeds', 'leaves', 'rocks', 'rocks', 'waves', 'waves', 'bricks', 'waves', 'bricks', 'gears', 'gears', 'gears', 'gears', 'lanterns'];
  const REGION_MARK = { dojo: 'leaves', academy: 'bricks' };
  function paper(el, n) {
    const area = STOPS[n.i].area;
    const r = seeded(area * 97 + (n.kind === 'side' ? 41 : 7));
    // The torn edge: points every few percent round the sheet, each nicked in a little.
    const pts = [];
    const edge = (x0, y0, x1, y1, nx, ny) => {
      const k = 14 + Math.floor(r() * 8);
      for (let j = 0; j < k; j++) {
        const t = j / k;
        const d = r() * (r() < 0.15 ? 1.4 : 0.7);
        pts.push(`${(x0 + (x1 - x0) * t + nx * d).toFixed(2)}% ${(y0 + (y1 - y0) * t + ny * d * 0.7).toFixed(2)}%`);
      }
    };
    edge(0, 0, 100, 0, 0, 1);
    edge(100, 0, 100, 100, -1, 0);
    edge(100, 100, 0, 100, 0, -1);
    edge(0, 100, 0, 0, 1, 0);
    el.style.setProperty('--edge', `polygon(${pts.join(',')})`);
    el.style.setProperty('--tilt', `${((r() - 0.5) * 2.4).toFixed(2)}deg`);
    el.style.setProperty('--tape', `${(12 + r() * 64).toFixed(1)}%`);
    el.style.setProperty('--tape-turn', `${((r() - 0.5) * 8).toFixed(1)}deg`);
    const mark = MARK_OF[area] ?? REGION_MARK[n.region.look] ?? 'rocks';
    const flip = r() < 0.5 ? -1 : 1;
    return `<i class="card-mark" aria-hidden="true"><svg viewBox="0 0 100 60" style="transform:scaleX(${flip})">${INK_MARKS[mark]}</svg></i>`;
  }
  const head = Object.assign(document.createElement('div'), { className: 'deck-head' });
  scroller.append(head);
  const card = (n, kind) => {
    const el = Object.assign(document.createElement('div'), { className: `stop stop-${kind}` });
    el.style.setProperty('--tint', hubTint(n.region.look)[1]);
    el.innerHTML = `<button class="card-hit" type="button"></button>
      <div class="card-face">
        <header class="card-top"><span class="card-no"></span><span class="card-kind">${KIND[n.kind]}</span><span class="card-region">${n.region.name}</span></header>
        <div class="card-art"><span class="ph-pic"></span><span class="ph-stamp"></span></div>
        <div class="card-plate"><b class="stop-tag"></b><span class="stop-chev" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
        ${paper(el, n)}
      </div>
      <div class="card-back" aria-hidden="true"><span class="back-mark"></span><b class="back-no"></b></div>`;
    n.el = el;
    n.btn = el.querySelector('.card-hit');
    n.pic = el.querySelector('.ph-pic');
    n.tag = el.querySelector('.stop-tag');
    n.no = el.querySelector('.card-no');
    n.backNo = el.querySelector('.back-no');
    n.stamp = el.querySelector('.ph-stamp');
    n.btn.addEventListener('click', () => {
      if (dragged) return;
      onBrowse();
      select(n.i, n.kind === 'side');
      goTo(n, true);
    });
    return el;
  };

  // In play order. A side quest has no card of its own (Dec 8, Adrian: "move it with the sunken steps", every view): its stop's
  // card, row and tile carry a small Hidden cave button (`sideChip`), shown once the stop is reached.
  const deck = [];
  for (const n of map.nodes) {
    world.append(card(n, n.kind));
    deck.push(n);
  }
  function sideChip(s) {
    const chip = Object.assign(document.createElement('button'), { type: 'button', className: 'side-chip' });
    chip.innerHTML = `${CAVE_ICON}<span></span>`;
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      onBrowse();
      select(s.i, true);
      goTo(s.of);
    });
    (s.chips ??= []).push(chip);
    return chip;
  }
  const sideOf = (n) => map.sides.find((x) => x.of === n);
  for (const s of map.sides) s.of.el.querySelector('.card-art').append(sideChip(s));

  // The List (Dec 8, Adrian picked "The Contents" as an on/off view, the Deck staying the default): every area a row, grouped by
  // region in two columns, the picked one's still and card beside them. The List button or L swaps the two; this browser remembers.
  const pane = scroller.parentElement;
  const rowsBox = $('trail-rows');
  const rowsSide = rowsBox.querySelector('.rows-side');
  const rowsPic = $('rows-pic');
  const groups = map.spans.map((span) => {
    const head = Object.assign(document.createElement('p'), { className: 'rows-head' });
    head.innerHTML = `<b>${span.region.name}</b><small></small>`;
    span.rowHead = head.lastElementChild;
    const els = [head];
    for (const n of deck.filter((d) => d.region === span.region)) {
      const row = Object.assign(document.createElement('button'), { type: 'button', className: `row row-${n.kind}` });
      row.innerHTML = '<b class="row-no"></b><span class="row-name"></span><small class="row-kind"></small><i class="row-medal"></i>';
      row.addEventListener('click', () => {
        onBrowse();
        select(n.i);
        goTo(n);
      });
      n.row = row;
      const wrap = Object.assign(document.createElement('div'), { className: 'row-wrap' });
      wrap.append(row);
      if (sideOf(n)) wrap.append(sideChip(sideOf(n)));
      els.push(wrap);
    }
    return els;
  });
  // The regions split between two columns, as even as whole regions allow.
  const half = groups.flat().length / 2;
  const cols = [document.createElement('div'), document.createElement('div')];
  let filled = 0;
  for (const g of groups) {
    const c = filled + g.length / 2 <= half ? 0 : 1;
    cols[c].append(...g);
    if (!c) filled += g.length;
  }
  for (const c of cols) c.className = 'rows-col';
  rowsBox.prepend(...cols);
  // The Board (Dec 8, Adrian: "try adding the board too"): the third view, a column per region, every area a tile with its still,
  // the picked one's still and card along the foot (the list's panel, moved there).
  const boardBox = $('trail-board');
  const boardFoot = boardBox.querySelector('.board-foot');
  const boardCols = map.spans.map((span) => {
    const col = Object.assign(document.createElement('div'), { className: 'board-col' });
    col.innerHTML = `<p class="board-head"><b>${span.region.name}</b><small></small></p>`;
    span.boardHead = col.querySelector('small');
    for (const n of deck.filter((d) => d.region === span.region)) {
      const tile = Object.assign(document.createElement('button'), { type: 'button', className: `board-tile board-${n.kind}` });
      tile.innerHTML = '<img alt="" hidden><canvas width="256" height="144" hidden></canvas><b class="bt-no"></b><span class="bt-bar"><span class="bt-name"></span><small class="bt-kind"></small><i class="row-medal"></i></span><em class="bt-next">Next</em>';
      tile.addEventListener('click', () => {
        onBrowse();
        select(n.i);
        goTo(n);
      });
      n.tile = tile;
      const wrap = Object.assign(document.createElement('div'), { className: 'tile-wrap' });
      wrap.append(tile);
      if (sideOf(n)) wrap.append(sideChip(sideOf(n)));
      col.append(wrap);
    }
    return col;
  });
  boardBox.prepend(...boardCols);

  const VIEW = 'parcade-home-view';
  const VIEWS = ['cards', 'list', 'board'];
  let view = 'cards';
  try {
    view = VIEWS.includes(localStorage.getItem(VIEW)) ? localStorage.getItem(VIEW) : 'cards';
  } catch {}
  // The list and the board both lay the picked area's card flat in a panel, not on a sheet of the Deck.
  const flat = () => view !== 'cards';
  const MOVE_KEYS = { cards: '<kbd>A</kbd><kbd>D</kbd>', list: '<kbd>W</kbd><kbd>S</kbd>', board: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>' };
  function setView(v) {
    view = v;
    pane.classList.toggle('rows', v === 'list');
    pane.classList.toggle('board', v === 'board');
    for (const b of $('trail-view').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.view === v));
    $('hub-legend').innerHTML = `${MOVE_KEYS[v]} move <kbd>J</kbd> open <kbd>L</kbd> view <kbd>E</kbd> bag`;
    (v === 'board' ? boardFoot : rowsBox).append(rowsSide);
    try {
      localStorage.setItem(VIEW, v);
    } catch {}
    if (!save) return;
    const inPane = pane.contains(document.activeElement) || document.activeElement === document.body;
    select(picked, pickedSide);
    if (v === 'cards') arrange();
    const on = pane.querySelector({ cards: '.card-hit.picked', list: '.row.picked', board: '.board-tile.picked' }[v]);
    if (inPane) on?.focus({ preventScroll: true });
  }
  for (const b of $('trail-view').querySelectorAll('button')) b.addEventListener('click', () => setView(b.dataset.view));
  setView(view);
  // The still beside the list: the area's, or the boss (on a road the hero you're locked to) while there's none; dark till reached.
  function showRowsPic(node, seen) {
    const stop = STOPS[node.i];
    const [img, can, no] = rowsPic.children;
    const shot = seen && stop.area <= SHOTS ? `shots/area-${stop.area}.jpg` : '';
    img.hidden = !shot;
    if (shot && !img.src.endsWith(shot)) img.src = shot;
    const blank = seen && !shot;
    can.hidden = !blank;
    if (blank) face(can, node.kind === 'fight' ? stop.hero : stop.as, false, undefined, node.kind === 'fight' && !!stop.mech);
    no.textContent = seen ? '' : stop.area;
  }

  // The list along the top: one slot per name, grouped by region. A slot jumps the map to its stop.
  let lastRegion = null;
  for (const n of map.nodes) {
    if (n.kind !== 'fight') continue;
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = `list-slot${n.region === lastRegion ? '' : ' region-start'}`;
    lastRegion = n.region;
    n.slotArt = document.createElement('canvas');
    n.slotArt.width = n.slotArt.height = 64;
    slot.append(n.slotArt);
    slot.addEventListener('click', () => {
      onBrowse();
      select(n.i);
      goTo(n, true);
    });
    $('trail-list').append(slot);
    n.slot = slot;
  }

  // The hero's colour on the card's reward row: on its box and the name beside it.
  const whoTone = (t) => {
    $('trail-who').className = `well tone-${t}`;
    $('trail-who').parentElement.className = `hub-card-who tone-${t}`;
  };

  // A side quest's panel (Nov 27): its own name and tip, no progress, open once its stop is reached.
  function showSide(i, node) {
    const stop = STOPS[i];
    const road = stop.road.then;
    const can = canPlay(i, save.done);
    const status = $('trail-status');
    status.textContent = can ? 'Side quest' : 'Locked';
    status.className = can ? 'status-next' : 'status-locked';
    $('trail-area').textContent = `Area ${stop.area} · ${node.region.name}`;
    $('trail-name').textContent = road.name;
    $('trail-text').textContent = can ? road.tip : `Reach Area ${stop.area} to find it.`;
    const facts = can ? ['Side quest', `${road.checks.length} flag${road.checks.length === 1 ? "" : "s"}`] : [];
    $('trail-facts').replaceChildren(...facts.map((text) => Object.assign(document.createElement('span'), { className: 'well', textContent: text })));
    const shown = stop.as;
    face($('trail-who-art'), shown, !can, gunFor(shown));
    whoTone(can ? toneOf(heroOf(shown)) : 'none');
    $('trail-who-label').textContent = 'Locked to';
    $('trail-who-name').textContent = can ? heroOf(shown).name : 'Unknown';
    const go = $('trail-go');
    go.disabled = !can;
    go.textContent = can ? 'Run' : 'Locked';
    go.insertAdjacentHTML('beforeend', ' <kbd>J</kbd>');
    placeCard(node, can);
  }

  // The area's words and Fight (Dec 7) live in the picked card since Dec 8; an area you haven't reached shows none.
  const SHOTS = 17;
  function placeCard(node, show) {
    const words = $('trail-card');
    // The list always shows the card: a locked area's says so.
    words.hidden = !show && !flat();
    for (const n of deck) n.el.classList.toggle('open', show && n.el === node.el);
    if (flat()) {
      rowsSide.append(words);
      showRowsPic(node, show);
    } else if (show) node.el.querySelector('.card-face').append(words);
  }

  // The carousel: each card placed by how far it is from the middle one. Seven show; the rest wait, unpainted, off to the sides.
  let focus = 0;
  function arrange() {
    const w = deck[focus]?.el.offsetWidth || 1;
    const SLOT = [0, 0.96, 1.7, 2.3, 2.75];
    deck.forEach((n, i) => {
      const k = i - focus;
      const a = Math.min(Math.abs(k), 4);
      const side = Math.sign(k);
      const el = n.el;
      el.classList.toggle('far', a > 3);
      el.style.zIndex = String(10 - a);
      el.style.setProperty('--shade', String([0, 0.58, 0.74, 0.86, 1][a]));
      el.style.transform = `translate(-50%, -50%) translateX(${side * SLOT[a] * w}px) translateZ(${-a * 150}px) rotateY(${-side * [0, 22, 30, 36, 40][a]}deg) scale(${[1, 0.84, 0.72, 0.62, 0.54][a]})`;
    });
    renderWindow();
  }

  function goTo(node) {
    const at = deck.findIndex((n) => n.el === node.el);
    if (at < 0) return;
    focus = at;
    arrange();
  }

  // One card along, as a click on it would.
  function step(d) {
    const n = deck[Math.max(0, Math.min(deck.length - 1, focus + d))];
    if (n.el === deck[focus].el) return;
    onBrowse();
    select(n.i, n.kind === 'side');
    goTo(n);
  }

  // side: the side quest's spur under stop i (Area 11's hidden cave) rather than the stop.
  function select(i, side = false) {
    picked = i;
    pickedSide = side && map.sides.some((s) => s.i === i);
    if (isDev(save))
      try {
        localStorage.setItem(DEV_AT, i);
      } catch {}
    let node = null;
    for (const n of map.nodes) {
      const on = n.i === i;
      n.el.classList.toggle('picked', on && !pickedSide);
      n.btn.classList.toggle('picked', on && !pickedSide);
      n.row.classList.toggle('picked', on && !pickedSide);
      n.tile.classList.toggle('picked', on && !pickedSide);
      n.slot?.classList.toggle('picked', on);
      if (on) node = n;
    }
    for (const s of map.sides) for (const c of s.chips) c.classList.toggle('picked', pickedSide && s.i === i);
    node.slot?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (view === 'list') node.row.scrollIntoView({ block: 'nearest' });
    if (view === 'board') node.tile.scrollIntoView({ block: 'nearest' });
    const span = map.spans.find((x) => x.region === node.region);
    head.style.setProperty('--tint', hubTint(node.region.look)[1]);
    head.innerHTML = `<b>${node.region.name}</b><small>${span.countText ?? ''}</small>`;
    world.style.setProperty('--tint', hubTint(node.region.look)[1]);
    if (pickedSide) return showSide(i, node);
    const stop = STOPS[i];
    const can = canPlay(i, save.done);
    const seen = seenAt(i);
    const fight = stop.kind === 'fight';
    const boss = fight && seen ? heroOf(stop.hero) : null;

    const status = $('trail-status');
    const state = beat(i) ? 'Cleared' : !seen ? 'Locked' : !stop.open ? 'Soon' : 'Next';
    const medal = fight && beat(i) ? save.medals[stop.hero] : null;
    status.textContent = medal ? `${DIFFICULTIES[medal].medal}: cleared on ${DIFFICULTIES[medal].label}` : state;
    status.className = medal ? `medal-${medal}` : `status-${state.toLowerCase()}`;
    $('trail-area').textContent = `Area ${stop.area} · ${node.region.name}`;
    $('trail-name').textContent = fight ? (boss ? (stop.name ?? boss.full) : 'Unknown') : (stop.name ?? stop.road?.name ?? 'The road');
    $('trail-text').textContent = !seen
      ? 'Clear the earlier areas to open this one.'
      : !stop.open
        ? 'This area is on the way.'
        : fight && stop.also != null
          ? `Walk to their shrine and defeat ${stop.name} together.`
          : fight
          ? `Defeat ${boss.full} and absorb the power of ${boss.skill}.`
          : `${stop.road.tip}${stop.road.checks.length ? ' Reach the gate at the far end.' : ''}`;
    const facts = !can ? [] : fight ? (stop.also != null ? ['1 v 2', `${stop.lives} lives each`, MAPS[stop.map].name] : ['1 v 1', `${LIVES} lives each`, MAPS[stop.map].name]) : stop.road.checks.length ? [`${stop.road.checks.length} flag${stop.road.checks.length === 1 ? "" : "s"}`, 'Fall: back to last flag'] : [];
    $('trail-facts').replaceChildren(...facts.map((text) => Object.assign(document.createElement('span'), { className: 'well', textContent: text })));

    // The right box: what you win at a fight, who you're locked to on a road.
    const shown = fight ? stop.hero : stop.as;
    const known = fight ? seen : can;
    face($('trail-who-art'), shown, !known, gunFor(shown));
    whoTone(known ? toneOf(heroOf(shown)) : 'none');
    $('trail-who-label').textContent = fight ? 'Reward' : stop.own ? 'Your own gear' : 'Locked to';
    $('trail-who-name').textContent = !known ? 'Unknown' : fight ? heroOf(shown).skill : heroOf(shown).name;

    const go = $('trail-go');
    go.disabled = !can;
    go.textContent = !can ? (seen ? 'Soon' : 'Locked') : fight ? (beat(i) ? 'Fight again' : 'Fight') : beat(i) ? 'Run again' : 'Run';
    go.insertAdjacentHTML('beforeend', ' <kbd>J</kbd>');
    placeCard(node, seen);
  }

  // Your face at the top bar's far right, in what you wear.
  // Drawn whole off screen, then only his head (x 18-50, y 17-49 of 72) fills the circle: the whole body reads as nothing at 38 px.
  const avatarBody = Object.assign(document.createElement('canvas'), { width: 72, height: 72 });
  const drawAvatar = () => {
    face(avatarBody, SNIPER);
    const c = $('hub-avatar');
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(avatarBody, 18, 17, 32, 32, 0, 0, c.width, c.height);
  };

  // A row of the list and a tile of the board. shot: the still's path; face: who stands in for a still that isn't there yet.
  function fillRow(n, area, name, kind, label, shot = '', face2 = null) {
    const [no, nm, kd] = n.row.children;
    no.textContent = area;
    nm.textContent = name;
    kd.textContent = kind;
    n.row.setAttribute('aria-label', label);
    const [img, can, tno, bar] = n.tile.children;
    tno.textContent = area;
    bar.children[0].textContent = name;
    bar.children[1].textContent = kind;
    n.tile.setAttribute('aria-label', label);
    img.hidden = !shot;
    if (shot && !img.src.endsWith(shot)) img.src = shot;
    can.hidden = !face2;
    if (face2) face(can, ...face2);
  }

  function refresh() {
    $('trail-diff').className = `hub-chip medal-${save.diff ?? 'medium'}`;
    $('trail-diff').innerHTML = `${SHIELD_ICON}<small>Difficulty</small>${DIFFICULTIES[save.diff ?? 'medium'].label}`;
    drawAvatar();
    $('hub-coins').innerHTML = `${COIN_ICON}${(save.coins ?? 0).toLocaleString('en')}`;
    $('hub-dev').hidden = !isDev(save);
    renderMini();
    for (const n of map.nodes) {
      if (n.kind === 'camp') {
        face(n.face, ROSTER[0]);
        n.tag.textContent = HEROES[ROSTER[0]].name;
        n.no.textContent = 'Start';
      } else {
        const stop = STOPS[n.i];
        const beaten = beat(n.i);
        const current = n.i === save.done;
        for (const el of [n.el, n.slot, n.row, n.tile]) {
          if (!el) continue;
          el.classList.toggle('beaten', beaten);
          el.classList.toggle('current', current);
          el.classList.toggle('locked', !beaten && !current);
          if (n.kind === 'fight') for (const tier of Object.keys(DIFFICULTIES)) el.classList.toggle(`medal-${tier}`, save.medals[stop.hero] === tier);
        }
        const seen = beaten || current;
        // The still, once the area's been reached and there is one (site/shots); face down till then.
        const shot = seen && stop.area <= SHOTS ? `shots/area-${stop.area}.jpg` : '';
        let img = n.pic.querySelector('img');
        if (shot && !img) img = n.pic.appendChild(Object.assign(document.createElement('img'), { alt: '', decoding: 'async', loading: 'lazy' }));
        if (img) img.hidden = !shot;
        if (shot && !img.src.endsWith(shot)) img.src = shot;
        // Reached with no still yet: the boss, or on a road the hero you're locked to, stands in the frame instead.
        const blank = seen && !shot;
        n.el.classList.toggle('blank', blank);
        if (blank) {
          n.stand ??= n.pic.appendChild(Object.assign(document.createElement('canvas'), { width: 256, height: 144 }));
          face(n.stand, n.kind === 'fight' ? stop.hero : stop.as, false, undefined, n.kind === 'fight' && !!stop.mech);
        }
        if (n.stand) n.stand.hidden = !blank;
        n.no.textContent = n.backNo.textContent = stop.area;
        if (n.kind === 'fight') {
          face(n.slotArt, stop.hero, !seen, undefined, !!stop.mech);
          const who = stop.name ?? heroOf(stop.hero).name;
          n.tag.textContent = seen ? who : 'Unknown';
          // A boss who gets away (Area 13) is never stamped down.
          n.stamp.textContent = beaten ? (stop.flees ? 'Escaped' : 'Defeated') : '';
          n.stamp.classList.toggle('away', !!stop.flees);
          n.el.classList.toggle('struck', beaten && !stop.flees);
          n.slot.setAttribute('aria-label', `${seen ? who : `Area ${stop.area}`}${beaten ? ', cleared' : current ? ', next' : ', locked'}`);
        } else n.tag.textContent = seen ? (stop.name ?? stop.road?.name ?? 'The road') : 'Unknown';
        n.btn.setAttribute('aria-label', `Area ${stop.area}: ${n.tag.textContent}${beaten ? ', cleared' : current ? ', next' : ', locked'}`);
        fillRow(n, stop.area, seen ? n.tag.textContent : 'Locked', seen ? KIND[n.kind] : '', n.btn.getAttribute('aria-label'), shot, blank ? [n.kind === 'fight' ? stop.hero : stop.as, false, undefined, n.kind === 'fight' && !!stop.mech] : null);
      }
    }
    for (const s of map.sides) {
      const can = canPlay(s.i, save.done);
      for (const c of s.chips) {
        c.hidden = !can;
        c.lastElementChild.textContent = s.name;
        c.setAttribute('aria-label', `Side quest: ${s.name}`);
      }
    }
    for (const s of map.spans) {
      // A boss who got away (Area 13) hasn't fallen.
      const fights = map.nodes.slice(s.first, s.last + 1).filter((n) => n.kind === 'fight' && !STOPS[n.i].flees);
      // Every boss here gets away: no count, rather than "0 of 0 fallen".
      s.countText = fights.length ? `${fights.filter((n) => beat(n.i)).length} of ${fights.length} fallen` : '';
      s.rowHead.textContent = s.boardHead.textContent = s.countText;
    }
  }

  // The strip along the map's foot: every area, the stretch in view, where you are.
  const mini = $('hub-mini');
  const ticks = STOPS.map((s) => {
    const t = document.createElement('i');
    if (s.kind === 'fight') t.className = 'f';
    return t;
  });
  mini.firstElementChild.append(...ticks);
  function renderMini() {
    ticks.forEach((t, i) => {
      t.classList.toggle('d', beat(i));
      t.classList.toggle('c', i === save.done);
    });
    renderWindow();
  }
  // The stretch of the strip in view, and a chip back to where you are when its card is out of sight.
  function renderWindow() {
    if (!save) return;
    const win = mini.lastElementChild;
    const at = deck[focus]?.i ?? 0;
    win.style.left = `${(Math.max(0, at - 2) / STOPS.length) * 100}%`;
    win.style.width = `${(5 / STOPS.length) * 100}%`;
    const now = deck.findIndex((n) => n.kind !== 'side' && n.i === Math.min(save.done, STOPS.length - 1));
    const edge = $('hub-edge');
    const off = now < 0 ? '' : now < focus - 2 ? 'left' : now > focus + 2 ? 'right' : '';
    edge.hidden = !off;
    if (!off) return;
    const stop = STOPS[deck[now].i];
    edge.className = `hub-edge ${off}`;
    edge.textContent = `Area ${stop.area} · ${stop.kind === 'fight' ? (stop.name ?? heroOf(stop.hero).name) : (stop.name ?? stop.road?.name ?? 'The road')}`;
  }
  $('hub-edge').addEventListener('click', () => {
    const node = map.nodes.find((n) => n.i === Math.min(save.done, STOPS.length - 1));
    select(node.i);
    goTo(node, true);
  });

  // The modes along the top. The map is the Chapter 1 pane; PvP and Practice have their own.
  const hub = $('trail');
  for (const tab of hub.querySelectorAll('.hub-tab')) {
    tab.addEventListener('click', () => {
      for (const t of hub.querySelectorAll('.hub-tab')) {
        t.classList.toggle('on', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      }
      for (const p of hub.querySelectorAll('.hub-pane')) p.hidden = p.dataset.pane !== tab.dataset.pane;
      if (tab.dataset.pane === 'map') fit();
    });
  }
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
  // Opened for a fight (Fight X) or just to look and swap (Done).
  let forFight = false;

  function fillSquadSlot(el, g, on) {
    el.classList.toggle('empty', g === null);
    el.classList.toggle('picking', on);
    el.setAttribute('aria-pressed', String(on));
    el.querySelector('.slot-icon').innerHTML = g === null ? '' : gearIcon(g);
    el.querySelector('.slot-name').textContent = g === null ? 'Empty' : GEAR[g][1];
  }

  // The card under the slots describes `g`, the gear you're on.
  function showGear(g) {
    fillSquadSlot($('squad-k'), save.gearK, slot === 'k');
    fillSquadSlot($('squad-l'), save.gear, slot === 'l');
    const shown = g ?? save.gearK;
    const hero = heroOf(shown);
    $('squad-skill').innerHTML = `<span class="card-icon">${gearIcon(shown)}</span>`;
    $('squad-skill').append(GEAR[shown][1]);
    $('squad-text').textContent = hero.text;
    $('squad-cd').textContent = `${hero.skill} · ${hero.cd} · from ${hero.full}`;
    for (const tile of $('squad-roster').children) {
      const h = Number(tile.dataset.h);
      tile.classList.toggle('browsing', h === g);
      tile.classList.toggle('on-k', h === save.gearK);
      tile.classList.toggle('on-l', h === save.gear);
    }
  }

  // Gear into the picked slot. Already in the other one, the two swap; K is never left empty.
  function equip(h) {
    const k = slot === 'k' ? h : save.gearK === h ? save.gear : save.gearK;
    const l = slot === 'l' ? h : save.gear === h ? save.gearK : save.gear;
    if (k === null || (k === save.gearK && l === save.gear)) return showGear(h);
    save = onGear({ gearK: k, gear: l });
    showGear(h);
  }

  function pickSlot(s) {
    slot = s;
    showGear(null);
  }
  $('squad-k').addEventListener('click', () => pickSlot('k'));
  $('squad-l').addEventListener('click', () => pickSlot('l'));

  function openSquad(fight) {
    forFight = fight;
    // Opened from the home page it's the Loadout (Dec 8, Adrian: no dock, the bag a full screen with the Sniper large in the middle).
    squad.classList.toggle('loadout', !fight);
    slot = 'l';
    const stop = STOPS[picked];
    const foe = fight ? heroOf(stop.hero) : null;
    $('squad-area').hidden = !fight;
    if (fight) $('squad-area').textContent = `Area ${stop.area}`;
    $('squad-go').textContent = fight ? `Fight ${foe.name}` : 'Done';
    $('squad-foe-box').hidden = !fight;
    $('squad').querySelector('.squad-vs-word').hidden = !fight;
    if (fight) {
      $('squad-foe-box').className = `squad-fighter tone-${toneOf(foe)}`;
      face($('squad-foe'), stop.hero, false, gunFor(stop.hero));
      $('squad-foe-name').textContent = foe.full;
    }
    $('squad-you-box').className = `squad-fighter tone-${toneOf(HEROES[SNIPER])}`;
    $('squad-you-name').textContent = save.name || HEROES[SNIPER].full;
    setTab('gear');
    setBehind(true);
    squad.hidden = false;
    focusRoster();
  }

  // ---------- The Clothes side of the bag (Adrian, Nov 8) ----------
  // One row per slot. Pieces you haven't found sit dark with a lock. Landing on a piece tries it on; K, L or a click puts it on.
  const SLOT_NAME = { cap: 'Cap', eyes: 'Glasses', top: 'Top', bot: 'Bottom', cape: 'Cape', back: 'Pack' };
  // The dev name (Parcore) or ?campaign=1&wardrobe=1 lends you every piece. Never saved as found.
  const lendAll = new URLSearchParams(location.search).has('wardrobe');
  // Only the capes are drawn for the reworked Sniper so far (Adrian, Nov 15); the rest stay locked until they're redrawn.
  const hasCloth = (k, i) => clothReady(k, i) && (lendAll || isDev(save) || ownsCloth(save.closet, k, i));
  let tab = 'gear';

  const drawYou = () => face($('squad-you'), SNIPER, false, gunFor(SNIPER));

  function showCloth(k, i) {
    const item = CLOTHES[k][i];
    const mine = hasCloth(k, i);
    setWear(mine ? { ...save.wear, [k]: i } : save.wear);
    drawYou();
    setWear(save.wear);
    $('squad-skill').textContent = mine ? item.name : clothReady(k, i) ? 'Not found yet' : item.name;
    $('squad-text').textContent = mine ? item.line : clothReady(k, i) ? 'Look for it in a chest.' : 'Being redrawn for his new look.';
    $('squad-cd').textContent = `${SLOT_NAME[k]}${save.wear[k] === i ? ' · wearing' : ''}`;
    for (const tile of $('squad-roster').children) {
      tile.classList.toggle('browsing', tile.dataset.k === k && Number(tile.dataset.i) === i);
      tile.classList.toggle('worn', save.wear[tile.dataset.k] === Number(tile.dataset.i));
    }
  }

  function wearCloth(k, i) {
    if (hasCloth(k, i) && save.wear[k] !== i) save = onWear({ ...save.wear, [k]: i });
    showCloth(k, i);
  }

  function clothTiles() {
    return Object.entries(CLOTHES).flatMap(([k, items]) =>
      items.map((item, i) => {
        const mine = hasCloth(k, i);
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `gear-tile squad-cloth${mine ? '' : ' locked'}`;
        tile.dataset.k = k;
        tile.dataset.i = i;
        tile.setAttribute('aria-label', mine ? `${SLOT_NAME[k]}: ${item.name}` : `${SLOT_NAME[k]}: not found yet`);
        const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 96, height: 96 });
        clothesIcon(art, k, i);
        tile.append(art);
        if (!mine) tile.insertAdjacentHTML('beforeend', `<span class="gear-lock">${lockIcon()}</span>`);
        tile.addEventListener('focus', () => showCloth(k, i));
        tile.addEventListener('click', () => wearCloth(k, i));
        return tile;
      }),
    );
  }

  // ---------- The Runes side of the bag (Dec 1, a placeholder till the bag's rebuilt) ----------
  // One slot. Runes you haven't found sit dark with a lock. J or a click puts one on; on the one you carry, takes it off.
  function showRune(id) {
    const mine = ownsRune(save, id);
    $('squad-skill').textContent = mine ? RUNES[id].name : 'Not found yet';
    $('squad-text').textContent = mine ? RUNES[id].line : 'Look for it in a rune chest.';
    $('squad-cd').textContent = save.rune === id ? 'Rune · carrying' : 'Rune';
    for (const tile of $('squad-roster').children) {
      tile.classList.toggle('browsing', tile.dataset.r === id);
      tile.classList.toggle('worn', tile.dataset.r === save.rune);
    }
  }

  function runeTiles() {
    return Object.keys(RUNES).map((id) => {
      const mine = ownsRune(save, id);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `gear-tile squad-cloth${mine ? '' : ' locked'}`;
      tile.dataset.r = id;
      tile.setAttribute('aria-label', mine ? `Rune: ${RUNES[id].name}` : 'Rune: not found yet');
      const art = Object.assign(document.createElement('canvas'), { className: 'gear-svg', width: 96, height: 96 });
      runeIcon(art, id);
      tile.append(art);
      if (!mine) tile.insertAdjacentHTML('beforeend', `<span class="gear-lock">${lockIcon()}</span>`);
      tile.addEventListener('focus', () => showRune(id));
      tile.addEventListener('click', () => {
        if (mine) save = onRune(save.rune === id ? null : id);
        showRune(id);
      });
      return tile;
    });
  }

  function setTab(t) {
    tab = t;
    for (const k of ['gear', 'clothes', 'runes']) {
      $(`squad-tab-${k}`).classList.toggle('on', t === k);
      $(`squad-tab-${k}`).setAttribute('aria-selected', String(t === k));
    }
    squad.classList.toggle('dressing', t !== 'gear');
    squad.querySelector('.squad-slots').hidden = t !== 'gear';
    $('squad-roster').setAttribute('aria-label', t === 'clothes' ? 'Your clothes: pick one to wear' : t === 'runes' ? 'Your runes: pick one to carry' : 'Your gear: pick one for L');
    drawYou();
    if (t === 'clothes') {
      $('squad-roster').replaceChildren(...clothTiles());
      showCloth('cape', save.wear.cape);
    } else if (t === 'runes') {
      $('squad-roster').replaceChildren(...runeTiles());
      showRune(save.rune ?? Object.keys(RUNES)[0]);
    } else fillGear();
  }

  function focusRoster() {
    // Focus starts on what you're showing: the arrows only walk the grid (Adrian, Nov 8).
    ($('squad-roster').querySelector('.browsing') ?? $('squad-roster').firstElementChild ?? $('squad-go')).focus();
  }

  for (const t of ['gear', 'clothes', 'runes']) $(`squad-tab-${t}`).addEventListener('click', () => {
    setTab(t);
    focusRoster();
  });

  function fillGear() {
    $('squad-roster').replaceChildren(
      ...[...ROSTER, MAFIA].filter(owned).map((h) => {
        const hero = HEROES[h];
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'gear-tile squad-hero';
        tile.dataset.h = h;
        tile.setAttribute('aria-label', `${GEAR[h][1]}: ${hero.skill}${save.fresh.includes(h) ? ', new' : ''}`);
        tile.innerHTML = `${gearIcon(h)}<span class="gear-badge"></span>`;
        if (save.fresh.includes(h)) tile.append(Object.assign(document.createElement('span'), { className: 'new-tag', textContent: 'New' }));
        // Walking onto gear only shows it; J or a click puts it in the slot.
        tile.addEventListener('focus', () => showGear(h));
        tile.addEventListener('click', () => equip(h));
        return tile;
      }),
    );
    showGear(save.gear ?? save.gearK);
  }

  function closeSquad() {
    if (squad.hidden) return;
    squad.hidden = true;
    setBehind(false);
    drawAvatar();
    // Area 7's end opens it over black (client.js); the map comes back with it closed.
    document.body.classList.remove('bag-dark');
  }

  // ---------- The difficulty, asked once and changeable from the chip ----------

  for (const [tier, d] of Object.entries(DIFFICULTIES)) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `diff-card medal-${tier}`;
    card.dataset.diff = tier;
    const medal = Object.assign(document.createElement('span'), { className: 'diff-medal' });
    const name = Object.assign(document.createElement('b'), { textContent: d.label });
    const text = Object.assign(document.createElement('span'), { className: 'diff-blurb', textContent: d.blurb });
    const earns = Object.assign(document.createElement('small'), { textContent: `Earns ${d.medal.toLowerCase()} medals` });
    card.append(medal, name, text, earns);
    if (tier === 'medium') card.append(Object.assign(document.createElement('span'), { className: 'new-tag', textContent: 'Recommended' }));
    card.addEventListener('click', () => {
      save = onDiff(tier);
      closeDiff();
      refresh();
      select(picked);
      // Asked by a Play (the home page asks only when you first set off): carry on.
      if (playAfterDiff) {
        playAfterDiff = false;
        play();
      }
    });
    $('diff-cards').append(card);
  }

  function openDiff(first) {
    const now = save.diff ?? 'medium';
    for (const card of $('diff-cards').children) card.classList.toggle('picked', card.dataset.diff === now);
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
  }

  $('squad-go').addEventListener('click', () => {
    closeSquad();
    if (forFight) onPlay(picked);
    else $('trail-go').focus();
  });
  $('squad-back').addEventListener('click', () => {
    closeSquad();
    $('trail-go').focus();
  });
  squad.addEventListener('click', (e) => {
    if (e.target === squad) $('squad-back').click();
  });

  // The wheel, a held mouse or a finger turn the carousel a card at a time.
  let dragged = false;
  let grab = null;
  let wheel = 0;
  scroller.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      wheel += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(wheel) < 60) return;
      step(Math.sign(wheel));
      wheel = 0;
    },
    { passive: false },
  );
  scroller.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX };
    dragged = false;
  });
  addEventListener('pointermove', (e) => {
    if (!grab) return;
    const dx = e.clientX - grab.x;
    if (Math.abs(dx) < 70) return;
    dragged = true;
    step(dx < 0 ? 1 : -1);
    grab.x = e.clientX;
  });
  addEventListener('pointerup', () => {
    grab = null;
    // Lets the click that ends a drag see it, then clears.
    setTimeout(() => (dragged = false));
  });

  function fit() {
    if (scroller.clientHeight && save) arrange();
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
    if (STOPS[picked].kind === 'fight' && ownedGear(save.done).length > 1) openSquad(true);
    else onPlay(picked);
  }

  // ---------- The leaderboard (Dec 8) ----------
  // Adrian's: Medals (each boss's best medal, Bronze 1 to Crimson 5, summed) and Playtime, both public. Mine: the rank badge beside
  // each name (your points' rank, campaign.js `rankOf`), the top 50 scrolling, you pinned at the foot, guests shown their own points.
  let boardKind = 'medals';
  let boardAsk = 0;
  const boardTabs = [...document.querySelectorAll('.hub-board-tabs button')];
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

  function fillYou(kind, row) {
    const mine = medalPoints(save);
    const [place, name, score] = you.children;
    place.textContent = row ? `#${row.place}` : 'You';
    if (kind === 'medals') {
      const r = rankOf(row?.score ?? mine);
      name.replaceChildren(rankBadge(row?.score ?? mine), r ? r.label : 'Unranked');
      score.textContent = scoreText(kind, row?.score ?? mine);
    } else {
      name.textContent = 'Your playtime';
      score.textContent = row ? scoreText(kind, row.score) : '–';
    }
  }

  async function fillBoard() {
    const ask = ++boardAsk;
    const kind = boardKind;
    fillYou(kind, null);
    const rows = await board(kind);
    if (ask !== boardAsk) return;
    const mine = rows?.find((r) => r.me) ?? null;
    fillYou(kind, mine);
    boardRows.replaceChildren(
      ...(rows ?? [])
        .filter((r) => r.place <= 50)
        .map((r) => {
          const li = document.createElement('li');
          li.classList.toggle('me', r.me);
          if (r.place <= 3) li.dataset.top = r.place;
          li.append(cell('span', r.place), kind === 'medals' ? rankBadge(r.score) : document.createElement('i'), cell('b', r.name), cell('em', scoreText(kind, r.score)));
          return li;
        }),
    );
    if (rows && !rows.some((r) => r.place <= 50)) boardRows.append(Object.assign(cell('li', 'No one ranked yet.'), { className: 'empty' }));
    boardNote.textContent = !rows ? 'Rankings need a connection.' : !signedIn() ? 'Sign in to be ranked.' : kind === 'medals' ? 'Each boss’s best medal: Bronze 1 to Crimson 5.' : 'Time in fights, roads and films.';
  }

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
  onAccountChange(fillBoard);

  return {
    fit,
    // at: the stop to open on, when it isn't your furthest one (straight after a road, replayed or not).
    open(next, at) {
      save = next;
      if (at === undefined) {
        let last = NaN;
        try {
          last = +localStorage.getItem(DEV_AT);
        } catch {}
        at = isDev(save) ? (Number.isInteger(last) ? last : 0) : save.done;
      }
      fit();
      refresh();
      fillBoard();
      closeSquad();
      const target = Math.min(at, STOPS.length - 1);
      select(target);
      goTo(map.nodes.find((n) => n.i === target), false);
    },
    play,
    // L: Cards, List, Board in turn. False when the bag, the difficulty or another mode's pane has it.
    view() {
      if (!squad.hidden || !diffBox.hidden || pane.hidden) return false;
      setView(VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length]);
      return true;
    },
    // E or the Bag button: look at your gear and swap what's on L.
    bag() {
      if (!diffBox.hidden) return;
      if (!squad.hidden) return $(`squad-tab-${{ gear: 'clothes', clothes: 'runes', runes: 'gear' }[tab]}`).click();
      openSquad(false);
    },
  };
}
