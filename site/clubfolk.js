// THE CROWN's people (Area 1, Nov 16; docs/club.md), on the reworked body (sniper.js). The girls and guests: dancers in fringe and
// feathers, the singer at her stand mic, the bartender, the coat check girl, the cigarette girl with her tray, the croupier, guests in
// evening clothes. None of them fight and bullets go through them (they're only drawn): at the first shot on their floor they run for the
// floor's side door and are gone. And his men while they're busy (the phone, the money, the safe, cards, a drink, a smoke, asleep, the
// piano, dancing badly, the mop, a glass from the cask), their jump when they see you and the fumble for the gun, and the ones knocked out
// cold. Adrian's (Nov 16): dancers, singer, bar and coat check, croupier, tasteful; the men busy, surprised, fumbling. Every look, colour,
// pose and timing here is mine, unconfirmed.
import { O, TAU, INK, GOLD, lerp, clamp, stand, inked, limb, hand, shoe, tube, headPath, drawFace, torsoPath, angOf, sniperBody, STRIDE } from './sniper.js';
import { mafiaBody } from './boss.js';
import { sprite, stamp } from './heroes.js';
import { play } from './audio.js';
import { FLOOR, BANDS, STARTLE, SURPRISE, ACTS } from './club.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]];
const BOX = [-40, -86, 84, 94];
const FRAMES = 8;

// ---------- Looks ----------
// hair: style and colour. dress: 'fringe' (short, to the knee), 'gown' (to the ankle), 'skirt' (knee), 'trousers'. top: 'shirt'
// (white shirt, waistcoat), 'dress' (the dress itself), 'tux'. acc: what's extra.
const SKINS = ['#f2cba6', '#e2b08a', '#c98f66', '#f4d2b4', '#a8734e'];
export const LOOKS = {
  dancer0: { hair: 'bob', hc: '#14110f', skin: 0, dress: 'fringe', c: ['#d9a83e', '#8e6620'], band: '#f1e2b8', feather: '#f6efe0', beads: 1 },
  dancer1: { hair: 'bob', hc: '#e3c07a', skin: 3, dress: 'fringe', c: ['#1d1b1f', '#0b0a0c'], fringe: '#d9a83e', band: GOLD, feather: '#1a1716', beads: 1 },
  dancer2: { hair: 'curl', hc: '#3a1f12', skin: 1, dress: 'fringe', c: ['#e9dcc0', '#b7a780'], band: '#c99633', feather: '#f6efe0', beads: 1 },
  dancer3: { hair: 'bob', hc: '#1a1210', skin: 4, dress: 'fringe', c: ['#7c1c1c', '#4a0f10'], fringe: '#e8c45a', band: GOLD, feather: '#e8c45a', beads: 1 },
  singer: { hair: 'wave', hc: '#6a2c16', skin: 3, dress: 'gown', c: ['#caa04a', '#86641f'], sequin: 1, gloves: '#efe6d2', flower: '#e8e0cf', beads: 1 },
  barmaid: { hair: 'bun', hc: '#2a1a10', skin: 0, dress: 'skirt', c: ['#1f1c20', '#0e0d10'], top: 'shirt', vest: '#23201f', tie: GOLD },
  coat: { hair: 'cloche', hc: '#1c1410', skin: 1, dress: 'skirt', c: ['#232026', '#111014'], collar: '#f2ece0', hat: '#1b181c', hatband: GOLD },
  cig: { hair: 'pill', hc: '#c48a4a', skin: 3, dress: 'skirt', c: ['#c99a3c', '#8a6420'], hat: '#c99a3c', tray: 1 },
  croupier: { hair: 'slick', hc: '#161210', skin: 0, dress: 'trousers', c: ['#1d1b1e', '#101012'], top: 'shirt', vest: '#1d1b1e', tie: GOLD, visor: '#3c6a4a' },
  guestW0: { hair: 'wave', hc: '#1a1412', skin: 0, dress: 'gown', c: ['#2f5a46', '#1a3a2c'], stole: '#efe6d2', beads: 1 },
  guestW1: { hair: 'bob', hc: '#d8b878', skin: 3, dress: 'gown', c: ['#e9dfc8', '#b5a888'], beads: 1 },
  guestW2: { hair: 'curl', hc: '#2c1a10', skin: 2, dress: 'gown', c: ['#151317', '#070608'], sequin: 1, beads: 1 },
  guestM0: { hair: 'slick', hc: '#17120e', skin: 0, dress: 'trousers', c: ['#1a191d', '#0d0c0f'], top: 'tux' },
  guestM1: { hair: 'slick', hc: '#5a4a3a', skin: 2, dress: 'trousers', c: ['#1a191d', '#0d0c0f'], top: 'tux', glasses: 1 },
  guestM2: { hair: 'bald', hc: '#8a7a68', skin: 1, dress: 'trousers', c: ['#2a2622', '#16130f'], top: 'tux', stache: 1 },
};

