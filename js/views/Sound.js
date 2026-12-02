// Subtle, simple UI sound effects for important actions only (Web Audio, no audio files needed).
SPES.Sound = {
  on: true, ctx: null, _lastTap: 0,
  tone(f, d, type = 'sine', v = 0.08, at = 0) {
    if (!this.on) return;
    try {
      const c = this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (c.state === 'suspended') c.resume();
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.01);
    } catch (e) { /* sound is optional */ }
  },
  softTap() {
    if (!this.on) return;
    const now = Date.now();
    if (now - this._lastTap < 80) return;
    this._lastTap = now;
    // Simple, calm, subtle UI pop
    this.tone(560, 0.065, 'sine', 0.055, 0);
  },
  play(n) {
    const m = {
      ok: () => { this.tone(523.25, .14, 'sine', .08, 0); this.tone(659.25, .18, 'sine', .08, .08); },
      bad: () => { this.tone(240, .12, 'triangle', .06, 0); this.tone(190, .16, 'triangle', .06, .09); },
      click: () => this.softTap(),
      tile: () => this.softTap(),
      flip: () => this.tone(480, .05, 'sine', .045, 0),
      lampOn: () => { this.tone(523.25, .12, 'sine', .06, 0); this.tone(783.99, .18, 'sine', .06, .06); },
      lampOff: () => { this.tone(523.25, .1, 'sine', .05, 0); this.tone(392.0, .14, 'sine', .05, .06); },
      win: () => [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, .22, 'sine', .085, i * .1))
    };
    (m[n] || (() => {}))();
  },
  bindImportantButtons() {
    if (this._bound || typeof document === 'undefined') return;
    this._bound = true;
    const IMPORTANT_ACTS = new Set([
      'approve', 'decline', 'att_ok', 'att_no', 'ex_ok', 'ex_no',
      'ai_toggle', 'download_qr', 'download_id', 'backup_zip', 'backup_json',
      'logout', 'del_notif', 'bug_resolve'
    ]);
    document.addEventListener('pointerdown', e => {
      if (!this.on) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const btn = e.target && e.target.closest ? e.target.closest('button, input[type="submit"], [data-act]') : null;
      if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
      const isSubmit = btn.type === 'submit' || (btn.tagName === 'BUTTON' && btn.classList.contains('btn') && btn.closest('form') && btn.type !== 'button');
      const act = btn.dataset && btn.dataset.act;
      if (isSubmit || (act && IMPORTANT_ACTS.has(act))) {
        this.softTap();
      }
    }, { passive: true });
  }
};
SPES.Sound.bindImportantButtons();
