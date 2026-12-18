// Lantern Row's festival night (Dec 16, Adrian's pick A of three; every place, number and rule here mine, unseen by him):
// - the gallery: a stall on Inn Row where J at its counter starts a round; paper targets drop on strings over the street ahead at three
//   heights (a standing shot, a jump, a double jump), gold ones worth three; walk off the counter and the round ends. The first round
//   that makes `prize` pays its coins once (the page saves them, `gallery20`). Dec 17 (Adrian: "a real semi minigame", a leaderboard):
//   targets come faster and stay shorter as the round runs, and every STREAK hits with none got away makes each worth one more, to
//   MULT_MAX; one that gets away starts the count again. The page sends the score up (account.js `galleryShot`).
// - the roof cords: festival lanterns on a rope between two poles over the roofs where the masked men come; a shot through one drops
//   the whole string (sim.js Mae's lanterns: they burst on whoever they hit and burn where they land, sparing you). Back up on a fall.
// Driven by campaign.js createRoad like storerun.js: `what`/`press` for J, `after` the step, `fell`, `camp`. cfg is TOWN_ROAD's `fest`.
import { KEY } from './sim.js';

const secs = (n) => Math.round(n * 30);
// The gallery: how near the counter you stand to start, how far you may drift during a round, a target's hit radius.
export const MARK_REACH = 24;
const MARK_DRIFT = 44;
const TARGET_R = 11;
// A target every POP[0] steps at the start of a round, POP[1] at its end, standing LIFE (a gold one GOLD_LIFE), down to LIFE_END of it
// by the end; GOLDS of them gold, on the top row only.
const POP = [secs(0.85), secs(0.45)];
const LIFE_END = 0.7;
// Between rounds: long enough to see your score, and for the last shots' J not to start another.
const REST = secs(1.5);
// Hits in a row to make each worth one more, and the most each is worth.
const STREAK = 5;
const MULT_MAX = 4;
const FIRST_GOLD = STREAK * (MULT_MAX - 1);
const LIFE = secs(1.9);
const GOLD_LIFE = secs(1.3);
const GOLDS = 3;
// Hanging lanterns on a cord: the hit radius, as Mae's.
const LANTERN_HIT = 12;

// Whether a round's whole path this step passed within r of (x, y): the rifle's round would jump right over a target.
function pathNear(b, x, y, r) {
  const dx = b.vx;
  const dy = b.vy || 0;
  const ax = b.x - dx;
  const ay = b.y - dy;
  const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + dx * u - x, ay + dy * u - y) < r;
}

// The hanging lanterns of a cord: evenly between its poles, `drop` under the rope.
export const cordLanterns = (c) => Array.from({ length: c.n }, (_, i) => ({ x: c.x0 + ((i + 0.5) * (c.x1 - c.x0)) / c.n, y: c.y - c.drop }));

// The steps of a round its targets drop at.
function popTimes(total) {
  const at = [];
  for (let t = 1; t < total; t += Math.round(POP[0] + ((POP[1] - POP[0]) * t) / total)) at.push(t);
  return at;
}
const multOf = (streak) => Math.min(MULT_MAX, 1 + Math.floor(streak / STREAK));
// The most a round can score: every target hit, the gold ones at the top worth. supabase/schema.sql refuses more (campaign-test checks).
export function maxScore(G) {
  let sum = GOLDS * 2 * MULT_MAX;
  for (let i = 0; i < popTimes(secs(G.secs)).length; i++) sum += multOf(i);
  return sum;
}