// ---------- Hair and hats on the round head (0,0 its middle, facing right) ----------
function hairBack(g, L, rx, ry) {
  // What hangs behind the head: the bob's sides, the waves, the curls.
  if (L.hair === 'bob' || L.hair === 'wave' || L.hair === 'curl') {
    inked(g, L.hc, () => {
      g.moveTo(-rx * 1.08, -ry * 0.55);
      g.quadraticCurveTo(-rx * 1.32, ry * 0.25, -rx * 0.95, ry * 0.72);
      g.quadraticCurveTo(-rx * 0.4, ry * 0.85, -rx * 0.1, ry * 0.55);
      g.lineTo(-rx * 0.1, -ry * 0.6);
      g.closePath();
    }, 1.3);
    if (L.hair === 'curl') for (const [x, y] of [[-1.05, 0.55], [-0.75, 0.75], [-1.2, 0.15]]) inked(g, L.hc, () => g.arc(rx * x, ry * y, 3, 0, TAU), 1);
  }
}
function hairOn(g, L, rx, ry) {
  if (L.hair === 'bald') {
    ell(g, L.hc, -rx * 0.95, ry * 0.05, rx * 0.22, ry * 0.32);
    ell(g, 'rgba(255,255,255,.22)', rx * 0.1, -ry * 0.72, rx * 0.32, ry * 0.12, -0.2);
    return;
  }
  // The cap of hair: a low fringe for the bobs, a side part for the waves and the slick.
  const front = L.hair === 'bob' ? -0.25 : L.hair === 'slick' ? -0.5 : -0.36;
  g.fillStyle = L.hc;
  g.beginPath();
  g.moveTo(-rx * 1.2, ry * 0.2);
  g.quadraticCurveTo(-rx * 0.5, -ry * 0.1, rx * 0.2, -ry * 0.3);
  g.quadraticCurveTo(rx * 0.75, front * ry - ry * 0.02, rx * 1.2, front * ry);
  g.lineTo(rx * 1.2, -ry * 1.3);
  g.lineTo(-rx * 1.2, -ry * 1.3);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)';
  g.lineWidth = 0.6;
  if (L.hair === 'wave') {
    // Finger waves: three S-ridges with a shine on each.
    for (const k of [0.45, 0.68, 0.9]) {
      g.beginPath();
      g.moveTo(-rx * 0.9, -ry * k);
      g.bezierCurveTo(-rx * 0.3, -ry * (k + 0.18), rx * 0.1, -ry * (k - 0.18), rx * 0.8, -ry * k);
      g.stroke();
    }
  } else {
    g.beginPath();
    g.arc(-rx * 0.1, ry * 0.1, rx * 0.72, -2.5, -1.2);
    g.stroke();
  }
}
function hatOn(g, L, rx, ry) {
  if (L.band) {
    // The dancer's beaded headband and its feather.
    g.save();
    g.beginPath();
    headPath(g, rx + 0.5, ry + 0.5);
    g.clip();
    g.fillStyle = L.band;
    g.beginPath();
    g.moveTo(-rx * 1.2, -ry * 0.18);
    g.quadraticCurveTo(0, -ry * 0.72, rx * 1.2, -ry * 0.42);
    g.lineTo(rx * 1.2, -ry * 0.24);
    g.quadraticCurveTo(0, -ry * 0.54, -rx * 1.2, ry * 0.02);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let k = 0; k < 7; k++) g.fillRect(-rx + k * rx * 0.3, -ry * (0.32 + 0.04 * Math.sin(k)) - 0.5, 0.7, 0.7);
    g.restore();
    inked(g, L.band, () => g.arc(-rx * 0.62, -ry * 0.48, 1.6, 0, TAU), 0.8);
    inked(g, L.feather, () => {
      g.moveTo(-rx * 0.62, -ry * 0.55);
      g.quadraticCurveTo(-rx * 1.2, -ry * 1.6, -rx * 0.35, -ry * 2.05);
      g.quadraticCurveTo(-rx * 0.62, -ry * 1.35, -rx * 0.42, -ry * 0.55);
      g.closePath();
    }, 1);
    g.strokeStyle = 'rgba(0,0,0,.3)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(-rx * 0.55, -ry * 0.6);
    g.quadraticCurveTo(-rx * 0.85, -ry * 1.4, -rx * 0.4, -ry * 1.95);
    g.stroke();
  }
  if (L.hair === 'bun') {
    inked(g, L.hc, () => g.arc(-rx * 0.7, -ry * 0.85, 4.4, 0, TAU), 1.2);
    ell(g, 'rgba(255,255,255,.15)', -rx * 0.62, -ry * 0.98, 1.6, 0.9);
  }
  if (L.hair === 'cloche') {
    // A bell hat pulled low, a gold band.
    inked(g, L.hat, () => {
      g.moveTo(-rx * 1.18, ry * 0.05);
      g.quadraticCurveTo(-rx * 1.25, -ry * 1.45, rx * 0.1, -ry * 1.3);
      g.quadraticCurveTo(rx * 1.25, -ry * 1.2, rx * 1.2, -ry * 0.18);
      g.quadraticCurveTo(rx * 0.3, -ry * 0.42, -rx * 1.18, ry * 0.05);
      g.closePath();
    }, 1.4);
    g.fillStyle = L.hatband;
    g.fillRect(-rx * 1.1, -ry * 0.52, rx * 2.2, ry * 0.14);
    ell(g, 'rgba(255,255,255,.12)', rx * 0.3, -ry * 1.05, rx * 0.4, ry * 0.12, -0.2);
  }
  if (L.hair === 'pill') {
    // The cigarette girl's pillbox, tipped forward.
    g.save();
    g.translate(rx * 0.15, -ry * 0.95);
    g.rotate(0.15);
    inked(g, L.hat, () => g.roundRect(-5.5, -4, 11, 5, 1.4), 1.2);
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(-5.5, -0.4, 11, 1.2);
    inked(g, '#f2ece0', () => g.arc(4.2, -4.6, 1.2, 0, TAU), 0.6);
    g.restore();
  }
  if (L.visor) {
    inked(g, L.visor, () => {
      g.moveTo(-rx * 0.6, -ry * 0.48);
      g.quadraticCurveTo(rx * 0.6, -ry * 0.7, rx * 1.45, -ry * 0.38);
      g.lineTo(rx * 1.1, -ry * 0.28);
      g.quadraticCurveTo(rx * 0.3, -ry * 0.44, -rx * 0.6, -ry * 0.3);
      g.closePath();
    }, 1);
    g.fillStyle = 'rgba(120,220,150,.18)';
    g.fillRect(rx * 0.2, -ry * 0.3, rx * 1, ry * 0.25);
  }
  if (L.flower) {
    for (let k = 0; k < 5; k++) inked(g, L.flower, () => g.arc(-rx * 0.85 + Math.cos(k * 1.26) * 2, -ry * 0.62 + Math.sin(k * 1.26) * 2, 1.6, 0, TAU), 0.6);
    ell(g, GOLD, -rx * 0.85, -ry * 0.62, 1, 1);
  }
  if (L.glasses) {
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    for (const x of [3.2, 8.4]) {
      g.beginPath();
      g.arc(x, -1.2, 2.4, 0, TAU);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(5.6, -1.4);
    g.lineTo(6, -1.4);
    g.stroke();
  }
  if (L.stache) inked(g, '#5a4a3a', () => g.ellipse(7.6, 3.8, 3, 1.1, 0.1, 0, TAU), 0.8);
}
function headOf(L) {
  const skin = SKINS[L.skin];
  return (g, face, blink, lk) => {
    const rx = O.headRx;
    const ry = O.headRy;
    hairBack(g, L, rx, ry);
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = skin;
    g.fill();
    g.save();
    g.clip();
    ell(g, 'rgba(150,90,50,.2)', -rx, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, 'rgba(150,90,50,.16)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
    ell(g, 'rgba(255,240,220,.3)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    // A touch of rouge on the girls.
    if (L.dress !== 'trousers' || L.hair === 'slick' && L.visor) ell(g, 'rgba(220,90,80,.18)', rx * 0.55, ry * 0.32, 2.6, 1.6);
    hairOn(g, L, rx, ry);
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    drawFace(g, face, blink, lk);
    // Lashes, short and dark, on the girls.
    if (L.dress !== 'trousers' || L.visor) {
      g.strokeStyle = INK;
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(9.4, -3.6);
      g.lineTo(10.8, -4.6);
      g.stroke();
    }
    hatOn(g, L, rx, ry);
  };
}

// ---------- The clothes ----------
function dressTorso(g, P, r, L) {
  const T = O.torso;
  const [light, dark] = L.c;
  g.save();
  g.translate(r.hip[0], r.hip[1]);
  g.rotate(P.lean);
  g.beginPath();
  torsoPath(g);
  const tux = L.top === 'tux';
  const shirt = L.top === 'shirt';
  g.fillStyle = tux ? '#18171b' : shirt ? '#efe9dc' : light;
  g.fill();
  g.save();
  g.clip();
  ell(g, tux ? '#0b0a0d' : shirt ? '#c9c2b2' : dark, -O.bot * 1.2, -T * 0.4, O.bot * 0.8, T * 0.9);
  ell(g, 'rgba(255,255,255,.14)', O.top * 0.5, -T * 0.75, 2.2, 3.2, 0.3);
  if (L.sequin) {
    for (let k = 0; k < 22; k++) {
      const x = -O.bot + ((k * 0.618) % 1) * O.bot * 2;
      const y = -T * ((k * 0.414) % 1);
      g.fillStyle = k % 3 ? 'rgba(255,240,190,.55)' : 'rgba(255,255,255,.75)';
      g.fillRect(x, y, 0.7, 0.7);
    }
  }
  if (L.vest) {
    // The waistcoat over the shirt, open in a V.
    g.fillStyle = L.vest;
    g.beginPath();
    g.moveTo(-O.bot - 1, 2);
    g.lineTo(-O.bot - 1, -T - 2);
    g.lineTo(0.2, -T - 2);
    g.lineTo(2.6, -T * 0.35);
    g.lineTo(4.4, -T - 2);
    g.lineTo(O.bot + 1, -T - 2);
    g.lineTo(O.bot + 1, 2);
    g.closePath();
    g.fill();
    ell(g, GOLD, 2.8, -T * 0.25, 0.55, 0.55);
    ell(g, GOLD, 2.6, -T * 0.08, 0.55, 0.55);
  }
  if (tux) {
    // The tuxedo's white shirt front and satin lapel.
    g.fillStyle = '#f1ebdd';
    g.beginPath();
    g.moveTo(-0.4, -T - 0.5);
    g.lineTo(4.2, -T - 0.2);
    g.lineTo(2.2, -T * 0.3);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.22)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(4.6, -T + 0.4);
    g.lineTo(2.2, -T * 0.4);
    g.stroke();
  }
  if (L.dress === 'fringe') {
    // A drop waist with a band of beading at the hips.
    g.fillStyle = L.fringe ?? dark;
    g.fillRect(-O.bot - 1, -3.6, O.bot * 2 + 2, 2.2);
  }
  g.restore();
  g.beginPath();
  torsoPath(g);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  if (L.tie || tux) {
    // A bow tie at the collar.
    const c = L.tie ?? INK;
    inked(g, c, () => {
      g.moveTo(1.6, -T + 0.6);
      g.lineTo(-0.6, -T - 0.8);
      g.lineTo(-0.6, -T + 2);
      g.closePath();
      g.moveTo(1.6, -T + 0.6);
      g.lineTo(3.8, -T - 0.8);
      g.lineTo(3.8, -T + 2);
      g.closePath();
    }, 0.6);
  }
  if (L.collar) inked(g, L.collar, () => g.ellipse(1.6, -T + 0.4, 4.2, 1.4, 0, 0, TAU), 0.7);
  if (L.beads) {
    // Pearls, a long loop.
    for (let k = 0; k <= 9; k++) {
      const u = k / 9;
      const x = lerp(-1.4, 3.6, u) + Math.sin(u * Math.PI) * 1.6;
      const y = -T + 0.6 + Math.sin(u * Math.PI) * T * 0.48;
      ell(g, '#f6efe0', x, y, 0.7, 0.7);
    }
  }
  if (L.stole) inked(g, L.stole, () => g.roundRect(-O.top - 2, -T - 1.4, O.top * 2 + 4, 4.4, 2.2), 1.1);
  g.restore();
}
// Below the waist: the fringe dress to the knee (its fringe swinging), the gown to the ankle, a plain skirt, or trousers on the legs.
function lower(g, P, r, L, t) {
  if (L.dress === 'trousers') return;
  const knee = L.dress !== 'gown';
  const u = knee ? 0.08 : 0.94;
  const hem = r.legs.map((Lg) => [lerp(Lg.j[0], Lg.e[0], u), lerp(Lg.j[1], Lg.e[1], u) + (knee ? 1.6 : 0.5)]);
  const [a, b] = hem[0][0] > hem[1][0] ? [hem[0], hem[1]] : [hem[1], hem[0]];
  const flare = knee ? 2.4 : 3.6;
  const hl = add2(r.hip, r.R(-O.bot - 0.3, -2));
  const hr = add2(r.hip, r.R(O.bot + 0.3, -2));
  const [light, dark] = L.c;
  const path = () => {
    g.moveTo(hl[0], hl[1]);
    g.lineTo(hr[0], hr[1]);
    g.quadraticCurveTo(a[0] + flare, lerp(hr[1], a[1], 0.6), a[0] + flare + 0.6, a[1]);
    g.lineTo(b[0] - flare - 0.6, b[1]);
    g.quadraticCurveTo(b[0] - flare, lerp(hl[1], b[1], 0.6), hl[0], hl[1]);
    g.closePath();
  };
  inked(g, light, path, 1.5);
  g.save();
  g.beginPath();
  path();
  g.clip();
  ell(g, dark, b[0] - 2, (hl[1] + b[1]) / 2, 4, 12);
  if (L.sequin) for (let k = 0; k < 18; k++) {
    g.fillStyle = k % 3 ? 'rgba(255,240,190,.5)' : 'rgba(255,255,255,.7)';
    g.fillRect(lerp(b[0] - 3, a[0] + 3, (k * 0.618) % 1), lerp(hl[1], a[1], (k * 0.414) % 1), 0.7, 0.7);
  }
  g.restore();
  if (L.dress === 'fringe') {
    // The fringe: short strands off the hem, swinging with the hips.
    const sw = Math.sin(t * 9) * 1.2 + (P.vx ? -1.5 : 0);
    g.strokeStyle = L.fringe ?? dark;
    g.lineWidth = 0.9;
    g.lineCap = 'round';
    g.beginPath();
    for (let k = 0; k <= 9; k++) {
      const x = lerp(b[0] - flare, a[0] + flare, k / 9);
      const y = lerp(b[1], a[1], k / 9);
      g.moveTo(x, y - 0.5);
      g.lineTo(x + sw * (0.6 + (k % 3) * 0.2), y + 3.6);
    }
    g.stroke();
  }
}
function limbsAndShoes(g, P, r, L) {
  for (const i of [1, 0]) {
    const Lg = r.legs[i];
    const near = i === 0;
    limb(g, O.limbW - (L.dress === 'trousers' ? 0 : 0.6), [r.hips[i], Lg.j, Lg.e], near);
    if (L.dress === 'trousers') {
      tube(g, r.hips[i], Lg.j, O.thigh, near ? L.c[0] : L.c[1], 1.6);
      tube(g, Lg.j, Lg.e, O.shin - 1.4, near ? L.c[0] : L.c[1], 1.2);
    }
    shoe(g, Lg.e, P.feet[i].ang || 0, near);
    // A little heel on the girls' shoes.
    if (L.dress !== 'trousers') inked(g, '#141214', () => g.roundRect(Lg.e[0] - 3.6, Lg.e[1] + 1.2, 1.6, 2.6, 0.4), 0.6);
  }
}
function sleeve(g, S, A, L, near, shape) {
  limb(g, O.limbW - 0.4, [S, A.j, A.e], near);
  const tux = L.top === 'tux';
  const shirt = L.top === 'shirt';
  if (tux) {
    tube(g, S, A.j, O.upper, near ? '#1d1c20' : '#121115', 2);
    tube(g, A.j, A.e, O.fore * 0.7, near ? '#1d1c20' : '#121115', 1.8);
  } else if (shirt) {
    tube(g, S, A.j, O.upper * 0.95, near ? '#efe9dc' : '#cfc8b8', 1.8);
    tube(g, A.j, A.e, O.fore * 0.6, near ? '#efe9dc' : '#cfc8b8', 1.6);
  } else if (L.dress === 'fringe' || L.dress === 'gown' && !L.gloves) {
    // Bare arms: a cap of the dress at the shoulder only.
    tube(g, S, A.j, O.upper * 0.3, L.c[near ? 0 : 1], 1.4);
  } else tube(g, S, A.j, O.upper * 0.55, L.c[near ? 0 : 1], 1.6);
  if (L.gloves) tube(g, A.j, A.e, O.fore * 0.95, L.gloves, 1.2);
  hand(g, A.e, O.handR * (near ? 0.92 : 0.86), shape, angOf(A.j, A.e), near);
}

const costumes = new Map();
function costumeOf(kind) {
  let C = costumes.get(kind);
  if (C) return C;
  const L = LOOKS[kind];
  C = {
    id: `cf${kind}`,
    back: (g, P, r, t) => {
      sleeve(g, r.fS, r.farArm, L, false, (P.hands || [])[1] || 'fist');
      limbsAndShoes(g, P, r, L);
      lower(g, P, r, L, t);
      dressTorso(g, P, r, L);
      if (L.tray) {
        // The tray on its strap: cigarettes, matches, a gold rim.
        const at = add2(r.hip, r.R(8, -10));
        g.strokeStyle = '#2a1c10';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(r.sh[0] - 3, r.sh[1]);
        g.lineTo(at[0] - 6, at[1] - 1);
        g.moveTo(r.sh[0] + 3, r.sh[1]);
        g.lineTo(at[0] + 6, at[1] - 1);
        g.stroke();
        inked(g, '#3a2414', () => g.roundRect(at[0] - 8, at[1] - 2.5, 16, 4.5, 0.6), 1.1);
        g.fillStyle = GOLD;
        g.fillRect(at[0] - 8, at[1] - 2.6, 16, 0.8);
        for (let k = 0; k < 6; k++) {
          g.fillStyle = k % 2 ? '#efe6d2' : '#c8423a';
          g.fillRect(at[0] - 7 + k * 2.3, at[1] - 4, 1.8, 1.6);
        }
      }
    },
    front: (g, r, shape) => sleeve(g, r.nS, r.nearArm, L, true, shape),
    head: headOf(L),
  };
  costumes.set(kind, C);
  return C;
}

// ---------- Poses ----------
// Each takes the frame (0-1 round its loop). Hands are placed with reach points ([far, near], body units, facing right) within an arm's
// length of the shoulder (Adrian, Nov 14: no stretched arms).
const SH_N = [1.75, -28.5];
const SH_F = [-1.75, -29];
const within = (s, p, max = 15.5) => {
  const dx = p[0] - s[0];
  const dy = p[1] - s[1];
  const d = Math.hypot(dx, dy);
  return d <= max ? p : [s[0] + (dx / d) * max, s[1] + (dy / d) * max];
};
const reach2 = (far, near) => [within(SH_F, far), within(SH_N, near)];
const sitP = () => {
  const P = stand();
  P.feet = [{ x: 11, y: -7, ang: 0.1, st: false }, { x: 8, y: -7.5, ang: 0.1, st: false }];
  P.lean = -0.04;
  return P;
};
// pose name -> (u) => { P, reach, up (draw higher, for sitting), face }
export const POSES = {
  stand: (u) => ({ P: Object.assign(stand(Math.sin(u * TAU)), { face: 'calm' }) }),
  // The kick line: one leg up high, then the other, hands on the hips.
  kick: (u) => {
    const P = stand();
    const side = u < 0.5 ? 0 : 1;
    const k = Math.sin((u % 0.5) * 2 * Math.PI);
    P.hy = -O.hipH + 0.8 - k * 0.5;
    P.feet = [{ x: 4, y: 0, ang: 0, st: true }, { x: -3, y: 0, ang: 0, st: true }];
    P.feet[side] = { x: lerp(side ? -3 : 4, 15, k), y: -k * 15, ang: -0.5 * k, st: false };
    P.lean = -0.06 * k;
    P.face = k > 0.5 ? 'focus' : 'calm';
    return { P, reach: reach2([-6, -19], [7, -19]) };
  },
  // A slow sway with the arms up and out.
  shimmy: (u) => {
    const P = stand(Math.sin(u * TAU));
    const s = Math.sin(u * TAU);
    P.hx = s * 1.5;
    P.lean = s * 0.05;
    P.tilt = -s * 0.08;
    P.feet[0].x = 4 + s;
    P.face = 'calm';
    return { P, reach: reach2([-8 - s * 2, -40 + s * 2], [9 + s * 2, -38 - s * 2]) };
  },
  // The singer at her mic: the near hand on the stand, the far one opening out on the long notes.
  sing: (u) => {
    const P = stand(Math.sin(u * TAU) * 0.5);
    const s = Math.sin(u * TAU);
    P.lean = 0.04 + s * 0.02;
    P.tilt = -0.1 + s * 0.06;
    P.face = s > 0.3 ? 'shut' : 'calm';
    return { P, reach: reach2([lerp(-4, -12, (s + 1) / 2), lerp(-18, -30, (s + 1) / 2)], [11, -33]) };
  },
  // Polishing a glass behind the bar.
  polish: (u) => {
    const P = stand(Math.sin(u * TAU) * 0.5);
    const a = u * TAU;
    P.face = 'calm';
    return { P, reach: reach2([9, -22], [10 + Math.cos(a) * 2, -24 + Math.sin(a) * 1.5]), item: 'glass' };
  },
  // Dealing: the near hand flicks a card out over the felt.
  deal: (u) => {
    const P = stand();
    const k = Math.max(0, Math.sin(u * TAU));
    P.lean = 0.12;
    P.face = 'focus';
    return { P, reach: reach2([7, -21], [lerp(9, 15, k), lerp(-21, -19, k)]), item: k > 0.3 ? null : 'card' };
  },
  // At the coat check counter: leaning on her elbows.
  lean: (u) => {
    const P = stand(Math.sin(u * TAU) * 0.6);
    P.lean = 0.22;
    P.hy += 0.6;
    P.face = 'calm';
    P.look = Math.sin(u * TAU) > 0.6 ? -0.5 : 0;
    return { P, reach: reach2([9, -19], [12, -20]) };
  },
  // The tray in front, one hand under it.
  tray: (u) => {
    const P = stand(Math.sin(u * TAU));
    P.face = 'calm';
    return { P, reach: reach2([4, -22], [11, -22]) };
  },
  // Sitting at a table with a glass.
  sit: (u) => {
    const P = sitP();
    const sip = Math.max(0, Math.sin(u * TAU * 1) - 0.6) / 0.4;
    P.face = sip > 0.5 ? 'shut' : 'calm';
    return { P, reach: reach2([6, -18], [lerp(10, 6, sip), lerp(-20, -36, sip)]), up: 6, item: 'glass' };
  },
  // Standing with a glass, talking.
  chat: (u) => {
    const P = stand(Math.sin(u * TAU));
    const g = Math.sin(u * TAU * 2);
    P.face = 'calm';
    P.tilt = g * 0.04;
    return { P, reach: reach2([-4 + g * 3, -22 - g * 2], [9, -22]), item: 'glass' };
  },
  // Running for the door: hands up by the head.
  run: (u) => ({ P: null, walk: u, reach: reach2([-3, -42], [5, -43]), face: 'surprised' }),
};

// One body frame, cached. kind: a LOOKS key. pose: a POSES key. i: frame.
function folkFrame(kind, pose, i) {
  return sprite(`cf|${kind}|${pose}|${i}`, BOX, (g) => {
    const u = i / FRAMES;
    const p = POSES[pose](u);
    const o = { t: 0 };
    if (p.walk != null) {
      o.walkD = p.walk * STRIDE.run;
      o.run = true;
    } else o.pose = { ...p.P, face: p.face ?? p.P.face };
    g.save();
    if (p.up) g.translate(0, -p.up);
    sniperBody(g, o, 0, 0, false, { color: GOLD, warm: false, cape: 'none' }, p.reach ?? null, null, null, costumeOf(kind));
    if (p.item === 'glass') coupe(g, p.reach[1][0] + 1, p.reach[1][1] - 2);
    if (p.item === 'card') card(g, p.reach[1][0] + 2, p.reach[1][1] - 1, 0.2);
    g.restore();
  });
}
// A champagne coupe.
function coupe(g, x, y) {
  g.strokeStyle = 'rgba(230,240,250,.9)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(x - 2.8, y - 2.4);
  g.quadraticCurveTo(x, y + 0.8, x + 2.8, y - 2.4);
  g.moveTo(x, y);
  g.lineTo(x, y + 3);
  g.moveTo(x - 1.6, y + 3);
  g.lineTo(x + 1.6, y + 3);
  g.stroke();
  g.fillStyle = 'rgba(240,200,110,.75)';
  g.beginPath();
  g.moveTo(x - 2.3, y - 1.9);
  g.quadraticCurveTo(x, y + 0.2, x + 2.3, y - 1.9);
  g.closePath();
  g.fill();
}
function card(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, '#f4efe2', () => g.roundRect(-1.8, -2.6, 3.6, 5.2, 0.5), 0.6);
  g.fillStyle = '#b8322a';
  g.fillRect(-0.6, -0.8, 1.2, 1.2);
  g.restore();
}

