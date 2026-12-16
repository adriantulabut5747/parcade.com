// The map card stills' candidates (Dec 16, Adrian: shoot about 5 frames once, show them as one labelled report image, he picks).
// For every area left: each candidate shot as area-cards.mjs shoots a card (960x540 framed, 1600x900 pixels, HUD hidden, &still&empty:
// no UI, no player, no bots), then one report image per area, the frames lettered A to E with where and when each is.
// Needs the page server on 8766 and headless Chrome on 9333, as area-cards.mjs.
//   node browser-tests/area-candidates.mjs [outDir] [area ...]
// Writes outDir/area-N-A.jpg ... and outDir/area-N-report.jpg. His pick goes to site/shots/area-N.jpg (copy it; add its job to area-cards.mjs).
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const outDir = resolve(args[0] && isNaN(Number(args[0])) ? args.shift() : 'card-candidates');
const only = args.map(String); // an area's number, or a second set's key like 13b
mkdirSync(outDir, { recursive: true });
// [label, query, wait ms after load, keys to press first]. Roads: &empty hides you and the road's bots (heroFrame), its soldiers and
// Otto (clockart.js), every J key, arrow, prompt row and subtitle (paint.js, film.js, rescue.js); its own people and animals stay.
// Films: climb.js `hero` draws no you. Positions: the road's own flags (campaign.js `checks`), where it's safe to stand.
const AREAS = {
  2: ['The Grand Hotel', [
    ['The War Room, the captains (10 s)', 'campaign=1&hotel=1', 10000, 'j'],
    ['The War Room, later (16 s)', 'campaign=1&hotel=1', 16000, 'j'],
    ['The winery: the chess down the well (7 s)', 'campaign=1&winery=1', 7000],
    ['The winery: the reader on B3 (17 s)', 'campaign=1&winery=1', 17000],
    ['The winery cellar', 'campaign=1&winery=1&at=room', 6000],
  ]],
  // Dec 16 (Adrian: Area 7 first, "remove all people", the best scenic viewpoints): only flags and spots no man or beast walks up to
  // (rootmap.js FLAGS and MEN), so nothing comes for the hidden you before the frame.
  7: ['Rootwater', [
    ['The Rise\'s river falling onto the first cliff (1250, 20)', 'campaign=1&root=1&tp=1250,20', 9000],
    ['Off the last cliff onto the Mire (4290, 343)', 'campaign=1&root=1&tp=4290,343', 9000],
    ['The weir and the causeway (6350, 405)', 'campaign=1&root=1&tp=6350,405', 9000],
    ['Emman\'s camp under the kapok (8720, 284)', 'campaign=1&root=1&tp=8720,284', 9000],
    ['The taiga before the Kill Pit (10700, 175)', 'campaign=1&root=1&tp=10700,175', 9000],
  ]],
  // Dec 16 (Adrian: 9 next, as Area 7). No people walk Area 9 (the man ahead went Nov 25), only its animals; flags and floors no beast
  // comes along (mossmap.js FLAGS, FLOORS).
  9: ['Out of the Pit', [
    ['The green shelf and the troop\'s trees (2160, 195)', 'campaign=1&pit=1&tp=2160,195', 9000],
    ['Up by the lift and the deck (4060, 120)', 'campaign=1&pit=1&tp=4060,120', 9000],
    ['The Mosscave\'s mouth under the hill (7010, 270)', 'campaign=1&pit=1&tp=7010,270', 9000],
    ['The Garden, the tortoise\'s floor (8000, 420)', 'campaign=1&pit=1&tp=8000,420', 9000],
    ['The floating stones over the cave water (9280, 120)', 'campaign=1&pit=1&tp=9280,120', 9000],
  ]],
  // Dec 16 (Adrian: 11 next, as 7 and 9; then "something more bricky, somewhere in the sewer, like the blacksmith"): the drains only, from
  // the outfall on. `&empty` leaves the smithy without the smith or his work (sunkworks.js). Spots out of the surge's reach (8700-9620 at
  // 420) and above the flue's water (357). sunkmap.js FLOORS, FLAGS.
  11: ['The Sunken Steps: the drains', [
    ['The deck over the surge\'s walkways (9370, 220)', 'campaign=1&sunk=1&tp=9370,220', 9000],
    ['The smithy (10180, 345)', 'campaign=1&sunk=1&tp=10180,345', 9000],
    ['The culverts in the flue (10850, 270)', 'campaign=1&sunk=1&tp=10850,270', 9000],
    ['The high walkway over the flue (11330, 70)', 'campaign=1&sunk=1&tp=11330,70', 9000],
    ['The brick steps to the way on (12280, 195)', 'campaign=1&sunk=1&tp=12280,195', 9000],
  ]],
  // Dec 16 (Adrian, going to sleep: "do the rest", 5 best each, he picks tomorrow; no people, as 7, 9 and 11). `&empty` now also leaves
  // out the station's cook, the Garage's men and its driver, and every speech bubble (client.js `drawStory`). clockmap.js STATION, CHECKS.
  13: ['The Old Station', [
    ['The workshop, out of the cage', 'campaign=1&cage=run', 9000],
    ['The lamp room\'s racks (11750, -465)', 'campaign=1&cage=run&tp=11750,-465', 9000],
    ['The booking hall, the clock stopped at 7:42 (10140, -390)', 'campaign=1&cage=run&tp=10140,-390', 9000],
    ['On the Boss\'s train in the tunnel', 'campaign=1&cage=train&car=7', 11000],
    ['The Garage', 'campaign=1&cage=garage', 9000],
  ]],
  // Dec 16, later (Adrian: "something that the boss is centered like on the cutscene where the cage is still there"): the Kennel Block's
  // talk held on a line (cage.js `line`, `hold`, `age`), the cage still hung. campaign.js `talk`: 2 his first, 31 the beat as the others
  // run out, 32-35 you and him alone. `&empty` keeps his crew's Otto out (clockart.js) and the subtitles (rescue.js); `&still` the bars.
  '13b': ['The Kennel Block: The Boss in the chair, the cage hung', [
    ['The film\'s wide: him, the cage, the tank (line 35)', 'campaign=1&cage=catch&line=35&hold=1&age=2500', 9000],
    ['The film\'s shot past the cage down at him (line 34)', 'campaign=1&cage=catch&line=34&hold=1&age=2500', 9000],
    ['Centred on him, the cage up right (looking up)', 'campaign=1&cage=catch&line=33&hold=1&age=2500&shot=-240,-100,1.3', 9000],
    ['Centred on him, wider, more of the room', 'campaign=1&cage=catch&line=33&hold=1&age=2500&shot=-240,-120,1.12', 9000],
    ['Him and the cage between them, closer', 'campaign=1&cage=catch&line=35&hold=1&age=2500&shot=-150,-110,1.45', 9000],
  ]],
  // campaign.js HOOK_ROAD (`light`, `rings`, `wrecks`), drownway.js: Rods' brick, then Shade's black.
  14: ['The Drowned Way', [
    ['Rods\' fish racks by the first gate (1600, 345)', 'campaign=1&drown=1&tp=1600,345', 9000],
    ['Under the rings, Rods\' half-sunk boat (3780, 420)', 'campaign=1&drown=1&tp=3780,420', 9000],
    ['His raft and the far bank (4480, 420)', 'campaign=1&drown=1&tp=4480,420', 9000],
    ['Up top by the third gate (5400, 195)', 'campaign=1&drown=1&tp=5400,195', 9000],
    ['Shade\'s black, her candles (8330, 345)', 'campaign=1&drown=1&tp=8330,345', 9000],
  ]],
  // homemap.js CHECKS: no people in William's factory (its soldier is a painting), only his dogs and cameras.
  16: ['Mechanic Cave', [
    ['His rooms on the ground floor (2090, 420)', 'campaign=1&home=1&tp=2090,420', 9000],
    ['The garden and the fall (3985, 432)', 'campaign=1&home=1&tp=3985,432', 9000],
    ['The works floor by the quench steam (5585, 420)', 'campaign=1&home=1&tp=5585,420', 9000],
    ['Up a floor, over the garden (3555, 66)', 'campaign=1&home=1&tp=3555,66', 9000],
    ['The balcony before the laser run (4760, -288)', 'campaign=1&home=1&tp=4760,-288', 9000],
  ]],
  // Its soldiers are its bots (hidden by `&empty`).
  18: ['The Search', [
    ['The store bay', 'campaign=1&store=1', 9000],
    ['The Drive Room', 'campaign=1&drive=1', 9000],
    ['The Sorting Line (4470, 500)', 'campaign=1&drive=1&tp=4470,500', 9000],
    ['The Hangar', 'campaign=1&drive=hangar', 9000],
    ['The Hangar, its high gantry', 'campaign=1&drive=high', 9000],
  ]],
};
// Everything over the canvas, and every screen outside the stage (area-cards.mjs).
const HIDE = `:root body #stage#stage > :not(#game), :root body > :not(#stage){display:none!important}`;

