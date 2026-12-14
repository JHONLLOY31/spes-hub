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
  sweep(f1, f2, d, type = 'sine', v = 0.08, at = 0) {
    if (!this.on) return;
    try {
      const c = this.ctx || (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (c.state === 'suspended') c.resume();
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    } catch (e) { /* sound is optional */ }
  },
  _ttsAudio: null,
  _ttsUnlocked: false,
  unlockVoice() {
    if (this._ttsUnlocked || typeof Audio === 'undefined') return;
    try {
      const a = this._ttsAudio || (this._ttsAudio = new Audio());
      a.setAttribute('playsinline', '');
      a.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      a.volume = 0.01;
      const p = a.play();
      if (p && p.then) p.then(() => { a.pause(); a.volume = 1; this._ttsUnlocked = true; }).catch(() => {});
      else this._ttsUnlocked = true;
    } catch {}
  },
  announce(phrase) {
    if (!this.on || !phrase) return;
    const speakFb = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        const s = window.speechSynthesis;
        if (s.speaking || s.pending) s.cancel();
        const u = new SpeechSynthesisUtterance(phrase);
        u.lang = 'en-US'; u.rate = 1.05; u.pitch = 1.05;
        s.speak(u);
      } catch {}
    };
    try {
      const a = this._ttsAudio || (this._ttsAudio = new Audio());
      a.setAttribute('playsinline', '');
      a.pause();
      a.volume = 1;
      a.playbackRate = 1.05;
      a.onerror = speakFb;
      a.src = `/api/ai/tts?tl=en-US&text=${encodeURIComponent(phrase)}`;
      const p = a.play();
      if (p && p.catch) p.catch(speakFb);
    } catch { speakFb(); }
  },
  play(n) {
    const m = {
      ok: () => { this.tone(523.25, .14, 'sine', .08, 0); this.tone(659.25, .18, 'sine', .08, .08); },
      bad: () => { this.tone(240, .12, 'triangle', .06, 0); this.tone(190, .16, 'triangle', .06, .09); },
      qrCheckIn: () => { this.tone(880, .09, 'sine', .12, 0); this.tone(1318.5, .18, 'sine', .13, .08); },
      qrCheckOut: () => { this.tone(1046.5, .09, 'sine', .12, 0); this.tone(783.99, .18, 'sine', .13, .08); },
      qrFail: () => { this.tone(220, .14, 'sawtooth', .09, 0); this.tone(170, .22, 'sawtooth', .1, .14); },
      msgIn: () => {
        // Classic Messenger-style crisp incoming message pop-ding
        this.sweep(480, 740, 0.065, 'sine', 0.11, 0);
        this.tone(880, 0.11, 'sine', 0.12, 0.055);
        this.tone(1174.66, 0.16, 'triangle', 0.075, 0.095);
      },
      notif: () => {
        // Pleasant bright two-tone web-app notification bell chime
        this.tone(783.99, 0.11, 'sine', 0.1, 0);
        this.tone(1046.5, 0.13, 'sine', 0.11, 0.085);
        this.tone(1318.5, 0.2, 'triangle', 0.08, 0.16);
      },
      callRing: () => {
        // Messenger-style warm incoming ringtone pulse
        this.tone(659.25, 0.16, 'sine', 0.11, 0);
        this.tone(783.99, 0.18, 'sine', 0.11, 0.14);
        this.tone(1046.5, 0.28, 'triangle', 0.09, 0.28);
        this.tone(783.99, 0.2, 'sine', 0.08, 0.56);
      },
      callDial: () => {
        // Soft outgoing ringback tone
        this.tone(440, 0.38, 'sine', 0.055, 0);
        this.tone(480, 0.38, 'sine', 0.05, 0);
      },
      callJoin: () => {
        // Crisp connected chime
        this.tone(523.25, 0.1, 'sine', 0.09, 0);
        this.tone(783.99, 0.16, 'sine', 0.1, 0.09);
      },
      callEnd: () => {
        // Gentle descending call-ended tone
        this.tone(523.25, 0.12, 'sine', 0.08, 0);
        this.tone(349.23, 0.18, 'sine', 0.08, 0.11);
      },
      click: () => {},
      tile: () => {},
      flip: () => this.tone(480, .05, 'sine', .045, 0),
      lampOn: () => { this.tone(523.25, .12, 'sine', .06, 0); this.tone(783.99, .18, 'sine', .06, .06); },
      lampOff: () => { this.tone(523.25, .1, 'sine', .05, 0); this.tone(392.0, .14, 'sine', .05, .06); },
      jarvisOpen: () => {
        // Futuristic Tony Stark / Jarvis hologram & robot boot-up sound
        this.sweep(220, 1180, 0.24, 'sine', 0.09, 0);
        this.sweep(440, 1760, 0.2, 'triangle', 0.05, 0.03);
        this.tone(920, 0.055, 'square', 0.035, 0.14);
        this.tone(1380, 0.06, 'square', 0.035, 0.20);
        this.tone(1840, 0.14, 'sine', 0.07, 0.26);
        this.tone(920, 0.18, 'triangle', 0.05, 0.26);
      },
      jarvisClose: () => {
        this.sweep(980, 260, 0.19, 'sine', 0.07, 0);
        this.tone(520, 0.08, 'triangle', 0.04, 0.05);
      },
      jarvisMsg: () => {
        // Futuristic robot incoming-message chime matching jarvisOpen
        this.sweep(340, 1260, 0.16, 'sine', 0.075, 0);
        this.tone(1040, 0.05, 'square', 0.028, 0.09);
        this.tone(1560, 0.11, 'sine', 0.06, 0.14);
      },
      jarvisType: () => {
        // Crisp, subtle sci-fi HUD word-typing blip
        const f = 1150 + Math.random() * 260;
        this.tone(f, 0.028, 'triangle', 0.026, 0);
      },
      win: () => [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, .22, 'sine', .085, i * .1))
    };
    (m[n] || (() => {}))();
  }
};
