// Area 12: William's two locks, worked in a close-up panel over the road. The room only hears `{"unlock": i}` once one is cracked.
// rings: his back door. Three brass rings with a notch each; line all three notches up at the top. Turning one ring turns another with it.
// gears: the door to his room. A motor on the left, a bolt and a latch to drive, a bell that must stay still, and a tray of gears to set on pegs.
// The rules here are pure (no canvas) so campaign-test.mjs can check both puzzles can be solved.

const GOLD = '#ffd35c';
const CREAM = '#fff1b8';
const INK = '#0d0c0a';
const BRONZE = 'rgba(185,138,62,.42)';
const BRONZE_FAINT = 'rgba(185,138,62,.16)';

// ---------- The ring lock ----------

export const NOTCHES = 8;
// What one turn of each ring does to all three (outer, middle, inner). Each ring drags the one inside it on a pin, the same way; the inner
// turns alone (Adrian, Nov 7: simpler rules for the first door, but not too simple). 512 positions, every one of them reachable.
export const RING_MOVES = [
  [1, 1, 0],
  [0, 1, 1],
  [0, 0, 1],
];
// 5 turns from open at best, and the trick is that fixing the middle fixes the inner too (mine).
export const RING_START = [6, 1, 3];
export const turnRings = (s, ring, dir) => s.map((v, i) => (((v + dir * RING_MOVES[ring][i]) % NOTCHES) + NOTCHES) % NOTCHES);
export const ringsOpen = (s) => s.every((v) => v === 0);

// ---------- The gear lock ----------

// Board units. r is a gear's radius: 1 small, 2 middling, 3 big. Two gears mesh when their pegs are exactly their radii apart; closer, they clash.
// Found by search (mine): one or two ways to open it, every one using five of the six gears in the tray.
export const GEAR_PEGS = [
  { x: 0, y: 4, fixed: 2, role: 'motor' },
  { x: 3, y: 8, fixed: 1, role: 'bell' },
  { x: 3, y: 0 },
  { x: 3, y: 4 },
  // Right under the gear every way goes through, two from the bell: anything set here rings it.
  { x: 3, y: 6 },
  { x: 0, y: 1 },
  { x: 7, y: 4, fixed: 1, role: 'latch' },
  { x: 5, y: 0 },
  { x: 5, y: 4 },
  { x: 10, y: 0 },
  { x: 14, y: 3 },
  { x: 18, y: 6, fixed: 2, role: 'bolt' },
];
// How many of each size the tray holds, by radius.
export const GEAR_STOCK = [0, 2, 2, 2];
// Its one way open, [peg, radius], in an order where no part of it rings the bell or jams (campaign-test checks both).
export const GEAR_ANSWER = [[3, 1], [7, 3], [8, 1], [9, 2], [10, 3]];
// L asks for a hint: off comes every gear that isn't the answer's, on goes its next one. One every 5 s, five finish the door
// (Adrian, Dec 12: so nobody gets stuck here).
export const HINT_MS = 5000;
const EPS = 1e-6;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const sizeAt = (pegs, put, i) => pegs[i].fixed ?? put[i];

// Would a gear of radius r on peg i hit a neighbour?
export const fits = (pegs, put, i, r) => !r || pegs.every((p, j) => j === i || !sizeAt(pegs, put, j) || gap(p, pegs[i]) >= r + sizeAt(pegs, put, j) - EPS);

// Which way each gear turns (1 clockwise, -1 the other way, 0 still), and what that means for the lock: open, shut, jam (a loop that
// fights itself, so nothing moves) or bell (the alarm's gear is turning).
export function judgeGears(pegs, put) {
  const spin = pegs.map(() => 0);
  const motor = pegs.findIndex((p) => p.role === 'motor');
  spin[motor] = 1;
  const todo = [motor];
  let jam = false;
  while (todo.length) {
    const a = todo.pop();
    pegs.forEach((p, b) => {
      const rb = sizeAt(pegs, put, b);
      if (b === a || !rb || Math.abs(gap(pegs[a], p) - sizeAt(pegs, put, a) - rb) > EPS) return;
      if (!spin[b]) {
        spin[b] = -spin[a];
        todo.push(b);
      } else if (spin[b] === spin[a]) jam = true;
    });
  }
  if (jam) return { state: 'jam', spin: spin.map(() => 0) };
  const of = (role) => spin[pegs.findIndex((p) => p.role === role)];
  if (of('bell')) return { state: 'bell', spin };
  return { state: of('bolt') === 1 && of('latch') === -1 ? 'open' : 'shut', spin };
}