async function tab() {
  const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const waiting = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id); };
  const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const close = async () => { await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {}); ws.close(); };
  return { send, close };
}

async function shoot([, query, wait, keys = '']) {
  const { send, close } = await tab();
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.bringToFront');
  await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 5 / 3, mobile: false });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 20, name: 'Scout', diff: 'medium' }));` });
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&still=1&empty=1&nocache=${Date.now()}` });
  await sleep(keys ? 3500 : 800);
  // A key held about 150 ms, or a film misses it (Adrian, Dec 16).
  for (const k of keys) {
    const key = { key: k, code: `Key${k.toUpperCase()}`, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) };
    await send('Input.dispatchKeyEvent', { type: 'keyDown', ...key });
    await sleep(150);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
    await sleep(300);
  }
  if (keys) (await send('Runtime.evaluate', { expression: `document.getElementById('lock')?.click()` }), await sleep(1500));
  await send('Runtime.evaluate', { expression: `document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(HIDE)} }))` });
  await sleep(wait);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  await close();
  return shot.result?.data ?? null;
}

// One report image: the area's name, then its frames in a 3 x 2 grid, each lettered with where and when.
async function report(area, name, frames) {
  const { send, close } = await tab();
  await send('Page.enable');
  const expr = `(async () => {
    const frames = ${JSON.stringify(frames)};
    const W = 800, H = 450, GAP = 16, HEAD = 70, CAP = 44, COLS = 3, ROWS = Math.ceil(frames.length / COLS);
    const c = document.createElement('canvas');
    c.width = COLS * W + (COLS + 1) * GAP;
    c.height = HEAD + ROWS * (H + CAP + GAP) + GAP;
    const g = c.getContext('2d');
    g.fillStyle = '#0b0a0a'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff1b8'; g.font = 'italic bold 38px sans-serif'; g.textBaseline = 'middle';
    g.fillText(${JSON.stringify(`Area ${parseInt(area)}: ${name}`)}, GAP + 4, HEAD / 2 + 4);
    for (let i = 0; i < frames.length; i++) {
      const [letter, label, data] = frames[i];
      const x = GAP + (i % COLS) * (W + GAP), y = HEAD + Math.floor(i / COLS) * (H + CAP + GAP);
      g.fillStyle = '#ffd35c'; g.font = 'bold 28px sans-serif';
      g.fillText(letter, x, y + CAP / 2);
      g.fillStyle = '#fff1b8'; g.font = '22px sans-serif';
      g.fillText(label, x + 34, y + CAP / 2);
      if (data) {
        const im = new Image();
        im.src = 'data:image/jpeg;base64,' + data;
        await im.decode();
        g.drawImage(im, x, y + CAP, W, H);
      } else { g.fillStyle = '#3a3226'; g.fillRect(x, y + CAP, W, H); }
      g.strokeStyle = '#3a3226'; g.lineWidth = 2; g.strokeRect(x, y + CAP, W, H);
    }
    return c.toDataURL('image/jpeg', 0.85).split(',')[1];
  })()`;
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  await close();
  return r.result?.result?.value;
}

for (const [area, [name, list]] of Object.entries(AREAS).filter(([a]) => !only.length || only.includes(a))) {
  const frames = [];
  for (const [i, job] of list.entries()) {
    const letter = 'ABCDEF'[i];
    let data = null;
    try { data = await shoot(job); } catch (e) { console.log(`area ${area} ${letter} failed: ${e.message}`); }
    if (data) writeFileSync(resolve(outDir, `area-${area}-${letter}.jpg`), Buffer.from(data, 'base64'));
    frames.push([letter, job[0], data]);
    console.log(`area ${area} ${letter}${data ? '' : ' (no frame)'}`);
  }
  const img = await report(area, name, frames);
  if (img) writeFileSync(resolve(outDir, `area-${area}-report.jpg`), Buffer.from(img, 'base64'));
  console.log(`area ${area} report`);
}
setTimeout(() => process.exit(0), 100);
