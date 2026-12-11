// Player cards (Dec 11, Adrian: "do this well, I love this one ... we can stalk other players as well"; Dec 12, his: more when you look
// at someone, "all their loadouts", a heart react you give once, forever). Your own card from your profile plate; anyone's from the
// leaderboard, your friends or a name search. The stage: them in their own clothes on the plinth, online or when last seen, "Added you".
// The head: title, name, rank and place, and the heart and broken heart with their counts. Three tabs: Overview (four numbers, where
// they are and when they last made progress, their playtime by mode, every boss with his face and their medal, the gear on, your titles),
// Collection (all their gear and its levels, what they wear by name, every piece of clothing and rune found, chests and coins) and
// Social (who added them, whom they've added, hearts, friends you share). Supabase serves it (account.js `playerCard`; schema.sql's last
// part); until that SQL is run a card shows only what the leaderboard knows. Layout, titles and words mine.
import { befriend, cardsMissing, myName, myTitle, playerCard, react, setTitle, signedIn } from './account.js';
import { drawStance } from './bosscard.js';
import { DIFFICULTIES, RUNES, STOPS, chestsFound, medalPoints, ownedGear, rankOf } from './campaign.js';
import { GEAR, gearIcon } from './gear.js';
import { CLOTHES, clothesIcon, setWear } from './heroes.js';
import { runeIcon } from './runes.js';
import { SNIPER } from './sim.js';

const $ = (id) => document.getElementById(id);
const BOSSES = STOPS.filter((s) => s.kind === 'fight' && s.open && !s.flees && s.hero != null);
// Titles you earn, in order; the server takes only these (schema.sql). Mine: plain words, no puns (CLAUDE.md).
const TITLES = [
  ['Recruit', 'Everyone starts here.', () => true],
  ['Runner', 'Clear 5 areas.', (c) => c.done >= 5],
  ['Hunter', 'Beat 5 bosses.', (c) => Object.keys(c.medals).length >= 5],
  ['Veteran', 'Clear 15 areas.', (c) => c.done >= 15],
  ['Extreme', 'Win a medal on Extreme.', (c) => Object.values(c.medals).includes('extreme')],
  ['Crimson', 'Reach Crimson rank.', (c) => rankOf(c.points)?.tier === 'crimson'],
];
const TITLE_KEY = 'parcade-title';
const PART = { cap: 'Head', eyes: 'Eyes', top: 'Torso', bot: 'Legs', cape: 'Cape', back: 'Pack' };
const CLOTH_ALL = Object.keys(PART).reduce((n, k) => n + CLOTHES[k].length - 1, 0);
const played = (secs) => (secs == null ? '–' : `${Math.floor(secs / 3600)}h ${String(Math.floor(secs / 60) % 60).padStart(2, '0')}m`);
const day = (t) => (t ? new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : '–');
// "Online now" within 3 minutes of the game's last tick, else how long ago.
export function seenText(t) {
  if (!t) return 'Not seen yet';
  const mins = (Date.now() - new Date(t).getTime()) / 60000;
  if (mins < 3) return 'Online now';
  if (mins < 60) return `Seen ${Math.round(mins)} min ago`;
  if (mins < 60 * 24) return `Seen ${Math.round(mins / 60)} h ago`;
  return `Seen ${Math.round(mins / 1440)} d ago`;
}
export const isOnline = (t) => !!t && Date.now() - new Date(t).getTime() < 3 * 60000;
const el = (tag, className, text) => Object.assign(document.createElement(tag), className ? { className } : {}, text == null ? {} : { textContent: text });
// A closet entry ('cape3') as its slot and piece.
const clothOf = (id) => {
  const slot = Object.keys(PART).find((k) => id.startsWith(k) && /^\d+$/.test(id.slice(k.length)));
  const i = slot ? +id.slice(slot.length) : -1;
  return slot && CLOTHES[slot][i] ? [slot, i] : null;
};

