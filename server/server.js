// SPES Hub Server — serves the web app and a Supabase-backed JSON API under /api.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const {
  sb, sbAuth, emailFor, sha, hashSecret, verifySecret,
  nowInTz, photoUrl, extractStoragePath, uploadDataUrl, seedDemo
} = require('./supabase');
const mailer = require('./mailer');
const { buildOrganizedBackup } = require('./backupBuilder');
const { buildJournalDocx } = require('./journalDocx');
const gameBank = require('./gameBank');
let webpush = null;
let VAPID_PUBLIC_KEY = (process.env.VAPID_PUBLIC_KEY || '').trim();
let VAPID_PRIVATE_KEY = (process.env.VAPID_PRIVATE_KEY || '').trim();
let _vapidReady = false;
try {
  webpush = require('web-push');
  if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails('mailto:speshub-notifications@davaooriental.gov.ph', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    _vapidReady = true;
  }
} catch {}

async function ensureVapidReady() {
  if (_vapidReady && webpush && VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) return true;
  if (!webpush) return false;
  try {
    const { data } = await sb.from('app_secrets').select('key, value').in('key', ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY']);
    if (data && data.length) {
      for (const r of data) {
        if (r.key === 'VAPID_PUBLIC_KEY' && r.value) VAPID_PUBLIC_KEY = String(r.value).trim();
        if (r.key === 'VAPID_PRIVATE_KEY' && r.value) VAPID_PRIVATE_KEY = String(r.value).trim();
      }
      if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
        webpush.setVapidDetails('mailto:speshub-notifications@davaooriental.gov.ph', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
        _vapidReady = true;
        return true;
      }
    }
  } catch {}
  return false;
}
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://ljilybiftodjlicnrxta.supabase.co';

const ROOT = path.join(__dirname, '..');
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const SECURE = process.env.SECURE_COOKIES === '1' || process.env.RENDER === 'true' || process.env.VERCEL === '1';
const WEEK_SEC = 7 * 24 * 3600;

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const cleanEmail = v => {
  const e = str(v, 120).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : '';
};
const appOrigin = req => {
  const proto = String((req && req.headers && req.headers['x-forwarded-proto']) || (SECURE ? 'https' : 'http')).split(',')[0].trim();
  const host = (req && req.headers && req.headers.host) || 'spes-hub.vercel.app';
  return `${proto}://${host}`;
};
const fail = (status, msg) => { throw { status, msg }; };

const SLOTS = {
  AM_IN:  { label: 'Morning Time-In',    open: 360,  close: 720,  lateAfter: 449  }, // opens 6:00 AM; on-time before 7:30 AM, 7:30 AM+ late (-2 pts/min)
  AM_OUT: { label: 'Morning Time-Out',   open: 720,  close: 1440, lateAfter: 749  }, // opens 12:00 PM; 12:30 PM+ late (-2 pts/min)
  PM_IN:  { label: 'Afternoon Time-In',  open: 750,  close: 1020, lateAfter: 780  }, // opens 12:30 PM; 1:01 PM+ late (-2 pts/min)
  PM_OUT: { label: 'Afternoon Time-Out', open: 1020, close: 1440, lateAfter: null }  // opens 5:00 PM onwards
};

function clockLabel(mins) {
  const h = Math.floor(mins / 60);
  return `${h % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
function isRestDay(dateStr) { const d = new Date(dateStr + 'T00:00:00').getDay(); return d === 0 || d === 6; }
function isWorkFromHome() { return false; } // Standard 5-day on-site workweek (Mon–Fri, no WFH)
async function holidayOn(dateStr) {
  const { data } = await sb.from('events').select('id, title, date, type').eq('date', dateStr).ilike('type', 'holiday').limit(1).maybeSingle();
  return data || null;
}

// ---- row mappers (Postgres snake_case -> front-end camelCase) ----
const mapProfile = p => ({
  id: p.id,
  spesId: p.spes_id || null,
  name: p.name,
  gender: p.gender || null,
  username: p.username,
  email: p.email || null,
  role: p.role,
  batch: p.batch_code || null,
  status: p.status,
  startDate: p.start_date || null,
  avatar: photoUrl(p.avatar_path),
  avBorder: p.av_border || null,
  note: p.note || null,
  settings: p.settings || {},
  pis: p.pis || null,
  seen: p.seen || p.created_at
});

const mapBatch = b => ({ id: b.id, code: b.code, name: b.name, year: b.year, start: b.start_date });
const mapAttendance = a => ({
  id: a.id, userId: a.user_id, slot: a.slot, date: a.date,
  photo: photoUrl(a.photo_path), submittedAt: a.submitted_at,
  onTime: a.on_time, lateMinutes: a.late_minutes || 0, pointsDeducted: a.points_deducted || 0,
  status: a.status, reviewedBy: a.reviewed_by, reviewedAt: a.reviewed_at
});
const mapManual = m => ({ userId: m.user_id, date: m.date, period: m.period || 'FULL', by: m.marked_by, at: m.marked_at });
const mapExcuse = e => ({
  id: e.id, userId: e.user_id, date: e.date, category: e.category, reason: e.reason,
  photo: photoUrl(e.photo_path), status: e.status, makeupGranted: !!e.makeup_granted,
  reviewedBy: e.reviewed_by, reviewedAt: e.reviewed_at, createdAt: e.created_at
});
const mapJournal = (j, isAdmin = false) => ({
  id: `${j.user_id}_${j.day}`, userId: j.user_id, day: j.day, date: j.date,
  text: j.text, event: j.event, photos: (j.photos || []).map(photoUrl),
  status: j.status, updatedAt: j.updated_at,
  ...(isAdmin ? { pointsAwarded: j.points_awarded || 0, awardedBy: j.awarded_by || null, awardedAt: j.awarded_at || null } : {})
});
const mapEvent = e => ({ id: e.id, title: e.title, date: e.date, type: e.type });
const mapAnn = a => ({ id: a.id, title: a.title, body: a.body, target: a.target, ts: a.created_at });
const mapNotif = n => ({ id: n.id, to: n.target, text: n.text, kind: n.kind, ts: n.created_at });
const mapActivity = a => ({ uid: a.user_id, text: a.text, ts: a.created_at });
const mapFeedback = f => ({ id: f.id, userId: f.user_id, name: f.name, text: f.text, rating: f.rating, ts: f.created_at });
const mapBug = b => ({
  id: b.id, userId: b.user_id, name: b.name, batch: b.batch_code || null,
  page: b.page, description: b.description, screenshot: photoUrl(b.screenshot_path),
  status: b.status || 'open', resolvedBy: b.resolved_by || null, resolvedAt: b.resolved_at || null, ts: b.created_at
});
const AUDIO_PATH_RE = /\.(webm|ogg|m4a|mp4|mp3|wav)$/i;
const mapMessage = m => {
  const isAudio = !!(m.image_path && AUDIO_PATH_RE.test(m.image_path));
  return {
    id: m.id, batch: m.batch_code, from: m.sender_id, to: m.receiver_id,
    body: m.unsent ? '' : (m.body || ''),
    image: (m.unsent || isAudio) ? null : photoUrl(m.image_path),
    audio: (m.unsent || !isAudio) ? null : photoUrl(m.image_path),
    unsent: !!m.unsent,
    editedAt: m.edited_at || null, reactions: m.reactions || {},
    readAt: m.read_at, ts: m.created_at
  };
};
const mapEnrollment = e => ({
  id: e.id, userId: e.user_id, batch: e.batch_code, spesId: e.spes_id || null,
  year: e.year, status: e.status, requestedAt: e.requested_at,
  approvedAt: e.approved_at || null, approvedBy: e.approved_by || null
});

async function sendPushToUsers(userIds, payload) {
  if (!(await ensureVapidReady()) || !Array.isArray(userIds) || !userIds.length) return;
  try {
    const uniq = [...new Set(userIds.filter(Boolean))];
    const { data: rows } = await sb.from('profiles').select('id, settings').in('id', uniq);
    if (!rows || !rows.length) return;
    const msgJson = JSON.stringify(payload);
    await Promise.all(rows.map(async row => {
      const subs = row && row.settings && Array.isArray(row.settings.pushSubs) ? row.settings.pushSubs : [];
      if (!subs.length) return;
      const dead = new Set();
      await Promise.all(subs.map(async sub => {
        if (!sub || !sub.endpoint || !sub.keys) return;
        try {
          await webpush.sendNotification(sub, msgJson, { TTL: payload.urgent ? 60 : 86400, urgency: payload.urgent ? 'high' : 'normal' });
        } catch (err) {
          if (err && (err.statusCode === 404 || err.statusCode === 410)) dead.add(sub.endpoint);
        }
      }));
      if (dead.size) {
        const nextSubs = subs.filter(s => s && !dead.has(s.endpoint));
        await sb.from('profiles').update({ settings: { ...(row.settings || {}), pushSubs: nextSubs } }).eq('id', row.id);
      }
    }));
  } catch {}
}

async function sendPushToTarget(target, payload) {
  if (!(await ensureVapidReady()) || !target) return;
  try {
    let q = sb.from('profiles').select('id').eq('status', 'approved');
    if (target === 'all') { /* all approved users */ }
    else if (target === 'staff') q = q.in('role', ['admin', 'head']);
    else if (target === 'admin' || target === 'head' || target === 'beneficiary') q = q.eq('role', target);
    else if (String(target).startsWith('batch:')) q = q.eq('role', 'beneficiary').eq('batch_code', String(target).slice(6));
    else { await sendPushToUsers([target], payload); return; }
    const { data } = await q;
    if (data && data.length) await sendPushToUsers(data.map(r => r.id), payload);
  } catch {}
}

function withPushTimeout(promise, ms = 2500) {
  return Promise.race([promise.catch(() => {}), new Promise(res => setTimeout(res, ms))]);
}

async function pushNotif(target, text, kind = 'info') {
  await sb.from('notifications').insert({ target, text, kind });
  // Must await before Vercel serverless response returns so real-time closed-app push is never killed mid-flight!
  await withPushTimeout(sendPushToTarget(target, {
    title: '📢 SPES Hub Notification',
    body: String(text || '').slice(0, 140),
    tag: 'spes-notif',
    urgent: true,
    url: target === 'staff' || target === 'admin' || target === 'head' ? '/admin.html' : '/'
  }));
}
async function logActivity(userId, text) {
  await sb.from('activity').insert({ user_id: userId, text });
}
async function awardPoints(userId, delta) {
  const { data } = await sb.from('points').select('total').eq('user_id', userId).maybeSingle();
  const next = Math.max(0, (data ? data.total : 0) + delta);
  await sb.from('points').upsert({ user_id: userId, total: next }, { onConflict: 'user_id' });
  return next;
}

// ---- sessions (HttpOnly cookie; only SHA-256 hash stored in public.sessions) ----
function tokenOf(req) {
  const m = /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || '');
  return m && m[1];
}
async function userFor(req) {
  const t = tokenOf(req);
  if (!t) return null;
  const { data: sess } = await sb.from('sessions')
    .select('user_id, expires_at')
    .eq('token_hash', sha(t))
    .maybeSingle();
  if (!sess || new Date(sess.expires_at).getTime() <= Date.now()) return null;
  const { data: prof } = await sb.from('profiles')
    .select('*')
    .eq('id', sess.user_id)
    .eq('status', 'approved')
    .maybeSingle();
  return prof || null;
}
async function startSession(userId) {
  await sb.from('sessions').delete().lt('expires_at', new Date().toISOString());
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + WEEK_SEC * 1000).toISOString();
  await sb.from('sessions').insert({ token_hash: sha(token), user_id: userId, expires_at: expires });
  return `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${WEEK_SEC}${SECURE ? '; Secure' : ''}`;
}

// ---- router ----
const routes = [];
const route = (method, pattern, roles, handler) =>
  routes.push({ method, roles, handler, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$') });

const fails = new Map(); // 5 wrong logins = 10 minute lock

// ---- Health ----
route('GET', '/api/health', undefined, () => [200, { ok: true, time: nowInTz() }]);
route('GET', '/api/public/stats', undefined, async () => {
  const [{ count: total }, { count: approved }] = await Promise.all([
    sb.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'beneficiary'),
    sb.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'beneficiary').eq('approved', true)
  ]);
  return [200, { beneficiaries: total || 0, approvedBeneficiaries: approved || 0 }];
});

// ---- Auth ----
route('GET', '/api/me', undefined, ({ user }) => [200, { user: user ? mapProfile(user) : null }]);

async function preparePis(uid, body) {
  const nowIso = new Date().toISOString();
  let avatarPath = null;
  let pis = body.pis && typeof body.pis === 'object' ? { ...body.pis, submittedAt: nowIso, privacyConsent: true } : null;
  if (typeof body.pisPhoto === 'string' && body.pisPhoto.startsWith('data:image/')) {
    avatarPath = `avatars/${uid}_pis_${Date.now()}.jpg`;
    await uploadDataUrl(avatarPath, body.pisPhoto);
    if (pis) pis.photo = photoUrl(avatarPath);
  }
  const settings = { privacyAcceptedAt: nowIso };
  if (pis) {
    settings.idCard = {
      fullName: str(pis.fullName || body.name, 100),
      nickname: str(pis.nickname, 40),
      address: str(pis.presentAddress || pis.permanentAddress, 200),
      contact: str(pis.mobile, 40),
      emgName: str(pis.emgName, 80),
      emgRel: str(pis.emgRel, 40),
      emgContact: str(pis.emgContact, 40),
      effectivity: '',
      ...(avatarPath ? { photo: photoUrl(avatarPath) } : {})
    };
  }
  return { avatarPath, pis, settings };
}

const emailCooldown = new Map();

route('POST', '/api/register', undefined, async ({ req, body }) => {
  const name = str(body.name, 80);
  const username = str(body.username, 30);
  const email = cleanEmail(body.email);
  const gender = body.gender;
  const code = str(body.batch, 40).toUpperCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (!name || !['Male', 'Female'].includes(gender) || !/^[A-Za-z0-9_.]{3,30}$/.test(username) || !email || password.length < 6 || password.length > 100) {
    fail(400, 'Fill in every field with a valid email. Username: 3 to 30 letters or numbers. Password: at least 6 characters.');
  }
  const { data: batch } = await sb.from('batches').select('*').eq('code', code).maybeSingle();
  if (!batch) fail(400, 'Batch code not found. Ask your administrator for the code.');

  const { data: existing } = await sb.from('profiles').select('id').ilike('username', username).maybeSingle();
  if (existing) fail(409, 'That username is already taken.');

  const { data: existingEmail } = await sb.from('profiles').select('id').ilike('email', email).maybeSingle();
  if (existingEmail) fail(409, 'That email address is already registered.');

  // SPES ID is NOT assigned at sign-up — only assigned once the Administrator approves the verified account.
  const redirectTo = `${appOrigin(req)}/index.html?flow=verify`;
  let uid = null;
  let verifyUrl = null;
  let usedCustomMailer = false;

  if (mailer.isMailerConfigured()) {
    const gen = await sb.auth.admin.generateLink({
      type: 'signup',
      email,
      password,
      options: { redirectTo }
    });
    if (gen.error || !gen.data || !gen.data.user) {
      fail(409, (gen.error && gen.error.message) || 'Could not create account. That email may already be in use.');
    }
    uid = gen.data.user.id;
    verifyUrl = gen.data.properties && gen.data.properties.action_link;
    usedCustomMailer = true;
  } else {
    const created = await sbAuth.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectTo }
    });
    if (created.error || !created.data || !created.data.user) {
      fail(409, (created.error && created.error.message) || 'Could not create account.');
    }
    if (Array.isArray(created.data.user.identities) && created.data.user.identities.length === 0) {
      fail(409, 'That email address is already registered.');
    }
    uid = created.data.user.id;
  }

  const { avatarPath, pis, settings } = await preparePis(uid, body);
  const { error: profErr } = await sb.from('profiles').insert({
    id: uid, username, email, spes_id: null, name, gender,
    role: 'beneficiary', batch_code: batch.code, status: 'pending',
    start_date: nowInTz().date,
    avatar_path: avatarPath,
    pis,
    settings
  });
  if (profErr) {
    await sb.auth.admin.deleteUser(uid);
    fail(500, 'Could not save profile: ' + profErr.message);
  }
  if (usedCustomMailer && verifyUrl) {
    await mailer.sendVerificationEmail({ to: email, name, spesId: '', verifyUrl });
  }
  await pushNotif('staff', `${name} registered (${email}) and is waiting for approval`, 'approval');
  return [201, { ok: true, spesId: null, email, verificationSent: true }];
});

route('POST', '/api/auth/resend-verification', undefined, async ({ req, body }) => {
  const raw = str(body.email || body.identifier, 120).toLowerCase();
  if (!raw) fail(400, 'Enter your email address or username.');
  const now = Date.now();
  if ((emailCooldown.get('verify:' + raw) || 0) > now) {
    fail(429, 'Please wait 1 minute before requesting another verification email.');
  }
  emailCooldown.set('verify:' + raw, now + 60000);

  const q = raw.includes('@')
    ? sb.from('profiles').select('id, name, email, spes_id').ilike('email', raw).maybeSingle()
    : sb.from('profiles').select('id, name, email, spes_id').ilike('username', raw).maybeSingle();
  const { data: prof } = await q;
  if (!prof || !prof.email) return [200, { ok: true }];

  const { data: authInfo } = await sb.auth.admin.getUserById(prof.id);
  if (authInfo && authInfo.user && authInfo.user.email_confirmed_at) {
    fail(400, 'Your email is already verified. Once the administrator approves your account, you can log in.');
  }
  const redirectTo = `${appOrigin(req)}/index.html?flow=verify`;
  if (mailer.isMailerConfigured()) {
    const gen = await sb.auth.admin.generateLink({ type: 'magiclink', email: prof.email, options: { redirectTo } });
    if (gen.data && gen.data.properties && gen.data.properties.action_link) {
      await mailer.sendVerificationEmail({ to: prof.email, name: prof.name, spesId: prof.spes_id || '', verifyUrl: gen.data.properties.action_link });
    }
  } else {
    await sbAuth.auth.resend({ type: 'signup', email: prof.email, options: { emailRedirectTo: redirectTo } });
  }
  return [200, { ok: true }];
});

route('POST', '/api/login', undefined, async ({ req, body }) => {
  const username = str(body.username, 120);
  const password = typeof body.password === 'string' ? body.password : '';
  const portal = body.portal === 'admin' ? 'admin' : 'user';
  const ip = String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'unknown').split(',')[0].trim();
  const key = `${ip}|${username.toLowerCase()}`;
  const f = fails.get(key);
  if (f && f.n >= 5 && f.until > Date.now()) fail(429, 'Too many attempts. Please try again in a few minutes.');

  const isEmailInput = username.includes('@');
  const { data: prof } = isEmailInput
    ? await sb.from('profiles').select('*').ilike('email', username).maybeSingle()
    : await sb.from('profiles').select('*').ilike('username', username).maybeSingle();
  const authEmail = prof ? (prof.email || emailFor(prof.username)) : null;
  const authRes = authEmail ? await sbAuth.auth.signInWithPassword({ email: authEmail, password }) : { error: { message: 'nope' } };
  if (prof && authRes.error && /not confirmed/i.test(authRes.error.message || '')) {
    return [403, {
      error: 'Please verify your email address first. Check your inbox (and spam folder) for the confirmation link.',
      needsVerification: true,
      email: prof.email || ''
    }];
  }
  if (!prof || authRes.error) {
    if (fails.size > 5000) fails.clear();
    fails.set(key, { n: (f && f.until > Date.now() ? f.n : 0) + 1, until: Date.now() + 600000 });
    fail(401, 'Wrong username/email or password.');
  }
  if ((prof.role !== 'beneficiary') !== (portal === 'admin')) {
    fail(403, prof.role === 'beneficiary'
      ? 'This is a beneficiary account. Please use the beneficiary login page.'
      : 'This is a staff account. Please use the staff login page.');
  }
  if (prof.status === 'pending') fail(403, 'Your account is waiting for administrator approval.');
  if (prof.status === 'rejected') fail(403, 'Your registration was declined. Please contact the administrator.');

  fails.delete(key);
  const cookie = await startSession(prof.id);
  await logActivity(prof.id, 'Logged in');
  await sb.from('presence').upsert({ user_id: prof.id, last_seen: new Date().toISOString(), online: true }, { onConflict: 'user_id' });
  return [200, { user: mapProfile(prof) }, { 'Set-Cookie': cookie }];
});

route('POST', '/api/logout', undefined, async ({ req, user }) => {
  const t = tokenOf(req);
  if (t) await sb.from('sessions').delete().eq('token_hash', sha(t));
  if (user) await sb.from('presence').upsert({ user_id: user.id, last_seen: new Date().toISOString(), online: false }, { onConflict: 'user_id' });
  return [200, { ok: true }, { 'Set-Cookie': `sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${SECURE ? '; Secure' : ''}` }];
});

route('POST', '/api/logout-all', 'any', async ({ user }) => {
  await sb.from('sessions').delete().eq('user_id', user.id);
  await sb.from('presence').upsert({ user_id: user.id, last_seen: new Date().toISOString(), online: false }, { onConflict: 'user_id' });
  await logActivity(user.id, 'Logged out from all devices');
  return [200, { ok: true }, { 'Set-Cookie': `sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${SECURE ? '; Secure' : ''}` }];
});

route('POST', '/api/forgot', undefined, async () => {
  fail(403, 'Password reset now requires email or Google authentication. Use "Send verification email" or "Verify with Google".');
});

route('POST', '/api/auth/forgot-email', undefined, async ({ req, body }) => {
  const raw = str(body.identifier || body.email || body.username, 120).toLowerCase();
  if (!raw) fail(400, 'Enter your registered email address or username.');
  const ip = String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || 'unknown').split(',')[0].trim();
  const cKey = `reset:${ip}:${raw}`;
  const now = Date.now();
  if ((emailCooldown.get(cKey) || 0) > now) {
    fail(429, 'Please wait 1 minute before requesting another 6-digit code.');
  }
  emailCooldown.set(cKey, now + 60000);

  const maskEmail = e => {
    const [u, d] = String(e || '').split('@');
    if (!u || !d) return '';
    return `${u.slice(0, Math.min(2, u.length))}${'*'.repeat(Math.max(2, u.length - 2))}@${d}`;
  };

  const q = raw.includes('@')
    ? sb.from('profiles').select('id, name, username, email, role').ilike('email', raw).maybeSingle()
    : sb.from('profiles').select('id, name, username, email, role').ilike('username', raw).maybeSingle();
  const { data: prof } = await q;

  let maskedEmail = '';
  let mailSent = false;
  if (prof && prof.role === 'beneficiary') {
    let targetEmail = prof.email;
    if (!targetEmail) {
      const { data: authInfo } = await sb.auth.admin.getUserById(prof.id);
      const uEmail = authInfo && authInfo.user && authInfo.user.email;
      if (uEmail && !uEmail.endsWith('@spes-hub.local')) targetEmail = uEmail.toLowerCase();
    }
    if (targetEmail) {
      maskedEmail = maskEmail(targetEmail);
      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      await sb.from('password_reset_codes').upsert({
        user_id: prof.id,
        email: targetEmail,
        code_hash: sha(code),
        reset_token_hash: null,
        attempts: 0,
        expires_at: expiresAt,
        created_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

      if (mailer.isMailerConfigured()) {
        const res = await mailer.sendPasswordResetCodeEmail({ to: targetEmail, name: prof.name, code });
        mailSent = !!(res && res.ok);
      } else {
        await sbAuth.auth.resetPasswordForEmail(targetEmail, { redirectTo: `${appOrigin(req)}/index.html?flow=email_reset` });
      }
    }
  }
  const configured = mailer.isMailerConfigured();
  return [200, {
    ok: true,
    identifier: raw,
    maskedEmail,
    mailerConfigured: configured,
    mailSent,
    message: configured
      ? `A 6-digit verification code has been sent to ${maskedEmail || 'your registered email'}. Enter the code below (valid for 10 minutes).`
      : 'If an account matches, a reset email has been requested. (Tip: Add GMAIL_USER and GMAIL_APP_PASSWORD in Vercel Environment Variables to send instant 6-digit codes.)'
  }];
});

route('POST', '/api/auth/forgot-verify-code', undefined, async ({ body }) => {
  const raw = str(body.identifier || body.email || body.username, 120).toLowerCase();
  const code = str(body.code, 10).replace(/\s+/g, '');
  if (!raw) fail(400, 'Missing email or username. Please start again.');
  if (!/^\d{6}$/.test(code)) fail(400, 'Enter the 6-digit numeric code sent to your email.');

  const q = raw.includes('@')
    ? sb.from('profiles').select('id, username, name, email, role').ilike('email', raw).maybeSingle()
    : sb.from('profiles').select('id, username, name, email, role').ilike('username', raw).maybeSingle();
  const { data: prof } = await q;
  if (!prof || prof.role !== 'beneficiary') fail(401, 'Invalid 6-digit code. Please check your email and try again.');

  const { data: row } = await sb.from('password_reset_codes').select('*').eq('user_id', prof.id).maybeSingle();
  if (!row || !row.code_hash) fail(401, 'No active code found. Please request a new 6-digit code.');
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await sb.from('password_reset_codes').delete().eq('user_id', prof.id);
    fail(401, 'That 6-digit code has expired. Please click "Resend code".');
  }
  if ((row.attempts || 0) >= 5) {
    await sb.from('password_reset_codes').delete().eq('user_id', prof.id);
    fail(429, 'Too many wrong attempts. Please request a new 6-digit code.');
  }

  let matched = sha(code) === row.code_hash;
  if (!matched && row.email) {
    const otp = await sbAuth.auth.verifyOtp({ email: row.email, token: code, type: 'recovery' });
    if (otp && !otp.error && otp.data && otp.data.user && otp.data.user.id === prof.id) matched = true;
  }
  if (!matched) {
    await sb.from('password_reset_codes').update({ attempts: (row.attempts || 0) + 1 }).eq('user_id', prof.id);
    fail(401, 'Wrong 6-digit code. Please check your email and try again.');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  await sb.from('password_reset_codes').update({
    code_hash: null,
    reset_token_hash: sha(resetToken),
    attempts: 0,
    expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString()
  }).eq('user_id', prof.id);

  return [200, { ok: true, resetToken, email: row.email, username: prof.username, name: prof.name }];
});

route('POST', '/api/auth/forgot-confirm', undefined, async ({ body }) => {
  const token = typeof body.resetToken === 'string' ? body.resetToken.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!token) fail(400, 'Verification expired. Please request a new 6-digit code.');
  if (password.length < 6 || password.length > 100) fail(400, 'New password needs at least 6 characters.');

  const { data: row } = await sb.from('password_reset_codes').select('*').eq('reset_token_hash', sha(token)).maybeSingle();
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) {
    fail(401, 'Verification expired. Please request a new 6-digit code.');
  }
  const upd = await sb.auth.admin.updateUserById(row.user_id, { password });
  if (upd.error) fail(500, 'Could not update password: ' + upd.error.message);
  await sb.from('password_reset_codes').delete().eq('user_id', row.user_id);
  await logActivity(row.user_id, 'Reset password via 6-digit email code');
  return [200, { ok: true }];
});

// ---- Google OAuth password-reset verification ----
route('POST', '/api/auth/google/verify-reset', undefined, async ({ body }) => {
  const token = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
  if (!token) fail(400, 'Missing Google verification token.');
  const { data: authData, error: authErr } = await sb.auth.getUser(token);
  if (authErr || !authData || !authData.user) fail(401, 'Google verification expired or invalid. Please try again.');
  const gUser = authData.user;
  const { data: prof } = await sb.from('profiles').select('id, username, name, role').eq('id', gUser.id).maybeSingle();
  if (!prof) fail(404, 'No SPES Hub account is linked to this Google account yet.');
  if (prof.role !== 'beneficiary') fail(403, 'Staff accounts cannot reset passwords here.');
  return [200, { ok: true, email: gUser.email || '', username: prof.username, name: prof.name }];
});

route('POST', '/api/auth/google/reset-password', undefined, async ({ body }) => {
  const token = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!token) fail(400, 'Google verification expired. Please verify with Google again.');
  if (password.length < 6 || password.length > 100) fail(400, 'New password needs at least 6 characters.');
  const { data: authData, error: authErr } = await sb.auth.getUser(token);
  if (authErr || !authData || !authData.user) fail(401, 'Google verification expired. Please verify with Google again.');
  const gUser = authData.user;
  const { data: prof } = await sb.from('profiles').select('id, role').eq('id', gUser.id).maybeSingle();
  if (!prof || prof.role !== 'beneficiary') fail(404, 'Beneficiary account not found.');
  const upd = await sb.auth.admin.updateUserById(gUser.id, { password });
  if (upd.error) fail(500, 'Could not update password: ' + upd.error.message);
  await logActivity(gUser.id, 'Reset password after Google verification');
  return [200, { ok: true }];
});

// ---- Google OAuth (beneficiary sign-in via Supabase Auth) ----
route('POST', '/api/auth/google/session', undefined, async ({ body }) => {
  const token = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
  if (!token) fail(400, 'Missing Google session token.');
  const { data: authData, error: authErr } = await sb.auth.getUser(token);
  if (authErr || !authData || !authData.user) fail(401, 'Google sign-in expired or invalid. Please try again.');
  const gUser = authData.user;

  const { data: prof } = await sb.from('profiles').select('*').eq('id', gUser.id).maybeSingle();
  if (!prof) {
    const meta = gUser.user_metadata || {};
    const suggestedName = str(meta.full_name || meta.name || (gUser.email || '').split('@')[0], 80);
    const baseUser = String((gUser.email || '').split('@')[0] || 'spesuser').replace(/[^A-Za-z0-9_.]/g, '').slice(0, 24) || 'spesuser';
    return [200, { status: 'needs_profile', email: gUser.email || '', suggestedName, suggestedUsername: baseUser }];
  }
  if (prof.role !== 'beneficiary') fail(403, 'This is a staff account. Please use the staff login page.');
  if (prof.status === 'pending') fail(403, 'Your account is waiting for administrator approval.');
  if (prof.status === 'rejected') fail(403, 'Your registration was declined. Contact the administrator to reconsider, or click Continue with Google to choose another Google account.');

  const cookie = await startSession(prof.id);
  await logActivity(prof.id, 'Logged in with Google');
  await sb.from('presence').upsert({ user_id: prof.id, last_seen: new Date().toISOString(), online: true }, { onConflict: 'user_id' });
  return [200, { status: 'logged_in', user: mapProfile(prof) }, { 'Set-Cookie': cookie }];
});

route('POST', '/api/auth/google/complete', undefined, async ({ body }) => {
  const token = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
  if (!token) fail(400, 'Google session expired. Please sign in with Google again.');
  const { data: authData, error: authErr } = await sb.auth.getUser(token);
  if (authErr || !authData || !authData.user) fail(401, 'Google session expired. Please sign in with Google again.');
  const gUser = authData.user;

  const { data: already } = await sb.from('profiles').select('id').eq('id', gUser.id).maybeSingle();
  if (already) fail(409, 'Your account is already registered. Please wait for approval or log in.');

  const name = str(body.name, 80);
  const username = str(body.username, 30);
  const gender = body.gender;
  const code = str(body.batch, 40).toUpperCase();
  if (!name || !['Male', 'Female'].includes(gender) || !/^[A-Za-z0-9_.]{3,30}$/.test(username)) {
    fail(400, 'Fill in every field. Username must be 3 to 30 letters, numbers, dots, or underscores.');
  }
  const { data: batch } = await sb.from('batches').select('*').eq('code', code).maybeSingle();
  if (!batch) fail(400, 'Batch code not found. Ask your administrator for the code.');

  const { data: taken } = await sb.from('profiles').select('id').ilike('username', username).maybeSingle();
  if (taken) fail(409, 'That username is already taken. Please choose another.');

  // SPES ID is assigned only when the Administrator approves the beneficiary.
  const { avatarPath, pis, settings } = await preparePis(gUser.id, body);
  const { error: profErr } = await sb.from('profiles').insert({
    id: gUser.id, username, email: cleanEmail(gUser.email) || null, spes_id: null, name, gender,
    role: 'beneficiary', batch_code: batch.code, status: 'pending',
    start_date: nowInTz().date,
    avatar_path: avatarPath,
    pis,
    settings
  });
  if (profErr) fail(500, 'Could not save profile: ' + profErr.message);

  await pushNotif('staff', `${name} registered via Google and is waiting for approval`, 'approval');
  return [201, { ok: true, spesId: null }];
});

// ---- Bootstrap (full role-scoped state for the SPA) ----
route('GET', '/api/bootstrap', 'any', async ({ user }) => {
  const staff = user.role !== 'beneficiary';
  const [
    batchesRes, usersRes, attRes, manRes, excRes, jrnRes, evRes, annRes, notifRes, actRes, fbRes, gpRes, ptsRes, presRes, keyRes, msgRes, bugsRes, enrRes
  ] = await Promise.all([
    sb.from('batches').select('*').order('id', { ascending: false }),
    staff
      ? sb.from('profiles').select('id, spes_id, name, gender, username, email, role, batch_code, status, start_date, avatar_path, av_border, note, settings, seen, created_at').order('created_at', { ascending: false })
      : sb.from('profiles').select('id, spes_id, name, gender, username, role, batch_code, status, start_date, avatar_path, av_border, note, settings, seen, created_at')
          .or(`id.eq.${user.id},role.eq.admin,and(role.eq.beneficiary,batch_code.eq.${user.batch_code},status.eq.approved)`),
    staff
      ? sb.from('attendance').select('*').order('submitted_at', { ascending: true })
      : sb.from('attendance').select('*').eq('user_id', user.id).order('submitted_at', { ascending: true }),
    staff
      ? sb.from('attendance_manual').select('*')
      : sb.from('attendance_manual').select('*').eq('user_id', user.id),
    staff
      ? sb.from('attendance_excuses').select('*').order('created_at', { ascending: false })
      : sb.from('attendance_excuses').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
    staff
      ? sb.from('journals').select('*').order('updated_at', { ascending: false })
      : sb.from('journals').select('*').eq('user_id', user.id),
    sb.from('events').select('*').order('date', { ascending: true }),
    sb.from('announcements').select('*').order('created_at', { ascending: false }).limit(50),
    staff
      ? sb.from('notifications').select('*').in('target', [user.id, 'staff']).order('created_at', { ascending: false }).limit(80)
      : sb.from('notifications').select('*').in('target', [user.id, 'all', 'batch:' + (user.batch_code || '')]).order('created_at', { ascending: false }).limit(80),
    sb.from('activity').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(25),
    staff
      ? sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(100)
      : sb.from('feedback').select('*').eq('user_id', user.id),
    staff
      ? sb.from('game_progress').select('*')
      : sb.from('game_progress').select('*'),
    sb.from('points').select('*'),
    sb.from('presence').select('*'),
    user.role === 'head'
      ? sb.from('app_settings').select('value').eq('key', 'answer_key').maybeSingle()
      : Promise.resolve({ data: null }),
    (user.role === 'beneficiary' || user.role === 'admin')
      ? sb.from('messages').select('*').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`).order('created_at', { ascending: false }).limit(200)
      : Promise.resolve({ data: [] }),
    staff
      ? sb.from('bug_reports').select('*').order('created_at', { ascending: false }).limit(100)
      : sb.from('bug_reports').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(40),
    (staff
      ? sb.from('batch_enrollments').select('*').order('requested_at', { ascending: false }).limit(200)
      : sb.from('batch_enrollments').select('*').eq('user_id', user.id).order('requested_at', { ascending: false }).limit(20)
    ).then(r => r, () => ({ data: [] }))
  ]);

  const progress = {};
  for (const r of (gpRes.data || [])) {
    if (!progress[r.user_id]) progress[r.user_id] = {};
    progress[r.user_id][r.room] = { got: r.got || [], done: r.done, correct: r.correct, wrong: r.wrong };
  }
  const points = {};
  for (const r of (ptsRes.data || [])) points[r.user_id] = r.total;

  const presence = {};
  for (const r of (presRes.data || [])) {
    presence[r.user_id] = {
      t: new Date(r.last_seen).getTime(), on: r.online,
      typingTo: r.typing_to || null, typingAt: r.typing_at ? new Date(r.typing_at).getTime() : 0
    };
  }

  return [200, {
    me: mapProfile(user),
    serverDate: nowInTz().date,
    batches: (batchesRes.data || []).map(mapBatch),
    users: (usersRes.data || []).map(p => p.id === user.id || staff ? mapProfile(p) : {
      id: p.id, name: p.name, role: p.role, batch: p.batch_code, status: p.status,
      avatar: photoUrl(p.avatar_path), avBorder: p.av_border || null, note: p.note || null
    }),
    attendance: (attRes.data || []).map(mapAttendance),
    attmanual: (manRes.data || []).map(mapManual),
    excuses: (excRes.data || []).map(mapExcuse),
    journals: (jrnRes.data || []).map(j => mapJournal(j, staff)),
    events: (evRes.data || []).map(mapEvent),
    announcements: (annRes.data || []).map(mapAnn),
    notifs: (notifRes.data || []).map(mapNotif),
    activity: (actRes.data || []).map(mapActivity),
    feedback: (fbRes.data || []).map(mapFeedback),
    bugs: (bugsRes.data || []).map(mapBug),
    enrollments: (enrRes && !enrRes.error && enrRes.data ? enrRes.data : []).map(mapEnrollment),
    progress,
    points,
    presence,
    messages: (msgRes.data || []).slice().reverse().map(mapMessage),
    gameHashes: user.role === 'beneficiary' ? gameBank.answerHashes() : null,
    answerKeyHas: !!(keyRes.data && keyRes.data.value && keyRes.data.value.hash)
  }];
});

