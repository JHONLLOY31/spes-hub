// Small sound effects made with the browser's Web Audio (no audio files needed).
SPES.Sound = {
  on: true, ctx: null, _tileIdx: 0, _lastTap: 0,
  _tileNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99],
  tone(f, d, type = 'sine', v = 0.15, at = 0) {
    if (!this.on) return;
    try {
      const c = this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (c.state === 'suspended') c.resume();
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* sound is optional */ }
  },
  tile(freq) {
    if (!this.on) return;
    const now = Date.now();
    if (now - this._lastTap < 45) return;
    this._lastTap = now;
    const f = freq || this._tileNotes[this._tileIdx++ % this._tileNotes.length];
    // Crisp Piano-Tiles / glass-tile tap: warm triangle body + sparkling octave harmonic + soft woody attack
    this.tone(f, 0.15, 'triangle', 0.11, 0);
    this.tone(f * 2, 0.08, 'sine', 0.045, 0);
    this.tone(f * 0.5, 0.06, 'sine', 0.035, 0);
  },
  play(n) {
    const m = {
      ok: () => { this.tone(659.25, .13, 'triangle', .12, 0); this.tone(987.77, .2, 'triangle', .13, .08); },
      bad: () => this.tone(140, .3, 'sawtooth', .1),
      click: () => this.tile(),
      tile: () => this.tile(),
      flip: () => this.tile(659.25),
      lampOn: () => { this.tone(1200, .025, 'square', .06, 0); this.tone(1650, .035, 'triangle', .07, .028); this.tone(523, .16, 'sine', .09, .05); this.tone(784, .22, 'sine', .08, .09); },
      lampOff: () => { this.tone(920, .025, 'square', .06, 0); this.tone(480, .04, 'triangle', .06, .026); this.tone(260, .16, 'sine', .07, .05); },
      win: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .3, 'triangle', .14, i * .11))
    };
    (m[n] || (() => {}))();
  },
  bindGlobalTiles() {
    if (this._bound || typeof document === 'undefined') return;
    this._bound = true;
    const SEL = 'button, a, [role="button"], .btn, .ai-chip, .ai-callout, [data-act], [data-go], [data-tab], input[type="submit"], input[type="button"], summary';
    document.addEventListener('pointerdown', e => {
      if (!this.on) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const el = e.target && e.target.closest ? e.target.closest(SEL) : null;
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      this.tile();
    }, { passive: true });
  }
};
SPES.Sound.bindGlobalTiles();
