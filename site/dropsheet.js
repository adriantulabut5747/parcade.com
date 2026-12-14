// Dev (Dec 14): the airdrop board. Every crate gun and power-up played on the real rules (sim.js), drawn by the game's own code (fx.js,
// drops.js, guns.js, heroes.js, art.js), one at a time on a lit stage with its sound. dropsheet.html runs it (its head says
// how the artifact is bundled). ?only=laser starts on one thing and holds it (stills for /rate: wait, then shoot the page);
// &crate=1 shows a gun's crate; &leave=1 leaves the crate to break.
import * as S from './sim.js';
import * as Fx from './fx.js';
import * as Art from './art.js';
import { stampHero, drawGun, setSpriteScale, MUZZLE } from './heroes.js';
import { play, setQuiet, unlockAudio } from './audio.js';

const q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const STEP = 1000 / S.STEPS_PER_SEC;
const FLOOR = 410;
// ?view=l,t,w,h zooms in (stills).
const VIEW = q.get('view') ? Object.fromEntries(q.get('view').split(',').map((v, i) => [['l', 't', 'w', 'h'][i], +v])) : { l: 150, t: 175, w: 660, h: 372 };
const GUN_ITEMS = S.ITEMS.map((it, i) => [it, i]).filter(([it]) => it.gun !== undefined);
const POWER_ITEMS = S.ITEMS.map((it, i) => [it, i]).filter(([it]) => it.gun === undefined);

// What each does, in a line (the numbers are on the bars).
const LINE = {
  rifle: 'The service rifle: steady, even push.',
  carbine: 'Quicker and lighter than the rifle, shorter reach, more rounds.',
  battle: 'Slow, hard, far: the heaviest round of the three.',
  shotgun: 'The double: five pellets, the most push of any shotgun.',
  sawnoff: 'Cut short: a wide close blast, gone in a few steps.',
  pump: 'Three tight pellets that carry further; worked after each shot.',
  rocket: 'A blast that throws everyone near it, you too.',
  minigun: 'Six barrels, the fastest rattle, light push per round.',
  drum: 'Drum-fed: a little slower, each round shoves more.',
  belt: 'Belt-fed: heavier rounds, the most of the three machine guns.',
  flame: 'A short stream of fire that keeps shoving.',
  laser: 'Through every wall, screen and body in line, and wide.',
  crescent: 'A thrown blade: out, a turn, back through them again.',
  refresh: 'Both skills ready at once.',
  shield: 'Two hits stopped, or ten seconds.',
  heavy: 'Half the knockback for ten seconds.',
  life: 'One more life. Rare.',
  boots: 'A third jump for fifteen seconds.',
  golden: 'Double push on every shot for ten seconds.',
  giant: 'Twice the size, harder shots, for eight seconds.',
  lowg: 'Everyone floats for eight seconds.',
  meteor: 'Rocks rain on the arena. Rare, late in a long round.',
  borrow: 'A random gear over your L. Use it in 20 s or it goes; your own L waits underneath.',
  adren: 'No wait on the dash for six seconds.',
};

// ---------- The stage ----------
const stage = $('stage');
const g = stage.getContext('2d');
let s;
let me;
let foes;
let scene = null;
let sceneAt = 0;
let stepAt = 0;
let bake = null;
let auto = !q.get('only');
let leave = !!q.get('leave');
const order = [...GUN_ITEMS, ...POWER_ITEMS].map(([it, i]) => ({ id: it.id, i }));

function fresh() {
  s = S.newGame();
  s.choice = 0;
  me = S.addPlayer(s, 0);
  me.hero = S.SNIPER;
  foes = [S.addPlayer(s, 1), S.addPlayer(s, 2)];
  foes[0].hero = S.TRAPPER;
  foes[1].hero = S.BOURBON;
  S.startRound(s);
  s.drop = 1e9;
  s.fx = [];
  for (const p of s.players) Object.assign(p, { lives: 99, i: 0, h2: null });
  place();
}
function place() {
  Object.assign(me, { x: 345, y: FLOOR, vx: 0, vy: 0, g: true, f: 1, i: 0, c: 0, gun: S.PISTOL, ammo: 0 });
  foes.forEach((p, k) => Object.assign(p, { x: 480 + k * 130, y: FLOOR, vx: 0, vy: 0, g: true, f: -1, i: 0 }));
}

