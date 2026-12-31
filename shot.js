// SAYFA=x.html [TEL=1] [DIL=tr] node shot.js W H [test.js]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(__dirname, 'oyun', u == '/' ? process.env.SAYFA || 'index.html' : u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const [, , w = 1280, h = 720, file] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, ...(process.env.TEL ? { hasTouch: true, isMobile: true } : {}) });
  let hata = 0; p.on('console', m => { if (m.type() == 'error' || m.type() == 'warning' && !/GPU stall/.test(m.text())) { hata++; console.log(m.type(), m.text().slice(0, 1500)); } }); p.on('pageerror', e => { hata++; console.log('PAGEERR', (e.stack || e.message).slice(0, 900)); });
  await p.goto('http://localhost:' + srv.address().port + '/?test=1' + (process.env.DIL ? '&lang=' + process.env.DIL : '')); await p.waitForFunction(() => window.HAZIR, null, { timeout: 45000 }).catch(() => console.log('TIMEOUT'));
  const cek = n => p.screenshot({ path: path.join(__dirname, 'shots', n + '.jpg'), type: 'jpeg', quality: 88 });
  if (file) await require(path.resolve(file))(p, cek, () => hata).catch(e => console.log('ERR', e.message.slice(0, 700))); else await cek('sayfa'); await b.close(); srv.close();
})();
