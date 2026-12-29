// The controller connects user actions to the Supabase-backed API and tells the views what to draw.
SPES.App = {
  s: { mode: 'login', tab: null, m: null, play: null, board: null, cert: false, as: 'user', day: null, jday: null, cal: null, sub: 'home', confirm: false, lampOn: false },
  anim: true, jpics: [], jkey: null, draft: null, pendingAtt: null, _syncAt: 0, _syncing: false,
  GAME_ACTS: ['open', 'quit', 'cert', 'answer', 'next', 'retry', 'flip', 'cell', 'mute'],
  TABS: {
    beneficiary: ['dashboard', 'attendance', 'journal', 'messages', 'calendar', 'games', 'board', 'badges', 'notifs', 'profile', 'settings'],
    head: ['dashboard', 'analytics', 'personal', 'accounts', 'journals', 'board', 'answers', 'calendar', 'notifs', 'profile', 'settings'],
    admin: ['dashboard', 'approvals', 'review', 'qrscan', 'journals', 'messages', 'admin', 'announce', 'feedback', 'calendar', 'board', 'notifs', 'profile', 'settings']
  },

  async init() {
    const root = document.getElementById('app');
    root.addEventListener('click', e => {
      if (this.user() && 'Notification' in window) {
        if (Notification.permission === 'granted' && SPES.PWA && SPES.PWA.ensurePushSubscribed) {
          SPES.PWA.ensurePushSubscribed();
        } else if (!this._notifPermAsked && Notification.permission === 'default') {
          this._notifPermAsked = true;
          try {
            Notification.requestPermission().then(p => {
              if (p === 'granted' && SPES.PWA && SPES.PWA.ensurePushSubscribed) SPES.PWA.ensurePushSubscribed();
            }).catch(() => {});
          } catch {}
        }
      }
      if (e.target && e.target.id === 'bugModalLayer') {
        this.s.bugModal = false;
        e.target.remove();
        return;
      }
      const t = e.target.closest('[data-act]');
      if (t && t.tagName !== 'SELECT') this.act(t.dataset.act, t.dataset, t);
      const tog = e.target.closest('[data-gdd-toggle]');
      if (tog) {
        const box = tog.closest('[data-gdd]'), open = !box.classList.contains('open');
        document.querySelectorAll('[data-gdd].open').forEach(x => { x.classList.remove('open'); x.querySelector('[data-gdd-toggle]').setAttribute('aria-expanded', 'false'); });
        if (open) { box.classList.add('open'); tog.setAttribute('aria-expanded', 'true'); }
        return;
      }
      const pick = e.target.closest('[data-gdd-pick]');
      if (pick) {
        const box = pick.closest('[data-gdd]'), val = pick.dataset.gddPick, btn = box.querySelector('[data-gdd-toggle]');
        box.querySelector('input[name="gender"]').value = val;
        btn.querySelector('.gdd-txt').textContent = val;
        btn.classList.remove('is-m', 'is-f');
        btn.classList.add(val === 'Male' ? 'is-m' : 'is-f');
        box.querySelectorAll('[data-gdd-pick]').forEach(o => o.classList.toggle('on', o === pick));
        box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
        btn.classList.remove('field-bad');
        const gErr = box.closest('form') && box.closest('form').querySelector('[data-ferr="gender"]');
        if (gErr) gErr.textContent = '';
        return;
      }
      if (!e.target.closest('[data-gdd]')) {
        document.querySelectorAll('[data-gdd].open').forEach(x => { x.classList.remove('open'); x.querySelector('[data-gdd-toggle]').setAttribute('aria-expanded', 'false'); });
      }
      if (this.s.notifMenuId && !e.target.closest('.ndots-wrap')) {
        this.s.notifMenuId = null; this.anim = false; this.render();
      }
      if (this.s.chatMenuId && !e.target.closest('.bub-sheet') && !e.target.closest('[data-msg-hold]') && !e.target.closest('.msg-rx-trig')) {
        this.s.chatMenuId = null; this.anim = false; this.render();
      }
    });

    // Touch swipe-left to reveal Delete on Notifications + Long-press on Chat messages
    let sw = null, holdTimer = null, holdStart = null;
    root.addEventListener('touchstart', e => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      const nEl = e.target.closest('[data-nswipe]');
      if (nEl && !e.target.closest('.ndots-wrap') && !e.target.closest('.nswipe-del')) {
        sw = { el: nEl, card: nEl.querySelector('.nswipe-card'), x0: t.clientX, y0: t.clientY, dx: 0, locked: false, wasOpen: nEl.classList.contains('swiped') };
      }
      const mEl = e.target.closest('[data-msg-hold]');
      if (mEl && !e.target.closest('.bub-sheet')) {
        holdStart = { x: t.clientX, y: t.clientY, mid: mEl.dataset.msgHold };
        clearTimeout(holdTimer);
        holdTimer = setTimeout(() => {
          if (!holdStart) return;
          this.s.chatMenuId = holdStart.mid;
          if (navigator.vibrate) try { navigator.vibrate(15); } catch {}
          this.anim = false;
          this.render();
        }, 430);
      }
    }, { passive: true });
    root.addEventListener('touchmove', e => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      if (holdStart && (Math.abs(t.clientX - holdStart.x) > 10 || Math.abs(t.clientY - holdStart.y) > 10)) {
        clearTimeout(holdTimer); holdStart = null;
      }
      if (!sw || !sw.card) return;
      const dx = t.clientX - sw.x0, dy = t.clientY - sw.y0;
      if (!sw.locked) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { sw = null; return; }
        if (Math.abs(dx) > 8) sw.locked = true;
      }
      if (sw.locked) {
        const base = sw.wasOpen ? -88 : 0;
        const next = Math.max(-96, Math.min(0, base + dx));
        sw.dx = next;
        sw.card.style.transition = 'none';
        sw.card.style.transform = `translateX(${next}px)`;
      }
    }, { passive: true });
    const endTouch = () => {
      clearTimeout(holdTimer); holdStart = null;
      if (!sw || !sw.card) { sw = null; return; }
      sw.card.style.transition = '';
      sw.card.style.transform = '';
      if (sw.locked) {
        const open = sw.dx < -40;
        document.querySelectorAll('.nswipe.swiped').forEach(x => { if (x !== sw.el) x.classList.remove('swiped'); });
        sw.el.classList.toggle('swiped', open);
      }
      sw = null;
    };
    root.addEventListener('touchend', endTouch, { passive: true });
    root.addEventListener('touchcancel', endTouch, { passive: true });
    root.addEventListener('contextmenu', e => {
      const mEl = e.target.closest('[data-msg-hold]');
      if (!mEl) return;
      e.preventDefault();
      this.s.chatMenuId = mEl.dataset.msgHold;
      this.anim = false;
      this.render();
    });
    root.addEventListener('input', e => {
      if (e.target && e.target.classList && e.target.classList.contains('field-bad')) {
        e.target.classList.remove('field-bad');
        const fm = e.target.closest('form');
        const fe = fm && e.target.name && fm.querySelector(`[data-ferr="${e.target.name}"]`);
        if (fe) fe.textContent = '';
        const sib = e.target.nextElementSibling;
        if (sib && sib.classList && sib.classList.contains('ferr') && !sib.dataset.ferr) sib.remove();
      }
      if (e.target.id === 'classSearch') { this.s.roomQ = e.target.value; this.applySearch(); }
      if (e.target.id === 'chatSearch') {
        this.s.chatQ = e.target.value;
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-chat-search]').forEach(el => { el.hidden = !el.dataset.chatSearch.includes(q); });
      }
      if (e.target.id === 'pisSearch') {
        this.s.pisQ = e.target.value;
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-pis-search]').forEach(el => { el.hidden = !el.dataset.pisSearch.includes(q); });
      }
      if (e.target.id === 'acctSearch') {
        this.s.acctQ = e.target.value;
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-acct-search]').forEach(el => { el.hidden = !el.dataset.acctSearch.includes(q); });
      }
      if (e.target.id === 'jrnSearch') {
        this.s.jrn = { ...(this.s.jrn || {}), q: e.target.value };
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-jrn-search]').forEach(el => { el.hidden = !el.dataset.jrnSearch.includes(q); });
      }
      if (e.target.id === 'revSearch') {
        this.s.revQ = e.target.value;
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-rev-search]').forEach(el => { el.hidden = !el.dataset.revSearch.includes(q); });
      }
      if (e.target.id === 'chatInput' && this.s.chatPeer) {
        this.s.chatDraft = e.target.value;
        this.syncChatSendBtn();
        const now = Date.now();
        if (!this._lastTypePing || now - this._lastTypePing > 2200) {
          this._lastTypePing = now;
          SPES.API.post('/api/messages/typing', { to: this.s.chatPeer });
        }
        clearTimeout(this._typeOffTimer);
        this._typeOffTimer = setTimeout(() => { SPES.API.post('/api/messages/typing', { to: null }); }, 4000);
      }
      if (e.target.id === 'chatGifSearch') {
        this.s.chatGifQ = e.target.value;
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll('[data-gif-search]').forEach(el => { el.hidden = !el.dataset.gifSearch.includes(q); });
      }
      if (e.target.id === 'noteModalInp') {
        const cnt = document.getElementById('noteCount');
        if (cnt) cnt.textContent = `${e.target.value.length} / 60`;
      }
    });
    root.addEventListener('input', e => {
      if (e.target.id !== 'ansSearch') return;
      this.s.keyOpen = Date.now();
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('.ansroom').forEach(r => { let n = 0; r.querySelectorAll('.ansitem').forEach(i => { const hit = !q || i.textContent.toLowerCase().includes(q); i.hidden = !hit; if (hit) n++; }); r.hidden = !n; r.open = !!q && n > 0; });
    });
    root.addEventListener('click', () => { if (this.s.keyOpen) this.s.keyOpen = Date.now(); }, true);
    root.addEventListener('change', e => {
      if (e.target && e.target.classList && e.target.classList.contains('field-bad')) {
        e.target.classList.remove('field-bad');
        const fm = e.target.closest('form');
        const fe = fm && e.target.name && fm.querySelector(`[data-ferr="${e.target.name}"]`);
        if (fe) fe.textContent = '';
        const sib = e.target.nextElementSibling;
        if (sib && sib.classList && sib.classList.contains('ferr') && !sib.dataset.ferr) sib.remove();
      }
      if (e.target.name === 'privacyConsent' && e.target.checked) {
        const fm = e.target.closest('form');
        const fe = fm && fm.querySelector('[data-ferr="privacyConsent"]');
        if (fe) fe.textContent = '';
      }
      if (e.target.id === 'attDate' && e.target.value) { this.s.roomDate = e.target.value; this.render(); }
      if (e.target.id === 'privacyAgreeChk') { const b = document.getElementById('privacyAgreeBtn'); if (b) b.disabled = !e.target.checked; }
    });

    // Cross-device presence heartbeat & idle lock for answer key (pauses when tab is hidden)
    setInterval(async () => {
      if (document.hidden) return;
      const u = this.user();
      if (u) {
        const pr = await SPES.API.post('/api/presence', { online: true });
        if (pr.ok && pr.data && pr.data.presence) {
          SPES.DB.set('presence', pr.data.presence);
          this.refreshPresence();
        }
      }
      if (this.s.keyOpen && this.s.tab === 'answers' && Date.now() - this.s.keyOpen > 600000) { this.s.keyOpen = 0; this.s.keyData = null; this.render(); }
    }, 45000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.user()) this.syncBg();
    });

    root.addEventListener('change', e => {
      const i = e.target, u = this.user();
      if (i.dataset.act === 'board') { this.s.board = i.value; this.render(); }
      else if (i.dataset.act === 'anbatch') { this.s.anBatch = i.value; this.anim = false; this.render(); }
      else if (i.dataset.act === 'qrslot') { this.s.qrSlot = i.value; }
      else if (i.dataset.act === 'lang') { this.pref('lang', i.value); }
      else if (i.classList.contains('pick')) { i.closest('form').querySelector('.pv').innerHTML = i.files[0] ? `<img class="thumb" src="${URL.createObjectURL(i.files[0])}" alt="Preview">` : ''; }
      else if (i.classList.contains('chatpick') && i.files[0]) {
        const file = i.files[0];
        const done = img => {
          this.pendingChatImg = img;
          this.s.chatTray = null;
          i.value = '';
          this.anim = false;
          this.render();
        };
        if (file.type === 'image/gif') {
          if (file.size > 3 * 1024 * 1024) { this.flash('GIF must be under 3 MB.'); i.value = ''; this.render(); return; }
          const fr = new FileReader();
          fr.onload = () => done(fr.result);
          fr.readAsDataURL(file);
        } else {
          this.readImage(file, 960).then(done);
        }
      }
      else if (i.classList.contains('jpick')) this.addPics([...i.files]).then(() => { i.value = ''; });
      else if (i.classList.contains('avpick') && i.files[0]) this.readImage(i.files[0], 220).then(async img => {
        SPES.UserModel.updateLocal(u.id, { avatar: img });
        this.flash('Profile photo updated.', true);
        this.render();
        const r = await SPES.API.patch('/api/profile', { avatar: img });
        if (r.ok) SPES.UserModel.updateLocal(u.id, r.data.user);
        else { this.flash(r.error); this.render(); }
      });
      else if (i.classList.contains('idpick') && i.files[0]) this.readImage(i.files[0], 480).then(async img => {
        const curSettings = { ...(u.settings || {}), idCard: { ...((u.settings || {}).idCard || {}), photo: img } };
        SPES.UserModel.updateLocal(u.id, { settings: curSettings });
        this.flash('Formal ID photo updated.', true);
        this.anim = false;
        this.render();
        const r = await SPES.API.patch('/api/profile', { idPhoto: img });
        if (r.ok) SPES.UserModel.updateLocal(u.id, r.data.user);
        else { this.flash(r.error); this.render(); }
      });
    });

    root.addEventListener('click', e => {
      const b = e.target.closest('.pw-eye'); if (!b) return;
      const i = b.parentElement.querySelector('input'), show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      b.innerHTML = show ? this.EYE_OFF : this.EYE;
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      b.setAttribute('aria-pressed', String(show));
    });
    root.addEventListener('submit', e => { e.preventDefault(); this.submit(e.target.dataset.form, e.target, e.submitter && e.submitter.value, e.submitter); });
    root.addEventListener('reset', e => { const pv = e.target.querySelector('.pv'); if (pv) pv.innerHTML = ''; });
    // Real-time ~0.9s live Messenger sync (pauses automatically when tab is hidden)
    setInterval(async () => {
      if (document.hidden) return;
      const u = this.user();
      if (!u || (u.role !== 'beneficiary' && u.role !== 'admin') || this.s.tab !== 'messages' || this._chatPollBusy || this._sendingChat > 0 || this.s.chatEditId || this.s.chatMenuId || this.s.chatTray || this._voiceRec) return;
      this._chatPollBusy = true;
      try {
        const r = await SPES.API.get('/api/messages');
        if (r.ok && r.data) {
          const prevList = SPES.DB.get('messages', []);
          const cleanSig = list => JSON.stringify(list.map(({ _pending, _justSent, ...rest }) => rest));
          const prevSig = cleanSig(prevList);
          const prevTyping = this.s.chatPeer ? SPES.ChatView.isTypingToMe(this.s.chatPeer, u.id) : false;
          const serverNext = r.data.messages || [];
          // Preserve any in-flight optimistic messages so background polls NEVER make a sent message disappear
          const pendingLocal = prevList.filter(m => m._pending || String(m.id).startsWith('tmp_'));
          const next = pendingLocal.length
            ? [...serverNext, ...pendingLocal.map(m => ({ ...m, _justSent: false }))]
            : serverNext;
          const gotIncoming = serverNext.length > prevList.filter(m => !m._pending).length && serverNext.some(m => m.to === u.id && !prevList.some(p => p.id === m.id));
          SPES.DB.set('presence', r.data.presence || SPES.DB.get('presence', {}));
          if (r.data.peers) {
            const me = this.user();
            const existing = SPES.UserModel.all().filter(x => !r.data.peers.some(p => p.id === x.id) && x.id !== me.id);
            SPES.DB.set('users', [me, ...r.data.peers, ...existing]);
          }
          SPES.DB.set('messages', next);
          const nextTyping = this.s.chatPeer ? SPES.ChatView.isTypingToMe(this.s.chatPeer, u.id) : false;
          const changed = prevSig !== cleanSig(next) || prevTyping !== nextTyping;
          if (changed) {
            if (gotIncoming) {
              const latestIn = next.filter(m => m.to === u.id && m.from !== u.id && !m.unsent).slice(-1)[0];
              if (latestIn) this.notifyIncomingMessage(latestIn, u);
              else if (SPES.Sound && SPES.Sound.on) SPES.Sound.play('msgIn');
            }
            if (this.s.chatPeer && next.some(m => m.from === this.s.chatPeer && m.to === u.id && !m.readAt && !m.unsent)) {
              SPES.API.post('/api/messages/read', { from: this.s.chatPeer });
            }
            // Zero-blink surgical Messenger sync: patch #chatMsgs in place instead of rebuilding the whole page!
            const box = document.getElementById('chatMsgs');
            const peerObj = this.s.chatPeer ? SPES.UserModel.byId(this.s.chatPeer) : null;
            if (box && peerObj && SPES.ChatView && SPES.ChatView.renderBubbleRow) {
              const wasAtBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 80;
              const th = SPES.ChatView.thread(u, peerObj.id);
              const lastMine = [...th].reverse().find(m => m.from === u.id && !m.unsent) || null;
              const emptyNote = box.querySelector('.chat-empty-note');
              if (emptyNote && th.length) emptyNote.remove();
              const oldTyp = box.querySelector('.typing-bub');
              if (oldTyp && oldTyp.closest('.bub-row')) oldTyp.closest('.bub-row').remove();

              for (const m of th) {
                const existingRow = box.querySelector(`[data-row-mid="${m.id}"]`);
                const html = SPES.ChatView.renderBubbleRow(u, peerObj, existingRow ? m : { ...m, _justSent: true }, { lastMine });
                if (!existingRow) {
                  box.insertAdjacentHTML('beforeend', html);
                } else {
                  const prevM = prevList.find(x => x.id === m.id);
                  const rowChanged = !prevM
                    || prevM.body !== m.body
                    || prevM.unsent !== m.unsent
                    || prevM.editedAt !== m.editedAt
                    || prevM.readAt !== m.readAt
                    || JSON.stringify(prevM.reactions || {}) !== JSON.stringify(m.reactions || {})
                    || (lastMine && lastMine.id === m.id);
                  if (rowChanged) existingRow.outerHTML = html;
                }
              }
              if (nextTyping) {
                box.insertAdjacentHTML('beforeend', '<div class="bub-row theirs msg-pop-in"><div class="bubble typing-bub"><i></i><i></i><i></i></div></div>');
              }
              if (wasAtBottom) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
            } else {
              const input = document.getElementById('chatInput');
              const draft = input ? input.value : '';
              const focused = input && document.activeElement === input;
              this.anim = false;
              this.render();
              const ni = document.getElementById('chatInput');
              if (ni && draft) ni.value = draft;
              if (ni && focused) ni.focus({ preventScroll: true });
            }
          }
        }
      } finally { this._chatPollBusy = false; }
    }, 2600);

    // Ultra-lightweight 15s pulse check (~150 bytes) — only triggers full sync when a new message or notification arrives
    setInterval(() => {
      if (!document.hidden && this.user() && this.s.tab !== 'messages') this.pulseBg();
    }, 15000);
    if (SPES.Call && SPES.Call.init) SPES.Call.init();
    // Unlock Web Audio silently on first user gesture so background message/notification chimes can play
    const unlockAudio = () => {
      try {
        if (SPES.Sound && !SPES.Sound.ctx) SPES.Sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (SPES.Sound && SPES.Sound.ctx && SPES.Sound.ctx.state === 'suspended') SPES.Sound.ctx.resume();
      } catch {}
    };
    document.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    document.addEventListener('keydown', unlockAudio, { once: true, passive: true });

    setInterval(() => this.tickClock(), 1000);
    setInterval(() => {
      if (!this.user() || this.s.tab !== 'attendance' || this.s.attConfirm || this.attSig === undefined) return;
      const sig = this.attSigNow();
      if (sig !== this.attSig) { this.attSig = sig; this.render(); }
    }, 10000);

    this.s.as = this.portal();
    window.addEventListener('hashchange', () => { this.s.as = this.portal(); this.s.mode = 'login'; this.render(); });

    // Handle Supabase Auth redirects (Google OAuth, Email Verification, Password Reset)
    if (this.portal() === 'user' && (location.hash.includes('access_token=') || location.hash.includes('error'))) {
      const hp = new URLSearchParams(location.hash.slice(1));
      const qp = new URLSearchParams(location.search);
      const flow = qp.get('flow') || '';
      const hashType = hp.get('type') || '';
      const isVerify = flow === 'verify' || hashType === 'signup' || hashType === 'magiclink';
      const isReset = flow === 'reset' || flow === 'email_reset' || hashType === 'recovery';
      history.replaceState(null, '', location.pathname);
      if (hp.get('error_description') || hp.get('error')) {
        this.flash(hp.get('error_description') || 'Authentication link expired or was cancelled.');
        if (isReset) this.s.mode = 'forgot';
      } else if (isVerify) {
        this.s.unverifiedEmail = null;
        this.flash('Email verified! Your email address is now confirmed. Once the administrator approves your registration, you can log in.', true);
        this.s.mode = 'login';
      } else if (hp.get('access_token')) {
        SPES.View.mount(`<div class="fx"><div class="fx-in"><img src="img/logo.png" alt=""><b>${isReset ? 'Verifying your account' : 'Signing in with Google'}</b><span>Please wait...</span><i class="fx-bar"></i></div></div>`);
        const accessToken = hp.get('access_token');
        if (isReset) {
          const vr = await SPES.API.post('/api/auth/google/verify-reset', { accessToken });
          this.s.mode = 'forgot';
          if (!vr.ok) this.flash(vr.error);
          else { this.s.googleResetToken = accessToken; this.s.googleReset = vr.data; }
        } else {
          const gr = await SPES.API.post('/api/auth/google/session', { accessToken });
          if (!gr.ok) {
            this.flash(gr.error);
          } else if (gr.data.status === 'needs_profile') {
            this.s.googleToken = accessToken;
            this.s.googleData = gr.data;
            this.s.mode = 'google_setup';
          } else if (gr.data.status === 'logged_in') {
            await SPES.API.bootstrap();
            this._syncAt = Date.now();
            this.transition('Welcome back,', gr.data.user.name, true);
            return;
          }
        }
      }
      this.render();
      return;
    }

    // Instant paint from session cache if available, then refresh in background (eliminates 2-step /api/me + /api/bootstrap wait)
    const isAdminPortal = this.portal() === 'admin';
    if (SPES.API.restoreCache()) {
      const cu = this.user();
      if (cu && (cu.role !== 'beneficiary') === isAdminPortal) {
        this.render();
        this.syncBg(true);
        return;
      }
      SPES.DB.clear();
    }

    const boot = await SPES.API.bootstrap();
    if (boot.ok && this.user()) {
      if ((this.user().role !== 'beneficiary') !== isAdminPortal) {
        SPES.DB.clear();
      } else {
        this._syncAt = Date.now();
      }
    }
    this.render();
  },

  // Ultra-lightweight pulse check (~150 bytes) that avoids heavy 15-table /api/bootstrap polling when idle
  async pulseBg() {
    const me = this.user();
    if (!me || this._pulseBusy || this._syncing || document.hidden) return;
    this._pulseBusy = true;
    try {
      const r = await SPES.API.get('/api/pulse');
      if (!r.ok || !r.data) return;
      const { lastMsgId, lastNotifId } = r.data;
      const curMsgs = SPES.DB.get('messages', []) || [];
      const curNotifs = SPES.NotifModel ? SPES.NotifModel.for(me) : [];
      const hasNewMsg = !!(lastMsgId && !curMsgs.some(m => m.id === lastMsgId));
      const hasNewNotif = !!(lastNotifId && !curNotifs.some(n => n.id === lastNotifId));
      if (hasNewMsg || hasNewNotif) {
        this.syncBg(true);
      }
    } finally {
      this._pulseBusy = false;
    }
  },

  // Silent background refresh so clicks render in 0ms while staying up to date across devices
  syncBg(force = false) {
    const me0 = this.user();
    if (!me0 || this._syncing || document.hidden) return;
    if (!force && Date.now() - this._syncAt < 25000) return;
    this._syncing = true;
    const prevTab = this.s.tab;
    const prevMsgIds = new Set((SPES.DB.get('messages', []) || []).map(m => m.id));
    const prevNotifIds = new Set((SPES.NotifModel ? SPES.NotifModel.for(me0) : []).map(n => n.id));
    SPES.API.bootstrap().then(r => {
      this._syncing = false;
      if (!r.ok) {
        if (r.status === 401) { this.anim = false; this.render(); }
        return;
      }
      this._syncAt = Date.now();
      if (r.changed === false) return; // Skip pointless full-DOM re-render when nothing changed!

      // Play Messenger-style sound + show floating banner & OS/App notification on new incoming message
      const me1 = this.user();
      if (me1) {
        const nextMsgs = SPES.DB.get('messages', []) || [];
        const incoming = nextMsgs.filter(m => m.to === me1.id && m.from !== me1.id && !m.unsent && !prevMsgIds.has(m.id));
        const nextNotifs = SPES.NotifModel ? SPES.NotifModel.for(me1) : [];
        const hasNewNotif = nextNotifs.some(n => !prevNotifIds.has(n.id));
        if (incoming.length) {
          this.notifyIncomingMessage(incoming[incoming.length - 1], me1);
        } else if (hasNewNotif && SPES.Sound && SPES.Sound.on) {
          SPES.Sound.play('notif');
        }
      }

      // Don't interrupt active typing, open modals, or an active game round
      const ae = document.activeElement;
      const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT');
      if (!typing && !this.s.play && !this.s.confirm && !this.s.delConfirm && !this.s.declineConfirm && !this.s.attConfirm && this.s.tab === prevTab) {
        this.anim = false;
        this.render();
      }
    }).catch(() => { this._syncing = false; });
  },

  notifyIncomingMessage(msg, me) {
    if (!msg || !me) return;
    if (this._lastNotifiedMsgId === msg.id) return;
    this._lastNotifiedMsgId = msg.id;

    // 1. Crisp Messenger notification sound effect + gentle mobile vibration
    if (SPES.Sound && SPES.Sound.on) { try { SPES.Sound.play('msgIn'); } catch {} }
    if (navigator.vibrate) { try { navigator.vibrate([110, 55, 110]); } catch {} }

    const sender = (SPES.UserModel && SPES.UserModel.byId(msg.from)) || { name: 'New Message' };
    const senderName = sender.name || 'SPES Hub User';
    let preview = String(msg.text || '').trim();
    if (/^\[call:/i.test(preview)) preview = '📞 Call update';
    else if (!preview && msg.audio) preview = '🎤 Sent a voice message';
    else if (!preview && msg.image) preview = '📷 Sent a photo';
    else if (!preview) preview = 'Sent you a message';
    if (preview.length > 72) preview = preview.slice(0, 72) + '…';

    // 2. Real OS / Mobile App Notification (when permitted, especially if minimized or in another tab)
    if ('Notification' in window && Notification.permission === 'granted' && (document.hidden || this.s.tab !== 'messages' || this.s.chatPeer !== msg.from)) {
      const opts = {
        body: preview,
        icon: '/img/logo-192.png?v=hex6',
        badge: '/img/logo-192.png?v=hex6',
        tag: 'spes-msg-' + msg.from,
        renotify: true,
        vibrate: [110, 55, 110]
      };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(reg => reg.showNotification(`💬 ${senderName}`, opts)).catch(() => {
          try { new Notification(`💬 ${senderName}`, opts); } catch {}
        });
      } else {
        try { new Notification(`💬 ${senderName}`, opts); } catch {}
      }
    }

    // 3. In-App Floating Messenger Notification Banner (skip only if already viewing this exact chat)
    if (this.s.tab === 'messages' && this.s.chatPeer === msg.from && !document.hidden) return;
    const old = document.getElementById('spesMsgToast');
    if (old) old.remove();
    clearTimeout(this._msgToastTimer);

    const toast = document.createElement('div');
    toast.id = 'spesMsgToast';
    toast.className = 'msg-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<img src="${sender.avatar ? SPES.View.esc(sender.avatar) : 'img/logo-192.png?v=hex6'}" alt="">
      <div class="msg-toast-body">
        <b>💬 ${SPES.View.esc(senderName)}</b>
        <span>${SPES.View.esc(preview)}</span>
      </div>
      <button type="button" class="msg-toast-x" aria-label="Close">✕</button>`;
    toast.addEventListener('click', e => {
      if (e.target.closest('.msg-toast-x')) { toast.remove(); return; }
      toast.remove();
      this.s.chatPeer = msg.from;
      this.go('messages');
    });
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    this._msgToastTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 320);
    }, 5500);
  },

  setBusy(btn, on) {
    if (!btn) return;
    btn.classList.toggle('is-busy', !!on);
    btn.disabled = !!on;
  },

  portal() { return window.SPES_PORTAL || (location.hash === '#admin' ? 'admin' : 'user'); },

  EYE: '<svg class="ic" viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  EYE_OFF: '<svg class="ic" viewBox="0 0 24 24"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.9 9.9 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>',
  addEyes() {
    document.querySelectorAll('#app input[type=password]').forEach(i => {
      if (i.parentElement.classList.contains('pw')) return;
      const w = document.createElement('span'), b = document.createElement('button');
      w.className = 'pw'; i.parentNode.insertBefore(w, i); w.appendChild(i);
      b.type = 'button'; b.className = 'pw-eye'; b.innerHTML = this.EYE; b.setAttribute('aria-label', 'Show password'); b.setAttribute('aria-pressed', 'false'); w.appendChild(b);
    });
  },
  user() { return SPES.UserModel.session(); },
  pref(k, v) {
    const u = this.user();
    if (!u) return;
    if (k === 'theme') {
      document.documentElement.classList.add('theme-xfade');
      clearTimeout(this._xfadeT);
      this._xfadeT = setTimeout(() => document.documentElement.classList.remove('theme-xfade'), 480);
    }
    const settings = { ...(u.settings || {}), [k]: v };
    SPES.UserModel.updateLocal(u.id, { settings });
    if (k === 'lang' && SPES.I18n) {
      SPES.I18n.lang = v || 'en';
      document.documentElement.lang = SPES.I18n.lang;
    }
    this.anim = false;
    this.render(k === 'lang');
    SPES.API.patch('/api/profile', { settings });
  },
  applyPrefs(u) {
    const st = (u && u.settings) || {};
    const theme = st.theme || 'light';
    document.documentElement.dataset.theme = theme;
    document.body.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('font-lg', st.fontSize === 'large');
    document.body.classList.toggle('reduce-motion', !!st.reduceMotion);
    SPES.I18n.lang = st.lang || 'en';
    document.documentElement.lang = SPES.I18n.lang;
    SPES.Sound.on = st.sound !== false;
  },
  flash(text, ok, info) { this.s.m = { text, ok, info }; },
  applySearch() {
    const inp = document.getElementById('classSearch'); if (!inp) return;
    const q = inp.value.trim().toLowerCase(); let n = 0;
    document.querySelectorAll('.classroom-user,.attrow').forEach(x => { const hit = x.dataset.search.includes(q); x.hidden = !hit; if (hit) n++; });
    const nm = document.getElementById('noMatch'); if (nm) nm.hidden = n > 0 || !q;
  },
  refreshPresence() {
    const box = document.getElementById('onlinePanel'); if (!box || !this.s.room) return;
    const P = SPES.PresenceModel, V = SPES.View;
    box.innerHTML = V.onlineInner(SPES.UserModel.all().filter(x => x.role === 'beneficiary' && x.batch === this.s.room));
    document.querySelectorAll('[data-presence]').forEach(el => el.classList.toggle('on', P.online(el.dataset.presence)));
    document.querySelectorAll('[data-pres-text]').forEach(el => { el.textContent = P.label(el.dataset.presText); });
  },
  attSigNow() { const A = SPES.AttendanceModel; return Object.keys(A.SLOTS).map(k => A.windowState(k).state).join(); },
  tickClock() {
    const tEl = document.querySelector('[data-clk-time]');
    if (!tEl) return;
    const now = new Date();
    tEl.textContent = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
    const dEl = document.querySelector('[data-clk-date]');
    if (dEl) dEl.textContent = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric' }).format(now);
  },
  transition(title, sub, reveal) {
    const o = document.createElement('div');
    o.setAttribute('aria-hidden', 'true');
    if (reveal === true) {
      // Cinematic "SPES Hub Logo Double-Door Portal" OPENING transition into Dashboard (3.6s)
      o.className = 'fx fx-door';
      o.innerHTML = `<div class="fx-door-panel fx-door-bg-l"></div>
        <div class="fx-door-panel fx-door-bg-r"></div>
        <div class="fx-door-seam"></div>
        <div class="fx-door-center">
          <div class="fx-door-halo"></div>
          <div class="fx-door-logo">
            <div class="fx-door-half fx-door-l"><img src="img/logo.png?v=hex5" alt=""></div>
            <div class="fx-door-half fx-door-r"><img src="img/logo.png?v=hex5" alt=""></div>
          </div>
          <div class="fx-door-txt">
            <b>${SPES.View.esc(title)}</b>
            <span>${SPES.View.esc(sub)}</span>
          </div>
        </div>`;
      document.body.appendChild(o);
      // Paint Dashboard cleanly behind the closed logo doors first
      setTimeout(() => { this.render(true); }, 1050);
      // Play door-open SFX, ignite golden seam & swing the SPES Hub logo open like double doors!
      setTimeout(() => {
        if (SPES.Sound && SPES.Sound.on) { try { SPES.Sound.play('doorOpen'); } catch {} }
        o.classList.add('opening');
        const app = document.getElementById('app');
        if (app) {
          app.classList.add('door-enter');
          setTimeout(() => app.classList.remove('door-enter'), 1850);
        }
      }, 1450);
      setTimeout(() => o.remove(), 3650);
      return;
    }
    if (reveal === 'close') {
      // Cinematic "SPES Hub Logo Double-Door" CLOSING transition on Log Out (3.3s)
      o.className = 'fx fx-door is-close';
      o.innerHTML = `<div class="fx-door-panel fx-door-bg-l"></div>
        <div class="fx-door-panel fx-door-bg-r"></div>
        <div class="fx-door-seam"></div>
        <div class="fx-door-center">
          <div class="fx-door-halo"></div>
          <div class="fx-door-logo">
            <div class="fx-door-half fx-door-l"><img src="img/logo.png?v=hex5" alt=""></div>
            <div class="fx-door-half fx-door-r"><img src="img/logo.png?v=hex5" alt=""></div>
          </div>
          <div class="fx-door-txt">
            <b>${SPES.View.esc(title)}</b>
            <span>${SPES.View.esc(sub)}</span>
          </div>
        </div>`;
      document.body.appendChild(o);
      // Trigger double-door closing sweep + realistic door-close SFX
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (SPES.Sound && SPES.Sound.on) { try { SPES.Sound.play('doorClose'); } catch {} }
        o.classList.add('closed');
      }));
      // Render login page cleanly behind the shut doors, then smoothly fade out to reveal Login
      setTimeout(() => { this.render(true); }, 1450);
      setTimeout(() => { o.classList.add('fade-out'); }, 2450);
      setTimeout(() => o.remove(), 3250);
      return;
    }
    o.className = 'fx';
    o.innerHTML = `<div class="fx-in"><img src="img/logo.png?v=hex5" alt=""><b>${SPES.View.esc(title)}</b><span>${SPES.View.esc(sub)}</span><i class="fx-bar"></i></div>`;
    document.body.appendChild(o);
    setTimeout(() => {
      this.render(true);
      o.classList.add('out'); setTimeout(() => o.remove(), 220);
    }, 240);
  },
  go(tab) {
    if (SPES.QrView) SPES.QrView.stopCamera();
    this.anim = true;
    Object.assign(this.s, { tab, sideOpen: false, m: null, play: null, cert: false, room: null, pisBatch: null, pisUser: null, pisQ: '', keyOpen: 0, keyMode: '', keyData: null });
    const lay = document.querySelector('#app > .layout');
    if (lay) lay.classList.remove('side-open');
    this.render();
    window.scrollTo(0, 0);
    this.syncBg();
  },

  async submitQrScan(code) {
    if (SPES.Sound) SPES.Sound.unlockVoice();
    if (SPES.QrView) SPES.QrView._busy = true;
    const slot = this.s.qrSlot && this.s.qrSlot !== 'AUTO' ? this.s.qrSlot : 'AUTO';
    const r = await SPES.API.post('/api/attendance/qr-scan', { code: String(code || '').trim(), slot });
    if (SPES.QrView) SPES.QrView._busy = false;
    if (!r.ok) {
      SPES.Sound.play('qrFail');
      setTimeout(() => SPES.Sound.announce('Please try again'), 160);
      this.s.lastQrResult = { ok: false, error: r.error || 'Scan failed. Please try again.', at: Date.now() };
      this.flash(`Please try again — ${r.error || 'QR scan failed.'}`);
    } else {
      const recSlot = (r.data && r.data.record && r.data.record.slot) || slot;
      const isOut = /OUT$/i.test(String(recSlot));
      SPES.Sound.play(isOut ? 'qrCheckOut' : 'qrCheckIn');
      setTimeout(() => SPES.Sound.announce(isOut ? 'Check out' : 'Check in'), 140);
      SPES.DB.set('attendance', [...SPES.AttendanceModel.all(), r.data.record]);
      this.s.lastQrResult = { ...r.data, ok: true, kind: isOut ? 'out' : 'in', at: Date.now() };
      this.flash(`${r.data.beneficiary.name} — ${isOut ? 'Check Out' : 'Check In'} (${r.data.slotLabel}) approved!`, true);
    }
    this.anim = false;
    this.render();
  },

  switchAuthMode(nextMode) {
    const auth = document.querySelector('#app > .auth');
    const oldPanel = auth && auth.querySelector('.panel');
    if (!auth || !oldPanel || this._switchingAuth) {
      this.s.mode = nextMode; this.s.m = null; this.render(); return;
    }
    this._switchingAuth = true;
    const forward = nextMode !== 'login';
    oldPanel.classList.remove('enter', 'panel-in-r', 'panel-in-l');
    oldPanel.classList.add(forward ? 'panel-out-l' : 'panel-out-r');
    auth.classList.toggle('is-reg', nextMode === 'register');

    setTimeout(() => {
      this.s.mode = nextMode;
      this.s.m = null;
      if (nextMode === 'login') { this.s.googleReset = null; this.s.googleResetToken = null; }
      const tmp = document.createElement('div');
      tmp.innerHTML = SPES.View.auth(this.s.mode, null, this.s.as, this.s.googleData, this.s.googleReset);
      const newPanel = tmp.querySelector('.panel');
      if (newPanel) {
        const cls = forward ? 'panel-in-r' : 'panel-in-l';
        newPanel.classList.add(cls);
        oldPanel.replaceWith(newPanel);
        this.addEyes();
        setTimeout(() => newPanel.classList.remove(cls), 720);
        const firstInput = newPanel.querySelector('input:not([type=hidden])');
        if (firstInput) firstInput.focus({ preventScroll: true });
      } else {
        this.render();
      }
      this._switchingAuth = false;
    }, 180);
  },

  readImage(file, max = 640) {
    return new Promise(resolve => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, max / img.width), c = document.createElement('canvas');
          c.width = img.width * k; c.height = img.height * k;
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.6));
        };
        img.src = r.result;
      };
      r.readAsDataURL(file);
    });
  },
  async addPics(files) {
    const room = 5 - this.jpics.length, more = await Promise.all(files.slice(0, room).map(f => this.readImage(f)));
    this.jpics.push(...more);
    const el = document.getElementById('jpics'); if (el) el.innerHTML = SPES.View.pics(this.jpics, false);
    if (files.length > room) alert('You can upload a maximum of 5 images.');
  },

  trashAnimate(sourceEl, label, onComplete, imgSrc = null) {
    document.querySelectorAll('.trash-layer').forEach(x => x.remove());
    const rect = sourceEl && sourceEl.getBoundingClientRect ? sourceEl.getBoundingClientRect() : null;
    const startX = rect && rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const startY = rect && rect.height ? rect.top + rect.height / 2 : window.innerHeight * 0.42;
    const targetX = window.innerWidth / 2;
    const targetY = window.innerHeight - 68;

    if (sourceEl && sourceEl.style) {
      sourceEl.style.transition = 'opacity .35s ease, transform .35s ease';
      sourceEl.style.opacity = '0.18';
      sourceEl.style.transform = 'scale(0.96)';
    }

    const layer = document.createElement('div');
    layer.className = 'trash-layer';
    const esc = SPES.View.esc;
    const shortLbl = String(label || 'Item').slice(0, 38);
    layer.innerHTML = `<div class="trash-fly" style="left:${startX}px;top:${startY}px">${imgSrc ? `<img src="${esc(imgSrc)}" alt="">` : '<span>🗑️</span>'}<span>${esc(shortLbl)}</span></div>
      <div class="trash-dock">
        <div class="trash-bin">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <g class="trash-lid"><polyline points="3 6 5 6 21 6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></g>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
          </svg>
        </div>
        <span class="trash-lbl">Moving to trash...</span>
      </div>`;
    document.body.appendChild(layer);

    const fly = layer.querySelector('.trash-fly');
    const dock = layer.querySelector('.trash-dock');
    const lbl = layer.querySelector('.trash-lbl');

    requestAnimationFrame(() => {
      dock.classList.add('show', 'open');
      setTimeout(() => {
        fly.style.left = `${targetX}px`;
        fly.style.top = `${targetY}px`;
        fly.classList.add('drop');
      }, 180);
    });

    setTimeout(() => {
      fly.style.opacity = '0';
      dock.classList.remove('open');
      dock.classList.add('shut');
      if (lbl) lbl.textContent = 'Deleted';
    }, 1450);

    setTimeout(() => {
      dock.classList.add('out');
    }, 1720);

    setTimeout(() => {
      layer.remove();
      if (typeof onComplete === 'function') onComplete();
    }, 2000);
  },

  toggleLamp(forceState = 'toggle') {
    const s = this.s;
    const next = forceState === 'toggle' ? !s.lampOn : !!forceState;
    if (next === s.lampOn && forceState !== 'toggle') return;
    s.lampOn = next;
    SPES.Sound.play(s.lampOn ? 'lampOn' : 'lampOff');
    const auth = document.querySelector('#app > .auth');
    if (auth) auth.classList.toggle('lamp-on', s.lampOn);
    const rig = document.querySelector('.lamp-rig');
    if (rig) {
      rig.setAttribute('aria-pressed', String(s.lampOn));
      rig.title = s.lampOn ? 'Pull cord to turn lamp OFF (Dark mode)' : 'Pull cord to turn lamp ON (Light mode)';
      const hint = rig.querySelector('.lamp-hint');
      if (hint) hint.textContent = s.lampOn ? 'Lamp ON · Light' : 'Pull lamp · Dark';
      rig.classList.remove('tug');
      void rig.offsetWidth;
      rig.classList.add('tug');
    }
  },

  async act(a, d, btn) {
    const s = this.s, u = this.user();
    this.anim = !['review', 'reviewexcuse', 'awardjournal', 'delnotif', 'clearnotifs', 'chatpeer', 'chatback', 'chat_react', 'chat_edit', 'chat_edit_cancel', 'chat_unsend', 'editnote', 'closenote', 'answer', 'attday', 'jday', 'flip', 'cell', 'rmpic', 'mute', 'sub', 'theme', 'lang', 'snd', 'markday', 'avborder', 'delnote', 'google', 'markpresent', 'deleteuser', 'canceldel', 'confirmdel', 'keylock', 'keymode', 'approve', 'decline', 'canceldecline', 'confirmdecline', 'reopen'].includes(a);

    if (a === 'as') { s.as = d.v; s.m = null; }
    else if (a === 'deleteuser' && u.role === 'head') { const t = SPES.UserModel.byId(d.id); if (t && t.role === 'beneficiary') s.delConfirm = t.id; }
    else if (a === 'canceldel') s.delConfirm = null;
    else if (a === 'confirmdel' && u.role === 'head') {
      const id = s.delConfirm, t = SPES.UserModel.byId(id);
      s.delConfirm = null;
      if (t) {
        const src = btn && btn.closest('.mbox');
        this.trashAnimate(src, `Deleting ${t.name}`, async () => {
          SPES.DB.set('users', SPES.UserModel.all().filter(x => x.id !== id));
          this.flash(`${t.name}'s account and records were deleted.`, true);
          this.render();
          const r = await SPES.API.del(`/api/users/${id}`);
          if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
        });
        return;
      }
    }
    else if (a === 'markpresent' && u.role === 'admin') {
      const period = d.period || 'FULL';
      const rows = SPES.AttendanceModel.manual();
      const exists = rows.some(x => x.userId === d.id && x.date === d.date && (x.period || 'FULL') === period);
      SPES.DB.set('attmanual', exists
        ? rows.filter(x => !(x.userId === d.id && x.date === d.date && (x.period || 'FULL') === period))
        : [...rows, { userId: d.id, date: d.date, period, by: u.id, at: new Date().toISOString() }]);
      this.render();
      const r = await SPES.API.post('/api/attendance/manual', { userId: d.id, date: d.date, period });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      return;
    }
    else if (a === 'lamp') {
      this.toggleLamp();
      return;
    }
    else if (a === 'mode') { return this.switchAuthMode(d.m); }
    else if (a === 'tab') return this.go(d.t);
    else if (a === 'askout' || a === 'cancelout') { s.confirm = a === 'askout'; this.anim = false; }
    else if (a === 'attcancel') { this.pendingAtt = null; s.attConfirm = false; }
    else if (a === 'attsubmit') { return this.uploadAttendance(btn); }
    else if (a === 'logout') {
      const byeName = (u && u.name) || 'See you next time';
      if (SPES.Call && SPES.Call.stop) SPES.Call.stop();
      SPES.DB.clear();
      Object.assign(s, { tab: null, mode: 'login', m: null, play: null, confirm: false, delConfirm: null, room: null, keyOpen: 0, keyMode: '' });
      SPES.API.post('/api/logout', {});
      this.transition('Signing out…', byeName, 'close');
      return;
    }
    else if (a === 'google') {
      if (btn) { btn.disabled = true; btn.classList.add('is-busy'); btn.textContent = 'Connecting to Google...'; }
      location.href = '/api/auth/google';
      return;
    }
    else if (a === 'google_reset_start') {
      if (btn) { btn.disabled = true; btn.classList.add('is-busy'); btn.textContent = 'Connecting to Google...'; }
      location.href = '/api/auth/google?flow=reset';
      return;
    }
    else if (a === 'forgot_restart') {
      s.otpState = null; s.googleReset = null; s.googleResetToken = null;
    }
    else if (a === 'forgot_resend' && s.otpState && s.otpState.identifier) {
      this.setBusy(btn, true);
      const r = await SPES.API.post('/api/auth/forgot-email', { identifier: s.otpState.identifier });
      this.setBusy(btn, false);
      if (r.ok) this.flash(r.data.message || 'A new 6-digit code has been sent to your email.', true);
      else this.flash(r.error);
      this.render();
      return;
    }
    else if (a === 'resend_verify') {
      this.setBusy(btn, true);
      const r = await SPES.API.post('/api/auth/resend-verification', { email: d.email || s.unverifiedEmail });
      this.setBusy(btn, false);
      if (r.ok) this.flash('Verification email resent! Please check your inbox and spam folder.', true);
      else this.flash(r.error);
      this.render();
      return;
    }
    else if (a === 'pis_cancel') {
      s.mode = this.pendingReg && this.pendingReg.kind === 'google_complete' ? 'google_setup' : 'register';
      this.pendingReg = null;
    }
    else if (a === 'pis_batch') { s.pisBatch = d.code || null; s.pisUser = null; s.pisQ = ''; }
    else if (a === 'rev_batch') { s.revBatch = d.code || null; s.revQ = ''; this.anim = false; }
    else if (a === 'pis_user') {
      s.pisUser = d.id || null;
      if (s.pisUser && u && u.role === 'head') {
        const target = SPES.UserModel.byId(s.pisUser);
        if (target && !target.pis) {
          SPES.API.get(`/api/profile/${encodeURIComponent(s.pisUser)}/pis`).then(r => {
            if (r.ok && r.data && r.data.pis) {
              SPES.UserModel.updateLocal(s.pisUser, { pis: r.data.pis });
              this.anim = false;
              this.render();
            }
          });
        }
      }
    }
    else if (a === 'awardjournal' && u.role === 'admin') {
      const uid = d.uid, day = +d.day, nextPts = Number(d.pts) || 0;
      SPES.DB.set('journals', SPES.JournalModel.all().map(j => j.userId === uid && j.day === day ? { ...j, pointsAwarded: nextPts } : j));
      this.flash(nextPts ? `Awarded +${nextPts} journal points (Admin only).` : 'Cleared journal points.', true);
      this.render();
      const r = await SPES.API.post(`/api/journals/${uid}/${day}/award`, { points: nextPts });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      return;
    }
    else if (a === 'privacy_cancel') {
      this.pendingReg = null;
      s.privacyModal = false;
      this.anim = false;
    }
    else if (a === 'privacy_agree') {
      const chk = document.getElementById('privacyAgreeChk');
      if (!chk || !chk.checked) return;
      return this.finishRegistration(btn);
    }
    else if (a === 'room') { s.room = d.code || null; s.roomQ = ''; s.roomDate = null; }
    else if (a === 'delbatch' && u && u.role === 'admin' && d.code) {
      s.delBatchModal = { code: d.code, name: d.name || d.code };
    }
    else if (a === 'delbatch_cancel') {
      s.delBatchModal = null;
    }
    else if (a === 'delbatch_confirm' && u && u.role === 'admin' && d.code) {
      const bLabel = d.name ? `"${d.name}" (${d.code})` : d.code;
      s.delBatchModal = null;
      const r = await SPES.API.del(`/api/batches/${encodeURIComponent(d.code)}`);
      if (r.ok) {
        SPES.DB.set('batches', SPES.BatchModel.all().filter(b => b.code !== d.code));
        if (s.room === d.code) s.room = null;
        this.flash(`Batch ${bLabel} deleted.`, true);
      } else {
        this.flash(r.error || 'Could not delete batch.');
      }
    }
    else if (a === 'avborder') {
      SPES.UserModel.updateLocal(u.id, { avBorder: d.v });
      this.render();
      SPES.API.patch('/api/profile', { avBorder: d.v });
      return;
    }
    else if (a === 'editnote') { s.noteModal = true; }
    else if (a === 'closenote') { s.noteModal = false; }
    else if (a === 'delnote') {
      const src = btn && btn.closest('.mbox');
      s.noteModal = false;
      this.trashAnimate(src, 'Profile note', () => {
        SPES.UserModel.updateLocal(u.id, { note: null });
        this.render();
        SPES.API.patch('/api/profile', { note: null });
      });
      return;
    }
    else if (a === 'keylock') { s.keyOpen = 0; s.keyMode = ''; s.keyData = null; }
    else if (a === 'keymode') s.keyMode = d.v || '';
    else if (a === 'attday') s.day = +d.n;
    else if (a === 'jday') s.jday = +d.n;
    else if (a === 'calnav') { const c = s.cal; c.m += +d.d; if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; } }
    else if (a === 'delevent' && u.role === 'admin') {
      const ev = SPES.EventModel.all().find(e => String(e.id) === String(d.id));
      const src = btn && btn.closest('.card');
      this.trashAnimate(src, (ev && ev.title) || 'Calendar event', async () => {
        SPES.DB.set('events', SPES.EventModel.all().filter(e => e.id !== d.id));
        this.render();
        const r = await SPES.API.del(`/api/events/${d.id}`);
        if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      });
      return;
    }
    else if (a === 'unsubmit') {
      const day = +d.day;
      SPES.DB.set('journals', SPES.JournalModel.all().map(j => j.userId === u.id && j.day === day ? { ...j, status: 'draft' } : j));
      this.jkey = null;
      this.flash('Journal unsubmitted. You can edit it now.', true);
      this.render();
      const r = await SPES.API.patch(`/api/journals/${day}/status`, { status: 'draft' });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      return;
    }
    else if (a === 'rmpic') {
      const idx = +d.k, src = btn && btn.closest('.pic'), imgSrc = this.jpics[idx] || null;
      this.trashAnimate(src, 'Journal photo', () => {
        this.jpics.splice(idx, 1);
        const el = document.getElementById('jpics');
        if (el) el.innerHTML = SPES.View.pics(this.jpics, false);
      }, imgSrc);
      return;
    }
    else if (a === 'review' && u.role === 'admin') {
      SPES.DB.set('attendance', SPES.AttendanceModel.all().map(x => x.id === d.id ? { ...x, status: d.st, reviewedBy: u.name, pointsDeducted: d.st === 'approved' && x.lateMinutes ? x.lateMinutes * 2 : x.pointsDeducted } : x));
      this.render();
      const r = await SPES.API.patch(`/api/attendance/${d.id}`, { status: d.st });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      else if (d.st === 'approved') this.syncBg(true);
      return;
    }
    else if (a === 'reviewexcuse' && u.role === 'admin') {
      const mk = document.getElementById('mk_' + d.id);
      const grantMakeup = d.st === 'approved' && (!mk || mk.checked);
      SPES.DB.set('excuses', SPES.AttendanceModel.excuses().map(x => x.id === d.id ? { ...x, status: d.st, makeupGranted: grantMakeup, reviewedBy: u.name } : x));
      this.flash(d.st === 'approved' ? (grantMakeup ? 'Excuse approved and +1 make-up workday granted.' : 'Excuse approved.') : 'Excuse declined.', true);
      this.render();
      const r = await SPES.API.patch(`/api/attendance/excuse/${d.id}`, { status: d.st, grantMakeup });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      return;
    }
    else if (a === 'decline' && u.role === 'admin') {
      const t = SPES.UserModel.byId(d.id);
      if (t && t.role === 'beneficiary') s.declineConfirm = t.id;
    }
    else if (a === 'canceldecline') s.declineConfirm = null;
    else if (a === 'confirmdecline' && u.role === 'admin') {
      const id = s.declineConfirm, target = SPES.UserModel.byId(id);
      s.declineConfirm = null;
      if (target) {
        SPES.UserModel.updateLocal(id, { status: 'rejected' });
        this.flash(`${target.name} was declined and moved to the Declined list.`, true);
        this.render();
        const r = await SPES.API.patch(`/api/users/${id}/status`, { status: 'rejected' });
        if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
        return;
      }
    }
    else if ((a === 'approve' || a === 'reopen') && u.role === 'admin') {
      const st = a === 'approve' ? 'approved' : 'pending', target = SPES.UserModel.byId(d.id);
      SPES.UserModel.updateLocal(d.id, { status: st });
      if (target) this.flash(st === 'approved' ? `${target.name} was approved.` : `${target.name} was moved back to pending.`, true);
      this.render();
      const r = await SPES.API.patch(`/api/users/${d.id}/status`, { status: st });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      else if (r.data && r.data.user) {
        SPES.UserModel.updateLocal(d.id, { status: r.data.user.status, spesId: r.data.user.spesId });
        if (st === 'approved' && r.data.user.spesId && target) {
          this.flash(`${target.name} was approved · Assigned SPES ID: ${r.data.user.spesId}`, true);
        }
        this.anim = false;
        this.render();
      }
      return;
    }
    else if ((a === 'enroll_approve' || a === 'enroll_reject') && u.role === 'admin') {
      const action = a === 'enroll_approve' ? 'approve' : 'reject';
      const r = await SPES.API.post(`/api/enroll/${d.id}/review`, { action });
      if (!r.ok) this.flash(r.error || 'Could not process batch request.');
      else {
        this.flash(action === 'approve'
          ? `Approved! New SPES ID issued: ${r.data.newSpesId}`
          : 'Returning batch request declined.', true);
        await SPES.API.bootstrap();
      }
      this.render();
      return;
    }
    else if (a === 'notif_menu') {
      s.notifMenuId = String(s.notifMenuId) === String(d.id) ? null : d.id;
    }
    else if (a === 'notif_notint') {
      const target = SPES.NotifModel.all().find(n => String(n.id) === String(d.id));
      const src = btn && btn.closest('.nswipe');
      s.notifMenuId = null;
      this.trashAnimate(src, (target && target.text) || 'Notification', async () => {
        SPES.DB.set('notifs', SPES.NotifModel.all().filter(n => String(n.id) !== String(d.id)));
        this.flash('Marked as not interested.', true);
        this.render();
        const r = await SPES.API.del(`/api/notifications/${d.id}`);
        if (r.ok && r.data && r.data.settings) SPES.UserModel.updateLocal(u.id, { settings: r.data.settings });
      });
      return;
    }
    else if (a === 'delnotif') {
      const target = SPES.NotifModel.all().find(n => String(n.id) === String(d.id));
      const src = btn && btn.closest('.nswipe');
      s.notifMenuId = null;
      this.trashAnimate(src, (target && target.text) || 'Notification', async () => {
        SPES.DB.set('notifs', SPES.NotifModel.all().filter(n => String(n.id) !== String(d.id)));
        this.render();
        const r = await SPES.API.del(`/api/notifications/${d.id}`);
        if (r.ok && r.data && r.data.settings) SPES.UserModel.updateLocal(u.id, { settings: r.data.settings });
      });
      return;
    }
    else if (a === 'clearnotifs') {
      s.notifMenuId = null;
      this.trashAnimate(btn, 'All notifications', async () => {
        SPES.DB.set('notifs', []);
        this.flash('All notifications cleared.', true);
        this.render();
        const r = await SPES.API.del('/api/notifications');
        if (r.ok && r.data && r.data.settings) SPES.UserModel.updateLocal(u.id, { settings: r.data.settings });
      });
      return;
    }
    else if (a === 'jrn_batch') { s.jrn = { batch: d.code, user: null, day: null, q: '' }; }
    else if (a === 'jrn_user') { s.jrn = { ...(s.jrn || {}), user: d.id, day: null }; }
    else if (a === 'jrn_day') { const day = Math.max(1, Math.min(20, +d.day || 1)); s.jrn = { ...(s.jrn || {}), day }; }
    else if (a === 'jrn_back') {
      if (d.t === 'batches') s.jrn = {};
      else if (d.t === 'users') s.jrn = { ...(s.jrn || {}), user: null, day: null };
      else if (d.t === 'days') s.jrn = { ...(s.jrn || {}), day: null };
    }
    else if (a === 'imgzoom') { s.zoomImg = d.src || null; }
    else if (a === 'closezoom') { s.zoomImg = null; }
    else if (a === 'chat_rm_img') {
      const src = btn && btn.closest('.chat-img-pv'), imgSrc = this.pendingChatImg;
      this.trashAnimate(src, 'Photo attachment', () => {
        this.pendingChatImg = null;
        this.render();
      }, imgSrc);
      return;
    }
    else if (a === 'chat_msg_menu') {
      s.chatMenuId = String(s.chatMenuId) === String(d.mid) ? null : d.mid;
      this.anim = false;
      this.render();
      return;
    }
    else if (a === 'chatpeer') {
      this.cancelVoiceRec();
      s.chatPeer = d.id; s.chatEditId = null; s.chatMenuId = null; s.chatTray = null; s.chatDraft = ''; this.pendingChatImg = null;
      this._chatScrollBottom = true;
      const now = new Date().toISOString();
      const hadUnread = SPES.ChatView.unreadFrom(u, d.id) > 0;
      if (hadUnread) {
        SPES.DB.set('messages', SPES.ChatView.all().map(m => m.from === d.id && m.to === u.id && !m.readAt ? { ...m, readAt: now } : m));
        SPES.API.post('/api/messages/read', { from: d.id });
      }
      this.render();
      return;
    }
    else if (a === 'chatback') { this.cancelVoiceRec(); s.chatPeer = null; s.chatEditId = null; s.chatMenuId = null; s.chatTray = null; s.chatDraft = ''; this.pendingChatImg = null; }
    else if (a === 'chat_filter') {
      s.chatFilter = d.f || 'all';
      this.anim = false;
      this.render();
      return;
    }
    else if (a === 'chat_tray') {
      const inp = document.getElementById('chatInput');
      if (inp) s.chatDraft = inp.value;
      const next = d.tray || null;
      s.chatTray = (next && s.chatTray !== next) ? next : null;
      this.anim = false;
      this.render();
      return;
    }
    else if (a === 'chat_emoji_ins') {
      const em = d.emoji || '';
      const inp = document.getElementById('chatInput');
      if (inp && em) {
        const st = inp.selectionStart ?? inp.value.length;
        const en = inp.selectionEnd ?? inp.value.length;
        inp.value = inp.value.slice(0, st) + em + inp.value.slice(en);
        const pos = st + em.length;
        inp.setSelectionRange(pos, pos);
        inp.focus({ preventScroll: true });
        s.chatDraft = inp.value;
        this.syncChatSendBtn();
      }
      return;
    }
    else if (a === 'chat_sticker' && s.chatPeer) {
      s.chatTray = null;
      await this.sendChatPayload(u, s.chatPeer, { body: `[sticker:${d.sid}]` });
      return;
    }
    else if (a === 'chat_gif' && s.chatPeer) {
      s.chatTray = null;
      await this.sendChatPayload(u, s.chatPeer, { body: `[gif:${d.gid}]` });
      return;
    }
    else if (a === 'chat_like' && s.chatPeer) {
      s.chatTray = null;
      await this.sendChatPayload(u, s.chatPeer, { body: '[like]' });
      return;
    }
    else if (a === 'chat_voice_start' && s.chatPeer) {
      await this.startVoiceRec();
      return;
    }
    else if (a === 'chat_voice_cancel') {
      this.cancelVoiceRec();
      this.anim = false;
      this.render();
      return;
    }
    else if (a === 'chat_voice_send' && s.chatPeer) {
      await this.finishVoiceRec(u, s.chatPeer);
      return;
    }
    else if (a === 'call_video' || a === 'call_audio') {
      if (SPES.Call && SPES.Call.start) SPES.Call.start(d.id, a === 'call_audio' ? 'audio' : 'video');
      return;
    }
    else if (a === 'chat_edit') { s.chatEditId = d.mid; s.chatMenuId = null; }
    else if (a === 'chat_edit_cancel') { s.chatEditId = null; }
    else if (a === 'chat_unsend') {
      const mid = d.mid;
      const msg = SPES.ChatView.all().find(m => m.id === mid);
      const src = btn && btn.closest('.bub-row');
      s.chatMenuId = null;
      this.trashAnimate(src, (msg && msg.body) || 'Message', () => {
        SPES.DB.set('messages', SPES.ChatView.all().map(m => m.id === mid ? { ...m, unsent: true, body: '', image: null, reactions: {} } : m));
        this.render();
        SPES.API.post(`/api/messages/${mid}/unsend`, {});
      }, msg && msg.image);
      return;
    }
    else if (a === 'chat_react') {
      const mid = d.mid, emoji = d.emoji;
      s.chatMenuId = null;
      SPES.DB.set('messages', SPES.ChatView.all().map(m => {
        if (m.id !== mid) return m;
        const rx = { ...(m.reactions || {}) };
        if (rx[u.id] === emoji) delete rx[u.id]; else rx[u.id] = emoji;
        return { ...m, reactions: rx };
      }));
      this.render();
      SPES.API.post(`/api/messages/${mid}/react`, { emoji });
      return;
    }
    else if (a === 'dl_qr' && SPES.QrView) {
      this.setBusy(btn, true);
      await SPES.QrView.downloadPass(u);
      this.setBusy(btn, false);
      return;
    }
    else if (a === 'qr_start' && SPES.QrView && u.role === 'admin') {
      if (SPES.Sound) SPES.Sound.unlockVoice();
      SPES.QrView.startCamera(code => this.submitQrScan(code));
      return;
    }
    else if (a === 'qr_stop' && SPES.QrView) {
      SPES.QrView.stopCamera();
      return;
    }
    else if (a === 'dl_id' && SPES.IdCard) {
      this.setBusy(btn, true);
      await SPES.IdCard.download(u, d.side || 'both');
      this.setBusy(btn, false);
      return;
    }
    else if (a === 'sub') s.sub = d.v;
    else if (a === 'theme') return this.pref('theme', d.v);
    else if (a === 'lang') return this.pref('lang', d.v);
    else if (a === 'snd') return this.pref('sound', d.v === '1');
    else if (a === 'pref_font') return this.pref('fontSize', d.v);
    else if (a === 'pref_motion') return this.pref('reduceMotion', d.v === '1');
    else if (a === 'pref_email_ann') return this.pref('emailAnnouncements', d.v === '1');
    else if (a === 'pref_att_rem') return this.pref('attReminders', d.v === '1');
    else if (a === 'ai_toggle' && SPES.Assistant) {
      if (SPES.Assistant._wasDragged) return;
      SPES.Assistant.open = !SPES.Assistant.open;
      if (!SPES.Assistant.open) {
        SPES.Assistant.stopVoiceTyping();
        SPES.Assistant.stopSpeech();
        if (SPES.Sound) SPES.Sound.play('jarvisClose');
      } else {
        SPES.Assistant.unlockVoice();
        if (SPES.Sound) SPES.Sound.play('jarvisOpen');
      }
      SPES.Assistant.mountWidget(u);
      if (SPES.Assistant.open) setTimeout(() => { if (SPES.Assistant.open) SPES.Assistant.speakGreeting(u); }, 340);
      return;
    }
    else if (a === 'ai_spin' && SPES.Assistant) { SPES.Assistant.spin360(); return; }
    else if (a === 'ai_vmenu' && SPES.Assistant) { SPES.Assistant.voiceMenuOpen = !SPES.Assistant.voiceMenuOpen; SPES.Assistant.mountWidget(u); return; }
    else if (a === 'ai_set_voice' && SPES.Assistant) { SPES.Assistant.setVoice(d.vid, u); return; }
    else if (a === 'ai_mic' && SPES.Assistant) { SPES.Assistant.toggleVoiceTyping(u); return; }
    else if (a === 'ai_speak' && SPES.Assistant) {
      const m = SPES.Assistant.msgs[Number(d.i)];
      if (m && m.text) { SPES.Assistant.voiceOn = true; SPES.Assistant.speakText(m.text, true); }
      return;
    }
    else if (a === 'ai_voice' && SPES.Assistant) {
      SPES.Assistant.voiceOn = !SPES.Assistant.voiceOn;
      if (!SPES.Assistant.voiceOn) SPES.Assistant.stopSpeech();
      else SPES.Assistant.unlockVoice();
      SPES.Assistant.mountWidget(u);
      return;
    }
    else if (a === 'ai_close' && SPES.Assistant) { SPES.Assistant.stopVoiceTyping(); SPES.Assistant.stopSpeech(); if (SPES.Sound) SPES.Sound.play('jarvisClose'); SPES.Assistant.open = false; SPES.Assistant.mountWidget(u); return; }
    else if (a === 'ai_clear' && SPES.Assistant) { SPES.Assistant._uid = null; SPES.Assistant.mountWidget(u); return; }
    else if (a === 'ai_quick' && SPES.Assistant) { SPES.Assistant.send(u, d.q); return; }
    else if (a === 'ai_nav' && SPES.Assistant) { SPES.Assistant.open = false; return this.go(d.t); }
    else if (a === 'openbug') {
      s.bugModal = true;
      const appEl = document.getElementById('app');
      if (appEl && !document.getElementById('bugModalLayer')) {
        appEl.insertAdjacentHTML('beforeend', SPES.View.bugModal(s.tab || 'dashboard'));
        const ta = document.getElementById('bugDescInput');
        if (ta && window.innerWidth > 640) ta.focus({ preventScroll: true });
      }
      return;
    }
    else if (a === 'closebug' || (a === 'closebug_bg' && btn && btn.id === 'bugModalLayer')) {
      s.bugModal = false;
      const layer = document.getElementById('bugModalLayer');
      if (layer) layer.remove();
      return;
    }
    else if (a === 'bug_chip') {
      const ta = document.getElementById('bugDescInput');
      if (ta && d.txt) {
        const cur = ta.value.trim();
        ta.value = cur ? (cur.includes(d.txt) ? cur : `${cur} — ${d.txt}`) : d.txt;
        ta.focus({ preventScroll: true });
      }
      return;
    }
    else if (a === 'toggleside') {
      const lay = document.querySelector('#app > .layout');
      if (window.innerWidth <= 960) {
        s.sideOpen = !s.sideOpen;
        if (lay) lay.classList.toggle('side-open', !!s.sideOpen);
      } else {
        s.sideMini = !s.sideMini;
        if (lay) lay.classList.toggle('side-mini', !!s.sideMini);
      }
      return;
    }
    else if (a === 'closeside') {
      s.sideOpen = false;
      const lay = document.querySelector('#app > .layout');
      if (lay) lay.classList.remove('side-open');
      return;
    }
    else if (a === 'logout_all') {
      const byeName = (u && u.name) || 'Signed out from all devices';
      await SPES.API.post('/api/logout-all', {});
      SPES.DB.clear();
      Object.assign(s, { tab: null, mode: 'login', m: { text: 'Signed out from all devices.', ok: true }, play: null, confirm: false, delConfirm: null, bugModal: false, room: null, keyOpen: 0, keyMode: '' });
      this.transition('Signed out', byeName, 'close');
      return;
    }
    else if (a === 'bug_status' && u.role === 'admin') {
      const nextSt = d.st === 'resolved' ? 'resolved' : 'open';
      SPES.DB.set('bugs', SPES.DB.get('bugs', []).map(b => b.id === d.id ? { ...b, status: nextSt, resolvedBy: nextSt === 'resolved' ? u.name : null } : b));
      this.flash(nextSt === 'resolved' ? 'Bug report marked as Resolved (reporter notified).' : 'Bug report reopened.', true);
      this.render();
      const r = await SPES.API.patch(`/api/bugs/${d.id}`, { status: nextSt });
      if (!r.ok) { this.flash(r.error); await SPES.API.bootstrap(); this.render(); }
      return;
    }
    else if (a === 'office3d_brief' && SPES.Office3D) {
      SPES.Office3D.openBriefing(Number(d.room));
      return;
    }
    else if (this.GAME_ACTS.includes(a)) { if (SPES.Games.act(a, d) === 'skip') return; }
    this.render();
  },

  setFormErr(el, msg, ok = false) {
    const box = el && el.querySelector('[data-form-err]');
    if (!box) return false;
    box.textContent = msg || '';
    box.classList.toggle('ok', !!ok);
    box.hidden = !msg;
    if (msg) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return true;
  },

  clearFormErrs(el) {
    if (!el) return;
    el.querySelectorAll('.field-bad').forEach(x => x.classList.remove('field-bad'));
    el.querySelectorAll('[data-ferr]').forEach(x => { x.textContent = ''; });
    el.querySelectorAll('small.ferr:not([data-ferr])').forEach(x => x.remove());
    this.setFormErr(el, '');
  },

  markField(el, name, msg) {
    const fe = el.querySelector(`[data-ferr="${name}"]`);
    if (fe) fe.textContent = msg;
    if (name === 'gender') {
      const btn = el.querySelector('[data-gdd-toggle]');
      if (btn) btn.classList.add('field-bad');
      return btn;
    }
    const inp = el.querySelector(`[name="${name}"]`);
    if (inp) inp.classList.add('field-bad');
    return inp;
  },

  validateAccountForm(el, f, isGoogle = false) {
    this.clearFormErrs(el);
    const bad = [];
    if (!(f.name || '').trim()) bad.push(this.markField(el, 'name', 'Please enter your full name.'));
    if (!['Male', 'Female'].includes(f.gender)) bad.push(this.markField(el, 'gender', 'Please select your gender.'));
    if (!isGoogle) {
      const email = (f.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(this.markField(el, 'email', 'Enter a valid email address (e.g. name@gmail.com).'));
    }
    const un = (f.username || '').trim();
    if (!/^[A-Za-z0-9_.]{3,30}$/.test(un)) bad.push(this.markField(el, 'username', 'Use 3–30 letters, numbers, dots (.) or underscores (_) with no spaces.'));
    if (!isGoogle) {
      const pw = f.password || '';
      if (pw.length < 6 || pw.length > 100) bad.push(this.markField(el, 'password', 'Password must be at least 6 characters.'));
    }
    if (!(f.batch || '').trim()) bad.push(this.markField(el, 'batch', 'Enter the batch code given by your administrator.'));
    if (bad.length) {
      this.setFormErr(el, `Please complete or fix the ${bad.length} highlighted field${bad.length > 1 ? 's' : ''} above before continuing.`);
      const first = bad.find(Boolean);
      if (first && first.focus) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first.focus(); }
      return false;
    }
    return true;
  },

  validatePisForm(el) {
    this.clearFormErrs(el);
    let firstBad = null;
    let missingCount = 0;
    const sections = new Set();
    const fields = [...el.querySelectorAll('input[required], select[required], textarea[required]')];
    for (const inp of fields) {
      if (inp.type === 'radio') continue;
      if (inp.name === 'privacyConsent') {
        if (!inp.checked) {
          missingCount++;
          const fe = el.querySelector('[data-ferr="privacyConsent"]');
          if (fe) fe.textContent = 'You must check the Data Privacy Consent box before submitting.';
          sections.add('VII. Data Privacy Consent');
          if (!firstBad) firstBad = inp;
        }
        continue;
      }
      const val = (inp.value || '').trim();
      let errMsg = '';
      if (!val) errMsg = 'This field is required.';
      else if (inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) errMsg = 'Please enter a valid email address.';
      else if (inp.type === 'number' && ((inp.min && Number(val) < Number(inp.min)) || (inp.max && Number(val) > Number(inp.max)))) {
        errMsg = `Enter a number between ${inp.min || 0} and ${inp.max || 99}.`;
      }
      if (errMsg) {
        missingCount++;
        inp.classList.add('field-bad');
        const note = document.createElement('small');
        note.className = 'ferr';
        note.textContent = errMsg;
        inp.insertAdjacentElement('afterend', note);
        const sec = inp.closest('.pis-sec');
        const h2 = sec && sec.querySelector('h2');
        sections.add(h2 ? h2.textContent.trim() : 'Header / Basic Info');
        if (!firstBad) firstBad = inp;
      }
    }
    if (missingCount > 0) {
      const secList = [...sections].join(', ');
      this.setFormErr(el, `Please fill in ${missingCount} required field${missingCount > 1 ? 's' : ''} in: ${secList}.`);
      if (firstBad) { firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (firstBad.focus) firstBad.focus(); }
      return false;
    }
    return true;
  },

  async submit(form, el, mode, submitter) {
    const f = Object.fromEntries(new FormData(el).entries()), s = this.s, u = this.user(), M = SPES;
    const btn = submitter || el.querySelector('button[type=submit], button:not([type])');
    const needsNet = !['attend', 'gtype', 'chatmsg', 'chatedit', 'ai_chat'].includes(form);
    if (needsNet) this.setBusy(btn, true);

    try {
      if (form === 'login') {
        const r = await M.API.post('/api/login', { username: f.username.trim(), password: f.password, portal: s.as });
        if (!r.ok) {
          s.unverifiedEmail = r.data && r.data.needsVerification ? (r.data.email || f.username.trim()) : null;
          this.flash(r.error);
        } else {
          s.unverifiedEmail = null;
          await M.API.bootstrap();
          this._syncAt = Date.now();
          s.tab = null; this.anim = true;
          this.transition('Welcome back,', r.data.user.name, true);
          return;
        }
      } else if (form === 'register') {
        if (!this.validateAccountForm(el, f, false)) return;
        const email = (f.email || '').trim().toLowerCase();
        const r = await M.API.post('/api/register', { ...f, email, username: f.username.trim(), name: f.name.trim(), privacyAccepted: true });
        if (!r.ok) {
          if (/username/i.test(r.error)) this.markField(el, 'username', r.error);
          else if (/email/i.test(r.error)) this.markField(el, 'email', r.error);
          else if (/batch/i.test(r.error)) this.markField(el, 'batch', r.error);
          this.setFormErr(el, r.error);
          return;
        }
        this.flash(`Account created! A verification link has been sent to ${email}. Please verify your email and wait for administrator approval — your official SPES ID will be assigned upon approval.`, true);
        s.mode = 'login'; s.as = this.portal();
        this.transition('Check your email!', 'Verify your email, then wait for approval', false);
        return;
      } else if (form === 'pis_submit') {
        if (!this.validatePisForm(el)) return;
        const pis = SPES.PisView.collect(el);
        const photoFile = el.pisPhoto && el.pisPhoto.files && el.pisPhoto.files[0];
        const pisPhoto = photoFile ? await this.readImage(photoFile, 480) : null;
        if (u) {
          const r = await M.API.post('/api/profile/pis', { pis, pisPhoto });
          if (!r.ok) { this.setFormErr(el, r.error); return; }
          SPES.UserModel.updateLocal(u.id, r.data.user);
          SPES.DB.set('me', r.data.user);
          s.tab = null; this.anim = true;
          this.flash('Personal Information saved! Welcome to SPES Hub.', true);
          this.transition('Profile complete!', r.data.user.name, true);
          return;
        }
        if (!this.pendingReg) { s.mode = 'register'; this.render(); return; }
        const endpoint = this.pendingReg.kind === 'google_complete' ? '/api/auth/google/complete' : '/api/register';
        const regEmail = this.pendingReg.payload.email || '';
        const r = await M.API.post(endpoint, { ...this.pendingReg.payload, pis, pisPhoto, privacyAccepted: true });
        if (!r.ok) { this.setFormErr(el, r.error); return; }
        const wasGoogle = this.pendingReg.kind === 'google_complete';
        this.pendingReg = null;
        if (wasGoogle) { s.googleToken = null; s.googleData = null; }
        this.flash(wasGoogle
          ? `Account & Personal Information submitted. Please wait for the administrator to approve your account — your official SPES ID will be assigned upon approval.`
          : `Account created! A verification link has been sent to ${regEmail}. Please verify your email and wait for administrator approval — your official SPES ID will be assigned upon approval.`, true);
        s.mode = 'login'; s.as = this.portal();
        this.transition(wasGoogle ? 'Registration submitted!' : 'Check your email!', wasGoogle ? 'Waiting for administrator approval' : 'Verify your email, then wait for approval', false);
        return;
      } else if (form === 'forgot_email') {
        this.clearFormErrs(el);
        const identifier = (f.identifier || '').trim();
        if (!identifier) { this.markField(el, 'identifier', 'Enter your registered email address or username.'); this.setFormErr(el, 'Please enter your email or username.'); return; }
        const r = await M.API.post('/api/auth/forgot-email', { identifier });
        if (!r.ok) { this.setFormErr(el, r.error); return; }
        s.otpState = { identifier, maskedEmail: r.data.maskedEmail || '' };
        this.flash(r.data.message || 'A 6-digit code has been sent to your email.', true);
      } else if (form === 'forgot_code') {
        this.clearFormErrs(el);
        const code = (f.code || '').replace(/\s+/g, '');
        if (!/^\d{6}$/.test(code)) {
          this.markField(el, 'code', 'Please enter the 6-digit numeric code from your email.');
          this.setFormErr(el, 'Enter all 6 numbers from your email.');
          return;
        }
        const r = await M.API.post('/api/auth/forgot-verify-code', { identifier: s.otpState && s.otpState.identifier, code });
        if (!r.ok) { this.markField(el, 'code', r.error); this.setFormErr(el, r.error); return; }
        s.otpState = null;
        s.codeResetToken = r.data.resetToken;
        s.googleReset = { email: r.data.email, username: r.data.username, viaCode: true };
        this.flash('6-digit code verified! You can now create a new password.', true);
      } else if (form === 'forgot_confirm') {
        this.clearFormErrs(el);
        if ((f.password || '').length < 6) { this.markField(el, 'password', 'Password must be at least 6 characters.'); this.setFormErr(el, 'Password must be at least 6 characters.'); return; }
        if (f.password !== f.password2) { this.markField(el, 'password2', 'The two passwords do not match.'); this.setFormErr(el, 'The two passwords do not match.'); return; }
        const r = await M.API.post('/api/auth/forgot-confirm', { resetToken: s.codeResetToken, password: f.password });
        if (!r.ok) { this.setFormErr(el, r.error); return; }
        s.codeResetToken = null; s.googleReset = null; s.otpState = null;
        this.flash('Password updated! You can now log in with your new password.', true);
        s.mode = 'login'; s.as = this.portal();
      } else if (form === 'forgot') {
        const r = await M.API.post('/api/forgot', { username: f.username.trim(), batch: f.batch, password: f.password });
        if (!r.ok) this.flash(r.error);
        else { this.flash('Password updated. You can log in now.', true); s.mode = 'login'; s.as = this.portal(); }
      } else if (form === 'google_reset') {
        if (f.password !== f.password2) { this.flash('The two passwords do not match.'); this.render(); return; }
        const r = await M.API.post('/api/auth/google/reset-password', { accessToken: s.googleResetToken, password: f.password });
        if (!r.ok) this.flash(r.error);
        else {
          s.googleResetToken = null; s.googleReset = null;
          this.flash('Password updated! You can now log in with your new password or Google.', true);
          s.mode = 'login'; s.as = this.portal();
        }
      } else if (form === 'google_complete') {
        if (!this.validateAccountForm(el, f, true)) return;
        const r = await M.API.post('/api/auth/google/complete', {
          accessToken: s.googleToken, name: f.name.trim(), username: f.username.trim(), gender: f.gender, batch: f.batch, email: (s.googleData && s.googleData.email) || '', privacyAccepted: true
        });
        if (!r.ok) {
          if (/username/i.test(r.error)) this.markField(el, 'username', r.error);
          else if (/batch/i.test(r.error)) this.markField(el, 'batch', r.error);
          this.setFormErr(el, r.error);
          return;
        }
        s.googleToken = null; s.googleData = null;
        this.flash(`Account created! Please wait for the administrator to approve it — your official SPES ID will be assigned upon approval.`, true);
        s.mode = 'login'; s.as = this.portal();
        this.transition('Registration submitted!', 'Waiting for administrator approval', false);
        return;
      } else if (form === 'attend') {
        const day = this.selDay('day', u);
        if (!el.photo.files[0]) { this.flash('Please choose an image first.'); this.render(); return; }
        this.pendingAtt = { slot: el.dataset.slot, file: el.photo.files[0], date: this.ctx(u).dates[day - 1], day };
        s.attConfirm = true; this.anim = false; this.render(); return;
      } else if (form === 'excuse') {
        const photo = el.photo && el.photo.files[0] ? await this.readImage(el.photo.files[0]) : null;
        const r = await M.API.post('/api/attendance/excuse', {
          date: el.dataset.date, category: f.category, reason: (f.reason || '').trim(), photo
        });
        if (!r.ok) this.flash(r.error);
        else {
          const rest = SPES.AttendanceModel.excuses().filter(x => !(x.userId === u.id && x.date === r.data.excuse.date));
          SPES.DB.set('excuses', [r.data.excuse, ...rest]);
          this.flash('Excuse submitted for administrator approval.', true);
        }
      } else if (form === 'journal') {
        const day = +el.dataset.day;
        const date = this.days(u, 'jr')[day - 1].date;
        const r = await M.API.put(`/api/journals/${day}`, { date, text: f.text, event: f.event, photos: this.jpics, status: mode });
        if (!r.ok) { this.draft = { text: f.text, event: f.event }; this.flash(r.error); }
        else {
          const all = SPES.JournalModel.all().filter(x => !(x.userId === u.id && x.day === day));
          SPES.DB.set('journals', [r.data.journal, ...all]);
          this.jkey = null;
          this.flash(mode === 'submitted' ? 'Journal submitted.' : 'Draft saved.', true);
        }
      } else if (form === 'chatmsg') {
        const to = el.dataset.to, body = (f.body || '').trim(), image = this.pendingChatImg || null;
        if (!to || (!body && !image)) return;
        this.pendingChatImg = null;
        s.chatMenuId = null;
        s.chatTray = null;
        s.chatDraft = '';
        await this.sendChatPayload(u, to, { body, image });
        return;
      } else if (form === 'chatedit') {
        const mid = el.dataset.mid, body = (f.body || '').trim();
        if (!mid || !body) return;
        s.chatEditId = null;
        SPES.DB.set('messages', SPES.ChatView.all().map(m => m.id === mid ? { ...m, body, editedAt: new Date().toISOString() } : m));
        this.anim = false;
        this.render();
        const r = await M.API.patch(`/api/messages/${mid}`, { body });
        if (!r.ok) { this.flash(r.error); await M.API.bootstrap(); this.render(); }
        return;
      } else if (form === 'qr_manual' && u.role === 'admin') {
        await this.submitQrScan(f.code);
        return;
      } else if (form === 'gtype') { M.Games.type(f.val || '');
      } else if (form === 'ai_chat' && SPES.Assistant) {
        const q = (f.q || '').trim();
        if (q) SPES.Assistant.send(u, q);
        return;
      } else if (form === 'name') {
        if (f.name.trim()) {
          const r = await M.API.patch('/api/profile', { name: f.name.trim(), ...(f.gender ? { gender: f.gender } : {}) });
          if (r.ok) { M.UserModel.updateLocal(u.id, r.data.user); this.flash('Profile updated.', true); }
          else this.flash(r.error);
        }
      } else if (form === 'contact') {
        const r = await M.API.patch('/api/profile', {
          contact: {
            mobile: (f.mobile || '').trim(),
            emgName: (f.emgName || '').trim(),
            emgRel: (f.emgRel || '').trim(),
            emgContact: (f.emgContact || '').trim()
          }
        });
        if (r.ok) { M.UserModel.updateLocal(u.id, r.data.user); this.flash('Contact & emergency info saved to your Profile & ID Card.', true); }
        else this.flash(r.error);
      } else if (form === 'enroll_batch') {
        const code = (f.batch || '').trim().toUpperCase();
        const r = await M.API.post('/api/enroll/request', { batch: code });
        if (!r.ok) this.flash(r.error || 'Could not submit batch request.');
        else {
          await M.API.bootstrap();
          this.flash(`Request to join batch ${code} sent! Waiting for PESO Admin approval.`, true);
        }
      } else if (form === 'bugreport') {
        const page = f.page || 'Other';
        const description = (f.description || '').trim();
        if (description.length < 5) { this.flash('Please enter at least 5 characters.'); return; }
        const file = el.screenshot && el.screenshot.files && el.screenshot.files[0];
        // Close modal immediately for instant mobile UX, then compress & send in background
        s.bugModal = false;
        const layer = document.getElementById('bugModalLayer');
        if (layer) layer.remove();
        this.flash('Bug report sent! The Administrator has been notified.', true);
        this.anim = false;
        this.render();
        (async () => {
          try {
            const screenshot = file ? await this.readImage(file, 720) : null;
            const r = await M.API.post('/api/bugs', { page, description, screenshot });
            if (r.ok && r.data && r.data.bug) {
              SPES.DB.set('bugs', [r.data.bug, ...SPES.DB.get('bugs', [])]);
            } else {
              this.flash((r && r.error) || 'Could not deliver bug report. Please try again.');
              this.anim = false;
              this.render();
            }
          } catch {
            this.flash('Could not deliver bug report. Check your internet connection.');
            this.anim = false;
            this.render();
          }
        })();
        return;
      } else if (form === 'idcard') {
        const prev = (u.settings && u.settings.idCard) || {};
        const idCard = {
          ...prev,
          fullName: (f.fullName || '').trim(),
          nickname: (f.nickname || '').trim(),
          address: (f.address || '').trim(),
          contact: (f.contact || '').trim(),
          emgName: (f.emgName || '').trim(),
          emgRel: (f.emgRel || '').trim(),
          emgContact: (f.emgContact || '').trim(),
          effectivity: (f.effectivity || '').trim()
        };
        const settings = { ...(u.settings || {}), idCard };
        const r = await M.API.patch('/api/profile', { settings });
        if (r.ok) { M.UserModel.updateLocal(u.id, r.data.user); this.flash('SPES ID card details saved! You can download your ID now.', true); }
        else this.flash(r.error);
      } else if (['keyset', 'keychange', 'keyreset', 'keyunlock'].includes(form)) {
        const action = form.slice(3);
        const r = await M.API.post('/api/answerkey', { action, pw: f.pw, pw2: f.pw2, cur: f.cur, acct: f.acct });
        if (!r.ok) this.flash(r.error);
        else {
          SPES.DB.set('answerKeyHas', true);
          s.keyOpen = Date.now(); s.keyMode = ''; s.keyData = (r.data && r.data.key) || null;
          if (action !== 'unlock') this.flash('Answer key password saved.', true);
        }
      } else if (form === 'note') {
        const text = f.text.trim().slice(0, 60);
        if (text) {
          s.noteModal = false;
          const r = await M.API.patch('/api/profile', { note: { text } });
          if (r.ok) { M.UserModel.updateLocal(u.id, r.data.user); this.flash('Note shared above your photo for 24 hours.', true); }
          else this.flash(r.error);
        }
      } else if (form === 'pass') {
        const r = await M.API.post('/api/profile/password', { cur: f.cur, next: f.next });
        if (r.ok) this.flash('Password updated.', true); else this.flash(r.error);
      } else if (form === 'feedback') {
        const r = await M.API.post('/api/feedback', { text: f.text.trim(), rating: f.rating });
        if (!r.ok) this.flash(r.error);
        else {
          if (r.data.total !== null) SPES.GameModel.setTotal(u.id, r.data.total);
          SPES.DB.set('feedback', [r.data.feedback, ...SPES.FeedbackModel.all()]);
          this.flash(r.data.first ? 'Thank you! You earned +20 points.' : 'Thank you for your feedback!', true);
        }
      } else if (form === 'announce') {
        const r = await M.API.post('/api/announcements', { title: f.title.trim(), body: f.body.trim(), to: f.to, date: f.date });
        if (r.ok) {
          SPES.DB.set('ann', [r.data.announcement, ...SPES.DB.get('ann', [])]);
          const es = r.data.emailStats;
          const targetTxt = f.to === 'all' ? 'all batches' : f.to;
          const emailNote = es && es.sent > 0
            ? ` Emailed ${es.sent} beneficiary(ies) in ${targetTxt}.`
            : es && !es.configured
              ? ' (In-app sent; set up Gmail/SMTP env vars to also email beneficiaries.)'
              : '';
          this.flash('Announcement sent.' + emailNote, true);
          this.syncBg(true);
        } else this.flash(r.error);
      } else if (form === 'event') {
        const r = await M.API.post('/api/events', { title: f.title.trim(), date: f.date, type: f.type });
        if (r.ok) {
          SPES.DB.set('events', [...SPES.EventModel.all(), r.data.event]);
          this.flash(f.type === 'Holiday'
            ? `Holiday declared on ${f.date}! Marked on Calendar & Attendance, and +1 patch-up day added automatically.`
            : 'Event added.', true);
        } else this.flash(r.error);
      } else if (form === 'batch') {
        const r = await M.API.post('/api/batches', { code: (f.code || '').trim().toUpperCase(), name: f.name.trim(), year: f.year, start: f.start });
        if (r.ok) {
          SPES.DB.set('batches', [r.data.batch, ...SPES.BatchModel.all()]);
          this.flash(`Batch "${r.data.batch.name}" created. Code: ${r.data.batch.code}`, true);
        } else this.flash(r.error);
      } else if (form === 'set_start_date') {
        const uid = el.dataset.uid;
        const startDate = (f.startDate || '').trim();
        const r = await M.API.patch(`/api/users/${uid}/start-date`, { startDate });
        if (r.ok && r.data && r.data.user) {
          M.UserModel.updateLocal(uid, r.data.user);
          this.flash(`Updated ${r.data.user.name}'s official Day 1 to ${startDate}.`, true);
        } else this.flash(r.error || 'Could not update start date.');
      }
      this.render();
    } finally {
      if (needsNet) this.setBusy(btn, false);
    }
  },

  syncChatSendBtn() {
    const btn = document.getElementById('chatSendOrLike');
    const inp = document.getElementById('chatInput');
    if (!btn || !inp) return;
    const has = !!(inp.value.trim() || this.pendingChatImg);
    const isSend = btn.type === 'submit';
    if (has === isSend) return;
    btn.type = has ? 'submit' : 'button';
    btn.classList.toggle('send-ready', has);
    btn.classList.toggle('like-btn', !has);
    if (has) {
      btn.removeAttribute('data-act');
      btn.title = 'Send message';
      btn.setAttribute('aria-label', 'Send');
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M2.5 21L22 12 2.5 3l.01 7L16 12 2.51 14z"/></svg>';
    } else {
      btn.setAttribute('data-act', 'chat_like');
      btn.title = 'Send a Like 👍';
      btn.setAttribute('aria-label', 'Like');
      btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H3V10h4z"/><path d="M7 10l3.6-6.2A1.8 1.8 0 0 1 12.2 3c1.1 0 1.9.9 1.9 2v4h4.7a2.2 2.2 0 0 1 2.2 2.6l-1.2 6.8A2.5 2.5 0 0 1 17.3 21H7"/></svg>';
    }
  },

  async sendChatPayload(u, to, { body = '', image = null, audio = null } = {}) {
    if (!u || !to || (!body && !image && !audio)) return;
    this._sendingChat = (this._sendingChat || 0) + 1;
    const tempId = 'tmp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const optimistic = { id: tempId, batch: u.batch, from: u.id, to, body, image, audio, readAt: null, ts: new Date().toISOString(), _pending: true, _justSent: true };
    const base = SPES.ChatView.all().map(m => m._justSent ? { ...m, _justSent: false } : m);
    SPES.DB.set('messages', [...base, optimistic]);

    // Zero-blink surgical DOM append: insert ONLY the new bubble into #chatMsgs without rebuilding the whole page!
    const chatBox = document.getElementById('chatMsgs');
    const activePeer = SPES.UserModel.byId(to) || { id: to, name: 'User', role: 'beneficiary' };
    if (chatBox && SPES.ChatView && SPES.ChatView.renderBubbleRow) {
      const emptyNote = chatBox.querySelector('.chat-empty-note');
      if (emptyNote) emptyNote.remove();
      const trayEl = document.querySelector('.chat-tray');
      if (trayEl) trayEl.remove();
      const pvEl = document.querySelector('.chat-img-pv');
      if (pvEl) pvEl.remove();
      const inp = document.getElementById('chatInput');
      if (inp) { inp.value = ''; inp.focus({ preventScroll: true }); }
      this.syncChatSendBtn();
      chatBox.insertAdjacentHTML('beforeend', SPES.ChatView.renderBubbleRow(u, activePeer, optimistic, { lastMine: optimistic }));
      chatBox.scrollTo({ top: chatBox.scrollHeight, behavior: 'smooth' });
    } else {
      this._chatScrollBottom = true;
      this.anim = false;
      this.render();
      const inp = document.getElementById('chatInput'); if (inp) inp.focus({ preventScroll: true });
    }

    try {
      const r = await SPES.API.post('/api/messages', { to, body, image, audio });
      if (r.ok && r.data && r.data.message) {
        const real = r.data.message;
        const cur = SPES.ChatView.all();
        const hasTmp = cur.some(m => m.id === tempId);
        let merged = hasTmp
          ? cur.map(m => m.id === tempId ? real : (m._justSent ? { ...m, _justSent: false } : m))
          : [...cur.filter(m => m.id !== real.id).map(m => m._justSent ? { ...m, _justSent: false } : m), real];
        const seenIds = new Set();
        merged = merged.filter(m => { if (seenIds.has(m.id)) return false; seenIds.add(m.id); return true; });
        SPES.DB.set('messages', merged);

        // Surgically upgrade ONLY that single bubble in place (ZERO page blink!)
        const boxNow = document.getElementById('chatMsgs');
        const tmpRow = boxNow && boxNow.querySelector(`[data-row-mid="${tempId}"]`);
        if (tmpRow && SPES.ChatView && SPES.ChatView.renderBubbleRow) {
          tmpRow.outerHTML = SPES.ChatView.renderBubbleRow(u, activePeer, real, { lastMine: real });
        } else if (boxNow && !boxNow.querySelector(`[data-row-mid="${real.id}"]`) && SPES.ChatView && SPES.ChatView.renderBubbleRow) {
          boxNow.insertAdjacentHTML('beforeend', SPES.ChatView.renderBubbleRow(u, activePeer, real, { lastMine: real }));
          boxNow.scrollTop = boxNow.scrollHeight;
        }
      } else {
        SPES.DB.set('messages', SPES.ChatView.all().filter(m => m.id !== tempId));
        const boxNow = document.getElementById('chatMsgs');
        const tmpRow = boxNow && boxNow.querySelector(`[data-row-mid="${tempId}"]`);
        if (tmpRow) tmpRow.remove();
        this.flash(r.error || 'Could not send message.');
        this.anim = false;
        this.render();
      }
    } finally {
      this._sendingChat = Math.max(0, (this._sendingChat || 1) - 1);
    }
  },

  async startVoiceRec() {
    if (this._voiceRec) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      this.flash('Voice recording is not supported in this browser.');
      this.render();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mr.start();
      this.s.chatTray = null;
      const rec = { active: true, secs: 0, mr, stream, chunks, mime: mr.mimeType || mime || 'audio/webm', timer: null };
      rec.timer = setInterval(() => {
        if (!this._voiceRec) return;
        rec.secs++;
        const el = document.getElementById('chatRecTimer');
        if (el) el.textContent = `${Math.floor(rec.secs / 60)}:${String(rec.secs % 60).padStart(2, '0')}`;
        if (rec.secs >= 60) this.finishVoiceRec(this.user(), this.s.chatPeer);
      }, 1000);
      this._voiceRec = rec;
      this.anim = false;
      this.render();
    } catch (err) {
      this.flash(err && err.name === 'NotAllowedError' ? 'Microphone permission was denied.' : 'Could not start voice recording.');
      this.render();
    }
  },

  cancelVoiceRec() {
    const rec = this._voiceRec;
    if (!rec) return;
    clearInterval(rec.timer);
    this._voiceRec = null;
    try { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); } catch {}
    try { rec.stream && rec.stream.getTracks().forEach(t => t.stop()); } catch {}
  },

  async finishVoiceRec(u, to) {
    const rec = this._voiceRec;
    if (!rec || !u || !to) return;
    clearInterval(rec.timer);
    this._voiceRec = null;
    const blob = await new Promise(resolve => {
      rec.mr.onstop = () => {
        try { rec.stream && rec.stream.getTracks().forEach(t => t.stop()); } catch {}
        resolve(new Blob(rec.chunks, { type: (rec.mime || 'audio/webm').split(';')[0] }));
      };
      try { if (rec.mr.state !== 'inactive') rec.mr.stop(); else resolve(null); } catch { resolve(null); }
    });
    if (!blob || blob.size < 400) {
      this.anim = false;
      this.render();
      return;
    }
    const dataUrl = await new Promise(resolve => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => resolve(null);
      fr.readAsDataURL(blob);
    });
    if (dataUrl) await this.sendChatPayload(u, to, { audio: dataUrl });
  },

  async finishRegistration(btn) {
    const reg = this.pendingReg, s = this.s;
    if (!reg) return;
    this.setBusy(btn, true);
    const endpoint = reg.kind === 'google_complete' ? '/api/auth/google/complete' : '/api/register';
    const r = await SPES.API.post(endpoint, reg.payload);
    this.setBusy(btn, false);
    this.pendingReg = null;
    s.privacyModal = false;
    if (!r.ok) {
      this.flash(r.error);
      this.render();
      return;
    }
    if (reg.kind === 'google_complete') { s.googleToken = null; s.googleData = null; }
    this.flash(`Account created! Please wait for the administrator to approve it — your official SPES ID will be assigned upon approval.`, true);
    s.mode = 'login'; s.as = this.portal();
    this.transition('Account created!', 'Waiting for administrator approval', false);
  },

  async uploadAttendance(btn) {
    const u = this.user(), p = this.pendingAtt;
    if (!u || !p) return;
    this.setBusy(btn, true);
    const image = await this.readImage(p.file);
    const r = await SPES.API.post('/api/attendance', { slot: p.slot, photo: image, date: p.date });
    this.pendingAtt = null; this.s.attConfirm = false;
    if (r.ok) {
      SPES.DB.set('attendance', [...SPES.AttendanceModel.all(), r.data.record]);
      this.flash('Image submitted. Attendance is pending administrator review.', true);
    } else {
      this.flash(r.error);
    }
    this.render();
  },

  render(forceFull = false) {
    const u = this.user(), V = SPES.View, s = this.s;
    this.applyPrefs(u);
    let prevChatTop = null, prevChatAtBottom = true;
    const prevChatBox = document.getElementById('chatMsgs');
    if (prevChatBox) {
      prevChatTop = prevChatBox.scrollTop;
      prevChatAtBottom = (prevChatBox.scrollHeight - prevChatBox.scrollTop - prevChatBox.clientHeight) < 80;
    }
    if (!u) {
      if (s.mode === 'pis_form' && SPES.PisView) {
        V.mount(SPES.PisView.form((this.pendingReg && this.pendingReg.payload) || {}, s.m));
      } else {
        V.mount(V.auth(s.mode, s.m, s.as, s.googleData, s.googleReset, s.lampOn, s.unverifiedEmail, s.otpState) + (s.privacyModal ? V.privacyConsentModal() : ''));
      }
    } else if (u.role === 'beneficiary' && !u.pis && SPES.PisView) {
      V.mount(SPES.PisView.form(u, s.m, true));
    } else {
      const tabs = this.TABS[u.role];
      const tab = s.tab && tabs.includes(s.tab) ? s.tab : tabs[0];
      const body = this.body(u, tab);
      const me = this.user();
      const badges = {
        notifs: SPES.NotifModel.unread(me),
        messages: SPES.ChatView ? SPES.ChatView.unreadCount(me) : 0,
        approvals: me.role === 'beneficiary' ? 0 : SPES.UserModel.all().filter(x => x.status === 'pending').length
      };
      const modalHtml = (s.confirm ? V.logoutModal() : '')
        + (s.delConfirm && SPES.UserModel.byId(s.delConfirm) ? V.deleteModal(SPES.UserModel.byId(s.delConfirm)) : '')
        + (s.declineConfirm && SPES.UserModel.byId(s.declineConfirm) ? V.declineModal(SPES.UserModel.byId(s.declineConfirm)) : '')
        + (s.noteModal ? V.noteModal(me) : '')
        + (s.attConfirm ? V.attendanceConfirmModal() : '')
        + (s.bugModal ? V.bugModal() : '')
        + (s.delBatchModal ? V.delBatchModal(s.delBatchModal) : '')
        + (s.zoomImg ? `<div class="modal img-lightbox" data-act="closezoom" role="dialog" aria-modal="true"><button type="button" class="lb-x" data-act="closezoom" aria-label="Close">✕</button><img src="${V.esc(s.zoomImg)}" alt="Full image"></div>` : '');

      const existingMain = !forceFull && document.querySelector('#app > .layout > main.content');
      if (existingMain && existingMain.dataset.uid === String(me.id)) {
        // Partial DOM update: keep the sidebar rock-solid (no flicker, no scroll jump)
        existingMain.innerHTML = `${V.topBar(me, tab, badges)}<div class="page-wrap"><div class="content-body${this.anim ? ' enter' : ''}">${body}</div></div>`;

        // Update sidebar active state, badges, and user chip in place
        const side = document.querySelector('#app > .layout > aside.side');
        if (side) {
          side.querySelectorAll('nav button[data-t]').forEach(b => {
            const k = b.dataset.t;
            b.classList.toggle('on', k === tab);
            const nb = b.querySelector('.nb');
            if (badges[k]) {
              if (nb) nb.textContent = badges[k];
              else b.insertAdjacentHTML('beforeend', `<em class="nb">${badges[k]}</em>`);
            } else if (nb) {
              nb.remove();
            }
          });
          const who = side.querySelector('.who');
          const role = { beneficiary: 'SPES Beneficiary', head: 'Office Head', admin: 'Administrator' }[me.role];
          if (who) who.innerHTML = `${V.av(me)}<div><b>${V.esc(me.name)}</b><small>${role}</small></div>`;
        }

        // Update modal layer cleanly
        document.querySelectorAll('#app > .modal').forEach(m => m.remove());
        if (modalHtml) document.getElementById('app').insertAdjacentHTML('beforeend', modalHtml);
      } else {
        V.mount(V.shell(me, tabs, tab, `<div class="content-body${this.anim ? ' enter' : ''}">${body}</div>`, badges, { collapsed: !!s.sideMini, mobileOpen: !!s.sideOpen }) + modalHtml);
        const main = document.querySelector('#app > .layout > main.content');
        if (main) main.dataset.uid = String(me.id);
      }
    }

    this.addEyes();
    const nav = document.querySelector('.side nav'), on = nav && nav.querySelector('button.on');
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
    if (this.anim && !u) { const el = document.querySelector('.panel'); if (el) el.classList.add('enter'); }
    this._justAnimated = !!(this.anim && u);
    this.anim = false;
    const af = document.querySelector('input[autofocus]'); if (af) af.focus();
    s.m = null;
    this.applySearch(); this.refreshPresence();
    if (this._justAnimated) { this._justAnimated = false; this.animateDash(); }
    if (SPES.Assistant) SPES.Assistant.mountWidget(u && (u.role !== 'beneficiary' || u.pis) ? u : null);
    document.querySelectorAll('#app img:not([loading])').forEach(img => { img.loading = 'lazy'; img.decoding = 'async'; });
    if (SPES.QrView) SPES.QrView.hydrateProfileQr();

    // Auto-scroll to bottom when sending/opening or if already at bottom; keep exact position if scrolled up reading history
    const chatBox = document.getElementById('chatMsgs');
    if (chatBox) {
      if (this._chatScrollBottom || prevChatAtBottom) {
        this._chatScrollBottom = false;
        chatBox.scrollTop = chatBox.scrollHeight;
      } else if (typeof prevChatTop === 'number') {
        chatBox.scrollTop = prevChatTop;
      }
    }
  },

  animateDash() {
    if (document.body.classList.contains('reduce-motion')) return;
    const scope = document.querySelector('.content-body');
    if (!scope) return;

    // 1. Staggered reveal on EVERY section's cards, stats, panels, tiles, and rows
    const items = scope.querySelectorAll('.banner, .stats .stat, .sd-kpis .sd-kpi, .dgrid > .card, .sd-mid > .sd-panel, .sd-bot > .sd-panel, .sd-glass .grid > .glass-card, .an-grid > .card, .sd-tbl tr:not(:first-child), .lb-pod, .lb-row, .bd-card, .bd-prog-card, .jrn-card, .jrn-ben-row, .jrn-day-tile, .nswipe, .grid > .card, .days > .day, .pills > button, .content-body > .card, .content-body > form.card, .content-body > section.card');
    items.forEach((el, idx) => {
      el.style.setProperty('--stagger', `${Math.min(idx * 42, 520)}ms`);
      el.classList.add('dash-rise');
    });

    // 2. Smooth count-up animation for KPI & Stat numbers (e.g. 24, 85%, 12 / 20, 420 pts)
    const nums = scope.querySelectorAll('.stat b, .sd-kpi-val, .sd-donut-in b, .sd-q-top b, .sd-glass .grid .score');
    nums.forEach(el => {
      const raw = (el.textContent || '').trim();
      const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(raw);
      if (!m) return;
      const target = parseFloat(m[1]), suffix = m[2] || '';
      if (!target || target <= 0) return;
      const isFloat = m[1].includes('.');
      const start = performance.now(), dur = 680;
      const tick = now => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = target * eased;
        el.textContent = (isFloat ? cur.toFixed(1) : Math.round(cur)) + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = raw;
      };
      el.textContent = (isFloat ? '0.0' : '0') + suffix;
      requestAnimationFrame(tick);
    });

    // 3. Draw SVG trend polylines smoothly left-to-right
    scope.querySelectorAll('.sd-svg polyline').forEach((pl, i) => {
      try {
        const len = pl.getTotalLength();
        if (!len) return;
        pl.style.strokeDasharray = `${len}`;
        pl.style.strokeDashoffset = `${len}`;
        pl.style.transition = `stroke-dashoffset .95s cubic-bezier(.22,1,.36,1) ${180 + i * 90}ms`;
        requestAnimationFrame(() => { pl.style.strokeDashoffset = '0'; });
      } catch {}
    });
  },

  ctx(u) { const dates = SPES.UserModel.workDates(u), today = SPES.DB.get('serverDate') || SPES.AttendanceModel.day(); return { dates, today, idx: dates.indexOf(today) + 1 }; },
  days(u, kind) {
    const { dates, today } = this.ctx(u), A = SPES.AttendanceModel, jr = kind === 'jr';
    return dates.map((date, i) => {
      let state = '', label = '';
      if (jr) { const j = SPES.JournalModel.get(u.id, i + 1); state = j ? (j.status === 'submitted' ? 'full' : 'part') : ''; label = j ? (j.status === 'submitted' ? 'Done' : 'Draft') : 'Empty'; }
      else [label, state] = A.dayStatus(u.id, date, date >= today);
      return { n: i + 1, date, state, label, today: date === today, future: false, makeup: i >= 20 };
    });
  },
  selDay(key, u) { return this.s[key] || this.ctx(u).idx || 1; },
  badgeList(u, skipLeader = false) {
    const G = SPES.GameModel, A = SPES.AttendanceModel, rooms = G.completed(u.id), pts = G.total(u.id), perDay = {};
    A.forUser(u.id).filter(a => a.status === 'approved').forEach(a => perDay[a.date] = (perDay[a.date] || 0) + 1);
    const days = Object.keys(perDay).length, jn = SPES.JournalModel.forUser(u.id).filter(j => j.status === 'submitted').length;
    const top = skipLeader ? {} : (G.leaderboard(u.batch, false)[0] || {});
    const perfect = Object.values(G.userProgress(u.id)).some(r => r.done && r.wrong === 0);
    return [
      ['First Room', 'games', rooms >= 1], ['5 Rooms', 'games', rooms >= 5], ['10 Rooms', 'games', rooms >= 10], ['15 Rooms', 'games', rooms >= 15], ['All 20 Rooms', 'badges', rooms >= 20],
      ['Perfect Room', 'review', perfect], ['500 Points', 'board', pts >= 500], ['1000 Points', 'board', pts >= 1000], ['First Check-in', 'attendance', days >= 1], ['Perfect Day', 'attendance', Object.values(perDay).some(c => c >= 4)],
      ['5 Days Present', 'attendance', days >= 5], ['10 Days Present', 'attendance', days >= 10], ['20 Days Present', 'attendance', days >= 20], ['First Journal', 'journal', jn >= 1], ['5 Journals', 'journal', jn >= 5],
      ['10 Journals', 'journal', jn >= 10], ['20 Journals', 'journal', jn >= 20], ['Point Starter', 'board', pts >= 100], ['Quiz Master', 'games', pts >= 300], ['Batch Leader', 'admin', !skipLeader && top.name === u.name && pts > 0]
    ].map(([name, ic, got]) => ({ name, ic, got }));
  },

  dashboard(u) {
    const V = SPES.View, G = SPES.GameModel, A = SPES.AttendanceModel, J = SPES.JournalModel, M = SPES.UserModel;
    if (u.role === 'beneficiary') {
      const mine = A.forUser(u.id), cnt = st => mine.filter(a => a.status === st).length, done = G.completed(u.id), badges = this.badgeList(u);
      const recent = [...mine.filter(a => a.photo).map(a => ['Sent proof: ' + A.SLOTS[a.slot].label, a.submittedAt]), ...J.forUser(u.id).filter(j => j.status === 'submitted').map(j => ['Submitted Journal Day ' + j.day, j.updatedAt])]
        .sort((x, y) => y[1].localeCompare(x[1])).slice(0, 4).map(r => [r[0], V.when(r[1])]);
      return V.userDash({ name: u.name, att: { ok: cnt('approved'), pend: cnt('pending'), rej: cnt('rejected') + cnt('absent'), pct: mine.length ? Math.round(cnt('approved') / mine.length * 100) : 0 },
        stats: [['Days present', this.days(u, 'att').filter(x => x.state === 'full').length + ' / 20'], ['Total points', G.total(u.id)], ['Learning progress', done * 5 + '%'], ['Badges earned', badges.filter(b => b.got).length + ' / ' + badges.length]],
        rooms: G.TITLES.map((t, i) => { const r = G.room(u.id, i); return { i, t, open: G.isOpen(i), cls: r.done ? 'done' : G.isOpen(i) ? 'open' : 'soon' }; }), badges, recent, done,
        board: G.leaderboard(u.batch).slice(0, 3).map(r => ({ ...r, me: r.name === u.name })),
        events: SPES.EventModel.all().filter(e => e.date >= (SPES.DB.get('serverDate') || A.day())).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3) });
    }
    const all = A.all(), today = SPES.DB.get('serverDate') || A.day(), users = M.all().filter(x => x.role === 'beneficiary');
    const approved = users.filter(x => x.status === 'approved');
    const awaitingApproval = users.filter(x => x.status === 'pending').length;
    const pendingAttendance = all.filter(a => a.status === 'pending').length;
    const journalsSubmitted = J.all().filter(j => j.status === 'submitted').length;
    const bx = SPES.BatchModel.all().map(b => { const mem = approved.filter(x => x.batch === b.code); return { name: b.name, code: b.code, members: mem.length, present: mem.filter(x => all.some(a => a.userId === x.id && a.date === today && a.status !== 'absent') || A.isManual(x.id, today)).length }; });
    const links = (u.role === 'admin' ? [['approvals', 'Approvals'], ['review', 'Review attendance'], ['announce', 'Announcements'], ['admin', 'Batches']] : [['analytics', 'Analytics'], ['personal', 'Personal Info'], ['accounts', 'All Accounts'], ['journals', 'Journals']]);

    // Today's breakdown (Present, Absent, Late, Excused)
    let presentCnt = 0, lateCnt = 0, excusedCnt = 0, absentCnt = 0;
    const fmtClock = iso => iso ? new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso)) : '—';
    const recentRows = approved.slice(0, 8).map(b => {
      const dayRecs = all.filter(a => a.userId === b.id && a.date === today);
      const hasMan = A.isManual(b.id, today);
      const ex = A.excuseOn(b.id, today);
      const hasLate = dayRecs.some(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected');
      const hasValid = hasMan || dayRecs.some(a => a.status === 'approved' || a.status === 'pending');
      let st = 'Absent';
      if (ex && ex.status === 'approved') st = 'Excused';
      else if (hasLate) st = 'Late';
      else if (hasValid) st = 'Present';
      const slotTime = (slotKey, period) => {
        const rec = dayRecs.find(a => a.slot === slotKey);
        if (rec && rec.submittedAt) return fmtClock(rec.submittedAt);
        if (A.isManual(b.id, today, 'FULL') || A.isManual(b.id, today, period)) return 'Manual';
        return '—';
      };
      return {
        user: b, status: st,
        amIn: slotTime('AM_IN', 'AM'),
        amOut: slotTime('AM_OUT', 'AM'),
        pmIn: slotTime('PM_IN', 'PM'),
        pmOut: slotTime('PM_OUT', 'PM')
      };
    });
    for (const b of approved) {
      const dayRecs = all.filter(a => a.userId === b.id && a.date === today);
      const ex = A.excuseOn(b.id, today);
      const hasMan = A.isManual(b.id, today);
      const hasValid = hasMan || dayRecs.some(a => a.status === 'approved' || a.status === 'pending');
      const hasLate = dayRecs.some(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected');
      if (ex && ex.status === 'approved') excusedCnt++;
      else if (hasValid) { presentCnt++; if (hasLate) lateCnt++; }
      else absentCnt++;
    }

    // 7-day trend (last 7 weekdays)
    const trend = [];
    const cur = new Date(today + 'T00:00:00');
    let guard = 0;
    while (trend.length < 7 && guard < 25) {
      guard++;
      const ds = cur.toLocaleDateString('en-CA');
      if (!A.isRestDay(ds)) {
        let p = 0, ab = 0, lt = 0, exC = 0;
        for (const b of approved) {
          const dr = all.filter(a => a.userId === b.id && a.date === ds);
          const ex = A.excuseOn(b.id, ds);
          const hm = A.isManual(b.id, ds);
          const hv = hm || dr.some(a => a.status === 'approved' || a.status === 'pending');
          const hl = dr.some(a => (a.lateMinutes || 0) > 0 && a.status !== 'rejected');
          if (ex && ex.status === 'approved') exC++;
          else if (hv || A.isWorkFromHome(ds) || A.isHoliday(ds)) { p++; if (hl) lt++; }
          else ab++;
        }
        const lbl = new Date(ds + 'T00:00:00').toLocaleDateString('en', { month: 'short', day: 'numeric' });
        trend.unshift({ ds, lbl, present: p, absent: ab, late: lt, excused: exC });
      }
      cur.setDate(cur.getDate() - 1);
    }

    // Attendance by Day of Week (Mon - Fri)
    const dowNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const dowAcc = dowNames.map(n => ({ name: n, pres: 0, tot: 0 }));
    const dWalk = new Date(today + 'T00:00:00');
    for (let k = 0; k < 21; k++) {
      const ds = dWalk.toLocaleDateString('en-CA');
      const wd = dWalk.getDay();
      if (wd >= 1 && wd <= 5 && approved.length) {
        const slot = dowAcc[wd - 1];
        if (!A.isHoliday(ds)) {
          const p = approved.filter(b => A.isManual(b.id, ds) || all.some(a => a.userId === b.id && a.date === ds && (a.status === 'approved' || a.status === 'pending'))).length;
          slot.pres += p;
          slot.tot += approved.length;
        }
      }
      dWalk.setDate(dWalk.getDate() - 1);
    }
    const byDow = dowAcc.map(x => ({ name: x.name, pct: x.tot ? Math.round((x.pres / x.tot) * 100) : 0, wfh: false }));

    return V.staffDash(u.name, [['Beneficiaries', approved.length], ['Awaiting approval', awaitingApproval], ['Pending attendance', pendingAttendance], ['Journals submitted', journalsSubmitted]], links, bx, {
      today, role: u.role, total: approved.length, present: presentCnt, absent: absentCnt, late: lateCnt, excused: excusedCnt,
      awaitingApproval, pendingAttendance, journalsSubmitted, maxJournals: Math.max(1, approved.length * 20),
      trend, recentRows, byDow
    });
  },

  body(u, tab) {
    const V = SPES.View, s = this.s, G = SPES.GameModel, A = SPES.AttendanceModel, M = SPES.UserModel, N = SPES.NotifModel, names = Object.fromEntries(M.all().map(x => [x.id, x.name]));
    if (tab === 'dashboard') return this.dashboard(u);
    if (tab === 'analytics') return u.role === 'head' ? V.analytics(SPES.BatchModel.all(), M.all(), A.all(), A.manual(), A.excuses(), SPES.JournalModel.all(), s.anBatch || 'ALL', SPES.DB.get('serverDate') || A.day()) : '<h1>Not authorized</h1>';
    if (tab === 'attendance') { this.attSig = this.attSigNow(); const days = this.days(u, 'att'), n = this.selDay('day', u), d = days[n - 1], today = SPES.DB.get('serverDate') || A.day(), allow = d.today && !A.isRestDay(d.date) && !A.isWorkFromHome(d.date) && !A.isHoliday(d.date); return V.attendance(A.SLOTS, days, n, A.forUser(u.id).filter(a => a.date === d.date), allow, s.m, A.excuseOn(u.id, d.date), today); }
    if (tab === 'journal') {
      const days = this.days(u, 'jr'), n = this.selDay('jday', u), d = days[n - 1], saved = SPES.JournalModel.get(u.id, n);
      if (this.jkey !== n) { this.jkey = n; this.jpics = saved ? [...saved.photos] : []; }
      const en = this.draft ? { ...(saved || { status: 'draft' }), text: this.draft.text, event: this.draft.event } : saved; this.draft = null;
      return V.journal(days, n, en, SPES.EventModel.on(d.date), this.jpics, s.m);
    }
    if (tab === 'messages' && SPES.ChatView) return SPES.ChatView.render(u, s.chatPeer, s.chatQ || '', s.chatEditId, s.chatMenuId, this.pendingChatImg, { tray: s.chatTray || null, gifQ: s.chatGifQ || '', rec: this._voiceRec || null, draft: s.chatDraft || '', filter: s.chatFilter || 'all' });
    if (tab === 'journals') return V.journalsBrowser(SPES.BatchModel.all(), M.all(), SPES.JournalModel.all(), s.jrn || {}, u.role === 'admin');
    if (tab === 'personal' && SPES.PisView) return u.role === 'head' ? SPES.PisView.adminIndex(SPES.BatchModel.all(), M.all(), s.pisBatch, s.pisUser, s.pisQ || '') : '<h1>Not authorized</h1>';
    if (tab === 'accounts') return u.role === 'head' ? V.accountsList(M.all(), s.acctQ || '') : '<h1>Not authorized</h1>';
    if (tab === 'review') return u.role === 'admin' ? V.review(A.all().slice().reverse().map(a => ({ ...a, name: names[a.userId] || 'Beneficiary', label: A.SLOTS[a.slot] ? A.SLOTS[a.slot].label : 'Attendance' })), s.m, A.excuses().map(ex => ({ ...ex, name: names[ex.userId] || 'Beneficiary' })), SPES.BatchModel.all(), M.all(), s.revBatch || null, s.revQ || '') : '<h1>Not authorized</h1>';
    if (tab === 'qrscan' && SPES.QrView) {
      if (u.role !== 'admin') return '<h1>Not authorized</h1>';
      const today = SPES.DB.get('serverDate') || A.day();
      const byId = Object.fromEntries(M.all().map(x => [x.id, x]));
      const scans = A.all().filter(a => a.date === today && /QR Scan/i.test(a.reviewedBy || '')).slice().reverse().map(a => {
        const ben = byId[a.userId] || {};
        return { ...a, name: ben.name || 'Beneficiary', spesId: ben.spesId, batch: ben.batch, label: (A.SLOTS[a.slot] && A.SLOTS[a.slot].label) || a.slot };
      });
      return SPES.QrView.adminScanner(s.qrSlot || 'AUTO', s.lastQrResult || null, scans, s.m);
    }
    if (tab === 'answers') {
      if (u.role !== 'head') return '<h1>Not authorized</h1>';
      const K = SPES.KeyModel;
      if (s.keyOpen && s.keyData && Date.now() - s.keyOpen < 600000) { s.keyOpen = Date.now(); return V.answers(SPES.GameModel, s.m, s.keyMode, s.keyData); }
      s.keyOpen = 0; s.keyData = null;
      return V.keyGate(K.has(), s.keyMode, K.locked(), s.m);
    }
    if (tab === 'admin') return V.admin(SPES.BatchModel.all(), M.all(), s.m, s.room, { date: s.roomDate || SPES.DB.get('serverDate') || A.day(), q: s.roomQ || '' });
    if (tab === 'approvals') {
      const bens = M.all().filter(x => x.role === 'beneficiary');
      const enrollReqs = (SPES.DB.get('enrollments', []) || []).filter(x => x.status === 'pending');
      return V.approvals(bens.filter(x => x.status === 'pending'), bens.filter(x => x.status === 'rejected'), c => (SPES.BatchModel.find(c) || { name: c }).name, s.m, enrollReqs, id => M.byId(id));
    }
    if (tab === 'announce') return V.announce(SPES.BatchModel.all(), SPES.DB.get('ann', []), s.m);
    if (tab === 'feedback') return V.feedbackList(SPES.FeedbackModel.all(), SPES.DB.get('bugs', []));
    if (tab === 'notifs') { const html = V.notifs(N.for(u), u.seen, true, s.notifMenuId); N.markSeen(u); return html; }
    if (tab === 'badges') return V.badges(this.badgeList(u), false);
    if (tab === 'profile') {
      const st = u.role === 'beneficiary' ? [['Total points', G.total(u.id)], ['Rooms completed', G.completed(u.id) + ' / 20'], ['Batch', u.batch]] : [['Role', u.role === 'admin' ? 'Administrator' : 'Office Head'], ['Username', u.username]];
      return V.profile(u, st, s.m);
    }
    if (tab === 'settings') return V.settings(u, s.sub === 'feedback' && u.role !== 'beneficiary' ? 'account' : s.sub, SPES.ActivityModel.for(u.id), s.m);
    if (tab === 'calendar') {
      const c = s.cal || (s.cal = { y: new Date().getFullYear(), m: new Date().getMonth() }), marks = {};
      if (u.role === 'beneficiary') A.forUser(u.id).filter(a => a.status === 'approved').forEach(a => marks[a.date] = 1);
      return V.calendar(c.y, c.m, SPES.EventModel.inMonth(c.y, c.m), marks, u.role === 'admin', s.m);
    }
    if (tab === 'board') {
      const batches = SPES.BatchModel.all(), cur = u.role === 'beneficiary' ? u.batch : (s.board || (batches[0] || {}).code);
      return V.leaderboard(G.leaderboard(cur), batches, cur, u.role !== 'beneficiary', u.name, u.role === 'head');
    }
    if (tab === 'games') return SPES.Games.body(u);
  }
};
