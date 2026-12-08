// node render.mjs [look ...]  → out/sheet-<look>.png and out/<look>-<n>.png (512 px), from badges.html on :8791 via Chrome :9333.
import { mkdirSync, writeFileSync } from 'node:fs';
const LOOKS = { shield: 'A · Arena Crest', reticle: 'B · Marksman’s Seal', hex: 'C · Field Insignia', gemcrest: 'D · Claw Gem', wings: 'E · Winged Blade' };
const pick = process.argv.slice(2);
const want = pick.length ? pick : Object.keys(LOOKS);
const BIG = process.env.BIG; // e.g. BIG=shield:5 renders one badge at 1024 for crops
mkdirSync('out', { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const wait = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalv = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'eval failed');
  return r.result?.result?.value;
};
await send('Runtime.enable');
await send('Page.enable');
await send('Page.bringToFront');
await send('Page.navigate', { url: `http://127.0.0.1:8791/badges.html?${Date.now()}` });
for (let i = 0; i < 60 && !(await evalv('window.ready === true')); i++) await sleep(250);
if (!(await evalv('window.ready === true'))) { console.log('not ready', errs); process.exit(1); }
await evalv('document.fonts.ready.then(() => true)');
const save = (file, url) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
if (BIG) {
  const [look, n] = BIG.split(':');
  save(`out/big-${look}-${n}.png`, await evalv(`window.png(${JSON.stringify(look)}, ${n}, 1024)`));
} else {
  for (const look of want) {
    save(`out/sheet-${look}.png`, await evalv(`window.sheet(${JSON.stringify(look)}, ${JSON.stringify(LOOKS[look])})`));
    if (process.env.EACH) for (let n = 1; n <= 5; n++) save(`out/${look}-${n}.png`, await evalv(`window.png(${JSON.stringify(look)}, ${n}, 512)`));
  }
}
console.log('errors:', errs.length ? errs : 'none');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
process.exit(0);
