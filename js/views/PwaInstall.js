// SPES Hub PWA Install Helper (Android, iOS & Desktop App Installation)
window.SPES = window.SPES || {};

SPES.PWA = {
  _prompt: null,
  isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  },
  isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  },
  init() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this._prompt = e;
      this.refreshButtons();
    });
    window.addEventListener('appinstalled', () => {
      this._prompt = null;
      this.refreshButtons();
    });
    document.addEventListener('click', e => {
      const btn = e.target && e.target.closest('[data-pwa-install]');
      if (btn) { this.triggerInstall(); return; }
      const en = e.target && e.target.closest('[data-pwa-enable-push]');
      if (en) { this.enablePushInteractive(en); return; }
      const tp = e.target && e.target.closest('[data-pwa-test-push]');
      if (tp) { this.sendTestPush(tp); return; }
    });
  },
  refreshButtons() {
    const installed = this.isStandalone();
    document.querySelectorAll('[data-pwa-install]').forEach(el => {
      el.hidden = installed;
    });
  },
  _b64ToU8(b64) {
    const pad = '='.repeat((4 - (b64.length % 4)) % 4);
    const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  },
  _pushSynced: false,
  async ensurePushSubscribed(force = false) {
    if (this._pushSynced && !force) return { ok: true };
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      return { ok: false, error: this.isIOS() ? 'On iPhone, first tap Share (↑) → Add to Home Screen, then open the installed app to enable push notifications.' : 'Push notifications are not supported by this browser.' };
    }
    if (Notification.permission !== 'granted') return { ok: false, error: 'Notification permission not granted.' };
    if (!SPES.API || !SPES.API.get) return { ok: false, error: 'Not signed in.' };
    this._pushSynced = true;
    try {
      const kr = await SPES.API.get('/api/push/key');
      const pubKey = kr && kr.ok && kr.data && kr.data.publicKey;
      if (!pubKey) { this._pushSynced = false; return { ok: false, error: 'Server VAPID keys not configured yet (redeploy Vercel after adding keys).' }; }
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this._b64ToU8(pubKey)
        });
      }
      if (sub) {
        const sr = await SPES.API.post('/api/push/subscribe', { subscription: sub.toJSON ? sub.toJSON() : sub });
        if (!sr || !sr.ok) { this._pushSynced = false; return { ok: false, error: (sr && sr.error) || 'Could not save device subscription.' }; }
        return { ok: true };
      }
      this._pushSynced = false;
      return { ok: false, error: 'Could not create push subscription.' };
    } catch (err) {
      this._pushSynced = false;
      return { ok: false, error: (err && err.message) || 'Push setup failed on this device.' };
    }
  },
  async enablePushInteractive(btn) {
    const notify = (txt, ok = false) => {
      if (SPES.App && SPES.App.flash) { SPES.App.flash(txt, ok); SPES.App.anim = false; SPES.App.render(); }
      else alert(txt);
    };
    if (!('Notification' in window) || !('PushManager' in window)) {
      notify(this.isIOS()
        ? 'On iPhone: tap Share (↑) → "Add to Home Screen", open the SPES Hub app from your Home Screen, then tap Enable Push again.'
        : 'Push notifications are not supported in this browser. Try opening SPES Hub in Google Chrome or the installed app.');
      return;
    }
    if (btn) btn.disabled = true;
    try {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') {
        notify('Notifications are blocked on this device. Open browser Site Settings → Notifications → Allow, then tap Enable Push again.');
        return;
      }
      const res = await this.ensurePushSubscribed(true);
      if (res.ok) notify('✓ Closed-app Push Notifications are now active on this device! Tap "Send Test Push" to verify.', true);
      else notify(res.error || 'Could not enable push notifications.');
    } finally {
      if (btn) btn.disabled = false;
    }
  },
  async sendTestPush(btn) {
    const notify = (txt, ok = false) => {
      if (SPES.App && SPES.App.flash) { SPES.App.flash(txt, ok); SPES.App.anim = false; SPES.App.render(); }
      else alert(txt);
    };
    if (btn) btn.disabled = true;
    try {
      await this.ensurePushSubscribed(true);
      const r = await SPES.API.post('/api/push/test', {});
      if (r && r.ok) notify('✓ Test push sent! Check your phone/PC notification bar.', true);
      else notify((r && r.error) || 'Could not send test push.');
    } finally {
      if (btn) btn.disabled = false;
    }
  },
  async triggerInstall() {
    if (this.isStandalone()) return;
    if (this._prompt) {
      this._prompt.prompt();
      try { await this._prompt.userChoice; } catch {}
      this._prompt = null;
      this.refreshButtons();
      return;
    }
    // Helpful native guide for iPhone Safari or browsers where prompt was already dismissed
    const msg = this.isIOS()
      ? 'To install SPES Hub on iPhone/iPad: tap the Share button (↑) at the bottom of Safari, then tap "Add to Home Screen".'
      : 'To install SPES Hub App: open your browser menu (⋮) and tap "Install app" or "Add to Home screen".';
    if (SPES.App && SPES.App.flash) {
      SPES.App.flash(msg, true);
      SPES.App.anim = false;
      SPES.App.render();
    } else {
      alert(msg);
    }
  }
};

SPES.PWA.init();
