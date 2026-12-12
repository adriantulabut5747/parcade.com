// Gear levels (Adrian, Nov 13): the PARCORE panel on the campaign map. It sets every number of every level (sim.js `TUNE`) and which level
// you're on. Saved in this browser only, so it reaches Practice and the Campaign here and never PvP (the Worker keeps sim.js's numbers,
// and nobody there has a level, so it's all level 1).
// shortcut: anyone who types PARCORE (or opens dev tools) can open it, which is fine while it only changes their own browser.
import { ANGLER, AQUILLES, CASSIO, DEXTAR, DUSK, HANDLER, ILLUSIONIST, MAE, MAFIA, BOURBON, NINJA, POACHER, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SPRINTER, TETHER, TRAPPER, TUNE, VI } from './sim.js';

const STORE = 'parcade-levels';
const DEFAULTS = JSON.parse(JSON.stringify(TUNE));

// [hero, name, skill, { key: label }] in the order Adrian listed the numbers.
export const ROWS = [
  [SNIPER, 'Sniper', 'Long Shot', { knock: 'Knockback', ammo: 'Bullets', cd: 'Cooldown (s)' }],
  [TRAPPER, 'Ken', 'Snare Net', { range: 'Range (px)', hold: 'Held (s)', cd: 'Cooldown (s)' }],
  [POACHER, 'Emman', 'Bear Trap', { reach: 'Trap reach (px)', max: 'Traps out', cd: 'Cooldown (s)' }],
  [BOURBON, 'Bourbon', 'Earth Wall', { hp: 'Shots it takes', life: 'Stands (s)', cd: 'Cooldown (s)' }],
  [ANGLER, 'Harry', 'Reel In', { hit: 'Hook size (px)', range: 'Range (px)', cd: 'Cooldown (s)' }],
  [SHADE, 'Shade', 'Vanish', { knock: 'Bolt knockback', bolts: 'Bolts', cd: 'Cooldown (s)' }],
  [HANDLER, 'William', 'Good Dog', { hp: 'Greg’s health', speed: 'Greg’s speed', cd: 'Cooldown (s)' }],
  [MAE, 'Mae', 'Canopy Step', { life: 'Umbrella stays (s)', reach: 'Teleport reach (px)', cd: 'Cooldown (s)' }],
  [NINJA, 'Kalpe', 'Smoke Step', { log: 'Log stays (s)', reach: 'Teleport reach (px)', cd: 'Cooldown (s)' }],
  // Dec 12: the other thirteen (labels mine).
  [MAFIA, 'Big Juno', 'Frag Grenade', { radius: 'Blast radius (px)', cd: 'Cooldown (s)' }],
  [SPRINTER, 'Sprinter', 'Overdrive', { time: 'Lasts (s)', shots: 'Arc shots', cd: 'Cooldown (s)' }],
  [SHIFTER, 'Shifter', 'Shrink', { time: 'Lasts (s)', cd: 'Cooldown (s)' }],
  [SANTA, 'Santa', 'Gift Bomb', { radius: 'Blast radius (px)', cd: 'Cooldown (s)' }],
  [DUSK, 'Calli', 'Ink Tide', { blind: 'Blinds (s)', cd: 'Cooldown (s)' }],
  [AQUILLES, 'Aquilles', 'Bronze Guard', { time: 'Lasts (s)', cd: 'Cooldown (s)' }],
  [ILLUSIONIST, 'Illusionist', 'Double Trouble', { time: 'Copies last (s)', cd: 'Cooldown (s)' }],
  [RIME, 'Rime', 'Whiteout', { time: 'Lasts (s)', cd: 'Cooldown (s)' }],
  [TETHER, 'Tether', 'Zip Line', { slow: 'Slowed (s)', cd: 'Cooldown (s)' }],
  [SEEDEA, 'Seedea', 'Bubble Lift', { hold: 'Bubble holds (s)', cd: 'Cooldown (s)' }],
  [CASSIO, 'Cassio', 'Road King', { time: 'Ride (s)', cd: 'Cooldown (s)' }],
  [DEXTAR, 'Dextar', 'Marked Blade', { time: 'Mark lasts (s)', cd: 'Cooldown (s)' }],
  [VI, 'VI', 'Mind Vortex', { slow: 'Slowed (s)', cd: 'Cooldown (s)' }],
];

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s && typeof s === 'object') return { my: s.my ?? {}, tune: s.tune ?? {} };
  } catch {}
  return { my: {}, tune: {} };
}

const saved = load();
const okList = (a) => Array.isArray(a) && a.length === 5 && a.every((n) => Number.isFinite(n) && n >= 0);
// Overrides go in at load, before any room runs. A bad or stale entry is skipped, so sim.js's numbers stand.
for (const [kind, keys] of Object.entries(saved.tune)) for (const [key, list] of Object.entries(keys ?? {})) if (TUNE[kind]?.[key] && okList(list)) TUNE[kind][key] = [...list];

