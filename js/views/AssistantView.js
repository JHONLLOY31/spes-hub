// Jarvis — Role-aware SPES Hub AI assistant with Gemini API, voice greeting, voice typing & 3D animated avatar.
window.SPES = window.SPES || {};

if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.getVoices) {
  try { window.speechSynthesis.getVoices(); } catch {}
}

SPES.Assistant = {
  open: false,
  typing: false,
  voiceOn: true,
  listening: false,
  BOY_VOICE: { id: 'boy', tl: 'en-GB', rate: 0.88, keepPitch: false, fbLang: 'en-GB', fbRate: 1.0, fbPitch: 0.85, gender: 'male' },
  getVoice() { return this.BOY_VOICE; },
  _rec: null,
  _silenceTimer: null,
  _utter: null,
  _voiceUnlocked: false,
  _rotY: 0,
  _spinning: false,
  _rotInit: false,
  _mode: null,
  _lastReason: null,
  msgs: [],
  _uid: null,
  _pos: null,
  _dragInit: false,
  _wasDragged: false,

  esc(s) { return SPES.View.esc(s == null ? '' : String(s)); },

  quickPrompts(u) {
    if (u.role === 'beneficiary') {
      return [
        'What day is today?',
        'How many absences do I have?',
        'My attendance status',
        'Attendance schedule',
        'My journals & points',
        'How to get QR & ID?',
        'Holiday & excuse rules'
      ];
    }
    return [
      "Today's summary",
      'Who is absent today?',
      'Pending approvals',
      'What day is today?',
      'How to set Holiday',
      'How to backup'
    ];
  },

  pronounceName(raw) {
    let s = String(raw || 'friend').trim();
    // Remove single-letter middle initials like "M." and normalize ALL CAPS to Title Case
    s = s.replace(/\bMa\.\s*/gi, 'Maria ').replace(/\b[A-Za-z]\.\s*/g, '').replace(/\s+/g, ' ').trim();
    s = s.split(' ').map(w => w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : '').join(' ');
    // Smooth common Philippine name spellings so TTS pronounces them clearly instead of spelling them out
    const fixes = [
      [/\bJhon\b/gi, 'John'], [/\bJhoy\b/gi, 'Joy'], [/\bJhay\b/gi, 'Jay'],
      [/\bJhan\b/gi, 'Jan'], [/\bJhez\b/gi, 'Jez'], [/\bRhian\b/gi, 'Rian'],
      [/\bKyla\b/gi, 'Kaila'], [/\bXy\b/gi, 'Zai']
    ];
    for (const [re, rep] of fixes) s = s.replace(re, rep);
    return s || 'friend';
  },

  pickBabyVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const en = voices.filter(v => /en/i.test(v.lang));
    // Microsoft Ana is a child/cute voice; next prefer light/clear natural voices pitched up into a cute baby AI voice
    const cuteRe = /(Microsoft Ana|Ana Online|Aria|Jenny|Samantha|Google US English|Zira|Sonia|Libby|Natural)/i;
    return en.find(v => /Microsoft Ana|Ana Online/i.test(v.name))
      || en.find(v => cuteRe.test(v.name))
      || en[0]
      || voices[0]
      || null;
  },

  cleanForSpeech(text) {
    return String(text || '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/[•▪►→←]/g, ', ')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 420);
  },

  _audio: null,
  _audioUnlocked: false,
  _SILENT_WAV: 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA',

  ensureAudio() {
    if (this._audio || typeof Audio === 'undefined') return this._audio;
    const a = new Audio();
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    this._audio = a;
    return a;
  },

  stopSpeech() {
    if (this._audio) {
      try { this._audio.pause(); this._audio.currentTime = 0; } catch {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
  },

  unlockVoice() {
    // 1) Unlock HTML5 Audio synchronously inside a direct user tap (works on Android Chrome, iOS Safari & WebViews)
    if (!this._audioUnlocked) {
      try {
        const a = this.ensureAudio();
        if (a) {
          a.src = this._SILENT_WAV;
          a.volume = 0.01;
          const p = a.play();
          if (p && p.then) p.then(() => { a.pause(); a.volume = 1; this._audioUnlocked = true; }).catch(() => {});
          else this._audioUnlocked = true;
        }
      } catch {}
    }
    // 2) Also unlock Web Speech API as offline fallback
    if (!this._voiceUnlocked && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        if (synth.getVoices) synth.getVoices();
        const silent = new SpeechSynthesisUtterance(' ');
        silent.volume = 0;
        silent.rate = 2;
        silent.lang = 'en-US';
        this._utter = silent;
        synth.speak(silent);
        this._voiceUnlocked = true;
      } catch {}
    }
  },

  speakBrowserFallback(text, fromUserGesture = false) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      const vp = this.getVoice();
      const run = () => {
        try {
          if (synth.paused) synth.resume();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = vp.fbLang || 'en-US';
          utter.volume = 1;
          utter.rate = vp.fbRate || 1.04;
          utter.pitch = vp.fbPitch || 1.1;
          const voices = synth.getVoices ? synth.getVoices() : [];
          let v = null;
          if (vp.gender === 'male') {
            v = voices.find(x => /en/i.test(x.lang) && /(David|Mark|Guy|Ryan|Daniel|Alex|Male|George|James)/i.test(x.name));
          } else if (vp.id === 'tagalog') {
            v = voices.find(x => /(fil|tl)/i.test(x.lang));
          }
          if (!v) v = this.pickBabyVoice();
          if (v) utter.voice = v;
          this._utter = utter;
          utter.onend = () => { if (this._utter === utter) this._utter = null; };
          utter.onerror = () => { if (this._utter === utter) this._utter = null; };
          synth.speak(utter);
          this._voiceUnlocked = true;
        } catch {}
      };
      if (synth.speaking || synth.pending) {
        synth.cancel();
        if (fromUserGesture) run();
        else setTimeout(run, 60);
      } else {
        run();
      }
    } catch {}
  },

  speakText(rawText, fromUserGesture = false) {
    if (!this.voiceOn || (SPES.Sound && SPES.Sound.on === false)) return;
    const text = this.cleanForSpeech(rawText);
    if (!text) return;
    const vp = this.getVoice();
    // Use universal server TTS MP3 via HTML5 <audio> so PC and Mobile sound identical & work on every phone!
    const a = this.ensureAudio();
    if (a) {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
          window.speechSynthesis.cancel();
        }
        a.pause();
        a.volume = 1;
        a.preservesPitch = !!vp.keepPitch;
        a.mozPreservesPitch = !!vp.keepPitch;
        a.webkitPreservesPitch = !!vp.keepPitch;
        a.playbackRate = vp.rate || 1.05;
        a.onerror = () => this.speakBrowserFallback(text, fromUserGesture);
        a.src = `/api/ai/tts?tl=${encodeURIComponent(vp.tl)}&text=${encodeURIComponent(text)}`;
        const p = a.play();
        if (p && p.catch) {
          p.catch(() => this.speakBrowserFallback(text, fromUserGesture));
        }
        this._audioUnlocked = true;
        return;
      } catch {}
    }
    this.speakBrowserFallback(text, fromUserGesture);
  },

  speakGreeting(u) {
    if (!u) return;
    const name = this.pronounceName(u.name);
    this.speakText(`Hello, I'm Jarvis, ${name}! What can I help you with?`, true);
  },

  voiceWaveIcon() {
    return `<svg class="ai-wave-ico" viewBox="0 0 28 24" aria-hidden="true">
      <rect x="1.5"  y="10" width="2" height="4"  rx="1"/>
      <rect x="4.5"  y="8"  width="2" height="8"  rx="1"/>
      <rect x="7.5"  y="5"  width="2" height="14" rx="1"/>
      <rect x="10.5" y="7"  width="2" height="10" rx="1"/>
      <rect x="13"   y="2"  width="2" height="20" rx="1"/>
      <rect x="15.5" y="7"  width="2" height="10" rx="1"/>
      <rect x="18.5" y="5"  width="2" height="14" rx="1"/>
      <rect x="21.5" y="8"  width="2" height="8"  rx="1"/>
      <rect x="24.5" y="10" width="2" height="4"  rx="1"/>
    </svg>`;
  },

  stopVoiceTyping() {
    if (this._silenceTimer) { clearTimeout(this._silenceTimer); this._silenceTimer = null; }
    if (this._rec) {
      const r = this._rec;
      this._rec = null;
      try { r.onresult = null; r.onend = null; r.onerror = null; r.stop(); } catch {}
    }
    this.listening = false;
    this.syncMicUI();
  },

  syncMicUI() {
    const btn = document.getElementById('aiMicBtn');
    const inp = document.getElementById('aiInput');
    if (btn) {
      btn.classList.toggle('is-listening', !!this.listening);
      btn.title = this.listening ? 'Listening... auto-sends after 3s silence (click to stop)' : 'Voice typing (auto-sends after 3s silence)';
      btn.setAttribute('aria-pressed', String(!!this.listening));
    }
    if (inp) {
      inp.placeholder = this.listening ? 'Listening... (auto-sends in 3s)' : 'Ask Jarvis...';
    }
  },

  toggleVoiceTyping(u) {
    if (this.listening) { this.stopVoiceTyping(); return; }
    const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) {
      if (SPES.App && SPES.App.flash) SPES.App.flash('Voice typing is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    try {
      this.stopSpeech();
      this.unlockVoice();
      const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = !isMobile;
      const inp = document.getElementById('aiInput');
      const baseText = inp && inp.value.trim() ? inp.value.trim() + ' ' : '';
      let heardAny = false;
      this._rec = rec;
      this.listening = true;
      this.syncMicUI();

      const armAutoSend = () => {
        if (this._silenceTimer) clearTimeout(this._silenceTimer);
        this._silenceTimer = setTimeout(() => {
          const box = document.getElementById('aiInput');
          const finalMsg = box ? box.value.trim() : '';
          this.stopVoiceTyping();
          if (finalMsg && u) {
            if (box) box.value = '';
            this.send(u, finalMsg);
          }
        }, 3000);
      };

      rec.onresult = ev => {
        let transcript = '';
        for (let i = 0; i < ev.results.length; i++) transcript += ev.results[i][0].transcript;
        const combined = (baseText + transcript).trimStart();
        const box = document.getElementById('aiInput');
        if (box) {
          box.value = combined;
          box.focus();
        }
        if (combined.trim()) {
          heardAny = true;
          armAutoSend();
        }
      };
      rec.onerror = ev => {
        this.stopVoiceTyping();
        if (ev && ev.error === 'not-allowed' && SPES.App && SPES.App.flash) {
          SPES.App.flash('Please allow microphone access to use voice typing.');
        }
      };
      rec.onend = () => {
        if (!this.listening) return;
        const box = document.getElementById('aiInput');
        const finalMsg = box ? box.value.trim() : '';
        this.stopVoiceTyping();
        if (heardAny && finalMsg && u) {
          if (box) box.value = '';
          this.send(u, finalMsg);
        }
      };
      rec.start();
    } catch {
      this.stopVoiceTyping();
    }
  },

  spin360() {
    this._rotY = (this._rotY || 0) + 360;
    this._spinning = true;
    this.applyRotation(true);
    setTimeout(() => { this._spinning = false; }, 950);
  },

  applyRotation(smooth = false) {
    const els = document.querySelectorAll('#spesAiWidget .jarvis-rot');
    els.forEach(el => {
      el.style.transition = smooth ? 'transform .9s cubic-bezier(.22,1,.36,1)' : 'none';
      el.style.transform = `rotateY(${this._rotY || 0}deg)`;
    });
  },

  botSvg(uid, isBack = false) {
    const g = id => `jv_${uid}_${id}`;
    if (isBack) {
      return `<svg class="jarvis-svg" viewBox="0 0 120 124" aria-hidden="true">
        <defs>
          <linearGradient id="${g('w')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
          <linearGradient id="${g('b')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="55%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
        </defs>
        <g class="jarvis-float">
          <g class="jarvis-arm-rest"><ellipse cx="26" cy="84" rx="8" ry="15" transform="rotate(24 26 84)" fill="url(#${g('w')})"/><path d="M18 76 C22 70 30 70 33 76 L31 85 C27 83 22 83 19 85 Z" fill="url(#${g('b')})"/></g>
          <g class="jarvis-arm-wave-back"><ellipse cx="95" cy="56" rx="8" ry="15" transform="rotate(34 95 56)" fill="url(#${g('w')})"/><path d="M84 62 C88 57 96 58 99 64 L93 72 C88 71 84 68 84 62 Z" fill="url(#${g('b')})"/></g>
          <ellipse cx="60" cy="95" rx="23" ry="22" fill="url(#${g('w')})"/>
          <path d="M38 86 C40 73 80 73 82 86 C76 92 67 93 65 98 L65 106 C65 109 55 109 55 106 L55 98 C53 93 44 92 38 86 Z" fill="url(#${g('b')})"/>
          <rect x="54" y="84" width="12" height="4" rx="2" fill="#67e8f9" opacity=".85"/>
          <rect x="56" y="91" width="8" height="3" rx="1.5" fill="#67e8f9" opacity=".6"/>
          <ellipse cx="29" cy="40" rx="6" ry="11" fill="url(#${g('b')})"/>
          <ellipse cx="91" cy="40" rx="6" ry="11" fill="url(#${g('b')})"/>
          <ellipse cx="28" cy="24" rx="3.4" ry="11" transform="rotate(-14 28 24)" fill="url(#${g('b')})"/>
          <ellipse cx="92" cy="24" rx="3.4" ry="11" transform="rotate(14 92 24)" fill="url(#${g('b')})"/>
          <rect x="31" y="18" width="58" height="47" rx="19" fill="url(#${g('w')})"/>
          <path d="M44 24 Q60 20 76 24" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".75"/>
          <circle cx="60" cy="43" r="6" fill="url(#${g('b')})" opacity=".85"/>
          <circle cx="60" cy="43" r="2.8" fill="#67e8f9"/>
        </g>
      </svg>`;
    }
    return `<svg class="jarvis-svg" viewBox="0 0 120 124" aria-hidden="true">
      <defs>
        <linearGradient id="${g('w')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
        <linearGradient id="${g('b')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#93c5fd"/><stop offset="52%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
        <linearGradient id="${g('s')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e293b"/><stop offset="100%" stop-color="#020617"/></linearGradient>
      </defs>
      <g class="jarvis-float">
        <g class="jarvis-arm-wave">
          <ellipse cx="22" cy="54" rx="8.5" ry="16" transform="rotate(-38 22 54)" fill="url(#${g('w')})"/>
          <path d="M22 61 C26 56 34 57 37 64 L32 72 C27 72 22 68 22 61 Z" fill="url(#${g('b')})"/>
        </g>
        <g class="jarvis-arm-rest">
          <ellipse cx="94" cy="84" rx="8" ry="15" transform="rotate(-24 94 84)" fill="url(#${g('w')})"/>
          <path d="M87 76 C90 70 98 70 102 76 L101 85 C98 83 93 83 89 85 Z" fill="url(#${g('b')})"/>
        </g>
        <ellipse cx="60" cy="95" rx="23" ry="22" fill="url(#${g('w')})"/>
        <path d="M38 86 C40 73 80 73 82 86 C76 92 67 93 65 98 L65 106 C65 109 55 109 55 106 L55 98 C53 93 44 92 38 86 Z" fill="url(#${g('b')})"/>
        <circle class="jarvis-core" cx="60" cy="86" r="7.5" fill="#67e8f9" stroke="#e0f2fe" stroke-width="1.8"/>
        <ellipse cx="29" cy="40" rx="6" ry="11" fill="url(#${g('b')})"/>
        <ellipse cx="91" cy="40" rx="6" ry="11" fill="url(#${g('b')})"/>
        <ellipse cx="28" cy="24" rx="3.4" ry="11" transform="rotate(-14 28 24)" fill="url(#${g('b')})"/>
        <ellipse cx="92" cy="24" rx="3.4" ry="11" transform="rotate(14 92 24)" fill="url(#${g('b')})"/>
        <rect x="31" y="18" width="58" height="47" rx="19" fill="url(#${g('w')})"/>
        <rect x="38" y="25" width="44" height="33" rx="10" fill="url(#${g('s')})"/>
        <path d="M43 32 L43 29 L46 29 M74 29 L77 29 L77 32 M43 51 L43 54 L46 54 M74 54 L77 54 L77 51" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85"/>
        <g class="jarvis-eyes">
          <path d="M46 43 Q52 35 58 43" stroke="#67e8f9" stroke-width="3.6" stroke-linecap="round" fill="none"/>
          <path d="M62 43 Q68 35 74 43" stroke="#67e8f9" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        </g>
      </g>
    </svg>`;
  },

  botAvatar(uid, cls = '') {
    const isHdr = cls.includes('jarvis-hdr');
    return `<span class="jarvis-3d ${cls}" ${isHdr ? 'data-jarvis-spin="1" title="Drag left/right to rotate Jarvis 360°"' : ''}>
      <span class="jarvis-rot" style="transform:rotateY(${this._rotY || 0}deg)">
        <span class="jarvis-face front">${this.botSvg(uid + 'f', false)}</span>
        <span class="jarvis-face back">${this.botSvg(uid + 'b', true)}</span>
      </span>
    </span>`;
  },

  loadPos() {
    if (this._pos) return this._pos;
    try {
      const saved = JSON.parse(localStorage.getItem('spes_jarvis_pos') || 'null');
      if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') this._pos = saved;
    } catch {}
    return this._pos;
  },

  savePos(x, y) {
    this._pos = { x, y };
    try { localStorage.setItem('spes_jarvis_pos', JSON.stringify(this._pos)); } catch {}
  },

  clampPos(x, y) {
    const pad = 8;
    const widget = document.getElementById('spesAiWidget');
    const rect = widget ? widget.getBoundingClientRect() : null;
    const w = (rect && rect.width > 20) ? rect.width : (window.innerWidth <= 640 ? 54 : 72);
    const h = (rect && rect.height > 20) ? rect.height : (window.innerWidth <= 640 ? 56 : 74);
    const maxX = Math.max(pad, window.innerWidth - w - pad);
    const maxY = Math.max(pad, window.innerHeight - h - pad);
    return {
      x: Math.min(maxX, Math.max(pad, x)),
      y: Math.min(maxY, Math.max(pad, y))
    };
  },

  applyPos() {
    this.applyRotation(false);
    const widget = document.getElementById('spesAiWidget');
    if (!widget) return;
    const pos = this.loadPos();
    if (!pos) {
      widget.style.left = '';
      widget.style.top = '';
      widget.style.right = '';
      widget.style.bottom = '';
      widget.classList.remove('is-left', 'is-top');
      return;
    }
    const c = this.clampPos(pos.x, pos.y);
    const isLeft = c.x < window.innerWidth / 2;
    const isTop = c.y < window.innerHeight * 0.42;
    widget.classList.toggle('is-left', isLeft);
    widget.classList.toggle('is-top', isTop);
    widget.style.left = c.x + 'px';
    widget.style.top = c.y + 'px';
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
  },

  bindDrag() {
    if (this._rotInit) return;
    this._rotInit = true;
    let mode = null; // 'move' | 'spin'
    let startX = 0, startY = 0, startRot = 0, origX = 0, origY = 0, moved = false;
    let captureEl = null, activePointerId = null;

    const start = e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target;
      if (!target || !target.closest) return;
      const spinTarget = target.closest('[data-jarvis-spin="1"]');
      const fabTarget = !spinTarget && target.closest('#spesAiWidget .ai-fab');
      const headTarget = !spinTarget && !fabTarget && !target.closest('button') && target.closest('#spesAiWidget .ai-head');
      if (!spinTarget && !fabTarget && !headTarget) return;

      const widget = document.getElementById('spesAiWidget');
      if (!widget) return;

      moved = false;
      this._wasDragged = false;
      startX = e.clientX;
      startY = e.clientY;
      activePointerId = e.pointerId;
      captureEl = spinTarget || fabTarget || headTarget;

      if (spinTarget) {
        mode = 'spin';
        startRot = this._rotY || 0;
      } else {
        mode = 'move';
        const rect = widget.getBoundingClientRect();
        origX = rect.left;
        origY = rect.top;
      }
      if (captureEl && captureEl.setPointerCapture) {
        try { captureEl.setPointerCapture(e.pointerId); } catch {}
      }
    };

    const move = e => {
      if (!mode || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) >= 6) {
        moved = true;
        this._wasDragged = true;
        const w = document.getElementById('spesAiWidget');
        if (w) w.classList.add('is-dragging');
      }
      if (!moved) return;
      if (e.cancelable) e.preventDefault();
      if (mode === 'spin') {
        this._rotY = startRot + dx * 2.2;
        this.applyRotation(false);
      } else if (mode === 'move') {
        const c = this.clampPos(origX + dx, origY + dy);
        this.savePos(c.x, c.y);
        this.applyPos();
      }
    };

    const end = e => {
      if (!mode) return;
      if (captureEl && activePointerId !== null && captureEl.releasePointerCapture) {
        try { captureEl.releasePointerCapture(activePointerId); } catch {}
      }
      const w = document.getElementById('spesAiWidget');
      if (w) w.classList.remove('is-dragging');
      mode = null;
      captureEl = null;
      activePointerId = null;
      if (moved) {
        setTimeout(() => { this._wasDragged = false; }, 160);
      }
    };

    document.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => this.applyPos());
  },

  ensureWelcome(u) {
    if (!u) return;
    if (this._uid !== u.id) {
      this._uid = u.id;
      this.msgs = [{
        from: 'bot',
        text: u.role === 'beneficiary'
          ? `Hello ${u.name.split(' ')[0]}! I'm **Jarvis** 🤖\nChat or use voice typing to ask me about your attendance, schedule, QR pass, journals, holidays, or anything in SPES Hub!`
          : `Hello ${u.name}! I'm **Jarvis** 🤖\nChat or use voice typing anytime for today's live attendance summary, absent list, pending approvals, holiday/backup help, or announcement drafts.`,
        ts: Date.now()
      }];
    }
  },

  buildContext(u) {
    const A = SPES.AttendanceModel, J = SPES.JournalModel, G = SPES.GameModel, U = SPES.UserModel, B = SPES.BatchModel, E = SPES.EventModel, N = SPES.NotifModel;
    const today = SPES.DB.get('serverDate') || A.day();
    const nowPht = new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    }).format(new Date());
    const hol = A.holidayOn ? A.holidayOn(today) : null;
    const dayType = A.isRestDay(today) ? 'Weekend Rest Day' : hol ? `Declared Holiday (${hol.title})` : A.isWorkFromHome(today) ? 'Friday Work From Home (WFH)' : 'Regular On-Site Duty Day';

    const upcomingEvs = E.all()
      .filter(e => e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 6)
      .map(e => `${e.date}: ${e.title} (${e.type})`)
      .join('; ') || 'None';

    const recentAnns = (SPES.DB.get('ann', []) || [])
      .filter(a => u.role !== 'beneficiary' || a.target === 'all' || a.target === 'batch:' + (u.batch || ''))
      .slice(0, 4)
      .map(a => `${a.title} [${a.target}]`)
      .join('; ') || 'None';

    const unreadNotifs = N && N.unread ? N.unread(u) : 0;
    const unreadMsgs = SPES.ChatView && SPES.ChatView.unreadCount ? SPES.ChatView.unreadCount(u) : 0;
    const common = [
      `Current Philippine Date/Time: ${nowPht} (ISO date: ${today})`,
      `Today Status: ${dayType}`,
      `Unread Notifications: ${unreadNotifs} | Unread Messages: ${unreadMsgs}`,
      `Upcoming Calendar Events/Holidays: ${upcomingEvs}`,
      `Recent Announcements: ${recentAnns}`
    ];

    if (u.role === 'beneficiary') {
      const dates = U.workDates(u);
      const presentDates = [], absentDates = [], excusedDates = [], holidayDates = [], pendingDates = [];
      for (const ds of dates) {
        const [lbl, st] = A.dayStatus(u.id, ds, ds >= today);
        if (st === 'full') presentDates.push(ds);
        else if (st === 'hol') holidayDates.push(ds);
        else if (st === 'exc') excusedDates.push(ds);
        else if (st === 'abs') absentDates.push(ds);
        else if (st === 'part' && ds <= today) pendingDates.push(`${ds} (${lbl})`);
      }
      const myAtt = A.forUser(u.id);
      const todaySlots = myAtt.filter(a => a.date === today).map(a => `${a.slot}:${a.status}${a.lateMinutes ? `(late ${a.lateMinutes}m)` : '(on-time)'}`).join(', ') || 'None yet';
      const lateCount = myAtt.filter(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected').length;
      const lateMins = myAtt.reduce((s, a) => s + (a.status !== 'rejected' ? (a.lateMinutes || 0) : 0), 0);
      const ptsDeducted = myAtt.reduce((s, a) => s + (a.pointsDeducted || 0), 0);

      const myJrns = J.forUser(u.id);
      const subJ = myJrns.filter(j => j.status === 'submitted').length;
      const draftJ = myJrns.filter(j => j.status === 'draft').length;

      const board = G.leaderboard(u.batch, false);
      const myRank = board.findIndex(r => r.name === u.name) + 1;
      const badges = SPES.App && SPES.App.badgeList ? SPES.App.badgeList(u, true) : [];
      const earnedBadges = badges.filter(b => b.got).map(b => b.name);
      const todayDayIdx = dates.indexOf(today) + 1;

      return [
        ...common,
        `Beneficiary Schedule: Day 1 = ${dates[0] || '—'}, Final Day (Day ${dates.length}) = ${dates[dates.length - 1] || '—'}, Today is ${todayDayIdx > 0 ? 'Day ' + todayDayIdx : 'not a scheduled workday'}.`,
        `Attendance Summary: Present = ${presentDates.length}/20, Absences = ${absentDates.length}${absentDates.length ? ' (' + absentDates.slice(0, 8).join(', ') + ')' : ''}, Excused = ${excusedDates.length}, Holidays = ${holidayDates.length}, Pending/Half-day = ${pendingDates.length}.`,
        `Extra Patch-up/Make-up Days Added: ${Math.max(0, dates.length - 20)}.`,
        `Today's Slots: ${todaySlots}. Total Late Check-ins: ${lateCount} (${lateMins} mins, -${ptsDeducted} pts deducted).`,
        `Daily Journals: ${subJ}/20 submitted, ${draftJ} draft(s), ${Math.max(0, 20 - subJ)} remaining.`,
        `Games & Leaderboard: ${G.total(u.id)} pts, ${G.completed(u.id)}/20 rooms completed, Batch Rank #${myRank || '—'} of ${board.length}.`,
        `Badges Earned (${earnedBadges.length}/${badges.length}): ${earnedBadges.slice(0, 12).join(', ') || 'None yet'}.`
      ].join('\n');
    }

    // Staff (Admin or Office Head) — safe operational summary (no passwords, no emails, no raw PIS)
    const bens = U.all().filter(x => x.role === 'beneficiary');
    const approved = bens.filter(x => x.status === 'approved');
    const pendingUsers = bens.filter(x => x.status === 'pending');
    const declinedUsers = bens.filter(x => x.status === 'rejected');
    const allAtt = A.all();
    const pendAtt = allAtt.filter(a => a.status === 'pending');
    const pendExc = A.excuses().filter(e => e.status === 'pending');
    const jrnsSub = J.all().filter(j => j.status === 'submitted');
    const openBugs = (SPES.DB.get('bugs', []) || []).filter(b => b.status !== 'resolved');

    const presentNames = [], absentNames = [], lateNames = [], excusedNames = [];
    for (const b of approved) {
      const dr = allAtt.filter(a => a.userId === b.id && a.date === today);
      const ex = A.excuseOn(b.id, today);
      const hm = A.isManual(b.id, today);
      const hv = hm || dr.some(a => a.status === 'approved' || a.status === 'pending');
      const lateRec = dr.find(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected');
      if (ex && ex.status === 'approved') excusedNames.push(b.name);
      else if (hv) {
        presentNames.push(b.name);
        if (lateRec) lateNames.push(`${b.name} (${lateRec.lateMinutes}m)`);
      } else absentNames.push(`${b.name} (${b.batch || '—'})`);
    }

    const batchSummary = B.all().map(b => {
      const mem = approved.filter(x => x.batch === b.code);
      const pres = mem.filter(x => A.isManual(x.id, today) || allAtt.some(a => a.userId === x.id && a.date === today && (a.status === 'approved' || a.status === 'pending'))).length;
      const jCnt = jrnsSub.filter(j => mem.some(m => m.id === j.userId)).length;
      return `${b.code} (${b.name}): ${mem.length} members, ${pres} present today, ${jCnt} journals submitted`;
    }).join(' | ') || 'No batches';

    const topBoard = approved.map(b => ({
      name: b.name, batch: b.batch, g: G.total(b.id), j: J.pointsForUser ? J.pointsForUser(b.id) : 0
    })).sort((a, b) => (u.role === 'head' ? (b.g + b.j) - (a.g + a.j) : b.g - a.g)).slice(0, 5)
      .map((x, i) => `#${i + 1} ${x.name} (${x.batch}): ${x.g}G${u.role === 'head' ? `+${x.j}J` : ''}`).join(', ');

    return [
      ...common,
      `Staff Overview: ${approved.length} approved beneficiaries, ${pendingUsers.length} awaiting approval (${pendingUsers.slice(0, 6).map(x => x.name).join(', ') || 'none'}), ${declinedUsers.length} declined.`,
      `Today's Attendance: Present = ${presentNames.length}, Absent = ${absentNames.length}${absentNames.length ? ' [' + absentNames.slice(0, 10).join(', ') + ']' : ''}, Late = ${lateNames.length}${lateNames.length ? ' [' + lateNames.slice(0, 8).join(', ') + ']' : ''}, Excused = ${excusedNames.length}.`,
      `Queues: Pending Attendance Proofs = ${pendAtt.length}, Pending Excuses = ${pendExc.length}, Submitted Journals = ${jrnsSub.length}, Open Bug Reports = ${openBugs.length}.`,
      `Batches: ${batchSummary}`,
      `Top Leaderboard: ${topBoard || 'None'}`
    ].join('\n');
  },

  fmt(text) {
    return this.esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>');
  },

  reply(u, raw) {
    const q = String(raw || '').trim().toLowerCase();
    const A = SPES.AttendanceModel, J = SPES.JournalModel, G = SPES.GameModel, U = SPES.UserModel, B = SPES.BatchModel;
    const today = SPES.DB.get('serverDate') || A.day();
    const staff = u.role !== 'beneficiary';

    // 1. Strict Guardrail: No Learning Game quiz answers!
    if (/(answer key|game answer|quiz answer|sagot sa (game|laro|quiz)|tubag sa (dula|quiz)|room \d+ answer|cheat)/.test(q)) {
      return {
        text: "I can't give answers to the **Learning Games** — try your best to earn those **+20 points** fairly! 💪\nYou can replay rooms anytime for practice.",
        action: !staff ? ['games', 'Open Learning Games'] : null
      };
    }

    // 2. Greetings, thanks & identity
    if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|kumusta|musta|yo|sup|maayong)\b/.test(q) && q.length < 32) {
      return {
        text: `Hello **${u.name.split(' ')[0]}**! 👋 How can I help you with **SPES Hub** today? Just type your question!`
      };
    }
    if (/(be my friend|friends\??|best friend|kaibigan|higala|amigo|amiga|lonely|bored|tired|kapoy|pagod|how are you|kamusta|kumusta)/.test(q)) {
      const fn = u.name.split(' ')[0];
      return { text: `Of course, **${fn}**! I'm always here as your friend 🤖💛 Chat or talk to me anytime — whether you want to share how your day is going, need encouragement, or want help with SPES Hub!` };
    }
    if (/(thank|salamat|ty|thx|appreciate)/.test(q)) {
      return { text: `You're welcome, **${u.name.split(' ')[0]}**! 😊 Let me know anytime if you need help with SPES Hub.` };
    }
    if (/(who are you|what are you|your name|what is spes|about spes)/.test(q)) {
      return {
        text: `I'm **Jarvis** 🤖 — your AI guide for **SPES Hub** (*Special Program for Employment of Students*, Davao Oriental Provincial Capitol / PESO). I can check your live SPES status and answer questions about attendance, schedules, QR passes, journals, holidays, and more!`
      };
    }
    if (/(dark mode|light mode|theme|language|sound|font|profile photo|avatar|change name)/.test(q)) {
      return {
        text: `🎨 **Personalize SPES Hub:**\n• Switch **Dark / Light mode** using the toggle at the top-right bar.\n• Change **Language** (English / Filipino / Bisaya), **Text Size**, **Reduced Motion**, **Email Preferences**, or **Name/Contact** inside **Settings**.\n• Update your **Profile Photo**, **24h Note**, **QR Pass**, and **SPES ID** in **Profile**.`,
        action: ['settings', 'Open Settings']
      };
    }
    if (/(last day|end date|when.*finish|20 days|day 20)/.test(q) && !staff) {
      const dates = U.workDates(u);
      const last = dates[dates.length - 1] || '—';
      return {
        text: `📅 Your Day 1 is **${dates[0] || '—'}** and your scheduled final workday (Day ${dates.length}) is **${last}** (automatically adjusted for weekends, Holidays, and approved make-up days).`,
        action: ['attendance', 'Open Attendance']
      };
    }

    // 2b. Current date / day today (All Roles)
    if (/(what.*day|what.*date|today.*date|anong araw|petsa ngayon|unsa.*adlaw)/.test(q)) {
      const nowPht = new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit', hour12: true
      }).format(new Date());
      const hol = A.holidayOn ? A.holidayOn(today) : null;
      const st = A.isRestDay(today) ? 'Weekend Rest Day' : hol ? `Holiday (${hol.title})` : A.isWorkFromHome(today) ? 'Work From Home Friday' : 'Regular On-Site Duty Day';
      return { text: `📅 Today is **${nowPht}** (Philippine Time).\n**Schedule Status:** ${st}.` };
    }

    // 2c. Beneficiary personal absences count
    if (!staff && /(how many absen|my absen|ilan.*absent|absent.*ko)/.test(q)) {
      const dates = U.workDates(u);
      const abs = dates.filter(ds => A.dayStatus(u.id, ds, ds >= today)[1] === 'abs');
      return {
        text: abs.length
          ? `📋 You currently have **${abs.length} absence${abs.length > 1 ? 's' : ''}**: ${abs.slice(0, 8).join(', ')}.\n*(You can file an Excuse in Attendance if any absence was due to sickness or an emergency.)*`
          : `🎉 Great job! You have **0 absences** recorded so far!`,
        action: ['attendance', 'Open Attendance']
      };
    }

    // 3. Staff Live Reports (Admin & Office Head)
    if (staff) {
      const bens = U.all().filter(x => x.role === 'beneficiary');
      const approved = bens.filter(x => x.status === 'approved');
      const pendingUsers = bens.filter(x => x.status === 'pending');
      const allAtt = A.all();
      const pendingAtt = allAtt.filter(a => a.status === 'pending');
      const jrnsSub = J.all().filter(j => j.status === 'submitted');

      if (/(summary|today|report|overview|stats|status|ilan)/.test(q)) {
        let present = 0, late = 0, excused = 0, absent = 0;
        for (const b of approved) {
          const dr = allAtt.filter(a => a.userId === b.id && a.date === today);
          const ex = A.excuseOn(b.id, today);
          const hm = A.isManual(b.id, today);
          const hv = hm || dr.some(a => a.status === 'approved' || a.status === 'pending');
          const hl = dr.some(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected');
          if (ex && ex.status === 'approved') excused++;
          else if (hv) { present++; if (hl) late++; }
          else absent++;
        }
        return {
          text: `📊 **Today's Live Summary (${today})**\n• **Total Beneficiaries:** ${approved.length}\n• **Present:** ${present} · **Late:** ${late} · **Excused:** ${excused} · **Absent:** ${absent}\n• **Awaiting Approval:** ${pendingUsers.length}\n• **Pending Attendance Proofs:** ${pendingAtt.length}\n• **Journals Submitted:** ${jrnsSub.length}`,
          action: u.role === 'head' ? ['analytics', 'Open Analytics'] : ['review', 'Review Attendance']
        };
      }

      if (/(absent|missing|hindi pumasok|wala)/.test(q)) {
        if (A.isRestDay(today) || A.isWorkFromHome(today) || A.isHoliday(today)) {
          return { text: `Today (**${today}**) is a **${A.isHoliday(today) ? 'Holiday' : A.isWorkFromHome(today) ? 'Work From Home Friday' : 'Rest Day'}** — no one is marked absent today!` };
        }
        const absList = approved.filter(b => {
          const ex = A.excuseOn(b.id, today);
          if (ex && ex.status === 'approved') return false;
          if (A.isManual(b.id, today)) return false;
          return !allAtt.some(a => a.userId === b.id && a.date === today && (a.status === 'approved' || a.status === 'pending'));
        });
        if (!absList.length) return { text: `🎉 Great news! **0 beneficiaries** are absent today (${today}).` };
        const names = absList.slice(0, 10).map((b, i) => `${i + 1}. **${b.name}** (${b.batch || '—'})`).join('\n');
        return {
          text: `⚠️ **Absent Today (${today}) — ${absList.length} total:**\n${names}${absList.length > 10 ? `\n...and ${absList.length - 10} more.` : ''}`,
          action: u.role === 'admin' ? ['admin', 'Open Batch Rooms'] : ['analytics', 'Open Analytics']
        };
      }

      if (/(pending|approval|approve|waiting)/.test(q)) {
        const list = pendingUsers.slice(0, 8).map((b, i) => `${i + 1}. **${b.name}** (${b.batch || '—'})`).join('\n');
        return {
          text: `🧾 **Pending Items:**\n• **Account Approvals:** ${pendingUsers.length}${pendingUsers.length ? '\n' + list : ''}\n• **Pending Attendance Photos:** ${pendingAtt.length}`,
          action: u.role === 'admin' ? ['approvals', 'Open Approvals'] : ['accounts', 'View All Accounts']
        };
      }

      if (/(draft|announcement|announce|memo|anunsyo)/.test(q)) {
        return {
          text: `📢 **Sample Announcement Draft:**\n**Title:** SPES Attendance & Daily Journal Reminder\n**Message:** Good day, SPES Beneficiaries! Please remember our 5-day (Mon–Fri) on-site schedule: Morning Time-In before 7:30 AM (opens 6:00 AM), Morning Time-Out 12:00–12:29 PM, Afternoon Time-In 12:30–1:00 PM, and Afternoon Time-Out 5:00 PM onwards. Don't forget to submit your Daily Journal with supporting photos. Thank you!\n\n*(Tip: Posting in Announcements automatically emails only the selected batch!)*`,
          action: u.role === 'admin' ? ['announce', 'Open Announcements'] : null
        };
      }

      if (/(backup|export|zip|download data)/.test(q)) {
        return {
          text: `💾 **SPES Hub Backups:**\n• **Automatic Cloud Backup:** GitHub Actions runs every **3 days** and backs up all 16 database tables + all photos organized by **Batch → Beneficiary Name**.\n• **Instant Manual Download (Office Head):** Go to **Settings → Account & Security** and click **Download Database + Photos (.zip)**.`,
          action: ['settings', 'Open Settings']
        };
      }
    }

    // 4. Beneficiary Live Personal Status
    if (!staff && /(my attendance|attendance status|how many days|days present|my status|progress|ilan na)/.test(q)) {
      const dates = U.workDates(u);
      const presentDays = dates.filter(ds => A.dayStatus(u.id, ds, ds >= today)[1] === 'full').length;
      const myAtt = A.forUser(u.id);
      const pend = myAtt.filter(a => a.status === 'pending').length;
      const lateMins = myAtt.reduce((s, a) => s + (a.lateMinutes || 0), 0);
      const extra = Math.max(0, dates.length - 20);
      return {
        text: `📋 **Your Attendance Status (${u.spesId || u.batch}):**\n• **Days Present:** ${presentDays} / 20${extra ? ` (+${extra} patch-up/make-up day${extra > 1 ? 's' : ''})` : ''}\n• **Pending Admin Review:** ${pend} slot(s)\n• **Total Late Minutes:** ${lateMins} min`,
        action: ['attendance', 'Open Attendance']
      };
    }

    if (!staff && /(my journal|journals|points|score|badge|spes id|my id|batch)/.test(q)) {
      const subJ = J.forUser(u.id).filter(j => j.status === 'submitted').length;
      const pts = G.total(u.id);
      const rooms = G.completed(u.id);
      const gotBadges = SPES.App.badgeList(u).filter(b => b.got).length;
      return {
        text: `⭐ **Your SPES Hub Summary:**\n• **SPES ID:** ${u.spesId || 'Pending'} · **Batch:** ${u.batch || '—'}\n• **Daily Journals Submitted:** ${subJ} / 20 (${Math.max(0, 20 - subJ)} remaining)\n• **Game Points:** ${pts} pts (${rooms} / 20 rooms done)\n• **Badges Earned:** ${gotBadges} / 20`,
        action: ['journal', 'Open Daily Journal']
      };
    }

    // 5. Attendance Schedule & Late Rules (All Roles)
    if (/(time|schedule|late|deduct|oras|open|close|wfh|friday|morning|afternoon)/.test(q)) {
      return {
        text: `⏰ **SPES 5-Day Workweek Schedule (Mon–Fri On-site, No WFH):**\n• **Morning Time-In:** Opens **6:00 AM** · On-time **before 7:30 AM** (Late **7:30 AM+**, −2 pts/min)\n• **Morning Time-Out:** Opens **12:00 PM** · Late **12:30 PM+** (−2 pts/min)\n• **Afternoon Time-In:** Opens **12:30 PM** · Late **1:01 PM+** (−2 pts/min)\n• **Afternoon Time-Out:** **5:00 PM onwards** (no late deduction)\n• **Sat–Sun:** Weekend rest days.\n\nApplies to **both Photo Proof and Admin QR Scanner**!`,
        action: !staff ? ['attendance', 'Open Attendance'] : null
      };
    }

    // 6. QR Code & SPES ID Card
    if (/(qr|scanner|id card|download id|pass)/.test(q)) {
      return {
        text: staff
          ? `📷 **Admin QR Scanner:** Open **QR Scanner** to scan a beneficiary's unique QR pass — it auto-approves immediately using the exact schedule & late rules.`
          : `🪪 **Your Attendance QR Pass & SPES ID Card:**\nGo to **Profile** to view & download your unique **Attendance QR Pass** (show to Admin scanner for instant approval) and generate your **300-DPI SPES ID Card**!`,
        action: staff ? (u.role === 'admin' ? ['qrscan', 'Open QR Scanner'] : null) : ['profile', 'Open Profile']
      };
    }

    // 7. Holidays & Excuses
    if (/(holiday|excuse|absent|sick|make-?up|patch)/.test(q)) {
      return {
        text: `🎉 **Holidays & Excuses (+1 Patch-Up Day):**\n• **Holidays:** When Admin declares a **Holiday** in **Calendar**, that day is marked **Holiday** on Attendance and **+1 patch-up workday** is automatically added to your 20-day schedule.\n• **Excuses:** If you are sick or have an emergency, open **Attendance → Day → File an Excuse** with an optional proof photo to request a **+1 make-up day**.`,
        action: ['calendar', 'Open Calendar']
      };
    }

    // 8. Journal Writing Tip
    if (/(journal|write|writing|tip|template|sulat)/.test(q)) {
      return {
        text: `📝 **Daily Journal Writing Tip:**\nUse this quick 3-part format:\n1. **Tasks Completed:** *"Assisted in encoding and sorting office documents..."*\n2. **What I Learned:** *"Learned proper government filing and teamwork..."*\n3. **Photos:** Attach 1–5 clear duty photos before clicking **Submit**!`,
        action: !staff ? ['journal', 'Open Daily Journal'] : ['journals', 'Open Journals']
      };
    }

    // 9. Password / Privacy / Bug Report / Messages
    if (/(password|forgot|reset|login|email|verify)/.test(q)) {
      return {
        text: `🔑 **Password & Account Help:**\n• Forgot password? Click **Forgot password?** on the login page to receive a **6-digit verification code** in your email (or verify with Google).\n• Want to change password or log out from all devices? Go to **Settings → Account & Security**.`,
        action: ['settings', 'Open Settings']
      };
    }
    if (/(privacy|data|safe|secure|ra 10173)/.test(q)) {
      return {
        text: `🔒 **Data Privacy (RA 10173):**\nSPES Hub protects your data with Row Level Security (RLS), private photo storage, encrypted passwords, and strict role controls. Read the full **Data Privacy Act** policy in **Settings → Privacy**.`,
        action: ['settings', 'Open Settings']
      };
    }
    if (/(bug|error|broken|issue|report|problem)/.test(q)) {
      return {
        text: `🐛 **Found a Bug?**\nClick the **🐛 Report bug** button at the top bar (beside the Light/Dark mode switch) to send a report + optional screenshot straight to the Administrator!`
      };
    }
    if (/(message|chat|react|emoji|photo)/.test(q)) {
      return {
        text: `💬 **SPES Messenger:**\nChat live with your batchmates and Admin, send photos using the **📷** button, and tap the **smiley icon** beside any message (or long-press) to react with emojis, edit, or unsend!`,
        action: (u.role === 'beneficiary' || u.role === 'admin') ? ['messages', 'Open Messages'] : null
      };
    }

    // 10. Off-topic / Fallback (Strictly SPES-Only)
    return {
      text: `I can only help with **SPES Hub** and **SPES program** questions! 🤖\nTry asking about:\n• **Attendance schedule & late rules**\n• **${staff ? "Today's summary, absent list, or pending approvals" : 'My attendance status, journals, or QR / ID card'}**\n• **Holidays (+1 patch-up day) & excuses**\n• **Journal writing tips, Messenger, Privacy, or Backups**`
    };
  },

  _gameIndex: null,
  _STOP: new Set(['a','an','the','is','are','was','were','be','been','being','to','of','in','on','for','with','at','by','from','it','its','you','your','should','can','could','do','does','did','what','who','where','when','how','which','that','this','these','those','they','them','their','and','or','not','no','if','all','has','have','had','will','would','may','must','into','about','as','than','true','false','answer','question','please','tell','me','give','whats','help','need','want','know','one','two','only','used','also','very','most']),

  buildGameIndex() {
    if (this._gameIndex) return this._gameIndex;
    const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const toks = s => [...new Set(norm(s).split(' ').filter(w => w.length >= 3 && !this._STOP.has(w)))];
    const items = [];
    const anagrams = new Map();
    const emojiSets = [];
    const G = SPES.GameModel;
    if (G && G.QUESTIONS) {
      Object.entries(G.QUESTIONS).forEach(([room, list]) => {
        if (!Array.isArray(list)) return;
        for (const item of list) {
          if (!item || typeof item !== 'object') continue;
          const q = String(item.q || '');
          // 4 Pics 1 Word emoji questions (Room 12 / index 11)
          const em = q.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
          if (em && em.length >= 3) { emojiSets.push(em); continue; }
          // Scramble Words (Room 17 / index 16)
          if (Number(room) === 16 && item.ans) {
            const w = String(item.ans).toUpperCase();
            anagrams.set([...w].sort().join(''), w);
            continue;
          }
          const nq = norm(q);
          const tk = toks(q);
          if (nq.length >= 6 && tk.length >= 2) {
            items.push({ nq, tk });
          }
        }
      });
    }
    this._gameIndex = { items, anagrams, emojiSets };
    return this._gameIndex;
  },

  isLearningGameQuestion(raw) {
    const text = String(raw || '').trim();
    if (!text) return false;
    // 1. Direct requests for Learning Games / quiz answers or unscramble / 4 pics
    if (/(answer\s+(to|for|of)\s+(room|game|quiz|question)|learning\s*games?\s*(answer|cheat|key|solution)|quiz\s*(answer|cheat|solution)|answer\s*key|unscramble\s+[a-z]{4,}|4\s*pics\s*1\s*word)/i.test(text)) {
      return true;
    }
    const idx = this.buildGameIndex();
    // 2. 4 Pics 1 Word emoji check
    const msgEm = text.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu);
    if (msgEm && msgEm.length >= 2) {
      for (const set of idx.emojiSets) {
        let hit = 0;
        for (const e of set) if (msgEm.includes(e)) hit++;
        if (hit >= 2) return true;
      }
    }
    // 3. Scramble Words anagram check (matches scrambled letters, never blocks normal words like "journal")
    const wordsRaw = text.toUpperCase().match(/[A-Z]{5,14}/g) || [];
    for (const w of wordsRaw) {
      const sig = [...w].sort().join('');
      const target = idx.anagrams.get(sig);
      if (target && w !== target) return true;
    }
    // 4. Exact & fuzzy match against all 20 Learning Games questions
    const norm = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const msgSet = new Set(norm.split(' ').filter(w => w.length >= 3 && !this._STOP.has(w)));
    for (const it of idx.items) {
      if (it.nq.length >= 12 && norm.includes(it.nq)) return true;
      let hit = 0;
      for (const t of it.tk) {
        if (msgSet.has(t)) hit++;
        else {
          for (const mw of msgSet) {
            if (mw.length >= 4 && t.length >= 4 && (mw.startsWith(t) || t.startsWith(mw))) { hit++; break; }
          }
        }
      }
      if (it.tk.length === 2 && hit === 2) return true;
      if (it.tk.length === 3 && hit >= 2 && (hit === 3 || norm.length <= it.nq.length + 30)) return true;
      if (it.tk.length >= 4 && hit >= Math.max(3, Math.ceil(it.tk.length * 0.6))) return true;
    }
    return false;
  },

  async send(u, text) {
    this.unlockVoice();
    this.stopVoiceTyping();
    this.stopStream();
    const clean = String(text || '').trim();
    if (!clean || !u || this.typing) return;
    this.ensureWelcome(u);
    const history = this.msgs.slice(-8).map(m => ({ from: m.from, text: m.text }));
    this.msgs.push({ from: 'user', text: clean, ts: Date.now() });
    this.typing = true;
    this.mountWidget(u);

    const minDelay = new Promise(ok => setTimeout(ok, 2000));
    let botReply = null;
    if (this.isLearningGameQuestion(clean)) {
      await minDelay;
      botReply = {
        text: `Nice try, **${u.name.split(' ')[0]}**! 😊 I can't answer questions from the **SPES Learning Games** — you've got this! Try solving it on your own to earn your points fairly.`
      };
    } else {
      try {
        const [r] = await Promise.all([
          SPES.API.post('/api/ai/chat', {
            message: clean,
            history,
            context: this.buildContext(u)
          }),
          minDelay
        ]);
        if (r && r.ok && r.data) {
          this._mode = r.data.mode || 'local';
          this._lastReason = r.data.reason || null;
          if (r.data.reply) {
            botReply = { text: r.data.reply, action: null };
          }
        }
      } catch {
        await minDelay;
      }

      if (!botReply) {
        botReply = this.reply(u, clean);
      }
    }

    this.typing = false;
    this.streamReply(u, botReply);
  },

  _streamTimer: null,
  stopStream() {
    if (this._streamTimer) {
      clearInterval(this._streamTimer);
      this._streamTimer = null;
    }
    this.msgs.forEach(m => { if (m.streaming) { m.streaming = false; delete m.shown; } });
  },

  streamReply(u, botReply) {
    this.stopStream();
    const full = String((botReply && botReply.text) || '');
    const msg = { from: 'bot', text: full, shown: '', streaming: true, action: (botReply && botReply.action) || null, ts: Date.now() };
    this.msgs.push(msg);
    if (this.msgs.length > 40) this.msgs = this.msgs.slice(-40);
    if (SPES.Sound) SPES.Sound.play('jarvisMsg');
    this.mountWidget(u);
    setTimeout(() => { if (this.open) this.speakText(full); }, 180);

    // Split into words while preserving spaces and line breaks
    const parts = full.match(/\S+\s*/g) || [full];
    let idx = 0;
    const stepMs = parts.length > 45 ? 42 : 62;
    this._streamTimer = setInterval(() => {
      if (!this.open) { this.stopStream(); return; }
      idx++;
      msg.shown = parts.slice(0, idx).join('');
      const el = document.getElementById('aiStreamTxt');
      if (el) {
        el.innerHTML = this.fmt(msg.shown) + (idx < parts.length ? '<span class="holo-cur">▌</span>' : '');
      }
      if (SPES.Sound) SPES.Sound.play('jarvisType');
      const box = document.getElementById('aiMsgs');
      if (box) box.scrollTop = box.scrollHeight;
      if (idx >= parts.length) {
        this.stopStream();
        if (el) el.innerHTML = this.fmt(full);
        const inp = document.getElementById('aiInput');
        if (inp) inp.focus();
      }
    }, stepMs);
  },

  html(u) {
    if (!u) return '';
    this.ensureWelcome(u);
    const chips = this.quickPrompts(u);
    return `<div class="ai-widget ${this.open ? 'is-open' : ''}" id="spesAiWidget">
      ${this.open ? `<div class="ai-panel holo-hud" role="dialog" aria-label="Jarvis">
        <div class="holo-scan" aria-hidden="true"></div>
        <div class="holo-ring" aria-hidden="true"></div>
        <div class="ai-head">
          ${this.botAvatar('hdr', 'jarvis-hdr')}
          <div class="ai-htxt"><b>Jarvis</b><small><i class="ai-dot"></i>Online</small></div>
          <button type="button" class="ai-hbtn" data-act="ai_spin" title="Rotate Jarvis 360°">🔄</button>
          <button type="button" class="ai-hbtn" data-act="ai_voice" title="${this.voiceOn ? 'Mute Jarvis voice' : 'Enable Jarvis voice'}">${this.voiceOn ? '🔊' : '🔇'}</button>
          <button type="button" class="ai-hbtn" data-act="ai_clear" title="Clear chat">↺</button>
          <button type="button" class="ai-hbtn" data-act="ai_close" title="Close">✕</button>
        </div>
        <div class="ai-msgs" id="aiMsgs">
          ${this.msgs.map((m, i) => `<div class="ai-row ${m.from}">
            ${m.from === 'bot' ? '<img class="ai-mini-bot" src="img/spes-bot.png" alt="">' : ''}
            <div class="ai-bub">
              <div${m.streaming ? ' id="aiStreamTxt"' : ''}>${this.fmt(m.streaming ? (m.shown || '') : m.text)}${m.streaming ? '<span class="holo-cur">▌</span>' : ''}</div>
              ${m.action ? `<button type="button" class="ai-go-btn" data-act="ai_nav" data-t="${this.esc(m.action[0])}">${this.esc(m.action[1])} →</button>` : ''}
              ${m.from === 'bot' ? `<button type="button" class="ai-play-btn" data-act="ai_speak" data-i="${i}" title="Listen">🔊</button>` : ''}
            </div>
          </div>`).join('')}
          ${this.typing ? `<div class="ai-row bot"><img class="ai-mini-bot" src="img/spes-bot.png" alt=""><div class="ai-bub ai-typing"><i></i><i></i><i></i></div></div>` : ''}
        </div>
        <div class="ai-chips">
          ${chips.map(c => `<button type="button" class="ai-chip" data-act="ai_quick" data-q="${this.esc(c)}">${this.esc(c)}</button>`).join('')}
        </div>
        <form class="ai-bar" data-form="ai_chat">
          <button type="button" id="aiMicBtn" class="ai-mic ${this.listening ? 'is-listening' : ''}" data-act="ai_mic" title="${this.listening ? 'Listening... auto-sends after 3s silence (click to stop)' : 'Voice typing (auto-sends after 3s silence)'}" aria-label="Voice typing" aria-pressed="${this.listening ? 'true' : 'false'}">${this.voiceWaveIcon()}</button>
          <input name="q" id="aiInput" maxlength="500" autocomplete="off" placeholder="${this.listening ? 'Listening... (auto-sends in 3s)' : 'Ask Jarvis...'}">
          <button type="submit" class="btn ai-send" style="margin:0">Send</button>
        </form>
      </div>` : ''}
      ${!this.open ? `<div class="ai-callout ${this._calloutOn ? 'is-show' : ''}" id="jarvisCallout" data-act="ai_toggle" role="button" tabindex="0">Hello, I am Jarvis, your AI assistant friend, how can I help you?</div>` : ''}
      <button type="button" class="ai-fab" data-act="ai_toggle" aria-label="Open Jarvis" title="Jarvis (drag to move anywhere)">
        ${this.botAvatar('fab', 'jarvis-fab')}
        <span class="ai-fab-lbl">Jarvis · Drag to move</span>
      </button>
    </div>`;
  },

  _calloutInit: false,
  _calloutOn: false,
  _calloutTs: [],
  _calloutHideTimer: null,

  showCalloutOnce() {
    if (this.open || document.hidden) return;
    const el = document.getElementById('jarvisCallout');
    if (!el) return;
    const now = Date.now();
    // Strictly cap to at most 5 popups within any 60-second window
    this._calloutTs = this._calloutTs.filter(t => now - t < 60000);
    if (this._calloutTs.length >= 5) return;
    this._calloutTs.push(now);
    this._calloutOn = true;
    el.classList.add('is-show');
    if (this._calloutHideTimer) clearTimeout(this._calloutHideTimer);
    this._calloutHideTimer = setTimeout(() => {
      this._calloutOn = false;
      const cur = document.getElementById('jarvisCallout');
      if (cur) cur.classList.remove('is-show');
    }, 4500);
  },

  startCalloutLoop() {
    if (this._calloutInit) return;
    this._calloutInit = true;
    setTimeout(() => this.showCalloutOnce(), 2000);
    // Fires every 12 seconds = 5 popups per 1 minute
    setInterval(() => this.showCalloutOnce(), 12000);
  },

  mountWidget(u) {
    this.bindDrag();
    this.startCalloutLoop();
    const existing = document.getElementById('spesAiWidget');
    if (existing) existing.remove();
    if (!u) return;
    const app = document.getElementById('app');
    if (!app) return;
    app.insertAdjacentHTML('beforeend', this.html(u));
    this.applyPos();
    const box = document.getElementById('aiMsgs');
    if (box) box.scrollTop = box.scrollHeight;
  }
};
