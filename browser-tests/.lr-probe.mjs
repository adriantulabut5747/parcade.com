const t = await (await fetch('http://127.0.0.1:9341/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let n = 0; const wait = new Map(); const logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m);
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + m.params.exceptionDetails.exception?.description?.slice(0, 400));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push('LOG ' + m.params.entry.text.slice(0,200) + ' ' + (m.params.entry.url||''));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type==='error') logs.push('ERR ' + JSON.stringify(m.params.args).slice(0,300)); };
const send = (method, params = {}) => new Promise(res => { const id = ++n; wait.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.bringToFront');
await send('Page.navigate', { url: 'http://127.0.0.1:8766/?campaign=1&nocache=' + Date.now() });
for (let i=0;i<60;i++){ await new Promise(r=>setTimeout(r,1000)); const r = await send('Runtime.evaluate',{expression:'typeof __arena', returnByValue:true}); if (r.result.result.value==='object') { console.log('ready at', i); break; } }
console.log(logs.join('\n')); process.exit(0);
