// The bag's gear preview (Dec 12, Adrian: "a training area ... the default skin of sniper, using the skill, simple but effective"; a plain
// Parcademy soldier as the dummy). A small floor where you, in your own look, use the gear you're on at the level you're looking at,
// over and over. The game's own rules (sim.js step), bodies (heroes.js stampHero) and gear drawings (fx.js); tools/tips/rec.js the model.
// shortcut: draws only what these scenes need, copied from client.js's draw (no light, no particles, no sound); a recorded clip per gear
// replaces it once the scenes are settled (his plan).
// Runes too (Dec 14, Adrian: "some live display similar to how we did on the gears"): two floors, one over the other, playing the same
// keys at the same moment, without the rune and with it, so the difference shows itself. Scenes mine.
import * as S from './sim.js';
import { stampHero } from './heroes.js';
import * as Fx from './fx.js';
import { castMs } from './casts.js';
import { hall, block, FY as HALL_FY } from './skillclips.js';

const FL = 200;
// The camera: a 310 x 215 window on the floor.
const VIEW = { x: 45, y: 25, w: 310, h: 215 };
const YOU_X = 110;
const SOLDIER = '#c94a3c';
const RED = '#ff5a4d';
const STEP_MS = 1000 / S.STEPS_PER_SEC;
const K = { D: S.KEY.RIGHT, A: S.KEY.LEFT, J: S.KEY.SHOOT, K: S.KEY.SKILL, L: S.KEY.SKILL2, S: S.KEY.DASH };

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

// A rune's scene: `keys` as above, where you and the dummy start (`foe` null: no dummy), what you start with (`me`), what's counted over
// your head (`show`: your rounds, or the dash coming back), what the dummy does (`does`), a second go from
// other places (`then`), and the step a crate is let go on (`crate`).
const SHOTGUN = S.ITEMS.findIndex((it) => it.id === 'shotgun');
const CRATE_X = 250;
const RUNE = {
  // Three rounds left, two shots, a dash: full again, or dry after one more.
  quickdraw: { x: 80, foe: null, me: { pm: 3 }, show: 'rounds', keys: [wait(10), [1, ['J']], wait(11), [1, ['J']], wait(11), [1, ['S']], wait(13), [1, ['J']], wait(10), [1, ['J']], wait(10), [1, ['J']], wait(22)] },
  // The last round in the magazine.
  // A pistol shot slides a man about 220, so both start by the left end: without it he stops on the floor, with it he's off the far end.
  heavy: { x: 60, foe: 100, me: { pm: 1 }, show: 'rounds', keys: [wait(22), [1, ['J']], wait(52)] },
  // You shove him further; then, set by the right end (`then`), he shoves you further.
  glass: { x: 60, foe: 100, keys: [wait(16), [1, ['J']], wait(113)], then: { at: 64, x: 300, foe: 340 }, does: (t) => (t === 80 ? S.KEY.SHOOT : 0) },
  // One dash, the walk back, and the next the moment a halved one is ready.
  stand: { x: 90, foe: null, me: { lives: 1 }, show: 'dash', keys: [wait(8), [1, ['S']], wait(14), [27, ['A']], [1, ['D']], wait(64), [1, ['S']], wait(26)] },
  breaker: { x: 90, foe: 190, show: null, keys: [wait(22), [1, ['S']], wait(52)] },
  // Where the crate lands, and half as many rounds again in it.
  scavenger: { x: 90, foe: null, show: 'haul', crate: 24, keys: [wait(92), [20, ['D']], wait(46)] },
};
// One of a rune's two floors: the same width, half the height.
const LANE_H = VIEW.h / 2;
const LANE_Y = 118;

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

