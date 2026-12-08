// Accounts (Adrian, Nov 30): play as a guest as before, or sign in with Google (his preference) or a Parcade name and password, and the
// campaign save follows you between devices. Supabase holds it (supabase/schema.sql). localStorage stays the working copy, so the game
// never waits on the network and plays on offline; a signed-in save goes up a moment after each storeSave.
// His calls: names unique; a backup email is optional and only a note (nothing is ever sent, he recovers accounts by hand); a password
// account can link Google as its backup way in; when this device's save and the account's differ, the player picks; settings stay per device.
import { SAVE_KEY, cleanName, loadSave, medalPoints, onStore, rankOf } from './campaign.js';

const BASE = 'https://ymqahywiioykocwwhfcw.supabase.co';
// Public by design: Row Level Security keeps every player inside their own rows. The secret key never goes in this repo.
const KEY = 'sb_publishable_cmBapiOxOK7SzfNBOyyZVQ_IXwzrYDS';
// Password accounts sign in by name: Supabase wants an email, so each gets a hidden one nobody sees or receives mail at.
const HIDDEN = '@players.parcade.invalid';
// Which account this device last matched, the account's save time then, and whether this device has played since.
const SYNC = 'parcade-sync';
// Seconds played on this device, per account, day and mode, and this device's number.
const TIME = 'parcade-time';

const $ = (id) => document.getElementById(id);
let sb = null;
let user = null;
let profile = null;
// The new account form's name and email, until the account exists.
let pending = null;
// client.js's: puts the account's name on the campaign save.
let onName = () => {};
let pushing = null;
// True while the player picks between two saves: nothing goes up until they do.
let deciding = false;
let again = false;
// Settles once the Supabase client has loaded, or failed to: the leaderboard waits on it.
let clientLoaded;
const clientReady = new Promise((r) => (clientLoaded = r));
// trail.js's: redraws the leaderboard when you sign in or out.
let onUser = () => {};
export const onAccountChange = (f) => (onUser = f);

const readSync = () => {
  try {
    return JSON.parse(localStorage.getItem(SYNC)) ?? {};
  } catch {
    return {};
  }
};
const writeSync = (s) => localStorage.setItem(SYNC, JSON.stringify(s));
const redirectTo = () => location.href.split('#')[0];
const say = (text) => ($('account-error').textContent = text);
const hasGoogle = () => user?.identities?.some((i) => i.provider === 'google');
// A name and password account (Google-only ones have no password to change).
const hasPassword = () => user?.identities?.some((i) => i.provider === 'email');
// What a save card says: how far and how rich.
function sums(json) {
  try {
    const s = JSON.parse(json);
    return `${s.done ?? 0} done · ${s.coins ?? 0} coins`;
  } catch {
    return 'Empty';
  }
}

// ---------- The panel ----------

function show(part) {
  for (const el of document.querySelectorAll('.account-part')) el.hidden = el.dataset.part !== part;
  $('account-title').textContent = { out: 'Sign in', make: 'New account', name: 'Your name', in: 'Account', pick: 'Keep which save?', delete: 'Delete account' }[part];
  // A new account must pick a name, and two saves must be settled: no Back on those.
  $('account-back').hidden = part === 'name' || part === 'pick';
  say('');
  $('account').hidden = false;
  if (part === 'in') {
    $('account-who').textContent = `Signed in as ${profile.name}${hasGoogle() ? ' with Google' : ''}.`;
    $('acct-name').value = profile.name;
    $('account-backup-email').value = profile.backup_email ?? '';
    $('acct-pass-old').value = $('acct-pass-new').value = '';
    $('acct-password').hidden = !hasPassword();
    $('account-link').hidden = hasGoogle();
    stats();
  }
  if (part === 'delete') $('acct-delete-name').value = '';
}

