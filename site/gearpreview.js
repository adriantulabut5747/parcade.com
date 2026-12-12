// The bag's gear preview (Dec 12, Adrian: "a training area ... the default skin of sniper, using the skill, simple but effective"; a plain
// Parcademy soldier as the dummy). A small floor where you, in your own look, use the gear you're on at the level you're looking at,
// over and over. The game's own rules (sim.js step), bodies (heroes.js stampHero) and gear drawings (fx.js); tools/tips/rec.js the model.
// shortcut: draws only what these scenes need, copied from client.js's draw (no light, no particles, no sound); a recorded clip per gear
// replaces it once the scenes are settled (his plan).
import * as S from './sim.js';
import { stampHero } from './heroes.js';
import * as Fx from './fx.js';
import { castMs } from './casts.js';

const FL = 200;
// The camera: a 310 x 215 window on the floor.
const VIEW = { x: 45, y: 25, w: 310, h: 215 };
const YOU = 90;
const DUMMY = 91;
const YOU_X = 110;
const SOLDIER = '#c94a3c';
const RED = '#ff5a4d';
const STEP_MS = 1000 / S.STEPS_PER_SEC;
const K = { D: S.KEY.RIGHT, A: S.KEY.LEFT, J: S.KEY.SHOOT, K: S.KEY.SKILL, L: S.KEY.SKILL2 };

// Each gear's script: [steps, keys held]. L is the gear (on L, as the campaign has it); the rifle is K.
const wait = (n) => [n, []];
const SCRIPTS = {
  [S.SNIPER]: [wait(12), [1, ['K']], wait(14), [1, ['J']], wait(30), [1, ['J']], wait(40)],
  [S.NINJA]: [wait(12), [1, ['L']], [22, ['D']], wait(8), [1, ['L']], wait(40)],
  [S.SPRINTER]: [wait(12), [1, ['L']], wait(10), [1, ['J']], wait(16), [1, ['J']], wait(40)],
  [S.SHIFTER]: [wait(12), [1, ['L']], [20, ['D']], wait(50)],
  [S.AQUILLES]: [wait(12), [1, ['L']], [40, ['D']], wait(40)],
  [S.SHADE]: [wait(12), [1, ['L']], wait(24), [1, ['J']], wait(60)],
  [S.SEEDEA]: [wait(12), [1, ['L']], wait(16), [18, ['D']], wait(50)],
  [S.CASSIO]: [wait(12), [1, ['L']], [18, ['D']], [1, ['L']], wait(50)],
  [S.DEXTAR]: [wait(12), [1, ['L']], wait(20), [1, ['L']], wait(50)],
  [S.MAE]: [wait(12), [1, ['L']], [24, ['A']], wait(6), [1, ['L']], wait(50)],
};
const PLAIN = [wait(12), [1, ['L']], wait(96)];
// What the dummy does, by step (Dec 12, Adrian): fire into Bourbon's wall so you see it stop bullets; walk into the bear trap once it's down.
const FOE = {
  [S.BOURBON]: (t) => (t >= 34 && t < 96 ? S.KEY.SHOOT : 0),
  [S.POACHER]: (t) => (t >= 44 && t < 100 ? S.KEY.LEFT : 0),
};
// Where the dummy stands: the bear trap lands at x 234, so he waits out of its reach and walks in.
const FOE_X = { [S.POACHER]: 340 };
// A blast drawn here (Dec 12, Adrian: the grenade needs to show it went off): the game's own burst is a particle effect on the shared
// list, which an open bag mid-fight mustn't touch, so the preview flashes its own.
const BOOM_MS = 520;
// Gear that needs a floor above (the tide pool carries you up to it).
const FLOORS = { [S.SEEDEA]: [{ x: 20, y: FL, w: 360 }, { x: 160, y: FL - 110, w: 220 }] };

