// node tools/tips/rec-drive.mjs [outDir] [ids...]   (MODES=keys,pad,touch, CDP=port of a headless Chrome run with --mute-audio)
// Needs recserver.mjs running and ffmpeg on the path. Default outDir: site/tips.
// Each frame drawn on a fixed clock and saved as a PNG, then ffmpeg makes the WebM: no dropped frames.
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [arg, ...only] = process.argv.slice(2);
const out = arg ?? new URL('../../site/tips', import.meta.url).pathname.slice(1);
const MODES = (process.env.MODES ?? 'keys,pad,touch').split(',');
const TMP = process.env.FRAMES ?? 'E:/claude-tmp/tip-frames';
mkdirSync(out, { recursive: true });
const ids = only.length ? only : ['move', 'jump', 'shoot', 'down', 'double', 'dash', 'fall', 'ko', 'gear', 'rifle', 'two', 'pierce', 'run', 'slam', 'hook', 'swing', 'reel', 'vanish', 'drop', 'cameras', 'cover', 'levers', 'beams', 'lasers', 'lock'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CDP = process.env.CDP ?? 9341;
const t = await (await fetch(`http://127.0.0.1:${CDP}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const waiting = new Map();
const errs = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300)); };
const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 500)); return r.result.result.value; };
await send('Runtime.enable');
await send('Page.enable');
await send('Page.bringToFront');
await send('Page.navigate', { url: 'http://127.0.0.1:8796/?t=' + Date.now() });
for (let i = 0; i < 60; i++) { await sleep(500); if (await ev('window.ready === true').catch(() => false)) break; }
// let the fonts and gear icons land before the first frame
await ev('document.fonts.ready.then(() => 1)');
await sleep(800);
if (errs.length) console.log('errors', errs);
for (const id of ids) for (const mode of MODES) {
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });
  await ev(`record('${id}', '${mode}').then(() => 1)`);
  let f = 0;
  for (;;) {
    const d = await ev('window._next()');
    if (!d) break;
    writeFileSync(`${TMP}/${String(f++).padStart(4, '0')}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  const file = `${out}/tip-${id}${mode === 'keys' ? '' : '-' + mode}.webm`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${TMP}/%04d.png`, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '36', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-pix_fmt', 'yuv420p', '-an', file]);
  console.log(id, mode, f, 'frames');
}
rmSync(TMP, { recursive: true, force: true });
if (errs.length) console.log('errors', errs);
await fetch(`http://127.0.0.1:${CDP}/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