// What a rune changes, over your head: the rounds left, or the dash as a ring filling back up beside your one life.
function drawCount(g, p, show) {
  const x = p.x;
  const y = p.y - 64;
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const own = p.gun === S.PISTOL;
  if (show === 'haul' && own) return g.restore();
  if (show !== 'dash') {
    const text = own ? (p.pr > 0 ? 'Reloading' : `${p.pm} / ${S.GUNS[S.PISTOL].mag}`) : `Shotgun ${p.ammo}`;
    g.font = '700 10px Sora, sans-serif';
    g.lineWidth = 3.5;
    g.strokeStyle = '#060708';
    g.strokeText(text, x, y);
    g.fillStyle = own && p.pm <= 1 ? '#ff7a5c' : '#fff1b8';
    g.fillText(text, x, y);
  } else {
    const full = p.dc <= 0;
    const u = full ? 1 : 1 - p.dc / S.DASH_CD / (p.rn === 'stand' ? 1 / S.STAND_DASH : 1);
    g.lineWidth = 6;
    g.strokeStyle = '#060708';
    g.beginPath();
    g.arc(x, y - 2, 7, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 3;
    g.strokeStyle = full ? '#ffd35c' : '#a89e88';
    g.beginPath();
    g.arc(x, y - 2, 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, u));
    g.stroke();
  }
  g.restore();
}

