// Subtle UI sound effects (no global button-click sounds).
SPES.Sound = {
  on: true, ctx: null,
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
  play(n) {
    const m = {
      ok: () => { this.tone(523.25, .14, 'sine', .08, 0); this.tone(659.25, .18, 'sine', .08, .08); },
      bad: () => { this.tone(240, .12, 'triangle', .06, 0); this.tone(190, .16, 'triangle', .06, .09); },
      click: () => {},
      tile: () => {},
      flip: () => this.tone(480, .05, 'sine', .045, 0),
      lampOn: () => { this.tone(523.25, .12, 'sine', .06, 0); this.tone(783.99, .18, 'sine', .06, .06); },
      lampOff: () => { this.tone(523.25, .1, 'sine', .05, 0); this.tone(392.0, .14, 'sine', .05, .06); },
      win: () => [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, .22, 'sine', .085, i * .1))
    };
    (m[n] || (() => {}))();
  }
};
