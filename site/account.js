// Accounts (Adrian, Nov 30): play as a guest as before, or sign in with Google (his preference) or a Parcade name and password, and the
// campaign save follows you between devices. Supabase holds it (supabase/schema.sql). localStorage stays the working copy, so the game
// never waits on the network and plays on offline; a signed-in save goes up a moment after each storeSave.
// His calls: names unique; a backup email is optional and only a note (nothing is ever sent, he recovers accounts by hand); a password
// account can link Google as its backup way in; when this device's save and the account's differ, the player picks; settings stay per device.
import { frameEl } from './frames.js';
import { SAVE_KEY, STOPS, cleanName, loadSave, medalPoints, onStore, rankOf } from './campaign.js';
import { SNIPER } from './sim.js';

const BASE = 'https://ymqahywiioykocwwhfcw.supabase.co';
// Public by design: Row Level Security keeps every player inside their own rows. The secret key never goes in this repo.
const KEY = 'sb_publishable_cmBapiOxOK7SzfNBOyyZVQ_IXwzrYDS';
// Password accounts sign in by name: Supabase wants an email, so each gets a hidden one nobody sees or receives mail at.
const HIDDEN = '@players.parcade.invalid';
// Which account this device last matched, the account's save time then, and whether this device has played since.
const SYNC = 'parcade-sync';
// Seconds played on this device, per account, day and mode, and this device's number.
const TIME = 'parcade-time';
// Set once "Play as guest" is picked on the Card: this device doesn't ask again until someone signs in here.
const GUEST = 'parcade-guest';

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

// Ink (Dec 10): one screen at a time in one panel; its error line moves into the screen's own slot, above its main button.
const TITLES = { start: '', out: 'Sign in', make: 'Create an account', name: 'Your name', in: 'Your account', pick: 'Keep which save?', delete: 'Delete account', recovery: 'Your recovery code', welcome: '', forgot: 'New password' };
let shown = '';
function show(part) {
  shown = part;
  for (const el of document.querySelectorAll('.account-part')) el.hidden = el.dataset.part !== part;
  $('account-title').textContent = TITLES[part];
  $('account-title').hidden = !TITLES[part];
  $('account').querySelector('.account-panel').dataset.part = part;
  // A new account must pick a name, a new code must be seen, two saves must be settled: no Close on those.
  // The first card (Dec 14, Adrian): no Close either; Google, your name or Play as guest are the only ways on.
  $('account-back').hidden = ['start', 'name', 'pick', 'recovery', 'welcome'].includes(part);
  say('');
  // .account-part: the panel itself carries data-part too, and its first slot is Sign in's.
  const slot = document.querySelector(`.account-part[data-part="${part}"] .acct-err-slot`);
  if (slot) slot.append($('account-error'));
  $('account').hidden = false;
  if (part === 'in') {
    $('account-who').textContent = `Signed in as ${profile.name}${hasGoogle() ? ' with Google' : ''}.`;
    $('acct-me-name').textContent = $('acct-name-v').textContent = profile.name;
    $('acct-name').value = profile.name;
    $('account-backup-email').value = profile.backup_email ?? '';
    $('acct-email-v').textContent = profile.backup_email || 'Not set';
    $('acct-email-do').textContent = profile.backup_email ? 'Change' : 'Add';
    $('acct-pass-old').value = $('acct-pass-new').value = '';
    $('acct-pass-row').hidden = !hasPassword();
    $('acct-google-v').textContent = hasGoogle() ? 'Linked' : 'Not linked';
    $('account-link').hidden = hasGoogle();
    for (const f of document.querySelectorAll('.acct-edit')) f.hidden = true;
    const face = $('acct-face');
    const g = face.getContext('2d');
    g.clearRect(0, 0, face.width, face.height);
    if ($('hub-avatar')) g.drawImage($('hub-avatar'), 0, 0, face.width, face.height);
    frameEl($('acct-face-box'), $('hub-avatar-box')?.dataset.frame);
    $('acct-code-v').textContent = '–';
    sb.rpc('recovery_made').then(({ data }) => ($('acct-code-v').textContent = data ? `Made ${new Date(data).toLocaleDateString('en', { month: 'short', day: 'numeric' })}` : 'Not made'));
    stats();
  }
  if (part === 'delete') $('acct-delete-name').value = '';
  if (part === 'make') fillMake();
  if (part === 'welcome') fillWelcome();
  $('account').querySelector(`[data-part="${part}"] input:not([type="checkbox"]), [data-part="${part}"] .key-gold`)?.focus({ preventScroll: true });
}

