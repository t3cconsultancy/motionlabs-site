// Regression: ISSUE-009 — unknown model ids were accepted and priced as Seedance
// Regression: ISSUE-009 — deleting another user's job returned ok:true
// Found by /qa on 2026-12-11
// Report: .gstack/qa-reports/qa-report-motionlabs-2026-12-11.md
// Run: node --test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let dir, srv, base;
const jar = { a: '', b: '' };

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-test-'));
  fs.copyFileSync(path.join(__dirname, '..', 'server.js'), path.join(dir, 'server.js'));
  fs.cpSync(path.join(__dirname, '..', 'public'), path.join(dir, 'public'), { recursive: true, filter: (f) => !f.includes(path.sep + 'media') });
  const port = 3800 + Math.floor(Math.random() * 90);
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port) };
  delete env.KIE_API_KEY; // simulation only, never a real provider
  srv = spawn(process.execPath, ['server.js'], { cwd: dir, env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, bad) => {
    srv.stdout.on('data', (d) => String(d).includes('running') && ok());
    srv.on('exit', (c) => bad(new Error('server exited ' + c)));
  });
  for (const who of ['a', 'b']) {
    const r = await api(who, 'POST', '/api/auth/signup', { email: `reg2-${who}@example.test`, password: 'synthetic-pass' });
    assert.equal(r.status, 200);
  }
});
after(() => { srv && srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); });

async function api(who, method, p, body) {
  const res = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', cookie: jar[who] }, body: body ? JSON.stringify(body) : undefined });
  const sc = res.headers.get('set-cookie');
  if (sc && sc.startsWith('ml_session=') && !sc.startsWith('ml_session=;')) jar[who] = sc.split(';')[0];
  return { status: res.status, body: await res.json() };
}

test('ISSUE-009: an unknown model id is rejected with 400 and no charge', async () => {
  const before = (await api('a', 'GET', '/api/me')).body.user.credits;
  const r = await api('a', 'POST', '/api/generate', { tool: 'video', model: 'made-up-model', prompt: 'coastal road', duration: 5, takes: 1 });
  assert.equal(r.status, 400);
  assert.equal((await api('a', 'GET', '/api/me')).body.user.credits, before);
});

test('ISSUE-009: deleting another user\'s job is a 404 and the job survives', async () => {
  const r = await api('a', 'POST', '/api/generate', { tool: 'image', model: 'nano-banana', prompt: 'serum on stone', takes: 1 });
  assert.equal(r.status, 200);
  const { body } = await api('a', 'GET', '/api/jobs?batch=' + r.body.batch);
  const jobId = body.jobs[0].id;
  const del = await api('b', 'DELETE', '/api/jobs/' + jobId);
  assert.equal(del.status, 404);
  const still = await api('a', 'GET', '/api/jobs?batch=' + r.body.batch);
  assert.equal(still.body.jobs.length, 1);
  const own = await api('a', 'DELETE', '/api/jobs/' + jobId);
  assert.equal(own.status, 200);
});