// ---------- The crowd per floor ----------
// k: look, x, pose, f: facing, and `idle` frames run at their own speed. Placed by the room they're in (crown.js draws the room).
const C = (k, x, pose, f = 1, speed = 1) => ({ k, x, pose, f, speed });
export const CROWD = {
  1: [C('croupier', -7190, 'deal', 1), C('guestW0', -6920, 'chat', -1), C('guestM0', -6870, 'chat', 1, 0.8), C('guestW1', -6660, 'chat', 1, 1.1), C('cig', -6420, 'tray', -1, 0.7), C('barmaid', -6020, 'polish', -1)],
  3: [C('barmaid', -3420, 'polish', 1), C('guestW2', -3260, 'sit', 1, 0.6), C('singer', -2700, 'sing', 1, 0.5), C('guestM1', -2200, 'sit', -1, 0.7), C('guestW0', -2140, 'sit', -1, 0.9)],
  4: [C('dancer0', -1320, 'kick', 1, 1), C('dancer1', -1150, 'kick', 1, 1), C('dancer2', -930, 'kick', 1, 1), C('dancer3', -800, 'kick', 1, 1), C('guestW1', -560, 'shimmy', 1, 0.9), C('guestM2', -520, 'shimmy', -1, 0.9), C('guestW2', -330, 'shimmy', 1, 1.2), C('guestM0', -290, 'shimmy', -1, 1.1), C('barmaid', 220, 'polish', -1), C('coat', 455, 'lean', -1, 0.6)],
};
// Each one's state: where they are, and once they've panicked, when.
const folk = new Map();
const PANIC_SPEED = 0.16;
const GONE_MS = 380;
export function resetCrowd() {
  folk.clear();
}
function stateOf(band) {
  let list = folk.get(band);
  if (!list) {
    list = (CROWD[band] ?? []).map((c, i) => ({ ...c, at: c.x, panic: 0, gone: 0, seed: i * 977 + band * 131 }));
    folk.set(band, list);
  }
  return list;
}
// Something happened on this floor: everyone runs, a few steps of shock first.
export function panic(band, now) {
  for (const p of stateOf(band)) if (!p.panic) p.panic = now + 120 + ((p.seed * 7) % 380);
}
export const panicked = (band) => stateOf(band).some((p) => p.panic);
// Behind the play plane: the crowd of a floor, idling or running for its door. dt in ms.
export function drawCrowd(g, band, now, dt) {
  const b = BANDS[band];
  for (const p of stateOf(band)) {
    if (p.gone && now - p.gone > GONE_MS) continue;
    let pose = p.pose;
    let i = Math.floor((((now * p.speed) / 1400 + p.seed / 1000) % 1) * FRAMES);
    let f = p.f;
    let alpha = 1;
    if (p.panic && now >= p.panic) {
      const dir = Math.sign(b.door - p.at) || 1;
      f = dir;
      pose = 'run';
      p.at += dir * PANIC_SPEED * dt;
      i = Math.floor(((Math.abs(p.at) / STRIDE.run) % 1) * FRAMES);
      if (Math.abs(b.door - p.at) < 10 && !p.gone) p.gone = now;
      if (p.gone) alpha = 1 - (now - p.gone) / GONE_MS;
    }
    g.save();
    g.globalAlpha = Math.max(0, alpha);
    g.translate(p.at, FLOOR);
    g.scale(f, 1);
    stamp(g, folkFrame(p.k, pose, i));
    g.restore();
    // The moment they bolt: a sharp mark over the head.
    if (p.panic && now >= p.panic && now - p.panic < 700) {
      const k = (now - p.panic) / 700;
      g.globalAlpha = 1 - k;
      g.fillStyle = '#fff1b8';
      g.font = '800 12px Sora, sans-serif';
      g.textAlign = 'center';
      g.fillText('!', p.at, FLOOR - 70 - k * 8);
      g.globalAlpha = 1;
    }
  }
}

