// Settings (Dec 7, Adrian): Controller (on/off, a picture of the pad, remap), Keyboard (remap), Phone (move, resize and fade
// each on-screen control). Opens from the home page and the fight menu; moves to the new home's top bar when that's built.
import { ACTIONS, PAD_FIXED, buttonGlyph, buttonName, capturePad, captureKey, keyBinds, keyLabel, padBinds, padName, padOn, relabel, resetKeys, resetPad, setKey, setPad, setPadOn } from './pad.js';

const $ = (id) => document.getElementById(id);
let tab = 'pad';
let waiting = null;

export const settingsOpen = () => !$('settings').hidden;
export function openSettings() {
  $('settings').hidden = false;
  render();
  $('settings').querySelector('.set-tab.on')?.focus({ focusVisible: true });
}
export function closeSettings() {
  stopWaiting();
  $('settings').hidden = true;
}

function stopWaiting() {
  if (!waiting) return;
  waiting = null;
  captureKey(null);
  capturePad(null);
}

const actionFor = (b) => ACTIONS.find((a) => padBinds(a.id)?.includes(b));
const label = (b, fallback = '') => actionFor(b)?.name ?? fallback;

// The pad, drawn plain, every button named for what it does now.
function padPicture() {
  const L = [
    [6, 'L2', 52, 36],
    [4, 'L1', 52, 64],
    [12, 'D-pad', 52, 150],
    [10, 'Left stick', 52, 236],
  ];
  const R = [
    [7, 'R2', 468, 36],
    [5, 'R1', 468, 64],
    [3, '', 468, 108],
    [1, '', 468, 140],
    [0, '', 468, 172],
    [2, '', 468, 204],
    [9, '', 468, 236],
  ];
  const text = ([b, name, x, y], end) => {
    const what = b === 12 || b === 10 ? 'Move' : label(b, b === 17 ? '' : 'Nothing');
    return `<text x="${x}" y="${y}" text-anchor="${end ? 'end' : 'start'}"><tspan class="pp-btn">${name || buttonName(b)}</tspan><tspan dx="8">${what}</tspan></text>`;
  };
  // Labels run out past the pad on both sides, so the view is wider than the drawing.
  return `<svg class="pad-pic" viewBox="-150 6 820 258" role="img" aria-label="Controller layout">
<path class="pp-body" d="M150 70h220c52 0 82 32 92 88l16 70c6 30-24 46-46 26l-52-48H140l-52 48c-22 20-52 4-46-26l16-70c10-56 40-88 92-88z"/>
<rect class="pp-part" x="150" y="40" width="66" height="20" rx="6"/><rect class="pp-part" x="304" y="40" width="66" height="20" rx="6"/>
<path class="pp-part" d="M150 120h16v-16h16v16h16v16h-16v16h-16v-16h-16z"/>
<circle class="pp-part" cx="214" cy="190" r="20"/><circle class="pp-part" cx="306" cy="190" r="20"/>
<rect class="pp-part" x="226" y="84" width="68" height="40" rx="6"/>
<circle class="pp-part" cx="370" cy="106" r="11"/><circle class="pp-part" cx="398" cy="134" r="11"/><circle class="pp-part" cx="370" cy="162" r="11"/><circle class="pp-part" cx="342" cy="134" r="11"/>
<text x="260" y="22" text-anchor="middle"><tspan class="pp-btn">${buttonName(17)}</tspan><tspan dx="8">${label(17) || label(8, 'Nothing')}</tspan></text>
${L.map((l) => text(l, true)).join('')}${R.map((r) => text(r, false)).join('')}
</svg>`;
}

function slotButton(kind, id, slot, inner, name) {
  const busy = waiting && waiting.kind === kind && waiting.id === id && waiting.slot === slot;
  return `<button class="set-slot${busy ? ' waiting' : ''}" type="button" data-kind="${kind}" data-id="${id}" data-slot="${slot}" aria-label="${name}">${busy ? (kind === 'key' ? 'Press a key' : 'Press a button') : `<kbd data-raw>${inner}</kbd>`}</button>`;
}

