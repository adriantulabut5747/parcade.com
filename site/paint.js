// Plain drawing helpers for the hotel's art and films (Area 2, Nov 16). No imports, so art.js can use hotel.js without a load-order loop.
export const DW = 960;
export const DH = 540;
export const TAU = Math.PI * 2;
export const PHONE = !!document.documentElement?.classList.contains('touch');
// &empty (the map card stills, Dec 16, Adrian: no UI at all): no keycaps, ring prompts, miss cards or yellow arrows in the picture.
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');
export const ease = (u) => u * u * (3 - 2 * u);
export const easeOut = (u) => 1 - (1 - u) ** 3;
export const easeIn = (u) => u * u * u;
export const easeIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
export const clamp01 = (u) => Math.max(0, Math.min(1, u));
// A rifle's laser (Dec 12, Adrian: always straight out of the barrel, never bent onto a mark or left hanging where a body was): from the
// muzzle m along the barrel's unit direction d, it stops on the first of `hits` ([x, y, r]: a body, a rope, a surface) its line passes
// within r of, else runs on `far`. Returns [x, y, hit].
export function laserRay(m, d, hits = [], far = 1400) {
  let best = far;
  let hit = false;
  for (const [x, y, r] of hits) {
    const px = x - m[0];
    const py = y - m[1];
    const along = px * d[0] + py * d[1];
    if (along > 0 && along < best && Math.abs(px * d[1] - py * d[0]) <= r) {
      best = along;
      hit = true;
    }
  }
  return [m[0] + d[0] * best, m[1] + d[1] * best, hit];
}
export const mix = (a, b, u) => a + (b - a) * u;
export const span = (t, a, b) => clamp01((t - a) / (b - a));
// The line on screen (a film's subtitle or a bubble) and how long it has left, so J can skip it in any film (Adrian, Nov 20: J skips the
// talk, not the film). sawLine is called where lines are drawn; takeLine gives what's left of the line seen this frame, once.
// typing: ms until it's fully typed on; text tells one line from the next.
const lineNow = { left: 0, typing: 0, text: '', at: -1e9 };
// Between a skipped line and the next one the film runs at FF_RATE (Adrian, Nov 23: no blanks, but no jump cuts either).
const FF_RATE = 5;
const ff = { text: null, until: 0 };
// A line J finished typing (Adrian, Dec 10: every film): drawn whole from then on, whatever the film's own clock says. It lapses
// once the line has been off screen half a second, so the same words said again later type on again.
const typedOut = { text: null, at: 0 };
export const typedWhole = (text) => text === typedOut.text && performance.now() - typedOut.at < 500;
export const sawLine = (left, typing = 0, text = '') => {
  if (!(left > 0)) return;
  const now = performance.now();
  if (text === typedOut.text) {
    typedOut.at = now;
    typing = 0;
  }
  Object.assign(lineNow, { left, typing, text, at: now });
  if (ff.text !== null && text !== ff.text) ff.text = null;
};
// J on a line still typing fills it in at once (true, and the press is used). Call it before any film's own line skip.
export const finishTyping = () => {
  if (performance.now() - lineNow.at >= 150 || lineNow.typing <= 40) return false;
  Object.assign(typedOut, { text: lineNow.text, at: performance.now() });
  lineNow.at = -1e9;
  return true;
};
export const takeLine = () => {
  const left = performance.now() - lineNow.at < 150 ? lineNow.left : 0;
  lineNow.at = -1e9;
  return left;
};
// J or a tap on a line (Adrian, Nov 23; Dec 10): while it types, it's filled in and this gives 0; typed, the ms past its end, and the
// film fast-forwards to the next line. 0 with no line on screen.
export const takeSkip = () => {
  if (finishTyping() || performance.now() - lineNow.at >= 150) return 0;
  lineNow.at = -1e9;
  // 1.2 s of real time at most (6 s of film): a last line doesn't race the ending.
  Object.assign(ff, { text: lineNow.text, until: performance.now() + 1200 });
  return lineNow.left + 20;
};
// How fast films run now. Every film's step cap is multiplied by it, so the fast-forward isn't clipped.
export const ffRate = () => (ff.text !== null && performance.now() < ff.until ? FF_RATE : 1);
export const stopFF = () => (ff.text = null);
// The last time a film showed a prompt (film.js `prompt`): on a phone the fire button shows while one's up, and a tap isn't J.
export const promptSeen = { at: -1e9 };
// A phone has no keys to name (Adrian, Dec 14: "mark the dash button where it is on my mobile", "adjust the size of the button over and
// over", for every ask): a prompt marks the real button instead of drawing a key, and client.js `markCues` makes it swell and shrink while
// the prompt is up. key: 'J', 'Shift', 'A'... o: u (0-1, the ring round it, how far the time has run), fail (red), tag (a word over it).
export const cues = new Map();
const CUE_AS = { W: 'Space', '\u2190': 'A', '\u2192': 'D' };
export const cueKey = (key, o) => cues.set(CUE_AS[key] ?? key, { ...o, at: performance.now() });
export const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
export const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// A smooth wobble from layered sines: the same t always gives the same value, so a frozen frame stays put.
export const wob = (t, seed = 0) => Math.sin(t * 0.0011 + seed) * 0.6 + Math.sin(t * 0.0023 + seed * 2.3) * 0.3 + Math.sin(t * 0.0051 + seed * 4.1) * 0.1;
export const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- Drawing helpers ----------
export const INK = '#0b0a0a';
export const GOLD = '#ffd35c';
export const CREAM = '#fff1b8';
export function oval(g, color, x, y, rx, ry, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU);
  g.fill();
}
export function line(g, color, w, pts) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
export function ink(g, fill, draw, w = 1.2) {
  g.beginPath();
  draw();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
export function poly(g, pts) {
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
// A vertical gradient for a baked picture (bakes only, never per frame).
export function vgrad(g, y0, y1, stops) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
}
export function hgrad(g, x0, x1, stops) {
  const f = g.createLinearGradient(x0, 0, x1, 0);
  for (const [u, c] of stops) f.addColorStop(u, c);
  return f;
}

// Soft light: a radial glow baked once per colour, stretched where it's needed.
const glows = new Map();
function glowCanvas(rgb, hard) {
  const key = rgb + (hard ? 'h' : 's');
  let c = glows.get(key);
  if (!c) {
    c = canvas(128, 128);
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (hard) {
      r.addColorStop(0, `rgba(${rgb},1)`);
      r.addColorStop(0.25, `rgba(${rgb},.55)`);
    } else {
      r.addColorStop(0, `rgba(${rgb},.9)`);
      r.addColorStop(0.45, `rgba(${rgb},.32)`);
    }
    r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    glows.set(key, c);
  }
  return c;
}
export function glow(g, rgb, x, y, r, a, ry = r, hard = false) {
  if (a <= 0.004) return;
  const was = g.globalAlpha;
  g.globalAlpha = was * Math.min(1, a);
  g.drawImage(glowCanvas(rgb, hard), x - r, y - ry, r * 2, ry * 2);
  g.globalAlpha = was;
}
// A water surface's bright line (Dec 5, Rods' film and his fight): `pts` [x, y] along the surface; thin, strongest where a wave faces up
// into the light and on its crests, faint where it faces away, so it never runs as one even stroke. Five strengths, one path each.
export function waterRim(g, pts, now, dy, a, lw, col) {
  g.strokeStyle = col;
  g.lineWidth = lw;
  for (let b = 0; b < 5; b++) {
    g.globalAlpha = a * [0.14, 0.32, 0.52, 0.76, 1][b];
    g.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, y] = pts[i];
      const slope = (pts[i + 1][1] - y) / Math.max(1, pts[i + 1][0] - x);
      const v = 0.5 + 0.32 * Math.sin(x * 0.021 + now * 0.0011 + Math.sin(x * 0.0063) * 2) - slope * 0.9;
      if (Math.max(0, Math.min(4, Math.floor((v - 0.2) * 7.5))) !== b) continue;
      g.moveTo(x, y + dy);
      g.lineTo(pts[i + 1][0], pts[i + 1][1] + dy);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}
// Glints on the water's face just under its line, coming and going: `yAt(x)` the surface, `k` how strong, `s` their size.
export function waterGlints(g, left, wide, now, yAt, k, col, s = 1) {
  const h = (i, n) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  g.fillStyle = col;
  for (let i = 0; i < 48; i++) {
    const x = left + ((h(i, 51) * wide + now * (0.004 + h(i, 52) * 0.01)) % wide);
    const fl = Math.sin(now / (260 + h(i, 53) * 400) + i * 1.7);
    if (fl < 0.4) continue;
    g.globalAlpha = (fl - 0.4) * k;
    g.fillRect(x, yAt(x) + (2 + h(i, 54) * 9) * s, (3 + h(i, 55) * 9) * s, s);
  }
  g.globalAlpha = 1;
}
// Light that adds (lamps, muzzle flashes, sparks).
export function light(g, rgb, x, y, r, a, ry = r) {
  if (a <= 0.004) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  glow(g, rgb, x, y, r, a, ry, true);
  g.globalCompositeOperation = op;
}

// A keycap: cream cap, dark Sora letter, raised (CLAUDE.md). x, y is its middle, in world units; s scales it.
export function keycap(g, x, y, label, s = 1, a = 1) {
  if (EMPTY) return;
  if (PHONE) return cueKey(label);
  const w = (label.length > 1 ? 14 + label.length * 7 : 20) * s;
  const h = 20 * s;
  g.save();
  g.globalAlpha = a;
  g.fillStyle = '#3a3226';
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2 + 2.5 * s, w, h, 4 * s);
  g.fill();
  g.fillStyle = '#f4e8c8';
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, 4 * s);
  g.fill();
  g.strokeStyle = '#0b0a0a';
  g.lineWidth = 1.4 * s;
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(x - w / 2 + 3 * s, y - h / 2 + 2 * s, w - 6 * s, 1.4 * s);
  g.font = `700 ${Math.round(11 * s)}px Sora, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#1a1612';
  g.fillText(label, x, y + 0.5 * s);
  g.restore();
}
// A timed ask (Dec 5, Adrian: in Rods' entrance "players dont know when to dodge ... or hide", "add a DASH prompt and a timer like a
// circle outline filling up, do that to all"): the key in a ring whose gold outline fills as the time runs (or as you hold), the word
// under it, a little above the subtitles. u 0-1. o: held (the cap pressed), outer (0-1, a thin arc of time left), pop (0-1 once done: it
// grows and fades), fail (0-1: red, shaking), a, side (its middle as a fraction of the view's width, 0.3 by default). World units, sized
// to the view. On a phone there's no ring on the picture: the button itself is marked (`cueKey`), the same ring round it, with only a count
// ('3/12') or, with `hold`, "Hold" over it.
export function ringPrompt(g, view, key, word, u, o = {}) {
  if (EMPTY) return;
  const s = view.h / 420;
  const pop = o.pop ?? 0;
  const fail = o.fail ?? 0;
  const a = (o.a ?? 1) * (1 - pop);
  if (a <= 0.01) return;
  if (PHONE) {
    if (!pop) cueKey(key, { u, fail: fail > 0, tag: o.hold ? 'Hold' : /\d+\/\d+/.exec(word)?.[0] });
    return;
  }
  // Off to one side of the middle, where the camera keeps the player, so it never covers them.
  const cx = view.l + view.w * (o.side ?? 0.3) + (fail ? Math.sin(fail * 70) * 4 * s * (1 - fail) : 0);
  const cy = view.t + view.h * 0.6;
  const r = 19 * s * (1 + 0.35 * pop);
  g.save();
  g.globalAlpha = a;
  g.fillStyle = 'rgba(16,15,14,.86)';
  g.beginPath();
  g.arc(cx, cy, r + 5 * s, 0, TAU);
  g.fill();
  g.strokeStyle = '#050505';
  g.lineWidth = 2 * s;
  g.stroke();
  g.strokeStyle = 'rgba(176,132,74,.35)';
  g.lineWidth = 3.2 * s;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.stroke();
  g.lineCap = 'round';
  if (u > 0.005) {
    g.strokeStyle = fail ? '#c8503e' : GOLD;
    g.beginPath();
    g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, u));
    g.stroke();
  }
  if (o.outer !== undefined && o.outer < 1) {
    g.strokeStyle = 'rgba(239,228,198,.7)';
    g.lineWidth = 1.2 * s;
    g.beginPath();
    g.arc(cx, cy, r + 3.6 * s, -Math.PI / 2 + TAU * o.outer, Math.PI * 1.5);
    g.stroke();
  }
  g.font = `800 ${Math.round(11 * s)}px Sora, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  g.lineJoin = 'round';
  g.strokeStyle = '#050505';
  g.lineWidth = 3 * s;
  g.strokeText(word, cx, cy + r + 9 * s);
  g.fillStyle = fail ? '#e07a66' : CREAM;
  g.fillText(word, cx, cy + r + 9 * s);
  g.restore();
  keycap(g, cx, cy + (o.held ? 1.5 * s : 0), key, s * (key.length > 2 ? 0.72 : 1), a);
}
// What went wrong, big over the picture, and what to do: shown `show` ms from a miss. age in ms.
export function missCard(g, view, word, hint, age, show = 2800, side = 0.3) {
  if (EMPTY) return;
  if (age < 0 || age > show) return;
  const s = view.h / 360;
  const a = Math.min(1, age / 120) * (1 - ease(span(age, show - 400, show)));
  // Over the ask's ring (ringPrompt), clear of the player in the middle.
  const cx = view.l + view.w * side;
  const cy = view.t + view.h * 0.36;
  g.save();
  g.globalAlpha = a;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = '#050505';
  g.translate(cx, cy);
  const k = 1 + 0.3 * (1 - easeOut(Math.min(1, age / 220)));
  g.save();
  g.scale(k, k);
  g.font = `800 ${Math.round(30 * s)}px Sora, system-ui, sans-serif`;
  g.lineWidth = 6 * s;
  g.strokeText(word, 0, 0);
  g.fillStyle = '#d9533f';
  g.fillText(word, 0, 0);
  g.restore();
  g.font = `600 ${Math.round(12 * s)}px Sora, system-ui, sans-serif`;
  g.lineWidth = 3.5 * s;
  g.strokeText(hint, 0, 27 * s);
  g.fillStyle = CREAM;
  g.fillText(hint, 0, 27 * s);
  g.restore();
}
// The yellow arrow (Adrian's name for it, Nov 30): a small gold chevron bobbing over what you can use or where to go (first the War
// Room's markers, then the cellar's end wall). now: ms, for the bob.
export function yellowArrow(g, x, y, now, a = 1) {
  if (EMPTY) return 0;
  const b = Math.sin(now / 260) * 3;
  g.save();
  g.globalAlpha = a;
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(x - 7, y - 10 + b);
  g.lineTo(x + 7, y - 10 + b);
  g.lineTo(x, y + b);
  g.closePath();
  g.fill();
  g.fillStyle = '#ffd35c';
  g.beginPath();
  g.moveTo(x - 4.5, y - 8.6 + b);
  g.lineTo(x + 4.5, y - 8.6 + b);
  g.lineTo(x, y - 2.4 + b);
  g.closePath();
  g.fill();
  g.restore();
  return b;
}

