// paint.js's line skip (Nov 23): the first J finishes the typing, the next ends the line and fast-forwards until the next line shows.
//   node browser-tests/line-skip-test.mjs
import assert from 'node:assert/strict';
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { documentElement: { classList: { contains: () => false } } };
const P = await import('../site/paint.js');

P.sawLine(2000, 600, 'First line.');
assert.equal(P.takeSkip(), 600, 'typing: jump to its last letter');
assert.equal(P.ffRate(), 1, 'no fast-forward while finishing the typing');
P.sawLine(1400, 0, 'First line.');
assert.equal(P.takeSkip(), 1420, 'typed: jump past its end');
assert.equal(P.ffRate(), 5, 'then fast-forward');
P.sawLine(1400, 0, 'First line.');
assert.equal(P.ffRate(), 5, 'the same line still fading keeps it going');
P.sawLine(3000, 900, 'Second line.');
assert.equal(P.ffRate(), 1, 'the next line stops it');
assert.equal(P.takeSkip(), 900, 'and its first J finishes its typing');
assert.equal(P.takeSkip(), 0, 'no line seen since: nothing to skip');
P.sawLine(500, 0, 'Last.');
P.takeSkip();
P.stopFF();
assert.equal(P.ffRate(), 1, 'stopFF ends it');
console.log('line skip ok');
