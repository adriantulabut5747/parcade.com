// Area 14's canal (canalrun.js, canal.js), in Node on a stub canvas:
//  1. a bot that looks about a second ahead swims it from every mark to the falls, so every stretch can be survived, and unhit;
//  2. doing nothing, hugging the bed and holding the surface all get you killed; the time is 19 to 26 s;
//  3. the whole scene drawn start to end, and a death and a Skip.
// Run: node browser-tests/canal-run.mjs   (RULES=1: the rules only; VIEW=0|1: one of the two screens)
import assert from 'node:assert/strict';
import { ctx } from './stub.mjs';
const { KEY } = await import('../site/sim.js');
const R = await import('../site/canalrun.js');
const DT = 1 / 60;
const copy = (s) => ({ ...s, gone: [...s.gone], shark: { ...s.shark } });

// ---------- 1. The bot: every 0.12 s the best of up / down / nothing over the next 6 moves of 0.2 s ----------
const MOVES = [0, KEY.JUMP, KEY.DOWN];
const run = (s, keys, steps) => {
  for (let i = 0; i < steps && s.ph === 'swim'; i++) if (R.step(s, keys, DT).includes('hit')) s.hits = (s.hits ?? 0) + 1;
  return s;
};
function look(s, n) {
  if (s.ph === 'lost') return -1e6 + s.x;
  if (!n) return s.x - (s.hits ?? 0) * 2000 - Math.abs(s.y - 190) * 0.05;
  let best = -Infinity;
  for (const k of MOVES) best = Math.max(best, look(run(copy(s), k, 12), n - 1));
  return best;
}
export function think(s, n = 5) {
  let best = -Infinity;
  let key = 0;
  for (const k of MOVES) {
    const v = look(Object.assign(run(Object.assign(copy(s), { hits: 0 }), k, 12)), n);
    if (v > best) [best, key] = [v, k];
  }
  return key;
}
function swim(m) {
  const s = R.newRun(m);
  const seen = {};
  let key = 0;
  for (let i = 0; s.ph === 'swim' && s.t < 90; i++) {
    if (i % 7 === 0) key = think(s);
    for (const d of R.step(s, key, DT)) (seen[d] = (seen[d] ?? 0) + 1), process.env.LOG && console.log(s.t.toFixed(1), d, Math.round(s.x), Math.round(s.y));
  }
  return { s, seen };
}
for (let m = 0; m < R.MARKS.length; m++) {
  const { s, seen } = swim(m);
  console.log(`mark ${m}: ${s.t.toFixed(1)} s, ${Object.entries(seen).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  assert.equal(s.ph, 'fall', `from mark ${m} the bot reaches the falls (died of ${s.why} at ${Math.round(s.x)},${Math.round(s.y)})`);
  assert.ok(!seen.hit, `mark ${m}: all of it can be cleared`);
  if (!m) {
    assert.ok(s.t > 19 && s.t < 26, `19 to 26 s, was ${s.t.toFixed(1)}`);
    for (const d of ['shark', 'bite', 'edge']) assert.ok(seen[d], `${d} happens`);
  }
}
// ---------- 2. No lazy way through ----------
for (const [what, key] of [['nothing', () => 0], ['the bed', () => KEY.DOWN], ['the surface', () => KEY.JUMP]]) {
  for (let m = 0; m < R.MARKS.length; m++) {
    const s = R.newRun(m);
    for (let i = 0; s.ph === 'swim' && i < 60 * 90; i++) R.step(s, key(s), DT);
    console.log(`${what} from mark ${m}: ${s.why} at ${Math.round(s.x)}`);
    assert.equal(s.ph, 'lost', `${what} from mark ${m} must not get through`);
  }
}
{
  // Flat on the bed when the shark comes lives; a little higher doesn't.
  for (const [y, why] of [[R.LOW, ''], [R.FLAT - 20, 'shark']]) {
    const s = Object.assign(R.newRun(4), { x: R.SHARK.at - 5, y, m: 3, shark: { t: -1, x: 0, ate: false } });
    for (let i = 0; i < 60 * 3.4 && s.ph === 'swim'; i++) R.step(s, 0, DT), (s.y = y), (s.vy = 0);
    assert.equal(s.why, why, `at ${y} when it comes`);
  }
}
console.log('canal rules ok');
if (process.env.RULES) process.exit(0);

// ---------- 3. The picture ----------
// The game's own load order: the film kit and the entrances import each other.
await import('../site/climb.js');
const { createCanal } = await import('../site/canal.js');
const VIEWS = [{ l: 0, t: 0, w: 960, h: 540 }, { l: -200, t: -110, w: 1360, h: 628 }];
for (const view of process.env.VIEW ? [VIEWS[+process.env.VIEW]] : VIEWS) {
  for (const how of ['swim', 'die', 'skip']) {
    let ended = 0;
    const scene = createCanal('Adrian', () => ended++);
    let now = 1000;
    let key = 0;
    const seen = {};
    for (; now < 120000 && !ended; now += 16) {
      const s = scene.state();
      seen[s.ph] = 1;
      if (how !== 'die' && s.ph === 'swim' && Math.round((now - 1000) / 16) % 7 === 0) key = think(s, 4);
      // It waits for a key before its first frame.
      scene.frame(ctx, view, now % 3000 < 1500 ? 2 : 1, s.t ? key : KEY.SHOOT, now);
      if (how === 'skip' && now > 4000) scene.skip();
      if (how === 'die' && now > 40000) break;
    }
    if (how !== 'die') assert.equal(ended, 1, `${how}: ends once (${JSON.stringify(seen)})`);
    else assert.ok(seen.lost, 'a death starts again');
    if (how === 'swim') for (const k of ['swim', 'fall']) assert.ok(seen[k], `${k} drawn`);
  }
}
console.log('canal ok');
process.exit(0);
