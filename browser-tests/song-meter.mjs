// Dec 6: plays songs (and sounds) in headless Chrome and measures them at the speakers: loudness (RMS dBFS, the loudest 5%), peak,
// brightness (spectral centroid, Hz) and the share of energy above 1 kHz. Page server on 8766, headless Chrome on 9333 (CLAUDE.md).
//   node browser-tests/song-meter.mjs secs name1 name2 ...   (a name starting with ! is a sound: play(name)). docs/mix.md "Measuring".
//   name@256 starts at that sixteenth; name~ measures it under water.
const [secs = '8', ...names] = process.argv.slice(2);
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
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true })).result?.result?.value;
await send('Runtime.enable');
await send('Page.enable');
await send('Page.bringToFront');
// The page server sends no cache rules: without this an edited audio.js measures as the old one.
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...r) {
    const res = orig.call(this, dest, ...r);
    if (dest instanceof AudioDestinationNode) {
      if (!window.__an) { window.__an = dest.context.createAnalyser(); window.__an.fftSize = 8192; window.__an.smoothingTimeConstant = 0; }
      orig.call(this, window.__an);
    }
    return res;
  };` });
await send('Page.navigate', { url: 'http://127.0.0.1:8766/music.html' });
await sleep(2500);
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Shift', code: 'ShiftLeft' });
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft' });
await ev(`(async () => { window.A = await import('./audio.js'); A.unlockAudio?.(); A.setMusicOn?.(true); A.setMuted?.(false); return 1; })()`);
await sleep(500);
const measure = (ms) => ev(`(async () => {
  if (document.hidden) return { db: NaN, loud95: NaN, peak: NaN, cen: NaN, hi: NaN, hidden: 1 };
  const an = window.__an; if (!an) return null;
  const sr = an.context.sampleRate;
  const td = new Float32Array(an.fftSize), fd = new Float32Array(an.frequencyBinCount);
  const out = { rms: [], peak: 0, cen: [], hi: [] };
  const end = performance.now() + ${ms};
  while (performance.now() < end) {
    an.getFloatTimeDomainData(td); an.getFloatFrequencyData(fd);
    let s = 0; for (const v of td) { s += v * v; out.peak = Math.max(out.peak, Math.abs(v)); }
    out.rms.push(Math.sqrt(s / td.length));
    let e = 0, ef = 0, eh = 0;
    for (let i = 1; i < fd.length; i++) { const p = 10 ** (fd[i] / 10), f = (i * sr) / an.fftSize; e += p; ef += p * f; if (f > 1000) eh += p; }
    if (e > 0) { out.cen.push(ef / e); out.hi.push(eh / e); }
    await new Promise((r) => setTimeout(r, 90));
  }
  const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const ms = avg(out.rms.map((v) => v * v));
  const sorted = [...out.rms].sort((a, b) => a - b);
  return { db: 10 * Math.log10(ms + 1e-12), loud95: 20 * Math.log10(sorted[Math.floor(sorted.length * 0.95)] + 1e-9), peak: 20 * Math.log10(out.peak + 1e-9), cen: avg(out.cen), hi: avg(out.hi) };
})()`);
for (const name of names) {
  // Chrome on 9333 is shared with other sessions' tabs (Dec 9): a hidden page stops the music (audio.js), so this tab comes first each time.
  await send('Page.bringToFront');
  if (name.startsWith('!')) {
    await ev(`A.setSong('none'); 1`);
    await sleep(1200);
    await ev(`A.play(${JSON.stringify(name.slice(1))}); 1`);
    const r = await measure(700);
    console.log(name.padEnd(14), r && `rms ${r.db.toFixed(1)}  loud95 ${r.loud95.toFixed(1)}  peak ${r.peak.toFixed(1)} dBFS  centroid ${r.cen.toFixed(0)} Hz  >1kHz ${(r.hi * 100).toFixed(0)}%`);
    continue;
  }
  // name@step starts from that sixteenth (a later part); a trailing ~ measures it under water (setUnderwater); #near=2,fire holds those
  // song layers on (setSongLayers, Dec 9: No Way Out's).
  // #tier=3 is Mech William's stage (setMechTier).
  // +fn calls that export of audio.js once the song's going (Dec 9: `cagerun+musicHit`, measured over 1.5 s from the hit).
  const [base, fn] = name.split('+');
  const [, song, at, wet, lay] = base.match(/^([^@~#]+)(?:@(\d+))?(~)?(?:#(.+))?$/);
  const layers = Object.fromEntries((lay ?? '').split(',').filter(Boolean).map((kv) => [kv.split('=')[0], kv.includes('=') ? Number(kv.split('=')[1]) : true]));
  await ev(`clearInterval(window.__lay); window.__lay = setInterval(() => A.setSongLayers?.(${JSON.stringify(layers)}), 100); A.setSongLayers?.(${JSON.stringify(layers)}); A.setMechTier?.(${layers.tier ?? 1}); 1`);
  await ev(`A.setUnderwater?.(${!!wet}); A.setSongLevel?.(1, 0.01); ${at ? `A.seekSong(${at}, ${JSON.stringify(song)})` : `A.setSong(${JSON.stringify(song)})`}; 1`);
  await sleep(300);
  if (fn) (await sleep(1500), await ev(`A[${JSON.stringify(fn)}]?.(1); 1`));
  const r = await measure(fn ? 1500 : Number(secs) * 1000);
  console.log(name.padEnd(14), r && `rms ${r.db.toFixed(1)}  loud95 ${r.loud95.toFixed(1)}  peak ${r.peak.toFixed(1)} dBFS  centroid ${r.cen.toFixed(0)} Hz  >1kHz ${(r.hi * 100).toFixed(0)}%`);
}
await ev(`A.setSong('none'); 1`);
await send('Target.closeTarget', { targetId: t.id });
process.exit(0);