// ---- Private Photo Proxy ----
async function servePhoto(req, res, url) {
  const user = await userFor(req);
  if (!user) fail(401, 'Please log in.');
  const p = url.searchParams.get('p') || '';
  if (!p || p.includes('..') || !/^(avatars|attendance|journals|excuses|messages|bugs)\/[a-zA-Z0-9._/-]+$/.test(p)) {
    fail(400, 'Invalid photo path.');
  }
  // Beneficiaries can only view their own attendance/journal/excuse photos, avatars, or messages they belong to
  if (user.role === 'beneficiary' && !p.startsWith('avatars/')) {
    if (p.startsWith('messages/')) {
      const { data: msg } = await sb.from('messages').select('sender_id, receiver_id').eq('image_path', p).maybeSingle();
      if (!msg || (msg.sender_id !== user.id && msg.receiver_id !== user.id)) fail(403, 'Forbidden.');
    } else {
      const owner = p.split('/')[1];
      if (owner !== user.id) fail(403, 'Forbidden.');
    }
  }
  const { data, error } = await sb.storage.from('photos').download(p);
  if (error || !data) fail(404, 'Photo not found.');
  const buf = Buffer.from(await data.arrayBuffer());
  const ext = (p.split('.').pop() || '').toLowerCase();
  const extMime = { gif: 'image/gif', png: 'image/png', webp: 'image/webp', webm: 'audio/webm', ogg: 'audio/ogg', m4a: 'audio/mp4', mp4: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav' }[ext];
  res.writeHead(200, {
    'Content-Type': extMime || data.type || 'image/jpeg',
    'Accept-Ranges': 'bytes',
    'Content-Length': buf.length,
    'Cache-Control': 'private, max-age=3600',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(buf);
}

// ---- Batches ----
route('GET', '/api/batches', ['admin', 'head'], async () => {
  const { data } = await sb.from('batches').select('*').order('id', { ascending: false });
  return [200, { batches: (data || []).map(mapBatch) }];
});

route('POST', '/api/batches', ['admin'], async ({ body }) => {
  const name = str(body.name, 60);
  const year = Number(body.year) || Number(nowInTz().date.slice(0, 4));
  const start = str(body.start || body.startDate, 10) || nowInTz().date;
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(start)) fail(400, 'Enter a batch name and a valid start date.');
  const { data: all } = await sb.from('batches').select('code, year');
  const existingCodes = new Set((all || []).map(x => String(x.code || '').toUpperCase()));
  const explicitMatch = name.match(/\bB(\d+)\b/i);
  let tag = explicitMatch ? `B${explicitMatch[1]}` : null;
  if (!tag || existingCodes.has(`${tag}-${year}`)) {
    let n = 1;
    while (existingCodes.has(`B${n}-${year}`)) n++;
    tag = `B${n}`;
  }
  const rawCode = str(body.code, 40).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const code = rawCode || `${tag}-${year}`;
  const { data, error } = await sb.from('batches').insert({ name, code, year, start_date: start }).select().single();
  if (error) fail(409, `A batch with the code ${code} already exists.`);
  return [201, { batch: mapBatch(data) }];
});

route('DELETE', '/api/batches/:code', ['admin'], async ({ params }) => {
  const code = decodeURIComponent(str(params.code, 40));
  if (!code) fail(400, 'Batch code is required.');
  const { data: existing } = await sb.from('batches').select('id, code, name').eq('code', code).maybeSingle();
  if (!existing) fail(404, 'Batch not found.');
  const { error } = await sb.from('batches').delete().eq('code', code);
  if (error) fail(500, 'Could not delete batch: ' + error.message);
  return [200, { deleted: code, name: existing.name }];
});

// ---- Users & Approvals ----
route('GET', '/api/users', ['admin', 'head'], async ({ url }) => {
  const status = ['pending', 'approved', 'rejected'].includes(url.searchParams.get('status')) ? url.searchParams.get('status') : null;
  let q = sb.from('profiles').select('*').eq('role', 'beneficiary').order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data } = await q;
  return [200, { users: (data || []).map(mapProfile) }];
});

async function assignNextSpesId(batchCode) {
  if (!batchCode) return null;
  const { data: batch } = await sb.from('batches').select('*').eq('code', batchCode).maybeSingle();
  const yr = (batch && batch.year) || nowInTz().date.slice(0, 4);
  const codeTag = String(batchCode).match(/^(B\d+)-/i);
  const nameTag = String((batch && batch.name) || '').match(/\b(B\d+)\b/i);
  const prefix = (codeTag ? codeTag[1] : (nameTag ? nameTag[1] : 'B1')).toUpperCase();
  const likePattern = `${prefix}-${yr}-%`;

  // Check ALL profiles and batch_enrollments sharing the same SPES ID prefix (not just batch_code) so unique SPES IDs never collide
  const [profRes, enrRes] = await Promise.all([
    sb.from('profiles').select('spes_id').ilike('spes_id', likePattern),
    sb.from('batch_enrollments').select('spes_id').ilike('spes_id', likePattern).then(r => r, () => ({ data: [] }))
  ]);
  const allIds = [...((profRes && profRes.data) || []), ...((enrRes && enrRes.data) || [])];
  const used = new Set(allIds.map(r => String(r.spes_id || '').toUpperCase()));
  let seq = allIds.reduce((m, r) => Math.max(m, Number(String(r.spes_id || '').split('-').pop()) || 0), 0) + 1;
  let candidate = `${prefix}-${yr}-${String(seq).padStart(4, '0')}`;
  while (used.has(candidate.toUpperCase())) {
    seq++;
    candidate = `${prefix}-${yr}-${String(seq).padStart(4, '0')}`;
  }
  return candidate;
}

// ---- Multi-Year Batch Re-Enrollment (Beneficiary Request + Admin Approval) ----
route('POST', '/api/enroll/request', ['beneficiary'], async ({ user, body }) => {
  const code = String(body.batch || '').trim().toUpperCase();
  if (!code) fail(400, 'Please enter a batch code (e.g. B1-2027).');

  const { data: batch } = await sb.from('batches').select('*').ilike('code', code).maybeSingle();
  if (!batch) fail(404, `Batch code "${code}" was not found. Please check with PESO Admin.`);
  if (user.batch_code && user.batch_code.toUpperCase() === batch.code.toUpperCase()) {
    fail(400, `You are already enrolled in batch ${batch.code}.`);
  }

  const { data: existing, error: exErr } = await sb.from('batch_enrollments')
    .select('*').eq('user_id', user.id).eq('batch_code', batch.code).maybeSingle();
  if (exErr && String(exErr.message || '').includes('batch_enrollments')) {
    fail(500, 'Multi-year enrollment table is not initialized yet. Ask Admin to run 014_batch_enrollments.sql in Supabase.');
  }
  if (existing && existing.status === 'pending') {
    fail(400, `Your request to join ${batch.code} is already pending Admin approval.`);
  }
  if (existing && existing.status === 'active') {
    fail(400, `You are already active in batch ${batch.code}.`);
  }

  const row = {
    user_id: user.id,
    batch_code: batch.code,
    year: batch.year || Number(nowInTz().date.slice(0, 4)),
    status: 'pending',
    requested_at: new Date().toISOString(),
    approved_at: null,
    approved_by: null
  };
  const { data, error } = existing
    ? await sb.from('batch_enrollments').update(row).eq('id', existing.id).select().single()
    : await sb.from('batch_enrollments').insert(row).select().single();
  if (error || !data) fail(500, 'Could not submit batch request: ' + (error ? error.message : 'unknown'));

  await pushNotif('staff', `${user.name} requested to join new batch ${batch.code} (${batch.year}).`, 'approval');
  await logActivity(user.id, `Requested to join batch ${batch.code} (${batch.year})`);
  return [200, { ok: true, enrollment: mapEnrollment(data) }];
});

route('POST', '/api/enroll/:id/review', ['admin'], async ({ user, params, body }) => {
  const action = String(body.action || '').toLowerCase();
  if (!['approve', 'reject'].includes(action)) fail(400, 'Action must be approve or reject.');

  const { data: reqRow } = await sb.from('batch_enrollments').select('*').eq('id', params.id).maybeSingle();
  if (!reqRow) fail(404, 'Enrollment request not found.');
  if (reqRow.status !== 'pending') fail(400, 'This request has already been processed.');

  const { data: ben } = await sb.from('profiles').select('id, name, batch_code, spes_id, start_date, created_at').eq('id', reqRow.user_id).maybeSingle();
  if (!ben) fail(404, 'Beneficiary not found.');

  if (action === 'reject') {
    const { data, error } = await sb.from('batch_enrollments')
      .update({ status: 'rejected', approved_by: user.name, approved_at: new Date().toISOString() })
      .eq('id', reqRow.id).select().single();
    if (error) fail(500, error.message);
    await pushNotif(ben.id, `Your request to join batch ${reqRow.batch_code} was declined by Admin.`, 'approval');
    return [200, { ok: true, enrollment: mapEnrollment(data) }];
  }

  const { data: newBatch } = await sb.from('batches').select('*').eq('code', reqRow.batch_code).maybeSingle();
  if (!newBatch) fail(404, 'Target batch no longer exists.');

  // 1. Archive current batch into batch_enrollments as 'completed' so past SPES year & ID are preserved
  if (ben.batch_code && ben.batch_code !== newBatch.code) {
    const { data: oldBatch } = await sb.from('batches').select('year').eq('code', ben.batch_code).maybeSingle();
    const oldYear = (oldBatch && oldBatch.year) || Number(String(ben.start_date || ben.created_at || '').slice(0, 4)) || Number(nowInTz().date.slice(0, 4));
    await sb.from('batch_enrollments').upsert({
      user_id: ben.id,
      batch_code: ben.batch_code,
      spes_id: ben.spes_id || null,
      year: oldYear,
      status: 'completed',
      approved_by: user.name,
      approved_at: new Date().toISOString()
    }, { onConflict: 'user_id,batch_code' });
  }

  // 2. Assign fresh official SPES ID for the new year batch
  const newSpesId = await assignNextSpesId(newBatch.code);

  // 3. Mark enrollment active and update beneficiary profile to new batch + SPES ID + start_date
  const { data: updatedEnr, error: enrErr } = await sb.from('batch_enrollments')
    .update({ status: 'active', spes_id: newSpesId, approved_by: user.name, approved_at: new Date().toISOString() })
    .eq('id', reqRow.id).select().single();
  if (enrErr) fail(500, enrErr.message);

  const { error: profErr } = await sb.from('profiles')
    .update({ batch_code: newBatch.code, spes_id: newSpesId, start_date: newBatch.start_date || nowInTz().date })
    .eq('id', ben.id);
  if (profErr) fail(500, profErr.message);

  await pushNotif(ben.id, `Approved! You are now enrolled in batch ${newBatch.code} (${newBatch.year}). Your new SPES ID is ${newSpesId}.`, 'approval');
  await logActivity(ben.id, `Enrolled in new batch ${newBatch.code} (SPES ID: ${newSpesId})`);
  return [200, { ok: true, enrollment: mapEnrollment(updatedEnr), newSpesId }];
});

route('PATCH', '/api/users/:id/status', ['admin'], async ({ req, params, body }) => {
  if (!['pending', 'approved', 'rejected'].includes(body.status)) fail(400, 'Status must be pending, approved, or rejected.');
  const { data: cur } = await sb.from('profiles').select('id, role, batch_code, spes_id').eq('id', params.id).eq('role', 'beneficiary').maybeSingle();
  if (!cur) fail(404, 'Beneficiary not found.');

  const patch = { status: body.status };
  if (body.status === 'approved' && !cur.spes_id && cur.batch_code) {
    patch.spes_id = await assignNextSpesId(cur.batch_code);
  }

  const { data, error } = await sb.from('profiles')
    .update(patch)
    .eq('id', params.id)
    .eq('role', 'beneficiary')
    .select()
    .maybeSingle();
  if (error) fail(500, 'Could not update beneficiary status: ' + error.message);
  if (!data) fail(404, 'Beneficiary not found.');
  if (body.status === 'approved') {
    const idNote = data.spes_id ? ` Your official SPES ID is ${data.spes_id}.` : '';
    await pushNotif(data.id, `Your account was approved.${idNote} Welcome to SPES Hub!`, 'approval');
  }

  let emailSent = false;
  if (body.status === 'approved' || body.status === 'rejected') {
    let targetEmail = data.email;
    if (!targetEmail) {
      const { data: authInfo } = await sb.auth.admin.getUserById(data.id);
      const uEmail = authInfo && authInfo.user && authInfo.user.email;
      if (uEmail && !uEmail.endsWith('@spes-hub.local')) targetEmail = uEmail.toLowerCase();
    }
    if (targetEmail) {
      const res = body.status === 'approved'
        ? await mailer.sendApprovalEmail({ to: targetEmail, name: data.name, spesId: data.spes_id, batch: data.batch_code, loginUrl: `${appOrigin(req)}/` })
        : await mailer.sendDeclinedEmail({ to: targetEmail, name: data.name, batch: data.batch_code });
      emailSent = !!(res && res.ok);
    }
  }
  return [200, { ok: true, user: mapProfile(data), emailSent, mailerConfigured: mailer.isMailerConfigured() }];
});

route('DELETE', '/api/users/:id', ['head'], async ({ params }) => {
  const { data: target } = await sb.from('profiles').select('id, name, role').eq('id', params.id).maybeSingle();
  if (!target || target.role !== 'beneficiary') fail(404, 'Beneficiary not found.');
  const del = await sb.auth.admin.deleteUser(target.id);
  if (del.error) fail(500, 'Could not delete user: ' + del.error.message);
  return [200, { ok: true, name: target.name }];
});

// ---- Set / Track Individual Beneficiary First Day (Admin & Office Head) ----
route('PATCH', '/api/users/:id/start-date', ['admin', 'head'], async ({ user, params, body }) => {
  const startDate = str(body.startDate || '', 20);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) fail(400, 'Please enter a valid start date (YYYY-MM-DD).');
  const { data, error } = await sb.from('profiles')
    .update({ start_date: startDate })
    .eq('id', params.id)
    .eq('role', 'beneficiary')
    .select()
    .maybeSingle();
  if (error || !data) fail(404, 'Beneficiary not found.');
  await pushNotif(data.id, `Your official Day 1 start date was updated to ${startDate} by ${user.name}.`, 'info');
  await logActivity(data.id, `Official Day 1 start date set to ${startDate} by ${user.name}`);
  return [200, { ok: true, user: mapProfile(data) }];
});

