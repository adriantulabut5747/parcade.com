// The map's hover-card stills (Dec 7, Adrian: Areas 1-17 for now; 18-19 Dec 11): one shot per area (960x540 framed, 1600x900 pixels since Dec 15) into site/shots/area-N.jpg,
// HUD hidden. Fights from Practice on their arena, roads and films from their dev entry. Needs the page server on 8766 and
// headless Chrome on 9333 (CLAUDE.md, Gotchas).  node browser-tests/area-cards.mjs [area ...]
import { writeFileSync, mkdirSync } from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = new URL('../site/shots/', import.meta.url);
mkdirSync(out, { recursive: true });
// Dec 16 (Adrian): a fight's card is its arena alone, no one in it (&empty); Mech William's bay held on the freight cage (&camx).
// Roads that open inside the last fight's arena are shot from their second flag (tp). Films start in black, so they wait.
// [area, query, wait ms, keys to press first ('j' passes Practice's pick)]
const JOBS = [
  // Dec 16 (Adrian's pick): the side-by-side train over the second crate car, about 15 s in.
  [1, 'campaign=1&train=3550', 14400],
  [2, 'campaign=1&hotel=1', 12000, 'j'],
  [3, 'bots=1&level=easy&map=16&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick): Area 4's card is a hand-picked frame of the Cable House duel's lesson (his red laser as you peek), not shot here.
  // [4, 'campaign=1&lastcall=raid', 14000],
  // Dec 16 (Adrian): at the blacksmith, no one in the village and no J tags.
  [5, 'campaign=1&larch=1&tp=2200,395&empty=1', 9000],
  [6, 'bots=1&level=easy&map=17&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick, B of five): off the last cliff onto the Mire, no one in it.
  [7, 'campaign=1&root=1&tp=4290,343&empty=1', 9000],
  [8, 'bots=1&level=easy&map=18&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick, D of five): the Garden in the Mosscave, the light shaft and the gold tortoise.
  [9, 'campaign=1&pit=1&tp=8000,420&empty=1', 9000],
  [10, 'bots=1&level=easy&map=19&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick, B of the drains' five): the smithy, without the smith (sunkworks.js `&empty`).
  [11, 'campaign=1&sunk=1&tp=10180,345&empty=1', 9000],
  [12, 'bots=1&level=easy&map=8&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick, E of five): The Boss in his chair after the talk, the cage hung empty over the kennels (cage.js `&empty`, `&shot`).
  [13, 'campaign=1&cage=catch&line=35&hold=1&age=2500&empty=1&shot=-150,-110,1.45', 9000],
  // Dec 16 (Adrian's pick, D of five): up top by the third gate, Shade's black, no one in it.
  // Dec 18 (mine, till he picks): that gate is gone, so the flooded hall, its fall, the wreck and the heron.
  [14, 'campaign=1&drown=1&tp=2862,300&empty=1', 9000],
  [15, 'bots=1&level=easy&map=9&empty=1', 4000, 'j'],
  // Dec 16 (Adrian's pick, A of five): his rooms on the ground floor, the car and the vault door.
  [16, 'campaign=1&home=1&tp=2090,420&empty=1', 9000],
  [17, 'bots=1&level=easy&map=10&empty=1', 4000, 'j'],
  // Dec 11 (the Lobby's tiles and backdrop): the store bay at Area 18's start, Mech William's bay.
  // Dec 16 (Adrian's pick, D of five): the Hangar, just inside its torn wall.
  [18, 'campaign=1&drive=hangar&empty=1', 9000],
  // Dec 16: from the campaign (Practice can't open the bay), his film jumped to its end, the fight just begun, no one drawn.
  // Dec 17 (Adrian's pick, A of five): the bay's left end, the tool wall and the hanging engine (camx held since that day).
  [19, 'campaign=1&mech=1&fr=99999&empty=1&camx=260', 16000],
];
const only = process.argv.slice(2).map(Number);
// Everything over the canvas (Dec 11: the Ink HUD's plates and cells had new names the old list missed), and every screen outside the stage.
// Dec 15: the Ink HUD's own !important rules outranked a plain `#stage > *`, so the selector carries its id twice.
const HIDE = `:root body #stage#stage > :not(#game), :root body > :not(#stage){display:none!important}`;
for (const [area, query, wait, keys = ''] of JOBS.filter(([a]) => !only.length || only.includes(a))) {
  const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const waiting = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id); };
  const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.bringToFront');
  // 960 x 540 framed, 1600 x 900 pixels (Dec 15): Play's Spotlight spreads the still across the whole screen.
  await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 5 / 3, mobile: false });
  // A named save, so the dev entries start; the stills never touch a real one (headless profile).
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 20, name: 'Scout', diff: 'medium' }));` });
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&still=1&nocache=${Date.now()}` });
  await sleep(keys ? 3500 : 800);
  for (const k of keys) {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: `Key${k.toUpperCase()}`, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
    await sleep(300);
  }
  // Since Dec 13 J on the pick screen moves to L's slot: Lock in is its own button.
  if (keys) (await send('Runtime.evaluate', { expression: `document.getElementById('lock')?.click()` }), await sleep(1500));
  await send('Runtime.evaluate', { expression: `document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(HIDE)} }))` });
  await sleep(wait);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(new URL(`area-${area}.jpg`, out), Buffer.from(shot.result.data, 'base64'));
  console.log('area', area);
  await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
  ws.close();
}
setTimeout(() => process.exit(0), 100);
