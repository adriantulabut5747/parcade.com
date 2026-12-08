// Where a baked area's time goes (Dec 5): loads the page, imports a module, runs an expression that bakes (EXPR, awaited) under the
// CPU profiler and prints the functions with the most self time and the most total time, and how long the bake took.
// Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
//   node browser-tests/bake-profile.mjs "<expression>" [query]
// e.g. Larchfall's every chunk, baked whole (larchfall.js `bakeAll`, dev only):
//   node browser-tests/bake-profile.mjs "(await import('/larchfall.js')).bakeAll()" "campaign=1&larch=1"
const [expr, query = ''] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = await (await fetch('http://127.0.0.1:9333/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const wait = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
};
const send = (method, params = {}) => new Promise((res) => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result.result.value;
};
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?nocache=' + Date.now() });
await sleep(1200);
await ev(`localStorage.setItem('parcade-campaign', JSON.stringify({ v: 10, done: 1, name: 'Tester', diff: 'medium', met: [], medals: {} }))`);
await send('Page.navigate', { url: `http://127.0.0.1:8766/?${query}&nocache=${Date.now()}` });
for (let i = 0; i < 100 && !(await ev('!!globalThis.__arena').catch(() => false)); i++) await sleep(200);
await sleep(2500);
await send('Profiler.enable');
await send('Profiler.setSamplingInterval', { interval: 100 });
await send('Profiler.start');
const ms = await ev(`(async () => { const t0 = performance.now(); await (async () => ${expr})(); return performance.now() - t0; })()`);
const prof = (await send('Profiler.stop')).result.profile;
console.log(`bake took ${ms.toFixed(0)} ms`);
const byId = new Map(prof.nodes.map((x) => [x.id, x]));
const parent = new Map();
for (const x of prof.nodes) for (const c of x.children || []) parent.set(c, x.id);
const name = (x) => `${x.callFrame.functionName || '(anon)'} ${x.callFrame.url.split('/').pop().split('?')[0]}:${x.callFrame.lineNumber + 1}`;
const self = new Map();
const total = new Map();
for (let i = 0; i < prof.samples.length; i++) {
  const dt = prof.timeDeltas[i] || 0;
  let node = byId.get(prof.samples[i]);
  self.set(name(node), (self.get(name(node)) || 0) + dt);
  const seen = new Set();
  for (let id = node.id; id != null; id = parent.get(id)) {
    const k = name(byId.get(id));
    if (!seen.has(k)) seen.add(k), total.set(k, (total.get(k) || 0) + dt);
  }
}
const all = [...self.values()].reduce((a, b) => a + b, 0);
const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).forEach(([f, v]) => console.log(`${((v / all) * 100).toFixed(1).padStart(5)}%  ${f}`));
console.log('-- self');
top(self, 28);
console.log('-- total');
top(total, 30);
await fetch(`http://127.0.0.1:9333/json/close/${t.id}`);
process.exit(0);