// ---------- His men while they're busy ----------
// The pose for an act at u (0-1 round its loop): P, reach, what's in the hand, how high to draw.
const MAN_LOOK = { color: '#c9a24a', warm: false, cape: 'none' };
const ACT_POSES = {
  phone: (u) => {
    const P = stand(Math.sin(u * TAU) * 0.5);
    P.tilt = 0.12;
    P.look = 0.5;
    P.face = Math.sin(u * TAU * 2) > 0.7 ? 'worried' : 'calm';
    return { P, reach: reach2([-1, -39], [10, -17 + Math.sin(u * TAU * 3)]), item: 'receiver' };
  },
  count: (u) => {
    const P = stand();
    P.lean = 0.14;
    const k = (u * 4) % 1;
    P.face = 'focus';
    return { P, reach: reach2([9, -19], [lerp(12, 8, k), lerp(-20, -18, k)]), item: 'bills' };
  },
  safe: (u) => {
    const P = stand();
    P.hy = -O.hipH * 0.62;
    P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.8, st: false }];
    P.lean = 0.12;
    P.face = 'focus';
    P.tilt = 0.06;
    const a = Math.sin(u * TAU) * 1.4;
    return { P, reach: reach2([8, -15], [12 + a * 0.4, -18 + a]) };
  },
  cards: (u) => {
    const P = sitP();
    P.face = Math.sin(u * TAU) > 0.8 ? 'focus' : 'calm';
    return { P, reach: reach2([6, -27], [9, -27 + Math.sin(u * TAU) * 0.6]), item: 'hand', up: 6 };
  },
  drink: (u) => {
    const P = stand(Math.sin(u * TAU));
    const sip = Math.max(0, Math.sin(u * TAU) - 0.55) / 0.45;
    P.lean = 0.06;
    P.tilt = -0.12 * sip;
    P.face = sip > 0.4 ? 'shut' : 'calm';
    return { P, reach: reach2([10, -19], [lerp(10, 6, sip), lerp(-21, -37, sip)]), item: 'tumbler' };
  },
  smoke: (u) => {
    const P = stand(Math.sin(u * TAU) * 0.6);
    const drag = Math.max(0, Math.sin(u * TAU) - 0.6) / 0.4;
    P.lean = -0.05;
    P.face = drag > 0.4 ? 'shut' : 'calm';
    return { P, reach: reach2([-3, -18], [lerp(9, 6, drag), lerp(-24, -36, drag)]), item: 'cig' };
  },
  sleep: (u) => {
    const P = sitP();
    P.lean = -0.18;
    P.tilt = 0.32 + Math.sin(u * TAU) * 0.03;
    P.face = 'shut';
    P.hy += 1;
    return { P, reach: reach2([3, -17], [7, -16]), up: 6 };
  },
  piano: (u) => {
    const P = sitP();
    P.lean = 0.1;
    P.face = 'shut';
    const a = Math.sin(u * TAU * 2);
    return { P, reach: reach2([12, -21 + a], [14, -21 - a]), up: 6 };
  },
  dance: (u) => {
    const P = stand(Math.sin(u * TAU));
    const s = Math.sin(u * TAU * 2);
    P.hx = s * 2;
    P.lean = s * 0.12;
    P.tilt = -s * 0.15;
    P.feet[0] = { x: 4 + s * 3, y: Math.min(0, -s * 4), ang: 0, st: s < 0 };
    P.face = 'shut';
    return { P, reach: reach2([-6 - s * 4, -36 + s * 4], [9 + s * 3, -38 - s * 3]) };
  },
  mop: (u) => {
    const P = stand(Math.sin(u * TAU));
    const s = Math.sin(u * TAU * 2);
    P.lean = 0.16;
    P.face = 'calm';
    return { P, reach: reach2([4 + s * 3, -27], [10 + s * 3, -19]), item: 'mop', s };
  },
  wine: (u) => {
    const P = stand();
    P.lean = 0.2;
    P.hy += 1.5;
    P.face = Math.sin(u * TAU) > 0.6 ? 'shut' : 'calm';
    return { P, reach: reach2([10, -24], [12, -17]), item: 'wineglass' };
  },
  // Area 1's train (Nov 29, mine): laying a card on the baize and back, his hand of cards in the other.
  play: (u) => {
    const P = sitP();
    const k = Math.max(0, Math.sin(u * TAU));
    P.lean = 0.08 * k;
    P.face = k > 0.5 ? 'focus' : 'calm';
    return { P, reach: reach2([lerp(5, 15, k), lerp(-27, -31, k)], [8, -28]), item: 'hand', up: 6 };
  },
  // At the parlour's piano: up at the keys, the hands walking.
  keys: (u) => {
    const P = sitP();
    P.lean = 0.12;
    P.face = 'shut';
    const a = Math.sin(u * TAU * 2) * 1.5;
    return { P, reach: reach2([13, -30 + a], [15, -30 - a]), up: 6 };
  },
  // Asleep on the parlour's sofa, by his paper: head lolled back, breathing.
  doze: (u) => {
    const P = sitP();
    P.lean = -0.2;
    P.tilt = 0.34 + Math.sin(u * TAU) * 0.03;
    P.face = 'shut';
    P.hy += 1;
    return { P, reach: reach2([4, -16], [8, -15]), up: 11 };
  },
  // Seeing you: a jump with the hands flung up and open, the eyes wide.
  startle: () => {
    const P = stand();
    P.hy -= 4;
    P.feet = [{ x: 5, y: -5, ang: -0.2, st: false }, { x: -4, y: -4, ang: 0.3, st: false }];
    P.lean = -0.16;
    P.face = 'surprised';
    P.hands = ['open', 'open'];
    return { P, reach: reach2([-10, -40], [10, -41]) };
  },
  // Patting the jacket for the gun.
  fumble: (u) => {
    const P = stand();
    P.lean = 0.05;
    P.face = 'worried';
    const k = Math.sin(u * TAU * 2);
    return { P, reach: reach2([-2, -24], [3 + k, -23 + k]) };
  },
};
const ACT_FRAMES = 8;
function manFrame(id, act, i) {
  return sprite(`cm|${id % 3}|${act}|${i}`, BOX, (g) => {
    const p = ACT_POSES[act](i / ACT_FRAMES);
    g.save();
    if (p.up) g.translate(0, -p.up);
    mafiaBody(g, { id, t: 0, pose: p.P }, 0, 0, false, MAN_LOOK, p.reach, null, null);
    manItem(g, p);
    g.restore();
  });
}
function manItem(g, p) {
  const [fx, fy] = p.reach[0];
  const [nx, ny] = p.reach[1];
  if (p.item === 'receiver') {
    // The phone's receiver at his ear, its curly cord.
    inked(g, '#1a1716', () => g.roundRect(fx - 2, fy - 5, 4, 10, 1.6), 0.9);
    g.strokeStyle = '#1a1716';
    g.lineWidth = 0.8;
    g.beginPath();
    for (let k = 0; k < 8; k++) g.arc(fx + 1 + k * 0.6, fy + 6 + k * 2.4, 1.2, 0, TAU);
    g.stroke();
  } else if (p.item === 'bills') {
    for (let k = 0; k < 3; k++) inked(g, '#9cb07a', () => g.roundRect(nx - 3 + k, ny - 2 - k * 0.6, 6, 3, 0.4), 0.6);
  } else if (p.item === 'hand') {
    for (let k = -2; k <= 2; k++) card(g, nx + 1 + k * 1.4, ny - 3, k * 0.25);
  } else if (p.item === 'tumbler') {
    inked(g, 'rgba(230,240,250,.55)', () => g.roundRect(nx - 2, ny - 5, 4, 5, 0.6), 0.6);
    g.fillStyle = 'rgba(200,130,40,.85)';
    g.fillRect(nx - 1.6, ny - 2.6, 3.2, 2.2);
  } else if (p.item === 'cig') {
    g.strokeStyle = '#f2ece0';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(nx + 1, ny - 1);
    g.lineTo(nx + 5, ny - 2);
    g.stroke();
    ell(g, '#ff7a3a', nx + 5.4, ny - 2.1, 0.6, 0.6);
  } else if (p.item === 'mop') {
    g.strokeStyle = '#8a6a44';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(fx - 3, fy - 6);
    g.lineTo(nx + 9 + (p.s ?? 0) * 2, 0);
    g.stroke();
    inked(g, '#cfc6b0', () => g.ellipse(nx + 10 + (p.s ?? 0) * 2, -1, 6, 2, 0, 0, TAU), 0.8);
  } else if (p.item === 'wineglass') {
    g.strokeStyle = 'rgba(230,240,250,.85)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(nx - 2, ny - 6);
    g.quadraticCurveTo(nx - 2.6, ny - 1.5, nx, ny - 1);
    g.quadraticCurveTo(nx + 2.6, ny - 1.5, nx + 2, ny - 6);
    g.moveTo(nx, ny - 1);
    g.lineTo(nx, ny + 2);
    g.stroke();
    g.fillStyle = 'rgba(120,16,28,.9)';
    g.beginPath();
    g.ellipse(nx, ny - 2.6, 1.8, 1.3, 0, 0, TAU);
    g.fill();
  }
}
// Draws a man of the club while he's busy or surprised. Returns false once he's fighting (the usual stamp draws him).
// m: [id, act, al, fear, band] from the room.
export function drawClubMan(g, m, x, y, f, now) {
  const [id, a, al] = m;
  const act = ACTS[a];
  let name = act;
  let i = Math.floor((((now + id * 733) / (act === 'dance' ? 900 : act === 'count' ? 1600 : 2600)) % 1) * ACT_FRAMES);
  let dy = 0;
  if (al >= 0) {
    if (al >= SURPRISE - 8) return false;
    if (al < STARTLE) {
      name = 'startle';
      i = 0;
      // The jump: up and back down over the startle.
      dy = -Math.sin((Math.PI * Math.min(al, STARTLE)) / STARTLE) * 9;
    } else {
      name = 'fumble';
      i = Math.floor(((al - STARTLE) / 4) % ACT_FRAMES);
    }
  }
  g.save();
  g.translate(x, y + dy);
  g.scale(f, 1);
  stamp(g, manFrame(id, name, i));
  g.restore();
  // The mark over him the moment he sees you.
  if (al >= 0 && al < SURPRISE) {
    const k = al / SURPRISE;
    g.globalAlpha = 1 - k * k;
    g.fillStyle = '#fff1b8';
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.font = '800 15px Sora, sans-serif';
    g.textAlign = 'center';
    g.strokeText('!', x, y - 74 - k * 6 + dy);
    g.fillText('!', x, y - 74 - k * 6 + dy);
    g.globalAlpha = 1;
  }
  return true;
}
// Area 1's train rooms (Nov 29, Adrian: "let them do stuffs, theyre human!"): a room's man at his act (trainmap.js ROOM_MEN) until you
// drop in; then up off his seat (the startle's jump), the "!" (the room's 'heard'), patting for his gun, then the usual stamp.
// el: ms since he saw you, -1 before. Timings and the notes, z's and smoke mine.
const ROOM_MS = { cards: 2600, play: 2300, keys: 760, doze: 3600, smoke: 3200, drink: 2800 };
const roomFrame = (id, act, i, color) =>
  sprite(`rm|${id % 3}|${act}|${i}|${color}`, BOX, (g) => {
    const p = ACT_POSES[act](i / ACT_FRAMES);
    g.save();
    if (p.up) g.translate(0, -p.up);
    mafiaBody(g, { id, t: 0, pose: p.P }, 0, 0, false, { ...MAN_LOOK, color }, p.reach, null, null);
    manItem(g, p);
    g.restore();
  });
