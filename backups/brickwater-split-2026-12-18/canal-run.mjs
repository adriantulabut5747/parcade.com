// Area 14's canal (canalrun.js, canal.js), in Node on a stub canvas:
//  1. a bot that looks about a second ahead swims it from every mark to the falls, so every stretch can be survived, and unhit;
//  2. doing nothing, hugging the bed, holding the surface and mashing J all get you killed; the time is 27 to 45 s;
//  3. the whole scene drawn start to end, and a death and a Skip.
// Run: node browser-tests/canal-run.mjs   (RULES=1: the rules only; VIEW=0|1: one of the two screens)
import assert from 'node:assert/strict';
import { ctx } from './stub.mjs';
const { KEY } = await import('../site/sim.js');
const R = await import('../site/canalrun.js');
const DT = 1 / 60;
const copy = (s) => ({ ...s, gone: [...s.gone], b: { ...s.b }, bits: s.bits.map((q) => ({ ...q })), queue: [...s.queue], rams: [...s.rams], fell: [...s.fell], jam: { ...s.jam }, shark: { ...s.shark } });

// ---------- 1. The bot: every 0.12 s the best of up / down / nothing over the next 6 moves of 0.2 s; at the gate, by its throes ----------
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
// What a person does at the gate: up to the ring, J while it's quiet, back when it gathers.
function atGate(s) {
  if (R.throe(s) > R.THROE.calm - 0.05 && R.throe(s) < R.THROE.all - 0.35) return s.x > R.PIN[0] - 112 ? KEY.LEFT : 0;
  if (!R.atPin(s)) return (s.x < R.PIN[0] - 40 ? KEY.RIGHT : s.x > R.PIN[0] + 10 ? KEY.LEFT : 0) | (s.y > R.PIN[1] + 14 ? KEY.JUMP : s.y < R.PIN[1] - 14 ? KEY.DOWN : 0);
  return Math.floor(s.t * 14) % 2 ? KEY.SHOOT : 0;
}
export function think(s, n = 5) {
  if (s.at === 'jam') return atGate(s);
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
  for (let i = 0; (s.ph === 'swim' || s.ph === 'free') && s.t < 90; i++) {
    if (s.at === 'jam' ? i % 2 === 0 : i % 7 === 0) key = think(s);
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
    assert.ok(s.t > 27 && s.t < 45, `27 to 45 s, was ${s.t.toFixed(1)}`);
    for (const d of [...R.WALLS.map((_, i) => `ram:${i}`), 'rock', 'jam', 'pull', 'free', 'look', 'burst', 'alone', 'shark', 'shell', 'snap', 'edge']) assert.ok(seen[d], `${d} happens`);
  }
}
// ---------- 2. No lazy way through ----------
for (const [what, key] of [['nothing', () => 0], ['the bed', () => KEY.DOWN], ['the surface', () => KEY.JUMP], ['mashing J', (s) => (Math.floor(s.t * 14) % 2 ? KEY.SHOOT : 0)]]) {
  for (let m = 0; m < R.MARKS.length; m++) {
    const s = R.newRun(m);
    for (let i = 0; (s.ph === 'swim' || s.ph === 'free') && i < 60 * 90; i++) R.step(s, key(s), DT);
    console.log(`${what} from mark ${m}: ${s.why} at ${Math.round(s.x)}`);
    assert.equal(s.ph, 'lost', `${what} from mark ${m} must not get through`);
  }
}
{
  // Under its shell when the shark comes lives; beside it doesn't.
  for (const [y, why] of [[R.LOW, ''], [R.UNDER - 30, 'shark']]) {
    const s = Object.assign(R.newRun(4), { x: R.SHARK.at - 5, y });
    for (let i = 0; i < 60 * 3.4 && s.ph === 'swim'; i++) R.step(s, 0, DT), (s.y = y), (s.vy = 0);
    assert.equal(s.why, why, `at ${y} when it comes`);
  }
  // Its head only reaches you by the ring, and only in a throe.
  const j = R.newRun(3);
  for (let i = 0; i < 60 * 8; i++) R.step(j, KEY.LEFT, DT), assert.ok(!j.hit, 'held back, its head never reaches you');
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
      seen[s.ph === 'swim' ? s.at : s.ph] = 1;
      if (how !== 'die' && s.ph === 'swim' && Math.round((now - 1000) / 16) % (s.at === 'jam' ? 2 : 7) === 0) key = think(s, 4);
      // It waits for a key before its first frame.
      scene.frame(ctx, view, now % 3000 < 1500 ? 2 : 1, s.t ? key : KEY.SHOOT, now);
      if (how === 'skip' && now > 4000) scene.skip();
      if (how === 'die' && now > 40000) break;
    }
    if (how !== 'die') assert.equal(ended, 1, `${how}: ends once (${JSON.stringify(seen)})`);
    else assert.ok(seen.lost, 'a death starts again');
    if (how === 'swim') for (const k of ['tow', 'jam', 'free', 'alone', 'fall']) assert.ok(seen[k], `${k} drawn`);
  }
}
console.log('canal ok');
process.exit(0);
