// Harry's shark (Dec 4, Adrian: "a shark, a reason for sniper to come up and a reason for rods to pull the waters low, and a reason not to
// fall on the water during battle"; his pick: Rods' pet, kept behind a gate in the culvert, back in the sump under the floors for the fight).
// Painted like the heroes: ink outline, flat shaded fills, no texture. Mine, unseen: the whole look. A big grey-black bull of a fish, old and
// scarred: a torn first dorsal with Rods' brass ring through it (the one warm thing on it), rake scars, a bite out of its tail, old hooks
// rusting in the corner of its jaw with their lines trailing, a pale belly, one milky eye that throws the light back gold.
// Drawn from a path every frame (no gradients made, no filters): drawShark for the whole fish, drawFin for the fin on the surface.

const INK = '#0b0a0a';
const BACK = '#30393d';
const BACK_D = '#1f2629';
const FLANK = '#48545b';
const BELLY = '#b4baaf';
const BELLY_D = '#868d86';
const SCAR = 'rgba(214,220,212,.55)';
const GUM = '#5a1e1e';
const THROAT = '#140707';
const TOOTH = '#e8e2cc';
const RUST = '#7a4a2c';
const BRASS = '#c9a24a';
const TAU = Math.PI * 2;

// The outline in its own units (1 = nose to tail fork), nose to the right at +0.5, its middle line at 0. `sw` the tail's sweep (-1..1),
// `jaw` how far the lower jaw has dropped (0..1).
function bodyPath(g, sw, jaw) {
  const tl = 0.55 + 0.45 * Math.cos(sw * 1.3);
  const ty = sw * 0.02;
  const ja = jaw * 0.8;
  // The lower jaw's hinge, and where its tip goes as it drops.
  const hx = 0.24;
  const hy = 0.062;
  const rot = (x, y) => {
    const dx = x - hx;
    const dy = y - hy;
    return [hx + dx * Math.cos(ja) - dy * Math.sin(ja), hy + dx * Math.sin(ja) + dy * Math.cos(ja)];
  };
  g.beginPath();
  g.moveTo(0.5, 0.004);
  g.bezierCurveTo(0.49, -0.04, 0.44, -0.075, 0.33, -0.098);
  g.bezierCurveTo(0.2, -0.122, 0.04, -0.13, -0.12, -0.105);
  g.bezierCurveTo(-0.24, -0.085, -0.31, -0.045, -0.36, -0.024 + ty);
  // The tail: upper lobe out and back, the fork, the lower lobe (a bite out of its trailing edge).
  g.lineTo(-0.36 - 0.17 * tl, -0.2 + ty * 2);
  g.lineTo(-0.36 - 0.12 * tl, -0.11 + ty * 1.5);
  g.lineTo(-0.36 - 0.135 * tl, -0.085 + ty * 1.4);
  g.lineTo(-0.36 - 0.085 * tl, -0.012 + ty);
  g.lineTo(-0.36 - 0.13 * tl, 0.1 + ty);
  g.lineTo(-0.36 - 0.03 * tl, 0.02 + ty);
  g.bezierCurveTo(-0.3, 0.05, -0.2, 0.08, -0.05, 0.1);
  g.bezierCurveTo(0.08, 0.108, 0.2, 0.085, hx, hy);
  // The lower jaw, dropped about its hinge.
  const j1 = rot(0.36, 0.05);
  const j2 = rot(0.44, 0.034);
  g.quadraticCurveTo(...rot(0.32, 0.066), ...j1);
  g.quadraticCurveTo(...rot(0.41, 0.045), ...j2);
  if (jaw > 0.02) {
    // The mouth: back along the upper jaw's underside to the nose.
    g.lineTo(0.43, 0.03);
    g.quadraticCurveTo(0.48, 0.028, 0.5, 0.004);
  } else g.quadraticCurveTo(0.48, 0.03, 0.5, 0.004);
  g.closePath();
  return { rot, tl, ty };
}