// ---------- The panel ----------

const KEY = { LEFT: 1, RIGHT: 2, JUMP: 4, DOWN: 8, SHOOT: 16, SKILL: 32, DASH: 64, SKILL2: 128 };
const OPEN_HOLD_MS = 1500;
const BELL_MS = 1100;
const ease = (u) => u * u * (3 - 2 * u);

// The plaque itself, baked once per size: dark slate, the bronze inlay set in from the edge, a stud in each corner.
let plaque = null;
function plaqueOf(w, h, q) {
  if (plaque?.w === w && plaque.h === h && plaque.q === q) return plaque.c;
  const c = document.createElement('canvas');
  c.width = Math.round(w * q);
  c.height = Math.round(h * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  const body = g.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, '#211e19');
  body.addColorStop(0.55, '#15130f');
  body.addColorStop(1, '#100f0c');
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(0, 0, w, h, 12);
  g.fill();
  g.fillStyle = body;
  g.beginPath();
  g.roundRect(2, 2, w - 4, h - 4, 10);
  g.fill();
  g.strokeStyle = BRONZE;
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(3.5, 3.5, w - 7, h - 7, 9);
  g.stroke();
  g.strokeStyle = BRONZE_FAINT;
  g.beginPath();
  g.roundRect(8.5, 8.5, w - 17, h - 17, 6);
  g.stroke();
  g.fillStyle = 'rgba(255,241,184,.04)';
  g.fillRect(6, 6, w - 12, 12);
  for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) {
    g.fillStyle = '#6a4c22';
    g.beginPath();
    g.arc(x, y, 3.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e2bd72';
    g.beginPath();
    g.arc(x - 0.4, y - 0.4, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  plaque = { w, h, q, c };
  return c;
}

// A gear drawn once per size and colour, then turned as a whole.
const gearCache = new Map();
function gearImage(rad, tone, q) {
  const key = `${rad}${tone}${q}`;
  if (gearCache.has(key)) return gearCache.get(key);
  const size = Math.ceil(rad * 2 + 8);
  const c = document.createElement('canvas');
  c.width = Math.round(size * q);
  c.height = Math.round(size * q);
  const g = c.getContext('2d');
  g.scale(q, q);
  g.translate(size / 2, size / 2);
  const [hi, mid, lo] = tone === 'iron' ? ['#9aa0a6', '#5c6066', '#2a2c30'] : tone === 'red' ? ['#e7a08a', '#a8452e', '#4a1a10'] : ['#f6dc92', '#c9a24a', '#7a561a'];
  const teeth = Math.max(8, Math.round(rad / 4.2));
  const inner = rad - Math.max(3, rad * 0.14);
  const body = g.createRadialGradient(-rad * 0.35, -rad * 0.35, 1, 0, 0, rad);
  body.addColorStop(0, hi);
  body.addColorStop(0.6, mid);
  body.addColorStop(1, lo);
  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.5) / teeth) * Math.PI * 2;
    const w = Math.PI / teeth / 2.3;
    g.lineTo(Math.cos(a0 - w) * inner, Math.sin(a0 - w) * inner);
    g.lineTo(Math.cos(a0 - w * 0.55) * rad, Math.sin(a0 - w * 0.55) * rad);
    g.lineTo(Math.cos(a0 + w * 0.55) * rad, Math.sin(a0 + w * 0.55) * rad);
    g.lineTo(Math.cos(a0 + w) * inner, Math.sin(a0 + w) * inner);
    g.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
  }
  g.closePath();
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  // Spokes cut out, so it reads as a wheel and turning is plain to see.
  const spokes = rad > 30 ? 5 : 4;
  g.fillStyle = 'rgba(12,10,8,.9)';
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    g.beginPath();
    g.arc(0, 0, inner * 0.76, a + 0.26, a + (Math.PI * 2) / spokes - 0.26);
    g.arc(0, 0, inner * 0.38, a + (Math.PI * 2) / spokes - 0.46, a + 0.46, true);
    g.closePath();
    g.fill();
  }
  g.fillStyle = mid;
  g.beginPath();
  g.arc(0, 0, Math.max(4, rad * 0.18), 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(0, 0, 2, 0, Math.PI * 2);
  g.fill();
  const img = { c, size };
  gearCache.set(key, img);
  return img;
}

