// Phone mockups (Dec 14): the page shot on real phones and tablets, each with its own screen size and safe areas (camera cut-outs,
// home bars), laid out in drawn frames with the camera where it sits. One picture to check any touch screen against every shape.
//
//   node tools/phones/phones.mjs [--url http://127.0.0.1:8766/] [--run "js after load"] [--only pixel8,upright] [--zones]
//                                [--storage save.json] [--wait 2500] [--out E:/claude-tmp/phones.png]
//
// --zones paints each device's safe areas red (what the page is told to keep clear). --storage seeds localStorage (a JSON object of
// key: string). The fullscreen gate is stubbed away. Chrome: its own headless instance on 9352, muted, closed after.
// Sizes and insets are landscape CSS pixels, close to what each browser reports with viewport-fit=cover; Android names only the
// camera's side. shortcut: hand-entered numbers, approximate; add a device here when a new shape matters.
import { spawn } from 'node:child_process';
import fs from 'node:fs';

export const DEVICES = [
  { id: 'iphone16pro', name: 'iPhone 16 Pro', w: 874, h: 402, safe: { left: 62, right: 62, bottom: 21 }, cam: 'island', r: 55, bar: true },
  { id: 'iphone14', name: 'iPhone 14', w: 844, h: 390, safe: { left: 47, right: 47, bottom: 21 }, cam: 'notch', r: 47, bar: true },
  { id: 'iphonese', name: 'iPhone SE', w: 667, h: 375, safe: {}, cam: 'none', r: 4 },
  { id: 'pixel8', name: 'Pixel 8', w: 915, h: 412, safe: { left: 32 }, cam: 'hole', r: 40 },
  { id: 'galaxys24', name: 'Galaxy S24', w: 780, h: 360, safe: { left: 28 }, cam: 'hole', r: 34 },
  { id: 'galaxya', name: 'Galaxy A, waterdrop', w: 800, h: 360, safe: { left: 26 }, cam: 'drop', r: 28 },
  // Auto-rotate off: the page is turned by turn.js. Shot upright, shown the way it's held (its top to the left).
  { id: 'upright', name: 'Android held upright, page turned', w: 412, h: 915, safe: { top: 32 }, cam: 'hole', r: 40, upright: true },
  { id: 'ipadair', name: 'iPad Air', w: 1180, h: 820, safe: { top: 24, bottom: 20 }, cam: 'none', r: 18, bar: true },
  { id: 'tabs9', name: 'Galaxy Tab S9', w: 1280, h: 800, safe: {}, cam: 'none', r: 16 },
];

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1] ?? true;
};
const URL_ = arg('url', 'http://127.0.0.1:8766/');
const RUN = arg('run', '');
const WAIT = +arg('wait', 2500);
const OUT = arg('out', 'E:/claude-tmp/phones.png');
const ZONES = process.argv.includes('--zones');
const ONLY = arg('only', '');
const STORE = arg('storage', '') ? fs.readFileSync(arg('storage'), 'utf8') : '{}';
const PORT = 9352;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function up() {
  try {
    return await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json();
  } catch {}
  return null;
}
let launched = false;
if (!(await up())) {
  spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', `--remote-debugging-port=${PORT}`, '--user-data-dir=E:/claude-tmp/parcade-chrome-phones', '--no-first-run', '--enable-gpu', 'about:blank'], { detached: true, stdio: 'ignore' }).unref();
  launched = true;
  for (let i = 0; i < 40 && !(await up()); i++) await sleep(250);
}

async function tab() {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  const wait = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) wait.get(m.id)?.(m), wait.delete(m.id);
  };
  const send = (method, params = {}) => new Promise((res) => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const close = async () => { ws.close(); await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {}); };
  return { send, close };
}

const shots = {};
const list = DEVICES.filter((d) => !ONLY || ONLY.split(',').includes(d.id));
for (const d of list) {
  const t = await tab();
  await t.send('Page.enable');
  await t.send('Emulation.setDeviceMetricsOverride', { width: d.w, height: d.h, deviceScaleFactor: 1.5, mobile: true });
  await t.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await t.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 0, right: 0, bottom: 0, ...d.safe } });
  await t.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `Object.defineProperty(Document.prototype,'fullscreenElement',{get(){return document.documentElement}});
      try { for (const [k, v] of Object.entries(${STORE})) localStorage.setItem(k, v); } catch {}`,
  });
  await t.send('Page.navigate', { url: URL_ });
  await sleep(WAIT);
  if (RUN) await t.send('Runtime.evaluate', { expression: `(async()=>{${RUN}})()`, awaitPromise: true });
  await sleep(900);
  await t.send('Page.bringToFront');
  shots[d.id] = (await t.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data;
  await t.close();
  console.log(d.id, 'shot');
}

