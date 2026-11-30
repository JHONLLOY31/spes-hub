// Hands-free Camera Hand-Wave Detector for the Login Lamp (100% browser-local, zero upload)
window.SPES = window.SPES || {};

SPES.HandLamp = {
  active: false,
  stream: null,
  timer: null,
  prev: null,
  hits: 0,
  cooldownUntil: 0,
  onWave: null,
  canvas: null,
  ctx: null,
  video: null,

  async toggle(onWave) {
    if (this.active) {
      this.stop();
      return;
    }
    this.onWave = onWave;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.setHint('Camera not supported on this browser');
      return;
    }
    this.setHint('Starting camera...');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 160 }, height: { ideal: 120 } },
        audio: false
      });
      this.stream = stream;
      this.active = true;
      this.prev = null;
      this.hits = 0;
      this.cooldownUntil = Date.now() + 800; // ignore initial auto-exposure warm-up

      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        this.canvas.width = 64;
        this.canvas.height = 48;
        this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
      }
      if (!this.video) {
        this.video = document.createElement('video');
        this.video.muted = true;
        this.video.playsInline = true;
        this.video.autoplay = true;
      }
      this.video.srcObject = stream;
      await this.video.play().catch(() => {});

      this.syncUi();
      clearInterval(this.timer);
      this.timer = setInterval(() => this.sample(), 65);
    } catch (e) {
      this.stop();
      this.setHint('Camera permission denied');
    }
  },

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    if (this.stream) {
      this.stream.getTracks().forEach(t => { try { t.stop(); } catch {} });
      this.stream = null;
    }
    if (this.video) this.video.srcObject = null;
    this.active = false;
    this.prev = null;
    this.hits = 0;
    this.syncUi();
  },

  sample() {
    if (!this.active || !this.video || this.video.readyState < 2 || document.hidden) return;
    const W = 64, H = 48;
    this.ctx.drawImage(this.video, 0, 0, W, H);
    const data = this.ctx.getImageData(0, 0, W, H).data;
    const gray = new Uint8Array(W * H);
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      gray[j] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    }
    if (this.prev && Date.now() > this.cooldownUntil) {
      let moved = 0;
      for (let i = 0; i < gray.length; i++) {
        if (Math.abs(gray[i] - this.prev[i]) > 26) moved++;
      }
      const ratio = moved / gray.length;
      if (ratio > 0.16 && ratio < 0.85) {
        this.hits++;
        if (this.hits >= 2) {
          this.hits = 0;
          this.cooldownUntil = Date.now() + 1400;
          const wrap = document.querySelector('.hand-lamp');
          if (wrap) {
            wrap.classList.remove('wave-hit');
            void wrap.offsetWidth;
            wrap.classList.add('wave-hit');
          }
          if (typeof this.onWave === 'function') this.onWave();
        }
      } else {
        this.hits = 0;
      }
    }
    this.prev = gray;
  },

  setHint(text) {
    const el = document.querySelector('.hand-lamp-btn span');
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
      if (sp) sp.textContent = this.active ? 'Wave hand · Stop' : 'Hand Wave';
    }
    const pv = wrap.querySelector('#handLampVid');
    if (pv) {
      if (this.active && this.stream) {
        if (pv.srcObject !== this.stream) pv.srcObject = this.stream;
        pv.play().catch(() => {});
      } else {
        pv.srcObject = null;
      }
    }
  }
};
