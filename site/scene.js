// The opening: the cliff the evening before Area 1. You crawl The Boss to the edge, he begs, you shoot, you throw him, and his coat leaves you the list.
// Adrian's plan (CLAUDE.md, "The opening"): 2D side view, you press Shoot yourself, the shot cuts to black, he is never seen dead or landing.
// Nov 6, Adrian's calls: full colour (no more black silhouettes), The Boss is a big mafia boss (fedora, mustache, tuxedo under a long overcoat, rings,
// watch chain, white scarf, bleeding), slower walk and crawl, and lines with a boss's weight that are still, underneath, begging. He approved this script.
import { ffRate } from './paint.js';
import * as Art from './art.js';
import { play } from './audio.js';
import { INK, drawHero, outlined, sniperReach } from './heroes.js';
import { drawBars } from './entrance.js';
import { ANGLER, DUSK, HANDLER, KEY, MAE, BOURBON, NINJA, POACHER, SHADE, SNIPER, TRAPPER } from './sim.js';

const FLOOR = 420;
const EDGE = Art.SCENE_EDGE;
const RIM = '#ffc982';
// The Boss's colours. No purple anywhere (Adrian's rule).
// His own puppet size, already a head taller than a hero. 1.15 made your arm far too long to reach his collar (Adrian, Nov 6).
const BIG = 1;
const C = {
  skin: '#e2a982',
  skinD: '#b87650',
  hair: '#1a120d',
  grey: '#a39d94',
  tux: '#18191e',
  tuxL: '#2e3038',
  satin: '#3c3f4a',
  shirt: '#f4efe4',
  coat: '#2c2e35',
  coatL: '#4a4d57',
  hat: '#26272d',
  band: '#7c1515',
  scarf: '#f3ede0',
  gold: '#ecbd4c',
  blood: '#a51313',
  bloodD: '#5e0a0a',
  shoe: '#0c0c0f',
};
const BOSS = 'The Boss';
const READ_BASE_MS = 1100;
const READ_CHAR_MS = 65;
const readMs = (text) => READ_BASE_MS + text.length * READ_CHAR_MS;
const ease = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const clamp01 = (u) => Math.max(0, Math.min(1, u));

// k: what the picture is doing. ms: how long its movement takes. lines: said over it, and the beat lasts until they're read. aim: waits for your shot.
const beats = (you) => {
  const B = (text) => ({ who: BOSS, text });
  const Y = (text) => ({ who: you, text });
  // He never says please: he talks like he still owns the mountain, and every offer is him begging. His pride cracks once, on the last line.
  const crawl = [B('You should’ve aimed higher.'), B('You know whose mountain this is?'), Y('Keep crawling.')];
  return [
    { k: 'dark', ms: 1500 },
    // As long as its lines take to read, so he reaches the edge as the last one ends: a fixed 11.5 s left 3.5 s of dead air (Adrian, Nov 6).
    { k: 'crawl', ms: crawl.reduce((s, l) => s + readMs(l.text), 0), lines: crawl },
    { k: 'edge', ms: 2800 },
    {
      k: 'beg',
      ms: 2800,
      lines: [B('Alright. Let’s talk business.'), B('Whatever they paid you, I’ll triple it.'), Y('Nobody paid me.'), B('Everybody gets paid. Who sent you?'), Y('You knew my brother.'), B('...Your brother.'), B('Parker?')],
    },
    // His hand slides inside his coat: he wants you to find the list. A clue for a second viewing.
    { k: 'reach', ms: 2200 },
    { k: 'lie', ms: 600, lines: [B('That wasn’t me. My men did that. All of them.'), B('I made those men. I can give you every name.'), B('Kid... don’t.')] },
    { k: 'aim', aim: true },
    { k: 'black', ms: 2400 },
    { k: 'lift', ms: 1900 },
    { k: 'throw', ms: 2300 },
    { k: 'look', ms: 1100 },
    // The crown by every name is the one on his ring and his hat: Adrian asked that it be unmistakable these are The Boss's own crew.
    // The list stays up until you close it (Adrian, Nov 6): Close button, J, or a tap, once its lines are said.
    // wait: the paper gets read first, then your lines come in slowly under it (Adrian, Nov 6: both at once was too much).
    { k: 'paper', ms: 1500, close: true, wait: 2200, fadeIn: 600, lines: [Y('His own crew.'), Y('Every one of them.'), Y('Starting with Ken.')] },
    { k: 'out', ms: 1700 },
    // The walk down to Area 1 (Adrian, Nov 6): through a cave, then old stairs down the mountain as the orange evening turns to morning.
    // The first three cave lines are his approval of my draft; the mercy line is his, made angrier; the stairs lines are his, smoothed.
    {
      k: 'cave',
      ms: 15000,
      lines: [Y('Ten names. Ten of his people.'), Y('Parcademy. That’s what they call themselves.'), Y('They stood together the night my brother died.'), Y('They showed him no mercy. They’ll get none from me.')],
    },
    { k: 'stairs', ms: 12000, lines: [Y('The Boss went first. The rest are on this paper.'), Y('Ken’s village sits at the foot of this mountain.'), Y('He’ll be the first to fall.')] },
    { k: 'end', ms: 1800 },
  ];
};

// Each figure is painted in full colour off screen, warmed a little by the low sun, and drawn over a thin sunlit rim on its right, the side facing the sun.
const PAD = 160;
const SCALE = 2;
const layers = [0, 1].map(() => {
  const c = document.createElement('canvas');
  c.width = c.height = PAD * 2 * SCALE;
  return c;
});

function lit(g, x, y, paint, size = 1, tint = 'rgba(255,120,50,.13)') {
  const [a, rim] = layers;
  const ag = a.getContext('2d');
  ag.setTransform(1, 0, 0, 1, 0, 0);
  ag.clearRect(0, 0, a.width, a.height);
  ag.setTransform(SCALE * size, 0, 0, SCALE * size, PAD * SCALE, PAD * SCALE);
  paint(ag);
  ag.setTransform(1, 0, 0, 1, 0, 0);
  ag.globalCompositeOperation = 'source-atop';
  ag.fillStyle = tint;
  ag.fillRect(0, 0, a.width, a.height);
  ag.globalCompositeOperation = 'source-over';
  const rg = rim.getContext('2d');
  rg.globalCompositeOperation = 'copy';
  rg.drawImage(a, 0, 0);
  rg.globalCompositeOperation = 'source-in';
  rg.fillStyle = RIM;
  rg.fillRect(0, 0, rim.width, rim.height);
  rg.globalCompositeOperation = 'source-over';
  g.drawImage(rim, x - PAD + 1.6, y - PAD - 1, PAD * 2, PAD * 2);
  g.drawImage(a, x - PAD, y - PAD, PAD * 2, PAD * 2);
}

// ---------- The Boss: an original design, not a hero. A big mafia boss: fedora, mustache, tuxedo, a long overcoat, gold rings ----------

const fade = (g, y0, y1, light, dark) => {
  const p = g.createLinearGradient(0, y0, 0, y1);
  p.addColorStop(0, light);
  p.addColorStop(1, dark);
  return p;
};

// An outlined limb, like the heroes' arms and legs.
function limb(g, color, w, ...pts) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, lw] of [[INK, w + 2.2], [color, w]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) g.lineTo(px, py);
    g.stroke();
  }
}

function blot(g, color, x, y, rx, ry, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
  g.fill();
}

// His mark: a three-point crown. On his ring, his hat and by every name on the list.
function crown(g, x, y, s, fill, edge = INK) {
  g.beginPath();
  g.moveTo(x - 3 * s, y + 1.6 * s);
  g.lineTo(x - 3.4 * s, y - 2 * s);
  g.lineTo(x - 1.5 * s, y - 0.3 * s);
  g.lineTo(x, y - 2.8 * s);
  g.lineTo(x + 1.5 * s, y - 0.3 * s);
  g.lineTo(x + 3.4 * s, y - 2 * s);
  g.lineTo(x + 3 * s, y + 1.6 * s);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (!edge) return;
  g.strokeStyle = edge;
  g.lineWidth = Math.max(0.6, 0.45 * s);
  g.stroke();
}

function hand(g, x, y, ring = false, bloody = false) {
  outlined(g, C.skin, () => g.arc(x, y, 2.7, 0, Math.PI * 2), 1.3);
  if (bloody) blot(g, C.blood, x + 0.6, y + 0.4, 1.8, 1.4);
  if (ring) outlined(g, C.gold, () => g.roundRect(x - 1.8, y - 1.5, 2.2, 1.6, 0.5), 0.7);
}

function shoe(g, x, y, f) {
  outlined(g, C.shoe, () => g.ellipse(x + f * 1.5, y, 4.4, 2.6, 0, 0, Math.PI * 2), 1.2);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(x + f * 1.5 - 2, y - 1.8, 3, 0.8);
}

// The head, facing right before the flip. f: 1 faces right, -1 left. hat: the fedora. shut: eyes closed.
function head(g, x, y, f, hat, shut = false) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  outlined(g, fade(g, -9, 9, C.skin, C.skinD), () => g.arc(0, 0, 9, 0, Math.PI * 2), 1.6);
  // Hair slicked straight back, grey at the temple.
  outlined(g, C.hair, () => {
    g.moveTo(-9.4, 1.5);
    g.quadraticCurveTo(-10.6, -10, 0, -10.2);
    g.quadraticCurveTo(8.4, -10, 9.2, -4.4);
    g.lineTo(1.6, -5.4);
    g.quadraticCurveTo(-4.4, -4.4, -5, 2);
    g.closePath();
  }, 1.3);
  blot(g, C.grey, -3.4, -3.4, 2.4, 1.2, -0.4);
  // Eyes, the shared kind: upright black ovals with a shine.
  for (const ex of [1.6, 6.2]) {
    if (shut) {
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(ex - 1.6, -1.2);
      g.lineTo(ex + 1.6, -1.2);
      g.stroke();
      continue;
    }
    blot(g, INK, ex, -1.8, 1.8, 2.9);
    blot(g, '#fff', ex + 0.55, -3, 0.75, 0.75);
  }
  // The mustache: thick, heavy, his one allowed piece of face (Adrian's call, Nov 6).
  outlined(g, C.hair, () => {
    g.moveTo(1, 3.6);
    g.quadraticCurveTo(5.4, 1.4, 9.6, 3);
    g.quadraticCurveTo(10.8, 6.2, 9.2, 7.8);
    g.quadraticCurveTo(7.6, 5.2, 5.4, 5.3);
    g.quadraticCurveTo(2.6, 5.6, 0.8, 7.6);
    g.quadraticCurveTo(-0.4, 5.4, 1, 3.6);
    g.closePath();
  }, 1);
  if (hat) fedora(g, 0, 0);
  g.restore();
}

