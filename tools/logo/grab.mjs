// node grab.mjs <pageUrl> <script.js> <out.png>: open the page, run the script (an async expression returning a data URL), save it.
import { readFileSync, writeFileSync } from 'node:fs';
const [page, file, out] = process.argv.slice(2);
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
};
const send = (method, params = {}) => new Promise((res) => { const i = ++id; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable');
await send('Page.enable');
await send('Page.bringToFront');
await send('Page.navigate', { url: `${page}${page.includes('?') ? '&' : '?'}t=${Date.now()}` });
await sleep(2500);
const r = await send('Runtime.evaluate', { expression: readFileSync(file, 'utf8'), awaitPromise: true, returnByValue: true });
const url = r.result?.result?.value;
if (typeof url === 'string' && url.startsWith('{')) for (const [k, v] of Object.entries(JSON.parse(url))) writeFileSync(out.replace('.png', `-${k}.png`), Buffer.from(v.split(',')[1], 'base64'));
if (typeof url === 'string' && url.startsWith('data:')) writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
console.log(typeof url === 'string' && /^(data:|\{)/.test(url) ? `wrote ${out}` : `no image: ${JSON.stringify(r.result?.exceptionDetails?.exception?.description ?? r.result?.result)}`, 'errors:', errs.length ? errs : 'none');
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
process.exit(0);