// Your stats (Dec 8): rank and points from this device's save (the same one the account holds once synced), place and playtime from the board.
const played = (s) => `${Math.floor(s / 3600)}h ${Math.floor(s / 60) % 60}m`;
async function stats() {
  const save = loadSave();
  const points = medalPoints(save);
  const rank = rankOf(points);
  $('acct-badge').className = `acct-badge${rank ? ` medal-${rank.tier}` : ''}`;
  $('acct-rank').textContent = rank?.label ?? 'Unranked';
  $('acct-points').textContent = points;
  $('acct-bosses').textContent = Object.keys(save.medals ?? {}).length;
  $('acct-place').textContent = $('acct-time').textContent = '–';
  const [medals, time] = await Promise.all([board('medals'), board('time')]);
  const mine = (rows) => rows?.find((r) => r.me);
  const place = mine(medals)?.place;
  if (place) $('acct-place').textContent = `#${place}`;
  const secs = mine(time)?.score;
  if (secs) $('acct-time').textContent = played(secs);
}
const close = () => ($('account').hidden = true);

function label() {
  // Under your name at the top bar's right (Dec 8): the name is already above it.
  $('account-open').textContent = profile ? 'Signed in' : 'Guest · Sign in';
}

async function busy(btn, job) {
  btn.disabled = true;
  try {
    await job();
  } catch (e) {
    // A fetch that never reached Supabase (offline, or the project paused) says so in plain words.
    say(e instanceof TypeError && /fetch/i.test(e.message) ? 'Can’t reach the account server. Try again in a while.' : e.message || 'Something went wrong. Try again.');
  } finally {
    btn.disabled = false;
  }
}

// Supabase's own words for the few errors a player can cause, in ours.
function words(error) {
  if (error.code === '23505') return /backup_email/.test(error.message) ? 'That email is on another account.' : 'That name is taken.';
  if (/Invalid login/i.test(error.message)) return 'Wrong name or password.';
  return error.message;
}

function wire() {
  $('account-open').addEventListener('click', () => show(profile ? 'in' : user ? 'name' : 'out'));
  // Back from the delete check is back to the account, not out of the panel.
  $('account-back').addEventListener('click', () => (!document.querySelector('[data-part="delete"]').hidden ? show('in') : close()));
  $('account-to-make').addEventListener('click', () => show('make'));
  $('account-to-out').addEventListener('click', () => show('out'));
  $('account-google').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } });
      if (error) throw error;
    }),
  );
  $('account-link').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      const { error } = await sb.auth.linkIdentity({ provider: 'google', options: { redirectTo: redirectTo() } });
      if (error) throw new Error(words(error));
    }),
  );
  $('account-login').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const handle = $('account-handle').value.trim();
      const password = $('account-pass').value;
      if (!handle || !password) throw new Error('Type your name and password.');
      const { data: email, error: e1 } = await sb.rpc('login_email', { handle });
      if (e1) throw e1;
      if (!email) throw new Error('Wrong name or password.');
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(words(error));
      // onAuthStateChange takes it from here.
    });
  });
  $('account-make').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const name = cleanName($('account-make-name').value);
      const password = $('account-make-pass').value;
      const backup = $('account-make-email').value.trim() || null;
      if (!name) throw new Error('Type a name first.');
      if (password.length < 6) throw new Error('Six characters or more for the password.');
      const { data: free, error: e1 } = await sb.rpc('name_free', { n: name });
      if (e1) throw e1;
      if (!free) throw new Error('That name is taken.');
      pending = { name, backup_email: backup };
      const { error } = await sb.auth.signUp({ email: crypto.randomUUID() + HIDDEN, password });
      if (error) throw new Error(words(error));
    });
  });
  $('account-name').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const name = cleanName($('account-name-input').value);
      if (!name) throw new Error('Type a name first.');
      await makeProfile({ name, backup_email: $('account-name-email').value.trim() || null });
    });
  });
  $('account-backup').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const backup_email = $('account-backup-email').value.trim() || null;
      const { error } = await sb.from('profiles').update({ backup_email }).eq('id', user.id);
      if (error) throw new Error(words(error));
      profile = { ...profile, backup_email };
      say('Saved.');
    });
  });
  $('acct-rename').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const name = cleanName($('acct-name').value);
      if (!name) throw new Error('Type a name first.');
      if (name === profile.name) return;
      await renameAccount(name);
      // The campaign save and the story take the new name too.
      onName(name);
      show('in');
      say('Renamed.');
      onUser();
    });
  });
  $('acct-password').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const old = $('acct-pass-old').value;
      const password = $('acct-pass-new').value;
      if (!old) throw new Error('Type your current password.');
      if (password.length < 6) throw new Error('Six characters or more for the new password.');
      // The current password first, so a device left signed in can't have its password changed by whoever picks it up.
      const { error: e1 } = await sb.auth.signInWithPassword({ email: user.email, password: old });
      if (e1) throw new Error(/Invalid login/i.test(e1.message) ? 'That current password is wrong.' : e1.message);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw new Error(words(error));
      $('acct-pass-old').value = $('acct-pass-new').value = '';
      say('Password changed.');
    });
  });
  $('acct-delete').addEventListener('click', () => show('delete'));
  $('acct-delete-back').addEventListener('click', () => show('in'));
  $('acct-delete-form').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      if (cleanName($('acct-delete-name').value).toLowerCase() !== profile.name.toLowerCase()) throw new Error('Type your name exactly to confirm.');
      const { error } = await sb.rpc('delete_account');
      if (error) throw new Error(words(error));
      // The account is gone on the server; forget it here too. Its unsent playtime goes with it.
      const t = readTime();
      for (const k of Object.keys(t.secs)) if (k.startsWith(`${user.id} `)) delete t.secs[k];
      localStorage.setItem(TIME, JSON.stringify(t));
      await sb.auth.signOut({ scope: 'local' });
      localStorage.removeItem(SYNC);
      user = profile = null;
      label();
      close();
    });
  });
  $('account-out').addEventListener('click', signOut);
  $('account-name-out').addEventListener('click', signOut);
  $('account-keep-here').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      deciding = false;
      onName(profile.name);
      await push();
      close();
    }),
  );
  $('account-keep-cloud').addEventListener('click', (e) => busy(e.currentTarget, async () => take(await cloud())));
}

