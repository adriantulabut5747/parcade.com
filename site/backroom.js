// The Back Room (Dec 13, Adrian's pick of three for the PvP screens: "something that differentiates it from the rest of the game ... like
// the shop thumbnail's wooden wall", lit "like the War Room"). An underground fight club's wall behind PvP's modal and the hero select:
// dark planks, a rail, a chalk tally board with a column per player colour, two torn fight posters, crates, one hanging lamp.
// Painted flat (fills and ink edges, no noise), then the War Room's way of lighting: a light map multiplied over everything (a cool dark,
// the lamp's warm cone and pool), then the lamp itself, its beam and the dust in it, live (it sways a little). Layout and paint mine.
const TAU = Math.PI * 2;
const INK = '#0a0806';

function canvas(w, h) {
  return Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
}
// A seeded number in [0, 1), so the wall's knots and grain sit in the same place every bake.
const hash = (i, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function glow(g, rgb, x, y, r, a) {
  const rg = g.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, `rgba(${rgb},${a})`);
  rg.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`);
  rg.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = rg;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
// A soft cone from (x, y0) w0 wide to y1 w1 wide: three passes, narrower and stronger in (hotel.js `cone`).
function cone(g, rgb, x, y0, w0, y1, w1, a) {
  for (const [s, k] of [[1, 0.3], [0.72, 0.35], [0.45, 0.35]]) {
    const lg = g.createLinearGradient(0, y0, 0, y1);
    lg.addColorStop(0, `rgba(${rgb},${a * k})`);
    lg.addColorStop(1, `rgba(${rgb},${a * k * 0.25})`);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(x - w0 * s, y0);
    g.lineTo(x + w0 * s, y0);
    g.lineTo(x + w1 * s, y1);
    g.lineTo(x - w1 * s, y1);
    g.closePath();
    g.fill();
  }
}
function inked(g, fill, path, lw = 2) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = lw;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
}

// ---------- The wall, in the box's own pixels (w, h at scale 1 = one CSS pixel) ----------
// Where things stand, from the box's size: the lamp over the middle, the board and posters to the sides, the floor's line.
function layout(w, h) {
  const u = Math.min(w / 1600, h / 900) || 1;
  return { u, lampX: w * 0.5, floorY: h * 0.86, railY: h * 0.58, cordTop: 0, shadeY: Math.max(60, h * 0.17) };
}

const BROWN = ['#2b2119', '#30251c', '#271e17', '#2d2219'];
function paintWall(g, w, h, L, tones = BROWN) {
  const { u, floorY, railY } = L;
  // Planks: three near browns, a dark seam, a lit left lip, grain that follows the board, a knot now and then.
  const pw = Math.max(34, 66 * u);
  for (let x = 0, k = 0; x < w; x += pw, k++) {
    const bw = pw - 2;
    g.fillStyle = tones[(k * 7 + (k >> 2)) % tones.length];
    g.fillRect(x, 0, bw, floorY);
    // Each plank's top and bottom are a touch darker, so it reads as a board with a face, not a stripe.
    const lg = g.createLinearGradient(0, 0, 0, floorY);
    lg.addColorStop(0, 'rgba(0,0,0,.28)');
    lg.addColorStop(0.5, 'rgba(0,0,0,0)');
    lg.addColorStop(1, 'rgba(0,0,0,.32)');
    g.fillStyle = lg;
    g.fillRect(x, 0, bw, floorY);
    g.fillStyle = 'rgba(255,222,170,.05)';
    g.fillRect(x, 0, Math.max(1, 2 * u), floorY);
    g.fillStyle = '#120d09';
    g.fillRect(x + bw, 0, 2, floorY);
    // Grain: long soft waves down the board.
    g.strokeStyle = 'rgba(12,8,5,.35)';
    g.lineWidth = Math.max(1, 1.2 * u);
    for (let j = 0; j < 3; j++) {
      const gx = x + bw * (0.22 + j * 0.27 + hash(k, j) * 0.08);
      g.beginPath();
      g.moveTo(gx, 0);
      for (let y = 0; y <= floorY; y += 40 * u) g.lineTo(gx + Math.sin(y / (90 * u) + k + j) * 3 * u, y);
      g.stroke();
    }
    // A board's end joint somewhere up it, on some boards: a dark line across and a lighter end grain.
    if (hash(k, 9) > 0.55) {
      const jy = floorY * (0.12 + hash(k, 10) * 0.3);
      g.fillStyle = '#120d09';
      g.fillRect(x, jy, bw, 2);
      g.fillStyle = 'rgba(255,222,170,.04)';
      g.fillRect(x, jy + 2, bw, 2 * u);
    }
    if (hash(k, 3) > 0.6) {
      const kx = x + bw * (0.3 + hash(k, 4) * 0.4);
      const ky = floorY * (0.1 + hash(k, 5) * 0.8);
      g.fillStyle = '#1a120c';
      g.beginPath();
      g.ellipse(kx, ky, 4 * u, 7 * u, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(12,8,5,.45)';
      g.beginPath();
      g.ellipse(kx, ky, 8 * u, 14 * u, 0, 0, TAU);
      g.stroke();
    }
  }
  // Two battens across, nailed to every board: the top one under the ceiling's shadow, the rail at hip height.
  for (const [y, t] of [[h * 0.1, 18], [railY, 26]]) {
    const th = t * u;
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(0, y + th, w, 8 * u);
    g.fillStyle = '#3a2b1e';
    g.fillRect(0, y, w, th);
    g.fillStyle = '#4b3826';
    g.fillRect(0, y, w, 3 * u);
    g.fillStyle = '#20170f';
    g.fillRect(0, y + th - 3 * u, w, 3 * u);
    g.fillStyle = INK;
    g.fillRect(0, y - 1, w, 2);
    g.fillRect(0, y + th, w, 2);
    for (let x = pw / 2, k = 0; x < w; x += pw, k++) {
      g.fillStyle = '#16100b';
      g.beginPath();
      g.arc(x - 6 * u, y + th / 2, 2.2 * u, 0, TAU);
      g.arc(x + 6 * u, y + th / 2, 2.2 * u, 0, TAU);
      g.fill();
    }
  }
  // Under the rail the boards run darker (scuffed, kicked).
  g.fillStyle = 'rgba(8,6,4,.32)';
  g.fillRect(0, railY + 26 * u + 2, w, floorY - railY);
  // The ceiling's dark along the top.
  const top = g.createLinearGradient(0, 0, 0, h * 0.14);
  top.addColorStop(0, 'rgba(5,4,3,.85)');
  top.addColorStop(1, 'rgba(5,4,3,0)');
  g.fillStyle = top;
  g.fillRect(0, 0, w, h * 0.14);
}

// The floor: worn boards seen from above, running away from you, darker at the wall's foot (its contact shadow).
function paintFloor(g, w, h, L) {
  const { u, floorY } = L;
  g.fillStyle = '#211812';
  g.fillRect(0, floorY, w, h - floorY);
  const vx = w / 2;
  const vy = floorY - h * 0.9;
  g.strokeStyle = 'rgba(10,7,5,.75)';
  g.lineWidth = Math.max(1.5, 2 * u);
  for (let i = -24; i <= 24; i++) {
    const bx = vx + i * 120 * u;
    const t = (floorY - vy) / (h - vy);
    g.beginPath();
    g.moveTo(vx + (bx - vx) * t, floorY);
    g.lineTo(bx, h);
    g.stroke();
  }
  // Light lips on the boards' near edges, a few planks' ends across.
  g.fillStyle = 'rgba(255,222,170,.04)';
  g.fillRect(0, floorY + 3, w, 2 * u);
  for (let i = 0; i < 9; i++) {
    const y = floorY + (h - floorY) * (0.25 + hash(i, 2) * 0.7);
    const x = w * hash(i, 3);
    g.fillStyle = 'rgba(10,7,5,.6)';
    g.fillRect(x, y, 90 * u, 2);
  }
  const foot = g.createLinearGradient(0, floorY, 0, floorY + 40 * u);
  foot.addColorStop(0, 'rgba(0,0,0,.65)');
  foot.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = foot;
  g.fillRect(0, floorY, w, 40 * u);
  g.fillStyle = INK;
  g.fillRect(0, floorY - 1, w, 3);
}

// A torn fight poster, pinned: dim paper, an ink print of two fighters squaring up over a gold band, a torn foot. No words.
function paintPoster(g, x, y, pw, ph, rot, seed, u) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const torn = () => {
    g.moveTo(-pw / 2, 0);
    g.lineTo(pw / 2, 0);
    g.lineTo(pw / 2, ph * 0.86);
    for (let i = 8; i >= 0; i--) g.lineTo(-pw / 2 + (pw * i) / 8, ph * (0.86 + hash(seed, i) * 0.12));
    g.closePath();
  };
  // Its shadow on the boards: the same torn shape, a little down and right.
  g.save();
  g.translate(5 * u, 6 * u);
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  torn();
  g.fill();
  g.restore();
  inked(g, '#6e624b', torn, 2);
  g.save();
  g.beginPath();
  torn();
  g.clip();
  // An old stain down from the pin, the top band.
  g.fillStyle = 'rgba(40,30,18,.25)';
  g.fillRect(-pw * 0.1, 0, pw * 0.25, ph * 0.9);
  g.fillStyle = '#56492f';
  g.fillRect(-pw / 2, ph * 0.08, pw, ph * 0.05);
  g.fillStyle = '#9c7a2e';
  g.fillRect(-pw / 2, ph * 0.66, pw, ph * 0.07);
  // Two fighters squaring up in profile, all ink: round heads, a lean, the gun arm out at the other, legs apart.
  g.fillStyle = '#1e1710';
  g.strokeStyle = '#1e1710';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const cx = s * pw * 0.22;
    const hy = ph * 0.31;
    const hr = pw * 0.075;
    g.beginPath();
    g.arc(cx, hy, hr, 0, TAU);
    g.fill();
    // Body: a leaning wedge from the shoulders to the hips.
    g.beginPath();
    g.moveTo(cx - pw * 0.075, hy + hr * 0.9);
    g.lineTo(cx + pw * 0.075, hy + hr * 0.9);
    g.lineTo(cx + pw * 0.055 + s * -pw * 0.02, ph * 0.53);
    g.lineTo(cx - pw * 0.055 + s * -pw * 0.02, ph * 0.53);
    g.closePath();
    g.fill();
    // Legs apart, one forward.
    g.lineWidth = pw * 0.045;
    g.beginPath();
    g.moveTo(cx - pw * 0.03, ph * 0.52);
    g.lineTo(cx - s * pw * 0.07, ph * 0.64);
    g.moveTo(cx + pw * 0.03, ph * 0.52);
    g.lineTo(cx + s * pw * 0.06, ph * 0.64);
    g.stroke();
    // The gun arm out toward the other, the pistol at its end.
    g.lineWidth = pw * 0.035;
    g.beginPath();
    g.moveTo(cx, hy + hr * 1.5);
    g.lineTo(cx - s * pw * 0.14, hy + hr * 1.3);
    g.stroke();
    g.fillRect(Math.min(cx - s * pw * 0.14, cx - s * pw * 0.2), hy + hr * 0.95, pw * 0.06, pw * 0.03);
  }
  // A star between them over the band, the poster's mark.
  g.save();
  g.translate(0, ph * 0.2);
  g.fillStyle = '#9c7a2e';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? pw * 0.035 : pw * 0.08;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
  g.restore();
  // Folds and wear.
  g.strokeStyle = 'rgba(30,22,14,.35)';
  g.lineWidth = 1.5 * u;
  g.beginPath();
  g.moveTo(-pw / 2, ph * 0.5);
  g.lineTo(pw / 2, ph * 0.47);
  g.moveTo(pw * 0.05, 0);
  g.lineTo(-pw * 0.02, ph);
  g.stroke();
  g.restore();
  // The pin.
  g.fillStyle = '#5a5146';
  g.beginPath();
  g.arc(0, 8 * u, 4 * u, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

// The chalk tally board: a slate in a wood frame on a nail, four chalk columns, one per player's colour, tallies under each.
function paintBoard(g, x, y, bw, bh, u) {
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x + 6 * u, y + 8 * u, bw, bh);
  inked(g, '#3e2d1e', () => g.rect(x, y, bw, bh), 2.5);
  const f = 12 * u;
  inked(g, '#1a1c1d', () => g.rect(x + f, y + f, bw - f * 2, bh - f * 2), 1.5);
  // Old chalk wiped round, never quite gone.
  g.fillStyle = 'rgba(200,200,190,.05)';
  g.beginPath();
  g.ellipse(x + bw * 0.45, y + bh * 0.55, bw * 0.32, bh * 0.26, -0.2, 0, TAU);
  g.fill();
  const cols = ['#e5675c', '#6aa8e8', '#79c983', '#e8c564'];
  const cw = (bw - f * 2) / 4;
  g.lineCap = 'round';
  cols.forEach((col, i) => {
    const cx = x + f + cw * (i + 0.5);
    g.fillStyle = col;
    g.globalAlpha = 0.7;
    g.beginPath();
    g.arc(cx, y + f + 18 * u, 6 * u, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    // Tallies: groups of four struck through by a fifth.
    const n = [7, 4, 9, 2][i];
    g.strokeStyle = 'rgba(225,222,210,.55)';
    g.lineWidth = 2 * u;
    for (let t = 0; t < n; t++) {
      const grp = Math.floor(t / 5);
      const k = t % 5;
      const gx = cx - 12 * u + k * 6 * u;
      const gy = y + f + 40 * u + grp * 30 * u;
      g.beginPath();
      if (k < 4) {
        g.moveTo(gx + hash(t + i * 9, 1) * 2 * u, gy);
        g.lineTo(gx, gy + 20 * u);
      } else {
        g.moveTo(cx - 16 * u, gy + 16 * u);
        g.lineTo(cx + 12 * u, gy + 3 * u);
      }
      g.stroke();
    }
  });
  // Chalk dust on the frame's ledge, and the stub.
  g.fillStyle = 'rgba(225,222,210,.25)';
  g.fillRect(x + f, y + bh - f + 2, bw - f * 2, 3 * u);
  g.fillStyle = '#d8d3c4';
  g.fillRect(x + bw * 0.7, y + bh - f - 2 * u, 14 * u, 4 * u);
  g.fillStyle = '#2a2a2a';
  g.beginPath();
  g.arc(x + bw / 2, y - 8 * u, 3 * u, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.5 * u;
  g.beginPath();
  g.moveTo(x + bw * 0.2, y);
  g.lineTo(x + bw / 2, y - 8 * u);
  g.lineTo(x + bw * 0.8, y);
  g.stroke();
}

// A crate on the floor: top seen, front lit from above, the side its front carried round, a stencil, nails, its shadow.
function paintCrate(g, x, y, cw, ch, u, side = 1) {
  const d = 16 * u;
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.beginPath();
  g.ellipse(x + cw / 2 + side * d * 0.6, y + 4 * u, cw * 0.62, 10 * u, 0, 0, TAU);
  g.fill();
  const sx = side > 0 ? x + cw : x;
  inked(g, '#2a1e14', () => {
    g.moveTo(sx, y);
    g.lineTo(sx + side * d, y - d * 0.6);
    g.lineTo(sx + side * d, y - ch - d * 0.6);
    g.lineTo(sx, y - ch);
    g.closePath();
  }, 2);
  inked(g, '#4a3624', () => {
    g.moveTo(x, y - ch);
    g.lineTo(x + side * d, y - ch - d * 0.6);
    g.lineTo(x + cw + side * d, y - ch - d * 0.6);
    g.lineTo(x + cw, y - ch);
    g.closePath();
  }, 2);
  inked(g, '#3a2a1c', () => g.rect(x, y - ch, cw, ch), 2.5);
  g.strokeStyle = '#21170f';
  g.lineWidth = 2 * u;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(x + 2, y - (ch * i) / 4);
    g.lineTo(x + cw - 2, y - (ch * i) / 4);
    g.stroke();
  }
  // The frame's boards and the brace.
  g.strokeStyle = '#4d3926';
  g.lineWidth = 7 * u;
  g.strokeRect(x + 4 * u, y - ch + 4 * u, cw - 8 * u, ch - 8 * u);
  g.beginPath();
  g.moveTo(x + 6 * u, y - 6 * u);
  g.lineTo(x + cw - 6 * u, y - ch + 6 * u);
  g.stroke();
  g.strokeStyle = INK;
  g.lineWidth = 1.5;
  g.strokeRect(x + 7.5 * u, y - ch + 7.5 * u, cw - 15 * u, ch - 15 * u);
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x, y - 10 * u, cw, 10 * u);
}

// The light map: a cool dark everywhere; the lamp's cone down to the floor and its pool, warm; a little spill on the board and posters;
// the corners deeper. Low resolution, multiplied over the wall.
function paintLight(g, w, h, L) {
  const { u, lampX, floorY, shadeY } = L;
  g.fillStyle = 'rgb(70,64,74)';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  cone(g, '255,188,118', lampX, shadeY + 10 * u, 40 * u, floorY + 30 * u, w * 0.2, 0.75);
  glow(g, '255,180,110', lampX, shadeY + 120 * u, Math.max(w, h) * 0.42, 0.32);
  glow(g, '255,206,150', lampX, floorY + 18 * u, w * 0.18, 0.55);
  glow(g, '255,190,125', lampX, shadeY + 18 * u, 120 * u, 0.6);
  // The board and the posters catch the edge of it.
  glow(g, '255,186,120', w * 0.8, h * 0.36, 260 * u, 0.16);
  glow(g, '255,186,120', w * 0.17, h * 0.34, 260 * u, 0.14);
  g.globalCompositeOperation = 'source-over';
  // The corners and the ceiling fall away.
  const v = g.createRadialGradient(lampX, h * 0.45, Math.min(w, h) * 0.3, lampX, h * 0.45, Math.max(w, h) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}

// ---------- The live parts: the lamp, its beam, the dust ----------
let beamC = null;
function beamSprite() {
  if (beamC) return beamC;
  beamC = canvas(320, 200);
  const g = beamC.getContext('2d');
  cone(g, '255,206,150', 160, 0, 18, 200, 150, 1);
  g.globalCompositeOperation = 'destination-out';
  const lg = g.createLinearGradient(0, 0, 0, 200);
  lg.addColorStop(0, 'rgba(0,0,0,0)');
  lg.addColorStop(0.6, 'rgba(0,0,0,.45)');
  lg.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = lg;
  g.fillRect(0, 0, 320, 200);
  return beamC;
}
let haloC = null;
function haloSprite() {
  if (haloC) return haloC;
  haloC = canvas(128, 128);
  glow(haloC.getContext('2d'), '255,214,160', 64, 64, 64, 0.9);
  return haloC;
}

function drawLamp(g, L, swing, now, shade = '#1d3a28') {
  const { u, lampX, shadeY } = L;
  const rod = shadeY;
  const bx = lampX + Math.sin(swing) * rod * 0.3;
  const by = shadeY;
  // The cord, then the shade (enamel, dark green, as the War Room's), the bulb's lip.
  g.strokeStyle = INK;
  g.lineWidth = 3 * u;
  g.beginPath();
  g.moveTo(lampX, 0);
  g.lineTo(bx, by - 6 * u);
  g.stroke();
  g.strokeStyle = '#5a4a32';
  g.lineWidth = 1.2 * u;
  g.stroke();
  // The beam (adds light), live with the swing; dust turning in it.
  const len = L.floorY - by;
  g.save();
  g.translate(bx, by + 12 * u);
  g.rotate(-swing * 0.3);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.1;
  g.drawImage(beamSprite(), -160 * u * 1.8, 0, 320 * u * 1.8, len);
  g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    const s = (i * 0.6180339) % 1;
    const d = (s * len + now * (0.006 + s * 0.006) * u) % len;
    const mx = (((i * 0.7548776) % 1) - 0.5) * (20 + d * 0.7) + Math.sin(now / 1900 + i * 2.1) * 5 * u;
    g.fillStyle = `rgba(255,232,190,${(0.4 * Math.sin((d / len) * Math.PI)).toFixed(3)})`;
    g.fillRect(mx, d, 1.4 * u, 1.4 * u);
  }
  g.globalCompositeOperation = 'source-over';
  g.restore();
  g.save();
  g.translate(bx, by);
  g.rotate(-swing * 0.3);
  inked(g, '#5b4a30', () => g.rect(-5 * u, -8 * u, 10 * u, 8 * u), 1.5);
  inked(g, shade, () => {
    g.moveTo(-34 * u, 16 * u);
    g.quadraticCurveTo(-30 * u, -1 * u, -6 * u, -2 * u);
    g.lineTo(6 * u, -2 * u);
    g.quadraticCurveTo(30 * u, -1 * u, 34 * u, 16 * u);
    g.closePath();
  }, 2);
  g.fillStyle = 'rgba(180,230,200,.14)';
  g.fillRect(-20 * u, 2 * u, 7 * u, 9 * u);
  g.fillStyle = '#efe6d2';
  g.beginPath();
  g.ellipse(0, 16 * u, 33 * u, 3.4 * u, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,244,214,.95)';
  g.beginPath();
  g.ellipse(0, 17 * u, 11 * u, 4 * u, 0, 0, TAU);
  g.fill();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.55;
  g.drawImage(haloSprite(), -60 * u, -40 * u, 120 * u, 120 * u);
  g.restore();
}

// ---------- The Wire Room (Dec 13, Adrian: online's room, "same background but different"): the club's booking office next door.
// The same boards painted bottle green, wires slung along the ceiling, a switchboard with a cord in each player's colour, a wall phone
// and a pinned sheet of rooms, the crates; a brass lamp. Mine.
const GREEN = ['#2a3a30', '#304136', '#26352b', '#2d3d32'];

// Cables along the top on porcelain knobs, each sagging between them.
function paintWires(g, w, h, u) {
  const knobs = [];
  for (let x = w * 0.04; x < w; x += 430 * u) knobs.push(x);
  [[h * 0.028, 34], [h * 0.058, 50]].forEach(([y, sag], k) => {
    g.strokeStyle = INK;
    g.lineWidth = 5 * u;
    g.beginPath();
    g.moveTo(0, y + sag * u * 0.5);
    for (let i = 0; i < knobs.length; i++) {
      const x0 = knobs[i];
      const x1 = knobs[i + 1] ?? w + 120 * u;
      g.lineTo(x0, y);
      g.quadraticCurveTo((x0 + x1) / 2, y + sag * u * (0.8 + hash(i, k) * 0.5), x1, y);
    }
    g.stroke();
    // The wire's own face inside its ink edge, or it's lost on the dark boards.
    g.strokeStyle = '#6b5c45';
    g.lineWidth = 2 * u;
    g.stroke();
    for (const x of knobs) inked(g, '#8d8676', () => g.ellipse(x, y, 5 * u, 6 * u, 0, 0, TAU), 1.5);
  });
}

// The switchboard: a wood cabinet, a slate face of brass jacks with a lamp cap over each column, a shelf of plugs, four cords looped
// from jacks to the shelf in red, blue, green, yellow.
function paintSwitchboard(g, x, y, bw, bh, u) {
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x + 8 * u, y + 10 * u, bw, bh);
  inked(g, '#3a2a1c', () => g.rect(x, y, bw, bh), 2.5);
  const f = 14 * u;
  const fh = bh * 0.68;
  inked(g, '#141616', () => g.rect(x + f, y + f, bw - f * 2, fh), 1.5);
  const cols = 8;
  const rows = 5;
  const cw = (bw - f * 2) / cols;
  const rh = (fh - 20 * u) / rows;
  const jack = (c, r) => [x + f + cw * (c + 0.5), y + f + 20 * u + rh * (r + 0.5)];
  for (let c = 0; c < cols; c++) {
    const [lx] = jack(c, 0);
    g.fillStyle = hash(c, 4) > 0.7 ? '#c9a24a' : '#3a3428';
    g.beginPath();
    g.arc(lx, y + f + 10 * u, 3.5 * u, 0, TAU);
    g.fill();
    for (let r = 0; r < rows; r++) {
      const [jx, jy] = jack(c, r);
      g.fillStyle = '#7a6538';
      g.beginPath();
      g.arc(jx, jy, 5 * u, 0, TAU);
      g.fill();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(jx, jy, 2.2 * u, 0, TAU);
      g.fill();
    }
  }
  // The shelf and its row of plugs standing up.
  const sy = y + f + fh + 8 * u;
  inked(g, '#4a3624', () => g.rect(x - 6 * u, sy, bw + 12 * u, 14 * u), 2);
  for (let i = 0; i < 10; i++) {
    const px = x + f + ((bw - f * 2) * (i + 0.5)) / 10;
    inked(g, '#2a2620', () => g.rect(px - 3 * u, sy - 12 * u, 6 * u, 12 * u), 1.2);
  }
  // The cabinet's lower door.
  inked(g, '#30231a', () => g.rect(x + f, sy + 22 * u, bw - f * 2, y + bh - sy - 22 * u - f), 1.5);
  // Four cords in the players' colours, each from a jack down in a loop to the shelf.
  ['#b8473d', '#3f78b5', '#4a9656', '#c49a3b'].forEach((col, i) => {
    const [jx, jy] = jack(1 + i * 2, 1 + (i % 3));
    const px = x + f + ((bw - f * 2) * (i * 2 + 1.5)) / 10;
    g.strokeStyle = INK;
    g.lineWidth = 5 * u;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(jx, jy);
    g.bezierCurveTo(jx + (i - 1.5) * 18 * u, sy + 60 * u, px - 10 * u, sy + 70 * u, px, sy - 10 * u);
    g.stroke();
    g.strokeStyle = col;
    g.lineWidth = 2.6 * u;
    g.stroke();
  });
}

// A wall telephone: an oak box, two bells on top, the horn out of the front, the receiver hung on its hook by the side.
function paintPhone(g, x, y, u) {
  const bw = 70 * u;
  const bh = 120 * u;
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x + 6 * u, y + 8 * u, bw, bh);
  inked(g, '#4a3524', () => g.rect(x, y, bw, bh), 2);
  inked(g, '#3b2a1d', () => g.rect(x + 8 * u, y + 44 * u, bw - 16 * u, bh - 54 * u), 1.5);
  for (const s of [-1, 1]) inked(g, '#8a7444', () => g.arc(x + bw / 2 + s * 15 * u, y + 18 * u, 11 * u, 0, TAU), 1.5);
  inked(g, '#1e1a15', () => {
    g.moveTo(x + bw / 2 - 5 * u, y + 52 * u);
    g.lineTo(x + bw / 2 + 5 * u, y + 52 * u);
    g.lineTo(x + bw / 2 + 14 * u, y + 76 * u);
    g.lineTo(x + bw / 2 - 14 * u, y + 76 * u);
    g.closePath();
  }, 1.5);
  // The receiver on the left, its cord looping down and back up into the box.
  inked(g, '#1e1a15', () => g.rect(x - 16 * u, y + 30 * u, 10 * u, 46 * u), 1.5);
  g.strokeStyle = INK;
  g.lineWidth = 2 * u;
  g.beginPath();
  g.moveTo(x - 11 * u, y + 76 * u);
  g.quadraticCurveTo(x - 20 * u, y + 140 * u, x + 4 * u, y + 100 * u);
  g.stroke();
}

// A sheet pinned to the boards: the night's rooms, a column of short ruled lines, a few struck through. No words.
function paintSheet(g, x, y, sw, sh, rot, u) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,.4)';
  g.fillRect(-sw / 2 + 5 * u, 6 * u, sw, sh);
  inked(g, '#6e6553', () => g.rect(-sw / 2, 0, sw, sh), 2);
  for (let i = 0; i < 9; i++) {
    const ly = sh * 0.14 + i * sh * 0.085;
    const lw = sw * (0.45 + hash(i, 6) * 0.35);
    g.fillStyle = 'rgba(30,24,16,.55)';
    g.fillRect(-sw / 2 + sw * 0.12, ly, lw, 2.4 * u);
    if (hash(i, 8) > 0.6) {
      g.fillStyle = 'rgba(120,30,24,.6)';
      g.fillRect(-sw / 2 + sw * 0.08, ly + 0.5 * u, lw + sw * 0.08, 1.6 * u);
    }
  }
  g.fillStyle = '#5a5146';
  g.beginPath();
  g.arc(0, 8 * u, 4 * u, 0, TAU);
  g.fill();
  g.restore();
}

// ---------- The training hall (Dec 13, Adrian: Practice's, "subtle ... looks like a practice hub, training hub"): a plaster wall over
// a plank dado, two high night windows whose light falls in soft shafts, a ring target each side of the title, a bench with a practice
// rifle and two straw dummies on the floor, canvas mats. Low contrast and cool so the panels stand off it. Mine.
function paintHallWall(g, w, h, L) {
  const { u, floorY, railY } = L;
  g.fillStyle = '#403c35';
  g.fillRect(0, 0, w, floorY);
  // The plaster: big soft patches, a few hairline cracks.
  for (let i = 0; i < 14; i++) {
    glow(g, hash(i, 1) > 0.5 ? '255,240,210' : '0,0,0', w * hash(i, 2), railY * hash(i, 3), (160 + 220 * hash(i, 4)) * u, hash(i, 1) > 0.5 ? 0.05 : 0.12);
  }
  g.strokeStyle = 'rgba(20,16,12,.35)';
  g.lineWidth = 1.2 * u;
  for (let i = 0; i < 4; i++) {
    let cx = w * hash(i, 7);
    let cy = railY * (0.3 + hash(i, 8) * 0.5);
    g.beginPath();
    g.moveTo(cx, cy);
    for (let k = 0; k < 5; k++) g.lineTo((cx += (hash(i, k) - 0.5) * 30 * u), (cy += 14 * u));
    g.stroke();
  }
  // The dado: upright boards under a capping rail, a dull ochre line along the cap.
  const pw = Math.max(28, 52 * u);
  for (let x = 0, k = 0; x < w; x += pw, k++) {
    g.fillStyle = ['#2c231a', '#30261c', '#2a2119'][k % 3];
    g.fillRect(x, railY, pw - 2, floorY - railY);
    g.fillStyle = '#140f0b';
    g.fillRect(x + pw - 2, railY, 2, floorY - railY);
  }
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(0, railY + 20 * u, w, 10 * u);
  inked(g, '#3d2f21', () => g.rect(-4, railY, w + 8, 20 * u), 2);
  g.fillStyle = '#6b5526';
  g.fillRect(0, railY + 4 * u, w, 3 * u);
  const top = g.createLinearGradient(0, 0, 0, h * 0.14);
  top.addColorStop(0, 'rgba(5,4,3,.7)');
  top.addColorStop(1, 'rgba(5,4,3,0)');
  g.fillStyle = top;
  g.fillRect(0, 0, w, h * 0.14);
}

// A high window: a deep stone reveal, navy night in small panes, a sill.
function paintWindow(g, x, y, ww, wh, u) {
  inked(g, '#2c2924', () => g.rect(x - 10 * u, y - 10 * u, ww + 20 * u, wh + 22 * u), 2);
  inked(g, '#161c28', () => g.rect(x, y, ww, wh), 2);
  g.fillStyle = 'rgba(150,175,215,.05)';
  g.fillRect(x, y, ww * 0.45, wh);
  g.strokeStyle = '#1a1611';
  g.lineWidth = 4 * u;
  g.beginPath();
  for (let i = 1; i < 3; i++) g.moveTo(x + (ww * i) / 3, y), g.lineTo(x + (ww * i) / 3, y + wh);
  g.moveTo(x, y + wh / 2);
  g.lineTo(x + ww, y + wh / 2);
  g.stroke();
  inked(g, '#3a352d', () => g.rect(x - 14 * u, y + wh + 6 * u, ww + 28 * u, 8 * u), 1.5);
}

// A straw ring target on the wall: rings in dull cream and old red, a few holes.
function paintTarget(g, x, y, r, u) {
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.beginPath();
  g.arc(x + 5 * u, y + 7 * u, r, 0, TAU);
  g.fill();
  ['#6f6450', '#5a2a22', '#6f6450', '#5a2a22', '#7d6f55'].forEach((col, i) => inked(g, col, () => g.arc(x, y, r * (1 - i * 0.19), 0, TAU), i ? 1.2 : 2));
  g.fillStyle = INK;
  for (let i = 0; i < 6; i++) {
    const a = hash(i, 3) * TAU;
    const d = r * 0.7 * hash(i, 4);
    g.beginPath();
    g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8 * u, 0, TAU);
    g.fill();
  }
}

// A straw dummy on a post: a sack body bound with rope, a round sack head, a crossbar for arms, a stand.
function paintDummy(g, x, floor, u) {
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.beginPath();
  g.ellipse(x, floor, 46 * u, 9 * u, 0, 0, TAU);
  g.fill();
  inked(g, '#2e2419', () => g.rect(x - 34 * u, floor - 10 * u, 68 * u, 10 * u), 1.5);
  inked(g, '#3a2c1e', () => g.rect(x - 4 * u, floor - 150 * u, 8 * u, 140 * u), 1.5);
  inked(g, '#3a2c1e', () => g.rect(x - 44 * u, floor - 132 * u, 88 * u, 8 * u), 1.5);
  inked(g, '#5e5038', () => g.roundRect(x - 24 * u, floor - 140 * u, 48 * u, 74 * u, 12 * u), 2);
  inked(g, '#5e5038', () => g.arc(x, floor - 160 * u, 18 * u, 0, TAU), 2);
  g.strokeStyle = '#2a2116';
  g.lineWidth = 2.5 * u;
  for (const dy of [-122, -92]) {
    g.beginPath();
    g.moveTo(x - 24 * u, floor + dy * u);
    g.lineTo(x + 24 * u, floor + (dy + 4) * u);
    g.stroke();
  }
  // The mark painted on its chest, the sack's tie at the neck.
  g.strokeStyle = '#7a3a2e';
  g.lineWidth = 3 * u;
  g.beginPath();
  g.arc(x, floor - 106 * u, 10 * u, 0, TAU);
  g.stroke();
  g.fillStyle = '#7a3a2e';
  g.beginPath();
  g.arc(x, floor - 106 * u, 3 * u, 0, TAU);
  g.fill();
  inked(g, '#3d321f', () => g.rect(x - 9 * u, floor - 145 * u, 18 * u, 5 * u), 1.2);
}

// The floor: dark boards with one long canvas mat laid on them, its edge stitched.
function paintHallFloor(g, w, h, L) {
  paintFloor(g, w, h, L);
  const { u, floorY } = L;
  for (const [x0, x1] of [[0.2, 0.8]]) {
    const y0 = floorY + 10 * u;
    inked(g, '#2b302a', () => {
      g.moveTo(w * x0 + 20 * u, y0);
      g.lineTo(w * x1 - 20 * u, y0);
      g.lineTo(w * x1 + 30 * u, h + 4);
      g.lineTo(w * x0 - 30 * u, h + 4);
      g.closePath();
    }, 2);
    g.setLineDash([6 * u, 6 * u]);
    g.strokeStyle = 'rgba(200,190,160,.12)';
    g.lineWidth = 1.5 * u;
    g.beginPath();
    g.moveTo(w * x0 - 16 * u, h);
    g.lineTo(w * x0 + 30 * u, y0 + 9 * u);
    g.lineTo(w * x1 - 30 * u, y0 + 9 * u);
    g.lineTo(w * x1 + 16 * u, h);
    g.stroke();
    g.setLineDash([]);
  }
}

// A bench under the middle: a practice rifle laid on it, sandbags at its foot.
function paintBench(g, x, floor, u) {
  const bw = 260 * u;
  g.fillStyle = 'rgba(0,0,0,.5)';
  g.beginPath();
  g.ellipse(x, floor, bw * 0.6, 10 * u, 0, 0, TAU);
  g.fill();
  for (const s of [-1, 1]) inked(g, '#2e2419', () => g.rect(x + s * bw * 0.4 - 5 * u, floor - 44 * u, 10 * u, 44 * u), 1.5);
  inked(g, '#4a3826', () => g.rect(x - bw / 2, floor - 54 * u, bw, 12 * u), 2);
  {
    const rx = x - 30 * u;
    const ry = floor - 62 * u;
    // A rifle on its side: the barrel, then the stock from a thin fore-end back to a deep butt, the trigger guard.
    inked(g, '#2c2a27', () => g.rect(rx + 10 * u, ry - 7 * u, 78 * u, 4 * u), 1.2);
    inked(g, '#543c25', () => {
      g.moveTo(rx + 56 * u, ry - 5 * u);
      g.lineTo(rx - 24 * u, ry - 8 * u);
      g.lineTo(rx - 76 * u, ry - 6 * u);
      g.lineTo(rx - 78 * u, ry + 8 * u);
      g.lineTo(rx - 30 * u, ry);
      g.lineTo(rx + 56 * u, ry);
      g.closePath();
    }, 1.5);
    g.beginPath();
    g.arc(rx - 14 * u, ry + 1 * u, 4 * u, 0, Math.PI);
    g.stroke();
  }
  // A box of rounds by the muzzle, two sandbags at the bench's foot.
  inked(g, '#4a3a22', () => g.rect(x + 78 * u, floor - 74 * u, 34 * u, 20 * u), 1.5);
  g.fillStyle = '#8a7444';
  g.fillRect(x + 80 * u, floor - 66 * u, 30 * u, 3 * u);
  for (const [bx, by] of [[0.62, 0], [0.58, -22]]) {
    const cx = x + bw * bx;
    const cy = floor + by * u;
    inked(g, '#4e4434', () => {
      g.moveTo(cx - 36 * u, cy - 4 * u);
      g.quadraticCurveTo(cx - 38 * u, cy - 24 * u, cx - 14 * u, cy - 23 * u);
      g.quadraticCurveTo(cx + 10 * u, cy - 27 * u, cx + 34 * u, cy - 21 * u);
      g.quadraticCurveTo(cx + 42 * u, cy - 10 * u, cx + 33 * u, cy);
      g.lineTo(cx - 28 * u, cy);
      g.closePath();
    }, 2);
    g.strokeStyle = 'rgba(20,16,10,.5)';
    g.lineWidth = 1.5 * u;
    g.beginPath();
    g.moveTo(cx + 24 * u, cy - 21 * u);
    g.quadraticCurveTo(cx + 18 * u, cy - 10 * u, cx + 24 * u, cy - 1 * u);
    g.stroke();
  }
}

// The hall's light: a cool low dark; each window's moonlight in a slanting shaft to the floor; a little warmth low in the middle.
function paintHallLight(g, w, h, L, wins) {
  const { u, floorY } = L;
  g.fillStyle = 'rgb(128,130,138)';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, ww] of wins) {
    // Three passes, each a little wider: a soft edge.
    g.fillStyle = 'rgba(120,140,175,.055)';
    for (const e of [0, 9 * u, 18 * u]) {
      g.beginPath();
      g.moveTo(x + e * 0.3, y);
      g.lineTo(x + ww - e * 0.3, y);
      g.lineTo(x + ww + 220 * u + e, floorY + 40 * u);
      g.lineTo(x + 140 * u - e, floorY + 40 * u);
      g.closePath();
      g.fill();
    }
    glow(g, '150,170,210', x + ww / 2, y + 60 * u, 200 * u, 0.18);
  }
  glow(g, '255,200,140', w / 2, floorY, w * 0.3, 0.22);
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.45, Math.max(w, h) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}

// Dust turning slowly in the windows' shafts: the hall's only live part.
function drawMotes(g, L, wins, now) {
  const { u, floorY } = L;
  for (const [x, y, ww] of wins) {
    for (let i = 0; i < 18; i++) {
      const s = (i * 0.6180339 + x) % 1;
      const len = floorY - y;
      const d = (s * len + now * (0.004 + s * 0.004) * u) % len;
      const mx = x + ww * ((i * 0.7548776) % 1) + (d / len) * 180 * u + Math.sin(now / 2300 + i) * 4 * u;
      g.fillStyle = `rgba(200,215,240,${(0.22 * Math.sin((d / len) * Math.PI)).toFixed(3)})`;
      g.fillRect(mx, y + d, 1.4 * u, 1.4 * u);
    }
  }
}

// ---------- One canvas wearing it ----------
// `create(c, kind)` gives { draw(now) }: the bake is redone only when the canvas's size changes; each draw is the bake plus the live
// part (the lamp, or the hall's dust). kind: 'back' (PvP's Back Room), 'wire' (an online room), 'hall' (Practice).
export function createBackRoom(c, kind = 'back') {
  let wins = [];
  let bake = null;
  let key = '';
  let L = null;
  function rebake() {
    const r = c.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    const k = `${w}x${h}`;
    if (k === key) return true;
    key = k;
    Object.assign(c, { width: w, height: h });
    L = layout(w, h);
    bake = canvas(w, h);
    const g = bake.getContext('2d');
    const u = L.u;
    const lc = canvas(w / 2, h / 2);
    const lg = lc.getContext('2d');
    lg.scale(0.5, 0.5);
    if (kind === 'hall') {
      // The windows flank the title; the targets stand outside them.
      const ww = 110 * u;
      const wh = 92 * u;
      wins = [[w * 0.31 - ww / 2, h * 0.03, ww], [w * 0.69 - ww / 2, h * 0.03, ww]];
      paintHallWall(g, w, h, L);
      paintHallFloor(g, w, h, L);
      for (const [x, y] of wins) paintWindow(g, x, y, ww, wh, u);
      paintTarget(g, w * 0.13, h * 0.088, 46 * u, u);
      paintTarget(g, w * 0.87, h * 0.088, 46 * u, u);
      paintDummy(g, w * 0.3, L.floorY + 30 * u, u);
      paintDummy(g, w * 0.7, L.floorY + 34 * u, u);
      paintBench(g, w * 0.5, L.floorY + 40 * u, u);
      paintHallLight(lg, w, h, L, wins.map(([x, y]) => [x, y, ww]));
    } else {
      paintWall(g, w, h, L, kind === 'wire' ? GREEN : BROWN);
      paintFloor(g, w, h, L);
      if (kind === 'wire') {
        // Wires along the top, the phone and the night's sheet left, the switchboard right, crates at the wall's foot.
        paintWires(g, w, h, u);
        paintPhone(g, w * 0.1, h * 0.2, u);
        paintSheet(g, w * 0.21, h * 0.19, 130 * u, 180 * u, 0.04, u);
        paintSwitchboard(g, w * 0.7, h * 0.14, 300 * u, 260 * u, u);
        paintCrate(g, w * 0.05, L.floorY + 28 * u, 110 * u, 90 * u, u, 1);
        paintCrate(g, w * 0.84, L.floorY + 26 * u, 140 * u, 108 * u, u, -1);
        paintCrate(g, w * 0.92, L.floorY + 32 * u, 80 * u, 64 * u, u, -1);
      } else {
        // Posters left, the board right, crates at the wall's foot.
        paintPoster(g, w * 0.12, h * 0.17, 150 * u, 210 * u, -0.05, 3, u);
        paintPoster(g, w * 0.235, h * 0.22, 120 * u, 170 * u, 0.06, 7, u);
        paintBoard(g, w * 0.72, h * 0.16, 250 * u, 190 * u, u);
        paintCrate(g, w * 0.03, L.floorY + 26 * u, 130 * u, 110 * u, u, 1);
        paintCrate(g, w * 0.11, L.floorY + 30 * u, 90 * u, 70 * u, u, 1);
        paintCrate(g, w * 0.86, L.floorY + 28 * u, 120 * u, 96 * u, u, -1);
      }
      paintLight(lg, w, h, L);
    }
    g.globalCompositeOperation = 'multiply';
    g.drawImage(lc, 0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    return true;
  }
  return {
    draw(now = performance.now()) {
      if (!rebake()) return;
      const g = c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(bake, 0, 0);
      if (kind === 'hall') drawMotes(g, L, wins, now);
      else drawLamp(g, L, Math.sin(now / 1900) * 0.04, now, kind === 'wire' ? '#6a5222' : undefined);
    },
  };
}

// Keep a canvas's Back Room moving while it's on screen (about 30 frames a second: the lamp's sway is slow), and stop when it's not.
export function runBackRoom(c, kind) {
  const room = createBackRoom(c, kind);
  let raf = 0;
  let last = 0;
  const loop = (now) => {
    raf = 0;
    if (!c.isConnected || !c.getClientRects().length) return;
    if (now - last > 32) {
      last = now;
      room.draw(now);
    }
    raf = requestAnimationFrame(loop);
  };
  return {
    start() {
      if (!raf) raf = requestAnimationFrame(loop);
    },
  };
}
