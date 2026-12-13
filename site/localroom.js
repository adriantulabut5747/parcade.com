// Same-screen PvP's room (Dec 13): Practice's in-page room (practice.js) with up to four seats, each a person on their own device
// (local.js) or a bot. It looks like a connection to the client, so the fight, HUD and results work as they do online.
// The match: first to `first` rounds, `lives` each, a fixed map or a new random one every round. Heroes stay between rounds.
import { LEVELS, botKeys, newBrain } from './bot.js';
import { bitsOf } from './local.js';
import { END_HOLD, FOE_LEVEL, addPlayer, newGame, randomGear, setHero, snapshotOf, step } from './sim.js';

// cfg: { level, lives, first, map (null = random) }. seats: [{ id, dev (null for a bot), hero, h2 }].
export function createLocal(cfg, receive) {
  const level = LEVELS[cfg.level] ?? LEVELS.medium;
  let game = null;
  let brains = new Map();
  let humans = [];
  let ack = 0;
  const room = {
    readyState: 1,
    game: null,
    // The match's winner's id once someone reaches `first` (null until then).
    champ: null,
    started: false,
    send(text) {
      const m = JSON.parse(text);
      // Only the ack matters: every seat's keys are read from its own device in tick().
      if ('s' in m) ack = m.s;
    },
    start(seats) {
      game = newGame();
      // The bots' gear levels follow their difficulty; people are all level 1, so nobody brings an edge from their own panel.
      game.lv = FOE_LEVEL[cfg.level] ?? 1;
      game.lives = cfg.lives;
      game.choice = cfg.map;
      if (cfg.map !== null) game.map = cfg.map;
      brains = new Map();
      humans = seats.filter((s) => s.dev).map((s) => s.id);
      for (const s of [...seats].sort((a, b) => a.id - b.id)) {
        const p = addPlayer(game, s.id);
        p.dev = s.dev;
        if (s.dev) p.lv = 1;
        else {
          p.bot = 1;
          brains.set(s.id, newBrain(s.id, level, humans[0] ?? 0, null));
        }
      }
      for (const s of seats) setHero(game, s.id, s.hero, s.h2);
      room.game = game;
      room.champ = null;
      room.started = true;
      // One look at the hero select's end before the first step, so the client calls FIGHT! as the round starts, as it does online.
      receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game) })));
      game.fx = [];
    },
    // Same heroes, scores back to nothing.
    rematch() {
      for (const p of game.players) p.wins = 0;
      room.champ = null;
      // Ends the held results: the next tick readies everyone and the round starts.
      game.over = 1;
    },
    tick() {
      if (!game) return;
      // The deciding round's results stay up until the match card's choice.
      if (room.champ !== null && game.over <= 1) return;
      if (game.pick > 0) for (const p of game.players) p.ready = true;
      step(game, (id) => (brains.has(id) ? botKeys(game, brains.get(id)) : bitsOf(game.players.find((p) => p.id === id)?.dev ?? '')));
      endIfOut();
      if (game.over > 0 && game.win !== null && room.champ === null && game.players.some((p) => p.wins >= cfg.first)) room.champ = game.win;
      receive(JSON.parse(JSON.stringify({ a: ack, ...snapshotOf(game) })));
      game.fx = [];
    },
  };

  // Every person out: the bots could dodge each other for ever, so the round goes to the strongest one left (practice.js's rule).
  function endIfOut() {
    if (game.pick > 0 || game.over > 0 || !brains.size) return;
    if (game.players.some((p) => humans.includes(p.id) && p.lives > 0)) return;
    const [winner] = game.players.filter((p) => p.lives > 0).sort((a, b) => b.lives - a.lives || b.kos - a.kos);
    if (!winner) return;
    winner.wins++;
    game.win = winner.id;
    game.over = END_HOLD;
  }
  return room;
}

// A bot's hero: any, and its L any other hero's gear.
export function botHero(taken, count) {
  const free = Array.from({ length: count }, (_, i) => i).filter((h) => !taken.includes(h));
  const hero = free[Math.floor(Math.random() * free.length)] ?? 0;
  return { hero, h2: randomGear(hero) };
}
