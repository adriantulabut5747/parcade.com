// Same screen's hero select and match card (Dec 13, Adrian: "like Tekken hero choosing ... players can choose anything anywhere,
// numberings and colourings for each player, hovering has a subtle aura, red for player 1, blue for 2, green, yellow"; his pick
// "Tekken sides"). Every device polls on its own (local.js): its shoot key takes the lowest free seat, then it walks its own cursor on
// the heroes, shoot picks, then its L gear inside its own card, shoot again is ready; skill 1 steps back. Bots fill the last seats.
// When every person is ready, three seconds and the fight starts. Layout and words mine, from his picks.
import { runBackRoom } from './backroom.js';
import { DEVICE_NAMES, deviceName, keyName, keysOf, navOf, padPause, padsIn, resetNav } from './local.js';
import { padOn } from './pad.js';
import { botHero } from './localroom.js';
import { setupLine } from './pvphub.js';
import { secondOf } from './sim.js';

const COLS = 7;
const COUNTDOWN = 3000;
const TINT = ['#ff5a4d', '#4da3ff', '#5ad16a', '#ffc94d'];

// A seated player's card, here and in the online room (client.js `drawOther`): who, their hero on the stage, K's gear and L's.
export function seatMarkup({ HEROES, GEAR, gearIcon }, { n, dev, state, ready, hero, gear, picking = false, does = '' }) {
  const H = HEROES[hero];
  const lGear = gear === null ? null : GEAR[gear];
  return `<header class="lp-head"><b class="lp-pn">P${n}</b><span class="lp-dev">${dev}</span><span class="lp-state">${state}</span></header>
      <div class="lp-stage"><canvas class="lp-art"></canvas>${ready ? '<span class="lp-stamp">Ready</span>' : ''}</div>
      <div class="lp-words">${H.title ? `<small class="lp-sub">${H.title}</small>` : ''}<h2 class="lp-name${/[KV]/.test(H.name) ? ' ink-kv' : ''}">${H.name}</h2></div>
      <div class="lp-kit">
        <div class="lp-slot"><span class="lp-key">K</span><span class="lp-ico">${gearIcon(hero)}</span><span class="lp-slot-words"><small>Skill 1 · their own</small><b>${GEAR[hero]?.[2] ?? H.skill}</b></span></div>
        <div class="lp-slot${picking ? ' picking' : ''}${lGear ? '' : ' empty'}"><span class="lp-key">L</span><span class="lp-ico">${lGear ? gearIcon(gear) : ''}</span><span class="lp-slot-words"><small>Skill 2 · their own</small><b>${lGear ? lGear[2] : 'Pick a hero first'}</b></span>${picking ? '<span class="lp-arrows" aria-hidden="true"><i>◀</i><i>▶</i></span>' : ''}</div>
      </div>
      ${does ? `<p class="lp-does">${does}</p>` : ''}`;
}
// A seat whose hero isn't known: a bot, or an online player still choosing.
export const unknownMarkup = ({ n, dev, state, name, line }) =>
  `<header class="lp-head"><b class="lp-pn">P${n}</b><span class="lp-dev">${dev}</span><span class="lp-state">${state}</span></header><div class="lp-stage lp-unknown"><b>?</b></div><div class="lp-words"><h2 class="lp-name">${name}</h2><p class="lp-sub">${line}</p></div>`;
// Drawn at the stage's own size on screen, so the hero is sharp and never spills over the words.
export function seatArt(el, hero, tint, { portrait, gunFor }) {
  const art = el.querySelector('.lp-art');
  const r = art.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio || 1);
  art.width = Math.max(1, Math.round(r.width * dpr));
  art.height = Math.max(1, Math.round(r.height * dpr));
  portrait(art.getContext('2d'), hero, tint, 0, gunFor(hero));
}

