// Vesper, the Moth Queen (Dec 14): how she looks. The event boss of the Rose Window (vesper.js, rosewindow.js). About twice a hero:
// her feet at the body's foot, 72 tall, wings a little wider than three heroes side by side. Elegant and eerie, the approved look: a long
// charcoal gown that trails into ash, a cream veil, two cream eyes behind it, feathered antennae through a thin gold circlet, a coral
// brooch at her throat, wide cream moth wings with ash veins and dark eye spots. Her light is cream and gold (CLAUDE.md: no purple, no
// coloured glows). Painted once into sprites (heroes.js `sprite`), stamped each frame; only the wing beat is a transform.
import { sprite, stamp } from './heroes.js';
import { glow, clamp01, TAU } from './paint.js';
import { CANDLE, DROP } from './vesper.js';

const LIGHT = '243,223,162';
const WING = '#e9dcc0';
const WING_D = '#cfc2a4';
const ASH = '#8d8577';
const GOWN = '#2a3337';
const GOWN_D = '#1b2225';
const GOWN_L = '#3c474c';
const CORAL = '#e8835c';
const GOLD = '#f3dfa2';
const INK = '#111518';

// One wing, the right one, from her shoulder (0, 0): a wide forewing up and out, a rounder hindwing below. Mirrored for the left.
function paintWing(g) {
  // Hindwing.
  g.fillStyle = WING_D;
  g.beginPath();
  g.moveTo(0, 2);
  g.bezierCurveTo(18, 8, 44, 14, 50, 34);
  g.bezierCurveTo(54, 48, 36, 58, 22, 52);
  g.bezierCurveTo(10, 46, 4, 30, 0, 14);
  g.closePath();
  g.fill();
  // Forewing.
  g.fillStyle = WING;
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(14, -22, 46, -50, 74, -52);
  g.bezierCurveTo(82, -52, 84, -44, 80, -34);
  g.bezierCurveTo(72, -12, 50, 8, 20, 12);
  g.bezierCurveTo(10, 12, 4, 8, 0, 4);
  g.closePath();
  g.fill();
  // The ash band along its outer edge, scalloped.
  g.save();
  g.clip();
  g.fillStyle = ASH;
  g.beginPath();
  g.moveTo(84, -60);
  g.bezierCurveTo(70, -30, 56, -6, 30, 18);
  g.lineTo(90, 30);
  g.closePath();
  g.fill();
  g.fillStyle = WING;
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.arc(74 - k * 8.6, -40 + k * 9, 4.2, 0, TAU);
    g.fill();
  }
  g.restore();
  // Veins.
  g.strokeStyle = 'rgba(141,133,119,.75)';
  g.lineWidth = 0.9;
  for (const [x, y] of [[74, -48], [66, -30], [52, -12], [36, 4], [44, 30], [30, 46]]) {
    g.beginPath();
    g.moveTo(1, 2);
    g.quadraticCurveTo(x * 0.45, y * 0.3, x, y);
    g.stroke();
  }
  // The eye spots: a dark ring, a cream ring, a dark pupil; a smaller one on the hindwing.
  for (const [x, y, r] of [[44, -24, 9], [30, 36, 5.5]]) {
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = GOLD;
    g.beginPath();
    g.arc(x, y, r * 0.66, 0, TAU);
    g.fill();
    g.fillStyle = INK;
    g.beginPath();
    g.arc(x + r * 0.1, y, r * 0.36, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,250,236,.9)';
    g.beginPath();
    g.arc(x - r * 0.15, y - r * 0.2, r * 0.12, 0, TAU);
    g.fill();
  }
  // A dusting of scales near the root.
  g.fillStyle = 'rgba(141,133,119,.35)';
  for (let k = 0; k < 10; k++) g.fillRect(4 + ((k * 7) % 20), -6 + ((k * 11) % 16), 1.5, 1.5);
}
const wing = () => sprite('vq-wing', [-2, -56, 90, 112], paintWing);

