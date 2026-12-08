// William's lift (Dec 6, Adrian: Area 16's door becomes a lift, you ride it up, and Area 17 opens on it arriving): one freight car,
// drawn the same at both ends. Area 16 stands it at the balcony's end (homeart.js), "The Smoke" brings it up the shaft cut in the
// Workbench's near wall behind the landing (workbench.js `liftShaft`, entrance.js) and lets it drop away again. Its look mine: riveted
// steel stiles and crosshead, a tread-plate floor on a box beam, a plate back with diamond mesh over it, a brass rail, a caged lamp in
// the roof, a brass folding gate across the front. Sizes to the player (about 52 tall, William 57).
import { TAU, glow, hgrad, vgrad } from './paint.js';
import { sprite, stamp } from './heroes.js';

// The car: floor top at y, x its left edge; h from the floor to the crosshead's underside.
export const CAR = { w: 96, h: 112 };
const ST = ['#0e0f12', '#1c1e23', '#2e3137', '#484c52', '#767a80'];
const BR = ['#42300f', '#745422', '#a8803c', '#d6b064'];
const POST = 8;
const HEAD = 12;
const BEAM = 12;

function rivetRow(g, x0, x1, y, step) {
  for (let x = x0; x <= x1; x += step) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.beginPath();
    g.ellipse(x + 0.5, y + 0.6, 1.3, 1.1, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(214,204,186,.3)';
    g.beginPath();
    g.ellipse(x, y, 1.1, 0.9, 0, 0, TAU);
    g.fill();
  }
}

