// Area 14's ride on the turtle (beastrun.js, beast.js), in Node on a stub canvas:
//  1. a bot that looks about a second ahead rides it from every mark to the river without being hit, so every stretch can be done;
//  2. standing still, holding any one key and never hooking all lose; the ride is 20 to 30 s; thrown off, L in time brings you back;
//  3. the whole scene drawn start to end at two screens: the film, the ride, a miss, the dive into the canal, the swim as it's handed on;
//     and a Skip.
// Run: node browser-tests/beast-run.mjs   (RULES=1: the rules only; VIEW=0|1: the picture at one screen only)
import assert from 'node:assert/strict';
import { ctx } from './stub.mjs';
const { KEY } = await import('../site/sim.js');
const R = await import('../site/beastrun.js');
const copy = (s) => ({ ...s, p: { ...s.p }, rocks: s.rocks.map((r) => ({ ...r })), done: [...s.done] });

// ---------- 1. The bot: every 3 steps the best of these, looking 8 moves of 3 steps ahead ----------
const MOVES = [0, KEY.RIGHT, KEY.LEFT, KEY.DOWN, KEY.JUMP | KEY.RIGHT, KEY.JUMP];
const play = (s, k, n) => {
  let bad = 0;
  for (let i = 0; i < n; i++) for (const e of R.step(s, s.ph === 'off' ? (s.pt === 4 ? KEY.SKILL2 : 0) : k)) if (e === 'hit' || e === 'off' || e === 'lost') bad++;
  return bad;
};
function best(s) {
  // A beam: the 14 best futures kept at each move.
  let beam = [{ s: copy(s), cost: 0, first: 0 }];
  for (let n = 0; n < 8; n++) {
    const next = [];
    for (const b of beam) for (const k of MOVES) {
      const c = copy(b.s);
      const hits = play(c, k, 3);
      next.push({ s: c, cost: b.cost + hits * 1000 + Math.abs(c.p.x) * 0.02 + (k ? 0.1 : 0), first: n ? b.first : k });
    }
    beam = next.sort((x, y) => x.cost - y.cost).slice(0, 14);
  }
  return beam[0].first;
}
export function ride(m, log) {
  const s = R.newRide(m);
  const seen = {};
  while (s.ph !== 'end' && s.ph !== 'lost' && s.t < 1500) {
    const k = best(s);
    for (let i = 0; i < 3; i++) for (const e of R.step(s, s.ph === 'off' ? (s.pt === 4 ? KEY.SKILL2 : 0) : k)) (seen[e] = (seen[e] ?? 0) + 1), log?.(e, s);
  }
  return { s, seen };
}
for (let m = 0; m < R.MARKS.length; m++) {
  const { s, seen } = ride(m);
  console.log(`mark ${m}: ${(s.t / 30).toFixed(1)} s, ${Object.entries(seen).filter(([k]) => !k.startsWith('pass')).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  assert.equal(s.ph, 'end', `from mark ${m} it reaches the river (lost: ${s.why} at ${Math.round(s.d)})`);
  assert.ok(!seen.hit, 'every one of them can be cleared');
  // Only the ledge throws whoever plays it well.
  assert.equal(seen.off ?? 0, m < 2 ? 1 : 0, 'off it once, at the ledge');
  assert.equal(seen.caught ?? 0, seen.off ?? 0);
  if (!m) assert.ok(s.t > 600 && s.t < 900, `20 to 30 s, was ${(s.t / 30).toFixed(1)}`);
}
// ---------- 2. No lazy way through ----------
for (const [what, key] of [['nothing', 0], ['D', KEY.RIGHT], ['S', KEY.DOWN], ['W', KEY.JUMP], ['A', KEY.LEFT]]) {
  for (let m = 0; m < R.MARKS.length; m++) {
    const s = R.newRide(m);
    while (s.ph !== 'end' && s.ph !== 'lost' && s.t < 1500) R.step(s, key);
    assert.equal(s.ph, 'lost', `${what} from mark ${m} must not get through`);
  }
}
{
  // Mashing W and L together isn't a way through without a hit either.
  const s = R.newRide(0);
  let hits = 0;
  while (s.ph !== 'end' && s.ph !== 'lost' && s.t < 1500) for (const e of R.step(s, s.t % 2 ? KEY.JUMP | KEY.SKILL2 : 0)) hits += e === 'hit' || e === 'off';
  assert.ok(hits > 4, `mashing gets hit, ${hits}`);
  // Thrown: L in time brings you in on your feet, late doesn't.
  for (const [when, how] of [[5, 'ride'], [R.CATCH + 3, 'lost']]) {
    const t = R.newRide(1);
    t.p.x = -R.EDGE - 20;
    R.step(t, 0);
    assert.equal(t.ph, 'off');
    for (let i = 0; i < 40 && t.ph !== 'lost' && !(t.ph === 'ride'); i++) R.step(t, i === when ? KEY.SKILL2 : 0);
    assert.equal(t.ph, how, `L after ${when} steps`);
  }
}
console.log('ride rules ok');
if (process.env.RULES) process.exit(0);

// ---------- 3. Drawn, at a PC's screen and a phone's ----------
await import('../site/art.js');
const { STOPS } = await import('../site/campaign.js');
const { createBeast } = await import('../site/beast.js');
const road = STOPS.find((s) => s.road?.drown).road;
const VIEWS = [[{ l: 0, t: 0, w: 960, h: 540 }, { x: 6390, lens: { x: 6440, y: 262, z: 1 } }], [{ l: 0, t: 0, w: 1170, h: 540 }, null]];
for (const [view, at] of process.env.VIEW ? [VIEWS[+process.env.VIEW]] : VIEWS) {
  let done = 0;
  let swim = null;
  const b = createBeast('You', road, (c) => (done++, (swim = c)), at);
  let now = 1000;
  let k = 0;
  const seen = {};
  const worst = { x: 0, what: '' };
  let was = null;
  for (let f = 0; f < 6000 && !done; f++) {
    now += 1000 / 60;
    const { part, s } = b.state();
    seen[part] = (seen[part] ?? 0) + 1;
    // Once thrown off on purpose: the lost, the black, the same mark again.
    if (part === 'ride' && f % 6 === 0) k = s.ph === 'off' ? (s.m === 2 && !seen.lost ? 0 : s.pt > 3 ? KEY.SKILL2 : 0) : s.m === 2 && !seen.lost ? KEY.LEFT : best(s);
    if (s.ph === 'lost') seen.lost = 1;
    if (s.ph === 'off' && s.pt === 1) k = 0;
    b.frame(ctx, view, 1, part === 'ride' ? k : b.state().t ? 0 : KEY.SHOOT, now);
    was = part;
  }
  assert.equal(done, 1, `it ends (in ${was}, ${JSON.stringify(seen)})`);
  assert.ok(seen.lost && seen.wake > 400 && seen.dive > 120, JSON.stringify(seen));
  // It leaves the swim running: you alone in the same water, past the shaft, going right.
  const st = swim.state();
  assert.ok(swim.playing() && st.x > 230 && st.x < 420 && Math.abs(st.y - 130) < 14 && st.vx > 180, JSON.stringify([st.x, st.y, st.vx, st.vy]));
  for (let f = 0; f < 60; f++) swim.frame(ctx, view, 1, 0, (now += 16));
  assert.ok(st.x > 480 && swim.state().ph === 'swim');
  console.log(`${view.w} wide: ${JSON.stringify(seen)}`);
  // Skip: the film to the ride, the dive to the swim.
  let out = 0;
  const c = createBeast('You', road, () => out++, at);
  for (let f = 0; f < 90; f++) c.frame(ctx, view, 1, KEY.SHOOT, (now += 16));
  c.skip();
  c.frame(ctx, view, 1, 0, (now += 16));
  assert.equal(c.phase(), 'ride');
  assert.ok(c.playing());
  c.close();
}
console.log('beast ok');
process.exit(0);