// ---- Profile & Settings ----
route('PATCH', '/api/profile', 'any', async ({ user, body }) => {
  const patch = {};
  if (typeof body.name === 'string' && body.name.trim()) patch.name = str(body.name, 80);
  if (['Male', 'Female'].includes(body.gender)) patch.gender = body.gender;
  if (typeof body.avBorder === 'string') patch.av_border = str(body.avBorder, 20);
  if (body.note === null) {
    patch.note = null;
  } else if (body.note && typeof body.note.text === 'string') {
    const t = body.note.text.trim().slice(0, 60);
    if (t) patch.note = { text: t, at: new Date().toISOString() };
  }
  if (body.settings && typeof body.settings === 'object') {
    patch.settings = { ...(user.settings || {}), ...body.settings };
  }
  if (body.contact && typeof body.contact === 'object') {
    const mobile = str(body.contact.mobile, 40);
    const emgName = str(body.contact.emgName, 80);
    const emgRel = str(body.contact.emgRel, 40);
    const emgContact = str(body.contact.emgContact, 40);
    const curSettings = patch.settings || { ...(user.settings || {}) };
    curSettings.idCard = {
      ...(curSettings.idCard || {}),
      ...(mobile ? { contact: mobile } : {}),
      ...(emgName ? { emgName } : {}),
      ...(emgRel ? { emgRel } : {}),
      ...(emgContact ? { emgContact } : {})
    };
    patch.settings = curSettings;
    if (user.pis && typeof user.pis === 'object') {
      patch.pis = {
        ...user.pis,
        ...(mobile ? { mobile } : {}),
        ...(emgName ? { emgName } : {}),
        ...(emgRel ? { emgRel } : {}),
        ...(emgContact ? { emgContact } : {})
      };
    }
  }
  if (typeof body.avatar === 'string' && body.avatar.startsWith('data:image/')) {
    const storagePath = `avatars/${user.id}_${Date.now()}.jpg`;
    await uploadDataUrl(storagePath, body.avatar);
    patch.avatar_path = storagePath;
  }
  if (typeof body.idPhoto === 'string' && body.idPhoto.startsWith('data:image/')) {
    const storagePath = `avatars/${user.id}_id_${Date.now()}.jpg`;
    await uploadDataUrl(storagePath, body.idPhoto);
    const curSettings = patch.settings || { ...(user.settings || {}) };
    curSettings.idCard = { ...(curSettings.idCard || {}), photo: photoUrl(storagePath) };
    patch.settings = curSettings;
  }
  if (!Object.keys(patch).length) fail(400, 'Nothing to update.');
  const { data, error } = await sb.from('profiles').update(patch).eq('id', user.id).select().single();
  if (error) fail(500, error.message);
  if (patch.avatar_path) await logActivity(user.id, 'Updated profile photo');
  else if (patch.name || patch.gender) await logActivity(user.id, 'Updated profile');
  else if (patch.note) await logActivity(user.id, 'Shared a note');
  return [200, { user: mapProfile(data) }];
});

