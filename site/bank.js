// Area 2, The Grand Hotel: the Counting House (Adrian, Nov 17; docs/hotel.md). Out of the second vent, low in the room's left wall, next to a
// locked door marked WINERY; past it The Boss's counting house under the hotel, four of his men at work, a real fight to practise on before
// him. Beat all four and the last one drops the key; J at the door with it and you're through (for now straight on to the vault fight;
// the wine cellar and its charges come later, Adrian). Optional: the coin drawer, the coat check's fedora, the pneumatic tube's canister,
// the black card on the floor by the door.
// Adrian's: the room after the vent, guards to practise on, surprised like everyone in the hotel, the vent bottom left, the door by it, the
// key from the four, the WINERY sign, the tube, the two finds, the card. This file is the rules; counting.js is the art. Layout, numbers,
// the men's jobs and every line here: mine, unconfirmed.
import { KEY, PH } from './sim.js';
import { ACTS, FLAG_GRACE, KO_HITS, STARTLE, SURPRISE, FEAR } from './club.js';

export const FLOOR = 420;
// Floor to ceiling fits between the bars at the room's camera (CLAUDE.md, Interiors; the War Room's 235).
export const CEIL = FLOOR - 235;
export const ROOM = { L: 0, R: 2560 };
export const ZOOM = 1.45;
// The second vent's mouth, high in the left end wall (Adrian, Nov 17: you fall out of it; vent.js's long take); the door marked WINERY beside it.
export const VENT = { x0: 26, x1: 96, y0: FLOOR - 160, y1: FLOOR - 120 };
export const DOOR = { x0: 214, x1: 314, top: FLOOR - 156 };
export const DOOR_X = (DOOR.x0 + DOOR.x1) / 2;
// The coin chutes in the floor (pits into the dark under the house), the counting dais, the cash cage's roof. Nov 17 (Adrian: much
// bigger gaps): 190 wide, so only a running double jump clears one (a single carries ~137, a double up to ~255).
export const PITS = [[800, 990], [1640, 1830]];
export const DAIS = { x0: 1150, x1: 1370, y: FLOOR - 70 };
export const CAGE = { x0: 2040, x1: 2290, y: FLOOR - 76 };
// Things J does something with: the tube's basket, the black card on the floor, the coat check, the teller's drawer.
export const TUBE = 600;
export const CARD = 384;
export const COATS = 470;
export const DRAWER = 724;
// The board of the night's takings (split-flap, live) and the counting machines along the back.
export const BOARD = 1260;

export const BANK_PLATFORMS = [
  { x: ROOM.L - 20, y: FLOOR, w: PITS[0][0] - ROOM.L + 20, bank: true },
  { x: PITS[0][1], y: FLOOR, w: PITS[1][0] - PITS[0][1], bank: true },
  { x: DAIS.x0, y: DAIS.y, w: DAIS.x1 - DAIS.x0, bank: true },
  { x: PITS[1][1], y: FLOOR, w: ROOM.R + 20 - PITS[1][1], bank: true },
  { x: CAGE.x0, y: CAGE.y, w: CAGE.x1 - CAGE.x0, bank: true },
];

// His four. act: what they're busy with (club.js's ACTS, drawn by clubfolk.js); see: how far they notice you. Mine.
const MAN = { mafia: true, kind: 'bank', label: 'Mafia man' };
export const BANK_MEN = [
  // On the phone by the first sorting machine, past the first chute, his back to you (out of pistol reach of where you come in: flags are
  // always safe, Adrian, Nov 14).
  { ...MAN, x: 1070, y: FLOOR, act: 'phone', see: 300, f: 1 },
  // Up on the dais, counting the night's stacks.
  { ...MAN, x: 1270, y: DAIS.y, act: 'count', see: 480, f: -1 },
  // At the card table past the second chute.
  { ...MAN, x: 1930, y: FLOOR, act: 'cards', see: 420, f: 1 },
  // Asleep in a chair by the deposit boxes; a frightened one, he backs off before he fights.
  { ...MAN, x: 2440, y: FLOOR, act: 'sleep', see: 160, fear: 1, f: -1 },
];

