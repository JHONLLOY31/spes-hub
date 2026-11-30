// Voice-Only Lamp Controller for User & Admin Login Pages (Web Speech API, 100% browser-local)
// Say "please turn to light mode", "turn to dark mode", "turn on the light", "turn off the light", etc.
window.SPES = window.SPES || {};

SPES.HandLamp = {
  active: false,
  rec: null,
  onCommand: null,
  lastCmdAt: 0,
  statusText: 'Say "light mode" or "dark mode"',

  toggle(onCommand) {
    if (this.active) {
      this.stop();
      return;
    }
    this.onCommand = onCommand;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this.setBtnHint('Voice not supported on this browser');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        this.active = true;
        this.statusText = 'Say "light mode" or "dark mode"';
        this.syncUi();
      };

      rec.onresult = e => {
        const res = e.results[e.results.length - 1];
        if (!res || !res[0]) return;
        const transcript = String(res[0].transcript || '').trim();
        const lower = transcript.toLowerCase();
        if (transcript) this.setStatus(`"${transcript.slice(0, 42)}"`);

        const now = Date.now();
        if (now - this.lastCmdAt < 900) return;

        const wantLight = /\b(light\s*mode|to\s+light|turn\s+on|lamp\s+on|lights?\s+on|bright\s*mode|on\s+the\s+light|buksan|pasiga)\b/.test(lower);
        const wantDark = /\b(dark\s*mode|to\s+dark|turn\s+off|lamp\s+off|lights?\s+off|night\s*mode|off\s+the\s+light|patay|palong)\b/.test(lower);
        const wantToggle = /\b(toggle\s+(light|lamp|mode)|switch\s+mode|pull\s+(cord|lamp))\b/.test(lower);

        if (wantLight || wantDark || wantToggle) {
          this.lastCmdAt = now;
          const nextState = wantLight ? true : wantDark ? false : 'toggle';
          if (typeof this.onCommand === 'function') this.onCommand(nextState);
          this.flashHit(wantLight ? '💡 Light mode ON' : wantDark ? '🌙 Dark mode ON' : '💡 Switched!');
        }
      };

      rec.onerror = err => {
        if (err && (err.error === 'not-allowed' || err.error === 'service-not-allowed')) {
          this.stop();
          this.setBtnHint('Microphone permission denied');
        }
      };

      rec.onend = () => {
        // Auto-restart while active so continuous voice listening stays alive
        if (this.active && this.rec === rec) {
          try { rec.start(); } catch { this.stop(); }
        }
      };

      this.rec = rec;
      rec.start();
    } catch (e) {
      this.stop();
      this.setBtnHint('Could not start voice mic');
    }
  },

  stop() {
    this.active = false;
    const r = this.rec;
    this.rec = null;
    if (r) {
      try { r.onend = null; r.stop(); } catch {}
    }
    this.syncUi();
  },

  flashHit(label) {
    this.setStatus(label);
    const wrap = document.querySelector('.hand-lamp');
    if (wrap) {
      wrap.classList.remove('wave-hit');
      void wrap.offsetWidth;
      wrap.classList.add('wave-hit');
    }
    setTimeout(() => {
      if (this.active) this.setStatus('Say "light mode" or "dark mode"');
    }, 1500);
  },

  setBtnHint(text) {
    const el = document.querySelector('.hand-lamp-btn span');
    if (el) el.textContent = text;
  },

  setStatus(text) {
    this.statusText = text;
    const el = document.querySelector('.voice-status');
    if (el) el.textContent = text;
  },

  syncUi() {
    const wrap = document.querySelector('.hand-lamp');
    if (!wrap) return;
    wrap.classList.toggle('is-on', this.active);
    const btn = wrap.querySelector('.hand-lamp-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', String(this.active));
      const sp = btn.querySelector('span');
      if (sp) sp.textContent = this.active ? 'Listening… · Stop' : 'Voice Lamp';
    }
    const st = wrap.querySelector('.voice-status');
    if (st) st.textContent = this.statusText;
  }
};
