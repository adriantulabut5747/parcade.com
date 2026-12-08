// General Harrow's radio card (docs/story.md, "Radio"): a small arena plaque top left that never stops the game. A radio set in a sunken well
// (no face: faceless until the end suits the twist), its antenna tip lit and a five-bar signal meter jumping while he talks, HARROW in Sora,
// and the line typed out under it. It slides in from the left and back out. First used by the intro; mid-play calls can use the same card.
// Mine, unconfirmed: every size, colour and motion here.
import { GOLD } from './heroes.js';

const PHONE = !!document.documentElement?.classList.contains('touch');
const easeOut = (u) => 1 - (1 - u) ** 3;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const BRONZE = '#b98a3e';
const TEXT = '#f4ecdd';
const CHAR_MS = 24;
const IN_MS = 260;
const OUT_MS = 220;

// The plaque itself, baked once per size: drop edge, slate face, 2px dark edge, bronze inlay, studs, and the sunken well for the set.
const panels = new Map();
function panel(w, h, q) {
  const key = `${w}x${h}@${q}`;
  let c = panels.get(key);
  if (c) return c;
  if (panels.size > 6) panels.clear();
  c = document.createElement('canvas');
  c.width = Math.ceil((w + 4) * q);
  c.height = Math.ceil((h + 9) * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(2, 2);
  g.fillStyle = '#050504';
  g.beginPath();
  g.roundRect(0, 5, w, h, 10);
  g.fill();
  const face = g.createLinearGradient(0, 0, 0, h);
  face.addColorStop(0, '#211e19');
  face.addColorStop(0.55, '#15130f');
  face.addColorStop(1, '#100f0c');
  g.fillStyle = face;
  g.beginPath();
  g.roundRect(0, 0, w, h, 10);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = '#060708';
  g.stroke();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(185,138,62,.42)';
  g.beginPath();
  g.roundRect(2.5, 2.5, w - 5, h - 5, 8);
  g.stroke();
  g.strokeStyle = 'rgba(185,138,62,.16)';
  g.beginPath();
  g.roundRect(6.5, 6.5, w - 13, h - 13, 5);
  g.stroke();
  g.fillStyle = 'rgba(255,241,184,.05)';
  g.fillRect(8, 3, w - 16, 1);
  for (const [x, y] of [[9, 9], [w - 9, 9], [9, h - 9], [w - 9, h - 9]]) {
    g.fillStyle = '#6a4c22';
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e2bd72';
    g.beginPath();
    g.arc(x - 0.3, y - 0.3, 1.4, 0, Math.PI * 2);
    g.fill();
  }
  const s = h - 22;
  g.fillStyle = '#0a0907';
  g.beginPath();
  g.roundRect(13, 11, s, s, 7);
  g.fill();
  g.strokeStyle = '#060708';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(17, 13.5);
  g.lineTo(9 + s, 13.5);
  g.stroke();
  g.strokeStyle = 'rgba(185,138,62,.18)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(17, 11 + s + 1.5);
  g.lineTo(9 + s, 11 + s + 1.5);
  g.stroke();
  c.w = w;
  c.h = h;
  panels.set(key, c);
  return c;
}

const wrapped = new Map();
function wrap(g, text, width) {
  const key = `${g.font}|${width}|${text}`;
  let lines = wrapped.get(key);
  if (lines) return lines;
  lines = [];
  let cur = '';
  for (const word of text.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && g.measureText(next).width > width) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  if (wrapped.size > 40) wrapped.clear();
  wrapped.set(key, lines);
  return lines;
}

// The field set, drawn live in the well: body, grille, dial, antenna. talk 0 to 1 lights the tip.
function radioSet(g, x, y, s, talk, now) {
  const bw = s * 0.66;
  const bh = s * 0.44;
  const bx = x + (s - bw) / 2;
  const by = y + s * 0.44;
  g.strokeStyle = '#5a4a32';
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(bx + bw - 5, by);
  g.lineTo(bx + bw + 1, y + s * 0.12);
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = talk > 0 ? GOLD : '#4a3c26';
  g.globalAlpha = talk > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(now / 140)) : 1;
  g.beginPath();
  g.arc(bx + bw + 1, y + s * 0.12, 2.2, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = '#2e281e';
  g.beginPath();
  g.roundRect(bx, by, bw, bh, 3);
  g.fill();
  g.strokeStyle = '#060708';
  g.lineWidth = 1.6;
  g.stroke();
  g.strokeStyle = 'rgba(185,138,62,.55)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.roundRect(bx + 1.6, by + 1.6, bw - 3.2, bh - 3.2, 2);
  g.stroke();
  g.fillStyle = '#0c0a08';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.fillRect(bx + 4.5 + c * 3.4, by + 4.5 + r * 3.4, 1.8, 1.8);
  const dx = bx + bw - bh * 0.42;
  const dy = by + bh / 2;
  const dr = bh * 0.27;
  g.fillStyle = '#d8c79a';
  g.beginPath();
  g.arc(dx, dy, dr, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#060708';
  g.lineWidth = 1;
  g.stroke();
  const a = -2.2 + Math.sin(now / 410) * 0.12 + talk * Math.sin(now / 57) * 0.25;
  g.strokeStyle = '#7c1515';
  g.beginPath();
  g.moveTo(dx, dy);
  g.lineTo(dx + Math.cos(a) * dr * 0.9, dy + Math.sin(a) * dr * 0.9);
  g.stroke();
}

// line: { who, text }. ms: since it began. left: ms until it's gone. The client's world transform must be set (view units).
export function drawRadio(g, view, q, line, ms, left, now) {
  const small = PHONE || view.w < 700;
  const font = small ? '600 13px Sora, system-ui, sans-serif' : '600 15px Sora, system-ui, sans-serif';
  const lineH = small ? 17 : 20;
  const w = Math.round(Math.min(small ? 300 : 410, view.w * 0.52));
  const base = small ? 60 : 74;
  g.font = font;
  const textX = 13 + (base - 22) + 14;
  const lines = wrap(g, line.text, w - textX - 16);
  const h = Math.max(base, (small ? 34 : 40) + lines.length * lineH + 8);
  const p = panel(w, h, q);
  const inU = easeOut(clamp01(ms / IN_MS));
  const outU = clamp01((OUT_MS - left) / OUT_MS);
  const x = view.l + 16 - (w + 40) * (1 - inU) - (w + 40) * outU * outU;
  const y = view.t + view.h * 0.1 + 12;
  g.save();
  g.globalAlpha = Math.min(inU, 1 - outU);
  g.drawImage(p, x - 2, y - 2, w + 4, h + 9);
  const shown = Math.floor(ms / CHAR_MS);
  const talk = shown < line.text.length + 12 ? 1 : 0;
  radioSet(g, x + 13, y + 11, base - 22, talk, now);
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  g.font = '800 11px Sora, system-ui, sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '2px';
  g.fillStyle = GOLD;
  const label = (line.who || 'Harrow').toUpperCase();
  g.fillText(label, x + textX, y + (small ? 21 : 24));
  const lw = g.measureText(label).width;
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  // The signal: five bars after the name, jumping while he talks.
  const level = talk ? 1 + (Math.floor(now / 85) * 2654435761 >>> 28) % 5 : 0;
  for (let i = 0; i < 5; i++) {
    const bh = 3 + i * 2;
    g.fillStyle = i < level ? GOLD : 'rgba(185,138,62,.25)';
    g.fillRect(x + textX + lw + 10 + i * 4, y + (small ? 21 : 24) - bh, 2.6, bh);
  }
  g.font = font;
  g.fillStyle = TEXT;
  let left2 = shown;
  lines.forEach((l, i) => {
    if (left2 <= 0) return;
    g.fillText(left2 >= l.length ? l : l.slice(0, left2), x + textX, y + (small ? 40 : 46) + i * lineH);
    left2 -= l.length + 1;
  });
  g.restore();
}

// How long a radio line stays up: its typing plus the game's reading time.
export const radioMs = (text) => text.length * CHAR_MS + 1100 + text.length * 65;