async function signOut() {
  await sb.auth.signOut();
  // The save stays on this device as its guest save.
  localStorage.removeItem(SYNC);
  user = profile = null;
  label();
  close();
}

// ---------- Name and save ----------

async function makeProfile(p) {
  const { data, error } = await sb.from('profiles').insert({ id: user.id, ...p }).select().single();
  if (error) throw new Error(words(error));
  profile = data;
  pending = null;
  await ready();
}

// Signed in: find the profile (or ask for a name), then settle the save.
async function arrive() {
  const { data, error } = await sb.from('profiles').select().eq('id', user.id).maybeSingle();
  if (error) return;
  profile = data;
  // A new password account brings its name from the form.
  if (!profile && pending) {
    try {
      return await makeProfile(pending);
    } catch (e) {
      pending = null;
      show('name');
      return say(e.message);
    }
  }
  if (!profile) {
    $('account-name-input').value = '';
    $('account-name-email').value = '';
    return show('name');
  }
  await ready();
}

async function ready() {
  label();
  close();
  await sync();
  // The story calls you by your account's name (after the saves are settled, so it never decides between them).
  if (!deciding) onName(profile.name);
  pushTime();
}

const cloud = async () => {
  const { data, error } = await sb.from('saves').select('data, updated_at').eq('id', user.id).maybeSingle();
  if (error) throw error;
  return data;
};

async function sync() {
  let row;
  try {
    row = await cloud();
  } catch {
    // Offline or paused: keep playing on this device, it goes up next save.
    return;
  }
  const local = localStorage.getItem(SAVE_KEY);
  const was = readSync();
  const mine = was.user === user.id;
  if (!row) return local ? push() : writeSync({ user: user.id, at: null, dirty: false });
  if (!local || row.data === local) return take(row);
  // Nothing new on the account since this device last matched it: this device's play goes up.
  if (mine && was.at === row.updated_at) return push();
  // The account moved on elsewhere and this device hasn't played since: take the account's.
  if (mine && !was.dirty) return take(row);
  $('account-keep-here').querySelector('small').textContent = sums(local);
  $('account-keep-cloud').querySelector('small').textContent = sums(row.data);
  deciding = true;
  show('pick');
}