export function createFestival({ game, me, cfg, ground, HUMAN }) {
  const G = cfg.gallery;
  const rand = Math.random;
  // ---- The gallery ----
  let round = null;
  let best = 0;
  let won = 0;
  let last = 0;
  let rest = 0;
  let nextId = 1;
  const street = () => ground(G.mark);
  const atMark = () => !round && !rest && me.g && me.y === street() && Math.abs(me.x - G.mark) < MARK_REACH;
  function startRound() {
    // Gold ones at three of the pops, only once a clean run would be at MULT_MAX: every round has the same most to score.
    const total = secs(G.secs);
    const at = popTimes(total);
    const golds = new Set();
    while (golds.size < GOLDS) golds.add(FIRST_GOLD + Math.floor(rand() * (at.length - 1 - FIRST_GOLD)));
    round = { t: 0, total, left: total, score: 0, streak: 0, pops: 0, at, golds, targets: [] };
    me.vx = 0;
    me.f = 1;
  }
  function endRound() {
    last = round.score;
    rest = REST;
    best = Math.max(best, round.score);
    if (round.score >= G.prize) won = 1;
    game.fx.push({ k: 'galleryend', id: HUMAN, x: G.mark, y: street() - 60, f: round.score });
    round = null;
  }
  function moveRound() {
    if (!round) {
      if (rest) rest--;
      return;
    }
    // Off the counter ends it; up on the balcony over it doesn't (a double jump lands there, and its shot is level with the top row).
    if (me.lives <= 0 || Math.abs(me.x - G.mark) > MARK_DRIFT) return endRound();
    // Hands on the counter: the pistol's kick pushes you about 4 px a shot and used to walk you off it (Dec 17). Left and right still move you.
    if (!(me.b & (KEY.LEFT | KEY.RIGHT))) {
      me.vx = 0;
      me.x += Math.max(-3, Math.min(3, G.mark - me.x));
    }
    round.t++;
    if (--round.left <= 0) return endRound();
    if (round.t === round.at[round.pops]) {
      const gold = round.golds.has(round.pops);
      const row = gold ? 2 : rand() < 0.42 ? 0 : rand() < 0.7 ? 1 : 2;
      // Not on top of one still standing.
      let x = 0;
      for (let k = 0; k < 6; k++) {
        x = G.range[0] + rand() * (G.range[1] - G.range[0]);
        if (round.targets.every((o) => Math.abs(o.x - x) > 40)) break;
      }
      round.targets.push({ id: nextId++, x: Math.round(x), row, gold: +gold, t: 0, life: Math.round((gold ? GOLD_LIFE : LIFE) * (1 - (1 - LIFE_END) * (round.t / round.total))) });
      round.pops++;
    }
    const base = street();
    round.targets = round.targets.filter((o) => {
      o.t++;
      if (o.t > o.life) {
        round.streak = 0;
        return false;
      }
      const y = base - G.rows[o.row];
      const shot = game.bullets.find((b) => b.o === HUMAN && pathNear(b, o.x, y, TARGET_R + 2));
      if (!shot) return true;
      game.bullets = game.bullets.filter((b) => b !== shot);
      round.score += (o.gold ? 3 : 1) * multOf(round.streak++);
      game.fx.push({ k: 'galleryhit', id: HUMAN, x: o.x, y, f: o.gold });
      return false;
    });
  }

  // ---- The roof cords ----
  const cut = cfg.cords.map(() => 0);
  function moveCords() {
    cfg.cords.forEach((c, i) => {
      if (cut[i]) return;
      const ls = cordLanterns(c);
      const shot = game.bullets.find((b) => b.o === HUMAN && ls.some((l) => pathNear(b, l.x, l.y, LANTERN_HIT)));
      if (!shot) return;
      game.bullets = game.bullets.filter((b) => b !== shot);
      cut[i] = 1;
      // Sim.js takes them from here: `at` 0, so each falls from where it hung (fx.js `hy`).
      for (const l of ls) game.lanterns.push({ id: game.nextId++, o: HUMAN, x: Math.round(l.x), y: l.y, hy: l.y, bot: c.y, t: 0, at: 0 });
      game.fx.push({ k: 'lanterncut', id: HUMAN, x: Math.round((c.x0 + c.x1) / 2), y: c.y - c.drop, f: 1 });
    });
  }

  return {
    // What J does here: 'gallery' at its counter with no round on, else '' (and J fires).
    what: () => (atMark() ? 'gallery' : ''),
    press() {
      if (atMark()) startRound();
    },
    playing: () => !!round,
    after() {
      moveRound();
      moveCords();
    },
    fell() {
      if (round) endRound();
      // A fall puts the cords back up for the next go.
      cut.fill(0);
    },
    // g: the gallery [left, score (the last round's once it's over), best, won, on, what each hit is worth]; gt: its targets [id, x, row, gold, age, life]; c: cords cut.
    camp: () => ({
      fv: {
        g: [round?.left ?? 0, round?.score ?? last, best, won, +!!round, round ? multOf(round.streak) : 1],
        gt: round ? round.targets.map((o) => [o.id, o.x, o.row, o.gold, o.t, o.life]) : [],
        c: cut,
      },
    }),
  };
}

