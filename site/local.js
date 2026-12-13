// Same-screen PvP's controls (Dec 13, Adrian: "player one wasd and jkl, player 2 the arrow keys and numpad 1 2 3, more players on
// controllers"; "a way to configure player settings on keyboard ... keep the ones you said as the default"). Each seat reads its own
// device here: the keyboard's left set, its right set, or one controller by its index. Only real key presses count (pad.js's
// stand-in key events from the first controller are ignored, so a controller never doubles as a keyboard player).
import { KEY } from './sim.js';
import { padBinds } from './pad.js';

const STORE = 'parcade-local-keys';

// The actions a keyboard set binds, two keys each (the second may be empty).
export const LOCAL_ACTIONS = [
  { id: 'left', name: 'Move left', bit: KEY.LEFT },
  { id: 'right', name: 'Move right', bit: KEY.RIGHT },
  { id: 'jump', name: 'Jump', bit: KEY.JUMP },
  { id: 'down', name: 'Drop down', bit: KEY.DOWN },
  { id: 'shoot', name: 'Shoot', bit: KEY.SHOOT },
  { id: 'skill', name: 'Skill 1 (your hero)', bit: KEY.SKILL },
  { id: 'skill2', name: 'Skill 2 (other gear)', bit: KEY.SKILL2 },
  { id: 'dash', name: 'Dash', bit: KEY.DASH },
];

// His defaults. The right set's second keys are for a laptop with no number pad (his yes, Dec 13).
export const DEFAULT_KEYS = {
  kb1: { left: ['KeyA', ''], right: ['KeyD', ''], jump: ['KeyW', 'Space'], down: ['KeyS', ''], shoot: ['KeyJ', ''], skill: ['KeyK', ''], skill2: ['KeyL', ''], dash: ['ShiftLeft', ''] },
  kb2: { left: ['ArrowLeft', ''], right: ['ArrowRight', ''], jump: ['ArrowUp', ''], down: ['ArrowDown', ''], shoot: ['Numpad1', 'Comma'], skill: ['Numpad2', 'Period'], skill2: ['Numpad3', 'Slash'], dash: ['Numpad0', 'ShiftRight'] },
};
// Keys a set can't take: they run the game's menus and the browser.
export const RESERVED = new Set(['Escape', 'Tab', 'F11', 'F5', 'F12', 'MetaLeft', 'MetaRight', 'ContextMenu']);

let keys = load();
function load() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORE)) ?? {};
  } catch {}
  const out = {};
  for (const set of ['kb1', 'kb2']) {
    out[set] = {};
    for (const a of LOCAL_ACTIONS) {
      const k = saved[set]?.[a.id];
      out[set][a.id] = DEFAULT_KEYS[set][a.id].map((code, i) => (typeof k?.[i] === 'string' ? k[i] : code));
    }
  }
  return out;
}
function store() {
  try {
    localStorage.setItem(STORE, JSON.stringify(keys));
  } catch {}
}

export const keysOf = (set) => keys[set];
// Bind `code` to one slot. Wherever else it was bound (either set, any action) it's taken off, so one key never moves two things;
// what it replaced is returned so the screen can say so.
export function bindKey(set, action, slot, code) {
  let took = null;
  for (const s of ['kb1', 'kb2'])
    for (const a of LOCAL_ACTIONS)
      keys[s][a.id] = keys[s][a.id].map((c, i) => {
        if (c !== code || (s === set && a.id === action && i === slot)) return c;
        took = { set: s, action: a.id };
        return '';
      });
  keys[set][action][slot] = code;
  store();
  return took;
}
export function clearKey(set, action, slot) {
  keys[set][action][slot] = '';
  store();
}
export function resetKeys(set) {
  keys[set] = structuredClone(DEFAULT_KEYS[set]);
  // The other set may have taken one of these defaults since: it gives it back.
  const mine = new Set(Object.values(keys[set]).flat().filter(Boolean));
  const other = set === 'kb1' ? 'kb2' : 'kb1';
  for (const a of LOCAL_ACTIONS) keys[other][a.id] = keys[other][a.id].map((c) => (mine.has(c) ? '' : c));
  store();
}

// ---------- What's held ----------
const down = new Set();
addEventListener('keydown', (e) => e.isTrusted && down.add(e.code), true);
addEventListener('keyup', (e) => e.isTrusted && down.delete(e.code), true);
addEventListener('blur', () => down.clear());

const padsNow = () => [...(navigator.getGamepads?.() ?? [])];
// A stick past this is a direction.
const STICK = 0.5;
// Dec 12's lesson from pad.js: a button or stick counts only once it's been seen at rest (a virtual pad with a stuck input).
const calm = new Map();
function padState(i) {
  const gp = padsNow()[i];
  if (!gp?.connected) return null;
  let c = calm.get(i);
  if (!c) calm.set(i, (c = new Set()));
  const on = (b) => {
    const btn = gp.buttons[b];
    const p = !!btn && (btn.pressed || btn.value > 0.5);
    if (!p) c.add(b);
    return p && c.has(b);
  };
  const [x0 = 0, y0 = 0] = gp.axes;
  if (Math.abs(x0) < STICK) c.add('x');
  if (Math.abs(y0) < STICK) c.add('y');
  const x = c.has('x') ? x0 : 0;
  const y = c.has('y') ? y0 : 0;
  return { gp, on, x, y };
}