// The account's save onto this device. The page reloads to play it, unless it's already what's here.
function take(row) {
  writeSync({ user: user.id, at: row.updated_at, dirty: false });
  if (localStorage.getItem(SAVE_KEY) === row.data) return close();
  localStorage.setItem(SAVE_KEY, row.data);
  location.reload();
}

// This device's save up to the account. One at a time; a save during an upload goes up straight after.
async function push() {
  if (pushing) return (again = true), pushing;
  const data = localStorage.getItem(SAVE_KEY);
  if (!user || !profile || !data) return;
  pushing = sb.from('saves').upsert({ id: user.id, data }).select('updated_at').single();
  try {
    const { data: row, error } = await pushing;
    if (!error) writeSync({ user: user.id, at: row.updated_at, dirty: localStorage.getItem(SAVE_KEY) !== data });
  } finally {
    pushing = null;
  }
  if (again) {
    again = false;
    await push();
  }
}

// ---------- Playtime (Adrian, Dec 2: only he sees it) ----------

const today = () => new Date().toLocaleDateString('sv');
const readTime = () => {
  try {
    return JSON.parse(localStorage.getItem(TIME)) ?? { device: Math.floor(Math.random() * 1000), secs: {} };
  } catch {
    return { device: Math.floor(Math.random() * 1000), secs: {} };
  }
};

// Rooms and Practice never load Supabase, so every page counts here and the home page or the campaign sends it up.
export function countTime(mode, secs) {
  const who = readSync().user;
  if (!who) return;
  const t = readTime();
  const k = `${who} ${today()} ${mode}`;
  t.secs[k] = (t.secs[k] ?? 0) + secs;
  localStorage.setItem(TIME, JSON.stringify(t));
}

// Sends this device's running total for each day, never an amount to add: the server keeps the larger, so sending twice changes nothing.
const sent = new Map();
async function pushTime() {
  if (!profile) return;
  const { device, secs } = readTime();
  for (const [k, n] of Object.entries(secs)) {
    const [who, day, mode] = k.split(' ');
    if (who !== user?.id || sent.get(k) === n) continue;
    const { error } = await sb.rpc('add_playtime', { d: day, m: mode, dev: device, s: n });
    if (error) continue;
    sent.set(k, n);
    if (day === today()) continue;
    const t = readTime();
    delete t.secs[k];
    localStorage.setItem(TIME, JSON.stringify(t));
  }
}

let timer = 0;
function stored() {
  if (!user || deciding) return;
  writeSync({ ...readSync(), user: user.id, dirty: true });
  clearTimeout(timer);
  timer = setTimeout(push, 2000);
}

// The map's name box renames the account too. Throws 'That name is taken.' when it is.
export async function renameAccount(name) {
  if (!profile || name === profile.name) return;
  const { error } = await sb.from('profiles').update({ name }).eq('id', user.id);
  if (error) throw new Error(words(error));
  profile = { ...profile, name };
  label();
}
export const signedIn = () => !!profile;

// The leaderboard (Dec 8): 'medals' or 'time'. Rows { place, name, score, me }: the top 50 and your own; null offline or on an error.
export async function board(kind) {
  await clientReady;
  if (!sb) return null;
  // Waits for a stored session to come back, so your own row is marked.
  await sb.auth.getSession();
  const { data, error } = await sb.rpc('board', { kind });
  return error ? null : data;
}

// `onName(name)`: the account's name, for the campaign save. Only on the home page and the campaign: never mid-room.
export async function startAccount(setName) {
  onName = setName;
  wire();
  onStore(stored);
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    sb = createClient(BASE, KEY);
    clientLoaded();
  } catch {
    // No network or no CDN: guest only, as before accounts.
    $('account-open').hidden = true;
    clientLoaded();
    return;
  }
  // Back from Google (or a link) lands here signed in; so does a stored session.
  sb.auth.onAuthStateChange((event, session) => {
    const was = user?.id;
    user = session?.user ?? null;
    if (user && user.id !== was) setTimeout(arrive);
    if ((user?.id ?? null) !== (was ?? null)) setTimeout(onUser);
    if (event === 'USER_UPDATED' && profile && !$('account').hidden) show('in');
  });
  addEventListener('pagehide', () => readSync().dirty && push());
  setInterval(pushTime, 60000);
}
