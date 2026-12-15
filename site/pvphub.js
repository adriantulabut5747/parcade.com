// PvP's modal on the home (Dec 13, Adrian: "when i click PvP ... choose there if local or online, with a clear explanation so seeing it
// won't get confusing"; "only then we will see all pvp rooms, create room, join room"; keys a player can change). One modal, four steps:
// choose (Same screen or Online), local (controls and the match's rules), keys (each keyboard side's keys), online (open rooms, make
// one public or private, join with a code). The Back Room painted behind it (backroom.js). Words and layout mine, from his picks.
import { DEFAULT_KEYS, LOCAL_ACTIONS, RESERVED, bindKey, clearKey, keyName, keysOf, padsIn, resetKeys } from './local.js';

const SETUP = 'parcade-local-setup';
export const FIRST_TO = [1, 2, 3, 5];
export const LIVES_OF = [1, 3, 5, 7];
const DEFAULT_SETUP = { first: 3, lives: 5, bots: 0, level: 'medium', map: null };

export function loadSetup() {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem(SETUP)) ?? {};
  } catch {}
  return { ...DEFAULT_SETUP, ...s };
}
function storeSetup(s) {
  try {
    localStorage.setItem(SETUP, JSON.stringify(s));
  } catch {}
}
// "First to 3 rounds · 5 lives each · Random map" for the setup's foot and the hero select's head.
export function setupLine(s, MAPS, LEVELS) {
  const parts = [s.first === 1 ? 'One round' : `First to ${s.first} rounds`, `${s.lives} ${s.lives === 1 ? 'life' : 'lives'} each`, s.map === null ? 'a new map every round' : MAPS[s.map].name];
  if (s.bots) parts.push(`${s.bots} ${LEVELS[s.level]?.label ?? ''} ${s.bots === 1 ? 'bot' : 'bots'}`);
  return parts.join(' · ');
}

