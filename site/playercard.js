// Player cards (Dec 11, Adrian: "do this well, I love this one ... we can stalk other players as well"; Dec 12, his: more when you look
// at someone, "all their loadouts", a heart react you give once, forever). Your own card from your profile plate; anyone's from the
// leaderboard, your friends or a name search. The stage: them in their own clothes on the plinth, online or when last seen, "Added you".
// The head: title, name, rank and place, and the heart and broken heart with their counts. Three tabs: Overview (four numbers, where
// they are and when they last made progress, their playtime by mode, every boss with his face and their medal, the gear on, your titles),
// Collection (all their gear and its levels, what they wear by name, every piece of clothing and rune found, chests and coins) and
// Social (who added them, whom they've added, hearts, friends you share). Supabase serves it (account.js `playerCard`; schema.sql's last
// part); until that SQL is run a card shows only what the leaderboard knows. Layout, titles and words mine.
// Dec 12 rebuild (Adrian, Mobile Legends' profile as the reference): one heart (no broken heart), its count only once someone gives
// one; Social gone (too personal); rank and points on one plate with the way to the next rank; the figure fills its stage, the gear
// on under it; every medal fight of the chapter (unbuilt ones a "Soon" cell, no spoiler), each with the difficulty it was won on.
// Tabs Overview / History / Collection. Layout mine.
import { befriend, cardsMissing, myName, myTitle, playerCard, react, setTitle, signedIn } from './account.js';
import { idleYou } from './bosscard.js';
import { DIFFICULTIES, RANKS, RUNES, STOPS, chestsFound, medalOf, medalPoints, medalRoad, ownedGear, rankOf } from './campaign.js';
import { GEAR, gearIcon } from './gear.js';
import { CLOTHES, SLOTS, clothesIcon } from './heroes.js';
import { runeIcon } from './runes.js';
import { SNIPER } from './sim.js';
import { FRAMES, frameEl, frameOf } from './frames.js';

const $ = (id) => document.getElementById(id);
// Every fight that gives a medal (a boss who gets away gives none, campaign.js; The Boss's counts as a road's), built or not.
const BOSSES = STOPS.filter((s) => s.kind === 'fight' && !s.flees && s.hero != null);
// Every area that gives a medal, in play order (Dec 13, Adrian: "see all their difficulty defeated on that area"): those fights, The
// Boss and every road, built or not (an unbuilt one is a "Soon" cell).
const MEDAL_STOPS = STOPS.filter((s) => BOSSES.includes(s) || s.kind === 'road' || medalRoad(s));
// Their road medals: a v16 save's own; an older save's missing ones at its difficulty, as the game's save upgrade and the board count them.
const roadsOf = (c) =>
  c.roadMedals ?? {
    ...(Number(c.extra?.v) >= 16 ? {} : Object.fromEntries(STOPS.slice(0, c.done ?? 0).flatMap((s, i) => (medalRoad(s) ? [[i, DIFFICULTIES[c.diff] ? c.diff : 'medium']] : [])))),
    ...c.extra?.roadMedals,
  };
const medalAt = (c, s) => medalOf({ medals: c.medals ?? {}, roadMedals: roadsOf(c) }, STOPS.indexOf(s));
// Titles you earn, in order; the server takes only these (schema.sql). Mine: plain words, no puns (CLAUDE.md).
const TITLES = [
  ['Recruit', 'Everyone starts here.', () => true],
  ['Runner', 'Clear 5 areas.', (c) => c.done >= 5],
  ['Hunter', 'Beat 5 bosses.', (c) => Object.keys(c.medals).length >= 5],
  ['Veteran', 'Clear 15 areas.', (c) => c.done >= 15],
  ['Extreme', 'Win a medal on Extreme.', (c) => Object.values(c.medals).includes('veryhard')],
  ['Crimson', 'Reach Crimson rank.', (c) => rankOf(c.points)?.name === 'Crimson'],
];
const TITLE_KEY = 'parcade-title';
// Pieces there are to find; none since the wardrobe started over (Dec 14), and the row hides till there are.
// Every piece but each slot's first and the ones taken out (null).
const CLOTH_ALL = Object.values(CLOTHES).reduce((n, list) => n + list.filter(Boolean).length - 1, 0);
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
  const slot = Object.keys(SLOTS).find((k) => id.startsWith(k) && /^\d+$/.test(id.slice(k.length)));
  const i = slot ? +id.slice(slot.length) : -1;
  return slot && CLOTHES[slot][i] ? [slot, i] : null;
};