// tools: { getSave(), setBehind(on), onRename(), onAccount(), onFriends(), paintBoss(canvas, stop, lit), areaName(stop) }
export function createCard(tools) {
  const box = $('pcard');
  let shown = null;
  let partialNow = false;
  let ask = 0;
  let back = null;
  let tab = 'overview';

  const titleOf = (c) => (c.me ? (signedIn() ? myTitle() : localStorage.getItem(TITLE_KEY)) : c.title) || 'Recruit';
  // Your own card from your save (and your account, signed in: playtime, place, people, hearts).
  function mine(server) {
    const save = tools.getSave();
    const points = medalPoints(save);
    return {
      ...server,
      name: save.name || 'You',
      me: true,
      medals: save.medals,
      done: save.done,
      wear: save.wear,
      gear_k: save.gearK,
      gear: save.gear,
      diff: save.diff,
      points,
      extra: { closet: save.closet, rune: save.rune, lv: save.lv, opened: save.opened, coins: save.coins },
      saved: server?.saved ?? null,
      last_seen: signedIn() ? new Date().toISOString() : null,
    };
  }

  function drawYou(c) {
    const save = tools.getSave();
    // Their clothes for the one drawing, then yours back (heroes.js keeps one outfit).
    if (c.wear) setWear({ ...save.wear, ...c.wear });
    drawStance($('pc-you'), SNIPER, { stand: true });
    setWear(save.wear);
  }

  function setTab(t) {
    tab = t;
    for (const b of box.querySelectorAll('.pc-tab')) {
      b.classList.toggle('on', b.dataset.tab === t);
      b.setAttribute('aria-selected', String(b.dataset.tab === t));
    }
    for (const p of box.querySelectorAll('.pc-page')) p.hidden = p.dataset.tab !== t;
    // Canvases size to their box: drawn once their page shows.
    if (shown) requestAnimationFrame(() => paintPage(shown));
  }

  function fill(c, { partial = false } = {}) {
    shown = c;
    partialNow = partial;
    box.classList.toggle('partial', partial);
    const r = rankOf(c.points ?? 0);
    $('pc-name').textContent = c.name;
    $('pc-name').classList.toggle('ink-kv', /[KV]/.test(c.name));
    $('pc-title').textContent = titleOf(c);
    $('pc-gem').className = `lb-gem${r ? ` medal-${r.tier}` : ''}`;
    $('pc-rank').textContent = r ? r.label : 'Unranked';
    $('pc-points').textContent = `${c.points ?? 0} pt${c.points === 1 ? '' : 's'}`;
    $('pc-place').textContent = c.place ? `#${c.place} on the board` : 'Not on the board yet';
    const online = isOnline(c.last_seen);
    $('pc-online').textContent = c.me ? (signedIn() ? 'You · online' : 'You · guest') : seenText(c.last_seen);
    $('pc-online').classList.toggle('on', online || (c.me && signedIn()));
    $('pc-follows').hidden = !c.follows_me || c.me;
    fillReact(c);
    fillOverview(c, partial);
    fillCollection(c, partial);
    fillSocial(c, partial);
    // Your own: your name and your account. Someone else's: Add friend (signed in), or why not.
    $('pc-rename').hidden = !c.me;
    $('pc-account').hidden = !c.me;
    $('pc-account').textContent = signedIn() ? 'Account' : 'Sign in';
    const friend = $('pc-friend');
    friend.hidden = c.me;
    friend.disabled = !signedIn() || cardsMissing();
    friend.textContent = !signedIn() ? 'Sign in to add friends' : c.friend ? 'Friends' : 'Add friend';
    friend.classList.toggle('key-gold', !c.friend);
    friend.classList.toggle('pc-is-friend', !!c.friend);
    $('pc-note').textContent = partial
      ? cardsMissing()
        ? 'The rest of this card is on its way.'
        : 'Loading the card.'
      : c.me && !signedIn()
        ? 'Sign in so other players can see your card.'
        : '';
    drawYou(c);
    requestAnimationFrame(() => paintPage(c));
  }

  // The heart and the broken heart: counts for everyone; yours once, then both stay as you left them.
  function fillReact(c) {
    const mineNow = c.my_react ?? 0;
    $('pc-likes').textContent = c.likes ?? 0;
    $('pc-dislikes').textContent = c.dislikes ?? 0;
    const can = !c.me && signedIn() && !cardsMissing() && !mineNow && !partialNow;
    for (const [id, k] of [['pc-like', 1], ['pc-dislike', -1]]) {
      const b = $(id);
      b.disabled = !can;
      b.classList.toggle('chosen', mineNow === k);
      b.title = c.me ? 'Your card' : !signedIn() ? 'Sign in to react' : mineNow ? 'You reacted to this card' : k > 0 ? 'Give a heart (once, for good)' : 'Give a broken heart (once, for good)';
    }
  }

  function fillOverview(c, partial) {
    $('pc-done').textContent = partial ? '–' : `${Math.min(c.done ?? 0, STOPS.length)} / ${STOPS.length}`;
    $('pc-time').textContent = played(c.secs);
    $('pc-diff').textContent = DIFFICULTIES[c.diff]?.label ?? '–';
    $('pc-joined').textContent = c.me && !signedIn() ? 'Guest' : day(c.joined);
    // Where they are: the stop they're up to, and their last progress (their save's last change).
    const at = STOPS[Math.min(c.done ?? 0, STOPS.length - 1)];
    const where = (c.done ?? 0) >= STOPS.length ? 'Chapter 1 cleared' : `On Area ${at.area} · ${tools.areaName(at)}`;
    $('pc-activity').textContent = partial ? '' : [where, c.saved ? `last progress ${day(c.saved)}` : ''].filter(Boolean).join(' · ');
    // Their playtime by mode, a bar in three parts.
    const split = $('pc-split');
    const modes = [['Campaign', c.secs_campaign], ['PvP', c.secs_pvp], ['Practice', c.secs_practice]];
    const total = modes.reduce((n, [, s]) => n + (s ?? 0), 0);
    split.hidden = partial || !total;
    if (total) {
      const bar = el('span', 'pc-split-bar');
      const keys = el('span', 'pc-split-keys');
      modes.forEach(([name, s], k) => {
        if (!s) return;
        const part = el('i', `m${k}`);
        part.style.flexGrow = s;
        bar.append(part);
        const key = el('span', `m${k}`);
        key.append(el('i'), `${name} ${played(s)}`);
        keys.append(key);
      });
      split.replaceChildren(bar, keys);
    }
    // Every boss of the chapter: his face, their medal on him, his area; a dark shape while they haven't beaten him.
    const medals = c.medals ?? {};
    const beaten = BOSSES.filter((s) => medals[s.hero]).length;
    $('pc-medal-count').textContent = partial ? '' : `${beaten} of ${BOSSES.length}`;
    $('pc-medals').replaceChildren(
      ...BOSSES.map((s) => {
        const m = medals[s.hero];
        const cell = el('span', `pc-medal${m ? ` won medal-${m}` : ''}`);
        cell.title = `Area ${s.area}${m ? ` · ${DIFFICULTIES[m]?.label}` : ''}`;
        const face = el('canvas', 'pc-medal-face');
        face.dataset.area = s.area;
        cell.append(face, el('i'), el('b', 'num', s.area));
        return cell;
      }),
    );
    const cellOf = (h, key) => `<span class="pc-cell">${h == null ? '' : gearIcon(h)}<kbd>${key}</kbd></span>`;
    $('pc-kit').innerHTML = partial ? '' : cellOf(c.gear_k ?? SNIPER, 'K') + cellOf(c.gear, 'L');
    $('pc-kit-name').textContent = partial ? '' : [c.gear_k ?? SNIPER, c.gear].filter((h) => h != null).map((h) => GEAR[h][1]).join(' · ');
    fillTitles(c);
  }

  // All their gear with its level, what they wear, every piece and rune found, chests and coins.
  function fillCollection(c, partial) {
    const x = c.extra ?? {};
    const lv = x.lv && typeof x.lv === 'object' ? x.lv : {};
    const gear = partial ? [] : [SNIPER, ...ownedGear(c.done ?? 0)];
    $('pc-gear-count').textContent = partial ? '' : `${gear.length}`;
    $('pc-gear-all').replaceChildren(
      ...gear.map((h) => {
        const t = el('span', 'pc-item');
        t.title = GEAR[h][1];
        const lvl = Math.min(5, Math.max(1, lv[h] | 0 || 1));
        t.innerHTML = gearIcon(h);
        const pips = el('span', 'pc-pips');
        for (let k = 1; k <= 5; k++) pips.append(el('i', k <= lvl ? 'on' : ''));
        t.append(pips);
        return t;
      }),
    );
    const wear = { ...Object.fromEntries(Object.keys(PART).map((k) => [k, 0])), ...(c.wear ?? {}) };
    $('pc-wear').replaceChildren(
      ...(partial
        ? []
        : Object.entries(PART).map(([k, label]) => {
            const row = el('div');
            row.append(el('dt', '', label), el('dd', '', CLOTHES[k][wear[k]]?.name ?? '–'));
            return row;
          })),
    );
    const closet = Array.isArray(x.closet) ? x.closet.map(clothOf).filter(Boolean) : [];
    $('pc-cloth-count').textContent = partial ? '' : `${closet.length} of ${CLOTH_ALL}`;
    $('pc-closet').replaceChildren(
      ...closet.map(([slot, i]) => {
        const t = el('span', 'pc-item');
        t.title = CLOTHES[slot][i].name;
        const cv = Object.assign(el('canvas'), { width: 64, height: 64 });
        clothesIcon(cv, slot, i);
        t.append(cv);
        return t;
      }),
    );
    const opened = Array.isArray(x.opened) ? x.opened : [];
    const runes = Object.keys(RUNES).filter((id) => opened.includes(`rune-${id}`));
    $('pc-rune-count').textContent = partial ? '' : `${runes.length} of ${Object.keys(RUNES).length}`;
    $('pc-runes').replaceChildren(
      ...runes.map((id) => {
        const t = el('span', `pc-item${x.rune === id ? ' carried' : ''}`);
        t.title = `${RUNES[id].name}${x.rune === id ? ' · carried' : ''}`;
        const cv = Object.assign(el('canvas'), { width: 96, height: 96 });
        runeIcon(cv, id);
        t.append(cv);
        return t;
      }),
    );
    if (partial) {
      $('pc-chests').textContent = $('pc-coins').textContent = '–';
      return;
    }
    const saveLike = { closet: Array.isArray(x.closet) ? x.closet : [], opened };
    let got = 0;
    let all = 0;
    for (const stop of STOPS) {
      const f = chestsFound(stop, saveLike);
      got += f.got;
      all += f.all;
    }
    $('pc-chests').textContent = `${got} / ${all}`;
    $('pc-coins').textContent = Number.isFinite(x.coins) ? x.coins.toLocaleString('en') : '–';
  }

  // Who added them, whom they've added, hearts, the friends you share (each opens their card).
  function fillSocial(c, partial) {
    const known = !partial && c.followers != null;
    $('pc-followers').textContent = known ? c.followers : '–';
    $('pc-following').textContent = known ? c.following : '–';
    $('pc-hearts').textContent = known ? `${c.likes ?? 0}` : '–';
    const mutual = Array.isArray(c.mutual) ? c.mutual : [];
    $('pc-mutual-count').textContent = c.me || !known || !signedIn() ? '' : `${mutual.length}`;
    $('pc-mutual').replaceChildren(
      ...(c.me
        ? [el('p', 'pc-quiet', 'Your friends are on the Friends key.')]
        : !signedIn()
          ? [el('p', 'pc-quiet', 'Sign in to see the friends you share.')]
          : mutual.length
            ? mutual.map((n) => {
                const b = el('button', 'pc-chip', n);
                b.type = 'button';
                b.addEventListener('click', () => open(n));
                return b;
              })
            : [el('p', 'pc-quiet', known ? 'No friends in common yet.' : '')]),
    );
  }

  // Boss faces: drawn when their page shows (they size to their box).
  function paintPage(c) {
    if (box.hidden || tab !== 'overview') return;
    const medals = c.medals ?? {};
    for (const cv of $('pc-medals').querySelectorAll('canvas')) {
      const stop = BOSSES.find((s) => String(s.area) === cv.dataset.area);
      if (stop && cv.getClientRects().length) tools.paintBoss(cv, stop, !!medals[stop.hero]);
    }
  }

  function fillTitles(c) {
    const row = $('pc-titles');
    row.hidden = !c.me;
    if (!c.me) return;
    const now = titleOf(c);
    row.replaceChildren(
      ...TITLES.map(([name, how, earned]) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', className: 'pc-title-pick', textContent: name });
        const ok = earned(c);
        b.disabled = !ok;
        b.title = ok ? name : how;
        b.classList.toggle('on', name === now);
        b.setAttribute('aria-pressed', String(name === now));
        b.addEventListener('click', async () => {
          if (signedIn()) {
            if (!(await setTitle(name))) return;
          } else localStorage.setItem(TITLE_KEY, name);
          fill({ ...shown, title: name });
        });
        return b;
      }),
    );
  }

  // name: anyone's, or null for your own. row: their leaderboard row ({ name, score, place }), shown at once while the card loads.
  async function open(name, row = null) {
    const n = ++ask;
    const me = !name || name === myName();
    back = box.hidden ? document.activeElement : back;
    tools.setBehind(true);
    box.hidden = false;
    setTab('overview');
    if (me) fill(mine(null));
    else fill({ name, me: false, points: row?.score ?? 0, place: row?.place ?? null, medals: {}, done: 0 }, { partial: true });
    $('pc-back').focus({ preventScroll: true });
    const server = signedIn() || !me ? await playerCard(me ? myName() ?? '' : name) : null;
    if (n !== ask || box.hidden) return;
    if (me) return fill(mine(server));
    if (server) fill(server);
    else if (!cardsMissing()) $('pc-note').textContent = 'This card could not be loaded. Check your connection.';
    else $('pc-note').textContent = 'The rest of this card is on its way.';
  }

  function close() {
    if (box.hidden) return;
    ask++;
    box.hidden = true;
    tools.setBehind(false);
    back?.focus?.({ preventScroll: true });
  }

  for (const b of box.querySelectorAll('.pc-tab')) b.addEventListener('click', () => setTab(b.dataset.tab));
  $('pc-back').addEventListener('click', close);
  box.addEventListener('click', (e) => e.target === box && close());
  $('pc-rename').addEventListener('click', () => (close(), tools.onRename()));
  $('pc-account').addEventListener('click', () => (close(), tools.onAccount()));
  $('pc-friend').addEventListener('click', async () => {
    if (!shown || shown.me) return;
    const now = await befriend(shown.name, !shown.friend);
    if (now === null) return;
    fill({ ...shown, friend: now, followers: (shown.followers ?? 0) + (now === shown.friend ? 0 : now ? 1 : -1) });
    tools.onFriends?.();
  });
  for (const [id, k] of [['pc-like', 1], ['pc-dislike', -1]]) {
    $(id).addEventListener('click', async () => {
      if (!shown || shown.me || shown.my_react) return;
      const stood = await react(shown.name, k);
      if (!stood) return;
      const add = stood === k && !shown.my_react;
      fill({ ...shown, my_react: stood, likes: (shown.likes ?? 0) + (add && k > 0 ? 1 : 0), dislikes: (shown.dislikes ?? 0) + (add && k < 0 ? 1 : 0) });
    });
  }
  // A new size redraws them and the faces at it.
  addEventListener('resize', () => !box.hidden && shown && (drawYou(shown), paintPage(shown)));

  return { open, close, isOpen: () => !box.hidden };
}
