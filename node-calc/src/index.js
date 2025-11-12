const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const publicDir = path.resolve(__dirname, '..', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function isExpressionSafe(expr) {
  return /^[0-9+\-*/%().\s]+$/.test(expr);
}

function evaluateExpression(expr) {
  const sanitized = expr.replace(/\s+/g, '');
  const fn = new Function(`return (${sanitized})`);
  const result = fn();
  if (typeof result !== 'number' || !isFinite(result)) throw new Error('Résultat invalide');
  return result;
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  if (pathname === '/api/calc' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const { expression } = JSON.parse(body || '{}');
        if (!expression?.trim()) return sendJSON(res, 400, { error: 'Expression manquante' });
        if (!isExpressionSafe(expression)) return sendJSON(res, 400, { error: 'Caractères non autorisés' });
        const result = evaluateExpression(expression);
        sendJSON(res, 200, { result });
      } catch {
        sendJSON(res, 400, { error: 'Expression invalide' });
      }
    });
    return;
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJSON(res, 200, { status: 'ok', uptime: process.uptime() });
  }

  const filePath = pathname === '/' ? path.join(publicDir, 'index.html') : path.join(publicDir, pathname);
  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`🧮 Calculatrice disponible sur http://localhost:${PORT}`);
});
