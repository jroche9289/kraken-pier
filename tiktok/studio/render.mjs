// node render.mjs <episode> stills 1,5,9   -> build/<ep>-<t>.jpg contact sheet
// node render.mjs <episode>                -> build/<ep>.silent.mp4 (then mix.py adds sound)
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '..'), [id, mode, list] = process.argv.slice(2), B = `${root}/build`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const url = `http://localhost:${srv.address().port}/studio/stage.html?v=${id}`, FPS = 30;
async function open() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('console', m => m.type() === 'error' && console.log(m.text())); p.on('pageerror', e => { console.log(e.stack); process.exit(1); });
  await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 60000 }); return [b, p];
}
if (mode === 'stills') {
  const [b, p] = await open(), t0 = Date.now(), ts = list.split(',');
  for (const [i, t] of ts.entries()) fs.writeFileSync(`${B}/s${id}${String(i).padStart(2, 0)}.jpg`, Buffer.from(await p.evaluate(t => frame(t), +t), 'base64'));
  console.log((Date.now() - t0) / ts.length, 'ms/frame');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '1', '-i', `${B}/s${id}%02d.jpg`, '-frames:v', '1', '-vf', `scale=400:-1,tile=${Math.min(5, ts.length)}x${Math.ceil(ts.length / 5)}`, `${B}/${id}-sheet.jpg`]);
  ts.forEach((_, i) => fs.rmSync(`${B}/s${id}${String(i).padStart(2, 0)}.jpg`)); await b.close();
} else {
  const N = +(process.env.WORKERS || 4), t0 = Date.now(), parts = [];
  await Promise.all([...Array(N).keys()].map(async w => {
    const [b, p] = await open(), m = await p.evaluate('meta'), total = Math.round(m.duration * FPS);
    if (!w) fs.writeFileSync(`${B}/${id}.sfx.json`, JSON.stringify(m));
    const f = parts[w] = `${B}/${id}.part${w}.mp4`, ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-threads', '1', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = Math.floor(total * w / N); i < Math.floor(total * (w + 1) / N); i++) { if (!ff.stdin.write(Buffer.from(await p.evaluate(t => frame(t), i / FPS), 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  }));
  fs.writeFileSync(`${B}/${id}.txt`, parts.map(p => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${B}/${id}.txt`, '-c', 'copy', `${B}/${id}.silent.mp4`]);
  parts.forEach(p => fs.rmSync(p)); console.log(id, 'done in', (Date.now() - t0) / 1000, 's');
}
srv.close();
