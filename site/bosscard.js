// The boss card (Ink, Dec 10; the Ink mockup's pre-fight and Area end): the card's left side is a lit stage with the boss standing on it
// in his poster stance (poster.js), large, breaking over the card's top on a PC. Ken's Rise at sunset, Emman's Kill Pit by its fire,
// Bourbon's hall under its shaft of light; a boss with no poster yet stands in his game body as a stand-in (Adrian, Dec 10), on a plain
// warm stage. Greyed under a red STRUCK once he's beaten. The look is the mockup's (mine, his OK to build); ink.css styles it.
import { BOURBON, MAFIA, POACHER, SNIPER, TRAPPER } from './sim.js';
import { drawHero, getWear, setWear } from './heroes.js';
import { DUO_POSTER, GROUNDED, drawGrounded, MECH_POSTER_TOP, MECH_POSTER_WIDE, drawMechPoster, drawPoster, groundedState, posterTop, posterWide } from './poster.js';
import { airOff, airOn } from './posterfx.js';
import { LIST, listNo } from './scene.js';
import { drawVesperStill } from './vesperart.js';
import { PARKER, PARKER_TOP, PARKER_WIDE, drawParkerShade } from './parker.js';

// Vesper (the event below the shop, Dec 15) is no hero: her end card asks for her by this key, and stands her before her rose window at night.
export const VESPER_CARD = 'vesper';
const STAGE = { [TRAPPER]: 'sun', [POACHER]: 'pit', [BOURBON]: 'hall', [VESPER_CARD]: 'rose' };
// The figure's box, as the mockup sizes it: [PC width, PC height, phone width, phone height], STRUCK's height on him (%), and whether the
// picture is turned to face into the card (Ken's stance faces away from it).
const SIZE = {
  [TRAPPER]: [430, 630, 250, 262, 60, true],
  [POACHER]: [430, 552, 258, 262, 76, false],
  [BOURBON]: [490, 520, 262, 258, 66, false],
  [VESPER_CARD]: [440, 540, 256, 262, 58, false],
  [MAFIA]: [470, 560, 262, 262, 58, false],
};
const STAND_IN = [380, 540, 236, 262, 52, false];
// Mae and Kalpe back to back are twice as wide as one.
const DUO_SIZE = [560, 520, 262, 262, 58, false];

// "20 on the list", or '' for anyone not on Parcademy's list.
export function rankLine(hero) {
  const at = LIST.findIndex((l) => l[2] === hero);
  return at < 0 ? '' : `${Number(listNo(at))} on the list`;
}

