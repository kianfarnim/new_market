// Tests for RSS fetch retry behavior against a real local HTTP server.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { fetchRssFeed } from '../../src/adapters.ts';

test('fetchRssFeed retries 503 three times and does not retry 404', async () => {
  const hits: Record<string, number> = { '/fail': 0, '/missing': 0 };
  const server = http.createServer((req, res) => {
    const path = req.url || '/';
    hits[path] = (hits[path] || 0) + 1;
    if (path === '/fail') {
      res.writeHead(503, { 'Content-Type': 'text/plain' });
      res.end('unavailable');
      return;
    }
    if (path === '/missing') {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/rss+xml' });
    res.end('<rss><channel></channel></rss>');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    await assert.rejects(
      fetchRssFeed({ url: `http://127.0.0.1:${port}/fail` }, []),
      /HTTP 503/,
    );
    assert.equal(hits['/fail'], 3);

    await assert.rejects(
      fetchRssFeed({ url: `http://127.0.0.1:${port}/missing` }, []),
      /HTTP 404/,
    );
    assert.equal(hits['/missing'], 1);
  } finally {
    server.close();
  }
});