function render() {
  for (const b of document.querySelectorAll('.set-tab')) {
    b.classList.toggle('on', b.dataset.tab === tab);
    b.setAttribute('aria-selected', String(b.dataset.tab === tab));
  }
  for (const p of document.querySelectorAll('.set-part')) p.hidden = p.dataset.part !== tab;
  if (tab === 'pad') {
    const name = padName();
    $('pad-status').textContent = name ? `Found: ${name.replace(/\s*\(.*\)\s*$/, '')}` : 'No controller found yet. Plug one in and press any button on it.';
    $('pad-on').textContent = padOn() ? 'Controller on' : 'Controller off';
    $('pad-on').setAttribute('aria-pressed', String(padOn()));
    $('pad-pic').innerHTML = padPicture();
    $('pad-binds').innerHTML =
      `<div class="set-row"><span>Move</span><span class="set-fixed">Left stick or d-pad</span></div>` +
      ACTIONS.filter((a) => a.pad)
        .map((a) => `<div class="set-row"><span>${a.name}</span><span class="set-slots">${padBinds(a.id).map((b, i) => slotButton('pad', a.id, i, buttonGlyph(b), `${a.name}: ${buttonName(b)}`)).join('')}</span></div>`)
        .join('');
  } else if (tab === 'phone') {
    const right = !!window.turnTopRight?.();
    for (const [id, on] of [['turn-left', !right], ['turn-right', right]]) {
      $(id).setAttribute('aria-pressed', String(on));
      $(id).classList.toggle('key-gold', on);
    }
  } else if (tab === 'keys') {
    $('key-binds').innerHTML = ACTIONS.map((a) => `<div class="set-row"><span>${a.name}</span><span class="set-slots">${keyBinds(a.id).map((c, i) => slotButton('key', a.id, i, keyLabel(c), `${a.name}: ${keyLabel(c)}`)).join('')}</span></div>`).join('');
  }
}

function wait(slotEl) {
  const { kind, id } = slotEl.dataset;
  const slot = Number(slotEl.dataset.slot);
  stopWaiting();
  waiting = { kind, id, slot };
  const done = (value) => {
    waiting = null;
    if (value != null) (kind === 'key' ? setKey : setPad)(id, slot, value);
    render();
    $('settings').querySelector(`.set-slot[data-kind="${kind}"][data-id="${id}"][data-slot="${slot}"]`)?.focus({ focusVisible: true });
  };
  // Escape (or Options on a pad) leaves it as it was.
  if (kind === 'key') captureKey(done);
  else capturePad((b) => done(b === PAD_FIXED ? null : b));
  render();
}

function wire() {
  $('settings').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.classList.contains('set-tab')) {
      stopWaiting();
      tab = t.dataset.tab;
      render();
    } else if (t.classList.contains('set-slot')) wait(t);
  });
  $('settings-close').addEventListener('click', closeSettings);
  $('pad-on').addEventListener('click', () => {
    setPadOn(!padOn());
    render();
  });
  $('pad-reset').addEventListener('click', () => {
    resetPad();
    render();
  });
  $('keys-reset').addEventListener('click', () => {
    resetKeys();
    render();
  });
  for (const [id, right] of [['turn-left', false], ['turn-right', true]]) {
    $(id).addEventListener('click', () => {
      window.turnTopRight?.(right);
      render();
    });
  }
  $('touch-edit-open').addEventListener('click', startEdit);
  $('touch-reset').addEventListener('click', () => {
    layout = {};
    saveLayout();
  });
  addEventListener('padchange', () => settingsOpen() && render());
  for (const b of document.querySelectorAll('.settings-open')) b.addEventListener('click', openSettings);
}