route('POST', '/api/profile/pis', ['beneficiary'], async ({ user, body }) => {
  if (!body.pis || typeof body.pis !== 'object') fail(400, 'Please complete the Personal Information Sheet.');
  const { avatarPath, pis, settings: pisSettings } = await preparePis(user.id, { ...body, name: user.name });
  const mergedSettings = {
    ...(user.settings || {}),
    ...pisSettings,
    idCard: { ...((user.settings && user.settings.idCard) || {}), ...(pisSettings.idCard || {}) }
  };
  const patch = { pis, settings: mergedSettings };
  if (avatarPath) patch.avatar_path = avatarPath;
  const { data, error } = await sb.from('profiles').update(patch).eq('id', user.id).select().single();
  if (error) fail(500, 'Could not save personal information: ' + error.message);
  await logActivity(user.id, 'Completed Personal Information Sheet');
  return [200, { user: mapProfile(data) }];
});

route('POST', '/api/profile/password', 'any', async ({ user, body }) => {
  const cur = typeof body.cur === 'string' ? body.cur : '';
  const next = typeof body.next === 'string' ? body.next : '';
  if (next.length < 6 || next.length > 100) fail(400, 'New password needs at least 6 characters.');
  const check = await sbAuth.auth.signInWithPassword({ email: user.email || emailFor(user.username), password: cur });
  if (check.error) fail(401, 'Your current password is not correct.');
  const upd = await sb.auth.admin.updateUserById(user.id, { password: next });
  if (upd.error) fail(500, 'Could not update password.');
  await logActivity(user.id, 'Changed password');
  return [200, { ok: true }];
});

// ---- Attendance ----
route('POST', '/api/attendance', ['beneficiary'], async ({ user, body }) => {
  const slot = body.slot;
  const now = nowInTz();
  const date = str(body.date, 10) || now.date;
  if (!SLOTS[slot]) fail(400, 'Invalid attendance slot.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Invalid date.');
  if (date !== now.date) fail(400, 'Attendance can only be submitted on the current day.');
  if (isRestDay(date)) fail(400, 'Saturday and Sunday are rest days.');
  const hol = await holidayOn(date);
  if (hol) fail(400, `${hol.title} (${date}) is a declared Holiday. Attendance is not required — +1 patch-up day is automatically added.`);
  if (isWorkFromHome(date)) fail(400, 'Friday is work from home. Attendance is not required.');

  const s = SLOTS[slot];
  if (now.mins < s.open) fail(400, `${s.label} opens at ${clockLabel(s.open)}.`);
  if (now.mins >= s.close) fail(400, `${s.label} is closed for today.`);

  const { data: dup } = await sb.from('attendance').select('id').eq('user_id', user.id).eq('date', date).eq('slot', slot).maybeSingle();
  if (dup) fail(409, 'You already submitted this attendance slot.');

  const storagePath = `attendance/${user.id}/${date}_${slot}.jpg`;
  await uploadDataUrl(storagePath, body.photo);

  const lateMinutes = s.lateAfter !== null ? Math.max(0, now.mins - s.lateAfter) : 0;
  const onTime = lateMinutes === 0;
  const { data, error } = await sb.from('attendance').insert({
    user_id: user.id, slot, date, photo_path: storagePath,
    submitted_at: now.iso, on_time: onTime, late_minutes: lateMinutes, points_deducted: 0, status: 'pending'
  }).select().single();
  if (error) fail(500, 'Could not save attendance: ' + error.message);

  const lateNote = lateMinutes > 0 ? ` (Late ${lateMinutes} min)` : '';
  await pushNotif('staff', `${user.name} submitted ${s.label} proof (${date})${lateNote}`, 'attendance');
  await logActivity(user.id, `Submitted ${s.label} proof${lateNote}`);
  return [201, { record: mapAttendance(data) }];
});

route('PATCH', '/api/attendance/:id', ['admin'], async ({ user, params, body }) => {
  if (!['approved', 'rejected'].includes(body.status)) fail(400, 'Invalid status.');
  const { data: cur } = await sb.from('attendance').select('*').eq('id', params.id).maybeSingle();
  if (!cur) fail(404, 'Attendance record not found.');

  const slotPeriod = (cur.slot === 'AM_IN' || cur.slot === 'AM_OUT') ? 'AM' : 'PM';
  const { data: manualHit } = await sb.from('attendance_manual')
    .select('period')
    .eq('user_id', cur.user_id)
    .eq('date', cur.date)
    .in('period', ['FULL', slotPeriod])
    .limit(1)
    .maybeSingle();

  let deducted = cur.points_deducted || 0;
  let onTime = cur.on_time;
  let lateMins = cur.late_minutes || 0;
  if (manualHit) {
    if (deducted > 0) await awardPoints(cur.user_id, deducted);
    deducted = 0;
    onTime = true;
    lateMins = 0;
  } else if (body.status === 'approved' && lateMins > 0 && deducted === 0) {
    deducted = lateMins * 2;
    await awardPoints(cur.user_id, -deducted);
  }

  const { data, error } = await sb.from('attendance')
    .update({ status: body.status, on_time: onTime, late_minutes: lateMins, points_deducted: deducted, reviewed_by: user.name, reviewed_at: new Date().toISOString() })
    .eq('id', params.id)
    .select()
    .maybeSingle();
  if (error || !data) fail(404, 'Attendance record not found.');

  const slotLabel = (SLOTS[data.slot] && SLOTS[data.slot].label) || 'Attendance';
  const msg = body.status === 'approved' && deducted > 0
    ? `Your ${slotLabel} was approved (Late by ${data.late_minutes} min · −${deducted} pts deducted).`
    : `Your ${slotLabel} was marked ${body.status}.`;
  await pushNotif(data.user_id, msg, 'attendance');
  return [200, { record: mapAttendance(data) }];
});

route('POST', '/api/attendance/manual', ['admin'], async ({ user, body }) => {
  const userId = str(body.userId, 60);
  const date = str(body.date, 10);
  const period = ['AM', 'PM', 'FULL'].includes(body.period) ? body.period : 'FULL';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Pick a valid date.');
  if (date > nowInTz().date) fail(400, 'You cannot mark a future day.');
  if (isRestDay(date)) fail(400, 'Saturday and Sunday are rest days.');

  const { data: exists } = await sb.from('attendance_manual').select('user_id').eq('user_id', userId).eq('date', date).eq('period', period).maybeSingle();
  if (exists) {
    await sb.from('attendance_manual').delete().eq('user_id', userId).eq('date', date).eq('period', period);
    return [200, { added: false, period }];
  }
  const { error } = await sb.from('attendance_manual').insert({ user_id: userId, date, period, marked_by: user.id });
  if (error) fail(500, error.message);

  // When administrator marks Present (AM / PM / FULL), ensure NO late mark and NO point deductions for those slots.
  const slotsForPeriod = period === 'AM' ? ['AM_IN', 'AM_OUT'] : period === 'PM' ? ['PM_IN', 'PM_OUT'] : ['AM_IN', 'AM_OUT', 'PM_IN', 'PM_OUT'];
  const { data: existingAtt } = await sb.from('attendance').select('id, points_deducted').eq('user_id', userId).eq('date', date).in('slot', slotsForPeriod);
  if (existingAtt && existingAtt.length) {
    const refund = existingAtt.reduce((sum, r) => sum + (Number(r.points_deducted) || 0), 0);
    if (refund > 0) await awardPoints(userId, refund);
    await sb.from('attendance')
      .update({ on_time: true, late_minutes: 0, points_deducted: 0, status: 'approved', reviewed_by: user.name, reviewed_at: new Date().toISOString() })
      .in('id', existingAtt.map(r => r.id));
  }

  const label = period === 'AM' ? 'Morning' : period === 'PM' ? 'Afternoon' : 'Full day';
  await pushNotif(userId, `The administrator marked you present (${label}) for ${date} (on time, no deduction).`, 'attendance');
  return [201, { added: true, period }];
});

// Admin QR Scanner: instant auto-approved attendance without separate photo approval
route('POST', '/api/attendance/qr-scan', ['admin'], async ({ user, body }) => {
  const raw = str(body.code, 200);
  if (!raw) fail(400, 'Empty QR code.');
  const now = nowInTz();
  const date = now.date;
  if (isRestDay(date)) fail(400, 'Saturday and Sunday are rest days.');
  const hol = await holidayOn(date);
  if (hol) fail(400, `${hol.title} (${date}) is a declared Holiday. Attendance is not required — +1 patch-up day is automatically added.`);
  if (isWorkFromHome(date)) fail(400, 'Friday is work from home. Attendance is not required.');

  // Parse SPESQR:<spesId>:<userId> or fallback to SPES ID lookup
  let target = null;
  if (raw.startsWith('SPESQR:')) {
    const parts = raw.split(':');
    const uid = parts[2] || '';
    if (uid) {
      const { data } = await sb.from('profiles').select('*').eq('id', uid).eq('role', 'beneficiary').maybeSingle();
      target = data;
    }
  }
  if (!target) {
    const { data } = await sb.from('profiles').select('*').ilike('spes_id', raw).eq('role', 'beneficiary').maybeSingle();
    target = data;
  }
  if (!target) fail(404, 'QR code not recognized. No matching SPES beneficiary found.');
  if (target.status !== 'approved') fail(403, `${target.name}'s account is not approved yet.`);

  // Auto-select slot by Manila time if 'AUTO' or omitted, or use Admin-chosen slot
  let slot = body.slot && SLOTS[body.slot] ? body.slot : null;
  if (!slot) {
    if (now.mins < 360) fail(400, 'Morning Time-In opens at 6:00 AM. Attendance is not open yet.');
    if (now.mins < 720) slot = 'AM_IN';
    else if (now.mins < 750) slot = 'AM_OUT';
    else if (now.mins < 1020) {
      const { data: hasAmOut } = await sb.from('attendance').select('id').eq('user_id', target.id).eq('date', date).eq('slot', 'AM_OUT').maybeSingle();
      slot = !hasAmOut ? 'AM_OUT' : 'PM_IN';
    } else slot = 'PM_OUT';
  }
  const s = SLOTS[slot];
  if (now.mins < s.open) fail(400, `${s.label} opens at ${clockLabel(s.open)}. Attendance is not open yet.`);
  if (now.mins >= s.close) fail(400, `${s.label} is closed for today.`);

  const { data: dup } = await sb.from('attendance').select('id').eq('user_id', target.id).eq('date', date).eq('slot', slot).maybeSingle();
  if (dup) fail(409, `${target.name} already recorded ${s.label} for today.`);

  const lateMinutes = s.lateAfter !== null ? Math.max(0, now.mins - s.lateAfter) : 0;
  const onTime = lateMinutes === 0;
  const deducted = lateMinutes > 0 ? lateMinutes * 2 : 0;
  if (deducted > 0) await awardPoints(target.id, -deducted);

  const { data, error } = await sb.from('attendance').insert({
    user_id: target.id, slot, date, photo_path: null,
    submitted_at: now.iso, on_time: onTime, late_minutes: lateMinutes,
    points_deducted: deducted, status: 'approved',
    reviewed_by: `QR Scan (${user.name})`, reviewed_at: now.iso
  }).select().single();
  if (error) fail(500, 'Could not record QR attendance: ' + error.message);

  const msg = deducted > 0
    ? `QR Attendance recorded: ${s.label} — Approved (Late ${lateMinutes} min · −${deducted} pts).`
    : `QR Attendance recorded: ${s.label} — Approved (On time).`;
  await pushNotif(target.id, msg, 'attendance');
  await logActivity(target.id, `QR Attendance: ${s.label}${lateMinutes ? ` (Late ${lateMinutes}m)` : ''}`);
  return [201, {
    record: mapAttendance(data),
    beneficiary: mapProfile(target),
    slotLabel: s.label,
    lateMinutes,
    pointsDeducted: deducted
  }];
});

