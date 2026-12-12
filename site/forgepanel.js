// Vador's forge (Nov 22, Adrian: the blacksmith's in Larchfall, the first of several; levels cost coins, 50 then 100, 150, 200, every gear
// the same; all five levels at every blacksmith; only the gear you've unlocked. Same day, later: pick what to upgrade first, and only then
// see its numbers and the rest; "add all you can add"). Plain DOM over the frozen room, the arena plaques' skin (style.css `.fg-`).
// Two screens on one plaque:
//   the rack: every piece you carry hung on Vador's wall, its level in studs, nothing else. Arrows or WASD pick, J chooses, K leaves.
//   the anvil: the chosen piece on the anvil (left); its name, what it does, the level track I-V, a bar for each number with the level
//     you're looking at ghosted in and the change, the bill (cost, what you have, what's left). Left/right look at the levels ahead
//     (Adrian, later: not the next piece), J asks to forge the next level, a confirm box (J forges, K backs out), K back to the rack.
// Adrian, later: up/down/left/right, J and K only; the keys for the screen you're on shown top left; on a controller ✕ is J and ○ is K
// (the panel reads the controller itself: the D-pad or left stick moves; the hints switch to ✕/○ once it's touched).
// A level: the coins fly from the purse to the anvil, the piece heats, three blows with sparks, the quench, the new level stamped, the
// numbers turn over, what changed listed on the stage. Every look, line, timing and sound mine, unseen.
import { SNIPER, TUNE } from './sim.js';
import { ROWS } from './levels.js';
import { GEAR, gearIcon } from './gear.js';
import { FORGE_COST, forgeCost, forgeGear, levelIn } from './campaign.js';
import { play } from './audio.js';

