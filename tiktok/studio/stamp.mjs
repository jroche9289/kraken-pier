// Profile picture and one cover per episode -> brand/
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(import.meta.dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0), base = `http://localhost:${srv.address().port}`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
await p.goto(`${base}/brand/avatar.html`); await p.screenshot({ path: `${root}/brand/avatar.png` });
for (const [id, t] of [['lock', 3.1], ['window', .4], ['dome', 1.6], ['atm', 2.75], ['pick', 2.8], ['pyramid', 2.2], ['firework', .8], ['pump', 1.8]]) { await p.goto(`${base}/studio/stage.html?v=${id}`); await p.waitForFunction('window.ready', null, { timeout: 90000 }); fs.writeFileSync(`${root}/brand/cover-${id}.jpg`, Buffer.from(await p.evaluate(t => frame(t, 'cover'), t), 'base64')); }
await b.close(); srv.close();
