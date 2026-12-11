// The campaign in a real browser: home button, map, a fight through to becoming the boss, the road, and the next fight. Screenshots of every step.
// Needs only the page server and headless Chrome: node browser-tests/campaign-test.mjs E:/claude-tmp/shots
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SP = process.argv[2];
const BASE = 'http://127.0.0.1:8766/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

async function open() {
  const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const wait = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) {
      wait.get(m.id)?.(m);
      wait.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 400));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/fonts\.g/.test(m.params.entry.url || '')) errors.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      const id = ++n;
      wait.set(id, res);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500));
    return r.result.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Network.clearBrowserCache');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  return {
    close: () => fetch(`http://127.0.0.1:9333/json/close/${t.id}`),
    send,
    ev,
    go: (url) => send('Page.navigate', { url }),
    size: (w, h, mobile) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile }),
    touch: (on) => send('Emulation.setTouchEmulationEnabled', { enabled: on, maxTouchPoints: 5 }),
    shot: async (name) => {
      await send('Page.bringToFront');
      await sleep(80);
      const r = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`${SP}/${name}.png`, Buffer.from(r.result.data, 'base64'));
    },
    until: async (expression, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (await ev(expression)) return true;
        await sleep(50);
      }
      throw new Error(`timed out waiting for: ${expression}`);
    },
  };
}

const phase = `__arena.latest()?.camp?.ph`;
const room = `__arena.room().game`;