// Dust motes (gold), embers (the pit) or grit falling (the hall), placed by a fixed seed so the stage looks the same every time.
function motes() {
  let html = '';
  for (let i = 0; i < 16; i++) {
    const r = (n) => Math.abs((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1);
    html += `<i class="mote" style="left:${(6 + r(1) * 66).toFixed(1)}%;top:${(30 + r(2) * 65).toFixed(1)}%;--s:${(2 + r(3) * 3).toFixed(1)};--d:${(6 + r(3) * 5).toFixed(1)}s;--w:-${(r(1) * 9).toFixed(1)}s;--x:${Math.round((r(2) - 0.5) * 60)}"></i>`;
  }
  return html;
}

// card: the element holding .bc-stage and .bc-pose (with its canvas and .bc-stamp). Sets its size and stage, then draws him once.
// dead: greyed and STRUCK. mech: Mech William shows the suit. duo: Mae and Kalpe together (their joint fight).
export function fillBossCard(card, hero, { dead = false, mech = false, duo = false, color = '#ffc94d' } = {}) {
  const [pw, ph, qw, qh, struck, flip] = mech ? STAND_IN : duo ? DUO_SIZE : SIZE[hero] ?? STAND_IN;
  card.style.setProperty('--pw', pw);
  card.style.setProperty('--ph', ph);
  card.style.setProperty('--qw', qw);
  card.style.setProperty('--qh', qh);
  card.style.setProperty('--struck', `${struck}%`);
  const kind = mech ? 'plain' : STAGE[hero] ?? 'plain';
  const stage = card.querySelector('.bc-stage');
  if (stage.dataset.kind !== kind) {
    stage.dataset.kind = kind;
    stage.className = `bc-stage ${kind}`;
    stage.innerHTML = `${kind === 'pit' ? '<i class="shafts"></i><i class="flick"></i>' : kind === 'hall' ? '<i class="beam"></i>' : kind === 'rose' ? '<i class="rose"></i>' : kind === 'sun' ? '<i class="rays"></i>' : ''}${motes()}<i class="sweep"></i><i class="foot"></i><i class="edge"></i>`;
  }
  card.classList.toggle('dead', dead);
  const pose = card.querySelector('.bc-pose');
  pose.className = `bc-pose ${kind}`;
  const c = pose.querySelector('canvas:not(.pose-air)');
  // His air (posterfx.js), none round a man struck off the list, nor on the Lobby's small card; kept off the words beside him.
  drawStance(c, hero, { mech, duo, color, flip, air: !dead && c.offsetWidth > 150 ? [0.08, 0.16] : null });
}

// Him in his stance, feet on the canvas's foot, filling its height; sized to the canvas's box on screen (it must be showing), at most 2
// backing pixels a CSS pixel. flip turns him round (the card wants him facing in; the home's poster, facing you). stand: the plain standing
// figure, not the poster stance (the Lobby's you, Dec 11).
// You, grounded and idle (poster.js), on the player card and the Lobby's plinth: call it whenever the canvas shows or changes size.
// It ticks about 15 times a second while the canvas is on screen and redraws only when the pose moves (a blink, a glance, the fidget)
// or the box changes size, so most ticks draw nothing. wear: someone else's clothes for this canvas (heroes.js keeps one outfit).
const idles = new WeakMap();
export function idleYou(c, wear = null) {
  let L = idles.get(c);
  if (!L) idles.set(c, (L = { id: 0, key: '', last: 0 }));
  L.wear = wear;
  L.key = '';
  const tick = (now) => {
    L.id = 0;
    if (!c.isConnected || !c.getClientRects().length) return;
    L.id = requestAnimationFrame(tick);
    if (now - L.last < 66) return;
    L.last = now;
    const st = groundedState(now);
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    const key = `${w}x${h} ${st.look} ${st.fid} ${st.blink}`;
    if (key === L.key) return;
    L.key = key;
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    // Fit him at 80% of the canvas (Adrian, Dec 14: smaller), his body on the canvas's middle, the pistol still inside.
    const half = Math.max(GROUNDED.mid - GROUNDED.left, GROUNDED.right - GROUNDED.mid);
    const scale = Math.min((h * 0.8) / -GROUNDED.top, (w * 0.8) / (2 * half));
    const keep = L.wear && getWear();
    if (keep) setWear({ ...keep, ...L.wear });
    drawGrounded(g, { hero: SNIPER, color: '#ffc94d', x: w / 2 - scale * GROUNDED.mid, y: h * 0.985, scale }, st);
    if (keep) setWear(keep);
  };
  if (!L.id) L.id = requestAnimationFrame(tick);
}

export function drawStance(c, hero, { mech = false, duo = false, color = '#ffc94d', flip = false, stand = false, air = null } = {}) {
  c.style.transform = flip ? 'scaleX(-1)' : '';
  const r = c.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = Math.max(1, Math.round(r.width * dpr));
  c.height = Math.max(1, Math.round(r.height * dpr));
  const g = c.getContext('2d');
  // air: [sideways, up], how far his live effects reach past the canvas, as fractions of it.
  const key = mech ? 'mech' : duo ? 'duo' : hero;
  const feet = c.height * 0.985;
  // body(t) draws him at t ms on the card's clock; x, s: where his feet are and backing pixels a unit, for the air.
  let body, x, s;
  if (mech) {
    // His poster (poster.js, Dec 16): his fight body in a pose of its own.
    const [span, shift] = MECH_POSTER_WIDE;
    s = Math.min((c.height * 0.97) / -MECH_POSTER_TOP, c.width / span);
    x = c.width / 2 - s * shift;
    body = (t) => drawMechPoster(g, { x, y: feet, scale: s, color, t });
  } else if (hero === VESPER_CARD) {
    // Her hovering still (vesperart.js) spans about 82 wide (her wings trail left) and 94 tall, from her antennae to her hem; sized with
    // room to spare on the right so her near wing stays inside the stage's slanted cut.
    const k = Math.min((c.height * 0.95) / 94, c.width / 100);
    body = () => drawVesperStill(g, c.width / 2 + 10 * k, feet - 13 * k, k);
  } else if (hero === PARKER) {
    const [span, shift] = PARKER_WIDE;
    s = Math.min((c.height * 0.97) / -PARKER_TOP, c.width / span);
    x = c.width / 2 - s * shift;
    body = (t) => drawParkerShade(g, { x, y: feet, scale: s, t });
  } else {
    const entry = duo ? DUO_POSTER : undefined;
    const top = !stand && posterTop(hero, entry);
    if (top) {
      // The stance fills the box from its feet to its highest point (Ken's lasso); your kneeling shot is long (the rifle), so it's sized
      // by its width and stands back a little to stay centred.
      const [span, shift] = hero === SNIPER ? [96, 14] : posterWide(hero, entry) ?? [52, 0];
      s = Math.min((c.height * 0.97) / -top, c.width / span);
      x = c.width / 2 - s * shift;
      body = (t) => drawPoster(g, { hero, color, x, y: feet, scale: s, t }, entry);
    } else {
      s = Math.min((c.height * 0.86) / 64, c.width / 64); // the aimed gun reaches 35 out, so he stands back to fit it
      x = c.width / 2 - s * 5;
      body = (t) => drawHero(g, { hero, color, x, y: feet, f: 1, vx: 0, ground: true, t, scale: s, preview: true, boss: hero === MAFIA });
    }
  }
  const paint = (t) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    body(t);
  };
  // With his air he lives on its clock (Dec 17, Adrian's pick B: breathing, blinks, his own beat; poster.js); a still card is drawn once.
  if (air && s) airOn(c, key, { x, y: feet, s, flip, bleed: air, body: paint });
  else {
    airOff(c);
    paint(0);
  }
}

// True when his stance must be turned to face into the card (the home's poster wants the other way).
export const cardFlip = (hero) => !!(SIZE[hero] ?? STAND_IN)[5];
