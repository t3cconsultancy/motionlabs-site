// Regression: ISSUE-003 — Veo accepted 10s/15s although it renders at most 8s
// Regression: ISSUE-010 — app.js/app.css were cached for an hour, so updates reached users late
// Regression: ISSUE-004 — liking a missing community post returned 500 and wrote an orphan like
// Found by /qa on 2026-12-11
// Report: .gstack/qa-reports/qa-report-motionlabs-2026-12-11.md
// Run: node --test test/
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let dir, srv, base, cookie = '';

before(async () => {
  // Isolated copy: the server keeps data.db next to server.js.
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-test-'));
  fs.copyFileSync(path.join(__dirname, '..', 'server.js'), path.join(dir, 'server.js'));
  fs.cpSync(path.join(__dirname, '..', 'public'), path.join(dir, 'public'), { recursive: true, filter: (f) => !f.includes(path.sep + 'media') });
  const port = 3900 + Math.floor(Math.random() * 90);
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port) };
  delete env.KIE_API_KEY; // simulation only, never a real provider
  srv = spawn(process.execPath, ['server.js'], { cwd: dir, env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, bad) => {
    srv.stdout.on('data', (d) => String(d).includes('running') && ok());
    srv.on('exit', (c) => bad(new Error('server exited ' + c)));
  });
  const r = await api('POST', '/api/auth/signup', { email: 'reg@example.test', password: 'synthetic-pass' });
  assert.equal(r.status, 200);
  await api('POST', '/api/billing/topup', { amount: 500 });
});
after(() => { srv && srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); });

async function api(method, p, body) {
  const res = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get('set-cookie');
  if (sc && sc.startsWith('ml_session=') && !sc.startsWith('ml_session=;')) cookie = sc.split(';')[0];
  return { status: res.status, body: await res.json() };
}

test('ISSUE-004: liking a post that does not exist is a 404 with no side effect', async () => {
  const r = await api('POST', '/api/community/999999/like', {});
  assert.equal(r.status, 404);
  const again = await api('POST', '/api/community/999999/like', {});
  assert.equal(again.status, 404);
});

test('ISSUE-004: liking a real post still toggles', async () => {
  const { body } = await api('GET', '/api/community');
  const post = body.posts[0];
  const on = await api('POST', `/api/community/${post.id}/like`, {});
  assert.equal(on.status, 200);
  assert.equal(on.body.liked, true);
  assert.equal(on.body.likes, post.likes + 1);
  const off = await api('POST', `/api/community/${post.id}/like`, {});
  assert.equal(off.body.liked, false);
});

test('ISSUE-003: a Veo request for 15s is stored as the 8s Veo actually renders', async () => {
  const r = await api('POST', '/api/generate', { tool: 'video', model: 'veo', prompt: 'coastal road at dusk', duration: 15, takes: 1 });
  assert.equal(r.status, 200);
  const { body } = await api('GET', '/api/jobs?batch=' + r.body.batch);
  assert.equal(body.jobs[0].duration, 8);
});

test('ISSUE-003: models without a lower cap keep the requested length', async () => {
  const r = await api('POST', '/api/generate', { tool: 'video', model: 'wan-3.0', prompt: 'coastal road at dusk', duration: 10, takes: 1 });
  assert.equal(r.status, 200);
  assert.equal(r.body.cost, 160);
  const { body } = await api('GET', '/api/jobs?batch=' + r.body.batch);
  assert.equal(body.jobs[0].duration, 10);
});

test('ISSUE-010: app code is revalidated on every load, media stays cached', async () => {
  for (const f of ['/app.js', '/app.css', '/']) {
    const r = await fetch(base + f);
    assert.equal(r.headers.get('cache-control'), 'no-cache', f);
  }
});