async function play(p, tag) {
  await p.go(BASE);
  await p.until(`window.__arena?.screen() === 'home'`);
  // Named, and every built boss already met: the name box, the opening scene and the long face-offs have their own test (opening-test.mjs). A rematch line still plays before each fight.
  await p.ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 2, done: 0, hero: 0, name: 'Kay', met: [1, 9, 12] }))`);
  await sleep(300);
  await p.shot(`${tag}-1-home`);
  assert.match(await p.ev(`document.getElementById('campaign-open').textContent`), /^Campaign/);
  await p.ev(`document.getElementById('campaign-open').click()`);
  await sleep(400);
  await p.until(`window.__arena?.screen() === 'map'`);
  await sleep(300);
  // The first visit asks for a difficulty, with no way past it, and Medium is the recommended one.
  assert.equal(await p.ev(`document.getElementById('diff').hidden`), false, 'it asks the first time');
  assert.equal(await p.ev(`document.getElementById('diff-back').hidden`), true, 'and has to be answered');
  assert.equal(await p.ev(`document.querySelectorAll('#diff-cards .diff-card').length`), 3);
  assert.equal(await p.ev(`document.querySelector('#diff-cards [data-diff="medium"] .new-tag')?.textContent`), 'Recommended');
  assert.equal(await p.ev(`document.querySelectorAll('#diff-cards .new-tag').length`), 1);
  await p.shot(`${tag}-2-difficulty`);
  await p.ev(`document.querySelector('#diff-cards [data-diff="medium"]').click()`);
  assert.equal(await p.ev(`document.getElementById('diff').hidden`), true);
  assert.equal((await p.ev(`__arena.save()`)).diff, 'medium');
  await p.shot(`${tag}-2-map-start`);
  assert.equal(await p.ev(`document.documentElement.scrollWidth <= innerWidth`), true, 'the map scrolls inside itself, not the page');
  assert.equal(await p.ev(`document.getElementById('trail-go').textContent`), 'Run');
  assert.equal(await p.ev(`document.querySelectorAll('.stop-fight').length`), 20);
  assert.equal(await p.ev(`document.querySelectorAll('.stop.locked').length`), 39, 'everything past the first stop is locked');
  assert.equal(await p.ev(`document.getElementById('trail-who-name').textContent`), (await p.ev(`__arena.save()`)).name || 'You', 'starts as you, by name');
  assert.equal(await p.ev(`document.querySelectorAll('#trail-list .list-slot').length`), 20, 'a slot on the list for every name');
  const end = await p.ev(`(() => { const s = document.getElementById('trail-scroll'); s.scrollLeft = 1e6; return s.scrollLeft; })()`);
  assert.ok(end > 2000, `the trail is long, scrolled to ${end}`);
  await sleep(100);
  await p.shot(`${tag}-3-map-end`);
  for (const at of [0.25, 0.5, 0.75]) {
    await p.ev(`document.getElementById('trail-scroll').scrollLeft = ${end * at}`);
    await sleep(60);
    await p.shot(`${tag}-3-map-${at * 100}`);
  }
  await p.ev(`document.getElementById('trail-scroll').scrollLeft = 0`);

  // Area 1: the tutorial. A card opens at each lesson and the whole game waits on it.
  await p.ev(`document.getElementById('trail-go').click()`);
  await p.until(`${phase} === 'road'`);
  assert.equal(await p.ev(`__arena.me().hero`), 0, 'you start as Sniper');
  const cardOpen = `!document.getElementById('card').hidden`;
  const shown = (id) => p.ev(`getComputedStyle(document.getElementById('${id}')).visibility`);
  if (tag === 'phone') assert.equal(await shown('shoot'), 'hidden', 'no shoot button before its lesson');
  assert.equal(await shown('dash'), 'hidden', 'no dash button before its lesson');
  assert.equal(await shown('skill'), 'hidden', 'no skill button before its lesson');
  const steps = [
    [null, null, 'Move'],
    [470, 420, 'Jump'],
    [1700, 420, 'Shoot'],
    [2415, 345, 'Shots shove'],
    [2870, 345, 'You get shoved too'],
    [3165, 345, 'Double jump'],
    [3945, 345, 'How you win'],
    // Nov 6: the dash is taught at the first crack under a low roof, just before the box.
    [4640, 345, 'Dash'],
  ];
  for (const [x, y, title] of steps) {
    if (x !== null) await p.ev(`(() => { const m = ${room}.players[0]; m.x = ${x}; m.y = ${y}; m.vx = 0; m.vy = 0; m.g = true; m.i = 30; })()`);
    await p.until(cardOpen, 4000);
    assert.equal(await p.ev(`document.getElementById('card-title').textContent`), title);
    await sleep(450);
    await p.shot(`${tag}-1-card-${title.replace(/ /g, '-')}`);
    const k = await p.ev(`__arena.latest().k`);
    const talking = await p.ev(`__arena.line()`);
    // Long enough for the next line to have started if the talking weren't waiting too.
    await sleep(title === 'How you win' ? 4000 : 300);
    assert.equal(await p.ev(`__arena.latest().k`), k, `${title}: the game waits`);
    assert.equal(await p.ev(`__arena.line()`), talking, `${title}: nobody talks over the card`);
    if (tag === 'pc' && title === 'Jump') await p.ev(`dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true }))`);
    else await p.ev(`document.getElementById('card-ok').click()`);
    await p.until(`!(${cardOpen})`, 1000);
    await sleep(700);
    await p.shot(`${tag}-1-after-${title.replace(/ /g, '-')}`);
    assert.ok((await p.ev(`__arena.latest().k`)) > k, `${title}: the game goes on`);
  }
  assert.equal(await shown('dash'), 'visible', 'the dash button is back');
  assert.equal(await shown('skill'), 'hidden', 'the skill stays hidden until the box');
  // A fall sends you back to the last flag and he says his word.
  await p.ev(`(() => { const m = ${room}.players[0]; m.y = 585; m.i = 0; })()`);
  await sleep(700);
  await p.shot(`${tag}-1-fall`);
  assert.equal(await p.ev(`__arena.latest().camp.fl`), 1, 'one fall');
  assert.equal(await p.ev(`__arena.me().hero`), 0);
  // The box: its lines, then the rifle's cards, then three men.
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 5600; m.y = 345; m.vx = 0; m.vy = 0; m.g = true; m.i = 30; })()`);
  await sleep(500);
  await p.shot(`${tag}-1-box-shut`);
  // Every line on screen gets its full reading time, however fast you play.
  await p.ev(`(() => {
    globalThis.__shown = [];
    let was = null;
    setInterval(() => {
      const now = __arena.line();
      if (now === was) return;
      if (now) __shown.push({ text: now, at: performance.now() });
      else if (__shown.length) __shown.at(-1).gone = performance.now();
      was = now;
    }, 20);
  })()`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 5700; })()`);
  await p.until(`__arena.latest().camp.bx === 1`);
  await sleep(600);
  assert.notEqual(await p.ev(`__arena.line()`), 'Those aren’t socks. That’s my brother’s rifle.', 'a moment with the rifle first');
  await p.shot(`${tag}-1-box-open`);
  await p.until(`__arena.line() === 'Those aren’t socks. That’s my brother’s rifle.'`, 12000);
  await p.shot(`${tag}-1-box-line`);
  for (const title of ['Parker’s legendary rifle', 'Test it']) {
    await p.until(cardOpen, 25000);
    assert.equal(await p.ev(`document.getElementById('card-title').textContent`), title);
    await sleep(450);
    await p.shot(`${tag}-1-card-${title.replace(/[: ]+/g, '-')}`);
    await p.ev(`document.getElementById('card-ok').click()`);
    // The next card can open at once, before a poll ever sees this one closed.
    await p.until(`!(${cardOpen}) || document.getElementById('card-title').textContent !== ${JSON.stringify(title)}`, 1000);
  }
  await p.until(`!(${cardOpen})`, 1000);
  assert.equal(await shown('skill'), 'visible', 'the skill button is back');
  await p.until(`__arena.latest().camp.go === 1`);
  assert.equal(await p.ev(`__arena.latest().camp.op`), false, 'no exit yet');
  // With the men walking in, it says what to press and keeps saying it.
  const prompt = `document.getElementById('prompt')`;
  await p.until(`!${prompt}.hidden`, 2000);
  assert.match(await p.ev(`${prompt}.textContent`), tag === 'phone' ? /Tap the skill button/ : /Press L/);
  assert.equal(await p.ev(`document.getElementById('skill').classList.contains('teach')`), true, 'and rings the skill button');
  await sleep(1500);
  await p.shot(`${tag}-1-range`);
  // Skip the walk: stand them in front of the rifle and fire.
  await p.ev(`(() => { const r = ${room}; const m = r.players[0]; m.x = 5860; m.y = 345; m.vx = 0; m.g = true; m.f = 1; r.players.slice(1).forEach((f, n) => { f.x = 6060 + n * 110; }); })()`);
  await p.ev(`__arena.setKeys(32)`);
  await sleep(150);
  await p.ev(`__arena.setKeys(0)`);
  await p.until(`${prompt}.textContent.includes('fire')`, 1000);
  assert.equal(await p.ev(`document.getElementById('skill').classList.contains('teach')`), false, 'the next step takes over');
  await p.shot(`${tag}-1-range-fire`);
  for (let n = 1; n <= 5; n++) {
    await p.ev(`__arena.setKeys(16)`);
    await p.until(`__arena.latest().camp.fn >= ${n}`, 9000);
    await p.ev(`__arena.setKeys(0)`);
    if (n === 4) await p.until(`__arena.line() === 'I’m a rock.'`, 400);
    await sleep(500);
    await p.shot(`${tag}-1-fly-${n}`);
    // Each reload, so a slow test machine can't run the clip dry.
    await p.ev(`(() => { const m = ${room}.players[0]; m.x = 5860; m.f = 1; m.ammo = 5; m.gun = 1; m.c = 0; })()`);
    if (n === 4) await sleep(6000);
    if (n === 4) await p.shot(`${tag}-1-rock`);
  }
  await p.until(`__arena.latest().camp.op === true`, 4000);
  await p.until(`${prompt}.hidden`, 1000);
  await sleep(1500);
  await p.shot(`${tag}-1-gate-open`);
  assert.equal((await p.ev(`__arena.screams()`))[4], 'I SAID I’M A ROOOOCK', 'his last words');
  const lines = await p.ev(`__shown.map((l, i) => { const a = __shown[i + 1]; return { text: l.text, ms: (l.gone ?? a?.at ?? performance.now()) - l.at }; })`);
  console.log(lines.map((l) => `${Math.round(l.ms)} ms: ${l.text}`).join('\n'));
  // The recorder starts part way through the first line and stops during the last, so neither has a true length.
  // The one exception Adrian asked for: the last man's line starts the moment he's alone.
  for (const l of lines.slice(1, -1).filter((l, i) => lines[i + 2].text !== 'I’m a rock.')) assert.ok(l.ms >= 1100 + l.text.length * 65 - 60, `cut before it could be read: ${l.text} after ${Math.round(l.ms)} ms`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 7380; m.y = 120; m.vx = 0; m.vy = 0; m.g = true; })()`);
  await p.until(`!document.getElementById('stop-end').hidden`);
  await sleep(150);
  await p.shot(`${tag}-1-cleared`);
  assert.equal(await p.ev(`document.getElementById('end-next').textContent`), 'Fight Ken', 'nobody else to choose from yet');

  // The first fight.
  await p.ev(`document.getElementById('end-next').click()`);
  await p.until(`${phase} === 'fight'`, 12000);
  assert.equal(await p.ev(`__arena.screen()`), 'play', 'no pick screen');
  assert.equal(await p.ev(`__arena.me().hero`), 0, 'you start as Sniper');
  await sleep(700);
  await p.shot(`${tag}-4-fight`);
  assert.equal(await p.ev(`__arena.latest().m`), 7, 'on the mountain');
  await p.ev(`(() => { const b = ${room}.players[1]; b.lives = 1; b.x = 700; b.y = 900; })()`);
  await p.until(`${phase} === 'death'`);
  await sleep(600);
  await p.shot(`${tag}-5-death`);
  await p.until(`${phase} === 'list'`, 4000);
  await p.sleep?.(1600) ?? new Promise((r) => setTimeout(r, 1600));
  await p.shot(`${tag}-5-list`);
  await p.until(`${phase} === 'claim'`, 8000);
  await sleep(300);
  await p.shot(`${tag}-6-claim`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 480 + 80; m.y = 420; m.vx = 0; m.vy = 0; m.g = true; })()`);
  await sleep(200);
  await p.shot(`${tag}-6-claim-near`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 480 + 25; })()`);
  await p.until(`${phase} === 'absorb'`);
  await sleep(900);
  await p.shot(`${tag}-7-absorb-a`);
  await sleep(800);
  await p.shot(`${tag}-7-absorb-b`);
  await p.until(`__arena.me().hero === 1`, 4000);
  await sleep(60);
  await p.shot(`${tag}-7-absorb-swap`);
  await p.until(`${phase} === 'done'`, 4000);
  await p.until(`!document.getElementById('stop-end').hidden`);
  await sleep(150);
  await p.shot(`${tag}-8-unlocked`);
  assert.deepEqual(await p.ev(`__arena.save()`), { done: 2, hero: 1, fresh: [1], diff: 'medium', medals: { 1: 'medium' }, met: [1, 9, 12], name: 'Kay' }, 'saved, you are the Trapper, he is new, and you earned the medal');
  assert.deepEqual(JSON.parse(await p.ev(`localStorage.getItem('parcade-campaign')`)), { done: 2, hero: 1, fresh: [1], diff: 'medium', medals: { 1: 'medium' }, met: [1, 9, 12], name: 'Kay', v: 2 });
  assert.match(await p.ev(`document.getElementById('end-them-name').textContent`), /Ken/);

  // The road.
  await p.ev(`document.getElementById('end-next').click()`);
  await p.until(`${phase} === 'road'`);
  await sleep(300);
  await p.shot(`${tag}-9-road-start`);
  assert.equal(await p.ev(`__arena.me().hero`), 1, 'you stay the Trapper');
  if (tag === 'phone') assert.notEqual(await p.ev(`getComputedStyle(document.getElementById('shoot')).display`), 'none', 'your gun works on the road');
  if (tag === 'phone') assert.notEqual(await p.ev(`getComputedStyle(document.getElementById('skill')).display`), 'none', 'and so does Ken’s skill');
  assert.equal(await p.ev(`__arena.latest().p.length`), 3, 'two lookouts on it');
  assert.equal(await p.ev(`document.querySelectorAll('#plates .plate').length`), 1, 'only you get a plate');
  await sleep(500);
  await p.shot(`${tag}-9-road-line`);
  const startL = await p.ev(`__arena.view().l`);
  await p.ev(`__arena.setKeys(2)`);
  await sleep(500);
  await p.ev(`__arena.setKeys(0)`);
  const movedX = await p.ev(`__arena.me().x`);
  const movedL = await p.ev(`__arena.view().l`);
  assert.ok(movedX > 520, `ran right, x ${movedX}`);
  assert.ok(movedL > startL, `the camera followed, ${startL} to ${movedL}`);
  const visits = [[800, 420], [1100, 420], [1500, 345], [2300, 195], [2700, 270], [3100, 345], [3400, 420], [3800, 420], [4200, 420], [5220, 195], [5600, 345], [5940, 420], [7140, 270]];
  for (const [x, y] of visits) {
    await p.ev(`(() => { const m = ${room}.players[0]; m.x = ${x}; m.y = ${y}; m.vx = 0; m.vy = 0; m.g = true; m.i = 0; })()`);
    await sleep(350);
    await p.shot(`${tag}-9-road-${x}`);
  }
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 7340; m.y = 270; m.vx = 0; m.vy = 0; m.g = true; })()`);
  await sleep(100);
  await p.shot(`${tag}-9-road-gate`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 7355; })()`);
  await p.until(`!document.getElementById('stop-end').hidden`);
  await sleep(150);
  await p.shot(`${tag}-A-road-cleared`);
  assert.equal((await p.ev(`__arena.save()`)).done, 3);

  // A road ends with choosing who you fight as.
  assert.match(await p.ev(`document.getElementById('end-next').textContent`), /Choose your hero/);
  await p.ev(`document.getElementById('end-next').click()`);
  await p.until(`__arena.screen() === 'map'`);
  await sleep(300);
  await p.shot(`${tag}-A-choose`);
  const chooser = `!document.getElementById('squad').hidden`;
  assert.equal(await p.ev(chooser), true, 'the road end opens the chooser itself');
  assert.equal(await p.ev(`document.querySelectorAll('#squad-roster .squad-hero').length`), 2, 'Sniper or Ken');
  assert.equal(await p.ev(`document.querySelector('#squad-roster [data-h="1"] .new-tag')?.textContent`), 'New', 'Ken is new');
  assert.equal(await p.ev(`document.querySelector('#squad-roster [data-h="0"] .new-tag')`), null, 'the Sniper never is');
  assert.equal(await p.ev(`document.getElementById('trail-name').textContent`), 'Emman the Poacher');
  assert.equal(await p.ev(`document.getElementById('trail-area').textContent`), 'Area 4 · The Hunting Wood');
  assert.equal(await p.ev(`document.documentElement.scrollWidth <= innerWidth`), true, 'the chooser fits the page');
  // Back closes it and leaves the map in charge. Fight opens it again.
  await p.ev(`document.getElementById('squad-back').click()`);
  assert.equal(await p.ev(chooser), false);
  assert.equal(await p.ev(`document.getElementById('trail-scroll').inert`), false, 'the map works again');
  await p.shot(`${tag}-A-map-boxes`);
  await p.ev(`document.getElementById('trail-go').click()`);
  assert.equal(await p.ev(chooser), true, 'Fight opens the chooser');
  assert.equal(await p.ev(`__arena.screen()`), 'map', 'and nothing has started');
  // The second boss, as Ken. Then lose it, to see the retry.
  await p.ev(`document.getElementById('squad-go').click()`);
  await p.until(`${phase} === 'fight'`, 12000);
  assert.deepEqual((await p.ev(`__arena.save()`)).fresh, [], 'fighting as Ken clears his tag');
  assert.equal(await p.ev(`${room}.players[1].hero`), 9, 'the Poacher');
  assert.equal(await p.ev(`${room}.players[0].hero`), 1, 'you are the Trapper');
  await sleep(500);
  await p.shot(`${tag}-B-poacher`);
  await p.ev(`(() => { const m = ${room}.players[0]; m.lives = 1; m.y = 900; m.i = 0; })()`);
  await p.until(`!document.getElementById('stop-end').hidden`);
  await sleep(120);
  await p.shot(`${tag}-C-lost`);
  await p.ev(`document.getElementById('end-map').click()`);
  await p.until(`__arena.screen() === 'map'`);
  await sleep(300);
  await p.shot(`${tag}-D-map-after`);
  assert.equal(await p.ev(`document.querySelectorAll('.stop.beaten').length`), 3);
  assert.match(await p.ev(`document.querySelector('.stop-camp .stop-tag').textContent`), /Sniper/, 'the start stays the Sniper');
  assert.ok((await p.ev(`document.getElementById('trail-scroll').scrollLeft`)) >= 0);
  assert.equal(await p.ev(`document.getElementById('trail-name').textContent`), 'Emman the Poacher', 'the map opens on the next stop');
  assert.equal(await p.ev(`document.querySelectorAll('.list-slot.beaten').length`), 1, 'Ken is struck off the list');
  assert.equal(await p.ev(`document.querySelectorAll('.stop-fight.medal-medium').length`), 1, 'with a medal on his stop');
  await p.ev(`document.querySelector('.stop-fight.medal-medium').click()`);
  assert.equal(await p.ev(`document.getElementById('trail-status').textContent`), 'Silver: cleared on Medium');
  await p.shot(`${tag}-D-medal`);
  // The chip changes the difficulty any time, and backing out changes nothing.
  await p.ev(`document.getElementById('trail-diff').click()`);
  assert.equal(await p.ev(`document.getElementById('diff-back').hidden`), false, 'this time you can back out');
  await p.ev(`document.getElementById('diff-back').click()`);
  assert.equal((await p.ev(`__arena.save()`)).diff, 'medium');
  await p.ev(`document.querySelectorAll('.stop-fight')[1].click()`);

  // Choosing Sniper again.
  await p.ev(`document.getElementById('trail-go').click()`);
  assert.equal(await p.ev(`document.querySelector('#squad-roster [data-h="1"] .new-tag')`), null, 'no tag on Ken once you have fought as him');
  await p.ev(`document.querySelector('#squad-roster [data-h="0"]').click()`);
  assert.deepEqual(await p.ev(`__arena.save()`), { done: 3, hero: 0, fresh: [], diff: 'medium', medals: { 1: 'medium' }, met: [1, 9, 12], name: 'Kay' });

  // Fight Emman as the Sniper; the road after him is Emman only, whoever you fought as.
  await p.ev(`document.getElementById('squad-go').click()`);
  await p.until(`${phase} === 'fight'`, 12000);
  assert.equal(await p.ev(`${room}.players[0].hero`), 0, 'the hero you chose');
  await p.ev(`(() => { const b = ${room}.players[1]; b.lives = 1; b.x = 700; b.y = 900; })()`);
  await p.until(`${phase} === 'claim'`, 9000);
  await p.ev(`(() => { const m = ${room}.players[0]; m.x = 505; m.y = 420; m.vx = 0; m.vy = 0; m.g = true; })()`);
  await p.until(`${phase} === 'done'`, 6000);
  await p.until(`!document.getElementById('stop-end').hidden`);
  await sleep(120);
  await p.shot(`${tag}-E-ethan-unlocked`);
  await p.ev(`document.getElementById('end-next').click()`);
  await p.until(`${phase} === 'road'`);
  assert.equal(await p.ev(`__arena.me().hero`), 9, 'Area 5 locks you to Emman');
  await sleep(500);
  await p.shot(`${tag}-F-camp-start`);
  for (const [x, y] of [[1000, 345], [1300, 345], [1900, 195], [2500, 270], [3100, 420], [3700, 270]]) {
    await p.ev(`(() => { const m = ${room}.players[0]; m.x = ${x}; m.y = ${y}; m.vx = 0; m.vy = 0; m.g = true; m.i = 0; })()`);
    await sleep(450);
    await p.shot(`${tag}-F-camp-${x}`);
  }
  // The way into Bourbon's land, then his arena.
  for (const [x, y] of [[3200, 420], [3480, 345], [3700, 270], [3930, 270]]) {
    await p.ev(`(() => { const m = ${room}.players[0]; m.x = ${x}; m.y = ${y}; m.vx = 0; m.vy = 0; m.g = true; m.i = 0; })()`);
    await sleep(900);
    await p.shot(`${tag}-F-moss-${x}`);
  }
  await p.ev(`__arena.startStop(5)`);
  // Bourbon's entrance (Nov 6) plays before his lines, so this takes longer than the others.
  await p.until(`${phase} === 'fight'`, 30000);
  await sleep(1600);
  assert.equal(await p.ev(`__arena.latest().m`), 6, 'in Bourbon’s Grove');
  assert.equal(await p.ev(`${room}.players[1].hero`), 12, 'against Bourbon');
  assert.equal(await p.ev(`${room}.players[0].lives`), 5, 'with 5 lives');
  assert.equal(await p.ev(`document.querySelectorAll('#plates .lives i').length`), 10, 'a pip for each life on both plates');
  await p.shot(`${tag}-H-grove`);
  // Back on the map, the road says who you're locked to.
  await p.ev(`__arena.toMap()`);
  await p.until(`__arena.screen() === 'map'`);
  await sleep(250);
  assert.equal(await p.ev(`document.getElementById('trail-who-label').textContent`), 'Locked to');
  await p.shot(`${tag}-G-map-road`);
  await p.ev(`document.getElementById('trail-go').click()`);
  await p.until(`${phase} === 'road'`);
  assert.equal(await p.ev(`document.getElementById('squad').hidden`), true, 'a road skips the chooser');
  await p.ev(`__arena.toMap()`);
  await p.until(`__arena.screen() === 'map'`);
  await sleep(250);
  await p.shot(`${tag}-G-map-locked`);
}

