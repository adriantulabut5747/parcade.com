// Pre/PostToolUse hook (Dec 9): before and after any command that runs a browser test, close the test Chrome's game tabs that no test
// holds. A running test keeps its DevTools socket open, which hides the tab's webSocketDebuggerUrl; a tab still showing it was left by
// a script that was killed or never closed it, and keeps drawing the game at 60 fps. 37 of them took ~a quarter of Adrian's 4-core CPU
// while he played (Larchfall "so laggy", Dec 9).
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', async () => {
  let cmd = '';
  try { cmd = JSON.parse(raw).tool_input?.command || ''; } catch { process.exit(0); }
  if (!/browser-tests|9333/.test(cmd)) process.exit(0);
  try {
    const ctl = AbortSignal.timeout(1500);
    const tabs = await (await fetch('http://127.0.0.1:9333/json/list', { signal: ctl })).json();
    for (const t of tabs) if (t.type === 'page' && /:8766\//.test(t.url) && t.webSocketDebuggerUrl) await fetch('http://127.0.0.1:9333/json/close/' + t.id, { signal: ctl });
  } catch {}
  process.exit(0);
});