// The controllers plugged in now, by index. A pad shows up only once one of its buttons is pressed (the browser's rule).
export const padsIn = () => padsNow().flatMap((gp, i) => (gp?.connected ? [{ i, id: gp.id, xbox: /xbox|xinput|045e/i.test(gp.id) }] : []));

// One device's key bits this moment. dev: 'kb1', 'kb2' or 'pad0'..'pad3'.
export function bitsOf(dev) {
  let b = 0;
  if (dev === 'kb1' || dev === 'kb2') {
    for (const a of LOCAL_ACTIONS) if (keys[dev][a.id].some((c) => c && down.has(c))) b |= a.bit;
    return b;
  }
  const st = padState(Number(dev.slice(3)));
  if (!st) return 0;
  const { on, x, y } = st;
  // The buttons are his pad layout from Settings (pad.js): Cross / R2 shoot, Circle K, Triangle L, Square jump, L2 dash.
  const btn = (id, bit) => (padBinds(id) ?? []).some(on) && (b |= bit);
  btn('shoot', KEY.SHOOT);
  btn('skill', KEY.SKILL);
  btn('skill2', KEY.SKILL2);
  btn('jump', KEY.JUMP);
  btn('dash', KEY.DASH);
  if (x < -STICK || on(14)) b |= KEY.LEFT;
  if (x > STICK || on(15)) b |= KEY.RIGHT;
  // Up on the stick or the d-pad jumps, as W does.
  if (y < -STICK || on(12)) b |= KEY.JUMP;
  if (y > STICK || on(13)) b |= KEY.DOWN;
  return b;
}
// Options on a controller: the pause menu, for whoever's holding it.
export function padPause(dev) {
  if (!dev.startsWith('pad')) return false;
  return !!padState(Number(dev.slice(3)))?.on(padBinds('menu')?.[0] ?? 9);
}

// ---------- Menus: one device's presses this frame, held directions repeating ----------
const NAV = { left: KEY.LEFT, right: KEY.RIGHT, up: KEY.JUMP, down: KEY.DOWN, ok: KEY.SHOOT, back: KEY.SKILL };
const FIRST = 320;
const AGAIN = 120;
const navState = new Map();
// { left, right, up, down, ok, back }: true on the frame it's pressed, and again while a direction is held.
// For a menu, W and the up arrow are up (they're jump in a fight).
export function navOf(dev, now = performance.now()) {
  let st = navState.get(dev);
  if (!st) navState.set(dev, (st = { held: 0, at: {} }));
  let b = bitsOf(dev);
  // Up on a menu is only up: the stick or the d-pad on a controller (not Square), and not Space on the keyboard.
  if (dev.startsWith('pad')) {
    const st2 = padState(Number(dev.slice(3)));
    b = (b & ~KEY.JUMP) | (st2 && (st2.y < -STICK || st2.on(12)) ? KEY.JUMP : 0);
  } else if (!keys[dev].jump.some((c) => c && c !== 'Space' && down.has(c))) b &= ~KEY.JUMP;
  const out = {};
  for (const [name, bit] of Object.entries(NAV)) {
    const on = !!(b & bit);
    const was = !!(st.held & bit);
    if (on && !was) {
      out[name] = true;
      st.at[name] = now + FIRST;
    } else if (on && name !== 'ok' && name !== 'back' && now >= st.at[name]) {
      out[name] = true;
      st.at[name] = now + AGAIN;
    }
  }
  st.held = b;
  return out;
}
// Forget what was held, so a press that ended one screen doesn't count on the next.
export const resetNav = () => {
  for (const [dev, st] of navState) st.held = bitsOf(dev);
};

// ---------- Labels ----------
const KEY_NAMES = {
  Space: 'Space',
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
  ControlLeft: 'L Ctrl',
  ControlRight: 'R Ctrl',
  AltLeft: 'L Alt',
  AltRight: 'R Alt',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Enter: 'Enter',
  NumpadEnter: 'Num Enter',
  Backspace: 'Bksp',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
  CapsLock: 'Caps',
};
export function keyName(code) {
  if (!code) return '';
  if (KEY_NAMES[code]) return KEY_NAMES[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6).replace('Decimal', '.').replace('Add', '+').replace('Subtract', '-').replace('Multiply', '*').replace('Divide', '/')}`;
  return code;
}
export const DEVICE_NAMES = { kb1: 'Keyboard left', kb2: 'Keyboard right' };
export const deviceName = (dev) => DEVICE_NAMES[dev] ?? `Controller ${Number(dev.slice(3)) + 1}`;