// ---- Attendance Excuses + Automatic +1 Make-Up Day ----
route('POST', '/api/attendance/excuse', ['beneficiary'], async ({ user, body }) => {
  const now = nowInTz();
  const date = str(body.date, 10) || now.date;
  const category = str(body.category, 60) || 'Medical / Sick';
  const reason = str(body.reason, 1000);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Invalid date.');
  if (date > now.date) fail(400, 'You cannot file an excuse for a future date.');
  if (isRestDay(date)) fail(400, 'Saturday and Sunday are rest days.');
  const hol = await holidayOn(date);
  if (hol) fail(400, `${hol.title} (${date}) is a declared Holiday. No excuse is needed.`);
  if (isWorkFromHome(date)) fail(400, 'Friday is work from home. No excuse is needed.');
  if (reason.length < 10) fail(400, 'Please explain your excuse in at least 10 characters.');

  const { data: existing } = await sb.from('attendance_excuses').select('id, status').eq('user_id', user.id).eq('date', date).maybeSingle();
  if (existing && existing.status !== 'rejected') fail(409, 'You already filed an excuse for this date.');

  let photoPath = null;
  if (typeof body.photo === 'string' && body.photo.startsWith('data:image/')) {
    photoPath = `excuses/${user.id}/${date}_${Date.now()}.jpg`;
    await uploadDataUrl(photoPath, body.photo);
  }

  const { data, error } = await sb.from('attendance_excuses').upsert({
    user_id: user.id, date, category, reason, photo_path: photoPath,
    status: 'pending', makeup_granted: false, reviewed_by: null, reviewed_at: null,
    created_at: new Date().toISOString()
  }, { onConflict: 'user_id,date' }).select().single();
  if (error) fail(500, 'Could not submit excuse: ' + error.message);

  await pushNotif('staff', `${user.name} filed an excuse for ${date} (${category})`, 'attendance');
  await logActivity(user.id, `Filed excuse for ${date} (${category})`);
  return [201, { excuse: mapExcuse(data) }];
});

route('PATCH', '/api/attendance/excuse/:id', ['admin'], async ({ user, params, body }) => {
  if (!['approved', 'rejected'].includes(body.status)) fail(400, 'Invalid status.');
  const grantMakeup = body.status === 'approved' && body.grantMakeup !== false;
  const { data, error } = await sb.from('attendance_excuses')
    .update({
      status: body.status,
      makeup_granted: grantMakeup,
      reviewed_by: user.name,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', params.id)
    .select()
    .maybeSingle();
  if (error || !data) fail(404, 'Excuse request not found.');
  const msg = body.status === 'approved'
    ? (grantMakeup
        ? `Your excuse for ${data.date} was approved! +1 make-up workday has been added to your schedule.`
        : `Your excuse for ${data.date} was approved.`)
    : `Your excuse for ${data.date} was declined.`;
  await pushNotif(data.user_id, msg, 'attendance');
  return [200, { excuse: mapExcuse(data) }];
});

// ---- Journals ----
route('PUT', '/api/journals/:day', ['beneficiary'], async ({ user, params, body }) => {
  const day = Number(params.day);
  if (!Number.isInteger(day) || day < 1 || day > 20) fail(400, 'Invalid journal day.');
  const status = body.status === 'submitted' ? 'submitted' : 'draft';
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 8000) : '';
  const event = str(body.event, 200);
  const date = str(body.date, 10) || nowInTz().date;
  if (status === 'submitted' && text.length < 20) fail(400, 'Describe your tasks in at least 20 characters before submitting.');

  const rawPhotos = Array.isArray(body.photos) ? body.photos.slice(0, 5) : [];
  const storedPaths = [];
  for (let i = 0; i < rawPhotos.length; i++) {
    const item = rawPhotos[i];
    const existingPath = extractStoragePath(item);
    if (existingPath && existingPath.startsWith(`journals/${user.id}/`)) {
      storedPaths.push(existingPath);
    } else if (typeof item === 'string' && item.startsWith('data:image/')) {
      const p = `journals/${user.id}/day${day}_${Date.now()}_${i}.jpg`;
      await uploadDataUrl(p, item);
      storedPaths.push(p);
    }
  }

  const { data, error } = await sb.from('journals').upsert({
    user_id: user.id, day, date, text, event, photos: storedPaths,
    status, updated_at: new Date().toISOString()
  }, { onConflict: 'user_id,day' }).select().single();
  if (error) fail(500, 'Could not save journal: ' + error.message);

  await logActivity(user.id, `${status === 'submitted' ? 'Submitted' : 'Saved a draft of'} journal Day ${day}`);
  if (status === 'submitted') await pushNotif('staff', `${user.name} submitted Journal Day ${day}`, 'journal');
  return [200, { journal: mapJournal(data) }];
});

route('PATCH', '/api/journals/:day/status', ['beneficiary'], async ({ user, params, body }) => {
  const day = Number(params.day);
  if (!['draft', 'submitted'].includes(body.status)) fail(400, 'Invalid status.');
  const { data, error } = await sb.from('journals')
    .update({ status: body.status, updated_at: new Date().toISOString() })
    .eq('user_id', user.id).eq('day', day).select().maybeSingle();
  if (error || !data) fail(404, 'Journal not found.');
  return [200, { journal: mapJournal(data) }];
});

// Admin-only: award 20, 40, 60, 80, or 100 journal points (or 0 to clear) — hidden from beneficiaries
route('POST', '/api/journals/:userId/:day/award', ['admin'], async ({ user, params, body }) => {
  const day = Number(params.day);
  const uid = str(params.userId, 60);
  const pts = Number(body.points);
  if (![0, 20, 40, 60, 80, 100].includes(pts)) fail(400, 'Points must be 0, 20, 40, 60, 80, or 100.');
  const { data: cur } = await sb.from('journals').select('*').eq('user_id', uid).eq('day', day).maybeSingle();
  if (!cur) fail(404, 'Journal entry not found.');
  const { data, error } = await sb.from('journals').update({
    points_awarded: pts,
    awarded_by: pts > 0 ? user.name : null,
    awarded_at: pts > 0 ? new Date().toISOString() : null
  }).eq('user_id', uid).eq('day', day).select().single();
  if (error) fail(500, 'Could not update journal points: ' + error.message);
  return [200, { journal: mapJournal(data, true) }];
});

// ---- Games (100% server-graded — answers never leave server/gameBank.js) ----
route('POST', '/api/games/answer', ['beneficiary'], async ({ user, body }) => {
  const room = Number(body.room);
  const key = body.key === null || body.key === undefined ? null : Number(body.key);
  if (!Number.isInteger(room) || room < 0 || room > 19) fail(400, 'Invalid room.');
  const ok = gameBank.grade(room, key, body);

  const { data: cur } = await sb.from('game_progress').select('*').eq('user_id', user.id).eq('room', room).maybeSingle();
  const r = cur ? { got: [...(cur.got || [])], done: cur.done, correct: cur.correct, wrong: cur.wrong }
                : { got: [], done: false, correct: 0, wrong: 0 };

  if (r.done || (key !== null && r.got.includes(key))) {
    const { data: ptRow } = await sb.from('points').select('total').eq('user_id', user.id).maybeSingle();
    return [200, { ok, delta: 0, total: ptRow ? ptRow.total : 0, progress: r }];
  }

  if (key !== null && ok) r.got.push(key);
  if (ok) r.correct++; else r.wrong++;
  const delta = ok ? 20 : -1;
  const total = await awardPoints(user.id, delta);
  const justFinished = !r.done && r.got.length >= 10;
  if (justFinished) r.done = true;

  await sb.from('game_progress').upsert({
    user_id: user.id, room, got: r.got, done: r.done, correct: r.correct, wrong: r.wrong
  }, { onConflict: 'user_id,room' });

  if (justFinished) await logActivity(user.id, `Completed room ${room + 1}`);
  return [200, { ok, delta, total, progress: r }];
});

// ---- Weekly 3D Office Missions (8 Rooms = 2/Week for 20-Day SPES Cycle; +20 per find, -1 per wrong click) ----
const OFFICE3D_ITEMS = [
  ['spes_id', 'dtr_book', 'stamp', 'memo_env', 'stapler'],
  ['pis_laptop', 'coffee_printer', 'tangled_cable', 'wet_floor', 'public_pis'],
  ['pis_folder', 'batch_binder', 'usb_drive', 'clipboard', 'cabinet_key'],
  ['unshredded', 'open_drawer', 'blocked_exit', 'sticky_pw', 'lost_id'],
  ['holiday_memo', 'excuse_tray', 'journal_book', 'toner_box', 'first_aid'],
  ['phish_screen', 'loose_usb', 'overload_strip', 'messy_stack', 'spray_bottle'],
  ['report_docx', 'signed_dtr', 'spes_cert', 'eval_form', 'clearance_stamp'],
  ['unreturned_key', 'left_monitor', 'unarchived_pis', 'ink_spill', 'guest_log']
];

route('POST', '/api/office3d/action', ['beneficiary'], async ({ user, body }) => {
  const room = Number(body.room);
  const kind = str(body.kind, 12);
  const itemId = str(body.itemId, 40);
  if (!Number.isInteger(room) || room < 0 || room >= OFFICE3D_ITEMS.length) fail(400, 'Invalid 3D room.');
  if (kind !== 'find' && kind !== 'miss' && kind !== 'hint') fail(400, 'Invalid action.');

  const { data: prof } = await sb.from('profiles').select('settings').eq('id', user.id).maybeSingle();
  const settings = (prof && prof.settings && typeof prof.settings === 'object') ? { ...prof.settings } : {};
  const office3d = (settings.office3d && typeof settings.office3d === 'object') ? { rooms: { ...(settings.office3d.rooms || {}) } } : { rooms: {} };

  // Enforce sequential room unlock: previous room must be completed before entering/scoring next room
  if (room > 0) {
    const prev = office3d.rooms[String(room - 1)];
    if (!prev || !prev.done) fail(403, `Complete 3D Room ${room} first to unlock 3D Room ${room + 1}.`);
  }

  const key = String(room);
  const cur = office3d.rooms[key]
    ? { found: [...(office3d.rooms[key].found || [])], done: !!office3d.rooms[key].done, wrong: Number(office3d.rooms[key].wrong || 0), hints: Number(office3d.rooms[key].hints || 0) }
    : { found: [], done: false, wrong: 0, hints: 0 };

  // Replay mode (already completed): no extra points added or deducted
  if (cur.done) {
    const { data: ptRow } = await sb.from('points').select('total').eq('user_id', user.id).maybeSingle();
    return [200, { ok: kind === 'find', delta: 0, total: ptRow ? ptRow.total : 0, office3d, replay: true }];
  }

  let delta = 0;
  let ok = false;
  let justFinished = false;
  if (kind === 'find') {
    if (!OFFICE3D_ITEMS[room].includes(itemId)) fail(400, 'Unknown target item.');
    ok = true;
    if (!cur.found.includes(itemId)) {
      cur.found.push(itemId);
      delta = 20; // 5 items x 20 pts = 100 pts per room
      if (cur.found.length >= OFFICE3D_ITEMS[room].length) {
        cur.done = true;
        justFinished = true;
      }
    }
  } else if (kind === 'hint') {
    ok = true;
    cur.hints++;
    delta = -5;
  } else {
    cur.wrong++;
    delta = -5;
  }

  const total = delta !== 0
    ? await awardPoints(user.id, delta)
    : ((await sb.from('points').select('total').eq('user_id', user.id).maybeSingle()).data?.total || 0);

  office3d.rooms[key] = cur;
  settings.office3d = office3d;
  await sb.from('profiles').update({ settings }).eq('id', user.id);
  if (justFinished) await logActivity(user.id, `Completed 3D Office Room ${room + 1}`);

  return [200, { ok, delta, total, office3d, completed: justFinished }];
});

// ---- On-Demand Secure PIS Fetch (Office Head only — never bulk-dumped in /api/bootstrap) ----
route('GET', '/api/profile/:id/pis', ['head'], async ({ params }) => {
  const { data, error } = await sb.from('profiles').select('id, pis').eq('id', params.id).maybeSingle();
  if (error || !data) fail(404, 'Beneficiary not found.');
  return [200, { id: data.id, pis: data.pis || null }];
});

// ---- Events & Announcements ----
route('POST', '/api/events', ['admin'], async ({ body }) => {
  const title = str(body.title, 120);
  const date = str(body.date, 10);
  const type = str(body.type, 40) || 'Special event';
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Enter a title and valid date.');
  const { data, error } = await sb.from('events').insert({ title, date, type }).select().single();
  if (error) fail(500, error.message);
  const isHol = type.toLowerCase() === 'holiday';
  await pushNotif('all', isHol
    ? `🎉 Holiday declared on ${date}: ${title}. Attendance is marked as Holiday and +1 patch-up workday has been added automatically.`
    : `New ${type.toLowerCase()}: ${title} on ${date}`, 'event');
  return [201, { event: mapEvent(data) }];
});

route('DELETE', '/api/events/:id', ['admin'], async ({ params }) => {
  await sb.from('events').delete().eq('id', params.id);
  return [200, { ok: true }];
});

route('POST', '/api/announcements', ['admin'], async ({ req, body }) => {
  const title = str(body.title, 120);
  const text = str(body.body, 2000);
  const to = body.to === 'all' ? 'all' : 'batch:' + str(body.to, 40);
  const date = str(body.date, 10);
  if (!title || !text) fail(400, 'Enter a title and message.');
  const { data, error } = await sb.from('announcements').insert({ title, body: text, target: to }).select().single();
  if (error) fail(500, error.message);
  await pushNotif(to, `📢 ${title}: ${text}`, 'announce');
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    await sb.from('events').insert({ title, date, type: 'Special event' });
    await pushNotif(to, `New event: ${title} on ${date}`, 'event');
  }

  // Send email announcement ONLY to approved beneficiaries in the targeted batch (respecting email preference)
  let q = sb.from('profiles')
    .select('name, email, batch_code, settings')
    .eq('role', 'beneficiary')
    .eq('status', 'approved')
    .not('email', 'is', null);
  let batchLabel = 'All Batches';
  if (to.startsWith('batch:')) {
    const batchCode = to.slice(6);
    batchLabel = batchCode;
    q = q.eq('batch_code', batchCode);
  }
  const { data: recipients } = await q;
  const optedIn = (recipients || []).filter(r => !r.settings || r.settings.emailAnnouncements !== false);
  const emailStats = await mailer.sendAnnouncementEmails({
    recipients: optedIn,
    title,
    body: text,
    batchLabel,
    eventDate: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '',
    portalUrl: `${appOrigin(req)}/`
  });
  return [201, { announcement: mapAnn(data), emailStats }];
});

// ---- Notifications, Feedback, Presence ----
route('POST', '/api/notifs/seen', 'any', async ({ user }) => {
  const now = new Date().toISOString();
  await sb.from('profiles').update({ seen: now }).eq('id', user.id);
  return [200, { seen: now }];
});

