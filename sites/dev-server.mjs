// Local harness: runs the bundled Worker in Node so the API can be exercised without deploying.
//   node sites/dev-server.mjs [port]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import worker from './worker.js';

const PORT = Number(process.argv[2] || 3111);
const PUBLIC = new URL('./public/', import.meta.url).pathname;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const env = {
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url);
      const rel = normalize(url.pathname === '/' ? '/index.html' : url.pathname).replace(/^(\.\.[/\\])+/, '');
      try {
        const body = await readFile(join(PUBLIC, rel));
        return new Response(body, { headers: { 'content-type': TYPES[extname(rel)] || 'application/octet-stream' } });
      } catch {
        return new Response('not found', { status: 404 });
      }
    },
  },
  ...process.env,
};

const server = http.createServer(async (req, res) => {
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : req;
  const request = new Request(new URL(req.url, `http://127.0.0.1:${PORT}`), {
    method: req.method,
    headers: req.headers,
    body,
    duplex: body ? 'half' : undefined,
  });
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
});

server.listen(PORT, '127.0.0.1', () => console.log(`worker harness on http://127.0.0.1:${PORT}`));
