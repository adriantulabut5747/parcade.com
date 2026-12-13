// A film's (or any page's) cost per frame at 1920x1080 (Nov 18): fps, frame times, the screen pixels drawImage covers per frame (clipped to
// each canvas; "screens" = that over one screen's pixels), how much of it is outlines (sniper.js withOutline) and multiply light maps,
// and a CPU profile's top functions. Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/film-perf.mjs "campaign=1&climb=1&at=30000" 4000 [cpuThrottle]
//   env WHO=1: pixels by the line that drew them. SHOT=file.jpg: a screenshot. KEYS=j,k: keys pressed first. EVAL=js: run first
//   (EVAL='__arena.startStop(0, 0)' with "campaign=1" measures a road). HOLD=d: hold that key down while measuring (run along a road).
//   CALLS=1 (with WHO=1): count draws per line instead of pixels (a CPU-bound frame pays per call).
//   TP=x,y: teleport there first (the dev teleport, retried until it lands; a lesson card or a film can swallow the first ones).
//   The last lines say where you ended, the quality, and every frame over 40 ms (docs/area-optimizer.md).
const [query, dur = '6000', thr = '1'] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// PORT=n: another headless Chrome (Dec 11: the shared 9333 often holds other sessions' tabs).
const PORT = process.env.PORT ?? 9333;
const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const wait = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
};
const send = (method, params = {}) => new Promise((res) => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
  return r.result.result.value;
};
// A failed run closes its tab too (Dec 5: left open, each kept running the game and skewed every later measurement).
process.on('uncaughtException', async (e) => {
  console.log('FAILED', e.message);
  await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {});
  process.exit(1);
});
process.on('unhandledRejection', (e) => process.emit('uncaughtException', e));
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
// env PHONE=1: a 3x landscape phone with touch instead of a 1080p PC.
if (process.env.PHONE) await send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 3, mobile: true }), await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
else await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
// NOPX=1: no drawImage counting (its wrapper costs about a fifth of a frame's CPU on its own), for honest frame times.
if (process.env.NOPX) await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__px = { calls: 0, area: 0, big: 0, mult: 0, outl: 0 };' });
else await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__px = { calls: 0, area: 0, big: 0, mult: 0, outl: 0 };
  const P = CanvasRenderingContext2D.prototype, di = P.drawImage;
  P.drawImage = function (img, ...a) {
    const m = this.getTransform();
    let x, y, w, h;
    if (a.length >= 8) { x = a[4]; y = a[5]; w = a[6]; h = a[7]; } else if (a.length >= 4) { x = a[0]; y = a[1]; w = a[2]; h = a[3]; } else { x = a[0]; y = a[1]; w = img.width; h = img.height; }
    const xs = [x, x + w].map((u, i) => u * m.a + (i ? y : y) * m.c + m.e), ys = [y, y + h].map((v) => x * m.b + v * m.d + m.f);
    const cw = this.canvas.width, ch = this.canvas.height;
    const ar = Math.max(0, Math.min(cw, Math.max(...xs)) - Math.max(0, Math.min(...xs))) * Math.max(0, Math.min(ch, Math.max(...ys)) - Math.max(0, Math.min(...ys)));
    __px.calls++; __px.area += ar; if (ar > 1e6) __px.big++;
    if (this.globalCompositeOperation === 'multiply') __px.mult += ar;
    if (this.globalCompositeOperation === 'destination-over') __px.outl += ar;
    if (window.__who && (window.__calls || ar > 5e4)) {
      const st = new Error().stack.split('\\n');
      const fr = (i) => (st[i] || '').replace(/.*\\/(\\w+\\.js)[^:]*:(\\d+).*/, '$1:$2');
      // A stamp or put helper: name its caller too.
      const at = /^(heroes\\.js:\\d+|paint\\.js:\\d+|depth\\.js:\\d+|mossart\\.js:12\\d)$/.test(fr(2)) ? fr(2) + '<' + fr(3) + (/^(paint|heroes)\\.js/.test(fr(3)) ? '<' + fr(4) : '') : fr(2);
      const k = at + (this.canvas.isConnected ? ' [screen]' : ' [offscreen ' + this.canvas.width + 'x' + this.canvas.height + ']') + ' ' + this.globalCompositeOperation;
      __who[k] = (__who[k] || 0) + (window.__calls ? 1 : ar);
    }
    return di.call(this, img, ...a);
  };` });
await send('Page.navigate', { url: `http://127.0.0.1:${process.env.BASE || 8766}/?nocache=${Date.now()}` });
await sleep(1200);
// KEEPSAVE=1: keep the profile's own save (a road you can teleport on needs one that got there).
if (!process.env.KEEPSAVE) await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 12, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
await send('Page.navigate', { url: `http://127.0.0.1:${process.env.BASE || 8766}/?${query}&nocache=${Date.now()}` });
for (let i = 0; i < 250 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
await sleep(400);
for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'x', code: 'KeyX' }), await sleep(60);
for (const k of (process.env.KEYS || '').split(',').filter(Boolean)) {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: 'Key' + k.toUpperCase() }), await sleep(60);
  await sleep(1500);
}
if (process.env.EVAL) await ev(process.env.EVAL);
if (process.env.TP) {
  const [x, y] = process.env.TP.split(',').map(Number);
  const k = await ev(`(async () => { for (let k = 0; k < 30; k++) { __arena.room().send(JSON.stringify({ tp: [${x}, ${y}] })); await new Promise((r) => setTimeout(r, 300)); if (Math.abs(__arena.me().x - (${x})) < 150) return k; } return -1; })()`);
  if (k < 0) console.log('TP never landed: measuring from where you are');
}
await sleep(2500); // let bakes finish
if (process.env.SHOT) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(process.env.SHOT, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).result.data, 'base64'));
}
await send('Emulation.setCPUThrottlingRate', { rate: Number(thr) });
if (process.env.WHO) await ev(`window.__who = {}, window.__calls = ${!!process.env.CALLS}, 1`);
const hold = process.env.HOLD;
if (hold) await send('Input.dispatchKeyEvent', { type: 'keyDown', key: hold, code: 'Key' + hold.toUpperCase(), windowsVirtualKeyCode: hold.toUpperCase().charCodeAt(0) });
await send('Profiler.enable');
await send('Profiler.setSamplingInterval', { interval: 200 });
await send('Profiler.start');
// The clock starts once the profiler has settled (Dec 5: its start froze the first frames for 0.4-1.8 s and read as a hitch).
await sleep(400);
await ev(`(Object.keys(__px).forEach((k) => (__px[k] = 0)), window.__ft = [], (function f(t){ window.__ft.push(t); if (window.__ft.length < 100000) requestAnimationFrame(f); })(performance.now()), 1)`);
await sleep(Number(dur));
const prof = (await send('Profiler.stop')).result.profile;
if (hold) await send('Input.dispatchKeyEvent', { type: 'keyUp', key: hold, code: 'Key' + hold.toUpperCase(), windowsVirtualKeyCode: hold.toUpperCase().charCodeAt(0) });
const ft = await ev(`window.__ft`);
const px = await ev(`({ ...__px, cw: document.querySelector('canvas').width, ch: document.querySelector('canvas').height })`);
const nf = ft.length - 1;
if (process.env.WHO) {
  const who = await ev('window.__who');
  for (const [k, v] of Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, process.env.CALLS ? 30 : 18)) console.log(process.env.CALLS ? `  ${(v / nf).toFixed(1).padStart(6)} draws/frame  ${k}` : `  ${(v / nf / 1e6).toFixed(2).padStart(6)} Mpx/frame  ${k}`);
}
console.log(`canvas ${px.cw}x${px.ch}; per frame: drawImage ${(px.calls / nf).toFixed(0)}, ${(px.area / nf / 1e6).toFixed(1)} Mpx drawn (${(px.area / nf / (px.cw * px.ch)).toFixed(1)} screens), big ${(px.big / nf).toFixed(1)}, multiply ${(px.mult / nf / 1e6).toFixed(1)} Mpx, outline ${(px.outl / nf / 1e6).toFixed(1)} Mpx`);
await send('Emulation.setCPUThrottlingRate', { rate: 1 });
const d = ft.slice(1).map((v, i) => v - ft[i]).sort((a, b) => a - b);
const pct = (p) => d[Math.floor(d.length * p)]?.toFixed(1);
console.log(`${query} throttle ${thr}: frames ${d.length} in ${dur} ms, fps ${(d.length / (Number(dur) / 1000)).toFixed(1)}, median ${pct(0.5)} ms, p90 ${pct(0.9)}, p99 ${pct(0.99)}, max ${d.at(-1)?.toFixed(1)}`);
// self time per function
const byId = new Map(prof.nodes.map((x) => [x.id, x]));
const self = new Map();
const dt = prof.timeDeltas;
for (let i = 0; i < prof.samples.length; i++) {
  const node = byId.get(prof.samples[i]);
  const cf = node.callFrame;
  const k = `${cf.functionName || '(anon)'} ${cf.url.split('/').pop().split('?')[0]}:${cf.lineNumber + 1}`;
  self.set(k, (self.get(k) || 0) + (dt[i] || 0));
}
const total = [...self.values()].reduce((a, b) => a + b, 0);
for (const [k, v] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log(`${((v / total) * 100).toFixed(1).padStart(5)}%  ${k}`);
// TOTAL=1: the top functions by total time (self plus everything they called), to find which painter a slow leaf belongs to.
if (process.env.TOTAL) {
  const up = new Map();
  for (const x of prof.nodes) for (const c of x.children || []) up.set(c, x.id);
  const tot = new Map();
  for (let i = 0; i < prof.samples.length; i++) {
    const seen = new Set();
    for (let id = prof.samples[i]; id != null; id = up.get(id)) {
      const cf = byId.get(id).callFrame;
      const k = `${cf.functionName || '(anon)'} ${cf.url.split('/').pop().split('?')[0]}:${cf.lineNumber + 1}`;
      if (!seen.has(k)) seen.add(k), tot.set(k, (tot.get(k) || 0) + (dt[i] || 0));
    }
  }
  console.log('-- by total time');
  for (const [k, v] of [...tot].sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.TOTAL) > 1 ? Number(process.env.TOTAL) : 40)) console.log(`${((v / total) * 100).toFixed(1).padStart(5)}%  ${k}`);
}
console.log(`end at ${await ev('JSON.stringify([Math.round(__arena?.me()?.x), Math.round(__arena?.me()?.y)])').catch(() => '?')}, quality ${await ev('__arena?.view().quality.toFixed(2)').catch(() => '?')}, frames over 40 ms: ${JSON.stringify(ft.slice(1).map((v, i) => Math.round(v - ft[i])).filter((f) => f > 40))}`);
// When each was, in seconds from the start of measuring (Dec 13): `ms@s`.
console.log(`slow frames at: ${ft.slice(1).map((v, i) => [v - ft[i], v - ft[0]]).filter(([f]) => f > 40).map(([f, at]) => `${Math.round(f)}@${(at / 1000).toFixed(1)}`).join(' ')}`);
// AFTER=js: print what it returns at the end (a probe's log).
if (process.env.AFTER) console.log(await ev(process.env.AFTER));
if (errs.length) console.log('ERRORS', JSON.stringify(errs.slice(0, 3)));
await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`);
process.exit(0);