// ---------- Create an account: the live checks (Adrian's picks, Dec 10) ----------
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const tell = (el, text, tone = '') => {
  el.textContent = text;
  el.className = `acct-says${tone ? ` ${tone}` : ''}`;
};
// Four steps, a password of anything 8 or more long (his call: no rules), scored by length and mix.
function strength(el, pw) {
  const mix = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((r) => r.test(pw)).length;
  const n = !pw ? 0 : pw.length < 8 ? 1 : Math.min(4, 1 + (pw.length >= 12) + (mix >= 2) + (mix >= 3 || pw.length >= 16));
  el.dataset.n = n;
  el.querySelector('small').textContent = ['', 'Weak', 'Fair', 'Good', 'Strong'][n];
}
const matchSays = (el, a, b) => (b ? tell(el, a === b ? 'Passwords match.' : 'Passwords don’t match.', a === b ? 'ok' : 'bad') : tell(el, ''));
// The guest save that comes with a new account, said plainly.
function fillMake() {
  const save = loadSave();
  const area = STOPS[Math.min(save.done ?? 0, STOPS.length - 1)]?.area;
  const bosses = Object.keys(save.medals ?? {}).length;
  $('make-guest').hidden = !save.done;
  $('make-guest').querySelector('span').innerHTML = `Your guest save comes with you: <b>Area ${area}</b>, ${bosses} ${bosses === 1 ? 'boss' : 'bosses'} beaten.`;
}
let nameAsk = 0;
function checkName() {
  const raw = $('account-make-name').value;
  $('make-count').textContent = `${raw.length} / 12`;
  const name = cleanName(raw);
  const ask = ++nameAsk;
  if (!raw) return tell($('make-name-says'), '');
  if (name.length < 3) return tell($('make-name-says'), '3 to 12 letters.', 'bad');
  setTimeout(async () => {
    if (ask !== nameAsk || !sb) return;
    const { data: free } = await sb.rpc('name_free', { n: name });
    if (ask === nameAsk) tell($('make-name-says'), free ? 'This name is free.' : 'That name is taken.', free ? 'ok' : 'bad');
  }, 350);
}
function checkPasswords(pass, pass2, says, meter, match) {
  const pw = pass.value;
  if (meter) strength(meter, pw);
  if (says) tell(says, !pw || pw.length >= 8 ? '8 or more characters.' : `${8 - pw.length} more character${8 - pw.length === 1 ? '' : 's'} needed.`, pw && pw.length < 8 ? 'bad' : '');
  matchSays(match, pw, pass2.value);
}

// ---------- The recovery code: 16 letters and digits with no look-alikes, shown in fours ----------
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let code = '';
let afterCode = 'welcome';
async function newCode(then) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const fresh = [...bytes].map((b) => CODE_ABC[b % CODE_ABC.length]).join('');
  const { error } = await sb.rpc('set_recovery', { code: fresh });
  if (error) throw new Error(error.message);
  code = fresh;
  afterCode = then;
  const parts = code.match(/.{4}/g);
  $('rec-code').innerHTML = parts.map((g) => `<b>${g}</b>`).join('<i>-</i>');
  $('rec-saved').checked = false;
  $('rec-go').disabled = true;
  show('recovery');
}
const dashed = () => code.match(/.{4}/g).join('-');

