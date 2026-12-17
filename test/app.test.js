import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import dayjs from 'dayjs';
import { createApp } from '../src/app.js';

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /health', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
});

test('GET /slug kebab-cases text', async () => {
  const res = await fetch(`${base}/slug?text=${encodeURIComponent('Hello World fooBar')}`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { slug: 'hello-world-foo-bar' });
});

test('GET /slug requires text', async () => {
  const res = await fetch(`${base}/slug`);
  assert.equal(res.status, 400);
});

test('GET /days-until computes days', async () => {
  const target = dayjs().add(10, 'day').format('YYYY-MM-DD');
  const res = await fetch(`${base}/days-until?date=${target}`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { date: target, days: 10 });
});

test('GET /days-until rejects invalid date', async () => {
  const res = await fetch(`${base}/days-until?date=not-a-date`);
  assert.equal(res.status, 400);
});

test('POST /id returns a uuid v4', async () => {
  const res = await fetch(`${base}/id`, { method: 'POST' });
  assert.equal(res.status, 201);
  const { id } = await res.json();
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test('GET /satisfies checks ranges', async () => {
  const q = (version, range) =>
    fetch(`${base}/satisfies?version=${encodeURIComponent(version)}&range=${encodeURIComponent(range)}`);

  let res = await q('1.2.3', '^1.0.0');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { version: '1.2.3', range: '^1.0.0', satisfies: true });

  res = await q('2.0.0', '^1.0.0');
  assert.equal((await res.json()).satisfies, false);
});

test('GET /mime looks up content type', async () => {
  const res = await fetch(`${base}/mime?file=report.pdf`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { type: 'application/pdf' });
});

test('GET /mime requires file', async () => {
  assert.equal((await fetch(`${base}/mime`)).status, 400);
});

test('GET /satisfies rejects bad input', async () => {
  assert.equal((await fetch(`${base}/satisfies`)).status, 400);
  assert.equal((await fetch(`${base}/satisfies?version=nope&range=%5E1.0.0`)).status, 400);
  assert.equal((await fetch(`${base}/satisfies?version=1.0.0&range=not%20a%20range`)).status, 400);
});
