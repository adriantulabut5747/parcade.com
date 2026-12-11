// The map's hover-card stills (Dec 7, Adrian: Areas 1-17 for now; 18-19 Dec 11): one 960x540 shot per area into site/shots/area-N.jpg,
// HUD hidden. Fights from Practice on their arena, roads and films from their dev entry. Needs the page server on 8766 and
// headless Chrome on 9333 (CLAUDE.md, Gotchas).  node browser-tests/area-cards.mjs [area ...]
import { writeFileSync, mkdirSync } from 'node:fs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = new URL('../site/shots/', import.meta.url);
mkdirSync(out, { recursive: true });
// Roads that open inside the last fight's arena are shot from their second flag (tp). Films start in black, so they wait.
// [area, query, wait ms, keys to press first ('j' passes Practice's pick)]
const JOBS = [
  [1, 'campaign=1&depot=1', 9000],
  [2, 'campaign=1&hotel=1', 12000, 'j'],
  [3, 'bots=1&level=easy&map=16', 4000, 'j'],
  [4, 'campaign=1&lastcall=raid', 14000],
  [5, 'campaign=1&larch=1', 9000],
  [6, 'bots=1&level=easy&map=17', 4000, 'j'],
  [7, 'campaign=1&root=1&tp=4600,405', 9000],
  [8, 'bots=1&level=easy&map=18', 4000, 'j'],
  [9, 'campaign=1&pit=1&tp=4060,120', 9000],
  [10, 'bots=1&level=easy&map=19', 4000, 'j'],
  [11, 'campaign=1&sunk=1&tp=2680,420', 9000],
  [12, 'bots=1&level=easy&map=8', 4000, 'j'],
  [13, 'campaign=1&cage=run', 9000],
  [14, 'campaign=1&drown=1', 9000],
  [15, 'bots=1&level=easy&map=9', 4000, 'j'],
  [16, 'campaign=1&home=1&tp=3985,432', 9000],
  [17, 'bots=1&level=easy&map=10', 4000, 'j'],
  // Dec 11 (the Lobby's tiles and backdrop): the store bay at Area 18's start, Mech William's bay.
  [18, 'campaign=1&store=1', 9000],
  [19, 'bots=1&level=easy&map=11', 9000, 'j'],
];
const only = process.argv.slice(2).map(Number);
// Everything over the canvas (Dec 11: the Ink HUD's plates and cells had new names the old list missed), and every screen outside the stage.
const HIDE = `#stage > :not(#game), body > :not(#stage){display:none!important}`;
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
  await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
  // A named save, so the dev entries start; the stills never touch a real one (headless profile).
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 20, name: 'Scout', diff: 'medium' }));` });
  await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&still=1&nocache=${Date.now()}` });
  await sleep(keys ? 3500 : 800);
  for (const k of keys) {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: `Key${k.toUpperCase()}`, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
    await sleep(300);
  }
  await send('Runtime.evaluate', { expression: `document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(HIDE)} }))` });
  await sleep(wait);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(new URL(`area-${area}.jpg`, out), Buffer.from(shot.result.data, 'base64'));
  console.log('area', area);
  await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
  ws.close();
}
setTimeout(() => process.exit(0), 100);