// Inside the car: the back plate to rail height, mesh above it with the shaft's dark through it, the rail, the lamp in the roof.
const backSprite = () =>
  sprite('wl-back', [-2, -CAR.h - 4, CAR.w + 4, CAR.h + 6], (g) => {
    const { w, h } = CAR;
    const x0 = POST - 1;
    const x1 = w - POST + 1;
    g.fillStyle = '#07080a';
    g.fillRect(x0, -h, x1 - x0, h);
    // Mesh: two sets of thin diagonals, darker toward the top where the lamp doesn't reach.
    g.save();
    g.beginPath();
    g.rect(x0, -h, x1 - x0, h - 46);
    g.clip();
    for (const d of [1, -1]) {
      g.strokeStyle = 'rgba(104,110,118,.42)';
      g.lineWidth = 0.7;
      g.beginPath();
      for (let k = -h; k < w + h; k += 7) {
        g.moveTo(k, -h);
        g.lineTo(k + d * h, 0);
      }
      g.stroke();
    }
    g.fillStyle = vgrad(g, -h, -46, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(x0, -h, x1 - x0, h - 46);
    g.restore();
    // The plate: two panels, a seam, riveted at the top, scuffed lighter at boot height.
    g.fillStyle = vgrad(g, -46, 0, [[0, ST[3]], [0.18, ST[2]], [1, ST[1]]]);
    g.fillRect(x0, -46, x1 - x0, 46);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(w / 2 - 0.6, -46, 1.2, 46);
    g.fillStyle = 'rgba(255,240,214,.16)';
    g.fillRect(x0, -46, x1 - x0, 1);
    rivetRow(g, x0 + 5, x1 - 5, -42.5, 9);
    g.fillStyle = 'rgba(150,140,120,.10)';
    g.fillRect(x0, -12, x1 - x0, 8);
    // The brass rail on two brackets.
    for (const bx of [x0 + 12, x1 - 12]) {
      g.fillStyle = BR[0];
      g.fillRect(bx - 1.5, -38, 3, 7);
    }
    g.fillStyle = vgrad(g, -42, -37, [[0, BR[3]], [0.45, BR[2]], [1, BR[0]]]);
    g.fillRect(x0 + 4, -42, x1 - x0 - 8, 4.4);
    // The lamp: a bulb in a wire cage under the roof, its warmth on the mesh round it.
    glow(g, '255,206,140', w / 2, -h + 12, 46, 0.32, 30);
    g.fillStyle = ST[0];
    g.fillRect(w / 2 - 5, -h, 10, 4);
    g.fillStyle = '#ffe6b0';
    g.beginPath();
    g.ellipse(w / 2, -h + 10, 4, 5, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,240,.9)';
    g.beginPath();
    g.ellipse(w / 2 - 1, -h + 9, 1.4, 2, 0, 0, TAU);
    g.fill();
    g.strokeStyle = ST[0];
    g.lineWidth = 0.9;
    g.beginPath();
    for (const dx of [-4.5, 0, 4.5]) {
      g.moveTo(w / 2 + dx * 0.6, -h + 4);
      g.quadraticCurveTo(w / 2 + dx * 1.35, -h + 10, w / 2 + dx * 0.5, -h + 16);
    }
    g.stroke();
  });

// The frame round the front: stiles, the crosshead with its rope hitch, the floor's lit nose and box beam, the call box.
const frameSprite = () =>
  sprite('wl-frame', [-6, -CAR.h - HEAD - 8, CAR.w + 12, CAR.h + HEAD + BEAM + 12], (g) => {
    const { w, h } = CAR;
    for (const sx of [0, w - POST]) {
      g.fillStyle = hgrad(g, sx, sx + POST, [[0, ST[0]], [0.35, ST[4]], [0.6, ST[3]], [1, ST[0]]]);
      g.fillRect(sx, -h - 2, POST, h + 2);
      rivetRow(g, sx + POST / 2, sx + POST / 2, -h + 8, 1);
      for (let y = -h + 8; y < -4; y += 13) rivetRow(g, sx + POST / 2, sx + POST / 2, y, 1);
    }
    // The crosshead: a channel with a lit lip, gussets down into the stiles, the hitch plate the ropes hang from.
    g.fillStyle = vgrad(g, -h - HEAD, -h, [[0, ST[4]], [0.14, ST[3]], [0.5, ST[2]], [1, ST[0]]]);
    g.fillRect(-4, -h - HEAD, w + 8, HEAD);
    g.fillStyle = 'rgba(255,240,214,.3)';
    g.fillRect(-4, -h - HEAD, w + 8, 1.1);
    rivetRow(g, 2, w - 2, -h - HEAD / 2, 10);
    for (const [gx, d] of [[POST, 1], [w - POST, -1]]) {
      g.fillStyle = ST[2];
      g.beginPath();
      g.moveTo(gx, -h);
      g.lineTo(gx + d * 12, -h);
      g.lineTo(gx, -h + 12);
      g.closePath();
      g.fill();
    }
    g.fillStyle = vgrad(g, -h - HEAD - 7, -h - HEAD, [[0, ST[3]], [1, ST[1]]]);
    g.fillRect(w / 2 - 12, -h - HEAD - 7, 24, 7);
    for (const rx of [-6, 0, 6]) {
      g.fillStyle = ST[0];
      g.beginPath();
      g.ellipse(w / 2 + rx, -h - HEAD - 5, 2, 2, 0, 0, TAU);
      g.fill();
    }
    // The floor: tread plate seen at its nose, a lit edge, the box beam under it with lightening holes.
    g.fillStyle = vgrad(g, -1, 3, [[0, ST[4]], [1, ST[3]]]);
    g.fillRect(-3, -1, w + 6, 4);
    g.fillStyle = 'rgba(255,240,214,.35)';
    g.fillRect(-3, -1, w + 6, 0.9);
    g.fillStyle = vgrad(g, 3, BEAM, [[0, ST[2]], [1, ST[0]]]);
    g.fillRect(-2, 3, w + 4, BEAM - 3);
    for (let x = 12; x < w - 8; x += 18) {
      g.fillStyle = '#060607';
      g.beginPath();
      g.ellipse(x, 7.5, 4, 2.4, 0, 0, TAU);
      g.fill();
    }
    rivetRow(g, 3, w - 3, 4.6, 12);
    // The call box on the right stile: brass, a lever, a red lamp.
    g.fillStyle = vgrad(g, -66, -44, [[0, BR[3]], [1, BR[1]]]);
    g.fillRect(w - POST - 13, -66, 12, 22);
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(w - POST - 13, -45, 12, 1);
    g.fillStyle = ST[0];
    g.fillRect(w - POST - 8, -60, 2, 10);
    g.fillStyle = '#c23a28';
    g.beginPath();
    g.ellipse(w - POST - 7, -62, 1.6, 1.6, 0, 0, TAU);
    g.fill();
  });

// The folding gate across the front: open 0 drawn shut across the car, 1 folded to a bundle against the left stile.
function gate(g, x, y, open) {
  const { w, h } = CAR;
  const x0 = x + POST;
  const span = (w - POST * 2) * (1 - open * 0.84);
  const top = y - h + 5;
  const n = 8;
  const step = span / n;
  // Tracks, top and bottom.
  for (const ty of [top - 3, y - 3]) {
    g.fillStyle = BR[0];
    g.fillRect(x0, ty, w - POST * 2, 3);
    g.fillStyle = BR[2];
    g.fillRect(x0, ty, span + 2, 1.6);
  }
  g.lineCap = 'round';
  // The lattice: an X between every pair of bars, at three tiers, dark under, brass over.
  const tiers = 4;
  const th = (y - 3 - top) / tiers;
  for (const [c, lw, off] of [['#1a1206', 2.2, 0.5], [BR[2], 1.1, 0]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = x0 + i * step + off;
      const b = a + step;
      for (let k = 0; k < tiers; k++) {
        const y0 = top + k * th + off;
        g.moveTo(a, y0);
        g.lineTo(b, y0 + th);
        g.moveTo(b, y0);
        g.lineTo(a, y0 + th);
      }
    }
    g.stroke();
  }
  // The bars, the leading one heavier, with a handle.
  for (let i = 0; i <= n; i++) {
    const bx = x0 + i * step;
    g.fillStyle = '#1a1206';
    g.fillRect(bx - 1.3, top, 2.6, y - 3 - top);
    g.fillStyle = i === n ? BR[3] : BR[2];
    g.fillRect(bx - 0.8, top, 1.4, y - 3 - top);
  }
  const hx = x0 + span;
  g.fillStyle = BR[1];
  g.fillRect(hx - 2.5, y - 62, 5, 14);
  g.fillStyle = 'rgba(255,240,200,.4)';
  g.fillRect(hx - 2.5, y - 62, 1.2, 14);
}

// Ropes from the crosshead's hitch up to `top` (two, a hand apart).
export function carRopes(g, x, y, top) {
  const cx = x + CAR.w / 2;
  const at = y - CAR.h - HEAD - 6;
  if (top >= at) return;
  for (const rx of [-3, 3]) {
    g.fillStyle = '#0b0b0c';
    g.fillRect(cx + rx - 1.1, top, 2.2, at - top);
    g.fillStyle = 'rgba(160,164,170,.35)';
    g.fillRect(cx + rx - 0.8, top, 0.7, at - top);
  }
}

// The whole car at (x, y): its back, whoever rides it (rider, optional), then its frame and gate. lamp 0-1 dims the roof lamp's glow.
export function drawCar(g, x, y, open, rider = null) {
  stamp(g, backSprite(), x, y);
  rider?.();
  gate(g, x, y, open);
  stamp(g, frameSprite(), x, y);
}

// The underside of the lintel over a landing at `sill`: a car is drawn only under it (the wall is closed above).
export const lintelUnder = (sill) => sill - CAR.h - 13;
// The open shaft for a baked wall: from y0 to y1, the car's width plus its guides. Dark inside, its side walls turned back into the
// mountain, T-rails both sides, brackets, the hoist ropes hanging (the car's down), and a header over the landing's opening with a
// brass floor dial (at y `sill`).
export function liftShaft(g, x, y0, y1, sill) {
  const { w, h } = CAR;
  const x0 = x - 10;
  const x1 = x + w + 10;
  g.fillStyle = vgrad(g, y0, y1, [[0, '#08090b'], [0.5, '#050607'], [1, '#020203']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Its side walls, seen a little: the near edges lit, fading into the dark.
  g.fillStyle = hgrad(g, x0, x0 + 12, [[0, 'rgba(70,76,84,.55)'], [1, 'rgba(70,76,84,0)']]);
  g.fillRect(x0, y0, 12, y1 - y0);
  g.fillStyle = hgrad(g, x1 - 12, x1, [[0, 'rgba(40,44,50,0)'], [1, 'rgba(40,44,50,.45)']]);
  g.fillRect(x1 - 12, y0, 12, y1 - y0);
  // The back of the shaft: faint plate courses.
  for (let y = y0 + 40; y < y1; y += 70) {
    g.fillStyle = 'rgba(0,0,0,.5)';
    g.fillRect(x0 + 4, y, x1 - x0 - 8, 2);
    g.fillStyle = 'rgba(120,126,134,.08)';
    g.fillRect(x0 + 4, y + 2, x1 - x0 - 8, 1);
  }
  // T-rails on brackets.
  for (const rx of [x + 2, x + w - 2]) {
    for (let y = y0 + 24; y < y1; y += 56) {
      g.fillStyle = ST[1];
      g.fillRect(rx - 6, y, 12, 5);
    }
    g.fillStyle = hgrad(g, rx - 2.5, rx + 2.5, [[0, ST[1]], [0.45, ST[4]], [1, ST[1]]]);
    g.fillRect(rx - 2.5, y0, 5, y1 - y0);
  }
  carRopes(g, x, y1 + CAR.h + 30, y0);
  // Over the landing's opening a lintel set between the jambs (no ledge: it sits back in the wall, darker than the floors), its shadow
  // falling into the shaft under it; the floor dial on a plate on the wall above it.
  const hy = sill - h - 20;
  g.fillStyle = vgrad(g, hy - 7, hy + 7, [[0, ST[2]], [0.5, ST[1]], [1, ST[0]]]);
  g.fillRect(x0, hy - 7, x1 - x0, 14);
  g.fillStyle = 'rgba(255,240,214,.12)';
  g.fillRect(x0, hy - 7, x1 - x0, 0.8);
  rivetRow(g, x0 + 4, x1 - 4, hy, 11);
  g.fillStyle = vgrad(g, hy + 7, hy + 40, [[0, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]);
  g.fillRect(x0, hy + 7, x1 - x0, 33);
  // The jambs (angle iron, riveted) up the whole shaft, over the lintel's ends.
  for (const jx of [x0 - 6, x1]) {
    g.fillStyle = hgrad(g, jx, jx + 6, [[0, ST[0]], [0.4, ST[3]], [1, ST[1]]]);
    g.fillRect(jx, y0, 6, y1 - y0);
    for (let y = y0 + 10; y < y1; y += 16) rivetRow(g, jx + 3, jx + 3, y, 1);
  }
  const dx = x + w / 2;
  const dy = hy - 22;
  g.fillStyle = ST[1];
  g.fillRect(dx - 14, dy - 13, 28, 26);
  g.fillStyle = 'rgba(255,240,214,.1)';
  g.fillRect(dx - 14, dy - 13, 28, 0.8);
  rivetRow(g, dx - 11, dx + 11, dy - 10, 22);
  rivetRow(g, dx - 11, dx + 11, dy + 10, 22);
  g.fillStyle = BR[1];
  g.beginPath();
  g.ellipse(dx, dy, 9.5, 9.5, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#e8dfc6';
  g.beginPath();
  g.ellipse(dx, dy, 7.6, 7.6, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#2a2016';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let k = 0; k <= 4; k++) {
    const a = Math.PI * 0.8 + (k / 4) * Math.PI * 1.4;
    g.moveTo(dx + Math.cos(a) * 5.6, dy + Math.sin(a) * 5.6);
    g.lineTo(dx + Math.cos(a) * 7.2, dy + Math.sin(a) * 7.2);
  }
  g.stroke();
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(dx, dy);
  g.lineTo(dx - 4.5, dy - 3.5);
  g.stroke();
}

// A car's shaft drawn live round it with flat fills only (Area 16's end, and its ride): a dark back of plate in courses, a steel post
// each side with a lit edge and rivets, from `top` down to the floor at `foot`.
export function carShaft(g, x, top, foot) {
  const { w } = CAR;
  g.fillStyle = '#07080a';
  g.fillRect(x - 6, top, w + 12, foot - top);
  g.fillStyle = 'rgba(70,76,84,.35)';
  for (let y = foot - 64; y > top; y -= 72) g.fillRect(x - 6, y, w + 12, 1.4);
  for (const px of [x - 9, x + w + 3]) {
    g.fillStyle = ST[0];
    g.fillRect(px - 0.5, top, 7, foot - top);
    g.fillStyle = ST[2];
    g.fillRect(px + 0.5, top, 5, foot - top);
    g.fillStyle = 'rgba(206,212,220,.28)';
    g.fillRect(px + 1.2, top, 1, foot - top);
    for (let y = foot - 12; y > top; y -= 18) {
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(px + 2.2, y, 2, 2);
    }
  }
}
