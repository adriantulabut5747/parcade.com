// Dec 11 (Areas 1-10 speed pass): a stop timed from its first frame, unlike film-perf (which settles 2.5 s first and hides the start).
// Long frames with the Loading mark (L), quality, every song change (audio.js __songs), lesson cards closed with J, teleports that wait
// for the road phase. e.g. node browser-tests/stop-sweep.mjs 4 "campaign=1" "__arena.startStop(0,1)" "5600,60;6400,60" 3000
// Measures a stop or film from its first frame (no settle time): every long frame, the Loading mark, quality, every song change.
// node sweep.mjs <throttle> "<query>" "<startJs>" "<waypoints x,y;x,y or ms>" [holdMs] [key]
//   waypoints: teleport to each in turn and hold `key` for holdMs from it. A bare number instead: just watch that many ms (a film).
// env PORT (default 9333; Dec 11 used its own Chrome on 9336, audio allowed: --autoplay-policy=no-user-gesture-required), W/H (1920x1080), DPR, MOBILE=1 (touch, phone), NOGPU is the Chrome's own flag (start it that way).
const [thr = '1', query = 'campaign=1', startJs = '', wps = '8000', holdMs = '2500', key = 'd'] = process.argv.slice(2);
const PORT = process.env.PORT ?? 9333;
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const waiting = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) waiting.get(m.id)?.(m), waiting.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 300));
};
const send = (method, params = {}) => new Promise((res) => { const id = ++n; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result; if (r?.exceptionDetails) console.log('EVAL ERR', r.exceptionDetails.exception?.description?.slice(0, 300)); return r?.result?.value; };
const done = async () => { await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {}); process.exit(0); };
process.on('uncaughtException', (e) => (console.log('FAILED', e.message), done()));
const W = +(process.env.W ?? 1920), H = +(process.env.H ?? 1080);
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: +(process.env.DPR ?? 1), mobile: !!process.env.MOBILE });
if (process.env.MOBILE) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('parcade-campaign', JSON.stringify({ v: 14, done: 40, name: 'Tester', diff: 'medium', met: [], medals: {} })); } catch {}
  window.__fr = []; (function f(now) { const mk = document.getElementById('loading-mark'); window.__fr.push([now, mk && !mk.hidden ? 1 : 0]); requestAnimationFrame(f); })(performance.now());` });
// A stop started by the link itself (no startJs): slowed and timed from the load.
if (!startJs) await send('Emulation.setCPUThrottlingRate', { rate: +thr });
await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&nocache=${Date.now()}` });
for (let k = 0; k < 60 && !(await ev('!!window.booted')); k++) await sleep(500);
await ev("import('/audio.js').then((a) => a.unlockAudio())");
if (startJs) await sleep(1500);
await send('Emulation.setCPUThrottlingRate', { rate: +thr });
await ev(startJs ? `window.__t0 = performance.now(); globalThis.__songs = []; window.__fr.length = 0; window.__marks = [];` : `window.__t0 = 0; window.__marks = [];`);
const mark = (label) => ev(`window.__marks.push([performance.now() - __t0, ${JSON.stringify(label)}])`);
if (startJs) await ev(`(async () => { const a = await import('/audio.js'); a.unlockAudio(); ${startJs} })()`);
const k = (type) => send('Input.dispatchKeyEvent', { type, key, code: 'Key' + key.toUpperCase(), windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) });
// A lesson card pauses the road: J closes it.
const pressJ = async () => { for (const type of ['keyDown', 'keyUp']) { await send('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74 }); await sleep(120); } };
async function cards() { let n = 0; while (n < 6 && (await ev(`!document.getElementById('card')?.hidden`))) { await pressJ(); await sleep(300); n++; } return n; }
if (/^\d+$/.test(wps)) await sleep(+wps);
else {
  await sleep(3000);
  for (const [i, p] of wps.split(';').entries()) {
    const [x, y] = p.split(',').map(Number);
    const ph = await ev(`(async () => { const seen = new Set(); for (let k = 0; k < 120; k++) { const p = __arena.latest()?.camp?.ph; seen.add(p); if (p === 'road' || p === 'walk') break; await new Promise((r) => setTimeout(r, 250)); } return [...seen].join('>'); })()`);
    await mark(`ph ${ph}`);
    await cards();
    const ok = await ev(`(async () => { for (let k = 0; k < 20; k++) { __arena.room()?.send(JSON.stringify({ tp: [${x}, ${y}] })); await new Promise((r) => setTimeout(r, 250)); if (__arena.me() && Math.abs(__arena.me().x - (${x})) < 250) return 1; } return 0; })()`);
    await mark(`tp${i}:${x}${ok ? '' : '(miss)'}`);
    await k('keyDown');
    for (let w = 0; w < +holdMs; w += 500) { await sleep(500); if (await cards()) await k('keyDown'); }
    await k('keyUp');
  }
}
if (process.env.SHOT) (await import('node:fs')).writeFileSync(process.env.SHOT, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).result.data, 'base64'));
console.log('  at end:', await ev('location.href + " booted=" + window.booted + " boot=" + sessionStorage.getItem("parcade-boot")'), errs.slice(0, 3));
const r = await ev(`(() => { const f = __fr.filter(x => x[0] >= __t0); const g = f.slice(1).map((x, i) => [Math.round(x[0] - __t0), Math.round(x[0] - f[i][0]), x[1]]);
  const s = g.map(x => x[1]).sort((a, b) => a - b); const q = (p) => s[Math.min(s.length - 1, Math.floor(s.length * p))];
  return { n: g.length, dur: Math.round(f[f.length - 1][0] - __t0), med: q(0.5), p99: q(0.99), max: s[s.length - 1], over40: g.filter(x => x[1] > 40).length, over100: g.filter(x => x[1] > 100).length,
    long: g.filter(x => x[1] > 60).map(x => x[0] + ':' + x[1] + (x[2] ? 'L' : '')).join(' '),
    marks: __marks.map(m => Math.round(m[0]) + ' ' + m[1]).join(' | '), songs: (globalThis.__songs || []).map(s => Math.round(s[0] - __t0) + ' ' + s[1] + (s[2] ? '~' + s[2] : '')).join(' | '),
    q: __arena.view().quality.toFixed(2), me: __arena.me() ? [Math.round(__arena.me().x), Math.round(__arena.me().y)] : null, screen: __arena.screen() }; })()`);
console.log(`x${thr} ${query} | frames ${r.n} in ${r.dur} ms, fps ${(r.n / r.dur * 1000).toFixed(1)}, median ${r.med}, p99 ${r.p99}, max ${r.max}, >40ms ${r.over40}, >100ms ${r.over100}, quality ${r.q}, end ${JSON.stringify(r.me)} ${r.screen}`);
console.log(`  long (>60, ms:gap, L=mark up): ${r.long || 'none'}`);
if (r.marks) console.log(`  waypoints: ${r.marks}`);
console.log(`  songs: ${r.songs || 'none'}`);
console.log(`  errors: ${errs.slice(0, 4).join(' | ') || 'none'}`);
await done();
