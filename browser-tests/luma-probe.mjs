// Brightness through a film's handovers (Dec 6): plays a dev URL with scripted keys and logs every frame's mean brightness, so a cut,
// a grain or grade jump, or a blink shows as a number. Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/luma-probe.mjs "<query>" "<script>" [outDir]
//   script: comma list of  wait:ms | until:phase | press:key:phase | tap:key | hold:key:ms | down:key | up:key | shot:name
//   node browser-tests/luma-probe.mjs "campaign=1&winery=1" "wait:3000,tap:j,wait:9000,hold:s:12000" E:/claude-tmp/probe
// Prints the frames where brightness moved more than 4 (of 255) from the frame before, then a coarse timeline.
import { writeFileSync, mkdirSync } from 'node:fs';
const [query, script = 'wait:4000', out] = process.argv.slice(2);
if (out) mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const wait = new Map();
const errs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.slice(0, 400));
};
const send = (method, params = {}) =>
  new Promise((res) => {
    const id = ++n;
    wait.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return r.result?.result?.value;
};
const CODES = { j: 'KeyJ', s: 'KeyS', d: 'KeyD', a: 'KeyA', w: 'KeyW', k: 'KeyK', ' ': 'Space' };
const key = (type, k) => send('Input.dispatchKeyEvent', { type, key: k, code: CODES[k] ?? k, windowsVirtualKeyCode: k.toUpperCase().charCodeAt(0) });
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 11, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {}, opened: [] }))`);
await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&nocache=${Date.now()}` });
await sleep(1500);
// Every frame: the game canvas shrunk to 64x36, its mean brightness and how much it differs from the last frame pixel by pixel.
await ev(`(() => {
  const c = document.getElementById('game');
  const s = document.createElement('canvas');
  s.width = 64; s.height = 36;
  const sg = s.getContext('2d', { willReadFrequently: true });
  const t0 = performance.now();
  let last = null;
  window.__luma = [];
  const tick = () => {
    sg.drawImage(c, 0, 0, 64, 36);
    const d = sg.getImageData(0, 0, 64, 36).data;
    let sum = 0, diff = 0;
    const now = new Float32Array(64 * 36);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) {
      now[j] = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      sum += now[j];
      if (last) diff += Math.abs(now[j] - last[j]);
    }
    last = now;
    window.__luma.push([Math.round(performance.now() - t0), +(sum / now.length).toFixed(1), +(diff / now.length).toFixed(1), globalThis.__arena?.film?.()?.phase?.() ?? '']);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})()`);
const t0 = Date.now();
const marks = [];
for (const step of script.split(',').filter(Boolean)) {
  const [op, a, b] = step.split(':');
  marks.push([Date.now() - t0, step]);
  if (op === 'wait') await sleep(+a);
  // until:phase waits (up to 90 s) for the film's phase() to read that.
  // press:key:phase taps the key every 600 ms (up to 90 s) until the film's phase() reads that.
  else if (op === 'press') for (let i = 0; i < 150 && (await ev('globalThis.__arena?.film?.()?.phase?.()')) !== b; i++) (await key('keyDown', a), await sleep(70), await key('keyUp', a), await sleep(530));
  else if (op === 'until') for (let i = 0; i < 900 && (await ev('globalThis.__arena?.film?.()?.phase?.()')) !== a; i++) await sleep(100);
  // prof:on / prof:off: a CPU profile between them; prints the functions that took the most time on their own.
  else if (op === 'prof' && a === 'on') (await send('Profiler.enable'), await send('Profiler.setSamplingInterval', { interval: 200 }), await send('Profiler.start'));
  else if (op === 'prof' && a === 'off') {
    const { profile } = (await send('Profiler.stop')).result;
    const self = new Map();
    const dt = profile.timeDeltas;
    profile.samples.forEach((id, i) => self.set(id, (self.get(id) ?? 0) + (dt[i + 1] ?? 0)));
    const by = new Map();
    for (const nd of profile.nodes) {
      const f = nd.callFrame;
      const k = `${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`;
      by.set(k, (by.get(k) ?? 0) + (self.get(nd.id) ?? 0));
    }
    console.log('profile (ms self):', [...by].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / 1000).toFixed(0)}`).join(' | '));
  }
  else if (op === 'tap') (await key('keyDown', a), await sleep(70), await key('keyUp', a));
  else if (op === 'hold') (await key('keyDown', a), await sleep(+b), await key('keyUp', a));
  else if (op === 'down') await key('keyDown', a);
  else if (op === 'up') await key('keyUp', a);
  else if (op === 'shot' && out) {
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(`${out}/${a}.jpg`, Buffer.from(shot.result.data, 'base64'));
  }
}
const L = (await ev('window.__luma')) ?? [];
console.log('bakes:', await ev('JSON.stringify(globalThis.__bakeLog ?? null)'));
console.log('frames', L.length, 'errors:', errs.length ? errs : 'none');
console.log('marks', marks.map(([ms, s]) => `${ms}:${s}`).join(' '));
console.log('jumps (t ms, luma, change, pixel diff):');
for (let i = 1; i < L.length; i++) {
  const d = L[i][1] - L[i - 1][1];
  if (Math.abs(d) > 4 || L[i][2] > 25) console.log(`  ${L[i][0]}  ${L[i][1]}  ${d > 0 ? '+' : ''}${d.toFixed(1)}  ${L[i][2]}  ${L[i][3]}`);
  if (L[i][3] !== L[i - 1][3]) console.log(`  phase ${L[i - 1][3]} -> ${L[i][3]} at ${L[i][0]}: luma ${L[Math.max(0, i - 8)][1]} .. ${L[i - 1][1]} | ${L[i][1]} .. ${L[Math.min(L.length - 1, i + 8)][1]}`);
}
// RANGE=30000-45000 prints every frame in that window.
if (process.env.RANGE) {
  const [r0, r1] = process.env.RANGE.split('-').map(Number);
  console.log('range:', L.filter((f) => f[0] >= r0 && f[0] <= r1).map((f) => `${f[0]}:${f[1]}/${f[2]}`).join(' '));
}
for (let i = 1; i < L.length; i++) if (L[i][0] - L[i - 1][0] > 150) console.log(`  gap ${L[i][0] - L[i - 1][0]} ms at ${L[i][0]} (${L[i - 1][3]} -> ${L[i][3]})`);
// PHASES=1 also logs the film's phase per frame where the page exposes it (scene.debugPhase).
const line = [];
for (let i = 0; i < L.length; i += 15) line.push(`${(L[i][0] / 1000).toFixed(1)}s:${L[i][1]}`);
console.log('timeline:', line.join(' '));
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`).catch(() => {});
ws.close();
setTimeout(() => process.exit(0), 100);
