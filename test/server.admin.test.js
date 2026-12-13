// Admin home page media: only ADMIN_EMAILS can change slots or upload, uploads are type checked,
// and the catalog serves the chosen media to the home page.
// Run: node --test test/
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let dir, srv, base;
const jar = { admin: '', user: '' };

before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ml-admin-'));
  fs.copyFileSync(path.join(__dirname, '..', 'server.js'), path.join(dir, 'server.js'));
  fs.cpSync(path.join(__dirname, '..', 'public'), path.join(dir, 'public'), { recursive: true, filter: (f) => !f.includes(path.sep + 'media') });
  const port = 3990 + Math.floor(Math.random() * 9);
  base = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port), NODE_ENV: 'production', DATA_DIR: path.join(dir, 'data'), ADMIN_EMAILS: 'boss@example.test' };
  delete env.KIE_API_KEY;
  srv = spawn(process.execPath, ['server.js'], { cwd: dir, env, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, bad) => { srv.stdout.on('data', (d) => String(d).includes('running') && ok()); srv.on('exit', (c) => bad(new Error('server exited ' + c))); });
  for (const [who, email] of [['admin', 'boss@example.test'], ['user', 'user@example.test']]) {
    const r = await fetch(base + '/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'synthetic-pass', agree: true }) });
    assert.equal(r.status, 200);
    jar[who] = r.headers.get('set-cookie').split(';')[0];
  }
});
after(() => { srv && srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); });

const call = (who, method, p, body, raw) => fetch(base + p, { method, headers: { cookie: jar[who] || '', ...(raw ? {} : { 'Content-Type': 'application/json' }) }, body: raw || (body ? JSON.stringify(body) : undefined) });
const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), Buffer.alloc(64)]);

test('non-admins cannot read, upload or change home media', async () => {
  assert.equal((await call('', 'GET', '/api/admin/media')).status, 401);
  assert.equal((await call('user', 'GET', '/api/admin/media')).status, 403);
  assert.equal((await call('user', 'POST', '/api/admin/upload?type=mp4', null, mp4)).status, 403);
  assert.equal((await call('user', 'POST', '/api/admin/slots', { key: 'car.0', val: null })).status, 403);
});

test('uploads are type checked and slots only accept library media', async () => {
  assert.equal((await call('admin', 'POST', '/api/admin/upload?type=mp4', null, Buffer.from('not a video'))).status, 400);
  assert.equal((await call('admin', 'POST', '/api/admin/upload?type=svg', null, mp4)).status, 400);
  assert.equal((await call('admin', 'POST', '/api/admin/slots', { key: '../x', val: null })).status, 400);
  assert.equal((await call('admin', 'POST', '/api/admin/slots', { key: 'car.0', val: 'up:0000000000000000' })).status, 400);
});

test('an admin upload goes live on the home page catalog and can be removed', async () => {
  const up = await (await call('admin', 'POST', '/api/admin/upload?type=mp4&name=clip.mp4', null, mp4)).json();
  assert.match(up.media, /^up:[a-f0-9]{16}$/);
  const set = await call('admin', 'POST', '/api/admin/slots', { key: 'car.0', val: up.media });
  assert.equal(set.status, 200);
  assert.equal((await (await fetch(base + '/api/catalog')).json()).slots['car.0'], up.media);
  const file = await fetch(`${base}/uploads/${up.id}.mp4`);
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('content-type'), 'video/mp4');
  await call('admin', 'POST', `/api/admin/uploads/${up.id}/delete`, {});
  assert.equal((await (await fetch(base + '/api/catalog')).json()).slots['car.0'], undefined);
  assert.equal((await fetch(`${base}/uploads/${up.id}.mp4`)).status, 404);
});
