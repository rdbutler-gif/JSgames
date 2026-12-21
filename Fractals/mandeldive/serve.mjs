// Tiny local server: browsers will not load modules or textures from file://
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.dirname(fileURLToPath(import.meta.url)), port = +process.argv[2] || 8377;
const types = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg', glb: 'model/gltf-binary' };
http.createServer((q, r) => {
  let f; try { f = path.join(root, decodeURIComponent(q.url.split('?')[0])); } catch { r.writeHead(400); return r.end(); }
  if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(e ? '' : d); });
}).listen(port, '127.0.0.1', () => console.log(`MANDELDIVE: http://localhost:${port}/`));
