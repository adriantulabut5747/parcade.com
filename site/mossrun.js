// Area 9's rules past the Kill Pit (Nov 25): what only this road has. campaign.js's createRoad calls `before` ahead of each step (the
// stones that bob), `after` it (the rock that falls, small stones, the monkey, little ones springing traps), `sunk` for its water, `done`
// for the last plate, and `camp` for what the page draws. The plates, gates and lift are campaign.js's own. Layout in mossmap.js.
// Adrian's: what each thing does. Every number mine, unseen.
import { PH, PW, SNIPER_GUN, TRAP_LIFE, WALL_H, WALL_W, push } from './sim.js';
import { BOBS, DECK, FOX, GATES, GOLD, LAST, MONKEY, PEB, PEBBLES, PLATES, SLAB, TORTOISE, WATERS, bobY } from './mossmap.js';

const HUMAN = 0;
const LITTLE_HELD = 60;
const DONE_WAIT = 30;
const TUCK = 102;

// got: tortoise coins already in the save.
export function createMoss({ game, road, me, floors, babies, fed, got = 0, gateOf = () => 1 }) {
  const onPlate = (p, t) => t.g && t.y === p.y && Math.abs(t.x - p.x) < p.w / 2 + 4;
  const bobs = BOBS.map((b) => ({ b, pl: floors.find((f) => f.bob === b[3]) }));
  let tick = 0;
  let slab = 0;
  let slabT = 0;
  const pebT = PEBBLES.map(() => 0);
  let monkey = 0;
  let monkeyT = 0;
  let freed = false;
  let sprang = 0;
  let radio = 0;
  let foxPlate = 0;
  let foxStop = 0;
  let doneT = 0;
  // The gold tortoise: walks the back of its floor, stops to look at you, pulls in when shot at. Bullets on it and the rifle's beam.
  const [ta, tb, ty] = TORTOISE;
  const tort = { x: (ta + tb) / 2, d: 1, in: 0, walk: 0, gold: Math.max(0, GOLD.hits - got) };
  const coins = [];
  let picked = 0;
  const pathHits = (n, x, y0, y1, r) => x > Math.min(n.x, n.x - n.vx) - r && x < Math.max(n.x, n.x - n.vx) + r && n.y > y0 && n.y < y1;
  function tortoise() {
    const shots = game.bullets.filter((n) => n.o === HUMAN);
    const hit = shots.find((n) => pathHits(n, tort.x, ty - 64, ty + 2, 46));
    const beam = game.fx.find((f) => f.k === 'shot' && f.id === HUMAN && f.g === SNIPER_GUN && f.y > ty - 64 && f.y < ty + 2 && (tort.x - f.x) * f.f > -46 && (f.to === undefined || (f.to - tort.x) * f.f > -46));
    if (hit || beam) {
      if (hit) game.bullets = game.bullets.filter((n) => n !== hit);
      tort.in = TUCK;
      if (tort.gold > 0) {
        tort.gold--;
        const back = -(Math.sign(hit ? hit.vx : beam.f) || 1);
        coins.push({ x: tort.x + back * 30, y: ty - 40, vx: back * (2.2 + (tort.gold % 3) * 0.7), vy: -7, g: false });
      }
    } else if (shots.some((n) => Math.abs(n.x - tort.x) < 160 && Math.abs(n.y - ty) < 120)) tort.in = TUCK;
    if (tort.in > 0) tort.in--;
    const near = me.y > ty - 60 && me.y < ty + 60 && Math.abs(me.x - tort.x) < 110;
    tort.walk = tort.in <= 0 && !near;
    if (tort.walk) {
      tort.x += tort.d * 0.3;
      if (tort.x > tb) tort.d = -1;
      if (tort.x < ta) tort.d = 1;
    } else if (near && tort.in <= 0) tort.d = me.x > tort.x ? 1 : -1;
    for (const c of coins) {
      if (!c.g) {
        c.vy = Math.min(c.vy + 1.2, 14);
        c.x = Math.max(GOLD.land[0], Math.min(GOLD.land[1], c.x + c.vx));
        c.y += c.vy;
        if (c.y >= ty) Object.assign(c, { y: ty, g: true });
      }
      if (Math.abs(me.x - c.x) < PW / 2 + 10 && me.y > c.y - 24 && me.y - PH < c.y + 4) c.got = true;
    }
    for (let i = coins.length; i--; ) if (coins[i].got) (coins.splice(i, 1), picked++);
  }

  return {
    // The stones rise and sink under whoever and whatever stands on them.
    before() {
      tick++;
      for (const { b, pl } of bobs) {
        const y = bobY(b, tick) + Math.round(pl.dy ?? 0);
        if (y === pl.y) continue;
        for (const o of game.players) if (o.g && o.y === pl.y && o.x + PW / 2 > pl.x && o.x - PW / 2 < pl.x + pl.w) o.y = y;
        for (const t of game.traps) if (t.g && t.y === pl.y && t.x > pl.x && t.x < pl.x + pl.w) t.y = y;
        pl.y = y;
      }
    },
    after() {
      // The rock in the Garden: dust off the rim, then it drops and stays. Under it you're knocked back, not out.
      if (slab === 0 && me.g && me.y === SLAB.y && me.x > SLAB.at && me.x < SLAB.x1 + 200) slab = 1;
      if (slab === 1 || slab === 2) slabT++;
      if (slab === 1 && slabT > SLAB.dust) slab = 2;
      if (slab === 2 && slabT > SLAB.dust + SLAB.fall) {
        slab = 3;
        for (let x = SLAB.x0 + WALL_W / 2; x < SLAB.x1; x += 25) game.walls.push({ id: -9000 - x, o: -1, x: Math.min(x, SLAB.x1 - WALL_W / 2), y: SLAB.y, hp: 1e9, t: 1e9, full: 1e9, riser: 1 });
        game.fx.push({ k: 'boulderland', id: HUMAN, x: (SLAB.x0 + SLAB.x1) / 2, y: SLAB.y, f: 1 });
        if (me.y > SLAB.y - WALL_H && me.x > SLAB.x0 - PW / 2 - 2 && me.x < SLAB.x1 + PW / 2 + 2) {
          const dir = me.x < (SLAB.x0 + SLAB.x1) / 2 ? -1 : 1;
          me.x = dir < 0 ? SLAB.x0 - PW / 2 - 2 : SLAB.x1 + PW / 2 + 2;
          push(game, me, dir * 8, -6);
        }
      }
      tortoise();
      // Small stones: only while you're near, dust first.
      PEBBLES.forEach(([x, y], i) => {
        if (Math.abs(me.x - x) > PEB.near) {
          pebT[i] = 0;
          return;
        }
        pebT[i] = (pebT[i] + 1) % PEB.every;
        const u = (pebT[i] - PEB.dust) / PEB.fall;
        if (pebT[i] === PEB.dust + PEB.fall) game.fx.push({ k: 'thud', id: HUMAN, x, y, f: 1 });
        if (u > 0.5 && u <= 1 && me.i === 0 && Math.abs(me.x - x) < 22 && me.y > y - 80 && me.y - PH < y) {
          push(game, me, (me.x < x ? -1 : 1) * 8, -5);
          game.fx.push({ k: 'hit', id: HUMAN, x: me.x, y: me.y - PH / 2, f: 1 });
          pebT[i] = PEB.dust + PEB.fall;
        }
      });
      // The monkey, once (Adrian, Nov 26, second pass): up on his branch until your trap is on gate 1's plate, then down onto its left side
      // and the trap's his, 0.4 s; then back up to his branch with it (Adrian, Nov 26, third pass). A shot near him and he drops it. Until
      // he has it a hidden wall stands in the gate, so the first trap never lets you through.
      const plate = PLATES[MONKEY.plate];
      const gate = GATES.find((q) => q.id === plate.opens);
      const mx = MONKEY.sit;
      if (monkey === 0 && game.traps.some((n) => n.o === HUMAN && onPlate(plate, n))) {
        monkey = 2;
        monkeyT = 0;
      } else if (monkey === 2) {
        if (++monkeyT >= MONKEY.fall + MONKEY.grab) {
          const had = game.traps.some((n) => n.o === HUMAN && onPlate(plate, n));
          game.traps = game.traps.filter((n) => !(n.o === HUMAN && onPlate(plate, n)));
          if (had) game.fx.push({ k: 'trapback', id: HUMAN, x: plate.x - plate.w / 2, y: plate.y - 6, f: 1 });
          monkey = had ? 3 : 4;
          monkeyT = 0;
        }
      } else if (monkey === 3) {
        monkeyT++;
        const shot = game.bullets.some((n) => n.o === HUMAN && Math.abs(n.x - mx) < 150 && Math.abs(n.y - plate.y) < 120) || game.fx.some((f) => f.k === 'shot' && f.id === HUMAN && Math.abs(f.y - plate.y) < 120 && (f.x - mx) * -f.f < 260 && (f.x - mx) * -f.f > -20);
        if (monkeyT > 6 && shot) {
          // Dropped from his branch (Adrian, Nov 26: he goes back up his tree with it).
          game.traps.push({ id: game.nextId++, x: mx + 20, y: MONKEY.stem[1] - 10, vx: 2.2, vy: -5, o: HUMAN, t: TRAP_LIFE, g: false, r: undefined });
          monkey = 4;
          monkeyT = 0;
        }
      } else if (monkey === 4) monkeyT++;
      // Just short of the gate, so whoever leans on it doesn't count as standing under the gate (that would hold the gate open).
      const wallId = -9600;
      const walled = game.walls.some((w) => w.id === wallId);
      // Until he has it and the gate is fully down again, or a trap is back on the plate (Adrian, Nov 26: a second trap, or the one he
      // drops when shot, opens it). Then off for good: before, the wall came back as soon as the gate rose again.
      if (monkey >= 3 && (gateOf(gate.id) >= 1 || game.traps.some((n) => n.o === HUMAN && onPlate(plate, n)))) freed = true;
      const hold = !freed;
      if (hold && !walled) for (let k = 0; k < 5; k++) game.walls.push({ id: wallId - k, o: -1, x: gate.x - 8, y: gate.y - k * WALL_H, hp: 1e9, t: 1e9, full: 1e9, riser: 1 });
      if (!hold && walled) game.walls = game.walls.filter((w) => w.id > wallId || w.id <= wallId - 5);
      // A little one that walks into a trap springs it and is held a moment.
      for (const b of babies()) {
        if (b.hold > 0) b.hold--;
        if (b.st !== 0 || b.hold > 0) continue;
        const t = game.traps.find((n) => n.o === HUMAN && n.g && n.y === b.y && Math.abs(n.x - b.x) < 16);
        if (!t) continue;
        game.traps = game.traps.filter((n) => n !== t);
        game.fx.push({ k: 'trapped', id: -1, x: t.x, y: t.y, f: 1 });
        b.hold = LITTLE_HELD;
        sprang++;
      }
      if (!radio && me.g && me.y === DECK[2] && me.x > DECK[0] + 50 && me.x < DECK[1]) radio = 1;
      if (fed()) {
        if (!foxPlate && me.x > FOX.plate - 190 && me.x < FOX.plate + 200 && me.y >= 300) foxPlate = 1;
        if (!foxStop && me.x > FOX.stop - 40) foxStop = 1;
      }
      // The last plate: your trap closes on it and the road is over (Area 10's entrance takes it from there).
      if (doneT || game.traps.some((t) => t.o === HUMAN && onPlate(PLATES[LAST], t))) doneT++;
    },
    // The monkey has it: the gate that shuts now isn't your doing.
    robbed: () => monkey === 2 || (monkey === 3 && monkeyT < 60) || (monkey === 4 && monkeyT < 30),
    done: () => doneT > DONE_WAIT,
    ending: () => doneT > 0,
    // Open water: its surface under you, or null.
    sunk(p) {
      const w = WATERS.find(([a, b, y]) => p.x > a && p.x < b && p.y > y + 14);
      return w ? w[2] : null;
    },
    fell() {
      pebT.fill(0);
    },
    // to: the tortoise [x, facing, gold left, 2 pulled in / 1 walking / 0 standing]; co: coins [x, y]; tg: its coins picked, save's included.
    camp: () => ({ ms: { tk: tick, sl: [slab, slabT], pb: pebT, mk: [monkey, monkeyT], dn: doneT, to: [Math.round(tort.x * 10) / 10, tort.d, tort.gold, tort.in > 0 ? 2 : +tort.walk], co: coins.map((c) => [Math.round(c.x), Math.round(c.y)]) }, tg: got + picked, mk: +(monkey >= 3), sp: sprang, rd: radio, fp: foxPlate, fo: foxStop, sd: +(slab === 3), fd: +fed() }),
  };
}
