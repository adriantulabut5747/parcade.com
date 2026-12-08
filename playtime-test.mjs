// Playtime test: node playtime-test.mjs (account.js `countTime`)
import assert from 'node:assert/strict';
const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) };
const { countTime } = await import('./site/account.js');
countTime('pvp', 5);
assert.equal(stored.size, 0, 'a guest is never counted');
stored.set('parcade-sync', JSON.stringify({ user: 'u1' }));
countTime('pvp', 5);
countTime('pvp', 5);
countTime('campaign', 5);
const t = JSON.parse(stored.get('parcade-time'));
assert.deepEqual(Object.entries(t.secs).map(([k, n]) => [k.replace(/ \d{4}-\d\d-\d\d /, ' '), n]), [['u1 pvp', 10], ['u1 campaign', 5]]);
assert.ok(t.device >= 0 && t.device < 1000);
console.log('playtime ok');
