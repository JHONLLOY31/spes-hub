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
      if (!btn) return;
      this.triggerInstall();
    });
  },
  refreshButtons() {
    const installed = this.isStandalone();
    document.querySelectorAll('[data-pwa-install]').forEach(el => {
      el.hidden = installed;
    });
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