function start(entry) {
  fresh();
  scene = entry;
  sceneAt = 0;
  const it = S.ITEMS[entry.i];
  if (it.gun === undefined || entry.crate) {
    // Over the open end of the main floor, nothing above it; the others stand back at the left.
    me.x = 470;
    S.dropCrate(s, entry.i, { x: 610, y: FLOOR });
    s.crates[0].y = 230;
    foes.forEach((p, k) => Object.assign(p, { x: 300 + k * 60, f: 1 }));
  }
  for (const el of document.querySelectorAll('.tile')) el.classList.toggle('on', el.dataset.id === entry.id);
  $('name').textContent = it.name;
  $('line').textContent = LINE[it.id] ?? '';
  stats(it);
}

// One step of the scene's script: what the shooter presses.
function script() {
  const it = S.ITEMS[scene.i];
  const t = sceneAt;
  if (it.gun !== undefined && !scene.crate) {
    // Fire for 2.6 s, rest, set everyone back.
    if (t === 0) Object.assign(me, { gun: it.gun, ammo: 999, c: 0 });
    if (t % Math.round(4.2 * S.STEPS_PER_SEC) === 0 && t) {
      place();
      Object.assign(me, { gun: it.gun, ammo: 999, c: 0 });
    }
    return t % Math.round(4.2 * S.STEPS_PER_SEC) < 2.6 * S.STEPS_PER_SEC ? S.KEY.SHOOT : 0;
  }
  const c = s.crates[0];
  if (c?.g && leave && c.t > 75) c.t = 75;
  if (!c) {
    // Taken: show it worn; a gun fires.
    scene.took ??= t;
    if (it.id === 'borrow' && t - scene.took === 20) return S.KEY.SKILL2;
    return it.gun !== undefined && t - scene.took > 15 && t - scene.took < 80 ? S.KEY.SHOOT : 0;
  }
  if (c.g && !leave && (scene.landed ??= t) && t - scene.landed > 22) return S.KEY.RIGHT;
  return 0;
}

function tick() {
  const keys = script();
  // The kick walks him back; the board holds him in the picture.
  if (!scene.crate && me.x < 330) me.x = 330;
  S.step(s, (id) => (id === 0 ? keys : 0));
  sceneAt++;
  for (const f of s.fx) Fx.trigger(f);
  s.fx = [];
  for (const p of foes) if (p.y > 700) Object.assign(p, { lives: 99 });
  me.lives = 99;
  // The scene's length, then the next (auto) or again.
  const it = S.ITEMS[scene.i];
  const long = it.gun !== undefined && !scene.crate ? 8.4 : 9.5;
  if (sceneAt > long * S.STEPS_PER_SEC) {
    const k = order.findIndex((e) => e.id === scene.id);
    start(auto ? order[(k + 1) % order.length] : scene);
  }
}

const COLOR = ['#3aa8e0', '#d8453a', '#e0a53a'];
function heroOf(p, now) {
  return {
    id: p.id, hero: p.hero, color: COLOR[p.id], f: p.f, x: p.x, y: p.y, vx: p.vx, vy: p.vy, ground: p.g, gun: p.gun, flashGun: p.gun,
    flash: Fx.flashOf(p.id, now), alpha: p.i > 0 ? 0.6 : 1, t: now, j: p.j, shield: p.sh, giant: p.gi > 0, boots: p.rb > 0, heavy: p.hv > 0,
    golden: p.gb > 0, noGun: Fx.gunRising(p.id), name: '', label: '',
  };
}

function size() {
  const r = stage.getBoundingClientRect();
  const k = Math.min(2, devicePixelRatio || 1);
  stage.width = Math.round(r.width * k);
  stage.height = Math.round(r.height * k);
  bake = Art.bakeArena(VIEW, (stage.width / VIEW.w) >= 1.5 ? 2 : 1.5, 0);
}