function text(g, s, x, y, font, color, align = 'center') {
  g.font = font;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(s, x, y);
}

// A key hint: cream cap, dark Sora letter, raised on a dark ledge. Returns its width.
function keycap(g, k, x, y) {
  g.font = '700 13px Sora, sans-serif';
  const w = Math.max(22, g.measureText(k).width + 12);
  g.fillStyle = INK;
  g.beginPath();
  g.roundRect(x, y - 10, w, 22, 6);
  g.fill();
  g.fillStyle = CREAM;
  g.beginPath();
  g.roundRect(x + 1, y - 11, w - 2, 19, 5);
  g.fill();
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(k, x + w / 2, y - 1.5);
  return w;
}

// A row of hints, each a run of keys then its words, centred at y.
function hints(g, items, cx, y, touch) {
  g.font = '600 13px Sora, sans-serif';
  const widths = items.map(([keys, words]) => (touch ? 0 : keys.length * 28) + g.measureText(touch ? words[1] : words[0]).width + 24);
  let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
  items.forEach(([keys, words], i) => {
    let at = x;
    if (!touch) for (const k of keys) at += keycap(g, k, at, y) + 5;
    text(g, touch ? words[1] : words[0], at + 2, y, '600 13px Sora, sans-serif', 'rgba(255,241,184,.78)', 'left');
    x += widths[i];
  });
}