function store() {
  try {
    localStorage.setItem(STORE, JSON.stringify(saved));
  } catch {}
}

// Your levels for `lv` on your player: { hero: 1-5 }.
export const myLevels = () => ({ ...saved.my });

let panel = null;

function build() {
  panel = document.createElement('section');
  panel.id = 'levels';
  panel.className = 'overlay';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'levels-title');
  panel.innerHTML = `<div class="levels-panel box">
    <div class="levels-head">
      <h2 id="levels-title" class="title">Gear levels</h2>
      <button class="key key-small" type="button" data-reset>Reset all</button>
      <button class="ink-x in-row" type="button" aria-label="Close" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <p class="levels-note">This browser only. ‘You’ is your level in Practice and the Campaign. Bosses, foes and bots take theirs from the difficulty: Easy 1, Medium 1, Hard 2, Very hard 3, Extreme 5. PvP is always level 1. Fights started from now on use the new numbers.</p>
    <div class="levels-list"></div>
  </div>`;
  const list = panel.querySelector('.levels-list');
  for (const [kind, name, skill, labels] of ROWS) {
    const card = document.createElement('div');
    card.className = 'levels-gear well';
    card.dataset.kind = kind;
    const picks = [1, 2, 3, 4, 5].map((n) => `<button type="button" class="levels-lv" data-lv="${n}">${n}</button>`).join('');
    const rows = Object.entries(labels)
      .map(([key, label]) => `<tr><th scope="row">${label}</th>${[0, 1, 2, 3, 4].map((i) => `<td><input type="number" step="any" min="0" data-key="${key}" data-i="${i}" aria-label="${name} ${label}, level ${i + 1}"></td>`).join('')}</tr>`)
      .join('');
    card.innerHTML = `<div class="levels-gear-head"><h3>${name} <span>${skill}</span></h3><div class="levels-pick" role="group" aria-label="${name}: your level">You ${picks}</div></div>
      <table><thead><tr><th></th>${[1, 2, 3, 4, 5].map((n) => `<th scope="col" data-col="${n}">Lv ${n}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
    list.append(card);
  }
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.close !== undefined) return closeLevels();
    if (t.dataset.reset !== undefined) {
      if (!confirm('Put every number back and every level on 1?')) return;
      for (const [kind, keys] of Object.entries(DEFAULTS)) for (const [key, list] of Object.entries(keys)) TUNE[kind][key] = [...list];
      saved.my = {};
      saved.tune = {};
      store();
      return fill();
    }
    if (t.dataset.lv) {
      const kind = t.closest('.levels-gear').dataset.kind;
      saved.my[kind] = Number(t.dataset.lv);
      store();
      fill();
    }
  });
  panel.addEventListener('change', (e) => {
    const input = e.target.closest('input');
    if (!input) return;
    const kind = input.closest('.levels-gear').dataset.kind;
    const { key, i } = input.dataset;
    const n = Number(input.value);
    // Blank, negative or not a number: put back what it was.
    if (input.value === '' || !Number.isFinite(n) || n < 0) return fill();
    TUNE[kind][key][i] = n;
    (saved.tune[kind] ??= {})[key] = [...TUNE[kind][key]];
    store();
    fill();
  });
  panel.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      e.stopPropagation();
      closeLevels();
    }
  });
  document.body.append(panel);
}

function fill() {
  for (const card of panel.querySelectorAll('.levels-gear')) {
    const kind = card.dataset.kind;
    const lv = saved.my[kind] ?? 1;
    for (const b of card.querySelectorAll('.levels-lv')) b.setAttribute('aria-pressed', String(Number(b.dataset.lv) === lv));
    for (const th of card.querySelectorAll('[data-col]')) th.classList.toggle('on', Number(th.dataset.col) === lv);
    for (const input of card.querySelectorAll('input')) {
      input.value = TUNE[kind][input.dataset.key][input.dataset.i];
      input.classList.toggle('on', Number(input.dataset.i) === lv - 1);
      input.classList.toggle('changed', TUNE[kind][input.dataset.key][input.dataset.i] !== DEFAULTS[kind][input.dataset.key][input.dataset.i]);
    }
  }
}

export function openLevels() {
  if (!panel) build();
  fill();
  panel.hidden = false;
  panel.style.display = 'flex';
  panel.querySelector('[data-close]').focus();
}

export function closeLevels() {
  if (!panel) return;
  panel.hidden = true;
  panel.style.display = '';
}

export const levelsOpen = () => !!panel && !panel.hidden;