// Her body from her feet (0, 0) up: the gown (in flight it trails below her into ash), her arms, the brooch, the veiled head, antennae.
// `pose`: 'fly', 'ground' (down on one knee, kept low and plain so you see she's open), 'fall' (arms up, gown flaring).
function paintBody(pose) {
  return (g) => {
    const low = pose === 'ground' ? 10 : 0;
    g.translate(0, low);
    // The gown: a long bell narrowing to her waist, its hem in tatters.
    g.fillStyle = GOWN;
    g.beginPath();
    g.moveTo(-5, -46);
    g.bezierCurveTo(-10, -30, -18, -14, pose === 'fall' ? -26 : -20, 2);
    // Tattered hem.
    const hem = pose === 'fly' ? 10 : 0;
    for (let k = 0; k <= 8; k++) {
      const x = -20 + k * 5;
      g.lineTo(x, (k % 2 ? 4 : -1) + hem * (1 - Math.abs(k - 4) / 4));
    }
    g.bezierCurveTo(18, -14, 10, -30, 5, -46);
    g.closePath();
    g.fill();
    // Folds, lit on her left (the moon's side is right; her own light is the cream at her front).
    g.strokeStyle = GOWN_L;
    g.lineWidth = 1.2;
    for (const x of [-9, -2, 6]) {
      g.beginPath();
      g.moveTo(x * 0.3, -40);
      g.quadraticCurveTo(x * 0.9, -20, x * 1.4, -2);
      g.stroke();
    }
    g.fillStyle = GOWN_D;
    g.beginPath();
    g.moveTo(5, -46);
    g.bezierCurveTo(10, -30, 16, -14, 20, 0);
    g.lineTo(13, 0);
    g.bezierCurveTo(10, -16, 6, -30, 3, -44);
    g.fill();
    // Bodice and shoulders, a high collar like a moth's ruff.
    g.fillStyle = GOWN_D;
    g.beginPath();
    g.moveTo(-9, -58);
    g.quadraticCurveTo(-11, -50, -5, -44);
    g.lineTo(5, -44);
    g.quadraticCurveTo(11, -50, 9, -58);
    g.closePath();
    g.fill();
    g.fillStyle = WING_D;
    g.beginPath();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI + (k / 10) * Math.PI;
      const r = k % 2 ? 9 : 11;
      g.lineTo(Math.cos(a) * r, -58 + Math.sin(a) * r * 0.45);
    }
    g.closePath();
    g.fill();
    // Arms: long sleeves, pale hands. In flight held low and out; in the fall raised; grounded, one hand on the stone.
    g.strokeStyle = GOWN;
    g.lineWidth = 3.4;
    g.lineCap = 'round';
    const hands =
      pose === 'fall'
        ? [[-14, -74], [14, -74]]
        : pose === 'ground'
          ? [[-16, -16], [12, -36]]
          : [[-17, -36], [17, -36]];
    for (const [hx, hy] of hands) {
      g.beginPath();
      g.moveTo(Math.sign(hx) * 7, -55);
      g.quadraticCurveTo(hx * 0.9, (hy - 55) / 2 - 4, hx, hy);
      g.stroke();
      g.fillStyle = '#d9cdb5';
      g.beginPath();
      g.ellipse(hx, hy, 1.8, 2.6, 0, 0, TAU);
      g.fill();
    }
    g.lineCap = 'butt';
    // The coral brooch at her throat.
    g.fillStyle = GOLD;
    g.beginPath();
    g.arc(0, -55, 2.8, 0, TAU);
    g.fill();
    g.fillStyle = CORAL;
    g.beginPath();
    g.arc(0, -55, 1.9, 0, TAU);
    g.fill();
    // Head: a pale oval behind a long veil that falls to her shoulders.
    g.fillStyle = '#d9cdb5';
    g.beginPath();
    g.ellipse(0, -66, 4.6, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(233,220,192,.55)';
    g.beginPath();
    g.moveTo(-6, -72);
    g.quadraticCurveTo(-10, -62, -9, -52);
    g.lineTo(9, -52);
    g.quadraticCurveTo(10, -62, 6, -72);
    g.quadraticCurveTo(0, -76, -6, -72);
    g.fill();
    // Eyes behind the veil: two cream slits, dimmer when she's down.
    g.fillStyle = pose === 'ground' ? 'rgba(233,220,192,.45)' : '#fffaec';
    g.fillRect(-3.6, -67, 2.6, 1.4);
    g.fillRect(1, -67, 2.6, 1.4);
    // Circlet and antennae, feathered.
    g.strokeStyle = GOLD;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(0, -72, 5.5, 1.6, 0, Math.PI, TAU);
    g.stroke();
    g.strokeStyle = ASH;
    for (const s of [-1, 1]) {
      const droop = pose === 'ground' ? 8 : 0;
      g.beginPath();
      g.moveTo(s * 2, -73);
      g.quadraticCurveTo(s * 7, -84 + droop, s * 13, -86 + droop * 1.5);
      g.stroke();
      for (let k = 1; k < 6; k++) {
        const u = k / 6;
        const ax = s * (2 + 11 * u);
        const ay = -73 - 13 * u + droop * u * 1.5;
        g.beginPath();
        g.moveTo(ax, ay);
        g.lineTo(ax + s * 2, ay - 2.5);
        g.moveTo(ax, ay);
        g.lineTo(ax - s * 1, ay - 3);
        g.stroke();
      }
    }
  };
}
const body = (pose) => sprite(`vq-body-${pose}`, [-30, -92, 60, 110], paintBody(pose));

