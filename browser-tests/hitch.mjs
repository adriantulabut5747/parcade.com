// Why a stop or film freezes (Dec 13, docs/area-optimizer.md): every slow frame in order, next to what happened then: the page's own code
// blocking (long task, and the functions behind it), big canvases made (a bake, and who made it), the quality stepping.
//   node browser-tests/hitch.mjs "campaign=1&lastcall=out" [ms] [cpuThrottle]      (the bench first: node browser-tests/lab.mjs up)
//   A slow frame with no long task and no bake at it isn't the game's code: the PC is busy, or the GPU is drawing.
//   env BASE (8772, the bench's AFTER; 8771 BEFORE), PORT (9345), EVAL='__arena.startStop(6,0)' (any area: its number less 1, its part),
//   TP=x,y, HOLD=d (run along), TAP=j (press it every 1.5 s: a film's asks), W, H, PHONE=1, DROP=1 (a quality step down, forced half way by
//   a smaller window: anything it rebuilds is cause 1), LONG=60 (name the functions past this many ms), SHOT=file.jpg (look at it: did the
//   stop really open?).
import { writeFileSync } from 'node:fs';
import { cpuLoad } from './lab.mjs';
const [query, ms = '60000', thr = '1'] = process.argv.slice(2);
const PORT = process.env.PORT ?? 9345;
const MIN = 300000;
const BASE = `http://127.0.0.1:${process.env.BASE || 8772}`;
const busy = await cpuLoad();
if (busy > 40) console.log(`WARNING: the PC is ${busy}% busy: trust the long tasks and bakes, not the frame times`);
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Page.frameRequestedNavigation') console.log('RELOADED ITSELF: this run is void', m.params.reason); if (m.method === 'Runtime.exceptionThrown') console.log('ERROR', (m.params.exceptionDetails.exception?.description || '').slice(0, 300)); if (m.id) wait.get(m.id)?.(m), wait.delete(m.id); };
const send = (method, params = {}) => new Promise((res) => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result; if (r?.exceptionDetails) console.log('ERR', JSON.stringify(r.exceptionDetails).slice(0, 400)); return r?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', process.env.PHONE ? { width: 844, height: 390, deviceScaleFactor: 3, mobile: true } : { width: +(process.env.W || 1920), height: +(process.env.H || 1080), deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}/?nocache=${Date.now()}` });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 12, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
  const L = (window.__hitch = { bakes: [], frames: [], tasks: [], t0: 0 });
  const where = () => new Error().stack.split('\\n').slice(2).map((s) => s.replace(/.*\\/(\\w+\\.js)[^:]*:(\\d+).*/, '$1:$2')).filter((s) => /\\.js:/.test(s) && !/^paint\\.js/.test(s)).slice(0, 3).join('<');
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (...a) {
    if (!this.__seen && this.width * this.height >= ${MIN}) { this.__seen = 1; L.bakes.push([performance.now(), this.width + 'x' + this.height, where()]); }
    return gc.apply(this, a);
  };
  let last = 0;
  const tick = (now) => { if (last && now - last > 40) L.frames.push([now, Math.round(now - last)]); last = now; const q = window.__arena?.view?.()?.quality; if (q && q !== L.q) { (L.qs ??= []).push([now, (L.q ?? 0).toFixed(2) + ' -> ' + q.toFixed(2)]); L.q = q; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) L.tasks.push([e.startTime, Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch {}
})();` });
await send('Page.navigate', { url: `${BASE}/?${query}&nocache=${Date.now()}` });
await send('Page.bringToFront');
for (let i = 0; i < 250 && !(await ev('!!globalThis.__arena')); i++) await sleep(200);
await sleep(400);
for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'x', code: 'KeyX' }), await sleep(60);
await ev('__hitch.t0 = performance.now(), 1');
if (process.env.PHONE) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
if (process.env.EVAL) await ev(process.env.EVAL);
if (process.env.TP) {
  const [x, y] = process.env.TP.split(',').map(Number);
  await sleep(2500);
  console.log('teleport', await ev(`(async () => { for (let k = 0; k < 30; k++) { __arena.room().send(JSON.stringify({ tp: [${x}, ${y}] })); await new Promise((r) => setTimeout(r, 300)); if (Math.abs(__arena.me().x - (${x})) < 150) return 'landed'; } return 'never landed'; })()`));
}
await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 });
const p0 = await ev('performance.now()');
await send('Profiler.start');
await send('Emulation.setCPUThrottlingRate', { rate: +thr });
const key = async (k, type) => send('Input.dispatchKeyEvent', { type, key: k, code: 'Key' + k.toUpperCase(), windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
if (process.env.HOLD) await key(process.env.HOLD, 'keyDown');
// TAP=j: press it every 1.5 s (a film's asks, lines).
const taps = process.env.TAP ? setInterval(async () => { await key(process.env.TAP, 'keyDown'); await sleep(60); await key(process.env.TAP, 'keyUp'); }, 1500) : 0;
if (process.env.DROP) {
  // The quality stepping down, forced: the same film on a smaller canvas from half way.
  await sleep(+ms / 2);
  const at = await ev('performance.now() - __hitch.t0');
  await send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 844, deviceScaleFactor: 1, mobile: false });
  await sleep(+ms / 2); console.log(`quality forced down at ${(at / 1000).toFixed(2)} s: anything baked just after is cause 1`);
} else await sleep(+ms);
clearInterval(taps);
if (process.env.HOLD) await key(process.env.HOLD, 'keyUp');
const prof = (await send('Profiler.stop')).result.profile;
// The game functions on the stack longest during a long task, inclusive.
const nodes = new Map(prof.nodes.map((x) => [x.id, x]));
for (const x of prof.nodes) for (const c of x.children || []) nodes.get(c).up = x;
const blame = (from, to) => {
  let at = prof.startTime; const got = {};
  prof.samples.forEach((id, i) => {
    at += prof.timeDeltas[i];
    const w = p0 + (at - prof.startTime) / 1000;
    if (w < from || w > to) return;
    const seen = new Set();
    for (let x = nodes.get(id); x; x = x.up) {
      const f = x.callFrame; if (!/\.js/.test(f.url)) continue;
      const k = `${f.functionName || 'anon'} ${f.url.replace(/.*\//, '').replace(/\?.*/, '')}:${f.lineNumber + 1}`;
      if (!seen.has(k)) seen.add(k), (got[k] = (got[k] || 0) + prof.timeDeltas[i] / 1000);
    }
  });
  return Object.entries(got).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.DEEP || 9)).map(([k, v]) => `${k} ${Math.round(v)}`).join(' > ');
};
await send('Emulation.setCPUThrottlingRate', { rate: 1 });
if (process.env.SHOT) writeFileSync(process.env.SHOT, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).result.data, 'base64'));
const L = await ev('__hitch');
const s = (x) => ((x - L.t0) / 1000).toFixed(2);
const ev2 = [
  ...L.frames.filter(([at]) => at >= L.t0).map(([at, d]) => [at, `SLOW ${d} ms`]),
  ...L.bakes.filter(([at]) => at >= L.t0 - 50).map(([at, size, w]) => [at, `bake ${size}  ${w}`]),
  ...(L.qs || []).filter(([at]) => at >= L.t0).map(([at, w]) => [at, `QUALITY ${w}`]),
  ...L.tasks.filter(([at]) => at >= L.t0).map(([at, d]) => [at, `long task ${d} ms  ${d > +(process.env.LONG || 60) ? blame(at, at + d) : ''}`]),
].sort((a, b) => a[0] - b[0]);
console.log(`${query} x${thr}: ${L.frames.filter(([at]) => at >= L.t0).length} slow frames, ${L.bakes.filter(([at]) => at >= L.t0).length} big canvases after start (${L.bakes.length} in all)`);
for (const [at, what] of ev2) console.log(`  ${s(at).padStart(6)} s  ${what}`);
await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {});
process.exit(0);
