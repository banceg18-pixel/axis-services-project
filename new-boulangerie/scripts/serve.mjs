// Minimal static server for the exported site (out/), resolving /path → /path.html and unknown → 404.html.
// usage: node scripts/serve.mjs [port=3000]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('out'), PORT = +(process.argv[2] || process.env.PORT || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain' };

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const safe = path.normalize(url).replace(/^(\.\.[/\\])+/, '');
  const cands = [safe, safe + '.html', path.join(safe, 'index.html')].map((p) => path.join(ROOT, p));
  const file = cands.find((f) => f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile());
  const target = file || path.join(ROOT, '404.html');
  res.writeHead(file ? 200 : 404, { 'Content-Type': TYPES[path.extname(target)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(target).pipe(res);
}).listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}`));
