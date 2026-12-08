// PreToolUse hook: refuse any shell command that starts Chrome/Edge without --mute-audio,
// so test browsers never play game audio over Adrian's own play.
let raw = '';
process.stdin.on('data', d => raw += d);
process.stdin.on('end', () => {
  let cmd = '';
  try { cmd = JSON.parse(raw).tool_input?.command || ''; } catch { process.exit(0); }
  const launches = /(chrome|msedge|chromium)(\.exe)?["']?\s[^|;&]*(--headless|--remote-debugging-port)/i.test(cmd);
  if (launches && !/--mute-audio/.test(cmd)) {
    process.stderr.write('Blocked: launch Chrome with --mute-audio (Adrian plays while tests run). Add --mute-audio and retry.');
    process.exit(2);
  }
  process.exit(0);
});
