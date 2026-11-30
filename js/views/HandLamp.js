// Always-On Background Voice Theme Controller (Login Lamp + Logged-In Dashboard for User, Admin & Office Head)
// Listens locally via Web Speech API with zero UI icon clutter.
window.SPES = window.SPES || {};

SPES.HandLamp = {
  active: false,
  started: false,
  denied: false,
  rec: null,
  onCommand: null,
  lastCmdAt: 0,

  startAuto(onCommand) {
    this.onCommand = onCommand;
    if (this.started || this.denied) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    this.started = true;

    const tryStart = () => {
      if (this.active || this.denied || document.hidden) return;
      try {
        const rec = new SR();
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => { this.active = true; };

        rec.onresult = e => {
          const res = e.results[e.results.length - 1];
          if (!res || !res[0]) return;
          const lower = String(res[0].transcript || '').trim().toLowerCase();
          if (!lower) return;

          const now = Date.now();
          if (now - this.lastCmdAt < 900) return;

          const wantLight = /\b(light\s*mode|to\s+light|turn\s+on|lamp\s+on|lights?\s+on|bright\s*mode|on\s+the\s+light|buksan|pasiga)\b/.test(lower);
          const wantDark = /\b(dark\s*mode|to\s+dark|turn\s+off|lamp\s+off|lights?\s+off|night\s*mode|off\s+the\s+light|patay|palong)\b/.test(lower);
          const wantToggle = /\b(toggle\s+(light|lamp|mode)|switch\s+mode|pull\s+(cord|lamp))\b/.test(lower);

          if (wantLight || wantDark || wantToggle) {
            this.lastCmdAt = now;
            const nextState = wantLight ? true : wantDark ? false : 'toggle';
            if (typeof this.onCommand === 'function') this.onCommand(nextState);
          }
        };

        rec.onerror = err => {
          if (err && (err.error === 'not-allowed' || err.error === 'service-not-allowed')) {
            this.denied = true;
            this.stop();
          }
        };

        rec.onend = () => {
          this.active = false;
          if (!this.denied && !document.hidden && this.rec === rec) {
            setTimeout(() => {
              if (!this.denied && !this.active && !document.hidden && this.rec === rec) {
                try { rec.start(); } catch {}
              }
            }, 400);
          }
        };

        this.rec = rec;
        rec.start();
      } catch {
        this.active = false;
      }
    };

    // Attempt immediate start; if browser requires a first user gesture, auto-start on first tap/key
    tryStart();
    const wake = () => {
      tryStart();
      if (this.active || this.denied) {
        window.removeEventListener('pointerdown', wake, true);
        window.removeEventListener('keydown', wake, true);
      }
    };
    window.addEventListener('pointerdown', wake, true);
    window.addEventListener('keydown', wake, true);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.rec && this.active) { try { this.rec.stop(); } catch {} }
      } else if (!this.denied) {
        setTimeout(() => tryStart(), 300);
      }
    });
  },

  stop() {
    this.active = false;
    const r = this.rec;
    this.rec = null;
    if (r) { try { r.onend = null; r.stop(); } catch {} }
  },

  syncUi() {}
};