// A wide dark fedora with a red band and his gold crown pinned on the front.
function fedora(g, x, y) {
  outlined(g, fade(g, y - 18, y - 6, C.coatL, C.hat), () => {
    g.moveTo(x - 8.4, y - 6.4);
    g.quadraticCurveTo(x - 8.6, y - 15, x - 5, y - 16.6);
    g.quadraticCurveTo(x, y - 13.6, x + 5, y - 16.6);
    g.quadraticCurveTo(x + 8.6, y - 15, x + 8.4, y - 6.4);
    g.closePath();
  }, 1.4);
  g.fillStyle = C.band;
  g.fillRect(x - 8.2, y - 9.8, 16.4, 3);
  crown(g, x + 5, y - 8.3, 0.55, C.gold, null);
  outlined(g, C.hat, () => g.ellipse(x + 0.6, y - 6.2, 14.2, 2.6, 0, 0, Math.PI * 2), 1.4);
  g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(x - 11, y - 7.4, 20, 0.9);
}

// Crawling towards the edge, face down, one arm reaching. u is the crawl cycle, look turns his head back at you, hat is still on.
function crawling(g, u, look, hat) {
  const reach = Math.sin(u * Math.PI * 2);
  // Far leg and far arm, behind the coat.
  limb(g, C.tux, 6, [-26, -7], [-46, -9 + reach * 2], [-60, -4]);
  shoe(g, -62, -4, -1);
  limb(g, C.tux, 5.5, [10, -14], [20 - reach * 5, -4], [30 - reach * 6, -1]);
  hand(g, 30 - reach * 6, -1.5, false, true);
  limb(g, C.tux, 6, [-26, -6], [-48, -4], [-62, -2]);
  shoe(g, -64, -2, -1);
  // The overcoat, long and heavy, its tails dragging behind him.
  outlined(g, fade(g, -24, -1, C.coatL, C.coat), () => {
    g.moveTo(16, -20);
    g.quadraticCurveTo(-8, -25, -30, -16);
    g.lineTo(-60, -6);
    g.lineTo(-40, -1);
    g.lineTo(14, -2);
    g.closePath();
  }, 1.6);
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(12, -19.5);
  g.quadraticCurveTo(-8, -23.5, -29, -15.4);
  g.stroke();
  // Where he's hit: soaked through the coat at the hip, dripping.
  blot(g, C.bloodD, -14, -11, 7.5, 4.2, -0.2);
  blot(g, C.blood, -13, -11.6, 5.4, 3, -0.2);
  blot(g, C.blood, -18, -5, 1.4, 2.2);
  // His pocket watch has slipped out on its chain and drags along the rock.
  g.strokeStyle = C.gold;
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(2, -4);
  g.quadraticCurveTo(3, 0, 5 + reach * 1.5, 0.6);
  g.stroke();
  outlined(g, C.gold, () => g.arc(6 + reach * 1.5, 0.4, 2.3, 0, Math.PI * 2), 0.9);
  // The white silk scarf, one end trailing in the dirt.
  outlined(g, C.scarf, () => {
    g.moveTo(17, -16);
    g.quadraticCurveTo(5, -6, -9, -1.5);
    g.lineTo(-7, 1);
    g.quadraticCurveTo(7, -3.4, 19, -12);
    g.closePath();
  }, 1.1);
  // The coat's collar, turned up.
  outlined(g, C.coat, () => g.roundRect(10, -25, 9, 11, 2), 1.4);
  limb(g, C.tux, 5.5, [14, -16], [26 + reach * 6, -6], [38 + reach * 9, -1]);
  hand(g, 38 + reach * 9, -1.5, true);
  head(g, 25 - look * 3, -16 + reach * 1.2 - look * 6, look > 0.5 ? -1 : 1, hat);
}

// Turned over at the edge, propped on an elbow, facing back at you. plead raises the free hand, coat slides it inside the coat, shake is his nerve going.
function sitting(g, plead, coat, shake) {
  // The overcoat, worn over the shoulders, spread on the rock behind him.
  outlined(g, fade(g, -48, -1, C.coatL, C.coat), () => {
    g.moveTo(20, -47);
    g.quadraticCurveTo(33, -24, 35, -1);
    g.lineTo(-2, -1);
    g.quadraticCurveTo(0, -30, 4, -47);
    g.closePath();
  }, 1.6);
  // The elbow he leans on, behind him, ring on that hand too.
  limb(g, C.tux, 5.5, [13, -36], [24, -18], [20, -4]);
  hand(g, 20, -3.5, true);
  limb(g, C.tux, 6.5, [2, -6], [-24, -6], [-44, -2]);
  shoe(g, -46, -2.5, -1);
  limb(g, C.tux, 6.5, [2, -7], [-20, -15], [-40, -3]);
  shoe(g, -42, -3.5, -1);
  // The tuxedo jacket.
  outlined(g, fade(g, -42, -2, C.tuxL, C.tux), () => {
    g.moveTo(16, -41);
    g.quadraticCurveTo(22, -20, 14, -4);
    g.lineTo(24, -1);
    g.lineTo(-6, -1);
    g.quadraticCurveTo(-4, -26, 4, -41);
    g.closePath();
  }, 1.6);
  // White shirt front between satin lapels, soaked red low on his side.
  outlined(g, C.shirt, () => {
    g.moveTo(4, -41);
    g.lineTo(12, -41);
    g.lineTo(7, -24);
    g.quadraticCurveTo(0, -19, -3.4, -12);
    g.quadraticCurveTo(-3, -30, 4, -41);
    g.closePath();
  }, 1.1);
  g.strokeStyle = C.satin;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(12.4, -40);
  g.lineTo(7.6, -23.4);
  g.stroke();
  blot(g, C.bloodD, 1.2, -18, 5.2, 4, 0.3);
  blot(g, C.blood, 1.6, -18.6, 3.8, 2.8, 0.3);
  blot(g, C.blood, -0.6, -12, 1.3, 2.4);
  blot(g, C.blood, 6, -9, 3.2, 1.8);
  // The watch chain across his waistcoat.
  g.strokeStyle = C.gold;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-1.6, -27);
  g.quadraticCurveTo(4, -22, 10.4, -26.6);
  g.stroke();
  outlined(g, C.gold, () => g.arc(10.6, -26.4, 1.4, 0, Math.PI * 2), 0.7);
  // Bow tie.
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(8, -39.6);
  g.lineTo(4.2, -41.6);
  g.lineTo(4.2, -37.6);
  g.closePath();
  g.moveTo(8, -39.6);
  g.lineTo(11.8, -41.6);
  g.lineTo(11.8, -37.6);
  g.closePath();
  g.fill();
  // The silk scarf round his neck, both ends hanging down the front.
  outlined(g, C.scarf, () => g.roundRect(2, -48, 15, 5, 2.2), 1.1);
  limb(g, C.scarf, 3, [3.6, -44], [1.4, -36], [0.4, -29]);
  limb(g, C.scarf, 3, [14.6, -44], [13.6, -37], [12.6, -31]);
  // The coat's collar, turned up.
  outlined(g, C.coat, () => g.roundRect(13, -52, 8, 11, 2), 1.4);
  head(g, 9 + shake * 0.5, -56, -1, false);
  // The free hand: up at you, shaking, then sliding inside his coat.
  const hx = mix(-16, 6, coat) + shake;
  const hy = mix(mix(-30, -44, plead), -26, coat) + shake * 0.6;
  limb(g, C.tux, 5.5, [6, -36], [mix(-6, 2, coat), mix(-28, -30, coat)], [hx, hy]);
  if (coat < 0.85) hand(g, hx, hy, true);
}

// Held up by the collar, or flying: a body that has stopped helping. torn: the coat ripped off in your fist.
function hanging(g, sway, spread = 0, torn = false) {
  g.rotate(0.12 * (1 - spread));
  const hem = torn ? 36 : 56;
  // The overcoat, behind him; once it tears, only a ragged half is left.
  outlined(g, fade(g, 4, hem, C.coatL, C.coat), () => {
    g.moveTo(-11, 6);
    g.lineTo(12, 6);
    g.quadraticCurveTo(16, 30, 14 + sway * 3, hem);
    if (torn) for (let k = 1; k < 6; k++) g.lineTo(14 - k * 5 + sway * 3, hem + (k % 2 ? -5 : 2));
    g.lineTo(-14 + sway * 3, hem + 1);
    g.quadraticCurveTo(-14, 30, -11, 6);
    g.closePath();
  }, 1.6);
  limb(g, C.tux, 6, [-2, 34], [-9 - spread * 6 + sway * 2, 50], [-4 - spread * 18 + sway * 3, 64]);
  shoe(g, -4 - spread * 18 + sway * 3, 65, 1);
  limb(g, C.tux, 6, [3, 34], [-1 + spread * 12 + sway * 2, 51], [4 + spread * 16 + sway * 3, 66]);
  shoe(g, 4 + spread * 16 + sway * 3, 67, 1);
  outlined(g, fade(g, 6, 40, C.tuxL, C.tux), () => {
    g.moveTo(-8, 7);
    g.lineTo(9, 7);
    g.quadraticCurveTo(11, 24, 10, 40);
    g.lineTo(-9, 40);
    g.quadraticCurveTo(-10, 24, -8, 7);
    g.closePath();
  }, 1.5);
  outlined(g, C.shirt, () => {
    g.moveTo(-2, 8);
    g.lineTo(5, 8);
    g.lineTo(3, 30);
    g.lineTo(0, 30);
    g.closePath();
  }, 1);
  blot(g, C.blood, 6, 26, 3.4, 4.4);
  limb(g, C.scarf, 3, [-4, 9], [-8 - spread * 6, 20], [-10 - spread * 10, 28 - spread * 6]);
  outlined(g, C.scarf, () => g.roundRect(-7, 4, 14, 5, 2), 1);
  head(g, 1 + sway, -2 - spread * 4, 1, false, true);
  limb(g, C.tux, 5, [-6, 10], [-8 - spread * 14, 26 - spread * 10], [-6 - spread * 22, 40 - spread * 20]);
  hand(g, -6 - spread * 22, 41 - spread * 20, true);
  limb(g, C.tux, 5, [7, 10], [10 + spread * 14, 26 - spread * 10], [8 + spread * 22, 40 - spread * 20]);
  hand(g, 8 + spread * 22, 41 - spread * 20, true, true);
}

// His hat, tumbling off the edge on its own.
function fallingHat(g, h) {
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.r);
  fedora(g, 0, 8);
  g.restore();
}