// Its fins: [path builder, fill]. The first dorsal torn at its tip, the pectoral long and swept back.
function fins(g, sw, lw, over = null) {
  const tl = 0.55 + 0.45 * Math.cos(sw * 1.3);
  const fin = (pts, fill) => {
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 6) g.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]);
    g.closePath();
    g.fillStyle = over ?? fill;
    g.fill();
    if (over) return;
    g.lineWidth = lw;
    g.strokeStyle = INK;
    g.stroke();
  };
  // Pectoral (behind the body on the far side first, darker), then the near one.
  fin([0.17, 0.07, 0.12, 0.13, 0.06, 0.19, -0.02, 0.23, 0.02, 0.16, 0.06, 0.11, 0.09, 0.085], BACK_D);
  // Second dorsal, pelvic, anal: small.
  fin([-0.24, -0.086, -0.26, -0.11, -0.28, -0.13, -0.3, -0.135, -0.29, -0.1, -0.29, -0.08, -0.28, -0.065], BACK);
  fin([-0.12, 0.096, -0.14, 0.12, -0.17, 0.14, -0.19, 0.145, -0.18, 0.12, -0.18, 0.1, -0.17, 0.088], BACK_D);
  fin([-0.25, 0.07, -0.27, 0.09, -0.29, 0.1, -0.3, 0.1, -0.295, 0.08, -0.29, 0.065, -0.28, 0.058], BACK_D);
  // The first dorsal, its tip torn off ragged.
  g.beginPath();
  g.moveTo(0.09, -0.124);
  g.bezierCurveTo(0.07, -0.18, 0.03, -0.25, -0.02, -0.285);
  g.lineTo(-0.035, -0.27);
  g.lineTo(-0.03, -0.258);
  g.lineTo(-0.05, -0.262);
  g.bezierCurveTo(-0.055, -0.2, -0.06, -0.15, -0.09, -0.112);
  g.closePath();
  g.fillStyle = over ?? BACK;
  g.fill();
  if (over) return tl;
  g.lineWidth = lw;
  g.strokeStyle = INK;
  g.stroke();
  return tl;
}

