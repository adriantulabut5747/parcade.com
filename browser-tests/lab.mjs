// The speed pass's test bench (Dec 13, docs/area-optimizer.md): frozen copies of site/ on their own servers and a Chrome nobody else uses,
// so other sessions' edits, tabs and http.server's queue of 5 can't spoil a measurement.
//   node browser-tests/lab.mjs up                 copies site/ twice, serves BEFORE on 8771 and AFTER on 8772, starts a muted Chrome on 9345
//   node browser-tests/lab.mjs after a.js b.js    puts today's site/a.js, site/b.js into AFTER (only your files: others are editing too)
//   node browser-tests/lab.mjs cpu                how busy the PC is; over 40%, don't trust a frame rate
//   node browser-tests/lab.mjs down               ends exactly what `up` started and deletes the copies
// Then BASE=8771|8772 PORT=9345 for film-perf.mjs and hitch.mjs. env LAB (default E:/claude-tmp/lab), CHROME, NOGPU=1 (software drawing).
import { spawn, execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { cpus } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const LAB = process.env.LAB || 'E:/claude-tmp/lab';
const SITE = fileURLToPath(new URL('../site', import.meta.url));
const PIDS = join(LAB, 'pids.json');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.woff2': 'font/woff2' };

// Share of all cores busy over a second, 0-100.
export async function cpuLoad(ms = 1000) {
  const sum = () => cpus().reduce(([i, t], c) => [i + c.times.idle, t + Object.values(c.times).reduce((a, b) => a + b)], [0, 0]);
  const [i0, t0] = sum();
  await new Promise((r) => setTimeout(r, ms));
  const [i1, t1] = sum();
  return Math.round(100 * (1 - (i1 - i0) / Math.max(1, t1 - t0)));
}

const detached = (cmd, args) => {
  const p = spawn(cmd, args, { detached: true, stdio: 'ignore' });
  p.unref();
  return p.pid;
};

if (import.meta.main) {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'serve') {
    const [port, dir] = args;
    createServer(async (q, r) => {
      const path = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[\\/]+/, '') || 'index.html';
      try {
        if (path.startsWith('..')) throw 0;
        const body = await readFile(join(dir, path));
        r.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
      } catch {
        r.writeHead(404).end();
      }
    }).listen(+port, '127.0.0.1');
  } else if (cmd === 'up') {
    if (existsSync(PIDS)) throw new Error(`already up (${PIDS}): run down first`);
    mkdirSync(LAB, { recursive: true });
    for (const d of ['before', 'after']) rmSync(join(LAB, d), { recursive: true, force: true }), cpSync(SITE, join(LAB, d), { recursive: true });
    const self = fileURLToPath(import.meta.url);
    const pids = [detached(process.execPath, [self, 'serve', '8771', join(LAB, 'before')]), detached(process.execPath, [self, 'serve', '8772', join(LAB, 'after')])];
    pids.push(detached(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=9345', `--user-data-dir=${LAB}/chrome`, '--window-size=1920,1080', ...(process.env.NOGPU ? ['--disable-gpu'] : ['--enable-gpu', '--ignore-gpu-blocklist']), 'about:blank']));
    writeFileSync(PIDS, JSON.stringify(pids));
    console.log(`up: BEFORE 8771, AFTER 8772, Chrome 9345${process.env.NOGPU ? ' (no GPU)' : ''}. CPU ${await cpuLoad()}% busy`);
  } else if (cmd === 'after') {
    if (!args.length) throw new Error('name your files: lab.mjs after larchfall.js slabs.js');
    for (const f of args) cpSync(join(SITE, f), join(LAB, 'after', f));
    console.log(`AFTER has today's ${args.join(', ')}`);
  } else if (cmd === 'cpu') {
    const c = await cpuLoad(2000);
    console.log(`CPU ${c}% busy${c > 40 ? ': too busy, frame rates will lie. Close what you started, or wait.' : ': fine to measure'}`);
  } else if (cmd === 'down') {
    for (const pid of existsSync(PIDS) ? JSON.parse(readFileSync(PIDS, 'utf8')) : []) try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
    await new Promise((r) => setTimeout(r, 1500));
    rmSync(LAB, { recursive: true, force: true, maxRetries: 5, retryDelay: 400 });
    console.log('down');
  } else console.log('up | after <files> | cpu | down');
}