// Your own hunting rifle: worn wood and a plain bolt. Not your brother's legendary rifle, which waits in his box in Area 1 (Adrian, Nov 6). Muzzle along +x.
function huntingRifle(g) {
  g.strokeStyle = '#5c3d1c';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-12, 3.4);
  g.quadraticCurveTo(8, 8, 24, 0.8);
  g.stroke();
  outlined(g, fade(g, -6, 4, '#94602e', '#5a3416'), () => {
    g.moveTo(-16, -1);
    g.lineTo(-15, -5.5);
    g.quadraticCurveTo(-6, -4.6, 0, -3.6);
    g.lineTo(8, -3.6);
    g.lineTo(8, 1.2);
    g.lineTo(1, 1.2);
    g.quadraticCurveTo(-3, 1.4, -6, 3.6);
    g.lineTo(-15, 3.4);
    g.closePath();
  }, 1.1);
  outlined(g, '#2b2c31', () => g.rect(14, -4.4, 30, 2.2), 0.9);
  outlined(g, '#4a4b52', () => g.roundRect(4, -5, 10, 4, 1), 0.9);
  outlined(g, '#7e4c22', () => g.roundRect(13, -2.4, 17, 3, 1.2), 0.9);
  limb(g, '#4a4b52', 0.9, [9.4, -5], [10.6, -8]);
  g.fillStyle = '#2b2c31';
  g.fillRect(41.6, -6, 1.4, 1.8);
}

// Where the rifle sits: 'low' held pointing down, 'aim' level at him, 'back' slung across your back, muzzle up behind your head.
function rifleOn(g, how) {
  g.save();
  if (how === 'back') {
    g.translate(0, -22);
    g.rotate(-2.21);
    g.scale(0.85, 0.85);
  } else if (how === 'aim') g.translate(4, -19);
  else {
    g.translate(5, -16);
    g.rotate(0.32);
  }
  huntingRifle(g);
  g.restore();
}

// You: the Sniper, drawn by the game's own hero art, with your own rifle. swing walks the legs. reach: an arm out to a point, to hold him up by the coat.
// list: the paper in your hand on the walk down. tint: the light you're in.
function you(g, p, t, tint) {
  const x = p.me;
  const y = p.meY ?? FLOOR;
  lit(
    g,
    x,
    y,
    (h) => {
      if (p.gun === 'back') rifleOn(h, 'back');
      // Legs tied to the ground covered, so the slow walk never skates.
      drawHero(h, { hero: SNIPER, color: '#ffc94d', x: 0, y: 0, f: 1, vx: p.walking ? 1.5 : 0, ground: true, t, swing: p.walking ? Math.sin(x / 7) * 5 : 0, noGun: true, armOut: !!p.reach });
      if (p.gun === 'low' || p.gun === 'aim') rifleOn(h, p.gun);
      if (p.list) outlined(h, '#f3e2b8', () => h.roundRect(5.4, -22, 6, 9, 1.4), 1.1);
      if (p.reach) {
        const [rx, ry] = [p.reach[0] - x, p.reach[1] - y];
        // His right arm, the near one, out to the collar: the same arm as in the game, just raised.
        sniperReach(h, [rx, ry]);
      }
    },
    1,
    tint,
  );
}

// ---------- The walk down: a cave through the mountain, then old stairs cut into its side, from the orange evening into the morning ----------

// A tiny seeded random, so the cave is the same every time.
const seededRand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// The cave, baked once per screen size like the cliff. Dark rock, a ceiling of teeth, the way you came in glowing orange on the left and the way out brighter on the right.
function bakeCave(view, q) {
  const R = Art.SHAKE_ROOM;
  const c = document.createElement('canvas');
  const wide = view.w + R * 2;
  const tall = view.h + R * 2;
  c.width = Math.round(wide * q);
  c.height = Math.round(tall * q);
  const g = c.getContext('2d', { alpha: false });
  g.scale(q, q);
  g.translate(R - view.l, R - view.t);
  const left = view.l - R;
  const top = view.t - R;
  const right = left + wide;
  const r = seededRand(4421);
  g.fillStyle = '#140d0a';
  g.fillRect(left, top, wide, tall);
  for (let i = 0; i < 70; i++) blot(g, r() < 0.5 ? '#1d1410' : '#251a14', left + r() * wide, top + r() * (FLOOR - top), 10 + r() * 40, 6 + r() * 18, r() * 3);
  // The two mouths: where you came in, and the way out to the stairs.
  for (const [x, w, inner, outer] of [[view.l + 10, 90, '#c86a36', '#5a2a14'], [view.l + view.w - 30, 120, '#ffb46a', '#b05a2a']]) {
    const glow = g.createRadialGradient(x, FLOOR - 50, 6, x, FLOOR - 50, w * 1.6);
    glow.addColorStop(0, inner);
    glow.addColorStop(0.45, outer);
    glow.addColorStop(1, 'rgba(20,13,10,0)');
    g.fillStyle = glow;
    g.fillRect(x - w * 1.6, FLOOR - 50 - w * 1.6, w * 3.2, w * 3.2);
  }
  // Shafts of the evening light slanting in from the way out.
  g.fillStyle = 'rgba(255,190,120,.07)';
  for (const [dx, w] of [[0, 34], [60, 22], [110, 40]]) {
    const x = view.l + view.w - 40 - dx;
    g.beginPath();
    g.moveTo(x, FLOOR - 140);
    g.lineTo(x + w, FLOOR - 140);
    g.lineTo(x - 120 + w, FLOOR);
    g.lineTo(x - 160, FLOOR);
    g.closePath();
    g.fill();
  }
  // Ceiling, hanging low, with teeth.
  g.fillStyle = '#0d0907';
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(right, top);
  for (let x = right; x >= left; x -= 34) {
    const y = FLOOR - 150 + Math.sin(x * 0.013) * 22 + r() * 10;
    g.lineTo(x, y);
    if (r() < 0.45) {
      g.lineTo(x - 8, y + 16 + r() * 26);
      g.lineTo(x - 16, y);
    }
  }
  g.closePath();
  g.fill();
  // Floor.
  g.fillStyle = '#2a1d16';
  g.fillRect(left, FLOOR, wide, tall);
  g.fillStyle = '#4a3326';
  g.fillRect(left, FLOOR, wide, 3);
  for (let i = 0; i < 40; i++) blot(g, '#1e150f', left + r() * wide, FLOOR + 12 + r() * 120, 8 + r() * 30, 2 + r() * 5);
  return c;
}

// The stairs, worked out from the screen: they leave the cave mouth on the left and step down to the right, then a flat path on into the morning.
const STEPS = 8;
function stairsOf(view) {
  const x0 = view.l + 150;
  return { x0, x1: view.l + view.w + 30, y0: FLOOR - 40, n: STEPS, sw: 30, sh: 11 };
}

// Where your feet are on the stairs: flat on each tread, stepping down at its end.
function stairY(s, x) {
  if (x <= s.x0) return s.y0;
  const k = Math.min(s.n, (x - s.x0) / s.sw);
  const i = Math.floor(k);
  return s.y0 + (i + (i < s.n ? ease(clamp01((k - i - 0.55) / 0.45)) : 0)) * s.sh;
}