export function createPreview(canvas) {
  const g = canvas.getContext('2d');
  let gear = null, lv = 1, raf = 0, last = 0, acc = 0;
  // What's playing: one floor for a piece of gear, two for a rune (without, with).
  let lanes = [];
  // New ids every run: the bodies remember a little per id (sniper.js `watch`), and a man thrown at the end of one run would start the
  // next still turning over. Eight runs of them, long forgotten by the time one comes round; six apart, so both dummies look the same.
  let run = 0;

  function makeLane(n, rune, rn) {
    const id = 90 + ((run % 8) * 2 + n) * 6;
    const L = { you: id, foe: id + 1, rune, rn, seg: 0, inSeg: 0, steps: 0, cast: null, hitAt: new Map(), booms: [] };
    L.s = S.newGame();
    // No crate of the room's own ever falls here.
    Object.assign(L.s, { pick: 0, drop: 1e9, floors: FLOORS[gear] ?? [{ x: 20, y: FL, w: 360 }], pierce: true });
    const me = rune ? { rn, ...rune.me } : { h1: S.SNIPER, h2: gear === S.SNIPER ? null : gear, lv: { [gear]: lv } };
    L.s.players.push(body(L.you, S.SNIPER, rune?.x ?? YOU_X, 1, me));
    const foeX = rune ? rune.foe : FOE_X[gear] ?? 290;
    if (foeX !== null) L.s.players.push(body(L.foe, S.LOOKOUT, foeX, -1, { so: 1 }));
    L.script = rune?.keys ?? SCRIPTS[gear] ?? PLAIN;
    L.total = L.script.reduce((sum, [k]) => sum + k, 0);
    return L;
  }
  function reset() {
    const rune = RUNE[gear];
    run++;
    lanes = rune ? [makeLane(0, rune, null), makeLane(1, rune, gear)] : [makeLane(0, null, null)];
  }
  // Every floor one step; their scripts are the same length, so they start over together.
  function tick(now) {
    for (const L of lanes) tickLane(L, now);
    if (lanes[0].steps >= lanes[0].total) reset();
  }
  function tickLane(L, now) {
    const { s } = L;
    const [, keys] = L.script[L.seg];
    const mask = keys.reduce((m, k) => m | K[k], 0);
    // The room's floors are sim.js's one PLATFORMS: put the game's back after, so an open bag in a fight never moves its floors.
    // shortcut: usePlatforms also empties DOORS (only PvP's dojo has doors, and the bag never opens there).
    const was = S.PLATFORMS;
    const foe = L.rune ? L.rune.does : FOE[gear];
    if (L.rune?.crate) {
      // Scavenger: its spot shows from the start; the crate is let go just over the floor, so it isn't a long wait.
      if (L.steps === 0 && L.rn) s.nc = { x: CRATE_X, y: FL };
      if (L.steps === L.rune.crate) {
        S.dropCrate(s, SHOTGUN, { x: CRATE_X, y: FL });
        s.crates[0].y = LANE_Y - 10;
        s.nc = null;
      }
    }
    const again = L.rune?.then;
    if (again && L.steps === again.at) s.players = [body(L.you, S.SNIPER, again.x, 1, { rn: L.rn }), body(L.foe, S.LOOKOUT, again.foe, -1, { so: 1 })];
    S.step(s, (pid) => (pid === L.you ? mask : foe ? foe(L.steps) : 0));
    S.usePlatforms(was);
    for (const f of s.fx) {
      if (f.k === 'hit' || f.k === 'hitbig') L.hitAt.set(f.id, now);
      if (f.k === 'blast') L.booms.push({ x: f.x, y: f.y, r: f.r, at: now });
      let c = CAST_FX[f.k];
      if (c !== undefined && f.id === L.you) L.cast = { g: c === -1 ? (s.players[0].cs ?? S.MAFIA) : c, at: now, u: 0 };
    }
    s.fx.length = 0;
    // Off the floor: the dummy is gone till the next run; you're put back where you started (Juno's blast takes you too).
    const me = s.players.find((p) => p.id === L.you);
    if (!L.rune && me && me.y > FL + 80) Object.assign(me, { x: YOU_X, y: FL, vx: 0, vy: 0, g: true, f: 1 });
    s.players = s.players.filter((p) => p.id === L.you || p.y < 420);
    if (++L.inSeg >= L.script[L.seg][0]) {
      L.inSeg = 0;
      L.seg = Math.min(L.seg + 1, L.script.length - 1);
    }
    L.steps++;
  }

  const look = (L, p, now) => {
    const ago = L.hitAt.get(p.id);
    const you = p.id === L.you;
    return {
      hero: p.hero, color: you ? RED : SOLDIER, x: p.x, y: p.y, f: p.f, vx: p.vx, vy: p.vy, j: p.j, ground: p.g, t: now + p.id * 300, gun: p.gun,
      netted: p.n > 0, id: p.id, dash: p.ds > 0, stun: p.hk > 0, hung: false, rope: false, swing: false, kit: null, hitAgo: ago ? now - ago : 1e9,
      warm: 0, teeter: false, absorb: false, skin: p.hero === S.SNIPER && p.sc > 0 && p.gun === S.SNIPER_GUN, blind: p.bl > 0, small: p.sm > 0, giant: false,
      shield: p.sh, guard: p.gd > 0, gw: p.gd > 0 ? S.guardStage(p) : 0, boots: false, heavy: false, golden: false, spin: 0, od: p.sp > 0 ? Math.min(1, p.sp / S.SPEED_STEPS) : 0, ammo: p.ammo,
      alpha: p.iv > 0 ? 0.42 : p.sc > 0 && p.gun === S.SNIPER_GUN ? 0.4 : p.gh > 0 ? 0.6 : 1, flash: Fx.flashOf(p.id, now), flashGun: Fx.flashGunOf(p.id), throwing: 0, label: '', isMe: you,
      tag: null, noGun: false, boss: false, soldier: !!p.so, brute: false, wind: 0, plain: you,
      cast: you && L.cast && L.cast.u < 1 ? L.cast : null,
    };
  };

  // Where each floor sits on the canvas: one floor on the foot of the box, or two, each on the foot of its half.
  function placing(w, h) {
    const k = Math.min(w / VIEW.w, h / VIEW.h);
    const ox = (w - VIEW.w * k) / 2;
    if (!lanes[0].rune) return [{ k, x: ox - VIEW.x * k, y: h - (VIEW.y + VIEW.h) * k, top: 0, h }];
    const half = h / 2;
    return lanes.map((L, i) => ({ k, x: ox - VIEW.x * k, y: i * half + half - (LANE_Y + LANE_H) * k, top: i * half, h: half }));
  }
  // The stage behind (Dec 16, Adrian: "upgrade the old ones into this style"): the second skills preview's hall, lamp-lit stone with a
  // stone floor, any raised floor as cut stone, and a soft dark edge, baked once per size and floor set so a frame only copies it.
  let back = null;
  function backdrop(w, h, at) {
    const key = `${w}x${h}:${lanes.length}:${JSON.stringify(lanes[0].s.floors)}`;
    if (back?.key === key) return back.c;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const b = c.getContext('2d');
    b.fillStyle = '#16130f';
    b.fillRect(0, 0, w, h);
    const art = hall(at[0].k * 1.2);
    for (const [i, p] of at.entries()) {
      b.save();
      b.beginPath();
      b.rect(0, p.top, w, p.h);
      b.clip();
      b.setTransform(p.k, 0, 0, p.k, p.x, p.y);
      // The hall's floor top lies on this floor: the hall's middle under the middle of the view.
      b.drawImage(art, VIEW.x + VIEW.w / 2 - 480, FL - HALL_FY, 960, 540);
      for (const [j, f] of lanes[i].s.floors.entries()) if (f.y < FL) block(b, f.x, f.x + f.w, f.y, f.y + 18, 7 + j);
      b.restore();
    }
    const v = b.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.42)');
    b.fillStyle = v;
    b.fillRect(0, 0, w, h);
    back = { key, c };
    return c;
  }

  function draw(now) {
    const w = canvas.width, h = canvas.height;
    const at = placing(w, h);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(backdrop(w, h, at), 0, 0);
    if (!lanes[0].rune) {
      const p = at[0];
      g.setTransform(p.k, 0, 0, p.k, p.x, p.y);
      return drawLane(lanes[0], now);
    }
    const half = h / 2;
    const k = at[0].k;
    lanes.forEach((L, i) => {
      const top = i * half;
      g.save();
      g.beginPath();
      g.rect(0, top, w, half);
      g.clip();
      g.setTransform(k, 0, 0, k, at[i].x, at[i].y);
      drawLane(L, now);
      if (L.rune.show) drawCount(g, L.s.players[0], L.rune.show);
      g.font = '700 10px Sora, sans-serif';
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.lineJoin = 'round';
      g.lineWidth = 3.5;
      g.strokeStyle = '#060708';
      const says = L.rn ? 'With it' : 'Without';
      g.strokeText(says, VIEW.x + VIEW.w - 8, LANE_Y + 8);
      g.fillStyle = L.rn ? '#ffd35c' : '#d8cdb4';
      g.fillText(says, VIEW.x + VIEW.w - 8, LANE_Y + 8);
      g.restore();
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#060708';
    g.fillRect(0, half - 1.5 * k, w, 3 * k);
  }

  function drawLane(L, now) {
    const { s, cast } = L;
    const YOU = L.you;
    // The floors are in the backdrop. Each body's shade on the floor under it, smaller and fainter the higher it is.
    for (const p of s.players) {
      let fy = null;
      for (const f of s.floors) if (p.x >= f.x - 4 && p.x <= f.x + f.w + 4 && f.y >= p.y - 2 && (fy === null || f.y < fy)) fy = f.y;
      const up = fy === null ? 1e9 : fy - p.y;
      const a = Math.max(0, 1 - up / 140);
      if (a <= 0) continue;
      g.fillStyle = `rgba(0,0,0,${(0.34 * a).toFixed(3)})`;
      g.beginPath();
      g.ellipse(p.x, fy + 1, 14 * (0.6 + 0.4 * a), 3, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (cast) cast.u = (now - cast.at) / (castMs(cast.g) || 1);
    for (const p of s.players) Fx.noteHero(p.id, p.x, p.y, p.f, p.hero);
    if (s.nc) Fx.drawCrateMark(g, s.nc, now);
    for (const c of s.crates) Fx.drawCrate(g, c, now);
    for (const f of s.falls) Fx.drawFall(g, f, 0, now);
    for (const n of s.walls) Fx.drawWall(g, n, n.x, n.y, now);
    for (const n of s.traps) Fx.drawTrap(g, n, n.x, n.y, n.o === YOU, now);
    for (const n of s.brollies) Fx.drawUmbrella(g, n, n.x, n.y, RED, now);
    for (const p of s.players) if (p.st > 0) Fx.drawDecoy(g, { x: p.sx, y: p.sy, st: p.st, full: Math.round(S.tune(p, S.NINJA, 'log') * S.STEPS_PER_SEC), r: S.tune(p, S.NINJA, 'reach'), hero: p.hero, f: Math.sign(p.x - p.sx) || 1 }, now);
    for (const n of s.dogs) Fx.drawDog(g, n, n.x, n.y, now);
    for (const c of s.clones) stampHero(g, { ...look(L, { ...c, id: YOU, hero: S.SNIPER }, now), id: `c${c.id}`, alpha: Math.min(1, 0.3 + (((c.n ?? S.CLONE_STEPS) - c.t) / 9) * 0.7), cast: null });
    for (const p of s.players.slice().reverse()) {
      stampHero(g, look(L, p, now));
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
    L.booms = L.booms.filter((b) => now - b.at < BOOM_MS);
    for (const b of L.booms) drawBoom(g, b, (now - b.at) / BOOM_MS);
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
    // The gear (a hero id) and level, or the rune (its id), to show; null stops it and clears the floor.
    show(h, level = 1) {
      if (h === null) {
        cancelAnimationFrame(raf);
        raf = 0;
        gear = null;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, canvas.width, canvas.height);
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
