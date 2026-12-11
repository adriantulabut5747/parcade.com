// Player cards (Dec 11, Adrian: "do this well, I love this one ... we can stalk other players as well"). Your own card from your profile
// plate; anyone's from the leaderboard or your friends. You in your own clothes on the plinth, your name, your title, your rank and place,
// what you've cleared, your playtime, every boss's best medal, your gear; on someone else's, Add friend. Supabase serves other players'
// cards (account.js `playerCard`; supabase/schema.sql's last part); until that SQL is run a card shows what the leaderboard knows.
// Layout, titles and words mine.
import { cardsMissing, befriend, myName, myTitle, playerCard, setTitle, signedIn } from './account.js';
import { drawStance } from './bosscard.js';
import { DIFFICULTIES, STOPS, medalPoints, rankOf } from './campaign.js';
import { GEAR, gearIcon } from './gear.js';
import { setWear } from './heroes.js';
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

// tools: { getSave(), setBehind(on), onRename(), onAccount(), onBrowse() }
export function createCard(tools) {
  const box = $('pcard');
  let shown = null;
  let ask = 0;
  let back = null;

  const titleOf = (c) => (c.me ? (signedIn() ? myTitle() : localStorage.getItem(TITLE_KEY)) : c.title) || 'Recruit';
  // Your own card from your save and your account; the server's playtime when signed in.
  function mine(server) {
    const save = tools.getSave();
    const points = medalPoints(save);
    return { ...server, name: save.name || 'You', me: true, medals: save.medals, done: save.done, wear: save.wear, gear_k: save.gearK, gear: save.gear, diff: save.diff, points, place: server?.place ?? null, secs: server?.secs ?? null, joined: server?.joined ?? null, last_seen: signedIn() ? new Date().toISOString() : null };
  }

  function drawYou(c) {
    const save = tools.getSave();
    // Their clothes for the one drawing, then yours back (heroes.js keeps one outfit).
    if (c.wear) setWear({ ...save.wear, ...c.wear });
    drawStance($('pc-you'), SNIPER, { stand: true });
    setWear(save.wear);
  }

  function fill(c, { partial = false } = {}) {
    shown = c;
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
    $('pc-done').textContent = partial ? '–' : `${Math.min(c.done ?? 0, STOPS.length)} / ${STOPS.length}`;
    $('pc-time').textContent = played(c.secs);
    $('pc-diff').textContent = DIFFICULTIES[c.diff]?.label ?? '–';
    $('pc-joined').textContent = c.me && !signedIn() ? 'Guest' : day(c.joined);
    // Every boss of the chapter: his area, his best medal from them, or a dim slot.
    const medals = c.medals ?? {};
    const beaten = BOSSES.filter((s) => medals[s.hero]).length;
    $('pc-medal-count').textContent = partial ? '' : `${beaten} of ${BOSSES.length}`;
    $('pc-medals').replaceChildren(
      ...BOSSES.map((s) => {
        const m = medals[s.hero];
        const cell = document.createElement('span');
        cell.className = `pc-medal${m ? ` won medal-${m}` : ''}`;
        cell.title = `Area ${s.area}${m ? ` · ${DIFFICULTIES[m]?.label}` : ''}`;
        cell.innerHTML = `<i></i><b class="num">${s.area}</b>`;
        return cell;
      }),
    );
    const cellOf = (h, key) => `<span class="pc-cell">${h == null ? '' : gearIcon(h)}<kbd>${key}</kbd></span>`;
    $('pc-kit').innerHTML = partial ? '' : cellOf(c.gear_k ?? SNIPER, 'K') + cellOf(c.gear, 'L');
    $('pc-kit-name').textContent = partial ? '' : [c.gear_k ?? SNIPER, c.gear].filter((h) => h != null).map((h) => GEAR[h][1]).join(' · ');
    // Your own: the titles you've earned to pick from, your name and your account.
    fillTitles(c);
    $('pc-rename').hidden = !c.me;
    $('pc-account').hidden = !c.me;
    $('pc-account').textContent = signedIn() ? 'Account' : 'Sign in';
    // Someone else's: Add friend (signed in), or why not.
    const friend = $('pc-friend');
    friend.hidden = c.me;
    friend.disabled = !signedIn() || cardsMissing();
    friend.textContent = !signedIn() ? 'Sign in to add friends' : c.friend ? 'Friends' : 'Add friend';
    friend.classList.toggle('key-gold', !c.friend);
    friend.classList.toggle('pc-is-friend', !!c.friend);
    $('pc-note').textContent = partial
      ? 'The rest of this card is on its way.'
      : c.me && !signedIn()
        ? 'Sign in so other players can see your card.'
        : '';
    drawYou(c);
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
    back = document.activeElement;
    tools.setBehind(true);
    box.hidden = false;
    if (me) fill(mine(null));
    else fill({ name, me: false, points: row?.score ?? 0, place: row?.place ?? null, medals: {}, done: 0 }, { partial: true });
    $('pc-back').focus({ preventScroll: true });
    const server = signedIn() || !me ? await playerCard(me ? myName() ?? '' : name) : null;
    if (n !== ask || box.hidden) return;
    if (me) return fill(mine(server));
    if (server) fill(server);
    else if (!cardsMissing()) $('pc-note').textContent = 'This card could not be loaded. Check your connection.';
  }

  function close() {
    if (box.hidden) return;
    ask++;
    box.hidden = true;
    tools.setBehind(false);
    back?.focus?.({ preventScroll: true });
  }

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
  // A new size redraws you at it.
  addEventListener('resize', () => !box.hidden && shown && drawYou(shown));

  return { open, close, isOpen: () => !box.hidden };
}