export function createLock(kind, on = {}) {
  const rings = kind === 'rings';
  let state = rings ? RING_START.slice() : null;
  let shown = rings ? state.map((v) => v) : null;
  let ring = 0;
  const put = GEAR_PEGS.map(() => 0);
  let cursor = GEAR_PEGS.findIndex((p) => !p.fixed);
  let openAt = 0;
  let bellAt = 0;
  let turns = 0;
  let hintAt = -1e9;
  const hinted = new Set();
  const judge = () => judgeGears(GEAR_PEGS, put);
  let verdict = rings ? null : judge();

  function solve(now) {
    openAt = now;
    on.solved?.();
  }

  function hint(now) {
    hintAt = now;
    const want = new Map(GEAR_ANSWER);
    put.forEach((r, i) => r && want.get(i) !== r && (put[i] = 0));
    const next = GEAR_ANSWER.find(([i, r]) => put[i] !== r);
    if (next) {
      [cursor, put[next[0]]] = next;
      hinted.add(cursor);
    }
    verdict = judge();
    on.sound?.('mesh');
    if (verdict.state === 'open') solve(now);
  }

  function moveCursor(dx, dy) {
    const from = GEAR_PEGS[cursor];
    let best = -1;
    let score = Infinity;
    GEAR_PEGS.forEach((p, i) => {
      if (p.fixed) return;
      const ax = p.x - from.x;
      const ay = p.y - from.y;
      const along = ax * dx + ay * dy;
      if (along <= 0) return;
      const s = along + Math.abs(ax * dy - ay * dx) * 2;
      if (s < score) [best, score] = [i, s];
    });
    if (best >= 0) cursor = best;
  }

  function cycle() {
    const used = [0, 0, 0, 0];
    put.forEach((r, i) => i !== cursor && used[r]++);
    for (let k = 1; k <= 4; k++) {
      const r = (put[cursor] + k) % 4;
      if (r && used[r] >= GEAR_STOCK[r]) continue;
      if (!fits(GEAR_PEGS, put, cursor, r)) continue;
      put[cursor] = r;
      break;
    }
    verdict = judge();
    on.sound?.(put[cursor] ? 'mesh' : 'lift');
  }

  return {
    kind,
    get open() {
      return !!openAt;
    },
    // True once the panel should go: stepped out of, or opened and shown for a moment.
    done(now) {
      return !!openAt && now - openAt > OPEN_HOLD_MS;
    },
    press(p, now) {
      if (openAt || (bellAt && now - bellAt < BELL_MS)) return p & (KEY.SKILL | KEY.DASH) ? 'back' : null;
      // K steps back, or the dash button on a phone.
      if (p & (KEY.SKILL | KEY.DASH)) return 'back';
      if (rings) {
        if (p & KEY.JUMP) ring = (ring + 2) % 3;
        if (p & KEY.DOWN) ring = (ring + 1) % 3;
        const dir = p & KEY.LEFT ? -1 : p & KEY.RIGHT ? 1 : 0;
        if (dir) {
          const was = state;
          state = turnRings(state, ring, dir);
          turns++;
          // A notch that just landed under the mark clicks into place, so you learn that's the aim.
          const seated = state.some((v, i) => v === 0 && was[i] !== 0);
          on.sound?.(seated && !ringsOpen(state) ? 'seat' : 'turn');
          if (ringsOpen(state)) solve(now);
        }
        return null;
      }
      if (p & KEY.SKILL2) {
        if (now - hintAt >= HINT_MS) hint(now);
        return null;
      }
      if (p & KEY.LEFT) moveCursor(-1, 0);
      if (p & KEY.RIGHT) moveCursor(1, 0);
      if (p & KEY.JUMP) moveCursor(0, -1);
      if (p & KEY.DOWN) moveCursor(0, 1);
      if (p & KEY.SHOOT) {
        cycle();
        if (verdict.state === 'open') solve(now);
        if (verdict.state === 'bell') {
          bellAt = now;
          on.bell?.();
        }
      }
      return null;
    },
    draw(g, view, q, now, touch) {
      // The bell rang: everything comes off the board, and you start again.
      if (bellAt && now - bellAt >= BELL_MS) {
        bellAt = 0;
        put.fill(0);
        verdict = judge();
      }
      g.setTransform(q, 0, 0, q, 0, 0);
      g.fillStyle = 'rgba(0,0,0,.66)';
      g.fillRect(0, 0, view.w, view.h);
      const w = Math.min(780, view.w - 32);
      const h = Math.min(440, view.h - 24);
      const x0 = (view.w - w) / 2;
      const y0 = (view.h - h) / 2;
      g.drawImage(plaqueOf(w, h, q), x0, y0, w, h);
      const cx = view.w / 2;
      text(g, rings ? 'THE BACK DOOR' : 'HIS DOOR', cx, y0 + 34, 'italic 900 26px Tourney, Sora, sans-serif', GOLD);
      g.fillStyle = GOLD;
      g.fillRect(cx - 28, y0 + 52, 56, 2);
      const goal = rings ? 'Line all three notches up under the gold mark.' : 'Turn the bolt one way and the latch the other. Never ring the bell.';
      text(g, openAt ? 'Open.' : goal, cx, y0 + 72, '600 14px Sora, sans-serif', openAt ? GOLD : 'rgba(255,241,184,.8)');
      // The puzzle's own space, with a clear row under it for the tray and another for the keys.
      const area = { x: x0 + 28, y: y0 + 92, w: w - 56, h: h - (rings ? 150 : 172) };
      if (rings) drawRings(g, area, now);
      else drawGears(g, area, now, q);
      const items = rings
        ? [
            [['W', 'S'], ['ring', 'Jump / down: ring']],
            [['A', 'D'], ['turn', 'Left / right: turn']],
            [['K'], ['step back', 'Dash: step back']],
          ]
        : [
            [['W', 'A', 'S', 'D'], ['peg', 'Move: peg']],
            [['J'], ['set or swap a gear', 'Shoot: set a gear']],
            [['K'], ['step back', 'Dash: step back']],
            [['L'], hintWords(now)],
          ];
      hints(g, items, cx, y0 + h - 28, touch);
    },
  };

  function hintWords(now) {
    const wait = Math.ceil((HINT_MS - (now - hintAt)) / 1000);
    return wait > 0 ? [`hint in ${wait} s`, `Skill 2: hint in ${wait} s`] : ['hint', 'Skill 2: hint'];
  }

  function drawRings(g, area, now) {
    const cx = area.x + area.w * 0.36;
    const cy = area.y + area.h / 2;
    const big = Math.min(area.h / 2 - 6, area.w * 0.3);
    const radii = [big, big * 0.7, big * 0.42];
    // Each ring eases to where it now is, the short way round.
    shown = shown.map((v, i) => {
      let d = state[i] - v;
      d -= Math.round(d / NOTCHES) * NOTCHES;
      return Math.abs(d) < 0.01 ? state[i] : v + d * 0.22;
    });
    // The door's face behind the rings.
    g.fillStyle = '#17140f';
    g.beginPath();
    g.arc(cx, cy, big + 16, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = BRONZE;
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, big + 10, 0, Math.PI * 2);
    g.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.fillStyle = '#6a4c22';
      g.beginPath();
      g.arc(cx + Math.cos(a) * (big + 10), cy + Math.sin(a) * (big + 10), 2.6, 0, Math.PI * 2);
      g.fill();
    }
    const move = RING_MOVES[ring];
    radii.forEach((r, i) => {
      const band = r * (i === 2 ? 0.55 : 0.24);
      const mid = r - band / 2;
      const turn = (shown[i] / NOTCHES) * Math.PI * 2;
      g.lineWidth = band;
      g.strokeStyle = INK;
      g.beginPath();
      g.arc(cx, cy, mid, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = band - 4;
      g.strokeStyle = i === ring && !openAt ? '#d6b062' : ['#a8823c', '#8f6c2e', '#7a5a24'][i];
      g.stroke();
      g.lineWidth = 1;
      g.strokeStyle = 'rgba(255,240,200,.3)';
      g.beginPath();
      g.arc(cx, cy, r - 3, Math.PI * 1.05, Math.PI * 1.6);
      g.stroke();
      // Its eight stops, and the notch.
      for (let k = 0; k < NOTCHES; k++) {
        const a = turn + (k / NOTCHES) * Math.PI * 2 - Math.PI / 2;
        g.fillStyle = 'rgba(20,14,6,.7)';
        g.beginPath();
        g.arc(cx + Math.cos(a) * mid, cy + Math.sin(a) * mid, 2, 0, Math.PI * 2);
        g.fill();
      }
      const a = turn - Math.PI / 2;
      g.save();
      g.translate(cx + Math.cos(a) * mid, cy + Math.sin(a) * mid);
      g.rotate(a + Math.PI / 2);
      // Under the mark (and settled there), the notch glows gold and breathes.
      if (state[i] === 0 && shown[i] === 0) {
        g.fillStyle = `rgba(255,211,92,${0.16 + 0.08 * Math.sin(now / 260)})`;
        for (const s of [1, 0.62]) {
          g.beginPath();
          g.ellipse(0, 0, 14 * s, band / 2 + 9 * s, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.fillStyle = INK;
      g.fillRect(-6, -band / 2 + 1, 12, band - 2);
      g.fillStyle = state[i] === 0 ? GOLD : CREAM;
      g.fillRect(-3.5, -band / 2 + 3, 7, band - 6);
      g.restore();
      // What the chosen ring will drag with it, and which way.
      if (!openAt && move[i]) {
        const at = -Math.PI / 2 + 0.9 + i * 0.5;
        const dir = Math.sign(move[i]);
        const ax = cx + Math.cos(at) * (r + 2);
        const ay = cy + Math.sin(at) * (r + 2);
        g.strokeStyle = i === ring ? CREAM : 'rgba(255,241,184,.6)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, cy, r + 2, at - 0.22 * dir, at + 0.22 * dir, dir < 0);
        g.stroke();
        const tip = at + 0.22 * dir;
        const tx = cx + Math.cos(tip) * (r + 2);
        const ty = cy + Math.sin(tip) * (r + 2);
        const ta = tip + (Math.PI / 2) * dir;
        g.fillStyle = g.strokeStyle;
        g.beginPath();
        g.moveTo(tx + Math.cos(ta) * 7, ty + Math.sin(ta) * 7);
        g.lineTo(tx + Math.cos(ta + 2.5) * 6, ty + Math.sin(ta + 2.5) * 6);
        g.lineTo(tx + Math.cos(ta - 2.5) * 6, ty + Math.sin(ta - 2.5) * 6);
        g.closePath();
        g.fill();
        if (Math.abs(move[i]) > 1) text(g, `x${Math.abs(move[i])}`, ax + 14, ay - 4, '700 12px Sora, sans-serif', g.strokeStyle, 'left');
      }
    });
    // The gold mark at the top, and the hub.
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(cx - 9, cy - big - 22);
    g.lineTo(cx + 9, cy - big - 22);
    g.lineTo(cx, cy - big - 8);
    g.closePath();
    g.fill();
    g.fillStyle = GOLD;
    g.beginPath();
    g.moveTo(cx - 6, cy - big - 20);
    g.lineTo(cx + 6, cy - big - 20);
    g.lineTo(cx, cy - big - 11);
    g.closePath();
    g.fill();
    g.fillStyle = '#2a2218';
    g.beginPath();
    g.arc(cx, cy, radii[2] * 0.42, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    // The bolts round the rim slide back once it's open.
    const out = openAt ? ease(Math.min(1, (now - openAt) / 500)) : 0;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const d = big + 20 + out * 16;
      g.save();
      g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
      g.rotate(a);
      g.fillStyle = INK;
      g.fillRect(-12, -6, 24, 12);
      g.fillStyle = '#8a8f96';
      g.fillRect(-10, -4, 20, 8);
      g.restore();
    }
    // The workings, on a brass plate to the right: what each ring is tied to.
    const px = area.x + area.w * 0.66;
    const names = ['Outer', 'Middle', 'Inner'];
    text(g, 'The ring you hold', px, area.y + 18, '700 13px Sora, sans-serif', GOLD, 'left');
    names.forEach((n, i) => text(g, `${i === ring ? '›' : ' '} ${n}`, px, area.y + 46 + i * 26, `${i === ring ? 700 : 500} 15px Sora, sans-serif`, i === ring ? CREAM : 'rgba(255,241,184,.6)', 'left'));
    text(g, 'Arrows show what turns with it.', px, area.y + 140, '500 12px Sora, sans-serif', 'rgba(255,241,184,.55)', 'left');
    text(g, `Turns: ${turns}`, px, area.y + 166, '500 12px Sora, sans-serif', 'rgba(255,241,184,.55)', 'left');
  }

  function drawGears(g, area, now, q) {
    // 19 by 9 units of pegs, plus room round the edge for the biggest gear's teeth.
    const u = Math.min(area.w / 21, area.h / 11);
    const ox = area.x + (area.w - 18 * u) / 2 - u * 0.2;
    const oy = area.y + (area.h - 8 * u) / 2;
    const at = (p) => [ox + p.x * u, oy + p.y * u];
    const bell = bellAt && now - bellAt < BELL_MS;
    // The board: a dark plate with a faint grid, so distances can be counted.
    g.fillStyle = '#12100c';
    g.fillRect(ox - u * 1.4, oy - u * 1.4, 20.8 * u, 10.8 * u);
    g.strokeStyle = 'rgba(185,138,62,.09)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 0; x <= 18; x++) {
      g.moveTo(ox + x * u, oy - u);
      g.lineTo(ox + x * u, oy + 9 * u);
    }
    for (let y = 0; y <= 8; y++) {
      g.moveTo(ox - u, oy + y * u);
      g.lineTo(ox + 19 * u, oy + y * u);
    }
    g.stroke();
    const spin = verdict.spin;
    const jam = verdict.state === 'jam';
    GEAR_PEGS.forEach((p, i) => {
      const [x, y] = at(p);
      const r = sizeAt(GEAR_PEGS, put, i);
      if (r) {
        // Bigger gears turn slower: the motor's two units set the pace.
        const turn = spin[i] * (now / 900) * (2 / r) + (i * 0.7);
        const shake = jam || (bell && p.role === 'bell') ? Math.sin(now / 25 + i) * 0.05 : 0;
        const img = gearImage(r * u, jam ? 'red' : p.fixed ? 'iron' : 'brass', q);
        g.save();
        g.translate(x, y);
        g.rotate(turn + shake);
        g.drawImage(img.c, -img.size / 2, -img.size / 2, img.size, img.size);
        g.restore();
      }
      // The peg.
      g.fillStyle = INK;
      g.beginPath();
      g.arc(x, y, 4.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#6a4c22';
      g.beginPath();
      g.arc(x, y, 2.8, 0, Math.PI * 2);
      g.fill();
      if (p.role) {
        const label = { motor: 'MOTOR', bolt: 'BOLT', latch: 'LATCH', bell: 'BELL' }[p.role];
        const want = { bolt: ' ↻', latch: ' ↺', bell: ' still' }[p.role] ?? '';
        const good = p.role === 'bolt' ? spin[i] === 1 : p.role === 'latch' ? spin[i] === -1 : p.role === 'bell' ? !spin[i] : true;
        // Over the gear, or beside it for the low ones (the side away from the edge), so nothing runs into the tray.
        const low = p.y >= 6;
        const side = p.x > 9 ? -1 : 1;
        const lx = low ? x + side * (r * u + 8) : x;
        // The motor's label goes under it: a peg sits right above it.
        const ly = low ? y : p.role === 'motor' ? y + r * u + 14 : y - r * u - 14;
        text(g, label + want, lx, ly, '700 12px Sora, sans-serif', p.role === 'motor' ? 'rgba(255,241,184,.7)' : good ? GOLD : CREAM, low ? (side > 0 ? 'left' : 'right') : 'center');
      }
      // A gear a hint set: a gold ring round it while it's still there.
      if (r && hinted.has(i) && GEAR_ANSWER.some(([k, rr]) => k === i && rr === r)) {
        g.strokeStyle = GOLD;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, r * u + 3, 0, Math.PI * 2);
        g.stroke();
      }
      if (i === cursor && !openAt) {
        g.strokeStyle = CREAM;
        g.lineWidth = 2;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.arc(x, y, Math.max(r * u + 5, u * 0.7), 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }
    });
    // The tray: what's left of each size.
    const used = [0, 0, 0, 0];
    put.forEach((r) => used[r]++);
    const ty = area.y + area.h + 22;
    let tx = area.x + 6;
    text(g, 'Tray', tx, ty, '700 13px Sora, sans-serif', GOLD, 'left');
    tx += g.measureText('Tray').width + 18;
    for (const [r, name] of [[1, 'small'], [2, 'middling'], [3, 'big']]) {
      const s = `${name} ×${GEAR_STOCK[r] - used[r]}`;
      text(g, s, tx, ty, '600 13px Sora, sans-serif', GEAR_STOCK[r] - used[r] ? CREAM : 'rgba(255,241,184,.4)', 'left');
      tx += g.measureText(s).width + 22;
    }
    const say = bell ? 'The bell! Everything comes off.' : jam ? 'Jammed. Two gears fight each other.' : openAt ? 'Bolt and latch thrown.' : '';
    if (say) text(g, say, area.x + area.w - 6, ty, '700 13px Sora, sans-serif', bell || jam ? CREAM : GOLD, 'right');
  }
}