function drawStairs(g, view, s, morning) {
  const R = Art.SHAKE_ROOM + 10;
  const bottom = view.t + view.h + R;
  const top = view.t - R;
  // Rock goes from the evening's burnt brown to grey-gold in the morning.
  const tone = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], morning))).join(',')})`;
  const rock = tone([92, 60, 44], [132, 114, 98]);
  const lip = tone([168, 104, 70], [222, 202, 168]);
  const riser = tone([60, 38, 28], [92, 80, 70]);
  g.fillStyle = rock;
  g.beginPath();
  g.moveTo(view.l - R, s.y0);
  for (let i = 0; i < s.n; i++) {
    g.lineTo(s.x0 + i * s.sw, s.y0 + i * s.sh);
    g.lineTo(s.x0 + (i + 1) * s.sw, s.y0 + i * s.sh);
  }
  g.lineTo(s.x0 + s.n * s.sw, s.y0 + s.n * s.sh);
  g.lineTo(s.x1 + R, s.y0 + s.n * s.sh);
  g.lineTo(s.x1 + R, bottom);
  g.lineTo(view.l - R, bottom);
  g.closePath();
  g.fill();
  // Stone texture: a shadow under each tread, the joints between blocks, cracks, and loose pebbles.
  for (let i = 0; i < s.n; i++) {
    const x = s.x0 + i * s.sw;
    const y = s.y0 + i * s.sh;
    g.fillStyle = 'rgba(0,0,0,.14)';
    g.fillRect(x, y + 1.6, s.sw, 3);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(x + s.sw * (i % 2 ? 0.35 : 0.6), y + 3, 1.2, s.sh - 2);
    g.fillRect(x - 6, y + s.sh + 6 + (i % 3) * 5, 14 + (i % 4) * 4, 1);
    g.fillStyle = riser;
    g.fillRect(x + 6 + ((i * 7) % 14), y - 1.6, 2.4, 1.6);
  }
  for (let i = 0; i < 14; i++) {
    const x = s.x0 - 120 + i * 47;
    const y = s.y0 + 30 + ((i * 37) % 120);
    g.strokeStyle = 'rgba(0,0,0,.16)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 8, y + 6);
    g.lineTo(x + 5, y + 14);
    g.stroke();
  }
  for (let i = 0; i < s.n; i++) {
    const x = s.x0 + i * s.sw;
    const y = s.y0 + i * s.sh;
    g.fillStyle = lip;
    g.fillRect(x, y, s.sw, 1.6);
    g.fillStyle = riser;
    g.fillRect(x + s.sw - 2, y, 3, s.sh + 1);
  }
  g.fillStyle = lip;
  g.fillRect(s.x0 + s.n * s.sw, s.y0 + s.n * s.sh, s.x1 + R - s.x0 - s.n * s.sw, 1.6);
  // The mountain wall you came out of, with the cave mouth dark behind you.
  g.fillStyle = tone([70, 46, 34], [108, 92, 80]);
  g.beginPath();
  g.moveTo(view.l - R, top);
  g.lineTo(s.x0 - 50, top);
  g.quadraticCurveTo(s.x0 - 10, s.y0 - 150, s.x0 + 6, s.y0);
  g.lineTo(view.l - R, s.y0 + 2);
  g.closePath();
  g.fill();
  g.fillStyle = '#120c09';
  g.beginPath();
  g.moveTo(s.x0 - 70, s.y0 + 1);
  g.lineTo(s.x0 - 70, s.y0 - 52);
  g.quadraticCurveTo(s.x0 - 46, s.y0 - 86, s.x0 - 22, s.y0 - 52);
  g.lineTo(s.x0 - 22, s.y0 + 1);
  g.closePath();
  g.fill();
  g.fillStyle = lip;
  g.fillRect(view.l - R, s.y0, s.x0 - view.l + R, 1.6);
}

// The camera: closer than the game's, following whoever matters, and pushing in while it waits for your shot.
const ZOOM = 1.7;
const AIM_ZOOM = 2.05;
// The cliff is painted this much sharper, so the push-in doesn't blur it.
const BAKE_ZOOM = 1.8;
// Where the rock sits on screen, from the top: low enough to keep sky over everyone, high enough to show the cloud below the drop.
const FLOOR_AT = 0.62;

// ---------- The paper: the top torn off, PARCADEMY and its ten names ----------

// Adrian's names and titles, Nov 6, in the order you meet them. Santa and Shifter are off the list for now; Henry isn't a hero yet.
// Shade added Nov 15 ("the Hush" is mine, unconfirmed). The third field is the hero, where there is one, so a boss's title card can show its number.
export const LIST = [
  ['Ken', 'the Trapper', TRAPPER],
  ['Emman', 'the Poacher', POACHER],
  ['Bourbon', 'the Titan', BOURBON],
  ['Harry', 'the Angler', ANGLER],
  ['Shade', 'the Hush', SHADE],
  ['William', 'the Mechanic', HANDLER],
  ['Mae', 'the Canopy', MAE],
  ['Kalpe', 'the Ninja', NINJA],
  // 12 (Adrian, Nov 20): Dusk is Calli now, her title mine. Allam and Aquilles are off the list.
  ['Calli', 'the Dusk', DUSK],
  // 11 (Adrian, Dec 1): King Henry, "the Cataract" (his palace on the big fall), Area 30's fight; not a hero yet. Euan moved to 03 (LIST2).
  ['Henry', 'the Cataract', null],
  // 10 to 1 are torn off the paper (Adrian, Nov 17): nobody knows them yet.
];
// Numbers count down (Adrian, Nov 15): the first you meet is 20, Number One sits at the top of the file.
export const listNo = (i) => String(20 - i).padStart(2, '0');

// A real hit list (Adrian, Nov 6; made real Dec 1): one typed sheet, Parcademy's letterhead and "MEMBERS OF" over a worn red PARCADEMY
// rubber stamp, the names numbered in pairs across, his crown stamped by each, torn in two between 10 and 11.
// Dec 1 (Adrian), in turns: realism, typewriter type, a real tear, at the bottom of the screen (just over the subtitles and prompts),
// rising into place; then the order: 1 top left, 2 top right, down to 19 bottom left and 20 bottom right, so the struck names go right
// to left, then up. Parker holds the top piece (the letterhead, 1 to 10, whole); the Sniper the bottom one (11 to 20, Parcademy's footer
// and its flag so it still says whose it is, the Boss's thumb in blood and a glass ring from his desk).
// Each piece is baked once per struck set; a frame only stamps it and draws the live pen line.
const PW = 560;
const PM = 26; // room round the sheet for its shadow and the tear's fibres
const PK = 2; // baked at 2 pixels per unit
const TYPE = '"Special Elite", "Courier New", Courier, monospace';
const TYPE_INK = '#1f1b18';
const STAMP_RED = 'rgb(158,28,22)';
// Where number n (1 to 20) is typed: odd on the left, even on the right, two to a line; the lines under the tear sit a little lower.
const rowAt = (n) => {
  const line = Math.floor((n - 1) / 2);
  return { cx: 34 + ((n - 1) % 2) * (PW / 2), ly: 146 + line * 38 + (line >= 5 ? 24 : 0), col: PW / 2 - 52 };
};
// 10 to 1 (LIST2[0] is 10), the half The Boss gave Parker before the Sniper ever saw the list (docs/story.md, Chapter 2).
// Placeholders (Adrian, Dec 1: any names for now); nobody is chosen, except Euan at 03 (Adrian, Nov 29; moved off 11 Dec 1).
// 01 clashes with a standing note (Number One is never named or hinted): a placeholder only.
export const LIST2 = [
  ['Tolland', 'the Warden'],
  ['Ivo', 'the Ferryman'],
  ['Bastien', 'the Chemist'],
  ['Corra', 'the Archer'],
  ['Hollis', 'the Mason'],
  ['Sefa', 'the Courier'],
  ['Dace', 'the Hound'],
  ['Euan', 'the Illusionist'],
  ['Maren', 'the Hand'],
  ['Sorrel', 'the Head'],
];
// The sheet's height (its real foot), and how far the Sniper's piece starts above the tear (room for the tear's band and fibres).
const SHEET_H = 600;
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The tear between 10 and 11, left to right: climbing a little, ragged at every scale, through the gap so no name is cut.
const TEAR = (() => {
  const r = rng(11);
  const pts = [];
  for (let k = 0; k <= 120; k++) {
    const x = (PW * k) / 120;
    const t = k / 120;
    pts.push([x, 332 - t * 4 + Math.sin(t * 9.4 + 1) * 2 + Math.sin(t * 23) * 0.8 + (r() - 0.5) * 1.6 + (r() < 0.06 ? 1.5 + r() * 2.5 : 0)]);
  }
  return pts;
})();
// The cut sides, handled: a slow wave, worn soft, a few small nicks.
const DOG = 26;
const handled = (r) => (pts, x0, y0, x1, y1, nx, ny, n) => {
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const d = Math.sin(t * 5.3 + x0) * 0.7 + (r() - 0.5) * 0.5 - (r() < 0.05 ? 1.4 + r() * 1.4 : 0);
    pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
  }
};
// Parker's piece: the sheet's top (its right corner dog-eared), the tear along its foot.
const OUTLINE_TOP = (() => {
  const side = handled(rng(23));
  const pts = [[0, 0]];
  side(pts, 0, 0, PW - DOG, 0, 0, -1, 70);
  pts.push([PW, DOG]);
  side(pts, PW, DOG, PW, TEAR[TEAR.length - 1][1], 1, 0, 50);
  for (let k = TEAR.length - 1; k >= 0; k--) pts.push(TEAR[k]);
  side(pts, 0, TEAR[0][1], 0, 0, -1, 0, 50);
  return pts;
})();
// The Sniper's piece: the same tear along its top, the sheet's real sides and foot.
const OUTLINE_BOTTOM = (() => {
  const side = handled(rng(29));
  const pts = TEAR.slice();
  side(pts, PW, TEAR[TEAR.length - 1][1], PW, SHEET_H, 1, 0, 60);
  side(pts, PW, SHEET_H, 0, SHEET_H, 0, 1, 70);
  side(pts, 0, SHEET_H, 0, TEAR[0][1], -1, 0, 60);
  return pts;
})();
function sheetPath(g, begin, outline) {
  if (begin) g.beginPath();
  g.moveTo(outline[0][0], outline[0][1]);
  for (const [x, y] of outline) g.lineTo(x, y);
  g.closePath();
}
// Parcademy's mark printed on its paper: the road flag's banner (art.js bannerSprite) in ink, a black swallowtail with a gold trim,
// a gold laurel round a cream point, gold tassels. Hung from (x, y), s its scale (1 is 24 wide, 40 tall).
function emblem(g, x, y, s) {
  const GOLD_INK = 'rgb(176,136,58)';
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const cloth = () => {
    g.beginPath();
    g.moveTo(-12, 0);
    g.lineTo(12, 0);
    g.quadraticCurveTo(12.6, 20, 12, 38);
    g.quadraticCurveTo(5, 33, 0, 30);
    g.quadraticCurveTo(-5, 33, -12, 38);
    g.quadraticCurveTo(-12.6, 20, -12, 0);
    g.closePath();
  };
  cloth();
  g.fillStyle = 'rgba(24,22,22,.9)';
  g.fill();
  g.strokeStyle = GOLD_INK;
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(-9, 2);
  g.quadraticCurveTo(-9.5, 18, -9, 32);
  g.quadraticCurveTo(-4, 29.5, 0, 26.5);
  g.quadraticCurveTo(4, 29.5, 9, 32);
  g.quadraticCurveTo(9.5, 18, 9, 2);
  g.stroke();
  g.fillStyle = GOLD_INK;
  for (const d of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const t = (0.62 + i * 0.36) * d;
      g.beginPath();
      g.ellipse(Math.sin(t) * 6.2, 14 + Math.cos(t) * 6.2, 2.1, 1, t + Math.PI / 2 + d * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = '#efe4c6';
  g.beginPath();
  g.arc(0, 14, 1.8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(40,38,40,.9)';
  g.beginPath();
  g.roundRect(-12.5, -1.5, 25, 4, 1.6);
  g.fill();
  g.fillStyle = GOLD_INK;
  for (const tx of [-12, 12]) {
    g.beginPath();
    g.ellipse(tx, 40, 1.4, 2.4, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
// Typed by a worn machine: each letter sits a hair off the line, its ink heavier or lighter, now and then a ghost strike beside it.
function typed(g, text, x, y, size, r, { align = 'left', track = 0, bold = false, ink = TYPE_INK, fade = 1 } = {}) {
  g.font = `${size}px ${TYPE}`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = ink;
  const chars = [...text];
  const adv = chars.map((c) => g.measureText(c).width + track);
  let cx = align === 'center' ? x - (adv.reduce((a, b) => a + b, 0) - track) / 2 : x;
  chars.forEach((c, k) => {
    if (c !== ' ') {
      const a = fade * (0.74 + r() * 0.24 - (r() < 0.08 ? 0.28 : 0));
      g.save();
      g.translate(cx, y + (r() - 0.5) * 1.1);
      g.rotate((r() - 0.5) * 0.04);
      g.globalAlpha = a;
      g.fillText(c, 0, 0);
      if (bold || r() < 0.18) {
        g.globalAlpha = a * (bold ? 0.6 : 0.2);
        g.fillText(c, 0.55, bold ? 0.2 : -0.35);
      }
      g.restore();
    }
    cx += adv[k];
  });
  g.globalAlpha = 1;
}
// A red felt pen line through the name, the same every time for the same row (the live one matches the baked one): pressed hard where
// it lands, thinning as the hand lifts off, its length and slant its own. Opaque, so it reads red over the type too.
// i: the LIST row (0 is 20).
function penLine(g, i, u) {
  if (u <= 0) return;
  const { cx, ly } = rowAt(20 - i);
  const r = rng(101 + i * 7);
  const x0 = cx + 33 + r() * 4;
  const len = LIST[i][0].length * 10.6 + 16 + r() * 26;
  const tilt = 1 + r() * 3;
  const N = 24;
  const pts = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N;
    pts.push([x0 + len * t, ly - 5.5 + tilt * (0.5 - t) + Math.sin(t * 3.1 + i * 1.7) * 1.1 + (r() - 0.5) * 0.5]);
  }
  const n = u * N;
  g.save();
  g.lineCap = 'round';
  g.strokeStyle = 'rgb(192,36,27)';
  for (let k = 0; k < Math.ceil(n); k++) {
    const t = k / N;
    const f = Math.min(1, n - k);
    const [ax, ay] = pts[k];
    const [bx, by] = pts[k + 1];
    g.lineWidth = (3.9 - 1.6 * t * t) * Math.min(1, 0.55 + t * 9);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f);
    g.stroke();
  }
  // Ink pools where the pen landed.
  blot(g, 'rgb(160,24,18)', pts[0][0] + 0.6, pts[0][1] + 0.2, 1.9, 1.5);
  g.restore();
}
// PARCADEMY in a rubber stamp: a double box, the letters, pressed harder on the left, worn through in specks.
function stampMark(r) {
  const w = 300;
  const h = 62;
  const c = document.createElement('canvas');
  c.width = w * PK;
  c.height = h * PK;
  const s = c.getContext('2d');
  s.scale(PK, PK);
  s.strokeStyle = STAMP_RED;
  s.fillStyle = STAMP_RED;
  s.lineWidth = 3;
  s.strokeRect(4, 4, w - 8, h - 8);
  s.lineWidth = 1.2;
  s.strokeRect(9, 9, w - 18, h - 18);
  s.font = '800 33px Sora, system-ui, sans-serif';
  s.letterSpacing = '6px';
  s.textAlign = 'center';
  s.textBaseline = 'middle';
  s.fillText('PARCADEMY', w / 2 + 3, h / 2 + 2);
  s.globalCompositeOperation = 'destination-out';
  const fadeR = s.createLinearGradient(0, 0, w, 0);
  fadeR.addColorStop(0, 'rgba(0,0,0,0)');
  fadeR.addColorStop(0.6, 'rgba(0,0,0,.12)');
  fadeR.addColorStop(1, 'rgba(0,0,0,.5)');
  s.fillStyle = fadeR;
  s.fillRect(0, 0, w, h);
  s.fillStyle = '#000';
  for (let k = 0; k < 520; k++) {
    s.globalAlpha = 0.4 + r() * 0.6;
    s.beginPath();
    s.arc(r() * w, r() * h, 0.25 + r() * r() * 1.8, 0, Math.PI * 2);
    s.fill();
  }
  // Streaks where the rubber didn't take ink.
  s.globalAlpha = 0.35;
  for (let k = 0; k < 6; k++) s.fillRect(r() * w, 0, 0.6 + r() * 1.6, h);
  return c;
}
// His thumb, in blood: a whorl off its centre, ridges broken where the skin didn't take, heavy in the middle and gone at the rim,
// dragged a little as he let go; a drop that splashed beside it.
function thumbprint(g, x, y, r) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.translate(x, y);
  g.rotate(-0.55);
  // The smear where the thumb slid off.
  const drag = g.createLinearGradient(0, 0, 0, 24);
  drag.addColorStop(0, 'rgba(150,40,34,.28)');
  drag.addColorStop(1, 'rgba(150,40,34,0)');
  g.fillStyle = drag;
  g.beginPath();
  g.ellipse(1, 8, 9, 16, 0.05, 0, Math.PI * 2);
  g.fill();
  const body = g.createRadialGradient(1, 0, 1, 0, 0, 15);
  body.addColorStop(0, 'rgba(160,44,36,.45)');
  body.addColorStop(0.7, 'rgba(160,44,36,.22)');
  body.addColorStop(1, 'rgba(160,44,36,0)');
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 0.95;
  for (let k = 0; k < 11; k++) {
    const rr = 1.6 + k * 1.45;
    const a = Math.max(0, 0.75 - k * 0.065);
    g.strokeStyle = `rgba(128,22,18,${a.toFixed(2)})`;
    g.setLineDash([2 + r() * 9, 0.7 + r() * 1.6, 1 + r() * 4, 0.6 + r()]);
    g.beginPath();
    const a0 = r() * 1.2;
    g.ellipse(1.6 - k * 0.18, -2.5 + k * 0.32, rr * 0.8, rr, 0.12, a0, a0 + Math.PI * (k < 4 ? 2 : 1.35 + r() * 0.3));
    g.stroke();
  }
  g.setLineDash([]);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'multiply';
  blot(g, 'rgb(150,28,22)', x + 27, y + 11, 2.9, 2.6);
  blot(g, 'rgba(110,14,10,.5)', x + 27.6, y + 11.6, 1.6, 1.3);
  for (let k = 0; k < 8; k++) {
    const a = r() * Math.PI * 2;
    const d = 4.2 + r() * 5;
    const s = 0.3 + r() * 0.7;
    blot(g, 'rgb(160,36,28)', x + 27 + Math.cos(a) * d, y + 11 + Math.sin(a) * d, s, s * (0.7 + r() * 0.3), a);
  }
  g.restore();
}
// The two pieces of the one sheet, meeting on the same tear: Parker's (the top, 1 to 10) and the Sniper's (the bottom, 11 to 20).
const PIECES = {
  parker: { outline: OUTLINE_TOP, y0: 0, y1: 344, fy: 182, seed: 13 },
  sniper: { outline: OUTLINE_BOTTOM, y0: 318, y1: SHEET_H, fy: 468, seed: 7 },
};
const paperBakes = new Map();
let paperFont = false;
function bakePaper(struck, piece = 'sniper') {
  if (!paperFont && document.fonts) {
    paperFont = document.fonts.check(`16px "Special Elite"`);
    if (!paperFont && !bakePaper.asked) {
      bakePaper.asked = true;
      document.fonts.load(`16px "Special Elite"`);
    }
  }
  const key = `${struck.join(',')}|${paperFont}`;
  const old = paperBakes.get(piece);
  if (old?.key === key) return old.c;
  const P = PIECES[piece];
  const top = piece === 'parker';
  const H = P.y1 - P.y0;
  const c = old?.c ?? document.createElement('canvas');
  c.width = (PW + PM * 2) * PK;
  c.height = (H + PM * 2) * PK;
  const g = c.getContext('2d');
  g.setTransform(PK, 0, 0, PK, PM * PK, (PM - P.y0) * PK);
  const r = rng(P.seed);
  const path = (begin = true) => sheetPath(g, begin, P.outline);

  // Its shadow on whatever it's held over, soft, then the sheet itself.
  g.save();
  g.shadowColor = 'rgba(0,0,0,.6)';
  g.shadowBlur = 18 * PK;
  g.shadowOffsetX = 5 * PK;
  g.shadowOffsetY = 9 * PK;
  path();
  g.fillStyle = '#e9dfc8';
  g.fill();
  g.restore();

  g.save();
  path();
  g.clip();
  // Light across it from the upper left.
  const lit = g.createLinearGradient(0, P.y0, PW, P.y1);
  lit.addColorStop(0, 'rgba(255,250,236,.35)');
  lit.addColorStop(1, 'rgba(90,60,20,.12)');
  g.fillStyle = lit;
  g.fillRect(-10, P.y0 - 10, PW + 20, H + 20);
  // Handled: wide, soft unevenness, a little lighter here, a little darker there.
  for (let k = 0; k < 16; k++) {
    const x = r() * PW;
    const y = P.y0 + r() * H;
    const rad = 40 + r() * 110;
    const tint = r() < 0.55 ? '120,88,40' : '255,252,240';
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${tint},${tint[0] === '1' ? 0.05 : 0.09})`);
    gr.addColorStop(1, `rgba(${tint},0)`);
    g.fillStyle = gr;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Folded: each panel lies at its own slant, shade running soft into the valley of each crease and a lit ridge beside it.
  // The long crease runs through both pieces; each has its own cross crease (Parker folded his half again).
  const FX = PW / 2 + 1;
  const FY = P.fy;
  const band = (x0, y0, x1, y1, from, to) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, from);
    gr.addColorStop(1, to);
    g.fillStyle = gr;
    g.fillRect(Math.min(x0, x1) - (y0 === y1 ? 0 : 999), Math.min(y0, y1) - (x0 === x1 ? 0 : 999), Math.abs(x1 - x0) || 2000, Math.abs(y1 - y0) || 2000);
  };
  g.fillStyle = 'rgba(60,40,15,.035)';
  g.fillRect(FX, P.y0, PW, H);
  band(FX, 0, FX + 30, 0, 'rgba(70,46,18,.11)', 'rgba(70,46,18,0)');
  band(FX - 16, 0, FX, 0, 'rgba(255,252,240,0)', 'rgba(255,252,240,.22)');
  band(0, FY, 0, FY + 24, 'rgba(70,46,18,.09)', 'rgba(70,46,18,0)');
  band(0, FY - 12, 0, FY, 'rgba(255,252,240,0)', 'rgba(255,252,240,.18)');
  // The fibres of the paper.
  for (let k = 0; k < 7.6 * H; k++) {
    const x = r() * PW;
    const y = P.y0 + r() * H;
    const a = r() * Math.PI;
    const l = 1.5 + r() * 5;
    g.strokeStyle = r() < 0.5 ? `rgba(90,64,30,${(0.03 + r() * 0.05).toFixed(3)})` : `rgba(255,252,240,${(0.05 + r() * 0.08).toFixed(3)})`;
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  // The crease lines themselves: never quite straight, pressed harder in places.
  const crease = (x0, y0, x1, y1, nx, ny) => {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const t = k / 30;
      const d = Math.sin(t * 7 + x0) * 0.8 + (r() - 0.5) * 0.6;
      pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
    }
    for (const [o, ink, w] of [[0, 'rgba(80,54,22,.2)', 0.8], [0.9, 'rgba(255,253,244,.5)', 0.8]]) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.setLineDash([20 + r() * 50, 2 + r() * 8, 8 + r() * 30, 1 + r() * 4]);
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x + nx * o, y + ny * o);
      g.stroke();
    }
    g.setLineDash([]);
  };
  crease(FX, P.y0, FX + 2, P.y1, 1, 0);
  crease(0, FY, PW, FY - 2, 0, 1);
  // Age: the edges browned, soft all the way in, deepest at the rim.
  g.save();
  g.beginPath();
  g.rect(-300, P.y0 - 300, PW + 600, H + 600);
  path(false);
  g.fillStyle = '#8a6630';
  for (const [blur, ink] of [[40, 'rgba(130,88,34,.4)'], [6, 'rgba(120,80,30,.3)']]) {
    g.shadowColor = ink;
    g.shadowBlur = blur * PK;
    g.fill('evenodd');
  }
  g.restore();
  // Foxing: brown specks, more of them near the edges.
  for (let k = 0; k < 70; k++) {
    const edge = r() < 0.6;
    const x = edge ? (r() < 0.5 ? r() * 60 : PW - r() * 60) : r() * PW;
    const y = P.y0 + r() * H;
    blot(g, `rgba(150,96,40,${(0.06 + r() * 0.14).toFixed(3)})`, x, y, 0.5 + r() * r() * 3.4, 0.5 + r() * r() * 3);
  }
  // A glass was set down on the Sniper's piece once, on the Boss's desk: the dried tide line, heavier where the water pooled, broken
  // where it barely wet it. Parker's piece went into a pocket: dirt rubbed into the folds' crossing.
  if (!top) {
    for (let k = 0; k < 70; k++) {
      const a0 = (k / 70) * Math.PI * 2;
      const rad = 42 + Math.sin(a0 * 3 + 1) * 1.6 + (r() - 0.5) * 0.8;
      const heavy = 0.5 + 0.5 * Math.sin(a0 + 2.2);
      if (r() < 0.12) continue;
      g.strokeStyle = `rgba(140,96,40,${(0.05 + heavy * 0.16).toFixed(3)})`;
      g.lineWidth = 0.7 + heavy * 1.2;
      g.beginPath();
      g.ellipse(PW - 120, 448, rad * 1.04, rad, 0.3, a0, a0 + (Math.PI * 2) / 70 + 0.01);
      g.stroke();
    }
  } else {
    const gr = g.createRadialGradient(FX, FY, 0, FX, FY, 70);
    gr.addColorStop(0, 'rgba(90,70,45,.16)');
    gr.addColorStop(1, 'rgba(90,70,45,0)');
    g.fillStyle = gr;
    g.fillRect(FX - 70, FY - 70, 140, 140);
  }
  g.restore();

  if (top) {
    // The dog-eared corner at the top right, folded over onto the front: its back shows, darker, a little shadow under it, the fold lit.
    g.save();
    g.shadowColor = 'rgba(60,40,15,.35)';
    g.shadowBlur = 3 * PK;
    g.shadowOffsetX = -1 * PK;
    g.shadowOffsetY = 1.4 * PK;
    g.beginPath();
    g.moveTo(PW - DOG, 0);
    g.lineTo(PW, DOG);
    g.lineTo(PW - DOG + 1.5, DOG - 1.5);
    g.closePath();
    const back = g.createLinearGradient(PW - DOG / 2, DOG / 2, PW - DOG, DOG);
    back.addColorStop(0, '#e2d6ba');
    back.addColorStop(1, '#cbbb98');
    g.fillStyle = back;
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,252,240,.75)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(PW - DOG, 0);
    g.lineTo(PW, DOG);
    g.stroke();
  }

  // The words: typed, a red stamp over the heading, a typed rule under it.
  g.save();
  path();
  g.clip();
  if (top) {
    // Parcademy's letterhead: its flag at the corner, then the heading.
    emblem(g, 48, 12, 1.05);
    typed(g, 'MEMBERS OF', PW / 2, 42, 15, r, { align: 'center', track: 5, bold: true });
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.9;
    g.translate(PW / 2, 80);
    g.rotate(-0.035);
    g.drawImage(stampMark(r), -150, -31, 300, 62);
    g.restore();
    typed(g, '='.repeat(46), PW / 2, 122, 12, r, { align: 'center', fade: 0.55 });
  }
  // His crown as a small rubber stamp: the ink took unevenly, worn through in specks.
  const crownInk = document.createElement('canvas');
  crownInk.width = 80;
  crownInk.height = 56;
  const ci = crownInk.getContext('2d');
  ci.setTransform(4, 0, 0, 4, 40, 34);
  crown(ci, 0, 0, 2.3, STAMP_RED, null);
  ci.setTransform(1, 0, 0, 1, 0, 0);
  ci.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 40; k++) {
    ci.globalAlpha = 0.3 + r() * 0.7;
    ci.beginPath();
    ci.arc(r() * 80, r() * 56, 0.6 + r() * 2.2, 0, Math.PI * 2);
    ci.fill();
  }
  // Number n's line, typed with its own seed.
  const row = (n, name, title) => {
    const { cx, ly, col } = rowAt(n);
    const q = rng(500 + n * 31);
    typed(g, `${String(n).padStart(2, '0')}.`, cx, ly, 17, q, { bold: true });
    typed(g, name.toUpperCase(), cx + 40, ly, 17, q, { track: 1, bold: true });
    typed(g, title, cx + 40, ly + 15, 12, q, { fade: 0.8 });
    // His crown, stamped small and unevenly by each name.
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.6 + q() * 0.35;
    g.translate(cx + col - 6, ly - 5);
    g.rotate((q() - 0.5) * 0.2);
    g.drawImage(crownInk, -10, -8, 20, 14);
    g.restore();
  };
  if (top) LIST2.forEach(([name, title], k) => row(10 - k, name, title));
  else {
    LIST.forEach(([name, title], i) => {
      row(20 - i, name, title);
      if (struck.includes(i)) penLine(g, i, 1);
    });
    // Parcademy's footer, so the piece still says whose it is: a typed rule, its flag, its name, the line under it.
    typed(g, '-'.repeat(62), PW / 2, 549, 11, r, { align: 'center', fade: 0.45 });
    emblem(g, 50, 557, 0.72);
    typed(g, 'PARCADEMY', 74, 572, 14, r, { track: 4, bold: true });
    typed(g, 'Roll of members. Not to leave the house.', 74, 587, 10.5, r, { fade: 0.8 });
    // His blood, from the coat: a thumb on the corner where he held it, and a drop.
    thumbprint(g, PW - 52, 562, r);
  }
  g.restore();

  // Where the sheet was ripped in two the paper's core shows: a pale ragged band over the ink, loose fibres hanging out of it.
  // The Sniper's half kept the wide band; Parker's has the thin one.
  const side = top ? -1 : 1;
  g.beginPath();
  for (const [x, y] of TEAR) g.lineTo(x, y);
  for (let k = TEAR.length - 1; k >= 0; k--) g.lineTo(TEAR[k][0], TEAR[k][1] + side * (top ? 0.4 + r() * 0.9 : 0.9 + r() * 1.8));
  g.closePath();
  g.fillStyle = top ? 'rgba(253,250,240,.7)' : 'rgba(253,250,240,.92)';
  g.fill();
  g.lineWidth = 0.5;
  for (let k = 0; k < 220; k++) {
    const t = r() * (TEAR.length - 1);
    const [ax, ay] = TEAR[Math.floor(t)];
    const [bx, by] = TEAR[Math.ceil(t)];
    const f = t % 1;
    const x = ax + (bx - ax) * f;
    const y = ay + (by - ay) * f + side * 0.8;
    const a = (-side * Math.PI) / 2 + (r() - 0.5) * 1.6;
    const l = 1 + r() * r() * 4.5;
    g.strokeStyle = `rgba(250,246,234,${(0.5 + r() * 0.4).toFixed(2)})`;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5), y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }

  paperBakes.set(piece, { key, c });
  return c;
}
const smooth = (t) => t * t * (3 - 2 * t);
// Where a piece sits: at the bottom, its foot just over the subtitles and prompts (a phone's have no bars under them), rising into place
// as it fades in. Returns the transform's numbers.
function placePaper(g, view, alpha, h) {
  const foot = PHONE ? view.t + view.h * 0.97 - 84 : view.t + view.h * 0.9 - 96;
  const s = Math.min(PHONE ? 0.8 : 1.2, (view.w * 0.68) / PW, (foot - view.t - view.h * (PHONE ? 0.03 : 0.1) - 16) / h);
  const rise = (1 - smooth(Math.max(0, Math.min(1, alpha)))) * 70;
  const x = view.l + view.w / 2 - (PW * s) / 2;
  const y = foot - h * s + rise;
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(6,7,8,.55)';
  g.fillRect(view.l, view.t, view.w, view.h);
  g.save();
  g.translate(x + (PW * s) / 2, y + (h * s) / 2);
  g.rotate(-0.012);
  g.scale(s, s);
  g.translate(-PW / 2, -h / 2);
  return foot + rise;
}
// A piece of the list, stamped where placePaper put it, in sheet units (its y0 at the top).
function stampPiece(g, piece, struck) {
  const P = PIECES[piece];
  g.translate(0, -P.y0);
  g.drawImage(bakePaper(struck, piece), -PM, P.y0 - PM, PW + PM * 2, P.y1 - P.y0 + PM * 2);
}
// His piece built before it shows, its typewriter font first (Dec 13): it used to build as it came up, then again when the font landed.
export const warmPaper = () => document.fonts?.load('16px "Special Elite"')?.then(() => bakePaper([]), () => {});
// The Sniper's piece, 11 to 20. struck: LIST rows already crossed out. live: { i, u }, the row being crossed out now, u from 0 to 1.
export function drawPaper(g, view, alpha, struck = [], live = null) {
  const P = PIECES.sniper;
  const foot = placePaper(g, view, alpha, P.y1 - P.y0);
  // The row being crossed out now is drawn live, even though the save already counts it beaten.
  stampPiece(g, 'sniper', live ? struck.filter((i) => i !== live.i) : struck);
  if (live) penLine(g, live.i, live.u);
  g.restore();
  g.globalAlpha = 1;
  return foot;
}
// Parker's piece (Chapter 2): the letterhead and 1 to 10, whole. Nothing plays it yet.
export function drawParkerPaper(g, view, alpha) {
  const P = PIECES.parker;
  const foot = placePaper(g, view, alpha, P.y1 - P.y0);
  stampPiece(g, 'parker', []);
  g.restore();
  g.globalAlpha = 1;
  return foot;
}
const PHONE = !!document.documentElement?.classList.contains('touch');