// deps: { $, MAPS, PVP_LIST, LEVELS, drawMapThumb, server (http), youName(), randomRoom(), play(sound), setView(view) }
export function createPvpHub(d) {
  const root = d.$('pvp');
  let setup = loadSetup();
  // A map saved before Dec 15 that's no longer PvP's (the five flat ones) goes back to Random.
  if (setup.map !== null && !d.PVP_LIST.includes(setup.map)) setup.map = null;
  let step = 'choose';
  let keySet = 'kb1';
  let capture = null;
  let pub = true;
  let listTimer = 0;

  // ---------- Steps ----------
  function go(to, focus = true) {
    step = to;
    root.dataset.step = to;
    for (const s of root.querySelectorAll('.pvp-step')) s.hidden = s.dataset.step !== to;
    for (const c of root.querySelectorAll('[data-for]')) c.hidden = !c.dataset.for.split(' ').includes(to);
    stopCapture();
    clearInterval(listTimer);
    if (to === 'local') fillLocal();
    if (to === 'keys') fillKeys();
    if (to === 'online') {
      fillOnline();
      listRooms();
      listTimer = setInterval(() => root.isConnected && step === 'online' && root.getClientRects().length ? listRooms() : clearInterval(listTimer), 5000);
    }
    const at = root.querySelector(`.pvp-step[data-step='${to}']`);
    if (focus) (at.querySelector('.pvp-mode:not(:disabled), .key-gold') ?? at.querySelector('.on') ?? at.querySelector('button'))?.focus({ preventScroll: true, focusVisible: true });
  }
  for (const b of root.querySelectorAll('[data-to]')) b.addEventListener('click', () => (d.play('pick'), go(b.dataset.to)));
  // A phone has no keyboard to share: Same screen says so instead of opening.
  if (document.documentElement.classList.contains('touch')) {
    const b = root.querySelector(".pvp-mode[data-to='local']");
    b.disabled = true;
    b.querySelector('.pvp-mode-go').textContent = 'Needs a computer';
  }
  for (const b of root.querySelectorAll('[data-edit]')) b.addEventListener('click', () => ((keySet = b.dataset.edit), go('keys')));
  // K or Esc on a step goes up one (keys -> Same screen -> PvP); on the first step the modal's own close handles it.
  addEventListener(
    'keydown',
    (e) => {
      if (capture || !root.getClientRects().length || step === 'choose' || e.repeat) return;
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Escape' || e.code === 'KeyK') {
        e.preventDefault();
        e.stopImmediatePropagation();
        d.play('back');
        go(step === 'keys' ? 'local' : 'choose');
      }
    },
    true,
  );

  // ---------- Same screen ----------
  function tabs(box, options, chosen, choose) {
    box.replaceChildren(
      ...options.map(([value, label]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'radio');
        b.textContent = label;
        const on = value === chosen;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', String(on));
        b.addEventListener('click', () => {
          d.play('tick');
          choose(value);
          storeSetup(setup);
          fillLocal(false);
          root.querySelector(`[data-rule='${box.dataset.rule}'] .on`)?.focus({ focusVisible: true });
        });
        return b;
      }),
    );
  }
  let mapsBuilt = false;
  function fillLocal(full = true) {
    const R = (k) => root.querySelector(`[data-rule='${k}']`);
    tabs(R('first'), FIRST_TO.map((n) => [n, n === 1 ? '1 round' : `First to ${n}`]), setup.first, (n) => (setup.first = n));
    tabs(R('lives'), LIVES_OF.map((n) => [n, String(n)]), setup.lives, (n) => (setup.lives = n));
    tabs(R('bots'), [0, 1, 2, 3].map((n) => [n, n ? String(n) : 'None']), setup.bots, (n) => (setup.bots = n));
    tabs(R('level'), Object.entries(d.LEVELS).map(([k, l]) => [k, l.label]), setup.level, (k) => (setup.level = k));
    R('level').classList.toggle('off', !setup.bots);
    for (const b of R('level').children) b.disabled = !setup.bots;
    if (!mapsBuilt) {
      mapsBuilt = true;
      R('map').replaceChildren(
        ...[null, ...d.PVP_LIST].map((m) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'pvp-map';
          b.setAttribute('role', 'radio');
          b.dataset.map = m ?? '';
          b.innerHTML = `<span class="pvp-map-art">${m === null ? '<b>?</b>' : `<canvas width="160" height="90" data-thumb="${m}"></canvas>`}</span><span class="pvp-map-name">${m === null ? 'Random' : d.MAPS[m].name}</span>`;
          b.addEventListener('click', () => {
            d.play('tick');
            setup.map = m;
            storeSetup(setup);
            fillLocal(false);
          });
          return b;
        }),
      );
      requestAnimationFrame(() => {
        for (const c of R('map').querySelectorAll('canvas[data-thumb]')) d.drawMapThumb(c, Number(c.dataset.thumb));
      });
    }
    for (const b of R('map').children) {
      const on = (b.dataset.map === '' ? null : Number(b.dataset.map)) === setup.map;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    }
    for (const el of root.querySelectorAll('[data-keys]')) el.innerHTML = keyLine(el.dataset.keys);
    const pads = padsIn().length;
    d.$('pvp-pad-count').textContent = pads ? `${pads} found` : 'none found yet';
    d.$('pvp-pad-count').classList.toggle('on', pads > 0);
    d.$('pvp-sum').textContent = setupLine(setup, d.MAPS, d.LEVELS);
    d.$('pvp-map-blurb').innerHTML = setup.map === null ? '<b>Random</b> A different map every round.' : `<b>${d.MAPS[setup.map].name}</b> ${d.MAP_BLURB[setup.map] ?? ''}.`;
  }
  const cap = (code) => `<kbd>${keyName(code)}</kbd>`;
  function keyLine(set) {
    const k = keysOf(set);
    const first = (a) => k[a].find(Boolean);
    const move = [first('jump'), first('left'), first('down'), first('right')].filter(Boolean).map(cap).join('');
    const g = (caps, label) => `<span class="pvp-kg">${caps || '–'}<span>${label}</span></span>`;
    return g(move, 'move') + g(cap(first('shoot') ?? ''), 'shoot') + g([first('skill'), first('skill2')].filter(Boolean).map(cap).join(''), 'skills') + g(first('dash') ? cap(first('dash')) : '', 'dash');
  }
  addEventListener('gamepadconnected', () => step === 'local' && fillLocal(false));
  d.$('local-go').addEventListener('click', () => {
    storeSetup(setup);
    d.play('pick');
    const q = new URLSearchParams({ local: '1', first: setup.first, lives: setup.lives, lbots: setup.bots, level: setup.level, lmap: setup.map ?? 'r' });
    location.search = q.toString();
  });

  // ---------- Keys ----------
  function fillKeys() {
    for (const t of root.querySelectorAll('[data-set]')) {
      const on = t.dataset.set === keySet;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', String(on));
    }
    const k = keysOf(keySet);
    d.$('pvp-krows').replaceChildren(
      ...LOCAL_ACTIONS.map((a) => {
        const row = document.createElement('div');
        row.className = 'pvp-krow';
        row.setAttribute('role', 'row');
        const name = Object.assign(document.createElement('span'), { className: 'pvp-kname', textContent: a.name });
        name.setAttribute('role', 'rowheader');
        row.append(name);
        for (const slot of [0, 1]) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `pvp-kcap${k[a.id][slot] ? '' : ' empty'}${k[a.id][slot] !== DEFAULT_KEYS[keySet][a.id][slot] ? ' changed' : ''}`;
          b.dataset.action = a.id;
          b.dataset.slot = slot;
          b.innerHTML = k[a.id][slot] ? `<kbd>${keyName(k[a.id][slot])}</kbd>` : '<span>None</span>';
          b.setAttribute('aria-label', `${a.name}, ${slot ? 'second key' : 'key'}: ${k[a.id][slot] ? keyName(k[a.id][slot]) : 'none'}. Press to change.`);
          b.addEventListener('click', () => startCapture(b, a.id, slot));
          row.append(b);
        }
        return row;
      }),
    );
  }
  for (const t of root.querySelectorAll('[data-set]')) t.addEventListener('click', () => ((keySet = t.dataset.set), d.play('tick'), fillKeys()));
  d.$('pvp-kreset').addEventListener('click', () => {
    resetKeys(keySet);
    d.play('pick');
    say(`${keySet === 'kb1' ? 'Left' : 'Right'} side back to its default keys.`);
    fillKeys();
  });
  const say = (t) => (d.$('pvp-kmsg').textContent = t);
  const ACTION_NAME = Object.fromEntries(LOCAL_ACTIONS.map((a) => [a.id, a.name]));
  function startCapture(b, action, slot) {
    stopCapture();
    d.play('tick');
    b.classList.add('listening');
    b.scrollIntoView({ block: 'nearest' });
    b.innerHTML = '<span>Press a key</span>';
    say(`Press the new key for ${ACTION_NAME[action].toLowerCase()}. Esc cancels, Backspace clears it.`);
    capture = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      const code = e.code;
      stopCapture();
      if (code === 'Escape') return say(''), fillKeys(), focusCap(action, slot);
      if (code === 'Backspace' || code === 'Delete') {
        if (slot === 0 && !keysOf(keySet)[action][1]) say('Every action keeps at least one key.');
        else (clearKey(keySet, action, slot), say(`${ACTION_NAME[action]}: key cleared.`));
      } else if (RESERVED.has(code)) say(`${keyName(code)} is kept for the game's menus. Pick another key.`);
      else {
        const took = bindKey(keySet, action, slot, code);
        d.play('pick');
        say(took ? `${keyName(code)} now does ${ACTION_NAME[action].toLowerCase()}. It was ${took.set === keySet ? '' : `the ${took.set === 'kb1' ? 'left' : 'right'} side's `}${ACTION_NAME[took.action].toLowerCase()}, so that's cleared.` : `${keyName(code)} now does ${ACTION_NAME[action].toLowerCase()}.`);
      }
      fillKeys();
      focusCap(action, slot);
    };
    addEventListener('keydown', capture, true);
  }
  const focusCap = (action, slot) => d.$('pvp-krows').querySelector(`[data-action='${action}'][data-slot='${slot}']`)?.focus({ focusVisible: true });
  function stopCapture() {
    if (!capture) return;
    removeEventListener('keydown', capture, true);
    capture = null;
  }

  // ---------- Online ----------
  function fillOnline() {
    for (const b of root.querySelectorAll('[data-pub]')) {
      const on = (b.dataset.pub === '1') === pub;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    }
    d.$('pvp-pub-help').textContent = pub ? 'Shows in Open rooms, so anyone can join. You can still send the code.' : 'Hidden from the list. Only people you send the code to can join.';
  }
  for (const b of root.querySelectorAll('[data-pub]')) b.addEventListener('click', () => ((pub = b.dataset.pub === '1'), d.play('tick'), fillOnline()));
  d.$('create').addEventListener('click', () => {
    d.play('pick');
    location.search = new URLSearchParams({ room: d.randomRoom(), ...(pub && { pub: '1' }) }).toString();
  });
  d.$('join').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = d.$('join-code').value.trim().toUpperCase();
    if (/^[A-Z2-9]{5}$/.test(code)) location.search = `room=${code}`;
    else d.$('join-error').textContent = 'Room codes are 5 letters or numbers (no 0, 1, I or O).';
  });
  d.$('join-code').addEventListener('input', () => (d.$('join-error').textContent = ''));
  d.$('pvp-refresh').addEventListener('click', () => (d.play('tick'), listRooms()));

  let listing = false;
  async function listRooms() {
    if (listing) return;
    listing = true;
    const box = d.$('pvp-rooms');
    box.setAttribute('aria-busy', 'true');
    let rooms = null;
    try {
      const r = await fetch(`${d.server}/rooms`, { cache: 'no-store' });
      if (r.ok) rooms = await r.json();
    } catch {}
    listing = false;
    box.removeAttribute('aria-busy');
    d.$('pvp-list-at').textContent = rooms ? `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : '';
    if (!rooms) return box.replaceChildren(empty('Can’t reach the game server right now.', 'Try Refresh in a moment, or join with a code.'));
    if (!rooms.length) return box.replaceChildren(empty('No open rooms right now.', 'Make a public room and it shows here for everyone.'));
    box.replaceChildren(...rooms.map(row));
  }
  function empty(a, b) {
    const li = document.createElement('li');
    li.className = 'pvp-empty';
    li.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="12" width="32" height="26" rx="4" /><path d="M8 20h32M16 29h16" /></svg><b></b><span></span>`;
    li.querySelector('b').textContent = a;
    li.querySelector('span').textContent = b;
    return li;
  }
  function row(r) {
    const li = document.createElement('li');
    li.className = 'pvp-room-row';
    const full = r.n >= 4;
    const map = r.map === null || r.map === undefined ? 'Random' : d.MAPS[r.map]?.name ?? 'Random';
    li.innerHTML = `<span class="pvp-host"><b></b><small>${r.pk ? 'Picking heroes' : 'Fighting · join next round'}</small></span><span class="pvp-rmap"></span><span class="pvp-seats" aria-label="${r.n} of 4 players">${[0, 1, 2, 3].map((i) => `<i class="${i < r.n ? 'in' : ''}"></i>`).join('')}<b>${r.n}/4</b></span>`;
    li.querySelector('.pvp-host b').textContent = r.host;
    li.querySelector('.pvp-rmap').textContent = map;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `key key-small${full ? '' : ' key-gold'}`;
    b.textContent = full ? 'Full' : 'Join';
    b.disabled = full;
    b.setAttribute('aria-label', full ? `${r.host}'s room is full` : `Join ${r.host}'s room`);
    b.addEventListener('click', () => (location.search = `room=${r.code}`));
    li.append(b);
    return li;
  }

  return {
    // Opening PvP always starts at the choice, unless the link says which (`?pvp=local` from the hero select's X).
    open(to = 'choose') {
      go(to, true);
    },
    close() {
      stopCapture();
      clearInterval(listTimer);
    },
  };
}
