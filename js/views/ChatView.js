// Full Messenger-style chat: Beneficiary <-> Same-Batch Classmates + Beneficiary <-> Admin.
// Features: Online status, 24h Notes, React, Edit, Unsend, Seen, Typing, Voice Notes, Photos, Stickers, GIFs, Emojis, Quick Like, Video/Voice Calls.
window.SPES = window.SPES || {};

SPES.ChatView = {
  EMOJIS: ['❤️', '😂', '😮', '😢', '😠', '👍'],
  PICKER_EMOJIS: [
    '😀','😁','😂','🤣','😊','😍','🥰','😘','😎','🤩','🥳','🤗',
    '😅','😉','😌','🥺','😢','😭','😮','😱','🤔','🙄','😴','😤',
    '👍','👎','👏','🙌','🙏','🤝','💪','✌️','👌','🫡','🔥','✨',
    '❤️','🧡','💛','💚','💙','💜','💯','🎉','🎊','⭐','☕','📚'
  ],
  STICKERS: [
    { id: 'awesome',  emoji: '👍', label: 'Awesome!',   bg: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
    { id: 'love',     emoji: '❤️', label: 'Love it!',   bg: 'linear-gradient(135deg,#f43f5e,#be123c)' },
    { id: 'haha',     emoji: '😂', label: 'Haha!',      bg: 'linear-gradient(135deg,#f59e0b,#d97706)' },
    { id: 'fire',     emoji: '🔥', label: 'On Fire!',   bg: 'linear-gradient(135deg,#f97316,#dc2626)' },
    { id: 'congrats', emoji: '🎉', label: 'Congrats!',  bg: 'linear-gradient(135deg,#8b5cf6,#6d28d9)' },
    { id: 'thanks',   emoji: '🙏', label: 'Thank you!', bg: 'linear-gradient(135deg,#10b981,#047857)' },
    { id: 'hello',    emoji: '👋', label: 'Hello!',     bg: 'linear-gradient(135deg,#06b6d4,#0369a1)' },
    { id: 'kaya',     emoji: '💪', label: 'Kaya natin!',bg: 'linear-gradient(135deg,#eab308,#b45309)' },
    { id: 'party',    emoji: '🥳', label: 'Yehey!',     bg: 'linear-gradient(135deg,#ec4899,#9d174d)' },
    { id: 'perfect',  emoji: '💯', label: '100%!',      bg: 'linear-gradient(135deg,#ef4444,#991b1b)' },
    { id: 'cool',     emoji: '😎', label: 'Cool!',      bg: 'linear-gradient(135deg,#0ea5e9,#1e3a8a)' },
    { id: 'please',   emoji: '🥺', label: 'Please!',    bg: 'linear-gradient(135deg,#a855f7,#6b21a8)' },
    { id: 'bravo',    emoji: '👏', label: 'Bravo!',     bg: 'linear-gradient(135deg,#14b8a6,#0f766e)' },
    { id: 'coffee',   emoji: '☕', label: 'Break time', bg: 'linear-gradient(135deg,#b45309,#78350f)' },
    { id: 'study',    emoji: '📚', label: 'Studying',   bg: 'linear-gradient(135deg,#6366f1,#3730a3)' },
    { id: 'done',     emoji: '✅', label: 'Done!',      bg: 'linear-gradient(135deg,#22c55e,#15803d)' }
  ],
  GIFS: [
    { id: 'thumbs',   emoji: '👍', text: 'THUMBS UP!',   anim: 'bounce', bg: 'linear-gradient(135deg,#0084ff,#00c6ff)', tags: 'thumbs up like ok good yes nice' },
    { id: 'lol',      emoji: '😂', text: 'HAHAHA LOL',   anim: 'shake',  bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', tags: 'lol haha laugh funny' },
    { id: 'congrats', emoji: '🎉', text: 'CONGRATS!',    anim: 'bounce', bg: 'linear-gradient(135deg,#a855f7,#ec4899)', tags: 'congrats party celebrate win' },
    { id: 'thanks',   emoji: '🙏', text: 'THANK YOU!',   anim: 'float',  bg: 'linear-gradient(135deg,#10b981,#06b6d4)', tags: 'thank you thanks salamat appreciate' },
    { id: 'morning',  emoji: '☀️', text: 'GOOD MORNING', anim: 'spin',   bg: 'linear-gradient(135deg,#facc15,#f97316)', tags: 'good morning hello hi sun' },
    { id: 'omw',      emoji: '🏃', text: 'ON MY WAY!',   anim: 'slide',  bg: 'linear-gradient(135deg,#3b82f6,#6366f1)', tags: 'on my way omw coming fast run' },
    { id: 'fire',     emoji: '🔥', text: 'SO FIRE!',     anim: 'pulse',  bg: 'linear-gradient(135deg,#ea580c,#dc2626)', tags: 'fire lit awesome cool hot' },
    { id: 'love',     emoji: '💖', text: 'SENDING LOVE', anim: 'pulse',  bg: 'linear-gradient(135deg,#f43f5e,#e11d48)', tags: 'love heart care sweet' },
    { id: 'clap',     emoji: '👏', text: 'GREAT JOB!',   anim: 'shake',  bg: 'linear-gradient(135deg,#14b8a6,#2563eb)', tags: 'clap bravo great job nice work' },
    { id: 'okay',     emoji: '👌', text: 'OKAY GOT IT',  anim: 'bounce', bg: 'linear-gradient(135deg,#22c55e,#16a34a)', tags: 'ok okay got it copy noted' },
    { id: 'star',     emoji: '⭐', text: 'SUPERSTAR!',   anim: 'spin',   bg: 'linear-gradient(135deg,#eab308,#d97706)', tags: 'star superstar best wow amazing' },
    { id: 'wave',     emoji: '👋', text: 'HEY THERE!',   anim: 'shake',  bg: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)', tags: 'wave hello hi hey' }
  ],

  e(s) { return SPES.View.esc(s || ''); },
  all() { return SPES.DB.get('messages', []); },
  peersOf(u) {
    if (!u) return [];
    const users = SPES.UserModel.all();
    if (u.role === 'admin') {
      return users.filter(x => x.role === 'beneficiary' && x.status === 'approved' && x.id !== u.id);
    }
    return users.filter(x => x.id !== u.id && (
      x.role === 'admin' || (x.role === 'beneficiary' && x.batch === u.batch && x.status === 'approved')
    ));
  },
  unreadCount(u) {
    if (!u || (u.role !== 'beneficiary' && u.role !== 'admin')) return 0;
    return this.all().filter(m => m.to === u.id && !m.readAt && !m.unsent).length;
  },
  unreadFrom(u, peerId) {
    return this.all().filter(m => m.from === peerId && m.to === u.id && !m.readAt && !m.unsent).length;
  },
  thread(u, peerId) {
    return this.all().filter(m => (m.from === u.id && m.to === peerId) || (m.from === peerId && m.to === u.id));
  },
  isTypingToMe(peerId, myId) {
    const p = SPES.PresenceModel.all()[peerId];
    return !!(p && p.typingTo === myId && p.typingAt && Date.now() - p.typingAt < 6500);
  },
  shortTime(iso) {
    if (!iso) return '';
    return new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso));
  },
  callTimeLabel(iso, durationSecs = 0) {
    if (!iso) return '';
    const endDt = new Date(iso);
    if (Number.isNaN(endDt.getTime())) return '';
    const tFmt = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', hour12: true });
    const dFmt = new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric' });
    const endStr = tFmt.format(endDt);
    const dateStr = dFmt.format(endDt);
    const dur = Math.max(0, parseInt(durationSecs, 10) || 0);
    if (dur > 0) {
      const startDt = new Date(endDt.getTime() - dur * 1000);
      const startStr = tFmt.format(startDt);
      return startStr === endStr ? `${endStr} · ${dateStr}` : `${startStr} – ${endStr} · ${dateStr}`;
    }
    return `Called at ${endStr} · ${dateStr}`;
  },

  formatCallDuration(secs) {
    const n = Math.max(0, parseInt(secs, 10) || 0);
    if (n < 60) return `${n} ${n === 1 ? 'sec' : 'secs'}`;
    const h = Math.floor(n / 3600);
    const m = Math.floor((n % 3600) / 60);
    const s = n % 60;
    if (h > 0) return `${h} ${h === 1 ? 'hr' : 'hrs'}${m ? ` ${m} ${m === 1 ? 'min' : 'mins'}` : ''}`;
    return `${m} ${m === 1 ? 'min' : 'mins'}${s ? ` ${s} ${s === 1 ? 'sec' : 'secs'}` : ''}`;
  },

  parseSpecial(body) {
    const b = (body || '').trim();
    if (b === '[like]') return { kind: 'like' };
    const cm = /^\[call:(video|audio):(ended|missed|declined|busy):(\d+)\]$/i.exec(b);
    if (cm) {
      return {
        kind: 'call',
        mode: cm[1].toLowerCase(),
        status: cm[2].toLowerCase(),
        duration: parseInt(cm[3], 10) || 0
      };
    }
    const sm = /^\[sticker:([a-z0-9_-]+)\]$/i.exec(b);
    if (sm) {
      const st = this.STICKERS.find(x => x.id === sm[1]);
      if (st) return { kind: 'sticker', item: st };
    }
    const gm = /^\[gif:([a-z0-9_-]+)\]$/i.exec(b);
    if (gm) {
      const gf = this.GIFS.find(x => x.id === gm[1]);
      if (gf) return { kind: 'gif', item: gf };
    }
    return null;
  },

  previewOf(m) {
    if (!m) return '';
    if (m.unsent) return 'Message unsent';
    if (m.audio) return '🎙️ Voice message';
    const sp = this.parseSpecial(m.body);
    if (sp) {
      if (sp.kind === 'like') return '👍 Liked';
      if (sp.kind === 'call') {
        const icon = sp.mode === 'video' ? '📹' : '📞';
        const label = sp.mode === 'video' ? 'Video call' : 'Audio call';
        if (sp.status === 'ended' && sp.duration > 0) return `${icon} ${label} · ${this.formatCallDuration(sp.duration)}`;
        if (sp.status === 'missed') return `${icon} Missed ${sp.mode === 'video' ? 'video' : 'audio'} call`;
        if (sp.status === 'declined') return `${icon} ${label} · Declined`;
        if (sp.status === 'busy') return `${icon} ${label} · Busy`;
        return `${icon} ${label}`;
      }
      if (sp.kind === 'sticker') return `${sp.item.emoji} Sent a sticker`;
      if (sp.kind === 'gif') return `🎞️ Sent a GIF`;
    }
    if (m.body) return m.body;
    if (m.image) return '📷 Sent a photo';
    return '';
  },

  renderBubbleRow(u, active, m, opts = {}) {
    const mine = m.from === u.id;
    const isAdmin = u.role === 'admin';
    const editingId = opts.editingId || null;
    const menuMid = opts.menuMid || null;
    const lastMine = opts.lastMine || null;
    const myRx = (m.reactions || {})[u.id] || '';
    const reacts = Object.values(m.reactions || {});
    const reactCounts = reacts.reduce((acc, em) => { acc[em] = (acc[em] || 0) + 1; return acc; }, {});
    const reactBadges = Object.entries(reactCounts).map(([em, cnt]) => `<button type="button" class="rx-pill ${myRx === em ? 'mine' : ''}" data-act="chat_react" data-mid="${m.id}" data-emoji="${em}" title="Toggle ${em} reaction"><span>${em}</span>${cnt > 1 ? `<b>${cnt}</b>` : ''}</button>`).join('');
    const isEditing = editingId === m.id;
    const isMenu = String(menuMid) === String(m.id);
    const sp = !m.unsent ? this.parseSpecial(m.body) : null;
    const hasText = !!(m.body && m.body.trim() && !sp);
    const canEdit = hasText && !m.audio;
    const smileSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/></svg>';
    const editSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    const trashSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
    const micSmallSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>';
    const phoneCallSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    const videoCallSvg = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>';

    let bubbleInner = '';
    let bubbleCls = 'bubble';
    if (m.unsent) {
      bubbleInner = '<em>Message unsent</em>';
    } else if (sp && sp.kind === 'call') {
      const isVid = sp.mode === 'video';
      const isMissed = sp.status === 'missed' || sp.status === 'declined' || sp.status === 'busy';
      const canCallBack = !(u.role === 'beneficiary' && active && active.role === 'admin');
      let title = isVid ? 'Video call' : 'Audio call';
      let sub = '';
      if (sp.status === 'ended') {
        sub = sp.duration > 0 ? this.formatCallDuration(sp.duration) : 'Ended';
      } else if (sp.status === 'missed') {
        title = mine ? (isVid ? 'Video call' : 'Audio call') : (isVid ? 'Missed video call' : 'Missed audio call');
        sub = mine ? 'No answer' : (canCallBack ? 'Tap to call back' : 'Missed');
      } else if (sp.status === 'declined') {
        sub = 'Declined';
      } else if (sp.status === 'busy') {
        sub = 'Busy on another call';
      }
      const callWhen = this.callTimeLabel(m.ts, sp.status === 'ended' ? sp.duration : 0);
      bubbleCls = `bubble call-hist-bub ${isMissed ? 'is-missed' : 'is-ended'}`;
      bubbleInner = `<div class="call-hist-card">
        <div class="call-hist-top">
          <span class="call-hist-ic ${isMissed ? 'missed' : 'ok'}">${isVid ? videoCallSvg : phoneCallSvg}</span>
          <div class="call-hist-meta">
            <b>${this.e(title)}</b>
            <small>${this.e(sub)}</small>
            ${callWhen ? `<span class="call-hist-time">${this.e(callWhen)}</span>` : ''}
          </div>
        </div>
        ${canCallBack && active ? `<button type="button" class="call-hist-btn" data-act="${isVid ? 'call_video' : 'call_audio'}" data-id="${active.id}">${mine ? 'Call again' : 'Call back'}</button>` : ''}
      </div>`;
    } else if (sp && sp.kind === 'like') {
      bubbleCls = 'bubble sp-like';
      bubbleInner = '<span class="big-like" aria-label="Thumbs up">👍</span>';
    } else if (sp && sp.kind === 'sticker') {
      bubbleCls = 'bubble sp-sticker';
      bubbleInner = `<div class="msg-sticker" style="background:${sp.item.bg}"><span class="stk-em">${sp.item.emoji}</span><b>${this.e(sp.item.label)}</b></div>`;
    } else if (sp && sp.kind === 'gif') {
      bubbleCls = 'bubble sp-gif';
      bubbleInner = `<div class="msg-gif gif-a-${sp.item.anim}" style="background:${sp.item.bg}"><span class="gif-em">${sp.item.emoji}</span><b>${this.e(sp.item.text)}</b><em>GIF</em></div>`;
    } else if (m.audio) {
      bubbleCls = 'bubble voice-bub';
      bubbleInner = `<div class="voice-msg"><span class="voice-ic glass-ic">${micSmallSvg}</span><audio controls preload="metadata" src="${m.audio}"></audio></div>${hasText ? `<span>${this.e(m.body)}</span>` : ''}`;
    } else {
      if (m.image && !hasText) bubbleCls = 'bubble img-only';
      bubbleInner = `${m.image ? `<img class="chat-img" src="${m.image}" alt="Sent photo" data-act="imgzoom" data-src="${m.image}">` : ''}${hasText ? `<span>${this.e(m.body)}</span>` : ''}`;
    }

    return `<div class="bub-row ${mine ? 'mine' : 'theirs'} ${m.unsent ? 'unsent' : ''} ${isMenu ? 'menu-open' : ''} ${m._justSent ? 'msg-pop-in' : ''} ${m._pending ? 'is-sending' : ''}" data-row-mid="${this.e(String(m.id))}">
      <div class="bub-line">
        ${mine && !m.unsent && !m._pending && !isEditing ? `<button type="button" class="msg-rx-trig" data-act="chat_msg_menu" data-mid="${m.id}" title="React, edit, or unsend" aria-label="Message reactions">${smileSvg}</button>` : ''}
        <div class="bub-wrap" ${!m.unsent && !m._pending && !isEditing ? `data-msg-hold="${m.id}"` : ''}>
          ${isEditing
            ? `<form class="bub-edit-form" data-form="chatedit" data-mid="${m.id}"><input name="body" value="${this.e(m.body)}" maxlength="1000" required autofocus><div class="row" style="gap:.35rem;margin-top:.35rem"><button class="btn" style="margin:0;padding:.3rem .7rem;font-size:.78rem" type="submit">Save</button><button class="btn alt" style="margin:0;padding:.3rem .7rem;font-size:.78rem" type="button" data-act="chat_edit_cancel">Cancel</button></div></form>`
            : `<div class="${bubbleCls}">${bubbleInner}</div>`}
          ${isMenu && !m.unsent && !m._pending && !isEditing ? `<div class="bub-sheet msg-rx-pill" role="menu">
            <div class="rx-bar">${this.EMOJIS.map((em, idx) => `<button type="button" class="rx-btn ${(m.reactions || {})[u.id] === em ? 'on' : ''}" style="--ri:${idx}" data-act="chat_react" data-mid="${m.id}" data-emoji="${em}" title="React ${em}">${em}</button>`).join('')}</div>
            ${mine ? `<div class="bub-sheet-acts">${canEdit ? `<button type="button" class="bt-btn glass-act" data-act="chat_edit" data-mid="${m.id}">${editSvg}<span>Edit</span></button>` : ''}<button type="button" class="bt-btn glass-act bad" data-act="chat_unsend" data-mid="${m.id}">${trashSvg}<span>Unsend</span></button></div>` : ''}
          </div>` : ''}
        </div>
        ${!mine && !m.unsent && !isEditing ? `<button type="button" class="msg-rx-trig" data-act="chat_msg_menu" data-mid="${m.id}" title="React to message" aria-label="React to message">${smileSvg}</button>` : ''}
      </div>
      ${reactBadges ? `<div class="rx-list">${reactBadges}</div>` : ''}
      <small class="bub-meta">${m._pending ? 'Sending…' : `${this.shortTime(m.ts)}${m.editedAt && !m.unsent ? ' · Edited' : ''}${mine && lastMine && lastMine.id === m.id ? (m.readAt ? ` · <b class="seen-ok">✓ Seen ${this.shortTime(m.readAt)}</b>` : (isAdmin ? ' · <span class="seen-wait">Not seen yet</span>' : ' · Sent')) : ''}`}</small>
    </div>`;
  },

  render(u, peerId, q = '', editingId = null, menuMid = null, pendingImg = null, ui = {}) {
    const V = SPES.View, P = SPES.PresenceModel;
    const peers = this.peersOf(u);
    const msgs = this.all();
    const onlineCnt = peers.filter(p => P.online(p.id)).length;

    const sorted = peers.slice().sort((a, b) => {
      const ua = this.unreadFrom(u, a.id), ub = this.unreadFrom(u, b.id);
      if (ua !== ub) return ub - ua;
      const la = msgs.filter(m => (m.from === a.id && m.to === u.id) || (m.from === u.id && m.to === a.id)).pop();
      const lb = msgs.filter(m => (m.from === b.id && m.to === u.id) || (m.from === u.id && m.to === b.id)).pop();
      if (la && lb) return lb.ts.localeCompare(la.ts);
      if (la) return -1;
      if (lb) return 1;
      if (a.role === 'admin' && b.role !== 'admin') return -1;
      if (b.role === 'admin' && a.role !== 'admin') return 1;
      const oa = P.online(a.id) ? 1 : 0, ob = P.online(b.id) ? 1 : 0;
      if (oa !== ob) return ob - oa;
      return a.name.localeCompare(b.name);
    });

    const active = sorted.find(p => p.id === peerId) || null;
    const myNote = V.noteLive(u);

    // Messenger-style horizontal Notes strip
    const noteStrip = `<div class="chat-notes">
      <button type="button" class="cn-item" data-act="editnote" title="Share or edit your 24-hour note">
        <span class="cn-bub ${myNote ? '' : 'empty'}">${this.e(myNote ? myNote.text : '+ Note...')}</span>
        <span class="avw">${V.av(u)}<i class="dot on"></i></span>
        <small>Your note</small>
      </button>
      ${sorted.slice(0, 20).map(p => {
        const n = V.noteLive(p), on = P.online(p.id);
        return `<button type="button" class="cn-item ${active && active.id === p.id ? 'on' : ''}" data-act="chatpeer" data-id="${p.id}">
          ${n ? `<span class="cn-bub">${this.e(n.text)}</span>` : '<span class="cn-bub spacer"></span>'}
          <span class="avw">${V.av(p)}<i class="dot ${on ? 'on' : ''}"></i></span>
          <small>${p.role === 'admin' ? 'Admin' : this.e(p.name.split(' ')[0])}</small>
        </button>`;
      }).join('')}
    </div>`;

    const isAdmin = u.role === 'admin';
    const filter = isAdmin ? (ui.filter || 'all') : 'all';

    // Compute read/unread status per peer for Admin Messenger tracking
    const peerMeta = new Map();
    let cntUnread = 0, cntSeen = 0, cntUnseen = 0;
    for (const p of sorted) {
      const th = this.thread(u, p.id);
      const last = th[th.length - 1] || null;
      const un = this.unreadFrom(u, p.id);
      const lastMine = [...th].reverse().find(m => m.from === u.id && !m.unsent) || null;
      const isSeen = !!(lastMine && lastMine.readAt);
      const isNotSeen = !!(lastMine && !lastMine.readAt);
      if (un > 0) cntUnread++;
      if (isSeen) cntSeen++;
      if (isNotSeen) cntUnseen++;
      peerMeta.set(p.id, { th, last, un, lastMine, isSeen, isNotSeen });
    }

    const visiblePeers = isAdmin ? sorted.filter(p => {
      const meta = peerMeta.get(p.id);
      if (filter === 'unread') return meta.un > 0;
      if (filter === 'seen') return meta.isSeen;
      if (filter === 'unseen') return meta.isNotSeen;
      return true;
    }) : sorted;

    const filterTabsHtml = isAdmin ? `<div class="chat-filter-bar" role="tablist" aria-label="Filter conversations">
      <button type="button" class="cf-pill ${filter === 'all' ? 'on' : ''}" data-act="chat_filter" data-f="all">All <b>${sorted.length}</b></button>
      <button type="button" class="cf-pill ${filter === 'unread' ? 'on' : ''}" data-act="chat_filter" data-f="unread">Unread <b>${cntUnread}</b></button>
      <button type="button" class="cf-pill ${filter === 'seen' ? 'on' : ''}" data-act="chat_filter" data-f="seen">Seen <b>${cntSeen}</b></button>
      <button type="button" class="cf-pill ${filter === 'unseen' ? 'on' : ''}" data-act="chat_filter" data-f="unseen">Not Seen <b>${cntUnseen}</b></button>
    </div>` : '';

    const listHtml = visiblePeers.map(p => {
      const { last, un, lastMine, isSeen, isNotSeen } = peerMeta.get(p.id);
      const on = P.online(p.id), note = V.noteLive(p), typing = this.isTypingToMe(p.id, u.id);
      const lastBody = this.previewOf(last);
      const preview = typing
        ? 'Typing...'
        : last
          ? (last.unsent ? 'Message unsent' : (last.from === u.id ? 'You: ' : '') + lastBody)
          : (note ? 'Note: ' + note.text : P.label(p.id));
      const badge = p.role === 'admin' ? '<span class="tag gold" style="font-size:.66rem;padding:0 .4rem">Admin</span>'
        : (isAdmin && p.batch ? `<span class="tag" style="font-size:.64rem;padding:0 .38rem">${this.e(p.batch)}</span>` : '');
      const statusChip = isAdmin
        ? (un > 0
          ? '<span class="cs-chip unread">Unread</span>'
          : isSeen
            ? `<span class="cs-chip seen" title="Seen at ${this.e(this.shortTime(lastMine.readAt))}">✓ Seen</span>`
            : isNotSeen
              ? '<span class="cs-chip unseen">Not seen</span>'
              : '')
        : '';
      return `<button type="button" class="cl-row ${active && active.id === p.id ? 'on' : ''} ${un > 0 ? 'has-unread' : ''}" data-act="chatpeer" data-id="${p.id}" data-chat-search="${this.e((p.name + ' ' + (p.batch || '') + ' ' + (p.role || '')).toLowerCase())}">
        <span class="avw">${V.av(p)}<i class="dot ${on ? 'on' : ''}"></i></span>
        <span class="cl-info">
          <span class="cl-top"><b>${this.e(p.name)}</b> ${badge}<small style="margin-left:auto">${last ? this.shortTime(last.ts) : ''}</small></span>
          <span class="cl-sub-row">
            <span class="cl-sub ${typing ? 'is-typing' : ''}">${this.e(preview)}</span>
            ${statusChip}
          </span>
        </span>
        ${un ? `<em class="nb">${un}</em>` : ''}
      </button>`;
    }).join('') || `<p class="muted" style="padding:1rem;text-align:center">${isAdmin && filter !== 'all' ? 'No conversations match this filter.' : 'No contacts available yet.'}</p>`;

    // Crisp minimalist SVG icons for glassmorphism buttons (no emoji illustrations on Edit/Unsend/Mic)
    const editSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    const trashSvg = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
    const micSmallSvg = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>';
    const micSvg = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>';
    const gallerySvg = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 20"/></svg>';
    const stickerSvg = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7l8-8V6a3 3 0 0 0-3-3h-3z"/><path d="M13 21v-5a3 3 0 0 1 3-3h5"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/><path d="M9.5 14.2a3.5 3.5 0 0 0 4.5.3"/></svg>';
    const gifSvg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="4"/><text x="12" y="15" text-anchor="middle" font-size="8.2" font-weight="800" fill="currentColor" stroke="none" font-family="Plus Jakarta Sans,sans-serif">GIF</text></svg>';
    const emojiSvg = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.4 2.2 3.5 2.2 3.5-2.2 3.5-2.2"/><circle cx="9" cy="9.8" r="1" fill="currentColor"/><circle cx="15" cy="9.8" r="1" fill="currentColor"/></svg>';
    const likeSvg = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H3V10h4z"/><path d="M7 10l3.6-6.2A1.8 1.8 0 0 1 12.2 3c1.1 0 1.9.9 1.9 2v4h4.7a2.2 2.2 0 0 1 2.2 2.6l-1.2 6.8A2.5 2.5 0 0 1 17.3 21H7"/></svg>';
    const sendSvg = '<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M2.5 21L22 12 2.5 3l.01 7L16 12 2.51 14z"/></svg>';
    const phoneCallSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    const videoCallSvg = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>';

    let paneHtml;
    if (!active) {
      paneHtml = `<div class="chat-empty"><div class="mic">${V.icon('messages')}</div><h3>${u.role === 'admin' ? 'Admin Messenger' : `Batch ${this.e(u.batch || '')} Messenger`}</h3><p class="muted">${u.role === 'admin' ? 'Select any beneficiary to read and reply to their messages.' : 'Message classmates in your batch or the Administrator directly.'}</p></div>`;
    } else {
      const th = this.thread(u, active.id), on = P.online(active.id), note = V.noteLive(active);
      const typing = this.isTypingToMe(active.id, u.id);
      const lastMine = [...th].reverse().find(m => m.from === u.id && !m.unsent);
      const tray = ui.tray || null;
      const gifQ = (ui.gifQ || '').trim().toLowerCase();
      const draft = ui.draft || '';
      const hasDraft = !!(draft.trim() || pendingImg);
      const rec = ui.rec && ui.rec.active ? ui.rec : null;

      let trayHtml = '';
      if (tray === 'emoji') {
        trayHtml = `<div class="chat-tray">
          <div class="chat-tray-hd"><b>Emojis</b><button type="button" class="x-btn" data-act="chat_tray" data-tray="">✕</button></div>
          <div class="emoji-grid">${this.PICKER_EMOJIS.map(em => `<button type="button" class="em-pick" data-act="chat_emoji_ins" data-emoji="${em}">${em}</button>`).join('')}</div>
        </div>`;
      } else if (tray === 'sticker') {
        trayHtml = `<div class="chat-tray">
          <div class="chat-tray-hd"><b>Stickers</b><button type="button" class="x-btn" data-act="chat_tray" data-tray="">✕</button></div>
          <div class="sticker-grid">${this.STICKERS.map(st => `<button type="button" class="stk-pick" data-act="chat_sticker" data-sid="${st.id}" style="background:${st.bg}"><span class="stk-em">${st.emoji}</span><small>${this.e(st.label)}</small></button>`).join('')}</div>
        </div>`;
      } else if (tray === 'gif') {
        const filteredGifs = gifQ ? this.GIFS.filter(g => (g.text + ' ' + g.tags).toLowerCase().includes(gifQ)) : this.GIFS;
        trayHtml = `<div class="chat-tray">
          <div class="chat-tray-hd">
            <b>GIFs</b>
            <input id="chatGifSearch" class="gif-search" type="search" value="${this.e(ui.gifQ || '')}" placeholder="Search GIFs..." autocomplete="off">
            <label class="gif-up-btn" title="Upload .GIF from device">+ Upload<input type="file" class="chatpick" accept="image/gif" hidden></label>
            <button type="button" class="x-btn" data-act="chat_tray" data-tray="">✕</button>
          </div>
          <div class="gif-grid">${filteredGifs.map(g => `<button type="button" class="gif-card gif-a-${g.anim}" data-act="chat_gif" data-gid="${g.id}" style="background:${g.bg}" data-gif-search="${this.e((g.text + ' ' + g.tags).toLowerCase())}"><span class="gif-em">${g.emoji}</span><b>${this.e(g.text)}</b><em>GIF</em></button>`).join('') || '<p class="muted" style="grid-column:1/-1;text-align:center;margin:.6rem 0">No matching GIFs</p>'}</div>
        </div>`;
      }

      const recFmt = rec ? `${Math.floor(rec.secs / 60)}:${String(rec.secs % 60).padStart(2, '0')}` : '0:00';
      const composerHtml = rec
        ? `<div class="chat-bar cm-rec-bar">
            <button type="button" class="cm-btn bad" data-act="chat_voice_cancel" title="Cancel voice message">✕</button>
            <div class="cm-rec-pill"><i class="rec-dot"></i><span>Recording voice message</span><b id="chatRecTimer">${recFmt}</b></div>
            <button type="button" class="cm-btn send-ready" data-act="chat_voice_send" title="Send voice message">${sendSvg}</button>
          </div>`
        : `<form class="chat-bar cm-bar" data-form="chatmsg" data-to="${active.id}">
            <button type="button" class="cm-btn" data-act="chat_voice_start" title="Send a voice message" aria-label="Voice message">${micSvg}</button>
            <label class="cm-btn" title="Attach a photo or GIF" aria-label="Attach photo">${gallerySvg}<input type="file" class="chatpick" accept="image/*,image/gif" hidden></label>
            <button type="button" class="cm-btn ${tray === 'sticker' ? 'on' : ''}" data-act="chat_tray" data-tray="sticker" title="Choose a sticker" aria-label="Stickers">${stickerSvg}</button>
            <button type="button" class="cm-btn ${tray === 'gif' ? 'on' : ''}" data-act="chat_tray" data-tray="gif" title="Choose a GIF" aria-label="GIFs">${gifSvg}</button>
            <div class="cm-pill">
              <input name="body" id="chatInput" value="${this.e(draft)}" maxlength="1000" autocomplete="off" placeholder="${pendingImg ? 'Add caption...' : 'Message'}">
              <button type="button" class="cm-emoji-in ${tray === 'emoji' ? 'on' : ''}" data-act="chat_tray" data-tray="emoji" title="Choose an emoji" aria-label="Emoji picker">${emojiSvg}</button>
            </div>
            <button type="${hasDraft ? 'submit' : 'button'}" id="chatSendOrLike" class="cm-btn ${hasDraft ? 'send-ready' : 'like-btn'}" ${hasDraft ? '' : `data-act="chat_like" data-to="${active.id}"`} title="${hasDraft ? 'Send message' : 'Send a Like 👍'}" aria-label="${hasDraft ? 'Send' : 'Like'}">${hasDraft ? sendSvg : likeSvg}</button>
          </form>`;

      paneHtml = `<div class="chat-head">
          <button type="button" class="back chat-back" data-act="chatback" style="margin:0">${V.icon('back')}</button>
          <span class="avw">${V.av(active)}<i class="dot ${on ? 'on' : ''}"></i></span>
          <div class="chat-who">
            <b>${this.e(active.name)} ${active.role === 'admin' ? '<span class="tag gold" style="font-size:.7rem">Admin</span>' : (u.role === 'admin' && active.batch ? `<span class="tag" style="font-size:.7rem">${this.e(active.batch)}</span>` : '')}</b>
            <small>${typing ? '<span class="typing-txt">Typing...</span>' : (on ? 'Online now' : P.label(active.id))}</small>
          </div>
          ${note ? `<span class="chat-note-pill" title="24h note">“${this.e(note.text)}”</span>` : ''}
          ${!(u.role === 'beneficiary' && active.role === 'admin') ? `<div class="chat-call-acts">
            <button type="button" class="call-icon-btn" data-act="call_audio" data-id="${active.id}" title="Voice call ${this.e(active.name.split(' ')[0])}" aria-label="Voice call">${phoneCallSvg}</button>
            <button type="button" class="call-icon-btn video" data-act="call_video" data-id="${active.id}" title="Video call ${this.e(active.name.split(' ')[0])}" aria-label="Video call">${videoCallSvg}</button>
          </div>` : ''}
        </div>
        <div class="chat-msgs" id="chatMsgs">
          ${th.map(m => this.renderBubbleRow(u, active, m, { editingId, menuMid, lastMine })).join('') || `<p class="muted chat-empty-note" style="text-align:center;margin:auto">Say hi to ${this.e(active.name.split(' ')[0])}!</p>`}
          ${typing ? `<div class="bub-row theirs"><div class="bubble typing-bub"><i></i><i></i><i></i></div></div>` : ''}
        </div>
        ${pendingImg ? `<div class="chat-img-pv"><img src="${pendingImg}" alt="Preview"><span class="muted">Photo ready to send</span><button type="button" class="x-btn" data-act="chat_rm_img" aria-label="Remove image">✕</button></div>` : ''}
        ${trayHtml}
        ${composerHtml}`;
    }

    return `<div class="chat-shell ${active ? 'has-active' : ''}">
      <div class="ch chat-top-hd"><div><h1 style="margin:0;font-size:1.2rem">Message</h1><p class="muted" style="margin:.1rem 0 0;font-size:.78rem">${u.role === 'admin' ? `All Beneficiaries · ${onlineCnt} online` : `Batch <b>${this.e(u.batch || '')}</b> &amp; Admin · ${onlineCnt} online`}</p></div></div>
      ${noteStrip}
      <div class="card chat-wrap ${active ? 'has-active' : ''}">
        <aside class="chat-list">
          <div class="chat-search-box"><input id="chatSearch" type="search" value="${this.e(q)}" placeholder="Search people..." autocomplete="off"></div>
          ${filterTabsHtml}
          <div class="chat-list-items">${listHtml}</div>
        </aside>
        <section class="chat-pane">${paneHtml}</section>
      </div>
    </div>`;
  }
};