function draw(now) {
  const k = stage.width / VIEW.w;
  const [sx, sy] = Fx.takeShake();
  g.setTransform(k, 0, 0, k, (-VIEW.l + sx) * k, (-VIEW.t + sy) * k);
  g.drawImage(bake, VIEW.l - Art.SHAKE_ROOM, VIEW.t - Art.SHAKE_ROOM, VIEW.w + Art.SHAKE_ROOM * 2, VIEW.h + Art.SHAKE_ROOM * 2);
  Art.drawLavaBack(g, VIEW, now);
  for (const c of s.crates) Fx.drawCrate(g, c, now);
  for (const p of s.players) {
    Fx.noteHero(p.id, p.x, p.y, p.f, p.hero);
    if (p.adr > 0) Fx.drawAdrenaline(g, p.x, p.y, now);
    stampHero(g, heroOf(p, now));
  }
  for (const b of s.bullets) Fx.drawBullet(g, b, b.x);
  for (const r of s.rocks) Fx.drawRock(g, r);
  Fx.drawEffects(g, now);
  Art.drawLavaFront(g, VIEW, now);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

function frame(now) {
  stepAt ||= now;
  for (let n = 0; now - stepAt >= STEP && n < 4; n++) {
    stepAt += STEP;
    tick();
  }
  if (now - stepAt > 200) stepAt = now;
  draw(now);
  requestAnimationFrame(frame);
}

// ---------- Numbers ----------
const crateGuns = GUN_ITEMS.map(([it]) => S.GUNS[it.gun]);
const reach = (gn) => (gn.beam ? 960 : gn.name === 'Crescent' ? 270 : gn.speed * gn.life);
const BARS = [
  ['Push a shot', (gn) => gn.knock * (gn.pellets?.length ?? 1)],
  ['Shots / s', (gn) => S.STEPS_PER_SEC / gn.cool],
  ['Reach', reach],
  ['Rounds', (gn) => gn.ammo],
];
function stats(it) {
  const el = $('bars');
  if (it.gun === undefined) {
    el.innerHTML = '';
    return;
  }
  const gn = S.GUNS[it.gun];
  el.innerHTML = BARS.map(([label, f]) => {
    const most = Math.max(...crateGuns.map(f));
    const v = f(gn);
    return `<div class="bar"><span>${label}</span><i style="--w:${((v / most) * 100).toFixed(0)}%"></i><b>${label === 'Reach' ? Math.round(v) + ' px' : Math.round(v * 10) / 10}</b></div>`;
  }).join('');
}

// ---------- Tiles ----------
function tile(it, i, box) {
  const b = document.createElement('button');
  b.className = 'tile';
  b.dataset.id = it.id;
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 120;
  const t = c.getContext('2d');
  if (it.gun !== undefined) {
    const m = MUZZLE[it.gun] ?? 36;
    const k = 205 / (m + 16);
    t.setTransform(k, 0, 0, k, 120 - ((m - 12) / 2) * k, 64);
    drawGun(t, it.gun, 0, 400);
  } else {
    t.setTransform(3.1, 0, 0, 3.1, 120, 108);
    // Twice: the first starts its landing squash, the second is long after.
    const c0 = { id: 9000 + i, i, x: 0, y: 0, g: true, t: 999 };
    Fx.drawCrate(t, c0, 0);
    t.clearRect(-60, -60, 120, 120);
    Fx.drawCrate(t, c0, 5000);
  }
  b.append(c, Object.assign(document.createElement('span'), { textContent: it.name }));
  b.addEventListener('click', () => {
    auto = false;
    $('auto').setAttribute('aria-pressed', 'false');
    start({ id: it.id, i, crate: box.id === 'crate-guns' });
  });
  box.append(b);
}

{
  setSpriteScale(3);
  for (const [it, i] of GUN_ITEMS) tile(it, i, $('guns'));
  for (const [it, i] of POWER_ITEMS) tile(it, i, $('powers'));
  $('sound').addEventListener('click', (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', on);
    if (on) unlockAudio();
    setQuiet(!on);
    if (on) play('pick');
  });
  setQuiet(true);
  $('auto').addEventListener('click', (e) => {
    auto = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', auto);
  });
  $('auto').setAttribute('aria-pressed', auto);
  $('leave').addEventListener('click', (e) => {
    leave = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', leave);
    start(scene);
  });
  $('drop').addEventListener('click', () => start({ ...scene, crate: true }));
  new ResizeObserver(size).observe(stage);
  size();
  const first = order.find((e) => e.id === (q.get('only') ?? 'laser')) ?? order[0];
  start({ ...first, crate: !!q.get('crate') });
  $('leave').setAttribute('aria-pressed', leave);
  requestAnimationFrame(frame);
  document.title = 'ready';
}
