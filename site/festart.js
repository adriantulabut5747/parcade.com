// Lantern Row's festival night, its looks (Dec 16; the rules are festival.js, the places campaign.js FEST; every look here mine, unseen):
// - drawFestWorld (town.js, the world layer, behind everyone): the bamboo poles in their tubs of stones, the gallery's rope and the spare
//   targets tied up along it.
// - drawFestNames (town.js, behind the stalls' keepers and the crowd): the chalkboard of the best shots' names (Dec 17, Adrian;
//   supabase/schema.sql `gallery`, handed over by client.js `setGalleryNames`).
// - drawFestival (client.js drawTownOver, over everyone, under the night's light): the gallery's live targets let down on their strings,
//   Tora's board on his stall's post. (The shrine and its bearers came out Dec 17, Adrian: "I don't want it".)
// - drawFestLight (client.js, after the town's light map, as the stair's lanterns): what gives light: the roof cords' ropes and lanterns
//   while they hang (cut, they're Mae's falling lanterns, fx.js), their glow.
import { INK, latestSprite, outlined, sprite, stamp } from './heroes.js';
import { stampEavesLantern } from './art.js';
import { cordLanterns } from './festival.js';
import { OVER, onPlane } from './depth.js';

// The gallery's rope over the street, and its poles a little outside the targets' stretch (the left one between Tora's stall and the
// sweets stall, the right one past the last target).
const ROPE_UP = 196;
const POLE_L = 34;
const POLE_R = 26;
// The cords' rope over the roof, and its poles.
const CORD_UP = 112;
const SAG = 8;
// A gallery target's radius, and how long it takes to drop to its height or be pulled up.
const TR = 11;
const DROP_STEPS = 6;
// Tora's board hangs off his stall's right post, under the eave.
const BOARD_X = 58;
const BOARD_DOWN = 92;

