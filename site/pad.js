// Controllers and remapping (Dec 7, Adrian). A pad sends the same keys the keyboard does, so every menu, film and fight
// works with it untouched: Cross / R2 = J (shoot, yes), Circle = K (skill 1, back), Triangle = L (skill 2), Square = jump,
// L2 = dash, Options = Esc, Touchpad (View on Xbox) = E (the bag), the left stick = W A S D, the d-pad = the arrows.
// A remapped keyboard key is turned back into the key it stands for before anything else sees it, so code that reads
// 'KeyJ' keeps working. Prompts (<kbd>) follow the last thing you touched: keycaps, or the pad's own buttons.

const STORE = 'parcade-binds';

// Each action's default keys, one per slot; a pad slot sends `send[i]`. Movement on the pad is fixed (stick, d-pad).
export const ACTIONS = [
  { id: 'left', name: 'Move left', keys: ['KeyA', 'ArrowLeft'] },
  { id: 'right', name: 'Move right', keys: ['KeyD', 'ArrowRight'] },
  { id: 'jump', name: 'Jump', keys: ['KeyW', 'Space', 'ArrowUp'], pad: [2], send: ['Space'] },
  { id: 'down', name: 'Drop down', keys: ['KeyS', 'ArrowDown'] },
  { id: 'shoot', name: 'Shoot, yes', keys: ['KeyJ', 'KeyX'], pad: [0, 7], send: ['KeyJ', 'KeyX'] },
  { id: 'skill', name: 'Skill 1, back', keys: ['KeyK', 'KeyC'], pad: [1], send: ['KeyK'] },
  { id: 'skill2', name: 'Skill 2', keys: ['KeyL', 'KeyV'], pad: [3], send: ['KeyL'] },
  { id: 'dash', name: 'Dash', keys: ['ShiftLeft', 'KeyI', 'KeyB'], pad: [6], send: ['ShiftLeft'] },
  { id: 'menu', name: 'Menu, pause', keys: ['Escape'], pad: [9], send: ['Escape'] },
  { id: 'bag', name: 'Loadout on the map', keys: ['KeyE'], pad: [17, 8], send: ['KeyE', 'KeyE'] },
];
const byId = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));
// Options always cancels a pad capture, so it can't be given away.
export const PAD_FIXED = 9;

let binds = load();
function load() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORE)) ?? {};
  } catch {}
  const keys = {};
  const pad = {};
  for (const a of ACTIONS) {
    const k = saved.keys?.[a.id];
    keys[a.id] = a.keys.map((code, i) => (typeof k?.[i] === 'string' ? k[i] : code));
    if (a.pad) {
      const p = saved.pad?.[a.id];
      pad[a.id] = a.pad.map((b, i) => (Number.isInteger(p?.[i]) ? p[i] : b));
    }
  }
  return { keys, pad, padOn: saved.padOn !== false };
}
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(binds));
  } catch {}
  rebuild();
  relabel();
}

export const keyBinds = (id) => binds.keys[id];
export const padBinds = (id) => binds.pad[id];
export const padOn = () => binds.padOn;
export function setPadOn(on) {
  binds.padOn = on;
  if (!on) releaseAll();
  save();
  if (on) start();
}
// A key or button lives in one slot only: taking it for one empties it from wherever it was.
export function setKey(id, slot, code) {
  for (const a of ACTIONS) binds.keys[a.id] = binds.keys[a.id].map((c, i) => (c === code && !(a.id === id && i === slot) ? '' : c));
  binds.keys[id][slot] = code;
  save();
}
export function setPad(id, slot, button) {
  for (const a of ACTIONS) if (binds.pad[a.id]) binds.pad[a.id] = binds.pad[a.id].map((b, i) => (b === button && !(a.id === id && i === slot) ? -1 : b));
  binds.pad[id][slot] = button;
  save();
}
export function resetKeys() {
  for (const a of ACTIONS) binds.keys[a.id] = [...a.keys];
  save();
}
export function resetPad() {
  for (const a of ACTIONS) if (a.pad) binds.pad[a.id] = [...a.pad];
  save();
}

// ---------- Keyboard: a remapped key becomes the default key of its slot ----------
let toDefault = new Map();
let blocked = new Set();
let remapped = false;
function rebuild() {
  toDefault = new Map();
  for (const a of ACTIONS) binds.keys[a.id].forEach((code, i) => code && toDefault.set(code, a.keys[i]));
  // A default key that's no longer bound anywhere does nothing.
  blocked = new Set(ACTIONS.flatMap((a) => a.keys).filter((code) => !toDefault.has(code)));
  remapped = blocked.size > 0 || [...toDefault].some(([from, to]) => from !== to);
}
rebuild();