function body(id, hero, x, f, extra = {}) {
  const p = { id, f, b: 0, lives: 5, wins: 0, hero, h2: null, ready: true, cd: 0, cd2: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
  S.spawn(p);
  return Object.assign(p, { x, y: FL, i: 0, g: true, vx: 0, vy: 0, f }, extra);
}

// What the room's effects say was cast (client.js CAST_FX): its move plays on the body (casts.js).
const CAST_FX = { equip: S.SNIPER, throw: S.TRAPPER, decoy: S.NINJA, speed: S.SPRINTER, shrink: S.SHIFTER, wave: S.DUSK, guard: S.AQUILLES, clones: S.ILLUSIONIST, cast: S.ANGLER, dogcall: S.HANDLER, wallup: S.BOURBON, storm: S.RIME, zip: S.TETHER, vanish: S.SHADE, fallup: S.SEEDEA, mount: S.CASSIO, bikethrow: S.CASSIO, knife: S.DEXTAR, lob: -1 };

// A white-hot core, an orange fireball, the blast's reach as a thin ring going out, a few sparks thrown off.
function drawBoom(g, b, u) {
  const e = 1 - (1 - u) ** 3;
  g.save();
  g.globalAlpha = 1 - u;
  g.strokeStyle = '#ffd35c';
  g.lineWidth = 3 * (1 - u) + 1;
  g.beginPath();
  g.arc(b.x, b.y, b.r * e, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#ff7a2e';
  g.beginPath();
  g.arc(b.x, b.y, 14 + 34 * e, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff1b8';
  g.beginPath();
  g.arc(b.x, b.y, Math.max(0, 22 * (1 - u * 1.6)), 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffd35c';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    const d = 20 + 70 * e;
    g.fillRect(b.x + Math.cos(a) * d - 2, b.y + Math.sin(a) * d * 0.7 - 2, 4, 4);
  }
  g.restore();
}

export function createPreview(canvas) {
  const g = canvas.getContext('2d');
  let gear = null, lv = 1, s = null, script = PLAIN, seg = 0, inSeg = 0, total = 0, steps = 0, raf = 0, last = 0, acc = 0;
  let cast = null;
  const hitAt = new Map();
  let booms = [];

  function reset() {
    s = S.newGame();
    Object.assign(s, { pick: 0, floors: FLOORS[gear] ?? [{ x: 20, y: FL, w: 360 }], pierce: true });
    const you = body(YOU, S.SNIPER, YOU_X, 1, { h1: S.SNIPER, h2: gear === S.SNIPER ? null : gear, lv: { [gear]: lv } });
    s.players.push(you, body(DUMMY, S.LOOKOUT, FOE_X[gear] ?? 290, -1, { so: 1 }));
    script = SCRIPTS[gear] ?? PLAIN;
    total = script.reduce((n, [k]) => n + k, 0);
    seg = inSeg = steps = 0;
    cast = null;
    hitAt.clear();
    booms = [];
  }
  function tick(now) {
    const [, keys] = script[seg];
    const mask = keys.reduce((m, k) => m | K[k], 0);
    // The room's floors are sim.js's one PLATFORMS: put the game's back after, so an open bag in a fight never moves its floors.
    // shortcut: usePlatforms also empties DOORS (only PvP's dojo has doors, and the bag never opens there).
    const was = S.PLATFORMS;
    const foe = FOE[gear];
    S.step(s, (pid) => (pid === YOU ? mask : foe ? foe(steps) : 0));
    S.usePlatforms(was);
    for (const f of s.fx) {
      if (f.k === 'hit' || f.k === 'hitbig') hitAt.set(f.id, now);
      if (f.k === 'blast') booms.push({ x: f.x, y: f.y, r: f.r, at: now });
      let c = CAST_FX[f.k];
      if (c !== undefined && f.id === YOU) cast = { g: c === -1 ? (s.players[0].cs ?? S.MAFIA) : c, at: now, u: 0 };
    }
    s.fx.length = 0;
    // Off the floor: the dummy is gone till the next run; you're put back where you started (Juno's blast takes you too).
    const me = s.players.find((p) => p.id === YOU);
    if (me && me.y > FL + 80) Object.assign(me, { x: YOU_X, y: FL, vx: 0, vy: 0, g: true, f: 1 });
    s.players = s.players.filter((p) => p.id === YOU || p.y < 420);
    if (++inSeg >= script[seg][0]) {
      inSeg = 0;
      seg = Math.min(seg + 1, script.length - 1);
    }
    if (++steps >= total) reset();
  }

  const look = (p, now) => {
    const ago = hitAt.get(p.id);
    return {
      hero: p.hero, color: p.id === YOU ? RED : SOLDIER, x: p.x, y: p.y, f: p.f, vx: p.vx, vy: p.vy, j: p.j, ground: p.g, t: now + p.id * 300, gun: p.gun,
      netted: p.n > 0, id: p.id, dash: p.ds > 0, stun: p.hk > 0, hung: false, rope: false, swing: false, kit: null, hitAgo: ago ? now - ago : 1e9,
      warm: 0, teeter: false, absorb: false, skin: p.hero === S.SNIPER && p.sc > 0 && p.gun === S.SNIPER_GUN, blind: p.bl > 0, small: p.sm > 0, giant: false,
      shield: p.sh, guard: p.gd > 0, boots: false, heavy: false, golden: false, spin: 0, od: p.sp > 0 ? Math.min(1, p.sp / S.SPEED_STEPS) : 0, ammo: p.ammo,
      alpha: p.iv > 0 ? 0.42 : p.sc > 0 && p.gun === S.SNIPER_GUN ? 0.4 : p.gh > 0 ? 0.6 : 1, flash: 0, flashGun: p.gun, throwing: 0, label: '', isMe: p.id === YOU,
      tag: null, noGun: false, boss: false, soldier: !!p.so, brute: false, wind: 0, plain: p.id === YOU,
      cast: p.id === YOU && cast && cast.u < 1 ? cast : null,
    };
  };

  function draw(now) {
    const w = canvas.width, h = canvas.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#0d0c0a';
    g.fillRect(0, 0, w, h);
    const k = Math.min(w / VIEW.w, h / VIEW.h);
    g.setTransform(k, 0, 0, k, (w - VIEW.w * k) / 2 - VIEW.x * k, (h - VIEW.h * k) / 2 - VIEW.y * k);
    for (const f of s.floors) {
      g.fillStyle = '#060708';
      g.beginPath();
      g.roundRect(f.x - 3, f.y - 3, f.w + 6, (f.y < FL ? 12 : 40) + 6, 6);
      g.fill();
      g.fillStyle = '#3a3026';
      g.beginPath();
      g.roundRect(f.x, f.y, f.w, f.y < FL ? 12 : 40, 4);
      g.fill();
      g.fillStyle = '#5b4932';
      g.fillRect(f.x, f.y, f.w, 6);
    }
    if (cast) cast.u = (now - cast.at) / (castMs(cast.g) || 1);
    for (const p of s.players) Fx.noteHero(p.id, p.x, p.y, p.f, p.hero);
    for (const f of s.falls) Fx.drawFall(g, f, 0, now);
    for (const n of s.walls) Fx.drawWall(g, n, n.x, n.y, now);
    for (const n of s.traps) Fx.drawTrap(g, n, n.x, n.y, n.o === YOU, now);
    for (const n of s.brollies) Fx.drawUmbrella(g, n, n.x, n.y, RED, now);
    for (const p of s.players) if (p.st > 0) Fx.drawDecoy(g, { x: p.sx, y: p.sy, st: p.st, full: Math.round(S.tune(p, S.NINJA, 'log') * S.STEPS_PER_SEC), r: S.tune(p, S.NINJA, 'reach'), hero: p.hero, f: Math.sign(p.x - p.sx) || 1 }, now);
    for (const n of s.dogs) Fx.drawDog(g, n, n.x, n.y, now);
    for (const c of s.clones) stampHero(g, { ...look({ ...c, id: YOU, hero: S.SNIPER }, now), id: `c${c.id}`, alpha: Math.min(1, 0.3 + (((c.n ?? S.CLONE_STEPS) - c.t) / 9) * 0.7), cast: null });
    for (const p of s.players.slice().reverse()) {
      stampHero(g, look(p, now));
      if (p.n > 0) Fx.drawSnare(g, p.x, p.y, p.n, now, p.nf);
      if (p.tr > 0) Fx.drawClamp(g, p.x, p.y);
      if (p.bb > 0) Fx.drawBubbleTrap(g, p.x, p.y, Math.min(1, p.bb / S.BUBBLE_STEPS), p.vx, now);
      if (p.hk > 0) Fx.drawStun(g, p.x, p.y, now);
      if (p.ss > 0 || p.ls > 0) Fx.drawSoftSlow(g, p.x, p.y);
      for (const o of s.players) if (o.mk === p.id && o.mr > 0) Fx.drawMark(g, p.x, p.y, now, o.mr);
    }
    for (const n of s.gifts) Fx.drawGift(g, n, n.x, n.y, now);
    for (const n of s.vacs) Fx.drawVac(g, n, n.x, n.y, now);
    for (const n of s.nets) Fx.drawNet(g, n, n.x, n.y, Fx.positionOf(n.o), now);
    for (const n of s.hooks) Fx.drawHook(g, n, n.x, n.y, Fx.positionOf(n.o));
    for (const z of s.zips) {
      const from = Fx.positionOf(z.o);
      const to = Fx.positionOf(z.c);
      if (from && to) Fx.drawZip(g, from, to);
    }
    for (const n of s.storms) Fx.drawStorm(g, n, n.x, n.y, now);
    for (const n of s.waves) Fx.drawWave(g, n, n.x, now);
    for (const n of s.bikes) Fx.drawThrownBike(g, n, n.x, n.y, now);
    for (const n of s.knives) Fx.drawFlyingKnife(g, n, n.x, n.y);
    for (const b of s.bullets) Fx.drawBullet(g, b, b.x);
    booms = booms.filter((b) => now - b.at < BOOM_MS);
    for (const b of booms) drawBoom(g, b, (now - b.at) / BOOM_MS);
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    // Its size on screen, at most 2 backing pixels a CSS pixel.
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const bw = Math.round(r.width * dpr), bh = Math.round(r.height * dpr);
    if (!bw || !bh) return;
    if (canvas.width !== bw || canvas.height !== bh) Object.assign(canvas, { width: bw, height: bh });
    acc = Math.min(acc + (last ? t - last : 0), STEP_MS * 4);
    last = t;
    while (acc >= STEP_MS) {
      tick(t);
      acc -= STEP_MS;
    }
    draw(t);
  }

  return {
    // The gear and level to show; null stops it.
    show(h, level = 1) {
      if (h === null) {
        cancelAnimationFrame(raf);
        raf = 0;
        gear = null;
        return;
      }
      if (h !== gear || level !== lv) {
        gear = h;
        lv = level;
        reset();
      }
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    },
  };
}
