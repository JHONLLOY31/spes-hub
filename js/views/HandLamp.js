// Hands-free Camera "Air Pull" Detector for the Login Lamp (100% browser-local, zero upload)
// Detects reaching up and pulling downward in the air — just like pulling a real lamp cord!
window.SPES = window.SPES || {};

SPES.HandLamp = {
  active: false,
  stream: null,
  timer: null,
  prev: null,
  topSeenAt: 0,
  topY: 0,
  cooldownUntil: 0,
  onPull: null,
  canvas: null,
  ctx: null,
  video: null,

  async toggle(onPull) {
    if (this.active) {
      this.stop();
      return;
    }
    this.onPull = onPull;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.setHint('Camera not supported');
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
      this.topSeenAt = 0;
      this.topY = 0;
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
      this.timer = setInterval(() => this.sample(), 55);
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
    this.topSeenAt = 0;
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

    const now = Date.now();
    if (this.prev && now > this.cooldownUntil) {
      let moved = 0, sumY = 0, topMoved = 0, botMoved = 0;
      const midRow = H >> 1;
      for (let y = 0; y < H; y++) {
        const rowOff = y * W;
        for (let x = 0; x < W; x++) {
          const idx = rowOff + x;
          if (Math.abs(gray[idx] - this.prev[idx]) > 26) {
            moved++;
            sumY += y;
            if (y < midRow) topMoved++;
            else botMoved++;
          }
        }
      }

      const ratio = moved / (W * H);
      if (ratio > 0.045 && ratio < 0.85) {
        const normY = (sumY / moved) / H; // 0.0 = top, 1.0 = bottom

        // Step 1: Hand raised in upper area (grabbing invisible cord)
        if (normY < 0.48 && topMoved > botMoved * 0.85) {
          if (!this.topSeenAt || now - this.topSeenAt > 850) {
            this.topSeenAt = now;
            this.topY = normY;
            this.setPreviewHint('Pull down ↓');
          } else if (normY < this.topY) {
            this.topY = normY;
          }
        }
        // Step 2: Hand pulled downward into lower area within 850ms
        else if (this.topSeenAt && (now - this.topSeenAt) <= 850 && normY > 0.54 && (normY - this.topY) >= 0.18 && botMoved > topMoved * 0.85) {
          this.topSeenAt = 0;
          this.cooldownUntil = now + 1400;
          const wrap = document.querySelector('.hand-lamp');
          if (wrap) {
            wrap.classList.remove('wave-hit');
            void wrap.offsetWidth;
            wrap.classList.add('wave-hit');
          }
          this.setPreviewHint('Pulled! 💡');
          setTimeout(() => { if (this.active) this.setPreviewHint('Pull air ↓'); }, 900);
          if (typeof this.onPull === 'function') this.onPull();
        }
      } else if (this.topSeenAt && now - this.topSeenAt > 900) {
        this.topSeenAt = 0;
        this.setPreviewHint('Pull air ↓');
      }
    }
    this.prev = gray;
  },

  setHint(text) {
    const el = document.querySelector('.hand-lamp-btn span');
    if (el) el.textContent = text;
  },

  setPreviewHint(text) {
    const el = document.querySelector('.hand-lamp-pv small');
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
      if (sp) sp.textContent = this.active ? 'Air Pull · Stop' : 'Air Pull';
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
    this.setPreviewHint('Pull air ↓');
  }
};