// d: { $, cfg, HEROES, ROSTER, HERO_COUNT, GEAR, gearIcon, portrait, gunFor, MAPS, LEVELS, play, onStart(seats), screen(),
//      menuOpen(), toggleMenu(), room, nameOf(id), leave() }
export function createLocalPick(d) {
  const root = d.$('lpick');
  const back = runBackRoom(root.querySelector('.lpick-room'));
  const grid = d.$('lpick-grid');
  // seats[i]: null, a person { dev, phase: 'hero' | 'gear' | 'ready', cur, hero, g }, or a bot { bot: true }.
  const seats = [null, null, null, null];
  let goAt = 0;
  let sig = '';

  d.$('lpick-rules').textContent = setupLine(d.cfg, d.MAPS, d.LEVELS);
  // The map under the heroes: where you'll fight, or Random's mark.
  {
    const m = d.cfg.map;
    d.$('lpick-map-name').textContent = m === null ? 'Random' : d.MAPS[m].name;
    d.$('lpick-map-text').textContent = m === null ? 'A different map every round.' : `${d.MAP_BLURB[m] ?? 'From the Campaign'}.`;
    d.$('lpick-map-any').hidden = m !== null;
    d.$('lpick-map-art').hidden = m === null;
  }
  // The thumb sizes itself from its box, so it's drawn once the screen shows.
  let thumbDrawn = false;
  function drawThumb() {
    const c = d.$('lpick-map-art');
    if (thumbDrawn || d.cfg.map === null || !c.offsetWidth) return;
    thumbDrawn = true;
    d.drawMapThumb(c, d.cfg.map);
  }

  // ---------- The heroes ----------
  const tiles = d.ROSTER.map((hero, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lp-tile';
    b.tabIndex = -1;
    b.dataset.i = i;
    b.setAttribute('aria-label', d.HEROES[hero].name);
    const c = Object.assign(document.createElement('canvas'), { width: 120, height: 120 });
    b.append(c, Object.assign(document.createElement('span'), { className: 'lp-tile-name', textContent: d.HEROES[hero].name }), Object.assign(document.createElement('span'), { className: 'lp-tags' }));
    d.portrait(c.getContext('2d'), hero, '#8f8778', 0, d.gunFor(hero));
    // A mouse click picks for P1 (or the first person seated): handy, never needed.
    b.addEventListener('click', () => {
      const s = seats.find((x) => x && !x.bot && x.phase === 'hero');
      if (!s) return;
      s.cur = i;
      choose(s);
    });
    grid.append(b);
    return b;
  });

  // Gear for L: every other hero's, in the roster's order.
  // Dec 16 (Adrian): L is the hero's own second skill, so there's only the one to look at.
  const gearsFor = (hero) => [secondOf(hero)];

  // ---------- Seats ----------
  const people = () => seats.filter((s) => s && !s.bot);
  function placeBots() {
    for (let i = 0; i < 4; i++) if (seats[i]?.bot) seats[i] = null;
    let n = Math.min(d.cfg.bots, 4 - people().length);
    for (let i = 3; i >= 0 && n > 0; i--) if (!seats[i]) (seats[i] = { bot: true }), n--;
  }
  function join(dev) {
    const i = seats.findIndex((s) => !s || s.bot);
    if (i < 0) return;
    seats[i] = { dev, phase: 'hero', cur: (i * 3) % d.ROSTER.length, hero: null, g: 0 };
    placeBots();
    d.play('pick');
  }
  function choose(s) {
    s.hero = d.ROSTER[s.cur];
    s.phase = 'gear';
    // Start on a gear the others haven't, so four people don't all land on the same one.
    s.g = (seats.indexOf(s) * 5) % gearsFor(s.hero).length;
    d.play('pick');
  }
  function step(s, nav, i) {
    if (s.phase === 'hero') {
      const n = d.ROSTER.length;
      const rows = Math.ceil(n / COLS);
      let { cur } = s;
      if (nav.left) cur = cur % COLS === 0 ? Math.min(n - 1, cur + COLS - 1) : cur - 1;
      if (nav.right) cur = cur % COLS === COLS - 1 || cur === n - 1 ? cur - (cur % COLS) : cur + 1;
      if (nav.up) cur = cur - COLS >= 0 ? cur - COLS : Math.min(n - 1, cur + COLS * (rows - 1));
      if (nav.down) cur = cur + COLS < n ? cur + COLS : cur % COLS;
      if (cur !== s.cur) (s.cur = cur), d.play('tick');
      if (nav.ok) choose(s);
      else if (nav.back) {
        seats[i] = null;
        placeBots();
        d.play('back');
      }
    } else if (s.phase === 'gear') {
      const n = gearsFor(s.hero).length;
      const dg = (nav.right || nav.down ? 1 : 0) - (nav.left || nav.up ? 1 : 0);
      if (dg) (s.g = (s.g + dg + n) % n), d.play('tick');
      if (nav.ok) (s.phase = 'ready'), d.play('equip');
      else if (nav.back) (s.phase = 'hero'), d.play('back');
    } else if (nav.back) {
      s.phase = 'gear';
      d.play('back');
    }
  }

  // ---------- Drawing (only when something changed) ----------
  const DEV_HINT = { kb1: () => keyName(keysOf('kb1').shoot.find(Boolean)), kb2: () => keyName(keysOf('kb2').shoot.find(Boolean)) };
  function seatCard(el, s, i) {
    const big = el.classList.contains('big');
    el.style.setProperty('--c', TINT[i]);
    el.dataset.state = !s ? 'empty' : s.bot ? 'bot' : s.phase;
    const pn = `<b class="lp-pn">P${i + 1}</b>`;
    if (!s) {
      el.innerHTML = `<header class="lp-head">${pn}<span class="lp-dev">Open seat</span></header><div class="lp-join"><b>Press shoot to join</b><span class="lp-join-ways"><span><kbd>${DEV_HINT.kb1()}</kbd>${DEVICE_NAMES.kb1}</span><span><kbd>${DEV_HINT.kb2()}</kbd>${DEVICE_NAMES.kb2}</span><span><i class="pvp-btn">✕</i>Controller</span></span></div>`;
      return;
    }
    if (s.bot) {
      el.innerHTML = unknownMarkup({ n: i + 1, dev: `Bot · ${d.LEVELS[d.cfg.level]?.label ?? ''}`, state: 'Ready', name: 'CPU', line: 'A random hero each match' });
      return;
    }
    const hero = s.phase === 'hero' ? d.ROSTER[s.cur] : s.hero;
    const gear = s.phase === 'hero' ? null : gearsFor(s.hero)[s.g];
    const state = { hero: 'Choosing a hero', gear: 'Skill 2', ready: 'Ready' }[s.phase];
    const picking = s.phase === 'gear';
    el.innerHTML = seatMarkup(d, { n: i + 1, dev: deviceName(s.dev), state, ready: s.phase === 'ready', hero, gear, picking, does: big && picking ? d.GEAR[gear][5] : '' });
    seatArt(el, hero, TINT[i], d);
  }
  function draw() {
    const now = performance.now();
    const left = goAt ? Math.max(0, Math.ceil((goAt - now) / 1000)) : 0;
    const key = JSON.stringify(seats) + left;
    if (key === sig) return;
    sig = key;
    for (const el of root.querySelectorAll('.lp-seat')) {
      const i = Number(el.dataset.seat);
      const k = JSON.stringify(seats[i]);
      if (el.dataset.sig === k) continue;
      el.dataset.sig = k;
      seatCard(el, seats[i], i);
    }
    tiles.forEach((t, ti) => {
      const on = seats.map((s, i) => (s && !s.bot && ((s.phase === 'hero' && s.cur === ti) || (s.phase !== 'hero' && s.hero === d.ROSTER[ti])) ? i : -1)).filter((i) => i >= 0);
      const hovering = on.filter((i) => seats[i].phase === 'hero');
      t.classList.toggle('lit', hovering.length > 0);
      t.classList.toggle('taken', on.length > hovering.length);
      t.style.setProperty('--c', TINT[hovering[hovering.length - 1] ?? on[0] ?? 0]);
      t.querySelector('.lp-tags').innerHTML = on.map((i) => `<i class="lp-tag t${i}" style="--c:${TINT[i]}">${i + 1}P</i>`).join('');
    });
    const p = people();
    const bots = seats.filter((s) => s?.bot).length;
    const status = d.$('lpick-status');
    status.classList.toggle('go', !!goAt);
    status.textContent = goAt
      ? `Fight in ${left}`
      : !p.length
        ? 'Press your shoot key to join'
        : p.length + bots < 2
          ? 'Waiting for one more player to join'
          : p.every((s) => s.phase === 'ready')
            ? ''
            : `Waiting for ${p.filter((s) => s.phase !== 'ready').map((s) => `P${seats.indexOf(s) + 1}`).join(', ')}`;
  }

  // ---------- The loop: every device, every frame, while the hero select or the match card is up ----------
  const devices = () => ['kb1', 'kb2', ...padsIn().map((p) => `pad${p.i}`)];
  let pausedPads = new Set();
  function loop(now) {
    requestAnimationFrame(loop);
    const screen = d.screen();
    if (screen === 'lpick' && d.menuOpen()) return;
    if (screen === 'lpick') pickFrame(now);
    else if (!d.$('lmatch').hidden) matchFrame(now);
    else if (screen === 'play') pauseFrame();
  }
  function pickFrame(now) {
    back.start();
    drawThumb();
    for (const dev of devices()) {
      const nav = navOf(dev, now);
      const i = seats.findIndex((s) => s?.dev === dev);
      if (i < 0) {
        if (nav.ok) join(dev);
        // Back with nobody seated leaves for PvP's setup.
        else if (nav.back && !people().length) d.leave();
      } else step(seats[i], nav, i);
    }
    const p = people();
    const all = p.length && p.length + seats.filter((s) => s?.bot).length >= 2 && p.every((s) => s.phase === 'ready');
    if (!all) goAt = 0;
    else if (!goAt) goAt = now + COUNTDOWN;
    else if (now >= goAt) return start();
    draw();
  }
  function start() {
    goAt = 0;
    const taken = people().map((s) => s.hero);
    const list = seats.flatMap((s, i) => {
      if (!s) return [];
      if (s.bot) {
        const b = botHero(taken, d.HERO_COUNT);
        taken.push(b.hero);
        return [{ id: i, dev: null, ...b }];
      }
      return [{ id: i, dev: s.dev, hero: s.hero, h2: gearsFor(s.hero)[s.g] }];
    });
    d.play('fight');
    d.onStart(list);
  }
  // Options on any controller pauses (the first one already sends Esc through pad.js).
  function pauseFrame() {
    const first = padOn() ? padsIn()[0]?.i : -1;
    for (const s of people()) {
      if (!s.dev.startsWith('pad') || Number(s.dev.slice(3)) === first) continue;
      const on = padPause(s.dev);
      if (on && !pausedPads.has(s.dev)) d.toggleMenu();
      if (on) pausedPads.add(s.dev);
      else pausedPads.delete(s.dev);
    }
  }

  // ---------- The match card ----------
  const card = d.$('lmatch');
  const keysOn = () => [d.$('lm-heroes'), d.$('lm-again')];
  function matchFrame(now) {
    for (const dev of devices()) {
      const nav = navOf(dev, now);
      const at = keysOn().indexOf(document.activeElement);
      if (nav.left || nav.right) {
        keysOn()[nav.left ? 0 : 1].focus({ focusVisible: true });
        if (at !== (nav.left ? 0 : 1)) d.play('tick');
      }
      if (nav.ok) return (keysOn()[at < 0 ? 1 : at] ?? keysOn()[1]).click();
    }
  }
  d.$('lm-again').addEventListener('click', () => {
    d.play('pick');
    card.hidden = true;
    d.room.rematch();
  });
  d.$('lm-heroes').addEventListener('click', () => {
    d.play('pick');
    card.hidden = true;
    for (const s of people()) Object.assign(s, { phase: 'hero', cur: Math.max(0, d.ROSTER.indexOf(s.hero)) });
    sig = '';
    for (const el of root.querySelectorAll('.lp-seat')) delete el.dataset.sig;
    resetNav();
    d.repick();
  });

  requestAnimationFrame(loop);
  return {
    // The deciding round's results: a moment for its KO, then the match card over them.
    matchOver(s) {
      setTimeout(() => {
        const players = [...s.p].sort((a, b) => b.wins - a.wins || b.kos - a.kos);
        const champ = d.room.champ;
        d.$('results').hidden = true;
        d.$('lm-kicker').textContent = `Match over · ${d.cfg.first === 1 ? 'one round' : `first to ${d.cfg.first}`}`;
        d.$('lm-title').textContent = `${d.nameOf(champ)} wins the match`;
        d.$('lm-title').style.setProperty('--c', TINT[champ] ?? '#fff1b8');
        d.$('lm-rows').replaceChildren(
          ...players.map((p) => {
            const li = document.createElement('li');
            li.className = `lm-row${p.id === champ ? ' champ' : ''}`;
            li.style.setProperty('--c', TINT[p.id]);
            const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 });
            d.portrait(c.getContext('2d'), p.hero, TINT[p.id], 0, d.gunFor(p.hero));
            const stars = Array.from({ length: d.cfg.first }, (_, k) => `<i class="${k < p.wins ? 'won' : ''}"></i>`).join('');
            li.innerHTML = `<b class="lp-pn">${p.bot ? `CPU` : `P${p.id + 1}`}</b><span class="lm-face"></span><span class="lm-who"><b>${d.HEROES[p.hero].name}</b><small>${p.bot ? 'Bot' : deviceName(p.dev ?? '')}</small></span><span class="lm-stars" aria-label="${p.wins} rounds won">${stars}</span><span class="lm-ko"><b>${p.kos}</b> KOs</span>`;
            li.querySelector('.lm-face').append(c);
            return li;
          }),
        );
        resetNav();
        card.hidden = false;
        d.$('lm-again').focus({ focusVisible: true });
      }, 1600);
    },
    // Seats for a fresh hero select after Change heroes.
    redraw() {
      sig = '';
    },
  };
}