// tools: { getSave(), setBehind(on), onRename(), onAccount(), onFriends(), paintBoss(canvas, stop, lit), areaName(stop), faceOf(wear), onFrame(id) }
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
      roadMedals: save.roadMedals,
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

  // Grounded and idle (Dec 12, his pick), in their clothes.
  const drawYou = (c) => idleYou($('pc-you'), c.wear ?? null);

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
    const pts = c.points ?? 0;
    $('pc-gem').className = `pc-gem${r ? ` medal-${r.tier}` : ''}`;
    $('pc-rank').textContent = r ? r.label : 'Unranked';
    $('pc-points').textContent = `${pts} pt${pts === 1 ? '' : 's'}`;
    $('pc-place').textContent = c.place ? `#${c.place} on the board` : 'Not on the board yet';
    // The way to the next rank: from this rank's floor (0 unranked) to the next one's.
    const next = RANKS.find((k) => k.from > pts);
    const from = r?.from ?? 0;
    $('pc-rank-fill').style.width = next ? `${Math.round(((pts - from) * 100) / (next.from - from))}%` : '100%';
    $('pc-rank-to').textContent = next ? `${next.from - pts} to ${next.name}` : 'Top rank';
    const online = isOnline(c.last_seen);
    $('pc-online').textContent = c.me ? (signedIn() ? 'You · online' : 'You · guest') : seenText(c.last_seen);
    $('pc-online').classList.toggle('on', online || (c.me && signedIn()));
    $('pc-follows').hidden = !c.follows_me || c.me;
    fillReact(c);
    fillOverview(c, partial);
    fillCollection(c, partial);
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
    $('pc-note').classList.toggle('pc-signin-hint', !partial && c.me && !signedIn());
    drawYou(c);
    $('pc-face').firstChild.src = tools.faceOf(c.wear);
    frameEl($('pc-face'), frameOf(c.wear));
    requestAnimationFrame(() => paintPage(c));
  }

  // The heart: given once, for good; its count shows only once someone has given one. Your own card shows it only then.
  function fillReact(c) {
    const mineNow = c.my_react ?? 0;
    const likes = c.likes ?? 0;
    $('pc-likes').textContent = likes;
    $('pc-likes').hidden = !likes;
    const b = $('pc-like');
    b.hidden = c.me && !likes;
    // Signed out it stays pressable: it asks you to sign in (Adrian, Dec 14).
    b.disabled = c.me || (signedIn() && (cardsMissing() || !!mineNow || partialNow));
    b.classList.toggle('chosen', mineNow > 0);
    b.title = c.me ? 'Your hearts' : !signedIn() ? 'Sign in to give a heart' : mineNow ? 'You reacted to this card' : 'Give a heart (once, for good)';
  }

  function fillOverview(c, partial) {
    const medals = c.medals ?? {};
    const beaten = BOSSES.filter((s) => medals[s.hero]).length;
    $('pc-done').textContent = partial ? '–' : `${Math.min(c.done ?? 0, STOPS.length)} / ${STOPS.length}`;
    $('pc-beaten').textContent = partial ? '–' : `${beaten} / ${BOSSES.length}`;
    $('pc-diff').textContent = DIFFICULTIES[c.diff]?.label ?? '–';
    $('pc-time').textContent = played(c.secs);
    $('pc-joined').textContent = c.me && !signedIn() ? 'Guest' : day(c.joined);
    $('pc-saved').textContent = partial ? '–' : day(c.saved);
    // Where they are: the stop they're up to, and their last progress (their save's last change).
    const at = STOPS[Math.min(c.done ?? 0, STOPS.length - 1)];
    const where = (c.done ?? 0) >= STOPS.length ? 'Chapter 1 cleared' : `On Area ${at.area} · ${tools.areaName(at)}`;
    $('pc-activity').textContent = partial ? '' : where;
    // How many medals they hold on each difficulty, its gem beside it.
    $('pc-tiers').replaceChildren(
      ...Object.entries(DIFFICULTIES).map(([k, d]) => {
        const got = partial ? 0 : MEDAL_STOPS.filter((st) => medalAt(c, st) === k).length;
        const t = el('span', `pc-tier medal-${k}${got ? ' got' : ''}`);
        t.title = `${d.medal} · ${d.label}`;
        t.append(el('i'), el('span', '', d.label), el('b', '', partial ? '–' : got));
        return t;
      }),
    );
    // Their playtime by mode, a bar in three parts.
    const split = $('pc-split');
    const modes = [['Campaign', c.secs_campaign], ['PvP', c.secs_pvp], ['Practice', c.secs_practice]];
    const total = modes.reduce((n, [, s]) => n + (s ?? 0), 0);
    if (!total) split.replaceChildren(el('p', 'pc-quiet', partial ? '' : 'Nothing counted yet.'));
    else {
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
    // Every medal area of the chapter: a fight's boss face lit, a road's still (The Boss's too), and their medal with the difficulty it was won on; dark
    // until then; one not built yet is a plain "Soon" cell (no face, no spoiler).
    const won = partial ? 0 : MEDAL_STOPS.filter((s) => medalAt(c, s)).length;
    $('pc-medal-count').textContent = partial ? '' : `${won} of ${MEDAL_STOPS.length}`;
    $('pc-medals').replaceChildren(
      ...MEDAL_STOPS.map((s) => {
        const m = partial ? null : medalAt(c, s);
        const d = DIFFICULTIES[m];
        const road = !BOSSES.includes(s);
        const cell = el('span', `pc-medal${road ? ' road' : ''}${m ? ` won medal-${m}` : ''}${s.open ? '' : ' soon'}`);
        cell.title = `Area ${s.area}${s.open ? ` · ${tools.areaName(s)}` : ''}${d ? ` · ${d.medal}, won on ${d.label}` : s.open ? '' : ' · not out yet'}`;
        const tile = el('span', 'pc-medal-tile');
        if (s.open && road) tile.style.backgroundImage = tools.still(s);
        else if (s.open) {
          const face = el('canvas', 'pc-medal-face');
          face.dataset.area = s.area;
          tile.append(face);
        } else tile.append(el('em', '', '?'));
        tile.append(el('i'), el('b', 'num', s.area));
        cell.append(tile, el('small', '', d ? d.label : s.open ? '–' : 'Soon'));
        return cell;
      }),
    );
    const cellOf = (h, key) => `<span class="pc-cell">${h == null ? '' : gearIcon(h)}<kbd>${key}</kbd></span>`;
    $('pc-kit').innerHTML = partial ? '' : cellOf(c.gear_k ?? SNIPER, 'K') + cellOf(c.gear, 'L');
    $('pc-kit-name').textContent = partial ? '' : [c.gear_k ?? SNIPER, c.gear].filter((h) => h != null).map((h) => GEAR[h][1]).join(' · ');
    fillTitles(c);
    fillFrames(c);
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
    const wear = { ...c.wear };
    $('pc-wear').replaceChildren(
      ...(partial
        ? []
        : Object.entries(SLOTS).map(([k, label]) => {
            const row = el('div');
            row.append(el('dt', '', label), el('dd', '', (CLOTHES[k][wear[k]] ?? CLOTHES[k][0]).name));
            return row;
          })),
    );
    const closet = Array.isArray(x.closet) ? x.closet.map(clothOf).filter(Boolean) : [];
    $('pc-closet').previousElementSibling.hidden = !CLOTH_ALL;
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

  // Your avatar border (Dec 13, frames.js): None and the five, each with your face in it. All free for now.
  function fillFrames(c) {
    const row = $('pc-frames');
    row.hidden = $('pc-frames-head').hidden = !c.me;
    if (!c.me) return;
    const now = frameOf(c.wear);
    const face = tools.faceOf(c.wear);
    $('pc-frame-name').textContent = FRAMES.find((f) => f.id === now)?.name ?? 'None';
    row.replaceChildren(
      ...[{ id: null, name: 'None', line: 'No border.' }, ...FRAMES].map((f) => {
        const b = Object.assign(document.createElement('button'), { type: 'button', className: 'pc-frame-pick', title: `${f.name}: ${f.line}` });
        b.setAttribute('aria-label', f.name);
        b.setAttribute('aria-pressed', String(f.id === now));
        b.classList.toggle('on', f.id === now);
        const box = el('span', 'face-box');
        box.append(Object.assign(document.createElement('img'), { src: face, alt: '' }));
        frameEl(box, f.id);
        b.append(box);
        b.addEventListener('click', () => {
          const save = tools.onFrame(f.id);
          fill({ ...shown, wear: save.wear });
          row.querySelector(`[aria-label="${f.name}"]`)?.focus({ preventScroll: true });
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
    // From the top, not where the last card was left.
    for (const p of box.querySelectorAll('.pc-page')) p.scrollTop = 0;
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
    fill({ ...shown, friend: now });
    tools.onFriends?.();
  });
  $('pc-like').addEventListener('click', async () => {
    if (!shown || shown.me) return;
    if (!signedIn()) {
      signin.hidden = false;
      $('pc-signin-go').focus({ preventScroll: true });
      return;
    }
    if (shown.my_react) return;
    const stood = await react(shown.name, 1);
    if (!stood) return;
    fill({ ...shown, my_react: stood, likes: (shown.likes ?? 0) + (stood === 1 ? 1 : 0) });
  });
  // Signed out, the heart asks you to sign in first.
  const signin = $('pc-signin');
  const closeSignin = () => ((signin.hidden = true), $('pc-like').focus({ preventScroll: true }));
  $('pc-signin-back').addEventListener('click', closeSignin);
  signin.addEventListener('click', (e) => e.target === signin && closeSignin());
  $('pc-signin-go').addEventListener('click', () => ((signin.hidden = true), close(), tools.onAccount()));
  // A new size redraws them and the faces at it.
  addEventListener('resize', () => !box.hidden && shown && (drawYou(shown), paintPage(shown)));

  return { open, close, isOpen: () => !box.hidden };
}