// ---------- Film touches for every beat (Adrian, Nov 6: "make it cinematic"): bars, a vignette, dust in the light, birds, drips, bats ----------

// The darkened corners, baked once per screen size.
function bakeVignette(view, q) {
  const c = document.createElement('canvas');
  c.width = Math.round(view.w * q);
  c.height = Math.round(view.h * q);
  const g = c.getContext('2d');
  const r = Math.hypot(c.width, c.height) / 2;
  const v = g.createRadialGradient(c.width / 2, c.height / 2, r * 0.45, c.width / 2, c.height / 2, r);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.5)');
  g.fillStyle = v;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

// Specks of dust drifting through the light. The same every time: each one's place comes from the clock, not from stored state.
function drawMotes(g, cv, clock, color, n = 34, area = null) {
  const a = area ?? cv;
  g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const sx = (i * 0.618034) % 1;
    const sy = (i * 0.414214 + 0.3) % 1;
    const speed = 0.006 + (i % 5) * 0.002;
    const x = a.l + ((sx * a.w + clock * speed) % a.w);
    const y = a.t + ((sy * a.h - clock * speed * 0.5 + a.h * 4) % a.h) + Math.sin(clock / 900 + i) * 6;
    g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(clock / 1300 + i * 1.7));
    const s = 1 + (i % 3) * 0.5;
    g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
}

