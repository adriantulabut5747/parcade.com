// Area 18, Every Blade (Adrian, Nov 14; docs/crossing.md): the room's rules for what only that road has. campaign.js's createRoad calls
// `before` ahead of each step (the floors that move), `after` it (Kalpe's people), `keys` for each of them, and `fell` when you go back to a
// flag. crossing.js draws it all from `camp`. Every number here is mine, unconfirmed.
import { FAN_GUARD, MASKED, PW, STEPS_PER_SEC, spawn } from './sim.js';
import { botKeys, newBrain } from './bot.js';

const HUMAN = 0;
const secs = (s) => Math.round(s * STEPS_PER_SEC);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- The wreck ----------
// The jam dips JAM_DIP under you and comes back up. Each piece of the arm starts going under ARM_LEAD after you first land on it, the next
// ARM_GAP later, so it chases you at about your running pace. A log goes under LOG_WAIT after you land. Under UNDER, a floor is gone;
// a log is back BACK later.
export const JAM_DIP = 10;
export const ARM_LEAD = 15;
export const ARM_GAP = 11;
export const LOG_WAIT = 12;
export const UNDER = 30;
const SINK = 2;
const BACK = secs(4);

// ---------- Her girls: the curving war fan ----------
// Out and back to her hand over FAN_T: it dips to your chest on the way out and comes back FAN_UP higher, over a standing head.
const FAN_EVERY = secs(2.4);
const FAN_REACH = 560;
const FAN_UP = 46;

// ---------- His men: the smoke, and the log ----------
// A man close to you drops a smoke bomb and is gone; SMOKE_GONE later he steps out of a new cloud SMOKE_NEAR..SMOKE_FAR from you,
// every second one behind you. Clouds last CLOUD_LIFE. A `swap` man, hit for the first time, leaves a log and is behind you instead,
// still for SWAP_HOLD.
export const SMOKE_AT = 360;
export const SMOKE_GONE = secs(1.1);
const SMOKE_NEAR = 220;
const SMOKE_FAR = 400;
const SMOKE_AGAIN = secs(5);
export const CLOUD_LIFE = secs(5);
export const CLOUD_R = 70;
export const SWAP_BEHIND = 120;
const SWAP_HOLD = secs(0.5);
// Back at a flag you're safe this long (Adrian, Nov 14: a flag is always safe): nobody shoots, throws or smokes.
export const FLAG_SAFE = secs(2.5);
// Left standing this far behind you, one of them is gone.
const BEHIND = 1400;

// ---------- The gorge: the walks the bell cuts ----------
// Planks PLANK wide. Cut at its near end, a walk swings down on its far one (a rod from level: SWING per step² times cos of the angle,
// about 0.8 s to straight down), whoever is on it going with it, then tears off and falls away (Adrian, Nov 14: no climbing). DROP: how long
// it's drawn falling.
export const PLANK = 70;
const SWING = 5.4 / (STEPS_PER_SEC * STEPS_PER_SEC);
const HANG_IN = 36;
export const DROP = secs(1.4);

// Where each rung of walk w is at angle a: its middle (x, y).
export function plankAt(w, k, a) {
  const r = (k + 0.5) * PLANK;
  return { x: w.x + w.w - r * Math.cos(a) - HANG_IN * Math.sin(a), y: w.y + r * Math.sin(a) };
}

