// MotionLabs backend: zero dependencies (Node 22+, built-in sqlite).
// Run: node server.js   (PORT env optional, default 3000)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = +process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
// DATA_DIR points at a persistent disk in production (Render mounts one at /var/data).
const DATA_DIR = process.env.DATA_DIR || __dirname;
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'data.db'));
const PROD = process.env.NODE_ENV === 'production';
// Checkout and top ups are placeholders (no payment provider yet). In production they stay off
// unless ALLOW_TEST_BILLING=1, so nobody can grant themselves paid credits for free.
const TEST_BILLING = !PROD || process.env.ALLOW_TEST_BILLING === '1';
const WELCOME = Math.max(0, +(process.env.WELCOME_CREDITS ?? 120));

db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, pass TEXT, plan TEXT DEFAULT 'free', credits INTEGER DEFAULT 120, created INTEGER);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER, created INTEGER);
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, user_id INTEGER, tool TEXT, model TEXT, prompt TEXT, aspect TEXT, duration INTEGER, preset TEXT, cost INTEGER, media TEXT, fail INTEGER DEFAULT 0, refunded INTEGER DEFAULT 0, batch TEXT, meta TEXT, human TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, user_id INTEGER, job_id TEXT, handle TEXT, model TEXT, cat TEXT, media TEXT, title TEXT, likes INTEGER DEFAULT 0, created INTEGER);
CREATE TABLE IF NOT EXISTS likes(user_id INTEGER, post_id INTEGER, PRIMARY KEY(user_id, post_id));
CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, user_id INTEGER, delta INTEGER, reason TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS keys(id INTEGER PRIMARY KEY, user_id INTEGER, label TEXT, hash TEXT, prefix TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY, name TEXT, email TEXT, company TEXT, msg TEXT, created INTEGER);
`);
try { db.exec('ALTER TABLE users ADD COLUMN terms_at INTEGER'); } catch {}
// Home page media chosen in the admin dashboard, and the files admins uploaded.
db.exec(`CREATE TABLE IF NOT EXISTS media_slots(key TEXT PRIMARY KEY, val TEXT, updated INTEGER);
CREATE TABLE IF NOT EXISTS uploads(id TEXT PRIMARY KEY, kind TEXT, name TEXT, bytes INTEGER, created INTEGER);`);
const UPLOADS = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });
// Admins: emails listed in ADMIN_EMAILS (comma separated). Locally, with no list set, every signed in user is an admin.
const ADMINS = String(process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
const isAdmin = (u) => !!u && (ADMINS.length ? ADMINS.includes(String(u.email).toLowerCase()) : !PROD);
const SLOT_KEY = /^(car|fl|ban)\.\d{1,2}$/;
const BUILTIN = () => (fs.existsSync(path.join(__dirname, 'public/media/v')) ? fs.readdirSync(path.join(__dirname, 'public/media/v')) : []).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)).filter((n) => fs.existsSync(path.join(__dirname, 'public/media/p', n + '.jpg')));
const validMedia = (v) => (/^(up|upi):[a-f0-9]{16}$/.test(v) && !!db.prepare('SELECT 1 FROM uploads WHERE id = ?').get(v.split(':')[1])) || (/^\d{2,6}$/.test(v) && BUILTIN().includes(v));
const slotMap = () => Object.fromEntries(db.prepare('SELECT key, val FROM media_slots').all().map((r) => [r.key, r.val]));

// ---------- catalog ----------
const MODELS = [
  // perSec / flat / cost = kie.ai credits at the settings we send (720p, audio on). Sources: kie.ai model pages, Dec 2026,
  // and our own test (Seedance 2.5 720p with audio billed 315 credits for 5s = 63/s).
  { id: 'seedance-2.5', name: 'Seedance 2.5', kind: 'video', max: 15, res: '720p', perSec: 63, tag: 'Best overall' },
  { id: 'kling-4.0', name: 'Kling 4.0', kind: 'video', max: 15, res: '720p', perSec: 28.5, tag: 'Motion' },
  { id: 'veo', name: 'Veo', kind: 'video', max: 8, res: '720p', flat: 30, tag: 'Cinematic + audio' },
  { id: 'wan-3.0', name: 'Wan 3.0', kind: 'video', max: 15, res: '720p', perSec: 16, tag: 'Fast + cheap' },
  { id: 'nano-banana', name: 'Nano Banana', kind: 'image', cost: 4, tag: 'Edits' },
  { id: 'gpt-image', name: 'GPT Image', kind: 'image', cost: 5, tag: 'Text in images' },
  { id: 'elevenlabs', name: 'ElevenLabs', kind: 'audio', cost: 5, tag: 'Voices' }
];
const TOOLS = {
  video: { name: 'Create Video', media: ['50438', '33899', '51295', '44542', '35540', '41859', '9582', '1357', '40369', '33906'] },
  image: { name: 'Create Image', media: ['805', '810', '5565', '4851', '47879', '52152', '20766', '23666'], image: true },
  i2v: { name: 'Image to Video', media: ['44559', '5565', '9582', '35540'] },
  avatar: { name: 'Talking Avatars', perSec: 15, media: ['9101', '4859', '33201'] },
  lipsync: { name: 'Lipsync', perSec: 15, media: ['9101', '2948', '4859'] },
  motion: { name: 'Motion Control', perSec: 25, media: ['50438', '33896', '33899'] },
  upscale: { name: 'Relight + Upscale', perSec: 15, media: ['805', '50641', '21546'] },
  ugc: { name: 'UGC Ads', media: ['50420', '50423', '33201', '50426', '49647', '52152', '4859', '34480'] }
};
const PRESETS = [
  ['fpv-drone', 'FPV Drone', 'camera', '52427', 1], ['low-tracking', 'Low Tracking', 'camera', '35987'], ['crash-zoom', 'Crash Zoom', 'camera', '44556', 1],
  ['bullet-time', 'Bullet Time', 'camera', '51757'], ['tunnel-dive', 'Tunnel Dive', 'camera', '35327'], ['orbit-360', 'Orbit 360', 'camera', '50641'],
  ['neon-glow', 'Neon Glow', 'effects', '50438', 1], ['smoke-reveal', 'Smoke Reveal', 'effects', '33899'], ['light-leak', 'Light Leak', 'effects', '9582'],
  ['whip-pan', 'Whip Pan', 'transitions', '44542'], ['match-cut', 'Match Cut', 'transitions', '4851'], ['morph', 'Morph', 'transitions', '1357'],
  ['film-35mm', '35mm Film', 'styles', '35540'], ['anime', 'Anime', 'styles', '33906'], ['claymation', 'Claymation', 'styles', '810'],
  ['dance-trend', 'Dance Trend', 'trends', '51295', 1], ['get-ready', 'Get Ready With Me', 'trends', '50420'], ['product-spin', 'Product Spin', 'trends', '20766']
].map(([id, name, cat, media, hot]) => ({ id, name, cat, media, hot: !!hot }));
const PLANS = [
  { id: 'free', name: 'Free', month: 0, credits: 120, feats: ['120 credits on sign up', 'Every model, watermark', '720p exports'] },
  { id: 'starter', name: 'Starter', month: 15, credits: 600, feats: ['600 credits every month', 'Every image and video model', '1080p exports', 'Commercial use'] },
  { id: 'creator', name: 'Creator', month: 39, credits: 2000, popular: true, feats: ['2,000 credits every month', 'Every model, priority queue', '4K exports, no watermark', 'Studios and presets', '1 Human Finish included'] },
  { id: 'studio', name: 'Studio', month: 119, credits: 7000, feats: ['7,000 shared credits', 'Team seats and roles', 'API and MCP access', 'Dedicated editor desk'] }
];
const PRICE_NOTE = 'Prices are placeholders until launch pricing is set.';
// Pricing guard. 1 kie.ai credit costs $0.005. Our cheapest credit (Studio, yearly: $83.30 / 7,000) earns $0.0119.
// Charging MARKUP of our credits per kie.ai credit keeps revenue at 2.4x provider cost or more on every plan.
// If a plan or top-up ever sells credits below $0.010 each, raise MARKUP.
const KIE_USD = 0.005, MARKUP = 1;
const TOPUPS = { 200: 4, 500: 10, 1500: 27 }; // credits: USD, all at least $0.018 per credit

// ---------- helpers ----------
const now = () => Date.now();
const id = () => crypto.randomBytes(8).toString('hex');
const hashPass = (p, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex');
const checkPass = (p, stored) => { const [salt, h] = stored.split(':'); return crypto.timingSafeEqual(Buffer.from(h, 'hex'), crypto.scryptSync(p, salt, 32)); };
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const pick = (arr, seed) => arr[parseInt(sha(seed).slice(0, 8), 16) % arr.length];
const ledger = (uid, delta, reason) => {
  db.prepare('UPDATE users SET credits = credits + ? WHERE id = ?').run(delta, uid);
  db.prepare('INSERT INTO ledger(user_id, delta, reason, created) VALUES(?,?,?,?)').run(uid, delta, reason, now());
};
const pubUser = (u) => u && { id: u.id, email: u.email, name: u.name, plan: u.plan, credits: u.credits, created: u.created, admin: isAdmin(u) };

// A job's state is derived from time, so no worker is needed. Swap this for a real
// provider call (store provider job id in meta, poll its status) when API keys exist.
const KEYWORDS = [[/danc|neon|smoke|club|disco/i, ['50438', '33899', '51295']], [/car|drive|road|motor/i, ['35540', '74', '44542', '52427']],
  [/coffee|latte|cafe|pour/i, ['810', '41859']], [/skin|serum|cream|beauty|ugc|unbox|routine|review/i, ['50420', '50423', '33201', '50426', '49647', '52152']],
  [/sky|cloud|sun|landscape|field/i, ['9582', '5565']], [/fashion|outfit|model|studio|hat/i, ['50641', '40369', '23666']], [/run|sneaker|shoe|walk/i, ['4851', '47879', '35987']],
  [/talk|founder|avatar|explain|speak/i, ['9101', '4859', '33201']], [/product|bottle|spin/i, ['20766', '805']]];
const poolFor = (prompt, pool) => { const hit = KEYWORDS.find(([re]) => re.test(prompt || '')); if (!hit) return pool; const both = hit[1].filter((m) => pool.includes(m)); return both.length ? both : hit[1]; };
const QUEUE_MS = 2500, RENDER_MS = 14000;

// ---------- kie.ai provider ----------
// Set KIE_API_KEY to send real generations to kie.ai. Without it, jobs stay simulated.
const KIE_KEY = process.env.KIE_API_KEY || '';
const KIE = 'https://api.kie.ai/api/v1';
const KIE_UP = 'https://kieai.redpandaai.co/api/file-base64-upload';
try { db.exec('ALTER TABLE jobs ADD COLUMN provider TEXT; ALTER TABLE jobs ADD COLUMN task_id TEXT; ALTER TABLE jobs ADD COLUMN pstate TEXT; ALTER TABLE jobs ADD COLUMN perr TEXT;'); } catch {}
const kieCall = async (url, body) => {
  const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + KIE_KEY, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (j.code !== 200) throw new Error(j.msg || 'kie.ai HTTP ' + r.status);
  return j.data;
};
const kieUpload = async (dataUrl) => dataUrl && /^data:/.test(dataUrl) ? (await kieCall(KIE_UP, { base64Data: dataUrl, uploadPath: 'motionlabs' })).downloadUrl : null;
const ar = (a, ok, d) => (ok.includes(a) ? a : d);
// Our model id -> kie.ai task. Returns null when the tool has no real provider yet (stays simulated).
function kieTask(tool, model, prompt, aspect, duration, img) {
  const d = Math.min(15, Math.max(4, duration));
  if (TOOLS[tool].image) {
    if (model === 'gpt-image') return { model: 'gpt-image-2-6/economy-text-to-image', input: { prompt, aspect_ratio: ar(aspect, ['1:1', '16:9', '9:16', '3:2', '2:3', '21:9', '4:3'], 'auto') } };
    return { model: 'nano-banana-2-1', input: { prompt, aspect_ratio: ar(aspect, ['1:1', '3:2', '4:3', '5:4', '16:9', '9:16', '2:3', '3:4', '4:5', '21:9'], 'auto'), ...(img ? { image_input: [img] } : {}) } };
  }
  if (!['video', 'i2v', 'ugc'].includes(tool)) return null;
  if (tool === 'i2v' && !img) return null;
  const vr = ['16:9', '9:16', '1:1', '4:3', '3:4', '21:9'];
  if (model === 'kling-4.0') return { model: 'kling-4.0/reference-to-video', input: { prompt, duration: d, resolution: '720p', aspect_ratio: ar(aspect, vr, 'auto'), image_urls: img ? [img] : [] } };
  if (model === 'wan-3.0') return { model: 'wan/3-0-video', input: { prompt, duration: d, resolution: '720P', aspect_ratio: ar(aspect, vr, 'adaptive'), ...(img ? { first_frame_url: img } : {}) } };
  if (model === 'veo') return { model: 'veo-3-1', input: { prompt, model: 'veo3_lite', aspect_ratio: aspect === '9:16' ? '9:16' : '16:9', ...(img ? { image_urls: [img] } : {}) } };
  return { model: 'bytedance/seedance-2-5', input: { prompt, duration: d, resolution: '720p', aspect_ratio: ar(aspect, vr, 'adaptive'), generate_audio: true, ...(img ? { first_frame_url: img } : {}) } };
}
async function kieSubmit(jid, task, dataUrl) {
  try {
    const img = await kieUpload(dataUrl);
    if (img) { if (task.model.startsWith('nano')) task.input.image_input = [img]; else if (task.model.startsWith('gpt')) {} else if (task.model === 'kling-4.0/reference-to-video' || task.model === 'veo-3-1') task.input.image_urls = [img]; else task.input.first_frame_url = img; }
    const data = await kieCall(KIE + '/jobs/createTask', task);
    db.prepare("UPDATE jobs SET task_id=?, pstate='waiting' WHERE id=?").run(data.taskId, jid);
  } catch (e) { db.prepare("UPDATE jobs SET pstate='fail', perr=? WHERE id=?").run(String(e.message).slice(0, 300), jid); }
}
let polling = false;
async function kiePoll() {
  if (polling) return; polling = true;
  try {
    for (const j of db.prepare("SELECT id, task_id, created, model, tool, duration, cost FROM jobs WHERE provider='kie' AND task_id IS NOT NULL AND pstate NOT IN ('success','fail') LIMIT 25").all()) {
      try {
        const d = await kieCall(KIE + '/jobs/recordInfo?taskId=' + encodeURIComponent(j.task_id));
        if (d.state === 'success') {
          const billed = +d.creditsConsumed || 0, m = MODELS.find((x) => x.id === j.model) || {};
          if (billed) {
            const rate = TOOLS[j.tool].image || m.flat ? billed : billed / billedSecs(j.duration);
            if (rate > learned(j.model)) db.prepare('INSERT INTO rates(model, val) VALUES(?,?) ON CONFLICT(model) DO UPDATE SET val = excluded.val').run(j.model, rate);
            if (billed * MARKUP > j.cost) console.warn(`[pricing] ${j.model} take ${j.id} billed ${billed} kie credits, charged ${j.cost}. Rate raised for next takes.`);
          }
          const url = (JSON.parse(d.resultJson || '{}').resultUrls || [])[0];
          db.prepare('UPDATE jobs SET pstate=?, media=?, perr=NULL WHERE id=?').run(url ? 'success' : 'fail', url || null, j.id);
          if (!url) db.prepare("UPDATE jobs SET perr='No result returned' WHERE id=?").run(j.id);
        } else if (d.state === 'fail') db.prepare("UPDATE jobs SET pstate='fail', perr=? WHERE id=?").run(String(d.failMsg || 'Generation failed').slice(0, 300), j.id);
        else db.prepare('UPDATE jobs SET pstate=? WHERE id=?').run(d.state, j.id);
      } catch (e) { if (now() - j.created > 30 * 60e3) db.prepare("UPDATE jobs SET pstate='fail', perr='Timed out' WHERE id=?").run(j.id); }
    }
  } finally { polling = false; }
}
if (KIE_KEY) setInterval(kiePoll, 4000);

function jobView(j) {
  const age = now() - j.created;
  let status = 'queued', progress = 0;
  if (j.provider === 'kie') {
    const s = j.pstate || 'waiting';
    if (s === 'generating') { status = 'rendering'; progress = Math.min(95, Math.round((age / 120000) * 100)); }
    if (s === 'success') { status = 'done'; progress = 100; }
    if (s === 'fail') { status = 'failed'; progress = 100; }
  } else {
    if (age > QUEUE_MS) { status = 'rendering'; progress = Math.min(99, Math.round(((age - QUEUE_MS) / RENDER_MS) * 100)); }
    if (age > QUEUE_MS + RENDER_MS) { status = j.fail ? 'failed' : 'done'; progress = 100; }
  }
  if (status === 'failed' && !j.refunded) {
    db.prepare('UPDATE jobs SET refunded = 1 WHERE id = ?').run(j.id);
    ledger(j.user_id, j.cost, 'Refund: failed take ' + j.id.slice(0, 6));
    j.refunded = 1;
  }
  const meta = j.meta ? JSON.parse(j.meta) : {};
  return { id: j.id, tool: j.tool, toolName: (TOOLS[j.tool] || {}).name, model: j.model, prompt: j.prompt, aspect: j.aspect, duration: j.duration,
    preset: j.preset, cost: j.cost, status, progress, eta: j.provider === 'kie' ? Math.max(5, Math.ceil((120000 - age) / 1000)) : Math.max(0, Math.ceil((QUEUE_MS + RENDER_MS - age) / 1000)), real: j.provider === 'kie', error: status === 'failed' ? (j.perr || 'Generation failed') : null,
    media: status === 'done' ? j.media : null, image: !!(TOOLS[j.tool] || {}).image, refunded: !!j.refunded, batch: j.batch, meta, human: j.human, created: j.created };
}

// Provider credits per take. Learned rates (the most kie.ai ever billed per second or per take) win over the table.
db.exec('CREATE TABLE IF NOT EXISTS rates(model TEXT PRIMARY KEY, val REAL)');
const learned = (k) => (db.prepare('SELECT val FROM rates WHERE model = ?').get(k) || {}).val || 0;
const billedSecs = (duration) => Math.min(15, Math.max(4, duration)); // kieTask sends the same clamp
function unitCost(tool, model, duration) {
  const m = MODELS.find((x) => x.id === model) || MODELS[0];
  const t = TOOLS[tool] || TOOLS.video;
  if (t.image) return Math.ceil(Math.max(m.kind === 'image' ? m.cost : 5, learned(m.id)) * MARKUP);
  if (t.perSec) return Math.ceil(t.perSec * billedSecs(duration) * MARKUP);
  if (m.kind !== 'video') return Math.ceil(63 * billedSecs(duration) * MARKUP);
  if (m.flat) return Math.ceil(Math.max(m.flat, learned(m.id)) * MARKUP);
  return Math.ceil(Math.max(m.perSec, learned(m.id)) * billedSecs(duration) * MARKUP);
}
const costOf = (tool, model, duration, takes) => unitCost(tool, model, duration) * takes;

// ---------- seed ----------
if (!db.prepare('SELECT COUNT(*) c FROM posts').get().c) {
  const seed = [['33899', 'Kling 4.0', 'nova.frames', 'dance', 'Dancer in violet smoke'], ['810', 'Wan 3.0', 'cafe.lumen', 'product', 'Latte pour, cafe ad'],
    ['51295', 'Seedance 2.5', 'crew.lab', 'dance', 'Street crew at night'], ['33906', 'Seedance 2.5', 'laser.room', 'cinematic', 'Laser room portrait'],
    ['9582', 'Veo', 'sky.notes', 'cinematic', 'Sun through clouds'], ['35540', 'Veo', 'gt.motors', 'product', 'Sports car, golden hour'],
    ['74', 'Veo', 'redline.studio', 'cinematic', 'Red roadster in garage'], ['44542', 'Kling 4.0', 'drive.club', 'fashion', 'Night drive, red glow'],
    ['50641', 'Kling 4.0', 'studio.nine', 'fashion', 'Fashion set, behind the scenes'], ['2948', 'Lipsync', 'mic.check', 'ugc', 'Studio mic check'],
    ['1357', 'Kling 4.0', 'disco.club', 'dance', 'Disco lights'], ['40369', 'Kling 4.0', 'hiphop.hq', 'fashion', 'Bucket hat look'],
    ['50420', 'Seedance 2.5', 'glow.skin', 'ugc', 'Skincare review, ring light'], ['4851', 'Veo', 'run.daily', 'cinematic', 'Morning run'],
    ['47879', 'Wan 3.0', 'stride.co', 'product', 'Sneaker step'], ['23666', 'Seedance 2.5', 'set.life', 'fashion', 'Two friends on set']];
  const st = db.prepare('INSERT INTO posts(user_id, handle, model, cat, media, title, likes, created) VALUES(0,?,?,?,?,?,?,?)');
  seed.forEach(([m, model, h, cat, t], k) => st.run(h, model, cat, m, t, 40 + ((k * 137) % 900), now() - k * 3600e3));
}

// ---------- http ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
// Security headers on every response.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
const SEC = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()', 'Cross-Origin-Opener-Policy': 'same-origin', ...(PROD ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}) };
// Simple per-IP limit for login, sign up and contact (in memory, per instance).
const hits = new Map();
const limited = (req, key, max, ms) => {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const k = key + '|' + ip, t = Date.now(), h = (hits.get(k) || []).filter((x) => t - x < ms);
  h.push(t); hits.set(k, h);
  if (hits.size > 5000) for (const [kk, v] of hits) if (!v.some((x) => t - x < ms)) hits.delete(kk);
  return h.length > max;
};
const send = (res, code, body, headers = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...headers }); res.end(JSON.stringify(body)); };
const cookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((c) => c.trim().split('=').map(decodeURIComponent)));
const readBody = (req) => new Promise((ok) => { let d = ''; req.on('data', (c) => { d += c; if (d.length > 15e6) req.destroy(); }); req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch { ok({}); } }); });

function authUser(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ml_')) {
    const k = db.prepare('SELECT * FROM keys WHERE hash = ?').get(sha(auth.slice(7)));
    return k ? db.prepare('SELECT * FROM users WHERE id = ?').get(k.user_id) : null;
  }
  const t = cookies(req).ml_session;
  if (!t) return null;
  const s = db.prepare('SELECT * FROM sessions WHERE token = ?').get(sha(t));
  return s ? db.prepare('SELECT * FROM users WHERE id = ?').get(s.user_id) : null;
}
function startSession(res, uid) {
  const t = crypto.randomBytes(24).toString('hex');
  db.prepare('INSERT INTO sessions(token, user_id, created) VALUES(?,?,?)').run(sha(t), uid, now());
  return { 'Set-Cookie': `ml_session=${t}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${PROD ? '; Secure' : ''}` };
}

function createJobs(u, b) {
  const tool = TOOLS[b.tool] ? b.tool : 'video';
  const takes = Math.min(4, Math.max(1, +b.takes || 1));
  const model = b.model || (TOOLS[tool].image ? 'nano-banana' : 'seedance-2.5');
  if (!MODELS.some((m) => m.id === model)) return { error: 'Unknown model. Pick one from the list.', code: 400 };
  const cap = (MODELS.find((m) => m.id === model && m.kind === 'video') || {}).max || 15;
  const duration = Math.min(cap, Math.max(3, +b.duration || 5));
  const prompt = String(b.prompt || '').slice(0, 2000).trim();
  if (!prompt && !['upscale', 'lipsync', 'motion', 'i2v'].includes(tool)) return { error: 'Write a prompt first.', code: 400 };
  const cost = costOf(tool, model, duration, takes);
  if (u.credits < cost) return { error: `This needs ${cost} credits and you have ${u.credits}. Top up, use fewer takes, or pick a cheaper model.`, code: 402, need: cost };
  ledger(u.id, -cost, `${TOOLS[tool].name} x${takes}`);
  const batch = id();
  const per = Math.round(cost / takes);
  const out = [];
  for (let k = 0; k < takes; k++) {
    const jid = id();
    const pool = TOOLS[tool].image ? TOOLS[tool].media : poolFor(prompt, TOOLS[tool].media);
    const media = b.forceMedia ? b.forceMedia[k % b.forceMedia.length] : pick(pool, jid);
    const fd = (b.meta || {}).fileData;
    const task = KIE_KEY && (prompt || fd) ? kieTask(tool, model, prompt || 'Bring this image to life with natural, smooth motion.', b.aspect || '9:16', duration, fd ? 'pending' : null) : null;
    const fail = !task && Math.random() < 0.06 ? 1 : 0;
    const meta = { ...((b.metaFor && b.metaFor(k)) || b.meta || {}) }; delete meta.fileData;
    db.prepare('INSERT INTO jobs(id,user_id,tool,model,prompt,aspect,duration,preset,cost,media,fail,batch,meta,created,provider,pstate) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .run(jid, u.id, tool, model, prompt || TOOLS[tool].name, b.aspect || '9:16', duration, b.preset || null, per, task ? null : media, fail, batch, JSON.stringify(meta), now() + (task ? 0 : k * 900), task ? 'kie' : null, task ? 'submitting' : null);
    if (task) kieSubmit(jid, task, fd);
    out.push(jid);
  }
  return { batch, ids: out, cost };
}

const routes = {
  'GET /api/catalog': () => [200, { slots: slotMap(), models: MODELS, tools: Object.entries(TOOLS).map(([k, v]) => ({ id: k, name: v.name })), presets: PRESETS, plans: PLANS, priceNote: PRICE_NOTE,
    prices: Object.fromEntries(MODELS.map((m) => [m.id, unitCost(m.kind === 'image' ? 'image' : 'video', m.id, 5)])), toolPerSec: Object.fromEntries(Object.entries(TOOLS).filter(([, v]) => v.perSec).map(([k, v]) => [k, v.perSec])),
    rates: Object.fromEntries(MODELS.map((m) => [m.id, Math.max(m.perSec || m.flat || m.cost, learned(m.id))])), markup: MARKUP, topups: TOPUPS }],
  'GET /api/me': (u) => [200, { user: pubUser(u), provider: KIE_KEY ? 'kie' : 'simulated', billing: TEST_BILLING }],
  'POST /api/auth/signup': async (u, b, req, res) => {
    if (limited(req, 'signup', 10, 3600e3)) return [429, { error: 'Too many sign ups from this network. Try again later.' }];
    const email = String(b.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return [400, { error: 'Enter a valid email.' }];
    if (String(b.password || '').length < 8) return [400, { error: 'Use at least 8 characters for your password.' }];
    if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) return [409, { error: 'That email already has an account. Log in instead.' }];
    const r = db.prepare('INSERT INTO users(email, name, pass, credits, created, terms_at) VALUES(?,?,?,?,?,?)').run(email, String(b.name || email.split('@')[0]).slice(0, 60), hashPass(b.password), WELCOME, now(), b.agree ? now() : null);
    if (WELCOME) db.prepare('INSERT INTO ledger(user_id, delta, reason, created) VALUES(?,?,?,?)').run(r.lastInsertRowid, WELCOME, 'Welcome credits', now());
    const u2 = db.prepare('SELECT * FROM users WHERE id = ?').get(r.lastInsertRowid);
    return [200, { user: pubUser(u2) }, startSession(res, u2.id)];
  },
  'POST /api/auth/login': async (u, b, req, res) => {
    if (limited(req, 'login', 20, 900e3)) return [429, { error: 'Too many attempts. Wait 15 minutes and try again.' }];
    const x = db.prepare('SELECT * FROM users WHERE email = ?').get(String(b.email || '').trim().toLowerCase());
    if (!x || !checkPass(String(b.password || ''), x.pass)) return [401, { error: 'Email or password is wrong.' }];
    return [200, { user: pubUser(x) }, startSession(res, x.id)];
  },
  'POST /api/auth/logout': (u, b, req) => { const t = cookies(req).ml_session; if (t) db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(t)); return [200, { ok: true }, { 'Set-Cookie': `ml_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${PROD ? '; Secure' : ''}` }]; },
  // Privacy: a user can delete their account and everything tied to it.
  'POST /api/me/delete': (u, b) => {
    if (!checkPass(String(b.password || ''), u.pass)) return [403, { error: 'Enter your password to confirm.' }];
    const mine = db.prepare('SELECT id FROM posts WHERE user_id = ?').all(u.id).map((r) => r.id);
    for (const pid of mine) db.prepare('DELETE FROM likes WHERE post_id = ?').run(pid);
    for (const t of ['sessions', 'jobs', 'posts', 'likes', 'ledger', 'keys']) db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(u.id);
    db.prepare('DELETE FROM users WHERE id = ?').run(u.id);
    return [200, { ok: true }, { 'Set-Cookie': `ml_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${PROD ? '; Secure' : ''}` }];
  },
  'PATCH /api/me': (u, b) => { if (b.name) db.prepare('UPDATE users SET name = ? WHERE id = ?').run(String(b.name).slice(0, 60), u.id); return [200, { user: pubUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)) }]; },
  'GET /api/ledger': (u) => [200, { rows: db.prepare('SELECT delta, reason, created FROM ledger WHERE user_id = ? ORDER BY id DESC LIMIT 50').all(u.id) }],
  'POST /api/quote': (u, b) => [200, { cost: costOf(b.tool, b.model, +b.duration || 5, +b.takes || 1) }],
  'POST /api/generate': (u, b) => { const r = createJobs(u, b); return r.error ? [r.code, r] : [200, r]; },
  'GET /api/jobs': (u, b, req, res, q) => {
    let rows = db.prepare('SELECT * FROM jobs WHERE user_id = ? ORDER BY created DESC LIMIT 200').all(u.id).map(jobView);
    if (q.get('tool')) rows = rows.filter((j) => j.tool === q.get('tool'));
    if (q.get('batch')) rows = rows.filter((j) => j.batch === q.get('batch'));
    return [200, { jobs: rows }];
  },
  'DELETE /api/jobs/:id': (u, b, req, res, q, p) => { if (!db.prepare('DELETE FROM jobs WHERE id = ? AND user_id = ?').run(p.id, u.id).changes) return [404, { error: 'That take is gone.' }]; return [200, { ok: true }]; },
  'POST /api/jobs/:id/publish': (u, b, req, res, q, p) => {
    const j = db.prepare('SELECT * FROM jobs WHERE id = ? AND user_id = ?').get(p.id, u.id);
    if (!j || jobView(j).status !== 'done') return [400, { error: 'Only finished takes can be shared.' }];
    if (db.prepare('SELECT id FROM posts WHERE job_id = ?').get(j.id)) return [409, { error: 'Already shared.' }];
    const m = MODELS.find((x) => x.id === j.model);
    db.prepare('INSERT INTO posts(user_id, job_id, handle, model, cat, media, title, created) VALUES(?,?,?,?,?,?,?,?)').run(u.id, j.id, u.name, m ? m.name : j.model, b.cat || 'video', j.media, j.prompt.slice(0, 80), now());
    return [200, { ok: true }];
  },
  'POST /api/jobs/:id/human-finish': (u, b, req, res, q, p) => {
    const j = db.prepare('SELECT * FROM jobs WHERE id = ? AND user_id = ?').get(p.id, u.id);
    if (!j) return [404, { error: 'Take not found.' }];
    if (j.human) return [409, { error: 'Already with an editor.' }];
    const free = u.plan === 'creator' && !db.prepare("SELECT id FROM jobs WHERE user_id = ? AND human IS NOT NULL").get(u.id);
    if (!free) { if (u.credits < 150) return [402, { error: 'Human Finish costs 150 credits.' }]; ledger(u.id, -150, 'Human Finish'); }
    db.prepare("UPDATE jobs SET human = 'queued' WHERE id = ?").run(j.id);
    return [200, { ok: true, free }];
  },
  'POST /api/ads': (u, b) => {
    let url; try { url = new URL(/^https?:/.test(b.url) ? b.url : 'https://' + b.url); } catch { return [400, { error: 'Paste a product link, like yourstore.com/products/serum.' }]; }
    const slug = url.pathname.split('/').filter(Boolean).pop() || url.hostname.split('.')[0];
    const product = slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const hooks = [['UGC review', `"I was so skeptical about ${product}."`], ['Demo', 'Three drops, ten seconds.'], ['Routine', 'My 10pm routine, start to finish'], ['POV', `POV: you finally found ${product}`],
      ['Before / after', 'Week one vs week four'], ['Testimonial', '"Week two. Look at this."'], ['Unboxing', 'Unboxing it, day one'], ['BTS', 'How we shot this in 1 prompt'],
      ['Street interview', '"Have you heard of this?"'], ['Founder story', 'Why we made it'], ['Problem / fix', 'If this is you, watch this'], ['Product demo', 'Everything it does in 15s']];
    const n = Math.min(12, Math.max(4, +b.count || 12));
    const per = costOf('ugc', 'seedance-2.5', 5, 1), total = per * n;
    if (u.credits < total) return [402, { error: `An ad set of ${n} needs ${total} credits and you have ${u.credits}.`, need: total }];
    ledger(u.id, -total, `Ads Studio: ${n} ads for ${product}`);
    const batch = id(), ids = [];
    for (let k = 0; k < n; k++) {
      const jid = id(); ids.push(jid);
      const aspect = k % 4 === 3 ? '1:1' : '9:16';
      const task = KIE_KEY ? kieTask('ugc', 'seedance-2.5', `${hooks[k][0]} style UGC video ad for ${product}. Opening line: ${hooks[k][1]} Real person filmed on a phone, handheld, natural light, authentic social media look, product clearly visible.`, aspect, 5, null) : null;
      db.prepare('INSERT INTO jobs(id,user_id,tool,model,prompt,aspect,duration,cost,media,fail,batch,meta,created,provider,pstate) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .run(jid, u.id, 'ugc', 'seedance-2.5', `${hooks[k][0]} ad for ${product}`, aspect, 5, per, task ? null : TOOLS.ugc.media[k % TOOLS.ugc.media.length], 0, batch,
          JSON.stringify({ fmt: hooks[k][0], hook: hooks[k][1], product, url: url.href }), now() + (task ? 0 : k * 700), task ? 'kie' : null, task ? 'submitting' : null);
      if (task) kieSubmit(jid, task);
    }
    return [200, { batch, ids, product }];
  },
  'GET /api/community': (u, b, req, res, q) => {
    const cat = q.get('cat'); const sort = q.get('sort') === 'new' ? 'created DESC' : 'likes DESC';
    const rows = (cat && cat !== 'all' ? db.prepare(`SELECT * FROM posts WHERE cat = ? ORDER BY ${sort} LIMIT 60`).all(cat) : db.prepare(`SELECT * FROM posts ORDER BY ${sort} LIMIT 60`).all());
    const liked = u ? new Set(db.prepare('SELECT post_id FROM likes WHERE user_id = ?').all(u.id).map((r) => r.post_id)) : new Set();
    return [200, { posts: rows.map((p) => ({ ...p, liked: liked.has(p.id) })) }];
  },
  'POST /api/community/:id/like': (u, b, req, res, q, p) => {
    if (!db.prepare('SELECT id FROM posts WHERE id = ?').get(+p.id)) return [404, { error: 'That post is gone.' }];
    const had = db.prepare('SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?').get(u.id, +p.id);
    if (had) { db.prepare('DELETE FROM likes WHERE user_id = ? AND post_id = ?').run(u.id, +p.id); db.prepare('UPDATE posts SET likes = likes - 1 WHERE id = ?').run(+p.id); }
    else { db.prepare('INSERT INTO likes VALUES(?,?)').run(u.id, +p.id); db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(+p.id); }
    return [200, { liked: !had, likes: db.prepare('SELECT likes FROM posts WHERE id = ?').get(+p.id).likes }];
  },
  'POST /api/billing/checkout': (u, b) => {
    if (!TEST_BILLING) return [503, { error: 'Online checkout opens soon. Contact sales to upgrade today.' }];
    // Placeholder checkout: swap for a payment provider session when keys exist.
    const plan = PLANS.find((x) => x.id === b.plan);
    if (!plan || plan.id === 'free') return [400, { error: 'Pick a paid plan.' }];
    db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(plan.id, u.id);
    ledger(u.id, plan.credits, `${plan.name} plan${b.yearly ? ' (yearly)' : ''}`);
    return [200, { user: pubUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)) }];
  },
  'POST /api/billing/topup': (u, b) => { if (!TEST_BILLING) return [503, { error: 'Top ups open soon. Contact sales for more credits.' }]; const n = TOPUPS[+b.amount] ? +b.amount : 200; ledger(u.id, n, `Top up ${n} credits`); return [200, { user: pubUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id)) }]; },
  'GET /api/keys': (u) => [200, { keys: db.prepare('SELECT id, label, prefix, created FROM keys WHERE user_id = ? ORDER BY id DESC').all(u.id) }],
  'POST /api/keys': (u, b) => {
    if (u.plan !== 'studio' && u.plan !== 'creator') return [403, { error: 'API keys come with Creator and Studio plans.' }];
    const raw = 'ml_' + crypto.randomBytes(20).toString('hex');
    db.prepare('INSERT INTO keys(user_id, label, hash, prefix, created) VALUES(?,?,?,?,?)').run(u.id, String(b.label || 'Default').slice(0, 40), sha(raw), raw.slice(0, 10), now());
    return [200, { key: raw }];
  },
  'DELETE /api/keys/:id': (u, b, req, res, q, p) => { db.prepare('DELETE FROM keys WHERE id = ? AND user_id = ?').run(+p.id, u.id); return [200, { ok: true }]; },
  'POST /api/contact': (u, b, req) => {
    if (limited(req, 'contact', 5, 3600e3)) return [429, { error: 'Too many messages. Try again later.' }];
    if (!b.email || !b.name) return [400, { error: 'Add your name and work email.' }];
    db.prepare('INSERT INTO leads(name, email, company, msg, created) VALUES(?,?,?,?,?)').run(String(b.name).slice(0, 80), String(b.email).slice(0, 120), String(b.company || '').slice(0, 80), String(b.msg || '').slice(0, 2000), now());
    return [200, { ok: true }];
  },
  // Public API (Bearer ml_... key). MCP servers call the same endpoints.
  'POST /v1/generations': (u, b) => { const r = createJobs(u, b); return r.error ? [r.code, r] : [200, r]; },
  'GET /v1/generations/:id': (u, b, req, res, q, p) => { const j = db.prepare('SELECT * FROM jobs WHERE id = ? AND user_id = ?').get(p.id, u.id); return j ? [200, jobView(j)] : [404, { error: 'Not found' }]; }
};
Object.assign(routes, {
  'GET /api/admin/media': (u) => {
    if (!isAdmin(u)) return [403, { error: 'Admins only.' }];
    return [200, { builtin: BUILTIN(), uploads: db.prepare('SELECT id, kind, name, bytes, created FROM uploads ORDER BY created DESC').all() }];
  },
  'POST /api/admin/slots': (u, b) => {
    if (!isAdmin(u)) return [403, { error: 'Admins only.' }];
    const key = String(b.key || '');
    if (!SLOT_KEY.test(key)) return [400, { error: 'Unknown spot on the home page.' }];
    if (b.val == null || b.val === '') db.prepare('DELETE FROM media_slots WHERE key = ?').run(key);
    else if (!validMedia(String(b.val))) return [400, { error: 'That media file is not in the library.' }];
    else db.prepare('INSERT INTO media_slots(key, val, updated) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET val = excluded.val, updated = excluded.updated').run(key, String(b.val), now());
    return [200, { slots: slotMap() }];
  },
  'POST /api/admin/uploads/:id/delete': (u, b, req, res, q, p) => {
    if (!isAdmin(u)) return [403, { error: 'Admins only.' }];
    const row = /^[a-f0-9]{16}$/.test(p.id) && db.prepare('SELECT * FROM uploads WHERE id = ?').get(p.id);
    if (!row) return [404, { error: 'Not found' }];
    for (const ext of ['mp4', 'jpg']) fs.rmSync(path.join(UPLOADS, `${row.id}.${ext}`), { force: true });
    db.prepare('DELETE FROM uploads WHERE id = ?').run(row.id);
    db.prepare("DELETE FROM media_slots WHERE val IN (?, ?)").run('up:' + row.id, 'upi:' + row.id);
    return [200, { slots: slotMap() }];
  }
});
// Raw file upload for admins: POST /api/admin/upload?type=mp4|jpg[&id=<id of the video this poster belongs to>]
async function adminUpload(req, res, url) {
  const u = authUser(req);
  if (!isAdmin(u)) return send(res, 403, { error: 'Admins only.' });
  const type = url.searchParams.get('type');
  if (!['mp4', 'jpg'].includes(type)) return send(res, 400, { error: 'Upload an MP4 video or a JPG image.' });
  const max = type === 'mp4' ? 80e6 : 8e6;
  let fid = url.searchParams.get('id');
  if (fid && !(type === 'jpg' && /^[a-f0-9]{16}$/.test(fid) && db.prepare("SELECT 1 FROM uploads WHERE id = ? AND kind = 'video'").get(fid))) return send(res, 400, { error: 'Unknown video for this poster.' });
  fid = fid || crypto.randomBytes(8).toString('hex');
  const chunks = []; let size = 0, over = false;
  for await (const c of req) { size += c.length; if (size > max) { over = true; break; } chunks.push(c); }
  if (over) { req.destroy(); return send(res, 413, { error: type === 'mp4' ? 'Videos can be up to 80 MB.' : 'Images can be up to 8 MB.' }); }
  const buf = Buffer.concat(chunks);
  const ok = type === 'mp4' ? buf.slice(4, 8).toString('latin1') === 'ftyp' : buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (!ok) return send(res, 400, { error: type === 'mp4' ? 'That file is not an MP4 video.' : 'That file is not a JPG image.' });
  fs.writeFileSync(path.join(UPLOADS, `${fid}.${type}`), buf);
  const name = String(url.searchParams.get('name') || '').slice(0, 120);
  if (type === 'mp4') db.prepare("INSERT INTO uploads(id, kind, name, bytes, created) VALUES(?, 'video', ?, ?, ?)").run(fid, name, buf.length, now());
  else if (!url.searchParams.get('id')) db.prepare("INSERT INTO uploads(id, kind, name, bytes, created) VALUES(?, 'image', ?, ?, ?)").run(fid, name, buf.length, now());
  return send(res, 200, { id: fid, media: (type === 'mp4' || url.searchParams.get('id') ? 'up:' : 'upi:') + fid });
}
const OPEN = new Set(['GET /api/catalog', 'GET /api/me', 'POST /api/auth/signup', 'POST /api/auth/login', 'POST /api/auth/logout', 'GET /api/community', 'POST /api/contact']);
const compiled = Object.entries(routes).map(([k, fn]) => {
  const [method, pat] = k.split(' ');
  const keys = [];
  const re = new RegExp('^' + pat.replace(/:(\w+)/g, (m, n) => { keys.push(n); return '([^/]+)'; }) + '$');
  return { k, method, re, keys, fn };
});

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  for (const [k, v] of Object.entries(SEC)) res.setHeader(k, v);
  if (p === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (p === '/api/admin/upload' && req.method === 'POST') return adminUpload(req, res, url);
  if (p.startsWith('/api/') || p.startsWith('/v1/')) {
    for (const r of compiled) {
      const m = req.method === r.method && p.match(r.re);
      if (!m) continue;
      const u = authUser(req);
      if (!u && !OPEN.has(r.k)) return send(res, 401, { error: 'Log in to continue.' });
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      const body = ['POST', 'PATCH', 'PUT'].includes(req.method) ? await readBody(req) : {};
      try {
        const [code, out, headers] = await r.fn(u, body, req, res, url.searchParams, params);
        return send(res, code, out, headers);
      } catch (e) { console.error(e); return send(res, 500, { error: 'Something broke on our side. Try again.' }); }
    }
    return send(res, 404, { error: 'No such endpoint.' });
  }
  let f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : p));
  if (/^\/uploads\/[a-f0-9]{16}\.(mp4|jpg)$/.test(p)) { f = path.join(UPLOADS, p.slice(9)); if (!fs.existsSync(f)) return send(res, 404, { error: 'Not found' }); }
  else if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(PUB, 'index.html');
  const ext = path.extname(f);
  const st = fs.statSync(f);
  if (ext === '.mp4' && req.headers.range) {
    const [a, z] = req.headers.range.replace('bytes=', '').split('-');
    const start = +a, end = z ? +z : st.size - 1;
    res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': 'video/mp4' });
    return fs.createReadStream(f, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': ['.html', '.js', '.css'].includes(ext) ? 'no-cache' : 'max-age=3600' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log('MotionLabs running on http://localhost:' + PORT));