// Gusts: thin streaks of wind running across the ledge now and then.
function drawWind(g, cv, clock) {
  g.strokeStyle = 'rgba(255,236,206,.28)';
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const period = 2600 + i * 370;
    const u = ((clock + i * 811) % period) / period;
    if (u > 0.4) continue;
    const x = cv.l - 60 + (u / 0.4) * (cv.w + 120);
    const y = cv.t + cv.h * (0.25 + ((i * 0.37) % 0.5));
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 22, y - 3, x + 46, y + 1);
    g.stroke();
  }
}

// A flock crossing the sky, dark against it. u: 0 to 1 across the screen.
function drawFlock(g, cv, u, clock, n, color) {
  g.strokeStyle = color;
  g.lineWidth = 1.4;
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = cv.l - 80 + u * (cv.w + 160) - i * 16 - (i % 2) * 7;
    const y = cv.t + cv.h * 0.16 + (i % 3) * 7 + Math.sin(clock / 650 + i) * 4;
    const flap = Math.sin(clock / 85 + i * 1.4);
    const s = 0.8 + (i % 2) * 0.25;
    g.beginPath();
    g.moveTo(x - 6 * s, y - flap * 4 * s);
    g.quadraticCurveTo(x - 2.5 * s, y - 1.5 * s, x, y);
    g.quadraticCurveTo(x + 2.5 * s, y - 1.5 * s, x + 6 * s, y - flap * 4 * s);
    g.stroke();
  }
}