// ---------- Things that grow (from sewer.js, Dec 12; olddrain.js's bank uses them too) ----------
// A bush: a rounded mass of leaf clumps (never spiky), the shade under it, the moon's side lighter, snow on the higher clumps.
export function bush(g, x, y, w, h, col, r, o = {}) {
  // The outline: many small lobes round a dome, each its own size, so the edge is soft and broken like leaves, not a pile of stones.
  const n = 7 + Math.floor(w / 9);
  const lobes = [];
  for (let k = 0; k < n; k++) {
    const a = Math.PI + (k / (n - 1)) * Math.PI + (r() - 0.5) * 0.2;
    const rr = (w / n) * (0.9 + r() * 0.9) + 2;
    lobes.push([x + Math.cos(a) * w * 0.44, y - h * 0.18 + Math.sin(a) * h * 0.78 + rr * 0.35, rr]);
  }
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y - h * 0.32, w * 0.46, h * 0.36, 0, 0, TAU);
  g.fill();
  for (const [bx, by, rr] of lobes) {
    g.beginPath();
    g.arc(bx, by, rr, 0, TAU);
    g.fill();
  }
  // Inner clumps a shade darker down and left, so it has depth inside.
  g.fillStyle = 'rgba(0,0,0,.22)';
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.arc(x - w * 0.2 + r() * w * 0.3, y - h * (0.15 + r() * 0.3), h * (0.16 + r() * 0.12), 0, TAU);
    g.fill();
  }
  // A few bare twigs out of the top, bent.
  g.strokeStyle = col;
  g.lineWidth = Math.max(0.8, w * 0.012);
  for (let k = 0; k < 2 + (w > 60 ? 2 : 0); k++) {
    const [bx, by, rr] = lobes[1 + Math.floor(r() * (lobes.length - 2))];
    const a = -Math.PI / 2 + (r() - 0.5) * 1.6;
    const l = rr * (1 + r() * 1.2);
    g.beginPath();
    g.moveTo(bx, by - rr * 0.5);
    g.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 + 3, by - rr * 0.5 + Math.sin(a) * l * 0.5, bx + Math.cos(a) * l, by - rr * 0.5 + Math.sin(a) * l);
    g.stroke();
  }
  // The moon's side (up and right) on the right-hand lobes, then the shade low down.
  g.fillStyle = `rgba(150,172,214,${o.lit ?? 0.1})`;
  for (const [bx, by, rr] of lobes) {
    if (bx < x - w * 0.1) continue;
    g.beginPath();
    g.arc(bx + rr * 0.2, by - rr * 0.2, rr * 0.7, -2.1, 0.2);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.32)';
  g.beginPath();
  g.ellipse(x, y - h * 0.08, w * 0.47, h * 0.13, 0, 0, TAU);
  g.fill();
  // Snow: thin crescents on the higher lobes only, each its own width, lying in the lobe's top.
  if (o.snow) {
    g.fillStyle = o.snow;
    for (const [bx, by, rr] of lobes) {
      if (by > y - h * 0.62 || r() > (o.snowK ?? 0.6) * 0.7) continue;
      const a0 = Math.PI + 0.55 + r() * 0.5;
      const a1 = a0 + 0.6 + r() * 0.9;
      const th = rr * (0.1 + r() * 0.12);
      g.beginPath();
      g.arc(bx, by, rr + 0.5, a0, a1);
      g.arc(bx, by + th, rr, a1, a0, true);
      g.closePath();
      g.fill();
    }
  }
}
// A fir: drooping tiers, snow along their tops.
export function fir(g, x, y, h, col, snow) {
  const w = h * 0.4;
  g.fillStyle = col;
  g.fillRect(x - h * 0.025, y - h * 0.14, h * 0.05, h * 0.14);
  for (let k = 0; k < 4; k++) {
    const ty = y - h * 0.1 - k * h * 0.2;
    const tw = w * (1 - k * 0.22);
    const pk = ty - h * 0.36;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x - tw, ty);
    g.quadraticCurveTo(x - tw * 0.35, ty - h * 0.1, x, pk);
    g.quadraticCurveTo(x + tw * 0.35, ty - h * 0.1, x + tw, ty);
    g.quadraticCurveTo(x, ty - h * 0.06, x - tw, ty);
    g.fill();
    if (snow) {
      g.strokeStyle = snow;
      g.globalAlpha = 0.55;
      g.lineWidth = Math.max(0.6, h * 0.012);
      g.beginPath();
      g.moveTo(x + tw * 0.92, ty - 0.5);
      g.quadraticCurveTo(x + tw * 0.35, ty - h * 0.1, x + 1, pk + 2);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
}