const NAMES = { Space: ' ', Escape: 'Escape', ShiftLeft: 'Shift', ShiftRight: 'Shift', Enter: 'Enter' };
export function sendKey(type, code, repeat = false, target = document.activeElement ?? document.body) {
  const key = NAMES[code] ?? (code.startsWith('Key') ? code.slice(3).toLowerCase() : code);
  (target ?? document.body).dispatchEvent(new KeyboardEvent(type, { code, key, repeat, bubbles: true, cancelable: true }));
}

const typing = (t) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
// Settings takes the next key itself while it's waiting for one.
let keyCapture = null;
export function captureKey(fn) {
  keyCapture = fn;
}
function onKey(e) {
  if (!e.isTrusted) return;
  if (e.type === 'keydown') markInput('keys');
  if (keyCapture) {
    e.stopImmediatePropagation();
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) {
      const fn = keyCapture;
      keyCapture = null;
      fn(e.code === 'Escape' ? null : e.code);
    }
    return;
  }
  if (!remapped || typing(e.target)) return;
  const to = toDefault.get(e.code);
  if (to === e.code) return;
  if (to === undefined && !blocked.has(e.code)) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if (to !== undefined) sendKey(e.type, to, e.repeat, e.target);
}
addEventListener('keydown', onKey, true);
addEventListener('keyup', onKey, true);
addEventListener('mousedown', () => markInput('keys'), { passive: true });

// ---------- The pad ----------
const STICK = 0.5;
const REPEAT_WAIT = 380;
const REPEAT_EVERY = 110;
const NAV = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const DPAD = [
  [12, 'ArrowUp'],
  [13, 'ArrowDown'],
  [14, 'ArrowLeft'],
  [15, 'ArrowRight'],
];
let kind = 'ps';
let raf = 0;
let prev = [];
const sent = new Map();
let padCapture = null;
export function capturePad(fn) {
  padCapture = fn;
  start();
}
export const padKind = () => kind;
export const padName = () => [...(navigator.getGamepads?.() ?? [])].find(Boolean)?.id ?? '';

// Buttons (by index) and stick axes ('x', 'y') seen at rest since the pad came in.
const calm = new Set();
function releaseAll() {
  for (const code of sent.keys()) sendKey('keyup', code);
  sent.clear();
  calm.clear();
}
function start() {
  if (!raf) raf = requestAnimationFrame(poll);
}
addEventListener('gamepadconnected', () => {
  start();
  dispatchEvent(new Event('padchange'));
});
addEventListener('gamepaddisconnected', () => {
  releaseAll();
  dispatchEvent(new Event('padchange'));
});

function poll(now) {
  raf = 0;
  const gp = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
  if (!gp) return releaseAll();
  kind = /xbox|xinput|045e/i.test(gp.id) ? 'xbox' : 'ps';
  // A button or stick counts only once it's been seen at rest: a virtual pad (Steam, ViGEm, AMD Link) with a stuck input held arrows
  // down that cancelled A and D (Dec 12: no walking, dash fine).
  const pressed = gp.buttons.map((b, i) => {
    const on = b.pressed || b.value > 0.5;
    if (!on) calm.add(i);
    return on && calm.has(i);
  });
  const fresh = pressed.findIndex((p, i) => p && !prev[i]);
  prev = pressed;
  raf = requestAnimationFrame(poll);
  if (padCapture) {
    if (fresh < 0) return;
    const fn = padCapture;
    padCapture = null;
    fn(fresh === PAD_FIXED ? null : fresh);
    return;
  }
  if (!binds.padOn) return;
  const [x0 = 0, y0 = 0] = gp.axes;
  if (Math.abs(x0) < STICK) calm.add('x');
  if (Math.abs(y0) < STICK) calm.add('y');
  const x = calm.has('x') ? x0 : 0;
  const y = calm.has('y') ? y0 : 0;
  const want = new Set();
  for (const a of ACTIONS) binds.pad[a.id]?.forEach((b, i) => pressed[b] && want.add(a.send[i] ?? a.send[0]));
  for (const [b, code] of DPAD) if (pressed[b]) want.add(code);
  if (x < -STICK) want.add('KeyA');
  if (x > STICK) want.add('KeyD');
  if (y < -STICK) want.add('KeyW');
  if (y > STICK) want.add('KeyS');
  if (fresh >= 0 || want.size) markInput('pad');
  for (const [code, t] of sent) {
    if (!want.has(code)) {
      sent.delete(code);
      sendKey('keyup', code);
    } else if (NAV.has(code) && now >= t) {
      // Held on a menu, the stick walks on like a held key.
      sent.set(code, now + REPEAT_EVERY);
      sendKey('keydown', code, true);
    }
  }
  for (const code of want) {
    if (sent.has(code)) continue;
    sent.set(code, now + REPEAT_WAIT);
    sendKey('keydown', code);
  }
}
// Chrome lists a pad only after a button press; a pad already in when the page loads shows up on its first poll.
start();