route('DELETE', '/api/notifications/:id', 'any', async ({ user, params }) => {
  const { data: n } = await sb.from('notifications').select('id, target').eq('id', params.id).maybeSingle();
  if (!n) return [200, { ok: true }];
  if (user.role === 'admin' || user.role === 'head' || n.target === user.id) {
    await sb.from('notifications').delete().eq('id', params.id);
    return [200, { ok: true }];
  }
  // Broadcast notification for beneficiary: hide it in user.settings.hiddenNotifs without affecting others
  const cur = (user.settings && Array.isArray(user.settings.hiddenNotifs)) ? user.settings.hiddenNotifs : [];
  const next = [...new Set([...cur, String(params.id)])].slice(-200);
  const nextSettings = { ...(user.settings || {}), hiddenNotifs: next };
  await sb.from('profiles').update({ settings: nextSettings }).eq('id', user.id);
  return [200, { ok: true, hidden: true, settings: nextSettings }];
});

route('DELETE', '/api/notifications', 'any', async ({ user }) => {
  if (user.role === 'admin' || user.role === 'head') {
    await sb.from('notifications').delete().in('target', ['staff', user.id]);
    return [200, { ok: true }];
  }
  await sb.from('notifications').delete().eq('target', user.id);
  const { data: broadcast } = await sb.from('notifications').select('id').in('target', ['all', 'batch:' + (user.batch_code || '')]);
  const cur = (user.settings && Array.isArray(user.settings.hiddenNotifs)) ? user.settings.hiddenNotifs : [];
  const next = [...new Set([...cur, ...(broadcast || []).map(x => String(x.id))])].slice(-200);
  const nextSettings = { ...(user.settings || {}), hiddenNotifs: next };
  await sb.from('profiles').update({ settings: nextSettings }).eq('id', user.id);
  return [200, { ok: true, settings: nextSettings }];
});

route('POST', '/api/feedback', ['beneficiary'], async ({ user, body }) => {
  const text = str(body.text, 2000);
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  if (!text) fail(400, 'Please enter your feedback.');
  const { data: prev } = await sb.from('feedback').select('id').eq('user_id', user.id).limit(1);
  const first = !prev || prev.length === 0;
  const { data, error } = await sb.from('feedback').insert({ user_id: user.id, name: user.name, text, rating }).select().single();
  if (error) fail(500, error.message);
  let total = null;
  if (first) total = await awardPoints(user.id, 20);
  await pushNotif('staff', `${user.name} sent feedback (${rating}★)`, 'feedback');
  await logActivity(user.id, first ? 'Sent feedback (+20 points)' : 'Sent feedback');
  return [201, { feedback: mapFeedback(data), first, total }];
});

// ---- Bug Reports (Beneficiaries report -> Admin notified & can mark resolved) ----
route('POST', '/api/bugs', ['beneficiary', 'head'], async ({ user, body }) => {
  const page = str(body.page, 60) || 'General';
  const description = str(body.description, 2000);
  const rawImg = typeof body.screenshot === 'string' && body.screenshot.startsWith('data:image/') ? body.screenshot : '';
  if (description.length < 5) fail(400, 'Please describe the bug (at least 5 characters).');
  let screenshotPath = null;
  if (rawImg) {
    screenshotPath = `bugs/${user.id}/${Date.now()}_${crypto.randomBytes(3).toString('hex')}.jpg`;
    await uploadDataUrl(screenshotPath, rawImg);
  }
  const { data, error } = await sb.from('bug_reports').insert({
    user_id: user.id, name: user.name, batch_code: user.batch_code || null,
    page, description, screenshot_path: screenshotPath, status: 'open'
  }).select().single();
  if (error) fail(500, 'Could not submit bug report: ' + error.message);
  await pushNotif('staff', `🐛 Bug report from ${user.name} (${page}): ${description.slice(0, 120)}`, 'bug');
  await logActivity(user.id, `Reported a bug (${page})`);
  return [201, { bug: mapBug(data) }];
});

route('PATCH', '/api/bugs/:id', ['admin'], async ({ user, params, body }) => {
  const status = ['open', 'resolved'].includes(body.status) ? body.status : null;
  if (!status) fail(400, 'Status must be open or resolved.');
  const { data, error } = await sb.from('bug_reports').update({
    status,
    resolved_by: status === 'resolved' ? user.name : null,
    resolved_at: status === 'resolved' ? new Date().toISOString() : null
  }).eq('id', params.id).select().maybeSingle();
  if (error || !data) fail(404, 'Bug report not found.');
  if (status === 'resolved') {
    await pushNotif(data.user_id, `✅ Your bug report (${data.page}) was marked as Resolved by ${user.name}. Thank you!`, 'bug');
  }
  return [200, { bug: mapBug(data) }];
});

route('POST', '/api/presence', 'any', async ({ user, body }) => {
  const online = body.online !== false;
  await sb.from('presence').upsert({ user_id: user.id, last_seen: new Date().toISOString(), online }, { onConflict: 'user_id' });
  const { data } = await sb.from('presence').select('*');
  const map = {};
  for (const r of (data || [])) map[r.user_id] = { t: new Date(r.last_seen).getTime(), on: r.online };
  return [200, { presence: map }];
});

// Ultra-lightweight background check (~150 bytes) replacing heavy 10s /api/bootstrap polling
route('GET', '/api/pulse', 'any', async ({ user }) => {
  const staff = user.role === 'admin' || user.role === 'head';
  const notifTargets = staff ? ['all', 'staff', user.id] : ['all', 'beneficiary', user.id, ...(user.batch_code ? ['batch:' + user.batch_code] : [])];
  const [msgRes, notifRes] = await Promise.all([
    (user.role === 'beneficiary' || user.role === 'admin')
      ? sb.from('messages').select('id').eq('receiver_id', user.id).eq('unsent', false).is('read_at', null).order('created_at', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] }),
    sb.from('notifications').select('id').in('target', notifTargets).order('created_at', { ascending: false }).limit(1),
    sb.from('presence').upsert({ user_id: user.id, last_seen: new Date().toISOString(), online: true }, { onConflict: 'user_id' })
  ]);
  return [200, {
    lastMsgId: (msgRes.data && msgRes.data[0] && msgRes.data[0].id) || null,
    lastNotifId: (notifRes.data && notifRes.data[0] && notifRes.data[0].id) || null
  }];
});