// Dec 8 (Adrian): Vador keeps three lines, the greeting and the two that say why nothing happens.
const LINES = {
  hello: 'Sit. Show me what you carry.',
  max: 'Nothing left to teach that one.',
  poor: 'Steel costs coin. Come back with more.',
};
// Dec 11: other smiths use the same panel (Lantern Row's swordsmith): their title, their lines, and levels they forge free (`free`, a
// count; the caller's buy pays nothing for those). Vador's when nothing's given.
let opts = {};
const line = (k) => opts.lines?.[k] ?? LINES[k];
const costOf = (h) => {
  const c = forgeCost(save, h);
  return c !== null && opts.free > 0 ? 0 : c;
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const COLS = 5;
// When each part of a level plays, in ms from the press.
const T = { fly: 0, heat: 420, blows: [860, 1230, 1600], quench: 2000, stamp: 2450, free: 3100 };

const COIN = '<svg class="fg-coin" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.6"/><circle cx="10" cy="10" r="5.6"/><path d="M8 7.2h4M8 12.8h4M10 7.2v5.6"/></svg>';
const ANVIL = `<svg class="fg-anvil" viewBox="0 0 200 120" aria-hidden="true">
  <path class="fg-stump" d="M68 76h64l7 44H61z"/><path class="fg-ring" d="M64 90h72M66 104h68"/><path class="fg-band" d="M63 84h74v5H63z"/>
  <path class="fg-iron" d="M14 22h126c18 0 38 4 52 12-14 6-30 9-46 10l-10 4v18l12 8v8H52v-8l12-8V48l-14-4C34 42 22 34 14 22z"/>
  <path class="fg-side" d="M64 48h76v18H64z"/><path class="fg-face" d="M18 22h122c16 0 32 3 46 9"/><rect class="fg-hole" x="118" y="24" width="6" height="5"/>
</svg>`;
const HAMMER = '<svg class="fg-hammer" viewBox="0 0 160 60" aria-hidden="true"><rect class="fg-haft" x="34" y="25" width="122" height="10" rx="4"/><rect class="fg-head" x="4" y="8" width="38" height="44" rx="4"/><path class="fg-shine" d="M8 12h30"/></svg>';
// Tongs, a hammer and a horseshoe hanging over the stage, in silhouette against the forge's glow.
const WALL = `<svg class="fg-wall" viewBox="0 0 300 80" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  <path d="M0 6h300" class="fg-rail"/><path d="M40 6l-5 56M40 6l5 56M35 62l3 8M45 62l-3 8"/><path d="M92 6v40"/><rect x="82" y="44" width="20" height="9" rx="2"/>
  <path d="M214 6v34M200 46a14 14 0 1 1 28 0" class="fg-shoe"/><path d="M262 6l-4 48M262 6l4 48M258 54l2 7M266 54l-2 7"/></svg>`;

let root = null;
let save = null;
let buy = null;
let done = null;
let pick = 0;
let view = 'rack';
// The level you're looking at on the anvil (left/right), from the next one up to V.
let peek = 1;
// 'keys' or 'pad': which glyphs the hints show.
let glyphs = 'keys';
let busy = false;
let timers = [];
const $ = (sel) => root.querySelector(sel);
const $$ = (sel) => [...root.querySelectorAll(sel)];

function build() {
  root = document.createElement('div');
  root.id = 'forge';
  root.hidden = true;
  root.innerHTML = `<div class="fg-plaque" role="dialog" aria-label="Vador’s forge">
    <header class="fg-head"><div class="fg-keys"></div><h2 class="fg-title">Vador’s Forge</h2><div class="fg-purse"><small>Your coins</small>${COIN}<span class="fg-coins">0</span></div><button class="ink-x in-row fg-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <section class="fg-rack-screen">
      <p class="fg-say"><b>Vador</b><span class="fg-line"></span></p>
      <div class="fg-rack" role="listbox" aria-label="What you carry"></div>
      <div class="fg-actions"><button class="key key-gold fg-choose" type="button">Choose</button></div>
    </section>
    <section class="fg-anvil-screen" hidden>
      <div class="fg-stage">
        ${WALL}
        <p class="fg-say"><b>Vador</b><span class="fg-line"></span></p>
        <div class="fg-bench">
          <div class="fg-heat"></div>
          ${ANVIL}
          <div class="fg-piece"></div>
          <div class="fg-swing">${HAMMER}</div>
          <div class="fg-fx"></div>
          <div class="fg-stamp"></div>
        </div>
        <div class="fg-result" hidden></div>
        <svg class="fg-coals" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26C30 10 60 14 90 8s70 4 100-2 70 8 110 4v16z"/><g>${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${8 + i * 13.4}" cy="${14 + (i % 3) * 3}" rx="${5 + (i % 4)}" ry="2.6"/>`).join('')}</g></svg>
      </div>
      <div class="fg-info">
        <div class="fg-nameplate">
          <div class="fg-names"><small class="fg-gearname"></small><h3 class="fg-skill"></h3><small class="fg-who"></small></div>
        </div>
        <p class="fg-what"></p>
        <div class="fg-trackrow"><button class="fg-step fg-peekprev" type="button" aria-label="Lower level">‹</button><div class="fg-track"></div><button class="fg-step fg-peeknext" type="button" aria-label="Higher level">›</button></div>
        <p class="fg-peekline"></p>
        <div class="fg-bars"></div>
        <div class="fg-ladder"><table><thead></thead><tbody></tbody></table></div>
        <div class="fg-bill"></div>
        <div class="fg-actions"><button class="key key-small has-k fg-back" type="button">Back</button><button class="key key-gold fg-buy" type="button"></button></div>
      </div>
    </section>
    <div class="fg-confirm" hidden><div class="fg-ask" role="alertdialog" aria-label="Forge it?"><span class="fg-askicon"></span><h4></h4><p></p><div class="fg-actions"><button class="key key-small has-k fg-no" type="button">Back</button><button class="key key-gold fg-yes" type="button">Forge</button></div></div></div>
  </div>`;
  document.body.append(root);
  // The X closes it from any screen (Dec 12, every modal has one); Back on the anvil and the ask stays a step back.
  $('.fg-x').addEventListener('click', close);
  $('.fg-choose').addEventListener('click', choose);
  $('.fg-back').addEventListener('click', back);
  $('.fg-buy').addEventListener('click', ask);
  $('.fg-yes').addEventListener('click', confirmForge);
  $('.fg-no').addEventListener('click', cancelAsk);
  $('.fg-peekprev').addEventListener('click', () => peekMove(-1));
  $('.fg-peeknext').addEventListener('click', () => peekMove(1));
  $('.fg-rack').addEventListener('click', (e) => {
    const card = e.target.closest('.fg-card');
    if (!card || busy) return;
    const i = +card.dataset.i;
    if (i === pick) return choose();
    pick = i;
    play('browse');
    fillRack();
  });
}

const list = () => forgeGear(save);
const rowOf = (h) => ROWS.find((r) => r[0] === h);
const studs = (lv) => Array.from({ length: 5 }, (_, i) => `<i class="fg-stud${i < lv ? ' on' : ''}"></i>`).join('');
// A number as it reads: the label without its unit, the unit after the value. Cooldowns get better as they fall.
function stat(key, label) {
  const m = label.match(/^(.*) \((s|px)\)$/);
  return { name: m ? m[1] : label, unit: m ? ` ${m[2]}` : '', down: key === 'cd' };
}
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
function say(text) {
  for (const el of $$('.fg-line')) {
    el.textContent = text;
    el.classList.remove('fg-said');
    void el.offsetWidth;
    el.classList.add('fg-said');
  }
}
function once(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// ---------- The rack ----------
function fillRack() {
  const gear = list();
  pick = Math.max(0, Math.min(pick, gear.length - 1));
  $('.fg-coins').textContent = save.coins;
  $('.fg-rack').innerHTML = gear
    .map((h, i) => {
      const lv = levelIn(save, h);
      // Ink (Dec 10, the mockup's): the piece's own name; whose it was waits for the anvil (and never says Sniper).
      return `<div class="fg-card${i === pick ? ' on' : ''}${lv === 5 ? ' fg-maxed' : ''}" data-i="${i}" role="option" aria-selected="${i === pick}"><i class="fg-hook"></i><span class="fg-icon">${gearIcon(h)}</span><b>${GEAR[h][1]}</b><span class="fg-studs">${studs(lv)}</span><small class="fg-cardlv">Level ${ROMAN[lv - 1]}</small>${lv === 5 ? '<span class="fg-tag">Mastered</span>' : ''}</div>`;
    })
    .join('');
}
function showRack() {
  view = 'rack';
  hints();
  $('.fg-anvil-screen').hidden = true;
  $('.fg-rack-screen').hidden = false;
  once($('.fg-rack-screen'), 'fg-enter');
  fillRack();
}
function choose() {
  if (busy) return;
  play('equip');
  view = 'anvil';
  $('.fg-rack-screen').hidden = true;
  $('.fg-anvil-screen').hidden = false;
  once($('.fg-anvil-screen'), 'fg-enter');
  $('.fg-result').hidden = true;
  const h = list()[pick];
  peek = Math.min(5, levelIn(save, h) + 1);
  fillAnvil();
  hints();
  once($('.fg-piece'), 'fg-laid');
  say(levelIn(save, h) === 5 ? line('max') : line('hello'));
}
function back() {
  if (busy) return;
  play('browse');
  showRack();
}
// Left/right on the anvil: look at the levels ahead (the next one up to V). Nothing to look at once it's mastered.
function peekMove(d) {
  const lv = levelIn(save, list()[pick]);
  if (busy || lv === 5) return;
  const to = Math.max(lv + 1, Math.min(5, peek + d));
  if (to === peek) return;
  peek = to;
  play('browse');
  fillAnvil();
}

// ---------- The anvil ----------
function fillAnvil() {
  const h = list()[pick];
  const [, who, skill, keys] = rowOf(h);
  const [, gearName, , , roles, what] = GEAR[h];
  const lv = levelIn(save, h);
  const next = lv < 5 ? lv + 1 : null;
  peek = next ? Math.max(next, Math.min(5, peek)) : lv;
  const view2 = next ? peek : null;
  $('.fg-coins').textContent = save.coins;
  $('.fg-piece').innerHTML = gearIcon(h);
  $('.fg-gearname').textContent = gearName;
  $('.fg-skill').textContent = skill;
  // Never "Sniper" on screen (Adrian, Dec 9): the rifle is Parker's.
  $('.fg-who').textContent = `${h === SNIPER ? 'Parker’s own' : who} · ${roles.join(' · ')}`;
  $('.fg-what').textContent = what;
  $('.fg-track').innerHTML = ROMAN.map((r, i) => `<span class="fg-lv${i < lv ? ' on' : ''}${view2 && i === view2 - 1 ? ' fg-nextlv' : view2 && i >= lv && i < view2 ? ' fg-ahead' : ''}">${r}</span>`).join('<i></i>');
  $('.fg-peekprev').disabled = !next || peek <= next;
  $('.fg-peeknext').disabled = !next || peek >= 5;
  // What it takes from here to the level you're looking at.
  let total = 0;
  for (let k = lv; k < (view2 ?? lv); k++) total += FORGE_COST[k - 1];
  $('.fg-peekline').innerHTML = !next ? 'Every level forged.' : view2 === next ? `Next: Level ${ROMAN[next - 1]}` : `Level ${ROMAN[view2 - 1]}: ${view2 - lv} levels from here, ${COIN}${total} in all`;
  $('.fg-bars').innerHTML = `<div class="fg-bar fg-barhead"><span>Stat</span><span>Levels</span><span>${view2 ? `Now › Level ${ROMAN[view2 - 1]}` : 'Now'}</span><span>${view2 ? 'Change' : ''}</span></div>` + Object.entries(keys)
    .map(([key, label]) => {
      const { name, unit, down } = stat(key, label);
      const vals = TUNE[h][key];
      const now = vals[lv - 1];
      const to = view2 ? vals[view2 - 1] : null;
      const diff = to === null ? 0 : to - now;
      const better = down ? diff < 0 : diff > 0;
      const segs = Array.from({ length: 5 }, (_, i) => `<i class="${i < lv ? 'on' : view2 && i < view2 ? 'ghost' : ''}"></i>`).join('');
      const change = to === null ? '' : diff === 0 ? '<span class="fg-same">same</span>' : `<span class="fg-diff${better ? '' : ' worse'}">${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff))}${unit}</span>`;
      return `<div class="fg-bar" data-k="${key}"><span class="fg-bname">${name}</span><span class="fg-segs">${segs}</span><span class="fg-val"><b class="fg-now">${fmt(now)}${unit}</b>${to === null ? '' : `<i>›</i><b class="fg-to">${fmt(to)}${unit}</b>`}</span>${change}</div>`;
    })
    .join('');
  // Every level's numbers side by side: what you have lit, the next one marked.
  const col = (i) => (i + 1 === lv ? ' class="cur"' : i + 1 === view2 ? ' class="nx"' : i < lv ? ' class="on"' : '');
  $('.fg-ladder thead').innerHTML = `<tr><th>Every level</th>${ROMAN.map((r, i) => `<th${col(i)}>${r}</th>`).join('')}</tr>`;
  $('.fg-ladder tbody').innerHTML = Object.entries(keys)
    .map(([key, label]) => {
      const { name, unit } = stat(key, label);
      return `<tr><th>${name}</th>${TUNE[h][key].map((v, i) => `<td${col(i)}>${fmt(v)}${unit.trim() ? `<small>${unit.trim()}</small>` : ''}</td>`).join('')}</tr>`;
    })
    .join('');
  const cost = costOf(h);
  const bill = $('.fg-bill');
  const btn = $('.fg-buy');
  if (cost === null) {
    bill.innerHTML = '<span class="fg-mastered">Mastered</span><span>Every level forged.</span>';
    btn.textContent = 'Mastered';
    btn.disabled = true;
    btn.classList.remove('fg-short');
    return;
  }
  const short = save.coins < cost;
  bill.innerHTML = `<span><small>Cost of Level ${ROMAN[next - 1]}</small>${COIN}<b>${cost}</b></span><span><small>Your coins</small>${COIN}<b>${save.coins}</b></span><span class="${short ? 'fg-need' : ''}"><small>${short ? 'You need' : 'Left after'}</small>${COIN}<b>${short ? cost - save.coins : save.coins - cost}</b>${short ? '<small>more</small>' : ''}</span>`;
  btn.innerHTML = `Forge ${ROMAN[next - 1]}`;
  btn.disabled = false;
  btn.classList.toggle('fg-short', short);
}

// Little things flying out of the strike point: n spans with random paths, gone when their animation ends.
function burst(kind, n, spread) {
  const fx = $('.fg-fx');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = kind;
    const a = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const d = 40 + Math.random() * 110;
    s.style.setProperty('--dx', `${(Math.cos(a) * d).toFixed(1)}px`);
    s.style.setProperty('--dy', `${(Math.sin(a) * d).toFixed(1)}px`);
    s.style.setProperty('--d', `${(380 + Math.random() * 420) | 0}ms`);
    s.style.setProperty('--x', `${((Math.random() - 0.5) * 30).toFixed(1)}px`);
    s.addEventListener('animationend', () => s.remove());
    fx.append(s);
  }
}
// The coins, off the purse and onto the anvil.
function fly(n) {
  const from = $('.fg-purse .fg-coin').getBoundingClientRect();
  const to = $('.fg-piece').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'fg-flycoin';
    c.innerHTML = COIN;
    c.style.left = `${from.left}px`;
    c.style.top = `${from.top}px`;
    c.style.setProperty('--fx', `${(to.left + to.width * (0.3 + i * 0.2) - from.left).toFixed(0)}px`);
    c.style.setProperty('--fy', `${(to.top + to.height * 0.6 - from.top).toFixed(0)}px`);
    c.style.animationDelay = `${i * 70}ms`;
    c.addEventListener('animationend', () => c.remove());
    root.append(c);
  }
}
function roll(el, a, b, ms, unit) {
  const t0 = performance.now();
  const dec = Number.isInteger(a) && Number.isInteger(b) ? 0 : 1;
  const tick = (now) => {
    const u = Math.min(1, (now - t0) / ms);
    el.textContent = `${(a + (b - a) * (1 - (1 - u) ** 3)).toFixed(dec)}${unit}`;
    if (u < 1 && !root.hidden) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// J on the anvil: a box asking first (Adrian, later). Short of coins or mastered, Vador says so instead.
function ask() {
  if (busy || root.hidden || view !== 'anvil') return;
  const h = list()[pick];
  const cost = costOf(h);
  if (cost === null) return say(line('max'));
  if (save.coins < cost) {
    play('block');
    once($('.fg-purse'), 'fg-shake');
    once($('.fg-bill .fg-need') ?? $('.fg-bill'), 'fg-shake');
    return say(line('poor'));
  }
  const lv = levelIn(save, h);
  $('.fg-askicon').innerHTML = gearIcon(h);
  $('.fg-ask h4').textContent = `Forge ${rowOf(h)[2]} to Level ${ROMAN[lv]}?`;
  $('.fg-ask p').innerHTML = `<small>Cost</small>${COIN}<b>${cost}</b><small>coins</small>`;
  view = 'confirm';
  $('.fg-confirm').hidden = false;
  once($('.fg-ask'), 'fg-enter');
  play('pick');
  hints();
}
function cancelAsk() {
  if (view !== 'confirm') return;
  view = 'anvil';
  $('.fg-confirm').hidden = true;
  play('browse');
  hints();
}
function confirmForge() {
  if (view !== 'confirm') return;
  view = 'anvil';
  $('.fg-confirm').hidden = true;
  hints();
  strike();
}
function strike() {
  if (busy || root.hidden || view !== 'anvil') return;
  const h = list()[pick];
  const cost = costOf(h);
  if (cost === null) return say(line('max'));
  if (save.coins < cost) {
    play('block');
    once($('.fg-purse'), 'fg-shake');
    once($('.fg-bill .fg-need') ?? $('.fg-bill'), 'fg-shake');
    return say(line('poor'));
  }
  const was = save;
  const next = buy(h, cost === 0);
  if (!next) return;
  if (cost === 0) opts.free--;
  save = next;
  busy = true;
  root.classList.add('fg-busy');
  $('.fg-result').hidden = true;
  const bench = $('.fg-bench');
  const old = levelIn(was, h);
  const lv = levelIn(save, h);
  const at = (ms, fn) => timers.push(setTimeout(() => !root.hidden && fn(), ms));
  play('coinslap');
  fly(3);
  roll($('.fg-coins'), was.coins, save.coins, 650, '');
  once($('.fg-purse'), 'fg-pay');
  at(T.heat, () => {
    bench.classList.add('fg-hot');
    play('flame');
  });
  // Each blow: the hammer up (260 ms), then down, landing 90 ms into the swing, on the sound and the sparks.
  T.blows.forEach((ms, i) => {
    at(ms - 350, () => {
      bench.classList.remove('fg-blow');
      once(bench, 'fg-raise');
    });
    at(ms - 90, () => {
      bench.classList.remove('fg-raise');
      once(bench, 'fg-blow');
    });
    at(ms, () => {
      play('anvil');
      burst('fg-spark', 16 + i * 5, 2.6);
      once($('.fg-stage'), 'fg-jolt');
    });
  });
  at(T.quench, () => {
    bench.classList.remove('fg-hot', 'fg-blow', 'fg-raise');
    play('steam');
    burst('fg-puff', 8, 1.3);
  });
  at(T.stamp, () => {
    play('ding');
    peek = Math.min(5, lv + 1);
    const st = $('.fg-stamp');
    st.textContent = `Level ${ROMAN[lv - 1]}`;
    once(st, 'fg-stamped');
    fillAnvil();
    // The numbers turn over, the new segment sets, the track's plate lights.
    const changed = [];
    const keys = rowOf(h)[3];
    for (const [key, label] of Object.entries(keys)) {
      const { name, unit } = stat(key, label);
      const a = TUNE[h][key][old - 1];
      const b = TUNE[h][key][lv - 1];
      const row = root.querySelector(`.fg-bar[data-k="${key}"]`);
      if (!row) continue;
      once(row.querySelectorAll('.fg-segs i')[lv - 1], 'fg-set');
      if (a !== b) {
        roll(row.querySelector('.fg-now'), a, b, 700, unit);
        once(row, 'fg-bumped');
        changed.push(`<li><span>${name}</span><b>${fmt(a)}${unit}</b><i>›</i><b class="fg-to">${fmt(b)}${unit}</b></li>`);
      }
    }
    once($$('.fg-track .fg-lv')[lv - 1], 'fg-set');
    const res = $('.fg-result');
    res.innerHTML = `<h4>${rowOf(h)[2]} · Level ${ROMAN[lv - 1]}</h4><ul>${changed.join('')}</ul>`;
    res.hidden = false;
    once(res, 'fg-shown');
  });
  at(T.free, () => {
    busy = false;
    root.classList.remove('fg-busy');
  });
}

function moveRack(dx, dy) {
  const n = list().length;
  if (busy || n < 2) return;
  let i = pick + dx + dy * COLS;
  if (dy) i = i < 0 || i >= n ? pick : i;
  pick = (i + n) % n;
  play('browse');
  fillRack();
}
// One input, from the keys or the controller: up, down, left, right, go (J / ✕), back (K / ○).
function act(a) {
  if (view === 'rack') {
    if (a === 'left') moveRack(-1, 0);
    else if (a === 'right') moveRack(1, 0);
    else if (a === 'up') moveRack(0, -1);
    else if (a === 'down') moveRack(0, 1);
    else if (a === 'go') choose();
    else if (a === 'back') close();
  } else if (view === 'confirm') {
    if (a === 'go') confirmForge();
    else if (a === 'back') cancelAsk();
  } else {
    if (a === 'left') peekMove(-1);
    else if (a === 'right') peekMove(1);
    else if (a === 'go') ask();
    else if (a === 'back') back();
  }
}
const KEYMAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyJ: 'go', KeyX: 'go', Enter: 'go', Space: 'go', KeyK: 'back', KeyC: 'back', Escape: 'back' };
function onKey(e) {
  if (root.hidden) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.repeat || !KEYMAP[e.code]) return;
  setGlyphs('keys');
  act(KEYMAP[e.code]);
}
// The controller, read every frame while the panel is open: ✕ (button 0) is J, ○ (button 1) is K, the D-pad or left stick moves.
let padRaf = 0;
let padHeld = {};
function padState() {
  for (const p of navigator.getGamepads?.() ?? []) {
    if (!p) continue;
    const b = (i) => !!p.buttons[i]?.pressed;
    const [ax = 0, ay = 0] = p.axes;
    return { go: b(0), back: b(1), up: b(12) || ay < -0.6, down: b(13) || ay > 0.6, left: b(14) || ax < -0.6, right: b(15) || ax > 0.6 };
  }
  return null;
}
function padPoll() {
  padRaf = 0;
  if (!root || root.hidden) return;
  const st = padState();
  if (st) {
    for (const [a, on] of Object.entries(st)) {
      if (on && !padHeld[a]) {
        setGlyphs('pad');
        act(a);
      }
    }
    padHeld = st;
  }
  padRaf = requestAnimationFrame(padPoll);
}
// The keys for the screen you're on, top left: J and K, or ✕ and ○ on a controller.
const CAP = (k) => `<kbd class="fg-cap">${k}</kbd>`;
// Arrows and the D-pad as shapes (Sora has no arrow glyphs).
const ARROW = { up: 0, right: 90, down: 180, left: 270 };
const arrow = (d) => CAP(`<svg viewBox="0 0 10 10" aria-label="${d}"><path d="M5 1.5 9 7.5H1z" transform="rotate(${ARROW[d]} 5 5)"/></svg>`);
const DPAD = CAP('<svg viewBox="0 0 12 12" aria-label="D-pad"><path d="M4.4 0.6h3.2v3.8h3.8v3.2H7.6v3.8H4.4V7.6H0.6V4.4h3.8z"/></svg>');
function hints() {
  if (!root) return;
  const pad = glyphs === 'pad';
  const go = CAP(pad ? '✕' : 'J');
  const no = CAP(pad ? '○' : 'K');
  const moveAll = pad ? DPAD : arrow('up') + arrow('down') + arrow('left') + arrow('right');
  const lr = pad ? DPAD : arrow('left') + arrow('right');
  const rows = view === 'rack' ? [[moveAll, 'Move'], [go, 'Choose'], [no, 'Leave']] : view === 'confirm' ? [[go, 'Confirm'], [no, 'Back']] : [[lr, 'Levels'], [go, 'Forge'], [no, 'Back']];
  $('.fg-keys').innerHTML = rows.map(([k, w]) => `<span>${k}<em>${w}</em></span>`).join('');
}
function setGlyphs(g) {
  if (glyphs === g) return;
  glyphs = g;
  root.classList.toggle('fg-pad', g === 'pad');
  hints();
}
function close() {
  if (!root || root.hidden || busy) return;
  root.hidden = true;
  removeEventListener('keydown', onKey, true);
  timers.forEach(clearTimeout);
  timers = [];
  if (padRaf) cancelAnimationFrame(padRaf);
  padRaf = 0;
  $('.fg-confirm').hidden = true;
  const f = done;
  done = null;
  f?.();
}

// state: the campaign save; onBuy(hero): pays for one level and returns the new save (or null); onClose: back to the room.
export function openForgePanel(state, onBuy, onClose, o = {}) {
  if (!root) build();
  opts = { ...o };
  $('.fg-title').textContent = opts.title ?? 'Vador’s Forge';
  save = state;
  buy = onBuy;
  done = onClose;
  busy = false;
  root.classList.remove('fg-busy');
  $('.fg-bench').classList.remove('fg-hot', 'fg-blow', 'fg-raise');
  $('.fg-fx').textContent = '';
  showRack();
  say(line('hello'));
  $('.fg-confirm').hidden = true;
  root.hidden = false;
  once(root, 'fg-in');
  addEventListener('keydown', onKey, true);
  // Whatever's held on the controller as it opens doesn't count as a press.
  padHeld = padState() ?? {};
  if (!padRaf) padRaf = requestAnimationFrame(padPoll);
}