export function createBlades({ game, road, me, floors, unfloor, maskLevel }) {
  // His men, dimmer (Adrian, Nov 15: too hard to clear; his girls stay as they are): they don't see your shots coming, never dash, not
  // even to get back from a fall, and are slower to act. Their smoke and log swap are the stretch's tricks and stay.
  const MEN_LEVEL = { ...maskLevel, notice: 0, dash: false, rescue: false, defend: false, think: Math.max(8, maskLevel.think), react: Math.max(14, maskLevel.react) };
  const standing = (o, pl) => o.g && o.y === pl.y && o.x + PW / 2 > pl.x && o.x - PW / 2 < pl.x + pl.w;
  const riders = (pl) => game.players.filter((o) => standing(o, pl));

  // The wreck's floors are the room's own copies (createRoad), so moving them never touches the road's.
  const sinks = floors.filter((pl) => pl.sink).map((pl) => ({ pl, home: pl.y, y: pl.y, t: 0, gone: 0 }));
  let armFrom = -1;

  const walks = (road.walks ?? []).map((w) => ({ w, a: 0, v: 0, st: 'up', t: 0, planks: [] }));
  for (const [i, k] of walks.entries()) {
    for (let n = 0; n < k.w.w / PLANK; n++) k.planks.push({ x: 0, y: 0, w: PLANK, walk: i });
    place(k);
    floors.push(...k.planks);
  }

  // Who's out: each group's people, from its `wake` on. `out`: knocked off for good.
  const groups = (road.blades ?? []).map((d) => ({ d, woken: false, people: [] }));
  const brains = new Map();
  const away = [];
  let clouds = [];
  let swapLogs = [];
  let smokeNo = 0;
  const hanging = (road.lanterns ?? []).map(() => 1);

  let tolls = 0;
  let swaps = 0;
  let safe = 0;

  function place(k) {
    k.planks.forEach((pl, n) => {
      const c = plankAt(k.w, n, k.a);
      pl.x = Math.round(c.x - PLANK / 2);
      pl.y = Math.round(c.y);
    });
  }

  // ---------- Before the step: what moves under you ----------
  function moveSinks() {
    const on = (kind) => sinks.some((s) => s.pl.sink === kind && !s.gone && standing(me, s.pl));
    if (armFrom < 0 && on('arm')) armFrom = game.tick;
    for (const s of sinks) {
      const { pl } = s;
      if (s.gone) {
        // A log floats back up once nobody is where it was. The arm is gone until you go back to a flag.
        if (pl.sink === 'log' && ++s.gone > BACK) {
          Object.assign(s, { gone: 0, t: 0, y: s.home });
          pl.y = s.home;
          floors.push(pl);
        }
        continue;
      }
      const who = riders(pl);
      if (pl.sink === 'jam') s.y = who.length ? Math.min(s.home + JAM_DIP, s.y + 0.7) : Math.max(s.home, s.y - 0.4);
      else if (pl.sink === 'log') {
        s.t = who.length ? s.t + 1 : 0;
        s.y = s.t > LOG_WAIT ? s.y + SINK : Math.max(s.home, s.y - 1);
      } else if (armFrom >= 0 && game.tick - armFrom >= ARM_LEAD + pl.seg * ARM_GAP) s.y += SINK;
      if (s.t === 1 || (pl.sink === 'arm' && game.tick - armFrom === ARM_LEAD + pl.seg * ARM_GAP)) game.fx.push({ k: 'logdip', id: HUMAN, x: pl.x + pl.w / 2, y: pl.y, f: 1 });
      if (s.y - s.home > UNDER) {
        s.gone = 1;
        unfloor(pl);
        game.fx.push({ k: 'logunder', id: HUMAN, x: pl.x + pl.w / 2, y: s.home, f: 1 });
        continue;
      }
      const y = Math.round(s.y);
      for (const o of who) o.y = y;
      pl.y = y;
    }
  }

  function moveWalks() {
    for (const k of walks) {
      if (k.st === 'warn' && --k.t <= 0) {
        k.st = 'swing';
        game.fx.push({ k: 'ropesnap', id: HUMAN, x: k.w.x, y: k.w.y, f: 1 });
      }
      if (k.st === 'drop' && ++k.t >= DROP) k.st = 'gone';
      if (k.st !== 'swing') continue;
      // Each rider goes with the one plank nearest under them, even standing across two.
      const on = k.planks.map(() => []);
      for (const o of game.players) {
        const under = k.planks.filter((pl) => standing(o, pl)).sort((a, b) => Math.abs(o.x - a.x - PLANK / 2) - Math.abs(o.x - b.x - PLANK / 2))[0];
        if (under) on[k.planks.indexOf(under)].push(o);
      }
      const was = k.planks.map((pl) => pl.x);
      k.v += SWING * Math.cos(k.a);
      k.a += k.v;
      // Straight down, it tears off its post and falls into the clouds, with anyone still on it.
      if (k.a >= Math.PI / 2) {
        Object.assign(k, { a: Math.PI / 2, st: 'drop', t: 0 });
        for (const pl of k.planks) unfloor(pl);
        game.fx.push({ k: 'walkdrop', id: HUMAN, x: k.w.x + k.w.w - HANG_IN, y: k.w.y + k.w.w / 2, f: 1 });
        continue;
      }
      place(k);
      k.planks.forEach((pl, n) => {
        for (const o of on[n]) {
          o.x += pl.x - was[n];
          o.y = pl.y;
        }
      });
    }
  }

  // ---------- After the step: Kalpe's people ----------
  function wake() {
    for (const grp of groups) {
      // Whoever you left standing far behind is gone for good: flags only move on, so you never come back to them.
      for (const m of grp.people) {
        if (m.out || !m.p || me.x - m.p.home < BEHIND) continue;
        m.out = true;
        game.players = game.players.filter((p) => p !== m.p);
        if (away.some((a) => a.m === m)) away.splice(away.findIndex((a) => a.m === m), 1);
      }
      if (!grp.woken && me.x >= grp.d.wake) {
        grp.woken = true;
        for (const spot of grp.d.at) grp.people.push({ spot, p: null, out: false });
      }
      // Out as soon as there's an id free for them.
      for (const m of grp.people) if (!m.p && !m.out) enter(grp.d.kind, m);
    }
  }

  // Not through addPlayer: a second player there would open the pick screen and clear the world.
  function enter(kind, m) {
    const id = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((n) => !game.players.some((p) => p.id === n) && !away.some((a) => a.m.p.id === n));
    if (id === undefined) return;
    const fan = kind === 'fan';
    const p = { id, b: 0, lives: 1, wins: 0, hero: fan ? FAN_GUARD : MASKED, h2: null, ready: true, cd: 0, cd2: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
    spawn(p);
    const [x, y] = m.spot;
    Object.assign(p, { kind: 'masked', blade: kind, crew: 1, x, y, home: x, homeY: y, vx: 0, vy: 0, g: true, j: fan ? 2 : 1, i: 0, f: -1, hold: 0 });
    if (fan) Object.assign(p, { light: 1, fc: secs(0.8) + id * 9 });
    else Object.assign(p, { oj: 1, bombs: kind === 'smoke' ? 2 : kind === 'swap' ? 1 : 0, smk: 0, swp: +(kind === 'swap') });
    m.p = p;
    game.players.push(p);
    if (!fan) brains.set(id, newBrain(id, MEN_LEVEL));
  }

  // Knocked off and gone from the room for good.
  function outs() {
    for (const grp of groups) for (const m of grp.people) if (m.p && !m.out && !game.players.includes(m.p) && !away.some((a) => a.m === m)) m.out = true;
  }

  function throwFan(p) {
    const dir = Math.sign(me.x - p.x) || p.f;
    const x0 = p.x + dir * 14;
    const y0 = p.y - 22;
    const ax = Math.max(60, Math.abs(me.x - x0));
    const R = clamp(ax + 90, 200, 520);
    const dy = clamp(((me.y - 18 - y0) * R) / ax, -150, 150);
    game.fans.push({ id: game.nextId++, o: p.id, x: x0, y: y0, vx: dir, vy: 0, t: 0, cv: dir, x0, y0, R, dy, up: FAN_UP, T: Math.round(40 + R * 0.08) });
    game.fx.push({ k: 'fanthrow', id: p.id, x: x0, y: y0, f: dir });
  }

  // A floor point SMOKE_NEAR..SMOKE_FAR from you on the valley's rock, ahead of you or behind.
  function smokeSpot(behind) {
    const want = me.x + (behind ? -1 : 1) * (SMOKE_NEAR + SMOKE_FAR) / 2;
    let best = null;
    for (const pl of floors) {
      if (pl.sink || pl.walk !== undefined || pl.w < 100 || pl.x < road.crossing.valley || pl.x + pl.w > road.crossing.gorge) continue;
      const x = clamp(want, pl.x + 30, pl.x + pl.w - 30);
      const off = Math.abs(x - me.x);
      if (off < SMOKE_NEAR || off > SMOKE_FAR || Math.sign(x - me.x) !== (behind ? -1 : 1)) continue;
      if (!best || Math.hypot(x - want, pl.y - me.y) < Math.hypot(best.x - want, best.y - me.y)) best = { x, y: pl.y };
    }
    return best;
  }

  function moveSmoke() {
    clouds = clouds.filter((c) => ++c.t < CLOUD_LIFE);
    swapLogs = swapLogs.filter((l) => ++l.t < secs(1.5));
    for (const p of game.players) {
      if (!p.blade || p.blade === 'fan') continue;
      if (p.smk > 0) p.smk--;
      if (p.hold > 0) p.hold--;
      if (!p.bombs || p.smk > 0 || !p.g || safe > 0 || Math.abs(me.x - p.x) > SMOKE_AT || Math.abs(me.y - p.y) > 170) continue;
      clouds.push({ x: Math.round(p.x), y: p.y, t: 0 });
      game.fx.push({ k: 'smokebomb', id: p.id, x: p.x, y: p.y - 18, f: p.f });
      p.bombs--;
      const m = groups.flatMap((g) => g.people).find((n) => n.p === p);
      away.push({ m, t: SMOKE_GONE });
    }
    game.players = game.players.filter((p) => !away.some((a) => a.m.p === p));
    for (const a of [...away]) {
      if (--a.t > 0) continue;
      const behind = smokeNo % 2 === 1;
      const spot = smokeSpot(behind) ?? smokeSpot(!behind);
      if (!spot) {
        a.t = 10;
        continue;
      }
      smokeNo++;
      away.splice(away.indexOf(a), 1);
      const p = a.m.p;
      Object.assign(p, { x: spot.x, y: spot.y, vx: 0, vy: 0, g: true, i: 0, f: Math.sign(me.x - spot.x) || -1, smk: SMOKE_AGAIN, n: 0, jw: 0 });
      clouds.push({ x: spot.x, y: spot.y, t: 0 });
      game.players.push(p);
      game.fx.push({ k: 'smokeout', id: p.id, x: p.x, y: p.y - 18, f: p.f });
    }
    // A swap man, hit the first time: a log where he stood, and him behind you.
    for (const p of game.players) {
      if (!p.swp || !game.fx.some((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig')) || p.lh !== HUMAN) continue;
      swapLogs.push({ x: Math.round(p.x), y: Math.round(p.y), t: 0 });
      clouds.push({ x: Math.round(p.x), y: Math.round(p.y), t: CLOUD_LIFE - secs(1.2) });
      game.fx.push({ k: 'swaplog', id: p.id, x: p.x, y: p.y - 18, f: 1 });
      p.swp = 0;
      swaps++;
      const back = [me.x - me.f * SWAP_BEHIND, me.x + me.f * SWAP_BEHIND].map((x) => ({ x, pl: floors.find((pl) => pl.walk === undefined && !pl.sink && pl.y === me.y && x > pl.x + 10 && x < pl.x + pl.w - 10) })).find((c) => c.pl);
      const to = back ?? { x: p.home, pl: { y: p.homeY } };
      Object.assign(p, { x: to.x, y: to.pl.y, vx: 0, vy: 0, g: true, f: Math.sign(me.x - to.x) || 1, hold: SWAP_HOLD, lt: 0 });
      clouds.push({ x: Math.round(p.x), y: p.y, t: CLOUD_LIFE - secs(1.2) });
      game.fx.push({ k: 'smokeout', id: p.id, x: p.x, y: p.y - 18, f: p.f });
    }
  }

  // A fan through a hanging lantern, or your shot, cuts it down. It falls and burns where it lands like Mae's (sim.js), on anyone.
  function moveLanterns() {
    (road.lanterns ?? []).forEach((l, i) => {
      if (!hanging[i]) return;
      const fan = game.fans.some((n) => Math.abs(n.x - l.x) < 14 && Math.abs(n.y - l.y) < 16);
      const shot = game.bullets.find((b) => b.o === HUMAN && Math.abs(b.y - l.y) < 12 && l.x > Math.min(b.x, b.x - b.vx) - 10 && l.x < Math.max(b.x, b.x - b.vx) + 10);
      if (!fan && !shot) return;
      if (shot) game.bullets = game.bullets.filter((b) => b !== shot);
      hanging[i] = 0;
      game.lanterns.push({ id: game.nextId++, o: -1, x: l.x, y: l.y, hy: l.y, bot: l.bot, t: 0, at: 1 });
    });
  }

  // The bell: a walk is cut `warn` after it tolls. `on`: only while you're on the walk itself.
  function moveBell() {
    for (const k of walks) {
      if (k.st !== 'up' || me.x < k.w.at || !me.g) continue;
      const onWalk = k.planks.some((pl) => standing(me, pl));
      if (k.w.on ? !onWalk : me.y !== k.w.y || me.x >= k.w.x) continue;
      Object.assign(k, { st: 'warn', t: k.w.warn });
      tolls++;
      game.fx.push({ k: 'toll', id: HUMAN, x: k.w.x, y: k.w.y, f: 1 });
    }
  }

  return {
    before() {
      moveSinks();
      moveWalks();
    },
    after() {
      if (safe > 0) safe--;
      wake();
      outs();
      moveSmoke();
      moveLanterns();
      moveBell();
    },
    keys(p) {
      // Just back at a flag: they turn to you and hold.
      if (safe > 0) {
        p.f = Math.sign(me.x - p.x) || p.f;
        return 0;
      }
      if (p.blade !== 'fan') {
        if (p.hold > 0) return 0;
        return botKeys(game, brains.get(p.id));
      }
      // Her girls hold their spot and throw.
      p.f = Math.sign(me.x - p.x) || p.f;
      if (p.fc > 0) p.fc--;
      else if (p.g && !(p.n > 0) && Math.abs(me.x - p.x) < FAN_REACH && Math.abs(me.x - p.x) > 40 && Math.abs(me.y - p.y) < 200 && me.i === 0) {
        throwFan(p);
        p.fc = FAN_EVERY + ((p.id * 13) % 20);
      }
      return 0;
    },
    // Back at a flag: everything ahead of it as it was, the people still standing home, the ones knocked off gone for good.
    fell(flag) {
      for (const s of sinks) {
        if (s.pl.x < flag.x && s.pl.sink !== 'log') continue;
        if (s.gone) floors.push(s.pl);
        Object.assign(s, { gone: 0, t: 0, y: s.home });
        s.pl.y = s.home;
      }
      if (flag.x < 1400) armFrom = -1;
      for (const k of walks) {
        if (k.w.x + k.w.w <= flag.x) continue;
        Object.assign(k, { a: 0, v: 0, st: 'up', t: 0 });
        place(k);
        for (const pl of k.planks) if (!floors.includes(pl)) floors.push(pl);
      }
      (road.lanterns ?? []).forEach((l, i) => l.x > flag.x && (hanging[i] = 1));
      game.lanterns = [];
      game.fires = [];
      game.fans = [];
      clouds = [];
      swapLogs = [];
      for (const a of away.splice(0)) game.players.push(a.m.p);
      for (const grp of groups) {
        for (const m of grp.people) {
          if (m.out || !m.p) continue;
          Object.assign(m.p, { x: m.p.home, y: m.p.homeY, vx: 0, vy: 0, g: true, hold: 0, smk: 0, f: -1 });
        }
      }
      safe = FLAG_SAFE;
    },
    camp() {
      return {
        sn: sinks.map((s) => (s.gone ? -1 : Math.round(s.y - s.home))),
        // Each walk: its angle, steps before its rope goes, and how long it has been falling (-1 gone).
        wk: walks.map((k) => [Math.round(k.a * 1000) / 1000, k.st === 'warn' ? k.t : 0, k.st === 'drop' ? k.t : k.st === 'gone' ? -1 : 0]),
        sm: clouds.map((c) => [c.x, c.y, c.t]),
        sl: swapLogs.map((l) => [l.x, l.y, l.t]),
        lu: hanging,
        tl: tolls,
        sw: swaps,
      };
    },
  };
}