const phone = await open();
await phone.size(844, 390, true);
await phone.touch(true);
await play(phone, 'phone');

// Frame cost at 6x CPU slowdown, the same way practice-test measures it: while running along the road, and in a fight.
async function frameCost(p, label) {
  await p.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.send('Page.bringToFront');
  const r = await p.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `new Promise((done) => {
      const gaps = [];
      let last = performance.now();
      let busy = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) busy += e.duration; }).observe({ entryTypes: ['longtask'] });
      const started = last;
      function tick(now) {
        gaps.push(now - last);
        last = now;
        if (now - started < 8000) return requestAnimationFrame(tick);
        gaps.sort((a, b) => a - b);
        done({ frames: gaps.length, median: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * 0.95)], worst: gaps[gaps.length - 1], longTaskMs: busy });
      }
      requestAnimationFrame(tick);
    })`,
  });
  await p.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const perf = r.result.result.value;
  console.log(`6x slowdown, ${label}:`, perf);
  assert.ok(perf.p95 < 40, `${label}: frames too slow`);
}
await phone.ev(`__arena.startStop(0)`);
await phone.until(`${phase} === 'road'`);
assert.equal(await phone.ev(`document.getElementById('card').hidden`), true, 'no lessons the second time through');
await phone.ev(`__arena.setKeys(2)`);
await frameCost(phone, 'on the mountain road');
await phone.ev(`__arena.setKeys(0)`);
await phone.ev(`__arena.startStop(2)`);
await phone.until(`${phase} === 'road'`);
await phone.ev(`__arena.setKeys(2)`);
await frameCost(phone, 'on the road');
await phone.ev(`__arena.setKeys(0)`);
await phone.ev(`__arena.setKeys(0)`);
await phone.ev(`__arena.startStop(4)`);
await phone.until(`${phase} === 'road'`);
await phone.ev(`__arena.setKeys(2)`);
await frameCost(phone, 'on Emman’s road');
await phone.ev(`__arena.setKeys(0)`);
await phone.ev(`__arena.startStop(3)`);
await phone.until(`${phase} === 'fight'`, 12000);
await frameCost(phone, 'against a boss');
await phone.ev(`__arena.startStop(1)`);
await phone.until(`${phase} === 'fight'`, 12000);
await frameCost(phone, 'on the Broken Ridge');

