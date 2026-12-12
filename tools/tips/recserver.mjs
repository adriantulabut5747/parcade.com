// Local only: serves the tip recorder (this folder) at / and the game's real site/ at /site/, one origin so modules load.
// node tools/tips/recserver.mjs   (port 8796)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const REC = dirname(fileURLToPath(import.meta.url));
const SITE = join(REC, '../../site');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.startsWith('/site/') ? join(SITE, normalize(path.slice(6))) : join(REC, normalize(path === '/' ? 'rec.html' : path.slice(1)));
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(8796, '127.0.0.1');
console.log('rec server on 8796');