// ---------- Phone layout: each control moved, sized and faded on its own, saved on this device ----------
const CONTROLS = [
  ['stick', 'Joystick'],
  ['pad', 'Arrows'],
  ['jump', 'Jump'],
  ['shoot', 'Shoot'],
  ['skill', 'Skill 1'],
  ['skill2', 'Skill 2'],
  ['dash', 'Dash'],
];
const STORE = 'parcade-touch-layout-2'; // -2 since Ink's layout A (Dec 10): old offsets were from the old spots
let layout = {};
try {
  layout = JSON.parse(localStorage.getItem(STORE)) ?? {};
} catch {}
function apply() {
  for (const [id] of CONTROLS) {
    const el = $(id);
    const l = layout[id];
    el.style.translate = l && (l.x || l.y) ? `${l.x}px ${l.y}px` : '';
    el.style.scale = l?.s && l.s !== 1 ? String(l.s) : '';
    el.style.setProperty('--touch-op', l?.o ?? '');
  }
}
function saveLayout() {
  try {
    localStorage.setItem(STORE, JSON.stringify(layout));
  } catch {}
  apply();
  place();
}

let editing = false;
let picked = null;
let lentTouch = false;
const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
function startEdit() {
  closeSettings();
  editing = true;
  // On a PC the phone controls only exist in touch styling, so it's lent while you edit.
  lentTouch = !document.documentElement.classList.contains('touch');
  document.documentElement.classList.add('touch', 'edit-touch');
  $('touch-edit').hidden = false;
  pick(null);
}
function endEdit() {
  editing = false;
  document.documentElement.classList.remove('edit-touch');
  if (lentTouch) document.documentElement.classList.remove('touch');
  $('touch-edit').hidden = true;
  picked = null;
  openSettings();
}
function place() {
  const box = $('te-pick');
  if (!picked) return (box.hidden = true);
  const r = $(picked).getBoundingClientRect();
  Object.assign(box.style, { left: `${r.left - 4}px`, top: `${r.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
  box.hidden = false;
}
function pick(id) {
  picked = id;
  const l = layout[id] ?? {};
  $('te-name').textContent = id ? CONTROLS.find(([c]) => c === id)[1] : 'Tap a control';
  for (const input of [$('te-size'), $('te-op'), $('te-one')]) input.disabled = !id;
  $('te-size').value = Math.round((l.s ?? 1) * 100);
  $('te-op').value = Math.round((l.o ?? 1) * 100);
  place();
}
function wireEdit() {
  const layer = $('touch-edit');
  let drag = null;
  layer.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.te-bar')) return;
    e.preventDefault();
    const hit = CONTROLS.map(([id]) => id).find((id) => {
      const el = $(id);
      if (!visible(el)) return false;
      const r = el.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    pick(hit ?? null);
    if (!hit) return;
    const l = layout[hit] ?? {};
    drag = { id: hit, x: e.clientX, y: e.clientY, ox: l.x ?? 0, oy: l.y ?? 0, pointer: e.pointerId };
    layer.setPointerCapture(e.pointerId);
  });
  layer.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointer) return;
    layout[drag.id] = { ...layout[drag.id], x: Math.round(drag.ox + e.clientX - drag.x), y: Math.round(drag.oy + e.clientY - drag.y) };
    apply();
    place();
  });
  for (const type of ['pointerup', 'pointercancel']) {
    layer.addEventListener(type, (e) => {
      if (!drag || e.pointerId !== drag.pointer) return;
      drag = null;
      saveLayout();
    });
  }
  $('te-size').addEventListener('input', (e) => {
    if (!picked) return;
    layout[picked] = { ...layout[picked], s: e.target.value / 100 };
    saveLayout();
  });
  $('te-op').addEventListener('input', (e) => {
    if (!picked) return;
    layout[picked] = { ...layout[picked], o: e.target.value / 100 };
    saveLayout();
  });
  $('te-one').addEventListener('click', () => {
    if (!picked) return;
    delete layout[picked];
    saveLayout();
    pick(picked);
  });
  $('te-all').addEventListener('click', () => {
    layout = {};
    saveLayout();
    pick(null);
  });
  $('te-done').addEventListener('click', endEdit);
  // Nothing behind the editor hears a key; K or Escape (Circle, Options) finishes.
  addEventListener(
    'keydown',
    (e) => {
      if (!editing) return;
      if (e.target.closest?.('.te-bar') && /^(Tab|Arrow)/.test(e.code)) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyK')) endEdit();
    },
    true,
  );
  addEventListener('resize', () => editing && place());
}

wire();
wireEdit();
apply();
relabel();
