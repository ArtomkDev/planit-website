import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { collectChecks, interval, readHistory, saveCheck, summarize } from '../scripts/lib/monitor.mjs';

const day = 24 * 60 * 60_000;
const start = Date.UTC(2026, 11, 1);
const results = { website: 130, web: 218, auth: 343, schedules: 154, storage: 183 };
const offline = { website: null, web: null, auth: null, schedules: null, storage: null };
const sample = (i, changes) => ({ at: start + interval * i, results: { ...results, ...changes } });
const failure = i => sample(i, { auth: null });

test('only the expected public responses pass, without sign-in or writes', async () => {
  const methods = [];
  const stub = async (url, options) => {
    methods.push(options.method ?? 'GET');
    const { hostname, pathname } = new URL(url);
    if (options.method === 'HEAD') return new Response(null, { headers: { 'content-type': 'text/javascript' } });
    if (hostname === 'planit-hub.firebaseapp.com') return Response.json({ projectId: 'planit-hub', messagingSenderId: '123', apiKey: 'test-only' });
    if (hostname === 'identitytoolkit.googleapis.com') return Response.json({ projectId: '123', authorizedDomains: ['app.planitflow.com'] });
    if (hostname === 'firebasestorage.googleapis.com') {
      assert.equal(url, 'https://firebasestorage.googleapis.com/v0/b/planit-hub.firebasestorage.app/o/planit-monitor%2Fread-only-check');
      return Response.json({ error: { code: 403, message: 'Permission denied.' } }, { status: 403 });
    }
    if (hostname === 'firestore.googleapis.com') return Response.json({
      error: { status: 'NOT_FOUND', message: `Document "${pathname.slice(4)}" not found.` },
    }, { status: 404 });
    const html = pathname === '/uk'
      ? '<link rel="canonical" href="https://planitflow.com/uk"><script src="/_next/static/chunks/abc.js"></script>'
      : '<div id="root"></div><script src="/_expo/static/js/web/index-abc.js"></script>';
    return new Response(html, { headers: { 'content-type': 'text/html' } });
  };
  const check = await collectChecks(stub);
  assert.ok(Object.values(check.results).every(Number.isInteger));
  assert.deepEqual(methods.sort(), ['GET', 'GET', 'GET', 'GET', 'GET', 'GET', 'HEAD', 'HEAD']);
  assert.ok(!JSON.stringify(check).includes('test-only'));
  for (const response of [
    new Response('Forbidden', { status: 403 }),
    Response.json({ error: { code: 403, message: 'Other error' } }, { status: 403 }),
    Response.json({ error: { code: 403, message: 'Permission denied.' } }, { status: 500 }),
    Response.json({}),
  ]) {
    const { results } = await collectChecks((url, options) =>
      url.includes('firebasestorage.googleapis.com') ? response : stub(url, options));
    assert.equal(results.storage, null);
    assert.ok(Number.isInteger(results.auth));
  }
  const rejected = await collectChecks(async (url, options) => {
    if (url.includes('firebasestorage.')) throw new Error('Offline');
    if (url.includes('firestore.')) return Response.json({ error: { status: 'NOT_FOUND' } }, { status: 404 });
    if (url.includes('identitytoolkit.')) return Response.json({ projectId: '123', authorizedDomains: ['other.example'] });
    if (options.method === 'HEAD') return new Response('HTML fallback');
    return stub(url, options);
  });
  assert.deepEqual(rejected.results, offline);
  const partial = await collectChecks(async (url, options) => {
    if (url.includes('firestore.')) throw new Error('Offline');
    return stub(url, options);
  });
  assert.equal(partial.results.schedules, null);
  assert.ok(Number.isInteger(partial.results.web));
});

test('a single failure requires confirmation, two start an incident and success closes it', () => {
  const rows = [sample(0), failure(1)];
  const status = () => summarize(rows, rows.at(-1).at);
  assert.equal(status().checks[2].state, 'retrying');
  assert.equal(status().incidents.length, 0);
  rows.push(failure(2), failure(3));
  assert.equal(status().checks[2].state, 'down');
  assert.equal(status().incidents[0].recoveredAt, null);
  rows.push(sample(4));
  assert.deepEqual(status().checks[2], { id: 'auth', state: 'up', ms: results.auth, total: 5, passed: 2 });
  assert.deepEqual(status().incidents, [{ id: 'auth', startedAt: failure(1).at, lastFailedAt: failure(3).at, recoveredAt: sample(4).at }]);
});

test('gaps and offline monitor samples cannot confirm failure or recovery', () => {
  assert.equal(summarize([], start), null);
  assert.equal(summarize([sample(0)], start + 30 * day + 1), null);
  const stale = summarize([sample(0)], start + 2 * interval);
  assert.ok(stale.stale && stale.checks.every(check => check.state === 'unknown' && check.ms === null));
  const rows = [failure(0), sample(1, offline), failure(2), failure(6)];
  assert.equal(summarize(rows.slice(0,2), rows[1].at).checks[2].state, 'unknown');
  assert.equal(summarize(rows, rows.at(-1).at).incidents.length, 0);
  rows.push(failure(7), sample(10), sample(300));
  const summary = summarize(rows, rows.at(-1).at);
  assert.equal(summary.incidents[0].recoveredAt, null);
  assert.equal(summary.checks[2].total, 1);
});

test('local history survives restarts, expires after 30 days and rejects damaged data', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'planit-monitor-'));
  t.after(() => rm(dir, { force: true, recursive: true }));
  const file = pathToFileURL(join(dir, 'history.json'));
  assert.deepEqual(await readHistory(file), []);
  await saveCheck(sample(0), file);
  await saveCheck(sample(1), file);
  await saveCheck(sample(1), file);
  assert.deepEqual(await readHistory(file), [sample(0), sample(1)]);
  const later = { at: start + 30 * day + 1, results };
  await saveCheck(later, file);
  assert.deepEqual(await readHistory(file), [sample(1), later]);
  await writeFile(file, '[{"at":12}]');
  await assert.rejects(saveCheck(sample(2), file), /Invalid monitor history/);
});

test('storage counts start with the first real probe and leave older history intact', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'planit-legacy-'));
  t.after(() => rm(dir, { force: true, recursive: true }));
  const file = pathToFileURL(join(dir, 'history.json'));
  const legacy = [sample(0), sample(1, offline)];
  for (const row of legacy) delete row.results.storage;
  await writeFile(file, JSON.stringify(legacy));
  const before = summarize(await readHistory(file), legacy[1].at);
  assert.deepEqual(before.checks.find(item => item.id === 'storage'),
    { id: 'storage', state: 'unknown', ms: null, passed: 0, total: 0 });
  assert.ok(before.checks.every(item => item.state === 'unknown'));
  await saveCheck(sample(2, { storage: null }), file);
  await saveCheck(sample(3, { storage: null }), file);
  await saveCheck(sample(4), file);
  const rows = await readHistory(file);
  assert.deepEqual(rows.slice(0,2), legacy);
  const after = summarize(rows, rows.at(-1).at);
  assert.equal(after.checks[0].passed, 4);
  assert.deepEqual(after.checks.find(item => item.id === 'storage'),
    { id: 'storage', state: 'up', ms: results.storage, passed: 1, total: 3 });
  assert.deepEqual(after.incidents, [{ id: 'storage', startedAt: sample(2).at, lastFailedAt: sample(3).at, recoveredAt: sample(4).at }]);
  const invalid = sample(5);
  delete invalid.results.storage;
  await assert.rejects(saveCheck(invalid, file), /Invalid monitor history/);
});