// The two wings at her shoulders. `open` 0 folded flat up her back, 1 spread; `beat` 0-1 how far through a stroke; `droop` drops them.
function wings(g, x, y, open, beat, droop = 0) {
  const c = wing();
  const sx = (0.25 + 0.75 * open) * (0.6 + 0.4 * Math.cos(beat * TAU));
  for (const s of [-1, 1]) {
    g.save();
    g.translate(x + s * 3, y);
    g.rotate(s * (droop * 0.9 + (1 - open) * -0.5));
    g.scale(s * sx, 0.85 + 0.15 * open);
    stamp(g, c, 0, 0);
    g.restore();
  }
}

// Her, in the arena. (x, y) her feet; f the way she faces; `c` the room's camp (vesper.js), for what she's doing.
export function drawVesper(g, x, y, now, f, c) {
  const vq = c?.vq;
  const md = vq?.md ?? 'fly';
  const lit = vq?.la?.some((hp) => hp > 0);
  const flying = md === 'fly' || md === 'rise' || md === 'out';
  const fade = md === 'out' ? 0.35 + 0.35 * Math.abs(Math.sin(now / 70)) : 1;
  g.save();
  g.globalAlpha = fade;
  // Her light around her: brighter while her lanterns burn (the shield: a quarter's damage), barely there when she's down.
  glow(g, LIGHT, x, y - 44, 70, md === 'ground' ? 0.08 : lit ? 0.32 : 0.18, 80);
  if (vq?.lu?.[0] === 1) glow(g, LIGHT, x, y - 44, 26, 0.6);
  // Wings behind the body.
  const shoulder = y - 56 + (md === 'ground' ? 10 : 0);
  if (md === 'ground') wings(g, x, shoulder, 0.35, 0.5, 0.9);
  else if (md === 'fall') wings(g, x, shoulder, 0.15, 0, -0.2);
  else wings(g, x, shoulder, 1, ((now / (md === 'out' ? 260 : 520)) % 1 + 1) % 1);
  // The body, turned the way she faces.
  g.save();
  g.translate(x, y + (flying ? Math.sin(now / 400) * 2 : 0));
  g.scale(f < 0 ? -1 : 1, 1);
  stamp(g, body(md === 'ground' ? 'ground' : md === 'fall' ? 'fall' : 'fly'), 0, 0);
  g.restore();
  // In flight, ash sifting off the hem.
  if (flying) {
    for (let k = 0; k < 5; k++) {
      const u = ((now / 1100 + k / 5) % 1 + 1) % 1;
      g.fillStyle = `rgba(141,133,119,${((1 - u) * 0.7).toFixed(3)})`;
      g.fillRect(x - 14 + ((k * 9) % 28) + Math.sin(now / 300 + k) * 3, y + 6 + u * 30, 1.6, 1.6);
    }
  }
  // Her shield while any lantern burns: a thin cream ring.
  if (lit && md === 'fly') {
    g.strokeStyle = `rgba(243,223,162,${(0.22 + 0.1 * Math.sin(now / 300)).toFixed(3)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x, y - 40, 40, 52, 0, 0, TAU);
    g.stroke();
  }
  g.restore();
}

// Her last fall (the room's 'fall', 3 s): from where she was, a slow spiral down into the crossing well, wings folding, ash peeling off,
// until the chapel candle at its foot takes her light with it. `u` 0-1 through the scene.
export function drawVesperDeath(g, from, u, now) {
  const tx = DROP.x + DROP.w / 2;
  const ty = CANDLE.y - 10;
  const e = u * u;
  const spin = u * TAU * 1.5;
  const x = from.x + (tx - from.x) * e + Math.sin(spin) * 40 * (1 - u);
  const y = from.y + (ty - from.y) * e;
  const k = 1 - clamp01((u - 0.7) / 0.3);
  g.save();
  g.globalAlpha = k;
  glow(g, LIGHT, x, y - 40, 60, 0.3 * k);
  wings(g, x, y - 56, 0.6 * (1 - u), (now / 300) % 1, -0.3);
  g.translate(x, y);
  g.rotate(Math.sin(spin) * 0.4 * (1 - u));
  const s = 1 - 0.4 * u;
  g.scale(s, s);
  stamp(g, body('fall'), 0, 0);
  g.restore();
  // Ash and scales peeling off her as she goes.
  for (let n = 0; n < 24; n++) {
    const a = clamp01(u * 1.4 - n / 40);
    if (a <= 0) continue;
    const px = from.x + (tx - from.x) * (n / 24) ** 2 + Math.sin(n * 2.3 + now / 400) * 30 * a;
    const py = from.y + (ty - from.y) * (n / 24) ** 2 - a * 40;
    g.fillStyle = `rgba(${n % 3 ? '214,204,182' : '141,133,119'},${((1 - a) * 0.8).toFixed(3)})`;
    g.fillRect(px, py, 2, 2);
  }
}
