/**
 * Small local Node HTTP server for development.
 * Serves static files from public/ and routes /api/tutor and /api/teach.
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleTutorRequest } from './src/handlers/tutorHandler.js';
import { handleTeachRequest } from './src/handlers/teachHandler.js';
import { handleAskRequest } from './src/handlers/askHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (url.pathname === '/api/tutor') {
    const body = req.method === 'POST' ? await readJsonBody(req) : {};
    const result = await handleTutorRequest({ method: req.method, body });
    return sendJson(res, result.status, result.body);
  }

  if (url.pathname === '/api/teach') {
    const body = req.method === 'POST' ? await readJsonBody(req) : {};
    const result = await handleTeachRequest({ method: req.method, body });
    return sendJson(res, result.status, result.body);
  }

  if (url.pathname === '/api/ask') {
    const body = req.method === 'POST' ? await readJsonBody(req) : {};
    const result = await handleAskRequest({ method: req.method, body });
    return sendJson(res, result.status, result.body);
  }

  // Static file serving from public/
  const relPath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  const safePath = path.normalize(path.join(PUBLIC_DIR, relPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  try {
    const data = await fs.readFile(safePath);
    const ext = path.extname(safePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    return res.end(data);
  } catch {
    res.writeHead(404);
    return res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`Teach, Don't Tell local server running at http://localhost:${PORT}`);
});