// The street's height at x (town.js `groundAt`).
function groundAt(road, x) {
  const s = road.town.steps.find((o) => x >= o.x && x < o.x + 30);
  if (s) return s.top;
  return road.platforms.find((p) => p.street && x >= p.x && x < p.x + p.w)?.y ?? 420;
}
const vf = (g, y0, y1, ...c) => {
  const k = g.createLinearGradient(0, y0, 0, y1);
  c.forEach((s, i) => k.addColorStop(i / (c.length - 1), s));
  return k;
};
const hf = (g, x0, x1, ...c) => {
  const k = g.createLinearGradient(x0, 0, x1, 0);
  c.forEach((s, i) => k.addColorStop(i / (c.length - 1), s));
  return k;
};
const line = (g, c, w, ...p) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
};
// A rope sagging between two points, inked.
function rope(g, x0, y0, x1, y1, sag) {
  for (const [c, w] of [[INK, 2.2], ['#a8875a', 1.1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1);
    g.stroke();
  }
}
// The rope's height at x (the same curve).
const ropeY = (x0, y0, x1, y1, sag, x) => {
  const u = (x - x0) / (x1 - x0);
  return y0 + (y1 - y0) * u + 4 * sag * u * (1 - u);
};

// A bamboo pole, its foot at 0, `h` tall, standing in a squat tub of stones: the culm round (lit left, dark right), its nodes ridged,
// its top cut on the slant with a tuft of paper streamers, the rope's lashing under the cut.
const poleSprite = (h) =>
  sprite(`festpole${h}`, [-16, -h - 22, 32, h + 26], (g) => {
    // The tub: staves, two hoops, its rim seen from above with the stones in it.
    outlined(g, hf(g, -11, 11, '#6a4a2c', '#8a6640', '#3e2a18'), () => {
      g.moveTo(-11, -16);
      g.lineTo(11, -16);
      g.lineTo(9.5, 0);
      g.lineTo(-9.5, 0);
      g.closePath();
    }, 1.2);
    for (const x of [-6, -1.5, 3, 7.5]) line(g, 'rgba(30,18,8,.45)', 0.7, x, -15, x * 0.9, -1);
    for (const y of [-12.5, -4]) outlined(g, hf(g, -11, 11, '#5a5650', '#9a968c', '#3a3834'), () => g.rect(-10.8 + (y + 16) * 0.09, y - 1, 21.6 - (y + 16) * 0.18, 2), 0.6);
    outlined(g, '#2a1e14', () => g.ellipse(0, -16, 11, 3.2, 0, 0, Math.PI * 2), 1);
    for (const [x, y, r] of [[-6, -16.4, 2.6], [-1, -17.4, 2.9], [4.6, -16.2, 2.5], [1.6, -15, 2.2], [-4, -15, 1.8]]) outlined(g, vf(g, y - r, y + r, '#9c968a', '#5a564e'), () => g.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2), 0.6);
    // The culm.
    outlined(g, hf(g, -2.4, 2.4, '#c8bc78', '#a89a5a', '#5e5428'), () => g.rect(-2.2, -h, 4.4, h - 16), 1);
    for (let y = -h + 12; y < -22; y += 26) {
      outlined(g, hf(g, -2.8, 2.8, '#d8cc88', '#a49654', '#5a5026'), () => g.roundRect(-2.8, y - 1.1, 5.6, 2.2, 1), 0.6);
    }
    // The cut top, the lashing, the streamers.
    outlined(g, '#e6dcaa', () => {
      g.moveTo(-2.2, -h);
      g.lineTo(2.2, -h - 3.4);
      g.lineTo(2.2, -h + 0.6);
      g.lineTo(-2.2, -h + 2);
      g.closePath();
    }, 0.8);
    for (const y of [-h + 6, -h + 8.4]) line(g, '#8a6a3e', 1.2, -2.6, y, 2.6, y - 0.6);
    for (const [dx, len] of [[-4, 14], [3.6, 17]]) {
      g.fillStyle = '#f6f0e2';
      g.strokeStyle = 'rgba(30,20,10,.55)';
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(dx * 0.3, -h - 2);
      let x = dx * 0.3;
      for (let k = 0; k < 4; k++) {
        x += dx * 0.32;
        g.lineTo(x + (k % 2 ? 2.4 : -0.4), -h - 2 + (k + 1) * (len / 4));
      }
      g.lineTo(x - 1.6, -h - 2 + len);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });

// A lantern's light, warm, soft, faint at its edge. Laid over the night (after the light map).
const glowSprite = () =>
  sprite('festglow', [-56, -56, 112, 112], (g) => {
    const k = g.createRadialGradient(0, 0, 2, 0, 0, 56);
    k.addColorStop(0, 'rgba(255,214,140,.34)');
    k.addColorStop(0.35, 'rgba(255,190,110,.12)');
    k.addColorStop(1, 'rgba(255,180,100,0)');
    g.fillStyle = k;
    g.fillRect(-56, -56, 112, 112);
  });

// ---------- The gallery's targets: paper disks on strings ----------
// k: 0 rings, 1 the moon, 2 a koi; gold: a gold disk worth three.
const targetSprite = (k, gold) =>
  sprite(`festtgt${k}|${gold}`, [-TR - 3, -TR - 3, 2 * TR + 6, 2 * TR + 6], (g) => {
    const face = gold ? vf(g, -TR, TR, '#f6d878', '#b8862e') : vf(g, -TR, TR, '#f6eedc', '#d8ccb0');
    outlined(g, face, () => g.arc(0, 0, TR, 0, Math.PI * 2), 1.4);
    // The paper's edge turned a little toward the light: a cream lip on the upper left.
    g.strokeStyle = gold ? 'rgba(255,244,208,.8)' : 'rgba(255,255,255,.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, TR - 1.2, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();
    if (gold) {
      g.strokeStyle = '#fff4d0';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(0, 0, TR - 4, 0, Math.PI * 2);
      g.stroke();
      outlined(g, '#c4442e', () => g.arc(0, 0, 3.4, 0, Math.PI * 2), 0.8);
    } else if (k === 0) {
      g.strokeStyle = '#c4442e';
      g.lineWidth = 2.2;
      for (const r of [TR - 3, TR - 7.4]) {
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.stroke();
      }
      g.fillStyle = '#c4442e';
      g.beginPath();
      g.arc(0, 0, 1.8, 0, Math.PI * 2);
      g.fill();
    } else if (k === 1) {
      // A night-blue disk inside with a cream crescent.
      g.fillStyle = '#26365a';
      g.beginPath();
      g.arc(0, 0, TR - 2.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#f2e6c6';
      g.beginPath();
      g.arc(-1.5, 0, 5.6, 0, Math.PI * 2);
      g.arc(1.4, -1.2, 4.8, 0, Math.PI * 2, true);
      g.fill('evenodd');
    } else {
      // A red koi curled round.
      g.fillStyle = '#d24a30';
      g.beginPath();
      g.ellipse(-0.5, 0.5, 6, 3.2, -0.4, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(4.5, -2);
      g.lineTo(8, -5);
      g.lineTo(8, 1.5);
      g.closePath();
      g.fill();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(-4.2, -0.6, 0.8, 0, Math.PI * 2);
      g.fill();
    }
    // The string's knot through a punched hole at the top.
    outlined(g, '#2a1e14', () => g.arc(0, -TR + 2.2, 1.1, 0, Math.PI * 2), 0.5);
  });

// Tora's board: a slate in a wooden frame on two cords from his stall's post; the score and a bar of the time left while a round is on,
// else the best.
const boardSprite = () =>
  sprite('festboard', [-20, -16, 40, 32], (g) => {
    outlined(g, vf(g, -14, 14, '#6a4a2c', '#3a2616'), () => g.roundRect(-18, -14, 36, 28, 2), 1.3);
    outlined(g, vf(g, -11, 11, '#2e2a26', '#161412'), () => g.rect(-15, -11, 30, 22), 0.8);
    line(g, 'rgba(242,230,198,.12)', 0.8, -13, -9, 13, -9);
  });
// ---------- The names: a chalkboard on the street ----------
// The best shots (Dec 17, Adrian: "wooden board thingy, a horiz one, and like chalkboard, every name is variated, hand written ... put it
// below"; a banner, then a pasted paper, the same day before it): a long slate in a wooden frame on two posts, beside Tora's stall where
// the mask stall stood. Everyone wrote their own name: a hand each (HANDS, by the name), its size, lean, wobble and chalk; the numbers
// are all Tora's. W x H the slate, UP its foot over the street; it stands toward the back of the street, so people walk in front of it.
const W = 142;
const H = 60;
const UP = 32;
const SLATE_Z = 9;
// Each hand: the font, its size next to the others', its weight.
const HANDS = [['Caveat', 1.16, 700], ['Rock Salt', 0.66, 400], ['Gochi Hand', 1, 400], ['Reenie Beanie', 1.36, 400], ['Permanent Marker', 0.8, 400], ['Shadows Into Light', 1.04, 400], ['Nothing You Could Do', 0.84, 400], ['Covered By Your Grace', 1.12, 400], ['Just Me Again Down Here', 1.36, 400], ['Patrick Hand', 1, 400]];
const TORA = 9;
const CHALK = ['#efebdd', '#efebdd', '#efebdd', '#efebdd', '#f0dc9c', '#edc0ae', '#b9d2de'];
const YOURS = '#f4d674';
// rows as account.js galleryBoard gives them, null while there's no answer.
let names = null;
// The hands come from Google Fonts like the game's other type, only once there's a road with a board on it; the board is written again
// when they're in (`inHand`), and in the machine's own cursive where they never come.
let inHand = false;
let asked = false;
export function setGalleryNames(rows) {
  names = rows;
  if (asked) return;
  asked = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${HANDS.map(([f, , w]) => `family=${f.replace(/ /g, '+')}${w === 400 ? '' : `:wght@${w}`}`).join('&')}&display=swap`;
  link.onload = () => Promise.all(HANDS.map(([f, , w]) => document.fonts.load(`${w} 20px "${f}"`))).then(() => (inHand = true), () => {});
  document.head.append(link);
}
const dice = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const numberOf = (t) => [...t].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 2147483000, 7) + 1;

// Words in chalk, letter by letter: each a little off the line, off its size and pressed its own way. Returns where they end.
function chalk(g, t, x, y, size, hand, color, r, { max = 999, lean = 0, right = false } = {}) {
  const [f, k, w] = HANDS[hand];
  g.save();
  g.font = `${w} ${size * k}px "${f}", cursive`;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  const wide = g.measureText(t).width;
  const fit = Math.min(1, max / wide);
  g.translate(right ? x - wide * fit : x, y);
  g.rotate(lean);
  g.scale(fit, Math.sqrt(fit));
  let at = 0;
  for (const c of t) {
    const cw = g.measureText(c).width;
    g.save();
    g.translate(at + cw / 2, (r() - 0.5) * size * 0.12);
    g.rotate((r() - 0.5) * 0.12);
    const s = 0.95 + r() * 0.12;
    g.scale(s, s);
    g.globalAlpha = 0.78 + r() * 0.22;
    g.fillText(c, -cw / 2, 0);
    // The stick's soft edge.
    g.globalAlpha = 0.22;
    g.fillText(c, -cw / 2 + 0.3, 0.25);
    g.restore();
    at += cw;
  }
  g.restore();
  return (right ? x : x + wide * fit);
}
// A line drawn by hand.
function scrawl(g, c, w, pts) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.quadraticCurveTo((pts[i - 1][0] + x) / 2, (pts[i - 1][1] + y) / 2 + (i % 2 ? 0.5 : -0.4), x, y) : g.moveTo(x, y)));
  g.stroke();
}
function writeSlate(g) {
  const x0 = -W / 2;
  const top = -UP - H;
  const r0 = dice(91);
  chalk(g, 'Best shots', x0 + 8, top + 10.5, 9, TORA, '#f0dc9c', r0, { lean: -0.015 });
  scrawl(g, 'rgba(240,220,156,.7)', 0.7, [[x0 + 8, top + 13.2], [x0 + 24, top + 12.7], [x0 + 43, top + 12.9]]);
  const rows = names ?? [];
  // Further down than the tenth: your own place, up in the corner.
  const me = rows.find((o) => o.me && o.place > 10);
  if (me) chalk(g, `${me.place}. ${me.name}  ${me.score}`, x0 + W - 6, top + 10, 7, numberOf(me.name) % HANDS.length, YOURS, dice(numberOf(me.name)), { max: 66, right: true });
  else {
    // Else a target, an arrow in it.
    g.strokeStyle = 'rgba(239,235,221,.75)';
    g.lineWidth = 0.7;
    for (const q of [4.2, 2.1]) {
      g.beginPath();
      g.ellipse(x0 + W - 14, top + 8, q, q * 0.94, 0.2, 0.15, Math.PI * 2 + 0.05);
      g.stroke();
    }
    scrawl(g, 'rgba(237,192,174,.85)', 0.8, [[x0 + W - 27, top + 5.4], [x0 + W - 14, top + 8]]);
    scrawl(g, 'rgba(237,192,174,.85)', 0.7, [[x0 + W - 29, top + 3.4], [x0 + W - 26.6, top + 5.4], [x0 + W - 29.4, top + 6.6]]);
  }
  let was = -1;
  for (let i = 0; i < 10; i++) {
    const x = i < 5 ? x0 + 5 : 6;
    const y = top + 22 + (i % 5) * 8.4;
    const o = rows.find((q) => q.place === i + 1);
    const rt = dice(400 + i * 37);
    chalk(g, `${i + 1}.`, x + 8, y, 7.2, TORA, 'rgba(239,235,221,.8)', rt, { right: true });
    if (!o) {
      scrawl(g, 'rgba(239,235,221,.26)', 0.6, [[x + 11, y - 0.6 + rt()], [x + 30, y - rt()], [x + 46 + rt() * 8, y - 0.4]]);
      continue;
    }
    const n = numberOf(o.name);
    const r = dice(n);
    for (let k = 0; k < 4; k++) r();
    let hand = n % HANDS.length;
    if (hand === was) hand = (hand + 3) % HANDS.length;
    was = hand;
    const color = o.me ? YOURS : CHALK[Math.floor(r() * CHALK.length)];
    const nx = x + 10.5 + r() * 2;
    const end = chalk(g, o.name, nx, y + (r() - 0.5) * 1.1, 7.9 + r() * 1.2, hand, color, r, { max: 39, lean: (r() - 0.6) * 0.07 });
    if (o.me) scrawl(g, 'rgba(244,214,118,.8)', 0.6, [[nx - 0.5, y + 1.5], [(nx + end) / 2, y + 1.2], [end + 1.5, y + 1.6]]);
    chalk(g, `${o.score}`, x + 62, y, 7.8, TORA, o.me ? YOURS : '#efebdd', rt, { right: true });
  }
}
// The frame's back, a shade behind its front: seen from the side it shows how thick the board is.
const frameShape = (g) => {
  g.rect(-W / 2 - 5.5, -UP - H - 5.5, W + 11, H + 11);
};
const slateBack = () =>
  sprite('festslateb', [-W / 2 - 14, -UP - H - 20, W + 28, UP + H + 24], (g) => {
    g.fillStyle = '#1e130b';
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    frameShape(g);
    for (const x of [-W / 2 + 10, W / 2 - 15]) g.rect(x, -UP - H - 10, 5, UP + H + 10);
    g.fill();
    g.stroke();
  });
const slateSprite = () =>
  latestSprite('festslate', `festslate${inHand}${JSON.stringify(names)}`, [-W / 2 - 16, -UP - H - 22, W + 32, UP + H + 28], (g) => {
    const x0 = -W / 2;
    const top = -UP - H;
    const r = dice(5150);
    // Where it stands: the posts' shade on the stone.
    for (const x of [x0 + 12, -x0 - 12]) {
      g.fillStyle = 'rgba(10,8,14,.36)';
      g.beginPath();
      g.ellipse(x, 1, 15, 2.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    // The posts, worn pale at the foot, each in a cross foot pegged through.
    for (const x of [x0 + 12, -x0 - 12]) {
      outlined(g, hf(g, x - 3, x + 3, '#7a5838', '#5e4128', '#38240f'), () => g.rect(x - 2.9, top - 10, 5.8, UP + H + 8), 1.2);
      for (let k = 0; k < 4; k++) line(g, 'rgba(26,15,7,.35)', 0.5, x - 1.8 + k * 1.2, -UP + 8 + r() * 4, x - 1.6 + k * 1.2 + r() - 0.5, -5 - r() * 6);
      outlined(g, vf(g, -6, 1, '#80603e', '#4a321c', '#2e1d0e'), () => {
        g.moveTo(x - 11, 0.6);
        g.lineTo(x - 10.4, -2.6);
        g.quadraticCurveTo(x - 4, -3.4, x - 3.6, -6);
        g.lineTo(x + 3.6, -6);
        g.quadraticCurveTo(x + 4, -3.4, x + 10.4, -2.6);
        g.lineTo(x + 11, 0.6);
        g.closePath();
      }, 1.2);
      outlined(g, '#2a1a0c', () => g.arc(x, -3.4, 0.9, 0, Math.PI * 2), 0.4);
    }
    // The frame: four boards mitred at the corners, the top one lit, the foot one in shade; grain along each, a split and a knot.
    const F = 5.5;
    const [l, rr, t, bt] = [x0 - F, -x0 + F, top - F, -UP + F];
    const boards = [
      [vf(g, t, t + F, '#9a7349', '#7c5833'), [l, t], [rr, t], [rr - F, t + F], [l + F, t + F]],
      [hf(g, l, l + F, '#86623c', '#67472a'), [l, t], [l + F, t + F], [l + F, bt - F], [l, bt]],
      [hf(g, rr - F, rr, '#6a4a2c', '#4c331c'), [rr, t], [rr, bt], [rr - F, bt - F], [rr - F, t + F]],
      [vf(g, bt - F, bt, '#77552f', '#4e351d'), [l, bt], [l + F, bt - F], [rr - F, bt - F], [rr, bt]],
    ];
    for (const [c, ...pts] of boards) outlined(g, c, () => (pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.closePath()), 0.9);
    for (const y of [t + 1.6, t + 3.4, bt - 3.6, bt - 1.7]) {
      for (let x = l + 8 + r() * 10; x < rr - 14; x += 22 + r() * 22) line(g, 'rgba(34,20,8,.4)', 0.5, x, y, x + 6, y + r() * 0.8 - 0.4, x + 12 + r() * 8, y + r() * 0.6 - 0.3);
    }
    for (const x of [l + 1.8, l + 3.6, rr - 3.7, rr - 1.8]) line(g, 'rgba(34,20,8,.36)', 0.5, x, t + 9 + r() * 6, x + r() * 0.8 - 0.4, (t + bt) / 2, x, bt - 9 - r() * 6);
    line(g, 'rgba(255,226,170,.35)', 0.6, l + 2, t + 0.9, rr - 2, t + 0.9);
    outlined(g, '#3c2612', () => g.ellipse(x0 + 96, t + 2.7, 1.9, 1, 0.1, 0, Math.PI * 2), 0.4);
    // A peg at each corner.
    for (const x of [l + 2.7, rr - 2.7]) for (const y of [t + 2.7, bt - 2.7]) outlined(g, '#3a2614', () => g.arc(x, y, 0.9, 0, Math.PI * 2), 0.5);
    // The slate, a shade darker at its top and left where the frame stands over it; old chalk wiped across it.
    outlined(g, vf(g, top, -UP, '#252b29', '#2c3431', '#272e2b'), () => g.rect(x0, top, W, H), 0.8);
    g.save();
    g.beginPath();
    g.rect(x0, top, W, H);
    g.clip();
    for (const [cx, cy, rx, ry, a] of [[-38, top + 20, 40, 13, 0.1], [30, top + 38, 46, 14, 0.09], [58, top + 12, 24, 9, 0.08], [-52, top + 46, 26, 9, 0.08]]) {
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.12);
      g.scale(1, ry / rx);
      const k = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      k.addColorStop(0, `rgba(226,230,218,${a})`);
      k.addColorStop(1, 'rgba(226,230,218,0)');
      g.fillStyle = k;
      g.fillRect(-rx, -rx, 2 * rx, 2 * rx);
      g.restore();
    }
    for (let i = 0; i < 7; i++) {
      const [x, y] = [x0 + 10 + r() * (W - 50), top + 6 + r() * (H - 12)];
      scrawl(g, `rgba(226,230,218,${0.035 + r() * 0.03})`, 2 + r() * 2.5, [[x, y], [x + 14 + r() * 8, y - 2 - r() * 2], [x + 30 + r() * 12, y - 1]]);
    }
    g.fillStyle = 'rgba(6,8,8,.4)';
    g.fillRect(x0, top, W, 1.8);
    g.fillRect(x0, top, 1.4, H);
    // The writing, on its own layer so the slate's grain can bite into the chalk.
    const k = g.getTransform().a;
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * k);
    c.height = Math.ceil(H * k);
    const q = c.getContext('2d');
    q.scale(k, k);
    q.translate(-x0, -top);
    writeSlate(q);
    q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 2600; i++) {
      q.globalAlpha = 0.25 + r() * 0.5;
      q.fillRect(x0 + r() * W, top + r() * H, 0.3 + r() * 0.5, 0.25 + r() * 0.2);
    }
    g.drawImage(c, x0, top, c.width / k, c.height / k);
    g.restore();
    // The ledge under it: sticks of chalk, the felt, a little dust.
    outlined(g, vf(g, bt - 1, bt + 3, '#97704a', '#5a3d22'), () => g.rect(x0 + 18, bt - 1, W - 36, 3.6), 1);
    g.fillStyle = 'rgba(236,232,218,.3)';
    g.fillRect(-30, bt - 0.8, 34, 0.7);
    for (const [x, w, col] of [[-28, 6, '#efebdd'], [-19, 3.6, '#edc0ae'], [-12, 4.8, '#f0dc9c']]) outlined(g, col, () => g.roundRect(x, bt - 2.6, w, 1.8, 0.8), 0.5);
    outlined(g, vf(g, bt - 5, bt - 1, '#8a6a46', '#3a3c40'), () => g.roundRect(22, bt - 4.6, 11, 3.8, 0.8), 0.7);
    // A board laid over the posts against the rain, seen a little from above, its shade on the frame.
    g.fillStyle = 'rgba(14,8,4,.34)';
    g.fillRect(l, t, rr - l, 1.7);
    outlined(g, vf(g, t - 8, t - 3.4, '#6a5038', '#8a6846'), () => {
      g.moveTo(l - 3, t - 8);
      g.lineTo(rr + 3, t - 8);
      g.lineTo(rr + 6.5, t - 3.2);
      g.lineTo(l - 6.5, t - 3.2);
      g.closePath();
    }, 1);
    for (const y of [t - 6.6, t - 5]) for (let x = l + 6 + r() * 12; x < rr - 18; x += 26 + r() * 20) line(g, 'rgba(34,20,8,.4)', 0.5, x, y, x + 14 + r() * 8, y + r() * 0.5);
    outlined(g, vf(g, t - 3.2, t - 0.4, '#6e4e2e', '#3e2815'), () => g.rect(l - 6.5, t - 3.2, rr - l + 13, 2.8), 1);
  });
// town.js drawTownWorld, behind the stalls' keepers and the crowd.
export function drawFestNames(g, road, vx) {
  const x = road.fest.gallery.names;
  const y = groundAt(road, x);
  onPlane(g, vx, SLATE_Z + 3, () => stamp(g, slateBack(), x, y), y - OVER);
  onPlane(g, vx, SLATE_Z, () => stamp(g, slateSprite(), x, y), y - OVER);
}
function drawBoard(g, x, y, [left, score, best, , on, mult], secs) {
  line(g, '#3a2a1a', 0.9, x - 12, y - 14, x - 2, y - BOARD_DOWN + 74);
  line(g, '#3a2a1a', 0.9, x + 12, y - 14, x + 2, y - BOARD_DOWN + 74);
  stamp(g, boardSprite(), x, y);
  g.fillStyle = '#f2e6c6';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (on) {
    g.font = '700 12px Sora, sans-serif';
    // What each hit is worth, once it's more than one.
    g.fillText(String(score), mult > 1 ? x - 4 : x, y - 2);
    if (mult > 1) {
      g.font = '700 7px Sora, sans-serif';
      g.fillStyle = '#e8836a';
      g.fillText(`×${mult}`, x + 10, y - 2);
    }
    g.fillStyle = '#d9b45e';
    g.fillRect(x - 12, y + 6, 24 * Math.max(0, left / (secs * 30)), 2.2);
  } else {
    g.font = '600 6px Sora, sans-serif';
    g.fillText('BEST', x, y - 5);
    g.font = '700 9px Sora, sans-serif';
    g.fillText(String(Math.max(best, names?.find((r) => r.me)?.score ?? 0)), x, y + 4);
  }
}

// ---------- The world layer: poles and the gallery's rope ----------
export function drawFestWorld(g, road, view) {
  const F = road.fest;
  const l = view.l - 80;
  const r = view.l + view.w + 80;
  const G = F.gallery;
  const a = G.range[0] - POLE_L;
  const b = G.range[1] + POLE_R;
  if (b > l && a < r) {
    const y = groundAt(road, G.mark);
    stamp(g, poleSprite(ROPE_UP + 6), a, y);
    stamp(g, poleSprite(ROPE_UP + 6), b, y);
    rope(g, a, y - ROPE_UP, b, y - ROPE_UP, 5);
    // Spare targets tied up short at even spaces along the rope.
    for (let i = 0; i < 4; i++) {
      const x = a + 34 + i * 54;
      const yy = ropeY(a, y - ROPE_UP, b, y - ROPE_UP, 5, x);
      line(g, 'rgba(30,20,10,.7)', 0.6, x, yy, x, yy + 6);
      g.save();
      g.translate(x, yy + 12);
      g.scale(0.62, 0.62);
      stamp(g, targetSprite(i % 3, 0));
      g.restore();
    }
  }
  for (const c of F.cords) {
    if (c.x1 < l || c.x0 > r) continue;
    stamp(g, poleSprite(CORD_UP + 6), c.x0, c.y);
    stamp(g, poleSprite(CORD_UP + 6), c.x1, c.y);
  }
}

// ---------- The over layer, under the night's light: targets, the board ----------
export function drawFestival(g, road, view, camp, now) {
  const fv = camp?.fv;
  if (!fv) return;
  const l = view.l - 120;
  const r = view.l + view.w + 120;
  drawGallery(g, road, road.fest.gallery, fv, l, r, now);
}

// ---------- Over the night's light: what gives light ----------
export function drawFestLight(g, road, view, camp, now) {
  const fv = camp?.fv;
  if (!fv) return;
  const l = view.l - 120;
  const r = view.l + view.w + 120;
  const F = road.fest;
  F.cords.forEach((c, i) => {
    if (fv.c[i] || c.x1 < l || c.x0 > r) return;
    const top = c.y - CORD_UP;
    rope(g, c.x0, top, c.x1, top, SAG);
    for (const [j, o] of cordLanterns(c).entries()) {
      const ry = ropeY(c.x0, top, c.x1, top, SAG, o.x);
      const a = Math.sin(now * 0.003 + j * 1.3 + c.x0) * 0.06;
      stamp(g, glowSprite(), o.x, o.y - 6);
      line(g, INK, 1.2, o.x, ry, o.x + Math.sin(a) * 4, o.y - 14);
      g.save();
      g.translate(o.x, o.y - 14);
      g.rotate(a);
      stampEavesLantern(g, { x: 0, y: 0, s: 7 });
      g.restore();
    }
  });
}

function drawGallery(g, road, G, fv, l, r, now) {
  const a = G.range[0] - POLE_L;
  const b = G.range[1] + POLE_R;
  if (b < l || G.mark - 80 > r) return;
  const base = groundAt(road, G.mark);
  const top = base - ROPE_UP;
  for (const [, x, row, gold, age, life] of fv.gt) {
    // Let down from the rope to its height, a bounce, and pulled up again at the end.
    const want = base - G.rows[row];
    const ry = ropeY(a, top, b, top, 5, x);
    const down = Math.min(1, age / DROP_STEPS);
    const up = Math.max(0, (age - (life - DROP_STEPS)) / DROP_STEPS);
    const ease = 1 - (1 - down) ** 3;
    const bounce = down < 1 ? 0 : Math.sin(Math.min(1, (age - DROP_STEPS) / 8) * Math.PI) * 3 * (1 - up);
    const y = ry + (want - ry) * ease * (1 - up * up) + bounce;
    const sway = Math.sin(now * 0.004 + x) * 0.05;
    line(g, 'rgba(30,20,10,.75)', 0.7, x, ry, x + sway * 30, y - TR + 2);
    g.save();
    g.translate(x + sway * 30, y);
    g.rotate(sway);
    stamp(g, targetSprite(Math.round(x) % 3, gold));
    g.restore();
  }
  drawBoard(g, G.mark + BOARD_X, base - BOARD_DOWN, fv.g, G.secs);
}