export function drawRoomMan(g, p, x, y, now, el, color, stand) {
  const f = p.f || 1;
  let name = p.act;
  let i = Math.floor((((now + p.id * 733) / (ROOM_MS[name] ?? 2600)) % 1) * ACT_FRAMES);
  let dy = 0;
  if (el >= 0 && el < stand) {
    name = 'startle';
    i = 0;
    dy = -Math.sin((Math.PI * el) / stand) * 9;
  } else if (el >= 0) {
    name = 'fumble';
    i = Math.floor(((el - stand) / 70) % ACT_FRAMES);
  }
  g.save();
  g.translate(x, y + dy);
  g.scale(f, 1);
  stamp(g, roomFrame(p.id, name, i, color));
  g.restore();
  if (el >= 0) return;
  const s = now / 1000 + p.id * 0.37;
  if (name === 'keys') {
    // Notes off the keys, drifting up and back over his head.
    for (let k = 0; k < 3; k++) {
      const u = (s * 0.45 + k / 3) % 1;
      const nx = x + f * (16 - u * 14) + Math.sin(u * 7 + k) * 3;
      const ny = y - 44 - u * 34;
      g.globalAlpha = 0.7 * Math.sin(u * Math.PI);
      g.fillStyle = '#f2e3b6';
      g.beginPath();
      g.ellipse(nx, ny, 2, 1.5, -0.4, 0, TAU);
      g.fill();
      g.fillRect(nx + 1.3, ny - 8, 0.9, 8);
      if (k !== 1) g.fillRect(nx + 1.3, ny - 8, 3, 1.2);
    }
  } else if (name === 'doze') {
    g.fillStyle = '#e8ecf4';
    g.textAlign = 'center';
    for (let k = 0; k < 3; k++) {
      const u = (s * 0.3 + k / 3) % 1;
      g.globalAlpha = 0.75 * Math.sin(u * Math.PI);
      g.font = `700 ${Math.round(6 + u * 5)}px Sora, sans-serif`;
      g.fillText('z', x - f * (6 + u * 10), y - 50 - u * 26);
    }
  } else if (name === 'smoke') {
    // The cigarette's smoke curling up from his hand.
    const [hx, hy] = ACT_POSES.smoke(i / ACT_FRAMES).reach[1];
    for (let k = 0; k < 5; k++) {
      const u = (s * 0.4 + k / 5) % 1;
      g.globalAlpha = 0.3 * (1 - u);
      g.fillStyle = '#d6dce6';
      g.beginPath();
      g.arc(x + f * (hx + 5) + Math.sin(u * 6 + k) * 3 * u, y + hy - 2 - u * 38, 1 + u * 4, 0, TAU);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}
// A man out cold: flat on his back where he dropped, stars round his head for a while.
const koSprite = (id) =>
  sprite(`cko|${id % 3}`, [-60, -30, 120, 34], (g) => {
    g.save();
    g.rotate(-Math.PI / 2);
    g.translate(0, 0);
    const P = stand();
    P.face = 'ko';
    P.feet = [{ x: 6, y: 0, ang: 0.4, st: false }, { x: -4, y: 0, ang: 0.2, st: false }];
    mafiaBody(g, { id, t: 0, pose: P }, 0, 0, false, MAN_LOOK, reach2([-4, -18], [-12, -36]), null, null);
    g.restore();
  });
export function drawKnockedOut(g, ko, now, at) {
  const [x, y, f, id] = ko;
  g.save();
  g.translate(x, y - 7);
  g.scale(-f, 1);
  stamp(g, koSprite(id));
  g.restore();
  const age = now - at;
  if (age < 4200) {
    g.globalAlpha = Math.min(1, (4200 - age) / 600);
    for (let k = 0; k < 3; k++) {
      const a = now / 260 + (k * TAU) / 3;
      const hx = x - f * 38 + Math.cos(a) * 9;
      const hy = y - 22 + Math.sin(a) * 3;
      g.fillStyle = k === 1 ? '#fff1b8' : GOLD;
      g.beginPath();
      for (let s = 0; s < 10; s++) {
        const r = s % 2 ? 1.2 : 3;
        g.lineTo(hx + Math.cos((s * Math.PI) / 5) * r, hy + Math.sin((s * Math.PI) / 5) * r);
      }
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
  }
}

// ---------- Area 1's snow (Nov 16, Adrian picked B "firewood"): the two at the fire, busy until they see you ----------
// chop: the axe up over his head and down through the log on the stump (WOOD_STUMP ahead of him), the halves falling apart, chips.
// carry: the split wood in his arms, walking; haul: walking back empty; pick / drop: stooping at the stump or the pile (u: how far into
// the stoop). Every pose, timing and shape mine.
export const WOOD_STUMP = 28;
export const CHOP_MS = 1700;
export const CHOP_STRIKE = 0.5;
const SMOKE_MS = 5200;
const WOOD_FRAMES = { chop: 16, carry: 12, haul: 12, pick: 8, drop: 8, smoke: 16 };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// Bent at the hips, the shoulders come down and forward, so a stooping hand reaches lower without a longer arm.
const stoopReach = (far, near) => [within([SH_F[0] + 4, SH_F[1] + 6], far), within([SH_N[0] + 4, SH_N[1] + 6], near)];
const stoop = (u, logs) => {
  const s = Math.sin(Math.PI * u);
  const P = stand();
  P.hy = -O.hipH + s * 5;
  P.lean = s * 0.36;
  P.face = 'calm';
  return { P, reach: stoopReach(lerp2([6, -20], [12, -9], s), lerp2([9, -20], [15, -9], s)), item: logs ? 'logs' : null };
};
const WOOD_POSES = {
  chop: (u) => {
    // Up slowly, down fast, then a beat with the blade in the stump.
    const r = u < 0.42 ? Math.sin((u / 0.42) * Math.PI * 0.5) : u < CHOP_STRIKE ? 1 - ((u - 0.42) / (CHOP_STRIKE - 0.42)) ** 2 : 0;
    const P = stand();
    P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -6, y: 0, ang: 0, st: true }];
    P.hy = -O.hipH + (1 - r) * 1.5;
    P.lean = lerp(0.22, -0.1, r);
    P.face = 'focus';
    const reach = reach2(lerp2([8, -18], [-3, -42], r), lerp2([12, -17], [1, -43], r));
    return { P, reach, item: 'axe', a: lerp(0.6, -2.5, r), u };
  },
  carry: (u) => ({ walk: u, reach: reach2([7, -22], [10, -21]), item: 'logs' }),
  haul: (u) => ({ walk: u, reach: null }),
  pick: (u) => stoop(u, u > 0.5),
  drop: (u) => stoop(u, u < 0.5),
  // Area 1's roof (Nov 27): smoking at the edge, his back to the roof. Weight on one leg, the far hand in his coat pocket, the near one up
  // to his mouth (a third of the loop), down at his side for the rest. Mine.
  smoke: (u) => {
    const up = u < 0.12 ? Math.sin((u / 0.12) * Math.PI * 0.5) : u < 0.34 ? 1 : u < 0.46 ? Math.cos(((u - 0.34) / 0.12) * Math.PI * 0.5) : 0;
    const P = stand();
    P.feet = [{ x: 5, y: 0, ang: 0, st: true }, { x: -4, y: 0, ang: 0.1, st: true }];
    P.hy = -O.hipH + 0.6;
    P.lean = -0.04 + up * 0.03;
    P.face = 'calm';
    return { P, reach: reach2([2, -18], lerp2([5, -15], [7.5, -37], up)), item: 'cig', u, up };
  },
};
function splitLog(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  inked(g, '#6b4a2e', () => g.rect(-2.6, -11, 5.2, 11), 0.9);
  g.fillStyle = '#d9b98a';
  g.fillRect(-1.6, -10.4, 1.6, 9.8);
  g.restore();
}
function woodItem(g, p) {
  if (p.item === 'cig') {
    // The cigarette in his fingers, its end toward his face when it's up; the ember is live (drawWoodGuard).
    const [x, y] = p.reach[1];
    g.save();
    g.translate(x, y);
    g.rotate(lerp(0.4, -0.5, p.up));
    g.fillStyle = '#efe6d2';
    g.fillRect(0, -0.8, 6, 1.6);
    g.fillStyle = '#c47a3a';
    g.fillRect(0, -0.8, 1.6, 1.6);
    g.restore();
    return;
  }
  if (p.item === 'logs') {
    const [x, y] = p.reach[1];
    for (const [dx, dy] of [[-3, 1], [2, 1], [-1, -3]]) {
      inked(g, '#6b4a2e', () => g.roundRect(x - 9 + dx, y - 2 + dy, 16, 4.4, 1.2), 0.9);
      g.fillStyle = '#d9b98a';
      g.beginPath();
      g.ellipse(x + 7 + dx, y + 0.2 + dy, 1.2, 2, 0, 0, TAU);
      g.fill();
    }
  }
  if (p.item !== 'axe') return;
  // The log on the stump: whole until the blade goes through, then the halves fall either side.
  const sx = WOOD_STUMP;
  const k = clamp((p.u - CHOP_STRIKE) / 0.14, 0, 1);
  if (p.u < CHOP_STRIKE) {
    inked(g, '#6b4a2e', () => g.rect(sx - 4, -19, 8, 11), 0.9);
    g.fillStyle = '#d9b98a';
    g.beginPath();
    g.ellipse(sx, -19, 4, 1.2, 0, 0, TAU);
    g.fill();
  } else {
    splitLog(g, sx - 2.6 - k * 7, -8 + k * 8, -k * 1.4);
    splitLog(g, sx + 2.6 + k * 7, -8 + k * 8, k * 1.4);
    if (k < 1) {
      g.fillStyle = '#d9b98a';
      for (let c = 0; c < 5; c++) g.fillRect(sx + (c - 2) * 3 * k * 3, -10 - Math.sin(Math.PI * k) * (6 + c * 2), 1.3, 1.3);
    }
  }
  // The axe: the haft from the far hand through the near one, the head at its end.
  const [fx, fy] = p.reach[0];
  const [nx, ny] = p.reach[1];
  const hx = nx + Math.cos(p.a) * 19;
  const hy = ny + Math.sin(p.a) * 19;
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(fx - Math.cos(p.a) * 3, fy - Math.sin(p.a) * 3);
  g.lineTo(hx, hy);
  g.stroke();
  g.strokeStyle = '#a07a4a';
  g.lineWidth = 1.8;
  g.stroke();
  g.lineCap = 'butt';
  g.save();
  g.translate(hx, hy);
  g.rotate(p.a);
  inked(g, '#4a4f58', () => {
    g.moveTo(-2, -2.4);
    g.lineTo(3, -5.5);
    g.lineTo(3.6, 5.5);
    g.lineTo(-2, 2.4);
    g.closePath();
  }, 0.9);
  g.fillStyle = '#c9d2de';
  g.fillRect(2.6, -4.6, 0.9, 9.2);
  g.restore();
}
const woodFrame = (id, act, i, color) =>
  sprite(`wd|${id % 3}|${act}|${i}|${color}`, BOX, (g) => {
    const n = WOOD_FRAMES[act];
    const p = WOOD_POSES[act](i / n);
    const o = { id, t: 0 };
    if (p.walk != null) o.walkD = p.walk * STRIDE.walk;
    else o.pose = p.P;
    mafiaBody(g, o, 0, 0, false, { color, warm: false, cape: 'none' }, p.reach, null, null);
    woodItem(g, p);
  });
// The page's call while he's busy (`bz` on him). u: 0-1 through the act (chop by the clock, carry by distance, pick and drop by the wait).
export function drawWoodMan(g, id, act, u, x, y, f, color) {
  const n = WOOD_FRAMES[act];
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  stamp(g, woodFrame(id, act, Math.min(n - 1, Math.floor((((u % 1) + 1) % 1) * n)), color));
  g.restore();
}
// A busy man at the fire, from the room's fields on him: chop by the clock (a thunk as the blade lands), carry by distance walked, the
// stoops by his wait. stoop: the room's BUSY_STOOP.
const chopped = new Map();
// The cigarette's tip in the near hand for a smoke frame (body units), for the live ember and smoke.
const cigTip = (u) => {
  const p = WOOD_POSES.smoke(u);
  const [hx, hy] = p.reach[1];
  const a = lerp(0.4, -0.5, p.up);
  return [hx + Math.cos(a) * 6, hy + Math.sin(a) * 6, p.up];
};
const smokeGlow = () => sprite('cigglow', [-8, -8, 16, 16], (g) => {
  const f = g.createRadialGradient(0, 0, 0, 0, 0, 8);
  f.addColorStop(0, 'rgba(255,160,70,.9)');
  f.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = f;
  g.fillRect(-8, -8, 16, 16);
});
export function drawWoodGuard(g, p, x, y, now, color, stoopSteps) {
  if (p.bz === 'smoke') {
    // A slow loop each, out of step with each other; the ember brightens on the draw; smoke curls off the tip and, after a draw, out of him.
    const u = ((now + p.id * 2300) / SMOKE_MS) % 1;
    const f = p.f || 1;
    drawWoodMan(g, p.id, 'smoke', u, x, y, f, color);
    const [tx, ty, up] = cigTip(Math.floor(u * WOOD_FRAMES.smoke) / WOOD_FRAMES.smoke);
    const ex = x + tx * f;
    const ey = y + ty;
    const hot = up > 0.9 ? 1 : 0.55 + 0.1 * Math.sin(now / 160);
    g.globalAlpha = hot;
    g.drawImage(smokeGlow(), ex - 6, ey - 6, 12, 12);
    g.globalAlpha = 1;
    g.fillStyle = up > 0.9 ? '#ffd27a' : '#ff8a3a';
    g.fillRect(ex - 0.8, ey - 0.8, 1.6, 1.6);
    for (let i = 0; i < 5; i++) {
      const s = (now / 2600 + i / 5 + p.id * 0.13) % 1;
      g.fillStyle = `rgba(214,220,230,${(0.35 * (1 - s)).toFixed(3)})`;
      g.beginPath();
      g.arc(ex + Math.sin(s * 6 + i) * 3 * s + s * 10, ey - s * 40, 1 + s * 4, 0, Math.PI * 2);
      g.fill();
    }
    // The breath out, a little after the draw: a soft cloud from his mouth, drifting off the edge.
    const out = u - 0.36;
    if (out > 0 && out < 0.3) {
      const s = out / 0.3;
      g.fillStyle = `rgba(220,226,236,${(0.4 * (1 - s)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(x + f * (9 + s * 20), y - 39 - s * 8, 3 + s * 9, 2 + s * 5, 0, 0, Math.PI * 2);
      g.fill();
    }
    return;
  }
  if (p.bz === 'chop') {
    const t = (now + p.id * 311) / CHOP_MS;
    const loop = Math.floor(t - CHOP_STRIKE);
    if (chopped.has(p.id) && chopped.get(p.id) !== loop) play('thunk');
    chopped.set(p.id, loop);
    return drawWoodMan(g, p.id, 'chop', t, x, y, p.f, color);
  }
  const f = p.f || 1;
  if (p.bw > 0) return drawWoodMan(g, p.id, p.bd ? 'drop' : 'pick', p.bw / stoopSteps, x, y, f, color);
  drawWoodMan(g, p.id, p.bd ? 'carry' : 'haul', (x * f) / STRIDE.walk, x, y, f, color);
}
export { clamp };
