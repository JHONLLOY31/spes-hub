// Native 1-on-1 WebRTC Video & Voice Call Manager for SPES Hub Messenger.
// Mounts its own fixed glassmorphism overlay outside #app so UI re-renders never interrupt media streams.
window.SPES = window.SPES || {};

SPES.Call = {
  ICE_SERVERS: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ],

  state: 'idle', // idle | outgoing | incoming | connecting | connected
  callId: null,
  mode: 'video', // video | audio
  peer: null,
  callerId: null,
  offerSdp: null,
  pc: null,
  localStream: null,
  remoteStream: null,
  pendingIce: [],
  muted: false,
  camOff: false,
  facing: 'user',
  startedAt: 0,
  _afterId: 0,
  _pollTimer: null,
  _pollBusy: false,
  _ringTimer: null,
  _timeoutTimer: null,
  _clockTimer: null,
  _root: null,
  _inited: false,
  _statusText: '',

  uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  },

  esc(s) {
    return (SPES.View && SPES.View.esc) ? SPES.View.esc(s || '') : String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  },

  me() {
    const u = SPES.DB && SPES.DB.get('me', null);
    return (u && (u.role === 'beneficiary' || u.role === 'admin')) ? u : null;
  },

  init() {
    if (this._inited) return;
    this._inited = true;
    this._ensureRoot();
    this._schedulePoll();
    window.addEventListener('beforeunload', () => {
      if (this.state !== 'idle' && this.callId && this.peer) {
        try {
          const duration = this.startedAt ? Math.max(1, Math.round((Date.now() - this.startedAt) / 1000)) : 0;
          const status = this.startedAt ? 'ended' : 'missed';
          navigator.sendBeacon('/api/calls/signal', new Blob([JSON.stringify({
            to: this.peer.id, callId: this.callId, callerId: this.callerId,
            mode: this.mode, kind: 'end', payload: { status, duration }
          })], { type: 'application/json' }));
        } catch {}
      }
    });
  },

  _ensureRoot() {
    if (this._root && document.body.contains(this._root)) return this._root;
    const el = document.createElement('div');
    el.id = 'spesCallRoot';
    el.addEventListener('click', e => {
      const btn = e.target.closest('[data-call-act]');
      if (!btn) return;
      const act = btn.dataset.callAct;
      if (act === 'accept') this.accept();
      else if (act === 'decline') this.decline();
      else if (act === 'end') this.hangup(true, 'Call ended');
      else if (act === 'mute') this.toggleMute();
      else if (act === 'cam') this.toggleCam();
      else if (act === 'flip') this.flipCamera();
    });
    document.body.appendChild(el);
    this._root = el;
    return el;
  },

  _schedulePoll() {
    clearTimeout(this._pollTimer);
    const delay = this.state === 'idle' ? 5500 : (this.state === 'connected' ? 3000 : 900);
    this._pollTimer = setTimeout(() => this._poll(), delay);
  },

  async _poll() {
    if (this._pollBusy) { this._schedulePoll(); return; }
    const u = this.me();
    if (!u || (document.hidden && this.state === 'idle')) {
      this._schedulePoll();
      return;
    }
    this._pollBusy = true;
    try {
      const r = await SPES.API.get(`/api/calls/poll?after=${this._afterId}`);
      if (r.ok && r.data) {
        if (typeof r.data.latestId === 'number' && r.data.latestId > this._afterId) {
          this._afterId = r.data.latestId;
        }
        for (const sig of (r.data.signals || [])) {
          await this._onSignal(sig);
        }
      }
    } catch {}
    finally {
      this._pollBusy = false;
      this._schedulePoll();
    }
  },

  async _send(to, kind, payload = {}, callId = this.callId, mode = this.mode, callerId = this.callerId) {
    if (!to || !callId) return { ok: false };
    return SPES.API.post('/api/calls/signal', { to, callId, callerId, mode, kind, payload });
  },

  _findPeer(id, fallback) {
    const list = (SPES.UserModel && SPES.UserModel.all) ? SPES.UserModel.all() : [];
    const found = list.find(x => x.id === id);
    if (found) return found;
    return fallback || { id, name: 'SPES User', role: 'beneficiary', batch: '', avatar: null };
  },

  async _getMedia(mode, facing = 'user') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Your browser does not support camera/microphone calls (HTTPS required).');
    }
    const audioConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    if (mode === 'audio') {
      return navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
    } catch (err) {
      // Fallback to audio-only if device has no camera or camera is busy
      if (err && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError' || err.name === 'NotReadableError')) {
        this.camOff = true;
        return navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
      }
      throw err;
    }
  },

  _createPc(peerId) {
    const pc = new RTCPeerConnection({ iceServers: this.ICE_SERVERS });
    this.remoteStream = new MediaStream();

    pc.onicecandidate = e => {
      if (e.candidate && this.callId) {
        this._send(peerId, 'ice', { candidate: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate });
      }
    };

    pc.ontrack = e => {
      const stream = (e.streams && e.streams[0]) || null;
      if (stream) {
        stream.getTracks().forEach(t => {
          if (!this.remoteStream.getTracks().some(x => x.id === t.id)) this.remoteStream.addTrack(t);
        });
      } else if (e.track) {
        if (!this.remoteStream.getTracks().some(x => x.id === e.track.id)) this.remoteStream.addTrack(e.track);
      }
      this._attachStreams();
    };

    pc.onconnectionstatechange = () => {
      if (!this.pc) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        this._onConnected();
      } else if (st === 'failed') {
        this.hangup(true, 'Connection failed (network firewall may have blocked peer-to-peer media)');
      } else if (st === 'disconnected') {
        this._setStatus('Reconnecting...');
        setTimeout(() => {
          if (this.pc === pc && (pc.connectionState === 'disconnected' || pc.connectionState === 'failed')) {
            this.hangup(false, 'Call disconnected');
          }
        }, 7000);
      }
    };

    if (this.localStream) {
      this.localStream.getTracks().forEach(track => pc.addTrack(track, this.localStream));
    }
    this.pc = pc;
    return pc;
  },

  async start(peerId, mode = 'video') {
    const u = this.me();
    if (!u) return;
    if (this.state !== 'idle') {
      if (SPES.App && SPES.App.flash) SPES.App.flash('You are already in a call.');
      return;
    }
    const peer = this._findPeer(peerId);
    if (!peer || peer.id === u.id) return;
    if (u.role === 'beneficiary' && peer.role === 'admin') {
      if (SPES.App && SPES.App.flash) SPES.App.flash('You can only message the Administrator; calling the Administrator is disabled.');
      return;
    }

    this.mode = mode === 'audio' ? 'audio' : 'video';
    this.callId = this.uuid();
    this.peer = peer;
    this.callerId = u.id;
    this.muted = false;
    this.camOff = this.mode === 'audio';
    this.facing = 'user';
    this.pendingIce = [];
    this.state = 'outgoing';
    this._statusText = 'Requesting camera & mic...';
    this.render();

    try {
      this.localStream = await this._getMedia(this.mode, this.facing);
      if (this.state !== 'outgoing') { this._stopMedia(); return; }
      this._statusText = 'Ringing...';
      this.render();

      const pc = this._createPc(peer.id);
      const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: this.mode === 'video' });
      await pc.setLocalDescription(offer);

      const res = await this._send(peer.id, 'offer', { sdp: offer.sdp, type: offer.type });
      if (!res.ok) {
        this.hangup(false, res.error || 'Could not start call.');
        return;
      }

      this._startTone('callDial', 2800);
      this._schedulePoll();
      clearTimeout(this._timeoutTimer);
      this._timeoutTimer = setTimeout(() => {
        if (this.state === 'outgoing') this.hangup(true, 'No answer');
      }, 45000);
    } catch (err) {
      const msg = (err && err.name === 'NotAllowedError')
        ? 'Camera or microphone permission was denied. Please allow access in your browser.'
        : (err && err.message) || 'Could not access microphone/camera.';
      this.hangup(false, msg);
    }
  },

  async _onSignal(sig) {
    if (!sig) return;

    if (sig.kind === 'offer') {
      // Ignore if already in a different call -> reply busy
      if (this.state !== 'idle') {
        if (sig.callId !== this.callId) {
          this._send(sig.from, 'busy', { status: 'busy', duration: 0 }, sig.callId, sig.mode, sig.callerId)
            .then(r => { if (r && r.ok && r.data && r.data.callMessage) this._pushCallMessage(r.data.callMessage); });
        }
        return;
      }
      this.state = 'incoming';
      this.callId = sig.callId;
      this.mode = sig.mode === 'audio' ? 'audio' : 'video';
      this.callerId = sig.callerId || sig.from;
      this.peer = this._findPeer(sig.from, sig.caller);
      this.offerSdp = sig.payload;
      this.pendingIce = [];
      this.muted = false;
      this.camOff = this.mode === 'audio';
      this.facing = 'user';
      this._statusText = this.mode === 'video' ? 'Incoming video call...' : 'Incoming voice call...';
      this.render();
      this._startTone('callRing', 2200);
      clearTimeout(this._timeoutTimer);
      this._timeoutTimer = setTimeout(() => {
        if (this.state === 'incoming' && this.callId === sig.callId) {
          this.hangup(false, 'Missed call');
        }
      }, 45000);
      return;
    }

    // All other signals must match current active callId
    if (!this.callId || sig.callId !== this.callId) return;

    if (sig.kind === 'answer' && this.state === 'outgoing' && this.pc) {
      this._stopTone();
      clearTimeout(this._timeoutTimer);
      this.state = 'connecting';
      this._statusText = 'Connecting...';
      this.render();
      try {
        await this.pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
        await this._flushIce();
      } catch (e) {
        this.hangup(true, 'Failed to connect call.');
      }
      return;
    }

    if (sig.kind === 'ice' && sig.payload && sig.payload.candidate) {
      if (this.pc && this.pc.remoteDescription && this.pc.remoteDescription.type) {
        try { await this.pc.addIceCandidate(new RTCIceCandidate(sig.payload.candidate)); } catch {}
      } else {
        this.pendingIce.push(sig.payload.candidate);
      }
      return;
    }

    if (sig.kind === 'decline') {
      this.hangup(false, `${this.peer ? this.peer.name.split(' ')[0] : 'Recipient'} declined the call.`);
      return;
    }

    if (sig.kind === 'busy') {
      this.hangup(false, `${this.peer ? this.peer.name.split(' ')[0] : 'Recipient'} is currently on another call.`);
      return;
    }

    if (sig.kind === 'end') {
      this.hangup(false, 'Call ended.');
    }
  },

  async accept() {
    if (this.state !== 'incoming' || !this.offerSdp || !this.peer) return;
    this._stopTone();
    clearTimeout(this._timeoutTimer);
    this.state = 'connecting';
    this._statusText = 'Connecting...';
    this.render();

    try {
      this.localStream = await this._getMedia(this.mode, this.facing);
      if (this.state !== 'connecting') { this._stopMedia(); return; }
      const pc = this._createPc(this.peer.id);
      await pc.setRemoteDescription(new RTCSessionDescription(this.offerSdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await this._send(this.peer.id, 'answer', { sdp: answer.sdp, type: answer.type });
      await this._flushIce();
      this._attachStreams();
    } catch (err) {
      const msg = (err && err.name === 'NotAllowedError')
        ? 'Camera or microphone permission was denied.'
        : (err && err.message) || 'Could not answer call.';
      this.hangup(true, msg);
    }
  },

  async decline() {
    if (this.state !== 'incoming') return;
    const to = this.peer && this.peer.id;
    const cid = this.callId, m = this.mode, cr = this.callerId;
    this._cleanup();
    if (to && cid) {
      const r = await this._send(to, 'decline', { status: 'declined', duration: 0 }, cid, m, cr);
      if (r && r.ok && r.data && r.data.callMessage) this._pushCallMessage(r.data.callMessage);
    }
  },

  async _flushIce() {
    if (!this.pc || !this.pendingIce.length) return;
    const queue = this.pendingIce.splice(0);
    for (const c of queue) {
      try { await this.pc.addIceCandidate(new RTCIceCandidate(c)); } catch {}
    }
  },

  _onConnected() {
    if (this.state === 'connected') return;
    this._stopTone();
    clearTimeout(this._timeoutTimer);
    this.state = 'connected';
    this.startedAt = Date.now();
    this._statusText = '00:00';
    if (SPES.Sound && SPES.Sound.on) SPES.Sound.play('callJoin');
    this.render();
    clearInterval(this._clockTimer);
    this._clockTimer = setInterval(() => {
      if (this.state !== 'connected') return;
      const secs = Math.max(0, Math.floor((Date.now() - this.startedAt) / 1000));
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      this._statusText = `${mm}:${ss}`;
      const el = this._root && this._root.querySelector('.call-timer');
      if (el) el.textContent = this._statusText;
    }, 1000);
  },

  toggleMute() {
    if (!this.localStream) return;
    this.muted = !this.muted;
    this.localStream.getAudioTracks().forEach(t => { t.enabled = !this.muted; });
    this._updateControlButtons();
  },

  toggleCam() {
    if (!this.localStream) return;
    const tracks = this.localStream.getVideoTracks();
    if (!tracks.length) return;
    this.camOff = !this.camOff;
    tracks.forEach(t => { t.enabled = !this.camOff; });
    this._updateControlButtons();
  },

  async flipCamera() {
    if (!this.localStream || !this.pc || this.mode !== 'video') return;
    const nextFacing = this.facing === 'user' ? 'environment' : 'user';
    try {
      const fresh = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: nextFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      const newTrack = fresh.getVideoTracks()[0];
      if (!newTrack) return;
      newTrack.enabled = !this.camOff;
      const oldTrack = this.localStream.getVideoTracks()[0];
      const sender = this.pc.getSenders().find(s => s.track && s.track.kind === 'video');
      if (sender) await sender.replaceTrack(newTrack);
      if (oldTrack) {
        this.localStream.removeTrack(oldTrack);
        oldTrack.stop();
      }
      this.localStream.addTrack(newTrack);
      this.facing = nextFacing;
      this._attachStreams();
    } catch {
      if (SPES.App && SPES.App.flash) SPES.App.flash('Only one camera is available on this device.');
    }
  },

  _pushCallMessage(msg) {
    if (!msg || !msg.id || !SPES.DB) return;
    const list = SPES.DB.get('messages', []);
    if (!list.some(x => x.id === msg.id)) {
      list.push(msg);
      SPES.DB.set('messages', list);
      if (SPES.App && SPES.App.page === 'messages' && SPES.App.render) {
        SPES.App.render();
        const box = document.getElementById('chatMsgs');
        if (box) box.scrollTop = box.scrollHeight;
      }
    }
  },

  _syncCallHistoryFromServer() {
    if (!SPES.API || !SPES.DB) return;
    SPES.API.get('/api/messages').then(r => {
      if (r && r.ok && r.data && Array.isArray(r.data.messages)) {
        SPES.DB.set('messages', r.data.messages);
        if (SPES.App && SPES.App.page === 'messages' && SPES.App.render) {
          SPES.App.render();
          const box = document.getElementById('chatMsgs');
          if (box) box.scrollTop = box.scrollHeight;
        }
      }
    }).catch(() => {});
  },

  hangup(notifyPeer = true, notice = '') {
    const to = this.peer && this.peer.id;
    const cid = this.callId, m = this.mode, cr = this.callerId;
    const wasActive = this.state !== 'idle';
    const duration = this.startedAt ? Math.max(1, Math.round((Date.now() - this.startedAt) / 1000)) : 0;
    const status = this.startedAt ? 'ended' : 'missed';
    this._cleanup();
    if (wasActive && SPES.Sound && SPES.Sound.on) SPES.Sound.play('callEnd');
    if (notifyPeer && to && cid) {
      this._send(to, 'end', { status, duration }, cid, m, cr).then(r => {
        if (r && r.ok && r.data && r.data.callMessage) this._pushCallMessage(r.data.callMessage);
        else this._syncCallHistoryFromServer();
      });
    } else if (wasActive && cid) {
      this._syncCallHistoryFromServer();
    }
    if (notice && SPES.App && SPES.App.flash) {
      SPES.App.flash(notice, notice === 'Call ended' || notice === 'Call ended.');
    }
  },

  stop() {
    this._cleanup();
    this._afterId = 0;
  },

  _stopTone() {
    clearInterval(this._ringTimer);
    this._ringTimer = null;
  },

  _startTone(soundName, everyMs) {
    this._stopTone();
    const fire = () => { if (SPES.Sound && SPES.Sound.on) SPES.Sound.play(soundName); };
    fire();
    this._ringTimer = setInterval(fire, everyMs);
  },

  _stopMedia() {
    if (this.localStream) {
      this.localStream.getTracks().forEach(t => { try { t.stop(); } catch {} });
      this.localStream = null;
    }
    this.remoteStream = null;
  },

  _cleanup() {
    this._stopTone();
    clearTimeout(this._timeoutTimer);
    clearInterval(this._clockTimer);
    if (this.pc) {
      try { this.pc.onicecandidate = null; this.pc.ontrack = null; this.pc.onconnectionstatechange = null; this.pc.close(); } catch {}
      this.pc = null;
    }
    this._stopMedia();
    this.state = 'idle';
    this.callId = null;
    this.peer = null;
    this.callerId = null;
    this.offerSdp = null;
    this.pendingIce = [];
    this.muted = false;
    this.camOff = false;
    this.startedAt = 0;
    this._statusText = '';
    this.render();
  },

  _setStatus(txt) {
    this._statusText = txt;
    const el = this._root && this._root.querySelector('.call-timer');
    if (el) el.textContent = txt;
  },

  _attachStreams() {
    if (!this._root) return;
    const lv = this._root.querySelector('#callLocalVid');
    const rv = this._root.querySelector('#callRemoteVid');
    const ra = this._root.querySelector('#callRemoteAud');
    if (lv && this.localStream && lv.srcObject !== this.localStream) {
      lv.srcObject = this.localStream;
      lv.play().catch(() => {});
    }
    if (lv) lv.classList.toggle('mirror', this.facing === 'user');
    if (rv && this.remoteStream && rv.srcObject !== this.remoteStream) {
      rv.srcObject = this.remoteStream;
      rv.play().catch(() => {});
    }
    if (ra && this.remoteStream && ra.srcObject !== this.remoteStream) {
      ra.srcObject = this.remoteStream;
      ra.play().catch(() => {});
    }
  },

  _updateControlButtons() {
    if (!this._root) return;
    const mb = this._root.querySelector('[data-call-act="mute"]');
    if (mb) {
      mb.classList.toggle('off', this.muted);
      mb.setAttribute('title', this.muted ? 'Unmute mic' : 'Mute mic');
      const ml = mb.parentElement && mb.parentElement.querySelector('.call-ctrl-lbl');
      if (ml) ml.textContent = this.muted ? 'Unmute' : 'Mute';
    }
    const cb = this._root.querySelector('[data-call-act="cam"]');
    if (cb) {
      cb.classList.toggle('off', this.camOff);
      cb.setAttribute('title', this.camOff ? 'Turn camera on' : 'Turn camera off');
      const cl = cb.parentElement && cb.parentElement.querySelector('.call-ctrl-lbl');
      if (cl) cl.textContent = this.camOff ? 'Cam Off' : 'Camera';
    }
    const lv = this._root.querySelector('#callLocalVid');
    if (lv) lv.classList.toggle('cam-hidden', this.camOff);
  },

  _avHtml(p) {
    if (p && p.avatar) return `<img class="call-av-img" src="${this.esc(p.avatar)}" alt="">`;
    const init = ((p && p.name) || 'S').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    return `<span class="call-av-init">${this.esc(init)}</span>`;
  },

  render() {
    const root = this._ensureRoot();
    if (this.state === 'idle' || !this.peer) {
      root.innerHTML = '';
      root.className = '';
      return;
    }

    const p = this.peer;
    const isVideo = this.mode === 'video';
    const roleTag = p.role === 'admin' ? 'Administrator' : (p.batch ? `Batch ${p.batch}` : 'SPES Beneficiary');

    const svgMic = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>';
    const svgCam = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>';
    const svgFlip = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
    const svgPhone = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

    // Incoming ringing popup banner (works on any tab!)
    if (this.state === 'incoming') {
      root.className = 'call-overlay incoming';
      root.innerHTML = `<div class="call-incoming-card" role="dialog" aria-label="Incoming call">
        <div class="call-pulse-ring">${this._avHtml(p)}</div>
        <div class="call-in-meta">
          <span class="call-badge">${isVideo ? '📹 Video Call' : '📞 Voice Call'}</span>
          <h3>${this.esc(p.name)}</h3>
          <p>${this.esc(roleTag)} · <span class="call-timer">${this.esc(this._statusText)}</span></p>
        </div>
        <div class="call-in-acts">
          <button type="button" class="call-act-btn decline" data-call-act="decline" title="Decline">${svgPhone}<span>Decline</span></button>
          <button type="button" class="call-act-btn accept" data-call-act="accept" title="Accept">${isVideo ? svgCam : svgPhone}<span>Accept</span></button>
        </div>
      </div>`;
      return;
    }

    // Active / Outgoing / Connecting full-screen stage
    root.className = `call-overlay active ${isVideo ? 'is-video' : 'is-audio'}`;
    root.innerHTML = `<div class="call-stage">
      ${isVideo
        ? `<video id="callRemoteVid" class="call-remote" autoplay playsinline></video>
           <video id="callLocalVid" class="call-local ${this.facing === 'user' ? 'mirror' : ''} ${this.camOff ? 'cam-hidden' : ''}" autoplay playsinline muted></video>`
        : `<audio id="callRemoteAud" autoplay></audio>`}

      ${(!isVideo || this.state !== 'connected') ? `<div class="call-center-info">
        <div class="call-pulse-ring ${this.state === 'connected' ? 'calm' : ''}">${this._avHtml(p)}</div>
        <h2>${this.esc(p.name)}</h2>
        <p>${this.esc(roleTag)}</p>
        <span class="call-status-pill call-timer">${this.esc(this._statusText)}</span>
      </div>` : `<div class="call-top-pill">
        <span class="call-live-dot"></span>
        <b>${this.esc(p.name)}</b>
        <span class="call-timer">${this.esc(this._statusText)}</span>
      </div>`}

      <div class="call-dock">
        <div class="call-ctrl-item">
          <button type="button" class="call-ctrl ${this.muted ? 'off' : ''}" data-call-act="mute" title="${this.muted ? 'Unmute mic' : 'Mute mic'}">${svgMic}</button>
          <span class="call-ctrl-lbl">${this.muted ? 'Unmute' : 'Mute'}</span>
        </div>
        ${isVideo ? `<div class="call-ctrl-item">
          <button type="button" class="call-ctrl ${this.camOff ? 'off' : ''}" data-call-act="cam" title="${this.camOff ? 'Turn camera on' : 'Turn camera off'}">${svgCam}</button>
          <span class="call-ctrl-lbl">${this.camOff ? 'Cam Off' : 'Camera'}</span>
        </div>
        <div class="call-ctrl-item">
          <button type="button" class="call-ctrl" data-call-act="flip" title="Flip front/back camera">${svgFlip}</button>
          <span class="call-ctrl-lbl">Flip</span>
        </div>` : ''}
        <div class="call-ctrl-item">
          <button type="button" class="call-ctrl end" data-call-act="end" title="End call">${svgPhone}</button>
          <span class="call-ctrl-lbl">End</span>
        </div>
      </div>
    </div>`;

    this._attachStreams();
  }
};