const pc = await open();
await pc.size(1280, 720, false);
await play(pc, 'pc');

// The pick screen follows the new order, and PvP lets you pick anyone.
await pc.go(`${BASE}?bots=1&level=easy`);
await pc.until(`window.__arena?.screen() === 'pick'`);
await sleep(300);
await pc.shot('pc-E-pick');
const order = await pc.ev(`[...document.querySelectorAll('#roster .tile-name')].map((n) => n.textContent)`);
assert.deepEqual(order, ['Sniper', 'Ken', 'Emman', 'Bourbon', 'Rods', 'William', 'Shade', 'Ninja', 'Mae', 'Sprinter', 'Aquilles', 'Santa', 'Shifter', 'Illusionist', 'Dusk', 'Seedea', 'Rime', 'Tether', 'Cassio', 'Dextar', 'VI']);
await pc.ev(`document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3', bubbles: true }))`);
await sleep(80);
assert.equal(await pc.ev(`document.getElementById('detail-name').textContent`), 'Emman', 'key 3 is the third tile');
await pc.shot('pc-E-pick-ethan');

// Left open, these pile up run after run and slow the whole browser.
await phone.close();
await pc.close();
assert.deepEqual(errors, [], 'no errors in the page');
console.log('campaign browser test passed');
process.exit(0);