// x, y: its middle; s: its length in px; dir: 1 nose right, -1 left; a: its pitch; t: ms (the tail's beat); opts:
//   jaw 0..1 (open), turn 0..1 (its side squeezed as it turns in depth), lit 0..1 (a lamp on its flank), shine 0..1 (its eye throwing light
//   back), fog [rgb, a] (the water between it and you, laid over it), beat (tail speed, default 1).
export function drawShark(g, x, y, s, dir, a, t, o = {}) {
  const jaw = o.jaw ?? 0;
  const beat = o.beat ?? 1;
  const sw = Math.sin((t / 1000) * 5.2 * beat);
  const squeeze = 1 - 0.82 * (o.turn ?? 0);
  const lw = 2.1 / s;
  g.save();
  g.translate(x, y);
  g.rotate(a * dir);
  g.scale(s * dir * squeeze, s * 1.14);
  // The whole fish rolls a little with its stroke.
  g.translate(0, sw * 0.004);
  const { rot } = bodyPath(g, sw, jaw);
  // Its far fins first, then the body over them.
  g.save();
  g.globalAlpha *= 0.85;
  g.fillStyle = BACK_D;
  g.beginPath();
  g.moveTo(0.14, 0.07);
  g.quadraticCurveTo(0.05, 0.16, 0.02, 0.2);
  g.quadraticCurveTo(0.08, 0.12, 0.1, 0.08);
  g.fill();
  g.restore();
  // The mouth's inside, the teeth, under the body's edge.
  if (jaw > 0.02) {
    g.save();
    bodyPath(g, sw, jaw);
    g.clip();
    g.fillStyle = THROAT;
    g.beginPath();
    g.moveTo(0.49, 0.02);
    g.lineTo(...rot(0.45, 0.034));
    g.lineTo(...rot(0.27, 0.064));
    g.lineTo(0.2, 0.05);
    g.lineTo(0.28, 0.026);
    g.closePath();
    g.fill();
    g.fillStyle = GUM;
    g.beginPath();
    g.moveTo(0.48, 0.022);
    g.lineTo(0.28, 0.03);
    g.lineTo(0.28, 0.046);
    g.lineTo(0.47, 0.036);
    g.fill();
    g.beginPath();
    g.moveTo(...rot(0.44, 0.03));
    g.lineTo(...rot(0.28, 0.056));
    g.lineTo(...rot(0.28, 0.042));
    g.lineTo(...rot(0.44, 0.018));
    g.fill();
    g.restore();
  }
  bodyPath(g, sw, jaw);
  g.fillStyle = FLANK;
  g.fill();
  g.save();
  g.clip();
  // Dark back, lighter flank, pale belly: the line between them ragged, as they are.
  g.fillStyle = BACK;
  g.beginPath();
  g.moveTo(0.52, -0.3);
  g.lineTo(0.52, -0.01);
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const xx = 0.5 - u * 1.05;
    g.lineTo(xx, -0.035 + Math.sin(u * 23) * 0.006 + u * 0.01);
  }
  g.lineTo(-0.6, -0.3);
  g.closePath();
  g.fill();
  g.fillStyle = BACK_D;
  g.beginPath();
  g.moveTo(0.4, -0.3);
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    g.lineTo(0.4 - u * 0.95, -0.085 + Math.sin(u * 9) * 0.008 + u * 0.03);
  }
  g.lineTo(-0.6, -0.3);
  g.closePath();
  g.fill();
  g.fillStyle = BELLY;
  g.beginPath();
  g.moveTo(0.46, 0.2);
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const xx = 0.46 - u * 0.86;
    g.lineTo(xx, 0.038 - u * 0.012 + Math.sin(u * 31 + 1) * 0.007);
  }
  g.lineTo(-0.4, 0.2);
  g.closePath();
  g.fill();
  g.fillStyle = BELLY_D;
  g.beginPath();
  g.moveTo(0.4, 0.2);
  for (let i = 0; i <= 10; i++) g.lineTo(0.4 - (i / 10) * 0.8, 0.075 - (i / 10) * 0.02);
  g.lineTo(-0.4, 0.2);
  g.closePath();
  g.fill();
  // Rake scars across the flank, a pale old bite on the back.
  g.strokeStyle = SCAR;
  g.lineWidth = 1.3 / s;
  g.beginPath();
  for (const [x0, y0] of [[0.02, -0.07], [-0.02, -0.06], [-0.06, -0.05]]) {
    g.moveTo(x0, y0);
    g.quadraticCurveTo(x0 - 0.02, y0 + 0.04, x0 - 0.05, y0 + 0.07);
  }
  g.moveTo(0.22, -0.085);
  g.lineTo(0.17, -0.05);
  g.stroke();
  g.beginPath();
  g.arc(-0.17, -0.1, 0.03, 0.2, Math.PI - 0.2);
  g.stroke();
  // Gill slits: five, curved, dark with a lit lip.
  for (let i = 0; i < 5; i++) {
    const gx = 0.215 - i * 0.022;
    g.strokeStyle = INK;
    g.lineWidth = 1.6 / s;
    g.beginPath();
    g.moveTo(gx + 0.004, -0.045);
    g.quadraticCurveTo(gx - 0.012, 0.005, gx - 0.002, 0.055);
    g.stroke();
    g.strokeStyle = 'rgba(150,164,166,.5)';
    g.lineWidth = 0.8 / s;
    g.beginPath();
    g.moveTo(gx + 0.009, -0.04);
    g.quadraticCurveTo(gx - 0.006, 0.005, gx + 0.004, 0.05);
    g.stroke();
  }
  g.restore();
  bodyPath(g, sw, jaw);
  g.lineWidth = lw;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
  fins(g, sw, lw);
  // The brass ring through its dorsal: Rods' mark on it.
  g.strokeStyle = INK;
  g.lineWidth = 3.4 / s;
  g.beginPath();
  g.arc(-0.035, -0.17, 0.018, 0, TAU);
  g.stroke();
  g.strokeStyle = BRASS;
  g.lineWidth = 1.6 / s;
  g.stroke();
  // Teeth: a row down from the upper jaw, a row up from the lower, ragged.
  if (jaw > 0.02) {
    g.fillStyle = TOOTH;
    g.strokeStyle = INK;
    g.lineWidth = 0.9 / s;
    for (let i = 0; i < 9; i++) {
      const tx = 0.465 - i * 0.021;
      const ty = 0.032 + i * 0.002;
      const h = 0.034 - (i % 3) * 0.008 - i * 0.0012;
      g.beginPath();
      g.moveTo(tx - 0.008, ty);
      g.lineTo(tx - 0.002, ty + h);
      g.lineTo(tx + 0.006, ty);
      g.closePath();
      g.fill();
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const u = 0.43 - i * 0.021;
      const [bx, by] = rot(u, 0.026 + i * 0.004);
      const h = 0.03 - ((i + 1) % 3) * 0.008 - i * 0.001;
      g.beginPath();
      g.moveTo(bx - 0.008, by);
      g.lineTo(bx - 0.002, by - h);
      g.lineTo(bx + 0.006, by);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  // Shut, a few lower teeth still stand out past the lip, under the snout: it never quite closes.
  if (jaw <= 0.02) {
    g.strokeStyle = INK;
    g.lineWidth = 1.4 / s;
    g.beginPath();
    g.moveTo(0.455, 0.03);
    g.quadraticCurveTo(0.38, 0.05, 0.285, 0.058);
    g.stroke();
    g.fillStyle = TOOTH;
    g.lineWidth = 0.8 / s;
    for (const [tx, h] of [[0.43, 0.016], [0.405, 0.022], [0.378, 0.013], [0.35, 0.019], [0.322, 0.011]]) {
      const ty = 0.03 + (0.455 - tx) * 0.16;
      g.beginPath();
      g.moveTo(tx - 0.006, ty + 0.004);
      g.lineTo(tx - 0.001, ty - h * 0.55);
      g.lineTo(tx + 0.005, ty + 0.004);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  // Old hooks rusting in the corner of its jaw, their cut lines trailing back.
  for (const [hx, hy, la] of [[0.29, 0.06, 0.4], [0.31, 0.052, -0.2]]) {
    const [px, py] = rot(hx, hy);
    g.strokeStyle = 'rgba(220,214,196,.45)';
    g.lineWidth = 0.8 / s;
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo(px - 0.05, py + 0.02 + la * 0.03, px - 0.1 - sw * 0.01, py + 0.05 + la * 0.04);
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 2 / s;
    g.beginPath();
    g.arc(px, py + 0.006, 0.008, -0.5, Math.PI);
    g.stroke();
    g.strokeStyle = RUST;
    g.lineWidth = 1 / s;
    g.stroke();
  }
  // The eye: small, black and flat as a doll's, a dark smudge round it, one cold point of light on it; a lamp makes it throw gold back.
  g.fillStyle = 'rgba(10,12,12,.45)';
  g.beginPath();
  g.ellipse(0.355, -0.033, 0.03, 0.017, -0.15, 0, TAU);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(0.36, -0.035, 0.012, 0.0095, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(200,210,204,.8)';
  g.fillRect(0.3625, -0.0405, 0.0035, 0.003);
  g.restore();
  // The water between it and you, over the whole fish (kept off the eye's shine, which cuts through).
  if (o.fog && o.fog[1] > 0.01) {
    g.save();
    g.translate(x, y);
    g.rotate(a * dir);
    g.scale(s * dir * squeeze, s * 1.14);
    g.globalAlpha *= o.fog[1];
    const fc = `rgb(${o.fog[0]})`;
    g.fillStyle = fc;
    bodyPath(g, sw, jaw);
    g.fill();
    fins(g, sw, 0, fc);
    g.restore();
  }
  // The lamp, over the water's veil: it finds the back and the top of the flank only, soft (stacked ovals, no ruled band), and a hard
  // rim along the spine where it strikes; the rest stays the dark it came out of. The eye throws it back gold.
  if (o.lit || o.shine) {
    g.save();
    g.translate(x, y);
    g.rotate(a * dir);
    g.scale(s * dir * squeeze, s * 1.14);
    g.translate(0, sw * 0.004);
    if (o.lit > 0.01) {
      const k = Math.min(1, o.lit);
      g.save();
      bodyPath(g, sw, jaw);
      g.clip();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        g.globalAlpha = k * 0.07;
        g.fillStyle = '#ffe2aa';
        g.beginPath();
        g.ellipse(0.12 - i * 0.03, -0.11 + i * 0.008, 0.36 - i * 0.07, 0.07 - i * 0.012, 0.02, 0, TAU);
        g.fill();
      }
      g.restore();
      // The rim: the body's own top edge, traced again in lamp light from the snout to the tail's root.
      g.save();
      g.beginPath();
      g.rect(-0.42, -0.3, 0.93, 0.27);
      g.clip();
      g.globalAlpha = k * 0.75;
      g.strokeStyle = '#e8d29a';
      g.lineWidth = 2.2 / s;
      g.translate(0, 0.007);
      bodyPath(g, sw, jaw);
      g.stroke();
      g.restore();
    }
    if (o.shine > 0.01) {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = Math.min(1, o.shine);
      g.fillStyle = 'rgba(255,214,120,.9)';
      g.beginPath();
      g.ellipse(0.36, -0.035, 0.009, 0.007, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,214,120,.16)';
      g.beginPath();
      g.ellipse(0.36, -0.035, 0.035, 0.026, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }
}

// Just its fin through the surface at y, moving dir: the torn tip, the ring, a wake curling off it. s: the fish's length.
export function drawFin(g, x, y, s, dir, t, k = 1) {
  if (k <= 0.01) return;
  const h = s * 0.16 * k;
  const w = s * 0.13;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  // The wake: a pale curl off its front, rings behind.
  g.strokeStyle = 'rgba(214,236,230,.7)';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(w * 0.55, 0.5);
  g.quadraticCurveTo(w * 0.9, -2.5, w * 1.25, 0.5);
  g.moveTo(-w * 0.5, 1);
  g.quadraticCurveTo(-w * 1.4, 2.5 + Math.sin(t / 200) * 0.6, -w * 2.4, 1.2);
  g.stroke();
  g.beginPath();
  g.moveTo(w * 0.5, 0);
  g.bezierCurveTo(w * 0.35, -h * 0.5, w * 0.1, -h * 0.85, -w * 0.12, -h);
  g.lineTo(-w * 0.2, -h * 0.93);
  g.lineTo(-w * 0.17, -h * 0.88);
  g.lineTo(-w * 0.3, -h * 0.9);
  g.bezierCurveTo(-w * 0.32, -h * 0.55, -w * 0.38, -h * 0.25, -w * 0.5, 0);
  g.closePath();
  g.fillStyle = BACK;
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
  // Wet: a thin sheen down its front edge, so it reads on dark water.
  g.strokeStyle = 'rgba(200,222,216,.55)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(w * 0.42, -1.5);
  g.bezierCurveTo(w * 0.3, -h * 0.5, w * 0.08, -h * 0.8, -w * 0.1, -h * 0.94);
  g.stroke();
  g.fillStyle = BACK_D;
  g.beginPath();
  g.moveTo(-w * 0.05, -h * 0.9);
  g.bezierCurveTo(-w * 0.2, -h * 0.5, -w * 0.3, -h * 0.25, -w * 0.42, -1);
  g.lineTo(-w * 0.1, -1);
  g.closePath();
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(-w * 0.1, -h * 0.55, Math.max(1.6, s * 0.018), 0, TAU);
  g.stroke();
  g.strokeStyle = BRASS;
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
}

export const TAKE_MS = 1100;
// One size everywhere (Dec 5, Adrian: "stick to one only"): the film's shark and its jaws on a fall in the fight.
export const SHARK_SIZE = 150;
// A fall into its water (the fight): it comes up out of the dark under you, mouth wide, takes you, and goes back down. p 0..1 of the take.
// Drawn clipped above `surface + 10` (the band hides the rest).
export function drawTake(g, x, surface, p, t) {
  const rise = p < 0.32 ? Math.sin((p / 0.32) * Math.PI * 0.5) : p < 0.5 ? 1 : 1 - Math.pow((p - 0.5) / 0.5, 1.4);
  const jaw = p < 0.26 ? Math.min(1, p / 0.18) : p < 0.36 ? 1 - (p - 0.26) / 0.1 : 0;
  const s = SHARK_SIZE;
  g.save();
  g.beginPath();
  g.rect(x - 200, surface - 300, 400, 310);
  g.clip();
  drawShark(g, x - 4, surface + 70 - 110 * rise, s, 1, -Math.PI / 2 + 0.18, t, { jaw, beat: 2 });
  g.restore();
}
