// 簡易靜態伺服器：node serve.js  →  http://localhost:8080
// 同一個區網的朋友可以用 http://<你的IP>:8080 開啟頁面，再用房間代碼連線。
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end('bad request'); }
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(ROOT, rel));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});

// 埠被佔用時自動換下一個（最多試 20 個）
let port = PORT;
server.on('error', err => {
  if (err.code === 'EADDRINUSE' && port < PORT + 20) {
    console.log(`埠 ${port} 已被佔用，改試 ${port + 1}…`);
    server.listen(++port);
  } else {
    console.error('伺服器啟動失敗：' + err.message);
    process.exit(1);
  }
});
server.on('listening', () => {
  console.log(`伊弗利特模擬器： http://localhost:${port}`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) if (ni.family === 'IPv4' && !ni.internal) console.log(`區網： http://${ni.address}:${port}`);
  }
  console.log('按 Ctrl+C 結束');
});
server.listen(port);
