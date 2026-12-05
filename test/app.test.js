import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server, base;
before(() => {
  const app = createApp({ rateLimitMax: Infinity });
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const get = path => fetch(base + path);

test('GET /api/books повертає список', async () => {
  const res = await get('/api/books');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(await res.json()));
});

test('GET /api/books/:id повертає книгу', async () => {
  const res = await get('/api/books/2');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).id, 2);
});

test('некоректний id -> 400 INVALID_ID', async () => {
  for (const bad of ['abc', '0', '-5', '1.5']) {
    const res = await get(`/api/books/${bad}`);
    assert.equal(res.status, 400, bad);
    assert.equal((await res.json()).error.code, 'INVALID_ID');
  }
});

test('невідомий id -> 404 NOT_FOUND', async () => {
  const res = await get('/api/books/999');
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'NOT_FOUND');
});

test('невідомий маршрут -> 404 у тому самому форматі', async () => {
  const res = await get('/nope');
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, 'NOT_FOUND');
  assert.ok(body.error.requestId);
});

test('неочікуваний збій -> 500 без подробиць у відповіді', async () => {
  const res = await get('/api/boom');
  assert.equal(res.status, 500);
  const text = JSON.stringify(await res.json());
  assert.ok(!text.includes('секретними'));
});

test('асинхронний збій теж потрапляє в обробник', async () => {
  assert.equal((await get('/api/async-boom')).status, 500);
});

test('кожна відповідь має заголовок X-Request-Id', async () => {
  const res = await get('/api/books');
  assert.ok(res.headers.get('x-request-id'));
});

test('некоректний JSON -> 400 INVALID_JSON', async () => {
  const res = await fetch(base + '/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad',
  });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, 'INVALID_JSON');
});

test('rateLimit повертає 429 після перевищення ліміту', async () => {
  const limitedApp = createApp({ rateLimitMax: 3 });
  const limitedServer = limitedApp.listen(0);
  const limitedBase = `http://localhost:${limitedServer.address().port}`;

  try {
    for (let i = 0; i < 3; i++) {
      const okRes = await fetch(limitedBase + '/api/books');
      assert.equal(okRes.status, 200);
    }
    const blockedRes = await fetch(limitedBase + '/api/books');
    assert.equal(blockedRes.status, 429);
    assert.ok(blockedRes.headers.get('retry-after'));
    assert.equal((await blockedRes.json()).error.code, 'RATE_LIMITED');
  } finally {
    limitedServer.close();
  }
});