function fillWelcome() {
  const save = loadSave();
  const points = medalPoints(save);
  const rank = rankOf(points);
  $('welcome-name').textContent = profile.name;
  // A long name (up to 12) shrinks to fit the column instead of running off it.
  $('welcome-name').style.setProperty('--n', Math.max(5, profile.name.length));
  $('welcome-gem').className = `lb-gem${rank ? ` medal-${rank.tier}` : ''}`;
  $('welcome-rank').textContent = rank ? `${rank.label} · ${points} pts` : 'Unranked for now';
  $('welcome-rank-text').textContent = rank ? 'Your place on the board counts from today.' : 'Beat a boss on any difficulty to get your place on the board.';
  const area = STOPS[Math.min(save.done ?? 0, STOPS.length - 1)]?.area;
  const bosses = Object.keys(save.medals ?? {}).length;
  $('welcome-save').textContent = save.done ? `Area ${area}, ${bosses} ${bosses === 1 ? 'boss' : 'bosses'}. Sign in on any device and carry on.` : 'Sign in on any device and carry on.';
  // Loaded on demand: a static import here would change the order the art modules load in.
  import('./bosscard.js').then(({ drawStance }) => requestAnimationFrame(() => drawStance($('welcome-art'), SNIPER)));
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
// The start screen's press, signed out (trail.js `lift`).
export const openStartCard = () => show('start');

function label() {
  // Under your name at the top bar's right (Dec 8): the name is already above it.
  $('account-open').textContent = profile ? 'Signed in' : 'Guest · Sign in';
}

async function busy(btn, job) {
  btn.disabled = true;
  try {
    // The Card shows before the account client has loaded.
    await clientReady;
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
  if (/Invalid login/i.test(error.message)) return 'That name and password don’t match.';
  return error.message;
}

function wire() {
  $('account-open').addEventListener('click', () => show(profile ? 'in' : user ? 'name' : 'start'));
  // Back from the delete check is back to the account, not out of the panel.
  const showing = (part) => !document.querySelector(`[data-part="${part}"]`).hidden;
  // Signed out, Close on Sign in or Create goes back to the first card, so guest stays the only way out (Dec 14, Adrian).
  $('account-back').addEventListener('click', () => (showing('delete') ? show('in') : showing('forgot') ? show('out') : !user && (showing('out') || showing('make')) ? show('start') : close()));
  $('account-to-forgot').addEventListener('click', () => show('forgot'));
  $('account-make-google').addEventListener('click', () => $('account-google').click());
  // An eye on each password shows it; Caps Lock says so while a password field has the keys.
  for (const eye of document.querySelectorAll('#account .acct-eye'))
    eye.addEventListener('click', () => {
      const input = eye.previousElementSibling;
      input.type = input.type === 'password' ? 'text' : 'password';
      eye.classList.toggle('on', input.type === 'text');
      eye.setAttribute('aria-label', input.type === 'text' ? 'Hide the password' : 'Show the password');
    });
  for (const input of document.querySelectorAll('#account .acct-pw input'))
    for (const type of ['keydown', 'keyup'])
      input.addEventListener(type, (e) => {
        const caps = e.getModifierState?.('CapsLock');
        const note = input.closest('.account-part')?.querySelector('.acct-caps');
        if (note && caps !== undefined) note.hidden = !caps;
      });
  $('account-make-name').addEventListener('input', checkName);
  $('account-make-email').addEventListener('blur', () => {
    const v = $('account-make-email').value.trim();
    tell($('make-email-says'), v && !EMAIL.test(v) ? 'That isn’t an email address.' : 'Only used to prove the account is yours.', v && !EMAIL.test(v) ? 'bad' : '');
  });
  for (const id of ['account-make-pass', 'account-make-pass2']) $(id).addEventListener('input', () => checkPasswords($('account-make-pass'), $('account-make-pass2'), $('make-pass-says'), $('make-strength'), $('make-match')));
  for (const id of ['forgot-pass', 'forgot-pass2']) $(id).addEventListener('input', () => checkPasswords($('forgot-pass'), $('forgot-pass2'), null, $('forgot-strength'), $('forgot-match')));
  // Your account's rows: a small action opens the row's field under it.
  for (const b of document.querySelectorAll('#account [data-edit]'))
    b.addEventListener('click', () => {
      const form = $(b.dataset.edit);
      const open = form.hidden;
      for (const f of document.querySelectorAll('.acct-edit')) f.hidden = true;
      form.hidden = !open;
      if (open) form.querySelector('input')?.focus();
    });
  $('acct-newcode').addEventListener('click', (e) => busy(e.currentTarget, () => newCode('in')));
  $('rec-saved').addEventListener('change', () => ($('rec-go').disabled = !$('rec-saved').checked));
  $('rec-go').addEventListener('click', () => (afterCode === 'in' ? show('in') : show('welcome')));
  $('rec-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(dashed());
      say('Copied.');
    } catch {
      say('Copy it by hand: select the code above.');
    }
  });
  $('rec-file').addEventListener('click', () => {
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([`Parcade recovery code for ${profile?.name ?? 'your account'}: ${dashed()}\nWith your name, it sets a new password if you lose yours.\n`], { type: 'text/plain' })),
      download: 'parcade-recovery-code.txt',
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('welcome-go').addEventListener('click', close);
  $('welcome-acct').addEventListener('click', () => show('in'));
  $('forgot-form').addEventListener('submit', (e) => {
    e.preventDefault();
    busy(e.submitter, async () => {
      const handle = cleanName($('forgot-name').value);
      const typed = $('forgot-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const password = $('forgot-pass').value;
      if (!handle || typed.length !== 16) throw new Error('Type your name and the 16 letters of your code.');
      if (password.length < 8) throw new Error('Eight characters or more for the password.');
      if (password !== $('forgot-pass2').value) throw new Error('The two passwords don’t match.');
      const { data: ok, error } = await sb.rpc('reset_with_code', { handle, code: typed, password });
      if (error) throw new Error(error.message);
      if (!ok) throw new Error('That name and code don’t match.');
      const { data: email } = await sb.rpc('login_email', { handle });
      const { error: e2 } = await sb.auth.signInWithPassword({ email, password });
      if (e2) throw new Error(words(e2));
    });
  });
  $('account-to-name').addEventListener('click', () => show('out'));
  $('account-guest').addEventListener('click', () => (localStorage.setItem(GUEST, '1'), close()));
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
      if (!email) throw new Error('That name and password don’t match.');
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
      if (name.length < 3) throw new Error('A name of 3 to 12 letters.');
      if (backup && !EMAIL.test(backup)) throw new Error('That isn’t an email address.');
      if (password.length < 8) throw new Error('Eight characters or more for the password.');
      if (password !== $('account-make-pass2').value) throw new Error('The two passwords don’t match.');
      const { data: free, error: e1 } = await sb.rpc('name_free', { n: name });
      if (e1) throw e1;
      if (!free) throw new Error('That name is taken.');
      pending = { name, backup_email: backup, made: true };
      // Not crypto.randomUUID: it exists only on https and localhost, and the LAN address (http://192.168…) is neither.
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
      const { error } = await sb.auth.signUp({ email: id + HIDDEN, password });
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
      show('in');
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
      if (password.length < 8) throw new Error('Eight characters or more for the new password.');
      // The current password first, so a device left signed in can't have its password changed by whoever picks it up.
      const { error: e1 } = await sb.auth.signInWithPassword({ email: user.email, password: old });
      if (e1) throw new Error(/Invalid login/i.test(e1.message) ? 'That current password is wrong.' : e1.message);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw new Error(words(error));
      $('acct-pass-old').value = $('acct-pass-new').value = '';
      $('acct-password').hidden = true;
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

// made: a password account just made on Create, which gets its recovery code and the welcome next (Ink, Dec 10).
async function makeProfile({ made = false, ...p }) {
  const { data, error } = await sb.from('profiles').insert({ id: user.id, ...p }).select().single();
  if (error) throw new Error(words(error));
  profile = data;
  pending = null;
  await ready();
  if (!made || deciding) return;
  // Before supabase/schema.sql's recovery code is on the server, the account is still made: the welcome comes straight after.
  try {
    await newCode('welcome');
  } catch {
    show('welcome');
  }
}

// Signed in: find the profile (or ask for a name), then settle the save.
async function arrive() {
  const { data, error } = await sb.from('profiles').select().eq('id', user.id).maybeSingle();
  if (error) return;
  profile = data;
  touch();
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
  localStorage.removeItem(GUEST);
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

// Signed in, a name changes once per 7 days (Dec 12, Adrian). supabase/schema.sql's trigger holds it (profiles.renamed_at); this says so
// first. The date you may change it again, or null.
const RENAME_DAYS = 7;
export function renameWait() {
  const at = profile?.renamed_at ? Date.parse(profile.renamed_at) + RENAME_DAYS * 864e5 : 0;
  return at > Date.now() ? new Date(at) : null;
}
export const renameWaitWords = (d) => `You can change your name again on ${d.toLocaleDateString('en', { month: 'long', day: 'numeric' })}.`;

// The map's name box renames the account too. Throws 'That name is taken.' when it is, or the wait while it can't change yet.
export async function renameAccount(name) {
  if (!profile || name === profile.name) return;
  const wait = renameWait();
  if (wait) throw new Error(renameWaitWords(wait));
  const { error } = await sb.from('profiles').update({ name }).eq('id', user.id);
  if (error) throw new Error(words(error));
  profile = { ...profile, name, renamed_at: new Date().toISOString() };
  label();
}
export const signedIn = () => !!profile;

// The leaderboard (Dec 8): 'medals' or 'time'. Rows { place, name, score, me, points, wear }: the top 100 and your own; null offline or on
// an error. points and wear come with schema.sql's Dec 12 part; before it's run they're missing and the rows still work.
export async function board(kind) {
  await clientReady;
  if (!sb) return null;
  // Waits for a stored session to come back, so your own row is marked.
  await sb.auth.getSession();
  const { data, error } = await sb.rpc('board', { kind });
  return error ? null : data;
}

// Tora's gallery in Lantern Row (Dec 17, Adrian): its own board, a chalkboard by the stall. Rows { place, name, score, me }: the top 10 and your
// own; null offline or before schema.sql's Dec 17 part is run.
export async function galleryBoard() {
  await clientReady;
  if (!sb) return null;
  await sb.auth.getSession();
  const { data, error } = await sb.rpc('gallery_board');
  return error ? null : data;
}
// A round's score, signed in only; the database keeps your best.
export async function galleryShot(score) {
  if (profile && score > 0) await sb.rpc('gallery_shot', { s: score });
}

// ---------- Player cards and friends (Dec 11, Adrian: "we can stalk other players as well"; supabase/schema.sql, its last part) ----------
// Each resolves to null offline, signed out where it needs you, or before that SQL has been run (`missing` then says so).
let missing = false;
export const cardsMissing = () => missing;
const call = async (fn, args) => {
  await clientReady;
  if (!sb) return null;
  await sb.auth.getSession();
  const { data, error } = await sb.rpc(fn, args);
  // PGRST202: no such function yet (the SQL hasn't been run).
  if (error?.code === 'PGRST202' || /function .* does not exist|Could not find the function/i.test(error?.message ?? '')) missing = true;
  return error ? null : data;
};
// Anyone's card by name: { name, title, joined, last_seen, medals, done, wear, gear_k, gear, diff, points, place, secs, friend, me }.
export async function playerCard(name) {
  const rows = await call('player_card', { n: name });
  return rows?.[0] ?? null;
}
// Add (keep) or drop a friend; their state after it, or null when it couldn't be done.
export const befriend = (name, keep) => (profile ? call('befriend', { n: name, keep }) : Promise.resolve(null));
// [{ name, title, last_seen, points, wear, secs }] (wear and secs after schema.sql's Dec 12 part), most recently seen first.
export const myFriends = () => (profile ? call('my_friends', {}) : Promise.resolve(null));
// A heart (1) or a broken heart (-1) on their card, once, forever (Dec 12, Adrian); the one that stands, or null.
export const react = (name, kind) => (profile ? call('react', { n: name, k: kind }) : Promise.resolve(null));
// Your mail (Dec 12): [{ kind: 'heart' | 'added', name, at }], newest first; null signed out, offline or before schema.sql's my_mail.
export const myMail = () => (profile ? call('my_mail', {}) : Promise.resolve(null));
// The Lobby's news from Supabase's news table (Dec 12): [{ at, tag, title, body, area }], newest first; null offline or before the SQL.
export async function news() {
  await clientReady;
  if (!sb) return null;
  const { data, error } = await sb.from('news').select('at, tag, title, body, area').eq('live', true).order('at', { ascending: false }).order('id', { ascending: false }).limit(8);
  return error ? null : data;
}
export const myName = () => profile?.name ?? null;
export const myTitle = () => profile?.title ?? null;
// Your title on your card ('Recruit' ... 'Crimson', schema.sql's list); false when it didn't save.
export async function setTitle(title) {
  if (!profile) return false;
  const { error } = await sb.from('profiles').update({ title }).eq('id', user.id);
  if (error) return false;
  profile = { ...profile, title };
  return true;
}
// Online: the game ticks your last_seen once a minute while it's open and showing.
const touch = () => profile && !document.hidden && !missing && sb.rpc('touch').then(({ error }) => error?.code === 'PGRST202' && (missing = true));

// `onName(name)`: the account's name, for the campaign save. Only on the home page and the campaign: never mid-room.
export async function startAccount(setName) {
  onName = setName;
  wire();
  onStore(stored);
  // The Card (Dec 8): on the plain home page, to a visitor with no stored session (Supabase keeps it under sb-…) who hasn't picked guest.
  // Not on dev links, and not on the way back from Google (?code=).
  const fresh = ['', '?campaign=1'].includes(location.search) && !location.hash.includes('access_token') && !localStorage.getItem(GUEST) && !Object.keys(localStorage).some((k) => k.startsWith('sb-'));
  // The start screen first (Dec 17, Adrian): up, its first press opens the card over its still (trail.js `lift`).
  const title = $('hub-title');
  if (fresh && title && !title.hidden) title.classList.add('ask');
  else if (fresh) show('start');
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    sb = createClient(BASE, KEY);
    clientLoaded();
  } catch {
    // No network or no CDN: guest only, as before accounts.
    $('account-open').hidden = true;
    title?.classList.remove('ask');
    close();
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
  setInterval(touch, 60000);
  addEventListener('visibilitychange', touch);
}