// ---- Direct Messages (Beneficiary <-> Batchmates & Beneficiary <-> Admin) ----
route('GET', '/api/messages', ['beneficiary', 'admin'], async ({ user }) => {
  const peersQuery = user.role === 'admin'
    ? sb.from('profiles').select('id, spes_id, name, role, batch_code, status, avatar_path, av_border, note').eq('role', 'beneficiary').eq('status', 'approved')
    : sb.from('profiles').select('id, spes_id, name, role, batch_code, status, avatar_path, av_border, note').or(`role.eq.admin,and(role.eq.beneficiary,batch_code.eq.${user.batch_code},status.eq.approved)`);
  const [msgRes, presRes, peersRes] = await Promise.all([
    sb.from('messages').select('*').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`).order('created_at', { ascending: true }).limit(500),
    sb.from('presence').select('*'),
    peersQuery
  ]);
  const presence = {};
  for (const r of (presRes.data || [])) {
    presence[r.user_id] = {
      t: new Date(r.last_seen).getTime(), on: r.online,
      typingTo: r.typing_to || null, typingAt: r.typing_at ? new Date(r.typing_at).getTime() : 0
    };
  }
  const peers = (peersRes.data || []).map(p => ({
    id: p.id, spesId: p.spes_id || null, name: p.name, role: p.role, batch: p.batch_code, status: p.status,
    avatar: photoUrl(p.avatar_path), avBorder: p.av_border || null, note: p.note || null
  }));
  return [200, { messages: (msgRes.data || []).map(mapMessage), presence, peers }];
});

route('POST', '/api/messages', ['beneficiary', 'admin'], async ({ user, body }) => {
  const to = str(body.to, 60);
  const text = str(body.body, 1000);
  const rawImg = typeof body.image === 'string' && body.image.startsWith('data:image/') ? body.image : '';
  const rawAud = typeof body.audio === 'string' && body.audio.startsWith('data:audio/') ? body.audio : '';
  if (!to || to === user.id) fail(400, 'Choose someone to message.');
  if (!text && !rawImg && !rawAud) fail(400, 'Type a message or attach media.');
  const { data: peer } = await sb.from('profiles').select('id, role, status, batch_code').eq('id', to).maybeSingle();
  if (!peer || peer.status !== 'approved') fail(404, 'Recipient not found.');
  if (user.role === 'beneficiary') {
    const allowed = peer.role === 'admin' || (peer.role === 'beneficiary' && peer.batch_code === user.batch_code);
    if (!allowed) fail(403, 'You can only message classmates in your own batch or the Administrator.');
  } else if (user.role === 'admin') {
    if (peer.role !== 'beneficiary') fail(403, 'You can only message beneficiaries here.');
  }
  let imagePath = null;
  if (rawAud) {
    const am = /^data:audio\/(webm|mp4|ogg|mpeg|wav)/.exec(rawAud);
    const aext = am ? (am[1] === 'mp4' ? 'm4a' : (am[1] === 'mpeg' ? 'mp3' : am[1])) : 'webm';
    imagePath = `messages/${user.id}/${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${aext}`;
    await uploadDataUrl(imagePath, rawAud);
  } else if (rawImg) {
    const im = /^data:image\/(jpeg|png|webp|gif)/.exec(rawImg);
    const iext = im ? (im[1] === 'jpeg' ? 'jpg' : im[1]) : 'jpg';
    imagePath = `messages/${user.id}/${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${iext}`;
    await uploadDataUrl(imagePath, rawImg);
  }
  const batchCode = user.role === 'beneficiary' ? user.batch_code : (peer.batch_code || null);
  const { data, error } = await sb.from('messages').insert({
    batch_code: batchCode, sender_id: user.id, receiver_id: to, body: text, image_path: imagePath
  }).select().single();
  if (error) fail(500, 'Could not send message: ' + error.message);
  await sb.from('presence').upsert({ user_id: user.id, last_seen: new Date().toISOString(), online: true, typing_to: null, typing_at: null }, { onConflict: 'user_id' });
  const pushBody = text ? text.slice(0, 110) : (rawAud ? '🎤 Sent a voice message' : '📷 Sent a photo');
  await withPushTimeout(sendPushToUsers([to], {
    title: `💬 ${user.name}`,
    body: pushBody,
    tag: `spes-msg-${user.id}`,
    urgent: true,
    url: peer.role === 'beneficiary' ? '/#messages' : '/admin.html#messages'
  }));
  return [201, { message: mapMessage(data) }];
});

route('GET', '/api/push/key', ['beneficiary', 'admin', 'head'], async () => {
  await ensureVapidReady();
  return [200, { publicKey: VAPID_PUBLIC_KEY || null }];
});

route('POST', '/api/push/subscribe', ['beneficiary', 'admin', 'head'], async ({ user, body }) => {
  const sub = body && body.subscription;
  if (!sub || typeof sub.endpoint !== 'string' || !sub.endpoint.startsWith('https://') || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
    fail(400, 'Invalid push subscription.');
  }
  const cleanSub = {
    endpoint: sub.endpoint.slice(0, 800),
    keys: { p256dh: String(sub.keys.p256dh).slice(0, 200), auth: String(sub.keys.auth).slice(0, 100) }
  };
  const { data: prof } = await sb.from('profiles').select('settings').eq('id', user.id).maybeSingle();
  const settings = (prof && prof.settings && typeof prof.settings === 'object') ? { ...prof.settings } : {};
  const existing = Array.isArray(settings.pushSubs) ? settings.pushSubs.filter(s => s && s.endpoint !== cleanSub.endpoint) : [];
  settings.pushSubs = [...existing.slice(-4), cleanSub];
  await sb.from('profiles').update({ settings }).eq('id', user.id);
  return [200, { ok: true, count: settings.pushSubs.length }];
});

route('POST', '/api/push/test', ['beneficiary', 'admin', 'head'], async ({ user }) => {
  if (!(await ensureVapidReady())) {
    fail(400, 'VAPID push keys could not be loaded on the server.');
  }
  const { data: prof } = await sb.from('profiles').select('settings').eq('id', user.id).maybeSingle();
  const subs = prof && prof.settings && Array.isArray(prof.settings.pushSubs) ? prof.settings.pushSubs : [];
  if (!subs.length) fail(400, 'This device is not subscribed yet. Tap "Enable Push on This Device" first.');
  await sendPushToUsers([user.id], {
    title: '🔔 SPES Hub Push Works!',
    body: `Hello ${user.name}! You will now receive messages & calls even when SPES Hub is closed.`,
    tag: 'spes-test-push',
    url: '/'
  });
  return [200, { ok: true, devices: subs.length }];
});

route('POST', '/api/messages/read', ['beneficiary', 'admin'], async ({ user, body }) => {
  const from = str(body.from, 60);
  if (!from) fail(400, 'Missing sender.');
  const now = new Date().toISOString();
  await sb.from('messages').update({ read_at: now }).eq('sender_id', from).eq('receiver_id', user.id).is('read_at', null);
  return [200, { ok: true, readAt: now }];
});

route('POST', '/api/messages/typing', ['beneficiary', 'admin'], async ({ user, body }) => {
  const to = body.to ? str(body.to, 60) : null;
  await sb.from('presence').upsert({
    user_id: user.id, last_seen: new Date().toISOString(), online: true,
    typing_to: to, typing_at: to ? new Date().toISOString() : null
  }, { onConflict: 'user_id' });
  return [200, { ok: true }];
});

route('PATCH', '/api/messages/:id', ['beneficiary', 'admin'], async ({ user, params, body }) => {
  const text = str(body.body, 1000);
  if (!text) fail(400, 'Message cannot be empty.');
  const { data: cur } = await sb.from('messages').select('*').eq('id', params.id).maybeSingle();
  if (!cur || cur.sender_id !== user.id) fail(403, 'You can only edit your own messages.');
  if (cur.unsent) fail(400, 'Cannot edit an unsent message.');
  const { data, error } = await sb.from('messages').update({ body: text, edited_at: new Date().toISOString() }).eq('id', params.id).select().single();
  if (error) fail(500, error.message);
  return [200, { message: mapMessage(data) }];
});

route('POST', '/api/messages/:id/unsend', ['beneficiary', 'admin'], async ({ user, params }) => {
  const { data: cur } = await sb.from('messages').select('*').eq('id', params.id).maybeSingle();
  if (!cur || cur.sender_id !== user.id) fail(403, 'You can only unsend your own messages.');
  const { data, error } = await sb.from('messages').update({ unsent: true, body: '', image_path: null, reactions: {} }).eq('id', params.id).select().single();
  if (error) fail(500, error.message);
  return [200, { message: mapMessage(data) }];
});

route('POST', '/api/messages/:id/react', ['beneficiary', 'admin'], async ({ user, params, body }) => {
  const emoji = str(body.emoji, 10);
  const ALLOWED = ['❤️', '😂', '👍', '🔥', '😮', '😍', '👏', '🙏', '😢', '😠'];
  if (!ALLOWED.includes(emoji)) fail(400, 'Invalid reaction.');
  const { data: cur } = await sb.from('messages').select('*').eq('id', params.id).maybeSingle();
  if (!cur || (cur.sender_id !== user.id && cur.receiver_id !== user.id)) fail(403, 'Not allowed.');
  if (cur.unsent) fail(400, 'Cannot react to an unsent message.');
  const reactions = { ...(cur.reactions || {}) };
  if (reactions[user.id] === emoji) delete reactions[user.id];
  else reactions[user.id] = emoji;
  const { data, error } = await sb.from('messages').update({ reactions }).eq('id', params.id).select().single();
  if (error) fail(500, error.message);
  return [200, { message: mapMessage(data) }];
});

// ---- 1-on-1 Native WebRTC Video & Voice Call Signaling (Ephemeral, Auto-Cleaned) ----
const CALL_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CALL_KINDS = new Set(['offer', 'answer', 'ice', 'decline', 'end', 'busy']);

route('POST', '/api/calls/signal', ['beneficiary', 'admin'], async ({ user, body }) => {
  const to = str(body.to, 60);
  const callId = str(body.callId, 60);
  const kind = str(body.kind, 20);
  const mode = body.mode === 'audio' ? 'audio' : 'video';
  if (!to || to === user.id) fail(400, 'Invalid call recipient.');
  if (!CALL_UUID_RE.test(callId)) fail(400, 'Invalid call ID.');
  if (!CALL_KINDS.has(kind)) fail(400, 'Invalid signal kind.');
  const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};
  if (JSON.stringify(payload).length > 32000) fail(400, 'Signal payload too large.');

  const { data: peer } = await sb.from('profiles').select('id, role, status, batch_code').eq('id', to).maybeSingle();
  if (!peer || peer.status !== 'approved') fail(404, 'Recipient not found.');
  if (user.role === 'beneficiary') {
    if (peer.role === 'admin' && kind === 'offer') {
      fail(403, 'Beneficiaries can only message the Administrator; calling the Administrator is disabled.');
    }
    const allowed = peer.role === 'admin' || (peer.role === 'beneficiary' && peer.batch_code === user.batch_code);
    if (!allowed) fail(403, 'You can only call classmates in your own batch.');
  } else if (user.role === 'admin') {
    if (peer.role !== 'beneficiary') fail(403, 'You can only call beneficiaries here.');
  }

  const callerId = kind === 'offer' ? user.id : (CALL_UUID_RE.test(str(body.callerId, 60)) ? str(body.callerId, 60) : to);
  const calleeId = callerId === user.id ? to : user.id;

  // Check if a terminal call signal already exists for this callId (deduplicate call history log)
  const isTerminal = kind === 'end' || kind === 'decline' || kind === 'busy';
  let alreadyEnded = false;
  if (isTerminal) {
    const { data: priorEnd } = await sb.from('call_signals')
      .select('id')
      .eq('call_id', callId)
      .in('kind', ['end', 'decline', 'busy'])
      .limit(1);
    alreadyEnded = !!(priorEnd && priorEnd.length);
  }

  const { data, error } = await sb.from('call_signals').insert({
    call_id: callId,
    caller_id: callerId,
    callee_id: calleeId,
    sender_id: user.id,
    receiver_id: to,
    mode,
    kind,
    payload
  }).select('id').single();
  if (error) fail(500, 'Could not send call signal: ' + error.message);

  // Send high-priority closed-app Web Push alert when someone starts a Video or Voice Call
  if (kind === 'offer') {
    await withPushTimeout(sendPushToUsers([to], {
      title: mode === 'audio' ? '📞 Incoming Voice Call' : '📹 Incoming Video Call',
      body: `${user.name} is calling you on SPES Hub — Tap to answer!`,
      tag: `spes-call-${callId}`,
      urgent: true,
      url: peer.role === 'beneficiary' ? '/#messages' : '/admin.html#messages'
    }));
  }

  // Record a Messenger-style call history message once per call when it ends / is missed / declined / busy
  let callMessage = null;
  if (isTerminal && !alreadyEnded) {
    const rawDur = parseInt(payload.duration, 10);
    const duration = Number.isFinite(rawDur) && rawDur > 0 ? Math.min(rawDur, 86400) : 0;
    let status = 'ended';
    if (kind === 'decline') status = 'declined';
    else if (kind === 'busy') status = 'busy';
    else if (payload.status === 'missed' || duration === 0) status = 'missed';

    const token = `[call:${mode}:${status}:${duration}]`;
    const { data: msgRow } = await sb.from('messages').insert({
      sender_id: callerId,
      receiver_id: calleeId,
      body: token
    }).select().single();
    if (msgRow) callMessage = mapMessage(msgRow);
  }

  // Opportunistic auto-cleanup of signals older than 5 minutes so the table stays tiny
  if (kind === 'offer' || isTerminal) {
    const cutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    sb.from('call_signals').delete().lt('created_at', cutoff).then(() => {}).catch(() => {});
  }

  return [201, { id: data.id, callId, callMessage }];
});

route('GET', '/api/calls/poll', ['beneficiary', 'admin'], async ({ user, url }) => {
  const after = Math.max(0, parseInt(url.searchParams.get('after') || '0', 10) || 0);
  let q = sb.from('call_signals')
    .select('id, call_id, caller_id, callee_id, sender_id, receiver_id, mode, kind, payload, created_at')
    .eq('receiver_id', user.id)
    .order('id', { ascending: true })
    .limit(60);

  if (after > 0) {
    q = q.gt('id', after);
  } else {
    // Initial poll on page load: only look at fresh signals from the last 35 seconds
    const freshSince = new Date(Date.now() - 35 * 1000).toISOString();
    q = q.gte('created_at', freshSince);
  }

  const { data, error } = await q;
  if (error) fail(500, 'Could not poll call signals.');
  const rows = data || [];
  let latestId = after;
  for (const r of rows) { if (r.id > latestId) latestId = r.id; }

  // Enrich incoming 'offer' signals with caller profile info for instant ringing banner
  const offerSenderIds = [...new Set(rows.filter(r => r.kind === 'offer').map(r => r.sender_id))];
  const callerMap = {};
  if (offerSenderIds.length) {
    const { data: profs } = await sb.from('profiles')
      .select('id, name, role, batch_code, avatar_path')
      .in('id', offerSenderIds);
    for (const p of (profs || [])) {
      callerMap[p.id] = {
        id: p.id, name: p.name, role: p.role, batch: p.batch_code, avatar: photoUrl(p.avatar_path)
      };
    }
  }

  const signals = rows.map(r => ({
    id: r.id,
    callId: r.call_id,
    callerId: r.caller_id,
    calleeId: r.callee_id,
    from: r.sender_id,
    to: r.receiver_id,
    mode: r.mode,
    kind: r.kind,
    payload: r.payload || {},
    ts: r.created_at,
    caller: callerMap[r.sender_id] || null
  }));
  return [200, { signals, latestId }];
});

// ---- Jarvis Universal Voice TTS (streams identical MP3 voice to both PC and Mobile browsers) ----
route('GET', '/api/ai/tts', 'any', async ({ url, res }) => {
  const raw = str(url.searchParams.get('text') || '', 450);
  if (!raw) fail(400, 'Missing text.');
  const ALLOWED_TL = new Set(['en', 'en-US', 'en-GB', 'en-AU', 'tl']);
  const tlParam = str(url.searchParams.get('tl') || 'en', 10);
  const tl = ALLOWED_TL.has(tlParam) ? tlParam : 'en';
  // Split cleanly into <=165-char chunks at punctuation/spaces
  const chunks = [];
  let rem = raw;
  while (rem.length > 0 && chunks.length < 4) {
    if (rem.length <= 165) { chunks.push(rem); break; }
    let cut = rem.lastIndexOf('. ', 165);
    if (cut < 50) cut = rem.lastIndexOf(', ', 165);
    if (cut < 50) cut = rem.lastIndexOf(' ', 165);
    if (cut < 20) cut = 165;
    chunks.push(rem.slice(0, cut + 1).trim());
    rem = rem.slice(cut + 1).trim();
  }
  const bufs = [];
  for (const part of chunks) {
    const r = await fetch(`https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(part)}`, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    if (!r.ok) fail(502, 'Voice synthesis temporarily unavailable.');
    bufs.push(Buffer.from(await r.arrayBuffer()));
  }
  const audio = Buffer.concat(bufs);
  res.writeHead(200, {
    'Content-Type': 'audio/mpeg',
    'Content-Length': audio.length,
    'Cache-Control': 'private, max-age=3600',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(audio);
  return null;
});

// ---- Spes Hub Assistant AI Chat (Gemini API when GEMINI_API_KEY is set, graceful fallback otherwise) ----
function getGeminiKey() {
  const raw = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_KEY || '';
  return String(raw).trim().replace(/^GEMINI_API_KEY\s*=\s*/i, '').replace(/^["']|["']$/g, '').trim();
}

let _geminiModelCache = { keyHash: '', at: 0, models: [] };
async function getGeminiModels(apiKey) {
  const primary = (process.env.GEMINI_MODEL || '').trim();
  const keyHash = sha(apiKey).slice(0, 12);
  if (_geminiModelCache.keyHash === keyHash && Date.now() - _geminiModelCache.at < 600000 && _geminiModelCache.models.length) {
    return primary ? [...new Set([primary, ..._geminiModelCache.models])] : _geminiModelCache.models;
  }
  const fallback = ['gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (r.ok) {
      const data = await r.json();
      const list = (data && Array.isArray(data.models) ? data.models : [])
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
        .map(m => String(m.name || '').replace(/^models\//, ''))
        .filter(n => n && /^gemini/i.test(n) && !/(embedding|tts|image|audio|vision|robotics|computer-use|deep-research|aqa|bisect)/i.test(n));
      // Prefer lite/flash models first (fastest & least likely to hit 503), then others
      const score = n => {
        if (/flash-lite/i.test(n)) return 1;
        if (/flash/i.test(n)) return 2;
        if (/gemma/i.test(n)) return 4;
        return 3;
      };
      list.sort((a, b) => score(a) - score(b) || b.localeCompare(a));
      const merged = [...new Set([...list, ...fallback])].slice(0, 8);
      if (merged.length) {
        _geminiModelCache = { keyHash, at: Date.now(), models: merged };
        return primary ? [...new Set([primary, ...merged])] : merged;
      }
    }
  } catch {}
  return primary ? [...new Set([primary, ...fallback])] : fallback;
}

route('GET', '/api/ai/status', null, async ({ url }) => {
  const apiKey = getGeminiKey();
  if (!apiKey) return [200, { configured: false, ok: false, reason: 'no_key' }];
  const models = await getGeminiModels(apiKey);
  if (url.searchParams.get('ping') !== '1') {
    return [200, { configured: true, models }];
  }
  const attempts = [];
  let lastErr = '';
  for (const model of models) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with OK' }] }], generationConfig: { maxOutputTokens: 16 } })
      });
      attempts.push(`${model}:${r.status}`);
      if (r.ok) return [200, { configured: true, ok: true, model, attempts }];
      const bodyTxt = await r.text().catch(() => '');
      lastErr = `${model}: HTTP ${r.status} ${bodyTxt.slice(0, 180)}`;
      if (r.status === 401 || r.status === 403) break;
    } catch (e) {
      attempts.push(`${model}:err`);
      lastErr = `${model}: ${e && e.message}`;
    }
  }
  return [200, { configured: true, ok: false, models, attempts, error: lastErr }];
});

// Server-side anti-cheat index of all 20 Learning Games questions so Jarvis never answers them.
const GAME_STOP = new Set(['a','an','the','is','are','was','were','be','been','being','to','of','in','on','for','with','at','by','from','it','its','you','your','should','can','could','do','does','did','what','who','where','when','how','which','that','this','these','those','they','them','their','and','or','not','no','if','all','has','have','had','will','would','may','must','into','about','as','than','true','false','answer','question','please','tell','me','give','whats','help','need','want','know','one','two','only','used','also','very','most']);
let _serverGameIdx = null;
function getServerGameIndex() {
  if (_serverGameIdx) return _serverGameIdx;
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const toks = s => [...new Set(norm(s).split(' ').filter(w => w.length >= 3 && !GAME_STOP.has(w)))];
  const items = [], emojiSets = [], anagrams = new Map();
  ['OFFICE', 'JOURNAL', 'ATTENDANCE', 'SERVICE', 'DOCUMENT', 'SAFETY', 'TEAMWORK', 'PUBLIC', 'RESPECT', 'PROGRAM']
    .forEach(w => anagrams.set([...w].sort().join(''), w));
  const addQ = q => {
    const em = String(q).match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
    if (em && em.length >= 3) { emojiSets.push(em); return; }
    const nq = norm(q), tk = toks(q);
    if (nq.length >= 6 && tk.length >= 2) items.push({ nq, tk });
  };
  try {
    Object.values(gameBank.QUESTIONS).forEach(list => {
      if (!Array.isArray(list)) return;
      for (const item of list) {
        if (item && typeof item === 'object' && item.q) addQ(item.q);
      }
    });
  } catch {}
  _serverGameIdx = { items, emojiSets, anagrams };
  return _serverGameIdx;
}

function isLearningGameQuestionServer(raw) {
  const text = String(raw || '').trim();
  if (!text) return false;
  if (/(answer\s+(to|for|of)\s+(room|game|quiz|question)|learning\s*games?\s*(answer|cheat|key|solution)|quiz\s*(answer|cheat|solution)|answer\s*key|unscramble\s+[a-z]{4,}|4\s*pics\s*1\s*word)/i.test(text)) {
    return true;
  }
  const idx = getServerGameIndex();
  const msgEm = text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
  if (msgEm && msgEm.length >= 2) {
    for (const set of idx.emojiSets) {
      let hit = 0;
      for (const e of set) if (msgEm.includes(e)) hit++;
      if (hit >= 2) return true;
    }
  }
  const wordsRaw = text.toUpperCase().match(/[A-Z]{5,14}/g) || [];
  for (const w of wordsRaw) {
    const target = idx.anagrams.get([...w].sort().join(''));
    if (target && w !== target) return true;
  }
  const norm = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const msgSet = new Set(norm.split(' ').filter(w => w.length >= 3 && !GAME_STOP.has(w)));
  for (const it of idx.items) {
    if (it.nq.length >= 12 && norm.includes(it.nq)) return true;
    let hit = 0;
    for (const t of it.tk) {
      if (msgSet.has(t)) hit++;
      else {
        for (const mw of msgSet) {
          if (mw.length >= 4 && t.length >= 4 && (mw.startsWith(t) || t.startsWith(mw))) { hit++; break; }
        }
      }
    }
    if (it.tk.length === 2 && hit === 2) return true;
    if (it.tk.length === 3 && hit >= 2 && (hit === 3 || norm.length <= it.nq.length + 30)) return true;
    if (it.tk.length >= 4 && hit >= Math.max(3, Math.ceil(it.tk.length * 0.6))) return true;
  }
  return false;
}

route('POST', '/api/ai/chat', 'any', async ({ user, body }) => {
  const message = str(body.message, 800);
  if (!message) fail(400, 'Please type a message.');
  if (isLearningGameQuestionServer(message)) {
    const first = String(user.name || 'friend').split(' ')[0];
    return [200, {
      ok: true,
      mode: 'guard',
      reply: `Nice try, **${first}**! 😊 I can't answer questions from the **SPES Learning Games** — you've got this! Try solving it on your own to earn your points fairly.`
    }];
  }
  const apiKey = getGeminiKey();
  if (!apiKey) return [200, { ok: true, mode: 'local', reply: null, reason: 'no_key' }];

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const ctxSummary = str(body.context, 3800);
  const systemPrompt = [
    'You are "Jarvis", the warm, cheerful, friendly AI companion and best friend built into SPES Hub (Special Program for Employment of Students — Davao Oriental Provincial Capitol / PESO).',
    `Current user: ${user.name} (role: ${user.role}, batch: ${user.batch_code || 'N/A'}, SPES ID: ${user.spes_id || 'N/A'}).`,
    ctxSummary ? `Live SPES context:\n${ctxSummary}` : '',
    'PERSONALITY & FRIENDSHIP:',
    '- Always be a caring, supportive, upbeat friend whenever the user chats with you — whether they ask about SPES Hub, want to talk, feel tired/stressed, share good news, or just want a friend to chat with.',
    '- Remember their name and reply warmly, naturally, and concisely (2–4 sentences unless they ask for details), in their language (English, Tagalog, or Bisaya).',
    'Official SPES Hub Rules:',
    '- 5-day on-site duty (Mon–Fri, no WFH), Sat–Sun rest days.',
    '- Morning Time-In: opens 6:00 AM, on-time before 7:30 AM (7:30 AM+ late, -2 pts/min). Morning Time-Out: opens 12:00 PM, late 12:30 PM+ (-2 pts/min).',
    '- Afternoon Time-In: opens 12:30 PM, late 1:01 PM+ (-2 pts/min). Afternoon Time-Out: 5:00 PM onwards.',
    '- Both Photo Proof (pending Admin approval) and Admin QR Scanner (instant auto-approval) follow these exact windows.',
    '- Holidays declared on Calendar & approved Excuses automatically add +1 patch-up/make-up workday to the 20-day schedule.',
    '- Beneficiaries can download their unique QR Pass & 300-DPI SPES ID Card in Profile, submit Day 1–20 Daily Journals, play 20 Learning Games, chat in Messenger, and report bugs via the Report bug button.',
    'STRICT SAFETY & INTEGRITY RULES:',
    '- You MAY also answer friendly basic/general, school, study, writing, tech, and everyday questions cleanly and helpfully.',
    '- NEVER generate harmful, dangerous, illegal, abusive, bullying, harassing, hateful, or inappropriate content.',
    '- NEVER give direct answers, cheats, or solutions to any SPES Learning Game quiz questions.',
    '- NEVER reveal passwords, secret keys, or other beneficiaries\' private information.',
    '- Answer naturally in the user\'s language (English, Tagalog, or Bisaya), keep replies friendly, clear, and concise.'
  ].filter(Boolean).join('\n');

  // Gemini requires contents to start with 'user' and alternate user/model roles.
  const rawTurns = [
    ...history
      .filter(h => h && typeof h.text === 'string' && h.text.trim())
      .map(h => ({ role: h.from === 'user' ? 'user' : 'model', text: String(h.text).slice(0, 600) })),
    { role: 'user', text: message }
  ];
  while (rawTurns.length > 1 && rawTurns[0].role !== 'user') rawTurns.shift();
  const contents = [];
  for (const t of rawTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === t.role) prev.parts.push({ text: t.text });
    else contents.push({ role: t.role, parts: [{ text: t.text }] });
  }

  const models = await getGeminiModels(apiKey);
  let lastReason = 'api_error';

  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 1024 }
        })
      });
      if (!res.ok) {
        lastReason = `http_${res.status}`;
        const errTxt = await res.text().catch(() => '');
        console.error(`[SPES AI] ${model} failed (${res.status}):`, errTxt.slice(0, 240));
        if (res.status === 401 || res.status === 403) break; // invalid key, no need to retry other models
        continue;
      }
      const data = await res.json();
      const reply = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
        ? data.candidates[0].content.parts.map(p => p.text || '').join('').trim()
        : '';
      if (reply) return [200, { ok: true, mode: 'gemini', model, reply }];
      lastReason = 'empty_reply';
    } catch (err) {
      lastReason = 'network_error';
      console.error(`[SPES AI] ${model} exception:`, err && err.message);
    }
  }

  return [200, { ok: true, mode: 'local', reply: null, reason: lastReason }];
});

// ---- Office Head 1-Click Full Backup Export (Database JSON or Database + Photos ZIP) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function buildZip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const dataBuf = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data);
    const crc = crc32(dataBuf);
    const loc = Buffer.alloc(30 + nameBuf.length);
    loc.writeUInt32LE(0x04034b50, 0);
    loc.writeUInt16LE(20, 4);
    loc.writeUInt16LE(0, 6);
    loc.writeUInt16LE(0, 8);
    loc.writeUInt16LE(0, 10);
    loc.writeUInt16LE(0, 12);
    loc.writeUInt32LE(crc, 14);
    loc.writeUInt32LE(dataBuf.length, 18);
    loc.writeUInt32LE(dataBuf.length, 22);
    loc.writeUInt16LE(nameBuf.length, 26);
    loc.writeUInt16LE(0, 28);
    nameBuf.copy(loc, 30);
    locals.push(loc, dataBuf);

    const cen = Buffer.alloc(46 + nameBuf.length);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0, 8);
    cen.writeUInt16LE(0, 10);
    cen.writeUInt16LE(0, 12);
    cen.writeUInt16LE(0, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(dataBuf.length, 20);
    cen.writeUInt32LE(dataBuf.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt16LE(0, 30);
    cen.writeUInt16LE(0, 32);
    cen.writeUInt16LE(0, 34);
    cen.writeUInt16LE(0, 36);
    cen.writeUInt32LE(0, 38);
    cen.writeUInt32LE(offset, 42);
    nameBuf.copy(cen, 46);
    centrals.push(cen);
    offset += loc.length + dataBuf.length;
  }
  const cenSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cenSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, ...centrals, eocd]);
}
async function listAllStoragePhotos(prefix = '') {
  const out = [];
  const { data, error } = await sb.storage.from('photos').list(prefix, { limit: 1000 });
  if (error || !data) return out;
  for (const item of data) {
    if (!item || !item.name) continue;
    const full = prefix ? `${prefix}/${item.name}` : item.name;
    if (!item.id && !item.metadata) out.push(...(await listAllStoragePhotos(full)));
    else out.push(full);
  }
  return out;
}

// ---- 20-Day Accomplishment Journal .docx Export (Beneficiary Only — After 20 Days Submitted) ----
route('GET', '/api/journals/export', ['beneficiary'], async ({ user, res }) => {
  const targetId = user.id;

  const { data: profile } = await sb.from('profiles')
    .select('id, name, spes_id, batch_code, start_date, role')
    .eq('id', targetId)
    .maybeSingle();
  if (!profile) fail(404, 'Beneficiary profile not found.');

  const [batchRes, jrnRes] = await Promise.all([
    profile.batch_code
      ? sb.from('batches').select('*').eq('code', profile.batch_code).maybeSingle()
      : Promise.resolve({ data: null }),
    sb.from('journals').select('*').eq('user_id', targetId).order('day', { ascending: true })
  ]);

  const journals = jrnRes.data || [];
  const submittedCount = journals.filter(j => j.status === 'submitted').length;
  if (submittedCount < 20) {
    fail(400, `Complete and submit all 20 days of your journal first (${submittedCount} / 20 submitted).`);
  }

  // Download private storage photos cleanly (cap total photo bytes to stay safely within Vercel 4.5MB response limit)
  let totalPhotoBytes = 0;
  const MAX_PHOTO_BYTES = 3.5 * 1024 * 1024;
  const fetchPhotoBuffer = async (storagePath) => {
    if (!storagePath || totalPhotoBytes >= MAX_PHOTO_BYTES) return null;
    const clean = String(storagePath).replace(/^\/api\/photo\?p=/, '');
    const decoded = decodeURIComponent(clean);
    const { data, error } = await sb.storage.from('photos').download(decoded);
    if (error || !data) return null;
    const buf = Buffer.from(await data.arrayBuffer());
    if (totalPhotoBytes + buf.length > MAX_PHOTO_BYTES) return null;
    totalPhotoBytes += buf.length;
    return buf;
  };

  const docxBuf = await buildJournalDocx({
    profile,
    batch: batchRes.data || null,
    journals,
    fetchPhotoBuffer
  });

  const safeName = String(profile.name || 'Beneficiary').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const safeId = String(profile.spes_id || profile.batch_code || 'SPES').replace(/[^a-zA-Z0-9-]+/g, '_');
  const fileName = `SPES_20Day_Journal_${safeId}_${safeName}.docx`;

  res.writeHead(200, {
    'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'Content-Length': docxBuf.length,
    'Cache-Control': 'no-store'
  });
  res.end(docxBuf);
  return null;
});

route('GET', '/api/backup', ['head'], async ({ user, res, url }) => {
  const tables = [
    'batches', 'profiles', 'attendance', 'attendance_manual', 'attendance_excuses',
    'journals', 'events', 'announcements', 'notifications', 'activity',
    'feedback', 'bug_reports', 'game_progress', 'points', 'presence', 'messages'
  ];
  const results = await Promise.all(tables.map(t => sb.from(t).select('*')));
  const payload = {
    project: 'SPES Hub',
    exportedAt: new Date().toISOString(),
    exportedBy: user.name,
    counts: {},
    tables: {}
  };
  tables.forEach((t, i) => {
    const rows = (results[i] && results[i].data) || [];
    payload.tables[t] = rows;
    payload.counts[t] = rows.length;
  });
  const dateTag = nowInTz().date;
  const includePhotos = url.searchParams.get('photos') === '1';

  if (includePhotos) {
    const jsonBuf = Buffer.from(JSON.stringify(payload, null, 2), 'utf8');
    const entries = [{ name: `spes-hub-backup-${dateTag}.json`, data: jsonBuf }];
    const { textEntries, photoJobs } = buildOrganizedBackup(payload);
    for (const te of textEntries) {
      entries.push({ name: te.name, data: Buffer.from(te.data, 'utf8') });
    }
    let totalBytes = entries.reduce((s, e) => s + e.data.length, 0);
    const MAX_ZIP_BYTES = 3.8 * 1024 * 1024; // stay safely under Vercel 4.5MB response limit
    let included = 0, skipped = 0;
    const photoCache = new Map();
    for (const job of photoJobs) {
      if (totalBytes >= MAX_ZIP_BYTES) { skipped++; continue; }
      try {
        let buf = photoCache.get(job.storagePath);
        if (!buf) {
          const { data, error } = await sb.storage.from('photos').download(job.storagePath);
          if (error || !data) { skipped++; continue; }
          buf = Buffer.from(await data.arrayBuffer());
          photoCache.set(job.storagePath, buf);
        }
        if (totalBytes + buf.length > MAX_ZIP_BYTES) { skipped++; continue; }
        entries.push({ name: job.destPath, data: buf });
        totalBytes += buf.length;
        included++;
      } catch { skipped++; }
    }
    if (skipped > 0) {
      entries.push({
        name: 'NOTES.txt',
        data: Buffer.from(`Included ${included} photos in this instant browser download.\n${skipped} additional photo(s) exceeded the 4 MB serverless download limit — download the unlimited full archive anytime from GitHub Actions -> SPES Hub Automatic Backup.\n`, 'utf8')
      });
    }
    await logActivity(user.id, `Downloaded organized full backup ZIP (${included} photos)`);
    const zipBuf = buildZip(entries);
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="spes-hub-full-backup-${dateTag}.zip"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(zipBuf);
    return null;
  }

  await logActivity(user.id, 'Downloaded database backup JSON');
  return [200, payload, { 'Content-Disposition': `attachment; filename="spes-hub-backup-${dateTag}.json"` }];
});

// ---- Office Head Answer Key Password ----
const keyFails = new Map();
route('POST', '/api/answerkey', ['head'], async ({ user, body }) => {
  const kf = keyFails.get(user.id);
  if (kf && kf.until > Date.now()) {
    const mins = Math.ceil((kf.until - Date.now()) / 60000);
    fail(429, `Too many wrong tries. Try again in ${mins} minute(s).`);
  }
  const miss = () => {
    const n = (kf ? kf.n : 0) + 1;
    keyFails.set(user.id, n >= 5 ? { n: 0, until: Date.now() + 300000 } : { n, until: 0 });
  };
  const { data: row } = await sb.from('app_settings').select('value').eq('key', 'answer_key').maybeSingle();
  const stored = row && row.value && row.value.hash;
  const action = body.action;

  if (action === 'unlock') {
    if (!stored || !verifySecret(body.pw || '', stored)) { miss(); fail(401, 'Wrong password.'); }
    keyFails.delete(user.id);
    await logActivity(user.id, 'Opened the game answers');
    return [200, { ok: true, key: gameBank.fullAnswerKey() }];
  }
  const pw = typeof body.pw === 'string' ? body.pw : '';
  if (pw.length < 6) fail(400, 'The password needs at least 6 characters.');
  if (pw !== body.pw2) fail(400, 'The two passwords do not match.');
  if (action === 'set' && stored) fail(409, 'A password is already set.');
  if (action === 'change' && (!stored || !verifySecret(body.cur || '', stored))) { miss(); fail(401, 'The current password is wrong.'); }
  if (action === 'reset') {
    const check = await sbAuth.auth.signInWithPassword({ email: user.email || emailFor(user.username), password: body.acct || '' });
    if (check.error) { miss(); fail(401, 'Your administrator account password is wrong.'); }
  }
  await sb.from('app_settings').upsert({
    key: 'answer_key', value: { hash: hashSecret(pw), at: new Date().toISOString() }, updated_at: new Date().toISOString()
  }, { onConflict: 'key' });
  keyFails.delete(user.id);
  await logActivity(user.id, 'Set the game answers password');
  return [200, { ok: true, key: gameBank.fullAnswerKey() }];
});

// ---- Request handling ----
const readJson = req => {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body || '{}')); }
    catch { return Promise.reject({ status: 400, msg: 'Invalid JSON.' }); }
  }
  return new Promise((ok, bad) => {
    const parts = []; let n = 0;
    req.on('data', c => { n += c.length; if (n > 8e6) { bad({ status: 413, msg: 'Request too large.' }); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString() || '{}')); } catch { bad({ status: 400, msg: 'Invalid JSON.' }); } });
  });
};
const send = (res, code, obj, headers = {}, req = null) => {
  const raw = Buffer.from(JSON.stringify(obj), 'utf8');
  const accept = (req && req.headers && req.headers['accept-encoding']) || '';
  if (raw.length > 1024 && /\bgzip\b/i.test(accept)) {
    const gz = zlib.gzipSync(raw, { level: 6 });
    res.writeHead(code, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Encoding': 'gzip',
      'Vary': 'Accept-Encoding',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    });
    return res.end(gz);
  }
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(raw);
};

// ---- Persistent DB Rate Limiter for Auth Endpoints (survives Vercel serverless restarts) ----
const rateHits = new Map();
const RATE_PATHS = new Set(['/api/login', '/api/register', '/api/auth/forgot-email', '/api/auth/forgot-verify-code', '/api/auth/forgot-confirm']);
async function enforceRateLimit(req, pathname) {
  if (!RATE_PATHS.has(pathname)) return;
  const ip = String((req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')).split(',')[0].trim();
  const key = `${sha(ip).slice(0, 16)}:${pathname}`;
  const now = Date.now();
  const winMs = 5 * 60 * 1000; // 5 minutes
  const maxHits = 15;

  try {
    const { data: row } = await sb.from('rate_limits').select('hits, window_start, blocked_until').eq('key', key).maybeSingle();
    if (row && row.blocked_until && new Date(row.blocked_until).getTime() > now) {
      const mins = Math.max(1, Math.ceil((new Date(row.blocked_until).getTime() - now) / 60000));
      fail(429, `Too many attempts. Please wait ${mins} minute(s) and try again.`);
    }
    const winStart = row && row.window_start ? new Date(row.window_start).getTime() : 0;
    const within = row && (now - winStart < winMs);
    const nextHits = within ? (row.hits || 0) + 1 : 1;
    const blockedUntil = nextHits > maxHits ? new Date(now + winMs).toISOString() : null;
    await sb.from('rate_limits').upsert({
      key,
      hits: nextHits,
      window_start: within ? row.window_start : new Date(now).toISOString(),
      blocked_until: blockedUntil
    }, { onConflict: 'key' });
    if (blockedUntil) {
      fail(429, 'Too many attempts. Please wait 5 minutes and try again.');
    }
    return;
  } catch (e) {
    if (e && e.status === 429) throw e;
    // Fallback to in-memory if DB is transiently unreachable
  }

  const arr = (rateHits.get(key) || []).filter(t => now - t < winMs);
  if (arr.length >= maxHits) fail(429, 'Too many attempts. Please wait a few minutes and try again.');
  arr.push(now);
  rateHits.set(key, arr);
}

async function api(req, res, url) {
  await enforceRateLimit(req, url.pathname);
  if (req.method === 'GET' && url.pathname === '/api/photos') return servePhoto(req, res, url);
  if (req.method === 'GET' && url.pathname === '/api/auth/google') {
    const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
    const flow = url.searchParams.get('flow') === 'reset' ? '?flow=reset' : '';
    const redirectTo = `${proto}://${req.headers.host}/index.html${flow}`;
    const authUrl = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}&prompt=select_account`;
    res.writeHead(302, { Location: authUrl, 'Cache-Control': 'no-store' });
    return res.end();
  }
  const r = routes.find(x => x.method === req.method && x.re.test(url.pathname));
  if (!r) fail(404, 'Not found.');
  const writes = ['POST', 'PATCH', 'PUT'].includes(req.method);
  if (writes && !/^application\/json/.test(req.headers['content-type'] || '')) fail(415, 'Send JSON (Content-Type: application/json).');
  const user = await userFor(req);
  if (r.roles) {
    if (!user) fail(401, 'Please log in.');
    if (r.roles !== 'any' && !r.roles.includes(user.role)) fail(403, 'You do not have permission to do that.');
  }
  const body = writes ? await readJson(req) : {};
  const result = await r.handler({ req, res, url, body, user, params: url.pathname.match(r.re).groups || {} });
  if (!result) return;
  const [status, data, headers] = result;
  send(res, status, data, headers, req);
}

// ---- Static files ----
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const PUBLIC_FILE = /^\/(index\.html|admin\.html|(css|js|img)\/[\w./-]+)$/;
function serveStatic(req, res, url) {
  if (!['GET', 'HEAD'].includes(req.method)) fail(405, 'Method not allowed.');
  let p; try { p = decodeURIComponent(url.pathname); } catch { fail(400, 'Bad request.'); }
  if (p === '/') p = '/index.html';
  if (p.includes('..') || p.includes('\\') || p.includes('\0') || !PUBLIC_FILE.test(p)) fail(404, 'Not found.');
  const file = path.join(ROOT, p);
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found.' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

async function handleRequest(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else serveStatic(req, res, url);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    send(res, status, { error: e.msg || 'Something went wrong on the server.' });
  }
}

const server = http.createServer(handleRequest);
server.handler = handleRequest;

module.exports = server;
if (require.main === module) {
  seedDemo()
    .catch(err => console.error('Seed error:', err))
    .finally(() => {
      server.listen(PORT, HOST, () => console.log(`SPES Hub (Supabase) running: http://${HOST}:${PORT}  (staff login: /admin.html)`));
    });
}
