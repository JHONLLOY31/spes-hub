// In-memory state cache + HTTP API client backed by the Node.js / Supabase server.
window.SPES = window.SPES || {};

SPES.DB = {
  _store: {},
  get(key, fallback) {
    return key in this._store && this._store[key] !== undefined ? this._store[key] : fallback;
  },
  set(key, value) {
    this._store[key] = value;
    return true;
  },
  clear() {
    this._store = {};
    try { sessionStorage.removeItem('spes_boot_v1:' + (window.SPES_PORTAL || 'user')); } catch {}
  },
  id() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
};

SPES.API = {
  async req(method, path, body) {
    try {
      const res = await fetch(path, {
        method,
        credentials: 'same-origin',
        headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, status: res.status, error: data.error || 'Request failed.', data };
      return { ok: true, status: res.status, data };
    } catch (e) {
      return { ok: false, status: 0, error: 'Cannot reach the server. Please check your connection.' };
    }
  },
  get(path) { return this.req('GET', path); },
  post(path, body = {}) { return this.req('POST', path, body); },
  patch(path, body = {}) { return this.req('PATCH', path, body); },
  put(path, body = {}) { return this.req('PUT', path, body); },
  del(path) { return this.req('DELETE', path); },

  _bootSig: '',
  applyBootstrap(d, save = true) {
    if (!d || !d.me) return false;
    const sig = JSON.stringify(d);
    const changed = sig !== this._bootSig;
    this._bootSig = sig;
    SPES.DB.set('me', d.me);
    SPES.DB.set('serverDate', d.serverDate);
    SPES.DB.set('batches', d.batches || []);
    SPES.DB.set('users', d.users || []);
    SPES.DB.set('attendance', d.attendance || []);
    SPES.DB.set('attmanual', d.attmanual || []);
    SPES.DB.set('excuses', d.excuses || []);
    SPES.DB.set('journals', d.journals || []);
    SPES.DB.set('events', d.events || []);
    SPES.DB.set('ann', d.announcements || []);
    SPES.DB.set('notifs', d.notifs || []);
    SPES.DB.set('activity', d.activity || []);
    SPES.DB.set('feedback', d.feedback || []);
    SPES.DB.set('bugs', d.bugs || []);
    SPES.DB.set('enrollments', d.enrollments || []);
    SPES.DB.set('progress', d.progress || {});
    SPES.DB.set('points', d.points || {});
    SPES.DB.set('presence', d.presence || {});
    const prevMsgs = SPES.DB.get('messages', []);
    const pendingMsgs = prevMsgs.filter(m => m && (m._pending || String(m.id || '').startsWith('tmp_')));
    const incomingMsgs = d.messages || [];
    SPES.DB.set('messages', pendingMsgs.length ? [...incomingMsgs, ...pendingMsgs] : incomingMsgs);
    if (d.gameHashes) SPES.DB.set('gameHashes', d.gameHashes);
    SPES.DB.set('answerKeyHas', !!d.answerKeyHas);
    if (save) {
      try {
        if (sig.length < 1800000) sessionStorage.setItem('spes_boot_v1:' + (window.SPES_PORTAL || 'user'), sig);
      } catch {}
    }
    return changed;
  },

  restoreCache() {
    try {
      const raw = sessionStorage.getItem('spes_boot_v1:' + (window.SPES_PORTAL || 'user'));
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || !d.me) return false;
      this.applyBootstrap(d, false);
      return true;
    } catch { return false; }
  },

  async bootstrap() {
    const r = await this.get('/api/bootstrap');
    if (!r.ok) {
      if (r.status === 401) SPES.DB.clear();
      return r;
    }
    r.changed = this.applyBootstrap(r.data, true);
    return r;
  }
};