// ---------- Prompts: keycaps or pad buttons, whichever you touched last ----------
const SHAPE = {
  0: '<path d="M6 6 18 18M18 6 6 18" stroke-width="3"/>',
  1: '<circle cx="12" cy="12" r="7" stroke-width="3"/>',
  2: '<rect x="5" y="5" width="14" height="14" stroke-width="3"/>',
  3: '<path d="M12 4 20 18H4z" stroke-width="3" stroke-linejoin="round"/>',
};
const PS = { 4: 'L1', 5: 'R1', 6: 'L2', 7: 'R2', 8: 'Create', 9: 'Options', 10: 'L3', 11: 'R3', 16: 'PS', 17: 'Touchpad' };
const XBOX = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 10: 'LS', 11: 'RS', 16: 'Xbox', 17: 'View' };
const ARROW = { up: 'M12 5 19 16H5z', down: 'M12 19 19 8H5z', left: 'M5 12 16 5v14z', right: 'M19 12 8 5v14z' };
const svg = (inner) => `<svg class="pad-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor">${inner}</svg>`;
export function buttonGlyph(b, k = kind) {
  if (b < 0 || b === undefined) return '–';
  if (k === 'ps' && SHAPE[b]) return svg(SHAPE[b]);
  if (b >= 12 && b <= 15) return svg(`<path d="${ARROW[['up', 'down', 'left', 'right'][b - 12]]}" fill="currentColor" stroke="none"/>`);
  return `<span class="pad-word">${(k === 'xbox' ? XBOX : PS)[b] ?? `B${b}`}</span>`;
}
export const buttonName = (b, k = kind) => (b < 0 ? 'none' : k === 'ps' ? ({ 0: 'Cross', 1: 'Circle', 2: 'Square', 3: 'Triangle' }[b] ?? PS[b] ?? `Button ${b}`) : (XBOX[b] ?? `Button ${b}`));
export function keyLabel(code) {
  if (!code) return '–';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return { Space: 'Space', Escape: 'Esc', ShiftLeft: 'Shift', ShiftRight: 'Shift', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'Enter', ControlLeft: 'Ctrl', AltLeft: 'Alt', Tab: 'Tab' }[code] ?? code;
}

// What a prompt's letter stands for: [action, slot]. Movement letters on a pad become the d-pad.
const PROMPT = { J: ['shoot', 0], X: ['shoot', 1], K: ['skill', 0], C: ['skill', 1], L: ['skill2', 0], V: ['skill2', 1], Shift: ['dash', 0], I: ['dash', 1], B: ['dash', 2], Space: ['jump', 1], Esc: ['menu', 0], E: ['bag', 0], W: ['jump', 0], A: ['left', 0], S: ['down', 0], D: ['right', 0] };
const MOVE = { left: 'left', right: 'right', down: 'down' };
let mode = 'keys';
function markInput(next) {
  if (next === mode) return;
  mode = next;
  document.documentElement.dataset.input = next;
  relabel();
}
function show(label) {
  const [id, slot] = PROMPT[label];
  if (mode === 'keys') return keyLabel(binds.keys[id][slot]);
  // W on a pad is up on the stick; Space is jump's button.
  if (label === 'W') return buttonGlyph(12);
  if (MOVE[id]) return buttonGlyph({ left: 14, right: 15, down: 13 }[id]);
  return buttonGlyph(binds.pad[id]?.[0]);
}
export function relabel(root = document) {
  if (mode === 'keys' && !remapped && !root.querySelector?.('kbd[data-shown]')) return;
  for (const kbd of root.querySelectorAll('kbd')) {
    if (kbd.closest('[data-raw]')) continue;
    const label = kbd.dataset.label ?? kbd.textContent.trim();
    if (!PROMPT[label]) continue;
    kbd.dataset.label = label;
    const html = show(label);
    // Unchanged, unless the game wrote its letter back in since.
    if (kbd.dataset.shown === html && kbd.innerHTML === kbd.dataset.out) continue;
    kbd.dataset.shown = html;
    kbd.innerHTML = html;
    kbd.dataset.out = kbd.innerHTML;
    kbd.classList.toggle('pad', mode === 'pad');
  }
}
// Prompts added later (a card, a button's new text) follow too.
let queued = 0;
new MutationObserver((list) => {
  if (queued || (mode === 'keys' && !remapped)) return;
  if (!list.some((m) => m.target.tagName === 'KBD' || [...m.addedNodes].some((n) => n.nodeType === 1 && (n.tagName === 'KBD' || n.querySelector?.('kbd'))))) return;
  queued = requestAnimationFrame(() => {
    queued = 0;
    relabel();
  });
}).observe(document.documentElement, { childList: true, subtree: true });
relabel();
export const actionOf = (id) => byId[id];