function drawBat(g, x, y, flap) {
  g.fillStyle = '#0b0807';
  g.beginPath();
  g.ellipse(x, y, 3, 2.2, 0, 0, Math.PI * 2);
  g.fill();
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + d * 8, y - 4 - flap * 4);
    g.lineTo(x + d * 5, y + 1);
    g.lineTo(x + d * 11, y + 1 - flap * 2);
    g.closePath();
    g.fill();
  }
}

// ---------- The scene ----------

// onDone runs once, whether it finished or was skipped.
export function createOpening(name, onDone) {
  const script = beats(name || 'You');
  let at = 0;
  let t = 0;
  let line = 0;
  let lineAt = 0;
  let last = null;
  let held = 0;
  let windAt = 0;
  let done = false;
  let flash = 0;
  let back = null;
  // Pictures baked once per screen size: the cliff, the cave, and the evening and morning skies for the stairs.
  let bakes = {};
  let bake = null;
  // The screen, in world units, for the beats laid out from it.
  let V = null;
  let cam = null;
  let hat = null;
  // 0 to 1: how far he's turned his head back to you while crawling. He looks back for his own lines.
  let look = 0;
  const pebbles = [];
  // Every beat's film touches: the clock since the scene began, loose particles, and sounds already played.
  let clock = 0;
  let vignette = null;
  let stepIdx = null;
  let bloodAt = 0;
  const parts = [];
  const dripIdx = [];
  const said = new Set();
  const once = (k, fn) => {
    if (!said.has(k)) {
      said.add(k);
      fn();
    }
  };
  const puff = (x, y, n, color, up = 0.6) => {
    for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 0.7, vy: -Math.random() * up, g: 0.02, life: 420 + Math.random() * 250, max: 650, s: 1.6 + Math.random() * 1.8, c: color });
  };
  function drawParts(g) {
    for (const d of parts) {
      g.globalAlpha = Math.max(0, Math.min(1, d.life / d.max) * 0.9);
      g.fillStyle = d.c;
      g.fillRect(d.x - d.s / 2, d.y - d.s / 2, d.s, d.s);
    }
    g.globalAlpha = 1;
  }

  const beat = () => script[at];
  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };

  function advance() {
    at++;
    t = 0;
    line = 0;
    lineAt = 0;
    const k = beat()?.k;
    if (!k) return finish();
    if (k === 'edge') for (let i = 0; i < 5; i++) pebbles.push({ x: EDGE - 6 + Math.random() * 8, y: FLOOR, vx: 0.4 + Math.random() * 0.8, vy: -Math.random() * 1.5, d: i * 180 });
    if (k === 'black') {
      play('snipe');
      flash = 1;
    }
    if (k === 'throw') play('throw');
    if (k === 'paper') play('paper');
  }

  // Where everyone is during a beat, u running 0 to 1 over its movement.
  function pose(k, u) {
    const crawlTo = EDGE - 60;
    switch (k) {
      case 'crawl': {
        // Slow on both sides (Adrian, Nov 6): a heavy drag every two seconds or so, and you walking behind, never hurrying.
        // That pace is 11.5 s from x 300; a shorter beat starts him nearer the edge at the same speed, ending on the same pose.
        const d = beat().ms / 11500;
        return { boss: { kind: 'crawl', x: mix(crawlTo - (crawlTo - 300) * d, crawlTo, u), c: 5 - (1 - u) * 5 * d }, me: mix(300 - 240 * d, 300, u), walking: u < 1, gun: 'low' };
      }
      case 'edge':
        return { boss: u < 0.55 ? { kind: 'crawl', x: mix(crawlTo, EDGE - 34, u / 0.55), c: 5 + u * 1.4 } : { kind: 'sit', x: EDGE - 40, plead: 0, coat: 0 }, me: 300, gun: 'low' };
      case 'beg':
        return { boss: { kind: 'sit', x: EDGE - 40, plead: 1, coat: 0 }, me: mix(300, 420, ease(u)), walking: u < 1, gun: 'low' };
      case 'reach':
        return { boss: { kind: 'sit', x: EDGE - 40, plead: 1, coat: ease(u) }, me: 420, gun: 'low' };
      case 'lie':
      case 'aim':
        return { boss: { kind: 'sit', x: EDGE - 40, plead: 1, coat: 1 }, me: 420, gun: 'aim' };
      case 'lift':
        // Held out over the drop by his collar, feet off the rock.
        // Held out over the drop by his collar at your shoulder height, so your arm stays its normal length.
        return { boss: { kind: 'held', x: EDGE + 13, y: 377 }, me: EDGE - 11, reach: [EDGE + 6, 383], gun: 'back' };
      case 'throw': {
        // A heave out over the drop, then down into the cloud. Never a landing.
        const fly = clamp01((u - 0.12) / 0.88);
        return { boss: { kind: 'fly', x: EDGE + 12 + fly * 260, y: 377 - Math.sin(fly * Math.PI * 0.55) * 80 + fly * fly * 340, spin: fly * 5 }, me: EDGE - 11, reach: u < 0.14 ? [EDGE + 6, 383] : null, paper: u, gun: 'back' };
      }
      case 'cave':
        return { place: 'cave', me: mix(V.l + 40, V.l + V.w - 80, u), walking: u < 1, gun: 'back', list: true };
      case 'stairs':
      case 'end': {
        const s = stairsOf(V);
        const m = k === 'end' ? 1 : u;
        const x = mix(s.x0 - 46, s.x0 + s.n * s.sw + 60, m);
        return { place: 'stairs', s, me: x, meY: stairY(s, x), walking: m < 1, gun: 'back', list: true, morning: m };
      }
      default:
        return { me: EDGE - 11, paper: 1, gun: 'back' };
    }
  }

  function drawWorld(g, view, cv, back, now) {
    const b = beat();
    const u = b.ms ? clamp01(t / b.ms) : 1;
    const p = pose(b.k, u);
    g.drawImage(back, view.l - Art.SHAKE_ROOM, view.t - Art.SHAKE_ROOM, view.w + Art.SHAKE_ROOM * 2, view.h + Art.SHAKE_ROOM * 2);
    Art.drawLavaBack(g, cv, now);
    view = cv;
    drawMotes(g, cv, clock, '#ffd9a0');
    drawWind(g, cv, clock);
    if (b.k === 'crawl') drawFlock(g, cv, clamp01(t / 10000), clock, 6, 'rgba(30,16,12,.8)');
    // His blood across the rock, as far as he's dragged himself: a red trail, with darker smears where his hand pushed off. No gore.
    const bx = p.boss && p.boss.kind !== 'held' && p.boss.kind !== 'fly' ? p.boss.x - 20 : EDGE - 50;
    g.fillStyle = 'rgba(128,14,12,.82)';
    g.beginPath();
    g.moveTo(view.l - 30, FLOOR + 1);
    for (let x = view.l - 30; x < bx; x += 18) g.lineTo(x, FLOOR + 1 + Math.sin(x * 0.07) * 0.8);
    g.lineTo(bx, FLOOR + 3.5);
    for (let x = bx; x > view.l - 30; x -= 18) g.lineTo(x, FLOOR + 3.2 + Math.sin(x * 0.11) * 1.2);
    g.closePath();
    g.fill();
    for (let x = 330; x < bx - 10; x += 64) blot(g, 'rgba(84,8,8,.85)', x + Math.sin(x) * 8, FLOOR + 2.6, 5 + Math.sin(x * 3) * 1.5, 1.6);
    for (const s of pebbles) {
      if (now < s.d + (s.t0 ??= now)) continue;
      s.vy += 0.35;
      s.x += s.vx;
      s.y += s.vy;
      g.fillStyle = '#4a3a30';
      g.fillRect(s.x - 2, s.y - 2, 4, 3);
    }
    // His hat comes off as he turns over at the edge and tumbles into the cloud.
    if (b.k === 'edge' && u >= 0.55 && !hat) hat = { x: EDGE - 31, y: FLOOR - 66, vx: 1.3, vy: -2.4, r: 0 };
    if (hat && hat.y < FLOOR + 400) {
      hat.vy += 0.16;
      hat.x += hat.vx;
      hat.y += hat.vy;
      hat.r += 0.07;
      fallingHat(g, hat);
    }
    if (p.boss) {
      const { kind, x } = p.boss;
      if (kind === 'crawl') lit(g, x, FLOOR, (h) => crawling(h, p.boss.c, look, !hat), BIG);
      else if (kind === 'sit') {
        // His hands won't stay still once he's talking for his life, and worse with the rifle on him.
        const shake = b.k === 'edge' ? 0 : Math.sin(now / 38) * (b.k === 'aim' ? 1.1 : 0.55);
        lit(g, x, FLOOR, (h) => sitting(h, p.boss.plead, p.boss.coat, shake), BIG);
      } else if (kind === 'held') lit(g, x, p.boss.y, (h) => hanging(h, Math.sin(now / 300)), BIG);
      else {
        g.save();
        g.translate(p.boss.x, p.boss.y + 30);
        g.rotate(p.boss.spin);
        lit(g, 0, -30, (h) => hanging(h, 0, 1, true), BIG);
        g.restore();
      }
    }
    you(g, p, now);
    // The scrap of coat left in your fist, then the roll of paper bouncing to a stop at your boot.
    if (p.paper !== undefined) {
      const r = clamp01((p.paper - 0.1) / 0.6);
      const px = mix(EDGE - 34, p.me - 18, ease(r));
      const py = FLOOR - 5 - Math.abs(Math.sin(r * Math.PI * 2.5)) * (1 - r) * 40;
      if (p.paper > 0.1) {
        g.save();
        g.translate(px, py);
        g.rotate(-r * 9);
        g.fillStyle = '#f3e2b8';
        g.strokeStyle = '#060708';
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(-9, -4, 18, 8, 3);
        g.fill();
        g.stroke();
        g.restore();
      }
      if (p.paper < 0.5 && b.k === 'throw') {
        g.fillStyle = C.coat;
        g.fillRect(EDGE - 4, 350 + p.paper * 140, 9, 12);
      }
    }
    drawParts(g);
    Art.drawLavaFront(g, view, now);
  }

  // The walk down: the cave, or the stairs with the evening sky giving way to the morning one.
  function drawWalk(g, view, cv, p, now) {
    const R = Art.SHAKE_ROOM;
    const full = (c) => g.drawImage(c, view.l - R, view.t - R, view.w + R * 2, view.h + R * 2);
    if (p.place === 'cave') {
      full(bake('cave'));
      // Dust hanging in the light from the way out.
      drawMotes(g, cv, clock, '#ffc88a', 26, { l: view.l + view.w - 260, t: FLOOR - 170, w: 260, h: 170 });
      caveLife(g, view, now);
      you(g, p, now, 'rgba(22,11,7,.42)');
      return drawParts(g);
    }
    full(bake('dusk'));
    g.globalAlpha = p.morning;
    full(bake('morning'));
    g.globalAlpha = 1;
    Art.drawLavaBack(g, cv, now);
    drawMotes(g, cv, clock, p.morning > 0.5 ? '#fff4d8' : '#ffd9a0');
    if (beat().k === 'stairs') drawFlock(g, cv, clamp01(t / 9000), clock, 5, `rgba(${Math.round(mix(40, 70, p.morning))},${Math.round(mix(24, 60, p.morning))},${Math.round(mix(20, 56, p.morning))},.8)`);
    drawStairs(g, cv, p.s, p.morning);
    you(g, p, now, `rgba(255,120,50,${(0.13 * (1 - p.morning)).toFixed(3)})`);
    drawParts(g);
    Art.drawLavaFront(g, cv, now);
  }

  // Water dripping from the cave roof, each drop with its own rhythm and a little splash; two bats bursting out past you to the light.
  const DRIPS = [0.16, 0.37, 0.58, 0.8];
  function caveLife(g, view, now) {
    const b = beat();
    DRIPS.forEach((f, i) => {
      const x = view.l + view.w * f;
      const roof = FLOOR - 140 + Math.sin(x * 0.013) * 18;
      const period = 2300 + i * 610;
      const at = clock + i * 700;
      const n = Math.floor(at / period);
      const ph = at % period;
      if (dripIdx[i] !== undefined && dripIdx[i] !== n && b.k === 'cave') play('drip');
      dripIdx[i] = n;
      g.fillStyle = 'rgba(190,210,220,.75)';
      if (ph < 520) {
        const y = roof + (FLOOR - roof) * (ph / 520) ** 2;
        g.beginPath();
        g.ellipse(x, y, 1.4, 2.6, 0, 0, Math.PI * 2);
        g.fill();
      } else if (ph < 820) {
        const u = (ph - 520) / 300;
        g.strokeStyle = `rgba(190,210,220,${(0.7 * (1 - u)).toFixed(2)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(x, FLOOR, 3 + u * 9, 1 + u * 2, 0, 0, Math.PI * 2);
        g.stroke();
      }
    });
    if (b.k === 'cave' && t > 2600 && t < 5200) {
      once('bats', () => play('flap'));
      const u = (t - 2600) / 2600;
      for (let i = 0; i < 2; i++) drawBat(g, view.l - 40 + u * (view.w + 80) - i * 26, FLOOR - 120 + i * 14 + Math.sin(t / 140 + i) * 8, Math.sin(t / 45 + i * 2));
    }
  }

  // Where the camera wants to be for this beat: the middle of whoever is in it.
  function aimAt(b, p) {
    if (p.place) return { x: p.me, y: p.meY ?? FLOOR, z: ZOOM };
    if (b.k === 'lift' || b.k === 'look' || b.k === 'paper' || b.k === 'out') return { x: EDGE - 20, z: ZOOM };
    if (b.k === 'throw') return { x: mix(EDGE - 20, p.boss.x, 0.35), z: ZOOM };
    const x = p.boss ? (p.me + p.boss.x) / 2 : p.me;
    return { x, z: b.k === 'aim' ? AIM_ZOOM : ZOOM };
  }

  return {
    // keys: what's held right now, the game's own bits. Returns nothing; calls onDone at the end.
    frame(g, view, q, keys, now) {
      if (done) return;
      V = view;
      const key = `${view.w},${view.h},${q}`;
      if (bakes.key !== key) bakes = { key };
      bake = (mode) => (bakes[mode] ??= mode === 'cave' ? bakeCave(view, q * BAKE_ZOOM) : Art.bakeCliff(view, q * BAKE_ZOOM, mode));
      back = bake('cliff');
      const dt = last === null ? 0 : Math.min(100 * ffRate(), now - last);
      last = now;
      t += dt;
      const pressed = keys & ~held;
      held = keys;
      if (now - windAt > 2600) {
        windAt = now;
        play('gust');
      }
      const b = beat();
      if (b.aim && pressed & KEY.SHOOT) return advance();
      // Lines: each gets its reading time, and Shoot moves on once it's been up a moment.
      const lines = b.lines ?? [];
      // A beat's `wait` holds its first line back.
      if (t >= (b.wait ?? 0)) lineAt += dt;
      if (b.close && line >= lines.length && lineAt > 400 && pressed & KEY.SHOOT) return advance();
      if (line < lines.length) {
        if (lineAt > readMs(lines[line].text) || (pressed & KEY.SHOOT && lineAt > 300)) {
          line++;
          lineAt = 0;
        }
      }
      if (!b.aim && !b.close && t >= (b.ms ?? 0) && line >= lines.length) return advance();
      const talking = b.k === 'crawl' && lines[line]?.who === BOSS;
      look += ((talking ? 1 : 0) - look) * Math.min(1, dt / 250);

      const p = pose(b.k, b.ms ? clamp01(t / b.ms) : 1);
      clock += dt;
      for (const d of parts) {
        d.vy += d.g * (dt / 16.7);
        d.x += d.vx * (dt / 16.7);
        d.y += d.vy * (dt / 16.7);
        d.life -= dt;
      }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
      // Footsteps: a puff of dust and a soft step each stride.
      if (p.walking) {
        const idx = Math.floor(p.me / 22);
        if (stepIdx !== null && idx !== stepIdx) {
          play('step');
          puff(p.me + 4, p.meY ?? FLOOR, 4, p.place === 'cave' ? '#4a3a2e' : '#b8a48c');
        }
        stepIdx = idx;
      } else stepIdx = null;
      // He bleeds as he drags himself along: a drop now and then.
      if (b.k === 'crawl' && clock - bloodAt > 650) {
        bloodAt = clock;
        parts.push({ x: p.boss.x - 14, y: FLOOR - 9, vx: 0, vy: 0.4, g: 0.25, life: 260, max: 260, s: 2.4, c: '#8f1010' });
      }
      // In the dark after the shot, a flock scatters somewhere below.
      if (b.k === 'black' && t > 600) once('flock', () => play('flock'));
      if (b.k === 'stairs' && t > 1500) once('chirp1', () => play('chirp'));
      if (b.k === 'stairs' && t > 5600) once('chirp2', () => play('chirp'));
      const want = aimAt(b, p);
      cam ??= { y: FLOOR, ...want };
      // Eases after the action, and creeps in slowly while it waits on you.
      const follow = Math.min(1, dt / (b.k === 'aim' ? 1800 : 450));
      cam.x += (want.x - cam.x) * follow;
      cam.z += (want.z - cam.z) * follow;
      cam.y += ((want.y ?? FLOOR) - cam.y) * follow;
      const vw = view.w / cam.z;
      const vh = view.h / cam.z;
      const room = Art.SHAKE_ROOM - 2;
      const cv = {
        l: Math.max(view.l - room, Math.min(view.l + view.w + room - vw, cam.x - vw / 2)),
        t: Math.max(view.t - room, Math.min(view.t + view.h + room - vh, cam.y - vh * FLOOR_AT)),
        w: vw,
        h: vh,
      };
      // A world point, as it lands on the real screen: bubbles keep their normal size however close the camera is.
      const onScreen = (x, y) => [view.l + (x - cv.l) * cam.z, view.t + (y - cv.t) * cam.z];
      const cut = b.k === 'dark' || b.k === 'black';
      if (!cut) {
        g.setTransform(q * cam.z, 0, 0, q * cam.z, -cv.l * q * cam.z, -cv.t * q * cam.z);
        if (p.place) drawWalk(g, view, cv, p, now);
        else drawWorld(g, view, cv, back, now);
      }
      g.setTransform(q, 0, 0, q, -view.l * q, -view.t * q);
      if (!cut) {
        if (!vignette || vignette.key !== key) vignette = Object.assign(bakeVignette(view, q), { key });
        g.drawImage(vignette, view.l, view.t, view.w, view.h);
      }
      // Fades: in from the dark at the start and after the shot, out at the end. The shot itself is a hard cut, no fade.
      const fade = b.k === 'dark' || b.k === 'black' ? 1 : b.k === 'crawl' ? 1 - clamp01(t / 1800) : b.k === 'lift' ? 1 - clamp01(t / 900) : b.k === 'out' ? clamp01(t / 1400) : b.k === 'cave' ? 1 - clamp01(t / 1200) : b.k === 'end' ? clamp01(t / 1600) : 0;
      if (fade > 0) {
        g.fillStyle = `rgba(0,0,0,${fade})`;
        g.fillRect(view.l - 30, view.t - 30, view.w + 60, view.h + 60);
      }
      // Out of the dark cave into the open: the light is blinding for a moment.
      if (b.k === 'stairs' && t < 900) {
        g.fillStyle = `rgba(255,214,160,${(1 - t / 900).toFixed(3)})`;
        g.fillRect(view.l, view.t, view.w, view.h);
      }
      if (b.k === 'black' && flash > 0) {
        // One white frame of the muzzle, then nothing but wind.
        g.fillStyle = `rgba(255,244,214,${flash})`;
        g.fillRect(view.l, view.t, view.w, view.h);
        flash = Math.max(0, flash - dt / 90);
      }
      // Movie bars on every cutscene (Adrian, Nov 6), sliding in as the first picture fades up.
      drawBars(g, view, at === 0 ? ease(clamp01(t / 700)) : 1);
      let under = view.t + view.h - 40;
      if (b.k === 'paper' || b.k === 'out') under = drawPaper(g, view, b.k === 'paper' ? clamp01(t / 500) : 1 - clamp01(t / 800)) + 70;
      if (line < lines.length && t >= (b.wait ?? 0)) {
        const l = lines[line];
        const [x, y] = b.k === 'paper' ? [view.l + view.w / 2, under] : l.who === BOSS ? onScreen(p.boss.x, FLOOR - 80) : onScreen(p.me, (p.meY ?? FLOOR) - 56);
        Art.drawBubble(g, l.text, l.who, x, y, view, Math.min(1, lineAt / (b.fadeIn ?? 120)), lineAt);
      }
      return b.aim ? 'aim' : b.close && line >= lines.length ? 'close' : 'play';
    },
    skip: finish,
    // The Close button on the list.
    close() {
      if (beat()?.close && line >= (beat().lines ?? []).length) advance();
    },
  };
}