// The frames: every device at the same scale, so sizes compare true.
const S = 0.62;
const cam = (d) => {
  // Landscape, its top to the left: the camera sits on the left edge, halfway down.
  if (d.cam === 'island') return `<i style="left:${11 * S}px;top:50%;width:${36 * S}px;height:${124 * S}px;margin-top:${-62 * S}px;border-radius:${18 * S}px"></i>`;
  if (d.cam === 'notch') return `<i style="left:0;top:50%;width:${32 * S}px;height:${160 * S}px;margin-top:${-80 * S}px;border-radius:0 ${18 * S}px ${18 * S}px 0"></i>`;
  if (d.cam === 'hole') return `<i style="left:${14 * S}px;top:50%;width:${13 * S}px;height:${13 * S}px;margin-top:${-6.5 * S}px;border-radius:50%"></i>`;
  if (d.cam === 'drop') return `<i style="left:0;top:50%;width:${22 * S}px;height:${30 * S}px;margin-top:${-15 * S}px;border-radius:0 50% 50% 0"></i>`;
  return '';
};
const zone = (d) => {
  if (!ZONES) return '';
  const s = d.upright ? { left: d.safe.top ?? 0, right: d.safe.bottom ?? 0, top: d.safe.right ?? 0, bottom: d.safe.left ?? 0 } : d.safe;
  const band = (k, v) => (v ? `<b style="${k}:0;${k === 'left' || k === 'right' ? `top:0;bottom:0;width:${v * S}px` : `left:0;right:0;height:${v * S}px`}"></b>` : '');
  return ['left', 'right', 'top', 'bottom'].map((k) => band(k, s[k])).join('');
};
const fig = (d) => {
  const W = (d.upright ? d.h : d.w) * S;
  const H = (d.upright ? d.w : d.h) * S;
  const img = d.upright
    ? `<img src="data:image/jpeg;base64,${shots[d.id]}" style="width:${H}px;height:${W}px;transform:translate(0,${H}px) rotate(-90deg);transform-origin:0 0">`
    : `<img src="data:image/jpeg;base64,${shots[d.id]}" style="width:${W}px;height:${H}px">`;
  const ins = Object.entries(d.safe).map(([k, v]) => `${k} ${v}`).join(', ') || 'no insets';
  return `<figure><div class="bez" style="border-radius:${(d.r + 14) * S}px"><div class="scr" style="width:${W}px;height:${H}px;border-radius:${d.r * S}px">${img}${zone(d)}${cam(d)}${d.bar ? '<u></u>' : ''}</div></div>
    <figcaption><b>${d.name}</b> ${d.w} × ${d.h} · ${ins}</figcaption></figure>`;
};
const html = `<!doctype html><style>
  html{overflow:hidden} body{margin:0;padding:28px;background:#d9d5cc;font:14px system-ui;display:flex;flex-wrap:wrap;gap:30px 36px;align-items:flex-end;width:1900px}
  figure{margin:0} figcaption{margin-top:8px;color:#333} figcaption b{color:#000}
  .bez{background:#121214;padding:${14 * S}px;box-shadow:0 0 0 2px #3a3a3f,0 10px 24px rgba(0,0,0,.25)}
  .scr{position:relative;overflow:hidden;background:#000}
  .scr img{display:block} .scr i{position:absolute;background:#000;z-index:3}
  .scr b{position:absolute;background:repeating-linear-gradient(45deg,rgba(255,40,40,.45) 0 4px,rgba(255,40,40,.18) 4px 8px);z-index:2}
  .scr u{position:absolute;left:50%;bottom:${7 * S}px;width:${134 * S}px;height:${5 * S}px;margin-left:${-67 * S}px;background:rgba(255,255,255,.75);border-radius:3px;z-index:3}
</style>${list.map(fig).join('')}`;

const t = await tab();
await t.send('Page.enable');
await t.send('Emulation.setDeviceMetricsOverride', { width: 1956, height: 800, deviceScaleFactor: 1, mobile: false });
const done = new Promise((r) => setTimeout(r, 1500));
await t.send('Page.navigate', { url: 'about:blank' });
await t.send('Runtime.evaluate', { expression: `document.open();document.write(${JSON.stringify(html)});document.close()` });
await done;
const h = (await t.send('Runtime.evaluate', { expression: 'document.body.scrollHeight', returnByValue: true })).result.result.value;
await t.send('Emulation.setDeviceMetricsOverride', { width: 1956, height: h, deviceScaleFactor: 1, mobile: false });
await sleep(300);
fs.writeFileSync(OUT, Buffer.from((await t.send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
await t.close();
console.log('wrote', OUT);
if (launched) {
  const v = await up();
  const b = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((r) => (b.onopen = r));
  b.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
  await sleep(300);
}
process.exit(0);