const MEN_FIRE = 40;
const FIRE_REACH = 720;
const DOOR_REACH = 60;
const SPOT_REACH = 38;
// The canister drops into the tube's basket as you come along the counter.
const TUBE_AT = TUBE - 300;
// The key, once dropped: how near you pick it up.
const KEY_REACH = 30;
const DROP_SCREAMS = ['AAAAAAAAAA', 'NOT THE CHUTE', 'I’M IN THE COINS', 'MY HAAAT', 'TELL THE BOSS'];

export function createBank({ game, me, fly }) {
  const kos = [];
  let outs = 0;
  let grace = 0;
  // tube: 0 empty, 1 the canister's in the basket, 2 read. card: picked up. key: where it lies (null), or picked up (`have`).
  let tube = 0;
  let card = 0;
  let key = null;
  let have = 0;
  let last = null;
  const men = () => game.players.filter((p) => p.kind === 'bank');
  const onFloor = (x, y) => BANK_PLATFORMS.some((pl) => pl.y === y && x >= pl.x && x <= pl.x + pl.w);

  function alert(p) {
    if (p.al >= 0) return;
    p.al = 0;
    game.fx.push({ k: 'bkstartle', id: p.id, x: p.x, y: p.y - PH, f: p.f });
  }
  const alertNear = (x, reach) => {
    for (const p of men()) if (Math.abs(p.x - x) < reach) alert(p);
  };

  // His men's keys (club.js's rules: busy, surprised, then they keep their distance and fire when you're level).
  function manKeys(p, floorAt) {
    if (p.al === undefined) p.al = -1;
    const dx = me.x - p.x;
    const far = Math.abs(dx);
    if (p.al < 0) {
      if (far < (p.see ?? 400) && Math.abs(me.y - p.y) < 120) {
        alert(p);
        // His shout wakes whoever's near him.
        alertNear(p.x, 520);
      }
      return 0;
    }
    p.al++;
    if (p.al < SURPRISE) {
      if (p.al === STARTLE) p.f = Math.sign(dx) || p.f;
      return 0;
    }
    p.f = Math.sign(dx) || p.f;
    if (!p.g) return 0;
    if (p.fear && p.al < SURPRISE + FEAR) {
      const away = -Math.sign(dx) || -1;
      return floorAt(p.x + away * 24, p.y) ? (away < 0 ? KEY.LEFT : KEY.RIGHT) : 0;
    }
    const level = Math.abs(me.y - p.y) < 30;
    const fire = grace === 0 && level && far < FIRE_REACH && (game.tick + p.id * 13) % MEN_FIRE === 0 ? KEY.SHOOT : 0;
    let dir = 0;
    if (far > 420) dir = Math.sign(dx);
    else if (far < 140) dir = -Math.sign(dx);
    if (dir && !floorAt(p.x + dir * 26, p.y)) dir = 0;
    return fire | (dir < 0 ? KEY.LEFT : dir > 0 ? KEY.RIGHT : 0);
  }

  // What J would do where you stand: '' (shoot), 'door' (with the key), 'locked', 'tube', 'card'.
  function spot() {
    if (!me.g || me.y !== FLOOR) return '';
    if (Math.abs(me.x - DOOR_X) < DOOR_REACH) return have ? 'door' : 'locked';
    if (tube === 1 && Math.abs(me.x - TUBE) < SPOT_REACH) return 'tube';
    if (!card && Math.abs(me.x - CARD) < SPOT_REACH) return 'card';
    return '';
  }
  // J at a spot. Returns true when it's the door opening (the room ends: phase 'goal').
  function use(s) {
    if (s === 'door') {
      Object.assign(me, { x: DOOR_X - 30, vx: 0, f: 1 });
      game.fx.push({ k: 'bkunlock', id: 0, x: DOOR_X, y: FLOOR, f: 1 });
      return true;
    }
    if (s === 'locked') game.fx.push({ k: 'bklocked', id: 0, x: DOOR_X, y: FLOOR - 80, f: 1 });
    else if (s === 'tube') {
      tube = 2;
      game.fx.push({ k: 'bknote', id: 0, x: TUBE, y: FLOOR - 60, f: 1 });
    } else if (s === 'card') {
      card = 1;
      game.fx.push({ k: 'bkcard', id: 0, x: CARD, y: FLOOR, f: 1 });
    }
    return false;
  }

  function before() {
    if (grace > 0) grace--;
    if (tube === 0 && me.x > TUBE_AT) {
      tube = 1;
      game.fx.push({ k: 'bktube', id: 0, x: TUBE, y: FLOOR - 60, f: 1 });
    }
  }

  // After step(): the room's end walls, his men out cold or down a chute, the key.
  function after() {
    for (const p of [me, ...men()]) {
      if (p.x < ROOM.L + 14) Object.assign(p, { x: ROOM.L + 14, vx: Math.max(0, p.vx) });
      if (p.x > ROOM.R - 14) Object.assign(p, { x: ROOM.R - 14, vx: Math.min(0, p.vx) });
    }
    for (const p of men()) {
      const hits = game.fx.filter((f) => f.id === p.id && (f.k === 'hit' || f.k === 'hitbig')).length;
      if (hits) {
        p.kh = (p.kh ?? 0) + hits;
        alert(p);
        // A shot in here wakes the room.
        alertNear(p.x, 900);
      }
      if (p.kh >= KO_HITS && p.g) {
        kos.push([Math.round(p.x), p.y, p.f, p.id]);
        out(p, 'clko');
        continue;
      }
      // Down a chute: gone screaming into the dark.
      if (!p.g && p.y > FLOOR + 24) {
        fly({ id: p.id, h: p.hero, n: -1, s: DROP_SCREAMS[outs % DROP_SCREAMS.length], x: p.x, y: p.y, d: Math.sign(p.vx) || -1, t: 0, dn: 1 });
        out(p);
      }
    }
    // The last of them drops the key: where he went out cold, or at the chute's lip he went over.
    if (!key && !have && outs >= BANK_MEN.length && last) {
      let { x, y } = last;
      if (!onFloor(x, y)) {
        y = FLOOR;
        const pit = PITS.find(([a, b]) => x > a - 10 && x < b + 10);
        if (pit) x = x - pit[0] < pit[1] - x ? pit[0] - 26 : pit[1] + 26;
      }
      key = { x: Math.round(x), y, t: game.tick };
      game.fx.push({ k: 'bkkey', id: 0, x: key.x, y: key.y, f: 1 });
    }
    if (key && !have && me.g && me.y === key.y && Math.abs(me.x - key.x) < KEY_REACH && game.tick - key.t > 12) {
      have = 1;
      game.fx.push({ k: 'bkgotkey', id: 0, x: key.x, y: key.y, f: 1 });
    }
  }
  function out(p, k) {
    outs++;
    last = { x: p.x, y: p.g ? p.y : FLOOR };
    if (k) game.fx.push({ k, id: p.id, x: p.x, y: p.y, f: p.f });
    game.players = game.players.filter((o) => o !== p);
  }

  return {
    manKeys,
    spot,
    use,
    before,
    after,
    // Back from a fall: his men hold their fire a moment (Adrian, Nov 14: flags are always safe).
    fell: () => (grace = FLAG_GRACE),
    camp: () => ({
      bk: {
        men: men().map((p) => [p.id, ACTS.indexOf(p.act), p.al ?? -1, p.fear ? 1 : 0]),
        ko: kos,
        key: key && !have ? [key.x, key.y, key.t] : null,
        hk: have,
        tb: tube,
        cd: card,
        at: spot(),
        co: outs,
      },
    }),
  };
}
